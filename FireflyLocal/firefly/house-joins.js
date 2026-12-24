import {gallery,galleryFaces} from './gallery.js';
import {yun} from './yun-map.js';
import {paintSquare} from './yun-timber.js';
export const roofReach=yun?5.5:3;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const distance=(plane,p)=>dot(plane,p)-plane[3];
const epsilon=.00001;

export function insideHouse(record,x,z,margin=0){
  const dx=x-record.x,dz=z-record.z;
  if(record.form?.type==='round')return Math.hypot(dx,dz)<=record.half[0]+margin;
  const co=Math.cos(record.yaw),si=Math.sin(record.yaw);
  return Math.abs(dx*co-dz*si)<=record.half[0]+margin&&Math.abs(dx*si+dz*co)<=record.half[1]+margin;
}

// Signed separation of two convex footprints, with a normal pointing from b to a.
export function separation(a,b){
  let gap=-Infinity,nx=0,nz=0;
  for(const polygon of [a.corners,b.corners])for(let i=0;i<polygon.length;i++){
    const p=polygon[i],q=polygon[(i+1)%polygon.length];
    const len=Math.hypot(p[0]-q[0],p[1]-q[1]);
    let x=(q[1]-p[1])/len,z=(p[0]-q[0])/len;
    if(x*(a.x-b.x)+z*(a.z-b.z)<0){x=-x;z=-z;}
    // A pair of round towers tests 64 axes every pointer move. Accumulate
    // the two extrema in place instead of allocating an array for each axis.
    let near=Infinity,far=-Infinity;
    for(let k=0;k<a.corners.length;k++){
      const v=a.corners[k];
      near=Math.min(near,v[0]*x+v[1]*z);
    }
    for(let k=0;k<b.corners.length;k++){
      const v=b.corners[k];
      far=Math.max(far,v[0]*x+v[1]*z);
    }
    const d=near-far;
    if(d>gap){gap=d;nx=x;nz=z;}
  }
  return {gap,nx,nz};
}
export function joinOffset(record,neighbors){
  let best=null;
  for(const other of neighbors){
    if(Math.hypot(record.x-other.x,record.z-other.z)>record.foot+other.foot+3)continue;
    const hit=separation(record,other);
    const inset=Math.min(record.half[0],other.half[0],10)*.28;
    if(hit.gap< -inset)return null;
    // Leave a deliberate narrow passage available for a manual gallery.
    // A tower's polygon may underestimate its true radius by a sliver.
    if(hit.gap<1&&(!best||hit.gap<best.gap))best={...hit,inset};
  }
  return best&&[-best.nx*(best.gap+best.inset),-best.nz*(best.gap+best.inset)];
}

function upright(ring){
  return ring.map(([x,,z],i)=>{
    const q=ring[(i+1)%ring.length],dx=q[0]-x,dz=q[2]-z,len=Math.hypot(dx,dz);
    return [-dz/len,0,dx/len,(-dz*x+dx*z)/len];
  });
}
// Broad phase for the dense shingles and stonework. The bounds belong to
// the world-space cutter, not to the owner's unlifted face coordinates.
const clipBounds=new WeakMap();
function remember(solid,ring,y0,y1){
  clipBounds.set(solid,{sides:ring.length,y0:y0-epsilon,y1:y1+epsilon});
}
function facingPlane(solid,n,dx,dz){
  let best=0,score=-Infinity;
  for(let i=0;i<n;i++){
    const p=solid[i],s=p[0]*dx+p[2]*dz;
    if(s>score){best=i;score=s;}
  }
  return solid[best];
}
// Prove all four vertices lie outside one *actual* cutting plane. A box
// test alone can miss an interpolated corner on a rotated or round roof.
function separateQuad(p,plane,lo,hi){
  const a=p[0],b=p[1],c=p[2],d=p[3],nx=plane[0],nz=plane[2],e=plane[3]+.48;
  return a[1]>hi&&b[1]>hi&&c[1]>hi&&d[1]>hi||
    a[1]<lo&&b[1]<lo&&c[1]<lo&&d[1]<lo||
    a[0]*nx+a[2]*nz>e&&b[0]*nx+b[2]*nz>e&&c[0]*nx+c[2]*nz>e&&d[0]*nx+d[2]*nz>e;
}
export function houseVolumes(foot,eave,ridge,pitched,platform=false){
  const wall=[...upright(foot),...(platform?[[0,-1,0,1-foot[0][1]]]:[]),[0,1,0,eave[0][1]]];
  remember(wall,foot,platform?foot[0][1]-1:-Infinity,eave[0][1]);
  if(!pitched)return [wall];
  const roof=upright(eave);
  for(let i=0;i<eave.length;i++){
    const a=eave[i],b=eave[(i+1)%eave.length],c=ridge[i];
    const dx=b[0]-a[0],dz=b[2]-a[2],rise=c[1]-a[1];
    const n=[-dz*rise,dz*(c[0]-a[0])-dx*(c[2]-a[2]),dx*rise];
    const len=Math.hypot(...n),normal=n.map(v=>v/len);
    roof.push([...normal,dot(normal,a)]);
  }
  roof.push([0,-1,0,.66-eave[0][1]],[0,1,0,ridge[0][1]]);
  remember(roof,eave,eave[0][1]-.66,ridge[0][1]);
  return [wall,roof];
}

function split(poly,plane){
  const inside=[],outside=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],da=distance(plane,a),db=distance(plane,b);
    (da<=0?inside:outside).push(a);
    if((da<0&&db>0)||(da>0&&db<0)){
      const t=da/(da-db),v=a.map((n,k)=>n+(b[k]-n)*t);
      inside.push(v);outside.push(v);
    }else if(da===0)outside.push(a);
  }
  return [inside,outside];
}

// Keep the outside pieces of each textured triangle. Vertex interpolation
// includes UV and smooth normals, so a cut continues the existing shingle rows.
export function subtract(face,solid,lift,ownsTie){
  let cutting;
  for(const plane of solid){
    let lo=Infinity,hi=-Infinity;
    const offset=plane[1]*lift-plane[3];
    const points=face.points,nx=plane[0],ny=plane[1],nz=plane[2];
    for(let i=0;i<4;i++){
      const p=points[i];
      const d=nx*p[0]+ny*p[1]+nz*p[2]+offset;
      lo=Math.min(lo,d);hi=Math.max(hi,d);
    }
    // The sill and corner stones stand just proud of a wall. Where two
    // facades align, keep only one copy of this masonry along the overlap.
    if(face.kind===9&&lo>epsilon&&hi<.17&&hi-lo<epsilon&&Math.abs(plane[1])<epsilon&&dot(face.normal,plane)>.999){
      if(ownsTie)return [face];
      continue;
    }
    if(lo>epsilon)return [face];
    if(lo>=-epsilon&&hi<=epsilon&&ownsTie&&dot(face.normal,plane)>.99)return [face];
    if(hi>epsilon)(cutting??=[]).push(plane);
  }
  if(!cutting)return [];
  // A clipped triangle repeats its last corner to keep the picking layout.
  // Share constant attributes, but continue to interpolate the UVs on
  // actual textured surfaces and the vertex normals on rounded masonry.
  const n=face.normal,smooth=face.normals;
  const flat=!smooth?[n,n,n,n]:smooth[0]===n&&smooth.every(v=>v===n)?smooth:null;
  const plain=face.uv===paintSquare&&face.kind>=17.095&&face.kind<17.44&&(face.kind<17.145||face.kind>17.18);
  const verts=face.points.map(([x,y,z],i)=>{
    const t=face.uv[i],v=smooth?.[i]||n;
    return [x,y+lift,z,t[0],t[1],v[0],v[1],v[2]];
  });
  const out=[];
  for(const tri of [[0,1,2],[0,2,3]]){
    let remaining=tri.map(i=>verts[i]);
    for(const plane of cutting){
      const [inner,outer]=split(remaining,plane);remaining=inner;
      for(let i=2;i<outer.length;i++){
        const a=outer[0],b=outer[i-1],c=outer[i];
        const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
        if(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)<1e-7)continue;
        const p=[c[0],c[1]-lift,c[2]],points=[[a[0],a[1]-lift,a[2]],[b[0],b[1]-lift,b[2]],p,p];
        let uv=face.uv,normals=flat;
        if(!plain){const t=[c[3],c[4]];uv=[[a[3],a[4]],[b[3],b[4]],t,t];}
        if(!flat){const t=[c[5],c[6],c[7]];normals=[[a[5],a[6],a[7]],[b[5],b[6],b[7]],t,t];}
        out.push({...face,points,uv,normals});
      }
      if(remaining.length<3)break;
    }
  }
  return out;
}

// Clip an eave panel by the neighbouring wall volume. The new edges
// lying in vertical cutting planes get individual folded flashing tiles.
function flashing(f,solid,lift){
  if(f.kind!==14||f.roofSide==null)return [];
  let poly=f.points.map(([x,y,z])=>[x,y+lift,z]);
  for(const plane of solid){
    poly=split(poly,plane)[0];
    if(poly.length<3)return [];
  }
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const n=solid.find(p=>Math.abs(p[1])<epsilon&&Math.abs(distance(p,a))<epsilon&&Math.abs(distance(p,b))<epsilon);
    if(!n)continue;
    const length=Math.hypot(...b.map((v,j)=>v-a[j]));
    if(length<.13)continue;
    const count=Math.ceil(length/1.22);
    for(let k=0;k<count;k++){
      const at=(t,w,h)=>a.map((v,j)=>v+(b[j]-v)*t/count+w*n[j]+(j===1?h-lift:0));
      const u=k+.006,v=k+.994;
      for(const [w,h,d,e] of [[.025,.82,.13,.48],[.13,.48,.56,.27]]){
        out.push({...f,kind:12,flashing:true,tone:.095+.034*Math.sin(k*14),
          points:[at(u,w,h),at(v,w,h),at(v,d,e),at(u,d,e)],uv:[[0,0],[1,0],[1,.46],[0,.46]]});
      }
    }
  }
  return out;
}
// A decorative piece can pass behind its own facade or the room below
// an elevated walk. Cut only the interior, retaining the outside reveals.
export function roomVolume(r){
  const sides=r.corners.map(([x,z],i)=>{
    const [u,v]=r.corners[(i+1)%r.corners.length],n=Math.hypot(u-x,v-z);
    const nx=(z-v)/n,nz=(u-x)/n;
    return [nx,0,nz,nx*x+nz*z-.24];
  });
  return [[0,-1,0,-r.baseWorld-.27],[0,1,0,r.baseWorld+r.form.wall-.13],...sides];
}

function* trimEaves(model,room){
  if(!Number.isFinite(room.baseWorld))return;
  const solid=roomVolume(room),out=[],lift=model.lift;
  const y0=room.baseWorld-lift+.269,y1=room.baseWorld-lift+room.form.wall-.129;
  for(let j=0;j<model.quads.length;j++){
    if((j&4095)===4095)yield;
    const f=model.quads[j];
    if(f.kind<17||f.kind>=17.5){out.push(f);continue;}
    const [a,b,c,d]=f.points;
    if(Math.min(a[1],b[1],c[1],d[1])>y1||Math.max(a[1],b[1],c[1],d[1])<y0){out.push(f);continue;}
    const parts=subtract(f,solid,lift,false);
    for(const q of parts)out.push(q);
  }
  model.quads=out;
}
export function* clipHouse(records,models,i){
    const current=models[i],r=records[i];if(!current.solids)return;
    if(yun)yield* trimEaves(current,r);
    for(let j=0;j<models.length;j++){
      if(i===j||!models[j].solids)continue;
      const neighbor=models[j],other=records[j];
      if(Math.hypot(r.x-other.x,r.z-other.z)>r.foot+other.foot+roofReach)continue;
      const gap=separation(r,other).gap;
      if(gap>2.5){
        if(yun&&gap<roofReach)yield* trimEaves(current,other);
        continue;
      }
      for(const [index,solid] of neighbor.solids.entries()){
        const sharedDeck=index===0&&!r.form.roof&&!other.form.roof&&Math.abs(current.deck-neighbor.deck)<.2;
        const parapetCut=sharedDeck?[...solid.slice(0,-1),[0,1,0,neighbor.deck+1.6]]:null;
        // A second skin on a coplanar wall would flicker across an entire
        // overlap. Give the same building ownership of wall and facing.
        const skinCut=index===0&&i>j?solid.map(p=>{
          const aligned=Math.abs(p[1])<epsilon&&current.solids[0].some(q=>dot(p,q)>.99999&&Math.abs(p[3]-q[3])<.01);
          return aligned?[p[0],p[1],p[2],p[3]+.27]:p;
        }):null;
        const clip=f=>{
          if(skinCut&&f.kind>=23)return subtract(f,skinCut,current.lift,false);
          const merlon=sharedDeck&&f.section===0&&f.points.some(p=>p[1]+current.lift>current.deck+.3);
          const pieces=subtract(f,merlon?parapetCut:solid,current.lift,i<j);
          if(index===0&&pieces.length&&pieces[0]!==f&&f.kind===14)pieces.push(...flashing(f,solid,current.lift));
          return pieces;
        };
        const out=[];
        const bounds=clipBounds.get(solid);
        const plane=bounds&&facingPlane(solid,bounds.sides,r.x-other.x,r.z-other.z);
        const lo=bounds?.y0-current.lift,hi=(sharedDeck?neighbor.deck+1.6+epsilon:bounds?.y1)-current.lift;
        for(let k=0;k<current.quads.length;k++){
          if((k&2047)===2047)yield;
          const face=current.quads[k];
          if(bounds&&separateQuad(face.points,plane,lo,hi)){out.push(face);continue;}
          const pieces=clip(face);
          if(pieces.length===1)out.push(pieces[0]);
          else for(const q of pieces)out.push(q);
        }
        current.quads=out;
      }
    }
}
export function joinModels(records,models,only=null){
  for(let i=only??0;i<(only==null?models.length:only+1);i++){
    for(const step of clipHouse(records,models,i)){}
  }
  if(only==null)for(let i=0;i<models.length;i++)for(let j=i+1;j<models.length;j++){
    const m=models[i],f=gallery(records[i],records[j],records,m.doors,models[j].doors);
    if(f)m.quads.push(...galleryFaces(f,m.base+.14));
  }
  return models;
}

// Intersect the bisecting plane with both convex hulls. A single threshold
// owns both directions; the two facades need not have parallel edges.
// For an overlapping corner the minimum separating axis can cut off an
// entire wing of the larger room. Use the actual common chord instead.
// Rendering, clearance checks and traversal all consume the same frame.
export function partition(a,b){
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  const axis=separation(a,b);
  if(axis.gap>=-.18)return axis;
  const hits=[];
  for(const [[x,z],[x1,z1]] of a.walls)for(const [[u,v],[u1,v1]] of b.walls){
    const dx=x1-x,dz=z1-z,du=u1-u,dv=v1-v,det=dx*dv-dz*du;
    if(Math.abs(det)<1e-8)continue;
    const t=((u-x)*dv-(v-z)*du)/det,s=((u-x)*dz-(v-z)*dx)/det;
    if(t<0||t>1||s<0||s>1)continue;
    const p={x:x+t*dx,z:z+t*dz};
    if(!hits.some(q=>dist(p,q)<.001))hits.push(p);
  }
  if(hits.length!==2||dist(...hits)<2)return axis;
  const [p,q]=hits,length=dist(p,q);
  let nx=(p.z-q.z)/length,nz=(q.x-p.x)/length;
  if((a.x-b.x)*nx+(a.z-b.z)*nz<0){nx=-nx;nz=-nz;}
  const mid=-nx*p.x-nz*p.z;
  if(-nx*a.x-nz*a.z>=mid||-nx*b.x-nz*b.z<=mid)return axis;
  return {nx,nz,mid};
}
