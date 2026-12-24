import assert from 'node:assert/strict';
import {shapedRecord} from '../firefly/house-builder.js';
import {createHomeLife} from '../firefly/home-life.js';
import {blocked,walkable} from '../firefly/room-layout.js';
const build=(id,x,z,w,items=[],extra={})=>shapedRecord({x,z,yaw:0,baseWorld:extra.support?15:0},
  {type:'square',w,d:w,wall:15,roof:4,furniture:items,...extra},id);
const bed={kind:'bed',x:0,z:-3,turn:0},chair={kind:'chair',x:0,z:3,turn:0};
const root=build(1,0,0,14,[chair]),tower=build(2,23,0,11,[bed],{type:'round'});
const upper=build(3,0,0,11,[bed],{support:{id:1}});
const door={side:0,s:14,home:1};
const houses={records:[root,tower,upper,build(4,90,0,12)],doors:[[door],[],[],[]]};
const residents=Array.from({length:3},(_,id)=>({id,trip:{entry:{door},phase:'inside'}}));
const life=createHomeLife(houses,residents),rooms=life.refresh().rooms;
assert.deepEqual(rooms.get(1).links.map(l=>l.kind),['pass','up']);
assert.equal(rooms.get(4).links.length,0);
assert.deepEqual(life.entrances(true),[door]);
for(const room of rooms.values())for(const link of room.links){
  assert(walkable(room,room.items,link.landing.x,link.landing.z));
  assert(blocked(room,[],{...chair,x:link.x,z:link.z}));
  assert.equal(rooms.get(link.to).links[link.index].to,room.id);
}
const log=new Set();
function simulate(t,night){
  for(let j=0;j<t*20;j++)for(const p of residents){
    if(p.trip.phase!=='inside')continue;
    if(!life.stay(p,.05,night,new Set()))p.trip.phase='exit';
    const a=p.trip.indoor;log.add(a.action);
    assert([a.x,a.y,a.z,a.angle].every(Number.isFinite));
  }
}
simulate(28,true);
assert.equal(life.actors(3).filter(a=>a.action==='sleep').length,1);
assert.equal(life.actors(2).filter(a=>a.action==='sleep').length,1);
assert.equal(life.actors(1).length,1);
simulate(54,false);
assert(residents.every(p=>p.trip.phase==='exit'));
for(const k of ['pass','up','down','sleep','snack','read'])assert(log.has(k),k);
const p=residents[0];
p.trip={phase:'inside',entry:{door},dayVisit:true};
simulate(5,false);
assert(p.trip.indoor.seated);
const oldSeat=p.trip.indoor.target;
life.rearrange(rooms.get(1),[{...chair,x:7}]);
simulate(6,false);
assert.notEqual(p.trip.indoor.target,oldSeat);
assert.equal(p.trip.indoor.x,7);
assert(p.trip.indoor.seated);
life.rearrange(rooms.get(1),[]);
simulate(7,false);
assert.equal(p.trip.phase,'exit');
houses.records[1]=build(2,47,0,11,[bed],{type:'round'});
houses.doors=[[door],[],[],[]];
assert.deepEqual(life.refresh().rooms.get(1).links.map(l=>l.kind),['up']);
console.log('Home life passed',log);
