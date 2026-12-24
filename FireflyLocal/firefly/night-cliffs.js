import {nightQuarters,toss,fade} from './night-map.js';
import {ROCK,STONE,IRON,VOTIVE,joinery,shade,ash,plinth,lead,iris,opal,merlot} from './night-masonry.js';
const {sin,cos,hypot,max,min,PI}=Math,tau=PI*2;
const old=[.255,.247,.36],mica=[.366,.343,.465],garnet=[.376,.19,.292];
function mantle(ink,a,b,c,seed,k=ROCK){
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;
    ink([a[i],a[j],b[j],b[i]],c,k,.135*(toss(i+1.7*seed)-.5));
  }
}
export function basalt(ink,x,y,z,r,h,a,c,cap=false){
  const n=6;
  function ring(s,k,w){
    return Array.from({length:n},(_,i)=>{
      const t=a+tau*i/n,b=r*k*(.912+.14*toss(i+23.4*a));
      return [x+b*cos(t)-s*r*.21*cos(a),y+h*s+r*w*toss(i+34+a),z+b*sin(t)+s*r*.25*sin(a)];
    });
  }
  let prev=ring(.06,.69,.21);
  if(cap)for(let i=0;i<n;i++){
    const p=[x,y+.06*h+.24*r,z];
    ink([prev[i],p,p,prev[(i+1)%n]],c,ROCK);
  }
  for(const [l,m,u] of [[-.14,1,.134],[-.53,.81,.243],[-.84,.51,.13],[-1,.041,0]]){
    const next=ring(l,m,u);
    mantle(ink,prev,next,c,a);prev=next;
  }
}
export function undercroft(terrain,ink){
  for(const p of nightQuarters){
    const seed=p.id*137.48;
    const pts=p.ring.map(([x,z],i)=>{
      const dx=x-p.cx,dz=z-p.cz,l=hypot(dx,dz),sx=dx/l,sz=dz/l;
      const y=terrain.height(x,z);
      const v=toss(seed+i*.68),d=sin(i*.76+seed)*7+cos(i*.372)*12;
      return {x,y,z,sx,sz,d,v};
    });
    let a=pts.map(({x,z,sx,sz})=>{
      const u=x-sx*3.1,v=z-sz*3.1;return [u,terrain.height(u,v)-.82,v];
    });
    for(const [j,[off,depth,slope,width,k,color]] of [
      [1.61,.44,.0,.12,ROCK,old],[1.97,2.23,.07,.61,ROCK,garnet],[.89,7,.11,1.21,ROCK,mica],
      [3.1,14,.22,3.2,ROCK,old],[-1.85,22,.34,6.28,ROCK,mica],[-5.31,34,.57,9.64,ROCK,old],
      [-14.5,58,.74,13,ROCK,old],[-20,74,.9,12,ROCK,old],
      [-33,86,.82,16,ROCK,plinth],[-34,119,.38,2,ROCK,lead]
    ].entries()){
      const b=pts.map(({x,z,y,sx,sz,d,v},i)=>{
        const h=j<5?0:j===5?.048:j===6?.141:j===7?.324:j===8?.634:.999;
        const drift=(off+slope*d+width*(v-.49))*(1-h);
        return [x+(p.cx-x)*h+sx*drift,y*(1-h)+35*h-depth+d*slope-toss(i+seed*1.38)*width,z+(p.cz-z)*h+sz*drift];
      });
      mantle(ink,a,b,color,seed+j,k);a=b;
    }
    for(let i=0;i<pts.length;i+=3){
      const {x,y,z,sx,sz,d,v}=pts[i];
      const r=4.8+toss(i+seed+3)*8.4;
      const u=x-sx*5,b=z-sz*5;
      basalt(ink,u,y-4.85-r*.41,b,r,34+v*70,i+seed,i%4?old:mica);
      if(i%2===0){
        const size=r*(.21+v*.42);
        basalt(ink,x+sx*6.2,y-17+v*8,z+sz*6.2,size,16+17*v,i+46,mica);
      }
    }
  }
  // Eroded spurs below the high court and fragments suspended in the mist.
  const cols=outerSpurs;
  for(const [i,[x,z,y,r]] of cols.entries())obsidian(ink,x,y,z,r,i);
}
export const outerSpurs=[[187,95,76,13],[223,45,126,16],[228,68,85,10],[295,11,153,15],
    [315,-4,188,12],[467,-22,158,14],[455,-4,177,10],[501,26,125,18],
    [549,58,107,15],[566,41,126,12],[701,66,91,11],[713,87,65,16],
    [36,154,64,10],[-9,251,33,12],[116,397,9,6],[87,398,16,9],[111,445,2,8],
    [196,254,6,4],[279,307,19,6],[309,298,7,5],[468,261,43,5],[490,289,23,10],
    [723,351,38,11],[697,379,10,9],[575,389,7,8],[609,439,15,15],[623,429,22,6],
    [298,577,-18,7],[432,569,-13,7],[530,546,-10,6]];
export function obsidian(ink,x,y,z,r,i){
    const j=joinery(ink);
    basalt(ink,x,y,z,r,62+r*3.45,i*.82,old);
    j.post(x,y-5,z,r*.46,r*.884,mica,6,r*.93,ROCK);
    j.post(x,y-5+r*.46,z,2.24*r,r*.94,old,6,r*.07,ROCK);
    if(i%3)j.post(x+r*.47,y-.7,z+r*.29,r*1.24,.407*r,garnet,5,.066,ROCK);
}
