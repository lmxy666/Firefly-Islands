// Rebuild demo snapshots from the existing game in a temporary profile.
// Usage: node FireflyUnity/Tools/ExportWorld.mjs [willow] [throne]
import {visitIslands} from './ExportSession.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const out=new URL('../Assets/StreamingAssets/',import.meta.url);
mkdirSync(out,{recursive:true});
await visitIslands({width:1280,height:720},async(world,evaluate)=>{
  const scene=await evaluate(snapshot,world);
  for(const k of ['edge','y','water','road']){
    if(scene[k].length!==scene.nx*scene.nz||!scene[k].every(Number.isFinite))throw Error('Invalid '+k+' field');
  }
  if(!scene.houses.length||!scene.trees.length||!scene.bridges.length||!scene.water.some(x=>x>0))throw Error('Incomplete demo');
  if(scene.dwarf&&(!scene.scenery.length||scene.scenery.length%11))throw Error('Missing mountain geometry');
  writeFileSync(new URL(world+'.json',out),JSON.stringify(scene,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v));
  console.log(world,scene.nx,scene.nz,scene.houses.length,scene.trees.length);
});
async function snapshot(world){
  const g=cottage,b=g.garden.beds,t=g.terrain,c=g.camera,target=g.controls.target;
  const dwarf=world==='throne',step=1;
  const x0=Math.floor(t.box.x0)-6,z0=Math.floor(t.box.z0)-6;
  const nx=Math.ceil(t.box.x1)-x0+7,nz=Math.ceil(t.box.z1)-z0+7;
  const scene={world,dwarf,nx,nz,x0,z0,step,y:[],edge:[],water:[],road:[],
    camX:c.position.x,camY:c.position.y,camZ:c.position.z,targetX:target.x,targetY:target.y,targetZ:target.z,
    viewWidth:(c.right-c.left)/c.zoom,viewHeight:(c.top-c.bottom)/c.zoom};
  const round=x=>Math.round(x*1000)*.001;
  const floor=(x,z)=>t.height(x,z)+t.water.sunkAt(x,z);
  for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){
    const x=x0+ix,z=z0+iz,edge=t.edge(x,z),y=floor(x,z);
    const wet=edge>0&&t.water.at(x,z)<0;
    const level=wet?t.water.levelAt(x,z):0;
    scene.edge.push(round(edge));scene.y.push(round(y));
    scene.water.push(wet&&Number.isFinite(level)?Math.max(.04,round(level-y)):0);
    scene.road.push(wet?0:round(t.trail.wear(x,z)));
  }
  scene.houses=b.sheds.shown.map(({x,z,baseWorld,yaw,form:f,houseId},i)=>({
    x,z,y:baseWorld,yaw,id:houseId,support:f.support?.id||0,kind:f.type,w:f.w,d:f.d,
    wall:f.wall,roof:f.roof,crown:f.crown,stilts:f.stilts||0,
    finish:f.finish?.wall||'plaster',tiles:f.finish?.roof||'auto',paint:f.finish?.paint||'natural',
    landmark:f.landmark||'',windows:f.windows||[],parts:f.parts||[],
    doors:(b.sheds.doors[i]||[]).map(({side,s,width,spring,x,y,z,nx,nz,run,drop,half,steps,landing})=>({side,s,width,spring,x,y,z,nx,nz,run,drop,half,steps,landing}))
  }));
  scene.bridges=Array.from(t.bridges.records,({a,b,royal,stone})=>({
    x:a.x,z:a.z,bx:b.x,bz:b.z,y:t.height(a.x,a.z)+.19,by:t.height(b.x,b.z)+.19,
    width:royal?22:10.3,height:Math.min(4.2,Math.hypot(a.x-b.x,a.z-b.z)*.087),kind:stone?'stone':'wood'
  }));
  // Split a fence wherever the road distance crosses zero so lane openings
  // remain usable even with a different procedural post spacing on the client.
  scene.fences=[];
  for(const rec of b.fences.records){
    const {path,closed,style:kind}=rec;
    const stone=kind==='stone',width=stone?2:1,height=stone?rec.height*(dwarf?1.5:1.28):3.95;
    for(let i=0;i<path.length-(closed?0:1);i++){
      const a=path[i],end=path[(i+1)%path.length],len=Math.hypot(a[0]-end[0],a[1]-end[1]);
      const point=f=>[a[0]+(end[0]-a[0])*f,a[1]+(end[1]-a[1])*f];
      const N=Math.ceil(len*2);
      let start=0,last=t.trail.at(...a);
      function emit(to){
        if((to-start)*len>.35){
          const [x,z]=point(start),[bx,bz]=point(to);
          if(last>0)scene.fences.push({kind,x,z,bx,bz,y:floor(x,z),by:floor(bx,bz),width,height});
        }
        start=to;
      }
      for(let j=1;j<=N;j++){
        const next=t.trail.at(...point(j/N));
        if((last>0)!==(next>0))emit((j-1+last/(last-next))/N);
        last=next;
      }
      emit(1);
    }
  }
  // A path may have one control point per half unit near an automatic
  // opening. Merge collinear neighbours to avoid piles of coincident posts.
  scene.fences=scene.fences.reduce((segments,f)=>{
    const prev=segments.at(-1);
    if(prev&&prev.kind===f.kind&&Math.hypot(prev.bx-f.x,prev.bz-f.z)<.01){
      const dx=f.bx-prev.x,dz=f.bz-prev.z;
      const dist=Math.hypot(dx,dz);
      if(dist<=20&&Math.abs((f.x-prev.x)*dz-(f.z-prev.z)*dx)<.025*dist){
        Object.assign(prev,{bx:f.bx,by:f.by,bz:f.bz});
        return segments;
      }
    }
    segments.push(f);return segments;
  },[]);
  scene.trees=b.wood.records.map(o=>{
    const [x,,z]=o.root,radii=o.pads.map(({base})=>Math.hypot(base[0]-x,base[2]-z)).sort((a,b)=>a-b);
    const r=Math.max(o.height*.16,radii[Math.floor(radii.length*.91)]||0);
    return {kind:o.kind,x,z,y:floor(x,z),height:o.height,r,tone:o.look?.tone||'forest'};
  });
  scene.bushes=b.cores.records.map(([[x,h,z],r,base,,color])=>{
    const y=floor(x,z);
    return {kind:dwarf?'crystal':'bush',x,y,z,r,height:Math.max(r,h+r-y),tone:['green','white','pink'][color]||'green'};
  });
  const buds=new Map();
  for(const {stem,row,kind} of b.discs.records){
    if(kind!==2)continue;
    const [x,,z]=stem.root,key=Math.floor(x/3)+','+Math.floor(z/3);
    if(buds.has(key))continue;
    buds.set(key,{kind:'flower',x,y:floor(x,z),z,r:1.8,height:stem.tip[1],tone:({10:'white',11:'yellow',12:'violet',13:'pink'})[row]||'white'});
  }
  scene.flowers=Array.from(buds.values());
  scene.rocks=b.stones.scan(()=>true).filter(({rock})=>rock.shown!==false).map(({rock})=>{
    const {x,z,reach:r,kind='ore',size}=rock;
    return {kind,x,z,y:floor(x,z),r,height:({slab:.64,ridge:1.60,spire:2.71,basalt:1.85,snow:2.32})[kind]*size||size};
  });
  scene.fires=b.fires.records.map(({x,z,size})=>({x,z,y:floor(x,z),r:size,kind:'fire'}));
  const {village}=await import('/firefly/willow.js');
  scene.residents=village().filter(v=>v.resident).map(({resident:{x,z,id}})=>({id,x,z,y:floor(x,z),kind:dwarf?'dwarf':'human'}));
  // Separate static dressing from editable buildings and brushes. Hoist the
  // sliding gate panels so the entrance stays open without the web animator.
  scene.scenery=[];
  if(dwarf){
    const {throneWorks}=await import('/firefly/throne-scene.js');
    for(const {points:[a,bp,c,d],kind,tone,facade} of throneWorks(t.height,t.outline,b.sheds.shown)){
      const shift=facade[1]===1?13:facade[1]===2?-13:0;
      const tri=(u,v,w)=>scene.scenery.push(kind,tone,u[0]+shift,u[1],u[2],v[0]+shift,v[1],v[2],w[0]+shift,w[1],w[2]);
      tri(a,bp,c);
      if(c.some((v,i)=>v!==d[i]))tri(a,c,d);
    }
  }
  return scene;
}
