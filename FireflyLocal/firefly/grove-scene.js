import {sceneryProbes} from './scenery-probes.js';
import {capital} from './elf.js';
import {heart} from './selene-map.js';
import {capitalWorks} from './selene-scene.js';
import {treeOfLife,fair} from './grove.js';
import {tools,arbor,hash} from './grove-arbor.js';
import {houseGeometry} from './house-builder.js';
import {livingSprings} from './grove-mist.js';
import {hart} from './grove-fauna.js';
const {sin,cos,PI,abs,max,min,hypot}=Math;
const T=PI*2;
const gold=[1,.75,.33],moon=[.56,1,.98],white=[.97,.94,.81],teal=[.19,.66,.61],cold=[.5,.65,.93],rose=[1,.49,.57];

// Jewel-rich basalt behind the source of the stream. Uneven snow bands on
// staggered ridges leave the palace, spring and canopies in silhouette.
function crest(g,x,z,y,r,h,seed){
  const n=13;
  const ring=(t,w,k)=>Array.from({length:n},(_,i)=>{
    const a=(i+hash(seed))*T/n;
    const v=r*w*(.68+.49*hash(i*77+seed)+.14*cos(a*4+t*5));
    return [x+cos(a)*v+t*r*(.34+.29*cos(seed)),y+h*(t+k*(hash(seed+i*3)-.45)),z+sin(a)*v*.77-r*t*.21];
  });
  let last=ring(-.25,1,0);
  for(const [t,w,k] of [[.16,1.13,.17],[.4,.98,.17],[.62,.71,.28],[.75,.66,.29],[.87,.53,.18],[.98,.28,.075],[1.04,.03,0]]){
    const next=ring(t,w,k);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      const frost=t>.72&&h>35;
      const dye=frost?[.85,.94,1]:[.28,.43,.53];
      const shade=hash(i+seed)*.25-.135;
      g.face([last[i],next[i],next[j],next[j]],dye,17.56,shade);
      g.face([last[i],next[j],last[j],last[j]],dye,17.56,shade+.045);
    }
    last=next;
  }
}

function ornaments(g,height,x,z,yaw,color){
  const c=cos(yaw),s=sin(yaw),y=height(x,z);
  const p=(u,h,v,r)=>[x+u*c+v*s,y+h,z+v*c-u*s,r];
  for(const a of [-1,1])for(const b of [-1,1]){
    g.tube([p(a*4,0,b*2.8,.27),p(a*4,6,b*2.8,.18),p(a*4,8,b*2.8,.37)],white);
    g.gem(...p(a*4,8.5,b*2.8,.44),1.7,gold,17.1);
  }
  for(let i=0;i<12;i++){
    const a=T*i/12,b=T*(i+1)/12;
    const point=(v,k)=>p(6*k*cos(v),11-8*k+5*k*k,4.55*k*sin(v));
    for(let j=0;j<5;j++){
      const k=j/5,t=(j+1)/5;
      g.face([point(a,k),point(a,t),point(b,t),point(b,k)],i%2?white:color,17.1);
    }
    const A=point(a,1),B=point(b,1),tip=p(6*cos((a+b)/2),6.97,4.55*sin((a+b)/2));
    g.face([A,tip,B,B],i%2?white:color);
    g.tube([[...A.slice(0,3),.085],[...B.slice(0,3),.085]],gold,17.1,4);
  }
  g.tube([p(0,10.9,0,.54),p(0,12.6,0,.075)],gold,17.1,8);
  g.gem(...p(0,12.3,0,.52),2.2,moon);
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
    const u=i*1.39+j*.32;
    g.tube([p(u,.1,j*.97,.68),p(u,2.4+.21*j,j*.97,.6)],white,17.1,6);
    g.gem(...p(u,2.8+.14*j,j*.97,.58),1.7+hash(u)*1.3,i%2?gold:rose,17.1);
  }
}

function lotus(g,water,x,z,r,seed){
  if(water.at(x,z)>-2)return;
  const y=water.levelAt(x,z)+.14;
  if(!Number.isFinite(y))return;
  for(let i=0;i<10;i++){
    const a=seed+i*.56,b=a+.56;
    const point=v=>[x+cos(v)*r,y+.04,z+sin(v)*r];
    g.face([[x,y,z],point(b),point(a),point(a)],[.31,.68,.49],17.1,.03*sin(a));
  }
  if(seed%3===1)return;
  for(let i=0;i<12;i++){
    const a=2.4*i,w=r*(1-i*.036)*.71,c=cos(a),s=sin(a);
    g.face([[x,y+.1,z],[x+w*(c*.75-s*.37),y+.23,z+w*(s*.75+c*.37)],
      [x+c*w,y+.52+.05*i,z+s*w],[x+w*(c*.75+s*.37),y+.23,z+w*(s*.75-c*.37)]],i%3?rose:white,17.23,.09);
  }
  g.gem(x,y+.5,z,.22*r,.86*r,gold);
}

function cascade(g,terrain,x,z,bottom,width,len,seed){
  const outlet=capital&&bottom!==null;
  const surface=outlet?terrain.water.levelAt(x,z):NaN;
  const top=Number.isFinite(surface)?surface+.45:terrain.height(x,z)+1.3;
  const w=(x,z)=>terrain.water.at(x,z)<0?terrain.water.levelAt(x,z):terrain.height(x,z);
  const end=bottom??w(x,z+len);
  if(!Number.isFinite(top)||!Number.isFinite(end)||end>top+1)return;
  // The sheet has a parabolic profile. Longitudinal UVs keep the strands
  // attached to the lip, regardless of where the camera is standing.
  for(let i=0;i<12;i++){
    const at=(b,j)=>{
      const t=j/19,u=(b/12-.5);
      const v=z+len*(outlet?1.42*t-.42*t*t:.78*t+.22*t*t);
      const X=x+width*u*(1+.28*t)+t*(.47*sin(b+seed)+2.2*sin(t*3.2+seed));
      const h=top+(end-top-.48)*t*t;
      return [X,bottom===null?max(w(X,v)+.1,h):h,v+.29*sin(seed+b*2.21)];
    };
    for(let j=0;j<19;j++){
      const p=at(i,j),q=at(i+1,j),r=at(i+1,j+1),s=at(i,j+1);
      g.face([p,q,r,s],moon,17.4,hash(i+seed),[[i,j/19],[i+1,j/19],[i+1,(j+1)/19],[i,(j+1)/19]]);
    }
  }
  if(bottom===null)for(let i=0;i<18;i++){
    const d=hash(i+seed)*width;
    g.gem(x+cos(i)*d*.75,end+.34+hash(i)*1.3,z+len+sin(i)*d*.42,.27+hash(i+3)*.7,1.4,moon,17.48);
  }
}

function staticWorks(terrain,houses,isClear){
  const g=tools(),height=terrain.height,water=terrain.water;
  const clear=isClear??((x,z,w)=>houses.every(h=>hypot(x-h.x,z-h.z)>h.foot+w));
  terrain.groveCrests=[];
  for(const [i,[x,z,w,h]] of [[165,35,24,39],[181,37,26,47],[196,32,24,66],[219,33,30,83],[234,34,21,63],[254,31,21,49],[268,35,18,36],[207,52,12,27],[229,51,11,23]].entries()){
    if(!clear(x,z,w*.72))continue;
    crest(g,x,z,height(x,z)-3,w,h,i*7+2);
    terrain.groveCrests.push([x,z,w*.865]);
  }
  for(const [i,[x,z,w,h]] of [[207,88,9,11],[201,90,9,8],[233,89,9,6],[230,98,7,18],[228,112,7,13],[205,98,9,20]].entries())
    if(clear(x,z,w))crest(g,x,z,height(x,z)-1,w,h,i+5);
  if(water.at(215,73)<1||terrain.runoff?.depthAt(216,84)>.02){
    cascade(g,terrain,217,82,null,13.4,25,7);
    cascade(g,terrain,211,81,null,4.1,23,1);
  }
  for(const [x,r] of [[242,14],[248,5.4],[237,4.3]]){
    let z=300;
    while(z<331&&terrain.edge(x,z)>0)z++;
    if(z>300&&z<331&&(terrain.runoff?.depthAt(240,300)>.03||water.at(212,247)<0))
      cascade(g,terrain,x,z-4,-85,r,18,x);
  }
  terrain.groveFair=fair.filter(([x,z])=>clear(x,z,4.5));
  terrain.groveDeer=[];
  for(const [x,z,yaw,fawn] of [[116,171,1.05,false],[108,169,-1,true]]){
    if(!clear(x,z,6)||water.at(x,z)<3||terrain.trail.at(x,z)<1)continue;
    terrain.groveDeer.push([x,z]);
    hart(g.quads,x,height(x,z),z,yaw,fawn);
  }
  terrain.groveLamps=[];
  for(const [i,[x,z,yaw]] of terrain.groveFair.entries())ornaments(g,height,x,z,yaw,[teal,rose,cold][i]);
  for(const [j,[x,z]] of [[175,202],[210,171],[233,226],[252,215],[201,124],[266,207],[142,209],[108,215],[226,144],[189,201],[324,189],[210,236]].entries()){
    for(let i=0;i<6;i++){
      const r=3.9*Math.sqrt(i+.24),a=2.4*i+j;
      lotus(g,water,x+r*cos(a),z+r*sin(a),1.18+hash(i*j+2)*.85,6*j+i);
    }
  }
  // Steps rise by less than the first-person walker's maximum stride.
  for(let k=0;k<65;k++){
    const z=96+k;
    g.face([[272,height(272,z)+.21,z],[272,height(272,z+1)+.21,z+1],
      [282,height(282,z+1)+.21,z+1],[282,height(282,z)+.21,z]],k%6?white:gold,17.1,.02*cos(k));
  }
  for(const [x,z] of [[270,99],[284,99],[270,123],[284,123],[270,145],[284,145],[127,228],[140,228],[197,238],[199,251],[146,286],[156,286],[88,100],[98,168],[187,122],[188,138],[155,139],[118,142],[225,106],[194,153],[261,178],[157,265],[306,176],[323,240],[344,240]]){
    if(!clear(x,z,1.1))continue;
    terrain.groveLamps.push([x,z]);
    const y=height(x,z);
    g.tube([[x,y-.28,z,1],[x,y+1.3,z,.73],[x,y+1.6,z,.41],[x,y+7,z,.24],[x,y+8,z,1]],white,17.1,7);
    g.loop(x,y+8,z,.97,.153,gold);
    g.gem(x,y+9.5,z,.87,3.72,moon);
    for(const side of [-1,1])g.curl([x+side*.73,y+8,z,.21],[x+side*2,y+10,z,.18],[x+side*.9,y+11,z,.12],[x,y+12.8,z,.03],gold);
  }
  return g.quads;
}

export function groveMaterial(material){
  material.uniforms.uGrove={value:0};
  material.vertexShader='uniform float uGrove;\n'+material.vertexShader.replace('vUv = aUv;',`
    if(aKind>18.05){
      float phase=uGrove*.56+aHome.x*.32;
      float nod=.04*sin(phase*4.)+1.65*smoothstep(-.25,.74,cos(phase));
      mat2 pitch=mat2(cos(nod),sin(nod),-sin(nod),cos(nod));
      vec3 pivot=aHome.xyw;
      vec2 p=vec2(vP.y-pivot.y,dot(vP.xz-pivot.xz,aUv));
      vec2 n=vec2(vN.y,dot(vN.xz,aUv));
      vec2 turn=pitch*p-p;
      vec2 bent=pitch*n-n;
      vP.xz+=turn.y*aUv;
      vP.y+=turn.x;
      vN.xz+=bent.y*aUv;
      vN.y+=bent.x;
    }
    if(abs(aKind-17.32)<.05){
      float phase=uGrove*1.32+position.x*.21+position.z*.12;
      vP.xyz+=vec3(.63*sin(phase),.27*sin(phase*.71),.42*cos(phase*.91))*(.34+.51*uWind);
    }
    if(abs(aKind-17.48)<.02){
      float t=fract(uGrove*.74+sin(position.x*.1+position.z*.2)*18.);
      vP.y+=t*(1.-t)*4.7;
      vP.z+=t*1.17;
    }
    if(abs(aKind-17.73)<.015){
      float a=uGrove*aHome.w;
      mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
      vP.xz=aHome.xy+spin*(vP.xz-aHome.xy);
      vN.xz=spin*vN.xz;
    }
    if(abs(aKind-17.875)<.013){
      float wave=uGrove*1.32+aHome.w;
      float tilt=.032*cos(wave*.83);
      vP.y+=.21*sin(wave)+(vP.x-aHome.x)*tilt;
      vN.x-=tilt*vN.y;
    }
    if(abs(aKind-17.67)<.012){
      vP.z+=aUv.y*(.39+uWind*.78)*sin(uGrove*2.6+aUv.x*4.7-aUv.y*2.95+aSoilAnchor.x*.07);
    }
    vUv = aUv;`);
  material.fragmentShader='uniform float uGrove;\n'+material.fragmentShader.replace('vec3 lit=fireTint(colour,L,fire);',`
    vec3 pigment=vFacade;
    float lum=clamp(.20+.77*L+.12*N.y+vTone,.06,1.16);
    vec3 moonlight=mix(vec3(1.),vec3(.51,.55,.91),uDusk);
    colour=pigment*(.17+.93*lum)*moonlight;
    if(vKind>17.9){
      colour=pigment*mix(vec3(.63,.72,.91),vec3(1.09,.97,.92),lum);
      colour*=mix(vec3(1.),vec3(.75,.85,1.15),uDusk);
    }else if(vKind<17.05){
      float vein=vnoise(vec2(vUv.x*48.,vUv.y*.285)+3.*vnoise(vec2(vUv.x*4.,vUv.y*.142)));
      colour*=.86+.22*vein;
      colour+=moonlight*vec3(.16,.165,.12)*smoothstep(.58,.97,vein)*(.4+lum);
    }else if(vKind<17.16){
      colour*=.95+.13*vnoise(vP.xz*2.7+vP.y*.54);
    }else if(vKind<17.26){
      colour=pigment*(.91+.36*lum+uDusk*(.4+.16*sin(uGrove*1.9+vP.x*.82)));
    }else if(vKind<17.37){
      float bloom=vnoise(vP.xz*.285+vP.y*.13);
      float d=clamp(.34+.62*L+vTone+.29*(bloom-.45),.12,1.);
      vec3 budding=mix(pigment*.39+vec3(.078,.018,.13),pigment+vec3(.16,.31,.19),d);
      vec3 golden=mix(vec3(.42,.17,.07),vec3(1.,.86,.23),d);
      colour=mix(budding,golden,.78*uSeasons.z);
      colour=mix(colour,vec3(.72,.68,.97)*d,uSeasons.w*.7);
      colour*=moonlight*mix(.9,1.13,d);
      colour+=vec3(.17,.076,.13)*uDusk*smoothstep(.68,.91,bloom);
    }else if(vKind<17.5){
      colour=vec3(.81,.97,1.)*moonlight;
    }else if(vKind>17.86){
      float gold=step(.86,pigment.r)*(1.-step(.66,pigment.b));
      float silk=smoothstep(.65,.93,pigment.b);
      float sheen=pow(1.-abs(clamp(dot(normalize(cameraPosition-vP),N),-1.,1.)),2.);
      colour=pigment*mix(moonlight,vec3(1.,.74,.55),gold*uDusk)*(.51+.59*lum+.18*sheen);
      colour+=uDusk*(vec3(.13,.073,.03)*gold+vec3(.058,.124,.136)*silk);
    }else if(vKind>17.81){
      float grain=vnoise(vP.xz*.13+vP.y*.086);
      float skin=vnoise(vP.xz*.46+vec2(vP.y*.61,vP.y*.34));
      float stratum=.5+.5*sin(vP.y*1.23+.09*vP.x+.21*vP.z+grain*1.36);
      vec3 mineral=pigment*(.74+.29*grain+.11*skin+.057*stratum);
      float scatter=smoothstep(.42,.92,grain+.35*N.y);
      colour=mix(mineral,vec3(.168,.419,.349),scatter*smoothstep(.16,.71,N.y+.28*grain))*
        moonlight*(.46+.64*lum);
      colour+=vec3(.047,.146,.153)*uDusk*pow(max(.0,stratum),8.)*smoothstep(.48,.9,grain);
    }else if(vKind>17.766){
      colour=mix(pigment,pigment*vec3(1.8,.74,.61),uSeasons.z*.83);
      colour=mix(colour,vec3(.74,.83,.87),uSeasons.w*.67);
      colour*=moonlight*(.52+.68*lum);
    }else if(vKind>17.595){
      if(vKind<17.623||vKind>17.70){
        float rim=pow(1.-abs(clamp(dot(normalize(cameraPosition-vP),N),-1.,1.)),2.);
        float glint=.5+.5*sin(dot(vP,vec3(.063,.114,.079))+dot(N,vec3(4.3,7.8,3.4)));
        colour=pigment*(.47+.52*lum+.18*rim+.24*pow(glint,6.));
        colour*=mix(vec3(1.),vec3(.79,.661,.546),uDusk);
        colour+=vec3(.115,.087,.028)*uDusk;
      }else if(vKind<17.656){
        float fleck=vnoise(vP.xz*.51+vP.y*.39);
        colour=pigment*moonlight*(.36+.63*lum)*(.931+.095*fleck+.025*sin(2.61*vP.y+fleck));
      }else{
        float line=abs(vUv.x-.5);
        float emb=max(smoothstep(.42,.445,line),1.-smoothstep(.017,.043,abs(line+.32*abs(vUv.y-.45)-.126)));
        colour=mix(pigment,vec3(1.,.733,.34),emb)*moonlight*(.46+.61*lum+.1*cos(vUv.x*11.));
      }
    }else{
      float scree=vnoise(vP.xz*.14+vP.y*.17);
      float drift=vnoise(vP.xz*.068+.31*scree+vP.y*.094);
      float snow=smoothstep(.44,.89,.57*drift+max(0.,N.y)*.42+smoothstep(53.,123.,vP.y)*.44+.22*step(.7,pigment.r));
      colour=mix(vec3(.22,.34,.42),vec3(.87,.94,.98),snow)*(.35+.79*lum)*moonlight*(.90+.17*scree);
    }
    vec3 lit=fireTint(colour,L,fire);`).replace('if(vFacade.x>0.){\n    vec2 toLamp','if(false){\n    vec2 toLamp');
  return material;
}

export function installGrove(game,material,prepare,simulation=game.terrain){
  const {THREE,terrain,scene}=game;
  if(!material.uniforms.uGrove)groveMaterial(material);
  const time=material.uniforms.uGrove;
  const springs=livingSprings(THREE,scene,material.uniforms,time);
  const parts=new Map();
  const skirt=prepare(new THREE.Mesh(new THREE.BufferGeometry(),material));
  skirt.name='Starfall · terraces and pools';
  skirt.frustumCulled=false;scene.add(skirt);
  const bake=quads=>houseGeometry(THREE,[{quads}],[{x:-100000,z:-100000}]);
  function update(mesh,quads){
    const old=mesh.geometry;
    mesh.geometry=bake(quads);old.dispose();
  }
  let ground=0,seen='',lastGround=-1,watch,lastGrove='';
  function refresh(){
    const sheds=game.garden.beds.sheds,houses=sheds.shown;
    const name=h=>[h.houseId,h.x,h.z,h.baseWorld,h.yaw,h.form.w,h.form.d,h.form.wall,h.form.roof,h.form.royal,h.form.stilts,h.form.support?.id].join(',');
    const base=(capital?terrain.bridges?.version??0:0)+'|'+houses.map((h,i)=>{
      if(!h.form.royal)return '';
      const d=sheds.doors[i]?.find(d=>d.side===0);
      return name(h)+(d?[d.s,d.x,d.z,d.run,d.width].join(','):'');
    }).filter(Boolean).join(';');
    const rebuild=!watch||base!==seen||watch.changed(houses,ground!==lastGround);
    if(rebuild){
      watch=sceneryProbes(terrain);watch.changed(houses,false);
      const quads=capital?capitalWorks(watch.surface,houses,{cascade,ornaments,lotus,doors:sheds.doors,clear:watch.clear}):
        staticWorks(watch.surface,houses,watch.clear);
      watch.commit();
      update(skirt,quads.filter(q=>q.kind!==17.4));
      update(springs.waterfall,quads.filter(q=>q.kind===17.4));
      seen=base;
    }
    lastGround=ground;
    const trees=game.garden.beds.wood.scan((x,z,t)=>t.ancient);
    const current=new Set(trees);
    for(const [t,{mesh}] of parts)if(!current.has(t)){
      scene.remove(mesh);mesh.geometry.dispose();parts.delete(t);
    }
    terrain.groveTrees=trees.map(t=>{
      const [x,,z]=t.root;
      const src=capital?heart:treeOfLife;
      const hero=hypot(x-src[0],z-src[1])<4;
      const tree={x,z,r:hero?10:7,height:hero?150:capital?69:87,hero};
      const near=houses.filter(h=>hypot(h.x-x,h.z-z)<(hero?119:72)+h.foot);
      let ref=parts.get(t);
      if(!ref){
        const mesh=prepare(new THREE.Mesh(new THREE.BufferGeometry(),material));
        mesh.name=hero?'Heartwood · Aster':'Spirit tree';mesh.frustumCulled=false;scene.add(mesh);
        ref={mesh};parts.set(t,ref);
      }
      // A local ground edit can affect the roots but an unrelated change at
      // the far end of the island should never rebuild the entire canopy.
      if(ground!==ref.ground){
        const levels=[terrain.height(x,z)];
        for(let i=0;i<12;i++){
          const a=i*T/12;
          for(let d=1;d<=3;d++)levels.push(terrain.height(x+d*tree.r*cos(a),z+d*tree.r*sin(a)));
        }
        ref.levels=levels.join(',');
        ref.ground=ground;
      }
      const key=ref.levels+'|'+near.map(name).join(';');
      if(key!==ref.key){
        ref.key=key;
        const model=tools();
        arbor(model,tree,near,terrain.height);
        update(ref.mesh,model.quads);
      }
      return tree;
    });
    // The public terrain wrapper supplies raised ground heights. The flight
    // and navigation simulations still use the original unwrapped terrain.
    for(const key of ['groveTrees','groveLamps','groveFair','groveDeer','groveCrests','grovePeaks','groveStairs','grovePads'])
      simulation[key]=terrain[key];
    const grove=terrain.groveTrees.map(t=>[t.x,t.z,terrain.height(t.x,t.z)].join(',')).join(';');
    if(rebuild||grove!==lastGrove)springs.refresh(terrain,terrain.groveTrees);
    lastGrove=grove;
  }
  let queued=false;
  const request=(soil=false)=>{
    if(soil)ground++;
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;refresh()});
  };
  addEventListener('cottage-scenery',refresh,{once:true});
  addEventListener('cottage-architecture',()=>request());
  addEventListener('cottage-stroke',e=>request(['soilblock','erase','water','road'].includes(e.detail)));
  addEventListener('cottage-history-change',()=>request(true));
  addEventListener('cottage-reset',()=>request(true));
  if(game.state.ready)request(true);
  game.groveFrame=t=>{time.value=t;};
}
