// node Tools/TestBuilding.mjs PORT  (start a separate player with -island ember -parity PORT)
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {mkdirSync,writeFileSync} from 'node:fs';
const port = +process.argv[2];
assert(Number.isInteger(port) && port>=1024 && port<=65535);
const list = await (await fetch('http://127.0.0.1:'+port+'/json/list',{redirect:'error'})).json();
const t = list.find(p=>p.type==='page' && p.url==='https://islands.firefly.local/firefly/index.html?world=ember&parity=1');
assert(t,'Run in an isolated ember QA profile');
const addr=new URL(t.webSocketDebuggerUrl);
assert.equal(addr.host,'127.0.0.1:'+port);
const ws = new WebSocket(addr);
await once(ws,'open');
let id=0;
async function call(method,params={}){
  ws.send(JSON.stringify({id:++id,method,params}));
  for(;;){
    const msg=JSON.parse((await once(ws,'message',{signal:AbortSignal.timeout(60000)}))[0].data);
    if(msg.id===id){
      if(msg.error)throw Error(JSON.stringify(msg.error));
      return msg.result;
    }
  }
}
async function run(fn,...args){
  const r=await call('Runtime.evaluate',{expression:'('+fn.toString()+')(...'+JSON.stringify(args)+')',returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);
  return r.result.value;
}
async function until(check){
  for(let i=0;i<280;i++){
    if(await check())return;
    await wait(450);
  }
  throw Error('Timeout '+check);
}
async function click([x,y]){
  const ev=(type,data={})=>call('Input.dispatchMouseEvent',{type,x,y,...data});
  await ev('mouseMoved'); await wait(330);
  await ev('mousePressed',{button:'left',buttons:1,clickCount:1});
  await wait(100);
  await ev('mouseReleased',{button:'left',buttons:0,clickCount:1});
  await wait(500);
}
async function pick(selector,label){
  const point=await run((sel,label)=>{
    const b=[...document.querySelectorAll(sel)].find(el=>(!label||el.innerText.trim()===label)&&el.getClientRects().length);
    if(!b)return;
    const r=b.getBoundingClientRect();
    return [r.x+r.width/2,r.y+r.height/2];
  },selector,label);
  assert(point,selector+' '+label);
  await click(point);
}
const place=(x,z)=>run((x,z)=>{
  const c=window.cottage,v=new c.THREE.Vector3(x,c.terrain.height(x,z),z).project(c.camera);
  return [Math.round((1+v.x)*innerWidth/2),Math.round((1-v.y)*innerHeight/2)];
},x,z).then(click);
const read=()=>run(()=>JSON.parse(localStorage.getItem('cottage-island-ember-v2'))?.entries||[]);
const count=()=>run(()=>window.cottage.tools.houses.records.length);
const ready=()=>until(()=>run(()=>window.cottage?.state.ready && !document.getElementById('loading')?.getClientRects().length));
const option=label=>pick('#dock .slip.open button',label);
try{
  await ready();
  const initial=await count();
  const report={initial,gpu:await run(()=>{const g=cottage.renderer.getContext();return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})};
  console.log(report);
  await pick('#shed');await option('建造');await option('圆塔');
  await place(153,215);
  await until(async()=>await count()===initial+1);
  await wait(750);
  const built=await read();
  report.tower=built.at(-1)?.houseSite?.form?.type;
  assert.equal(report.tower,'round');
  await option('方楼');await place(129,225);
  await until(async()=>await count()===initial+2);
  await wait(750);
  const both=await read();
  report.square=both.at(-1)?.houseSite?.form?.type;
  assert.equal(report.square,'square');
  console.log('built',report.tower,report.square);
  await option('调形');
  // Wait for the placement animation and the changing height of the open
  // tool panel to settle before hit-testing the building behind it.
  await wait(1700);
  const roof=await run(()=>{
    const c=window.cottage,h=c.tools.houses,r=h.shown.at(-1),ray=new c.THREE.Raycaster();
    const rect=c.renderer.domElement.getBoundingClientRect();
    const v=new c.THREE.Vector3(r.x,c.terrain.height(r.x,r.z)+r.form.wall+r.form.roof*.8,r.z).project(c.camera);
    for(let dy=0;dy<=60;dy+=2)for(const off of [dy,-dy]) {
      const x=Math.round((1+v.x)*rect.width/2),y=Math.round((1-v.y)*rect.height/2+off);
      ray.setFromCamera(new c.THREE.Vector2(x*2/rect.width-1,1-y*2/rect.height),c.camera);
      const hit=h.pick(ray.ray);
      if(hit&&hit.index===h.records.length-1 && hit.section===0 &&
         document.elementFromPoint(x+rect.left,y+rect.top)===c.renderer.domElement)
        return [x+rect.left,y+rect.top,r.form.roof];
    }
  });
  assert(roof,'Missing visible square roof');
  const [x,y,original]=roof;
  const pointer=(type,dy,buttons)=>call('Input.dispatchMouseEvent',{type,x,y:y+dy,button:buttons||type==='mouseReleased'?'left':'none',buttons,clickCount:type==='mouseMoved'?0:1});
  await pointer('mouseMoved',0,0);await wait(250);await pointer('mousePressed',0,1);
  for(const dy of [-4,-9,-14]){await pointer('mouseMoved',dy,1);await wait(150);}
  await pointer('mouseReleased',-14,0);
  await until(async()=>!!(await read()).at(-1)?.houseEdit);
  report.roof=[original,(await read()).at(-1)?.houseEdit?.form?.roof];
  console.log('roof',report.roof);
  assert(report.roof[1]>original);
  await pick('#undo');await wait(750);
  assert.equal(await run(()=>cottage.tools.houses.shown.at(-1).form.roof),original);
  const beforeReload=await read();
  const start=await run(()=>performance.timeOrigin);
  await call('Page.reload');
  await until(()=>run(s=>s!==performance.timeOrigin,start));
  await ready();
  assert.equal(await count(),initial+2);
  assert.deepEqual(await read(),beforeReload);
  report.reloaded=await count();
  await pick('#undo');
  await until(async()=>await count()===initial+1);
  await pick('#undo');
  await until(async()=>await count()===initial);
  await wait(900);
  report.final=await count();
  report.undo=(await read()).slice(-2);
  assert.deepEqual(report.undo,['undo','undo']);
  assert.equal(await run(()=>localStorage.getItem('cottage-island-garden')),null);
  console.log('PASS',report);
  mkdirSync(new URL('../Comparison/Parity/',import.meta.url),{recursive:true});
  writeFileSync(new URL('../Comparison/Parity/placement.json',import.meta.url),JSON.stringify(report,null,2));
}finally{ws.close()}
