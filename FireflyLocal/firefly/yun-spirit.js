import {peaks,noise,gardenPools} from './yun-map.js';
import {fieldShader} from './plant-clearance.js';

// Each stroke is instanced in the vertex shader. No particle copies, no
// timer churn and no additional real-time lights for lanterns in the sky.
export function spirits(game){
  const T=game.THREE,material=new T.ShaderMaterial({
    uniforms:{...game.light.uniforms,...game.light.atmosphere},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec3 aSite;attribute vec3 aSeed;
      uniform float uTime,uDusk,uWind,uPass;
      uniform vec4 uSeasons;
      varying vec2 vUv;varying vec3 vInk,vWorld;varying float vKind,vOpacity;
      void main(){
        float seed=aSeed.x;float kind=aSeed.z;
        vec3 p=aSite;vec2 local=position.xy;
        float age=fract(seed+uTime*(.061+.018*cos(seed*83.)));
        float r=.33;vKind=kind;
        vInk=vec3(1.,.66,.33);
        vOpacity=1.;
        if(kind<.5){
          float t=seed*6.28+uTime*.73;
          float f=fract(seed*271.+uTime*(.13+.029*sin(seed*7.)));
          p.x+=3.47*sin(2.1*t)+f*(1.27+uWind*5.8);
          p.z+=4.5*cos(1.92*t);
          p.y+=aSeed.y*(1.-f)+.51*sin(t*6.);
          local.x*=.51+.49*sin(t*4.1);
          local=mat2(cos(t),sin(t),-sin(t),cos(t))*local;
          vOpacity=(1.-smoothstep(.89,1.,f))*smoothstep(0.,.16,f)*(1.-uSeasons.w);
          vInk=mix(vec3(1.,.64,.73),vec3(1.,.878,.82),aSeed.x);
          vInk*=mix(vec3(1.),vec3(.75,.76,1.),uDusk);
          r=.29+.23*seed;
        }else if(kind<1.5){
          float t=uTime*1.11+seed*38.;
          p.x+=3.1*sin(t*.68);p.z+=3.7*cos(.78*t);
          p.y+=2.+aSeed.y*age+1.6*sin(.74*t);
          vOpacity=(.29+.65*uDusk)*(.65+.35*sin(t*3.86))*sin(3.14159*age);
          vInk=mix(vec3(.49,1.49,1.54),vec3(1.46,1.08,.37),step(.71,seed));
          r=(.98+.91*seed)*(1.+.26*sin(t*3.15));
        }else{
          age=fract(seed+uTime*(.024+.009*cos(seed*29.)));
          p+=vec3(23.*sin(uTime*.133+seed*8.3),age*132.,19.*cos(uTime*.076+seed*5.2));
          r=(1.4+seed*1.86);
          vOpacity=uDusk*smoothstep(.0,.15,age)*(1.-smoothstep(.8,1.,age));
          local*=3.32;
        }
        vWorld=p;vUv=position.xy;
        vec4 q=viewMatrix*vec4(p,1.);
        if(!isOrthographic)vOpacity*=smoothstep(2.,8.,-q.z);
        q.xy+=r*local;
        gl_Position=uPass>.5||vOpacity<.013?vec4(2.,2.,2.,1.):projectionMatrix*q;
      }`,
    fragmentShader:fieldShader+`
      varying vec2 vUv;varying vec3 vInk,vWorld;varying float vKind,vOpacity;
      void main(){
        vec2 p=vUv;float d=length(p);
        vec3 rgb=vInk;float a=vOpacity;
        if(vKind<.5){
          if(insideStructure(vWorld))discard;
          float v=length(p*vec2(1.,.69));
          a*=1.-smoothstep(.46,.56,v);
        }else if(vKind<1.5){
          if(insideStructure(vWorld))discard;
          a*=.41*exp(-5.*d*d)+.86*exp(-94.*d*d);
        }else{
          vec2 u=p*3.32;
          float frost=dot(p,p);
          float paper=(1.-smoothstep(.484,.54,abs(u.y)))*
                      (1.-smoothstep(.34,.384,abs(u.x)-.076*u.y));
          float base=1.-smoothstep(.04,.114,abs(u.y+.53));
          vec3 dye=mix(vec3(1.65,.59,.11),vec3(1.99,1.41,.41),exp(-3.9*dot(u,u+.17)));
          rgb=mix(vec3(1.56,.522,.16),dye*(1.-.72*base),paper);
          a*=max(paper,.62*exp(-5.*frost));
        }
        if(a<.016)discard;
        gl_FragColor=vec4(rgb,a);
      }`});
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  const mesh=new T.Mesh(g,material);
  mesh.name='山岚灵光 · 花雨与天灯';mesh.renderOrder=7;mesh.frustumCulled=false;game.scene.add(mesh);
  g.instanceCount=0;
  let old;
  return function update(){
    const bed=game.garden.beds.wood;
    const state=bed.mesh.userData.skeleton||bed.mesh.geometry;
    if(!state||old===state)return;
    old=state;
    const pos=[],seed=[];
    const give=(x,y,z,h,mode)=>{
      pos.push(x,y,z);seed.push(noise(pos.length*.16889),h,mode);
    };
    for(const p of bed.scan((x,z,p)=>p.kind==='blossom')){
      const [x,,z]=p.root,y=game.terrain.height(x,z);
      for(let j=0;j<11;j++){
        const a=j*2.39,r=p.height*(.15+.23*noise(j+p.seed));
        give(x+r*Math.sin(a),y,z+r*Math.cos(a),.81*p.height,0);
      }
    }
    for(const p of peaks){
      for(let j=0;j<54;j++){
        const a=j*2.391+p.phase,r=.21+.65*noise(p.id*183+j);
        const x=p.x+p.w*r*Math.sin(a),z=p.z+p.d*r*Math.cos(a);
        const y=game.terrain.height(x,z);
        if(j%7===0)give(x,y+38+19*noise(j+p.phase),z,0,2);
        give(x,y,z,9.4+9*noise(j+p.phase),1);
      }
    }
    for(const [x,z,r] of gardenPools)for(let i=0;i<25;i++){
      give(x+r*.8*Math.cos(i*2.39),game.terrain.height(x,z),z+r*.8*Math.sin(i*2.39),6.8,1);
    }
    g.dispose();
    g.setAttribute('aSite',new T.InstancedBufferAttribute(new Float32Array(pos),3));
    g.setAttribute('aSeed',new T.InstancedBufferAttribute(new Float32Array(seed),3));
    g.instanceCount=pos.length/3;
  };
}
