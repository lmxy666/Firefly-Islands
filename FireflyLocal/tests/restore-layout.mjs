import assert from 'node:assert/strict';
import {openIsland} from '../firefly/island-save.js';
const name='cottage-island-yun-v1',slot=name+'-previous-layout',water=name+'-runoff-depth';
const data=new Map(),initial=()=>['original'];
let reject=null;
function load(){
  const w=new EventTarget();
  w.localStorage={
    getItem:k=>data.get(k)??null,
    setItem(k,v){
      if(reject===k){reject=null;throw new DOMException('storage full','QuotaExceededError')}
      data.set(k,v);
    },
    removeItem(k){data.delete(k)}
  };
  return [w,openIsland(name,initial,w)];
}
data.set('cottage-island-garden','untouched');
const a=load(),b=load();
const river=JSON.stringify({key:'1,234,31,5,96,51,1',water:[34,.9],drained:15});
a[0].addEventListener('cottage-water-save',()=>data.set(water,river));
a[1].add('porch');
await a[1].layout(false);
a[0].dispatchEvent(new Event('pagehide'));
assert(!data.has(name)&&!data.has(water));
assert.equal(JSON.parse(data.get(slot)).water,river);
const fresh=load()[1];
assert(fresh.hasLayout);
assert.deepEqual(fresh.entries(),initial());
await fresh.layout(true);
assert.equal(data.get(water),river);
assert(!data.has(slot));
const old=load()[1];
assert.deepEqual(old.entries(),['original','porch']);
assert.equal(await b[1].layout(false),false);
assert.equal(b[1].issue,'conflict');
reject=slot;
const before=new Map(data);
await assert.rejects(old.layout(false),{name:'QuotaExceededError'});
assert(!old.switching);
assert.deepEqual(data,before);
await old.layout(false);
const newer=load()[1];
newer.add('gate');newer.flush();
const mid=new Map(data);
reject=name;
await assert.rejects(newer.layout(true),{name:'QuotaExceededError'});
assert(!newer.switching);
assert.deepEqual(data,mid);
await newer.layout(true);
assert.equal(data.get(water),river);
assert.deepEqual(load()[1].entries(),['original','porch']);
await load()[1].layout(true);
assert.deepEqual(load()[1].entries(),['original','gate']);
assert(!data.has(water));
data.set(slot,'not json');
const invalid=load()[1];
await assert.rejects(invalid.layout(true));
assert(!invalid.switching);
assert.equal(data.get('cottage-island-garden'),'untouched');
assert.deepEqual(load()[1].entries(),['original','gate']);
console.log('Initial layout, undo, swaps, water, stale tab and quota recovery passed');
