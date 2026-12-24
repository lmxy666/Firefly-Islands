import {square,stalls,lampRows} from './willowbrook.js';
import {houseGeometry} from './house-builder.js';

// Town fixtures share the house shadow and daylight passes in one additional batch.
// Kind 17.25 is reserved in this material for dyed cloth, crops and fountain jets.
export function brookMaterial(material){
  material.uniforms.uFountain={value:0};
  material.fragmentShader='uniform float uFountain;\n'+material.fragmentShader.replace('else if(vKind>15.5)',`
    else if(abs(vKind-17.25)<.05){
      colour=vFacade*(.48+.71*clamp(L,0.,1.));
      if(vTone>.5){
        float wave=.5+.5*sin(vUv.y*6.-uFountain*6.+sin(7.*vP.x+uFountain));
        colour+=vec3(.19,.22,.21)*wave*wave*(1.-.74*uDusk);
      }
    }else if(vKind>15.5)`);
  return material;
}
export function installBrook(game,material,prepare){
  const {THREE:T,terrain,scene}=game;
  const mesh=prepare(new T.Mesh(new T.BufferGeometry(),material));
  mesh.name='Willowbrook commons';mesh.frustumCulled=false;
  if(!material.uniforms.uFountain)brookMaterial(material);
  material.uniforms.uFountain=game.tools.houses.facadeMaterial.uniforms.uPatina;
  scene.add(mesh);
  const fixtureSites=[];
  function rebuild(){
    mesh.geometry.dispose();
    const height=fixtureSites.length?terrain.blocks.surfaceHeight:(x,z)=>{fixtureSites.push([x,z]);return terrain.blocks.surfaceHeight(x,z);};
    mesh.geometry=houseGeometry(T,[{quads:commons(height)}],[{x:-1e5,z:-1e5}]);
  }
  let queued=false,signature;
  function schedule(){
    if(queued)return;
    queued=true;requestAnimationFrame(()=>{
      queued=false;
      // Stroke history also fires on cosmetic edits and normal building.
      // Re-bake only when the ground supporting a fixture actually moves.
      const next=fixtureSites.map(([x,z])=>terrain.blocks.surfaceHeight(x,z)).join(',');
      if(next===signature)return;
      signature=next;rebuild();
    });
  }
  addEventListener('cottage-scenery',()=>{rebuild();signature=fixtureSites.map(([x,z])=>terrain.blocks.surfaceHeight(x,z)).join(',');},{once:true});
  addEventListener('cottage-stroke',e=>{if(e.detail==='soilblock'||e.detail==='erase')schedule();});
  addEventListener('cottage-history-change',schedule);
  addEventListener('cottage-reset',schedule);
  if(game.state.ready)schedule();
}

export function commons(height){
  const out=[],tau=Math.PI*2,water=[.27,.73,.78],cream=[1,.87,.62],red=[.91,.29,.2],teal=[.14,.62,.61],gold=[1,.68,.21];
  function face(points,kind,tone=0,tex){
    const [p,q,,r]=points,a=q.map((x,i)=>x-p[i]),b=r.map((x,i)=>x-p[i]);
    const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],m=Math.hypot(...n);
    if(m<.00001)return;
    const w=Math.hypot(...a),h=Math.hypot(...b);
    const facade=Array.isArray(kind)?kind:null;
    out.push({points,normal:n.map(v=>v/m),tone,kind:facade?17.25:kind,facade,uv:tex||[[0,0],[w,0],[w,h],[0,h]]});
  }
  function shell(bottom,top,kind,tone=0,caps=true){
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length;
      face([bottom[i],bottom[j],top[j],top[i]],kind,tone);
    }
    if(caps){face(top,kind,tone);face(bottom.slice().reverse(),kind,tone);}
  }
  function block(x,y,z,w,h,d,kind=0,tone=0){
    const ring=y=>[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]];
    shell(ring(y),ring(y+h),kind,tone);
  }
  function lathe(x,y,z,profile,count=24){
    const ring=(r,h)=>Array.from({length:count},(_,i)=>[x+r*Math.sin(i*tau/count),y+h,z+r*Math.cos(i*tau/count)]);
    let last=ring(...profile[0]);
    for(const [r,h,kind,tone] of profile.slice(1)){
      const next=ring(r,h);
      shell(last,next,kind,tone,false);last=next;
    }
  }
  const {x,z,r}=square,y=height(x,z);
  for(let j=-5;j<=5;j++)for(let i=-7;i<=7;i++){
    if(Math.abs(i)+Math.abs(j)>11)continue;
    const u=x+i*4+(j%2)*1.6,v=z+j*2.7;
    block(u,height(u,v)-.46,v,3.97,.64,2.67,20,.014+.055*Math.sin(i*5+j*9));
  }
  lathe(x,y,z,[[r,0],[r,.46,16],[r-.58,.68,20],[r-.58,1.42,16],[r-.27,1.5,20],[r-.27,1.83,20],[r-1.1,1.83,20],[r-1.1,1.52,16],[.01,1.52,water,1]]);
  lathe(x,y,z,[[1.8,1.4],[1.45,2,20],[.83,2.34,16],[.66,4,20],[2.35,4.62,16],[2.58,5.13,20],[2.58,5.38,18],[.58,5.38,water,1],[.41,6.54,20],[.84,6.73,18],[.75,7.27,18],[.01,7.81,18]],16);
  for(let i=0;i<8;i++){
    const ang=tau*i/8,s=Math.sin(ang),c=Math.cos(ang);
    const arc=(t,u,v)=>[x+s*(2.27+t*2.6+v)+c*u,y+5.32+t*1.48-5.4*t*t,z+c*(2.27+t*2.6+v)-s*u];
    const ring=t=>[arc(t,-.091,.09),arc(t,.091,.09),arc(t,.091,-.09),arc(t,-.091,-.09)];
    for(let j=0;j<12;j++)shell(ring(j/12),ring((j+1)/12),water,1,false);
    lathe(x+s*4.75,y,z+c*4.75,[[.65,1.53],[.52,1.61,water,1],[.34,1.52,water,1]],9);
  }

  stalls.forEach(([x,z,a],index)=>{
    const dir=Math.cos(a),base=height(x,z),dye=[red,teal,[.45,.46,.81],gold][index];
    const b=(u,h,v,w,t,d,k=0,l=0)=>block(x+dir*u,base+h,z+v,w,t,d,k,l);
    b(0,-.63,0,5.7,1.01,8.4);
    for(const u of [-2.46,2.46])for(const v of [-3.8,3.8]){
      b(u,.3,v,.33,6.4,.33);b(u,.41,v,.51,.47,.51,18);
      b(u,6.56,v,.5,.4,.5,18);
    }
    for(let i=0;i<8;i++){
      const k=i%2?cream:dye;
      const v=z+(i-4)*1.12;
      for(const sign of [-1,1]){
        const u=x+sign*3.32;
        const p=[[x,base+8.07,v],[u,base+6.53,v],[u,base+6.53,v+1.12],[x,base+8.07,v+1.12]];
        face(sign<0?p:p.reverse(),k);
        b(sign*3.32,5.8,v-z+.56,.099,.74,1.12,k);
        lathe(u,base,v+.56,[[.01,5.5],[.48,5.81,k]],6);
      }
    }
    b(1.49,.36,0,1.85,1.94,7.6);b(1.49,2.3,0,2.17,.27,7.8,0,.18);
    for(let i=-1;i<=1;i++){
      b(1.5,2.56,i*2.3,1.94,.41,2.14,0,.09);
      for(let q=-1;q<=1;q++)for(let j=0;j<2;j++){
        const k=[red,gold,[.57,.82,.25],[.52,.24,.51]][(index+i+1)%4];
        lathe(x+dir*(1.16+j*.67),base,z+i*2.3+q*.62,[[.23,2.92],[.326,3.18,k],[.17,3.46,k],[.01,3.51,k]],6);
      }
    }
    b(2.4,4.53,-3.38,.6,.92,.6,19);b(2.4,5.44,-3.38,.83,.19,.83,18);b(2.4,5.62,-3.38,.09,1,.09,18);
  });
  for(let v=78;v<131;v++){
    const h=height(240,v);
    block(240,h-1.66,v,8.6,2.04,1.016,20,.01);
    for(const x of [236.2,243.8])block(x,h+.381,v,.23,.015,.91,18);
    if(v%2===0)for(const x of [235.23,244.77])
      block(x,h-1.32,v,.97,2.23,2.01,16,.04);
  }
  for(const v of lampRows)for(const u of [232,248]){
    const h=height(u,v);
    block(u,h-.38,v,1.35,1.31,1.35,16);
    block(u,h+.9,v,.42,5.3,.42,18);
    block(u,h+6.2,v,1.57,.27,1.57,18);
    block(u,h+6.47,v,1.23,1.81,1.23,19);
    lathe(u,h,v,[[1.39,8.28],[.19,9.26,18],[.01,9.55,18]],6);
  }
  // The town's colours follow the procession from the south gate to the
  // fountain. Keep the cloth above the walkers and rig it to existing posts.
  const bunting=[red,cream,teal,gold,[.46,.42,.78]];
  for(const [i,v] of [131,162,311,344].entries()){
    const left=height(232,v)+9.14,right=height(248,v)+9.14;
    const rope=(t,drop=0,dz=0)=>[232+16*t,left+(right-left)*t-4*t*(1-t)*.84-drop,v+dz];
    for(let j=0;j<24;j++){
      const a=j/24,b=(j+1)/24;
      face([rope(a,.092),rope(b,.092),rope(b),rope(a)],0);
    }
    for(let j=0;j<9;j++){
      const mid=(j+1)/10,w=.038,long=j===4?1.83:1.3;
      const p=(t,y)=>rope(mid+w*t,y,.06*y+.075*Math.cos(j*2.3)*y);
      const dye=bunting[(i+2*j)%bunting.length];
      face([p(-.14,long),p(.14,long),p(1,.02),p(-1,.02)],dye);
      face([p(-.83,.24),p(.83,.24),p(.91,.12),p(-.91,.12)],cream);
      if(j%2===0){
        const point=(t,y)=>{const [x,h,z]=p(t,y);return [x,h,z+.026]};
        face([point(-.34,.66),point(0,.93),point(.34,.66),point(0,.41)],dye===cream?red:cream);
      }
    }
  }
  // Grain rows follow the hillside. Each seed head and stem is a crossed pair of blades.
  for(let i=0;i<8;i++)for(let j=0;j<26;j++){
    const u=331+i*2+j*.12,v=282+j*.58+.19*Math.sin(45*i+j),h=height(u,v),t=2.35+.38*Math.sin(i*8+j*14);
    for(const [x,z] of [[.19,.04],[0,.22]]){
      face([[u-x,h-.2,v-z],[u+x,h-.2,v+z],[u+x+.23,h+t,v+z],[u-x+.23,h+t,v-z]],[.66,.63,.19]);
      face([[u-x+.23,h+t,v-z],[u+x+.23,h+t,v+z],[u+.51,h+t+.95,v],[u+.43,h+t+.93,v]],i%2?gold:[.98,.83,.38]);
    }
  }
  return out;
}
