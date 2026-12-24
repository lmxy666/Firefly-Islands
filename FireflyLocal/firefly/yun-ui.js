// Brushes keep their shortcuts, paint behaviour and save names. Each drawing
// is a small ink stamp on the same rounded pebbles as the other islands.
const names={grass:'灵草',flowers:'山花',tree:'松竹与桃花',bush:'花丛',stone:'山石',road:'青石径',water:'山泉与莲池',erase:'拂尘擦除',campfire:'篝火',fence:'朱栏与院墙',bridge:'仙桥',airport:'云舟港',shed:'殿阁建造',window:'花格窗',soilblock:'仙山土块',villager:'仙族居民',undo:'撤销',wind:'山风',home:'回到全景'};
export const yunLabel=(k,fallback)=>names[k]||fallback;
const ink='#322338',jade='#319184',leaf='#89b669',gold='#f6bf61',red='#c74c3f',rose='#f6a7b2',paper='#fff0c5',pale='#b1e2c7',pool='#70d4d9';
const P=(fill,d,s=ink,w=1.7)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const L=(d,s=ink,w=1.7)=>P('none',d,s,w);
const C=(x,y,r,c,w=1.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+w+'"/>';
const G=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const stamp=(x,y,k,s)=>G('translate('+x+' '+y+') scale('+k+') translate(-32 -32)',s);
const flower=[0,72,144,216,288].map(d=>G('rotate('+d+' 32 32)',P(rose,'M32 34Q16 15 30 13L32 16 35 13Q48 19 32 34Z'))).join('')+C(32,32,5.3,gold);
const leaflet=P(leaf,'M30 49Q31 27 52 25Q53 46 30 49ZM32 51Q14 49 12 33Q30 30 32 51Z')+L('M20 39 31 48 45 32');
const roof=P(jade,'M8 27Q22 29 31 11Q43 28 55 24L51 31Q30 38 12 32Z')+L('M9 27Q32 37 55 24M32 13 31 29',gold,2)+L('M32 14V8',ink,2.4)+C(32,11,2.7,gold);
const hall=P(red,'M16 28H47V49H16Z')+P(gold,'M20 30H43V47H20Z')+P('#824046','M26 49V35L38 34V49Z')+L('M32 35V49M21 36V46M42 36V47')+P(paper,'M13 48H49L52 53H11Z')+roof;
const cloud=P(paper,'M8 40H53Q60 29 47 30Q39 18 29 31Q21 24 17 34Q8 31 8 40Z')+L('M21 45H42M15 40H28Q35 38 28 35');
const hills=P('#677b8c','M11 40 19 18 23 16 30 44 34 12 41 11 46 33 50 24 55 43Z')+P(jade,'M14 26 19 17 24 16 26 26 22 23 18 27ZM30 25 34 12 41 11 45 23 39 21 35 28Z')+L('M36 14 33 35M40 24 42 32',pale,2);
const lotus=P(rose,'M32 37Q21 23 31 11Q42 20 32 37ZM33 38Q18 39 14 21Q31 21 33 38ZM33 38Q47 37 50 21Q33 21 33 38Z');
const face=C(34,11,6,'#524056')+P('#493545','M15 37Q7 16 28 14Q47 10 49 27L53 45H12Z')+L('M26 13 44 11',gold,2.8)+P('#ffe0b4','M18 32Q25 24 28 20Q34 27 45 26Q50 42 31 42Q17 42 18 32Z')+L('M25 30V32M37 30V32M29 36Q31 38 33 36',ink,2.3)+P(jade,'M12 53Q16 40 24 40L31 45 39 39Q49 39 52 53Z')+L('M22 41 32 48M40 41 28 53',paper,2.9)+stamp(47,21,.36,flower);
export const yunArt={
  grass:P(leaf,'M28 51Q14 51 12 22Q23 25 27 40Q20 18 32 10Q39 19 34 42Q41 18 52 19Q47 48 36 51Z')+L('M31 48 32 21M22 45 18 34M37 48 45 30'),
  flowers:leaflet+stamp(28,24,.83,flower)+stamp(46,31,.48,flower),
  bush:P('#558960','M10 38Q5 24 17 24Q21 12 34 19Q46 16 48 28Q61 32 49 45Q40 56 15 47Z')+P(leaf,'M13 37Q18 26 25 32Q34 21 44 30Q56 41 40 45Q20 50 13 37Z')+stamp(36,27,.41,flower)+stamp(20,35,.34,flower)+stamp(45,39,.31,flower),
  tree:P('#94513d','M23 52Q33 41 27 36L15 24 31 33 44 17 34 36 37 50Z')+stamp(22,24,.69,flower)+stamp(39,17,.58,flower)+stamp(46,30,.5,flower),
  road:P('#f2d1a6','M15 52Q38 38 24 36Q7 30 29 20Q38 16 33 10H42Q47 18 34 25Q29 28 40 30Q56 34 34 53Z')+L('M28 44 38 47M32 41 43 44M27 27 21 24M32 24 28 21'),
  stone:P('#9ba2b0','M8 40 18 23 34 18 45 40 27 47 11 45Z')+P('#788899','M28 44 34 18 45 40Z')+P('#b3bacc','M29 49 37 33 47 32 55 48 42 51Z')+P(leaf,'M15 27 21 19 34 18 36 23 28 23 21 29Z'),
  water:P(pool,'M9 41Q7 32 27 31Q46 28 54 40Q58 50 28 50Q12 49 9 41Z')+L('M16 40 25 41M35 45 46 42',paper,2.5)+lotus,
  shed:hall,villager:face,
  fence:P('#f9e3be','M12 48V23H49V48Z')+C(31,37,10,'#ac7574')+P(jade,'M8 20Q32 23 54 16L49 26 13 27Z')+L('M20 19 20 26M30 19V26M41 19V25M13 48H49'),
  bridge:P(red,'M9 39Q32 16 55 39L52 46Q33 25 12 46Z')+L('M12 36V25M22 31V19M32 29V17M43 31V19M53 36V24M10 29Q32 11 54 29',ink,2.6)+L('M19 45Q30 41 40 45M29 50H46',pale,2.2),
  window:P('#984737','M14 13H50V51H14Z')+P(pool,'M19 18H45V46H19Z')+L('M19 26 28 18M36 18 45 26M19 38 27 46M45 37 36 46M32 18V46M19 32H45M23 32 32 22 41 32 32 42Z')+L('M11 52H53',gold,3),
  wind:L('M10 24H37Q51 22 45 15Q40 10 35 17M11 32H49Q56 32 54 25M16 40H37Q50 40 45 49Q38 55 33 47',ink,5)+L('M10 24H37Q51 22 45 15Q40 10 35 17M11 32H49Q56 32 54 25M16 40H37Q50 40 45 49Q38 55 33 47',paper,2.3),
  soilblock:P('#88604b','M12 24 34 12 52 23 52 41 31 54 11 43Z')+P(leaf,'M11 24 34 12 52 23 50 32 43 31 39 36 31 38 25 34 21 36 10 30Z')+L('M31 54V38M15 25 30 31 49 24'),
  home:hills+stamp(32,39,.94,cloud),
  airport:P('#be4b41','M13 30Q11 12 34 11Q59 12 50 34Q39 42 22 39L9 42Z')+L('M26 13Q21 26 29 38M34 12Q44 21 40 38M15 25H51',gold,2.3)+P('#a95e43','M21 42H47L39 51H28Z')+L('M24 39V43M42 38V43'),
  campfire:L('M15 51 49 40M17 41 47 51',ink,5)+P('#ec6836','M32 45Q9 41 21 24L26 30Q36 21 30 11Q42 13 42 28L47 23Q55 42 32 45Z')+P(gold,'M32 44Q20 41 36 28Q45 43 32 44Z'),
  erase:P('#ec9d95','M10 38 38 13Q45 10 54 25L27 50H18Z')+P('#ffeac5','M10 38 25 25 39 40 28 51H18Z')+L('M38 51H51M43 46H48'),
  undo:P(paper,'M10 32 25 15 26 23Q44 16 52 35Q56 52 35 52Q50 42 38 35Q33 31 26 33L24 42Z')
};

const tints={grass:'#6e9b6e',flowers:'#bd7d83',bush:'#799977',tree:'#6aa398',stone:'#919ab6',
  road:'#9a8079',water:'#4b86a1',erase:'#a680a1',fence:'#977579',campfire:'#876475',bridge:'#4e8091',
  window:'#977d93',shed:'#b18c72',villager:'#c68478',wind:'#5d938f',home:'#7488a1',undo:'#be7d61',airport:'#678795'};
const cache=new Map();
export function yunIcon(key,box){
  const icon=yunArt[key];
  if(!icon||!box)return;
  const border='M11 9Q19 2 35 3Q55 3 59 20Q63 35 58 48Q53 61 34 61Q12 62 6 48Q2 38 4 23Q5 14 11 9Z';
  for(const img of box.querySelectorAll('img')){
    const dusk=img.classList.contains('dim'),name=key+Number(dusk);
    if(!cache.has(name)){
      const swatch=dusk?'#37415d':tints[key]||'#6d907a';
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">'+
        P(swatch,border,'#261d32',2.4)+L('M8 22Q9 5 35 7Q51 7 54 17','#fff3ba60',2.8)+
        L('M10 48Q16 61 38 57Q53 56 56 46','#301e3744',3.7)+G('rotate(-3 32 32)',icon)+'</svg>';
      cache.set(name,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
    }
    img.src=cache.get(name);
  }
}

export function paintScroll(root){
  if(!root)return;
  const tools={island:'home',stones:'stone',flowers:'flowers',grass:'grass',trees:'tree',garden:'shed',dusk:'campfire'};
  for(const step of root.querySelectorAll('.step'))yunIcon(tools[step.dataset.step],step);
  const scroll=document.createElement('div');
  scroll.className='moonfall-seal';scroll.setAttribute('aria-hidden','true');
  const mountains=[[45,128,2.2],[104,106,2.4],[173,100,3.1],[239,125,1.8],
    [337,110,3.94],[411,132,1.3],[502,121,2.03],[559,102,2.64]]
      .map(([x,y,k])=>stamp(x,y,k,hills)).join('');
  scroll.innerHTML='<svg viewBox="0 0 620 189" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+
    C(321,82,66,'#fcd597',0)+G('opacity=".68"',mountains)+stamp(314,79,2.35,hall)+stamp(314,118,3.21,hall)+
    P('#397669','M23 141Q188 124 307 145Q421 114 598 150L522 170H77Z','#d2bd8c')+
    stamp(164,99,2.6,yunArt.tree)+stamp(465,120,1.96,yunArt.tree)+
    G('opacity=".9"',stamp(71,134,2.01,cloud)+stamp(205,137,2.32,cloud)+stamp(412,140,1.91,cloud)+stamp(541,130,2.77,cloud))+
    L('M88 166H530M157 173H248M182 181H360M287 173H447M55 58H131M83 51H182M419 68H514M406 74H479','#ffdca0',1.7)+
    '</svg><strong>云上仙境</strong>';
  root.prepend(scroll);
}
