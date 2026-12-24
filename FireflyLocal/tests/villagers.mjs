import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {createVillagers} from '../firefly/villagers.js';
import assert from 'node:assert/strict';

const bus=new EventTarget();
globalThis.addEventListener=bus.addEventListener.bind(bus);
let seed=20261214;
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const scene=new T.Scene(),light={uniforms:{uPass:{value:0},uTime:{value:0}}};
const terrain={
  blocks:{surfaceHeight:()=>0,surfaceNormal:()=>[0,1,0]},
  edge:(x,z)=>68-Math.hypot(x,z),
  water:{at:(x,z)=>Math.hypot(x-16,z)-6,drop(){}},
  trail:{at:(x,z)=>Math.abs(x+6)-4},
  runoff:{depthAt:()=>0}
};
const door={x:-6,z:-33,y:0,nx:0,nz:1,swing:0,home:1};
const beds={
  wood:{scan:()=>[{root:[-31,0,7],foot:4}]},
  stones:{scan:()=>[]},cores:{scan:()=>[]},
  discs:{scan:()=>Array.from({length:45},(_,i)=>({stem:{root:[(i%9)*5-21,0,19+Math.floor(i/9)*5]}}))},
  fires:{records:[{x:0,z:0,foot:3}]},fences:{records:[]},
  sheds:{records:[],doors:[[door]],updateHomes(lights){this.lit=lights.size>0;}}
};
const sim=createVillagers(T,scene,light,terrain,beds);
const log={give:(bank,list)=>bank.give(list),take:(bank,test)=>bank.take(test)};
function add(id,x,z){sim.replay(log,{id,x,z});}
function tick(n,dusk=false){
  for(let i=0;i<n;i++)sim.step(.1,dusk);
}
const all=()=>[...sim.residents];
for(let i=0;i<8;i++){
  const a=Math.PI*i/4;
  add(i+1,7.2*Math.sin(a),7.2*Math.cos(a));
}
const actions=new Set();
let near=0;
for(let t=0;t<120;t++){
  tick(10);
  for(const p of all()){
    actions.add(p.action);
    if(t>=10&&Math.hypot(p.x,p.z)<14)near++;
    assert(terrain.edge(p.x,p.z)>1.65&&terrain.water.at(p.x,p.z)>1.25);
    if(p.pair)assert.equal(all().filter(q=>q.pair===p.pair).length,2);
  }
  for(const mesh of scene.children){
    assert(mesh.count<=mesh.instanceMatrix.count);
    assert(mesh.instanceMatrix.array.subarray(0,16*mesh.count).every(Number.isFinite));
  }
}
console.log({nearCamp:near/110,actions:[...actions]});
assert(near/110<3);
for(const action of ['snack','stretch','read','chat','dance','tree','view','flowers','water','fire'])assert(actions.has(action),action);
tick(900,true);
console.log('at home',all().filter(p=>p.hidden).length);
assert(all().every(p=>p.trip?.phase==='inside')&&beds.sheds.lit);
tick(420);
assert(all().every(p=>!p.hidden&&!p.trip)&&!beds.sheds.lit);
sim.reset();
add(34,-6,7);add(52,0,7);
const [a,b]=all();
a.flower=true;
a.cooldown=b.cooldown=0;
a.action=b.action='idle';
tick(4);
assert.equal(a.action,'gift');
tick(32);
assert(b.garland>0&&!a.flower);
sim.replay(log,{remove:a.id});
assert(!b.pair);
bus.dispatchEvent(new Event('cottage-history-change'));
tick(70);
assert(!b.hidden);
console.log('PASS');
