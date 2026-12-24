// The ceremonial landscape follows the terrain; its roof ornaments and
// entrance arch follow editable building records in the shared house batch.
import {tools,hash} from './grove-arbor.js';
import {portico} from './selene-portal.js';
import {skiffs} from './selene-skiffs.js';
import {processional} from './selene-terraces.js';
import {hart} from './grove-fauna.js';
import {spillways,outlets,marquets,deerWalk} from './selene-map.js';
import {marble,limestone,brass,patina,moon,pearl,orchid,slate,cliff,metal,ivy,
  landmarks,garland,lamp} from './selene-craft.js';

const {sin,cos,PI,abs,min,max,hypot}=Math,tau=2*PI;
const bank=[.204,.347,.411],moss=[.229,.514,.317];
function outcropping(g,x,y,z,w,h,seed,droop=false){
  // Overlapping basalt columns. The underside tapers inwards unlike a
  // vertical cylinder. Vary the strata rather than perturbing each polygon.
  const K=9,dx=w*(hash(seed+3)-.5)*.84,dz=w*(hash(seed+7)-.5)*.65;
  const points=(v,size,spread)=>Array.from({length:K},(_,i)=>{
    const a=tau*i/K+hash(seed),r=w*size*(.75+.43*hash(i+seed*11)+.072*sin(a*3+v*7));
    return [x+cos(a)*r+dx*v,y+h*(v+spread*(hash(seed+i*3)-.5)),z+sin(a)*r*.87+dz*v];
  });
  let last=points(-.15,.78,.04);
  for(const [v,size,spread] of [[.12,1,.11],[.41,.8,.24],[.67,.65,.13],[.89,.37,.14],[1,.06,.04]]){
    const next=points(v,size,spread);
    for(let i=0;i<K;i++){
      const j=(i+1)%K;
      const dye=!droop&&v>.75?moss:bank;
      const tone=.24*hash(92*i+seed)-.08;
      const emit=(a,b,c)=>g.face(h<0?[a,c,b,b]:[a,b,c,c],dye,cliff,tone);
      emit(last[i],next[i],next[j]);emit(last[i],next[j],last[j]);
    }
    last=next;
  }
}
function underside(g,terrain){
  const line=terrain.outline;
  if(!line?.length)return;
  const step=sample=>{
    let dist=0;
    for(let i=0;i<line.length;i++){
      const a=line[i],b=line[(i+1)%line.length],dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz);
      if(d<.01)continue;
      for(;dist<d;dist+=11+8*hash(i+dist)){
        const x=a[0]+dx*dist/d,z=a[1]+dz*dist/d;
        const sign=terrain.edge(x-dz/d*3,z+dx/d*3)>0?1:-1;
        sample(x,z,-dz/d*sign,dx/d*sign,i);
      }
      dist-=d;
    }
  };
  step((x,z,nx,nz,i)=>{
    const r=hash(i+41),w=10+9.5*r;
    const tall=.55+.45*(.5+.5*cos(x*.056+z*.039));
    const h=21+42*tall*hash(7.3*i);
    outcropping(g,x+nx*10,-10,z+nz*10,w,-h,i+411,true);
    if(h>37){
      outcropping(g,x+nx*14-8,-13,z+nz*14+3,w*.81,-h*.8,i+23,true);
      if(hash(i+7)>.57){
        g.gem(x+nx*5,-h*.6-10,z+nz*5,3.22,12+r*21,[.21,.638,.676],17.1);
      }
    }
    if(z>407&&(abs(x-216)<17||abs(x-434)<15))return;
    if(r<.52){
      for(let j=0;j<(r<.35?3:2);j++){
        const a=x+nx*(1.75-j*.57)+nz*(j-1)*3,b=z+nz*(1.75-j*.57)-nx*(j-1)*3;
        garland(g,a,-3.42,b,10+hash(j+21*i)*20,3*i+j,Math.atan2(-nx,-nz));
      }
    }
  });
}
// String the original canopy finials together. No new posts land on the
// two walkways and a removed stall takes its own lantern string with it.
function festival(g,terrain,clear){
  const present=terrain.groveFair;
  for(const i of [0,1,3,4]){
    const a=marquets[i],b=marquets[i+1];
    if(!present.includes(a)||!present.includes(b))continue;
    const [x,z]=a,[u,v]=b,y=terrain.height(x,z),h=terrain.height(u,v);
    if(!clear((x+u)/2,(z+v)/2,2.1)||abs(y-h)>4.6)continue;
    const line=(t,r=.072)=>[x+(u-x)*t,12.12+y+(h-y)*t-8.5*t*(1-t),z+(v-z)*t,r];
    g.tube(Array.from({length:17},(_,j)=>line(j/16)),brass,metal,4);
    for(let j=0;j<7;j++){
      const [a,b,c]=line(.17+j*.11),l=j%2?.46:.83;
      g.tube([[a,b,c,.073],[a,b-l,c,.096]],brass,metal,4);
      g.gem(a,b-l-.38,c,.36+.072*(j%2),1.3,[pearl,moon,pearl,orchid][j%4]);
    }
  }
}
function twinFalls(g,terrain,houses,clear,{cascade,lotus}){
  const {water,height}=terrain;
  for(const [i,c] of spillways.entries()){
    const {x,z,to,width}=c,len=to-z+4;
    if(water.at(x,z-5)<1&&water.at(x,to+8)<1){
      cascade(g,terrain,x,z-4,null,width*1.12,len,i+6);
      cascade(g,terrain,x-width*.52,z-3,null,width*.31,len-2,i*4+2);
      cascade(g,terrain,x+width*.56,z-1,null,width*.22,len-3,i+1);
    }
    for(const sign of [-1,1])for(let j=0;j<7;j++){
      const seed=i*41+j*12+sign,a=x+sign*(width*.56+5+4*hash(seed)),b=z+j*7.5;
      const w=3.9+hash(seed+3)*4.6;
      if(!clear(a,b,w*.9)||terrain.trail.at(a,b)<2)continue;
      const rise=height(a,b)-4.8;
      outcropping(g,a,rise,b,w,14+10*hash(seed+7),seed);
      terrain.groveCrests.push([a,b,.84*w]);
      if(j<5)for(let k=0;k<3;k++)garland(g,a+(k-1)*2,rise+8.4,b+w*.64,8+13*hash(k+seed),seed+k);
    }
  }
  for(const [j,c] of outlets.entries()){
    const x=j?433:216;
    let z=c.z;
    while(z<499&&terrain.edge(x,z)>0)z++;
    if(z===c.z||z===499||water.at(x,c.z)>0)continue;
    // Project past the rocky lip before descending, so the stream is
    // visible from the high city camera as well as the lakeshore.
    cascade(g,terrain,x,z-7,-106,c.width*1.38,40,3+j);
    terrain.grovePlumes.push([x,z,c.width]);
    for(const k of [-1,1])cascade(g,terrain,x+k*c.width*.57,z-6,-81,c.width*.39,31,4+j+k*2);
  }
  const flowers=[[195,277],[230,253],[239,312],[269,281],[293,314],[345,301],[365,275],[397,311],
    [432,252],[448,281],[435,355],[216,392],[217,332],[532,263],[110,273],[207,206],[434,196],[442,390]];
  for(const [j,[x,z]] of flowers.entries()){
    for(let i=0;i<8;i++){
      const r=3.38*Math.sqrt(i+.28),a=2.4*i+j;
      lotus(g,water,x+r*cos(a),z+r*sin(a),1.32+hash(i*j+2)*.95,8*j+i);
    }
  }
}
export function capitalWorks(terrain,houses,kit){
  const g=tools(),height=terrain.height,water=terrain.water;
  const clear=kit.clear??((x,z,w)=>houses.every(h=>hypot(x-h.x,z-h.z)>h.foot+w));
  terrain.groveCrests=[];terrain.groveLamps=[];terrain.groveDeer=[];terrain.grovePlumes=[];
  terrain.groveFair=marquets.filter(([x,z])=>clear(x,z,3.4)&&water.at(x,z)>1);
  landmarks(g,terrain,houses);
  for(const [i,h] of houses.entries()){
    if(h.form.support||!['wing','palace'].includes(h.form.royal)||h.form.wall<17||h.form.w<12||h.form.stilts)continue;
    const door=kit.doors[i]?.find(d=>d.side===0);
    if(door&&door.s>7&&door.s<h.form.w*2-7)portico(g,terrain,h,door);
  }
  processional(g,terrain,clear);
  underside(g,terrain);
  twinFalls(g,terrain,houses,clear,kit);
  skiffs(g,terrain);
  for(const [i,[x,z,yaw]] of terrain.groveFair.entries())
    kit.ornaments(g,height,x,z,yaw,[patina,orchid,slate][i%3]);
  festival(g,terrain,clear);
  for(const [x,z,yaw,fawn] of deerWalk){
    if(!clear(x,z,3)||water.at(x,z)<2||terrain.trail.at(x,z)<-.6)continue;
    terrain.groveDeer.push([x,z]);
    hart(g.quads,x,height(x,z),z,yaw,fawn);
  }
  for(const [x,z] of [[97,170],[129,180],[82,177],[78,231],[167,140],[143,330],[168,377],
    [230,374],[266,392],[301,380],[339,380],[380,392],[411,369],[480,356],[502,345],[516,316],[563,309],
    [581,314],[486,178],[484,144],[514,151],[536,151],[575,191],[538,195],[374,208],[266,208],
    [275,134],[365,134],[260,112],[380,112],[302,128],[338,128],[304,432],[336,432],[306,350],[334,350]]){
    if(!clear(x,z,1.2)||water.at(x,z)<1.1||terrain.trail.at(x,z)<-3)continue;
    const k=z<146||z>423?1.24:.83;
    terrain.groveLamps.push([x,z,height(x,z)+9*k]);
    lamp(g,x,height(x,z),z,k);
  }
  return g.quads;
}
