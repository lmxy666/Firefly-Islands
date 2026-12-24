import {once} from 'node:events';
import {mkdirSync,writeFileSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
import assert from 'node:assert/strict';
const out=new URL('../Comparison/Dialogue/',import.meta.url);
mkdirSync(out,{recursive:true});
const viewport={width:1440,height:900};
await webview(Number(process.argv[2]));
async function until(fn, description, ms=15000) {
  const end = Date.now()+ms;
  do {
    const value = await fn();
    if (value) return value;
    await pause(180);
  } while (Date.now()<end);
  throw Error('Timeout waiting for '+description);
}

// Hit test the actual DOM position, then send pointer input via Chromium. No direct
// game commands are used to select a tool, change a mode, or switch islands.
async function press(evaluate,call,selector,label) {
  const {x,y} = await until(()=>evaluate((selector,label)=>{
    const items = [...document.querySelectorAll(selector)];
    const b = items.find(el=>(!label || el.textContent.trim()===label) && el.getClientRects().length);
    if (!b) return;
    const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    if (b.contains(document.elementFromPoint(x,y))) return {x,y};
  },selector,label),label || selector);
  const event = (type,options={})=>call('Input.dispatchMouseEvent',{type,x,y,...options});
  await event('mouseMoved');
  await event('mousePressed',{button:'left',buttons:1,clickCount:1});
  await event('mouseReleased',{button:'left',buttons:0,clickCount:1});
  if (label) await until(()=>evaluate(label=>[...document.querySelectorAll('#dock .slip.open button[aria-pressed="true"]')]
    .some(b=>b.textContent.trim()===label),label),'selection '+label);
}

async function webview(port) {
  const target=await until(async()=>{
    let pages;
    try {
      const response=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(2000),redirect:'error'});
      pages=await response.json();
    } catch {return;}
    const candidates=pages.filter(p=>{
      if (p.type!=='page') return false;
      const url=new URL(p.url);
      return url.origin==='https://islands.firefly.local' &&
        ['/firefly/','/firefly/index.html'].includes(url.pathname) &&
        url.searchParams.get('world')==='willow' && url.searchParams.get('parity')==='1';
    });
    assert.ok(candidates.length<=1,'multiple game QA targets');
    return candidates[0];
  },'Unity QA page (?world=willow&parity=1)',90000);
  const endpoint=new URL(target.webSocketDebuggerUrl);
  assert.ok(endpoint.protocol==='ws:' && ['127.0.0.1','localhost'].includes(endpoint.hostname) &&
    Number(endpoint.port)===port && endpoint.pathname.startsWith('/devtools/page/'));
  const ws=new WebSocket(endpoint), pending=new Map(), errors=[];
  let serial=0;
  await once(ws,'open',{signal:AbortSignal.timeout(15000)});
  ws.onmessage=({data})=>{
    const msg=JSON.parse(data);
    if(msg.method==='Runtime.exceptionThrown'){
      const d=msg.params.exceptionDetails;
      errors.push(d.exception?.description || d.text);
    }
    pending.get(msg.id)?.(msg);
  };
  ws.onclose=()=>{for(const send of pending.values()) send({error:{message:'Game exited'}});};
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++serial;
    const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Timeout in '+method));},90000);
    pending.set(id,msg=>{
      clearTimeout(timeout);
      pending.delete(id);
      if(msg.error) reject(Error(method+': '+msg.error.message));
      else resolve(msg.result);
    });
    ws.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async(fn,...args)=>{
    const expression='('+fn.toString()+')(...'+JSON.stringify(args)+')';
    const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  try {
    await call('Page.enable');
    await call('Runtime.enable');
    await call('Emulation.setDeviceMetricsOverride',{...viewport,deviceScaleFactor:1,mobile:false});
    
    await until(()=>evaluate(()=>window.cottage?.state.ready),'game ready',120000);
    const ev=evaluate;
    const shot=async file=>{await pause(330);writeFileSync(new URL(file+'.png',out),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'))};
    console.log('Unity ready',await ev(()=>[location.href,!!window.chrome?.webview,cottage.tools.villagers.residents.size]));
    await press(ev,call,'#villager');await pause(300);await press(ev,call,'#story-book');
    await ev(()=>{
      const s=document.querySelector('#resident-lore textarea');s.value='岛上只有一座桥，叫青铃桥。守桥人叫阿岚，每天黄昏要敲三次铜铃，因为这是让迷路的白鹤回家的信号。';
      s.dispatchEvent(new Event('input'));
    });
    await press(ev,call,'#resident-lore [data-do=polish]');
    await until(()=>ev(()=>!document.querySelector('#resident-lore textarea').readOnly),'polish',140000);
    const polished=await ev(()=>[document.querySelector('.proposal textarea').value,document.querySelector('#resident-lore [role=status]').textContent]);
    console.log('polished',polished);
    await shot('story');assert.ok(polished[0].length>10);
    await press(ev,call,'#resident-lore [data-do=use]');await press(ev,call,'#resident-lore [data-do=save]');
    await ev(()=>{
      const c=cottage,v=c.tools.villagers,m=v.navigation();
      let found;
      for(const p of v.residents){
        if(p.hidden||p.trip||p.flight||p.controlled)continue;
        for(let i=0;i<16;i++){
          const angle=i*Math.PI/8,point={x:p.x-8*Math.sin(angle),z:p.z-8*Math.cos(angle)};
          if(!m.open(point.x,point.z)||!m.canSpeak(point,p)||Math.abs(m.height(point.x,point.z)-p.y)>2)continue;
          v.interrupt(p);p.action="idle";p.remaining=p.cooldown=p.visitIn=1000;window.qaResident=p;
          found=v.walk.tour(point.x,point.z,'访客',()=>'',angle,0);
          if(found)break;
        }
        if(found)break;
      }
      if(!found)throw Error('no nearby resident');
    });
    await until(()=>ev(()=>!document.querySelector('#talk-near').hidden),'T prompt');
    await shot('near');
    const key=async(code,key)=>{for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{code,key,type});};
    await ev(()=>{window.events=[];for(const k of ['keydown','keyup','cancel','close','focusin'])addEventListener(k,e=>window.events.push([k,e.code,e.target.id]),true);});
    await key('KeyT','t');await pause(300);
    console.log('T result',await ev(()=>{const p=window.qaResident;return {keys:events,chat:p.talking,attached:cottage.tools.villagers.walk.attached,action:p.action,trip:!!p.trip,flight:!!p.flight,near:!document.querySelector('#talk-near').hidden};}),errors);
    console.log(await ev(()=>[document.querySelector('#resident-talk').open,document.querySelector('#talk-near').textContent]));
    await shot('start');
    await press(ev,call,'#resident-talk [data-do=story]');
    await ev(()=>{
       for(const [k,value] of Object.entries({name:'阿岚',role:'守桥人',traits:'负责在黄昏为白鹤指路，说话简短。'}))
          document.querySelector('#resident-lore [name='+k+']').value=value;
    });
    await press(ev,call,'#resident-lore [data-do=save]');
    for(const question of ['你是谁？黄昏时，你要做什么？','为什么要这样做？']){
      await ev(q=>{const f=document.querySelector('#resident-talk input');f.value=q;f.form.requestSubmit();},question);
      await until(()=>ev(()=>!document.querySelector('#resident-talk input').disabled),'reply',135000);
      const state=await ev(()=>[document.querySelector('#resident-talk .thread').lastChild.textContent,document.querySelector('#resident-talk [role=status]').textContent]);
      console.log('replied',state);assert.equal(state[1],'');
    }
    await shot('dialog');
    await key('Escape','Escape');await pause(280);
    assert.ok(await ev(()=>!!cottage.tools.villagers.walk.person&&!document.querySelector('#resident-talk').open));
    const stored=()=>ev(async()=>{
      const {islandSave}=await import('./island-save.js');
      return JSON.parse(localStorage.getItem(islandSave.key+'-chronicle-v1'));
    });
    const doc=await stored();assert.equal(Object.values(doc.chats)[0].length,2);
    await call('Page.reload');await pause(1200);
    await until(()=>ev(()=>window.cottage?.state.ready).catch(()=>false),'reload',100000);
    assert.deepEqual(await stored(),doc);
    console.log('Resident profiles, background and personal history survived reload');
    assert.deepEqual(errors,[]);
  } finally { ws.close(); }
}
