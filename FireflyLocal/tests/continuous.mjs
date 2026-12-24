import assert from 'node:assert/strict';
import {shapedRecord} from '../firefly/house-builder.js';
import {connectRooms,world,offset,dist} from '../firefly/room-links.js';
import {createJourney,deck} from '../firefly/house-walk.js';
import {walkable} from '../firefly/room-layout.js';
import {walkStep} from '../firefly/walk-view.js';
const ground={open:()=>true,height:()=>0};
function house(id,x,z,yaw,baseWorld,w,type,support){
  return shapedRecord({x,z,yaw,baseWorld},{type,w,d:w,wall:18,roof:0,support},id);
}
function traverse(net,r,l){
  const j=createJourney(net),p=j.start(r,l.landing);
  const other=net.rooms.get(l.to),end=world(other.pose,other.links[l.index].landing);
  const dir=offset({x:0,z:0,angle:l.angle+r.pose.yaw},.12);
  function step(sign){
    const prev={...p};
    walkStep(p,dir.x*sign,dir.z*sign,ground,null,[],j);
    assert(Math.hypot(p.x-prev.x,p.z-prev.z,p.y-prev.y)<.16,'continuous stride');
  }
  for(let i=0;i<20;i++)step(1);
  assert(j.flight,'board '+l.kind);
  for(let i=0;i<24;i++)step(-1);
  assert(!j.flight&&j.room===r,'back up without changing rooms');
  for(let i=0;i<1000&&dist(end,p)>.18;i++)step(1);
  assert.equal(j.room?.id,l.to,l.kind+' arrival');
  assert(Math.abs(p.y-deck(other))<.02);
  assert(dist(end,p)<.19);
  if(l.kind==='up'){
    Object.assign(p,j.start(r,l.landing));
    const diagonal=offset({x:0,z:0,angle:l.angle+r.pose.yaw},.32,.09);
    for(let i=0;i<400&&j.room===r;i++)walkStep(p,diagonal.x,diagonal.z,ground,null,[],j);
    assert.equal(j.room?.id,l.to,'slide along rotated handrail while sprinting');
  }
}
for(const height of [8,18.11,35,65])for(const angle of [0,.39,1.1]){
  const a=house(1,0,0,angle,0,15,'square'),b=house(2,0,0,angle+.24,height,10,'round',{id:1});
  const p=offset({x:0,z:0,angle},0,23);
  const c=house(3,p.x,p.z,angle,2,10,'round');
  const net=connectRooms({records:[a,b,c],doors:[[],[],[]]});
  assert.equal(net.rooms.get(1).links.length,2);
  for(const r of net.rooms.values())for(const l of r.links)traverse(net,r,l);
}
for(const gap of [-.05,0,.05,.5]){
  const yaw=.42,p=offset({x:100,z:100,angle:yaw},0,20+gap);
  const records=[house(1,100,100,yaw,0,10,'square'),house(2,p.x,p.z,yaw,0,10,'square')];
  const net=connectRooms({records,doors:[]});
  assert.equal(net.rooms.get(1).links.length,gap>.18?0:1);
  for(const r of net.rooms.values())for(const l of r.links)traverse(net,r,l);
}
// Small towers must reserve a separate lane for the next flight.
for(const type of ['square','round'])for(const sizes of [[14,10,7,5],[8,6,5],[11,11,11]]){
  const records=sizes.map((w,i)=>house(i+1,0,0,.46,18*i,w,type,i?{id:i}:null));
  const network=connectRooms({records,doors:[]});
  for(const r of network.rooms.values()){
    assert.equal(r.links.length,r.id===1||r.id===sizes.length?1:2);
    for(const l of r.links){
      assert(walkable(r,[],l.landing.x,l.landing.z),type+' landing '+r.id);
      traverse(network,r,l);
    }
  }
}
// From either side, cross below the upper treads without boarding the stair.
for(const yaw of [0,.72,1.57]){
  const network=connectRooms({records:[house(1,0,0,0,0,19,'square'),
    house(2,0,0,yaw,18,11,'square',{id:1})],doors:[]});
  const room=network.rooms.get(1),l=room.links[0],j=createJourney(network);
  const t=l.length*.22;
  for(const sign of [-1,1]){
    const a=offset(l,t,sign*4),b=offset(l,t,-sign*4);
    const pos=j.start(room,a);
    walkStep(pos,b.x-a.x,b.z-a.z,ground,null,[],j);
    assert(dist(pos,b)<.01&&!j.flight&&pos.y===deck(room),'headroom under upper flight');
  }
  const low=offset(l,-t);
  assert(!walkable(room,[],low.x,low.z),'solid lower steps');
  const upper=network.rooms.get(2),opening=offset(upper.links[0],-t);
  assert(!walkable(upper,[],opening.x,opening.z),'floor opening stays protected');
}
const d={x:0,z:14,width:2.9,y:.08,swing:0,nx:0,nz:1,side:0,s:14,run:1.5,drop:0};
const h=house(1,0,0,0,0,14,'square');
const net=connectRooms({records:[h],doors:[[d]]}),j=createJourney(net);
const p={x:0,y:0,z:23};
for(const sign of [-1,1]){
  for(let i=0;i<65;i++){
    j.doors(p);if(d.playerOpen)d.swing=Math.min(1,d.swing+.1);
    walkStep(p,0,.22*sign,ground,null,[],j);
  }
  assert.equal(j.room?.id,sign<0?1:undefined);
}
// One pilot, no starting in a room and no resets between waypoints.
const entry={...d,z:15,s:15,swing:0,playerOpen:false};
const block=connectRooms({records:[
  house(1,0,0,0,0,15,'square'),house(2,25,0,0,0,10,'square'),
  house(3,0,0,0,18,10,'square',{id:1})
],doors:[[entry]]});
const pilot={x:0,z:24,y:0},trip=createJourney(block);
const street={height:()=>0,open:(x,z)=>z>15.5};
function go(x,z,id){
  for(let i=0;i<400;i++){
    trip.doors(pilot);
    entry.swing=Math.max(0,Math.min(1,entry.swing+(entry.playerOpen?.06:-.04)));
    const dx=x-pilot.x,dz=z-pilot.z,n=Math.hypot(dx,dz);
    if(n<.02)break;
    const k=Math.min(1,.24/n);
    walkStep(pilot,k*dx,k*dz,street,null,[],trip);
  }
  assert(dist(pilot,{x,z})<.02,'reached '+[x,z]+' from street');
  assert.equal(trip.room?.id,id);
}
go(0,8,1);go(-6.775,8,1);go(-6.775,-8,3);go(-6.775,8,1);
go(0,8,1);go(0,0,1);go(21,0,2);go(0,0,1);go(0,24,undefined);
assert(!entry.playerOpen&&!trip.attached);
console.log('Exterior door, linked rooms, stair ascent, reversal, descent and round trip passed');
