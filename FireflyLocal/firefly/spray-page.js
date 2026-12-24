// One instance per spray. Keep ridged fir strips and flat branches separate so
// the middle row of a fir doesn't add triangles to the entire broadleaf forest.
function strip(T,count,segments,columns){
  if(!count)return null;
  const geometry=new T.InstancedBufferGeometry(),index=[],grid=[];
  geometry.instanceCount=count;
  for(let r=0;r<=segments;r++)for(let j=0;j<columns;j++){
    grid.push(j/(columns-1),r/segments,columns===3?1:0);
    if(r===segments||j===columns-1)continue;
    const a=r*columns+j,b=a+columns;
    index.push(a,a+1,b,a+1,b+1,b);
  }
  geometry.setIndex(index);
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(grid),3));
  function attr(name,size=4){
    const a=new Float32Array(count*size);
    geometry.setAttribute(name,new T.InstancedBufferAttribute(a,size));
    return a;
  }
  return {geometry,i:0,joint:attr('aBone',1),base:attr('aBase'),axis:attr('aAxis'),
    side:attr('aSide'),cluster:attr('aCluster'),crown:attr('aCrown'),ink:attr('aInk'),
    flutter:attr('aFlutter',3),rows:attr('aRows'),root:attr('aRoot',3),
    leaf:attr('aLeaf'),stem:attr('aStem')};
}
function pack(a,i,p,w){
  a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2];a[i+3]=w;
}
export function sprayGeometry(T,trees,segments,{leafRank,Af,Rf,Hg,centre}){
  let flatCount=0,foldedCount=0;
  for(const tree of trees)for(const pad of tree.pads||[]){
    if(pad.variant===7)foldedCount++;else flatCount++;
  }
  const flat=strip(T,flatCount,segments,2),folded=strip(T,foldedCount,segments,3);
  let baseJoint=0;
  for(const tree of trees){
    const root=tree.root,crown=tree.crown??[root[0],root[1]+tree.height*centre,root[2]];
    const bough=tree.kind==='fir',shade=tree.shade??Rf;
    for(const pad of tree.pads||[]){
      const b=pad.variant===7?folded:flat,id=b.i++,i=id*4,k=id*3;
      b.joint[id]=pad.bone<0?-1:baseJoint+pad.bone;
      pack(b.base,i,pad.base,pad.length);
      pack(b.axis,i,pad.along,pad.curl??Hg);
      pack(b.side,i,pad.side,pad.width);
      pack(b.cluster,i,pad.centre,pad.cup??0);
      pack(b.crown,i,crown,tree.height);
      b.ink[i]=pad.variant+.5;b.ink[i+1]=pad.flip?-1:1;
      b.ink[i+2]=pad.ao;b.ink[i+3]=pad.relief??(bough?.82:0);
      b.flutter[k]=bough?1:0;b.flutter[k+1]=pad.seed;b.flutter[k+2]=leafRank(tree,pad);
      const colour=Af[pad.tone??tree.look?.tone]||Af.forest;
      b.rows[i]=colour[0];b.rows[i+1]=colour[1];b.rows[i+2]=shade.split;b.rows[i+3]=shade.under;
      b.root[k]=root[0];b.root[k+1]=root[1];b.root[k+2]=root[2];
      b.leaf[i]=pad.youth??.5;b.leaf[i+1]=pad.sun??.5;b.leaf[i+2]=pad.hue??0;b.leaf[i+3]=pad.gild??1;
      b.stem[i+1]=tree.flex;b.stem[i+3]=tree.seed;
    }
    baseJoint+=tree.bones.length;
  }
  return [flat,folded].filter(Boolean).map(b=>b.geometry);
}

export const sprayAttributes='attribute vec4 aBase, aAxis, aSide, aCluster, aCrown, aInk;\n'+
  'vec3 sprayDirection(vec3 v){return v*inversesqrt(max(dot(v,v),1.e-12));}';

// Reconstruct the original curved atlas strip in the vertex shader. Positions
// remain world-space for branch skinning, wind, sun shadows and first person.
export function sprayVertex(dwarf,columns,blend){
  return `
  float u=position.x, along=position.y, across=2.*u-1., d=aBase.w*along;
  bool fir=position.z>.5, broad=aFlutter.z>=0., bough=aFlutter.x>.5;
  vec3 original=aBase.xyz+aAxis.xyz*d+aSide.xyz*(across*aSide.w*.5);
  original.y+=aAxis.w*d*along;
  if(fir)original.y-=abs(across)*aSide.w*(.08+.16*sin(3.14159265*along));
  ${dwarf?'original.y+=d*(.24*along*along-.14)-.12*abs(across)*aSide.w;':''}
  vec3 localDir=sprayDirection(original-aCluster.xyz);
  vec3 radial=sprayDirection(original-aCrown.xyz);
  vec3 n=mix(localDir,radial,${blend});
  if(fir)n.y+=.16-.21*abs(across);
  if(broad)n=n*.72+sprayDirection(aBase.xyz-aCluster.xyz)*.19+radial*.09;
  else if(bough)n.y+=.14*along-.09;
  n=sprayDirection(n);
  vec2 aUv=vec2((aInk.x+(u-.5)*aInk.y)/${columns}.0,along);
  float cup=aCluster.w*clamp((aCluster.y-original.y)/max(.5*aSide.w,.0001),0.,1.);
  float exposure=broad?.72+.27*localDir.y+.13*radial.y:bough?.76+.31*along:fir?.79+.22*along:1.;
  float aAo=aInk.z*(1.-cup)*max(.38,exposure), aRelief=aInk.w;
  aTip=original-aRoot;
  float aHeight=aTip.y/max(aCrown.w,.0001);
  vec3 p=original,t=vec3(0.,1.,0.);
  skin(aBone,p,n,t);
  vec3 P=stemAt(stemBend(),1.)+p-original;
  `;
}
