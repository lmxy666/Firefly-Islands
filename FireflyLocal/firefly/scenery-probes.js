// Save the inputs to fixed set dressing, not the generated faces. A building
// can affect a fixture via clearance; a brush can move its ground or shoreline.
// Either change is observable here even after undo, clear or loading a save.
export function sceneryProbes(terrain){
  const reads=[],stands=[];
  let houses;
  function record(fn,range=false){
    const points=[],v=n=>range?Math.max(-8,Math.min(8,n)):n;
    reads.push(()=>{for(let i=0;i<points.length;i+=3){
      const a=v(fn(points[i],points[i+1])),b=points[i+2];
      if(!Object.is(a,b))return true;
    }return false;});
    return (x,z)=>{
      const n=fn(x,z);
      points.push(x,z,v(n));return n;
    };
  }
  const water=Object.create(terrain.water),trail=Object.create(terrain.trail);
  // Set dressing only branches on trail/shore distance between -4 and 3.
  // A very distant change in the nearest channel cannot affect these tests.
  water.at=record((x,z)=>terrain.water.at(x,z),true);
  water.levelAt=record((x,z)=>terrain.water.levelAt(x,z));
  trail.at=record((x,z)=>terrain.trail.at(x,z),true);
  const surface=Object.create(terrain);
  Object.assign(surface,{water,trail,height:record((x,z)=>terrain.height(x,z))});
  if(terrain.runoff)surface.runoff={depthAt:record((x,z)=>terrain.runoff.depthAt(x,z))};
  const free=(x,z,w)=>houses.every(h=>(x-h.x)**2+(z-h.z)**2>(h.foot+w)**2);
  function clear(x,z,w){
    const ok=free(x,z,w);stands.push(x,z,w,ok);return ok;
  }
  function changed(list,survey=true){
    houses=list;
    for(let j=0;j<stands.length;j+=4)if(free(stands[j],stands[j+1],stands[j+2])!==stands[j+3])return true;
    return survey&&reads.some(reset=>reset());
  }
  function commit(){
    for(const key of Object.keys(surface))if(key.startsWith('grove'))terrain[key]=surface[key];
  }
  return {surface,clear,changed,commit};
}
