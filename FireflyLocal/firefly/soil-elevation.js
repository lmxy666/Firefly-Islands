// Terrain and planted objects share one displacement map. Garden records stay
// in their original coordinates, so undo and old saved strokes retain their anchors.
export function createSoilElevation(T,maxTextureSize,water,onChange){
  const layers=new Set(),sites=new Map(),box=new T.Vector4();
  let data=new Float32Array(1),cols=1,rows=1,pitch=1,peak=0;
  function texture(bytes,w,h){
    const tex=new T.DataTexture(bytes,w,h,T.RedFormat,T.HalfFloatType);
    tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
  }
  const map={value:texture(new Uint16Array(1),1,1)};
  const uniforms={uSoilRelief:map,uSoilExtent:{value:box}};
  function rebuild(changed){
    // A different sampling pitch can move every vertex. Otherwise a raised
    // mound only affects the union of its old and new radii.
    const oldPitch=pitch,boxChanged=[Infinity,Infinity,-Infinity,-Infinity];
    function cover(){
      if(!changed)return;
      for(const {x,z} of changed){
        const site=sites.get(x+','+z);
        const size=(site?.radius||23)+pitch*2;
        boxChanged[0]=Math.min(boxChanged[0],x-size);boxChanged[1]=Math.min(boxChanged[1],z-size);
        boxChanged[2]=Math.max(boxChanged[2],x+size);boxChanged[3]=Math.max(boxChanged[3],z+size);
      }
    }
    cover();sites.clear();
    for(const p of layers){
      const id=p.x+','+p.z,s=sites.get(id)??{x:p.x,z:p.z,count:0};
      s.count++;sites.set(id,s);
    }
    peak=0;
    if(!sites.size){box.set(0,0,0,0);onChange?.(changed?boxChanged:null);return;}
    let xmin=Infinity,zmin=Infinity,xmax=-Infinity,zmax=-Infinity;
    for(const s of sites.values()){
      s.radius=19+4*s.count;
      xmin=Math.min(xmin,s.x-s.radius);xmax=Math.max(xmax,s.x+s.radius);
      zmin=Math.min(zmin,s.z-s.radius);zmax=Math.max(zmax,s.z+s.radius);
    }
    // Leave a zero border for interpolation. Increase sample spacing for very
    // distant edits instead of allocating an unbounded full-island texture.
    const limit=Math.min(1024,maxTextureSize);
    pitch=Math.max(1,Math.ceil(Math.max(xmax-xmin,zmax-zmin)/(limit-4)));
    xmin=Math.floor(xmin/pitch)*pitch-pitch;zmin=Math.floor(zmin/pitch)*pitch-pitch;
    cols=Math.ceil((xmax-xmin)/pitch)+2;rows=Math.ceil((zmax-zmin)/pitch)+2;
    data=new Float32Array(cols*rows);
    for(const s of sites.values()){
      const left=Math.max(0,Math.floor((s.x-s.radius-xmin)/pitch));
      const right=Math.min(cols-1,Math.ceil((s.x+s.radius-xmin)/pitch));
      const back=Math.max(0,Math.floor((s.z-s.radius-zmin)/pitch));
      const front=Math.min(rows-1,Math.ceil((s.z+s.radius-zmin)/pitch));
      for(let j=back;j<=front;j++)for(let i=left;i<=right;i++){
        const d=Math.hypot(xmin+i*pitch-s.x,zmin+j*pitch-s.z)/s.radius;
        if(d>=1)continue;
        const t=1-d,val=5*s.count*t*t*(3-2*t);
        data[j*cols+i]+=val;
      }
    }
    const bytes=new Uint16Array(data.length);
    for(let i=0;i<data.length;i++){
      bytes[i]=T.DataUtils.toHalfFloat(data[i]);data[i]=T.DataUtils.fromHalfFloat(bytes[i]);
      peak=Math.max(peak,data[i]);
    }
    box.set(xmin-.5*pitch,zmin-.5*pitch,cols*pitch,rows*pitch);
    map.value.dispose();map.value=texture(bytes,cols,rows);map.value.userData.peak=peak;
    cover();onChange?.(changed&&oldPitch===pitch?boxChanged:null);
  }
  function at(x,z){
    if(!peak)return 0;
    const u=(x-box.x)/pitch-.5,v=(z-box.y)/pitch-.5;
    if(u<0||v<0||u>=cols-1||v>=rows-1)return 0;
    const i=Math.floor(u),j=Math.floor(v),k=j*cols+i,a=u-i,b=v-j;
    const t=Math.max(0,Math.min(1,water.at(x,z)/4));
    return t*t*(3-2*t)*((1-b)*((1-a)*data[k]+a*data[k+1])+b*((1-a)*data[k+cols]+a*data[k+cols+1]));
  }
  const bank={
    give(list){if(list.length){for(const p of list)layers.add(p);rebuild(list);}},
    drop(list){if(list.length){for(const p of list)layers.delete(p);rebuild(list);}}
  };
  function next(x,z){
    let best=null,reach=8;
    for(const s of sites.values()){
      const dist=Math.hypot(s.x-x,s.z-z);
      if(dist<reach){reach=dist;best=s;}
    }
    return {x:best?.x??Math.round(x/2)*2,z:best?.z??Math.round(z/2)*2,radius:23+4*(best?.count??0)};
  }
  return {uniforms,at,next,onSite:test=>[...sites.values()].some(p=>test(p.x,p.z)),get peak(){return peak;},
    raise(log,x,z){log.give(bank,[next(x,z)]);},
    clear(){if(layers.size){layers.clear();rebuild();}}
  };
}
