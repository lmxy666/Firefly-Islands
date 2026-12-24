// A demo keeps exactly one local recovery point. Store only the active
// revision and its flowing water. Never embed a previous backup recursively.
const validate=raw=>{
  const doc=JSON.parse(raw);
  if(doc?.v!==1||!Array.isArray(doc.entries))throw Error('无法读取上一次的建造记录。');
};
export function swapLayout(store,key,base,returning=false){
  const slot=key+'-previous-layout',river=key+'-runoff-depth';
  const previous=store.getItem(slot),water=store.getItem(river);
  if(base!==store.getItem(key))throw Error('另一窗口刚更新过这座岛。请重新加载。');
  if(!returning&&base===null)return;
  const target=returning?JSON.parse(previous):{world:null,water:null};
  if(returning){
    if(!target||target.key!==key||typeof target.world!=='string')throw Error('没有可用的还原点。');
    validate(target.world);
    if(target.water!==null){
      const info=JSON.parse(target.water);
      if(typeof info?.key!=='string'||!Array.isArray(info.water))throw Error('无法读取上一次的水流记录。');
    }
  }
  if(base!==null)validate(base);
  const backup=base===null?null:JSON.stringify({key,world:base,water});
  const put=(id,value)=>value===null?store.removeItem(id):store.setItem(id,value);
  const changes=[[slot,previous,backup],[river,water,target.water],[key,base,target.world]];
  // Preserve an intact world until a recovery point is on disk. If a write
  // exceeds the origin's quota, restore the previous bytes in reverse order.
  let i=0;
  try{
    for(;i<changes.length;i++){
      const [id,old,next]=changes[i];
      if(old!==next)put(id,next);
    }
  }catch(err){
    while(i>0){const [id,old]=changes[--i];put(id,old);}
    throw err;
  }
}

export function demoSettings(box,reset,hide,getSave){
  const ask=box.querySelector('.ask'),yes=box.querySelector('.warn'),cancel=box.querySelector('.soft');
  const undo=reset.cloneNode(true);
  reset.classList.add('layout-fresh');undo.classList.add('layout-restore');
  reset.textContent='恢复演示布局';undo.textContent='切回上次建造';
  reset.after(undo);
  let back=false;
  const available=()=>getSave()?.hasLayout;
  const close=()=>{hide();undo.hidden=!available()};
  const open=restore=>{
    back=restore;reset.hidden=undo.hidden=true;box.hidden=false;
    yes.textContent=restore?'切回进度':'恢复布局';
    ask.textContent=restore?(getSave()?.hasEdits?'切回上次建造？当前修改会留在还原点。':'恢复上次建造和水流进度？'):
      !getSave()?.hasEdits?'重新载入这座岛的初始布局？':available()?'本岛的建造将替换上一个还原点，再载入初始布局。':'保留当前建造作为还原点，重新载入这座岛的初始布局？';
    box.scrollIntoView({block:'nearest'});
    cancel.focus({preventScroll:true});
  };
  cancel.onclick=close;undo.onclick=()=>open(true);reset.onclick=()=>open(false);
  yes.onclick=async()=>{
    const save=getSave();
    if(!save||!window.cottage?.state.ready||yes.disabled)return;
    yes.disabled=cancel.disabled=true;
    try{
      const ok=await save.layout(back);
      if(!ok){ask.textContent='存档未就绪。请先处理上方的存档提示。';return;}
      location.reload();
    }catch(err){
      ask.textContent=err.name==='QuotaExceededError'?'存储空间不足，当前进度已保留。请先导出备份。':'无法切换布局，请重新加载后再试。';
    }finally{yes.disabled=cancel.disabled=false;}
  };
  // Closing the settings panel with Escape also closes the confirmation.
  const sync=()=>{undo.hidden=!box.hidden||!available()};
  new MutationObserver(sync).observe(box,{attributes:true,attributeFilter:['hidden']});
  sync();
}
