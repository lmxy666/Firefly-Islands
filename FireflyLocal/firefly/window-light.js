import {local} from './room-links.js';
import {nocturne} from './night-map.js';
import {lancetColour,lancetPane} from './night-loom.js';
export const transmittedLight=nocturne?lancetColour:'';

// Use surviving exterior glass polygons, including the chords of a bowed
// bay. A window swallowed by another building has no pane to open.
export function apertures(r,model){
  if(!model||r.extra)return [];
  const panes=[],pose=r.pose,base=pose.baseWorld;
  const valid=new Set(r.windows.map(w=>w.id));
  for(const face of model.quads){
    if(face.kind!==6||!valid.has(face.windowId)||face.points.length!==4)continue;
    const [a,b,c,d]=face.points;
    const length=Math.hypot(b[0]-a[0],b[2]-a[2]),h=d[1]-a[1];
    if(length<.84||h<1||Math.abs(c[1]-d[1])>.01||Math.abs(c[0]-b[0])+Math.abs(c[2]-b[2])>.02)continue;
    const nx=(a[2]-b[2])/length,nz=(b[0]-a[0])/length;
    const angle=Math.atan2(nx,nz);
    const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,y=(a[1]+d[1])/2+model.lift;
    if(y+h/2>base+pose.form.wall-.1)continue;
    const q=local(pose,{x,z}),yaw=angle-pose.yaw;
    const depth=r.round?Math.hypot(q.x,q.z)-Math.sqrt(Math.max(1,r.w*r.w-length*length*.25)):
      (Math.abs(Math.sin(yaw))>.5?Math.abs(q.x)-r.w:Math.abs(q.z)-r.d);
    // Ignore panes on the far side of a shared partition.
    if(r.links.some(l=>l.kind==='pass'&&!l.frame.corridor&&
      (q.x-l.x)*Math.sin(l.angle)+(q.z-l.z)*Math.cos(l.angle)>-.35))continue;
    const inset=Math.max(.1,depth)+.86;
    const w=length-.17,height=h-.17;
    panes.push({id:face.windowId,x,z,y,nx,nz,angle,w,h:height,inset,
      localX:q.x-inset*Math.sin(yaw),localZ:q.z-inset*Math.cos(yaw),yaw,
      centre:y-base-.14,split:model.panels?.some(p=>p.bays.some(g=>g.ids.length===1&&g.ids[0]===face.windowId))});
  }
  return panes;
}

export function glazing(T,panes,light,dusk){
  if(!panes.length)return null;
  const pos=[],norm=[],uv=[],indices=[];
  for(const p of panes){
    const i=pos.length/3;
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const x=s*(p.w/2+.07);
      pos.push(p.x+x*p.nz,p.y+t*(p.h/2+.07),p.z-x*p.nx);
      norm.push(p.nx,0,p.nz);uv.push(s,t);
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(indices);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{night:dusk,sun:{value:light.sunDir}},
    vertexShader:`varying vec3 p,n;varying vec2 q;
    void main(){p=position;n=normal;q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 p,n;varying vec2 q;uniform vec3 sun;uniform float night;
    ${transmittedLight}
    void main(){
      vec3 V=normalize(cameraPosition-p);
      vec3 R=reflect(-V,n);
      float edge=smoothstep(.84,1.,max(abs(q.x),abs(q.y)));
      float fresnel=pow(1.-abs(dot(n,V)),3.);
      float shine=pow(max(0.,dot(R,sun)),135.);
      float streak=smoothstep(.965,1.,sin(13.*R.y+R.x*4.));
      vec3 sky=mix(vec3(.57,.8,.91),vec3(.98,.97,.86),.52-.46*R.y);
      sky=mix(sky,vec3(.22,.33,.54),night);
      ${nocturne?lancetPane:'gl_FragColor=vec4(sky+.29*shine+.08*streak,.102+.36*fresnel+.14*edge+.27*shine+.035*streak);'}
    }`});
  const mesh=new T.Mesh(geo,mat);mesh.layers.set(7);mesh.renderOrder=4;
  return mesh;
}

export function windowUniforms(T,panes,light){
  const centres=[],axes=[];
  for(const p of panes.slice(0,16)){
    centres.push(new T.Vector4(p.x,p.y,p.z,p.w*.5));
    axes.push(new T.Vector4(p.nx,p.nz,p.h*.5,Number(p.split)));
  }
  while(centres.length<16){centres.push(new T.Vector4());axes.push(new T.Vector4());}
  return {panes:{value:Math.min(panes.length,16)},windows:{value:centres},axis:{value:axes},
    sun:{value:light.sunDir},power:light.uniforms.uSun,ambient:light.uniforms.uAmb};
}

export const windowLighting=`
        vec3 L=normalize(sun);
        float light=.66+.14*max(0.,dot(N,L))+.115*N.y;
        float daylight=0.,beam=0.;
        ${nocturne?'vec2 frameUV=vec2(0.);float frameHaze=1.;':''}
        for(int j=0;j<16;j++){
          if(j>=panes)break;
          vec3 ray=windows[j].xyz-p;
          vec2 outwards=axis[j].xy;
          float dist=length(ray),deep=dot(ray.xz,outwards);
          if(deep<0.)continue;
          float sky=1.-smoothstep(.4,16.,dist);
          daylight+=sky*(.14+.64*max(0.,dot(N,ray/max(.01,dist))));
          float slope=dot(L.xz,outwards);
          if(slope<.075)continue;
          float t=deep/slope;
          vec3 hit=L*t-ray;
          vec2 delta=abs(vec2(dot(hit.xz,vec2(outwards.y,-outwards.x)),hit.y));
          vec2 bounds=vec2(windows[j].w,axis[j].z);
          float blur=.046+t*.026;
          vec2 edge=1.-smoothstep(bounds-blur,bounds+blur,delta);
          float bars=mix(1.,smoothstep(.0,.09+blur,delta.x),axis[j].w);
          bars*=smoothstep(.0,.075+blur,abs(delta.y-bounds.y*.333));
          float lit=edge.x*edge.y*mix(bars,1.,smoothstep(.1,.52,blur));
          float amount=lit*smoothstep(.075,.35,slope)*(1.-smoothstep(14.,36.,t));
          ${nocturne?`
          if(amount>beam){
            frameUV=vec2(dot(hit.xz,vec2(outwards.y,-outwards.x)),hit.y)/max(bounds,vec2(.01));
            frameHaze=smoothstep(.06,.69,blur);
          }`:''}
          beam=max(beam,amount);
        }
        daylight=min(1.45,daylight);
        float glow=0.;
        for(int j=0;j<4;j++){
          if(j>=lampCount)break;
          if(j<hearth)continue;
          glow=max(glow,1.-smoothstep(.2,13.,distance(p,lamps[j])));
        }
        vec3 c=base*light*mix(vec3(.85+.34*ambient,.84+.34*ambient,.85+.33*ambient),vec3(.37,.42,.57),night);
        vec3 warm=mix(vec3(1.,.61,.29),vec3(1.,.92,.68),smoothstep(.15,.83,L.y));
        float sunlit=beam*max(dot(N,L),0.)*min(1.,power*1.65);
        ${nocturne?`
        // Soft reflected light to keep the vault ribs legible at night.
        c+=base*night*(vec3(.063,.047,.079)+smoothstep(2.,9.,p.y-ground)*vec3(.034,.026,.033)+
          max(-N.y,0.)*vec3(.073,.048,.039));
        if(beam>.002){
          vec3 dye=glassPetals(frameUV);
          float coverage=clamp(.36+.48*max(abs(frameUV.x),abs(frameUV.y)),.35,.89);
          vec3 jewel=mix(dye*1.31,vec3(.98,.526,.647),frameHaze*.71);
          vec3 spill=mix(warm,jewel,coverage);
          float moon=beam*max(dot(N,L),0.)*night;
          c+=(base+.17)*spill*(.91*sunlit+.47*moon);
        }`:'c+=base*warm*sunlit*.83;'} 
        c+=base*vec3(.98,.66,.32)*glow*glow*(.49+1.35*night);
        c+=base*vec3(.32,.35,.39)*daylight*(1.-night*.78);
        // Diffuse light returned from the oak floor and sky-facing surfaces.
        c+=base*vec3(.14,.088,.047)*(1.-smoothstep(0.,9.,p.y-ground))*(1.-N.y)*(.45+daylight)*(1.-.8*night);
        if(timber||abs(mode-1.)<.5){
          vec3 view=normalize(cameraPosition-p);
          vec3 H=normalize(L+view);
          float sheen=pow(max(0.,dot(N,H)),21.)*(.18+.82*beam);
          c+=vec3(.14,.117,.088)*sheen*(1.-.83*night);
        }
`;
