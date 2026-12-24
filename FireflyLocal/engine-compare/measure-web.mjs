import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
const out=new URL('./results/',import.meta.url);
mkdirSync(out,{recursive:true});
const processHandle=spawn(join(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe'),[
  '--headless=new','--disable-background-networking','--disable-extensions','--no-first-run',
  '--remote-debugging-pipe','--user-data-dir='+mkdtempSync(join(tmpdir(),'island-compare-'))
],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
let serial=0,session,buffer='';
const pending=new Map();
function call(method,params={},root=false){
  return new Promise((resolve,reject)=>{
    const id=++serial;pending.set(id,r=>r.error?reject(new Error(r.error.message)):resolve(r.result));
    processHandle.stdio[3].write(JSON.stringify({id,method,params,...(!root&&session?{sessionId:session}:{})})+'\0');
  });
}
processHandle.stdio[4].on('data',part=>{
  buffer+=part.toString();let end;
  while((end=buffer.indexOf('\0'))>=0){
    const packet=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);
    if(packet.id){pending.get(packet.id)?.(packet);pending.delete(packet.id);}
    if(packet.method==='Runtime.exceptionThrown')console.error(packet.params.exceptionDetails.exception?.description);
  }
});
async function waitValue(expression){
  for(let i=0;i<140;i++){
    const value=(await call('Runtime.evaluate',{expression,returnByValue:true})).result.value;
    if(value)return value;await pause(250);
  }
  throw new Error('Comparison page did not finish '+expression);
}
const timeout=setTimeout(()=>processHandle.kill(),110000);
try{
  const {targetId}=await call('Target.createTarget',{url:'about:blank'},true);
  session=(await call('Target.attachToTarget',{targetId,flatten:true},true)).sessionId;
  await call('Page.enable');await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:960,height:640,deviceScaleFactor:1,mobile:false});
  for(const [query,name] of [['bench','three'],['detail','three-detail']]){
    await call('Page.navigate',{url:'http://127.0.0.1:8752/engine-compare/?'+query});
    await waitValue('window.sceneReady');
    if(query==='bench'){
      const result=await waitValue('window.benchResult');
      if(result.lost||!result.triangles)throw new Error('WebGL context unavailable');
      writeFileSync(new URL('three.json',out),JSON.stringify(result));
      console.log(result.gpu,result.still.length,result.orbit.length);
    }
    const image=await call('Page.captureScreenshot',{format:'png',fromSurface:true});
    writeFileSync(new URL(name+'.png',out),Buffer.from(image.data,'base64'));
  }
}finally{clearTimeout(timeout);processHandle.kill();}
