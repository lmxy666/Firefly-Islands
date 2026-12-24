import assert from 'node:assert/strict';
import {clearanceField,plantClearance} from '../firefly/plant-clearance.js';
function inside(field,x,y,z){
  const {data,w,h,x0,z0,pitch}=field;
  const i=Math.floor((x-x0)/pitch),j=Math.floor((z-z0)/pitch);
  if(i<0||i>=w||j<0||j>=h)return false;
  const k=(i+w*j)*2;
  return data[k]<y&&data[k+1]>y;
}
const house={x:0,z:0,yaw:Math.PI/2,baseWorld:1,form:{w:10,d:5,wall:12,roof:7,crown:.4}};
const round={...house,x:40,baseWorld:16,form:{...house.form,type:'round',stilts:true}};
const f=clearanceField([house,round],[]);
assert(inside(f,0,12,10));
assert(inside(f,0,-1536,0),'hide uneven ground beneath a solid floor');
assert(!inside(f,40,-1536,0),'retain ground under elevated rooms');
assert(!inside(f,0,-1536,10.1),'no gap outside the facade');
assert(!inside(f,10,12,0));
assert(inside(f,0,19,0));
assert(!inside(f,0,22,0));
assert(inside(f,40,20,9));
assert(!inside(f,49,20,9));
assert(!inside(f,40,10,0));
const slope=clearanceField([], [{a:{x:-20,z:1,top:5},b:{x:20,z:1,top:15},width:1.28}]);
assert(inside(slope,15,12,1));
assert(!inside(slope,-15,12,1));
assert(!inside(slope,0,5,4));
class DataTexture{
  constructor(data,w,h){Object.assign(this,{data,w,h})}
  dispose(){this.disposed=true}
}
const beds={sheds:{shown:[]},fences:{records:[],surfaceVersion:0}};
const {uniforms,sync}=plantClearance({DataTexture,Vector4:class{set(){}}},{blocks:{elevation:{at:()=>4}}});
sync(beds);
const original=uniforms.uPlantField.value;
sync(beds);
assert.equal(original,uniforms.uPlantField.value);
beds.sheds.shown=[house];
sync(beds);
assert(original.disposed);
assert.equal(uniforms.uPlantTop.value,21);
beds.sheds.shown=[];
sync(beds);
beds.fences.records.push({style:'stone'});
beds.fences.laid=()=>({bays:true,posts:[{x:1,z:0,top:7},{x:10,z:0,top:7}],links:[false,false]});
beds.fences.surfaceVersion++;
sync(beds);
assert(uniforms.uPlantTop.value>12);
beds.fences.records=[];
beds.fences.surfaceVersion++;
sync(beds);
assert(uniforms.uPlantTop.value<0);
console.log('Vegetation clearance geometry and edit refresh OK');
