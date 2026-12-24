import {throne} from './throne.js';
import {dwarf} from './dwarf.js';
if(dwarf&&typeof document!=='undefined'){
  document.documentElement.classList.add('dwarf');
  document.title=throne?'烬铁王座 · 矮人山城':'烬炉堡 · 矮人岛';
}
const labels={grass:'岩原苔草',flowers:'星火花',bush:'晶簇',tree:'寒岭树',stone:'山岩',road:'石板小路',water:'熔岩',erase:'擦除',campfire:'炉火',fence:'城墙与木栏',bridge:'熔岩桥',shed:'建造房屋',window:'铸铜窗',soilblock:'岩土地块',villager:'矮人居民',undo:'撤销',wind:'山风',home:'回到全景'};
export const forgeLabel=(k,fallback)=>labels[k]||fallback;
export const forgeSize=k=>({Height:'高度',Width:'宽度',Size:'大小',Brush:'笔刷',Radius:'半径'})[k]||k;

// One painted emblem for each existing tool, with the native day/night and selection layers.
const ink='#191c27',gold='#f4b85e',light='#ffe1a0',copper='#b56035',slate='#59748a',iron='#344455',ice='#69edf3';
const path=(fill,d,s=ink,w=2)=>'<path fill="'+fill+'" d="'+d+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const line=(s,d,w=2)=>path('none',d,s,w);
const gem=path(ice,'M30 9l11 15-5 28H23l-3-28z')+path('#2998ba','M30 27l10-3-5 27-6 1z','none')+line('#e4ffff','M30 13l-6 11 5 3 9-3M29 27v19',2.5);
const flame=path('#ed5626','M29 7Q35 18 21 27Q10 42 26 51Q52 55 49 34L42 23L40 32Q43 16 29 7Z')+path('#ffdf5a','M34 25Q34 32 26 37Q22 47 32 49Q47 45 34 25','none');
const fir=path('#348783','M29 10L18 25H23L13 37H20L9 48L27 46V53H35V46L52 48L42 36H48L37 25H42Z')+path('#9ce7e4','M29 9L16 25L28 21L41 25ZM22 29L14 37L27 33L45 36L35 28L32 32Z',iron,1.4);
const fort=path('#93aab5','M11 50V19H20V26H27V19H37V26H44V19H53V50Z')+line(iron,'M12 39H52M21 32V39M42 32V39M16 39V50M47 39V50',1.6)+path(iron,'M26 50V42L32 37L38 42V50Z')+path(gold,'M10 28H54V33H10Z');
const art={
 airport:path(copper,'M15 21L9 14V33L15 29L21 34H47L55 25L48 15H20Z')+path(slate,'M24 15H43V34H24Z')+line(gold,'M21 15V34M46 15V34M24 35L29 43M44 35L40 43',2.5)+path(ice,'M33 17L41 25L33 32L26 25Z')+path(gold,'M22 41H47L42 48H27Z'),
 grass:path('#488a83','M21 51L12 22Q19 24 26 39L29 10L35 39L46 19L41 42L52 32L44 51Z')+line('#abe6c9','M30 22L30 47M20 35L25 47M43 36L37 47'),
 flowers:line('#74bd99','M32 50V23M32 46L18 37M32 41L44 32',4)+path('#ff9855','M32 9L37 19L49 17L44 27L51 35L38 35L32 44L26 35H14L21 27L15 17L27 19Z')+path(light,'M32 20L39 27L32 34L25 27Z'),
 bush:'<g transform="rotate(-36 28 47) scale(.8) translate(4 9)">'+gem+'</g>'+gem+'<g transform="rotate(27 36 51) scale(.66) translate(24 28)">'+gem+'</g>',
 tree:fir,
 stone:path('#7d879a','M10 44L15 27L31 14L45 20L54 44L40 51L19 49Z')+path(iron,'M31 14L34 30L42 39L40 51L53 44L44 21Z')+line(gold,'M17 32L24 37L34 27L39 29M21 43L23 38M34 28L31 22',3.5),
 road:path('#bd9971','M30 10H43Q22 20 42 28Q62 36 36 54L11 50Q39 39 25 32Q5 21 30 10Z')+line(iron,'M22 16L34 18M18 23L34 24M24 31L39 27M31 38L48 35M22 45L44 47M35 37L31 45'),
 water:flame+path('#a23c23','M15 45Q32 52 49 45L54 51Q33 59 10 51Z')+line('#ffc447','M15 50Q33 55 49 50'),
 erase:path('#db886e','M12 39L36 13L53 28L31 51H22Z')+path('#c4d8dd','M12 39L21 29L39 43L31 51H22Z')+line(gold,'M39 50H49M46 44H51',3),
 campfire:'<g transform="translate(6 2) scale(.8)">'+flame+'</g>'+path(iron,'M13 35H51L44 46H40L45 53H19L24 46H20Z')+line(gold,'M15 38H49M23 46H41M32 41V44',3),
 fence:fort,
 bridge:path(slate,'M10 32Q32 19 54 32V49H45Q32 30 19 49H10Z')+line(gold,'M11 34Q32 22 53 34M13 35V20M51 35V20M13 23Q32 13 51 23M32 19V28',3)+line('#ff7537','M24 50L31 48L38 50',3),
 shed:path(slate,'M15 26H49V51H15Z')+path('#217975','M9 29L32 9L55 29Z')+line(gold,'M12 29L32 13L52 29M19 31V49M45 31V49',3.5)+path(iron,'M25 51V38L32 32L39 38V51Z')+path(ice,'M32 18L36 23L32 28L28 23Z'),
 window:path(copper,'M14 50V23L32 10L50 23V50Z')+path('#71c9cf','M20 45V26L32 17L44 26V45Z')+line(light,'M32 18V45M20 32H44M12 49H52',3)+path(gold,'M32 26L37 32L32 38L27 32Z'),
 soilblock:path('#876450','M11 22L32 12L53 22V43L32 54L11 43Z')+path('#5fa39a','M10 22L32 11L54 22L32 34Z')+path(iron,'M32 34L53 23V43L32 54Z')+line(gold,'M16 37L20 34L24 39M38 41L44 36L48 38',2.6),
 villager:path('#ffbe82','M14 27H50V42L32 53L14 42Z')+path('#c86430','M14 33L24 39L32 36L40 39L50 33L47 46L32 56L17 46Z')+path(slate,'M13 28Q14 10 32 10T51 28Z')+path(gold,'M11 23H53V29H11ZM29 9H35V24H29Z')+path(ice,'M32 16L38 23L32 30L26 23Z')+line(ink,'M24 32V34M40 32V34',3.5)+line('#ffad51','M23 42L26 47M41 42L38 47M32 43V51',2.4),
 undo:path(light,'M11 30L26 13V22Q53 19 52 39Q50 54 29 49Q49 39 36 33L26 32V42Z'),
 wind:line(ice,'M11 27H38C56 27 50 10 39 16M17 34H48M12 41H34Q45 42 37 49',4),
 home:path(iron,'M11 34L32 18L53 34L32 53Z')+path('#99d7d1','M10 34L25 14L32 25L39 10L54 34L32 43Z')+line(gold,'M17 35L32 42L48 35',3)
};
export function forgeIcon(k,box){
  if(!art[k])return;
  const rim='M18 3Q32 1 46 3L60 17Q63 31 60 47L47 60Q32 63 17 60L4 47Q1 32 4 17Z';
  for(const img of box.querySelectorAll('img')){
    const dark=img.classList.contains('dim');
    const bg=dark?'#263447':({water:'#603431',tree:'#264854',bush:'#363450',villager:'#533d36',campfire:'#582f36',fence:'#283f4c',grass:'#254546'})[k]||'#3c455a';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">'+path(bg,rim,ink,4)+'<g transform="translate(3.2 3.2) scale(.9)">'+path('none',rim,dark?'#a97e52':'#e6b16c',2.4)+'</g>'+art[k]+'</svg>';
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
}
