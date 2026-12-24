const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--force-high-performance-gpu']});
 try{
 const page=await browser.newPage({viewport:{width:1520,height:990}});
 const errors=[];
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,800));console.log(errors.at(-1))}});
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)});
 const url='http://127.0.0.1:8752/firefly/?world=throne';
 const snap=async name=>{await page.waitForTimeout(700);await page.screenshot({path:'qa/forge-throne-'+name+'.jpg',quality:94,timeout:40000})};
 await page.goto(url);await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:95000});
 await snap('map');
 console.log(await page.evaluate(()=>{
  const g=window.cottage,t=g.terrain,b=g.garden.beds.sheds.walkBatch();
  return [b.shown.filter(h=>h.form.quarry).map(h=>{const j=b.shown.indexOf(h);return [h.form.quarry,Math.round(h.baseWorld),b.models[j].doors.map(d=>[Math.round(d.x),Math.round(d.z)])]}),document.title,b.shown.length,b.models.reduce((n,m)=>n+m.quads.length,0),b.models.filter(m=>m.quads.some(q=>q.gallery)).length,b.models[0].doors.map(d=>[d.x,d.z]),Array.from(g.tools.villagers.residents).length,Array.from({length:13},(_,i)=>[70+i*20,Math.round(t.height(240,70+i*20))])];
 }));
 for(const a of process.argv.slice(2)){
   if(a==='night'){
     await page.locator('#climate-hour').evaluate(el=>{el.value=1300;el.dispatchEvent(new Event('input',{bubbles:true}))});
   }else if(a==='walk'){
     await page.click('#world-link a[href="#gate"]');await page.waitForTimeout(750);
   }else if(a==='halls'){
     for(let i=0;i<6;i++){
       const result=await page.evaluate(async i=>{
         const {benches}=await import('./cliff-city.js'),{walkingMap}=await import('./villagers.js'),{walkStep}=await import('./walk-view.js');
         const g=window.cottage,b=g.garden.beds.sheds.walkBatch(),w=g.tools.villagers.walk,p=w.person,
           m=walkingMap(g.terrain,g.garden.beds),s=benches[i],j=b.shown.findIndex(h=>h.form.quarry===s.id),d=b.models[j].doors[0];
         w.journey.end(p);
         const [[x,z],...steps]=s.route.slice(1).reverse();
         Object.assign(p,{x,z,y:m.height(x,z)});
         let error=0;
         for(const [u,v] of [...steps,[d.x+4*d.nx,d.z+4*d.nz]]){
           walkStep(p,u-p.x,v-p.z,m,null,[],w.journey);
           error=Math.max(error,Math.hypot(p.x-u,p.z-v));
         }
         return {id:s.id,error,front:[p.x,p.z],j};
       },i);
       console.log(result);
       if(result.error>.75)throw Error('blocked outside '+result.id);
       await page.waitForFunction(j=>window.cottage.garden.beds.sheds.walkBatch().models[j].doors[0].swing>.83,result.j,{timeout:9000});
       const entered=await page.evaluate(async j=>{
         const {walkingMap}=await import('./villagers.js'),{walkStep}=await import('./walk-view.js');
         const g=window.cottage,b=g.garden.beds.sheds.walkBatch(),w=g.tools.villagers.walk,p=w.person,
           m=walkingMap(g.terrain,g.garden.beds),d=b.models[j].doors[0];
         walkStep(p,-8*d.nx,-8*d.nz,m,null,[],w.journey);
         const title=w.journey.room?.title;
         walkStep(p,10*d.nx,10*d.nz,m,null,[],w.journey);
         return [title,p.x,p.z,!!w.journey.room];
       },result.j);
       console.log('inside',entered);assert(entered[0]&&!entered[3],result.id);
     }
     continue;
   }else if(a==='march'){
     await page.evaluate(()=>window.cottage.tools.villagers.walk.exit());
     await page.click('#world-link a[href="#gate"]');
     const walkTo=async z=>page.evaluate(async z=>{
       const {walkingMap}=await import('./villagers.js'),{walkStep}=await import('./walk-view.js');
       const g=window.cottage,w=g.tools.villagers.walk,m=walkingMap(g.terrain,g.garden.beds),p=w.person;
       for(let n=0;n<1200&&p.z>z;n++){
         if(walkStep(p,0,-.25,m,null,[],w.journey)<.02)break;
       }
       return [p.x,p.y,p.z,w.journey.room?.title];
     },z);
     for(const [z,spot] of [[301,'entry'],[228,'crossing'],[151,'stairs'],[79,'door'],[66,'palace']]){
       const pos=await walkTo(z);
       if(z===79)await page.waitForFunction(()=>window.cottage.garden.beds.sheds.walkBatch().models[0].doors[0].swing>.83,null,{timeout:10000});
       console.log(spot,pos);
       await page.waitForTimeout(1100);await snap(spot);
       assert(Math.abs(pos[2]-z)<=.5&&Math.abs(pos[0]-240)<.1,'Blocked before '+spot);
       if(z===66)assert(pos[3]);
     }
     continue;
   }else if(a==='rocks'){
     await page.click('#stone');
     const panel=page.locator('.slip.open .rock-tray');
     assert.equal(await panel.locator('button').count(),6);
     for(const label of ['板岩','玄武岩柱','尖峰','连峰','雪峰'])await panel.getByRole('button',{name:label}).click();
     const slider=page.locator('.slip.open input[type=range]');
     assert.equal(await slider.getAttribute('max'),'30');
     await snap('rocks');
     const count=()=>page.evaluate(()=>window.cottage.garden.beds.stones.scan((x,z,v)=>v.rock.kind==='snow').length);
     const n=await count();
     const coords=await page.evaluate(()=>{
       const g=window.cottage;
       const v=new g.THREE.Vector3(240,g.terrain.height(240,173),173).project(g.camera);
       return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
     });
     await page.mouse.click(...coords);
     console.log('Snow peak',coords,n,await count());
     assert.equal(await count(),n+1);
     await page.keyboard.press('Control+z');assert.equal(await count(),n);
     await page.keyboard.press('Control+y');assert.equal(await count(),n+1);
     await page.waitForFunction(()=>localStorage.getItem('cottage-island-iron-throne-v3'));
     await page.reload();
     await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:95000});
     assert.equal(await count(),n+1);
     console.log('Rock controls, placement, undo, redo and reload passed');
     continue;
   }else if(a==='works'){
     await page.click('#shed');
     const pick=name=>page.locator('#dock .slip.open').getByText(name,{exact:true}).click({timeout:4500});
     await pick('装饰');await pick('工造');
     for(const key of ['先祖像','冶炼炉','大齿轮','堡门楼'])await pick(key);
     await snap('works');await page.click('#shed');continue;
   }else if(a==='terraces'){
     const report=await page.evaluate(async()=>{
       const {benches,cliffSolid}=await import('./cliff-city.js'),{walkingMap}=await import('./villagers.js');
       const g=window.cottage,m=walkingMap(g.terrain,g.garden.beds),b=g.garden.beds.sheds.walkBatch();
       return benches.map(s=>{
         const i=b.shown.findIndex(h=>h.form.quarry===s.id),doors=b.models[i].doors;
         const bad=new Set();let max=0;
         for(let j=1;j<s.route.length;j++){
           const [x,z]=s.route[j-1],[u,v]=s.route[j],l=Math.hypot(x-u,z-v);
           let prev;
           for(let t=j===1?2:0;t<=l;t+=.5){
             const px=x+t*(u-x)/l,pz=z+t*(v-z)/l,y=m.height(px,pz);
             if(prev!=null)max=Math.max(max,Math.abs(y-prev));
             if(!m.open(px,pz)||prev!=null&&Math.abs(y-prev)>.83)bad.add([Math.round(px),Math.round(pz),Math.round(y),cliffSolid(px,pz)].join('/'));
             prev=y;
           }
         }
         return [s.id,doors.map(d=>[Math.round(d.x),Math.round(d.z)]),max.toFixed(2),[...bad]];
       });
     });console.log(JSON.stringify(report));continue;
   }else if(a==='route'){
     console.log(await page.evaluate(async()=>{
       const {walkingMap}=await import('./villagers.js'),g=window.cottage,m=walkingMap(g.terrain,g.garden.beds),bad=[];
       for(let z=338;z>=75;z-=.33)if(!m.open(240,z)||Math.abs(m.height(240,z)-m.height(240,z+.33))>1.1)bad.push(Math.round(z));
       return {bad:[...new Set(bad)],initial:g.tools.villagers.walk.person?.z};
     }));continue;
   }else{
     await page.evaluate(a=>{
       const g=window.cottage;
       const [x,y,z,s]={west:[161,58,119,2.55],east:[316,49,140,2.75],hall:[240,94,66,2.72],gate:[240,28,276,3.1],mine:[80,33,133,3.15],mill:[391,38,148,3.2],market:[240,22,162,3.16],bridge:[240,14,224,3.7]}[a];
       const delta=new g.THREE.Vector3(x,y,z).sub(g.controls.target);
       g.controls.target.add(delta);g.camera.position.add(delta);g.camera.zoom=g.state.home*s;
       g.camera.updateProjectionMatrix();g.controls.update();
     },a);
   }
   await snap(a)
 }
 assert.equal(errors.length,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
