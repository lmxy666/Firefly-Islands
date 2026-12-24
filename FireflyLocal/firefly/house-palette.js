import {yun} from './yun-map.js';
import {nocturne} from './night-map.js';
import {nightIcon} from './night-ui.js';
import {yunIcon} from './yun-ui.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
import {forgeIcon} from './forge-ui.js';
import {walls,paints,roofs,currentFinish,finishCodes} from './house-finishes.js';

// A temporary mesh previews relief. A confirmed change is a single
// ordinary house edit, so undo, replay and saved worlds follow the same path.
export function createFinishPanel(houses,commit){
  let hit=null,draft,initial;
  const panel=document.createElement('aside');
  panel.id='house-palette';
  panel.hidden=true;
  panel.setAttribute('aria-label','建筑外观');
  panel.innerHTML=`
    <header><img src="ui/shed.svg" alt=""><div><b>建筑外观</b><small></small></div>
      <button type="button" data-reset>恢复默认</button></header>
    <div class="samples">
      <h3>外墙材质</h3><div data-group="wall" role="group" aria-label="外墙材质"></div>
      <h3>墙面颜色 <span data-tint></span></h3><div data-group="paint" role="group" aria-label="墙面颜色"></div>
      <h3>屋顶 <span data-flat>平顶无瓦片</span></h3><div data-group="roof" role="group" aria-label="屋顶材质"></div>
    </div>
    <footer><button type="button" data-cancel>取消</button><button type="button" data-apply>应用到这一层</button></footer>`;
  const find=selector=>panel.querySelector(selector);
  if(nocturne){
    panel.setAttribute('aria-label','古堡外观');nightIcon('shed',panel.querySelector('header'));
    find('header b').textContent='古堡外观';
  }
  if(yun){
    panel.setAttribute('aria-label','仙阁外观');yunIcon('shed',panel.querySelector('header'));
    find('header b').textContent='仙阁外观';
    find('h3:last-of-type').firstChild.textContent='琉璃瓦 ';
  }
  if(elf){
    panel.setAttribute('aria-label','精灵建筑外观');
    find('header b').textContent='精灵建筑外观';
    panel.style.background='linear-gradient(147deg,#173c42,#17313b 54%,#252745)';
    panel.style.borderColor='#d6b775';
  }
  if(dwarf){
    panel.setAttribute('aria-label','矮人城堡外观');
    forgeIcon('shed',panel.querySelector('header'));
    find('header b').textContent='矮人城堡外观';
    const heads=panel.querySelectorAll('h3');
    heads[0].textContent='墙体构造';
    heads[1].firstChild.textContent='金属配色 ';
    heads[2].firstChild.textContent='屋顶覆甲 ';
    find('[data-flat]').textContent='平顶无覆甲';
    for(const [i,g] of ['wall','paint','roof'].entries())find('[data-group='+g+']').setAttribute('aria-label',heads[i].firstChild.textContent.trim());
  }
  const changed=()=>Object.keys(draft).some(k=>draft[k]!==initial[k]);
  function preview(look){
    if(hit)houses.tryLook(hit.index,finishCodes(look));
  }
  function refresh(){
    for(const button of panel.querySelectorAll('[data-option]')){
      button.setAttribute('aria-pressed',draft[button.parentElement.dataset.group]===button.dataset.option);
    }
    find('[data-tint]').textContent=paints.find(([id])=>id===draft.paint)[1];
    preview(draft);
  }
  for(const [group,list] of Object.entries({wall:walls,paint:paints,roof:roofs})){
    const grid=find('[data-group='+group+']');
    for(const [id,label,color] of list){
      const b=document.createElement('button');
      b.type='button';b.title=label;b.dataset.option=id;
      b.setAttribute('aria-label',label);
      const sample=document.createElement('i');
      if(color)sample.style.backgroundColor=color;
      if(dwarf)b.dataset.forge=group+list.findIndex(row=>row[0]===id);
      if(nocturne&&group!=='paint'){
        const wall=group==='wall';
        const ink=(wall?['#c1b3b5','#9e4b4e','#78728e','#ae8b7e','#7b3d57','#705367']:
          ['#342e4d','#a12734','#434b7e','#246582','#79173b','#683c54'])[list.findIndex(row=>row[0]===id)];
        sample.style.backgroundColor=ink;
        sample.style.backgroundImage=wall?'linear-gradient(#4234426b 1px,transparent 1px),linear-gradient(90deg,#31213957 1px,transparent 1px)':
          'repeating-linear-gradient(113deg,#211e384a 0 2px,transparent 2px 7px),repeating-linear-gradient(0deg,#fff3e331 0 1px,transparent 1px 6px)';
        sample.style.backgroundSize=wall?'100% 7px,14px 100%':'auto';
      }
      if(yun&&group!=='paint'){
        const wall=group==='wall',i=list.findIndex(row=>row[0]===id);
        const tint=(wall?['#f6efd7','#777f84','#d0cebf','#d3ba86','#bc8252','#ac693b']:
          ['#425758','#d48b2b','#283b4f','#147565','#6b425c','#684d33'])[i];
        const bars=i===3?'repeating-linear-gradient(90deg,#b33221 0 3px,transparent 3px 14px)':
          i===0?'linear-gradient(15deg,#5e46261c,transparent)':
          'repeating-linear-gradient('+(i===5?90:0)+'deg,#38232f45 0 1px,transparent 1px 7px)';
        const tile='repeating-linear-gradient(107deg,#26263a4d 0 2px,#efffdf42 3px,transparent 5px 8px),repeating-linear-gradient(0deg,#31293751 0 1px,transparent 2px 8px)';
        sample.style.background=(wall?bars:tile)+',linear-gradient(144deg,#fff6,transparent,#220a232f),'+tint;
      }
      if(elf&&group!=='paint'){
        const wall=group==='wall';
        const tint=(wall?['#e6e4cd','#48446f','#8f9b88','#ccad89','#68a798','#b2cfde']:
          ['#18757b','#d89342','#356ea5','#1c9661','#7951a7','#8cbbc9'])[list.findIndex(row=>row[0]===id)];
        const motif=wall?'repeating-linear-gradient(116deg,transparent 0 12px,#ffeca45e 13px,#25413726 14px,transparent 15px 23px)':
          'repeating-radial-gradient(ellipse at 50% -120%,transparent 0 6px,#fcf2ab5e 7px,#081c3244 8px)';
        sample.style.background=motif+',linear-gradient(136deg,#fff4,transparent,#20123763),'+tint;
      }
      b.append(sample);
      if(!color)b.append(label);
      b.onclick=()=>{draft[group]=id;refresh();};
      b.onpointerenter=e=>{
        if(!b.disabled&&e.pointerType==='mouse')preview({...draft,[group]:id});
      };
      b.onpointerleave=()=>preview(draft);
      grid.append(b);
    }
  }
  document.body.append(panel);
  function cancel(){
    if(!hit)return;
    hit=null;houses.tryLook();panel.hidden=true;
    document.body.classList.remove('finishing');
  }
  function apply(){
    if(!hit)return;
    const target=hit,save=changed()&&houses.records[target.index]===target.record;
    cancel();
    if(save)commit(target,draft);
  }
  function open(next){
    if(hit&&hit.record===next.record)return;
    if(hit&&changed()){
      find('small').textContent='请先应用或取消当前修改';
      return;
    }
    hit=next;
    const {form}=hit.display;
    initial=currentFinish(form);draft={...initial};
    const flat=!form.roof;
    find('[data-flat]').hidden=!flat;
    find('[data-group=roof]').hidden=flat;
    find('small').textContent=(form.type==='round'?'圆塔':'方楼')+' · '+(form.support?'上层':'底层');
    panel.classList.toggle('left',next.screenX>innerWidth*.58);
    panel.hidden=false;document.body.classList.add('finishing');
    find('.samples').scrollTop=0;
    refresh();
  }
  find('[data-cancel]').onclick=cancel;
  find('[data-apply]').onclick=apply;
  find('[data-reset]').onclick=()=>{draft=currentFinish({});refresh();};
  window.addEventListener('keydown',e=>{
    if(!hit)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancel();}
    if(e.key==='Enter'&&!panel.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();apply();}
  },true);
  for(const event of ['cottage-history-change','cottage-reset','cottage-stroke'])window.addEventListener(event,cancel);
  return {open,cancel};
}
