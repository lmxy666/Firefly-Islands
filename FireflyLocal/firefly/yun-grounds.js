import {fair,shrines} from './yun.js';
import {suspendedTrails} from './yun-walkways.js';
import {yunOld,flights,noise} from './yun-map.js';
import {separation,insideHouse} from './house-joins.js';
import {ridgeRoof} from './yun-passage.js';
import {quadPaint,joinery,red,tile,gold,pale,white,jade,lapis,umber,lantern,shade,green,LIME,TIMBER,GILT} from './yun-timber.js';
const {PI,sin,cos,min,max,hypot,abs,round,ceil}=Math,tau=2*PI;

const rose=[.83,.32,.26],porcelain=[.94,.95,.94];
const corner=(u,v,a)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a)];
function plaza(bake,terrain){
  const ground=terrain.blocks.surfaceHeight;
  // Distinct ink colours for the bands of a flush stone mosaic. Use the
  // local surface for every vertex, including rotated or terraced sites.
  function medallion(at,r){
    const n=16;
    const p=(i,d,y)=>at(sin(tau*i/n)*d*r,cos(tau*i/n)*d*r,y);
    for(let i=0;i<n;i++){
      const v=i+1;
      const band=(x,z,c)=>bake([p(i,x,.134),p(v,x,.134),p(v,z,.134),p(i,z,.134)],c,LIME);
      band(.042,.34,gold);band(.34,.927,white);band(.93,1,jade);
      if(i%2===0){
        bake([p(i,.18,.181),p(v,.54,.181),p(i,.91,.181),p(i-1,.54,.181)],i%4?lapis:jade);
        bake([p(i,.38,.207),p(i+.41,.58,.207),p(i,.76,.207),p(i-.41,.58,.207)],gold);
      }
    }
  }
  return function patio(x,z,dx,dz,w,L,tag=0){
    const at=(u,v,y)=>{const a=x+u*dx-v*dz,b=z+u*dz+v*dx;return [a,ground(a,b)+y,b]};
    const across=max(3,ceil(w/1.92)),along=max(3,ceil(L/2.3));
    function edge(u,v,h){return at(w*(u/across-.5),L*(v/along-.5),h)}
    for(let i=0;i<across;i++)for(let j=0;j<along;j++){
      const outside=i*j===0||i===across-1||j===along-1;
      const tint=outside?jade:white;
      const lift=outside?.131:.086;
      bake([edge(i,j,lift),edge(i,j+1,lift),edge(i+1,j+1,lift),edge(i+1,j,lift)],
        shade(tint,.978+.07*noise(i*197+j+tag)),LIME,.03);
    }
    const corner=(u,v)=>at(w*u*.5,L*v*.5,.16);
    const {rod}=joinery(bake);
    for(const k of [-1,1]){
      rod(Array.from({length:along+1},(_,j)=>corner(.917*k,j*2/along-1)),.076,gold);
      rod(Array.from({length:across+1},(_,i)=>corner(i*2/across-1,.917*k)),.076,gold);
    }
    medallion(at,min(w,L)*.31);
  };
}

// A buildable court needs an overlapping frontage on both buildings, room
// for paving and a gentle grade. Avoid putting paving on a lake or an
// unrelated building. The gallery routine is shared with interior routing.
export function courtSites(houses,terrain){
  const flat=houses.filter(h=>!h.form.support&&!h.form.stilts&&h.form.hall!=='noHall');
  const sites=[];
  for(let i=0;i<flat.length;i++)for(let j=i+1;j<flat.length;j++){
    const a=flat[i],b=flat[j];
    if(hypot(a.x-b.x,a.z-b.z)>a.foot+b.foot+28||abs(a.baseWorld-b.baseWorld)>3.5)continue;
    const {gap,nx,nz}=separation(a,b);
    if(gap<5.18||gap>27)continue;
    const front=([x,z])=>x*nx+z*nz,side=([x,z])=>z*nx-x*nz;
    const B=max(...b.corners.map(front));
    const lo=max(min(...b.corners.map(side)),min(...a.corners.map(side)));
    const hi=min(max(...b.corners.map(side)),max(...a.corners.map(side)));
    if(hi-lo<7.42)continue;
    const C=B+gap*.5,M=.5*(lo+hi),x=C*nx-M*nz,z=C*nz+M*nx;
    const w=gap-.43,L=min(23,hi-lo-.9);
    const y=terrain.blocks.surfaceHeight(x,z);
    const corners=[[-1,1],[1,1],[-1,-1],[1,-1],[0,0],[0,1],[0,-1],[1,0],[-1,0]];
    let free=true;
    for(const [p,q] of corners){
      const u=x+.5*(p*w*nx-q*L*nz),v=z+.5*(p*w*nz+q*L*nx);
      if(terrain.edge(u,v)<1.7||terrain.water.at(u,v)<1.3||abs(terrain.blocks.surfaceHeight(u,v)-y)>1.58||
        flat.some(r=>r!==a&&r!==b&&insideHouse(r,u,v,.12))){free=false;break}
    }
    if(!free||sites.some(d=>hypot(d.x-x,d.z-z)<min(w,L)*.5+.4*min(d.w,d.L)))continue;
    sites.push({x,z,y,dx:nx,dz:nz,w,L});
  }
  return sites;
}

export function gate(ink,x,z,y,k,wide){
  const at=(u,t,v)=>[x+k*u,y+k*t,z+k*v],{box,post,rod,bracket,silk}=joinery(ink,at);
  const p=8.61,W=17.2;
  const line=(x,y,w,h,d,c,m)=>box(x,y,0,w,h,d,c,m);
  for(const sign of [-1,1]){
    for(const [u,h] of wide?[[p,17.2],[W,13.3]]:[[p,17.2]]){
      const a=sign*u;
      line(a,-3.6,2.58,4.65,2.68,pale);
      line(a,.97,2.25,.48,2.41,lapis);
      post(a,1.22,0,h-1.22,.84,red,10,.679);
      for(const y of [1.46,2.08,h-3.41])post(a,y,0,.21,.91,gold,10);
      bracket(a,h-.24,0,1.03);
      box(a,h-2.7,0,2.38,.62,2.03,jade);
      line(a,h-1.94,3.06,.37,2.68,gold);
    }
    rod([[p*sign,9.3,0],[sign*(p-1.1),10.6,0],[sign*(p-4.2),12.44,0]],.34,red);
    silk(sign*5.68,12.34,1.08,1.15);
    if(wide){
      const off=sign*(W+p)*.5;
      line(off,9.6,8.9,1.18,1.36,red);
      line(off,10.68,8.86,.41,1.53,gold);
      line(off,11.04,8.86,1.78,1.24,jade);
      for(let i=-2;i<=2;i++)line(off+i*1.14,11.41,.25,.89,1.42,white);
      ridgeRoof(ink,(u,h,v)=>at(u+off,h,v),12.74,6.25,3.35,2.6,jade);
      silk(sign*(W-1.81),9.87,.75,.77);
    }
  }
  line(0,12.06,19,.69,1.68,red);
  line(0,12.78,19,.29,1.74,gold);
  line(0,13.12,19,2.33,1.29,lapis);
  line(0,15.46,19,.45,1.79,jade);
  line(0,15.93,22,.68,2.12,red);
  for(const side of [-1,1]){
    box(0,12.87,side*1.03,10.2,2.91,.33,gold);
    box(0,13.07,side*1.25,9.76,2.53,.22,lapis);
    for(let i=0;i<4;i++)box(side*(5.52+.65*i),13.47,0,.27,1.59,1.55,gold);
  }
  ridgeRoof(ink,at,16.56,12.29,4.2,4.18,tile);
}

export function merchant(ink,x,z,y,a,i){
  const at=(u,h,v)=>{const [dx,dz]=corner(u,v,a);return [x+dx,y+h,z+dz]};
  const {box,post,silk}=joinery(ink,at),paint=i%2?rose:jade;
  box(0,-1,0,9,1.26,6,pale);
  box(0,.18,1.73,8.1,1.86,1.57,umber);
  box(0,2,1.73,8.64,.21,1.96,gold);
  box(0,2.16,1.73,8.55,.146,1.88,paint);
  for(const k of [-1,1]){
    box(k*4,.14,0,.36,6.04,.38,red);
    box(k*3.1,.26,-2.1,.32,4.82,.28,red);
    silk(3.63*k,6.27,2.54,.69);
  }
  for(let k=-2;k<=2;k++){
    const o=k*1.39;
    if((i+k)%2){
      for(let j=0;j<4;j++){
        box(o,2.33+.235*j,1.72,1.3,.242,.81,j%2?white:jade);
        box(o,2.36+j*.235,2.14,1.14,.172,.038,j%2?rose:pale);
      }
    }else{
      const r=k%2?.38:.56;
      post(o,2.29,1.73,.51,.31,porcelain,7,r);post(o,2.8,1.73,.44,r,jade,7,.36);
      post(o,3.23,1.73,.45,.35,porcelain,7,.17);post(o,3.65,1.73,.083,.219,gold,7);
    }
  }
  box(0,5.7,0,9.45,.65,2.67,red);
  for(let k=-4;k<=4;k++){
    box(k*1.02,5.74,2.38,1,.72+.23*sin(k*.7),.17,k%2?white:paint);
  }
  ridgeRoof(ink,at,6.31,5.55,3.26,1.92,paint);
}

// Real lettering on the timber lintels. One texture, drawn once for every
// gate in the scene. Text is applied to both sides in reading order.
function plaques(game){
  const T=game.THREE,sheet=document.createElement('canvas');
  sheet.width=512;sheet.height=128*shrines.length;
  const c=sheet.getContext('2d'),names=['凌霄宝殿','天阶','瑶池胜境','云上仙山','南天门'];
  c.font='bold 98px KaiTi, STKaiti, SimSun, serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffde86';
  names.forEach((title,i)=>[...title].forEach((letter,j)=>c.fillText(letter,256+(j-(title.length-1)*.5)*116,128*i+65)));
  const atlas=new T.CanvasTexture(sheet);atlas.anisotropy=8;
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{...game.light.uniforms,board:{value:atlas}},
    vertexShader:`uniform float uPass;varying vec2 coord;
    void main(){coord=uv;gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D board;varying vec2 coord;uniform float uDusk;
    void main(){vec4 c=texture2D(board,coord);gl_FragColor=vec4(c.rgb*mix(1.,1.41,uDusk),c.a);}`
  });
  const signs=new T.Mesh(new T.BufferGeometry(),mat);
  signs.name='山门题匾';signs.renderOrder=3;signs.frustumCulled=false;game.scene.add(signs);
  return list=>{
    const p=[],u=[],ix=[];
    for(const [x,y,z,k,i] of list)for(const s of [-1,1]){
      const a=p.length/3;
      for(const [b,v] of [[0,0],[1,0],[1,1],[0,1]]){
        p.push(x+s*9.46*k*(b-.5),y+(13.10+v*2.41)*k,z+s*1.39*k);u.push(b,1-(i+1-v)/names.length);
      }
      ix.push(a,a+1,a+2,a,a+2,a+3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
    signs.visible=ix.length>0;signs.geometry.dispose();signs.geometry=g;
  };
}

function stairProfile(terrain){
  const ground=terrain.blocks.surfaceHeight,profile=[];
  for(const [a,b,ya,yb,w,axis=320] of flights){
    if(terrain.trail.at(axis,(a+b)/2)>0)continue;
    const n=ceil((b-a)/2.09),length=(b-a)/n;
    const allowed=Array.from({length:n+1},(_,i)=>a+length*i).every(z=>
      terrain.water.at(axis,z)>1&&abs(ground(axis,z)-ground(axis+w*.93,z))<1.61&&
      abs(ground(axis,z)-ground(axis-w*.93,z))<1.61);
    if(!allowed)continue;
    const ys=Array.from({length:n+1},(_,i)=>ground(axis,a+i*length)+.23);
    profile.push({a,b,w,n,ys,axis});
  }
  return profile;
}

function ceremonialStairs(profile,ink,stops,platforms){
  const {box,rod,post}=joinery(ink);
  for(const {a,b,w,n,ys,axis} of profile){
    const length=(b-a)/n;
    for(let i=0;i<n;i++){
      const z=a+i*length,h=ys[i],h2=ys[i+1];
      box(axis,h-2.06,z+length*.5,w*2,2.06,length+.014,i%2?pale:white);
      box(axis,h-.18,z+length-.06,w*2,.17,.23,shade(pale,.83));
      for(const k of [-1,1]){
        const u=axis+k*w;
        box(axis+k*(w-1.53),h+.014,z+length*.5,.27,.038,length,jade);
        rod([[u,h+.1,z],[u,h2+.1,z+length]],.76,pale);
        rod([[u,h+2.48,z],[u,h2+2.48,z+length]],.34,white);
        if(i%3===0||i===n-1){
          box(u,h-.38,z,1.23,3.25,1.17,white);
          box(u,h+2.86,z,1.56,.47,1.44,jade);
          if(i%6===0||i===n-1){
            post(u,h+3.3,z,1.52,.65,lantern,8,.65);
            post(u,h+4.8,z,.26,1.03,gold,8,.88);
            post(u,h+5.05,z,.68,1.05,lapis,8,.18);
            post(u,h+5.72,z,.41,.24,gold,8,.11);
          }else post(u,h+3.32,z,.94,.57,gold,8,.116);
          stops.push([u,z,1.12]);
        }
      }
      platforms.push({x:axis,z,dx:0,dz:1,y:h,width:w+.21,length});
    }
  }
  return profile;
}

export function groundWorks(game,make,simulation){
  const {terrain,garden}=game,ground=terrain.blocks.surfaceHeight;
  const trails=yunOld?null:suspendedTrails(terrain,make('悬崖栈道 · 云亭'));
  if(trails){
    terrain.highWalk=trails;
    if(simulation)simulation.highWalk=trails;
  }
  const sign=plaques(game),bake=make('天街 · 石阶与山门'),stone=make('庭院 · 莲纹石坪');
  let last='',courts='',active,streetMasks=[],streetStops=[],boardwalk;
  let paving=new Map();
  return function sync(reset=false){
    const houses=garden.beds.sheds.shown||[];
    if(houses===active&&!reset)return;
    active=houses;
    const low=houses.filter(h=>!h.form.support);
    const free=(x,z,r)=>terrain.edge(x,z)>1.2&&terrain.water.at(x,z)>.4&&low.every(h=>!insideHouse(h,x,z,r));
    const sites=courtSites(low,terrain);
    const masks=[];
    const signatures=sites.map((s,i)=>{
      const heights=[];
      for(const u of [-.5,-.25,0,.25,.5])for(const v of [-.5,-.25,0,.25,.5]){
        heights.push(ground(s.x+u*s.dx*s.w-v*s.dz*s.L,s.z+u*s.dz*s.w+v*s.dx*s.L));
      }
      return JSON.stringify([s,i,heights]);
    });
    const key=signatures.join('|'),again=key!==courts;
    // Each court has its own site, grade and tint. A new gallery on one
    // peak can reuse the stonework of untouched neighbourhoods.
    const faces=[],next=new Map();
    for(const [i,{x,z,y,dx,dz,w,L}] of sites.entries()){
      if(again){
        const mark=signatures[i];
        let patch=paving.get(mark);
        if(!patch){
          patch=[];
          plaza(quadPaint(patch),terrain)(x,z,dx,dz,w,L,i);
        }
        next.set(mark,patch);
        for(const q of patch)faces.push(q);
      }
      masks.push({x:x-dx*w*.5,z:z-dz*w*.5,dx,dz,width:L*.5,length:w,y:y-6.1});
    }
    if(again){stone(faces);paving=next;courts=key;}
    terrain.yunCourts=sites;
    const arches=[],booths=[];
    for(const [i,[x,z]] of shrines.entries()){
      if(!free(x,z,9)||terrain.trail.at(x,z)>.6)continue;
      const wide=i===0||i===4;
      const k=i===0?1.24:i===4?1.11:.89;
      if([-1,1].some(s=>!free(x+s*k*8.61,z,1.76)||wide&&!free(x+s*k*17.2,z,1.74)))continue;
      const y=ground(x,z);
      arches.push([x,y,z,k,i,wide]);
    }
    for(const [i,[x,z,a]] of fair.entries())if(free(x,z,4.26)&&terrain.trail.at(x,z)<9)
      booths.push([x,z,ground(x,z),a,i]);
    const profile=stairProfile(terrain),status=JSON.stringify([arches,booths,profile]);
    const streetChanged=status!==last;
    if(!streetChanged&&!again&&!reset)return;
    // The stairs, market and gates have no dependency on courtyard tiles.
    // Only reupload them when their own placement or grade changed.
    if(streetChanged){
      last=status;
      const quads=[],ink=quadPaint(quads);
      streetMasks=[];streetStops=[];
      for(const [x,y,z,k,i,wide] of arches){
        gate(ink,x,z,y,k,wide);
        for(const s of [-1,1])for(const v of wide?[8.61,17.2]:[8.61]){
          const a=x+k*v*s;
          streetStops.push([a,z,1.32*k+1.17]);
          streetMasks.push({x:a,z:z-1.4,dx:0,dz:1,y,width:1.5,length:2.8});
        }
      }
      for(const [x,z,y,a,i] of booths){
        merchant(ink,x,z,y,a,i);
        streetStops.push([x,z,5.56]);streetMasks.push({x,z:z-3.4,dx:0,dz:1,width:3.9,length:6.8,y});
      }
      terrain.yunStairs=ceremonialStairs(profile,ink,streetStops,streetMasks);
      sign(arches);bake(quads);
    }
    const section=trails?.rebuild();
    if(streetChanged||section?.piers!==boardwalk?.piers){
      terrain.yunStops=streetStops.concat(section?.piers||[]);
    }
    boardwalk=section;
    terrain.yunMasks=masks.concat(streetMasks,section?.pads||[]);
    if(simulation)Object.assign(simulation,{yunStops:terrain.yunStops,yunMasks:terrain.yunMasks,yunStairs:terrain.yunStairs});
  };
}