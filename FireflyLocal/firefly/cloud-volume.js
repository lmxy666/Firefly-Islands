import {yun} from './yun-map.js';
// A periodic 3D noise basis. Only the basis is baked. Density, sunlight and
// the projected shadow are evaluated on the GPU from the current weather.
export function billows(T){
  const n=64,mask=n-1,size=n*n*n,pixels=new Uint8Array(4*size);
  let seed=921371;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function smoothNoise(cells,channel){
    const field=Float32Array.from({length:cells**3},rand);
    const axis=Array.from({length:n},(_,i)=>{
      const s=i*cells/n,a=Math.floor(s),f=s-a;
      return [a,(a+1)%cells,f*f*(3-2*f)];
    });
    for(let z=0,k=channel;z<n;z++){
      const [z0,z1,w]=axis[z];
      for(let y=0;y<n;y++){
        const [y0,y1,v]=axis[y];
        const a=(z0*cells+y0)*cells,b=(z0*cells+y1)*cells;
        const c=(z1*cells+y0)*cells,d=(z1*cells+y1)*cells;
        for(let x=0;x<n;x++,k+=4){
          const [i,j,u]=axis[x];
          const p=field[a+i]*(1-u)+field[a+j]*u,q=field[b+i]*(1-u)+field[b+j]*u;
          const r=field[c+i]*(1-u)+field[c+j]*u,s=field[d+i]*(1-u)+field[d+j]*u;
          pixels[k]=255*((p*(1-v)+q*v)*(1-w)+(r*(1-v)+s*v)*w);
        }
      }
    }
  }
  // Inverted Worley distance, splatted across periodic cell boundaries.
  function cells(freq,channel){
    const r=n/freq;
    for(let k=0;k<freq**3;k++){
      const a=(k%freq+rand())*r,b=(Math.floor(k/freq)%freq+rand())*r,c=(Math.floor(k/(freq*freq))+rand())*r;
      for(let z=Math.ceil(c-r);z<c+r;z++)for(let y=Math.ceil(b-r);y<b+r;y++){
        const yz=(z-c)**2+(y-b)**2;
        const base=((z&mask)*n+(y&mask))*n;
        for(let x=Math.ceil(a-r);x<a+r;x++){
          const at=4*(base+(x&mask))+channel;
          const value=255*(1-Math.sqrt(yz+(x-a)**2)/r);
          if(value>pixels[at])pixels[at]=value;
        }
      }
    }
  }
  smoothNoise(5,0);smoothNoise(11,1);cells(6,2);cells(14,3);
  const tex=new T.Data3DTexture(pixels,n,n,n);
  tex.format=T.RGBAFormat;
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping;
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// Sparse weather volume. Each group has its own altitude, extent and
// satellites. The tile wraps in X/Z only. The shader advects it in world space.
export function cloudBanks(T){
  const n=192,layers=48,period=2496,floor=-156,ceiling=324;
  const pixels=new Uint8Array(n*n*layers);
  let seed=72106;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function lobe(x,z,y,rx,rz,ry,strength){
    const u=(x/period+.5)*n-.5,v=(z/period+.5)*n-.5,w=(y-floor)*layers/(ceiling-floor)-.5;
    const a=1.52*rx*n/period,b=1.52*rz*n/period,c=1.52*ry*layers/(ceiling-floor);
    for(let k=Math.max(0,Math.ceil(w-c));k<layers&&k<w+c;k++){
      const h=((k-w)/c)**2;
      for(let j=Math.ceil(v-b);j<v+b;j++){
        const d=h+((j-v)/b)**2;
        if(d>=1)continue;
        const row=(k*n+(j+n)%n)*n;
        for(let i=Math.ceil(u-a);i<u+a;i++){
          const r=d+((i-u)/a)**2;
          if(r>=1)continue;
          const index=row+(i+n)%n;
          pixels[index]=Math.max(pixels[index],255*strength*(1-Math.sqrt(r)));
        }
      }
    }
  }
  for(let i=0;i<88;i++){
    const x=(rand()-.5)*period,z=(rand()-.5)*period;
    const y=-104+rand()*339;
    const span=32+rand()**1.8*140;
    const radius=span*(.81+.11*Math.sin(1.81*i));
    const width=radius*(.55+.47*rand());
    const height=Math.min(83,radius*(.24+.53*rand()),(y-floor)*.67,(ceiling-y)*.67);
    const angle=rand()*Math.PI, slope=rand()-.5;
    const count=3+Math.floor(span*.054);
    for(let j=0;j<count;j++){
      const along=j?rand()*2-1:0,cross=j?rand()-.5:0;
      const r=j?.25+.43*rand():.81;
      lobe(x+radius*along*Math.cos(angle)-width*cross*Math.sin(angle),
        z+radius*along*Math.sin(angle)+width*cross*Math.cos(angle),
        y+height*(slope*along+.56*(rand()-.5)),
        radius*r,width*r,height*r*(.76+.44*rand()),.82+.18*rand());
    }
  }
  const tex=new T.Data3DTexture(pixels,n,n,layers);
  tex.format=T.RedFormat;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.wrapR=T.ClampToEdgeWrapping;
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return {texture:tex,bounds:new T.Vector3(period,floor,ceiling)};
}

export const skyProjection=`
uniform mat4 skyInverse;
uniform sampler2D cloudShadow;
uniform vec3 solar;
uniform vec4 weather; // advection, overcast, rain, daylight
uniform vec4 skyZone;
uniform bool overhead;
vec3 skyPoint(vec2 uv,float z){
  vec4 a=skyInverse*vec4(uv*2.-1.,2.*z-1.,1.);
  return a.xyz/a.w;
}
vec2 sunSlope(){return solar.xz/max(.23,solar.y);}
vec2 sunlightAt(vec3 p){
  return .5+(p.xz-skyZone.xy+(skyZone.z-p.y)*sunSlope())/1500.;
}
float sunlight(){
  return weather.w*smoothstep(.015,.39,solar.y)*(1.-.86*weather.z);
}
`;

const volume=skyProjection+`
uniform highp sampler3D cloudField;
uniform float convection;
varying vec2 uvSky;
uniform highp sampler3D banks;
uniform vec3 bankBounds;
float density(vec3 p,float base,float sea,bool detail){
  float y=p.y-base;
  vec2 xz=p.xz-skyZone.xy;
  float distanceXZ=length(xz);
  if(distanceXZ>1140.)return 0.;
  float t=convection*(1.-.29*sea);
  float cover=weather.y;
  float field;
  vec2 wind;
  if(sea<.5){
    float h=(y-bankBounds.y)/(bankBounds.z-bankBounds.y);
    if(h<=0.||h>=1.)return 0.;
    // Uniform translation keeps the atlas seamless over long flights. A
    // bounded, evolving shear prevents clouds tearing into long streaks.
    wind=xz+weather.x*vec2(3.7,-.8);
    wind+=vec2(27.*sin(h*5.+.036*t),16.*cos(h*7.-.05*t));
    float rise=11.*sin(wind.x*.012+wind.y*.006+t*.039);
    vec3 uvw=vec3(.5+wind/bankBounds.x,h+rise/(bankBounds.z-bankBounds.y));
    float group=textureLod(banks,uvw,0.).r;
    // Scattered clear skies, with a growing layer of low stratus in rain.
    field=group+cover*.24;
    if(skyZone.w>1100.)field-=.097*(1.-smoothstep(.12,.63,cover));
    if(cover>.37){
      float humidity=textureLod(cloudField,vec3(wind/931.,.43+t*.002+y*.00056),0.).r;
      float stratus=smoothstep(.37,.96,cover)*(.42+.47*humidity)
                    *(1.-smoothstep(14.,108.,abs(y+18.-humidity*51.)));
      field=max(field,stratus);
    }
    if(field<.096)return 0.;
    // Keep fog out of buildings, without clearing a circular hole in the sky.
    vec2 town=xz/(skyZone.w*vec2(.18,.145));
    float shelter=(1.-smoothstep(.65,1.45,max(abs(town.x),abs(town.y))))*
                  (1.-smoothstep(.02,.87,y/skyZone.z));
    field-=shelter*.81;
  }else{
    float h=y/124.;
    if(h<-.25||h>.9)return 0.;
    wind=xz+weather.x*vec2(1.87,.54)+h*vec2(24.,-8.);
    vec4 wet=textureLod(cloudField,vec3(wind/(skyZone.w*1.17)+vec2(.14,.48),.83+.058*h+t*.002),0.);
    float level=(h+.34*(wet.g-.5))/(.6+.69*wet.r);
    float profile=smoothstep(-.24,-.048,level)*(1.-smoothstep(.05,.85,level));
    field=1.12*dot(wet.rg-.5,vec2(.59,.41))+${yun?".546":".287"}+cover*.16-(skyZone.w>1100.?.088*(1.-smoothstep(.1,.7,cover)):0.)-(1.-profile)*.68;
  }
  if(field<.086)return 0.;
  vec3 q=vec3(wind.x,y-t*1.12,wind.y)/vec3(315.,289.,307.);
  vec4 mass=textureLod(cloudField,q,0.);
  float body=field+dot(mass-vec4(.5,.5,.47,.46),vec4(.18,.14,.34,.18));
  if(body<.157)return 0.;
  if(detail){
    vec3 curl=q.zxy*3.76+vec3(t*.006,-t*.003,-t*.009)+.105*mass.rgb;
    vec4 f=textureLod(cloudField,curl,0.);
    body+=dot(f-vec4(.5,.5,.46,.45),vec4(.102,.065,.151,.094));
  }
  float fade=1.-smoothstep(725.,1140.,distanceXZ);
  if(sea>.5)fade*=smoothstep(-31.,-16.,y)*(1.-smoothstep(93.,111.,y));
  else fade*=smoothstep(bankBounds.y,bankBounds.y+24.,y)*(1.-smoothstep(bankBounds.z-26.,bankBounds.z,y));
  return smoothstep(.302,.484,body)*fade;
}
`;

// Integrate optical thickness in the direction of the sun once per column.
// Its mip chain supplies a softer sample for the shafts and ground penumbra.
const shadow=volume+`
void main(){
  vec2 at=skyZone.xy+(uvSky-.5)*1500.;
  float sum=0.;
  for(int j=0;j<24;j++){
    float h=mix(bankBounds.y,bankBounds.z,(float(j)+.5)/24.);
    vec2 xz=at+sunSlope()*h;
    sum+=density(vec3(xz.x,skyZone.z+h,xz.y),skyZone.z,0.,false);
  }
  gl_FragColor=vec4(1.-exp(-sum*.67/max(.52,solar.y)));
}`;

const march=volume+`
uniform sampler2D surface;
uniform bool shafts;
uniform float quality;
vec4 deck(vec3 eye,vec3 dir,float stop,float base,float sea){
  float tall=mix(108.,124.,sea);
  float dy=abs(dir.y)<.0001?.0001:dir.y;
  vec2 limits=mix(bankBounds.yz,vec2(-31.,111.),sea);
  vec2 bounds=(base+limits-eye.y)/dy;
  float start=max(min(bounds.x,bounds.y),0.);
  float end=min(stop,max(bounds.x,bounds.y));
  if(!overhead)end=min(end,1190.);
  if(end<=start)return vec4(0.);
  float count=min(78.,quality*(1.70-.77*sea)+min(34.,(end-start)*.041));
  float stepSize=(end-start)/count;
  // Each 2x2 reconstruction footprint spans the ray interval. Randomize
  // the order per block so a long near-horizontal march forms no stripes.
  vec2 cell=floor(gl_FragCoord.xy);
  vec2 parity=mod(cell,2.);
  float pattern=2.*abs(parity.x-parity.y)+parity.y;
  vec3 h3=fract(floor(cell.xyx*.5)*vec3(.1031,.1030,.0973));
  h3+=dot(h3,h3.yzx+33.33);
  float dither=fract(pattern*.25+(h3.x+h3.y)*h3.z);
  float offset=mix(.5,dither,smoothstep(2.,8.,stepSize));
  vec4 sum=vec4(0.);
  float day=weather.w,light=sunlight();
  float warm=(1.-smoothstep(.08,.56,solar.y))*day;
  float alignment=max(0.,dot(dir,solar));
  float forward=.22*pow(alignment,5.)+.54*pow(alignment,38.);
  vec3 ambient=mix(vec3(.068,.093,.196),vec3(.39,.532,.695),day);
  vec3 lit=mix(vec3(.262,.325,.495),vec3(1.,.987,.938),day);
  ambient=mix(ambient,vec3(.53,.38,.55),warm*.74);
  lit=mix(lit,vec3(1.,.684,.411),warm*.86);
  vec3 sunDir=day>.25?solar:-solar;
  float lastLight=1.;
  for(int i=0;i<78;i++){
    if(float(i)>=count||sum.a>.992)break;
    // Finer sampling near the eye while inside or alongside a cloud.
    float fraction=min(1.,count-float(i));
    float u=(float(i)+offset*fraction)/count;
    float bias=.60*smoothstep(175.,640.,end-start);
    float d=start+(end-start)*u*(1.-bias+bias*u);
    float ds=stepSize*fraction*(1.-bias+2.*bias*u);
    vec3 p=eye+dir*d;
    // A long interval can otherwise miss a small lobe or turn its rim
    // into speckles. Only refine near occupied parts of the weather tile.
    float fog=density(p,base,sea,true);
    if(ds>8.&&quality>15.&&fog>.001&&fog<.999){
      float left=density(p-dir*(.29*ds),base,sea,true);
      float right=density(p+dir*(.29*ds),base,sea,true);
      fog=.25*(left+2.*fog+right);
    }
    if(fog<.002)continue;
    float height=clamp(.35+(p.y-base)/(sea>.5?tall:525.),0.,1.);
    float depth=0.;
    if(quality>15.||i%2==0||sum.a<.005){
      depth=1.15*density(p+sunDir*11.,base,sea,false);
      if(quality>15.)depth+=1.48*density(p+sunDir*29.,base,sea,false);
      if(quality>26.)depth+=1.52*density(p+sunDir*53.,base,sea,false);
      lastLight=exp(-depth);
    }
    float scatter=.115+.22*height+.68*lastLight+.10*(1.-fog)${yun?"+.105*sea":""};
    vec3 color=mix(ambient,lit,min(1.,scatter));
    color+=lit*light*(forward+.086)*(1.-fog*.66)*lastLight;
    color*=1.-weather.z*(.32-.13*height);
    float opacity=1.-exp(-ds*fog*(.059+.037*weather.y));
    sum+=vec4(color,1.)*(1.-sum.a)*opacity;
  }
  return sum;
}
vec3 rays(vec3 eye,vec3 dir,float stop){
  float power=sunlight();
  if(!shafts||power<.015)return vec3(0.);
  float dy=abs(dir.y)<.0001?.0001:dir.y;
  vec2 bounds=(vec2(-24.,skyZone.z-5.)-eye.y)/dy;
  float start=max(min(bounds.x,bounds.y),0.),end=min(stop,max(bounds.x,bounds.y));
  if(end<=start)return vec3(0.);
  float reach=min(340.,end-start),sum=0.;
  // Integrate the bright openings only up to the first opaque surface.
  for(int i=0;i<12;i++){
    vec3 p=eye+dir*(start+reach*(float(i)+.5)/12.);
    vec2 q=sunlightAt(p);
    float gap=1.-smoothstep(.075,.78,textureLod(cloudShadow,q,.3).r);
    float fringe=textureLod(cloudShadow,q,2.4).r;
    sum+=gap*smoothstep(.025,.36,fringe)*smoothstep(-24.,26.,p.y);
  }
  float facing=pow(max(0.,dot(dir,solar)),3.);
  float amount=power*sum/12.*min(1.,reach/110.)*(.32+.41*facing);
  return vec3(1.,.866,.568)*amount;
}
void main(){
  float z=texture2D(surface,uvSky).r;
  vec3 eye=skyPoint(uvSky,0.),p=skyPoint(uvSky,z);
  vec3 dir=normalize(p-eye);
  float stop=length(p-eye);
  // The construction camera sits well above the island. Keep the building
  // surface readable while preserving real occlusion for flying and walking.
  // A close editing surface receives the shadow but not foreground fog.
  bool clearView=overhead&&z<.99999&&length(p.xz-skyZone.xy)<skyZone.w*.262;
  vec4 high=clearView?vec4(0.):deck(eye,dir,stop,skyZone.z,0.);
  if(overhead){
    float remote=smoothstep(skyZone.w*.265,skyZone.w*.41,length(p.xz-skyZone.xy));
    high*=z>.99999?.56:mix(.012,.50,remote);
  }
  vec4 sea=deck(eye,dir,stop,${yun?"-81.":"-159."},1.);
  if(overhead)sea*=${yun?".98":".82"};
  vec4 clouds=dir.y>0.?sea+(1.-sea.a)*high:high+(1.-high.a)*sea;
  clouds.rgb+=rays(eye,dir,stop)*(1.-clouds.a);
  gl_FragColor=clouds;
}`;

export function cloudPass(T,renderer,light){
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const footprint=new T.WebGLRenderTarget(224,224,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const layout=cloudBanks(T);
  const shared={banks:{value:layout.texture},bankBounds:{value:layout.bounds},cloudShadow:{value:footprint.texture},convection:{value:0},skyInverse:{value:new T.Matrix4()},cloudField:{value:billows(T)},
    solar:{value:new T.Vector3(0,1,0)},weather:{value:new T.Vector4()},
    skyZone:{value:new T.Vector4(0,0,128,900)},overhead:{value:true}};
  const uniforms={...shared,surface:{value:null},shafts:{value:false},quality:{value:16}};
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,fragmentShader:march,
    vertexShader:'varying vec2 uvSky;void main(){uvSky=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
  }));
  const shadowMaterial=new T.ShaderMaterial({
    uniforms:shared,depthWrite:false,depthTest:false,fragmentShader:shadow,vertexShader:quad.material.vertexShader
  });
  const volumeMaterial=quad.material;
  const camera=new T.Camera();
  quad.frustumCulled=false;
  // Link the ray marcher while the CPU is still constructing terrain.
  renderer.compile?.(quad,camera);
  quad.material=shadowMaterial;
  renderer.compile?.(quad,camera);
  quad.material=volumeMaterial;
  light.atmosphere=shared;
  return {shared,render(source,depth,view,fx){
    if(!depth)return null;
    const tier=fx.tier??1;
    const scale=Math.min([.54,.6,.72,.83][tier],[384,560,864,1184][tier]/Math.max(source.width,source.height));
    target.setSize(Math.max(1,Math.round(source.width*scale)),Math.max(1,Math.round(source.height*scale)));
    uniforms.surface.value=depth;
    uniforms.shafts.value=!!fx.shafts;
    uniforms.overhead.value=!view.isPerspectiveCamera;
    uniforms.quality.value=[11,15,21,29][tier];
    uniforms.skyInverse.value.multiplyMatrices(view.matrixWorld,view.projectionMatrixInverse);
    if(shared.solar.value.y>.015&&shared.weather.value.w>.001){
      quad.material=shadowMaterial;
      renderer.setRenderTarget(footprint);renderer.render(quad,camera);
      quad.material=volumeMaterial;
    }
    renderer.setRenderTarget(target);renderer.render(quad,camera);
    return target.texture;
  }};
}
