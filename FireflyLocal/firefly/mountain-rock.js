// Cross sections run from the buried foot to the crown. Width and height
// are independent so the same brush radius can cut a low sill or a tall spine.
import {elf} from './elf.js';
const profiles={
  slab:[[-.52,.83],[.08,1],[.26,.95],[.29,.81],[.35,.92],[.56,.82],[.62,.69]],
  basalt:[[-.45,.93],[.05,1],[.76,.97],[.96,.89],[1,.77]],
  spire:[[-.55,.84],[.08,1],[.24,.75],[.65,.52],[.73,.48],[.96,.17],[1,.07]],
  ridge:[[-.45,.8],[.11,1],[.32,.77],[.36,.81],[.57,.67],[.8,.43],[.97,.22],[1,.09]],
  snow:[[-.46,.86],[.12,1],[.37,.73],[.48,.74],[.76,.49],[.87,.31],[1,.04]]
};
const names=elf?{ore:'灵石',slab:'月石台',basalt:'冰晶柱',spire:'紫晶簇',ridge:'翠玉岭',snow:'雪峰'}:{ore:'矿石',slab:'板岩',basalt:'玄武岩柱',spire:'尖峰',ridge:'连峰',snow:'雪峰'};
export function rockPanel(state){
  const tray=document.createElement('div');
  tray.className='rock-tray';
  const silhouettes=[
    'M2 35L8 20 17 13 30 11 42 21 46 33 26 38Z',
    'M1 35L5 28 2 24 11 19 40 17 47 23 42 27 46 31 37 36Z',
    'M2 35V20L10 17 16 20V9L24 5 31 9V15L40 12 46 16V34L25 38Z',
    'M2 35L14 25 19 9 29 2 32 21 41 26 46 36Z',
    'M1 35L8 17 14 13 19 19 27 4 34 24 40 17 47 35Z',
    'M1 36L12 23 23 3 31 14 35 12 46 35Z'
  ];
  const facets=['M9 26L16 29 25 20 30 23 37 19M24 21L21 14','M4 25L19 28 42 25M7 31L20 33 39 30','M10 20V32M17 22V33M24 12V36M31 16V32M39 17V33','M12 32L22 27 27 8 28 30','M8 29L14 17 15 30 27 10 31 27 39 21','M12 23L23 5 30 16 35 14 40 25 32 21 29 24 23 16 20 23 17 20Z'];
  for(const [i,[key,name]] of Object.entries(names).entries()){
    const b=document.createElement('button');
    b.type='button';b.ariaLabel=name;b.setAttribute('aria-pressed',String(key===state.rockType));
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 48 41" stroke-linejoin="round"><path d="'+silhouettes[i]+'" fill="#7892a2" stroke="#101926" stroke-width="2"/><path d="'+facets[i]+'" stroke="'+(i===0?'#ffcb62':'#daf5ff')+'" stroke-width="2" fill="'+(i===5?'#daf5ff':'none')+'"/></svg>'+name;
    b.onclick=()=>{
      state.rockType=key;
      for(const el of tray.children)el.setAttribute('aria-pressed',String(el===b));
    };
    tray.append(b);
  }
  return tray;
}

export function strata(kind,x,y,z,r,seed,emit,perch=false,angle=null,vertical=1){
  let seq=seed|0;
  const rand=()=>((seq=Math.imul(1664525,seq)+1013904223|0)>>>0)/4294967296;
  const turn=angle??rand()*Math.PI*2,c=Math.cos(turn),s=Math.sin(turn);
  const transform=(u,h,v)=>[x+r*(c*u-s*v),y+h*r*vertical,z+r*(s*u+c*v)];
  function block(cx,cz,width,depth,height,profile=kind){
    const column=profile==='basalt',slab=profile==='slab',n=column?6:slab?8:11;
    const rotation=column?.21:rand()*.8,lean=(rand()-.5)*(column?.06:slab?.13:.5);
    const cut=rand()*.16-.08, colour=rand()*.115-.06;
    const ribs=Array.from({length:n},(_,i)=>{
      const a=i*Math.PI*2/n+rotation;
      const k=column?1:.68+rand()*.32;
      return [Math.sin(a)*k,Math.cos(a)*k,column?0:(rand()-.5)*(slab?.06:.22)];
    });
    let prev;
    for(const [t,w] of profiles[profile]){
      const ring=ribs.map(([u,v,d])=>{
        const stratum=t<0?(perch?-.09:t):height*(t+cut*u+d*Math.min(1,(1.03-t)*4));
        return transform(cx+width*(w*u+lean*t),stratum,cz+depth*(w*v-.12*t));
      });
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        if(prev){
          emit(prev[i],prev[j],ring[j],colour);
          emit(prev[i],ring[j],ring[i],colour);
        }else emit(ring[i],transform(cx,perch?-.09:t,cz),ring[j],colour);
      }
      prev=ring;
    }
    const top=prev.reduce((a,b)=>a.map((v,i)=>v+b[i]/n),[0,0,0]);
    for(let i=0;i<n;i++)emit(prev[i],prev[(i+1)%n],top,colour+.025);
  }
  if(kind==='basalt'){
    block(0,0,.42,.42,1.85);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      block(.62*Math.sin(a),.62*Math.cos(a),.37,.37,.56+rand()*1.06);
    }
  }else if(kind==='ridge'){
    block(-.11,0,.68,.72,1.38+rand()*.57);
    block(.51,.04,.51,.54,.73+rand()*.5);
    block(-.63,.12,.42,.42,.5+rand()*.62);
    block(.12,.43,.51,.58,.52);
  }else if(kind==='slab'){
    block(0,0,1,.83,1.03);
    block(-.44,.41,.58,.56,.52);
  }else{
    block(0,0,1,.95,kind==='snow'?2.32:2.71);
    block(.43,.16,.58,.59,.85+rand()*.74);
    block(-.4,-.37,.6,.51,.63+rand()*.48);
  }
}

export function outcrop(T,material,terrain,x,z,r,seed,rest,kind){
  const pos=[],grain=[],look=[],index=[],floor=rest?.host?rest.y:terrain.height(x,z);
  let top=0,bottom=0,reach=0;
  strata(kind,x,floor,z,r,seed,(a,b,c,tint)=>{
    for(const [u,h,v] of [a,b,c]){
      const t=(h-floor)/r;
      const y=t<0&&!rest?.host?Math.min(h,terrain.height(u,v)-.12*r):h;
      reach=Math.max(reach,Math.hypot(u-x,v-z));top=Math.max(top,y-floor);bottom=Math.min(bottom,y-floor);
      index.push(pos.length/3);
      pos.push(u,y,v);grain.push(u/16,y/16,v/16);
      look.push(.55+.44*Math.min(1,Math.max(0,t)*1.8),0,tint,kind==='snow'?2+Math.min(2.8,Math.max(0,t)):elf&&kind==='spire'?8:elf&&kind==='basalt'?5:0);
    }
  },!!rest?.host);
  const geo=new T.BufferGeometry();
  for(const [key,array,n] of [['position',pos,3],['aGrain',grain,3],['aLook',look,4]])
    geo.setAttribute(key,new T.BufferAttribute(new Float32Array(array),n));
  geo.setIndex(index);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);
  mesh.userData={index,rocks:[{x,y:floor+(top+bottom)*.5,z,size:r,kind,reach,
    rayReach:Math.hypot(reach,(top-bottom)*.5),range:[0,index.length],span:[0,index.length],moss:0,shown:true}]};
  return mesh;
}

export const cliffShader=`
  float bands=vnoise(vP.xz*.134+vec2(vP.y*.47,vP.y*.12));
  float cracks=vnoise(vP.xz*.55+vP.y*.13);
  float lightness=clamp(.20+L*.57+.08*N.y+.135*(bands-.5)+.07*(cracks-.5),.05,1.);
  vec3 stone=mix(vec3(.075,.088,.138),vec3(.52,.606,.65),lightness);
  float cap=smoothstep(3.12,3.56,vLook.w+.39*N.y+.45*(bands-.5)+.2*(cracks-.5));
  colour=mix(stone,vec3(.78,.914,1.)*(.56+.54*lightness),cap);
  mossy=0.;`;
