// Long jian, a shallow diamond section, gilt fuller, pierced crossguard and
// tassel. The vapour is a short world-space history of each real sword.
import {joinery,quadPaint,gold,red,lapis,jade} from './yun-timber.js';
const {cos,sin,min}=Math,glow=[.46,1,1],silver=[.918,.971,1],steel=[.42,.74,.87];
function blade(T){
  const faces=[],ink=quadPaint(faces),{rod,box}=joinery(ink);
  const rings=[[-3.8,.92,.17],[-2.82,1.04,.22],[3.35,.782,.19],[5.38,.625,.151],[7.61,.003,.002]];
  for(let i=1;i<rings.length;i++){
    const [a,w,h]=rings[i-1],[b,m,r]=rings[i];
    for(const u of [-1,1])for(const v of [-1,1]){
      ink([[0,v*h,a],[u*w,0,a],[u*m,0,b],[0,v*r,b]],u===v?silver:steel);
      ink([[0,v*(h+.019),a],[.11*u*w,v*h*.925,a],[.11*u*m,v*r*.925,b],[0,v*(r+.019),b]],glow);
    }
  }
  for(let i=0;i<4;i++){
    const z=1.52+i*.93;
    for(const u of [-1,1])rod([[0,.23,z+.65],[.33*u,.176,z],[.08*u,.241,z+.17]],.052,i%2?jade:gold);
  }
  box(0,-.21,-3.53,2.01,.39,.88,lapis);
  for(const s of [-1,1]){
    rod([[0,0,-3.61,.269],[s*1.13,0,-3.94,.33],[s*1.82,.19,-3.44,.285],[s*2.12,.25,-2.88,.043]],.312,gold);
    rod([[s*.84,.17,-3.83],[s*1.38,.26,-3.63],[s*1.86,.31,-3.21]],.116,glow);
  }
  rod([[0,0,-3.87],[0,0,-6.37]],.249,lapis);
  for(let i=0;i<6;i++)box(0,-.217,-4.03-i*.45,.47,.43,.093,gold);
  rod([[0,.01,-6.28,.19],[0,.01,-6.76,.432],[0,.01,-7.13,.15]],.218,gold);
  for(let i=-1;i<=1;i++)rod([[0,0,-7.03,.111],[i*.085,-.33,-8.35,.16],[i*.36,-.37,-10.31+i*.6,.016]],.092,i?red:gold);
  const g=new T.BufferGeometry(),p=[],c=[],n=[],ix=[];
  for(const f of faces){
    const j=p.length/3;
    for(const point of f.points){p.push(...point);c.push(...f.facade);n.push(...f.normal)}
    ix.push(j,j+1,j+2,j,j+2,j+3);
  }
  for(const [id,v] of [['position',p],['aDye',c],['normal',n]])g.setAttribute(id,new T.Float32BufferAttribute(v,3));
  g.setIndex(ix);return g;
}
export function blades(game){
  const {THREE:T,light,tools:{villagers:v}}=game;
  const maxN=8,steps=24,trail=new T.BufferGeometry(),count=steps*6*maxN;
  const p=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(count*2),2);
  const indices=[];
  trail.setAttribute('position',p);trail.setAttribute('uv',uv);
  for(let j=0;j<maxN*3;j++)for(let k=0;k<steps;k++){
    const i=(steps*j+k)*2;
    uv.setXY(i,-1,k/(steps-1));uv.setXY(i+1,1,k/(steps-1));
    if(k)indices.push(i-2,i-1,i,i-1,i+1,i);
  }
  trail.setIndex(indices);
  const steelMat=new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:`
    uniform float uTime,uPass;attribute vec3 aDye;varying vec3 vDye;
    void main(){
      vec3 local=position;
      float ribbon=max(0.,-7.-local.z);
      local.y+=.17*ribbon*sin(6.4*uTime+local.z);local.x+=.27*ribbon*cos(uTime*4.+local.z);
      vDye=aDye*(.88+.16*abs(normal.y));
      gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*instanceMatrix*vec4(local,1.);
    }`,fragmentShader:`
    uniform float uDusk;varying vec3 vDye;void main(){
      gl_FragColor=vec4(vDye*(1.-uDusk*.245)+vec3(.039,.216,.28)*smoothstep(.71,1.,vDye.b),1.);
    }`});
  const model=new T.InstancedMesh(blade(T),steelMat,maxN);
  const silk=new T.Mesh(trail,new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true,
    vertexShader:`
    uniform float uPass;varying vec2 vUV;
    void main(){vUV=uv;gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    uniform float uTime;varying vec2 vUV;
    void main(){
      float r=1.-abs(vUV.x+.16*sin(27.*vUV.y-uTime*4.21)*vUV.y);
      float alpha=pow(max(0.,r),1.65)*pow(max(0.,1.-vUV.y),1.44);
      gl_FragColor=vec4(mix(vec3(.12,.81,.94),vec3(.96,1.,1.),alpha*alpha),alpha*.87);
    }`}));
  model.name='流光剑';silk.name='御剑灵迹';
  model.frustumCulled=silk.frustumCulled=false;model.count=0;silk.visible=false;silk.renderOrder=5;
  // The first sword flight uses the translucent trail as well as the blade.
  silk.userData.warmResidentPass=true;
  game.scene.add(model,silk);
  const mat=new T.Matrix4(),rot=new T.Matrix4(),rotor=new T.Vector3(),pilots=[];
  return function update(t,dt){
    pilots.length=0;
    for(const person of v.residents)if(person.swordFlight&&!person.hidden)pilots.push(person);
    const visitor=v.walk?.person;
    if(visitor?.swordFlight&&!pilots.includes(visitor))pilots.push(visitor);
    model.count=min(maxN,pilots.length);
    model.visible=silk.visible=!!model.count;
    if(!model.count)return;
    let m=0;
    for(let k=0;k<model.count;k++){
      const q=pilots[k],f=q.swordFlight,r=f.glow??1;
      mat.makeRotationY(q.angle).multiply(rot.makeRotationZ(f.bank||0));
      mat.scale(rotor.set(r,r,r)).setPosition(q.x,q.y-.18,q.z);
      model.setMatrixAt(k,mat);
      const log=f.trail??=[],a=cos(q.angle),b=-sin(q.angle);
      const point={x:q.x+b*5,y:q.y-.27,z:q.z-a*5,a,b};
      if(!log.length||t-log[0].t>.042){log.unshift({...point,t});if(log.length>steps)log.pop()}
      for(let j=-1;j<=1;j++)for(let l=0;l<steps;l++){
        const {x,y,z,a,b}=l?log[min(l-1,log.length-1)]:point,u=l/(steps-1),h=j?.526:1.56;
        for(const s of [-1,1]){
          const d=(s*h*(1-.64*u)+j*(1.55+sin(t*1.92+l*.54)*u*.81))*r;
          p.setXYZ(m++,x+a*d,y+(j?.5*j:0)*u+.31*u*sin(l*.6+t*4.82)+s*.21*r,z+b*d);
        }
      }
    }
    trail.setDrawRange(0,model.count*3*(steps-1)*6);
    model.instanceMatrix.needsUpdate=true;p.needsUpdate=true;
  };
}
