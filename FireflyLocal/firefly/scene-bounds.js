// The editor stores the rest pose. The vertex shader adds terrain elevation,
// wind and moving hardware. Enclose *both* endpoints so a camera turn never
// clips a branch or leaves a wheel half visible. Bounds are per render pass:
// off-camera homes can still cast shadows into the view.
export function sweptBounds(T,mesh,source,pad){
  if(!source||!Number.isFinite(source.radius+pad)||source.radius<0)return;
  const sphere=source.clone(),radius=source.radius+pad,y=source.center.y;
  const soil=mesh.material?.uniforms?.uSoilRelief;
  mesh.frustumCulled=true;
  Object.defineProperty(mesh,'boundingSphere',{
    configurable:true,
    get(){
      // The value of the uniform is replaced atomically on a soil edit.
      const half=(soil?.value?.userData?.peak||0)*.5;
      sphere.center.y=y+half;sphere.radius=radius+half;
      return sphere;
    }
  });
}

export function boundTreePage(T,page){
  const {mesh,rows}=page,g=mesh.geometry;
  if(!g.attributes.position.count)return;
  g.computeBoundingSphere();
  const {center,radius}=g.boundingSphere;
  let limit=radius,height=0;
  for(const tree of rows){
    height=Math.max(height,tree.height);
    // A straight segment is enclosed by the larger endpoint distance.
    // Inflate that by curl, the folded strip's width and its droop. Measure
    // against real leaf positions, including twigs skipped in distant woods.
    for(const f of tree.pads||[]){
      const x=f.base[0]-center.x,y=f.base[1]-center.y,z=f.base[2]-center.z;
      const a=f.along,l=f.length,u=x+a[0]*l,v=y+a[1]*l,w=z+a[2]*l;
      const end=Math.sqrt(Math.max(x*x+y*y+z*z,u*u+v*v+w*w));
      limit=Math.max(limit,end+l*(.14+Math.abs(f.curl??.14))+f.width*.88);
    }
  }
  const sway=height*.31+7;
  sweptBounds(T,mesh,g.boundingSphere,sway);
  page.leafMargin=limit-radius+sway;
}

export function boundBuilding(T,mesh,model){
  const g=mesh.geometry;
  if(!g.attributes.position.count)return;
  g.computeBoundingBox();
  const sphere=g.boundingBox.getBoundingSphere(new T.Sphere());
  // Hinges swing 90 degrees; the tip of a windmill can move much further.
  sweptBounds(T,mesh,sphere,model.mounts?.length?19:7);
}
