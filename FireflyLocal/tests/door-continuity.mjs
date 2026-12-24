import assert from 'node:assert/strict';
import {shapedRecord} from '../firefly/house-builder.js';
import {createHomeLife} from '../firefly/home-life.js';
const make=(id,x,w,items=[],extra={})=>shapedRecord({x,z:0,yaw:0,baseWorld:extra.support?15:0},
  {type:'square',w,d:w,wall:15,roof:4,furniture:items,...extra},id);
const bed={kind:'bed',x:0,z:-3,turn:0},root=make(1,0,14);
const attic=make(2,0,11,[bed],{support:{id:1}});
const door={side:0,s:14,home:1};
const houses={records:[root,attic],doors:[[door],[]]};
const p={id:2,trip:{entry:{door},phase:'inside'}},life=createHomeLife(houses,[p]);
const stay=()=>life.stay(p,.05,true,new Set());
const rebuild=()=>{
 houses.doors=houses.doors.map(row=>row.slice());return life.refresh();
};
let crossed=false;
for(let i=0;i<340;i++){
 stay();
 const a=p.trip.indoor;
 if(a?.action==='up'&&!crossed){
   houses.records.push(make(3,65,10));houses.doors.push([]);
   const old=a.net,next=rebuild();
   assert.notEqual(old,next);
   assert.equal(a.net,next);
   assert(a.transition&&a.path.every(q=>q.r===next.rooms.get(q.r.id)));
   crossed=true;
 }
}
assert(crossed);
const sleeping=p.trip.indoor,oldBed=sleeping.target;
assert.equal(sleeping.action,'sleep');
houses.records.pop();houses.doors.pop();
const net=rebuild();
stay();
assert.equal(p.trip.indoor,sleeping);
assert.equal(sleeping.action,'sleep');
assert.notEqual(oldBed,sleeping.target);
assert.equal(sleeping.target,net.rooms.get(2).items[0]);
assert(life.occupied(sleeping.target));
assert(!life.occupied(oldBed));
houses.records[1]=make(2,0,11,[{...bed,x:2}],{support:{id:1}});
rebuild();stay();
assert.notEqual(p.trip.indoor,sleeping);
for(let i=0;i<250;i++)stay();
assert.equal(p.trip.indoor.action,'sleep');
assert.equal(p.trip.indoor.target.x,2);
assert.equal(life.occupied(sleeping.target),false);
