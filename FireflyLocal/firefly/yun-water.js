import {falls,gardenPools,waterfallLip,noise,clamp,soft} from './yun-map.js';
import {islandSave} from './island-save.js';
import {tools} from './grove-arbor.js';
const {PI,sin,cos,min,max,abs,sqrt,round}=Math,tau=2*PI;
const chutes=falls.map(spec=>({spec,lip:waterfallLip(spec)}));

// The top edge follows the edited, slanted pond surface. Downstream each
// strip follows gravity. Split spray speeds stop the effect looking like a
// scrolling texture, even at walking distance.
export function curtain(T,t,custom=null){
  const pos=[],uv=[],drop=[],index=[];
  function strip(origin,lip,y,x,w,length,layer,seed){
    const cols=layer?4:18,rows=layer?32:50;
    const drift=layer?noise(seed)*8-4:0;
    const angle=layer?seed*2.38:0;
    for(let j=0;j<=rows;j++){
      const inlet=j<5,age=(j-5)/(rows-5),d=max(0,age);
      const z=inlet?lip-9+1.8*j:lip+2.45*soft(0,.12,d)+d*(13+noise(seed)*5);
      const level=inlet?t.water.levelAt(x,z):y;
      const base=inlet&&Number.isFinite(level)?level+.17:y+.18-d*d*length;
      const r=w*(.94+.18*soft(.5,.99,d)+.11*sin(2*PI*d+angle));
      const off=drift*soft(.15,.94,d)+.93*d*sin(6*d+seed);
      for(let i=0;i<=cols;i++){
        const a=i/cols,u=a*2-1,run=inlet?-.13*(1-j/5):d;
        const px=x+r*u+off,pz=z+(layer?-.17*cos(3*d):0)+
          min(1,d*15)*(.31*cos(u*8+angle)+.31*sin(seed+u*4)+d*(layer*1.85+.92*u));
        const h=base+.32*max(0,1-abs(d-.044)*10)*cos(u*6+angle)-.35*u*u;
        const v=pos.length/3;pos.push(px,h,pz);uv.push(a,run);drop.push(seed,layer,origin);
        if(i&&j)index.push(v-cols-2,v-cols-1,v,v-cols-2,v,v-1);
      }
    }
  }
  if(custom){
    const {w,length,y,seed}=custom;
    strip(0,0,y,0,w,length,0,seed);
    for(let k=0;k<4;k++)strip(0,0,y,(k%2?1:-1)*w*(.54+.11*k),w*.28,length,.31+k*.23,seed+k+1);
  }else for(const [id,{spec:[,x,z,w,length],lip}] of chutes.entries()){
    const y=t.water.levelAt(x,lip-.5);
    if(!Number.isFinite(y)||t.water.at(x,z+.5)>-.35||t.water.at(x,lip-2)>-.45)continue;
    const width=min(w,-t.water.at(x,lip-2)*1.17);
    strip(id,lip,y,x,width,length,0,23+id);
    for(let k=0;k<4;k++){
      const side=(k%2?1:-1)*width*(.64+noise(id+k+39)*.29);
      strip(id,lip,y,x+side,(.19+noise(81+k*53+id)*.22)*width,length,.31+k*.23,73*id+15*k+.1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('aDrop',new T.Float32BufferAttribute(drop,3));
  geo.setIndex(index);return geo;
}
export function waterSilk(T,uniforms){
  return new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    vertexShader:`
    attribute vec3 aDrop;
    uniform float uTime,uWind,uPass;
    varying vec2 vUV;
    varying vec3 vDrop;
    void main(){
      vUV=uv;vDrop=aDrop;
      vec3 p=position;
      float fall=max(0.,uv.y);
      float gust=sin(fall*13.5+uTime*1.05+aDrop.x);
      p.x+=fall*((.6+.92*uWind)*gust+1.53*aDrop.y*sin(uTime*.74+fall*18.));
      p.z+=fall*.95*sin(uv.x*14.+uTime*1.5+fall*12.)*(.47+.61*aDrop.y);
      gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    uniform float uTime,uDusk,uFreeze;
    varying vec2 vUV;
    varying vec3 vDrop;
    float noiseAt(vec2 p){
      vec2 f=fract(p),g=f*f*(3.-2.*f);
      vec2 b=floor(p);
      vec4 dots=dot(b,vec2(5.381,74.91))+vec4(0.,5.381,74.91,80.291);
      vec4 q=fract(sin(dots)*3258.267);
      return mix(mix(q.x,q.y,g.x),mix(q.z,q.w,g.x),g.y);
    }
    void main(){
      float seed=vDrop.x;
      float fringe=vDrop.y;
      float fall=vUV.y;
      float speed=.49+.055*cos(seed*.51);
      float t=fall-uTime*speed;
      float x=vUV.x+.016*sin(fall*18.+uTime*1.9+seed);
      float strands=noiseAt(vec2(x*(11.-5.*fringe)+seed,t*6.8));
      float silk=noiseAt(vec2(x*(32.-13.*fringe)+.44*strands+seed,t*9.));
      float foam=noiseAt(vec2(x*17.+seed,t*37.));
      float mist=smoothstep(.61,1.,fall+.22*(strands-.21));
      float edge=1.-smoothstep(.66,1.,abs(2.*x-1.)+.28*(silk-.5));
      float alpha=edge*smoothstep(-.13,.035,fall)*(1.-mist);
      alpha*=mix(.91,.53,fringe)*(.67+.45*strands);
      if(alpha<.008)discard;
      float lobe=1.-smoothstep(.012,.13,abs(fall-.043));
      float glint=smoothstep(.57,.81,foam+.44*lobe);
      float light=clamp(.26+.23*smoothstep(.035,.61,fall)+
        .34*strands+.21*silk+.24*glint+.27*fringe+.25*uFreeze,0.,1.);
      vec3 color=mix(vec3(.12,.61,.681),vec3(.935,1.,1.),light);
      color+=vec3(.24,.32,.35)*smoothstep(.72,.93,silk)*glint;
      color*=mix(vec3(1.),vec3(.405,.594,.85),uDusk);
      gl_FragColor=vec4(color,alpha);
    }`
  });
}

// Lily pads leave a notch; cupped petals are separate faces so the flower
// reads from shore, above, and from the windows across the water.
// A new pond uses the same lotus generator as the five landscaped pools.
// Thin out drag samples and test the current shoreline so undoing, erasing
// or draining a pond removes the floating leaves along with its water.
export function lotusPools(entries){
  const pools=gardenPools.slice(),stack=[],redo=[];
  for(const action of entries){
    if(action==='undo'){if(stack.length)redo.push(stack.pop());}
    else if(action==='redo'){if(redo.length)stack.push(redo.pop());}
    else{stack.push(action);redo.length=0;}
  }
  const sites=new Map();
  for(const stroke of stack){
    if(stroke?.tool!=='water'||stroke.pick?.waterMode!=='pond')continue;
    const width=stroke.pick.size?.water||4;
    for(const [x,z] of stroke.flowHits||stroke.sites||[]){
      if(!Number.isFinite(x+z)||gardenPools.some(([u,v,w,d])=>Math.hypot((x-u)/w,(z-v)/d)<1.03))continue;
      const k=Math.round(x/6)+':'+Math.round(z/6);
      if(!sites.has(k)&&sites.size<245)sites.set(k,[x,z,width,width,noise(x+z)<.36,true]);
    }
  }
  return pools.concat(Array.from(sites.values()));
}
function lotusBed(g,t,pools){
  const {face,tube}=g;
  const jade=[.144,.572,.348],sun=[1,.761,.23];
  for(const [j,[cx,cz,w,d,white,planted]] of pools.entries()){
    const count=planted?max(2,min(11,round(w*d*.18))):55;
    for(let i=0;i<count;i++){
      const k=241*j+i,a=i*2.399963,r=planted?(i===1?0:.28+.64*noise(11+k)):.43+.63*noise(11+k);
      const x=cx+cos(a)*w*r,z=cz+sin(a)*d*r,y=t.water.levelAt(x,z);
      const depth=-t.water.at(x,z);
      if(!Number.isFinite(y)||depth<(planted?.71:1.7))continue;
      const R=min(.69+1.64*noise(k+137),depth*.97),angle=6.28*noise(k+28);
      const center=y+.17+.23*noise(k+8);
      const c=j%2?[.198,.596,.315]:jade;
      const leaf=(u,v)=>{
        const q=u*5.8+angle,L=R*v*(1+.057*cos(q*4.4));
        return [x+cos(q)*L,center+v*v*R*(.085+.054*sin(q*5.7)+.052*cos(q)),z+L*sin(q)];
      };
      for(let l=0;l<12;l++){
        const a=l/12,b=(l+1)/12;
        face([leaf(a,.024),leaf(a,1),leaf(b,1),leaf(b,.024)],c,17.46,.085*cos(3.8*l)+.102*noise(k));
      }
      if(i%4!==1)continue;
      const h=.87+noise(k+1),m=R*.34+.34;
      tube([[x,y-.43,z,.082],[x,y+h,z,.053]],c,17.46,4);
      for(let l=0;l<14;l++){
        const q=l*2.39,u=l<7?1:.71;
        const petal=(q,d,v)=>[x+m*d*u*cos(q),y+h+v*m*(1.58-u),z+m*d*u*sin(q)];
        const tint=white&&k%3?[1,.905,.766]:l<7?[1,.378,.534]:[1,.742,.82];
        face([petal(q,.03,0),petal(q-.48,.64,.28),petal(q,1.16,1.24),petal(q+.48,.64,.28)],tint,17.46,.16);
      }
      g.gem(x,y+h+.22*m,z,.25*m,.46*m,sun,17.42);
    }
  }
}
export function setupWater(game,base,make){
  const {THREE:T,terrain}=game,pads=make('碧荷 · 琼英');
  const cascade=new T.Mesh(new T.BufferGeometry(),waterSilk(T,base.uniforms));
  cascade.name='九天悬泉';cascade.renderOrder=3;cascade.frustumCulled=false;
  game.scene.add(cascade);
  let previous='',lastWater='';
  function survey(){
    const t=terrain.water;
    const reading=[];
    for(const {spec:[,x,z],lip} of chutes){
      for(const d of [z+.5,lip-7,lip-2,lip-.5])reading.push(t.at(x,d),t.levelAt(x,d));
    }
    const waterKey=reading.join(',');
    if(lastWater!==waterKey){
      lastWater=waterKey;
      cascade.geometry.dispose();cascade.geometry=curtain(T,terrain);
      cascade.visible=cascade.geometry.index.count>0;
    }
    const pools=lotusPools(islandSave?.entries()||[]);
    reading.length=0;
    for(const [x,z,w,d,r,planted] of pools){
      reading.push(x,z,w,d);
      if(planted){
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const u=x+i*w*.5,v=z+j*d*.5;
          reading.push(t.at(u,v),t.levelAt(u,v));
        }
        continue;
      }
      for(let i=0;i<7;i++)for(let j=0;j<7;j++){
        const u=x+(i-3)*w*.31,v=z+(j-3)*d*.31;
        reading.push(t.at(u,v),t.levelAt(u,v));
      }
    }
    const signature=reading.join(',');
    if(signature===previous)return;
    previous=signature;
    const g=tools();lotusBed(g,terrain,pools);pads(g.quads);
  }
  return survey;
}
