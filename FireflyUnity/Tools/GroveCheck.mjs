import {visitIslands} from './ExportSession.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
import assert from 'node:assert/strict';
const dst=new URL('../Comparison/Grove/',import.meta.url);
mkdirSync(dst,{recursive:true});
if(process.argv.length===2)process.argv.push('grove');
await visitIslands({width:1540,height:925},async(world,ev,call,errors)=>{
  const shot=async name=>{
    await sleep(600); const data=await call('Page.captureScreenshot',{format:'png'});
    writeFileSync(new URL(world+'-'+name+'.png',dst),Buffer.from(data.data,'base64'));
  };
  const status=()=>ev(()=>{
    const c=window.cottage,trees=c.garden.beds.wood.scan(()=>true),h=c.tools.houses;
    return {title:document.title,visible:!!c.state.ready,buildings:h.records.length,people:c.tools.villagers.residents.size,trees:trees.length,giants:trees.filter(t=>t.ancient).map(t=>t.root),
      bridges:c.tools.bridges.records.size,buttons:[...document.querySelectorAll('#dock .pebble')].filter(b=>b.getClientRects().length).map(b=>b.ariaLabel),
      render:c.renderer.info.render,links:[...document.querySelectorAll('#world-link a')].map(x=>x.textContent)};
  });
  const click=async(selector,text)=>{
    const hit=await ev((sel,t)=>{
      const el=[...document.querySelectorAll(sel)].find(e=>e.getClientRects().length&&(!t||e.textContent.trim()===t||e.ariaLabel===t));
      if(!el)return;
      const r=el.getBoundingClientRect();
      return {x:r.left+r.width/2,y:r.top+r.height/2};
    },selector,text);
    assert(hit,text||selector);
    for(const type of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,...hit,button:'left',clickCount:1,buttons:type==='mousePressed'?1:0});
    await sleep(380);
  };
  await sleep(1800);
  const info=await status();console.log(world,info);writeFileSync(new URL(world+'.json',dst),JSON.stringify(info,null,2));
  await shot('day');
  if(world==='grove'){
    assert(info.visible&&info.buildings>=18&&info.people>7&&info.bridges>=4&&info.buttons.length===19);
    await click('#shed');
    for(const text of ['圆塔','方楼','调形','外观','内饰','装饰']){
      await click('#dock .slip.open button',text);
      if(text==='装饰')await shot('parts');
    }
    await click('#tree');await click('#dock .slip.open button','远古灵树');await shot('trees');
    await click('#dock .slip.open button','银杉');
    await click('#bridge');
    for(const text of ['树根桥','悬索桥','白石桥'])await click('#dock .slip.open button',text);
    await shot('bridges');
    await click('#stone');await shot('stone');
    await click('#stone');
    await ev(()=>{let h=document.querySelector('#climate-hour');h.value=1289;h.dispatchEvent(new Event('input',{bubbles:true}));});
    await sleep(1200);await shot('night');
    const counts=await ev(()=>{
      const c=window.cottage;
      c.releaseLeaves(151,242,8);
      return [c.terrain.groveTrees?.length,c.garden.beds.cores.scan((x,z,t)=>!!t.berry).length];
    });
    console.log('giants / fruit clusters',counts);
    assert.equal(counts[0],3);assert(counts[1]>0);
    await sleep(1500);
    await ev(()=>{let h=document.querySelector('#climate-hour');h.value=866;h.dispatchEvent(new Event('input',{bubbles:true}));});
    await click('#world-link a','从花市漫游');
    await sleep(2400);await shot('market');
    assert(await ev(()=>!!window.cottage.tools.villagers.walk.camera));
    for(const [x,z,name] of [[151,246,'plaza'],[199,241,'quay'],[277,123,'palace'],[135,191,'tree-village']]){
      await ev(async(x,z)=>{const walk=window.cottage.tools.villagers.walk;walk.exit();const {groveDistrict}=await import('./grove.js');walk.tour(x,z,'星月林庭',groveDistrict);},x,z);
      await shot(name);
    }
  }else assert(info.links.some(l=>l.includes('星月')||l.includes('精灵')));
  assert(!errors.length,errors.join(' ').slice(-600));
});
