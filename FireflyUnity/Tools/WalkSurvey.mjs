// Run inside the isolated desktop or Chrome renderer. Use the real residents'
// path graph, including rails, individual stair risers, shallow water and slopes.
export async function survey(){
 const c=window.cottage,{islandSave}=await import('./island-save.js'),entries=islandSave.entries();
 const world=new URLSearchParams(location.search).get('world')||'local';
 const v=c.tools.villagers,m=v.navigation(),dx=v.spacing;
 const gate=({throne:[240,339],willowbrook:[240,354],selene:[320,442],yun:new URLSearchParams(location.search).get('edition')==='court'?[320,546]:[548,586],nocturne:[371,526]})[world];
 const at=(x,z)=>m.cell(Math.round(x/dx),Math.round(z/dx));
 const first=at(...gate);
 if(!first)throw Error('Entry obstructed '+world+' '+gate);
 const open=[first],seen=new Set(open);
 const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
 for(let i=0;i<open.length;i++){
  const a=open[i];
  for(const [x,z] of dirs){
   const b=m.cell(a.i+x,a.j+z);
   if(!b||seen.has(b)||!m.connected(a,b))continue;
   seen.add(b);open.push(b);
  }
 }
 function gap(x,z,r=12){
  const ix=Math.round(x/dx),iz=Math.round(z/dx),n=Math.ceil(r/dx);
  let best=1e3;
  for(let i=ix-n;i<=ix+n;i++)for(let j=iz-n;j<=iz+n;j++){
   const d=Math.hypot(x-i*dx,z-j*dx);
   if(d<best&&seen.has(m.cell(i,j)))best=d;
  }
  return +best.toFixed(1)
 }
 const doors=c.garden.beds.sheds.doors.flat(),n=doors.length,closed=[],blocked=[];
 const round=x=>+x.toFixed(1);
 for(let k=0;k<n;k++){
  const d=doors[k],run=d.run+1;
  const x=d.x+d.nx*run,z=d.z+d.nz*run;
  const g=gap(x,z);
  if(g>5.3)closed.push({k,x:round(x),z:round(z),g,home:d.home?.houseId});
  let missing=0,step=0,y=m.height(x,z);
  for(let i=run;i>=.9;i-=.22){
   const u=d.x+d.nx*i,t=d.z+d.nz*i,h=m.height(u,t);
   if(!m.open(u,t))missing+=.22;
   step=Math.max(step,Math.abs(y-h));y=h
  }
  if(missing>1||step>.92)blocked.push([k,round(x),round(z),round(missing),round(step)])
 }
 const {bridgeSpan}=await import('./bridges.js');
 const bridge=[...c.tools.bridges.records].map(record=>{
  const {a,b}=record,span=bridgeSpan(record,c.terrain);
  let buried=0,side=0;
  let gapSize=0,closed=0,jump=0,prev=m.height(a.x,a.z);
  const l=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*2);
  for(let i=0;i<=l;i++){
   const x=a.x+(b.x-a.x)*i/l,z=a.z+(b.z-a.z)*i/l,y=m.height(x,z);
   for(const e of [0,.5,-.5,.9,-.9]){
    const [u,,v]=span.point(i*span.len/l,e*span.width,0);
    if(c.terrain.edge(u,v)<-.4)continue;
    const depth=c.terrain.blocks.surfaceHeight(u,v)-y;
    if(!e)buried=Math.max(buried,depth);
    else side=Math.max(side,depth);
   }
   if(!m.open(x,z))closed++;
   if(i%5===0||i===l)gapSize=Math.max(gapSize,gap(x,z,6));
   jump=Math.max(jump,Math.abs(y-prev));prev=y;
  }
  return {a,b,gapSize,closed,step:round(jump),buried:round(buried),side:round(side)}
 });
 const issues=[],places=[],walkers=[...v.residents];
 for(const e of entries.filter(e=>e.tool==='road'||e.tool==='villager')){
  for(const pt of e.sites||[]){
   const [x,z]=pt,g=gap(x,z,7);
   if(g>(e.tool==='road'?5.3:4))issues.push([e.tool,x,z,g])
  }
 }
 const stranded=walkers.filter(r=>!r.hidden&&!r.swordFlight&&!r.trip&&gap(r.x,r.z)>4).map(r=>[r.id,round(r.x),round(r.z),r.action]);
 const counts=Object.fromEntries([...new Set(entries.map(e=>e.tool))].map(t=>[t,entries.filter(e=>e.tool===t).length]));
 const errors=[...document.querySelectorAll('button,summary,output,a')].filter(b=>b.offsetWidth&&b.innerText&&/[a-zA-Z]{4}/.test(b.innerText)).map(b=>b.innerText.slice(0,65));
 return {world,cells:seen.size,doors:n,entries:entries.length,counts,closed,blocked,bridge,issues,stranded,residents:walkers.length,live:c.tools.houses.records.length,errors};
}
