// node Tools/NightfallCheck.mjs [yun] [nocturne]
// Real renderer in an ephemeral profile. No interaction with player saves.
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {visitIslands} from './ExportSession.mjs';
import {survey} from './WalkSurvey.mjs';
import {audit} from './RoomSurvey.mjs';
if(process.argv.length===2)process.argv.push('yun','nocturne');

async function tileLifetime(){
  const {roomModels}=await import('./room-model.js');
  const m=roomModels(cottage.THREE),net=cottage.tools.villagers.life.refresh();
  const r=net.rooms.values().next().value;
  const a=m.build(r,true),b=m.build(r,true);
  let releases=0;
  a.tex.addEventListener('dispose',()=>releases++);
  const same=a.tex===b.tex,swatch=a.tex.image;
  a.dispose();a.dispose();
  const retained=releases===0;
  b.dispose();
  const last=releases===1;
  const other=m.build(r,true);
  const fresh=other.tex!==a.tex&&other.tex.image===swatch;
  other.dispose();
  m.dispose();
  return {same,retained,last,fresh,once:releases===1};
}

async function matchingInteriors(){
  const W=cottage.tools.houses.walkBatch(),failures=[];
  let faces=0;
  for(const [i,h] of W.shown.entries()){
    const s=Math.sin(h.yaw),c=Math.cos(h.yaw),{type,w,d,wall}=h.form;
    faces+=W.models[i].quads.length;
    for(const [j,model] of W.models.entries()){
      const b=W.shown[j];
      if(Math.hypot(h.x-b.x,h.z-b.z)>h.foot+b.foot+42||
         h.baseWorld>b.baseWorld+b.form.wall+b.form.roof+18||b.baseWorld>h.baseWorld+wall+18)continue;
      for(const f of model.quads){
        const p=f.points;
        let x=0,y=0,z=0;
        for(let n=0;n<5;n++){
          if(n<4){x+=p[n][0];y+=p[n][1];z+=p[n][2];}
          const height=(n<4?p[n][1]:y/4)+model.lift-h.baseWorld;
          if(height<.32||height>wall-.42)continue;
          const a=(n<4?p[n][0]:x/4)-h.x,b=(n<4?p[n][2]:z/4)-h.z;
          const u=c*a-s*b,v=c*b+s*a;
          const depth=type==='round'?w-Math.hypot(u,v):Math.min(w-Math.abs(u),d-Math.abs(v));
          if(depth>.65&&failures.length<8)failures.push({i,j,depth,height,kind:f.kind});
        }
      }
    }
  }
  return {buildings:W.shown.length,faces,failures};
}

function cliffRoutes(){
  const c=cottage,m=c.tools.villagers.navigation(),paths=c.terrain.highWalk.paths;
  return paths.map(path=>{
    let maxStep=0,error=0,closed=0,last;
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.18);
      for(let k=0;k<=n;k++){
        const t=k/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=m.height(x,z);
        if(!m.open(x,z))closed++;
        maxStep=Math.max(maxStep,Math.abs(y-(last??y)));
        error=Math.max(error,Math.abs(y-a.y-(b.y-a.y)*t));last=y;
      }
    }
    return {closed,maxStep,error};
  });
}

async function moonCrossings(){
  const {walkStep}=await import('./walk-view.js');
  const c=cottage,v=c.tools.villagers,m=v.navigation(),paths=[];
  for(const site of c.nocturne.phase.sites)for(const s of site.sides){
    const p={x:s.x,z:s.z,y:m.height(s.x,s.z)};
    let closed=0,jump=0;
    for(let t=.18;t<=s.l;t+=.18){
      const y=p.y;
      walkStep(p,s.dx*.18,s.dz*.18,m,null,[]);
      jump=Math.max(jump,Math.abs(p.y-y));
      if(!m.open(p.x,p.z))closed++;
    }
    paths.push({name:site.name,closed,jump,miss:Math.hypot(p.x-site.cx,p.z-site.cz)});
  }
  return paths;
}

function advance(minute,frames){
  const c=cottage,v=c.tools.villagers,input=document.querySelector('#climate-hour');
  input.value=minute;input.dispatchEvent(new Event('input',{bubbles:true}));
  c.climate.update();
  const outings=new Set();
  for(let i=0;i<frames;i++){
    c.nocturne.tick(.082);v.step(.082,minute<360||minute>=1080);
    for(const p of v.residents){
      if(!p.moonDuty||p.moonDuty.stage!==2||!['vigil','read','pray'].includes(p.action))continue;
      const inside=c.nocturne.phase.sample(p.x,p.z)?.covered;
      if(inside)outings.add(p.action);
    }
  }
  const sleeping=[...v.residents].filter(p=>p.trip?.indoor?.action==='sleep').length;
  const beds=[...v.life.refresh().rooms.values()].flatMap(r=>r.items).filter(i=>i.kind==='bed').length;
  const {amount,held,open,sites}=c.nocturne.report();
  return {outings:[...outings],beds,total:v.residents.size,sleeping,amount,held,open,visible:sites.filter(s=>s.hall&&s.bridges.every(Boolean)).length};
}
await visitIslands({width:1366,height:768},async (world,ev,call,errors)=>{
  assert(['yun','nocturne'].includes(world));
  await sleep(544);
  const night=world==='nocturne';
  const structure=await ev(matchingInteriors);
  assert.equal(structure.buildings,night?84:88);
  assert.deepEqual(structure.failures,[]);
  const tiles=await ev(tileLifetime);
  assert.deepEqual(tiles,{same:true,retained:true,last:true,fresh:true,once:true});
  console.log('shared floors',tiles);
  const indoor=await ev(audit);
  assert(indoor.counts.corridor>0);
  assert.deepEqual(indoor.failed,[]);
  const terrain=async()=>{
    const a=await ev(survey);
    assert.deepEqual(a.blocked,[]);assert.deepEqual(a.stranded,[]);assert.deepEqual(a.closed,[]);
    assert.equal(a.bridge.length,night?15:13);
    assert.deepEqual(a.bridge.filter(b=>b.closed||b.buried>.25||b.step>.97),[]);
    return {doors:a.doors,cells:a.cells,bridges:a.bridge.length};
  };
  console.log(world,structure,indoor.counts,await terrain());
  if(night){
    const ways=await ev(moonCrossings);assert.equal(ways.length,4);
    assert.deepEqual(ways.filter(p=>p.closed||p.miss>.22||p.jump>.41),[]);
    const activities=new Set();
    for(let i=1;i<=2;i++){
      const day=await ev(advance,602,1790);
      console.log('day',i,day);
      assert(!day.open&&!day.held&&day.amount===0&&day.visible===0);
      assert(day.total===40&&day.beds>=day.total&&day.sleeping===day.total);
      console.log('dry routes',await terrain());
      const dark=await ev(advance,1303,1322);
      for(const activity of dark.outings)activities.add(activity);
      console.log('night',i,dark);
      assert(dark.open&&dark.amount===1&&dark.visible===2&&dark.sleeping===0);
    }
    assert(activities.has('vigil')&&activities.size>=2,'Both outings and the watch should reach the open halls');
  }else{
    const ways=await ev(cliffRoutes);assert.equal(ways.length,4);
    assert.deepEqual(ways.filter(w=>w.closed||w.maxStep>.4||w.error>1),[]);
    console.log('paths',ways);
  }
  assert.deepEqual(errors,[]);
});
