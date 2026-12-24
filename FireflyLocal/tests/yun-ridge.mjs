import assert from 'node:assert/strict';
globalThis.location={search:'?world=yun'};
globalThis.addEventListener=()=>{};
const {willowKey,village}=await import('../firefly/willow.js');
const {yun,yunOld,yunKey,peaks,yunGrade,yunBoundary,nearestPeak,falls,flights,passages,gardenPools}=await import('../firefly/yun-map.js');
const {suspendedTrails}=await import('../firefly/yun-walkways.js');
const {nocturne}=await import('../firefly/night-map.js');
assert(yun&&!yunOld&&!nocturne);
assert.equal(yunKey,'cottage-island-yun-v2');
assert.equal(willowKey,yunKey);
assert.equal(peaks.length,9);
const area=peaks.map(p=>Math.abs(p.ring.reduce((s,[x,z],i,a)=>{
  const [u,v]=a[(i+1)%a.length];return s+x*v-u*z;
},0))*.5);
assert(Math.max(...area)>Math.min(...area)*5);
assert(new Set(peaks.map(p=>p.z)).size>=8);
assert.deepEqual([passages.length,flights.length,gardenPools.length,falls.length],[13,7,6,10]);
const edge=yunBoundary(),grade=(x,z)=>yunGrade(x,z,0,edge(x,z));
const links=peaks.map(()=>[]);
for(const [x,z,u,v] of passages){
  const a=nearestPeak(x,z).id,b=nearestPeak(u,v).id;
  assert(edge(x,z)>4&&edge(u,v)>4);
  assert.notEqual(a,b);links[a].push(b);links[b].push(a);
}
const seen=new Set([0]);
for(const i of seen)for(const b of links[i])seen.add(b);
assert.equal(seen.size,peaks.length);
const plan=village(),id=new Set(),bases=[],level=[];
for(const {houseSite:s,seed} of plan){
  if(!s)continue;
  assert(!id.has(seed));id.add(seed);
  if(s.form.support)assert(id.has(s.form.support.id));
  else{
    bases.push(nearestPeak(s.x,s.z).id);
    level.push(grade(s.x,s.z));
    assert(edge(s.x,s.z)>0);
  }
}
assert(Math.max(...level)-Math.min(...level)>138);
assert.equal(new Set(bases).size,9);
assert.equal(id.size,88);assert.equal(bases.length,62);
assert.equal(plan.filter(p=>p.tool==='villager').length,41);
let draws=0,bump=0,mark;
const trails=suspendedTrails({edge,blocks:{surfaceHeight:(x,z)=>grade(x,z)+(mark&&Math.hypot(mark.x-x,mark.z-z)<1.6?bump:0)}},faces=>{
  draws++;
  assert(faces.length>1000);
  assert(faces.every(f=>f.normal.every(Number.isFinite)&&f.points.every(p=>p.every(Number.isFinite))));
});
trails.rebuild();
assert.equal(trails.paths.length,4);assert.equal(trails.pavilions.length,6);
for(const row of trails.paths){
  assert(row.length>100);
  for(let i=1;i<row.length;i++){
    const a=row[i-1],b=row[i];
    for(let j=0;j<=8;j++){
      const t=j*.125,p=trails.sample(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);
      assert(p?.platform&&!p.rail);
      assert(Math.abs(p.y-(a.y+(b.y-a.y)*t+.07))<.12);
    }
  }
  for(const p of [row[0],row.at(-1)])assert(edge(p.x,p.z)>0);
  const middle=row.find(p=>p.w<5&&p.s>19);
  const [rx,,rz]=middle.point(middle.w-.25);
  assert(trails.sample(rx,rz)?.rail);
}
for(const q of trails.pavilions)assert(trails.sample(q.x,q.z)?.covered);
assert(!trails.sample(-20,-20));
const old=trails.paths;
trails.rebuild();assert.equal(trails.paths,old);assert.equal(draws,1);
mark=old[0][0];bump=1.16;trails.rebuild();
assert.notEqual(trails.paths,old);assert.equal(draws,2);
assert(trails.paths[0][0].y>mark.y+1);
console.log('九峰高差、可达性、亭台、栏杆、地形重建与仙族独立存档通过');
