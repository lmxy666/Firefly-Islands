import assert from 'node:assert/strict';
globalThis.location=new URL('http://localhost/firefly/?world=throne&edition=ranges');
const {village,willowKey}=await import('../firefly/willow.js');
const {throneGrade}=await import('../firefly/throne.js');
const {throneWorks}=await import('../firefly/throne-scene.js');
const plan=village();
assert.equal(willowKey,'cottage-island-iron-throne-v2');
assert.equal(plan.filter(e=>e.tool==='tree').length,11);
assert.equal(plan.filter(e=>e.houseSite).length,36);
assert(!plan.some(e=>e.houseSite?.form.quarry));
const rockFaces=throneWorks(throneGrade).filter(f=>f.kind===17.87||f.kind===17.94);
for(const q of rockFaces){
  if(q.points.every(p=>p[1]<0))continue;
  const xs=q.points.map(p=>p[0]),zs=q.points.map(p=>p[2]);
  assert(Math.max(...xs)<182||Math.min(...xs)>298||Math.max(...zs)<37||Math.min(...zs)>73,
    'Mountain face crosses the royal hall or its wings');
}
for(const {houseSite:h} of plan.filter(e=>e.houseSite&&!e.houseSite.form.support)){
  const y=throneGrade(h.x,h.z)-1;
  const overlap=rockFaces.some(q=>q.points.some(([x,v,z])=>v>=y&&Math.abs(x-h.x)<h.form.w&&Math.abs(z-h.z)<h.form.d));
  assert(!overlap,'Crag in ground floor at '+[h.x,h.z]);
}
