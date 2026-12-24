import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
globalThis.location=new URL('http://localhost/firefly/?world=ember&edition=classic');
const {demo,classic,willowKey,village}=await import('../firefly/willow.js');
const {buildHouse,shapedRecord,houseGeometry,initialHouseForm}=await import('../firefly/house-builder.js');
const {bridgeSpan}=await import('../firefly/bridges.js');
const {crystals}=await import('../firefly/forge-materials.js');
assert(demo&&!classic);
const {parseOrder}=await import('../firefly/order-plan.js');
const crystalsOrder=parseOrder('在熔岩池边放两簇紫晶');
assert.equal(crystalsOrder.count,2);
assert.equal(crystalsOrder.tone,'white');
assert.equal(crystalsOrder.landmark,'池塘');
assert.equal(willowKey,'cottage-island-ember-v2');
const plan=village();
assert.deepEqual(village(),plan);
assert.equal(new Set(plan.map(p=>p.seed)).size,plan.length);
for(const tool of ['tree','flowers','stone','bush','campfire','villager','water','road','fence','bridge','shed'])assert(plan.some(e=>e.tool===tool),tool);
const terrain={height:()=>0,blocks:{elevation:{at:()=>0},surfaceHeight:()=>0},trail:{at:()=>50}};
for(const e of plan.filter(e=>e.bridgeSite))assert(bridgeSpan(e.bridgeSite,terrain).stone);
for(const type of ['round','square']){
  const form=initialHouseForm({half:[12,11]},type);
  assert.equal(form.finish.wall,'stone');
  assert.equal(form.finish.roof,'copper');
  const house=shapedRecord({x:0,z:0,yaw:.6,size:16,baseWorld:2},form,5);
  form.windows=[{side:0,u:.3,h:.61,id:1,surface:'wall'}];
  const model=buildHouse(house,terrain);
  const geo=houseGeometry(T,[model],[house]);
  assert(Array.from(geo.attributes.aKind.array).includes(17.25));
  assert(Array.from(geo.attributes.position.array).every(Number.isFinite));
  assert(Array.from(geo.attributes.aTone.array).every(Number.isFinite));
  assert(Array.from(geo.attributes.normal.array).every(Number.isFinite));
}
for(let i=0;i<3;i++){
 const geo=crystals(T,[[[0,0,0],4,[0,0,0],.7,i]]);
 assert.equal(geo.attributes.position.count,geo.attributes.aGem.count);
 assert.equal(geo.attributes.position.count,225);
 assert(Array.from(geo.attributes.normal.array).every(Number.isFinite));
}
console.log('Forge: independent save key, editable buildings, materials, bridges and crystal variants passed');
