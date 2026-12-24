import {roomModels} from './room-model.js';
import {yun} from './yun-map.js';
import {nocturne} from './night-map.js';
import {nightIcon} from './night-ui.js';
import {yunIcon} from './yun-ui.js';
import {elf} from './elf.js';
import {furniture,walkable,placementWarning as blocked,nearest,starter} from './room-layout.js';
import {houseKey} from './house-storeys.js';
import {createVillagerModel} from './villager-model.js';
import {activityNames} from './home-life.js';


export function installInteriors(game){
  const {THREE:T,tools}=game;
  const pane=document.createElement('section');
  pane.id='room-editor';pane.hidden=true;pane.tabIndex=-1;
  pane.setAttribute('aria-label','房屋内饰');
  pane.innerHTML=`
    <header><div class="room-title"><img src="ui/shed.svg" alt=""><strong></strong></div>
      <div class="room-view"><button data-a="left" title="向左转动视角">↶</button><button data-a="right" title="向右转动视角">↷</button>
      <button data-a="visit">进屋走走</button></div>
      <div><button data-a="exit">取消</button><button data-a="save">完成</button></div></header>
    <div class="room-tools"><button data-a="undo" title="Ctrl + Z">撤销</button><button data-a="redo">重做</button>
      <button data-a="rotate" title="R">旋转</button><button data-a="remove" title="Delete">移除</button>
      <button data-a="sample">试摆一套</button></div>
    <footer><output aria-live="polite"></output><div class="room-list"></div></footer>
    <nav class="room-links" aria-label="相连的房间"></nav><aside class="room-people"></aside>
`;
  document.body.append(pane);
  const find=sel=>pane.querySelector(sel),btn=a=>find('[data-a="'+a+'"]');
  const list=find('.room-list'),status=find('output');
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,300);
  const ray=new T.Raycaster(),mouse=new T.Vector2();
  const floor=new T.Plane(new T.Vector3(0,1,0),0);
  let renderer,canvas,models,scene,lighting,shell,objects,selection,room,record;
  let items=[],spare=[],history=[],cursor=0,focus=-1,adding=null,drag=null,preview=null;
  let angle,dirty=false;
  const life=tools.villagers.life;
  let drawPeople,sky,lamps,lastLight=-1,visibleCount=0;
  const links=find('.room-links'),people=find('.room-people');
  const active=()=>!pane.hidden;
  const current=()=>adding||items[focus];
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function init(){
    renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
    canvas=renderer.domElement;pane.prepend(canvas);
    models=roomModels(T);scene=new T.Scene();
    lighting=new T.DirectionalLight(0xffedd3,2.15);lighting.position.set(-15,31,17);
    sky=new T.HemisphereLight(0xfff7ee,0xe4d6c5,1.97);
    scene.add(lighting,sky);
    const fill=new T.DirectionalLight(0xd9edff,.84);fill.position.set(8,18,-16);scene.add(fill);
    renderer.setSize(154,130,false);
    for(const [kind,[name]] of Object.entries(furniture)){
      const g=models.piece(kind);scene.add(g);
      const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3());
      const span=kind==='rug'?11:kind==='bed'?11:kind==='shelf'?9:kind==='lamp'?8:kind==='sofa'?8.6:kind==='chair'?6:kind==='plant'?6:7;
      camera.left=-span*.59;camera.right=span*.59;camera.top=span*.5;camera.bottom=-span*.5;
      camera.position.set(12,kind==='rug'?33:14,23).add(c);camera.lookAt(c);camera.updateProjectionMatrix();
      renderer.render(scene,camera);scene.remove(g);
      const b=document.createElement('button');b.dataset.kind=kind;
      const icon=new Image();icon.src=canvas.toDataURL();icon.alt='';b.append(icon,name);list.append(b);
    }
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
    lighting.castShadow=true;lighting.shadow.mapSize.set(1024,1024);
    lighting.shadow.bias=-.00027;lighting.shadow.normalBias=.037;lighting.shadow.radius=3;
    objects=new T.Group();scene.add(objects);
    lamps=Array.from({length:2},()=>{
      const lamp=new T.PointLight(elf?0x89f5ed:0xffad54,0,19,1.55);scene.add(lamp);return lamp;
    });
    drawPeople=createVillagerModel(T,scene,game.light,null,24,true);
    canvas.addEventListener('pointerdown',down);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up);
    canvas.addEventListener('pointercancel',()=>{drag=null;preview=null;draw();});
    canvas.oncontextmenu=e=>{e.preventDefault();select();};
  }
  function resize(){
    if(!active())return;
    const w=innerWidth,h=innerHeight;
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false);

    const top=find('.room-tools').getBoundingClientRect().bottom+7;
    const bottom=find('footer').getBoundingClientRect().top-8;
    const co=Math.abs(Math.cos(angle)),si=Math.abs(Math.sin(angle));
    const x=room.round?room.w:room.w*co+room.d*si,z=room.round?room.d:room.w*si+room.d*co;
    const zoom=Math.min((w-32)/(2*x+2.5),Math.max(90,bottom-top)/(1.42*z+10.5));
    const offset=(top+bottom)/2;
    camera.left=-w/2/zoom;camera.right=-camera.left;
    camera.top=offset/zoom;camera.bottom=(offset-h)/zoom;
    camera.position.set(Math.sin(angle)*80,82,Math.cos(angle)*80);
    camera.lookAt(0,4,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();draw();
  }
  function place(g,p){
    g.position.set(p.x,0,p.z);g.rotation.y=p.turn*Math.PI/2;g.visible=true;
  }
  function draw(msg=''){
    if(!active())return;
    shell.show(angle,false);
    if(selection){scene.remove(selection);selection=null;}
    {
      while(objects.children.length>items.length)objects.remove(objects.children.at(-1));
      const paint=(p,i)=>{
        let g=objects.children[i];
        const off=p.kind==='lamp'&&!!room.lightsOff;
        if(g?.userData.kind!==p.kind||g.userData.off!==off){
          if(!g){g=new T.Group();objects.add(g);}
          g.clear();g.add(models.piece(p.kind,off));g.userData={kind:p.kind,index:i,off};
        }
        place(g,p);
      };
      items.forEach(paint);
      const p=preview??items[focus];
      const warning=preview?blocked(room,items,preview,focus):'';
      if(p){
        if(preview)paint(preview,focus<0?items.length:focus);
        selection=models.marker(p,!warning);scene.add(selection);
      }
      status.textContent=msg||warning||(adding?'点地板放置'+furniture[adding.kind][0]+' · R 旋转 · 右键取消':
        focus>=0?furniture[items[focus].kind][0]+' · 拖动位置 · R 旋转 · Delete 移除':
        spare.length?spare.length+' 件家具暂时收起，扩大房间后可恢复':
        dirty&&room.links.length?'切换房间会保存当前布置 · 取消可放弃修改':'点下方家具放置 · 拖动已摆好的家具');
      btn('undo').disabled=!cursor;btn('redo').disabled=cursor===history.length-1;
      btn('remove').disabled=focus<0;btn('rotate').disabled=!current();
      btn('sample').hidden=!!items.length;
      for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.kind===adding?.kind));
      canvas.style.cursor=adding?'crosshair':drag?'grabbing':'default';
    }
    renderer.render(scene,camera);
  }
  function select(i=-1,kind=null){
    drag=null;preview=null;focus=i;adding=kind?{kind,turn:0}:null;draw();
  }
  function change(next,index=-1){
    history.splice(cursor+1);history.push(next);cursor++;items=next;dirty=true;
    life.rearrange(room,items);lastLight=-1;
    select(index);
  }
  function apply(p){
    const reason=blocked(room,items,p,focus);
    if(reason){preview=null;draw(reason);return;}
    const next=items.slice(),at=focus<0?items.length:focus;next[at]=p;change(next,at);
  }
  function point(e){
    mouse.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
    ray.setFromCamera(mouse,camera);return ray.ray.intersectPlane(floor,new T.Vector3());
  }
  function down(e){
    if(e.button!==0||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    const p=point(e);if(!p)return;
    if(!adding){
      const hit=ray.intersectObjects(objects.children,true)[0];
      let g=hit?.object;while(g&&g.parent!==objects)g=g.parent;
      select(g?.userData.index??-1);
    }
    if(current()){
      drag={x:e.clientX,y:e.clientY,dx:adding?0:items[focus].x-p.x,dz:adding?0:items[focus].z-p.z};
      if(adding)move(e);
    }
  }
  function move(e){
    if(!e.isPrimary)return;
    if(!adding&&!drag)return;
    if(!adding&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<3&&!preview)return;
    const pos=point(e);if(!pos)return;
    const snap=v=>Math.round(v*4)/4;
    preview={...current(),x:snap(pos.x+(drag?.dx||0)),z:snap(pos.z+(drag?.dz||0))};
    draw();
  }
  function up(e){
    if(!drag||!e.isPrimary)return;
    drag=null;
    if(preview)apply(preview);
  }
  function destination(l){
    const rooms=life.refresh().rooms,next=rooms.get(l.to);
    const sameName=room.links.some(other=>l!==other&&other.kind===l.kind&&rooms.get(other.to)?.title===next.title);
    const dx=next.pose.x-room.pose.x,dz=next.pose.z-room.pose.z;
    const bearing=Math.abs(dx)>Math.abs(dz)?(dx<0?'西':'东'):(dz<0?'北':'南');
    const visit=yun&&l.frame?.corridor?'回廊':activityNames[l.kind];
    return (sameName?bearing+'侧':'')+visit+' · '+next.title;
  }
  function updateLinks(){
    links.replaceChildren();
    for(const [i,l] of room.links.entries()){
      const b=document.createElement('button');b.textContent=destination(l);
      b.dataset.link=i;b.title='保存当前布置并前往';links.append(b);
    }
  }
  function go(l){
    if(!l)return;
    close(true);
    if(active())return;
    const next=life.refresh().rooms.get(l.to);
    if(next)open({record:next.record,roomId:next.id});
  }
  function visit(){
    const at=nearest(room,items,room.gates[0]||{x:0,z:room.d-2},p=>walkable(room,items,p.x,p.z));
    if(!at){draw('空间太挤了，先挪动一些家具吧');return;}
    select();
    const ok=tools.villagers.walk.visit(room,at,()=>{
      lastLight=-1;pane.hidden=false;pane.focus({preventScroll:true});resize();
    });
    if(ok)pane.hidden=true;
  }
  function loadRoom(next){
    if(shell){scene.remove(shell.base);shell.dispose();objects.clear();}
    room=next;record=room.record;
    items=room.items;spare=room.spare;lastLight=-1;visibleCount=0;
    drawPeople([]);people.textContent='';
    history=[items];cursor=0;focus=-1;drag=preview=adding=null;dirty=false;
    angle=.55;shell=models.build(room);scene.add(shell.base);
    const span=Math.hypot(room.w,room.d)+6;
    lighting.position.set(-.8*span,1.7*span,span);
    const cam=lighting.shadow.camera;
    Object.assign(cam,{left:-span,right:span,bottom:-span,top:span,near:.1,far:span*4});cam.updateProjectionMatrix();
    find('strong').textContent=room.title;
    if(nocturne)nightIcon('shed',find('strong').parentElement);
    if(yun)yunIcon('shed',find('strong').parentElement);
    updateLinks();

  }
  function open(hit){
    if(active()||!tools.workBridge.available())return;
    if(!renderer)init();
    loadRoom(life.refresh().rooms.get(hit.roomId??houseKey(hit.record)));
    pane.hidden=false;pane.focus({preventScroll:true});game.state.touched=true;
    resize();

  }
  function saveDraft(){
    if(dirty&&cursor>0){
      const {x,z,yaw,houseId}=record;
      const furniture=[...items,...spare];
      const form=room.part?{...record.form,parts:record.form.parts.map(p=>p.id===room.part.id?{...p,furniture}:p)}:
        {...room.pose.form,villageLayout:false,furniture};
      if(houseId==null)form.key=houseKey(record);
      const saved=tools.houses.records.includes(record)&&tools.workBridge.commit({
        tool:'shed',seed:Math.floor(Math.random()*2**31),
        houseEdit:{id:houseId??null,x,z,form,pose:{x,z,yaw}}
      });
      if(!saved)return false;
    }
    return true;
  }
  function close(save){
    if(!active())return;
    if(save&&!saveDraft()){draw('房屋状态已改变，未能保存。请取消并重新打开。');return;}
    if(!save)life.rearrange(room,history[0]);
    pane.hidden=true;pane.blur();objects.clear();scene.remove(shell.base);shell.dispose();
    if(selection)scene.remove(selection);
    selection=shell=record=drag=null;history=[];items=[];spare=[];
    renderer.setSize(1,1,false);
    game.pipeline.resetView();

  }
  function act(name){
    switch(name){
      case 'undo':case 'redo':{
        const to=cursor+(name==='undo'?-1:1);
        if(history[to]){items=history[cursor=to];life.rearrange(room,items);lastLight=-1;select();}break;
      }
      case 'rotate':if(current()){
        const turn=(current().turn+1)%4;
        if(adding){adding.turn=turn;if(preview)preview.turn=turn;draw();}
        else apply({...current(),turn});
      }break;
      case 'remove':if(focus>=0)change(items.filter((_,i)=>i!==focus));break;
      case 'left':case 'right':angle+=name==='left'?-Math.PI/2:Math.PI/2;preview=null;resize();break;
      case 'sample':if(!items.length)change(starter(room));break;
      case 'exit':close(false);break;
      case 'save':close(true);break;
      case 'visit':visit();break;
    }
  }
  pane.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;

    if(b.dataset.link!=null)go(room.links[+b.dataset.link]);
    else if(b.dataset.kind)select(-1,adding?.kind===b.dataset.kind?null:b.dataset.kind);
    else act(b.dataset.a);
  });
  function keyboard(e){
    if(!active())return;
    e.stopImmediatePropagation();
    if(e.type==='keyup')return;
    if(e.code==='Escape'){
      if(current())select();else close(true);
      return;
    }
    if(e.code==='KeyR'&&!e.ctrlKey&&!e.metaKey)act('rotate');
    if(['Delete','Backspace'].includes(e.code))act('remove');
    if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY'].includes(e.code)){
      e.preventDefault();act(e.shiftKey||e.code==='KeyY'?'redo':'undo');
    }
  }
  addEventListener('keydown',keyboard,true);addEventListener('keyup',keyboard,true);
  addEventListener('resize',resize);
  addEventListener('cottage-reset',()=>close(false));
  function tick(){
    const actors=life.actors(room.id),light=Math.round(game.state.duskK*24)/24;
    const states=new Map();
    for(const a of actors)states.set(a.action,(states.get(a.action)||0)+1);
    const info=[...states].map(([k,v])=>v+' 人'+activityNames[k]).join(' · ');
    if(people.textContent!==info)people.textContent=info;
    if(lastLight!==light){
      sky.intensity=1.97-light*.91;
      lighting.intensity=2.15-light*1.64;
      sky.color.setRGB(1-.53*light,.98-.45*light,.95+.05*light);
    }
    if(visibleCount||actors.length||lastLight!==light){
      lastLight=light;visibleCount=actors.length;
      const sources=room.lightsOff?[]:items.filter(p=>p.kind==='lamp');
      lamps.forEach((lamp,i)=>{
        const p=sources[i];lamp.intensity=p?3+light*28:0;
        if(p)lamp.position.set(p.x,5.8,p.z);
      });
      drawPeople(actors);
      renderer.render(scene,camera);
    }
  }
  game.interiors=tools.interiors={open,tick,get active(){return active();}};
}
