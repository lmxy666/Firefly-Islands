import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {createRunoff} from '../firefly/runoff.js';

let hill=0,lake=0,road=0;
const terrain={
  box:{x0:-48,x1:48,z0:-42,z1:47},
  edge:(x,z)=>43.2-Math.hypot(x,z),
  blocks:{frontier:new Map(),surfaceHeight:(x,z)=>5-z*.18+(x<0&&z>18?hill:0)+(Math.abs(z-3)<=4?road:0)},
  water:{sunkAt:()=>0,at:(x,z)=>Math.hypot(x-18,z-1)-lake,levelAt:()=>3.5}
};
function simulation(){
  const scene=new T.Scene();
  const flow=createRunoff(T,scene,terrain,{uniforms:{uTime:{},uSun:{},uPass:{}}});
  let records=[];
  const log={give(bank,a){records.push([bank,a]);bank.give(a)}};
  return {scene,flow,paint(mode,x,z){flow.paint(log,[x,z],x,z,6,true,mode);},
    erase(){for(const [bank,a] of records)bank.drop(a);records=[];flow.step(.16)}};
}
const a=simulation(),b=simulation();
for(const s of [a,b]){
  s.paint('pour',0,-9);s.paint('spring',-12,14);
  s.flow.step(1/6);
}
function compare(){
  assert.deepEqual(a.flow.uniforms.uRunoff.value.image.data,b.flow.uniforms.uRunoff.value.image.data);
  for(const name of ['Surface runoff','Shoreline waterfalls']){
    const ga=a.scene.getObjectByName(name).geometry,gb=b.scene.getObjectByName(name).geometry;
    assert.deepEqual(ga.index.array,gb.index.array);
    for(const key in ga.attributes){
      const l=ga.attributes[key].array,r=gb.attributes[key].array;
      assert.equal(l.length,r.length);
      let err=0;
      for(let i=0;i<l.length;i++)err=Math.max(err,Math.abs(l[i]-r[i]));
      assert(err<1e-5,name+' '+key+' '+err);
    }
  }
  assert.equal(a.flow.dischargedVolume,b.flow.dischargedVolume);
}
function edit(area){
  a.flow.regrade(area);b.flow.invalidate();
  for(let k=0;k<4;k++){
    a.flow.step(1/6);b.flow.step(1/6);compare();
  }
}
compare();
const mesh=a.scene.getObjectByName('Surface runoff').geometry;
road=-.8;edit([-48,-2,48,8]);
hill=3;edit([-48,18,0,46]);
lake=10;edit([8,-9,28,11]);
lake=0;hill=0;a.flow.regrade([8,-9,28,11]);edit([-48,18,0,46]);
assert.equal(a.scene.getObjectByName('Surface runoff').geometry,mesh);
assert.notEqual(b.scene.getObjectByName('Surface runoff').geometry,mesh);
a.erase();
assert(!a.scene.getObjectByName('Surface runoff').visible);
assert.equal(a.flow.depthAt(0,0),0);
a.paint('pour',0,0);a.flow.step(1/6);
assert.equal(a.scene.getObjectByName('Surface runoff').geometry,mesh);
assert(a.flow.depthAt(0,0)>0);
a.flow.reset();assert.equal(a.flow.depthAt(0,0),0);
// Undo can arrive after terrain samples have yielded but before the new
// coastline is published. The next pour must never revive that old bucket.
{
  const clock=Object.getOwnPropertyDescriptor(globalThis,'performance');
  const listen=Object.getOwnPropertyDescriptor(globalThis,'addEventListener');
  const restore=(key,descriptor)=>descriptor?Object.defineProperty(globalThis,key,descriptor):delete globalThis[key];
  try{
    const ready=[];
    globalThis.addEventListener=(key,fn)=>{if(key==='cottage-ready')ready.push(fn)};
    const c=simulation();
    c.paint('pour',0,-29);c.flow.step(1/6);
    const before=c.scene.getObjectByName('Surface runoff').geometry;
    assert(c.flow.depthAt(0,-29)>0);
    for(const start of ready)start();
    let now=0;
    Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now+=8}});
    c.flow.invalidate();
    for(let frame=0;frame<6;frame++)c.flow.step(.016);
    assert.equal(c.scene.getObjectByName('Surface runoff').geometry,before);
    c.erase();
    for(let frame=0;frame<48;frame++)c.flow.step(.016);
    assert.notEqual(c.scene.getObjectByName('Surface runoff').geometry,before);
    c.paint('pour',0,26);c.flow.step(1/6);
    assert(c.flow.depthAt(0,26)>0);
    assert.equal(c.flow.depthAt(0,-29),0);
  }finally{
    restore('performance',clock);restore('addEventListener',listen);
  }
}
console.log('Edited riverbeds, water, moving shoreline and dormant grid reuse verified.');
