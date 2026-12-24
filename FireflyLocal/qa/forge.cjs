const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--force-high-performance-gpu']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,1400));console.log(errors.at(-1))}});
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)});
 const url='http://127.0.0.1:8752/firefly/';
 const snap=async name=>{await page.waitForTimeout(750); await page.screenshot({path:'qa/forge-'+name+'.jpg',quality:92,timeout:30000})};
 const open=async href=>{await page.goto(url+href);await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:60000});await page.waitForTimeout(1200);console.log(page.url(),await page.evaluate(()=>[...document.querySelectorAll('#dock .pebble')].map(b=>b.id+':'+b.ariaLabel).join(', ')))};
 await open('ember/');
 await snap('all');
 for(const k of process.argv.slice(2)){
   if(k==='room'||k==='walk'){

     const r=await page.evaluate(()=>{
       const c=window.cottage,record=c.tools.houses.records.find(h=>h.x===142&&h.z===57);
       c.interiors.open({record});
       return record.houseId;
     });
     console.log('Opened interior',r);
     await page.waitForSelector('#room-editor:not([hidden])',{timeout:5000});await snap('room');
     assert.equal(await page.locator('.room-list [data-kind]').count(),9);
     if(k==='walk'){
       await page.click('#room-editor [data-a=visit]');await page.waitForSelector('#room-editor[hidden]',{state:'attached'});
       await page.waitForTimeout(1500);await snap('walk');continue
     }
     await page.click('#room-editor [data-a=right]');await snap('room-right');
     await page.click('#room-editor [data-a=exit]');continue;
   }
   if(k==='hall'){
     await page.evaluate(()=>{
       const c=window.cottage;
       const delta=new c.THREE.Vector3(142,53,57).sub(c.controls.target);
       c.controls.target.add(delta);c.camera.position.add(delta);c.camera.zoom=c.state.home*3.3;
       c.camera.updateProjectionMatrix();c.controls.update();
     });await page.waitForTimeout(500)
     await snap('hall');continue
   }
   if(k==='armor'){
     await page.click('#shed');
     const pick=name=>page.locator('#dock .slip.open').getByText(name,{exact:true}).click({timeout:4500});
     await pick('装饰'); await snap('badges');
     for(const name of ['外墙','堡庭','塔楼','楼层','熔河','连廊','徽饰']){
       await pick(name);
       assert(await page.locator('.parts:not(.part-tabs) button:visible svg').count()>=3);
     }
     await pick('外观');
     await page.mouse.click(799,610,{delay:90});
     await page.waitForSelector('#house-palette:not([hidden])',{timeout:3500});
     await snap('armor-flat');
     await page.click('#house-palette [data-cancel]');
     await page.mouse.click(750,330,{delay:90});
     await page.waitForSelector('#house-palette:not([hidden])',{timeout:3500});
     assert.equal(await page.locator('#house-palette [data-option]:visible').count(),18);
     await page.click('[data-forge=wall5]');await page.click('[data-forge=paint3]');await page.click('[data-forge=roof3]');
     await page.mouse.move(90,800);await snap('armor');
     await page.click('#house-palette [data-apply]');await page.waitForTimeout(650);
     await pick('装饰');await pick('翼锤徽');
     await pick('小');
     const count=()=>page.evaluate(()=>window.cottage.tools.houses.records.flatMap(h=>h.form.parts||[]).filter(p=>p.kind==='anvil').length);
     const before=await count();
     await page.mouse.move(624,662); await page.waitForTimeout(480);await snap('mount');
     await page.mouse.click(624,662,{delay:80});await page.waitForTimeout(650);
     console.log('mount count',before,await count());
     assert.equal(await count(),before+1);
     await pick('拆除');await page.mouse.move(624,662);await page.waitForTimeout(430);
     await page.mouse.click(624,662,{delay:70});await page.waitForTimeout(640);
     assert.equal(await count(),before);
     const readFinish=()=>page.evaluate(()=>window.cottage.tools.houses.records.find(h=>h.x===142&&h.z===57&&h.form.roof>0).form.finish);
     assert.deepEqual(await readFinish(),{wall:'board',paint:'sage',roof:'plum'});
     await page.reload();await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:60000});
     assert.deepEqual(await readFinish(),{wall:'board',paint:'sage',roof:'plum'});
     assert.equal(await count(),before);
     console.log('Verified appearance, ornament placement, removal and saved changes');
     continue;
   }
   if(k==='closeup'){
     await page.mouse.move(747,325);await page.mouse.wheel(0,-540);await page.waitForTimeout(800);await snap('closeup');continue
   }
   if(k==='night'){
     await page.locator('#climate-hour').evaluate(el=>{el.value=1320;el.dispatchEvent(new Event('input',{bubbles:true}))});
     await snap('night');continue
   }
   if(k==='narrow'){await page.setViewportSize({width:390,height:844});await snap(k);continue}
   if(k==='human'||k==='home'){await open(k==='human'?'?world=willow':'');await snap(k);continue}
   await page.click('#'+k,{timeout:6000});await snap(k);
   console.log(k,await page.locator('.slip.open').allTextContents().then(t=>t.join(' ').slice(0,120)));
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
