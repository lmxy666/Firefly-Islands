import {nightBoundary,nightQuarters,viaducts,eclipses,toss,flights} from './night-map.js';
const {PI:pi,sin,cos,hypot,abs,round,max,min}=Math;
const marble='plaster/slate',granite='stone/slate',obsidian='stone/auto',burgundy='lap/plum/rose',
   widow='plaster/plum',ember='brick/clay',bronze='stone/copper',ochre='board/cedar',plum='timber/plum';
const crypt='basement',bell='belfry',loft='attic';
export const memorials=[[77,263,.18,3],[43,283,-.22,2],[167,222,.15,2],[295,173,.1,3],[477,122,-.23,2],[658,287,-.17,2],[455,447,.25,3]];
export const fountain=[342,418];
export const lanternPosts=[[386,137,13],[382,202,11],[373,252,11],[118,235,10],[118,303,10],[627,243,9],[627,308,10],[374,353,11],[371,522,11],[371,493,13]];
export const vortices=[[330,178],[83,313],[416,181],[436,490],[698,202],[271,489]];
export function nocturnePlan({entries,house,upper,road,lake,fence,path}){
  const way=(...pts)=>path('road',3.83,pts);
  const avenue=(...pts)=>path('road',6.41,pts);
  let seed=916000;
  const add=(tool,data)=>entries.push({tool,seed:++seed,...data});
  const stock=new Map();
  function build(tag,x,z,w,d,h,r,style=granite,yaw=0,to=null,parts=[],support=null){
    const [wall,roof,paint='natural']=style.split('/');
    const round=d===0;
    const base=house(x,z,w,d,h,r,yaw,{
      noctis:tag,finish:{wall,roof,paint},crown:round?.027:tag==='abbey'||tag==='chapel'?.81:.47,
      parts:parts.map((kind,i)=>({id:i+1,kind,side:0,u:.5,h:.56,size:1,...(kind===bell?{previous:[19,.26]}:{})})),
      ...(support?upper(support):{})
    });
    const f=entries.at(-1).houseSite.form;
    f.windows=f.windows.filter(q=>q.surface==='wall'&&(round||q.side%2===0||
      ['villa','house','tavern'].includes(tag)&&q.u>.43));
    if(!support){
      const at=v=>[x+sin(yaw)*((d||w)+v),z+cos(yaw)*((d||w)+v)];
      const pts=[at(.63),at(6.51)];
      if(to&&hypot(to[0]-pts[1][0],to[1]-pts[1][1])>1)pts.push(to);
      way(...pts);
    }
    stock.set(base,{tag,x,z,yaw,style});
    return base;
  }
  function crown(parent,w,d,h,r,skin,tag='tower',parts=[]){
    const {x,z,yaw,style}=stock.get(parent);
    return build(tag,x,z,w,d,h,r,skin||style,yaw,null,parts,parent);
  }
  function turret(x,z,w,n,skin,angle,to){
    let id=build('tower',x,z,w,0,18,0,skin,angle,to);
    for(let i=1;i<n;i++)id=crown(id,w-.64*i,0,i===n-1?15:13.5,i===n-1?w*2.38:0,skin);
    return id;
  }
  // A steep ridge of ward towers. The central rose window is high enough
  // to be seen above the two gatehouses from the port far below.
  avenue([387,115],[387,144],[387,195],[376,211],[376,249],[377,256]);
  road([270,155],[306,132],[351,133],[387,131],[439,132],[471,139],[499,149]);
  road([319,247],[342,214],[372,203],[411,203],[446,180]);
  way([307,132],[279,104],[316,87],[342,72],[382,55],[434,63],[469,89],[470,139]);
  way([342,72],[368,85],[407,87],[434,63]);
  way([342,214],[316,216],[291,202],[266,193]);
  way([411,203],[423,225],[420,237]);
  const court=build('keep',387,96,23,17.2,23,0,granite,0,[387,129],[crypt]);
  const inner=crown(court,19.7,14.9,19.1,0,marble,'keep');
  const high=crown(inner,16.7,12.6,17.4,0,granite,'keep');
  crown(high,11.6,0,19.3,36.2,burgundy,'spire');
  for(const [x,skin,n] of [[335,granite,3],[440,bronze,2]]){
    const id=build('wing',x,96,13,12,23,0,skin,0,[x,132]);
    const tip=crown(id,11.4,10,19.1,n===2?24:0,skin,'chapel');
    if(n===3)crown(tip,9.1,0,14,22,burgundy);
  }
  turret(325,56,10.3,3,widow,.19,[343,74]);
  turret(411,42,11.1,4,granite,-.16,[408,61]);
  build('chapel',366,49,12.1,10.2,18.3,23,marble,.06,[383,56]);
  build('gate',296,113,10.6,8.4,16,17.2,obsidian,.18,[305,133]);
  build('gate',473,103,10.1,8.5,17,17.8,burgundy,-.16,[469,126]);
  turret(266,182,9.2,2,granite,1.38,[288,189]);
  const highGuard=build('watch',479,178,10.2,9.3,15,0,granite,pi+.85,[466,154]);
  crown(highGuard,8.8,0,13,19.3,bronze);
  build('gate',353,194,9.7,7.4,15.4,18,widow,.19,[362,208]);
  build('gate',411,187,10.2,7.5,17,17,granite,-.17,[407,203]);
  build('villa',300,220,10.4,7.9,12.5,13.7,ember,pi-.32,[314,204]);
  build('villa',431,222,9.4,7.8,13.5,14.3,bronze,-1.8,[412,220]);

  // The west bank: cloister, slim bell towers, cemetery and a stair down
  // to the catacombs inside the nave. Leave the graveyard in silhouette.
  road([176,186],[148,225],[118,235],[118,294],[118,308],[126,318],[146,313]);
  way([118,235],[82,230],[64,221],[84,188],[118,166],[147,173],[176,186]);
  way([118,235],[146,253],[162,270],[146,290],[146,313]);
  way([118,308],[84,321],[56,304],[63,275],[71,241],[82,230]);
  way([118,308],[117,335],[91,347],[84,321]);
  const nave=build('abbey',118,204,17.2,17.1,27.5,28,marble,0,[118,235],[crypt]);
  const east=build('belfry',157,205,9.7,9.4,26.5,0,granite,0,[148,225]);
  crown(east,8.6,8.2,16.6,23.7,granite,'chapel');
  const west=build('belfry',79,203,9.1,10,26.5,0,granite,0,[81,230]);
  crown(west,8.1,8,15.2,0,marble,'tower',[bell]);
  build('chapel',100,161,11,8,14.4,14.6,widow,.41,[117,172]);
  turret(148,159,9.4,3,bronze,-.34,[148,179]);
  build('mausoleum',53,232,9.1,7.2,12.8,14.3,obsidian,1.89,[68,229],[crypt]);
  build('mausoleum',54,258,8.4,7.3,12,14.1,burgundy,1.5,[72,256]);
  build('house',66,326,9.5,7.6,14.2,13.4,plum,pi-.56,[78,311]);
  build('villa',103,336,10.2,8.6,13.1,17.3,widow,pi+.14,[98,317]);
  build('tavern',151,296,9.8,7.6,14,14.8,ember,0,[146,313]);
  fence('stone',[90,246],[90,270],[83,286]);
  fence('stone',[68,295],[85,296],[102,297]);

  // The great library, an east reading room and the binding workshops.
  road([571,180],[600,225],[627,236],[627,249],[627,301],[628,324]);
  road([627,236],[665,226],[688,234],[681,272],[655,306],[628,324],[607,333],[606,311]);
  way([571,180],[601,165],[627,162],[656,166],[681,185],[688,234]);
  way([606,311],[598,281],[579,261],[572,232],[585,211]);
  const archive=build('library',627,199,18.3,14.2,19.6,0,bronze,0,[627,236],[crypt]);
  const stacks=crown(archive,16,12.2,16,0,obsidian,'library');
  crown(stacks,13.2,10.1,16.1,20.3,widow,'library',[loft]);
  for(const [x,skin] of [[587,obsidian],[668,marble]]){
    const annex=build('scriptorium',x,199,10.8,10.6,19.6,0,skin,0,[x,222]);
    crown(annex,9.4,8.7,16.3,19.7,skin,'library');
  }
  turret(633,151,12.1,4,burgundy,-.11,[629,168]);
  build('villa',603,153,8.6,7.1,12.8,13.6,ember,.3,[612,166]);
  build('house',662,158,8.7,7.2,13.1,15.2,plum,-.35,[660,168]);
  build('chapel',705,226,10.7,9,16.3,18.4,marble,-1.3,[684,234]);
  build('house',654,246,8.8,7.2,13.1,13.4,bronze,pi+.1,[655,229]);
  build('house',568,263,9,7.1,12.7,14,ember,1.79,[591,263]);
  build('villa',607,257,8.5,7.2,13,13,granite,pi+.3,[597,226]);
  build('villa',664,315,9.5,8.2,13.7,16,plum,pi+.57,[673,289]);
  build('watch',625,345,8.2,0,14.7,18.2,obsidian,pi-.29,[630,323]);

  // The lower port curls around a luminous moat. The first-person arrival
  // always faces up the street, with the keep framed between the gate spires.
  avenue([371,534],[371,497],[365,459],[373,430],[375,398],[375,366],[376,342]);
  road([234,382],[245,389],[256,393],[293,379],[325,370],[374,353],[409,353],[443,371]);
  road([200,451],[228,437],[249,447],[286,460],[310,447],[339,433],[373,430],[412,431],[449,447],[483,437],[513,426]);
  way([200,451],[223,480],[275,490],[319,481],[365,459],[416,469],[465,478],[507,464],[513,426]);
  way([319,481],[323,509],[371,518],[415,506],[416,469]);
  way([305,407],[320,416],[339,433]);
  way([421,397],[412,431]);
  way([293,379],[280,398],[264,419],[249,447]);
  way([483,437],[490,459],[507,464]);
  lake(9,[268,394],[280,401],[293,410],[319,422],[337,443],[347,461],[357,491],[354,518],[331,540],[321,556]);
  lake(6.3,[280,401],[258,404],[239,397],[220,396],[190,404]);
  lake(9.3,[450,375],[432,387],[418,405],[400,416],[393,442],[403,465],[418,477],[430,500],[446,515]);
  const gatehouses=[[330,499,granite],[395,514,burgundy]];
  for(const [x,z,skin] of gatehouses)turret(x,z,9.7,2,skin,x===330?.11:pi+.61,x===330?[334,519]:[391,491]);
  const inn=build('tavern',313,362,12,8,14.1,0,plum,.03,[313,373]);
  crown(inn,10.6,7.2,12,15.2,ember,'villa');
  build('villa',347,349,10.4,7.4,13.3,13.9,widow,.24,[351,368]);
  build('house',409,342,10.3,8.1,13.1,14.8,granite,-.13,[407,357]);
  build('villa',441,349,9.2,7.8,14,14.4,plum,.09,[443,371]);
  build('villa',262,374,8.9,7.1,13.2,12.7,ochre,-.29,[251,389]);
  build('house',217,423,8.9,7.1,13.2,11.4,plum,.1,[228,439]);
  build('house',249,425,9.8,8,14.2,14.3,ember,-.15,[247,445]);
  build('house',283,439,10.1,7.8,12.8,15.1,bronze,.06,[286,460]);
  build('house',258,468,10.4,7.8,13,15,plum,pi-.09,[259,448]);
  build('villa',298,482,9.4,7.9,14.5,16,granite,pi-.17,[305,458]);
  build('villa',303,522,11.8,9.2,14.8,17,marble,pi-.37,[318,493]);
  build('house',275,518,9.1,7.3,13.1,13.1,burgundy,pi+.19,[268,490]);
  build('watch',345,389,8.8,0,17,18.6,bronze,.38,[355,413]);
  build('villa',454,416,10.1,8,13.4,16,granite,-.26,[445,440]);
  build('house',451,462,9.1,7.1,12.7,15.8,ember,pi+.17,[449,445]);
  build('tavern',479,419,9.4,7.6,14,16.5,ochre,.34,[484,437]);
  build('villa',505,479,11.3,8.5,14,16.7,plum,pi+.07,[505,461]);
  build('house',475,503,10.3,8.1,14.1,14.3,granite,pi+.28,[466,480]);
  build('watch',536,444,9.7,0,18.8,22.4,obsidian,-1.86,[513,430]);
  fence('stone',[241,498],[262,500],[288,493]);
  fence('wood',[385,438],[384,453]);
  fence('stone',[454,490],[477,490]);
  add('airport',{airSite:{x:202,z:474}});
  for(const [x,z,u,v] of [...viaducts,[241,385,241,413],[262,416,289,385],[297,390,280,425],[306,443,327,406],[317,455,359,446],[337,519,371,518],[398,391,439,414],[374,429,415,431],[379,469,419,457],[410,505,451,479]]){
    add('bridge',{bridgeSite:{a:{x,z},b:{x:u,z:v},stone:true,style:'gothic',royal:z===256}});
  }
  for(const [x,z] of [[397,131],[355,118],[329,204],[89,234],[138,310],[652,219],[597,289],[316,434],[431,434],[234,457]])
    path('campfire',3.5,[[x,z]]);
  nightPlants(entries,path);
  for(const [i,[x,z]] of [[387,139],[376,243],[330,129],[430,128],[390,202],[343,217],[316,204],[456,74],
    [118,235],[146,252],[128,315],[71,240],[66,288],[98,315],[116,302],[161,198],
    [627,231],[608,307],[694,234],[686,184],[599,166],[629,265],[656,306],[575,230],
    [372,523],[354,433],[374,389],[225,439],[262,451],[235,480],[322,474],[291,371],[329,367],
    [400,354],[499,437],[487,462],[444,443],[404,428],[469,480],[374,342]].entries()){
    add('villager',{resident:{id:963000+i,x,z,job:['warden','scribe','acolyte','count'][i%4]}});
  }
  return entries;
}

// Keep sight lines on the four staircases, bridges, rose windows and portals.
function nightPlants(entries,path){
  const edge=nightBoundary(),bounds=[],zones=[];
  for(const e of entries){
    if(e.houseSite&&!e.houseSite.form.support){
      const {x,z,form:f}=e.houseSite;
      bounds.push([x,z,hypot(f.w,f.d)*.93+3]);
    }
    if(e.airSite)bounds.push([e.airSite.x,e.airSite.z,24]);
    if(e.tool==='campfire')bounds.push([...e.sites[0],5]);
    if(['road','fence','water'].includes(e.tool)){
      const w=e.pick.size[e.tool];
      for(let i=1;i<e.sites.length;i++){
        const [x,z]=e.sites[i-1],[u,v]=e.sites[i];
        zones.push([x,z,u-x,v-z,e.tool==='fence'?1.5:w]);
      }
    }
    if(e.bridgeSite){
      const {a,b}=e.bridgeSite;zones.push([a.x,a.z,b.x-a.x,b.z-a.z,7.3]);
    }
  }
  for(const {a,b} of eclipses)zones.push([...a,b[0]-a[0],b[1]-a[1],8.3]);
  for(const [x,a,b,,,w] of flights)zones.push([x,a-6,0,b-a+12,w+5]);
  for(const [x,z,w] of lanternPosts)bounds.push([x,z,w+1.2]);
  for(const [x,z] of memorials)bounds.push([x,z,11]);
  bounds.push([...fountain,8]);
  function clear(x,z,r){
    if(edge(x,z)<r+1.65||bounds.some(([a,b,w])=>(x-a)**2+(z-b)**2<(w+r)**2))return false;
    for(const [a,b,u,v,w] of zones){
      const d=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
      if((x-a-d*u)**2+(z-b-d*v)**2<(r+w)**2)return false;
    }
    return true;
  }
  for(const {id,x0,x1,z0,z1} of nightQuarters){
    let k=23+id*9311;
    for(let i=0,n=0;i<1700&&n<[54,40,47,56][id];i++){
      const x=round(x0+(x1-x0)*toss(k++)),z=round(z0+(z1-z0)*toss(k++));
      const kind=n%6===1?'blossom':n%3?'fir':'pine';
      const r=kind==='blossom'?6.2:kind==='fir'?3.16:4.3;
      if(!clear(x,z,r))continue;
      const size=round((kind==='blossom'?13:kind==='fir'?17:20)+toss(k++)*10-(z>(z1+z0)*.5?4:0));
      path('tree',size,[[x,z]],{kind,leaf:kind==='blossom'?'violet':null,fullness:86});
      bounds.push([x,z,r]);n++;
    }
    for(let i=0,n=0;i<540&&n<[34,32,30,44][id];i++){
      const x=round(x0+(x1-x0)*toss(k++)),z=round(z0+(z1-z0)*toss(k++));
      if(!clear(x,z,2.66))continue;
      if(n%5===3){
        path('stone',3+toss(k++)*4.1,[[x,z]]);bounds.push([x,z,5]);
      }else {
        path('bush',3.4+toss(k++)*2.6,[[x,z]],{blossom:n%2?'pink':'white'});
        path('flowers',3.85,[[x-2,z+1],[x+1,z-.6],[x+4,z]],{bloom:['pink','violet','white'][n%3],grown:100});
        bounds.push([x,z,3.4]);
      }
      n++;
    }
  }
}
