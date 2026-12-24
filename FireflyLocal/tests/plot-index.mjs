import assert from 'node:assert/strict';
import {plotIndex,gradeCache} from '../firefly/plot-index.js';

// Replay the same edits against a brute-force chronological list.
const plots=plotIndex(),trees=[],keep=[];
let state=5678;
const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
const site=()=>[rand()*760-120,rand()*660-105,rand()*23+.05];
const contains=(rows,x,z,r)=>rows.some(([a,b,c])=>Math.hypot(a-x,b-z)<c+r);
for(let i=0;i<500;i++){
  const row=site();
  if(i%4===0){plots.keep(...row);keep.push(row)}
  else {plots.block(...row);trees.push(row)}
}
for(let i=0;i<5000;i++){
  const q=site(),busy=contains(trees,...q);
  assert.equal(plots.solid(...q),busy);
  assert.equal(plots.free(...q),!busy&&!contains(keep,...q));
  if(i%11===0){
    const id=Math.floor(rand()*trees.length),[x,z]=trees[id],ob={};
    const first=trees.findIndex(([a,b])=>Math.hypot(x-a,z-b)<.5);
    const [item]=trees.splice(first,1);
    plots.unblock(x,z,ob);
    assert.equal(plots.solid(x,z),contains(trees,x,z,0));
    plots.block(x+25,z,1,ob);trees.push(item);
  }
}
const exact=plotIndex(),missing={};
exact.block(-16,0,16);assert.equal(exact.solid(0,0),false);
assert.equal(exact.solid(0,0,.0001),true);
exact.unblock(0,200,missing);exact.block(0,200,3,missing);
assert.equal(exact.solid(0,200),false);
let calls=0;
const sample=gradeCache((x,z)=>{calls++;return x*.01-z});
assert.equal(sample(0,0),0);assert.equal(sample(0,0),0);assert.equal(calls,1);
for(let i=0;i<4000;i++){
  const x=i%2?i+.01:i+.02,z=Math.floor(i/40);
  assert.equal(sample(x,z),x*.01-z);
  assert.equal(sample(x+.005,z),(x+.005)*.01-z);
  assert.equal(sample(x,z),x*.01-z);
}
console.log('Plot queries, undo and grade cache collisions passed');
