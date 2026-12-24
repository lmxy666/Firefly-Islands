import {elf,capital} from './elf.js';
if(elf && typeof document!=='undefined'){
  document.documentElement.classList.add('elf');
  document.title=capital?'月瀑王都 · 精灵城':'星月林庭 · 精灵岛';
}
const names={grass:'星辉草甸',flowers:'月光花',bush:'魔法植丛',tree:'远古灵树',stone:'灵脉岩石',road:'精灵石径',water:'月光泉水',erase:'自然消散',campfire:'精灵圣火',fence:'精灵围墙',bridge:'星月拱桥',airport:'星风港',shed:'精灵建筑',window:'精灵花窗',soilblock:'灵土',villager:'精灵居民',undo:'撤销',wind:'林间风',home:'回到全景'};
export const elfLabel=(k,other)=>names[k]||other;
const gold='#efc581',cream='#fff3cf',mint='#77f7ce',fern='#4fba89',aqua='#56dbed',lav='#c0a3fc',sky='#439cbd',ink='#143649',rose='#ffb0ce';
const path=(fill,d,s=ink,w=1.5)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const line=(d,c=gold,w=2)=>path('none',d,c,w);
const star=(x,y,r,c=cream)=>path(c,'M'+x+' '+(y-r)+'l'+r*.27+' '+r*.73+' '+r*.73+' '+r*.27+' '+(-r*.73)+' '+r*.27+' '+(-r*.27)+' '+r*.73+' '+(-r*.27)+' '+(-r*.73)+' '+(-r*.73)+' '+(-r*.27)+' '+r*.73+' '+(-r*.27)+'Z','none');
const group=(transform,inside)=>'<g transform="'+transform+'">'+inside+'</g>';
const mirror=a=>a+group('translate(64 0) scale(-1 1)',a);
const leaf=path(fern,'M31 50Q6 49 11 23Q28 27 31 50')+line('M15 29Q23 36 31 50',mint,1.7);
const bud=path(cream,'M32 49Q17 32 32 12Q47 32 32 49')+path(mint,'M32 46Q25 30 32 23Q39 30 32 46',fern);
const jewel=path(lav,'M32 11L41 26L37 45L32 51L25 44L23 26Z')+path('#7259c9','M32 49L32 30L40 26L36 44Z','none')+line('M24 26L32 30L40 26M32 30V14',cream,1.4);
const spray=mirror(leaf)+bud;
const arches=path(cream,'M11 47V31Q32 15 53 31V47H48Q32 21 16 47Z')+line('M12 37Q32 19 52 37',gold,2.6);
const roof=path(fern,'M14 34Q29 23 32 8Q36 24 50 34Q34 40 14 34Z',gold,2)+line('M32 13Q29 26 24 33M32 14Q35 26 40 33',mint,1.5);
const trunk=path(cream,'M33 19Q26 31 16 27Q28 36 28 41L21 50L33 47L43 51Q34 42 36 35L49 24Q34 33 33 19Z');
const art={
  grass:mirror(leaf)+path(mint,'M31 50Q20 34 35 11Q31 22 36 36Q37 46 31 50Z')+star(18,18,4),
  flowers:mirror(group('translate(4 16) scale(.86 .72)',leaf))+mirror(path(rose,'M32 41Q10 41 13 18Q28 21 32 41'))+group('translate(6 2) scale(.81)',bud)+star(32,36,5,gold),
  bush:mirror(leaf)+group('translate(0 -8)',mirror(leaf))+path(fern,'M30 43Q19 25 32 12Q46 29 30 43')+star(32,22,6)+star(19,32,5,rose)+star(44,33,5,lav),
  tree:trunk+path(fern,'M14 32Q6 24 18 21Q15 14 24 15Q33 3 40 15Q49 12 48 22Q59 27 49 32Q40 37 33 26Q25 38 14 32Z')+line('M19 25Q26 25 31 17Q33 24 43 25',mint)+star(31,14,4),
  stone:group('rotate(-31 33 47) translate(9 16) scale(.7)',jewel)+group('rotate(32 33 48) translate(11 16) scale(.7)',jewel)+jewel+star(43,13,4),
  road:path(cream,'M19 49Q55 37 28 28Q11 19 34 11H43Q22 19 43 28Q66 40 39 52Z')+line('M24 19L35 19M28 27L39 26M37 35L51 34M34 43L48 45M41 36L38 44','#ad884d',2)+star(19,35,6),
  water:path(aqua,'M32 9C26 21 14 30 18 42C23 56 45 54 47 39Q48 30 32 9Z')+path(sky,'M43 32Q38 48 21 40Q41 59 43 32','none')+star(28,33,7)+star(39,21,3),
  erase:group('rotate(39 32 34)',path(rose,'M22 16Q32 10 42 16V48H22Z')+path(cream,'M22 36H42V48H22Z'))+star(44,40,6)+star(36,49,3,mint),
  campfire:path(aqua,'M25 44Q8 32 27 22Q24 31 31 29Q39 22 32 10Q49 16 44 30L50 27Q53 41 37 44Z')+path(cream,'M31 43Q22 39 36 27Q42 38 31 43','none')+path(gold,'M13 39Q32 49 51 39L42 49H22Z'),
  fence:mirror(path(cream,'M11 47V22L16 15L21 22V47Z'))+line('M12 31H52M12 43H52',gold,3)+path(mint,'M27 43V27L32 13L37 27V43Z')+star(32,28,4),
  bridge:arches+line('M11 33V20M53 33V20M11 23Q32 12 53 23M32 18V23')+line('M22 47Q26 42 32 46T43 46',aqua)+star(32,16,5),
  airport:path(cream,'M10 26Q28 4 53 20Q39 25 33 35L17 33Z')+line('M14 27Q33 30 48 20M23 30L27 42M41 28L37 42',gold)+path(fern,'M10 18Q31 27 43 14Q38 35 10 18Z')+path(gold,'M14 37Q36 46 51 34Q33 59 14 37Z')+star(47,19,5),
  shed:path(cream,'M20 32H44V51H20Z')+path(sky,'M27 51V43L32 38L37 43V51Z')+roof+star(32,12,4),
  window:path(cream,'M16 48V28Q16 17 32 11Q48 17 48 28V48Z')+path(sky,'M21 44V28Q22 20 32 16Q43 21 43 28V44Z')+line('M32 17V44M21 29L32 39L43 29M21 40L32 27L43 40M13 49H51',gold)+star(32,27,5),
  soilblock:path('#997467','M12 24L30 16L52 24V40L32 52L12 40Z')+path(fern,'M10 23L31 12L53 23L32 35Z')+line('M12 24L32 35L52 24M32 35V50',gold)+star(32,24,6),
  villager:mirror(path('#ffcfae','M26 31L8 23Q10 37 26 39Z'))+path('#ffe1c2','M16 27Q17 10 32 10Q47 10 48 27V35Q32 57 16 35Z')+path(cream,'M15 36Q8 17 28 11Q59 7 48 42Q47 31 34 21Q27 30 15 36Z')+line('M24 32V34M40 32V34',ink,3)+line('M20 18L32 25L44 18',gold)+star(32,23,5,fern)+path(mint,'M22 43L32 48L41 43L46 50Q33 56 18 50Z'),
  undo:path(cream,'M11 30L27 14V23Q55 21 51 40Q46 54 29 49Q52 38 26 33V43Z'),
  wind:line('M13 26H39Q52 25 46 17Q40 12 36 20M10 33H49M15 41H34Q47 41 42 49Q38 53 33 47',mint,3.4)+star(21,17,5),
  home:path(lav,'M11 32L32 53L54 32Z')+path(fern,'M11 32Q17 21 32 23Q49 22 54 32Q33 43 11 32Z')+group('translate(14 4) scale(.56)',spray)+star(43,17,4)
};
export function elfIcon(key,box){
  if(!art[key])return;
  const border='M32 3Q54 6 60 24Q65 49 32 61Q1 52 4 25Q9 7 32 3Z';
  for(const img of box.querySelectorAll('img')){
    const night=img.classList.contains('dim');
    const top=night?'#283353':({stone:'#514977',villager:'#885579',flowers:'#794e70',campfire:'#37629a',water:'#356685',erase:'#845067',shed:'#3e6380'})[key]||'#377a72';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="#162c41"/></linearGradient></defs>'+path('url(#sky)',border,'#172539',3.6)+group('translate(2.5 2.5) scale(.922)',path('none',border,night?'#a699c8':gold,1.65))+art[key]+star(32,56,2.8,gold)+'</svg>';
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
}
const mini=(icon)=>group('scale(.56)',icon);
export const moonBadges={
 clock:mini(line('M14 32A18 18 0 1 1 50 32A18 18 0 1 1 14 32M19 44L45 18M23 16Q40 28 41 49',gold,3)+star(33,30,13)),
 mill:mini(Array.from({length:4},(_,i)=>group('rotate('+i*90+' 32 32)',path(mint,'M32 32L31 5Q49 16 32 32Z',gold))).join('')+star(32,32,6)),
 balcony:mini(spray+line('M10 22H54M13 44H51M16 22V45M48 22V45',gold,4)),
 awning:mini(group('rotate(180 32 32)',spray)+line('M12 22V48M52 22V48',gold,4)),
 garden:mini(art.home),fireplace:mini(art.campfire),belfry:mini(art.shed),spire:mini(roof+star(32,38,8)),watch:mini(art.window),
 wheel:mini(art.water),dock:mini(art.bridge),skyHall:mini(art.bridge),timberHall:mini(art.fence),gazebo:mini(art.shed),pergola:mini(art.balcony||spray),arcade:mini(arches),terrace:mini(art.soilblock)
};
