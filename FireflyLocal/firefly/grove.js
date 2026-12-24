export {groveKey} from './elf.js';
const pi=Math.PI;
export function groveShore(){
  return Array.from({length:232},(_,i)=>{
    const a=i*pi/116;
    const r=1+.042*Math.sin(3*a+.82)+.043*Math.cos(7*a-1.2)+.017*Math.sin(13*a)+.012*Math.cos(22*a+.7);
    return [206+207*r*Math.cos(a),163+157*r*Math.sin(a)];
  });
}

const ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// Two high shelves on either side of the spring and a lower central floodplain.
// The dedicated stair/ramp from the upper hall to the east shore is also used
// by residents. The jetty and departure field need perfectly level approaches.
export function groveGrade(x,z,noise=0){
  const hill=(cx,cz,w,d)=>1-ease(.57,1.15,Math.hypot((x-cx)/w,(z-cz)/d));
  const valley=(1-ease(92,163,z));
  const lip=1-ease(81,93,z);
  const west=1-ease(172,210,x);
  const court=ease(227,249,x)*(1-ease(329,382,x));
  let h=1.3+noise*.34+19*hill(155,45,66,62)+25*hill(270,40,77,39)
     +11*hill(51,135,58,97)+10*hill(360,145,42,66)
     +10*hill(90,246,61,52)+8*hill(142,281,60,39)+9*hill(283,272,51,54)
     +5*hill(342,239,57,55)+west*19*valley;
  const pad=(cx,cz,w,d,height,fade)=>{
    const dist=Math.max(Math.abs(x-cx)-w,Math.abs(z-cz)-d);
    if(dist<fade)h+=(height-h)*(1-ease(0,fade,dist));
  };
  if(z<187){
    h+=((.9+39*(1-ease(93,160,z)))-h)*court;
    h+=(41-h)*lip*ease(173,205,x)*(1-ease(239,269,x));
    pad(276,71,46,21,40,17);
    pad(219,79,8,5,40.6,9);
    pad(80,75,13,13,32,19);
    pad(46,112,11,14,22,16);
    pad(128,111,19,16,20,22);
    pad(89,136,30,10,17.4,24);
    pad(50,182,13,12,8,14);
    pad(166,119,12,12,14.5,14);
    pad(353,142,20,14,12,15);
    if(z>90&&z<181&&x>250&&x<300){
      const t=Math.min(1,Math.max(0,(z-92)/71));
      h+=(40-38.6*t-h)*(1-ease(10,24,Math.abs(x-277)))*ease(90,92,z)*(1-ease(167,181,z));
    }
  }
  if(z>=144){
    pad(332,228,20,17,5,14);
    pad(154,246,44,12,3.4,16);
    pad(145,274,35,13,8,10);
    pad(276,263,20,12,8,14);
    pad(104,198,14,9,1.4,15);
    pad(165,185,13,10,1.36,14);
    pad(280,180,13,14,1.4,12);
    pad(346,187,8,17,4.7,10);
    if(z>245){
      const outlet=212+(z-241)*.51+5*Math.sin((z-250)*.1);
      h+=((1.3-(z-245)*.092)-h)*(1-ease(7,17,Math.abs(x-outlet)));
    }
  }
  return h;
}

export function groveDistrict({x,z}){
  if(x>309&&z>192)return '星风港';
  if(z>228)return x>230?'月桂庄园':x>102?'星辉花市':'风铃山';
  if(z<115&&x>236)return '白金王宫';
  if(x>307)return '银月书院';
  if(x<108&&z<98)return '观星台';
  if(z<158&&x<185)return '生命树圣域';
  if(z<138)return '流星瀑';
  return x<96?'幽光森林':'月光湖';
}

export const treeOfLife=[128,111];
export const fair=[[134,236,.1],[165,236,-.1],[184,252,pi+.2]];
export function grovePlan({entries,house,upper,road,lake,fence,path}){
  // Use existing brush history for every mutable object. keep bridge and pilot IDs
  // disjoint from the village() allocator even when new details are introduced.
  let seq=275000;
  const actor=(tool,payload)=>entries.push({seed:++seq,tool,...payload});
  const bridge=(x,z,u,v,stone=true)=>actor('bridge',{bridgeSite:{a:{x,z},b:{x:u,z:v},stone,style:stone?'moon':(x===345||x===59)?'silk':'root'}});
  const spring=(r,...sites)=>path('water',r,sites,{waterMode:'spring'});
  const ornament=(kind,side=0,u=.5,h=.58,size=1)=>({kind,side,u,h,size});
  const tower=kind=>ornament(kind,0,.5,1);
  const finish=(spec,parts=[],extra={})=>{
    const [wall,roof='auto',paint='natural']=spec.split('/');
    return {finish:{wall,roof,paint},parts:parts.map((p,i)=>({id:i+1,...p,
      ...(['watch','spire','belfry','garden','attic'].includes(p.kind)?{previous:[17,.21]}:{})})),...extra};
  };
  const teal='plaster/copper',porcelain='plaster/slate',jade='lap/copper',star='brick/plum/mist',
    forest='timber/cedar/sage',amethyst='plaster/plum/rose',silver='board/slate/mist';
  const plain=(...parts)=>finish(teal,parts);

  // A stepped spring falls into a sinuous river, then broadens into the lake.
  lake(7,[210,63],[215,73],[217,82]);
  spring(5,[215,72],[217,84],[219,92],[216,104],[211,114]);
  lake(9,[215,106],[207,123],[208,132],[220,144],[225,155],[221,176]);
  lake(9,[199,128],[203,117],[217,112],[224,116]);
  lake(17,[194,187],[216,184],[230,187],[246,201],[242,213],[224,216],[201,208],[193,187]);
  lake(17,[190,194],[212,201],[235,198],[249,190],[256,197]);
  lake(11,[173,202],[151,209],[124,217],[97,213],[71,201],[45,214],[21,207]);
  lake(7,[252,213],[275,211],[295,206],[310,191],[331,187],[344,191],[367,190]);
  lake(8,[207,218],[216,230],[212,247],[222,262],[226,273]);
  spring(5.3,[226,273],[228,284],[232,293],[242,302],[249,314],[255,328]);
  spring(4,[19,207],[12,210],[-4,211]);
  // Two linked plazas and a loop for walking round the lake.
  road([150,294],[151,278],[151,246],[155,232],[144,225]);
  road([104,242],[119,247],[151,246],[169,245],[185,240],[197,243],[199,260]);
  road([112,251],[112,267],[135,262],[151,257],[176,261],[197,259]);
  road([128,263],[128,267]);road([169,260],[169,266]);road([102,242],[97,233],[83,245],[84,251]);
  road([97,233],[89,243],[72,241],[59,228],[59,221]);
  road([65,191],[72,175],[86,166],[96,166],[98,154],[90,145]);
  road([65,191],[51,195],[49,191]);road([94,168],[96,195],[116,195],[122,197]);
  road([136,190],[143,173],[149,161],[167,160],[188,155],[206,161]);
  road([143,173],[163,166],[167,175]);road([149,161],[138,137],[118,134],[113,119],[105,105],[82,92],[82,88]);
  road([126,135],[139,131],[149,110],[136,92],[110,99],[105,105]);
  road([149,110],[152,128],[166,134],[182,130],[192,130]);
  road([177,132],[177,153],[166,158]);road([117,133],[113,148],[101,159],[96,166]);
  road([88,144],[81,156],[61,151],[56,126],[66,109],[82,92]);road([56,126],[46,126],[46,121]);
  road([136,92],[151,76],[165,70],[187,78]);
  road([277,83],[277,101],[277,136],[275,159],[265,169],[267,188],[274,193],[288,193],[308,175],[328,164],[350,158],[349,150]);
  road([280,185],[280,193]);road([350,158],[345,168]);
  road([241,126],[253,122],[277,126],[302,118],[324,127],[329,138],[350,158],[370,169]);
  road([249,86],[248,101],[265,104],[277,101],[293,106],[308,101],[309,91]);
  road([256,169],[269,170],[290,164],[307,167],[328,164]);
  road([243,237],[248,236],[268,234],[288,226],[300,217]);
  road([248,236],[251,249],[268,249],[283,245],[310,244],[332,242],[352,247],[367,231],[360,214],[348,206]);
  road([276,245],[276,253]);road([328,246],[332,239]);road([251,249],[245,270],[244,281]);
  bridge(59,224,65,189,false);bridge(133,226,127,192);road([127,192],[136,190]);road([133,226],[131,245]);
  bridge(192,130,241,126);bridge(198,244,247,240);bridge(290,193,292,228,false);
  bridge(345,168,348,207,false);bridge(199,261,244,281,false);
  bridge(186,84,229,87);road([186,84],[187,78]);road([229,87],[231,102],[249,100]);

  // The court rests on one plateau so the two upper galleries meet on level land.
  const palace=house(277,71,18,15,18,0,0,plain(ornament('arcade',0,.5,.57,2),ornament('basement')));
  const high=house(277,71,14,12,17,0,0,finish(jade,[ornament('balcony')],{...upper(palace),hall:'skyHall'}));
  house(277,71,10.7,9.6,18,22,0,finish(teal,[],{...upper(high),crown:.28}));
  for(const [x,sign] of [[244,-1],[310,1]]){
    const wing=house(x,73,13,12,18,0,0,finish('lap/auto',[ornament('terrace')]));
    house(x,73,10,9,17,17,0,finish(sign>0?porcelain:teal,[],{...upper(wing),crown:.47,hall:'skyHall'}));
    house(x+sign*8,59,7.4,0,sign>0?45:39,27,0,finish(sign>0?jade:silver));
    house(x+sign*8,86,6.3,0,19,14,0,finish(teal));
  }
  house(292,57,7,0,37,30,0,finish(silver));
  house(262,58,6,0,32,24,0,finish(teal));
  // Stellar observatory, tree village and the stream gate.
  const sky=house(82,75,12,0,23,0,0,finish(star,[ornament('terrace')]));
  house(82,75,9.4,0,25,26,0,finish('board/plum',[],upper(sky)));
  house(46,112,10,0,35,23,.18,finish(silver));
  const nest=house(70,133,10,10,18,0,0,finish(forest,[ornament('terrace')]));
  house(70,133,8.4,8.5,15,17,0,finish(forest,[ornament('balcony')],{...upper(nest),hall:'skyHall',crown:.42}));
  const arbor=house(99,133,11,10,18,0,0,finish('timber/cedar',[ornament('arcade')]));
  house(99,133,9,9,17,15,0,finish('timber/copper',[],{...upper(arbor),hall:'skyHall',crown:.35}));
  house(166,119,10,10,19,0,0,finish(jade,[tower('garden'),ornament('pergola')]));
  house(157,104,8,0,22,18,.18,finish('timber/copper'));
  house(51,180,11,11,16,15,.13,finish('timber/cedar/honey',[ornament('balcony')]));
  house(164,184,11,9,18,14,pi-.16,finish('lap/slate',[ornament('dock',2)]));
  // Silver bank, boathouse and guesthouse.
  house(281,176,10.4,10.3,16,18,-.12,finish(porcelain,[ornament('wheel',3)]));
  const school=house(349,140,13,12,17,0,0,finish(silver,[ornament('terrace')]));
  house(349,140,11,10,16,18,0,finish('plaster/slate/mist',[],{...upper(school),crown:.59}));
  house(364,134,7.5,0,27,0,.22,finish(star,[tower('belfry')]));
  house(331,139,8,0,21,17,-.14,finish(jade));
  house(277,265,14,12,17,18,pi+.09,finish('plaster/clay/honey',[ornament('pergola')]));
  house(292,268,7.4,0,22,0,0,finish('lap/clay',[tower('spire')]));
  // Market rooftops frame the gate, leaving the lake visible from the field.
  house(127,276,12,10,16,15,pi+.17,finish('timber/cedar',[ornament('awning')]));
  house(172,273,11,10,15,15,pi-.12,finish(amethyst,[ornament('balcony')]));
  house(110,230,10,10,16,17,.12,finish(forest,[ornament('fireplace',3)]));
  house(80,255,8,0,19,15,pi,finish('board/copper'));
  actor('airport',{airSite:{x:332,z:228}});

  fence('stone',[231,99],[249,103],[265,107],[277,108],[296,108],[312,103],[323,95]);
  fence('wood',[63,148],[84,153],[108,150],[110,141]);
  fence('stone',[325,158],[337,159],[352,162],[369,154]);
  fence('wood',[267,248],[284,248],[301,255],[303,268]);
  fence('wood',[103,258],[122,261],[134,260]);
  for(const pos of [[107,107],[158,148],[254,117],[361,174],[341,245],[96,245],[143,255]])path('campfire',4,[pos]);

  // Leave the internal side walls clear for the sky bridges.
  for(const {houseSite:s} of entries){
    if(!s?.form.support||s.form.hall!=='skyHall')continue;
    s.form.windows=s.form.windows.filter(w=>w.surface!=='wall'||w.side%2===0);
  }
  const trees=[[128,111],[108,58],[355,99]].map(([x,z])=>[x,z,30,'ancient','violet']);
  const wood=(u,v,w,d,n,height,profile)=>{
    for(let i=0;i<n;i++){
      const a=i*2.39996+u,r=Math.sqrt((i+.35)/n),x=u+w*r*Math.cos(a),z=v+d*r*Math.sin(a);
      const kind=profile==='fir'?(i%3?'fir':'pine'):(profile==='bloom'||i%3?'blossom':'fir');
      const tone=kind==='blossom'?(profile==='bloom'?['violet',null,'fresh','golden'][i%4]:['fresh',null,'fresh','violet'][i%4]):i%4===2?'blue':null;
      trees.push([Math.round(x),Math.round(z),height+Math.round(3*Math.sin(i*5+u)),kind,tone]);
    }
  };
  wood(142,50,42,24,15,21,'fir');wood(194,45,22,18,6,19,'fir');
  wood(47,153,23,37,9,16);wood(85,178,22,15,4,12,'bloom');wood(48,217,19,19,6,14);
  wood(101,275,13,12,4,11,'bloom');wood(196,297,8,7,3,9,'bloom');wood(299,289,11,7,3,11,'bloom');
  wood(335,89,18,22,8,19,'fir');wood(379,172,17,41,12,18);
  wood(317,187,12,14,3,11,'bloom');wood(322,263,18,8,3,11,'bloom');wood(174,166,15,7,4,11,'bloom');
  wood(257,147,9,16,3,11,'bloom');
  for(const [x,z,r,kind,leaf] of trees){
    if(x>175&&x<237&&z<120||x>42&&x<61&&z>130&&z<168)continue;
    if(r<30&&trees.slice(0,3).some(([u,v])=>Math.hypot(u-x,v-z)<18))continue;
    if(((x-206)/207)**2+((z-163)/157)**2>.86||entries.some(e=>{
      const s=e.houseSite;return s&&Math.hypot(x-s.x,z-s.z)<Math.max(s.form.w,s.form.d)+5;
    }))continue;
    path('tree',r,[[x,z]],{kind,fullness:90,leaf});
  }
  for(const [x,z] of [[211,96],[229,95],[221,121],[202,141],[220,166],[247,170],[262,181],[200,227],[164,195],[118,203],[66,107],[96,63],[140,121],[322,180],[117,267],[122,234],[242,253],[293,202],[329,198]])
    path('stone',3.6,[[x,z]]);
  const flowers=[[161,256],[135,257],[120,255],[165,225],[123,234],[204,227],[240,259],[245,228],[271,240],[310,248],[318,238],[337,245],[360,247],[328,209],
    [329,169],[355,177],[372,148],[322,154],[297,117],[252,108],[262,138],[294,143],[270,165],[257,177],[268,205],[186,169],[170,153],[151,118],[136,129],
    [125,135],[107,115],[108,92],[74,100],[81,145],[60,156],[79,166],[95,176],[110,182],[130,176],[160,176],[103,197],[57,192],[64,229],[84,220],
    [158,216],[180,227],[119,221],[325,258],[109,248],[171,287],[143,277],[201,282],[255,272],[348,125],[288,114],[138,83],[174,96],[215,113]];
  for(const [i,[x,z]] of flowers.entries()){
    path('bush',4+i%3,[[x,z]],{blossom:i%3?'white':'pink'});
    path('flowers',4,[[x+3,z],[x+5,z+3],[x+8,z+2]],{bloom:['pink','white','violet','yellow'][i%4],grown:100});
    if(i<9||i%5===0)path('flowers',4.4,[[x-5,z-4],[x-2,z-2],[x-1,z+2]],{bloom:'violet',grown:100});
  }
  for(const [i,[x,z]] of [[141,134],[150,129],[115,119],[149,110],[199,158],[248,236],[267,170],[244,126],[270,106],[285,103],[82,93],[67,107],[84,162],[151,242],[169,245],[130,247],[332,244],[317,243],[352,158]].entries()){
    const job=i<4?'pray':i<7?'meditate':i<13?'watch':'harp';
    actor('villager',{resident:{id:seq+1,x,z,job}});
  }
  return entries;
}
