import {nocturne} from './night-map.js';
import {yun} from './yun-map.js';
import {bounds,walkable} from './room-layout.js';
import {local,world,offset} from './room-links.js';

const labels={bed:nocturne?'在绒棺中沉睡':'躺下休息',sofa:nocturne?'坐上长榻':yun?'坐上罗汉榻':'坐在沙发上',chair:'坐下'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function nearbySeat(room,player,yaw,includeLights=false){
  if(!room)return null;
  const from=local(room.pose,player),heading=yaw-room.pose.yaw;
  let best=null,score=Infinity;
  for(const item of room.items){
    const lamp=includeLights&&item.kind==='lamp';
    if(!lamp&&!labels[item.kind])continue;
    const [w,d]=bounds(item);
    const dx=item.x-from.x,dz=item.z-from.z;
    const gap=Math.hypot(Math.max(0,Math.abs(dx)-w),Math.max(0,Math.abs(dz)-d));
    if(gap>3.25)continue;
    const facing=(dx*Math.sin(heading)+dz*Math.cos(heading))/Math.max(.01,Math.hypot(dx,dz));
    if(lamp&&(facing<.66||gap>2.35))continue;
    if(facing<-.18||gap+2.5*(1-facing)>=score)continue;
    const angle=item.turn*Math.PI/2;
    const side=-dx*Math.cos(angle)+dz*Math.sin(angle);
    const bed=item.kind==='bed';
    const dest=offset({...item,angle},bed?-2.36:item.kind==='sofa'?.45:.14,
      item.kind==='sofa'?clamp(side,-1.44,1.44):0);
    // Do not reach through partitions, stairs or other furniture.
    const other=room.items.filter(p=>p!==item);
    let free=true;
    for(let j=1;j<10;j++){
      const x=from.x+(dest.x-from.x)*j/10,z=from.z+(dest.z-from.z)*j/10;
      if(!walkable(room,other,x,z)){free=false;break;}
    }
    if(!free)continue;
    score=gap+2.5*(1-facing);
    if(lamp){
      best={item,switchRoom:room,label:room.lightsOff?'打开房间灯':'关闭房间灯'};
      continue;
    }
    best={item,bed,label:labels[item.kind],at:world(room.pose,dest),angle:room.pose.yaw+angle};
  }
  return best;
}

// Keep the player's feet at the valid approach point. Only the head moves
// onto the furniture. Standing up therefore never needs a collision bypass.
export function furnitureActions(game,hud,life){
  const bar=document.createElement('div');
  bar.className='walk-use';bar.hidden=true;
  bar.innerHTML='<button type="button"><kbd>E</kbd> <span></span></button><button type="button"><kbd>F</kbd> '+(nocturne?'睡到傍晚 7 点':'睡到早上 7 点')+'</button>';
  const [use,sleep]=bar.children;
  const label=use.lastChild;
  const shade=document.createElement('div');
  shade.className='walk-sleep';shade.textContent=nocturne?'安眠':'晚安';shade.hidden=true;
  hud.append(bar,shade);
  let target=null,seat=null,elapsed=0,dream=0,awake=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function stand(){
    if(seat)life.release(seat.item);
    target=seat=null;dream=elapsed=0;awake=false;
    shade.hidden=bar.hidden=true;
  }
  function activate(){
    if(dream)return;
    if(seat){stand();return;}
    if(target?.switchRoom){
      const room=target.switchRoom;
      room.lightsOff=!room.lightsOff;
      hud.focus({preventScroll:true});game.pipeline.resetView();
      return;
    }
    if(!target||!life.claim(target.item))return;
    seat=target;
    elapsed=0;
    hud.focus({preventScroll:true});
  }
  function nap(){
    if(!seat?.bed||dream)return;
    dream=.001;awake=false;
    shade.textContent=nocturne?'安眠':'晚安';shade.style.opacity='0';shade.hidden=false;bar.hidden=true;
    hud.focus({preventScroll:true});
  }
  use.onclick=activate;sleep.onclick=nap;
  return {
    stand,
    get resting(){return !!seat;},
    key(code){
      if(seat&&!dream&&['KeyW','KeyA','KeyS','KeyD'].includes(code))stand();
      if(code==='KeyE'){activate();return true;}
      if(code==='KeyF'&&seat?.bed){nap();return true;}
      return false;
    },
    tick(room,p,yaw,dt,moving){
      if(seat&&!room?.items.includes(seat.item))stand();
      if(dream){
        dream+=dt;
        const phase=reduce.matches?.55:1;
        const t=dream/phase;
        shade.style.opacity=String(clamp(Math.min(t*2.5,(1.9-t)*2.5),0,1));
        if(t>=.55&&!awake){
          game.climate.wakeMorning();game.pipeline.resetView();
          shade.textContent=nocturne?'入夜 · 19:00':'早安 · 07:00';awake=true;
        }
        if(t>=1.9)stand();
        return;
      }
      if(seat&&moving)stand();
      if(!seat)target=nearbySeat(room,p,yaw,true);
      const taken=!seat&&target&&life.occupied(target.item);
      const text=seat?'起身':taken?'居民正在使用':target?.label;
      if(text&&label.textContent!==text)label.textContent=text;
      bar.hidden=!text;sleep.hidden=!seat?.bed;
      use.disabled=!!taken;
      if(seat)elapsed+=dt;
    },
    pose(){
      if(!seat)return null;
      return {...seat,height:seat.bed?3.55:4.08,pitch:seat.bed?.19:-.1,
        blend:reduce.matches?1:clamp(elapsed/.38,0,1)};
    }
  };
}
