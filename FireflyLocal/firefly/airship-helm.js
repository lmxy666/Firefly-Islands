// The helm drives the same hull and propeller as the scheduled service.
// Positive yaw is a left turn, with the bow along local +X at the berth.
import {ranges,crest} from './throne.js';
import {palaceRise} from './yun-towers.js';
import {yun} from './yun-map.js';
import {elf} from './elf.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const delta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const ease=(x,y,n,dt)=>x+(y-x)*(1-Math.exp(-n*dt));
const approach=(x,y,s)=>x+clamp(y-x,-s,s);
export function airspace(terrain,beds,port){
  const land=terrain.blocks.surfaceHeight;
  const peaks=[];
  function add(x,z,r,y){
    if(Number.isFinite(x+z+r+y))peaks.push({x,z,r,y:y+15});
  }
  for(const b of beds.sheds.records){
    add(b.x,b.z,Math.hypot(...b.half)+15,(b.baseWorld??land(b.x,b.z))+(b.form?.wall||20)+(yun?palaceRise(b.form):b.form?.roof||0));
  }
  for(const {rock:b} of beds.stones.scan(()=>true))
    if(b.kind)add(b.x,b.z,b.reach+11,b.y+b.rayReach);
  for(const tree of beds.wood.scan(()=>true)){
    const [x,,z]=tree.root;
    add(x,z,tree.foot+14,land(x,z)+Math.max(43,tree.foot*4));
  }
  if(ranges)for(const [x,z,r,height] of crest)add(x,z,r+12,land(x,z)+height);
  if(elf)for(const t of terrain.groveTrees||[])add(t.x,t.z,t.r+55,land(t.x,t.z)+t.height);
  for(const [x,z,r,y] of terrain.yunPeaks||terrain.grovePeaks||[])add(x,z,r+14,y);
  terrain.sky?.flightBounds((x,z,r,y)=>add(x,z,r+14,y+23));
  const base=Math.max(port.y+46,ranges?98:68);
  const ceiling=peaks.reduce((m,p)=>Math.max(m,p.y),Math.max(base,port.altitude))+26;
  // A sloping buffer around a roof or summit starts lifting the hull before
  // it reaches the obstacle. Outside the island there is no terrain to sample.
  const floor=(x,z)=>{
    let y=base;
    for(const b of peaks){
      if(b.y<=y)continue;
      const d=Math.hypot(x-b.x,z-b.z);
      y=Math.max(y,b.y-Math.max(0,d-b.r)*.95);
    }
    if(terrain.edge(x,z)>0)y=Math.max(y,land(x,z)+38);
    return y;
  };
  const {x0,x1,z0,z1}=terrain.box;
  const cx=(x0+x1)/2,cz=(z0+z1)/2;
  return {floor,ceiling,top:Math.max(330,ceiling+190),cx,cz,
    radius:Math.max(220,Math.hypot(x1-x0,z1-z0)/2+105,Math.hypot(port.x-cx,port.z-cz)+80)};
}

export function helm(port,space){
  const ship=port.ship,at=ship.position;
  let phase=port.phase==='cruise'?'fly':'launch',speed=0,vertical=0,turn=0;
  const distance=()=>Math.hypot(at.x-port.x,at.z-port.z);
  function home(){
    if(phase==='land'||phase==='return')return;
    phase=distance()<1?'land':'return';
    speed=turn=vertical=0;
  }
  function update(dt,throttle,rudder,climb,fast){
    const floor=space.floor(at.x,at.z);
    let note='';
    if(phase==='launch'){
      at.y=approach(at.y,floor,dt*24);
      if(at.y>=floor)phase='fly';
    }else if(phase==='return'){
      const d=distance(),safe=space.ceiling;
      if(at.y<safe)at.y=approach(at.y,safe,dt*35);
      const error=delta(Math.atan2(at.z-port.z,port.x-at.x)-ship.rotation.y);
      ship.rotation.y+=clamp(error,-dt*1.58,dt*1.58);
      if(at.y>=safe&&Math.abs(error)<.16){
        const step=Math.min(d,dt*Math.min(68,6+d*1.8));
        if(d>.001){at.x+=(port.x-at.x)*step/d;at.z+=(port.z-at.z)*step/d;}
        if(d-step<.01)phase='land';
      }
    }else if(phase==='land'){
      ship.rotation.y+=clamp(delta(-ship.rotation.y),-dt*1.6,dt*1.6);
      at.x=port.x;at.z=port.z;
      if(at.y>port.y+29||Math.abs(delta(ship.rotation.y))<.02){
        at.y=approach(at.y,port.y,dt*Math.min(38,5+(at.y-port.y)*1.3));
      }
      if(at.y===port.y){ship.rotation.y=0;phase='done';}
    }else if(phase==='fly'){
      speed=ease(speed,throttle*(fast?60:30),3.7,dt);
      turn=ease(turn,rudder*1.08,6,dt);
      vertical=ease(vertical,climb*(fast?42:24),5,dt);
      ship.rotation.y+=turn*dt;
      const x=at.x+speed*dt*Math.cos(ship.rotation.y),z=at.z-speed*dt*Math.sin(ship.rotation.y);
      const d=Math.hypot(x-space.cx,z-space.cz);
      if(d>space.radius){
        at.x=space.cx+(x-space.cx)*space.radius/d;
        at.z=space.cz+(z-space.cz)*space.radius/d;
        note='航线边界';
      }else{at.x=x;at.z=z;}
      const limit=space.floor(at.x,at.z);
      if(at.y<limit)at.y=approach(at.y,limit,dt*66);
      else at.y=clamp(at.y+vertical*dt,limit,space.top);
      if(!note&&climb<0&&at.y<=limit+.1)note='安全高度';
      if(climb>0&&at.y>=space.top-.1)note='高度上限';
    }
    ship.material.uniforms.propAngle.value+=dt*(5+Math.abs(speed)*.13);
    return note;
  }
  return {update,home,distance,get phase(){return phase;},get yaw(){return Math.PI/2+ship.rotation.y;},port};
}
