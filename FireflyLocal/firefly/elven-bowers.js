import {capital} from './elf.js';
import {heart} from './selene-map.js';
import {houseGeometry} from './house-builder.js';
import {insideHouse} from './house-joins.js';
import {goldsmith,star,lilac,gold} from './elven-craft.js';

// Match the first four forks of the wood mesh without registering its
// leaves as opaque targets. The player can still place paths behind a crown.
export function heartwoodPicks([x,y,z]){
  const s=capital?(Math.hypot(x-heart[0],z-heart[1])<4?1:.46):Math.hypot(x-128,z-111)<4?1:.58;
  return [[0,3,0,9.3],[-1.2,12,0,7.2],[-2,20,1,6.7],[-1,28,2,6.45],[1.7,36,3,6],
    [3.6,43,2.5,5.7],[5,50,2,5.5],[4,57,-1,5.1],[2,64,-2,5.5]]
    .map(([a,h,b,r])=>[x+s*a,y+s*h,z+s*b,s*r]);
}

// Pick an unobstructed lake-facing wall once on placement. The deck stays a
// normal, removable facade part. Replaying the save never rerolls attachments.
export function waterside(h,t,beds){
  const f=h.form;
  if(f.bower||f.stilts||f.support||f.parts?.length||!t.water)return;
  const round=f.type==='round',n=round?12:4;
  let best;
  for(let i=0;i<n;i++){
    const yaw=h.yaw+2*Math.PI*i/n,dx=Math.sin(yaw),dz=Math.cos(yaw);
    const r=round||i%2?f.w:f.d;
    const at=(v,u=0)=>[h.x+dx*(r+v)+dz*u,h.z+dz*(r+v)-dx*u];
    const depth=t.water.at(...at(12));
    if(depth>-.6||(best&&depth>=best.depth))continue;
    let clear=true;
    for(const v of [2,6,10,14])for(const u of [-4,0,4]){
      const [x,z]=at(v,u);
      if(t.edge(x,z)<1||t.bridges?.sample(x,z)||beds.sheds.records.some(a=>insideHouse(a,x,z,2.5)))clear=false;
    }
    const [cx,cz]=at(7);
    if(clear&&!beds.wood.scan((x,z,a)=>Math.hypot(cx-x,cz-z)<7+a.foot*.64).length)best={i,depth};
  }
  if(best)f.parts=[{kind:'dock',id:1,size:1,side:round?0:best.i,u:round?best.i/n:.5,h:0}];
}

// The same footprint lookup is used for the hover preview and for the click.
// Both floors belong to a single history record, including the crown's support.
export function treeHome(hit,size,turn,type,plot,shape,initial,sites,neighbors){
  const [x,,z]=hit.tree.root;
  const facing=Math.atan2(-hit.ray[3],-hit.ray[5])+(turn>0?turn*Math.PI/180:0);
  const r=Math.min(13,6.6+size*.29);
  for(const delta of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){
    const angle=facing+delta*Math.PI/6;
    for(const reach of [r+11,r+16,r+21]){
      const site=plot(x+reach*Math.sin(angle),z+reach*Math.cos(angle),angle,size);
      const form={...initial(site,type),w:r,d:r,wall:21,roof:0,bower:true,
        finish:{wall:'timber',roof:'cedar',paint:'sage'}};
      const base=shape(site,form);
      if(sites.check(base)||neighbors.some(h=>Math.hypot(h.x-base.x,h.z-base.z)<base.foot*.92+h.foot*.85))continue;
      return base;
    }
  }
}
export function crownFor(base){
  const parent=base.form;
  const {x,z,yaw,size}=base;
  const r=parent.w*.94,round=parent.type==='round';
  const windows=(round?[.15,.35,.55,.75,.95]:[.28,.72]).map((u,i)=>({side:0,u,h:.52,id:i+1,surface:'wall'}));
  return {x,z,yaw,size,form:{type:parent.type,w:r,d:r,wall:15.6,roof:round?18.6:14.8,crown:round?.09:.36,
    finish:{wall:'plaster',paint:'sage',roof:'copper'},windows,parts:[],
    support:{id:base.houseId,u:0,v:0,turn:0},builtAt:parent.builtAt}};
}

export function elfFlame(meshes){
  for(const obj of meshes){
    const m=obj.material;
    const close=m.fragmentShader.lastIndexOf('}');
    m.fragmentShader=m.fragmentShader.slice(0,close)+`
      vec3 fireHue=gl_FragColor.rgb;
      gl_FragColor.rgb=vec3(fireHue.b*.84+fireHue.g*.21,fireHue.g*.43+fireHue.r*.72,fireHue.r*1.26);
    }`;
  }
}
export function installBowers(game,material,prepare){
  const {THREE:T,scene,garden,terrain}=game;
  const berries=prepare(new T.Mesh(new T.BufferGeometry(),material));
  berries.name='Moonfruit';berries.frustumCulled=false;berries.visible=false;scene.add(berries);
  let pending=false;
  const refresh=()=>{
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      const quads=[],smith=goldsmith(quads);
      const cores=garden.beds.cores.scan((x,z,c)=>!!c.berry);
      for(const core of cores){
        const [[x,y,z],r,,squash]=core;
        // Distribute buds above the upper hemisphere. The seed is stable
        // across save restores, and each fruit drops with its parent bush.
        if(r<1.1||quads.length>=11520)continue;
        const phase=x*17.154+z*3.04;
        for(let j=0;j<4;j++){
          const a=phase+j*2.4,rad=.32+.173*j;
          const px=x+Math.sin(a)*r*rad,pz=z+Math.cos(a)*r*rad;
          const py=y+(squash||1)*r*Math.sqrt(1-rad*rad)+.06;
          const size=Math.min(.38,r*.112);
          smith.gem([px,py,pz],size,size*2.72,core.berry===1?star:lilac);
          if(j===2)smith.gem([px,py+size*1.14,pz],size*.55,size*1.05,gold);
        }
      }
      const old=berries.geometry;
      berries.geometry=quads.length?houseGeometry(T,[{quads}],[{x:-1e5,z:-1e5}]):new T.BufferGeometry();
      old.dispose();berries.visible=!!quads.length;
    });
  };
  for(const evt of ['cottage-scenery','cottage-reset','cottage-history-change','cottage-stroke'])
    addEventListener(evt,refresh);
  if(game.state.ready)refresh();

  // One small, reusable vertex buffer for the leaf burst. No per-frame
  // allocations and no extra draw call unless the eraser is in use.
  const count=168,geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(count*3),3);
  const info=new T.BufferAttribute(new Float32Array(count*3),3);
  geo.setAttribute('position',pos);geo.setAttribute('leaf',info);
  const age={value:0},cloud=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{now:age,ppu:material.uniforms.uPxPerUnit},transparent:true,depthWrite:false,
    vertexShader:`
      uniform float now,ppu;
      attribute vec3 leaf;
      varying vec3 v;
      void main(){
        float t=clamp((now-leaf.x)/1.34,0.,1.);
        float a=leaf.y+t*(2.+leaf.z*.19);
        vec3 p=position+vec3(cos(a)*leaf.z,t*(8.+leaf.z)*1.13,sin(a)*leaf.z);
        vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);
        gl_Position=clip;
        gl_PointSize=clamp(1.76*ppu/max(.01,clip.w),4.,43.);
        v=vec3(a*1.47,1.-t,fract(leaf.y));
      }`,
    fragmentShader:`
      varying vec3 v;
      void main(){
        vec2 q=gl_PointCoord-.5;
        q=mat2(cos(v.x),sin(v.x),-sin(v.x),cos(v.x))*q;
        float leaf=1.-smoothstep(.34,.48,length(vec2(q.x,2.13*q.y))+.38*abs(q.y));
        vec3 col=mix(vec3(.34,1.,.77),vec3(1.,.86,.38),smoothstep(.5,.71,v.z));
        gl_FragColor=vec4(col,(leaf*.7+.3*exp(-9.*dot(q,q)))*v.y);
      }`
  }));
  cloud.visible=false;cloud.frustumCulled=false;cloud.name='Returning leaves';scene.add(cloud);
  let at=0,last=-2;
  for(let i=0;i<count;i++)info.setX(i,-2);
  game.releaseLeaves=(x,z,size)=>{
    if(age.value-last<.04)return;
    last=age.value;
    for(let j=0;j<14;j++){
      const a=j*2.399+last*3.1,r=Math.sqrt((j+.5)/14)*size*.75;
      const h=terrain.blocks.surfaceHeight(x+Math.cos(a)*r,z+Math.sin(a)*r);
      pos.setXYZ(at,x,(Number.isFinite(h)?h:0)+.67,z);info.setXYZ(at,last,a,r);
      at=(at+1)%count;
    }
    info.needsUpdate=pos.needsUpdate=true;
  };
  game.bowerFrame=t=>{age.value=t;cloud.visible=t-last<1.36;};
}
