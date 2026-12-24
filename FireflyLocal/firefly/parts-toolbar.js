import {dwarf,insignia,works} from './dwarf.js';
import {nocturne} from './night-map.js';
import {nightHints} from './night-parts.js';
import {yun} from './yun-map.js';
import {palaceIcons} from './yun-badges.js';
import {palaceHints} from './yun-parts.js';
import {elf} from './elf.js';
import {moonBadges} from './elven-ui.js';
import {badges} from './forge-glyphs.js';
import {partLabels} from './facade-parts.js';
import {hallReach,manualReach} from './gallery.js';

const icons={
  clock:'<circle cx="18" cy="18" r="15" fill="#ac6643"/><circle cx="18" cy="18" r="12" fill="#ffe4a2"/><path d="M18 8v2m0 16v2M8 18h2m16 0h2M13 14l5 4 5-7"/><circle cx="18" cy="18" r="1.7" fill="#cf7850"/>',
  mill:'<g fill="#f8dda3" transform="rotate(25 18 18)"><path d="M18 18V2h6v11h-6m0 5v16h-6V23h6m0-5H2v-6h11v6m5 0h16v6H23v-6"/><path stroke="#bc5341" d="M20 5h2m9 15v2M5 14v2m9 15h2"/></g><circle cx="18" cy="18" r="3" fill="#cc7049"/>',
  balcony:'<path fill="#b57054" d="M7 23v8l7-7m15-1v8l-7-7"/><path fill="#e6965a" d="M4 9h28v16H4z"/><path fill="#ffdf9f" d="M6 11h24v10H6z"/><path d="M12 11v10m6-10v10m6-10v10"/><path fill="#dca76e" d="M2 7h32v4H2zm0 14h32v4H2z"/><path fill="#8dc079" d="M10 15q-7-7 1-6 0-6 5-1 7-3 3 7z"/><path fill="#b15242" d="M7 14h15l-2 5H9z"/>',
  awning:'<path fill="#b57a59" d="M6 14h24v16H6z"/><path fill="#77b0ae" d="M9 17h18v13H9z"/><path d="M18 17v13"/><path fill="#fff2cc" d="M3 15l5-10h20l5 10q0 7-6 3-3 4-6 0-3 4-6 0-3 4-6 0-6 4-6-3z"/><path fill="#51a898" d="M8 5h4L9 18q-6 4-6-3zm8 0h4l1 13q-3 4-6 0zm8 0h4l5 10q0 7-6 3z"/>',
  remove:'<path d="M13 27L27 8" stroke-width="6"/><path d="M13 27L27 8" stroke="#e7b178" stroke-width="3"/><path fill="#f39c91" d="M5 20L17 30l-3 4L2 24z"/><path d="M20 7l11 10m-11 0L31 7" stroke="#fa9c84" stroke-width="3"/>'
};
export function partsToolbar(root,tip){
  const selection={kind:dwarf?'mask':'clock',size:1};
  const bar=document.createElement('div');
  bar.className='part-options';
  bar.innerHTML='<div class="parts" role="group" aria-label="外墙装饰"></div><div class="part-scale" role="group" aria-label="装饰尺寸"><span>尺寸</span></div>';
  const [kinds,sizes]=bar.children;
  const categories=dwarf?{'徽饰':Object.keys(insignia),'工造':Object.keys(works),'外墙':['clock','mill','balcony','awning'],'堡庭':['terrace','arcade','gazebo','pergola'],'塔楼':['spire','belfry','watch','garden'],'楼层':['basement','attic','fireplace','chimney'],'熔河':['wheel','dock'],'连廊':['autoHall','timberHall','skyHall','noHall']}:{'外墙':['clock','mill','balcony','awning'],'庭院':['terrace','arcade','gazebo','pergola'],'塔楼':['spire','belfry','watch','garden'],'楼层':['basement','attic','fireplace','chimney'], '水岸':['wheel','dock'],'连廊':['autoHall','timberHall','skyHall','noHall']};
  const tabs=document.createElement('div');tabs.className='parts part-tabs';bar.prepend(tabs);
  function add(group,key,value,label,svg){
    const b=document.createElement('button');
    b.dataset.kind=value;
    b.type='button';b.setAttribute('aria-label',label);
    b.setAttribute('aria-pressed',selection[key]===value);
    if(svg)b.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true" stroke="#322541" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none">'+svg+'</svg>';
    b.append(label);b.onclick=()=>{
      selection[key]=value;
      for(const el of group.querySelectorAll('button'))el.setAttribute('aria-pressed',el===b);
      for(const el of sizes.querySelectorAll('button'))el.disabled=selection.kind.endsWith('Hall')||['remove','basement','attic','garden'].includes(selection.kind);
      help();
    };
    group.append(b);
  }
  function help(){
    const hints={clock:'点空墙安装，指针跟随岛上时间。',mill:'点高处安装，给旋转的叶片留出空间。',balcony:'点墙安装，或点窗户对齐窗台下方。',awning:'点墙安装，也可以点窗户或门拱对齐。',remove:'点装饰拆下，房屋和窗户会保留。'};
    Object.assign(hints,{wheel:'沿河点墙安装，流水推动叶片。',dock:'点临水外墙，向外伸出栈桥。',basement:'点落地房屋增加地下室，再点拆除。',attic:'点顶层增加阁楼，再点拆除。',fireplace:'点空墙，在屋内砌壁炉，外墙加烟道。'});
    if(nocturne)Object.assign(hints,nightHints);
    if(yun)Object.assign(hints,palaceHints);
    if(elf)Object.assign(hints,{clock:'点击外墙安装星象仪，星盘跟随岛上时间转动。',mill:'点高墙安装魔法风轮，给翼片留出空间。',balcony:'点墙面架设花瓣悬台，点窗户对齐。',awning:'点门窗上方，或安装在空墙上。',garden:'把屋顶改成悬空花园。拆下后恢复原屋顶。',wheel:'临水安装，泉水推动叶轮。',dock:'点水边的外墙，伸出银月船坞。',fireplace:'点空墙安装永恒魔焰。'});
    if(dwarf)Object.assign(hints,{
      ancestor:'点顶层立起石像，拆下后恢复屋顶。',smelter:'点顶层安装冶炼炉，拆下后恢复屋顶。',
      cog:'点空墙安装转动的锻炉齿轮。',gatehouse:'点顶层安装堡门楼，拆下后恢复屋顶。',
      mask:'点空墙挂上祖灵面，圆塔上会沿墙弯曲。',anvil:'点墙安装翼锤徽，门楣上方记得留空。',standard:'点高墙悬挂氏族旗，旗尾需避开门窗。',brazier:'点空墙架起熔火盆，夜晚也能看到炉火。',
      clock:'点墙安装齿轮钟，指针跟随岛上时间。',mill:'点高墙安装风轮机，给叶片留出空间。',
      wheel:'点熔河旁的墙，熔流推动叶轮。',dock:'点临河外墙，伸出铸铁栈桥。',fireplace:'点空墙安装锻炉，外墙会加装烟道。',
      garden:'点顶层铺设晶石庭，拆除后恢复原屋顶。',attic:'点顶层开辟塔阁，再点一次拆除。'
    });
    if(selection.kind.endsWith('Hall')){
      tip.textContent=selection.kind==='noHall'?(yun?'点房屋，撤下这一层的连廊和自动庭院。':'点击房子，断开这一层的连廊。'):
        selection.kind==='autoHall'?'点楼恢复自动连接。墙间距 3 至 '+hallReach+'，楼面高差不超过 1.5。':
        '悬停预览，点一栋楼即可接到邻楼。方楼和圆塔都能接，墙间距 1 至 '+manualReach+'，尽量同高。';
      return;
    }
    tip.textContent=hints[selection.kind]||(['garden','spire','belfry','watch'].includes(selection.kind)?'点顶层安装，拆下后恢复原屋顶。':'点墙安装，再次点击部件即可拆除。');
  }
  for(const [kind,label] of Object.entries(partLabels))add(kinds,'kind',kind,label,yun?palaceIcons[kind]||icons[kind]:elf?moonBadges[kind]||icons[kind]:dwarf?badges[kind]:icons[kind]);
  ['小','中','大'].forEach((label,i)=>add(sizes,'size',i,label));
  for(const [name,group] of Object.entries(categories)){
    const tab=document.createElement('button');tab.type='button';tab.textContent=name;
    tab.onclick=()=>{
      for(const b of tabs.children)b.setAttribute('aria-pressed',b===tab);
      for(const b of kinds.children)b.hidden=!group.includes(b.dataset.kind)&&(b.dataset.kind!=='remove'||name==='连廊');
      kinds.querySelector('[data-kind="'+group[0]+'"]').click();
    };
    tabs.append(tab);
  }
  const initialTip=tip.textContent;
  tabs.firstChild.click();
  tip.textContent=initialTip;
  root.insertBefore(bar,tip);
  return {selection,help};
}
