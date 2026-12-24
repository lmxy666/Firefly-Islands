import assert from 'node:assert/strict';
globalThis.location=new URL('http://localhost/firefly/?world=ember');
const {buildHouse,shapedRecord}=await import('../firefly/house-builder.js');
const {currentFinish,finishCodes,walls,paints,roofs}=await import('../firefly/house-finishes.js');
const {insignia,forgeLabels}=await import('../firefly/dwarf.js');
const {badges}=await import('../firefly/forge-glyphs.js');
const {planPart,changeParts}=await import('../firefly/facade-parts.js');
const terrain={height:()=>0,blocks:{elevation:{at:()=>0}},trail:{at:()=>50}};
for(const key of Object.keys(forgeLabels))assert(badges[key],key);
for(const [wall] of walls)for(const [paint] of paints)for(const [roof] of roofs){
  const finish={wall,paint,roof};
  assert.deepEqual(currentFinish({finish}),finish);
}
assert.deepEqual(currentFinish({}),{wall:'stone',paint:'natural',roof:'copper'});
for(const type of ['square','round']){
  const f={type,w:12,d:12,wall:22,roof:11,crown:.2,windows:[{side:0,u:.16,h:.45,id:1,surface:'wall'}]};
  const build=form=>shapedRecord({x:0,z:0,baseWorld:0,yaw:0,size:16},form,14);
  const counts=new Set();
  for(const [wall] of walls){
    const finish={wall};
    const m=buildHouse(build({...f,finish}),terrain),code=finishCodes(finish)[0];
    const parts=m.quads.filter(q=>q.kind>22.5);
    assert(parts.length>0);
    counts.add(parts.length);
    for(const q of parts){
      assert.equal(q.kind,22+code);
      assert(q.points.flat().every(Number.isFinite));
      assert(q.normal.every(Number.isFinite));
    }
  }
  assert(counts.size>=5);
  for(const kind of Object.keys(insignia))for(const size of [0,1,2]){
    const display=build(f),m=buildHouse(display,terrain);
    const hit={...m,display,section:1,point:[0,11,12]};
    const [x,z]=m.panels[0].side.at(.16*m.panels[0].side.length);
    const blocked=planPart({...hit,point:[x,11,z]},{kind,size},[display]);
    assert(!blocked.mount&&blocked.hint.includes('窗'),blocked.hint);
    const plan=planPart(hit,{kind,size},[display]);
    assert(plan.mount,kind+' '+plan.hint);
    const applied=changeParts(f,plan),r=build(JSON.parse(JSON.stringify(applied)));
    const after=buildHouse(r,terrain);
    assert(after.quads.some(q=>q.partId===1),kind);
    const overlap=planPart({...hit,...after,display:r},{kind,size},[r]);
    assert(!overlap.mount);
    const removed=changeParts(applied,planPart({...hit,...after,partId:1,display:r},{kind:'remove',size},[r]));
    assert.equal(removed.parts.length,0);
  }
}
console.log('Forge cladding, finish compatibility, shield fittings and removal passed');
