import {islandSave} from './island-save.js';
import {createWalkView} from './walk-view.js';
import {chronicle,identity,setting,polish,converse} from './resident-memory.js';
import {neighbourhood} from './resident-square.js';
import {askResident} from './resident-model.js';

export function installResidents(game){
  const {tools,camera,renderer,THREE:T}=game;
  const canvas=renderer.domElement,v=tools.villagers,bridge=tools.workBridge;
  const walk=v.walk=createWalkView(game);
  const place=setting(new URLSearchParams(location.search).get('world'));
  const book=chronicle(localStorage,islandSave.key);
  islandSave.bindOrder(()=>null);
  const make=(tag,id,html)=>{
    const el=document.createElement(tag);el.id=id;el.innerHTML=html;document.body.append(el);return el;
  };
  const panel=make('dialog','resident-talk',`
    <header><img src="ui/villager.svg" alt=""><div><strong></strong><small></small></div>
      <button type="button" data-do="walk">第一人称</button>
      <button type="button" data-do="close" aria-label="结束对话">×</button></header>
    <div class="talk-sub"><span>本机 · 千问 1.5B</span><button data-do="story">背景与身份</button><button data-do="forget">清除记忆</button></div>
    <section class="thread" role="log" aria-label="对话记录"></section>
    <div class="examples"><button>你在这里做什么？</button><button>讲讲岛上的故事</button></div>
    <form><input aria-label="对居民说" autocomplete="off" maxlength="300" placeholder="说点什么…"><button type="submit">发送</button></form>
    <div role="status"></div>`);
  panel.hidden=true;
  panel.setAttribute('aria-label','和居民对话');
  const editor=make('dialog','resident-lore',`
    <header><img src="ui/villager.svg" alt=""><div><small></small><strong>岛屿故事簿</strong></div><button data-do="close" aria-label="收起故事簿">×</button></header>
    <nav class="book-tabs" hidden><button data-tab="story">岛屿志</button><button data-tab="people">居民谱</button><button data-tab="log">街巷闲谈</button></nav>
    <div class="scroll"><section class="registry" hidden></section><section class="manuscript">
      <label>岛屿与族群背景 <span class="count"></span>
        <textarea maxlength="1100" rows="6" placeholder="写下岛上的来历、传说、习俗，或一条人人都知道的禁令…"></textarea>
      </label>
      <div class="edit-row"><button data-do="sample">参考设定</button><button data-do="polish">✦ 用千问润色</button></div>
      <div class="proposal" hidden><label>润色预览<textarea rows="5" maxlength="1100"></textarea></label>
        <div class="edit-row"><button data-do="discard">保留原稿</button><button data-do="use">采用润色稿</button></div></div>
      <fieldset><legend>这位居民的身份</legend>
        <div><label>姓名<input maxlength="12" name="name"></label><label>身份<input maxlength="30" name="role"></label></div>
        <label>性格与经历<textarea name="traits" maxlength="180" rows="2"></textarea></label>
      </fieldset>
      <p>本岛居民共享背景，各自保留最近 8 轮对话。修改设定后，受影响的旧对话仍可翻看，但不会再交给模型。</p></section>
    </div>
    <footer><div role="status"></div><button data-do="save">保存设定</button></footer>`);
  editor.setAttribute('aria-label','岛屿故事簿');
  const social=neighbourhood(game,place,book,editor,panel);
  if(social){
    const extra=document.createElement('button');extra.textContent='你和谁最要好？';
    panel.querySelector('.examples').append(extra);
  }
  const mark=make('div','resident-speaker',''),hint=make('button','talk-near','');
  mark.hidden=hint.hidden=true;
  const find=s=>panel.querySelector(s),ed=s=>editor.querySelector(s),field=find('input'),thread=find('.thread');
  const story=ed('textarea'),proposal=ed('.proposal'),draft=ed('.proposal textarea'),status=ed('[role=status]');
  const act=k=>ed('[data-do="'+k+'"]'),notice=find('[role=status]');
  let person=null,heading,near,openedInWalk=false,request=null,who,forget=false,lastCheck=0;
  const names=['name','role','traits'];
  const available=p=>p&&!p.controlled&&!p.hidden&&!p.aboard&&!p.flight&&!p.trip&&!p.swordFlight&&!p.emberPose?.offering&&v.residents.has(p);
  const profile=(p,doc)=>identity(place,p,doc.profiles[p.id]);
  function busy(kind){
    field.disabled=!!kind;find('form button').textContent=kind==='reply'?'停止':'发送';
    for(const b of panel.querySelectorAll('.examples button,[data-do=story],[data-do=forget]'))b.disabled=!!kind;
    for(const tab of editor.querySelectorAll('.book-tabs button'))tab.disabled=!!kind;
    act('polish').textContent=kind==='lore'?'停止润色':'✦ 用千问润色';
    act('save').disabled=story.readOnly=act('sample').disabled=!!kind;
  }
  function stop(){
    social?.cancel();request?.abort();request=null;busy(null);
  }
  function closeEditor(){
    stop();editor.close();
    if(person)field.focus({preventScroll:true});
  }
  function close(){
    if(editor.open)closeEditor();
    stop();if(person)person.talking=false;
    person=null;panel.close();panel.hidden=mark.hidden=true;
    if(openedInWalk){walk.pauseTalk(false);openedInWalk=false;}
  }
  function bubble(text,mine=false){
    const el=document.createElement('div');el.className=mine?'said':'reply';
    el.textContent=text;thread.append(el);thread.scrollTop=thread.scrollHeight;return el;
  }
  function load(){
    const doc=book.read();who=profile(person,doc);
    find('strong').textContent=who.name;
    find('small').textContent=place.race+' · '+who.role;
    const history=doc.chats[person.id]||[];
    thread.replaceChildren();
    if(!history.length)bubble((game.state.dusk?'晚上好':'你好')+'，我叫'+who.name+'。');
    for(const [q,a] of history){bubble(q,true);bubble(a);}
    notice.textContent='';forget=false;find('[data-do=forget]').textContent='清除记忆';
  }
  function open(p){
    if(!available(p)||person||editor.open)return;
    person=p;heading=p.angle;openedInWalk=!!walk.person;
    if(openedInWalk)walk.pauseTalk(true);
    v.interrupt(p);p.talking=true;
    p.angle=p.facing=openedInWalk?Math.atan2(walk.person.x-p.x,walk.person.z-p.z):
      Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]);
    p.action='wave';p.elapsed=0;p.remaining=1.3;
    find('[data-do=walk]').disabled=openedInWalk;
    field.value='';panel.hidden=false;hint.hidden=true;
    panel.showModal();load();field.focus({preventScroll:true});
  }
  function scene(text){
    const t=game.climate,time=Math.floor(t?.minute??480);
    const a=v.navigation().interest(person)?.action;
    const around={tree:'在树荫下',fire:'在篝火旁',water:'在水岸边',flowers:'在花丛边',view:'在岛屿边缘'};
    return (['春','夏','秋','冬'][t?.season?.index]||'')+'季，'+Math.floor(time/60)+'点'+time%60+'分，'+
      (game.state.dusk?'天色已暗':'天色明亮')+'。你'+(around[a]||'在岛上')+'。'+(/飞艇|港口|飞船/.test(text)?tools.airports?.status()||'':'');
  }
  async function command(text){
    if(request){stop();notice.textContent='已停止，输入可重试。';field.focus();return;}
    text=text.trim();if(!person||!text||editor.open)return;
    const doc=book.read(),id=person.id;
    const messages=converse(place,profile(person,doc),doc.story,scene(text),(doc.chats[id]||[]).slice(doc.start?.[id]||0),text,social?.context(id,doc,text));
    const job=request=new AbortController();
    busy('reply');field.value=text;
    const line=bubble(text,true);notice.textContent=who.name+' 正在想… 首次加载会稍久一些。';
    try{
      const answer=await askResident('reply',messages,job.signal);
      if(job!==request)return;
      field.value='';bubble(answer);notice.textContent='';
      person.action='wave';person.elapsed=0;
      try{
        if(!book.remember(id,[text,answer],doc))notice.textContent='背景已更改，这句回答未计入记忆。';
      }catch{notice.textContent='本机存储不足，这轮对话没有保存。';}
    }catch(err){line.remove();if(job===request)notice.textContent=err.message;}
    finally{if(job===request){request=null;busy(null);field.focus();}}
  }
  function count(){ed('.count').textContent=story.value.length+' / 1100';}
  story.oninput=()=>{count();proposal.hidden=true;status.textContent='';};
  function edit(){
    if(request||editor.open)return;
    const doc=book.read();story.value=doc.story||place.town?.story||'';count();
    social?.open(person);
    ed('header strong').textContent=place.town&&(!doc.story||doc.story===place.seed)?place.town.title:'岛屿故事簿';
    ed('header small').textContent=place.title+' · '+place.race;
    ed('fieldset').hidden=!person;
    if(person)for(const k of names)ed('[name='+k+']').value=profile(person,doc)[k];
    status.textContent='只在本机运行 · 无需联网';
    proposal.hidden=true;editor.showModal();ed('.scroll').scrollTop=0;
  }
  async function refine(){
    if(request){stop();status.textContent='已停止，原稿已保留。';return;}
    if(!story.value.trim()){status.textContent='先写下几句岛上的故事吧。';story.focus();return;}
    const job=request=new AbortController();
    busy('lore');proposal.hidden=true;status.textContent='千问正在润色，原稿会保留。';
    try{
      const result=await askResident('lore',polish(place,story.value.trim()),job.signal);
      if(job!==request)return;
      draft.value=result;proposal.hidden=false;
      status.textContent='可先修改预览，再决定是否采用。';
      draft.scrollIntoView({block:'nearest'});
    }catch(err){if(job===request)status.textContent=err.message;}
    finally{if(job===request){request=null;busy(null);}}
  }
  editor.addEventListener('click',e=>{
    const key=e.target.closest('button')?.dataset.do;
    switch(key){
      case 'close':closeEditor();break;
      case 'polish':refine();break;
      case 'sample':
        if(story.value.trim()&&story.value!==place.seed){status.textContent='原稿已保留。清空输入框后可载入参考设定。';break;}
        story.value=place.seed;story.oninput();break;
      case 'use':
        if(!draft.value.trim()||draft.value.length>1100){status.textContent='请将润色稿控制在 1 至 1100 字。';break;}
        story.value=draft.value;story.oninput();status.textContent='已采用，点保存设定后生效。';break;
      case 'discard':proposal.hidden=true;status.textContent='已保留原稿。';break;
      case 'save':{
        if(!proposal.hidden){status.textContent='请先选择采用润色稿或保留原稿。';break;}
        const info={};
        if(person)for(const k of names){
          info[k]=ed('[name='+k+']').value.trim();
          if(!info[k]){status.textContent='请填完整居民身份。';return;}
        }
        try{
          const current=book.read();
          const changed=person&&names.some(k=>info[k]!==profile(person,current)[k]);
          const body=story.value.trim(),next=place.town&&body===place.seed?'':body;
          book.publish(next,changed?person.id:null,info);
          if(changed||next!==current.story)social?.reset();
        }
        catch{status.textContent='未能保存，请检查本机存储空间。';return;}
        closeEditor();near=null;
        if(person){load();notice.textContent='设定已保存，从下一句话开始生效。';}
        break;
      }
    }
  });
  panel.onsubmit=e=>{e.preventDefault();command(field.value);};
  panel.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.form)return;
    switch(b.dataset.do){
      case 'close':close();break;
      case 'walk':if(walk.enter(person,who.name,heading))close();break;
      case 'story':edit();break;
      case 'forget':
        if(!forget){forget=true;b.textContent='确认清除？';return;}
        book.forget(person.id);load();break;
      default:command(b.textContent);
    }
  };
  editor.oncancel=e=>{e.preventDefault();closeEditor();};
  panel.oncancel=e=>{e.preventDefault();close();};
  for(const el of [editor,panel]){
    el.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.isComposing||e.keyCode===229)return;
      if(e.key==='Escape'){e.preventDefault();el===editor?closeEditor():close();}
    });
    el.addEventListener('keyup',e=>e.stopPropagation());
  }
  addEventListener('resident-story',edit);
  addEventListener('cottage-reset',close);
  addEventListener('pagehide',close);
  const projected=new T.Vector3(),dir=new T.Vector3();
  addEventListener('pointerdown',e=>{
    if(e.target!==canvas||e.button!==0||!e.isPrimary||!bridge.available()||!bridge.canTalk()||walk.person)return;
    const rect=canvas.getBoundingClientRect();
    projected.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height,-1).unproject(camera);
    camera.getWorldDirection(dir);
    const p=v.pick({ray:[...projected.toArray(),...dir.toArray()]});
    if(!available(p))return;
    e.stopImmediatePropagation();e.preventDefault();open(p);
  },true);
  function target(){
    const p=walk.person;
    if(!p||walk.attached||p.air||person||editor.open)return;
    const map=v.navigation();walk.camera.getWorldDirection(dir);
    let best,score=Infinity;
    for(const q of v.residents){
      const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
      if(q===p||d>14||Math.abs(q.y-p.y)>4||!available(q))continue;
      const facing=(dx*dir.x+dz*dir.z)/(d||1),rank=d-5*facing;
      if(facing<.25||rank>=score||!map.canSpeak(p,q))continue;
      best=q;score=rank;
    }
    return best;
  }
  hint.onclick=()=>open(target());
  addEventListener('keydown',e=>{
    if(e.code!=='KeyT'||!walk.person||e.repeat||e.isComposing||e.ctrlKey||e.altKey||editor.open||person)return;
    const p=target();if(!p)return;
    e.preventDefault();e.stopImmediatePropagation();open(p);
  },true);
  v.updateTalk=()=>{
    if(person){
      if(!available(person)||openedInWalk&&(!walk.person||walk.attached||Math.hypot(walk.person.x-person.x,walk.person.z-person.z)>17))return close();
      mark.hidden=openedInWalk;
      if(openedInWalk)return;
      projected.set(person.x,person.y+10,person.z).project(camera);
      mark.hidden=projected.z>1||projected.z< -1;
      mark.style.transform='translate('+((1+projected.x)*innerWidth*.5)+'px,'+((1-projected.y)*innerHeight*.5)+'px)';
    }else if(walk.person&&performance.now()-lastCheck>125){
      lastCheck=performance.now();
      const q=target();hint.hidden=!q;
      if(q&&q!==near)hint.textContent='T　和'+profile(q,book.read()).name+'交谈';
      near=q;
    }else if(!walk.person)hint.hidden=true;
  };
}
