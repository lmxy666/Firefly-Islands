import {houseKey} from './house-storeys.js';
import {houseCache} from './house-cache.js';

// The edit record is committed to history immediately. Build a replacement
// snapshot in bounded steps, then switch drawing, picking and door data at
// once. A newer edit or undo supersedes the unfinished snapshot. No promises,
// timers or worker messages can overwrite a later edit.
export function houseJobs(terrain,buffers,publish){
  const prepare=houseCache(terrain);
  let current=null,frame=0,requested=null;
  function settle(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(requested)begin(requested);
    if(current)run(true);
  }
  function run(sync=false){
    frame=0;
    const active=current,end=sync?Infinity:performance.now()+4.2;
    do{
      const result=active.work.next();
      if(result.done){
        current=null;
        if(result.value){
          publish(active.shown,result.value,active.homes,active.records);
          if(active.deferred&&!active.preview)dispatchEvent(new Event('cottage-architecture'));
        }
        if(requested){
          begin(requested);
          if(sync)run(true);else frame=requestAnimationFrame(advance);
        }
        return;
      }
      // Hit testing and input handling share the first frame. Leave most
      // of it available for the camera, then work ahead of the next draws.
      if(!sync&&!active.deferred)break;
    }while(performance.now()<end);
    active.deferred=true;
    frame=requestAnimationFrame(advance);
  }
  function advance(){if(current)run();}
  function begin(snapshot){
    requested=null;
    const {shown,records}=snapshot,byId=new Map(shown.map(r=>[houseKey(r),r]));
    const homes=shown.map(r=>{
      while(r.form.support&&byId.has(r.form.support.id))r=byId.get(r.form.support.id);
      return houseKey(r);
    });
    const warm=(m,i)=>buffers.warm(m,shown[i],homes[i],i);
    const work=prepare.stages(shown,records,warm);
    current={...snapshot,work,homes};
  }
  function request(shown,raw,preview){
    const next={shown,records:raw.slice(),preview};
    // During continuous resizing keep showing complete intermediate poses.
    if(preview&&current?.preview){requested=next;return;}
    if(frame)cancelAnimationFrame(frame);
    begin(next);
    run(!globalThis.cottage?.state?.ready||!raw.length);
  }
  return {request,settle,get busy(){return !!current;}};
}
