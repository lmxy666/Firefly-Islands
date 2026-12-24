import {mkdirSync,writeFileSync} from 'node:fs';
import {once} from 'node:events';

import {setTimeout as pause} from 'node:timers/promises';
import assert from 'node:assert/strict';

const viewport={width:1920,height:1080};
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
    const output=new URL('../Comparison/Rays-v2/',import.meta.url);
    mkdirSync(output,{recursive:true});
    await ev(()=>{
      document.querySelector('.picture-modes button:last-child').click();
      const play=document.querySelector('#climate-play');
      if(play.textContent.includes('暂停'))play.click();
      const hour=document.querySelector('#climate-hour');hour.value=570;hour.dispatchEvent(new Event('input'));
      document.querySelector('[data-weather=clear]').click();
      const b=document.querySelector('#ray-options button');
      if(b.ariaPressed==='false')b.click();
    });
    await until(()=>ev(()=>!document.querySelector('#ray-options button').ariaBusy),'BVH',110000);
    await pause(1000);
    const info=await ev(()=>{
      const c=cottage,canvas=c.renderer.domElement;
      return [c.state.qualityMode,c.climate.minute,canvas.width,canvas.height,c.state.ratio,document.querySelector('#ray-options button').ariaPressed];
    });
    console.log(info);assert.equal(info[0],'high');assert.equal(info[5],'true');
    for(const spec of [
      ['lake',351,12,168,102,-26,26]
    ]){
      await ev(([_,x,y,z,height,az,alt])=>{
        const {state,camera,controls}=cottage;
        state.touched=true;controls.enableDamping=false;
        controls.target.set(x,y,z);
        const yaw=az*Math.PI/180,pitch=alt*Math.PI/180;
        camera.position.copy(controls.target).addScaledVector(new cottage.THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)),800);
        camera.clearViewOffset();camera.zoom=innerHeight/height;
        camera.updateProjectionMatrix();controls.update();camera.updateMatrixWorld();
      },spec);
      await pause(1200);
      // Both captures run synchronously between animation ticks. Only the
      // regular ray switch changes; use the same live WebGL final pass.
      const images=await ev(()=>{
        const {scene,camera,pipeline,renderer,light,climate}=cottage;
        const water=scene.children.find(mesh=>mesh.material?.uniforms?.uWave);
        const btn=document.querySelector('#ray-options button');
        const take=on=>{
          if((btn.ariaPressed==='true')!==on)btn.click();
          if(btn.ariaBusy||Boolean(water.material.uniforms.pondScene)!==on)throw Error('ray state');
          pipeline.resetView();
          for(let i=0;i<6;i++)pipeline.render(scene,camera);
          if(renderer.info.programs.some(p=>p.diagnostics?.runnable===false)||renderer.getContext().isContextLost())throw Error('shader failure');
          if(on&&!water.material.uniforms.uRayFrameReady?.value)throw Error('reflection history unavailable');
          return {matrix:[...camera.matrixWorld.elements,...camera.projectionMatrix.elements,light.uniforms.uTime.value,...light.sunDir.toArray(),climate.minute],image:renderer.domElement.toDataURL('image/png').split(',')[1]};
        };
        return [take(false),take(true)];
      });
      assert.deepEqual(images[0].matrix,images[1].matrix);
      assert.notEqual(images[0].image,images[1].image);
      images.forEach(({image},i)=>writeFileSync(new URL(spec[0]+(i?'-on.png':'-off.png'),output),Buffer.from(image,'base64')));
      console.log('captured',spec[0],images[0].matrix.slice(-5),images.map(a=>a.image.length));
    }
    assert.deepEqual(errors,[]);
  }finally{ws.close()}
}
