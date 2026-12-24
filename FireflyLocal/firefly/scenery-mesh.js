import {cellarRock} from './cellar-rock.js';
import {quadPaint} from './yun-timber.js';
// The landscape has no per-door animation, user swatch, soil anchor or
// selection ID. Pack the remaining attributes once and let the GPU turn
// whole groups about their pivots. This avoids rebuilding geometry at dusk.
export function stoneKit(game,material,prepare){
  const {THREE:T,scene}=game;
  const vertexShader=material.vertexShader.split('void main() {')[0]+`
    void main(){
      vBuildPart=0.; vFinish=vec4(0.,0.,0.,1.); vFacade=aFacade; vOccupancy=0.;
      vec4 world=modelMatrix*vec4(position,1.);
      vP=world.xyz; vN=normalize(mat3(modelMatrix)*normal);
      vKind=aKind; vTone=aTone; vUv=aUv;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`;
  const pigment=new T.ShaderMaterial({uniforms:material.uniforms,side:T.DoubleSide,vertexShader,fragmentShader:material.fragmentShader});
  function bake(quads){
    const n=quads.length*4,g=new T.BufferGeometry();
    const add=(name,size,C=Float32Array,norm=false)=>{
      const data=new C(n*size);g.setAttribute(name,new T.BufferAttribute(data,size,norm));return data;
    };
    const xyz=add('position',3),norm=add('normal',3,Int8Array,true),uv=add('aUv',2),
      color=add('aFacade',3,Uint8Array,true),kind=add('aKind',1),tone=add('aTone',1,Int8Array,true);
    const ix=n>65535?new Uint32Array(n*1.5):new Uint16Array(n*1.5);
    let v=0,m=0;
    for(const q of quads){
      ix[m++]=v;ix[m++]=v+1;ix[m++]=v+2;ix[m++]=v;ix[m++]=v+2;ix[m++]=v+3;
      for(let j=0;j<4;j++,v++){
        const normal=q.normals?q.normals[j]:q.normal;
        xyz.set(q.points[j],3*v);
        for(let k=0;k<3;k++){
          norm[3*v+k]=Math.round(127*normal[k]);
          color[3*v+k]=Math.min(255,Math.max(0,Math.round(255*q.facade[k])));
        }
        kind[v]=q.kind;tone[v]=Math.round(127*q.tone);
        uv.set(q.uv[j],v*2);
      }
    }
    g.setIndex(new T.BufferAttribute(ix,1));
    if(n)g.computeBoundingSphere();
    return g;
  }
  function batch(name,parent=scene){
    const mesh=prepare(new T.Mesh(new T.BufferGeometry(),pigment));
    mesh.name=name;mesh.visible=false;mesh.frustumCulled=true;parent.add(mesh);
    const update=fn=>{
      const q=[];
      if(fn)fn(quadPaint(q));
      const old=mesh.geometry;
      mesh.geometry=bake(q);old.dispose();
      mesh.visible=q.length>0;
      return mesh;
    };
    update.mesh=mesh;
    return update;
  }
  // Static cliffs and walkways can be very far behind a first-person
  // camera. Short pages cull independently in every render pass.
  const rock=game.cellarRock=cellarRock(T,bake);
  function make(name,bedrock=false){
    const pages=[];
    return quads=>{
      let tiles;
      if(quads.length<24000)tiles=[quads];
      else{
        const bins=new Map();
        for(const q of quads){
          const [x,,z]=q.points[0],k=Math.floor((x+44)/216)+Math.floor((z+50)/226)*1024;
          const bin=bins.get(k);
          if(bin)bin.push(q);else bins.set(k,[q]);
        }
        tiles=[...bins.values()];
      }
      for(let i=0;i<tiles.length;i++){
        const data=tiles[i];
        let mesh=pages[i];
        if(!mesh){
          mesh=pages[i]=prepare(new T.Mesh(new T.BufferGeometry(),pigment));
          mesh.name=name;mesh.frustumCulled=true;mesh.userData.packedLandscape=true;scene.add(mesh);
          if(bedrock)rock.add(mesh);
        }
        mesh.visible=!!data.length;
        const prev=mesh.geometry;
        mesh.geometry=bake(data);prev.dispose();
      }
      while(pages.length>tiles.length){
        const old=pages.pop();old.geometry.dispose();scene.remove(old);
      }
    };
  }
  return {batch,bake,pigment,make};
}
