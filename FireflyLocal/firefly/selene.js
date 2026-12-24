import {heart,spillways,stations,marquets} from './selene-map.js';

const pi=Math.PI,{sin,cos,hypot}=Math;
const ornament=(kind,side=0,u=.5,h=.55,size=1)=>({kind,side,u,h,size});
const rooftop=(kind,size=1)=>({...ornament(kind,0,.5,1,size),previous:[17,.16]});
const portico=()=>ornament('arcade',0,.5,.57,1);
const balcony=()=>ornament('balcony');
const garden=()=>rooftop('garden');
const pavil=()=>ornament('pergola');
const at=(x,z)=>({x,z});
export const spans=[
  [320,266,320,343,'moon',true], // principal crossing
  [187,125,240,125,'moon'],[401,121,464,121,'moon'],
  [178,212,247,212,'silk'],[393,210,476,210,'moon'],
  [99,241,100,300,'root'],[161,243,153,314,'moon'],
  [478,236,485,303,'moon'],[543,245,554,283,'silk'],
  [187,372,250,375,'moon'],[401,375,466,376,'moon'],
  [394,292,396,350,'root']
];

// Every mass of the palace is a normal, editable floor. Components which
// share a level have the same nominal height so portals and bridges align.
export function capitalPlan({entries,house,upper,road,lake,fence,path}){
  let seq=681000;
  const actor=(tool,data)=>entries.push({tool,seed:++seq,...data});
  const spring=(size,...p)=>path('water',size,p,{waterMode:'spring'});
  const avenue=(...p)=>path('road',7.3,p);
  function palms(points,r=4){
    path('road',r,points);
  }
  function arch(r,cx,cz,a,b,n=10,depth=1){
    return Array.from({length:n+1},(_,i)=>[cx+r*cos(a+i*(b-a)/n),cz+depth*r*sin(a+i*(b-a)/n)]);
  }
  // White limestone and green copper unify the skyline. Deep blue belongs
  // to the College and the main cupola; violet and warm amber sit down low.
  const marble='plaster/auto',sky='board/slate',ever='plaster/copper',
    winter='plaster/cedar',forest='timber/copper',dusk='board/plum',mall='timber/auto',aqua='lap/slate',
    pearl='stone/auto',amber='timber/clay/honey';
  function build(tag,x,z,w,d,h,roof,style,yaw=0,parts=[],extra={}){
    const [wall,k,paint='natural']=style.split('/');
    const id=house(x,z,w,d,h,roof,yaw,{
      ...(tag?{royal:tag}:{}),finish:{wall,roof:k,paint},parts:parts.map((p,i)=>({id:i+1,...p})),
      crown:d===0?.035:.34,...extra
    });
    const f=entries.at(-1).houseSite.form;
    if(f.hall==='skyHall')f.windows=f.windows.filter(p=>p.surface!=='wall'||p.side%2===0);
    if(f.royal==='dome'||f.royal==='meridian'||!roof)f.windows=f.windows.filter(p=>p.surface!=='roof');
    return id;
  }
  // The portals are cut from the road strokes, including the approaches
  // to isolated villas. No invisible trigger is required to enter a house.
  function gate(x,z,d,yaw,len=8){
    const p=v=>[x+sin(yaw)*(d+v),z+cos(yaw)*(d+v)];
    const end=p(len);
    road(p(.65),end);
    return end;
  }
  function villa(x,z,w,d,h,roof,style,yaw=0,parts=[],extra={},to=null){
    const id=build('',x,z,w,d,h,roof,style,yaw,parts,extra);
    const v=gate(x,z,d||w,yaw,7);
    if(to)road(v,to);
    return id;
  }

  // Main lagoon. Leave a dry peninsula on both axes of the processional way.
  lake(22,[221,281],[264,289],[302,298],[342,299],[383,287],[412,281]);
  lake(19,[235,303],[258,308],[299,309],[330,312],[353,311],[380,317],[418,313]);
  lake(15,[201,257],[229,258],[246,263],[280,277]);
  lake(14,[353,277],[372,260],[417,251],[442,258],[461,274]);
  lake(15,[394,282],[417,303],[421,318],[435,342],[438,370],[438,398],[434,419],[433,435]);
  lake(14,[214,266],[206,291],[212,324],[219,344],[218,381],[215,408],[215,433],[216,442]);
  lake(12,[201,288],[172,278],[142,270],[112,268],[72,279],[40,293]);
  lake(10,[445,274],[485,269],[508,260],[553,263],[587,251]);
  for(const {x,z,to,width} of spillways){
    lake(9,[x-4,z-43],[x,z-25],[x,z-4]);
    spring(4.8,[x,z-20],[x,z-1],[x+1,z+9],[x,to-5],[x,to+8]);
    lake(width*.76,[x,to],[x+1,to+21],[x-5,to+48],[x-1,256]);
  }
  spring(4,[216,410],[216,428],[216,446]);
  spring(3.5,[435,407],[435,424],[435,440]);
  // Grand causeway from the gate down to the lake, and its counterpart
  // between the two landings of the high palace stairs.
  avenue([320,453],[320,424],[320,389],[320,355],[320,343]);
  avenue([320,266],[320,231],[320,201],[320,175],[320,136],[320,106]);
  avenue([248,374],[274,373],[294,376],[320,378],[351,376],[375,373],[405,375]);
  palms(arch(23,320,378,0,pi*2,24,.85),6);
  palms(arch(11.6,320,378,0,pi*2,20,.87),6.65);
  palms(arch(7.3,320,212,0,pi*2,14,.85),6.6);
  palms(arch(7.1,320,123,0,pi*2,14,.85),6.15);
  palms(arch(4.5,525,144,0,pi*2,12,.93),4.9);
  for(const side of [-1,1]){
    const x=320+side*47;
    road([320,209],[x,209],[x+side*20,211],[320+side*73,211]);
    road([320,138],[320+side*33,137],[320+side*62,130],[320+side*79,123]);
    road([320+side*62,128],[320+side*62,151],[320+side*62,180],[320+side*62,209]);
    road([320+side*36,372],[320+side*38,394],[320+side*30,404],[320,409]);
    road([320+side*42,375],[320+side*62,353],[320+side*75,348]);
    road([320,348],[320+side*30,346],[320+side*52,352],[320+side*62,353]);
    road([320+side*21,116],[320,125],[320-side*14,129]);
  }
  road([397,210],[392,210]);road([240,125],[252,125],[264,130]);road([394,124],[401,121]);
  road([280,242],[297,250],[305,262],[320,264],[335,262],[349,248],[359,241]);
  // Cloister network west. The second path forms a switchback up the grove.
  road([160,126],[187,125]);road([166,130],[158,116],[123,114],[99,116],[82,129]);
  road([96,116],[95,143],[96,164],[110,178],[136,179],[159,183],[166,190],[177,195]);
  road([119,108],[120,128],[100,150]);
  road([96,164],[82,171],[71,177],[59,192]);
  road([112,177],[112,196],[112,226],[112,236],[155,236],[161,243]);
  road([164,127],[164,152],[165,178],[166,199],[168,215],[162,237]);
  road([151,207],[157,213],[178,212]);road([112,233],[99,241],[77,236],[53,221],[54,204]);
  road([135,180],[148,155],[144,142],[163,133]);
  // Observatory grounds. The promenade stays on the high side of the canal.
  road([464,121],[490,125],[493,145],[491,174],[489,207],[476,210],[478,236]);
  road([487,144],[524,145],[560,144],[577,145]);
  road([526,141],[526,169],[526,197],[549,201],[548,232],[543,245]);
  road([478,212],[499,208],[527,198],[565,194],[596,191]);
  road([530,243],[565,239],[585,235]);
  // The low neighbourhoods reach the gate along two lateral crossings.
  road([100,300],[96,325],[114,340],[139,346],[154,341],[153,314]);
  road([98,325],[67,330],[65,353],[103,355],[113,372],[138,377],[168,372],[187,372]);
  road([152,342],[154,374]);road([143,377],[144,399],[168,412]);
  road([462,376],[489,372],[519,362],[541,345],[570,339],[574,312],[553,297],[554,283]);
  road([489,373],[489,343],[485,326],[485,303]);road([485,323],[524,320],[549,320],[574,312]);
  road([570,339],[584,328],[604,315]);
  for(const [i,[x,z,u,v,style,royal]] of spans.entries()){
    actor('bridge',{bridgeSite:{a:at(x,z),b:at(u,v),stone:style==='moon',style,royal:!!royal,parade:i===0}});
  }

  // The royal residence. Four setback storeys, long cloisters and two
  // independent spires. The celestial orrery follows the central roof.
  const hall=build('palace',320,87,26,20,22,0,marble,0,[ornament('basement')]);
  const high=build('palace',320,87,21.6,16.7,20,0,winter,0,[balcony()],{...upper(hall),hall:'skyHall'});
  const lantern=build('palace',320,87,16.2,0,23,0,marble,0,[],upper(high));
  build('meridian',320,87,13.6,0,30,41,sky,0,[],{...upper(lantern),crown:.006});
  for(const d of [-1,1]){
    const x=320+d*46;
    const wing=build('wing',x,93,17,15,22,0,marble,0,[]);
    const bel=build('wing',x,93,13.4,11,19,22,ever,0,[balcony()],{...upper(wing),hall:'skyHall',crown:.52});
    road([x,108],[x,122],[320+d*38,135]);
    const side=build('spire',320+d*28,63,9,0,36,0,marble,0,[ornament('terrace')]);
    build('spire',320+d*28,63,7.2,0,28,28,marble,0,[],upper(side));
    build('minaret',320+d*67,91,9.3,0,40,31,sky);
    build('sentinel',320+d*65,116,8.15,0,18,21,ever);
    road([320+d*65,124],[320+d*65,129]);
    road([320+d*67,101],[320+d*77,104],[320+d*77,122]);
    // Side passage behind the palace wings to the rear minarets.
    road([320+d*77,102],[320+d*78,73],[320+d*58,61],[320+d*38,62]);
    build('sidehall',320+d*24,107,6.9,0,29,22,marble);
    road([320+d*24,115],[320+d*24,125],[320+d*34,137]);
    // The choir terraces overlook the big bridge.
    const a=320+d*38;
    const choir=build('choir',a,188,14,10.5,16,0,pearl,0,[ornament('terrace')]);
    build('dome',a,188,10.3,0,16,17,d<0?ever:sky,0,[],upper(choir));
    road([a,199],[a,210]);
    build('needle',320+d*75,183,7,0,26,21,marble);
    road([320+d*75,190],[320+d*75,201],[320+d*72,208]);
    build('pavilion',320+d*46,221,9,0,13,16,marble);
    road([320+d*46,212],[a,207]);
  }
  // Arboretum and library. The tree is visible between the roofs, never
  // rooted inside a building. Its natural branches follow edited floors.
  const library=build('library',143,96,16,12,17,0,marble,.04,[portico()]);
  build('library',143,96,13,10,15,22,forest,.04,[balcony()],{...upper(library),crown:.57});
  road([143,109],[141,115]);
  villa(111,99,8,0,26,26,ever,.3);
  villa(173,97,8.6,0,30,24,winter,-.18,[ornament('terrace')],{},[166,120]);
  const orchard=villa(77,149,11,11,18,0,forest,.26,[portico()],{},[91,167]);
  build('',77,149,9,0,14,18,ever,.26,[],upper(orchard));
  const nest=villa(134,195,10,8,16,0,mall,pi,[],{},[136,179]);
  build('',134,195,8,7,14,16,forest,pi,[],upper(nest));
  villa(154,156,7,0,20,20,forest,-.49,[],{},[147,156]);
  villa(51,172,8,0,29,24,sky,.4,[],{},[71,179]);
  villa(68,210,12,9,14,15,forest,-.19,[ornament('pergola')],{},[69,231]);
  villa(138,219,10,8,14,13,marble,.02,[],{},[140,235]);
  villa(93,224,9,0,16,17,marble,.3,[ornament('dock',0,.46)],{},[99,239]);
  // The eastern hemisphere is identified by the brass armillary over the dome.
  const book=build('school',525,114,20,16,20,0,winter,0,[portico()]);
  build('dome',525,114,14,0,18,21,dusk,0,[],upper(book));
  road([525,130],[525,145]);
  for(const d of [-1,1]){
    const x=525+d*31;
    const drum=build('school',x,116,9,0,20,0,sky);
    build('spire',x,116,7.7,0,d>0?34:24,25,d>0?sky:marble,0,[],upper(drum));
    road([x,125],[x,145]);
  }
  villa(567,162,10,0,27,24,sky,.42,[balcony()],{},[578,191]);
  villa(505,179,10,9,16,18,marble,0,[],{},[506,203]);
  villa(551,178,11,10,16,17,aqua,.06,[pavil()],{},[550,198]);
  villa(593,174,8,0,23,17,sky);
  villa(510,228,11,8.6,15,14,marble,pi-.23,[ornament('wheel',3)],{},[508,207]);
  villa(578,220,12,9.5,13,17,winter,.2,[pavil()],{},[581,238]);
  actor('airport',{airSite:{x:574,z:301}});
  villa(598,289,9,10,18,17,aqua,.16,[balcony()],{},[604,315]);
  villa(532,295,10,9,15,13,mall,-.1,[ornament('dock',2)],{},[523,320]);
  villa(523,335,9.4,0,25,18,marble,-1.18,[],{},[491,346]);
  // Ceremonial south gate, arcaded markets, gardens and water side villas.
  for(const d of [-1,1]){
    const x=320+24*d;
    const gatehouse=build(d<0?'westGate':'eastGate',x,419,11,0,19,0,pearl);
    build('gateSpire',x,419,9,0,14,21,marble,0,[],upper(gatehouse));
    road([x,408],[x,401],[320+d*13,403]);
    const y=320+d*44;
    villa(y,399,12,8,14,14,d<0?forest:mall,pi,[ornament('awning')],{crown:.64},[y,376]);
    villa(320+d*65,404,7.8,0,16,14,marble,pi-.14*d,[],{},[320+d*62,377]);
    villa(320+d*53,340,11,8.4,14,14,d<0?marble:forest,-.17*d,[pavil()],{crown:.48},[320+d*48,364]);
    villa(320+d*25,355,8,0,13,12,winter,.18*d);
  }
  villa(133,311,11,9,12,13,mall,.16,[ornament('dock',2)],{},[145,343]);
  villa(77,308,9,0,17,18,marble,.14,[],{},[82,330]);
  villa(115,327,9,8,13,12,amber,0,[ornament('awning')]);
  villa(79,367,12,9,15,18,forest,pi-.1,[balcony()],{},[90,353]);
  villa(129,362,11,9,15,14,ever,.1,[pavil()],{},[134,377]);
  const inn=villa(160,389,12,10,14,0,mall,pi-.08,[ornament('terrace')]);
  build('',160,389,10,8,11.5,14,forest,pi-.08,[],{...upper(inn),crown:.66});
  villa(181,338,8,0,21,19,marble,-.34,[],{},[166,370]);
  villa(103,390,8,0,19,22,dusk,pi-.35,[],{},[114,371]);
  villa(465,335,9,8,14,13,marble,pi,[ornament('dock',0)],{},[484,322]);
  villa(500,308,8.6,0,15,18,sky,-.25,[],{},[483,325]);
  villa(509,364,12,12,16,19,marble,pi+.26,[pavil()],{},[500,343]);
  const houseboat=villa(476,393,12,10,14,0,winter,pi,[],{},[477,372]);
  build('',476,393,9.8,0,14,18,sky,pi,[],upper(houseboat));
  villa(541,374,8,0,20,20,dusk,pi+.08,[],{},[540,344]);

  fence('stone',[280,138],[292,141],[305,143]);fence('stone',[335,143],[348,141],[361,138]);
  fence('stone',[90,115],[107,118],[132,118],[161,120]);
  fence('stone',[470,150],[505,153],[526,154],[575,151]);
  fence('wood',[101,351],[117,349],[133,347],[143,346]);
  fence('wood',[452,359],[475,353],[493,354]);
  fence('wood',[237,391],[254,393],[267,386]);
  for(const p of [[146,129],[75,183],[494,149],[278,367],[369,381],[298,216],[342,216],[539,316],[146,381],[497,378]])path('campfire',3,[p]);
  plant(entries,path);
  const people=[
    [346,124],[306,220],[331,211],[288,136],[264,115],[367,211],[373,124],[194,213],
    [128,181],[146,155],[101,150],[117,113],[112,222],[82,176],
    [524,146],[544,201],[490,177],[560,313],[581,318],[527,319],[488,322],[486,373],
    [260,374],[279,374],[308,385],[333,389],[372,372],[391,375],[331,429],[153,372],[98,324],[138,348]
  ];
  for(const [i,[x,z]] of people.entries()){
    const job=['pray','harp','meditate','watch'][i%4];
    actor('villager',{resident:{id:seq+1,x,z,job}});
  }
  return entries;
}

// Reject a clump before emitting its brush stroke if it would crowd either
// a door or a thoroughfare. Hand placement remains unrestricted.
function plant(entries,path){
  const lots=[],lanes=[];
  for(const item of entries){
    const site=item.houseSite;
    if(site&&!site.form.support)lots.push([site.x,site.z,Math.max(site.form.w,site.form.d)+1]);
    if(item.tool==='road'||item.tool==='water')for(let j=1;j<item.sites.length;j++){
      const [x,z]=item.sites[j-1],[u,v]=item.sites[j],dx=u-x,dz=v-z;
      lanes.push([x,z,dx,dz,dx*dx+dz*dz||1,item.pick.size[item.tool]]);
    }
  }
  // Reserve the bridge centre lines and the lower garden's side door approach.
  for(const [x,z,u,v,style,wide] of spans)lanes.push([x,z,u-x,v-z,(u-x)**2+(v-z)**2,wide?11:5.15]);
  lanes.push([53,359,15,1,226,3.3]);
  for(const [x,z] of marquets)lots.push([x,z,5]);
  for(const [x,z] of [...homesForRoute(),[574,301],[320,378]])lots.push([x,z,8]);
  function homesForRoute(){return stations.map(p=>[p.x,p.z]);}
  function unobstructed(x,z,r){
    if(lots.some(([a,b,w])=>(x-a)**2+(z-b)**2<(w+r)**2))return false;
    for(const [a,b,u,v,n,w] of lanes){
      const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/n));
      if((x-a-u*t)**2+(z-b-v*t)**2<(r+w)**2)return false;
    }
    return true;
  }
  for(const [x,z] of [heart,[459,82],[137,409],[606,224]])path('tree',30,[[x,z]],{kind:'ancient',fullness:94,leaf:'violet'});
  const pt=(x,z,h,kind,leaf)=>path('tree',h,[[x,z]],{kind,leaf,fullness:73});
  const wood=(x,z,w,d,count,size,bloom=false)=>{
    let done=0;
    for(let j=0;j<count*2.1&&done<count;j++){
      const t=2.4*j+z*.02,r=Math.sqrt((j+.6)/(count*2.15));
      const a=Math.round(x+w*cos(t)*r),b=Math.round(z+d*sin(t)*r);
      if(!unobstructed(a,b,3.75))continue;
      const kind=bloom?'blossom':j%4?'fir':'pine';
      pt(a,b,Math.max(13,Math.round(size+3.4*sin(t*3.17))),kind,bloom?['violet',null,'fresh',null,'violet'][j%5]:j%5===1?'blue':null);
      lots.push([a,b,4.5]);done++;
    }
  };
  wood(94,121,43,34,8,21);wood(162,71,40,23,9,25);
  wood(235,58,33,36,7,26);wood(408,65,37,30,6,25);
  wood(451,61,39,27,7,18,true);wood(538,89,48,27,9,20);
  wood(592,135,33,47,8,23);wood(610,232,31,40,7,18);
  wood(35,225,19,45,8,21);wood(65,232,28,29,6,14,true);
  wood(76,381,27,29,6,17);wood(124,414,29,26,6,14,true);
  wood(177,318,30,24,4,14,true);wood(378,430,33,28,3,13,true);
  wood(514,399,33,26,4,15);wood(556,357,38,27,5,14,true);
  wood(179,164,13,25,3,13,true);wood(469,179,18,31,4,14,true);
  wood(225,233,29,12,2,13,true);wood(412,239,29,12,3,13,true);
  wood(140,271,68,41,6,14,true);
  for(const [a,b] of [[211,168],[429,167],[326,50],[79,184],[55,225],[600,208],[282,230],[366,235],[125,290],[465,303],[268,429],[113,352]]){
    for(let j=0;j<4;j++){
      const x=a+6*sin(j*2.4),z=b+7*cos(j*2.4);
      if(unobstructed(x,z,2.5))path('stone',3.3+j*.48,[[x,z]]);
    }
  }
  const beds=[[86,190],[119,143],[107,173],[143,186],[119,224],[132,245],[165,231],
    [206,355],[155,325],[88,344],[131,386],[457,314],[494,347],[558,323],[593,315],[552,206],[495,214],[519,158]];
  for(const r of [21,35,54])for(let i=0;i<16;i++){
    const t=i*pi/8;
    beds.push([320+cos(t)*r*1.14,378+sin(t)*r*.83]);
  }
  for(const d of [-1,1])for(const z of [124,146,155,167,180,193,215,227,236,242])beds.push([320+d*(z>220?18:19),z]);
  for(let i=0;i<34;i++)beds.push([320+174*cos(i*.355),286+sin(i*.355)*(i%3?46:53)]);
  // The beds between the two small avenues form the bell garden. These
  // are normal flowers, so snow, regrowth and erasing use the game rules.
  for(let row=0;row<5;row++){
    const line=[];
    for(let i=0;i<12;i++){
      const x=72.5+i*2.77,z=335.5+2.55*row+.86*sin(i*.56+row*.28)+.07*(x-75);
      if((x>100&&z<339)||(x<79&&z>344.2))continue;
      line.push([x,z]);
    }
    path('flowers',3.15,line,{bloom:['violet','white','pink','violet','yellow'][row],grown:100});
  }
  for(const [x,z,tone] of [[57,339,'pink'],[59,349,'violet'],[145,334,'white'],[160,352,'violet'],[167,355,'pink'],[169,361,'white']]){
    path('flowers',4.71,[[x-1,z-2],[x+1,z],[x+1,z+3]],{bloom:tone,grown:100});
  }
  // Flower drifts follow the orchard footpaths. Offset the bands so that
  // blossom clusters read together at city scale and leave the lanes open.
  for(const [cx,cz,w,d,phase] of [[119,362,45,23,0],[154,389,34,22,2],[499,356,36,27,1],[534,340,25,17,3]]){
    for(let j=0;j<48;j++){
      const a=j*pi/24,x=cx+w*cos(a),z=cz+d*sin(a)+2.7*cos(4*a);
      if(!unobstructed(x,z,1.9))continue;
      const bloom=['violet','pink','white','pink'][(phase+Math.floor(j/7))%4];
      path('flowers',3.7,[[x+2*sin(a),z-1.7*cos(a)],[x,z],[x-2*sin(a),z+1.7*cos(a)]],{bloom,grown:98});
    }
  }
  let k=0;
  for(const [a,b] of beds){
    const x=Math.round(a),z=Math.round(b);
    if(unobstructed(x,z,2.8))path('bush',4+(k%2)*.7,[[x,z]],{blossom:k%3?'white':'pink'});
    const bloom=['pink','white','violet','white'][k++%4];
    path('flowers',3.5,[[x-2,z+1],[x+1,z-1],[x+3,z]],{bloom,grown:94});
  }
}
