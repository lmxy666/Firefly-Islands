import {buildHouse,houseGeometry,housePages} from './house-builder.js';
import {boundBuilding} from './scene-bounds.js';
import {houseKey} from './house-storeys.js';
import {clipHouse,roofReach} from './house-joins.js';
import {gallery,galleryFaces} from './gallery.js';

// A building may sample a cliff under a far pier, a dock landing, or a tiny
// piece of path at the end of a round wall. Remember its exact dependencies,
// not an approximate radius, so local brushes and undo work the same way.
function survey(site,terrain,neighbors){
  const watched=[];
  function sample(fn){
    if(!fn)return;
    const probes=[];
    watched.push({fn,probes});
    return (x,z)=>{
      const n=fn(x,z);
      probes.push(x,z,n);
      return n;
    };
  }
  const scope={
    edge:terrain.edge,height:sample(terrain.height),
    blocks:{elevation:{at:sample(terrain.blocks?.elevation.at)}},
    water:terrain.water?{at:sample(terrain.water.at)}:null,
    trail:{at:sample(terrain.trail.at)}
  };
  const model=buildHouse(site,scope,neighbors);
  function changed(){
    for(const {fn,probes:a} of watched)
      for(let i=0;i<a.length;i+=3)if(fn(a[i],a[i+1])!==a[i+2])return true;
    return false;
  }
  return {model,changed};
}

// The full build path and this incremental path use the same cutters. Only
// the affected owner can change, since joins read the neighbour's solids
// (not the neighbour's already clipped triangles). Order owns coplanar ties.
export function houseCache(terrain){
  let previous=new Map(),serial=0,last=null;
  function* stages(shown,raw,warm){
    const entries=shown.map((r,i)=>{
      const key=houseKey(r),old=previous.get(key);
      const stamp=JSON.stringify([r.x,r.z,r.yaw,r.baseWorld,r.supportFloor,r.form]);
      const token=old?.stamp===stamp?old.token:++serial;
      return {key,old,raw:raw[i],stamp,token};
    });
    let same=last?.length===entries.length;
    const models=[];
    for(let i=0;i<shown.length;i++){
      const r=shown[i];
      const item=entries[i],old=item.old,near=[];
      let stamp=String(item.token);
      for(let j=0;j<shown.length;j++){
        const q=shown[j];
        if(i===j||Math.hypot(r.x-q.x,r.z-q.z)>=r.foot+q.foot+roofReach)continue;
        near.push(q);
        stamp+=(i<j?'>':'<')+entries[j].token;
      }
      item.dependencies=stamp;
      item.dirty=old?.dependencies!==stamp||old.changed();
      if(item.dirty){
        yield;
        Object.assign(item,survey(r,terrain,near));
        yield;
      }else{
        item.model=old.model;
        item.changed=old.changed;
        item.fixed=old.fixed;
      }
      if(item.dirty||last[i]!==old||old.raw!==item.raw)same=false;
      models.push(item.model);
    }
    if(same)return null;
    for(let i=0;i<models.length;i++){
      const entry=entries[i];
      if(entry.dirty){
        yield* clipHouse(shown,models,i);
        yield;
        entry.fixed=models[i].quads.length;
      }
      // A third building in the middle of a span can break a gallery even
      // though neither of the end buildings changed shape.
      const spans=[];
      for(let j=i+1;j<models.length;j++){
        const f=gallery(shown[i],shown[j],shown,models[i].doors,models[j].doors);
        if(f)spans.push(f);
      }
      entry.spans=spans.length?JSON.stringify(spans):'';
      if(entry.dirty||entry.old.spans!==entry.spans){
        let m=models[i];
        if(!entry.dirty)m=models[i]=entry.model={...m,quads:m.quads.slice(0,entry.fixed)};
        for(const f of spans)m.quads.push(...galleryFaces(f,m.base+.14));
        if(warm){
          const pages=warm(m,i);
          if(pages?.next)yield* pages;
          yield;
        }
      }
      // Don't retain an undo chain of expired meshes.
      delete entry.old;
    }
    last=entries;
    previous=new Map(entries.map(e=>[e.key,e]));
    return models;
  }
  function prepare(shown,raw){
    const task=stages(shown,raw);
    for(;;){const result=task.next();if(result.done)return result.value;}
  }
  prepare.stages=stages;
  return prepare;
}

// A single foundry can have 18,000 faces. Keep one buffer set per building,
// sharing the shader and lighting. Removing a building shifts pick indices
// but no positions, UVs, door hinges or roof normals need to be uploaded.
export function houseSurfaces(T,root,decorate){
  let buffers=new Map(),surfaces=[];
  const prepared=new WeakMap();
  function* warm(m,r,key,i){
    const geometry=yield* housePages(T,[m],[r],[key],i);
    prepared.set(m,geometry);
  }
  function sync(models,shown,homes){
    const next=new Map();
    surfaces=models.map((model,i)=>{
      let block=buffers.get(model);
      if(!block||block.home!==homes[i]||i>=4095&&block.mesh.geometry.attributes.aBuildPart.array instanceof Uint16Array){
        const geom=prepared.get(model)??houseGeometry(T,[model],[shown[i]],[homes[i]],i);
        prepared.delete(model);
        const mesh=decorate(new T.Mesh(geom,root.material));
        mesh.frustumCulled=false;boundBuilding(T,mesh,model);
        root.add(mesh);block={mesh,index:i,home:homes[i]};
      }else if(block.index!==i){
        const part=block.mesh.geometry.attributes.aBuildPart;
        const delta=(i-block.index)*16;
        for(let k=0;k<part.array.length;k++)part.array[k]+=delta;
        part.needsUpdate=true;
        block.index=i;
      }
      next.set(model,block);
      return block.mesh;
    });
    for(const [model,old] of buffers)if(next.get(model)!==old){
      root.remove(old.mesh);
      old.mesh.geometry.dispose();
    }
    buffers=next;
    return surfaces;
  }
  return {sync,warm,
    updateHomes(lights){
      for(const mesh of surfaces){
        mesh.geometry.updateHomes(lights);
        for(const patch of mesh.children)if(patch.visible)patch.geometry.updateHomes?.(lights);
      }
    },
    updateWater(water,dt){
      for(const mesh of surfaces)mesh.geometry.updateWater(water,dt);
    }
  };
}
