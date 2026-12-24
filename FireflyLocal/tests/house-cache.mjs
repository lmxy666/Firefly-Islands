import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {houseCache,houseSurfaces} from '../firefly/house-cache.js';
import {shapedRecord,houseGeometry,buildHouse} from '../firefly/house-builder.js';
import {joinModels} from '../firefly/house-joins.js';
import {openingPatches} from '../firefly/walk-openings.js';
import {resolveStoreys} from '../firefly/house-storeys.js';
const create=(id,x,z,f={})=>shapedRecord({x,z,yaw:0},{w:11,d:11,wall:16,roof:7,crown:.36,type:'square',...f},id);
let road=false,lift=0;
const land={height:()=>0,blocks:{elevation:{at:x=>x>70?lift:0}},
  trail:{at:(x,z)=>road&&Math.abs(x)<3&&z>=11?-2:18}};
const raw=[create(1,0,0),create(2,0,-34),create(3,91,22,{roof:0}),create(4,91,22,{w:7,d:7,support:{id:3,u:0,v:0,turn:0}})];
const prepare=houseCache(land);
const root=new T.Group(),buffers=houseSurfaces(T,root,m=>m);
let models=[],surfaces=[],shown=[];
function verify(unchanged=false){
  shown=resolveStoreys(raw,land);
  const current=prepare(shown,raw);
  if(unchanged){assert.equal(current,null);return;}
  assert(current);models=current;
  const reference=joinModels(shown,shown.map(r=>buildHouse(r,land,shown.filter(n=>n!==r&&Math.hypot(n.x-r.x,n.z-r.z)<n.foot+r.foot+3))));
  const homes=shown.map(r=>r.form.support?.id??r.houseId);
  surfaces=buffers.sync(models,shown,homes);
  assert.equal(root.children.length,raw.length);
  for(const [i,model] of models.entries()){
    const g=surfaces[i].geometry;
    const other=houseGeometry(T,[reference[i]],[shown[i]],[homes[i]],i);
    assert.deepEqual(model.doors,reference[i].doors);
    assert.deepEqual(g.index.array,other.index.array);
    for(const key of Object.keys(other.attributes))assert.deepEqual(g.attributes[key].array,other.attributes[key].array,key);
    other.dispose();
  }
}
verify();
assert(models[0].quads.some(f=>f.gallery));
const third=surfaces[2],origin=surfaces[0];
verify(true);
road=true;verify();
assert.notEqual(origin,surfaces[0]);assert.equal(third,surfaces[2]);
assert(models[0].doors.length);
const patch=openingPatches(T,{models,shown,homes:[1,2,3,3],surfaces})(2,[[[1,0,0,.1]]]);
const original=surfaces[1].geometry.index.array.slice();
patch.show(true);
assert.notDeepEqual(original,surfaces[1].geometry.index.array);
patch.dispose();
assert.deepEqual(original,surfaces[1].geometry.index.array);
raw.push(create(5,0,-17,{w:4,d:4}));verify();
assert(!models[0].quads.some(f=>f.gallery));
raw.pop();verify();
lift=7;verify();
raw[0]=create(1,4,-20,{type:'round'});verify();
const retained=surfaces[2];
raw.shift();verify();
assert.equal(retained,surfaces[1]);
raw.length=0;verify();verify(true);
console.log('Incremental mesh data equals a clean rebuild after paths, galleries, cuts, terrain, storeys and removals.');
