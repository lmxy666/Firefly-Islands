import {sweptBounds} from './scene-bounds.js';
import {transitionFan} from './terrain-seams.js';

// The same order of triangles, shore clipping and normal samples as the
// original terrain. Share a grid vertex within each tile and only retessellate
// tiles touched by a brush. Clipped shoreline vertices stay off the grid.
export function capitalGround(T,material,terrain,size,split,within,tiles,margin,decorate=null){
  const {box,edge,height,normal,water,trail}=terrain;
  const mesh=decorate?new T.Group():new T.Mesh(new T.BufferGeometry(),material),chunks=new Map();
  const x0=box.x0-size,z0=box.z0-size,step=size/split;
  const cols=Math.ceil((box.x1+size-x0)/size),rows=Math.ceil((box.z1+size-z0)/size);
  const stride=tiles*split+1,side=stride+4;
  // Scratch maps are scoped to one tile, so small edits never allocate a
  // second full-size heightfield and a patch cannot see stale samples.
  const roadSplit=split===4?2:split;
  const grid=new Int32Array(stride*stride),edges=new Float64Array(stride*stride);
  const levels=new Float64Array(side*side),cache=new Int8Array((tiles+2)**2);
  function tessellate(col,row){
    const pos=[],nor=[],idx=[];
    const first=col*tiles,top=row*tiles;
    const ox=first*split,oz=top*split;
    grid.fill(-1);edges.fill(NaN);levels.fill(NaN);cache.fill(-1);
    function fine(i,j){
      const key=(j-top+1)*(tiles+2)+(i-first+1);
      if(cache[key]<0){
        const x=x0+(i+.5)*size,z=z0+(j+.5)*size;
        // Paths are coloured per pixel. Only the banks undergo fine
        // displacement. Keep a one-unit grid for paths on a hillside.
        cache[key]=water.at(x,z)<=within?split:trail.at(x,z)<=within?roadSplit:1;
      }
      return cache[key];
    }
    function level(k,x,z){
      if(Number.isNaN(levels[k]))levels[k]=height(x,z);
      return levels[k];
    }
    function vertex(p){
      const [x,z,i,j]=p;
      if(i===undefined){
        const n=pos.length/3;
        pos.push(x,height(x,z),z);nor.push(...normal(x,z));return n;
      }
      const k=(j-oz)*stride+i-ox;
      if(grid[k]!==-1)return grid[k];
      const l=(j-oz+2)*side+i-ox+2;
      const dx=level(l+2,x+1,z)-level(l-2,x-1,z),dz=level(l+2*side,x,z+1)-level(l-2*side,x,z-1);
      const mag=Math.hypot(dx,2,dz);
      grid[k]=pos.length/3;
      pos.push(x,level(l,x,z),z);nor.push(-dx/mag,2/mag,-dz/mag);
      return grid[k];
    }
    function distance(p){
      const k=(p[3]-oz)*stride+p[2]-ox;
      if(Number.isNaN(edges[k]))edges[k]=edge(p[0],p[1]);
      return edges[k];
    }
    function poly(points){
      const n=points.length,d=points.map(distance);
      let surface=points;
      if(!d.every(value=>value>0)){
        if(d.every(value=>value<=0))return;
        surface=[];
        for(let j=0;j<n;j++){
          const b=(j+1)%n,a=points[j],c=points[b];
          if(d[j]>0)surface.push(a);
          if((d[j]>0)!==(d[b]>0)){
            const t=d[j]/(d[j]-d[b]);
            surface.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]);
          }
        }
      }
      const vertices=surface.map(vertex);
      for(let j=1;j<vertices.length-1;j++)idx.push(vertices[0],vertices[j],vertices[j+1]);
    }
    function square(x,z,i,j,w,n){
      const a=[x,z,i,j],b=[x,z+w,i,j+n],c=[x+w,z+w,i+n,j+n],d=[x+w,z,i+n,j];
      if(distance(a)>0&&distance(b)>0&&distance(c)>0&&distance(d)>0){
        const u=vertex(a),q=vertex(b),v=vertex(c);
        // Store vertices in winding order, including the shared diagonal.
        idx.push(u,q,v,u,v,vertex(d));
      }else poly([a,b,c,d]);
    }
    for(let j=top;j<Math.min(top+tiles,rows);j++)for(let i=first;i<Math.min(first+tiles,cols);i++){
      const x=x0+i*size,z=z0+j*size,a=i*split,b=j*split;
      const div=fine(i,j);
      if(div===split){
        for(let s=0;s<split;s++)for(let t=0;t<split;t++)square(x+t*step,z+s*step,a+t,b+s,step,1);
        continue;
      }
      const left=fine(i-1,j),north=fine(i,j+1),right=fine(i+1,j),south=fine(i,j-1);
      const n=split/div,w=n*step;
      for(let dz=0;dz<split;dz+=n)for(let dx=0;dx<split;dx+=n){
        const l=!dx&&left>div?left/div:0,r=dx+n===split&&right>div?right/div:0;
        const u=dz+n===split&&north>div?north/div:0,v=!dz&&south>div?south/div:0;
        if(l||u||r||v)transitionFan(x+dx*step,z+dz*step,a+dx,b+dz,w,n,[l,u,r,v],(a,b,c)=>poly([a,b,c]));
        else square(x+dx*step,z+dz*step,a+dx,b+dz,w,n);
      }
    }
    return {p:Float32Array.from(pos),n:Float32Array.from(nor),i:Uint16Array.from(idx)};
  }
  const width=Math.ceil(cols/tiles),depth=Math.ceil(rows/tiles);
  const page=decorate?7:Math.max(width,depth),pages=new Map();
  function upload(px,pz){
    const parts=[];
    let positions=0,indices=0;
    for(let j=pz;j<Math.min(depth,pz+page);j++)for(let i=px;i<Math.min(width,px+page);i++){
      const chunk=chunks.get(j*width+i);
      if(!chunk?.i.length)continue;
      parts.push(chunk);positions+=chunk.p.length;indices+=chunk.i.length;
    }
    const key=pz*width+px;
    let target=decorate?pages.get(key):mesh;
    if(!target){
      if(!indices)return;
      target=decorate(new T.Mesh(new T.BufferGeometry(),material));
      target.renderOrder=mesh.renderOrder;
      mesh.add(target);pages.set(key,target);
    }
    const pos=new Float32Array(positions),nor=new Float32Array(positions);
    const ix=positions<65536*3?new Uint16Array(indices):new Uint32Array(indices);
    let a=0,b=0;
    for(const {p,n,i} of parts){
      const start=a/3;
      pos.set(p,a);nor.set(n,a);
      for(let j=0;j<i.length;j++)ix[b++]=i[j]+start;
      a+=p.length;
    }
    target.geometry.dispose();
    const geom=target.geometry=new T.BufferGeometry();
    geom.setAttribute('position',new T.BufferAttribute(pos,3));
    geom.setAttribute('normal',new T.BufferAttribute(nor,3));
    geom.setIndex(new T.BufferAttribute(ix,1));
    target.visible=!!indices;
    if(decorate&&indices){
      // Same displacement envelope in first person and in the shadow pass.
      // Include bed erosion and runoff as well as the live soil lift.
      geom.computeBoundingBox();
      sweptBounds(T,target,geom.boundingBox.getBoundingSphere(new T.Sphere()),12);
    }else target.frustumCulled=false;
  }
  // Defer the first mesh until the save has been replayed. Regenerating
  // the empty island before the same grid with roads and ponds doubled work.
  function refresh(changes){
    const dirty=new Set(),patches=new Set();
    if(!chunks.size)changes={paved:[x0,z0,box.x1,box.z1]};
    for(const [type,bounds] of Object.entries(changes)){
      if(!bounds)continue;
      const [x,z,u,v]=bounds,r=margin[type]||0;
      const cell=(a,b,n)=>Math.max(0,Math.min(Math.floor((n-1)/tiles),Math.floor((a-b)/size/tiles)));
      for(let j=cell(z-r,z0,rows);j<=cell(v+r,z0,rows);j++)
        for(let i=cell(x-r,x0,cols);i<=cell(u+r,x0,cols);i++)dirty.add(j*width+i);
    }
    for(const key of dirty){
      const x=key%width,z=Math.floor(key/width);
      const row=Math.floor(z/page)*page,col=Math.floor(x/page)*page;
      patches.add(row*width+col);
      chunks.set(key,tessellate(x,z));
    }
    for(const key of patches)upload(key%width,Math.floor(key/width));
  }
  function ensure(){if(!chunks.size)refresh({});}
  if(!decorate)ensure();
  return {mesh,refresh,ensure};
}
