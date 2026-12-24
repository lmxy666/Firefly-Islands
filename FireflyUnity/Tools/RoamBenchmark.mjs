// Run with Node 24 and the same Chrome and graphics mode on both sides of a change.
// Time only game frames. A browser callback can run without a rendered island.
import {visitIslands} from './ExportSession.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
if(process.argv.length===2)process.argv.push('yun','nocturne');
const out=new URL('../Comparison/',import.meta.url);
mkdirSync(out,{recursive:true});
const width=2560,height=1440;

async function sample(mode){
  const c=cottage,{camera,controls,state,renderer}=c;
  const gl=renderer.getContext(),drawn=[],ratios=new Set(),long=[];
  const start=performance.now();
  const observer=new PerformanceObserver(list=>{
    for(const item of list.getEntries())long.push(Math.round(item.duration));
  });
  observer.observe({type:'longtask'});
  const lastFrame=state.last;
  let before=lastFrame,previous=start,now=start,entry;
  try{
    if(mode==='enter'){
      const [x,z]=c.nocturne?[371,526]:[548,586];
      c.tools.villagers.walk.tour(x,z,'港口',()=>'',Math.PI,.13);
      entry=performance.now()-start;
    }
    await new Promise((ok,fail)=>requestAnimationFrame(function next(t){
      if(gl.isContextLost()||document.hidden)return fail(Error('Context lost or hidden'));
      if(mode==='turn'){
        const step=.16*Math.min(.07,Math.max(0,(t-previous)/1000));
        camera.position.sub(controls.target).applyAxisAngle(camera.up,step).add(controls.target);
        controls.update();
      }
      if(state.last>before){
        drawn.push(state.last);before=state.last;
        ratios.add(+state.ratio.toFixed(3));
      }
      now=performance.now();previous=t;
      if(now-start>(mode==='enter'?1150:4500))ok();else requestAnimationFrame(next);
    }));
    for(const item of observer.takeRecords())long.push(Math.round(item.duration));
  }finally{observer.disconnect();}
  if(drawn.length<3)throw Error('Too few island frames');
  const span=drawn.at(-1)-drawn[0];
  const times=drawn.slice(1).map((x,i)=>x-drawn[i]);
  // Include the entry frame even if the handover spans multiple refresh intervals.
  if(mode==='enter')times.push(drawn[0]-lastFrame);
  times.sort((a,b)=>a-b);
  const pct=k=>+times[Math.ceil(k*times.length)-1].toFixed(1);
  return {mode,entryMs:entry==null?undefined:+entry.toFixed(1),frames:drawn.length,
    fps:+((drawn.length-1)*1000/span).toFixed(1),p95ms:pct(.95),maxMs:pct(1),
    ratios:[...ratios],longTasks:long};
}

await visitIslands({width,height},async(world,ev,call,errors)=>{
  assert(['yun','nocturne'].includes(world));
  await pause(1400);
  const result=await ev(()=>{
    const g=cottage.renderer.getContext(),ext=g.getExtension('WEBGL_debug_renderer_info');
    const js=performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname)
      .filter(path=>path.endsWith('.js'));
    return {gpu:ext&&g.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      readyMs:Math.round(performance.getEntriesByName('island-interactive')[0].startTime),
      modules:js.length,duplicates:js.filter((s,i)=>js.indexOf(s)!==i)};
  });
  assert.deepEqual(result.duplicates,[]);
  const phases=[];
  for(const step of ['still','turn','enter','firstPerson'])phases.push(await ev(sample,step));
  await ev(()=>cottage.tools.villagers.walk.exit());
  assert.deepEqual(errors,[]);
  console.log(world,result,phases);
  writeFileSync(new URL('roam-'+world+'.json',out),
    JSON.stringify({world,width,height,...result,phases},null,2)+'\n');
});
