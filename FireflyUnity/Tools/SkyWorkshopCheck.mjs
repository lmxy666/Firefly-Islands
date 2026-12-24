import {visitIslands} from './ExportSession.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const folder=new URL('../Comparison/Sky/',import.meta.url);
mkdirSync(folder,{recursive:true});
if(process.argv.length===2)process.argv.push('local','yun','nocturne');
await visitIslands({width:1440,height:900},async(world,ev,call,errors)=>{
 const shot=async name=>writeFileSync(new URL(world+name+'.png',folder),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
 const setup=await ev(world=>{
  const c=cottage,b=c.terrain.box,sky=c.terrain.sky,y=world==='yun'?40:world==='nocturne'?26:9;
  let pair;
  for(let z=b.z1+45;z<=b.z1+99&&!pair;z+=7)
    for(let x=b.x0+25;x<b.x1-70;x+=13){
      const a={x,z,y,kind:'meadow',size:34,angle:0,id:87111},d={...a,x:x+111,y:y+9,kind:'crag',id:87112};
      if(!sky.check(a)&&!sky.check(d)){pair=[a,d];break;}
    }
  return {pair,bridges:c.tools.bridges.records.size};
 },world);
 console.log(world);
 const [a,d]=setup.pair;
 const mouse=async p=>{
   const xy=await ev(({x,y,z})=>{
     const c=cottage,v=new c.THREE.Vector3(x,y,z).project(c.camera);
     const pt={x:(1+v.x)*innerWidth/2,y:(1-v.y)*innerHeight/2};
     if(document.elementFromPoint(pt.x,pt.y)?.tagName!=='CANVAS')throw Error('covered '+JSON.stringify(pt)+' '+document.elementFromPoint(pt.x,pt.y)?.tagName);
     return pt;
   },p);
   await call('Input.dispatchMouseEvent',{type:'mouseMoved',...xy});
   await wait(100);
   await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',buttons:1,clickCount:1,...xy});
   await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',buttons:0,clickCount:1,...xy});await wait(300);
 };
 const menu=async(...actions)=>{
   await ev(actions=>{
    for(const key of actions){
     const [sel,value]=key.split('=');
     const el=document.querySelector(sel.startsWith('#')?sel:'[data-sky="'+sel+'"]');
     if(!el)throw Error('button '+key);
     if(value!==undefined){el.value=value;el.dispatchEvent(new Event('input'))}else el.click();
    }
   },actions);
   await wait(310);
 };
 await ev(a=>{
   const {camera:m,controls:c,state:s}=cottage;
   s.touched=true;c.target.set(a.x+55,a.y-14,a.z);
   m.position.copy(c.target).add(new cottage.THREE.Vector3(120,460,720));
   m.zoom=(m.right-m.left)/322;m.updateProjectionMatrix();c.update();m.updateMatrixWorld();
 },a);
 await menu('#soilblock','island','height='+a.y);
 await shot('-ui');
 await mouse(a);
 await menu('crag','height=90','copy');await mouse(a);
 assert.equal(await ev(()=>+document.querySelector('[data-sky=height]').value),a.y);
 await menu('height='+d.y);
 await mouse(d);
 const count=()=>ev(()=>({n:cottage.terrain.sky.sites.size,tip:document.querySelector('.sky-note')?.textContent,b:cottage.tools.bridges.records.size}));
 console.log('built',await count());
 assert.equal((await count()).n,2);
 if(world==='local'){
   const terrain=()=>ev(({x,z})=>{
     const c=cottage,b=c.garden.beds;
     return {trees:b.wood.records.length,houses:b.sheds.shown.length,h:c.terrain.height(x,z),
     cannot:c.terrain.sky.canRemove([...c.terrain.sky.lands][0])};
   },a);
   const init=await terrain();
   await menu('remove');await mouse(d);assert.equal((await count()).n,1);
   await menu('#undo');assert.equal((await count()).n,2);
   await menu('soil');await mouse(a);
   console.log('soil',await terrain());
   assert.ok((await terrain()).h>init.h+2);await menu('#undo');
   await menu('#tree');await mouse(a);console.log('tree',await terrain());
   assert.ok((await terrain()).trees>init.trees);await menu('#undo');
   await menu('#shed');
   await ev(()=>{for(const text of ['建造','方楼']){
      [...document.querySelectorAll('#dock .slip.open button')].find(b=>b.textContent.trim()===text)?.click();
   }});
   await mouse(a);console.log('house',await terrain());await shot('-house');
   assert.ok((await terrain()).houses>init.houses);await menu('#undo');
 }
 const A={...a,x:a.x+17},B={...d,x:d.x-16};
 await menu(world==='local'?'#bridge':'link');await mouse(A);await mouse(B);
 console.log('bridge',await count());
 const probe=()=>ev(async(a,d)=>{
   const {walkStep}=await import('./walk-view.js');
   const c=cottage,t=c.tools,sky=c.terrain.sky,m=t.villagers.navigation();
   let bad=0,step=0,prev;
   for(let x=a.x;x<d.x;x+=.18){
     if(!m.open(x,a.z))bad++;
     const h=m.height(x,a.z);
     step=Math.max(step,Math.abs(h-(prev??h)));prev=h;
   }
   const p={x:a.x,z:a.z,y:m.height(a.x,a.z)};
   walkStep(p,d.x-a.x,0,m,null,[]);
   return {bad,step,miss:Math.abs(p.x-d.x),canRemove:sky.canRemove([...sky.lands][0]),h:c.terrain.height(a.x,a.z)};
 },a,d);
 console.log('cross',await probe());
 if(world==='local'){
   const center=await ev(({x,z})=>({x,z,y:cottage.tools.bridges.sample(x,z).y}),{x:a.x+52,z:a.z});
   await menu('#erase');await mouse(center);console.log('erase',await count());
   assert.equal((await count()).b,0);
   await menu('#undo');assert.equal((await count()).b,1);
 }
 const decor=world==='yun'?['pavilion','gate']:world==='nocturne'?['lamp','grave']:['well','market'];
 // Solid props, unlike the old open gate, belong beside the tested path.
 await menu('#soilblock','scenery',decor[0],'angle=90');await mouse({...a,z:a.z-13});
 await menu(decor[1]);await mouse({...d,z:d.z-13});
 await menu('falls');await mouse({...d,z:d.z+24});
 console.log('deco',await count());
 await shot('-menu');await menu('#soilblock');await wait(620);await shot('');
 assert.equal((await count()).n,5);
 assert.equal((await count()).b,setup.bridges+1);
 assert.equal((await probe()).bad,0);assert.ok((await probe()).miss<.1);
 await ev(async()=>{(await import('./island-save.js')).islandSave.flush()});
 await call('Page.reload',{});await wait(790);
 for(let i=0;!(await ev(()=>window.cottage?.state.ready));i++){
    if(i>210||errors.length)throw Error('reload');await wait(250);
 }
 console.log('restored',await count(),await probe());
 assert.equal((await count()).n,5);assert.equal((await count()).b,setup.bridges+1);
 assert.ok((await probe()).miss<.1);
 if(world==='local'){
   const stats=await ev(async(a)=>{
     const {scenery,landforms}=await import('./sky-parcels.js');
     const c=cottage,sky=c.terrain.sky,t=c.tools,stats={},count=sky.sites.size;
     let id=975000;
     for(const kind of [...Object.keys(scenery),...Object.keys(landforms)]){
       const log=t.stroke(++id);
       sky.replay(log,{kind,id,x:a.x+180,z:a.z,y:40,size:landforms[kind]?22:1,angle:1});
       const root=[...sky.sites.values()].at(-1).root;
       let total=0;
       for(const m of root.children){
         const geo=m.geometry;
         if(!geo.attributes.position.array.every(Number.isFinite))throw Error(kind+' invalid vertices');
         total+=geo.attributes.position.count;
       }
       stats[kind]=total;
       log.undo();
       if(!total||sky.sites.size!==count)throw Error(kind+' undo');
     }
     return stats;
   },a);
   console.log('catalog',stats);
   const route=await ev(async a=>{
     const {walkStep}=await import('./walk-view.js');
     const c=cottage,t=c.tools,b=c.terrain.box;
     for(let z=b.z1-5;z>b.z1-56;z-=2)for(let x=a.x-20;x<a.x+46;x+=3){
       const src={x,z},dest={x:a.x,z:a.z-19};
       if(t.bridges.valid(src,dest))continue;
       const id=515051;
       if(!t.workBridge.commit({tool:'bridge',seed:id,bridgeSite:{a:src,b:dest}}))throw Error('bridge commit');
       const map=t.villagers.navigation(),p={x,z,y:map.height(x,z)};
       walkStep(p,dest.x-x,dest.z-z,map,null,[]);
       return {src,dest,miss:Math.hypot(dest.x-p.x,dest.z-p.z)};
     }
   },a);
   console.log('main route',route);
   assert.ok(route&&route.miss<.1);
 }
 assert.equal(errors.length,0);
});
