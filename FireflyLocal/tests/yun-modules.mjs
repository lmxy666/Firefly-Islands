import assert from 'node:assert/strict';
globalThis.location={search:'?world=yun'};
globalThis.addEventListener=()=>{};
const {mountedParts,partFaces,partLabels,changeParts}=await import('../firefly/facade-parts.js');
const {shapedRecord,houseGeometry}=await import('../firefly/house-builder.js');
const {Y:T}=await import('../firefly/assets/chunk-42KUTVXZ.js');
const {rooftop}=await import('../firefly/architecture.js');
const {palaceLabels}=await import('../firefly/yun-parts.js');
assert.equal(partLabels,palaceLabels);
const {palaceRise,spires}=await import('../firefly/yun-towers.js');
let checked=0;
for(const round of [true,false])for(const size of [0,1,2])for(const kind of Object.keys(partLabels)){
  if(['remove','basement','attic'].includes(kind)||kind.endsWith('Hall'))continue;
  const w=15,form={type:round?'round':'square',w,d:w,wall:24,roof:14,crown:.4,windows:[],finish:{roof:'copper'}};
  const item={kind,id:4,side:0,size,u:.5,h:.61};
  if(rooftop(kind))item.previous=[form.roof,form.crown];
  const current=changeParts(form,{mount:{item}});
  const r=shapedRecord({x:15,z:3,yaw:.44},current,133);
  const side=round?{length:2*Math.PI*w,at:t=>[w*Math.sin(t/w),w*Math.cos(t/w)],normal:t=>[Math.sin(t/w),Math.cos(t/w)]}:
    {length:2*w,at:t=>[t-w,w],normal:()=>[0,1]};
  const [m]=mountedParts(r,[{side,idx:0,bays:[],arches:[]}],[r]);
  assert(m,'missing '+kind);
  if(kind==='gazebo')m.stair={count:4,drop:2.34,run:4.44,half:2.85,u:0};
  if(kind==='dock')m.sideStair={count:3,drop:2.34,run:4.4,half:2.36,sign:1,v:3};
  const quads=partFaces(r,5,m);
  assert(quads.length>=12&&quads.every(q=>q.partId===4&&q.section===1),kind);
  if(kind==='clock'||kind==='wheel'||kind==='mill')assert(quads.some(q=>q.pivot),kind);
  const g=houseGeometry(T,[{quads}],[r]);
  for(const [key,a] of Object.entries(g.attributes))assert(a.array.every(Number.isFinite),kind+' '+key);
  if(spires[kind]){
    g.computeBoundingBox();
    const y=g.boundingBox.max.y-5-current.wall,roof=palaceRise(current);
    assert(Math.abs(y-roof)<.3,kind+' '+size+' roof '+roof+' mesh '+y);
  }
  g.dispose();
  const after=changeParts(current,{remove:item.id});
  assert.deepEqual([after.roof,after.crown,after.parts.length],[form.roof,form.crown,0]);
  checked++;
}
console.log('Verified',checked,'temple accessories including circular rooms, demolition, drive pivots and rectilinear walls');
