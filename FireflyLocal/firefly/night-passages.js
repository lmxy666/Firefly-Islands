import {joinery,quadPaint,needle,arch,ogive,ironTorch,shade,ash,bone,plinth,lead,slate,brass,merlot,claret,candle,opal,STONE,IRON,GOLD,SLATE,VOTIVE} from './night-masonry.js';
const {min,max,ceil,abs,round}=Math;
// The voussoirs are a ring of real stones, with open space below the arch.
// The depth is measured below the deck, including a sloped approach.
function spans(ink,at,L,w,depth,n,color=bone){
  const l=L/n,d=l/2,post=max(.72,min(2.24,l*.09)),rise=min(depth-2.2,.51*l);
  const J=joinery(ink,at);
  for(let i=0;i<=n;i++){
    const x=i*l,h=depth*1.06;
    J.box(x,-h,0,post*1.49,h-1.28,w*1.86,plinth,STONE,.967);
    J.box(x,-h,0,post*1.83,1.6,w*2.02,ash,STONE);
    for(let sign of [-1,1]){
      const z=sign*(w-.135);
      J.box(x,-h+.93,z,post*.86,h-2.11,1.3,ash,STONE);
      J.box(x,-rise-2.06,z,post*1.551,.78,1.66,bone,STONE);
      J.box(x,-1.87,z,post*1.64,.53,1.83,brass,GOLD);
    }
    if(!i)continue;
    const mid=x-d;
    for(let sign of [-1,1]){
      const z=sign*(w-.43),r=d-post*.624;
      const point=(u,y,z0)=>at(u,y,z+sign*z0);
      arch(ink,point,mid,-rise-1.8,-.04,r,rise,.68,.76,color,STONE,12);
      const p=(t,s)=>point(mid+r*t,s?-1.15:-1.8-rise*(1-ogive(t)),0);
      for(let k=0;k<12;k++){
        const a=k/6-1,b=(k+1)/6-1;
        ink([p(a,0),p(b,0),p(b,1),p(a,1)],ash,STONE);
        if(sign===1){
          const v=p(a,0),u=p(b,0);
          ink([u,v,at(mid+r*a,-1.8-rise*(1-ogive(a)),-z),at(mid+r*b,-1.8-rise*(1-ogive(b)),-z)],plinth,STONE);
        }
      }
    }
  }
}
export function stoneViaduct(span){
  const {len:L,width:w,point,level,royal}=span;
  const quads=[],ink=quadPaint(quads);
  const at=(s,y,u)=>point(s,u,level(s)+y);
  const J=joinery(ink,at),n=ceil(L/3.1);
  for(let i=0;i<n;i++){
    const a=L*i/n,b=L*(i+1)/n;
    J.box((a+b)*.5,-1.37,0,b-a+.015,1.37,w*2,i%3===1?shade(ash,1.065):ash,STONE);
    for(const side of [-1,1]){
      const z=side*(w-.48),x=(a+b)*.5;
      J.box(x,.012,z,b-a+.014,1.48,.784,plinth,STONE);
      J.box(x,1.49,z,b-a+.014,.26,.963,bone,STONE);
      J.box(x,2.64,z,b-a+.014,.32,.62,lead,IRON);
      J.box(x,-.23,side*(w-1.41),b-a+.014,.261,.24,brass,GOLD);
      J.box(x,1.72,z,.18,1,.19,brass,GOLD);
    }
  }
  const posts=ceil(L/7.7);
  for(let i=0;i<=posts;i++){
    const s=i*L/posts;
    for(const k of [-1,1]){
      const u=k*(w-.46),p=i===0||i===posts;
      J.box(s,-1.12,u,1.18,4.61,1.14,ash,STONE);
      J.box(s,3.49,u,1.54,.34,1.45,bone,STONE);
      if(p||!(i%3))ironTorch(J,s,3.83,u,royal?1.22:.94,i%2?opal:candle);
      else J.post(s,3.83,u,.99,.47,lead,5,.01,IRON);
    }
  }
  if(span.skySpan)spans(ink,at,L,w,max(7.51,min(54,L*.39)),1);
  else spans(ink,at,L,w,L>60?L*.397:7.51,max(1,round(L/27.1)));
  if(royal){
    for(const s of [L*.11,L*.89]){
      const pt=(x,y,z)=>at(s+z,y,x);
      const join=joinery(ink,pt);
      for(const sign of [-1,1]){
        const x=sign*(w-.24);
        join.box(x,-.52,0,2.34,16,2.81,ash,STONE);
        join.box(x,12.86,0,3.1,1.4,3.36,bone,STONE);
        needle(join,x,15.47,0,2.16,15,lead,true);
      }
      arch(ink,pt,0,10.72,-1.2,w-1.41,11.88,1.62,2.4,bone,STONE,18);
      for(const offset of [-1.31,1.31])arch(ink,pt,0,10.72,offset,w-1.42,11.87,.33,.066,brass,GOLD,18,false);
      needle(join,0,23.11,0,1.51,8.74,merlot,true);
    }
  }
  return {quads};
}
export function vaultedPassage(f,y){
  const q=[],ink=quadPaint(q,{gallery:true,section:1});
  const c=Math.cos(f.angle),s=Math.sin(f.angle),L=f.length,w=4.63;
  const at=(u,h,v)=>[f.x+c*u+s*v,y+h+f.rise*(.5+v/L),f.z-s*u+c*v];
  const J=joinery(ink,at),n=max(1,round((L-2.62)/9.34)),l=(L-2.62)/n;
  J.box(0,-.81,0,2*w,.89,L,ash,STONE);
  if(f.sky)spans(ink,(a,b,c)=>at(c,b,a-L/2),L,w,5.48,n);
  for(const k of [-1,1]){
    const x=k*(w-.52);
    J.box(x,.04,0,.66,1.34,L,plinth,STONE);
    J.box(x,1.37,0,.79,.23,L,bone,STONE);
    J.box(x,10.14,0,.94,.82,L,ash,STONE);
    J.box(x,10.91,0,1.21,.2,L,brass,GOLD);
    const pt=(s,y,v)=>at(x+k*v,y,s);
    for(let i=0;i<=n;i++){
      const z=i*l-L*.5+1.31;
      J.post(x,.36,z,7.79,.536,bone,6,.449,STONE);
      J.post(x,1.34,z,.88,.773,ash,6,.671,STONE);
      J.post(x,6.34,z,.62,.831,ash,6,.888,STONE);
      if(i===0)continue;
      arch(ink,pt,z-l*.5,6.87,-.41,l*.5-.38,3.6,.58,.91,bone,STONE,10);
      arch(ink,pt,z-l*.5,6.87,.523,l*.5-.39,3.63,.17,.033,brass,GOLD,10,false);
      ironTorch(J,x,8.84,z-l*.5,.62,i%2?opal:candle);
    }
    const a=k*(w+.48);
    ink([at(a,10.95,-L/2),at(a,10.95,L/2),at(0,14.6,L/2),at(0,14.6,-L/2)],slate,SLATE,0,[[0,0],[L,0],[L,6.31],[0,6.31]]);
  }
  J.box(0,14.49,0,.46,.26,L,brass,GOLD);
  for(let i=1;i<n;i++)needle(J,0,14.66,i*l-L*.5+1.31,.66,4.22,lead);
  return q;
}
