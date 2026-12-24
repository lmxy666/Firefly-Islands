import {additions,rooftop,roomPart,extraLayout} from './architecture.js';
import {landmark} from './willow-landmarks.js';
import {insideHouse} from './house-joins.js';
import {planHalls} from './gallery.js';

import {dwarf,forgeLabels,insignia} from './dwarf.js';
import {elf} from './elf.js';
import {nocturne} from './night-map.js';
import {nightParts} from './night-parts.js';
import {yun} from './yun-map.js';
import {palaceLabels} from './yun-parts.js';
export const partLabels=nocturne?nightParts:yun?palaceLabels:elf?{clock:'星象仪',mill:'魔法风轮',balcony:'花瓣悬台',awning:'叶片穹顶',chimney:'导流尖塔',
 fireplace:'永恒魔焰',terrace:'临水露台',arcade:'月影拱廊',wheel:'魔法水轮',dock:'银月船坞',gazebo:'月泉亭',pergola:'紫藤架',
 spire:'星辉尖塔',belfry:'观星塔',watch:'鹰翼哨塔',garden:'悬空花园',attic:'星窗阁楼',basement:'树根地窖',
 timberHall:'藤蔓长廊',skyHall:'星光天桥',autoHall:'自动',noHall:'断开',remove:'拆除'}:
 dwarf?forgeLabels:{clock:'钟表',mill:'风车',balcony:'阳台',awning:'遮雨棚',...additions,timberHall:'木质连廊',skyHall:'空中走廊',autoHall:'自动',noHall:'断开',remove:'拆除'};
const widths={...(dwarf?{cog:[1.85,3.16,4.62],mask:[1.8,3,4.4],anvil:[1.8,3,4.4],standard:[1.4,2.25,3.35],brazier:[1.35,2.15,3.05]}:{}),clock:[2,3.15,4.6],mill:[5.2,8,12],balcony:[2.85,4.45,6.35],awning:[2.95,4.65,6.55]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=(v,l)=>(v%l+l)%l;

// Recognise the two built-in landmarks without rewriting the old save. On
// the first edit they join the same per-storey list as any user attachment.
export function partsFor(f){
  if(Array.isArray(f.parts))return f.parts;
  return f.landmark?[{id:1,kind:f.landmark,side:0,u:f.type==='round'?0:.5,
    h:f.landmark==='mill'?.67:.72,size:1,original:true}]:[];
}

function layout(f,panel,item){
  const {kind,size,original}=item;
  const round=f.type==='round',L=panel.side.length;
  const mill=kind==='mill',clock=kind==='clock'||kind==='cog',deck=kind==='balcony';
  let radius=widths[kind][size];
  if(original)radius=mill?Math.min(16,f.wall*.86,f.w*1.96):Math.min(f.wall*.196,f.w*.76);
  const bay=panel.bays.find(b=>b.ids.includes(item.window));
  let s=item.u*L,y=item.h*f.wall;
  if(bay&&(deck||kind==='awning')){
    s=(bay.left+bay.right)/2;
    radius=Math.max(radius,(bay.right-bay.left)/2+.48);
    y=deck?bay.lo-.48:bay.hi+(bay.ids.length>1?2.56:1.93);
  }
  if(round)s=wrap(s,L);
  const width=mill?1.56:radius;
  const badge=dwarf&&Object.hasOwn(insignia,kind);
  const height=radius*(kind==='standard'?1.75:kind==='brazier'?1.3:1);
  const below=badge?height:clock?radius:mill?1.56:deck?1.92:1.5;
  const above=badge?height:clock?radius:mill?1.56:deck?2.47:.42;
  if(!round&&L>=width*2+.4)s=clamp(s,width+.2,L-width-.2);
  if(!bay&&f.wall>above+below+1.5)y=clamp(y,below+.32,f.wall-above-1.17);
  const reach=mill?radius*1.04:width;
  return {item,panel,s,y,radius,width,below,above,reach,bay,
    depth:badge?.5+radius*(kind==='brazier'?1.6:.75):mill?4.16:clock?2.08:deck?4.08:3.55};
}

function wallGap(a,b,round,L){
  const d=Math.abs(a-b);
  return round?Math.min(d%L,L-d%L):d;
}

function coversPane(m,round,center,half,lo,hi){
  const {s,y,width,below,above,item,panel}=m;
  if(wallGap(center,s,round,panel.side.length)>=width+half+.06)return false;
  // The rail sits in front of the glass. Only its deck needs a free sill.
  const top=item.kind==='balcony'?y+.15:y+above;
  const trim=item.kind==='awning'&&m.bay?.ids.length>1 ? .9 : .25;
  return y-below<hi+trim&&top>lo-.12;
}

export function blocksNewPane(hit,side,s,y){
  const f=hit.display.form,round=f.type==='round';
  const lo=clamp(y-2.25,.5,Math.max(.5,f.wall-5.1));
  return hit.mounts?.some(m=>!roomPart(m.item.kind)&&!m.roof&&m.panel.idx===side&&coversPane(m,round,s,1.88,lo-.3,lo+4.3));
}

function occupied(a,b,round,L){
  const d=wallGap(a.s,b.s,round,L);
  const span=m=>m.item.kind==='mill'?m.reach:m.width;
  const up=m=>m.item.kind==='mill'?m.reach:m.above;
  const down=m=>m.item.kind==='mill'?m.reach:m.below;
  return d<span(a)+span(b)+.22&&a.y+up(a)>b.y-down(b)-.15&&a.y-down(a)<b.y+up(b)+.15;
}
function obstruction(r,m,others,neighbors){
  const {panel,s,y,width,below,above,item,reach,depth}=m,f=r.form,L=panel.side.length;
  const round=f.type==='round',mill=item.kind==='mill';
  if(width*2+.39>L||round&&width>f.w*(item.kind==='clock'?.88:1.35))return '墙面太窄，试试小一号';
  if(y-below<.09||y+above>f.wall-.8)return '这里的高度不够';
  if(mill&&y+(f.support?f.wall*.5:0)<reach+.85)return partLabels.mill+'太低，请往上移或选小号';
  const low=y-below;
  for(const arc of panel.arches){
    if(Math.abs(arc.x-s)<width+arc.radius+.12&&low<arc.spring+arc.radius+1.97)return '请给门和门灯留出空间';
  }
  for(const bay of panel.bays){
    const {left,right,lo,hi}=bay;
    if(coversPane(m,round,(left+right)/2,(right-left)/2,lo,hi))return '这里有窗户，换个位置';
  }
  if(others.some(p=>!roomPart(p.item.kind)&&!p.roof&&p.panel.idx===panel.idx&&occupied(m,p,round,L)))return '和已有装饰重叠了';
  const [x,z]=panel.side.at(s),[nx,nz]=panel.side.normal(s);
  const co=Math.cos(r.yaw),si=Math.sin(r.yaw);
  for(const h of neighbors){
    if(h===r||h.houseId!=null&&h.houseId===r.houseId)continue;
    const dy=(h.baseWorld??0)-(r.baseWorld??0);
    if(dy>y+(mill?reach:above)||dy+h.form.wall+h.form.roof<y-(mill?reach:below))continue;
    if(Math.hypot(h.x-r.x,h.z-r.z)>r.foot+h.foot+reach+depth)continue;
    for(const t of [-reach,-reach*.5,0,reach*.5,reach])for(const d of [mill?3:.4,depth]){
      const u=x+nx*d+nz*t,v=z+nz*d-nx*t;
      if(insideHouse(h,r.x+co*u+si*v,r.z-si*u+co*v,.2))return '旁边的房子挡住了';
    }
  }
  return '';
}

export function mountedParts(r,panels,neighbors){
  const out=[];
  for(const item of partsFor(r.form)){
    if(additions[item.kind]&&panels[item.side]){
      out.push(extraLayout(r.form,panels[item.side],item));continue;
    }
    if(!panels[item.side]||!widths[item.kind]||!widths[item.kind][item.size])continue;
    const m=layout(r.form,panels[item.side],item);
    if(item.original||!obstruction(r,m,out,neighbors))out.push(m);
  }
  return out;
}

// Store normalised coordinates, not a world-space mesh. Shape edits and
// support-floor motion recompute the tangent frame at the attachment point.
export function planPart(hit,selection,neighbors,doors=[]){
  const {display:r,section,point,base,partId,panels,mounts}=hit;
  const f=r.form,{kind,size}=selection,list=partsFor(f);
  if(kind.endsWith('Hall')){
    const hall=kind==='autoHall'?null:kind;
    if(hall==='noHall')return {hall,hint:'点击断开这一层的连廊'};
    const {spans,reason}=planHalls(hit.index,neighbors,doors,hall);
    if(!spans.length)return hall?{hint:reason}:{hall,hint:'恢复自动 · '+reason};
    if((f.hall??null)===hall)return {hint:partLabels[kind]+' · 已连接 '+spans.length+' 栋邻楼'};
    return {hall,spans,hint:partLabels[kind]+' · 点击连接 '+spans.length+' 栋邻楼'};
  }
  const existing=list.find(p=>p.id===partId);
  if(existing){
    if(kind==='remove'||existing.kind===kind)return {remove:partId,hint:'拆下'+partLabels[existing.kind]};
    return {hint:'已有'+partLabels[existing.kind]+'，请先拆除'};
  }
  if(kind==='remove')return {hint:'点击要拆下的装饰'};
  const whole=rooftop(kind)||kind==='basement';
  if(whole){
    const old=list.find(p=>p.kind===kind);
    if(old)return {remove:old.id,hint:'拆下'+partLabels[kind]};
    if(rooftop(kind)&&list.some(p=>rooftop(p.kind)))return {hint:'先拆下当前屋顶模块'};
    if(kind==='basement'&&(f.support||f.stilts>0))return {hint:'地下室需要落地的房屋'};
    if(roomPart(kind)&&Math.min(f.w,f.d)<6.4)return {hint:'请加宽房屋，为楼梯留出空间'};
    if(rooftop(kind)&&neighbors.some(h=>h!==r&&h.form.support?.id===(r.houseId??f.key??("site:"+r.x+","+r.z))))return {hint:'请在顶层安装'};
    const item={id:1+Math.max(0,...list.map(p=>p.id)),side:0,kind,size,u:.5,h:1};
    if(rooftop(kind))item.previous=[f.roof,f.crown];
    return {mount:extraLayout(f,panels[0],item),hint:'＋ '+partLabels[kind]+(roomPart(kind)?' · 再点房屋拆除':'')};
  }
  if(hit.pier||section<1||section>4||point[1]-base>f.wall+.1||point[1]<base)return {hint:'请对准外墙'};
  const round=f.type==='round',side=round?0:section-1,panel=panels[side];
  if(!panel)return {hint:'请对准外墙'};
  const L=panel.side.length,dx=point[0]-r.x,dz=point[2]-r.z,c=Math.cos(r.yaw),sn=Math.sin(r.yaw);
  const x=c*dx-sn*dz,z=sn*dx+c*dz;
  const along=round?wrap(Math.atan2(x,z)*f.w,L):[f.w+x,f.d-z,f.w-x,f.d+z][side];
  let s=Math.round(along*4)/4,y=Math.round((point[1]-base)*4)/4;
  if(round&&Math.min(along,L-along)<.125)s=0;
  if(!round&&Math.abs(s-L/2)<.54)s=L/2;
  const item={id:1+Math.max(0,...list.map(p=>p.id)),side,kind,size,u:clamp(s/L,0,1),h:y/f.wall};
  if(additions[kind]){
    const mount=extraLayout(f,panel,item);
    if(mounts.some(p=>!p.roof&&!roomPart(p.item.kind)&&p.panel.idx===side&&wallGap(p.s,mount.s,round,L)<p.width+mount.width&&p.y-p.below<mount.y+mount.above))return {hint:'此处已有装饰'};
    if(['wheel','fireplace'].includes(kind)&&panel.arches.some(a=>Math.abs(a.x-mount.s)<a.radius+mount.width))return {hint:'请避开门洞'};
    if(['fireplace','chimney','wheel'].includes(kind)&&panel.bays.some(b=>coversPane(mount,round,(b.left+b.right)/2,(b.right-b.left)/2,b.lo,b.hi)))return {hint:'请避开窗户'};
    item.u=mount.s/L;return {mount,hint:'＋ '+partLabels[kind]};
  }
  if((kind==='balcony'||kind==='awning')&&hit.windowId!=null)item.window=hit.windowId;
  if(kind==='awning'){
    const door=panel.arches.find(a=>Math.abs(a.x-s)<a.radius&&y<a.spring+a.radius+2);
    if(door){item.u=wrap(door.x,L)/L;item.h=(door.spring+door.radius+3.54)/f.wall;}
  }
  const mount=layout(f,panel,item);
  const problem=obstruction(r,mount,mounts,neighbors);
  if(problem)return {hint:problem};
  item.u=mount.s/L;item.h=mount.y/f.wall;
  return {mount,hint:'＋ '+partLabels[kind]+(mount.bay?' · 对齐窗户':'')};
}

export function changeParts(form,plan){
  if('hall' in plan)return {...form,hall:plan.hall};
  if(!plan.mount&&plan.remove==null)return null;
  const list=partsFor(form),{landmark:old,...next}=form;
  next.parts=plan.mount?[...list,plan.mount.item]:list.filter(p=>p.id!==plan.remove);
  const added=plan.mount?.item,removed=list.find(p=>p.id===plan.remove);
  if(added?.previous){
    next.roof=added.kind==='attic'?Math.max(26,form.roof):0;
    if(added.kind==='attic')next.crown=.82;
  }else if(removed?.previous)[next.roof,next.crown]=removed.previous;
  return next;
}

export function partFaces(r,base,mount){
  const quads=[],co=Math.cos(r.yaw),si=Math.sin(r.yaw);
  const transform=([x,y,z])=>[x*co+z*si,y,z*co-x*si];
  function emit(kind,verts,n,tone,uv,meta){
    const len=Math.hypot(...n);if(len<1e-7)return;
    const points=verts.map(p=>{const [x,y,z]=transform(p);return [x+r.x,y+base,z+r.z];});
    const normal=transform(n).map(k=>k/len);
    const dist=i=>Math.hypot(...points[i].map((v,j)=>v-points[0][j]));
    const w=dist(1),h=dist(3);
    quads.push({points,kind,normal,tone,uv:uv||[[0,0],[w,0],[w,h],[0,h]],...meta});
  }
  landmark(r.form,base,r,emit,mount);
  return quads;
}
