import {createCoastSurface} from "./coast-surface.js";
const width=20, half=width/2;
const sides=[[1,0],[0,1],[-1,0],[0,-1]];
const key=(i,j)=>i+','+j;
const cellAt=v=>Math.floor(v/width+.5);

const seedFor=(i,j)=>Math.imul(i+271,73856093)^Math.imul(j+613,19349663);

export function createSoilBlocks(T,scene,terrain,light,{land,garden,grass,tuft,rimRow,rocks,elevation}) {
  const native={edge:terrain.edge,height:terrain.height,normal:terrain.normal,sink:terrain.sink};
  const top=terrain.rim+.35, cells=new Map(), patches=new Map(), frontier=new Map();
  const coast=createCoastSurface(T,native,top,cells,patches);
  const mesh=new T.Mesh(new T.BufferGeometry(),[land.grassMaterial,land.cliffMaterial]);
  mesh.name='Expansion soil';mesh.visible=false;scene.add(mesh);
  const outcrops=new T.Group(), rockTiles=new Map();
  outcrops.name='Expansion rim rocks';scene.add(outcrops);
  const outlineMaterial=new T.ShaderMaterial({uniforms:{uPass:light.uniforms.uPass},
    transparent:true,depthWrite:false,
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uPass;void main(){if(uPass>.5)discard;gl_FragColor=vec4(.85,.96,.66,.80);}'});
  const guides=new T.LineSegments(new T.BufferGeometry(),outlineMaterial);
  guides.visible=false;scene.add(guides);
  const steps=64,arc=new T.Float32BufferAttribute(new Float32Array(steps*6),3);
  const brush=new T.LineSegments(new T.BufferGeometry(),outlineMaterial);
  brush.geometry.setAttribute('position',arc);brush.frustumCulled=false;brush.visible=false;scene.add(brush);
  let hovered=null;
  function preview(hit){
    hovered=hit;brush.visible=!!(selected&&hit?.raise);
    if(!brush.visible)return;
    const site=elevation.next(hit.x,hit.z);let count=0,previous;
    for(let i=0;i<=steps;i++){
      const angle=i*2*Math.PI/steps,x=site.x+site.radius*Math.cos(angle),z=site.z+site.radius*Math.sin(angle);
      const p=terrain.edge(x,z)>0?[x,surfaceHeight(x,z)+.55,z]:null;
      if(p&&previous){arc.setXYZ(count++,...previous);arc.setXYZ(count++,...p);}
      previous=p;
    }
    arc.needsUpdate=true;brush.geometry.setDrawRange(0,count);
  }
  let selected=false;
  function occupied(i,j){return cells.has(key(i,j));}
  const nativeCells=new Map();
  function relation(i,j){
    const id=key(i,j);
    if(nativeCells.has(id))return nativeCells.get(id);
    const x=i*width,z=j*width,outline=terrain.outline;
    // Clip each original shoreline segment against the cell. The centre and
    // corners can all lie on land while a concave inlet enters through one side.
    let kind=native.edge(x,z)>0?'land':'empty';
    for(let k=0;k<outline.length;k++){
      const a=outline[k],b=outline[(k+1)%outline.length];
      let lo=0,hi=1;
      for(const [start,end,center] of [[a[0],b[0],x],[a[1],b[1],z]]){
        const d=end-start;
        if(Math.abs(d)<1e-8){if(Math.abs(start-center)>half+.02)hi=-1;continue;}
        const u=(center-half-.02-start)/d,v=(center+half+.02-start)/d;
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
      }
      if(lo<=hi){kind='shore';break;}
    }
    nativeCells.set(id,kind);return kind;
  }
  function eligible(i,j){
    if(occupied(i,j)||terrain.sky?.island(i*width,j*width,17))return false;
    const land=relation(i,j);
    return land==='shore'||(land==='empty'&&sides.some(([a,b])=>occupied(i+a,j+b)));
  }
  function fillTarget(x,z){
    const i=cellAt(x),j=cellAt(z);
    if(eligible(i,j))return [i,j];
    if(!occupied(i,j)||coast.edge(x,z)>=0)return null;
    // An uncovered sliver can share a grid address with existing soil. Grow a
    // small local patch at the clicked opening instead of stacking a second tile.
    const p=[i,j,Math.round(x/2)*2,Math.round(z/2)*2];
    return patches.has(p.join(','))?null:p;
  }
  function refreshGuides(){
    guides.visible=selected;
    frontier.clear();
    if(!selected)return;
    const vertices=[];
    function visit(i,j){
      const id=key(i,j);
      if(frontier.has(id))return;
      if(!eligible(i,j)){
        if(occupied(i,j)){
          for(const dx of [-9,-6,0,6,9])for(const dz of [-9,-6,0,6,9]){
            const x=i*width+dx,z=j*width+dz;
            if(!fillTarget(x,z)||native.edge(x,z)<-4&&!sides.some(([a,b])=>occupied(i+a,j+b)))continue;
            vertices.push(x-1,top+.55,z,x+1,top+.55,z,x,top+.55,z-1,x,top+.55,z+1);
            return;
          }
        }
        return;
      }
      frontier.set(id,[i,j]);
      let x=i*width,z=j*width;
      if(relation(i,j)==='shore'){
        let best=coast.edge(x,z);
        for(const a of [-9,-6,0,6,9])for(const b of [-9,-6,0,6,9]){
          const d=coast.edge(i*width+a,j*width+b);
          if(d<best){best=d;x=i*width+a;z=j*width+b;}
        }
        vertices.push(x-1.4,top+.55,z,x+1.4,top+.55,z,x,top+.55,z-1.4,x,top+.55,z+1.4);
        return;
      }
      for(const dx of [-1,1])for(const dz of [-1,1]){
        const a=x+dx*(half-1), b=z+dz*(half-1);
        vertices.push(a-dx*3,top+.55,b,a,top+.55,b,a,top+.55,b,a,top+.55,b-dz*3);
      }
    }
    const box=terrain.box;
    for(let j=cellAt(box.z0)-1;j<=cellAt(box.z1)+1;j++)
      for(let i=cellAt(box.x0)-1;i<=cellAt(box.x1)+1;i++)visit(i,j);
    for(const [i,j] of cells.values())for(const [dx,dz] of sides)visit(i+dx,j+dz);
    guides.geometry.dispose();guides.geometry=new T.BufferGeometry();
    guides.geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  }
  const onTile=(x,z)=>cells.size>0&&coast.sample(x,z)>-5&&coast.edge(x,z)>=0;
  terrain.edge=(x,z)=>{
    const old=cells.size?coast.edge(x,z):native.edge(x,z),s=terrain.sky?.island(x,z,10);
    return s?Math.max(old,s.edge(x,z)):old;
  };
  terrain.height=(x,z)=>{
    const s=terrain.sky?.island(x,z,.8);
    if(s)return s.height(x,z)-terrain.trail.drop(x,z);
    return onTile(x,z)?Math.max(native.height(x,z),coast.height(x,z)):native.height(x,z);
  };
  terrain.normal=(x,z)=>{
    if(!terrain.sky?.island(x,z,1)&&!onTile(x,z))return native.normal(x,z);
    const nx=terrain.height(x-.5,z)-terrain.height(x+.5,z);
    const nz=terrain.height(x,z-.5)-terrain.height(x,z+.5);
    const len=Math.hypot(nx,1,nz);return [nx/len,1/len,nz/len];
  };
  function disposeRocks(entry){
    outcrops.remove(entry.mesh);entry.mesh.geometry.dispose();entry.mesh.material.dispose();
  }
  function updateRocks(i,j){
    const id=key(i,j),points=coast.samples(i,j,6.5);
    const mask=points.map(p=>p.x.toFixed(2)+','+p.z.toFixed(2)).join(';');
    const old=rockTiles.get(id);
    if(old?.mask===mask)return;
    if(old){disposeRocks(old);rockTiles.delete(id);}
    if(!points.length)return;
    const specs=[],rnd=garden.grow(seedFor(i,j)).rnd;
    for(const {x,z,nx,nz} of points)for(let row=0;row<2;row++){
      const inset=row?3.9:1.7,depth=row?13.8:7.4,offset=rnd.range(-1.2,1.2);
      specs.push([x-nx*inset-offset*nz,z-nz*inset+offset*nx,rnd.range(3.6,5.2),
        top-depth+rnd.range(-.8,.8),row?.77:.94]);
    }
    const stoneMesh=rocks(specs,seedFor(i,j));outcrops.add(stoneMesh);rockTiles.set(id,{mask,mesh:stoneMesh});
  }
  let coastRevision=0;
  function rebuild(){
    coastRevision++;
    terrain.runoff?.invalidate();
    const geometry=coast.build(terrain.normal);
    mesh.geometry.dispose();mesh.geometry=geometry;mesh.visible=cells.size>0;
    for(const [i,j] of cells.values())updateRocks(i,j);
    for(const [id,entry] of rockTiles)if(!cells.has(id)){disposeRocks(entry);rockTiles.delete(id);}
    refreshGuides();
  }
  const storeFor=p=>p.length===2?cells:patches;
  const bank={
    give(list){if(list.length){for(const p of list)storeFor(p).set(p.join(','),p);rebuild();}},
    drop(list){if(list.length){for(const p of list)storeFor(p).delete(p.join(','));rebuild();}}
  };
  terrain.sink=(x,z,inset)=>{
    const s=terrain.sky?.island(x,z,1);
    if(s){
      for(let i=0;i<30&&s.edge(x,z)<inset;i++){x+=(s.x-x)*.085;z+=(s.z-z)*.085;}
      return [x,z];
    }
    if(!onTile(x,z))return native.sink(x,z,inset);
    for(let k=0;k<16;k++){
      const d=coast.edge(x,z);if(d>=inset)break;
      const dx=coast.edge(x+.5,z)-coast.edge(x-.5,z);
      const dz=coast.edge(x,z+.5)-coast.edge(x,z-.5),len=Math.hypot(dx,dz);
      if(len<.001)break;
      const stride=Math.min(1.4,inset-d)/len;
      x+=dx*stride;z+=dz*stride;
    }
    return [x,z];
  };
  const surfaceHeight=(x,z)=>terrain.height(x,z)+elevation.at(x,z);
  function surfaceNormal(x,z){
    if(!elevation.peak)return terrain.normal(x,z);
    const nx=surfaceHeight(x-.5,z)-surfaceHeight(x+.5,z),nz=surfaceHeight(x,z-.5)-surfaceHeight(x,z+.5);
    const length=Math.hypot(nx,1,nz);return [nx/length,1/length,nz/length];
  }
  function surfaceHit(ray){
    const [x,y,z,dx,dy,dz]=ray;
    if(dy>=-.0001)return null;
    let prev=Math.max(0,(elevation.peak+255-y)/dy);
    const end=(terrain.rim-8-y)/dy,stride=Math.min(2.5/Math.max(.001,Math.hypot(dx,dz)),2.5/-dy);
    // A gap between two floating peaks has no ground.
    const gap=t=>{
      const a=x+t*dx,b=z+t*dz;
      return terrain.edge(a,b)<0?Infinity:y+t*dy-surfaceHeight(a,b);
    };
    let last=gap(prev);
    for(let t=prev+stride;t<=end+stride;t+=stride){
      const d=gap(t);
      if(last>=0&&d<=0){
        let a=prev,b=t;
        for(let k=0;k<10;k++){const m=(a+b)/2;if(gap(m)>0)a=m;else b=m;}
        const px=x+dx*b,pz=z+dz*b;
        if(terrain.edge(px,pz)>=0&&Math.abs(gap(b))<.35)return {x:px,y:surfaceHeight(px,pz),z:pz,ray};
      }
      prev=t;last=d;
    }
    return null;
  }
  return {mesh,native,frontier,outcrops,elevation,surfaceHeight,surfaceNormal,surfaceHit,
    get sky(){return terrain.sky;},preview,fillTarget,cellWidth:width,get coastRevision(){return coastRevision+(terrain.sky?.revision||0);},
    select(value){if(selected!==value){selected=value;refreshGuides();preview(null);}},
    reset(){terrain.sky?.reset();elevation.clear();if(cells.size){cells.clear();patches.clear();rebuild();}},
    cast(ray,legacy=false){
      if(Math.abs(ray[4])<.0001)return null;
      if(!legacy){
        const hit=surfaceHit(ray);
        if(hit&&terrain.water.at(hit.x,hit.z)>=0)return {...hit,raise:true};
      }
      // At a low camera angle the rolled lip and the guide plane project to
      // different pixels. Check the lip too when the first plane misses.
      for(const y of [top,top+.75,top-.4]){
        const t=(y-ray[1])/ray[4],x=ray[0]+ray[3]*t,z=ray[2]+ray[5]*t;
        if(t>0&&fillTarget(x,z))return {x,y,z,ray};
      }
      return null;
    },
    place(log,hit){
      if(hit.raise){elevation.raise(log,hit.x,hit.z);preview(hovered);return;}
      const p=fillTarget(hit.x,hit.z);
      if(!p)return;
      const x=p[2]??p[0]*width,z=p[3]??p[1]*width;
      const grow=garden.grow(seedFor(Math.round(x),Math.round(z))),blades=[],sites=[];
      for(let dz=-21;dz<=21;dz+=1.6)for(let dx=-21;dx<=21;dx+=1.6){
        const px=x+dx+grow.rnd.range(-.45,.45),pz=z+dz+grow.rnd.range(-.45,.45);
        if(terrain.edge(px,pz)<.85)sites.push([px,pz]);
      }
      log.give(bank,[p]);
      if(p.length===2&&coast.edge(hit.x,hit.z)<0){
        log.give(bank,[[...p,Math.round(hit.x/2)*2,Math.round(hit.z/2)*2]]);
      }
      log.take(garden.beds.lawn,(bx,bz,blade)=>blade.soilRim&&coast.edge(bx,bz)>2.8,[x,z,32]);
      for(const [px,pz] of sites)if(coast.edge(px,pz)>.85)
        grass(grow,blades,px,pz,grow.rnd.range(.85,1.07),grow.rnd()<.05);
      for(const [i,j] of cells.values()){
        if(Math.abs(i*width-x)>34||Math.abs(j*width-z)>34)continue;
        const fringe=coast.samples(i,j,2);
        for(const point of fringe){
          const {x:px,z:pz,nx,nz}=point,inset=grow.rnd.range(.45,1.05),bx=px-nx*inset,bz=pz-nz*inset;
          if(garden.beds.lawn.scan((a,b,leaf)=>leaf.soilRim&&Math.hypot(a-bx,b-bz)<1.8,[bx,bz,2]).length)continue;
          const first=blades.length;
          if(grow.rnd()<.13)tuft(grow,blades,bx-nx,bz-nz,grow.rnd.range(3.2,5.6));
          for(let blade=0;blade<3;blade++){
            const yaw=Math.atan2(nz,nx)+grow.rnd.range(-.95,.95);
            grow.blade(blades,bx,bz,yaw,grow.rnd.range(.85,1.52),grow.rnd.range(1.5,3.9),{
              row:rimRow,width:grow.rnd.range(.4,.7),belly:.34,base:.5,droop:.56,
              rootDark:.14,tipLift:.10,edge:.05,flex:.86,ground:.5
            });
          }
          for(let k=first;k<blades.length;k++)blades[k].soilRim=true;
        }
      }
      log.give(garden.beds.lawn,blades);
    }
  };
}
