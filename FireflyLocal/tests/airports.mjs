import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {createVillagers} from '../firefly/villagers.js';
import {createAirports,portConflict} from '../firefly/airports.js';
import {airFleet} from '../firefly/aerostat.js';
const bus=new EventTarget();
globalThis.addEventListener=bus.addEventListener.bind(bus);
const change=()=>bus.dispatchEvent(new Event('cottage-history-change'));
const scene=new T.Scene(),light={uniforms:{uPass:{value:0},uTime:{value:0}}};
const terrain={blocks:{surfaceHeight:()=>0,surfaceNormal:()=>[0,1,0]},
  edge:(x,z)=>80-Math.hypot(x,z),water:{at:()=>30},runoff:{depthAt:()=>0},trail:{at:()=>1}};
const empty={scan:()=>[]};
const beds={wood:empty,stones:empty,cores:empty,discs:empty,fires:{records:[]},fences:{records:[]},
  sheds:{records:[],doors:[],updateHomes(){}}};
let minute=500;
const v=createVillagers(T,scene,light,terrain,beds),a=terrain.airports=createAirports(T,scene,light,terrain,beds,v,()=>minute);
const log={give:(b,l)=>b.give(l),take:(b,test)=>b.take(test)};
const tick=n=>{for(let i=0;i<n;i++)v.step(.05,minute>1100);};
const wait=(h,phase)=>{
  for(let i=0;i<700&&h.phase!==phase;i++)tick(1);
  assert.equal(h.phase,phase);
};
const site=a.build(log,{x:0,z:0}),h=a.ports.get(site);
assert(h);change();tick(100);
assert.equal(h.phase,'waiting');
assert(a.valid(6,0));assert(a.valid(79,0));
v.replay(log,{id:1,x:0,z:25});
v.replay(log,{id:2,x:30,z:12});
const [p,q]=v.residents;
p.controlled=true;v.walk={move(){}};tick(1);assert.equal(h.pilot,q);
p.controlled=false;
wait(h,'board');wait(h,'rise');wait(h,'cruise');
const before=h.ship.position.clone();tick(60);
assert(h.ship.position.distanceTo(before)>20);assert.equal(q.y,h.ship.position.y+1.42);
change();tick(1);assert.equal(h.pilot,q);
minute=1220;tick(1);assert.equal(h.phase,'return');
wait(h,'land');wait(h,'exit');wait(h,'waiting');
assert(!q.flight&&!q.aboard&&q.y<2);
minute=480;wait(h,'cruise');
const pilot=h.pilot;
a.erase(log,0,0);change();tick(1);
assert(!a.ports.size&&!pilot.flight&&!pilot.aboard&&pilot.y===0);
a.place(log,site);change();const restored=a.ports.get(site);
wait(restored,'rise');minute=1150;wait(restored,'waiting');
minute=480;wait(restored,'cruise');
v.replay(log,{remove:restored.pilot.id});tick(1);
assert.equal(restored.ship.position.y,restored.y);
bus.dispatchEvent(new Event('cottage-reset'));
assert(!a.ports.size);
for(const theme of [true,false])for(const mesh of Object.values(airFleet(T,light,theme))){
  const m=mesh();assert(m.geometry.attributes.position.array.every(Number.isFinite));
}
const port={x:41,z:480},unit={x:41,z:480,yaw:0,half:[13.5,13.5]};
assert(portConflict(port,unit));
assert(!portConflict(port,{...unit,x:68}));
assert(portConflict(port,{...unit,x:68,yaw:Math.PI/4}));
assert(!portConflict(port,{...unit,x:65,z:502,form:{type:'round'}}));
assert(portConflict(port,{...unit,x:62,z:500,form:{type:'round'}}));
console.log('PASS airship lifecycle and construction footprint');
