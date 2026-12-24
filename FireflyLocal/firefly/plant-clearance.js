import {yun} from './yun-map.js';
import {palaceRise} from './yun-towers.js';
import {capital} from './elf.js';
import {isPlatform,platformSurfaces} from './architecture.js';
// A footprint stores the low and high world Y of solid architecture. The
// margin includes half a texel diagonal so rotated edges never have pinholes.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function footprint(h){
  const f=h.form;
  return [h.x,h.z,h.baseWorld,h.yaw,f.w,f.d,f.wall,f.roof,f.crown,f.type,!!(f.stilts||f.support),yun?palaceRise(f):0];
}
// A previous field, when supplied, is owned by this instance. Only the
// rectangle where a blocker appeared, moved or disappeared needs clearing.
// Keep the same world-to-texel mapping as a complete rebuild, including
// changes to the outermost boundary of a village.
export function clearanceField(houses,segments,platforms=[],previous=null,margin=0){
  const shapes=[];
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  function add(key,x,z,rx,rz,range){
    shapes.push({key,x,z,rx,rz,range});
    x0=Math.min(x0,x-rx);x1=Math.max(x1,x+rx);
    z0=Math.min(z0,z-rz);z1=Math.max(z1,z+rz);
  }
  for(const h of houses){
    const f=h.form,round=f.type==='round',c=Math.cos(h.yaw),s=Math.sin(h.yaw);
    const eave=h.baseWorld+f.wall,low=f.stilts||f.support?h.baseWorld-.85:-1024;
    const radius=Math.hypot(f.w,f.d)+2;
    const topper=yun?palaceRise(f):0;
    add('h'+JSON.stringify(footprint(h)),h.x,h.z,radius,radius,(x,z,pad)=>{
      const u=Math.abs(c*x-s*z),v=Math.abs(s*x+c*z);
      const side=round?Math.hypot(x,z)-f.w:Math.max(u-f.w,v-f.d);
      if(side>pad+(f.roof?1.24:.5))return;
      // Both negative values represent solid ground. Mark the inset
      // footprint separately so the walking camera can hide terrain above
      // the floor without cutting away the garden or a stilt underpass.
      const bottom=low===-1024&&side< -pad ? -2048 : low;
      if(!f.roof)return [bottom,eave+Math.max(1.7,topper+.38)];
      const w=f.w+1.15,d=f.d+1.15;
      const taper=round?(Math.hypot(x,z)-pad)/w:
        Math.max((u-pad)/w,((v-pad)/d-f.crown)/Math.max(.02,1-f.crown));
      const slope=round?1-.49*f.crown:1;
      return [bottom,eave+1+f.roof*clamp(1-taper/slope,0,1)];
    });
  }
  for(const d of platforms){
    const {x,z,dx,dz,stair}=d,length=d.length+(stair?.run||0);
    const extent=length+d.width+2;
    add('p'+JSON.stringify(d),x,z,extent,extent,(u,v,pad)=>{
      const t=u*dx+v*dz,s=u*dz-v*dx;
      if(t< -pad||t>length+pad)return;
      const deck=t<=d.length+pad&&Math.abs(s)<=d.width+.58+pad;
      if(deck||stair&&Math.abs(s-stair.u)<stair.half+pad)return [-1024,d.y+7.6];
    });
  }
  for(const {a,b,width} of segments){
    const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz;
    add('s'+JSON.stringify([a.x,a.z,a.top,b.x,b.z,b.top,width]),(a.x+b.x)/2,(a.z+b.z)/2,Math.abs(dx)/2+width+1,Math.abs(dz)/2+width+1,(x,z,pad)=>{
      const t=l2?clamp(.5+(x*dx+z*dz)/l2,0,1):0;
      if((x+(.5-t)*dx)**2+(z+(.5-t)*dz)**2>(width+pad)**2)return;
      return [-1024,a.top+t*(b.top-a.top)+.28];
    });
  }
  if(!shapes.length)return {data:new Float32Array(2),w:1,h:1,x0:0,z0:0,pitch:1,maxY:-1024};
  let pitch=Math.max(.4,(x1-x0)/1018,(z1-z0)/1018),w,h;
  // Reserve a small border at the original texel pitch. Even if a new villa
  // extends beyond its neighbours the existing grid stays perfectly still.
  const p=previous;
  if(margin&&p?.rects&&p.pitch<=pitch*1.13&&
     x0>p.x0+2*p.pitch&&z0>p.z0+2*p.pitch&&
     x1<p.x0+(p.w-2)*p.pitch&&z1<p.z0+(p.h-2)*p.pitch){
    ({pitch,w,h,x0,z0}=p);
  }else{
    const border=2+margin;
    x0=(Math.floor(x0/pitch)-border)*pitch;
    z0=(Math.floor(z0/pitch)-border)*pitch;
    w=Math.ceil((x1-x0)/pitch)+border;
    h=Math.ceil((z1-z0)/pitch)+border;
  }
  const pad=.22+pitch*.71;
  const use=previous?.rects&&previous.x0===x0&&previous.z0===z0&&previous.pitch===pitch&&previous.w===w&&previous.h===h;
  const data=use?previous.data:new Float32Array(w*h*2);
  let maxY=-1024;
  let xMin=use?w:0,xMax=use?0:w,zMin=use?h:0,zMax=use?0:h;
  const rects=new Map();
  function dirty(r){
    xMin=Math.min(xMin,r.left);xMax=Math.max(xMax,r.right);
    zMin=Math.min(zMin,r.back);zMax=Math.max(zMax,r.front);
  }
  for(const {key,x,z,rx,rz} of shapes){
    if(use&&previous.rects.has(key)){
      rects.set(key,previous.rects.get(key));
      continue;
    }
    const left=Math.max(0,Math.floor((x-rx-x0)/pitch)-1),right=Math.min(w,Math.ceil((x+rx-x0)/pitch)+1);
    const back=Math.max(0,Math.floor((z-rz-z0)/pitch)-1),front=Math.min(h,Math.ceil((z+rz-z0)/pitch)+1);
    const r={left,right,back,front,top:-1024};
    rects.set(key,r);
    if(use)dirty(r);
  }
  if(use){
    for(const [key,r] of previous.rects)if(!rects.has(key))dirty(r);
    if(xMin<xMax)for(let j=zMin;j<zMax;j++)data.fill(0,2*(j*w+xMin),2*(j*w+xMax));
  }
  for(const {key,x,z,range} of shapes){
    const r=rects.get(key);
    const left=Math.max(xMin,r.left),right=Math.min(xMax,r.right),
      back=Math.max(zMin,r.back),front=Math.min(zMax,r.front);
    maxY=Math.max(maxY,r.top);
    if(back>=front||left>=right)continue;
    for(let j=back;j<front;j++)for(let i=left;i<right;i++){
      const interval=range(x0+(i+.5)*pitch-x,z0+(j+.5)*pitch-z,pad);
      if(!interval)continue;
      const k=2*(j*w+i),[lo,hi]=interval;
      const used=data[k]<data[k+1];
      data[k]=used?Math.min(lo,data[k]):lo;
      data[k+1]=used?Math.max(hi,data[k+1]):hi;
      r.top=Math.max(r.top,hi);
    }
    maxY=Math.max(maxY,r.top);
  }
  return {data,w,h,x0,z0,pitch,maxY,rects};
}

export function plantClearance(T,terrain){
  const bounds=new T.Vector4(),map={value:null},top={value:-1024};
  let lastHouses,lastWalls,lastPorts,lastPads,lastBridges,lastCourt,lastShape,previous;
  function sync(beds){
    const houses=beds.sheds.shown,fences=beds.fences;
    if(houses===lastHouses&&fences.surfaceVersion===lastWalls&&lastPorts===terrain.airports?.version
        &&lastCourt===terrain.yunMasks&&lastPads===terrain.grovePads&&lastBridges===terrain.bridges?.version)return;
    lastCourt=terrain.yunMasks;lastPads=terrain.grovePads;lastBridges=terrain.bridges?.version;
    const segments=[];
    for(const r of fences.records){
      const stone=r.style==='stone',layout=fences.laid(r);
      const points=layout.posts.map(p=>{
        if(!p)return null;
        const lift=terrain.blocks.elevation.at(p.x,p.z);
        return {x:p.x,z:p.z,top:p.top+lift+(stone?1.24:.1)};
      });
      for(const [i,a] of points.entries()){
        if(!a)continue;
        const b=points[(i+1)%points.length];
        // Generated bays come in pairs, including the space under the arch.
        // Reserve that headroom as well so trees cannot fill the doorway.
        const span=b&&(layout.links[i]||layout.bays&&i%2===0);
        if(span&&layout.bays&&!layout.links[i]&&!stone){
          const rise=Math.max(0,8.85-r.height);
          segments.push({a:{...a,top:a.top+rise},b:{...b,top:b.top+rise},width:.7});
        }else segments.push({a,b:span?b:a,width:stone?1.28:.6});
      }
    }
    const platforms=[...(terrain.yunMasks||[])];
    for(const door of beds.sheds.doors?.flat()||[]){
      if(!door.run)continue;
      platforms.push({x:door.x,z:door.z,dx:door.nx,dz:door.nz,y:door.y,
        width:door.half??door.width,length:door.run+1.7});
    }
    const batch=beds.sheds.walkBatch?.();
    for(const [i,m] of (batch?.models||[]).entries()){
      const h=batch.shown[i];
      if(h.form.support||h.form.stilts)continue;
      for(const a of m.mounts||[])if(isPlatform(a.item.kind))platforms.push(...platformSurfaces(h,a));
    }
    lastPorts=terrain.airports?.version;
    for(const port of terrain.airports?.ports.values()||[])platforms.push({x:port.x,z:port.z-8,y:port.y,dx:0,dz:1,width:12,length:16});
    {
      // Keep the canopy high above a bridge. Only the deck, steps and the
      // low vegetation in their immediate headroom share the clearance mask.
      for(const r of terrain.bridges?.records||[]){
        const dx=r.b.x-r.a.x,dz=r.b.z-r.a.z,length=Math.hypot(dx,dz);
        if(!length)continue;
        const y=Math.max(...[r.a,r.b].map(p=>terrain.blocks.surfaceHeight(p.x,p.z)))+3;
        platforms.push({x:r.a.x,z:r.a.z,dx:dx/length,dz:dz/length,length,width:r.royal?11:5.15,y});
      }
    }
    if(capital){
      for(const {a,b,w} of terrain.groveStairs||[]){
        for(let z=a;z<b;z+=4){
          platforms.push({x:320,z,dx:0,dz:1,length:Math.min(4,b-z),width:w+.6,y:terrain.blocks.surfaceHeight(320,z)});
        }
      }
      for(const {x,z,r,stretch} of terrain.grovePads||[]){
        const y=terrain.blocks.surfaceHeight(x,z);
        for(let i=-r;i<r;i+=2)platforms.push({x:x+i,z,dx:1,dz:0,length:2,
          width:stretch*Math.sqrt(Math.max(0,r*r-(i+1)**2)),y});
      }
    }
    // Blockers can move without changing even one fence post. Gate state
    // and instance identity are not part of the solid vegetation mask.
    const key=JSON.stringify([
      houses.map(footprint),
      segments,platforms
    ]);
    lastHouses=houses;lastWalls=fences.surfaceVersion;
    if(key===lastShape)return;
    lastShape=key;
    const field=clearanceField(houses,segments,platforms,previous,72);
    const {data,w,h,x0,z0,pitch,maxY}=field;
    const reuse=data===previous?.data;
    previous=field;
    if(reuse){
      top.value=maxY;
      map.value.needsUpdate=true;
      return;
    }
    const tex=new T.DataTexture(data,w,h,T.RGFormat,T.FloatType);
    tex.magFilter=tex.minFilter=T.NearestFilter;
    tex.needsUpdate=true;
    bounds.set(x0,z0,1/(w*pitch),1/(h*pitch));top.value=maxY;
    map.value?.dispose();map.value=tex;
  }
  return {uniforms:{uPlantField:map,uPlantBounds:{value:bounds},uPlantTop:top},sync};
}

export const fieldShader=`
uniform sampler2D uPlantField;
uniform vec4 uPlantBounds;
uniform float uPlantTop;
bool insideStructure(vec3 p){
  if(p.y>uPlantTop)return false;
  vec2 uv=(p.xz-uPlantBounds.xy)*uPlantBounds.zw;
  if(any(lessThan(uv,vec2(0.)))||any(greaterThanEqual(uv,vec2(1.))))return false;
  vec2 span=texture2D(uPlantField,uv).rg;
  return p.y>span.x && p.y<span.y;
}`;

// End the low spray on the trunk side of a barrier. Clipping only the
// fragments inside the stone would leave detached tips on its far side.
export const branchShader=fieldShader+`
varying float vBough;
float boughReach(vec2 trunk,vec3 p){
  if(p.y>uPlantTop)return 1.;
  vec2 d=trunk-p.xz;
  float r=length(d);
  if(r<1.)return 1.;
  vec2 stepXZ=d*(1.35/r);
  for(int i=1;i<=36;i++){
    float s=float(i)*1.35;
    if(s>=r)break;
    vec2 q=p.xz+stepXZ*float(i);
    if(insideStructure(vec3(q.x,p.y,q.y)))return -s;
  }
  return 1.;
}`;
