import {insideHouse} from './house-joins.js';
import {toss} from './night-map.js';
import {orchard} from './yun-orchard.js';
const {cos,sin,min,max,PI}=Math,tau=PI*2;
const tint=(c,s)=>c.map(x=>min(x*s,1.04));
const dyes={fresh:[.257,.51,.411],violet:[.612,.107,.224],golden:[.872,.417,.105],blue:[.266,.443,.677]};
// Cypress, winter thorn and a wine-red flowering plum. Keep branch records
// in the wood tool, so roots, picking, pruning and clearance stay editable.
export function nightSapling(ctx,x,z,size,kind,look){
  const py=ctx.terrain.height(x,z),seed=ctx.rnd(),root=[x,py,z],rnd=k=>toss(seed*6177+k);
  const cypress=kind==='fir',ruby=kind==='blossom';
  const height=size*(cypress?1.46:ruby?1.02:1.19),H=height,S=height/26;
  const foot=max(1.57,(cypress?.072:.088)*H),spread=.61+.48*(look?.fullness??.75);
  const base=dyes[look?.tone]||(ruby?[.803,.123,.239]:cypress?[.118,.329+.09*rnd(11),.37]:[.228,.237,.351]);
  const branches=[],sprays=[],a=seed*tau;
  const wood=(path,radii,depth=0)=>branches.push({path,radii:radii.map(x=>x*S),depth,fork:0,rig:null,lobes:null,broken:false,sides:depth?4:7,cols:depth?3:8});
  const at=(p,d,r,h)=>[p[0]+cos(d)*r*S,p[1]+h*S,p[2]+sin(d)*r*S];
  const trunk=[at(root,a,0,-1.8),root,at(root,a,.42,5),at(root,a+.53,cypress?.41:2.31,9.7),
    at(root,a-.49,cypress?.52:1.75,14),at(root,a+1.43,cypress?.41:2.46,19.7),at(root,a+.4,cypress?.47:2,24.1)];
  wood(trunk,cypress?[1.56,1.43,.914,.68,.5,.31,.054]:[2.1,1.71,1.27,1.12,.74,.53,.127]);
  if(cypress){
    for(let j=0;j<8;j++){
      const u=j/7,b=a+j*2.4,y=5.7+u*17.7;
      const r=(.86+.16*rnd(68+j))*spread*(1.94+2.42*sin((.21+u*.74)*PI)-1.45*u);
      const stem=at(root,b,.35,y);
      for(let i=0;i<6;i++){
        const d=b+i*tau/6;
        const p=at(stem,d,r*.61,r*(rnd(j*6+i+77)-.3));
        sprays.push([p,1.95*r*S,r*(1.74+1.08*rnd(100+j*6+i))*S,d+1.58,
          1.09+.28*rnd(i+2),i%2?2:0,tint(base,.59+.66*u+.25*rnd(591+j-i)),.12*u-.052]);
      }
    }
    for(let i=0;i<3;i++)sprays.push([trunk[6],2.3*S,6.51*S,a+i*1.047,1.48,2,tint(base,1.61),.08]);
  }else{
    for(let j=0;j<4;j++)wood([trunk[2],at(root,a+j*1.57,2.3,.94),at(root,a+j*1.57,4.1,-.74)],[.75,.83,.06],1);
    for(let i=0;i<9;i++){
      const u=i/8,b=a+2.41*i,h=(1-u)*5+5.83,r=h*(.81+.38*rnd(i)),s=trunk[2+Math.floor(u*3.8)],ox=i%2?1:-1;
      const p=at(s,b-.066*ox,r*.49,1.84+2*rnd(i+4)),q=at(p,b+.48*ox,r*.26,3.34);
      const t=at(q,b-.66*ox,r*.46,1.59),tip=at(t,b+.23*ox,.84,3.64);
      wood([s,p,q,t,tip],[.754-.34*u,.527,.421,.222,.033],1);
      for(let k=0;k<2;k++){
        const m=k?q:p,d=b+(k?-1:1)*1.42*ox;
        const n=at(m,d,2+1.94*rnd(i*7+k+87),1.63),v=at(n,d-.6*ox,.63,1.27+3*rnd(i*7+k+40));
        wood([m,n,v],[.325,.186,.015],2);
        if(!ruby)wood([n,at(n,d+1,2.5,1.42)],[.135,.02],2);
        if(!ruby&&rnd(i+k*20)<.67)continue;
        for(let j=0;j<(ruby?5:2);j++){
          const l=d+j*2.399,rr=(ruby?5.3:3.21)*(.91+.58*rnd(38+i+j))*S*spread;
          const node=j%2?v:k?t:tip;
          sprays.push([at(node,l,j*.45,j?.36:.96),rr,rr*.847,l,.22+.98*rnd(5*j+i),ruby?1:0,
            tint(base,(.74+.38*u)*(.72+.58*rnd(60+i+j+8*k))),j===0?.18:.0]);
        }
      }
    }
  }
  return {kind,root,height,foot,flaws:0,flex:0,seed,leaves:[],tips:[],bones:[],look:look||{},pads:[],
    box:{centre:[x,py+H*.51,z],reach:H*.76},crown:[x,py+H*.74,z],branches,sprays};
}
export const nightOrchard=(game,base,prepare)=>orchard(game,base,prepare,{name:'墓园柏 · 棘木 · 血梅',night:true});

// Layered petals share one mesh. A painted or erased shrub owns all its
// blooms; no scenery-only flowers remain suspended after a terrain edit.
function doubleRose(T){
  const verts=[],layers=[],indices=[];
  for(let ring=0;ring<3;ring++){
    const n=6-ring;
    for(let j=0;j<n;j++){
      const centre=j*tau/n+ring*2.17;
      const start=verts.length/3;
      for(let i=0;i<3;i++)for(let k=-2;k<=2;k++){
        const t=i*.5,v=k*.5,a=centre+(.533+.179*t)*v*(1+.109*ring)+.23*t;
        const lip=t*t*(1-.39*v*v);
        const r=(.088+.439*t+.121*lip+v*v*.153*t)*(1-.31*ring);
        verts.push(r*cos(a),.464*t-.134+.116*ring+.188*lip-.143*v*v*t,r*sin(a));
        layers.push(.266+.29*t+.185*ring+.18*lip,.035+.47*lip*(ring===0?.86:1.),0);
        if(i&&k>-2){
          const id=start+i*5+k+2;
          indices.push(id-6,id-1,id,id,id-5,id-6);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3));
  g.setAttribute('silk',new T.BufferAttribute(new Float32Array(layers),3));
  g.setIndex(indices);
  return g;
}
export function roseBeds(game){
  const {THREE:T,scene,light,garden,terrain}=game;
  const geometry=doubleRose(T),dye=new T.ShaderMaterial({
    uniforms:light.uniforms,side:T.DoubleSide,
    vertexShader:`
      uniform float uTime,uPass;
      uniform vec4 uSeasons;
      attribute vec3 silk;varying vec3 paint,world;
      void main(){
        float id=float(gl_InstanceID);
        vec3 p=position*(1.-.414*uSeasons.w);
        world=(instanceMatrix*vec4(p,1.)).xyz;
        world.x+=.083*sin(.83*world.x+world.z+.71*uTime);
        paint=instanceColor*silk.x+vec3(.36,.044,.119)*silk.y;
        gl_Position=uPass>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 paint,world;uniform float uDusk;
      void main(){
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        gl_FragColor=vec4(paint*(.917+.38*n.y+.235*n.x)+vec3(.051,.022,.091)*uDusk,1.);
      }`
  });
  let mesh,dirty=true,settled;
  const M=new T.Matrix4(),R=new T.Matrix4(),V=new T.Vector3(),C=new T.Color();
  for(const ev of ['cottage-reset','cottage-history-change','cottage-stroke'])addEventListener(ev,e=>{
    if(ev!=='cottage-stroke'||!['villager','window','wind'].includes(e.detail))dirty=true;
  });
  return ()=>{
    const b=garden.beds;
    if(!dirty&&settled===b.sheds.shown)return;
    dirty=false;settled=b.sheds.shown;
    const cores=b.cores.scan(()=>true);
    const base=settled.filter(h=>!h.form.support);
    const inWall=(x,z,pad)=>base.some(h=>Math.abs(x-h.x)<h.foot+pad&&
      Math.abs(z-h.z)<h.foot+pad&&insideHouse(h,x,z,pad));
    const cap=cores.length*3;
    if(!mesh||mesh.instanceMatrix.count<cap){
      if(mesh){scene.remove(mesh);mesh.dispose()}
      mesh=new T.InstancedMesh(geometry,dye,Math.max(cap+64,384));
      mesh.name='黑蔷薇';mesh.frustumCulled=false;scene.add(mesh);
    }
    mesh.count=0;
    // A large rose bush is made of overlapping ellipsoids. Push each stem
    // through the entire canopy, not just the particular lobe it grew on.
    const neighbours=new Map();
    for(const core of cores){
      const [[x,,z]]=core;
      const cell=floorGrid(x,z);
      if(!neighbours.has(cell))neighbours.set(cell,[]);
      neighbours.get(cell).push(core);
    }
    function floorGrid(x,z){return Math.floor(x/15)*4096+Math.floor(z/15)}
    const close=[];
    for(const core of cores){
      const [[x,y,z],r,,s]=core;
      if(r<.743||!s||terrain.water.at(x,z)<.06||inWall(x,z,1.52))continue;
      const seed=x*23.91+z*10.27,cell=floorGrid(x,z);
      close.length=0;
      for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){
        const row=neighbours.get(cell+u*4096+v);
        if(row)for(const q of row)if(q!==core&&Math.hypot(x-q[0][0],z-q[0][2])<r+q[1]+.69)close.push(q);
      }
      for(let i=0;i<(r>2.4?3:r>1.53?2:1);i++){
        const n=seed+i*41.16,phi=.239+toss(n+2)*.741,theta=tau*toss(seed)+i*2.397;
        const u=sin(theta)*sin(phi),v=cos(theta)*sin(phi);
        const k=(.74+.632*toss(n+4))*Math.min(1,r*.67);
        const px=x+u*r*.975,pz=z+v*r*.975,top=y+r*s*cos(phi);
        let roof=top;
        for(const [[a,h,b],radius,,ratio] of close){
          const d=1-((a-px)**2+(b-pz)**2)/(radius*radius);
          if(d>0)roof=Math.max(roof,h+radius*ratio*Math.sqrt(d));
        }
        if(roof>top+.62||inWall(px,pz,k*.75+.47))continue;
        M.makeRotationY(theta).multiply(R.makeRotationX(phi)).multiply(R.makeRotationY(2.474*i))
          .scale(V.setScalar(k)).setPosition(px,roof+.112*k+(terrain.blocks.elevation?.at(px,pz)||0),pz);
        const dark=core.rose===1||core.rose!==2&&toss(n+3)>.35;
        if(dark)C.setRGB(.153,.046,.157);
        else C.setRGB(.85+.133*toss(n),.096,.264);
        mesh.setColorAt(mesh.count,C);mesh.setMatrixAt(mesh.count++,M);
      }
    }
    mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  };
}

// Use the existing shrub pages and clearance field. The inner hull is
// deliberately smaller than the leaf tips, including on hand-painted beds.
export function thornLeaves(T,rows,unit) {
  const sphere=unit.attributes.position;
  let vertices=rows.length*sphere.count,faces=rows.length*sphere.count/3;
  const leaves=r=>Math.round(min(82,16+r*9));
  for(const [,r] of rows){const n=leaves(r);vertices+=5*n;faces+=4*n}
  const xyz=new Float32Array(vertices*3),tones=new Uint8Array(vertices),leafUV=new Int8Array(vertices*2),
        ix=vertices<65536?new Uint16Array(faces*3):new Uint32Array(faces*3);
  let j=0,k=0;
  const emit=(x,y,z,t,u=0,v=0)=>{leafUV[2*j]=u;leafUV[2*j+1]=v;xyz[j*3]=x;xyz[j*3+1]=y;xyz[j*3+2]=z;tones[j++]=t;};
  for(const [[x,y,z],r,,s=.78] of rows){
    const seed=x*4.05+z*1.34;
    for(let a=0;a<sphere.count;a++){
      ix[k++]=j;
      const u=sphere.getX(a),v=sphere.getY(a),w=sphere.getZ(a);
      const q=r*(.763+.056*sin(seed+u*17+v*5+w*9));
      emit(x+u*q,y+v*q*s,z+w*q,0);
    }
    // A golden-angle spiral carries a folded midrib and a serrated edge.
    const n=leaves(r);
    for(let i=0;i<n;i++){
      const f=i/n,p=seed+2.399963*i,ny=.997-1.15*f,nx=Math.sqrt(1-ny*ny);
      const c=cos(p),b=sin(p),o=.5-toss(seed+5*i+3);
      const size=min(.65,.294+1.25/(r+1))*(.77+.35*toss(seed+i)),width=size*.39;
      const t=(.55+.31*ny+.157*o)*218;
      function leaf(l,h,a,tone,tu,tv){
        const u=(.768+h)*nx+l*ny,v=(.768+h)*ny-l*nx;
        emit(x+r*(c*u-b*a),y+s*r*v,z+r*(b*u+c*a),Math.round(tone*t),tu,tv);
      }
      const a=j;
      leaf(-.31*size,-.099,0,.54,0,0);
      leaf(.13*size,.081,-width,.784,-127,49);
      leaf(.93*size,.139,o*size*.56,.957,0,127);
      leaf(.27*size,.097,width,.89,127,49);
      leaf(.23*size,.173,o*.07,1.16,0,57);
      for(let n=0;n<4;n++){ix[k++]=a+n;ix[k++]=a+(n+1)%4;ix[k++]=a+4;}
    }
  }
  unit.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('aLeaf',new T.BufferAttribute(tones,1,true));
  g.setAttribute('aTwig',new T.BufferAttribute(leafUV,2,true));
  g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();
  return g;
}

export const thornTint=`
  float edge=abs(vTwig.x);
  float tip=vTwig.y;
  float focus=1.-smoothstep(.085,.48,length(fwidth(vTwig)));
  float tooth=fract(tip*9.-edge*.5);
  float limb=min(tip*2.33,(1.-tip)*1.53);
  if(vLeaf>.01 && edge>(limb+.031)*(1.-focus*(.036+.14*tooth)))discard;
  float veins=(1.-smoothstep(.012,.045,edge))*(1.-tip)+.32*(1.-smoothstep(.0,.13,abs(fract(tip*5.-edge*.63)-.52)));
  float sky=mix(.23,.79,clamp(.52+.48*(gl_FrontFacing?N.y:-N.y),0.,1.));
  float cup=clamp(.22+.7*grain+sky*.37+.27*ndl*shade,0.,1.);
  float leaf=mix(.16+grain,.52+vLeaf*.74,smoothstep(.01,.4,vLeaf));
  float silver=smoothstep(.72,1.,vLeaf);
  vec3 foliage=mix(vec3(.041,.137,.123),vec3(.179,.536,.342),cup);
  foliage=mix(foliage,foliage*vec3(.58,.76,.88)+vec3(.052,.006,.074),uDusk);
  gl_FragColor.rgb=foliage*(.57+leaf*.65)+silver*vec3(.066,.061,.028)+focus*veins*step(.13,vLeaf)*vec3(.102,.138,.068);
`;
