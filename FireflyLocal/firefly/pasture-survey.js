// The calf looks for fenced grass with water and a shelter. Check the
// whole island without repeatedly sweeping its empty corners every few
// seconds. All distances use the original four-neighbour cell metric.
const coasts=new WeakMap();
export function* surveyCoast(terrain,x0,z0,width,depth,pitch,inset){
  const revision=terrain.blocks?.coastRevision;
  const key=[revision,x0,z0,width,depth,pitch,inset].join(':');
  const old=coasts.get(terrain);
  if(old?.key===key&&revision!=null)return old.values;
  const values=new Uint8Array(width*depth);
  for(let j=0;j<depth;j++){
    const z=z0+(j+.5)*pitch;
    for(let i=0;i<width;i++){
      if(terrain.edge(x0+(i+.5)*pitch,z)<=inset)values[j*width+i]=1;
    }
    if((j&3)===3)yield;
  }
  if(revision!=null&&terrain.blocks.coastRevision===revision)coasts.set(terrain,{key,values});
  return values;
}

// In each wave, sources are visited in original row order and ties go to
// the first source reached. Only the first radius rings can be inspected
// after closing, so the nearest-source flood need not fill the whole sea.
function* dilate(labels,w,radius,queue){
  let head=0,tail=0;
  const n=labels.length;
  for(let i=0;i<n;i++){
    if(labels[i])queue[tail++]=i;
    if((i&8191)===8191)yield;
  }
  for(let k=0;k<radius&&head<tail;k++){
    const end=tail;
    while(head<end){
      const i=queue[head++],x=i%w,v=labels[i];
      if(x&&!labels[i-1]){labels[i-1]=v;queue[tail++]=i-1}
      if(x<w-1&&!labels[i+1]){labels[i+1]=v;queue[tail++]=i+1}
      if(i>=w&&!labels[i-w]){labels[i-w]=v;queue[tail++]=i-w}
      if(i+w<n&&!labels[i+w]){labels[i+w]=v;queue[tail++]=i+w}
      if((head&4095)===0)yield;
    }
  }
}
export function* pastures(rail,blocked,sea,w,settings){
  if(!rail.includes(1))return [];
  const n=rail.length,queue=new Int32Array(n),closest=new Uint8Array(n),open=new Uint8Array(n);
  for(let i=0;i<n;i++)closest[i]=rail[i]?1:sea[i]?2:blocked[i]?3:0;
  yield;
  yield* dilate(closest,w,settings.close,queue);
  for(let i=0;i<n;i++)open[i]=+!closest[i];
  yield;
  yield* dilate(open,w,settings.close,queue);
  // Reuse the queue for every connected component. Keep only the larger
  // patches. Walk back across a closed gap to distinguish a rail from a
  // stone, a building or an unprotected cliff.
  const id=new Int32Array(n),valid=[];
  const reach=2*settings.close+2,sizes=settings.cell*settings.cell;
  let serial=0;
  for(let seed=0;seed<n;seed++){
    if((seed&8191)===8191)yield;
    if(id[seed]||!open[seed]||sea[seed])continue;
    id[seed]=++serial;
    let head=0,tail=1;queue[0]=seed;
    while(head<tail){
      const i=queue[head++],x=i%w;
      if(x&&open[i-1]&&!id[i-1]&&!sea[i-1]){id[i-1]=serial;queue[tail++]=i-1}
      if(x<w-1&&open[i+1]&&!id[i+1]&&!sea[i+1]){id[i+1]=serial;queue[tail++]=i+1}
      if(i>=w&&open[i-w]&&!id[i-w]&&!sea[i-w]){id[i-w]=serial;queue[tail++]=i-w}
      if(i+w<n&&open[i+w]&&!id[i+w]&&!sea[i+w]){id[i+w]=serial;queue[tail++]=i+w}
      if((head&4095)===0)yield;
    }
    if(tail*sizes<settings.least)continue;
    let held=0;
    for(let t=0;t<tail&&held<settings.railed;t++){
      const i=queue[t],x=i%w;
      for(let j=0;j<4;j++){
        if(j===0&&x===0||j===1&&x===w-1)continue;
        const step=j===0?-1:j===1?1:j===2?-w:w;
        let k=i+step;
        if(k<0||k>=n||open[k]||closest[k]!==1)continue;
        for(let l=0;l<reach&&k>=0&&k<n&&!open[k]&&!sea[k]&&(j>1||Math.floor(k/w)===Math.floor(i/w));l++)k+=step;
        if(k<0||k>=n||sea[k]||open[k]&&id[k]!==serial)held++;
      }
      if((t&4095)===4095)yield;
    }
    if(held>=settings.railed){
      valid.push({id:serial,cells:queue.slice(0,tail)});
      yield;
    }
  }
  if(valid.length<2)return valid;
  const outside=valid.reduce((a,b)=>b.cells.length>a.cells.length?b:a);
  return valid.filter(p=>p!==outside);
}

// A new edit supersedes a pending survey. An explicit unlock still checks
// the live conditions synchronously, even in the middle of a background job.
export function pastureJobs(create,publish){
  let pending=0,active=null;
  function cancel(){
    if(pending)cancelAnimationFrame(pending);
    active=null;pending=0;
  }
  function process(sync){
    pending=0;
    const until=sync?Infinity:performance.now()+1.72;
    while(active){
      const step=active.next();
      if(step.done){
        active=null;publish(step.value);return;
      }
      if(performance.now()>=until){
        pending=requestAnimationFrame(()=>process(false));return;
      }
    }
  }
  return {
    run(){cancel();active=create();process(true)},
    start(){cancel();active=create();pending=requestAnimationFrame(()=>process(false))},
    cancel
  };
}
