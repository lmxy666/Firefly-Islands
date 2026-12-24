import assert from 'node:assert/strict';
globalThis.location={search:'?world=yun'};
const {clearanceField}=await import('../firefly/plant-clearance.js');
let seed=73487;
function random(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
function house(x,z){
 const tower=random()<.2;
 return {x,z,baseWorld:random()*30+3,yaw:random()*6.28,
   form:{w:random()*7+5,d:random()*10+5,wall:random()*20+6,roof:tower?0:random()*17,crown:.49,stilts:random()>.67,
    type:random()>.5?'round':'square',parts:tower?[{kind:'spire',size:2}]:[]}};
}
const H=[house(-72,-68),house(72,68)],walls=[],decks=[];
let last,patches=0;
function check(){
 const f=clearanceField(H,walls,decks,last);
 const full=clearanceField(H,walls,decks);
 assert.deepEqual([f.x0,f.z0,f.w,f.h,f.pitch,f.maxY],[full.x0,full.z0,full.w,full.h,full.pitch,full.maxY]);
 assert(Buffer.from(full.data.buffer).equals(Buffer.from(f.data.buffer)));
 if(last?.data===f.data)patches++;
 last=f;
}
for(let i=0;i<90;i++){
 const x=(random()-.5)*80,z=(random()-.5)*80;
 const a={x,z,top:30+random()*22},b={x:x+7,z:z+9,top:38};
 if(i%3===0)walls.push({a,b,width:1.28});
 if(i%3===1)decks.push({x,z,dx:.8,dz:.6,y:23,width:4,length:16});
 if(i%3===2)H.push(house(x,z));
 if(i%5===1)H[0].yaw+=.3;
 if(i%4===3)H.at(-1).baseWorld-=3;
 if(H.length>10)H.splice(2,1);
 if(walls.length>8)walls.shift();
 if(decks.length>9)decks.shift();
 if(i===40)H[0].x-=30;
 if(i===64)H[1].z+=11;
 check();
}
assert(patches>82);
H.splice(0);walls.splice(0);decks.splice(0);check();
console.log(patches,'incremental clearance patches equal complete masks, including overlapping and removed towers');
