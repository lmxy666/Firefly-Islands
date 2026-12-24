import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {skyIslands} from '../firefly/sky-islands.js';
import {skyFlocks} from '../firefly/sky-flocks.js';
import {cloudPass} from '../firefly/cloud-volume.js';
import {picture} from '../firefly/picture-options.js';

const light={uniforms:{uTime:{value:0},uPass:{value:0}}};
let target,pass;
const passes=[];
const renderer={setRenderTarget(t){target=t},render(quad){pass=quad.material.uniforms;passes.push([target.texture,pass.convection])}};
const clouds=cloudPass(T,renderer,light);
const {weather,cloudField}=clouds.shared;
const tile=cloudField.value;
assert.equal(tile.wrapS,T.RepeatWrapping);
assert.equal(tile.wrapT,T.RepeatWrapping);
assert.equal(tile.wrapR,T.RepeatWrapping);
assert(tile.isData3DTexture);
const {width,height,depth:slices,data}=tile.image;
assert.equal(data.length,4*width*height*slices);
assert(slices>=32);
for(let i=0;i<4;i++){
  let min=255,max=0;
  for(let j=i;j<data.length;j+=4){min=Math.min(min,data[j]);max=Math.max(max,data[j]);}
  assert(max-min>160);
}
assert.notDeepEqual(data.slice(0,4*width*height),data.slice(4*width*height,8*width*height));
// Check occupied volume, not just the nominal limits of the march.
const {banks,bankBounds}=clouds.shared;
assert(banks.value.isData3DTexture);
assert.equal(banks.value.wrapR,T.ClampToEdgeWrapping);
assert.equal(banks.value.wrapS,T.RepeatWrapping);
const layout=banks.value.image;
const plane=layout.width*layout.height;
let low=false,high=false,small=false,large=false;
const [,minY,maxY]=bankBounds.value.toArray();
for(let k=0;k<layout.depth;k++){
  const altitude=minY+(k+.5)*(maxY-minY)/layout.depth;
  const slice=layout.data.subarray(k*plane,(k+1)*plane);
  const filled=slice.reduce((n,v)=>n+Number(v>100),0);
  assert(filled<plane*.22,'Open sky between cloud groups');
  if(filled>100&&altitude< -60)low=true;
  if(filled>100&&altitude>160)high=true;
  if(filled>0&&filled<300)small=true;
  if(filled>1000)large=true;
}
assert(low&&high&&small&&large);
const scene={width:1920,height:1080},depth={};
assert.equal(clouds.render(scene,null,new T.PerspectiveCamera(),picture('medium')),null);
clouds.render(scene,depth,new T.PerspectiveCamera(),picture('low'));
assert.equal(pass.shafts.value,false);
assert.equal(pass.overhead.value,false);
const smaller=target.width;
clouds.render(scene,depth,new T.OrthographicCamera(),picture('medium'));
assert.equal(pass.shafts.value,true);
assert.equal(pass.overhead.value,true);
assert(target.width>=800&&target.width>smaller&&target.width<scene.width);
clouds.render(scene,depth,new T.PerspectiveCamera(),picture('high',0,{shafts:false}));
assert.equal(pass.shafts.value,false);
assert.equal(pass.weather,weather);
assert.equal(passes.length,6);
assert.equal(passes[0][0],pass.cloudShadow.value);
assert.equal(passes[0][1],pass.convection);
clouds.shared.solar.value.y=-1;
clouds.render(scene,depth,new T.PerspectiveCamera(),picture('medium'));
assert.equal(passes.length,7,'Skip the solar shadow pass at night');
const box={x0:0,x1:300,z0:0,z1:300};
for(const dwarf of [false,true]){
  weather.value.set(0,0,0,1);
  const isles=skyIslands(T,box,light,dwarf);
  assert.equal(isles.material.uniforms.iron.value,dwarf);
  const {position,anchor,tint,kind}=isles.geometry.attributes;
  for(const attr of [anchor,tint,kind,position]){
    assert.equal(attr.count,position.count);
    assert(attr.array.every(Number.isFinite));
  }
  assert(position.count>0);
  for(let i=0;i<position.count;i++)assert(Math.hypot(position.getX(i)-150,position.getZ(i)-150)>300);
  const flock=skyFlocks(T,{terrain:{box},garden:{beds:{sheds:{records:[]}}},light},dwarf);
  flock.update(.04);
  const geo=flock.mesh.geometry,points=geo.attributes.position;
  assert(geo.drawRange.count>0&&geo.drawRange.count<=points.count);
  const before=points.array.slice(0,9);
  flock.update(.04);
  assert(points.array.every(Number.isFinite));
  assert.notDeepEqual(points.array.slice(0,9),before);
  weather.value.w=0;
  flock.update(.04);
  assert(!flock.mesh.visible);
  weather.value.w=1;
  flock.update(.04);
  assert(flock.mesh.visible);
}
console.log('Sky checks passed');

