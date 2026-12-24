import {quarryPages} from './quarry-pages.js';
import {houseGeometry} from './house-builder.js';
import {mountedCasting} from './foundry.js';
import {carved} from './cliff-city.js';
import {quarryCut,cliffCity} from './cliff-cuts.js';
import {mountainRange} from './throne-range.js';
import {stalls,rift,ranges} from './throne.js';
const tau=Math.PI*2,iron=16.12,steel=16.22,gold=17.25,bronze=16.54,ice=17.4,fire=16.65,red=17.6,coal=16.32;
const hash=n=>{const v=Math.sin(n*18.912+7)*7321;return v-Math.floor(v)};
function addFace(quads,drive,phase,points,kind,tone=0,tex){
    const [p,q,,r]=points,a=q.map((x,i)=>x-p[i]),b=r.map((x,i)=>x-p[i]);
    const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],m=Math.hypot(...n);
    if(m<1e-7)return;
    const w=Math.hypot(...a),h=Math.hypot(...b);
    quads.push({points,normal:n.map(v=>v/m),tone,kind,facade:[0,drive,phase],uv:tex||[[0,0],[w,0],[w,h],[0,h]]});
  }
export function throneWorks(height,outline,houses=[],collect){
  const quads=[];
  let drive=0,phase=0;
  const face=(points,kind,tone,tex)=>addFace(quads,drive,phase,points,kind,tone,tex);
  function band(a,b,k,t=0){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],k,t);
    }
  }
  function box(x,y,z,w,h,d,k,t=0,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    const ring=v=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>[x+(i*w*c+j*d*s)/2,v,z+(j*d*c-i*w*s)/2]);
    const l=ring(y),r=ring(y+h);
    band(l,r,k,t);face(r,k,t);face(l.reverse(),k,t-.08);
  }
  function cast(name,x,y,z,k=1,angle=0){
    const c=Math.cos(angle),s=Math.sin(angle);
    mountedCasting(name,(u,v,d)=>[x+k*(u*c+d*s),y+v*k,z+k*(d*c-u*s)],(mat,points)=>face(points,mat));
  }
  function spire(x,y,z,r,h,k=ice){
    const ring=(v,t)=>Array.from({length:6},(_,i)=>[x+r*t*Math.sin(i*tau/6),y+v*h,z+r*t*Math.cos(i*tau/6)]);
    band(ring(0,.8),ring(.7,1),k);band(ring(.7,1),ring(1,.006),k);
  }
  // Faceted snow line. Stagger strata so only the highest broken ledges hold snow.
  function crag(x,z,r,h,seed,snow=true){
    const y=height(x,z),n=7,drift=(hash(seed)-.5)*r*.92;
    const ring=(t,w,j=0)=>Array.from({length:n},(_,i)=>{
      const a=(i+hash(seed))*tau/n,k=r*w*(.69+.51*hash(seed+i+4)+.17*hash(i*t+seed*13));
      // Keep the mountain face behind the keep and outside its two tower wings.
      let u=x+k*Math.sin(a)+t*drift,v=z+k*.76*Math.cos(a)-t*r*.16;
      if(z<27&&Math.abs(x-240)<60)v=Math.min(v,35.4);
      else if(z<120){
        const clearance=v<80?60:v<128?84:105;
        u=240+Math.sign(x-240)*Math.max(clearance,Math.abs(u-240));
        if(v>=119&&Math.abs(u-240)<140)v=Math.min(v,122);
      }
      return [u,y+h*t+j*h*(hash(i+seed*3)-.52),v];
    });
    let prev=ring(-Math.min(.45,13/h),.87);
    for(const [t,w,j,frost] of [[.15,1.04,.23,0],[.44,.87,.14,0],[.61,.66,.30,0],[.65,.69,.30,1],[.83,.46,.18,1],[.97,.19,.09,1],[1.01,0,0,1]]){
      const now=ring(t,w,j);
      for(let i=0;i<n;i++){
        const l=(i+1)%n,a=prev[i],b=prev[l],c=now[l],d=now[i];
        const shade=.34*(hash(i+seed)-.6);
        cut([a,b,c,c],snow&&frost?17.94:17.87,shade);
        cut([a,c,d,d],snow&&frost?17.94:17.87,shade+.033);
      }
      prev=now;
    }
  }
  const cut=carved?(collect||quarryCut(face,houses)):face;
  if(carved)cliffCity(height,cut,box,cast,spire);
  if(ranges)mountainRange(height,(points,k,t)=>carved&&points[2]===points[3]&&points.some(p=>p[1]>0)&&points.some(p=>p[2]<177)?cut(points,k,t):face(points,k,t),outline);
  else for(let i=-6;i<=6;i++){
    const x=240+i*23,z=20+i*i*1.17;
    crag(x,z,25+hash(i)*9,108-8*Math.abs(i)+hash(i+4)*33,i+45);
    if(Math.abs(i)>2)crag(x+11,z+15,20,45+hash(i)*27,38-i);
  }
  for(const s of [-1,1]){
    if(!ranges){
    for(let i=0;i<9;i++)crag(240+s*(137+i*7),69+i*7,18+hash(i)*6,59+hash(i+9*s)*35-i*4,14+s*i,i<6);
    for(let i=0;i<6;i++)crag(240+s*(80+i*6),69+i*8,16,21+hash(i)*28,35+s*i,false);
    for(let i=0;i<6;i++)crag(240+s*(140+i*10),308-7*i,13+hash(i)*8,10+hash(i)*19,22+s*i,false);
    }
    const x=240+s*56;
    if(carved){
      const u=240+s*24,z=134,y=height(u,z);
      box(u,y-9,z,10.1,10.3,10.1,16.12);
      cast('ancestor',u,y+1.48,z,.55,-s*.47);
    }else cast('ancestor',x,height(x,73)+3,73,1.12,-s*.23);
  }
  for(let i=0;i<50;i++){
    const x=22+8.8*i,z=rift(x)+(i%2?19:-19);
    if([93,240,376].some(v=>Math.abs(v-x)<16))continue;
    if(i%2===0)crag(x,z,3+hash(i+6)*4,5+hash(i)*7,i+80,false);
  }
  // Stone steps follow the same grade as both player and villager movement.
  for(const [start,end,n] of [[76,118,33],[120,151,22]]){
    for(let i=0;i<n;i++){
      const z=start+(end-start)*(i+.5)/n,y=height(240,z);
      for(const x of [231,237,243,249])box(x,y-.94,z,5.98,1.39,(end-start)/n+.016,16.22,.09+.06*hash(i+x));
      for(const s of [-1,1])box(240+s*10.7,y+.451,z,.34,.024,(end-start)/n+.014,gold);
    }
  }
  for(const sign of [-1,1])for(const z of [81,96,111,126,141]){
    const x=240+sign*13,y=height(x,z);
    box(x,y-2,z,3.1,6.65,3.1,iron);
    for(const h of [.5,3.96])box(x,y+h,z,3.42,.55,3.42,gold);
    spire(x,y+4.5,z,1.47,4,fire);
  }
  const gy=height(240,285);
  cast('gatehouse',240,gy,285,1.12);
  cast('mask',240,gy+29.3,292,2.98);
  for(const s of [-1,1]){
    box(240+s*25,gy-2,285,10,23,11,iron);
    for(const h of [4,18,21])box(240+s*25,gy+h,285,10.4,.9,11.47,gold);
    cast('standard',240+s*25,gy+12,290.88,1.25);
    drive=s>0?1:2;
    box(240+s*6.4,gy-.84,285,12.76,26,1.68,iron);
    for(const u of [1,6,11.6])box(240+s*u,gy,285,1.05,25,2.38,bronze);
    for(const h of [1.65,7,16,21.65])box(240+s*6.4,gy+h,285,12.7,.69,2.61,gold);
    for(const side of [-1,1])cast('anvil',240+s*6.1,gy+11.84,285+side*1.44,1.29,side<0?Math.PI:0);
    drive=0;
  }
  for(const [i,[x,z]] of stalls.entries()){
    const y=height(x,z);
    box(x,y-.49,z,8.12,1.01,9.91,iron);
    for(const s of [-1,1])for(const t of [-1,1])box(x+s*3.7,y,z+t*4.5,.48,7.7,.48,bronze);
    box(x,y+1.4,z,7.85,1.61,8.32,bronze);
    box(x,y+3,z,8.42,.31,8.76,gold);
    for(let j=0;j<7;j++){
      const b=z-5.25+j*1.5;
      for(const s of [-1,1])face([[x,y+10,b],[x+5*s,y+7,b],[x+5*s,y+7,b+1.51],[x,y+10,b+1.51]],j%2?17.25:i%3?red:16.76);
    }
    for(let j=0;j<5;j++)spire(x+(x<240?2:-2),y+3.31,z-3+1.48*j,.73,1+hash(j+i)*2,i%2?ice:fire);
    cast('foundryChest',x-1,y+3.3,z, .66);
  }
  for(const x of [216,264])cast('ancestor',x,height(x,176),176,.39,x<240?.78:-.78);
  for(const x of [193,209]){
    const y=height(x,322);
    box(x,y-.8,322,10,5.3,9,iron);
    for(const s of [-1,1])face([[x,y+9,316],[x+s*6,y+3.74,316],[x+s*6,y+3.74,328],[x,y+9,328]],red);
    for(const z of [316,328])face([[x-6,y+3.74,z],[x+6,y+3.74,z],[x,y+9,z],[x,y+9,z]],bronze);
    cast('foundryChest',x,y,329,.65);
  }
  const my=height(72,134);
  cast('gatehouse',72,my,132,.71);
  cast('anvil',72,my+18,136.4,1.81);
  for(let j=0;j<3;j++)box(72,my-.5,125-j*1.3,16-j*2.2,17.23-j*1.45,1.4,16.32,-.18);
  for(let i=0;i<18;i++){
    const z=128+i*2.38,y=height(72,z);
    box(72,y-.29,z,6.41,.6,.77,bronze);
    for(const s of [-1,1])box(72+s*2.27,y+.02,z,.28,.49,2.52,steel);
  }
  drive=3;
  cast('foundryChest',72,my+.85,140,1.11);
  for(const s of [-1,1])spire(72+s,my+4.51,140,1.25,s===1?3.61:2.63,ice);
  drive=0;
  for(let j=0;j<5;j++)spire(49+j*2,my,128-2*(j%2),2.4,8+hash(j)*11,ice);
  const y=height(401,138);
  cast('smelter',401,y,138);
  cast('smelter',422,height(422,141),141,.51);
  for(const x of [385,417]){
    box(x,y-3,140,2.63,27.1,2.63,bronze);
    box(x<400?391:411,y+22,140,14,2.32,2.65,bronze);
    for(let j=0;j<5;j++)box(x,y+4*j+4,140,3.05,.86,3.05,gold);
  }
  // Carry each spark's phase on the same vertex stream as the machinery.
  drive=5;
  for(const [x,z,scale] of [[401,138,1],[422,141,.51]]){
    const lip=height(x,z)+51.78*scale;
    for(let i=0;i<31;i++){
      phase=hash(i*1.5+x);
      const a=i*2.4,r=scale*4.9*Math.sqrt(hash(i+z));
      spire(x+r*Math.cos(a),lip,z+r*Math.sin(a),(.07+.16*hash(i))*scale,(.42+hash(i+8))*scale,fire);
    }
  }
  phase=0;drive=0;
  // Repeating gears and the sluice are deformed identically in the depth pass.
  drive=4;cast('cog',401,y+18,154,1.16);drive=0;
  for(let i=0;i<3;i++){
    const x=401+(i-1)*1.62;
    box(x,y+.08,156.86,1.61,4.32,10,17.75);
    box(x,y+4.3,156.92,1.32,.12,10,16.65);
    box(x,y-4,161.92,1.61,8.36,.55,17.75);
  }
  for(const s of [-1,1])box(401+s*3.02,y-.44,157,1.17,5.87,11,iron);
  // Two luminous cascades emerge from basalt flumes behind the machine hall.
  for(const x of [382,435]){
    const z=x===382?122:136;
    const a=height(x,z);
    crag(x,z-4,13,51,x,false);
    for(const s of [-1,1])box(x+s*3.58,a-1,z+5.5,1.7,30,5.1,iron);
    for(let j=0;j<6;j++)box(x+j-2.5,a-1,z+7.93+hash(j)*.6,1.04,29+hash(j)*2,.86,j%2?17.75:16.65);
    box(x,a+29,z+5.54,10.08,1.44,6.67,bronze);
  }
  return quads;
}

export function mountainMaterial(material,terrain){
  const gate={value:0},clock={value:0};
  Object.assign(material.uniforms,{uWorks:clock,uGateSlide:gate});
  material.vertexShader='uniform float uWorks,uGateSlide;\n'+material.vertexShader.replace('vUv = aUv;',`
    if(abs(aFacade.y-1.)<.1)vP.x+=13.*uGateSlide;
    if(abs(aFacade.y-2.)<.1)vP.x-=13.*uGateSlide;
    if(abs(aFacade.y-3.)<.1)vP.z+=11.*(1.-cos(uWorks*.42));
    if(abs(aFacade.y-4.)<.1){
      float a=uWorks*.37;
      mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
      vec2 hub=vec2(401.,${(terrain.height(401,138)+18).toFixed(4)});
      vP.xy=hub+rot*(vP.xy-hub);vN.xy=rot*vN.xy;
    }
    if(abs(aFacade.y-5.)<.1){
      float q=fract(aFacade.z+uWorks*.32);
      float lift=q*(vP.x<412.?19.:10.);
      vP.xz+=q*vec2(3.4+sin(q*9.+aFacade.z*43.)*1.45,cos(q*5.+aFacade.z*64.)*1.7);
      vP.y+=lift;
    }
    vUv = aUv;`);
  material.fragmentShader='uniform float uWorks;\n'+material.fragmentShader.replace('vec3 lit=fireTint(colour,L,fire);',`
    if(abs(vKind-17.87)<.025||abs(vKind-17.94)<.025){
      float scree=vnoise(vP.xz*.31+vP.y*.11)-.5;
      float level=clamp(.18+.78*L+.14*N.y+vTone+.11*scree,0.,1.);
      colour=vKind>17.91?mix(vec3(.32,.47,.63),vec3(1.,.98,.89),level):
        mix(vec3(.085,.092,.152),vec3(.442,.476,.54),level);
      colour*=mix(vec3(1.),vec3(.54,.59,.81),uDusk*.74);
      float vein=vnoise(vP.xz*.09+vP.y*.45+vnoise(vP.xz*.12)*3.);
      colour*=vKind>17.91?.984+.031*vein:.887+.19*vein;
      ${ranges?`
      vec2 fold=vec2(vP.x*.76+vP.z*.51,vP.y-.18*vP.x+.09*vP.z);
      float fissure=vnoise(fold*vec2(.08,.027)+scree*.23);
      vein=vnoise(fold*vec2(.22,.041)+fissure*2.7);
      float flakes=vnoise(fold*.36);
      float drift=vnoise(fold*.063+scree*.22);
      float ledge=vnoise(vP.xz*.04+vP.y*.17+2.*scree);
      float grain=.82+.17*vein+.13*ledge+.11*(flakes-.5);
      vec3 shale=mix(vec3(.081,.101,.147),vec3(.52,.59,.655),level)*grain;
      float snow=smoothstep(.72,.96,.55*N.y+.33*drift+.14*flakes+
          smoothstep(64.,204.,vP.y)*.61+(vKind>17.91?.225:0.));
      snow*=smoothstep(24.,68.,vP.y);
      colour=mix(shale,vec3(.78,.902,1.)*(.57+.59*level),snow);
      colour*=mix(vec3(1.),vec3(.59,.65,.88),uDusk*.8);
      colour*=.62+.38*smoothstep(-53.,8.,vP.y);
      `:""}
      colour+=vec3(.71,.131,.043)*${ranges?'smoothstep(-42.,-6.,vP.y)*':''}exp(-max(0.,vP.y+5.)*.087)*(1.-smoothstep(19.,38.,abs(vP.z-230.)));
    }
    if(abs(vKind-17.75)<.025||abs(vKind-16.65)<.025){
      float flow=vnoise(vec2(vP.x*1.55,(vP.y-vP.z)*.41+uWorks*3.));
      colour=mix(vec3(1.,.195,.015),vec3(1.36,.902,.21),smoothstep(.31,.89,flow+(vKind<17.?.15:0.)));
    }
    vec3 lit=fireTint(colour,L,fire);`);
  return material;
}
export function installThrone(game,material,prepare){
  const {THREE:T,terrain,scene}=game;
  const mesh=prepare(new T.Mesh(new T.BufferGeometry(),material));
  mesh.name='Ember Throne · Mountain works';mesh.frustumCulled=false;
  if(!material.uniforms.uWorks)mountainMaterial(material,terrain);
  const {uWorks:clock,uGateSlide:gate}=material.uniforms;
  scene.add(mesh);
  const quarry=carved?quarryPages():null;
  let terrainReady=false;
  function show(target,quads){
    const old=target.geometry;
    target.geometry=houseGeometry(T,[{quads}],[{x:-1e5,z:-1e5}]);
    old.dispose();
  }
  function bake(page){
    const quads=[];
    if(!page.mesh){
      page.mesh=prepare(new T.Mesh(new T.BufferGeometry(),material));
      page.mesh.name='Quarry '+page.id;page.mesh.frustumCulled=false;scene.add(page.mesh);
    }
    return {face:(points,kind,tone)=>addFace(quads,0,0,points,kind,tone),
      finish:()=>show(page.mesh,quads)};
  }
  function rebuild(){
    if(!terrainReady){
      show(mesh,throneWorks(terrain.height,terrain.outline,[],quarry?.remember));
      terrainReady=true;
    }
    if(!quarry)return;
    const sites=game.garden.beds.sheds.shown.filter(h=>h.z<177&&h.z>30);
    quarry.update(sites,bake);
  }
  let pending=false;
  function schedule(){
    if(pending)return;pending=true;
    requestAnimationFrame(()=>{pending=false;rebuild()});
  }
  addEventListener('cottage-scenery',rebuild,{once:true});
  addEventListener('cottage-architecture',schedule);
  addEventListener('cottage-stroke',e=>{if(e.detail==='soilblock'||e.detail==='erase'||carved&&e.detail==='shed')schedule()});
  addEventListener('cottage-history-change',schedule);
  addEventListener('cottage-reset',schedule);
  if(game.state.ready)schedule();
  game.throneFrame=(t,dt)=>{
    clock.value=t;
    const v=game.tools.villagers;
    const close=p=>p&&!p.hidden&&Math.abs(p.x-240)<17&&Math.abs(p.z-285)<24;
    const near=close(v.walk?.person)||Array.from(v.residents).some(p=>close(p)&&Math.abs(p.z-285)<13);
    gate.value=Math.min(1,Math.max(0,gate.value+(near?1.7:-.77)*dt));
  };
}

