import {ranges,crest,keptPeak} from './throne.js';
// Local coordinates are wing span, vertical displacement and fore/aft distance.
// The elbow leads each stroke and the long primaries follow the wrist.
export function skyFlocks(T,game,dwarf){
  const {box}=game.terrain;
  const cx=(box.x0+box.x1)*.5,cz=(box.z0+box.z1)*.5;
  const rx=Math.max(81,(box.x1-box.x0)*.5),rz=Math.max(68,(box.z1-box.z0)*.5);
  const groups=dwarf?[5,4,3]:[8,6,5];
  const geo=new T.BufferGeometry(),capacity=groups.reduce((a,b)=>a+b)*64*9;
  const xyz=new T.BufferAttribute(new Float32Array(capacity),3);
  const paint=new T.BufferAttribute(new Float32Array(capacity),3);
  geo.setAttribute('position',xyz);geo.setAttribute('tint',paint);
  const palette=(dwarf?[0x472b22,0x98603a,0x291e23,0xffe5ad,0xf89e34]:
    [0xfff6db,0xd2e6ee,0x3c485f,0xfff9e2,0xf9ab40]).map(c=>new T.Color(c));
  const {weather,solar}=game.light.atmosphere;
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{weather,solar,uPass:game.light.uniforms.uPass},
    vertexShader:`
      attribute vec3 tint;uniform float uPass;
      varying vec3 ink,world;
      void main(){
        ink=tint;world=position;
        gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec4 weather;uniform vec3 solar;varying vec3 ink,world;
      void main(){
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        float warm=max(0.,dot(n,solar));
        gl_FragColor=vec4(ink*(.73+.25*n.y+.48*warm)*(.42+.65*weather.w),1.);
      }`
  });
  const mesh=new T.Mesh(geo,material);mesh.name='Sky · gliders';mesh.frustumCulled=false;
  let index=0,painted=false,clock=0;
  function tri(a,b,c,t){
    for(const pt of [a,b,c]){
      xyz.setXYZ(index,pt[0],pt[1],pt[2]);
      if(!painted){const col=palette[t];paint.setXYZ(index,col.r,col.g,col.b);}
      index++;
    }
  }
  function bird(x,y,z,heading,bank,size,id){
    const C=Math.cos(heading),S=Math.sin(heading),cb=Math.cos(bank),sb=Math.sin(bank);
    const point=(u,h,w)=>{
      const side=(u*cb-h*sb)*size;
      return [x+C*side+S*w*size,y+(u*sb+h*cb)*size,z-S*side+C*w*size];
    };
    const glide=Math.min(1,Math.max(0,Math.sin(clock*1.13+id*.68)*2+(dwarf?.9:.16)));
    const beat=clock*(dwarf?5.7:10.5)+id*2.33;
    const inner=.16+.62*Math.sin(beat)*(1-glide),outer=-.05+.77*Math.sin(beat-1.14)*(1-glide);
    const top=point(0,.105,.07),belly=point(0,-.094,.07),tail=point(0,0,-.38),nose=point(0,.052,.39);
    const neck=point(0,.134,.28),tip=point(0,.055,.505);
    for(const s of [-1,1]){
      const joint=point(.123*s,0,.09),head=point(.078*s,.05,.295);
      tri(top,joint,tail,1);tri(joint,belly,tail,0);tri(belly,joint,nose,0);
      tri(joint,top,neck,3);tri(neck,joint,head,3);tri(head,nose,neck,3);
      tri(head,tip,nose,4);tri(head,neck,tip,4);
      tri(point(0,0,-.13),point(.17*s,.014,-.54),point(0,.02,-.48),2);
      const span=.56*Math.cos(inner),lift=.56*Math.sin(inner);
      const elbow=point(s*span,lift,.15),wrist=point(s*span,lift-.04,-.18);
      const wingtip=(k,t)=>point(s*(span+.55*Math.cos(outer)*k),lift+.55*Math.sin(outer)*k,t);
      const edge=wingtip(.72,.018),aft=wingtip(.71,-.205);
      tri(elbow,top,wrist,0);tri(wrist,top,tail,0);tri(elbow,wrist,edge,1);tri(wrist,aft,edge,1);
      const fingers=dwarf?5:2;
      for(let j=0;j<fingers;j++){
        const a=j/fingers,b=(j+1)/fingers;
        tri(wingtip(.71,.027-.24*a),wingtip(.71,.027-.24*b),
          wingtip(1.18-.29*a,-.16-a*.23),2);
      }
    }
  }
  let tallest=0,lastHouses;
  function update(dt){
    clock+=Math.min(.12,dt);
    const active=weather.value.w*(1-.74*weather.value.z);
    mesh.visible=active>.08;
    if(!mesh.visible)return;
    const houses=game.garden.beds.sheds.shown||game.garden.beds.sheds.records;
    if(houses!==lastHouses){
      tallest=0;lastHouses=houses;
      for(const b of houses)tallest=Math.max(tallest,(b.baseWorld||0)+(b.form?.wall||22)+(b.form?.roof||0));
    }
    index=0;
    for(let flock=0;flock<groups.length;flock++){
      const direction=flock===1?-1:1,speed=[18,14,21][flock];
      const a=.86+flock*2.03+direction*clock*speed/rx;
      const out=[.79,1.05,.58][flock]+(1-active)*1.35;
      const leaderX=cx+Math.sin(a)*rx*out,leaderZ=cz-Math.cos(a)*rz*out;
      const yaw=Math.atan2(direction*Math.cos(a)*rx,direction*Math.sin(a)*rz);
      let altitude=[68,99,128][flock]+(ranges?29:0)+Math.sin(.42*clock+flock)*6;
      if(flock===2)altitude=Math.max(altitude,tallest+16);
      if(ranges)for(const [x,z,r,h] of crest){
        if(!keptPeak(x,z))continue;
        altitude=Math.max(altitude,h+game.terrain.height(x,z)+22-Math.max(0,Math.hypot(x-leaderX,z-leaderZ)-r)*.74);
      }
      for(let j=0;j<groups[flock];j++){
        const id=j+flock*11,s=j%2?1:-1,rank=Math.floor((j+1)/2),q=clock*.72+id;
        const u=s*rank*(dwarf?9:6)+2*Math.sin(q),trail=rank*6+Math.cos(q*1.2)*2.3;
        const x=leaderX+Math.cos(yaw)*u-Math.sin(yaw)*trail;
        const z=leaderZ-Math.sin(yaw)*u-Math.cos(yaw)*trail;
        bird(x,altitude+Math.sin(q)*2.15,z,yaw+.12*Math.cos(q),direction*.24+.17*Math.cos(q*.57),
          (dwarf?5.3:3.3)*(1+.13*Math.sin(4*id)),id);
      }
    }
    geo.setDrawRange(0,index);
    xyz.needsUpdate=true;if(!painted){paint.needsUpdate=true;painted=true;}
  }
  return {mesh,update};
}
