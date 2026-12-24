// Articulated ornaments use the regular clock / wind / water pivots. Keep all
// geometry in the local mount space so preview and commit tessellate identically.
import {inlay,IVORY,GOLD,INK,LEAF,STAR,PALE,GLAZE,IRIS} from './elf-joinery.js';
const tau=Math.PI*2;
export function grovePart({form:f,mount:m,box,panel,pos,disk}){
 const {item:{kind:k},radius:R,scale:q}=m;
 const block=(x,y,z,w,h,d,mat=IVORY,light=0)=>box(0,x,y,w,h,z+d/2,d,mat,light);
 const place=(name,x,y,z,s)=>inlay(name,(a,b,c)=>pos(x+s*a,y+s*b,z+s*c),panel);
 function orbit(radius,depth,thick,kind,spin=0,rotation=0,tilt=0){
   const pt=(i,r)=>{
     const a=tau*i/32, x=Math.sin(a)*r,y=Math.cos(a)*r;
     return pos(x,y*Math.cos(tilt),depth+y*Math.sin(tilt),rotation);
   };
   for(let i=0;i<32;i++)panel(kind,[pt(i,radius),pt(i+1,radius),pt(i+1,radius-thick),pt(i,radius-thick)],.04,spin);
 }
 function lancet(y,h,r,b,mat,z=0,n=16){
   const p=(i,v,u)=>pos(u*Math.sin(tau*i/n),v,z+u*Math.cos(tau*i/n));
   for(let i=0;i<n;i++)panel(mat,[p(i,y,r),p(i+1,y,r),p(i+1,y+h,b),p(i,y+h,b)],.012*Math.sin(i*2.75));
 }
 function turret(y,h,r){
   const n=8;
   for(let i=0;i<n;i++){
     const t=i/n,next=(i+1)/n,rad=t=>r*(1-t)*(.99-.58*t);
     lancet(y+t*h,h/n,rad(t)+.045,rad(next),GLAZE);
     if(i===0||i===2)lancet(y+t*h,.14,rad(t)+.09,rad(t)+.05,GOLD);
     for(let a=0;a<tau-.01;a+=tau/4){
       const point=(t,w)=>pos(w*Math.cos(a)+Math.sin(a)*(rad(t)+.13),y+t*h,(rad(t)+.13)*Math.cos(a)-w*Math.sin(a));
       panel(PALE,[point(t,-.1),point(t,.1),point(next,.1),point(next,-.1)],.05);
     }
   }
   place('spire',0,y+h-.18,0,Math.min(.81,r*.19));
 }
 if(k==='clock'){
   disk(R,.74,.94,INK,0);disk(R*.95,.87,.16,GLAZE,.08);disk(R*.86,.96,.13,INK,.14);
   orbit(R,.97,.09*R,GOLD);orbit(.74*R,1.02,.019*R,PALE);
   for(let i=0;i<12;i++){
     const a=tau*i/12;
     box(a,0,R*.81,R*(i%3?.042:.069),R*(i%3?.102:.21),1.08,.14,i%3?GOLD:STAR,.1);
   }
   for(const sign of [-1,1])orbit(.705*R,1.35,R*.047,PALE,7,sign*.52,1.18);
   box(0,0,R*.19,.092*R,R*.56,1.72,.124,GOLD,.03,7);
   box(0,0,R*.31,.057*R,R*.81,1.85,.114,STAR,.04,8);
   disk(.152*R,1.98,.66,PALE,.15);disk(.103*R,2.06,.12,IRIS,0);
   return true;
 }
 if(k==='mill'||k==='wheel'){
   const wind=k==='mill',spin=wind?6:9,n=wind?7:12;
   disk(R*.145,3.21,3.48,INK,.11);
   for(let j=0;j<n;j++){
     const az=tau*j/n;
     inlay('vane',(x,y,z)=>pos(R*x*(wind?1:.69),R*y,(wind?3.14:2.9)+z*3.07,az),panel,spin);
     if(!wind)box(az,0,R*.89,R*.098,R*.232,4.25,2.6,IVORY,.02,spin);
   }
   if(wind)orbit(R*.69,3.37,.027*R,GOLD,spin);
   else for(const z of [1.62,4.18]){
     orbit(R*.98,z,.088*R,GOLD,spin);orbit(R*.80,z,.085*R,INK,spin);
     for(let j=0;j<8;j++)box(tau*j/8,0,R*.42,.24,R*.84,z+.05,.14,GOLD,.02,spin);
   }
   const d=wind?3.89:4.31;
   disk(R*.18,d,d-3.02,GOLD,.03);disk(R*.12,d+.17,.23,STAR,.19);
   return true;
 }
 if(k==='balcony'){
   const n=14,point=(i,z,h)=>pos(R*Math.sin(i*Math.PI/n-Math.PI/2),h,z*(.31+.69*Math.sin(i*Math.PI/n)));
   for(let i=0;i<n;i++){
     const rose=.89+.11*(i%2),next=.89+.11*((i+1)%2);
     const ribbon=(y,h,d,k)=>panel(k,[point(i,rose*d,y),point(i+1,next*d,y),point(i+1,next*d,y+h),point(i,rose*d,y+h)],.05);
     panel(IVORY,[point(i,0,0),point(i+1,0,0),point(i+1,next*4,0),point(i,rose*4,0)],.11);
     panel(PALE,[point(i,rose*4,-.31),point(i+1,next*4,-.31),point(i+1,0,-1.45),point(i,0,-1.45)],.07);
     ribbon(-.33,.33,4,GOLD);ribbon(.35,.13,3.91,PALE);ribbon(1.87,.21,3.91,GOLD);
     const j=i+.094;
     panel(IVORY,[point(i,rose*3.91,0),point(j,rose*3.91,0),point(j,rose*3.91,2),point(i,rose*3.91,2)],.04);
   }
   for(const sign of [-1,1]){
     block(sign*R,1,.61,.17,2.14,1.26,GOLD);
     place('lotus',sign*R*.78,2.19,2.76,.43);
   }
   return true;
 }
 if(k==='awning'){
   // Nine folded leaves form a single scalloped fan. Their shared stems sit
   // flush against the glass and the tips project towards the garden.
   for(let j=0;j<9;j++){
     const leaf=(u,t)=>{
       const x=(j+u)/9*2-1, height=(1-Math.abs(u*2-1));
       return pos(x*R*(.84+.16*t),.21-.79*t-.39*t*t+.17*height-.28*x*x,
         -.15+t*(3.29-.58*x*x+.39*height));
     };
     for(let i=0;i<4;i++){
       const a=i*.25,b=a+.25;
       for(const [l,r] of [[0,.5],[.5,1]])
         panel(j%2?GLAZE:LEAF,[leaf(l,a),leaf(r,a),leaf(r,b),leaf(l,b)],.07);
       panel(PALE,[leaf(.431,a),leaf(.56,a),leaf(.56,b),leaf(.431,b)].map(([x,y,z])=>[x,y+.046,z]),.06);
     }
   }
   for(const sign of [-1,1])place('lantern',sign*.885*R,-1.31,2.89,.41);
   return true;
 }
 if(k==='chimney'||k==='fireplace'){
   const h=f.wall+f.roof*.69+2.5*q,lo=k==='chimney'?f.wall*.56:-.54,z=k==='chimney'?-.66:.49;
   lancet(lo,h-lo,R,R*.62,IVORY,z,8);
   for(let i=0;i<8;i++){
     const a=tau*i/8;
     const at=(angle,y,d)=>pos(Math.sin(angle)*d,y,z+Math.cos(angle)*d);
     panel(GOLD,[at(a-.06,lo,R+.06),at(a+.06,lo,R+.06),at(a+.075,h,R*.64),at(a-.075,h,R*.64)],.05);
   }
   lancet(h-.88,.96,R*.68,R*.93,GLAZE,z,8);
   lancet(h,.37,R*.97,R*.89,GOLD,z,8);
   place('lotus',0,h+.23,z,R*.94);
   if(k==='fireplace')place('lantern',0,4.1,z+R,1.11);
   return true;
 }
 if(k==='garden'){
   const w=f.type==='round'?R*.69:R,d=f.type==='round'?w:f.d*.79;
   for(const sign of [-1,1]){
     block(0,.42,sign*d,w*1.89,.77,1.51,IVORY);
     block(0,.81,sign*d,w*1.93,.19,1.57,GOLD);
     const n=Math.min(10,Math.ceil(w));
     for(let i=0;i<n;i++){
       const x=w*(1.61*i/Math.max(1,n-1)-.805);
       for(const dir of [-1,1])box(dir*.42,x*Math.cos(.42)-dir*.51,1.36*Math.cos(.42)+x*Math.sin(dir*.42),.59,1.22,sign*d+.22,.72,LEAF,.09);
       block(x,1.76+.18*Math.cos(i*2),sign*d,.51,.56,.52,i%2?IRIS:STAR);
     }
   }
   for(let j=0;j<9;j++)block(0,.08,(j-4)*d*.15,3.4,.15,d*.14,IVORY,.05);
   lancet(.18,.42,2.12,1.97,GOLD);
   place('lotus',0,.69,0,1.93);
   return true;
 }
 if(k==='watch'||k==='belfry'||k==='spire'){
   const h=(k==='watch'?11:8)*q;
   lancet(-.28,h+.28,R,R*.9,IVORY);
   for(let i=0;i<8;i++){
     const a=i*tau/8;
     const at=(u,v,d)=>pos(R*Math.sin(a)+(d*Math.sin(a)+u*Math.cos(a)),v,R*Math.cos(a)+d*Math.cos(a)-u*Math.sin(a));
     for(const [w,m] of [[.57,GOLD],[.44,INK]]){
       const d=m===INK?.09:.05;
       const pt=(x,y)=>at(x*R*.28,y*h,d);
       panel(m,[pt(-w,.22),pt(w,.22),pt(w,.72),pt(-w,.72)],.04);
       panel(m,[pt(-w,.72),pt(w,.72),pt(0,.91),pt(0,.91)],.06);
     }
   }
   lancet(h-.43,.83,R*.94,R*1.11,GOLD);
   if(k==='watch'){
     for(let i=0;i<8;i++){
       const a=i*tau/8;
       inlay('crest',(x,y,z)=>pos((R+.52*z)*Math.sin(a)+x*Math.cos(a),h+1.12+y,(R+.52*z)*Math.cos(a)-x*Math.sin(a)),panel);
     }
     turret(h+.22,R*1.58,R*1.09);
   }else if(k==='belfry'){
     lancet(h,R*2.06,R*.97,R*.91,IVORY);
     disk(R*.92,R+.16,.63,GOLD,.13);disk(R*.826,R+.29,.22,INK,.07);
     for(let i=0;i<12;i++){
       const a=i*tau/12;
       box(a,-(h+R)*Math.sin(a),(h+R)*Math.cos(a)+R*.65,.138,R*.24,R+.43,.15,i%3?GOLD:STAR,.08);
     }
     box(0,0,R*.18,.19,R*.49,R+.54,.15,GOLD,.18,7);
     box(0,0,R*.35,.12,R*.72,R+.59,.18,STAR,.17,8);
     turret(h+2*R,R*1.84,R*1.21);
   }else turret(h+.22,R*2.81,R*1.19);
   return true;
 }
 return false;
}

// Called after the shared stair flight and floor have been built. Keeping the
// walkable surface unmodified gives picking, clipping and collision one outline.
export function grovePorch({mount:m,pos,panel,box}){
 const {radius:R,depth:D,item:{kind:k}}=m;
 const block=(x,y,z,w,h,d,kind=IVORY)=>box(0,x,y,w,h,z+d/2,d,kind,.05);
 for(const x of [-R+.28,R-.28]){
   block(x,-.21,D/2,.58,.26,D+.25,GOLD);
   if(k==='dock'||k==='terrace'){
     for(const z of [.57,D-.5]){
       block(x,.61,z,.42,1.53,.44);
       inlay('lantern',(u,v,w)=>pos(x+.66*u,2.11+.66*v,z+.66*w),panel);
     }
     if(k==='terrace'){
       block(x,1.55,D/2,.26,.18,D,GOLD);
       for(let i=1;i<=6;i++)block(x,.75,D*i/7,.17,1.58,.18);
     }
   }
 }
 if(k==='dock'||k==='terrace')return;
 const h=8.5;
 for(const x of [-R+.47,R-.47])for(const z of [.57,D-.58])
   inlay('column',(u,v,w)=>pos(x+u*.58,h*v*.1,z+w*.58),panel);
 for(const z of [.54,D-.56]){
   block(0,h+.19,z,R*2,.42,.56,PALE);
   for(const sign of [-1,1]){
     const arc=t=>pos(sign*(R-.51)*(1-t*t),h-2.48+2.39*t,z);
     for(let i=0;i<8;i++){
       const a=arc(i/8),b=arc((i+1)/8);
       panel(GOLD,[a,b,[b[0],b[1]+.34,b[2]],[a[0],a[1]+.34,a[2]]],.1);
     }
   }
 }
 for(const x of [-R+.52,R-.52])block(x,h+.18,D/2,.48,.38,D,GOLD);
 if(k==='pergola'){
   for(let i=0;i<9;i++){
     const z=(i+.3)*D/8.6;block(0,h+.5,z,2*R+.62,.39,.36,INK);
     for(let j=0;j<5;j++){
       const x=R*(j*.48-.96)+.19*Math.sin(i*11);
       block(x,h+.72,z,.94,.38,.89,LEAF);
       if(Math.abs(x)>R*.67)block(x,h-.25,z,.42,.9+.45*Math.cos(i+j),.43,IRIS);
     }
   }
   return;
 }
 const radius=R+.65,span=D/2+.69;
 for(let j=0;j<4;j++){
   const pt=(i,t)=>pos((i===0||i===3?-1:1)*radius*(1-t),h+.34+4.62*t*t,D/2+(i<2?1:-1)*span*(1-t));
   for(let i=0;i<7;i++){
     const a=i/7,b=(i+1)/7,l=(j+1)%4;
     panel(GLAZE,[pt(j,a),pt(l,a),pt(l,b),pt(j,b)],.05);
     const lift=p=>[p[0]+(j<2?.21:-.21),p[1]+.152,p[2]];
     panel(PALE,[pt(j,a),lift(pt(j,a)),lift(pt(j,b)),pt(j,b)],.08);
   }
 }
 inlay(k==='arcade'?'lotus':'spire',(x,y,z)=>pos(x*.74,h+4.93+y*.74,D/2+z*.74),panel);
}
