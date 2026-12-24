import {toss,fade} from './night-map.js';
import {vortices} from './night-town.js';
const {PI,sin,cos,hypot,max,min,floor}=Math,tau=PI*2;

// The joint weight stays zero on the torso. The wrist rolls a fraction of
// a beat after the shoulder so the outside pinions catch up on each stroke.
function silhouette(T,bat,perched=false){
  const xyz=[],paint=[],weight=[];
  const ink=[.091,.071,.14],blue=[.17,.16,.278],mask=[.052,.036,.079],silver=[.362,.332,.48],
    silk=[.285,.068,.193],garnet=[.493,.09,.186];
  function triangle(a,b,c,color,articulated=false){
    for(const p of [a,b,c]){
      xyz.push(...p);paint.push(...color);weight.push(articulated?1:0);
    }
  }
  function diamond(x,y,z,w,h,d,col){
    const r=[[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]];
    for(let i=0;i<4;i++){
      const a=r[i],b=r[(i+1)%4];
      triangle(a,b,[x,y,z+d],col);triangle(b,a,[x,y,z-d],col);
    }
  }
  const b=bat?.61:1;
  diamond(0,0,0,.54*b,.53*b,1.39*b,ink);
  diamond(0,.26*b,.917*b,.47*b,.452*b,.593*b,mask);
  if(!bat)diamond(0,.263,1.539,.166,.143,.587,blue);
  for(const s of [-1,1]){
    diamond(.373*b*s,.351*b,1.124*b,.073,.069,.08,bat?[1,.173,.287]:[.832,.636,.289]);
    if(bat){
      triangle([.101*s,.3,.562],[.241*s,.763,.504],[.317*s,.276,.616],silk);
      triangle([0,0,-.79],[1.4*s,-.292,-1.126],[.543*s,.024,.035],ink,true);
    }else{
      triangle([0,-.04,-.37],[.694*s,-.13,-2.216],[0,-.14,-2.542],mask);
    }
    if(perched){
      diamond(.43*s,-.02,-.35,.201,.411,1.192,blue);
      for(let i=0;i<3;i++)diamond(.42*s,.11-i*.11,-.91,.198,.086,1.1-i*.133,ink);
      diamond(.23*s,-.57,.001,.064,.37,.077,mask);
      diamond(.23*s,-.879,.126,.103,.06,.34,mask);
      continue;
    }
    const f=(x,y,z)=>[s*x,y,z];
    const start=f(.143,0,.367),wrist=f(bat?1.76:2.36,.251,bat?.942:.705);
    if(bat){
      // A fan of four slightly concave membranes.
      const bones=[f(.213,-.013,-.589),f(.921,-.176,-1.21),f(1.84,-.063,-1.066),f(2.627,.041,-.766),f(3.55,.167,-.326)];
      triangle(start,wrist,bones[0],ink,true);
      for(let i=0;i<4;i++){
        const a=bones[i],b=bones[i+1],m=a.map((x,k)=>(x+b[k])*.386+wrist[k]*.228);
        triangle(a,wrist,m,i%2?silk:garnet,true);
        triangle(m,wrist,b,silk,true);
        triangle(a,[a[0]+s*.123,a[1]+.037,a[2]+.074],wrist,ink,true);
      }
      triangle(start,wrist,f(1.911,.295,1.121),ink,true);
      triangle(wrist,bones[4],f(2.76,.38,.659),ink,true);
    }else{
      const back=f(1.863,-.11,-.92),elbow=f(.943,.137,.573);
      triangle(start,elbow,back,blue,true);triangle(elbow,wrist,back,ink,true);
      triangle(start,f(.26,0,-.784),back,ink,true);
      for(let i=0;i<7;i++){
        const u=i/6,c=i%2?mask:ink;
        const a=f(2.253-u*.761,.261-u*.23,.691-1.56*u),
          end=f(4.243-.73*u+.289*sin(PI*u),-.143-u*.19,.288-2.14*u);
        triangle(a,end,[a[0]-.19*s,a[1]-.158,a[2]-.481],c,true);
        triangle(a,end,[end[0]-.213*s,end[1]-.042,end[2]-.144],blue,true);
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [k,v,n] of [['position',xyz,3],['tint',paint,3],['joint',weight,1]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(v),n));
  return g;
}

function birds(game,bat,sites){
  const {THREE:T,scene,light,terrain,garden}=game;
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:light.uniforms,
    vertexShader:`
    uniform float uPass,uTime;
    attribute vec3 tint;attribute float joint;
    varying vec3 shade,point;
    void main(){
      float id=float(gl_InstanceID);
      vec3 p=position;
      if(joint>.0){
        float t=uTime*(${bat?'14.2':'6.2'}+.73*sin(2.57*id))+2.399*id;
        float glide=smoothstep(-.56,.55,sin(uTime*.736+id*4.21));
        float a=max(0.,abs(p.x)-.23),wrist=smoothstep(.91,3.811,a);
        float flap=.085+(.84-glide*${bat?'.31':'.755'})*sin(t-wrist*1.22);
        p.x=sign(p.x)*(.23+a*cos(flap));p.y+=a*sin(flap);
        p.z-=wrist*.41*sin(t-.63);
      }
      shade=tint;point=(instanceMatrix*vec4(p,1.)).xyz;
      gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(point,1.);
    }`,
    fragmentShader:`
      uniform float uDusk;varying vec3 shade,point;
      void main(){
        vec3 n=normalize(cross(dFdx(point),dFdy(point)));
        vec3 col=shade*(.773+.225*n.y)+max(0.,n.x)*mix(vec3(.076,.095,.146),vec3(.162,.013,.076),uDusk);
        gl_FragColor=vec4(col,1.);
      }`
  });
  const groups=bat?[
    [393,103,98,61,206,9,1],[231,269,79,56,135,7,-1],
    [546,336,67,77,112,8,1],[364,479,113,58,65,5,-1]
  ]:[[132,206,102,74,163,4,-1],[613,173,82,119,176,5,1],[328,396,66,76,97,4,1]];
  const flock=new T.InstancedMesh(silhouette(T,bat),mat,32);
  flock.name=bat?'翼手群 · 巡城':'暮鸦 · 巡空';
  flock.frustumCulled=false;flock.count=0;scene.add(flock);
  const rest=bat?null:new T.InstancedMesh(silhouette(T,false,true),mat,12);
  if(rest){rest.name='墓园寒鸦';rest.count=0;rest.frustumCulled=false;scene.add(rest)}
  const M=new T.Matrix4(),R=new T.Matrix4(),S=new T.Vector3();
  const lanes=[];
  for(const [i,[cx,cz,rx,rz,y,count,s]] of groups.entries()){
    for(let j=0;j<count;j++){
      const n=i*22+j*3;
      lanes.push({cx,cz,rx:rx*(.78+.32*toss(n+1)),rz:rz*(.87+.32*toss(n+2)),
        y:y+25*toss(n+3),speed:(bat?.239:.169)*s*(.963+.082*toss(n+4)),
        phi:i*1.98-j*(bat?.233:.18),k:(bat?1.148:1.048)+toss(n+25)*.375});
    }
  }
  let prev=null,next=0;
  const heights=new Float32Array(lanes.length),wanted=heights.slice();
  return (time,dt)=>{
    const dusk=light.uniforms.uDusk.value;
    const scale=bat?fade(.26,.92,dusk):1-.87*fade(.18,.87,dusk);
    flock.visible=scale>.23;
    if(rest&&time>=next){
      rest.count=0;
      for(let i=0;i<sites.plots.length&&rest.count<12;i+=2){
        const [x,y,z,yaw,id]=sites.plots[i],k=.82+.16*toss(i+2);
        const f=y+(id%3?4.274:5.101)+k*.88;
        const tilt=.17*sin(2.847*i+.6*time);
        M.makeRotationY(yaw+.774*sin(.86*time+2.367*i)).multiply(R.makeRotationX(-.463+tilt))
          .scale(S.setScalar(k)).setPosition(x,f,z);
        rest.setMatrixAt(rest.count++,M);
      }
      rest.visible=rest.count>0;rest.instanceMatrix.needsUpdate=true;
    }
    if(!flock.visible)return;
    const shown=garden.beds.sheds.shown,scan=time>=next||shown!==prev;
    prev=shown;
    let j=0;
    for(const l of lanes){
      const a=time*l.speed+l.phi,x=l.cx+l.rx*sin(a),z=l.cz+l.rz*cos(a);
      const yaw=Math.atan2(l.speed*l.rx*cos(a),-l.speed*l.rz*sin(a));
      if(scan){
        let h=l.y;
        for(const q of shown){
          const b=q.form;
          if(Math.abs(q.x-x)>b.w+26||Math.abs(q.z-z)>(b.d||b.w)+25)continue;
          h=max(h,q.baseWorld+b.wall+b.roof+14);
        }
        wanted[j]=h;
      }
      const y=heights[j]=heights[j]?heights[j]+(wanted[j]-heights[j])*(1-Math.exp(-dt*3.65)):wanted[j];
      M.makeRotationY(yaw+.154*cos(j+time)).multiply(R.makeRotationZ(.32*Math.sign(l.speed)+.15*sin(.686*time+j)))
        .scale(S.setScalar(l.k*scale)).setPosition(x,y+sin(.88*time+j)*6.1+sin((bat?4.79:2.309)*time+j)*1.12,z);
      flock.setMatrixAt(j++,M);
    }
    if(scan)next=time+.19;
    flock.count=j;flock.instanceMatrix.needsUpdate=true;
  };
}

// Low fog sits in the ravines and on the upper shelves at different
// elevations. The two channels of a seamless noise tile advect separately.
function cloudTile(T){
  const N=128,pixels=new Uint8Array(N*N*4);
  function f(x,z,n){
    const a=x*n/N,b=z*n/N,i=floor(a),j=floor(b);
    const u=fade(0,1,a-i),v=fade(0,1,b-j);
    const p=(x,y)=>toss((x%n)+29*(y%n)+n*856);
    return (p(i,j)*(1-u)+p(i+1,j)*u)*(1-v)+(p(i,j+1)*(1-u)+p(i+1,j+1)*u)*v;
  }
  for(let z=0,i=0;z<N;z++)for(let x=0;x<N;x++,i+=4){
    pixels[i]=255*(.43*f(x,z,4)+.31*f(x,z,8)+.18*f(x,z,16)+.08*f(x,z,32));
    pixels[i+1]=255*(.48*f(z,x,3)+.34*f(x,z,11)+.18*f(x,z,20));
    pixels[i+3]=255;
  }
  const a=new T.DataTexture(pixels,N,N);
  a.wrapS=a.wrapT=T.RepeatWrapping;a.magFilter=T.LinearFilter;
  a.minFilter=T.LinearMipmapLinearFilter;a.generateMipmaps=true;a.needsUpdate=true;
  return a;
}
const planeVS=`
  uniform float uPass,uTime,uDusk;
  attribute vec3 dims;attribute vec2 corner;
  varying vec2 localPt; varying vec3 fall;
  void main(){
    float type=dims.y,seed=dims.z;
    vec3 anchor=position;
    float t=uTime;
    #ifdef HAZE
      anchor.x+=sin(t*.052+seed)*16.;
      anchor.z+=cos(t*.041+seed)*9.;
      vec2 size=vec2(dims.x,type);
    #else
      if(type>2.5){
        anchor+=vec3(1.7*sin(t*.96+seed*2.6),1.26*sin(t*1.4+seed*1.62),1.8*cos(t*.83+seed));
        if(type>3.5)anchor.y+=5.*fract(t*.28+seed);
      }
      float flicker=1.+.06*sin(t*4.1+seed*41.)+.073*cos(t*8.5+seed*11.);
      vec2 size=vec2(dims.x*flicker);
    #endif
    vec4 p=viewMatrix*vec4(anchor,1.);
    float depth=isOrthographic?800.:-p.z;
    float close=smoothstep(.39,1.39,depth/max(.1,dims.x));
    fall=vec3(type,seed,close);localPt=corner;
    p.xy+=size*corner;
    gl_Position=uPass>.5||depth<.3?vec4(2.,2.,2.,1.):projectionMatrix*p;
  }
`;
function veil(game,mist){
  const {THREE:T,light,scene}=game;
  const shader=new T.ShaderMaterial({
    defines:mist?{HAZE:1}:{},uniforms:mist?{...light.uniforms,silk:{value:cloudTile(T)}}:light.uniforms,
    vertexShader:planeVS,
    transparent:true,depthWrite:false,depthTest:true,side:T.FrontSide,
    blending:mist?T.NormalBlending:T.AdditiveBlending,
    fragmentShader:`
    uniform float uTime,uDusk;
    varying vec2 localPt; varying vec3 fall;
    #ifdef HAZE
    uniform sampler2D silk;
    #endif
    void main(){
      vec2 p=localPt;
      float t=uTime,r2=dot(p,p),seed=fall.y;
      if(r2>1.||fall.z<.01)discard;
    #ifdef HAZE
      vec2 uv=p*vec2(.514,.244)+seed;
      vec2 q=texture2D(silk,uv+vec2(-t*.0081,t*.0014)).xy;
      float f=texture2D(silk,1.79*uv+vec2(-t*.0146,0.)+q*.13).r;
      float puff=smoothstep(.209,.724,q.y*.431+f*.273+q.x*.37);
      float alpha=fall.z*puff*(1.-r2)*(1.-r2);
      vec3 tint=mix(vec3(.749,.765,.84),vec3(.358,.39,.693)+q.x*vec3(.19,.053,.05),uDusk);
      gl_FragColor=vec4(tint,alpha*(.336+.162*uDusk));
    #else
      float k=fall.x,r=sqrt(r2);
      vec3 col=k<.5?vec3(.106,.669,1.):k<1.5?vec3(1.,.417,.079):k<2.5?vec3(1.,.096,.217):vec3(.077,.617,1.);
      float a=(.073+.827*uDusk)*fall.z;
      float band=max(0.,1.-r);
      float light=.57*band*band*band;
      if(k>2.5){
        p.x+=.074*sin(p.y*9.-t*5.1+seed)*max(.0,p.y);
        p.x*=1.+max(.0,1.62*p.y);
        float f=length(p*vec2(6.89,3.51));
        light=.692*band*band+1.6*(1.-smoothstep(.12,1.,f));
        col=mix(col,vec3(.841,1.,1.),1.-smoothstep(.0,.66,f));
        if(k>3.5)light*=1.-fract(.28*t+seed);
      }
      gl_FragColor=vec4(col,light*a);
    #endif
    }`
  });
  const mesh=new T.Mesh(new T.BufferGeometry(),shader);
  mesh.name=mist?'雾谷 · 岩隙流岚':'幽火与铜灯';
  mesh.renderOrder=mist?3:5;
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  return items=>{
    const g=new T.BufferGeometry(),xyz=[],dims=[],corner=[],idx=[];
    let v=0;
    for(const [x,y,z,w,h] of items){
      const seed=toss(v+13)*17.91;
      for(let j=0;j<4;j++){
        xyz.push(x,y,z);dims.push(w,h,seed);
        corner.push(j===0||j===3?-1:1,j<2?-1:1);
      }
      idx.push(v,v+1,v+2,v,v+2,v+3);v+=4;
    }
    for(const [k,data,n] of [['position',xyz,3],['dims',dims,3],['corner',corner,2]])
      g.setAttribute(k,new T.BufferAttribute(new Float32Array(data),n));
    g.setIndex(idx);mesh.geometry.dispose();mesh.geometry=g;mesh.visible=v>0;
  };
}
export function nightAir(game,sites){
  const ravens=birds(game,false,sites),bats=birds(game,true,sites);
  const haze=veil(game,true),fire=veil(game,false);
  const vapour=[
    [197,29,232,125,37],[224,19,317,146,39],[149,6,317,113,27],
    [418,25,306,186,38],[482,24,247,114,45],[548,46,102,103,39],[679,23,262,145,39],
    [312,64,14,114,39],[635,-2,364,186,46],[108,-14,402,164,43],
    [460,-11,516,154,28],[334,-12,521,133,31],[433,-21,576,149,31],
    [80,60,263,64,11],[147,46,314,71,8],[593,71,230,61,8],
    [342,106,123,63,10],[368,31,365,71,7],[391,17,465,70,9]
  ];
  haze(vapour);
  let seen;
  const {terrain}=game;
  return (t,dt)=>{
    if(sites.lights!==seen){
      seen=sites.lights;
      const lights=seen.slice();
      for(const [x,y,z,,i] of sites.plots)lights.push([x+1.89,y+3.411,z+.774,3.18,3]);
      for(const [i,[x,z]] of vortices.entries()){
        if(terrain.edge(x,z)<.61)continue;
        const y=terrain.blocks.surfaceHeight(x,z);
        for(let j=0;j<3;j++){
          const c=x+cos(2.389*j)*4.43,b=z+sin(2.389*j)*4.77;
          const h=y+2.54+j*1.41;
          lights.push([c,h,b,3.174+1.11*toss(i+j),3]);
          for(let k=0;k<3;k++)lights.push([c,h,b,.672,4]);
        }
      }
      fire(lights);
    }
    ravens(t,dt);bats(t,dt);
  };
}
