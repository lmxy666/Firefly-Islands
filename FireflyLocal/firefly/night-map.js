// 血月古堡. The four quarters are fragments of one broken basalt shelf.
// Their coastal surveys are shared by the ground mesh, plants, stone walls,
// the two moon bridges and the in-game wayfinder. North is -Z.
import {shoreDistance} from './shore-distance.js';
export const nocturne=typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='nocturne';
export const nightKey='cottage-island-nocturne-v1';
export const moonSkyKey='firefly-nocturne-sky-v1';
const {cos,sin,min,max,hypot,abs,floor}=Math;
export const sat=u=>min(1,max(0,u));
export function fade(a,b,v){let u=sat((v-a)/(b-a));return u*u*(3-2*u)}
export function toss(t){const v=sin(t*51.273+15.18)*39423.6821;return v-floor(v)}
const surveys=[
  ['蔷薇王庭',390,134,[
    [248,164],[222,117],[258,99],[250,48],[292,60],[325,23],[359,30],[383,3],
    [425,16],[456,10],[474,53],[510,62],[498,91],[545,121],[511,147],
    [526,178],[483,199],[459,233],[423,249],[417,276],[368,267],[326,286],
    [304,243],[269,239],[287,204],[241,206]
  ]],
  ['守夜圣堂',117,255,[
    [19,263],[38,232],[28,207],[61,199],[62,153],[99,125],[117,144],
    [155,122],[173,157],[204,168],[188,212],[210,229],[179,251],
    [183,301],[171,331],[137,339],[119,373],[69,360],[53,328],[20,320],[34,294]
  ]],
  ['幽典书院',625,234,[
    [537,237],[562,214],[549,179],[586,146],[589,104],[633,124],[655,101],
    [681,153],[722,163],[703,200],[742,222],[720,256],[730,286],[695,294],
    [681,341],[649,336],[626,381],[602,350],[581,330],[585,301],[551,289]
  ]],
  ['暮鸦港',363,433,[
    [172,413],[202,386],[205,356],[246,363],[294,327],[332,340],[379,313],
    [421,331],[451,311],[474,356],[464,387],[508,409],[542,401],[570,431],
    [550,468],[565,493],[514,495],[487,534],[440,513],[408,560],[369,548],
    [312,568],[279,539],[237,547],[220,511],[167,500],[181,458],[137,447]
  ]]
];
function coastline(list,seed){
  const pts=[];
  for(let i=0;i<list.length;i++)for(let j=0;j<6;j++){
    const t=j/6,a=t*t,b=a*t;
    const [p,q,r,s]=[-1,0,1,2].map(k=>list[(i+k+list.length)%list.length]);
    pts.push([0,1].map(k=>q[k]+.41*((r[k]-p[k])*t+(2*p[k]-5*q[k]+4*r[k]-s[k])*a+
        (-p[k]+3*q[k]-3*r[k]+s[k])*b)+1.23*sin((i+t)*3.16+seed+7*k)+.84*sin(1.33*(i*6+j)+k*2.22)));
  }
  return pts;
}
export const nightQuarters=(nocturne?surveys:[]).map(([name,cx,cz,list],id)=>{
  const ring=coastline(list,id*5.19),x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
  return {id,name,cx,cz,ring,dist:shoreDistance(ring),x0:min(...x),x1:max(...x),z0:min(...z),z1:max(...z)};
});
export function nightShore(){return [[9,-3],[750,-3],[750,577],[9,577]]}
export function nightBoundary(){
  const maps=nightQuarters.map(({ring})=>shoreDistance(ring));
  return (x,z)=>{
    let best=-34;
    for(let i=0;i<maps.length;i++){
      const p=nightQuarters[i];
      if(x<p.x0+best||x>p.x1-best||z<p.z0+best||z>p.z1-best)continue;
      const v=maps[i](x,z);
      if(v>0)return v;
      best=max(best,v);
    }
    return best;
  };
}
export function quarter(x,z){
  if(x<214&&z<395&&x+.47*(z-300)<211)return 1;
  if(x>514&&x+.21*(z-230)>535&&z<398)return 2;
  return z<300?0:3;
}
export const flights=[
  // centre X, upper lip, lower lip, upper grade, lower grade, clear half width
  [387,144,195,111,82,10],[376,211,247,82,62,7.8],
  [118,241,294,69,46,7.6],[627,249,301,78,54,7.8],
  [375,366,398,33,18,7.1]
];
const benches=[
  [[319,247,5,5,63],[387,96,24,19,111],[335,96,15,14,111],[440,96,15,14,111],
   [325,56,10,10,112],[411,42,11,11,114],[366,49,12,10,112],
   [266,182,11,11,87],[479,178,13,12,95],[353,194,11,9,82],
   [411,187,11,9,83],[300,220,11,10,76],[431,222,11,10,77]],
  [[162,270,6,5,56],[100,161,11,10,73],[148,159,10,10,73],[53,232,9,9,69],[54,258,9,9,60],[66,326,11,9,46],
   [118,204,18,18,69],[79,203,10,11,69],[157,205,10,10,69]],
  [[606,311,5,5,54],[633,151,12,12,82],[603,153,10,9,81],[662,158,10,9,80],
   [568,263,9,10,71],[607,257,10,9,76],[664,315,10,10,54],
   [627,199,20,16,78],[587,199,11,12,78],[668,199,11,12,78]],
  [[443,371,6,5,29],[258,376,10,8,33],[345,389,9,9,22],[475,503,11,9,18],[409,342,11,9,33],[330,499,10,10,17]]
];
export function nightGrade(x,z,noise,edge){
  const id=quarter(x,z);
  const ridge=fade(30,0,edge),ripple=sin(x*.088+z*.032)*cos(z*.065);
  let y=0,k=0;
  // Broad level shelves support the long flanks of the keep. The step lines
  // bend around the central flights and rise towards the outer spurs.
  if(!id){
    const v=z-10*sin(.024*(x-380))*fade(17,97,abs(x-380));
    y=111-29*sat((v-144)/51)-20*sat((v-211)/36);
    y+=fade(62,12,z)*(7+14*fade(369,300,x))+7*fade(466,521,x)*fade(167,78,z);
    k=fade(15,65,abs(x-380));
  }else if(id===1){
    y=69-23*sat((z-241+6*fade(93,31,x))/53)+11*fade(188,121,z)-4*fade(324,362,z);
    k=fade(10,61,abs(x-118));
  }else if(id===2){
    y=78-24*sat((z-249-8*fade(662,717,x))/52)+16*fade(171,108,z)+6*fade(677,732,x);
    k=fade(11,54,abs(x-627));
  }else{
    y=18+15*sat((398-z+9*fade(343,235,x)-5*fade(406,458,x))/32)+
      6*fade(452,536,x)+5*fade(282,193,x)-5*fade(483,551,z);
    k=fade(11,62,abs(x-375));
  }
  y+=k*(.31*noise+.86*ripple)+ridge*(noise*.32+1.81*ripple-1.13)-4.3*fade(8,-.7,edge);
  const pads=benches[id];
  for(let i=0;i<pads.length;i++){
    const p=pads[i],f=max(abs(x-p[0])-p[2],abs(z-p[1])-p[3]);
    if(f<11)y+=(p[4]-y)*(.93*fade(11,0,f));
  }
  // The keep's east gate and the library annex sit on benches. Ease their
  // retaining slopes back to the surveyed road before cutting its treads.
  if((id===0&&z>138&&z<201)||(id===2&&z>243&&z<307)){
    const [axis,a,b,top,base,w]=flights[id===0?0:3];
    const t=fade(w+5.1,w+.16,abs(x-axis))*fade(a-6,a,z)*fade(b+6,b,z);
    y+=(top+(base-top)*sat((z-a)/(b-a))-y)*t;
  }
  return y;
}
// Fixed stone passages are independent of the two retractable night routes.
export const viaducts=[
  [176,186,270,155],[499,149,571,180],
  [377,256,376,342],[126,318,234,382],[607,333,513,426]
];
// A route contains a landing, a sealed sanctuary and the opposite landing.
// No invisible terrain or mesh spans any of these gaps during daylight.
export const eclipses=[
  {name:'星晷礼拜堂',a:[162,270],isle:[239,265],b:[319,247],radius:26,level:66},
  {name:'禁书密阁',a:[443,371],isle:[530,350],b:[606,311],radius:24,level:51}
];
export const cardinal=[386,136];
export const library=[628,199];
export const abbey=[119,207];
export const gate=[371,526];
export const moonUp=minute=>minute>=1080||minute<360;
