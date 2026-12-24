import {benches} from './cliff-city.js';
import {strata} from './mountain-rock.js';

// Subtract an oriented room from a triangle. Emit outside fragments as soon
// as a separating plane is found. The inside remainder is the part removed.
function split(poly,distance){
  const outside=[],inside=[];
  let a=poly.at(-1),da=distance(a);
  for(const b of poly){
    const db=distance(b);
    if((da>0)!==(db>0)){
      const t=da/(da-db),p=a.map((v,j)=>v+t*(b[j]-v));
      outside.push(p);inside.push(p);
    }
    (db>0?outside:inside).push(b);
    a=b;da=db;
  }
  return [outside,inside];
}

export function quarryCut(face,houses){
  const cuts=houses.filter(h=>h.z<177&&h.z>30).map(h=>{
    const {x,z,form:f}=h,c=Math.cos(h.yaw),s=Math.sin(h.yaw),roof=h.baseWorld+f.wall+f.roof+1;
    const wide=f.w+.34,deep=f.d+.34,front=deep+(f.quarry?5:0);
    const dx=Math.abs(c)*wide+Math.abs(s)*front,dz=Math.abs(c)*front+Math.abs(s)*wide;
    return {x,z,dx,dz,roof,planes:[
      p=>p[1]-roof,p=> (p[0]-x)*c-(p[2]-z)*s-wide,p=>-(p[0]-x)*c+(p[2]-z)*s-wide,
      p=>(p[0]-x)*s+(p[2]-z)*c-front,p=>-(p[0]-x)*s-(p[2]-z)*c-deep
    ]};
  });
  return (points,kind,tone=0)=>{
    const [a,b,c]=points;
    const minX=Math.min(a[0],b[0],c[0]),maxX=Math.max(a[0],b[0],c[0]);
    const minZ=Math.min(a[2],b[2],c[2]),maxZ=Math.max(a[2],b[2],c[2]);
    const lo=Math.min(a[1],b[1],c[1]);
    let parts=[[a,b,c]];
    for(const cut of cuts){
      if(cut.x+cut.dx<minX||cut.x-cut.dx>maxX||cut.z+cut.dz<minZ||cut.z-cut.dz>maxZ||cut.roof<lo)continue;
      const next=[];
      for(let poly of parts){
        if(cut.planes.some(fn=>poly.every(v=>fn(v)>0))){next.push(poly);continue}
        for(const fn of cut.planes){
          const [out,rest]=split(poly,fn);
          if(out.length>2)next.push(out);
          if(rest.length<3)break;
          poly=rest;
        }
      }
      parts=next;
      if(!parts.length)return;
    }
    for(const p of parts)for(let i=1;i<p.length-1;i++)face([p[0],p[i],p[i+1],p[i+1]],kind,tone);
  };
}

const hash=n=>{const v=Math.sin(17.57*n)*4967.61;return v-Math.floor(v)};
export function cliffCity(height,rock,box,cast,spire){
  for(const [i,b] of benches.entries()){
    const {x,z,y,w,d,yaw,clear,peak,world}=b;
    const point=(u,h,v)=>{const [px,pz]=world(u,v);return [px,y+h,pz]};
    const beam=(u,h,v,width,high,depth,metal)=>{
      const [px,pz]=world(u,v);
      box(px,y+h,pz,width,high,depth,metal,0,yaw);
    };
    // Three walls of bedrock and a projecting lintel leave the front open.
    // All lower faces extend into the terrain, even at the edge of a bench.
    const tri=(a,b,c,t)=>rock([a,b,c,c],17.87,t);
    function seam(a,b,t){
      for(let j=1;j<a.length;j++){
        tri(a[j-1],a[j],b[j],t+.085*hash(i+j));
        tri(a[j-1],b[j],b[j-1],t+.07*hash(j));
      }
    }
    const multi=clear>30;
    const rim=multi?d-4:d+1.6;
    const rear=-d-1;
    const shoulder=w+1;
    const columns=14;
    let previous;
    for(let j=0;j<=columns;j++){
      const u=(j/columns*2-1)*(w+10),k=hash(i*83+j);
      const nose=rim+3.8*k-2;
      const h=clear+2+.49*k;
      const section=[
        point(u,-36,rear),point(u,h,rear),point(u,h,nose),
        point(u,h+3+5*k,nose+1),point(u,h+10+5*k,nose-4),
        point(u,h+12+8*hash(j+i*5),-d-5),point(u,h,-d-15),point(u,-36,-d-16)
      ];
      if(previous)seam(section,previous,-.07);
      if(!j||j===columns){
        const wall=j?section:section.slice().reverse();
        for(let n=1;n<wall.length-1;n++)tri(wall[0],wall[n],wall[n+1],-.08);
      }
      previous=section;
    }
    for(const sign of [-1,1]){
      let last;
      for(let j=0;j<8;j++){
        const h=[-37,-4,2,.37*clear,.65*clear,clear+3,clear+10,clear+14][j];
        const k=hash(j+i*37+sign),inner=shoulder+.91*k,outer=w+10+k*2;
        const front=d+1.2+2.1*k-j*.35;
        const row=[point(inner*sign,h,rear-3),point(inner*sign,h,front-2),
          point((inner+2)*sign,h,front+1),point((outer-2)*sign,h,front-1+2*k),
          point(outer*sign,h,front-5),point((outer+1)*sign,h,-d-12),point(inner*sign,h,-d-14)];
        if(last)sign>0?seam(last,row,-.08):seam(row,last,-.08);
        last=row;
      }
      // Narrow broken ribs connect the crown to the cliff below the windows.
      const outer=sign*(w+7);
      const [xx,zz]=world(outer,d-1.7);
      strata('ridge',xx,y-4,zz,6.9,652+i*2+sign,(a,b,c,t)=>tri(a,b,c,t-.03),false,-yaw+.3,(clear+17)/11);
      for(let n=1;n<last.length-1;n++)tri(last[0],last[n],last[n+1],-.07);
      // Ribbed steel abutments, keyed into the opening.
      const u=sign*(w+1.66);
      beam(u,-2,d+.68,2.36,clear+4,2.22,16.12);
      for(const h of [.36,3.4,clear-1.5,clear+.6])beam(u,h,d+.71,2.93,.72,2.73,17.25);
      beam(u,4.1,d+1.89,.45,clear-6,.22,16.54);
      beam(u,clear-4,d+2,.88,1.74,.37,17.4);
      const step=multi?1.28:.92;
      for(let j=0;j<4;j++){
        const v=clear-4.2*step+j*step;
        beam(u-sign*j*step*.62,v,d+1.9,2.5+j*step*1.36,step+.08,1.15,16.12);
        beam(u-sign*(.7+j*step*1.27),v,d+2.57,step+.34,step+.03,.24,17.25);
      }
      // Stone thresholds projecting over the broken face of the slope.
      const width=w-5;
      if(i!==1)for(let j=0;j<5;j++){
        const offset=sign*(5.2+width*(j+.5)/5);
        const [px,pz]=world(offset,d+5.9);
        const low=Math.min(-1.8,height(px,pz)-y-1.2);
        beam(offset,low,d+3.4,width/5-.045,.09-low,5.12,16.12);
        beam(offset,-.39,d+6,width/5-.06,.41,.4,16.54);
        if(j===4||j===0){
          beam(offset,-1,d+5.1,1.22,2.66,1.24,16.22);
          beam(offset,1.64,d+5.1,1.54,.42,1.54,17.25);
          const [u,v]=world(offset,d+5.1);spire(u,y+2.04,v,.57,1.27,i===5?16.65:17.4);
        }
      }
    }
    if(multi){
      // A hanging keystone and stepped steel lintel span both upper galleries.
      beam(0,clear+.36,d-1,w*2+5.4,2.55,6.65,16.12);
      beam(0,clear+.34,d+2.5,w*2+6,.56,.5,17.25);
      for(let j=0;j<3;j++)beam(0,clear+2.76+j*1.29,d+.67,19-j*5,1.34,3.95,j===1?16.54:16.22);
      const [kx,kz]=world(0,d+2.92);
      cast(i?'anvil':'mask',kx,y+clear+2.42,kz,1.57,yaw);
    }else{
      beam(0,clear-.6,d+.6,w*2+5,2.98,3.1,16.22);
      beam(0,clear-.6,d+2.22,w*2+5,.51,.32,17.25);
      beam(0,clear+1.48,d+2.22,w*2+5,.53,.32,17.25);
      for(let j=-2;j<=2;j++)beam(w*j*.41,clear+.17,d+2.31,1.19,.94,.46,j===0?17.4:16.54);
    }
    // Broken ridgeline continues over the rooms. Different depths expose
    // some of the upper parapets, while the lower halls are fully roofed.
    const summit=(u,v,r,h,base,kind,seed)=>{
      const [cx,cz]=world(u,v);
      strata(kind,cx,y+base,cz,r,seed,(a,b,c,t)=>{
        const fit=([px,py,pz])=>{
          const lx=(px-x)*bCos-(pz-z)*bSin,lz=(px-x)*bSin+(pz-z)*bCos;
          const [xx,zz]=world(lx,Math.min(lz,d-3));
          return [xx,Math.max(y+clear+2,py),zz];
        };
        tri(fit(a),fit(b),fit(c),t*1.45);
      },false,-yaw,h/(r*(kind==='ridge'?1.68:2.32)));
    };
    const bCos=b.c,bSin=b.s;
    summit((i%2?1:-1)*w*.29,-d*.6,w+15,peak-clear-3,clear+3,i===0||i===1?'snow':'ridge',640+i);
    summit((i%2?-1:1)*w*.82,-1,w*.74,Math.max(16,(peak-clear)*.73),clear+5,'ridge',444+i);
    // Low talus on the outside of the turns softens the cut into the plateau.
    if(multi){
      const side=i?1:-1;
      for(let j=0;j<3;j++){
        const [xx,zz]=world(side*(w-4*j),d+7.5);
        const low=height(xx,zz);
        strata('slab',xx,low-1.2,zz,4.2,309+i+j,(a,b,c,t)=>tri(a,b,c,t),false,-yaw,1.35);
      }
    }
    // Each staircase uses the same elevation profile as first-person walking.
    for(let j=2;j<b.route.length;j++){
      const [u,v,h]=b.route[j-1],[tx,tz,t]=b.route[j],len=Math.hypot(tx-u,tz-v);
      const turn=Math.atan2(tx-u,tz-v),n=Math.ceil(len/1.45);
      for(let k=0;k<n;k++){
        const f=(k+.5)/n,px=u+(tx-u)*f,pz=v+(tz-v)*f;
        if(Math.abs(px-240)<12.7)continue;
        const level=height(px,pz);
        for(const side of [-1,1]){
          const xx=px+side*3.63*Math.cos(turn),zz=pz-side*3.63*Math.sin(turn);
          const bottom=height(xx,zz)-1.36;
          if(bottom<level-1.24)box(xx,bottom,zz,1.81,level-bottom-.23,len/n+.04,16.12,.045,turn);
        }
        box(px,level-1.47,pz,8.4,1.81,len/n+.075,16.22,.12+.04*hash(k),turn);
        for(const s of [-1,1])box(px+s*4.3*Math.cos(turn),level-1.4,pz-s*4.3*Math.sin(turn),.46,1.92,len/n+.08,k%4?16.12:17.25,0,turn);
      }
    }
  }
}
