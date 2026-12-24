import {nocturne} from './night-map.js';
import {dwarf} from './dwarf.js';
// Relief is laid out in arc length and height. Work in that space until the
// bevels are finished so rotated facades and towers share the same trim rules.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function random(i,j,s){
  const x=Math.sin(i*17.431+j*72.141+s*11.173)*39218.153;
  return x-Math.floor(x);
}
function normal([a,b,,d]){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];
  const n=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...n);
  return len>1e-7?n.map(k=>k/len):null;
}

// Clip the pieces, not the finished mesh. All exposed cut edges get a return.
function trim(a,b,lo,hi,holes,emit,start=0){
  if(b-a<.085||hi-lo<.085)return;
  for(let i=start;i<holes.length;i++){
    const [l,r,h,k]=holes[i];
    if(a>=r||b<=l||lo>=k||hi<=h)continue;
    trim(a,b,lo,h,holes,emit,i+1);
    trim(a,b,k,hi,holes,emit,i+1);
    trim(a,l,Math.max(lo,h),Math.min(hi,k),holes,emit,i+1);
    trim(r,b,Math.max(lo,h),Math.min(hi,k),holes,emit,i+1);
    return;
  }
  emit(a,b,lo,hi);
}

export function reliefQuads(r,model,code){
  const faces=[];
  if(!code||nocturne)return faces;
  const f=r.form,round=f.type==='round',stone=code===2,brick=code===1;
  const co=Math.cos(r.yaw),si=Math.sin(r.yaw);
  const startY=f.stilts?1.95:1.82,high=f.wall-(f.roof?1.11:.89);
  for(const {side,idx,holes,marks,arches,footingY} of model.panels){
    const low=f.stilts?startY:Math.max(-12,footingY+.2);
    let plinth=false,surface=0;
    const L=side.length,section=idx+1;
    const seed=(Number(r.houseId)||13)%571+idx*7;
    // Match the polygonal wall beneath each curved course, including the
    // finer subdivisions around an arch. Avoid floating lips on small towers.
    const points=round?marks.map(s=>side.at(s)):null;
    function point(s,y,d){
      let x,z;
      if(round){
        let i=1;
        while(i<marks.length-1&&marks[i]<s)i++;
        const a=points[i-1],b=points[i],t=(s-marks[i-1])/(marks[i]-marks[i-1]||1);
        x=a[0]+(b[0]-a[0])*t;z=a[1]+(b[1]-a[1])*t;
      }else [x,z]=side.at(s);
      const [nx,nz]=side.normal(s);
      x+=nx*d;z+=nz*d;
      return [r.x+x*co+z*si,model.base+y,r.z-x*si+z*co];
    }
    function quad(points,uv,tone){
      const n=normal(points);
      if(n)faces.push({kind:22+code,section,points,normal:n,uv,tone,facade:dwarf?[0,surface,0]:plinth?[-4,0,0]:null});
    }
    // A slightly sloping nose catches sunlight along the lower lip of siding.
    // Break long pieces into short chords without bevels across internal cuts.
    function piece(a,b,lo,hi,depth,tone,bevel,slope=0,grain=0){
      // Follow the arch with a single shaped lower edge instead of making
      // a new horizontal joint for each step up the door surround.
      const curves=arches.filter(({x,spring,radius})=>lo<spring+radius&&a<x+radius&&b>x-radius);
      const floorAt=x=>{
        let y=lo;
        for(const arc of curves){
          const d=Math.abs(x-arc.x);
          if(d<arc.radius-1e-6)y=Math.max(y,arc.spring+Math.sqrt(arc.radius**2-d*d));
        }
        return y;
      };
      const bevelX=Math.min(bevel,(b-a)*.22),bevelY=Math.min(bevel,(hi-lo)*.22);
      const maxSpan=curves.length ? .38 : round ? Math.sqrt(.43*f.w) : Infinity;
      const count=Math.max(1,Math.ceil((b-a)/maxSpan));
      const height=(x,y)=>y+slope*(x-a);
      const tex=(x,y)=>grain===2?[y-slope*(x-a),x]:grain?[y,x]:[x,y];
      const lip=dwarf?(code===5&&surface===0?.096:0):plinth?0:code===4?.062:stone?.016:0;
      const bottom=depth+lip,top=depth-lip;
      const tilt=stone?.044*Math.sin(7.7*a+lo):0;
      function edge(x,left,right){
        const s=x+(left?bevelX:right?-bevelX:0);
        const h=tilt*((x-a)/(b-a)-.5);
        const y=height(s,Math.min(hi-bevelY-.012,floorAt(s)+bevelY)),z=height(s,hi-bevelY);
        const base=height(x,Math.min(hi-.01,floorAt(x))),end=height(x,hi);
        return [
          [point(x,base,-.024),tex(x,base)],[point(s,y,bottom+h),tex(s,y)],
          [point(s,z,top+h),tex(s,z)],[point(x,end,-.024),tex(x,end)]
        ];
      }
      const emit=(p,q,u,v,d)=>quad([p[0],q[0],u[0],v[0]],[p[1],q[1],u[1],v[1]],tone+d);
      let p=edge(a,true,false);
      emit(p[3],p[0],p[1],p[2],-.10);
      for(let i=1;i<=count;i++){
        const q=edge(a+(b-a)*i/count,false,i===count);
        emit(p[0],q[0],q[1],p[1],-.14);
        emit(p[1],q[1],q[2],p[2],0);
        emit(p[2],q[2],q[3],p[3],-.025);
        p=q;
      }
      emit(p[0],p[3],p[2],p[1],-.10);
    }
    function aboveDoor(l,r,m,n,emit,i=0){
      if(r-l<.10||n-m<.10)return;
      for(;i<arches.length;i++){
        const {x,radius,spring}=arches[i],t=Math.max(0,n-spring-.16);
        if(t>=radius||r<=x-radius||l>=x+radius)continue;
        const width=Math.sqrt(radius*radius-t*t);
        if(r<=x-width||l>=x+width)continue;
        aboveDoor(l,Math.min(r,x-width),m,n,emit,i+1);
        aboveDoor(Math.max(l,x+width),r,m,n,emit,i+1);
        return;
      }
      emit(l,r,m,n);
    }
    const rect=(a,b,y,h,depth,tone,bevel,grain=0)=>trim(Math.max(0,a),Math.min(L,b),Math.max(y,low),Math.min(h,high),holes,
      (l,r,m,n)=>aboveDoor(l,r,m,n,(u,v)=>piece(u,v,m,n,depth,tone,bevel,0,grain)));
    if(dwarf){
      // Plate, raised edging, jewel, stone footing. Encode the surface in aFacade.y
      // so every layer participates in the same per-house finish preview.
      const metal=(slot,...args)=>{surface=slot;rect(...args);};
      const courses=(from,to,pitch,height,lay)=>{
        if(to-from<.12)return;
        const cols=Math.max(1,Math.round(L/pitch)),rows=Math.max(1,Math.round((to-from)/height));
        const w=L/cols,h=(to-from)/rows;
        for(let j=0;j<rows;j++){
          const offset=lay&&j%2?.5:0;
          for(let i=0;i<cols+offset;i++){
            const a=Math.max(0,(i-offset)*w)+.046,b=Math.min(L,(i+1-offset)*w)-.046;
            const y=from+j*h+.046,t=y+h-.092;
            const tone=(random(i,j,seed)-.5)*.15;
            const base=to<=startY;
            if(base||code===2){
              metal(base?4:0,a,b,y,t,.23+tone,tone,.16);
              continue;
            }
            // Tapered metal courses and cap strips. Glowing insets and rivets
            // are only placed when the whole fitting fits between openings.
            const depth=code===5?.245:code===6?.21:.254;
            metal(0,a,b,y,t,depth,tone,code===6?.29:.176);
            const mid=(a+b)/2,m=(y+t)/2;
            const boss=(u,v,rx,ry,slot,z)=>{
              if(u-rx<a+.13||u+rx>b-.13||v-ry<y+.13||v+ry>t-.13)return;
              if(holes.some(([l,r,lo,hi])=>u+rx>l&&u-rx<r&&v+ry>lo&&v-ry<hi)||
                arches.some(o=>Math.abs(u-o.x)<o.radius+rx&&v-ry<o.spring+o.radius+.14))return false;
              surface=slot;
              const ring=[[-rx,0],[0,-ry],[rx,0],[0,ry]],uv=ring.map(([x,y])=>[u+x,v+y]);
              const centre=point(u,v,z+.14),rim=uv.map(([x,y])=>point(x,y,z));
              for(let k=0;k<4;k++){
                const l=(k+1)%4;
                quad([rim[k],rim[l],centre,centre],[uv[k],uv[l],[u,v],[u,v]],.04);
              }
              return true;
            };
            if(code===1){
              metal(1,a+.16,b-.16,t-.39,t-.16,.32,.02,.056);
              for(const x of [a+.47,b-.47])boss(x,y+.52,.17,.17,1,.235);
            }else if(code===3){
              metal(1,a+.12,a+.43,y+.12,t-.12,.345,.01,.058);
              metal(1,a+.39,b-.09,y+.09,y+.32,.31,.03,.052);
              boss(b-.53,t-.54,.21,.21,1,.24);
            }else if(code===4){
              metal(1,a+.16,a+.71,y+.15,t-.15,.38,.04,.09);
              metal(1,b-.71,b-.16,y+.15,t-.15,.38,.04,.09);
              for(const v of [y+.84,t-.84])metal(1,a+.1,b-.1,v-.21,v+.21,.37,.055,.056);
              if(boss(mid,m,.92,1.68,1,.25))boss(mid,m,.47,1.02,2,.364);
            }else if(code===5){
              metal(1,a+.09,b-.09,y+.055,y+.29,.35,.02,.06);
              boss(mid,m,.31,.31,1,.265);
            }else{
              if(boss(mid,m,1.38,2.38,1,.21)){
                boss(mid,m,1.08,1.95,3,.283);boss(mid,m,.46,1.07,2,.38);
              }
              for(const x of [a+.46,b-.46])metal(1,x-.09,x+.09,y+.39,t-.39,.28,.02,.05);
            }
          }
        }
      };
      courses(low,Math.min(startY,high),4.95,2.25,true);
      const [w,h]=[[7.2,4.6],[5.45,2.65],[5,5],[6.5,11],[5.9,2.45],[5.7,7.55]][code-1];
      courses(startY,high,w,h,code===2||code===5);
      continue;
    }
    if(stone||brick||low<startY){
      plinth=!stone&&!brick;
      // Fit full courses around a tower. Fractional offsets produce alternating
      // half blocks at the seam without duplicating any stone.
      const target=brick?2.08:3.48;
      const scale=Math.max(1,Math.sqrt(L*(high-low)/(target*(stone?1.74:.96)*(round?1350:510))));
      const cols=Math.max(2,Math.round(L/(target*scale)));
      const rows=Math.max(1,Math.round((high-startY)/((stone?1.74:.96)*scale)));
      const width=L/cols,step=plinth?1.74:(high-startY)/rows,gap=brick?.029:.042;
      for(let j=-Math.ceil((startY-low)/step);j<(plinth?0:rows);j++){
        const shift=Math.abs(j%2)*.5;
        const boundary=i=>width*(i-shift+(stone?.24:.034)*(random((i+cols)%cols,j,seed)-.5));
        for(let i=0;i<=cols;i++){
          const a=i===0?0:clamp(boundary(i),0,L),b=i===cols?L:clamp(boundary(i+1),0,L);
          const salt=round?i%cols:i,k=random(salt,j,seed+1),v=random(salt,j,seed+2);
          const y=startY+j*step;
          rect(a+gap,b-gap,y+gap,y+step-gap,brick?.086+.049*k:.127+.11*k,(v-.5)*(brick?.18:.23),brick?.047:.092+.048*v);
        }
      }
    }
    plinth=false;
    if(code===3){
      const count=Math.max(1,Math.round(L/5.7)),width=L/count;
      const rail=high-3.09;
      for(let i=0;i<=count;i++){
        const x=i*width;
        rect(x-.25,x+.25,startY,high,.254,-.01,.042);
        if(i===count)continue;
        const a=x+.245,b=x+width-.245,mid=(a+b)*.5;
        rect(a,b,startY,startY+.43,.219,.015,.04,1);
        if(rail>startY+.72)rect(a,b,rail-.21,rail+.21,.225,.015,.04,1);
        for(const [l,r,sign] of [[a,mid,1],[mid,b,-1]]){
          const h=Math.min((r-l)*.95,high-Math.max(rail+.21,startY+.45)-.48);
          if(h<.33||arches.some(arc=>high-h-.48<arc.spring+arc.radius&&arc.x+arc.radius>l&&arc.x-arc.radius<r)||holes.some(([x0,x1,y0,y1])=>x0<r&&x1>l&&y1>high-h-.48&&y0<high))continue;
          const y=high-.46-(sign>0?h:0);
          piece(l,r,y,y+.46,.19,0,.045,sign*h/(r-l),2);
        }
      }
    }else if(code>3){
      const horiz=code===4,across=horiz?high-startY:L,length=horiz?L:high-startY;
      const count=Math.max(1,Math.round(across/(horiz?1.26:1.58))),pitch=across/count;
      for(let j=0;j<count;j++){
        const x=j*pitch+.028,z=(j+1)*pitch-.028;
        const start=5+random(j,0,seed)*8;
        for(let a=0,k=0;a<length;k++){
          const b=Math.min(length,k===0?start:a+11+random(j,k,seed)*4);
          const d=.132+.037*random(j,k,seed+2),tone=(random(j,k,seed+3)-.5)*.18;
          if(horiz)rect(a+.018,b-.018,startY+x,startY+z,d,tone,.049,1);
          else rect(x,z,startY+a+.018,startY+b-.018,d,tone,.046);
          a=b;
        }
      }
    }
  }
  return faces;
}
