import {flights,terraceLip} from './selene-map.js';
import {hash} from './grove-arbor.js';
import {limestone,marble,brass,gilt,lapis,patina,moon,pearl,slate,metal,stone,
  column,lamp,garland,star,verticalRing} from './selene-craft.js';
const {PI,sin,cos,min,max,hypot,abs,ceil}=Math,tau=2*PI;
const jade=[.187,.485,.47],shell=[.884,.887,.784],chalk=[.936,.93,.84],garden=[.33,.569,.438];

// Follow the existing height field, including the depression in worn paths.
// Setting a whole disc to its centre height would bury the outer paving.
export function pavement(g,terrain,x,z,r,stretch=1,cold=false){
  terrain.grovePads.push({x,z,r,stretch});
  const n=48,sub=ceil(r/3);
  const point=(a,v,offset=0)=>{
    const u=x+cos(a)*v,w=z+sin(a)*stretch*v;
    return [u,terrain.height(u,w)+.155+offset,w];
  };
  for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n;
    for(let j=0;j<sub;j++){
      const v=j/sub*r,w=(j+1)/sub*r;
      const dye=j===sub-1?jade:j===0?slate:(i+j)%2?chalk:shell;
      g.face([point(a,w),point(b,w),point(b,v),point(a,v)],dye,stone,.02*hash(i+11*j));
    }
    for(const v of [.25,.79,.96]){
      const w=r*v;
      g.face([point(a,w,.151),point(b,w,.151),point(b,w+.37,.151),point(a,w+.37,.151)],v===.79?lapis:gilt,metal);
    }
  }
  for(let i=0;i<16;i++){
    const a=i*PI/8,t=point(a,.28*r,.22),k=(i%2?.57:.739)*r;
    const tip=point(a,k,.22),l=point(a-.188,.375*r,.22),u=point(a+.188,.375*r,.22);
    g.face([t,l,tip,tip],i%2?brass:patina,metal);
    g.face([t,tip,u,u],i%2?gilt:lapis,metal);
    const m=point(a+.196,.889*r,.22),d=3.4/r*.22;
    g.face([point(a+.196-d,.889*r,.22),point(a+.196,.834*r,.22),
      point(a+.196+d,.889*r,.22),point(a+.196,.943*r,.22)],cold?moon:gilt,17.22);
  }
  // Low relief emerald compass. Its centre remains a walkable plaza.
  for(let i=0;i<8;i++){
    const a=i*PI/4,w=(i%2?.164:.242)*r;
    g.face([point(a,0,.26),point(a-.393,.092*r,.26),point(a,w,.3),point(a+.393,.092*r,.26)],
      i%2?brass:moon,i%2?metal:17.2);
  }
}
function grandStair(g,terrain,high){
  const [a,b]=flights[high?0:1],w=7.78,n=ceil((b-a)/1.16);
  const y=z=>terrain.height(320,z);
  terrain.groveStairs.push({a,b,w,n});
  for(let i=0;i<n;i++){
    const v=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;
    const h=y(v)+.23,l=y(u)+.175,s=i%8===0;
    if(abs(h-l)>1.18||terrain.water.at(320,v)<0)continue;
    const bands=[[-w,-5.99,limestone],[-5.99,-5.58,gilt],[-5.58,-4.97,patina],[-4.97,4.97,s?shell:chalk],
      [4.97,5.58,patina],[5.58,5.99,gilt],[5.99,w,limestone]];
    for(const [p,q,color] of bands){
      const left=p+320,right=q+320;
      g.face([[left,h,v],[left,h,u],[right,h,u],[right,h,v]],color,color===gilt?metal:stone,.03*cos(i));
      g.face([[left,h,u],[left,l,u],[right,l,u],[right,h,u]],s?brass:limestone,s?metal:stone,-.08);
    }
  }
  // The flanking seats are solid right down to the hill, including along
  // the steeper portion of the transition from the palace to the first court.
  for(const d of [-1,1]){
    const x=320+d*9.1;
    const p=(z,h,u=0)=>[x+d*u,y(z)+h,z];
    const bays=high?5:3;
    for(let i=0;i<bays;i++){
      const q=a+(b-a)*i/bays,t=a+(b-a)*(i+1)/bays;
      for(let j=0;j<6;j++){
        const v=q+(t-q)*j/6,k=v+(t-q)/6;
        for(const u of [-1.55,1.55]){
          g.face([p(v,-1.7,u),p(k,-1.7,u),p(k,.94,u),p(v,.94,u)],limestone,stone);
          g.face([p(v,.94,u),p(k,.94,u),p(k,1.24,u),p(v,1.24,u)],brass,metal);
        }
        g.face([p(v,1.24,-1.55),p(k,1.24,-1.55),p(k,1.24,1.55),p(v,1.24,1.55)],marble,stone);
      }
      const cords=(h,sag,r,dye,kind)=>g.tube(Array.from({length:10},(_,i)=>{
        const k=i/9;return [...p(q+(t-q)*k,h-sag*sin(k*PI)),r];
      }),dye,kind,5);
      cords(3.53,.46,.27,marble,stone);cords(3.73,.46,.109,gilt,metal);
      cords(1.3,-1.62,.18,brass,metal);
      for(const k of [.25,.5,.75]){
        const z=q+(t-q)*k;
        g.tube([[...p(z,1.16),.28],[...p(z,3.41),.17]],limestone,stone,5);
      }
    }
    for(let i=0;i<=bays;i++){
      const z=a+(b-a)*i/bays;
      const end=i===0||i===bays;
      lamp(g,x,y(z)+1.1,z,end?1.18:.74);
      terrain.groveLamps.push([x,z,y(z)+1.1+9*(end?1.18:.74)]);
    }
    // A continuous hit strip prevents stepping through the railing from
    // either direction; the two landings stay open for cross traffic.
    for(let z=a+1.3;z<b;z+=1.86)terrain.groveCrests.push([x,z,1.61]);
  }
}
function gallery(g,terrain,d,high,clear){
  const upper=high?68:30,lower=high?30:5,head=upper-2.8;
  const x0=high?24:22.6,x1=high?49.5:48.5;
  const P=(a,y,t=0)=>[320+d*a,y,terraceLip(320+d*a,high)+5.6+t];
  const N=3;
  for(let j=0;j<N;j++){
    const a=x0+(x1-x0)*j/N,b=a+(x1-x0)/N,m=(a+b)/2;
    const z=terraceLip(320+d*m,high);
    if(!clear(320+d*m,z+4,4.2)||terrain.height(320+d*m,z+7)>lower+5||abs(terrain.height(320+d*m,z-1)-upper)>3)continue;
    for(let i=0;i<4;i++){
      const p=a+(b-a)*i/4,q=p+(b-a)/4;
      const dye=i===0?shell:limestone;
      // Vault, projecting cornice and paved terrace.
      g.face([P(p,lower-2),P(q,lower-2),P(q,head),P(p,head)],dye,stone);
      for(const [lo,hi,r,color] of [[head,head+.48,.33,brass],[head+.48,head+2,.41,marble],[head+2,upper+.2,.82,shell]]){
        g.face([P(p,lo,r),P(q,lo,r),P(q,hi,r),P(p,hi,r)],color,color===brass?metal:stone);
      }
      g.face([P(p,upper+.17,-6.76),P(q,upper+.17,-6.76),P(q,upper+.17,.9),P(p,upper+.17,.9)],limestone,stone);
    }
    const shape=t=>head-.56-5.72*(1-Math.sqrt(Math.max(0,1-t*t)));
    for(let i=0;i<10;i++){
      const u=i/5-1,v=(i+1)/5-1,k=(a+b)*.5+u*3.71,l=k+.742;
      g.face([P(k,lower+.77,.31),P(l,lower+.77,.31),P(l,shape(v),.31),P(k,shape(u),.31)],
        i===0||i===9?slate:jade,stone,-.31);
      g.face([P(k,shape(u),.51),P(l,shape(v),.51),P(l,shape(v)+.35,.51),P(k,shape(u)+.35,.51)],gilt,metal);
    }
    const [x,,front]=P(m,head,1);
    verticalRing(g,x,head-5.7,front,2.64,.232,brass,.91,5);
    star(g,x,head-5.7,front+.25,2.34,moon);
    for(const side of [-1,1]){
      g.curl([x+side*.51,lower-.75,front,.72],[x+side*.62,lower+7,front,.38],
        [x+side*4.83,head-10,front,.27],[x,head-8.3,front,.13],limestone,stone,4,8);
    }
    for(const u of j?[b]:[a,b]){
      const [x,,z]=P(u,upper,.7);
      column(g,x,lower-2,z,upper-lower,1.37);
      g.gem(x,upper+.46,z,.87,5.64,gilt,metal);
      for(let i=0;i<4;i++)garland(g,x-1.4+i*.82,upper+.1,z+.74,2.61+hash(i*82+u)*11.2,u+i*11);
    }
    for(const u of [a+2.7,a+5.5]){
      const [x,,z]=P(u,upper,-6.46);
      terrain.groveCrests.push([x,z,1.63]);
    }
  }
}
// A pair of botanical arches over the narrow lane. Their feet are placed
// off the road, and the clear span remains taller than a walking character.
function bellGarden(g,terrain,clear){
  for(const [x,z] of [[74,328.8],[89,326.3]]){
    const h=terrain.height(x,z)+7.7;
    const p=(u,y,v=0,r=.16)=>[x+.176*u+v,y,z+.984*u-.176*v,r];
    if(terrain.trail.at(x,z)>-1||terrain.water.at(x,z)<2)continue;
    const good=[-1,1].every(s=>{
      const [a,,b]=p(s*6.6,0);
      return clear(a,b,1.04)&&terrain.water.at(a,b)>1.5&&abs(terrain.height(a,b)-h+7.7)<2.4;
    });
    if(!good)continue;
    for(const sign of [-1,1]){
      const [a,,b]=p(sign*6.6,h);
      const base=terrain.height(a,b);
      column(g,a,base,b,h-base,.83,limestone);
      terrain.groveCrests.push([a,b,.81]);
      for(const d of [-.54,.54]){
        g.curl(p(sign*6.6,h-.67,d,.41),p(sign*6.5,h+3.27,d,.37),p(sign*2,h+3.4,d,.32),p(0,h+6,d,.25),patina,stone,5,8);
        g.curl(p(sign*6.6,h-2.5,d),p(sign*6.75,h+2.9,d,.21),p(sign*2,h+2.42,d),p(0,h+5.2,d),brass,metal,4,8);
      }
      for(let i=0;i<5;i++){
        const u=i*1.22+.35,v=h+5.73-4.14*u/6-.86*sin(u*PI/6);
        g.tube([p(sign*u,v,-.58),p(sign*u,v,.58)],brass,metal,4);
        const [a,b,c]=p(sign*u,v,.6);
        garland(g,a,b,c,.94+.43*(i%3),x+u+sign,PI/2);
      }
    }
    for(const r of [-1,0,1]){
      const u=r*2.34,y=h+5.12-abs(r)*1.78,k=y-1.34;
      g.tube([p(u,y+.12,0,.051),p(u,k,0,.062),p(u,k-.32,0,.38),
        p(u,k-1.15,0,.56),p(u,k-1.32,0,.81)],brass,metal,7);
      const [a,b,c]=p(u,k-1.47);
      g.gem(a,b,c,.35,1.25,r?moon:pearl);
      g.loop(a,k-1.32,c,.81,.091,gilt,metal);
    }
    g.gem(x,h+6,z,.72,3.03,moon);
  }
}
export function processional(g,terrain,clear){
  bellGarden(g,terrain,clear);
  terrain.groveStairs=[];terrain.grovePads=[];
  for(const high of [true,false]){
    const [a,b]=flights[high?0:1];
    // Retire treads and their collision together when a new house, pond
    // or eraser interrupts any part of the ceremonial path.
    let intact=terrain.height(320,a)>terrain.height(320,b)+2;
    for(let z=a;intact&&z<=b;z+=1.1){
      intact=clear(320,z,10.66)&&terrain.trail.at(320,z)<-1.2&&terrain.water.at(320,z)>1
        &&abs(terrain.height(320,z)-terrain.height(320,min(z+1.1,b)))<1.09;
    }
    if(intact)grandStair(g,terrain,high);
    for(const side of [-1,1])gallery(g,terrain,side,high,clear);
  }
  for(const [x,z,r,w] of [[320,378,24.8,.896],[320,212.3,13.94,.81],[320,123,12.7,.79],
    [320,438,9.1,.96],[525,144,9.2,.76],[112,177,7.21,1]]){
    if(clear(x,z,2.4)&&terrain.trail.at(x,z)<0&&terrain.water.at(x,z)>min(5,r*.54))pavement(g,terrain,x,z,r,w,z<250);
  }
}
