import {cliffTown} from './yun-summits.js';
import {stalls,gates,balconies} from './yun-topography.js';
import {yunOld,peaks,passages,landings,gardenPools,falls,waterfallLip,noise,yunBoundary} from './yun-map.js';
const {PI:pi,sin,cos,hypot,round}=Math;
export const fair=!yunOld?stalls:[[289,525,pi/2],[289,541,pi/2],[355,522,-pi/2],[355,538,-pi/2],[121,480,pi],[531,553,0]];
export const shrines=!yunOld?gates:[[320,133],[320,275],[320,377],[320,477],[320,536]];
const silver='plaster/slate',lacquer='timber/copper',pearl='plaster/copper',amber='timber/clay/honey',
  tea='board/cedar',jade='lap/copper/sage',ink='timber/slate',rose='plaster/plum/rose',ivory='stone/auto';
export function yunPlan({entries,house,upper,road,lake,fence,path}){
  const axis=(...pts)=>path('road',7.2,pts),lane=(...pts)=>path('road',3.9,pts);
  let serial=845000;
  const add=(tool,data)=>entries.push({tool,seed:++serial,...data});
  // Physical water and lotus shallows on three different levels. Falls have
  // an editable spring: covering its source with land shuts the cascade off.
  for(const [x,z,w,d] of gardenPools){
    lake(d*.82,[x-w*.36,z-.5],[x+w*.03,z+d*.04],[x+w*.33,z-1]);
    lake(d*.49,[x-w*.28,z+d*.39],[x+w*.16,z+d*.34]);
  }
  for(const spec of falls){
    const [,x,z,w]=spec,end=waterfallLip(spec);
    path('water',w*.99,[[x+.7,z],[x-1,(z+end)*.5],[x,end-1.3]],{waterMode:'cascade'});
  }
  const plazas=new Map();
  function hall(x,z,w,d,h,r,skin=pearl,a=0,to=null,tag='hall',support=null,more={}){
    const [wall,roof,paint='natural']=skin.split('/');
    const finish={wall,roof,paint},round=d===0;
    const id=house(x,z,w,d,h,r,a,{finish,crown:round?.032:.46,celestial:tag,
      ...(support?upper(support):{}),...more});
    const f=entries.at(-1).houseSite.form;
    // Keep the short sides clear for a gallery to the next wing. Roof
    // windows are only created later if the player explicitly adds one.
    f.windows=f.windows.filter(q=>q.surface==='wall'&&(round||q.side%2===0));
    if(to&&!support){
      const foot=k=>[x+sin(a)*((d||w)+k),z+cos(a)*((d||w)+k)];
      const end=foot(6);
      lane(foot(.64),end,to);
    }
    plazas.set(id,{x,z,w,d,h,r,skin,a});
    return id;
  }
  function tier(id,w,d,h,r,skin,tag='pavilion'){
    const {x,z,a}=plazas.get(id);
    return hall(x,z,w,d,h,r,skin,a,null,tag,id);
  }
  function pagoda(x,z,w,levels,skin,a,to){
    let id=hall(x,z,w,0,15.5,0,skin,a,to,'pagoda');
    for(let i=1;i<levels;i++){
      const last=i===levels-1;
      id=tier(id,w-i*.7,0,last?11.8:10.4,last?13.8:0,i%2?lacquer:skin,'pagoda');
    }
    return id;
  }
  function pair(x,z,width,d,h,skin,angle,tx,tz){
    const sep=width+6.3;
    for(const k of [-1,1]){
      const u=x+k*sep*cos(angle),v=z-k*sep*sin(angle);
      hall(u,v,width,d,h,k<0?10:12,skin,angle,[tx+k*sep*cos(angle),tz-k*sep*sin(angle)],'house');
    }
  }

  if(!yunOld)return cliffTown({entries,add,road,axis,lane,passages,plantYun,hall,tier,pagoda,pair,path,fence});
  // 凌霄宫. A double-eaved main hall, two gallery courts and bell towers.
  axis([320,195],[320,162],[320,134],[320,98]);
  road([219,119],[255,119],[285,122],[320,124],[354,122],[386,121],[419,122]);
  lane([253,118],[251,92],[271,66],[321,47],[372,63],[390,107],[389,121]);
  const throne=hall(320,82,23,16,21,0,amber,0,[320,115],'palace');
  const hall2=tier(throne,19,12.7,15.8,0,amber,'palace');
  tier(hall2,16.4,10.5,15.6,20,amber,'palace');
  for(const k of [-1,1]){
    const x=320+k*51;
    const wing=hall(x,82,14,10.7,17,0,lacquer,0,[x,120],'hall');
    tier(wing,11.3,8.6,12.6,14,pearl);
    const tower=hall(x,46,12,9,14,0,silver,pi,[x,67],'tower');
    tier(tower,9.4,7.4,12,13,amber);
    pagoda(320+k*81,101,8.9,3,ink,0,[320+k*81,119]);
    hall(320+k*32,116,9.2,7.5,12,11,pearl,pi,[320+k*31,99],'gate');
    lane([320+k*32,99],[320+k*16,110],[320,114]);
    fence('stone',[320+k*19,134],[320+k*35,135],[320+k*55,132]);
  }
  hall(320,37,16,9,13,16,lacquer,0,[320,55],'archive');
  // 问剑台. A recessed sword court, white training halls and a tall stupa.
  road([143,119],[118,138],[92,134],[87,164]);
  lane([92,134],[69,130],[53,111],[54,89],[85,79],[118,87],[140,119]);
  lane([92,134],[92,103],[85,79]);
  pagoda(75,65,11,5,silver,.11,[83,88]);
  hall(48,98,12,10,14,14,ink,0,[56,120],'hall');
  hall(115,75,13,9,13,12,pearl,-.09,[117,99],'hall');
  hall(104,103,9,7.5,13,9,ivory,pi,[108,89],'shrine');
  hall(43,133,8.3,7.1,12.4,11.3,lacquer,pi*.43,[68,131],'pavilion');
  // 藏经峰. A scholarly courtyard high on the eastern cloud bank.
  road([500,122],[516,129],[540,141],[565,165],[570,201]);
  lane([540,141],[568,140],[604,142],[620,163],[596,181],[565,165]);
  lane([568,140],[566,117]);
  const library=hall(566,104,18.8,12.5,17,0,silver,0,[568,140],'archive');
  tier(library,15.2,10.2,13.6,16,ink,'archive');
  for(const k of [-1,1]){
    const u=566+k*41;
    hall(u,104,10,10,15.6,12.4,k<0?ink:jade,0,[u,138],'hall');
    hall(u-k*3,80,8,7,15,11,pearl,pi,[u,66],'pavilion');
  }
  lane([525,66],[563,69],[607,67],[630,116],[603,141]);
  pagoda(619,149,9.3,4,jade,-.12,[606,178]);
  hall(540,167,9.6,7.4,13.2,11,ink,pi,[541,142],'pavilion');

  // 瑶池. A central causeway between twin lotus pools frames the steps.
  axis([320,267],[320,302],[320,343],[320,386]);
  road([233,305],[251,296],[280,287],[320,284],[360,287],[386,297],[412,320]);
  road([254,300],[262,324],[266,341],[291,342],[320,340],[346,341],[379,341],[395,330],[412,320]);
  for(const k of [-1,1]){
    const a=320+k*46;
    hall(a,273,12.2,9.1,12,11,k<0?rose:pearl,0,[a,289],'pavilion');
    hall(320+k*(k<0?72:77),319,9.1,7.8,13,12,silver,k<0?pi*.44:-pi*.48,[320+k*57,328],'tea');
    hall(320+k*23,361,8.6,7.5,12,13,pearl,pi,[320+k*23,342],'pavilion');
    fence('stone',[320+k*11,303],[320+k*11,326]);
  }
  // 桃花坞. Low rooflines beneath the peach trees and a winding waterside path.
  road([82,240],[82,267],[102,280],[109,300],[104,319],[90,351]);
  road([151,299],[129,288],[109,300]);
  lane([82,267],[58,269],[42,294],[42,320],[68,333],[94,326]);
  pair(84,245,9.5,8.4,13.5,rose,.04,83,267);
  hall(38,278,10.6,7.7,12.8,10,pearl,.48,[49,289],'tea');
  hall(34,310,8.7,8,13,12,rose,pi*.46,[50,311],'pavilion');
  hall(66,344,12,8.7,13.8,11,tea,pi-.25,[71,329],'house');
  hall(124,264,8.7,0,16,11,jade,-.3,[125,286],'pavilion');
  hall(113,333,9,7.3,11.6,10.4,rose,pi+.1,[109,314],'shrine');
  // 听竹山. Staggered tea halls and a timber gate house.
  road([570,287],[543,313],[549,343],[546,365],[576,405]);
  lane([509,323],[544,325],[574,316],[605,325],[624,347]);
  lane([574,316],[598,345],[585,372],[576,386],[546,365]);
  const study=hall(589,300,14.7,9,16,0,jade,.055,[584,321],'archive');
  tier(study,11,7.4,12,13,lacquer);
  hall(622,314,11,9,13.5,14,tea,-.21,[608,331],'tea');
  hall(527,352,10.7,8.8,13,12,ink,1.41,[548,351],'tea');
  hall(604,365,9.1,7,14.6,12.5,silver,-.16,[593,381],'hall');
  hall(555,386,8,7.2,12,10,pearl,pi+.1,[551,366],'pavilion');
  // 云渡坊. A player-operable dock and inns face the northern pass.
  road([97,420],[86,440],[87,458],[112,468],[112,487],[132,493],[173,480]);
  lane([87,458],[76,453],[54,466],[54,484],[86,492],[112,487]);
  hall(102,446,10,8.3,13,12.2,tea,0,[107,464],'tea');
  hall(72,440,9,7.6,14,11,lacquer,.1,[75,457],'house');
  const inn=hall(140,452,14,10,16,0,tea,-.14,[132,484],'hall');
  tier(inn,11.2,8,11,13.4,jade);
  hall(91,509,11,8.1,13,11.8,pearl,pi+.18,[89,492],'house');
  hall(132,515,10.6,8.2,12,12,rose,pi,[129,494],'house');
  add('airport',{airSite:{x:52,z:469}});
  // 南天门. Two-tier gate court, tea shops and a stone causeway.
  axis([320,554],[320,506],[320,465]);
  road([251,485],[281,484],[306,485],[320,482],[369,482],[385,501],[416,508]);
  lane([279,485],[281,509],[297,518],[320,517],[344,517],[368,506],[385,501]);
  lane([298,518],[299,544],[320,546],[344,545],[344,518]);
  for(const k of [-1,1]){
    const x=320+k*25;
    const watch=hall(x,466,10,8.3,13.7,0,ivory,0,[x,486],'gate');
    tier(watch,8.2,6.4,12,12,amber);
    hall(320+k*50,520,10,8.1,13,12,k>0?rose:tea,pi,[320+k*50,504],'house');
    hall(320+k*48,546,9,7.6,12,11,k<0?pearl:lacquer,pi,[320+k*48,532],'tea');
    lane([320+k*49,533],[320+k*27,531]);
  }
  pagoda(394,492,8.7,3,ink,.23,[402,509]);
  // 丹霞谷. The alchemist's garden and a small kiln court.
  road([571,477],[570,498],[592,512],[596,537],[580,551],[554,553]);
  road([493,506],[524,509],[551,502],[570,498]);
  lane([524,509],[532,522],[554,553],[576,561],[600,548],[619,527]);
  pagoda(611,511,9,3,amber,.09,[609,538]);
  hall(537,490,10.8,8.1,13.8,11.6,amber,0,[540,506],'hall');
  hall(597,482,9,7.2,13,10.4,tea,-.38,[585,505],'house');
  hall(510,531,10,9,14.5,12,ink,pi*.51,[531,528],'shrine');
  hall(574,569,14,8.5,14,12.4,jade,pi,[573,554],'pavilion');

  // Ordinary removable items. Keep the initial roof with each rooftop
  // decoration so removing it restores the tiles and original overhang.
  const cabinet=[
    [270,520,'belfry',0,1],[370,520,'watch',0,1],
    [540,167,'garden',0,1],[43,133,'spire',0,0],
    [102,446,'clock',1,1],[72,440,'mill',1,1],
    [597,482,'chimney',3,0],[574,569,'gazebo',0,1],
    [66,344,'pergola',0,1],[622,314,'terrace',0,1],
    [104,103,'awning',1,1],[604,365,'balcony',1,1]
  ];
  for(const [x,z,kind,side,size] of cabinet){
    const form=entries.find(e=>e.houseSite?.x===x&&e.houseSite?.z===z)?.houseSite.form;
    if(!form)continue;
    const item={kind,side,size,id:1,u:.5,h:kind==='mill'?.71:.6};
    if(['belfry','watch','garden','spire'].includes(kind)){
      item.previous=[form.roof,form.crown];
      form.roof=0;
    }
    form.parts=[item];
  }

  for(const [x,z,u,v,style,royal] of passages)
    add('bridge',{bridgeSite:{a:{x,z},b:{x:u,z:v},stone:style!=='rope',style,royal:!!royal}});
  for(const [x,z] of [[282,115],[357,115],[306,526],[334,526],[77,119],[607,133],[70,321],[529,537],[117,503]])path('campfire',3.8,[[x,z]]);
  plantYun(entries,path);
  const folk=[[308,128],[336,124],[320,164],[320,107],[267,118],[376,121],
    [91,134],[117,130],[69,126],[87,159],[558,151],[570,184],[542,141],[596,140],
    [108,301],[110,284],[44,319],[85,331],[320,319],[320,282],[362,287],[286,342],[320,373],
    [540,322],[549,356],[573,316],[594,378],[75,488],[116,488],[88,455],[101,431],
    [320,546],[300,526],[339,517],[320,486],[385,505],[575,550],[568,498],[593,527],[522,511]];
  for(const [x,z] of folk)add('villager',{resident:{id:serial+1,x,z,job:'adept'}});
  return entries;
}

function plantYun(entries,path){
  const edge=yunBoundary(),fixed=[],lines=[];
  for(const e of entries){
    if(e.houseSite){
      const {x,z,yaw,form:f}=e.houseSite;
      if(f.support)continue;
      fixed.push([x,z,hypot(f.w,f.d)*.89+1.54]);
      lines.push([x,z,sin(yaw)*(f.d+10),cos(yaw)*(f.d+10),4.8]);
    }
    if(e.airSite)fixed.push([e.airSite.x,e.airSite.z,21.5]);
    if(e.tool==='campfire')fixed.push([...e.sites[0],4.1]);
    if(['road','fence','water'].includes(e.tool)){
      for(let i=1;i<e.sites.length;i++){
        const [x,z]=e.sites[i-1],[u,v]=e.sites[i];
        lines.push([x,z,u-x,v-z,e.tool==='fence'?2:e.pick.size[e.tool]]);
      }
    }
  }
  for(const [x,z,u,v,style,royal] of passages)lines.push([x,z,u-x,v-z,royal?12:6]);
  if(!yunOld)for(const row of balconies)for(let i=1;i<row.length;i++){
    const [x,z]=row[i-1],[u,v]=row[i];lines.push([x,z,u-x,v-z,6.9]);
  }
  for(const [x,z] of fair)fixed.push([x,z,6]);
  for(const [x,z] of landings)fixed.push([x,z,6.8]);
  for(const [x,z] of shrines)fixed.push([x,z,12]);
  function clear(x,z,r){
    if(edge(x,z)<r+1.45||fixed.some(([u,v,k])=>(x-u)**2+(z-v)**2<(r+k)**2))return false;
    for(const [u,v,a,b,w] of lines){
      const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b||1)));
      if((x-u-a*t)**2+(z-v-b*t)**2<(r+w)**2)return false;
    }
    return true;
  }
  // Deliberately leave the approach side of each court open to the sky.
  const species=['pine','pine','pine','blossom','blossom','fir','pine','blossom','fir'];
  const clusters=yunOld?[17,18,20,35,17,35,14,15,19]:[36,10,23,43,31,21,14,23,8];
  for(const p of peaks){
    const i=p.id,k=i*313;
    for(let j=0,n=0;j<410&&n<clusters[i];j++){
      const a=j*2.39996+i,d=.37+.57*noise(k+j+98.2);
      const x=round(p.x+p.w*d*cos(a)),z=round(p.z+p.d*d*sin(a));
      if(yunOld&&(i===0||i===4||i===7)&&z>=p.z&&Math.abs(x-320)<39||!clear(x,z,3.76))continue;
      const kind=i===3&&j%7||j%4?species[i]:j%3===0?'pine':i===5?'fir':'blossom';
      const size=round((kind==='pine'?17:kind==='blossom'?13:14)+noise(j+k+7)*9+(z<p.z?3:-1));
      path('tree',size,[[x,z]],{kind,leaf:kind==='blossom'?(j%4===0?'violet':null):null,fullness:86});
      fixed.push([x,z,kind==='fir'?3.1:5.64]);n++;
    }
    for(let j=0,n=0;j<160&&n<14;j++){
      const a=j*2.39996+p.phase,d=.21+.68*noise(k+j+76);
      const x=round(p.x+p.w*d*cos(a)),z=round(p.z+p.d*d*sin(a));
      if(!clear(x,z,1.75)||i===1&&Math.hypot(x-97,z-79)<9.4)continue;
      if(n%4===1){
        path('stone',3.4+noise(k+j)*3.5,[[x,z]]);fixed.push([x,z,4.8]);
      }else if(n%2===0){
        path('bush',3+noise(k+j+84)*2.3,[[x,z]],{blossom:(j+i)%3?'white':'pink'});fixed.push([x,z,3.1]);
      }
      path('flowers',3.6,[[x-2,z+1],[x+1,z-1],[x+4,z+1]],{bloom:['pink','white','violet','white','yellow'][(i+j)%5],grown:100});
      n++;
    }
  }
  for(const [cx,cz,w,d] of gardenPools){
    for(let k=0;k<5;k++){
      const phase=k*1.22;
      const r=Array.from({length:4},(_,j)=>phase+j*.116).map(t=>[cx+(w+2)*cos(t),cz+(d+2)*sin(t)]);
      if(r.every(([x,z])=>edge(x,z)>1))path('flowers',2.69,r,{bloom:k%3?'white':'pink',grown:100});
    }
  }
}
