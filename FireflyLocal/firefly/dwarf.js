// World identity is fixed at navigation time. Use the same entry schema as Willow.
import {throne} from './throne.js';
export const dwarf=throne||typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='ember';
export const insignia={mask:'祖灵面',anvil:'翼锤徽',standard:'氏族旗',brazier:'熔火盆'};
export const works={ancestor:'先祖像',smelter:'冶炼炉',cog:'大齿轮',gatehouse:'堡门楼'};
export const forgeLabels={...insignia,...works,clock:'齿轮钟',mill:'风轮机',balcony:'守望台',awning:'铁甲檐',
 terrace:'堡台',arcade:'石拱廊',gazebo:'铜顶亭',pergola:'铁棚架',spire:'晶尖塔',belfry:'机芯塔',watch:'烽火台',garden:'晶石庭',
 basement:'地窖',attic:'塔阁',fireplace:'锻炉',chimney:'炉烟囱',wheel:'熔流轮',dock:'铸铁栈',
 autoHall:'自动',timberHall:'铁廊',skyHall:'云桥',noHall:'断开',remove:'拆除'};
export const forgeHills=[[141,43,60,26],[107,60,37,10],[182,60,37,10],[56,87,37,13],[239,94,36,10],
  [23,153,31,12],[259,178,35,14],[69,210,35,7],[135,146,55,-2],[177,243,28,5]];

export function forgeTown({entries,house,upper,road,lake,fence,bridge,path}){
  lake(10,[30,150],[59,155],[82,145],[107,144],[141,153],[174,151],[204,140],[228,138],[254,151]);
  lake(12,[58,150],[78,154],[94,152]);
  lake(12,[176,154],[191,168],[213,174],[224,192],[217,206]);
  lake(7,[204,140],[216,132],[228,130]);
  road([142,65],[142,106],[141,136]);
  road([141,170],[141,194],[137,212],[145,237],[142,250]);
  road([36,123],[63,115],[83,119],[114,106],[142,106],[174,108],[197,120],[232,111],[255,115]);
  road([68,95],[63,115],[61,134]);
  road([60,174],[76,189],[100,185],[119,193],[141,194],[169,194],[186,206],[192,227]);
  road([230,94],[232,111],[244,121]);
  road([113,85],[111,106],[114,120]);
  road([169,86],[174,108],[174,120]);
  road([88,211],[90,187]);
  road([252,156],[252,181],[242,203],[223,219],[192,227]);
  const build=(x,z,w,d,h,r,roof='copper',wall='stone',yaw=0,opt={})=>
    house(x,z,w,d,h,r,yaw,{finish:{wall,roof,paint:'natural'},crown:d?.72:.11,...opt});
  const hall=build(142,57,20,15,21,0,'copper','stone',0,{parts:[{id:1,kind:'clock',side:0,u:.5,h:.75,size:0},
    ...[-1,1].map((s,i)=>({id:i+2,kind:'standard',side:0,u:.5+s*.183,h:.68,size:1}))]});
  build(142,57,15,11,18,16,'copper','stone',0,{...upper(hall),crown:.5,parts:[{id:1,kind:'balcony',side:0,u:.5,h:.29,size:2}]});
  for(const sign of [-1,1]){
    build(142+sign*24,55,9,0,35,17,'slate','lap',0,{parts:[{id:1,kind:'mask',side:0,u:0,h:.83,size:2}]});
    build(142+sign*36,65,9,10,15,9,'copper','brick');
    build(142+sign*21,91,7,0,20,0,'slate','board');
  }
  build(68,86,14,11,15,13,'slate','stone',.12,{parts:[{id:1,kind:'awning',side:0,u:.5,h:.75,size:1}]});
  build(50,82,8,0,23,11,'copper');
  build(229,82,14,12,17,12,'copper','brick',-.16);
  build(245,78,8,8,28,8,'slate','plaster',0,{parts:[{id:1,kind:'anvil',side:0,u:.5,h:.545,size:0}]});
  build(88,219,13,10,14,11,'copper','timber',Math.PI);
  build(72,216,7,0,18,0);
  build(241,180,9,10,15,12,'slate','stone',Math.PI*.5);
  bridge(141,134,141,172);bridge(61,132,60,176);bridge(244,120,252,159);
  fence('stone',[72,101],[95,94],[121,91],[163,91],[189,95],[217,102]);
  fence('stone',[47,184],[62,198],[63,218],[68,229]);
  fence('stone',[207,222],[229,229],[250,211],[265,180]);
  fence('wood',[101,210],[108,217],[108,231],[98,238]);
  for(const [x,z] of [[124,116],[159,116],[185,189],[52,123],[227,116]])path('campfire',5,[[x,z]]);
  for(const [x,z,h] of [[34,89,20],[53,65,24],[74,57,20],[87,38,23],[108,33,24],[135,22,21],[161,28,24],[189,41,25],
    [207,54,19],[230,58,20],[265,88,23],[281,121,21],[273,161,20],[267,191,15],[223,233,14],[174,235,15],
    [106,245,14],[57,224,14],[39,196,17],[21,175,19],[12,138,22],[22,108,18],[93,81,14],[201,88,15],
    [85,131,13],[109,174,14],[164,178,12],[207,120,13],[32,167,14],[276,145,16]])
    path('tree',h,[[x,z]],{kind:'fir',fullness:88,leaf:null});
  for(const [i,[x,z]] of [[35,134],[52,113],[77,102],[99,118],[126,131],[157,133],[184,117],[203,100],[258,125],
    [236,162],[218,154],[211,193],[196,185],[190,237],[158,218],[120,238],[115,205],[96,165],[73,175],[41,181],
    [30,105],[69,61],[116,77],[166,78],[253,97],[266,172],[80,198],[162,198],[109,131],[223,106]].entries()){
    path('stone',4+i%3,[[x-5,z-2]]);
    path('bush',5+i%4,[[x,z]],{blossom:[null,'white','pink',null][i%4]});
    path('flowers',4,[[x+6,z+3],[x+9,z+2]],{bloom:['white','yellow','violet'][i%3],grown:96});
  }
  for(const [x,z] of [[141,187],[140,125],[115,108],[160,104],[63,121],[196,120],[230,106],[174,194],[105,187],[142,81]]){
    const id=46000+entries.length;
    entries.push({tool:'villager',seed:id,resident:{id,x,z}});
  }
  return entries;
}
