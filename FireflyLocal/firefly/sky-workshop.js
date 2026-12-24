import {survey,validateSite,isLand,outboard,floating,local,project,pad,scenery,solid,reserved,distanceToLine} from './sky-parcels.js';
import {skyStone} from './sky-stone.js';
import {insideHouse} from './house-joins.js';
const {abs,max,hypot,PI,cos,sin}=Math;
const tau=PI*2;
export function skyWorkshop(T,terrain,scene,land,material,prepare,garden,grass){
  const build=skyStone(T,terrain,scene,land,material,prepare),sites=new Map(),lands=new Set();
  const {beds}=garden,grid=new Map();
  const key=(x,z)=>Math.floor(x/48)+65536*Math.floor(z/48);
  const none=[];
  function nearby(x,z){return grid.size?grid.get(key(x,z))||none:none;}
  function reindex(){
    grid.clear();
    for(const s of sites.values()){
      const r=s.reach+12;
      for(let u=Math.floor((s.x-r)/48);u<=Math.floor((s.x+r)/48);u++)
        for(let v=Math.floor((s.z-r)/48);v<=Math.floor((s.z+r)/48);v++){
          const k=u+v*65536;
          if(!grid.has(k))grid.set(k,[]);
          grid.get(k).push(s);
        }
    }
  }
  function island(x,z,buffer=0){
    if(!lands.size)return;
    for(const s of nearby(x,z))if(s.form&&abs(x-s.x)<s.reach+buffer&&abs(z-s.z)<s.reach+buffer&&s.edge(x,z)>=-buffer)return s;
  }
  const blocked=(x,z)=>nearby(x,z).some(s=>solid(s,x,z));
  function raised(x,z){
    let top=-Infinity;
    for(const s of nearby(x,z)){
      const d=hypot(x-s.x,z-s.z);
      if(s.form){if(s.edge(x,z)>-11)top=max(top,s.height(x,z)+terrain.blocks.elevation.at(x,z)+16);}
      else top=max(top,(s.base??s.p.y)+s.p.size*scenery[s.p.kind][2]+11-max(0,d-s.r)*2);
    }
    return top;
  }
  function flightBounds(visit){
    for(const s of sites.values()){
      const top=s.form?s.p.y+1+terrain.blocks.elevation.peak:
        (s.base??s.p.y)+s.p.size*scenery[s.p.kind][2];
      visit(s.x,s.z,s.form?s.reach:s.r,top);
    }
  }
  let revision=0;
  const refresh=()=>{for(const s of sites.values())s.update();};
  function changed(){
    revision++;reindex();terrain.runoff?.invalidate();
  }
  const bank={
    give(items){
      for(const p of items){
        if(sites.has(p))continue;
        const s=survey(p);
        s.dispose=build(s);
        sites.set(p,s);if(s.form)lands.add(s);
      }
      if(items.length)changed();
    },
    drop(items){
      for(const p of items){
        const s=sites.get(p);if(!s)continue;
        s.dispose();sites.delete(p);lands.delete(s);
      }
      if(items.length)changed();
    },
    take(test){const a=[...sites.keys()].filter(test);this.drop(a);return a;}
  };
  function replay(log,p){
    if(p.remove){
      log.take(beds.lawn,(_x,_z,b)=>b.skyRoot===p.remove);
      log.take(bank,item=>item.id===p.remove);return;
    }
    if(!Number.isSafeInteger(p.id)||p.id<=0||!validateSite(p)||[...sites.keys()].some(item=>item.id===p.id))return;
    log.give(bank,[p]);
    if(!isLand(p.kind)){
      if(!outboard(p.kind)){
        const r=sites.get(p).r;
        log.take(beds.lawn,(x,z)=>{
          const [a,b]=local(p,x,z);
          if(p.kind==='falls')return b>-10&&b<3&&abs(a)<3.1*p.size;
          if(p.kind==='gate')return abs(b)<2.75*p.size&&abs(a)<r;
          return hypot(a,b)<r*(p.kind==='pavilion'?.92:1);
        },[p.x,p.z,r+12]);
      }
      return;
    }
    const s=sites.get(p),grow=garden.grow(p.id),leaves=[];
    const stride=max(1.94,s.r/21);
    for(let i=-s.reach;i<s.reach;i+=stride)for(let j=-s.reach;j<s.reach;j+=stride){
      const x=s.x+i+grow.rnd.range(-.65,.65),z=s.z+j+grow.rnd.range(-.65,.65);
      if(s.edge(x,z)<.55)continue;
      grass(grow,leaves,x,z,grow.rnd.range(.73,1.08),grow.rnd()<.04);
    }
    for(const b of leaves)b.skyRoot=p.id;
    log.give(beds.lawn,leaves);
  }
  function overlaps(x,z,r){
    return beds.sheds.records.some(h=>insideHouse(h,x,z,r))||
      beds.fires.records.some(h=>hypot(h.x-x,h.z-z)<r+2)||
      beds.wood.scan((u,v,t)=>hypot(u-x,v-z)<r+t.foot*.55,[x,z,r+28]).length||
      beds.stones.scan((u,v,t)=>hypot(u-x,v-z)<r+t.rock.reach*.7,[x,z,r+18]).length||
      terrain.airports?.overlap(x,z,r);
  }
  function obstacle(x,z,r){
    for(const {a,b,royal} of terrain.bridges?.records||[])if(distanceToLine(x,z,[a.x,a.z],[b.x,b.z])<r+(royal?12:6))return true;
    for(const s of sites.values())if(!s.form&&hypot(x-s.x,z-s.z)<r+s.r+.55)return true;
    return false;
  }
  function check(p){
    if(!validateSite(p))return '请选择合适的高度';
    const s=survey(p),{x,z,r}=s,k=p.kind,b=terrain.box;
    const reach=outboard(k)?280:pad-10;
    if(x-r<b.x0-reach||x+r>b.x1+reach||z-r<b.z0-reach||z+r>b.z1+reach)return '已到建造边界，请靠近群岛';
    if(floating(k)){
      const test=(a,c,space)=>{
        if(terrain.edge(a,c)>-space)return '请移到空中，与岸边留点距离';
        if(reserved(a,c,space)||terrain.highWalk?.sample(a,c))return '请避开山峰和悬空通道';
        if(obstacle(a,c,space))return '请避开已有的桥和景观';
      };
      // Small adjacent isles and narrow bridges may fit entirely between two rings.
      for(const q of sites.values())if(s.edge(q.x,q.z)>-(q.form?3:q.r+1))return '请避开已有的浮岛和景观';
      const issue=test(x,z,r*.4);
      if(issue)return issue;
      for(let j=0;j<56;j++){
        const a=j*tau/56;
        for(const f of [.55,1]){
          const [u,v]=s.form?s.point(a,f):project(p,r*cos(a)*f,r*sin(a)*f);
          if(abs(u-(b.x0+b.x1)*.5)>(b.x1-b.x0)*.5+reach||abs(v-(b.z0+b.z1)*.5)>(b.z1-b.z0)*.5+reach)return '已到建造边界，请靠近群岛';
          const issue=test(u,v,3.5);
          if(issue)return issue;
        }
      }

    }else{
      if(k!=='falls'&&(terrain.edge(x,z)<r*.91||terrain.water.at(x,z)<.6))return '请放在足够宽的陆地上';
      if(overlaps(x,z,r*.82)||obstacle(x,z,r*.84)||terrain.highWalk?.sample(x,z))return '位置被占用，请避开树木、建筑或桥面';
      if(k!=='falls')for(let i=0;i<12;i++){
        const a=i*tau/12,u=x+r*.8*cos(a),v=z+r*.8*sin(a);
        if(terrain.edge(u,v)<.1||abs(terrain.blocks.surfaceHeight(u,v)-p.y)>1.9)return '请选择较平整的空地';
      }
    }
    return '';
  }
  function canRemove(s){
    if(!s.form)return '';
    const at=(x,z)=>s.edge(x,z)>-1.2;
    for(const other of sites.values())if(other!==s&&at(other.x,other.z))return '先用拆除工具移走岛上的造景';
    for(const {a,b} of terrain.bridges.records)if(at(a.x,a.z)||at(b.x,b.z))return '请先用橡皮擦拆除连接桥';
    const people=window.cottage?.tools.villagers.residents||[];
    if([...people].some(v=>at(v.x,v.z)))return '岛上还有居民，请先移走';
    if(beds.sheds.records.some(h=>at(h.x,h.z))||beds.fires.records.some(h=>at(h.x,h.z))||
      beds.fences.records.some(f=>beds.fences.laid(f).posts.some(q=>q&&at(q.x,q.z)))||
      ['wood','stones','cores','plants','discs'].some(k=>beds[k].scan(at,[s.x,s.z,s.reach]).length)||
      terrain.airports?.overlap(s.x,s.z,s.reach))return '请先清理岛上的建筑和植被';
    if(terrain.blocks.elevation.onSite(at))return '请先撤销岛上的堆土';
    for(let i=-s.reach;i<s.reach;i+=2)for(let j=-s.reach;j<s.reach;j+=2){
      const x=s.x+i,z=s.z+j;
      if(at(x,z)&&(terrain.water.at(x,z)<0||terrain.trail.at(x,z)<0||terrain.runoff?.depthAt(x,z)>.05))return '请先清理水面和小路';
    }
    return '';
  }
  function lip(hit){
    if(!hit)return;
    const {x,z}=hit,edge=terrain.edge;
    const d=edge(x,z);
    if(d>21)return;
    let best=25,a=0;
    for(let i=0;i<36;i++){
      const t=tau*i/36;
      for(let n=1;n<best;n++){
        if(edge(x+sin(t)*n,z+cos(t)*n)<.1){best=n;a=t;break;}
      }
    }
    if(best>=25)return;
    const u=x+(best-1)*sin(a),v=z+(best-1)*cos(a);
    return {x:u,z:v,angle:a,y:terrain.blocks.surfaceHeight(u,v)};
  }
  function target(ray){
    let found,near=Infinity;
    for(const s of sites.values()){
      const h=s.base??s.p.y;
      const t=(h-ray[1])/ray[4],x=ray[0]+t*ray[3],z=ray[2]+t*ray[5];
      if(t>0&&t<near&&s.edge(x,z)>=-1){found=s;near=t;}
    }
    if(sites.size){
      const rc=new T.Raycaster(new T.Vector3(...ray.slice(0,3)),new T.Vector3(...ray.slice(3)),0,near);
      for(const s of sites.values())if(!s.form&&(s.item||s.waterfall)){
        const hit=rc.intersectObject(s.item||s.waterfall,false)[0];
        if(hit&&hit.distance<near){near=hit.distance;found=s;}
      }
    }
    return found;
  }
  for(const name of ['cottage-stroke','cottage-history-change','cottage-ready'])addEventListener(name,refresh);
  return {sites,lands,flightBounds,replay,check,canRemove,target,lip,raised,blocked,island,obstacle,refresh,
    get revision(){return revision;},reset:()=>bank.drop([...sites.keys()])};
}
