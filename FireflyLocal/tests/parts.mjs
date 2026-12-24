import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {buildHouse,houseGeometry,shapedRecord,createHousePicker} from '../firefly/house-builder.js';
import {windowAt,windowEdit} from '../firefly/house-windows.js';
import {planPart,changeParts,partsFor} from '../firefly/facade-parts.js';

const terrain={height:()=>0,trail:{at:()=>40},blocks:{elevation:{at:()=>3}}};
const time={x:.88,y:735},picker=createHousePicker(T,terrain,time);
const square={type:'square',w:22,d:11,wall:24,roof:14,crown:.32,
  windows:[{id:1,side:0,u:.48,h:.54,surface:'wall'}]};
const tower={type:'round',w:10,d:10,wall:23,roof:14,crown:.05};
let r,m;
function build(form,yaw=.53){
  r=shapedRecord({x:19,z:22,yaw,baseWorld:3},form,10);
  m=buildHouse(r,terrain);
  picker.set([r],[m],[r]);
}
function cast(i,s,y){
  const side=m.panels[i].side;
  const [x,z]=side.at(s),[u,v]=side.normal(s);
  const turn=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),r.yaw);
  const n=turn(u,0,v),p=turn(x,y,z).add(new T.Vector3(r.x,r.baseWorld,r.z));
  const hit=picker.hit(new T.Ray(p.addScaledVector(n,22),n.negate()));
  assert.ok(hit);
  return hit;
}
function place(kind,hit,size=1){
  const plan=planPart(hit,{kind,size},[r]);
  assert.ok(plan.mount,plan.hint);
  const old=r.form,before=partsFor(old).length;
  build(changeParts(old,plan));
  assert.equal(partsFor(old).length,before);
  assert.equal(m.mounts.length,before+1);
}
build(square);
place('clock',cast(0,8,14));
place('mill',cast(0,36,14));
for(const kind of ['balcony','awning']){
  const pane=cast(0,21.12,13);
  assert.equal(pane.windowId,1);
  place(kind,pane);
  assert.ok(Math.abs(m.mounts.at(-1).s-21.12)<1e-6);
}
assert.equal(planPart(cast(0,8,14),{kind:'remove'},[r]).remove,1);
assert.equal(planPart(cast(0,8,14),{kind:'mill'},[r]).mount,undefined);
const a=time.x+.31;
assert.equal(cast(0,36+6*Math.sin(a),14+6*Math.cos(a)).partId,2);
assert.equal(windowAt(cast(0,12,14)),null);
const detached=windowEdit(cast(0,21.12,13));
assert.ok(detached.parts.every(p=>p.window==null));
assert.equal(r.form.parts.filter(p=>p.window===1).length,2);
const g=houseGeometry(T,[m],[r]);
assert.ok(g.attributes.position.array.every(Number.isFinite));
for(const tag of [-3,-6,-7,-8])assert.ok(g.attributes.aFacade.array.includes(tag));
g.dispose();
for(const i of [1,2,3])place('clock',cast(i,m.panels[i].side.length/2,12),0);
build({...JSON.parse(JSON.stringify(r.form)),w:27,wall:27},-1.6);
assert.equal(m.mounts.length,7);
assert.equal(cast(0,8*27/22,14*27/24).partId,1);
build(tower);
place('clock',cast(0,0,13));
assert.ok(m.mounts[0].s<.2);
assert.match(planPart(cast(0,-4,13),{kind:'clock',size:1},[r]).hint,/重叠/);
place('balcony',cast(0,16,9));
place('awning',cast(0,16,17));
place('mill',cast(0,40,14));
const remove=planPart(cast(0,0,13),{kind:'remove'},[r]);
build(changeParts(r.form,remove));
assert.equal(m.mounts.length,3);
assert.equal(cast(0,0,13).partId,undefined);
build({...tower,windows:[{id:1,surface:'wall',side:0,h:.5,u:.975}]});
assert.match(planPart(cast(0,2.5,12),{kind:'clock',size:1},[r]).hint,/窗户/);
terrain.trail.at=(x,z)=>Math.abs(x-19)<3&&z>32?0:40;
build({...square,windows:[]},0);
const door=cast(0,22,6);
assert.equal(m.doors.length,1);
assert.match(planPart(door,{kind:'clock',size:1},[r]).hint,/门/);
const shade=planPart(door,{kind:'awning',size:1},[r]);
assert.ok(shade.mount,shade.hint);
assert.ok(shade.mount.y>m.doors[0].spring+m.doors[0].width);
terrain.trail.at=()=>40;
for(const landmark of ['clock','mill']){
  build({...tower,landmark});
  assert.equal(m.mounts[0].item.kind,landmark);
  const hit=cast(0,0,m.mounts[0].y);
  build(changeParts(r.form,planPart(hit,{kind:'remove'},[r])));
  assert.equal(m.mounts.length,0);
}
console.log('Facade parts passed: square, tower, glass snapping, rotation, sail picking, removal, legacy landmarks.');
