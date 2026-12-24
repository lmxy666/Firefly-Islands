import {islandSave} from './island-save.js';

// Three recreates its GL resources. Keep the live island, camera and undo stack
// while the driver is unavailable. Never reload over a protected revision.
export function installGraphicsRecovery(game,host=window,readSave=()=>islandSave){
  const {renderer,state,pipeline}=game,canvas=renderer.domElement;
  let overlay,notice,retry,timer,serial=0;
  const sync=()=>{
    const save=readSave();
    if(save?.dirty)save.flush();
    return !!save&&!save.dirty&&!save.issue&&!save.switching;
  };
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    if(state.graphicsLost)return;
    state.graphicsLost=true;
    ++serial;
    host.clearTimeout(timer);
    if(!overlay){
      const doc=host.document;
      overlay=doc.createElement('aside');
      overlay.id='island-recovery';
      overlay.setAttribute('role','status');
      notice=doc.createElement('span');
      retry=doc.createElement('button');
      retry.textContent='重新载入';
      retry.onclick=()=>{
        if(sync())host.location.reload();
        else notice.textContent='请先处理存档提示，或导出本页备份';
      };
      overlay.append(notice,retry);
      doc.body.append(overlay);
      if(doc.pointerLockElement)doc.exitPointerLock?.();
    }
    notice.textContent='图形设备暂时中断，正在恢复画面…';
    retry.hidden=true;
    timer=host.setTimeout(()=>{
      notice.textContent='仍在等待图形设备，可以继续等待或重新载入';
      retry.hidden=false;
    },8000);
    sync();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    if(!state.graphicsLost)return;
    state.graphicsLost=false;
    pipeline.resetView();
    notice.textContent='正在重新绘制小岛…';
    const before=state.last,stamp=serial;
    const painted=()=>{
      if(serial!==stamp)return;
      if(before===state.last||renderer.getContext().isContextLost()){
        host.requestAnimationFrame(painted);
        return;
      }
      host.clearTimeout(timer);
      overlay.remove();
      overlay=notice=retry=null;
    };
    host.requestAnimationFrame(painted);
  });
}
