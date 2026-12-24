// The same portal frame drives the mesh, wall openings, resident routes
// and the first-person ramp. Only connect compatible, clear spans.
import {vaultedPassage} from './night-passages.js';
import {nocturne} from './night-map.js';
import {yun} from './yun-map.js';
import {coveredWalk} from './yun-passage.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
import {IVORY,GOLD,PALE,LEAF,GLAZE,STAR,IRIS,inlay} from './elf-joinery.js';
import {separation,insideHouse,subtract,roomVolume} from './house-joins.js';
const tau=2*Math.PI;
function side(r,angle){
 const turn=((angle-r.yaw)%tau+tau)%tau;
 if(r.form.type==='round')return {index:0,u:turn/tau,half:0,span:r.form.w};
 const i=Math.round(turn*2/Math.PI);
 if(Math.abs(turn-i*Math.PI/2)>.025)return null;
 return {index:i%4,half:i%2?r.form.d:r.form.w,span:i%2?r.form.w:r.form.d};
}
function clear(r,face,t,doors){
 const round=r.form.type==='round',L=round?tau*r.form.w:face.half*2;
 const s=round?face.u*L:t+face.half;
 const near=(u,w)=>Math.abs(u-s)<w||round&&Math.abs(u-s)>L-w;
 if(doors?.some(p=>p.side===face.index&&near(p.s,6.6)))return false;
 if(r.form.windows?.some(p=>p.side===face.index&&p.surface==='wall'&&p.h*r.form.wall<10&&near(p.u*L,4.6)))return false;
 return !r.form.parts?.some(p=>p.side===face.index&&['fireplace','wheel','arcade','dock','terrace','gazebo','pergola'].includes(p.kind)&&near(p.u*L,8));
}
// A corridor's walking ramp reaches into both rooms. Its pillars and
// overhanging roof must stop inside the thickness of the masonry instead.
// Include lower storeys too, since the feet of a skyway can cross a vault.
function masonryBounds(span,a,all){
 const masks=[];
 for(const h of all){
   if(Math.hypot(h.x-span.x,h.z-span.z)>h.foot+span.length*.5+7||
      h.baseWorld>a.baseWorld+22||h.baseWorld+h.form.wall<a.baseWorld-13)continue;
   masks.push(roomVolume(h));
 }
 return {masks,datum:a.baseWorld+.14};
}
function trimPassage(span,y,faces){
 if(!span.structure)return faces;
 const {masks,datum}=span.structure,lift=datum-y;
 for(const mask of masks){
   const next=[];
   for(const f of faces){
     const pieces=subtract(f,mask,lift,false);
     for(const q of pieces)next.push(q);
   }
   faces=next;
 }
 return faces;
}
export const hallReach=nocturne?22:yun?23:elf?24:14;
export const manualReach=Math.max(hallReach,20);
// The SAT normal on a 32-sided tower is a facet normal. For a portal we
// need the actual radial direction, or the normal of the opposite flat wall.
function hallAxis(a,b){
 const ar=a.form.type==='round',br=b.form.type==='round';
 if(!ar&&!br)return separation(a,b);
 const dx=a.x-b.x,dz=a.z-b.z;
 if(ar&&br){
   const d=Math.hypot(dx,dz);
   return {nx:dx/(d||1),nz:dz/(d||1),gap:d-a.form.w-b.form.w};
 }
 const box=ar?b:a,round=ar?a:b;
 let best={gap:-Infinity};
 for(let i=0;i<2;i++){
   const t=box.yaw+i*Math.PI/2;
   const u=Math.sin(t),v=Math.cos(t),d=u*dx+v*dz,sign=d<0?-1:1;
   const gap=Math.abs(d)-(i?box.form.w:box.form.d)-round.form.w;
   if(gap>best.gap)best={gap,nx:u*sign,nz:v*sign};
 }
 return best;
}
export function gallery(a,b,all,doorsA,doorsB,visual=true,report){
 const fail=reason=>{if(report)report.reason=reason;};
 const modes=[a.form.hall,b.form.hall];
 const manual=modes.includes('skyHall')||modes.includes('timberHall');
 const rise=b.baseWorld-a.baseWorld,reach=manual?manualReach:hallReach;
 if(Math.hypot(b.x-a.x,b.z-a.z)>a.foot+b.foot+reach)return fail('距离太远，请移近两栋楼');
 if(modes.includes('noHall'))return fail('邻楼已断开，请先对它点「自动」');
 if(!!a.form.support!==!!b.form.support)return fail('请选择对应楼层');
 if(Math.min(a.form.wall,b.form.wall)<9.4)return fail('墙太矮，请拉高到 9.4 以上');
 const {gap,nx,nz}=hallAxis(a,b);
 if(gap<(manual?1:3))return fail(gap<=.18?'两楼已贴合，请先拉开留出连廊':'间隔太小，请拉开至 '+(manual?1:3)+' 以上');
 if(gap>reach)return fail('间隔 '+gap.toFixed(1)+'，请移近至 '+reach+' 以内');
 const maxRise=manual?Math.min(3,(gap+3.6)*.36):1.5;
 if(!Number.isFinite(rise)||Math.abs(rise)>maxRise)return fail('楼面高差过大，请调至 '+(Math.floor(maxRise*10)/10)+' 以内');
 const angle=Math.atan2(-nx,-nz);
 const A=side(a,angle),B=side(b,angle+Math.PI);
 if(!A||!B)return fail('请旋转方楼，让两面墙平行');
 const across=(b.z-a.z)*nx-(b.x-a.x)*nz;
 const extent=face=>face.half?face.half-(manual?3.25:4):manual?Math.min(2,face.span*.23):0;
 const lo=Math.max(-extent(A),across-extent(B)),hi=Math.min(extent(A),across+extent(B));
 if(lo>hi+.02)return fail('墙边空间不够，请让楼身对齐');
 const entry=(side,t)=>side.half?side:{...side,u:(side.u+Math.asin(t/side.span)/tau+1)%1};
 let blocked=false;
 for(const u of manual?[.5,.25,.75,0,1,.125,.375,.625,.875]:[.5,.25,.75,0,1]){
   const t=lo+(hi-lo)*u;
   if(!clear(a,entry(A,t),t,doorsA)||!clear(b,entry(B,across-t),across-t,doorsB))continue;
   const x=a.x-nx*(A.span+gap/2)-nz*t,z=a.z-nz*(A.span+gap/2)+nx*t;
   if(all.some(h=>h!==a&&h!==b&&
      // A gallery can span its own flat supporting roofs, just below the sill.
      !(h.form.roof===0&&h.baseWorld+h.form.wall<=Math.min(a.baseWorld,b.baseWorld)&&
        [a,b].some(r=>r.form.support&&r.form.support.id===(h.houseId??h.form.key??('site:'+h.x+','+h.z))))&&
      h.baseWorld<a.baseWorld+9&&h.baseWorld+h.form.wall+h.form.roof>a.baseWorld-1&&
      [-.46,0,.46].some(i=>insideHouse(h,x+nx*gap*i,z+nz*gap*i,3.3)))){blocked=true;continue;}
   const span={x,z,angle,length:gap+3.6,width:4.8,rise,corridor:true,sky:modes.includes('skyHall')||(!modes.includes('timberHall')&&!!(a.form.support||a.form.stilts||b.form.stilts))};
   if(visual&&(nocturne||yun))span.structure=masonryBounds(span,a,all);
   return span;
 }
 return fail(blocked?'中间有其他建筑挡住':'连接处有门窗或装饰，请留出空墙');
}

// Use the exact ordering and entrances used by house-cache and room-links.
export function planHalls(index,shown,doors,hall){
 const source=shown[index],spans=[];
 const edited={...source,form:{...source.form,hall}};
 const all=shown.slice();all[index]=edited;
 let nearest=Infinity,reason='先在旁边建一栋楼';
 for(let j=0;j<all.length;j++){
   if(j===index)continue;
   const h=all[j],d=Math.hypot(h.x-source.x,h.z-source.z);
   if(!h.form||d<.01)continue;
   const a=Math.min(index,j),b=Math.max(index,j),report={};
   const span=gallery(all[a],all[b],all,doors[a],doors[b],true,report);
   if(span)spans.push({span,y:all[a].baseWorld+.14});
   else if(d<nearest&&report.reason){nearest=d;reason=report.reason;}
 }
 return {spans,reason};
}
export function galleryFaces(f,y){
 if(nocturne)return trimPassage(f,y,vaultedPassage(f,y));
 if(yun)return trimPassage(f,y,coveredWalk(f,y));
 const faces=[],c=Math.cos(f.angle),s=Math.sin(f.angle),L=f.length;
 function point(x,h,z){return [f.x+c*x+s*z,y+h+f.rise*(.5+z/L),f.z-s*x+c*z];}
 function beam(x,v,z,w,h,d,kind=0,tone=.05){
   if(elf){
     if(kind===0)kind=h<.32?GOLD:h>5?IVORY:f.sky?IVORY:0;
     else if(kind===12)kind=h>=.34&&w>.66?GLAZE:PALE;
     else if(kind===19)kind=STAR;
   }
   if(dwarf){
     if(kind===0)kind=h<.32?17.25:16.12;
     else if(kind===12)kind=16.76;
     else if(kind===19)kind=17.4;
   }
   const points=Array.from({length:8},(_,i)=>point(x+(i&1?w:-w)/2,v+(i&2?h:-h)/2,z+(i&4?d:-d)/2));
   const push=(idx,n,a,b)=>faces.push({gallery:true,kind,tone,section:1,points:idx.map(i=>points[i]),
     normal:[c*n[0]+s*n[2],n[1],c*n[2]-s*n[0]],uv:[[0,0],[a,0],[a,b],[0,b]]});
   push([4,5,7,6],[0,0,1],w,h);push([1,0,2,3],[0,0,-1],w,h);
   push([5,1,3,7],[1,0,0],d,h);push([0,4,6,2],[-1,0,0],d,h);
   push([6,7,3,2],[0,1,0],w,d);push([0,1,5,4],[0,-1,0],w,d);
 }
 const D=L-3.36,n=Math.ceil(L/.95),count=Math.max(2,Math.ceil(D/3.8));
 function carve(kind,points,tone=.03){
   const u=points[1].map((v,i)=>v-points[0][i]),v=points[3].map((v,i)=>v-points[0][i]);
   const a=u[1]*v[2]-u[2]*v[1],b=u[2]*v[0]-u[0]*v[2],d=u[0]*v[1]-u[1]*v[0];
   const len=Math.hypot(a,b,d);if(len<.000001)return;
   faces.push({gallery:true,kind,tone,section:1,points,normal:[a/len,b/len,d/len],uv:[[0,0],[1,0],[1,1],[0,1]]});
 }
 for(let i=0;i<n;i++)beam(0,-.14,L*((i+.5)/n-.5),5.16,.38,L/n-.012,0,.09+.05*Math.cos(i*9));
 for(const sign of [-1,1]){
   const x=sign*2.38;
   if(elf){
     const span=(D-.78)/count;
     for(let j=0;j<count;j++){
       const mid=span*(j+.5-count/2);
       for(const side of [-1,1])for(let i=0;i<7;i++){
         const crown=(k,b)=>{
           const t=k/7;
           return point(x+sign*.15,5.51+2.36*t+b,mid+side*span*.5*(1-t*t));
         };
         carve(PALE,[crown(i,0),crown(i+1,0),crown(i+1,.24),crown(i,.24)]);
       }
       if(f.sky)inlay('lantern',(u,v,w)=>point(x+sign*(.31+.55*u),6.96+.62*v,mid+.55*w),carve);
       for(let i=0;i<16;i++){
         const leaf=(k,b)=>{
           const t=k/16,z=mid+span*(t-.5);
           return point(x+sign*.21,1.59+.57*Math.sin(t*tau)+b,z);
         };
         carve(LEAF,[leaf(i,0),leaf(i+1,0),leaf(i+1,.17),leaf(i,.17)]);
         if(i%3===0)carve(i===6?IRIS:LEAF,[leaf(i,0),leaf(i+1,.22),leaf(i+2,.23),leaf(i+1,-.15)]);
       }
     }
   }
   if(dwarf){
     beam(x,-.86,0,1.14,1.45,D+.4,16.22);
     beam(x,-1.44,0,1.21,.18,D+.48,17.25);
     for(let i=0;i<count;i++){
       const z=D*((i+.5)/count-.5);
       beam(x,1.16,z,.6,2.28,D/count-.05,16.12);
       beam(x,1.13,z,.68,.72,.72,17.4);
       beam(x,8.03,z,1.07,.67,D/count-.1,17.25);
     }
   }
   for(const h of [-.48,1.02,2.49,8.28])beam(x,h,0,.36,h===-.48?.66:.27,D);
   for(let j=0;j<=count;j++){
     const z=(D-.78)*(j/count-.5);
     beam(x,4,z,.33,8.72,.33);
     beam(x,2.49,z,.5,.33,.5,19);
     if(f.sky){
       beam(x,7.96,z,.61,.49,.62,19);
       beam(x,2.9,z,.52,.42,.56,20);
     }
     if(!f.sky)beam(x,-1.5,z,.72,2.21,.72,9);
   }
   if(f.sky)beam(x,-.84,0,.66,.45,D,20);
   for(let i=0;i<5;i++)beam(sign*(.3+i*.63),9.56-.27*i,0,.73,.34,D,12,.11-i*.02);
 }
 beam(0,9.84,0,.49,.34,D,12,.17);
 return faces;
}
