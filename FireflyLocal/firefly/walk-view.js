import {yun} from './yun-map.js';
import {tourLanding} from './walker-space.js';
import {swordPilot} from './yun-flight.js';
import {elf} from './elf.js';
import {nocturne} from './night-map.js';
import {nightIcon} from './night-ui.js';
import {yunIcon} from './yun-ui.js';
import {elfIcon} from './elven-ui.js';
import {emberActions} from './ember-actions.js';
import {helmDisplay} from './helm-display.js';
import {furnitureActions} from './room-use.js';
import {createJourney} from './house-walk.js';
import {indoorWorld} from './house-world.js';
// Local +Z is the front of a villager. A Three camera looks down -Z.
const eyeHeight=5.24;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const controls=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
export function walkStep(p,dx,dz,map,restricted,others,journey=null){
  // Substeps keep even a sprint on the dry side of a narrow bank or fence.
  const n=Math.ceil(Math.hypot(dx,dz)/.35);
  if(!n)return 0;
  let moved=0;
  function tryMove(x,z){
    if(journey){
      const before={x:p.x,z:p.z,y:p.y};
      const crossed=journey.attempt(p,{x,z},map);
      if(crossed!==null){
        if(crossed)moved+=Math.hypot(p.x-before.x,p.z-before.z,p.y-before.y);
        return crossed;
      }
    }
    if(!map.open(x,z)||map.crossesRail?.(p,{x,z}))return false;
    const y=map.height(x,z);
    const rise=y-p.y;
    if(rise>1.12&&(!p.air||y>p.air.feet+.12))return false;
    if(rise< -(p.air?2.72:1.12))return false;
    if(restricted?.({x,z})&&!restricted(p))return false;
    for(const q of others){
      if(q===p||q.hidden||q.aboard||q.swordFlight||Math.abs(q.y-y)>6.25)continue;
      const d=(q.x-x)**2+(q.z-z)**2;
      if(d<2.7**2&&d<(q.x-p.x)**2+(q.z-p.z)**2)return false;
    }
    moved+=Math.hypot(p.x-x,p.z-z);
    p.x=x;p.z=z;p.y=y;
    return true;
  }
  for(let i=0;i<n;i++){
    const x=p.x+dx/n,z=p.z+dz/n;
    if(tryMove(x,z))continue;
    const oldX=p.x,oldZ=p.z;
    if(journey?.slide?.(p,x-oldX,z-oldZ)){
      moved+=Math.hypot(p.x-oldX,p.z-oldZ);continue;
    }
    if(Math.abs(dx)>=Math.abs(dz)){
      if(!dx||!tryMove(x,p.z))tryMove(p.x,z);
    }else if(!tryMove(p.x,z))tryMove(x,p.z);
  }
  return moved;
}

// Keep the support height separate from airborne feet. The same wall, door,
// water and construction tests run on every substep, even during a sprint.
export function advanceWalker(p,dx,dz,dt,map,restricted,others,journey,jump=false){
  if(jump&&!p.air)p.air={feet:p.y,floor:p.y,speed:13.6};
  if(!p.air)return walkStep(p,dx,dz,map,restricted,others,journey);
  const n=Math.max(1,Math.ceil(dt*60),Math.ceil(Math.hypot(dx,dz)/.25)),step=dt/n;
  let moved=0;
  for(let i=0;i<n;i++){
    const air=p.air;
    if(air)p.y=air.floor;
    moved+=walkStep(p,dx/n,dz/n,map,restricted,others,journey);
    if(!air)continue;
    air.floor=p.y;
    const clearance=Math.min(journey?.headroom?.(p)??Infinity,map.headroom?.(p.x,p.z)??Infinity);
    air.feet+=step*(air.speed-17*step);
    air.speed-=34*step;
    if(air.feet>=air.floor+clearance){
      air.feet=air.floor+clearance;
      air.speed=Math.min(0,air.speed);
    }
    if(air.feet<=air.floor&&air.speed<=0){delete p.air;continue;}
    p.y=air.feet=Math.max(air.floor,air.feet);
  }
  return moved;
}
export function createWalkView(game){
  const {THREE:T,tools,controls:orbit}=game;
  const v=tools.villagers;
  const eye=new T.PerspectiveCamera(70,1,.22,1350);
  eye.rotation.order='YXZ';
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const hud=document.createElement('section');
  hud.id='island-walk';hud.hidden=true;hud.tabIndex=-1;
  hud.setAttribute('aria-label','居民第一人称漫游');
  hud.innerHTML=`
    <div class="walk-id"><img src="ui/villager.svg" alt=""><strong></strong><span>第一人称</span></div>
    <button class="walk-back" type="button">返回小岛 <kbd>Esc</kbd></button>
    <div class="walk-dot"></div>
    <div class="walk-keys"><span><b>W A S D</b> 移动</span><span>拖动鼠标看四周</span><span><b>Shift</b> 奔跑</span><span><b>空格</b> 跳跃</span>
    <button type="button" class="walk-lock">锁定鼠标</button></div>
    <div class="walk-pad" aria-label="滑动移动"><i></i></div><div class="walk-touch">右侧滑动转头</div>
    <button type="button" class="walk-jump">跳跃</button><div class="walk-unlock">按 Esc 释放鼠标</div>`;
  if(nocturne)nightIcon('villager',hud.querySelector('.walk-id'));
  if(yun)yunIcon('villager',hud.querySelector('.walk-id'));
  if(elf)elfIcon('villager',hud.querySelector('.walk-id'));
  document.body.appendChild(hud);
  const title=hud.querySelector('strong');
  const airports=tools.airports;
  const sword=yun?swordPilot(game,hud,summon):null;
  function summon(){
    if(!sword||!pilot||control)return;
    const up=pilot.swordFlight;
    if(!sword.board(pilot,v.navigation(),journey.attached||standing||use.resting||pilot.emberPose?.lean))return;
    if(!up){
      ember.reset();nearby=null;display.hint(null);resetInput();pitch=-.34;
      game.pipeline.resetView();
    }
  }
  let control=null,nearby=null,look=0,bow=false,zoom=0,verticalPad=0,panTo=null;
  const display=helmDisplay(hud,{interact,scenic,home:()=>control?.home(),lift:n=>{verticalPad=n;}});
  function hint(){
    sword?.display(pilot,!!(control||journey.attached||use.resting));
    nearby=!control&&!pilot.swordFlight&&!journey.attached&&!pilot.air&&!standing&&!use.resting?airports.near(pilot):null;
    display.hint(nearby);
  }
  function board(h){
    control=airports.board(h,pilot);
    if(!control)return;
    resetInput();nearby=null;look=0;bow=false;zoom=0;standing=null;
    pitch=-.4;panTo=null;eye.fov=78;eye.updateProjectionMatrix();
    display.show(true);game.pipeline.resetView();
    flight(0,0,0,false);
  }
  function interact(){
    if(!nearby)return;
    airports.recall(nearby);
    if(nearby.phase==='waiting')board(nearby);
    else hint();
  }
  function scenic(){
    if(!control)return;
    bow=!bow;display.scenic(bow);
    const {x0,x1,z0,z1}=game.terrain.box,dx=(x0+x1)/2-pilot.x,dz=(z0+z1)/2-pilot.z;
    const down=Math.atan2(Math.max(20,pilot.y-8),Math.hypot(dx,dz));
    const offset=bow?Math.atan2(dx,dz)-control.yaw-look:-look;
    panTo={look:look+Math.atan2(Math.sin(offset),Math.cos(offset)),pitch:bow?-clamp(down,.47,1.25):-.4};
  }
  function disembark(){
    if(!control)return;
    hud.classList.remove('clear-view');
    airports.landPlayer(control.port,pilot);control=null;
    yaw=Math.PI;pitch=-.08;lift=pilot.y;sway=0;
    eye.fov=eye.aspect<1?82:70;eye.updateProjectionMatrix();
    display.show(false);resetInput();game.pipeline.resetView();
  }
  function flight(dt,f,r,run){
    const rise=Number(keys.has('Space'))-Number(keys.has('KeyC'))+verticalPad;
    const note=control.update(dt,clamp(f,-1,1),clamp(-r,-1,1),clamp(rise,-1,1),run);
    if(control.phase==='done'){
      disembark();position();hint();world.tick(journey);return;
    }
    const h=control.port,at=h.ship.position,heading=control.yaw;
    zoom+=((bow?1:0)-zoom)*(1-Math.exp(-dt*7));
    pilot.x=at.x+3*Math.sin(heading);pilot.z=at.z+3*Math.cos(heading);
    pilot.y=at.y+1.42;pilot.angle=pilot.facing=heading;
    if(panTo){
      const k=reduceMotion.matches?1:1-Math.exp(-dt*6);
      look+=(panTo.look-look)*k;pitch+=(panTo.pitch-pitch)*k;
      if(Math.abs(panTo.look-look)+Math.abs(panTo.pitch-pitch)<.002)panTo=null;
    }
    yaw=heading+look;lift=pilot.y;sway=0;
    position();
    // Look over the railing on the side facing the viewer, clear of the deck.
    const flank=Math.sin(look),front=Math.cos(look);
    const fore=(front<0?13:10)*front-3,side=5*flank;
    eye.position.x+=zoom*(fore*Math.sin(heading)+side*Math.cos(heading));
    eye.position.z+=zoom*(fore*Math.cos(heading)-side*Math.sin(heading));
    eye.updateMatrixWorld();
    display.update(control,note,yaw);
    journey.doors(pilot);world.tick(journey);
  }
  function embark(h,p){
    if(pilot)return false;
    if(p){
      if(!enter(p,'领航员',Math.PI/2+h.ship.rotation.y))return false;
    }else{
      if(!enter({x:h.x+3,z:h.z+5.4,stride:0},'飞艇港',Math.PI,{tour:true}))return false;
      lift=pilot.y=h.y;
    }
    if(!h.pilot)board(h);else hint();
    return true;
  }
  const ember=emberActions(game,eye,hud);
  const use=furnitureActions(game,hud,v.life);
  let seated=false,standing=null,turnLeft=0,tiltLeft=0,previousBlend=0;
  let journey=null,world=null,network=null,returnToEditor=null;
  function mount(){
    const next=v.life.refresh();
    if(network===next)return;
    use.stand();seated=false;standing=null;
    if(journey)journey.end(pilot);
    world?.dispose();network=next;
    journey=createJourney(next);world=indoorWorld(game,eye,next);
  }
  const pad=hud.querySelector('.walk-pad'),thumb=pad.querySelector('i');
  const lock=hud.querySelector('.walk-lock');
  let jumpPending=false;
  function requestJump(){
    if(pilot&&!control&&!pilot.air&&!use.resting&&!standing)jumpPending=true;
  }
  hud.querySelector('.walk-jump').onclick=requestJump;
  const keys=new Set();
  let pilot=null,yaw=0,pitch=0,lift=0,sway=0,forward=0,right=0,stickX=0,stickY=0;
  let drag=null,stick=null,ox=0,oy=0,oldControls,oldRotate;
  const locked=()=>document.pointerLockElement===hud;
  lock.hidden=!hud.requestPointerLock;
  let chatting=false;
  function pauseTalk(active){
    chatting=active;resetInput();
    if(active&&locked())document.exitPointerLock();
    if(!active&&pilot)hud.focus({preventScroll:true});
  }
  function resetInput(){
    drag=stick=null;keys.clear();jumpPending=false;
    forward=right=stickX=stickY=verticalPad=0;
    thumb.style.transform='';
  }
  function position(){
    const aspect=innerWidth/Math.max(1,innerHeight);
    if(eye.aspect!==aspect){
      eye.aspect=aspect;
      eye.fov=control?78:aspect<1?82:70;
      eye.updateProjectionMatrix();
    }
    const seat=use.pose();
    eye.position.set(pilot.x,lift+eyeHeight+sway,pilot.z);
    if(seat){
      if(!seated){
        seated=true;standing=null;
        const delta=seat.angle-yaw;
        turnLeft=Math.atan2(Math.sin(delta),Math.cos(delta));
        tiltLeft=seat.pitch-pitch;previousBlend=0;
      }
      const a=seat.blend,t=a*a*(3-2*a);
      yaw+=turnLeft*(t-previousBlend);pitch=clamp(pitch+tiltLeft*(t-previousBlend),-1.36,1.38);
      previousBlend=t;
      eye.position.lerp(new T.Vector3(seat.at.x,lift+seat.height,seat.at.z),t);
    }
    eye.rotation.set(pitch,Math.PI+yaw,0,'YXZ');
    eye.updateMatrixWorld();
  }
  function enter(p,name,heading,preview=null){
    if(pilot||(!preview&&!v.residents.has(p))||p.flight||p.hidden||p.trip)return false;
    if(!preview)v.interrupt(p);
    pilot=p;p.controlled=true;
    oldControls=orbit.enabled;oldRotate=orbit.autoRotate;
    orbit.enabled=false;orbit.autoRotate=false;
    yaw=heading??p.angle;pitch=-.035;sway=0;
    lift=p.y=game.terrain.height(p.x,p.z);
    mount();
    if(preview?.tour){returnToEditor=()=>{};pitch=preview.tilt??.045;lift=p.y=v.navigation().height(p.x,p.z);}
    else if(preview){
      returnToEditor=preview.returnToEditor;
      Object.assign(p,journey.start(preview.room,preview.at));lift=p.y;
      pitch=-.19;
    }
    position();journey.doors(p);world.tick(journey);
    game.state.touched=true;
    game.pipeline.resetView();
    document.body.classList.add('walking');
    title.textContent=name;
    hud.querySelector('.walk-back').firstChild.textContent=preview&&!preview.tour?'返回布置 ':'返回小岛 ';
    hud.hidden=false;hud.focus({preventScroll:true});
    return true;
  }
  function exit(){
    if(!pilot)return;
    if(pilot?.swordFlight)sword?.restore(pilot,v.navigation());
    ember.reset();disembark();nearby=null;display.hint(null);
    const p=pilot,done=returnToEditor;pilot=null;returnToEditor=null;
    use.stand();seated=false;standing=null;
    if(p.air){p.y=p.air.floor;delete p.air;}
    journey.end(p);world.dispose();journey=world=network=null;
    if(locked())document.exitPointerLock();
    resetInput();
    p.controlled=false;
    if(!done)v.interrupt(p);
    orbit.enabled=oldControls;orbit.autoRotate=oldRotate;
    document.body.classList.remove('walking');
    hud.hidden=true;hud.blur();
    game.pipeline.resetView();done?.();
  }
  function turn(dx,dy){
    const speed=Math.min(.006,2.4/Math.max(450,innerHeight));
    panTo=null;
    if(control)look-=dx*speed;else yaw-=dx*speed;
    pitch=clamp(pitch-dy*speed,-1.36,1.38);
  }
  function move(dt,map,restricted){
    if(chatting)return;
    const key=k=>Number(keys.has(k));
    const pan=dt*1.9*(key('ArrowLeft')-key('ArrowRight'));
    if(pan||key('ArrowUp')||key('ArrowDown'))panTo=null;
    if(control)look+=pan;else yaw+=pan;
    pitch=clamp(pitch+dt*1.4*(key('ArrowUp')-key('ArrowDown')),-1.36,1.38);
    const f=key('KeyW')-key('KeyS')-stickY,r=key('KeyD')-key('KeyA')+stickX;
    const run=key('ShiftLeft')||key('ShiftRight')||Math.hypot(stickX,stickY)>.93;
    if(control){flight(dt,f,r,run);return;}
    if(sword&&pilot.swordFlight){
      const down=sword.step(pilot,map,dt,yaw,f,r,key('Space')-key('KeyC'),run);
      lift=pilot.y;sway=0;position();sword.display(pilot,false);
      if(down){resetInput();pitch=-.09;game.pipeline.resetView();}
      journey.doors(pilot);world.tick(journey);
      return;
    }
    const speed=(run?16:9)/Math.max(1,Math.hypot(f,r));
    const blend=1-Math.exp(-dt*19);
    forward+=(f*speed-forward)*blend;right+=(r*speed-right)*blend;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const p=pilot;
    mount();
    use.tick(journey.flight||p.air||jumpPending?null:journey.room,p,yaw,dt,Math.hypot(f,r)>.08);
    if(seated&&!use.resting){
      standing={at:eye.position.clone(),t:0};seated=false;
    }
    if(use.resting)forward=right=0;
    if(!journey.attached&&!p.air)p.y=map.height(p.x,p.z);
    const moved=advanceWalker(p,(s*forward-c*right)*dt,(c*forward+s*right)*dt,dt,map,restricted,v.residents,journey,jumpPending&&!use.resting);
    jumpPending=false;
    p.facing=p.angle=yaw;p.stride+=moved*1.2;
    lift+=clamp(1-Math.exp(-dt*20),0,1)*(p.y-lift);
    lift=clamp(lift,p.y-.38,p.y+.38);
    const bob=reduceMotion.matches||p.air?0:Math.sin(p.stride)*Math.min(.054,moved/Math.max(.001,dt)*.006);
    sway+=(bob-sway)*blend;
    if(returnToEditor){
      const label=journey.room?.title||pilot.region?.(p)||'岛上';
      if(title.textContent!==label)title.textContent=label;
    }
    position();hint();
    if(standing){
      standing.t+=dt/.28;
      if(standing.t>=1||reduceMotion.matches)standing=null;
      else{eye.position.lerp(standing.at,(1-standing.t)**2);eye.updateMatrixWorld();}
    }
    journey.doors(p);world.tick(journey);
  }
  function keyboard(e){
    if(!pilot||chatting||e.code==='KeyT')return;
    if(e.type==='keyup')keys.delete(e.code);
    if(e.code==='Escape'){
      e.stopImmediatePropagation();
      if(e.type==='keydown')exit();
      return;
    }
    if(e.altKey||e.metaKey||e.ctrlKey){
      if(e.code==='KeyZ'||e.code==='KeyY')e.stopImmediatePropagation();
      return;
    }
    if(sword&&!control&&e.code==='KeyQ'){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keydown'&&!e.repeat)summon();return;
    }
    if(sword&&pilot.swordFlight&&['KeyH','Space','KeyC','KeyE','KeyG','KeyX','KeyB'].includes(e.code)){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keydown'&&!e.repeat){
        if(e.code==='KeyH')sword.view();
        else if(e.code==='Space'||e.code==='KeyC')keys.add(e.code);
      }
      return;
    }
    if(!control&&['KeyG','KeyB','KeyX'].includes(e.code)){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keydown'&&!e.repeat)ember.action(e.code);
      return;
    }
    if(e.code==='KeyE'&&nearby){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keydown'&&!e.repeat)interact();
      return;
    }
    if(control&&['KeyC','Space','KeyF','KeyR','KeyE','KeyH'].includes(e.code)){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keydown'&&!e.repeat){
        if(e.code==='KeyH')hud.classList.toggle('clear-view');
        else if(e.code==='KeyF')scenic();
        else if(e.code==='KeyR'){hud.classList.remove('clear-view');control.home();}
        else if(e.code==='KeyE'){panTo=null;look=0;pitch=bow?-.58:-.4;}
        else keys.add(e.code);
      }
      return;
    }
    if(e.code==='Space'){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keydown'&&!e.repeat)requestJump();
      return;
    }
    if(e.type==='keydown'&&!e.repeat&&use.key(e.code)){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(e.key==='Tab'||e.key==='Enter'||e.key===' ')return;
    e.stopImmediatePropagation();
    if(controls.has(e.code)){
      e.preventDefault();
      if(e.type==='keydown')keys.add(e.code);
    }
  }
  addEventListener('keydown',keyboard,true);addEventListener('keyup',keyboard,true);
  addEventListener('blur',resetInput);
  document.addEventListener('visibilitychange',resetInput);
  addEventListener('cottage-reset',exit);
  hud.querySelector('.walk-back').onclick=exit;
  lock.onclick=()=>{
    try{hud.requestPointerLock()?.catch(()=>{lock.hidden=true;});}catch{lock.hidden=true;}
  };
  document.addEventListener('pointerlockchange',()=>{
    hud.classList.toggle('locked',locked());resetInput();
  });
  document.addEventListener('pointerlockerror',()=>{lock.hidden=true;});
  document.addEventListener('mousemove',e=>{
    if(pilot&&locked())turn(e.movementX,e.movementY);
  });
  hud.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('button')||locked())return;
    e.preventDefault();
    if(pad.contains(e.target)){
      const rect=pad.getBoundingClientRect();
      stick=e.pointerId;ox=rect.left+rect.width/2;oy=rect.top+rect.height/2;
    }else if(drag===null){
      drag=e.pointerId;oxLook=e.clientX;oyLook=e.clientY;
    }
    hud.setPointerCapture(e.pointerId);
    motion(e);
  });
  let oxLook=0,oyLook=0;
  function motion(e){
    if(e.pointerId===stick){
      const x=e.clientX-ox,y=e.clientY-oy,r=Math.max(36,Math.hypot(x,y));
      stickX=x/r;stickY=y/r;
      thumb.style.transform='translate('+stickX*36+'px,'+stickY*36+'px)';
    }else if(e.pointerId===drag){
      turn(e.clientX-oxLook,e.clientY-oyLook);oxLook=e.clientX;oyLook=e.clientY;
    }
  }
  hud.addEventListener('pointermove',motion);
  function up(e){
    if(e.pointerId===drag)drag=null;
    if(e.pointerId===stick){stick=null;stickX=stickY=0;thumb.style.transform='';}
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(event,up);
  function visit(room,at,done){
    const heading=room.pose.yaw+Math.atan2(-at.x,-at.z);
    return enter({x:room.pose.x,z:room.pose.z,stride:0},room.title,heading,{room,at,returnToEditor:done});
  }
  function afterResidents(dt,map){
    if(pilot&&!pilot.swordFlight)ember.tick(dt,pilot,map,!journey.attached&&!use.resting,!!control||!!use.pose()?.bed);
  }
  function tour(x,z,name,region,heading=Math.PI,tilt=.045){
    if(pilot)return false;
    const where=tourLanding(x,z,heading,v.navigation(),v.residents);
    return !!where&&enter({...where,stride:0,region},name,heading,{tour:true,tilt});
  }
  return {pauseTalk,enter,visit,exit,move,embark,ember,afterResidents,get helm(){return control;},tour,get attached(){return !!control||!!pilot?.swordFlight||!!journey?.attached;},
    get preview(){return !!returnToEditor;},get journey(){return journey;},get camera(){return pilot?eye:null;},get person(){return pilot;}};
}
