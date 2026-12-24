import {readOptions,picture} from './picture-options.js';
// The scene and the editing tools use CSS pixels. Only the drawing buffer and
// optional passes change, so switching levels never moves the camera target.
const automatic = [
  {density:2,   pixels:4200000, scale:1,   bloom:3, shadowFrames:2, gap:60},
  {density:2,   pixels:3400000, scale:1,   bloom:2, shadowFrames:3, gap:90},
  {density:1.6, pixels:2330000, scale:.92, bloom:2, shadowFrames:4, gap:140},
  {density:1.3, pixels:1580000, scale:.78, bloom:0, shadowFrames:5, gap:180}
];

// Only the 3D pass can scale down. Composite on the display pixel grid to
// avoid a second, uncontrolled bilinear stretch by the browser.
export function sceneRatio(state){
  const native=Math.min(window.devicePixelRatio||1,state.densityLimit??2);
  const budget=Math.sqrt((state.pixelLimit??Infinity)/Math.max(1,innerWidth*innerHeight));
  return Math.min(native*state.scale,budget);
}

export function setRenderQuality(mode,state,pipeline,light){
  if(!state.options)state.options=readOptions(mode);
  if(state.qualityMode&&state.qualityMode!==mode)state.options={};
  state.qualityMode=mode;
  const auto=mode==='auto';
  if(auto&&state.autoLevel==null)state.autoLevel=1;
  const level=automatic[auto?state.autoLevel:0];
  const fx=pipeline.picture=picture(mode,state.autoLevel,state.options);
  state.densityLimit=auto?level.density:2;
  state.pixelLimit=auto?level.pixels:Infinity;
  state.scale=fx.scale??(auto?level.scale:mode==='low'?.5:mode==='medium'?.8:1);
  if(fx.scale){state.densityLimit=2;state.pixelLimit=Infinity;}
  pipeline.samples=mode==='high'||(auto&&state.autoLevel===0)?4:mode==='low'?0:2;
  pipeline.rayWidth=auto?[440,360,300,240][state.autoLevel]:mode==='high'?580:mode==='medium'?400:280;
  pipeline.bloomLevels=auto?level.bloom:mode==='medium'?3:4;
  pipeline.glow=mode!=='low'&&pipeline.bloomLevels>0;
  light.shadows=mode!=='low'||fx.shafts;
  light.shadowFrames=auto?level.shadowFrames:1;
  light.shadowSize=auto?[2048,1536,1280,1024][state.autoLevel]:mode==='high'?2048:1024;
  light.minGap=auto?level.gap:0;
  light.drawn=-Infinity;
}

// Use rendered-frame intervals even on browsers without GPU timer queries.
// Require sustained headroom before increasing resolution again.
export function frameBudget(state,onChange){
  let previous=0,slow=0,fast=0,count=0,since=0;
  function reset(){previous=0;slow=0;fast=0;count=0;since=0;}
  document.addEventListener('visibilitychange',reset);
  return now=>{
    if(state.qualityMode!=='auto'||document.hidden){reset();return;}
    const dt=now-previous;previous=now;
    if(!since||dt>5000){since=now;slow=0;fast=0;count=0;return;}
    const target=1000/Math.min(state.cap||60,60);
    // Ignore isolated stalls. A 144 Hz monitor capped at 60 may deliver
    // frames every three refreshes (~20.8 ms), even with GPU headroom.
    slow=dt>target*1.42?slow+1:Math.max(0,slow-1);
    fast=dt<=target*1.28?fast+dt:Math.max(0,fast-dt*5);
    const level=state.autoLevel??0;count++;
    const lower=level<automatic.length-1&&slow>=10&&now-since>=1350;
    const higher=level>0&&count>=120&&fast>=6500;
    if(lower||higher){
      state.autoLevel=level+(lower?1:-1);onChange();reset();
    }
  };
}

// A monitor can present at 90, 120, 144, ... Hz. Carry the fraction of a
// refresh to the next deadline instead of rounding every frame up to two
// (or three) refreshes. A long pause must never cause a catch-up burst.
export function frameGate(){
  let due=0,period=0,previous=-Infinity;
  return (now,cap)=>{
    const dt=cap>0?1000/cap:0;
    if(!dt||dt!==period||now<previous||now>=due+dt){
      period=dt;previous=now;due=now+dt;return true;
    }
    if(now+.48<due||now-previous<dt*.42)return false;
    previous=now;due+=dt;
    return true;
  };
}
