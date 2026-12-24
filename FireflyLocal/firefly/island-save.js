import {swapLayout} from './island-layout.js';

// The history and any unfinished order form one revision. All tabs compare
// against the exact revision they loaded, including pre-revision v1 saves.
export let islandSave;
export function openIsland(key,initial,host=window){
  let base=null,entries=[],order=null,dirty=false,timer=0,pending=false,invalid=false;
  let banner,reason='',snapshot=null,switching=false;
  const storage=()=>host.localStorage;
  try{
    base=storage().getItem(key);
    if(base===null)entries=initial();
    else{
      const doc=JSON.parse(base);
      if(doc?.v!==1||!Array.isArray(doc.entries))throw Error('Invalid island');
      entries=doc.entries;
      order=doc.order??null;
    }
  }catch{invalid=true;entries=initial();}
  function encode(){
    return JSON.stringify({v:1,entries,order:snapshot?snapshot():order});
  }
  function warn(code){
    reason=code;
    if(!host.document)return;
    if(!banner){
      banner=host.document.createElement('aside');
      banner.id='island-save-warning';banner.setAttribute('role','alert');
      banner.innerHTML='<span></span><button>重试保存</button><button>导出本页备份</button><button>重新加载</button>';
      const [retry,backup,reload]=banner.querySelectorAll('button');
      retry.onclick=()=>{if(dirty)queue();else check();};
      backup.onclick=()=>{
        const url=URL.createObjectURL(new Blob([encode()],{type:'application/json'}));
        const a=host.document.createElement('a');a.href=url;
        a.download=key+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
      };
      reload.onclick=()=>{
        if(!dirty||host.confirm('重新加载会丢弃本页未保存的修改。已导出需要的备份吗？')){
          dirty=false;host.location.reload();
        }
      };
      host.document.body.append(banner);
    }
    banner.firstChild.textContent=code==='conflict'?(dirty?'其他页面已保存新版。本页改动未写入，请先导出备份。':'其他页面已更新小岛。请重新加载后再编辑。'):
      code==='invalid'?'旧存档无法读取，已保护原文件。当前更改无法保存。':'保存失败。请检查浏览器存储空间，重试或导出备份。';
    banner.querySelector('button').hidden=code!=='write';
  }
  function ok(){reason='';banner?.remove();banner=null;}
  function check(){
    if(invalid){warn('invalid');return false;}
    if(storage().getItem(key)!==base){warn('conflict');return false;}
    if(!dirty)ok();
    return true;
  }
  function flush(){
    clearTimeout(timer);
    if(!dirty||switching)return;
    try{
      if(!check())return;
      const next=entries.length?encode():null;
      if(next!==base){
        if(next===null)storage().removeItem(key);
        else storage().setItem(key,next);
      }
      base=next;dirty=false;ok();
    }catch{warn('write');}
  }
  function queue(){
    if(pending||!dirty)return;
    // Serialize compare-and-write even for near-simultaneous edits.
    const locks=host.navigator?.locks;
    if(!locks)return flush();
    pending=true;
    locks.request(key,flush).catch(()=>warn('write')).finally(()=>{pending=false;});
  }
  function mark(){
    dirty=true;
    clearTimeout(timer);
    timer=setTimeout(queue,250);
  }
  function leave(){
    if(switching)return;
    if(snapshot?.()&&!reason)dirty=true;
    flush();
  }
  function remote(){
    try{check();}catch{warn('write');}
  }
  host.addEventListener('storage',e=>{if(!e.key||e.key===key)remote();});
  host.addEventListener('pageshow',remote);
  host.addEventListener('pagehide',leave);
  host.addEventListener('beforeunload',e=>{
    leave();
    if(dirty){e.preventDefault();e.returnValue=true;}
  });
  host.document?.addEventListener('visibilitychange',()=>{if(host.document.hidden)leave();});
  if(invalid)warn('invalid');
  return islandSave={
    key,
    get switching(){return switching;},
    get hasEdits(){return base!==null||dirty;},
    get hasLayout(){try{return storage().getItem(key+'-previous-layout')!==null;}catch{return false;}},
    async layout(returning){
      const apply=()=>{
        if(switching)return false;
        flush();
        if(dirty||!check())return false;
        host.dispatchEvent(new Event('cottage-water-save'));
        swapLayout(storage(),key,base,returning);
        // No outgoing pagehide handler may overwrite the newly selected island.
        switching=true;
        return true;
      };
      return host.navigator?.locks?host.navigator.locks.request(key,apply):apply();
    },
    entries:()=>entries,add(entry){entries.push(entry);mark();},
    clear(){entries=[];order=null;dirty=true;flush();},
    shelve(){
      try{storage().setItem(key+'-failed',encode());}
      catch{invalid=true;warn('invalid');}
    },
    get order(){return order;},
    bindOrder(read){snapshot=read;},
    get issue(){return reason;},
    get dirty(){return dirty;},
    mark,flush
  };
}
