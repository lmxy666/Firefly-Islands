import {dwarf} from './dwarf.js';
import {emberAudio} from './ember-audio.js';
import {emberModels,smokeTrail} from './ember-models.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
const arc=(a,b,c,d,t)=>ramp(a,b,t)*(1-ramp(c,d,t));
export const burnTime=64;
export function emberActions(game,eye,hud){
  const {THREE:T,tools:{villagers:v}}=game;
  const audio=emberAudio(game.sound),V=(...args)=>new T.Vector3(...args);
  const panel=document.createElement('div');
  panel.className='ember-panel';
  panel.innerHTML=`<button type="button" data-ember="g"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M10 1c2 5-4 5-2 9 1 2 2 3 4 3 4 0 6-5 2-9 0 2 0 3-1 3 0-2-1-4-3-6ZM6 14h12v2H6zm0 3h12v4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/></svg><kbd>G</kbd><span>点烟</span><i hidden></i></button>
    <button type="button" data-ember="x" hidden><kbd>X</kbd>吸一口</button>
    <button type="button" data-ember="b" hidden title="靠近并看向一位居民"><kbd>B</kbd><span>帮忙点烟</span></button>
    <output hidden></output>`;
  hud.append(panel);
  const [toggle,puff,share]=panel.querySelectorAll('button'),note=panel.querySelector('output');
  const primary=toggle.querySelector('span'),meter=toggle.querySelector('i');
  let model,smoke,mine,player=null,target=null,guest=null,mode='idle',age=0;
  let clock=0,burn=0,breath=5,remaining=1,feedback=0,ready=false,canShare=false;
  let map,load=0,solo=null,displayState='';
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const others=new Map(),pool=[];
  const forward=V(),base=V(),tip=V(),direction=V(),velocity=V(),last=V(),tmp=V();
  const local=(x,y,z)=>V(x,y,z).applyMatrix4(eye.matrixWorld);
  function init(){
    if(model)return;
    model=emberModels(game,dwarf);smoke=smokeTrail(game,model.root);mine=model.cigarette();
  }
  function say(text){
    note.textContent=text;note.hidden=false;feedback=2;
  }
  function canMeet(p){
    if(!canShare||p===player||p.controlled||p.hidden||p.aboard||p.flight||p.trip||p.seated||p.talking||p.pair||p.action==='sleep')return false;
    const dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);
    if(d<2.65||d>7.8||Math.abs(p.y-player.y)>1.65)return false;
    const facing=eye.getWorldDirection(forward);
    if(tmp.set(dx,p.y+(dwarf?4.18:4.93)-eye.position.y,dz).normalize().dot(facing)<.905)return false;
    for(let i=1;i<6;i++)if(!map.open(player.x+i*dx/6,player.z+i*dz/6))return false;
    return true;
  }
  // Lean back when standing toe to toe, but don't move the walker or cross a wall.
  function spaceBehind(p){
    const dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);
    let back=0;
    while(back+.2<=5.4-d){
      const k=(back+.2)/d,x=player.x+dx*k,z=player.z+dz*k;
      if(!map.open(x,z)||Math.abs(map.height(x,z)-player.y)>1.1)break;
      back+=.2;
    }
    return back;
  }
  function frameGuest(g){
    const {p,t}=g,dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);
    const blend=arc(0,.68,1.52,2.13,t);
    if(reduceMotion.matches||!blend)return;
    const back=Math.min(g.back,spaceBehind(p))*blend;
    eye.position.x+=dx*back/d;eye.position.z+=dz*back/d;
    const pitch=Math.atan2(p.y+(dwarf?3.82:4.36)-eye.position.y,d+back-2);
    eye.rotation.x+=(pitch-eye.rotation.x)*blend*.9;
    const turn=Math.atan2(dx,dz)-eye.rotation.y;
    eye.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*blend*.7;
    eye.updateMatrixWorld();
  }
  function find(){
    let best=Infinity,choice=null;
    if(canShare)for(const p of v.residents){
      if(others.has(p)||!canMeet(p))continue;
      const rating=Math.hypot(p.x-player.x,p.z-player.z)-9*tmp.dot(forward);
      if(rating<best){best=rating;choice=p;}
    }
    return choice;
  }
  function endGuest(p){
    const g=others.get(p);if(!g)return;
    if(guest===g)guest=null;
    if(solo===g)solo=null;
    delete p.emberPose;g.cig.o.visible=false;
    others.delete(p);pool.push(g.cig);
  }
  const release=.72,spinAxis=V(),spin=new T.Quaternion();
  let drawAtFlick=0;
  function windup(){
    drawAtFlick=arc(0,.44,.94,1.35,breath);
    mode='windup';age=0;breath=5;
  }
  function action(key){
    if(!player||panel.hidden)return false;
    if(key==='KeyB'){
      if(guest||mode==='light'||mode==='windup'||breath<1.4)return true;
      const p=find();
      if(!p){say('走近一点，面向空闲的居民');return true;}
      const back=reduceMotion.matches?0:spaceBehind(p);
      if(Math.hypot(player.x-p.x,player.z-p.z)+back<4.1){say('太近了，往后退一步');return true;}
      init();audio.prepare();v.interrupt(p);
      guest={p,cig:pool.pop()||model.cigarette(),t:0,lit:false,back};
      others.set(p,guest);
      p.emberPose={head:new T.Matrix4(),lean:0,offering:true};
    }else if(key==='KeyG'){
      if(guest)return true;
      if(mode==='idle'){
        init();audio.prepare();mode='light';age=burn=0;remaining=1;breath=5;ready=false;
      }else if(mode==='lit')windup();
      else if(mode==='light'&&!ready){mode='idle';mine.o.visible=false;}
    }else if(key==='KeyX'){
      if(mode==='lit'&&breath>2.1&&!guest)breath=0;
      else if(mode==='idle')say('先按 G 点烟');
    }else return false;
    return true;
  }
  for(const btn of [toggle,puff,share])btn.onclick=()=>{action('Key'+btn.dataset.ember.toUpperCase());hud.focus({preventScroll:true});};
  function reset(){
    player=guest=target=solo=null;canShare=false;age=burn=load=0;
    mode='idle';ready=false;breath=5;note.hidden=true;
    for(const p of others.keys())endGuest(p);
    if(model){
      smoke.clear();model.root.visible=mine.o.visible=model.hand.visible=model.lighter.visible=false;
      model.hot.value.w=0;
    }
    audio.set(false);
  }
  function show(){
    const busy=!!guest,state=[mode,busy,ready,breath<2.1,breath<1.4,canShare,!!target].join('/');
    if(mode==='lit')meter.style.transform='scaleX('+remaining.toFixed(3)+')';
    if(displayState===state)return;
    displayState=state;
    primary.textContent=mode==='idle'?'点烟':mode==='light'?(ready?'已点燃':'收起'):mode==='lit'?'弹出去':'弹烟中';
    toggle.disabled=busy||mode==='light'&&ready||mode==='windup'||mode==='fly';
    puff.hidden=mode!=='lit';puff.disabled=breath<2.1||busy;
    meter.hidden=mode!=='lit';
    share.hidden=!canShare;share.disabled=busy||mode==='light'||mode==='windup'||breath<1.4;
    share.classList.toggle('near',!!target);
    share.querySelector('span').textContent=busy?'正在点烟':target?'给居民点烟':'帮忙点烟';
  }
  // 'at' is the exact world-space tip. The lid and thumb move before the
  // flame reaches it. While sharing, extend the arm in the direction of the face.
  function strike(at,t,other){
    const {lighter,lid,fire,strikeThumb,hot}=model;
    const hold=arc(.16,.85,1.52,2.08,t),open=arc(.30,.63,1.59,1.78,t);
    const lit=arc(.77,.91,1.45,1.61,t);
    lighter.visible=true;
    lighter.quaternion.copy(eye.quaternion);
    lighter.position.copy(local(other?.26:-.44,-1.54,-1.47))
      .lerp(tmp.set(0,-.245,-.012).applyQuaternion(eye.quaternion).add(at),hold);
    lighter.rotateZ(-.21*(1-hold));lighter.rotateY(-.23);
    lid.rotation.z=2.31*open;
    strikeThumb(arc(.39,.67,.72,.83,t));
    fire.visible=lit>.01;fire.scale.y=lit*(.97+.12*Math.sin(52*t));
    fire.rotation.z=.105*Math.cos(26*t);
    hot.value.set(at.x,at.y,at.z,lit*.94);
  }
  function exhale(origin,vec){
    for(let i=0;i<6;i++)smoke.emit(origin,V(Math.random()-.5,Math.random()*.67,Math.random()-.5)
      .addScaledVector(vec,1.5+Math.random()*2.5),true);
  }
  function updateGuests(dt,emit){
    for(const [p,g] of others){
      const pose=p.emberPose,c=g.cig;
      if(!pose||!v.residents.has(p)||p.hidden||p.trip||p.flight||p.controlled||p.aboard||
          g.t>29){endGuest(p);continue;}
      const prev=g.t;g.t+=dt;
      const t=g.t;
      if(g===guest){
        pose.lean=arc(.18,.75,1.46,2.08,t);
        const delta=Math.atan2(player.x-p.x,player.z-p.z)-p.angle;
        p.facing=p.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*13);
        if(prev<.77&&t>=.77)audio.click();
        if(t>=1.03&&!g.lit){g.lit=true;if(!ready)solo=g;}
        if(t>=2.13){pose.offering=false;pose.lean=0;guest=null;}
      }
      if(t<.28)continue;
      const stretch=ramp(.28,.64,t)*(1-ramp(28.36,29,t));
      c.o.visible=true;c.o.scale.setScalar(stretch);
      c.o.position.set(.17,dwarf?-.65:-.48,dwarf?1.57:1.36).applyMatrix4(pose.head);
      direction.set(.28,dwarf?-.08:-.17,1).transformDirection(pose.head);
      model.aim(c.o,direction);
      const pull=arc(1,1.21,1.52,1.77,t);
      const len=c.shape(clamp((29-t)/28),g.lit,pull);
      c.tip.copy(c.o.position).addScaledVector(direction,len*stretch);
      if(g.lit&&emit)smoke.emit(c.tip,V(0,.45,0));
      if(prev<2.13&&t>=2.13)exhale(c.tip,direction);
      if(g===guest)strike(c.tip,t,true);
    }
  }
  // Wrist is framed in view space. Rotate around the live grip, never the
  // wrist origin: this keeps the filter in contact all the way to release.
  function placeHand(draw,lightPose,t){
    const {hand,pose,grip}=model;
    const curl=arc(.015,.41,.59,.792,t);
    const snap=arc(.7,.805,.98,1.25,t);
    const cock=ramp(0,.33,t)*(1-ramp(.54,.74,t));
    const stretch=ramp(.53,.73,t);
    const exit=ramp(.93,1.28,t);
    const narrow=Math.min(1,eye.aspect/1.25);
    const sway=Math.sin(clock*2.18)*.013;
    const pull=guest?arc(0,.33,1.74,2.1,guest.t):0;
    pose(curl,snap,draw);
    hand.visible=true;
    hand.rotation.set(.23+.12*lightPose-.30*curl+.17*snap,
       -.27+.55*lightPose+1.50*curl+.95*snap,
       .94-.33*lightPose+.44*curl-.44*snap+.014*Math.sin(clock*1.6),'ZYX');
    hand.quaternion.premultiply(eye.quaternion);
    base.set((.777-.252*lightPose-.465*draw-.262*cock-.13*stretch+.11*exit)*narrow,
      -.655+sway+.27*lightPose+.166*draw+.273*cock+.32*stretch-1.68*exit-.72*pull,
      -1.57+.18*lightPose+1.08*draw+.434*cock-.11*stretch);
    if(mode==='light')base.y-=1.14*(1-ramp(0,.47,age));
    base.applyMatrix4(eye.matrixWorld);
    hand.position.copy(base).sub(tmp.copy(grip).applyQuaternion(hand.quaternion));
    // Local X spans the finger gap, so the cigarette lies in the YZ plane.
    const tilt=.045-.214*lightPose-.18*draw-1.465*curl;
    direction.set(0,Math.sin(tilt),-Math.cos(tilt)).applyQuaternion(hand.quaternion);
    base.addScaledVector(direction,-.151-.027*curl);
  }
  function animate(dt,emit){
    const {hand,hot}=model,stick=mine.o;
    const prev=age;age+=dt;
    if(mode==='idle'){hand.visible=stick.visible=false;return;}
    if(mode==='fly'){
      hand.visible=age<1.28-release;
      if(hand.visible)placeHand(0,0,age+release);
      last.copy(tip);
      // The paper turns around its centre of mass once clear of the fingers.
      const length=mine.shape(remaining,true);
      const pivot=length*.47;
      stick.position.addScaledVector(tmp.set(0,1,0).applyQuaternion(stick.quaternion),pivot);
      stick.position.addScaledVector(velocity,dt);stick.position.y-=14.5*dt*dt;
      velocity.y-=dt*29;
      spin.setFromAxisAngle(spinAxis,dt*13.7);
      stick.quaternion.premultiply(spin);
      direction.set(0,1,0).applyQuaternion(stick.quaternion);
      stick.position.addScaledVector(direction,-pivot);
      tip.copy(stick.position).addScaledVector(direction,length);
      const count=Math.ceil(last.distanceTo(tip)/.073);
      for(let i=0;i<count&&i<35;i++)smoke.emit(tmp.copy(last).lerp(tip,i/count),V(0,.1,0),false,true);
      if(age>1.5||stick.position.y<map.height(stick.position.x,stick.position.z)+.05){
        stick.visible=hand.visible=false;mode='idle';
      }
      return;
    }
    const lighting=mode==='light',flick=mode==='windup';
    if(lighting){
      if(prev<.77&&age>=.77)audio.click();
      if(age>=1.03)ready=true;
      if(age>=2.08){mode='lit';age=0;breath=.88;}
    }
    const start=breath;breath+=dt;
    const draw=mode==='light'?ramp(1.58,2.08,age):flick?drawAtFlick*(1-ramp(0,.28,age)):arc(0,.44,.94,1.35,breath);
    if(mode==='lit'&&start<1.40&&breath>=1.40)exhale(local(.09,-.22,-.54),eye.getWorldDirection(forward));
    if(ready&&!flick){
      burn+=dt*(1+draw*4.3);
      remaining=clamp(1-burn/burnTime);
      if(remaining<=0){windup();return;}
    }
    const lightPose=mode==='light'?1-draw:0;
    placeHand(draw,lightPose,flick?Math.min(age,release):0);
    stick.visible=true;
    stick.position.copy(base);model.aim(stick,direction);
    const length=mine.shape(remaining,ready,Math.max(draw,lightPose)*.91+.088*Math.sin(clock*11));
    tip.copy(base).addScaledVector(direction,length);
    if(mode==='light')strike(tip,age,false);
    if(ready&&emit)smoke.emit(tip,V(0,.27,0));
    if(ready&&!model.fire.visible)hot.value.set(tip.x,tip.y,tip.z,.18+.28*draw);
    if(flick&&age>=release){
      mode='fly';age=0;ready=false;solo=null;
      spinAxis.set(-.35,.79,.53).normalize().applyQuaternion(eye.quaternion);
      velocity.set(-6.7,6.8,-18).applyQuaternion(eye.quaternion);
      velocity.y=Math.max(2.4,velocity.y);
    }
  }
  function tick(dt,p,navigation,outdoors,blocked){
    player=p;map=navigation;
    if(panel.hidden!==blocked)panel.hidden=blocked;
    if(blocked){if(mode!=='idle'||model?.root.visible||others.size)reset();return;}
    canShare=outdoors&&!p.air;
    target=find();clock+=dt;
    if(feedback>0&&(feedback-=dt)<=0)note.hidden=true;
    if(model){
      const active=mode!=='idle'||others.size||model.root.visible;
      if(active){
        model.root.visible=true;model.hot.value.w=0;model.lighter.visible=model.fire.visible=false;
        const emit=(load+=dt)>=.026;if(emit)load%=.026;
        if(guest){
          if(!canMeet(guest.p)||Math.hypot(guest.p.x-p.x,guest.p.z-p.z)+guest.back<3.95)endGuest(guest.p);
          else frameGuest(guest);
        }
        animate(dt,emit);updateGuests(dt,emit);
        const particles=smoke.update(dt,clock);
        model.root.visible=!!(particles||mode!=='idle'||others.size);
        audio.set(ready||!!solo);
      }
    }
    show();
  }
  return {tick,action,reset,get phase(){return mode;},get playing(){return audio.playing;},
    get remaining(){return remaining;},get target(){return target;},get sharing(){return !!guest;}};
}

