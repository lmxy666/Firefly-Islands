import {balconies} from './yun-topography.js';
import {yunOld,peaks,district,landings,passages,falls,waterfallLip,gardenPools} from './yun-map.js';
import {capitalGuide} from './selene-guide.js';

// Walking and free flight start on the real terrain, even after a redesign.
// Look up from the street rather than spawning on top of the roof.
const cameras=!yunOld?[
 [270,118,163,-14,19,2.51,.415],[73,134,165,-29,14,3.76,.37],
 [566,103,143,22,21,3.08,.45],[99,360,75,-14,24,3.54,.2],
 [429,334,80,19,27,2.94,.21],[679,238,113,32,20,3.95,.25],
 [262,516,44,-30,18,3.31,.16],[544,529,38,23,20,3.1,.28],
 [709,418,68,23,19,4.39,.43]
]:[
  [320,108,126,-16,20,2.75,.347],[93,106,104,-34,23,3.7,.29],
  [566,135,108,28,23,3.53,.42],[77,295,67,12,20,4,.195],
  [321,313,58,27,29,3.25,.193],[580,340,74,42,28,3.66,.25],
  [100,468,50,-30,22,3.59,.27],[320,508,46,11,19,2.93,.22],
  [558,530,48,24,22,3.73,.23]
];
const order=[0,1,2,3,4,5,6,8,7];
const sights=order.map(id=>{
  const [x,z,y,az,el,k,pitch]=cameras[id];
  const arrive=yunOld?({
    0:[320,150,320,92],1:[90,142,88,91],
    7:[320,515,320,421],8:[556,552,557,505]
  })[id]||landings[id]:landings[id];
  return [peaks[id].title,x,z,y,az,el,k,...arrive,pitch];
});
// Start at the gate and follow the switchbacks along the cliff edge. The
// return crosses the two lotus pools for a final view of the temple steps.
const route=!yunOld?[
 [8,548,538,41,16,19,3.69,-23],
 [7,701,425,76,43,21,4.13,39],
 [5,672,253,102,32,25,3.52,-31],
 [2,583,119,137,24,16,3.47,30],
 [0,462,213,125,40,8,5.87,-42],
 [0,277,140,159,-23,14,2.49,-25],
 [1,71,140,158,-32,21,3.85,-21],
 [3,105,239,117,4,14,5.8,22],
 [3,111,352,76,-30,25,4.19,33],
 [6,263,513,41,-22,27,3.54,-23],
 [4,435,343,76,23,23,2.89,-32],
 [-1,347,227,153,-12,20,1.04,12]
]:[
  [8,320,507,45,-8,18,3.9,18],
  [6,110,467,49,-24,24,4.2,-21],
  [3,78,299,65,-36,21,5.62,32],
  [1,92,112,103,-19,21,3.9,23],
  [0,320,113,121,-13,18,3.26,23],
  [2,567,135,109,28,25,4.1,18],
  [5,580,340,71,45,30,4.54,-22],
  [7,555,526,45,18,32,4.28,21],
  [4,314,315,55,28,19,4.41,-40],
  [-1,324,79,285,-7,21,1.06,8]
];
function ink(){
  const body=peaks.map(p=>{
    const line=p.ring.filter((_,i)=>i%4===0).map(([x,z])=>Math.round(x)+','+Math.round(z)).join(' ');
    return '<polygon points="'+line+'" fill="url(#jade-shore)" stroke="#f6cc85" stroke-width="3"/>'+
      '<polygon points="'+line+'" fill="none" stroke="#c1ebac" stroke-width="8" opacity=".39" transform="translate('+p.x*.09+' '+p.z*.09+') scale(.91)"/>';
  }).join('');
  const bridges=passages.map(([x,z,u,v,k])=>'<path d="M'+x+' '+z+'L'+u+' '+v+'" stroke="'+(k==='imperial'?'#ffd584':'#eeac77')+'" stroke-width="10" stroke-linecap="round" fill="none"/>').join('');
  const pools=gardenPools.map(([x,z,w,d])=>'<ellipse fill="#80d9d7" cx="'+x+'" cy="'+z+'" rx="'+w+'" ry="'+d+'"/>').join('');
  const streams=falls.map(f=>{
    const [,x,z,w]=f;
    return '<path d="M'+x+' '+z+'v'+Math.round(waterfallLip(f)-z+31)+'" stroke="#b4f9ff" stroke-width="'+(1.8*w)+'" stroke-linecap="round"/>';
  }).join('');
  const walks=yunOld?'':balconies.map(path=>'<polyline points="'+path.map(([x,z])=>x+','+z).join(' ')+'" fill="none" stroke="#ffd397" stroke-width="7" stroke-dasharray="10 4"/>'+path.filter(p=>p[3]).map(([x,z])=>'<path d="M'+x+' '+z+'m-12 0 12-12 12 12-12 12z" fill="#cb6145" stroke="#ffd49d" stroke-width="4"/>').join('')).join('');
  return '<svg viewBox="'+(yunOld?'-28 -6 740 645':'-52 -30 865 754')+'" aria-hidden="true">'+
    '<defs><linearGradient id="jade-shore" x2=".4" y2="1"><stop stop-color="#9dc181"/><stop offset="1" stop-color="#247264"/></linearGradient>'+
    '<g id="yun-scroll-cloud" stroke="#ffedc8" stroke-width="3" opacity=".48" stroke-linecap="round" fill="none"><path d="M0 20H88q22-2 14-16q-7-7-14 4q-18-23-42 1H27M16 32h49q15 0 16-5"/></g></defs>'+
    '<use href="#yun-scroll-cloud" x="129" y="196"/><use href="#yun-scroll-cloud" x="359" y="407"/><use href="#yun-scroll-cloud" x="134" y="577"/><use href="#yun-scroll-cloud" x="539" y="23"/>'+
    body+bridges+walks+pools+streams+'<g id="selene-buildings" fill="#f6d99f" opacity=".86"></g></svg>';
}
export function yunGuide(nav){
  capitalGuide(nav,{city:'云上仙境',start:'南天门',title:'九峰导览',
    crest:'<svg width="24" height="23" viewBox="0 0 28 26" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#8fcbbb" d="M2 21 10 6l4 7 4-11 9 19Z"/><path d="m14 13 3-2 1 2 3-3M7 20h16M8 24h10"/><circle cx="6" cy="5" r="3" fill="#ffcf82"/></svg>',
    district,sights,route,ink,position:(x,z,i)=>!yunOld?[(peaks[order[i]].x+52)/8.65,(peaks[order[i]].z+30)/7.54]:[(peaks[order[i]].x+28)/7.4,(peaks[order[i]].z+6)/6.45],
    hint:!yunOld?'虚线是悬空栈道，菱形标出云亭。漫游时按 Q 御剑。':'选山峰俯瞰，点漫游落地。按 Q 或点「御剑」起飞。'});
}
