import assert from 'node:assert/strict';
globalThis.location={search:'?world=nocturne'};
globalThis.addEventListener=()=>{};
const {willowKey,village}=await import('../firefly/willow.js');
const {nocturne,nightKey,moonUp,quarter,nightBoundary,nightGrade,eclipses}=await import('../firefly/night-map.js');
const {moonPassages}=await import('../firefly/night-route.js');
const {yun}=await import('../firefly/yun-map.js');
assert(nocturne&&!yun);
assert.equal(nightKey,'cottage-island-nocturne-v1');
assert.equal(willowKey,nightKey);
assert.deepEqual([0,359.99,360,650,1079.99,1080,1439].map(moonUp),[true,true,false,false,false,true,true]);
const e=nightBoundary(),h=(x,z)=>nightGrade(x,z,0,e(x,z)),en=village();
assert.deepEqual(village(),en);
assert.equal(new Set(en.map(q=>q.seed)).size,en.length);
assert.equal(en.filter(p=>p.tool==='villager').length,40);
assert.equal(en.filter(p=>p.tool==='bridge').length,15);
const {shapedRecord,buildHouse}=await import('../firefly/house-builder.js');
const {resolveStoreys,supported}=await import('../firefly/house-storeys.js');
const {gallery,galleryFaces}=await import('../firefly/gallery.js');
const terrain={height:h,edge:e,blocks:{elevation:{at:()=>0},surfaceHeight:h},trail:{at:()=>50}};
const structures=resolveStoreys(en.filter(e=>e.houseSite).map(({houseSite:p,seed})=>shapedRecord(p,p.form,seed)),terrain);
const bases=structures.filter(q=>!q.form.support);
assert.equal(structures.length,84);
assert.equal(bases.length,57);
assert.equal(new Set(bases.map(p=>quarter(p.x,p.z))).size,4);
assert(bases.every(p=>e(p.x,p.z)>10));
assert(bases.some(p=>p.form.parts?.some(q=>q.kind==='basement')));
for(const q of structures.filter(q=>q.form.support)){
  assert(supported(q,structures.find(p=>p.houseId===q.form.support.id)));
}
for(const name of ['abbey','spire','library','chapel','keep','mausoleum']){
  const s=structures.find(q=>q.form.noctis===name);
  assert(s,name);
  const m=buildHouse(s,terrain);
  assert(m.quads.length>0);
  if(name==='keep')assert(m.buttresses.length);
  for(const f of m.quads){
    assert(Number.isFinite(f.kind));
    assert(f.normal.every(Number.isFinite)&&f.points.every(v=>v.every(Number.isFinite)));
  }
}
const house=(x,z,y=30)=>shapedRecord({x,z,yaw:0,size:8,baseWorld:y},{type:'square',w:9,d:11,wall:13,roof:6,crown:.39,windows:[]},x);
const a=house(77,122),b=house(114,122,31),link=gallery(a,b,[a,b]);
assert(link?.corridor&&link.rise===1);
const ornament=galleryFaces(link,30);
assert(ornament.length>200);
assert(ornament.every(q=>q.points.every(v=>v.every(Number.isFinite))));
assert(!gallery(a,b,[a,b,house(97,122)]));
assert(!gallery(a,house(118,122),[a,b]));
assert(!gallery(a,house(114,122,32),[a,b]));
a.form.hall='noHall';
assert(!gallery(a,b,[a,b]));

// Check the same two bank-to-bank routes as the first-person character.
// No floating collider while a building is materialising or retreating.
const phase=moonPassages(terrain);
const advance=(night,frames,people=[],player)=>{for(let i=0;i<frames;i++)phase.tick(night,.05,people,player)};
assert.equal(phase.sites.length,2);
const held={x:eclipses[0].isle[0],z:eclipses[0].isle[1],controlled:true};
const floor=()=>phase.sample(held.x,held.z);
assert(!floor());
advance(true,31);assert(phase.amount>0&&phase.amount<1&&!floor());
const old=phase.amount;
advance(false,4);assert(phase.amount<old&&!floor());
advance(true,112);assert(phase.active&&floor()?.room);
for(const p of phase.sites){
  assert(e(p.cx,p.cz)<0);
  for(const s of p.sides){
    let last=h(s.x,s.z);
    for(let j=0;j<=s.l;j+=.18){
      const q=phase.sample(s.x+j*s.dx,s.z+j*s.dz);
      assert(q&&!q.rail&&q.platform);
      assert(Math.abs(q.y-last)<.56);last=q.y;
    }
    assert(Math.abs(last-p.level)<.01);
    const m=s.len*.42;
    assert(phase.sample(s.x+m*s.dx+5*s.dz,s.z+m*s.dz-5*s.dx)?.rail);
  }
}
advance(false,107,[held],held);
assert(phase.active&&phase.held&&phase.waiting&&floor()?.covered);
advance(true,2,[held],held);
assert(!phase.held&&!phase.waiting);
advance(false,120,[],{...held,aboard:true});
assert(!phase.active&&!floor()&&phase.amount===0);

// Sample off-axis spots around shelves, balustrades and behind both halls.
// A resident leaving at dawn must reach a bank without walking on air.
advance(true,112);
let surveyed=0;
for(const site of phase.sites){
  for(let a=-site.radius;a<=site.radius;a+=.831)for(let b=-site.radius;b<=site.radius;b+=.837){
    const [x,z]=site.at(a,b),s=site.sample(x,z);
    if(!s||s.rail)continue;
    const p={x,z,route:[],stride:0};
    if(!site.occupied(p))continue;
    surveyed++;phase.tick(false,.016,[p]);
    assert(phase.waiting&&!phase.held);
    for(let i=0;i<420;i++){
      if(!phase.escort(p,.062))break;
      const q=site.sample(p.x,p.z);
      assert(!q?.rail&&(q||e(p.x,p.z)>=0));
    }
    assert(!site.occupied(p)&&e(p.x,p.z)>1.65);
  }
}
assert(surveyed>3800);
advance(false,90);assert(!phase.active&&!floor()&&!phase.waiting);
console.log('永夜建筑、连接拱廊、四岸通行、收桥保护与居民撤离通过',surveyed);
