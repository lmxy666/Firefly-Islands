import {nocturne} from './night-map.js';
import {connectRooms,dist,offset,floorShape} from './room-links.js';
import {walkable,nearest} from './room-layout.js';

const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]];
const seat=p=>p.kind==='chair'||p.kind==='sofa';
const canStand=(r,p)=>walkable(r,r.items,p.x,p.z);
const floorSpot=(r,p)=>nearest(r,r.items,p,q=>canStand(r,q));
const mix=(a,b,t)=>a+(b-a)*t;
const facing=(from,to)=>Math.atan2(to.x-from.x,to.z-from.z);
export const activityNames={sleep:'睡觉',read:'看书',snack:'吃饭',walk:'走动',up:'上楼',down:'下楼',pass:'串门',idle:'休息'};

// Flood the reachable floor, not just a list of rooms. A blocked landing
// cannot be crossed simply because the two floors are linked.
function search(net,room,start,targets){
  const visited=new Map(),queue=[];
  function offer(r,x,z,prev,link){
    let seen=visited.get(r);
    if(!seen){seen=new Set();visited.set(r,seen);}
    const k=x*256+z;
    if(seen.has(k))return;
    seen.add(k);
    if(walkable(r,r.items,x,z))queue.push({r,x,z,prev,link});
  }
  function enter(r,p,prev,link){
    const at=floorSpot(r,{x:Math.round(p.x),z:Math.round(p.z)});
    if(at&&dist(at,p)<2.8)offer(r,at.x,at.z,prev,link);
  }
  enter(room,start);
  for(const a of queue){
    const r=a.r;
    for(const goal of targets.get(r)||[]){
      if(dist(a,goal)>goal.range)continue;
      const path=[];
      for(let b=a;b;b=b.prev)path.push(b);
      return {path:path.reverse(),goal};
    }
    for(const l of r.links){
      if(dist(a,l.landing)>1.06)continue;
      const b=net.rooms.get(l.to),reverse=b.links[l.index];
      if(canStand(r,l.landing)&&canStand(b,reverse.landing))enter(b,reverse.landing,a,l);
    }
    for(const [dx,dz] of directions){
      if(dx&&dz&&(!walkable(r,r.items,a.x+dx,a.z)||!walkable(r,r.items,a.x,a.z+dz)))continue;
      offer(r,a.x+dx,a.z+dz,a);
    }
  }
  return null;
}
function choices(r,night,taken){
  const options=[];
  for(const item of r.items){
    if(taken.has(item)||(night?item.kind!=='bed':!seat(item)))continue;
    const angle=item.turn*Math.PI/2,p={...item,angle};
    const places=night?[[0,3.8],[0,-3.8],[5.25,0],[2.6,3.8],[2.6,-3.8]]:
      item.kind==='sofa'?[[3.04,0],[3.04,2],[3.04,-2]]:[[2.45,0],[.5,2.45],[.5,-2.45]];
    for(const [d,x] of places){
      const q=offset(p,d,x);
      if(canStand(r,q))options.push({...q,item,angle,range:1.08});
    }
  }
  return options;
}
// Editing a distant facade should not wake everyone in town. Only carry
// an activity across a rebuild if its whole connected home still has the
// same landings, collision geometry and furniture. Rebind item identity
// before another person can reserve a bed in the replacement network.
function continueActivities(old,next,residents){
  const checked=new Map(),targets=new Map();
  function intact(group){
    if(checked.has(group))return checked.get(group);
    const same=group.every(r=>{
      const q=next.rooms.get(r.id);
      return q&&q.group.length===group.length&&
        JSON.stringify([floorShape(r),r.items])===JSON.stringify([floorShape(q),q.items]);
    });
    if(same)for(const r of group){
      const items=next.rooms.get(r.id).items;
      r.items.forEach((p,i)=>targets.set(p,items[i]));
    }
    checked.set(group,same);
    return same;
  }
  for(const p of residents){
    const a=p.trip?.indoor;
    if(!a||a.net!==old||a.replan)continue;
    const before=old.rooms.get(a.room);
    if(!before||!intact(before.group)||a.target&&!targets.has(a.target))continue;
    a.net=next;
    if(a.target){a.target=targets.get(a.target);a.goal.item=a.target;}
    // Discard the old flood fill's prev pointers and its room references.
    a.path=a.path.map(({x,z,r,link})=>({x,z,r:next.rooms.get(r.id),link}));
  }
}
export function createHomeLife(houses,residents){
  let doors,network;
  function refresh(){
    if(doors!==houses.doors||!network){
      const next=connectRooms(houses);
      if(network)continueActivities(network,next,residents);
      doors=houses.doors;network=next;
    }
    return network;
  }
  const claimed=new Set();
  function reserved(except){
    const set=new Set(claimed);
    for(const p of residents)if(p!==except&&p.trip?.indoor?.target)set.add(p.trip.indoor.target);
    return set;
  }
  function entrances(night){
    const net=refresh();
    return [...net.byDoor].filter(([,v])=>v.room.group.some(r=>r.items.some(p=>night?p.kind==='bed':seat(p)))).map(([door])=>door);
  }
  function available(door){
    const group=refresh().byDoor.get(door)?.room.group;
    if(!group)return false;
    let count=0;
    for(const r of group)for(const p of r.items)if(seat(p))count++;
    for(const p of residents){
      const t=p.trip;
      if(t?.dayVisit&&t.phase!=='exit'&&network.byDoor.get(t.entry.door)?.room.group===group)count--;
    }
    return count>0;
  }
  function plan(a,p,night,leaving){
    const {room,gate}=network.byDoor.get(p.trip.entry.door);
    const r=network.rooms.get(a.room);
    if(!r)return false;
    const taken=reserved(p);
    const targets=leaving?new Map([[room,[{...gate,range:2.25}]]]):
      new Map(r.group.map(q=>[q,choices(q,night,taken)]));
    let route=search(network,r,a,targets);
    if(!route&&night&&!leaving&&nocturne&&(p.trip.dayVisit||p.trip.reserved)){
      // A reading room may have no bed, or the player may already have
      // taken it. Leave by the actual door and search another lodging.
      (p.skipBeds??=new Set()).add(p.trip.entry.door);
      return plan(a,p,true,true);
    }
    if(!route&&night&&!leaving){
      // No free bed: use an unoccupied seat, then a quiet floor spot.
      route=search(network,r,a,new Map(r.group.map(q=>[q,choices(q,false,taken)])));
      if(!route){
        const spots=[];
        for(const q of residents)if(q!==p&&q.trip?.indoor?.room===r.id)spots.push(q.trip.indoor);
        const at=nearest(r,r.items,{x:0,z:0},q=>canStand(r,q)&&
          !spots.some(s=>dist(q,s.goal||s)<3)&&r.gates.every(g=>dist(q,g)>4));
        if(at)route=search(network,r,a,new Map([[r,[{...at,range:.85}]]]));
      }
    }
    a.night=night;a.leaving=leaving;a.path=route?.path||[];
    a.goal=route?.goal;a.target=a.goal?.item;
    a.action='idle';a.elapsed=0;a.seated=false;a.transition=null;a.replan=false;
    return !!route;
  }
  function begin(a){
    const item=a.target;
    a.elapsed=0;a.remaining=100;a.resting=true;
    if(!item){a.action='idle';return;}
    a.approach={x:a.x,z:a.z};a.angle=a.goal.angle;
    a.x=item.x;a.z=item.z;
    if(item.kind==='bed'){
      a.action='sleep';a.y=3.52;
    }else{
      a.seated=true;
      a.action=a.night?'idle':item.kind==='chair'?'snack':'read';
      a.y=item.kind==='chair'?.29:.13;
    }
  }
  function rise(a){
    if(a.approach)Object.assign(a,a.approach);
    a.y=0;a.resting=false;a.seated=false;a.approach=null;a.target=null;
  }
  function follow(a,dt){
    const next=a.path[0];
    if(next.link){
      const l=next.link,other=next.r.links[l.index];
      const t=a.transition??={time:0,from:{x:a.x,z:a.z},room:a.room};
      t.time+=dt;
      const slope=l.kind==='pass'?other.frame.rise||0:l.frame.rise;
      const duration=Math.max(1,Math.hypot(l.length+2.12,slope||0)/5.05);
      const u=Math.min(1,t.time/duration);
      const first=u<.5,side=first?l:other;
      const fraction=first?u*2:2-2*u;
      const start=first?t.from:next;
      const end=side;
      a.action=l.kind;a.angle=side.angle+(first?0:Math.PI);a.stride+=dt*8;
      a.room=first?t.room:next.r.id;
      a.x=mix(start.x,end.x,fraction);a.z=mix(start.z,end.z,fraction);
      const fromRoom=network.rooms.get(t.room),rise=next.r.pose.baseWorld-fromRoom.pose.baseWorld;
      const travel=Math.max(0,(fraction*(l.length*.5+1.06)-1.06)/l.length);
      a.y=(first?1:-1)*travel*rise;
      if(u>=1){a.transition=null;a.path.shift();a.y=0;}
      return;
    }
    const d=dist(next,a),step=Math.min(d,dt*5.05);
    const t=d?step/d:1;
    a.action='walk';a.stride+=step*1.54;
    if(d>.01)a.angle=facing(a,next);
    a.x=mix(a.x,next.x,t);a.z=mix(a.z,next.z,t);
    if(t===1)a.path.shift();
  }
  function stay(p,dt,night,lights){
    const net=refresh(),trip=p.trip,home=net.byDoor.get(trip.entry.door);
    if(!home)return night;
    let a=trip.indoor;
    if(!a||a.net!==net){
      const prior=a&&net.rooms.get(a.room);
      const r=prior?.group===home.room.group?prior:home.room;
      const at=floorSpot(r,r===prior?{x:a.x,z:a.z}:home.gate);
      if(!at)return night;
      a=trip.indoor={...at,id:p.id,room:r.id,net,y:0,stride:0,angle:home.gate.angle+Math.PI,
        elapsed:0,remaining:100,action:'idle'};
      if(!plan(a,p,night,!night&&!trip.dayVisit)&&!night)return false;
    }
    const r=net.rooms.get(a.room);
    if(r)lights.add(r.root);
    a.elapsed+=dt;
    if(!a.transition&&(a.night!==night||a.replan)){
      // Most of the nocturnal court leave at moonrise. Their evening
      // meals are scheduled outside so the reading rooms fill in waves.
      const departing=!night&&(a.leaving||nocturne&&a.night&&p.id%5!==0);
      rise(a);
      if(!plan(a,p,night,departing)&&!night&&!departing)plan(a,p,night,true);
      trip.dayVisit=!night;
    }
    if(a.path.length){follow(a,dt);return true;}
    if(a.leaving)return false;
    if(!a.resting)begin(a);
    if(!night){
      if(a.elapsed>7&&a.seated)a.action=a.target.kind==='chair'?'read':'snack';
      if(!a.seated||a.elapsed>15+p.id%5){
        rise(a);plan(a,p,false,true);
      }
    }
    return true;
  }
  function actors(id){
    const list=[];
    for(const p of residents){
      const a=p.trip?.indoor;
      if(p.trip?.phase==='inside'&&a?.room===id)list.push(a);
    }
    return list;
  }
  function rearrange(r,items){
    if(r.items===items)return;
    const before=r.items;r.items=items;
    for(const p of residents){
      const a=p.trip?.indoor;
      if(!a||a.net!==network)continue;
      const moved=before.includes(a.target)&&!items.includes(a.target);
      const blocked=a.path.some(q=>q.r===r&&!canStand(r,q));
      if(moved||blocked||(!a.target&&a.resting&&r.group.includes(network.rooms.get(a.room))))a.replan=true;
    }
  }
  return {refresh,entrances,available,stay,actors,rearrange,
    occupied:item=>reserved().has(item),
    claim(item){if(reserved().has(item))return false;claimed.add(item);return true;},
    release:item=>claimed.delete(item)};
}
