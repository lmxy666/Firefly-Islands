// Shared craft for colonnades, paifang, arched bridges and the market.
import {quadPaint,joinery,white,pale,umber,gold,black,red,jade,green,lapis,tile,shade,LIME,GILT,TIMBER,ROOF} from './yun-timber.js';
const {sin,cos,max,min,ceil,hypot,PI,abs}=Math;

// Local X follows the ridge, Z goes through the gate. The two slopes bow
// independently, each ending with a projecting bronze hip and a flying tip.
export function ridgeRoof(ink,at,y,w,d,h,finish=tile,closed=true){
  const {rod}=joinery(ink,at),n=max(8,2*ceil(w/2.5)),m=4;
  const span=closed?w-min(d*.68,w*.26):w,scale=min(1.27,w*.13);
  for(const sign of [-1,1]){
    const point=(u,t)=>{
      const edge=(closed?1.33:0)*scale*u**6;
      return [u*((1-t)*w+t*span),y+h*(.22*t+.78*t*t)+edge*(1-.68*t)**2,sign*d*(1-t)];
    };
    const p=(i,j,b=0)=>{const [x,h,z]=point(2*i/n-1,j/m);return at(x,h+b,z)};
    const uv=(i,j)=>[2*w*i/n,hypot(d,h)*j/m];
    for(let i=0;i<n;i++){
      for(let j=0;j<m;j++){
        const order=sign>0?[0,1,2,3]:[3,2,1,0],row=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
        ink(order.map(q=>p(...row[q])),finish,ROOF,.02,order.map(q=>uv(...row[q])));
        ink(order.reverse().map(q=>p(row[q][0],row[q][1],-.52)),umber);
      }
      ink([p(i,0,-.5),p(i+1,0,-.5),p(i+1,0),p(i,0)],lapis);
      ink([p(i,0,-.16),p(i+1,0,-.16),p(i+1,0,.03),p(i,0,.03)],gold);

    }
    if(closed)for(const e of [-1,1]){
      rod(Array.from({length:m+1},(_,j)=>point(e,j/m)),.21*scale,gold);
      const p=point(e,0);
      rod([p,[p[0]+e*.39*scale,p[1]+.54*scale,p[2]*1.17,.21*scale],
        [p[0]+e*.55*scale,p[1]+1.27*scale,p[2]*1.24,.027]],.24*scale,gold);
    }
  }
  const line=[[ -span,y+h,0],[span,y+h,0]];
  rod(line,.31,lapis);rod(line.map(([x,y,z])=>[x,y+.23,z]),.153,gold);
  if(closed)for(const e of [-1,1]){
    rod([[e*(span-.28),y+h+.1,0,.45],[e*(span+.62),y+h+.55,0,.29],[e*(span+.92),y+h+1.47*scale,0,.036]],.21,gold);
    const end=(u,v)=>at(e*(span+(w-span)*u),y+v,d*u);
    ink([end(-1,.23),end(1,.23),end(.005,h+.05),end(-.005,h+.05)],finish,ROOF);
  }
}

export function coveredWalk(f,y){
  const quads=[],ink=quadPaint(quads,{gallery:true,section:1}),L=f.length,c=cos(f.angle),s=sin(f.angle);
  const at=(u,h,v)=>[f.x+c*u+s*v,y+h+f.rise*(.5+v/L),f.z-s*u+c*v];
  const {box,post,rod,silk}=joinery(ink,at),D=L-3.36,n=max(1,ceil(D/6.1)),bays=ceil(L/1.55);
  for(let i=0;i<bays;i++){
    const v=L*((i+.5)/bays-.5);
    box(0,-.4,v,5.76,.46,L/bays-.012,f.sky?pale:shade(umber,1.21+.11*cos(i*2.4)));
  }
  for(const e of [-1,1]){
    const x=e*2.66;
    box(x,-.73,0,.47,.79,D,red);
    box(x,.08,0,.61,.41,D,lapis);
    box(x,1.85,0,.36,.17,D,gold);
    box(x,2.33,0,.59,.29,D,red);
    box(x,8.26,0,.66,.75,D,jade);
    box(x,8.84,0,.77,.25,D,gold);
    for(let i=0;i<=n;i++){
      const v=(D-.57)*(i/n-.5);
      post(x,.08,v,8.51,.25,red);
      box(x,.04,v,.76,.73,.77,pale);
      box(x,7.72,v,.76,.41,.74,lapis);
      box(x,8.1,v,1.25,.33,1.46,gold);
      if(i===n)continue;
      const mid=v+(D-.57)/n/2;
      box(x,.43,mid,.21,1.88,.23,red);
      if(i%2===0)silk(x*1.24,8.33,mid,.63);
      for(const side of [-1,1]){
        const edge=mid+side*(D-.57)/(2*n);
        rod([[x,6.8,edge],[x,7.75,edge-side*.56],[x,8.38,mid]],.14,red);
      }
    }
    if(!f.sky)box(x,-2.21,0,.51,1.63,D,white);
  }
  ridgeRoof(ink,(v,h,u)=>at(-u,h,v),9.07,D/2+.16,4.39,2.42,f.sky?jade:tile,false);
  return quads;
}

export function cloudBridge(span){
  const quads=[],ink=quadPaint(quads);
  const {level,point,len,width,royal,style}=span;
  const at=(x,h,s)=>point(s,x,h+level(s)),{box,post,rod,silk}=joinery(ink,at);
  const rope=style==='rope',wood=style==='red'||rope,n=max(2,Math.round(len/(rope?10.4:7.31)));
  const m=ceil(len/(wood?1.5:2.81)),postTint=wood?red:white,k=royal?1.13:1;
  for(let i=0;i<m;i++){
    const s=(i+.5)*len/m;
    box(0,royal?-1.66:-.98,s,width*2,royal?1.66:.98,len/m-.014,
      wood?shade(umber,1.21+sin(i*5.7)*.093):shade(pale,1+.041*cos(14.7*i)),wood?TIMBER:LIME);
    if(royal){
      for(const side of [-1,1]){
        box(side*4.75,.008,s,.38,.043,len/m-.015,jade);
        box(side*5.11,.013,s,.18,.047,len/m-.015,gold);
      }
    }
  }
  for(const e of [-1,1]){
    const x=e*(width-.6);
    const edge=(x,h,w,l,dye)=>{for(let j=0;j<n;j++)box(x,h,(j+.5)*len/n,w,l,len/n,dye)};
    if(!rope){
      edge(x,-1.92,1.14,1.29,wood?red:white);
      edge(x,-2,1.23,.27,wood?lapis:jade);
      edge(x,.21,.57,.43,postTint);
      edge(x,2.41,.66,.34,wood?red:white);
      edge(x,2.7,.48,.114,gold);
    }
    for(let i=0;i<=n;i++){
      const s=len*i/n,gate=i===0||i===n,lamp=gate||!rope&&(royal?i%3===0:i===Math.floor(n/2));
      box(x,-.69,s,1.16,1.31,1.13,postTint);
      box(x,.52,s,.81,2.66,.8,postTint);
      box(x,3.12,s,1.09,.38,1.09,gold);
      if(lamp){
        box(x,3.51,s,1.23,.46,1.23,lapis);
        box(x,3.94,s,1.03,1.37,1.02,[1,.67,.24],17.42);
        box(x,5.28,s,1.81,.78,1.81,lapis,TIMBER,.24);
        post(x,6.05,s,.85,.25,gold,6,.014);
      }else post(x,3.46,s,.62,.52,postTint,6,.23);
      if(i===n)continue;
      const bay=len/n;
      if(rope){
        for(const h of [1.62,3.14])rod(Array.from({length:7},(_,j)=>[x,h-.78*sin(PI*j/6),s+bay*j/6]),.125,umber);
      }else{
        for(const a of [.295,.5,.705])box(x,.57,s+a*bay,.33,1.99,.27,postTint);
        if(!wood){
          box(x,1.05,s+bay*.5,.48,.98,2.12,pale);
          box(x+e*.27,1.3,s+bay*.5,.07,.46,1.28,jade);
        }
      }
    }
    if(!rope){
      const p=(t,y,o=0)=>[x+o*e,y,t*len];
      const arch=[],trim=[],count=32,drop=min(20,len*.29);
      for(let i=0;i<=count;i++){
        const t=i/count,h=-2.73-drop*(2*t-1)**2;
        arch.push(p(t,h));trim.push(p(t,h+.51,.73));
        if(i%3===0&&i!==0)box(x,h,t*len,.83,-h-1,1.24,postTint);
      }
      rod(arch,royal?1.21:.94,wood?red:white);rod(trim,.27,gold);
      if(royal||wood){
        const sag=[];
        for(let i=0;i<=count;i++){
          const t=i/count;
          sag.push(p(t,-1.77-4.32*abs(sin(PI*t*3)),1.09));
          if(i%11===5)silk(x+e*1.09,-6.03,t*len,1.31);
        }
        rod(sag,.16,gold);
      }
    }else{
      for(const y of [-1.18,-1.84])rod(Array.from({length:n+1},(_,i)=>[x,y,i*len/n]),.22,umber);
    }
  }
  return {quads};
}
