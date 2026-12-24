import { BufferAttribute, BufferGeometry } from "three";
import { MeshBVH, CENTER } from "./vendor/three-mesh-bvh-0.9.5.js";

self.onmessage = ({ data: { positions, indices } }) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  const tree = new MeshBVH(geometry, { strategy: CENTER, maxLeafSize: 8 });
  const data = MeshBVH.serialize(tree, { cloneBuffers: false });
  self.postMessage({ positions, data }, [positions.buffer, data.index.buffer, ...data.roots]);
};
