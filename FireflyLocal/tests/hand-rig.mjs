import assert from 'node:assert/strict';
import * as THREE from '../firefly/ember/three.js';
import {emberModels} from '../firefly/ember-models.js';

for(const dwarf of [false,true]){
  const model=emberModels({THREE,scene:new THREE.Scene(),light:{uniforms:{}}},dwarf);
  const {hand,pose,grip}=model;
  pose(0,0,0);
  const rest=grip.clone();
  const meshes=[];
  for(const branch of [hand,model.lighter])branch.traverse(o=>{
    if(o.isMesh)meshes.push(o.geometry);
  });
  // Exercise both extreme poses and the blend through the release frame.
  for(let i=0;i<=40;i++){
    const t=i/40;
    pose(t,0,0);
    if(i===40)assert.ok(grip.y<rest.y-.12&&grip.z<rest.z-.12,'fingers bend around the filter');
    model.strikeThumb(t);
    for(const geo of meshes){
      for(const a of [geo.attributes.position,geo.attributes.normal])assert.ok(a.array.every(Number.isFinite));
    }
    pose(1-t,t,0);
    assert.ok(Number.isFinite(grip.length()));
  }
  pose(0,0,1);
  pose(0,0,0);
  assert.ok(rest.distanceTo(grip)<1e-6,'hand returns to the same contact point');
  const after=[];
  for(const branch of [hand,model.lighter])branch.traverse(o=>{if(o.isMesh)after.push(o.geometry)});
  assert.ok(after.length===meshes.length&&meshes.every((g,i)=>after[i]===g),'reuse joint geometry');
}
