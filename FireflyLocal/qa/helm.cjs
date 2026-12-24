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
console.log(await page.evaluate(()=>document.body.innerText.split('\n').filter(x=>/居民|港|地势|飞艇|岩石/.test(x)).slice(-5)));
const run=async(n=1)=>page.evaluate(n=>{
 const g=cottage,v=g.tools.villagers,h=[...g.tools.airports.ports.values()][0],w=v.walk;
 for(let i=0;i<n;i++)v.step(.05,g.state.dusk);
 const pos=h.ship.position;
 return {phase:w.helm?.phase||h.phase,at:pos.toArray(),p:w.person&&[w.person.x,w.person.y,w.person.z],yaw:h.ship.rotation.y,ctrl:w.person?.controlled,eyes:w.camera?.position.toArray()};
},n);
await run(570);
await page.getByText('第一人称驾驶',{exact:true}).click({timeout:3500});
let a=await run(160);console.log('takeover',a);assert.equal(a.phase,'fly');
await snap('helm');
await page.keyboard.down('w');await page.keyboard.down('Space');await page.keyboard.down('d');
let b=await run(31);console.log('moving',b);
for(const k of ['w','Space','d'])await page.keyboard.up(k);
assert(b.at[1]>a.at[1]+8&&Math.abs(a.yaw-b.yaw)>1);
await page.keyboard.press('f');await run(28);
await snap('panorama');
await page.keyboard.down('Space');await run(125);await page.keyboard.up('Space');
await page.keyboard.press('f');await run(24);await page.keyboard.press('f');await run(24);
await page.keyboard.press('h');await snap('scenic');await page.keyboard.press('h');await page.mouse.move(620,300);await page.mouse.down();await page.mouse.move(690,400);await page.mouse.up();
await snap('bow');
await page.keyboard.down('c');console.log('down',await run(24));await page.keyboard.up('c');
await page.keyboard.press('r');
let end=await run(620);console.log('land',end);assert.equal(end.phase,'waiting');assert(end.ctrl);
await page.keyboard.press('e');a=await run(5);assert.equal(a.phase,'launch');
await page.keyboard.press('Escape');assert.equal((await run()).ctrl,undefined);
if(!await page.getByText('第一人称驾驶',{exact:true}).isVisible())await page.keyboard.press('p');
await page.getByText('第一人称驾驶',{exact:true}).click({timeout:3000});
assert.equal((await run(220)).phase,'fly');
await page.keyboard.press('Escape');
assert.equal((await run(630)).phase,'cruise');
await page.evaluate(()=>{
 const a=cottage.tools.airports,h=[...a.ports.values()][0];
 cottage.tools.villagers.walk.tour(h.x+3,h.z+6,'港口');
});
await run(5);await page.keyboard.press('e');assert.equal((await run(310)).phase,'waiting');
await page.keyboard.press('e');assert.equal((await run(6)).phase,'launch');
console.log('recall and takeoff PASS');
await page.keyboard.press('Escape');assert.equal((await run()).ctrl,undefined);
assert.equal(errors.length,0);
await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});