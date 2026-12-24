import { Y as THREE, ma as palette } from "./assets/chunk-42KUTVXZ.js";

import {appendSprays} from "./ray-leaves.js";
import {dwarf} from "./dwarf.js";

const preference = "firefly-local-pond-reflections";
const islandPreference = "firefly-local-island-lighting";
const suspendedPreference = "firefly-ray-context-lost";
const rayRange = 82;
const workerURL = new URL("./ray-worker.js", import.meta.url);

// The same world-space acceleration structure serves water and land rays.
async function collectGeometry(game,current) {
  let deadline=performance.now()+5;
  async function breathe(){
    if(performance.now()<deadline)return;
    await new Promise(resolve=>requestAnimationFrame(resolve));
    deadline=performance.now()+5;
  }
  const { terrain, garden, foliage } = game;
  const lift=terrain.blocks.elevation.at;
  const positions = [], indices = [];

  async function appendMesh(mesh) {
    if(!current())return;
    if(!mesh?.visible)return;
    if(!mesh.isMesh){
      for(const child of [...mesh.children])await appendMesh(child);
      return;
    }
    const geometry=mesh.geometry,attrs=geometry?.attributes;
    if(!attrs?.position)return;
    if(attrs.aAxis&&attrs.aSide&&attrs.aBase&&attrs.aInk&&attrs.aRoot){
      const count=Math.min(geometry.instanceCount,attrs.aBase.count);
      for(let i=0;i<count;i+=2048){
        if(performance.now()>=deadline)await breathe();
        if(!current())return;
        appendSprays(geometry,i,Math.min(i+2048,count),dwarf,lift,positions,indices);
      }
      return;
    }
    const pos=attrs.position;
    const ix = geometry.index?.array;
    const limit = ix ? ix.length : pos.count;
    const remap = new Int32Array(pos.count).fill(-1);
    const {aRoot:root,aSoilAnchor:anchor,aSoilLift:soilLift}=geometry.attributes;
    const sharedLift=anchor?.isInstancedBufferAttribute?lift(anchor.getX(0),anchor.getY(0)):null;
    function vertex(i) {
      if (remap[i] < 0) {
        remap[i] = positions.length / 3;
        const x=pos.getX(i),z=pos.getZ(i);
        let h=0;
        if(!mesh.userData.bedrock){
          if(soilLift)h=soilLift.getX(i)*lift(x,z);
          else if(root&&root.count===pos.count)h=lift(root.getX(i),root.getZ(i));
          else if(anchor)h=sharedLift??lift(anchor.getX(i),anchor.getY(i));
          else h=lift(x,z);
        }
        positions.push(x,pos.getY(i)+h,z);
      }
      return remap[i];
    }
    for (let i = 0; i < limit; i += 3) {
      if(i%12288===0&&performance.now()>=deadline){
        await breathe();
        if(!current())return;
      }
      const a = ix ? ix[i] : i;
      indices.push(vertex(a), vertex(ix ? ix[i + 1] : i + 1), vertex(ix ? ix[i + 2] : i + 2));
    }
  }

  // Sample the bank independently of the water surface so rays cannot hit
  // the pond they started from. The original terrain and water brushes supply both fields.
  const pitch = 3;
  const minX = Math.floor(terrain.box.x0 / pitch) * pitch;
  const minZ = Math.floor(terrain.box.z0 / pitch) * pitch;
  const columns = Math.ceil((terrain.box.x1 - minX) / pitch) + 1;
  const rows = Math.ceil((terrain.box.z1 - minZ) / pitch) + 1;
  for (let row = 0; row < rows; row++) {
    if(performance.now()>=deadline)await breathe();
    if(!current())return null;
    for (let col = 0; col < columns; col++) {
      const x = minX + col * pitch, z = minZ + row * pitch;
      positions.push(x, terrain.blocks.native.height(x, z)+lift(x,z), z);
      if (row + 1 === rows || col + 1 === columns) continue;
      const cx = x + pitch / 2, cz = z + pitch / 2;
      if (terrain.blocks.native.edge(cx, cz) <= 0 || terrain.water.at(cx, cz) < 0) continue;
      const i = row * columns + col;
      indices.push(i, i + columns, i + 1, i + columns, i + columns + 1, i + 1);
    }
  }
  await appendMesh(terrain.blocks.mesh);
  const ends = [positions.length / 3];
  const cliff = game.scene.children.find(mesh => mesh.material?.uniforms?.uRim);
  if (cliff) await appendMesh(cliff);
  const rocks = garden.beds.stones.scan(() => true);
  const rockMeshes=new Set(rocks.map(entry=>entry.mesh));
  for(const mesh of game.scene.children)if(mesh.userData.bedrock)rockMeshes.add(mesh);
  for(const mesh of terrain.blocks.outcrops.children)rockMeshes.add(mesh);
  for(const mesh of rockMeshes)await appendMesh(mesh);
  for (const fire of garden.beds.fires.records) {
    const meshes=[];
    fire.rocks.traverseVisible(mesh=>{if(mesh.isMesh)meshes.push(mesh);});
    for(const mesh of meshes)await appendMesh(mesh);
  }
  ends.push(positions.length / 3);
  for (const mesh of [...garden.beds.wood.mesh.children]) await appendMesh(mesh);
  await appendMesh(garden.beds.fires.mesh.children[0]); // The opaque log mesh; flame sprites do not occlude light.
  for (const structure of [garden.beds.fences.mesh, garden.beds.sheds.mesh]) {
    const meshes=[];
    structure.traverseVisible(mesh=>{if(mesh.isMesh)meshes.push(mesh);});
    for(const mesh of meshes){
      const geom = mesh.geometry, attrs = geom.attributes;
      if (attrs.aKind) await appendMesh(mesh);
      if (!attrs.aBase && !attrs.aFrom) continue;
      const a = new THREE.Vector3(), b = new THREE.Vector3();
      const axis = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3();
      const vertex = new THREE.Vector3();
      for (let i = 0; i < geom.instanceCount; i++) {
        let radius;
        if (attrs.aBase) {
          a.fromBufferAttribute(attrs.aBase, i);
          b.copy(a); b.y += attrs.aBase.getW(i);
          radius = attrs.aPost.getX(i);
        } else {
          a.fromBufferAttribute(attrs.aFrom, i); b.fromBufferAttribute(attrs.aTo, i);
          radius = attrs.aFrom.getW(i);
        }
        a.y+=lift(a.x,a.z);b.y+=lift(b.x,b.z);
        axis.subVectors(b, a).normalize();
        up.set(0, 1, 0);
        if (Math.abs(axis.y) > 0.95) up.set(1, 0, 0);
        side.crossVectors(axis, up).normalize();
        up.crossVectors(side, axis);
        const start = positions.length / 3;
        for (const point of [a, b]) for (const [x, y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
          vertex.copy(point).addScaledVector(side, x * radius).addScaledVector(up, y * radius);
          positions.push(vertex.x, vertex.y, vertex.z);
        }
        for (let j = 0; j < 4; j++) {
          const k = (j + 1) % 4;
          indices.push(start+j,start+k,start+j+4,start+k,start+k+4,start+j+4);
        }
        indices.push(start,start+1,start+2,start,start+2,start+3,
          start+4,start+6,start+5,start+4,start+7,start+6);
      }
    }
  }
  ends.push(positions.length / 3);
  await appendMesh(foliage.mesh); // Group of instanced pages, or a legacy mesh.
  for (const mesh of [...garden.beds.cores.mesh.children]) await appendMesh(mesh);
  // The first rows * columns vertices stay in row-major order in the BVH
  // position texture. Only triangle indices are reordered by the worker.
  const ground = {grid:[minX,minZ,columns,rows],pitch};
  return indices.length ? { positions: new Float32Array(positions), indices: new Uint32Array(indices), ends, ground } : null;
}

const declarations = BVHShaderGLSL => `
precision highp usampler2D;
precision highp isampler2D;
${BVHShaderGLSL.bvh_struct_definitions}
${BVHShaderGLSL.common_functions}
${BVHShaderGLSL.bvh_ray_functions}
uniform BVH pondScene;
uniform vec3 pondEnds;
uniform vec3 pondSky;
`;

// Sample the reflection on the water grid. Its cost then depends on the pond
// footprint instead of growing with viewport resolution or camera zoom.
const traceWaterVertex = `
  vec2 ripple = clamp(texture2D(uWave, (vP.xz-uWaterBox.xy)/uWaterBox.zw).ba, -0.35, 0.35);
  vec3 pondNormal = normalize(vec3(-ripple.x * 0.65, 1.0, -ripple.y * 0.65));
  vec3 pondView=isOrthographic?normalize(uView):normalize(cameraPosition-vP);
  vec3 pondRay = reflect(-pondView, pondNormal);
  uvec4 faceIDs = uvec4(0u);
  vec3 hitNormal = vec3(0.0), bary = vec3(0.0);
  float hitSide = 1.0, travel = 0.0;
  vec3 reflected = mix(pondSky, rampAt(${palette.water}.0, 0.86), 0.22);
  bool hit = bvhIntersectFirstHit(pondScene, vP + pondNormal * 0.14, pondRay,
    faceIDs, hitNormal, bary, hitSide, travel);
  bool sceneHit = hit && travel < ${rayRange}.0;
  if (sceneHit) {
    float vertexID = float(faceIDs.x);
    float row = vertexID < pondEnds.x ? ${palette.lawn}.0 :
      vertexID < pondEnds.y ? ${palette.rock}.0 :
      vertexID < pondEnds.z ? ${palette.soil}.0 : ${palette.fern}.0;
    vec3 point = vP + pondRay * travel;
    float daylight = max(dot(hitNormal, uSunDir), 0.0);
    float lighting = 0.17 + uAmb * 0.60 + daylight * uSun * poolAt(point) * 0.65;
    vec3 surface = rampAt(row, lighting);
    // Wood and houses share a BVH range. Use a cool slate fallback where
    // the painted facade can't be sampled, rather than reflecting raw soil.
    if(vertexID>=pondEnds.y && vertexID<pondEnds.z)
      surface=mix(surface,rampAt(${palette.rock}.0,lighting+.12),.65);
    reflected = mix(surface, reflected, smoothstep(45.0, ${rayRange}.0, travel) * 0.65);
  }
  vPondReflection = vec4(reflected,sceneHit?1.:0.);
  vPondTravel = sceneHit ? travel : 0.;
`;

const reflection = `
  vec2 driftRay = uTime*vec2(.20,-.13);
  vec2 folds = slopeAt(p*vec2(.35,.78)+driftRay) + .42*slopeAt(p*vec2(1.3,2.)-driftRay.yx);
  vec2 pondSlope = clamp(tilt,vec2(-.13),vec2(.13))*.32+folds*.011;
  vec3 Nray = normalize(vec3(-pondSlope.x,1.,-pondSlope.y));
  vec3 Vray = isOrthographic?normalize(uView):normalize(cameraPosition-vP);
  vec3 Rray = reflect(-Vray,Nray);
  vec3 reflected = vPondReflection.rgb;
  float hit = vPondReflection.a;
  if(isOrthographic && uRayFrameReady && hit>.35) {
    float dist = vPondTravel/hit;
    vec3 target = vP + vec3(0.,.14,0.) + Rray*dist;
    vec4 clip = uOldClip*vec4(target,1.);
    vec3 uvz = clip.xyz/clip.w*.5+.5;
    vec2 edge = min(uvz.xy,1.-uvz.xy);
    float visible = smoothstep(.0,.028,min(edge.x,edge.y));
    vec2 blurRay = vec2(1.7,.8)/vec2(textureSize(uPondFrame,0));
    vec4 sampleRay = texture2D(uPondFrame,uvz.xy);
    sampleRay.rgb = sampleRay.rgb*.40 + .15*(
      texture2D(uPondFrame,uvz.xy+blurRay).rgb+texture2D(uPondFrame,uvz.xy-blurRay).rgb+
      texture2D(uPondFrame,uvz.xy+vec2(blurRay.x,-blurRay.y)).rgb+
      texture2D(uPondFrame,uvz.xy-vec2(blurRay.x,-blurRay.y)).rgb);
    // Reject foreground trees and avoid feeding reflections back into water.
    visible *= 1.-smoothstep(.00065,.0025,abs(sampleRay.a-uvz.z));
    visible *= smoothstep(.5,2.1,target.y-vP.y)*smoothstep(.35,.92,hit);
    reflected = mix(reflected,sampleRay.rgb,visible*.94);
  }
  float grazing = pow(1.-clamp(dot(Vray,Nray),0.,1.),3.);
  float pondBlend = smoothstep(.04,1.32,depth)*(1.-uFreeze);
  float strength = isOrthographic ? mix(.28,.51,hit)+.32*grazing : .12+.21*hit;
  vec3 glazed = reflected*vec3(.67,.90,1.02)+vec3(.0,.045,.064)*uAmb;
  float lightRay = max(0.,dot(Rray,uSunDir));
  float sparkle = smoothstep(.016,.040,dot(pondSlope,lit));
  float sheen = pow(lightRay,64.)*.35+pow(lightRay,420.)*.85+.23*sparkle;
  colour = mix(colour,glazed,strength*pondBlend);
  colour += vec3(1.,.97,.84)*sheen*uSun*lamp*pondBlend*(isOrthographic?1.:.32);
`;

function install() {
  const game = window.cottage;
  const water = game.scene.children.find(mesh => mesh.material?.uniforms?.uWave);
  const quality = document.querySelector("#ray-options");
  if (!water || !quality) return;
  const original = water.material;
  const lilyPads = /  if \(depth < [\d.]+\) \{/;
  if (!lilyPads.test(original.fragmentShader)) return;
  let traced,gpuTree,islandLight,warming;
  async function prepare(){
    if(islandLight)return;
    const [bvh,lighting]=await Promise.all([import("./vendor/three-mesh-bvh-0.9.5.js"),import("./island-lighting.js?v=meadow1")]);
    gpuTree=new bvh.MeshBVHUniformStruct();
    traced=original.clone();
    traced.uniforms={...original.uniforms,pondScene:{value:gpuTree},pondSky:{value:game.light.state.back},pondEnds:{value:new THREE.Vector3()}};
    const varying = "varying vec4 vPondReflection;\nvarying float vPondTravel;\n";
    traced.vertexShader = declarations(bvh.BVHShaderGLSL) + varying + "uniform sampler2D uWave;\n" +
      original.vertexShader.replace("  gl_Position =", traceWaterVertex + "\n  gl_Position =");
    traced.fragmentShader = varying + "uniform bool uRayFrameReady;\n" +
      original.fragmentShader.replace(lilyPads,reflection+"\n$&");
    islandLight=lighting.createIslandLighting(game,gpuTree,traced.uniforms.pondEnds.value);
  }
  function addSwitch(text, hint) {
    const row = document.createElement("div");
    row.className = "row";
    const label = document.createElement("span");
    label.className = "name";
    label.textContent = hint ? text + " · " + hint : text;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "switch";
    button.setAttribute("aria-label", text);
    button.append(document.createElement("i"));
    row.append(label, button);
    quality.append(row);
    return button;
  }
  const toggle = addSwitch("全岛光追", "Shift+G");
  const pondToggle = addSwitch("水面光追");
  toggle.setAttribute("aria-keyshortcuts","Shift+G");
  const status=document.createElement("small");
  status.setAttribute("role","status");
  status.id="ray-status";
  quality.append(status);
  let stage="";
  function progress(message){
    stage=message;
    status.textContent=enabled?message:"";
  }
  function syncWater(active){
    pondToggle.disabled=!active;
    pondToggle.setAttribute("aria-pressed",String(active&&reflectWater));
    pondToggle.title=active?"切换水面光追倒影":"全岛光追就绪后可用";
  }

  let enabled = false, revision = 0, uploaded = -1, timer = 0, worker, busy = false;
  let reflectWater = true;
  try {
    reflectWater = localStorage.getItem(preference) !== "off";
    const saved = localStorage.getItem(islandPreference);
    enabled = (saved === null ? localStorage.getItem(preference)==="on" : saved==="on") &&
      sessionStorage.getItem(suspendedPreference)!=="1";
  } catch {}
  function show(active) {
    syncWater(active);
    water.material = active && reflectWater ? traced : original;
    if (!active) islandLight?.reset();
    game.pipeline.setIslandLight(active ? islandLight : null);
  }
  async function build() {
    if (!enabled || busy) return;
    busy=true;
    progress("正在准备光追材质…");
    await prepare();
    if(!enabled){busy=false;return;}
    // Keep the ordinary water visible until both GPU programs and BVH
    // are ready. Do not block the first draw on the shader linker.
    warming??=islandLight.warmup(water,traced);
    const version=revision;
    progress("正在收集地形、建筑和植被…");
    const mesh=await collectGeometry(game,()=>enabled&&revision===version);
    if(!enabled||revision!==version){busy=false;schedule();return;}
    if (!mesh) throw new Error("场景中没有可追踪的三角形");
    const {positions,indices,ends,ground}=mesh;
    progress("正在构建光追加速结构…");
    worker ??= new Worker(workerURL, { type: "module" });
    worker.onmessage = async ({data}) => {
      const pending={};
      try{
        if(!enabled||version!==revision)return;
        progress("正在准备显卡资源…");
        await warming;
        for(const [name,info] of Object.entries(data)){
          await new Promise(resolve=>requestAnimationFrame(resolve));
          if(!enabled||version!==revision)return;
          const tex=pending[name]=Object.assign(new THREE.DataTexture(),info);
          tex.needsUpdate=true;
          game.renderer.initTexture(tex);
        }
        // Swap all four together. Never expose a partially uploaded BVH.
        for(const key of Object.keys(pending)){
          gpuTree[key].dispose();
          gpuTree[key]=pending[key];
          delete pending[key];
        }
        islandLight.reset(ground);
        traced.uniforms.pondEnds.value.fromArray(ends);
        uploaded=version;
        show(true);
        progress("");
        toggle.removeAttribute("aria-busy");
      }catch(error){
        warming=null;failed(error);
      }finally{
        for(const texture of Object.values(pending))texture.dispose();
        busy=false;
        if(enabled&&revision!==version)schedule();
      }
    };
    worker.onerror = failed;
    worker.onmessageerror = failed;
    worker.postMessage({ positions, indices }, [positions.buffer, indices.buffer]);
  }
  function failed(error) {
      console.error('光追初始化失败',stage,error?.stack||error?.message||error,error?.filename||'');
      const message=stage.replace(/^正在/,"").replace(/…$/,"");
      if(enabled)status.textContent=(message||"光追加载")+"失败，请重新开启全岛光追。";
      show(false);
      enabled = false;
      toggle.setAttribute("aria-pressed", "false");
      toggle.removeAttribute("aria-busy");
      toggle.title = status.textContent||"光追已关闭";
      worker?.terminate();
      worker = null;
      busy = false;
      pondToggle.disabled = true;
  }
  function schedule() {
    clearTimeout(timer);
    if (enabled) timer = setTimeout(()=>build().catch(failed), 100);
  }
  function invalidate() {
    revision++;
    if(enabled)toggle.setAttribute("aria-busy","true");
    schedule();
  }
  function apply() {
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.title = "切换整岛光照与倒影 (Shift+G)";
    status.textContent="";
    syncWater(enabled&&uploaded===revision);
    if (enabled && uploaded === revision) {
      show(true);
      toggle.removeAttribute("aria-busy");
    } else if (enabled) {
      status.textContent=busy&&stage?stage:"正在启动光追…";
      toggle.setAttribute("aria-busy", "true");
      schedule();
    } else {
      toggle.removeAttribute("aria-busy");
      show(false);
    }
  }
  toggle.onclick = () => {
    enabled = !enabled;
    try {
      sessionStorage.removeItem(suspendedPreference);
      localStorage.setItem(islandPreference, enabled ? "on" : "off");
    } catch {}
    apply();
  };
  pondToggle.onclick = () => {
    reflectWater = !reflectWater;
    try { localStorage.setItem(preference, reflectWater ? "on" : "off"); } catch {}
    apply();
  };
  addEventListener("keydown", event => {
    if (event.code !== "KeyG" || !event.shiftKey || event.altKey || event.ctrlKey ||
        event.metaKey || event.repeat || event.target?.closest?.("input,textarea,[contenteditable=true]")) return;
    event.preventDefault();
    toggle.click();
  });
  addEventListener("cottage-stroke", e => {
    if (["bridge", "water", "erase", "tree", "stone", "bush", "road", "fence", "shed", "window", "campfire", "soilblock"].includes(e.detail)) invalidate();
  });
  addEventListener("cottage-reset", invalidate);
  addEventListener("cottage-history-change", invalidate);
  game.renderer.domElement.addEventListener("webglcontextlost",()=>{
    if(!enabled)return;
    enabled=false;
    revision++;
    clearTimeout(timer);
    try { sessionStorage.setItem(suspendedPreference,"1"); } catch {}
    apply();
    toggle.title=status.textContent="图形设备中断，光追已暂停。恢复后可重新开启。";
  });
  game.renderer.domElement.addEventListener("webglcontextrestored",()=>{
    warming=null;uploaded=-1;
    islandLight?.reset();
    game.light.state.drawn=-Infinity;
  });
  apply();
}

if (window.cottage?.state.ready) install();
else addEventListener("cottage-ready", install, { once: true });
