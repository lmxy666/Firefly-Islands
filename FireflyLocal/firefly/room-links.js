import {gallery} from './gallery.js';
import {houseKey} from './house-storeys.js';
import {separation,partition} from './house-joins.js';
import {demo,classic} from './willow.js';
import {roomFor,arrange,walkable,inside,overlapsLink,starter,furnishVillage} from './room-layout.js';

export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function offset(p,along,side=0){
  const s=Math.sin(p.angle),c=Math.cos(p.angle);
  return {x:p.x+along*s+side*c,z:p.z+along*c-side*s};
}
export function world(h,p){
  return offset({x:h.x,z:h.z,angle:h.yaw},p.z,p.x);
}
// Project both flights onto their longitudinal and lateral axes. A circular
// exclusion zone would also reject useful parallel return flights.
function conflicts(a,b){
  const dx=a.x-b.x,dz=a.z-b.z;
  for(const angle of [a.angle,b.angle]){
    for(const axis of [angle,angle+Math.PI/2]){
      const radius=l=>(Math.abs(Math.cos(axis-l.angle))*l.length+
        Math.abs(Math.sin(axis-l.angle))*l.width)*.5;
      if(Math.abs(dx*Math.sin(axis)+dz*Math.cos(axis))>radius(a)+radius(b)+.33)return false;
    }
  }
  return true;
}
function penalty(r,l){
  const {x,z}=l.landing;
  let score=0;
  for(const g of r.gates)if(dist(g,l)<4.6||dist(g,l.landing)<3.6)score+=60;
  for(const q of r.links){
    if(conflicts(l,q))score+=400;
    if(dist(l.landing,q.landing)<2.4||
       overlapsLink(l,q.landing.x,q.landing.z,.23,.23)||overlapsLink(q,x,z,.23,.23))score+=200;
  }
  return score;
}
export function local(h,p){
  return offset({x:0,z:0,angle:-h.yaw},p.z-h.z,p.x-h.x);
}
function link(r,frame,kind,flip=0){
  const angle=frame.angle-r.pose.yaw+flip;
  const l={...local(r.pose,frame),angle,kind,width:frame.width,length:frame.length,frame};
  l.landing=offset(l,-l.length/2-1.06);
  return l;
}
function sharedDoor(a,b){
  const plane=partition(a.pose,b.pose);
  const {nx,nz}=plane,angle=Math.atan2(-nx,-nz);
  const dot=p=>-nx*p[0]-nz*p[1];
  const high=Math.max(...a.pose.corners.map(dot)),low=Math.min(...b.pose.corners.map(dot));
  const mid=plane.mid??(low+high)*.5;
  const origin={x:-nx*mid,z:-nz*mid,angle};
  function span(r){
    const points=[],v=r.pose.corners;
    // Snapped facades can be a fraction of a unit apart. Sample just
    // inside each hull so an exactly touching, rotated edge is stable.
    const cross=r===a?Math.min(mid,high-1e-6):Math.max(mid,low+1e-6);
    for(let i=0;i<v.length;i++){
      const p=v[i],q=v[(i+1)%v.length],x=dot(p)-cross,y=dot(q)-cross;
      if(x*y>0||Math.abs(x-y)<1e-7)continue;
      const t=x/(x-y);
      points.push(-nz*(p[0]+(q[0]-p[0])*t)+nx*(p[1]+(q[1]-p[1])*t));
    }
    return [Math.min(...points),Math.max(...points)];
  }
  const [x,y]=span(a),[u,v]=span(b);
  const left=Math.max(x,u),right=Math.min(y,v);
  if(!(right-left>1.65))return [];
  const width=Math.min(4.6,right-left-.2);
  const length=Math.max(2.5,Math.abs(a.pose.baseWorld-b.pose.baseWorld)*1.3||0);
  let best=[],score=Infinity;
  for(let i=0;i<=16;i++){
    const t=left+width*.5+(right-left-width)*i/16;
    const frame={...offset(origin,0,t),angle,width,length,first:a.id,edges:[[x-t,y-t],[u-t,v-t]]};
    const l=link(a,frame,'pass'),m=link(b,frame,'pass',Math.PI);
    if(!inside(a,l.landing.x,l.landing.z,.64)||!inside(b,m.landing.x,m.landing.z,.64))continue;
    const cost=penalty(a,l)+penalty(b,m)+Math.abs(8-i);
    if(cost<score){score=cost;best=[l,m];}
  }
  return best;
}
// Stairs depend on both connecting floors, including already placed links
// and any windows or hearths that can intercept a landing.
export function floorShape(r){
  const {x,z,yaw,baseWorld}=r.pose;
  return [r.id,r.round,r.w,r.d,x,z,yaw,baseWorld,r.gates,r.hearths,r.frames,r.links];
}
const flights=new WeakMap();
function flight(a,b){
  const key=JSON.stringify([floorShape(a),floorShape(b)]);
  const cache=flights.get(b.record)??new Map();
  const old=cache.get(b.id);
  if(old?.key===key)return old.steps;
  // join() attaches destinations to new link objects, leaving these
  // template endpoints and their local frames immutable.
  const steps=placeFlight(a,b);
  cache.set(b.id,{key,steps});flights.set(b.record,cache);
  return steps;
}
// Search in upper-floor coordinates, then transform both ends of the
// flight into each room. The upper landing is beyond the last tread.
function placeFlight(a,b){
  const rise=b.pose.baseWorld-a.pose.baseWorld;
  let best=[],score=Infinity;
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2,span=i%2?b.d:b.w,depth=i%2?b.w:b.d;
    const width=Math.min(3.65,span*.49),extent=Math.max(0,span*.96-width/2-1);
    const lane=Math.min(extent,width/2+.27);
    for(const side of [extent,-extent,.72*extent,-.72*extent,.46*extent,-.46*extent,lane,-lane,0]){
      const end=b.round?Math.sqrt(Math.max(0,(depth-.75)**2-(Math.abs(side)+width/2)**2)):depth-.75;
      const length=Math.min(Math.max(5,rise*.93||12),end*2-4.65);
      if(length<1.6)continue;
      const center=offset({x:0,z:0,angle},0,side);
      const frame={...world(b.pose,center),angle:angle+b.pose.yaw,width,length,rise};
      const l=link(a,frame,'up'),m=link(b,frame,'down',Math.PI);
      if(!inside(a,l.landing.x,l.landing.z,.67)||!inside(b,m.landing.x,m.landing.z,.67))continue;
      // A window sill or hearth can catch the approach just before the ramp.
      const blocked=(room,link)=>[.29,.64,1.06].some(t=>{
        const p=offset(link,-length/2-t);
        return !walkable(room,[],p.x,p.z);
      });
      const cost=penalty(a,l)+penalty(b,m)+(blocked(a,l)||blocked(b,m)?350:0)-Math.abs(side)*.58-length*.83+(i===2?-1:0)
        +(b.round&&Math.abs(side)<lane?8:0);
      if(cost<score){best=[l,m];score=cost;}
    }
  }
  return best;
}
// Cache only generated arrangements. Each live network still owns its items
// and new doors, stairs or wall furniture invalidate precisely that room.
const plans=new WeakMap();
function villageItems(r){
  const record=r.record;
  const key=JSON.stringify([r.level,r.w,r.d,r.pose.form,r.links,r.gates,r.part?.kind]);
  const cache=plans.get(record)??new Map();
  // Keep the previous plan for undo as well as the current one.
  const versions=cache.get(r.id)??[];
  const previous=versions.find(p=>p.key===key);
  if(previous)return previous.items.map(p=>({...p}));
  const items=furnishVillage(r);
  versions.unshift({key,items:items.map(p=>({...p}))});
  if(versions.length>2)versions.pop();
  cache.set(r.id,versions);
  plans.set(record,cache);
  return items;
}
export function connectRooms(houses){
  const rooms=new Map(),byDoor=new Map();
  const shown=houses.shown||houses.records;
  const records=houses.walkBatch?.().records||houses.records;
  for(const [i,h] of shown.entries()){
    if(!h.form)continue;
    const id=houseKey(h),doors=houses.doors[i]||[];
    const r={...roomFor(h.form,doors),id,pose:h,record:records[i],links:[],doors};
    rooms.set(id,r);
    doors.forEach((d,j)=>byDoor.set(d,{room:r,gate:r.gates[j]}));
  }
  const all=[...rooms.values()];
  function join(a,b,l,m){
    if(!l||!m)return;
    a.links.push({...l,to:b.id,index:b.links.length});
    b.links.push({...m,to:a.id,index:a.links.length-1});
  }
  for(const [i,a] of all.entries()){
    let parent=rooms.get(a.pose.form.support?.id);
    a.level=1;a.root=a.id;
    while(parent&&a.level<=all.length){a.level++;a.root=parent.id;parent=rooms.get(parent.pose.form.support?.id);}
    const cliff=rooms.get(a.root)?.pose.form.quarry;
    const hall=cliff&&({archive:'石刻藏书殿',mint:'霜晶铸币所',guild:'石匠会馆',beacon:'山脊灯楼',vault:'赤铜宝库',foundry:'熔炉工坊'})[cliff];
    const home=rooms.get(a.root)?.pose.form.royal;
    const name=home&&({palace:'白金圣宫',wing:a.pose.x<320?'月桂宴厅':'晨星宴厅',library:'风歌藏书阁',
      choir:'七弦厅',spire:'星辰塔',minaret:'月影塔',sentinel:'守卫塔',school:'天穹学宫',
      westGate:'新月西门',eastGate:'新月东门',pavilion:'临湖亭',needle:'星灯塔',sidehall:'圣宫侧殿'})[home];
    const court=rooms.get(a.root)?.pose.form.celestial;
    const plaque=court&&({palace:'凌霄宝殿',tower:'星阙',gate:'天门楼',archive:'藏经阁',hall:'云中殿',shrine:'问道堂',
      tea:'听雨茶楼',pavilion:'观云阁',pagoda:'镇云塔',house:'山居'})[court];
    const dark=rooms.get(a.root)?.pose.form.noctis;
    const legend=dark&&({keep:'蔷薇王庭',wing:a.pose.x<380?'赤月西翼':'黑曜东翼',abbey:'守夜圣堂',library:'黑暗图书馆',scriptorium:'缮写室',chapel:'小礼拜堂',watch:'守望塔',belfry:'古钟楼',mausoleum:'陵寝',tower:'夜巡高塔',gate:'门卫室',house:'暮巷宅邸',villa:'血梅公馆',tavern:'旅人夜馆'})[dark];
    a.title=(legend||plaque||name||hall||((a.round?'圆塔':'方楼')+' '+(i+1)))+' · '+a.level+' 层';
  }
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
    const a=all[i],b=all[j],p=a.pose,q=b.pose;
    const frame=gallery(p,q,shown,a.doors,b.doors,false);
    if(frame){
      frame.first=a.id;
      join(a,b,link(a,frame,'pass'),link(b,frame,'pass',Math.PI));
      continue;
    }
    if(a.level!==b.level||Math.abs((p.baseWorld??0)-(q.baseWorld??0))>5||
      dist(p,q)>p.foot+q.foot+1||separation(p,q).gap>.18)continue;
    join(a,b,...sharedDoor(a,b));
  }
  for(const b of all){
    const a=rooms.get(b.pose.form.support?.id);
    if(a)join(a,b,...flight(a,b));
  }
  for(const parent of all.slice()){
    const {pose}=parent,f=pose.form;
    for(const part of f.parts||[]){
      const below=part.kind==='basement';
      if(!below&&part.kind!=='attic')continue;
      if(below&&(f.support||f.stilts))continue;
      const w=f.w*(below?.94:.69),d=f.d*(below?.94:.78);
      const id=parent.id+'@'+part.kind;
      const form={type:f.type,w,d:parent.round?w:d,wall:below?10:8.45,roof:0,windows:[],key:id,
        furniture:part.furniture,villageLayout:!part.furniture};
      const extra={...roomFor(form,[]),id,record:parent.record,part,doors:[],links:[],
        root:parent.root,level:parent.level+(below?-1:1),title:parent.title.split(' · ')[0]+(below?(f.noctis?' · 地下墓穴':' · 地下室'):' · 阁楼'),
        pose:{...pose,houseId:id,form,baseWorld:pose.baseWorld+(below?-10:f.wall+.11)}};
      const [a,b]=below?[extra,parent]:[parent,extra],steps=flight(a,b);
      if(!steps.length)continue;
      join(a,b,...steps);rooms.set(id,extra);all.push(extra);
    }
  }
  for(const r of all){
    // Reservation identity belongs to an instance, even for a repeated plan.
    const f=r.pose.form;
    // Upgrade only untouched layouts in older Willow saves. Explicit empty
    // rooms and all custom furnishings keep their original arrangement.
    const stock=demo&&!classic&&f.villageLayout===undefined&&f.furniture?.length&&
      JSON.stringify(f.furniture)===JSON.stringify(starter(roomFor(f,[])));
    if(f.villageLayout&&!f.furniture||stock){
      r.items=villageItems(r);r.spare=[];
    }else Object.assign(r,arrange(r,(f.furniture||[]).map(p=>({...p}))));
    if(r.group)continue;
    const group=r.group=[r];
    for(const a of group)for(const l of a.links){
      const b=rooms.get(l.to);if(!b.group){b.group=group;group.push(b);}
    }
  }
  return {rooms,byDoor};
}
