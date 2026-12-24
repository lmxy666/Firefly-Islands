import {quarryCut} from './cliff-cuts.js';

// Retain uncut rock only in the buildable portion of the ridge. The kilns,
// gates, animated gears, waterfalls, frozen peaks and underground skirt are
// rendered in one immutable batch. Only re-cut the nearby rock when building.
export function quarryPages(){
  const pages=new Map();
  function remember(points,kind,tone=0){
    const a=points[0],b=points[1],c=points[2];
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
    const k=Math.floor(x/86)+':'+Math.floor(z/72);
    let p=pages.get(k);
    if(!p){
      p={id:k,raw:[],key:null,left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity,low:Infinity};
      pages.set(k,p);
    }
    for(let i=0;i<3;i++){
      const [u,v,w]=points[i];
      p.left=Math.min(p.left,u);p.right=Math.max(p.right,u);
      p.top=Math.min(p.top,w);p.bottom=Math.max(p.bottom,w);p.low=Math.min(p.low,v);
    }
    p.raw.push([a,b,c,kind,tone]);
  }
  function update(sites,bake){
    const buildings=sites.map(h=>{
      const f=h.form,s=Math.abs(Math.sin(h.yaw)),c=Math.abs(Math.cos(h.yaw));
      const w=f.w+.34,d=f.d+.34+(f.quarry?5:0);
      return {h,dx:c*w+s*d,dz:s*w+c*d,roof:h.baseWorld+f.wall+f.roof+1,
        id:[h.x,h.z,h.baseWorld,h.yaw,f.w,f.d,f.wall,f.roof,f.quarry].join(',')};
    });
    for(const p of pages.values()){
      const eligible=buildings.filter(({h,dx,dz,roof})=>roof>=p.low&&h.x+dx>=p.left&&h.x-dx<=p.right&&h.z+dz>=p.top&&h.z-dz<=p.bottom);
      const stamp=eligible.map(b=>b.id).join(';');
      if(stamp===p.key)continue;
      const emit=bake(p);
      const draw=quarryCut(emit.face,eligible.map(b=>b.h));
      for(const [a,b,c,kind,tone] of p.raw)draw([a,b,c,c],kind,tone);
      emit.finish();
      p.key=stamp;
    }
  }
  return {remember,update,pages};
}
