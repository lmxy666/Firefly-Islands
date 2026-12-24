import assert from 'node:assert/strict';
import {village} from '../firefly/willow.js';
import {walls,roofs,paints} from '../firefly/house-finishes.js';
import {buildHouse,shapedRecord,houseGeometry} from '../firefly/house-builder.js';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';

const old=village(true),current=village(false);
assert.equal(old.filter(e=>e.houseSite).length,23);
assert(!old.some(e=>e.houseSite?.form.finish||e.houseSite?.form.landmark));
assert.deepEqual(current,village(false));
assert.equal(new Set(current.map(e=>e.seed)).size,current.length);
const sites=current.filter(e=>e.houseSite);
assert.equal(sites.length,28);
for(const [key,choices] of Object.entries({wall:walls,roof:roofs,paint:paints})){
  const selected=new Set(sites.map(e=>e.houseSite.form.finish[key]));
  assert.deepEqual(selected,new Set(choices.map(c=>c[0])));
}
const terrain={height:()=>0,trail:{at:()=>50}};
const rotating=new Set(),byId=new Map();
for(const {seed,houseSite:site} of sites){
  const f=site.form;
  byId.set(seed,site);
  if(f.support)assert(byId.has(f.support.id));
  assert.equal(new Set(f.windows.map(w=>w.id)).size,f.windows.length);
  if(!f.landmark)continue;
  const house=shapedRecord({...site,baseWorld:12},f,seed);
  const model=buildHouse(house,terrain);
  const geo=houseGeometry(T,[model],[house]);
  model.quads.forEach((q,i)=>{
    if(!q.pivot)return;
    rotating.add(q.facade[0]);
    assert(q.points.flat().every(Number.isFinite));
    assert.deepEqual(q.pivot.slice(0,3).map(Math.fround),Array.from(geo.attributes.aHome.array.slice(i*16,i*16+3)));
  });
}
assert.deepEqual(rotating,new Set([-6,-7,-8]));
console.log('Willow: complete finish palette, unique ids, storeys, clock, sails and classic preset passed.');
