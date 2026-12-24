const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--force-high-performance-gpu']});
try{
for(const world of process.argv.slice(2)){
const page=await browser.newPage({viewport:{width:1320,height:860}});
const errors=[];
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,600))}});
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)});
const url='http://127.0.0.1:8752/firefly/?world='+world;
const snap=async name=>{await page.waitForTimeout(450);await page.screenshot({path:'qa/air-'+world+'-'+name+'.jpg',quality:93,timeout:30000})};
await page.goto(url);await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:55000});
await page.click('#airport',{timeout:5000});
const site=await page.evaluate(()=>{
 const g=window.cottage,t=g.terrain,a=g.tools.airports,v=g.tools.villagers;
 const rejects={},sites=[];
 for(let z=10;z<=420;z+=6)for(let x=10;x<=470;x+=6){
  if(t.edge(x,z)<11)continue;
  const err=a.valid(x,z);if(err){rejects[err]=(rejects[err]||0)+1;continue;}
  const d=Math.min(...[...v.residents].map(p=>Math.hypot(p.x-x-3,p.z-z-5)));
  sites.push({x,z,d});
 }
 return {rejects,count:sites.length,best:sites.sort((a,b)=>a.d-b.d)[0],people:v.residents.size,tool:g.tools.workBridge.mode,crew:document.querySelector('#resident-job')!==null};
});
console.log(world,site);
assert(site.best);
assert.equal(await page.getByText('寻找空地',{exact:true}).count(),0);
const pt=await page.evaluate(({x,z})=>{
 const g=window.cottage,c=g.camera,y=g.terrain.height(x,z);
 const go=(x,y,z,zoom)=>{g.controls.target.set(x,y,z);c.position.set(x+37,y+76,z+155);c.zoom=zoom;c.updateProjectionMatrix();g.controls.update();c.updateMatrixWorld()};
 window.go=go;go(x,y,z,8);
 const pos=new g.THREE.Vector3(x,y,z).project(c);
 return {x:(pos.x+1)*innerWidth/2,y:(1-pos.y)*innerHeight/2};
},site.best);
await page.waitForTimeout(350);
await page.mouse.move(pt.x,pt.y);console.log(pt,await page.evaluate(()=>[cottage.scene.children.find(o=>o.name==="Airfield site")?.position.toArray(),cottage.tools.workBridge.mode]));await page.mouse.click(pt.x,pt.y);
console.log(await page.evaluate(()=>[cottage.tools.airports.status(),cottage.tools.airports.ports.size,cottage.camera.zoom]));
console.log(await page.evaluate(()=>document.body.innerText.split('\n').filter(x=>/居民|港|地势|飞艇|岩石/.test(x)).slice(-5)));await page.keyboard.press('Escape');
for(const [key,expected] of [['Control+z',0],['Control+y',1]]){
 await page.keyboard.press(key);
 const state=await page.evaluate(()=>[cottage.tools.airports.ports.size,[...cottage.tools.villagers.residents].filter(p=>p.flight).length]);
 console.log(key,state);assert.equal(state[0],expected);
 if(!expected)assert.equal(state[1],0);
}
const run=async(stage)=>page.evaluate(stage=>{
 const g=window.cottage,a=g.tools.airports,v=g.tools.villagers,h=[...a.ports.values()][0];
 if(!h)return ['missing'];
 const hour=document.querySelector('#climate-hour');hour.value=stage==='waiting'?1300:580;hour.dispatchEvent(new Event('input',{bubbles:true}));
 g.climate.update();
 const seen=new Set();
 for(let i=0;i<950&&h.phase!==stage;i++){
  seen.add(h.phase);v.step(.05,g.state.dusk);
 }
 const m=h.ship.position;
 go(m.x,m.y+11,m.z,stage==='cruise'?15:12);
 return [h.phase,[...seen],h.x,h.z,h.pilot?.id,m.toArray()];
},stage);
for(const stage of ['rise','cruise','waiting']){
 const result=await run(stage);console.log(stage,result);
 if(result[0]==='missing')await snap('missing');
 await snap(stage);
 assert.equal(result[0],stage);
}
if(await page.evaluate(()=>!cottage.tools.airports.ports.size)){await page.close();continue;}await page.reload();await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:55000});
console.log('restored',await page.evaluate(()=>cottage.tools.airports.ports.size));
assert.equal(await page.evaluate(()=>cottage.tools.airports.ports.size),1);
const position=await page.evaluate(()=>{
 const g=cottage,c=g.camera,{x,z}=[...g.tools.airports.ports.values()][0],y=g.terrain.height(x,z);
 g.controls.target.set(x,y,z);c.position.set(x+37,y+230,z+140);c.zoom=6;c.updateProjectionMatrix();g.controls.update();c.updateMatrixWorld();
 const p=new g.THREE.Vector3(x,y,z).project(c);
 return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
});
await page.click('#erase');await page.mouse.click(...position);
assert.equal(await page.evaluate(()=>cottage.tools.airports.ports.size),0);
await page.keyboard.press('Control+z');
assert.equal(await page.evaluate(()=>cottage.tools.airports.ports.size),1);
console.log('erase and undo PASS');
assert.equal(errors.length,0);
await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
