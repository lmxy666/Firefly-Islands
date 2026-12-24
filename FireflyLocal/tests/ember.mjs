import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene} from '../firefly/ember/three.js';
import {landscape,channel,floor} from '../firefly/ember/land.js';
import {plan,blocked,woods} from '../firefly/ember/city.js';
import {defs} from '../firefly/ember/kit.js';

const land=landscape(new Scene());
const sites=plan.concat(woods(land));
assert.deepEqual(sites,plan.concat(woods(land)));
assert.equal(new Set(sites.map(p=>p.id)).size,sites.length);
const nodes=new Map();
for(const name of ['Embergate','Keep']){
  const b=readFileSync(new URL('../firefly/ember/'+name+'.glb',import.meta.url));
  assert.equal(b.readUInt32LE(8),b.length);
  const gltf=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  for(const node of gltf.nodes)nodes.set(node.name,node);
}
for(const n of [...Object.keys(defs),'Smith','Miner','Mason','Boot']){
  if(n==='Ore'||n==='Pine')continue;
  assert(nodes.has(n),n);
}
assert(nodes.get('Left').translation[0]<0&&nodes.get('Right').translation[0]>0);
function route(x,z,u,v){
  const steps=Math.ceil(Math.hypot(u-x,v-z)*12);
  let y=floor(x,z);
  for(let i=0;i<=steps;i++){
    const a=x+(u-x)*i/steps,b=z+(v-z)*i/steps;
    assert(!blocked(land,sites,a,b),'obstruction at '+a+', '+b);
    assert(Math.abs(floor(a,b)-y)<.35,'ledge at '+a+', '+b);
    y=floor(a,b);
  }
}
route(0,6.1,0,-10.87);
route(10.58,6.64,10.58,-3);
route(6,9.25,18,9.25);
assert(blocked(land,sites,channel(6),6));
assert(blocked(land,sites,48,0));
assert(!blocked(land,sites,-28,2));
console.log('Ember: model kit, layout, stair, gate, bridge and foundry OK');
