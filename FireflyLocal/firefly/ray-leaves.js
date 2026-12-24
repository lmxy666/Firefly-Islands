// The rasterizer bends and animates each instanced spray on the GPU. For
// visibility rays use two triangles in the resting pose, not the unit UV grid.
// Keep the outer corners inside the opaque part of the painted leaf atlas.
export function appendSprays(geometry,first,last,dwarf,lift,positions,indices){
  const {aBase:base,aRoot:root,aAxis:axis,aSide:side,aInk:ink}=geometry.attributes;
  for(let i=first;i<last;i++){
    const length=base.getW(i),width=side.getW(i);
    if(!(length>0&&width>0))continue;
    const fir=Math.floor(ink.getX(i))===7;
    const h=base.getY(i)+lift(root.getX(i),root.getZ(i));
    const start=positions.length/3;
    for(let corner=0;corner<4;corner++){
      const u=corner===0?0:corner===2?1:.48;
      const across=corner===1?-.76:corner===3?.76:0;
      const d=u*length,w=.5*width*across;
      let y=h+axis.getY(i)*d+axis.getW(i)*d*u+side.getY(i)*w;
      if(fir)y-=Math.abs(across)*width*.24;
      if(dwarf)y+=d*(.24*u*u-.14)-.12*Math.abs(across)*width;
      positions.push(base.getX(i)+axis.getX(i)*d+side.getX(i)*w,y,
        base.getZ(i)+axis.getZ(i)*d+side.getZ(i)*w);
    }
    indices.push(start,start+1,start+3,start+1,start+2,start+3);
  }
}
