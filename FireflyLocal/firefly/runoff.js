import {islandSave} from './island-save.js';
import {springSupply} from './willowbrook.js';
import {workshop} from './workshop.js';
import {demo,willowKey} from './willow.js';
import {dwarf} from './dwarf.js';

// Red is water depth, green is channel depth, blue/alpha are signed surface flow.
export const runoffSampling = `
uniform sampler2D uRunoff;
uniform vec4 uRunoffBox;
vec4 runoffAt(vec2 p) {
  if (uRunoffBox.z == 0.) return vec4(0.);
  vec2 uv = (p-uRunoffBox.xy)/uRunoffBox.zw;
  if (any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.)))) return vec4(0.);
  return texture2D(uRunoff,uv);
}`;

const clamp = x => Math.min(1, Math.max(0, x));
const directions = [[1,0],[-1,0],[0,1],[0,-1]];
const tick = 1/24;

function nearSegment(px,pz,{x,z,fromX,fromZ}) {
  const dx=x-fromX,dz=z-fromZ;
  const t=clamp(((px-fromX)*dx+(pz-fromZ)*dz)/(dx*dx+dz*dz||1));
  return Math.hypot(px-fromX-t*dx,pz-fromZ-t*dz);
}

export function createRunoff(T,scene,terrain,light) {
  const records=new Set(), released=new Set(), emitters=[];
  const saveKey=workshop?'firefly-workshop-runoff-depth':demo?willowKey+'-runoff-depth':'firefly-local-runoff-depth';
  let saved=null;
  try{saved=JSON.parse(globalThis.localStorage?.getItem(saveKey)||'null');}catch{}
  function texture(w,h) {
    const tex=new T.DataTexture(new Uint16Array(w*h*4),w,h,T.RGBAFormat,T.HalfFloatType);
    tex.minFilter=tex.magFilter=T.LinearFilter;
    tex.needsUpdate=true;
    return tex;
  }
  const uniforms={uRunoff:{value:texture(1,1)},uRunoffBox:{value:new T.Vector4(0,0,0,0)}};
  const shared={...uniforms,uTime:light.uniforms.uTime,uSun:light.uniforms.uSun,uPass:light.uniforms.uPass};
  const tint=`
    uniform float uTime,uSun,uPass;
    vec3 waterColor(float lightness,float foam) {
      ${dwarf?'return mix(vec3(.76,.115,.028),vec3(1.42,.84,.17),smoothstep(.04,.68,foam+.11*lightness));':''}
      float day=smoothstep(.12,.48,uSun);
      vec3 body=mix(vec3(.10,.19,.29),vec3(.19,.49,.51),day);
      vec3 glint=mix(vec3(.47,.63,.79),vec3(.84,.96,.86),day);
      return mix(body*(.81+.29*lightness),glint,clamp(foam,0.,1.));
    }`;
  const surface=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
    uniforms:shared,transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:runoffSampling+`
      attribute float aEdge;
      varying vec2 site;
      varying float shore;
      void main(){
        site=position.xz;shore=aEdge;
        vec4 f=runoffAt(site);
        vec3 p=position+vec3(0.,f.r-f.g+.24,0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:runoffSampling+tint+`
      varying vec2 site;varying float shore;
      void main(){
        if(uPass>.5 || shore<0.)discard;
        vec4 f=runoffAt(site);
        float cover=smoothstep(.024,.14,f.r);
        if(cover<.015)discard;
        float speed=length(f.ba);
        vec2 dir=f.ba/max(speed,.001),across=vec2(-dir.y,dir.x);
        float phase=dot(site,dir)*.77-uTime*(2.+min(speed,5.)*1.5);
        float ripple=sin(phase+1.1*sin(dot(site,across)*1.3));
        float glint=smoothstep(.85,.99,ripple)*smoothstep(.03,.6,speed);
        float pool=.04*sin(site.x*.6+uTime)*cos(site.y*.37-uTime*.7);
        gl_FragColor=vec4(waterColor(1./(1.+f.r),.12+pool+.36*glint${dwarf?'+.12*ripple':''}),cover*${dwarf?'1.':'(.68+.22*clamp(f.r,0.,1.))'});
      }`
  }));
  const falls=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
    uniforms:shared,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      attribute float aRate;
      varying vec2 sheet,site;varying float rate;
      void main(){sheet=uv;site=position.xz;rate=aRate;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:tint+`
      varying vec2 sheet,site;varying float rate;
      void main(){
        if(uPass>.5 || rate<.003)discard;
        float flight=sqrt(sheet.y+.008)*21.-uTime*8.;
        float stripe=.5+.25*sin(site.x*2.1+.42*sin(flight))+.25*sin(site.y*1.85+.5*sin(flight*.7));
        float bead=sin(sheet.x*1.3+flight)*.5+.5;
        float fade=1.-smoothstep(.62,1.,sheet.y+.095*sin(sheet.x));
        float alpha=smoothstep(.006,.26,rate)*fade*(.60+.27*stripe+.12*bead);
        gl_FragColor=vec4(waterColor(.95,.22+.43*stripe+.20*bead),alpha);
      }`
  }));
  surface.name='Surface runoff'; falls.name='Shoreline waterfalls';
  surface.renderOrder=5;falls.renderOrder=6;
  surface.frustumCulled=falls.frustumCulled=false;
  surface.visible=falls.visible=false;scene.add(surface,falls);
  let grid=null,terrainDirty=true,brushDirty=true,elapsed=0;
  let live=false,active=false,building=null,patch=null;
  // Paint never needs to allocate the whole island in a pointer handler.
  // After loading, a few rows of the dormant riverbed are prepared per frame.
  globalThis.addEventListener?.('cottage-ready',()=>{live=true;},{once:true});
  function removeSource(r){
    released.delete(r);
    if(!grid||(!r.spring&&!r.pulse))return;
    // Remove only the source footprint. Water which has already travelled
    // belongs to the simulation, not to the remaining brush history.
    // Include the one-cell fringe reached during the first solver step.
    const {step,x0,z0,w,h,depth}=grid,R=Math.max(step*1.25,r.radius)+step;
    const left=Math.max(0,Math.floor((Math.min(r.fromX,r.x)-R-x0)/step));
    const top=Math.max(0,Math.floor((Math.min(r.fromZ,r.z)-R-z0)/step));
    const right=Math.min(w-1,Math.ceil((Math.max(r.fromX,r.x)+R-x0)/step));
    const bottom=Math.min(h-1,Math.ceil((Math.max(r.fromZ,r.z)+R-z0)/step));
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++)
      if(nearSegment(x0+i*step,z0+j*step,r)<R)depth[j*w+i]=0;
  }
  const bank={
    give(list){for(const r of list)records.add(r);if(list.length)brushDirty=true;},
    drop(list){
      for(const r of list){if(records.delete(r))removeSource(r);}
      if(list.length)brushDirty=true;
    },
    take(test){const taken=[...records].filter(r=>test(r.x,r.z,r));this.drop(taken);return taken;}
  };
  // Spring locations and channels replay from garden history. Save the actual
  // remaining volume as well, so refreshing cannot pour a spent bucket again.
  function signature(){
    let hash=2166136261;
    for(const r of records)for(const c of JSON.stringify(r))hash=Math.imul(hash^c.charCodeAt(0),16777619);
    return [records.size,hash,grid.x0,grid.z0,grid.w,grid.h,grid.step].join(',');
  }
  function checkpoint(){
    if(islandSave?.switching || !grid || brushDirty || terrainDirty || !released.size)return;
    const water=[];
    for(let i=0;i<grid.n;i++)if(grid.depth[i]>.00001)water.push(i,grid.depth[i]);
    try{localStorage.setItem(saveKey,JSON.stringify({key:signature(),water,drained:grid.drained}));}catch{}
  }
  globalThis.addEventListener?.('pagehide',checkpoint);
  globalThis.addEventListener?.('cottage-water-save',checkpoint);
  globalThis.document?.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint();});
  globalThis.addEventListener?.('cottage-ready',()=>{if(!records.size)saved=null;},{once:true});

  function* build() {
    let {x0,z0,x1,z1}=terrain.box;
    for(const [i,j] of terrain.blocks.frontier.values()){
      x0=Math.min(x0,i*20-20);z0=Math.min(z0,j*20-20);
      x1=Math.max(x1,i*20+20);z1=Math.max(z1,j*20+20);
    }
    const step=Math.max(2,Math.ceil(Math.max(x1-x0,z1-z0)/245));
    x0=(Math.floor(x0/step)-2)*step;z0=(Math.floor(z0/step)-2)*step;
    const w=Math.ceil((x1-x0)/step)+4,h=Math.ceil((z1-z0)/step)+4,n=w*h;
    const array=()=>new Float32Array(n),bed=array(),edge=array(),depth=array();
    const pond=new Uint8Array(n),pos=new Float32Array(n*3);
    const indices=new (n<65536?Uint16Array:Uint32Array)((w-1)*(h-1)*6);
    let used=0;
    const old=grid;
    for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){
      const x=x0+i*step,z=z0+j*step;
      edge[k]=terrain.edge(x,z);
      bed[k]=terrain.blocks.surfaceHeight(x,z)+terrain.water.sunkAt(x,z);
      pond[k]=terrain.water.at(x,z)<-.6;
      if(pond[k])bed[k]=terrain.water.levelAt(x,z);
      pos[3*k]=x;pos[3*k+1]=bed[k];pos[3*k+2]=z;
      if(i===w-1&&j%3===2)yield;
    }
    const lip=[],uv=[],owners=[],fi=[],shoreSamples=[],anchors=[],intersections=new Map();
    function shoreline(p,q){
      const key=Math.min(p,q)*n+Math.max(p,q);
      if(intersections.has(key))return intersections.get(key);
      const t=edge[p]/(edge[p]-edge[q]),[x,y,z]=[0,1,2].map(d=>pos[p*3+d]*(1-t)+pos[q*3+d]*t);
      let dx=terrain.edge(x-.8,z)-terrain.edge(x+.8,z);
      let dz=terrain.edge(x,z-.8)-terrain.edge(x,z+.8);
      const len=Math.hypot(dx,dz)||1;dx/=len;dz/=len;
      const i=Math.floor((x-x0)/step),j=Math.floor((z-z0)/step),weights=[];
      let sum=0;
      for(let row=j-1;row<=j+2;row++)for(let col=i-1;col<=i+2;col++){
        const k=row*w+col;
        if(edge[k]<0 || ![1,-1,w,-w].some(d=>edge[k+d]<0))continue;
        const weight=clamp(1-Math.hypot(x0+col*step-x,z0+row*step-z)/(step*1.9));
        if(weight){weights.push([k,weight]);sum+=weight;}
      }
      for(const sample of weights)sample[1]/=sum;
      const id=shoreSamples.push(weights)-1,point={x,y,z,dx,dz,id};
      anchors.push([p,q,t]);intersections.set(key,point);return point;
    }
    function curtain(a,b){
      const ends=[shoreline(...a),shoreline(...b)];
      const start=lip.length/3;
      for(const t of [0,.08,.22,.48,.75,1]){
        const offset=8.5*Math.sqrt(t),drop=47*t;
        for(const {x,y,z,dx,dz,id} of ends){
          lip.push(x+dx*offset,y+.26-drop,z+dz*offset);
          uv.push(x*.73+z*.91,t);owners.push(id);
        }
      }
      for(let k=start;k<start+10;k+=2)fi.push(k,k+1,k+2,k+1,k+3,k+2);
    }
    function triangle(a,b,c){
      const A=edge[a]>=0,B=edge[b]>=0,C=edge[c]>=0;
      if(!(A||B||C))return;
      indices[used++]=a;indices[used++]=b;indices[used++]=c;
      if(A&&B&&C)return;
      const ids=[a,b,c],cuts=[];
      for(let m=0;m<3;m++){
        const p=ids[m],q=ids[(m+1)%3];
        if((edge[p]>=0)!==(edge[q]>=0))cuts.push([p,q]);
      }
      curtain(cuts[0],cuts[1]);
    }
    for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
      const k=j*w+i;triangle(k,k+w,k+1);triangle(k+1,k+w,k+w+1);
      if(i===w-2&&j%8===7)yield;
    }
    // Read water after the last yield. Undo/erase can clear a source while
    // the new bed is still being sampled, including in already visited rows.
    if(old&&active){
      const col=Int32Array.from({length:w},(_,i)=>Math.round((x0+i*step-old.x0)/old.step));
      for(let j=0;j<h;j++){
        const row=Math.round((z0+j*step-old.z0)/old.step);
        if(row<0||row>=old.h)continue;
        for(let i=0,k=j*w;i<w;i++,k++){
          const a=col[i];
          if(edge[k]>=0&&!pond[k]&&a>=0&&a<old.w)depth[k]=old.depth[a+row*old.w];
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(pos,3));
    geometry.setAttribute('aEdge',new T.BufferAttribute(edge,1));geometry.setIndex(new T.BufferAttribute(indices.subarray(0,used),1));
    surface.geometry.dispose();surface.geometry=geometry;
    const curtainGeo=new T.BufferGeometry();
    curtainGeo.setAttribute('position',new T.Float32BufferAttribute(lip,3));
    curtainGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    curtainGeo.setAttribute('aRate',new T.BufferAttribute(new Float32Array(owners.length),1).setUsage(T.DynamicDrawUsage));
    curtainGeo.setIndex(fi);falls.geometry.dispose();falls.geometry=curtainGeo;
    uniforms.uRunoff.value.dispose();uniforms.uRunoff.value=texture(w,h);
    if(active)uniforms.uRunoffBox.value.set(x0-step/2,z0-step/2,w*step,h*step);
    grid={x0,z0,w,h,step,n,bed,edge,pond,owners,anchors,shoreSamples,shoreRates:new Float32Array(shoreSamples.length),depth,cut:array(),vx:array(),vz:array(),
      delta:array(),out:array(),offset:[1,-1,w,-w],drained:old?.drained||0};
    terrainDirty=false;brushDirty=true;
  }

  // Sculpting, digging a pond and cutting paths do not change the shoreline
  // topology. Only update heights beneath those tools, retaining all water
  // already in motion, including the volume of one-shot pours.
  function regrade(bounds){
    if(!bounds||(!building&&!grid))return;
    const [x,z,u,v]=bounds;
    if(!patch)patch=[x,z,u,v];
    else{
      patch[0]=Math.min(x,patch[0]);patch[1]=Math.min(z,patch[1]);
      patch[2]=Math.max(u,patch[2]);patch[3]=Math.max(v,patch[3]);
    }
  }
  function patchBed(){
    const {x0,z0,step,w,h,edge,bed,pond,depth,owners,anchors,vx,vz}=grid;
    const [x,z,u,v]=patch;patch=null;
    // Include the terrain interpolation footprint and the pond's soft rim.
    const margin=step+6;
    const left=Math.max(0,Math.floor((x-margin-x0)/step)),right=Math.min(w-1,Math.ceil((u+margin-x0)/step));
    const top=Math.max(0,Math.floor((z-margin-z0)/step)),bottom=Math.min(h-1,Math.ceil((v+margin-z0)/step));
    const pos=surface.geometry.attributes.position;
    let shore=false,updated=false;
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const px=x0+i*step,pz=z0+j*step,k=j*w+i;
      const pool=terrain.water.at(px,pz)<-.6;
      const y=Math.fround(pool?terrain.water.levelAt(px,pz):terrain.blocks.surfaceHeight(px,pz)+terrain.water.sunkAt(px,pz));
      if(bed[k]===y&&pond[k]===+pool)continue;
      if(pool||edge[k]<0)depth[k]=vx[k]=vz[k]=0;
      if(pond[k]!==+pool)brushDirty=true;
      bed[k]=pos.array[3*k+1]=y;pond[k]=+pool;
      if(Math.abs(edge[k])<step*2.5)shore=true;
      updated=true;
    }
    if(!updated)return;
    pos.needsUpdate=true;
    if(shore){
      const {position,uv}=falls.geometry.attributes;
      for(let i=0;i<owners.length;i++){
        const sample=anchors[owners[i]],t=sample[2];
        position.array[i*3+1]=bed[sample[0]]*(1-t)+bed[sample[1]]*t+.26-47*uv.array[i*2+1];
      }
      position.needsUpdate=true;
    }
  }

  function applyBrushes(){
    const {x0,z0,step,w,h,edge,cut,depth}=grid;
    emitters.length=0;cut.fill(0);
    for(const r of records){
      const radius=Math.max(step*1.25,r.radius);
      const imin=Math.max(0,Math.floor((Math.min(r.fromX,r.x)-radius-x0)/step));
      const imax=Math.min(w-1,Math.ceil((Math.max(r.fromX,r.x)+radius-x0)/step));
      const jmin=Math.max(0,Math.floor((Math.min(r.fromZ,r.z)-radius-z0)/step));
      const jmax=Math.min(h-1,Math.ceil((Math.max(r.fromZ,r.z)+radius-z0)/step));
      const wet=[];let sum=0;
      for(let j=jmin;j<=jmax;j++)for(let i=imin;i<=imax;i++){
        const k=j*w+i;
        if(edge[k]<0 || grid.pond[k])continue;
        const weight=clamp(1-nearSegment(x0+i*step,z0+j*step,r)/radius);
        if(!weight)continue;
        cut[k]=Math.max(cut[k],weight*1.25*clamp(edge[k]/3));
        if(r.spring || (r.pulse&&!released.has(r))){wet.push([k,weight]);sum+=weight;}
      }
      const rate=r.spring?(springSupply(r.x,r.z,r.radius)??6+r.radius*8):0;
      for(const [k,weight] of wet){
        const density=weight/(sum*step*step);
        if(r.spring)emitters.push([k,density*rate]);
        if(r.pulse)depth[k]+=density*(100+18*r.radius*r.radius);
      }
      if(r.pulse)released.add(r);
    }
    if(saved?.key===signature() && Array.isArray(saved.water)){
      depth.fill(0);
      for(let i=0;i<saved.water.length;i+=2){
        const k=saved.water[i],v=saved.water[i+1];
        if(edge[k]>=0&&!grid.pond[k]&&Number.isFinite(v)&&v>0)depth[k]=v;
      }
      grid.drained=saved.drained||0;saved=null;
    }
    brushDirty=false;
  }

  const rates=new Float64Array(4);
  function advance(){
    const {n,step,bed,edge,depth,cut,pond,delta,vx,vz,out,offset}=grid;
    delta.fill(0);vx.fill(0);vz.fill(0);out.fill(0);
    for(const [k,rate] of emitters)depth[k]+=rate*tick;
    for(let k=0;k<n;k++){
      const d=depth[k];if(d<.00005)continue;
      const head=bed[k]-cut[k]+d;
      let total=0;
      for(let j=0;j<4;j++){
        const q=k+offset[j],sea=edge[q]<0;
        const difference=sea?d+1.8:head-(bed[q]-cut[q]+depth[q]);
        // Broad-crested discharge, limited by the donor volume each time step.
        const rate=difference>0?7.6*Math.min(d,difference)*Math.sqrt(difference)/step:0;
        rates[j]=rate;total+=rate;
      }
      const dt=Math.min(tick,.86*d/(total||1));
      for(let j=0;j<4;j++){
        const moved=rates[j]*dt;if(!moved)continue;
        const q=k+offset[j];delta[k]-=moved;
        if(edge[q]<0){out[k]+=moved/tick;grid.drained+=moved*step*step;}
        else if(!pond[q])delta[q]+=moved;
        const flux=moved*step/tick;
        vx[k]+=directions[j][0]*flux;vz[k]+=directions[j][1]*flux;
      }
    }
    for(let k=0;k<n;k++)depth[k]=Math.max(0,depth[k]+delta[k]);
  }

  function publish(){
    const {depth,cut,vx,vz,owners,out,shoreSamples,shoreRates}=grid;
    const tex=uniforms.uRunoff.value,data=tex.image.data,half=T.DataUtils.toHalfFloat;
    for(let k=0;k<depth.length;k++){
      const i=k*4;
      if(!cut[k]&&!depth[k]){if(data[i]||data[i+1])data.fill(0,i,i+4);continue;}
      data[i]=half(depth[k]);data[i+1]=half(cut[k]);
      data[i+2]=half(vx[k]);data[i+3]=half(vz[k]);
    }
    tex.needsUpdate=true;surface.visible=true;
    const rate=falls.geometry.attributes.aRate;
    let active=false;
    for(let i=0;i<shoreSamples.length;i++){
      let sum=0;
      for(const [k,weight] of shoreSamples[i])sum+=out[k]*weight;
      shoreRates[i]=sum;
    }
    for(let i=0;i<owners.length;i++){
      const v=shoreRates[owners[i]];rate.array[i]=v;if(v>.003)active=true;
    }
    rate.needsUpdate=true;falls.visible=active;
  }
  function dry(){
    if(grid){
      grid.depth.fill(0);grid.cut.fill(0);grid.vx.fill(0);grid.vz.fill(0);
      grid.out.fill(0);grid.drained=0;
      const tex=uniforms.uRunoff.value;tex.image.data.fill(0);tex.needsUpdate=true;
    }
    active=false;released.clear();saved=null;emitters.length=0;brushDirty=true;elapsed=0;
    try{globalThis.localStorage?.removeItem(saveKey);}catch{}
    surface.visible=falls.visible=false;uniforms.uRunoffBox.value.set(0,0,0,0);
  }
  function reset(){
    if(grid){
      for(const mesh of [surface,falls]){mesh.geometry.dispose();mesh.geometry=new T.BufferGeometry();}
      uniforms.uRunoff.value.dispose();uniforms.uRunoff.value=texture(1,1);
    }
    records.clear();grid=null;building=null;patch=null;terrainDirty=true;dry();
  }
  return {uniforms,reset,
    flowAt(x,z){
      if(!grid)return null;
      const i=Math.round((x-grid.x0)/grid.step),j=Math.round((z-grid.z0)/grid.step),k=j*grid.w+i;
      if(i<0||j<0||i>=grid.w||j>=grid.h||grid.depth[k]<.007)return null;
      return {x:grid.vx[k],z:grid.vz[k],y:grid.bed[k]+grid.depth[k]-grid.cut[k]};
    },
    depthAt(x,z){
      if(!grid)return 0;
      const i=Math.round((x-grid.x0)/grid.step),j=Math.round((z-grid.z0)/grid.step);
      return i>=0&&i<grid.w&&j>=0&&j<grid.h?grid.depth[j*grid.w+i]:0;
    },
    regrade,
    invalidate(){terrainDirty=true;building=null;patch=null;},
    paint(log,from,x,z,radius,first,mode='spring'){
      log.give(bank,[{fromX:from[0],fromZ:from[1],x,z,radius,spring:first&&mode==='spring',pulse:first&&mode==='pour'}]);
    },
    erase(log,x,z,radius){log.take(bank,(_x,_z,r)=>nearSegment(x,z,r)<=radius+r.radius*.5);},
    step(dt){
      if(!records.size&&active)dry();
      if(!live&&!records.size)return;
      if(terrainDirty){
        if(!building)building=build();
        // Restoration needs a coherent model before opening the city.
        // Live edits keep a bounded CPU budget, even on a new coastline.
        const end=live?performance.now()+(records.size?4:1.7):Infinity;
        for(;;){
          if(building.next().done){building=null;break;}
          if(live&&performance.now()>=end)return;
        }
      }
      if(patch)patchBed();
      if(!records.size)return;
      if(!active){
        const {x0,z0,w,h,step}=grid;
        uniforms.uRunoffBox.value.set(x0-step/2,z0-step/2,w*step,h*step);
        active=true;
      }
      if(brushDirty)applyBrushes();
      elapsed+=Math.min(dt,.18);if(elapsed<tick)return;
      while(elapsed>=tick){advance();elapsed-=tick;}
      publish();
    },
    get dischargedVolume(){return grid?.drained||0;}
  };
}
