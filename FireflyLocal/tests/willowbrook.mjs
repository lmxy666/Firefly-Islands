import assert from 'node:assert/strict';
import {brookPlan,brookShore,brookGrade,lots,district,outing,brookKey} from '../firefly/willowbrook.js';
import {commons} from '../firefly/brook-scenery.js';
import {openIsland} from '../firefly/island-save.js';
import {bridgeSpan} from '../firefly/bridges.js';
import {gallery} from '../firefly/gallery.js';
import {shapedRecord} from '../firefly/house-builder.js';
import {village,shoreline,willowKey} from '../firefly/willow.js';

const area=polygon=>Math.abs(polygon.reduce((sum,[x,z],i)=>{
  const [u,v]=polygon[(i+1)%polygon.length];
  return sum+x*v-z*u;
},0)/2);
const ratio=area(brookShore())/area(shoreline());
assert(ratio>2&&ratio<3);
const log=brookPlan();
assert.deepEqual(log,brookPlan());
assert.equal(new Set(log.map(a=>a.seed)).size,log.length);
assert(log.length<1200);
const people=log.filter(e=>e.resident).map(e=>e.resident);
assert.equal(people.length,24);
assert.equal(new Set(people.map(p=>p.job)).size,9);
assert.equal(district({x:240,z:354}),'南门');
assert.equal(district({x:240,z:78}),'北山城堡');
for(const p of people)assert.notDeepEqual(outing(p,500),outing(p,750));
const height=(x,z)=>lots(x,z,brookGrade(x,z));
for(let z=77;z<131;z+=.25)assert(Math.abs(height(240,z)-height(240,z+2.4))<=1.65);
const spans=log.filter(e=>e.bridgeSite).map(e=>bridgeSpan(e.bridgeSite,{blocks:{surfaceHeight:height}}));
assert.equal(spans.length,5);
assert.equal(spans.filter(s=>s.stone).length,2);
for(const s of spans){
  for(let t=.1;t<s.len;t+=.4){
    const [x,,z]=s.point(t,0,0);
    assert(!s.at(x,z).rail);
    assert(Math.abs(s.at(x,z).y-s.level(t))<1e-5);
  }
}
const fixtures=commons(height);
assert(fixtures.length>2000);
for(const f of fixtures){
  assert.equal(f.points.length,4);
  assert([...f.points.flat(),...f.normal,...f.uv.flat(),f.tone,f.kind].every(Number.isFinite));
}
const houses=new Map();
for(const {seed,houseSite:r} of log.filter(e=>e.houseSite)){
  const support=r.form.support;
  const parent=houses.get(support?.id);
  if(support)assert(parent);
  const baseWorld=parent?parent.baseWorld+parent.form.wall+.11:height(r.x,r.z);
  houses.set(seed,shapedRecord({...r,baseWorld},r.form,seed));
}
assert.equal(houses.size,61);
const all=[...houses.values()];
for(const sign of [-1,1]){
  const wing=all.find(h=>h.x===240+sign*37&&h.form.support);
  assert(gallery(all[1],wing,all,[],[])?.sky);
}
const values=new Map([[willowKey,JSON.stringify({v:1,entries:village()})],['cottage-island-garden','original']]);
const initial=values.get(willowKey);
const host={addEventListener(){},localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}};
const town=openIsland(brookKey,brookPlan,host);
town.add({tool:'road',seed:88});town.flush();
assert.equal(openIsland(brookKey,brookPlan,host).entries().length,log.length+1);
assert.equal(values.get(willowKey),initial);
assert.equal(values.get('cottage-island-garden'),'original');
console.log('Willowbrook: terrain, fixtures, crossings, galleries, schedules and isolated save passed.');
