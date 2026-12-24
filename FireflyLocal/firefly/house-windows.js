import {nocturne} from './night-map.js';
import {pointedWindow} from './night-masonry.js';
import {yun} from './yun-map.js';
import {lattice} from './yun-lattice.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
import {IVORY,INK,STAR,PALE,GOLD,GLAZE,archTrim,roofInset} from './elf-joinery.js';
import {blocksNewPane} from './facade-parts.js';
import {canopyTiles} from './roof-tiles.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tau=Math.PI*2;

// Coordinates belong to the facade, so an opening follows a resize or rotation.
export function windowAt(hit){
  if(hit.pier)return null;
  const r=hit.display,f=r.form,round=f.type==='round',roof=hit.section===0;
  if(roof&&(!f.roof||hit.roofSide==null))return null;
  const dx=hit.point[0]-r.x,dz=hit.point[2]-r.z,c=Math.cos(r.yaw),s=Math.sin(r.yaw);
  let x=dx*c-dz*s,z=dx*s+dz*c;
  const side=round?0:roof?hit.roofSide:hit.section-1;
  const y=hit.point[1]-hit.base;
  const h=roof?clamp((y-f.wall-.11)/f.roof,.04,.72):clamp(y/f.wall,.18,.85);
  if(roof){
    const t=elf?roofInset(f,h):h;
    x/=((f.w+1.15)/f.w)*(1-t+t*(round?f.crown*.49:.007));
    z/=((f.d+1.15)/f.d)*(1-t+t*(round?f.crown*.49:f.crown));
  }
  const u=round?(Math.atan2(x,z)/tau+1)%1:clamp([x/f.w,-z/f.d,-x/f.w,z/f.d][side]*.5+.5,0,1);
  if(!roof){
    const len=round?tau*f.w:2*(side%2?f.d:f.w);
    if(blocksNewPane(hit,side,round?u*len:clamp(u*len,2.4,len-2.4),h*f.wall))return null;
    if(hit.doors.some(d=>d.side===side&&blocksWindow(u*len,d.s,len,round,Math.max(.25,h*f.wall-2.25),f)))return null;
  }
  return {surface:roof?'roof':'wall',side,u,h};
}

function blocksWindow(s,door,length,round,bottom,form){
  let distance=Math.abs(s-door);
  if(round)distance=Math.min(distance,length-distance);
  const width=Math.min(2.9,form.w*.43,form.wall*.33);
  return distance<width+1.9&&bottom<Math.min(6.4,form.wall*.52,form.wall-width-1)+width+.7;
}

export function windowEdit(hit){
  const r=hit.display,form=r.form,windows=[...(form.windows||[])];
  if(hit.windowId!=null){
    const next={...form,windows:windows.filter(w=>w.id!==hit.windowId)};
    if(form.parts)next.parts=form.parts.map(p=>{
      if(p.window!==hit.windowId)return p;
      const {window,...part}=p;
      const mount=hit.mounts?.find(m=>m.item.id===p.id);
      const adjacent=mount?.bay?.ids.find(id=>id!==window);
      if(adjacent!=null)part.window=adjacent;
      return part;
    });
    return next;
  }
  const w=windowAt(hit);if(!w)return null;
  const width=form.type==='round'?tau*form.w:2*(w.side%2?form.d:form.w);
  if(windows.some(v=>{
    const d=Math.abs(v.u-w.u),gap=form.type==='round'?Math.min(d,1-d):d;
    return v.surface===w.surface&&v.side===w.side&&gap*width<2.3&&
      Math.abs(v.h-w.h)*(w.surface==='roof'?form.roof:form.wall)<2.8;
  }))return null;
  windows.push({...w,id:Math.max(0,...windows.map(v=>v.id))+1});
  return {...form,windows};
}

export function facadeWindows({r,side,idx,entries,floor,base,neighbors,world,face,opening}){
  const f=r.form,round=f.type==='round',L=side.length;
  for(const surface of ['wall','roof']){
    const roof=surface==='roof';
    if(roof&&!f.roof)continue;
    const slots=(f.windows||[]).filter(w=>w.side===idx&&w.surface===surface).map(w=>{
      const h=roof?(elf?roofInset(f,w.h):w.h):0;
      const scaleX=roof?(1+1.15/f.w)*(1-h+h*(round?f.crown*.49:.007)):1;
      const scaleZ=roof?(1+1.15/f.d)*(1-h+h*(round?f.crown*.49:f.crown)):1;
      const scale=idx%2?scaleZ:scaleX;
      const s=round?w.u*L:clamp(w.u*L,Math.min(L/2,2.4/scale),Math.max(L/2,L-2.4/scale));
      const [x,z]=side.at(s),[nx,nz]=side.normal(s);
      const pos=world(r,x+nx*1.1,z+nz*1.1);
      const terrace=neighbors.some(n=>!n.form.roof&&Math.abs(n.baseWorld+n.form.wall-(r.baseWorld+w.h*f.wall-2.6))<1.8&&
        n.walls.every(([a,b])=>(b[0]-a[0])*(pos[1]-a[1])-(b[1]-a[1])*(pos[0]-a[0])<=.5));
      const ground=floor(x+nx,z+nz)-base;
      const low=!roof&&(terrace||(!f.support&&w.h*f.wall-ground<4.1));
      const y=roof?f.wall+.11+w.h*f.roof:low?Math.max(.24,terrace?w.h*f.wall-2.7:ground+.25):clamp(w.h*f.wall-2.25,.5,Math.max(.5,f.wall-5.1));
      return {...w,s,y,scaleX,scaleZ,scale,low};
    }).filter(w=>roof||!entries.some(door=>blocksWindow(w.s,door,L,round,w.y,f)));
    slots.sort((a,b)=>a.s-b.s);
    if(round&&slots.length>1){
      let gap=-1,start=0;
      for(let i=0;i<slots.length;i++){const d=(i+1===slots.length?L:0)+slots[(i+1)%slots.length].s-slots[i].s;if(d>gap){gap=d;start=(i+1)%slots.length;}}
      slots.push(...slots.splice(0,start).map(w=>({...w,s:w.s+L})));
    }
    const groups=[];
    for(const w of slots){
      // Windows on another floor may be interleaved in facade order.
      const g=groups.findLast(row=>{
        const prev=row.at(-1);
        return row.length<3&&(w.s-prev.s)*w.scale<6.6&&Math.abs(row[0].y-w.y)<1.65&&w.low===prev.low;
      });
      if(g)g.push(w);else groups.push([w]);
    }
    for(const group of groups)buildOpening(group,side,round,roof,f,face,opening);
  }
}

// All the panes share one outer casing. The seams below divide the geometry
// for picking a particular casement, without adding a frame at each seam.
function buildOpening(group,side,round,roof,f,face,opening){
  const count=group.length,first=group[0],last=group.at(-1),middle=(first.s+last.s)/2;
  const mean=key=>group.reduce((sum,w)=>sum+w[key],0)/count;
  const y=mean('y'),sx=mean('scaleX'),sz=mean('scaleZ'),scale=mean('scale');
  const centers=group.map(w=>(w.s-middle)*scale);
  const extent=Math.min(1.88,side.length*scale*.48);
  const left=centers[0]-extent,right=centers.at(-1)+extent;
  const seams=[left,...centers.slice(1).map((x,i)=>(centers[i]+x)/2),right];
  const [ox,oz]=side.at(middle),n=side.normal(middle),tangent=[n[1],-n[0]];
  const H=first.low?5.0:count===3?4.9:4.2;
  if(!roof)opening?.(middle+left,middle+right,y-.3,y+H+.1,group.map(w=>w.id));
  const depth=roof?(dwarf?Math.max(1.65,(round?f.w:first.side%2?f.w:f.d)*.14):1.45):count===3?.72:.32;
  const half=(right-left)/2,capRise=roof?1.15:count===3?.76:.55;
  // A three-light bay has a proud central light and angled returns.
  const bow=x=>count===3?.92*(1-clamp((Math.abs(x)-half*.32)/(half*.68),0,1)):0;
  const point=(x,h,d)=>{
    if(!round)return [ox*sx+tangent[0]*x+n[0]*d,y+h,oz*sz+tangent[1]*x+n[1]*d];
    const s=middle+x/scale,[a,b]=side.at(s),[nx,nz]=side.normal(s);
    return [a*sx+nx*d,y+h,b*sz+nz*d];
  };
  const owner=x=>group[Math.min(count-1,seams.slice(1).filter(s=>s<x).length)].id;
  const localNormal=v=>{
    const a=v[1].map((x,i)=>x-v[0][i]),b=v[3].map((x,i)=>x-v[0][i]);
    return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  };
  function panel(kind,v,tone=0,uv=null,id=owner(v.reduce((s,p)=>s+p[0],0)/4)){
    const pts=v.map(p=>point(...p));
    const custom=typeof kind==='object';
    face(custom?kind.kind:kind,pts,localNormal(pts),tone,uv,
      custom?{windowId:id,facade:kind.facade}:{windowId:id});
  }
  const profile=[left,...seams.slice(1,-1),right];
  function strip(kind,a,b,lo,hi,back,front,tone=0,curved=true){
    const cut=[a,...profile.filter(x=>x>a+.001&&x<b-.001),b];
    const d=x=>curved?bow(x):0;
    for(let j=1;j<cut.length;j++){
      const x=cut[j-1],z=cut[j],l=d(x),r=d(z);
      panel(kind,[[x,lo,l+front],[z,lo,r+front],[z,hi,r+front],[x,hi,l+front]],tone);
      panel(kind,[[x,hi,l+front],[z,hi,r+front],[z,hi,r+back],[x,hi,l+back]],tone+.025);
    }
    for(const x of [a,b]){
      const d0=d(x),v=[[x,lo,d0+back],[x,lo,d0+front],[x,hi,d0+front],[x,hi,d0+back]];
      panel(kind,x===a?v:v.reverse(),tone);
    }
  }
  // Timber cheeks return into the pitched roof; a wall canopy returns to plaster.
  const back=roof?-Math.min(12,(H+.7)*Math.max(f.w,f.d)/Math.max(1,f.roof)+1.2):-.25;
  if(roof)strip(dwarf?16.12:0,left,right,-.4,H,back,depth-.10,-.05);
  strip(0,left,right,-.05,H,depth-.45,depth,-.10);
  for(let i=0;i<count;i++){
    const a=seams[i]+(i===0?.22:0),b=seams[i+1]-(i===count-1?.22:0);
    const dlo=depth+bow(seams[i])+.04,dhi=depth+bow(seams[i+1])+.04;
    panel(6,[[a,.18,dlo],[b,.18,dhi],[b,H-.19,dhi],[a,H-.19,dlo]],0,
      [[-1,-1],[1,-1],[1,1],[-1,1]],group[i].id);
  }
  if(nocturne){
    pointedWindow({left,right,H,headroom:f.wall-y-H,seams,depth,back,roof,strip,bow,panel});
    return;
  }
  if(yun){
    lattice({left,right,H,headroom:f.wall-y-H,seams,depth,back,roof,strip,bow,panel});
    return;
  }
  if(elf){
    strip(IVORY,left-.23,right+.23,-.34,.08,depth-.4,depth+.49,.07);
    strip(GOLD,left-.25,right+.25,-.24,-.14,depth+.48,depth+.55);
    for(const x of seams){
      strip(IVORY,x-.16,x+.16,.01,H-.05,depth-.19,depth+.24);
      strip(GOLD,x-.043,x+.043,.05,H+.06,depth+.18,depth+.30);
      strip(PALE,x-.24,x+.24,H-.39,H-.15,depth+.15,depth+.33);
    }
    for(let i=0;i<count;i++){
      const a=seams[i],b=seams[i+1],mid=(a+b)/2,radius=(b-a)/2-.17;
      const peak=Math.min(roof?2.11:Math.max(0,f.wall-y-H-1.25),count===3&&i===1?2.08:1.47);
      const frame=(x,h,d)=>point(x,h,d+bow(x));
      const cap=(x,h,d)=>[x,h,d+bow(x)];
      // A shared mullion and three narrow lancets become one bay with an
      // elevated centre. The lights retain their individual selection IDs.
      const spring=H-.81;
      strip(INK,mid-.045,mid+.045,.06,H-.12,depth+.05,depth+.145);
      if(peak>.04){
        for(let j=0;j<10;j++){
          const p=k=>mid+radius*(k*.2-1);
          const h=x=>Math.sqrt(Math.max(0,1-Math.abs(x-mid)/radius));
          const top=x=>H+peak*h(x);
          const x=p(j),z=p(j+1);
          panel(6,[cap(x,H-.21,depth+.064),cap(z,H-.21,depth+.064),cap(z,top(z),depth+.064),cap(x,top(x),depth+.064)],0,
            [[j*.2-1,0],[j*.2-.8,0],[j*.2-.8,h(z)],[j*.2-1,h(x)]],group[i].id);
          if(roof)panel(GLAZE,[cap(x,top(x),depth+.19),cap(z,top(z),depth+.19),
            [z,H+peak+.24,back],[x,H+peak+.24,back]],.04,null,group[i].id);
        }
      }
      archTrim(frame,(k,v,n,t)=>face(k,v,n,t,null,{windowId:group[i].id}),mid,radius,spring,.81+peak,depth+.18,.133);
      const h=spring+.36*peak;
      panel(STAR,[cap(mid-.24,h,depth+.245),cap(mid,h-.43,depth+.31),cap(mid+.24,h,depth+.245),cap(mid,h+.47,depth+.31)],0,null,group[i].id);
    }
    return;
  }
  for(const x of [left+.13,right-.13])strip(dwarf?17.25:0,x-.13,x+.13,.02,H+.06,depth-.12,depth+.22,.10);
  if(dwarf){
    for(const x of [left+.22,right-.22]){
      strip(17.25,x-.34,x+.34,H-.84,H+.15,depth-.09,depth+.35);
      strip(17.4,x-.13,x+.13,H-.58,H-.13,depth+.33,depth+.39);
    }
    strip(17.25,left-.08,right+.08,H-.08,H+.19,depth+.29,depth+.41);
  }
  for(const x of seams.slice(1,-1))strip(0,x-.105,x+.105,.10,H-.06,depth-.07,depth+.23,.08);
  if(count===1)strip(0,-.06,.06,.12,H-.10,depth,depth+.13,.09);
  strip(0,left,right,H-.15,H+.16,depth-.20,depth+.30,.11);
  strip(5,left-.20,right+.20,-.34,.08,depth-.4,depth+.52,.07);

  if(roof||count>1){
    const eave=depth+(count===3?1.18:.72),lo=left-.38,hi=right+.38;
    // Individual tile strips meet under one continuous fascia. Subdivision
    // here follows the circumference of a tower, not the number of casements.
    const span=hi-lo,segments=Math.max(1,Math.ceil(span/(round?2.1:3.5)));
    const surface=(u,t)=>{
      const x=lo+span*u;
      return point(x,H+.24+capRise*t,(eave+bow(x))*(1-t)+back*t);
    };
    for(let j=0;j<segments;j++){
      const a=j/segments,b=(j+1)/segments;
      const v=[surface(a,0),surface(b,0),surface(b,1),surface(a,1)];
      face(dwarf?16.76:14,v,localNormal(v),-.08,null,{windowId:owner(lo+span*(a+b)/2)});
    }
    if(dwarf){
      for(let j=0;j<=segments;j++){
        const u=j/segments,width=.095/span;
        const v=[surface(u-width,0),surface(u+width,0),surface(u+width,1),surface(u-width,1)].map(([x,y,z])=>[x,y+.041,z]);
        face(17.25,v,localNormal(v),0,null,{windowId:owner(lo+span*u)});
      }
      strip(17.25,lo-.07,hi+.07,H+.15,H+.32,eave-.28,eave+.1);
      strip(16.12,lo,hi,H-.15,H+.17,eave-.18,eave+.05);
      for(const x of [lo+.18,hi-.18])strip(17.4,x-.11,x+.11,H-.10,H+.12,eave+.05,eave+.12);
    }else canopyTiles(surface,span,first.id,(kind,v,n,t,uv,m)=>face(kind,v,n,t,uv,{windowId:owner(lo+span*m.canopyU)}));
    for(const x of [lo,hi]){
      const cheek=[[x,H+.21,eave],[x,H+.21,back],[x,H+.24+capRise,back],[x,H+.24,eave]];
      panel(dwarf?16.12:0,x===hi?cheek.reverse():cheek,.08);
    }
    strip(0,lo,hi,H-.06,H+.24,eave-.55,eave,.12);
    if(!roof)for(const x of [left+.35,right-.35])
      panel(0,[[x-.13,H-.08,eave-.21],[x+.13,H-.08,eave-.21],[x+.13,H-.90,.12],[x-.13,H-.90,.12]],.04);
  }
  if(first.low){strip(5,left-.23,right+.23,-.55,-.29,depth-.35,depth+1.08,.07);return;}
  if(dwarf){
    strip(16,left-.12,right+.12,-.71,-.24,depth+.06,depth+.88,.1);
    strip(17.25,left-.16,right+.16,-.48,-.29,depth+.78,depth+.95,.06);
    return;
  }
  strip(0,left-.12,right+.12,-.65,-.23,depth+.06,depth+.88,.10);
  const leaves=Math.ceil((right-left)*1.55);
  for(let j=0;j<leaves;j++){
    const x=left+(right-left)*(j+.5)/leaves,d=depth+.69+bow(x),wave=Math.sin(j*4.27+first.id),h=.16+wave*.22;
    panel(10,[[x-.33,-.22,d],[x+.13,-.22,d+.17],[x+.39,h+.17,d+.14],[x-.11,h+.24,d]],.10*wave);
    if(j%3!==1)panel(15,[[x-.16,h,d+.17],[x,h-.14,d+.21],[x+.18,h+.08,d+.19],[x,h+.24,d+.13]],wave);
  }
}
