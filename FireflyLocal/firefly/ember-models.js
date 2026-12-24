import {handRig} from './ember-hands.js';

// World-space props. The hand rigs use camera-relative transforms; a released
// cigarette keeps its world transform and is integrated independently.
export function emberModels(game,dwarf){
  const {THREE:T,scene,light}=game;
  const root=new T.Group();root.name='First person · lighter';scene.add(root);
  const up=new T.Vector3(0,1,0);
  const hot={value:new T.Vector4()};
  const round=new T.SphereGeometry(1,20,14),box=new T.BoxGeometry(1,1,1);
  const tube=new T.CylinderGeometry(1,1,1,24);
  const materials=new Map();
  function group(parent,x=0,y=0,z=0){
    const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;
  }
  function part(parent,geo,color,x,y,z,w,h,d,finish=0){
    const key=color+'/'+finish;
    if(!materials.has(key))materials.set(key,new T.ShaderMaterial({
      uniforms:{uPass:light.uniforms.uPass,uDusk:light.uniforms.uDusk,
        ink:{value:new T.Color(color)},finish:{value:finish},hot},
      vertexShader:`
        uniform float uPass;
        varying vec3 n,world;
        void main(){
          n=normalize(normalMatrix*normal);
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader:`
        uniform vec3 ink;
        uniform float finish,uDusk;
        uniform vec4 hot;
        varying vec3 n,world;
        void main(){
          vec3 s=normalize(n),l=normalize(vec3(-.42,.88,.46));
          float side=.54+.47*dot(s,l);
          vec3 c=ink*(.43+.73*side)*mix(vec3(1.,.972,.965),vec3(.38,.43,.66),uDusk);
          vec3 v=normalize((viewMatrix*vec4(cameraPosition-world,0.)).xyz);
          float edge=pow(1.-clamp(dot(s,v),0.,1.),3.);
          float shine=pow(max(0.,dot(s,normalize(l+v))),24.);
          c+=vec3(1.,.88,.65)*(.035*edge+finish*(.54*shine+.18*edge));
          vec3 delta=hot.xyz-world;
          c+=hot.w*vec3(1.,.33,.04)*(.28+.72*max(0.,dot(s,normalize(mat3(viewMatrix)*delta))))/(1.+19.*dot(delta,delta));
          if(finish<0.){
            float wrap=smoothstep(-.9,.95,dot(s,l));
            c=ink*mix(vec3(.44,.36,.43),vec3(1.03,.985,.955),wrap)
              *mix(vec3(1.),vec3(.44,.51,.72),uDusk);
            c+=vec3(1.,.68,.43)*(.036*shine+.046*edge);
            c+=hot.w*vec3(1.,.35,.09)*(.3+.7*wrap)/(1.+12.*dot(delta,delta));
          }
          if(finish>1.5)c=ink*1.48;
          gl_FragColor=vec4(c,1.);
        }`
    }));
    const mesh=new T.Mesh(geo,materials.get(key));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
  }
  const skin=dwarf?0xc18057:0xeab294;
  const brass=0xe7a54f,iron=0x3c4150,cloth=dwarf?0x294650:0x376368;
  function sleeve(cuff){
    part(cuff,tube,cloth,0,-.53,0,.237,1.08,.212);
    part(cuff,tube,dwarf?iron:0x51332a,0,.009,0,.248,.243,.22);
    for(const y of [-.082,.104])part(cuff,tube,brass,0,y,0,.252,.028,.225,.62);
    part(cuff,box,brass,0,.012,.222,.087,.087,.018,.7).rotation.z=.785;
  }
  const {hand,pose,grip,lighterHand}=handRig(T,root,group,part,skin,sleeve);
  const lighter=group(root),strikeThumb=lighterHand(lighter);
  const casing=dwarf?0x244e59:0x69422e;
  part(lighter,box,iron,0,-.28,0,.322,.395,.16,.42);
  part(lighter,box,casing,0,-.28,.01,.291,.365,.169,.32);
  for(const y of [-.46,-.096]){
    part(lighter,box,brass,0,y,.005,.33,.032,.19,.86);
  }
  for(const x of [-.152,.152])part(lighter,box,brass,x,-.28,.007,.018,.35,.185,.68);
  part(lighter,box,brass,0,-.23,.096,.128,.128,.025,.72).rotation.z=.785;
  part(lighter,box,cloth,0,-.23,.113,.078,.078,.015,.58).rotation.z=.785;
  part(lighter,box,0xd7c6a1,0,-.018,0,.156,.135,.117,.9);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)
    part(lighter,round,iron,(i-1)*.048,.012-.046*j,.06,.012,.012,.005);
  part(lighter,tube,iron,.115,-.029,0,.046,.131,.046,.7).rotation.x=1.57;
  const lid=group(lighter,-.172,-.07,0);
  part(lid,box,brass,.163,.104,0,.329,.206,.187,.74);
  part(lid,box,casing,.163,.104,.006,.293,.16,.184,.35);
  part(lid,box,iron,.163,.007,0,.305,.012,.157);
  part(lid,tube,0xbd7b32,0,0,0,.032,.207,.032,.67).rotation.x=1.57;
  const fire=group(lighter,0,.044,0);
  part(fire,round,0xff9216,0,.087,0,.054,.102,.054,2);
  part(fire,new T.ConeGeometry(.052,.175,15),0xff8c12,.009,.199,0,.97,1,.97,2).rotation.z=-.116;
  part(fire,round,0xffee9b,0,.073,.024,.041,.075,.039,2);
  function cigarette(){
    const o=group(root);
    function roll(color,r,at,len,finish=0){return part(o,tube,color,0,at,0,r,len,r,finish);}
    roll(0xd79048,.052,.125,.25);
    roll(0xefe4d7,.053,.004,.009);
    roll(0xbda78e,.044,-.001,.002);
    for(let i=0;i<5;i++)roll(0xdba566,.0524,.028+i*.047,.004);
    roll(0xf5dc9a,.053,.235,.023,.35);
    const sheet=roll(0xfff4de,.052,.6,.72),burn=roll(0x472b2e,.054,1,.03);
    const coal=roll(0xff4b08,.055,1,.03,2),ash=roll(0x827b79,.051,1,.052);
    const core=roll(0xffb52d,.04,1,.03,2);
    o.visible=false;
    function shape(remaining,lit,pull=0){
      const length=.74*remaining+.024,end=.25+length;
      sheet.position.y=.25+length/2;sheet.scale.y=length;
      burn.visible=coal.visible=ash.visible=core.visible=lit;
      burn.position.y=end;coal.position.y=end+.026;
      coal.scale.y=.03+.028*pull;
      ash.position.y=end+.064;core.position.y=end+.078;
      core.scale.y=.021+.032*pull;
      return end+(lit?.09:0);
    }
    return {o,shape,tip:new T.Vector3()};
  }
  function aim(o,direction){o.quaternion.setFromUnitVectors(up,direction.normalize());}
  hand.visible=lighter.visible=false;
  return {root,hot,hand,pose,grip,lighter,lid,strikeThumb,fire,cigarette,aim};
}

// Billboards in one dynamic batch. Smoke left behind by a turn or flick stays
// in the world, with a narrow initial strand and a broader exhaled plume.
export function smokeTrail(game,root){
  const {THREE:T,light}=game,n=360;
  const geo=new T.BufferGeometry();
  const coords=new T.BufferAttribute(new Float32Array(n*18),3);
  const style=new T.BufferAttribute(new Float32Array(n*24),4);
  geo.setAttribute('position',coords);geo.setAttribute('vapor',style);
  const material=new T.ShaderMaterial({
    uniforms:{uPass:light.uniforms.uPass,uDusk:light.uniforms.uDusk},
    depthWrite:false,transparent:true,
    vertexShader:`
      attribute vec4 vapor;varying vec2 uvSmoke;varying float opacity;
      uniform float uPass;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        uvSmoke=vapor.xy;opacity=vapor.w*smoothstep(.22,.47,-p.z);
        p.xy+=vapor.xy*vapor.z;
        gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 uvSmoke;varying float opacity;uniform float uDusk;
      void main(){
        float v=max(0.,1.-dot(uvSmoke,uvSmoke));
        gl_FragColor=vec4(mix(vec3(.94,.944,.96),vec3(.46,.51,.65),uDusk),v*v*opacity);
      }`
  });
  const smoke=new T.Mesh(geo,material);smoke.frustumCulled=false;smoke.renderOrder=8;
  smoke.name='Smoke · drift';root.add(smoke);
  const pool=Array.from({length:n},()=>({p:new T.Vector3(),v:new T.Vector3(),age:5}));
  let cursor=0;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
  function emit(p,velocity,thick=false,trail=false){
    const item=pool[cursor++%n];
    item.p.copy(p);item.v.copy(velocity);
    item.age=0;item.thick=thick;item.trail=trail;
  }
  function update(dt,t){
    let i=0;
    for(const a of pool){
      const life=a.thick?2.1:a.trail?.8:1.72;
      a.age+=dt;if(a.age>=life)continue;
      const k=a.age/life;
      a.v.multiplyScalar(Math.exp(-dt*1.38));
      a.p.addScaledVector(a.v,dt);
      a.p.y+=dt*(a.thick?.42:.75);
      a.p.x+=dt*(.36*Math.sin(7*k+t*3)+.27*Number(game.state.wind));
      a.p.z+=dt*(.21*Math.cos(k*9-t*2)-.12);
      const size=a.thick?.19+k*.84:a.trail?.066+.16*k:.054+.214*k;
      const opacity=(a.thick?.22:a.trail?.44:.54)*(1-k)**1.8;
      for(const [x,y] of corners){
        coords.setXYZ(i,a.p.x,a.p.y,a.p.z);
        style.setXYZW(i++,x,y,size,opacity);
      }
    }
    coords.needsUpdate=style.needsUpdate=true;geo.setDrawRange(0,i);smoke.visible=i>0;
    return i;
  }
  return {emit,update,clear(){for(const a of pool)a.age=5;smoke.visible=false;}};
}
