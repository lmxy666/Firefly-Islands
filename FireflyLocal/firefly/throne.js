import {benches,cliffGrade,cliffHomes,carved} from './cliff-city.js';
// North is -Z. These survey coordinates also drive the walking tour and fixtures.
export const throne=typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='throne';
export const ranges=throne&&new URLSearchParams(location.search).get('edition')!=='classic';
export const oldThroneKey='cottage-island-iron-throne-v1';
export const rangeKey='cottage-island-iron-throne-v2';
export const throneKey=carved?'cottage-island-iron-throne-v3':ranges?rangeKey:oldThroneKey;
// x,z,foot radius,relief,rock type. The same survey feeds scenery and navigation.
export const crest=[
  [91,69,43,93,'ridge'],[126,43,49,142,'snow'],[160,32,53,175,'snow'],
  [177,57,31,108,'spire'],[200,22,37,105,'snow'],[235,13,34,66,'ridge'],
  [275,17,32,81,'ridge'],[314,39,45,102,'snow'],[341,51,36,67,'ridge'],
  [366,64,40,77,'spire'],[394,79,37,101,'snow'],[413,101,29,66,'ridge'],
  [63,92,33,79,'snow'],[39,130,25,64,'ridge'],[32,153,17,49,'spire'],
  [99,107,29,73,'spire'],[127,91,34,61,'ridge'],[148,76,28,76,'snow'],
  [145,113,15,43,'basalt'],[335,88,30,46,'ridge'],[364,104,21,29,'basalt'],
  [330,116,9,21,'spire'],[156,72,15,57,'spire'],[39,189,13,21,'basalt'],
  [446,164,20,54,'spire'],[466,194,14,26,'ridge'],
  [56,279,25,56,'ridge'],[83,300,29,69,'snow'],[107,316,20,48,'spire'],
  [134,331,18,33,'ridge'],[158,350,19,25,'basalt'],[181,365,12,17,'slab'],
  [199,361,14,13,'ridge'],[222,369,9,12,'slab'],[274,356,26,16,'slab'],
  [315,351,21,29,'ridge'],[342,329,16,26,'basalt'],[374,310,33,41,'ridge'],
  [405,288,27,34,'basalt'],[429,267,14,21,'spire']
];
export const keptPeak=(x,z)=>!carved||!(z>70&&z<125&&x>78&&x<382);
export const ridgeBlocks=crest.filter(([x,z])=>keptPeak(x,z)).map(([x,z,r])=>[x,z,Math.min(r*.8,z<40?36-z:r)]);
export function throneShore(){
  return Array.from({length:264},(_,i)=>{
    const a=i*Math.PI/132,r=1+.023*Math.sin(7*a+.3)+.016*Math.cos(13*a)+.013*Math.sin(21*a);
    const curve=x=>Math.sign(x)*Math.pow(Math.abs(x),.83);
    const shape=ranges?r+.053*Math.sin(a*3+.32)-.036*Math.sin(6*a-1)+.026*Math.cos(11*a)+.013*Math.sin(31*a):r;
    return [240+240*shape*curve(Math.cos(a)),190+188*shape*curve(Math.sin(a))];
  });
}
const linear=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
const smooth=(a,b,x)=>{const t=linear(a,b,x);return t*t*(3-2*t)};
export const rift=x=>230+7*Math.sin((x-240)/38)+4*Math.sin((x-240)/16)
  +(ranges?8*Math.sin((x-240)/29)*smooth(10,60,Math.abs(x-240))*smooth(0,45,Math.min(Math.abs(x-93),Math.abs(x-376))):0);
export function throneGrade(x,z){
  const dx=Math.abs(x-240),dz=Math.abs(z-rift(x));
  const cliff=smooth(14,45,dx);
  // The processional stairs sit on two continuous ramps. Keep the 2.4-unit
  // navigation grid below the resident step limit all the way to the door.
  const a=linear(76,118,z),b=linear(120,151,z);
  const upper=26*(1-a+cliff*(a-smooth(77,92,z)));
  const middle=16*(1-b+cliff*(b-smooth(128,145,z)));
  const shoulder=1-smooth(76,138,dx);
  const rim=15*smooth(173,234,dx)*(1-smooth(78,197,z));
  const ridge=29*(1-smooth(15,35,z));
  const south=6*smooth(302,362,z);
  const base=13+shoulder*(upper+middle)+ridge+rim-south-18*(1-smooth(17,25,dz));
  if(!ranges)return base;
  const shoulderWest=1-smooth(124,170,x),flank=1-smooth(64,144,z);
  const terraces=13*shoulderWest*flank+7*smooth(243,300,x)*smooth(76,98,z)*(1-smooth(121,151,z));
  const fracture=Math.sin(x*.047+z*.059)*.51+Math.sin(z*.14-x*.062)*.28+Math.cos(x*.17+z*.2)*.21;
  const foot=smooth(294,359,z)*smooth(27,115,dx);
  const wild=Math.max(smooth(167,218,dx),foot,flank*smooth(58,103,dx));
  const grade=base+terraces+smooth(27,45,dz)*wild*(6+6*fracture+3*Math.sin(.061*x))+
    smooth(304,349,z)*smooth(110,152,240-x)*15;
  return carved?cliffGrade(x,z,grade):grade;
}
export function district({x,z}){
  if(carved&&x<86&&z>155&&z<190)return '西岭空港';
  if(z>307)return '山脚营地';
  if(z>262)return '钢铁城门';
  if(z>197)return '熔岩深渊';
  if(x<134)return '霜晶矿场';
  if(x>346)return '赤铜大熔炉';
  if(z>146)return '铸印集市';
  if(z>89)return '上城回廊';
  return '先祖王殿';
}
export const stalls=carved?[[216,158],[206,186],[263,157],[284,187]]:ranges?[[191,161],[206,186],[277,159],[294,184]]:[[205,163],[205,187],[275,163],[275,187]];
export const monuments=[...(carved?[[216,134,6],[264,134,6]]:[[184,73,10],[296,73,10]]),[240,19,2],[216,176,5],[264,176,5],
  [219,285,6],[261,285,6],[57,134,5],[87,134,5],[72,122,8],[382,127,9],[435,141,8],[401,138,15],[421,142,7],
  [209,322,5],[193,322,5],[226,330,3],[51,131,6],[401,154,5]];
export function rounds(p,minute){
  const stations=[[75,166,'view'],[395,168,'fire'],[225,176,'wave'],[254,180,'snack'],[228,90,'view'],[241,276,'view']];
  const i=p.id%stations.length;
  const [x,z,action]=minute<665||minute>860&&minute<1030?stations[i]:
    minute<860?[i%2?225:255,162+6*(i%4),'snack']:[i%2?225:255,178,'wave'];
  return {x,z,action};
}

export function throneTown({entries,house,upper,road,lake,fence,path}){
  const line=(a,b,f)=>Array.from({length:1+Math.round((b-a)/6)},(_,i)=>f(a+6*i));
  lake(17,...line(18,462,x=>[x,rift(x)]));
  lake(7,[400,161],[416,172],[418,196],[397,211],[390,226]);
  lake(6,[426,181],[444,188],[444,211]);
  for(const u of [-5,0,5]){
    road([240+u,299],[240+u,268],[240+u,258]);
    road([240+u,201],[240+u,174],[240+u,127],[240+u,94],[240+u,74]);
  }
  road([240,356],[240,301]);road([240,335],[220,335],[202,334],[183,326]);
  road([240,314],[262,323],[299,329],ranges?[329,313]:[332,321]);
  road([50,176],[86,176],[122,176],[159,176],[199,176],[240,176],ranges?[275,170]:[283,176],ranges?[325,173]:[320,176],[365,176],[406,176]);
  for(const x of [225,255])road([x,150],[x,194]);
  if(carved){for(const b of benches)road(...b.route.map(([x,z])=>[x,z]));}
  else if(ranges)road([158,168],[181,165],[209,150],[237,151],[261,142],[284,141]);
  else road([157,151],[191,151],[237,151],[291,151],[323,151]);
  if(ranges)road([160,179],[195,195],[241,196],[269,190],[310,175]);
  else road([153,189],[194,192],[241,196],[283,196],[327,196]);
  road([72,131],[72,176],[82,199]);road([397,168],[390,177],[376,196]);
  road([93,199],[93,190],[116,176],carved?[130,166]:[116,154]);
  road([376,199],[359,176],carved?[367,158]:[364,148]);
  road([94,265],[124,281],[170,294],[216,300],[240,300],[269,300],[323,291],[373,270],[376,260]);
  for(const s of [-1,1]){
    if(!carved){
    road([ranges&&s<0?200:240+s*45,111],[240+s*45,127],[240+s*11,127],[240,121]);
    road([240+s*70,129],[240+s*46,127]);
    road([240+s*75,175],ranges&&s>0?[307,159]:[240+s*75,164]);
    }
    road([240+s*84,180],[240+s*84,192]);
    road([240+s*44,301],[240+s*44,293]);
  }
  const part=(kind,u=.5,h=.7,size=1,side=0)=>({kind,u,h,size,side});
  const fort=(x,z,w,d,h,r,metal='stone',cap='slate',options={},yaw=0)=>{
    const {parts=[],...other}=options;
    return house(x,z,w,d,h,r,yaw,{finish:{wall:metal,roof:cap,paint:'natural'},
      crown:d?.57:.08,parts:parts.map((p,i)=>({...p,id:i+1})),...other});
  };
  const panes=(...us)=>us.map((u,i)=>({id:i+1,side:0,u,h:.50,surface:'wall'}));
  const dais=fort(240,55,32,18,32,0,'stone','slate',{court:'throne',windows:panes(.12,.88),
    parts:[part('mask',.5,.71,2),part('standard',.27,.57,2),part('standard',.73,.57,2),part('brazier',.38,.29),part('brazier',.62,.29)]});
  const throneRoom=fort(240,55,24,14,24,0,'timber','slate',{court:'council',...upper(dais),windows:panes(.18,.82),parts:[part('anvil',.5,.54,2)]});
  fort(240,55,18,11,17,26,'stone','cedar',{...upper(throneRoom),court:'vault',crown:.34,windows:panes(.25,.5,.75)});
  for(const s of [-1,1]){
    fort(240+s*34,53,11,0,ranges&&s<0?44:62,ranges&&s<0?0:26,'lap','slate',{parts:[part('mask',0,.8,2)]});
    fort(240+s*48,52,10,12,31,15,'plaster','copper',{parts:[part('spire')]});
    if(!carved){
    const x=ranges?(s<0?199:283):240+s*46;
    const terraceZ=ranges?(s<0?107:101):106;
    const block=fort(x,terraceZ,23,13,19,0,'plaster','slate',{windows:panes(.17,.83),parts:[part('standard',.33,.64),part('standard',.67,.64)]});
    for(const u of [-1,1]){
      fort(x+u*13,terraceZ,9,10,ranges&&s>0?14:19,u*s>0?15:0,'stone','copper',{...upper(block,u*13/23),hall:'skyHall',windows:panes(.5),
        parts:u*s>0?[part('balcony',.5,.32)]:[part(s>0?'watch':'belfry')]});
    }
    fort(ranges?x+s*26:240+s*72,104,9,0,ranges&&s<0?46:34,13,'board','slate');
    fort(ranges&&s>0?307:240+s*77,ranges&&s>0?149:154,13,11,15,13,'brick',s>0?'clay':'copper',{parts:[part('awning',.5,.79)]});
    fort(ranges&&s>0?323:240+s*93,150,7,0,ranges&&s>0?32:24,10,'plaster','slate');
    }
    fort(240+s*84,ranges&&s<0?191:194,12,9,ranges&&s<0?11:16,10,'stone','copper',{parts:[part('chimney',.24,.66,0,2)]},Math.PI);
    fort(240+s*109,ranges&&s<0?189:194,7,0,ranges&&s<0?29:21,0,'lap');
    const g=fort(240+s*42,285,13,12,22,0,'stone','slate',{windows:panes(.22,.78),parts:[part('standard',.5,.72,1)]});
    fort(240+s*42,285,10,0,ranges&&s>0?10:17,ranges&&s>0?0:16,'lap','slate',{...upper(g)});
    fort(240+s*65,ranges&&s<0?277:282,12,9,15,0,'plaster','copper',{parts:[part('watch')]});
    fence('stone',[240+s*50,292],[240+s*80,285],[240+s*105,275],[240+s*127,274]);
    if(!carved)fence('stone',[240+s*28,90],[240+s*58,87],[240+s*88,97],[240+s*98,122]);
  }
  if(carved){
    cliffHomes(fort,upper,part,panes);
    // Detached overlooks project from the rock into the street.
    for(const [x,z,r,h,roof,cap] of [[139,147,8,38,11,'plum'],[337,156,8,32,12,'copper'],
       [203,138,7,27,0,'slate'],[276,137,7,24,10,'slate']]){
      road([x,z+r],[x+(x<240?4:-4),z+r+8],[x+(x<240?6:-6),174]);
      fort(x,z,r,0,h,roof,'lap',cap,{parts:[part('mask',0,.77)]});
    }
  }else{
  fort(116,143,14,11,17,13,'plaster','slate',{parts:[part('fireplace',.35,.66,1,3)]});
  fort(132,140,7,0,27,11,'board','plum');
  fort(364,137,14,12,19,14,'brick','clay',{parts:[part('chimney',.72,.58,2,2),part('mill',.5,.74,0)]});
  fort(348,134,7,0,28,12,'stone','clay');
  }
  fort(402,191,7,9,17,7,'brick','clay',{parts:[part('wheel',.5,.5,1,1),part('chimney',.5,.65,1,2)]});
  fort(174,312,11,9,13,9,'plaster','copper',{parts:[part('pergola',.5,.56,0)]});
  fort(307,313,11,9,12,8,'brick','clay');
  for(const [i,[x,z,x2,z2]] of [[240,199,240,261],[93,196,93,266],[376,194,376,262]].entries()){
    entries.push({tool:'bridge',seed:710000+i,bridgeSite:{a:{x,z},b:{x:x2,z:z2},stone:true,royal:i===0}});
  }
  for(const [x,z] of [[220,78],[260,78],[159,128],[321,128],[195,182],[285,182],[226,330],[130,272],[348,272],[379,161]])
    if(!carved||z>190||z<80)path('campfire',5,[[x,z]]);
  for(const [i,[x,z]] of (ranges?[[65,190],[106,161],[138,128],[349,110],[427,183],[104,283],[144,309],[165,337],[264,345],[299,342],[361,289]]:[[136,118],[346,111],
    [30,175],[34,149],[42,191],[53,183],[453,160],[61,266],[86,281],[95,302],[110,295],
    [121,314],[136,329],[160,340],[178,350],[205,360],[274,361],[332,342],[345,332],[371,314],[382,303],
    [396,288],[421,277],[410,277],[78,269],[167,269],[313,269],[284,353],[151,194]]).entries())
    if(!carved||x<85||x>395||z>200)path('tree',12+(i*7)%10,[[x,z]],{kind:'fir',fullness:78,leaf:null});
  for(const [i,[x,z]] of [[48,136],[53,152],[90,146],[98,132],[92,159],[121,113],[104,121],[38,165],[62,191],[105,200],
    [144,117],[156,81],[324,81],[376,114],[424,167],[438,158],[389,162],[365,187],[401,274],[363,299],
    [314,342],[204,350],[156,326],[128,284],[81,284],[117,269],[167,202],[307,202],[174,130],[307,129]].entries()){
    if(carved&&z<173&&x>78&&x<380)continue;
    path('stone',4+i%4,[[x-5,z-1]],ranges?{rockType:['slab','ridge','ore','basalt'][i%4]}:{});
    path('bush',i<10?6+i%4:4+i%3,[[x,z]],{blossom:x>350?'pink':i%3===1?'white':null});
  }
  if(ranges)for(const [x,z,size,rockType] of [[94,122,9,'basalt'],[122,113,8,'spire'],[139,166,7,'slab'],
      [195,140,8,'slab'],[271,139,8,'ridge'],[351,162,7,'basalt'],[37,164,9,'ridge'],[76,259,11,'basalt'],
      [127,265,10,'spire'],[286,268,6,'slab'],[338,264,10,'ridge'],[267,323,7,'slab'],[219,351,9,'slab'],
      [288,340,12,'ridge'],[322,333,8,'spire'],[126,305,10,'basalt'],[353,302,12,'ridge']])
    if(!carved||z>200||x<70)path('stone',size,[[x,z]],{rockType});
  if(carved)for(const [x,z] of [[175,133],[148,123],[122,144],[135,111],[291,123],[323,118],[347,115],
     [324,172],[97,163],[82,154],[343,171],[394,181],[271,267],[207,267],[193,335]]){
    path('stone',4,[[x,z]],{rockType:'slab'});
  }
  for(const [i,[x,z]] of [carved?[89,168]:[79,164],[375,172],[215,166],[273,176],[207,126],[232,265],[95,180],[385,181],
    [221,186],[279,170],[270,127],[249,309],[114,176],[364,171],[230,162],[251,191],[243,86],[184,298]].entries()){
    const id=53100+i;
    if(carved&&[4,10,12].includes(i)){const [u,v]=benches[i===4?0:i===10?3:1].route[2];entries.push({tool:'villager',seed:id,resident:{id,x:u,z:v}});continue;}
    entries.push({tool:'villager',seed:id,resident:{id,x,z}});
  }
  if(carved){
    road([54,176],[56,184],[68,184],[83,181],[88,175]);
    road([72,152],[87,161],[88,175]);
    entries.push({tool:'airport',seed:713070,airSite:{x:68,z:170}});
  }
  return entries;
}
