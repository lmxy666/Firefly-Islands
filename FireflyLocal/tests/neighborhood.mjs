import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {shapedRecord,snapHouse} from '../firefly/house-builder.js';
import {planPart,changeParts} from '../firefly/facade-parts.js';
import {gallery,galleryFaces} from '../firefly/gallery.js';
import {connectRooms} from '../firefly/room-links.js';
import {seasonLife} from '../firefly/season-life.js';
const make=(id,x,z,type,yaw=0)=>shapedRecord({x,z,yaw,baseWorld:0},
  {type,w:9,d:9,wall:16,roof:5,crown:.4,windows:[]},id);
const a=make(1,0,0,'square'),b=make(2,20,1,'round',.36);
assert.equal(snapHouse(b,[a]).x,b.x);
assert(!gallery(a,b,[a,b]));
for(const index of [0,1]){
  const shown=[a,b],h=shown[index];
  const plan=planPart({display:h,index},{kind:'timberHall'},shown,[[],[]]);
  assert.equal(plan.spans.length,1);
  shown[index]={...h,form:changeParts(h.form,plan)};
  const span=gallery(...shown,shown);
  assert.deepEqual(span,plan.spans[0].span);
  assert(galleryFaces(span,.14).every(q=>q.points.flat().every(Number.isFinite)));
  for(const room of connectRooms({shown,records:shown,doors:[[],[]]}).rooms.values()){
    assert.equal(room.links.length,1);
    assert(room.links[0].frame.corridor);
  }
  shown[index].form.hall='noHall';
  assert(!gallery(...shown,shown));
}
const c=make(3,24,6,'round',.23),d=make(4,0,0,'round',.75);
assert(gallery(c,d,[c,d]));
assert(!gallery(a,b,[a,b],[{side:1,s:9}],[]));
const hint=(other,doors=[[],[]])=>planPart({index:0,display:a},{kind:'skyHall'},[a,other],doors).hint;
assert.match(hint({...b,baseWorld:8}),/高差/);
assert.match(hint(b,[[{side:1,s:9}],[]]),/门窗/);
assert.match(hint(make(3,55,1,'round')),/移近/);

const scene=new T.Scene(),records=[];
const discs={records,scan:()=>records},land={height:()=>0,blocks:{elevation:{peak:0}}};
const life=seasonLife({THREE:T,scene,terrain:land,light:{uniforms:{}},garden:{beds:{discs}}},false);
const visitors=scene.getObjectByName('Season · VISITORS');
function read(){
  life.update(.016,{weights:[1,0,0,0],shed:0,litter:0,snow:0},0,1);
  return Array.from(visitors.instanceMatrix.array.slice(0,visitors.count*16));
}
const flower=x=>({stem:{root:[x,0,0]}});
records.push(flower(1),flower(12));
const original=read();
assert.equal(original.length,32);
records.unshift(flower(2),flower(87));
assert.deepEqual(read().slice(0,32),original);
for(let i=10;i<115;i++)records.push(flower(i*11));
const full=read();assert.equal(full.length,80*16);
records.push(flower(6000));assert.deepEqual(read(),full);
records.length=0;assert.deepEqual(read(),[]);
console.log('Stable flower visitors, tower joins, preview, obstacles and two-way room links passed.');
