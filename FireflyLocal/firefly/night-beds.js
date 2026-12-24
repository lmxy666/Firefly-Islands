// Each connected set of rooms forms one lodging, even when a cloister
// has several outside entrances. A resident reserves a berth on departure.
// Search from the walker, sharing the static network of valid doorsteps.
// The work budget applies across the entire population, including arrivals
// at dawn that would otherwise all run their own flood fill in one frame.
export function bedFinder(map,entries,life,people,directions){
  const targets=new Map(),districts=new Map(),byDoor=new Map(),tasks=new Map();
  const net=life.refresh();
  function cellAt(i,j){return map.cell(i,j)}
  for(const entry of entries){
    const file=net.byDoor.get(entry.door);
    if(!file)continue;
    const id=file.room.group;
    let places=districts.get(id);
    if(!places){
      const beds=id.flatMap(q=>q.items.filter(p=>p.kind==='bed'));
      places={beds,available:beds.length,number:0};
      districts.set(id,places);
    }
    byDoor.set(entry.door,places);
    if(!places.beds.length)continue;
    for(const [p] of entry.starts){
      if(!targets.has(p))targets.set(p,[]);
      targets.get(p).push({entry,places});
    }
  }
  let budget=0,remaining=0;
  function beginFrame(){
    budget=100;
    remaining=0;
    for(const g of districts.values()){
      g.number=0;
      g.available=g.beds.length;
    }
    for(const p of people){
      const t=p.trip;
      if(!t||t.phase==='exit'||t.dayVisit)continue;
      const g=byDoor.get(t.entry.door);if(!g)continue;
      g.number++;g.available--;
    }
    for(const g of districts.values())remaining+=Math.max(0,g.available);
  }
  function find(owner,first){
    if(!first||!remaining)return null;
    let task=tasks.get(owner);
    if(!task||task.first!==first){
      const start={node:first,cost:0};
      task={first,best:new Map([[first,start]]),queue:[start]};
      tasks.set(owner,task);
    }
    const {queue,best}=task;
    while(queue.length){
      if(budget--<=0)return;
      const a=queue.pop(),p=a.node;
      if(best.get(p)!==a)continue;
      const choice=targets.get(p)?.find(c=>c.places.available>0&&!owner.skipBeds?.has(c.entry.door));
      if(choice){
        choice.places.available--;remaining--;
        let path=null;
        for(let q=a;q;q=q.from)path={node:q.node,entry:choice.entry,next:path};
        tasks.delete(owner);return path;
      }
      for(const [dx,dz] of directions){
        const b=cellAt(p.i+dx,p.j+dz);if(!b)continue;
        const c=a.cost+(dx&&dz?1.4142:1)*(p.road&&b.road?1:p.road||b.road?1.67:2.26);
        if(c>=(best.get(b)?.cost??Infinity)||!map.connected(p,b))continue;
        const next={node:b,cost:c,from:a};
        best.set(b,next);
        let lo=0,hi=queue.length;
        while(lo<hi){
          const mid=(lo+hi)>>1;
          if(queue[mid].cost>c)lo=mid+1;else hi=mid;
        }
        queue.splice(lo,0,next);
      }
    }
    tasks.delete(owner);return null;
  }
  return {beginFrame,find,clear(){tasks.clear()}};
}
