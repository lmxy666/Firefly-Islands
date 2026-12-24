import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
globalThis.location=new URL('http://localhost/firefly/?world=ember');
const {furniture}=await import('../firefly/room-layout.js');
const {kit}=await import('../firefly/foundry-data.js');
const {foundryPiece}=await import('../firefly/foundry.js');
const {buildHouse,houseGeometry,shapedRecord}=await import('../firefly/house-builder.js');
const cache=new Map();
const shared=(key,create)=>{if(!cache.has(key))cache.set(key,create());return cache.get(key)};
const emit=(p,g,mat)=>p.add(new T.Mesh(g,mat));
const glow=new T.MeshBasicMaterial();
for(const [name,[label,w,d]] of Object.entries(furniture)){
  const group=foundryPiece(T,name,false,new T.Group(),shared,color=>new T.MeshLambertMaterial({color}),emit,glow);
  assert(group.children.length>=3,label);
  const {min,max}=new T.Box3().setFromObject(group);
  assert(min.x>=-w/2-.001&&max.x<=w/2+.001&&min.z>=-d/2-.001&&max.z<=d/2+.001,label+' exceeds footprint');
  assert(min.y>=-.001,label+' below floor');
  for(const mesh of group.children){
    for(const attr of Object.values(mesh.geometry.attributes))assert(attr.array.every(Number.isFinite),name);
  }
}
const terrain={height:()=>0,blocks:{elevation:{at:()=>0}},trail:{at:()=>50}};
for(const type of ['square','round']){
  for(const [w,d,wall,roof,crown] of [[8,8,11,0,0],[9,15,12,3,.05],[18,10,26,23,.91],[11,9,24,13,.45]]){
    const f={type,w,d:type==='round'?w:d,wall,roof,crown,windows:[{id:1,side:0,u:.45,h:.32,surface:'roof'}]};
    const r=shapedRecord({x:7,z:19,yaw:.27,size:16,baseWorld:6},f,1);
    const model=buildHouse(r,terrain);
    const g=houseGeometry(T,[model],[r]);
    for(const [key,attr] of Object.entries(g.attributes))assert(attr.array.every(Number.isFinite),type+': '+key);
    assert.equal(model.quads.some(q=>q.kind===16.86),roof>0);
    if(roof)assert(model.quads.some(q=>q.windowId===1));
    g.dispose();
  }
}
for(const kind of ['anvil','mask','brazier','standard','clock','mill','balcony','awning','chimney','fireplace','watch','belfry','spire','wheel','gazebo','pergola','arcade','terrace','dock']){
  const f={type:'square',w:18,d:14,wall:27,roof:0,crown:.32,windows:[],parts:[{kind,id:1,side:0,u:.5,h:.54,size:1}]};
  const r=shapedRecord({x:7,z:19,yaw:.27,size:16,baseWorld:6},f,1);
  const m=buildHouse(r,terrain), part=m.quads.filter(q=>q.partId===1);
  assert(part.length,kind);
  for(const q of part)assert(q.points.flat().every(Number.isFinite),kind);
  if(kind==='mill'||kind==='clock')assert(part.some(q=>q.pivot),kind);
}
console.log(Object.keys(kit).length,'Blender modules, furniture bounds, roof resizing and mounted detail checks passed');
