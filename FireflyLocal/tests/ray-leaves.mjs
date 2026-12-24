import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {sprayGeometry} from '../firefly/spray-page.js';
import {appendSprays} from '../firefly/ray-leaves.js';

const tree={kind:'fir',root:[23,12,-18],height:24,bones:[],seed:1,flex:0,pads:[]};
for(const variant of [7,1,7]){
  tree.pads.push({base:[24,21,-18],length:6,width:4,variant,along:[1,0,0],side:[0,0,1],
    centre:[23,22,-18],bone:-1,ao:1,curl:-.25,seed:.1});
}
const [flat,ridged]=sprayGeometry(T,[tree],4,{leafRank:()=>0,Af:{forest:[0,0]},Rf:{split:0,under:0},centre:.5});
const positions=[1,2,3],indices=[];
const lift=(x,z)=>{assert.equal(x,23);assert.equal(z,-18);return 3;};
appendSprays(flat,0,flat.instanceCount,false,lift,positions,indices);
assert.deepEqual(positions.slice(3,6),[24,24,-18]);
assert.deepEqual(positions.slice(9,12),[30,22.5,-18]);
assert.deepEqual(indices,[1,2,4,2,3,4]);
for(let i=0;i<ridged.instanceCount;i++)appendSprays(ridged,i,i+1,i===1,lift,positions,indices);
assert.equal(indices.length,18);
assert.equal(positions.length,39);
assert.ok(positions.every(Number.isFinite));
assert.equal(Math.max(...indices),12);
assert.ok(positions[19]<positions[7]); // Drooping edges of a fir
assert.ok(positions[34]>positions[22]); // Upturned tip for the dwarf shader
console.log('Ray proxies follow world coordinates, terrain lift, paged ranges and both canopy variants');

