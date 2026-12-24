import {rooftop,extraLayout,isPlatform} from './architecture.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
import {nocturne} from './night-map.js';
import {vaultRoof,gothicRail,gothicFront,cathedralDoor} from './night-masonry.js';
import {yun} from './yun-map.js';
import {roofDimensions,sweptRoof,timberFront,lacquerDoor,chinaRail} from './yun-timber.js';
import {GOLD,IVORY,PALE,STAR,arcade,archTrim,mount as jewel,leafVault,tier,curvedRoof} from './elf-joinery.js';
import {cast,foundryRoof} from './foundry.js';
import {hammerwing} from './hammerwing.js';
import {mountedParts,partFaces,partsFor,planPart,changeParts} from "./facade-parts.js";
import {reliefQuads} from "./wall-relief.js";
import {houseVolumes,insideHouse,joinOffset,joinModels,partition} from "./house-joins.js";
import {galleryFaces} from './gallery.js';
import {facadeWindows,windowAt,windowEdit} from "./house-windows.js";
import {houseRoofTiles} from "./roof-tiles.js";
import {finishCodes} from "./house-finishes.js";
import {createFinishPanel} from "./house-palette.js";
const tau=Math.PI*2;
const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(n=>n/l);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const diff=(a,b)=>a.map((x,i)=>x-b[i]);

export function houseShape(record,changes={}){
  const [w,d]=record.half;
  return {type:'square',w,d,wall:Math.max(12,w*1.18),roof:w*.94,crown:.29,...record.form,...changes};
}
export function initialHouseForm(record,type){
  const w=record.half[0];
  const form=houseShape(record,type==='round'?{type,w:w*.79,d:w*.79,wall:w*1.55,roof:w*1.05,crown:.025}:{type});
  if(dwarf&&!form.finish)form.finish={wall:'stone',paint:'natural',roof:'copper'};
  if(nocturne){
    form.finish??={wall:'stone',paint:'natural',roof:'slate'};
    form.wall*=type==='round'?1.34:1.16;
    form.roof*=type==='round'?1.86:1.45;
    form.crown=type==='round'?.024:.64;
  }
  if(yun){
    form.finish??={wall:'plaster',paint:'natural',roof:'copper'};
    form.crown=type==='round'?.028:.46;
    form.roof*=.86;
  }
  if(elf){
    form.finish??={wall:'plaster',paint:'natural',roof:'auto'};
    form.wall*=type==='round'?1.35:1.15;
    form.roof*=type==='round'?1.61:1.23;
  }
  return form;
}
function world(r,x,z){
  const c=Math.cos(r.yaw),s=Math.sin(r.yaw);
  return [r.x+x*c+z*s,r.z-x*s+z*c];
}
function outline(f){
  if(f.type==='round')return Array.from({length:32},(_,i)=>[f.w*Math.sin(i*tau/32),f.w*Math.cos(i*tau/32)]);
  return [[-f.w,f.d],[f.w,f.d],[f.w,-f.d],[-f.w,-f.d]];
}
export function snapHouse(record,neighbors){
  const shift=joinOffset(record,neighbors.filter(r=>r.form?.support?.id===record.form?.support?.id));
  return shift?shapedRecord({...record,x:record.x+shift[0],z:record.z+shift[1]},record.form,record.houseId):record;
}
export function shapedRecord(base,form,id){
  const r={...base,form:{...form},houseId:id,half:[form.w,form.d]};
  r.corners=outline(form).map(([x,z])=>world(r,x,z));
  r.walls=r.corners.map((a,i)=>[a,r.corners[(i+1)%r.corners.length]]);
  r.foot=(form.type==='round'?form.w:Math.hypot(form.w,form.d))+1.5;
  r.turn=world(r,0,0);r.porch=world(r,0,form.d+12.5);r.bed=world(r,0,form.d-6);
  return r;
}

function facades(f){
  if(f.type==='round'){
    // Reuse the exact start point at the seam so a pick ray cannot slip
    // through a floating-point gap and select the far side of the tower.
    const length=tau*f.w;
    const normal=s=>Math.abs(s-length)<1e-8?[0,1]:[Math.sin(s/f.w),Math.cos(s/f.w)];
    return [{length,at:s=>normal(s).map(v=>v*f.w),normal}];
  }
  const corners=outline(f);
  return corners.map(([x,z],i)=>{
    const b=corners[(i+1)%4],length=Math.hypot(b[0]-x,b[1]-z),u=(b[0]-x)/length,v=(b[1]-z)/length;
    return {length,at:s=>[x+s*u,z+s*v],normal:()=>[-v,u]};
  });
}

// Sample the outside of each wall. Runs of adjacent road samples become single
// entrances; the circular seam belongs to the same run on both sides.
function contacts(r,face,trail,round){
  const length=face.length,count=Math.max(10,Math.ceil(length/.85));
  const samples=Array.from({length:count},(_,i)=>{
    const s=(i+.5)*length/count,[x,z]=face.at(s),[nx,nz]=face.normal(s);
    return Math.min(...[.35,1.3].map(offset=>trail.at(...world(r,x+nx*offset,z+nz*offset))));
  });
  const start=round?Math.max(0,samples.findIndex(v=>v>.12)):0;
  const hits=[];let begin=-1;
  for(let i=0;i<=count;i++){
    const wet=i<count&&samples[(start+i)%count]<=.12;
    if(wet&&begin<0)begin=i;
    if(!wet&&begin>=0){
      const raw=((start+(begin+i)/2)%count)*length/count;
      hits.push(round?raw:limit(raw,3.5,length-3.5));begin=-1;
    }
  }
  return hits.filter((s,i)=>hits.slice(0,i).every(v=>Math.abs(s-v)>6.8));
}

// Keep the flue on a free roof slope and fit its base below the lowest tile.
function chimney(f,face){
  if(f.type==='round'||f.roof<7||f.w<8||f.d<8)return;
  const side=[3,1].find(i=>!f.windows?.some(w=>w.surface==='roof'&&w.side===i));
  if(side==null)return;
  const sign=side===3?-1:1;
  const x=sign*(f.w+1.15)*.29,z=-(f.d+1.15)*(.11+.38*f.crown);
  const top=f.wall+f.roof+.95,meta={roofSide:side};
  function ring(w,y){
    return [[x-w,y,z+w],[x+w,y,z+w],[x+w,y,z-w],[x-w,y,z-w]];
  }
  function course(kind,lo,hi,w,tone){
    const a=ring(w,lo),b=ring(w,hi);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      face(kind,[a[j],a[k],b[k],b[j]],[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][j],
        tone,[[0,lo],[2*w,lo],[2*w,hi],[0,hi]],meta);
    }
    face(kind,b,[0,1,0],tone,null,meta);
  }
  course(9,f.wall+f.roof*.46,top,1.14,.065);
  course(12,top-.81,top-.48,1.27,-.06);
  course(12,top,top+.48,1.41,.01);
  course(12,top+.46,top+1.26,.81,-.08);
  course(12,top+1.26,top+1.57,.97,.025);
  face(18,ring(.67,top+1.60),[0,1,0],-.20,null,meta);
}

export function pierCenters(f,ring=outline(f)){
  const supports=f.type==='round'?ring.filter((_,i)=>i%4===0):ring.flatMap((a,i)=>{
    const b=ring[(i+1)%ring.length],count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/15);
    return Array.from({length:count},(_,k)=>[a[0]+(b[0]-a[0])*k/count,a[1]+(b[1]-a[1])*k/count]);
  });
  return supports.map(([x,z])=>[x*.86,z*.86]);
}

// A wheel on a riverbank turns at the water's elevation, even when the
// mill foundation sits much higher. Follow the bed under the blades (never
// transient waves), retaining a real axle connection on the wall.
function hangWheel(mount,r,terrain,floorWorld){
  if(mount.item.kind!=='wheel'||r.form.support||!terrain.height)return;
  const {side}=mount.panel;
  const [x,z]=side.at(mount.s),[nx,nz]=side.normal(mount.s);
  let level=Infinity;
  for(const distance of [1.65,2.8,3.95]){
    const p=world(r,x+nx*distance,z+nz*distance);
    level=Math.min(level,terrain.height(...p)+(terrain.blocks?.elevation?.at(...p)||0));
  }
  mount.y=Math.max(.79,Math.min(mount.y,mount.radius+level-floorWorld-.29));
}
export function buildHouse(r,terrain,neighbors=[]){
  const f=r.form,round=f.type==='round',edges=facades(f),ring=outline(f);
  const lift=terrain.blocks?.elevation.at;
  const anchor=lift?.(r.x,r.z)||0;
  const rise=f.stilts||0;
  const floor=(x,z)=>{if(f.support)return (r.supportFloor??r.baseWorld)-anchor;const p=world(r,x,z);return terrain.height(...p)+(lift?.(...p)||0)-anchor;};
  const base=r.baseWorld!=null?r.baseWorld-anchor:Math.max(floor(0,0),...ring.map(([x,z])=>floor(x,z)))+rise;
  const quads=[],doors=[],panels=[],buttresses=[];
  let section=0;
  const slate=f.slate??(round&&f.wall>23);
  // A box or post shares its corners across neighbouring faces. Retain
  // only a short run of immutable corners while converting to world space.
  // This does not merge vertices across UV seams or smooth flat normals.
  const rects=new Map(),corners=new Map(),co=Math.cos(r.yaw),si=Math.sin(r.yaw);
  function transform(point){
    let p=corners.get(point);
    if(!p){
      const x=point[0],z=point[2];
      p=[r.x+x*co+z*si,base+point[1],r.z-x*si+z*co];
      if(corners.size>=128)corners.clear();
      corners.set(point,p);
    }
    return p;
  }
  function face(kind,local,normal,tone=0,uv=null,meta=null){
    const mag=Math.hypot(normal[0],normal[1],normal[2]);
    if(mag<1e-7)return;
    const points=[transform(local[0]),transform(local[1]),transform(local[2]),transform(local[3])];
    const end=world(r,normal[0]/mag,normal[2]/mag);
    if(!uv){
      const a=local[0],b=local[1],d=local[3];
      const width=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),height=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);
      // Repeated joists and ribs use identical rectangles. The cache
      // belongs to this build only and keeps full precision through cuts.
      let row=rects.get(width);
      if(!row){row=new Map();rects.set(width,row);}
      uv=row.get(height);
      if(!uv){uv=[[0,0],[width,0],[width,height],[0,height]];row.set(height,uv);}
    }
    // Use the game's shingle and masonry patterns with warm clay and limestone ramps.
    const facade=slate&&kind>=12&&kind<=14?[-1,0,0]:null;
    quads.push({kind:kind===1?8:kind===5?9:kind,points,uv,normal:[end[0]-r.x,normal[1]/mag,end[1]-r.z],tone,section,facade,...meta});
  }
  if(rise>0){
    // Pier feet follow the terrain individually, while the floor stays level.
    section=5;
    const supports=pierCenters(f,ring);
    for(const [index,[x,z]] of supports.entries()){
      const bottom=floor(x,z)-base-.22;
      const radius=Math.min(1.05,Math.min(f.w,f.d)*.13);
      const rings=bottom>-3.2?[[bottom,radius],[-.14,radius]]:[
        [bottom,radius*1.38],[bottom+.60,radius*1.38],[bottom+.84,radius*1.12],
        [bottom+1.06,radius*1.12],[bottom+1.23,radius],[-1.78,radius*.87],
        [-1.60,radius*1.08],[-1.36,radius*1.08],[-.79,radius*1.46],[-.14,radius*1.46]];
      for(let j=1;j<rings.length;j++)for(let k=0;k<8;k++){
        const pt=(row,a)=>[x+Math.cos(a)*row[1],row[0],z+Math.sin(a)*row[1]];
        const a=k*tau/8,b=(k+1)*tau/8;
        const lo=rings[j-1],hi=rings[j];
        if(hi[0]<=lo[0])continue;
        const slope=(lo[1]-hi[1])/(hi[0]-lo[0]);
        face(j===5?4:20,[pt(lo,a),pt(lo,b),pt(hi,b),pt(hi,a)],
          [Math.cos((a+b)/2),slope,Math.sin((a+b)/2)],j===5?-.075:-.025,null,{pier:true});
      }
      if(bottom> -5)continue;
      // Short knee braces meet the underside of the deck, leaving the
      // middle of each bay clear for a path between the columns.
      for(const step of [-1,1]){
        const [bx,bz]=supports[(index+step+supports.length)%supports.length];
        const span=Math.hypot(bx-x,bz-z),reach=Math.min(span*.31,3.35);
        if(reach<radius*1.55)continue;
        const dx=(bx-x)/span,dz=(bz-z)/span;
        const beam=(t,side,h)=>[x+dx*t-dz*side,h,z+dz*t+dx*side];
        const ends=[[-.34,-.36],[.34,-.36],[.34,.36],[-.34,.36]];
        const low=ends.map(([d,h])=>beam(radius*.62,d,-reach+h));
        const high=ends.map(([d,h])=>beam(reach,d,-.34+h));
        for(let k=0;k<4;k++){
          const j=(k+1)%4,v=[low[k],high[k],high[j],low[j]];
          face(0,v,cross(diff(v[1],v[0]),diff(v[3],v[0])),.05,null,{pier:true});
        }
      }
    }
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],at=(p,h)=>[p[0],h,p[1]];
      face(5,[[0,-.35,0],at(a,-.35),at(b,-.35),[0,-.35,0]],[0,-1,0],0,null,{pier:true});
    }
  }
  // The interior cutter removes the far side of a partition even where a
  // round wing has tapered away. Never lead a player into that closed wedge.
  const cuts=[];
  if(!f.support&&!rise&&r.walls)for(const other of neighbors){
    if(!other.walls||other.form?.support||other.form?.stilts||other===r||
       Math.abs(other.baseWorld-(base+anchor))>5||Math.hypot(r.x-other.x,r.z-other.z)>r.foot+other.foot)continue;
    const plane=partition(r,other);
    if(plane.mid==null&&plane.gap>=-.18)continue;
    const project=([x,z])=>-plane.nx*x-plane.nz*z;
    const mid=plane.mid??(Math.max(...r.corners.map(project))+Math.min(...other.corners.map(project)))/2;
    cuts.push(p=>project(p)>mid-.41);
  }
  for(const [idx,side] of edges.entries()){
    section=idx+1;
    const L=side.length;
    const fixtures=partsFor(f).filter(p=>p.side===idx&&(p.kind==='wheel'||p.kind==='fireplace')).map(item=>extraLayout(f,{side},item));
    const contact=f.support||rise>0?[]:elf&&f.bower&&idx===0?[round?0:L/2]:contacts(r,side,terrain.trail,round);
    const entries=contact.filter(s=>!fixtures.some(m=>{
      const gap=Math.abs(s-m.s);
      return (round?Math.min(gap,L-gap):gap)<m.radius+3.57;
    })).filter(s=>{
      const [x,z]=side.at(s),[nx,nz]=side.normal(s);
      return !cuts.some(outside=>outside(world(r,x-1.86*nx,z-1.86*nz)));
    }).filter(s=>[-2.9,0,2.9].every(offset=>{
      const [x,z]=world(r,...side.at(s+offset));return !neighbors.some(other=>other.baseWorld<(r.baseWorld??base+anchor)+7&&insideHouse(other,x,z,.24));
    }));
    const doorWidth=Math.min(2.9,f.w*.43,f.wall*.33);
    const spring=Math.min(6.4,f.wall*.52,f.wall-doorWidth-1);
    const lanternY=spring+doorWidth+1.93;
    const hasLantern=lanternY+1.95<f.wall;
    function point(s,y,offset=0){
      const [x,z]=side.at(s),[nx,nz]=side.normal(s);
      return [x+nx*offset,y,z+nz*offset];
    }
    function strip(kind,a,b,y0,y1,y2,y3,offset=0,tone=0,facade=null){
      const n=side.normal((a+b)/2);
      face(kind,[point(a,y0,offset),point(b,y1,offset),point(b,y2,offset),point(a,y3,offset)],[n[0],0,n[1]],tone,[[a,y0],[b,y1],[b,y2],[a,y3]],{facade});
      if(round)quads[quads.length-1].normals=[a,b,b,a].map(s=>{
        const n=side.normal(s),p=world(r,...n);return [p[0]-r.x,0,p[1]-r.z];
      });
    }
    function span(kind,a,b,bottom,top,offset=0,tone=0){strip(kind,a,b,bottom,bottom,top,top,offset,tone);}
    function flat(a,b,y,inner,outer,kind=5){
      face(kind,[point(a,y,inner),point(b,y,inner),point(b,y,outer),point(a,y,outer)],[0,1,0]);
    }
    // A solid trim piece, expressed in arc length so it also fits tower walls.
    function trim(kind,a,b,lo,hi,back,front,tone=0){
      span(kind,a,b,lo,hi,front,tone);
      flat(a,b,hi,back,front,kind);
      face(kind,[point(a,lo,back),point(b,lo,back),point(b,lo,front),point(a,lo,front)],[0,-1,0],tone-.07);
      for(const s of [a,b]){
        const [nx,nz]=side.normal(s),sign=s===a?-1:1;
        face(kind,[point(s,lo,back),point(s,lo,front),point(s,hi,front),point(s,hi,back)],
          [nz*sign,0,-nx*sign],tone-.025);
      }
    }
    const spacing=round?2.3:4.5,divs=Math.ceil(L/spacing);
    const stops=new Set(Array.from({length:divs+1},(_,i)=>L*i/divs));
    const copies=round?entries.flatMap(s=>[s-L,s,s+L]):entries;
    if(dwarf){
      // Keep the cornice on the existing facade arc so it follows resizing and joins.
      const n=round?Math.max(24,divs):1;
      for(let i=0;i<n;i++){
        const a=i*L/n,b=(i+1)*L/n;
        trim(16,a,b,f.wall-1.04,f.wall-.26,-.06,.61);
        trim(17.25,a,b,f.wall-.59,f.wall-.24,.59,.76);
      }
      const spacing=round?L/8:L;
      for(let i=0;i<(round?8:2);i++){
        const s=round?spacing*(i+.5):i?L-.6:.6;
        if(copies.some(t=>Math.abs(t-s)<doorWidth+1.5))continue;
        const free=!f.windows?.some(o=>o.side===idx&&o.surface!=='roof'&&Math.min(Math.abs(o.u*L-s),round?L-Math.abs(o.u*L-s):Infinity)<3.54)
          &&!partsFor(f).some(o=>o.side===idx&&Math.abs(o.u*L-s)<5.5);
        if(free&&(!round||i%2===0)){
          const centre=round?s:i?L-1:1;
          cast('buttress',(x,y,z)=>point(centre+x*.94,y*(f.wall-.37)/10,z+.09),face);
          continue;
        }
        const lo=f.wall-2.28;
        trim(16,s-.59,s+.59,lo,f.wall-.92,-.07,.68);
        trim(17.25,s-.39,s+.39,lo+.1,f.wall-1.03,.67,.77);
        trim(17.25,s-.8,s+.8,f.wall-1.8,f.wall-.66,.55,.91);
        trim(17.4,s-.26,s+.26,f.wall-1.57,f.wall-.91,.88,1);
        if(!round)trim(17.25,s-.74,s+.74,0,1.06,.48,.96);
      }
    }
    // A round doorway can straddle the seam. Both halves and all the
    // ironwork must share the same world-space hinge.
    const leaves=new Map();
    const arches=copies.map(x=>({x,spring,radius:doorWidth+.80}));
    const porches=partsFor(f).filter(p=>p.side===idx&&isPlatform(p.kind))
      .map(p=>extraLayout(f,{side,idx,arches},p));
    for(const s of entries){
      const [x,z]=world(r,...side.at(s)),[ax,az]=world(r,...side.normal(s));
      const [hx,,hz]=point(s-doorWidth,0,-.48);
      const door={x,z,y:base+anchor+.08,nx:ax-r.x,nz:az-r.z,side:idx,s,hinge:world(r,hx,hz),swing:0,width:doorWidth,spring};
      doors.push(door);
      for(const copy of round?[s-L,s,s+L]:[s])leaves.set(copy,door);
    }
    for(const s of copies)for(let i=0;i<=12;i++){
      const x=s-doorWidth*Math.cos(i*Math.PI/12);if(x>0&&x<L)stops.add(x);
    }
    const marks=[...stops].sort((a,b)=>a-b);
    let footingY=0;
    for(let i=1;i<marks.length;i++){
      const a=marks[i-1],b=marks[i],mid=(a+b)/2,opening=copies.find(v=>Math.abs(v-mid)<doorWidth);
      const [ax,az]=side.at(a),[bx,bz]=side.at(b);
      const loA=rise?-.35:floor(ax,az)-base-1,loB=rise?-.35:floor(bx,bz)-base-1;
      // Facade coordinates survive the clipping of joined houses.
      const lamp=hasLantern?copies.reduce((best,s)=>Math.abs(mid-s)<Math.abs(mid-best)?s:best,1e4):1e4;
      const facade=[f.wall,lamp,lanternY];
      if(opening===undefined){
        footingY=Math.min(footingY,loA,loB);
        const drop=-Math.min(loA,loB);
        if(!rise&&!f.support&&drop>2.85&&b-a>.34&&!copies.some(s=>Math.abs(s-mid)<doorWidth+2.2)){
          const depth=Math.min(1.43,.43+drop*.086);
          trim(dwarf?16.12:5,a+.012,b-.012,-drop,-.48,.035,depth,-.08);
          if(dwarf){
            trim(17.25,a+.012,b-.012,-1.02,-.63,depth,depth+.12);
            for(const dir of [-1,1]){
              const s=mid+dir*(b-a)*.33;
              trim(16.22,s-.34,s+.34,-drop,-1,depth,depth+.46);
            }
          }
          trim(dwarf?16.22:20,a,b,-.53,.03,.01,depth+.19,.13);
          if(b-a>1.83)trim(dwarf?16.22:5,mid-.38,mid+.38,-drop,-.55,depth-.02,depth+.53,.01);
        }
        strip(5,a,b,loA,loB,1.8,1.8,.04,0,[-4,0,0]);
        strip(4,a,b,1.78,1.78,f.wall,f.wall,0,0,facade);
      }else{
        const arch=s=>spring+Math.sqrt(Math.max(0,doorWidth**2-(s-opening)**2));
        strip(4,a,b,arch(a),arch(b),f.wall,f.wall,0,0,facade);
        // Only the doorway is dark. Continue the stone foundation behind
        // the landing even on a tall bank or across a tower's circular seam.
        strip(5,a,b,loA,loB,.08,.08,.04);
        strip(21,a,b,.07,.07,arch(b),arch(a),-.54);
        strip(0,a,b,.07,.07,arch(b),arch(a),-.48,-.12,facade);
        quads.at(-1).leaf=leaves.get(opening);
        flat(a,b,.08,-.55,0);
      }
      span(f.roof?0:5,a,b,f.wall-.84,f.wall+.1,.16,.09);
      if(f.roof)span(0,a,b,f.wall-1.10,f.wall-.82,.21,-.065);
      if(rise){
        span(20,a,b,-.39,.04,.33,-.03);
        flat(a,b,.04,0,.33,20);
        span(20,a,b,1.59,1.94,.22,.06);
        flat(a,b,1.94,0,.22,20);
      }
    }
    if(f.roof&&!elf&&!yun&&!nocturne){
      const count=Math.max(2,Math.round(L/4.6));
      for(let j=0;j<count;j++){
        const s=(j+.5)*L/count;
        if(copies.some(x=>Math.abs(x-s)<doorWidth+1.1&&f.wall<lanternY+3))continue;
        trim(dwarf?16.12:0,s-.28,s+.28,f.wall-1.57,f.wall-.52,-.06,.72,.025);
      }
    }
    // Fit ornament to the usable facade, keeping clear of the door swing,
    // casements and the side buried in the next building.
    function clearBay(s,y,pad){
      if(copies.some(d=>Math.abs(s-d)<doorWidth+pad&&y<lanternY+2))return false;
      if(f.windows?.some(w=>w.surface==='wall'&&w.side===idx&&Math.abs(w.u*L-s)<2.7+pad&&Math.abs(w.h*f.wall-y)<3.7))return false;
      const [x,,z]=point(s,y,.7),[wx,wz]=world(r,x,z);
      return !neighbors.some(h=>h.baseWorld<base+anchor+y&&h.baseWorld+h.form.wall>base+anchor+y&&insideHouse(h,wx,wz,pad));
    }
    if(nocturne){
      function outerPier(s,d){
        const [u,,v]=point(s,0,d),[x,z]=world(r,u,v);
        if(terrain.trail.at(x,z)<2.4||terrain.edge?.(x,z)<2.4||terrain.water?.at(x,z)<1.7)return false;
        if((base-floor(u,v))>1.7||neighbors.some(q=>insideHouse(q,x,z,5.5)))return false;
        if(Math.abs(s-L*.5)<4.75&&neighbors.some(q=>insideHouse(q,x,z,21)))return false;
        buttresses.push([x,z,2.46]);return true;
      }
      gothicFront({idx,L,f,point,face,round,entries:copies,doorWidth,clearBay,outerPier});
    }else if(yun){
      timberFront({L,f,point,face,entries:copies,doorWidth,round,idx});
    }else if(elf){
      arcade({L,idx,f,point,face,trim,clearBay,round,entries:copies,doorWidth});
    }else if(round||!f.roof){
      // Project a stone cornice and stepped corbels under the parapet.
      const n=Math.max(4,Math.round(L/3.85)),top=f.wall-.87;
      for(let i=0;i<n;i++){
        const s=L*(i+.5)/n;
        if(!clearBay(s,top-.7,.5))continue;
        trim(20,i*L/n,(i+1)*L/n,top,top+.51,-.04,.46,.075);
        trim(20,s-.47,s+.47,top-.53,top,0,.39,.025);
        trim(20,s-.32,s+.32,top-.92,top-.53,0,.23,-.02);
      }
    }else if(!dwarf&&L>15&&f.wall>11){
      // Timber knee braces beneath the projecting rafters.
      for(const sign of [-1,1]){
        const start=sign===1?1.34:L-1.34,y=f.wall-1.13;
        const reach=Math.min(3.8,L*.16);
        if(!clearBay(start+sign*reach*.5,y-1.24,reach*.5))continue;
        trim(0,start-.19,start+.19,y-reach-.35,y,-.05,.24,-.035);
        const a=point(start,y-reach,.26),b=point(start+sign*reach,y,.26);
        const v=[a,b,b.map((c,k)=>k===1?c-.51:c),a.map((c,k)=>k===1?c-.51:c)];
        const [nx,nz]=side.normal(start);
        face(0,v,[nx,0,nz],.045);
        trim(18,start-.23,start+.23,y-reach-.2,y-reach+.01,.23,.3);
      }
    }
    if(round&&f.wall>22){
      const y=f.wall*.43;
      for(let j=0;j<divs;j++)if(clearBay((j+.5)*L/divs,y,.74)){
        const half=dwarf?.44:.26;
        trim(dwarf?16.12:20,j*L/divs,(j+1)*L/divs,y-half,y+half,0,dwarf?.58:.28,.065);
        if(dwarf)trim(17.25,j*L/divs,(j+1)*L/divs,y-.075,y+.075,.57,.66,.02);
      }
    }
    for(const s of entries){
      for(const sign of [-1,1]){
        const a=s+sign*doorWidth;
        for(let y=0;y<spring;y+=1.7)span(5,Math.min(a,a+sign*.78),Math.max(a,a+sign*.78),y,Math.min(spring,y+1.6),.17,.09);
        // The dark reveal gives the plank door depth at oblique camera angles.
        const reveal=[point(a,0,-.49),point(a,0,.16),point(a,spring,.16),point(a,spring,-.49)];
        const n=cross(diff(reveal[1],reveal[0]),diff(reveal[3],reveal[0]));face(0,reveal,n,-.17);
      }
      for(let i=0;i<11;i++){
        const a=i*Math.PI/11+.009,b=(i+1)*Math.PI/11-.009;
        const arc=(t,rad)=>point(s+rad*Math.cos(t),spring+rad*Math.sin(t),.2);
        const n=side.normal(s);face(5,[arc(a,doorWidth),arc(b,doorWidth),arc(b,doorWidth+.85),arc(a,doorWidth+.85)],[n[0],0,n[1]],.10);
      }
      const fittings=quads.length;
      for(const h of [spring*.27,spring*.83]){
        const start=s-doorWidth+.06;
        trim(18,start,start+doorWidth*.78,h-.12,h+.12,-.51,-.34);
        trim(18,start,start+.26,h-.32,h+.32,-.48,-.28);
      }
      const latch=s+doorWidth*.53;
      trim(18,latch-.23,latch+.23,spring*.54-.36,spring*.54+.36,-.50,-.35);
      trim(18,latch-.14,latch+.14,spring*.54-.14,spring*.54+.14,-.36,-.06,.34);
      for(let k=fittings;k<quads.length;k++)quads[k].leaf=leaves.get(s);
      if(dwarf){
        const sx=doorWidth/3;
        for(const sign of [-1,1])cast('jamb',(x,y,z)=>point(s+sign*(doorWidth+x*sx),y*spring/6,z+.18),face);
        if(f.wall>spring+doorWidth*1.35)
          cast('lintel',(x,y,z)=>point(s+x*sx,spring+y*sx,z+.18),face);
      }
      if(nocturne){
        cathedralDoor({point,face,s,doorWidth,spring,f});
      }else if(yun){
        lacquerDoor({point,face,s,doorWidth,spring,f});
      }else if(elf){
        for(const sign of [-1,1]){
          const u=s+sign*(doorWidth+.43);
          trim(IVORY,u-.36,u+.36,.08,spring,-.04,.47,.1);
          trim(GOLD,u-.10,u+.10,.13,spring+.12,.415,.52);
          trim(PALE,u-.43,u+.43,spring-.41,spring,.25,.58);
        }
        const arcHeight=Math.min(f.wall-.97-spring,doorWidth*1.36);
        archTrim(point,face,s,doorWidth+.08,spring,arcHeight,.38,.34);
        if(hasLantern){
          const scale=Math.min(.96,doorWidth*.32);
          trim(GOLD,s-.085,s+.085,lanternY+.85,lanternY+1.02,.14,1.42);
          jewel('lantern',(x,y,z)=>point(s+x*scale,lanternY+.25+scale*y,1.32+z*scale),face);
        }
      }else if(hasLantern&&dwarf){
        // Wrap the Blender relief around the facade, attached to the lintel,
        // not the movable door leaf. Scale it down next to tight corners.
        const scale=Math.min(1,doorWidth/2.7,round?1:Math.min(s,L-s)/2.8);
        for(const [kind,vertices] of hammerwing){
          const points=vertices.map(([x,y,z])=>point(s+scale*x,lanternY+scale*y,.36+z*scale));
          face(kind,points,cross(diff(points[1],points[0]),diff(points[2],points[0])));
        }
      }else if(hasLantern){
        const y=lanternY;
        trim(18,s-.15,s+.15,y-.63,y+.92,-.08,.62);
        trim(19,s-.36,s+.36,y-.51,y+.51,.49,1.20);
        for(const h of [y-.61,y+.61])trim(18,s-.49,s+.49,h-.10,h+.10,.37,1.32);
        for(const x of [s-.35,s+.35])trim(18,x-.055,x+.055,y-.52,y+.52,1.16,1.24);
        trim(18,s-.27,s+.27,y+.70,y+.93,.55,1.13,.12);
      }
      const [nx,nz]=side.normal(s),left=s-doorWidth,right=s+doorWidth;
      if(porches.some(m=>m.entrance&&Math.abs(m.entrance.x-s)<.01)){
        // The threshold opens onto a level deck. Only the outer edge needs stairs.
        Object.assign(leaves.get(s),{run:1.5,drop:0,half:doorWidth,steps:0,landing:1.5,platform:true});
        continue;
      }
      // Use one straight flight even on a tower. The first tread (the
      // landing) returns all the way to the curved face, on both sides.
      const stair=(u,y,d)=>{
        const [x,z]=side.at(u);
        return [x+nx*d,y,z+nz*d];
      };
      const ground=(u,d)=>{
        const [x,,z]=stair(u,0,d);
        return floor(x,z)-base;
      };
      const steps=Math.min(16,Math.ceil(Math.max(0,-ground(s,2.4))/1.05));
      const distance=i=>i===0?0:1.5+(i-1)*1.15;
      const drop=Math.max(0,-ground(s,distance(steps+1)));
      // The straight flight starts on the chord of a tower, behind the
      // tangent at the centre of its door. Keep collision in that same frame.
      const inset=round?f.w*(1-Math.cos(doorWidth/f.w)):0;
      const half=round?f.w*Math.sin(doorWidth/f.w):doorWidth;
      Object.assign(leaves.get(s),{run:distance(steps+1)-inset,drop,half,
        steps,landing:1.5-inset});
      const level=i=>.08-i*drop/(steps+1);
      // Sample both edges and the centre so the downhill cheek cannot float.
      const footing=Array.from({length:steps+2},(_,i)=>Math.min(level(i),
        ...[left,s,right].map(u=>ground(u,distance(i))))-.65);
      for(let i=0;i<=steps;i++){
        const a=distance(i),b=distance(i+1),y=level(i);
        const bottom=i===steps?footing[i+1]:level(i+1);
        const top=[stair(left,y,a),stair(right,y,a),stair(right,y,b),stair(left,y,b)];
        if(i===0&&round){
          // The chord would leave a sliver between an arched wall and its landing.
          const cuts=[left,right];
          for(const m of marks){
            const delta=m-s-Math.round((m-s)/L)*L;
            if(Math.abs(delta)<doorWidth-1e-5)cuts.push(s+delta);
          }
          const front=u=>top[3].map((v,k)=>v+(top[2][k]-v)*(u-left)/(2*doorWidth));
          cuts.sort((l,r)=>l-r);
          for(let j=1;j<cuts.length;j++){
            const l=cuts[j-1],r=cuts[j];
            if(r-l<1e-6)continue;
            face(5,[stair(l,y,0),stair(r,y,0),front(r),front(l)],[0,1,0]);
          }
        }else face(5,top,[0,1,0]);
        face(5,[stair(left,bottom,b),stair(right,bottom,b),top[2],top[3]],[nx,0,nz],.06,
          [[left,bottom],[right,bottom],[right,y],[left,y]]);
        for(const sign of [-1,1]){
          const u=s+sign*doorWidth,lo=footing[i],hi=footing[i+1];
          face(5,[stair(u,y,a),stair(u,y,b),stair(u,hi,b),stair(u,lo,a)],
            [nz*sign,0,-nx*sign],.04,[[a,y],[b,y],[b,hi],[a,lo]]);
        }
      }
    }
    if(!dwarf&&!elf&&!yun&&!nocturne&&!round)for(let row=0;1.8+row*1.58<f.wall-1.12;row++){
      const y=1.8+row*1.58;
      for(const end of [0,1]){
        const width=(row+idx+end)%2?1.19:1.85;
        if(y<spring+doorWidth+.85&&entries.some(x=>Math.abs(x-end*L)<width+doorWidth+.78))continue;
        if(f.windows?.some(w=>w.side===idx&&w.surface==='wall'&&Math.abs(w.u-end)*L<width+2.1&&Math.abs(w.h*f.wall-y-.75)<3.5))continue;
        const s=end?L-width:0;
        trim(20,s,s+width,y,Math.min(f.wall-1.09,y+1.53),-.025,.29,.028*Math.sin(row*7.5));
      }
    }
    // A short climbing stem uses facade coordinates so it follows a resized
    // wall, and gives way to a doorway when a path reaches it.
    if(!dwarf&&!nocturne&&(round||idx%2===0)){
      const ivyStart=quads.length;
      const phase=r.x*.17+r.z*.09+idx;
      const start=round?L*.31:copies.some(x=>Math.abs(x-3)<doorWidth+2)?L-2.1:2.1;
      const top=Math.min(14,f.wall*.76),count=Math.max(4,Math.round(top/.68));
      const inward=start>L*.5?-1:1;
      const stem=y=>start+inward*(.17*y+.56*Math.sin(y*.76+phase));
      function clear(s,y){
        return (round||s>.6&&s<L-.6)&&!copies.some(door=>Math.abs(s-door)<doorWidth+1.5)&&
          !f.windows?.some(w=>w.side===idx&&w.surface==='wall'&&Math.abs(s-w.u*L)<3.05&&Math.abs(y-w.h*f.wall)<3.6);
      }
      function leaf(s,y,sign,size,angle){
        const [nx,nz]=side.normal(s);
        const normal=[nx,.24+.37*Math.sin(angle),nz];
        const p=(a,b,d)=>point(s+sign*size*(a*Math.cos(angle)-b*Math.sin(angle)),y+size*(b*Math.cos(angle)+a*Math.sin(angle)),d);
        const root=p(0,0,.29),tip=p(1,0,.55),ridge=p(.46,0,.70);
        const tone=.13+.12*Math.sin(angle*12+s);
        face(10,[root,p(.36,-.42,.5),tip,ridge],normal,tone-.08);
        face(10,[root,ridge,tip,p(.41,.45,.52)],normal,tone);
      }
      for(let j=1;j<=count;j++){
        const y=top*j/count,prev=top*(j-1)/count,u=stem(y),v=stem(prev);
        if(!clear(u,y))break;
        const n=side.normal(u),normal=[n[0],.18,n[1]];
        face(0,[point(v-.06,prev,.23),point(v+.06,prev,.23),point(u+.05,y,.24),point(u-.05,y,.24)],normal,-.12);
        for(const sign of [-1,1]){
          const len=(1.17+.32*Math.sin(j*3.8+phase))*(sign>0?1:.85)*(1-.39*j/count);
          leaf(u,y,sign,len,.61*Math.sin(j*1.7+sign+phase)-.25);
        }
        if(j%6===2){
          let s=u,h=y;
          for(let k=0;k<5;k++){
            const next=s+inward*(.62-.07*k),high=h+.48-.19*k;
            if(!clear(next,high))break;
            face(0,[point(s,h-.05,.27),point(next,high-.05,.27),point(next,high+.05,.27),point(s,h+.05,.27)],normal,-.08);
            leaf(next,high,inward,1.12-.11*k,k%2?.79:-.87);
            s=next;h=high;
          }
        }
      }
      for(let i=ivyStart;i<quads.length;i++)quads[i].facade=[-5,base,top];
    }
    const holes=[],bays=[];
    function opening(a,b,y,h,ids){
      bays.push({left:a,right:b,lo:y,hi:h,ids});
      for(const shift of round?[-L,0,L]:[0]){
        if(a+shift<L&&b+shift>0)holes.push([a+shift,b+shift,y,h]);
      }
    }
    panels.push({side,idx,marks,holes,bays,arches,footingY});
    facadeWindows({r,side,idx,entries,floor,base,neighbors,world,opening,face:(kind,v,n,t,uv,meta)=>face(kind,v,n,t,uv,{section:idx+1,...meta})});
    if(!f.roof&&nocturne){
      section=0;
      gothicRail(point,face,L,f);
    }else if(!f.roof&&yun){
      section=0;
      chinaRail(point,face,L,f);
    }else if(f.roof===0){
      section=0;
      const count=Math.max(3,Math.round(L/3.25));
      for(let i=0;i<count;i++){
        const a=i*L/count,b=a+L/count*.55,y=f.wall+1.45;
        if(elf){
          const e=(i+1)*L/count;
          trim(IVORY,a,e,f.wall,f.wall+.34,-.52,.18);
          trim(GOLD,a,e,y-.14,y,-.32,.06);
          trim(PALE,a-.115,a+.115,f.wall+.32,y+.21,-.28,.08);
          archTrim(point,face,(a+e)/2,(e-a)*.43,f.wall+.32,.87,0,.094);
          if(i%2===0)trim(STAR,a-.11,a+.11,y+.15,y+.43,-.18,.04);
          continue;
        }
        if(dwarf){
          const centre=(i+.5)*L/count;
          cast('merlon',(x,y,z)=>point(centre+x*Math.min(1,L/count*.38),f.wall+y,z),face);
          continue;
        }
        span(5,a,b,f.wall,y,.12,.11);span(5,a,b,f.wall,y,-.72,.08);flat(a,b,y,-.72,.12);
        for(const s of [a,b]){
          const end=[point(s,f.wall,-.72),point(s,f.wall,.12),point(s,y,.12),point(s,y,-.72)];
          face(5,end,cross(diff(end[1],end[0]),diff(end[3],end[0])),.08);
        }
      }
    }
  }
  section=0;
  const roof=f.roof>0,eave=ring.map(([x,z])=>[x*(1+(roof?1.15:0)/f.w),f.wall+.11,z*(1+(roof?1.15:0)/f.d)]);
  const end=roof?eave.map(([x,y,z])=>[x*(round?f.crown*.49:.007),y+f.roof,z*(round?f.crown*.49:f.crown)]):eave;
  let along=0;
  if(yun){
    sweptRoof(f,face);
    if(roof&&!round){
      const {ridge}=roofDimensions(f);
      for(const p of end){p[0]=Math.sign(p[0])*ridge;p[2]=Math.sign(p[2])*.012;}
    }
  }
  if(nocturne&&roof)vaultRoof(f,face,eave,end);
  else if(elf&&roof)leafVault(f,eave,end,face);
  else if(!yun||!roof)for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length,a=eave[i],b=eave[j],c=end[j],d=end[i],len=Math.hypot(...diff(b,a));
    if(roof){
      const normal=cross(diff(b,a),diff(d,a));if(normal[1]<0)for(let k=0;k<3;k++)normal[k]*=-1;
      const tangent=unit(diff(b,a)),up=unit(cross(normal,tangent));
      const dot=(p,q)=>p.reduce((sum,v,i)=>sum+v*q[i],0);
      const uvs=[a,b,c,d].map(p=>{
        const delta=diff(p,a);
        return [along+dot(delta,tangent),Math.abs(dot(delta,up))];
      });
      face(14,[a,b,c,d],normal,-.08,uvs,{roofSide:i});
      const trim=[a,b,[b[0],b[1]-.66,b[2]],[a[0],a[1]-.66,a[2]]],n=edges[round?0:i].normal(round?(i+.5)*edges[0].length/ring.length:0);
      face(dwarf?17.25:0,trim,[n[0],0,n[1]],-.12);along+=len;
      const under=(p,k)=>[p[0]*k,p[1]-.66,p[2]*k];
      face(0,[under(a,1),under(b,1),under(b,.86),under(a,.86)],[0,-1,0],-.17);
    }
    const center=[0,end[i][1],0];
    face(roof?1:5,[end[i],end[j],center,center],[0,1,0],.05,[end[i],end[j],center,center].map(([x,,z])=>[x,z]));
  }
  if(roof&&dwarf)foundryRoof(f,face);
  else if(roof&&!elf&&!yun&&!nocturne){
    houseRoofTiles(eave,end,round,Number(r.houseId)%313||19,face);
    if(!partsFor(f).some(p=>p.original&&p.kind==='clock'||p.kind==='chimney'||p.kind==='fireplace'))chimney(f,face);
    // Overlapping half-round caps give the ridge its own silhouette in profile.
    const peak=f.wall+.11+f.roof;
    if(!round){
      const reach=Math.abs(end[0][2]),count=Math.max(1,Math.ceil(reach*2/1.48));
      for(let j=0;j<count;j++){
        const z0=-reach+2*reach*j/count,z1=z0+2*reach/count+.08;
        const p=(k,z,rad)=>[Math.cos(k*Math.PI/5)*rad,peak-.09+Math.sin(k*Math.PI/5)*rad,z];
        for(let k=0;k<5;k++){
          const a=(k+.5)*Math.PI/5;
          face(12,[p(k,z0,.39),p(k,z1,.45),p(k+1,z1,.45),p(k+1,z0,.39)],[Math.cos(a),Math.sin(a),0],.04*Math.sin(j*3.7));
        }
      }
    }else if(f.crown<.15){
      const rings=[[.54,-.22],[.68,.08],[.40,.38],[.30,.73],[.07,1.42]];
      for(let j=1;j<rings.length;j++)for(let k=0;k<8;k++){
        const p=(i,row)=>[Math.sin(i*tau/8)*row[0],peak+row[1],Math.cos(i*tau/8)*row[0]];
        const v=[p(k,rings[j-1]),p(k+1,rings[j-1]),p(k+1,rings[j]),p(k,rings[j])];
        face(12,v,cross(diff(v[1],v[0]),diff(v[3],v[0])),.07);
      }
      if(f.wall>25&&f.roof>=11){
        const h=peak+7.2;
        for(let k=0;k<6;k++){
          const at=(i,y)=>[.13*Math.sin(i*tau/6),y,.13*Math.cos(i*tau/6)];
          face(18,[at(k,peak),at(k+1,peak),at(k+1,h),at(k,h)],
            [Math.sin((k+.5)*tau/6),0,Math.cos((k+.5)*tau/6)],.19);
        }
        const cloth=(x,t)=>[x,h-.36-.17*x+.33*Math.sin(x*1.2)-t*(3.36-.43*x),.53*Math.sin(.94*x)];
        for(let j=0;j<12;j++){
          const a=j*.61,b=a+.61;
          const v=[cloth(a,0),cloth(b,0),cloth(b,1),cloth(a,1)];
          face(j===2?19:12,v,cross(diff(v[1],v[0]),diff(v[3],v[0])),.08,null,{facade:[-2,0,0]});
        }
      }
    }
  }
  const mounts=mountedParts(r,panels,neighbors);
  for(const mount of mounts){
    hangWheel(mount,r,terrain,base+anchor);
    if(mount.entrance){
      const {panel,s,depth,radius,entrance}=mount;
      const [x,z]=panel.side.at(s),[nx,nz]=panel.side.normal(s);
      if(mount.item.kind==='dock'){
        // Leave the end over the water open. Approach from the road on the bank.
        const v=depth*.26;
        let best=Infinity;
        for(const sign of [-1,1]){
          const point=t=>[x+nx*v+nz*sign*(radius+t),z+nz*v-nx*sign*(radius+t)];
          const at=t=>Math.max(0,base+mount.y+.05-floor(...point(t)));
          let count=1;
          while(count<10&&at(count*1.13)>(count+1)*.84)count++;
          const run=count*1.13,drop=at(run),end=world(r,...point(run+.6));
          if(terrain.water?.at(...end)<1.4||terrain.edge?.(...end)<2)continue;
          const score=terrain.trail.at(...end)+drop*.3;
          if(score<best){
            best=score;
            mount.sideStair=drop>.28?{count,drop,run,half:Math.min(2.35,v-1.12),v,sign}:null;
          }
        }
      }else{
        const half=Math.min(3.6,radius-1.1);
        const u=limit(entrance.x-s,-radius+half+.88,radius-half-.88);
        const at=t=>Math.max(0,base+mount.y+.05-floor(x+nx*(depth+t)+nz*u,z+nz*(depth+t)-nx*u));
        let count=1;
        while(count<14&&at(count*1.13)>(count+1)*.84)count++;
        const run=count*1.13,drop=at(run);
        if(drop>.28)mount.stair={count,drop,run,half,u};
      }
    }
    quads.push(...partFaces(r,base,mount));
  }
  const lamp=doors[0]||{x:r.x,z:r.z};
  const ring3=points=>points.map(([x,y,z])=>{const [wx,wz]=world(r,x,z);return [wx,base+anchor+y,wz];});
  const solids=houseVolumes(ring3(ring.map(([x,z])=>[x,0,z])),ring3(eave),ring3(end),roof,!!f.support);
  if(elf&&roof&&curvedRoof(f)){
    // Three convex tiers follow the flare instead of clipping adjacent
    // towers against the much larger volume of a straight cone.
    solids.length=1;
    let start=ring3(eave);
    for(const t of [.333333,.666667,1]){
      const next=ring3(tier(eave,end,f,t));
      solids.push(houseVolumes(start,start,next,true)[1]);start=next;
    }
  }
  const model={quads,solids,panels,mounts,buttresses,lift:anchor,deck:base+anchor+f.wall+.11,posts:[],rails:[],lamp:[lamp.x,base+5,lamp.z,doors.length?12:0],doors,base};
  for(const face of reliefQuads(r,model,finishCodes(f.finish)[0]))quads.push(face);
  return model;
}

// Pack the complete batch once. Large roofs used to grow several temporary
// arrays and copy every face object before uploading these same attributes.
export function houseGeometry(T,models,houses,homeIds=[],start=0){
  const task=housePages(T,models,houses,homeIds,start);
  for(;;){
    const next=task.next();
    if(next.done)return next.value;
  }
}

// Process a bounded range of faces per turn for the live editor. Keep the
// numeric inner loop a normal function, also used on synchronous startup.
export function* housePages(T,models,houses,homeIds=[],start=0){
  const vertices=models.reduce((n,m)=>n+4*m.quads.length,0);
  // Each editable house is already submitted separately for clipping and
  // picking. One soil anchor per draw replaces a repeated copy per vertex.
  // Fences still write individual anchors along their length.
  const compact=!!(models.length===1&&houses[0].form&&T.InstancedBufferGeometry&&T.InstancedBufferAttribute);
  const Scalar=compact?Int16Array:Float32Array,precision=compact?32767:1;
  const positions=new Float32Array(vertices*3),normals=new Scalar(vertices*3);
  const uv=new Float32Array(vertices*2),anchors=compact?new Float32Array([houses[0].x,houses[0].z]):new Float32Array(vertices*2);
  const facade=new Float32Array(vertices*3);
  // With equal side lengths the scale and the entire finish are constant
  // across a draw. Unequal rectangular facades keep their own tile scale.
  const shape=compact&&houses[0].form;
  const sharedFinish=shape&&(shape.type==='round'||shape.w===shape.d);
  const finishes=new Uint16Array(sharedFinish?4:vertices*4);
  const animation=new Float32Array(vertices*4),wheels=new Map(),groups=new Map();
  const Part=compact&&start>=0&&start<4095?Uint16Array:Float32Array;
  const parts=new Part(vertices),kinds=new Float32Array(vertices),tones=new Scalar(vertices);
  const indices=vertices<65536?new Uint16Array(vertices/4*6):new Uint32Array(vertices/4*6);
  let v=0,ix=0;
  function write(j,lo,hi){
    const house=houses[j];
    const form=house.form;
    const [wall,paint,roof]=finishCodes(form?.finish);
    const length=form?.type==='round'?tau*form.w:0;
    for(let face=lo;face<hi;face++){
      const f=models[j].quads[face];
      const span=length||(f.section===2||f.section===4?form?.d:form?.w)*2||1;
      if(f.facade?.[0]===-5||f.facade?.[0]===-4){
        const birth=form?.builtAt?(form.builtAt-performance.timeOrigin)/1000:-460;
        for(let k=0;k<4;k++)animation[(v+k)*4+3]=birth;
      }
      if(f.pivot)for(let k=0;k<4;k++)animation.set(f.pivot,(v+k)*4);
      if(f.drive){
        if(!wheels.has(f.drive))wheels.set(f.drive,{pivot:f.pivot,lift:models[j].lift||0,starts:[],bottom:Infinity});
        const wheel=wheels.get(f.drive);wheel.starts.push(v);
        for(let k=0;k<4;k++){
          animation[(v+k)*4+3]=f.drive.angle;
          wheel.bottom=Math.min(wheel.bottom,f.points[k][1]);
        }
      }
      if(f.leaf||f.kind===6){
        const key=f.leaf??homeIds[j];
        if(!groups.has(key))groups.set(key,{leaf:f.leaf,starts:[],value:0});
        groups.get(key).starts.push(v);
        if(f.leaf)for(let k=0;k<4;k++)animation.set(f.leaf.hinge,(v+k)*4);
      }
      const points=f.points,n=f.normal;
      const a=points[0],b=points[1],c=points[2];
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2];
      const flipped=(dy*uz-dz*uy)*n[0]+(dz*ux-dx*uz)*n[1]+(dx*uy-dy*ux)*n[2]<0;
      const part=1+(start+j)*16+(f.section??(f.kind===1||f.kind===3?0:1));
      const scale=Math.round(span*100);
      if(sharedFinish&&face===0)finishes.set([wall,paint,roof,scale]);
      indices[ix++]=v;indices[ix++]=v+1;indices[ix++]=v+2;
      indices[ix++]=v;indices[ix++]=v+2;indices[ix++]=v+3;
      for(let k=0;k<4;k++,v++){
        const i=flipped?3-k:k;
        const pt=points[i],vn=f.normals?f.normals[i]:n,coord=f.uv[i],j3=v*3;
        positions[j3]=pt[0];positions[j3+1]=pt[1];positions[j3+2]=pt[2];
        const inv=f.normals?precision/(Math.hypot(vn[0],vn[1],vn[2])||1):precision;
        normals[j3]=vn[0]*inv;normals[j3+1]=vn[1]*inv;normals[j3+2]=vn[2]*inv;
        uv[2*v]=coord[0];uv[2*v+1]=coord[1];
        if(!compact){anchors[2*v]=house.x;anchors[2*v+1]=house.z}
        parts[v]=part;
        const shade=f.tones?f.tones[i]:f.tone;
        kinds[v]=f.kind;tones[v]=compact?Math.min(1,Math.max(-1,shade))*precision:shade;
        if(f.facade){facade[j3]=f.facade[0];facade[j3+1]=f.facade[1];facade[j3+2]=f.facade[2];}
        if(!sharedFinish){
          finishes[v*4]=wall;finishes[v*4+1]=paint;finishes[v*4+2]=roof;
          finishes[v*4+3]=scale;
        }
      }
    }
  }
  for(let j=0;j<models.length;j++){
    const count=models[j].quads.length;
    for(let lo=0;lo<count;lo+=2048){
      write(j,lo,Math.min(lo+2048,count));
      if(lo+2048<count)yield;
    }
  }
  const geom=compact?new T.InstancedBufferGeometry():new T.BufferGeometry();
  if(compact)geom.instanceCount=1;
  const motion=new T.BufferAttribute(animation,4);
  motion.setUsage(T.DynamicDrawUsage);
  geom.setAttribute('aHome',motion);
  // Off-screen meshes may go many frames without an upload. Coalesce
  // adjacent moving faces and bound the queue while a mill is outside view.
  function changed(start){
    if(!motion.addUpdateRange)return;
    const a=motion.updateRanges,last=a.at(-1),first=start*4;
    if(last?.count===animation.length)return;
    if(last&&last.start+last.count===first){last.count+=16;return;}
    if(a.length>=128){
      motion.clearUpdateRanges();motion.addUpdateRange(0,animation.length);
    }else motion.addUpdateRange(first,16);
  }
  // Stream just the moving leaves and changing glass. The rest of the
  // building (including all roof tiles) stays in the static batch.
  geom.updateWater=(water,dt)=>{
    for(const [drive,w] of wheels){
      const [x,y,z,a]=w.pivot,c=Math.cos(a),s=Math.sin(a);
      let flow=0;
      for(const d of [1.6,2.8,4])for(const u of [-1.5,0,1.5]){
        const f=water?.flowAt?.(x+s*d+c*u,z+c*d-s*u);
        if(f&&f.y>=w.bottom+w.lift-.65&&f.y<y+w.lift)flow+=f.x*c-f.z*s;
      }
      drive.speed+=(-Math.tanh(flow*3)*1.82-drive.speed)*(1-Math.exp(-dt*2.3));
      if(Math.abs(drive.speed)<.0001)continue;
      drive.angle=(drive.angle+dt*drive.speed)%tau;
      for(const start of w.starts){
        for(let k=0;k<4;k++)animation[(start+k)*4+3]=drive.angle;
        changed(start);
      }
      motion.needsUpdate=true;
    }
  };
  geom.updateHomes=lights=>{
    let dirty=false;
    for(const [key,group] of groups){
      const value=group.leaf?group.leaf.swing*(group.leaf.push?-1.52:1.52):(lights.get(key)||0);
      if(value===group.value)continue;
      group.value=value;
      for(const start of group.starts){
        for(let k=0;k<4;k++)animation[4*(start+k)+(group.leaf?2:3)]=value;
        changed(start);
      }
      dirty=true;
    }
    if(dirty)motion.needsUpdate=true;
  };
  geom.setIndex(new T.BufferAttribute(indices,1));
  geom.setAttribute('aFinish',sharedFinish?new T.InstancedBufferAttribute(finishes,4):new T.BufferAttribute(finishes,4));
  geom.setAttribute('aSoilAnchor',compact?new T.InstancedBufferAttribute(anchors,2):new T.BufferAttribute(anchors,2));
  geom.setAttribute('normal',new T.BufferAttribute(normals,3,compact));
  geom.setAttribute('aTone',new T.BufferAttribute(tones,1,compact));
  for(const [key,data,size] of [['position',positions,3],['aUv',uv,2],
    ['aBuildPart',parts,1],['aKind',kinds,1],['aFacade',facade,3]]){
    geom.setAttribute(key,new T.BufferAttribute(data,size));
  }
  return geom;
}

// Only generate the selected wall covering for live previews. The main mesh
// stays intact, so previewing a colour never rebuilds the surrounding village.
export function createReliefPreview(T,group,material){
  const mesh=new T.Mesh(new T.BufferGeometry(),material);
  mesh.frustumCulled=false;mesh.visible=false;group.add(mesh);
  let last=null,lastCode=0;
  return (source,shown,index=-1,codes=[0,0,0])=>{
    material.uniforms.uTryLook.value.set(index+1,...codes);
    const r=shown[index],model=source?.models[index],code=codes[0];
    const target=model&&code&&code!==finishCodes(r.form.finish)[0]?model:null;
    if(last===target&&lastCode===code)return;
    last=target;lastCode=code;
    mesh.visible=false;mesh.geometry.dispose();
    if(!target)return;
    const overlay={...model,quads:reliefQuads(r,model,code)};
    const models=source.models.slice();models[index]=overlay;
    joinModels(shown,models,index);
    mesh.geometry=houseGeometry(T,[overlay],[r],[],index);
    mesh.visible=overlay.quads.length>0;
  };
}

// The renderer displaces each building by the elevation at its foundation.
// Intersect the rendered triangles in that same space, including a flat roof.
export function createHousePicker(T,terrain,time={x:0,y:0}){
  let batches=[];
  const hits=new WeakMap();
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3(),ray=new T.Ray();
  return {
    set(records,models,shown){
      batches=models.map((m,i)=>{
        const prior=hits.get(m);
        if(prior)return {...prior,raw:records[i],record:shown[i]};
        const chunks=[],moving=new Map();
        for(let j=0;j<m.quads.length;j+=32){
          const faces=[],bounds=new T.Box3();
          for(const f of m.quads.slice(j,j+32)){
            if((f.drive||f.facade?.[0]===-6)&&f.pivot){
              if(!moving.has(f.partId))moving.set(f.partId,{faces:[],pivot:f.pivot,drive:f.drive});
              moving.get(f.partId).faces.push(f);
            }else if(!f.pivot)faces.push(f);
          }
          if(!faces.length)continue;
          for(const f of faces)for(const v of f.points)bounds.expandByPoint(a.fromArray(v));
          chunks.push({faces,bounds});
        }
        // Test moving sails in their rest frame with the same phase as
        // the vertex shader. Clock hands already sit over a solid dial.
        for(const group of moving.values()){
          const [x,y,z,yaw]=group.pivot;
          chunks.push({...group,centre:new T.Vector3(x,y,z),axis:new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))});
        }
        const detail={base:m.base+m.lift,chunks,doors:m.doors,panels:m.panels,mounts:m.mounts};
        hits.set(m,detail);
        return {...detail,raw:records[i],record:shown[i]};
      });
    },
    hit(worldRay){
      let nearest=null,distance=Infinity;
      for(const [index,{raw,record,base,chunks,doors,panels,mounts}] of batches.entries()){
        const lift=terrain.blocks?.elevation.at(record.x,record.z)||0;
        ray.copy(worldRay);ray.origin.y-=lift;
        const reach=record.foot+(mounts?.length?21:5),dx=ray.direction.x,dz=ray.direction.z;
        const t=((record.x-ray.origin.x)*dx+(record.z-ray.origin.z)*dz)/(dx*dx+dz*dz||1);
        if(dx*dx+dz*dz>.00001&&Math.hypot(ray.origin.x+t*dx-record.x,ray.origin.z+t*dz-record.z)>reach)continue;
        for(const {faces,bounds,centre,axis,drive} of chunks){
          if(bounds&&!ray.intersectsBox(bounds))continue;
          const test=centre?ray.clone():ray;
          if(centre){
            test.origin.sub(centre).applyAxisAngle(axis,drive?.angle??time.x).add(centre);
            test.direction.applyAxisAngle(axis,drive?.angle??time.x);
          }
          for(const f of faces){
            const v=f.points;a.fromArray(v[0]);b.fromArray(v[1]);c.fromArray(v[2]);
            if(!test.intersectTriangle(a,b,c,false,p)&&!test.intersectTriangle(a,c,b.fromArray(v[3]),false,p))continue;
            const d=test.origin.distanceToSquared(p);if(d>=distance)continue;
            if(centre)ray.at(Math.sqrt(d),p);
            let section=f.section;
            if(section==null){
              const x=p.x-record.x,z=p.z-record.z,co=Math.cos(record.yaw),si=Math.sin(record.yaw);
              const u=x*co-z*si,w=x*si+z*co;
              section=f.kind===1||f.kind===3?0:Math.abs(u)>Math.abs(w)?(u>0?2:4):(w>0?1:3);
            }
            distance=d;nearest={record:raw,display:record,base,lift,doors,panels,mounts,partId:f.partId,section,index,point:[p.x,p.y+lift,p.z],roofSide:f.roofSide,windowId:f.windowId,pier:!!f.pier};
          }
        }
      }
      return nearest;
    }
  };
}

export function bindHouseEditing(T,{terrain,canvas,camera,controls,tools,enabled,mode,selection,stack,commit}){
  const pickRay=new T.Raycaster(),mouse=new T.Vector2(),houses=tools.houses;
  const palette=createFinishPanel(houses,(hit,finish)=>{
    const r=hit.display;
    commit(hit.record,shapedRecord(r,houseShape(r,{finish}),r.houseId));
  });
  const ghost=new T.Mesh(new T.BufferGeometry(),houses.facadeMaterial);
  ghost.frustumCulled=false;ghost.visible=false;houses.mesh.add(ghost);
  let pending=null,lastKey=null;
  function clearPart(){
    pending=null;lastKey=null;ghost.visible=false;
  }
  function previewPart(hit,plan){
    if(!plan?.spans&&(!plan?.mount||['attic','basement'].includes(plan.mount.item.kind))){clearPart();return;}
    const {mount,spans}=plan;
    const key=spans?[hit.index,plan.hall,spans.length].join('/'):[hit.index,mount.item.kind,mount.item.size,mount.radius,mount.s,mount.y].join('/');
    if(key===lastKey)return;
    lastKey=key;
    pending={hit,mount,spans};
    if(ghost.userData.frame)return;
    ghost.userData.frame=requestAnimationFrame(()=>{
      ghost.userData.frame=0;
      if(!pending)return;
      const {hit,mount,spans}=pending;pending=null;
      if(houses.records[hit.index]!==hit.record){clearPart();return;}
      const r=hit.display;
      if(mount)hangWheel(mount,r,terrain,hit.base);
      const quads=spans?spans.flatMap(({span,y})=>galleryFaces(span,y-hit.lift)):partFaces(r,hit.base-hit.lift,mount);
      ghost.geometry.dispose();
      ghost.geometry=houseGeometry(T,[{quads}],[r],[],hit.index);
      ghost.visible=true;
    });
  }
  for(const event of ['cottage-stroke','cottage-reset','cottage-history-change'])addEventListener(event,clearPart);
  const badge=document.createElement('span');
  badge.textContent='↻ 旋转';
  badge.setAttribute('aria-hidden','true');
  Object.assign(badge.style,{position:'fixed',pointerEvents:'none',zIndex:'6',background:'#332e46',color:'#fff5df',padding:'3px 7px',borderRadius:'7px',fontSize:'12px'});
  badge.hidden=true;canvas.parentNode.append(badge);
  let drag=null,hovered=false;
  function rayAt(event){
    const rect=canvas.getBoundingClientRect();
    mouse.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    pickRay.setFromCamera(mouse,camera);return pickRay.ray;
  }
  function pick(event){
    const hit=houses.pick(rayAt(event));if(!hit)return null;
    const r=hit.display,[x,,z]=hit.point;
    const handles=r.form?.type==='round'?r.corners.filter((_,i)=>i%8===0):r.corners;
    const radius=limit(8*(camera.right-camera.left)/(canvas.clientWidth*camera.zoom),1.65,Math.min(...r.half)*.36);
    hit.screenX=event.clientX;
    hit.corner=handles.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<radius);
    hit.foundation=hit.section!==0&&hit.point[1]<=hit.base+Math.min(3,r.form.wall*.28);
    return hit;
  }
  function planePoint(event,y){
    const ray=rayAt(event),t=(y-ray.origin.y)/ray.direction.y;
    return [ray.origin.x+ray.direction.x*t,ray.origin.z+ray.direction.z*t];
  }
  function hover(hit,event){
    hovered=!!hit;
    houses.highlight(hit?1+hit.index*16+hit.section:0);
    const action=mode();
    const label=!hit?'':action==='build'?(partsFor(hit.display.form).some(p=>rooftop(p.kind))?'先拆下屋顶模块再加盖':hit.section===0?'＋ 加盖一层':'点屋顶加盖'):action==='window'?(hit.partId!=null?'请避开墙面装饰':hit.windowId!=null?'拆下窗格':windowAt(hit)?hit.section===0?'＋ 老虎窗':'＋ 墙窗':hit.section===0?'请点墙面或斜屋顶':'请避开门和装饰'):hit.corner&&!event?.shiftKey?'↻ 旋转':'';
    const plan=action==='parts'&&hit?planPart(hit,selection,houses.shown,houses.doors):null;
    previewPart(hit,plan);
    const hint=plan?plan.hint:action==='finish'&&hit?'更换这一层的外观':action==='inside'&&hit?'布置这一层':action==='edit'&&hit?.foundation&&!event?.shiftKey?'↕ 拖动架空高度':label;
    badge.textContent=hint;badge.hidden=!hint||!event;
    if(!badge.hidden){badge.style.left=event.clientX+12+'px';badge.style.top=event.clientY-25+'px';}
    if(hit)canvas.style.cursor=action!=='edit'?'pointer':drag?.mode==='move'?'grabbing':hit.foundation?'ns-resize':hit.corner?'crosshair':drag?.axis==='y'?'ns-resize':drag?.axis==='x'?'ew-resize':'move';
    else canvas.style.removeProperty('cursor');
  }
  function rotated(original,yaw){
    const candidate=shapedRecord({...original,yaw},houseShape(original),original.houseId);
    return tools.fitsHouse(candidate,original)?candidate:null;
  }
  function finish(cancel=false){
    if(!drag)return;
    const {original,hit,id,controlsEnabled}=drag;
    const tap=!cancel&&!drag.axis&&drag.mode==='tap';
    const turnOnTap=drag.mode==='rotate'||(drag.mode==='lift'&&hit.corner&&!hit.pier);
    const last=!cancel&&turnOnTap&&!drag.axis?rotated(original,original.yaw+Math.PI/12):drag.last;
    drag=null;
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    houses.preview(null,null);controls.enabled=controlsEnabled;hover(null);
    if(tap&&mode()==='build'&&hit.section===0&&!partsFor(original.form).some(p=>rooftop(p.kind)))stack(hit);
    if(tap&&mode()==='inside')tools.interiors.open(hit);
    if(tap&&mode()==='finish')palette.open(hit);
    if(tap&&mode()==='parts'&&houses.records[hit.index]===hit.record){
      const plan=planPart(hit,selection,houses.shown,houses.doors);
      const form=changeParts(original.form,plan);
      if(form)commit(hit.record,shapedRecord(original,form,original.houseId));
      else if(selection.kind.endsWith('Hall')){badge.textContent=plan.hint;badge.hidden=false;}
    }
    if(tap&&mode()==='window'&&hit.partId==null){
      const form=windowEdit(hit);if(form)commit(hit.record,shapedRecord(original,form,original.houseId));
    }
    if(!cancel&&last)commit(hit.record,last);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(drag){if(e.pointerId!==drag.id)finish(true);return;}
    if(!enabled()||!e.isPrimary||e.button!==0)return;
    houses.settle?.();
    const hit=pick(e);if(!hit)return;
    e.preventDefault();e.stopImmediatePropagation();
    const original=hit.display,form=houseShape(original);
    const rect=canvas.getBoundingClientRect(),scale=(camera.right-camera.left)/(rect.width*camera.zoom);
    drag={original,form,section:hit.section,id:e.pointerId,x:e.clientX,y:e.clientY,scale,
      mode:mode()!=='edit'?'tap':e.shiftKey?'move':hit.foundation?'lift':hit.corner?'rotate':'shape',start:planePoint(e,hit.point[1]),
      controlsEnabled:controls.enabled,last:null,axis:null,hit};
    controls.enabled=false;canvas.setPointerCapture(e.pointerId);hover(hit,e);
  },true);
  canvas.addEventListener('pointermove',e=>{
    if(!drag){if(enabled()&&!e.buttons)hover(pick(e),e);return;}
    if(e.pointerId!==drag.id)return;
    e.preventDefault();e.stopImmediatePropagation();
    const dx=e.clientX-drag.x,dy=drag.y-e.clientY;
    if(!drag.axis){if(Math.hypot(dx,dy)<3)return;drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';}
    if(drag.mode==='tap')return;
    const {form,scale,section,original}=drag,next={...form};
    if(drag.mode==='lift'){
      if(form.parts?.some(p=>p.kind==='basement')){badge.textContent='请先拆下地下室再架空';badge.hidden=false;return;}
      next.stilts=limit((form.stilts||0)+dy*scale*1.35,0,36);
      if(next.stilts<.35)next.stilts=0;
      drag.last=shapedRecord(original,next,original.houseId);
      houses.preview(drag.hit.record,drag.last);hover(drag.hit,e);return;
    }
    if(drag.mode!=='shape'){
      const [x,z]=planePoint(e,drag.hit.point[1]),[sx,sz]=drag.start;
      let candidate;
      if(drag.mode==='rotate'){
        const delta=Math.atan2(x-original.x,z-original.z)-Math.atan2(sx-original.x,sz-original.z);
        candidate=rotated(original,original.yaw+Math.atan2(Math.sin(delta),Math.cos(delta)));
      }else{
        const moved=shapedRecord({...original,x:original.x+x-sx,z:original.z+z-sz},form,original.houseId);
        candidate=form.support?moved:snapHouse(moved,houses.records.filter(r=>r!==drag.hit.record&&!r.form?.support));
        if(!tools.fitsHouse(candidate,original))candidate=null;
      }
      if(candidate){drag.last=candidate;houses.preview(drag.hit.record,candidate);hover(drag.hit,e);}
      return;
    }
    if(section===0){
      if(drag.axis==='y'){next.roof=limit(form.roof+dy*scale*1.35,0,64);if(next.roof<.65)next.roof=0;}
      else next.crown=limit(form.crown+dx*scale*.041,0,.98);
    }else if(drag.axis==='y')next.wall=limit(form.wall+dy*scale*1.35,6,68);
    else{
      const key=section===2||section===4?'d':'w';
      const size=limit(form[key]+dx*scale,4,32);
      if(form.type==='round')next.w=next.d=size;else next[key]=size;
    }
    if(form.parts?.some(p=>p.kind==='basement'||p.kind==='attic')){
      next.w=Math.max(next.w,6.4);next.d=Math.max(next.d,6.4);
    }
    if(form.parts?.some(p=>p.kind==='attic')){next.roof=Math.max(next.roof,26);next.crown=Math.max(next.crown,.82);}
    if(form.parts?.some(p=>['garden','watch','belfry','spire'].includes(p.kind)))next.roof=0;
    const limited=houses.limitShrink(original,next,houses.shown);
    let candidate=shapedRecord(original,next,original.houseId);
    if(!form.support&&(form.w<next.w||form.d<next.d))candidate=snapHouse(candidate,houses.records.filter(r=>r!==drag.hit.record&&!r.form?.support));
    if((form.w<next.w||form.d<next.d)&&!tools.fitsHouse(candidate,original))return;
    drag.last=candidate;houses.preview(drag.hit.record,candidate);hover(drag.hit,e);
    if(limited){badge.textContent='已达到支撑上层所需的最小尺寸';badge.hidden=false;}
  },true);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(!drag||e.pointerId!==drag.id)return;
    e.stopImmediatePropagation();finish(type!=='pointerup');
  },true);
  canvas.addEventListener('pointerleave',()=>{if(!drag)hover(null);});
  addEventListener('keydown',e=>{if(drag&&e.key==='Escape'){e.preventDefault();finish(true);}},true);
  return {get hovered(){return hovered;},get active(){return !!drag;},clear(){palette.cancel();finish(true);hover(null);}};
}
