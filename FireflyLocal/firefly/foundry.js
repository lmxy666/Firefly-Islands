import {dwarf} from './dwarf.js';
// Human islands do not fetch the Blender mesh library.
const {kit,palette}=dwarf?await import('./foundry-data.js'):{};
const metals={wood:0,wine:17.6,ember:17.75,iron:16.12,steel:16.22,coal:16.32,brass:17.25,edge:16.42,copper:16.54,rune:17.4,heat:16.65,jade:16.76,roof:16.86};
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const normal=([a,b,,d])=>{
  const [x,y,z]=sub(b,a),[u,v,w]=sub(d,a);
  return [y*w-z*v,z*u-x*w,x*v-y*u];
};
function visit(name,transform,emit){
  for(const [material,[points,faces]] of Object.entries(kit[name])){
    const mapped=[];
    for(let i=0;i<points.length;i+=3)mapped.push(transform(points[i],points[i+1],points[i+2]));
    for(let i=0;i<faces.length;i+=4){
      const quad=faces.slice(i,i+4).map(k=>mapped[k]);
      emit(metals[material],quad);
    }
  }
}
export function cast(name,transform,face,roof=false){
  visit(name,transform,(key,q)=>{
    const n=normal(q);
    // Preserve roof selection even when the cursor is over a finial or a relief.
    let info=null;
    if(roof){
      const x=q.reduce((a,v)=>a+v[0],0),z=q.reduce((a,v)=>a+v[2],0);
      const side=Math.abs(x)/roof.w>Math.abs(z)/roof.d?(x>0?1:3):(z>0?0:2);
      info={roofSide:side};
    }
    face(key,q,n,0,null,info);
  });
}
export function foundryRoof(f,face){
  const round=f.type==='round',w=f.w+1.15,d=f.d+1.15,r=f.roof,base=f.wall+.11;
  const unit=Math.min(w/10,d/10,1.45),c=f.crown??(round?.025:.29);
  // Map the Blender courses back to the same roof envelope used by window picking.
  cast(round?'kiln':'vault',(x,y,z)=>{
    const t=y*.1;
    if(round){
      const scale=1+10*t*(c*.49-.007)/Math.max(.2,Math.hypot(x,z));
      return [x*w*.1*scale,base+t*r,z*d*.1*scale];
    }
    const shift=t*(c-.52)*d;
    return [x*w*.1,base+t*r,z*d*.1+Math.sign(z)*shift];
  },face,f);
  if(r<2)return;
  const peak=base+r;
  if(round){
    const k=Math.min(unit,r/7);
    cast('crown',(x,y,z)=>[x*k,peak+k*(y-1)-r*.09,z*k],face,f);
  }else{
    const sideHasPane=side=>f.windows?.some(o=>o.surface==='roof'&&o.side===side);
    const facade=sideHasPane(0)?2:0;
    const size=Math.min(w/6.9,d/5.3,r/7.35,1.82);
    if(!sideHasPane(facade)){
      const sign=facade? -1:1;
      cast('pediment',(x,y,z)=>[sign*x*size,base+y*size,sign*(d+Math.min(d*.11,1.45)+z*size)],face,f);
    }
    if(sideHasPane(0)){
      const t=Math.max(...f.windows.filter(o=>o.surface==='roof'&&o.side===0).map(o=>o.h));
      const lift=t*r+6.1,scale=Math.min((r-lift)/6.5,w*(1-lift/r)*.15);
      if(scale>.55)cast('pediment',(x,y,z)=>[x*scale,base+lift+y*scale,d*(1-(1-c)*lift/r)+1+z*scale],face,f);
    }
    const stacks=f.parts?.some(o=>['chimney','fireplace','attic','belfry','watch','spire','garden'].includes(o.kind));
    if(!stacks){
      const k=Math.min(unit,r/7);
      for(const s of [-1,1]){
        if(sideHasPane(s===1?1:3))continue;
        const y0=base+r*.55;
        cast('stack',(x,y,z)=>[s*w*.36+x*k,y0+y*(r*.16+k*(s>0?1.57:1.19)/2),-d*c*.43+z*k],face,f);
      }
    }
  }
}
export function mountedCasting(name,pos,panel){
  visit(name,pos,(k,q)=>panel(k,q,0));
}
export function castPart(item,radius,pos,panel){
  const emit=(k,q)=>panel(k,q,0);
  if(item.kind==='cog'){
    const k=radius/6.8;
    visit('cog',(x,y,z)=>pos(x*k,y*k,.47+z*k),(kind,q)=>panel(kind,q,.04,6));
    return true;
  }
  if(['mask','anvil','standard','brazier'].includes(item.kind)){
    const k=radius/3;
    visit(item.kind,(x,y,z)=>pos(x*k,y*k,.41+z*k),emit);
    return true;
  }
  if(item.kind==='awning'||item.kind==='balcony'){
    visit(item.kind,(x,y,z)=>pos(x*radius/4,y,z),emit);
    return true;
  }
  if(item.kind==='clock')visit('dial',(x,y,z)=>pos(x*radius,y*radius,z),emit);
  if(item.kind==='mill'){
    for(let i=0;i<4;i++)visit('blade',(x,y,z)=>pos(x*radius/16,y*radius/16,3.08+z,.31+i*Math.PI/2),
      (k,q)=>panel(k,q,.02,6));
  }
  return false;
}
// The editor previews, the live room and the first-person mesh builder all call piece().
// One cached buffer per material per item. UVs follow the broad face of each board.
export function foundryPiece(T,kind,off,p,shared,finish,mesh,glow){
  for(const [key,[v,faces]] of Object.entries(kit[kind])){
    const geometry=shared('foundry/'+kind+'/'+key,()=>{
      const xyz=[],uv=[];
      for(let i=0;i<faces.length;i+=4){
        const [a,b,c,d]=faces.slice(i,i+4);
        const vertex=j=>v.slice(3*j,3*j+3);
        const n=normal([a,b,c,d].map(vertex)).map(Math.abs);
        const axis=n.indexOf(Math.max(...n));
        for(const j of c===d?[a,b,c]:[a,b,c,a,c,d]){
          const [x,y,z]=vertex(j);
          xyz.push(x,y,z);uv.push((axis===0?z:x)*.22,(axis===1?z:y)*.22);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      return g;
    });
    const channel=['wood','cedar'].includes(key)?3:['linen','leather','teal','wine','lapis'].includes(key)?4:0;
    const mat=key==='heat'?(off?finish(0x886345,0):glow):finish(parseInt(palette[key],16),channel);
    mesh(p,geometry,mat,0,0,0,1,1,1);
  }
  return p;
}
