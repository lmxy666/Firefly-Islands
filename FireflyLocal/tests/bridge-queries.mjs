import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {bridgeSpan,createBridges} from '../firefly/bridges.js';

const bus=new EventTarget();
globalThis.addEventListener=bus.addEventListener.bind(bus);
let change=0;
const terrain={blocks:{surfaceHeight:(x,z)=>.001*x-.004*z+change},edge:()=>200};
const deck=createBridges(T,terrain,new T.Scene(),new T.MeshBasicMaterial(),{},o=>o);
let edit;
const log={give:(bank,records)=>{edit=bank;bank.give(records)},take:(bank,test)=>bank.take(test)};
const spans=[
 {a:{x:-71,z:31.7},b:{x:24,z:31.7}},
 {a:{x:-30,z:1.4},b:{x:19,z:78},royal:true},
 {a:{x:64,z:-1},b:{x:64,z:-90}},
 {a:{x:0,z:-64},b:{x:-70,z:-4}}
];
function compare(active){
 const reference=active.map(r=>bridgeSpan(r,terrain));
 const test=(x,z)=>{
   const expected=reference.map(s=>s.at(x,z)).find(Boolean)??null;
   assert.deepEqual(deck.sample(x,z),expected);
   assert.equal(deck.rail(x,z),expected?.rail);
 };
 for(let x=-95;x<=95;x+=1.7)for(let z=-94;z<=94;z+=1.29)test(x,z);
 for(const s of reference)for(const d of [0,.1,1.1,s.len/2,s.len-.08,s.len]){
   for(const u of [-s.width-.52,-s.width+.3,0,s.width-.87,s.width+.52,s.width+.53]){
     const [x,,z]=s.point(d,u,0);test(x,z);
   }
 }
}
deck.restoreBatch(true);
for(const r of spans)deck.place(log,r);
compare(spans);
deck.restoreBatch(false);
assert(deck.erase(log,-51,31.7));
compare(spans.slice(1));
change=5;
bus.dispatchEvent(new Event('cottage-history-change'));
compare(spans.slice(1));
edit.give([spans[0]]);
compare([...spans.slice(1),spans[0]]);
bus.dispatchEvent(new Event('cottage-reset'));
compare([]);

// A real road beside the diagonal landing in 暮鸦港. Both destinations
// are open, but this step clips just 0.11 of one corner of the railing.
const quay={a:{x:297,z:390},b:{x:280,z:425},stone:true};
const west={x:283.2,z:427.2},east={x:285.6,z:427.2};
assert(!deck.crossesRail(west,east));
deck.place(log,quay);
assert(!deck.rail(west.x,west.z)&&!deck.rail(east.x,east.z));
assert(deck.rail(285.18,427.2));
assert(deck.crossesRail(west,east)&&deck.crossesRail(east,west));
assert(!deck.crossesRail(quay.a,quay.b));
assert(!deck.crossesRail({x:283.2,z:429.6},{x:285.6,z:429.6}));
const quaySpan=bridgeSpan(quay,terrain);
for(let i=0;i<440;i++){
  const s=quaySpan.len*(.5+.54*Math.sin(i*11.496));
  const u=7*Math.cos(i*4.339);
  const [x,,z]=quaySpan.point(s,u,0),a={x,z},b={x:x+3.39*Math.cos(i*3),z:z+3.39*Math.sin(i*3)};
  assert.equal(deck.crossesRail(a,b),deck.crossesRail(b,a));
  let crossed=false;
  for(let k=0;k<=300;k++)if(deck.rail(x+(b.x-x)*k/300,z+(b.z-z)*k/300)){crossed=true;break}
  if(crossed)assert(deck.crossesRail(a,b));
}
assert(deck.erase(log,289,407));
assert(!deck.crossesRail(east,west));
