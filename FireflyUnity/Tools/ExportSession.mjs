import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve,extname,basename,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:http';
import {createReadStream,mkdtempSync,existsSync,statSync,realpathSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {setTimeout as pause} from 'node:timers/promises';

// Ephemeral localhost port and isolated Chrome profile keep player saves,
// graphics settings, time and history untouched during the conversion.
export async function visitIslands({width,height,measure=false},visit){
  const original=fileURLToPath(new URL('../../FireflyLocal/firefly/',import.meta.url));
  const root=existsSync(join(original,'index.html')) ? original : fileURLToPath(new URL('../OriginalSource/firefly/',import.meta.url));
  const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml'};
  const host=createServer((req,res)=>{
    try {
      const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
      const file=resolve(root,path==='/firefly/'?'index.html':path.slice(9));
      if(!path.startsWith('/firefly/')||!file.startsWith(root)||!existsSync(file)||!statSync(file).isFile()){
        res.writeHead(404);res.end();return;
      }
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});
      createReadStream(file).pipe(res);
    }catch{res.writeHead(400);res.end();}
  });
  await new Promise(r=>host.listen(0,'127.0.0.1',r));
  const temp=realpathSync(tmpdir()),profile=mkdtempSync(join(temp,'island-export-'));
  const proc=spawn(process.env.CHROME_PATH||join(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe'),[
   '--headless=new','--disable-background-networking','--disable-extensions','--no-first-run',
   ...(measure?['--disable-frame-rate-limit','--disable-gpu-vsync','--force_high_performance_gpu']:[]),
   '--remote-debugging-pipe','--user-data-dir='+profile
  ],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
  const closed=new Promise(r=>proc.once('close',r));
  const errors=[];
  let serial=0,session,buffer='';
  const pending=new Map();
  const fail=()=>{for(const send of pending.values())send({error:{message:'Browser exited unexpectedly'}});pending.clear()};
  proc.on('error',fail);proc.on('exit',fail);
  function call(method,params={},root=false){
    return new Promise((resolve,reject)=>{
      const id=++serial;pending.set(id,r=>r.error?reject(new Error(r.error.message)):resolve(r.result));
      proc.stdio[3].write(JSON.stringify({id,method,params,...(!root&&session?{sessionId:session}:{})})+'\0');
    });
  }
  proc.stdio[4].setEncoding('utf8').on('data',part=>{
    buffer+=part;let end;
    while((end=buffer.indexOf('\0'))>=0){
      const packet=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);
      if(packet.id){pending.get(packet.id)?.(packet);pending.delete(packet.id);}
      if(packet.method==='Runtime.exceptionThrown'){const msg=packet.params.exceptionDetails.exception?.description||packet.params.exceptionDetails.text;errors.push(msg);console.error(msg)}
        if(packet.method==='Runtime.consoleAPICalled'&&packet.params.type==='error'){const msg=packet.params.args.map(x=>x.value||x.description).join(' ');errors.push(msg);console.error(msg.slice(-2000))}
        if(packet.method==='Network.responseReceived'&&packet.params.response.status>=400)console.error('Missing',packet.params.response.url);
    }
  });
  async function evaluate(fn,...args){
    const expression='('+fn.toString()+')(...'+JSON.stringify(args)+')';
    const answer=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(answer.exceptionDetails)throw new Error(answer.exceptionDetails.exception?.description || answer.exceptionDetails.text);
    return answer.result.value;
  }
  const timeout=setTimeout(()=>{proc.kill();host.close();process.exit(1)},300000);
  try{
    const {targetId}=await call('Target.createTarget',{url:'about:blank'},true);
    session=(await call('Target.attachToTarget',{targetId,flatten:true},true)).sessionId;
    await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    for(const world of process.argv.length>2?process.argv.slice(2):['willowbrook','throne']){
      if(!['willow','throne','grove','selene','ember','willowbrook','yun','nocturne','local'].includes(world))throw Error('Not a demo island');
      await call('Page.navigate',{url:'http://127.0.0.1:'+host.address().port+'/firefly/'+(world==='local'?'':'?world='+world)});
      await pause(400);
      for(let i=0;!(await evaluate(world=>window.cottage?.state.ready&&(new URLSearchParams(location.search).get("world")||"local")===world,world));i++){
        if(i>360||errors.length)throw Error('Island load failed: '+errors.join(' ').slice(-800));
        await pause(250);
      }
      await visit(world,evaluate,call,errors);
    }
  }finally{
    clearTimeout(timeout);host.close();if(proc.exitCode===null)await call('Browser.close',{},true).catch(()=>proc.kill());
    await closed;
    // The one empty profile created above is the only disposable directory.
    if(existsSync(profile)&&realpathSync(profile)===profile&&dirname(profile)===temp&&/^island-export-[a-zA-Z0-9]{6}$/.test(basename(profile))){
      await rm(profile,{recursive:true,maxRetries:5,retryDelay:300}).catch(err=>console.warn('回收测试目录失败',err.code));
    }
  }
}
