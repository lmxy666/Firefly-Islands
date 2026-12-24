import {once} from 'node:events';

import {setTimeout as pause} from 'node:timers/promises';
import assert from 'node:assert/strict';

const viewport={width:960,height:600};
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
    await call('Emulation.setDeviceMetricsOverride',{...viewport,deviceScaleFactor:1,mobile:false});
    
    await until(()=>evaluate(()=>window.cottage?.state.ready),'game ready',120000);
    const ev=evaluate;
    await call('Log.enable');
    const worlds=process.argv.slice(3);
    assert.ok(worlds.every(k=>['willowbrook','local','throne','selene','yun','nocturne'].includes(k)));
    for(const world of worlds.length?worlds:['willowbrook']){
      if(!await ev(k=>new URLSearchParams(location.search).get("world")===k,world)){
        await call('Page.navigate',{url:'https://islands.firefly.local/firefly/index.html?'+(world==='local'?'':'world='+world+'&')+'parity=1'});
        await pause(900);
        await until(()=>ev(k=>(new URLSearchParams(location.search).get('world')||'local')===k&&window.cottage?.state.ready,world).catch(()=>false),'ready '+world,110000);
      }
      const state=()=>ev(()=>{
        const b=document.querySelector('#ray-options button'),water=cottage.scene.children.find(mesh=>mesh.material?.uniforms?.uWave);
        return b&&{on:b.ariaPressed,busy:b.ariaBusy,title:b.title,bvh:water.material.uniforms.pondScene?.value.index.image.width,
        lost:cottage.renderer.getContext().isContextLost(),water:b.parentElement.nextElementSibling.querySelector('button').ariaPressed,
        status:document.querySelector('#ray-status').textContent,tex:water.material.uniforms.pondScene?.value.position.uuid,
        failed:cottage.renderer.info.programs.some(p=>p.diagnostics?.runnable===false)};
      });
      await until(state,'ray button');
      const switchRay=()=>ev(()=>document.querySelector('#ray-options button').click());
      if((await state()).on==='false')await switchRay();
      await until(async()=>!(await state()).busy,'ray ready',90000);
      await pause(550);
      const result=await state();console.log(world,result,errors);
      assert.equal(result.on,'true');assert.ok(result.bvh>0&&!result.lost);
      assert.equal(result.water,'true');assert.equal(result.status,'');assert.equal(result.failed,false);
      const togglePond=()=>ev(()=>document.querySelectorAll('#ray-options button')[1].click());
      await togglePond();assert.equal((await state()).bvh,undefined);
      await togglePond();assert.equal((await state()).tex,result.tex);
      if(world==='local'){
        const click=async(x,y)=>{
          for(const type of ['mouseMoved','mousePressed','mouseReleased']){
            await call('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1,buttons:type==='mousePressed'?1:0});await pause(120);
          }
        };
        await click(...await ev(()=>{const r=document.querySelector('#tree').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}));
        await pause(400);
        const leaves=()=>ev(()=>cottage.foliage.mesh.children.reduce((n,m)=>n+m.geometry.instanceCount,0));
        const initial=await leaves();
        for(const [x,y] of [[480,308],[396,268],[524,274],[576,312]]){
          await click(x,y);await pause(440);
          if(await leaves()>initial)break;
        }
        console.log('sprays',initial,await leaves());assert.ok(await leaves()>initial);
        await until(async()=>{const s=await state();return s.bvh&&!s.busy&&s.tex!==result.tex;},'rebuild after planting',60000);
        console.log('tree edit rebuilt BVH');
      }
      await switchRay();assert.equal((await state()).on,'false');assert.equal((await state()).water,'false');
      await switchRay();assert.ok((await state()).bvh);
      await switchRay();
      assert.deepEqual(errors,[]);
    }
  } finally { ws.close(); }
}
