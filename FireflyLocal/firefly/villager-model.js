import {nocturne} from './night-map.js';
import {courtColors,vampireRig,mantle,createWatchLight} from './night-costume.js';
import {yun} from './yun-map.js';
import {dressAdept,robeTones} from './yun-robes.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
import {elvenColors,elvenRig} from './elf-life.js';
// All residents share instanced batches. Local pivots keep clothing and accessories
// attached to the same animated joints as the head, hands and feet.
export function createVillagerModel(T,scene,light,terrain,limit,indoors=false){
  const material=indoors?new T.MeshLambertMaterial():new T.ShaderMaterial({
    uniforms:light.uniforms,
    vertexShader:`
      varying vec3 tint, surface, world;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        world=p.xyz;
        mat3 basis=mat3(instanceMatrix);
        vec3 scale2=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        surface=normalize(basis*(normal/scale2));
        tint=instanceColor;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 tint, surface, world;
      uniform vec3 uSunDir;
      uniform float uDusk,uSun,uPass;
      uniform vec4 uFire[8];
      uniform int uFires;
      void main(){
        if(uPass>.5){gl_FragColor=vec4(1.);return;}
        vec3 n=normalize(surface);
        float sun=clamp(.33+.67*dot(n,uSunDir),0.,1.)*uSun;
        vec3 sky=mix(vec3(.81,.80,.84),vec3(.56,.59,.76),uDusk);
        vec3 illumination=sky*(.92+.19*n.y)+sun*vec3(.55,.52,.39);
        for(int i=0;i<8;i++){
          if(i>=uFires)break;
          vec3 d=uFire[i].xyz-world;
          float reach=max(uFire[i].w,1.)*1.35;
          float facing=.62+.38*dot(n,d/max(length(d),.01));
          illumination+=vec3(1.05,.60,.26)*(1.-smoothstep(0.,reach,length(d)))*facing;
        }
        gl_FragColor=vec4(tint*illumination,1.);
      }`
  });
  function batch(geometry,capacity,shader=material){
    const mesh=new T.InstancedMesh(geometry,shader,limit*capacity);
    mesh.count=0;
    mesh.visible=false;
    if(!indoors&&shader!==material)mesh.userData.warmResidentPass=true;
    mesh.frustumCulled=false;
    mesh.name='Villagers';
    mesh.castShadow=indoors&&shader===material;
    mesh.receiveShadow=mesh.castShadow;
    scene.add(mesh);
    return mesh;
  }
  const spheres=elf||nocturne?90:yun?86:dwarf?72:56;
  const cylinders=elf||nocturne?28:yun?26:dwarf?18:12;
  const round=batch(new T.SphereGeometry(1,10,7),spheres);
  const tube=batch(new T.CylinderGeometry(.85,1,1,12),cylinders);
  // At village scale a head is often only 2–6 pixels across. Reuse every
  // joint, accessory and pose, but draw fewer rings on the curved parts.
  const distantRound=!indoors&&batch(new T.SphereGeometry(1,8,4),spheres);
  const distantTube=!indoors&&batch(new T.CylinderGeometry(.85,1,1,8),cylinders);
  const distanceBand=new WeakSet();
  let distant=false;
  const cone=(elf||nocturne)&&batch(new T.CylinderGeometry(.024,1,1,8),8);
  const gem=(elf||nocturne)&&batch(new T.OctahedronGeometry(1),16);
  const cape=nocturne&&batch(mantle(T),2);
  const vampire=nocturne&&vampireRig(T,{shape,round,tube,cone,gem,cape});
  const rig=elf&&elvenRig(T,{shape,round,tube,cone,gem});
  // Tiny, camera-facing cues for the speaker, music and a thank-you.
  // Suppress these during the shadow pass and let roofs occlude them.
  const cue=batch(new T.PlaneGeometry(1,1),1,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{uPass:light.uniforms.uPass},
    vertexShader:`
      varying vec2 v;
      varying float kind;
      void main(){
        v=uv*2.-1.;
        kind=instanceMatrix[1].y;
        vec4 p=viewMatrix*instanceMatrix[3];
        float size=instanceMatrix[0].x;
        if(kind<1.5)size=min(size,.067*max(.0,p.z*projectionMatrix[2].w+projectionMatrix[3].w)/projectionMatrix[1].y);
        p.xy+=position.xy*size;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      varying float kind;
      uniform float uPass;
      float box(vec2 p,vec2 size){
        return length(max(vec2(0.),abs(p)-size));
      }
      void main(){
        if(uPass>.5)discard;
        vec2 p=v;
        float d;
        vec3 ink=vec3(.21,.14,.24),fill;
        ${nocturne?`if(kind>3.5){
          float r=1.-smoothstep(.0,.99,length(p));
          gl_FragColor=vec4(.14,.86,1.,.427*r*r);
          return;
        }`:''}
        if(kind<1.5){
          d=min(length(p*vec2(1.,1.37))-.78,length(p+vec2(.28,.56))-.14);
          float dots=length(vec2(abs(p.x)-.37*step(.185,abs(p.x)),p.y));
          fill=mix(ink,vec3(1.,.96,.78),smoothstep(.075,.145,dots));
        }else if(kind<2.5){
          p.x-=p.y*.20;
          d=min(length((p+vec2(.21,.38))*vec2(.86,1.))-.23,
                min(box(p-vec2(.01,.08),vec2(.02,.49)),box(p-vec2(.20,.53),vec2(.20,.035)))-.08);
          fill=vec3(1.,.83,.31);
        }else{
          p.x=abs(p.x);
          d=min(length(p-vec2(.29,.22))-.37,box(vec2(p.x+p.y,p.x-p.y),vec2(.53))-.07);
          fill=vec3(1.,.41,.43);
        }
        float aa=max(.02,fwidth(d));
        gl_FragColor=vec4(mix(fill,ink,smoothstep(-aa,aa,d)),1.-smoothstep(.08-aa,.08+aa,d));
      }`
  }));
  const shadow=batch(new T.PlaneGeometry(5.4,4.6).rotateX(-Math.PI/2),1,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{uPass:light.uniforms.uPass},
    vertexShader:`
      varying vec2 radial;
      void main(){
        radial=uv*2.-1.;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 radial;
      uniform float uPass;
      void main(){
        if(uPass>.5)discard;
        float falloff=max(0.,1.-dot(radial,radial));
        gl_FragColor=vec4(.12,.072,.17,.43*falloff*falloff);
      }`
  }));
  const root=new T.Matrix4(),body=new T.Matrix4(),head=new T.Matrix4(),joint=new T.Matrix4(),prop=new T.Matrix4();
  const part=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color();
  function shape(mesh,parent,hex,x,y,z,w,h,d,tilt=0){
    if(distant){
      if(mesh===round)mesh=distantRound;
      else if(mesh===tube)mesh=distantTube;
    }
    part.makeRotationZ(tilt).scale(scale.set(w,h,d)).setPosition(x,y,z).premultiply(parent);
    mesh.setMatrixAt(mesh.count,part);
    color.setRGB((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255);
    mesh.setColorAt(mesh.count++,indoors?color.convertSRGBToLinear():color);
  }
  const watchLight=nocturne&&createWatchLight(T,{shape,tube,gem,cue});
  const robes=yun?{round,tube,shape}:null;
  const outfits=nocturne?courtColors.coat:yun?robeTones:elf?elvenColors.coat:[0xb84b38,0x358381,0x5169a2,0x936298,0xd29236];
  const skinTones=nocturne?courtColors.skin:elf?elvenColors.skin:[0xffcc9b,0xe8a677,0xbd7954,0xf4b486];
  const hairTones=nocturne?courtColors.hair:yun?[0x272039,0x313046,0x483049,0x211827]:elf?elvenColors.hair:[0x50312a,0x84432b,0x392737,0xca813e];
  function daisy(parent,x,y,z,r){
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      shape(round,parent,nocturne?(i%2?0x2b162d:0x711732):0xfff4da,x+r*.57*Math.cos(a),y+r*.57*Math.sin(a),z,r*.46,r*.46,r*.28);
    }
    shape(round,parent,nocturne?0xfa4150:0xffb124,x,y,z+r*.22,r*.44,r*.44,r*.32);
  }
  function draw(person){
    const {id,angle,stride,action,elapsed}=person;
    let {x,y,z}=person;
    const coat=outfits[id%outfits.length],skin=skinTones[(id>>4)&3],hair=hairTones[elf||nocturne?(id+(id>>>7))%6:(id>>8)&3];
    const scarf=coat===0xd29236?0x457270:0xffc44d;
    const bundled=!indoors&&light.uniforms.uSeasons?.value.w>.52;
    const shade=action==='shade';
    const sleep=action==='sleep',sit=person.seated;
    let settle=1;
    if((sleep||sit)&&person.approach&&elapsed<.72){
      const t=elapsed/.72;settle=t*t*(3-2*t);
      x+=(person.approach.x-x)*(1-settle);
      z+=(person.approach.z-z)*(1-settle);
      y=y*settle+Math.sin(t*Math.PI)*(sleep?.83:.31);
    }
    const walk=action==='walk'||['up','down','pass'].includes(action),wave=action==='wave',fire=action==='fire';
    const ease=walk?0:Math.min(1,elapsed*3,Math.max(0,person.remaining*3));
    const lead=person.pair?.first===id;
    const dance=action==='dance',gift=action==='gift',chat=action==='chat';
    const read=action==='read',snack=action==='snack',look=action==='view'||action==='tree';
    const speaker=person.pair?.speakerId;
    const turn=chat&&(speaker!=null?speaker===id:(Math.floor(elapsed/1.45)%2===0)===lead);
    const greeting=chat&&elapsed<(lead?.98:1.38);
    const stretch=action==='stretch'?ease*(.88+.12*Math.sin(elapsed*3)):0;
    const soaring=!!person.swordFlight;
    const steering=action==='steer';
    const harp=elf&&action==='harp',pray=(elf||nocturne)&&action==='pray',meditate=elf&&action==='meditate',watch=elf&&action==='watch';
    const vigil=nocturne&&action==='vigil';
    const patrol=nocturne&&!indoors&&person.moonDuty?.mission==='warden'&&(walk||vigil)&&!person.emberPose?.lean;
    const lantern=patrol||elf&&!indoors&&!person.aboard&&(light.uniforms.uDusk?.value>.44||person.patrol)&&walk&&!person.emberPose?.lean;
    const bend=soaring?.144:steering?.12:action==='flowers'||action==='water'?ease:0;
    const beat=Math.sin(elapsed*7);
    const bow=gift?Math.max(0,Math.sin((elapsed-(lead?.7:2.4))*2.5))*ease:0;
    const step=walk?Math.sin(stride):0;
    const bob=walk?.17*Math.abs(step):dance?ease*.82*Math.abs(beat):.046*Math.sin(elapsed*3);
    // Captioned encounters already indicate the speaker above their head.
    if(dance||harp||(speaker==null&&(turn||(gift&&!lead&&elapsed>2.4)))){
      const size=ease*(turn?2.45:dance?3.35:4.15);
      if(size>.05)cue.setMatrixAt(cue.count++,part.makeScale(size,turn?1:dance||harp?2:3,1)
        .setPosition(x,y+10.1+bob+.23*Math.sin(4*elapsed),z));
    }
    const [nx,ny,nz]=indoors||person.aboard||soaring?[0,1,0]:terrain.blocks.surfaceNormal(x,z);
    part.identity();
    part.elements[1]=-nx/ny;
    part.elements[9]=-nz/ny;
    if(!sleep&&!sit&&!person.aboard&&!soaring&&y>=0)shadow.setMatrixAt(shadow.count++,part.setPosition(x,y+.14,z));
    const spin=dance?Math.min(1,Math.max(0,(elapsed-1.75)/1.9)):0;
    root.makeRotationY(angle+(lead?1:-1)*Math.PI*2*spin*spin*(3-2*spin)).setPosition(x,y-.035+(dance?bob:0),z);
    if(dwarf)root.multiply(part.makeScale(1.16,sit||sleep?1:.87,1.09));
    if(elf)root.multiply(part.makeScale(.91,sit||sleep?1:1.085,.93));
    if(meditate)root.multiply(part.makeTranslation(0,(-.53+.13*Math.sin(2.15*elapsed))*ease,0));
    if(sleep)root.multiply(part.makeTranslation(0,.046*Math.sin(elapsed*2),3.26*settle)).multiply(part.makeRotationX(-Math.PI*.5*settle));
    body.makeRotationX(bend*.61+bow*.25-stretch*.14).setPosition(0,2.33+(dance?0:bob)-.68*bend,0).premultiply(root);
    if(dance)body.multiply(part.makeRotationZ(.19*beat*ease));
    if(harp)body.multiply(part.makeRotationZ(.068*Math.sin(elapsed*2.6)*ease));
    if(pray)body.multiply(part.makeRotationX(.166*ease));
    const nod=chat?(turn?.12:.23)*Math.sin(5*elapsed):0;
    head.makeRotationX(bend*.26-.08+ease*(nod+(read?.39:action==='tree'?-.48:0)));
    if(look||read)head.multiply(part.makeRotationY((read?.14:.73)*ease*Math.sin(elapsed*2)));
    const lean=person.emberPose?.lean||0;
    if(vigil)head.multiply(part.makeRotationY(.54*Math.sin(elapsed*1.57)*ease)).multiply(part.makeRotationX(-.146*ease));
    if(shade)head.multiply(part.makeRotationX(-.23*ease));
    if(pray||meditate||watch)head.multiply(part.makeRotationX((watch?-.37+.084*Math.sin(elapsed):pray?.32:.157)*ease));
    if(lean)head.multiply(part.makeRotationX(.15*lean));
    head.setPosition(0,2.88-.13*lean,.22*lean).premultiply(body);
    person.emberPose?.head.copy(head);
    if(nocturne)vampire(body,head,hair,skin,coat,person,bundled,sit,sleep);
    else if(yun)dressAdept(robes,body,head,hair,skin,coat,person,bundled,sit,sleep);
    else if(elf)rig.dress(body,head,hair,skin,coat,person,bundled,sit,sleep,sleep||meditate||pray);
    else{
    shape(tube,body,coat,0,.85,0,1.25,2.18,.95);
    shape(tube,body,0x633d32,0,.40,0,1.25,.22,1.0);
    shape(round,body,0xffc155,0,.42,.95,.22,.17,.08);
    if(!indoors){
      shape(round,body,0x985b39,0,1,-.96,1,1.03,.53);
      shape(round,body,0x684031,0,1.37,-1.19,1.01,.44,.41);
    }
    shape(round,body,scarf,0,1.92,0,1.16,.35,1.03);
    shape(round,body,scarf,.54,1.46,.89,.27,.69,.16,.29);
    if(bundled){
      shape(tube,body,coat,0,.84,0,1.45,2.42,1.11);
      shape(tube,body,0xf4e6cc,0,-.30,0,1.46,.22,1.13);
      shape(round,body,scarf,0,1.93,0,1.35,.48,1.14);
      for(let j=0;j<3;j++)shape(round,body,0xffca73,0,.22+j*.48,1.09,.105,.105,.067);
    }
    shape(round,head,hair,0,.19,-.22,1.54,1.42,1.39);
    shape(round,head,skin,0,.02,.26,1.42,1.28,1.26);
    shape(round,head,skin,0,-.17,1.48,.20,.155,.16);
    }
    for(const side of [-1,1]){
      if(!elf&&!yun&&!nocturne){
      shape(round,head,hair,side*1.24,.27,.44,.34,.79,.57,side*.17);
      shape(round,head,skin,side*1.39,-.16,.2,.24,.34,.29);
      shape(round,head,0x372636,side*.52,.02,1.43,sleep?.215:.132,sleep?.045:.202,.092);
      shape(round,head,0xe98565,side*.84,-.27,1.24,.21,.115,.068);
      shape(round,head,hair,side*.58,1.02,1,.79,.34,.33,side*.22);
      }
      if(meditate){
        shape(round,root,0x354259,.66*side,1.71,.58,.76,.438,.715);
        shape(round,root,0x29404c,.35*side,1.428,1.092,.96,.32,.39,side*.22);
        shape(round,root,0xd19b55,-.39*side,1.241,1.09,.331,.268,.406);
      }else if(sit){
        shape(round,root,0x41425a,.53*side,2.13,.88,.45,.46,1.11);
        shape(round,root,0x41425a,.53*side,1.52,1.64,.41,.84,.43);
        shape(round,root,0x533638,.53*side,.85,1.89,.46,.47,.67);
      }else{
        joint.makeRotationX(side*(step*.54+(dance?.72*beat*ease:0))-bend*.48).setPosition(.52*side,2.2-.59*bend,0).premultiply(root);
        shape(round,joint,0x41425a,0,-.74,0,.44,.98,.44);
        shape(round,joint,0x533638,0,-1.71+.48*bend,.19,.48,.51,.72);
      }
      const waving=(wave||greeting)&&side===1;
      if(watch&&side===1&&!lean){rig.sight(body,head,coat,bundled?0x523732:skin,ease);continue;}
      const carrying=person.flower&&!gift&&action!=='flowers'&&side===1;
      let shoulder=1.02;
      let lift=.17,reach=side*step*.56+(fire?1.43*ease:bend*1.23);
      if(lean){
        reach=lean*(side===1?2.38:1.15);
        lift=.16-.42*lean;
      }else if(shade){
        lift=.17+ease*1.09;
        reach=ease*2.55;
      }else if(soaring){
        reach=side>0?1.92:-.67;
        lift=side>0?-.47:.64+.08*Math.sin(elapsed*3);
      }else if(steering){
        reach=(dwarf?1.29:1.11)+.07*side*Math.sin(elapsed*2.2);
        lift=-.12;
      }else if(lantern&&side<0){lift=.51;reach=1.35+.14*step+(vigil?.42*ease:0);}
      else if(pray){shoulder-=.49*ease;reach=1.33*ease;lift=-.86*ease;}
      else if(harp){shoulder-=(.28+.224*side*Math.sin(5*elapsed))*ease;reach=(1.29+.257*side*Math.sin(elapsed*4.12))*ease;lift=-.23;}
      else if(meditate){reach=.72*ease;lift=.52*ease;}
      else if(watch){reach=1.74*ease;lift=-.31;shoulder-=.62*ease;}
      else if(waving)lift=ease*(2.25+.28*Math.sin(elapsed*10));
      else if(dance)lift=ease*(1.63+.79*side*beat);
      else if(stretch)lift+=stretch*2.4;
      else if(chat&&turn)reach=ease*(1.24+.52*side*beat);
      else if(gift)reach=ease*(1.49+.27*bow);
      else if(read)reach=1.27*ease;
      else if(snack&&side===1)reach=ease*(1.71-.51*Math.cos(elapsed*4));
      else if(look&&side===1)reach=ease*2.43;
      else if(carrying&&walk)reach=1.17+.09*step;
      joint.makeRotationZ(side*lift).setPosition(side*shoulder,1.61,0).premultiply(body);
      part.makeRotationX(-reach);
      joint.multiply(part);
      shape(round,joint,coat,0,-.62,0,.436,.95,.46);
      if(nocturne){
        shape(tube,joint,0x302238,0,-1.15,0,.451,.34,.461);
        shape(tube,joint,0xedbd77,0,-1.121,0,.468,.087,.486);
        if(patrol&&side<0)watchLight(joint,root,person);
      }
      if(yun){
        shape(tube,joint,coat,0,-.76,0,.595,1.32,.59);
        shape(tube,joint,0xffda98,0,-1.27,0,.619,.147,.62);
        shape(tube,joint,0xf4ead2,0,-1.39,0,.579,.123,.583);
      }
      if(elf){
        shape(tube,joint,0xe5b961,0,-1.102,0,.454,.128,.467);
        if(lantern&&side<0)rig.lantern(joint,root,part);
      }
      shape(round,joint,bundled?0x523732:skin,0,-1.52,0,.36,.41,.39);
      if(bundled)shape(round,joint,0xf4e6cc,0,-1.23,0,.46,.21,.46);
      if(side===1&&((action==='flowers'&&elapsed>.8)||(carrying&&walk))){
        prop.copy(root);
        part.makeTranslation(0,-1.52,0).premultiply(joint);
        prop.copyPosition(part);
        shape(tube,prop,0x52914d,0,.51,0,.066,1.2,.066);
        daisy(prop,0,1.2,0,.58);
      }
      if(snack&&side===1&&ease>.05){
        const r=.58*ease;
        shape(round,joint,0xea4232,0,-1.97,0,r,r,r);
        shape(round,joint,0x8cbd49,.1,-2.53,0,r*.72,r*.32,r*.36,.53);
      }
    }
    if(read&&ease>.05){
      prop.makeRotationX(-.52).setPosition(0,1.1,1.57).premultiply(body);
      prop.scale(scale.set(ease,ease,ease));
      for(const side of [-1,1]){
        shape(tube,prop,nocturne?0x932840:0x347478,side*.59,0,0,.79,.15,.87,side*.31);
        shape(tube,prop,0xffe6b7,side*.57,.13,0,.70,.15,.78,side*.31);
      }
    }
    if(gift&&lead&&elapsed<3.1){
      const {dx,dy,dz}=person.pair;
      const t=Math.min(1,Math.max(0,(elapsed-1.5)/1.6));
      const offset=1.45/Math.hypot(dx,dz),f=offset+(1-2*offset)*t;
      prop.copy(root).setPosition(x+dx*f,y+4.35+dy*f+3.6*Math.sin(t*Math.PI),z+dz*f);
      daisy(prop,0,0,0,.86);
    }
    if(sleep){
      if(settle>.85&&!nocturne){
        shape(round,root,0x429383,0,1.57,.13,2.54,2.45,1.16);
        shape(round,root,0x9cd4b1,0,3.45,.58,2.18,.38,.91);
      }
      return;
    }
    if(yun||nocturne){
      if(person.garland>0&&(!gift||elapsed>=3.1))daisy(head,1.01,1.23,.95,.52);
      return;
    }
    if(elf){
      rig.prop(body,head,action,ease,elapsed);
      if(person.garland>0&&(!gift||elapsed>=3.1))daisy(head,1.04,1.64,1.05,.55);
      return;
    }
    if(dwarf){
      const beard=[0x974926,0x763921,0xd97f37,0x694032,0xb6a28b][id%5];
      if(bundled)for(const side of [-1,1])shape(round,head,0xe8d2ad,1.46*side,.12,0,.39,.65,.54);
      shape(round,head,0x35465b,0,.92,0,1.64,1.11,1.57);
      shape(tube,head,0xd89640,0,.68,.01,1.8,.38,1.71);
      shape(round,head,0xfab65b,0,1.42,0,.2,.72,1.29);
      shape(round,head,0x5cebea,0,.87,1.63,.27,.32,.14);
      shape(round,head,beard,0,-1.01,1.11,1.08,.88,.52);
      for(const side of [-1,1]){
        shape(round,head,beard,side*.51,-.49,1.49,.59,.2,.22,-side*.21);
        shape(round,head,beard,side*.58,-1.47,1.21,.34,.65,.26);
        shape(tube,head,0xe9a84b,side*.58,-1.69,1.21,.36,.23,.31);
        shape(round,body,0x445467,side*1.21,1.68,0,.64,.47,.85);
      }
      if(person.garland>0&&(!gift||elapsed>=3.1))daisy(head,1.04,1.64,1.05,.55);
      return;
    }
    if(bundled){
      shape(round,head,coat,0,1.04,-.07,1.66,1.24,1.55);
      shape(tube,head,0xf6eee2,0,.79,-.06,1.81,.42,1.77);
      shape(round,head,0xf6eee2,.33,2.26,-.06,.41,.41,.41);
      return;
    }
    shape(round,head,0xeabb66,0,1.13,-.01,2.05,.19,1.92,-.055);
    shape(tube,head,0xe2a858,0,1.56,-.06,1.43,.87,1.35);
    shape(tube,head,coat,0,1.38,-.06,1.44,.28,1.35);
    shape(round,head,0xf7cb73,0,1.99,-.06,1.25,.24,1.19);
    shape(round,head,0x709548,1.18,1.83,.69,.22,.67,.145,-.63);
    shape(round,head,scarf,1.3,1.50,.86,.22,.22,.21);
    if(person.garland>0&&(!gift||elapsed>=3.1))daisy(head,1.04,1.64,1.05,.55);
  }
  const batches=nocturne?[round,tube,cone,gem,cape,shadow,cue]:elf?[round,tube,cone,gem,shadow,cue]:[round,tube,shadow,cue];
  if(!indoors)batches.push(distantRound,distantTube);
  for(const m of batches)m.instanceMatrix.setUsage?.(T.DynamicDrawUsage);
  function stream(attribute,size){
    // A visible batch may contain only one person, particularly near an
    // indoor threshold. Avoid transferring all unused room for the village.
    if(attribute.clearUpdateRanges&&attribute.addUpdateRange){
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0,size);
    }
    attribute.needsUpdate=true;
  }
  return (people,camera,pixels=0)=>{
    for(const mesh of batches)mesh.count=0;
    const view=!indoors&&camera?.matrixWorld?.elements;
    const unit=view&&pixels>0?.5*pixels*Math.abs(camera.projectionMatrix.elements[5]):0;
    const perspective=unit&&camera.isPerspectiveCamera;
    for(const p of people)if(!p.hidden&&!p.controlled){
      // A door swing or boarding animation can briefly move another actor
      // directly through the eye. Do not render the inside of their face.
      if(view&&camera.isPerspectiveCamera&&Math.abs(view[13]-p.y-4.15)<3.67&&
          (view[12]-p.x)**2+(view[14]-p.z)**2<1.84**2)continue;
      if(unit){
        // Signed depth, so people near the edge retain the same detail as
        // in the middle. The two thresholds avoid a flicker on boundaries.
        const d=perspective?(view[12]-p.x)*view[8]+(view[13]-p.y-3.6)*view[9]+(view[14]-p.z)*view[10]:1;
        const px=d>0?unit/d:0;
        const was=distanceBand.has(p);
        distant=px<(was?4.44:3.68);
        if(distant!==was){if(distant)distanceBand.add(p);else distanceBand.delete(p)}
      }else distant=false;
      draw(p);
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      stream(mesh.instanceMatrix,mesh.count*16);
      if(mesh.instanceColor)stream(mesh.instanceColor,mesh.count*3);
    }
  };
}
