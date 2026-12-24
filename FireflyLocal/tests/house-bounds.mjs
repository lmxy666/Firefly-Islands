import assert from 'node:assert/strict';
globalThis.location={search:'?world=throne'};
globalThis.addEventListener=()=>{};
const {shapedRecord,buildHouse,houseGeometry}=await import('../firefly/house-builder.js');
const {resolveStoreys}=await import('../firefly/house-storeys.js');
const {clipHouse}=await import('../firefly/house-joins.js');
const {Y:T}=await import('../firefly/assets/chunk-42KUTVXZ.js');
const site=(i,x,z,yaw,w,d,type,roof,extra={})=>shapedRecord({x,z,yaw},{w,d,type,roof,wall:12.7,crown:.44,...extra},i);
const terrain={height:(x,z)=>1+x*.069+z*.042,blocks:{elevation:{at:x=>x>5?2:0}},trail:{at:()=>13}};
const raw=[
 site(1,1,0,0,11,10,'square',11),
 site(2,-12,-1,.32,7,7,'round',16),
 site(3,12,8,-.19,9,8,'square',0),
 site(4,16,13,-.19,9,8,'square',0),
 site(5,0,0,.37,8,7,'square',8,{support:{id:1,u:.04,v:0,turn:.37}})
];
const shown=resolveStoreys(raw,terrain);
const initial=shown.map(r=>buildHouse(r,terrain,shown.filter(h=>h!==r)));
const reference=initial.map(m=>({...m,solids:m.solids.map(s=>s.slice()),quads:m.quads.slice()}));
let faces=0;
for(let i=0;i<initial.length;i++){
 for(const models of [initial,reference])for(const step of clipHouse(shown,models,i)){}
 const make=ms=>houseGeometry(T,[ms[i]],[shown[i]],[i],i);
 const a=make(initial),b=make(reference);
 faces+=initial[i].quads.length;
 assert.equal(a.index.count,b.index.count);
 for(const [key,buffer] of Object.entries(a.attributes))assert.deepEqual(buffer.array,b.attributes[key].array,key);
 a.dispose();b.dispose();
}
console.log(faces,'faces equal full clipping with roof cuts, raised floors, round and rotated dwarf buildings');
