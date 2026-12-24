// Fine work on the capital is drawn in one batch, with the same moonlight,
// sun, frost and shadow maps as the living trees. Coordinates are world units.
import {hash} from './grove-arbor.js';

const {PI,sin,cos,hypot,abs,min,max}=Math,tau=PI*2;
export const marble=[.97,.934,.837],limestone=[.79,.835,.78],slate=[.314,.484,.525],
  cloud=[.63,.735,.794],lapis=[.112,.286,.419],patina=[.116,.474,.456],brass=[.99,.715,.293],
  bronze=[.693,.408,.20],gilt=[1,.83,.435],moon=[.54,1,.96],pearl=[1,.91,.65],orchid=[1,.58,.74];
export const metal=17.61,stone=17.64,velvet=17.67,planet=17.73,ivy=17.79,cliff=17.84;
export const ring=(fn,n=36)=>Array.from({length:n+1},(_,i)=>fn(tau*i/n,i));
const scale=(rgb,k)=>rgb.map(v=>v*k);

export function verticalRing(g,x,y,z,r,w,dye,stretch=1,sides=6){
  g.tube(ring(a=>[x+r*cos(a)*stretch,y+r*sin(a),z,w],r>10?52:28),dye,metal,sides);
}
export function star(g,x,y,z,r,light=pearl,aspect=.74){
  // Eight folded rays, each with its own plane of reflected light.
  const p=(a,k=1)=>[x+aspect*r*k*cos(a),y+r*k*sin(a),z];
  const center=[x,y,z+r*.25];
  for(let i=0;i<8;i++){
    const a=i*PI/4,u=p(a-PI/8,.235),v=p(a+PI/8,.235),tip=p(a,i%2?.6:1);
    g.face([center,u,tip,tip],gilt,metal);
    g.face([center,tip,v,v],brass,metal);
  }
  g.gem(x,y,z+r*.23,r*.16,r*.65,light);
}
export function column(g,x,y,z,h,b=1,shade=marble){
  const p=(v,r)=>[x,y+v,z,r*b],N=b>1.1?9:6,t=min(h*.25,1.45*b);
  g.tube([p(-.45,.92),p(.16*t,1),p(.37*t,.92),p(t,.53),p(h-t,.43),p(h-.32*t,.94),p(h,1)],shade,stone,N);
  g.tube([p(.33*t,.95),p(.53*t,.85)],brass,metal,N);
  g.tube([p(h-.55*t,.85),p(h-.33*t,.98)],gilt,metal,N);
}
export function lamp(g,x,y,z,k=1){
  const h=6.8*k;
  column(g,x,y,z,h,k);
  g.gem(x,y+9*k,z,1.015*k,4.6*k,moon);
  for(const side of [-1,1]){
    g.curl([x+side*.79*k,y+h,z,.32*k],[x+side*2.77*k,y+9*k,z,.24*k],
      [x+side*.47*k,y+11.3*k,z,.16*k],[x,y+13.4*k,z,.043*k],brass,metal,5,6);
  }
  g.gem(x,y+12.25*k,z,.36*k,1.8*k,pearl);
}
export function garland(g,x,y,z,length,seed,dir=0){
  const s=sin(dir),c=cos(dir),n=Math.max(3,Math.ceil(length/1.32));
  const pin=(t,xt=0,zt=0,r=.1)=>{
    const u=xt+sin(seed+t*7)*.52,v=zt+.38*sin(seed*3+t*5)+t*.62;
    return [x+c*u+s*v,y-length*t,z+c*v-s*u,r];
  };
  g.tube(Array.from({length:6},(_,i)=>pin(i/5,0,0,.18-.026*i)),[.254,.428,.226],ivy,3);
  for(let i=0;i<n;i++){
    const t=i/n,j=hash(seed*123+i),d=i%2?1:-1,w=(.56+j*.66)*(1-.55*t),drop=(.62+j*.8)/length;
    const p=(a,b,c)=>pin(t+drop*a,w*b*d,c*w).slice(0,3);
    const shade=j>.84?orchid:j>.53?[.32,.66,.423]:[.17,.474,.32];
    g.face([p(0,0,0),p(.21,1.23,.33),p(1.45,1.43,.54),p(.82,.32,.47)],shade,ivy,.12*j);
    if(j>.88)g.gem(...p(.8,.6,.67),.31,1.62,j>.96?pearl:[.87,.76,.96],17.1);
  }
}
function banner(g,x,y,z,dir,k=1,blue=patina){
  const at=(a,b,d=0)=>[x+dir*k*a,y-k*b,z+k*d];
  g.tube([[...at(-.8,0),.29],[...at(5.76,0),.17]],gilt,metal,5);
  g.gem(...at(5.96,0),.54*k,1.77*k,brass,metal);
  const flap=(a,b)=>at(.31+a*4.63,b*(11.3+4.4*(1-abs(a*2-1))),.28*sin(a*6+b*3.5));
  for(let i=0;i<6;i++){
    const a=i/6,b=(i+1)/6;
    g.face([flap(a,.02),flap(b,.02),flap(b,.97),flap(a,.97)],blue,velvet,.05*sin(i*1.4),[[a,0],[b,0],[b,1],[a,1]]);
    g.face([flap(a,.97),flap(b,.97),flap(b,1),flap(a,1)],gilt,velvet,.1,[[a,.97],[b,.97],[b,1],[a,1]]);
  }
}
function planetarium(g,x,y,z,r){
  // The poles remain still, the inner orbital planes rotate in the vertex
  // shader around their own centre (aHome.xy) and share the scene clock.
  g.tube([[x,y-r*1.19,z,r*.19],[x,y-r*.81,z,r*.13],[x,y+r*1.26,z,r*.031]],brass,metal);
  verticalRing(g,x,y,z,r,.046*r,gilt,1,7);
  g.tube(ring(a=>[x+r*cos(a),y,z+r*sin(a),.035*r],44),brass,metal);
  for(const [i,[incl,angle,size,speed]] of [[.31,1.52,.88,.19],[1.11,.13,.8,-.14],[.65,2.38,.64,.33]].entries()){
    const mark=g.quads.length;
    const at=(a,w=.033*r)=>{
      const u=r*size*cos(a),v=r*size*sin(a);
      return [x+cos(angle)*u+sin(angle)*v*sin(incl),y+v*cos(incl),z+v*cos(angle)*sin(incl)-sin(angle)*u,w];
    };
    g.tube(ring(a=>at(a),34),i===2?moon:brass,planet,5);
    for(const a of [.5,PI+.5])g.gem(...at(a,.107*r),.22*r,i?pearl:moon,planet);
    for(let j=mark;j<g.quads.length;j++)g.quads[j].pivot=[x,z,0,speed];
  }
  g.gem(x,y,z,r*.29,r*.88,moon);
  g.gem(x,y+r*1.25,z,r*.073,r*.35,pearl);
  for(const d of [-1,1]){
    g.curl([x+d*r*.32,y-r*1.8,z,r*.13],[x+d*r*1.23,y-r*.83,z,r*.14],
      [x+d*r*1.17,y-r*.8,z,r*.08],[x+d*r*1.18,y+r*.32,z,.02],gilt,metal);
  }
}
function crown(g,x,y,z,r){
  // Elongated aureole. Negative space between the horns leaves the sky
  // visible from the ground and lets the gold read against the dusk.
  const cy=y+r*.52;
  verticalRing(g,x,cy,z,r,.88,brass,.89,8);
  verticalRing(g,x,cy,z+.24,r*.82,.31,gilt,.89,5);
  star(g,x,cy,z+1,r*.80,moon,.72);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    const p=(k,w)=>[x+.89*r*k*cos(a),cy+r*k*sin(a),z,w];
    g.tube([p(.83,.32),p(1.06,.55),p(i%3?1.23:1.44,.05)],gilt,metal,5);
    if(i%3===0)g.gem(...p(1.23,1.27),4.21,pearl);
  }
  for(const s of [-1,1]){
    g.curl([x+s*r*.50,y-r*1.67,z,1.28],[x+s*r*1.4,cy-r*.38,z,1.48],
      [x+s*r*1.31,cy-r*.09,z,.88],[x+s*r*1.31,cy+r*.58,z,.05],brass,metal,7,13);
    g.curl([x,y-5,z,1.2],[x+s*r*.32,y-r*.75,z,.94],
      [x+s*r*1.2,y-5,z,.57],[x+s*r*1.31,cy+r*.58,z,.06],gilt,metal,6,10);
  }
}
function highArch(g,x,y,z,d,rise,depth){
  // A lintel made of paired, pointed stone ribs. Both faces are built, so
  // the player can actually pass between the two towers and look back.
  const pos=(a,t,v=0,k=0)=>[x+a*((d-k)*(1-t*t)),y+rise*(t*1.54-.54*t*t)-k*.76,z+v];
  for(const side of [-1,1]){
    for(const v of [-depth,depth]){
      const ribbon=(offset,r,col,k=metal)=>g.tube(Array.from({length:13},(_,i)=>[...pos(side,i/12,v,offset),r]),col,k,6);
      ribbon(-.13,.56,brass);ribbon(2.3,.48,gilt);
      for(let j=0;j<12;j++){
        const a=j/12,b=(j+1)/12;
        g.face([pos(side,a,v),pos(side,b,v),pos(side,b,v,2.47),pos(side,a,v,2.47)],marble,stone,.02*(j%3));
      }
    }
    for(const k of [0,2.45])for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12;
      g.face([pos(side,a,depth,k),pos(side,b,depth,k),pos(side,b,-depth,k),pos(side,a,-depth,k)],k?limestone:marble,stone);
    }
    g.curl([x+side*d,y+rise+.2,z,.91],[x+side*d*.62,y+rise*.57,z,.7],
      [x+side*d*.83,y+rise*.81,z,.55],[x,y+rise*.99,z,.48],brass,metal);
  }
}
export function landmarks(g,terrain,houses){
  terrain.grovePeaks=[];
  const top=h=>h.baseWorld+h.form.wall+h.form.roof;
  const peak=(x,z,w,y)=>terrain.grovePeaks.push([x,z,w,y]);
  const gate=[];
  for(const h of houses){
    const {x,z,form:f}=h,role=f.royal;
    if(!role)continue;
    let y=top(h);
    if(role==='westGate'||role==='eastGate')gate.push(h);
    if(f.roof<4)continue;
    if(role==='meridian'){
      const r=min(16.8,f.w*1.21,f.roof*.44);
      crown(g,x,y+.5,z,r);
      peak(x,z,r*1.33,y+2*r);
      // Perforated outer crown and four small pinnacles around the lantern.
      for(let k=0;k<8;k++){
        const a=(k+.5)*PI/4,c=cos(a),s=sin(a),w=f.w+1;
        const p=(d,l,b)=>[x+c*d,y-f.roof+l,z+s*d,b];
        g.curl(p(w,.15,1.62),p(w*1.41,12,1.02),p(w*.69,21,.66),p(w*.84,29,.12),marble,stone);
        g.curl(p(w*1.05,1,1.36),p(w*.75,9,.76),p(w*1.21,11,.64),p(w*.84,28,.13),brass,metal,6,8);
        g.gem(...p(.85*w,24,1.23),5.2,moon);
      }
    }else if(role==='dome'&&f.w>11){
      const r=min(17,f.w*1.23,f.roof*.85);
      planetarium(g,x,y+r*.82,z,r);peak(x,z,1.4*r,y+2.25*r);
    }else if(role==='dome'){
      verticalRing(g,x,y+2,z,4.15,.42,brass);
      star(g,x,y+2,z+.46,3.57,moon);
    }else if(['spire','minaret','gateSpire','sentinel','needle'].includes(role)){
      const side=x<320?-1:1;
      const strength=role==='spire'?1.28:role==='gateSpire'?.98:.84;
      const dx=x+side*(f.w+.83),base=y-f.roof;
      banner(g,dx,base-.03,z+1.1,side,strength,role==='spire'?lapis:patina);
      for(let i=0;i<4;i++){
        const a=i*PI*.5+PI*.25,l=f.w+1;
        const tip=(p,w)=>[x+cos(a)*l*p,base,z+sin(a)*l*p,w];
        const q=(p,v,w)=>{const t=tip(p,w);t[1]+=v;return t;};
        g.tube([q(1,-1,1.03),q(.99,1.42,.76),q(.88,6.02,.43),q(.83,9.8,.054)],marble,stone,6);
        g.gem(...q(.91,6.38,.55),2.87,gilt,metal);
      }
    }
  }
  const a=gate.find(h=>h.form.royal==='westGate'),b=gate.find(h=>h.form.royal==='eastGate');
  if(a&&b&&Math.abs(a.z-b.z)<2.4&&abs(a.baseWorld-b.baseWorld)<4&&b.x-a.x>25&&b.x-a.x<60){
    const dx=b.x-a.x,d=(dx-a.form.w-b.form.w)*.5+1.5;
    const x=(a.x+b.x+a.form.w-b.form.w)*.5,z=(a.z+b.z)*.5;
    const base=min(top(a),top(b))-10;
    if(d>7){
      highArch(g,x,base,z,d,20,2.46);
      for(const side of [-1,1]){
        verticalRing(g,x,base+22,z+side*2.57,5.12,.55,brass);
        star(g,x,base+22,z+side*3,4.63,pearl);
      }
      g.gem(x,base+13.4,z,1.25,5.45,moon);
      g.tube([[x,base+15,z,.135],[x,base+18.8,z,.135]],gilt,metal,4);
    }
  }
  // The flying ribs join adjacent monumental roofs only while the two
  // participating towers still exist close to their intended neighbours.
  const summit=houses.find(h=>h.form.royal==='meridian');
  if(summit)for(const tower of houses.filter(h=>h.form.royal==='spire')){
    const dx=tower.x-summit.x,dz=tower.z-summit.z;
    if(abs(dx)<15||hypot(dx,dz)>52)continue;
    const p=(t,k,w)=>[summit.x+dx*t,top(summit)-summit.form.roof+k,summit.z+dz*t,w];
    const dy=top(tower)-tower.form.roof-top(summit)+summit.form.roof;
    g.curl(p(.3,-3,2),p(.65,-24,2.7),p(.8,dy+20,2.4),p(1,dy,2.5),limestone,stone,8,12);
    g.curl(p(.3,-2,1.06),p(.65,-21,1.1),p(.8,dy+22,1.1),p(1,dy,1.26),brass,metal);
    g.curl(p(.3,-5,1.28),p(.62,-31,.96),p(.93,dy+13,1.3),p(1,dy-4,1.86),marble,stone);
  }
}
