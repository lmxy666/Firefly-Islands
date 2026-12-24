import {apertures,glazing,windowUniforms,windowLighting,transmittedLight} from './window-light.js';
import {roomModels} from './room-model.js';
import {elf} from './elf.js';
import {stairSteps} from './room-layout.js';
import {openingPatches} from './walk-openings.js';
import {subtract} from './house-joins.js';
import {world,offset,local} from './room-links.js';
import {deck} from './house-walk.js';
import {createVillagerModel} from './villager-model.js';

const layer=7;
const oak=0x996b49,honey=0xbf9266,walnut=0x624434,brass=0xc49a5e;
const normal=(p,sign=1)=>{
  const x=Math.sin(p.angle)*sign,z=Math.cos(p.angle)*sign;
  return [x,0,z,x*p.x+z*p.z];
};
function prism(p,w,d,lo,hi){
  const planes=[[0,1,0,hi],[0,-1,0,-lo]];
  for(const [a,radius] of [[p,d/2],[{...p,angle:p.angle+Math.PI/2},w/2]]){
    for(const sign of [-1,1]){
      const n=normal(a,sign);n[3]+=radius;planes.push(n);
    }
  }
  return planes;
}
function cuts(r,glass){
  const y=deck(r),roof=y+r.pose.form.wall;
  const walls=[],floor=[],ceiling=[],outer=[];
  for(const l of r.links){
    const f=l.frame;
    if(l.kind==='pass'){
      if(f.corridor){
        const hole=prism(f,f.width,f.length+.52,y-.12,y+8.14);
        walls.push(hole);outer.push(hole);continue;
      }
      const plane=normal({...f,angle:r.pose.yaw+l.angle},-1);
      walls.push([plane]);floor.push([plane]);ceiling.push([plane]);
      const hole=prism(f,f.width,f.length+2.1,y-5.2,y+8.1);
      walls.push(hole);outer.push(hole);
      floor.push(prism(f,f.width,f.length,y-.4,y+.4));
    }else{
      const h=l.kind==='down'?y:roof;
      const hole=prism(f,l.width+.12,l.length+.06,h-1.8,h+1.42);
      (l.kind==='down'?floor:ceiling).push(hole);outer.push(hole);
    }
  }
  for(const d of r.doors){
    const p={...d,angle:Math.atan2(d.nx,d.nz)};
    walls.push(prism(p,d.width*2+.22,4.9,y-.3,d.y+d.spring+d.width+.03));
  }
  for(const p of glass){
    const mid=offset(p,-(p.inset+.52)/2);
    const cut=prism({...mid,angle:p.angle},p.w,p.inset+1.07,p.y-p.h/2,p.y+p.h/2);
    cut.pane=p;
    outer.push(cut);walls.push(cut);
  }
  return {walls,floor,ceiling,outer,glass};
}

function fixtures(models,net,r){
  const {box,group}=models,root=group(),y=deck(r);
  for(const l of r.links){
    const f=l.frame,h=net.rooms.get(l.to);
    if(l.kind==='down')continue;
    const g=group(root,f.x,y,f.z,f.angle),rise=deck(h)-y,w=f.width,d=f.length;
    if(l.kind==='pass'){
      if(f.corridor){
        if(models.portal){
          const side=group(g,0,0,0,r.id===f.first?Math.PI:0);
          models.portal(group(side,0,0,d/2-1.8),r,w);
        }
        continue;
      }
      if(r.id!==f.first)continue;
      const lo=Math.min(0,rise),hi=Math.max(r.pose.form.wall,rise+h.pose.form.wall);
      const head=Math.min(hi-.24,8+Math.max(0,rise));
      // Each half of the partition follows its own facade to the outside
      // edge. A tower and a square can have very different cross sections.
      for(const [i,[left,right]] of f.edges.entries()){
        const bottom=i?rise:0,top=bottom+(i?h:r).pose.form.wall;
        const z=i?.145:-.145;
        for(const end of [left,right]){
          const len=Math.abs(end)-w/2,center=(end+Math.sign(end)*w*.5)*.5;
          if(len<=0)continue;
          box(g,models.plaster,center,(top+bottom)/2,z,len,top-bottom,.29);
          models.panel(group(g,center,bottom,2*z,i?0:Math.PI),len,top-bottom);
        }
        if(top>head)box(g,models.plaster,0,(top+head)/2,z,w+.08,top-head,.29);
      }
      for(const sign of [-1,1]){
        box(g,walnut,sign*w*.5,(head+lo)/2,0,.42,head-lo,.94);
        box(g,honey,sign*w*.5,head-.5,0,.67,.31,1.18);
      }
      box(g,honey,0,head,0,w+.96,.49,1.1);
      box(g,brass,0,head+.14,0,.51,.51,1.18).rotation.z=.785;
      const span=Math.hypot(d,rise);
      box(g,oak,0,rise/2-.1,0,w+.04,.27,span+.12).rotation.x=-Math.atan2(rise,d);
      continue;
    }
    const n=stairSteps(rise);
    for(let j=0;j<n;j++){
      const z=((j+.5)/n-.5)*d;
      box(g,oak,0,(j+.5)*rise/n-.3,z,w,.69+rise/n,d/n+.025);
      box(g,honey,0,(j+1)*rise/n-.08,z,w+.09,.16,d/n+.12);
    }
    for(const s of [-1,1]){
      const x=s*w/2,a=-Math.atan2(rise,d);
      box(g,walnut,x,rise*.5-.37,0,.24,.95,Math.hypot(d,rise)+.36).rotation.x=a;
      const posts=Math.max(4,Math.ceil(d/1.52));
      for(let j=0;j<=posts;j++){
        const z=(j/posts-.5)*d,t=j*rise/posts;
        box(g,oak,x,t+1.42,z,.21,3.08,.21);
        if(!j||j===posts)box(g,brass,x,t+3.03,z,.35,.35,.35);
        if(j<posts)box(g,walnut,x,rise+1.4,z,.18,2.84,.18);
      }
      box(g,honey,x,rise*.5+2.91,0,.28,.28,Math.hypot(d,rise)+.24).rotation.x=a;
      box(g,honey,x,rise+2.86,0,.28,.28,d+.18);
    }
    box(g,walnut,0,rise+2.86,-d*.5,w+.19,.28,.28);
  }
  return root;
}

// Bake static furniture and architecture once per layout. Carry UVs and
// normals through the same convex cuts used for the exterior masonry.
function bake(T,r,models,net,holes,dusk,shadows,light){
  const shell=models.build(r,true,holes.glass),pose=r.pose,y=deck(r);
  const pos=[],norm=[],colors=[],uv=[],indices=[],region=[];
  const v=new T.Vector3(),matrix=new T.Matrix3(),color=new T.Color();
  function append(mesh,solids){
    const geo=mesh.geometry,attr=geo.attributes,idx=geo.index?.array;
    if(mesh.material.transparent)return;
    // Reject entire objects outside each convex cutter before expanding
    // indexed meshes. Most window trim and wall panels touch no opening.
    if(solids.length){
      if(!geo.boundingBox)geo.computeBoundingBox();
      const {min,max}=geo.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
      solids=solids.filter(solid=>!solid.some(([a,b,c,k])=>
        a*(a<0?max.x:min.x)+b*(b<0?max.y:min.y)+c*(c<0?max.z:min.z)>k+.00001));
    }
    const count=attr.position.count,points=[],normals=[],coords=[];
    const finish=mesh===shell.surface?1:mesh.material.userData.finish??(mesh.material.isMeshBasicMaterial?2:0);
    const textured=finish===1||finish>=3;
    color.copy(mesh.material.color).convertLinearToSRGB();
    matrix.getNormalMatrix(mesh.matrixWorld);
    for(let i=0;i<count;i++){
      if(!solids.length){
        v.fromBufferAttribute(attr.position,i).applyMatrix4(mesh.matrixWorld);
        pos.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attr.normal,i).applyNormalMatrix(matrix);
        norm.push(v.x,v.y,v.z);colors.push(color.r,color.g,color.b);
        uv.push(textured?attr.uv.getX(i):0,textured?attr.uv.getY(i):0);region.push(finish);
        continue;
      }
      points.push(v.fromBufferAttribute(attr.position,i).applyMatrix4(mesh.matrixWorld).toArray());
      normals.push(v.fromBufferAttribute(attr.normal,i).applyNormalMatrix(matrix).normalize().toArray());
      coords.push(textured?[attr.uv.getX(i),attr.uv.getY(i)]:[0,0]);
    }
    function emit(p,n,t){
      pos.push(...p);norm.push(...n);colors.push(color.r,color.g,color.b);uv.push(...t);
      region.push(finish);
    }
    if(!solids.length){
      const start=pos.length/3-count;
      for(let i=0;i<(idx?.length??count);i++)indices.push(start+(idx?idx[i]:i));
      return;
    }
    for(let i=0;i<(idx?.length??count);i+=3){
      const ids=[0,1,2,2].map(j=>idx?idx[i+j]:i+j);
      let faces=[{points:ids.map(k=>points[k]),normals:ids.map(k=>normals[k]),uv:ids.map(k=>coords[k]),normal:normals[ids[0]]}];
      for(const solid of solids)faces=faces.flatMap(f=>subtract(f,solid,0,false));
      for(const f of faces)for(let j=0;j<3;j++){
        indices.push(pos.length/3);emit(f.points[j],f.normals[j],f.uv[j]);
      }
    }
  }
  function align(g){
    g.position.set(pose.x,y,pose.z);g.rotation.y=pose.yaw;g.updateMatrixWorld(true);
  }
  align(shell.base);
  const plainCuts=holes.walls.filter(c=>!c.pane);
  const ribCuts=[...holes.ceiling,...holes.walls];
  shell.base.traverse(m=>{
    if(!m.isMesh)return;
    const trim=m.parent.userData;
    append(m,m===shell.ceiling?holes.ceiling:m===shell.surface?holes.floor:
      trim.vault?ribCuts:trim.lining?plainCuts:holes.walls);
  });
  const props=models.group(),lamps=[];
  for(const h of r.hearths||[]){
    const p=world(pose,{x:h.x-2.36*h.s,z:h.z-2.36*h.c});
    lamps.push(new T.Vector3(p.x,y+1.51,p.z));
  }
  const fires=Math.min(4,lamps.length);
  for(const item of r.items){
    const g=models.piece(item.kind);
    g.position.set(item.x,0,item.z);g.rotation.y=item.turn*Math.PI/2;
    props.add(g);
    if(item.kind==='lamp'){const p=world(pose,item);lamps.push(new T.Vector3(p.x,y+5.6,p.z));}
    if(item.kind!=='rug'){
      const p=world(pose,item);
      shadows.push(new T.Vector4(p.x,p.z,item.kind==='bed'?4:item.kind==='sofa'?3.5:1.95,1));
    }
  }
  align(props);
  const stairs=fixtures(models,net,r);stairs.updateMatrixWorld(true);
  for(const g of [props,stairs])g.traverse(m=>{if(m.isMesh)append(m,[]);});
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [['position',pos,3],['normal',norm,3],['color',colors,3],['uv',uv,2],['zone',region,1]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(indices);
  const num=Math.min(16,shadows.length);
  while(shadows.length<16)shadows.push(new T.Vector4());
  shell.tex.colorSpace=T.NoColorSpace;
  const lampCount=Math.min(4,lamps.length);
  while(lamps.length<4)lamps.push(new T.Vector3());
  const glass=glazing(T,holes.glass,light,dusk);
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{map:{value:shell.tex},woodMap:{value:models.maps.wood},linenMap:{value:models.maps.linen},
      rugMap:{value:models.maps.rug},plasterMap:{value:models.maps.plaster},
      ...windowUniforms(T,holes.glass,light),hearth:{value:fires},fireTime:{value:0},roundRoom:{value:r.round?1:0},night:dusk,lamps:{value:lamps.slice(0,4)},lampCount:{value:lampCount},ground:{value:y},
      blobs:{value:shadows.slice(0,16)},count:{value:num}},
    vertexShader:`
      uniform float fireTime;
      attribute float zone;attribute vec3 color;
      varying vec3 tint,n,p;varying vec2 tc;varying float mode;
      void main(){n=normal;tint=color;tc=uv;mode=zone;p=position;
        if(mode>7.5){
          float phase=fireTime*6.+position.x*3.17+position.z*2.6;
          p.xz+=vec2(.11,.09)*uv.y*uv.y*sin(phase+uv.y*3.);
          p.y+=uv.y*uv.y*.18*sin(phase*1.38);
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`
      varying vec3 tint,n,p;varying vec2 tc;varying float mode;
      uniform sampler2D map,woodMap,linenMap,rugMap,plasterMap;
      uniform vec4 windows[16],axis[16];uniform vec3 sun;uniform float power,ambient;uniform int panes,roundRoom;
      uniform float night,ground,fireTime;uniform int hearth;uniform vec3 lamps[4];uniform int lampCount;
      uniform vec4 blobs[16];uniform int count;
      ${transmittedLight}
      void main(){
        vec3 N=normalize(n);
        vec3 base=tint;
        bool timber=mode>2.5&&mode<3.5;
        bool rug=mode>4.5&&mode<5.5;
        if(timber)base*=texture2D(woodMap,tc).rgb;
        else if(mode>3.5&&mode<4.5)base*=texture2D(linenMap,tc).rgb;
        else if(mode>6.5&&mode<7.5)base*=texture2D(plasterMap,tc).rgb;
        if((mode>.5&&mode<1.5)||rug){
          if(rug)base=texture2D(rugMap,tc).rgb;
          else{
            base=texture2D(map,tc).rgb;
            vec2 rim=abs(tc-.5);
            float edge=roundRoom==1?length(rim):max(rim.x,rim.y);
            base*=1.-.31*smoothstep(.36,.49,edge);
          }
          float shade=0.;
          for(int j=0;j<16;j++){
            if(j>=count)break;
            shade=max(shade,1.-smoothstep(.2,1.5,distance(p.xz,blobs[j].xy)/blobs[j].z));
          }
          base*=1.-.43*shade;
        }else base*=.73+.27*smoothstep(0.,2.7,p.y-ground);
        // Perturb the normal with the actual wood grain, yarn or plaster.
        float grain=dot(base,vec3(.24,.65,.11));
        vec3 dx=dFdx(p),dy=dFdy(p);
        vec3 a=cross(dy,N),b=cross(N,dx);
        float det=dot(dx,a);
        vec3 slope=(a*dFdx(grain)+b*dFdy(grain))*sign(det)/max(.000001,abs(det));
        float relief=timber?.052:mode>3.5?.036:mode>.5?.024:0.;
        N=normalize(N-relief*slope/max(1.,length(slope)*.21));
        ${windowLighting}
        if(mode>3.5&&mode<5.5)c+=base*.11*pow(1.-abs(dot(N,normalize(cameraPosition-p))),3.);
        if(hearth>0){
          float flame=.91+.056*sin(fireTime*7.13)+.048*sin(fireTime*11.1);
          if(mode>7.5)c=tint*vec3(1.34,1.13,.85)*(flame+.17*sin(fireTime*8.+p.x*4.+p.z*4.));
          else for(int i=0;i<4;i++){
            if(i>=hearth)break;
            c+=base*${elf?'vec3(.116,.75,.88)':'vec3(.88,.38,.116)'}*flame*(1.-smoothstep(.1,7.8,distance(p,lamps[i])));
          }
        }
        if(mode<7.5){
          float peak=max(c.r,max(c.g,c.b));
          if(peak>.86)c*=(.86+.14*(1.-exp(-7.*(peak-.86))))/peak;
        }
        if(lampCount>hearth&&mode>1.5&&mode<2.5)c=${elf?'vec3(.61,1.,.95)':'vec3(1.,.88,.67)'}*(.85+.15*abs(dot(N,L)));
        gl_FragColor=vec4(c,1.);
      }`
  });
  const mesh=new T.Mesh(geo,material);
  mesh.layers.set(layer);
  if(glass)mesh.add(glass);
  return {mesh,lights(){if(fires)material.uniforms.fireTime.value=performance.now()*.001;material.uniforms.lampCount.value=r.lightsOff?fires:lampCount;},dispose(){glass?.geometry.dispose();glass?.material.dispose();geo.dispose();material.dispose();shell.dispose();}};
}

// Preload one room at a time as the visitor approaches a door. Connected
// rooms share partitions, so keep the entire connected group while inside.
// Only inactive rooms count towards the eviction candidates.
export function indoorWorld(game,camera,net){
  const {THREE:T,scene,tools}=game;
  const group=new T.Group(),dusk={value:game.state.duskK||0};
  tools.houses.settle?.();
  const cache=new Map(),people=[],openings=openingPatches(T,tools.houses.walkBatch());
  const actors=new T.Group();
  let models,draw,frame=0;
  camera.layers.enable(layer);scene.add(group);
  function load(r){
    let b=cache.get(r);
    if(!b){
      if(!models){
        models=roomModels(T);
        // Unlike the editor, the island shader works in display RGB.
        for(const map of Object.values(models.maps))if(map.isTexture)map.colorSpace=T.NoColorSpace;
      }
      const holes=cuts(r,apertures(r,openings.model(r.id)));
      b=bake(T,r,models,net,holes,dusk,[],game.light);
      b.patch=openings(r.id,holes.outer);
      group.add(b.mesh);cache.set(r,b);
    }
    b.used=frame;
    return b;
  }
  function release(r,b){
    group.remove(b.mesh);b.patch.dispose();b.dispose();cache.delete(r);
  }
  function tick(journey){
    frame++;dusk.value=game.state.duskK;
    const here=journey.room,eye=camera.position;
    let near=here,nearest=Infinity;
    if(!here)for(const [door,{room}] of net.byDoor){
      const d=Math.hypot(door.x-eye.x,door.z-eye.z,door.y+5-eye.y);
      if(d<nearest&&d<Math.max(17,door.run+10)){nearest=d;near=room;}
    }
    if(!here&&nearest>7)for(const r of net.rooms.values()){
      if(r.part||eye.y<deck(r)-3||eye.y>deck(r)+r.pose.form.wall+2)continue;
      const p=local(r.pose,eye);
      const d=r.round?Math.hypot(p.x,p.z)-r.w:Math.hypot(Math.max(0,Math.abs(p.x)-r.w),Math.max(0,Math.abs(p.z)-r.d));
      if(d>=0&&d<Math.min(10,nearest)){nearest=d;near=r;}
    }
    const active=near&&(here||nearest<12||near.doors.some(d=>d.playerOpen));
    game.cellarRock?.enter(active?near.group:undefined);
    // Don't bake hidden rooms on the frame that switches camera. A fast
    // approach or a direct doorway/indoor start always bypasses the delay.
    if(near&&(active||frame>3)){
      // The room the player occupies and the owners of its shared walls
      // must be present even on direct entry from the layout editor.
      const missing=!cache.has(near);
      load(near);
      if(active)for(const l of near.links){
        if(l.frame.corridor||l.kind==='down'||l.kind==='pass'&&l.frame.first!==near.id)load(net.rooms.get(l.to));
      }
      if(!missing&&(active||nearest<14)){
        const next=near.group.find(q=>!cache.has(q));
        if(next)load(next);
      }
    }
    people.length=0;
    for(const [r,b] of cache){
      const member=r.group===near?.group;
      if(member)b.used=frame;
      const show=!!active&&member;
      b.patch.show(show);b.mesh.visible=show;
      if(!show)continue;
      b.lights();
      for(const a of tools.villagers.life.actors(r.id)){
        const at=world(r.pose,a),approach=a.approach&&world(r.pose,a.approach);
        people.push({...a,...at,approach,angle:a.angle+r.pose.yaw,y:deck(r)+a.y});
      }
    }
    if(cache.size>8){
      for(const [r,b] of [...cache].sort((a,b)=>a[1].used-b[1].used)){
        if(cache.size<=8||b.used===frame)break;
        release(r,b);
      }
    }
    if(people.length&&!draw){
      draw=createVillagerModel(T,actors,game.light,null,24,true);
      actors.add(new T.HemisphereLight(0xfff2da,0xffc4a8,3.2));
      actors.children.forEach(m=>m.layers.set(layer));group.add(actors);
    }
    draw?.(people);
  }
  function dispose(){
    game.cellarRock?.enter();
    scene.remove(group);camera.layers.disable(layer);
    for(const [r,b] of cache)release(r,b);
    actors.traverse(m=>{if(m.isMesh){m.dispose();m.geometry.dispose();m.material.dispose();}});
    models?.dispose();
  }
  return {tick,dispose};
}
