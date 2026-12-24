import assert from 'node:assert/strict';
import {visitIslands} from './ExportSession.mjs';
// Each pair uses the same frozen simulation tick, sky and water.
if(process.argv.length===2)process.argv.push('willowbrook','throne','selene','yun','nocturne');
await visitIslands({width:1366,height:768},async(id,ev,call,errors)=>{
 await new Promise(done=>setTimeout(done,650));
 const data=await ev(()=>{
   const c=cottage,T=c.THREE,r=c.renderer,world=new URLSearchParams(location.search).get('world');
   const cams=({willowbrook:[[240,202],[124,139],[270,325]],throne:[[240,239],[123,297],[225,101]],selene:[[320,285],[480,161],[286,461]],nocturne:[[387,138],[162,270],[371,526]],yun:[[271,139],[548,586],[465,210]]})[world];
   const objects=[];c.scene.traverse(o=>{if(o.isMesh&&(Object.getOwnPropertyDescriptor(o,'boundingSphere')?.get||o.userData.packedLandscape))objects.push(o)});
   const camera=new T.PerspectiveCamera(68,16/9,.4,1800),size=[384,216],old=r.getRenderTarget(),target=new T.WebGLRenderTarget(...size);
   const frames=[],a=new Uint8Array(size[0]*size[1]*4),b=new Uint8Array(a.length);
   function draw(enable,bytes){
    for(const o of objects)o.frustumCulled=enable;
    r.setRenderTarget(target);r.clear();
    const start=r.info.render.triangles;
    r.render(c.scene,camera);
    const tri=r.info.render.triangles-(r.info.autoReset?0:start);
    r.readRenderTargetPixels(target,0,0,...size,bytes);
    return tri;
   }
   try{
    for(const [x,z] of cams){
     for(let i=0;i<5;i++){
       const yaw=i*2.31,h=c.terrain.blocks.surfaceHeight(x,z)+(i===4?72:9);
       camera.position.set(x,h,z);camera.lookAt(x+Math.cos(yaw),h+(i===4?-.32:.07),z+Math.sin(yaw));
       camera.updateMatrixWorld();
       const all=draw(false,a),batch=draw(true,b);
       let diff=0,peak=0,min=255,max=0;
       for(let j=0;j<a.length;j+=4){
         const u=Math.max(Math.abs(a[j]-b[j]),Math.abs(a[j+1]-b[j+1]),Math.abs(a[j+2]-b[j+2]));
         peak=Math.max(peak,u);if(u>1)diff++;
         min=Math.min(min,a[j]);max=Math.max(max,a[j]);
       }
       frames.push({x,z,i,all,batch,diff,peak,min,max});
     }
    }
   }finally{for(const o of objects)o.frustumCulled=true;r.setRenderTarget(old);target.dispose()}
   return {world,frames,n:objects.length};
 });
 const {frames,world,n}=data,mean=k=>Math.round(frames.reduce((sum,f)=>sum+f[k],0)/frames.length);
 const summary={world,n,full:mean('all'),reduced:mean('batch'),max:Math.max(...frames.map(f=>f.peak)),changedPixels:mean('diff'),rgb:mean('max')-mean('min')};
 console.log(summary);
 assert(n>30&&summary.rgb>2&&summary.full>summary.reduced);assert.equal(summary.changedPixels,0);
 assert.equal(world,id);
 assert.deepEqual(errors,[]);
 assert(frames.every(f=>f.diff===0),'View culling removed visible pixels');
});
