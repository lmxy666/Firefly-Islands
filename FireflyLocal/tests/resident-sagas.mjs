import {strict as assert} from 'node:assert';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {setting,identity} from '../firefly/resident-memory.js';
import {exchange,familiar,connections} from '../firefly/resident-sagas.js';

const counts={willowbrook:24,throne:18,selene:32,yun:41,nocturne:40};
let total=0,bonds=0,clubs=0;
for(const [key,count] of Object.entries(counts)){
  // The world selection is cached on import. Run each full plan in a fresh module graph.
  const run=spawnSync(process.execPath,['--input-type=module','-e',`
    globalThis.location={search:'?world=${key}'};globalThis.addEventListener=()=>{};
    const {village}=await import('./willow.js');
    console.log(JSON.stringify(village().filter(e=>e.resident).map(e=>e.resident.id)));
  `],{cwd:fileURLToPath(new URL('../firefly/',import.meta.url)),encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);
  const ids=JSON.parse(run.stdout),people=new Set(ids);
  const place=setting(key),town=place.town;
  assert.deepEqual([...town.cast.keys()],ids);
  assert.equal(people.size,count);total+=count;
  assert.equal(new Set(ids.map(id=>identity(place,{id}).name)).size,count);
  assert.equal(place.seed,town.story);
  assert.ok(town.story.length>150&&town.story.length<=1100);
  clubs+=town.groups.length;
  const reached=new Set([ids[0]]);
  for(const id of reached)for(const l of connections(town,id,people))reached.add(l.id);
  assert.equal(reached.size,count,key+' disconnected communities');
  for(const id of ids){
    const p=town.cast.get(id);
    assert.ok(p.name&&p.role&&p.traits&&p.teams.length&&p.bonds.size);
    assert.deepEqual(identity(place,{id},{name:'自定义'}),{name:'自定义',role:p.role,traits:p.traits});
    const links=connections(town,id,people);
    assert.ok(links.length>=2);
    for(const {id:k,label} of links){
      assert.ok(label&&familiar(town,k,id)===familiar(town,id,k)&&id!==k);
      assert.ok(!connections(town,id,new Set([...people].filter(m=>m!==k))).some(c=>c.id===k));
    }
    for(const [k,b] of p.bonds){
      assert.equal(familiar(town,id,k),2);bonds++;
      assert.equal(town.cast.get(k).bonds.get(id).lines,b.lines);
      assert.deepEqual(exchange(town,k,id,'chat',0,true),b.lines);
      assert.notDeepEqual(exchange(town,id,k,'chat',0,false),b.lines);
      assert.equal(exchange(town,id,k,'gift',0,true)[0][0],id);
    }
    for(const k of ids)if(k!==id){
      const lines=exchange(town,id,k,'chat',0,true);
      assert.deepEqual(new Set(lines.map(l=>l[0])),new Set([k,id]));
      assert.ok(lines.every(l=>typeof l[1]==='string'&&l[1].length>2));
    }
  }
}
assert.equal(setting('garden').town,null);
console.log('Verified',total,'residents,',bonds/2,'close bonds,',clubs,'circles');
