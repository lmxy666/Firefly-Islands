import assert from 'node:assert/strict';
globalThis.location={search:'?world=yun&edition=court'};
globalThis.addEventListener=()=>{};
const {willowKey,village}=await import('../firefly/willow.js');
const {yun,yunKey,yunBoundary,yunGrade,peaks,falls,waterfallLip,passages,landings,nearestPeak,gardenPools}=await import('../firefly/yun-map.js');
const {regions}=await import('../firefly/world-atlas.js');
const {lotusPools}=await import('../firefly/yun-water.js');
const {flightSchedule}=await import('../firefly/yun-flight.js');
const {sweptRoof}=await import('../firefly/yun-timber.js');
const {buildPathBarrier}=await import('../firefly/path-barriers.js');
const {yunArt}=await import('../firefly/yun-ui.js');
const {finishCodes,currentFinish}=await import('../firefly/house-finishes.js');
const {furniture}=await import('../firefly/room-layout.js');
const {elf}=await import('../firefly/elf.js'),{dwarf}=await import('../firefly/dwarf.js');
assert.deepEqual(regions.map(a=>a[0]).sort(),['local','nocturne','selene','throne','willowbrook','yun']);
assert(yun&&!elf&&!dwarf);
assert.equal(yunKey,'cottage-island-yun-v1');
assert.equal(willowKey,yunKey);
assert.equal(furniture.bed[0],'架子床');assert.equal(furniture.sofa[0],'罗汉榻');
assert.equal(Object.keys(yunArt).length,19);
assert.equal(peaks.length,9);
const area=peaks.reduce((sum,peak)=>sum+peak.ring.reduce((v,[x,z],i,a)=>{
  const [u,w]=a[(i+1)%a.length];return v+(x*w-z*u)/2;
},0),0);
assert(area>222000&&area<250000);
const edge=yunBoundary(),height=(x,z)=>yunGrade(x,z,0,edge(x,z));
const neighbors=peaks.map(()=>[]);
for(const [x,z,u,v] of passages){
  assert(edge(x,z)>1&&edge(u,v)>1);
  const i=nearestPeak(x,z).id,j=nearestPeak(u,v).id;
  assert.notEqual(i,j);
  neighbors[i].push(j);neighbors[j].push(i);
}
const seen=new Set([7]);for(const id of seen)for(const dest of neighbors[id])seen.add(dest);
assert.equal(seen.size,9);
for(const [i,[x,z]] of landings.entries()){
  assert(edge(x,z)>3.81);
  assert.equal(nearestPeak(x,z).id,i);
}
for(const spec of falls){
  const [,x,z]=spec,lip=waterfallLip(spec);
  assert(lip>z&&edge(x,lip+1)<.05);assert(edge(x,lip-1)>.01);
}
const plan=village();
assert.deepEqual(plan,village());
assert.equal(new Set(plan.map(v=>v.seed)).size,plan.length);
const built=new Set();
let count=0;
for(const {houseSite,seed} of plan){
  if(!houseSite)continue;
  const f=houseSite.form;
  if(f.support)assert(built.has(f.support.id));
  else count++;
  built.add(seed);
  const look=currentFinish(f);
  assert.deepEqual(finishCodes(look),finishCodes(f.finish));
  const segments=[];
  sweptRoof(f,(kind,ps,n)=>{assert(Number.isFinite(kind));assert(ps.flat().every(Number.isFinite));assert(n.every(Number.isFinite));segments.push(kind)});
  if(f.roof)assert(segments.some(k=>k>17.01&&k<17.04));
}
assert.equal(count,57);assert.equal(built.size,83);
for(const [k,v] of Object.entries({tree:190,bridge:12,airport:1,villager:40}))assert.equal(plan.filter(e=>e.tool===k).length,v);
assert.deepEqual([...new Set(plan.filter(v=>v.tool==='tree').map(q=>q.pick.kind))].sort(),['blossom','fir','pine']);
const pond={tool:'water',pick:{waterMode:'pond',size:{water:5}},stamps:[[317,2200,1044]],flowHits:[[317,152]]};
assert.deepEqual(lotusPools(plan),gardenPools);
assert.equal(lotusPools([...plan,pond]).length,gardenPools.length+1);
assert.deepEqual(lotusPools([...plan,pond,'undo']),gardenPools);
assert.deepEqual(lotusPools([...plan,pond,'undo','redo']).at(-1).slice(0,2),[317,152]);
const foot={trail:{at:(x,z)=>Math.abs(x)-5,drop:()=>0},height:(x,z)=>Math.sin(x*.09)};
for(const style of ['stone','wood']){
  const wall=buildPathBarrier({style,height:style==='stone'?9:3.63,seed:8},
    {posts:[{x:-21,z:2},{x:-4,z:0},{x:17,z:1}],links:[true,true]},foot);
  assert(wall.openings>=1);
  assert(wall.quads.length>0&&wall.quads.every(f=>f.facade&&f.points.flat().every(Number.isFinite)));
  assert(wall.collision.links.some(q=>!q));
}
// One occupant leaves on a real route. At night everyone must be safely back
// on solid ground; the flight scheduler may never take an airship pilot.
let scans=0;
const wood={mesh:{userData:{skeleton:{}}},scan:()=>{scans++;return []}};
const people=[{x:320,z:515,y:23,id:1,elapsed:0},{x:90,z:186,y:82,id:2,aboard:true}];
const scheduler=flightSchedule({edge,water:{at:()=>10},blocks:{surfaceHeight:height}},
  {wood,sheds:{shown:[]}},people,()=>{});
const map={open:(x,z)=>edge(x,z)>3.8,height};
for(let i=0;i<48;i++)scheduler.tick(1/30,map,false);
assert.equal(scheduler.launched,1);
assert(people[0].swordFlight&&!people[1].swordFlight);
wood.mesh.userData.skeleton={};
scheduler.field.skyFloor(90,386);
for(let i=0;i<900;i++){
  scheduler.tick(1/30,map,true);
  assert(people.every(p=>[p.x,p.y,p.z].every(Number.isFinite)));
}
assert.equal(scans,2);
assert.equal(scheduler.arrived,1);
assert(!people[0].flight&&!people[0].swordFlight);
assert(edge(people[0].x,people[0].z)>3.8);
console.log('Cloud realm: atlas, peaks, bridges, tiles, walls, edited ponds and sword travel passed.');
