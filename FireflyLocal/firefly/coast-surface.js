// Reconstruct a single coast from the placed soil and the original shoreline.
// The same interpolated field drives triangulation, picking and planting.
const step=2, cellWidth=20, empty=-7.65;
const key=(x,z)=>x+','+z;
const smooth=t=>{t=Math.max(0,Math.min(t,1));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function union(a,b){
  const overlap=Math.max(0,4-Math.abs(a-b));
  return Math.max(a,b)+overlap*overlap/16;
}
function clip(poly,field,limit){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],va=a[field]-limit,vb=b[field]-limit;
    if(va>=0)out.push(a);
    if((va<0&&vb>0)||(va>0&&vb<0)){
      const t=va/(va-vb),p=a.map((v,k)=>mix(v,b[k],t));p[field]=limit;out.push(p);
    }
  }
  return out;
}

export function createCoastSurface(T,native,top,cells,patches){
  const grid=new Map(),rims=new Map();
  function sample(x,z){
    const u=x/step,v=z/step,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
    const at=(p,q)=>grid.get(key(p,q))?.[2]??empty;
    return mix(mix(at(i,j),at(i+1,j),a),mix(at(i,j+1),at(i+1,j+1),a),b);
  }
  function edge(x,z){
    const old=native.edge(x,z),f=sample(x,z);
    return f<=empty?old:union(f,old);
  }
  function height(x,z){
    const old=native.height(x,z),shore=native.edge(x,z);
    const lift=(1-smooth((shore-.2)/3.5))*smooth((sample(x,z)+5)/3);
    return mix(old-.35,top+.45+.25*Math.sin(x*.17+z*.09)+.21*Math.cos(z*.23-x*.07),lift);
  }
  function splat(cx,cz,sigma,power){
    const reach=Math.ceil(3.3*sigma+4);
    for(let j=Math.floor((cz-reach)/step);j<=Math.ceil((cz+reach)/step);j++)
      for(let i=Math.floor((cx-reach)/step);i<=Math.ceil((cx+reach)/step);i++){
        const x=i*step,z=j*step;
        const dx=x+1.65*Math.sin(z*.105+x*.035)+.72*Math.cos(z*.23)-cx;
        const dz=z+1.55*Math.sin(x*.114-z*.042)+.72*Math.sin(x*.21+z*.09)-cz;
        const d=(dx*dx+dz*dz)/(sigma*sigma);
        if(d>10)continue;
        const id=key(i,j),v=grid.get(id)??[i,j,empty];
        v[2]+=power*15*Math.exp(-.5*d);grid.set(id,v);
      }
  }
  function nearestOwner(x,z){
    const a=Math.round(x/cellWidth),b=Math.round(z/cellWidth);let best=null,dist=Infinity;
    for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
      const p=cells.get(key(i,j));if(!p)continue;
      const d=(x-i*cellWidth)**2+(z-j*cellWidth)**2;
      if(d<dist){dist=d;best=p;}
    }
    return best;
  }
  function outward(x,z){
    const nx=edge(x-.75,z)-edge(x+.75,z),nz=edge(x,z-.75)-edge(x,z+.75);
    const len=Math.hypot(nx,nz)||1;return [nx/len,nz/len];
  }
  function build(normal){
    grid.clear();rims.clear();
    for(const [i,j] of cells.values()){
      const x=i*cellWidth,z=j*cellWidth;splat(x,z,9.3,1);
      // When a tile centre lies on the old island, carry soil out to any
      // uncovered corner too. A small inlet can occupy just that corner.
      if(native.edge(x,z)>0)for(const dx of [-8,0,8])for(const dz of [-8,0,8])
        if(native.edge(x+dx,z+dz)<.5)splat(x+dx,z+dz,4.6,.76);
    }
    for(const [,,x,z] of patches.values())splat(x,z,5.2,1);
    const xyz=[],normals=[],lift=[],turf=[],rock=[],vertices=new Map(),nodes=new Map();
    function vertex(x,y,z,n,soilLift){
      const id=xyz.length/3;xyz.push(x,y,z);normals.push(...n);lift.push(soilLift);return id;
    }
    function skin(p){
      const [x,z]=p,id=key(x.toFixed(6),z.toFixed(6));
      if(vertices.has(id))return vertices.get(id);
      const h=height(x,z),face=vertex(x,h,z,normal(x,z),1);
      const [nx,nz]=outward(x,z),inset=3.8*Math.exp(-Math.abs(p[3])*.3);
      const base=vertex(x-inset*nx,top-20,z-inset*nz,[0,-1,0],0);
      const v={face,base,h,nx,nz};vertices.set(id,v);return v;
    }
    function wall(a,b){
      if(Math.hypot(a[0]-b[0],a[1]-b[1])<.0001)return;
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      const owner=nearestOwner(x,z);
      if(owner&&native.edge(x,z)<-.35){
        const id=key(...owner),list=rims.get(id)??[];list.push([a,b]);rims.set(id,list);
      }
      const profiles=[a,b].map(p=>{
        const {h,nx,nz,base}=skin(p),[x,z]=p;
        const grain=.5+.5*Math.sin(x*.55+z*.31)*Math.cos(z*.42-x*.27);
        const bands=[[0,h,1],[.33,h-.36,.52],[.18,h-.53-grain*.46,0],[-.8,top-5.2,0],
          [-1.3-grain,top-9.3,-.15],[-2.5-grain,top-14.3,-.32]];
        // Both copies of the turf lip rise together. The soil face connects
        // that moving rim to the first fixed ring of the foundation below.
        return [...bands.map(([offset,y,up],band)=>{
          const len=Math.hypot(nx,up,nz)||1;
          return vertex(x+nx*offset,y,z+nz*offset,[nx/len,up/len,nz/len],band<=2?1:0);
        }),base];
      });
      const [u,v]=profiles;
      for(let k=0;k<u.length-1;k++)(k<2?turf:rock).push(u[k],u[k+1],v[k],v[k],u[k+1],v[k+1]);
    }
    function node(i,j){
      const id=key(i,j);if(nodes.has(id))return nodes.get(id);
      const x=i*step,z=j*step,f=grid.get(id)?.[2]??empty,p=[x,z,f,union(f,native.edge(x,z))];
      nodes.set(id,p);return p;
    }
    function triangle(a,b,c){
      const poly=clip(clip([a,b,c],2,-5),3,0);if(poly.length<3)return;
      const ids=poly.map(skin);
      for(let k=1;k<ids.length-1;k++){
        turf.push(ids[0].face,ids[k].face,ids[k+1].face);
        rock.push(ids[0].base,ids[k+1].base,ids[k].base);
      }
      for(let k=0;k<poly.length;k++){
        const p=poly[k],q=poly[(k+1)%poly.length];
        if(p[3]===0&&q[3]===0)wall(p,q);
      }
    }
    for(const [i,j] of grid.values()){
      const a=node(i,j),b=node(i,j+1),c=node(i+1,j+1),d=node(i+1,j);
      if(Math.max(a[2],b[2],c[2],d[2])< -5)continue;
      triangle(a,b,c);triangle(a,c,d);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geo.setAttribute('aSoilLift',new T.Float32BufferAttribute(lift,1));
    geo.setIndex(turf.concat(rock));geo.addGroup(0,turf.length,0);geo.addGroup(turf.length,rock.length,1);
    return geo;
  }
  // Uniformly spaced samples along the visible perimeter for rocks and grass.
  function samples(i,j,spacing){
    const points=[],seen=new Set();
    for(const [a,b] of rims.get(key(i,j))??[]){
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,id=key(Math.floor(x/spacing),Math.floor(z/spacing));
      if(seen.has(id))continue;seen.add(id);
      const [nx,nz]=outward(x,z);points.push({x,z,nx,nz});
    }
    return points;
  }
  return {build,samples,edge,height,sample};
}
