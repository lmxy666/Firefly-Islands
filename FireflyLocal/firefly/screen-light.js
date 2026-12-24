// Indirect colour, local occlusion and sun shafts share a depth reconstruction.
// RGB stores a signed colour correction. Alpha stores surface depth for rejection.
const shader=`
varying vec2 uvScreen;
uniform sampler2D image,sceneZ,uShadowMap;
uniform mat4 fromClip,toClip,uShadowMat;
uniform vec3 uSunDir;
uniform vec2 pixel;
uniform float uSun,uDusk;
uniform bool bounce,contact,shafts,traced,reverseZ;
vec3 pointAt(vec2 uv,float z){
  vec4 q=fromClip*vec4(uv*2.-1.,z*2.-1.,1.);
  return q.xyz/q.w;
}
vec3 neighbour(vec2 stepUV,vec3 p,float z){
  float a=texture2D(sceneZ,uvScreen+stepUV).r,b=texture2D(sceneZ,uvScreen-stepUV).r;
  return abs(a-z)<abs(b-z)?pointAt(uvScreen+stepUV,a)-p:p-pointAt(uvScreen-stepUV,b);
}
bool onScreen(vec2 q){return min(q.x,q.y)>0. && max(q.x,q.y)<1.;}
void main(){
  float z=texture2D(sceneZ,uvScreen).r;
  float stored=reverseZ?1.-z:z;
  if(z>=.99999){gl_FragColor=vec4(vec3(.5),stored);return;}
  vec3 p=pointAt(uvScreen,z),raw=texture2D(image,uvScreen).rgb;
  vec3 delta=vec3(0.);
  float day=clamp(1.-uDusk,0.,1.);
  if(bounce||contact){
    vec3 dx=neighbour(vec2(pixel.x,0.),p,z),dy=neighbour(vec2(0.,pixel.y),p,z);
    vec3 normal=cross(dx,dy);normal/=max(length(normal),.000001);
    float radius=clamp(5.6/max(.001,length(dx)),4.,29.);
    vec2 direction=vec2(.8,.6);
    vec3 gathered=vec3(0.);
    float blocked=0.;
    for(int i=0;i<12;i++){
      direction=mat2(-.7374,.6755,-.6755,-.7374)*direction;
      float t=(float(i)+.6)/12.;
      vec2 uv=uvScreen+direction*pixel*(1.+radius*t*t);
      if(!onScreen(uv))continue;
      float other=texture2D(sceneZ,uv).r;
      if(other>=.99999)continue;
      vec3 ray=pointAt(uv,other)-p;
      float distanceToSample=max(.001,length(ray));
      float cosine=max(0.,dot(normal,ray)/distanceToSample-.085);
      float local=cosine*(1.-smoothstep(.25,5.8,distanceToSample));
      blocked+=local;
      if(bounce){
        vec3 albedo=texture2D(image,uv).rgb;
        gathered+=albedo*albedo*cosine*(1.-smoothstep(1.,9.,distanceToSample));
      }
    }
    if(bounce)delta+=gathered*(1.-raw)*.057*(traced?.42:1.);
    if(contact){
      float shade=min(.21,blocked*.068);
      // Short march towards the sun catches gaps below the shadow-map texel.
      if(dot(normal,uSunDir)>.02&&uSun>.08){
        for(int i=1;i<=5;i++){
          vec3 q=p+normal*.08+uSunDir*(float(i)*.37);
          vec4 clip=toClip*vec4(q,1.);
          vec2 uv=clip.xy/clip.w*.5+.5;
          if(clip.w<=0.||!onScreen(uv))break;
          float surface=texture2D(sceneZ,uv).r;
          if(clip.z/clip.w*.5+.5>surface && length(pointAt(uv,surface)-q)<.82){
            shade+=.096*day*(1.-float(i)*.105);break;
          }
        }
      }
      delta-=raw*shade*vec3(1.,.9,.78)*(traced?.52:1.);
    }
  }
  if(shafts && day>.02){
    vec3 nearPoint=pointAt(uvScreen,0.);
    float range=length(nearPoint-p);
    vec3 back=(nearPoint-p)/max(.0001,range);
    float reach=min(range,48.);
    vec3 start=(uShadowMat*vec4(p,1.)).xyz*.5+.5;
    vec3 stepQ=(uShadowMat*vec4(back*reach/16.,0.)).xyz*.5;
    float lit=0.;
    for(int i=0;i<16;i++){
      vec3 q=start+stepQ*(float(i)+.5);
      float visibility=onScreen(q.xy)?step(q.z-.00045,texture2D(uShadowMap,q.xy).r):1.;
      lit+=visibility;
    }
    float beam=lit/16.;
    float forwardLight=pow(max(0.,dot(-back,uSunDir)),4.);
    float amount=day*uSun*(.35+forwardLight)*smoothstep(0.,34.,reach);
    delta+=vec3(1.,.83,.5)*(1.-raw)*amount*(.09*beam+.14*beam*(1.-beam));
  }
  gl_FragColor=vec4(clamp(delta*2.+.5,0.,1.),stored);
}`;
export function createScreenLight(T,renderer,light,float){
  const output=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:float?T.HalfFloatType:T.UnsignedByteType});
  const {uSunDir,uSun,uDusk,uShadowMat,uShadowMap}=light.uniforms;
  const uniforms={uSunDir,uSun,uDusk,uShadowMat,uShadowMap,
    image:{value:null},sceneZ:{value:null},pixel:{value:new T.Vector2()},
    fromClip:{value:new T.Matrix4()},toClip:{value:new T.Matrix4()},
    bounce:{value:false},contact:{value:false},shafts:{value:false},reverseZ:{value:false},traced:{value:false}};
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
    depthWrite:false,depthTest:false,fragmentShader:shader,
    vertexShader:'varying vec2 uvScreen; void main(){uvScreen=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'}));
  quad.frustumCulled=false;
  const screen=new T.Camera();
  renderer.compile?.(quad,screen);
  return (source,depth,view,fx,traced)=>{
    if(!fx.bounce&&!fx.shafts&&!fx.contact)return null;
    const scale=Math.min(.5,(fx.tier===3?1100:760)/Math.max(source.width,source.height));
    output.setSize(Math.max(1,Math.round(source.width*scale)),Math.max(1,Math.round(source.height*scale)));
    uniforms.image.value=source.texture;uniforms.sceneZ.value=depth;
    uniforms.fromClip.value.multiplyMatrices(view.matrixWorld,view.projectionMatrixInverse);
    uniforms.toClip.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
    uniforms.pixel.value.set(1/output.width,1/output.height);
    uniforms.reverseZ.value=!!view.isPerspectiveCamera&&float;
    uniforms.traced.value=traced;
    for(const k of ['bounce','contact','shafts'])uniforms[k].value=fx[k];
    renderer.setRenderTarget(output);
    renderer.render(quad,screen);
    return output.texture;
  };
}
