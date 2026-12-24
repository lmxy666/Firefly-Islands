// Hand-drawn inventory glyphs for the same fittings used on the buildings.
const iron='#314457',gold='#ffc56a',ice='#66f5ed',red='#be4538',steel='#7997ac',jade='#268483';
const p=(d,fill=iron)=>'<path d="'+d+'" fill="'+fill+'"/>';
const line=(d,color=gold,w=1.8)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="none"/>';
const gem=(x=18,y=18,r=4)=>p('M'+x+' '+(y-r-1)+'l'+r+' '+(r+1)+' -'+r+' '+(r+1)+' -'+r+' -'+(r+1)+'Z',ice);
const shield=p('M18 2L32 9V22L18 34L4 22V9Z',gold)+p('M18 6L28 11V21L18 30L8 21V11Z');
const flame=p('M18 2Q20 10 25 9Q32 21 18 26Q5 23 9 12L12 15Z','#ff652b')+p('M18 12L23 20L18 25L13 20Z','#ffe484');
const walls=p('M4 32V14H32V32Z',steel)+p('M2 10H9V14H14V10H22V14H27V10H34V18H2Z',gold);
const roof=p('M2 16L18 3L34 16Z',jade)+line('M4 16L18 4L32 16M2 17H34');
const arch=p('M4 31V12H32V31H25V22L18 16L11 22V31Z',steel)+line('M4 29V14H32V29');
const tower=p('M8 32L11 10H25L28 32Z',steel)+p('M6 29H30V33H6Z',gold);
const span=p('M2 30V18Q18 7 34 18V30H28Q18 16 8 30Z',steel)+line('M2 19Q18 8 34 19');
const gear='<circle cx="18" cy="18" r="14" fill="'+gold+'"/><circle cx="18" cy="18" r="10" fill="'+iron+'"/>';
const rotor=Array.from({length:4},(_,i)=>'<g transform="rotate('+90*i+' 18 18)">'+p('M16 17V2H25L22 13Z',jade)+line('M17 16V3H24')+'</g>').join('');
export const badges={
 ancestor:tower+p('M6 6L12 10L18 3L24 10L30 6L27 19L18 26L9 19Z',gold)+gem(18,14),
 smelter:p('M7 32V17L13 11V3H23V11L29 17V32Z',steel)+line('M8 18H28M13 5H23M8 31H28')+'<g transform="translate(9 16) scale(.5)">'+flame+'</g>',
 cog:gear+line('M18 5V31M5 18H31M9 9L27 27M27 9L9 27')+gem(),
 gatehouse:arch+walls.replace('M4 32V14H32V32Z','M4 32V14H32V32H26V22L18 16L10 22V32Z')+gem(18,13,3),
 mask:shield+p('M5 15L1 6L10 12L18 5L26 12L35 6L31 15L23 18L18 15L13 18Z',gold)+line('M10 17L15 19M26 17L21 19',ice)+line('M11 21L17 24V28M25 21L20 24V28',gold)+gem(18,12,3),
 anvil:shield+p('M3 9L18 15L33 9L29 18L18 23L7 18Z',gold)+p('M16 14H20V27H16Z','#b85f35')+p('M9 10H27V18H9Z',steel)+line('M12 11V17M24 11V17')+gem(18,14,3),
 standard:p('M7 4H29V24L18 34L7 24Z',red)+line('M10 6V23L18 30L26 23V6')+p('M2 3H34V7H2Z',gold)+gem(18,17,5),
 brazier:flame+p('M4 20H32L26 28H22L25 33H11L14 28H10Z',steel)+line('M6 22H30M13 28H23',gold,3),
 clock:gear+line('M18 10V18L24 21',ice,2.6)+gem(18,18,2),
 mill:rotor+gem(),balcony:walls+line('M9 20V29M27 20V29M3 29H33')+gem(18,24),
 awning:p('M9 10H27V31H9Z',steel)+p('M2 21L8 7H28L34 21Z',jade)+line('M4 20H32M12 20L15 8M24 20L21 8')+gem(18,22,3),
 terrace:walls+gem(18,25),arcade:arch+p('M2 7H34V13H2Z',gold)+gem(18,12,3),
 gazebo:arch+roof,pergola:arch+line('M3 10H33M7 6V14M18 6V14M29 6V14',gold,3),
 spire:tower+p('M6 17L18 1L30 17Z',jade)+line('M8 17H28')+gem(18,10,3),
 belfry:tower+roof+'<g transform="translate(8 12) scale(.56)">'+gear+line('M18 10V18L25 21',ice,3)+'</g>',
 watch:tower+p('M4 6H10V10H15V6H21V10H26V6H32V15H4Z',gold)+gem(18,21),
 garden:p('M4 24H32V32H4Z',gold)+gem(9,19,5)+gem(26,18,6)+gem(17,12,8),
 basement:arch+line('M2 10H34M12 24L18 30L24 24M18 30V20',gold,3),attic:arch+roof+gem(18,12,3),
 fireplace:arch+line('M3 10H33',gold,4)+'<g transform="translate(8 15) scale(.54)">'+flame+'</g>',
 chimney:p('M10 5H26V32H10Z',iron)+line('M16 10V28M21 10V28')+p('M6 3H30V9H6ZM6 27H30V32H6Z',gold),
 wheel:gear+line('M8 18H28M18 8V28M11 11L25 25M25 11L11 25')+gem(),
 dock:span+line('M4 33L10 30L16 33L22 30L28 33L33 30','#fd7545',2.6),
 autoHall:span+gem(18,11,5),timberHall:span+line('M4 18V8M32 18V8M4 10H32',gold,3),skyHall:span+roof,
 noHall:span+line('M16 10L20 16L15 23L20 29','#ff765a',3),
 remove:p('M4 26L25 5L31 11L10 32Z',steel)+line('M9 8L28 27M9 27L28 8','#ff815c',5)
};

