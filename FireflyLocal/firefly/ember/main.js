import * as T from './three.js';
import {PI,abs,clamp,hypot,min,max,sin,cos,floor,height,bridge,lava,landscape,radius} from './land.js';
import {plan,town,mountain,woods,structures,blocked} from './city.js';
import {guild} from './guild.js';
import {kit,defs,portrait} from './kit.js';
import {air} from './air.js';
import {openIsland} from '../island-save.js';

const $=q=>document.querySelector(q);
async function main(){
const canvas=$('#world'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setSize(150,150,false);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.12,370),orbit=new T.OrbitControls(cam,canvas);
const models=await kit(),land=landscape(scene),city=town(scene,models),weather=air(scene);
structures(scene);
const initial=plan.concat(woods(land));
const folk=guild(scene,models,land);
const key='cottage-island-ember-v1',save=openIsland(key,()=>[]);
let sites=[],tool='',angle=0,ghost=null,preview,night=false,walking=false,destination,flash=0,sizeIndex=0;
const sizes=[1,.75,1.25];
function apply(){
 const all=new Map(initial.map(p=>[p.id,p]));
 for(const edit of save.entries()){
    for(const id of edit.clear||[])all.delete(id);
    if(edit.remove)all.delete(edit.remove);
    if(edit.add)all.set(edit.add.id,edit.add);
 }
 sites=[...all.values()];city.rebuild(sites);weather.rebuild(sites);
 land.shadeGround(sites.map(p=>({...p,shadow:(Math.max(...defs[p.type].slice(1))*1.44+.75)*p.s})));
 folk.routes(sites);
 $('#undoBtn').disabled=!save.entries().length;
}
apply();
function undo(){
 if(!save.entries().length||walking)return;
 save.entries().pop();save.mark();apply();notice('已撤销上一步');
}
$('#undoBtn').onclick=undo;
function notice(msg,time=2100){
 clearTimeout(flash);$('#tip').hidden=!msg;$('#tip').textContent=msg;
 if(time)flash=setTimeout(()=>notice(hint(),0),time);
}
function hint(){
 return walking?'WASD 移动 · 拖动看向四周 · 空格跳跃 · Esc 退出':tool==='remove'?'点选要拆除的建筑或植被':tool?defs[tool][0]+'　点击空地放置 · R 旋转':'';
}
function choose(next){
 if(ghost)scene.remove(ghost);
 tool=next===tool?'':next;angle=0;preview=null;ghost=null;
 sizeIndex=0;$('#size').textContent='标准';$('#turn').textContent='旋转';
 $('#adjust').hidden=!tool;$('#turn').hidden=$('#size').hidden=tool==='remove';
 for(const b of $('#tools').children){b.classList.toggle('on',b.dataset.kind===tool);b.setAttribute('aria-pressed',String(b.dataset.kind===tool))}
 if(tool&&tool!=='remove'){
   ghost=models[tool].clone();ghost.visible=false;
   ghost.traverse(m=>{if(m.isMesh){m.material=ghostMat;m.castShadow=false}});scene.add(ghost);
 }
 canvas.style.cursor=tool?'crosshair':'grab';notice(hint(),0);
}
const ghostMat=new T.MeshBasicMaterial({transparent:true,opacity:.49,depthWrite:false});
$('#cancel').onclick=()=>choose('');
function turn(){
 if(!ghost)return;
 angle=(angle+PI/2)%(2*PI);
 $('#turn').textContent='旋转 '+Math.round(angle*180/PI)+'°';
 if(lastPointer)hover(lastPointer);
}
$('#turn').onclick=turn;
$('#size').onclick=()=>{
 sizeIndex=(sizeIndex+1)%sizes.length;
 $('#size').textContent=['标准','小型','大型'][sizeIndex];
 if(lastPointer)hover(lastPointer);
};
for(let [type,[label]] of [...Object.entries(defs),['remove',['拆除']]]){
 const b=document.createElement('button');b.dataset.kind=type;b.title=label;b.setAttribute('aria-label',label);
 b.innerHTML=(type==='remove'?'<svg><use href="#pick"/></svg>':'<img alt="" src="'+portrait(renderer,models[type])+'">')+label;
 b.onclick=()=>{choose(type);canvas.focus()};$('#tools').append(b);
}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const target=new T.Vector3(0,.56,0);
let distance=96;
function resize(){
 const w=innerWidth,h=innerHeight;
 cam.aspect=w/h;cam.updateProjectionMatrix();
 renderer.setPixelRatio(min(1.7,devicePixelRatio,Math.sqrt(4200000/(w*h))));renderer.setSize(w,h,false);
 distance=max(111,145/cam.aspect)*max(1,675/h);
 orbit.maxDistance=distance*1.55;
}
orbit.enableDamping=true;orbit.dampingFactor=.12;orbit.minDistance=5;orbit.maxPolarAngle=PI*.487;orbit.minPolarAngle=.045;
orbit.screenSpacePanning=false;
const views={keep:[[0,10.3,-8],[4,8,32]],village:[[-12,2,4],[-6,12,24]],forge:[[13,2,4],[3,7,24]],shelf:[[-28,0,2],[2,19,12]]};
function view(where,instant=false){
 if(walking)walk(false);
 choose('');$('#menu').hidden=true;$('#title').setAttribute('aria-expanded','false');
 let [p,v]=views[where]||[target.toArray(),new T.Vector3(.205,.514,.835).normalize().multiplyScalar(distance).toArray()];
 const aim=new T.Vector3(...p),eye=new T.Vector3(...v).add(aim);
 if(instant){cam.position.copy(eye);orbit.target.copy(aim);orbit.update();destination=null}
 else destination={eye,aim};
}
resize();view('all',true);
addEventListener('resize',()=>{let far=cam.position.distanceTo(orbit.target)>.81*distance;resize();if(far&&!walking)view('all',true)});
orbit.addEventListener('start',()=>destination=null);
$('#title').onclick=()=>{$('#menu').hidden=!$('#menu').hidden;$('#title').setAttribute('aria-expanded',String(!$('#menu').hidden))};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.drop')){$('#menu').hidden=true;$('#title').setAttribute('aria-expanded','false')}});
for(let b of document.querySelectorAll('#menu button'))b.onclick=()=>view(b.dataset.to);
$('#help').onclick=()=>$('dialog').showModal();
$('#time').onclick=()=>{
 night=!night;weather.lighting(night);$('#time use').setAttribute('href',night?'#moon':'#sun');$('#time span').textContent=night?'夜晚':'白昼';
};
$('#resetView').onclick=()=>view('all');
const mouse=new T.Vector2(),ray=new T.Raycaster();
let down=null,lastPointer;
function hover(e){
 if(!tool||walking)return;
 lastPointer=e;mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mouse,cam);
 if(tool==='remove'){
   const hit=ray.intersectObject(city.root)[0];
   preview=hit?.object.userData.site||hit?.object.userData.sites?.[hit.instanceId];
   canvas.style.cursor=preview?'pointer':'not-allowed';return;
 }
 const hit=ray.intersectObject(land.surface)[0];ghost.visible=!!hit;preview=null;
 if(!hit)return;
 const {x,z}=hit.point,[,w,d]=defs[tool];
 const s=sizes[sizeIndex];
 let p={x,z,type:tool,s,a:angle},ok=true;
 const W=(w*abs(cos(angle))+d*abs(sin(angle)))*s,D=(d*abs(cos(angle))+w*abs(sin(angle)))*s;
 for(let u of [-W,0,W])for(let v of [-D,0,D]){
   if(radius(x+u,z+v)>.976||lava(x+u,z+v)||bridge(x+u,z+v)||mountain(land,x+u,z+v)||
   (abs(x+u)<5.53&&z+v<-9&&z+v>-14.5)||
   abs(height(x+u,z+v)-height(x,z))>.89||abs(x+u)<3.5&&z+v<3&&z+v>-8)ok=false;
 }
 let clear=[];
 if(sites.some(q=>{
   const [,qw,qd]=defs[q.type];
   const overlaps=abs(x-q.x)<W+q.s*(qw*abs(cos(q.a))+qd*abs(sin(q.a)))-.04&&abs(z-q.z)<D+q.s*(qd*abs(cos(q.a))+qw*abs(sin(q.a)))-.04;
   if(overlaps&&q.id.startsWith('wild')&&!['Pine','Ore'].includes(tool)){clear.push(q.id);return false}
   return overlaps;
 }))ok=false;
 ghost.position.set(x,height(x,z),z);ghost.rotation.y=angle;ghost.scale.setScalar(s);
 ghostMat.color.set(ok?0x76eec2:0xff573f);if(ok)preview={add:p,clear};
}
canvas.onpointerdown=e=>{
 if(e.button)return;
 down={x:e.clientX,y:e.clientY,drag:false};
};
canvas.addEventListener('pointermove',e=>{
 if(down&&hypot(e.clientX-down.x,e.clientY-down.y)>5)down.drag=true;
 if(walking&&down){yaw-=e.movementX*.004;pitch=clamp(pitch-e.movementY*.004,-1.42,1.42)}
 else if(!down)hover(e);
});
canvas.onpointerleave=()=>{if(ghost)ghost.visible=false};
canvas.onpointercancel=()=>{down=null};
canvas.onpointerup=e=>{
 const tap=down&&!down.drag;down=null;
 if(!tap||!tool||walking||e.button)return;
 hover(e);
 if(!preview)return notice(tool==='remove'?'请点选一座建筑、雪松或晶簇':'这里放不下，试试更平坦的空地');
 save.add(tool==='remove'?{remove:preview.id}:{clear:preview.clear,add:{...preview.add,id:crypto.randomUUID()}});
 apply();hover(e);
};
const keys=new Set(),feet=new T.Vector3();
let yaw=0,pitch=0,speed=0,grounded=true,oldCamera;
function walk(on){
 walking=on;choose('');destination=null;keys.clear();
 $('#bar').hidden=on;$('#pad').hidden=!on;$('#cross').hidden=!on;$('#walk span').textContent=on?'退出':'漫游';$('#walk').classList.toggle('on',on);
 orbit.enabled=!on;
 if(on){
   oldCamera=cam.position.clone();speed=0;grounded=true;
   const {x,z}=orbit.target;
   let [u,v,a]=z<-5&&abs(x)<6?[0,1,0]:x<-22?[-28,4,0]:x<-6?[-13,6,-.19]:x>6?[10.58,6.64,0]:[0,6.1,0];
   if(blocked(land,sites,u,v)){
     const alternatives=[];
     for(let i=-30;i<=30;i++)for(let j=-18;j<=18;j++)if(!blocked(land,sites,i,j))alternatives.push([i,j]);
     const near=alternatives.sort(([x,z],[X,Z])=>hypot(x-u,z-v)-hypot(X-u,Z-v))[0];
     if(near)[u,v]=near;
   }
   feet.set(u,floor(u,v),v);yaw=a;pitch=.095;cam.fov=74;cam.near=.048;
   canvas.focus();
 }else{
   cam.position.copy(oldCamera);cam.fov=32;cam.near=.12;orbit.update();
 }
 cam.updateProjectionMatrix();notice(hint(),0);
}
$('#walk').onclick=()=>walk(!walking);
for(const b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{
   b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);
   if(b.dataset.key==='Space'&&grounded){speed=5.86;grounded=false}
 };
 b.onlostpointercapture=()=>keys.delete(b.dataset.key);
}
addEventListener('keydown',e=>{
 if($('dialog').open)return;
 if(e.code==='Space'&&walking)e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.key==='Escape'){if(walking)walk(false);else choose('')}
 if(e.code==='KeyR'&&ghost)turn();
 if(e.code==='KeyZ'&&e.ctrlKey){e.preventDefault();undo()}
 if(e.code==='KeyH'&&!walking)view('all');
 if(e.code==='Space'&&walking&&grounded){speed=5.86;grounded=false}
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();down=null});
function move(dt){
 const f=keys.has('KeyW')-keys.has('KeyS'),d=keys.has('KeyD')-keys.has('KeyA');
 const step=(keys.has('ShiftLeft')||keys.has('ShiftRight')?6.3:3.4)*dt/max(1,hypot(f,d));
 function test(x,z){
   if(blocked(land,sites,x,z)||floor(x,z)>feet.y+.35)return;
   feet.x=x;feet.z=z;
 }
 test(feet.x+(d*cos(yaw)-f*sin(yaw))*step,feet.z);test(feet.x,feet.z+(-d*sin(yaw)-f*cos(yaw))*step);
 speed-=15*dt;feet.y+=speed*dt;
 let bottom=floor(feet.x,feet.z);
 if(feet.y<=bottom){feet.y=bottom;speed=0;grounded=true}
 cam.position.copy(feet);cam.position.y+=1.46;cam.rotation.set(pitch,yaw,0,'YXZ');
}
let last=performance.now(),t=0,shadowTime=-1;
renderer.shadowMap.autoUpdate=false;
function frame(now){
 const dt=min(.055,(now-last)*.001);last=now;t+=dt;
 if(walking)move(dt);
 else{
   if(destination){
     let k=1-Math.exp(-5.8*dt);
     cam.position.lerp(destination.eye,k);orbit.target.lerp(destination.aim,k);
     if(cam.position.distanceTo(destination.eye)<.017)destination=null;
   }
   orbit.update();
 }
 folk.update(dt);city.update(dt,walking?feet:null,folk.people);weather.animate(t,dt);
 if(t-shadowTime>1/30){renderer.shadowMap.needsUpdate=true;shadowTime=t}
 renderer.render(scene,cam);
 $('#load').hidden=true;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
}
main().catch(e=>{console.error(e);$('#load').textContent='烬炉堡加载失败 · '+e.message});

