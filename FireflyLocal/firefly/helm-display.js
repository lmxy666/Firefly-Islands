import {elf} from './elf.js';
export function helmDisplay(hud,actions){
  const ui=document.createElement('div');
  ui.innerHTML=`
    <button type="button" class="helm-board" hidden><kbd>E</kbd> <span></span></button>
    <div class="helm-hud" hidden>
      <div class="helm-dial">
        <span class="helm-state"></span><span class="helm-height"></span>
        <span class="helm-bearing"><i>↑</i><span></span></span>
      </div>
      <div class="helm-controls">
        <span><kbd>W S</kbd> 前后</span><span><kbd>A D</kbd> 转向</span>
        <span><kbd>空格</kbd> 上升</span><span><kbd>C</kbd> 下降</span><span><kbd>Shift</kbd> 加速</span>
        <span><kbd>H</kbd> 隐藏界面</span>
        <button type="button" class="helm-view"><kbd>F</kbd> <span>全岛观景</span></button>
        <button type="button" class="helm-home"><kbd>R</kbd> 返航降落</button>
      </div>
      <div class="helm-touch"><button type="button" data-lift="1">上升</button><button type="button" data-lift="-1">下降</button></div>
    </div>`;
  hud.append(ui);
  const find=s=>hud.querySelector(s);
  const panel=find('.helm-hud'),key=find('.helm-board'),identity=find('.walk-id span');
  const stateText=find('.helm-state'),heightText=find('.helm-height'),bearing=find('.helm-bearing i'),rangeText=find('.helm-bearing span');
  const viewLabel=find('.helm-view span');
  const stages={launch:'垂直起飞',fly:'自由飞行',return:'自动返航',land:'降落中'};
  const text=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  key.onclick=actions.interact;
  find('.helm-view').onclick=actions.scenic;
  find('.helm-home').onclick=actions.home;
  for(const btn of ui.querySelectorAll('[data-lift]')){
    btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);actions.lift(Number(btn.dataset.lift));};
    btn.onlostpointercapture=()=>actions.lift(0);
  }
  return {
    show(enabled){
      hud.classList.toggle('at-helm',enabled);
      key.hidden=true;panel.hidden=!enabled;
      identity.textContent=enabled?(elf?'翼帆驾驶':'飞艇驾驶'):'第一人称';viewLabel.textContent='全岛观景';
    },
    hint(port){
      key.hidden=!port;
      if(!port)return;
      const waiting=port.phase==='waiting'||port.phase==='approach';
      key.disabled=!waiting&&port.called;
      text(key.querySelector('span'),elf?(waiting?'掌舵启航':port.called?'翼帆正在返航':'召回翼帆'):waiting?'登艇驾驶':port.called?'飞艇正在返航':'召回飞艇');
    },
    scenic(bow){viewLabel.textContent=bow?'回到舵位':'全岛观景';},
    update(control,note,yaw){
      const h=control.port,at=h.ship.position,d=control.distance(),target=Math.atan2(h.x-at.x,h.z-at.z);
      bearing.style.transform='rotate('+(d<1?0:yaw-target)+'rad)';
      text(rangeText,'港口 '+Math.round(d));
      text(heightText,'高度 '+Math.round(at.y-h.y));
      text(stateText,note||stages[control.phase]);
    }
  };
}
