// Willowbrook. The save consists of normal strokes, keyed independently of
// the two earlier showcases. X increases eastwards, Z increases southwards.
export const brook=typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='willowbrook';
export const brookKey='cottage-island-willowbrook-v1';
const pi=Math.PI;
export function brookShore(){
  return Array.from({length:240},(_,i)=>{
    const a=i*pi/120,r=1+.035*Math.sin(5*a+.7)+.024*Math.cos(9*a+.7)+.019*Math.sin(16*a)+.011*Math.sin(23*a);
    return [240+244*r*Math.cos(a),190+192*r*Math.sin(a)];
  });
}
const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
export const knolls=[[129,51,42,15],[59,136,42,8],[53,229,39,8],[139,313,38,6],[342,315,31,5],[208,354,24,3],[419,150,32,4],[279,29,26,6],[320,68,25,5]];
export function brookGrade(x,z){
  const hill=(u,v,w,d)=>{
    const a=(x-u)/w,b=(z-v)/d,q=a*a+b*b;
    return q>=1.21*1.21?0:q<=.59*.59?1:1-smooth(.59,1.21,Math.hypot(a,b));
  };
  const valley=3.2*(1-smooth(92,187,z));
  return valley+31*hill(238,49,100,75)+13*hill(362,85,72,58)+6*hill(110,91,48,52)
    +3.4*hill(168,276,50,42)+3.2*hill(373,270,46,40)
    -3.7*smooth(361,455,x)*smooth(190,235,z);
}
// Level building lots before foundations are sampled, retaining sloped verges.
export function lots(x,z,h){
  const pad=(a,b,w,d,k,r)=>{
    const q=Math.max(0,Math.abs(x-a)-w,Math.abs(z-b)-d);
    h+=(k-h)*(1-smooth(0,r,q));
  };
  pad(240,52,61,30,35,32);
  pad(355,79,44,16,17,24);
  pad(386,136,35,13,8,20);
  pad(240,145,33,15,1.55,13);
  // Keep the mill and its neighbour out of the spillway. The lane on the
  // east side slopes down continuously to the lower bridge.
  pad(112,140,12,14,5.06,12);
  pad(145,145,14.6,13,5.23+(144-z)*.065,10);
  // The upper crossing is across the hillside. Cut a level shelf through
  // both banks at the width of the planks before sampling the millstream.
  pad(126,120,19.4,5.32,7.04,10.72);
  pad(117.5,164,16.25,5.3,4.64,7.5);
  if(x>94&&x<167&&z>57&&z<178){
    // Cut *after* grading both approaches. A flat pad under either bridge
    // acts like a dam and eventually floods the quays and two entrances.
    const centre=z<78?127+(z-60)*10/18:z<99?137-(z-78)*11/21:z<144?126:
      z<161?126-(z-144)*7/17:119+(z-161)*4/14;
    const d=Math.abs(x-centre),s=smooth(57,61,z)*(1-smooth(169,178,z));
    const bed=z<113?5.44+(113-z)*.345:5.44-(z-113)*.093;
    const target=bed-(1-smooth(78,111,z))*1.82;
    const cutWidth=2.68+1.54*smooth(132,154,z);
    const trench=1-smooth(cutWidth,cutWidth+3.1,d);
    const lip=(1-smooth(6,10,d))*smooth(5,6,d)*.45;
    h+=(target-h)*trench*s+lip*s;
  }
  pad(240,333,36,12,1,10);
  // Keep the processional stair gentle enough for the 2.4-unit resident grid.
  if(z>=77&&z<133){
    const ramp=35-33.45*Math.min(1,(z-77)/53);
    h+=(ramp-h)*(1-smooth(16,41,Math.abs(x-240)));
  }
  // The east stream runs downhill to the lip instead of pooling behind it.
  if(x>445){
    const t=smooth(445,455,x)*(1-smooth(4,11,Math.abs(z-244-(x-450)*.46)));
    h+=(.6-(x-445)*.15-h)*t;
  }
  return h;
}
export function paved(x,z){
  return x>442&&Math.abs(z-244-(x-450)*.46)<9||
    Math.abs(x-240)<33&&z>=129&&z<=164||
    Math.abs(x-240)<6.5&&z>=76&&z<130||
    x>327&&x<351&&z>279&&z<300;
}
export const lampRows=[86,102,116,131,162,228,311,344];
export const square={x:240,z:146,r:6.8};
export const stalls=[[214,140,0],[214,155,0],[266,140,pi],[266,155,pi]];
// Use a continuous ramp through the high edges of the stone stair treads.
export function brookPaving(x,z){
  if(z>76&&z<132&&Math.abs(x-240)<4.45)
    return .685*smooth(76.2,78.15,z)*(1-smooth(129.7,131.5,z));
  return (z>=131.25&&z<=160.75&&Math.abs(x-240)<Math.min(29,45-Math.abs(z-146)*1.5))?.18:0;
}
export function district({x,z}){
  if(z>164&&z<225&&x>420)return '东岸飞港';
  if(z>319&&Math.abs(x-240)<58)return '南门';
  if(z>214)return x>317?'麦穗农场':'南岸民居';
  if(x<158)return z<128?'松林山径':'溪畔磨坊';
  if(x>309)return z<116?'东山修道院':'镜湖庄园';
  if(z<114)return '北山城堡';
  return z>173?'中央河道':'喷泉市集';
}
const work={farm:[342,280,'flowers'],mill:[117,161,'water'],lake:[338,164,'water'],abbey:[356,111,'read'],
  keep:[239,91,'view'],gate:[231,315,'view'],grove:[90,117,'tree'],market:[220,145,'wave'],village:[195,275,'flowers']};
// Pick a local destination, leaving route selection, meals, sleep and crowd
// avoidance to the regular simulation. User orders always take priority.
export function outing(p,minute){
  if(!work[p.job])return;
  const choices=minute<675?[work[p.job]]:minute<840?[[220,143,'snack'],[257,149,'snack'],[186,165,'snack'],[279,166,'snack']]:
    minute<1020?[[350,163,'water'],[154,118,'read'],[328,113,'read'],[250,168,'view'],[171,222,'read']]:
    [[216,302,'view'],[263,168,'snack'],[92,177,'view'],[310,268,'view'],[171,219,'view']];
  const [x,z,action]=choices[p.id%choices.length];
  return {x,z,action};
}
// These two permanent springs feed a narrow mill race, not a full-size
// river. Preserve their historic positions so old saves use the same inlet
// rates without rewriting construction or resetting any poured water.
const race=[
  {radius:4,rate:5.9,path:[[127,60],[137,78],[126,99],[126,122],[126,144],[119,161],[123,175]]},
  {radius:3.6,rate:1.74,path:[[126,136],[126,145],[121,157]]}
];
export function springSupply(x,z,radius){
  if(!brook)return;
  return race.find(r=>r.path[0][0]===x&&r.path[0][1]===z&&r.radius===radius)?.rate;
}
export function brookPlan(){
  const log=[];let seed=750000;
  const stroke=(tool,size,sites,opt={})=>log.push({tool,seed:++seed,sites,pick:{tool,size:{[tool]:size},...opt},
    stamps:sites.map(([x,z])=>[x,160,z]),way:[0,-1,0]});
  const road=(...points)=>stroke('road',4.4,points);
  const fence=(style,...points)=>stroke('fence',9,points,{fenceStyle:style});
  const lake=(r,...points)=>stroke('water',r,points,{waterMode:'pond'});
  const stream=(r,...points)=>stroke('water',r,points,{waterMode:'spring'});
  const bridge=(x,z,u,v,stone=false)=>log.push({tool:'bridge',seed:++seed,bridgeSite:{a:{x,z},b:{x:u,z:v},stone}});
  // Forest spring, mill race, navigable lower reaches and the spillway.
  lake(9,[122,172],[149,188],[180,192],[207,187],[241,193],[272,195],[300,190],[340,195],[370,201]);
  lake(14,[153,192],[185,199],[200,195]);
  lake(17,[326,198],[350,207],[381,204],[397,194]);
  lake(13,[342,187],[370,187],[398,194]);
  lake(10,[367,219],[390,213],[401,199]);
  for(const {radius,path} of race)stream(radius,...path);
  lake(6,[399,210],[418,219],[426,233],[438,239],[450,244]);
  stream(5,[455,246],[461,249],[469,253],[484,256]);
  stream(5.5,[465,251],[474,255]);
  // Centre line stays open through both town gates. A ring skirts the fountain.
  stroke('road',5.7,[[240,357],[240,331],[239,312],[245,288],[241,261],[240,214]]);
  stroke('road',5.2,[[240,172],[240,159],[228,155],[227,140],[240,132],[240,111],[240,74]]);
  road([240,159],[252,155],[253,139],[240,132]);
  road([207,147],[225,147]);road([253,147],[273,147]);
  road([189,143],[203,147],[210,147]);road([270,147],[290,144]);
  // A broad apron suppresses grass beneath the paving and counters.
  for(const z of [135,143,151,157])road([214,z],[266,z]);
  // Citadel and abbey paths.
  road([193,80],[196,98],[220,103],[240,99],[264,102],[284,96],[287,81]);
  road([203,99],[203,71]);road([277,99],[277,71]);
  road([240,120],[208,121],[185,115],[159,125],[141,120]);
  road([191,111],[191,131]);road([235,121],[273,119],[306,123],[329,112],[360,111],[383,115],[398,115]);
  road([355,113],[355,91]);road([329,112],[329,91]);road([383,115],[383,92]);
  road([301,122],[286,144],[306,164],[325,165],[359,165],[392,166],[413,159]);
  road([367,165],[367,148]);road([402,164],[402,148]);
  // Forest, mill and inn.
  road([63,123],[86,120],[111,120]);road([86,120],[88,92]);road([65,121],[46,139],[50,161],[84,169],[109,152]);
  road([71,165],[68,159]);road([151,124],[139,133],[137,154],[152,161],[137,170]);
  road([154,163],[174,164],[174,155]);road([152,161],[175,165],[201,164],[240,168],[278,165],[310,167],[325,158]);
  road([110,153],[93,151],[83,169]);road([76,166],[75,202],[79,220],[96,225],[128,228],[150,215]);
  // The residential lanes join the fields, mill and farm.
  road([84,244],[99,226],[143,233],[175,223],[208,223],[240,227],[272,224],[296,216],[323,235],[355,244],[391,237],[407,252]);
  road([107,231],[108,241]);road([148,232],[148,241]);road([188,223],[188,239]);
  road([106,227],[95,257],[112,273],[142,272],[167,280],[197,272],[215,286],[245,288],[272,282],[299,282],[324,267],[354,268],[385,268],[407,251]);
  road([116,272],[116,261]);road([154,278],[154,295]);road([190,275],[190,294]);
  road([209,222],[216,241],[215,285]);road([272,223],[270,250],[271,285],[264,308],[241,314]);
  road([271,253],[288,252]);road([300,281],[300,268]);road([289,284],[289,298]);
  road([342,242],[342,253]);road([361,268],[360,282]);road([387,269],[385,258]);
  road([197,274],[220,287],[226,310],[225,318],[240,315],[257,320],[272,326]);
  road([223,318],[222,329]);road([257,319],[258,331]);
  // Each part is attached to its storey. Dormers and bay windows stay editable.
  const part=(kind,side=0,u=.5,h=.56,size=1)=>({kind,side,u,h,size});
  const crown=(k,size=1)=>part(k,0,.5,1,size);
  const stack=(id,u=0,v=0)=>({support:{id,u,v,turn:0}});
  function house(x,z,w,d,wall,roof,style,parts=[],yaw=0,opt={}){
    const round=!d;d=d||w;
    const [skin,colour='natural',tiles='clay']=style.split('/');
    const windows=[];
    const pane=(side,u,h,surface='wall')=>windows.push({id:windows.length+1,side,u,h,surface});
    if(round){
      for(let j=0;j<6;j++)if(!opt.landmark||j>0&&j<5)pane(0,(j+.51)/6,.55);
      if(wall>=25)for(let j=0;j<5;j++)pane(0,(j+.35)/5,.79);
    }else{
      for(const side of [0,2]){
        for(const u of [.2,.8])pane(side,u,wall>20?.31:.53);
        if(wall>20||opt.support&&w>=10)for(const u of [.39,.5,.61])pane(side,u,wall>20?.72:.53);
      }
      if(!opt.blind)for(const side of [1,3]){
        if(parts.some(p=>p.side===side&&['wheel','fireplace','mill','chimney'].includes(p.kind)))continue;
        for(const u of d>10?[.39,.57]:[.5])pane(side,u,.53);
      }
      if(roof>10&&w>10&&!parts.some(p=>p.kind==='attic'))pane(0,.5,.26,'roof');
    }
    parts=parts.map(p=>{
      if(p.kind!=='balcony'&&p.kind!=='awning')return p;
      const pane=windows.find(q=>q.surface==='wall'&&q.side===p.side&&Math.abs(q.u-p.u)<.12);
      return pane?{...p,window:pane.id}:p;
    });
    const form={type:round?'round':'square',w,d,wall,roof,crown:round?.05:.72,windows,finish:{wall:skin,paint:colour,roof:tiles},
      parts:parts.map((p,i)=>({...p,id:i+1,...(['attic','garden','watch','belfry','spire'].includes(p.kind)?{previous:[11,round?.05:.65]}:{})})),
      villageLayout:true,guestRoom:!opt.support&&w>=9&&d>=8,...opt};
    const id=++seed;
    log.push({tool:'shed',seed:id,houseSite:{x,z,yaw,size:16,form}});
    return id;
  }
  const stone='stone/natural/slate',copper='plaster/natural/copper',oak='timber/honey/cedar',rose='plaster/rose/plum',timber='timber/natural/slate';
  const cellar=part('basement'),balcony=part('balcony',0,.5,.53,0),fire=part('fireplace',3);
  // High keep. Two covered galleries at the second floor and four satellite towers.
  const keep=house(240,56,19,18,16,0,stone,[cellar],0,{blind:true});
  const hall=house(240,56,16,14,15,0,timber,[balcony],0,{...stack(keep),blind:true});
  house(240,56,12,11.8,14,21,copper,[],0,{...stack(hall),crown:.46});
  for(const sign of [-1,1]){
    const x=240+sign*37;
    const wing=house(x,56,15,14,16,0,stone,[],0,{blind:true});
    house(x,56,12,11,15,16,sign<0?timber:rose,[],0,{...stack(wing),blind:true,hall:'skyHall'});
    house(240+sign*51,45,9,0,35,20,sign<0?stone:copper);
    house(240+sign*48,72,8.7,0,22,0,stone,[crown(sign<0?'watch':'spire')]);
  }
  // The timber cottages sit on different clearings along the spring.
  house(89,83,11,9,14,14,oak,[fire,part('terrace')],.18);
  house(76,79,6.8,0,12,9,'board/walnut/cedar');
  house(54,113,10,9,13,11,'lap/sage/cedar',[part('chimney',1)],-.29);
  house(65,149,12,10,14,13,'board/honey/cedar',[part('pergola')],.19);
  // Cloister. Bell tower flanked by two long wings.
  const abbey=house(355,79,15,13,17,0,'plaster/natural/plum',[part('arcade',0,.5,.55,2)],0,{blind:true});
  house(355,79,11,10,14,0,rose,[crown('belfry',2)],0,stack(abbey));
  house(326,80,11,12,14,13,rose,[],0,{blind:true});
  house(385,81,12,11,13,0,'plaster/natural/plum',[crown('garden')],0,{blind:true});
  house(375,72,7.4,0,23,14,rose);
  // Twin rows of shops. Awnings, projecting windows and attic bedrooms.
  const west=house(191,142,13,13,14,0,'brick',[part('awning',3,.5,.81)],0);
  house(191,142,11,11,14,13,oak,[balcony],0,stack(west));
  house(174,146,8,10,13,9,'board/walnut/cedar');
  const east=house(289,142,12,12,14,0,'brick',[cellar]);
  house(289,142,10,10,14,14,'timber/rose/clay',[balcony],0,stack(east));
  house(299,138,7,0,22,0,copper,[crown('spire',0)]);
  // Mill race runs tangent to the eastern paddles. The second building is a store.
  house(111,143,12,10,15,13,'board/walnut/cedar',[part('wheel',1),part('chimney',3)]);
  house(94,143,8,9,13,10,stone);
  house(153,150,9,9,15,12,'lap/sage/cedar',[part('dock',0,.58)],.12);
  // Lake house, a walled garden and a boathouse.
  const manor=house(367,136,14,12,15,0,'plaster/natural/slate',[part('terrace')],0,{blind:true});
  house(367,136,11.6,10,14,15,'timber/natural/copper',[balcony],0,stack(manor));
  house(402,136,11,11,16,15,'plaster/honey/slate',[part('gazebo')],0,{blind:true});
  house(414,130,7,0,21,11,copper);
  house(323,151,10,9,13,11,'board/mist/cedar',[part('dock',0,.5,.45,2)],.14);
  // South bank courtyards, three short lanes rather than a rectangular grid.
  house(110,251,11,11,14,15,'timber/honey/clay',[part('pergola')],pi-.17);
  house(122,254,7,0,12,9,'brick');
  house(150,251,12,11,14,26,'lap/sage/cedar',[crown('attic'),fire],pi+.12,{crown:.82});
  house(167,252,7,8,12,10,'board/walnut/cedar',[],.05);
  const scholar=house(188,250,12,11,14,0,'brick',[cellar],pi);
  house(188,250,10,9,14,12,timber,[balcony],pi,stack(scholar));
  house(176,256,7,0,21,13,rose);
  house(154,303,10,9,13,10,'plaster/honey/clay',[part('awning',1,.5,.8,0)],pi-.23);
  house(163,310,6,0,11,9,'stone/natural/cedar');
  house(192,305,12,11,13,13,'board/mist/slate',[fire],pi+.16);
  house(206,301,7,8,12,9,oak,[],.07);
  house(299,253,12,12,16,13,'timber/natural/clay',[part('terrace')],-.16);
  house(309,248,7,0,16,10,'brick');
  const merchant=house(289,308,13,11,14,0,'brick',[part('arcade')],pi);
  house(289,308,11,9,14,12,'timber/rose/plum',[balcony],pi,stack(merchant));
  house(303,309,7,0,22,12,rose);
  house(96,208,10,9,14,13,'board/mist/cedar',[part('dock',0,.49)],pi+.09);
  // Orchard and windmill.
  house(342,260,10,9,14,12,'board/walnut/cedar',[part('chimney',3)],.12);
  house(332,255,7,0,12,9,'brick');
  house(386,248,11,10,14,13,'timber/honey/clay',[part('terrace')],.14);
  const wind=house(359,295,10,0,15,0,stone);
  house(359,295,8.8,0,21,14,'plaster/natural/cedar',[],0,{...stack(wind),landmark:'mill',parts:undefined});
  house(373,291,8,9,12,9,'board/honey/cedar');
  // South entrance, two inhabited gate towers with a road through the stone arch.
  for(const sign of [-1,1]){
    const x=240+sign*18;
    house(x,333,9,0,17,0,stone,[crown(sign<0?'watch':'spire',0)]);
    house(240+sign*32,333,8,7,11,9,'stone/natural/cedar');
  }

  bridge(240,171,240,215,true);
  bridge(108,120,144,120);
  bridge(102,164,133,164);
  bridge(207,164,208,215);
  bridge(302,163,301,218,true);
  road([83,170],[102,164]);road([133,164],[152,161]);road([207,215],[208,223]);road([301,218],[296,216]);
  fence('stone',[171,70],[175,93],[196,98],[216,90],[240,90],[264,90],[293,95],[303,75]);
  fence('stone',[309,77],[307,97],[329,107],[354,104],[380,108],[402,103]);
  fence('stone',[154,302],[173,320],[202,334],[222,333],[258,333],[278,331],[304,324],[320,311]);
  fence('wood',[90,260],[87,238],[113,235],[136,235],[158,235]);
  fence('wood',[166,237],[185,232],[203,235],[207,258]);
  fence('wood',[129,296],[142,284],[172,283],[200,281]);
  fence('wood',[319,243],[322,266],[344,277],[358,276],[384,273],[402,255]);
  fence('wood',[320,280],[328,296],[347,307],[368,308],[387,285],[385,274]);
  fence('wood',[59,127],[75,130],[91,127]);
  for(let x=331;x<=346;x+=4)road([x,282],[x+3,297]);
  fence('wood',[414,249],[415,277],[440,282],[452,264]);
  for(const p of [[99,111],[74,179],[142,98],[172,216],[268,172],[310,271],[222,302]])stroke('campfire',4,[p]);
  const trees=[];
  function grove(x,z,r,c,n,size){
    for(let i=0;i<n;i++){
      const a=i*2.39996+x,t=Math.sqrt((i+.4)/n);
      trees.push([x+r*t*Math.cos(a),z+c*t*Math.sin(a),size+Math.round(3*Math.sin(i*7+x))]);
    }
  }
  grove(70,96,33,37,18,21);grove(117,65,37,24,12,21);grove(156,58,27,30,8,23);
  grove(56,178,39,50,14,22);grove(67,242,29,28,8,19);
  grove(236,26,64,15,10,17);grove(307,54,19,24,5,19);grove(415,116,22,26,5,19);
  grove(440,169,26,38,8,16);grove(399,265,14,30,5,14);grove(113,299,30,22,7,15);
  for(const [x,z] of [[147,113],[156,92],[309,109],[339,105],[373,116],[409,161],[347,163],[218,117],[267,112],[169,165],[287,173],[206,241],[123,219],[170,236],[132,254],[136,287],[174,283],[215,302],[261,268],[315,237],[316,295],[197,329],[275,344],[177,316],[222,350],[129,205],[70,219],[360,251],[379,259],[397,247],[141,320]])trees.push([x,z,13]);
  grove(88,277,17,12,5,14);grove(184,337,14,10,5,13);grove(305,333,12,9,5,13);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)trees.push([419+i*12,252+j*12+3*i,12]);
  for(const [i,[x,z,s]] of trees.entries()){
    if(x>410&&z<245+(x-410)*.5&&z>200||x>380&&z>176&&z<239||x>124&&x<139&&z>244&&z<264||z>325&&Math.abs(x-240)<46)continue;
    const kind=s<16||i%6===1?'blossom':i%4?'fir':'pine';
    stroke('tree',s,[[x,z]],{kind,fullness:87,leaf:kind==='blossom'?['fresh','golden','fresh',null,'violet'][i%5]:null});
  }
  for(const p of [[130,90],[115,109],[131,111],[120,175],[154,177],[188,181],[227,203],[254,182],[283,205],[315,193],[334,179],[392,222],[408,209],[431,233],[358,226],[188,105]])stroke('stone',4,[p]);
  const beds=[[64,129],[79,108],[99,101],[114,96],[143,116],[132,133],[129,154],[85,158],[173,157],[212,129],[209,115],[260,124],[268,171],[282,127],[311,112],[347,101],[366,103],[393,99],[339,158],[378,157],[353,163],[403,165],[219,176],[225,167],[257,171],[281,177],[167,177],[97,186],[125,207],[168,214],[192,217],[214,212],[225,222],[255,217],[275,216],[317,228],[363,231],[387,226],[410,218],[93,234],[126,235],[139,241],[170,265],[200,273],[204,259],[132,286],[173,298],[143,295],[218,276],[256,248],[273,260],[276,294],[305,277],[315,264],[341,277],[371,274],[397,263],[336,295],[207,323],[228,342],[255,342],[271,327],[222,112],[252,112],[192,351],[212,359],[267,358],[288,345],[163,328],[316,324],[351,321],[388,296],[121,314],[95,289],[316,340],[238,369],[421,207],[439,218],[430,267],[455,230],[418,273]];
  for(const [i,[x,z]] of beds.entries()){
    const millVerge=x===132&&z===133||x===129&&z===154;
    stroke('bush',millVerge?2.55:4+i%3,[[x,z]],{blossom:i%3?'white':'pink'});
    stroke('flowers',millVerge?2.16:4.5,millVerge?[[x+1,z+1],[x+2,z+3],[x+2,z+4]]:[[x+4,z],[x+6,z+3],[x+8,z+1]],{bloom:['yellow','pink','white','violet'][i%4],grown:100});
  }
  for(let i=0;i<2;i++)stroke('flowers',2.4,[[321+i*4,280],[323+i*4,287],[326+i*4,293]],{bloom:i%2?'violet':'yellow',grown:100});
  for(const [x,z,job] of [[233,319,'gate'],[247,311,'gate'],[231,151,'market'],[244,135,'market'],[250,154,'market'],[219,149,'market'],[262,147,'market'],[239,111,'keep'],[220,102,'keep'],[266,100,'keep'],[341,112,'abbey'],[371,113,'abbey'],[91,119,'grove'],[66,158,'grove'],[107,120,'mill'],[142,159,'mill'],[384,159,'lake'],[325,161,'lake'],[160,224,'village'],[188,274,'village'],[237,234,'market'],[272,279,'village'],[356,269,'farm'],[387,268,'farm']]){
    const id=++seed;log.push({tool:'villager',seed:id,resident:{id,x,z,job}});
  }
  // Append these so the IDs used by older buildings and furniture stay stable.
  road([413,159],[423,170],[424,192],[430,206],[444,207]);
  log.push({tool:'airport',seed:++seed,airSite:{x:444,z:194}});
  return log;
}
