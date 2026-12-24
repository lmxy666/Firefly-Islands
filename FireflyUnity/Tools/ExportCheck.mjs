// Offline integrity checks. No browser, editor or player save is required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url),'utf8'));
for(const world of ['willow','throne']){
  const d=load('Assets/StreamingAssets/'+world+'.json');
  assert.equal(d.world,world);
  assert.equal(d.dwarf,world==='throne');
  for(const k of ['y','edge','road','water']){
    assert.equal(d[k].length,d.nx*d.nz,k+' dimensions');
    assert.ok(d[k].every(Number.isFinite),k+' has nonnumeric samples');
  }
  for(let i=0;i<d.edge.length;i++){
    if(i<d.nx||i>=d.edge.length-d.nx||i%d.nx===0||i%d.nx===d.nx-1)
      assert.ok(d.edge[i]<0,'shore is cropped at grid edge');
    assert.ok(d.road[i]>=0&&d.road[i]<=1&&d.water[i]>=0,'surface field range');
    assert.ok(!d.water[i]||(!d.road[i]&&d.edge[i]>=0),'invalid water or path mask');
  }
  assert.equal(d.scenery.length%11,0);
  assert.equal(!!d.scenery.length,d.dwarf);
  assert.ok(d.scenery.every(Number.isFinite));
  const byId=new Map(d.houses.map(h=>[h.id,h]));
  assert.equal(byId.size,d.houses.length);
  for(const h of d.houses){
    assert.ok(h.wall>0&&h.w>0&&h.d>0&&h.roof>=0);
    if(h.support)assert.ok(byId.has(h.support)&&h.y>byId.get(h.support).y,'broken storey link');
    assert.ok(h.windows&&h.parts&&h.doors);
    for(const o of h.doors)assert.ok(o.width>0&&o.s>=0&&o.spring>0);
  }
  for(const b of d.bridges){
    const i=Math.round(((b.x+b.bx)*.5-d.x0)/d.step),j=Math.round(((b.z+b.bz)*.5-d.z0)/d.step);
    assert.ok(d.water[j*d.nx+i]>0,'bridge misses channel');
  }
  for(const key of ['houses','bridges','trees','bushes','flowers','rocks','fences','fires','residents']){
    for(const p of d[key])assert.ok([p.x,p.y,p.z].every(Number.isFinite),'invalid '+key);
  }
  assert.ok(Math.abs(d.viewWidth/d.viewHeight-16/9)<.0001);
  if(process.argv.includes('--bench')){
    const bench=load('Comparison/three-'+world+'-native.json');
    for(const phase of [bench.still,bench.orbit]){
      assert.equal(phase.sizes['2560x1440'],phase.frames);
      assert.equal(phase.samples.length,phase.frames);
      assert.ok(phase.elapsedMs>=10000);
      assert.ok(Math.abs(phase.viewHeight-d.viewHeight)<.01);
    }
  }
  console.log(world,d.nx+'x'+d.nz,d.houses.length+' buildings',d.trees.length+' trees',
    d.bridges.length+' bridges',d.residents.length+' people',d.scenery.length/11+' landmark triangles');
}
