// Build each reusable woody page in its final buffers. A forest can have a
// million bark vertices. Avoid growable JS vectors and a second conversion.
export function branchPage(T,trees,prune,M){
  const {uu,gd,ya,Zi,Ji,vd,tc,wd,lt,st,be,Y,Qt,Ct,Jt}=M;
  let vertices=0,indices=0;
  const include=b=>!prune||!b.depth||b.radii[0]>(b.depth===1?.098:.128);
  const sides=b=>prune?Math.min(b.sides,b.depth>1?3:b.depth?5:9):b.sides;
  for(const tree of trees)for(const b of tree.branches)if(include(b)){
    const s=sides(b);
    vertices+=b.path.length*(s+1)+1;
    indices+=((b.path.length-1)*6+3)*s;
  }
  const g=new T.BufferGeometry(),bones=[],circles=new Map();
  function attr(name,size=1){
    const a=new Float32Array(vertices*size);
    g.setAttribute(name,new T.BufferAttribute(a,size));
    return a;
  }
  function circle(s){
    if(!circles.has(s)){
      const values=[];
      for(let k=0;k<=s;k++){
        const angle=k/s*uu;
        values.push([angle,Math.cos(angle),Math.sin(angle)]);
      }
      circles.set(s,values);
    }
    return circles.get(s);
  }
  const index=vertices>=65536?new Uint32Array(indices):new Uint16Array(indices);
  const pos=attr('position',3),normal=attr('normal',3),tan=attr('aTangent',3);
  const look=attr('aLook'),bark=attr('aBark',4),cut=attr('aCut'),joint=attr('aBone');
  const root=attr('aRoot',3),tip=attr('aTip',3),stem=attr('aStem',4);
  let count=0,cursor=0;

  function point(tree,x,y,z,nx,ny,nz,axis,tone,u,v,cols,r,isCut,bone){
    const a=count++,b=a*3,c=a*4,o=tree.root;
    pos[b]=x;pos[b+1]=y;pos[b+2]=z;
    normal[b]=nx;normal[b+1]=ny;normal[b+2]=nz;
    tan[b]=axis[0];tan[b+1]=axis[1];tan[b+2]=axis[2];
    look[a]=tone;bark[c]=u;bark[c+1]=v;bark[c+2]=cols;bark[c+3]=r;
    cut[a]=isCut?1:0;joint[a]=bone;
    root[b]=o[0];root[b+1]=o[1];root[b+2]=o[2];
    tip[b]=x-o[0];tip[b+1]=y-o[1];tip[b+2]=z-o[2];
    stem[c+1]=tree.flex;stem[c+3]=tree.seed;
  }
  function write(tree,branch,base){
    const {path,radii,cols,depth,broken,rig,lobes}=branch;
    const n=sides(branch),table=circle(n),first=count,end=path.length-1;
    const height=tree.height*Zi.rise,span=uu*radii[0]/cols*vd.long;
    let v=null,dist=0;
    for(let k=0;k<=end;k++){
      const centre=path[k],axis=lt(st(path[Math.min(end,k+1)],path[Math.max(0,k-1)]));
      if(k)dist+=be(st(centre,path[k-1]));
      v=lt(v?st(v,Y(axis,Qt(v,axis))):Ct(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0]));
      const w=Ct(axis,v);
      const exposure=Zi.floor+(1-Zi.floor)*Math.min(1,Math.max(0,(centre[1]-tree.root[1])/height));
      const tone=exposure*(depth?Ji.floor+(1-Ji.floor)*Jt(0,Ji.reach*radii[0],dist):1);
      const isCut=broken&&k===end,bone=rig?base+rig[k]:-1,r=radii[k];
      for(let j=0;j<=n;j++){
        const entry=table[j],angle=entry[0],c=entry[1],s=entry[2];
        const dx=v[0]*c+w[0]*s,dy=v[1]*c+w[1]*s,dz=v[2]*c+w[2]*s;
        let scale=1,nx=dx,ny=dy,nz=dz;
        if(lobes){
          const tx=w[0]*c-v[0]*s,ty=w[1]*c-v[1]*s,tz=w[2]*c-v[2]*s;
          scale=wd(lobes,Math.atan2(dz,dx),centre[1]);
          const grad=(wd(lobes,Math.atan2(dz+tz*tc,dx+tx*tc),centre[1])
            -wd(lobes,Math.atan2(dz-tz*tc,dx-tx*tc),centre[1]))/(2*tc);
          const norm=lt([dx*scale-tx*grad,dy*scale-ty*grad,dz*scale-tz*grad]);
          nx=norm[0];ny=norm[1];nz=norm[2];
        }
        const notch=isCut?r*(ya.jag[0]+(ya.jag[1]-ya.jag[0])*(.5+.5*Math.sin(angle*ya.waves+k)*Math.cos(angle*7.1+1.7))):0;
        const size=r*scale;
        point(tree,centre[0]+dx*size+axis[0]*notch,centre[1]+dy*size+axis[1]*notch,
          centre[2]+dz*size+axis[2]*notch,nx,ny,nz,axis,tone,j/n,dist/span,cols,r,isCut,bone);
      }
      if(k===end){
        const size=r*(broken?-ya.dip:gd);
        point(tree,centre[0]+axis[0]*size,centre[1]+axis[1]*size,centre[2]+axis[2]*size,
          axis[0],axis[1],axis[2],axis,exposure,.5,dist/span,cols,r,broken,bone);
      }
    }
    for(let row=0;row<end;row++)for(let j=0;j<n;j++){
      const a=first+row*(n+1)+j,b=a+n+1;
      index[cursor++]=a;index[cursor++]=a+1;index[cursor++]=b;
      index[cursor++]=a+1;index[cursor++]=b+1;index[cursor++]=b;
    }
    for(let j=0;j<n;j++){
      const a=first+end*(n+1)+j;
      index[cursor++]=a;index[cursor++]=a+1;index[cursor++]=count-1;
    }
  }
  trees.forEach((tree,i)=>{
    const base=bones.length;
    for(const branch of tree.branches)if(include(branch))write(tree,branch,base);
    for(const b of tree.bones)bones.push({...b,parent:b.parent<0?-1:base+b.parent,tree:i});
  });
  g.setIndex(new T.BufferAttribute(index,1));
  g.userData={bones,trees};
  return g;
}
