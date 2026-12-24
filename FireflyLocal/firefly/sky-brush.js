import {survey,project,plane,landforms,scenery,availableScenery,isLand,floating,outboard} from './sky-parcels.js';
import {yun} from './yun-map.js';
import {nocturne} from './night-map.js';
const {PI,sin,cos,round,min,max}=Math;
const palette={
  well:'M7 18H33V28Q20 35 7 28ZM10 18V10H13V18M27 18V10H30V18',
  market:'M6 12H34V30H6Z',
  streetlamp:'M16 30H24L22 17H18ZM10 9L20 2L30 9L26 20H14Z',
  anvil:'M3 9H35L29 16H24V23L30 29H9L15 23V16Q6 16 3 9Z',
  beacon:'M5 14H35L28 22L31 30H9L12 22Z',
  crystals:'M2 21L5 12L14 17L18 29ZM21 29L24 14L34 9L36 18Z',
  moonarch:'M3 31L6 15Q8 7 20 3Q32 7 34 15L37 31H29Q32 14 20 9Q8 14 11 31Z',
  starlily:'M17 31L19 19H21L23 31ZM4 11Q20 15 20 22Q4 22 4 11ZM36 11Q20 15 20 22Q36 22 36 11Z',
  spring:'M2 20Q20 13 38 20L32 28Q20 34 8 28Z',
  meadow:'M3 14L11 9L24 9L36 14L29 22L21 29L11 24Z',
  ridge:'M1 17L8 12L21 11L38 14L27 23L12 25Z',
  crag:'M7 10L17 6L30 10L27 20L19 33L10 22Z',
  saddle:'M2 13L10 7L19 12L29 7L37 13L29 26L21 19L10 27Z',
  citadel:'M4 18L9 14V7L14 2L19 7V13L25 12V8L29 4L33 9V14L37 18L19 32Z',
  grovelet:'M4 16L16 11L30 12L37 17L23 29L17 31Z',
  snowcap:'M2 18L13 3L21 13L28 5L38 18L22 31L10 25Z',
  pine:'M10 29L14 13L24 10L28 19L19 32Z',
  basalt:'M3 22L10 10L14 20L21 2L28 21L31 13L37 25L20 32Z',
  bell:'M1 28L4 13L13 4H26L35 14L38 28H30L25 13H14L9 28Z',
  shard:'M5 9L20 7L14 23ZM24 14L35 10L31 30ZM16 27L22 24L21 32Z',
  falls:'M3 14L14 8L29 11L34 20L24 26L10 21Z',
  pavilion:'M5 13L20 3L35 13L28 16V28H12V16Z',
  gate:'M3 13L20 6L37 13L30 14V29H26V15H14V29H10V14Z',
  stall:'M6 9H33L36 18H31V29H9V18H3Z',
  lamp:'M17 24V15L12 8L20 3L28 8L23 15V24L28 30H12Z',
  grave:'M7 30V26H10V11Q20 -3 30 11V26H33V30Z',
  pool:'M3 19Q20 12 37 19L29 28H11Z',
  chapel:'M5 30V12L10 3L14 16L20 8L26 16L30 3L35 12V30Z',
  archive:'M5 30V14L20 2L35 14V30Z'
};
function icon(k){
  const extra={
    well:'<path fill="#cf654c" d="M3 11L20 2L37 11Z"/><path fill="#81d6d9" d="M7 18Q20 12 33 18Q20 25 7 18Z"/>',
    market:'<path fill="#ffdf96" d="M8 5H32L37 16Q31 20 26 16Q20 20 14 16Q9 20 3 16Z"/><path fill="#df6654" d="M15 5H25L26 16H14Z"/><path d="M6 24H34"/>',
    streetlamp:'<path fill="#ffdd77" d="M14 10H26L24 17H16Z"/>',
    anvil:'<path fill="#8e9cb6" d="M2 7H36V12H10Z"/><path fill="#ffca69" d="M16 20L20 16L24 20L20 24Z"/>',
    beacon:'<path fill="#ff9842" d="M11 14Q8 7 17 6L18 10L24 1L29 14Z"/><path stroke="#ffd17c" d="M15 22H25"/>',
    crystals:'<path fill="#49dad9" d="M13 10L20 2L27 10L20 30Z"/><path d="M20 29V10L13 10"/>',
    moonarch:'<path fill="#7dc699" d="M6 23Q1 13 13 12Q14 19 6 23ZM34 23Q39 13 27 12Q26 19 34 23Z"/><path fill="#fff294" d="M16 7L20 1L24 7L20 13Z"/>',
    starlily:'<path fill="#8cfae3" d="M20 2Q32 15 20 22Q8 15 20 2Z"/>',
    spring:'<path fill="#8be8ed" d="M2 20Q20 13 38 20Q20 29 2 20Z"/><path fill="#f8e891" d="M24 2Q15 12 29 14Q13 24 11 11Q11 3 24 2Z"/>',
    citadel:'<path fill="#a34d50" d="M6 9L14 1L21 9ZM23 10L29 4L35 10Z"/><path fill="#ffd890" d="M13 12H15V16H13Z"/>',
    snowcap:'<path fill="#fdfeff" d="M7 11L13 3L19 11L14 9L11 12ZM23 12L28 5L33 12L28 10Z"/>',
    grovelet:'<path fill="#5aac7a" d="M7 16L13 4L19 16ZM16 14L23 2L31 14Z"/>',
    pine:'<path fill="#479273" d="M12 11L21 1L28 10H23L31 14H9L15 10Z"/>',
    bell:'<path fill="#ffca60" d="M20 7V13L16 16L13 24H27L24 16L20 13Z"/>',
    falls:'<path fill="#85e8fa" d="M13 13L25 14L23 31L17 28L12 32Z"/>',
    lamp:'<path fill="#77fff9" d="M14 9L20 5L26 9L22 15H18Z"/>',
    pool:'<path fill="#54f2ef" d="M6 19Q20 14 34 19Q20 24 6 19ZM20 3L24 10L20 15L16 10Z"/>',
    grave:'<path fill="none" d="M20 11V21M16 15H24"/>',
    pavilion:'<path fill="#7cd2bc" d="M3 14L20 3L37 14L19 17Z"/><path fill="#504769" d="M16 18H24V28H16Z"/>',
    stall:'<path fill="#ed996f" d="M6 9H33L36 18H3Z"/><path d="M8 24H32"/>',
    gate:'<path fill="#76b9aa" d="M2 12L20 5L38 12L20 15Z"/>',
    chapel:'<circle cx="20" cy="19" r="4" fill="#fe7784"/>',
    archive:'<path fill="#70cdd7" d="M11 24V17L14 14L17 17V24ZM23 24V17L26 14L29 17V24Z"/>'
  };
  const cap=isLand(k)?'<path fill="#afd973" d="M'+({ridge:'1 17L8 12L21 11L38 14L27 17L12 19',crag:'7 10L17 6L30 10L18 14',saddle:'2 13L10 7L19 12L29 7L37 13L28 17L20 15L10 17',meadow:'3 14L11 9L24 9L36 14L20 19'}[k])+'Z"/>':'';
  return '<svg viewBox="0 0 40 35" aria-hidden="true" stroke="#2b2140" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path fill="'+(isLand(k)?'#987064':k==='basalt'?'#7f669d':'#c19799')+'" d="'+palette[k]+'"/>'+cap+(extra[k]||'')+'</svg>';
}

export function skyBrush(T,canvas,camera,controls,tools){
  const sky=tools.blocks.sky,settings={mode:'soil',shape:'meadow',deco:availableScenery[0],size:34,scale:100,angle:0,height:yun?32:nocturne?26:0};
  const card=document.createElement('div');card.className='sky-work';
  card.innerHTML='<div class="sky-tabs choice"></div><div class="sky-gallery"></div><div class="sky-tuning"></div><p class="sky-note" role="status"></p>';
  const [tabs,list,tune,tip]=card.children;
  let selected=false,copy=false,last=null;
  const active=()=>selected&&settings.mode!=='soil';
  const kind=()=>settings.mode==='island'?settings.shape:settings.deco;
  const title=k=>landforms[k]||scenery[k][0];
  const hurt=()=>{
    if(settings.mode==='soil')return '点地面堆高，点岸边空格扩建。选「浮岛」可在空中建新岛。';
    if(settings.mode==='remove')return '点选自建景观或空岛拆除。仍有建筑或连接桥的岛会保留。';
    if(copy)return '点一下想连接的岸边，取它的地面高度。';
    if(settings.mode==='island')return '缩小视角，点空中放岛。「取岸高」对齐地面，再选「架桥」连接。';
    if(kind()==='falls')return '点岸边，飞瀑会自动朝崖外倾泻。';
    return outboard(kind())?'点空中布置远景。山石是装饰，建房请选「浮岛」。':'点平地摆放，调整朝向让入口对准小路。';
  };
  function note(message='',error=false){
    const msg=message||hurt();
    if(tip.textContent!==msg)tip.textContent=msg;
    tip.classList.toggle('warn',error);
  }
  function button(parent,k,text,action){
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.sky=k;btn.innerHTML=text;btn.onclick=action;
    parent.append(btn);return btn;
  }
  function range(k,name,minVal,maxVal,step,suffix){
    const l=document.createElement('label');
    l.innerHTML='<span>'+name+'</span><input aria-label="'+name+'" data-sky="'+k+'" type="range" min="'+minVal+'" max="'+maxVal+'" step="'+step+'"><output></output>';
    const [,input,out]=l.children;
    input.value=settings[k];out.textContent=input.value+suffix;
    input.oninput=()=>{settings[k]=+input.value;out.textContent=input.value+suffix;copy=false;refresh();};
    tune.append(l);
    return l;
  }
  function panel(){
    const k=kind(),isle=settings.mode==='island',deco=settings.mode==='scenery';
    for(const btn of tabs.children)btn.setAttribute('aria-pressed',btn.dataset.sky===settings.mode);
    const old=list.scrollTop;list.replaceChildren();tune.replaceChildren();
    for(const q of isle?Object.keys(landforms):deco?availableScenery:[]){
      const btn=button(list,q,icon(q)+'<span>'+title(q)+'</span>',()=>{
        settings[isle?'shape':'deco']=q;copy=false;panel();
      });
      btn.setAttribute('aria-pressed',q===k);
    }
    list.scrollTop=old;
    if(deco||isle){
      if(isle)range('size','半径',16,76,2,'');
      else range('scale','大小',75,145,5,'%');
      if(floating(k)){
        const row=range('height','高度',-4,196,1,'');
        button(row,'copy',copy?'选岸边':'取岸高',e=>{e.preventDefault();copy=!copy;panel()});
      }
      if(k!=='falls')range('angle','旋转',0,345,15,'°');
    }
    tools.blocks.select(selected&&settings.mode==='soil');
    last=null;guide.visible=false;note();
  }
  for(const [k,name] of [['soil','堆土'],['island','浮岛'],['scenery','造景'],['link','架桥'],['remove','拆除']])
    button(tabs,k,name,()=>{if(k==='link'){document.getElementById('bridge').click();return;}settings.mode=k;copy=false;panel()});
  const ink=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
    uniforms:{uPass:tools.blocks.mesh.material[0].uniforms.uPass,tint:{value:new T.Vector3()}},
    vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 tint;uniform float uPass;void main(){if(uPass>.5)discard;gl_FragColor=vec4(tint,.95);}'});
  const guide=new T.LineSegments(new T.BufferGeometry(),ink),points=new T.Float32BufferAttribute(new Float32Array(360*6),3);
  guide.geometry.setAttribute('position',points);guide.frustumCulled=false;guide.renderOrder=59;guide.visible=false;
  guide.name='浮岛施工轮廓';tools.blocks.mesh.parent.add(guide);
  function draw(p,bad){
    const s=survey(p),{x,y,z}=p;let n=0;
    const line=(a,b)=>{points.setXYZ(n++,...a);points.setXYZ(n++,...b);};
    const u=(a,d,h)=>{const [i,j]=s.form?s.point(a,d):project(p,s.r*d*cos(a),s.r*d*sin(a));return [i,y+h,j];};
    for(let i=0;i<80;i++){
      const a=2*PI*i/80,b=2*PI*(i+1)/80;
      line(u(a,1,0),u(b,1,0));line(u(a,.95,0),u(b,.95,0));
      if(s.form&&i%10===0){line(u(a,1,0),u(a,.82,-s.depth*.39));line(u(a,.82,-s.depth*.39),u(a,0,-s.depth));}
      if(!s.form&&i%20===0)line(u(a,1,0),u(a,1,p.size*scenery[p.kind][2]));
    }
    line([x-2,y,z],[x+2,y,z]);line([x,y,z-2],[x,y,z+2]);
    const arrow=(a,b)=>{const [i,j]=project(p,a,b);return [i,y,j]};
    line(arrow(0,0),arrow(0,s.r));for(const sign of [-1,1])line(arrow(0,s.r),arrow(sign*s.r*.21,s.r*.63));
    guide.geometry.setDrawRange(0,n);points.needsUpdate=true;
    ink.uniforms.tint.value.set(...(bad?[1,.31,.25]:settings.mode==='remove'?[1,.72,.24]:[.58,1,.74]));
    guide.visible=true;
  }
  function eventRay(e){
    const r=canvas.getBoundingClientRect(),o=new T.Vector3((e.clientX-r.left)/r.width*2-1,1-2*(e.clientY-r.top)/r.height,-1).unproject(camera);
    return [...o.toArray(),...camera.getWorldDirection(new T.Vector3()).toArray()];
  }
  function hover(ray,commit=false){
    guide.visible=false;
    if(!active())return;
    let spec,err;
    if(settings.mode==='remove'){
      const s=sky.target(ray);
      if(!s){note();return;}
      const msg=sky.canRemove(s);
      draw(s.p,!!msg);note(msg||'拆除「'+title(s.p.kind)+'」',!!msg);
      if(commit&&!msg)spec={remove:s.p.id};
    }else if(copy){
      const hit=tools.blocks.surfaceHit(ray);
      if(!hit){note();return;}
      const y=max(-4,min(196,round(hit.y)));
      note('此处高度 '+y+' · 点按取用');
      if(commit){settings.height=y;copy=false;panel();note('已取高度 '+y+'，在空中选择位置');}
      return;
    }else{
      const k=kind(),pos=floating(k)?plane(ray,settings.height):tools.blocks.surfaceHit(ray);
      const spot=k==='falls'?sky.lip(pos):pos;
      if(!spot){note(k==='falls'&&pos?'靠近岸边一点，瀑布需要临崖。':'');return;}
      spec={kind:k,x:spot.x,z:spot.z,y:spot.y,size:isLand(k)?settings.size:settings.scale/100,angle:spot.angle??settings.angle*PI/180};
      err=sky.check(spec);draw(spec,!!err);note(err||'放置「'+title(k)+'」 · 高度 '+round(spot.y),!!err);
    }
    if(!commit||err||!spec)return;
    const seed=1+Math.floor(Math.random()*2147483645);
    if(!spec.remove)spec.id=seed;
    const ok=tools.workBridge.commit({tool:'soilblock',seed,skySite:spec});
    guide.visible=false;last=null;
    note(ok?(spec.remove?'已拆除 · 可撤销':isLand(spec.kind)?'浮岛已建好，选择桥连接两岸。':'造景已安放 · 可继续摆放'):'未能放置，请稍后再试',!ok);
  }
  function refresh(){if(last)hover(eventRay(last));else note();}
  canvas.addEventListener('pointerdown',e=>{
    if(!active()||!e.isPrimary||e.button!==0)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(tools.workBridge.available())hover(eventRay(e),true);
  },true);
  canvas.addEventListener('pointermove',e=>{
    if(e.buttons){guide.visible=false;last=null;}
    if(active()&&!e.buttons){last={clientX:e.clientX,clientY:e.clientY};refresh();}
  });
  canvas.addEventListener('pointerleave',()=>{last=null;guide.visible=false;});
  controls.addEventListener('change',()=>{if(last&&active())refresh()});
  panel();
  return {card,get soil(){return settings.mode==='soil'},select(on){selected=on;copy=false;last=null;guide.visible=false;tools.blocks.select(on&&!active());if(on)panel();}};
}
