const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--force-high-performance-gpu']});
try{
for(const world of process.argv.slice(2)){
const page=await browser.newPage({viewport:{width:1320,height:860}});
const errors=[];
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,1700))}});
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)});
const url='http://127.0.0.1:8752/firefly/?world='+world;
const snap=async name=>{await page.waitForTimeout(450);await page.screenshot({path:'qa/sky-'+world+'-'+name+'.jpg',quality:93,timeout:30000})};
await page.goto(url);await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:55000});

const info=await page.evaluate(()=>{
 const g=cottage,b=g.terrain.box,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;
 return [x,z,g.pipeline.state.picture,!!g.light.atmosphere];
});
console.log(world,info);
assert(info[3],'Shared sky uniforms missing');
const presence=async()=>page.evaluate(()=>cottage.scene.children.filter(o=>o.name==='Sky · gliders'||o.name==='Horizon · outer archipelago').map(o=>o.visible));
assert.deepEqual(await presence(),[true,true]);
await snap('map');
await page.evaluate(()=>{const g=cottage,b=g.terrain.box;g.tools.villagers.walk.tour((b.x0+b.x1)*.5,b.z1-46,'天空')});
const fly=async (height,pitch,yaw=0,away=130)=>{
 await page.evaluate(([height,pitch,yaw,away])=>{
 const g=cottage,w=g.tools.villagers.walk,e=w.camera,b=g.terrain.box;
 w.move=()=>{e.position.set((b.x0+b.x1)/2+Math.sin(yaw)*away,height,(b.z0+b.z1)/2+Math.cos(yaw)*away);e.rotation.set(pitch,yaw,0,'YXZ');e.updateMatrixWorld()};
 g.pipeline.resetView();
 },[height,pitch,yaw,away]);
};
await fly(world==='throne'?244:185,-.42,.18,world==='throne'?288:204);await snap('flight');
await fly(88,-.08,.84,110);await snap('low');
await fly(310,-.91,.35,210);await snap('high');
await page.locator('#climate-hour').evaluate(el=>{el.value=480;el.dispatchEvent(new Event('input',{bubbles:true}))});
await fly(world==='throne'?110:60,.13,2.04,160);await snap('sunrise');
// Hold advection, sun and camera constant, then advance only convection.
await fly(world==='throne'?142:90,.31,-.84,8);
await page.evaluate(()=>{
 const a=cottage.light.atmosphere;
 a.weather.value.set=()=>a.weather.value;
 a.weather.value.x=6;a.weather.value.y=.38;
 a.solar.value.copy=()=>a.solar.value;
 window.setConvection=t=>Object.defineProperty(a.convection,'value',{get:()=>t,set(){},configurable:true});
 window.setConvection(0);
});
await snap('volume-a');
await page.evaluate(()=>window.setConvection(15));await snap('volume-b');
await page.evaluate(()=>{
 const a=cottage.light.atmosphere;
 delete a.weather.value.set;delete a.solar.value.copy;
 Object.defineProperty(a.convection,'value',{value:15,writable:true,configurable:true});
});
await page.locator('#climate-hour').evaluate(el=>{el.value=1290;el.dispatchEvent(new Event('input',{bubbles:true}))});await snap('night');
assert.deepEqual(await presence(),[true,false]);
await page.evaluate(()=>{
  const el=document.querySelector('#climate-hour');
  el.value=610;el.dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelector('[data-weather="rain"]').click();
});
await page.waitForFunction(()=>cottage.light.atmosphere.weather.value.z>.94);
const elapsed=await page.evaluate(()=>cottage.light.atmosphere.convection.value);
await fly(world==='throne'?205:145,.015,-1.8,255);
await snap('rain');
assert(await page.evaluate(start=>cottage.light.atmosphere.convection.value>start,elapsed));
assert.equal(errors.length,0);
await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});