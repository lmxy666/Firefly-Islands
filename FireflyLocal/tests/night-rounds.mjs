import {test} from 'node:test';
import assert from 'node:assert/strict';
import {moonPassages} from '../firefly/night-route.js';
import {nightRounds,mealDelay} from '../firefly/night-rounds.js';
import {walkStep} from '../firefly/walk-view.js';
import {bridgeSpan} from '../firefly/bridges.js';

const terrain=()=>({blocks:{surfaceHeight:()=>48},edge:()=>12});
test('moon watch only sends available walkers over fully open bridges, then lets dawn take priority',()=>{
 const t=terrain(),paths=t.highWalk=moonPassages(t);
 let id=100;
 const people=new Set(paths.sites.flatMap(s=>s.sides.map(q=>({id:id++,x:q.x,z:q.z,route:[]}))));
 const list=[...people];
 const rounds=nightRounds(t,people);
 rounds.tick(3,false);
 assert(list.every(p=>!p.moonDuty));
 for(let n=0;n<140;n++)paths.tick(true,.05,people);
 list[0].controlled=true;
 list[1].trip={phase:'exit'};
 rounds.tick(.1,false);
 assert(list.slice(0,2).every(p=>!p.moonDuty));
 list[0].controlled=false;
 list[1].trip=null;
 rounds.tick(3,false);
 assert(list.every(p=>p.moonDuty));
 const actors=[];
 for(const p of list){
   const d=p.moonDuty;
   Object.assign(p,d.stops[0]);rounds.arrive(p,()=>{});
   Object.assign(p,d.stops[1]);
   assert(paths.sample(p.x,p.z).covered);
   rounds.arrive(p,(p,act)=>actors.push(act));
 }
 assert.deepEqual(actors.sort(),['pray','read','vigil','vigil']);
 paths.tick(false,.01,people);
 assert(paths.active&&paths.waiting);
 rounds.tick(.017,true);
 assert(list.every(p=>!p.moonDuty));
});
test('a blocked route releases the visitor and supper slots stay spread over the evening',()=>{
 const t=terrain(),paths=t.highWalk=moonPassages(t,true);
 const q=paths.sites[1].sides[1],p={id:17,x:q.x-16*q.dx,z:q.z-16*q.dz,route:[]};
 const rounds=nightRounds(t,new Set([p]));
 rounds.tick(.01,false);
 assert(p.moonDuty);
 for(let n=0;n<4;n++)rounds.arrive(p,()=>{});
 assert(!p.moonDuty);
 const times=Array.from({length:40},(_,i)=>mealDelay({id:963000+i},true));
 assert.equal(new Set(times).size,40);
 assert(Math.max(...times)-Math.min(...times)>65);
});
test('a short sprint cannot skip over the very tip of a skewed bridge railing',()=>{
 const s=bridgeSpan({a:{x:297,z:390},b:{x:280,z:425}},terrain());
 const map={open:(x,z)=>!s.at(x,z)?.rail,height:()=>0,crossesRail:s.crossesRail};
 const p={x:285.02,z:427.2,y:0};
 assert(map.open(p.x,p.z)&&map.open(p.x+.31,p.z));
 assert.equal(walkStep(p,.31,0,map,null,[]),0);
 assert(walkStep(p,0,.5,map,null,[])>.45);
});
