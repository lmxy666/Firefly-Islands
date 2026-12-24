import {nocturne} from './night-map.js';
import {nightPiece} from './night-parts.js';
import {accessoryScale} from './yun-towers.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
import {grovePart,grovePorch} from './elf-additions.js';
import {mountedCasting} from './foundry.js';
import {houseRoofTiles} from './roof-tiles.js';
// All dimensions are in the tangent frame of a wall. Roof features use the
// same axes, translated to the centre of the supporting storey.
export const additions={...(dwarf?{ancestor:'先祖像',smelter:'冶炼炉',gatehouse:'堡门楼'}:{}),
 chimney:'烟囱',fireplace:'壁炉',terrace:'露台',arcade:'拱廊',wheel:'水车',dock:'码头',gazebo:'亭子',pergola:'凉棚',
 spire:'城堡尖塔',belfry:'钟楼',watch:'瞭望塔',garden:'屋顶花园',attic:'阁楼',basement:'地下室'
};
export const rooftop=k=>dwarf&&['ancestor','smelter','gatehouse'].includes(k)||['spire','belfry','watch','garden','attic'].includes(k);
export const roomPart=k=>k==='attic'||k==='basement';
export const isPlatform=k=>['dock','terrace','gazebo','arcade','pergola'].includes(k);
// Collision, planting masks and tread geometry use the same tangent frame.
export function platformFootprint(h,a){
  const [u,v]=a.panel.side.at(a.s),[nx,nz]=a.panel.side.normal(a.s);
  const c=Math.cos(h.yaw),s=Math.sin(h.yaw);
  return {platform:true,x:h.x+c*u+s*v,z:h.z-s*u+c*v,dx:c*nx+s*nz,dz:-s*nx+c*nz,
    length:a.depth,width:a.radius-.25,y:h.baseWorld+a.y+.05,stair:a.stair,
    covered:['pergola','arcade','gazebo'].includes(a.item.kind)};
}
export function platformSurfaces(h,m){
  const d=platformFootprint(h,m),s=m.sideStair;
  if(!s)return [d];
  const {x,z,dx,dz}=d;
  const width=d.width,ax=dz*s.sign,az=-dx*s.sign;
  const side={platform:true,x:x+dx*s.v+ax*width,z:z+dz*s.v+az*width,dx:ax,dz:az,
    y:d.y,length:.25,width:s.half,stair:{...s,u:0}};
  return [d,side];
}
export function extraLayout(f,panel,item){
 const k=item.kind,L=panel.side.length,roof=rooftop(k),round=f.type==='round',scale=accessoryScale[item.size];
 const shaft=k==='chimney'||k==='fireplace',wheel=k==='wheel';
 const radius=roof?Math.min(f.w,f.d)*(k==='garden'?.86:.45*scale):
 Math.min(L*.46,(wheel?5.2:shaft?1.65:k==='arcade'?8.2:5.7)*scale);
 let s=roof?(round?0:L/2):round?item.u*L:Math.min(L-radius-.12,Math.max(radius+.12,item.u*L));
 // Align the open bay and its steps with the nearest road-generated entrance.
 const entrance=isPlatform(k)&&!f.stilts&&!f.support&&panel.arches?.filter(a=>Math.abs(a.x-s)<radius+.1)
   .sort((a,b)=>Math.abs(a.x-s)-Math.abs(b.x-s))[0];
 if(entrance)s=round?(entrance.x+L)%L:Math.min(L-radius-.12,Math.max(radius+.12,entrance.x));
 const y=roof?f.wall+.16:wheel?radius-.52-Math.min(radius-.79,f.stilts||0):.22;
 const depth=shaft?2.4:wheel?4.3:(k==='dock'?14:7.6)*scale;
 return {item,panel,s,y,entrance,radius,width:radius,below:wheel?radius:0,above:roof?0:shaft?f.wall:wheel?radius:.15,reach:radius,depth,roof,scale};
}
export function buildAddition({form:f,mount:m,box,panel,pos,disk,face}){
 const {radius:R,item,depth:D,scale:q}=m,k=item.kind;
 if(elf&&grovePart({form:f,mount:m,box,panel,pos,disk}))return true;
 if(!additions[k])return false;
 if(roomPart(k))return true;
 const block=(x,y,z,w,h,t,material=0,tone=.04)=>box(0,x,y,w,h,z+t/2,t,dwarf&&material===0?(h<=.39&&y>0?17.25:16.12):material,tone);
 // Polygonal drums with stepped stone cornices and overlapping roof courses.
 function drum(y,h,r,b,mat,tone=0,n=16,z=0){
   for(let i=0;i<n;i++){
     const p=(j,u,v)=>pos(u*Math.sin(j*2*Math.PI/n),v,z+u*Math.cos(j*2*Math.PI/n));
     const a=p(i,r,y),d=p(i+1,r,y),e=p(i+1,b,y+h),g=p(i,b,y+h);
     panel(mat,[a,d,e,g],tone+.035*Math.cos(i*17));
     const o=pos(0,y+h,z);panel(mat,[g,e,o,o],tone+.06);
   }
 }
 function cone(y,h,r,z=0,n=16){
   if(dwarf){
     mountedCasting('kiln',(x,v,d)=>pos(x*r*.10,y+v*h*.10,z+d*r*.10),panel);
     mountedCasting('crown',(x,v,d)=>pos(x*r*.086,y+.9*h+v*r*.086,z+d*r*.086),panel);
     return;
   }
   drum(y-.47,.58,r*.96,r*1.02,0,-.1,n,z);
   drum(y,h,r,.12,14,-.08,32,z);
   houseRoofTiles([[0,y,r]],[[0,y+h,.12]],true,31,(kind,v,n,tone)=>panel(kind,v.map(([x,h,d])=>pos(x,h,z+d)),tone));
   drum(y+h,.56,.21,.05,19,.25,8,z);
 }
 function balusters(r,z){
   for(const sign of [-1,1]){
     for(let j=0;j<=6;j++)block(sign*r,1,z*(j/6),.24,2,.24);
     block(sign*r,2,z/2,.33,.25,z+.32);
   }
 }
 function planter(x,y,z,w){
   block(x,y+.43,z,w,.86,1.44,0,-.08);block(x,y+.86,z,w+.19,.2,1.59);
   if(dwarf){
     const count=Math.max(1,Math.floor(w/1.48));
     for(let i=0;i<count;i++){
       const u=x+w*((i+.5)/count-.5),h=1.31+.42*Math.sin(i*2.24+z);
       for(let j=0;j<5;j++){
         const edge=a=>pos(u+.57*Math.cos(a),y+1.03,z+.52*Math.sin(a));
         const a=edge(j*1.256637),b=edge((j+1)*1.256637),tip=pos(u+.32,y+1.03+h,z);
         panel(j%2?17.4:16.76,[a,tip,tip,b],.06);
       }
     }
     return;
   }
   for(let i=0;i<Math.ceil(w*1.3);i++){
     const u=x-w*.42+.73*i,h=y+1.31+.26*Math.sin(i*1.6);
     for(const a of [-.65,.65])box(a,u*Math.cos(a)-(h-.42)*Math.sin(a),u*Math.sin(a)+(h-.42)*Math.cos(a),.52,1.54,z+.35,.69,10,i%3*.08);
     block(u,h+.4,z,.38,.34,.4,i%2?11:19,.27);
   }
 }
 if(k==='wheel'){
   const n=20;
   for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n;
     for(const d of [1.47,4.13]){
       box(a,0,R*.89,R*.31,.41,d,.37,dwarf?16.12:0,.09,9);
       if(!(i%2))box(a,0,R*.44,.29,R*.88,d-.06,.25,dwarf?17.25:0,-.08,9);
       box(a,0,R*.89,.15,.15,d+.08,.12,dwarf?16.65:18,.13,9);
     }
     box(a,0,R*.94,.22,R*.19,4.26,3.25,dwarf?16.22:0,(i%3)*.06,9);
   }
   disk(.71,4.56,4.91,dwarf?17.25:18,.1);disk(.39,4.7,.23,dwarf?17.4:19,.13);return true;
 }
 if(k==='chimney'||k==='fireplace'){
   const h=f.wall+f.roof*.69+3*q,lo=k==='chimney'?f.wall*.63:-.51;
   const z=k==='chimney'?-.59:.69;
   if(dwarf){
     block(0,(lo+h)/2,z,R*1.55,h-lo,2.49,16.12);
     for(const y of [lo+.35,h-1,h])block(0,y,z,R*1.79,.42,2.78,17.25);
     const scale=Math.min(.84,R*.44);
     mountedCasting('stack',(x,y,d)=>pos(x*scale,h+y*.89,z+d*scale),panel);
     return true;
   }
   block(0,(lo+h)/2,z,R*1.55,h-lo,2.49,9);
   for(const y of [lo+.21,h-1,h])block(0,y,z,R*1.88,.41,2.86,20,.12);
   for(const sign of [-1,1]){
     const x=sign*R*.42;
     block(x,h+.87,z,R*.59,1.61,.98,12);
     block(x,h+1.68,z,R*.72,.28,1.21,12,.14);block(x,h+1.84,z,R*.52,.07,.75,18,-.36);
   }
   return true;
 }
 if(k==='garden'){
   const w=f.type==='round'?R*.72:R,d=f.type==='round'?w:f.d*.82;
   for(const sign of [-1,1]){
     planter(0,0,sign*d,w*1.85);
     for(let i=-1;i<=1;i++)planter(sign*(w-.78),0,i*d*.48,2.3);
   }
   for(let i=-2;i<=2;i++)block(0,.09,i*1.37,3.42,.17,1.28,20,.14);
   if(dwarf)mountedCasting('crown',(x,v,d)=>pos(x*.59,v*.67,d*.59),panel);
   else {drum(.12,.66,1.84,1.91,9);drum(.78,2,.48,.23,20);drum(2.78,.33,1.01,1.21,20,.15);}
   return true;
 }
 if(dwarf&&['ancestor','smelter','gatehouse'].includes(k)){
   const size=R/(k==='gatehouse'?13:10);
   mountedCasting(k,(x,y,z)=>pos(x*size,y*size,z*size),panel);
   if(k==='gatehouse')mountedCasting('mask',(x,y,z)=>pos(x*2.1*size,(y*2.1+25)*size,(z*2.1+6.11)*size),panel);
   return true;
 }
 if(m.roof){
   const h=(k==='watch'?11:8)*q;
   drum(-.24,h+.24,R,R*.94,dwarf?16.22:k==='watch'?16:4,.05);
   drum(.27,.94,R*1.07,R*.99,16,.12);
   drum(h-1.17,.59,R*.96,R*1.04,20,.08);
   for(const y of [.19,h-.59,h])drum(y,.43,R*1.02,R*1.06,9,.05);
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4;
     const x=Math.sin(a)*R*.94,z=Math.cos(a)*R*.94;
     block(x,h*.52,z,.64,h*.33,.64,18,-.29);
     for(const v of [-1,1])block(x,h*(.52+v*.174),z,.87,.29,.87,20,.08);
   }
   if(k==='watch'){
     drum(h+.45,.68,R*1.23,R*1.29,9);
     for(let i=0;i<14;i++){
       const a=i*Math.PI/7;
       block(Math.sin(a)*R*1.15,h+1.81,Math.cos(a)*R*1.15,.83,1.46,.83,20,.12);
     }
     if(dwarf)mountedCasting('crown',(x,v,d)=>pos(x*R*.15,h+1+v*R*.15,d*R*.15),panel);
     else {drum(h+1,5,.13,.1,0);block(1.14,h+5.15,0,2.19,1.39,.12,11,.06);}
   }else if(k==='belfry'){
     block(0,h+R,0,R*2,2*R,R*2,dwarf?16.12:4);
     for(const sign of [-1,1]){
       block(sign*(R-.29),h+R,R,.62,R*2,.43,0,-.12);
       block(0,h+R+sign*(R-.16),R,2*R,.39,.55,0,-.08);
     }
     const d=R+.16;
     disk(R*.89,d,.28,18,-.15);disk(R*.81,d+.04,.1,19,.26);
     if(dwarf)mountedCasting('dial',(x,y,z)=>pos(x*.94*R,h+R+y*.94*R,d+.05+(z-.93)*.22),panel);
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6;
       box(a,-(h+R)*Math.sin(a),(h+R)*Math.cos(a)+R*.66,.13,R*.21,d+.14,.1,18,-.2);
     }
     box(0,0,R*.19,.21,R*.49,d+.28,.12,18,-.25,7);box(0,0,R*.3,.14,R*.67,d+.41,.12,18,-.23,8);
     cone(h+2*R,R*1.34,R*1.55,0,8);
   }else cone(h+.43,R*2.52,R*1.21);
   return true;
 }
 if(m.stair||m.sideStair){
   const {count,drop,run,half,u,sign,v}=m.stair||m.sideStair;
   // Close the riser between the highest tread and the plank lip.
   const backing=drop/(count+1)+.2;
   if(sign)block(sign*(R-.21),-.18-backing/2,v,.4,backing,half*2,0,-.08);
   else block(u,-.18-backing/2,D-.21,half*2,backing,.4,0,-.08);
   for(let i=0;i<count;i++){
     const top=-drop*(i+1)/(count+1)+.05;
     const bottom=-drop-.52;
     if(sign)block(sign*(R+(i+.5)*run/count),(bottom+top)/2,v,run/count+.008,top-bottom,half*2,16,.08);
     else block(u,(bottom+top)/2,D+(i+.5)*run/count,half*2,top-bottom,run/count+.008,16,.08);
   }
 }
 const n=Math.ceil(D/.94);
 for(let i=0;i<n;i++)block(0,-.12,(i+.5)*D/n,2*R,.34,D/n-.018,0,.04+.032*Math.sin(i*12));
 for(const x of [-R+.35,R-.35]){
   block(x,-.45,D/2,.58,.57,D);
   for(const z of [.5,D-.45])block(x,-1.8,z,.6,3.77,.6,0,-.13);
 }
 if(nocturne&&face&&nightPiece({form:f,mount:m,box,panel,pos,face,porch:true}))return true;
 if(elf){grovePorch({mount:m,pos,panel,box});return true;}
 if(k==='dock'||k==='terrace'){
   if(k==='terrace')balusters(R-.19,D-.35);
   for(const sign of [-1,1])for(const z of [D-.45,D*.49]){
     block(sign*(R-.32),.54,z,.59,1.29,.59);block(sign*(R-.32),1.01,z,.67,.23,.67,18);
   }
   return true;
 }
 const h=8.5;
 const split=k==='arcade'&&!m.entrance;
 for(const z of [.52,D-.48])for(const x of [-R+.49,R-.49,...(split?[0]:[])]){
   if(dwarf){
     mountedCasting('buttress',(u,v,w)=>pos(x+u*.40,h*v*.097,z+(w-.68)*.57),panel);
     continue;
   }
   const stone=k==='arcade'?20:0;
   block(x,h/2,z,.57,h,.57,stone);for(const y of [.44,h-.35])block(x,y,z,.9,.7,.9,stone,.1);
 }
 if(k==='arcade'){
   if(!split){
     // A shallow segmental arch leaves a full-height opening down the centre.
     const r=R-.45;
     for(let i=0;i<19;i++){
       const a=(i+.5)*Math.PI/19;
       const x=r*Math.cos(a),y=h-1.42+1.42*Math.sin(a),angle=Math.atan2(1.42*Math.cos(a),r*Math.sin(a));
       box(angle,x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle),Math.hypot(r*Math.sin(a),1.42*Math.cos(a))*.178,.79,D,.98,9,i%2*.1);
     }
   }
   const r=(R-.52)/2;
   if(split)for(const sign of [-1,1])for(let i=0;i<13;i++){
     const a=((i+.5)/13-.5)*Math.PI,x=sign*r,y=h-r-.02;
     box(a,x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)+r,r*.299,.83,D,.98,9,i%2*.1);
   }
   block(0,h+.55,D/2,2*R+.24,.68,D+.42,20,.14);
 }else if(k==='gazebo'){
   for(const z of [.49,D-.49])block(0,h,z,2*R+.41,.5,.47);
   const ring=(r,y)=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]];
   const e=ring(R+.47,h+.31).map(([x,y,z])=>[x,y,z*(D/2+.6)/(R+.47)]);
   const top=ring(.12,h+4.6);
   if(dwarf)mountedCasting('vault',(x,y,z)=>pos(x*(R+.47)*.1,h+.31+y*.43,D/2+z*(D/2+.6)*.1),panel);
   else houseRoofTiles(e,top,false,12,(kind,v,n,tone)=>panel(kind,v.map(([x,y,z])=>pos(x,y,z+D/2)),tone));
   block(0,h+.22,D/2,2*R+.91,.29,D+1.2);
 }else{
   for(const x of [-R+.49,R-.49])block(x,h,D/2,.52,.52,D+.29);
   for(let i=0;i<10;i++)block(0,h+.38,i*D/9,R*2+.93,.39,.36);
   if(!m.entrance)planter(0,.03,D-.67,R*1.53);
 }
 return true;
}
