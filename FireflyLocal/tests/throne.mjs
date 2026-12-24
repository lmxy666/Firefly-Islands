import assert from 'node:assert/strict';
globalThis.location=new URL('http://localhost/firefly/?world=throne');
const {village,willowKey,shoreline,classic}=await import('../firefly/willow.js');
const {dwarf,works}=await import('../firefly/dwarf.js');
const {throneGrade:height,throneKey,district}=await import('../firefly/throne.js');
const {throneWorks}=await import('../firefly/throne-scene.js');
const {bridgeSpan}=await import('../firefly/bridges.js');
const {shapedRecord,buildHouse}=await import('../firefly/house-builder.js');
const {resolveStoreys,supported}=await import('../firefly/house-storeys.js');
const {gallery}=await import('../firefly/gallery.js');
const {planPart,changeParts}=await import('../firefly/facade-parts.js');
const {badges}=await import('../firefly/forge-glyphs.js');
assert(dwarf&&!classic);
assert.equal(willowKey,throneKey);
assert(!/ember|willow|garden/.test(willowKey));
const land=shoreline(),area=Math.abs(land.reduce((a,[x,z],i)=>{const [u,v]=land[(i+1)%land.length];return a+x*v-z*u},0))/2;
assert(area>2*Math.PI*164*128&&area<3*Math.PI*164*128);
const plan=village();
assert.deepEqual(plan,village());
assert.equal(new Set(plan.map(r=>r.seed)).size,plan.length);
const terrain={height,blocks:{elevation:{at:()=>0},surfaceHeight:height},trail:{at:()=>50}};
const structures=resolveStoreys(plan.filter(e=>e.houseSite).map(({houseSite:p,seed})=>shapedRecord(p,p.form,seed)),terrain);
const scene=throneWorks(height,undefined,structures);
assert(scene.length>10000);
for(const q of scene)assert(q.points.flat().every(Number.isFinite)&&Number.isFinite(q.kind)&&q.normal.every(Number.isFinite));
// With occupied cliffs the rock may project over the roof, but never into
// the room. Use oriented volumes including every storey and the royal hall.
const rockFaces=scene.filter(q=>q.kind===17.87||q.kind===17.94);
assert(rockFaces.length>100&&rockFaces.length<55000);
assert(rockFaces.some(f=>f.points.some(p=>p[1]<-60)));
assert.equal(plan.filter(e=>e.tool==='tree').length,8);
assert(plan.filter(e=>e.tool==='stone').length>=45);
const halls=structures.filter(h=>h.form.quarry);
assert.equal(halls.length,6);
assert.equal(new Set(halls.map(h=>Math.round(h.baseWorld))).size,6);
for(const h of structures){
  const {x,z,baseWorld:y,yaw,form:f}=h,c=Math.cos(yaw),s=Math.sin(yaw);
  let canopy=false;
  for(const q of rockFaces){
    for(const [u,v,w] of q.points){
      if(v<y||Math.abs(u-x)>50||Math.abs(w-z)>50)continue;
      const a=(u-x)*c-(w-z)*s,b=(u-x)*s+(w-z)*c;
      if(Math.abs(a)>=f.w||Math.abs(b)>=f.d)continue;
      assert(v>=y+f.wall,'Rock inside room '+[x,z,y]);
      if(Math.abs(a)<f.w*.8&&Math.abs(b)<f.d*.8)canopy=true;
    }
  }
  if(f.quarry)assert(canopy,'No overhang for '+f.quarry);
}
for(const h of structures.filter(h=>h.form.support)){
  const parent=structures.find(p=>p.houseId===h.form.support.id);
  assert(supported(h,parent),'unstable upper storey '+h.houseId);
}
const links=structures.flatMap((a,i)=>structures.slice(i+1).map(b=>gallery(a,b,structures))).filter(Boolean);
assert(links.some(l=>l.sky));
for(const kind of Object.keys(works)){
  assert(badges[kind]);
  const f={type:'square',wall:23,roof:15,w:16,d:13,crown:.37,windows:[]};
  const site=form=>shapedRecord({x:110,z:174,yaw:0,size:16,baseWorld:13},form,1);
  const display=site(f),m=buildHouse(display,terrain);
  const plan=planPart({...m,display,section:1,point:[110,26,187]},{kind,size:1},[display]);
  assert(plan.mount,plan.hint);
  const edited=changeParts(f,plan),geo=buildHouse(site(edited),terrain);
  assert(geo.quads.some(q=>q.partId===1),kind);
  assert.equal(changeParts(edited,{remove:1}).roof,15);
}
const bridges=plan.filter(e=>e.bridgeSite).map(e=>bridgeSpan(e.bridgeSite,terrain));
assert.equal(bridges.length,3);
assert.equal(bridges.filter(s=>s.royal).length,1);
const main=bridges.find(s=>s.royal);
assert(main.width>10&&main.at(240,230).y>height(240,230)+17);
const ground=z=>main.at(240,z)?.y??height(240,z);
for(let z=75;z<338;z+=.2)assert(Math.abs(ground(z)-ground(z+.2))<.65);
assert.equal(district({x:240,z:339}),'山脚营地');
assert.equal(district({x:240,z:67}),'先祖王殿');
console.log('Throne terrain, castings, gallery links, upper supports, bridge and route passed');
