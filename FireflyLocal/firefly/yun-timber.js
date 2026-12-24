// Painted timber construction shared by editable houses, covered walks,
// landscape gates, bridges and the distant shrines. Units are the game grid.
const {sin,cos,PI,max,min,hypot,round}=Math,tau=PI*2;
export const red=[.735,.181,.116],umber=[.40,.127,.085],wood=[.463,.226,.133],
  black=[.142,.128,.158],pale=[.91,.858,.727],gold=[.984,.697,.24],
  jade=[.108,.443,.38],green=[.176,.616,.528],lapis=[.12,.256,.308],
  cloud=[.955,.896,.755],tile=[.155,.315,.358],lantern=[1,.405,.127],
  apricot=[.97,.506,.229],white=[.88,.856,.796];
export const ROOF=17.05,TIMBER=17.11,GILT=17.21,LIME=17.29,LIGHT=17.42;
export const shade=(c,k)=>c.map(v=>v*k);
export const pigment=c=>c===gold?GILT:c===lantern?LIGHT:c===pale||c===white||c===cloud?LIME:TIMBER;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
const normal=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const k=hypot(...a)||1;return a.map(x=>x/k)};
const square=[[0,0],[1,0],[1,1],[0,1]];
export {square as paintSquare};
export function localPaint(face){
  return (p,dye,kind=pigment(dye),tone=0,uv=null,meta={})=>{
    const n=normal(sub(p[1],p[0]),sub(p[3],p[0]));
    // These finishes use world-space grain or view direction. Unlike roof
    // tiles, banners and stained glass they need no individual UV rectangles.
    const plain=(kind>17.095&&kind<17.145)||(kind>17.18&&kind<17.44);
    face(kind,p,n,tone,uv??(plain?square:null),{facade:dye,...meta});
  };
}
export function quadPaint(dst,meta={}){
  return (p,color,kind=pigment(color),tone=0,uv=square,fields)=>{
    const n=normal(sub(p[1],p[0]),sub(p[3],p[0]));
    if(hypot(...n)<1e-8)return;
    dst.push({points:p,facade:color,kind,normal:unit(n),tone,uv:uv||square,...meta,...fields});
  };
}
export function joinery(ink,at=(x,y,z)=>[x,y,z]){
  function box(x,y,z,w,h,d,dye,k=pigment(dye),end=1){
    const ring=(a,m)=>[at(x-w*m/2,a,z+d*m/2),at(x+w*m/2,a,z+d*m/2),
      at(x+w*m/2,a,z-d*m/2),at(x-w*m/2,a,z-d*m/2)];
    const lo=ring(y,1),hi=ring(y+h,end);
    for(let i=0;i<4;i++)ink([lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i]],dye,k);
    ink(hi,dye,k);ink(lo.reverse(),dye,k);
  }
  function post(x,y,z,h,r,dye,n=8,r2=r,k=pigment(dye)){
    const ring=(v,w)=>Array.from({length:n},(_,i)=>at(x+sin(i*tau/n)*w,v,z+cos(i*tau/n)*w));
    const a=ring(y,r),b=ring(y+h,r2);
    for(let i=0;i<n;i++)ink([a[i],a[(i+1)%n],b[(i+1)%n],b[i]],dye,k);
  }
  // Square section cord or ridge cap through a polyline. The frame travels
  // with the tangent to avoid seams at the curved corner of an eave.
  function rod(path,r,dye,k=pigment(dye),orient=[0,1,0]){
    let prev;
    for(let i=0;i<path.length;i++){
      const p=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
      const v=unit(sub(b,a)),n=unit(normal(v,Math.abs(v[1])>.987?[1,0,0]:orient)),u=normal(n,v);
      const rad=p[3]??r;
      const ring=[n,u,n.map(x=>-x),u.map(x=>-x)].map(q=>at(p[0]+q[0]*rad,p[1]+q[1]*rad,p[2]+q[2]*rad));
      if(prev)for(let j=0;j<4;j++)ink([prev[j],ring[j],ring[(j+1)%4],prev[(j+1)%4]],dye,k);
      prev=ring;
    }
  }
  function silk(x,y,z,k=1){
    const strip=[[.04,0],[.1,-.76],[.5,-.85],[.76,-1.28],[.74,-1.94],[.47,-2.41],[.17,-2.56]];
    for(let i=1;i<strip.length;i++){
      const [b,hi]=strip[i-1],[a,lo]=strip[i];
      post(x,y+lo*k,z,(hi-lo)*k,a*k,i<3||i===6?gold:i===4?lantern:red,8,b*k);
    }
    box(x,y-3.2*k,z,.22*k,.72*k,.22*k,red);
  }
  // A column head with two orthogonal tiers of projecting dou and gong.
  function bracket(x,y,z,k=1){
    box(x,y-1.92*k,z,.86*k,.43*k,.91*k,red,TIMBER,1.26);
    box(x,y-1.51*k,z+.18*k,.42*k,.37*k,2.15*k,lapis);
    box(x,y-1.19*k,z+.74*k,1.95*k,.33*k,.52*k,jade,TIMBER,1.23);
    for(const s of [-1,1]){
      box(x+s*.92*k,y-.87*k,z+.74*k,.46*k,.34*k,.55*k,gold);
      box(x+s*.92*k,y-.55*k,z+1.04*k,.38*k,.37*k,1.47*k,green);
    }
    box(x,y-.27*k,z+1.62*k,2.82*k,.31*k,.6*k,red);
  }
  function pillar(x,base,z,h,k=1,head=true){
    box(x,base-.25,z,1.54*k,.63*k,1.54*k,pale,LIME,.82);
    post(x,base+.26*k,z,.54*k,.69*k,black,8,.55*k);
    post(x,base+.68*k,z,h-1.32*k,.486*k,red,10,.449*k);
    post(x,base+.77*k,z,.26*k,.52*k,gold);
    post(x,base+h-2.18*k,z,.23*k,.50*k,gold);
    if(head)bracket(x,base+h,z,k);
  }
  return {box,post,rod,silk,pillar,bracket};
}
const glaze={auto:[.212,.314,.34],slate:[.159,.264,.325],clay:[.881,.511,.124],copper:[.108,.438,.382],
  plum:[.373,.22,.335],cedar:[.403,.313,.238]};
export function glazeFor(f){return glaze[f.finish?.roof]||glaze.auto}
export function roofDimensions(f){
  const circle=f.type==='round',q=Math.min(f.w,f.d);
  const e=f.roof?Math.min(5.2,1.58+q*.225):0;
  const ridge=circle?0:Math.max(.05,f.w*Math.min(.87,.16+.82*(f.crown??.42)));
  return {circle,e,ridge};
}
// A tiled hip roof built in strips. The bowed profile, swept hips and the
// counter-curved ridge are real geometry, including soffits and drip edging.
export function sweptRoof(f,face){
  const ink=localPaint(face),{post,rod,silk}=joinery(ink),{circle,e,ridge}=roofDimensions(f);
  const W=f.w,D=f.d,Y=f.wall+.11,pad=!f.roof,tag=f.celestial;
  const isTier=pad&&!!tag;
  if(pad&&!isTier)return;
  const colour=glazeFor(f),trimColour=shade(colour,.68);
  const k=clampScale(min(W,D)/10),sideCount=circle?8:4;
  const width=pad?min(4.3,1.55+min(W,D)*.196):e;
  const h=pad?min(f.wall*.22,3.15):f.roof,base=pad?Y-h-.21:Y-.32;
  const sweep=min(h*(pad?.53:.35),k*(circle?2.73:3.86));
  const corners=circle?Array.from({length:8},(_,i)=>[sin(i*PI/4),cos(i*PI/4)]):[[-1,1],[1,1],[1,-1],[-1,-1]];
  const maxW=W+width,maxD=D+width;
  const tips=[];
  for(let s=0;s<sideCount;s++){
    const [sx,sz]=corners[s],[ex,ez]=corners[(s+1)%sideCount];
    const ww=hypot((sx-ex)*maxW,(sz-ez)*maxD),n=circle?4:min(18,max(8,2*round(ww/5)));
    const m=pad?3:circle?5:7;
    const evalPt=(t,q,dh=0)=>{
      const a=sx+(ex-sx)*t,b=sz+(ez-sz)*t;
      const x=a*(maxW*(1-q)+(pad?W-.12:ridge)*q),z=b*(maxD*(1-q)+(pad?D-.12:.012)*q);
      const curve=pad?q*(.58+.42*q):q*(.22+.78*q);
      const lift=sweep*(2*t-1)**4*(1-q)**2.2;
      const peak=pad||circle?0:.64*k*a**6*q*q;
      return [x,base+h*curve+lift+dh+peak,z];
    };
    const surf=(i,j,dh=0)=>evalPt(i/n,j/m,dh);
    const tex=(i,j)=>{
      const q=j/m,t=i/n,projection=s%2===0&&!circle&&!pad?ridge/maxW:0;
      return [(t-.5)*ww*(1-q*(1-(pad?.79:projection))),q*hypot(h,Math.max(width,circle?maxW:s%2?maxW-ridge:maxD))];
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<m;j++){
        const points=[surf(i,j),surf(i+1,j),surf(i+1,j+1),surf(i,j+1)];
        const uv=[tex(i,j),tex(i+1,j),tex(i+1,j+1),tex(i,j+1)];
        ink(points,colour,17.026,0,uv,{roofSide:s});
      }
      // Close the soffit inside the masonry skin. A fraction of roof radius
      // would cut through the room in larger halls, especially on tiered roofs.
      const inner=j=>{
        const t=j/n,a=sx+(ex-sx)*t,b=sz+(ez-sz)*t,k=circle?1/hypot(a,b):1;
        return [a*(W-.16)*k,base-.75,b*(D-.16)*k];
      };
      ink([inner(i),inner(i+1),surf(i+1,0,-.75),surf(i,0,-.75)],umber);
      ink([surf(i,0,-.70),surf(i+1,0,-.70),surf(i+1,0,-.05),surf(i,0,-.05)],trimColour,17.081);
      ink([surf(i,0,-.25),surf(i+1,0,-.25),surf(i+1,0,.025),surf(i,0,.025)],gold,GILT);
    }
    const hip=Array.from({length:m+1},(_,i)=>surf(0,i,.15));
    rod(hip,.34*k,gold);
    const [x,y,z]=hip[0],p=[x*1.065,y+.97*k,z*1.065];
    rod([[x*.946,y-.08*k,z*.946,.45*k],[x,y,z,.37*k],p,[p[0],p[1]+1.03*k,p[2],.045*k]],.27*k,gold);
    if((s%2===0||!circle)&&(!pad||tag==='palace'||tag==='gate'))silk(x*.98,y-.58,z*.98,.76*k);
    tips.push([x,y,z]);
    if(!pad){
      // Glazed barrel covers. Denser ribs use the same analytic tile pattern
      // in the shader; the outer seams have a raised silhouette.
      const count=circle?2:max(5,round(ww/1.9));
      for(let i=1;i<count;i++){
        const u=i/count,last=circle||s%2?.78:1;
        const strip=Array.from({length:m+1},(_,j)=>evalPt(u,last*j/m,.046));
        rod(strip,.103,shade(colour,1.28),17.071);
      }
    }
  }
  if(!pad){
    const top=base+h;
    if(!circle){
      const curve=Array.from({length:17},(_,j)=>{const t=j/8-1;return [ridge*t,top+.28+.62*k*t**6,0]});
      rod(curve,.55*k,trimColour,17.081);
      rod(curve.map(([x,y,z])=>[x,y+.46*k,z]),.17*k,gold);
      for(const s of [-1,1])rod([[s*(ridge-.17),top+.49,0,.72*k],[s*(ridge+1.07*k),top+1.56*k,0,.56*k],
        [s*(ridge+1.51*k),top+3.27*k,0,.31*k],[s*(ridge+.48*k),top+3.1*k,0,.062*k]],.35*k,gold);
    }else{
      const profile=[[0,1.28],[.58,1.42],[.96,.32],[1.72,.86],[2.67,.28],[3.15,.53],[4.74,.014]];
      for(let i=1;i<profile.length;i++){
        const [y,a]=profile[i-1],[b,r]=profile[i];
        post(0,top+y*k,0,(b-y)*k,a*k,gold,8,r*k);
      }
    }
    // Hidden closure is at the eave, never a solid prism over the room.
    for(let i=0;i<sideCount;i++){
      const [a,b]=corners[i],[x,z]=corners[(i+1)%sideCount];
      ink([[a*W,Y-.07,b*D],[x*W,Y-.07,z*D],[0,Y-.07,0],[0,Y-.07,0]],umber);
    }
  }
}
function clampScale(k){return Math.max(.67,Math.min(1.35,k))}

export function timberFront({L,f,point,face,entries,doorWidth,round,idx}){
  const ink=localPaint(face),{pillar,box,rod}=joinery(ink,point);
  const cornice=!f.roof&&f.celestial?min(f.wall*.22,3.15):0;
  const h=f.wall-cornice-.57,tall=h>=14;
  const bays=round?8:Math.max(2,Math.round(L/7.3));
  const cap=h>=11?1:.76;
  const occupied=(s,t,rad)=>entries.some(x=>Math.abs(x-s)<doorWidth+.54+rad)||
    f.windows?.some(w=>w.side===idx&&w.surface==='wall'&&Math.abs(w.u*L-s)<1.6+rad&&Math.abs(w.h*f.wall-t)<4.1);
  const n=round?32:1;
  for(let i=0;i<n;i++){
    const length=L/n,s=(i+.5)*length;
    box(s,h-1.23,.24,length+.008,1.04,.72,red);
    box(s,h-1.31,.64,length,.15,.25,gold);
    box(s,h-.67,.71,length,.34,.32,green);
    if(tall)box(s,h-1.9,.36,length,.6,.26,umber);
  }
  for(let i=0;i<(round?bays:bays+1);i++){
    const s=round?i*L/bays:.56+i*(L-1.12)/bays;
    if(entries.some(x=>Math.abs(x-s)<doorWidth+1.06))continue;
    if(i>0&&(round||i<bays)&&occupied(s,h*.52,.33))continue;
    const k=(round?.77:tall?1.22:.94)*cap;
    pillar(s,.05,.32,h-.05,k);
  }
  if(!round&&tall&&L>=17){
    for(let i=0;i<bays;i++){
      const centre=L*(i+.5)/bays;
      for(const side of [-1,1])rod([[centre+side*L/(2*bays),h-2.72,.65],[centre+side*L/(2*bays)-side*2.13,h-1.34,.73]],.15,red);
    }
  }
}
export function lacquerDoor({point,face,s,doorWidth:w,spring:y,f}){
  const ink=localPaint(face),{post,box,silk}=joinery(ink,point);
  const h=min(y+w+.55,f.wall-1.38);
  for(const k of [-1,1]){
    const a=s+k*(w+.54);
    post(a,.03,.34,h,.351,red,8);
    post(a,.01,.34,.58,.51,pale,8);
    post(a,h-.48,.34,.27,.465,gold,8);
    if(f.wall>11.8)silk(a,h-.14,1.16,.72);
  }
  box(s,h,.39,2*w+2.87,.48,1.49,red);
  box(s,h+.47,.44,2*w+3.21,.23,1.73,lapis);
  box(s,h+.72,.45,2*w+3.47,.12,1.82,gold);
  if(h+.65<f.wall){
    box(s,h-.2,1.27,w*1.07,.94,.14,gold);
    box(s,h-.1,1.36,w*.98,.74,.08,lapis);
    for(let i=-1;i<=1;i++){
      box(s+i*.64,h+.02,1.41,.095,.42,.05,gold);
      box(s+i*.64,h+.28,1.42,.4,.074,.06,gold);
    }
  }
}
export function chinaRail(point,face,L,f){
  if(f.celestial)return;
  const ink=localPaint(face),{box}=joinery(ink,point);
  const n=max(3,round(L/3.57));
  for(let i=0;i<n;i++){
    const s=L*(i+.5)/n,w=L/n;
    box(s,f.wall,-.27,w,.36,.7,pale);
    box(s,f.wall+.36,-.27,w,.91,.29,white);
    box(s,f.wall+1.27,-.27,w,.21,.51,red);
    box(s-w*.5,f.wall,-.27,.43,1.8,.44,pale);
    box(s-w*.5,f.wall+1.72,-.27,.54,.19,.54,gold);
  }
}
