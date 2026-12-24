import assert from 'node:assert/strict';
import {quarryPages} from '../firefly/quarry-pages.js';
import {quarryCut} from '../firefly/cliff-cuts.js';

const cliff=quarryPages(),raw=[],out=new Map();
for(let x=0;x<480;x+=7)for(let z=0;z<172;z+=8){
 const a=[x,4,z],b=[x+13,51,z+1],c=[x+9,10,z+11],points=[a,b,c,c];
 const args=[points,17.87,(x+z)*.01];
 raw.push(args);cliff.remember(...args)
}
const tower=(x,z)=>({x,z,yaw:.5,baseWorld:10,form:{wall:21,roof:7,w:12,d:9,quarry:true}});
const towers=[tower(230,110),tower(47,40),tower(273,118)];
const flatten=a=>a.map(x=>JSON.stringify(x)).sort();
function compare(){
 let baked=0;
 cliff.update(towers,p=>{
   const faces=[];baked++;
   return {face:(...p)=>faces.push(p),finish:()=>out.set(p.id,faces)};
 });
 const check=[],draw=quarryCut((...q)=>check.push(q),towers);
 for(const f of raw)draw(...f);
 assert.deepEqual(flatten([...out.values()].flat()),flatten(check));
 return baked;
}
assert.equal(compare(),cliff.pages.size);assert.equal(compare(),0);
towers[0].x-=7;
assert(compare()<cliff.pages.size/2);
towers[1].form.quarry=false;
assert(compare()>0);
towers.pop();assert(compare()>0);
assert.equal(compare(),0);
console.log('Local mountain recuts match full geometry after move, reshape and undo.');
