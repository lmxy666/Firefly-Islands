import {visitIslands} from './ExportSession.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
if(process.argv.length===2)process.argv.push('local','throne','selene','yun','nocturne');
const folder=new URL('../Comparison/Neighborhood/',import.meta.url);
mkdirSync(folder,{recursive:true});
await visitIslands({width:1440,height:900},async(world,ev,call,errors)=>{
  const catalog=await ev(()=>{
    document.querySelector('#soilblock').click();
    document.querySelector('[data-sky=scenery]').click();
    return Array.from(document.querySelectorAll('.sky-gallery button'),e=>e.dataset.sky);
  });
  console.log(world,catalog);
  const first={local:'well',willowbrook:'well',throne:'anvil',selene:'moonarch',yun:'pavilion',nocturne:'chapel'};
  assert.equal(catalog[0],first[world]);
  for(const k of Object.values(first))assert.equal(catalog.includes(k),k===first[world]);
  if(world!=='local')return;
  const pos=await ev(()=>{
    const c=cottage,b=c.terrain.box,t=c.tools,sky=c.terrain.sky;
    let site;
    for(let z=b.z1+45;z<b.z1+92&&!site;z+=7)for(let x=b.x0+25;x<b.x1-40;x+=13){
      const q={id:87121,kind:'meadow',size:36,angle:0,x,z,y:12};
      if(!sky.check(q)){site=q;break;}
    }
    const {x,y,z}=site;
    if(!t.workBridge.commit({tool:'soilblock',seed:site.id,skySite:site}))throw Error('terrain');
    c.state.touched=true;c.controls.target.set(x,y,z);
    c.camera.position.copy(c.controls.target).add(new c.THREE.Vector3(190,377,720));
    c.camera.zoom=(c.camera.right-c.camera.left)/90;c.camera.updateProjectionMatrix();c.controls.update();
    return {x,z,y};
  });
  await wait(500);
  for(const [index,type] of ['square','round'].entries()){
    await ev(({x,z},type,i)=>{
      const t=cottage.tools;
      const form={type,w:9,d:9,wall:16,roof:i?0:6,crown:.39,windows:[]};
      if(!t.workBridge.commit({tool:'shed',seed:87122+i,houseSite:{x:x+(i?10:-10),z:z+i,yaw:i?.34:0,size:16,form}}))throw Error('house');
      t.houses.settle();
    },pos,type,index);await wait(600);
  }
  const point=await ev(()=>{
    const c=cottage,h=c.tools.houses;
    document.querySelector('#shed').click();
    for(const label of ['装饰','连廊','木质连廊']){
      const b=[...document.querySelectorAll('#dock .slip.open button')].find(b=>b.textContent.trim()===label);
      if(!b)throw Error('Missing '+label);
      b.click();
    }
    const r=h.shown.at(-1),v=new c.THREE.Vector3(r.x,r.baseWorld+16,r.z).project(c.camera);
    return {x:(1+v.x)*innerWidth/2,y:(1-v.y)*innerHeight/2};
  });
  await wait(800);
  await call('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
  await wait(450);
  const tip=await ev(()=>[...document.querySelectorAll('span')].find(s=>!s.hidden&&s.style.pointerEvents==='none'&&s.style.position==='fixed')?.textContent);
  console.log(point,tip);
  for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,button:'left',buttons:type==='mousePressed'?1:0,clickCount:1,...point});
  await wait(1150);
  const result=await ev(async()=>{
    const h=cottage.tools.houses;h.settle();
    const {connectRooms}=await import('./room-links.js');
    const {rooms}=connectRooms(h);
    return {walls:h.shown.map(r=>[r.x,r.z,r.form.type,r.form.hall]),links:[...rooms.values()].map(r=>r.links.filter(l=>l.frame.corridor).length)};
  });
  console.log(result);
  writeFileSync(new URL('gallery.png',folder),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
  assert.equal(result.walls.at(-1)[3],'timberHall');
  assert.deepEqual(result.links.slice(-2),[1,1]);assert.deepEqual(errors,[]);
  const visitors=()=>ev(()=>{
    const m=cottage.scene.getObjectByName('Season · VISITORS');
    return [...m.instanceMatrix.array.slice(0,m.count*16)];
  });
  const initial=await visitors();
  let before=initial;
  for(const [i,offset] of [-12,0,12].entries()){
    assert(await ev(({x,z},offset,i)=>!!cottage.tools.workBridge.commit({
      tool:'flowers',seed:87700+i,workPoint:{x:x+offset,z:z+18,size:6,tone:'white'}
    }),pos,offset,i));
    await wait(500);
    const after=await visitors();
    assert.deepEqual(after.slice(0,before.length),before);
    before=after;
  }
  console.log('Stable visitors',initial.length/16,before.length/16);
  assert.ok(initial.length>0&&before.length>initial.length);
  assert.deepEqual(errors,[]);
});
