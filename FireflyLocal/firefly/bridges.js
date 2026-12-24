import {stoneViaduct} from './night-passages.js';
import {nocturne} from './night-map.js';
import {yun} from './yun-map.js';
import {cloudBridge} from './yun-passage.js';
import {elf,capital} from './elf.js';
import {viaduct} from './selene-bridges.js';
import {filigreeBridge} from './elven-craft.js';
import {houseGeometry} from './house-builder.js';
import {dwarf} from './dwarf.js';
import {insideHouse} from './house-joins.js';

const width=5.15;
const length=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
export function bridgeSpan({a,b,stone=false,royal=false,style},terrain){
  const width=royal?11:5.15;
  const len=length(a,b),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
  const land=terrain.blocks.surfaceHeight;
  // A trail is slightly recessed. Taking only its centre used to bury
  // the outer planks in the bank. Cap the lift so it cannot create a step.
  function sill(p){
    const y=land(p.x,p.z);
    let lip=y+.19;
    for(const offset of [-1,-.75,-.45,.45,.75,1]){
      const x=p.x-dz*offset*width,z=p.z+dx*offset*width;
      lip=Math.max(lip,land(x,z)+.06);
    }
    return Math.min(lip,y+(royal?.55:.823));
  }
  const start=sill(a),end=sill(b);
  let arch=Math.min(4.2,len*.087);
  // A sloping deck may run back into its higher bank several paces in.
  // Keep the end steps low, lift the continuous arch only where needed.
  const limit=Math.min(5.95,len*.093);
  if(limit>arch)for(const side of [-1,1]){
    for(const reach of [3,6,8,10]){
      const s=side<0?reach:len-reach,t=s/len;
      const line=start+(end-start)*t;
      for(const off of [-.88,0,.88]){
        const x=a.x+dx*s-dz*off*width,z=a.z+dz*s+dx*off*width;
        if(terrain.edge?.(x,z)<-.4)continue;
        const diff=land(x,z)+.045-line;
        arch=Math.min(limit,Math.max(arch,diff/(4*t*(1-t))));
      }
    }
  }
  if(nocturne&&len>60){
    // The high banks of the gorge can be much deeper than a pond margin.
    // Match the arch to the visible banks, skipping air in the crevasse.
    for(let i=1;i<48;i++){
      const t=i/48,u=t*len;
      for(const k of [-.78,0,.78]){
        const x=a.x+dx*u-dz*width*k,z=a.z+dz*u+dx*width*k;
        if(terrain.edge?.(x,z)<.25)continue;
        const diff=land(x,z)+.09-start-(end-start)*t;
        arch=Math.max(arch,Math.min(len*.108,diff/(4*t*(1-t))));
      }
    }
  }
  const level=s=>start+(end-start)*s/len+arch*4*s/len*(1-s/len);
  const point=(s,u,y)=>[a.x+dx*s-dz*u,y,a.z+dz*s+dx*u];
  const lip=.26,clearWidth=width-1.21,extent=width+.52;
  // Clip an entire navigation step to the two rail rectangles. A diagonal
  // endpoint can cut a corner too short for any fixed sample interval.
  function crossesRail(p,q){
    const s=(p.x-a.x)*dx+(p.z-a.z)*dz,t=(q.x-a.x)*dx+(q.z-a.z)*dz;
    if(Math.max(s,t)<=lip||Math.min(s,t)>=len-lip)return false;
    let l=0,h=1;
    if(Math.abs(t-s)>1e-10){
      const first=(lip-s)/(t-s),last=(len-lip-s)/(t-s);
      l=Math.max(0,Math.min(first,last));h=Math.min(1,Math.max(first,last));
    }
    const u=(p.z-a.z)*dx-(p.x-a.x)*dz,v=(q.z-p.z)*dx-(q.x-p.x)*dz;
    const m=u+v*l,n=u+v*h,lo=Math.min(m,n),hi=Math.max(m,n);
    return hi>clearWidth&&lo<=extent||lo< -clearWidth&&hi>=-extent;
  }
  function at(x,z){
    const s=(x-a.x)*dx+(z-a.z)*dz,u=Math.abs((z-a.z)*dx-(x-a.x)*dz);
    if(s< -1e-6||s>len+1e-6||u>extent)return null;
    const rail=u>clearWidth&&s>lip&&s<len-lip;
    return {s,u,y:level(s),rail};
  }
  return {width,royal,skySpan:!!(terrain.sky?.island(a.x,a.z)||terrain.sky?.island(b.x,b.z)),shore:terrain.edge,crossesRail,style:style||(stone?'moon':'root'),stone:stone||dwarf||nocturne,len,at,point,level,start,end,arch,land};
}

// All beams share the same curved centre line as navigation. Planks, ties,
// brass pin heads and masonry footings are emitted in a single static batch.
function build(span){
  if(nocturne)return stoneViaduct(span);
  if(yun)return cloudBridge(span);
  const {point,level,len,width}=span,quads=[];
  function box(a,b,u,w,lo,hi,kind=0,tone=0){
    const p=(s,x,h)=>point(s,x,level(s)+h);
    const ring=h=>[p(a,u-w/2,h),p(a,u+w/2,h),p(b,u+w/2,h),p(b,u-w/2,h)];
    const top=ring(hi),base=ring(lo);
    function face(points,shade){
      const [p,q,,r]=points,A=q.map((x,i)=>x-p[i]),B=r.map((x,i)=>x-p[i]);
      const n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];
      const size=Math.hypot(...n),s=Math.hypot(...A),t=Math.hypot(...B);
      quads.push({points,kind,normal:n.map(x=>x/size),tone:tone+shade,uv:[[0,0],[s,0],[s,t],[0,t]]});
    }
    face(top,.065);face([...base].reverse(),-.095);
    for(let i=0;i<4;i++){const j=(i+1)%4;face([base[i],base[j],top[j],top[i]],0);}
  }
  if(elf){
    const mesh=filigreeBridge(span,quads,box);
    if(capital)viaduct(span,quads,box);
    return mesh;
  }
  const boards=Math.ceil(len/1.62),posts=Math.ceil(len/7);
  for(let i=0;i<boards;i++){
    const a=i*len/boards,b=(i+1)*len/boards;
    if(span.stone){
      box(a,b,0,2*width,span.royal?-3.3:-1.2,0,dwarf?16:9,.08);
      if(span.royal){
        for(let k=-2;k<=2;k++)box(a+.025,b-.025,k*3.88,3.83,0,.064,16.22,.05+.09*Math.sin(i*31+k));
      }
      if(span.royal)for(const s of [-1,1]){
        const depth=4.2+27*Math.pow(Math.abs((a+b)/len-1),3);
        box(a,b,s*8,3.7,-depth,-1,16.22);
        box(a,b,s*9.86,.32,-depth-.04,-depth+.64,17.25);
        box(a,b,s*7.86,.34,0,.035,17.25);
        box(a,b,s*6.95,.17,0,.025,16.76);
      }
      for(const sign of [-1,1]){
        const u=sign*(width-.5),t=Math.abs((a+b)/len-1);
        box(a,b,u,1.23,-1.85-6*Math.pow(t,4),2.35,16,.015);
        box(a,b-.024,u,1.39,2.35,2.74,dwarf?17.25:20,.12);
        box(a,b-.02,u,1.49,-1.05,-.55,20,.035);
      }
      continue;
    }
    box(a,b-.036,0,2*width,-.52,0,0,.09+.048*Math.sin(i*31));
    for(const side of [-1,1]){
      const s=(a+b)*.5;
      box(s-.087,s+.087,side*3.81,.175,-.015,.027,18);
    }
  }
  for(const sign of [-1,1]){
    const u=sign*(width-.47);
    for(let i=0;i<=posts;i++){
      const a=len*i/posts,b=len*(i+1)/posts;
      const end=!i||i===posts;
      if(span.stone){
        if(!end&&i!==Math.floor(posts/2)&&(!span.royal||i%2))continue;
        if(span.royal){
          box(a-1.48,a+1.48,u,2.88,-4.7,6.78,16.12);
          for(const y of [-2.6,3.5,6.6])box(a-1.62,a+1.62,u,3.2,y,y+.53,17.25);
          box(a-.94,a+.94,u,1.88,7,9.37,17.4);
          box(a-1.4,a+1.4,u,2.8,9.37,9.91,17.25);
          continue;
        }
        box(a-.91,a+.91,u,1.69,-1.45,3.52,16);
        box(a-1,a+1,u,1.96,3.52,3.95,20,.15);
        box(a-.57,a+.57,u,1.14,3.95,4.39,18);
        box(a-.47,a+.47,u,.94,4.39,5.92,dwarf?17.4:19);
        box(a-.7,a+.7,u,1.4,5.92,6.26,18);
        box(a-.29,a+.29,u,.58,6.26,6.64,18);
        continue;
      }
      if(i<posts){
        box(a,b,sign*3.7,.78,-1.47,-.44,0,-.09);
        box(a,b,u,.41,1.24,1.61);
        box(a,b,u,.62,2.96,3.43,0,.11);
      }
      if(!(i%2)||end){
        const [x,,z]=point(a,sign*3.7,0);
        if(!span.skySpan||span.shore(x,z)>=0)box(a-.61,a+.61,sign*3.7,1.2,-9,-.85,9);
        else if(sign===1)box(a-.48,a+.48,0,9.37,-1.98,-1.25,0,-.13);
      }
      box(a-.4,a+.4,u,.8,-.84,end?4.27:3.88,0,-.045);
      box(a-.54,a+.54,u,1.08,end?4.08:3.68,end?4.4:3.97,0,.13);
      if(end){
        box(a-.39,a+.39,u,.78,4.4,5.56,19);
        box(a-.56,a+.56,u,1.12,5.54,5.8,18);
        box(a-.24,a+.24,u,.48,5.8,6.05,18);
      }
    }
  }
  return {quads};
}
export function createBridges(T,terrain,scene,material,beds,prepare){
  const records=new Set(),spans=new Map(),nearby=new Map();
  // The foot of a ramp and the outer rails count for collisions. Keep the
  // original span order wherever two such footprints meet.
  const bin=v=>Math.floor(v/32);
  function rebuildIndex(){
    nearby.clear();
    for(const [{a,b},span] of spans){
      const r=span.width+.53;
      const x0=bin(Math.min(a.x,b.x)-r),x1=bin(Math.max(a.x,b.x)+r);
      const z0=bin(Math.min(a.z,b.z)-r),z1=bin(Math.max(a.z,b.z)+r);
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        const key=z*65536+x;
        if(!nearby.has(key))nearby.set(key,[]);
        nearby.get(key).push(span);
      }
    }
  }
  let version=0,restoring=false,queued=false;
  const mesh=prepare(new T.Mesh(new T.BufferGeometry(),material));
  mesh.name='Lantern footbridges';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  function rebuild(){
    let changed=false;
    for(const r of spans.keys())if(!records.has(r)){spans.delete(r);changed=true;}
    for(const r of records){
      const before=spans.get(r),span=bridgeSpan(r,terrain);
      if(before&&before.start===span.start&&before.end===span.end&&before.len===span.len&&before.arch===span.arch&&before.style===span.style)continue;
      spans.set(r,span);changed=true;
    }
    if(!changed)return;
    version++;
    rebuildIndex();
    terrain.pondBridges?.sync(spans,width);
    if(restoring){queued=true;return;}
    geometry();
  }
  function geometry(){
    queued=false;
    const models=Array.from(spans.values(),build);
    mesh.geometry.dispose();
    // Deck height already includes the elevation at both ends.
    mesh.geometry=houseGeometry(T,models,models.map(()=>({x:-1e5,z:-1e5})));
    mesh.visible=!!models.length;
  }
  const bank={
    give(list){if(list.length){for(const r of list)records.add(r);rebuild();}},
    drop(list){if(list.length){for(const r of list)records.delete(r);rebuild();}},
    take(test){const list=[...records].filter(test);this.drop(list);return list;}
  };
  function sample(x,z){
    const candidates=nearby.get(bin(z)*65536+bin(x));
    if(!candidates)return null;
    for(const span of candidates){
      const hit=span.at(x,z);if(hit)return hit;
    }
    return null;
  }
  function crossesRail(a,b){
    if(!spans.size)return false;
    const x1=bin(Math.max(a.x,b.x)),z1=bin(Math.max(a.z,b.z));
    for(let z=bin(Math.min(a.z,b.z));z<=z1;z++)for(let x=bin(Math.min(a.x,b.x));x<=x1;x++){
      const list=nearby.get(z*65536+x);
      if(list)for(const span of list)if(span.crossesRail(a,b))return true;
    }
    return false;
  }
  function valid(a,b){
    if(!a||!b)return '选择两端陆地，可跨水面或云海';
    if(length(a,b)<10||length(a,b)>225)return '桥长需在 10 到 225 之间';
    if([a,b].some(p=>terrain.edge(p.x,p.z)<4||terrain.water.at(p.x,p.z)<1.8||terrain.runoff.depthAt(p.x,p.z)>.45))return dwarf?'把两端放在岸上，离熔岩稍远一点':'把两端放在岸上，离水边稍远一点';
    const {len,point,start,end,level,width}=bridgeSpan({a,b,royal:this?.style==='imperial'},terrain);
    if(Math.abs(start-end)>len*.36)return '落差过大，请拉长桥或建中转浮岛';
    const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
    function blocks(x,z,r){
      const t=Math.max(0,Math.min(len,(x-a.x)*dx+(z-a.z)*dz));
      return Math.hypot(x-a.x-t*dx,z-a.z-t*dz)<r+.5;
    }
    if(beds.wood.scan((x,z,t)=>blocks(x,z,t.foot*.68+1.2)).length||
       beds.stones.scan((x,z,{rock})=>blocks(x,z,rock.reach*.78+1.05)).length||
       beds.cores.scan((x,z,[,r])=>blocks(x,z,r*.58+.9)).length||
       beds.fires.records.some(f=>blocks(f.x,f.z,f.foot+1.2)))
      return '桥面有障碍，试试挪动桥头';
    for(let i=0;i<=Math.ceil(len);i++){
      const s=Math.min(i,len),[x,,z]=point(s,0,0);
      if(terrain.sky?.blocked(x,z)||terrain.highWalk?.sample(x,z))return '请避开造景或现有栈道';
      if(terrain.edge(x,z)>.35&&terrain.blocks.surfaceHeight(x,z)>level(s)+.1)return '桥面会穿过山坡，试试更高的起点';
      if(sample(x,z)||beds.sheds.records.some(h=>!h.form?.support&&insideHouse(h,x,z,width)))return '请避开房屋和已有的桥';
    }
    return '';
  }
  for(const name of ['cottage-stroke','cottage-history-change'])addEventListener(name,e=>{
    if(records.size&&(!e.detail||['soilblock','water','road','erase'].includes(e.detail)))rebuild();
  });
  addEventListener('cottage-reset',()=>bank.drop([...records]));
  function hit(ray){
    const [x,y,z,u,v,w]=ray;
    if(!records.size||v>=-.001)return;
    let best=null;
    for(const span of spans.values()){
      const h=Math.max(span.start,span.end)+span.arch+1;
      const start=Math.max(0,(h-y)/v),end=(Math.min(span.start,span.end)-1-y)/v;
      for(let t=start;t<=end;t+=1.25){
        const q=span.at(x+t*u,z+t*w);
        if(q&&Math.abs(q.y-y-t*v)<1.3&&(!best||t<best.t)){
          best={x:x+t*u,y:q.y,z:z+t*w,t,ray};break;
        }
      }
    }
    return best;
  }
  return {sample,crossesRail,records,valid,hit,
    // A replay still needs every span immediately for collision, water and
    // undo, but the combined railings and piers only need one GPU upload.
    restoreBatch(value){restoring=value;if(!value&&queued)geometry();},
    get version(){return version;},rail:(x,z)=>sample(x,z)?.rail,
    place(log,data){log.give(bank,[data]);},
    erase(log,x,z){const r=[...records].find(r=>spans.get(r).at(x,z));if(r)log.take(bank,p=>p===r);return !!r;}
  };
}

export function bridgeBrush(canvas,camera,controls,locate,tools,tip,enabled){
  const info=nocturne?'拖动或依次点选两端陆地，建造尖拱石桥。橡皮擦可拆桥。':yun?'点选两端陆地，也可跨过云海连接两峰。橡皮擦可拆桥。':elf?'从一岸拖到另一岸架桥。也可依次点两岸，橡皮擦可拆桥。':dwarf?'从一岸拖到另一岸造石桥，也可依次点两岸。橡皮擦可拆桥。':'点两岸跨水或跨空架桥。橡皮擦可拆桥。';
  tip.textContent=info;
  const guide=document.createElement('div');
  guide.style.cssText='position:fixed;z-index:4;height:8px;pointer-events:none;transform-origin:0 50%;border:2px solid #462e39;border-radius:8px;';
  guide.hidden=true;document.body.append(guide);
  let anchor,press;
  function clear(){
    if(press)controls.enabled=press.enabled;
    anchor=press=null;guide.hidden=true;tip.textContent=info;
  }
  function preview(e){
    if(!anchor)return;
    const p=camera.position.clone().set(anchor.x,anchor.y,anchor.z).project(camera);
    const x=(1+p.x)*innerWidth/2,y=(1-p.y)*innerHeight/2,dx=e.clientX-x,dy=e.clientY-y;
    const err=tools.bridges.valid(anchor,locate(e));
    Object.assign(guide.style,{top:y-5+'px',left:x+'px',width:Math.hypot(dx,dy)+'px',
      transform:'rotate('+Math.atan2(dy,dx)+'rad)',background:err?'#ef907a':'#cbea9d'});
    guide.hidden=false;tip.textContent=err||'松开或点按落桥 · 右键取消';
  }
  const xy=p=>({x:p.x,z:p.z});
  canvas.addEventListener('pointerdown',e=>{
    if(!enabled())return;
    if(e.button===2){clear();return;}
    if(e.button!==0||!e.isPrimary)return;
    e.stopImmediatePropagation();
    const hit=locate(e);
    if(!hit)return;
    press={id:e.pointerId,x:e.clientX,y:e.clientY,second:!!anchor,enabled:controls.enabled};
    controls.enabled=false;canvas.setPointerCapture(e.pointerId);
    anchor??={...xy(hit),y:hit.y??0};
    tip.textContent='选择另一岸 · 右键取消';
  },true);
  canvas.addEventListener('pointermove',preview);
  canvas.addEventListener('pointerup',e=>{
    if(press?.id!==e.pointerId)return;
    const tap=!press.second&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<5;
    controls.enabled=press.enabled;press=null;
    if(tap)return;
    const b=locate(e),err=tools.bridges.valid(anchor,b);
    if(err){clear();tip.textContent=err;return;}
    tools.workBridge.commit({tool:'bridge',seed:Math.floor(Math.random()*2**31),bridgeSite:{a:xy(anchor),b:xy(b),...(nocturne?{style:'gothic',stone:true,royal:tools.bridges.style==='imperial'}:yun?{style:tools.bridges.style||'white',royal:tools.bridges.style==='imperial',stone:tools.bridges.style!=='rope'}:elf?{style:tools.bridges.style||'moon'}:{})}});
    clear();
  });
  canvas.addEventListener('pointercancel',clear);
  return clear;
}
