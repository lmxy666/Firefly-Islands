// Oriented tapered stems, filigree and faceted gems. Emit the same packed
// faces as walls so all curved pieces share shadows, weather and snow.
export const ivory=16.12,gold=16.22,bronze=16.32,jade=16.42,star=16.54,silver=16.65,lilac=16.86;
const norm=v=>{const len=Math.hypot(...v)||1;return v.map(x=>x/len)};
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export function goldsmith(faces){
  function vine(points,kind=gold,N=5,tone=.04){
    let ring,shade,axis;
    for(let i=0;i<points.length;i++){
      const p=points[i],t=norm(diff(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]));
      let right=cross(t,axis||[0,1,0]);
      if(Math.hypot(...right)<1e-4)right=cross(t,[1,0,0]);
      right=norm(right);
      axis=norm(cross(right,t));
      const ns=[],r=[];
      for(let j=0;j<N;j++){
        const a=j*2*Math.PI/N;
        const n=right.map((v,k)=>v*Math.cos(a)+axis[k]*Math.sin(a));
        ns.push(n);r.push(n.map((v,k)=>p[k]+v*p[3]));
      }
      if(i)for(let j=0;j<N;j++){
        const b=(j+1)%N;
        faces.push({kind,points:[ring[j],ring[b],r[b],r[j]],normal:norm(ns[j].map((v,k)=>v+ns[b][k])),
          tone:tone+.03*Math.sin(j*4),uv:[[j,i-1],[j+1,i-1],[j+1,i],[j,i]]});
      }
      ring=r;shade=ns;
    }
  }
  function gem([x,y,z],r,h,kind=star){
    vine([[x,y-h*.53,z,.005],[x,y-h*.08,z,r],[x,y+h*.125,z,r*.93],[x,y+h*.56,z,.005]],kind,6);
  }
  return {vine,gem};
}
export function filigreeBridge(span,quads,box){
  const {point,level,len,width,style}=span;
  const {vine,gem}=goldsmith(quads),root=style==='root',swing=style==='silk';
  const p=(s,u,h,r)=>[...point(s,u,level(s)+h),r];
  const arc=(n,fn,kind,sides=5)=>vine(Array.from({length:n+1},(_,i)=>fn(i/n)),kind,sides);
  const boards=Math.ceil(len/(root||swing?1.36:2.16)),count=Math.max(2,Math.round(len/(swing?12:7.4)));
  for(let i=0;i<boards;i++){
    const a=i*len/boards,b=(i+1)*len/boards;
    const x=Math.abs((a+b)/len-1);
    box(a,b-.021,0,2*width,-(root||swing?.49:1.65+Math.pow(x,3)*6),0,root||swing?0:ivory,.04+.04*Math.cos(i*9));
    for(const side of [-1,1]){
      const w=side*(width-.55);
      box(a,b,w,.93,-.21,.16,root?bronze:silver);
      box(a,b,w-side*.89,.13,-.03,.026,gold);
    }
  }
  for(const side of [-1,1]){
    const u=side*(width-.48);
    if(!swing){
      arc(24,t=>p(t*len,u,-1.39-(root?3:6)*Math.pow(2*t-1,4),root?.89:1.08),root?0:silver,7);
      arc(24,t=>p(t*len,u+side*(root?.78:.94),-1.43-(root?3:6)*Math.pow(2*t-1,4),.15),gold);
      if(root)arc(32,t=>p(t*len,u+.68*Math.cos(20*t),-.9+1.05*Math.sin(20*t)-3*Math.pow(t*2-1,4),.32),jade);
    }
    for(let i=0;i<=count;i++){
      const a=i*len/count,w=len/count,end=!i||i===count;
      const top=end?5.6:swing?4.6:3.42;
      vine([p(a,u,-.77,end?.85:.56),p(a,u,.42,end?.73:.4),p(a,u,top*.76,end?.38:.24),p(a,u,top,end?.57:.43)],root?0:ivory,7);
      for(const h of [.35,top])vine([p(a,u,h-.14,end?.85:.53),p(a,u,h+.14,end?.81:.54)],gold,7);
      gem(p(a,u,top+(end?1.07:.63)),end?.74:.45,end?2.3:1.33,swing?lilac:star);
      if(i===count)continue;
      const rail=t=>swing?4.38-6.5*t*(1-t):3.38-.51*Math.sin(Math.PI*t);
      arc(8,t=>p(a+w*t,u,rail(t),swing?.13:.2),root?0:gold,6);
      arc(8,t=>p(a+w*t,u,swing?.71-.5*Math.sin(t*Math.PI):.55,.125),gold);
      for(const sign of [-1,1]){
        if(swing){let s=a+w*(sign>0?.74:.26);vine([p(s,u,.06,.11),p(s,u,rail(.26),.11)],silver);continue;}
        arc(7,t=>p(a+w*t,u,1.66+sign*1.18*Math.sin(Math.PI*t),root?.18:.122),root?jade:silver);
      }
      if(!swing)gem(p(a+w*.5,u,1.67),.42,1.52,i%2?star:gold);
    }
  }
  return {quads};
}
