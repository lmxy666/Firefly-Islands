// The same stone vocabulary is used by the abbey, editable houses, bridges,
// galleries, clockwork wings and crypt. Dimensions stay in building units.
import {localPaint,quadPaint,joinery,shade} from './yun-timber.js';
export {joinery,quadPaint,shade};
export const {PI:pi,sin,cos,min,max,abs,hypot}=Math;
export const tau=2*pi;
export const SLATE=17.03,IRON=17.13,PAVER=17.155,BROCADE=17.172,GOLD=17.21,STONE=17.29,ROCK=17.36,
  VOTIVE=17.42,ROSE=17.455,PANE=17.48;
export const ash=[.427,.406,.512],bone=[.774,.729,.69],plinth=[.273,.252,.354],slate=[.187,.162,.274],
  lead=[.141,.119,.207],merlot=[.417,.088,.175],claret=[.71,.111,.205],brass=[.885,.595,.328],
  candle=[1,.543,.195],opal=[.133,.861,1],ruby=[1,.146,.271],iris=[.64,.247,.892],paper=[.913,.818,.71];
// Two tangent arcs meet at a ridge. Several concentric courses share the
// same foot, so a door, a window and a viaduct read as one style.
export function ogive(u){
  const x=abs(u);
  return Math.sqrt(max(0,(4-(x+1)*(x+1))/3));
}
export function arch(ink,pt,x,y,z,r,h,w,d,color=ash,kind=STONE,n=12,open=true){
  const p=(t,k,v)=>pt(x+t*(r+k*w),y+ogive(t)*(h+k*w*1.24),z+v*d);
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1;
    ink([p(a,0,1),p(b,0,1),p(b,1,1),p(a,1,1)],color,kind,(i%3-1)*.022);
    if(!open)continue;
    ink([p(a,0,0),p(b,0,0),p(b,0,1),p(a,0,1)],color,kind,-.086);
    ink([p(a,1,1),p(b,1,1),p(b,1,0),p(a,1,0)],color,kind,.045);
    ink([p(b,0,0),p(a,0,0),p(a,1,0),p(b,1,0)],color,kind);
  }
}
export function needle(join,x,y,z,r,h,colour=slate,lit=false,metal=brass){
  const {post}=join;
  post(x,y,z,.095*h,r*1.25,ash,6,r*1.09,STONE);
  post(x,y+.095*h,z,.35*h,r*.927,lit?candle:plinth,6,r*.843,lit?VOTIVE:STONE);
  post(x,y+.445*h,z,.043*h,r*1.19,metal,6,r*1.1,GOLD);
  post(x,y+.488*h,z,.512*h,r*1.13,colour,6,.043*r,IRON);
}
// The rosette is a twelve-petal leaded oculus. Radial tracery is baked in
// the glass shader, with an actual stepped surround and quatrefoil bosses.
export function roseWindow(ink,at,x,y,z,r,k=ROSE,glass=ruby,n=24){
  const pt=(a,b,d)=>at(x+r*cos(a)*b,y+r*sin(a)*b,z+r*d);
  const uv=a=>[cos(a),sin(a)];
  for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n;
    ink([pt(a,1,.113),pt(b,1,.113),pt(b,.002,.113),pt(a,.002,.113)],glass,k,0,[uv(a),uv(b),[0,0],[0,0]]);
    for(const [u,v,s,t,c,m] of [[1,1.066,.112,.149,lead,IRON],[1.066,1.17,.149,.185,bone,STONE],[1.17,1.224,.185,.06,brass,GOLD],[1.224,1.227,.06,-.146,ash,STONE]]){
      ink([pt(b,u,s),pt(a,u,s),pt(a,v,t),pt(b,v,t)],c,m,.014*cos(5*a));
    }
    if(i%3===0)ink([pt(a-.085,1.12,.192),pt(a,1.04,.197),pt(a+.085,1.12,.192),pt(a,1.24,.216)],brass,GOLD);
  }
}
export function ironTorch(join,x,y,z,k=1,shade=candle){
  const {post}=join;
  post(x,y,z,k*.35,k*.64,brass,6,k*.49,GOLD);
  post(x,y+k*.35,z,k*1.67,k*.46,shade,6,k*.64,VOTIVE);
  post(x,y+k*2.02,z,k*.27,k*.85,brass,6,k*.8,GOLD);
  post(x,y+k*2.29,z,k*.94,k*.82,lead,6,k*.041,IRON);
}
export function cathedralDoor({point,face,s,doorWidth:w,spring:h,f}){
  const ink=localPaint(face),at=(x,y,z)=>point(s+x,y,z),join=joinery(ink,at);
  const {box}=join;
  const tip=min(f.wall-h-1.18,w*1.56);
  for(const side of [-1,1]){
    const x=side*(w+.58);
    box(x,.05,.44,1.13,h,.76,plinth,STONE);
    box(x,.0,.664,1.47,1.42,.95,ash,STONE);
    box(x,h-.57,.583,1.53,.612,1.05,bone,STONE);
    box(x,1.42,.89,.26,h-1.82,.26,brass,GOLD);
    if(f.wall>13)ironTorch(join,x,h+.19,1.01,.69);
  }
  if(tip>w*.94){
    arch(ink,at,0,h,.29,w+.19,tip,.865,.694,bone,STONE,12);
    arch(ink,at,0,h,.942,w+.17,tip,.18,.24,brass,GOLD,12,false);
    const y=h+tip;
    ink([at(-.63,y+.31,1.21),at(0,y-.44,1.26),at(.63,y+.31,1.21),at(0,y+.89,1.29)],ruby,VOTIVE);
  }
}
function buttress(ink,at,H,ratio,large){
  const join=joinery(ink,at),{post,box,rod}=join;
  // Depth beyond the wall is kept above head height except for the
  // separately indexed pier. Round pillars have a stepped chamfered base.
  const top=H*.76;
  const r=large?1.09:.67;
  box(0,.1,.4,r*1.4,H-.31,r*.86,ash,STONE);
  box(0,.12,.57,r*1.81,1.72,r*1.25,plinth,STONE);
  box(0,1.82,.59,r*1.61,.33,r*1.25,bone,STONE);
  box(0,H-2.13,.57,r*1.71,.9,r*1.36,plinth,STONE);
  box(0,H-1.22,.6,r*1.69,.27,r*1.32,brass,GOLD);
  if(!large)return;
  const z=ratio,y=H*.58;
  post(0,-1.8,z,3.71,1.65,plinth,8,1.32,STONE);
  post(0,1.91,z,y-1.91,1.17,ash,8,.94,STONE);
  post(0,y,z,1.01,1.43,bone,8,1.61,STONE);
  needle(join,0,y+1.01,z,1.18,H*.55,lead,true);
  for(const side of [-1,1]){
    const path=[];
    for(let i=0;i<=6;i++){
      const t=i/6,d=(1-t)*z+.61*t;
      path.push([side*.337,y-4.51+Math.sqrt(1-(1-t)**2)*(top-y+4.63),d]);
    }
    rod(path,.483,ash,STONE);
  }
  rod([[0,y+.33,z],[0,top+1.43,.22]],.81,bone,STONE);
  rod([[0,y+.85,z],[0,top+2.04,.22]],.41,plinth,STONE);
}
export function gothicFront({idx,L,f,point,face,round,entries,doorWidth,clearBay,outerPier}){
  const ink=localPaint(face),H=f.wall,at=(x,y,z)=>point(x,y,z);
  const temple=['abbey','keep','library','wing','belfry','chapel'].includes(f.noctis);
  const join=joinery(ink,at);
  const ribs=round?max(6,Math.round(L/9)):0;
  const posts=round?Array.from({length:ribs},(_,i)=>L*(i+.5)/ribs):
    L>=28&&idx%2===1?[1.03,L*.34,L*.66,L-1.03]:[.99,L-.99];
  for(const x of posts){
    if(entries.some(v=>abs(v-x)<doorWidth+1.42)||!clearBay(x,1,1.2))continue;
    const depth=min(7.22,max(5.46,H*.3));
    const large=!round&&!f.support&&!f.stilts&&H>=16&&idx%2===1&&
      (temple||!f.noctis&&H>=18)&&outerPier(x,depth);
    buttress(ink,(u,y,z)=>at(x+u,y,z),H,depth,large);
    if(!f.roof||temple&&!round)needle(join,x,H-.95,.61,round?.66:.88,temple?8.1:5.14,slate,x<L*.53);
  }
  // Blind arcades on broad masonry bays with no glazing or door.
  if(!round&&idx%2&&L>13){
    const count=max(2,Math.round(L/6.56));
    for(let j=0;j<count;j++){
      const x=L*(j+.5)/count,r=min(2.06,L/count*.31),bottom=max(2.91,H*.199);
      if(!clearBay(x,H*.46,r+.18)||!clearBay(x,bottom,r))continue;
      const shoulder=H-4.86;
      if(shoulder<bottom+1.2)continue;
      for(const side of [-1,1])join.box(x+side*(r+.1),bottom,.27,.225,shoulder-bottom,.32,plinth,STONE);
      arch(ink,at,x,shoulder,.38,r,2.61,.23,.1,plinth,STONE,8,false);
      if(temple||j%2===0){
        const k=temple?.75:.48;
        join.box(x,bottom+.61,.259,k,shoulder-bottom-1.3,.21,amberAt(j),VOTIVE);
        join.box(x,bottom+.43,.344,k+.47,.23,.38,bone,STONE);
        join.box(x,shoulder-.75,.321,k+.22,.56,.29,brass,GOLD,.15);
      }
    }
  }
  function amberAt(i){return f.noctis==='library'?i%2?iris:opal:i%3?candle:ruby}
  // An actual cornice follows the curve of a tower. It is one continuous
  // moulding instead of thousands of disconnected brick relief meshes.
  const n=round?32:1;
  for(let i=0;i<n;i++){
    const a=L*i/n,b=L*(i+1)/n;
    const band=(lo,hi,d,c,k)=>ink([at(a,lo,d),at(b,lo,d),at(b,hi,d),at(a,hi,d)],c,k);
    band(H-1.14,H-.34,.36,plinth,STONE);
    band(H-.52,H-.35,.41,brass,GOLD);
    band(H-.33,H+.131,.452,ash,STONE);
    if(!f.roof)band(H+.1,H+.61,.46,bone,STONE);
  }
}

// The deck remains a legal support plane. A player can stack another room
// on a flat parapet, then taper its roof into a bell tower.
export function gothicRail(point,face,L,f){
  const ink=localPaint(face),join=joinery(ink,point),H=f.wall;
  const n=max(3,Math.round(L/4.4)),w=L/n;
  for(let i=0;i<n;i++){
    const s=w*(i+.5);
    join.box(s,H+.31,.12,w*.86,.47,.66,plinth,STONE);
    join.box(s,H+.78,.14,w*.52,.94,.75,ash,STONE,.81);
    join.box(s,H+1.72,.12,w*.46,.16,.79,bone,STONE);
    if(i%2===0)join.post(s,H+1.88,.24,1.18,.38,lead,5,.015,IRON);
  }
}
export function vaultRoof(f,face,eave,end){
  const round=f.type==='round',ink=localPaint(face),join=joinery(ink);
  const {post,rod,box}=join,wall=f.wall+.11,top=wall+f.roof,r=f.roof||1;
  const grand=f.noctis==='abbey'||f.noctis==='library'||f.noctis==='spire';
  const ridge=round?0:abs(end[0][2]);
  const n=eave.length;
  for(let i=0;i<n;i++){
    const k=(i+1)%n,a=eave[i],b=eave[k],c=end[k],d=end[i],l=hypot(b[0]-a[0],b[2]-a[2]);
    const along=(et,p,t)=>et.map((v,j)=>v+(p[j]-v)*t);
    const edge=(t,A,B)=>along(A,B,t);
    // A slightly flaring lower edge and a set of silver ridge seams.
    const u=round?min(.28,1.68/r):min(.27,1.43/r),B=edge(u,b,c),A=edge(u,a,d);
    const heel=p=>[p[0]*1.065,p[1]-.38,p[2]*1.065];
    const meta={roofSide:round?0:i};
    const pitch=hypot(a[0]-d[0],a[2]-d[2],r);
    const drift=(l-hypot(d[0]-c[0],d[2]-c[2]))*.5;
    const uv=(p,t)=>[drift*t+(p?l-2*drift*t:0),pitch*t];
    ink([A,B,c,d],slate,SLATE,.02*cos(i*1.7),[uv(0,u),uv(1,u),uv(1,1),uv(0,1)],meta);
    ink([heel(a),heel(b),B,A],slate,SLATE,.04,[uv(0,0),uv(1,0),uv(1,u),uv(0,u)],meta);
    const under=p=>[p[0]*.77,p[1]-.49,p[2]*.77];
    ink([heel(b),heel(a),under(a),under(b)],plinth,IRON);
    if(!round||i%4===0)rod([heel(a),A,d],round?.16:.27,grand?brass:ash,GOLD);
    if(!round||i%8===0){
      const rim=heel(a);
      if(f.roof>8)needle(join,rim[0]*.932,wall-1.38,rim[2]*.932,grand?.79:.52,grand?9.65:5.22,lead,grand);
    }
    if(!round)rod([heel(a),heel(b)],.174,brass,GOLD);
  }
  if(round){
    const y=top;
    post(0,y-.5,0,1,max(.71,f.w*f.crown*.66),plinth,8,.52,IRON);
    post(0,y+.5,0,1.54,.56,brass,6,.31,GOLD);
    post(0,y+2.04,0,1.49,.78,grand?ruby:candle,6,.4,VOTIVE);
    post(0,y+3.53,0,grand?8.18:4.7,.43,brass,6,.014,GOLD);
    if(grand){
      for(const k of [-1,1])rod([[0,y+3.66,0],[k*1.37,y+4.79,0],[k*1.11,y+6.17,0]],.18,brass,GOLD);
    }
  }else{
    box(0,top-.41,0,.74,.52,2*ridge+.57,lead,IRON);
    rod([[0,top+.21,-ridge],[0,top+.21,ridge]],.142,brass,GOLD);
    for(const sign of [-1,1]){
      const reach=(f.d+1.15)*sign;
      needle(join,0,top-.73,sign*ridge,grand?1.12:.56,grand?9.6:5.3,lead,true);
      if(r<7||f.windows?.some(w=>w.surface==='roof'&&w.side===(sign===1?0:2)))continue;
      const high=min(r*.324,f.w*.46);
      const at=(x,h,z)=>[x,h+wall,reach*(1-h/r)+sign*(ridge*h/r+.147+z)];
      const radius=min(high*.616,r*.177,f.w*.353);
      const shade=f.noctis==='library'?opal:f.noctis==='abbey'?ruby:grand?iris:candle;
      roseWindow(ink,at,0,high,.32,radius,ROSE,shade,grand?32:12);
      // Carved lancets outline the transept at night.
      if(grand){
        const j=joinery(ink,at);
        arch(ink,at,0,high,.52,radius*1.247,radius*1.891,.41,.31,bone,STONE,14);
        for(const k of [-1,1])j.box(k*radius*1.28,.46,.73,.46,high,.56,brass,GOLD);
      }
    }
  }
}
export function pointedWindow({seams,left,right,H,depth,bow,strip,panel,roof,headroom}){
  const stone={kind:STONE,facade:ash},pale={kind:STONE,facade:bone},
     lip={kind:IRON,facade:lead},gold={kind:GOLD,facade:brass};
  strip(stone,left-.32,right+.32,-.43,.12,depth-.34,depth+.58,.022);
  strip(gold,left-.36,right+.36,-.17,-.062,depth+.56,depth+.64);
  for(const u of seams){
    strip(lip,u-.125,u+.125,.074,H+.19,depth-.34,depth+.286);
    strip(pale,u-.08,u+.08,.25,H-.47,depth+.25,depth+.365);
    strip(stone,u-.216,u+.216,H-.96,H-.56,depth+.123,depth+.38);
  }
  const at=(x,h,z)=>[x,h,depth+z+bow(x)];
  for(let i=0;i<seams.length-1;i++){
    const a=seams[i],b=seams[i+1],m=(a+b)*.5,r=(b-a)*.5-.144;
    const peak=min(1.21,r*.8),y=H-peak-.061;
    const top=roof?.37:max(.07,min(headroom-.52,.912));
    for(let j=0;j<8;j++){
      const u=j*.25-1,v=u+.25;
      const curve=(u,t,z)=>at(m+u*r,y+(peak+t)*ogive(u),z);
      panel(lip,[curve(u,0,.103),curve(v,0,.103),at(m+v*r,H+.08,.105),at(m+u*r,H+.08,.105)]);
      panel(gold,[curve(u,0,.147),curve(v,0,.147),curve(v,.21,.196),curve(u,.21,.196)]);
      panel(stone,[curve(u,.21,.168),curve(v,.21,.168),curve(v,.23+top,.225),curve(u,.23+top,.225)]);
    }
    strip(lip,m-.058,m+.058,.09,H-.747,depth+.053,depth+.15);
    strip(gold,a,b,.975,1.074,depth+.075,depth+.186);
    if(r>1.06)panel({kind:VOTIVE,facade:candle},[at(m-.21,y,.25),at(m,y-.26,.258),at(m+.21,y,.25),at(m,y+.38,.26)]);
  }
}
