import {flights,toss} from './night-map.js';
import {memorials,lanternPosts,fountain} from './night-town.js';
import {joinery,arch,ironTorch,shade,STONE,GOLD,IRON,VOTIVE,ash,plinth,slate,lead,brass,bone,merlot,ruby,opal,candle,tau} from './night-masonry.js';
import {insideHouse} from './house-joins.js';

const {cos,sin,max,abs,ceil,hypot}=Math,sides=[-1,1];
function local(x,y,z,yaw=0){
  const c=cos(yaw),s=sin(yaw);
  return (a,b,d)=>[x+a*c+d*s,y+b,z+d*c-a*s];
}
// Only follow an actual public road. Erasing, flooding or building over
// the lane removes the affected monuments from the visual and walking maps.
function streetStairs(terrain,free){
  const result=[],height=terrain.blocks.surfaceHeight;
  for(const [axis,a,b,top,base,w] of flights){
    const n=ceil((top-base)/.925),length=(b-a)/n,ys=[];
    for(let i=0;i<=n;i++){
      const z=a+length*i,y=height(axis,z);
      if(!free(axis,z,w*.58)||terrain.trail.at(axis,z)>.24||
          abs(y-(top+(base-top)*i/n))>2.25||
          sides.some(s=>abs(y-height(axis+w*.82*s,z))>1.35))break;
      ys.push(y+.23);
    }
    if(ys.length===n+1)result.push({a,b,w,n,ys,axis});
  }
  return result;
}
function royalSteps(ink,s,stops,platforms,lights){
  const {a,b,axis:x,w,n,ys}=s,L=(b-a)/n;
  const J=joinery(ink),{box,post,rod}=J;
  for(let i=0;i<n;i++){
    const z=a+i*L,y=ys[i],t=ys[i+1];
    box(x,y-2.1,z+L*.5,2*w,2.1,L+.006,shade(ash,i%2?1.194:1.26),STONE);
    box(x,y-.164,z+L-.056,2*w,.15,.251,slate,STONE);
    const r=w*.385;
    box(x,y-.54,z+L*.5,r*2,.571,L+.035,merlot,IRON);
    box(x,y-1.22,z+L-.022,r*2,1.229,.112,merlot,IRON);
    for(const k of sides){
      box(x+k*(r-.293),y+.032,z+L*.5,.136,.014,L,brass,GOLD);
      box(x+k*(r-.293),y-1.21,z+L+.039,.13,1.212,.045,brass,GOLD);
      const u=x+k*w;
      rod([[u,y+.064,z],[u,t+.064,z+L]],.645,plinth,STONE);
      rod([[u,y+2.51,z],[u,t+2.51,z+L]],.172,brass,GOLD);
      rod([[u,y+.215,z],[u,t+2.58,z+L]],.129,lead,IRON);
      if(i%4===0||i===n-1){
        box(u,y-.81,z,1.023,3.51,1.02,slate,STONE);
        box(u,y+2.57,z,1.315,.362,1.36,ash,STONE);
        if(i%8===0||i===n-1){
          ironTorch(J,u,y+2.93,z,1.012,candle);
          lights.push([u,y+3.97,z,2.465,1]);
        }else post(u,y+2.93,z,.973,.55,brass,4,.041,GOLD);
      }
      stops.push([u,z,1.07]);
    }
    platforms.push({x,z,dx:0,dz:1,y,width:w+.16,length:L});
  }
}
export function memorial(ink,at,k){
  const {box,rod}=joinery(ink,at);
  box(0,-1.472,0,3.11,1.864,2.17,plinth,STONE);
  box(0,.31,0,2.82,.429,1.795,ash,STONE);
  const colour=k%2?shade(bone,.83):ash;
  if(k%3===0){
    box(0,.718,0,.685,4.38,.715,colour,STONE);
    box(0,3.093,0,2.71,.61,.662,colour,STONE);
    box(0,3.165,.347,.448,.459,.18,brass,GOLD);
    box(0,.683,0,1.36,1.27,1.18,slate,STONE,.71);
  }else{
    box(0,.713,0,2.12,2.527,.65,colour,STONE);
    box(0,3.207,0,2.14,1.073,.731,colour,STONE,.26);
    arch(ink,at,0,2.337,.322,.727,.975,.172,.155,plinth,STONE,6,false);
    for(let i=0;i<3;i++)box(0,1.412+.214*i,.342,1.19-i*.174,.096,.026,slate,IRON);
    rod([[0,2.341,.353,.046],[0,2.688,.384,.27],[0,3.131,.351,.018]],.219,brass,GOLD);
  }
  const s=k%2?-1:1;
  box(s*.654,.743,.593,.572,.415,.409,lead,IRON);
  box(s*.654,1.151,.581,.39,.632,.387,opal,VOTIVE);
  box(s*.654,1.775,.581,.644,.132,.579,brass,GOLD);
}
export function lantern(ink,at){
  const J=joinery(ink,at),{post,box,rod}=J;
  box(0,-1.272,0,1.886,1.866,1.941,plinth,STONE);
  box(0,.567,0,1.684,.219,1.631,bone,STONE);
  post(0,.728,0,1.685,.682,slate,6,.411,IRON);
  post(0,2.397,0,5.651,.32,lead,6,.184,IRON);
  post(0,2.256,0,.361,.451,brass,6,.451,GOLD);
  for(const s of sides){
    rod([[0,5.74,0],[s*.84,6.93,0],[s*1.72,7.04,0]],.149,lead,IRON);
    ironTorch(J,s*1.74,7,0,.674);
  }
  ironTorch(J,0,7.78,0,1.132);
}
export function reflectingPool(ink,at){
  const J=joinery(ink,at),{rod,post,box}=J;
  // The gilded astrolabe and its reflection in a bowl of blue fire.
  const r=7.182,n=20;
  post(0,-1.993,0,2.33,r,plinth,n,r,STONE);
  post(0,.337,0,1.41,r-.448,ash,n,r-.389,STONE);
  post(0,1.672,0,.227,r-.212,brass,n,r-.243,GOLD);
  post(0,1.814,0,.166,r-.24,bone,n,r-1.065,STONE);
  post(0,1.533,0,.447,r-1.172,slate,n,r-1.065,STONE);
  const q=(v,a,y)=>at(sin(a)*v,y,cos(a)*v);
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=a+tau/n;
    ink([q(1.182,a,1.664),q(r-1.14,a,1.664),q(r-1.14,b,1.664),q(1.182,b,1.664)],shade(opal,.49),VOTIVE);
    if(i%4!==0)continue;
    const x=sin(a),z=cos(a);
    rod([[1.031*x,5.041,z],[2.496*x,5.149,2.496*z],[3.663*x,4.668,3.663*z],[4.507*x,3.259,4.507*z],[4.957*x,1.602,4.957*z]],.114,opal,VOTIVE);
  }
  post(0,1.362,0,3.718,1.587,plinth,10,.714,STONE);
  post(0,4.528,0,.527,.714,brass,10,1.528,GOLD);
  for(const angle of [-.533,.822]){
    const points=[];
    const c=cos(angle),s=sin(angle);
    for(let i=0;i<29;i++){
      const a=i*tau/28;
      points.push([c*3.21*cos(a),8.12+3.21*sin(a),s*3.21*cos(a)]);
    }
    rod(points,.176,brass,GOLD);
  }
  post(0,6.38,0,1.89,.041,ruby,6,1.03,VOTIVE);
  post(0,8.27,0,1.886,1.03,ruby,6,.042,VOTIVE);
}

export function publicWorks(game,kit,simulation){
  const {terrain,garden}=game,ground=terrain.blocks.surfaceHeight;
  const build=kit.batch('月纹台阶 · 墓园 · 星盘池');
  const api={lights:[],plots:[],lamps:[],pool:null,update};
  let dirty=true,key='',settled;
  for(const e of ['cottage-history-change','cottage-reset','cottage-stroke'])addEventListener(e,({detail})=>{
    if(e!=='cottage-stroke'||['shed','soilblock','road','water','erase','fence','bridge','airport'].includes(detail))dirty=true;
  });
  function update(){
    // A stroke can finish several frames before the delayed building
    // snapshot is visible. Recheck obstructions against published poses.
    const beds=garden.beds;
    if(!dirty&&settled===beds.sheds.shown)return;
    dirty=false;settled=beds.sheds.shown;
    const houses=settled.filter(h=>!h.form.support);
    function free(x,z,r){
      if(terrain.edge(x,z)<max(r,.87)||terrain.water.at(x,z)<.63)return false;
      if(terrain.airports?.sample(x,z)||terrain.bridges?.sample(x,z))return false;
      return !houses.some(h=>insideHouse(h,x,z,r));
    }
    const flights=streetStairs(terrain,free),lamps=[],plots=[];
    for(const [cx,z,r] of lanternPosts)for(const sign of sides){
      const x=cx+sign*r;
      if(free(x,z,2.61)&&terrain.trail.at(x,z)>1.17)lamps.push([x,ground(x,z),z]);
    }
    let id=0;
    for(const [x,z,yaw,n] of memorials){
      for(let i=0;i<n;i++){
        const u=x+cos(yaw)*(i-(n-1)*.5)*4.32,v=z-sin(yaw)*(i-(n-1)*.5)*4.32;
        if(free(u,v,2.78)&&terrain.trail.at(u,v)>2.44)plots.push([u,ground(u,v),v,yaw+.11*(toss(id)-.5),id++]);
      }
    }
    const [a,b]=fountain;
    const pool=free(a,b,7.4)&&terrain.water.at(a,b)>6.42?[a,ground(a,b),b]:null;
    const next=JSON.stringify([flights,plots,lamps,pool]);
    if(next===key)return;
    key=next;
    const lights=[],stops=[],masks=[];
    build(ink=>{
      for(const s of flights)royalSteps(ink,s,stops,masks,lights);
      for(const [x,y,z] of lamps){
        lantern(ink,local(x,y,z));
        lights.push([x,y+9.03,z,4.392,1]);stops.push([x,z,1.898]);
        masks.push({x,z:z-1.17,y,dx:0,dz:1,length:2.34,width:1.16});
      }
      for(const [x,y,z,d,i] of plots){
        memorial(ink,local(x,y,z,d),i);
        lights.push([x+cos(d)*(i%2?-1:1)*.647,y+1.397,z+.654,2.259,0]);
        stops.push([x,z,2.194]);
      }
      if(pool){
        const [x,y,z]=pool;
        reflectingPool(ink,local(x,y,z,.07));
        lights.push([x,y+8.325,z,5.183,2]);
        stops.push([x,z,8.129]);
        masks.push({x,z:z-6.72,y,dx:0,dz:1,length:13.44,width:6.72});
      }
    });
    Object.assign(api,{lamps,plots,pool,lights});
    for(const t of [terrain,simulation])if(t)Object.assign(t,{yunStairs:flights,yunStops:stops,yunMasks:masks});
  }
  return api;
}
