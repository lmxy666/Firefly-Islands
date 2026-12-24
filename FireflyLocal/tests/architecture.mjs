import assert from 'node:assert/strict';
import {workshopPlan} from '../firefly/workshop.js';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {shapedRecord,houseGeometry,buildHouse} from '../firefly/house-builder.js';
import {additions,roomPart} from '../firefly/architecture.js';
import {planPart,changeParts} from '../firefly/facade-parts.js';
import {joinModels} from '../firefly/house-joins.js';
import {connectRooms,world,offset,dist} from '../firefly/room-links.js';
import {createJourney} from '../firefly/house-walk.js';
import {walkStep} from '../firefly/walk-view.js';
import {apertures} from '../firefly/window-light.js';
const terrain={height:()=>0,open:()=>true,trail:{at:()=>50}};
const form={w:12,d:12,wall:16,roof:11,crown:.34,type:'square'};
const house=(id=1,z=0,f=form,y=0)=>shapedRecord({x:0,z,yaw:0,baseWorld:y},f,id);
function add(r,kind){
 const m=buildHouse(r,terrain);
 const p=planPart({...m,point:[0,7,12],section:1,display:r},{kind,size:1},[r]);
 assert(p.mount,kind+' '+p.hint);
 return house(1,0,JSON.parse(JSON.stringify(changeParts(r.form,p))));
}
for(const type of ['square','round'])for(const kind of Object.keys(additions)){
 const r=add(house(1,0,{...form,type}),kind),m=buildHouse(r,terrain);
 assert.equal(m.mounts.length,1,kind);
 if(!roomPart(kind))assert(m.quads.some(f=>f.partId===1),kind);
 const geom=houseGeometry(T,[m],[r]);
 for(const a of Object.values(geom.attributes))assert(a.array.every(Number.isFinite),kind);
 if(kind==='wheel'){
   const drive=m.quads.find(f=>f.drive).drive;
   geom.updateWater(null,.1);assert.equal(drive.angle,0);
   geom.updateWater({flowAt:()=>({x:1,z:0,y:0})},.25);
   assert(drive.angle<0);const speed=drive.speed;
   geom.updateWater(null,.33);assert(Math.abs(drive.speed)<Math.abs(speed));
 }
 assert.equal(changeParts(r.form,{remove:1}).roof,form.roof);
 geom.dispose();
}
function traverse(net){
 for(const r of net.rooms.values())for(const l of r.links){
   const j=createJourney(net),p=j.start(r,l.landing);
   const other=net.rooms.get(l.to),end=world(other.pose,other.links[l.index].landing);
   const dir=offset({x:0,z:0,angle:l.angle+r.pose.yaw},.12);
   for(let i=0;i<600&&dist(end,p)>.18;i++)walkStep(p,dir.x,dir.z,terrain,null,[],j);
   assert(j.room===other&&dist(end,p)<.19,r.title+' to '+other.title+' short by '+dist(end,p));
 }
}
for(const type of ['square','round'])for(const w of [6.4,9,12,16]){
 const a=add(add(house(1,0,{...form,w,d:w,type}),'attic'),'basement');
 const net=connectRooms({records:[a],doors:[[]]});
 assert.equal(net.rooms.size,3,type+' '+w);traverse(net);
}
for(const lift of [0,15]){
 const records=[house(1,0,{...form,stilts:lift},lift),house(2,32,{...form,stilts:lift},lift+1)];
 const disconnected=[house(1,0,{...form,hall:'noHall'},lift),records[1]];
 assert.equal(connectRooms({records:disconnected,doors:[[],[]]}).rooms.get(1).links.length,0);
 const models=joinModels(records,records.map(a=>buildHouse(a,terrain)));
 assert(models[0].quads.some(f=>f.gallery));
 const net=connectRooms({records,doors:[[],[]]});
 assert.equal(net.rooms.get(1).links[0].frame.sky,!!lift);
 traverse(net);
}
const preset=workshopPlan();
assert.deepEqual(workshopPlan(),preset);
assert.equal(new Set(preset.map(e=>e.seed)).size,preset.length);
assert.equal(preset.filter(e=>e.houseSite).length,6);
const furnished=add(add(house(),'basement'),'fireplace');
const room=connectRooms({records:[furnished],doors:[[]]}).rooms.get(1);
assert.equal(room.hearths.length,1);
assert.equal(room.links[0].kind,'down');
assert(!buildHouse(furnished,{...terrain,trail:{at:()=>-3}}).doors.some(d=>d.side===0));
const overlap=[house(),house(2,21,{...form,wall:31})];
assert(joinModels(overlap,overlap.map(r=>buildHouse(r,terrain)))[0].quads.some(f=>f.flashing));
const slope=buildHouse(house(),{...terrain,height:(x,z)=>z/2});
assert(slope.quads.some(f=>f.kind===9&&f.points.some(p=>p[1]<-3&&Math.abs(p[2])>12.4)));
const a=house(1,0,{...form,windows:[{id:4,u:.5,h:.54,surface:'wall',side:0}]});
assert(apertures(connectRooms({records:[a],doors:[[]]}).rooms.get(1),buildHouse(a,terrain)).some(p=>p.id===4));
console.log('Architectural modules, water drive, flashing, retaining walls, glazing and two-way room routes passed');
