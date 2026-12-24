const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--force-high-performance-gpu']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,600));console.log(errors.at(-1))}});
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)});
 const url='http://127.0.0.1:8752/firefly/';
 page.setDefaultTimeout(8000);
 const snap=async name=>{await page.waitForTimeout(700); await page.screenshot({path:'qa/forge-'+name+'.jpg',quality:94,timeout:30000})};
 const ready=async()=>{await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:55000});await page.waitForTimeout(1200)};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cottage-island-ember-v2'))?.entries||[]);
 const human=()=>page.evaluate(()=>['cottage-island-garden','cottage-island-willowbrook-v1','cottage-island-willow-v2','cottage-island-ember-v1'].map(k=>localStorage.getItem(k)));
 const tools=()=>page.evaluate(()=>[...document.querySelectorAll('#dock .pebble')].map(b=>[b.id,b.getAttribute('aria-keyshortcuts')]));
 const project=(x,z,h=0)=>page.evaluate(([x,z,h])=>{
  const c=window.cottage,v=new c.THREE.Vector3(x,c.terrain.height(x,z)+h,z).project(c.camera);
  return [Math.round((1+v.x)*innerWidth/2),Math.round((1-v.y)*innerHeight/2)];
 },[x,z,h]);
 const place=async(x,z,h=0)=>{
  const p=await project(x,z,h);console.log('click',p);
  await page.mouse.move(...p);await page.waitForTimeout(310);await page.mouse.click(...p,{delay:80});await page.waitForTimeout(750)
 };
 const pick=name=>page.locator('#dock .slip.open').getByText(name,{exact:true}).click();
 await page.goto(url+'?world=ember');await ready();
 const original=await tools();
 await page.evaluate(()=>{for(const key of ['cottage-island-garden','cottage-island-willowbrook-v1','cottage-island-willow-v2','cottage-island-ember-v1'])localStorage.setItem(key,JSON.stringify({v:1,entries:[],tag:key}))});
 const before=await human();
 await page.click('#shed');
 await pick('装饰'); await snap('parts');await pick('调形');await pick('外观');await pick('内饰');await pick('建造');
 await pick('圆塔'); await place(153,215);
 const first=await read();console.log('new building',first.length,first.at(-1)?.houseSite);
 await snap('build');assert.equal(first.at(-1)?.houseSite?.form.type,'round');
 assert.equal(first.at(-1).houseSite.form.finish.wall,'stone');
 await page.click('#bush');await pick('紫晶');await place(129,225);
 const second=await read();console.log('new crystals',second.length,second.at(-1)?.pick?.blossom);
 assert.equal(second.at(-1)?.pick?.blossom,'white');
 await page.reload();await ready();assert.deepEqual(await read(),second);
 await page.click('#undo');await page.waitForTimeout(700);assert.deepEqual(await read(),[...second,'undo']);
 assert.deepEqual(await human(),before);
 await page.click('#water');await pick('熔岩源');await place(127,228);await snap('spring');
 assert.equal((await read()).at(-1)?.pick?.waterMode,'spring');
 await page.click('#undo');await page.waitForTimeout(800);
 await page.click('#undo');await page.waitForTimeout(800);assert.deepEqual((await read()).slice(-2),['undo','undo']);await page.reload();await ready();assert.equal(await page.evaluate(()=>window.cottage.tools.houses.records.length),first.filter(e=>e.houseSite).length-1);
 assert.deepEqual(await human(),before);
 await page.click('#world-link a[href="./"]');await ready();
 assert.deepEqual(await tools(),original);assert.equal(await page.locator('#water').getAttribute('aria-label'),'Water');
 assert.deepEqual(errors,[]);console.log('PASS: menus, tower, crystal, lava, reload, undo, separate saves and toolbar parity');
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,450),e.stack?.slice(-350));process.exitCode=1})
