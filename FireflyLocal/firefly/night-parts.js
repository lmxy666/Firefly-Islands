import {localPaint} from './yun-timber.js';
import {joinery,arch,needle,ironTorch,roseWindow,slate,plinth,ash,bone,lead,merlot,claret,candle,ruby,brass,tau,STONE,GOLD,VOTIVE,IRON} from './night-masonry.js';
export const nightParts={
  clock:'夜晷',mill:'翼轮',balcony:'石阳台',awning:'绯檐',terrace:'露台',arcade:'尖拱廊',
  gazebo:'尖顶亭',pergola:'蔷薇架',spire:'夜尖塔',belfry:'暮钟楼',watch:'守望台',garden:'塔顶花园',
  basement:'地下墓穴',attic:'塔楼阁',fireplace:'壁炉',chimney:'烟塔',wheel:'水轮',dock:'石栈桥',
  autoHall:'自动',timberHall:'尖拱廊',skyHall:'高架廊',noHall:'断开',remove:'拆除'
};
export const nightHints={
 clock:'点空墙悬挂夜晷，指针随岛上时辰转动。',mill:'点高墙安装翼轮，给转动的翼片留出空隙。',
 arcade:'沿外墙立起尖拱廊。对着门口安装时，中间留出通道。',
 basement:'点落地房屋加建墓穴，从室内沿楼梯向下。再点一次拆除。',
 belfry:'点顶层加盖暮钟楼，夜晷随岛上时辰转动。拆下后恢复原屋顶。',
 skyHall:'两楼的平行空墙相隔 3 至 22，楼面高差不超过 1.5 时，点楼连接高架拱廊。',
 timberHall:'两楼的平行空墙相隔 3 至 22，楼面高差不超过 1.5 时，点楼连接尖拱廊。'
};
const {cos,sin,ceil}=Math;
export function nightPiece({form:f,mount:m,pos,box:spinBox,panel,face,porch=false}){
  const {item,panel:wall,radius:r,depth:d,scale}=m,k=item.kind;
  const ink=localPaint((kind,v,n,t,uv,data)=>face(kind,v,n,t,uv,{...data,section:wall.idx+1,partId:item.id}));
  const at=(x,y,z)=>pos(x,y,z),J=joinery(ink,at),{post,box,rod}=J;
  const fin=(x,y,z,u)=>needle(J,x,y,z,.58*u,3.42*u,lead,false);
  function dial(y,size,z){
    const q=size;
    const p=(i,w,t)=>pos(w*q*cos(i),y+w*q*sin(i),z+t);
    for(let j=0;j<24;j++){
      const a=tau*j/24,b=tau*(j+1)/24;
      for(const [u,v,h,l,c,g] of [[1,1,-.491,.128,slate,IRON],[1,.911,.128,.256,brass,GOLD],[.911,.655,.191,.184,lead,IRON],[.657,.592,.182,.23,brass,GOLD],[.592,0,.226,.228,bone,STONE]]){
        ink([p(a,u,h),p(b,u,h),p(b,v,l),p(a,v,l)],c,g);
      }
      const w=j%2?.026:.053;
      ink([p(a,.886,.243),p(a+w,.773,.251),p(a,.699,.242),p(a-w,.773,.251)],j%2?brass:ruby,j%2?GOLD:VOTIVE);
    }
    spinBox(0,0,size*.175,.111*q,.575*q,z+.44,.15,18,-.31,7);
    spinBox(0,0,size*.319,.071*q,.825*q,z+.541,.159,12,-.09,8);
    box(0,y-.115*q,z+.526,.234*q,.223*q,.227,ruby,VOTIVE);
  }
  if(k==='clock'){
    if(f.type==='round')box(0,-r*.54,.16,r*.64,r*1.08,.911,lead,IRON);
    dial(0,r,1.26);return true;
  }
  if(k==='mill'){
    rod([[0,0,-.152],[0,0,3.85]],.965,brass,GOLD);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      spinBox(a,0,r*.474,.128,r*.97,3.26,.211,19,.065,6);
      const wing=(x,y)=>pos(x*r,y*r,3.43,a);
      const verts=[[.034,.18],[.103,.248],[.177,.499],[.365,.666],[.288,.811],[.086,.956],[.019,.987]];
      for(let j=1;j<verts.length;j++){
        const [x1,y1]=verts[j-1],[x2,y2]=verts[j];
        panel(j===4||j===6?19:18,[wing(0,y1),wing(0,y2),wing(x2,y2),wing(x1,y1)],.15,6);
      }
    }
    roseWindow(ink,at,0,0,3.75,1.174,undefined,ruby,16);return true;
  }
  if(k==='balcony'){
    const n=ceil(r/1.1);
    for(let i=0;i<n;i++){
      const x=-r+(2*i+1)*r/n;
      box(x,-.47,1.921,r*2/n+.018,.59,4.15,slate,STONE);
      box(x,-.54,3.863,r*2/n+.018,.24,.643,ash,STONE);
      box(x,1.856,3.786,r*2/n+.017,.207,.342,brass,GOLD);
      arch(ink,at,x,.83,3.695,r/n-.132,.966,.111,.164,lead,IRON,6);
    }
    for(let i=0;i<=n;i++)box(-r+i*2*r/n,.065,3.765,.179,1.96,.204,lead,IRON);
    for(const s of [-1,1]){
      const x=(r-.146)*s;
      box(x,1.867,1.991,.226,.177,3.866,brass,GOLD);
      for(const v of [.272,1.36,2.573,3.774])box(x,0,v,.165,2.022,.224,lead,IRON);
      rod([[x,-1.74,.064],[x,-.71,3.571]],.332,ash,STONE);
    }
    return true;
  }
  if(k==='awning'){
    const n=ceil(r/1.046)*2;
    for(let i=0;i<n;i++){
      const x=(t,u,h)=>pos(-r+2*r*(i+t)/n,.298-1.212*u+h,3.212*u);
      ink([x(0,0,0),x(1,0,0),x(1,1,0),x(0,1,0)],i%2?claret:merlot,IRON);
      ink([x(0,1,0),x(1,1,0),x(.524,1,-.531),x(.475,1,-.531)],merlot,IRON);
      ink([x(0,1.01,0),x(1,1.01,0),x(1,1.01,-.093),x(0,1.01,-.093)],brass,GOLD);
    }
    for(const x of [-r+.26,r-.26])rod([[x,-1.37,.01],[x,-1.059,2.963],[x,.239,.03]],.121,lead,IRON);
    return true;
  }
  if(k==='belfry'||k==='spire'||k==='watch'){
    const bell=k==='belfry',h=bell?8*scale:6.811*scale;
    const Q=bell?slate:merlot;
    box(0,-.5,0,2*r,h+.51,2*r,plinth,STONE,.963);
    box(0,h-.98,0,2.14*r,.636,r*2.14,ash,STONE);
    box(0,h-.42,0,2.092*r,.248,r*2.09,brass,GOLD);
    const base=bell?h+2*r:h;
    if(bell){
      box(0,h,0,2*r,2*r,2*r,ash,STONE);
      dial(h+r,r*.919,r+.043);
    }
    for(const a of [0,1,2,3]){
      const turn=(x,y,z)=>at(cos(a*tau/4)*x+sin(a*tau/4)*z,y,cos(a*tau/4)*z-sin(a*tau/4)*x);
      const P=joinery(ink,turn);
      for(const s of [-1,1]){
        P.box(s*r*.361,h*.131,r,r*.514,h*.561,.172,lead,IRON);
        P.box(s*r*.361,h*.172,r+.114,r*.356,h*.452,.11,s>0?candle:ruby,VOTIVE);
        arch(ink,turn,s*r*.361,h*.631,r+.126,r*.245,h*.238,.14,.176,bone,STONE,6);
      }
      if(bell&&a)roseWindow(ink,turn,0,h+r,r,.718*r,undefined,ruby,16);
      const x=r*.912;
      P.post(x,.16,x,base,.572,ash,6,.426,STONE);
      needle(P,x,base,x,.74,r*1.52,lead,false);
    }
    box(0,base,0,2.134*r,.496,2.134*r,slate,STONE);
    if(k==='watch'){
      for(let i=-2;i<=2;i++)for(const s of [-1,1]){
        box(r*i*.451,base+.46,s*r*.94,r*.236,1.281,.649,ash,STONE);
        if(i>-2&&i<2)box(s*r*.94,base+.46,r*i*.451,.646,1.281,r*.236,ash,STONE);
      }
    }else{
      const height=r*(bell?2.04:3.195);
      box(0,base+.44,0,2.237*r,height,2.237*r,Q,IRON,.013);
      for(const s of [-1,1])for(const j of [-1,1])
        rod([[s*r*1.11,base+.516,j*r*1.11],[0,base+height+.535,0]],.109,brass,GOLD);
      post(0,base+height+.28,0,2.19,.26,brass,6,.037,GOLD);
    }
    return true;
  }
  if(porch&&['arcade','gazebo','pergola','terrace','dock'].includes(k)){
    const h=10.041,u=r-.5,z=d-.56;
    const short=k==='terrace'||k==='dock',t=k==='pergola';
    for(const s of [-1,1]){
      const x=s*u;
      for(const b of [.58,z]){
        const H=short?2.086:h;
        post(x,-1,b,H+1,.429,plinth,6,.344,STONE);
        post(x,.14,b,.721,.654,bone,6,.578,STONE);
        post(x,H-.621,b,.56,.665,brass,6,.536,GOLD);
        if(short)ironTorch(J,x,H,b,.625);
        else fin(x,H,b,.89);
      }
      if(short)rod([[x,1.714,.49],[x,1.714,z]],.159,lead,IRON);
      else if(!t)arch(ink,(i,y,v)=>at(x+s*v,y,d*.5+i),0,7.42,-.31,d*.5-.962,2.81,.537,.635,bone,STONE,10);
    }
    if(short)return true;
    if(!t){
      arch(ink,at,0,7.17,z-.39,r-.934,3.081,.56,.836,bone,STONE,14);
      arch(ink,at,0,7.17,z+.454,r-.96,3.097,.169,.138,brass,GOLD,14,false);
      box(0,h+.33,d/2,2*r+.177,.45,d+.384,slate,STONE);
      if(k==='gazebo'){
        box(0,h+.752,d/2,2.12*r,4.974,d+.659,merlot,IRON,.064);
        needle(J,0,h+5.571,d/2,.531,3.82,lead,false);
      }else box(0,h+.75,d/2,2*r+.13,.236,d+.317,brass,GOLD);
    }else{
      for(let i=0;i<9;i++)box(0,h+.32,d*i/8,r*2+.15,.254,.274,plinth,IRON);
      for(const s of [-1,1])box(s*u,h-.05,d/2,.41,.41,d+.17,ash,STONE);
    }
    return true;
  }
  return false;
}
