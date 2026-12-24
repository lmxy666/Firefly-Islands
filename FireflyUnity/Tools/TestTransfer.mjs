// Run with Node 22+ and playwright-core on Windows. Only temporary browser contexts are used.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const browser=await chromium.launch({channel:'chrome',headless:true});
import {existsSync} from 'node:fs';
const original=new URL('../../FireflyLocal/firefly/',import.meta.url);
const source=existsSync(new URL('index.html',original)) ? original : new URL('../OriginalSource/firefly/',import.meta.url);
const html=await readFile(new URL('./Transfer/index.html',import.meta.url),'utf8');
const garden='cottage-island-garden',sky='firefly-local-sky-v1';
const history=JSON.stringify({v:1,entries:[{tool:'tree',seed:411,stamps:[[3,4,5]],way:[0,-1,0],pick:{tool:'tree',size:{tree:15}}},'undo','redo'],order:null});
const data={[garden]:history,[sky]:JSON.stringify({minutes:611,weather:'cloud'}),
 'firefly-local-runoff-depth':JSON.stringify({key:'1,1,2,2,4,4,1',drained:0,water:[1,.4]}),
 'cottage-island-settings':JSON.stringify({quality:'auto',cap:60}),
 'cottage-picture-v1':JSON.stringify({mode:'high',options:{motion:true}}),
 'firefly-local-pond-reflections':'on','firefly-local-island-lighting':'off',
 'cottage-island-cow':JSON.stringify({free:true,spot:[11,65]}),'cottage-island-grazed':'12345:02210000',
 'cottage-island-sips':JSON.stringify({v:2,list:[[1,2,3]]})};
try{
  const page=await browser.newPage({viewport:{width:850,height:920}});
  const route='https://island.test/firefly/transfer/index.html';
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*',r=>r.request().url()===route?r.fulfill({contentType:'text/html',body:html}):r.abort());
  await page.goto(route);
  await page.evaluate(()=>{window.reads=[];const get=Storage.prototype.getItem;
    Storage.prototype.getItem=function(k){reads.push(k);return get.call(this,k);};
  });
  for(const query of ['world=willow','world=willow&edition=classic','world=willowbrook','world=grove','world=selene','world=yun&edition=court','world=yun','world=nocturne','world=workshop','world=ember','world=throne','world=throne&edition=classic','world=throne&edition=ranges']){
    globalThis.location={search:'?'+query};
    const {spawnSync}=await import('node:child_process');
    const code='globalThis.location='+JSON.stringify(globalThis.location)+';const m=await import('+JSON.stringify(new URL('willow.js',source).href)+');const w=await import('+JSON.stringify(new URL('workshop.js',source).href)+');console.log(JSON.stringify({key:w.workshop?"cottage-island-workshop-v1":m.willowKey,entries:w.workshop?w.workshopPlan():m.village()}))';
    const result=spawnSync(process.execPath,['--input-type=module','-e',code],{encoding:'utf8',maxBuffer:8e6,windowsHide:true});
    assert.equal(result.status,0,result.stderr);
    const {key,entries}=JSON.parse(result.stdout);
    const bad=await page.evaluate(entries=>entries.find(x=>!entry(x)||!safeTree(x)),entries);
    assert.equal(bad,undefined,query+' '+JSON.stringify(bad)?.slice(0,300));
    data[key]=JSON.stringify({v:1,entries,order:null});
    console.log('Validated',key,entries.length);
  }
  await page.evaluate(data=>Object.assign(localStorage,data,{unrelated:'private'}),data);
  await page.check('#items input[value="我的岛屿"]');
  const save=async()=>{
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('#commit')]);
    return JSON.parse(await readFile(await download.path(),'utf8'));
  };
  const one=await save();
  assert.deepEqual(Object.keys(one.values).sort(),[garden,sky,'firefly-local-runoff-depth'].sort());
  assert.deepEqual(await page.evaluate(()=>reads.sort()),Object.keys(one.values).sort());
  await page.check('#all');
  const full=await save();
  assert.deepEqual(full.values,data);
  console.log('Export roundtrip',Object.keys(full.values).length,'items');
  const upload=async(data,name='Firefly-test.json')=>{
    await page.setInputFiles('#file',{name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await page.waitForFunction(()=>document.querySelector('#result').textContent.length>0);
  };
  const status=()=>page.textContent('#result');
  const storage=()=>page.evaluate(()=>({...localStorage}));
  const old=JSON.stringify({v:1,entries:[]});
  await page.evaluate(([key,old])=>{localStorage.clear();localStorage.setItem(key,old)},[garden,old]);
  await page.click('#in');
  await upload(full);
  assert.equal(await page.isChecked('#items input[value="'+garden+'"]'),false);
  await page.click('#commit');
  await page.waitForFunction(()=>document.querySelector('#result').textContent.includes('已导入'));
  assert.deepEqual(await storage(),{...data,[garden]:old});
  await upload(one);
  await page.check('#all');
  page.once('dialog',d=>d.dismiss());
  await page.click('#commit');
  assert.equal((await storage())[garden],old);
  page.on('dialog',d=>d.accept());
  const rollback=await save();
  assert.deepEqual(rollback.values,{[garden]:old});
  assert.deepEqual(await storage(),data);
  console.log('Conflict skip, cancel, backup before replace');
  await upload(full);
  assert.match(await status(),/相同/);
  await upload({...one,values:{...one.values,unrelated:'modified'}});
  assert.match(await status(),/未知/);
  for(const bad of [{v:1,entries:[{tool:'bad'}]}, {v:2,entries:[]},{v:1,entries:[],order:{constructor:{}}}]){
    await upload({...one,values:{...one.values,[garden]:JSON.stringify(bad)}});
    assert.match(await status(),/不兼容/);
  }
  assert.deepEqual(await storage(),data);
  await page.evaluate(()=>localStorage.clear());
  await upload(JSON.parse(history),garden+'-1700012345678.json');
  await page.click('#commit');
  await page.waitForFunction(()=>document.querySelector('#result').textContent.includes('已导入'));
  assert.deepEqual(await storage(),{[garden]:history});
  await upload(one);
  await page.evaluate(k=>localStorage.setItem(k,'changed'),sky);
  await page.click('#commit');
  await page.waitForFunction(()=>document.querySelector('#result').textContent.includes('已变化'));
  assert.deepEqual(await storage(),{[garden]:history,[sky]:'changed'});
  await page.evaluate(()=>{localStorage.clear();const set=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(...args){if(++n===2)throw Error('quota');return set.apply(this,args)};});
  await upload(one);
  await page.click('#commit');
  await page.waitForFunction(()=>document.querySelector('#result').textContent.includes('撤回'));
  assert.deepEqual(await storage(),{});
  assert.deepEqual(errors,[]);
  console.log('Validation, stale preview, legacy restore, quota rollback passed');
}finally{await browser.close();}

