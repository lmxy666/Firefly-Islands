import {brook,district,brookPlan,brookShore,brookKey,knolls} from './willowbrook.js';
import {yun,yunKey,yunShore} from './yun-map.js';
import {nocturne,nightKey,nightShore} from './night-map.js';
import {nightGuide} from './night-guide.js';
import {nocturnePlan} from './night-town.js';
import {yunPlan} from './yun.js';
import {atlasNavigation} from './world-atlas.js';
import {starter,roomFor} from './room-layout.js';
import {throne,throneKey,throneTown,throneShore,district as mountainRegion} from './throne.js';
import {dwarf,forgeHills,forgeTown} from './dwarf.js';
import {elf,capital} from './elf.js';
import {capitalGuide} from './selene-guide.js';
import {yunGuide} from './yun-guide.js';
import {capitalKey,capitalShore} from './selene-map.js';
import {capitalPlan} from './selene.js';
import {grovePlan,groveShore,groveKey,groveDistrict} from './grove.js';

export const demo=nocturne||yun||elf||dwarf||brook||typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='willow';
export const hills=nocturne||yun||elf||throne?[]:dwarf?forgeHills:brook?knolls:[[98,55,49,19],[143,52,49,16],[178,62,35,10],[231,96,42,7],[50,126,36,9],
  [31,152,29,6],[238,178,35,11],[77,222,38,5],[192,219,32,6],[140,150,49,-1.45]];
export function shoreline(){
  if(nocturne)return nightShore();
  if(yun)return yunShore();
  if(capital)return capitalShore();
  if(elf)return groveShore();
  if(throne)return throneShore();
  if(brook)return brookShore();
  return Array.from({length:192},(_,i)=>{
    const a=Math.PI*i/96,r=1+.044*Math.sin(5*a+1.2)+.027*Math.sin(8*a)+.022*Math.cos(11*a+1.4)+.012*Math.cos(17*a);
    return [142+164*r*Math.cos(a),139+128*r*Math.sin(a)];
  });
}
export const classic=demo&&!nocturne&&!yun&&!elf&&!brook&&!dwarf&&new URLSearchParams(location.search).get('edition')==='classic';
export const willowKey=nocturne?nightKey:yun?yunKey:capital?capitalKey:elf?groveKey:throne?throneKey:dwarf?'cottage-island-ember-v2':brook?brookKey:classic?'cottage-island-willow-v1':'cottage-island-willow-v2';

export function village(legacy=classic){
  if(brook)return brookPlan();
  const entries=[];
  let seed=34592;
  function path(tool,size,points,options={}){
    const stamps=points.map(([x,z])=>[x,yun||nocturne?304:160,z]);
    entries.push({tool,seed:++seed,pick:{tool,size:{[tool]:size},...options},stamps,way:[0,-1,0],sites:points});
  }
  const road=(...p)=>path('road',4.5,p);
  const lake=(r,...p)=>path('water',r,p,{waterMode:'pond'});
  const fence=(style,...p)=>path('fence',9,p,{fenceStyle:style});
  const bridge=(x,z,x2,z2)=>entries.push({tool:'bridge',seed:++seed,bridgeSite:{a:{x,z},b:{x:x2,z:z2}}});
  const upper=(id,u=0,v=0,turn=0)=>({support:{id,u,v,turn}});
  if(nocturne)return nocturnePlan({entries,house,upper,road,lake,fence,path});
  if(yun)return yunPlan({entries,house,upper,road,lake,fence,path});
  if(capital)return capitalPlan({entries,house,upper,road,lake,fence,path});
  if(elf)return grovePlan({entries,house,upper,road,lake,fence,path});
  if(dwarf)return (throne?throneTown:forgeTown)({entries,house,upper,road,lake,fence,bridge,path});
  // A curved lake with shallow coves and a constriction under each crossing.
  lake(12,[62,158],[88,148],[116,148],[141,156],[168,165],[199,159],[218,143],[232,136]);
  lake(14,[95,142],[109,145],[117,152]);
  lake(12,[158,157],[181,148],[196,150]);
  lake(10,[177,174],[191,164]);
  lake(9,[71,164],[87,155]);
  lake(8,[253,132],[245,134],[230,138]);
  // Continuous lanes are laid before the houses so each front finds its own door.
  road([122,77],[122,96],[131,110],[136,126],[136,139]);
  road([136,173],[134,188],[142,204],[137,221],[120,237],[111,249]);
  road([62,118],[78,124],[96,114],[109,109],[131,110],[155,104],[176,114],[194,118],[214,111],[224,98]);
  road([90,86],[93,108],[109,109]);
  road([166,82],[164,96],[155,104]);
  road([25,152],[39,138],[55,131],[62,118]);
  road([57,115],[62,118]);
  road([55,131],[44,147],[45,168],[60,184],[83,190],[109,186],[134,188]);
  road([87,188],[87,201],[92,211]);
  road([135,189],[155,188],[187,198],[204,193],[217,177],[229,160]);
  road([176,208],[176,197],[187,198]);
  road([211,115],[214,111],[235,113],[251,105],[266,99]);
  road([229,160],[239,154],[246,159]);
  road([137,222],[150,234],[166,239]);
  if(!legacy){
    road([59,184],[64,193],[65,207]);
    road([251,105],[247,100],[246,95]);
    road([47,133],[40,120],[37,110]);
    road([140,204],[154,218],[157,229],[170,233],[176,229]);
    road([245,159],[250,155],[262,157],[264,164]);
    road([104,242],[97,233],[93,227]);
  }
  // The keep is a terraced compound. Each wing uses editable, ordinary house records.
  function house(x,z,w,d,wall,roof,yaw=0,opt={}){
    const round=d===0,type=round?'round':'square';
    d=d||w;
    const windows=[];
    const win=(side,u,h,surface='wall')=>windows.push({side,u,h,id:windows.length+1,surface});
    if(round){
      for(let k=0;k<6;k++)win(0,(k+.38)/6,.61);
      if(wall>24)for(let k=0;k<5;k++)win(0,(k+.6)/5,.23);
    }else{
      for(const side of [0,2]){
        for(const u of w>12?[.18,.82]:[.22,.78])win(side,u,wall>21?.34:.5);
        if(wall>21)for(const u of [.38,.51,.64])win(side,u,.77);
      }
      for(const side of [1,3]){
        for(const u of d>=10?[.37,.55]:[.5])win(side,u,.58);
        if(roof>=10&&d>=9&&side===1)win(side,.48,.28,'roof');
      }
      if(roof>=12&&w>11&&!dwarf)win(0,.5,.23,'roof');
    }
    // Wide bay windows look onto the road from the upper halls.
    if(!legacy&&opt.support&&!round){
      for(const side of [0,2]){
        for(let i=windows.length-1;i>=0;i--)if(windows[i].surface==='wall'&&windows[i].side===side)windows.splice(i,1);
        for(const u of [.30,.50,.70])windows.push({side,u,h:.51,id:100+side*3+Math.round(u*10),surface:'wall'});
      }
    }
    const glazing=opt.landmark==='clock'?windows.filter(w=>w.side!==0||w.h<.5&&w.surface==='wall'):
      opt.landmark==='mill'?windows.filter(w=>w.u>.16&&w.u<.84):windows;
    const form={type,w,d,wall,roof,crown:round?.045:.62,windows:glazing,...opt};
    if(legacy)form.furniture=starter(roomFor(form,[]));
    else form.villageLayout=true;
    const id=++seed;
    entries.push({seed:id,tool:'shed',houseSite:{x,z,yaw,size:16,form}});
    return id;
  }
  if(legacy){
    const hall=house(122,63,17,14,18,0);
    house(122,63,13,10,16,16,0,{...upper(hall),crown:.73,slate:true});
    house(105,56,10,0,39,19,0,{slate:true});
    house(139,56,9,0,35,16,0,{slate:true});
    house(90,74,13,12,17,12,.14,{crown:.41});
    house(77,66,8,0,23,0);
    house(161,69,14,13,16,13,-.18);
    house(174,67,8,0,26,12,0,{slate:true});
    // The inn, tower lookout, lakeside workshops and gate lodge.
    house(49,106,13,11,17,13,.36);
    house(35,101,8,0,22,11);
    house(63,99,8,9,12,8,.36);
    const lodge=house(226,86,15,12,15,0,-.24);
    house(226,86,11,9,13,12,-.24,{...upper(lodge),crown:.36});
    house(209,85,9,0,23,0);
    house(244,86,9,11,13,10,-.24);
    house(260,90,7,0,17,10,0,{stilts:10,slate:true});
    house(87,220,13,12,14,11,Math.PI+.13,{crown:.31,slate:true});
    house(72,213,8,0,19,9,0,{slate:true});
    house(175,217,12,11,15,12,Math.PI-.26);
    house(192,214,9,8,12,9,Math.PI-.26);
    house(246,173,12,10,15,12,Math.PI+.3,{slate:true});
    const turret=house(263,172,10,0,12,0,0,{stilts:10});
    house(263,172,7,0,12,12,0,{...upper(turret),slate:true});
  }else{
    const finish=(wall,paint='natural',roof='auto')=>({finish:{wall,paint,roof}});
    // High citadel: deep slate roofs and a single verdigris spire.
    const keep=house(122,63,17,14,18,0,0,finish('stone'));
    house(122,63,13,10,17,22,0,{...upper(keep),...finish('timber','natural','slate'),crown:.86});
    const spire=house(105,55,10,0,28,0,0,finish('stone'));
    house(105,55,8.5,0,18,24,0,{...upper(spire),...finish('plaster','natural','copper')});
    house(140,55,9,0,38,18,0,finish('stone','natural','slate'));
    house(90,74,13,12,18,14,.14,{...finish('plaster','honey','slate'),crown:.76});
    house(80,64,8.6,0,24,0,0,finish('stone'));
    house(161,69,14,13,17,15,-.18,{...finish('timber','natural','slate'),crown:.78});
    house(174,67,8,0,27,15,0,finish('plaster','natural','copper'));

    // West inn: a deep, timber-framed upper room over a low brick taproom.
    const inn=house(49,106,14,11,13,0,.36,finish('brick'));
    house(49,106,12.4,9.5,14,13,.36,{...upper(inn),...finish('timber','honey','clay'),crown:.9});
    house(34,101,8,0,21,12,0,finish('plaster','natural','clay'));
    house(64,100,8,9,12,8,.36,{...finish('board','walnut','cedar'),crown:.85});

    // East guildhall: a small clock on the lane and a covered watchtower.
    const lodge=house(226,86,15,12,15,0,-.24,finish('stone'));
    house(226,86,11,9,14,15,-.24,{...upper(lodge),...finish('plaster','rose','plum'),crown:.62});
    house(209,85,9,0,24,0,0,finish('brick'));
    house(245,86,8.6,10,39,17,.14,{...finish('brick','natural','plum'),landmark:'clock',crown:.08});
    house(259,88,7,0,15,10,0,{...finish('board','mist','plum'),stilts:6});

    // The sail plane is outside the miller's roof. The low connecting
    // workshop leaves a gap in the skyline between house and sails.
    house(91,217,12,11,13,12,Math.PI+.13,{...finish('lap','sage','cedar'),crown:.91});
    house(79,214,6,7,11,7,Math.PI+.13,finish('board','natural','cedar'));
    const mill=house(66,217,10,0,15,0,0,finish('stone'));
    house(66,217,8.4,0,19,13,0,{...upper(mill),...finish('plaster','natural','clay'),landmark:'mill'});

    // The carpenter's house faces both the garden and the road to the lake.
    const shop=house(175,217,13,11,12,0,Math.PI-.26,finish('brick'));
    house(175,217,10.8,9.4,13,15,Math.PI-.26,{...upper(shop),...finish('timber','natural','clay'),crown:.88});
    house(193,214,9,8,13,9,Math.PI-.26,{...finish('lap','honey','clay'),crown:.48});
    house(246,173,12,10,16,14,Math.PI+.3,{...finish('board','mist','copper'),crown:.84});
    const turret=house(263,172,10,0,12,0,0,{...finish('stone'),stilts:5.8});
    house(263,172,7,0,12,14,0,{...upper(turret),...finish('lap','natural','copper')});
  }
  bridge(136,135,136,177);
  bridge(211,115,229,163);
  fence('stone',[72,96],[89,105],[103,99],[121,96],[142,97],[155,101],[169,104],[185,96]);
  fence('stone',[202,101],[209,104],[221,105],[235,103],[252,99]);
  if(!legacy){
    fence('wood',[46,208],[52,217],[51,228],[60,235],[78,238],[88,235]);
    fence('wood',[152,244],[164,247],[188,244],[200,236],[208,225]);
  }
  fence('wood',[65,201],[77,198],[96,197],[111,202],[112,221]);
  fence('wood',[146,206],[162,202],[176,203],[196,205],[210,215]);
  fence('wood',[39,121],[49,126],[64,132],[77,132]);
  fence('wood',[96,120],[112,116],[123,121],[127,132]);
  fence('wood',[151,121],[167,125],[181,128],[195,129]);
  for(const [x,z,r] of [[116,124,6],[76,183,5],[155,210,5],[238,110,4]])path('campfire',r,[[x,z]]);
  // Large silhouettes on the far ridge, flowering orchards in the foreground.
  const trees=[
    [38,74,28],[52,69,32],[67,55,27],[83,44,34],[93,32,22],[143,27,20],[164,36,23],[175,46,26],
    [193,53,32],[201,65,25],[184,87,23],[188,95,15],[217,56,29],[236,60,24],[254,72,28],
    [24,90,26],[16,115,32],[23,128,21],[4,144,30],[15,166,24],[30,183,26],[47,191,22],
    [59,207,20],[94,175,14],[58,145,17],[71,112,17],[104,100,14],[151,120,14],
    [169,100,19],[195,108,17],[276,126,19],[277,111,30],[287,142,29],[286,156,18],[268,196,14],
    [223,198,19],[216,225,14],[202,235,14],[154,245,15],[105,232,16],[104,247,14],[44,155,14]];
  if(!legacy){
    // Leave clear sight lines across the gate, sails, shop windows and bridge.
    for(const tree of trees){
      const [x,z]=tree;
      const place=({59:[41,207,19],105:[119,249,13],104:z===100?[101,99,13]:[106,242,13],
        71:[79,121,13],94:[94,174,13],154:[144,247,14],216:[222,229,14],268:[278,188,15],
        276:[283,127,17],151:[151,120,13],195:[191,108,15],236:[233,49,20],58:[48,148,15],169:[180,96,14]})[x];
      if(place)tree.splice(0,3,...place);
    }
    trees.push([19,149,22],[62,48,26],[117,36,18],[205,48,18],[281,98,20],[236,208,16]);
  }
  for(const [i,[x,z,h]] of trees.entries()){
    const kind=h<=19||i%5===2?'blossom':i%4===0?'pine':'fir';
    path('tree',Math.max(13,Math.round(h*(h>20?.72:.89))),[[x,z]],{kind,fullness:86,leaf:kind==='blossom'?['fresh',null,'golden','fresh','violet',null][i%6]:null});
  }
  for(const [x,z,r] of [[61,149,4],[84,169,3],[100,163,4],[124,168,3],[155,138,4],[185,132,5],[201,173,4],[247,144,3],[121,120,3],[158,219,3],[66,178,4],[47,166,3]])path('stone',r,[[x,z]]);
  const beds=[[38,128],[62,137],[70,121],[82,112],[106,116],[122,134],[146,131],[163,114],[187,126],
    [199,103],[233,121],[252,111],[256,150],[207,178],[191,187],[167,188],[146,199],[123,196],[109,198],
    [96,182],[82,176],[59,173],[43,178],[56,199],[115,222],[154,232],[209,211],[263,187],[187,82],[68,85]];
  if(!legacy)beds.push([53,223],[86,234],[99,230],[167,238],[187,233],[203,220],[239,125],[257,109],[70,186],[116,85],[132,87]);
  for(const [i,[x,z]] of beds.entries()){
    path('bush',4.5+i%3,[[x,z]],{blossom:i%2?'pink':'white'});
    path('flowers',5,[[x+5,z+3],[x+7,z+1],[x+8,z-2]],{bloom:['white','yellow','pink','violet'][i%4],grown:95});
  }
  if(!legacy){
    for(const [x,z,bloom] of [[80,236,'yellow'],[108,219,'white'],[190,237,'pink'],[51,200,'yellow'],[135,87,'violet']]){
      for(const offset of [-2.4,1.4])path('flowers',3.5,[[x-6,z+offset-1],[x,z+offset],[x+5,z+offset-1]],{bloom,grown:100});
    }
  }
  for(const [x,z] of [[136,182],[135,128],[131,108],[156,104],[110,110],[95,114],[182,116],[218,109],[62,118],[77,190],[111,186],[156,189],[202,194],[233,159],[122,99]]){
    const id=++seed;entries.push({tool:'villager',seed:id,resident:{id,x,z}});
  }
  return entries;
}

export function worldSwitch(){
  if(nocturne)return atlasNavigation({guide:nightGuide});
  if(capital)return atlasNavigation({guide:capitalGuide});
  if(yun)return atlasNavigation({guide:yunGuide});
  const point=brook?[240,354,'暮溪镇 · 南门',district]:
    throne?[240,339,'烬铁王座',mountainRegion]:
    elf?[133,231,'星月林庭',groveDistrict]:null;
  return atlasNavigation(point?{
    walk:()=>window.cottage.tools.villagers.walk.tour(...point),
    label:elf?'从花市漫游':'从南门漫游'
  }:{});
}
