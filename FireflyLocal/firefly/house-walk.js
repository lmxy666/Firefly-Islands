import {world,local,offset} from './room-links.js';
import {walkable,roomHeadroom} from './room-layout.js';

export const deck=r=>r.pose.baseWorld+.14;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function relative(frame,p){
  const x=p.x-frame.x,z=p.z-frame.z,c=Math.cos(frame.angle),s=Math.sin(frame.angle);
  return {side:x*c-z*s,along:x*s+z*c};
}
export function rampHeight(r,other,l,t){
  return deck(r)+(deck(other)-deck(r))*clamp(t/l.length+.5,0,1);
}
export function onFloor(room,pos){
  const p=local(room.pose,pos);
  return walkable(room,room.items,p.x,p.z);
}
export function doorRange(d,p){
  const x=p.x-d.x,z=p.z-d.z;
  return {along:x*d.nx+z*d.nz,side:x*d.nz-z*d.nx};
}
export function stepHeight(d,along,ground){
  if(!d.run)return ground;
  const landing=d.landing??1.5;
  // Interpolate through tread centres, easing into the bank only at the toe.
  const slope=clamp((along-landing+.575)/Math.max(1.15,d.run-landing+1.15),0,1);
  const y=d.y+.06-slope*d.drop;
  return y+(ground-y)*clamp((along-d.run+.52)/1.0,0,1);
}
export const porchLength=d=>Math.max(5.8,(d.run||0)+1.2);
// Movement always stays in island coordinates. A stair is a bounded ramp
// under the visible treads. Its ends, not a timer, select the current floor.
export function createJourney(net){
  let room=null,flight=null,porch=null,back=null;
  function start(r,point){
    room=r;flight=null;porch=null;
    const p=world(r.pose,point);
    return {...p,y:deck(r)};
  }
  function doors(p){
    for(const [d,{room:r}] of net.byDoor){
      const {side,along}=doorRange(d,p);
      const open=(!room||room===r)&&!flight&&Math.abs(side)<d.width+1.6&&
        Math.abs(along)<7.7&&(porch===d||Math.abs(p.y-d.y)<8);
      if(open&&!d.playerOpen&&d.swing<.1)d.push=along>=0;
      d.playerOpen=open;
      if(!open&&d.swing<=0)d.push=false;
    }
  }
  function traverse(p,q,l,other){
    const frame={...l.frame,angle:room.pose.yaw+l.angle};
    const {along,side}=relative(frame,q),old=relative(frame,p);
    const half=l.length/2,limit=l.width*.5-.43;
    if(!flight&&Math.abs(side)>limit)return false;
    if(!flight&&(along< -half-.25||old.along> -half+.25||along<=old.along))return false;
    const slope=(deck(other)-deck(room))/l.length;
    // Measure the horizontal approach at normal speed. Only scale the
    // part of a stride that falls on the incline, including in reverse.
    const scale=Math.hypot(1,slope),arc=half*scale;
    const travel=old.along+clamp(old.along,-half,half)*(scale-1)+along-old.along;
    const t=travel-clamp(travel,-arc,arc)*(1-1/scale);
    // Slide along the handrail even when it is oblique to both world axes.
    const pos=offset(frame,t,clamp(side,-limit,limit));
    if(t>half+.26||t< -half-.26){
      const next=t>0?other:room;
      if(!onFloor(next,pos))return false;
      room=next;flight=null;
      Object.assign(p,pos,{y:deck(next)});
    }else{
      flight=l;
      Object.assign(p,pos,{y:rampHeight(room,other,l,t)});
    }
    return true;
  }
  function threshold(p,q,d,r,map){
    const {along,side}=doorRange(d,q),out=d.run+.92;
    const limit=Math.max(.6,(d.half??d.width)-.52);
    if(Math.abs(side)>limit){
      if(!porch||along<-.9||along>d.run+.25)return false;
      const extra=side-clamp(side,-limit,limit);
      q={x:q.x-extra*d.nz,z:q.z+extra*d.nx};
    }
    if(along>out||along< -2.16)return false;
    if(d.swing<.82&&Math.abs(along)<1.14&&Math.abs(along)<Math.abs(doorRange(d,p).along))return false;
    if(along< -1.82&&!onFloor(r,q))return false;
    // Bypass only this facade, never a tree, rail or neighbouring wall
    // across the steps. Checking the bank itself here would block raised landings.
    if(along>=0&&map.clear&&!map.clear(q.x,q.z,r.pose))return false;
    const land=(map.ground??map.height)(q.x,q.z);
    const y=along<0?deck(r):stepHeight(d,along,land);
    if(!room&&!porch){
      if(along<-.15||Math.abs(p.y-y)>1.05||!map.open(q.x,q.z)&&along>d.run+.48)return false;
      back={x:p.x,y:p.y,z:p.z};
    }
    if(along>d.run+.48&&porch&&!map.open(q.x,q.z))return false;
    room=along<0?r:null;
    porch=along< -1.82||along>d.run+.48?null:d;
    Object.assign(p,q,{y});return true;
  }
  function attempt(p,q,map){
    if(flight)return traverse(p,q,flight,net.rooms.get(flight.to));
    if(porch){
      const r=net.byDoor.get(porch).room;
      if(threshold(p,q,porch,r,map))return true;
      const {along}=doorRange(porch,q);
      if(along< -1.45&&onFloor(r,q)){room=r;porch=null;Object.assign(p,q,{y:deck(r)});return true;}
      if(along>=Math.max(1.7,porch.run-.24)&&map.open(q.x,q.z)&&Math.abs(p.y-map.height(q.x,q.z))<.8){
        porch=null;room=null;Object.assign(p,q,{y:map.height(q.x,q.z)});return true;
      }
      return false;
    }
    if(room){
      for(const l of room.links)if(traverse(p,q,l,net.rooms.get(l.to)))return true;
      for(const d of room.doors)if(threshold(p,q,d,room,map))return true;
      if(!onFloor(room,q))return false;
      Object.assign(p,q,{y:deck(room)});return true;
    }
    for(const [d,{room:r}] of net.byDoor){
      const {along,side}=doorRange(d,q);
      const half=d.half??d.width;
      if(along<-.25||along>d.run+.6||Math.abs(side)>half+.5)continue;
      if(threshold(p,q,d,r,map))return true;
      if(along<d.run-.1||along<1.65)return false;
    }
    return null;
  }
  // Resolve a glancing hit in the wall's local frame. World X/Z sliding
  // alone sticks on diagonal walls when both components point into them.
  function slide(p,dx,dz){
    if(!room||flight||porch)return false;
    const a=local(room.pose,p),q=local(room.pose,{x:p.x+dx,z:p.z+dz});
    const u=q.x-a.x,v=q.z-a.z;
    let best=0,at=null;
    function tangent(tx,tz){
      const amount=tx*u+tz*v;
      if(Math.abs(amount)<=best)return;
      const x=a.x+tx*amount,z=a.z+tz*amount;
      if(walkable(room,room.items,x,z)){best=Math.abs(amount);at={x,z};}
    }
    tangent(1,0);tangent(0,1);
    if(room.round){
      const distance=Math.hypot(a.x,a.z);
      if(distance>room.w-1.7)tangent(a.z/distance,-a.x/distance);
    }
    for(const l of room.links){
      const {side,along}=relative(l,a);
      if(l.kind==='pass'&&along> -1||Math.abs(side)<l.width/2+.8&&Math.abs(along)<l.length/2+.8){
        tangent(Math.cos(l.angle),-Math.sin(l.angle));
        if(l.kind!=='pass')tangent(Math.sin(l.angle),Math.cos(l.angle));
      }
    }
    if(!at||best<.00001)return false;
    Object.assign(p,world(room.pose,at));return true;
  }
  function end(p){
    for(const d of net.byDoor.keys())d.playerOpen=false;
    if((room||porch)&&back)Object.assign(p,back);
  }
  function headroom(p){
    if(porch||flight)return 1.15;
    if(!room)return Infinity;
    const {x,z}=local(room.pose,p);
    return roomHeadroom(room,x,z);
  }
  return {start,attempt,slide,doors,end,headroom,get room(){return room;},get attached(){return !!(room||porch);},get flight(){return flight;}};
}
