const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('playwright');
const dir=path.resolve('smoke','新玩家 测试','Firefly');
const exe=path.join(dir,'Firefly.exe');
const proc=require('child_process').spawn(exe,['--test-server'],{cwd:dir,windowsHide:true,stdio:['pipe','pipe','pipe']});
proc.on('error',e=>console.error(e));proc.on('exit',(code)=>console.log('exit',code));
const host='http://127.0.0.1:18752';
const get=(url,headers={})=>new Promise((resolve,reject)=>{
  http.get(host+url,{headers},res=>{const data=[];res.on('data',c=>data.push(c));res.on('end',()=>resolve([res.statusCode,Buffer.concat(data)]))}).on('error',reject)
});
(async()=>{
 let browser;
 try{
 for(let i=0;i<50;i++){
  if(proc.exitCode!==null)throw Error('launcher failed '+proc.exitCode);
  try{if((await get('/firefly/'))[0]===200)break}catch{}
  await new Promise(r=>setTimeout(r,100));
 }
 for(const line of fs.readFileSync('files.rsp','ascii').trim().split(/\r?\n/)){
  const [,p,url]=line.match(/"([^"]+)",(.*)/);
  const [status,buf]=await get(url+'?v=smoke');assert.equal(status,200,url);assert(buf.equals(fs.readFileSync(p)),url)
 }
 assert.equal((await get('/firefly/../serve.py'))[0],404);
 assert.equal((await get('/firefly/',{Host:'other.invalid'}))[0],403);
 console.log('All game files match, host and path checks passed');
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--force-high-performance-gpu']});
 const page=await browser.newPage({viewport:{width:1152,height:768}});
 const errors=[];
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.origin===host||['blob:','data:'].includes(url.protocol))return route.continue();
  errors.push(url.origin);return route.abort();
 });
 for(const world of ['','throne','ember','willow','willowbrook','workshop']){
  await page.goto(host+'/firefly/'+(world?'?world='+world:''));
  await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:60000});
  await page.waitForTimeout(550);
  const info=await page.evaluate(()=>[document.title,document.querySelectorAll('#dock .pebble').length,window.cottage.tools.houses.records.length]);
  console.log(world||'home',info,errors.slice(0,3));assert(info[1]>10);
  if(world==='throne')assert(info[2]>0);
  if(['','ember','throne'].includes(world))await page.screenshot({path:'smoke/'+(world||'home')+'.jpg',timeout:30000});
 }
 assert.deepEqual(errors,[]);
 }finally{if(browser)await browser.close();proc.stdin.end('done\n');}
})().catch(e=>{console.error(e);process.exitCode=1})
