import assert from 'node:assert/strict';
import {houseJobs} from '../firefly/house-jobs.js';
import {shapedRecord} from '../firefly/house-builder.js';
import {resolveStoreys} from '../firefly/house-storeys.js';
const frames=new Map(),events=[];
let count=0;
globalThis.cottage={state:{ready:true}};
globalThis.requestAnimationFrame=fn=>(frames.set(++count,fn),count);
globalThis.cancelAnimationFrame=id=>frames.delete(id);
globalThis.dispatchEvent=event=>events.push(event.type);
function drain(){
  for(let i=0;i<100&&frames.size;i++){
    const current=new Map(frames);frames.clear();
    for(const callback of current.values())callback();
  }
  assert.equal(frames.size,0);
}
const land={height:()=>0,trail:{at:()=>25}};
const hut=(id,x,w=11)=>shapedRecord({x,z:0,yaw:0},{type:'square',w,d:11,wall:15,roof:8,crown:.28},id);
const first=hut(1,0),second=hut(2,17),third=hut(3,44);
const results=[];
const work=houseJobs(land,{warm(){}},(shown,h,homes,records)=>{
  assert.equal(h.length,records.length);
  assert.deepEqual(homes,records.map(r=>r.houseId));
  results.push(shown.map(r=>[r.houseId,r.form.w]));
});
const set=(raw,preview=false)=>work.request(resolveStoreys(raw,land),raw,preview);
set([]);
set([first]);set([first,second]);set([first,second,third]);
assert(work.busy);set([first]);drain();
assert.deepEqual(results,[[],[[1,11]]]);
set([first,second]);work.settle();assert.equal(work.busy,false);
assert.deepEqual(results.at(-1),[[1,11],[2,11]]);
for(let i=1;i<=6;i++)set([hut(1,0,11+i),second],true);
drain();assert.deepEqual(results.at(-1),[[1,17],[2,11]]);
set([hut(1,0,20),second],true);set([first,second]);
drain();assert.deepEqual(results.at(-1),[[1,11],[2,11]]);
set([first,second,third]);set([]);drain();
assert.deepEqual(results.at(-1),[]);
assert(events.length>=2);
console.log('Placement, immediate undo, forced picks, resized previews, cancelled edits and resets publish only complete snapshots.');
