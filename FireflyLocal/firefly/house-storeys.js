import {shapedRecord,initialHouseForm} from './house-builder.js';

function local(r,x,z){
  const c=Math.cos(r.yaw),s=Math.sin(r.yaw),dx=x-r.x,dz=z-r.z;
  return [dx*c-dz*s,dx*s+dz*c];
}
export const houseKey=r=>r.houseId??r.form?.key??('site:'+r.x+','+r.z);
export function supportAt(parent,x,z,yaw){
  const [a,b]=local(parent,x,z);
  return {id:houseKey(parent),u:a/parent.half[0],v:b/parent.half[1],turn:yaw-parent.yaw};
}
function attachedPose(parent,support){
  const c=Math.cos(parent.yaw),s=Math.sin(parent.yaw),x=parent.half[0]*support.u,z=parent.half[1]*support.v;
  return {x:parent.x+c*x+s*z,z:parent.z-s*x+c*z,yaw:parent.yaw+support.turn};
}
export function storeySite(parent,hit,type,size){
  const f=initialHouseForm({half:[(19+size*.5)/2,(19+size*.5)/2]},type);
  const originalWidth=f.w;
  const reach=parent.form.type==='round'&&type==='square'?.68:1;
  f.w=Math.min(f.w,parent.half[0]*.76*reach);f.d=Math.min(f.d,parent.half[1]*.76*reach);
  if(type==='round')f.w=f.d=Math.min(f.w,f.d);
  const [x,z]=local(parent,hit[0],hit[2]),rx=Math.max(0,parent.half[0]*reach-f.w),rz=Math.max(0,parent.half[1]*reach-f.d);
  let cx=Math.max(-rx,Math.min(rx,x)),cz=Math.max(-rz,Math.min(rz,z));
  if(parent.form.type==='round'){
    const room=Math.max(0,parent.half[0]-(type==='round'?f.w:Math.hypot(f.w,f.d)));
    const scale=Math.min(1,room/(Math.hypot(cx,cz)||1));cx*=scale;cz*=scale;
  }
  const proportions=Math.min(1,f.w/originalWidth);
  f.wall*=proportions;f.roof*=proportions;
  const support={id:houseKey(parent),u:cx/parent.half[0],v:cz/parent.half[1],turn:0};
  f.support=support;
  return {...attachedPose(parent,support),size,form:f};
}
export function resolveStoreys(records,terrain){
  const byId=new Map(records.map(r=>[houseKey(r),r])),cache=new Map();
  function resolve(raw){
    if(cache.has(raw))return cache.get(raw);
    const s=raw.form.support;
    const parent=s&&byId.get(s.id);
    const p=parent&&resolve(parent);
    const r=p?shapedRecord({...raw,...attachedPose(p,s)},raw.form,raw.houseId):{...raw};
    const elevation=terrain.blocks?.elevation.at;
    r.supportFloor=p?p.baseWorld+p.form.wall+.11:Math.max(...[[r.x,r.z],...r.corners].map(([x,z])=>terrain.height(x,z)+(elevation?.(x,z)||0)));
    r.baseWorld=r.supportFloor+(r.form.stilts||0);
    cache.set(raw,r);return r;
  }
  return records.map(resolve);
}

export function editedStorey(candidate,parent){
  if(!parent)return candidate;
  const support=supportAt(parent,candidate.x,candidate.z,candidate.yaw);
  const form={...candidate.form,support};
  return shapedRecord(candidate,form,candidate.houseId);
}

export function supported(candidate,parent){
  return parent&&candidate.corners.every(([x,z])=>{
    const [a,b]=local(parent,x,z),u=a/parent.half[0],v=b/parent.half[1];
    return parent.form.type==='round'?u*u+v*v<=1.04:Math.max(Math.abs(u),Math.abs(v))<=1.02;
  });
}

// Child anchors move with the parent's dimensions. Solve the maximum
// admissible shrink along the drag, including rotated and off-centre rooms.
export function limitShrink(parent,next,records){
  const f=parent.form;
  if(next.w>=f.w&&next.d>=f.d)return false;
  const children=records.filter(h=>h.form.support?.id===houseKey(parent));
  if(!children.length)return false;
  const size=t=>({...next,w:f.w+(next.w-f.w)*t,d:f.d+(next.d-f.d)*t});
  function fits(t){
    const base=shapedRecord(parent,size(t),parent.houseId);
    return children.every(child=>{
      const pose=attachedPose(base,child.form.support);
      return supported(shapedRecord({...child,...pose},child.form,child.houseId),base);
    });
  }
  if(fits(1))return false;
  let lo=0,hi=1;
  for(let i=0;i<15;i++){
    const mid=(lo+hi)/2;
    if(fits(mid))lo=mid;else hi=mid;
  }
  Object.assign(next,size(lo));
  return true;
}

export function withUpperStoreys(selected,records){
  const result=new Set(selected),ids=new Set(selected.map(houseKey));
  for(let count=-1;count!==result.size;){
    count=result.size;
    for(const r of records)if(r.form?.support&&ids.has(r.form.support.id)){result.add(r);ids.add(houseKey(r));}
  }
  return [...result];
}
