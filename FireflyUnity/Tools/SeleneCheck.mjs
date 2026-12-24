// Run with node Tools/SeleneCheck.mjs. The ephemeral Chrome profile never
// loads the desktop installation's saves or the normal browser's profile.
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {visitIslands} from './ExportSession.mjs';
import {survey} from './WalkSurvey.mjs';
import {audit} from './RoomSurvey.mjs';
if(process.argv.length===2)process.argv.push('selene','grove','willowbrook','throne','local','yun','nocturne');

export async function routes(){
  const c=window.cottage,people=c.tools.villagers,m=people.navigation(),dx=people.spacing;
  const {spans}=await import('./selene.js'),{stations}=await import('./selene-map.js');
  const start=m.cell(Math.round(320/dx),Math.round(442/dx));
  if(!start)throw Error('Gate obstructed');
  const q=[start],seen=new Set(q);
  const offsets=[[0,-1],[1,0],[0,1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(let i=0;i<q.length;i++){
    const a=q[i];
    for(const [u,v] of offsets){
      const b=m.cell(a.i+u,a.j+v);
      if(!b||seen.has(b)||!m.connected(a,b))continue;
      seen.add(b);q.push(b);
    }
  }
  function reaches(x,z,d=4){
    const i=Math.round(x/dx),j=Math.round(z/dx);
    for(let a=i-3;a<=i+3;a++)for(let b=j-3;b<=j+3;b++){
      if(Math.hypot(x-a*dx,z-b*dx)<d&&seen.has(m.cell(a,b)))return true;
    }
    return false;
  }
  const loc=[...spans.flatMap(([x,z,u,v])=>[[x,z],[u,v],[(x+u)/2,(z+v)/2]]),
    ...stations.map(p=>[p.x,p.z]),...Array.from({length:33},(_,i)=>[320,110+i*10])];
  const doors=c.garden.beds.sheds.doors.flat().map(d=>[d.x+d.nx*(d.run+1),d.z+d.nz*(d.run+1)]);
  const missed=loc.filter(([x,z])=>!reaches(x,z)),closed=doors.filter(([x,z])=>!reaches(x,z,5.3));
  const blocked=[];
  let last=m.height(320,448);
  for(let z=448;z>=111;z-=.25){
    const y=m.height(320,z);
    if(!m.open(320,z)||!Number.isFinite(y)||Math.abs(y-last)>.89)blocked.push(z);
    last=y;
  }
  return {cells:q.length,doors:doors.length,targets:loc.length,missed,closed,blocked};
}

await visitIslands({width:1504,height:907},async(world,ev,call,errors)=>{
  await sleep(1200);
  const count=await ev(async()=>{
    const c=window.cottage,{islandSave}=await import('./island-save.js');
    document.querySelector('#open-atlas').click();
    const links=[...document.querySelectorAll('#island-atlas a.atlas-land')].map(a=>a.getAttribute('href'));
    document.querySelector('.atlas-close').click();
    return {key:islandSave.key,levels:c.tools.houses.records.length,giants:c.terrain.groveTrees?.length,
      spans:c.tools.bridges.records.size,residents:c.tools.villagers.residents.size,
      to:links,
      controls:document.querySelectorAll('#selene-tour .atlas button').length};
  });
  console.log(world,JSON.stringify(count));
  assert.equal(errors.length,0);
  assert.equal(count.to.length,6);
  if(world==='local')assert.equal(count.key,'cottage-island-garden');
  const sky=world==='yun',gothic=world==='nocturne';
  if(['selene','willowbrook','throne','yun','nocturne'].includes(world)){
    const roads=await ev(survey),rooms=await ev(audit);
    console.log('Navigation',roads.doors,roads.bridge.length,rooms.counts);
    assert.deepEqual(roads.closed,[]);
    assert.deepEqual(roads.blocked,[]);
    assert.deepEqual(roads.bridge.filter(b=>b.buried>.3||b.closed),[]);
    assert.deepEqual(rooms.failed,[]);
    assert.deepEqual(roads.errors,[]);
    // The lower mill bridge used to dam the stream after the initial
    // navigation check had passed. Advance only the real fluid solver.
    if(world==='willowbrook'||world==='throne'){
      await ev(()=>{const w=cottage.terrain.runoff;for(let j=0;j<1800;j++)w.step(1/6);});
      await sleep(780);
      const steady=await ev(survey);
      assert.deepEqual(steady.closed,[]);
      assert.deepEqual(steady.blocked,[]);
      assert.deepEqual(steady.bridge.filter(b=>b.closed||b.buried>.3),[]);
      if(world==='willowbrook'){
        const flow=await ev(()=>{
          const c=cottage,t=c.terrain,r=c.garden.beds.sheds.walkBatch();
          const i=r.shown.findIndex(h=>h.x===111&&h.z===143);
          return {wet:t.runoff.flowAt(126,143)?.z,spin:r.models[i].quads.find(q=>q.drive)?.drive.speed,
            lane:[134,139,144,152].map(z=>t.runoff.depthAt(138,z))};
        });
        assert(flow.wet>.1&&Math.abs(flow.spin)>.02&&flow.lane.every(y=>y<.55),JSON.stringify(flow));
      }
      console.log(world,'five minutes of flow, dry approaches and bridges passed.');
    }
  }
  if(world!=='selene'&&!sky&&!gothic){
    assert(count.to.includes('?world=selene'));
    assert.equal(count.controls,0);
    assert.notEqual(count.key,'cottage-island-selene-v1');
    return;
  }
  if(sky){
    assert.equal(count.key,'cottage-island-yun-v2');
    assert.deepEqual([count.levels,count.spans,count.residents,count.controls],[88,13,41,9]);
  }else if(gothic){
    assert.equal(count.key,'cottage-island-nocturne-v1');
    assert.deepEqual([count.levels,count.spans,count.residents,count.controls],[84,15,40,8]);
    assert(await ev(()=>cottage.nocturne.phase.active));
  }else{
    assert.equal(count.key,'cottage-island-selene-v1');
    for(const name of ['willowbrook','yun','throne'])assert(count.to.includes('?world='+name));
    assert.deepEqual([count.levels,count.giants,count.spans,count.residents,count.controls],[81,4,12,32,10]);
    const paths=await ev(routes);
    console.log('Connected',JSON.stringify(paths));
    assert.equal(paths.missed.length+paths.closed.length+paths.blocked.length,0);
    assert(paths.doors>=90);
  }
  const click=async(selector,text)=>{
    const locate=(sel,label)=>{
      const e=[...document.querySelectorAll(sel)].find(e=>e.getClientRects().length&&(!label||e.textContent.trim()===label||e.ariaLabel===label));
      if(!e)return;
      e.scrollIntoView({block:'nearest'});
      const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      return e.contains(document.elementFromPoint(x,y))?{x,y}:null;
    };
    let point;
    for(let i=0;i<9&&!point;i++){
      point=await ev(locate,selector,text);
      if(!point)await sleep(115);
    }
    if(!point)assert.fail((text||selector)+' / '+await ev(()=>document.querySelector('#dock .slip.open')?.innerText));
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',...point,button:'none',buttons:0});
    await sleep(80);
    point=await ev(locate,selector,text)||point;
    await call('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',buttons:1,clickCount:1});
    await sleep(66);
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',buttons:0,clickCount:1});
    await sleep(325);
  };
  if(sky||gothic){
    await click('#shed');
    await click('#dock .slip.open button','装饰');
    for(const [category,item] of gothic?[['外墙','夜晷'],['塔楼','暮钟楼'],['庭院','尖顶亭'],['楼层','地下墓穴'],['水岸','石栈桥'],['连廊','高架廊']]:[['外墙','时辰盘'],['塔楼','钟阁'],['庭院','飞檐亭'],['楼层','藏书阁'],['水岸','水榭'],['连廊','云廊']]){
      await click('.part-tabs button',category);
      await click('.part-options .parts:not(.part-tabs) button',item);
    }
    await click('#shed');
  }else{
    for(const [sel,labels] of [['#shed',['圆塔','方楼','调形','外观','内饰','装饰']],['#tree',['远古灵树','银杉']],['#bridge',['树根桥','悬索桥','白石桥']]]){
      await click(sel);
      for(const label of labels)await click('#dock .slip.open button',label);
    }
    await click('#bridge');
  }
  for(let index=1;index<=count.controls;index++){
    await click('#selene-tour summary');
    await click('.atlas button:nth-of-type('+index+')');
    await sleep(810);await click('#selene-walk');
    const ok=await ev(()=>{
      const walk=window.cottage.tools.villagers.walk;
      const ok=!!walk.camera&&walk.camera.position.toArray().every(Number.isFinite);
      walk.exit();return ok;
    });
    assert(ok,'Walk to landmark '+index);
  }
  const persisted=await ev(async()=>{
    const {islandSave}=await import('./island-save.js'),key=islandSave.key;
    islandSave.mark();islandSave.flush();
    const copy=JSON.parse(localStorage.getItem(key));
    return copy.entries.length===islandSave.entries().length&&!islandSave.issue;
  });
  assert(persisted);
  assert.equal(errors.length,0);
  console.log(count.controls,'viewpoints, ground tours and city save passed.');
});
