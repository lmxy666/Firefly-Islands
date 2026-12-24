// One orbit camera for both manual landmark jumps and the sightseeing route.
// No world state, time, character or player-built object is changed here.
const {PI,cos,sin,atan2,min,max,acos}=Math,deg=PI/180;
export function flight(c,x,z,y,az,el,zoom){
  const {camera,controls,state}=c;
  const from=controls.target.clone(),to=from.clone().set(x,y,z);
  const initial=camera.zoom/state.home,offset=camera.position.clone().sub(from);
  const length=offset.length(),theta=atan2(offset.x,offset.z);
  const phi=acos(max(-1,min(1,offset.y/length))),d=az*deg-theta;
  const turn=atan2(sin(d),cos(d)),lift=min(.77,from.distanceTo(to)/414);
  state.touched=true;
  return (u,sweep=0)=>{
    const t=u*u*u*(10-15*u+6*u*u);
    controls.target.copy(from).lerp(to,t);
    camera.position.setFromSphericalCoords(length,phi*(1-t)+(90-el)*deg*t,theta+t*turn+sweep*deg).add(controls.target);
    camera.zoom=(initial*(1-t)+zoom*t)*state.home/(1+lift*4*t*(1-t));
    camera.updateProjectionMatrix();controls.update();
  };
}

// Sight number, pivot x/z, elevation of pivot, azimuth, pitch, magnification,
// and a short orbit. Move with the road up to the observatory before turning
// south along the canal and crossing the mirror lake.
const royalRoute=[
  [9,320,414,30,-10,17,4.57,16],
  [8,277,373,13,-58,41,7.28,-28],
  [6,90,342,19,-107,41,6.36,15],
  [1,129,157,102,-34,19,2.86,15],
  [3,238,183,49,-33,20,3.37,18],
  [0,320,119,119,-14,21,2.12,28],
  [2,526,124,89,17,22,3.53,14],
  [5,572,301,26,39,40,6.7,-12],
  [7,505,359,25,99,42,5.27,17],
  [4,320,290,28,31,24,3.67,-22],
  [-1,325,241,64,9,28,1,-1]
];
export function reel(nav,sights,choose,hide,{route=royalRoute,city='月瀑王都'}={}){
  const panel=document.createElement('section');
  panel.id='selene-reel';panel.hidden=true;
  panel.setAttribute('aria-label',city+'巡游');
  panel.innerHTML=`<div class="reel-strip">
    <span class="reel-place" aria-live="polite"></span>
    <button type="button" class="reel-prev" aria-label="上一景" title="上一景 (←)">‹</button>
    <button type="button" class="reel-pause" title="空格暂停或继续">暂停</button>
    <button type="button" class="reel-next" aria-label="下一景" title="下一景 (→)">›</button>
    <button type="button" class="reel-exit" title="结束巡游 (Esc)">退出</button>
    <i></i></div>`;
  document.body.append(panel);
  const get=sel=>panel.querySelector(sel);
  const launch=nav.querySelector('#selene-reel-start');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let c,frame=0,part=0,elapsed=0,ride,paused=false,prev=0,showing=0;
  const duration=5460;
  function jump(i){
    part=(i+route.length)%route.length;
    elapsed=0;
    const [index,x,z,y,az,el,k]=route[part];
    ride=flight(c,x,z,y,az,el,k);
    get('.reel-place').textContent=index<0?city:sights[index][0];
    if(index>=0)choose(index);
    if(paused||reduced.matches){ride(1);elapsed=2080;c.pipeline.resetView();}
    reveal();
  }
  function reveal(){
    panel.classList.remove('dim');
    clearTimeout(showing);
    if(!paused&&!panel.hidden)showing=setTimeout(()=>panel.classList.add('dim'),2600);
  }
  function toggle(flag){
    paused=flag;
    get('.reel-pause').textContent=paused?'继续':'暂停';
    reveal();
  }
  function end(finished=false){
    cancelAnimationFrame(frame);clearTimeout(showing);
    document.body.classList.remove('royal-flight');
    panel.hidden=true;
    if(finished){
      choose(sights.length-1);
      c.controls.reset();c.state.touched=false;
    }
    c.pipeline.resetView();
    nav.querySelector('#selene-tour summary').focus({preventScroll:true});
  }
  function tick(time){
    if(panel.hidden)return;
    if(c.tools.villagers.walk.camera||!c.controls.enabled||c.interiors?.active){end();return;}
    const dt=max(0,min(100,time-prev));
    prev=time;
    if(!paused&&!document.hidden){
      elapsed+=dt;
      if(elapsed>=duration){
        if(part+1===route.length){end(true);return;}
        jump(part+1);
      }
      if(!reduced.matches){
        const t=elapsed/duration;
        ride(min(1,elapsed/2080),route[part][7]*(.5-.5*cos(t*PI)));
      }
    }
    get('i').style.transform='scaleX('+((part+elapsed/duration)/route.length)+')';
    frame=requestAnimationFrame(tick);
  }
  launch.onclick=()=>{
    c=window.cottage;
    if(!c?.state.ready||!c.controls.enabled||!panel.hidden)return;
    hide();
    document.body.classList.add('royal-flight');
    panel.hidden=false;
    toggle(false);prev=performance.now();jump(0);
    frame=requestAnimationFrame(tick);
    get('.reel-pause').focus({preventScroll:true});
  };
  panel.onpointermove=reveal;
  panel.onpointerdown=reveal;
  panel.onwheel=e=>e.preventDefault();
  get('.reel-pause').onclick=()=>toggle(!paused);
  get('.reel-prev').onclick=()=>jump(part-1);
  get('.reel-next').onclick=()=>jump(part+1);
  get('.reel-exit').onclick=()=>end();
  window.addEventListener('keydown',e=>{
    if(panel.hidden)return;
    if(e.key==='Tab'){reveal();return;}
    e.stopImmediatePropagation();
    if(e.key==='Enter'&&panel.contains(e.target))return;
    e.preventDefault();
    if(e.repeat)return;
    if(e.key==='Escape')end();
    else if(e.key==='ArrowLeft')jump(part-1);
    else if(e.key==='ArrowRight')jump(part+1);
    else if(e.code==='Space')toggle(!paused);
  },true);
}
