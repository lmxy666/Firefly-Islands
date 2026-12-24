// Request IDs never follow a player to another NPC or island.
export function askResident(kind,messages,signal){
  const id=crypto.randomUUID(),payload=JSON.stringify({kind,messages,id});
  const native=window.chrome?.webview;
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{cancel();fail('本地模型响应超时，原文已保留。');},130000);
    const abort=()=>{cancel();finish();reject(new DOMException('已取消','AbortError'));};
    const cancel=()=>{if(native)native.postMessage(JSON.stringify({id,kind:'cancel'}));};
    function finish(){
      clearTimeout(timeout);signal.removeEventListener('abort',abort);
      native?.removeEventListener('message',receive);
    }
    function fail(msg){finish();reject(Error(msg));}
    function receive({data}){
      if(data?.id!==id)return;
      if(!data.text||data.error)return fail(data.error||'模型没有生成文字，请重试。');
      finish();resolve(data.text.trim());
    }
    if(signal.aborted)return abort();
    signal.addEventListener('abort',abort,{once:true});
    if(native){
      native.addEventListener('message',receive);native.postMessage(payload);
    }else{
      fetch('/resident-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,signal})
        .then(r=>r.json()).then(data=>{
          if(data?.id!==id)throw Error('无效回应');
          receive({data});
        }).catch(()=>fail('请从新版游戏启动器打开小岛，再试一次。'));
    }
  });
}
