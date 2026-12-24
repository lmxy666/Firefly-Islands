import assert from 'node:assert/strict';
import {roomFor,blocked,walkable,starter,arrange,inside,bounds} from '../firefly/room-layout.js';
import {transitionFan} from '../firefly/terrain-seams.js';

for(let mask=1;mask<16;mask++){
  const n=4,edges=[1,2,4,8].map(k=>!!(mask&k));
  let area=0;
  const counts=[0,0,0,0];
  transitionFan(8,10,16,20,2,n,edges,(center,a,b)=>{
    for(const [x,z,i,j] of [center,a,b]){
      assert.equal(x,i/2);assert.equal(z,j/2);
    }
    const det=(a[1]-center[1])*(b[0]-center[0])-(a[0]-center[0])*(b[1]-center[1]);
    assert(det>0);area+=det/2;
    const i=a[0]===b[0]?a[0]===8?0:2:a[1]===12?1:3;
    counts[i]++;
    assert.equal(Math.hypot(a[0]-b[0],a[1]-b[1]),edges[i]?.5:2);
  });
  assert.equal(area,4);
  assert.deepEqual(counts,edges.map(split=>split?n:1));
}
const room=roomFor({w:15,d:13},[{side:0,s:15}]);
const bed={kind:'bed',turn:0,x:-10,z:-6};
assert.deepEqual(bounds(bed),[2.9,4.4]);
assert.deepEqual(bounds({...bed,turn:1}),[4.4,2.9]);
assert(!blocked(room,[],bed));
assert(blocked(room,[bed],bed));
assert(!blocked(room,[bed],{...bed,kind:'rug',x:-9}));
assert(blocked(room,[],{...bed,x:0,z:7}));
assert(!walkable(room,[bed],-10,-5));
assert(walkable(room,[bed],0,0));
const layout=starter(room);
assert.equal(layout.length,9);
for(const type of ['square','round']){
  for(const radius of [4,7,10,15,24]){
    const r=roomFor({type,w:radius,d:radius},[{side:0,s:0}]);
    const {items,spare}=arrange(r,layout);
    assert.equal(items.length+spare.length,layout.length);
    for(const list of [items,starter(r)])list.forEach((p,i)=>assert.equal(blocked(r,list,p,i),''));
    assert.equal(inside(r,radius-.8,radius-.8),type==='square');
  }
}
console.log('Room layout and all 15 terrain transition patterns passed');
