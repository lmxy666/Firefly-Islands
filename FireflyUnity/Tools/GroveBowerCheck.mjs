// Project visible trunks into the real game viewport. Place and edit history
// only with player inputs, in the temporary profile created by ExportSession.
import {visitIslands} from './ExportSession.mjs';
import {setTimeout as sleep} from 'node:timers/promises';
import assert from 'node:assert/strict';
process.argv.splice(2,Infinity,'grove');
await visitIslands({width:1600,height:950},async(world,ev,call,errors)=>{
  const move=async({x,y})=>{
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
    await sleep(200);
  };
  const tap=async({x,y})=>{
    await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',x,y,buttons:1,clickCount:1});
    await sleep(95);
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x,y,buttons:0,clickCount:1});
    await sleep(510);
  };
  const pick=async(selector,text)=>{
    const position=await ev((s,t)=>{
      const el=[...document.querySelectorAll(s)].find(e=>e.getClientRects().length&&(!t||e.innerText.trim()===t));
      if(!el)return null;
      const r=el.getBoundingClientRect();
      return {x:r.left+r.width/2,y:r.top+r.height/2};
    },selector,text);
    assert(position,text||selector);
    await move(position);await tap(position);
  };
  const status=()=>ev(()=>{
    const h=window.cottage.tools.houses,g=window.cottage.garden;
    const b=h.records.filter(r=>r.form.bower);
    const crowns=h.records.filter(r=>String(r.houseId).startsWith('canopy:'));
    return {n:h.records.length,b:b.map(r=>[r.houseId,r.form.type,r.x,r.z]),crowns:crowns.map(r=>[r.houseId,r.form.support?.id,r.form.type]),
      giants:g.beds.wood.scan(()=>true).filter(t=>t.ancient).map(t=>t.root)};
  });
  const project=(x,z,height)=>ev((x,z,height)=>{
    const c=window.cottage,r=c.renderer.domElement.getBoundingClientRect();
    const v=new c.THREE.Vector3(x,c.terrain.height(x,z)+height,z).project(c.camera);
    const px=Math.round(r.left+(1+v.x)*r.width/2),py=Math.round(r.top+(1-v.y)*r.height/2);
    const hit=document.elementFromPoint(px,py);
    const ray=new c.THREE.Raycaster();ray.setFromCamera(new c.THREE.Vector2(v.x,v.y),c.camera);
    return {x:px,y:py,aim:[x,z,height],canvas:hit===c.renderer.domElement,house:c.tools.houses.pick(ray.ray)?.index};
  },x,z,height);
  await sleep(1750);
  const original=await status();
  console.log('initial',original);
  await pick('#shed');
  await pick('#dock .slip.open button','建造');
  await pick('#dock .slip.open button','方楼');
  let built;
  outer:for(const height of [9,15,6,20])for(const [x,,z] of original.giants){
    const target=await project(x,z,height);
    console.log('target',target);
    if(!target.canvas||target.house!=null)continue;
    await move(target);
    await tap(target);
    const after=await status();
    if(after.b.length===original.b.length+1){built=after;break outer;}
    console.log('unsuccessful',after.n,'errors',errors);
    if(after.n>original.n)await pick('#undo');
  }
  assert(built,'No trunk click built a bower');
  console.log('built',built);
  assert.equal(built.n,original.n+2);
  const [id,type]=built.b.at(-1);
  assert.equal(type,'square');
  assert.deepEqual(built.crowns.at(-1),['canopy:'+id,id,'square']);
  await pick('#undo');
  assert.deepEqual(await status(),original);
  console.log('undo passed');
  for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:'y',code:'KeyY',modifiers:2,windowsVirtualKeyCode:89});
  await sleep(820);
  assert.deepEqual(await status(),built);
  console.log('redo passed');
  await sleep(750);
  await call('Page.reload');
  await sleep(900);
  for(let i=0;i<160&&!await ev(()=>!!window.cottage?.state?.ready);i++)await sleep(300);
  await sleep(900);
  assert.deepEqual(await status(),built);
  console.log('reload passed');
  assert.equal(errors.length,0);
});
