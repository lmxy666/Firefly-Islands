// Both player and AI reserve a real resident. The ordinary foot movement,
// meals and airship crew resume only after the passenger is back on land.
import {palaceRise} from './yun-towers.js';
import {yunOld,landings,nearestPeak,passages,clamp,soft,noise} from './yun-map.js';
import {ridgeSurvey,skyArch} from './yun-precipice.js';
const obstacles=[...ridgeSurvey,skyArch];
const {cos,sin,max,min,abs,hypot,PI}=Math;
const gap=(p,q)=>hypot(q.x-p.x,q.z-p.z);
const beside=landings.map(()=>[]);
for(const [x,z,u,v] of passages){
  const a=nearestPeak(x,z).id,b=nearestPeak(u,v).id;
  beside[a].push(b);beside[b].push(a);
}
if(!yunOld){beside[1].push(3);beside[3].push(1);}
function crowns(beds){
  const all=beds.wood.scan(()=>true);
  return all.map(t=>({x:t.root[0],z:t.root[2],y:t.root[1]+1.21*t.height,r:t.height*(t.kind==='fir'?.29:.48)}));
}
function gates(terrain,x,z){
  for(const [u,v,r] of terrain.yunStops||[])if(r>2&&abs(z-v)<6.9&&abs(x-u)<11.9)return true;
  return false;
}
function openSpot(p,map,terrain,beds,trees,people,skip){
  const {x,z}=p;
  if(!map.open(x,z)||terrain.edge(x,z)<3.81||terrain.water.at(x,z)<1.32||gates(terrain,x,z))return false;
  if(terrain.airports?.sample(x,z)||terrain.highWalk?.sample(x,z)||terrain.bridges?.sample(x,z))return false;
  if(trees.some(t=>abs(t.x-x)<t.r&&abs(t.z-z)<t.r&&gap(t,p)<t.r*.87))return false;
  if((beds.sheds.shown||[]).some(h=>gap(h,p)<h.foot+3.53))return false;
  for(const o of people)if(o!==skip&&!o.hidden&&!o.aboard&&!o.swordFlight&&gap(o,p)<3.6)return false;
  return true;
}
export function flightField(terrain,beds,people){
  let wood,trees=[];
  const checkTrees=()=>{
    const mesh=beds.wood.mesh,state=mesh?.userData?.skeleton||mesh?.geometry||beds.wood.records;
    if(state!==wood||!wood){wood=state;trees=crowns(beds);}
  };
  function landing(p,map,skip,limit=24){
    checkTrees();
    for(let j=0;j<=125;j++){
      const d=limit*Math.sqrt(j/125),a=j*2.39996;
      const q={x:p.x+d*cos(a),z:p.z+d*sin(a)};
      if(openSpot(q,map,terrain,beds,trees,people,skip))return {...q,y:map.height(q.x,q.z)};
    }
  }
  function skyFloor(x,z){
    checkTrees();
    const distance=terrain.edge(x,z);
    let h=distance> -11?terrain.blocks.surfaceHeight(x,z)+16:20;
    for(const a of beds.sheds.shown||[]){
      const r=a.foot+6;
      if(abs(a.x-x)>r+18||abs(a.z-z)>r+18)continue;
      const top=a.baseWorld+a.form.wall+palaceRise(a.form)+11;
      h=max(h,top-2.18*max(0,hypot(x-a.x,z-a.z)-r));
    }
    for(const t of trees){
      if(abs(t.x-x)>t.r+11||abs(t.z-z)>t.r+11)continue;
      h=max(h,t.y+5-max(0,hypot(t.x-x,t.z-z)-t.r)*2.1);
    }
    for(const [u,v,y,w] of obstacles){
      const d=hypot(x-u,z-v);
      if(d>w*2.1+40)continue;
      const top=max(y+30-2.46*max(0,d-w*1.24),.89*y+24-2.64*max(0,d-w*1.84));
      h=max(h,top);
    }
    for(const [u,v,r] of terrain.yunStops||[])if(r>2&&abs(z-v)<15&&abs(x-u)<19)h=max(h,terrain.blocks.surfaceHeight(u,v)+32);
    for(const p of terrain.highWalk?.pavilions||[]){
      const d=hypot(x-p.x,z-p.z);if(d<30)h=max(h,p.y+36-max(0,d-13)*2);
    }
    const path=terrain.highWalk?.sample(x,z);if(path)h=max(h,path.y+14);
    const bridge=terrain.bridges?.sample(x,z);
    if(bridge)h=max(h,bridge.y+14);
    const pier=terrain.airports?.sample(x,z);
    if(pier)h=max(h,pier.y+45);
    return max(21,h,terrain.sky?.raised(x,z)??0);
  }
  function canLeave(p,map){
    checkTrees();
    return openSpot(p,map,terrain,beds,trees,people,p);
  }
  function safeReturn(p,map,from){
    return landing(p,map,p,34)||landing(from,map,p,20)||landings.map(([x,z])=>landing({x,z},map,p,28)).find(Boolean);
  }
  return {canLeave,landing,skyFloor,safeReturn};
}
function resetOnGround(p,q){
  p.x=q.x;p.z=q.z;p.y=q.y;p.action='idle';p.elapsed=0;p.stride=0;
  p.flight=null;p.swordFlight=null;p.checked=false;p.retry=0;p.remaining=.83;p.duration=.83;
}
export function flightSchedule(terrain,beds,people,interrupt){
  const field=flightField(terrain,beds,people);
  let clock=.52,cycle=0,timer=0,launched=0,arrived=0;
  function ready(p,map){
    return !p.aboard&&!p.flight&&!p.hidden&&!p.trip&&!p.pair&&!p.talking&&!p.controlled&&!p.emberPose?.offering&&
      (p.nextFlight||0)<timer&&field.canLeave(p,map);
  }
  function begin(p,target,map){
    const from={x:p.x,y:map.height(p.x,p.z),z:p.z};
    const angle=Math.atan2(target.x-from.x,target.z-from.z),range=gap(from,target);
    const roll=(cycle%2===0?1:-1)*min(31,range*.112);
    const run=t=>({
      x:from.x+(target.x-from.x)*t+roll*sin(PI*t)*cos(angle),
      z:from.z+(target.z-from.z)*t-roll*sin(PI*t)*sin(angle)
    });
    let altitude=max(from.y,target.y)+43+21*noise(p.id+cycle);
    for(let i=0;i<=30;i++){
      const q=run(i/30);
      altitude=max(altitude,field.skyFloor(q.x,q.z)+7);
    }
    interrupt(p);
    const work={from,target,altitude,run,angle,roll,time:0,span:6.43+range/36.5,manual:false,glow:0};
    p.flight={sword:true};p.swordFlight=work;p.action='sword';p.angle=p.facing=angle;
    p.duration=p.remaining=work.span;launched++;
  }
  function takeOff(map){
    let n=0;const all=[...people];
    for(const p of all)if(p.swordFlight&&!p.swordFlight.manual)n++;
    if(n>=min(5,Math.ceil(all.length/9)))return;
    for(let i=0;i<all.length;i++){
      const p=all[(i+cycle*13)%all.length];
      if(!ready(p,map))continue;
      const group=beside[nearestPeak(p.x,p.z).id];
      const [x,z]=landings[group[(cycle+p.id)%group.length]];
      const dest=field.landing({x,z},map,p);
      if(!dest||all.some(o=>o.swordFlight?.target&&gap(dest,o.swordFlight.target)<9))continue;
      begin(p,dest,map);return;
    }
  }
  function tick(dt,map,night){
    timer+=dt;
    if(!night&&(clock-=dt)<0){
      takeOff(map);cycle++;clock=2.57+.43*noise(cycle);
    }
    for(const p of people){
      const f=p.swordFlight;
      if(!f||f.manual)continue;
      const d=dt*(night?1.67:1);
      const t=clamp((f.time+=d)/f.span),u=soft(.19,.81,t);
      if(t>.755&&!f.approach){
        const at=field.landing(f.target,map,p,15);
        if(at)Object.assign(f.target,at);
        f.approach=true;
      }
      const q=f.run(u);
      const ascent=soft(0,.245,t),descent=1-soft(.757,1,t);
      p.x=q.x;p.z=q.z;
      p.y=f.from.y*(1-ascent)+f.target.y*(1-descent)+f.altitude*ascent*descent+
        sin(PI*t)*(7+cos(p.id+t*13)*1.12);
      const ahead=f.run(min(1,u+.014));
      if(u<.995)p.facing=p.angle=Math.atan2(ahead.x-q.x,ahead.z-q.z);
      p.action='sword';p.elapsed+=d;p.remaining=max(0,f.span-f.time);
      f.glow=soft(0,.067,t)*(1-soft(.928,1,t));
      f.bank=sin(PI*u)*f.roll/192;
      if(t<1)continue;
      const spot=field.landing(f.target,map,p,13)||field.safeReturn(p,map,f.from)||f.from;
      resetOnGround(p,spot);p.nextFlight=timer+40+(p.id%18);arrived++;
    }
  }
  return {tick,field,get launched(){return launched},get arrived(){return arrived}};
}

// Player flight keeps yaw and camera controls in walk-view. A second press
// chooses a real, unobstructed clearing and flies the last few metres for you.
export function swordPilot(game,hud,toggle){
  const v=game.tools.villagers,field=v.swords.field;
  const status=document.createElement('button'),tips=document.createElement('div'),pad=document.createElement('div');
  const placard=document.createElement('output'),name=hud.querySelector('.walk-id span');
  status.type='button';status.className='sword-call';status.title='御剑起落（Q）';
  status.innerHTML='<svg viewBox="0 0 46 46" width="28" height="28" aria-hidden="true"><g stroke="#30273c" stroke-width="2.7" stroke-linejoin="round"><path fill="#cbfff4" d="M13 29L32 8 42 4 37 15 18 34Z"/><path stroke="#5ba9a8" stroke-width="2" d="M16 31 37 9"/><path fill="#196266" d="M5 38 15 26 21 32 10 43Z"/><path fill="#ffcc64" d="M6 24 14 25 24 34 22 41 19 35 9 30Z"/><path fill="#f37657" d="M8 39Q18 38 19 44L14 42 9 44Z"/></g></svg><span>御剑</span> <kbd>Q</kbd>';
  status.onclick=toggle;
  tips.className='sword-keys';tips.innerHTML='<span><b>W A S D</b> 飞行</span><span><b>Shift</b> 加速</span><span><b>空格</b> 升</span><span><b>C</b> 降</span><span><b>Q</b> 落地</span><span><b>H</b> 隐藏界面</span>';
  pad.className='sword-pad';pad.innerHTML='<button type="button">上升</button><button type="button">下降</button>';
  placard.className='sword-note';placard.hidden=true;
  hud.append(status,tips,pad,placard);
  let axis=0,expiry=0;
  [...pad.children].forEach((b,i)=>{
    b.onpointerdown=e=>{e.stopPropagation();b.setPointerCapture(e.pointerId);axis=i?-1:1};
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>axis=0;
  });
  const announce=text=>{placard.hidden=!text;placard.value=text;expiry=performance.now()+2180};
  function show(mounted){
    hud.classList.toggle('on-sword',mounted);hud.classList.remove('sword-view');
    status.querySelector('span').textContent=mounted?'落地':'御剑';
    name.textContent=mounted?'御剑飞行':'第一人称';axis=0;
    announce('');
  }
  function board(p,map,blocked){
    if(p.swordFlight){
      const f=p.swordFlight;
      if(f.stop){f.stop=null;announce('继续御剑');return false;}
      if(f.time<.81)return false;
      const spot=field.landing(p,map,p,43);
      if(!spot){announce('下方没有落脚处，飞到空地上方再试');return false;}
      f.stop={spot,start:{x:p.x,y:p.y,z:p.z},time:0,span:clamp((p.y-spot.y)/74+gap(p,spot)/68,1.08,4.21)};
      hud.classList.remove('sword-view');announce('正在落地，再按 Q 取消');return true;
    }
    if(blocked||p.flight||p.air||p.trip){announce('请先走到室外站稳');return false;}
    if(!field.canLeave(p,map)){
      announce('到远离屋檐、山门和树冠的空地起飞');return false;
    }
    const from={x:p.x,y:p.y,z:p.z};
    p.flight={sword:true};
    p.swordFlight={manual:true,from,time:0,vx:0,vz:0,vy:0,glow:0,bank:0,angle:p.angle,
      base:max(p.y+53,field.skyFloor(p.x,p.z)+7)};
    p.action='sword';show(true);return true;
  }
  function restore(p,map){
    const f=p.swordFlight;
    if(f?.manual)resetOnGround(p,field.safeReturn(p,map,f.from)||f.from);
    show(false);
  }
  function display(p,indoors){
    if(placard.value&&performance.now()>expiry)announce('');
    status.hidden=indoors;
    if(p.swordFlight?.manual)name.textContent=nearestPeak(p.x,p.z).title+' · 高度 '+round(p.y);
  }
  const round=Math.round;
  function step(p,map,dt,yaw,forward,strafe,rise,fast){
    const f=p.swordFlight;
    f.time+=dt;
    f.glow=soft(0,.31,f.time);p.angle=p.facing=yaw;
    if(f.stop){
      const {spot,start,span}=f.stop,t=clamp((f.stop.time+=dt)/span),v=soft(0,.51,t),u=soft(.34,1,t);
      if(t<.86&&!map.open(spot.x,spot.z)){f.stop=null;announce('落脚处被占用，请重新选择');return;}
      p.x=start.x+(spot.x-start.x)*v;p.z=start.z+(spot.z-start.z)*v;
      p.y=start.y+(spot.y-start.y)*u+sin(PI*t)*4.61;
      f.glow=1-soft(.86,1,t);
      if(t>=1){resetOnGround(p,spot);show(false);return true;}
      return;
    }
    if(f.time<1.25){
      p.y=f.from.y+(f.base-f.from.y)*soft(0,1.25,f.time);return;
    }
    const {box}=game.terrain,blend=1-Math.exp(-dt*5.2),speed=(fast?94:46)/max(1,hypot(forward,strafe));
    const c=cos(yaw),s=sin(yaw);
    f.vx+=(speed*(s*forward-c*strafe)-f.vx)*blend;
    f.vz+=(speed*(c*forward+s*strafe)-f.vz)*blend;
    f.vy+=((fast?62:36)*clamp(rise+axis,-1,1)-f.vy)*blend;
    f.bank+=(-.18*strafe-f.bank)*blend;
    p.x=clamp(p.x+f.vx*dt,box.x0-79,box.x1+79);p.z=clamp(p.z+f.vz*dt,box.z0-79,box.z1+79);
    const minY=field.skyFloor(p.x,p.z);
    const ahead=max(minY,field.skyFloor(p.x+.27*f.vx,p.z+.27*f.vz)-3,field.skyFloor(p.x+.48*f.vx,p.z+.48*f.vz)-7);
    p.y=clamp(max(p.y+f.vy*dt,p.y+(ahead-p.y)*(1-Math.exp(-dt*7))),minY,max(336,minY));
  }
  return {board,restore,step,display,view:()=>hud.classList.toggle('sword-view')};
}
