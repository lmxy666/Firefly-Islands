import {balconies} from './yun-topography.js';
import {soft} from './yun-map.js';
import {quadPaint,joinery,red,lapis,jade,white,gold,green,tile,umber,wood,shade,apricot} from './yun-timber.js';
import {ridgeRoof} from './yun-passage.js';

const {hypot,cos,sin,max,min,abs,ceil}=Math;
// At each change of heading the two sides meet at a shared mitre. Draw the
// timber directly from this profile and keep it as the walkable floor.
function pathProfile(terrain,path){
  const ground=terrain.blocks.surfaceHeight;
  const sections=[];
  const place=([x,z,y,k])=>[x,z,y??ground(x,z)+.28,k||0];
  const route=path.map(place);
  let length=0;
  for(let i=1;i<route.length;i++){
    const [x,z,y,s]=route[i-1],[u,v,h,t]=route[i],d=hypot(x-u,z-v);
    const n=ceil(d/1.46);
    for(let j=0;j<n+(i===route.length-1);j++){
      const a=d*j/n,b=d-a,ratio=(a-(s?6:0))/(d-(s?6:0)-(t?6:0));
      const grade=max(0,min(1,ratio));
      const px=x+(u-x)*j/n,pz=z+(v-z)*j/n;
      const w=4.43+4.85*max(s?1-soft(5.1,11,a):0,t?1-soft(5.1,11,b):0);
      let floor=y+(h-y)*grade;
      if(terrain.edge(px,pz)>0)floor=max(floor,ground(px,pz)+.24);
      sections.push({x:px,z:pz,y:floor,w,kind:j===0?s:0,s:length+a});
    }
    length+=d;
  }
  const unit=(a,b)=>{const d=hypot(b.x-a.x,b.z-a.z);return [(b.x-a.x)/d,(b.z-a.z)/d]};
  sections.forEach((p,i)=>{
    const [a,b]=i?unit(sections[i-1],p):unit(p,sections[1]);
    const [u,v]=i+1===sections.length?[a,b]:unit(p,sections[i+1]);
    const l=1+a*u+b*v;
    p.dx=(a+u)/l;p.dz=(b+v)/l;
    p.point=(off,dh=0)=>[p.x+off*p.dz,p.y+dh,p.z-off*p.dx];
  });
  return sections;
}

export function pavilion(ink,s){
  const l=hypot(s.dx,s.dz),dx=s.dx/l,dz=s.dz/l;
  const at=(u,h,v)=>[s.x+u*dz+v*dx,s.y+h,s.z-u*dx+v*dz];
  const {box,post,silk,pillar,rod}=joinery(ink,at);
  for(const side of [-1,1]){
    for(const a of [-1,1]){
      pillar(side*6.8,-.34,a*4.36,12.64,1.13);
      silk(side*9.64,12.13,a*7.44,.96);
      rod([[side*6.8,9.42,a*4.4],[side*4.11,12.4,a*4.4]],.4,jade);
      rod([[side*6.8,10,a*4.36],[side*6.8,12.4,a*1.49]],.35,gold);
    }
    box(0,11.89,side*4.35,17.31,.72,.84,red);
    box(0,12.51,side*4.35,17.81,.33,.87,gold);
    box(side*6.8,12.02,0,.89,.69,14.58,red);
    box(side*6.8,1.66,0,1.51,.46,6.82,red);
    for(const sign of [-1,1])box(side*6.8,.05,sign*2.3,1.1,1.62,.9,lapis);
  }
  const dye=s.kind===1?jade:s.kind===2?[.359,.15,.314]:tile;
  ridgeRoof(ink,at,12.82,11.9,9.24,6.88,dye);
  if(s.kind===1){
    box(0,16.3,0,12,3.8,5.9,red);box(0,18.62,0,12.7,.72,6.37,jade);
    ridgeRoof(ink,at,19.46,8.8,5.5,5.15,tile);
  }
  const top=s.kind===1?24.7:19.7;
  post(0,top,0,1.1,.9,lapis,8,.6);
  post(0,top+.9,0,1.3,.91,gold,8,.34);
  post(0,top+2.1,0,2.04,.35,gold,8,.026);
}
function draw(ink,sections,stops,masks){
  const {rod,post,silk}=joinery(ink);
  for(const s of sections)if(s.kind){
    pavilion(ink,s);
    const l=hypot(s.dx,s.dz);
    for(const a of [-1,1])for(const b of [-1,1]){
      stops.push([s.x+(a*6.8*s.dz+b*4.36*s.dx)/l,s.z+(-a*6.8*s.dx+b*4.36*s.dz)/l,1.26]);
    }
  }
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    const near=(side,s,y,edge=0)=>s.point(side*(s.w-edge),y);
    const base=([x,y,z],d)=>[x,y-d,z];
    const t=[near(-1,a,0),near(-1,b,0),near(1,b,0),near(1,a,0)],k=i%8;
    ink(t,shade(wood,1.15+.06*sin(8*i)));
    ink(t.map(p=>base(p,.94)).reverse(),umber);
    // Thin dark join in the boards without leaving a hole in the deck.
    rod([t[1],t[2]],.045,umber);
    const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz);
    if(terrainZone(a,b))masks.push({x:a.x,z:a.z,dx:dx/l,dz:dz/l,width:a.w+.7,length:l+.12,y:a.y});
    for(const side of [-1,1]){
      const u=near(side,a,0),v=near(side,b,0);
      const pts=[u,v,base(v,.94),base(u,.94)];
      ink(side>0?pts:pts.reverse(),red);
      for(const [dy,r,dye] of [[.45,.18,umber],[1.55,.12,red],[2.85,.23,red],[-1.22,.47,lapis]])
        rod([near(side,a,dy,.39),near(side,b,dy,.39)],r,dye);
      if(i%4===1||i===sections.length-1){
        const [x,y,z]=near(side,a,-.21,.39);
        post(x,y,z,3.62,.29,red,5);
        post(x,y+3.43,z,.45,.48,gold,6,.24);
        if(i%16===1&&a.w<4.5){
          post(x,y+3.64,z,2.92,.18,lapis,5);
          silk(x+side*.78,y+6.39,z,.83);
          rod([[x,y+6.39,z],[x+side*.95,y+6.39,z]],.18,gold);
        }
      }
      if(i%7===1){
        const mid=a.point(0,-6.31);
        rod([a.point(side*a.w,-1),mid],.58,umber);
        if(side===1)rod([a.point(-a.w-.65,-1),a.point(a.w+.65,-1)],.73,red);
        if(i>7)rod([mid,sections[i-8].point(0,-6.31)],.78,lapis);
      }
    }
  }
  function terrainZone(a,b){return a.s<35||b.s>sections.at(-1).s-35;}
}
export function suspendedTrails(terrain,render){
  let stamp='',paths=[],cells=new Map(),piers=[],pads=[];
  const bucket=(x,z)=>Math.floor(x/16)+1024*Math.floor(z/16);
  const floor=terrain.blocks.surfaceHeight;
  let pavilions=[];
  function rebuild(){
    // Editing a road or moving a lantern should not rebuild the boardwalk.
    const token=balconies.map(path=>path.map(([x,z],i)=>{
      const [u,v]=path[i+1]||[x,z],n=ceil(hypot(u-x,v-z)/1.46)||1;
      let h='';
      for(let s=0;s<n;s++){
        const a=x+(u-x)*s/n,b=z+(v-z)*s/n;
        if(!s||terrain.edge(a,b)>0)h+=s+':'+floor(a,b).toFixed(2)+',';
      }
      return h;
    }).join('|')).join(';');
    if(paths.length&&token===stamp)return {piers,pads};
    stamp=token;cells=new Map();piers=[];pads=[];
    const quads=[],ink=quadPaint(quads);
    paths=balconies.map(p=>pathProfile(terrain,p));
    pavilions=paths.flatMap(path=>path.filter(p=>p.kind));
    for(const sections of paths){
      draw(ink,sections,piers,pads);
      for(let i=1;i<sections.length;i++){
        const a=sections[i-1],b=sections[i],l=b.s-a.s;
        const edge=max(a.w,b.w)+1.4;
        const seg={a,b,l,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,first:i===1,last:i===sections.length-1};
        for(let u=Math.floor((min(a.x,b.x)-edge)/16);u<=Math.floor((max(a.x,b.x)+edge)/16);u++)
          for(let v=Math.floor((min(a.z,b.z)-edge)/16);v<=Math.floor((max(a.z,b.z)+edge)/16);v++){
            const id=u+1024*v;
            if(!cells.has(id))cells.set(id,[]);cells.get(id).push(seg);
          }
      }
    }
    render(quads);
    return {piers,pads};
  }
  function sample(x,z){
    const list=cells.get(bucket(x,z));if(!list)return;
    let best=null,dist=Infinity;
    for(const {a,b,dx,dz,l,first,last} of list){
      const u=x-a.x,v=z-a.z,t=u*dx+v*dz;
      if((first&&t<-.001)||(last&&t>l+.001))continue;
      const s=max(0,min(l,t)),d2=(u-s*dx)**2+(v-s*dz)**2;
      if(d2>=dist)continue;
      const f=s/l,w=a.w+(b.w-a.w)*f;
      if(d2>w*w)continue;
      best={platform:true,rail:d2>(w-1.03)**2,y:a.y+(b.y-a.y)*f+.07,covered:w>6.6};
      dist=d2;
    }
    return best;
  }
  return {rebuild,sample,get paths(){return paths},get pavilions(){return pavilions}};
}
