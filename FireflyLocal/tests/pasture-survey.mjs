import assert from 'node:assert/strict';
import {pastureJobs,pastures,surveyCoast} from '../firefly/pasture-survey.js';
function finish(work){
  let step=work.next();
  while(!step.done)step=work.next();
  return step.value;
}
let edgeCalls=0;
const terrain={blocks:{coastRevision:4},edge(x,z){edgeCalls++;return Math.min(x,z,40-x,24-z)}};
const shore=()=>surveyCoast(terrain,0,0,40,24,1,1);
const sea=finish(shore());
assert.equal(sea[1],1);assert.equal(sea[41],0);
assert.equal(finish(shore()),sea);
assert.equal(edgeCalls,960);
terrain.blocks.coastRevision++;
assert.notEqual(finish(shore()),sea);
assert.equal(edgeCalls,1920);
const stale=shore();
terrain.blocks.coastRevision++;stale.next();terrain.blocks.coastRevision++;
finish(stale);finish(shore());
assert.equal(edgeCalls,3840);

const rail=new Uint8Array(sea.length),stones=rail.slice();
const scan=(n=0,least=9)=>finish(pastures(rail,stones,sea,40,{close:n,cell:1,least,railed:3}));
assert.deepEqual(scan(),[]);
const idx=(x,y)=>y*40+x;
function pen(x,y,w,d){
  for(let i=0;i<w;i++)rail[idx(x+i,y)]=rail[idx(x+i,y+d-1)]=1;
  for(let j=0;j<d;j++)rail[idx(x,y+j)]=rail[idx(x+w-1,y+j)]=1;
}
pen(4,5,10,11);pen(23,5,7,7);
const fenced=scan();
assert.deepEqual(fenced.map(p=>p.cells.length),[72,25]);
assert(fenced[0].cells.includes(idx(5,6)));
assert(!fenced[1].cells.includes(idx(23,6)));
stones[idx(6,7)]=1;
assert.deepEqual(scan().map(p=>p.cells.length),[71,25]);
rail[idx(7,5)]=0;
assert.deepEqual(scan().map(p=>p.cells.length),[25]);
for(const x of [6,8])for(const z of [4,6])rail[idx(x,z)]=1;
assert.deepEqual(scan().map(p=>p.cells.length),[25]);
assert.equal(scan(1).length,2,'close the narrow gap without merging distant pens');
assert.deepEqual(scan(0,1000),[]);

const callbacks=new Map(),published=[];
let count=0,next=0,serial=0;
globalThis.requestAnimationFrame=cb=>(callbacks.set(++next,cb),next);
globalThis.cancelAnimationFrame=id=>callbacks.delete(id);
globalThis.performance={now:()=>count+=2};
function advance(){
  const [id,callback]=callbacks.entries().next().value;
  callbacks.delete(id);callback();
}
const jobs=pastureJobs(function*(){const id=++serial;yield;return id},v=>published.push(v));
jobs.start();advance();jobs.cancel();
assert.equal(callbacks.size,0);
jobs.start();advance();jobs.start();advance();advance();
assert.deepEqual(published,[3]);
jobs.start();advance();jobs.run();
assert.deepEqual(published,[3,5]);
assert.equal(callbacks.size,0);
