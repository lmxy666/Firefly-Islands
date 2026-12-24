import {skyStamps} from './sky-stamps.js';
import {skyIslands} from './sky-islands.js';
import {seasons,labels,calendar,seasonState,evolve} from './seasons.js';
import {seasonLife} from './season-life.js';
import {skyFlocks} from './sky-flocks.js';
import {dwarf} from './dwarf.js';
import {fieldShader} from './plant-clearance.js';
import {demo as willow,classic} from './willow.js';
import {workshop} from './workshop.js';
import {brook} from './willowbrook.js';
import {throne,ranges} from './throne.js';
import {carved} from './cliff-city.js';
import {elf,capital} from './elf.js';
import {moonFunction,moonRender} from './night-sky.js';
import {nocturne,moonSkyKey,moonUp} from './night-map.js';
import {yun,yunOld} from './yun-map.js';
const storageKey = nocturne?moonSkyKey:yun?(yunOld?'firefly-yun-sky-v1':'firefly-yun-sky-v2'):capital?'firefly-selene-sky-v1':elf?'firefly-grove-sky-v1':carved?'firefly-throne-sky-v3':ranges?'firefly-throne-sky-v2':throne?'firefly-throne-sky-v1':dwarf?'firefly-ember-sky-v1':brook?'firefly-willowbrook-sky-v1':workshop?'firefly-workshop-sky-v1':willow?(classic?"firefly-willow-sky-v1":"firefly-willow-sky-v2"):"firefly-local-sky-v1";
const minutesPerSecond = 2; // A full island day lasts twelve real minutes at 1×.
const speeds = [1, 5, 20, 60];
const names = { clear: "晴天", cloud: "多云", rain: "下雨" };
const covers = { clear: capital||yun?.028:.14, cloud: 0.69, rain: 0.95 };
const forecast = ["cloud","clear","clear","cloud","rain","cloud","clear","rain","clear","cloud","clear"];
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
function smooth(a,b,x) { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); }

function loadClock() {
  const state = { minutes: nocturne?1302:capital?550:elf?535:brook?536:workshop?608:willow?614:8*60, speed: 1, paused: false, weather: workshop||willow?"clear":"auto" };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Number.isFinite(saved.minutes) && saved.minutes >= 0) state.minutes = saved.minutes;
    if (speeds.includes(saved?.speed)) state.speed = saved.speed;
    if (typeof saved?.paused === "boolean") state.paused = saved.paused;
    if (saved?.weather === "auto" || Object.hasOwn(names,saved?.weather)) state.weather = saved.weather;
    state.season=seasons.includes(saved?.season)?saved.season:'auto';
    state.daysPerSeason=[1,3,7].includes(saved?.daysPerSeason)?saved.daysPerSeason:3;
    state.yearStart=Number.isSafeInteger(saved?.yearStart)?saved.yearStart:Math.floor(state.minutes/1440);
    for(const k of ['snow','ice','litter','shed'])if(Number.isFinite(saved?.[k]))state[k]=clamp(saved[k]);
  } catch {}
  return state;
}

function makeSky(game) {
  const T=game.THREE;
  const uniforms={
    sun:{value:new T.Vector2()},moon:{value:new T.Vector2()},
    daylight:{value:1}, twilight:{value:0}, cover:{value:0}, rain:{value:0},
    aspect:{value:1}, theme:{value:new T.Color()},sunAxis:{value:new T.Vector3()}
  };
  const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;
      varying vec3 ray;
      void main(){
        coord=position.xy*.5+.5;
        ray=vec3(0.);
        if(projectionMatrix[2][3]<-.5){
          vec2 slopes=position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
          ray=vec3(slopes,-1.)*mat3(viewMatrix);
        }
        gl_Position=vec4(position.xy,.9999,1.);
      }`,
    fragmentShader:`
      varying vec2 coord; 
      uniform vec2 sun,moon; uniform float daylight,twilight,cover,rain,aspect;
      uniform vec3 theme,sunAxis;
      varying vec3 ray;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
      ${nocturne?moonFunction:''}
      void main(){
        vec2 uv=coord, pixels=vec2(aspect,1.);
        bool walking=dot(ray,ray)>.1;
        vec3 look=walking?normalize(ray):vec3(0.,1.,0.);
        if(walking){
          uv=vec2(.5+atan(look.z,look.x)*.15915494,.34+look.y*.83);
          pixels.x=4.;
        }
        vec3 low=mix(vec3(.225,.225,.385),vec3(1.,.88,.73),daylight);
        vec3 high=mix(vec3(.045,.063,.174),vec3(.205,.517,.745),daylight);
        low=mix(low,vec3(.95,.61,.43),twilight*.80);
        high=mix(high,vec3(.37,.37,.56),twilight*.65);
        vec3 haze=mix(vec3(.125,.161,.295),vec3(.674,.858,.893),daylight);
        haze=mix(haze,vec3(.91,.65,.58),twilight*.75);
        vec3 sky=mix(low,haze,smoothstep(-.16,.52,uv.y));
        sky=mix(sky,high,smoothstep(.24,1.12,uv.y));
        if(walking)sky=mix(sky,mix(vec3(.075,.096,.19),vec3(.39,.684,.839),daylight),smoothstep(.04,.83,-look.y));
        sky=mix(sky,theme,.075);
        sky=mix(sky,mix(vec3(.10,.14,.20),vec3(.39,.47,.53),daylight),rain*.70);
        vec2 starUv=uv*pixels*128., cell=floor(starUv), d=fract(starUv)-.5;
        float stars=step(.984,hash(cell))*exp(-dot(d,d)*17.)*(.5+.5*hash(cell+12.));
        sky+=vec3(.77,.84,1.)*stars*(1.-daylight)*(1.-cover*.8);
        float sd=length((uv-sun)*pixels);
        if(walking)sd=length(look-sunAxis)*.73;
        vec3 sunColor=mix(vec3(1.,.70,.37),vec3(1.,.97,.77),daylight);
        float sunVisible=smoothstep(.02,.40,daylight+twilight)*(1.-.96*rain);
        sky=mix(sky,sunColor,(exp(-sd*7.)*.40+exp(-sd*30.)*.65)*sunVisible);
        sky=mix(sky,sunColor,(1.-smoothstep(.029,.031,sd))*sunVisible);
        vec2 md=(uv-moon)*pixels;
        if(walking)md=vec2(length(look+sunAxis)*.73,0.);
        float lunar=(1.-smoothstep(.022,.025,length(md)))*smoothstep(.019,.022,length(md-vec2(.011,.007)));
        ${nocturne?moonRender:'sky+=vec3(.67,.73,.84)*(lunar+exp(-length(md)*24.)*.11)*(1.-daylight)*(1.-.94*rain);'}
        gl_FragColor=vec4(sky,1.);
      }`});
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),material);
  sky.frustumCulled=false; sky.renderOrder=-10000; game.scene.add(sky);
  return uniforms;
}

function makeRain(game) {
  const T=game.THREE, box=game.terrain.box, count=1200;
  const coords=new Float32Array(count*6), phases=new Float32Array(count*2), ends=new Float32Array(count*2);
  for(let i=0;i<count;i++){
    const x=box.x0+Math.random()*(box.x1-box.x0), z=box.z0+Math.random()*(box.z1-box.z0);
    const phase=Math.random();
    for(let j=0;j<2;j++){
      coords.set([x,game.terrain.height(x,z)+0.15,z],6*i+3*j);
      phases[2*i+j]=phase; ends[2*i+j]=j;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.BufferAttribute(coords,3));
  geo.setAttribute("phase",new T.BufferAttribute(phases,1));
  geo.setAttribute("tip",new T.BufferAttribute(ends,1));
  const {uPlantField,uPlantBounds,uPlantTop}=game.light.uniforms;
  const uniforms={uPlantField,uPlantBounds,uPlantTop,clock:{value:0},intensity:{value:0},wind:{value:0},day:{value:1}};
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`attribute float phase,tip; uniform float clock,wind;
      varying vec3 vDrop;
      void main(){float h=fract(phase-clock*(.48+.28*phase))*61.+tip*(1.15+phase);
        vec3 p=position+vec3(-h*(.04+.14*wind),h,h*.025);
        vDrop=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float day,intensity;varying vec3 vDrop;
      ${fieldShader}
      void main(){if(insideStructure(vDrop))discard;gl_FragColor=vec4(mix(vec3(.52,.62,.78),vec3(.77,.86,.93),day),intensity*.50);}`});
  const mesh=new T.LineSegments(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=9;
  game.scene.add(mesh);return {mesh,uniforms};
}

export function createClimate(game) {
  const state=loadClock(), sky=makeSky(game), drops=makeRain(game);
  const ui=document.querySelector("#climate"), hour=ui.querySelector("#climate-hour");
  const play=ui.querySelector("#climate-play"), speedButtons=[...ui.querySelectorAll("[data-speed]")];
  const weatherButtons=[...ui.querySelectorAll("[data-weather]")];
  const seasonButtons=[...ui.querySelectorAll('button[data-season]')],periods=[...ui.querySelectorAll('[data-days]')];
  const badge=ui.querySelector('#season-badge'),info=ui.querySelector('#season-info'),cover=ui.querySelector('#season-cover');
  const wetButton=ui.querySelector('[data-weather=rain]'),period=ui.querySelector('#season-period');
  const season=seasonState(state),life=seasonLife(game,dwarf);
  let date=calendar(state);
  function label(el,text){if(el.textContent!==text)el.textContent=text;}
  const summary=ui.querySelector("time"), icon=ui.querySelector(".sky-icon");
  const renderStamps=skyStamps(weatherButtons,icon);
  const readout=ui.querySelector("output"), status=ui.querySelector("#climate-status");
  const light=game.light, U=light.uniforms, previousSun=light.sunDir.clone();
  const atmosphere=light.atmosphere,box=game.terrain.box;
  atmosphere.skyZone.value.set((box.x0+box.x1)/2,(box.z0+box.z1)/2,yun||nocturne?334:capital?265:elf?181:throne?188:128,yun||nocturne?1320:capital?1125:elf?945:throne?960:812);
  const flocks=skyFlocks(game.THREE,game,dwarf);
  if(!yun&&!nocturne)game.scene.add(skyIslands(game.THREE,box,light,dwarf),flocks.mesh);
  let last=performance.now(), lastSave=last, drift=0, cloudiness=0, rainfall=0, initial=true;
  const persist=()=>{try{localStorage.setItem(storageKey,JSON.stringify({...state,snow:season.snow,ice:season.ice,litter:season.litter,shed:season.shed}));}catch{}};
  function advance(now) {
    const dt=document.hidden?0:Math.max(0,(now-last)/1000);
    last=now;
    if(!state.paused) state.minutes+=dt*minutesPerSecond*state.speed;
    return dt;
  }
  function update() {
    const now=performance.now(), dt=advance(now);
    const minute=state.minutes%1440, angle=(minute/1440-.25)*Math.PI*2;
    const elevation=Math.sin(angle), east=Math.cos(angle);
    const day=smooth(-.15,.32,elevation), dusk=1-day;
    const warm=(1-smooth(.04,.56,Math.abs(elevation)))*smooth(-.25,.02,elevation);
    const slot=Math.floor(state.minutes/240);
    const active=state.weather==="auto"?forecast[slot%forecast.length]:state.weather;
    const factor=initial?1:1-Math.exp(-dt*1.8);initial=false;
    cloudiness+=(covers[active]-cloudiness)*factor; rainfall+=((active==="rain"?1:0)-rainfall)*factor;
    date=evolve(season,state,dt,rainfall,day,dwarf);
    const winter=date.index===3,fall=season.weights[2];
    U.uSeasons.value.fromArray(season.weights);
    U.uShed.value=season.shed;U.uSnow.value=season.snow;U.uFreeze.value=season.ice;
    if(ui.dataset.season!==date.name)ui.dataset.season=date.name;
    label(badge,labels[date.index]);
    label(info,labels[date.index]+'季 · '+(date.auto?'第 '+date.day+' 天':'固定')+' · '+date.temperature+'°C');
    label(wetButton,winter?'下雪':'下雨');
    label(cover,season.snow>.01||winter?(winter?'积雪 ':'融雪 ')+Math.round(season.snow*100)+'%'+
      (!dwarf&&season.ice>.03?' · 结冰 '+Math.round(season.ice*100)+'%':''):life.hasLitter&&season.litter>.05?'落叶 '+Math.round(season.litter*100)+'%':'');
    drift+=dt*(.25+.65*Number(game.state.wind)+.30*rainfall);
    {
      const time=game.tools.houses.villageTime;
      const age=game.tools.houses.facadeMaterial?.uniforms.uPatina;
      if(age)age.value=performance.now()*.001;
      game.tools.houses.updateWater?.(game.terrain.runoff,dt);
      time.x=(time.x+dt*(.17+.27*Number(game.state.wind)+.10*rainfall))%(2*Math.PI);
      time.y=minute;
    }
    const night=nocturne?moonUp(minute):elevation<-.10;
    const changed=night!==game.state.dusk;
    game.state.dusk=night;game.state.duskK=dusk;
    light.apply(dusk);
    const moonLight=elevation<0?-1:1;
    const across=-.94*east;
    const north=-.32*Math.abs(elevation);
    const worldX=(north+across)*Math.SQRT1_2, worldZ=(north-across)*Math.SQRT1_2;
    light.sunDir.set(worldX*moonLight,Math.max(.13,Math.abs(elevation)*.95),worldZ*moonLight).normalize();
    if(previousSun.distanceToSquared(light.sunDir)>.000001){
      light.aimShadow(); previousSun.copy(light.sunDir);
    }
    U.uSun.value=light.tune.power*(.055+.655*day*smooth(-.02,.64,elevation))*(1-.66*cloudiness);
    U.uAmb.value=(.135+(capital?.288:.38)*day)*(1-.17*rainfall)+.035*cloudiness;
    U.uPoolMix.value=(.48+.36*dusk)*(1-.65*cloudiness);
    U.uGlow.value=.235+1.015*dusk+warm*.16;
    if(capital)U.uSun.value*=1.-.07*day;
    if(nocturne){
      U.uSun.value*=.85+.51*dusk;
      U.uAmb.value*=.98+.47*dusk;
      U.uGlow.value=.234+1.276*dusk;
    }
    U.uSun.value*=1.+.15*season.weights[1]-.13*season.weights[3];
    game.pipeline.state.skyTint.set(
      1+.11*warm-.16*dusk-.13*rainfall+day*(.065*fall-.04*season.weights[3]),
      1-.035*warm-.075*dusk-.09*rainfall,
      1-.19*warm+.075*dusk-.035*rainfall+day*(.055*season.weights[3]-.093*fall)
    );
    if(nocturne)game.pipeline.state.skyTint.set(1.025+.066*dusk,.967-.069*dusk,1.037+.034*dusk);
    if(changed) game.dock.syncSky();
    const canvas=game.renderer.domElement;
    sky.aspect.value=canvas.width/Math.max(1,canvas.height);
    // The sky is a backdrop to the rotating miniature. Its clock, like the
    // world-space light direction, advances only with simulation time.
    const arcWidth=Math.min(.39,.53/sky.aspect.value);
    sky.sun.value.set(.50-arcWidth*east,.05+.85*elevation);
    if(nocturne)sky.moon.value.set(.50-.224*east,.098-.797*elevation);
    else sky.moon.value.set(.50+arcWidth*east,.05-.82*elevation);
    sky.sunAxis.value.set(worldX,elevation*.95,worldZ).normalize();
    // Convection continues even with wind disabled and solar time paused.
    atmosphere.convection.value+=dt*(.87+.51*rainfall);
    atmosphere.weather.value.set(drift,cloudiness,rainfall,day);
    atmosphere.solar.value.copy(sky.sunAxis.value);
    flocks.update(dt);
    sky.daylight.value=day; sky.twilight.value=warm; sky.cover.value=cloudiness;
    sky.rain.value=rainfall; sky.theme.value.copy(light.state.back).convertLinearToSRGB();
    life.update(dt,season,winter?rainfall:0,day);
    drops.mesh.visible=!winter&&rainfall>.025;
    drops.uniforms.clock.value=now/1000;drops.uniforms.intensity.value=rainfall;
    drops.uniforms.wind.value=U.uWind.value;drops.uniforms.day.value=day;
    const value=Math.floor(minute);
    const stamp=String(Math.floor(value/60)).padStart(2,"0")+":"+String(value%60).padStart(2,"0");
    if(summary.textContent!==stamp) summary.textContent=stamp;
    if(readout.value!==stamp) readout.value=stamp;
    if(hour.value!==String(value)&&(document.activeElement!==hour || !hour.matches(":active"))) hour.value=String(value);
    const phase=night?"夜间":elevation<.30?(east>0?"清晨":"黄昏"):"白天";
    const description=phase+" · "+(winter&&active==='rain'?'下雪':names[active]);
    if(status.textContent!==description||!wetButton.firstElementChild){
      status.textContent=description;
      renderStamps(active,night,winter);
    }
    if(now-lastSave>8000){persist();lastSave=now;}
  }
  function controls(){
    play.textContent=state.paused?"继续":"暂停";play.setAttribute("aria-label",play.textContent+"时间");
    for(const b of speedButtons) b.setAttribute("aria-pressed",Number(b.dataset.speed)===state.speed);
    for(const b of weatherButtons) b.setAttribute("aria-pressed",b.dataset.weather===state.weather);
    for(const b of seasonButtons)b.setAttribute('aria-pressed',b.dataset.season===(state.season||'auto'));
    for(const b of periods)b.setAttribute('aria-pressed',Number(b.dataset.days)===date.days);
    period.hidden=!date.auto;
  }
  function change(action){advance(performance.now());action();update();controls();persist();}
  const setMinute=m=>{state.minutes=Math.floor(state.minutes/1440)*1440+m;};
  hour.oninput=()=>change(()=>setMinute(Number(hour.value)));
  play.onclick=()=>change(()=>{state.paused=!state.paused;});
  for(const b of speedButtons)b.onclick=()=>change(()=>{state.speed=Number(b.dataset.speed);});
  for(const b of weatherButtons)b.onclick=()=>change(()=>{state.weather=b.dataset.weather;});
  for(const b of seasonButtons)b.onclick=()=>change(()=>{
    const old=calendar(state);
    state.season=b.dataset.season;
    if(!old.auto&&state.season==='auto')state.yearStart=Math.floor(state.minutes/1440)-old.index*old.days;
  });
  for(const b of periods)b.onclick=()=>change(()=>{
    const old=calendar(state);
    state.daysPerSeason=Number(b.dataset.days);
    state.yearStart=Math.floor(state.minutes/1440)-old.index*state.daysPerSeason-Math.min(old.day-1,state.daysPerSeason-1);
  });
  function close(){ui.open=false;}
  document.addEventListener("pointerdown",e=>{if(ui.open&&!ui.contains(e.target))close();});
  ui.addEventListener("keydown",e=>{
    e.stopPropagation();if(e.key==="Escape"){close();ui.querySelector("summary").focus();}
  });
  ui.addEventListener("toggle",()=>{
    if(ui.open && document.querySelector(".settings.open"))document.getElementById("settings").click();
  });
  document.addEventListener("visibilitychange",()=>{last=performance.now();persist();});
  window.addEventListener("pagehide",persist);
  controls();update();ui.hidden=false;
  return { update, get season(){return date;},get minute(){return state.minutes%1440;}, wakeMorning:()=>change(()=>{
    const morning=(nocturne?19:7)*60;
    state.minutes=1440*(Math.floor(state.minutes/1440)+Number(state.minutes%1440>=morning))+morning;
  }), jumpDayNight:()=>change(()=>setMinute(game.state.dusk?8*60:22*60)) };
}
