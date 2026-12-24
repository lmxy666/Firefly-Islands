import {islandSave} from './island-save.js';

// Positions use the native 1672 × 941 chart. The caption and the whole land
// mass are one link, so they cannot disagree at different display scales.
export const regions=[
  ['throne','矮人','烬铁王座',17.4,40.6,'M12 275 109 149 225 63 265 98 297 38 350 71 418 65 551 124 578 281 449 405 291 343 163 404Z'],
  ['nocturne','永夜族','血月古堡',50.5,45.5,'M599 278 617 175 719 148 762 86 893 60 1063 145 1100 274 1054 340 973 415 863 447 702 408Z'],
  ['yun','仙族','云上仙境',83.6,44.5,'M1124 287 1192 130 1288 45 1324 98 1384 6 1460 68 1502 30 1576 113 1653 181 1665 284 1557 357 1454 430 1353 388 1250 422Z'],
  ['willowbrook','人类','暮溪镇',18.6,89.7,'M10 698 61 544 152 586 207 467 266 545 378 473 504 543 615 661 518 827 457 873 285 794 189 854Z'],
  ['local','','我的岛屿',49.7,86.1,'M624 531 652 480 741 464 761 507 733 568 787 546 834 538 905 490 1017 580 960 655 992 729 822 837 742 768 658 751 632 673 694 596Z'],
  ['selene','精灵','月瀑王都',81.5,90.3,'M1048 746 1095 617 1145 571 1188 512 1231 573 1323 490 1420 466 1554 549 1657 610 1666 754 1460 863 1320 777 1199 854Z']
];
const archives=[
 ['willow','柳湾','willow-v2'],['willow&edition=classic','初版柳湾','willow-v1'],
 ['workshop','建筑体验岛','workshop-v1'],['ember','烬炉堡','ember-v2'],
 ['throne&edition=classic','初代烬铁王座','iron-throne-v1'],
 ['throne&edition=ranges','群山版烬铁王座','iron-throne-v2'],
 ['grove','星月林庭','grove-v1'],['yun&edition=court','初代云上仙境','yun-v1']
];
const mapArt=`<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#29233c" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
  <path fill="#f7cf80" d="M5 11 17 6l13 6 12-5 2 30-13 5-14-5-14 5Z"/>
  <path fill="#fff0c5" d="M17 6 16 37l15 5-1-30Z"/>
  <path stroke="#55815a" stroke-width="3" d="m8 30 3-7 3 6m18 3 4-7 3 5"/>
  <path stroke="#9b6235" stroke-dasharray="2 4" d="M9 16q0 7 10 7t9 10q0 5-6 3"/>
  <path fill="#ea7958" d="M33 19c0 4-7 11-7 11s-7-7-7-11a7 7 0 0 1 14 0Z"/><circle cx="26" cy="19" r="2.8" fill="#fff2d4"/>
</svg>`;
const boots=`<svg viewBox="0 0 42 42" aria-hidden="true" stroke="#2a2036" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
 <path fill="#b67454" d="m6 9 14-2 2 14q14 0 14 9v3l-30 2q-2-3 1-10Z"/>
 <path fill="#ebae6b" d="m4 7 17-2 2 6-18 1Z"/><path fill="#744451" d="m5 31 31-2 1 6q-9 3-31 2Z"/><path d="m19 18 5-2m-4 7 5-2m-1 5 5-3" stroke="#ffdf9d"/>
</svg>`;
function createMap(current,trigger){
  const box=document.createElement('dialog');
  box.id='island-atlas';box.setAttribute('aria-labelledby','atlas-heading');
  const inTest=new URLSearchParams(location.search).get('parity')==='1';
  const url=id=>{
    const search=new URLSearchParams(id==='local'?'':'world='+id);
    if(inTest)search.set('parity','1');
    return search.size?'?'+search:location.pathname;
  };
  box.innerHTML=`
    <div class="atlas-sky">
      <img class="atlas-art" src="ui/bloodmoon-atlas.png" alt="" draggable="false" decoding="async">
      <h2 id="atlas-heading"><span>群岛地图</span></h2>
      <button type="button" class="atlas-close" aria-label="关闭地图" title="关闭地图">
        <svg viewBox="0 0 28 28" stroke="currentColor" stroke-linecap="round" stroke-width="4" fill="none" aria-hidden="true"><path d="M6 5q9 10 16 17M22 6Q11 15 6 22"/></svg>
      </button>
      <nav aria-label="选择目的地" class="lands">
        ${regions.map(([id,race,title,x,y,d])=>`<a href="${url(id)}" class="atlas-land" data-world="${id}" style="--at-x:${x}%;--at-y:${y}%" ${id===current?'aria-current="location"':''}>
          <svg viewBox="0 0 1672 941" aria-hidden="true" preserveAspectRatio="none"><path d="${d}"/></svg>
          <span class="land-label">${race?'<small>'+race+'</small>':''}<b>${title}</b>${id===current?'<i>所在岛</i>':''}</span>
        </a>`).join('')}
      </nav>
    </div>`;
  const old=archives.filter(([id,title,key])=>{
    try{return localStorage.getItem('cottage-island-'+key)!==null;}catch{return false;}
  });
  if(old.length){
    const menu=document.createElement('details');menu.className='old-voyages';
    menu.innerHTML='<summary>旧存档</summary><nav aria-label="已有旧存档">'+old.map(([id,title])=>
      '<a href="'+url(id)+'">'+title+'</a>').join('')+'</nav>';
    box.querySelector('.atlas-sky').append(menu);
  }
  const close=()=>box.close();
  box.querySelector('.atlas-close').onclick=close;
  box.addEventListener('pointerdown',e=>{
    if(e.target===box)close();
    else if(!e.target.closest('.old-voyages'))box.querySelector('.old-voyages')?.removeAttribute('open');
  });
  box.addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(!link)return;
    if(link.getAttribute('aria-current')){e.preventDefault();close();return;}
    islandSave?.flush();
    if(islandSave?.dirty){
      e.preventDefault();close();
      document.querySelector('#island-save-warning button:not([hidden])')?.focus();
    }
  });
  box.onclose=()=>{
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
  };
  // Capture keystrokes before any editor hotkeys can erase a selected item.
  window.addEventListener('keydown',e=>{
    if(!box.open)return;
    if(e.key==='Escape'){e.preventDefault();close();}
    if(!['Tab','Enter',' '].includes(e.key))e.stopImmediatePropagation();
  },true);
  box.addEventListener('keydown',e=>e.stopPropagation());
  document.body.append(box);
  return box;
}

export function atlasNavigation({guide,walk,label='从南门漫游'}={}){
  const q=new URLSearchParams(location.search),current=(q.get('world')||'local')+(q.has('edition')?'&edition='+q.get('edition'):'');
  const title=regions.find(r=>r[0]===current)?.[2]??archives.find(a=>a[0]===current)?.[1]??'我的岛屿';
  const nav=document.createElement('nav');
  nav.id='world-link';nav.className='voyage-dock';nav.setAttribute('aria-label','岛屿与漫游');
  if(guide)guide(nav);
  if(walk){
    const b=document.createElement('button');b.type='button';b.className='atlas-walk';
    b.title=label;b.setAttribute('aria-label',label);b.innerHTML=boots+'<span>漫游</span>';
    b.onclick=()=>{if(window.cottage?.state.ready)walk();};nav.append(b);
  }
  const trigger=document.createElement('button');
  trigger.id='open-atlas';trigger.type='button';trigger.title='打开手绘地图，切换岛屿';
  trigger.innerHTML=mapArt+'<span>'+title+'</span><i aria-hidden="true"></i>';
  trigger.setAttribute('aria-label','切换岛屿，当前为'+title);
  trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
  trigger.onclick=()=>{
    nav.querySelectorAll('details').forEach(e=>e.open=false);
    const box=document.getElementById('island-atlas')||createMap(current,trigger);

    box.showModal();trigger.setAttribute('aria-expanded','true');
    (box.querySelector('[aria-current]')||box.querySelector('a[data-world="local"]')).focus({preventScroll:true});
  };
  nav.prepend(trigger);
  document.body.append(nav);
  return nav;
}
