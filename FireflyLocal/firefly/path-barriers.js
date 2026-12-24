import {yun} from './yun-map.js';
import {gardenWall} from './yun-garden-wall.js';
import {elf} from './elf.js';
import {goldsmith,ivory,gold,jade,silver,star} from './elven-craft.js';
import {dwarf} from './dwarf.js';
// Work in distance along the fence so an opening can span several fence bays.
function roadSections(points, trail) {
  const stops=[0];
  for(let i=1;i<points.length;i++)stops.push(stops[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
  const length=stops.at(-1);
  const normals=yun&&points.map((p,i)=>{
    const previous=points[i-1]||p,next=points[i+1]||p;
    const dx=next.x-previous.x,dz=next.z-previous.z,k=Math.hypot(dx,dz)||1;
    return [-dz/k,dx/k];
  });
  function point(s,side=0){
    let lo=0,hi=stops.length-1;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(stops[mid]<=s)lo=mid;else hi=mid;}
    const a=points[lo],b=points[hi],span=stops[hi]-stops[lo]||1;
    const t=Math.max(0,Math.min(1,(s-stops[lo])/span)),dx=b.x-a.x,dz=b.z-a.z;
    if(normals&&side)return [a.x+dx*t+side*(normals[lo][0]*(1-t)+normals[hi][0]*t),
      a.z+dz*t+side*(normals[lo][1]*(1-t)+normals[hi][1]*t)];
    return [a.x+dx*t-side*dz/span,a.z+dz*t+side*dx/span];
  }
  const field=s=>trail.at(...point(s));
  const sections=[];let start=0,prev=field(0);
  const count=Math.max(1,Math.ceil(length/.55));
  for(let i=1;i<=count;i++){
    const end=length*i/count,value=field(end);
    if((value<=0)!==(prev<=0)){
      const boundary=end-length/count+length/count*prev/(prev-value);
      if(boundary>start+.001)sections.push({a:start,b:boundary,road:prev<=0});
      start=boundary;
    }
    prev=value;
  }
  if(length>start+.001)sections.push({a:start,b:length,road:prev<=0});
  return {point,stops,sections};
}

function continuousRuns(layout,trail){
  const {posts,links,closed}=layout;
  if(posts.length<2)return [];
  // Start a loop on a dry bay so a gate can straddle the original seam.
  let start=0;
  if(closed){
    const gap=links.findIndex(v=>!v);
    start=gap>=0?(gap+1)%posts.length:Math.max(0,posts.findIndex(p=>p&&trail.at(p.x,p.z)>0));
  }
  const runs=[];let run=null;
  for(let j=0;j<(closed?posts.length:posts.length-1);j++){
    const i=(j+start)%posts.length,a=posts[i],b=posts[(i+1)%posts.length];
    if(!links[i]||!a||!b){run=null;continue;}
    if(!run){run=[a];runs.push(run);}
    run.push(b);
  }
  return runs;
}

// Trim the actual rail and its collision posts together. A crossbar across
// an elevated entrance would still hit the camera, so leave an open end.
function clearSteps(route,doors){
  const sections=[];
  function gap(s){
    const [x,z]=route.point(s);
    let nearest=Infinity;
    for(const d of doors){
      const dx=x-d.x,dz=z-d.z,along=dx*d.nx+dz*d.nz;
      nearest=Math.min(nearest,Math.max(-along-.9,along-d.run-3.25,
        Math.abs(dx*d.nz-dz*d.nx)-(d.half??d.width)-.65));
    }
    return nearest;
  }
  let cut=false;
  for(const {a,b,road} of route.sections){
    let left=a,prev=gap(a);
    const n=Math.ceil((b-a)/.4);
    for(let j=1;j<=n;j++){
      const end=a+(b-a)*j/n,value=gap(end);
      if((value<0)!==(prev<0)){
        const cross=end-(b-a)/n*value/(value-prev);
        if(prev>=0)sections.push({a:left,b:cross,road});
        left=cross;
      }
      if(value<0||prev<0)cut=true;
      prev=value;
    }
    if(prev>=0)sections.push({a:left,b,road});
  }
  if(cut)route.sections=sections.filter(s=>s.b-s.a>.3);
  return cut;
}

export function buildPathBarrier(record,layout,terrain,doors=[]){
  const stone=record.style==='stone',height=record.height*(stone?(dwarf?1.5:1.28):1);
  const routes=continuousRuns(layout,terrain.trail).map(run=>roadSections(run,terrain.trail));
  let shortened=false;
  if(doors.length)for(const route of routes)if(clearSteps(route,doors))shortened=true;
  if(!stone&&!shortened&&(!(elf||yun)||!routes.length)&&!routes.some(route=>route.sections.some(s=>s.road)))return null;
  const quads=[],posts=[],links=[];
  const smith=elf?goldsmith(quads):null;
  const ground=(x,z)=>terrain.height(x,z)+terrain.trail.drop(x,z);
  const roundNoise=(x,y)=>Math.sin(x*13.17+y*81.4+record.seed%513)*.5+.5;
  function face(kind,points,tone=0){
    const [a,b,c]=points,ab=b.map((v,i)=>v-a[i]),ac=c.map((v,i)=>v-a[i]);
    const n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],len=Math.hypot(...n);
    if(len<.000001)return;
    const normal=n.map(v=>v/len);
    const material=typeof kind==='object'?kind:{kind};
    quads.push({...material,points,normal,tone,uv:points.map(([x,y,z])=>[x*normal[2]-z*normal[0],y])});
  }
  function segment(point,a,b,half,low,high,kind,tone){
    if(b-a<.015)return;
    const p=(s,side,h)=>{const [x,z]=point(s,side);return [x,ground(x,z)+h(s),z];};
    const base=[p(a,-half,low),p(a,half,low),p(b,half,low),p(b,-half,low)];
    const top=[p(a,-half,high),p(a,half,high),p(b,half,high),p(b,-half,high)];
    face(kind,top,tone);face(kind,[...base].reverse(),tone);
    for(let i=0;i<4;i++){const j=(i+1)%4;face(kind,[base[i],base[j],top[j],top[i]],tone);}
  }
  // A short solid section can also be a single freestanding post.
  const flat=y=>()=>y;
  const timber=(pt,a,b,half,lo,hi)=>segment(pt,a,b,half,flat(lo),flat(hi),0,.08);
  function marker(pt,s,wide){
    const [x,z]=pt(s),foot=ground(x,z);
    return {x,z,foot,y:foot-.35,top:foot+height,r:wide,tone:0,grow:1};
  }
  for(const {point,stops,sections} of routes){
    const straight=(s,side=0)=>{
      // Extend just past endpoints for squared returns and timber jambs.
      const t=Math.max(0,Math.min(stops.at(-1),s)),p=point(t,side);
      if(t===s)return p;
      const other=point(t===0?.01:t-.01,side),sign=t===0?1:-1;
      return p.map((v,i)=>v+(s-t)*sign*(other[i]-v)/.01);
    };
    for(const {a,b,road} of sections){
      const span=b-a;
      if(span<.04)continue;
      // A long stretch of roadway can support several adjoining arches.
      const bays=road?Math.max(1,Math.ceil(span/((stone?height:8)*1.7))):Math.max(1,Math.ceil(span/(stone?3.4:height)));
      for(let k=0;k<bays;k++){
        const left=a+span*k/bays,right=a+span*(k+1)/bays,w=right-left;
        posts.push(marker(point,left,stone?.94:.5),marker(point,right,stone?.94:.5));links.push(!road,false);
        const coord=(u,across,h,r)=>{
          const [x,z]=point(left+w*u,across);
          return [x,ground(x,z)+h,z,r];
        };
        if(yun){
          gardenWall({face,segment,straight,point,ground,stone,height,left,right,k,bays,road});
          continue;
        }
        if(stone){
          const sill=s=>{
            if(!road)return -.45;
            const u=(2*s-left-right)/w;
            return height*(.39+.36*Math.sqrt(Math.max(0,1-u*u))+(elf?.075*(1-Math.abs(u)):0));
          };
          const cuts=road?Math.max(8,Math.ceil(w/1.1)):1;
          for(let j=0;j<cuts;j++){
            const l=left+w*j/cuts,r=left+w*(j+1)/cuts;
            segment(point,l,r,1.0,sill,flat(height-.45),elf?ivory:16,-.035);
            if(road)segment(point,l+.012,r-.012,1.17,sill,s=>sill(s)+.68,elf?silver:17,.02+roundNoise(j,k)*.09);
          }
          if(road){
            for(const s of [left,right])segment(straight,s-.32,s+.32,1.16,flat(-.4),flat(height*.47),16,.03);
          }
          const caps=Math.max(1,Math.round(w/2.5));
          if(elf){
            segment(point,left,right,1.25,flat(height-.61),flat(height-.39),gold,0);
            if(road||k%4===0){
              const t=road?.5:0;
              if(!road)segment(straight,left-.62,left+.62,1.36,flat(-.4),flat(height+.2),silver,.1);
              smith.vine([coord(t,0,height-.1,.92),coord(t,0,height+.71,.52),coord(t,0,height+1.1,.66)],gold,6);
              smith.gem(coord(t,0,height+1.86),.59,2.31,star);
              for(const d of [-1,1])smith.vine([coord(t,0,height+.5,.21),coord(t,.93*d,height+1.5,.14),coord(t,.25*d,height+3.12,.01)],gold);
            }
          }
          if(dwarf){
            segment(point,left,right,1.14,flat(height-1.13),flat(height-.82),17.25,0);
            if(!road&&k%3===0&&w>1.6){
              const c=(left+right)*.5;
              segment(point,c-.72,c+.72,1.45,flat(-.6),flat(height+.36),16,.04);
              segment(point,c-.84,c+.84,1.59,flat(height-.78),flat(height-.35),17.25,0);
              segment(point,c-.24,c+.24,1.54,flat(height-3.3),flat(height-1.36),17.4,0);
            }
          }
          for(let j=0;j<caps;j++){
            const l=left+w*j/caps,r=left+w*(j+1)/caps;
            segment(point,l+.025,r-.025,1.22,flat(height-.49),flat(height+.06+roundNoise(l,j)*.12),elf?silver:17,.04);
          }
        }else if(road){
          const h=Math.max(8.7,height*1.10),jamb=Math.min(.65,w*.09);
          if(elf){
            for(const d of [-1,1]){
              const t=d>0?1:0;
              smith.vine([coord(t,0,-.52,.7),coord(t,0,h-.95,.38),coord(t,0,h+.5,.59),coord(t,0,h+2,.018)],ivory,7);
              smith.vine([coord(t,0,h-1,.44),coord(.5+d*.41,0,h+.35,.29),coord(.5,0,h+2.7,.1)],gold,6);
              smith.vine([coord(t,0,h-.12,.54),coord(.5+d*.4,0,h+1.48,.48),coord(.5,0,h+2.83,.16)],jade,6);
            }
            smith.gem(coord(.5,0,h+2.18),.71,2.5,star);
            continue;
          }
          for(const s of [left,right])timber(straight,s-jamb,s+jamb,.64,-.3,h);
          timber(straight,left-jamb,right+jamb,.59,h-.85,h+.12);
          for(const side of [-1,1]){
            const l=side<0?left:right-Math.min(w*.27,2.2),r=side<0?left+Math.min(w*.27,2.2):right;
            const beam=s=>h-.7-1.8*(side<0?(r-s):(s-l))/(r-l);
            segment(point,l,r,.39,s=>beam(s)-.46,beam,0,.13);
          }
        }else{
          if(elf){
            for(const t of k===bays-1?[0,1]:[0]){
              smith.vine([coord(t,0,-.4,.59),coord(t,0,height-.55,.32),coord(t,0,height,.45),coord(t,0,height+.89,.014)],ivory,6);
              smith.vine([coord(t,0,height-.41,.46),coord(t,0,height-.19,.47)],gold,6);
            }
            for(const d of [-1,1]){
              const points=Array.from({length:8},(_,i)=>coord(i/7,d*.12,height*(.54+d*.236*Math.cos(i*Math.PI/7)),.21));
              smith.vine(points,d===1?gold:jade);
            }
            continue;
          }
          for(const s of [left,...(k===bays-1?[right]:[])])timber(straight,s-.5,s+.5,.54,-.3,height);
          for(const y of [.37,.72])timber(point,left,right,.34,height*y-.31,height*y+.31);
        }
      }
    }
  }
  if(stone&&!elf&&!yun)for(const {point,stops,sections} of routes){
    const length=stops.at(-1),count=Math.max(1,Math.round(length/4.4));
    for(let i=0;i<count;i++){
      const centre=length*(i+.5)/count,half=Math.min(1.02,length/count*.27);
      if(shortened&&!sections.some(s=>centre>=s.a&&centre<=s.b))continue;
      segment(point,centre-half,centre+half,.92,flat(height+.05),flat(height+1.16),16,.025);
    }
  }
  if(stone&&!routes.length&&layout.posts[0]){
    const p=layout.posts[0],pt=(s,d)=>[p.x+s,p.z+d];
    if(yun)gardenWall({face,segment,straight:pt,point:pt,ground,stone,height,left:-1,right:1,k:0,bays:1,road:false});
    else segment(pt,-1,1,1,flat(-.4),flat(height),16,0);
    posts.push(p);links.push(false);
  }
  return {quads,collision:{...layout,posts,links,bays:true},openings:routes.flatMap(r=>r.sections).filter(s=>s.road).length};
}
