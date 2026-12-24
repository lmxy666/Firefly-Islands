// Etched rose-gold on little enamel tiles. All images use the original
// brush IDs so shortcuts, darkened states and recorded strokes stay intact.
const labels={grass:'雾草',flowers:'夜花',bush:'黑蔷薇',tree:'墓园树木',stone:'玄岩',road:'月纹石径',
 water:'幽蓝河水',erase:'擦除',campfire:'守夜篝火',fence:'黑木栏与堡墙',bridge:'尖拱石桥',airport:'暮鸦空港',
 shed:'古堡建造',window:'彩绘玻璃窗',soilblock:'浮岩土块',villager:'永夜居民',undo:'撤销',wind:'夜风',home:'回到全景'};
export const nightLabel=(id,fallback)=>labels[id]||fallback;
const ink='#281b36',iron='#4c405d',grape='#724173',stone='#ada0ba',lilac='#dac2d0',gold='#f1b565',
 ivory='#ffead4',red='#b12c52',rust='#73324d',blood='#ea5057',mist='#78b1d0',cyan='#97e7ef',dark='#38253e',green='#437667',blue='#43779f';
const P=(c,d,s=ink,w=1.8)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const L=(d,c=ink,w=1.8)=>P('none',d,c,w);
const C=(x,y,r,c,w=1.6,s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const G=(tr,art)=>'<g transform="'+tr+'">'+art+'</g>';
const stamp=(x,y,k,v)=>G('translate('+x+' '+y+') scale('+k+') translate(-32 -32)',v);
const star=P(ivory,'M31 13l5 15 11 4-11 4-5 15-4-15-12-4 12-4Z',gold,1.1);
const leaf=P(green,'M32 50Q16 44 14 28Q25 25 32 40Q42 27 53 27Q51 41 32 50Z')+L('M20 33Q30 42 32 49L45 35');
const rose=P(iron,'M23 43Q12 41 12 26L18 25Q18 13 29 16Q36 8 43 17Q52 14 50 29Q56 40 41 45Q34 55 23 43Z')+
 P(rust,'M20 24Q27 16 38 19L46 25Q50 37 36 42L26 39L18 29Z')+
 P(red,'M24 26Q26 18 38 23Q46 28 38 35Q27 40 24 26Z')+L('M38 32Q35 23 29 27Q28 31 34 31',blood,2.4)+
 L('M12 26Q28 22 29 38M23 44Q31 40 38 35M42 16Q40 29 30 31M39 42L49 28');
const castle=P(stone,'M12 48V24H22V32H43V24H52V49L30 52Z')+P(lilac,'M24 48V22H40V50Z')+
 P(grape,'M9 25L17 13L25 25ZM39 25L47 14L55 25Z')+P(red,'M21 24L32 6L43 24Z')+
 P(dark,'M28 50V41Q28 37 32 35Q36 37 36 41V50Z')+C(32,29,3.4,gold,1.3)+
 P(gold,'M15 34V29L18 27L20 29V34ZM44 34V29L47 27L49 29V34Z')+
 L('M16 40H21M43 44H49M39 39H44M14 44H17M31 6V3');
const pine=P(iron,'M28 55L31 14L34 14L36 55Z')+
 P(green,'M31 9Q24 14 25 22Q17 25 19 35Q13 39 17 46Q28 43 32 48Q40 42 48 44Q51 39 44 35Q47 28 39 24Q40 16 31 9Z')+
 L('M31 15L28 25L26 22M27 30L22 38M35 32L39 37','#9ec3a0',2.4)+C(41,24,3.1,blood)+C(24,35,2.6,red);
const bat=P(ink,'M7 22Q16 16 26 26L28 21L33 27L38 22L39 26Q49 18 58 22Q48 26 49 36Q44 32 40 41Q35 38 32 47Q29 39 24 41Q23 33 15 36Q15 27 7 22Z',ink,1.2)+
 L('M14 23Q23 21 28 30M37 30Q41 23 51 23',grape,2)+C(30,30,1,blood,0)+C(34,30,1,blood,0);
const petal=P(ivory,'M32 32Q21 16 29 12Q43 12 32 32Z');
const art={
 grass:P(green,'M20 48Q11 36 14 21L27 37Q22 19 27 10Q36 22 34 39Q39 22 47 19L42 37L54 29Q51 46 39 51Z')+
 L('M20 34L26 44M30 36L31 46M43 38L37 45',cyan,1.65)+stamp(44,16,.54,star),
 flowers:G('translate(0 -5)',leaf+L('M31 54L31 29',green,3))+
   G('translate(-2 -6) rotate(6 32 32)',Array.from({length:6},(_,i)=>G('rotate('+i*60+' 32 32)',i%2?petal:petal.replace(ivory,'#ed7795'))).join('')+C(32,32,6,gold)),
 bush:G('translate(0 6)',leaf)+G('translate(0 -4)',rose),
 tree:stamp(21,37,.78,pine)+stamp(40,29,1.018,pine),
 stone:P(iron,'M9 46L17 22L29 13L38 17L44 26L51 30L55 45L41 51L18 51Z')+
 P(stone,'M10 45L17 22L29 13L38 17L27 25L21 43Z')+
 P(grape,'M24 50L32 35L43 26L51 30L40 41L40 51Z')+L('M16 35L20 24L29 19',ivory,2)+stamp(45,18,.48,star),
 road:P(stone,'M11 51Q15 37 34 34Q44 31 29 26Q14 20 28 11L38 11Q27 18 44 25Q58 36 42 41Q33 45 34 54Z')+
 L('M23 19L33 18M31 26L37 22M43 30L47 26M37 33L42 40M14 44L34 50M22 40L29 35L34 44M20 47L19 52'),
 water:P(blue,'M33 9Q40 23 48 33Q55 50 34 54Q13 53 15 37Q18 26 33 9Z')+
 P(cyan,'M19 37Q24 46 32 37Q41 30 47 39Q46 51 34 51Q22 52 19 37Z',ink,1.39)+
 L('M22 32L30 21',ivory,3)+stamp(38,18,.57,star),
 erase:G('rotate(-35 32 32)',P(red,'M14 23Q10 24 10 35L15 44H50L54 32L50 23Z')+
 P(lilac,'M29 23H51L54 31L50 44H29Z')+L('M11 34L54 33M24 24V42'))+
 L('M38 48L52 47M47 52H54',ivory,2.43),
 campfire:P(blue,'M10 42Q19 37 22 22Q24 26 25 29Q34 19 29 8Q45 18 43 30L48 22Q57 39 45 45L26 47Z')+
 P(cyan,'M22 45Q20 38 28 34Q36 29 35 21Q47 36 40 43Z')+
 P(iron,'M14 41H50L43 50H21Z')+L('M21 45H44',gold,3)+stamp(32,40,.46,star),
 fence:L('M13 28H51M13 42H51',ink,6)+L('M13 28H51M13 42H51',lilac,2)+
 [16,32,48].map((x,i)=>G('translate('+(x-32)+' '+(i===1?-5:0)+')',P(iron,'M30 21H34V49H30Z')+
 P(gold,'M32 13L38 22L32 27L26 22Z')+P(ink,'M28 47H36V51H28Z'))).join(''),
 bridge:P(stone,'M9 29Q29 17 55 28V46H44Q45 36 32 30Q21 36 21 46H9Z')+
 L('M14 25V16M32 22V11M50 25V16M10 21Q32 11 54 21',iron,3)+
 L('M10 50Q15 54 24 51T39 50Q43 53 55 50',cyan,2.71)+C(32,12,3.5,gold)+C(14,17,2.6,gold)+C(50,17,2.6,gold),
 airport:P(iron,'M10 18L22 28L10 36Z')+P(stone,'M24 41L19 29L44 26L40 43Z')+
 P(red,'M13 25Q16 12 36 12Q52 13 56 26Q53 36 32 37Q20 36 13 25Z')+
 L('M13 25Q34 16 55 25M27 14Q21 25 27 36M42 14Q50 24 43 35')+
 P(iron,'M18 40H45L40 50H24Z')+L('M27 44H38',gold,3)+stamp(35,25,.584,star),
 shed:castle,
 window:P(iron,'M13 52V32Q14 16 31 8Q51 18 51 31V52Z')+
 P(mist,'M18 47V32Q18 21 31 13Q46 21 46 32V47Z')+
 L('M18 31H46M32 15V47M18 31L32 44L45 31M18 45L32 32L45 45')+
 C(32,26,8,red)+stamp(32,26,.416,star)+P(gold,'M11 47H53V52H11Z'),
 soilblock:P(iron,'M11 23L32 14L53 24V42L32 52L12 43Z')+
 P(grape,'M11 24L32 33V52L12 43Z')+P(green,'M10 23L32 12L54 23L50 29L45 28L34 36L26 33L21 34Z')+
 L('M15 38L20 41M35 43L42 39M42 35L48 32',stone,2)+stamp(35,22,.53,star),
 villager:P(red,'M11 27L29 34H37L53 27L46 42L52 50Q33 56 12 50L18 41Z')+
 P(iron,'M19 51L25 38L32 47L39 38L46 51Z')+
 P(lilac,'M14 30L10 24L15 25Q16 11 32 12Q47 12 49 24L54 24L48 33Q45 43 32 43Q19 43 14 30Z')+
 P(dark,'M15 30Q6 14 26 10Q48 5 51 21L47 30L42 20L32 25L23 18Z')+
 C(24,29,2.27,red)+C(40,29,2.27,red)+P(ivory,'M26 34H38L36 39L34 35H30L28 39Z',ink,1.146)+C(32,47,3.12,blood),
 undo:P(ivory,'M26 24Q47 13 52 34Q54 47 36 52Q49 41 40 33Q36 29 26 33V41L11 28L26 14Z')+stamp(45,17,.487,star),
 wind:L('M13 22H31Q45 22 39 15Q35 11 30 16M11 32L45 31Q57 30 52 23Q49 20 45 24M15 40H37Q48 41 43 49Q38 53 35 48',ink,6.1)+
 L('M13 22H31Q45 22 39 15Q35 11 30 16M11 32L45 31Q57 30 52 23Q49 20 45 24M15 40H37Q48 41 43 49Q38 53 35 48',ivory,2.82),
 home:C(31,30,20,blood)+P(blue,'M9 39Q32 31 55 40L50 47L40 51L32 57L27 49L17 49Z')+
 stamp(33,27,.684,castle)+stamp(16,17,.586,bat)
};

const colors={grass:'#8c9e92',flowers:'#ce97ae',bush:'#bf8499',tree:'#91a39b',stone:'#9385a8',road:'#ac8e91',
  water:'#739bb9',erase:'#a291ba',campfire:'#876e9d',fence:'#a78a82',bridge:'#7b8fb2',airport:'#b3809c',
  shed:'#c57d85',window:'#ad86b8',soilblock:'#877790',villager:'#bc8397',undo:'#c98970',wind:'#6a9cad',home:'#a47698'};
const saved=new Map();
export function nightIcon(key,container){
  if(!container||!art[key])return;
  for(const img of container.querySelectorAll('img')){
    const dim=img.classList.contains('dim'),k=key+Number(dim);
    if(!saved.has(k)){
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">'+
        P(dim?'#3f344f':colors[key],'M4 27C5 11 13 4 28 3Q46 1 55 12Q61 19 61 34Q61 48 51 56Q44 62 26 61Q8 59 5 45Q2 35 4 27Z',ink,2.56)+
        L('M8 22Q15 1 43 9','#fff0c55e',3.44)+L('M10 46Q15 58 35 57Q51 56 55 45','#3521374a',4)+
        G('rotate(-3 32 32)',art[key])+'</svg>';
      saved.set(k,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
    }
    img.src=saved.get(k);
  }
}
export function paintNight(root){
  if(!root)return;
  const keys={island:'home',stones:'stone',flowers:'flowers',grass:'grass',trees:'tree',garden:'shed',dusk:'campfire'};
  for(const item of root.querySelectorAll('.step'))nightIcon(keys[item.dataset.step],item);
  const g=document.createElement('div');g.className='moonfall-seal';
  const bg=[[167,111,2.1],[451,115,1.97],[255,114,1.7],[369,104,1.65]].map(([x,y,k])=>stamp(x,y,k,castle)).join('');
  g.innerHTML='<svg viewBox="0 0 620 196" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
    C(343,86,77,'#f65352',3,gold)+C(343,86,68,'#dd3a53',1.4,'#fb9874')+
    G('opacity=".71"',bg)+P('#503554','M76 164Q149 125 272 141Q423 126 536 160L514 171H128Z',ink,3)+
    stamp(305,92,3.53,castle)+stamp(201,116,1.68,pine)+stamp(97,140,1.22,pine)+stamp(466,133,1.48,pine)+stamp(505,138,1.23,pine)+
    stamp(146,50,1.49,bat)+stamp(88,62,.84,bat)+stamp(417,44,1.26,bat)+stamp(480,21,.616,bat)+
    L('M28 152H119M64 160H178M169 178H447M433 165H546M523 153H601',gold,1.57)+stamp(305,156,1.08,rose)+
    stamp(45,88,.39,star)+stamp(521,54,.65,star)+stamp(220,28,.46,star)+'</svg><strong>血月古堡</strong>';
  root.prepend(g);
}
