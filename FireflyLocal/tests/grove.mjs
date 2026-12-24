import assert from 'node:assert/strict';
globalThis.location={search:'?world=grove'};
globalThis.addEventListener=()=>{};
const {willowKey,village}=await import('../firefly/willow.js');
const {Y:T}=await import('../firefly/assets/chunk-42KUTVXZ.js');
const {buildPathBarrier}=await import('../firefly/path-barriers.js');
const {createBridges}=await import('../firefly/bridges.js');
const {shapedRecord,buildHouse,houseGeometry}=await import('../firefly/house-builder.js');
const {waterside,heartwoodPicks,crownFor}=await import('../firefly/elven-bowers.js');
assert.equal(willowKey,'cottage-island-grove-v1');
const plan=village();
assert.deepEqual(plan,village());
assert.equal(plan.filter(e=>e.pick?.kind==='ancient').length,3);
const arches=plan.filter(e=>e.bridgeSite).map(e=>e.bridgeSite);
assert.deepEqual(new Set(arches.map(s=>s.style)),new Set(['moon','root','silk']));
const land={height:()=>0,open:()=>true,blocks:{surfaceHeight:()=>0,elevation:{at:()=>0}},
 water:{at:(x,z)=>17-z,levelAt:()=>0},trail:{at:(x,z)=>Math.abs(x)-4,drop:()=>0},edge:()=>52};
const beds={sheds:{records:[]},wood:{scan:()=>[]}};
const scene=new T.Scene(),bridges=land.bridges=createBridges(T,land,scene,new T.MeshBasicMaterial(),beds,x=>x);
const log={give:(b,l)=>b.give(l),take:(b,f)=>b.take(f)};
const counts=[];
for(const style of ['moon','root','silk']){
  bridges.place(log,{a:{x:0,z:-18},b:{x:0,z:18},style});
  for(let z=-18;z<=18;z++)assert.equal(bridges.sample(0,z).rail,false);
  const mesh=scene.children[0];
  counts.push(mesh.geometry.attributes.position.count);
  for(const a of Object.values(mesh.geometry.attributes))assert(a.array.every(Number.isFinite));
  assert(bridges.erase(log,0,0));assert.equal(bridges.sample(0,0),null);
}
assert.equal(new Set(counts).size,3);
const layout={posts:[{x:-22,z:0},{x:22,z:0}],links:[true,false]};
for(const style of ['stone','wood']){
  const wall=buildPathBarrier({style,height:style==='stone'?9.5:4,seed:17},layout,land);
  assert.equal(wall.openings,1);
  assert(wall.quads.some(q=>q.kind===16.54));
  assert(wall.quads.every(q=>q.points.flat().every(Number.isFinite)));
}
for(const type of ['square','round']){
  const h=shapedRecord({x:0,z:0,yaw:Math.PI/2,size:13,baseWorld:0},{type,w:10,d:10,wall:16,roof:18,crown:.24},32);
  waterside(h,land,beds);
  assert.equal(h.form.parts[0].kind,'dock');
  assert.equal(type==='square'?h.form.parts[0].side:h.form.parts[0].u*4,3);
  const model=buildHouse(h,land);
  const geo=houseGeometry(T,[model],[h]);
  for(const attr of Object.values(geo.attributes))assert(attr.array.every(Number.isFinite));
  geo.dispose();
  h.form.parts=[];h.form.bower=true;
  waterside(h,land,beds);
  assert.equal(h.form.parts.length,0);
  assert.equal(crownFor(h).form.support.id,h.houseId);
}
assert(heartwoodPicks([128,19,111]).every(p=>p.every(Number.isFinite)));
console.log('Grove saves, gates, bridge variants, rotated lake docks and tree anchors passed');
