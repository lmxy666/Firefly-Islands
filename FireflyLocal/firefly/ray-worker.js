// Worker modules cannot use the page's import map. The local BVH module
// imports the same Three bindings as the renderer through firefly-three.js.
import {BufferGeometry,BufferAttribute} from './vendor/firefly-three.js';
import {CENTER,MeshBVH,MeshBVHUniformStruct} from './vendor/three-mesh-bvh-0.9.5.js';

self.onmessage=({data:{positions,indices}})=>{
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new BufferAttribute(positions,3));
  geometry.setIndex(new BufferAttribute(indices,1));
  const tree=new MeshBVH(geometry,{strategy:CENTER,maxLeafSize:8});
  const packed=new MeshBVHUniformStruct();
  packed.updateFrom(tree);
  const textures={},buffers=[];
  for(const key of ['position','index','bvhBounds','bvhContents']){
    const {image,format,internalFormat,type,minFilter,magFilter,generateMipmaps}=packed[key];
    textures[key]={image,format,internalFormat,type,minFilter,magFilter,generateMipmaps};
    buffers.push(image.data.buffer);
  }
  self.postMessage(textures,buffers);
};
