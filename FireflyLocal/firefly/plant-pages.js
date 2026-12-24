import {boundTreePage,sweptBounds} from './scene-bounds.js';

// Keep immutable brush records in short runs. Insertion at the end or a
// deletion in the middle used to re-mesh *every* twig and gemstone. The
// bloom and shadow passes still see ordinary meshes with the same material.
function runsOf(records,old,size){
  const byHead=new Map(old.map(page=>[page.rows[0],page]));
  const fresh=[];
  let first=0;
  while(first<records.length){
    const hit=byHead.get(records[first]);
    if(hit&&hit.rows.every((r,i)=>r===records[first+i])){
      fresh.push(hit);first+=hit.rows.length;continue;
    }
    let end=first+1;
    while(end<records.length&&end-first<size&&!byHead.has(records[end]))end++;
    const previous=fresh.at(-1);
    if(previous&&previous.rows.length+end-first<=size){
      fresh[fresh.length-1]={rows:[...previous.rows,...records.slice(first,end)]};
    }else fresh.push({rows:records.slice(first,end)});
    first=end;
  }
  return fresh;
}
function rebase(mesh,start){
  const bone=mesh.geometry.attributes.aBone;
  const delta=start-(mesh.userData.firstJoint||0);
  if(delta&&bone){
    const a=bone.array;
    for(let i=0;i<a.length;i++)if(a[i]>=0)a[i]+=delta;
    bone.needsUpdate=true;
  }
  mesh.userData.firstJoint=start;
}
function retain(root,old,next){
  const keep=new Set(next);
  for(const mesh of old)if(!keep.has(mesh)){
    root.remove(mesh);
    mesh.geometry.dispose();
  }
}
function plantMesh(T,root,material,geometry,decorate){
  const mesh=decorate(new T.Mesh(geometry,material));
  mesh.frustumCulled=false;
  root.add(mesh);
  return mesh;
}
export function plantPages(T,decorate,material,generate,initial,wood){
  const mesh=new T.Group();
  let pages=[];
  function sync(records){
    const next=runsOf(records,pages,wood?(records.length>35?5:1):23);
    const bones=[];
    let tree=0;
    for(const page of next){
      if(!page.mesh){
        page.mesh=plantMesh(T,mesh,material,generate(page.rows),decorate);
        if(wood)boundTreePage(T,page);
      }
      if(!wood)continue;
      page.first=bones.length;
      rebase(page.mesh,page.first);
      for(const b of page.mesh.geometry.userData.bones){
        bones.push({...b,parent:b.parent<0?-1:b.parent+page.first,tree:b.tree+tree});
      }
      tree+=page.rows.length;
    }
    retain(mesh,pages.map(p=>p.mesh),next.map(p=>p.mesh));
    pages=next;
    if(wood)mesh.userData.skeleton={userData:{bones,trees:records,pages}};
  }
  sync(initial);
  return {mesh,sync};
}

export function leafPages(T,scene,decorate,material,generate){
  const mesh=new T.Group();mesh.name='plants';scene.add(mesh);
  let source=null,old=new Map();
  function sync(state){
    if(state===source)return;
    const next=new Map();
    for(const page of state.userData.pages){
      const leaves=old.get(page)||generate(page.rows).map(g=>{
        const result=plantMesh(T,mesh,material,g,decorate);
        if(page.leafMargin)sweptBounds(T,result,page.mesh.geometry.boundingSphere,page.leafMargin);
        return result;
      });
      for(const batch of leaves)rebase(batch,page.first);
      next.set(page,leaves);
    }
    retain(mesh,[...old.values()].flat(),[...next.values()].flat());
    old=next;source=state;
  }
  return {mesh,sync};
}
