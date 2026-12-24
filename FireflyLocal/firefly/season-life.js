import {fieldShader} from './plant-clearance.js';

// Shared quad batches. Each instance stores an anchor, slope and a stable seed.
// Detached leaves settle at a terrain sample rather than a horizontal plane.
const vertex=`
uniform float uPass,clock,wind,amount,burial,falling;
varying vec3 where;
varying vec2 uv0;
varying float seed,fade;
void main(){
  vec4 anchor=instanceMatrix[0],data=instanceMatrix[1];
  vec3 p=anchor.xyz;
  vec2 q=position.xy;
  seed=anchor.w;uv0=q;
  float phase=seed*71.13;
  float a=data.z;
  fade=amount;
  #ifdef FLAKES
    float k=fract(seed+clock*(.079+seed*.045));
    float h=(1.-k)*94.;
    p+=vec3(sin(phase+clock*1.8)*1.13+h*(.03+.175*wind),h,cos(phase+clock*1.13)*1.35);
    fade*=smoothstep(0.,.06,k)*(1.-smoothstep(.965,1.,k));
    float size=(isOrthographic?.49:.106)+(isOrthographic?.397:.10)*fract(seed*35.);
    if(!isOrthographic)size*=smoothstep(1.,11.,distance(p,cameraPosition));
    p+=vec3(q*size,0.)*mat3(viewMatrix);
  #endif
  #ifdef LEAVES
    float h=0.;
    if(data.w>0.){
      fade*=falling;
      float k=fract(seed+clock*(.13+.09*fract(seed*46.)));
      h=data.w*(1.-k);
      p+=vec3(h*(.08+wind*.21)+sin(phase+clock*2.)*min(2.,h),h,min(2.,h)*cos(clock*1.43+phase));
      a+=clock*2.4+phase;
      fade*=smoothstep(0.,.06,k)*(1.-smoothstep(.94,1.,k));
    }else{
      fade*=smoothstep(seed*.91,seed*.91+.09,burial);
    }
    vec2 r=q*vec2(.48,.85)*(.62+.6*fract(seed*17.));
    vec2 dx=mat2(cos(a),-sin(a),sin(a),cos(a))*r;
    p+=vec3(dx.x,dot(dx,data.xy)+min(h,1.)*r.y*sin(clock*4.+phase)+abs(r.x)*.18,dx.y);
  #endif
  #ifdef VISITORS
    float t=clock*(.73+.3*seed)+phase;
    float hop=.5+.5*sin(t*2.);
    p+=vec3(sin(t)*3.4,hop*2.5+.36*sin(6.*t)+.8,cos(t*1.5)*2.6);
    float flap=.69+.31*sin(clock*(seed<.59?17.:26.)+phase);
    fade*=smoothstep(0.,.36,clock-data.w);
    vec2 r=q*vec2(flap,1.)*(seed<.59?1.03:.71);
    a=sin(t*2.)*.57;
    r=mat2(cos(a),-sin(a),sin(a),cos(a))*r;
    p+=vec3(r,0.)*mat3(viewMatrix);
  #endif
  #ifdef PRINTS
    vec2 dx=mat2(cos(a),-sin(a),sin(a),cos(a))*(q*vec2(.45,.67));
    p+=vec3(dx.x,dot(data.xy,dx),dx.y);
    fade*=1.-smoothstep(6.,18.,clock-data.w);
  #endif
  where=p;
  gl_Position=(uPass>.5||fade<.005)?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
}`;

const fragment=`
${fieldShader}
uniform float uDusk;
varying vec2 uv0;
varying vec3 where;
varying float seed,fade;
void main(){
  if(insideStructure(where))discard;
  vec2 q=uv0;float a=fade;
  vec3 col=vec3(1.);
  #ifdef FLAKES
    a*=1.-smoothstep(.23,1.,dot(q,q));
    col=vec3(.95,.98,1.);
  #endif
  #ifdef LEAVES
    float width=(1.-q.y*q.y)*(.8+.09*cos(19.*q.y));
    a*=1.-smoothstep(width-.07,width+.01,abs(q.x));
    col=mix(vec3(.69,.135,.032),vec3(1.,.787,.127),fract(seed*49.));
    col*=.74+.19*step(0.,q.x)+.16*(1.-smoothstep(.01,.085,abs(q.x)));
  #endif
  #ifdef VISITORS
    vec2 r=vec2(abs(q.x),q.y);
    if(seed<.59){
      float edge=min(length((r-vec2(.51,.29))*vec2(2.05,1.69)),length((r-vec2(.38,-.38))*vec2(2.55,2.61)));
      float body=length(q*vec2(11.,1.69));
      a*=1.-smoothstep(.89,1.,min(edge,body));
      col=mix(vec3(1.,.54,.134),vec3(.56,.897,1.),step(.31,seed));
      if(edge>.80||body<.93)col=vec3(.19,.109,.137);
      if(length(r-vec2(.64,.42))<.12)col=vec3(1.,.95,.68);
    }else{
      float body=length(q*vec2(2.9,1.52)),wing=length((r-vec2(.52,.22))*vec2(2.45,2.02));
      a*=1.-smoothstep(.86,1.,min(body,wing));
      col=body<1.?mix(vec3(.185,.097,.036),vec3(1.,.69,.117),step(.0,cos(q.y*15.))):vec3(.91,.97,1.);
    }
  #endif
  #ifdef PRINTS
    float r=length(q*vec2(1.17+.17*q.y,1.1));
    a*=1.-smoothstep(.75,1.,r);
    col=mix(vec3(.26,.39,.54),vec3(.91,.975,1.),smoothstep(.51,.95,r)*(.72+.28*q.y));
  #endif
  if(a<.016)discard;
  gl_FragColor=vec4(col*mix(vec3(1.),vec3(.39,.47,.67),uDusk),a);
}`;

export function seasonLife(game,dwarf){
  const {THREE:T,scene,terrain,light,garden:{beds}}=game;
  const {uPlantField,uPlantBounds,uPlantTop,uDusk,uPass,uWind}=light.uniforms;
  const clock={value:0},burial={value:0},falling={value:0},shared={falling,uPlantField,uPlantBounds,uPlantTop,uDusk,uPass,wind:uWind,clock,burial};
  function batch(kind,limit){
    const amount={value:0};
    const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
      transparent:true,depthWrite:false,side:T.DoubleSide,defines:{[kind]:1},uniforms:{...shared,amount}});
    mat.forceSinglePass=true;
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2),mat,limit);
    mesh.name='Season · '+kind;mesh.frustumCulled=false;mesh.count=0;
    mesh.visible=false;mesh.renderOrder=kind==='FLAKES'?10:5;scene.add(mesh);
    function add(x,y,z,seed,angle=0,h=0,slope=false,slot=mesh.count){
      if(slot>=limit)return;
      const [nx,ny,nz]=slope?terrain.normal(x,z):[0,1,0];
      const buf=mesh.instanceMatrix.array,i=slot*16;
      buf.set([x,y,z,seed,-nx/Math.max(.38,ny),-nz/Math.max(.38,ny),angle,h],i);
      mesh.count=Math.max(mesh.count,slot+1);mesh.instanceMatrix.needsUpdate=true;
    }
    function show(alpha){amount.value=alpha;mesh.visible=mesh.count>0&&alpha>.01;}
    return {mesh,add,show,limit};
  }
  const flakes=batch('FLAKES',dwarf?5100:3200),leaves=batch('LEAVES',2600);
  const initialSwarm=56,bugs=batch('VISITORS',initialSwarm+24),prints=batch('PRINTS',360);
  let rng=47;
  const random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
  function seedSnow(){
    const b=terrain.box;
    for(let i=0;i<flakes.limit;i++){
      const x=b.x0+random()*(b.x1-b.x0),z=b.z0+random()*(b.z1-b.z0);
      flakes.add(x,terrain.height(x,z),z,random());
    }
  }
  function seedTrees(){
    leaves.mesh.count=0;rng=731;
    const trees=Array.from(beds.wood.scan((x,z,tree)=>tree.kind==='blossom'));
    const per=Math.min(150,Math.floor(leaves.limit/Math.max(1,trees.length)));
    for(const tree of trees){
      for(let i=0;i<per;i++){
        // Sample the actual crown, including off-centre and leaning limbs.
        const pad=tree.pads[Math.floor(random()*tree.pads.length)];
        if(!pad)continue;
        const a=random()*6.28,r=tree.foot*random();
        const x=pad.base[0]+Math.cos(a)*r,z=pad.base[2]+Math.sin(a)*r;
        if(terrain.edge(x,z)<1||terrain.water.at(x,z)<.5)continue;
        const y=terrain.height(x,z)+.09;
        leaves.add(x,y,z,random(),a,i<per*.18?Math.max(0,pad.base[1]-y):0,true);
      }
    }
  }
  const visitors=new Map();
  let knownSites=new Set();
  function seedFlowers(){
    bugs.mesh.count=0;
    const sites=new Map();
    for(const flower of beds.discs.scan(()=>true)){
      const [x,,z]=flower.stem.root;
      const key=Math.floor(x/11)+','+Math.floor(z/11);
      const old=visitors.get(key);
      if(!sites.has(key)||old&&old.x===x&&old.z===z)sites.set(key,{x,z});
    }
    // Keep a live cell's position, species, wing phase and birth time when
    // a stroke adds hundreds of flowers, even at the population cap.
    for(const [key,bug] of visitors){
      const spot=sites.get(key);
      if(!spot)visitors.delete(key);
      else if(spot.x!==bug.x||spot.z!==bug.z)Object.assign(bug,spot,{born:clock.value});
    }
    const newSites=[];
    for(const [key,{x,z}] of sites){
      if(visitors.has(key))continue;
      let hash=Math.imul(Math.floor(x/11),73856093)^Math.imul(Math.floor(z/11),19349663);
      hash=Math.imul(hash^(hash>>>16),0x45d9f3b);
      newSites.push({key,x,z,seed:((hash^(hash>>>16))>>>0)/4294967296,born:clock.value});
    }
    // Stock gardens already fill the original 56 slots. Reserve the extra
    // seats for new patches instead of populating old cells on each stroke.
    const limit=knownSites.size?bugs.limit:initialSwarm;
    newSites.sort((a,b)=>Number(knownSites.has(a.key))-Number(knownSites.has(b.key))||
      (a.seed*173%1)-(b.seed*173%1));
    for(const bug of newSites){
      if(visitors.size>=limit||visitors.size>=initialSwarm&&knownSites.has(bug.key))break;
      visitors.set(bug.key,bug);
    }
    knownSites=new Set(sites.keys());
    for(const {x,z,seed,born} of visitors.values()){
      bugs.add(x,terrain.height(x,z)+3.8,z,seed,0,born);
    }
  }

  const walkers=new WeakMap();
  let stepClock=0,cursor=0;
  prints.mesh.material.uniforms.clock={value:0};
  function track(p){
    if(!p||p.hidden||p.aboard||p.flight||p.air||p.trip||p.seated)return;
    const {x,z}=p,prev=walkers.get(p);
    if(!prev){walkers.set(p,{x,z,foot:1});return;}
    const dx=x-prev.x,dz=z-prev.z,d=Math.hypot(dx,dz);
    if(d<1.48)return;
    prev.x=x;prev.z=z;prev.foot*=-1;
    if(d>4||Math.abs(terrain.height(x,z)-p.y)>.65||terrain.water.at(x,z)<.4)return;
    const px=x+.46*dz/d*prev.foot,pz=z-.46*dx/d*prev.foot;
    prints.add(px,terrain.height(px,pz)+.085,pz,1,Math.atan2(dx,dz),stepClock,true,cursor++%prints.limit);
  }
  let treeKey,flowerKey;
  const key=bed=>[bed.records.length??bed.records.size,bed.mesh?.geometry?.id,terrain.blocks.elevation.peak].join('/');
  function update(dt,s,snow,day){
    clock.value+=Math.min(dt,.2);
    const [spring,,autumn]=s.weights;
    if(snow>.01&&!flakes.mesh.count)seedSnow();
    flakes.show(snow*.95);
    if(spring>.015&&key(beds.discs)!==flowerKey){seedFlowers();flowerKey=key(beds.discs);}
    bugs.show(spring*day);
    const winter=s.weights[3];
    falling.value=Math.min(1,(autumn+winter*s.shed*3)*Math.min(1,5*(1-s.shed)));
    if((falling.value>.01||s.litter>.01)&&key(beds.wood)!==treeKey){seedTrees();treeKey=key(beds.wood);}
    burial.value=s.litter;
    leaves.show((falling.value>.01||s.litter>.01)?1-Math.min(1,s.snow*1.5):0);
    if(s.snow>.09){
      stepClock+=dt*(1+snow*2.3);
      prints.mesh.material.uniforms.clock.value=stepClock;
      const v=game.tools.villagers;
      for(const p of v.residents)track(p);
      if(v.walk?.preview)track(v.walk.person);
    }else{prints.mesh.count=cursor=0;}
    prints.show(Math.min(.83,s.snow*1.4));
  }
  return {update,get hasLitter(){return leaves.mesh.count>0;}};
}
