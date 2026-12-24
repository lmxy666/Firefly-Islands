import assert from 'node:assert/strict';
import {nearest,inside} from '../firefly/room-layout.js';
function rowMajor(room,p,allowed){
  if(allowed(p))return p;
  let dist=Infinity,best=null;
  for(let z=-Math.floor(room.d);z<=room.d;z++)for(let x=-Math.floor(room.w);x<=room.w;x++){
    const d=(x-p.x)**2+(z-p.z)**2;
    if(d<dist&&allowed({x,z})){dist=d;best={...p,x,z}}
  }
  return best;
}
let seed=0x18907;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<600;i++){
 const r={w:3+random()*20,d:4+random()*18,round:i%3===0};
 const unit=[1,.5,.23][i%3],point=()=>Math.round((random()-.5)*(i%4===2?100:20)/unit)*unit;
 const p={x:point(),z:point(),kind:'bed',turn:i&3};
 const allowed=({x,z})=>inside(r,x,z,1)&&((x*x+z*5+i)%9)>i%8;
 assert.deepEqual(nearest(r,[],p,allowed),rowMajor(r,p,allowed));
}
const r={w:8,d:8},p={x:0,z:0};
assert.deepEqual(nearest(r,[],p,q=>Math.hypot(q.x,q.z)===1),{x:0,z:-1});
assert.equal(nearest(r,[],p,()=>false),null);
