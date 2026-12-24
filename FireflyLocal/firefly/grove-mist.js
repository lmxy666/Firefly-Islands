// Transparent spray lives outside of the opaque terrain/shadow pass; every
// ribbon and every mote shares the phase, daylight and freeze of the island.
import {hash} from './grove-arbor.js';
import {capital} from './elf.js';
import {bridgeSpan} from './bridges.js';
import {spillways} from './selene-map.js';
export function livingSprings(T,scene,common,time){
  const uniforms={uT:time,uNight:common.uDusk,uFrost:common.uFreeze};
  const waterfall=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      uniform float uT;attribute vec2 aUv;varying vec2 st;varying float elevation;
      void main(){
        vec3 p=position;
        st=vec2(aUv.x/12.,aUv.y);
        p.x+=sin(position.y*.094+uT*1.7)*st.y*.29;
        elevation=p.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 st;varying float elevation;uniform float uT,uNight,uFrost;
      float random(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
      float field(vec2 p){
        vec2 a=floor(p),d=fract(p);d=d*d*(3.-2.*d);
        return mix(mix(random(a),random(a+vec2(1.,0.)),d.x),mix(random(a+vec2(0.,1.)),random(a+vec2(1.)),d.x),d.y);
      }
      void main(){
        float t=st.y;
        vec2 q=vec2(st.x*8.,t*3.8-uT*2.);
        float jet=field(q+field(q*1.17)*.4)*.71+.29*field(q*2.25);
        float lower=1.-smoothstep(-67.,-7.,elevation);
        float rim=smoothstep(0.,.16+.06*jet,min(st.x,1.-st.x));
        float foam=.42*pow(1.-t,3.)+smoothstep(.63,1.,t)*(1.-lower);
        vec3 aqua=mix(vec3(.23,.68,.74),vec3(.84,1.,.99),clamp(.12+jet*.73+foam,0.,1.));
        aqua*=mix(vec3(1.),vec3(.47,.63,.83),uNight);
        float coverage=(.5+.39*jet+.17*foam)*rim*(1.-smoothstep(.03,.92,lower+(.47-jet)*.5))*smoothstep(.0,.14,t+.08);
        gl_FragColor=vec4(aqua,coverage*(1.-.63*uFrost));
      }`
  }));
  waterfall.name='Moonwater · cascades';waterfall.frustumCulled=false;
  waterfall.material.forceSinglePass=true;waterfall.renderOrder=4;
  const mist=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec3 mote;varying vec2 vUv;varying vec2 vStrength;uniform float uT;
      void main(){
        float seed=mote.x;
        float type=mote.z;
        float k=fract(seed+uT*(type<.5?.42:.095));
        float a=seed*234.27;
        vec3 p=position;
        if(type<.5){
          p.y+=k*5.8;p.z+=k*3.1;
          p.x+=sin(a)*k*4.;
        }else if(type<2.5){
          p.x+=sin(a+uT*.48)*2.4;
          p.y+=sin(a+uT*.31)*3.8;
          p.z+=cos(a+uT*.48)*2.1;
        }
        vUv=uv;vStrength=vec2(type<.5?sin(k*3.14159):.52+.48*sin(uT*1.91+a),type);
        vec4 view=modelViewMatrix*vec4(p,1.);
        if(type>=2.5){
          float nearFade=smoothstep(1.,11.,-view.z);
          vStrength.x=(.945+.055*sin(uT*1.46+a))*nearFade;
          view.z+=min(mote.y*.23,3.);
        }
        view.xy+=uv*mote.y;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 vUv,vStrength;
      uniform float uNight,uFrost;
      void main(){
        float r=dot(vUv,vUv);
        if(r>=1.)discard;
        float strength=vStrength.x;
        float glow=(1.-r)*(1.-r);
        vec3 color;
        float alpha;
        if(vStrength.y<.5){
          color=mix(vec3(.86,.99,1.),vec3(.41,.75,.94),uNight);
          alpha=.18*glow*strength*(1.-.83*uFrost);
        }else if(vStrength.y>=2.5){
          bool cool=vStrength.y>3.5;
          vec3 lamp=cool?vec3(.231,.785,1.):vec3(1.,.539,.115);
          color=mix(lamp,cool?vec3(.862,1.,1.):vec3(1.,.971,.717),exp(-55.*r));
          alpha=glow*(.21+.31*exp(-11.*r)+.7*exp(-86.*r))*strength*(.1+.95*uNight);
        }else{
          color=mix(vec3(1.,.81,.42),vec3(1.,.68,.89),vStrength.y-1.);
          alpha=(glow*.27+exp(-r*88.)*2.26)*strength*(.36+uNight);
        }
        gl_FragColor=vec4(color,min(alpha,1.));
      }`
  }));
  mist.name='Fireflies and mist';mist.frustumCulled=false;mist.renderOrder=5;
  scene.add(waterfall,mist);
  function refresh(terrain,trees){
    const pos=[],uv=[],params=[];
    let id=0;
    function mote(x,y,z,w,type){
      const k=hash(++id);
      for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
        pos.push(x,y,z);uv.push(s,t);params.push(k,w,type);
      }
    }
    const sprays=capital?spillways:[{x:217,z:73,to:105,width:15}];
    for(const c of sprays)if(terrain.water.at(c.x,c.z-3)<1)for(let i=0;i<(capital?136:96);i++){
      const t=hash(i+32),x=c.x+c.width*(hash(i+3)-.5),z=c.to+hash(i+7)*5;
      const h=terrain.water.at(x,z)<0?terrain.water.levelAt(x,z):terrain.height(x,z);
      if(Number.isFinite(h))mote(x,h+t*1.6,z,1.4+t*6.1,0);
    }
    for(const tree of trees){
      const {x,z,height,hero}=tree,h=terrain.height(x,z),n=hero?123:42;
      for(let i=0;i<n;i++){
        const a=i*2.39996,k=hash(i+36);
        const d=height*(.08+.38*hash(i+41))*(.3+.83*k);
        mote(x+d*Math.cos(a),h+height*(.16+.74*k),z+d*Math.sin(a),1.48+3.1*hash(i+6),1+hash(i+14));
      }
    }
    if(capital){
      for(const [x,z,h] of terrain.groveLamps||[])mote(x,h??terrain.height(x,z)+8.9,z,10.4,3);
      for(const [x,z] of terrain.groveFair||[])mote(x,terrain.height(x,z)+6.95,z,8.12,3);
      for(const [x,z,w,y] of terrain.grovePeaks||[])mote(x,y-(x<400?23:8),z,16,4);
      for(const site of terrain.bridges?.records||[]){
        const span=bridgeSpan(site,terrain);
        for(const side of [-1,1])for(const k of site.royal?[.015,.335,.665,.985]:[0,1]){
          const s=span.len*k,h=site.royal?(k<.1||k>.9?13.38:9.38):6.7;
          const [x,y,z]=span.point(s,side*(span.width-.48),span.level(s)+h);
          mote(x,y,z,site.royal?13.4:8.4,site.style==='silk'?4:3);
        }
      }
      for(const [x,z,width] of terrain.grovePlumes||[])for(let j=0;j<49;j++){
        const t=hash(x+j),u=x+(hash(z+3*j)-.5)*width*(1.4+t*.5);
        mote(u,-5-43*t,z+4+19*t+hash(j)*2,2+4*t,0);
      }
      for(const c of spillways)if(terrain.water.at(c.x,c.z-4)<1){
        for(let j=0;j<15;j++){
          const t=hash(j+c.x),x=c.x+(hash(j*3+c.x)-.5)*c.width;
          mote(x,terrain.height(x,c.to)+t*4,c.to+1+hash(j)*6,7.3+hash(6*j)*3.1,1.65);
        }
      }
    }
    const geo=new T.BufferGeometry();
    for(const [key,list,dim] of [['position',pos,3],['uv',uv,2],['mote',params,3]])
      geo.setAttribute(key,new T.BufferAttribute(new Float32Array(list),dim));
    mist.geometry.dispose();mist.geometry=geo;
  }
  return {waterfall,refresh};
}
