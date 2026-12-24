import assert from 'node:assert/strict';
import {openIsland} from '../firefly/island-save.js';
import {shapedRecord} from '../firefly/house-builder.js';
import {limitShrink,resolveStoreys,supported} from '../firefly/house-storeys.js';
import {village} from '../firefly/willow.js';
import {connectRooms} from '../firefly/room-links.js';
import {walkable} from '../firefly/room-layout.js';

const db=new Map();
let quota=false;
function page(){
  const target=new EventTarget();
  target.localStorage={
    getItem:k=>db.get(k)??null,
    setItem(k,v){if(quota)throw new DOMException('Full','QuotaExceededError');db.set(k,v);},
    removeItem:k=>db.delete(k)
  };
  return target;
}
const first=page(),second=page();
const a=openIsland('test',()=>[],first),b=openIsland('test',()=>[],second);
a.add('A');a.flush();
b.add('B');b.flush();
assert.equal(b.issue,'conflict');
assert.equal(b.dirty,true);
assert.deepEqual(JSON.parse(db.get('test')).entries,['A']);
quota=true;a.add('C');a.flush();
assert.equal(a.issue,'write');assert.ok(a.dirty);
quota=false;a.flush();
assert.ok(!a.dirty);assert.equal(a.issue,'');
assert.deepEqual(JSON.parse(db.get('test')).entries,['A','C']);
const task={id:1,p:.25,paused:true,sites:[{x:12,z:20}]};
a.bindOrder(()=>task);
first.dispatchEvent(new Event('pagehide'));
const demo=openIsland('willow',()=>[],page());
assert.equal(demo.order,null);
demo.add('D');demo.flush();
const resumed=openIsland('test',()=>[],page());
assert.deepEqual(resumed.order,task);
resumed.bindOrder(()=>null);
resumed.add('done');resumed.flush();
assert.equal(JSON.parse(db.get('test')).order,null);

for(const type of ['round','square']){
  const parent=shapedRecord({x:20,z:45,yaw:.75},{w:22,d:22,type,wall:18},12);
  const child=shapedRecord({x:0,z:0,yaw:0},{w:8,d:6,wall:14,type:'square',
    support:{u:.16,v:-.17,turn:.4,id:12}},13);
  const next={...parent.form,w:4,d:4};
  assert.ok(limitShrink(parent,next,[parent,child]));
  const [a,b]=resolveStoreys([shapedRecord(parent,next,12),child],{height:()=>0});
  assert.ok(supported(b,a));
  assert.ok(next.w<22&&next.w>8);
}

const records=village(false).filter(e=>e.houseSite).map(({houseSite:h,seed})=>
  shapedRecord({...h,baseWorld:h.form.support?17:0},h.form,seed));
const net=connectRooms({records,doors:[]});
for(const r of net.rooms.values()){
  assert.ok(r.items.length>0,r.title);
  assert.equal(r.spare.length,0,r.title);
  for(const l of r.links)assert.ok(walkable(r,r.items,l.landing.x,l.landing.z),r.title);
}
records[0].form.furniture=[];
assert.deepEqual(connectRooms({records,doors:[]}).rooms.get(records[0].houseId).items,[]);
console.log('Storage conflict, retry, job isolation, shrink limits and Willow furniture passed');
