import {fade,toss,moonUp} from './night-map.js';
import {moonPassages} from './night-route.js';
import {joinery,arch,roseWindow,ironTorch,needle,ash,bone,plinth,slate,lead,merlot,claret,brass,candle,opal,ruby,shade,PAVER,BROCADE,IRON,STONE,GOLD,VOTIVE,ROSE,ROCK,PANE} from './night-masonry.js';
const {abs,sin,cos,min,max,PI,ceil}=Math,tau=2*PI;
const point=(x,y,z)=>[x,y,z];
function chain(ink,site,p,tint){
  const len=p.len,n=ceil(len/2.19),w=p.width;
  const at=(x,y,z)=>[x,y+p.grade(z)-p.base,z];
  const J=joinery(ink,at);
  for(let i=0;i<n;i++){
    const l=len/n,z=(i+.5)*l;
    J.box(0,-1.27,z,2*w,1.265,l+.009,plinth,STONE);
    const x0=w-.77,v=z+l*.5,u=z-l*.5;
    ink([at(-x0,.031,v),at(x0,.031,v),at(x0,.031,u),at(-x0,.031,u)],ash,PAVER,0,
      [[0,i+1],[3.5,i+1],[3.5,i],[0,i]]);
    for(const s of [-1,1]){
      J.box(s*(w-1.23),.019,z,.114,.058,l,tint,VOTIVE);
      J.box(s*(w-1.41),.037,z,.082,.034,l,brass,GOLD);
      J.box(s*(w-.41),-1.68,z,.842,2.19,l+.11,lead,IRON);
      J.box(s*(w-.41),.53,z,.33,.181,l,brass,GOLD);
      J.box(s*(w-.41),2.18,z,.26,.285,l,lead,IRON);
      J.box(s*(w-.41),2.463,z,.292,.062,l,brass,GOLD);
      const middle=s*(w-.41);
      J.rod([[middle,1.456,u],[middle,2.19,z],[middle,1.456,v],
        [middle,.722,z],[middle,1.456,u]],.067,brass,GOLD);
      if(i%3===0){
        const x=s*(w-.41);
        J.post(x,.52,z,2.61,.47,plinth,6,.31,STONE);
        J.post(x,3.13,z,.22,.647,brass,6,.61,GOLD);
        if(i%9===0)ironTorch(J,x,3.35,z,1.06,tint);
        else J.post(x,3.35,z,1.43,.36,lead,6,.02,IRON);
      }
      // The gilded chain and inlaid chevron remain visible in the fog.
      if(i%4===0){
        J.rod([[s*1.93,.118,z-.86],[0,.118,z+.48]],.112,brass,GOLD);
        J.rod([[s*(w-.61),-.82,z],[0,-4.51,z]],.46,lead,IRON);
      }
      const q=z/len;
      J.box(s*(w-.43),-1.18-2.53*sin(q*PI),z,.72,.78,l+.08,brass,GOLD);
    }
  }
}
// Both halls have a full-height walk-through opening at each end, choir
// stalls or cabinets against the walls, and a clear aisle between them.
function lanternSpire(ink,J,library,height,C,Q){
  // A leaded lantern, with one slender lancet on each facet.
  const r=library?4.57:5.49,y=height+9.27,h=library?6.09:7.51;
  J.post(0,y-3.03,0,3.38,r*1.12,plinth,8,r,STONE);
  J.post(0,y+.278,0,.53,r*1.138,bone,8,r*1.003,STONE);
  J.post(0,y+.654,0,h,r,ash,8,r,STONE);
  for(let f=0;f<8;f++){
    const a=tau*(f+.5)/8,sa=sin(a),ca=cos(a);
    const lens=(x,b,z)=>[x*ca+sa*(z+r*.924),y+b,-x*sa+ca*(z+r*.924)];
    const L=joinery(ink,lens),w=r*.388;
    L.box(0,1.1,.04,1.47*w,h-.748,.174,lead,IRON);
    for(const k of [-1,0,1]){
      const tint=k===0?candle:C;
      L.box(k*w*.459,1.62,.158,w*.345,h-(k===0?1.724:2.553),.121,shade(tint,.795),VOTIVE);
    }
    L.box(0,h*.617,.25,1.47*w,.133,.143,brass,GOLD);
    arch(ink,lens,0,h-1.256,.184,w*.749,1.713,.283,.204,bone,STONE,6);
    L.post(w*.936,0,.068,h+1.15,.292,plinth,4,.191,STONE);
    L.post(w*.935,h+1.08,.068,2.41,.369,brass,4,.035,GOLD);
  }
  const tip=y+h+.74,th=library?10.68:15.99;
  J.post(0,tip-.142,0,.31,r*1.119,brass,8,r*1.176,GOLD);
  J.post(0,tip+.161,0,th*.206,r*1.178,Q,8,r*.747,IRON);
  J.post(0,tip+th*.206,0,th*.794,r*.752,Q,8,.134,IRON);
  for(let i=0;i<8;i++){
    const a=tau*i/8,u=sin(a)*r,v=cos(a)*r;
    J.rod([[u*1.173,tip+.206,v*1.173],[u*.76,tip+th*.206,v*.76],[0,tip+th+.12,0]],.092,brass,GOLD);
  }
  J.post(0,tip+th-.634,0,3.74,.4,brass,6,.033,GOLD);
}
export function sanctum(ink,site,library){
  const {radius:r}=site,C=library?opal:ruby,Q=library?slate:merlot;
  const J=joinery(ink),n=32,at=(t,w,h)=>[w*cos(t),h,w*sin(t)];
  for(let j=0;j<n;j++){
    const a=tau*j/n,b=tau*(j+1)/n,t=(a+b)*.5;
    const band=(r0,r1,h0,h1,c,k)=>ink([at(a,r0,h0),at(b,r0,h0),at(b,r1,h1),at(a,r1,h1)],c,k);
    const flags=[at(a,.016,0),at(b,.016,0),at(b,r,0),at(a,r,0)];
    ink(flags,j%2?ash:shade(ash,1.064),PAVER,0,flags.map(([x,,z])=>[x*.377,z*.475]));
    band(r+.03,r+.13,.08,-2.1,bone,STONE);
    band(r-.2,r+.31,-.61,-1.14,brass,GOLD);
    band(r-.21,r-3,-2.1,-6.98,plinth,ROCK);
    band(r-3,.01,-6.98,-19.1,lead,ROCK);
    for(const rr of [r-1.82,r-4.1,8.79,9.35])band(rr,rr+.128,.075,.075,rr<r-2?brass:C,rr<r-2?GOLD:VOTIVE);
    if(abs(sin(t))>.392){
      band(r-1.23,r-.18,.06,.6,plinth,STONE);
      band(r-.37,r-.37,.43,2.1,ash,STONE);
      band(r-.94,r-.14,2.1,2.26,brass,GOLD);
      if(j%2===0){
        const [x,,z]=at(a,r-.6,0);
        J.post(x,0,z,3.43,.67,lead,6,.39,IRON);
        ironTorch(J,x,3.43,z,.84,C);
      }
    }
    if(j%2===0){
      const [x,,z]=at(t,r-2,0);
      const h=13+toss(j+site.radius)*18;
      J.post(x,-h,z,h-2.16,.034,plinth,6,3,ROCK);
      J.post(x,-h-1,z,2.53,.062,C,5,.62,VOTIVE);
    }
  }
  const height=library?18.93:21.46;
  const woven=library?[.124,.24,.374]:merlot;
  J.box(0,.014,0,29.8,.034,6.32,woven,IRON);
  ink([[-14.9,.093,3.16],[14.9,.093,3.16],[14.9,.093,-3.16],[-14.9,.093,-3.16]],
    woven,BROCADE,0,[[0,-1],[5,-1],[5,1],[0,1]]);
  for(const end of [-1,1]){
    for(const k of [0,.23])J.box(end*(14.81-k),.063,0,.06,.047,6.24,brass,GOLD);
  }
  for(const side of [-1,1]){
    const at=(x,y,z)=>[x,y,z*side];
    const join=joinery(ink,at);
    join.box(0,.05,10.32,26,height,1.08,plinth,STONE);
    join.box(0,.15,9.72,26,1.16,1.51,ash,STONE);
    join.box(0,height-1.05,10.43,27.13,1.28,2.58,bone,STONE);
    join.box(0,height-1.09,10.25,28,.41,2.85,brass,GOLD);
    for(const x of [-12,-6,0,6,12]){
      join.post(x,0,9.23,height-.5,.76,bone,7,.48,STONE);
      join.post(x,0,11.13,height-.54,.97,ash,7,.63,STONE);
      join.box(x,1.01,11.23,1.72,2,1.43,plinth,STONE);
      if(x!==0)needle(join,x,height-.34,10.41,1.44,abs(x)>10?16:8,Q,true);
    }
    for(const x of [-9,-3,3,9]){
      const s=height-6.6;
      arch(ink,at,x,s,10.96,2.54,4.31,.46,.72,bone,STONE,10);
      arch(ink,at,x,s,9.08,2.54,4.31,.39,.44,ash,STONE,10);
      for(const k of [-1,1]){
        join.box(x,3.05,10.29+k*.84,3.38,s-3.07,.31,lead,IRON);
        for(let j=-1;j<=1;j++)join.box(x+j*1.074,3.45,10.33+.986*k,.827,s-3.93,.31,
          j===0?candle:C,PANE);
        for(const u of [.0,.25,.5,.75,1]){
          join.box(x,3.364+u*(s-3.93),10.33+1.145*k,3.58,.081,.099,brass,GOLD);
        }
      }
      roseWindow(ink,at,x,s+1.31,11.39,1.43,ROSE,C,12);
      roseWindow(ink,at,x,s+1.31,9.09,1.41,ROSE,C,12);
      if(library){
        join.box(x,.48,8.93,5.1,8.74,1.45,lead,IRON);
        for(let j=0;j<5;j++){
          join.box(x,.61+j*1.74,8.789,5.18,.182,1.77,brass,GOLD);
          for(let i=0;i<9;i++){
            const rnd=toss(x*13+j*23+i);
            const bx=x-2.06+i*.511,bottom=.79+j*1.74,h=1.01+.55*rnd;
            const z=8.46+.076*sin(3*x+j+i*1.69);
            join.box(bx,bottom,z,.43,h,.934,[merlot,ash,slate,claret,brass][Math.floor(rnd*5)],IRON);
            // Tooling and title slips are flush quads on the visible spine.
            const slip=(v,w,h,tint)=>ink([at(bx-w,bottom+v,z-.476),at(bx+w,bottom+v,z-.476),
              at(bx+w,bottom+v+h,z-.476),at(bx-w,bottom+v+h,z-.476)],tint,GOLD);
            slip(.11,.203,.048,brass);slip(h-.156,.203,.049,brass);
            if((i+j)%3!==0)slip(.49*h,.114,.211,(i+j)%2?bone:brass);
          }
        }
      }else{
        join.box(x,.28,8.78,4.74,2.2,1.6,lead,IRON);
        join.box(x,2.44,8.81,4.94,.38,1.77,bone,STONE);
        for(const k of [-1,0,1])ironTorch(join,x+k,2.83,8.52,.45+.13*(k===0),candle);
      }
    }
    const end=(x,y,z)=>[side*(12.12+z),y,x];
    const EJ=joinery(ink,end);
    for(const k of [-1,1]){
      EJ.box(k*8.36,0,0,4.26,height,1.57,ash,STONE);
      EJ.post(k*6.45,0,.96,10.51,.85,bone,6,.59,STONE);
      EJ.post(k*6.45,10.51,.96,.44,.96,brass,6,1.09,GOLD);
    }
    arch(ink,end,0,9.06,-.72,6.13,7.15,.81,1.86,bone,STONE,16);
    EJ.box(0,16.77,0,20.51,height-16.64,1.72,ash,STONE);
    roseWindow(ink,end,0,height+2.996,.79,3.46,ROSE,C,24);
    for(const sign of [-1,1]){
      ink([end(0,height,.01),end(sign*11,height,.01),end(sign*.01,height+11.48,.01),end(0,height+11.48,.01)],plinth,STONE);
      const a=at(sign*13.4,height,11.46),b=at(-sign*13.4,height,11.46);
      if(sign===1)ink([a,b,at(-13.4,height+11.36,0),at(13.4,height+11.36,0)],Q,IRON,0,[[0,0],[26,0],[26,16],[0,16]]);
    }
    J.rod([[side*13.34,height,-11.46],[side*13.34,height+11.47,0],[side*13.34,height,11.46]],.397,brass,GOLD);
  }
  lanternSpire(ink,J,library,height,C,Q);
  J.box(0,height+11.22,0,26.91,.52,.81,lead,IRON);
  for(const k of [-1,1])needle(J,11.93*k,height+9.13,0,1.31,10.67,lead,true);
}

// A pair of hinged copper reliquaries high on the castle turn into a
// fan of illuminated lancets. The pivots follow the actual editable keep.
function reliquary(ink){
  const J=joinery(ink);
  for(let i=0;i<5;i++){
    const a=i*.207;
    const pt=(u,v,z)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a),z];
    const join=joinery(ink,pt);
    const h=35.4-2.73*i;
    join.post(0,0,0,h,.69,lead,6,.27,IRON);
    join.post(0,h-6.45,0,2.8,.98,plinth,6,.83,STONE);
    needle(join,0,h-3.88,0,1.06,10.76,merlot,true);
    if(i===4)break;
    const P=(v,t,z)=>[sin(a+t*.207)*v,cos(a+t*.207)*v,z];
    const f=p=>h-4.82-2.73*p-4.85*sin(p*PI);
    for(let j=0;j<8;j++){
      const t=j/8,u=t+.125,rim=(j===0||j===7);
      ink([P(6,t,-.051),P(6,u,-.051),P(f(u),u,-.051),P(f(t),t,-.051)],
        rim?claret:merlot,rim?GOLD:PANE,0,[[t,0],[u,0],[u,f(u)*.047],[t,f(t)*.047]]);
      J.rod([P(f(t),t,.28),P(f(u),u,.28)],.27,brass,GOLD);
      J.rod([P(7.35,t,.18),P(7.35,u,.18)],.18,brass,GOLD);
    }
    for(const k of [.14,.86]){
      J.rod([P(6.6,k,.105),P(f(k),k,.105)],.09,brass,GOLD);
      J.rod([P(f(k)-.07,k,.24),P(f(.5)-2.84,.5,.24)],.082,brass,GOLD);
    }
    const [rx,ry]=P(11.32,.5,0);
    roseWindow(ink,point,rx,ry,.21,.887,ROSE,ruby,12);
  }
  roseWindow(ink,point,0,0,.59,3.28,ROSE,ruby);
}
function castleWings(game,kit){
  const {THREE:T,scene}=game,root=new T.Group();
  root.name='王庭 · 赤铜夜翼';scene.add(root);
  const wings=[-1,1].map(sign=>{
    const b=kit.batch('赤铜夜翼',root);
    const mesh=b(reliquary);
    mesh.scale.x=sign;return mesh;
  });
  let before,lastAmount;
  return amount=>{
    const shown=game.garden.beds.sheds.shown;
    if(shown===before&&lastAmount===amount)return;
    lastAmount=amount;
    if(shown!==before){
      before=shown;
      const king=shown.find(h=>h.form.noctis==='spire'&&h.form.roof>4&&h.form.support);
      root.visible=!!king;
      if(!king)return;
      root.position.set(king.x,king.baseWorld+king.form.wall*.32,king.z);
      root.rotation.y=king.yaw;
      root.scale.setScalar(min(1.4,max(.37,king.form.w/11.6)));
    }
    if(!root.visible)return;
    for(const [i,wing] of wings.entries()){
      const side=i?1:-1,u=fade(.08,.99,amount);
      wing.position.set(side*(9.25+1.04*u),1.13*u,3.11);
      wing.scale.set(side*(.168+.832*u),.578+.422*u,1);
      wing.rotation.z=-side*(.089+.555*u);
    }
  };
}
export function nightMechanism(game,kit,simulation){
  const {terrain,THREE:T,scene}=game;
  const actors=game.tools.villagers;
  const now=()=>moonUp(game.climate?.minute??1302);
  const phase=moonPassages(terrain,now());
  const wings=castleWings(game,kit);
  const groups=phase.sites.map((p,i)=>{
    const hall=kit.batch(p.name)(ink=>sanctum(ink,p,i===1));
    hall.rotation.y=-p.heading;
    const halves=p.sides.map((s,j)=>{
      const group=new T.Group();
      group.position.set(s.x,s.base,s.z);
      group.rotation.y=Math.atan2(s.dx,s.dz);scene.add(group);
      const piece=kit.batch(p.name+' · 吊桥',group);
      const leaf=piece(ink=>chain(ink,p,s,i?opal:ruby));
      return {group,leaf,rebuild:piece};
    });
    return {hall,halves};
  });
  let previous=-1,target=now();
  function sync(){
    if(previous===phase.amount)return;
    previous=phase.amount;
    wings(previous);
    for(let i=0;i<groups.length;i++){
      const {hall,halves}=groups[i],p=phase.sites[i];
      const a=fade(.01+.035*i,.71,previous),q=fade(.25,.999,previous);
      hall.visible=a>.0001;
      hall.scale.setScalar(.37+.63*a);
      hall.position.set(p.cx,p.level-132*(1-a),p.cz);
      hall.rotation.y=-p.heading+(1-a)*.67;
      for(const {group,leaf} of halves){
        group.visible=q>.0001;
        leaf.rotation.x=(1-q)*1.294;
        leaf.scale.set(.11+.89*q,.68+.32*q,.39+.61*q);
      }
    }
  }
  function mount(){
    terrain.highWalk=phase;
    if(simulation)simulation.highWalk=phase;
    actors.invalidate();
    sync();
  }
  let dirty=false;
  for(const event of ['cottage-stroke','cottage-reset','cottage-history-change']){
    addEventListener(event,e=>{
      if(event!=='cottage-stroke'||['soilblock','erase','road','water'].includes(e.detail))dirty=true;
    });
  }
  function resurvey(){
    const next=moonPassages(terrain);
    next.sites.forEach((newPath,i)=>{
      const old=phase.sites[i];
      for(let j=0;j<2;j++){
        const s=newPath.sides[j],orig=old.sides[j];
        if(s.H.every((v,k)=>abs(v-orig.H[k])<.0001))continue;
        const {group,rebuild}=groups[i].halves[j];
        group.position.y=s.base;
        rebuild(ink=>chain(ink,newPath,s,i?opal:ruby));
        Object.assign(orig,s);
      }
      // Height queries close over their own segments.
      phase.sites[i]=newPath;
    });
    dirty=false;
  }
  function tick(dt){
    if(dirty)resurvey();
    target=now();
    const player=actors.walk?.person;
    if(phase.tick(target,dt,actors.residents,player))actors.invalidate();
    if(previous===phase.amount)wings(phase.amount);
    sync();
  }
  return {mount,tick,phase,report(){
    return {open:phase.active,amount:phase.amount,waiting:phase.waiting,held:phase.held,
      sites:groups.map(g=>({hall:g.hall.visible,height:g.hall.position.y,bridges:g.halves.map(b=>b.group.visible)}))};
  }};
}
