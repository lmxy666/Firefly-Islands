// A guide visitor does not belong to the resident set. Share the same
// personal space with them as with a possessed resident, including on the
// first frame, when a local may already be standing at a landmark.
const {cos,sin,atan2,ceil,abs,PI}=Math;
const at=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
function openLine(map,a,b){
  const n=ceil(Math.sqrt(at(a,b))/.3);
  let prev=map.height(a.x,a.z);
  for(let i=1;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
    if(!map.open(x,z))return false;
    const y=map.height(x,z);
    if(!Number.isFinite(y)||abs(y-prev)>1.12)return false;
    prev=y;
  }
  return true;
}
export function tourLanding(x,z,heading,map,residents){
  const clear=(a,b)=>{
    const y=map.height(a,b);
    for(const p of residents){
      if(p.hidden||p.aboard||p.swordFlight||abs(p.y-y)>6.25)continue;
      if((a-p.x)**2+(b-p.z)**2<3.67**2)return false;
    }
    return true;
  };
  const origin={x,z};
  if(map.open(x,z)&&clear(x,z))return origin;
  // Prefer a short step back, keeping the same view of the landmark.
  // Staying on the same piece of walkable terrain avoids crossing a wall.
  const start=map.open(x,z);
  for(const r of [1.68,2.74,3.94,5.15,6.6,8.4]){
    for(let i=0;i<20;i++){
      const a=heading+(i%2?-1:1)*ceil(i*.5)*PI*.1;
      const u=x-r*sin(a),v=z-r*cos(a);
      if(!map.open(u,v)||!clear(u,v))continue;
      if(start?!openLine(map,origin,{x:u,z:v}):abs(map.height(u,v)-map.height(x,z))>1.3)continue;
      return {x:u,z:v};
    }
  }
  return null;
}

// Splice a short arc into this walker's route only if their next step
// would touch the visitor. No island-wide replan or exchange of places.
export function passVisitor(p,to,visitor,map){
  if(!visitor||visitor===p||visitor.aboard||visitor.swordFlight||
      abs(visitor.y-p.y)>6.25||at(p,visitor)>4.4**2)return;
  const d=at(to,visitor);
  if(d>3.05**2||d>=at(p,visitor))return;
  const route=p.route;
  let i=route.length-1;
  while(i>=0&&at(route[i],visitor)<3.56**2)i--;
  if(i<0)return false;
  const goal=route[i];
  const a=atan2(p.z-visitor.z,p.x-visitor.x),b=atan2(goal.z-visitor.z,goal.x-visitor.x);
  const short=atan2(sin(b-a),cos(b-a));
  // Try the shorter side first. The other one may be the clear side of
  // a flight of stairs or the safe side of a lake.
  for(const angle of [short,short+(short>0?-2:2)*PI]){
    const n=Math.max(1,ceil(abs(angle)/.52));
    const arc=[];
    let last=p;
    for(let j=0;j<=n;j++){
      const theta=a+angle*j/n;
      const q={x:visitor.x+3.61*cos(theta),z:visitor.z+3.61*sin(theta),road:!!goal.road};
      if(!openLine(map,last,q))break;
      arc.push(q);last=q;
    }
    if(arc.length!==n+1||!openLine(map,last,goal))continue;
    route.splice(i+1,route.length-i-1,...arc.reverse());
    return true;
  }
  return false;
}
