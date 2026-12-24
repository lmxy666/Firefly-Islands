import {porchLength} from './house-walk.js';

// Reverse Dijkstra from every accessible doorstep. Residents on the same
// road share the search, even if they reach the junction at different times.
export function homeRoutes(map,doors,spacing,directions,all){
  const best=new Map(),settled=new Set(),queue=[],entries=[];
  let budget=0;
  function offer(node,cost,entry,next){
    if(best.has(node)&&best.get(node).cost<=cost)return;
    const item={node,cost,entry,next};
    best.set(node,item);
    let lo=0,hi=queue.length;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(queue[mid].cost>cost)lo=mid+1;else hi=mid;
    }
    queue.splice(lo,0,item);
  }
  // Every destination class has its own path costs, but all three share
  // the same verified last few steps between a grid cell and a porch.
  if(all){
    const accepted=new Set(doors);
    for(const entry of all.entries)if(accepted.has(entry.door)){
      entries.push(entry);
      for(const [cell,cost] of entry.starts)offer(cell,cost,entry,null);
    }
  }else for(const door of doors){
    const {x,z,nx,nz}=door;
    const at=d=>({x:x+nx*d,z:z+nz*d});
    const run=porchLength(door),porch=at(run);
    let clear=true;
    for(let d=2;d<=run;d+=.7){
      const p=at(d);
      if(!map.open(p.x,p.z)){clear=false;break;}
    }
    if(!clear||!map.open(porch.x,porch.z))continue;
    porch.y=map.height(porch.x,porch.z);
    if(Math.abs(door.y-porch.y)>Math.max(8.5,(door.drop||0)+2.5))continue;
    const entry={door,porch,starts:[]};
    const i=Math.round(porch.x/spacing),j=Math.round(porch.z/spacing);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const cell=map.cell(a,b);
      if(!cell||Math.abs(cell.y-porch.y)>1.65)continue;
      const dist=Math.hypot(cell.x-porch.x,cell.z-porch.z);
      if(dist>spacing||!(map.approach?map.approach(cell,porch):map.open((cell.x+porch.x)/2,(cell.z+porch.z)/2)))continue;
      entry.starts.push([cell,dist/spacing]);
      offer(cell,dist/spacing,entry,null);
      if(entries.at(-1)!==entry)entries.push(entry);
    }
  }
  // Bound work per frame on large islands or when a pond cuts off a path.
  function find(start){
    if(!start)return null;
    while(!settled.has(start)){
      if(!queue.length)return null;
      if(budget--<=0)return undefined;
      const current=queue.pop(),a=current.node;
      if(settled.has(a))continue;
      settled.add(a);
      for(const [dx,dz] of directions){
        const b=map.cell(a.i+dx,a.j+dz);
        if(!b||settled.has(b)||!map.connected(a,b))continue;
        const weight=a.road&&b.road?1:a.road||b.road?2.5:4;
        offer(b,current.cost+weight*(dx&&dz?Math.SQRT2:1),current.entry,current);
      }
    }
    return best.get(start);
  }
  return {entries,find,beginFrame(){budget=96;}};
}

