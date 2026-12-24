// 月瀑王都. North is -Z. All paths, playable under the normal camera or
// from the ground, use the same height field as earthworks and water.
export const capitalKey='cottage-island-selene-v1';
export const heart=[123,157];
export const court={x:320,z:87};
export const spillways=[
  {x:210,z:145,to:194,level:61,width:21},
  {x:432,z:140,to:192,level:60,width:18}
];
export const outlets=[{x:219,z:396,width:17},{x:434,z:394,width:11}];
export const marquets=[[253,367,-.25],[266,382,2.82],[282,362,.2],[359,360,-.08],[383,381,3.49],[396,362,-.32]];
export const deerWalk=[[90,201,-.54,false],[96,202,-.18,true],[555,213,-1.4,false]];
// The coast is a hand-drawn succession of headlands and coves. The large
// bays at the front carry both streams over the lip of the island.
const coast=[
  [15,192],[34,164],[41,122],[87,104],[104,62],[159,65],[193,40],
  [245,39],[275,9],[318,16],[351,1],[390,19],[431,23],[469,54],[515,46],
  [548,68],[560,94],[601,108],[606,145],[630,166],[619,198],[655,236],
  [642,266],[652,303],[616,322],[612,366],[565,374],[543,403],[499,425],
  [473,442],[436,429],[405,451],[363,453],[326,480],[289,469],[257,436],
  [218,440],[184,456],[141,425],[105,426],[88,395],[45,388],[46,346],[18,330],
  [30,289],[7,268],[21,241],[1,222]
];
export function capitalShore(){
  const outline=[];
  for(let i=0;i<coast.length;i++)for(let j=0;j<8;j++){
    const t=j/8,a=t*t,b=t*a;
    const [p,q,r,s]=[-1,0,1,2].map(k=>coast[(i+k+coast.length)%coast.length]);
    outline.push([0,1].map(k=>q[k]+.5*((r[k]-p[k])*t+(2*p[k]-5*q[k]+4*r[k]-s[k])*a+
      (-p[k]+3*q[k]-3*r[k]+s[k])*b)+1.4*Math.sin(2.33*i+2.33*t+7*k)));
  }
  return outline;
}
const {abs,max,min,hypot,sin,cos}=Math;
const sat=x=>min(1,max(0,x));
const soft=t=>t*t*(3-2*t);
const fade=(a,b,x)=>soft(sat((x-a)/(b-a)));
export const approach=(start,end,low,high,z)=>low+(high-low)*sat((z-start)/(end-start));
// Nominal elevations and stairs. Both ends of each flight have a flat
// landing so new houses and automatic doorsteps can meet the parade route.
export const flights=[[134,201,68,30,10.6],[223,261,30,5,9.2]];
export function stairLevel(z) {
  const [a,b,hi,lo]=flights[z<214?0:1];
  return approach(a,b,hi,lo,z);
}
export const terraceLip=(x,high)=>high?145-.0025*(x-320)**2:232-.0019*(x-320)**2;
export const channel=(x,index,z)=>x+(index?1:-1)*(min(1,max(0,(z-360)/54))*4+2*sin((z-369)*.052));
export function cityDistrict({x,z}){
  if(z>414&&x>234&&x<412)return '新月城门';
  if(x<110&&z>320)return '风铃花田';
  if(z>336)return x<210?'风铃花田':x>437?'晚潮别院':'银灯市集';
  if(z>247)return x<132?'西水巷':x>510?'逐风港':'镜月湖';
  if(x>464)return z<184?'天穹学宫':'星图台地';
  if(x<185)return z<106?'风歌高地':'圣树花庭';
  if(z<146&&x>233&&x<409)return '白金圣宫';
  if(x>247&&x<392)return '七弦阶庭';
  return '双瀑回廊';
}
export const stations=[
  [119,176,'pray',123,157],[134,180,'pray',123,157],
  [348,136,'pray',320,88],[292,136,'pray',320,88],
  [334,209,'watch',320,93],[243,206,'watch',210,170],
  [503,148,'watch',523,118],[540,144,'watch',528,116],
  [182,229,'meditate',210,209],[465,219,'meditate',432,200],
  [280,242,'meditate',276,291],[349,246,'meditate',394,293],
  [170,301,'meditate',190,275],[485,306,'meditate',453,262],
  [265,374,'harp',256,368],[366,372,'harp',381,381],
  [309,384,'harp',320,378],[563,313,'harp',578,319],
  [173,370,'harp',168,389],[114,236,'harp',86,206]
].map(([x,z,action,a,b])=>({x,z,action,face:{x:a,z:b}}));

// Terraces meet sloping grass banks. These are not stacked soil blocks.
// Flat pads are inset from the rim and leave room for the player's brush.
function field(x,z){
  let h=5;
  function pad(cx,cz,w,d,y,feather=13){
    const gap=max(abs(x-cx)-w,abs(z-cz)-d);
    if(gap<feather)h+=(y-h)*(1-fade(0,feather,gap));
  }
  function hill(cx,cz,w,d,rise){
    const dx=(x-cx)/w,dz=(z-cz)/d,v=dx*dx+dz*dz;
    if(v<1)h+=rise*(1-v)**2;
  }
  if(z<260){
    // The low valley splits the upper city in three. The plateaux are
    // connected by four traversable bridges, one above and one below each fall.
    const l=1-fade(93,242,z);
    h+=l*(28+13*sin(.019*x-.6)+8*cos(.033*z));
    hill(158,72,57,69,26);hill(67,155,67,82,19);
    hill(320,50,145,102,38);hill(487,81,71,61,26);
    hill(584,157,71,90,25);hill(607,208,52,49,9);
    if(x<248){
      pad(125,111,56,20,54,24);
      pad(113,160,47,22,37,26);
      pad(61,177,16,19,32,15);
      pad(140,204,34,12,20,14);
      pad(156,129,36,19,56,20);
      // Gentle descents preserve the view of the flowering crown.
      pad(96,151,6,46,approach(118,153,54,37,z),11);
      pad(112,208,8,34,approach(176,237,37,5,z),14);
      pad(165,184,7,53,approach(135,232,56,5,z),12);
      pad(163,222,21,13,14,14);
      pad(106,232,58,12,5,18);
      pad(54,221,18,20,11,18);
    }
    if(x>395){
      pad(527,120,51,28,50,23);pad(475,116,23,19,54,21);
      pad(545,191,63,16,24,20);
      pad(526,165,11,34,approach(144,191,50,24,z),18);
      pad(491,170,10,46,approach(133,217,54,13,z),17);
      pad(483,215,23,13,13,17);
      pad(548,219,9,24,approach(200,236,24,8,z),18);
      pad(560,243,45,17,8,13);
    }
    // The lower esplanade sits above the mirror pool. The edges of the
    // upper and lower retaining walls bow out slightly towards the viewer.
    const q=x-320,v=abs(q),fore=137-.0024*q*q,tread=224-.002*q*q;
    const band=(v,a,b)=>1-fade(a,b,v);
    const lower=band(v,69,99)*band(z-tread,-1,22);
    const upper=band(v,83,106)*band(z-fore,0,23);
    h+=(30-h)*lower;
    h+=(68-h)*upper;
    // Walkable side balconies connect both elevations to the high/low spans.
    for(const sign of [-1,1]){
      pad(320+sign*75,119,17,14,68,9);
      pad(320+sign*65,205,14,15,30,9);
      pad(320+sign*62,165,8,37,approach(130,198,68,30,z),11);
    }
    pad(320,92,63,31,68,13);
    pad(320,212,58,13,30,11);
    pad(320,249,85,6,5,9);
    for(const [i,c] of spillways.entries()){
      const dx=abs(x-c.x);
      const y=approach(c.z-2,c.to-1,c.level,5,z);
      if(z>54&&z<247){
        h+=(y-h)*band(dx,12,27)*fade(54,100,z);
        if(z>166)h+=(5-h)*fade(164,194,z)*band(dx,18,32);
      }
    }
    // Short, deliberate cliffs can take fitted masonry rather than lawns
    // that turn vertically at the side of the palace. Keep the side paths.
    const arcade=fade(17,24,v)*(1-fade(47,54,v));
    for(const high of [true,false]){
      const u=z-terraceLip(x,high);
      if(u< -12||u>19)continue;
      const step=approach(0,5,high?68:30,high?30:5,u);
      h+=(step-h)*arcade*fade(-12,-7,u)*(1-fade(12,19,u));
    }
    for(const sign of [-1,1]){
      pad(320+sign*38,188,15,13,30,8);
      pad(320+sign*75,183,8,8,37,8);
      pad(320+sign*75,199,6,9,approach(190,204,37,30,z),5);
      pad(320+sign*46,221,10,10,30,5);
    }
    // Grade the actual house pads and leave a gentle approach in front.
    pad(134,195,11,10,25,9);
    pad(138,219,12,9,17,7);
    pad(139,230,6,10,approach(221,241,17,5,z),5);
    pad(134,209,5,7,approach(202,216,25,17,z),6);
    pad(578,220,15,11,11,12);
    pad(577,235,8,9,approach(230,242,11,5,z),6);
    pad(565,164,13,11,44,7);
    pad(548,179,15,13,32,8);
    pad(505,179,11,11,32,6);
    // Carry the observatory's front apron down to the low eastern quay.
    pad(505,199,6.3,11,approach(190,210,32,13,z),6);
    // Bridge approach aprons.
    for(const [x0,z0,y] of [[187,125,57],[240,125,68],[401,121,68],[464,121,56],
      [178,212,14],[247,212,30],[393,210,30],[476,210,13]])pad(x0,z0,7,7,y,9);
  }else{
    hill(59,308,40,53,12);hill(169,385,61,58,14);
    hill(378,443,60,54,11);hill(508,376,82,69,20);
    hill(602,288,66,72,16);hill(123,389,76,54,19);
    pad(89,328,22,22,9,18);pad(143,325,25,19,5,14);
    pad(137,373,46,15,16,20);
    pad(205,361,16,24,5,12);
    pad(152,345,8,35,approach(328,364,5,16,z),9);
    pad(187,373,20,7,approach(169,202,16,5,x),10);
    pad(529,306,16,25,7,12);
    pad(572,298,36,25,10,19);
    pad(493,369,29,18,17,19);pad(547,339,26,12,10,12);
    pad(483,324,37,12,6,12);pad(489,349,9,22,approach(330,363,6,17,z),12);
    pad(463,376,22,7,approach(447,483,5,17,x),9);
    pad(321,378,84,34,5.4,16);pad(320,427,43,13,8.2,13);
    pad(320,423,13,32,approach(396,421,5.4,8.2,z),14);
    for(const [i,c] of outlets.entries()){
      const gate=channel(c.x,i,z);
      pad(gate,375,13,74,5-.021*max(0,z-380),9);
    }
  }
  if(z>115&&z<279){
    const v=abs(x-320);
    h+=(stairLevel(z)-h)*(1-fade(13,27,v))*(1-fade(268,279,z));
  }
  if(z>237&&z<313){
    // One level along the entire lake bed avoids tilted patches of water.
    h+=(5-h)*(1-fade(159,189,abs(x-321)))*fade(237,251,z)*(1-fade(302,313,z))
      *fade(0,1,max(0,min(1,(abs(x-320)-13)/11+(z-264)/4)));
  }
  const edge=1-fade(0,1,min(min(x-12,638-x)/40,(z-12)/35));
  const rugged=(1.7*sin(x*.038+z*.032)+2*cos(x*.091-z*.048))*
    (1-fade(0,1,min(abs(x-320)/230,1))*.28);
  return h*(1-edge*.53)+edge*rugged;
}

// The base game samples height millions of times, including for grass.
// A sub-footstep raster keeps both construction and pathfinding constant cost.
const dx=1.25,off=48,nx=620,nz=470;
let grid;
export function capitalGrade(x,z,noise=0){
  if(!grid){
    grid=new Float32Array(nx*nz);
    for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++)grid[k]=field(i*dx-off,j*dx-off);
  }
  const u=(x+off)/dx,v=(z+off)/dx,i=u|0,j=v|0;
  if(i<0||j<0||i>=nx-1||j>=nz-1||u<0||v<0)return 4+.21*noise;
  const l=i+nx*j,a=u-i,b=v-j;
  return (grid[l]*(1-a)+grid[l+1]*a)*(1-b)+(grid[l+nx]*(1-a)+grid[l+nx+1]*a)*b+noise*.18;
}
