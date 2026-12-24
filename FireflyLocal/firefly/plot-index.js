// Hash an obstacle into every bucket touched by its radius. Tiny blades of
// grass and individual stamps need only the buckets under their footprint.
// The chronological list remains authoritative for restoration after undo.
export function plotIndex(){
  const cells=new Map(),reserved=new Map(),old=new WeakMap(),records=[];
  const cell=x=>Math.floor(x/16),key=(i,j)=>i+j*4096;
  function mark(grid,entry,remove=false){
    const [x,z,r]=entry;
    for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
      const id=key(i,j),items=grid.get(id);
      if(!remove){
        if(items)items.push(entry);else grid.set(id,[entry]);
      }else if(items){
        const index=items.indexOf(entry);
        if(index>=0)items.splice(index,1);
        if(!items.length)grid.delete(id);
      }
    }
  }
  function contains(grid,x,z,r){
    const right=cell(x+r),bottom=cell(z+r);
    for(let i=cell(x-r);i<=right;i++)for(let j=cell(z-r);j<=bottom;j++){
      const items=grid.get(key(i,j));
      if(!items)continue;
      for(let k=0;k<items.length;k++){
        const row=items[k],dx=x-row[0],dz=z-row[1],size=row[2]+r;
        if(size>0&&dx*dx+dz*dz<size*size)return true;
      }
    }
    return false;
  }
  return {
    block(x,z,r,object){
      const previous=object&&old.get(object);
      if(previous===null)return;
      const entry=previous??[x,z,r];
      records.push(entry);mark(cells,entry);
    },
    keep(x,z,r){mark(reserved,[x,z,r]);},
    unblock(x,z,object){
      const index=records.findIndex(row=>Math.hypot(x-row[0],z-row[1])<.5);
      if(object)old.set(object,index<0?null:records[index]);
      if(index>=0)mark(cells,records.splice(index,1)[0],true);
    },
    solid:(x,z,r=0)=>contains(cells,x,z,r),
    free:(x,z,r)=>!contains(cells,x,z,r)&&!contains(reserved,x,z,r)
  };
}

// Only elevations at precisely matching coordinates are reused. Paths,
// water and player-placed soil remain live and are applied after this read.
// The cache is direct-mapped and bounded, including for very wide islands.
export function gradeCache(sample){
  const slots=65536,xs=new Float64Array(slots),zs=new Float64Array(slots),ys=new Float64Array(slots);
  xs.fill(NaN);
  return (x,z)=>{
    const tag=(Math.imul(Math.floor(x*4),31627)^Math.imul(Math.floor(z*4),59809))&(slots-1);
    if(xs[tag]===x&&zs[tag]===z)return ys[tag];
    const value=sample(x,z);
    xs[tag]=x;zs[tag]=z;ys[tag]=value;return value;
  };
}
