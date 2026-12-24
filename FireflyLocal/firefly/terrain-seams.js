// A coarse square bordering a subdivided one must share every displaced
// edge vertex, including those lifted by the soil/water vertex shader.
export function transitionFan(x,z,i,j,size,split,edges,triangle){
  const at=(u,v)=>[x+u*size/split,z+v*size/split,i+u,j+v];
  const corners=[[0,0],[0,split],[split,split],[split,0]];
  const center=at(split/2,split/2);
  for(let side=0;side<4;side++){
    const [u,v]=corners[side],[a,b]=corners[(side+1)%4];
    // A boundary can also meet a half-rate patch (one subdivision
    // between the two end points). Both owners must choose the same rule.
    const count=edges[side]===2?2:edges[side]?split:1;
    let prev=at(u,v);
    for(let t=1;t<=count;t++){
      const end=at(u+(a-u)*t/count,v+(b-v)*t/count);
      triangle(center,prev,end);
      prev=end;
    }
  }
}
