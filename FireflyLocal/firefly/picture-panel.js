import {switches,writeOptions} from './picture-options.js';
import {setRenderQuality} from './render-quality.js';

const modes=['auto','low','medium','high'];
const scales=[.5,.67,.8,.9,1];
const labels=['跟随档位','50%','67%','80%','90%','100%'];
// Miniatures use the same outline and warm paper colours as the dock.
const drawings=[
  '<path fill="#85bbba" d="M4 24a16 16 0 1 1 32 0l-5 3H9Z"/><path fill="#ffedbd" d="M9 22a11 11 0 1 1 22 0Z"/><path d="M20 21l7-8" stroke-width="3"/><circle cx="20" cy="21" r="3" fill="#ee935f"/>',
  '<path fill="#a3ddd3" d="M3 14h19c6 0 5-8 0-7-2 0-3 1-3 3M7 19h25c7 0 6-10-1-8M4 24h18c5 0 4 7 0 6-2 0-3-1-3-2" stroke="#302541" stroke-width="5"/><path fill="none" d="M3 14h19c6 0 5-8 0-7-2 0-3 1-3 3M7 19h25c7 0 6-10-1-8M4 24h18c5 0 4 7 0 6-2 0-3-1-3-2" stroke="#a3ddd3" stroke-width="2.3"/>',
  '<path fill="#9fc965" d="M17 25Q1 25 6 6q16 3 11 19Z"/><path fill="#75b987" d="M19 25Q14 6 35 4q4 22-16 21Z"/><path fill="none" d="M18 30Q19 21 29 12M18 29Q17 21 11 15"/>',
  '<path fill="#ffc963" d="M20 1l4 7 8-3-2 8 7 4-7 4 2 8-8-3-4 7-4-7-8 3 2-8-7-4 7-4-2-8 8 3Z"/><circle cx="20" cy="17" r="7.8" fill="#fff1af"/>'
];
const icon=body=>'<svg aria-hidden="true" viewBox="0 0 40 34" stroke="#302541" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';

function installFullscreen(button){
  const native=window.chrome?.webview;
  const hint=button.previousElementSibling.querySelector('small');
  const preference='firefly-display-fullscreen';
  let pending;
  function sync(active){
    clearTimeout(pending);
    button.disabled=false;
    button.setAttribute('aria-pressed',String(active));
    hint.textContent=native?'F11 切换窗口与无边框全屏':active?'按 Esc 退出全屏':'铺满当前屏幕';
  }
  function failed(){
    clearTimeout(pending);
    button.disabled=false;
    hint.textContent='切换失败，请重试或重启游戏';
  }
  if(native){
    // Only persist a confirmed host change, separately from graphics presets.
    function request(active){
      if(button.disabled)return;
      button.disabled=true;
      pending=setTimeout(failed,4000);
      native.postMessage(active?'display:fullscreen':'display:window');
    }
    native.addEventListener('message',({data})=>{
      if(data==='display:error')return failed();
      if(data!=='display:fullscreen'&&data!=='display:window')return;
      const active=data==='display:fullscreen';
      sync(active);
      try{localStorage.setItem(preference,active?'1':'0');}catch{}
    });
    button.onclick=()=>request(button.ariaPressed!=='true');
    window.addEventListener('keydown',e=>{
      if(e.key!=='F11'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();
      if(!e.repeat)button.click();
    });
    let startFull=false;
    try{startFull=localStorage.getItem(preference)==='1';}catch{}
    request(startFull);
  }else if(document.fullscreenEnabled){
    const refresh=()=>sync(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange',refresh);
    button.onclick=async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      }catch{failed();}
    };
    refresh();
  }else button.parentElement.remove();
}

export function installGraphics(game,fit){
  const {state,pipeline,light,renderer}=game;
  const panel=document.querySelector('.settings'),scroll=panel.querySelector('.scroll');
  const group=scroll.querySelector('.backdrop').nextElementSibling;
  const [presets,cap]=group.children;
  const buttons=[...presets.querySelectorAll('button')];
  const extra=document.createElement('div');
  extra.className='general-prefs';extra.hidden=true;
  scroll.querySelector('h2').remove();
  for(const child of [...scroll.children])if(child!==group)extra.append(child);
  const nav=document.createElement('div');
  nav.className='picture-nav';
  nav.innerHTML='<div class="choice" role="group" aria-label="设置分类"><button type="button" aria-pressed="true">画面</button><button type="button" aria-pressed="false">通用</button></div><output class="picture-fps">— 帧/秒</output>';
  const fps=nav.querySelector('output');
  panel.setAttribute('aria-label','游戏设置');
  panel.insertBefore(nav,scroll);
  panel.classList.add('picture-panel');
  group.id='picture-controls';
  scroll.append(extra);
  const tabs=[...nav.querySelectorAll('button')];
  tabs.forEach((tab,i)=>tab.onclick=()=>{
    for(const t of tabs)t.setAttribute('aria-pressed',String(t===tab));
    group.hidden=!!i;extra.hidden=!i;scroll.scrollTop=0;
  });
  presets.className='picture-modes';
  presets.firstChild.remove();
  presets.firstChild.setAttribute('aria-label','画质预设');
  cap.firstChild.textContent='帧率上限';
  cap.lastChild.setAttribute('aria-label','帧率上限');
  const controls=document.createElement('div');
  controls.className='picture-body';
  controls.innerHTML=`
    <div class="picture-info"><span id="picture-mode"></span><output id="picture-dim"></output></div>
    <div class="picture-effect"><div>全屏显示<small></small></div>
      <button id="picture-fullscreen" type="button" aria-label="全屏显示" aria-pressed="false" class="switch"><i></i></button></div>
    <label class="picture-scale">渲染比例<select aria-label="渲染比例">${labels.map((label,i)=>'<option value="'+i+'">'+label+'</option>').join('')}</select></label>
    <label class="picture-detail">自适应锐化<input type="range" min="0" max="100" step="1" aria-label="自适应锐化"><output></output></label>
    <div class="picture-section">画面增强</div>
    ${switches.map(([name,title,desc])=>`<div class="picture-effect"><div>${title}<small>${desc}</small></div>
      <button type="button" data-effect="${name}" aria-label="${title}" class="switch"><i></i></button></div>`).join('')}
    <div class="picture-section">光线追踪 <small>额外占用显卡资源</small></div>
    <div id="ray-options"></div>
    <button type="button" class="soft wide picture-reset">恢复当前档位默认值</button>`;
  group.append(controls);
  controls.querySelector('#picture-fullscreen').parentElement.after(cap);
  const get=selector=>controls.querySelector(selector);
  installFullscreen(get('#picture-fullscreen'));
  const slider=get('input'),scale=get('select'),dim=get('#picture-dim');
  function sync(){
    const fx=pipeline.state.picture;
    const custom=Object.keys(state.options).length>0;
    get('#picture-mode').textContent=custom?'自定义':state.qualityMode==='auto'?'动态调节':'渲染 → 输出';
    scale.value=String(scales.indexOf(state.options.scale)+1);
    slider.value=fx.detail;
    slider.nextElementSibling.textContent=fx.detail+'%';
    slider.style.setProperty('--amount',fx.detail+'%');
    for(const [k] of switches){
      const b=get('[data-effect="'+k+'"]');
      b.disabled=k==='motion'&&!fx.temporal;
      b.closest('.picture-effect').classList.toggle('inactive',b.disabled);
      b.setAttribute('aria-pressed',String(!b.disabled&&fx[k]));
    }
    get('[data-effect="temporal"]').previousElementSibling.lastElementChild.textContent=
      state.ratio>=renderer.getPixelRatio()?'原生分辨率下进行时域抗锯齿':'合并连续帧，重建细节';
  }
  function update(options){
    const resize=options.scale!==state.options.scale;
    state.options=options;
    setRenderQuality(state.qualityMode,state,pipeline.state,light.state);
    pipeline.resetView();
    if(resize)fit();
    writeOptions(state.qualityMode,options);
    sync();
  }
  buttons.forEach((btn,i)=>{
    btn.dataset.mode=modes[i];
    btn.insertAdjacentHTML('afterbegin',icon(drawings[i]));
    const apply=btn.onclick;
    btn.onclick=()=>{
      state.options={};apply();
      writeOptions(state.qualityMode,{});sync();
    };
  });
  for(const [name] of switches)get('[data-effect="'+name+'"]').onclick=()=>{
    update({...state.options,[name]:!pipeline.state.picture[name]});
  };
  scale.onchange=()=>{
    const next={...state.options};
    if(scale.value==='0')delete next.scale;
    else next.scale=scales[Number(scale.value)-1];
    update(next);
  };
  slider.oninput=()=>{
    const amount=Number(slider.value);
    state.options.detail=pipeline.state.picture.detail=amount;
    sync();
  };
  slider.onchange=()=>writeOptions(state.qualityMode,state.options);
  get('.picture-reset').onclick=()=>update({});
  let last=0,frames=0,prevFX,prevRatio;
  sync();
  return {frame(now){
    if(!panel.classList.contains('open')){last=0;return;}
    const info=pipeline.state;
    if(prevFX!==info.picture||prevRatio!==state.ratio){
      prevFX=info.picture;prevRatio=state.ratio;sync();
    }
    if(!last){last=now;frames=0;}
    const canvas=renderer.domElement;
    const text=Math.floor(innerWidth*state.ratio)+'×'+Math.floor(innerHeight*state.ratio)+' → '+canvas.width+'×'+canvas.height;
    if(dim.textContent!==text)dim.textContent=text;
    frames++;
    if(now-last>780){
      fps.textContent=Math.round((frames-1)*1000/(now-last))+' 帧/秒';last=now;frames=1;
    }
  }};
}
