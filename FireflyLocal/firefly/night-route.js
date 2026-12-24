import {sat,eclipses,fade} from './night-map.js';
const {cos,sin,hypot,abs,min,max,PI}=Math,tau=PI*2;
export function passage(spec,terrain){
  const {a,b,isle:[cx,cz],radius:r,level:y}=spec;
  const x0=min(a[0],b[0],cx-r)-9,z0=min(a[1],b[1],cz-r)-9;
  const x1=max(a[0],b[0],cx+r)+9,z1=max(a[1],b[1],cz+r)+9;
  const width=5.61;
  const inside=(x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
  const sides=[a,b].map(([x,z],id)=>{
    const u=cx-x,v=cz-z,l=hypot(u,v),dx=u/l,dz=v/l;
    const len=l-r+.94,base=terrain.blocks.surfaceHeight(x,z)+.225;
    // Interpolate the same bench profile used by stonework. A small crown
    // keeps it above planted lips and a road recessed by the terrain brush.
    const steps=Math.ceil(len/1.32),H=Array.from({length:steps+1},(_,i)=>{
      const t=i/steps;
      let h=base+(y-base)*t+2.32*sin(t*PI);
      if(i>0&&i<steps)for(const s of [-.71,0,.71]){
        const q=x+len*t*dx+s*dz*width,v=z+len*t*dz-s*dx*width;
        if(terrain.edge(q,v)>.3)h=max(h,terrain.blocks.surfaceHeight(q,v)+.14);
      }
      return h;
    });
    // Strictly bound the slope on both sides. The final platform is level.
    for(let i=1;i<steps;i++)H[i]=min(H[i],H[i-1]+.64*len/steps,y+(steps-i)*.64*len/steps);
    for(let i=steps-1;i>0;i--)H[i]=max(H[i],H[i+1]-.64*len/steps);
    function grade(t){
      const u=sat(t/len)*steps,i=min(steps-1,Math.floor(u));
      return H[i]+(H[i+1]-H[i])*(u-i);
    }
    function stretch(px,pz){
      const ax=px-x,az=pz-z,s=ax*dx+az*dz,o=ax*dz-az*dx;
      return {s,o};
    }
    function sample(px,pz){
      const {s,o}=stretch(px,pz);
      if(s<-.02||s>len+.045||abs(o)>width+.18)return;
      return {y:grade(s),rail:s>.11&&s<len-.62&&abs(o)>width-1.21,platform:true,night:true,side:id};
    }
    return {id,x,z,base,l,dx,dz,len,width,grade,sample,stretch,H};
  });
  // Choose the axis that bisects both approaches. The open end walls face
  // the banks. An uninterrupted central aisle allows crossing in either way.
  const heading=Math.atan2(sides[0].dz-sides[1].dz,sides[0].dx-sides[1].dx);
  const ux=cos(heading),uz=sin(heading);
  const at=(i,j)=>[cx+ux*i-uz*j,cz+uz*i+ux*j];
  const local=(x,z)=>[(x-cx)*ux+(z-cz)*uz,(z-cz)*ux-(x-cx)*uz];
  function sample(x,z){
    if(!inside(x,z))return;
    const radial=hypot(x-cx,z-cz);
    if(radial>r-.66){
      const lane=sides[0].sample(x,z)||sides[1].sample(x,z);
      if(lane)return lane;
    }
    if(radial>r+.035)return;
    const [u,v]=local(x,z);
    const portal=sides.some(k=>{const {s,o}=k.stretch(x,z);return s<k.l&&abs(o)<width+.036;});
    const blocked=(!portal&&radial>r-1.91)||abs(v)>7.66&&abs(u)<14.29&&abs(v)<13.58||
      abs(v)>5.12&&abs(u)>10.51&&abs(u)<14.29&&abs(v)<9.01;
    return {y,rail:blocked,platform:true,night:true,room:radial<16,covered:abs(u)<13.2&&abs(v)<10};
  }
  function occupied(p){
    if(!p||p.hidden||p.aboard||p.swordFlight||!inside(p.x,p.z))return false;
    if(hypot(p.x-cx,p.z-cz)<r+.5)return true;
    return sides.some(s=>{
      const a=s.stretch(p.x,p.z);
      return a.s>.3&&a.s<=s.len+.16&&abs(a.o)<width+.3;
    });
  }
  function exit(x,z){
    const [u,v]=local(x,z);
    const k=sides[u>=0?1:0];
    const {s,o}=k.stretch(x,z);
    const A=abs(u),B=abs(v),f=u>=0?1:-1;
    const towards=(i,j)=>{const [x,z]=at(i*f,j);return {x,z}};
    if(s<k.len+.23&&abs(o)<width+.43){
      // The outside of the threshold is wider than the clear lane.
      if(abs(o)>width-1.265)return {x:k.x+k.dx*s,z:k.z+k.dz*s};
      return {x:k.x-k.dx*.68,z:k.z-k.dz*.68};
    }
    // Walk around the outside of the bookcases, or use the central nave.
    if(B>=13.58&&A<14.66)return towards(15.38,Math.sign(v)*14.18);
    if(A<10.52&&B>4.51)return towards(max(8.18,A),0);
    if(A>16.66&&abs(o)<3.54)return {x:k.x-k.dx*.68,z:k.z-k.dz*.68};
    return {x:k.x+k.dx*(k.l-18.526),z:k.z+k.dz*(k.l-18.526)};
  }
  return {...spec,cx,cz,sides,local,at,heading,sample,occupied,exit};
}
// Daylight must never retire a floor underneath an occupied character.
// Room furniture, flight, NPC routes and first-person view all read this
// state, including while a time slider reverses a transition.
export function moonPassages(terrain,initial=false){
  let amount=initial?1:0,active=initial,waiting=false,held=false;
  const paths=eclipses.map(e=>passage(e,terrain));
  function tick(night,dt,people,player){
    const old=active;
    held=active&&!night&&paths.some(p=>p.occupied(player));
    waiting=held;
    if(active&&!night&&!held){
      for(const a of people)if(!a.controlled&&paths.some(p=>p.occupied(a))){waiting=true;break;}
    }
    const step=min(.146,max(0,dt));
    if(night||waiting)amount=min(1,amount+step/5.18);
    else amount=max(0,amount-step/4.2);
    active=amount>=1;
    return old!==active;
  }
  function sample(x,z){
    if(!active)return;
    for(const p of paths){const result=p.sample(x,z);if(result)return result;}
  }
  function escort(p,dt){
    if(!waiting||p.controlled||p.hidden||p.aboard)return false;
    const site=paths.find(q=>q.occupied(p));if(!site)return false;
    const t=site.exit(p.x,p.z),u=t.x-p.x,v=t.z-p.z,d=hypot(u,v);
    const k=min(d,dt*10.7)/(d||1);
    p.action='walk';p.facing=p.angle=Math.atan2(u,v);p.stride+=d*k;
    p.x+=k*u;p.z+=k*v;
    p.y=site.sample(p.x,p.z)?.y??terrain.blocks.surfaceHeight(p.x,p.z);
    if(p.route)p.route.length=0;
    p.trip=null;p.checked=false;
    return true;
  }
  return {tick,sample,escort,sites:paths,
    get active(){return active},get amount(){return amount},get waiting(){return waiting},get held(){return held},
    get progress(){return fade(0,1,amount)}
  };
}
