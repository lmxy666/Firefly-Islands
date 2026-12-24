import {nocturne,moonUp} from './night-map.js';
import {airspace,helm} from './airship-helm.js';
import {airFleet} from './aerostat.js';
import {approach} from './approach.js';
import {dwarf} from './dwarf.js';
import {palaceRise} from './yun-towers.js';
import {yun} from './yun-map.js';
import {elf} from './elf.js';
import {throne,ranges,crest} from './throne.js';
import {insideHouse} from './house-joins.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const clamp=t=>Math.min(1,Math.max(0,t));
const boarding=h=>({x:h.x+3,z:h.z+5.4});
const phases={manual:'第一人称驾驶',waiting:'等待驾驶员',approach:'驾驶员正赶往港口',board:'登艇中',rise:'正在升空',
  cruise:'空中巡航',return:'正在返航',land:'正在降落',exit:'驾驶员离艇'};
const flyTime=m=>nocturne?moonUp(m):!moonUp(m);
function phase(h,state){
  h.phase=state;h.time=0;
}
function face(p,a,dt){
  const d=a-p.angle;
  p.facing=a;p.angle+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*10);
}
function release(h,v){
  const p=h.pilot;
  if(p){
    if(p.aboard)Object.assign(p,boarding(h),{y:h.y});
    p.flight=null;p.aboard=false;
    v.interrupt(p);
  }
  h.pilot=null;h.search=null;h.retry=0;
  phase(h,'waiting');
  h.ship.position.set(h.x,h.y,h.z);h.ship.rotation.y=0;
}
function recruit(h,v,map){
  const gate=boarding(h);
  const candidates=[...v.residents].filter(p=>!p.hidden&&!p.flight&&!p.talking&&!p.trip&&!p.controlled&&!p.pair);
  const free=candidates.filter(p=>!h.failed.has(p.id)).sort((a,b)=>dist(a,gate)-dist(b,gate));
  const p=free[0];
  if(!p){
    h.retry=h.failed.size?5:1;h.obstructed=!!h.failed.size;h.failed.clear();
    return;
  }
  h.obstructed=false;
  v.interrupt(p);
  p.flight={tries:0};
  h.pilot=p;phase(h,'approach');
  h.search=approach(map,p,gate,v.spacing,v.residents);
}
function walkToDock(h,dt,v,map){
  const p=h.pilot,task=p.flight,gate=boarding(h);
  if(dist(p,gate)<.32){
    v.interrupt(p);p.aboard=true;
    Object.assign(p,gate,{y:h.y});
    phase(h,'board');return;
  }
  if(p.route.length)return;
  if(!h.search){
    task.tries++;
    h.search=approach(map,p,gate,v.spacing,v.residents);
  }
  const next=h.search.next();
  if(!next.done)return;
  h.search=null;
  if(!next.value||task.tries>5){
    h.failed.add(p.id);release(h,v);return;
  }
  p.route=[gate,...next.value.route];
  p.remaining=0;
}
function fly(h,dt,day,v){
  const p=h.pilot,m=h.ship,at=m.position;
  const heading=()=>Math.PI/2+m.rotation.y;
  let t;
  switch(h.phase){
    case 'board':
    case 'exit':{
      const enter=h.phase==='board';
      t=clamp(h.time/1.28);
      const u=enter?t:1-t;
      Object.assign(p,{x:h.x+3,y:h.y+1.42*clamp((u-.36)*2.5),z:h.z+5.4*(1-u),action:'walk'});
      face(p,enter?Math.PI:0,dt);p.stride+=dt*6;
      if(t===1){
        if(!enter){release(h,v);return;}
        p.action='steer';p.elapsed=0;p.remaining=999;
        phase(h,day?'rise':'exit');
      }
      return;
    }
    case 'rise':
      t=clamp(h.time/5);
      at.y=mix(h.y,h.altitude,ease(t));
      if(!day){phase(h,'land');h.time=5*(1-t);}
      else if(t===1)phase(h,'cruise');
      break;
    case 'cruise':{
      const a=h.time*.29,rx=h.radius,rz=h.sign*rx*.67;
      at.set(h.x+rx*Math.sin(a),h.altitude+2.3*Math.sin(2*a),h.z+rz*(1-Math.cos(a)));
      m.rotation.y=-Math.atan2(rz*Math.sin(a),rx*Math.cos(a));
      if(!day){
        h.start=at.clone();h.yaw=m.rotation.y;
        phase(h,'return');
      }
      break;
    }
    case 'return':{
      // Approach from the stern side of the mooring, tangent to both headings.
      t=clamp(h.time/6);
      const s=1-t,a=h.start,b=3*t*s*s*h.radius*.64;
      at.set(mix(a.x,h.x,ease(t))+b*Math.cos(h.yaw)-3*s*t*t*h.radius*.49,
        mix(a.y,h.altitude,ease(t)),mix(a.z,h.z,ease(t))-b*Math.sin(h.yaw));
      const dx=6*t*s*(h.x-a.x)+3*s*(1-3*t)*h.radius*.64*Math.cos(h.yaw)-3*t*(2-3*t)*h.radius*.49;
      const dz=6*t*s*(h.z-a.z)-3*s*(1-3*t)*h.radius*.64*Math.sin(h.yaw);
      const d=-Math.atan2(dz,dx)-m.rotation.y;
      m.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*7);
      if(t===1)phase(h,'land');
      break;
    }
    case 'land':
      t=clamp(h.time/5);
      at.set(h.x,mix(h.altitude,h.y,ease(t)),h.z);
      m.rotation.y*=Math.max(0,1-dt*6);
      if(t===1){m.rotation.y=0;phase(h,'exit');}
      break;
  }
  p.x=at.x+3*Math.cos(m.rotation.y);p.y=at.y+1.42;p.z=at.z-3*Math.sin(m.rotation.y);
  p.elapsed+=dt;face(p,heading(),dt);
}

// Both the outline preview and confirmation pass the snapped footprint
// through this test. Include the short approach ramp as well as the pier.
export function portConflict(port,house){
  const x=house.x-port.x,z=house.z-port.z-2;
  const [w,d]=house.half,W=12.45,D=10.45;
  if(house.form?.type==='round'){
    const a=Math.max(0,Math.abs(x)-W),b=Math.max(0,Math.abs(z)-D);
    return a*a+b*b<w*w;
  }
  const c=Math.cos(house.yaw),s=Math.sin(house.yaw),C=Math.abs(c),S=Math.abs(s);
  return Math.abs(x)<W+C*w+S*d&&Math.abs(z)<D+S*w+C*d&&
    Math.abs(x*c-z*s)<w+W*C+D*S&&Math.abs(x*s+z*c)<d+W*S+D*C;
}
export function createAirports(T,scene,light,terrain,beds,v,clock){
  const ports=new Map(),land=terrain.blocks.surfaceHeight;
  let fleet,world,version=0,tip,warning='',warnUntil=0;
  function level(x,z){
    let y=land(x,z+12)+1.46;
    for(let i=-12;i<=12;i+=6)for(let j=-8;j<=8;j+=4)y=Math.max(y,land(x+i,z+j)+.48);
    return y;
  }
  function setHeight(h){
    h.y=level(h.x,h.z);
    h.dock.position.set(h.x,h.y,h.z);
    h.dock.children[0].scale.y=Math.max(.34,h.y-land(h.x,h.z+12));
  }
  function altitude(h){
    let top=h.y+54;
    for(const b of beds.sheds.records){
      if(dist(h,b)<h.radius*2+42)
        top=Math.max(top,(b.baseWorld??land(b.x,b.z))+(b.form?.wall||20)+(yun?palaceRise(b.form):b.form?.roof||0)+12);
    }
    if(ranges)for(const [x,z,r,height] of crest){
      if(Math.abs(x-h.x)<h.radius+r+18&&Math.abs(z-h.z-h.sign*h.radius*.67)<h.radius*.67+r+12)
        top=Math.max(top,land(x,z)+height+12);
    }
    if(elf)for(const t of terrain.groveTrees||[]){
      const reach=t.r+56;
      if(Math.abs(t.x-h.x)<h.radius+reach&&Math.abs(t.z-h.z-h.sign*h.radius*.67)<h.radius*.67+reach)
        top=Math.max(top,land(t.x,t.z)+t.height+15);
    }
    for(const [x,z,r,y] of terrain.yunPeaks||terrain.grovePeaks||[]){
      if(Math.abs(x-h.x)<h.radius+r+16&&Math.abs(z-h.z-h.sign*h.radius*.67)<h.radius*.67+r+16)
        top=Math.max(top,y+18);
    }
    terrain.sky?.flightBounds((x,z,r,y)=>{
      if(Math.abs(x-h.x)<h.radius+r+18&&Math.abs(z-h.z-h.sign*h.radius*.67)<h.radius*.67+r+18)
        top=Math.max(top,y+24);
    });
    return Math.max(top,throne?126:elf?108:76);
  }
  const bank={
    give(list){
      fleet??=airFleet(T,light,dwarf);
      for(const r of list){
        const {x,z}=r,dock=fleet.dock(),ship=fleet.ship(),y=level(x,z);
        dock.position.set(x,y,z);ship.position.copy(dock.position);
        scene.add(dock,ship);
        const lane=[0,1,2,3].find(i=>![...ports.values()].some(h=>h.lane===i))??0;
        const h={x,z,y,dock,ship,lane,sign:z>(throne?202:elf?163:112)?-1:1,radius:(throne?79:elf?75:55)+lane*6,
          failed:new Set(),retry:0,phase:'waiting',time:0};
        setHeight(h);h.altitude=altitude(h)+lane*32;
        ports.set(r,h);version++;
      }
    },
    drop(list){
      for(const r of list){
        const h=ports.get(r);if(!h)continue;
        if(h.manual)v.walk.exit();
        release(h,v);scene.remove(h.dock,h.ship);h.ship.material.dispose();ports.delete(r);version++;
      }
    },
    take(test){const list=[...ports.keys()].filter(test);this.drop(list);return list;}
  };
  function sample(x,z){
    for(const h of ports.values()){
      const dx=Math.abs(x-h.x),dz=z-h.z;
      if(dx<=12&&Math.abs(dz)<=8)return {platform:true,y:h.y};
      if(dx<6&&dz>8&&dz<=12)return {platform:true,y:mix(h.y,land(x,h.z+12),(dz-8)/4)};
    }
  }
  function blocked(x,z){
    for(const h of ports.values()){
      const u=x-h.x,w=z-h.z;
      if((u+9)**2+(w-5.2)**2<10||Math.abs(Math.abs(u)-10.6)<1.1&&Math.abs(w)<7.6)return true;
    }
    return false;
  }
  function overlap(x,z,r=0){
    for(const h of ports.values())if(Math.abs(x-h.x)<12+r&&Math.abs(z-h.z)<10+r)return true;
    return false;
  }
  function conflict(house){
    for(const p of ports.values())if(portConflict(p,house))return true;
    return false;
  }
  function valid(x,z){
    if(ports.size>=4)return elf?'每座岛可建四座星风港':'每座岛可建四座飞艇港';
    if(elf&&terrain.groveTrees?.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+43))return '翼帆需要净空，请避开灵树的树冠';
    if(overlap(x,z,26))return '请给相邻飞艇留出起降空间';
    const y=level(x,z),map=v.navigation();
    for(let i=-12;i<=12;i+=3)for(let j=-8;j<=12;j+=4){
      const u=x+i,w=z+j;
      if(terrain.sky?.blocked(u,w)||terrain.edge(u,w)<1.7||terrain.water.at(u,w)<1.3||terrain.runoff.depthAt(u,w)>.45||terrain.bridges?.sample(u,w))
        return '请选一块远离岸边和桥面的陆地';
      if(land(u,w)>y-.06||land(u,w)<y-8||j===12&&Math.abs(i)<=6&&y-land(u,w)>4.4)return '地势起伏太大，换块平缓的空地';
      if(!map.clear(u,w,null,true))return '避开岩石、围栏、树木和建筑';
    }
    if(beds.sheds.records.some(b=>insideHouse(b,x,z,18))||
      beds.wood.scan((a,b,t)=>Math.abs(x-a)<19+t.foot&&Math.abs(z-b)<11+t.foot).length||
      beds.stones.scan((a,b,t)=>Math.abs(x-a)<16+t.rock.reach&&Math.abs(z-b)<10+t.rock.reach).length)
      return '飞艇上方需要净空，请避开树冠、山岩和屋檐';
    return '';
  }
  function status(){
    if(!ports.size)return nocturne?'在平地建一座鸦翼港，居民入夜后会自动登艇。':elf?'在平地建一座星风港，精灵白天会驾驶翼帆飞船。':'在平地建一座飞艇港，白天居民会自动登艇。';
    const day=flyTime(clock());
    const labels=[...ports.values()].map(h=>h.phase!=='waiting'?phases[h.phase]:!day?(nocturne?'白昼停泊':'夜间停泊'):
      !v.residents.size?'请先放置一位居民':h.obstructed?'入口不通，请疏通道路':phases.waiting);
    return [...new Set(labels)].join(' · ');
  }
  let marker,shortcut;
  function clearPreview(){preview(null);}
  function preview(hit){
    if(!hit){if(marker)marker.visible=false;warnUntil=0;info();return;}
    const {x,z}=hit,err=valid(x,z);
    if(!marker){
      const shader=new T.ShaderMaterial({
        transparent:true,depthWrite:false,side:T.DoubleSide,
        uniforms:{ok:{value:0},uPass:light.uniforms.uPass},
        vertexShader:`varying vec2 st;
          void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 st;uniform float ok,uPass;
          void main(){
            if(uPass>.5)discard;
            vec2 q=abs(st-.5)*vec2(24.,16.);
            float r=length(q);
            float a=max(step(11.6,q.x),step(7.6,q.y));
            if(abs(r-5.5)<.17||max(q.x,q.y)<2.8&&min(q.x,q.y)<.18)a=1.;
            gl_FragColor=vec4(mix(vec3(1.,.19,.1),vec3(.29,1.,.67),ok),.23+a*.65);
          }`
      });
      marker=new T.Mesh(new T.PlaneGeometry(24,16),shader);
      marker.name='Airfield site';marker.rotation.x=-Math.PI/2;
      scene.add(marker);
    }
    marker.position.set(x,Math.max(level(x,z),land(x,z)+.24),z);
    marker.visible=true;marker.material.uniforms.ok.value=err?0:1;
    warning=err||'点击绿色区域建造';warnUntil=performance.now()+700;info();
  }
  function info(){
    if(!tip)return;
    if(shortcut)shortcut.hidden=!ports.size;
    const text=(performance.now()<warnUntil?warning:status())+(nocturne?'\n18:00 出航 · 06:00 返航 · 橡皮擦拆港':'\n06:00 出航 · 18:00 返航 · 橡皮擦拆港');
    if(tip.textContent!==text)tip.textContent=text;
  }
  function near(p,r=14){
    if(!p)return;
    for(const h of ports.values())if(dist(p,h)<r&&Math.abs(h.y-p.y)<6)return h;
  }
  function recall(h){
    if(!h||h.manual)return;
    h.called=true;
    if(h.phase==='approach')release(h,v);
  }
  function board(h,p){
    if(!h||h.manual||h.pilot&&h.pilot!==p||!portsHas(h))return;
    const control=helm(h,airspace(terrain,beds,h));
    h.manual=control;h.called=false;p.aboard=true;
    phase(h,'manual');return control;
  }
  function portsHas(h){return [...ports.values()].includes(h);}
  function landPlayer(h,p){
    h.manual=null;h.called=false;
    release(h,v);h.retry=5;
    Object.assign(p,boarding(h),{y:h.y,aboard:false});
  }
  function takeControls(camera,controls){
    if(!v.walk||v.walk.person||!ports.size)return;
    const h=[...ports.values()].sort((a,b)=>dist(a,controls.target)-dist(b,controls.target))[0];
    clearPreview();
    // Swap into the actual resident at the wheel without moving the ship.
    if(h.phase==='cruise'||h.phase==='rise'){
      const p=h.pilot,task=p.flight;
      h.pilot=null;p.flight=null;p.aboard=false;
      if(!v.walk.embark(h,p)){p.flight=task;p.aboard=true;h.pilot=p;}
    }else{
      recall(h);
      v.walk.embark(h);
    }
  }
  function step(dt,map,night){
    if(!ports.size){world=null;if(tip?.isConnected)info();return;}
    const day=flyTime(clock())&&!night;
    for(const h of ports.values()){
      if(h.manual)continue;
      if(world!==map){
        setHeight(h);
        if(!h.pilot?.aboard){
          h.ship.position.y=h.y;h.altitude=altitude(h)+h.lane*32;
          h.search=null;h.failed.clear();h.retry=0;
          if(h.pilot)h.pilot.flight.tries=0;
        }
      }
      const close=near(v.walk?.person,19)===h;
      if(!close)h.called=false;
      const service=day&&!h.called;
      h.time+=dt;
      if(h.pilot?.aboard)h.ship.material.uniforms.propAngle.value+=dt*7.4;
      if(h.pilot&&(!v.residents.has(h.pilot)||h.pilot.hidden||((!service||close)&&!h.pilot.aboard)))release(h,v);
      if(!h.pilot){
        if(service&&!close&&map&&(h.retry-=dt)<=0)recruit(h,v,map);
      }else if(h.phase==='approach')walkToDock(h,dt,v,map);
      else fly(h,dt,service,v);
    }
    world=map;
    if(tip?.isConnected)info();
  }
  addEventListener('cottage-reset',()=>bank.drop([...ports.keys()]));
  return {ports,near,recall,board,landPlayer,takeControls,preview,clearPreview,blocked,sample,step,status,overlap,conflict,valid,get version(){return version;},
    bind(el,button){tip=el;shortcut=button;info();},
    place(log,r){log.give(bank,[r]);},
    build(log,hit){
      const {x,z}=hit;clearPreview();
      const err=valid(x,z);
      if(err){warning=err;warnUntil=performance.now()+2450;info();return;}
      const site={x,z};this.place(log,site);warnUntil=0;info();return site;
    },
    erase(log,x,z){
      const r=[...ports.keys()].find(p=>Math.abs(p.x-x)<12.5&&Math.abs(p.z-z)<10);
      if(!r)return false;
      log.take(bank,p=>p===r);info();return true;
    }
  };
}
