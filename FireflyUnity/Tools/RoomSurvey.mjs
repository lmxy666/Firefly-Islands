// Advance the actual player collision routine from each landing toward the
// opposite room, including the downhill direction and both ends of a gallery.
export async function audit(){
 const c=window.cottage,{connectRooms,world}=await import('./room-links.js'),{createJourney,onFloor}=await import('./house-walk.js');
 const net=connectRooms(c.garden.beds.sheds),map=c.tools.villagers.navigation(),tests=[];
 for(const r of net.rooms.values())for(const l of r.links){
  const j=createJourney(net),p=j.start(r,l.landing),target=net.rooms.get(l.to);
  const a=r.pose.yaw+l.angle,d=.137,dx=d*Math.sin(a),dz=d*Math.cos(a);
  let n=Math.ceil((l.length+Math.abs(r.pose.baseWorld-target.pose.baseWorld)+5)/d);
  let start=onFloor(r,p),off=0,finite=true;
  for(let i=0;i<n&&j.room!==target;i++){
   const q={x:p.x+dx,z:p.z+dz};if(!j.attempt(p,q,map))off++;
   if(!isFinite(p.x+p.y+p.z))finite=false;
  }
  tests.push({house:r.id,to:l.to,via:l.frame.corridor?'corridor':l.kind,free:start,walk:j.room===target,off,finite});
 }
 let counts={};
 for(let t of tests)counts[t.via]=(counts[t.via]||0)+1;
 const failed=tests.filter(t=>!t.walk||!t.finite||!t.free);
 return {world:new URLSearchParams(location.search).get('world'),rooms:net.rooms.size,counts,failed,tests};
}
