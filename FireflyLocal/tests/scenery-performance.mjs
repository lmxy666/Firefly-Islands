import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {buildHouse,houseGeometry,shapedRecord} from '../firefly/house-builder.js';
import {createVillagerModel} from '../firefly/villager-model.js';

const land={height:()=>1.76,blocks:{surfaceHeight:()=>1.76,surfaceNormal:()=>[0,1,0],elevation:{at:()=>0}},trail:{at:z=>z-54}};
for(const [type,d] of [['square',12],['square',8.6],['round',12]]){
 const site=shapedRecord({x:20.66,z:52.1,yaw:.41,size:12},{type,w:12,d,wall:23,roof:16,crown:.34,
   windows:[{side:1,u:.48,h:.41,id:1,surface:'wall'}],parts:[{kind:'clock',id:4,u:.3,h:.71,side:0,size:1}]},11);
 const build=buildHouse(site,land);
 const one=houseGeometry(T,[build],[site],[11]);
 const reference=houseGeometry(T,[build,{quads:[]}],[site,site],[11,12]);
 assert(one.isInstancedBufferGeometry&&one.instanceCount===1);
 assert(!reference.isInstancedBufferGeometry);
 assert.equal(one.attributes.aSoilAnchor.count,1);
 assert.equal(reference.attributes.aSoilAnchor.count,one.attributes.position.count);
 const bytes=g=>Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0);
 assert(bytes(one)<.84*bytes(reference));
 assert.deepEqual(one.index.array,reference.index.array);
 assert.equal(!!one.attributes.aFinish.isInstancedBufferAttribute,d===12);
 assert(one.attributes.aBuildPart.array instanceof Uint16Array);
 const late=houseGeometry(T,[build],[site],[11],4095);
 assert(late.attributes.aBuildPart.array instanceof Float32Array);
 for(let i=0;i<late.attributes.position.count;i++)
   assert.equal(late.attributes.aBuildPart.getX(i),reference.attributes.aBuildPart.getX(i)+4095*16);
 late.dispose();
 for(const [k,src] of Object.entries(reference.attributes)){
   const dst=one.attributes[k];
   // Compare the numeric stream the vertex shader actually receives.
   // Avoid a multi-megabyte typed-array diff if a single component diverges.
   assert.equal(src.itemSize,dst.itemSize,k);
   const common=k==='aSoilAnchor'||(k==='aFinish'&&d===12);
   assert.equal(dst.count,common?1:src.count,k);
   assert.equal(!!dst.isInstancedBufferAttribute,common,k);
   for(let i=0;i<src.count;i++)for(let j=0;j<src.itemSize;j++){
     const a=src.getComponent(i,j),b=dst.getComponent(common?0:i,j);
     if(k==='normal'||k==='aTone')assert(Math.abs(a-b)<.000034,k+' '+i);
     else if(a!==b)assert.equal(b,a,k+' '+i+' '+j);
   }
 }
 one.dispose();reference.dispose();
}

// Face and clothing instances retain the same transforms at every distance.
// Crossing the same zoom threshold twice must not cause detail to bounce.
const t=new T.Scene(),cam=new T.OrthographicCamera(-500,500,500,-500,.1,1800);
const perspective=new T.PerspectiveCamera(68,1,.1,2000);
const draw=createVillagerModel(T,t,{uniforms:{}},land,3);
const p={id:152,x:1,z:0,y:1,angle:1,stride:1,action:'walk',elapsed:2,remaining:3};
const curved=t.children.filter(m=>m.geometry.isSphereGeometry||m.geometry.type==='SphereGeometry');
assert.equal(curved.length,2);
const [near,far]=curved;
function count(camera,pixelHeight){
  camera.updateMatrixWorld();
  draw([p],camera,pixelHeight);
  assert(near.visible!==far.visible);
  const first=near.visible?near:far;
  assert(first.count>4);
  return first.instanceMatrix.array.slice(0,first.count*16);
}
const original=count(cam,1000);assert(far.visible);
count(cam,4000);assert(far.visible);
const detail=count(cam,5000);assert(near.visible);assert.deepEqual(detail,original);
count(cam,4000);assert(near.visible);
perspective.position.z=500;count(perspective,900);assert(far.visible);
perspective.position.z=17;count(perspective,900);assert(near.visible);
assert(near.instanceMatrix.updateRanges.length<=1);
draw([]);assert(t.children.every(m=>!m.visible));
console.log('建筑压缩精度与居民远近动作一致性通过');
