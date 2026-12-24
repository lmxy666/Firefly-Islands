// Run with node FireflyLocal/qa/reproduce.mjs. No browser storage or WebGL required.
// Nonzero exit means one or more known problems still reproduce.
import {village} from '../firefly/willow.js';
import {connectRooms,offset} from '../firefly/room-links.js';
import {walkable} from '../firefly/room-layout.js';
import {shapedRecord} from '../firefly/house-builder.js';
import {createJourney} from '../firefly/house-walk.js';
import {walkStep} from '../firefly/walk-view.js';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {createRunoff} from '../firefly/runoff.js';

function check(ok,name,data){
  console.log(ok?'PASS':'FAIL',name,JSON.stringify(data));
  if(!ok)process.exitCode=1;
}

// Isolate the three adjacent ground floors. A connection must remain traversable
// after the next one is added. The test also reproduces on flat ground.
const records=village(false).filter(e=>e.houseSite)
  .filter(({houseSite:h})=>!h.form.support&&[[105,55],[90,74],[80,64]].some(([x,z])=>h.x===x&&h.z===z))
  .map(({houseSite:h,seed})=>shapedRecord({...h,baseWorld:0},h.form,seed));
if(records.length!==3)throw Error('Update the three Willow fixture coordinates');
const net=connectRooms({records,doors:[]}),map={height:()=>0,open:()=>true};
for(const room of net.rooms.values()){
  for(const l of room.links){
    const target=net.rooms.get(l.to);
    const dir=offset({x:0,z:0,angle:l.angle+room.pose.yaw},.13);
    const journey=createJourney(net),p=journey.start(room,l.landing);
    for(let i=0;i<300&&journey.room===room;i++)walkStep(p,dir.x,dir.z,map,null,[],journey);
    const startClear=walkable(room,room.items,l.landing.x,l.landing.z);
    check(startClear&&journey.room===target,'Willow doorway',{
      from:room.pose.x,to:target.pose.x,startClear,arrived:journey.room===target
    });
  }
}

// Once the downstream pour has drained, deleting another pour should not
// re-create the first one. Integrate depth over the simulation's 2x2 cells.
const terrain={box:{x0:-40,z0:-40,x1:40,z1:40},blocks:{frontier:new Map(),surfaceHeight:x=>-x*.55},edge:(x,z)=>39-Math.max(Math.abs(x),Math.abs(z)),water:{at:()=>100,sunkAt:()=>0}};
const r=createRunoff(T,new T.Scene(),terrain,{uniforms:{}});
let log={give:(bank,list)=>bank.give(list),take:(bank,test)=>bank.take(test)};

function volume(){
  let total=0;
  for(let x=-40;x<=40;x+=2)for(let z=-40;z<=40;z+=2)total+=4*r.depthAt(x,z);
  return Number(total.toFixed(3));
}
r.paint(log,[30,0],30,0,4,true,'pour');
r.step(.05);
const initial=volume();
for(let i=0;i<300;i++)r.step(.1);
const drained=volume();
check(initial>100&&drained<1,'First pour drains',{initial,drained});
r.paint(log,[-20,-20],-20,-20,4,true,'pour');
r.step(.05);
r.erase(log,-20,-20,4);
r.step(.05);
const after=volume();
check(after<1,'Erasing a distant pour should not refill the first',{drained,after});
