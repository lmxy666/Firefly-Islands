const TAU=2*Math.PI;
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
function random(a,b,s){
  const n=Math.sin(a*41.35+b*63.71+s*19.23)*43758.5453;
  return n-Math.floor(n);
}
function normal(a,b,c){
  const x=b.map((v,i)=>v-a[i]),y=c.map((v,i)=>v-a[i]);
  return [x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
}

// Each course hides the thin head of the preceding course. The exposed nose
// has two facets and a dark return, including at the silhouette of the eave.
function courses(surface,widthAt,length,wrapped,seed,face,metadata,pitch=1.47,tileWidth=2.05){
  const rows=Math.max(1,Math.min(26,Math.round(length/pitch)));
  for(let row=0;row<rows;row++){
    const t=row/rows,width=widthAt(t);
    const count=Math.max(wrapped?6:1,Math.min(wrapped?96:36,Math.round(width/tileWidth)));
    const phase=row%2*.5;
    const boundary=j=>(j-phase+.12*(random(row,(j+count)%count,seed)-.5))/count;
    for(let j=0;j<count+(wrapped?0:1);j++){
      const l=wrapped?boundary(j):j===0?0:Math.max(0,boundary(j)),r=wrapped?boundary(j+1):Math.min(1,boundary(j+1));
      if(r-l<.10/count)continue;
      const variation=random(row,j,seed+2),u=(l+r)*.5;
      const gap=Math.min(.016/Math.max(1,width),(r-l)*.035);
      const start=t-(.085+.075*variation)/rows,end=Math.min(1,(row+1.15)/rows);
      const axis=normal(surface(u,t),surface(u+.001,t),surface(u,t+.001));
      const len=Math.hypot(...axis)||1,n=axis.map(v=>v/len*(axis[1]<0?-1:1));
      const wave=s=>.078*Math.sin(TAU*(2*s+row*.065)+seed)+.032*Math.sin(TAU*(5*s-row*.08));
      const pos=(s,t,h)=>surface(s,Math.min(1,t+wave(s)/rows)).map((v,k)=>v+n[k]*h);
      const nose=.22+variation*.095;
      const lo=[l+gap,u,r-gap].map((s,i)=>pos(s,start+(i===1?-.085:.035)/rows,nose+(i===1?.105:0)));
      const hi=[l+gap,u,r-gap].map((s,i)=>pos(s,end,.038+(i===1?.048:0)));
      const bottom=lo.map(p=>p.map((v,i)=>v-n[i]*nose));
      const tone=(variation-.5)*.13,meta=metadata(u);
      function emit(kind,v,tone){
        const norm=normal(v[0],v[1],v[3]);
        face(kind,v,norm,tone,[[0,0],[1,0],[1,1],[0,1]],meta);
      }
      for(let k=0;k<2;k++){
        emit(13,[lo[k],lo[k+1],hi[k+1],hi[k]],tone);
        emit(14,[bottom[k],bottom[k+1],lo[k+1],lo[k]],tone);
      }
      for(const k of [0,2]){
        const v=[bottom[k],lo[k],hi[k],hi[k].map((x,i)=>x-n[i]*.038)];
        emit(14,k===0?v:v.reverse(),tone);
      }
    }
  }
}

// Taper the tile count with each ring on a cone. Angular intervals cross the
// first meridian so the tower has no vertical seam or permanent radial grooves.
export function houseRoofTiles(eave,end,round,seed,face){
  if(round){
    const radius=eave[0][2],top=end[0][2],rise=end[0][1]-eave[0][1];
    const surface=(u,t)=>{const r=radius+(top-radius)*t;return [r*Math.sin(TAU*u),eave[0][1]+rise*t,r*Math.cos(TAU*u)];};
    courses(surface,t=>TAU*(radius+(top-radius)*t),Math.hypot(radius-top,rise),true,seed,face,
      u=>({roofSide:Math.floor(((u%1+1)%1)*eave.length)}));
    if(top>1.25){
      const crown=(u,t)=>[top*(1-t)*Math.sin(TAU*u),end[0][1]+.04,top*(1-t)*Math.cos(TAU*u)];
      courses(crown,t=>TAU*top*(1-t),top,true,seed+31,face,()=>({}));
    }
  }else for(let i=0;i<eave.length;i++){
    const j=(i+1)%eave.length;
    const a=eave[i],b=eave[j],c=end[j],d=end[i];
    const surface=(u,t)=>lerp(lerp(a,b,u),lerp(d,c,u),t);
    courses(surface,t=>distance(surface(0,t),surface(1,t)),distance(surface(.5,0),surface(.5,1)),false,seed+i,face,()=>({roofSide:i}));
    // Cover the joint where two tile fields meet with a run of rolled hip caps.
    const len=distance(a,d),axis=d.map((v,k)=>(v-a[k])/len);
    const horiz=Math.hypot(axis[0],axis[2]),side=[-axis[2]/horiz,0,axis[0]/horiz];
    const up=[-axis[0]*axis[1]/horiz,horiz,-axis[2]*axis[1]/horiz];
    const steps=Math.max(1,Math.min(42,Math.ceil(len/1.65)));
    for(let j=0;j<steps;j++){
      const p=(step,k,r)=>{
        const angle=k*Math.PI/4;
        return lerp(a,d,step/steps).map((v,k)=>v+side[k]*Math.cos(angle)*r+up[k]*(.13+Math.sin(angle)*r));
      };
      for(let k=0;k<4;k++){
        const v=[p(j-.07,k,.34),p(j+1,k,.26),p(j+1,k+1,.26),p(j-.07,k+1,.34)];
        const n=normal(v[0],v[1],v[3]);
        face(12,v,n,.035*random(i,j,seed),null,{roofSide:i});
      }
    }
  }
}

export function canopyTiles(surface,width,seed,face){
  courses(surface,()=>width,distance(surface(.5,0),surface(.5,1)),false,seed,
    face,u=>({canopyU:u}),1.08,1.35);
}
