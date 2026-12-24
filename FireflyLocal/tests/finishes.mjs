import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {buildHouse,houseGeometry,houseShape,shapedRecord} from '../firefly/house-builder.js';
import {currentFinish,finishCodes,walls,paints,roofs} from '../firefly/house-finishes.js';

assert.deepEqual(currentFinish({}),{wall:'plaster',paint:'natural',roof:'auto'});
assert.deepEqual(finishCodes({paint:'missing',wall:2}),[0,0,0]);
for(const [wall] of walls)for(const [paint] of paints)for(const [roof] of roofs){
  const finish={wall,paint,roof};
  assert.deepEqual(currentFinish({finish}),finish);
}
const terrain={height:()=>0,trail:{at:()=>40}};
const houses=['square','round','square'].map((type,i)=>{
  const form={type,w:10,d:i===1?10:8,wall:16,roof:9,crown:.18};
  if(i===0)form.finish={wall:'timber',paint:'honey',roof:'copper'};
  if(i===1)form.finish={wall:'board',paint:'mist',roof:'cedar'};
  return shapedRecord({x:i*30,z:0,yaw:.3},form,i+10);
});
const models=houses.map(r=>buildHouse(r,terrain));
const geometry=houseGeometry(T,models,houses);
const attrs=geometry.attributes;
let found=new Set();
for(let i=0;i<attrs.aFinish.count;i++){
  const part=attrs.aBuildPart.getX(i)-1,index=Math.floor(part/16),side=part%16;
  const wall=attrs.aFinish.getX(i),paint=attrs.aFinish.getY(i),roof=attrs.aFinish.getZ(i);
  assert.deepEqual([wall,paint,roof],[[3,1,3],[5,4,5],[0,0,0]][index]);
  if(attrs.aKind.getX(i)!==4)continue;
  found.add(index);
  assert.equal(attrs.aFinish.getW(i),index===1?6283:side%2?2000:1600);
}
assert.equal(found.size,3);
const saved=JSON.parse(JSON.stringify(houses[1]));
assert.deepEqual(houseShape(saved,{wall:22}).finish,houses[1].form.finish);
console.log('Exterior finishes: saved styles, old defaults and independent facade UV spans passed.');
