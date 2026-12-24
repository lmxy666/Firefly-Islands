import {once} from 'node:events';

import {setTimeout as pause} from 'node:timers/promises';
import assert from 'node:assert/strict';


import {visitIslands} from './ExportSession.mjs';
if(process.argv[2]==='browser'){
  process.argv[2]='local';
  await visitIslands({width:1280,height:720},(world,ev,call,errors)=>exercise(ev,call,errors,false));
}else await webview(Number(process.argv[2]));
async function until(fn, description, ms=15000) {
  const end = Date.now()+ms;
  do {
    const value = await fn();
    if (value) return value;
    await pause(180);
  } while (Date.now()<end);
  throw Error('Timeout waiting for '+description);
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
        url.searchParams.get('world')==='willowbrook' && url.searchParams.get('parity')==='1';
    });
    assert.ok(candidates.length<=1,'multiple game QA targets');
    return candidates[0];
  },'Unity QA page (?world=willowbrook&parity=1)',90000);
  const endpoint=new URL(target.webSocketDebuggerUrl);
  assert.ok(endpoint.protocol==='ws:' && ['127.0.0.1','localhost'].includes(endpoint.hostname) &&
    Number(endpoint.port)===port && endpoint.pathname.startsWith('/devtools/page/'));
  const ws=new WebSocket(endpoint), pending=new Map(), errors=[];
  let serial=0;
  await once(ws,'open',{signal:AbortSignal.timeout(15000)});
  ws.onmessage=({data})=>{
    const msg=JSON.parse(data);
    if(msg.method==='Runtime.consoleAPICalled'&&msg.params.type==='error')console.log('console',msg.params.args.map(a=>a.value||a.description).join(' ').slice(0,900));
    if(msg.method==='Log.entryAdded'&&msg.params.entry.level==='error')console.log('log',msg.params.entry.text.slice(0,600));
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
    await until(()=>evaluate(()=>window.cottage?.state.ready),'game ready',120000);
    await exercise(evaluate,call,errors,true);
  } finally { ws.close(); }
}

async function exercise(ev,call,errors,desktop){
  async function press(selector){
    const pt=await until(()=>ev(s=>{
      const el=document.querySelector(s);
      if(!el||el.disabled)return false;
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      return x>0&&y>0&&el.contains(document.elementFromPoint(x,y))&&{x,y};
    },selector),selector);
    for(const type of ['mouseMoved','mousePressed','mouseReleased']){
      await call('Input.dispatchMouseEvent',{type,...pt,button:type==='mouseMoved'?'none':'left',buttons:type==='mousePressed'?1:0,clickCount:1});
      await pause(80);
    }
  }
  const state=()=>ev(()=>{
    const b=document.querySelector('#picture-fullscreen');
    if(!b)return null;
    const canvas=cottage.renderer.domElement.getBoundingClientRect();
    return {w:innerWidth,h:innerHeight,sw:screen.width,sh:screen.height,canvas:[canvas.width,canvas.height],
      active:b.ariaPressed==='true',ready:!b.disabled,dom:!!document.fullscreenElement,
      hint:b.previousElementSibling.lastElementChild.textContent,open:document.querySelector('.picture-panel').classList.contains('open')};
  });
  const check=async(full)=>{
    const value=await until(async()=>{
      const v=await state();
      if(v?.hint?.includes('失败'))throw Error(JSON.stringify(v));
      if(!v?.ready||v.active!==full)return false;
      if(desktop && full && Math.abs(v.w-v.sw)>1)return false;
      if(desktop && !full && v.w===v.sw && v.h===v.sh)return false;
      return Math.abs(v.canvas[0]-v.w)<2 && Math.abs(v.canvas[1]-v.h)<2 && v;
    },'display mode '+full,12000).catch(async err=>{console.error(await state());throw err});
    console.log(value);
    assert.equal(value.active,full);
    assert.equal(value.ready,true);
    if(desktop&&full)assert.ok(Math.abs(value.w-value.sw)<=1 && Math.abs(value.h-value.sh)<=1);
    if(!desktop)assert.equal(value.dom,full);
    assert.ok(Math.abs(value.canvas[0]-value.w)<2 && Math.abs(value.canvas[1]-value.h)<2);
    return value;
  };
  await pause(800);
  const base=await check(false);
  await press('#settings');
  await pause(500);
  await press('#picture-fullscreen');
  const full=await check(true);
  if(!full.open){await press('#settings');await pause(450);}
  await press('#picture-fullscreen');
  const normal=await check(false);
  assert.deepEqual(normal.canvas,base.canvas);
  if(desktop){
    const f11=async()=>{
      for(const type of ['rawKeyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:'F11',code:'F11',windowsVirtualKeyCode:122,nativeVirtualKeyCode:122});
    };
    await f11();await check(true);
    await call('Page.reload',{ignoreCache:true});await pause(1500);
    await until(()=>ev(()=>window.cottage?.state.ready).catch(()=>false),'ready again',90000);
    await check(true);await f11();await check(false);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS display switch');
}
