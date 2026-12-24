import * as T from './three.js';
export const {sin,cos,PI,abs,max,min,hypot}=Math,TAU=2*PI;
export const clamp=(x,a=0,b=1)=>max(a,min(x,b));
export function sm(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const channel=z=>13.46+sm(1,5,z)*(-.66+1.32*sin(z*.49-1));
export function radius(x,z){
  let a=Math.atan2(z/22,x/31);
  const shelf=.18*sm(.78,.33,abs(sin(a)))+.07*sm(.76,.26,abs(sin(a-.47)));
  return hypot(x/31,z/22)/(1+shelf+.037*sin(7*a+.8)+.021*cos(13*a)+.014*sin(21*a));
}
export const span=z=>1.18+.22*cos(z*.87)+.54*sm(13,18,z);
export const lava=(x,z)=>z>-.95&&abs(x-channel(z))<span(z);
export const bridge=(x,z)=>abs(z-9.25)<1.48&&abs(x-12.5)<5.1;
export function height(x,z){
  let shoulder=sm(3.5,5.76,abs(x));
  let hill=6*sm(3-4.6*shoulder,-7+1.9*shoulder,z)*(1-sm(11,18,abs(x))),side=2.7*sm(-4.92,-10,z)*sm(13,20,abs(x));
  hill*=1-sm(5,8,x)*sm(-5.4,-3.94,z);
  let r=radius(x,z),undulate=sin(x*1.03+z*.4)*.12+cos(z*1.6)*.065+sin(z*.53-x*.62)*.19;
  return hill+side+undulate*sm(3,9,abs(x))*(.31+sm(.8,.98,r))-
    .87*sm(.9,1,r)-2.28*sm(-1.75,-.36,z)*sm(span(z)+.43,span(z)-.21,abs(x-channel(z)));
}
export function floor(x,z){
  if(bridge(x,z))return .24+.42*(1-((x-12.5)/5.1)**2);
  if(z<3.56&&z>-4.1&&x>9.36&&x<17.94)return .16;
  if(z<-9&&z>-14&&abs(x)<5.2)return .155+6;
  let y=height(x,z);
  if(abs(x)<3.37&&z<3.25&&z>-7.6)return .14+6*sm(3,-7,z);
  return y;
}
export function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const C=new T.Color();
export function triangles(){
  let v=[],c=[];
  return {
    tri(a,b,d,col,f=1){
      v.push(...a,...b,...d);C.set(col).multiplyScalar(f);
      for(let i=0;i<3;i++)c.push(C.r,C.g,C.b);
    },
    geo(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setAttribute('color',new T.Float32BufferAttribute(c,3));
      g.computeVertexNormals();return g;
    }
  }
}
// A low-frequency wash across the rock, with pits at walking distance.
export function weather(material){
  material.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 worldStone;\n'+sh.vertexShader.replace('#include <project_vertex>',`
      vec4 placed=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        placed=instanceMatrix*placed;
      #endif
      worldStone=(modelMatrix*placed).xyz;
      #include <project_vertex>`);
    sh.fragmentShader=`varying vec3 worldStone;
    float grain(vec3 q){
      q=fract(q*.1031); q+=dot(q,q.zyx+33.33);return fract((q.x+q.y)*q.z);
    }
    float veins(vec3 p){
      vec3 q=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      vec3 u=vec3(1,0,0),v=u.yxz,w=u.yzx;
      return mix(mix(mix(grain(q),grain(q+u),f.x),mix(grain(q+v),grain(q+u+v),f.x),f.y),
      mix(mix(grain(q+w),grain(q+u+w),f.x),mix(grain(q+v+w),grain(q+u+v+w),f.x),f.y),f.z);
    }\n`+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float grainFade=1.-smoothstep(.03,.18,length(fwidth(worldStone)));
      float n=veins(worldStone*vec3(1.6,3.6,1.6));
      float p=veins(worldStone*13.+n*1.6);
      float chips=veins(worldStone*59.);
      diffuseColor.rgb*=.86+.28*n+grainFade*((p-.5)*.27+(chips-.5)*.21);
      diffuseColor.rgb+=vec3(.027,.017,.009)*smoothstep(.6,.86,n);
    `);
  };
  return material;
}
export function landscape(scene){
  const rng=random(9486);
  let ground=triangles(),stone=triangles();
  function add(t,m){
    const mesh=new T.Mesh(t.geo(),m);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh;
  }
  const material=weather(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83}));
  // A uniform surface grid leaves a precise, continuous river bed.
  let step=.36;
  for(let i=-115;i<115;i++)for(let j=-69;j<69;j++){
    let x=i*step,z=j*step,r=radius(x,z);
    if(r>1.01)continue;
    let point=(a,b)=>[a,height(a,b),b],a=point(x,z),b=point(x,z+step),c=point(x+step,z+step),d=point(x+step,z);
    ground.tri(a,b,c,0xffffff);ground.tri(a,c,d,0xffffff);
  }
  const surface=add(ground,material);surface.castShadow=false;
  const {position,color}=surface.geometry.attributes;
  const snow=new T.Color(0xe1eef5),mud=new T.Color(0x9d928c),ash=new T.Color(0x544452);
  for(let i=0;i<position.count;i++){
    let x=position.getX(i),z=position.getZ(i);
    let melt=sin(x*1.1)+sin(z*.94-x*.8)+.52*sin(x*2.7-z*1.64);
    C.copy(snow).lerp(mud,sm(.2,-1.8,melt)*sm(-1,4,z)).lerp(ash,sm(span(z)+2.55,span(z)+.2,abs(x-channel(z)))*sm(-1,1,z));
    C.multiplyScalar(.94+.06*sin(21*x+18*z)).toArray(color.array,i*3);
  }
  // Recompute ground contact shadows only when a building changes.
  const albedo=color.array.slice();
  function shadeGround(sites){
    color.array.set(albedo);
    const grid=new Map();
    for(const p of sites){
      let w=p.shadow;
      for(let i=Math.floor((p.x-w)/5);i<=Math.floor((p.x+w)/5);i++)
      for(let j=Math.floor((p.z-w)/5);j<=Math.floor((p.z+w)/5);j++){
        let key=100*i+j;
        if(!grid.has(key))grid.set(key,[]);
        grid.get(key).push(p);
      }
    }
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),z=position.getZ(i),group=grid.get(Math.floor(x/5)*100+Math.floor(z/5));
      if(!group)continue;
      let shade=1;
      for(let {x:u,z:v,shadow:w} of group){
        const k=((x-u)**2+(z-v)**2)/(w*w);
        if(k<1)shade*=.41+.59*sm(.04,1,k);
      }
      for(let k=0;k<3;k++)color.array[i*3+k]*=max(.27,shade);
    }
    color.needsUpdate=true;
  }
  // Irregular rings form the exposed basalt strata of the floating island.
  const shore=(a,r,y)=>{
    let x=31*cos(a),z=22*sin(a),k=r/radius(x,z);
    return [x*k,y,z*k];
  };
  function wall(a){
    const p=shore(a,1,0),x=p[0],z=p[2],q=.88+.1*sin(a*17),y=height(x,z);
    return [shore(a,.963,height(.963*x,.963*z)-.14),shore(a,1.018,min(y-.22,-.6)),shore(a,1.006,-2.8+rng()*.46),
      shore(a,q+.108,-4.7-rng()),shore(a,q,-7.6-rng()*1.3),shore(a,.71,-9.7-rng()),[0,-11.9,0]];
  }
  let first=wall(0),prev=first;
  for(let i=1;i<=192;i++){
    let next=i===192?first:wall(i*TAU/192);
    for(let k=0;k<6;k++){
      const col=[0xb7c3cd,0x635c63,0x434555,0x354053,0x303546,0x25303d][k];
      stone.tri(prev[k],next[k],next[k+1],col,.78+rng()*.25);
      stone.tri(prev[k],next[k+1],prev[k+1],col,.83+rng()*.22);
    }
    prev=next;
  }
  function cliff(x,y,z,w,d,h,snow,lean=0){
    const N=7,theta=rng(),rings=[],top=.16+rng()*.44;
    const rays=Array.from({length:N},(_,i)=>[i*TAU/N+theta+(rng()-.5)*.31,.8+rng()*.38]);
    for(let [t,k] of [[0,.81],[.47,1],[.76,.69],[.91,top],[1,top*.39]]){
      const ring=rays.map(([a,u])=>[x+lean*t+k*u*w*cos(a),y+h*(t+(rng()-.5)*(t==1?.036:.13)),z+d*k*u*sin(a)]);
      if(rings.length){
        const old=rings.at(-1);
        for(let i=0;i<N;i++){
          let j=(i+1)%N;
          const color=t==1&&snow?0xe9f5ff:t==.91&&snow?0xa2b9c8:t<.5?0x313849:0x556075;
          stone.tri(old[i],ring[i],old[j],color,.74+rng()*.42);
          stone.tri(old[j],ring[i],ring[j],t==.91&&snow&&rng()<.42?0xe1f3ff:color,.7+rng()*.44);
        }
      }
      rings.push(ring);
    }
    for(let i=0;i<N;i++)stone.tri(rings[4][i],[x+lean,y+h,z],rings[4][(i+1)%N],snow?0xeafbff:0x5a6273);
  }
  for(let i=0;i<144;i++){
    const p=shore(i*TAU/144,1,0),[x,,z]=p;
    if(z>0&&abs(x-channel(z))<3)continue;
    const y=-6-rng()*3;
    cliff(x,y,z,.86+rng()*1.64,1+rng()*1.5, -y-1+rng()*1.35, rng()<.39);
  }
  const peaks=[];
  function peak(x,z,w,h,lean){
    peaks.push({x,z,r:w*.72});
    cliff(x,-1,z,w,w*.75,h,true,lean);
    for(let i=0;i<9;i++){
      const a=i*TAU/9,u=x+w*.74*cos(a),v=z+w*.56*sin(a);
      cliff(u,-.5,v,w*(.26+rng()*.36),w*.35,h*(.4+rng()*.43),true,lean*.72);
    }
  }
  for(let p of [[-18,-11,5,13,2],[-12,-15,5,18,-1],[-7,-16,5.3,20,2],[1,-19.5,6.5,23,1.6],[8,-15,5.3,18,2],[16,-12,5,16,-1],[22,-8,4.6,11,-1],[-25,-7.35,3.6,9,1],[24,-3.6,3.55,8,0]])peak(...p);
  // Split basalt pillars and an overhanging roof frame the mouth of the furnace.
  for(let i=0;i<7;i++){
    let x=8.8+i*1.69;
    cliff(x,0,-6.4,2.7,2.12,7+rng()*3,true,-1.1);
    cliff(x,5.4,-3.7,2.7,3.05,3.4+rng()*2,true,-1.1);
    cliff(x,5.72,-.55,2.38,2.7,2.65+rng()*1.9,true,-.6);
  }
  for(let x of [8.1,19.4])cliff(x,0,1.05,1.56,2.36,7.2,true);
  const rock=add(stone,material);
  // Keep the back of the treasury clear of the mountain's radial spurs.
  const vertices=rock.geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),z=vertices.getZ(i);
    if(abs(x)<7.25&&z<-8.5&&vertices.getY(i)>-1.5)
      vertices.setZ(i,min(z,-14.42));
  }
  rock.geometry.computeVertexNormals();
  return {surface,rock,peaks,shadeGround};
}

