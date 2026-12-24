import {crest,throneShore,keptPeak} from './throne.js';
import {strata} from './mountain-rock.js';
const hash=n=>{const f=Math.sin(n*15.917+8.71)*4132.3;return f-Math.floor(f)};

export function mountainRange(height,face,outline=throneShore()){
  // Keep the main valley passable. Retain cut faces around the rear of the keep.
  function mountain(x,z,r,h,kind,seed){
    const floor=height(x,z);
    const fit=([u,y,v])=>{
      if(z<50&&x>=195&&x<300)v=Math.min(v,35.6);
      else if(z<120&&x<195){
        u=Math.min(u,z<80?179.5:161);
        if(x<80)v=Math.min(119,v);
        else v=Math.min(125,v);
      }else if(z<120){
        u=Math.max(u,z<80?301:319);
        v=Math.min(v,x>385?119:117);
      }
      if(z>290&&x<160)u=Math.min(159,u);
      if(z>300&&x>335)u=Math.max(325,u);
      if(z>340&&x>160)v=Math.max(v,337);
      if(z>=120&&z<160&&x<50)u=Math.min(u,57);
      return [u,y,v];
    };
    const factor={spire:2.71,snow:2.32,basalt:1.85,slab:.64,ridge:1.6}[kind];
    strata(kind,x,floor,z,r,seed,(a,b,c,tone)=>{
      const p=fit(a),q=fit(b),s=fit(c);
      const frost=kind==='snow'&&((p[1]+q[1]+s[1])/3-floor)/h>.53;
      face([p,q,s,s],frost?17.94:17.87,tone*2);
    },false,null,h/(factor*r));
  }
  for(const [i,[x,z,r,h,k]] of crest.entries())if(keptPeak(x,z))mountain(x,z,r,h,k,173+i*97);

  // A folded rock shelf outside the native soil lip. Its buried top and
  // underside join a continuous shell even between outcrops of different depth.
  const coast=[];
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/5);
    for(let j=0;j<count;j++)coast.push(a.map((v,k)=>v+(b[k]-v)*j/count));
  }
  const segments=coast.map(([x,z],i)=>{
    const dx=x-240,dz=z-190,len=Math.hypot(dx,dz);
    const a=Math.atan2(dz,dx),swell=3.6*Math.sin(7*a+1)+1.9*Math.sin(23*a);
    const shelf=5.5+hash(i)*5+swell*.8;
    const drop=53+9*Math.cos(5*a)+7*Math.sin(12*a)+hash(i*2)*6;
    const point=(d,h)=>[x+dx*d/len,h,z+dz*d/len];
    const k=hash(7*i)*2;
    return [point(-6,-3),point(.1,-4-k),point(shelf*.73,-8-k),point(shelf-1,-15+swell*.41),
      point(shelf+2,-18+swell+k),point(shelf+.9,-26+swell*.6),
      point(shelf-1,-drop*.82),point(-3-k,-drop),point(-32,-drop-8),[240,-83,190]];
  });
  for(let i=0;i<segments.length;i++){
    const a=segments[i],b=segments[(i+1)%segments.length];
    const shade=(hash(i+9)-.5)*.12;
    for(let j=0;j<a.length-1;j++){
      const tint=shade+.05-.023*j;
      face([a[j],b[j],b[j+1],b[j+1]],17.87,tint);
      face([a[j],b[j+1],a[j+1],a[j+1]],17.87,tint-.028);
    }
  }
  // Low-poly wedges rise out of the foundation in uneven groups. One broad
  // face spans each stratum to keep this static mesh cheap during terrain edits.
  let advance=0;
  for(let i=0;i<coast.length;i++){
    const [x,z]=coast[i],prev=coast[(i+coast.length-1)%coast.length];
    advance+=Math.hypot(x-prev[0],z-prev[1]);
    if(advance<6+hash(i)*5)continue;
    advance=0;
    const dx=x-240,dz=z-190,a=Math.atan2(dz,dx),c=Math.cos(a),s=Math.sin(a);
    const vein=.5+.5*Math.sin(14*a+.7*Math.sin(5*a));
    const r=6+hash(i+1)*7+vein*4;
    const base=-34-8*hash(13*i),top=-9+vein*16+hash(i)*5;
    const ring=(d,v,w)=>Array.from({length:7},(_,j)=>{
      const t=j*Math.PI*2/7+.35,k=r*w*(.72+.36*hash(9*i+j));
      const u=k*Math.sin(t),b=d+k*Math.cos(t)*.71;
      return [x+b*c+u*s,v+u*.33+2*hash(32*i+j),z+b*s-u*c];
    });
    let last=ring(0,base-7,.65);
    const shade=hash(i+7)*.18-.11;
    for(const row of [ring(3,base,1),ring(4,-18,1.05),ring(2,top-4,.78),ring(0,top,.47)]){
      for(let j=0;j<7;j++){
        const k=(j+1)%7;
        face([last[j],last[k],row[k],row[j]],17.87,shade);
      }
      last=row;
    }
    for(let j=1;j<6;j++)face([last[0],last[j],last[j+1],last[j+1]],17.87,shade+.08);
  }

}
