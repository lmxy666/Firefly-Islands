// Exact signed distance to the smoothed shore. The grid used by the grass,
// sculpting tools and terrain remains the original size. Most of the work
// is on consecutive X samples, so reuse the crossings on a scan line.
export function shoreDistance(outline){
  const n=outline.length;
  if(!n)return ()=>-Infinity;
  const edges=new Float64Array(n*7);
  const ids=Array.from({length:n},(_,i)=>{
    const [x,z]=outline[i],[a,b]=outline[i?i-1:n-1],k=7*i;
    const u=x-a,v=z-b;
    edges.set([a,b,u,v,u*u+v*v||1,x,z],k);
    return k;
  });
  const bounds=new Float64Array(n*16);
  const order=new Int32Array(n);
  let node=0;
  function split(start,end){
    const off=8*node++;
    let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity;
    for(let i=start;i<end;i++){
      const k=ids[i];
      l=Math.min(l,edges[k],edges[k+5]);b=Math.min(b,edges[k+1],edges[k+6]);
      r=Math.max(r,edges[k],edges[k+5]);t=Math.max(t,edges[k+1],edges[k+6]);
    }
    bounds[off]=l;bounds[off+1]=b;bounds[off+2]=r;bounds[off+3]=t;
    if(end-start<=6){
      bounds[off+4]=start;bounds[off+5]=end;
      for(let i=start;i<end;i++)order[i]=ids[i];
    }else{
      const d=+(r-l<t-b),mid=(start+end)>>>1;
      const p=ids.slice(start,end).sort((i,j)=>edges[i+d]+edges[i+d+5]-edges[j+d]-edges[j+d+5]);
      for(let i=start;i<end;i++)ids[i]=p[i-start];
      bounds[off+6]=split(start,mid);bounds[off+7]=split(mid,end);
    }
    return off;
  }
  split(0,n);
  const crossings=new Float64Array(n),stack=new Int32Array(64);
  let lastZ=NaN,len=0,last=0;
  function row(z){
    lastZ=z;len=0;
    for(let k=0;k<edges.length;k+=7){
      const b=edges[k+1],v=edges[k+6];
      if((v>z)===(b>z))continue;
      const a=edges[k],u=edges[k+5];
      crossings[len++]=(a-u)*(z-v)/(b-v)+u;
    }
  }
  function bound(k,x,z){
    const dx=Math.max(0,bounds[k]-x,x-bounds[k+2]),dz=Math.max(0,bounds[k+1]-z,z-bounds[k+3]);
    return dx*dx+dz*dz;
  }
  function sq(k,x,z){
    const ax=x-edges[k],az=z-edges[k+1],u=edges[k+2],v=edges[k+3];
    const f=Math.min(1,Math.max(0,(ax*u+az*v)/edges[k+4])),dx=ax-u*f,dz=az-v*f;
    return dx*dx+dz*dz;
  }
  return function distance(x,z){
    if(z!==lastZ)row(z);
    let sign=-1;
    for(let i=0;i<len;i++)if(x<crossings[i])sign=-sign;
    let top=1,best=sq(last,x,z);
    stack[0]=0;
    while(top){
      const p=stack[--top];
      if(bound(p,x,z)>=best)continue;
      if(bounds[p+5]){
        for(let i=bounds[p+4];i<bounds[p+5];i++){
          const k=order[i],d=sq(k,x,z);
          if(d<best){best=d;last=k}
        }
      }else{
        const a=bounds[p+6],b=bounds[p+7],da=bound(a,x,z),db=bound(b,x,z);
        if(da<db){
          if(db<best)stack[top++]=b;
          if(da<best)stack[top++]=a;
        }else{
          if(da<best)stack[top++]=a;
          if(db<best)stack[top++]=b;
        }
      }
    }
    return sign*Math.sqrt(best);
  };
}
