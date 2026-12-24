import assert from 'node:assert/strict';
globalThis.location={search:'?world=selene'};
globalThis.addEventListener=()=>{};
const {willowKey,shoreline,village}=await import('../firefly/willow.js');
const {elf,capital,groveKey}=await import('../firefly/elf.js');
const {capitalGrade,stairLevel,stations}=await import('../firefly/selene-map.js');
const {tools}=await import('../firefly/grove-arbor.js');
const {skiffs}=await import('../firefly/selene-skiffs.js');
const {portico}=await import('../firefly/selene-portal.js');

assert(elf&&capital);
assert.equal(willowKey,'cottage-island-selene-v1');
assert.notEqual(willowKey,groveKey);
const outline=shoreline();
const area=Math.abs(outline.reduce((a,[x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length];
  return a+(x*v-z*u)*.5;
},0));
assert(area>220000);
const plan=village();
assert.deepEqual(plan,village());
assert.equal(new Set(plan.map(e=>e.seed)).size,plan.length);
const towers=new Set();
let count=0;
for(const {houseSite:h,seed} of plan){
  if(!h)continue;
  const s=h.form.support;
  if(s)assert(towers.has(s.id),'Missing or late parent '+s.id);
  else count++;
  towers.add(seed);
}
assert.equal(towers.size,81);
assert.equal(count,62);
assert.equal(plan.filter(e=>e.resident).length,32);
assert.equal(plan.filter(e=>e.bridgeSite).length,12);
assert.equal(plan.filter(e=>e.pick?.kind==='ancient').length,4);
assert.equal(plan.filter(e=>e.airSite).length,1);
assert.equal(plan.filter(e=>e.bridgeSite?.parade).length,1);
for(const {x,z} of stations)assert(Math.abs(x-320)>6||z>440,'Keep the procession clear');
for(let z=125;z<=266;z+=.25){
  assert(Math.abs(capitalGrade(320,z)-stairLevel(z))<.25);
  assert(Math.abs(capitalGrade(320,z)-capitalGrade(320,z+.25))<.3);
}
const water={at:()=>-8,levelAt:()=>4};
const terrain={water,height:()=>4,groveCrests:[]};
function hulls(){
  const g=tools();
  skiffs(g,terrain);
  assert(g.quads.every(q=>q.points.flat().every(Number.isFinite)&&q.pivot.every(Number.isFinite)));
  return new Set(g.quads.map(q=>q.pivot[3])).size;
}
assert.equal(hulls(),4);
terrain.bridges={sample:(x,z)=>Math.abs(x-248)<2&&Math.abs(z-295)<2};
assert.equal(hulls(),3);
water.at=()=>2;
assert.equal(hulls(),0);
const g=tools(),door={x:320,z:107,y:4,nx:0,nz:1};
portico(g,terrain,{form:{royal:'palace'}},door);
assert.equal(terrain.groveCrests.length,2);
assert(terrain.groveCrests.every(([x,z,r])=>Math.abs(x-door.x)>r+4));
assert(g.quads.length>500&&g.quads.every(q=>q.points.flat().every(Number.isFinite)));
water.at=()=>-1;
const g2=tools();
portico(g2,terrain,{form:{royal:'palace'}},door);
assert.equal(g2.quads.length,0);
console.log('Selene save isolation, editable towers, terrain grades, skiffs and portal clearance passed.');
