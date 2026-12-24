import {isPlatform,platformSurfaces} from './architecture.js';
import {insideHouse} from './house-joins.js';
import {pierCenters} from './house-builder.js';
import {passVisitor} from './walker-space.js';
import {createVillagerModel} from './villager-model.js';
import {homeRoutes} from './home-routes.js';
import {doorRange,stepHeight,porchLength} from './house-walk.js';
import {createHomeLife} from './home-life.js';
import {elf,capital} from './elf.js';
import {vigil,elvenRoute} from './elf-life.js';

import {carved,cliffSolid} from './cliff-city.js';
import {throne,ranges,ridgeBlocks,monuments,stalls as traders,rounds} from './throne.js';
import {brook,square,stalls,outing,lampRows,brookPaving} from './willowbrook.js';
import {flightSchedule} from './yun-flight.js';
import {bedFinder} from './night-beds.js';
import {nightRounds,mealDelay} from './night-rounds.js';
import {nocturne} from './night-map.js';
import {yun} from './yun-map.js';
const limit=yun||nocturne?48:capital?40:brook?36:24, spacing=2.4;
export {limit as villagerLimit};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const close=(a,b,r)=>(a.x-b.x)**2+(a.z-b.z)**2<r*r;
const pastimes=['flowers','water','tree','fire','view'];
const breaks=elf?['read','harp','stretch','snack','meditate']:['read','stretch','snack'];
const directions=Array.from({length:8},(_,i)=>[Math.round(Math.sin(i*Math.PI/4)),Math.round(Math.cos(i*Math.PI/4))]);

// Only sample terrain near a resident. Invalidate these shared cells when a
// brush changes the island, including undo, instead of rescanning every frame.
export function walkingMap(terrain,beds){
  const cells=new Map(),obstacles=new Map(),flowers=new Map(),trees=new Map(),buildings=new Map(),steps=new Map();
  // Integer bin coordinates on every island span a few hundred cells.
  const pack=(i,j)=>j*65536+i;
  const bucket=(x,z)=>pack(Math.floor(x/5),Math.floor(z/5));
  // Broad phase for every player substep and resident path query. Keep
  // exact tests below, including round/rotated footprints and sloped stairs.
  function index(grid,x,z,rx,rz,item){
    for(let i=Math.floor((x-rx)/5);i<=Math.floor((x+rx)/5);i++){
      for(let j=Math.floor((z-rz)/5);j<=Math.floor((z+rz)/5);j++){
        const key=pack(i,j);
        if(!grid.has(key))grid.set(key,[]);
        grid.get(key).push(item);
      }
    }
  }
  function block(x,z,r,growth=false){index(obstacles,x,z,r,r,{x,z,r,growth});}
  for(const [x,z,r] of terrain.yunStops||[])block(x,z,r);
  if(throne){
    for(const [x,z,r] of monuments)block(x,z,r);
    for(const [x,z] of traders)block(x,z,5.2);
    if(ranges){
      for(const [x,z,r] of ridgeBlocks)block(x,z,r);
      for(const x of [385,417])block(x,140,2.2);
    }else{
    for(let x=180;x<=300;x+=10)block(x,19,16);
    for(const s of [-1,1]){
      for(let i=0;i<9;i++)block(240+s*(137+i*7),69+i*7,17);
      for(let i=0;i<6;i++){
        block(240+s*(80+i*6),69+i*8,13);
        block(240+s*(140+i*10),308-i*7,12);
      }
      for(let i=3;i<=6;i++)block(240+s*i*23,20+i*i*1.17,20);
      block(401+s*16,140,2.2);
    }
    }
    for(const sign of [-1,1]){
      block(240+sign*16,285,6);
      for(const z of [81,96,111,126,141])block(240+sign*13,z,1.95);
    }
  }
  if(brook){
    block(square.x,square.z,square.r+.7);
    for(const [x,z] of stalls)block(x,z,4.95);
    for(const z of lampRows)for(const x of [232,248])block(x,z,1.3);
  }
  if(elf){
    for(const t of terrain.groveTrees||[])block(t.x,t.z,t.r+1.15);
    for(const [x,z] of terrain.groveFair||[])block(x,z,4.7);
    for(const [x,z] of terrain.groveLamps||[])block(x,z,1.11);
    for(const [x,z] of terrain.groveDeer||[])block(x,z,2);
    for(const [x,z,r] of terrain.groveCrests||[])block(x,z,r);
  }
  for(const tree of beds.wood.scan(()=>true)){
    const [x,,z]=tree.root,r=tree.foot*.68+1.2;
    block(x,z,r,true);
    const reach=r+4.8;
    for(let i=Math.floor((x-reach)/5);i<=Math.floor((x+reach)/5);i++){
      for(let j=Math.floor((z-reach)/5);j<=Math.floor((z+reach)/5);j++){
        trees.set(pack(i,j),{x,z,reach});
      }
    }
  }
  for(const {rock} of beds.stones.scan(()=>true))block(rock.x,rock.z,rock.reach*(rock.kind?.92:.78)+1.05);
  for(const [p,r] of beds.cores.scan(()=>true))block(p[0],p[2],r*.58+.9,true);
  for(const fire of beds.fires.records)block(fire.x,fire.z,fire.foot+1.2);
  for(const d of beds.sheds.doors.flat()){
    if(!d.run)continue;
    const mid=(d.run+1.7)/2,r=(d.half??d.width)+1.1;
    index(steps,d.x+d.nx*mid,d.z+d.nz*mid,Math.abs(d.nx)*mid+r,Math.abs(d.nz)*mid+r,d);
  }
  const empty=[];
  // Ground-level decks extend the walkable land even over pond water.
  const decks=new Map();
  const batch=beds.sheds.walkBatch?.();
  for(const [i,m] of (batch?.models||[]).entries()){
    const h=batch.shown[i];
    for(const [x,z,r] of m.buttresses||empty)block(x,z,r);
    if(h.form.support||h.form.stilts)continue;
    for(const a of m.mounts||[]){
      if(!isPlatform(a.item.kind))continue;
      for(const deck of platformSurfaces(h,a)){
        const {x,z,dx,dz,width,stair}=deck,length=deck.length+(stair?.run||0);
        index(decks,x+dx*length/2,z+dz*length/2,Math.abs(dx)*length/2+width,Math.abs(dz)*length/2+width,deck);
      }
    }
  }
  const span=(x,z)=>{
    const deck=terrain.airports?.sample(x,z);if(deck)return deck;
    const high=terrain.highWalk?.sample(x,z);if(high)return high;
    const bridge=terrain.bridges?.sample(x,z);
    if(bridge)return bridge;
    for(const d of decks.get(bucket(x,z))||empty){
      const u=x-d.x,v=z-d.z,t=u*d.dx+v*d.dz;
      const side=u*d.dz-v*d.dx;
      if(t<0||Math.abs(side)>d.width)continue;
      if(t<=d.length)return d;
      const k=d.stair;
      if(k&&t<=d.length+k.run&&Math.abs(side-k.u)<=k.half)
        return {platform:true,y:d.y-k.drop*(t-d.length)/k.run};
    }
  };
  // Follow a ramp through the tread noses so the eye does not bump up and
  // down every step. The handrails use the same width and remain solid.
  const ground=(x,z)=>span(x,z)?.y??landHeight(x,z);
  function landHeight(x,z){
    const y=terrain.blocks.surfaceHeight(x,z);
    if(brook)return y+brookPaving(x,z);
    if(terrain.yunStairs)for(const {a,b,w,n,axis=320} of terrain.yunStairs){
      if(z>=a&&z<=b&&Math.abs(x-axis)<w)
        return y+.23+Math.max(0,(terrain.blocks.surfaceHeight(axis,a)-terrain.blocks.surfaceHeight(axis,b))*.5/n);
    }
    // Match the two carved flights. Taper the noses into the landings.
    if(throne&&Math.abs(x-240)<12&&z>=74&&z<=153){
      const t=Math.min(1,(z-74)/2,(153-z)/2,Math.abs(z-119));
      return y+t*.69;
    }
    if(capital&&Math.abs(x-320)<8.5)for(const {a,b,w,n} of terrain.groveStairs||[]){
      if(z>=a&&z<=b&&Math.abs(x-320)<w)
        return y+.23+Math.max(0,(terrain.blocks.surfaceHeight(320,a)-terrain.blocks.surfaceHeight(320,b))*.5/n);
    }
    return y;
  }
  function height(x,z){
    return withSteps(x,z,ground(x,z));
  }
  function withSteps(x,z,y){
    for(const d of steps.get(bucket(x,z))||empty){
      const {along,side}=doorRange(d,{x,z});
      if(along>=0&&along<=d.run+.48&&Math.abs(side)<(d.half??d.width))
        return stepHeight(d,along,y);
    }
    return y;
  }
  for(const house of beds.sheds.shown??beds.sheds.records){
    if(house.form?.support)continue;
    const rise=house.form?.stilts||0;
    const floor=rise?(house.baseWorld??rise+Math.max(ground(house.x,house.z),...house.corners.map(([x,z])=>ground(x,z)))):0;
    const extent=Math.hypot(...house.half)+2.4;
    index(buildings,house.x,house.z,extent,extent,{house,clearance:rise?floor-8.7:-Infinity});
    if(!rise)continue;
    const c=Math.cos(house.yaw),s=Math.sin(house.yaw);
    for(const [x,z] of pierCenters(house.form))block(house.x+x*c+z*s,house.z-x*s+z*c,2.8);
  }
  for(const fence of beds.fences.records){
    const {posts,links}=beds.fences.laid(fence);
    posts.forEach((a,i)=>{
      if(!a)return;
      const b=posts[(i+1)%posts.length];
      const r=fence.style==='stone'?2.15:1.65;
      if(!b||!links[i]){block(a.x,a.z,r);return;}
      // A continuous capsule prevents slipping between samples on a long,
      // oblique rail. An open arch has no link and keeps its two posts.
      const dx=b.x-a.x,dz=b.z-a.z;
      index(obstacles,a.x+dx/2,a.z+dz/2,Math.abs(dx)/2+r,Math.abs(dz)/2+r,
        {x:a.x,z:a.z,r,dx,dz,len2:dx*dx+dz*dz});
    });
  }
  for(const flower of beds.discs.scan(()=>true)){
    const [x,,z]=flower.stem.root;
    flowers.set(bucket(x,z),{x,z});
  }
  const dryLand=(x,z)=>terrain.edge(x,z)>1.65&&terrain.water.at(x,z)>1.25;
  const shallow=(x,z)=>terrain.runoff.depthAt(x,z)<.55;
  function clear(x,z,except=null,trim=false,onDeck){
    if(terrain.sky?.blocked(x,z)||terrain.airports?.blocked(x,z))return false;
    if(carved&&cliffSolid(x,z,.72))return false;
    const key=bucket(x,z);
    for(const p of obstacles.get(key)||empty){
      let dx=x-p.x,dz=z-p.z;
      if(p.len2){
        const t=Math.max(0,Math.min(1,(dx*p.dx+dz*p.dz)/p.len2));
        dx-=t*p.dx;dz-=t*p.dz;
      }
      if(dx*dx+dz*dz<p.r*p.r){
        // Plants trimmed by the deck mask must not leave invisible colliders.
        if(p.growth&&(trim||(onDeck??span(x,z))||(steps.get(key)||empty).some(d=>{
          const {along,side}=doorRange(d,{x,z});
          return along>=0&&along<d.run+1.7&&Math.abs(side)<=(d.half??d.width)+.58;
        })))continue;
        return false;
      }
    }
    for(const {house,clearance} of buildings.get(key)||empty){
      if(house!==except&&insideHouse(house,x,z,1.65)&&(clearance===-Infinity||height(x,z)>clearance))return false;
    }
    return true;
  }
  function passable(x,z,deck){
    if(deck?deck.rail:!dryLand(x,z))return false;
    for(const d of steps.get(bucket(x,z))||empty){
      const {along,side}=doorRange(d,{x,z});
      if(along>0&&along<d.run-.1&&Math.abs(Math.abs(side)-(d.half??d.width))<.5)return false;
    }
    return clear(x,z,null,false,!!deck);
  }
  function cell(i,j){
    const key=pack(i,j);
    let p=cells.get(key);
    if(p===undefined){
      const x=i*spacing,z=j*spacing,deck=span(x,z);
      p=passable(x,z,deck)?{x,z,i,j,y:withSteps(x,z,deck?.y??landHeight(x,z)),
        deck:!!deck,road:!!deck||terrain.trail.at(x,z)<0}:null;
      cells.set(key,p);
    }
    // Brush changes and moving bridges invalidate the navigation grid.
    // Runoff alone can change between queries, so sample that live.
    return p&&(p.deck||shallow(p.x,p.z))?p:null;
  }
  function interest(p){
    for(const fire of beds.fires.records){
      if(distance(p,fire)<fire.foot+4.5)return {action:'fire',target:fire};
    }
    if(terrain.water.at(p.x,p.z)<4.8){
      for(const [dx,dz] of directions){
        const x=p.x+dx*4.8,z=p.z+dz*4.8;
        if(terrain.water.at(x,z)<0&&terrain.edge(x,z)>0)return {action:'water',target:{x,z}};
      }
    }
    const flower=flowers.get(bucket(p.x,p.z));
    if(flower&&distance(p,flower)<3.5)return {action:'flowers',target:flower};
    const tree=trees.get(bucket(p.x,p.z));
    if(tree&&close(p,tree,tree.reach))return {action:'tree',target:tree};
    if(terrain.edge(p.x,p.z)<6){
      for(const [dx,dz] of directions){
        const x=p.x+dx*6,z=p.z+dz*6;
        if(terrain.edge(x,z)<0)return {action:'view',target:{x,z}};
      }
    }
    return null;
  }
  function open(x,z){
    const deck=span(x,z);
    return passable(x,z,deck)&&(!!deck||shallow(x,z));
  }
  // A destination can be open while the line leading up to it nicks a
  // pillar or a narrow railing. Check the actual approach, not just halfway.
  function approach(a,b){
    if(terrain.bridges?.crossesRail?.(a,b))return false;
    const dx=b.x-a.x,dz=b.z-a.z;
    const count=Math.max(2,Math.ceil(Math.hypot(dx,dz)/.29));
    for(let i=1;i<count;i++)if(!open(a.x+dx*i/count,a.z+dz*i/count))return false;
    return true;
  }
  function connected(a,b){
    if(nocturne){
      const bit=1<<((b.i-a.i+1)*3+b.j-a.j+1);
      if(a.checkedEdges&bit)return !!(a.openEdges&bit);
      const valid=edgeOpen(a,b),back=1<<((a.i-b.i+1)*3+a.j-b.j+1);
      a.checkedEdges|=bit;b.checkedEdges|=back;
      if(valid){a.openEdges|=bit;b.openEdges|=back;}
      return valid;
    }
    return edgeOpen(a,b);
  }
  function edgeOpen(a,b){
    if(Math.abs(a.y-b.y)>1.65){
      // The coarser resident grid may cross several treads in one stride.
      // Verify the same small steps as walking, still rejecting a side drop.
      const nearStair=p=>steps.has(bucket(p.x,p.z))||brook&&brookPaving(p.x,p.z)||
        throne&&Math.abs(p.x-240)<12&&p.z>=74&&p.z<=153;
      if(!nearStair(a)&&!nearStair(b)&&!((yun||nocturne)&&((span(a.x,a.z)||span(b.x,b.z))||terrain.yunStairs?.some(({a:start,b:end,w,axis=320})=>Math.abs(a.x-axis)<w+2&&a.z>start-3&&a.z<end+3)))&&!span(a.x,a.z)?.platform&&!span(b.x,b.z)?.platform)return false;
      let previous=a.y;
      for(let i=1;i<=10;i++){
        const x=a.x+(b.x-a.x)*i/10,z=a.z+(b.z-a.z)*i/10,y=height(x,z);
        if(!open(x,z)||Math.abs(y-previous)>1.12)return false;
        previous=y;
      }
    }
    if(a.i!==b.i&&a.j!==b.j&&(!cell(a.i,b.j)||!cell(b.i,a.j)))return false;
    return nocturne?approach(a,b):!terrain.bridges?.crossesRail?.(a,b)&&open((a.x+b.x)/2,(a.z+b.z)/2);
  }
  return {canSpeak:approach,cell,height,ground,interest,open,connected,clear,crossesRail:terrain.bridges?.crossesRail,approach:nocturne?approach:null,
    headroom:(x,z)=>span(x,z)?.covered?2.05:Infinity,dry:(x,z)=>!!span(x,z)||dryLand(x,z)&&shallow(x,z)};
}

export function createVillagers(T,scene,light,terrain,beds,overview,canvas){
  const draw=createVillagerModel(T,scene,light,terrain,limit);
  const residents=new Set();
  const lights=new Map(),inhabited=new Set(),opening=new Set(),departures=new Set();
  let map=null,doors=null,routes=null,night=false,replan=false,planningBudget=0,meetIn=0;
  const life=createHomeLife(beds.sheds,residents);
  const roundsAtNight=nocturne?nightRounds(terrain,residents):null;
  const swords=yun?flightSchedule(terrain,beds,residents,interrupt):null;
  const hotNoon=()=>!night&&light.uniforms?.uSeasons?.value.y>.55&&
    beds.sheds.villageTime.y>=600&&beds.sheds.villageTime.y<970;
  let lunchRoutes,bedRoutes,lodgings,newRoutes=false;
  function cancelWalk(p){
    p.route=[];
    p.goal=null;
  }
  function invalidate(){
    map=null;
    routes=null;
    lodgings=lunchRoutes=bedRoutes=null;
    for(const person of residents){
      leavePair(person);
      cancelWalk(person);
      person.retry=0;
      person.checked=false;
      if(person.trip?.phase==='return')person.trip=null;
    }
  }
  addEventListener('cottage-stroke',event=>{if(event.detail!=='villager')invalidate();});
  addEventListener('cottage-history-change',invalidate);
  // The grove rebuilds on the frame after a brush stroke, when paths may
  // already have been sampled against the old trees, stalls or lanterns.
  let yunStops,groveTrees,groveFair,groveLamps,groveDeer,groveCrests,groveKey='';
  function refreshGrove(){
    if(yunStops===terrain.yunStops&&groveTrees===terrain.groveTrees&&groveFair===terrain.groveFair&&
       groveLamps===terrain.groveLamps&&groveDeer===terrain.groveDeer&&groveCrests===terrain.groveCrests)return;
    ({yunStops,groveTrees,groveFair,groveLamps,groveDeer,groveCrests}=terrain);
    const key=JSON.stringify([yunStops,groveTrees,groveFair,groveLamps,groveDeer,groveCrests]);
    if(map&&key!==groveKey)invalidate();
    groveKey=key;
  }
  const bank={
    give(list){for(const p of list)residents.add(p);},
    drop(list){for(const p of list){leavePair(p);residents.delete(p);}},
    take(test){
      const taken=[...residents].filter(p=>test(p.x,p.z,p));
      bank.drop(taken);
      return taken;
    }
  };
  function occupied(point,except,radius){
    for(const p of residents)if(p!==except&&!p.hidden&&!p.aboard&&close(point,p,radius))return true;
    return false;
  }
  function blocksExit(p,next){
    for(const q of departures){
      if(distance(next,q)<4.2&&(next.x-p.x)*(p.x-q.x)+(next.z-p.z)*(p.z-q.z)<-1e-6)return true;
    }
    return false;
  }
  function obstructed(p,next){
    // Keep the landing clear during the morning rush. If two walkers do
    // get too close, always allow steps that increase their separation.
    const closer=(q,r)=>distance(next,q)<r&&distance(next,q)<distance(p,q);
    if(blocksExit(p,next))return true;

    const personalSpace=p.flight?.tries>=2?1.55:2.95;
    for(const q of residents)if(q!==p&&!q.hidden&&!q.aboard&&!q.swordFlight&&closer(q,personalSpace))return true;
    return false;
  }
  function giveWay(p,next){
    for(const q of residents){
      if(q===p||q.hidden||distance(next,q)>=2.9||distance(next,q)>=distance(p,q))continue;
      if(q.trip?.phase==='enter'||q.trip?.phase==='exit')return true;
      // At a merge, the shorter remaining route has priority. Break ties
      // consistently so two walkers never both wait for the other to move.
      if(q.trip?.phase==='return'&&(q.route.length<p.route.length||
          (q.route.length===p.route.length&&q.id<p.id)))return true;
    }
    return false;
  }
  function nearby(origin,reach,approach=null){
    const i=Math.round(origin.x/spacing),j=Math.round(origin.z/spacing);
    for(let ring=0;ring<=reach;ring++){
      let best=null;
      for(let a=-ring;a<=ring;a++)for(let b=-ring;b<=ring;b++){
        if(Math.max(Math.abs(a),Math.abs(b))!==ring)continue;
        const node=map.cell(i+a,j+b);
        if(node&&(!approach||approach(origin,node))&&!blocksExit(origin,node)&&!occupied(node,origin,3.15)&&(!best||distance(node,origin)<distance(best,origin)))best=node;
      }
      if(best)return best;
    }
  }
  function act(p,action,seconds,target){
    p.action=action;p.elapsed=0;p.remaining=p.duration=seconds;
    if(target)p.facing=Math.atan2(target.x-p.x,target.z-p.z);
    if(action==='water'&&(light.uniforms.uFreeze?.value??0)<.45)terrain.water.drop(target.x,target.z,1.65,light.uniforms.uTime.value);
  }
  // Encounters interrupt a walk, but the two destinations stay reserved.
  // Both people share a clock and release each other on edits or removal.
  function leavePair(p){
    if(!p.pair)return;
    for(const q of residents){
      if(q!==p&&q.pair===p.pair){q.pair=null;act(q,'idle',.18);break;}
    }
    p.pair=null;
    act(p,'idle',.18);
  }
  let social;
  function meet(){
    const ready=p=>!p.aboard&&!p.swordFlight&&!p.moonDuty&&!p.emberPose?.offering&&!p.hidden&&!p.trip&&!p.pair&&!p.flight&&!p.talking&&!p.controlled&&p.cooldown<=0&&
      (p.action==='walk'||p.action==='idle'||(p.action==='wave'&&p.elapsed>.75)||
        (p.elapsed>1.6&&p.remaining<1.8))&&map.open(p.x,p.z);
    for(const a of residents){
      if(!ready(a))continue;
      for(const b of residents){
        if(b===a||!ready(b)||!close(a,b,9)||close(a,b,5.1)||Math.abs(a.y-b.y)>1.6)continue;
        const middle={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
        // Don't stop the traffic at a crowded junction or talk through a fence.
        if(routes.entries.some(e=>close(e.porch,middle,6))||
           [...residents].some(q=>q!==a&&q!==b&&!q.hidden&&close(q,middle,8.5)))continue;
        if(![.25,.5,.75].every(t=>map.open(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)))continue;
        const [first,second]=b.flower&&!a.flower?[b,a]:[a,b];
        const repeat=first.lastPartner===second.id;
        const kind=first.flower&&!(second.garland>0)?'gift':
          repeat?(first.lastMeeting==='dance'?'chat':'dance'):
          Math.random()<(social?.kin(first,second) ? .1:.38)?'dance':'chat';
        const duration=kind==='dance'?5.4:kind==='chat'&&social?7.8:kind==='chat'?5.8:4.6;
        const pair={first:first.id,dx:second.x-first.x,dz:second.z-first.z,dy:second.y-first.y};
        for(const [p,q] of [[first,second],[second,first]]){
          p.pair=pair;p.lastPartner=q.id;p.lastMeeting=kind;
          p.cooldown=duration+12+Math.random()*10+(repeat?8:0);
          act(p,kind,duration,q);
        }
        if(kind!=='dance')social?.meet(first,second,kind);
        break;
      }
    }
  }
  function replay(log,change){
    if(change.remove!=null){
      log.take(bank,(_x,_z,p)=>p.id===change.remove);
      return;
    }
    const person={...change,angle:.65,facing:.65,stride:0,route:[],y:0,hidden:false,
      recent:[],cooldown:.8,favourite:pastimes[change.id%pastimes.length]};
    act(person,'wave',1.15+(person.id%23)*.023);
    log.give(bank,[person]);
  }
  function pick(hit){
    const ray=new T.Ray(new T.Vector3(...hit.ray.slice(0,3)),new T.Vector3(...hit.ray.slice(3)));
    const point=new T.Vector3();
    let selected=null,closest=Infinity;
    for(const p of residents){
      if(p.hidden||p.flight)continue;
      for(const y of [1.7,4,6.1]){
        point.set(p.x,p.y+y,p.z);
        const d=ray.distanceSqToPoint(point);
        if(d<5.76&&d<closest){selected=p;closest=d;}
      }
    }
    return selected;
  }
  function click(log,hit,id,remove){
    const selected=pick(hit);
    if(selected){
      if(remove){
        const change={remove:selected.id};
        replay(log,change);
        return change;
      }
      if(selected.flight)return;
      leavePair(selected);
      selected.cooldown=Math.max(selected.cooldown,2);
      act(selected,'wave',1.8);
      selected.facing=Math.atan2(-hit.ray[3],-hit.ray[5]);
      return;
    }
    if(remove||residents.size>=limit)return;
    map??=walkingMap(terrain,beds);
    if(!map.dry(hit.x,hit.z))return;
    const node=nearby(hit,2);
    if(!node)return;
    const change={id,x:node.x,z:node.z};
    replay(log,change);
    return change;
  }
  // Score the whole outing. Two walkers can use the same path, but avoid
  // choosing the same patch of ground even before either has arrived.
  function destination(p){
    if(p.moonDuty)return p.moonDuty.stops[p.moonDuty.stage];
    if(elf)return (!night||p.patrol)&&elvenRoute(p,beds.sheds.villageTime?.y??700);
    return (throne||brook)&&!night&&(throne?rounds:outing)(p,beds.sheds.villageTime.y);
  }
  function plan(p){
    const start=nearby(p,1);
    if(!start)return;
    const others=[...residents].filter(q=>q!==p&&!q.hidden);
    const crowded=others.filter(q=>close(q,p,13)).length>=2;
    // When carrying a flower, look for someone to give it to. Occasionally
    // cross a neighbour's route for a chat, without forming a new crowd.
    const friends=!night&&!crowded&&p.cooldown<=1&&(p.flower||Math.random()<.55)
      ?others.filter(q=>!q.trip&&!q.pair&&q.cooldown<=2&&close(p,q,35)&&
        (!p.flower||!(q.garland>0))&&(!q.goal||close(p,q.goal,34))):[];
    const friend=(social&&friends.filter(q=>q.id!==p.lastPartner&&!q.talking&&!q.flight&&!q.swordFlight&&!q.aboard&&!q.controlled)
      .sort((a,b)=>social.kin(p,b)-social.kin(p,a))[0])??friends.find(q=>q.id!==p.lastPartner)??friends[0];
    const meetingPoint=friend&&(friend.goal||friend);
    const explore=crowded||Math.random()<.30;
    const dest=destination(p);
    const reach=explore||friend||p.moonDuty?13:10;
    const queue=[{node:start,parent:null,cost:0,roads:0}],seen=new Set([start]);
    let best=null,score=-Infinity;
    for(let i=0;i<queue.length;i++){
      const entry=queue[i],a=entry.node;
      if(i>0){
        if(a.visit===undefined)a.visit=map.interest(a);
        const activity=a.visit?.action;
        const fresh=activity&&!p.recent.some(v=>v.action===activity);
        const bonus=fresh&&!explore?13+(activity===p.favourite?4:0):0;
        let value=bonus+Math.min(distance(a,p),explore?29:16)*.52+
          Math.min(6,entry.roads)*.72+Number(a.road)*3+Math.random()*5;
        if(meetingPoint&&close(a,meetingPoint,8.4)&&!close(a,meetingPoint,6.2)&&
           !others.some(q=>q!==friend&&(close(a,q,11)||(q.goal&&close(a,q.goal,11))))){
          value+=p.flower?36:26;
        }
        if(p.moonDuty)value+=3.4*(distance(p,dest)-distance(a,dest));
        else if(dest)value+=Math.min(27,(distance(p,dest)-distance(a,dest))*.98);
        if(activity&&!fresh)value-=5;
        if(fresh&&activity==='tree'&&hotNoon())value+=19;
        if(fresh&&activity==='fire'&&light.uniforms?.uSeasons?.value.w>.6)value+=11;
        if(p.recent.some(v=>close(v,a,13)))value-=11;
        if(routes.entries.some(e=>close(e.porch,a,6)))value-=14;
        for(const q of others){
          const goal=q.goal;
          if(close(q,a,4.6)||(goal&&close(goal,a,6))){value=-Infinity;break;}
          if(close(q,a,12))value-=7;
          if(goal&&close(goal,a,14))value-=9;
          if(activity==='fire'&&(goal?.visit?.target===a.visit.target||q.atFire===a.visit.target))value-=16;
        }
        if(value>score){best=entry;score=value;}
      }
      if(entry.cost>=reach)continue;
      for(const [dx,dz] of directions){
        const b=map.cell(a.i+dx,a.j+dz);
        if(!b||seen.has(b)||occupied(b,p,3.3)||!map.connected(a,b))continue;
        if(blocksExit(a,b))continue;
        seen.add(b);
        queue.push({node:b,parent:entry,cost:entry.cost+1,roads:entry.roads+Number(b.road)});
      }
    }
    p.goal=best?.node;
    for(let entry=best;entry;entry=entry.parent)p.route.push(entry.node);
    if(p.route.length&&distance(p,start)<.2)p.route.pop();
  }
  function arrive(p){
    if(p.moonDuty){
      p.goal=null;
      roundsAtNight.arrive(p,act);
      return;
    }
    const dest=destination(p);
    const visit=dest&&close(dest,p.goal,16)&&!p.recent.slice(0,2).some(q=>q.action===dest.action)
      ?{action:dest.action,target:dest.face??dest}:p.goal.visit;
    p.goal=null;
    let action=visit?.action??breaks[(p.pauseIndex??=Math.floor(Math.random()*breaks.length))];
    if(elf&&action==='water'&&p.recent[0]?.action!=='meditate')action='meditate';
    if(elf&&action==='tree'&&!hotNoon()&&p.recent[0]?.action!=='pray')action='pray';
    if(elf&&action==='view'&&p.recent[0]?.action!=='watch')action='watch';
    if(!visit)p.pauseIndex=(p.pauseIndex+1)%breaks.length;
    p.recent.unshift({x:p.x,z:p.z,action});
    if(p.recent.length>3)p.recent.pop();
    if(action==='flowers')p.flower=true;
    if(action==='fire')p.atFire=visit.target;
    const resting=action==='tree'&&hotNoon();
    const ritual=elf&&['harp','meditate','watch','pray'].includes(action);
    act(p,resting?'shade':action,ritual?6.4:resting?6+Math.random()*4:action==='read'?5.5:2.8+Math.random()*1.6,visit?.target);
  }
  function headHome(p,dayVisit=false){
    if(newRoutes)return true;
    let start=map.cell(Math.round(p.x/spacing),Math.round(p.z/spacing));
    if(!start||map.approach&&!map.approach(p,start))start=nearby(p,1,map.approach);
    const booking=!dayVisit&&lodgings;
    let path=booking?lodgings.find(p,start):(dayVisit?lunchRoutes:bedRoutes||routes).find(start);
    const reserved=!!(booking&&path);
    if(!dayVisit&&(bedRoutes||lodgings)&&path===null)path=routes.find(start);
    if(path===undefined)return true; // Continue the shared search next frame.
    if(dayVisit){
      p.visitIn=nocturne?mealDelay(p,true):23+p.id%13;
      if(!path||!life.available(path.entry.door))return false;
      cancelWalk(p);
    }else p.checked=true;
    if(!path)return false;
    const entry=routes.entries.find(e=>e.door===path.entry.door)??path.entry;
    p.trip={phase:'return',entry,t:0,dayVisit,reserved};
    p.route=[path.entry.porch];
    const steps=[];
    for(let link=path;link;link=link.next)steps.push(link.node);
    p.route.push(...steps.reverse());
    if(distance(p,start)<.2)p.route.pop();
    p.remaining=0;
    return false;
  }
  function doorway(p,dt){
    const trip=p.trip;
    // Rebind by building identity after a move, path edit, or undo.
    if(!routes.entries.includes(trip.entry)){
      const old=trip.entry.door;
      const same=routes.entries.filter(e=>e.door.home===old.home);
      trip.entry=same.sort((a,b)=>distance(a.door,old)-distance(b.door,old))[0];
      if(!trip.entry){
        p.trip=null;p.hidden=true;p.checked=false;p.retry=0;
        return false;
      }
    }
    const {door,porch}=trip.entry;
    if(trip.phase==='return'){
      if(!night&&!trip.dayVisit){p.trip=null;p.route=[];act(p,'idle',.2);return false;}
      if(p.route.length)return false;
      for(const q of residents)if(q!==p&&q.trip?.entry===trip.entry&&
          (q.trip.phase==='enter'||q.trip.phase==='exit'))return true;
      trip.phase='enter';
      p.angle=p.facing=Math.atan2(-door.nx,-door.nz);
    }
    if(trip.phase==='inside'){
      inhabited.add(door.home);
      if(life.stay(p,dt,night,inhabited)){
        p.action=trip.indoor?.action||'idle';
        return true;
      }
      for(const q of residents)if(q!==p&&q.trip?.entry===trip.entry&&
          (q.trip.phase==='exit'||q.trip.phase==='enter'))return true;
      // Fan out beyond the threshold if someone stops on the path.
      trip.offset=0;
      if(occupied(porch,p,3.1)){
        trip.wait=(trip.wait||0)+dt;
        if(trip.wait<.45)return true;
        for(const offset of [3.4,-3.4]){
          const x=porch.x+door.nz*offset,z=porch.z-door.nx*offset;
          if(!occupied({x,z},p,3.1)&&map.open(x,z)&&map.open(x-door.nz*offset*.5-door.nx*1.7,z+door.nx*offset*.5-door.nz*1.7)&&
              Math.abs(map.height(x,z)-porch.y)<1.5){trip.offset=offset;break;}
        }
        if(!trip.offset&&trip.wait<1.6)return true;
      }
      trip.phase='exit';trip.t=0;trip.indoor=null;
      p.angle=p.facing=Math.atan2(door.nx,door.nz);
    }
    const outgoing=trip.phase==='exit';
    if(outgoing)inhabited.add(door.home);
    opening.add(door);
    if(door.swing<.96){
      if(!outgoing)act(p,'idle',.2);
      return true;
    }
    // Cross the threshold along the wall normal, rising onto the doorstep.
    const run=porchLength(door);
    trip.t=Math.min(1,trip.t+dt*6.5/Math.hypot(run+1.65,door.drop||0));
    const t=outgoing?trip.t:1-trip.t,d=-1.65+(run+1.65)*t;
    p.hidden=false;p.action='walk';p.stride+=dt*8.8;
    const ramp=Math.max(0,(d-1.5)/(run-1.5)),side=outgoing?trip.offset*ramp:0;
    p.x=door.x+door.nx*d+door.nz*side;p.z=door.z+door.nz*d-door.nx*side;
    p.y=door.run?stepHeight(door,d,map.ground(p.x,p.z)):door.y+(porch.y-door.y)*ramp;
    if(trip.t===1){
      if(outgoing){
        p.trip=null;p.checked=false;p.visitIn=nocturne?mealDelay(p,false):46+p.id%26;act(p,'idle',.18);
      }else{
        p.hidden=true;trip.phase='inside';inhabited.add(door.home);
      }
    }
    return true;
  }
  function stepPerson(p,dt,walk){
    if(p.emberPose?.offering){p.elapsed+=dt;return;}
    if(p.controlled&&walk?.attached){walk.move(dt,map);return;}
    if(nocturne&&terrain.highWalk?.escort?.(p,dt))return;
    if(p.trip&&doorway(p,dt))return;
    if(p.hidden&&p.retry>0){p.retry-=dt;return;}
    if(p.hidden||!map.open(p.x,p.z)){
      p.trip=null;p.checked=false;
      const safe=nearby(p,16);
      p.hidden=!safe;
      if(!safe){if(p.controlled)walk.exit();p.retry=1;return;}
      leavePair(p);
      p.x=safe.x;p.z=safe.z;cancelWalk(p);
      act(p,'idle',.32);
    }
    if(p.controlled){walk.move(dt,map);return;}
    if(!night)p.checked=false;
    if(p.talking&&!p.flight&&!p.trip){
      p.elapsed+=dt;
      if(p.action==='wave'&&p.elapsed>1.3)act(p,'idle',.3);
      p.y=map.height(p.x,p.z);
      return;
    }
    if(elf)p.patrol=night&&vigil(p,beds.sheds.villageTime?.y??0);
    if(night&&!(elf&&p.patrol)&&!p.flight&&!p.trip&&!p.checked&&headHome(p)){
      p.y=map.height(p.x,p.z);
      act(p,'idle',.1);return;
    }
    if(!night&&lunchRoutes&&!p.moonDuty&&!p.flight&&!p.trip&&!p.pair&&!p.talking){
      p.visitIn=(p.visitIn??(nocturne?mealDelay(p,true):3+p.id%12))-dt;
      if(p.visitIn<=0&&headHome(p,true))return;
    }
    p.elapsed+=dt;p.remaining-=dt;p.cooldown-=dt;
    if(p.pair&&p.action==='gift'&&p.elapsed>=p.duration*.5&&!p.pair.given){
      const partner=[...residents].find(q=>q!==p&&q.pair===p.pair);
      if(partner){
        p.pair.given=true;
        const giver=p.id===p.pair.first?p:partner;
        giver.flower=false;
        const receiver=p.id===p.pair.first?partner:p;
        receiver.garland=24;
      }
    }
    if(p.garland>0)p.garland-=dt;
    if(p.remaining<=0){
      p.pair=null;
      p.atFire=null;
      if(p.flight&&!p.route.length)act(p,'idle',.12);
      else if(!p.route.length&&p.goal)arrive(p);
      else if(!p.route.length&&planningBudget>0){
        planningBudget--;
        plan(p);
        if(!p.route.length)act(p,'idle',.55+Math.random()*.65);
      }
      const next=p.route.at(-1);
      if(next){
        const d=distance(p,next),step=Math.min(dt*(next.road?6.9:5.1),d);
        const t=step/(d||1),x=p.x+(next.x-p.x)*t,z=p.z+(next.z-p.z)*t;
        const sidestep=walk?.person&&!walk.attached?passVisitor(p,{x,z},walk.person,map):undefined;
        if(sidestep!==undefined){
          if(!sidestep){
            if(!p.trip&&!p.flight)cancelWalk(p);
            act(p,'idle',.24);
          }
        }else if(p.trip&&giveWay(p,{x,z})){
          // Queue on a shared path. The person closest to the front goes first.
          act(p,'idle',.1);
        }else if(!map.open(x,z)||(!p.trip&&obstructed(p,{x,z}))){
          if(p.trip){p.trip=null;p.checked=false;if(!nocturne)replan=true;}
          if(p.flight)p.flight.blocked=next;
          cancelWalk(p);act(p,'idle',.24+Math.random()*.48);
        }else{
          p.action='walk';p.facing=Math.atan2(next.x-p.x,next.z-p.z);
          p.stride+=step*1.36;p.x=x;p.z=z;
          if(d<.001||step===d)p.route.pop();
        }
      }
    }
    const da=p.facing-p.angle;
    p.angle+=Math.atan2(Math.sin(da),Math.cos(da))*Math.min(1,dt*9);
    p.y=map.height(p.x,p.z);
  }
  function interrupt(p){
    leavePair(p);
    cancelWalk(p);
    p.checked=false;p.atFire=null;p.cooldown=2;
    act(p,'idle',0);
  }
  return {click,replay,residents,pick,interrupt,spacing,life,swords,invalidate,
    setSocial(value){social=value;},
    navigation(){
      if(elf||yun||nocturne)refreshGrove();
      return map??=walkingMap(terrain,beds);
    },
    reset(){social?.reset();residents.clear();invalidate();draw(residents);},
    step(dt,dusk,indoors=false){
      // 'night' here is the rest period. Never invert the public lighting clock.
      if(nocturne)dusk=!dusk;
      if(elf||yun||nocturne)refreshGrove();
      if(night!==dusk){
        lodgings?.clear();
        for(const p of residents){
          leavePair(p);
          if(nocturne){
            p.skipBeds=null;
            if(dusk&&p.trip?.dayVisit&&p.trip.phase==='return')p.trip=null;
          }
          if(!p.trip&&!p.flight){cancelWalk(p);p.atFire=null;act(p,'idle',.12);}
        }
      }
      night=dusk;
      if(replan||doors!==beds.sheds.doors){
        replan=false;
        doors=beds.sheds.doors;invalidate();
      }
      inhabited.clear();opening.clear();departures.clear();
      if(residents.size||this.walk?.preview)map??=walkingMap(terrain,beds);
      this.updateTalk?.();
      social?.tick(indoors);
      terrain.airports?.step(dt,map,night);
      if(swords&&residents.size)swords.tick(dt,map,night);
      roundsAtNight?.tick(dt,night);
      if(residents.size){
        map??=walkingMap(terrain,beds);
        // Movement and collision must see new walls immediately. Give new
        // journeys their search budget on the following frame, after all
        // door approaches, links and furniture have been registered.
        newRoutes=!routes;
        if(newRoutes){
          routes=homeRoutes(map,doors.flat(),spacing,directions);
          const seats=life.entrances(false);
          if(seats.length)lunchRoutes=homeRoutes(map,seats,spacing,directions,routes);
          if(nocturne)lodgings=bedFinder(map,routes.entries,life,residents,directions);
          else{
            const beds=life.entrances(true);
            if(beds.length)bedRoutes=homeRoutes(map,beds,spacing,directions,routes);
          }
        }
        routes.beginFrame();
        if(night)lodgings?.beginFrame();
        lunchRoutes?.beginFrame();bedRoutes?.beginFrame();
        planningBudget=newRoutes?0:1;
        if(!night)for(const p of residents)if(p.trip)departures.add(p.trip.entry.porch);
        meetIn-=dt;
        if(!night&&meetIn<=0){meetIn=.25;meet();}
        for(const p of residents)if((!p.swordFlight||p.controlled)&&(!p.aboard||p.controlled)&&(!indoors||!p.controlled))stepPerson(p,dt,this.walk);
      }
      if(this.walk?.preview)this.walk.move(dt,map);
      for(const group of doors)for(const door of group){
        door.swing=opening.has(door)||door.playerOpen?Math.min(1,door.swing+dt*2.1):Math.max(0,door.swing-dt*1.65);
      }
      for(const id of inhabited)lights.set(id,Math.min(1,(lights.get(id)||0)+dt*1.7));
      for(const [id,value] of lights)if(!inhabited.has(id)){
        if(value<=dt*1.2)lights.delete(id);else lights.set(id,value-dt*1.2);
      }
      beds.sheds.updateHomes(lights);
      if(!indoors){
        draw(residents,this.walk?.camera||overview,canvas?.height);
        this.walk?.afterResidents?.(dt,map);
      }
    }
  };
}
