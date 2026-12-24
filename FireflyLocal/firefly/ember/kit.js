import * as T from './three.js';
import {weather,random,PI,TAU,triangles} from './land.js';
export const defs={
 Lodge:['铜瓦屋',2.48,2.36],Tavern:['酒馆',3.04,2.63],Watch:['岗楼',1.93,1.93],Spire:['尖塔',2.28,2.28],
 Gate:['王城门',4.12,1.22],Rampart:['城墙',1.98,.65],Foundry:['熔炉',2.54,2.15],Beacon:['铜灯',.46,.46],Pine:['雪松',.66,.66],Ore:['晶簇',.76,.71],Rune:['符文碑',1.22,1.22],Stores:['酒桶',.96,.86]
};
// Bake the material constants into vertex attributes. A house with 23 different
// Blender finishes can then be drawn in one call, without losing its metalwork.
function bake(root){
 const batch=[];root.updateWorldMatrix(true,true);
 const local=root.matrixWorld.clone().invert();
 root.traverse(m=>{
   if(!m.isMesh)return;
   const src=m.geometry,g=new T.BufferGeometry(),p=m.material;
   for(let a of ['position','normal'])g.setAttribute(a,src.attributes[a].clone());
   g.setIndex(src.index);g.applyMatrix4(new T.Matrix4().multiplyMatrices(local,m.matrixWorld));
   let count=g.attributes.position.count,color=new Float32Array(count*3),params=new Float32Array(count*3);
   const shade=p.emissiveIntensity>0&&p.emissive?.getHex()?p.emissiveIntensity:0;
   for(let i=0;i<count;i++){
     p.color.toArray(color,i*3);
     params.set([p.roughness,p.metalness,shade],i*3);
   }
   g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('finish',new T.BufferAttribute(params,3));
   batch.push(g);
 });
 const geo=T.mergeGeometries(batch);
 for(const g of batch)g.dispose();
 return geo;
}
function conifer(){
 const shape=triangles(),r=random(17);
 for(let i=0;i<8;i++){
   let a=i*TAU/8,b=a+TAU/8;
   const u=t=>[.19*Math.sin(t),0,.19*Math.cos(t)];
   shape.tri(u(a),u(b),[0,4.9,0],0x754536);
 }
 for(let k=0;k<10;k++){
   const y=.44+.48*k,R=1.57-k*.136,N=34;
   let ring=[],mid=[];
   for(let i=0;i<N;i++){
     let a=TAU*i/N+k*1.63,l=R*(i%2?.52:.8+r()*.41);
     const t=y+(i%2?.28:.02+r()*.22);
     ring.push([l*Math.cos(a),t,l*Math.sin(a)]);
     mid.push([.86*l*Math.cos(a),t+.13+r()*.1,.86*l*Math.sin(a)]);
   }
   for(let i=0;i<N;i++){
     let j=(i+1)%N;
     shape.tri(ring[i],mid[i],mid[j],0x215356,.74+r()*.4);
     shape.tri(ring[i],mid[j],ring[j],0x12373b);
     shape.tri(mid[i],[0,y+1.42-k*.055,0],mid[j],k>2&&(k%3||k==9)&&r()>.13?0xcfe2e9:0x286058,.78+r()*.28);
   }
 }
 return shape.geo();
}
function crystal(){
 const t=triangles();
 for(let n=0;n<5;n++){
   let a=n*2.4,x=n?.48*Math.sin(a):0,z=n?.48*Math.cos(a):0,h=n?1+n*.134:2.16;
   const v=(i,s)=>[x*(1+s)+.23*Math.cos(TAU*i/5),h*s,z*(1+s)+.23*Math.sin(TAU*i/5)];
   for(let i=0;i<5;i++){
     t.tri(v(i,0),v(i,.8),v(i+1,0),0x175d71);
     t.tri(v(i+1,0),v(i,.8),v(i+1,.8),0x1fb2be);
     t.tri(v(i,.8),[x*2,h,z*2],v(i+1,.8),0x8fffff);
   }
 }
 return t.geo();
}
export async function kit(){
 const loader=new T.GLTFLoader();
 const models=await Promise.all(['Keep','Embergate'].map(n=>loader.loadAsync('./'+n+'.glb')));
 const material=weather(new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1}));
 const base=material.onBeforeCompile;
 material.onBeforeCompile=sh=>{
    base(sh);
    sh.vertexShader='attribute vec3 finish; varying vec3 craft;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncraft=finish;');
    sh.fragmentShader='varying vec3 craft;\n'+sh.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=craft.y*.79;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(craft.x+(n-.5)*.28,.24,1.);')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=craft.z*diffuseColor.rgb*vec3(1.35,1.2,1.1);');
 };
 const lib={};
 for(let {scene} of models)for(let ob of scene.children){
   let m=new T.Mesh(bake(ob),material);
   m.castShadow=m.receiveShadow=true;
   if(['Left','Right'].includes(ob.name))m.position.copy(ob.position);
   lib[ob.name]=m;
 }
 const door=new T.Group();
 for(let key of ['Gate','Left','Right']){lib[key].name=key;door.add(lib[key])}
 lib.Gate=door;
 for(let [key,geo] of [['Pine',conifer()],['Ore',crystal()]]){
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:key==='Ore'?0x0a6b75:0}));
   m.castShadow=m.receiveShadow=true;lib[key]=m;
 }
 return lib;
}
export function portrait(renderer,obj){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,100);
 let model=obj.clone(),bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3());
 let dim=bounds.getSize(new T.Vector3()),span=Math.max(dim.x,dim.y+dim.z*.16,dim.z)*.602;
 cam.position.set(.43,.395,1).multiplyScalar(18);cam.lookAt(0,0,0);
 cam.zoom=1/span;cam.updateProjectionMatrix();
 model.position.sub(center);
 const light=new T.DirectionalLight(0xffe0ac,2.54);light.position.set(-3,8,5);
 scene.add(light,model,new T.HemisphereLight(0xfff7ea,0xb0c8dc,2));
 renderer.render(scene,cam);
 return renderer.domElement.toDataURL();
}
