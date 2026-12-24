import * as T from './three.js';
import {random,sin,cos,channel,span,PI,TAU,height,floor,sm} from './land.js';
import {route} from './city.js';
function sky(night){
 const canvas=document.createElement('canvas'),w=canvas.width=2048,h=canvas.height=1280,c=canvas.getContext('2d'),r=random(147);
 const g=c.createLinearGradient(0,0,0,h);
 const colors=night?['#0d142d','#1b3052','#544863','#172a44']:['#7197bc','#b2ccdd','#f7d7af','#89a9bf'];
 [0,.36,.67,1].forEach((k,i)=>g.addColorStop(k,colors[i]));
 c.fillStyle=g;c.fillRect(0,0,w,h);
 let sun=c.createRadialGradient(375,270,20,375,270,755);
 sun.addColorStop(0,night?'#acc8ff33':'#ffeecba6');sun.addColorStop(1,'#ffdbae00');c.fillStyle=sun;c.fillRect(0,0,w,h);
 if(night)for(let i=0;i<340;i++){c.fillStyle='#fff7d6';c.fillRect(w*r(),r()*690,1+r()*2,2)}
 for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(0,h);
   let drift=0;
   for(let x=0;x<=w+4;x+=4){
     drift=.88*drift+(r()-.5)*21;
     let y=500+j*172+drift+83*cos(x*.009+2*j)+83*sin(.017*x+j*.8)+26*sin(.037*x);
     c.lineTo(x,y);
   }
   c.lineTo(w,h);c.closePath();
   let band=c.createLinearGradient(0,380+j*154,0,760+j*154);
   band.addColorStop(0,night?'#111e37aa':'#58769968');band.addColorStop(1,night?'#1c324c16':'#adc9de25');c.fillStyle=band;c.fill();
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function air(scene){
 const skies=[sky(false),sky(true)],sun=new T.DirectionalLight(0xffdfa7,3.1),fill=new T.HemisphereLight(0xcfe9ff,0xb8807a,1.42);
 const rim=new T.DirectionalLight(0x91caff,.94);rim.position.set(5,11,-18);
 sun.position.set(-29,43,23);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-36,right:36,bottom:-34,top:34,near:1,far:115});
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.044;sun.shadow.bias=-.00013;sun.shadow.radius=2;
 scene.add(fill,sun,rim);
 const fire=new T.PointLight(0xff610e,72,13,1.55),spill=new T.PointLight(0xff580f,38,10,1.48);
 fire.position.set(13,3.9,3.46);spill.position.set(13.2,1.5,14.7);
 const core=new T.PointLight(0xff7827,51,8,1.6),shrine=new T.PointLight(0x49e6ff,16,7,1.5);
 core.position.set(13.5,2.2,.36);shrine.position.set(0,9.43,-11.41);
 scene.add(fire,spill,core,shrine);
 let pts=[],indices=[],uv=[],row=0;
 function slice(x,y,z,w,u){
   pts.push(x-w,y,z,x+w,y,z);uv.push(0,u,1,u);
   let i=row++*2;
   if(i)indices.push(i-2,i,i-1,i,i+1,i-1);
 }
 for(let i=0;i<=88;i++){
   let z=-1.33+i*.25;slice(channel(z),-.41+sin(z)*.043,z,span(z)+.31,z);
 }
 for(let i=0;i<40;i++){
   let f=i/39;slice(channel(20.67)+sin(f*6)*.12,-.41-f*12,20.67+Math.sqrt(f)*2.32,2.18-1.95*f,20.67+12*f);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const river=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{age:{value:0}},
 vertexShader:`varying vec2 u;
 void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float age;varying vec2 u;
 float h(vec2 p){vec3 w=fract(p.xyx*.1031);w+=dot(w,w.yzx+33.33);return fract((w.x+w.y)*w.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
 void main(){
 float speed=age*.87;
 vec2 q=vec2(u.x*5.,u.y*.78-speed);
 float v=noise(q+vec2(noise(q*2.),age*.21))+.26*noise(q*4.)+.124*noise(q*9.);
 float edge=abs(u.x*2.-1.);
 vec3 c=mix(vec3(.18,.018,.014),vec3(1.,.094,.006),smoothstep(.24,.54,v));
 c=mix(c,vec3(1.,.71,.14),smoothstep(.46,1.03,v+.18*edge));
 c=mix(c,vec3(.28,.035,.008),smoothstep(.95,1.,edge));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));
 scene.add(river);
 const r=random(481);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 let ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#ffffffff');g.addColorStop(.45,'#ffffff76');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const soft=new T.CanvasTexture(canvas),glows=new T.Group();scene.add(glows);
 const glowMat=new T.SpriteMaterial({color:0xff811e,map:soft,blending:T.AdditiveBlending,opacity:.45,transparent:true,depthWrite:false});
 const smokeMat=new T.SpriteMaterial({color:0xb1b9c7,map:soft,opacity:.21,transparent:true,depthWrite:false});
 const emberMat=new T.SpriteMaterial({color:0xff9f28,map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const smoke=[],sparks=[];
 const windowMat=new T.SpriteMaterial({color:0xff952c,map:soft,blending:T.AdditiveBlending,opacity:.16,transparent:true,depthWrite:false});
 const lightPool=new T.MeshBasicMaterial({map:soft,color:0xff8c32,opacity:.16,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const plane=new T.PlaneGeometry();
 function haze(x,y,z,w,h){
   const sprite=new T.Sprite(windowMat);sprite.scale.set(w,h,1);sprite.position.set(x,y,z);glows.add(sprite);
 }
 function pool(pt,size){
   const o=new T.Mesh(plane,lightPool);o.rotation.x=-Math.PI/2;
   o.scale.set(size,size,1);o.position.copy(pt);glows.add(o);
 }
 const snow=new Float32Array(390*3);
 for(let i=0;i<snow.length;i+=3){snow[i]=r()*80-40;snow[i+1]=r()*40-10;snow[i+2]=r()*59-28}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(snow,3));
 const flakes=new T.Points(sg,new T.PointsMaterial({color:0xfffaff,map:soft,size:.166,opacity:.88,transparent:true,depthWrite:false}));
 scene.add(flakes);
 function rebuild(sites){
   glows.clear();smoke.length=sparks.length=0;
   for(let p of sites){
     const forge=p.type==='Foundry',lamp=p.type==='Beacon',house=['Lodge','Tavern'].includes(p.type);
     if(!forge&&!lamp&&!house)continue;
     const point=(u,h,v)=>new T.Vector3(p.x+(u*cos(p.a)+v*sin(p.a))*p.s,height(p.x,p.z)+h*p.s,p.z+(v*cos(p.a)-u*sin(p.a))*p.s);
     if(lamp)pool(point(0,.22,0),4.75*p.s);
     if(house){
       const tav=p.type==='Tavern',w=tav?5.24:4.1,d=tav?4.24:3.65;
       for(let a of [-1,1]){
         const q=point(a*w*.311,tav?1.86:1.54,d*.5+.23);
         haze(q.x,q.y,q.z,2.38*p.s,2.65*p.s);
         pool(point(a*w*.311,.22,d*.5+.31),3.4*p.s);
       }
     }
     if(!house){
       let glow=new T.Sprite(glowMat);glow.position.copy(point(0,forge?7:2,0));glow.scale.setScalar((forge?5:2.1)*p.s);glows.add(glow);
     }
     if(lamp)continue;
     const tav=p.type==='Tavern',src=forge?point(0,6.9,0):point(tav?-1.52:-1.19,tav?6:4.96,tav?-.8:-.69);
     for(let i=0;i<(forge?11:6);i++){
       const o=new T.Sprite(smokeMat);glows.add(o);smoke.push({o,src,offset:r(),size:forge?1.4:.73});
     }
     if(forge)for(let i=0;i<27;i++){
       const o=new T.Sprite(emberMat);glows.add(o);sparks.push({o,src,offset:r()});
     }
   }
 }
 function lighting(night){
   scene.background=skies[+night];sun.intensity=night?.59:2.75;sun.color.set(night?0x95b9ff:0xffe1b3);fill.intensity=night?.56:1.54;
   fill.color.set(night?0x709ce1:0xd4ecff);rim.intensity=night?.54:.82;glowMat.opacity=night?.85:.46;
 }
 function setLight(night){
   lighting(night);
   windowMat.opacity=night?.52:.125;lightPool.opacity=night?.72:.1;
 }
 function fit(){
   const aspect=innerWidth/innerHeight/1.6;
   for(let sky of skies){
     sky.repeat.set(Math.min(1,aspect),Math.min(1,1/aspect));
     sky.offset.set(.5-.5*sky.repeat.x,.5-.5*sky.repeat.y);
   }
 }
 fit();window.addEventListener('resize',fit);
 setLight(false);
 return {rebuild,lighting:setLight,animate(t,dt){
   river.material.uniforms.age.value=t;
   fire.intensity=73+6*sin(t*3)+5*sin(t*6.7);
   for(let {o,src,offset,size} of smoke){
     const u=(t*.2+offset)%1;
     o.position.copy(src);o.position.x+=u*u*2.57+u*sin(t+offset*10)*.5;o.position.y+=u*4.6;
     o.scale.setScalar(size*(.6+u*3.3)*(1-sm(.68,1,u)));
   }
   for(let {o,src,offset} of sparks){
     const u=(t*.41+offset)%1;
     o.position.copy(src);o.position.x+=sin(offset*138+t)*.94+u;o.position.z+=cos(offset*42);
     o.position.y+=u*3.8;o.scale.setScalar(.22*(1-u));
   }
   for(let i=0;i<snow.length;i+=3){
     snow[i+1]-=dt*(.82+(i%7)*.112);snow[i]+=.26*dt*sin(i+t);
     const x=snow[i],z=snow[i+2];
     const roof=Math.abs(x)<5.9&&z<-7.7&&z>-15?13:x>7&&x<20&&z<3.1&&z>-6?7:-10;
     if(snow[i+1]<roof)snow[i+1]=30;
   }
   sg.attributes.position.needsUpdate=true;
 }};
}
