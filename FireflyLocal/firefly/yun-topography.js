// 云岫九境. Independent surveys for the high ridge, hanging libraries,
// narrow needles and low inhabited valleys. Dimensions in island units.
export const range=[
  ['凌霄宫',274,162,145,132,154,.74],
  ['问剑台',68,131,50,76,162,1.51],
  ['藏经峰',566,102,108,78,128,2.63],
  ['桃花坞',99,358,108,82,65,4.4],
  ['瑶池',436,348,146,87,64,5.06],
  ['听竹山',683,240,61,72,99,2.24],
  ['云渡坊',270,510,104,72,25,1.48],
  ['南天门',548,537,108,79,25,3.22],
  ['丹霞谷',698,416,47,57,56,.93]
];
const {sin,cos,abs,hypot,max,min}=Math;
const taper=(l,h,v)=>min(1,max(0,(v-l)/(h-l)));
const smooth=(l,h,v)=>{const u=taper(l,h,v);return u*u*(3-2*u)};
const slants=[-.15,.25,-.22,.31,-.16,.18,-.31,-.19,.12];
export function contour(p,t,r){
  const c=cos(t),s=sin(t),a=p.phase;
  let x=c*(1+.091*sin(3*t+a)+.048*cos(5*t-2*a)+.03*sin(10*t+a)+.016*cos(t*19+a));
  let z=s*(1+.078*sin(4*t+a)+.044*cos(6*t-a)+.037*sin(9*t+a)+.009*sin(17*t));
  if(p.id===0){x+=.117*cos(t*2+.55);z-=.17*max(0,cos(t+1.78))**6;}
  if(p.id===4)z+=.15*cos(2*t-.2);
  if(p.id===2)z+=.19*sin(3*t+1);
  if(p.id===3)x+=.084*cos(3*t+1.7);
  const k=slants[p.id];
  return [p.x+p.w*r*(x+k*z*.66),p.z+p.d*r*(z-k*x*.52)];
}
// Stone terraces concentrate steep grade changes in stairs and switchbacks.
// Off the trails the faces return to steep, folded sloping rock.
export const stairs=[
  [129,178,154,125,8.4,271],[206,237,125,107.71,6.4,293],
  [118,153,128,112,5.7,564],[141,189,162,132,5.25,73],
  [375,414,64,46,6.25,413],[243,281,99,80,4.8,678],
  [531,555,25,15,5.8,548]
];
const cut=(x,z,xc,delta,start,finish,curve=0)=>delta*taper(start,finish,z+curve*smooth(10,86,abs(x-xc))*(x<xc?-1:1));
export function rangeGrade(p,x,z,n,edge){
  const i=p.id,u=(x-p.x)/p.w,v=(z-p.z)/p.d;
  const d=hypot(u,v);
  let h=p.y;
  if(i===0){
    h-=cut(x,z,271,29,129,178,11)+cut(x,z,293,29,206,258,19);
    h+=smooth(83,32,z)*(7+19*smooth(292,215,x));
    h+=smooth(348,395,x)*smooth(158,94,z)*19;
    h-=smooth(219,155,x)*smooth(161,227,z)*15;
  }
  if(i===1)h-=cut(x,z,73,30,141,189,-5);
  if(i===2)h-=cut(x,z,564,16,118,153,-16)+15*smooth(528,466,x)*smooth(105,173,z);
  if(i===3)h+=23*smooth(333,264,z)*smooth(61,143,x)-17*smooth(348,416,z)-6*smooth(142,52,x);
  if(i===4)h+=12*smooth(347,277,z)*smooth(441,363,x)-cut(x,z,413,18,375,414,-22);
  if(i===5)h-=cut(x,z,678,19,243,281,11);
  if(i===6)h+=8*smooth(526,450,z)*smooth(220,315,x)-3*smooth(270,202,x);
  if(i===7)h+=10*smooth(530,473,z)-cut(x,z,548,10,531,555,-13);
  if(i===8)h+=13*smooth(425,376,z)-4*smooth(430,467,z);
  // Only the inhabited shelves are graded. Mountain tops rise out of the
  // forest in back and trail down on one side, never a continuous rim.
  const b=smooth(.54,1.05,d),a=p.phase;
  const spine=(7+(i===0||i===2?17:10)*(.55+.45*sin(x*.071+a)))*smooth(-.55,-.94,v);
  const folds=3.25*sin(x*.063+z*.012+a)+2.67*cos(z*.11-x*.052)+1.36*cos(z*.12+x*.172);
  const road=i===0?min(smooth(9,22,abs(x-271)),smooth(7,20,abs(x-293))):
    i===2?smooth(8,25,abs(x-564)):i===1?smooth(7,22,abs(x-73)):
    i===5?smooth(7,22,abs(x-678)):i===4?smooth(8,23,abs(x-413)):i===7?smooth(9,26,abs(x-548)):1;
  h+=road*(b*folds+spine+n*(.043+.46*b))-3.72*(1-smooth(-1,8,edge));
  for(const [cx,cz,w,l,level] of shelves[i]){
    const f=max(abs(x-cx)-w,abs(z-cz)-l);
    if(f>11)continue;
    // Fade the eastern house pad out before the flight below the
    // palace. The lower landing meets a cross street before the bridge.
    const margin=i===0&&cx===313?smooth(6.75,11,abs(x-293)):1;
    h+=(level-h)*(.88*(1-smooth(0,11,f)))*margin;
  }
  return h;
}
export const crossings=[
  [103,145,164,170,'rope'],
  
  [184,228,145,318,'rope'],
  [293,258,353,324,'imperial',true],
  [397,139,491,126,'red'],
  [519,158,479,292,'rope'],
  [628,138,663,202,'red'],
  [646,257,544,325,'rope'],
  [680,287,706,386,'red'],
  
  [698,453,628,503,'red'],
  [523,387,525,486,'red'],
  [379,401,309,463,'white'],
  [171,403,228,473,'red'],
  [351,520,466,541,'rope']
];
export const ponds=[
  [416,334,26,19,1],[486,348,20,16,0],[102,352,18,13,1],
  [591,107,13,10,0],[704,234,12,12,0],[301,516,16,12,1]
];
export const spills=[
 [0,223,218,7.6,233],[0,352,190,5.8,213],[1,41,145,4.4,235],
 [2,579,141,6.3,196],[3,101,389,5.65,154],[4,454,370,8.6,192],
 [4,465,375,3.3,150],[5,726,247,4.19,167],[6,277,542,4.2,131],[8,724,430,4.7,135]
];
export const entries=[
 [271,139,270,90],[73,132,59,95],[563,118,561,88],
 [137,353,103,346],[447,352,415,324],[679,242,668,215],
 [236,516,205,511],[548,564,548,479],[697,430,701,403]
];
export const stalls=[[513,559,1.42],[521,580,1.8],[581,548,-1.15],[319,485,0],[255,527,.1],[238,527,-.1]];
export const gates=[[271,122],[293,199],[413,374],[547,507],[548,569]];
export const arch=[224,-34,282,48];
export const pillars=[
 [157,-36,247,23],[167,-39,276,19],[275,-38,251,23],[302,-21,194,23],
 [113,28,203,19],[75,13,243,28],[38,21,167,25],[-9,100,148,20],
 [-48,176,194,20],[-41,193,133,17],[110,239,87,9],
 [380,41,149,19],[406,17,210,16],[439,70,154,10],
 [620,7,171,21],[663,-7,207,27],[709,21,159,17],[729,109,109,16],
 [766,196,143,21],[795,232,100,17],[760,313,91,11],
 [600,298,62,9],[447,244,76,10],[250,351,45,13],[81,458,33,10],[154,461,23,9],[264,335,43,8],
 [38,452,31,12],[4,478,73,19],[-32,398,92,21],[759,456,53,12],
 [171,591,17,8],[469,605,11,9],[693,566,38,15]
];

// Surveyed foundations are smaller than the outer eaves. The last metre
// slopes into the grass, and the mountain remains when a hall is erased.
const shelves=[
 [[271,85,23,16,154],[267,37,13,8,163],[182,99,9,9,154],[359,95,11,9,155],[377,117,8,7,154],
  [222,176,27,8,128],[313,209,9,7,124],[268,254,9,9,100],[322,248,10,8,99],[388,166,11,8,127]],
 [[64,88,12,10,162],[97,111,9,9,162]],
 [[537,139,9,8,118],[598,146,9,8,114],[657,101,10,10,129]],
 [[92,311,25,8,64],[7,366,9,9,55],[43,405,12,9,45],[135,406,14,9,49]],
 [[404,288,14,10,69],[446,286,11,9,66],[328,366,9,9,59],[495,397,12,9,62]],
 [[710,199,9,8,99],[701,270,8,8,85]],
 [[341,545,10,8,23],[280,468,11,8,30]],
 [[612,551,11,11,21],[574,498,11,9,31],[517,540,11,8,20],[513,502,26,8,31]],
 [[719,402,9,9,62],[686,396,9,8,65],[679,442,10,8,55]]
];

// Each entry stores x, z and optionally the surveyed floor height. A final
// positive value widens the deck for an open-sided belvedere. Shoulders with
// no height follow the editable land. All views and walkers use these paths.
export const balconies=[
 [[73,190],[70,204],[66,215,124],[77,227,118],[105,235,111,1],[117,247,106],[103,258,99],[75,265,89],[57,277,81,2],[56,292,72],[58,308]],
 [[418,176],[441,177,125],[459,189,123],[465,210,116,3],[454,231,109],[434,235,108],[415,224,109],[385,216]],
 [[59,389],[59,417],[60,441,44],[82,459,42,3],[108,456,40],[133,448,37],[155,458,32,1],[171,481,30],[187,497],[204,500]],
 [[350,379],[320,387],[292,377],[272,367,61],[255,350,54,2],[262,329,57],[283,320,61],[311,327],[335,339]]
];
