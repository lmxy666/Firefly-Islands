// node FireflyUnity/Tools/ExportBenchmark.mjs [willow] [throne]
// BENCH_NATIVE=1 requests a separate run at native 3D resolution.
import {visitIslands} from './ExportSession.mjs';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
const out=new URL('../Comparison/',import.meta.url);
mkdirSync(out,{recursive:true});
const native=process.env.BENCH_NATIVE==='1';
const width=2560,height=1440;
await visitIslands({width,height,measure:true},async(world,evaluate,call)=>{
  const file=new URL('../Assets/StreamingAssets/'+world+'.json',import.meta.url);
  const {camX,camY,camZ,targetX,targetY,targetZ,viewWidth,viewHeight}=JSON.parse(readFileSync(file,'utf8'));
  const camera={camX,camY,camZ,targetX,targetY,targetZ,viewWidth,viewHeight};
  const result=await evaluate(setup,camera,native);
  console.log(world,result);
  await pause(5500);
  const stem='three-'+world+(native?'-native':'');
  const image=await call('Page.captureScreenshot',{format:'png',fromSurface:true});
  writeFileSync(new URL(stem+'.png',out),Buffer.from(image.data,'base64'));
  await pause(1400);
  const still=await evaluate(bench,camera,false),orbit=await evaluate(bench,camera,true);
  const report={world,engine:'Three.js / WebGL2',camera,width,height,native,
    ...result,still,orbit};
  if(!still.samples.length||!orbit.samples.length)throw Error('Did not get frame samples');
  writeFileSync(new URL(stem+'.json',out),JSON.stringify(report,null,2));
  const {samples:a,...sa}=still,{samples:b,...sb}=orbit;
  console.log(world,sa,sb);
});
function setup(c,native){
  const {state,renderer,camera,controls}=cottage;
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const defaultCap=state.cap;state.cap=0;controls.enableDamping=false;
  // Match the Unity camera, time and daylight regardless of display density.
  const period=document.getElementById('climate-play');period.click();
  const hour=document.getElementById('climate-hour');hour.value='614';hour.dispatchEvent(new Event('input'));
  if(native){
    // Keep current effect switches but lock the backing scene ratio.
    state.qualityMode='fixed';state.scale=1;state.pixelLimit=Infinity;state.densityLimit=2;
    window.dispatchEvent(new Event('resize'));
  }
  controls.target.set(c.targetX,c.targetY,c.targetZ);
  camera.position.set(c.camX,c.camY,c.camZ);
  camera.zoom=(camera.top-camera.bottom)/c.viewHeight;camera.updateProjectionMatrix();controls.update();
  state.touched=true;
  return {gpu,qualityMode:state.qualityMode,defaultCap,display:[gl.drawingBufferWidth,gl.drawingBufferHeight],
    time:cottage.climate.minute,season:cottage.climate.season.name,source:navigator.userAgent};
}
function bench(c,spin){
  const {state,renderer,camera,controls,pipeline}=cottage;
  const gl=renderer.getContext(),samples=[],sizes={};
  const radius=Math.hypot(c.camX-c.targetX,c.camZ-c.targetZ);
  const az=Math.atan2(c.camX-c.targetX,c.camZ-c.targetZ);
  // Start at a presented frame boundary, not the dispatch of the test command.
  let start,prev;
  return new Promise((resolve,reject)=>{
    function tick(){
      if(gl.isContextLost()||document.hidden){reject(new Error('Context lost or hidden'));return}
      const now=state.last;
      if(start==null)start=prev=now;
      const t=now-start;
      if(now>prev){
        samples.push(Math.round((now-prev)*1000)/1000);
        prev=now;
        const size=Math.floor(innerWidth*state.ratio)+'x'+Math.floor(innerHeight*state.ratio);
        sizes[size]=(sizes[size]||0)+1;
      }
      if(spin){
        const a=az+t*Math.PI/10000;
        camera.position.set(c.targetX+radius*Math.sin(a),c.camY,c.targetZ+radius*Math.cos(a));
        controls.update();
      }
      if(t<10000){requestAnimationFrame(tick);return;}
      const sorted=[...samples].sort((a,b)=>a-b);
      resolve({elapsedMs:t,frames:samples.length,fps:samples.length*1000/t,p95ms:sorted[Math.ceil(.95*sorted.length)-1],
        sizes,viewHeight:(camera.top-camera.bottom)/camera.zoom,viewWidth:(camera.right-camera.left)/camera.zoom,
        samples,shadow:cottage.light.shadowSize,aa:pipeline.samples,triangles:renderer.info.render.triangles,
        autoLevel:state.autoLevel??null,quality:state.qualityMode,orbitDegreesPerSecond:spin?18:0});
    }
    requestAnimationFrame(tick);
  });
}
