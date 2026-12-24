import assert from 'node:assert/strict';
import {advanceWalker,walkStep} from '../firefly/walk-view.js';
import {buildHouse,shapedRecord} from '../firefly/house-builder.js';
import {walkingMap} from '../firefly/villagers.js';
import {createJourney} from '../firefly/house-walk.js';
import {connectRooms} from '../firefly/room-links.js';
import {accessible,placementWarning,blocked,roomFor} from '../firefly/room-layout.js';

const flat={height:()=>0,open:()=>true};
const run=(map,rate=60,launch=true)=>{
  const p={x:0,y:0,z:0};
  let top=0;
  for(let i=0;i<rate*1.2;i++){
    advanceWalker(p,9/rate,0,1/rate,map,null,[],null,launch&&(i===0||i===Math.floor(rate*.28)));
    top=Math.max(top,p.y);
  }
  assert(!p.air);return {...p,top};
};
for(const fps of [15,30,60,144]){
  const p=run(flat,fps);
  assert(Math.abs(p.top-2.72)<.04&&p.y===0,'single ballistic jump, no mid-air boost');
  const head=run({...flat,headroom:()=>1.25},fps).top;
  assert(head<=1.25&&head>1.20);
  const curb=h=>({...flat,height:x=>x<3?0:h});
  assert(run(curb(.95),fps,false).x>9);
  assert(run(curb(2),fps,false).x<3);
  assert.equal(run(curb(2),fps).y,2);
  assert(run(curb(4),fps).x<3);
  assert.equal(run(curb(-2),fps).y,-2);
  assert(run(curb(-5),fps).x<3);
  assert(run({...flat,open:x=>x<3||x>3.4},fps).x<3);
}
const room=roomFor({type:'square',w:10,d:10},[{side:0,s:10},{side:2,s:10}]);
const sofa=x=>({kind:'sofa',turn:0,x,z:0});
const pair=[sofa(-4),sofa(4)];
assert.equal(blocked(room,[pair[0]],pair[1]),'');
assert(accessible(room,pair.slice(0,1)));
assert(!accessible(room,pair));
assert(placementWarning(room,[pair[0]],pair[1]));
const empty={scan:()=>[],records:[]};
for(const kind of ['arcade','pergola','terrace','gazebo'])for(const yaw of [0,.39,Math.PI]){
  const s=Math.sin(yaw),c=Math.cos(yaw);
  const terrain={height:()=>0,edge:()=>40,water:{at:()=>42},runoff:{depthAt:()=>0},
    blocks:{surfaceHeight:()=>0,elevation:{at:()=>0}},trail:{at:(x,z)=>Math.hypot(x-s*13,z-c*13)-2.6}};
  const f={type:'square',w:13,d:12,wall:16,roof:9,crown:.4,parts:[{id:1,kind,side:0,u:.53,h:.5,size:1}]};
  const h=shapedRecord({x:0,z:0,yaw,baseWorld:4},f,1),m=buildHouse(h,terrain);
  const houses={records:[h],doors:[m.doors],walkBatch:()=>({shown:[h],models:[m]})};
  const map=walkingMap(terrain,{wood:empty,cores:empty,stones:empty,fires:empty,discs:empty,fences:empty,sheds:houses});
  const journey=createJourney(connectRooms(houses)),d=m.doors[0],a=m.mounts[0];
  assert(a.stair&&d.platform);
  const start=a.depth+a.stair.run+2;
  const p={x:d.x+d.nx*start,z:d.z+d.nz*start,y:0};
  for(const sign of [-1,1]){
    for(let i=0;i<(start+3)/.15;i++){
      journey.doors(p);d.swing=d.playerOpen?1:0;
      const prev=p.y;
      walkStep(p,sign*d.nx*.15,sign*d.nz*.15,map,null,[],journey);
      assert(Math.abs(p.y-prev)<.4);
    }
    assert.equal(!!journey.room,sign<0);
  }
  assert.equal(p.y,0);
}
// A road reaches the side beyond the common wall with the round wing.
const site=(x,z,type,w)=>shapedRecord({x,z,yaw:0,baseWorld:0},
  {type,w,d:w,roof:8,wall:14,crown:.6},x+3);
const main=site(0,0,'square',12),wing=site(10,-4,'round',7);
const street={height:()=>0,trail:{at:(x,z)=>Math.min(Math.hypot(x-13,z-8),Math.hypot(x,z-13))-2}};
assert.equal(buildHouse(main,street).doors.length,2);
assert.deepEqual(buildHouse(main,street,[wing]).doors.map(d=>d.side),[0]);
console.log('Passed jumping, clearance, furniture routing and raised deck approaches');
