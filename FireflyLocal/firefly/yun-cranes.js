// A pair of shallow-water cranes and three flocks share two instanced
// models. The elbow leads, primary feathers fold on the upstroke, and the
// long legs trail behind the tail. The roosts follow the edited waterline.
import {tools} from './grove-arbor.js';
import {yunOld,noise,soft} from './yun-map.js';
const {PI,sin,cos,ceil,abs,max}=Math;
const black=[.117,.155,.228],pearl=[.969,.983,1],cream=[1,.967,.86],opal=[.753,.849,.895],
  ruby=[.98,.19,.091],ochre=[.858,.599,.22];
function crane(T,standing){
  const g=tools(),{face,tube}=g;
  const body=(x,y,z,w,h,d,c,bone=0)=>{
    const n=9,point=(a,b)=>[x+w*cos(a)*cos(b),y+h*sin(b),z+d*sin(a)*cos(b)];
    for(let i=0;i<n;i++)for(let j=0;j<5;j++){
      const a=i*2*PI/n,b=(j/5-.5)*3.09,r=a+2*PI/n,s=b+3.09/5;
      face([point(a,b),point(a,s),point(r,s),point(r,b)],c,bone);
    }
  };
  body(0,0,0,.91,1.02,2.12,pearl);
  body(0,.07,-1.62,.79,.72,1.15,black);
  const neck=standing?[[0,.04,1.22,.58],[0,.86,1.52,.44],[0,1.62,1.21,.329],[0,2.38,1.27,.313],[0,3.08,1.82,.265],[0,3.41,2.44,.229]]:
    [[0,.05,1.24,.54],[0,.24,2.09,.39],[0,.38,3.1,.297],[0,.24,4.4,.24],[0,.36,5.56,.28]];
  const [,h,z]=neck.at(-1);
  tube(neck,black,3,8);
  tube(neck.map(([x,y,z,r])=>[x,y+r*.53,z,r*.54]),pearl,3,6);
  body(0,h+.04,z,.447,.464,.684,pearl,3);
  body(0,h+.384,z+.114,.352,.181,.426,ruby,3);
  tube([[0,h+.04,z+.32,.278],[0,h-.035,z+.89,.204],[0,h-.133,z+2.36,.019]],ochre,3,6);
  for(const s of [-1,1]){
    body(.41*s,h+.097,z+.142,.091,.12,.128,black,3);
    const leg=standing?[[.26*s,-.28,-.39,.201],[.356*s,-1.66,.14,.106],[.41*s,-3.31,s*.47,.094],[.359*s,-4.92,.6*s,.076]]:
      [[.27*s,-.39,-.76,.21],[.4*s,-.55,-2.27,.125],[.57*s,-.56,-4.44,.09],[.68*s,-.75,-6.07,.068]];
    tube(leg,black,0,5);
    const [x,y,l]=leg.at(-1);
    if(!standing)for(let i=-1;i<=1;i++)tube([[x,y,l,.075],[x+i*.26,y-.1,l-.62,.016]],black,0,4);
    if(standing){
      body(.67*s,.088,-.31,.551,.885,2.14,pearl);
      for(let j=0;j<6;j++){
        const x=s*(.45+.11*j);
        tube([[x,.46,-1.1,.196],[x,-.07,-2.37,.264],[x*.81,-1.16+j*.114,-3.08,.013]],j>2?black:opal,0,4);
      }
      continue;
    }
    const wing=(q,f)=>{
      const u=abs(q),rise=.92*sin(PI*u)-.18*u;
      const fore=1.11+.54*sin(PI*u)-.78*u;
      return [s*(.5+7.48*u),rise+.36*sin(PI*f)-f*.32,fore-(2.89+.89*sin(PI*u))*f];
    };
    for(let j=0;j<10;j++){
      const a=j/12,b=(j+1)/12;
      for(let i=0;i<3;i++)face([wing(a,i*.21),wing(b,i*.21),wing(b,(i+1)*.21),wing(a,(i+1)*.21)],i?pearl:cream,1);
    }
    for(let i=0;i<20;i++){
      const q=i/21,r=(i+1)/21,near=wing(q,.43),far=wing(r,.42);
      const tip=wing(r+.14+.04*sin(i),.89+.195*sin(PI*q)+.067*cos(i));
      tip[0]+=s*1.57*max(0,q-.58);tip[2]+=.94*max(0,q-.57);tip[1]-=.13;
      const p=[tip[0]-.496*s,tip[1]+.039,tip[2]-.18];
      face([near,far,tip,p],i>=11?black:i%3?opal:pearl,1);
      const ledge=wing(q+.123,.79);
      face([wing(q,.25),wing(r,.21),ledge,wing(q+.025,.77)],i>14?black:pearl,1);
    }
  }
  const geo=new T.BufferGeometry(),v=[],color=[],bone=[],ix=[];
  for(const f of g.quads){
    const i=v.length/3;
    for(const p of f.points){v.push(...p);color.push(...f.facade);bone.push(f.kind)}
    ix.push(i,i+1,i+2,i,i+2,i+3);
  }
  for(const [a,b,n] of [['position',v,3],['tint',color,3],['joint',bone,1]])geo.setAttribute(a,new T.Float32BufferAttribute(b,n));
  geo.setIndex(ix);return geo;
}
export function cranes(game){
  const {THREE:T,terrain,light}=game;
  const groups=!yunOld?[[324,215,181,117,221,5,1],[180,402,158,124,119,3,-1],[566,297,127,126,158,5,1]]:[[318,243,215,104,173,4,1],[224,392,150,132,102,3,-1],[490,238,126,161,153,5,1]];
  const meadow=!yunOld?[[406,329,.53],[413,342,-1.44],[490,350,1.23],[107,346,.75],[91,352,-1.87],[702,235,.47],[294,525,.91]]:[[291,310,.5],[279,319,-1.45],[370,317,-.41],[76,303,.28],[82,305,-1.63],[582,348,2.08],[552,533,.98]];
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.uniforms,...light.atmosphere},
    vertexShader:`
    uniform float uPass,uTime;attribute vec3 tint;attribute float joint;varying vec3 p,col;
    void main(){
      float id=float(gl_InstanceID);
      vec3 v=position;
      if(joint>.5&&joint<1.5){
        float beat=uTime*(4.75+.15*sin(id*2.61))+id*1.52;
        float glide=smoothstep(-.4,.4,sin(id*1.6+uTime*.78));
        float spread=abs(v.x);
        float wrist=smoothstep(1.53,8.,spread);
        float angle=.11+(.63-.51*glide)*sin(beat-1.19*wrist);
        v.x*=cos(angle);v.y+=spread*sin(angle);
        v.z-=.56*wrist*sin(beat-.34);
      }
      if(joint>2.5){
        float lower=smoothstep(.34,1.,sin(.87*uTime+id*3.5))*1.56;
        float a=.09*sin(2.*uTime+id)+lower*smoothstep(0.,2.61,v.y);
        vec2 d=v.yz-vec2(0.,1.21);
        v.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*d+vec2(0.,1.21);
      }
      p=(instanceMatrix*vec4(v,1.)).xyz;col=tint;
      gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`uniform vec4 weather;uniform vec3 solar;varying vec3 p,col;
    void main(){
      vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      float sun=.68+.22*n.y+.24*max(0.,dot(solar,n));
      gl_FragColor=vec4(col*sun*mix(vec3(.44,.52,.77),vec3(1.14,1.12,1.06),weather.w),1.);
    }`});
  const soaring=new T.InstancedMesh(crane(T,false),mat,12),standing=new T.InstancedMesh(crane(T,true),mat,meadow.length);
  soaring.name='越岭仙鹤';standing.name='鹤汀';
  for(const m of [soaring,standing]){m.frustumCulled=false;m.count=0;game.scene.add(m)}
  const M=new T.Matrix4(),R=new T.Matrix4(),V=new T.Vector3(),elev=[];
  let next=0,pool=0;
  return (time,dt)=>{
    if(time>pool){
      pool=time+.39;standing.count=0;
      for(const [x,z,r] of meadow){
        const y=terrain.water.levelAt(x,z);
        if(!Number.isFinite(y)||terrain.water.at(x,z)>-1.31)continue;
        const scale=.79;
        M.makeRotationY(r+.17*cos(.43*time+r)).scale(V.setScalar(scale)).setPosition(x,y+3.19*scale,z);
        standing.setMatrixAt(standing.count++,M);
      }
      standing.instanceMatrix.needsUpdate=true;
    }
    const day=light.atmosphere.weather.value.w;
    soaring.visible=day>.086;if(!soaring.visible)return;
    let j=0;
    for(const [i,[cx,cz,rx,rz,y,n,s]] of groups.entries()){
      const t=1.93*i+.4+s*time*(i===1?.194:.132);
      const x=cx+sin(t)*rx,z=cz+cos(t)*rz,angle=Math.atan2(s*rx*cos(t),-s*rz*sin(t));
      for(let k=0;k<n;k++,j++){
        const lateral=(k%2?1:-1)*ceil(k*.5)*21.6+3*sin(time*.63+j),back=ceil(k*.5)*20;
        const a=x+cos(angle)*lateral-sin(angle)*back,b=z-sin(angle)*lateral-cos(angle)*back;
        if(time>=next||!elev[j]){
          const h=game.tools.villagers.swords.field;
          elev[j]=max(y,h.skyFloor(a,b)+14,h.skyFloor(a+sin(angle)*17,b+cos(angle)*17)+13);
        }
        const high=(elev[j]||y)+9*sin(.43*time+j*.69);
        const fall=soft(.51,.03,day)*160;
        const target=high+fall;
        const smooth=soaring.userData.h??=[];
        smooth[j]=(smooth[j]??target)+(target-(smooth[j]??target))*(1-Math.exp(-dt*3.2));
        M.makeRotationY(angle+.059*cos(time*.63+j)).multiply(R.makeRotationZ(.116*s+.119*cos(.817*time+j)))
          .scale(V.setScalar(.912+.29*noise(j*3.47))).setPosition(a,smooth[j],b);
        soaring.setMatrixAt(j,M);
      }
    }
    if(time>=next)next=time+.18;
    soaring.count=j;soaring.instanceMatrix.needsUpdate=true;
  };
}
