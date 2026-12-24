import assert from 'node:assert/strict';
globalThis.location={search:'?world=selene'};
globalThis.addEventListener=()=>{};
const {Y:T}=await import('../firefly/assets/chunk-42KUTVXZ.js');
const {capitalGround}=await import('../firefly/selene-ground.js');
const {createBridges}=await import('../firefly/bridges.js');
let active=false;
const land={
  box:{x0:-36,x1:42,z0:-27,z1:32},
  edge:(x,z)=>28-Math.hypot(x,z),
  height:(x,z)=>Math.sin(x*.14)*Math.cos(z*.21),
  normal:()=>[0,1,0],
  trail:{at:(x,z)=>Math.abs(z+9)-2},
  water:{at:(x,z)=>active?Math.hypot(x-2.5,z-6.8)-6:20},
  blocks:{surfaceHeight:()=>0}
};
const fresh=()=>capitalGround(T,null,land,2,4,4,8,{wet:8,paved:8});
const {mesh,refresh}=fresh(),initial=mesh.geometry;
const original=initial.index.array;
assert(initial.attributes.position.count<original.length/2);
assert(original.every(i=>i<initial.attributes.position.count));
function checkGeometry(){
  const expected=fresh().mesh.geometry;
  assert.deepEqual(mesh.geometry.index.array,expected.index.array);
  for(const k of ['position','normal']){
    const data=mesh.geometry.attributes[k].array;
    assert(data.every(Number.isFinite));
    assert.deepEqual(data,expected.attributes[k].array);
  }
  expected.dispose();
}
for(const edit of [true,false]){
  active=edit;refresh({wet:[-4,.2,9,13.2]});checkGeometry();
}
assert.deepEqual(mesh.geometry.index.array,original);
const scene=new T.Scene();
const bridges=createBridges(T,land,scene,new T.MeshBasicMaterial(),{},x=>x);
const log={give(bank,items){bank.give(items);},take(bank,test){bank.take(test);}};
bridges.restoreBatch(true);
for(const x of [-18,18]){
  bridges.place(log,{a:{x,z:-25},b:{x,z:25},style:'moon',royal:true});
  assert(bridges.sample(x,0)&&!bridges.sample(x,0).rail);
  assert(bridges.sample(x+10,0).rail);
}
const railings=scene.children[0];
assert(!railings.visible);
bridges.restoreBatch(false);
assert(railings.visible&&railings.geometry.attributes.position.array.every(Number.isFinite));
const both=railings.geometry.attributes.position.count;
bridges.erase(log,18,0);
assert(!bridges.sample(18,0));
assert(railings.geometry.attributes.position.count<both);
assert(railings.geometry.attributes.position.count>0);
console.log('Indexed terrain, partial lake edits and combined bridge replay passed.');
