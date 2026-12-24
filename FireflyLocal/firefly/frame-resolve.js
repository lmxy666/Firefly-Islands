import {cloudPass,skyProjection} from './cloud-volume.js';
import {createScreenLight} from './screen-light.js';
// Paired subpixel offsets have zero mean over a cycle.
const phases=[[1,-3],[-1,3],[5,1],[-5,-1],[-3,-5],[3,5],[7,-7],[-7,7]];
export function createFrameResolve(T, renderer,light) {
  const useFloat = renderer.extensions.has("EXT_color_buffer_float");
  const atmosphere=cloudPass(T,renderer,light);
  const lighting=createScreenLight(T,renderer,light,useFloat);
  const buffers = Array.from({length:2}, () => new T.WebGLRenderTarget(1,1,{
    depthBuffer:false, type:useFloat ? T.HalfFloatType : T.UnsignedByteType,
    minFilter:T.LinearFilter, magFilter:T.LinearFilter
  }));
  const uniforms = {
    ...atmosphere.shared,cloudMap:{value:null},
    image:{value:null}, depthMap:{value:null}, history:{value:null},
    texel:{value:new T.Vector2()}, currentToOld:{value:new T.Matrix4()},
    weight:{value:0}, depthEpsilon:{value:useFloat ? 0.00048 : 0.0023},
    invertDepth:{value:false}, compensate:{value:true}, lightMap:{value:null}, lit:{value:false},
    sourcePixel:{value:new T.Vector2()}, jitter:{value:new T.Vector2()}
  };
  const material = new T.ShaderMaterial({
    uniforms, depthTest:false, depthWrite:false,
    vertexShader:`varying vec2 uvScreen;
      void main(){uvScreen=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 uvScreen;
      ${skyProjection}
      uniform sampler2D image, depthMap, history, lightMap,cloudMap;
      uniform mat4 currentToOld;
      uniform vec2 texel,sourcePixel,jitter;
      uniform float weight, depthEpsilon;
      uniform bool invertDepth,compensate,lit;
      vec3 indirect(vec2 uv,float z){
        if(!lit||z>=.99999)return vec3(0.);
        vec4 sampleLight=texture2D(lightMap,uv);
        float dz=abs(sampleLight.a-(invertDepth?1.-z:z));
        return (sampleLight.rgb-.5)*.5*(1.-smoothstep(depthEpsilon,6.*depthEpsilon,dz));
      }
      // At a silhouette each tap can be on a different surface. Compare depths
      // before interpolation so that a background tap cannot erase valid history.
      vec4 gatherHistory(vec3 old){
        vec2 grid=old.xy/texel-0.5, base=floor(grid), f=fract(grid);
        vec4 sum=vec4(0.);
        for(int y=0;y<2;y++) for(int x=0;x<2;x++){
          vec2 corner=vec2(float(x),float(y));
          ivec2 cell=clamp(ivec2(base+corner),ivec2(0),textureSize(history,0)-1);
          vec4 tap=texelFetch(history,cell,0);
          if(invertDepth)tap.a=1.-tap.a;
          vec2 area=mix(1.-f,f,corner);
          float match=1.-smoothstep(depthEpsilon,depthEpsilon*3.,abs(tap.a-old.z));
          sum+=vec4(tap.rgb,1.)*(area.x*area.y*match*(1.-step(.99999,tap.a)));
        }
        return sum;
      }
      void main(){
        vec2 uv=uvScreen+jitter;
        // Keep some of the unfiltered subpixel sample when upscaling. The
        // running history integrates the alternating sample locations.
        vec2 centre=(floor(uv/sourcePixel)+.5)*sourcePixel;
        vec2 sampleUV=mix(uv,centre,.40*weight*step(.00001,length(jitter/sourcePixel)));
        vec3 now=texture2D(image,sampleUV).rgb;
        float depth=texture2D(depthMap,uv).r;
        vec3 correction=indirect(uv,depth);
        // Reconstruct the low-resolution march without blurring the scene itself.
        vec2 tap=.40/vec2(textureSize(cloudMap,0));
        vec4 clouds=.25*(texture2D(cloudMap,uv+tap)+texture2D(cloudMap,uv-tap)
                      +texture2D(cloudMap,uv+vec2(tap.x,-tap.y))+texture2D(cloudMap,uv+vec2(-tap.x,tap.y)));
        vec3 p=skyPoint(uv,depth);
        float ground=1.-smoothstep(skyZone.z-32.,skyZone.z,p.y);
        float shade=0.;
        if(depth<.99999&&ground>0.){
          float field=textureLod(cloudShadow,sunlightAt(p),.67).r;
          shade=field*sunlight()*ground*(.18+.11*weather.y)*smoothstep(3.,20.,length(p-skyPoint(uv,0.)));
        }
        correction+=clouds.rgb-now*clouds.a-now*vec3(1.,.94,.73)*shade*(1.-clouds.a);
        now+=correction;
        vec3 result=now;
        if(weight>0.0 && depth<0.99999){
          vec4 projected=currentToOld*vec4(uv*2.0-1.0,depth*2.0-1.0,1.0);
          vec3 old=projected.xyz/projected.w*0.5+0.5;
          vec2 velocity=old.xy-uvScreen;
          if(!compensate)old=vec3(uvScreen,depth);
          if(projected.w>0. && all(greaterThan(old,vec3(0.0))) && all(lessThan(old,vec3(1.0)))){
            vec3 a=texture2D(image,uv+vec2(sourcePixel.x,0.)).rgb+correction;
            vec3 b=texture2D(image,uv-vec2(sourcePixel.x,0.)).rgb+correction;
            vec3 c=texture2D(image,uv+vec2(0.,sourcePixel.y)).rgb+correction;
            vec3 d=texture2D(image,uv-vec2(0.,sourcePixel.y)).rgb+correction;
            // Correct small residual motion of grass, villagers and ripples
            // with a local optical-flow estimate after camera reprojection.
            if(compensate){
              vec3 residual=texture2D(history,old.xy).rgb-now;
              vec3 gx=(a-b)*.5, gy=(c-d)*.5;
              vec2 flow=-vec2(dot(gx,residual),dot(gy,residual))/(dot(gx,gx)+dot(gy,gy)+.012);
              old.xy+=sourcePixel*clamp(flow,vec2(-1.25),vec2(1.25))*smoothstep(.06,.27,length(residual));
            }
            vec4 prior=gatherHistory(old);
            vec3 low=min(now,min(min(a,b),min(c,d)))-0.008;
            vec3 high=max(now,max(max(a,b),max(c,d)))+0.008;
            float motion=length(velocity/texel);
            float valid=smoothstep(0.01,0.65,prior.a);
            float moving=smoothstep(.12,1.2,motion);
            // With a parked camera the remaining changes are real animation
            // (foliage, water, villagers), not subpixel camera jitter.
            float change=abs(dot(prior.rgb/max(prior.a,.00001)-now,vec3(.24,.66,.10)));
            float stable=mix(.52,1.,moving)*(1.-.36*smoothstep(.08,.32,change));
            float blend=weight*valid*stable*(1.-smoothstep(10.,40.,motion));
            if(!compensate)blend*=1.-smoothstep(.12,1.5,motion);
            if(length(jitter)>0.)blend=max(blend,.77*weight*valid*(1.-smoothstep(.08,.32,change))*(1.-smoothstep(1.,10.,motion)));
            vec3 mean=(a+b+c+d)*.25;
            float thinEdge=smoothstep(.025,.18,abs(dot(now-mean,vec3(.299,.587,.114))));
            result=mix(now,mean,.28*thinEdge*smoothstep(.1,1.,motion)*(1.-.75*valid));
            vec3 priorColour=prior.rgb/max(prior.a,.00001);
            result=mix(result,clamp(priorColour,max(low,now-0.22),min(high,now+0.22)),blend);
          }
        }
        // Preserve distant perspective depth in half float for the pond.
        gl_FragColor=vec4(result,invertDepth?1.-depth:depth);
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;
  const screen=new T.Camera(), previous=new T.Matrix4(), inverse=new T.Matrix4();
  renderer.compile?.(quad,screen);
  let index=0, valid=false, last=0;
  const pond={uPondFrame:{value:null},uOldClip:{value:previous},uOldEye:{value:new T.Vector3()},
    uClipRange:{value:new T.Vector2()},uRayFrameReady:{value:false}};
  const original=new T.Matrix4();
  let phase=0,shifted=false;
  function reset(){valid=false;pond.uClipRange.value.set(0,0);pond.uRayFrameReady.value=false;}
  function begin(view,target,fx,traced){
    const jitter=uniforms.jitter.value.set(0,0);
    // The BVH pass caches stationary camera samples. Don't shake its camera.
    shifted=fx.temporal&&!traced&&target.width<renderer.domElement.width;
    if(!shifted)return;
    const [x,y]=phases[phase++%phases.length];
    jitter.set(x/(16*target.width),y/(16*target.height));
    original.copy(view.projectionMatrix);
    const m=view.projectionMatrix.elements;
    for(let col=0;col<16;col+=4){
      m[col]+=2*jitter.x*m[col+3];m[col+1]+=2*jitter.y*m[col+3];
    }
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
  }
  function restore(view){
    if(!shifted)return;
    shifted=false;
    view.projectionMatrix.copy(original);
    view.projectionMatrixInverse.copy(original).invert();
  }
  return {reset,pond,begin,restore,render(source,depth,view,fx,traced){
    const display=renderer.domElement;
    const scale=fx.temporal?Math.min(1,Math.sqrt(8400000/(display.width*display.height))):0;
    const width=Math.max(source.width,Math.round(display.width*scale));
    const height=Math.max(source.height,Math.round(display.height*scale));
    if(buffers[0].width!==width || buffers[0].height!==height){
      for(const buffer of buffers) buffer.setSize(width,height);
      reset();
    }
    const time=performance.now();
    const invertDepth=!!view.isPerspectiveCamera&&useFloat;
    if(invertDepth!==uniforms.invertDepth.value)reset();
    uniforms.invertDepth.value=invertDepth;
    uniforms.image.value=source.texture;
    uniforms.depthMap.value=depth;
    uniforms.history.value=buffers[1-index].texture;
    uniforms.cloudMap.value=atmosphere.render(source,depth,view,fx);
    uniforms.lightMap.value=lighting(source,depth,view,fx,traced);
    uniforms.lit.value=!!uniforms.lightMap.value;
    uniforms.texel.value.set(1/width,1/height);
    uniforms.sourcePixel.value.set(1/source.width,1/source.height);
    uniforms.compensate.value=fx.motion;
    inverse.multiplyMatrices(view.matrixWorld,view.projectionMatrixInverse);
    uniforms.currentToOld.value.multiplyMatrices(previous,inverse);
    uniforms.weight.value=fx.temporal&&valid && time-last<400 ? Math.min(.85,Math.exp(-Math.min(60,Math.max(1,time-last))/155)) : 0;
    const target=buffers[index];
    renderer.setRenderTarget(target);
    renderer.render(quad,screen);
    previous.multiplyMatrices(shifted?original:view.projectionMatrix,view.matrixWorldInverse);
    // Orthographic BVH reflections can look up the actual painted colour at
    // the previous projection of a hit. No second scene draw or readback.
    pond.uRayFrameReady.value=!!traced && !!view.isOrthographicCamera;
    if(invertDepth||pond.uRayFrameReady.value){
      pond.uPondFrame.value=target.texture;
    }
    if(invertDepth){
      pond.uOldEye.value.setFromMatrixPosition(view.matrixWorld);
      pond.uClipRange.value.set(view.near,view.far);
    }
    index=1-index;valid=true;last=time;
    return target;
  }};
}
