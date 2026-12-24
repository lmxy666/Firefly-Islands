import { Y as THREE } from "./assets/chunk-42KUTVXZ.js";
import { BVHShaderGLSL } from "./vendor/three-mesh-bvh-0.9.5.js";

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const indirectShader = `
precision highp usampler2D;
precision highp isampler2D;
${BVHShaderGLSL.bvh_struct_definitions}
${BVHShaderGLSL.common_functions}
${BVHShaderGLSL.bvh_ray_functions}
varying vec2 vUv;
uniform BVH island;
uniform sampler2D sceneDepth, sceneColour;
uniform mat4 clipToWorld, worldToClip;
uniform float samplePhase;
uniform mat4 previousClip;
uniform sampler2D previousLighting;
uniform float historyWeight, depthTolerance;
uniform bool moving;
uniform vec3 groupEnds, sunDirection;
uniform vec4 groundGrid;
uniform float groundPitch;
uniform float sunPower, ambient;
uniform vec2 pixel;
uniform vec4 pool, fires[8];
uniform vec2 poolAxis;
uniform float poolMix, firePower;
uniform int fireCount;

vec3 worldPosition(vec2 uv, float depth) {
  vec4 p = clipToWorld * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  return p.xyz / p.w;
}

// Sample the neighbour with the smaller depth change at silhouettes.
vec3 neighbour(vec2 stepUV, float depth, vec3 centre) {
  vec2 a = vUv + stepUV, b = vUv - stepUV;
  float da = texture2D(sceneDepth, a).r, db = texture2D(sceneDepth, b).r;
  return abs(da-depth) <= abs(db-depth) ? worldPosition(a, da)-centre : centre-worldPosition(b, db);
}

// Adjacent depth samples can belong to different wind-blown blades. The
// grass material already shades each blade; trace its broad illumination
// on the underlying slope instead of treating those gaps as little walls.
float meadowSurface(vec3 p, inout vec3 n, out vec3 origin) {
  origin = p+n*.27;
  vec2 uv = (p.xz-groundGrid.xy)/groundPitch;
  if (any(lessThan(uv,vec2(0.))) || any(greaterThanEqual(uv,groundGrid.zw-1.))) return 0.;
  uint stride = uint(groundGrid.z);
  uint i = uint(uv.y)*stride + uint(uv.x);
  float a = texelFetch1D(island.position,i).y;
  float b = texelFetch1D(island.position,i+1u).y;
  float c = texelFetch1D(island.position,i+stride).y;
  float d = texelFetch1D(island.position,i+stride+1u).y;
  vec2 f = fract(uv);
  float h = mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
  float low = 1.-smoothstep(4.,8.,abs(p.y-h));
  if (low<=0.) return 0.;
  vec4 paint = texture2D(sceneColour,vUv);
  float green = smoothstep(.004,.055,paint.g-paint.b)*smoothstep(-.1,-.01,paint.g-paint.r);
  float cover = 1.-smoothstep(.94,.998,paint.a);
  float grass = low*max(green,cover);
  vec3 slope = normalize(vec3(mix(a-b,c-d,f.y),groundPitch,mix(a-c,b-d,f.x)));
  n = mix(n,slope,grass);
  n /= max(length(n),.00001);
  origin = p+n*.27;
  origin.y = mix(origin.y,max(origin.y,h+.32),grass);
  return grass;
}

bool trace(vec3 start, vec3 direction, out float distanceToHit, out float id, out vec3 normal) {
  uvec4 face = uvec4(0u);
  float side = 1.0;
  vec3 bary = vec3(0.0);
  distanceToHit = 0.0; normal = vec3(0.0);
  bool hit = bvhIntersectFirstHit(island, start, direction, face, normal, bary, side, distanceToHit);
  id = float(face.x);
  return hit;
}

float sunVisibility(vec3 origin, vec3 direction) {
  float travel, id; vec3 normal;
  if (!trace(origin, direction, travel, id, normal) || travel > 140.0) return 1.0;
  // Foliage in the BVH is a solid proxy for cutout leaves. A ray born
  // inside a spray normally hits another card from that same spray.
  return id >= groupEnds.z ? mix(.78,.31,smoothstep(.4,9.,travel)) : 0.;
}

// Reuse the rasterized material at a visible bounce hit. Reject a foreground
// occluder in world units, so offscreen / hidden hits keep their BVH pigment.
vec3 hitRadiance(vec3 point, vec3 fallback) {
  vec4 clip = worldToClip * vec4(point,1.);
  if (clip.w <= 0.) return fallback;
  vec3 q = .5 + .5 * clip.xyz/clip.w;
  if (any(lessThanEqual(q,vec3(0.))) || any(greaterThanEqual(q,vec3(1.)))) return fallback;
  float z = texture2D(sceneDepth,q.xy).r;
  float visible = 1.-smoothstep(.45,2.3,length(worldPosition(q.xy,z)-point));
  return mix(fallback, texture2D(sceneColour,q.xy).rgb, visible*.88);
}

float directPool(vec3 point) {
  vec2 ground = point.xz - sunDirection.xz * max(point.y,0.0) / sunDirection.y;
  vec2 toLight = ground-pool.xy;
  vec2 ellipse = vec2(dot(toLight,poolAxis),dot(toLight,vec2(-poolAxis.y,poolAxis.x))) / pool.zw;
  return mix(1.0,1.0-0.80*smoothstep(0.15,1.10,length(ellipse)),poolMix);
}

void main() {
  float depth = texture2D(sceneDepth, vUv).r;
  if (depth >= 0.99999) { gl_FragColor = vec4(vec3(0.5),1.0); return; }
  vec3 p = worldPosition(vUv, depth);
  vec3 dx = neighbour(vec2(pixel.x,0.), depth, p);
  vec3 dy = neighbour(vec2(0.,pixel.y), depth, p);
  vec3 crossN = cross(dx,dy);
  vec3 n = crossN / max(length(crossN),0.00001);
  vec3 origin;
  float grass = meadowSurface(p,n,origin);
  // Opposite samples on a finite solar disc. Rotate the pair as the
  // stationary view accumulates, with no screen-space random pattern.
  vec3 across = normalize(cross(sunDirection, vec3(0.,1.,0.)));
  float spin = samplePhase * 1.04719755;
  vec3 sunSide = (across*cos(spin)+cross(across,sunDirection)*sin(spin))*.063;
  vec3 sunOrigin = origin + sunDirection*.18;
  float sun = sunVisibility(sunOrigin,normalize(sunDirection+(moving ? vec3(0.) : sunSide)));
  if (!moving) sun = 0.5 * (sun + sunVisibility(sunOrigin,normalize(sunDirection-sunSide)));
  vec3 skyAxis = normalize(vec3(0.0,.23,0.0) + n);
  vec3 tangent = normalize(cross(skyAxis,abs(skyAxis.x)<.94?vec3(1.,0.,0.):vec3(0.,0.,1.)));
  vec3 bitangent = cross(skyAxis,tangent);
  float phase = 0.7 * sin(p.x * 0.063) + 0.65 * cos(p.z * 0.055) + samplePhase*.698132;
  float occlusion = 0.0;
  vec3 bounce = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    if (moving && i > 0) break;
    float angle = phase + float(i) * 2.094395;
    float rise = moving ? .85 : .56+.34*mod(samplePhase+float(i),3.);
    vec3 dir = normalize(skyAxis * rise + tangent * cos(angle) + bitangent * sin(angle));
    float travel, id; vec3 hitNormal;
    if (trace(origin,dir,travel,id,hitNormal) && travel < 32.0) {
      float proximity = (1.0 - smoothstep(0.0,25.0,travel)) * (moving ? 1.0 : 1.0/3.0);
      float opacity = id >= groupEnds.z ? mix(.21,.62,smoothstep(.4,8.,travel)) : 1.;
      vec3 albedo = id < groupEnds.x ? vec3(0.46,0.55,0.21) :
                    id < groupEnds.y ? vec3(0.40,0.41,0.57) :
                    id < groupEnds.z ? vec3(0.56,0.34,0.20) : vec3(0.26,0.48,0.16);
      occlusion += proximity*opacity;
      vec3 hitPoint = origin + dir * travel;
      vec3 reflected = albedo*(ambient+sunPower*directPool(hitPoint)*max(dot(hitNormal,sunDirection),0.0));
      bounce += hitRadiance(hitPoint,reflected) * proximity * opacity;
    }
  }
  float facing = smoothstep(-.14,.72,dot(n,sunDirection));
  float direct = smoothstep(.055,.64,sunPower) * directPool(p);
  float exposure = smoothstep(.11,.89,sun * (.19+.81*facing));
  // Separate warm exposed surfaces, cooler sky fill in shadow and the
  // local hue of a single diffuse bounce. Preserve ambient light at night.
  // Blades already have warm transmission and glints in their base pass.
  vec3 sunlight = mix(vec3(.385,.265,.098),vec3(.155,.137,.059),grass);
  vec3 gain = vec3(1.) + direct * mix(vec3(-.40,-.295,-.095),sunlight,exposure);
  gain -= occlusion * vec3(.43,.39,.31);
  gain += bounce * (.53-.25*exposure);
  for (int i = 0; i < 8; i++) {
    if (i >= fireCount) break;
    vec3 delta = fires[i].xyz - origin;
    float reach = length(delta);
    if (reach >= fires[i].w || reach < 0.25) continue;
    vec3 dir = delta/reach;
    float travel, id; vec3 hitNormal;
    bool blocked = trace(origin,dir,travel,id,hitNormal) && travel < reach-0.35;
    float falloff = 1.0 - pow(reach / fires[i].w,2.0);
    float energy = falloff*falloff*firePower*clamp(0.5+0.5*dot(n,dir),0.0,1.0);
    gain += (blocked ? vec3(-0.27,-0.15,-0.05) : vec3(0.58,0.29,0.09)) * energy;
  }
  vec3 result = clamp(gain,vec3(.55,.60,.70),vec3(1.65)) * 0.5;
  if (historyWeight > 0.0) {
    vec4 oldClip = previousClip * vec4(p,1.0);
    vec3 old = oldClip.xyz / oldClip.w * 0.5 + 0.5;
    if (all(greaterThan(old,vec3(0.0))) && all(lessThan(old,vec3(1.0)))) {
      vec2 grid = old.xy / pixel - 0.5, base = floor(grid), f = fract(grid);
      vec4 sum = vec4(0.0);
      for (int y=0; y<2; y++) for (int x=0; x<2; x++) {
        vec2 corner = vec2(float(x),float(y));
        vec4 tap = texture2D(previousLighting,(base+corner+0.5)*pixel);
        vec2 area = mix(1.0-f,f,corner);
        float match = 1.0-smoothstep(depthTolerance,depthTolerance*2.5,abs(tap.a-old.z));
        sum += vec4(tap.rgb,1.) * (area.x*area.y*match*(1.-step(.99999,tap.a)));
      }
      vec3 prior = sum.rgb/max(sum.a,0.00001);
      result = mix(result,clamp(prior,result-0.085,result+0.085),historyWeight*smoothstep(0.01,0.65,sum.a));
    }
  }
  gl_FragColor = vec4(result, depth);
}`;

// Smooth visibility at the ray resolution only. The original depth remains
// available to reject neighbouring roofs, grass and sky during upsampling.
const filterShader = `
varying vec2 vUv;
uniform sampler2D samplesMap;
uniform vec2 pixel;
void main(){
  vec4 centre=texture2D(samplesMap,vUv);
  if(centre.a>=.99999){gl_FragColor=centre;return;}
  vec3 total=centre.rgb*3.;
  float weight=3.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    if(x==0&&y==0)continue;
    vec2 offset=vec2(float(x),float(y));
    vec4 tap=texture2D(samplesMap,vUv+offset*pixel);
    float delta=abs(tap.a-centre.a);
    float w=(1.-smoothstep(.00065,.0035,delta))*(1.-step(.99999,tap.a))/dot(offset,offset);
    total+=tap.rgb*w;
    weight+=w;
  }
  gl_FragColor=vec4(total/weight,centre.a);
}`;

const compositeShader = `
varying vec2 vUv;
uniform sampler2D sceneColour, sceneDepth, lighting;
uniform vec2 grid;
void main() {
  vec4 colour = texture2D(sceneColour,vUv);
  float depth = texture2D(sceneDepth,vUv).r;
  if (depth >= 0.99999) { gl_FragColor = colour; return; }
  vec2 at = vUv * grid - 0.5, cell = floor(at), f = fract(at);
  vec3 gain = vec3(0.0);
  float weight = 0.0;
  for(int i = 0; i < 4; i++) {
    vec2 off = vec2(float(i%2),float(i/2));
    vec4 probe = texture2D(lighting,(cell+off+0.5)/grid);
    vec2 w = mix(1.0-f,f,off);
    float k = w.x*w.y * exp(-abs(probe.a-depth)*360.0) * (1.0-step(0.99999,probe.a));
    gain += 2.0 * probe.rgb * k;
    weight += k;
  }
  vec3 change=(weight>0.001 ? gain/weight : vec3(1.0))-1.;
  // Roll off added light on pale plaster, snow and flowers.
  vec3 lit=colour.rgb*(1.+change-max(change,vec3(0.))*smoothstep(.53,1.,colour.rgb));
  gl_FragColor = vec4(lit,colour.a);
}`;

export function createIslandLighting(game, tree, ends) {
  const renderer = game.renderer;
  const halfFloat = renderer.extensions.has("EXT_color_buffer_float");
  const imageUniform = () => ({value:null});
  const uniforms = game.light.uniforms;
  const shade = new THREE.ShaderMaterial({
    vertexShader, fragmentShader: indirectShader, depthTest:false, depthWrite:false,
    uniforms: {
      island:{value:tree}, groupEnds:{value:ends}, sceneDepth:imageUniform(),sceneColour:imageUniform(),
      groundGrid:{value:new THREE.Vector4(0,0,0,0)}, groundPitch:{value:1},
      worldToClip:{value:new THREE.Matrix4()},samplePhase:{value:0},
      clipToWorld:{value:new THREE.Matrix4()}, pixel:{value:new THREE.Vector2()},
      previousClip:{value:new THREE.Matrix4()}, previousLighting:imageUniform(),
      historyWeight:{value:0}, depthTolerance:{value:halfFloat ? 0.00042 : 0.0022}, moving:{value:false},
      sunDirection:uniforms.uSunDir, sunPower:uniforms.uSun, ambient:uniforms.uAmb,
      pool:uniforms.uPool, poolAxis:uniforms.uPoolAxis, poolMix:uniforms.uPoolMix,
      fires:{value:uniforms.uFire.value.map(fire=>fire.clone())}, fireCount:uniforms.uFires, firePower:uniforms.uFireK
    }
  });
  const combine = new THREE.ShaderMaterial({
    vertexShader, fragmentShader:compositeShader, depthTest:false, depthWrite:false,
    uniforms:{sceneColour:imageUniform(),sceneDepth:imageUniform(),lighting:imageUniform(),
      grid:{value:new THREE.Vector2()}}
  });
  const targetOptions = {depthBuffer:false, minFilter:THREE.NearestFilter, magFilter:THREE.NearestFilter};
  const history = Array.from({length:2}, () => new THREE.WebGLRenderTarget(1,1,{
    ...targetOptions, type:halfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType
  }));
  const filtered=history[0].clone();
  const filter=new THREE.ShaderMaterial({
    vertexShader,fragmentShader:filterShader,depthTest:false,depthWrite:false,
    uniforms:{samplesMap:imageUniform(),pixel:shade.uniforms.pixel}
  });
  let writeIndex=0, valid=false, lastTime=0, lastPower=0, lastMotion=-Infinity, settled=0;
  const lastSun = new THREE.Vector3();
  const clip=new THREE.Matrix4(), lastView=new THREE.Matrix4();
  const output = new THREE.WebGLRenderTarget(1,1,{...targetOptions,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),shade);
  quad.frustumCulled = false;
  const camera = new THREE.Camera();
  return {
    warmup(water,traced) {
      // Compile for the same offscreen colour space as the live passes.
      // Restore the target synchronously, before yielding to the render loop.
      const group=new THREE.Group();
      group.add(new THREE.Mesh(water.geometry,traced));
      for(const material of [shade,filter,combine])group.add(new THREE.Mesh(quad.geometry,material));
      const previous=renderer.getRenderTarget();
      try {
        renderer.setRenderTarget(output);
        return renderer.compileAsync(group,camera);
      } finally {renderer.setRenderTarget(previous);}
    },
    reset(ground) {
      if(ground){
        shade.uniforms.groundGrid.value.fromArray(ground.grid);
        shade.uniforms.groundPitch.value=ground.pitch;
      }
      valid=false; lastMotion=-Infinity; settled=0;
    },
    render(source, view) {
      for(let i=0;i<uniforms.uFires.value;i++){
        const fire=shade.uniforms.fires.value[i].copy(uniforms.uFire.value[i]);
        fire.y+=game.terrain.blocks.elevation.at(fire.x,fire.z);
      }
      const { width, height } = source;
      const now=performance.now();
      clip.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
      // OrbitControls can leave round-off in an otherwise stationary matrix.
      if (!valid || clip.elements.some((v,i)=>Math.abs(v-lastView.elements[i])>1e-6)) {
        if(valid)lastMotion=now;
        lastView.copy(clip);
      }
      const moving=now-lastMotion<200;
      const rayWidth=game.pipeline.state.rayWidth??580;
      // Keep temporal history across the start and end of an orbit.
      // Motion already reduces the ray count from five to two per pixel.
      const scale = Math.min(0.48,rayWidth/Math.max(width,height)) * (game.pipeline.state.rayScale ?? 1);
      const lightWidth=Math.max(1,Math.round(width*scale)), lightHeight=Math.max(1,Math.round(height*scale));
      const lightTarget=history[writeIndex], previous=history[1-writeIndex];
      if (lightTarget.width!==lightWidth || lightTarget.height!==lightHeight || output.width!==width || output.height!==height) {
        for (const target of history) target.setSize(lightWidth,lightHeight);
        filtered.setSize(lightWidth,lightHeight);
        valid=false;
      }
      output.setSize(width,height);
      const power=uniforms.uSun.value, direction=uniforms.uSunDir.value;
      // A stationary camera can reuse its visibility and bounce samples while
      // colour, grass, water, and the depth-aware composite continue animating.
      if(!valid||moving||lastSun.dot(direction)<.995||Math.abs(power-lastPower)>.10)settled=0;
      const reuse=valid&&!moving&&settled>=3&&now-lastTime<450&&
        lastSun.dot(direction)>.9999&&Math.abs(power-lastPower)<.015;
      if(!reuse){
        shade.uniforms.moving.value=moving;
        shade.uniforms.samplePhase.value=moving ? 0 : settled%3;
        const continuous=valid && now-lastTime<500 && lastSun.dot(direction)>0.995 && Math.abs(power-lastPower)<0.10;
        shade.uniforms.historyWeight.value=moving ?
          (continuous ? Math.min(.86,Math.exp(-Math.min(70,now-lastTime)/115)) : 0) :
          Math.min(.88,settled/(settled+1));
        if(!moving)settled++;
        shade.uniforms.previousLighting.value=previous.texture;
        shade.uniforms.clipToWorld.value.multiplyMatrices(view.matrixWorld,view.projectionMatrixInverse);
        shade.uniforms.pixel.value.set(1/lightWidth,1/lightHeight);
        shade.uniforms.sceneDepth.value = source.depthTexture;
        shade.uniforms.sceneColour.value = source.texture;
        shade.uniforms.worldToClip.value.copy(clip);
        quad.material = shade;
        renderer.setRenderTarget(lightTarget);
        renderer.render(quad,camera);
        filter.uniforms.samplesMap.value=lightTarget.texture;
        quad.material=filter;
        renderer.setRenderTarget(filtered);
        renderer.render(quad,camera);
        shade.uniforms.previousClip.value.copy(clip);
        lastSun.copy(direction); lastPower=power; lastTime=now; valid=true; writeIndex=1-writeIndex;
      }
      combine.uniforms.sceneColour.value = source.texture;
      combine.uniforms.sceneDepth.value = source.depthTexture;
      combine.uniforms.lighting.value = filtered.texture;
      combine.uniforms.grid.value.set(lightTarget.width,lightTarget.height);
      quad.material = combine;
      renderer.setRenderTarget(output);
      renderer.render(quad,camera);
      return output;
    }
  };
}
