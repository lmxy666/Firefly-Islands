// node Tools/ParityTest.mjs --reference | <QA-CDP-port> [--webview-only]
// Use only with the separate Unity QA profile. Normal game URLs are refused.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {inflateSync} from 'node:zlib';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
import {visitIslands} from './ExportSession.mjs';

const out = new URL('../Comparison/Parity/', import.meta.url);
const viewport = {width:1600, height:900};
const worlds = ['willow', 'throne'];
const path = name => new URL(name, out);
const views = {scene:'全景',square:'方楼',round:'圆塔',edit:'调形',finish:'外观',inside:'内饰',parts:'装饰'};
const save = (name, data) => writeFileSync(path(name+'.json'), JSON.stringify(data,null,2));
const load = name => JSON.parse(readFileSync(path(name+'.json'),'utf8'));
const args = process.argv.splice(2); // ExportSession reads its own world filter from argv.
const port = Number(args[0]);
const baselineOnly = args[0] === '--reference', compareOnly=args[0]==='--compare';
assert.ok(baselineOnly || compareOnly || (Number.isInteger(port) && port>0 && port<=65535),
  'Usage: node Tools/ParityTest.mjs --reference | --compare | <QA-CDP-port> [--webview-only]');
mkdirSync(out,{recursive:true});
if (!compareOnly && !args.includes('--webview-only')) {
  await visitIslands(viewport, (world,evaluate,call) => inspect('chrome',world,evaluate,call));
}
if (!baselineOnly) {
  if(!compareOnly) await webview(port);
  compare();
}

async function until(fn, description, ms=15000) {
  const end = Date.now()+ms;
  do {
    const value = await fn();
    if (value) return value;
    await pause(180);
  } while (Date.now()<end);
  throw Error('Timeout waiting for '+description);
}

// Hit test the actual DOM position, then send pointer input via Chromium. No direct
// game commands are used to select a tool, change a mode, or switch islands.
async function press(evaluate,call,selector,label) {
  const {x,y} = await until(()=>evaluate((selector,label)=>{
    const items = [...document.querySelectorAll(selector)];
    const b = items.find(el=>(!label || el.textContent.trim()===label) && el.getClientRects().length);
    if (!b) return;
    const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    if (b.contains(document.elementFromPoint(x,y))) return {x,y};
  },selector,label),label || selector);
  const event = (type,options={})=>call('Input.dispatchMouseEvent',{type,x,y,...options});
  await event('mouseMoved');
  await event('mousePressed',{button:'left',buttons:1,clickCount:1});
  await event('mouseReleased',{button:'left',buttons:0,clickCount:1});
  if (label) await until(()=>evaluate(label=>[...document.querySelectorAll('#dock .slip.open button[aria-pressed="true"]')]
    .some(b=>b.textContent.trim()===label),label),'selection '+label);
}

function scene() {
  const c=window.cottage, gl=c.renderer.getContext();
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const dock=[...document.querySelectorAll('#dock .pebble')].filter(b=>b.getClientRects().length);
  return {
    gpu:gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL || gl.RENDERER),
    display:[innerWidth, innerHeight], buffer:[gl.drawingBufferWidth, gl.drawingBufferHeight],
    userAgent:navigator.userAgent, title:document.title,
    dock:dock.map(b=>[b.id,b.ariaLabel,b.getAttribute('aria-keyshortcuts')]),
    links:[...document.querySelectorAll('#world-link a')].map(b=>[b.getAttribute('href'),b.textContent]),
    climate:!document.querySelector('#climate').hidden,
    minute:c.climate.minute, season:c.climate.season.name,
    buildings:c.tools.houses.records.length, residents:c.tools.villagers.residents.size,
    camera:[...c.camera.position.toArray(),...c.controls.target.toArray(),c.camera.zoom].map(x=>+x.toFixed(4)),
    dwarf:document.documentElement.classList.contains('dwarf'),
    webgl:!gl.isContextLost()
  };
}

async function inspect(engine,world,evaluate,call) {
  const prefix=engine+'-'+world;
  console.log(prefix,'ready');
  await evaluate(async()=>{
    await document.fonts.ready;
    const play=document.querySelector('#climate-play');
    if(play.textContent==='暂停') play.click();
    const hour=document.querySelector('#climate-hour');
    hour.value='614';
    hour.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await pause(1550);
  const report=await evaluate(scene);
  assert.equal(report.dwarf,world==='throne');
  assert.equal(report.webgl,true);
  assert.equal(report.climate,true);
  assert.ok(report.buildings>0&&report.residents>0,'missing houses or villagers');
  assert.deepEqual(report.display,[viewport.width,viewport.height]);
  assert.deepEqual(report.dock.map(t=>t[0]),
    'grass flowers bush tree stone road water erase campfire fence bridge airport shed window soilblock villager undo wind home'.split(' '));
  console.log(prefix, report.gpu, report.buildings, 'houses',report.residents,'villagers');
  report.modes={};
  const capture=async name=>{
    await pause(320);
    const shot=await call('Page.captureScreenshot',{format:'png',fromSurface:true});
    writeFileSync(path(prefix+'-'+name+'.png'),Buffer.from(shot.data,'base64'));
  };
  await capture('scene');
  await press(evaluate,call,'#shed');
  await pause(380);
  for(const [mode,label] of Object.entries({
    build:'建造', round:'圆塔', square:'方楼', edit:'调形', finish:'外观', inside:'内饰', parts:'装饰'
  })) {
    await press(evaluate,call,'#dock .slip.open button',label);
    await pause(150);
    const menu=await evaluate(()=>{
      const panel=document.querySelector('#dock .slip.open');
      const choices=[...panel.querySelectorAll('button')].filter(b=>b.getClientRects().length);
      return {buttons:choices.map(b=>b.textContent.trim()),
        selected:choices.filter(b=>b.ariaPressed==='true').map(b=>b.textContent.trim()),
        tip:panel.querySelector('.tip')?.innerText};
    });
    if(mode==='build') assert.ok(['方楼','圆塔'].every(b=>menu.buttons.includes(b)));
    if(mode==='parts') assert.ok(menu.buttons.includes(report.dwarf?'徽饰':'外墙'));
    report.modes[mode]=menu;
    if(mode!=='build') await capture(mode);
  }
  assert.equal((await evaluate(scene)).buildings,report.buildings);
  save(prefix,report);
  console.log(prefix,'PASS',Object.keys(report.modes).join(', '));
}

async function webview(port) {
  const target=await until(async()=>{
    let pages;
    try {
      const response=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(2000),redirect:'error'});
      pages=await response.json();
    } catch {return;}
    const candidates=pages.filter(p=>{
      if (p.type!=='page') return false;
      const url=new URL(p.url);
      return url.origin==='https://islands.firefly.local' &&
        ['/firefly/','/firefly/index.html'].includes(url.pathname) &&
        url.searchParams.get('world')==='willow' && url.searchParams.get('parity')==='1';
    });
    assert.ok(candidates.length<=1,'multiple game QA targets');
    return candidates[0];
  },'Unity QA page (?world=willow&parity=1)',90000);
  const endpoint=new URL(target.webSocketDebuggerUrl);
  assert.ok(endpoint.protocol==='ws:' && ['127.0.0.1','localhost'].includes(endpoint.hostname) &&
    Number(endpoint.port)===port && endpoint.pathname.startsWith('/devtools/page/'));
  const ws=new WebSocket(endpoint), pending=new Map(), errors=[];
  let serial=0;
  await once(ws,'open',{signal:AbortSignal.timeout(15000)});
  ws.onmessage=({data})=>{
    const msg=JSON.parse(data);
    if(msg.method==='Runtime.exceptionThrown'){
      const d=msg.params.exceptionDetails;
      errors.push(d.exception?.description || d.text);
    }
    pending.get(msg.id)?.(msg);
  };
  ws.onclose=()=>{for(const send of pending.values()) send({error:{message:'Game exited'}});};
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++serial;
    const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Timeout in '+method));},90000);
    pending.set(id,msg=>{
      clearTimeout(timeout);
      pending.delete(id);
      if(msg.error) reject(Error(method+': '+msg.error.message));
      else resolve(msg.result);
    });
    ws.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async(fn,...args)=>{
    const expression='('+fn.toString()+')(...'+JSON.stringify(args)+')';
    const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  try {
    await call('Page.enable');
    await call('Runtime.enable');
    await call('Emulation.setDeviceMetricsOverride',{...viewport,deviceScaleFactor:1,mobile:false});
    const opened=await evaluate(()=>performance.timeOrigin);
    await call('Page.reload');
    await until(()=>evaluate(start=>start!==performance.timeOrigin,opened)
      .catch(e=>{if(!/context|navigat/i.test(e.message))throw e;}),'QA viewport reload',90000);
    for(const world of worlds) {
      if(world==='throne') await press(evaluate,call,'#world-link a[href="?world=throne"]');
      await until(()=>evaluate(w=>location.origin==='https://islands.firefly.local' &&
        new URLSearchParams(location.search).get('world')===w && window.cottage?.state.ready,world)
        .catch(e=>{if(!/context|navigat/i.test(e.message))throw e;}),world+' loaded',150000);
      await inspect('webview',world,evaluate,call);
    }
    assert.deepEqual(errors,[],'Uncaught errors: '+errors.join('\n'));
  } finally {
    if(ws.readyState===WebSocket.OPEN) {
      await call('Emulation.clearDeviceMetricsOverride').catch(()=>{});
      ws.close();
    }
  }
}

// CDP screenshots are non-interlaced 8-bit RGB/RGBA PNGs. Decode locally so
// comparison needs neither a browser connection nor an image library.
function pixels(name) {
  const file=readFileSync(path(name+'.png'));
  const w=file.readUInt32BE(16),h=file.readUInt32BE(20);
  assert.deepEqual([w,h,file[24],file[28]],[viewport.width,viewport.height,8,0]);
  assert.ok([2,6].includes(file[25]),'Unexpected screenshot encoding');
  const channels=file[25]===2?3:4, row=w*channels, chunks=[];
  for(let i=8;i<file.length;) {
    const n=file.readUInt32BE(i);
    if(file.toString('ascii',i+4,i+8)==='IDAT') chunks.push(file.subarray(i+8,i+8+n));
    i+=12+n;
  }
  const data=inflateSync(Buffer.concat(chunks),{maxOutputLength:(row+1)*h});
  const out=Buffer.alloc(row*h);
  for(let y=0,p=0;y<h;y++) {
    const filter=data[p++];
    assert.ok(filter<=4);
    for(let i=y*row, end=i+row;i<end;i++) {
      const a=i>=end-row+channels?out[i-channels]:0;
      const b=y?out[i-row]:0,c=y&&i>=end-row+channels?out[i-row-channels]:0;
      let v=0;
      if(filter===1) v=a;
      if(filter===2) v=b;
      if(filter===3) v=(a+b)>>1;
      if(filter===4) {
        const da=Math.abs(b-c),db=Math.abs(a-c),dc=Math.abs(a+b-2*c);
        v=da<=db&&da<=dc?a:db<=dc?b:c;
      }
      out[i]=data[p++]+v;
    }
  }
  return {rgb:out,channels};
}

function meanDifference(a,b) {
  let total=0;
  for(let p=0,q=0;p<a.rgb.length;p+=a.channels,q+=b.channels) {
    for(let k=0;k<3;k++) total+=Math.abs(a.rgb[p+k]-b.rgb[q+k]);
  }
  return +(total/(3*viewport.width*viewport.height)).toFixed(3);
}

function compare() {
  const fields=['title','display','webgl','climate','minute','season','buildings','residents','dwarf','dock','links','modes','camera'];
  const result={};
  let html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>柳湾与烬铁王座 · 移植对照</title>
  <style>body{margin:3vw;background:#141c25;color:#fff7df;font:16px/1.6 system-ui,'Microsoft YaHei',sans-serif}
  section{display:grid;grid-template-columns:1fr 1fr;gap:1vw}img{width:100%;display:block;border-radius:7px}
  h2{margin-top:3rem}h3{margin-bottom:.4rem}p,small{color:#bfd2d6}figure{margin:0}
  @media(max-width:780px){section{grid-template-columns:1fr}}</style>
  <h1>柳湾与烬铁王座 · 移植对照</h1>
  <p>同一时间、镜头及 1600 × 900 视口。点击图片查看原图。数值为每个 RGB 通道的平均绝对差，范围 0 至 255。流云、飞鸟、风与居民仍在运动。</p>`;
  for(const world of worlds) {
    const base=load('chrome-'+world),current=load('webview-'+world);
    const mismatch=fields.filter(k=>JSON.stringify(base[k])!==JSON.stringify(current[k]));
    const mae={};
    html+='<h2>'+(world==='willow'?'柳湾':'烬铁王座')+'</h2><p>'+current.buildings+' 栋建筑 · '+current.residents+
      ' 位居民 · '+current.dock.length+' 个底栏按钮 · '+(mismatch.length?'差异项 '+mismatch.join('、'):'场景和菜单检查通过')+'</p>';
    for(const [name,label] of Object.entries(views)) {
      const stem=world+'-'+name;
      mae[name]=meanDifference(pixels('chrome-'+stem),pixels('webview-'+stem));
      html+='<h3>'+label+' <small>平均差 '+mae[name]+'</small></h3><section>';
      for(const [engine,title] of [['chrome','原版 · Chrome'],['webview','Unity · WebView2']]){
        const file=engine+'-'+stem+'.png';
        html+='<figure><figcaption>'+title+'</figcaption><a href="'+file+'"><img loading="lazy" alt="'+label+'" src="'+file+'"></a></figure>';
      }
      html+='</section>';
    }
    result[world]={mismatch,mae};
  }
  save('comparison',result);
  writeFileSync(path('index.html'),html+'</html>');
  console.log(result);
  for(const [world,{mismatch,mae}] of Object.entries(result)) {
    assert.deepEqual(mismatch,[],world+' state mismatch: '+mismatch.join(', '));
    // Detect missing/black scenes, leaving fine visual assessment to the gallery.
    assert.ok(Math.max(...Object.values(mae))<30,world+' large visual difference, inspect Parity/index.html');
  }
}
