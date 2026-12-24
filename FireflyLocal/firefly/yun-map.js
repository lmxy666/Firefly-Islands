import {range,contour,rangeGrade,crossings,ponds,spills,entries,stairs} from './yun-topography.js';
// Nine separate pieces of playable land. Shape, planting, collision, the
// floating undersides and sword flight all refer to this one survey.
import {shoreDistance} from './shore-distance.js';
export const yun=typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='yun';
export const yunOld=yun&&new URLSearchParams(location.search).get('edition')==='court';
export const yunKey=yunOld?'cottage-island-yun-v1':'cottage-island-yun-v2';
const {sin,cos,PI,abs,sqrt,min,max}=Math,TAU=PI*2;
export const clamp=(v,l=0,h=1)=>max(l,min(h,v));
export const soft=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const noise=n=>{const x=sin(12.532*n+23.91)*9177.503;return x-Math.floor(x)};
// The southern landing and broadest terrace form an offset processional axis.
// The two outer paths lead through more intimate tea gardens and cliff villages.
export const peaks=(!yunOld?range:[
 ['凌霄宫',320,113,130,108,105,1.6],
 ['问剑台',89,111,82,83,84,2.9],
 ['藏经峰',566,139,92,92,86,.45],
 ['桃花坞',80,297,94,81,53,3.9],
 ['瑶池',323,328,120,83,46,1.18],
 ['听竹山',580,346,96,81,54,2.34],
 ['云渡坊',99,470,91,74,28,.36],
 ['南天门',335,510,111,68,23,3.24],
 ['丹霞谷',562,525,90,70,32,5.16]
]).map(([title,x,z,w,d,y,phase],id)=>({title,x,z,w,d,y,phase,id}));
export function outlineAt(p,t,r=1){
  if(!yunOld)return contour(p,t,r);
  const a=p.phase;
  const q=r*(1+.051*sin(t*3+a)+.034*cos(t*5-a)+.023*sin(t*9+a)+.012*cos(t*15-a));
  const notch=p.id===0?17*max(0,cos(t))**8*r:0;
  return [p.x+p.w*(q*cos(t)+.072*sin(t*2+a)*r)-notch,p.z+p.d*q*sin(t)];
}
for(const p of peaks){
  p.ring=Array.from({length:152},(_,i)=>outlineAt(p,TAU*i/152));
}
export function yunShore(){
  // The engine expects one survey envelope for its texture and light bounds.
  // Its polygon is never drawn; the individual shores below clip the mesh.
  const points=peaks.flatMap(p=>p.ring),x=points.map(p=>p[0]),z=points.map(p=>p[1]);
  const a=min(...x)-5,b=max(...x)+5,c=min(...z)-5,d=max(...z)+5;
  return [[a,c],[b,c],[b,d],[a,d]];
}
export function yunBoundary(){
  const measure=peaks.map(p=>shoreDistance(p.ring));
  return (x,z)=>{
    let best=-Infinity;
    for(const p of peaks){
      const u=abs(p.x-x),v=abs(p.z-z);
      if(u>p.w*1.26+38||v>p.d*1.16+38)continue;
      best=max(best,measure[p.id](x,z));
      if(best>2)break;
    }
    return max(-38,best);
  };
}
export function nearestPeak(x,z){
  let best=Infinity,site;
  for(const p of peaks){
    const dx=(x-p.x)/p.w,dz=(z-p.z)/p.d,q=dx*dx+dz*dz;
    if(q<best){site=p;best=q}
  }
  return site;
}
export const district=({x,z})=>nearestPeak(x,z).title;
export const flights=!yunOld?stairs:[
  [137,193,105,72,10.4],[345,375,46,33,7.9],[484,502,23,16,7.8]
];
function slope(h,a,b,y,z){return h+(y-h)*clamp((z-a)/(b-a))}
// Soft footslopes, level courts and a broken edge. Do not pull the rim
// towards world zero. Each massif terminates at its own altitude.
function naturalGrade(x,z,n,edge){
  const p=nearestPeak(x,z),i=p.id,dx=x-p.x,dz=z-p.z;
  if(!yunOld)return rangeGrade(p,x,z,n,edge);
  let h=p.y;
  if(i===0)h=slope(105,137,193,72,z);
  if(i===4)h=slope(46,345,375,33,z);
  if(i===7)h=slope(23,484,502,16,z);
  if(i===1)h=slope(84,129,169,73,z);
  if(i===2)h=slope(86,167,215,70,z);
  if(i===3)h=slope(53,323,363,44,z);
  if(i===5)h=slope(54,366,408,45,z);
  const b=soft(.47,1.08,sqrt((dx/p.w)**2+(dz/p.d)**2));
  const rough=2.25*sin(.067*x+.017*z)+2.84*cos(.092*z-.046*x)+1.55*sin(.131*z+.081*x);
  const upland=b*(1-soft(-p.d*.81,-p.d*.43,dz))*(i===0?10:6)*(.65+.35*cos(dx*.085));
  // Keep the spine of the three stone stairs free of cross slopes.
  const axis=i===0||i===4||i===7?soft(12,32,abs(x-320)):1;
  h+=axis*(b*rough+upland+n*(.06+.54*b));
  return h-3.3*(1-soft(-1,8,edge));
}
export const passages=!yunOld?crossings:[
  // End points lie far enough in from the broken cliff to make a landing.
  [320,195,320,267,'imperial',true],
  [320,386,320,465,'imperial',true],
  [143,119,219,119,'red'],
  [419,122,500,122,'red'],
  [87,164,82,240,'rope'],
  [570,201,570,287,'red'],
  [90,351,97,420,'red'],
  [576,405,571,477,'rope'],
  [151,299,233,305,'rope'],
  [412,320,509,323,'red'],
  [173,480,251,485,'red'],
  [416,508,493,506,'red']
];
// An inclined bridge must not tunnel under the high bank. Cut a shallow
// saddle into the two landings before meshing the terrain. All users of
// terrain.height (soil, ray hits, water and navigation) get the same slope.
const landingsByPeak=peaks.map(()=>[]);
{
  const edge=yunBoundary();
  for(const [x,z,u,v,,royal] of passages){
    const len=Math.hypot(u-x,v-z),w=royal?11:5.15;
    const a=naturalGrade(x,z,0,edge(x,z)),b=naturalGrade(u,v,0,edge(u,v));
    const span={x,z,dx:(u-x)/len,dz:(v-z)/len,len,w,a,b,arch:min(4.2,len*.087)};
    landingsByPeak[nearestPeak(x,z).id].push(span);
    landingsByPeak[nearestPeak(u,v).id].push(span);
  }
}
export function yunGrade(x,z,n,edge){
  let h=naturalGrade(x,z,n,edge);
  for(const s of landingsByPeak[nearestPeak(x,z).id]){
    const u=x-s.x,v=z-s.z,t=u*s.dx+v*s.dz,side=abs(v*s.dx-u*s.dz);
    if(t< -9||t>s.len+9||side>s.w+8)continue;
    const w=(1-soft(s.w,s.w+8,side))*soft(-9,0,t)*soft(-9,0,s.len-t);
    const f=clamp(t/s.len);
    const deck=s.a+(s.b-s.a)*f+4*s.arch*f*(1-f);
    const depth=soft(0,3.82,min(t,s.len-t));
    // Grass beside the path is higher than the worn stone trail. Ease
    // the verge down too, only under the outer planks near each abutment.
    const shoulder=.97*soft(.30*s.w,.59*s.w,side)*(1-depth)*soft(-3,0,t)*soft(-3,0,s.len-t);
    h+=w*((deck-1.21*depth-shoulder)-h);
  }
  return h;
}
export const gardenPools=!yunOld?ponds:[
  // pond centres, radii and lotus colour variation
  [284,317,19,16,0],[362,317,19,16,1],
  [78,302,17,12,1],[575,348,13,14,0],[554,529,15,13,1]
];
export const falls=!yunOld?spills:[
  [0,251,146,6.8,180],[0,390,146,5.5,160],[1,120,122,4.2,135],
  [2,521,144,6.3,151],[3,133,309,5.2,139],[4,365,343,7.8,154],
  [5,628,352,4.1,146],[6,143,491,4.6,126],[8,531,545,5.3,128]
];
export function waterfallLip([k,x,z]){
  let end=-Infinity;const a=peaks[k].ring;
  for(let i=0,j=a.length-1;i<a.length;j=i++){
    const [u,v]=a[i],[l,b]=a[j];
    if((u>x)!==(l>x))end=max(end,v+(b-v)*(x-u)/(l-u));
  }
  return Number.isFinite(end)?end:z;
}
// An approach and a view target for each stop. These also serve as safe
// arrival points for autonomous flights and first-person sightseeing.
export const landings=!yunOld?entries:[
 [320,130,320,82],[92,134,88,91],[565,165,567,117],
 [109,300,80,288],[320,338,320,287],[549,343,575,325],
 [112,487,118,456],[320,543,320,438],[580,551,561,504]
];
