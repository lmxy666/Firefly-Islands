import {pillars,arch} from './yun-topography.js';
import {yunOld,peaks,noise,outlineAt,falls,waterfallLip,soft} from './yun-map.js';
const {PI:pi,sin,cos,max}=Math,tau=pi*2;
const karst=[.385,.503,.542],pewter=[.503,.595,.641],mica=[.58,.65,.70];
const leaf=[.257,.519,.326],fern=[.132,.364,.254];
// Outward normals on clockwise (screen space) shores, with flat facets.
function band(g,a,b,tint,seed,kind=17.36,shelf=false){
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;
    const tone=.09*(noise(i*5.91+seed)-.5);
    const moss=shelf&&.61*sin(i*.77+seed*2.31)+.39*noise(i+seed)>.452;
    g.face([a[i],a[j],b[j],b[i]],moss?fern:tint,moss?17.46:kind,tone);
  }
}
export function pinnacle(g,x,y,z,rise,r,seed,colour=pewter){
  const n=8,a=seed*1.71,dx=sin(a)*.2*r,dz=cos(a)*.3*r;
  const ring=(h,w,q=0)=>Array.from({length:n},(_,i)=>{
    const t=a+tau*i/n,k=r*w*(.81+.38*noise(seed+i));
    return [x+cos(t)*k+dx*h,y+h*rise+q*r*noise(seed+i+38),z+sin(t)*k*.89+dz*h];
  });
  let prev=ring(-.65,.09);
  for(const [i,[h,w,q]] of [[-.21,.79,.26],[.42,1.03,.22],[.87,.75,.21],[1,.51,.14],[1.029,.036,0]].entries()){
    const cur=ring(h,w,q);
    band(g,cur,prev,i===4?leaf:colour,a+i,i===4?17.47:17.36);prev=cur;
  }
}
export function massifs(g,terrain){
  for(const p of peaks){
    const k=p.id*412,pts=p.ring,base=p.y;
    const spills=falls.filter(f=>f[0]===p.id).map(f=>[f[1],waterfallLip(f),f[3]]);
    function height(x,z){
      let d=0;
      for(const [u,v,r] of spills)d=Math.max(d,1-soft(r*.63,r*1.135,Math.hypot(x-u,(z-v)*.51)));
      return terrain.height(x,z)-d*3.65;
    }
    const rims=pts.map(([x,z],i)=>{
      const a=tau*i/pts.length,inside=outlineAt(p,a,.976);
      return {x,z,a,h:height(x,z),inside,y:height(...inside),rib:cos(7*a+p.phase)*.055+.021*sin(17*a)+.034*noise(i+32)};
    });
    // Put the rim just inside the clipped mesh. Every island gets its own
    // tapering underside; there is no floor between the bridge endpoints.
    let prev=rims.map(({inside:[x,z],y})=>[x,y-.53,z]);
    const steps=[[1.004,.17,1],[1.016,3,2],[.994,6,3],[.963,13,6],[.97,23,5],[.805,41,11],[.607,62,15],[.441,82,16],[.246,106,19],[.002,147,2]];
    for(const [j,[r,d,h]] of steps.entries()){
      const next=rims.map(({x,z,h:y,rib,a},i)=>{
        const v=noise(i+71*k+13*j);
        const f=r+(j<2?.003:(j===2?.09:.79))*rib+max(j-3,0)*.004*(v-.45);
        return [p.x+(x-p.x)*f+max(0,j-4)*.85*sin(k),y-d-h*v+Math.min(j,3)*.56*sin(5*a),p.z+(z-p.z)*f];
      });
      band(g,prev,next,j===0?leaf:j===1?fern:j<3?pewter:j%3?karst:mica,k+j,j<2?17.47:17.36);
      prev=next;
    }
    // Outcrops, hanging roots and tiny pieces of talus break the outline.
    for(let i=0;i<47;i++){
      const a=i*tau/47+.018*sin(i*17),b=i+62*k,r=noise(b+1),d=noise(b+3);
      const [x,z]=outlineAt(p,a,.912+r*.045),h=terrain.height(x,z);
      if(spills.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+13))continue;
      const v=4+d*7,t=8+r*38;
      pinnacle(g,x,h-7-t,z,t,v,b,i%3?karst:pewter);
      if(i%2===1){
        const [u,w]=outlineAt(p,a,1.001);
        const y=terrain.height(u,w)+.27;
        for(let j=0;j<3;j++){
          const s=(j-1)*1.17,l=4+noise(k+i+j*71)*15;
          const line=[[u-s*sin(a),y-.5,w+s*cos(a),.32],[u+2.5*cos(a)-s*sin(a),y-4,w+2.5*sin(a)+s*cos(a),.38],[u+3.9*cos(a)-s*sin(a),y-l,w+3.9*sin(a)+s*cos(a),.025]];
          g.tube(line,j%2?fern:leaf,17.46,4);
        }
      }
    }
    for(let i=0;i<8;i++){
      const [x,z]=outlineAt(p,2.4*i+k,1.1+noise(k+i)*.15);
      pinnacle(g,x,base-45-noise(i+37)*51,z,3+8*noise(k+7+i),1.8+3.9*noise(i+33+k),k+i);
    }
  }
}

// Detached fingers of weathered rock. Each peak has a distinct profile and
// a lean. Build ledges at different heights rather than a ring of equal cones.
export const ridgeSurvey=!yunOld?pillars:[
  [214,-44,189,24],[235,-42,230,25],[340,-56,208,26],[370,-53,161,23],
  [407,-12,149,16],[181,29,106,12],[237,7,120,14],[31,11,113,18],
  [-54,96,78,18],[-17,39,162,26],[595,11,110,18],[695,1,183,27],
  [657,29,139,23],[743,146,96,16],[728,198,115,13],[639,243,59,10],
  [484,240,70,12],[451,222,48,10],[166,206,75,9],[147,228,38,10],
  [-18,235,65,13],[-102,248,127,18],[-89,387,87,17],[24,405,35,8],
  [201,410,27,11],[449,382,47,11],[713,300,72,14],[756,521,73,16],
  [697,550,22,11],[674,595,18,8],[223,599,23,12],[-71,503,43,13]
];
const spruce=[.128,.375,.304],lichen=[.268,.533,.351];
function ledgePine(g,x,y,z,q,k){
  const a=k*.82,s=sin(a),c=cos(a);
  const spread=.92+noise(k*13)*.61;
  const at=(u,h,v,r)=>[x+q*(u*c-v*s),y+h*q,z+q*(u*s+v*c),r*q];
  const bark=[.299,.204,.202];
  g.tube([at(0,-.31,0,.076),at(.11,.31,0,.077),at(.43,.58,.04,.044),at(.36,1,.1,.02)],bark,17.11,5);
  for(let i=0;i<4;i++){
    const j=i===3?.38:.33+cos(i*2.4)*.44,t=i===3?.1:.055+sin(i*2.4)*.4,v=i===3?.98:.64+i*.065;
    const r=(i===3?.32:.26+.14*noise(k+i))*spread;
    if(i<3)g.tube([at(.37,.52,0,.036),at(j,v,t,.019)],bark,17.11,4);
    const ring=(h,d)=>Array.from({length:7},(_,o)=>at(j+r*d*cos(tau*o/7),h+.041*noise(k+o*i),t+r*d*.73*sin(tau*o/7)).slice(0,3));
    const b=ring(v,1),l=ring(v-.08,.15),u=ring(v+.113,.44);
    band(g,b,l,spruce,k,17.46);band(g,u,b,i===3||i===1?lichen:spruce,k+i,17.46);
    const crown=ring(v+.116,.027);
    band(g,crown,u,lichen,k+i*2,17.46);
    if(q>14){
      const off=(i+k)*2.717;
      const cap=(a,v,w,dy)=>at(j+r*(.65*cos(off)+w*cos(a)),v+dy,t+r*.69*(.65*sin(off)+w*sin(a))).slice(0,3);
      const ring2=(s,h)=>Array.from({length:6},(_,i)=>cap(tau*i/6,v,s,h+.05*noise(i+k+off)));
      const edge=ring2(.55,-.056);
      band(g,edge,ring2(.15,-.119),spruce,k,17.46);
      band(g,ring2(.025,.057),edge,fern,k+i,17.46);
    }
  }
}
export function column(g,x,z,high,r,k,hero=false,spur=false){
  const base=high-(spur?r*(3.65+2*noise(k)):hero?Math.min(252,92+high*.6):Math.min(212,r*4+high*.5+36));
  const n=hero?17:9,shift=(noise(k*43)-.5)*.93;
  const narrowing=.55+.69*noise(k+47),ledge=.32+.68*noise(451+k);
  const dx=.62*r*cos(4.7*k),dz=.48*r*sin(3.2*k);
  const ring=(t,radius,variation)=>{
    const ring=[];
    for(let j=0;j<n;j++){
      const a=tau*j/n+.15*k;
      const rib=.76+.33*noise(k+j)+.125*sin(3*a+t)+.195*noise(k+j*13+Math.floor(4*t));
      const taper=hero?1+(narrowing-1)*soft(.66,.99,t):1;
      const u=cos(a)*radius*r*rib*taper,v=sin(a)*radius*r*.82*rib*taper;
      ring.push([x+u+dx*t,base+(high-base)*t+variation*r*(noise(8*k+j)-.34+shift*cos(a)),z+v+dz*t]);
    }
    return ring;
  };
  let prev=ring(0,.012,.05);
  const crag=[.344+.113*noise(k),.473+.098*noise(8+k),.517+.104*noise(k+3)];
  const rows=hero?[[.13,.42,.23],[.33,.76,.22],[.57,1,.46],[.72+.07*ledge,.87,.39],[.745+.07*ledge,.73,.4],
    [.907,.744,.27],[.953,.69,.24],[.965,.56,.235],[1,.39,.17],[1.012,.001,.02]]:
    [[.23,.4,.23],[.61,.91,.4],[.89,.82,.32],[1,.52,.108],[1.02,.003,.045]];
  for(let i=0;i<rows.length;i++){
    const a=rows[i],next=ring(...a),top=i===rows.length-1;
    const shelf=hero&&(i===4||i===7);
    const cap=top&&(!hero||narrowing>.64);
    band(g,next,prev,cap?lichen:crag,k+i,cap?17.46:17.36,shelf);
    prev=next;
  }
  if(hero?narrowing>.72:noise(k+18)>.85){
    const size=Math.min(23,r*(.55+.63*noise(k+7)));
    ledgePine(g,x+dx,high+r*.01,z+dz,size,k);
    if(hero&&narrowing>1&&r>14)ledgePine(g,x+dx+.23*r,high-.023*r,z+dz-.101*r,size*.48,k+114);
  }
}
export function ridgelines(g,terrain){
  summitMoon(g);
  const pass=(x,z,r)=>terrain.edge(x,z)<-r*.38;
  for(const [i,[x,z,H,w]] of ridgeSurvey.entries()){
    const seed=i*973+384;
    column(g,x,z,H,w,seed,true);
    for(let j=0;j<(w>20?5:2);j++){
      const a=j*2.39+i,r=w*(.65+noise(seed+j)*.62),b=w*(.32+.31*noise(seed+j+87));
      const u=x+r*cos(a),v=z+r*sin(a)*.84;
      if(!pass(u,v,b)||i<=3&&u>skyArch[0]-42&&u<skyArch[0]+43)continue;
      column(g,u,v,H*(.34+.58*noise(seed+j+88)),b,seed+j+81);
    }
  }
  // Hanging gardens are kept below the living, editable shoreline. They
  // silhouette the cliff instead of blocking the footpaths on top of it.
  for(const p of peaks)for(let j=0;j<16;j++){
    const k=j+p.id*123,a=tau*j/16+.13*sin(k+8);
    const [x,z]=outlineAt(p,a,1.017);
    if(falls.some(s=>Math.hypot(s[1]-x,waterfallLip(s)-z)<s[3]+9))continue;
    const h=terrain.height(x,z)-11-29*noise(k+72),r=5.1+9*noise(k+17);
    column(g,x,z,h,r,201+k,false,true);
    if(j%2===1)ledgePine(g,x,h-.67,z,r*(.85+.72*noise(k+41)),k);
    for(let u=0;u<3;u++){
      const t=k*3+u,d=a+u*2.06,L=8+noise(t+10)*29;
      const m=x+cos(d)*r*.42,n=z+sin(d)*r*.36;
      g.tube([[m,h+1,n,.72],[m+2*cos(d),h-4,n+2*sin(d),.96],
        [m+4*cos(d),h-.58*L,n+4*sin(d),.42],[m+5*cos(d),h-L,n+4*sin(d),.024]],u===1?lichen:fern,17.46,4);
    }
  }
}

// Bands of mist drift along the valley walls below the inhabited terraces.
// They share the sun, weather and shadow-pass switches with the real sky.
export function mistBelts(game){
  const T=game.THREE,p=[],s=[],a=[],indices=[],u=[];
  for(const [k,f] of peaks.entries())for(let j=0;j<12;j++){
    const i=k*124+j,t=j*2.4+f.phase;
    const [x,z]=outlineAt(f,t,1.04+.19*noise(i+912));
    const h=f.y-18-58*noise(i+82),w=79+163*noise(i+147),d=8+21*noise(i+221),b=p.length/3;
    for(const [l,m] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(x,h,z);s.push(l*w,m*d);a.push(i);u.push(l,m);
    }
    indices.push(b,b+1,b+2,b,b+2,b+3);
  }
  const g=new T.BufferGeometry();g.setIndex(indices);
  for(const [id,v,n] of [['position',p,3],['aSpan',s,2],['aSeed',a,1],['uv',u,2]])
    g.setAttribute(id,new T.Float32BufferAttribute(v,n));
  const mat=new T.ShaderMaterial({uniforms:{...game.light.uniforms,...game.light.atmosphere},transparent:true,depthWrite:false,
    vertexShader:`
    attribute vec2 aSpan;
    attribute float aSeed;
    varying vec2 vP;
    varying float vSeed,vFade;
    uniform float uTime,uPass;
    void main(){
      vSeed=aSeed;vP=uv;
      vec3 p=position+vec3(31.*sin(.058*uTime+aSeed),4.1*sin(.13*uTime+aSeed),0.);
      vec4 q=modelViewMatrix*vec4(p,1.);
      vFade=isOrthographic?.94:smoothstep(10.,138.,-q.z);
      q.xy+=.57*aSpan;
      gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*q;
    }`,
    fragmentShader:`
    varying vec2 vP;varying float vSeed,vFade;
    uniform float uTime;
    uniform vec4 weather;uniform vec3 solar;
    uniform highp sampler3D cloudField;
    void main(){
      vec2 q=vP;
      vec4 n=texture(cloudField,vec3(q.x*.51+.013*uTime+vSeed*.36,q.y*.092,vSeed+.009*uTime));
      q.y+=.63*(n.r-.5);
      float alpha=pow(max(0.,1.-dot(q,q)),1.49)*vFade*(.27+.37*n.r+.21*n.b);
      float warm=(1.-smoothstep(.08,.56,solar.y))*weather.w;
      vec3 pearl=mix(vec3(.737,.89,1.),vec3(1.,.789,.61),warm);
      gl_FragColor=vec4(mix(vec3(.165,.275,.54),pearl,weather.w),alpha);
    }`});
  const m=new T.Mesh(g,mat);m.name='云腰 · 流岚';m.renderOrder=6;m.frustumCulled=false;
  game.scene.add(m);
}
// A wind-carved opening frames the bronze bell north of the palace. Each
// arch rib follows the seam in the limestone and cuts all the way through.
export const skyArch=!yunOld?arch:[287,-49,229,45];
export function summitMoon(g,[x,z,y0]=skyArch){
  const at=(u,y,v,r)=>[x+u+.16*v,y+y0-229,z+v-.16*u,r];
  let last;
  for(let i=0;i<=24;i++){
    const t=pi*i/24,u=-51*cos(t),y=155+63*sin(t),size=14.5+1.7*cos(9*t)+noise(i+47)*3.75;
    const side=[];
    for(let j=0;j<14;j++){
      const a=tau*j/14,d=size*(.75+noise(54*i+j)*.31);
      side.push(at(u-d*cos(a)*cos(t),y+d*cos(a)*sin(t)+noise(71*i+j)*4,19*sin(a)+4*sin(3*t)).slice(0,3));
    }
    if(last)band(g,side,last,i%5?karst:pewter,12*i,17.376);
    if(i>4&&i<20&&i%3===0){
      const [a,b,c]=side[2];
      pinnacle(g,a,b-1.6,c,3.4+6*noise(i),4+6*noise(8*i),54*i);
      if(i===9||i===18)ledgePine(g,a,b+7,c,8.6,i+114);
    }
    last=side;
  }
  // The two mounting chains have a separate crosshead and a jade clapper.
  const gilt=[1.07,.693,.211],bronze=[.407,.242,.164],jade=[.497,.917,.835];
  const bell=(a,b,r,s,dye,k=17.21)=>g.tube([at(0,a,3,r),at(0,b,3,s)],dye,k,16);
  const oxidised=[.167,.426,.39],shadow=[.172,.232,.238];
  for(const sign of [-1,1]){
    g.tube([at(sign*15,218,1,.77),at(sign*8.8,193.4,3,.65),at(0,187,3,.99)],bronze,17.11,6);
    // Paired handles describe two curled clouds in gilt wire. Both rise
    // to a real clevis instead of ending in mid-air below the stone.
    g.tube([[0,190,1.08],[4.06,195.5,.87],[7.62,196.75,.82],[10.12,194.68,.84],
      [9,191.76,.69],[6.64,191.79,.54],[6.56,193.86,.48],[7.66,193.84,.17]]
      .map(([u,h,r])=>at(u*sign,h,3.77,r)),gilt,17.21,7);
    g.tube([at(sign*5.33,185.4,3,.84),at(sign*8.66,191.5,3.84,.73)],oxidised,17.21,8);
    for(let i=0;i<4;i++){
      const p=at(sign*(9.76+i*1.02),197.4+i*4,2.7-.32*i,1);
      g.gem(...p.slice(0,3),.97,1.58,gilt,17.21);
    }
  }
  bell(219,197,1.41,1.01,shadow);
  for(let y=196;y<208;y+=3.5)bell(y+1.53,y,1.7,1.8,gilt);
  bell(197.1,187,1.31,1.14,gilt);
  bell(191,188,3.2,4.1,gilt);
  bell(188,184,3.3,8.52,bronze);
  bell(185.7,183.4,7.67,9.02,gilt);
  bell(184,172,8.5,10.54,oxidised);
  bell(179.83,179.21,9.41,9.53,gilt);
  bell(178.94,176.41,9.54,9.94,shadow);
  bell(176.41,175.68,10.02,10.18,gilt);
  bell(174.09,173.49,10.48,10.61,gilt);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const around=(ang,y,r,t)=>[x+cos(ang)*r+.48,y,z+sin(ang)*r+3,t];
    for(let j=0;j<3;j++)
      g.gem(...around(a+.138*(j-1),181.66,9.02,0).slice(0,3),j===1?.731:.49,j===1?2.25:1.54,j===1?gilt:bronze,17.21);
    const p=(t,v)=>around(a+t,177.71+v,9.95-.17*v,.186);
    g.tube([p(-.233,0),p(-.08,.18),p(0,.91),p(.08,.18),p(.233,0)],gilt,17.21,5);
    g.tube([p(-.233,0),p(-.08,-.18),p(0,-.91),p(.08,-.18),p(.233,0)],gilt,17.21,5);
    g.gem(...p(0,0).slice(0,3),.38,.76,jade,17.42);
  }
  bell(173,170,10.45,13.23,gilt);
  bell(170.94,170.19,12.69,13.37,shadow);
  bell(170.21,169.42,13.49,13.16,gilt);
  bell(169.45,169,13.23,12.93,bronze);
  bell(169,169.05,12.9,.001,bronze);
  bell(169,164,1,1,gilt);
  bell(165.6,164.53,2.76,1.52,gilt);
  bell(165,161,1.39,4.3,jade,17.42);
  bell(161,154,4.3,.02,jade,17.42);
  for(let i=-1;i<=1;i++)g.tube([at(i*1.2,155,3,.68),at(i*1.6,149,3,.73),
    at(i*2.7+1.7,143+i*2,4,.35)],[.887,.156,.063],17.11,5);
}
