import {spires,topRoof,shortRoof,finial,overlap} from './yun-towers.js';
import {localPaint,joinery,pale,white,wood,umber,red,lapis,green,jade,cloud,gold,
  lantern,tile,black,TIMBER,ROOF,GILT,LIME,shade,glazeFor} from './yun-timber.js';
import {ridgeRoof} from './yun-passage.js';
const {min,max,cos,sin,PI,round,ceil}=Math,tau=2*PI;
const oxidised=[.158,.544,.501],peach=[1,.582,.7],pink=[.92,.33,.57],wisteria=[.66,.416,.824];
export const palaceLabels={
  clock:'时辰盘',mill:'祈风轮',balcony:'凭栏台',awning:'琉璃檐',
  terrace:'露台',arcade:'画廊',gazebo:'飞檐亭',pergola:'紫藤架',
  spire:'宝塔',belfry:'钟阁',watch:'望月楼',garden:'花台',
  basement:'地窖',attic:'藏书阁',fireplace:'暖炉',chimney:'烟道',
  wheel:'筒车',dock:'水榭',
  timberHall:'朱廊',skyHall:'云廊',autoHall:'自动',noHall:'断开',remove:'拆除'
};
export const palaceHints={
  clock:'点空墙挂上时辰盘，指针跟着岛上时间走。',
  mill:'点外墙挂祈风轮，给旋转的扇叶留出空间。',
  balcony:'点外墙架设凭栏台，点窗户可对齐窗台。',
  awning:'点门窗上方或空墙，添一段琉璃挑檐。',
  gazebo:'点外墙搭亭，靠近房门时会留出台阶。',
  arcade:'点外墙搭一段朱柱画廊，门前会留出通道。',
  belfry:'点顶层加一座铜钟阁，拆下后恢复屋顶。',
  garden:'点顶层改成屋顶花台。拆下后恢复屋顶。',
  skyHall:'点相邻殿阁的外墙，用飞檐云廊连接。',
  timberHall:'点相邻殿阁的外墙，用木柱朱廊连接。',
  dock:'点水边的墙，向池上伸出临水小榭。',
  wheel:'点临水外墙，流水驱动筒车汲水。'
};

// Reuse the regular attachment IDs, animation pivots, stair measurements and
// edit handles. All measurements here are local to the clicked wall panel.
export function palacePart({form:f,mount:m,pos,box:spinBox,disk,panel,face}){
  const {item,panel:wall,radius:R,depth:D}=m,k=item.kind;
  if(k==='attic'||k==='basement')return false;
  const ink=localPaint((kind,p,n,tone,uv,data)=>face(kind,p,n,tone,uv,{...data,section:wall.idx+1,partId:item.id}));
  const at=(u,h,v)=>pos(u,h,v);
  const {box,post,rod,silk,pillar}=joinery(ink,at),colour=glazeFor(f);
  const cap=(x,y,z,q=.7)=>{
    post(x,y,z,.13*q,.84*q,gold);
    post(x,y+.13*q,z,1.38*q,.66*q,lantern,8,.66*q);
    box(x,y+1.47*q,z,1.93*q,.72*q,1.93*q,lapis,TIMBER,.18);
    post(x,y+2.15*q,z,.62*q,.24*q,gold,6,.02);
  };
  // Face the azimuth marks towards the eye on both round and square houses.
  const dial=(r,z,thick,dye)=>{
    for(let j=0;j<24;j++){
      const u=j*tau/24,v=(j+1)*tau/24;
      const p=(a,s,y)=>pos(s*cos(a),s*sin(a),y);
      ink([p(u,r,z),p(v,r,z),p(v,.002,z),p(u,.002,z)],dye);
      ink([p(u,r,z-thick),p(v,r,z-thick),p(v,r,z),p(u,r,z)],dye);
    }
  };
  if(k==='clock'){
    dial(R,1.02,1.3,umber);dial(.954*R,1.12,.16,gold);dial(.874*R,1.21,.15,jade);
    dial(.59*R,1.3,.13,gold);dial(.54*R,1.33,.08,white);
    for(let j=0;j<12;j++){
      const u=tau*j/12,w=j%3?.047:.083;
      const mark=(h,d)=>pos(d*R,h*R,1.27,u);
      ink([mark(.842,0),mark(.73,w),mark(.62,0),mark(.73,-w)],j%3?white:gold);
    }
    // Two hands are animated by the normal world clock, including time skips.
    spinBox(0,0,R*.144,R*.099,R*.574,1.58,.2,18,-.18,7);
    spinBox(0,0,R*.287,R*.064,R*.816,1.85,.224,12,.05,8);
    dial(R*.112,2.07,.57,gold);
    return true;
  }
  if(k==='mill'){
    dial(1.55,2.94,3.32,umber);dial(1.42,3.02,.26,gold);
    for(let j=0;j<8;j++){
      const a=j*tau/8+.23;
      const blade=(l,d,z)=>pos(d*R,l*R,z,a);
      spinBox(a,0,R*.48,.25,R*.92,3.42,.22,19,.12,6);
      for(let i=0;i<6;i++){
        const u=i/6,t=(i+1)/6;
        const folded=v=>blade(.16+.81*v,(.112+.18*v)*sin(PI*v),3.49+.21*sin(6.28*v));
        const mid=v=>blade(.16+.81*v,0,3.39);
        panel(i>4?19:j%2?4:12,[mid(u),mid(t),folded(t),folded(u)],.19,6);
      }
      spinBox(a,0,R*.88,.51,.51,3.6,.18,19,.17,6);
    }
    dial(1.22,3.76,.85,lapis);dial(.88,3.93,.18,gold);dial(.58,4.13,.3,lantern);
    return true;
  }
  function railing(x0,x1,z,y,h){
    const n=max(2,round((x1-x0)/1.77));
    for(let j=0;j<n;j++){
      const a=x0+(x1-x0)*j/n,b=x0+(x1-x0)*(j+1)/n;
      rod([[a,y+h,z],[b,y+h,z]],.165,red);
      rod([[a,y+h+.15,z],[b,y+h+.15,z]],.061,gold);
      rod([[a,y+.33,z],[b,y+.33,z]],.14,umber);
      box(a,y,z,.19,h,.18,red);
      rod([[a,y+h*.58,z],[(a+b)*.5,y+h-.08,z],[b,y+h*.58,z],[(a+b)*.5,y+.38,z],[a,y+h*.58,z]],.073,jade);
    }
    box(x1,y,z,.21,h+.16,.2,red);
  }
  if(k==='balcony'){
    const n=ceil(2*R/1.24);
    for(let i=0;i<n;i++)box(-R+(i+.5)*2*R/n,-.42,1.88,2*R/n+.01,.46,4,wood);
    railing(-R+.17,R-.17,3.66,0,1.98);
    for(const s of [-1,1]){
      const x=s*(R-.24);
      box(x,-.57,1.96,.48,.28,4.02,lapis);
      box(x,-.25,2,.16,.21,3.9,gold);
      box(x,.02,1.89,.215,.32,3.64,red);
      box(x,1.84,1.89,.29,.27,3.64,red);
      for(const z of [.23,1.91,3.58])box(x,0,z,.33,2.2,.33,red);
      rod([[x,-1.83,-.1],[x,-1.34,1.07],[x,-.53,3.37]],.274,umber);
      post(x,2.1,3.58,.35,.27,gold,6,.074);
    }
    return true;
  }
  if(k==='awning'){
    const n=2*ceil(R/.73),m=4;
    const p=(i,j,lower=0)=>{
      const u=2*i/n-1,v=j/m;
      return at(u*R,-.85*v*(2-v)+u**6*v*.61+lower,3.46*v-.079);
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<m;j++){
        ink([p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],colour,ROOF,0,[[i,j],[i,j+1],[i+1,j+1],[i+1,j]]);
        ink([p(i,j,-.23),p(i+1,j,-.23),p(i+1,j+1,-.23),p(i,j+1,-.23)],umber);
      }
      ink([p(i,m),p(i+1,m),p(i+1,m,-.26),p(i,m,-.26)],gold);
      const u=2*i/n-1;
      rod(Array.from({length:5},(_,r)=>[u*R,-.85*(r/4)*(2-r/4)+u**6*r*.1525+.05,.859*r]),.083,jade);
    }
    for(const s of [-1,1])rod([[s*(R-.37),-1.49,-.09],[s*(R-.35),-.85,2.71]],.21,red);
    return true;
  }
  return largerPart({k,m,f,R,D,at,box,post,rod,silk,pillar,cap,railing,ink,colour,spinBox,disk});
}

function largerPart({k,m,f,R,D,at,box,post,rod,silk,pillar,cap,railing,ink,colour,spinBox,disk}){
  function flower(x,y,z,h,s,dye){
    post(x,y,z,h,s*.2,jade,5,s*.09);
    post(x,y+h-.27*s,z,s*.29,.09*s,dye,6,.52*s);
    post(x,y+h,z,s*.57,.51*s,dye,6,.07*s);
  }
  if(k==='wheel'){
    for(let i=0;i<24;i++){
      const a=tau*i/24;
      for(const z of [1.29,4.01]){
        spinBox(a,0,.88*R,.24*R,.29,z,.24,0,.17,9);
        spinBox(a,0,.94*R,.28*R,.16,z,.14,12,.09,9);
        if(i%2===0){
          spinBox(a,0,.45*R,.19,.93*R,z-.05,.15,0,.09,9);
          spinBox(a,0,.76*R,.24,.21,z+.12,.2,19,.21,9);
        }
      }
      spinBox(a,0,.94*R,.23,.14*R,4.11,3.13,0,.074,9);
      if(i%2===0)spinBox(a,.05*R,.93*R,.14*R,.13,4.12,.96,19,.21,9);
    }
    disk(.68,4.32,4.59,18,.087);disk(.37,4.52,.23,19,.17);
    return true;
  }
  if(k==='fireplace'||k==='chimney'){
    const h=f.wall+f.roof*.65+3*m.scale,z=k==='chimney'?-.69:.83,lo=k==='chimney'?f.wall*.57:-.44;
    box(0,lo,z,R*1.55,h-lo,2.42,pale);
    for(const y of [lo+.27,h-1.02,h])box(0,y,z,R*1.82,.4,2.83,jade);
    for(const side of [-1,1]){
      box(side*.66*R,lo,z+1.21,.21,h-lo,.245,red);
      box(side*.58*R,h+.38,z,.43,1.53,1.86,red);
    }
    ridgeRoof(ink,(u,y,v)=>at(u,y,v+z),h+1.84,R+.56,2,.98,tile);
    return true;
  }
  if(k==='garden'){
    const w=f.type==='round'?R*.68:R*.91,d=f.type==='round'?w:f.d*.789;
    for(const sign of [-1,1]){
      for(const x of [-w,w])cap(x,.82,sign*d,min(w*.14,1));
      box(0,.17,sign*d,2*w,.93,1.61,red);
      box(0,1.09,sign*d,2*w+.21,.17,1.79,gold);
      box(0,1.24,sign*d,2*w-.32,.2,1.63,jade);
      const n=ceil(2*w/.93);
      for(let i=0;i<n;i++)flower((2*(i+.5)/n-1)*w,1.34,sign*d,.51+.52*sin(i*3.48)**2,.77,i%2?peach:pink);
      for(let i=-1;i<=1;i++){
        const x=sign*(w-.74),z=i*d*.58;
        post(x,.21,z,1.12,.72,white,8,1.07);
        post(x,1.24,z,.18,1.16,lapis);
        for(let j=0;j<4;j++)flower(x+.46*sin(j*1.57),1.29,z+.46*cos(j*1.57),1.12+.47*j,.81,j%2?wisteria:pink);
      }
    }
    for(let j=-2;j<=2;j++)box(0,.14,j*1.2,3.47,.22,1.11,pale);
    return true;
  }
  if(spires[k]){
    const width=min(R,.79*min(f.d,f.w)),s=width/5;
    let y=.02;
    const {tiers:n,wall}=spires[k];
    for(let i=0;i<n;i++){
      const w=width*(1-.153*i),h=wall*s;
      const open=k==='belfry'||k==='watch'&&i===1;
      box(0,y-.45,0,w*1.84,.82,w*1.84,pale);
      box(0,y+.36,0,w*1.88,.16,w*1.88,gold);
      if(!open)box(0,y,0,w*1.39,h,w*1.39,cloud);
      for(const a of [-1,1])for(const b of [-1,1]){
        pillar(a*w*.73,y+.26,b*w*.73,h-.26,.72*s,false);
        if(!open){
          const d=a*w*.717;
          box(d,y+1.67*s,b*w*.29,.28*s,3.41*s,w*.43,red);
          box(d+a*.135*s,y+1.94*s,b*w*.29,.18*s,2.81*s,w*.316,lantern);
          box(b*w*.29,y+1.67*s,d,w*.43,3.41*s,.28*s,red);
          box(b*w*.29,y+1.94*s,d+a*.135*s,w*.316,2.81*s,.18*s,lantern);
        }
        if(open)silk(a*w*.91,y+h-.83,b*w*.83,.71*s);
      }
      if(open&&k==='watch'){
        for(const sign of [-1,1])railing(-w*.81,w*.81,sign*w*.83,y+.43,2.17*s);
      }
      box(0,y+h-.61*s,0,w*1.9,.68*s,w*1.93,red);
      box(0,y+h+.04*s,0,w*2.02,.31*s,w*2.02,jade);
      if(k==='belfry'){
        const bell=(a,b,u,v,c)=>post(0,y+a*s,0,(b-a)*s,u*s,c,18,v*s);
        bell(7,10.32,.29,.35,gold);bell(6.7,8.73,2.34,.76,lapis);
        bell(3.5,7,2.85,2.28,oxidised);bell(2.9,3.56,3.36,2.89,gold);
        bell(5.9,6.32,2.64,2.63,gold);bell(7.04,7.31,2.44,2.38,gold);
        bell(2.21,3.15,.54,.28,gold);
      }
      const top=(i===n-1?topRoof:shortRoof)*s;
      ridgeRoof(ink,at,y+h+.51*s,w*1.26,w*1.26,top,colour);
      y+=h+top*overlap;
      if(i===n-1){
        const edge=y+(1-overlap)*top+(finial-2)*s;
        post(0,edge,0,2*s,.48*s,gold,8,.08);
        post(0,edge+.59*s,0,.83*s,.77*s,lantern,8,.16*s);
      }
    }
    return true;
  }
  if(!['dock','terrace','arcade','gazebo','pergola'].includes(k))return false;
  // Treads follow the same rise and run tested by walkStep. The entry side
  // stays open for the entire width of a resident, even on a tiny veranda.
  const stair=m.sideStair||m.stair;
  if(stair){
    const {count,drop,run,half,u,sign,v}=stair;
    const bottom=-drop-.53;
    for(let i=0;i<count;i++){
      const h=-drop*(i+1)/(count+1)+.05-bottom,r=run/count+.015,d=(i+.5)*run/count;
      if(sign)box(sign*(R+d),bottom,v,r,h,2*half,pale);
      else box(u,bottom,D+d,2*half,h,r,pale);
    }
    const size=drop/(count+1)+.22;
    if(sign)box(sign*(R-.2),-.12-size,v,.41,size,half*2,lapis);
    else box(u,-.12-size,D-.2,half*2,size,.41,lapis);
  }
  const n=ceil(D/1.24);
  for(let i=0;i<n;i++)box(0,-.26,(i+.5)*D/n,2*R,.31,D/n-.016,
    k==='arcade'||k==='terrace'?shade(white,.94+.048*sin(i*4)):shade(wood,1.21+.05*sin(i*7)));
  for(const sign of [-1,1]){
    const x=sign*(R-.39);
    box(x,-.77,D*.5,.72,.56,D,red);
    box(x,-.5,D*.5,.78,.17,D,gold);
    for(const z of [.54,D-.48]){
      post(x,-2.4,z,2.45,.51,lapis);
      if(k==='dock'||k==='terrace')cap(x,.03,z,.75);
    }
  }
  if(k==='terrace')return true;
  const pier=k==='dock',y=pier?8.38:9.27,v0=pier?D*.52:.74;
  for(const sign of [-1,1]){
    const x=sign*(R-.51);
    for(const v of [v0,D-.63])pillar(x,.09,v,y-.05,.64,!pier);
    box(x,y-.46,(v0+D)*.5,.56,.52,D-v0+1.3,red);
    silk(x,y-.38,D+.3,.72);
  }
  if(k==='pergola'){
    const count=ceil(R/.87);
    for(let i=0;i<=count;i++){
      const x=2*R*(i/count-.5);
      box(x,y,-.24+D*.59,.21,.45,D+1.5,wood);
      for(let j=0;j<4;j++){
        const v=D*(.18+.269*j);
        post(x,y+.22,v,.45,1.15,jade,6,.64);
        const l=1.35+.81*sin(i*9+j*5);
        if((i+j)%2===0)post(x,y-l,v,l,.04,wisteria,6,.62);
      }
    }
  }else{
    box(0,y-.63,D-.61,2*R,.59,.75,red);
    box(0,y-.14,D-.61,2*R,.27,.79,gold);
    const start=pier?D*.51:.14,end=D+.84;
    ridgeRoof(ink,(x,h,z)=>at(x,h,z+(end+start)/2),y,R+.64,(end-start)/2,pier?2.81:3.12,colour,k!=='arcade');
  }
  return true;
}
