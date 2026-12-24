import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {buildHouse,houseGeometry,shapedRecord} from '../firefly/house-builder.js';
import {openingPatches} from '../firefly/walk-openings.js';
import {buildPathBarrier} from '../firefly/path-barriers.js';
import {walkingMap} from '../firefly/villagers.js';
import {createJourney} from '../firefly/house-walk.js';
import {connectRooms,local,world} from '../firefly/room-links.js';
import {walkStep} from '../firefly/walk-view.js';
import {roomFor,walkable,blocked} from '../firefly/room-layout.js';

const empty={scan:()=>[],records:[]};
const beds={wood:empty,stones:empty,cores:empty,fires:empty,discs:empty,fences:empty};
const terrain={height:()=>0,blocks:{elevation:{at:()=>0},surfaceHeight:()=>0},edge:()=>48,water:{at:()=>45},runoff:{depthAt:()=>0},trail:{at:(x,z)=>Math.hypot(x,z-13)-2}};
const make=(x,id,yaw=0)=>shapedRecord({x,z:0,yaw,baseWorld:0},{type:'square',w:12,d:12,wall:17,roof:0,
  windows:[{side:2,u:.5,h:.6,surface:'wall'}]},id);
const shown=[make(-65,1),make(0,2)],models=shown.map(h=>buildHouse(h,terrain));
const homes=[1,2],mesh=new T.Mesh(houseGeometry(T,models,shown,homes));
const saved=mesh.geometry.index.array.slice(),vertices=mesh.geometry.attributes.position;
const patch=openingPatches(T,{shown,models,mesh,homes})(2,[[[1,0,0,.07]]]);
assert.ok(mesh.children.length>0,'cut faces get a local replacement');
patch.show(true);
assert.deepEqual(mesh.geometry.index.array.slice(0,models[0].quads.length*6),saved.slice(0,models[0].quads.length*6));
assert.notDeepEqual(mesh.geometry.index.array,saved);
assert.equal(mesh.geometry.attributes.position,vertices);
patch.show(false);
assert.deepEqual(mesh.geometry.index.array,saved);
patch.show(true);patch.dispose();
assert.deepEqual(mesh.geometry.index.array,saved);
assert.equal(mesh.children.length,0);

const sheds={records:shown,doors:models.map(m=>m.doors)};
const net=connectRooms(sheds),r=net.rooms.get(2);
assert(!walkable(r,[],0,-10.5),'window projection blocks eye');
assert(walkable(r,[],6,-10.5),'plain wall retains clearance');
assert(blocked(r,[],{kind:'shelf',x:0,z:-10,turn:0}));
for(const type of ['square','round']){
  const w=12,win={surface:'wall',side:0,u:type==='round'?.99:.5};
  const room=roomFor({type,w,d:12,windows:[win]},[{side:0,s:type==='round'?0:12,width:2.9}]);
  assert(!room.frames.length,'no window across a doorway');
  assert(walkable(room,[],0,10.1),'continue through the door');
}
const fence={records:[{}],laid:()=>({posts:[{x:-8,z:13.5},{x:8,z:13.5}],links:[true,false]})};
const map=walkingMap(terrain,{...beds,sheds,fences:fence});
assert(!map.open(-65,0),'negative grid coordinates');
const p={x:0,z:21,y:0},journey=createJourney(net);
models[1].doors[0].swing=1;
walkStep(p,0,-17,map,null,[],journey);
assert(p.z>15&&!journey.room,'door route respects outdoor barriers');
// The gate must exist in both the visible mesh and the collision layout.
const generated=buildPathBarrier({height:4,seed:121},fence.laid(),
  {...terrain,trail:{at:()=>8,drop:()=>0}},models[1].doors);
assert(generated.quads.length);
assert(generated.quads.every(q=>q.points.every(([x])=>Math.abs(x)>2.9)));
const cleared=walkingMap(terrain,{...beds,sheds,fences:{...fence,laid:()=>generated.collision}});
const entering={x:0,z:21,y:0},walk=createJourney(net);
walkStep(entering,0,-16,cleared,null,[],walk);
assert.equal(walk.room,r);
assert(!cleared.open(6,13.5),'fence beyond the opening remains solid');
const rotated=make(0,3,.78),rotNet=connectRooms({records:[rotated],doors:[]});
const j=createJourney(rotNet),q=j.start(rotNet.rooms.get(3),{x:10.81,z:0});
const motion=world(rotated,{x:3,z:1});
walkStep(q,motion.x,motion.z,map,null,[],j);
const at=local(rotated,q);
assert(at.x<10.83&&at.z>.95,'slide along rotated interior wall');
console.log('Reversible exterior cuts, window and doorway clearance, rotated wall sliding passed');
