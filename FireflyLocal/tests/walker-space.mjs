import assert from 'node:assert/strict';
import {tourLanding,passVisitor} from '../firefly/walker-space.js';
const walk={open:(x,z)=>Math.abs(z)<15&&x<8,height:(x,z)=>x*.07};
const p={x:0,z:0,y:0},group=[p];
const at=()=>tourLanding(0,0,Math.PI*.5,walk,group);
const landing=at();
assert(landing.x< -3.67&&Math.abs(landing.z)<1e-5);
p.y=8;assert.deepEqual(at(),{x:0,z:0});
p.y=0;p.aboard=true;assert.deepEqual(at(),{x:0,z:0});
p.aboard=false;p.swordFlight=true;assert.deepEqual(at(),{x:0,z:0});
p.swordFlight=false;
const wall={...walk,open:(x,z)=>Math.abs(x)<2&&Math.abs(z)<2};
assert(!tourLanding(0,0,0,wall,group));
const near={x:-3.25,z:0,y:0,route:[{x:7,z:0},{x:4,z:0},{x:2,z:0},{x:0,z:0}]};
const candidate={x:-2.99,z:0};
assert.equal(passVisitor(near,candidate,p,wall),false);
assert(passVisitor(near,candidate,p,{...walk,open:(x,z)=>z<=.06}));
assert(near.route.length>5);assert.equal(near.route[0].x,7);
while(near.route.length){
 const point=near.route.pop();
 for(let i=0;i<=24;i++){
   const x=near.x+(point.x-near.x)*i/24,z=near.z+(point.z-near.z)*i/24;
   assert(z<.061&&Math.hypot(x,z)>3);
 }
 Object.assign(near,point);
}
assert.equal(passVisitor(p,candidate,p,walk),undefined);
console.log('导览出生点和路人避让通过');
