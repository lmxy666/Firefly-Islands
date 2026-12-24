import {connections,exchange,familiar} from './resident-sagas.js';
import {converse,identity} from './resident-memory.js';
import {askResident} from './resident-model.js';

// Short shared scenes run on the existing meeting clock. Only an explicit
// continuation uses the local model; passers-by never queue inference jobs.
export function neighbourhood(game,place,book,editor,panel){
  if(!place.town)return null;
  const {town}=place,v=game.tools.villagers,walk=v.walk;
  const query=s=>editor.querySelector(s);
  const tabs=query('.book-tabs'),scroll=query('.scroll'),shelf=query('.registry');
  tabs.hidden=false;
  const turns=new Map(),active=new Set(),recent=[],heard=new Map();
  let tab='story',actor=null,visible=null,job=null,focusId=null;
  const point=new game.THREE.Vector3();
  const balloon=document.createElement('div');
  balloon.id='village-chat';balloon.hidden=true;
  document.body.append(balloon);
  function node(parent,tag,text,cls){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    parent.append(el);return el;
  }
  function button(parent,text,click,cls){
    const b=node(parent,'button',text,cls);b.type='button';b.onclick=click;return b;
  }
  function roster(doc){
    return new Map([...v.residents].map(p=>[p.id,identity(place,p,doc.profiles[p.id])]));
  }
  function live(){return new Set([...v.residents].map(p=>p.id));}
  function original(doc){return !doc.story||doc.story===town.story;}
  function context(id,doc,question='',people=roster(doc),peer=null){
    const links=connections(town,id,people);
    const describe=k=>people.get(k).name+'（'+people.get(k).role+'）';
    const info=[],card=town.cast.get(id);
    if(card){
      for(const {id:k,label} of links.filter(l=>!l.club)){
        const bond=card.bonds.get(k);
        info.push(describe(k)+'是我的'+label+'。');
        if(peer===null&&original(doc)&&!doc.profiles[k]&&!doc.profiles[id]){
          const [[a,q],[b,r]]=bond.lines;
          info.push('往事：'+people.get(a).name+'问过“'+q+'”，'+people.get(b).name+'回答“'+r+'”。');
        }
      }
      for(const club of card.teams){
        const others=club.ids.filter(k=>k!==id&&people.has(k));
        others.sort((a,b)=>Number(b===peer||question.includes(people.get(b).name))-Number(a===peer||question.includes(people.get(a).name)));
        if(others.length)info.push('我和'+others.slice(0,4).map(k=>people.get(k).name).join('、')+'都在'+club.name+'。');
      }
    }
    if(peer===null){
      const exact=links.find(l=>question.includes(people.get(l.id).name));
      if(exact){
        const other=people.get(exact.id);
        const fact=exact.club?'我们同属'+exact.label:other.name+'是我的'+exact.label;
        info.push('这次旅人问到'+other.name+'。确切事实：'+fact+'，'+other.name+'的职业是'+other.role+'，'+other.traits+'。只能根据这些事实回答，别杜撰亲属、人数或姓名。');
      }
    }
    const last=heard.get(id);
    if(peer===null&&last&&last.lines.every(([i])=>people.has(i)))info.push('最近的闲聊：'+last.lines.slice(-2).map(([i,line])=>people.get(i).name+'说“'+line.slice(0,80)+'”').join('；'));
    return info.join('\n');
  }
  function log(scene){
    recent.unshift(scene);if(recent.length>24)recent.pop();
    for(const [id] of scene.lines)heard.set(id,scene);
    if(tab==='log'&&editor.open&&!job&&scroll.scrollTop===0)show('log');
  }
  function meet(a,b,kind){
    const key=Math.min(a.id,b.id)+'/'+Math.max(a.id,b.id);
    const round=turns.get(key)||0;
    let doc;
    try{doc=book.read();}catch{return;} // Damaged optional journals can't stop the simulation.
    const custom=doc.profiles[a.id]||doc.profiles[b.id];
    const lines=exchange(town,a.id,b.id,kind,round,original(doc)&&!custom,game.climate?.season?.index);
    const names=new Map([a,b].map(p=>[p.id,identity(place,p,doc.profiles[p.id]).name]));
    a.pair.speakerId=lines[0][0];
    active.add({a,b,key,round,lines,names,pair:a.pair,said:false});
  }
  function tick(indoors){
    let best=null,score=Infinity,x=0,y=0;
    const eye=walk.camera||game.camera;
    for(const scene of active){
      const {a,b,pair,lines,names}=scene;
      if(a.pair!==pair||b.pair!==pair||!v.residents.has(a)||!v.residents.has(b)||a.hidden||b.hidden){
        active.delete(scene);continue;
      }
      if(!scene.said&&a.elapsed>=a.duration*.49){
        scene.said=true;pair.speakerId=lines[1][0];
        if(a.action==='chat')turns.set(scene.key,scene.round+1);
        log({lines,names});
      }
      if(indoors||editor.open||panel.open||game.interiors?.active||!game.state.ready)continue;
      const [id]=lines[+scene.said],p=a.id===id?a:b;
      if(walk.person&&Math.hypot(p.x-walk.person.x,p.z-walk.person.z)>42)continue;
      point.set(p.x,p.y+8.5,p.z).project(eye);
      if(Math.abs(point.x)>.99||point.y<-.91||point.y>.85||Math.abs(point.z)>1)continue;
      const rank=visible===scene?-1:point.x*point.x+point.y*point.y;
      if(rank<score){score=rank;best=scene;x=point.x;y=point.y;}
    }
    visible=best;
    if(!best){if(!balloon.hidden)balloon.hidden=true;return;}
    const [id,line]=best.lines[+best.said];
    if(balloon.scene!==best||balloon.said!==best.said){
      balloon.scene=best;balloon.said=best.said;balloon.replaceChildren();
      node(balloon,'strong',best.names.get(id));node(balloon,'span',line);
    }
    balloon.hidden=false;
    balloon.style.setProperty('--speaker',((1+x)*50).toFixed(3)+'vw');
    balloon.style.top=Math.max(68,Math.round((1-y)*innerHeight*.5))+'px';
  }
  function cancel(){
    job?.abort();job=null;
  }
  function reset(){
    cancel();recent.length=0;heard.clear();active.clear();turns.clear();visible=null;balloon.hidden=true;
  }
  async function continueScene(scene,box,b){
    if(job){if(job.button===b)cancel();return;}
    const doc=book.read(),people=roster(doc);
    const [[a],[c]]=scene.lines;
    if(!people.has(a)||!people.has(c))return;
    const task=job=new AbortController();task.button=b;
    b.textContent='停止续聊';
    box.querySelector('.thinking')?.remove();
    for(const other of shelf.querySelectorAll('.more-chat'))other.disabled=other!==b;
    const note=node(box,'small','', 'thinking');
    try{
      const lines=[...scene.lines];
      for(const [i,k] of [[a,c],[c,a]]){
        const who=people.get(i),other=people.get(k);
        note.textContent=who.name+' 正在想…';
        const previous=lines.slice(-6,-1),history=[];
        for(let t=previous.length-1;t>=1;t-=2)history.unshift([previous[t-1][1],previous[t][1]]);
        if(previous.length%2)history.unshift(['刚见到我，你想聊什么？',previous[0][1]]);
        const messages=converse(place,who,doc.story,'路上偶遇，正聊得起劲。',history,lines.at(-1)[1],context(i,doc,'',people,k),other.name+'（'+other.role+'）');
        const words=s=>s.replace(/[\s\p{P}]/gu,'');
        let answer;
        for(let attempt=0;attempt<2;attempt++){
          answer=await askResident('reply',messages,task.signal);
          if(task!==job)return;
          if(words(answer)&&!lines.some(([,line])=>words(line)===words(answer)))break;
          messages[0].content+='\n换一个话题，结合你的工作，说一件对方还不知道的小事。';
          answer=null;
        }
        if(!answer)throw Error('他们一时没想到新话题，稍后再聊吧。');
        lines.push([i,answer]);
      }
      scene.lines=lines.slice(-6);
      for(const id of [a,c])heard.set(id,scene);
      renderScene(scene,box);
    }catch(err){if(job===task)note.textContent=err.message;}
    finally{
      if(job===task||!job){
        if(task.signal.aborted)note.remove();
        job=null;b.textContent='接着聊';
        for(const other of shelf.querySelectorAll('.more-chat'))other.disabled=false;
      }
    }
  }
  function renderScene(scene,box){
    box.replaceChildren();
    for(const [i,line] of scene.lines){
      const entry=node(box,'div',null,'town-line');
      node(entry,'b',scene.names.get(i));node(entry,'span',line);
    }
    const b=button(box,'接着聊',()=>continueScene(scene,box,b),'more-chat');
  }
  function show(next,id){
    cancel();tab=next;scroll.scrollTop=0;
    for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.tab===next);
    query('.manuscript').hidden=next!=='story';shelf.hidden=next==='story';
    query('footer').hidden=next!=='story';
    shelf.replaceChildren();
    if(next==='story')return;
    const ids=live();
    if(next==='log'){
      node(shelf,'p','记录本次游玩中最近的 24 场闲谈。点「接着聊」，让本机千问再替两人各说一句。');
      const list=recent.filter(s=>s.lines.every(([k])=>ids.has(k)));
      if(!list.length)node(shelf,'p','还没有人聊起来。等居民在路上相遇，这里就会记下他们的谈话。');
      for(const scene of list)renderScene(scene,node(shelf,'article',null,'town-scene'));
      return;
    }
    const doc=book.read(),people=roster(doc);
    focusId=people.has(id)?id:people.has(focusId)?focusId:people.keys().next().value;
    const who=people.get(focusId);
    if(!who){node(shelf,'p','岛上还没有居民。');return;}
    const bio=node(shelf,'article',null,'town-card');
    node(bio,'strong',who.name+' · '+who.role);
    node(bio,'div',who.traits);
    const links=connections(town,focusId,people);
    function link(box,k,label){
      const text=people.get(k).name;
      const b=button(box,text,()=>show('people',k));b.title=label+' · '+people.get(k).role;
    }
    for(const l of links.filter(l=>!l.club)){
      const row=node(bio,'div',null,'bond-row');node(row,'em',l.label);link(row,l.id,l.label);
      node(row,'small',people.get(l.id).role);
    }
    for(const club of town.cast.get(focusId)?.teams||[]){
      const row=node(bio,'div',null,'bond-row');node(row,'em',club.name);
      for(const k of club.ids)if(k!==focusId&&ids.has(k))link(row,k,club.name);
    }
    if(!links.length)node(bio,'p','等街坊来认识这位居民吧。');
    const last=heard.get(focusId);
    if(last&&last.lines.every(([i])=>ids.has(i))){
      const [i,line]=last.lines.at(-1);
      node(bio,'p','最近闲谈 · '+last.names.get(i)+'说：“'+line+'”');
    }
    node(shelf,'h4','全岛居民 · '+people.size);
    const grid=node(shelf,'div',null,'people-grid');
    for(const [k,card] of people){
      const b=button(grid,card.name,()=>show('people',k));
      node(b,'small',card.role);b.setAttribute('aria-pressed',k===focusId);
    }
  }
  for(const b of tabs.children)b.onclick=()=>show(b.dataset.tab,b.dataset.tab==='people'?actor?.id:null);
  addEventListener('storage',e=>{if(e.key===null||e.key===book.key)reset();});
  v.setSocial({kin:(a,b)=>familiar(town,a.id,b.id),tick,meet,reset});
  return {context,reset,cancel,open(p){actor=p;show('story');}};
}

