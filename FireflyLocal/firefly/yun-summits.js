// The streets are surveyed in world coordinates. The actual halls all use
// ordinary build records, so their roofs, rooms and decorations stay editable.
export function cliffTown({entries,add,road,axis,lane,passages,plantYun,hall,tier,pagoda,pair,path,fence}){
  const {PI:pi}=Math,white='plaster/slate',red='timber/copper',pearl='plaster/copper',
    gold='timber/clay/honey',tea='board/cedar',jade='lap/copper/sage',dark='timber/slate',
    peach='plaster/plum/rose',stone='stone/auto';
  // The upper hall faces the first flight. The lower court and outer gate
  // slip east to follow the second shelf instead of continuing the axis.
  axis([271,106],[271,129],[271,178],[281,189],[293,199],[293,258]);
  road([164,170],[189,158],[208,125],[233,116],[271,115],[305,117],[358,119],[397,139]);
  lane([209,126],[171,127],[186,93],[202,64],[240,48],[286,55],[317,62],[358,59],[376,87],[360,120]);
  lane([164,170],[189,189],[224,191],[262,187],[281,189],[333,191],[381,185],[418,176]);
  lane([184,228],[196,210],[207,189]);
  lane([248,192],[242,219],[255,239],[293,243],[318,234],[350,223],[385,216]);
  const palace=hall(271,85,23.2,15.6,19.7,0,gold,0,[271,108],'palace');
  const crown=tier(palace,19.3,12,16,0,gold,'palace');
  tier(crown,16,10.4,14.7,20.8,gold,'palace');
  const west=hall(222,88,14.1,11.3,16.2,0,red,0,[219,119],'hall');
  tier(west,11.3,9.4,12.5,13,pearl);
  hall(201,107,8.4,7.1,13,10,stone,.26,[207,127],'gate');
  hall(267,37,12.5,8.4,13.8,14.3,dark,-.18,[262,53],'archive');
  pagoda(333,77,11.5,5,jade,-.21,[317,117]);
  hall(359,95,10.4,8.4,12.8,13,pearl,.09,[359,118],'shrine');
  hall(377,117,8.4,7.4,12,11,tea,.16,[388,135],'tea');
  hall(182,99,9,0,13,13,jade,.25,[182,132],'pavilion');
  // A small hillside village on the middle ledge. The two buildings share
  // their long side and will gain a real connecting gallery.
  pair(222,176,10.1,8,13.8,red,-.015,221,194);
  hall(262,207,10,7.5,13.4,12,white,pi+.07,[261,188],'house');
  const library=hall(342,172,14,9.2,15,0,white,-.09,[337,192],'archive');
  tier(library,11,7.6,11.7,13.8,red);
  hall(388,166,10,8,14,12,pearl,.11,[391,185],'pavilion');
  hall(313,209,8.6,7.2,13.9,11,pearl,pi,[313,190],'house');
  pagoda(268,254,8.9,3,dark,pi,[267,239]);
  hall(322,248,10.3,7.8,13,12,red,pi+.18,[318,233],'gate');
  fence('stone',[221,132],[239,130],[253,127]);
  fence('stone',[300,127],[318,131],[343,128]);
  // Lone summit. The low wooden walk winds around two stone needles below.
  lane([103,145],[93,135],[73,132],[55,126],[41,140],[53,155]);
  road([73,104],[73,132],[73,190]);
  pagoda(64,88,11,5,white,.18,[72,118]);
  hall(44,113,9,8.4,13,12,red,.075,[55,127],'shrine');
  hall(97,111,10.4,7.8,12.8,12.2,dark,-.39,[87,135],'hall');
  // A long, low book court with lanterns along the ridge and a separate
  // viewing tower at the end of the eastern terrace.
  road([491,126],[517,115],[564,115],[595,129],[628,138]);
  lane([519,158],[513,135],[517,115],[515,87],[536,67],[565,64],[623,60],[643,86],[630,111],[628,138]);
  lane([564,115],[564,153],[551,159],[519,158]);
  lane([627,107],[613,113],[602,129]);
  const books=hall(560,88,18,12,16,0,white,.01,[564,114],'archive');
  tier(books,15.7,10.1,13.4,18.4,jade,'archive');
  hall(499,78,11.6,8.9,13.7,12.5,pearl,.4,[516,107],'tea');
  hall(538,58,8.6,7.1,12.3,11.4,dark,.16,[531,78],'pavilion');
  hall(609,81,12.1,9.6,14.1,13.2,red,.37,[619,111],'hall');
  pagoda(657,101,9.8,4,dark,-.32,[630,114]);
  hall(537,139,8.8,7.8,12,12,white,pi,[533,116],'house');
  hall(598,146,8.3,7.2,12.5,10.5,stone,pi-.05,[607,130],'pavilion');
  // Low slopes of the blossom valley. The front row bends past the stream.
  road([58,308],[63,324],[81,321],[111,330],[136,339],[137,357],[138,375],[157,393],[171,403]);
  lane([145,318],[136,339],[165,349],[175,372],[157,393]);
  lane([81,321],[53,338],[34,366],[53,386],[83,382],[111,368],[137,357]);
  lane([34,366],[25,363]);
  pair(92,311,9.2,7.1,12.9,peach,-.08,92,331);
  hall(39,318,11.1,8,12.5,11.9,red,.34,[51,339],'tea');
  hall(7,366,8.6,0,15.2,12.5,jade,1.54,[32,365],'pavilion');
  hall(43,405,10,8,12.7,11,tea,pi-.26,[55,384],'house');
  hall(73,398,9.5,7.2,13.1,11.4,peach,pi+.12,[73,382],'house');
  hall(161,331,9,8,13.2,12,pearl,-.16,[165,349],'shrine');
  const florist=hall(135,406,12,8.4,13,0,peach,pi-.35,[150,385],'house');
  tier(florist,9.4,7.1,11.5,12.5,peach);
  // The pond banks meet in a sinuous garden, not a second ceremonial axis.
  road([353,324],[387,311],[421,305],[450,310],[479,292]);
  road([450,310],[455,328],[449,348],[429,363],[413,375],[413,413]);
  road([379,401],[372,382],[379,361],[397,357],[429,363]);
  lane([353,324],[334,341],[342,361],[350,379],[379,361]);
  lane([479,292],[492,310],[518,325],[544,325]);
  lane([455,328],[479,319],[518,325],[521,353],[523,387]);
  lane([523,387],[488,377],[472,369],[449,348]);
  hall(404,288,13.7,9.2,14.6,12.6,peach,-.12,[396,309],'pavilion');
  hall(446,286,11.2,8.5,13.6,12.3,gold,.07,[449,310],'hall');
  hall(328,366,9.4,0,14,12.5,red,pi*.72,[344,354],'pavilion');
  hall(360,347,8.4,7.2,12,10.2,white,.06,[359,361],'tea');
  hall(380,336,8.8,7.2,12.5,12,red,-.11,[379,360],'shrine');
  hall(483,302,9,7.8,13.2,10.7,white,.32,[497,316],'pavilion');
  hall(540,357,8.9,7.4,14,11.5,tea,-1.51,[521,354],'tea');
  hall(495,397,11.2,8.2,13.1,12.6,jade,pi+.32,[488,377],'house');
  // Eastern bamboo terraces.
  road([663,202],[668,216],[678,223],[678,242],[678,287]);
  lane([646,257],[657,244],[678,237],[692,215],[711,211],[725,219]);
  const study=hall(684,197,12,8.4,13.3,0,jade,.22,[692,215],'archive');
  tier(study,9.1,7.1,12.4,13.8,tea);
  hall(650,221,10.4,8.1,13.4,12.2,white,.28,[659,244],'tea');
  hall(710,199,9.3,7.9,14,12,red,-.14,[712,211],'hall');
  hall(701,270,8.2,7,11.8,11,jade,-1.56,[678,270],'tea');
  // Airship bazaar with views toward the falls on three sides.
  road([228,473],[230,493],[236,516],[260,514],[280,490],[309,463]);
  lane([260,514],[279,538],[316,546],[335,527],[351,520]);
  lane([236,516],[203,511],[189,500]);lane([280,490],[305,491],[342,506],[351,520]);
  add('airport',{airSite:{x:204,z:522}});
  hall(247,491,11.5,8,12.1,12,tea,-.18,[242,513],'tea');
  hall(280,468,10.5,7.5,13.5,10.8,white,.13,[285,487],'house');
  const inn=hall(324,478,12.5,9.2,14.6,0,red,-.32,[315,496],'hall');
  tier(inn,10.5,7.8,12.1,14,tea);
  hall(341,545,10.1,7.8,14.1,12.3,jade,pi+.36,[335,527],'tea');
  hall(229,552,11,8,14,12.7,red,pi-.21,[235,530],'house');
  // The lowest foothill. One ink pagoda overlooks a village of small inns.
  axis([548,588],[548,552],[548,526],[548,503],[525,486]);
  road([466,541],[488,522],[517,516],[548,519],[579,516],[605,528],[628,503]);
  lane([488,522],[479,543],[501,570],[528,581],[548,588],[574,575],[600,570],[608,543],[605,528]);
  pair(513,502,9.5,7.6,13.4,pearl,.07,513,519);
  pagoda(612,551,10.5,4,dark,pi,[607,528]);
  hall(574,498,11,8.4,13.7,13.2,gold,.19,[580,516],'hall');
  hall(490,550,9,7.3,12.6,11,red,pi,[486,530],'house');
  hall(517,540,9.7,7.3,13.1,11.1,tea,pi-.36,[525,519],'tea');
  hall(566,593,9.2,7.4,12.8,12,peach,pi,[566,581],'pavilion');
  hall(600,578,10.3,8.3,14.2,11.8,jade,pi-.42,[608,560],'house');
  // A tiny isolated alchemist's tower, reached only by the two sky bridges.
  road([706,386],[698,404],[697,430],[698,453]);
  lane([697,430],[678,428],[673,412]);
  pagoda(719,402,8.8,3,gold,-1.32,[698,409]);
  hall(686,396,8.6,7.3,14,11.3,red,-.16,[679,421],'shrine');
  hall(679,442,9.4,7.8,13.7,12.3,pearl,pi,[677,427],'house');

  const parts=[[490,550,'belfry'],[574,498,'watch'],[540,357,'garden'],[182,99,'spire'],
    [247,491,'clock',1],[280,468,'mill',1],[679,442,'chimney',3],
    [39,318,'gazebo'],[43,405,'pergola'],[710,199,'terrace'],[7,366,'awning',1],[650,221,'balcony',1]];
  for(const [x,z,kind,side=0] of parts){
    const {form}=entries.find(e=>e.houseSite?.x===x&&e.houseSite.z===z).houseSite;
    const item={kind,side,size:1,id:1,u:.5,h:kind==='mill'?.71:.6};
    if(['belfry','watch','garden','spire'].includes(kind)){
      item.previous=[form.roof,form.crown];form.roof=0;
    }
    form.parts=[item];
  }
  for(const [x,z,u,v,style,royal] of passages)
    add('bridge',{bridgeSite:{a:{x,z},b:{x:u,z:v},stone:style!=='rope',style,royal:!!royal}});
  for(const [x,z] of [[286,109],[189,119],[83,137],[582,125],[124,377],[511,369],[664,236],[268,539],[594,521]])
    path('campfire',3.7,[[x,z]]);
  plantYun(entries,path);
  let resident=887000;
  for(const [x,z] of [[279,116],[265,113],[271,153],[260,185],[193,188],[336,190],[295,229],
    [71,129],[101,143],[73,165],[560,113],[564,142],[604,129],[523,115],
    [137,348],[34,367],[88,320],[156,393],[78,382],[420,305],[447,347],[371,364],[414,392],[528,325],
    [663,241],[678,263],[696,213],[236,516],[310,491],[232,477],[319,545],
    [548,581],[531,518],[605,526],[500,568],[575,575],[549,533],[487,523],[698,408],[683,430],[697,443]])
    add('villager',{resident:{id:resident++,x,z,job:'adept'}});
  return entries;
}

