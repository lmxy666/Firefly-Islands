import {dwarf,insignia} from './dwarf.js';
import {nocturne} from './night-map.js';
import {nightPiece} from './night-parts.js';
import {yun} from './yun-map.js';
import {palacePart} from './yun-parts.js';
import {castPart} from './foundry.js';
import {buildAddition} from './architecture.js';
// Decorative parts belong to the house batch. Their pivots move with the
// room, including when it is rotated, lifted onto another floor or resized.
export function landmark(form,base,origin,face,mount){
  const {item,panel:wall,s,y:centre,radius}=mount;
  const mill=item.kind==='mill';
  const curved=form.type==='round'&&(Object.hasOwn(insignia,item.kind)||item.kind==='balcony'||item.kind==='awning');
  const [cx,cz]=mount.roof?[0,0]:wall.side.at(s),[nx,nz]=wall.side.normal(s);
  const co=Math.cos(origin.yaw),si=Math.sin(origin.yaw);
  const pivot=[origin.x+cx*co+cz*si,base+centre,origin.z+cz*co-cx*si,origin.yaw+Math.atan2(nx,nz)];
  let drop=0;
  if(item.kind==='belfry'){drop=8*mount.scale+radius;pivot[1]+=drop;}
  const drive={angle:0,speed:0};
  const tau=Math.PI*2;
  function panel(kind,v,tone,spin=0){
    const a=v[1].map((x,i)=>x-v[0][i]),b=v[3].map((x,i)=>x-v[0][i]);
    const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    face(kind,v,n,tone,null,{section:wall.idx+1,partId:item.id,...(kind===11?{facade:[-3,0,0]}:{}),...(spin?{pivot,facade:[-spin,pivot[3],0],...(spin===9?{drive}:{})}:{})});
  }
  function pos(x,y,d,a=0){
    const u=x*Math.cos(a)+y*Math.sin(a),h=centre+y*Math.cos(a)-x*Math.sin(a);
    if(curved){
      const [px,pz]=wall.side.at(s+u),[vx,vz]=wall.side.normal(s+u);
      return [px+vx*d,h,pz+vz*d];
    }
    return [cx+nz*u+nx*d,h,cz-nx*u+nz*d];
  }
  function box(a,x,y,w,h,d,t,kind,tone,spin=0){
    if(spin===7||spin===8)y+=drop;
    const ring=z=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>pos(x+i*w/2,y+j*h/2,z,a));
    const rear=ring(d-t),front=ring(d);
    panel(kind,front,tone,spin);panel(kind,[...rear].reverse(),tone-.1,spin);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      panel(kind,[rear[i],rear[j],front[j],front[i]],tone-.06,spin);
    }
  }
  function disk(radius,d,t,kind,tone){
    for(let i=0;i<32;i++){
      const a=i*tau/32,b=(i+1)*tau/32;
      const p=(k,z)=>pos(radius*Math.cos(k),drop+radius*Math.sin(k),z);
      const left=p(a,d),right=p(b,d),o=pos(0,drop,d);
      panel(kind,[left,right,o,o],tone);
      panel(kind,[p(a,d-t),p(b,d-t),right,left],tone-.1);
    }
  }
  function rail(x0,x1,y,h,d,t,kind=0,tone=.04){
    const n=curved?Math.ceil((x1-x0)/1.15):1;
    for(let i=0;i<n;i++)box(0,x0+(i+.5)*(x1-x0)/n,y,(x1-x0)/n+.008,h,d,t,kind,tone);
  }
  function brace(x,y0,y1,reach){
    const side=k=>[[y0,.08],[y1,reach],[y1+.29,reach],[y0+.38,.08]].map(([y,d])=>pos(x+k*.13,y,d));
    const l=side(-1),r=side(1);
    panel(0,l,.03);panel(0,r.slice().reverse(),.03);
    for(let i=0;i<4;i++){const j=(i+1)%4;panel(0,[l[i],r[i],r[j],l[j]],-.04);}
  }
  if(nocturne&&nightPiece({form,mount,pos,box,panel,face}))return;
  if(yun&&palacePart({form,mount,pos,box,panel,disk,face}))return;
  if(buildAddition({form,mount,box,panel,pos,disk,face}))return;
  if(dwarf&&castPart(item,radius,pos,panel))return;
  if(item.kind==='awning'){
    const n=2*Math.round(radius/.95)+1,w=radius*2/n;
    const sheet=(x,t)=>pos(x,.22-1.02*t-.21*Math.sin(Math.PI*t),.04+t*3.35);
    for(let i=0;i<n;i++){
      const a=i*w-radius,b=a+w,k=i%2?4:11;
      for(let j=0;j<4;j++){
        const t=j/4,u=t+.25;
        panel(k,[sheet(a,t),sheet(b,t),sheet(b,u),sheet(a,u)],.135);
      }
      // Scalloped hem and a narrow gold braid at the free edge.
      const hem=(u,h=0)=>pos(a+u*w,-1.14-.27*Math.sin(Math.PI*u)+h,3.4);
      for(let j=0;j<4;j++){
        const l=j/4,r=l+.25;
        panel(k,[hem(l),hem(r),sheet(a+r*w,1),sheet(a+l*w,1)],.01);
        panel(19,[hem(l),hem(r),hem(r,.055),hem(l,.055)],.04);
      }
    }
    rail(-radius-.13,radius+.13,.26,.23,.45,.57);
    rail(-radius,radius,-.86,.115,3.32,.16);
    for(const sign of [-1,1]){
      const x=sign*(radius-.17);
      box(0,x,-.51,.23,1.74,.36,.39,0,.06);
      brace(x,-1.43,-1.08,3.25);
      box(0,x,-.89,.29,.29,3.5,.4,19,.15);
    }
  }else if(item.kind==='balcony'){
    const count=Math.max(6,Math.ceil(radius*2/.9)),pitch=radius*2/count;
    for(let i=0;i<count;i++)box(0,-radius+pitch*(i+.5),-.095,pitch-.014,.25,3.83,3.96,0,.10+.04*Math.sin(3*i));
    rail(-radius,radius,-.33,.34,3.94,.38);
    rail(-radius,radius,.38,.21,3.79,.19);
    rail(-radius-.1,radius+.1,2.08,.26,3.95,.48,0,.14);
    for(let i=1;i<count;i++){
      const x=-radius+i*pitch;
      box(0,x,1.18,.145,1.64,3.81,.19,0,.05);
      box(0,x,1.48,.22,.24,3.84,.26,0,.13);
    }
    for(const sign of [-1,1]){
      const x=sign*(radius-.18);
      for(const d of [.26,3.82]){
        box(0,x,1.03,.35,2.44,d+.16,.38,0,.04);
        box(0,x,2.31,.45,.19,d+.21,.48,19,.11);
      }
      for(const d of [1.1,1.95,2.8])box(0,x,1.13,.17,1.85,d,.18,0,.06);
      box(0,x,2.08,.32,.24,3.82,3.8,0,.14);
      box(0,x,-.37,.4,.37,3.79,3.91,0,.04);
      brace(x,-1.91,-.76,3.42);
      box(0,x,-1.04,.4,1.69,.44,.5,0,.11);
    }
  }else if(mill){
    const scale=radius/16;
    disk(1.54,3.05,3.4,dwarf?16.22:0,.05);
    if(!dwarf)for(let i=0;i<4;i++){
      const a=i*tau/4+.31;
      const spar=(x,y,w,h,d,t,kind=0,tone=.04)=>box(a,x*scale,y*scale,w*scale,h*scale,d,t,kind,tone,6);
      // Four linen panels taper towards the hub, with exposed ribs along
      // the inner edge and bands of terracotta at the sail tips.
      for(let k=0;k<7;k++){
        const y=4.15+k*1.54;
        const corner=(h,x)=>pos(x*(2.18+.085*h)*scale,h*scale,3.16+x*.35,a);
        panel(k===5?12:4,[corner(y,0),corner(y,1),corner(y+1.54,1),corner(y+1.54,0)],.16,6);
        spar(1.65,y,3.55,.107,3.57,.12);
      }
      spar(0,8,.47,16,3.53,.5);
      spar(3.48,9.55,.19,12.9,3.64,.19);
      for(const y of [3.18,15.38])spar(1.72,y,3.75,.25,3.69,.22);
    }
    disk(1.28,3.94,.98,dwarf?17.25:0,.08);disk(.74,4.14,.24,dwarf?17.4:19,.1);
  }else{
    const hand=Math.min(1,radius/4.9);
    disk(radius,1.04,1.16,0,-.13);
    disk(radius*.94,1.22,.21,19,.1);
    disk(radius*.86,1.34,.18,dwarf?16.32:4,.18);
    for(let i=0;i<12;i++)box(i*tau/12,0,radius*.71,radius*(i%3?.045:.078),radius*(i%3?.12:.20),1.44,.14,dwarf?17.25:18,-.23);
    box(0,0,radius*.18,.59*hand,radius*.56,1.62,.21,dwarf?16.42:18,-.24,7);
    box(0,0,radius*.28,.37*hand,radius*.76,1.86,.26,dwarf?17.4:18,-.22,8);
    disk(.56*hand,2.07,.55,19,.2);
  }
}

// Positions and normals rotate about the facade normal. Negative tags are
// reserved for the sails, hour hand and minute hand respectively.
export const mechanismShader=`
    float theta=aFacade.x> -6.5?uVillageTime.x:uVillageTime.y*(aFacade.x> -7.5?.00872664626:.1047197551);
    float yaw=aHome.w;
    if(aFacade.x< -8.5){theta=aHome.w;yaw=aFacade.y;}
    vec3 axis=vec3(sin(yaw),0.,cos(yaw));
    vec3 rel=position-aHome.xyz;
    float c=cos(theta),s=sin(theta);
    vP+=rel*(c-1.)+cross(rel,axis)*s+axis*dot(axis,rel)*(1.-c);
    vN=vN*c+cross(vN,axis)*s+axis*dot(axis,vN)*(1.-c);
`;
