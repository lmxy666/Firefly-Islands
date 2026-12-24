import {subtract} from './house-joins.js';

// The basalt shell and mountain roots are actual closed-looking meshes,
// not a heightfield. Excavate the occupied basement from those meshes in
// world space, including oblique and round foundations close to the rim.
function chamber(r){
  const {x,z,baseWorld:y,yaw,form}=r.pose;
  const w=r.w+.16,d=r.d+.16,c=Math.cos(yaw),s=Math.sin(yaw);
  const low=y-.18,high=y+form.wall+.33,planes=[[0,1,0,high],[0,-1,0,-low]];
  const side=(u,v,a)=>planes.push([u,0,v,u*x+v*z+a]);
  if(r.round){
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      side(Math.sin(a),Math.cos(a),w);
    }
  }else for(const k of [-1,1]){
    side(k*c,-k*s,w);side(k*s,k*c,d);
  }
  const rx=r.round?w:Math.abs(w*c)+Math.abs(d*s);
  const rz=r.round?w:Math.abs(w*s)+Math.abs(d*c);
  return {planes,x0:x-rx,x1:x+rx,z0:z-rz,z1:z+rz,low,high};
}

const triple=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i)];
const quad=[0,1,2,3];
function read(a,i){
  return {points:quad.map(j=>triple(a.position,i+j)),normal:triple(a.normal,i),
    normals:quad.map(j=>triple(a.normal,i+j)),uv:quad.map(j=>[a.aUv.getX(i+j),a.aUv.getY(i+j)]),
    facade:triple(a.aFacade,i),kind:a.aKind.getX(i),tone:a.aTone.getX(i)};
}
function overlaps(xyz,j,b){
  // A quad may cut through the entire room without having a vertex in it.
  for(let i=0;i<3;i++){
    const lo=i===0?b.x0:i===1?b.low:b.z0,hi=i===0?b.x1:i===1?b.high:b.z1,k=j+i;
    const a=xyz[k],c=xyz[k+3],d=xyz[k+6],e=xyz[k+9];
    if(Math.min(a,c,d,e)>hi||Math.max(a,c,d,e)<lo)return false;
  }
  return true;
}

// Only the pages touched by a room need a temporary index and vertex tail.
// On exit the original typed arrays are reused without any retessellation.
export function excavate(T,original,spaces,bake){
  const a=original.attributes,xyz=a.position.array;
  const edited=[],tail=[];
  for(let i=0;i<a.position.count;i+=4){
    let parts,face;
    for(const volume of spaces){
      if(!overlaps(xyz,3*i,volume))continue;
      if(!parts){face=read(a,i);parts=[face];}
      const next=[];
      for(const f of parts)for(const q of subtract(f,volume.planes,0,false))next.push(q);
      parts=next;
      if(!parts.length)break;
    }
    if(!parts)continue;
    // Faces outside the oriented volume keep their original vertices.
    if(parts.length===1&&parts[0]===face)continue;
    edited.push(i/4);
    for(const part of parts)tail.push(part);
  }
  if(!edited.length)return original;
  const add=bake(tail),n=a.position.count,base=original.index.array;
  const g=new T.BufferGeometry();
  for(const [key,source] of Object.entries(a)){
    const more=add.attributes[key].array,values=new source.array.constructor(source.array.length+more.length);
    values.set(source.array);values.set(more,source.array.length);
    g.setAttribute(key,new T.BufferAttribute(values,source.itemSize,source.normalized));
  }
  const Index=n+tail.length*4>65535?Uint32Array:Uint16Array;
  const index=new Index(base.length+(tail.length-edited.length)*6);
  let cursor=0,begin=0;
  for(const i of edited){
    const end=i*6;
    index.set(base.subarray(begin,end),cursor);
    cursor+=end-begin;begin=end+6;
  }
  index.set(base.subarray(begin),cursor);cursor+=base.length-begin;
  for(const i of add.index.array)index[cursor++]=n+i;
  g.setIndex(new T.BufferAttribute(index,1));
  g.boundingSphere=original.boundingSphere?.clone()??null;
  add.dispose();
  return g;
}
export function cellarRock(T,bake){
  const stones=new Set(),temporary=new Map();
  let last;
  function restore(){
    for(const [mesh,original] of temporary){
      mesh.geometry.dispose();
      mesh.geometry=original;
    }
    temporary.clear();
  }
  function enter(group){
    if(group===last)return;
    last=group;
    restore();
    if(!group)return;
    const spaces=group.filter(r=>r.part?.kind==='basement').map(chamber);
    if(!spaces.length)return;
    for(const mesh of stones){
      const original=mesh.geometry;
      if(!original.boundingBox)original.computeBoundingBox();
      const box=original.boundingBox;
      const local=spaces.filter(b=>box.max.y>=b.low&&box.min.y<=b.high&&
        box.min.x<=b.x1&&box.max.x>=b.x0&&box.min.z<=b.z1&&box.max.z>=b.z0);
      if(!local.length)continue;
      const cut=excavate(T,original,local,bake);
      if(cut!==original){
        temporary.set(mesh,original);mesh.geometry=cut;
      }
    }
  }
  return {add:mesh=>stones.add(mesh),enter};
}
