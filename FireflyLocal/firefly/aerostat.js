import {elf} from './elf.js';
import {starPort,windSailer} from './elf-life-air.js';
// Each structure is one coloured triangle batch. Only the propeller vertices
// turn on their own axis. The balloon, rigging and hull share one transform.
export function airFleet(T,light,dwarf){
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{...light.uniforms,propAngle:{value:0}},
    vertexShader:`
      attribute vec3 pigment;
      attribute float glow;
      varying vec3 ink,world;
      varying float lit;
      uniform float propAngle;
      void main(){
        vec3 p=position;
        if(glow< -2.5){
          float t=clamp((abs(p.z)-2.)/16.,0.,1.);
          p.y+=2.8*t*t*sin(propAngle*.28+t*1.5+p.x*.085);
        }else if(glow< -1.5){
          float a=atan(modelMatrix[0].z,modelMatrix[0].x)+1.570796;
          p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*(p.xz-vec2(5.2,0.))+vec2(5.2,0.);
        }else if(glow<0.){
          float a=propAngle;
          p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*(p.yz-vec2(3.8,0.))+vec2(3.8,0.);
        }
        ink=pigment;lit=glow< -3.5?.49:max(0.,glow);
        vec4 v=modelMatrix*vec4(p,1.);
        world=v.xyz;
        gl_Position=projectionMatrix*viewMatrix*v;
      }`,
    fragmentShader:`
      varying vec3 ink,world;
      varying float lit;
      uniform vec3 uSunDir;
      uniform float uDusk,uSun,uPass;
      void main(){
        if(uPass>.5){gl_FragColor=vec4(1.);return;}
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        vec3 v=normalize(cameraPosition-world);
        float sun=max(0.,dot(n,uSunDir))*uSun;
        float glint=pow(max(dot(normalize(v+uSunDir),n),0.),22.)*uSun;
        vec3 ambient=mix(vec3(.69,.70,.78),vec3(.19,.24,.42),uDusk)*(.89+.21*n.y);
        vec3 c=ink*(ambient+vec3(.75,.67,.49)*sun)+glint*ink*.4;
        gl_FragColor=vec4(mix(c,ink*(1.5+uDusk),lit),1.);
      }`
  });
  const iron=elf?0xadcfc9:dwarf?0x344452:0x653741,edge=elf?0x204559:dwarf?0x152436:0x412335,
    wood=elf?0xe9e4ca:dwarf?0x516378:0xa95b37,brass=elf?0xbc9449:0xe09a40,gold=0xffce70,
    jewel=elf?0x67fff4:dwarf?0x40edff:0xffb04b,cloth=dwarf?0x137180:0xba3842,cream=dwarf?0x578898:0xffdf9d;
  const pi=Math.PI,polar=(i,n)=>2*pi*i/n;
  const p=[],c=[],l=[],col=new T.Color();
  function tri(a,b,d,color,lit=0,k=1){
    col.setHex(color);
    for(const q of [a,b,d]){p.push(...q);c.push(k*col.r,k*col.g,k*col.b);l.push(lit);}
  }
  function quad(a,b,d,e,...style){tri(a,b,d,...style);tri(a,d,e,...style);}
  function finish(){
    const g=new T.BufferGeometry();
    for(const [key,data,n] of [['position',p,3],['pigment',c,3],['glow',l,1]]){
      g.setAttribute(key,new T.BufferAttribute(new Float32Array(data),n));data.length=0;
    }
    g.computeBoundingSphere();
    return g;
  }
  function post(x,y,z,r,s,h,color,n=8,lit=0,k=1){
    const at=(i,b)=>[x+Math.cos(polar(i,n))*(b?s:r),y+b*h,z+Math.sin(polar(i,n))*(b?s:r)];
    for(let i=0;i<n;i++){
      quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),color,lit,k);
      if(s)tri(at(i,1),at(i+1,1),[x,y+h,z],color,lit,k);
      if(r)tri(at(i,0),at(i+1,0),[x,y,z],color,lit,k);
    }
  }
  function beam(a,b,r,color,lit=0,depth=r){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const u=new T.Vector3(0,Math.abs(v.y)>.98?0:1,Math.abs(v.y)>.98?1:0).cross(v).normalize();
    const w=v.clone().cross(u).multiplyScalar(depth/2);u.multiplyScalar(r/2);
    const side=q=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>
      new T.Vector3(...q).addScaledVector(u,i).addScaledVector(w,j).toArray());
    const A=side(a),B=side(b);
    quad(...A,color,lit);quad(...B,color,lit);
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(A[i],B[i],B[j],A[j],color,lit);}
  }
  function box(x,y,z,w,h,d,color,lit=0){
    beam([x-w/2,y,z],[x+w/2,y,z],d,color,lit,h);
  }
  const solids={tri,quad,box,beam,post};
  if(elf)starPort(solids);
  else{
  // Airfield with a compass inlay, signal lanterns and a tapered watchtower.
  box(0,-1.1,0,24,1.65,16,edge);
  for(let i=-7;i<=7;i++)box(0,-.19,i*1.06,23.9,.38,1.015,[iron,wood,wood,wood][Math.abs(i+2)%4]);
  for(const s of [-1,1]){
    box(s*11.7,-.05,0,.54,.27,16,brass);
    box(0,-.68,s*8,24,.23,.2,brass);
    for(const t of [-1,1]){
      const x=s*10.6,z=t*6.75;
      post(x,-9,z,1.36,1.1,9,iron);
      for(const y of [-2.3,.5,2.45])post(x,y,z,.84,.84,.28,brass);
      post(x,0,z,.65,.6,2.5,edge);
      post(x,2.7,z,.59,.48,1.28,jewel,6,1);
      post(x,4,z,.81,.07,.72,brass);
      beam([s*10.6,-4,z],[s*5,-1,z],.66,iron);
    }
    beam([s*10.6,2,-6.7],[s*10.6,2,6.7],.26,brass);
    for(const z of [-5,0,5])box(s*8,.04,z,1.5,.075,.36,gold,.45);
  }
  for(let i=0;i<32;i++){
    const at=(j,r)=>[r*Math.cos(polar(j,32)),.045,r*Math.sin(polar(j,32))];
    quad(at(i,5.3),at(i,5.6),at(i+1,5.6),at(i+1,5.3),brass);
    if(i%4===0){
      const tip=at(i,i%8?3.32:5);
      tri([0,.05,0],at(i-2,1.7),tip,cream);
      tri([0,.05,0],at(i+2,1.7),tip,brass);
    }
  }
  const tx=-9,tz=5.2;
  for(const [y,r,s,h,color,lit] of [[0,2.65,2.28,1,brass],[1,2.2,1.63,6,iron],[6.35,2.02,2.59,1,brass],
    [7.35,2.03,2.03,2.85,jewel,.74],[10.2,2.78,2.8,.49,edge],[10.69,2.77,.19,3.5,cloth],[14,.24,.18,3.7,gold]]){
    post(tx,y,tz,r,s,h,color,8,lit);
  }
  for(let i=0;i<8;i++){
    const a=polar(i,8);
    post(tx+2.05*Math.cos(a),7.3,tz+2.05*Math.sin(a),.18,.18,3,edge,4);
  }
  tri([tx,17.5,tz],[tx,15.1,tz],[tx-4.8,16.6,tz],cloth);
  }
  const dock=finish();
  for(let i=0;i<7;i++)box(0,-(i+.68)/7,8+(i+.5)*4/7,12,.24,.6,i%2?iron:wood);
  const steps=finish();
  if(elf)windSailer(solids);
  else{
  // Longitudinal gores with raised copper seams and two heraldic side panels.
  const rib=dwarf?16:24,panels=dwarf?16:24;
  function skin(i,j,lift=0){
    const a=pi*i/panels,t=polar(j,rib);
    const r=Math.sin(a)*(1-.10*Math.cos(a))*(8.35+lift);
    return [-18.7*Math.cos(a),17.8+r*Math.sin(t),r*Math.cos(t)];
  }
  for(let i=0;i<panels;i++)for(let j=0;j<rib;j++){
    const k=(i+.5)/panels,cap=k<.09||k>.91,belt=Math.min(Math.abs(k-.25),Math.abs(k-.75))<.043;
    const base=cap?brass:belt?cloth:dwarf?(j%4===0?cream:iron):(j%6===3?cloth:cream);
    quad(skin(i,j),skin(i+1,j),skin(i+1,j+1),skin(i,j+1),base,0,.87+.12*((j+i%2)%3)/2);
    if(j%2===0)beam(skin(i,j,.025),skin(i+1,j,.025),dwarf?.16:.083,dwarf?brass:0xbd7b48);
    if(i% (dwarf?4:6)===0&&i>0)
      beam(skin(i,j,.11),skin(i,j+1,.11),dwarf?.39:.23,brass);
  }
  for(const s of [-1,1]){
    const badge=(x,y,d)=>[x,17.8+y,s*d];
    for(const [r,d,color] of [[3.55,8.72,brass],[3.05,8.78,cloth],[1.86,8.84,dwarf?jewel:gold]]){
      quad(badge(-r,0,d),badge(0,r,d),badge(r,0,d),badge(0,-r,d),color,color===jewel?.94:0);
    }
    for(const sign of [-1,1]){
      beam([sign*5.7,1.6,s*2.04],[sign*9.2,13.4,s*5.3],.145,edge);
      beam([sign*5.7,1.6,s*2.04],[sign*2.8,11.6,s*5.9],.13,brass);
    }
    if(dwarf){
      for(const i of [-1,1]){
        const x=i*5;
        for(let j=0;j<3;j++){
          const a=x+i*j*1.35;
          beam([a,17.6+j*.5,s*(8.36-j*.32)],[a+i*1.2,18.9+j*.5,s*(8.04-j*.32)],.5,brass);
        }
      }
    }
    // Tailplanes and tapered rudder.
    quad([-9,17,s*4],[-17,17,s*3],[-21,17,s*10.8],[-17,17,s*10.8],cloth);
    beam([-9,17,s*4],[-17,17,s*10.8],.26,brass);
    quad([-9,17.8+s*4,0],[-17,17.8+s*2,0],[-21,17.8+s*9,0],[-17,17.8+s*9,0],cloth);
    beam([-9,17.8+s*4,0],[-17,17.8+s*9,0],.28,gold);
    for(let i=-3;i<=3;i++){
      const x=i*2,z=s*(2.4-.025*x*x);
      post(x,.2,z,.13,.14,1.91,brass,5);
      if(i!==3)beam([x,2,z],[x+2,2,s*(2.4-.025*(x+2)**2)],.21,gold);
      if(i%2===0)post(x,.63,z,.32,.32,.55,jewel,6,.86);
    }
  }
  for(let i=-7;i<=7;i++){
    const width=5.05-.049*i*i;
    box(i,.65,0,1.04,1.22,width,wood);
    box(i,1.31,0,1.04,.14,width+.11,brass);
    box(i,.14,0,1.04,.24,width-.32,edge);
  }
  }
  // Pilot's deck and steering console.
  box(5.2,2.42,0,1,2.35,2.6,iron);
  box(5.2,3.69,0,1.28,.29,3.2,brass);
  // Recessed compass, cardinal markers and an independently turning needle.
  box(5.2,3.865,0,1.14,.08,3.03,wood);
  post(5.2,3.91,0,.54,.52,.1,edge,32);
  post(5.2,4.01,0,.52,.49,.055,gold,32);
  post(5.2,4.065,0,.45,.45,.01,0x152d37,32);
  for(let i=0;i<24;i++){
    const a=polar(i,24),dot=r=>[5.2+r*Math.cos(a),4.085,r*Math.sin(a)];
    beam(dot(.427),dot(i%6?.38:.29),i%6?.014:.028,gold,.5);
  }
  for(const s of [-1,1]){
    tri([5.2+s*.365,4.105,0],[5.2,4.105,.085],[5.2,4.105,-.085],s>0?0xff5341:0xffefbe,-2);
    for(let i=-1;i<=1;i++){
      post(5.2+i*.24,3.91,s*.73,.098,.083,.05,edge);
      post(5.2+i*.24,3.96,s*.73,.069,.058,.03,i?brass:jewel,8,i?.2:.92);
    }
    for(const sign of [-1,1])post(5.2+sign*.45,3.91,1.38*s,.048,.036,.035,gold);
  }
  post(5.2,4.105,0,.059,.044,.048,brass);
  // Two brass handles at the ends of the control yoke.
  for(const s of [-1,1]){
    beam([5.12,3.74,s*.86],[4.54,4.76,s*1.03],.17,brass);
    for(let i=-3;i<=3;i++){
      const z=s*1.08+i*.078,r=Math.abs(i)===3?.188:.162;
      post(4.57,4.66,z,r,r,.193,Math.abs(i)===3?brass:edge,10);
    }
    post(4.57,4.86,s*1.08,.105,.087,.034,gold);
    post(4.57,4.894,s*1.08,.07,.062,.012,jewel,8,.9);
  }
  if(!elf){
  for(const x of [-6.3,-3.3])post(x,1.2,0,1.26,1.18,3,iron);
  box(-4.8,4.37,0,4.88,.47,2.94,brass);
  beam([-6,3.8,0],[-9,3.8,0],.76,brass);
  for(const s of [-1,1])beam([-8.15,3.8,0],[-8.15,3.8+s*3.44,0],.78,wood,-1,.24);
  }
  const ship=finish();
  function mesh(geometry,name){
    const m=new T.Mesh(geometry,mat);m.name=name;return m;
  }
  return {dock(){
    const m=mesh(dock,'Airfield');
    m.add(mesh(steps,'Gangway'));
    return m;
  },ship(){
    const m=mesh(ship,'Airship');
    m.material=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:mat.vertexShader,
      fragmentShader:mat.fragmentShader,uniforms:{...light.uniforms,propAngle:{value:0}}});
    return m;
  }};
}
