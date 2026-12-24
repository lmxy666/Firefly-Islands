// Distant scenery shares one mesh and one material. Its nearest cliffs stay
// beyond the player's flight radius and are excluded from editing and shadows.
export function skyIslands(T,box,light,dwarf,model=null){
  const cx=(box.x0+box.x1)*.5,cz=(box.z0+box.z1)*.5;
  const orbit=Math.max(386,Math.hypot(box.x1-box.x0,box.z1-box.z0)*.5+235);
  const pos=[],colors=[],flow=[],origins=[];
  const tau=2*Math.PI;
  let random=dwarf?4527:341;
  const rand=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
  const rgb=new T.Color();
  let X,Z,Y,R,depthScale;
  function tri(a,b,c,color,k=1,detail=0,detailB=detail,detailC=detail){
    if(model){
      const p=[a,b,c].map(v=>[v[0]*R,v[1]*R*(v[1]<0?depthScale:1),v[2]*R]);
      const tone=[16,8,0].map(i=>((color>>i)&255)*k/255);
      model.ink([p[0],p[1],p[2],p[2]],tone,detail>0?17.42:17.11);return;
    }
    rgb.setHex(color);
    flow.push(detail,detailB,detailC);
    for(const v of [a,b,c]){
      pos.push(X+v[0]*R,Y+v[1]*R*(v[1]<0?depthScale:1),Z+v[2]*R);
      colors.push(k*rgb.r,k*rgb.g,k*rgb.b);
      origins.push(X,Z);
    }
  }
  const rock=dwarf?0x485775:0x81718b,cliff=dwarf?0x30374e:0x554761;
  const top=dwarf?0x9daec2:0x80ac50,grass=dwarf?0x57637d:0x538451;
  const roof=dwarf?0x186174:0xc65638,wall=dwarf?0x3f5060:0xffddab;
  const gold=0xffb04b,snow=0xd7eff2;
  function ring(x,y,z,r,n,rotation=0){
    return Array.from({length:n},(_,i)=>{
      const angle=rotation+tau*i/n;return [x+r*Math.cos(angle),y,z+r*Math.sin(angle)];
    });
  }
  function band(a,b,color,grain=.13,emit=0){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length,k=1-grain*rand();
      tri(a[i],b[i],a[j],color,k,emit);
      tri(a[j],b[j],b[i],color,k*(1-grain*.25),emit);
    }
  }
  function post(x,y,z,r,s,h,color,n=7,emit=0){
    const a=ring(x,y,z,r,n),b=ring(x,y+h,z,s,n);
    band(a,b,color,.1,emit);
    if(s>0)for(let i=0;i<n;i++)tri(b[i],b[(i+1)%n],[x,y+h,z],color,1,emit);
  }
  function fort(x,z,w,h){
    const n=dwarf?8:11;
    post(x,-.05,z,w*1.13,w,h+.05,wall,n);
    for(const y of [.05,h*.64,h-.04])post(x,y,z,w*1.09,w*1.09,.038,dwarf?gold:cliff,n);
    post(x,h,z,w,w,.085,dwarf?0x41eafc:0xffc563,n,1);
    post(x,h+.08,z,w*1.29,w*1.2,.048,gold,n);
    post(x,h+.128,z,w*1.32,.01,dwarf?w*1.54:w*2.5,roof,n);
    const crown=h+.128+(dwarf?w*1.54:w*2.5);
    post(x,crown-.03,z,.011,.008,.18,gold,5);
    tri([x,crown+.15,z],[x+.19,crown+.12,z],[x,crown+.065,z],dwarf?0x31d3cb:0xe74631);
  }
  function pine(x,z,h){
    post(x,-.065,z,.024,.013,h*.55,cliff,5);
    for(let j=0;j<3;j++)post(x,h*(.17+j*.21),z,h*(.29-.047*j),0,h*.46,j===2&&dwarf?snow:[0x154a46,0x296956,0x529053][j],6);
  }
  function peak(x,z,w,h){
    const foot=ring(x,-.05,z,w,8),b=ring(x+w*.17,h*.6,z,w*.55,8);
    for(const p of b)p[1]+=rand()*.24*h;
    band(foot,b,rock,.29);
    const tip=[x+w*.32,h,z-w*.23];
    for(let i=0;i<b.length;i++)tri(b[i],b[(i+1)%8],tip,snow,1-rand()*.24);
  }
  function isle(major,index){
    const n=major?19:11;
    depthScale=[.65,1.08,.47,.86,1.27][index%5];
    const rim=ring(0,0,0,1,n);
    for(const p of rim){
      p[0]*=.84+rand()*.24;p[2]*=.73+rand()*.26;p[1]=rand()*.045;
    }
    let last=rim;
    for(const [r,y,color] of [[1.01,-.09,grass],[1,-.18,rock],[.78,-.47,cliff],[.5,-.71,rock],[.12,-1.06,cliff],[0,-1.22,cliff]]){
      const next=rim.map(([x,,z])=>[r*x*(.94+rand()*.12)-y*.09,y*(1+.21*rand()),r*z*(.9+rand()*.17)]);
      if(!r)next.fill([.12,y,0]);
      band(last,next,color,.27);last=next;
    }
    for(let i=0;i<n;i++){
      tri([0,.056,0],rim[i],rim[(i+1)%n],top,.85+rand()*.2);
      if(i%3===1){
        const [x,,z]=rim[i];post(x*.73,-.52,z*.73,.025,.17,.4,rock,5);
      }
    }
    if(major&&index%4!==2&&index%5!==1){
      fort(.02,-.05,.203,.54+rand()*.25);
      fort(-.27,.05,.129,.3+rand()*.17);
      if(dwarf||index%2)fort(.23,.185,.107,.35);
    }
    if(dwarf||index%4===2||index%5===1){
      const prominence=index%5===1?1.31:.88;
      peak(-.37,-.32,.34,(.67+rand()*.77)*prominence);peak(.24,-.39,.33,.62+rand()*.47);
      if(dwarf)peak(.5,-.12,.178,.44);
    }
    for(let j=0;j<(dwarf?7:19);j++){
      const a=rand()*tau,r=.46+.34*rand();
      pine(r*Math.cos(a),r*Math.sin(a)*.86,.18+.32*rand());
    }
    if(!major||index%3===2)return;
    const a=Math.atan2(cz-Z,cx-X),dx=Math.cos(a),dz=Math.sin(a);
    for(const side of (index%3===0?[0]:[0,.14])){
      const stripes=side?4:9,drop=(.135+.025*(index%4))*(side?.73:1);
      const p=(s,u,y)=>[(s*dx-u*dz),y,s*dz+u*dx];
      for(let i=0;i<stripes;i++){
        function strand(k,offset){
          const t=Math.max(0,k-1),splay=1-.72*(t/9)**1.45;
          return p(.63+Math.min(.48,k*.24)+.022*k,side+(i+offset-stripes/2)*.012*splay+.001*t*t,.06-t*drop);
        }
        const end=k=>strand(k,0),line=k=>strand(k,1);
        for(let j=0;j<10;j++){
          const color=dwarf?(i%3?0xff6029:0xffc152):(i%3?0x78cddd:0xc5fff8);
          const top=2+j*.1,bottom=top+.1;
          tri(end(j),line(j),end(j+1),color,1,top,top,bottom);
          tri(line(j),line(j+1),end(j+1),color,1,top,bottom,bottom);
        }
      }
    }
  }
  if(model){
    X=0;Z=0;Y=0;R=model.radius;
    isle(model.kind!=='grovelet',model.kind==='citadel'?3:model.kind==='snowcap'?6:2);
    return;
  }
  for(let i=0;i<14;i++){
    const a=(i+.16+rand()*.38)*tau/14,r=orbit+(i%2?128:0)+rand()*103;
    R=32+rand()*43;X=cx+r*Math.sin(a);Z=cz-r*Math.cos(a);
    Y=(i%3===0?55:i%3===1?104:-29)+rand()*32;
    isle(true,i);
    if(i%3===0)continue;
    const span=R*(i%2?1.51:-1.64);
    X+=span*Math.cos(a);Z+=span*Math.sin(a);Y-=R*.51;R*=.22+.21*rand();
    isle(false,i);
  }
  const g=new T.BufferGeometry();
  for(const [key,data,n] of [['position',pos,3],['tint',colors,3],['kind',flow,1],['anchor',origins,2]]){
    g.setAttribute(key,new T.BufferAttribute(new Float32Array(data),n));
  }
  const {weather,solar,skyZone}=light.atmosphere;
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:true,
    uniforms:{weather,solar,skyZone,uPass:light.uniforms.uPass,uTime:light.uniforms.uTime,iron:{value:dwarf}},
    vertexShader:`
    attribute vec3 tint;
    attribute float kind;
    attribute vec2 anchor;
    varying vec3 ink,world;
    varying float detail,fade,remoteness;
    uniform vec4 skyZone;
    uniform float uPass;
    void main(){
      world=position;detail=kind;ink=tint;
      bool iso=projectionMatrix[2][3]==0.;
      vec2 away=anchor-skyZone.xy;
      vec2 look=normalize(vec2(viewMatrix[0].z,viewMatrix[2].z)+vec2(.00001));
      fade=iso?smoothstep(.06,.43,-dot(normalize(away),look)):1.;
      remoteness=iso?length(away)+98.:distance(position,cameraPosition);
      if(iso&&kind>=2.)fade*=1.-smoothstep(.13,.4,abs(viewMatrix[1].z));
      vec4 clip=projectionMatrix*viewMatrix*vec4(position,1.);
      if(iso){
        // The map has no perspective falloff. Compress the backdrop around
        // the valley, leaving its depth behind the editable land.
        vec4 centre=projectionMatrix*viewMatrix*vec4(skyZone.x,26.,skyZone.y,1.);
        vec2 span=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
        float horizon=.94+length(away)/3200.;
        vec2 radial=normalize(away);
        vec2 v=vec2(dot(radial,vec2(look.y,-look.x)),-dot(radial,look));
        vec2 parallax=vec2(v.x*horizon,v.y*.68+(.00138*position.y-.056));
        fade*=.84*smoothstep(.03,.27,abs(v.x));
        vec3 local=mat3(viewMatrix)*vec3(position.x-anchor.x,position.y,position.z-anchor.y);
        parallax+=local.xy*vec2(span.x/span.y,1.)*vec2(.00156,.00024);
        clip.xy=centre.xy*.47+parallax;
      }
      gl_Position=uPass>.5||fade<.001?vec4(2.,2.,2.,1.):clip;
    }`,
    fragmentShader:`
    varying vec3 ink,world;
    varying float detail,fade,remoteness;
    uniform vec4 weather;
    uniform vec3 solar;
    uniform float uTime;
    uniform bool iron;
    void main(){
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      float day=weather.w;
      vec3 tint=ink*(.64+.16*n.y+.51*max(0.,dot(n,solar)))*mix(vec3(.19,.26,.51),vec3(1.),day);
      float opacity=fade;
      if(detail>.5&&detail<1.5)tint=ink*1.32;
      if(detail>1.5){
        opacity*=1.-smoothstep(2.18,2.98,detail);
        tint=ink*(.93+.16*sin(world.y*.6+uTime*4.))*(iron?1.:.25+.75*day);
      }
      vec3 fog=mix(vec3(.064,.092,.20),vec3(.54,.766,.876),day);
      float haze=smoothstep(165.,1130.,remoteness);
      opacity*=1.-smoothstep(900.,1280.,remoteness);
      if(opacity<.025)discard;
      gl_FragColor=vec4(mix(tint,fog,clamp(.12+.71*haze+weather.z*.32,0.,.94)),opacity);
    }`
  });
  const mesh=new T.Mesh(g,mat);mesh.name='Horizon · outer archipelago';
  mesh.renderOrder=-12;mesh.frustumCulled=false;
  return mesh;
}
