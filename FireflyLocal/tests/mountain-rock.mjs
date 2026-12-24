import assert from 'node:assert/strict';
import * as T from '../firefly/vendor/firefly-three.js';
import {outcrop} from '../firefly/mountain-rock.js';
const terrain={height:(x,z)=>x*.04-z*.11};
const heights={};
for(const kind of ['slab','ridge','spire','basalt','snow']){
  const build=()=>outcrop(T,null,terrain,20,10,30,912,null,kind);
  const mesh=build(),rock=mesh.userData.rocks[0],geo=mesh.geometry;
  assert.deepEqual(geo.attributes.position.array,build().geometry.attributes.position.array);
  geo.computeBoundingBox();
  heights[kind]=geo.boundingBox.max.y;
  assert(rock.reach>18&&rock.reach<39);
  assert.equal(rock.range[1],geo.index.count);
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite));
  for(let i=0;i<geo.attributes.position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(geo.attributes.position,i);
    assert(p.distanceTo(rock)<=rock.rayReach+.0001);
  }
}
assert(heights.spire>heights.slab*3);
assert(heights.snow>60);
assert(heights.ridge>30);
globalThis.location=new URL('http://localhost/?world=throne&edition=classic');
const {village,willowKey}=await import('../firefly/willow.js');
assert.equal(willowKey,'cottage-island-iron-throne-v1');
assert.equal(village().filter(e=>e.tool==='tree').length,29);
console.log('Dwarven outcrops, large-rock picking bounds and prior island passed');
