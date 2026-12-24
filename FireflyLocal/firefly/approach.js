const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Incremental A* to the embarkation point. Keep a slice bounded on large maps.
export function* approach(map,person,site,grid,residents){
  const i=Math.round(person.x/grid),j=Math.round(person.z/grid);
  let start=null;
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    const p=map.cell(a,b);
    if(p&&p!==person.flight.blocked&&(!start||dist(person,p)<dist(person,start))&&
       map.open((p.x+person.x)/2,(p.z+person.z)/2))start=p;
  }
  if(!start)return null;
  const others=[...residents].filter(p=>p!==person&&!p.hidden);
  const todo=[{node:start,cost:0,rank:0}],best=new Map([[start,0]]);
  let count=0;
  while(todo.length&&count<12000){
    if(++count%100===0)yield;
    const top=todo.pop(),a=top.node;
    if(best.get(a)<top.cost)continue;
    if(dist(site,a)<grid){
      const route=[];
      for(let e=top;e;e=e.parent)route.push(e.node);
      if(dist(start,person)<.15)route.pop();
      return {route,spot:a};
    }
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      if(!dx&&!dz)continue;
      const b=map.cell(a.i+dx,a.j+dz);
      if(!b||b===person.flight.blocked||!map.connected(a,b))continue;
      const cost=top.cost+(dx&&dz?1.414:1)*(b.road?1:1.15)+
        (others.some(q=>dist(q,b)<3.5)?12:0);
      if((best.get(b)??Infinity)<=cost)continue;
      best.set(b,cost);
      const rank=cost+dist(site,b)/grid;
      let lo=0,hi=todo.length;
      while(lo<hi){const mid=(lo+hi)>>1;if(todo[mid].rank>rank)lo=mid+1;else hi=mid;}
      todo.splice(lo,0,{node:b,cost,rank,parent:top});
    }
  }
  return null;
}

