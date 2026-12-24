import assert from 'node:assert/strict';
import {walkingMap} from '../firefly/villagers.js';
import {buildHouse,shapedRecord} from '../firefly/house-builder.js';
import {walkStep} from '../firefly/walk-view.js';
import {createJourney,doorRange} from '../firefly/house-walk.js';
import {connectRooms} from '../firefly/room-links.js';
import {createBridges} from '../firefly/bridges.js';
import {bridgeWater} from '../firefly/water-closeup.js';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {village} from '../firefly/willow.js';

const empty={scan:()=>[],records:[]};
const beds={wood:empty,stones:empty,cores:empty,fires:empty,discs:empty,fences:empty,sheds:{records:[],doors:[]}};
const terrain={height:()=>0,blocks:{elevation:{at:()=>0},surfaceHeight:()=>0},edge:()=>48,water:{at:()=>45},runoff:{depthAt:()=>0},trail:{at:()=>40}};
for(const type of ['round','square'])for(const yaw of [0,.45,1.55])for(const baseWorld of [1.7,10,16]){
  const h=shapedRecord({x:0,z:0,yaw,baseWorld},{type,w:12,d:12,wall:17,roof:0},1);
  const forward=Math.sin(yaw),front=Math.cos(yaw);
  terrain.trail.at=(x,z)=>Math.hypot(x-13*forward,z-13*front)-2;
  const model=buildHouse(h,terrain);
  assert.equal(model.doors.length,1);
  const d=model.doors[0],houses={records:[h],doors:[model.doors]};
  const map=walkingMap(terrain,{...beds,sheds:houses});
  const net=connectRooms(houses),j=createJourney(net);
  function at(t,u){return {x:d.x+t*d.nx+u*d.nz,z:d.z+t*d.nz-u*d.nx,y:0};}
  const p=at(d.run+2,1.8);
  for(const sign of [-1,1]){
    for(let i=0;i<Math.ceil((d.run+6)/.18);i++){
      j.doors(p);d.swing=d.playerOpen?Math.min(1,d.swing+.12):0;
      const before=p.y;
      walkStep(p,d.nx*sign*.18,d.nz*sign*.18,map,null,[],j);
      assert(Math.abs(p.y-before)<.66,'no height pop');
    }
    assert.equal(j.room?.id,sign===-1?1:undefined);
    assert(Math.abs(p.y-(sign===-1?baseWorld+.14:0))<.2);
  }
  const side=at(d.run*.55,6);
  for(let i=0;i<33;i++)walkStep(side,-d.nz*.15,d.nx*.15,map,null,[],j);
  assert(doorRange(d,side).side>=d.half,'blocked by stair cheek');
}
globalThis.addEventListener=()=>{};
terrain.water.at=(x,z)=>Math.abs(z)-12;
terrain.pondBridges=bridgeWater();
const bridges=terrain.bridges=createBridges(T,terrain,new T.Scene(),new T.MeshBasicMaterial(),beds,m=>m);
const log={give:(b,items)=>b.give(items),take:(b,test)=>b.take(test)};
const site={a:{x:0,z:-18},b:{x:0,z:18}};
assert.equal(bridges.valid(site.a,site.b),'');
assert(bridges.valid(site.a,{x:0,z:0}));
assert(!walkingMap(terrain,beds).open(0,0));
bridges.place(log,site);
const pond=terrain.pondBridges.uniforms;
assert.equal(pond.uSpans.value,1);
assert.deepEqual([...pond.uAxis.value.slice(0,4)],[0,-18,0,1]);
assert.equal(pond.uDeck.value[2],36);
const map=walkingMap(terrain,beds);
assert(map.open(0,0)&&!map.open(4.5,0)&&!map.open(8,0));
for(let j=-9;j<9;j++)assert(map.connected(map.cell(0,j),map.cell(0,j+1)));
const p={x:0,z:-22,y:0};
for(let i=0;i<220;i++)walkStep(p,0,.2,map,null,[]);
assert(p.z>21.9);
assert(bridges.erase(log,0,0));
assert.equal(pond.uSpans.value,0,'erasing a bridge restores open water');
assert(!map.open(0,0));
assert.deepEqual(village(),village());
console.log('Passed exterior stairs in both directions, side collision, bridge navigation, removal and preset determinism');
