// A deterministic tree skeleton. The same root and main forks drive the large
// landmark, smaller player-planted trees, trailing ivy and the house brackets.
const {cos,sin,hypot,PI}=Math,T=PI*2,pi=PI;
export const hash=n=>{const s=sin(n*7.651+44.188)*27541.23;return s-Math.floor(s);};
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const unit=v=>{const n=hypot(...v);return n<1e-8?[0,1,0]:v.map(a=>a/n)};
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const arc=(a,b,c,d,t)=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
const gold=[1,.72,.25],wood=[.64,.401,.31],inner=[.85,.61,.43],aqua=[.47,1,.94],ivy=[.19,.53,.35],pink=[.99,.6,.77];
const baseUV=[[0,0],[1,0],[1,1],[0,1]];
export function tools(){
  const quads=[];
  function face(points,dye,kind=17.1,tone=0,uv=baseUV,normals){
    const [a,b,,d]=points;
    const n=cross(sub(b,a),sub(d,a));
    if(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])<1e-7)return;
    quads.push({points,facade:dye,kind,tone,normal:unit(n),normals,uv});
  }
  function tube(knots,color,kind=17.1,count=7,twist=0,flutes=0){
    let last,ns,prior,H=0;
    for(let i=0;i<knots.length;i++){
      const [x,y,z,r]=knots[i],b=i?knots[i-1]:knots[0],d=knots[Math.min(i+1,knots.length-1)];
      const axis=unit([d[0]-b[0],d[1]-b[1],d[2]-b[2]]);
      const f=unit(cross(axis,prior||[0,0,1]));
      const g=unit(cross(f,axis));
      prior=g;
      const normal=[],ring=[];
      for(let j=0;j<count;j++){
        const a=j*T/count+twist*i;
        const w=r*(1+flutes*cos(a*6+.24*i)+.65*flutes*sin(a*3-.61*i));
        const v=f.map((t,k)=>t*cos(a)+g[k]*sin(a));
        normal.push(v);
        ring.push([x+w*v[0],y+w*v[1],z+w*v[2]]);
      }
      const h=H+hypot(x-b[0],y-b[1],z-b[2]);
      if(i)for(let j=0;j<count;j++){
        const l=(j+1)%count,u=j/count,a=(j+1)/count;
        face([last[j],ring[j],ring[l],last[l]],color,kind,flutes*.42*cos(j*2.7),
          [[u,H],[u,h],[a,h],[a,H]],[ns[j],normal[j],normal[l],ns[l]]);
      }
      H=h;last=ring;ns=normal;
    }
  }
  function curl(a,b,c,d,dye,kind=17.1,sides=6,segments=9){
    tube(Array.from({length:segments+1},(_,j)=>arc(a,b,c,d,j/segments)),dye,kind,sides);
  }
  function gem(x,y,z,r,h,c=aqua,kind=17.2){
    tube([[x,y-h*.58,z,r*.006],[x,y-h*.12,z,r],[x,y+h*.105,z,r*.97],[x,y+h*.52,z,r*.006]],c,kind,6);
  }
  function loop(x,y,z,r,w,dye,kind=17.1,rx=1){
    tube(Array.from({length:31},(_,i)=>[x+cos(i*T/30)*r*rx,y,z+sin(i*T/30)*r,w]),dye,kind,4);
  }
  return {quads,tube,curl,face,gem,loop};
}

function bouquet(model,center,radius,seed,dye,hero){
  const {face}=model,[x,y,z]=center;
  const size=hero?10:8,n=hero?63:28;
  // Tufts are rounded and slightly flattened, with asymmetrical serrated tips
  // and many individual leaves. Their normals follow the *whole* tuft.
  const at=(a,b,s=1)=>{
    const k=radius*(1+.074*cos(3*a+seed)+.08*sin(5*a-2*b+seed))*s;
    return [x+cos(a)*cos(b)*k,y+(.54*sin(b)-.09*cos(b)*sin(3*a+seed))*k,z+sin(a)*cos(b)*k*.86];
  };
  let last,ln;
  for(const b of [-1.56,-.58,.13,.94,1.558]){
    const ring=[],normal=[];
    for(let i=0;i<size;i++){
      const a=T*i/size;
      ring.push(at(a,b));normal.push(unit([cos(a)*cos(b),sin(b)+.54,sin(a)*cos(b)]));
    }
    if(last)for(let i=0;i<size;i++){
      const j=(i+1)%size;
      face([last[i],ring[i],ring[j],last[j]],dye,17.31,.09*sin(seed+4*i)+.065*b,baseUV,[ln[i],normal[i],normal[j],ln[j]]);
    }
    last=ring;ln=normal;
  }
  for(let i=0;i<n;i++){
    const a=i*2.39996+seed,b=Math.asin(1.88*(i+.1)/n-.88);
    const s=.97+.14*hash(i+3*seed),w=radius*(.105+.093*hash(i+seed+5));
    const p=at(a,b,s),dx=cos(a),dz=sin(a),u=.1*sin(i+seed),t=.09+.12*hash(i+seed);
    const q=at(a,b+.17,s-.13),k=radius*t*(1+.16*cos(seed+i));
    const tip=[p[0]+k*(dx+.25*dz),p[1]-k*(.97-.51*sin(b)),p[2]+k*(dz-.25*dx)];
    const norm=unit([dx*cos(b),sin(b)+.82,dz*cos(b)]);
    face([q,[p[0]-w*dz,p[1]+w*u,p[2]+w*dx],tip,[p[0]+w*dz,p[1]-w*u,p[2]-w*dx]],dye,17.32,
      .145*hash(seed+i)+.08*sin(b),baseUV,[norm,norm,norm,norm]);
  }
}

export function arbor(model,tree,near,height){
  const {tube,curl,gem,face,loop}=model;
  const {x,z,hero}=tree,base=height(x,z),s=tree.height/150;
  const treeSeed=x*3.17+z*.918;
  const xyz=(dx,dy,dz,r)=>[x+dx*s,base+dy*s,z+dz*s,r*s];
  const point=(a,r,h,w)=>xyz(cos(a)*r,h,sin(a)*r,w);
  const tint=hero?[1,.42,.62]:x<180?[.36,.86,.61]:[.58,.54,1];
  const points=[xyz(0,-3,0,11),xyz(0,3,0,9.3),xyz(-1.2,12,0,7.2),xyz(-2,24,1.6,6.45),
    xyz(2,37,3,6),xyz(5,49,2,5.5),xyz(4,59,-1,5),xyz(1,66,-3,5.6),xyz(-4,74,-5,6.3),
    xyz(-5,84,-6,5.9),xyz(-1,95,-4,5.4),xyz(8,108,-3,4.3),xyz(11,121,0,3.15),xyz(9,131,3,1.82),xyz(6,143,5,.32)];
  tube(points,wood,17,24,.153,.096);
  // Flying buttress roots taper down onto the sampled ground on each side.
  for(let i=0;i<11;i++){
    const a=T*i/11+.21,len=15+13*hash(i+treeSeed);
    const knots=Array.from({length:9},(_,j)=>{
      const t=j/8,d=5+len*t,h=18*(1-t)**4+.35;
      const p=point(a+.29*sin(t*4+i)*t,d,h,(3.8-.6*cos(i))*(1-t)**1.54+.09);
      const outer=Math.min(1,Math.max(0,(d-8)/5));
      p[1]=height(p[0],p[2])+s*(h*(1-outer*.94)-.45-.99*outer*(1-t));
      return p;
    });
    tube(knots,i%2?wood:inner,17,7,.04,.1);
  }
  // Metallic marquetry winds up the fluted trunk. Nested gold arcs surround
  // the moonstone on the side facing the lakeside path.
  for(const dir of [-1,1])for(let i=0;i<3;i++){
    const knots=[];
    for(let j=0;j<=35;j++){
      const t=j/35,u=t*10,p=mix(points[Math.floor(u)],points[1+Math.floor(u)],u%1);
      const a=T*i/3+dir*(.24+3.54*t+.53*sin(t*9));
      knots.push([p[0]+cos(a)*p[3]*1.025,p[1],p[2]+sin(a)*p[3]*1.025,s*(.05+.24*sin(t*pi))]);
    }
    tube(knots,gold,17.1,4);
  }
  const iris=xyz(4.6,45,8.8,1);
  gem(iris[0],iris[1],iris[2],2.13*s,8.4*s,[.5,1,.94]);
  for(const k of [1,1.4])for(const dir of [-1,1]){
    tube(Array.from({length:22},(_,j)=>{
      const t=j/21;
      return xyz(3.8+(t-.5)*3+dir*3.6*k*sin(pi*t),45+k*(t-.5)*14.6,8.8-.62*cos(2*pi*t),.22);
    }),gold,17.1,4);
  }
  // House bases follow their actual resolved support and soil, including
  // relocated and rotated houses. Never run branches through a room.
  for(const h of near){
    const dx=h.x-x,dz=h.z-z,dist=hypot(dx,dz),u=dx/dist,v=dz/dist;
    const ground=height(h.x,h.z),high=h.baseWorld-ground;
    const gap=dist-Math.max(h.form.w,h.form.d)-.7;
    if(gap<tree.r||gap>32*s)continue;
    if(h.form.support||h.form.stilts){
      const fit=h.baseWorld-.86,at=(d,w,y,r)=>[x+u*d-v*w,y,z+v*d+u*w,r];
      const foundation=near.find(p=>p.houseId!=null&&p.houseId===h.form.support?.id)??h;
      // Intersect each support with the near face, including diagonally
      // placed or rotated walls. The cut end is buried in the stone cornice.
      function reach(width){
        const c=cos(foundation.yaw),s=sin(foundation.yaw);
        let lo=tree.r,hi=dist;
        for(let i=0;i<9;i++){
          const d=(lo+hi)*.5,[a,,b]=at(d,width,fit,1);
          const X=a-foundation.x,Z=b-foundation.z,f=foundation.form;
          const inside=f.type==='round'?hypot(X,Z)<f.w:Math.abs(X*c-Z*s)<f.w&&Math.abs(X*s+Z*c)<f.d;
          if(inside)hi=d;else lo=d;
        }
        return hi+.44;
      }
      for(const side of [-1,1]){
        const width=Math.min(h.form.w,h.form.d)*.61;
        const edge=reach(side*width);
        if(edge>=dist)continue;
        curl(at(0,0,base+Math.max(5,high*.34),2.8*s),
          at(edge*.39,side*2,fit-7,2.4*s),at(edge*.77,side*width,fit-2,1.82*s),
          at(edge,side*width,fit-.26,1.02*s),inner,17,9);
        curl(at(1,0,base+high*.43,.21*s),at(edge*.39,side*2,fit-4.9,.27*s),
          at(edge*.77,side*width,fit+.17,.14*s),at(edge,side*width,fit+.51,.07*s),gold);
      }
      if(h.form.stilts){
        const w=Math.min(h.form.w,h.form.d);
        loop(h.x,fit-.31,h.z,w,.7,inner);loop(h.x,fit,h.z,w+.49,.15,gold);
      }
    }
  }
  const clearance=(cx,cy,cz,r)=>!near.some(h=>{
    const roof=h.baseWorld+h.form.wall+h.form.roof;
    return cy+r>h.baseWorld-1&&cy-r<roof+2&&hypot(cx-h.x,cz-h.z)<r+Math.max(h.form.w,h.form.d)*1.29+1;
  });
  const dim=hero?1:.82;
  let id=0;
  function cloud(p,r,seed){
    const [cx,cy,cz]=p;
    if(!clearance(cx,cy,cz,r))return;
    const hue=hash(seed+128);
    const color=tint.map((c,i)=>c*(.79+.27*hue)+[.14,.23,.18][i]*hue);
    bouquet(model,p,r,seed,color,hero);
    for(let j=0;j<(hero?4:3);j++){
      const a=j*2.4+seed,rs=r*(.44+.28*hash(j+seed)),d=r*(.65+.14*hash(seed+3*j));
      const hallo=[cx+d*cos(a),cy+r*(.35*hash(seed+j*5)-.21),cz+d*sin(a)*.88];
      if(clearance(...hallo,rs))bouquet(model,hallo,rs,seed+51*j,color.map(v=>v*(.81+.29*hash(seed+j+30))),hero);
    }
  }
  function pendant(p,t,flower){
    const [x0,y0,z0]=p,h=(10+18*hash(t))*s;
    const path=Array.from({length:10},(_,j)=>[x0+.8*s*sin(.38*j+t),y0-h*j/9,z0+.61*s*cos(j*.53+t),s*(flower?.16:.11)]);
    if(!clearance(x0,y0-h*.5,z0,h*.53))return;
    tube(path,flower?ivy:gold,17.1,4);
    for(let j=1;j<10;j++){
      const [u,v,w]=path[j];
      if(!flower&&j!==9)continue;
      const radius=s*(flower?1.07-j*.046:1.15);
      if(flower){
        const a=j*2.4+t,q=cos(a)*radius,b=sin(a)*radius;
        for(const side of [-1,1])
          face([[u,v+.54*s,w],[u+q*side*.32+b,v-.35*s,w+b*side*.32-q],
            [u+q*side*2.2,v-radius*2.9,w+b*side*2.2],[u+q*side*.34-b,v-.39*s,w+b*side*.34+q]],
            j>5?pink:tint,17.33,.04*j);
      }else{
        gem(u,v,w,radius,4*s,hash(t)>.5?[1,.84,.45]:aqua);
        gem(u,v+1.93*s,w,radius*.73,1.34*s,gold,17.1);
      }
    }
  }
  // Stagger the skyline and lift the boughs over bridges and roofs.
  for(const [floor,count] of [6,5,4,1].entries()){
    for(let i=0;i<count;i++){
      const a=i*T/count+floor*1.78+.18,seed=++id+treeSeed;
      const span=([59,48,28,7][floor]+12*hash(seed)-6)*dim;
      const up=[87,105,123,138][floor]+13*hash(seed+10)-7;
      const start=points[[7,9,11,12][floor]],mid=point(a-.21,span*.57,up-19,3.4),end=point(a,span,up,1.3);
      const first=point(a+.13,span*.27,up-22,4.25);
      curl([...start.slice(0,3),4.7*s],first,mid,end,wood,17,9,8);
      const bend=arc(start,first,mid,end,.65);
      for(const side of [-1,1]){
        const branch=point(a+side*.4,span*.86,up+8*hash(seed+side),.36);
        curl([...bend.slice(0,3),2.05*s],point(a+.09*side,span*.64,up-9,1.5),
          point(a+.28*side,span*.8,up-9,1),branch,inner,17,6,6);
        if(side>0||floor===0)cloud(branch,s*(9.6+3.4*hash(seed*2)),seed+side*153);
      }
      cloud(end,s*(13.8+3.65*hash(seed+6)),seed);
      if(floor<2){
        for(let k=0;k<(hero?11:5);k++){
          const p=point(a+(hash(seed*k+12)-.5)*.52,span+(hash(k+seed*5)-.38)*12,up-2,.2);
          pendant(p,k+seed,k%4!==0);
        }
      }
    }
  }
}
