// Local right hand: +Y along the fingers, +X towards the little finger,
// +Z out of the back of the hand. All lengths use the cigarette's world units.
export function handRig(T,root,group,part,skin,sleeve){
  const hand=group(root),v=()=>new T.Vector3();
  const grip=v(),u=v(),w=v(),n=v(),c=v();
  const N=16;
  const circle=Array.from({length:N},(_,i)=>[Math.cos(2*Math.PI*i/N),Math.sin(2*Math.PI*i/N)]);
  // A continuous surface over each joint. Transport the cross section along
  // the centerline so a bent finger doesn't break into separate capsules.
  const palm=[
    [-.79,.103,.06,.156,.125],[-.67,.112,.052,.211,.146],
    [-.54,.124,.036,.231,.158],[-.42,.140,.018,.28,.165],
    [-.30,.148,.006,.32,.163],[-.19,.152,.002,.354,.149],
    [-.107,.152,0,.355,.131]
  ];
  // Join the four finger loops into one palm. Each neighbouring pair shares
  // the web vertex, so the skin stretches with the pose without a seam.
  function surface(parent,joined=false){
    const geo=new T.BufferGeometry(),idx=[];
    const count=joined?4:1,base=count*17*N;
    const pos=new T.BufferAttribute(new Float32Array((base+(joined?palm.length*4*N:0))*3),3);
    geo.setAttribute('position',pos);
    function stitch(a,b,d,e){idx.push(a,b,d,b,e,d);}
    const at=(finger,i,j)=>joined&&i===0&&j===8&&finger>0?(finger-1)*17*N:(finger*17+i)*N+j;
    for(let f=0;f<count;f++)for(let i=0;i<16;i++)for(let j=0;j<N;j++){
      const k=(j+1)%N;
      stitch(at(f,i,j),at(f,i,k),at(f,i+1,j),at(f,i+1,k));
    }
    if(joined){
      const width=4*N;
      function vertex(r,j){
        if(r<palm.length)return base+r*width+j;
        const f=j<32?3-Math.floor(j/8):Math.floor((j-32)/8);
        return at(f,0,j<32?j%8:8+j%8);
      }
      palm.forEach(([y,x,z,a,b],r)=>{
        for(let j=0;j<width;j++){
          const k=(j+1)%width;
          stitch(vertex(r,j),vertex(r,k),vertex(r+1,j),vertex(r+1,k));
          const t=j<32?j/32:(64-j)/32;
          const s=1-2*t;
          pos.setXYZ(vertex(r,j),x+a*s,y-.074*r/6*(1-t)**3,
            z+(j<32?-1:1)*b*Math.sqrt(1-s**4));
        }
      });
    }
    geo.setIndex(idx);
    const mesh=part(parent,geo,skin,0,0,0,1,1,1,-1);
    mesh.frustumCulled=false;
    function ring(i,p,r,s=r){
      for(let j=0;j<N;j++){
        const a=circle[j][0]*r,b=circle[j][1]*s;
        pos.setXYZ(i*N+j,p.x+a*u.x+b*w.x,p.y+a*u.y+b*w.y,p.z+a*u.z+b*w.z);
      }
    }
    // A short smoothing stencil only across the webs, not along the pads.
    const neighbours=new Map();
    if(joined)for(let i=0;i<idx.length;i++){
      const a=idx[i];
      if(a>=base||a%(17*N)>=N*2)continue;
      if(!neighbours.has(a))neighbours.set(a,new Set());
      neighbours.get(a).add(idx[i-i%3+(i+1)%3]);
      neighbours.get(a).add(idx[i-i%3+(i+2)%3]);
    }
    const stencil=Array.from(neighbours,([a,list])=>({a,list,mean:v()}));
    function done(){
      for(let pass=0;pass<3;pass++){
        for(const {list,mean} of stencil){
          mean.set(0,0,0);
          for(const j of list)mean.add(c.fromBufferAttribute(pos,j));
          mean.multiplyScalar(1/list.size);
        }
        for(const {a,mean} of stencil){
          c.fromBufferAttribute(pos,a).lerp(mean,.61);
          pos.setXYZ(a,c.x,c.y,c.z);
        }
      }
      pos.needsUpdate=true;geo.computeVertexNormals();
    }
    return {ring,done};
  }
  const back=surface(hand,true);
  const cuff=group(hand,.11,-.73,.07);
  cuff.rotation.x=-.19;
  sleeve(cuff);
  // Rounded pad, subtle knuckle flare and a narrower end phalanx.
  function digit(parent,radius,sideways=false,finger=-1){
    const joined=finger>=0;
    const {ring,done}=joined?back:surface(parent);
    const offset=joined?17*finger:0;
    const points=[v(),v(),v(),v()],path=Array.from({length:13},v);
    const radii=[1.07,1.09,1.07,1.04,1.03,1.04,1.01,.98,.96,.95,.92,.91,.90];
    function update(){
      for(let i=0;i<12;i++){
        const j=Math.floor(i/4),t=i%4/4,s=t*t,f=t*s;
        const a=points[Math.max(0,j-1)],b=points[j],d=points[j+1],e=points[Math.min(3,j+2)];
        path[i].copy(b).multiplyScalar(1-2.5*s+1.5*f)
          .addScaledVector(a,-.5*t+s-.5*f).addScaledVector(d,.5*t+2*s-1.5*f)
          .addScaledVector(e,-.5*s+.5*f);
      }
      path[12].copy(points[3]);
      u.set(sideways?0:1,sideways?1:0,0);
      for(let i=0;i<13;i++){
        n.subVectors(path[Math.min(12,i+1)],path[Math.max(0,i-1)]).normalize();
        w.crossVectors(n,u).normalize();u.crossVectors(w,n);
        ring(offset+i,path[i],radii[i]*radius);
      }
      for(let j=1;j<=4;j++){
        const a=j*Math.PI/8;
        ring(offset+12+j,c.copy(path[12]).addScaledVector(n,.88*radius*Math.sin(a)),.90*radius*Math.cos(a));
      }
      if(!joined)done();
    }
    return {points,update};
  }
  const fingers=[.086,.089,.081,.069].map((r,i)=>digit(hand,r,false,i));
  const thumb=digit(hand,.102,true);
  const knuckles=[-.096,.094,.268,.422];
  const lengths=[.54,.59,.526,.408];
  let previous='';
  function pose(curl,snap,draw){
    const state=curl+'/'+snap+'/'+draw;
    if(previous===state)return;
    previous=state;
    for(let i=0;i<4;i++){
      const f=fingers[i],p=f.points;
      const outer=i>1;
      const bend=outer?2.52+(i-2)*.09+.09*curl+.05*snap:.45+1.55*curl-.31*snap+.15*draw;
      p[0].set(knuckles[i],[-.027,-.025,-.046,-.109][i],outer?-.035:0);
      for(let j=1;j<=3;j++){
        const a=bend*(outer?[.52,.87,1.13]:[.18,.68,1])[j-1];
        const l=lengths[i]*[.47,.31,.22][j-1];
        p[j].copy(p[j-1]);
        p[j].y+=Math.cos(a)*l;p[j].z-=Math.sin(a)*l;
        if(!outer){
          const gap=[0,.112,.133,.14][j]-snap*.013*j;
          p[j].x=(i===0?-1:1)*gap;
        }else p[j].x+=.006*(1-curl);
      }
      f.update();
    }
    back.done();
    // Keep the filter between the pads even while the wrist turns over.
    grip.copy(fingers[0].points[2]).lerp(fingers[1].points[2],.5);
    const p=thumb.points;
    p[0].set(-.034,-.47,-.026);
    p[1].set(-.195,-.326,-.075-.085*curl);
    p[2].set(-.335+.124*curl-.034*snap,-.188+.054*curl,-.144-.13*curl);
    p[3].set(-.382+.231*curl-.188*snap,-.036+.14*curl+.05*snap,-.208-.18*curl+.113*snap);
    thumb.update();
  }
  // The other hand encloses the lighter, with a separate moving thumb.
  function lighterHand(lighter){
    const palm=group(lighter,-.195,-.434,-.074);
    part(palm,new T.SphereGeometry(1,22,16),skin,0,0,0,.218,.264,.16,-1);
    const cuff=group(palm,-.158,-.25,.114);cuff.rotation.z=-.53;cuff.rotation.x=-.69;
    sleeve(cuff);
    for(let i=0;i<4;i++){
      const f=digit(lighter,.053-i*.002,true),p=f.points,y=-.227-i*.101;
      p[0].set(-.259,y-.069,-.067);
      p[1].set(-.231,y,.087);
      p[2].set(-.098,y+.003,.152);
      p[3].set(.026-i*.019,y-.008,.144);
      f.update();
    }
    const thumb=digit(lighter,.074);
    return k=>{
      const p=thumb.points;
      p[0].set(-.11,-.522,-.079);
      p[1].set(.086,-.389,-.081);
      p[2].set(.226,-.236+.084*k,.006);
      p[3].set(.195-.043*k,-.112+.115*k,.064);
      thumb.update();
    };
  }
  return {hand,pose,grip,lighterHand};
}
