// One survey controls the benches, the cut into the ridge and the access road.
// Local +z is downhill, towards the front door. Trail triples are x,z,elevation.
const site=(id,x,z,y,w,d,yaw,wall,roof,clear,peak,trail)=>{
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const world=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  return {id,x,z,y,w,d,yaw,wall,roof,clear,peak,c,s,world,
    route:[[...world(0,d+.6),y],[...world(0,d+6),y],...trail]};
};
export const benches=[
  site('archive',186,96,51,22,12,.29,20,0,50,111,[[202,117,48],[218,106,42],[240,104,38]]),
  site('mint',106,127,33,14,11,.31,21,0,23,83,[[116,153,28],[130,166,20],[143,176,13]]),
  site('guild',167,143,23,15,10,.27,17,0,19,54,[[180,164,19],[195,176,13]]),
  site('beacon',289,97,39,20,12,-.22,21,0,48,84,[[275,119,36],[261,118,32],[240,118,29]]),
  site('vault',310,143,21,14,10,-.38,16,0,18,55,[[298,163,17],[284,171,13]]),
  site('foundry',361,128,27,14,11,-.18,20,0,22,71,[[362,153,23],[375,170,16],[384,176,13]])
];
export const carved=typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='throne'
  &&!['classic','ranges'].includes(new URLSearchParams(location.search).get('edition'));
const lanes=benches.flatMap(b=>b.route.slice(1).map(([x,z,y],i)=>{
  const [u,v,h]=b.route[i],dx=x-u,dz=z-v;
  return {u,v,h,dx,dz,dy:y-h,len2:dx*dx+dz*dz};
}));
const blend=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function cliffGrade(x,z,ground){
  if(z<50||z>199||x<78||x>411||Math.abs(x-240)<14)return ground;
  const edge=blend((Math.abs(x-240)-14)/9);
  let best=1e3,target=ground;
  for(const b of benches){
    const dx=x-b.x,dz=z-b.z;
    if(Math.abs(dx)>55||Math.abs(dz)>50)continue;
    const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
    const dist=Math.max(Math.abs(u)-b.w,Math.abs(v)-b.d);
    if(dist<best){best=dist;target=b.y}
  }
  // Flatten the whole footprint, including corners and the doorstep.
  const shelf=ground+(target-ground)*blend((20-best)/16);
  let nearest=196,y=shelf;
  for(const l of lanes){
    const dx=x-l.u,dz=z-l.v,t=Math.max(0,Math.min(1,(dx*l.dx+dz*l.dz)/l.len2));
    const rr=(dx-l.dx*t)**2+(dz-l.dz*t)**2;
    if(rr<nearest){nearest=rr;y=l.h+t*l.dy}
  }
  const path=blend((14-Math.sqrt(nearest))/8)*blend((best+1)/4);
  return ground+edge*(shelf+(y-shelf)*path-ground);
}
export function cliffHomes(fort,upper,part,panes){
  for(const [i,b] of benches.entries()){
    const {id,x,z,w,d,yaw,wall,roof}=b;
    const top=i===0||i===3;
    const hall=fort(x,z,w,d,wall,roof,['stone','lap','timber','board','stone','brick'][i],'slate',{
      quarry:id,windows:panes(.16,.84),parts:[part(i===5?'cog':i===1?'anvil':i===4?'mask':'standard',.5,.78,1),
        part(i===1||i===2?'standard':'brazier',.29,.56),part(i===1||i===2?'standard':'brazier',.71,.56)]},yaw);
    if(top)for(const sign of [-1,1]){
      const offset=sign*(w-9),[u,v]=b.world(offset,0);
      const tower=i===0?sign<0:sign>0;
      fort(u,v,8,9,i===0?17:15,tower?12:0,'stone',i?'slate':'copper',{
        ...upper(hall,offset/w),hall:'skyHall',windows:panes(.29,.71),
        parts:[part(tower?'balcony':i?'clock':'anvil',.5,tower?.27:.64,1)]},yaw);
    }
  }
}

// These crags occupy the backs and shoulders of the excavations, never the steps.
export function cliffSolid(x,z,pad=0){
  for(const b of benches){
    const dx=x-b.x,dz=z-b.z;
    if(Math.abs(dx)>49||Math.abs(dz)>46)continue;
    const u=Math.abs(dx*b.c-dz*b.s),v=dx*b.s+dz*b.c;
    if(u<b.w+10+pad&&v> -b.d-14-pad&&v<b.d+1+pad&&
      (u>b.w+.25-pad||v< -b.d-.25+pad))return true;
  }
  return false;
}
