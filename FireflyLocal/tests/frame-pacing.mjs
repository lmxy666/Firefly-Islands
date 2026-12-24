import assert from 'node:assert/strict';
import {frameGate,frameBudget} from '../firefly/render-quality.js';
for(const hz of [60,75,90,120,144,165,240]){
  for(const limit of [30,60,120]){
    const gate=frameGate();
    let count=0,last;
    for(let i=0;i<hz*5;i++){
      const now=i*1000/hz;
      if(gate(now,limit)){
        if(last!==undefined)assert(now-last>.4*1000/limit);
        count++;last=now;
      }
    }
    assert(Math.abs(count-Math.min(hz,limit)*5)<=1,JSON.stringify({hz,limit,count}));
  }
}
const gate=frameGate();
assert(gate(10,60)&&!gate(11,60));
assert(gate(121000,60)&&!gate(121001,60));
assert(gate(121002,30)&&!gate(121004,30));
assert(gate(121005,0)&&gate(121006,0));
assert(gate(0,60));
const auto={cap:60,qualityMode:'auto',autoLevel:0};
globalThis.document={addEventListener(){},hidden:false};
let changes=0;
const scale=frameBudget(auto,()=>changes++);
let t=0;
for(let i=0;i<800;i++)scale(t+=i%5<2?13.9:20.834);
assert.equal(changes,0);
for(let i=0;i<39;i++)scale(t+=33.33);
assert.equal(changes,1);assert.equal(auto.autoLevel,1);
for(let i=0;i<500;i++)scale(t+=16.67);
assert.equal(changes,2);assert.equal(auto.autoLevel,0);
globalThis.document.hidden=true;
for(let i=0;i<120;i++)scale(t+=40);
assert.equal(changes,2);
console.log('高刷限帧、后台恢复、画质恢复通过');
