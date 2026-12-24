// The camera cannot see the underside of a deck from the riverbank.
// Use the same arch as the bridge mesh for shade and underside reflections.
const maxSpans=12;
export function bridgeWater(){
  const lines=new Float32Array(maxSpans*4),levels=new Float32Array(maxSpans*4);
  const count={value:0};
  function sync(spans,width){
    count.value=0;
    for(const [{a,b},span] of spans){
      const i=count.value++*4;
      lines.set([a.x,a.z,(b.x-a.x)/span.len,(b.z-a.z)/span.len],i);
      levels.set([span.start,span.end,span.len,span.width||width],i);
      if(count.value===maxSpans)break;
    }
  }
  return {sync,uniforms:{uSpans:count,uAxis:{value:lines},uDeck:{value:levels}}};
}

// Perspective-only detail. Reuse the previous resolved colour and depth so
// reflections do not need another render of the island or the optional BVH.
export const waterCloseup=`
uniform sampler2D uPondFrame;
uniform mat4 uOldClip;
uniform vec3 uOldEye;
uniform vec2 uClipRange;
uniform int uSpans;
uniform vec4 uAxis[${maxSpans}],uDeck[${maxSpans}];

float bridgeLight(vec3 ray,inout vec3 reflection){
  float shade=1.;
  for(int i=0;i<uSpans;i++){
    vec4 deck=uDeck[i];
    vec2 axis=uAxis[i].zw,off=vP.xz-uAxis[i].xy;
    float along=dot(off,axis),side=dot(off,vec2(-axis.y,axis.x));
    float margin=max(abs(side)-deck.w,abs(along-deck.z*.5)-deck.z*.5);
    shade=min(shade,mix(.57,1.,smoothstep(-2.,3.,margin)));
    float ds=dot(ray.xz,vec2(-axis.y,axis.x));
    if(abs(ds)<.035||ray.y<=.01)continue;
    float t=-side/ds;
    float u=(along+t*dot(ray.xz,axis))/deck.z;
    if(t<0.||t>80.||u<0.||u>1.)continue;
    float y=mix(deck.x,deck.y,u)+min(4.2,deck.z*.087)*4.*u*(1.-u)-.67;
    float gap=abs(vP.y+ray.y*t-y)-deck.w*ray.y/abs(ds);
    float occlusion=1.-smoothstep(-.15,.45,gap);
    reflection=mix(reflection,vec3(.24,.18,.16)*(.22+1.3*uAmb),.74*occlusion);
  }
  return shade;
}

vec4 reflectedBank(vec3 origin, vec3 dir) {
  if(uClipRange.x<=0. || dir.y<.012) return vec4(0.);
  vec4 start=uOldClip*vec4(origin,1.), delta=uOldClip*vec4(dir,0.);
  float last=0., hi=0., nearZ=uClipRange.x, farZ=uClipRange.y;
  vec4 hit=vec4(0.);
  // Grow the stride with distance, then refine the first crossing.
  for(int i=0;i<18;i++){
    float t=hi>0.?(hi+last)*.5:(last*1.32+.72);
    if(t>100.)break;
    vec4 probe=start+t*delta;
    if(probe.w<=nearZ)break;
    vec2 uv=probe.xy/probe.w*.5+.5;
    vec2 border=min(uv,1.-uv);
    float edge=min(border.x,border.y);
    if(edge<=0.)break;
    // Never interpolate the depth of the bridge with that of the river
    // behind it. A false crossing here stretches the deck down to the water.
    ivec2 px=ivec2(uv*vec2(textureSize(uPondFrame,0)));
    vec4 sampleAt=texelFetch(uPondFrame,px,0);
    float z=nearZ*farZ/(nearZ+(farZ-nearZ)*sampleAt.a);
    float diff=probe.w-z;
    float y=uOldEye.y+(origin.y+t*dir.y-uOldEye.y)*z/probe.w;
    if(diff>0. && y>origin.y+.08){
      hi=t;
      float valid=(1.-smoothstep(.12+z*.006,.34+z*.018,diff))*smoothstep(.0,.055,edge);
      hit=vec4(uv,0.,valid*smoothstep(.08,.65,y-origin.y));
      if(hi-last<.09)break;
    }else last=t;
  }
  if(hit.a<=0.)return vec4(0.);
  vec2 blur=vec2(.95,.55)/vec2(textureSize(uPondFrame,0));
  vec3 colour=texture2D(uPondFrame,hit.xy).rgb*.5+
    (texture2D(uPondFrame,hit.xy+blur).rgb+texture2D(uPondFrame,hit.xy-blur).rgb)*.25;
  return vec4(colour,hit.a);
}

vec3 pondAtEye(vec3 base,vec2 tilt,float depth,float lamp,float mirror){
  vec3 eye=cameraPosition-vP;
  float distanceToEye=max(length(eye),.001);
  vec3 V=eye/distanceToEye;
  vec2 p=vP.xz;
  float time=uTime;
  float light=clamp((uAmb-.11)*2.5,0.,1.);
  float shallow=1.-smoothstep(.05,4.8,depth);
  float fine=1.-smoothstep(.045,.34,length(fwidth(p)));
  // Two crossing trains of wind ripples and a longer, slower swell.
  vec2 drift=vec2(.29,-.17)*time;
  vec2 a=slopeAt(p*vec2(.38,.72)+drift);
  vec2 b=slopeAt(p*vec2(1.2,1.85)-drift.yx*1.6+a*.16);
  vec2 c=slopeAt(p*vec2(2.8,4.1)+drift*1.9);
  vec2 ripples=(a*.021+b*.014*fine+c*.007*fine*fine)*(.86+.38*vLook.w);
  vec2 slope=tilt*(.66/(1.+length(tilt)*5.))+ripples;
  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
  float ndv=clamp(dot(N,V),0.,1.);
  float fresnel=.045+.91*pow(1.-ndv,3.5);
  vec3 R=reflect(-V,N);
  vec3 sky=mix(vec3(.028,.046,.115),mix(vec3(.72,.86,.91),vec3(.28,.58,.82),
    smoothstep(.05,.75,R.y)),light);
  sky*=1.-.35*mirror;
  vec4 bank=reflectedBank(vP,R);
  vec3 reflection=mix(sky,bank.rgb*vec3(.91,.97,1.),bank.a);
  float shade=bridgeLight(R,reflection);
  // Absorption along the slanted sight line. Animate caustics on the
  // shallow bed independently of the specular pattern on the surface.
  float path=depth/max(.28,ndv);
  vec3 tint=mix(vec3(.26,.72,.64),vec3(.038,.335,.39),1.-exp(-path*.28));
  vec3 body=mix(base,tint*(.18+.82*light)*(.72+.28*lamp),.63);
  vec2 bed=p-V.xz*min(depth,3.)*.35+slope*3.;
  vec2 fold=slopeAt(bed*.64+drift*.69)+slopeAt(bed*.93-drift.yx*.53);
  float caustic=pow(max(0.,1.-abs(fold.x+.47*fold.y)),6.);
  body+=vec3(.12,.17,.115)*caustic*shallow*fine*lamp*uSun;
  float blend=clamp(fresnel+.13+bank.a*.16,0.,.90);
  vec3 water=mix(body,reflection,blend);
  float spec=max(0.,dot(R,uSunDir));
  float sheen=pow(spec,38.)*.24+pow(spec,520.)*.86;
  float crest=clamp(dot(slope,normalize(uSunDir.xz+vec2(.0001))),-.046,.052);
  float glint=smoothstep(.031,.059,crest);
  water+=vec3(.54,.89,1.)*crest*1.8*(.2+.8*light);
  water+=vec3(1.,.95,.79)*uSun*lamp*(sheen+.32*glint*fine);
  water*=shade;
  float rim=1.-smoothstep(.025,.22+.06*a.y,depth);
  return mix(water,vec3(.65,.91,.82)*(.19+.81*light),rim*.46);
}
`;
