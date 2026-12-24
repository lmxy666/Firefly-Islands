// Moored sailboats. Coordinates are relative to the waterline. Retire the
// whole boat if a brush fills the lake or puts a crossing through its berth.
import {marble,brass,gilt,lapis,patina,orchid,moon} from './selene-craft.js';
const {sin,cos,PI,abs}=Math,kind=17.875;
const ash=[.543,.334,.219],peacock=[.071,.318,.36];
const berths=[
  [248,295,.41,1.17,patina],[368,295,2.59,1.06,lapis],
  [132,270,-.19,.84,orchid],[518,259,3.42,.72,patina]
];

export function skiffs(g,terrain){
  const {water,bridges}=terrain;
  for(const [index,[x,z,yaw,size,color]] of berths.entries()){
    const y=water.levelAt(x,z);
    if(!Number.isFinite(y)||water.at(x,z)>-4)continue;
    const a=cos(yaw),b=sin(yaw);
    const p=(u,h,v,r=0)=>[x+size*(u*a-b*v),y+h*size,z+size*(u*b+v*a),r*size];
    let clear=true;
    for(let u=-10;u<=10;u+=2)for(const v of [-3,0,3]){
      const [tx,,tz]=p(u,0,v);
      if(water.at(tx,tz)>-1.1||abs(water.levelAt(tx,tz)-y)>.84||bridges?.sample(tx,tz))clear=false;
    }
    if(!clear)continue;
    const start=g.quads.length,trim=(pts,dye=brass,n=5)=>g.tube(pts,dye,kind,n);
    const patch=(pts,dye,tone)=>g.face(pts.map(q=>q.slice(0,3)),dye,kind,tone);
    const loop=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
    // A double-ended hull with a gently rising sheer and a hollow cockpit.
    const side=(s,t,level=.0,r=.113)=>{
      const k=2*t-1;
      return p(k*(9.6+.92*level),-1.02+2.72*level+(1.32+.69*t)*k**4,
        s*(1.46+1.48*level)*(.036+.964*sin(PI*t)**.82),r);
    };
    for(const s of [-1,1]){
      for(let i=0;i<14;i++){
        const a=i/14,b=(i+1)/14,q=(t,h)=>side(s,t,h);
        for(const [u,v,dye] of [[0,.48,lapis],[.48,.76,peacock],[.76,.89,gilt],[.89,1,color]]){
          patch([q(a,u),q(b,u),q(b,v),q(a,v)],dye);
        }
        if(s>0)patch([q(a,1),q(b,1),side(-s,b,1),side(-s,a,1)],ash);
      }
      trim(loop(14,t=>side(s,t,1,.154)),gilt);
      g.curl(p(6.5,2,1.85*s,.19),p(11,2.51,.7*s,.37),p(9.51,5,.34*s,.42),p(11.75,5.24,.12*s,.05),brass,kind);
      g.curl(p(-6,2,1.92*s,.19),p(-11,3.6,.7*s,.4),p(-9.5,5.1,.53*s,.28),p(-8.35,5.24,.1*s,.07),gilt,kind);
    }
    trim([p(-1,1,0,.3),p(-.42,9,0,.21),p(1.12,16.94,0,.11)],ash,7);
    trim([p(-8,3.94,.39,.13),p(8,4.64,.39,.11)],gilt);
    trim([p(10.14,3.31,0,.064),p(1,16.84,0,.052),p(-10,3.16,0,.055)],marble,4);
    // Curved split leaf sails are sewn in tapered gores. A narrow stripe
    // follows each outer edge, with a small gold diamond inset at its foot.
    for(const s of [-1,1]){
      const sail=(t,w,r=.071)=>{
        const swell=sin(t*PI),span=(s<0?7.13:7.74)*(1-t)+swell*(s<0?2.49:-.82)+.19;
        return p(-.64+1.66*t+s*(.47+span*w)-.4*swell,
          4.24+11.9*t+s*.35*w*(1-t)+1.08*w*w*(1-t),
          .32+1.93*sin(w*PI)*(1-t)+swell*.66,r);
      };
      const seams=[0,.09,.31,.53,.75,.823,.938,1];
      for(let j=0;j<seams.length-1;j++)for(let i=0;i<8;i++){
        const t=i/8,h=(i+1)/8,u=seams[j],v=seams[j+1];
        const dye=j===5||j===0?color:j===6?gilt:marble;
        patch([sail(t,u),sail(t,v),sail(h,v),sail(h,u)],dye,.046*(j%2));
      }
      trim(loop(9,t=>sail(t,1)),brass,4);
      trim(loop(8,w=>sail(0,w)),brass,4);
      const gem=(t,w)=>{const q=sail(t,w);q[0]-=.07*b;q[2]+=.07*a;return q;};
      patch([gem(.17,.45),gem(.31,.286),gem(.53,.45),gem(.31,.638)],brass);
      patch([gem(.22,.45),gem(.31,.35),gem(.458,.45),gem(.31,.564)],color,.05);
    }
    const mast=p(1.1,17,0);
    g.gem(...mast.slice(0,3),.58*size,2.28*size,moon,kind);
    patch([p(1.1,16.9,0),p(-2,17.6,.37),p(-5.9,16.4,1),p(1,15.94,0)],color);
    for(let j=start;j<g.quads.length;j++)g.quads[j].pivot=[x,z,0,index*2.4];
  }
}
