import {houseGeometry} from './house-builder.js';
import {houseKey} from './house-storeys.js';
import {subtract} from './house-joins.js';

// Each exterior quad occupies exactly six successive indices. Keep the
// static village batch and replace only triangles cut by this doorway or
// stairwell. Save the original winding so exit is byte-for-byte reversible.
export function openingPatches(T,{models,homes,shown,mesh:batch,surfaces}){
  const byId=new Map();
  let start=0;
  models.forEach((model,i)=>{
    byId.set(houseKey(shown[i]),{start:surfaces?0:start,model,i,mesh:surfaces?.[i]??batch});
    start+=6*model.quads.length;
  });
  create.model=id=>byId.get(id)?.model;
  return create;
  function create(id,solids){
    if(!byId.has(id))return {show(){},dispose(){}};
    const {model,start,i,mesh}=byId.get(id),faces=[],ranges=[];
    const geometry=mesh.geometry,index=geometry.index;
    for(let j=0;j<model.quads.length;j++){
      const face=model.quads[j];
      if(face.gallery)continue;
      if(!solids.length&&face.kind!==21)continue;
      let pieces=face.kind===21?[]:[face];
      for(const solid of solids){
        if(!pieces.length)break;
        if(solid.pane){
          const p=solid.pane;
          if(face.windowId===p.id&&face.kind===6){pieces=[];break;}
          if(face.leaf||face.partId!=null||face.kind>6)continue;
          if(face.points.every(v=>v[1]+model.lift>p.y+p.h/2+.01)||
             face.points.every(v=>v[1]+model.lift<p.y-p.h/2-.01))continue;
        }
        pieces=pieces.length===1?subtract(pieces[0],solid,model.lift,false):
          pieces.flatMap(part=>subtract(part,solid,model.lift,false));
      }
      if(pieces.length===1&&pieces[0]===face)continue;
      faces.push(...pieces);
      const at=start+j*6,last=ranges.at(-1);
      if(last&&last.end===at)last.end+=6;
      else ranges.push({at,end:at+6});
    }
    for(const r of ranges)r.saved=index.array.slice(r.at,r.end);
    let patch=null,active=false;
    if(faces.length){
      const geo=houseGeometry(T,[{quads:faces}],[shown[i]],[homes[i]],i);
      patch=new T.Mesh(geo,mesh.material);patch.frustumCulled=false;
      patch.layers.mask=mesh.layers.mask;patch.visible=false;
      mesh.add(patch);
    }
    function show(enable){
      if(active===enable||mesh.geometry!==geometry)return;
      active=enable;
      if(patch)patch.visible=enable;
      for(const {at,end,saved} of ranges){
        if(enable)index.array.fill(0,at,end);
        else index.array.set(saved,at);
        index.addUpdateRange?.(at,end-at);
      }
      if(ranges.length)index.needsUpdate=true;
    }
    return {show,dispose(){
      show(false);
      if(patch){mesh.remove(patch);patch.geometry.dispose();}
    }};
  };
}
