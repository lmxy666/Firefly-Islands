import {ivory,gold,bronze,jade,star,silver,goldsmith} from './elven-craft.js';
const {min,max,ceil,sin,cos,PI}=Math;

// All points including the handrail inlays use bridgeSpan's live arch.
// The same dimensions feed the planner, the surface mask and walk collision.
export function viaduct(span,quads,box){
  const {point,level,width,len,style,royal,land}=span;
  const {vine,gem}=goldsmith(quads);
  if(len<22||style!=='moon')return;
  const p=(s,x,h,r)=>[...point(s,x,level(s)+h),r];
  const n=max(2,Math.round(len/24)),pitch=len/n;
  const height=s=>{
    const [x,,z]=point(s,0,0);
    return max(.8,level(s)-land(x,z)+2.6);
  };
  const abut=k=>1.2+6*Math.abs(2*k-1)**3;
  const arc=(fn,kind,sides=5,N=12)=>vine(Array.from({length:N+1},(_,i)=>fn(i/N)),kind,sides);
  for(let i=0;i<=n;i++){
    const s=i*pitch,h=height(s);
    if(i&&i<n&&h>2.1){
      for(const sign of [-1,1]){
        const u=(width-1.57)*sign;
        vine([p(s,u,-h,1.79),p(s,u,-h+.91,1.54),p(s,u,-h+.94,1.29),
          p(s,u,-2,1.25),p(s,u,-1.35,1.79)],ivory,7);
        vine([p(s,u,-h+1.02,1.392),p(s,u,-h+1.37,1.39)],bronze,7);
      }
      box(s-1.31,s+1.31,0,2*width,-2.62,-1.19,ivory);
    }
    if(i===n)continue;
    const h1=h,h2=height(s+pitch);
    for(const side of [-1,1]){
      const c=(t,d,r)=>{
        const v=s+t*pitch,dip=((1-t)*min(h1,14)+t*min(h2,14))*(1-Math.sqrt(Math.max(0,4*t*(1-t))));
        return p(v,side*(width-1.32+d),-.86-max(1.14+dip,abut(v/len)),r);
      };
      arc(t=>c(t,0,1.37),ivory,6);
      arc(t=>c(t,1.28,.182),gold);
      for(const j of [-1,1])arc(t=>p(s+pitch*(j===1?t*.31:1-t*.31),side*(width-1.32),
        -2.4-(j===1?min(h1,12):min(h2,12))*(1-t)**2,.61-.42*t),silver,5,7);
      gem(p(s+.5*pitch,side*(width+.07),-2.24),.64,2.53,star);
    }
  }
  if(!royal)return;
  const panel=(v,w,u,r,dye,b,h=.086)=>box(v,w,u,r,h-.045,h,dye,b);
  for(let j=0;j<ceil(len/2);j++){
    const s=j*len/ceil(len/2),b=(j+1)*len/ceil(len/2);
    for(const side of [-1,1]){
      panel(s,b,side*6.9,1.93,bronze,.036);
      panel(s,b,side*5.86,.26,gold,.06);
      panel(s,b,side*7.98,.26,gold,.06);
    }
  }
  // Gold and jade lozenges seen from the palace and the pilot's basket.
  for(let k=1;k<=9;k++){
    const s=k*len/10;
    const r=k===5?5:k%2?2.35:1.57;
    for(let i=0;i<8;i++){
      const a=i*PI/4,offset=PI/8;
      const q=(angle,l)=>p(s+cos(angle)*l,sin(angle)*l,.143,.1).slice(0,3);
      const tip=q(a,r*(i%2?.7:1));
      for(const d of [-1,1]){
        const center=q(0,0),edge=q(a+d*offset,r*.28);
        quads.push({points:d===-1?[center,edge,tip,tip]:[center,tip,edge,edge],
          normal:[0,1,0],tone:0,kind:d===1?gold:bronze,uv:[[0,0],[1,0],[1,1],[0,1]]});
      }
    }
  }
  for(const side of [-1,1]){
    const u=side*(width-.48);
    for(const k of [.015,.335,.665,.985]){
      const s=k*len,H=k<.1||k>.9?16:12;
      vine([p(s,u,-2,1.27),p(s,u,1.5,1.02),p(s,u,3.16,.72),p(s,u,H-6,.49),p(s,u,H-5,1.02)],ivory,8);
      vine([p(s,u,H-5.6,.98),p(s,u,H-5,1.17)],gold,8);
      for(const dir of [-1,1]){
        arc(t=>p(s+dir*1.78*sin(PI*t),u,H-6+t*7,.245-.18*t),gold,5,9);
        arc(t=>p(s+dir*4.9*t,u,H-8.8-t*4.3-.68*sin(t*PI),.37-.27*t),silver,5,6);
      }
      gem(p(s,u,H-2.62),1.05,4.34,star);
      gem(p(s,u,H+.32),.54,2.95,gold);
    }
  }
}
