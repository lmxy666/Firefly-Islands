// Full footprints in house-local units. Quarter turns keep the placement
// and first-person collision rules identical for every piece.
import {nocturne} from './night-map.js';
import {yun} from './yun-map.js';
import {throne} from './throne.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
export const furniture={
  bed:['单人床',5.8,8.8],table:['餐桌',5.4,5.4],chair:['木椅',2.9,3],
  sofa:['沙发',7.4,3.9],shelf:['书柜',5.6,2.3],chest:['边柜',4.5,2.4],
  lamp:['落地灯',2.7,2.7],plant:['盆栽',2.6,2.6],rug:['地毯',9,6.5]
};
if(nocturne){
  const names={bed:'绯绒棺床',table:'黑橡木桌',chair:'尖拱椅',sofa:'赤绒长榻',shelf:'禁书架',chest:'石匣',lamp:'三枝烛台',plant:'黑蔷薇',rug:'血月织毯'};
  for(const [key,name] of Object.entries(names))furniture[key][0]=name;
  furniture.bed[1]=5.18;furniture.bed[2]=8.51;
}
if(yun){
  const names={bed:'架子床',table:'茶案',chair:'圈椅',sofa:'罗汉榻',shelf:'藏书架',chest:'漆木柜',lamp:'宫灯',plant:'盆竹',rug:'莲纹毯'};
  for(const [key,name] of Object.entries(names))furniture[key][0]=name;
}
if(dwarf){
  for(const [key,name] of Object.entries({bed:'铜脊床',table:'八角酒桌',chair:'高背椅',sofa:'赤绒长椅',shelf:'铁箍书柜',chest:'铆钉箱',lamp:'炉晶灯',plant:'晶石盆景',rug:'菱纹毯'}))furniture[key][0]=name;
}
if(elf){
  for(const [key,name] of Object.entries({bed:'银木雕花床',table:'星象圆桌',chair:'藤纹椅',sofa:'羽翼沙发',shelf:'月桂书架',chest:'观星柜',lamp:'月晶吊灯',plant:'月光花',rug:'星轨毯'}))furniture[key][0]=name;
}
export function bounds(p){
  const [,a,b]=furniture[p.kind];
  return p.turn%2?[b/2,a/2]:[a/2,b/2];
}
export function roomFor(f,doors){
  const round=f.type==='round',w=f.w,d=f.d;
  const gates=doors.map(({side,s})=>{
    if(round)return {x:(w-1)*Math.sin(s/w),z:(w-1)*Math.cos(s/w),angle:s/w};
    const x=[s-w,w-1,w-s,1-w][side],z=[d-1,d-s,1-d,s-d][side];
    return {x,z,angle:side*Math.PI/2};
  });
  // Omit glass hidden by a road-generated exterior door, including a
  // doorway straddling the parameter seam on a round tower. Keeping half
  // a projecting sill here also blocks the last step into the room.
  const windows=(f.windows||[]).filter(win=>{
    if(win.surface!=='wall')return false;
    const span=round?2*Math.PI*w:2*(win.side%2?d:w);
    return !doors.some(door=>{
      if(!round&&win.side!==door.side)return false;
      const delta=Math.abs(win.u*span-door.s);
      const gap=round?Math.min(delta,span-delta):delta;
      return gap<(door.width??2.9)+1.85;
    });
  });
  const room={w,d,round,gates,windows};
  room.hearths=(f.parts||[]).filter(p=>p.kind==='fireplace').map(p=>{
    const a=round?p.u*Math.PI*2:p.side*Math.PI/2,t=2*p.u-1;
    const c=Math.cos(a),s=Math.sin(a);
    return {a,s,c,x:round?w*s:[t*w,w,-t*w,-w][p.side],z:round?w*c:[d,-t*d,-d,t*d][p.side]};
  });
  room.frames=windowFrames(room,.53);
  return room;
}
// The projecting curtains, sash and sill sit in front of the wall. Use
// the same tangent frame for the mesh, furniture and walking clearance.
export function windowFrames(room,inset=0){
  const w=room.w-inset,d=room.d-inset,tau=2*Math.PI;
  return room.windows.map(win=>{
    const a=room.round?win.u*tau:win.side*Math.PI/2,t=win.u*2-1;
    const s=Math.sin(a),c=Math.cos(a);
    const x=room.round?w*s:[t*w,w,-t*w,-w][win.side],z=room.round?w*c:[d,-t*d,-d,t*d][win.side];
    const span=room.round?tau*w:(win.side%2?d:w)*2;
    const roomLeft=room.round?Infinity:span*Math.min(win.u,1-win.u);
    const gap=room.windows.reduce((min,other)=>{
      if(win===other||(!room.round&&win.side!==other.side))return min;
      const du=Math.abs(win.u-other.u);
      return Math.min(min,span*(room.round?Math.min(du,1-du):du));
    },Infinity);
    const width=Math.max(1.28,Math.min(3.64,w*.63,gap-.49,2*roomLeft-.6));
    const curtains=gap>width+1.91&&roomLeft>width/2+1.24;
    const scale=Math.min(room.w,room.d)<=7 ? .42 : 1;
    return {a,x,z,s,c,width,curtains,scale};
  });
}
function atWindow(room,x,z,w,d,depth){
  if(room.hearths?.some(f=>{
    const u=x-f.x,v=z-f.z;
    return -(u*f.s+v*f.c)<3.48+w*Math.abs(f.s)+d*Math.abs(f.c)&&Math.abs(u*f.c-v*f.s)<2.82+w*Math.abs(f.c)+d*Math.abs(f.s);
  }))return true;
  return room.frames?.some(f=>{
    const dx=x-f.x,dz=z-f.z;
    const inward=-dx*f.s-dz*f.c;
    if(inward>.24+(depth-.24)*f.scale+w*Math.abs(f.s)+d*Math.abs(f.c))return false;
    const edge=f.width/2+(f.curtains ? .7 : .36);
    return Math.abs(dx*f.c-dz*f.s)<edge+w*Math.abs(f.c)+d*Math.abs(f.s);
  });
}
export function inside(room,x,z,pad=0){
  return room.round?Math.hypot(x,z)+pad<room.w-.57:Math.abs(x)+pad<room.w-.55&&Math.abs(z)+pad<room.d-.55;
}
export function blocked(room,items,p,skip=-1){
  const [a,b]=bounds(p);
  if(!inside(room,Math.abs(p.x)+a,Math.abs(p.z)+b))return '放不下，试试靠里一点';
  if(p.kind!=='rug'&&atWindow(room,p.x,p.z,a,b,1.38))return '请给窗台留出空间';
  if(room.links?.some(l=>overlapsLink(l,p.x,p.z,a,b)))return '请留出楼梯和通道';
  if(p.kind!=='rug'&&room.gates.some(g=>Math.hypot(Math.max(0,Math.abs(g.x-p.x)-a),Math.max(0,Math.abs(g.z-p.z)-b))<2.4))return '给门口留点空间';
  if(items.some((q,i)=>{
    if(i===skip||(q.kind==='rug')!==(p.kind==='rug'))return false;
    const [c,d]=bounds(q);
    return Math.abs(q.x-p.x)<a+c+.06&&Math.abs(q.z-p.z)<b+d+.06;
  }))return '这里已有家具';
  return '';
}
export function overlapsLink(l,x,z,a,b){
  const s=Math.sin(l.angle),c=Math.cos(l.angle),dx=x-l.x,dz=z-l.z;
  const side=Math.abs(c*dx-s*dz),along=s*dx+c*dz;
  if(l.kind==='pass'&&along+Math.abs(a*s)+Math.abs(b*c)>-.41)return true;
  return side<l.width/2+Math.abs(a*c)+Math.abs(b*s)&&
    Math.abs(along+(l.kind==='pass'?1:.72))<l.length/2+1.42+Math.abs(a*s)+Math.abs(b*c);
}
// Match the stepped underside and sloping side beams in house-world.
// Check the downhill edge of the head, including the camera near plane.
export const stairSteps=rise=>Math.max(6,Math.ceil(rise/.73));
function underFlight(l,along,side,extra=0){
  const rise=l.frame?.rise;
  if(!(rise>0))return false;
  const n=stairSteps(rise),run=along+l.length/2-.38;
  const tread=Math.floor((run-.013)*n/l.length);
  const head=5.24+.36+extra;
  if(tread*rise/n-.645<head)return false;
  const pitch=rise/l.length;
  return side<l.width/2-.49||run*pitch-.37-.475*Math.hypot(1,pitch)>head;
}
export function roomHeadroom(room,x,z){
  let cap=Math.max(0,Math.min(3,(room.pose.form.wall??10)-6.25));
  for(const l of room.links){
    if(l.kind!=='up')continue;
    const s=Math.sin(l.angle),c=Math.cos(l.angle),u=x-l.x,v=z-l.z;
    const side=Math.abs(c*u-s*v),along=s*u+c*v;
    if(side>l.width/2+.25||Math.abs(along)>l.length/2+.2)continue;
    while(cap>0&&!underFlight(l,along,side,cap))cap=Math.max(0,cap-.2);
  }
  return cap;
}
export function walkable(room,items,x,z){
  if(!inside(room,x,z,.63))return false;
  // The partition cutter also removes any sash across its opening.
  // Leave the short approach clear up to the point the ramp takes over.
  if(atWindow(room,x,z,.33,.33,1.28)&&!room.links?.some(l=>{
    if(l.kind!=='pass')return false;
    const dx=x-l.x,dz=z-l.z,c=Math.cos(l.angle),s=Math.sin(l.angle);
    return Math.abs(dx*c-dz*s)<l.width/2-.38&&Math.abs(dx*s+dz*c)<l.length/2+1.1;
  }))return false;
  return !room.links?.some(l=>{
    const s=Math.sin(l.angle),c=Math.cos(l.angle),dx=x-l.x,dz=z-l.z;
    const side=Math.abs(c*dx-s*dz),along=s*dx+c*dz;
    if(l.kind==='pass'&&along>-.41)return true;
    if(side>=l.width/2+.22||Math.abs(along)>=l.length/2+.17)return false;
    return l.kind!=='up'||!underFlight(l,along,side);
  })&&items.every(p=>{
    if(p.kind==='rug')return true;
    const [a,b]=bounds(p);
    return Math.abs(x-p.x)>a+.52||Math.abs(z-p.z)>b+.52;
  });
}
// Match the integer floor cells used by home-life. Cache only the empty
// floor: a dragged chair changes the mask, never the walls or the openings.
const floors=new WeakMap();
function floorGrid(room){
  const w=Math.ceil(room.w)+1,d=Math.ceil(room.d)+1,stride=w*2+1;
  const idx=(x,z)=>x+w+(z+d)*stride;
  const grid=new Uint8Array(stride*(d*2+1));
  let total=0;
  for(let z=1-d;z<d;z++)for(let x=1-w;x<w;x++){
    if(walkable(room,[],x,z)){grid[idx(x,z)]=1;total++;}
  }
  const queue=new Int32Array(total),scratch=new Uint8Array(grid.length);
  function flood(cells,k){
    let end=1;queue[0]=k;cells[k]=2;
    for(let i=0;i<end;i++){
      const p=queue[i];
      // floorGrid has a solid one-cell border on all four sides.
      if(cells[p+1]===1){cells[p+1]=2;queue[end++]=p+1;}
      if(cells[p-1]===1){cells[p-1]=2;queue[end++]=p-1;}
      if(cells[p+stride]===1){cells[p+stride]=2;queue[end++]=p+stride;}
      if(cells[p-stride]===1){cells[p-stride]=2;queue[end++]=p-stride;}
    }
    return end;
  }
  // Tiny wedges behind round stairwells may already be inaccessible.
  // Only test the usable floor, before and after placing each piece.
  let main=[];
  for(let k=0;k<grid.length;k++)if(grid[k]===1){
    const end=flood(grid,k);
    if(end>main.length)main=queue.slice(0,end);
  }
  total=main.length;
  grid.fill(0);
  for(const k of main)grid[k]=1;
  const exits=[...(room.links||[]).map(l=>l.landing),
    ...room.gates.map(g=>({x:g.x-1.9*Math.sin(g.angle),z:g.z-1.9*Math.cos(g.angle)}))];
  const doors=exits.map(p=>{
    const cells=[];
    for(let z=Math.ceil(p.z-2.3);z<=p.z+2.3;z++)for(let x=Math.ceil(p.x-2.3);x<=p.x+2.3;x++){
      if(Math.abs(x)>=w||Math.abs(z)>=d||!grid[idx(x,z)])continue;
      if(Math.hypot(x-p.x,z-p.z)<2.25)cells.push(idx(x,z));
    }
    return cells;
  }).filter(a=>a.length);
  function connected(items){
    const cells=scratch;
    cells.set(grid);
    let count=total;
    for(const p of items){
      if(p.kind==='rug')continue;
      const [a,b]=bounds(p);
      for(let z=Math.ceil(p.z-b-.52);z<=p.z+b+.52;z++)for(let x=Math.ceil(p.x-a-.52);x<=p.x+a+.52;x++){
        const k=idx(x,z);
        if(cells[k]){cells[k]=0;count--;}
      }
    }
    if(count<Math.min(total,Math.max(9,total*.29)))return false;
    for(let k=0;k<cells.length;k++){
      if(cells[k]!==1)continue;
      const end=flood(cells,k);
      if(end>=count-3&&end>=count*.85){
        for(let i=0;i<end;i++)cells[queue[i]]=3;
        return doors.every(group=>group.some(j=>cells[j]===3));
      }
      if(end>3)return false;
    }
    return false;
  }
  return connected;
}
export function accessible(room,items){
  if(!floors.has(room))floors.set(room,floorGrid(room));
  return floors.get(room)(items);
}
export function placementWarning(room,items,p,skip=-1){
  const issue=blocked(room,items,p,skip);
  if(issue||p.kind==='rug')return issue;
  const others=skip<0?items:items.filter((_,i)=>i!==skip);
  return accessible(room,[...others,p])?'':'请保留门口、楼梯和家具之间的通道';
}
// When a building shrinks, find a new spot for each displaced item.
// Pieces that no longer fit stay in the save until space is available.
export function nearest(room,items,p,test=q=>!blocked(room,items,q)){
  if(test(p))return p;
  let best=null,dist=Infinity;
  // Test the nearest possible offsets before doing a flood fill for far
  // corners. Ties keep the old row-major order, including fractional drags.
  const w=Math.floor(room.w),d=Math.floor(room.d);
  const u=Math.min(w,Math.max(-w,Math.round(p.x)))||0,v=Math.min(d,Math.max(-d,Math.round(p.z)))||0;
  function check(x,z){
    const delta=(x-p.x)**2+(z-p.z)**2;
    if(delta>dist||delta===dist&&best&&(z>best.z||z===best.z&&x>=best.x))return;
    const q={...p,x,z};
    if(test(q)){best=q;dist=delta;}
  }
  if(u!==p.x||v!==p.z)check(u,v);
  const end=Math.max(w+Math.abs(u),d+Math.abs(v));
  for(let k=1;k<=end&&(k-.5)**2<=dist;k++){
    const left=u-k,right=u+k,top=v-k,bottom=v+k;
    for(let x=Math.max(left,-w);x<=Math.min(right,w);x++){
      if(top>=-d)check(x,top);
      if(bottom<=d)check(x,bottom);
    }
    for(let z=Math.max(top+1,-d);z<=Math.min(bottom-1,d);z++){
      if(left>=-w)check(left,z);
      if(right<=w)check(right,z);
    }
  }
  return best;
}
export function arrange(room,stored){
  const items=[],spare=[];
  for(const p of stored){
    if(!Object.hasOwn(furniture,p.kind)||![p.x,p.z,p.turn].every(Number.isFinite))continue;
    const spot=nearest(room,items,p);
    if(spot)items.push(spot);else spare.push(p);
  }
  return {items,spare};
}
// Willow rooms are furnished only after doors, partitions and stairs have
// claimed their space. Keep the default rooms editable just like user builds.
export function furnishVillage(r){
  const items=[];
  const passage=r.links.filter(l=>l.kind==='pass').length;
  const narrow=Math.min(r.w,r.d)<8.2||passage>=2||r.links.length+r.gates.length>=4;
  const kind=r.pose.form.landmark;
  const study=[['chair',-.36,-.22,1],['shelf',-.20,-.76],['lamp',-.62,-.38],['plant',.45,-.4]];
  const bedroom=[['bed',-.47,-.24],['chest',.42,-.6],['lamp',-.09,-.66],['chair',.42,.18,3],['rug',0,.23]];
  const lounge=[['sofa',-.16,-.52],['table',-.16,.08],['chair',.48,.08,3],['rug',-.16,.08],['lamp',-.63,-.45],['plant',.52,-.45]];
  const hall=[['plant',-.6,.55],['lamp',.55,.55],['chest',0,-.65],['chair',.5,-.42,3]];
  const cellar=[['shelf',-.34,-.81],['chest',.26,-.76],['lamp',-.64,-.38],['table',0,.1],['chair',.46,.1,3],['chest',.63,.62]];
  // The arcade is a public entrance. Keep the stair visible from the door
  // and let the upper bedroom handle sleeping instead of duplicating the bed.
  const reception=r.pose.form.parts?.some(a=>a.kind==='arcade')&&r.links.some(l=>l.kind==='up');
  const sitting=[['sofa',.52,-.52],['table',.54,.08],['rug',.5,.03],['chair',-.54,.29,1],['lamp',-.67,.6],['plant',.69,-.62]];
  const feast=[['rug',.23,-.18],['sofa',.24,-.69],['table',.23,-.18],['chair',.50,-.18,3],
      ['chair',.23,.19,2],['lamp',.58,-.61],['shelf',-.19,-.79],['plant',-.68,.57],
      ['chest',.7,.44,3],['lamp',-.23,.61]];
  const court=throne&&!r.part&&r.pose.form.court;
  const council=[['rug',0,0],['table',0,0],['table',.32,0],['table',-.32,0],
    ...[-1,1].flatMap(i=>[['lamp',i*.69,.48],['shelf',i*.68,-.78],['chair',i*.32,.32,2],['chair',i*.32,-.32]])];
  const audience=[['chair',0,-.7],['rug',0,-.54],['rug',0,-.05],['rug',0,.45],
    ...[-1,1].flatMap(i=>[['lamp',i*.17,-.67],['lamp',i*.27,.66],['plant',i*.33,-.72],
      ['sofa',i*.44,-.18,i===1?3:1],['sofa',i*.44,.39,i===1?3:1],['shelf',i*.58,-.81]])];
  const vault=[['rug',0,0],['lamp',0,-.67],...[-1,1].flatMap(i=>[['plant',i*.61,-.4],['chest',i*.27,-.61],['chest',i*.54,.36],['lamp',i*.33,.6]])];
  const royal=elf&&!r.part?r.pose.form.royal:'';
  const conservatory=[['table',0,-.06],['rug',0,-.06],...[-1,1].flatMap(i=>[
    ['chair',.256*i,-.06,i===1?3:1],['lamp',i*.63,-.64],['shelf',i*.36,-.82],
    ['shelf',i*.76,-.08,i===1?3:1],['plant',i*.73,.51],['chair',i*.4,.53,2]
  ])];
  const cityPlan=royal==='palace'&&!r.round?(r.level===1?audience:council):
    !r.round&&(royal==='library'||royal==='school')?conservatory:
    royal==='wing'&&!r.round&&!r.pose.form.support?feast:
    (!r.round&&royal==='choir')?[...study,['rug',0,.1],['plant',-.64,.53],['lamp',.62,.3]]:null;
  const palace=r.pose.form.celestial;
  // The audience hall has a long central runner. The side tables and
  // banquettes face across it, well away from the approach to the gallery.
  const receptionHall=[
    ['sofa',0,-.81],['table',0,-.457],['rug',0,-.47],['rug',0,.05],['rug',0,.51],
    ...[-1,1].flatMap(i=>[
      ['lamp',i*.252,-.76],['chest',i*.507,-.776],['plant',i*.418,.68],
      ['chair',i*.42,-.282,i===1?3:1],['table',i*.486,.073],
      ['chair',i*.486,.408,2],['shelf',i*.877,-.33,i===1?3:1]
    ])
  ];
  const teaHouse=[['table',-.05,.06],['rug',-.05,.06],['sofa',-.08,-.63],
    ['chair',.6,.055,3],['lamp',.59,-.59],['chest',-.52,.498],['plant',-.62,-.64]];
  const yunPlan=yun&&!r.part&&!r.round&&(
    palace==='palace'?(r.level===1?receptionHall:r.level===2?council:conservatory):
    palace==='archive'?conservatory:
    palace==='tea'||palace==='hall'&&r.level===1&&r.w>11?teaHouse:
    palace==='house'&&Math.min(r.w,r.d)>=7&&!narrow?bedroom:null);
  const noctis=r.pose.form.noctis;
  function haunt(){
    const lamps=[['lamp',-.71,.53],['lamp',.71,.53]];
    const sleep=[['bed',-.49,-.29],['chest',.5,-.73],['lamp',-.055,-.69],['rug',.24,.32],
      ['chair',.48,-.1,3],['shelf',.76,.22,3]];
    if(r.part?.kind==='basement'||noctis==='mausoleum'){
      const sep=r.w>14?.54:.43;
      // A central aisle separates opposing sarcophagi. The same placement
      // check as the editor leaves the stair-foot landing accessible.
      return [...[-1,1].flatMap(k=>[['bed',k*sep,-.45],['bed',k*sep,.4]]),
        ...lamps,['rug',0,-.26],['chest',0,-.81],['lamp',-.77,-.34]];
    }
    if(noctis==='library'||noctis==='scriptorium'){
      return [...[-1,1].flatMap(k=>[['shelf',k*.44,-.84],['shelf',k*.851,.29,k>0?3:1],['shelf',k*.851,-.38,k>0?3:1]]),
        ['table',0,0],['rug',0,.04],['chair',.34,.03,3],['chair',-.34,.03,1],...lamps];
    }
    if(noctis==='keep'&&r.level===1)return audience;
    if(noctis==='abbey')return [['rug',0,.41],['rug',0,-.27],['table',0,-.64],
      ...[-1,1].flatMap(k=>[['lamp',.24*k,-.63],['sofa',k*.481,-.16,2],['sofa',k*.481,.21,2],['lamp',k*.71,.64],['chest',k*.68,-.714]])];
    if(noctis==='tavern'&&r.level===1)return lounge;
    // Preserve an open vista from the vaulted galleries. The court wings
    // receive visitors, and a shrine or reading desk replaces a bed in
    // the chapels and in passage towers. Edited household layouts win.
    if(noctis==='chapel')return [
      ['table',0,-.63],['rug',0,-.143],['rug',0,.49],
      ...[-1,1].flatMap(s=>[['lamp',s*.395,-.595],['chair',s*.43,.41,2],['plant',s*.71,.68]])];
    if(noctis==='wing')return [
      ['rug',0,.01],['sofa',0,-.64],['table',0,-.155],...lamps,
      ['chair',-.32,.165,2],['chair',.32,.165,2],['chest',-.62,-.61],['plant',.64,-.51]];
    if((noctis==='tower'||noctis==='belfry')&&r.links.some(l=>l.frame.corridor))
      return [['rug',0,.15],['shelf',0,-.7],['lamp',-.47,-.55],['chair',0,.46,2],['chest',-.45,.18,1]];
    if(noctis==='keep'||noctis==='belfry')return [
      ['bed',-.53,-.42],['bed',.54,-.42],...lamps,['chair',.31,.04,3],['rug',0,.19],['chest',0,-.72]];
    if(r.round)return [['bed',-.32,-.19],['lamp',.1,-.54],['rug',.11,.31],['chair',.51,.1,3]];
    return sleep;
  }
  const plan=nocturne?haunt():(yunPlan||cityPlan)?(yunPlan||cityPlan):court==='throne'?audience:court==='council'?council:court==='vault'?vault:dwarf&&!r.round&&!r.part&&r.w>=16&&r.d>=13?feast:reception?sitting:r.pose.form.guestRoom&&!r.part&&!narrow&&Math.min(r.w,r.d)<11?bedroom:r.part?.kind==='basement'?cellar:r.part?.kind==='attic'?bedroom:kind==='clock'?study:kind==='mill'?lounge:narrow?hall:
    r.level>1?bedroom:r.round?study:Math.min(r.w,r.d)>=11?
    [['bed',-.68,-.48],['shelf',-.05,-.82],...lounge]:lounge;
  const exits=[...r.links.map(l=>l.landing),...r.gates];
  for(const [kind,u,v,turn=0] of plan){
    const desired={kind,x:Math.round(r.w*u),z:Math.round(r.d*v),turn};
    for(const rotation of [turn,(turn+1)%4]){
      const candidate=nearest(r,items,{...desired,turn:rotation},p=>{
        if(blocked(r,items,p))return false;
        if(kind==='rug')return true;
        if(nocturne&&kind==='lamp'&&(r.part?.kind==='basement'||noctis==='mausoleum')&&Math.abs(p.x)<Math.min(r.w*.45,3.8))return false;
        const [w,d]=bounds(p);
        if(r.gates.some(g=>{
          const s=Math.sin(g.angle),c=Math.cos(g.angle);
          return Math.abs(g.x-3.45*s-p.x)<w+1.38&&Math.abs(g.z-3.45*c-p.z)<d+1.38;
        }))return false;
        return !exits.some(e=>Math.abs(e.x-p.x)<w+1.48&&Math.abs(e.z-p.z)<d+1.48)
          &&accessible(r,[...items,p]);
      });
      if(candidate){items.push(candidate);break;}
      if(kind!=='bed'&&kind!=='chest'&&kind!=='shelf'&&kind!=='sofa'&&kind!=='rug')break;
    }
  }
  return items;
}

export function starter(r){
  const area=4*r.w*r.d*(r.round?Math.PI/4:1);
  const plan=area<160?[['chair',-.3,-.43],['lamp',.48,-.5],['plant',-.46,.28]]:
    area<450?[['rug',0,.24],['sofa',0,-.52],['table',0,.14],['lamp',-.58,-.34],['plant',.58,-.32]]:
    [['rug',0,.16],['bed',-.68,-.48],['shelf',-.05,-.85],['sofa',.53,-.65],
    ['table',0,.16],['chair',-.34,.17,1],['plant',.82,-.32],['lamp',-.35,-.67],['chest',.74,.43,3]];
  const items=[];
  for(const [kind,u,v,turn=0] of plan){
    const p=nearest(r,items,{kind,x:Math.round(u*r.w),z:Math.round(v*r.d),turn},p=>!placementWarning(r,items,p));
    if(p)items.push(p);
  }
  return items;
}
