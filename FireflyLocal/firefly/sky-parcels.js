// One horizontal survey is used by the terrain shader mesh, pointer, paths and feet.
import {nocturne,eclipses} from './night-map.js';
import {yun} from './yun-map.js';
import {ridgeSurvey,skyArch} from './yun-precipice.js';
import {outerSpurs} from './night-cliffs.js';
import {elf} from './elf.js';
import {dwarf} from './dwarf.js';

const {cos,sin,hypot,abs,min,max,atan2,PI}=Math;
export const pad=144;
export const landforms={meadow:'云洲',ridge:'长岭',crag:'孤峰',saddle:'双岬'};
export const scenery={
  citadel:['云中堡',20,32],snowcap:['雪峰',22,32],grovelet:['松林屿',13,10],
  pine:['松崖',14,60],basalt:['黑岩柱',12,34],bell:['悬钟石拱',31,48],
  shard:['碎星岩',9,15],falls:['飞瀑',5,1],
  pavilion:['半山亭',10,29],gate:['山门',11,22],stall:['茶摊',5,10],
  lamp:['幽火灯',1.5,10],grave:['墓碑',2,6],pool:['星盘泉',7,13],
  chapel:['礼拜堂',26,58],archive:['禁书阁',24,58],
  well:['石井',4.6,10],market:['集市摊',6,9],streetlamp:['街灯',1.45,10],
  anvil:['锻造台',4.2,6],beacon:['熔炉灯',2.8,10],crystals:['辉晶矿',4.5,11],
  moonarch:['月桂门',8,16],starlily:['星莲灯',2.4,9],spring:['月泉',5.4,8]
};
// Replay knows every historical prop. Only the current realm's tools are
// offered for new strokes, including the initial human garden.
export const scenerySets={
  human:['well','market','streetlamp','falls','citadel','grovelet','snowcap'],
  dwarf:['anvil','beacon','crystals','basalt','shard','citadel','snowcap'],
  elf:['moonarch','starlily','spring','falls','grovelet','shard'],
  yun:['pavilion','gate','stall','falls','pine','bell','grovelet','snowcap'],
  nocturne:['chapel','archive','grave','lamp','pool','basalt','shard','falls']
};
export const availableScenery=scenerySets[nocturne?'nocturne':yun?'yun':elf?'elf':dwarf?'dwarf':'human'];
export const outboard=k=>['pine','basalt','bell','shard','citadel','snowcap','grovelet'].includes(k);
export const isLand=k=>Object.hasOwn(landforms,k);
export const floating=k=>isLand(k)||outboard(k);
export function validateSite(p){
  return !!p&&typeof p.kind==="string"&&[p.x,p.y,p.z,p.angle,p.size].every(Number.isFinite)&&
    max(abs(p.x),abs(p.z))<3000&&p.y>=-40&&p.y<=290&&
    (isLand(p.kind)?p.size>=15&&p.size<=78:
    Object.hasOwn(scenery,p.kind)&&p.size>=.55&&p.size<=1.55);
}
export function local(p,x,z){
  const a=x-p.x,b=z-p.z,c=cos(p.angle),s=sin(p.angle);
  return [a*c-b*s,b*c+a*s];
}
export function project(p,u,v){
  const c=cos(p.angle),s=sin(p.angle);
  return [p.x+u*c+v*s,p.z+v*c-u*s];
}
export function survey(p){
  const {x,z,kind,size,y}=p;
  const form=isLand(kind);
  const r=form?size:size*scenery[kind][1];
  const aspect=kind==='ridge'?.518:kind==='saddle'?.78:kind==='crag'?.881:.92;
  const phase=(x*.642+z*.321)%6.28;
  const radius=t=>1+.061*sin(3*t+phase)+.042*cos(5*t-phase)+.024*sin(9*t+phase)+
    (kind==='saddle'?.162*cos(2*t)-.089*cos(4*t):kind==='ridge'?.129*sin(t*3):.013*sin(14*t));
  function point(t,f=1){
    const k=f*radius(t)*r;
    return project(p,k*cos(t),k*aspect*sin(t));
  }
  function edge(a,b){
    const [u,v]=local(p,a,b);
    if(!form)return r-hypot(u,v);
    const h=v/aspect;
    return (radius(atan2(h,u))*r-hypot(u,h))*aspect;
  }
  function height(a,b){
    const d=edge(a,b),t=max(0,min(1,1-d/(r*aspect*.49)));
    const lip=max(0,min(1,1-d/4));
    return y+(t*t*(3-2*t))*(.32*sin(.235*a+phase)+.22*cos(.23*b))-.58*lip*lip;
  }
  const depth=kind==='crag'?49+r*1.87:kind==='ridge'?32+r*1.12:26+r*.9;
  return {p,x,z,r,depth,form,point,edge,height,reach:r*1.36+8};
}
export function plane(ray,y){
  if(ray[4]>=-.0001)return;
  const t=(y-ray[1])/ray[4];
  if(t<0)return;
  return {x:ray[0]+t*ray[3],z:ray[2]+t*ray[5],y};
}
export function distanceToLine(x,z,[a,b],[c,d]){
  const u=c-a,v=d-b,t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  return hypot(x-a-u*t,z-b-v*t);
}
export function reserved(x,z,margin){
  if(yun){
    if(ridgeSurvey.some(([u,v,,r])=>hypot(u-x,v-z)<r*1.16+margin))return true;
    if(abs(x-skyArch[0])<70+margin&&abs(z-skyArch[1])<23+margin)return true;
  }
  if(nocturne){
    if(outerSpurs.some(([u,v,,r])=>hypot(u-x,v-z)<r+margin))return true;
    for(const e of eclipses)if(hypot(x-e.isle[0],z-e.isle[1])<e.radius+margin||
      min(distanceToLine(x,z,e.a,e.isle),distanceToLine(x,z,e.b,e.isle))<6+margin)return true;
  }
  return false;
}
export function solid(s,x,z){
  const p=s.p;
  if(s.form||p.kind==='falls'||abs(s.x-x)>s.reach||abs(s.z-z)>s.reach)return false;
  const [u,v]=local(p,x,z).map(t=>abs(t)/p.size);
  switch(p.kind){
    case 'pavilion':return abs(u-6.8)<1.55&&v<5.7;
    case 'gate':return abs(u-8.61)<2.1&&v<2.2;
    case 'moonarch':return abs(u-5.6)<1.7&&v<1.8;
    case 'market':return u<5.25&&v<3.55;
    case 'chapel':case 'archive':return (u<14&&v>6.02&&v<12.4)||(hypot(u,v)>scenery[p.kind][1]-1.8&&v>8.5);
    case 'stall':return u<5.34&&v<3.8;
    default:return hypot(u,v)<scenery[p.kind][1]+.58;
  }
}
