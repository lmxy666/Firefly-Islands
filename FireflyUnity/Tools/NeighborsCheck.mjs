import {once} from 'node:events';
import {mkdirSync,writeFileSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
import assert from 'node:assert/strict';
const out=new URL('../Comparison/Dialogue/',import.meta.url);
mkdirSync(out,{recursive:true});
const viewport={width:1440,height:900};
await webview(Number(process.argv[2]));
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
        url.searchParams.get('world')==='willowbrook' && url.searchParams.get('parity')==='1';
    });
    assert.ok(candidates.length<=1,'multiple game QA targets');
    return candidates[0];
  },'Unity QA page (?world=willowbrook&parity=1)',90000);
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
    
    await until(()=>evaluate(()=>window.cottage?.state.ready),'game ready',120000);
    const ev=evaluate;
    const shot=async file=>{await pause(330);writeFileSync(new URL(file+'.png',out),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'))};
    console.log('Unity ready',await ev(()=>[location.href,!!window.chrome?.webview,cottage.tools.villagers.residents.size]));
    if(process.argv.includes('--tour')){
      for(const [id,n] of Object.entries({throne:18,selene:32,yun:41,nocturne:40})){
        await call('Page.navigate',{url:'https://islands.firefly.local/firefly/index.html?world='+id+'&parity=1'});
        await pause(1000);
        await until(()=>ev(id=>new URLSearchParams(location.search).get('world')===id&&window.cottage?.state.ready,id).catch(()=>false),'arrive '+id,100000);
        if(id==='nocturne')await ev(()=>{if(!cottage.state.dusk)document.querySelector('#moon-change')?.click();});
        await ev(()=>window.dispatchEvent(new Event('resident-story')));
        await press(ev,call,'[data-tab=people]');
        const count=await ev(()=>document.querySelectorAll('.people-grid button').length);
        console.log(id,count,await ev(()=>document.querySelector('.town-card')?.innerText));
        assert.equal(count,n);
        await press(ev,call,'#resident-lore [data-do=close]');
        const line=await until(()=>ev(()=>{const b=document.querySelector('#village-chat');return b&&!b.hidden&&b.innerText;}),'encounter '+id,95000);
        console.log('overheard',id,line);
        await shot('street-'+id);
      }
      assert.deepEqual(errors,[]);return;
    }
    await until(()=>ev(()=>!document.querySelector('#village-chat').hidden),'real street chat',85000);
    console.log('overhead',await ev(()=>document.querySelector('#village-chat').textContent));
    if(process.argv.includes('--bubbles')){
      const measure=()=>ev(()=>{
        const b=document.querySelector('#village-chat'),r=b.getBoundingClientRect();
        return [b.innerText, r.width,r.height,getComputedStyle(b,'::after').left];
      });
      const far=await measure();console.log('far',far);
      assert.ok(far[1]>0&&far[1]<=156&&far[2]<45&&far[3]!=='auto');
      await shot('bubble-map');
      await until(()=>ev(()=>{
        const b=document.querySelector('#village-chat'),v=cottage.tools.villagers;
        if(b.hidden||!b.scene)return false;
        const {a,b:q}=b.scene,m=v.navigation();
        const dx=a.x-q.x,dz=a.z-q.z,d=Math.hypot(dx,dz);
        for(const side of [-1,1]){
          const x=(a.x+q.x)/2+side*dz*16/d,z=(a.z+q.z)/2-side*dx*16/d;
          if(m.open(x,z)&&Math.abs(m.height(x,z)-a.y)<2&&v.walk.tour(x,z,'访客',()=>'',Math.atan2(-side*dz,side*dx),0))return true;
        }
        return false;
      }),'walk near speakers',60000);
      await until(()=>ev(()=>!document.querySelector('#village-chat').hidden&&!!cottage.tools.villagers.walk.camera),'close chat');
      await pause(300);
      const near=await measure();console.log('near',near);
      assert.ok(near[1]>0&&near[1]<=186&&near[2]<65);
      await shot('bubble-walk');
      assert.deepEqual(errors,[]);return;
    }
    await shot('street');
    await press(ev,call,'#villager');await pause(300);await press(ev,call,'#story-book');
    assert.ok(await ev(()=>document.querySelector('#resident-lore textarea').value.includes('第十三')));
    await press(ev,call,'[data-tab=people]');
    assert.equal(await ev(()=>document.querySelectorAll('.people-grid button').length),24);
    await shot('people');
    await press(ev,call,'.bond-row button');
    console.log('relation',await ev(()=>document.querySelector('.town-card').innerText));
    assert.ok(await ev(()=>document.querySelector('.town-card').textContent.includes('哥哥')));
    await press(ev,call,'[data-tab=log]');
    await until(()=>ev(()=>!!document.querySelector('.more-chat')),'logged scene',55000);
    await press(ev,call,'.more-chat');
    await until(()=>ev(()=>document.querySelectorAll('.town-scene .town-line').length>=2&&[...document.querySelectorAll('.town-scene')].some(a=>a.querySelectorAll('.town-line').length===4)),'NPC replies',150000);
    console.log('continuation',await ev(()=>[...document.querySelectorAll('.town-scene')].find(a=>a.querySelectorAll('.town-line').length===4)?.innerText));
    assert.equal(await ev(()=>{const el=[...document.querySelectorAll('.town-scene')].find(a=>a.querySelectorAll('.town-line').length===4);return new Set([...el.querySelectorAll('.town-line span')].map(s=>s.textContent)).size;}),4);
    await shot('neighbors');
    await press(ev,call,'#resident-lore [data-do=close]');
    await ev(()=>{
      const v=cottage.tools.villagers,m=v.navigation();
      for(const p of v.residents){
        if(p.id!==750479&&p.id!==750480||p.hidden||p.trip||p.flight||p.controlled)continue;
        for(let i=0;i<16;i++){
          const angle=i*Math.PI/8,point={x:p.x-8*Math.sin(angle),z:p.z-8*Math.cos(angle)};
          if(!m.open(point.x,point.z)||!m.canSpeak(point,p)||Math.abs(m.height(point.x,point.z)-p.y)>2)continue;
          v.interrupt(p);p.action='idle';p.remaining=p.cooldown=p.visitIn=1000;
          if(v.walk.tour(point.x,point.z,'访客',()=>'',angle,0))return;
        }
      }
      throw Error('no nearby guard');
    });
    await until(()=>ev(()=>!document.querySelector('#talk-near').hidden),'guard');
    await press(ev,call,'#talk-near');
    const name=await ev(()=>document.querySelector('#resident-talk strong').textContent);
    const other=name==='栎安'?'栗禾':'栎安';
    await ev(other=>{const f=document.querySelector('#resident-talk input');f.value=other+'是你的什么人？平常做什么？';f.form.requestSubmit();},other);
    await until(()=>ev(()=>!document.querySelector('#resident-talk input').disabled),'guard response',135000);
    const response=await ev(()=>document.querySelector('#resident-talk .thread').lastChild.textContent);
    console.log(name,other,response);
    await shot('family');
    assert.ok(response.includes(name==='栎安'?'妹':'哥'));
    assert.deepEqual(errors,[]);
  } finally { ws.close(); }
}
