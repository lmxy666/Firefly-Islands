import {skyIslands} from './sky-islands.js';
import {column,summitMoon} from './yun-precipice.js';
import {obsidian,basalt} from './night-cliffs.js';
import {pavilion} from './yun-walkways.js';
import {gate,merchant} from './yun-grounds.js';
import {sanctum} from './night-liturgy.js';
import {lantern,memorial,reflectingPool} from './night-sites.js';
import {curtain,waterSilk} from './yun-water.js';
import {tools} from './grove-arbor.js';
import {quadPaint} from './yun-timber.js';
import {stoneKit} from './scenery-mesh.js';
import {yun,noise} from './yun-map.js';
import {nocturne} from './night-map.js';
import {dwarf} from './dwarf.js';
import {scenery,outboard} from './sky-parcels.js';
import {realmScenery} from './realm-scenery.js';

const {ceil,max,min,sin,cos,PI}=Math,tau=2*PI;
function shape(s,T){
  const k=s.p.kind,g=tools(),ink=quadPaint(g.quads),at=(x,y,z)=>[x,y,z];
  switch(k){
    case 'citadel':case 'snowcap':case 'grovelet':
      skyIslands(T,{x0:0,z0:0,x1:0,z1:1},null,dwarf,{kind:k,radius:s.r/s.p.size,ink});break;
    case 'pine':column(g,0,0,0,12,797,true,true);break;
    case 'basalt':obsidian(ink,0,-12,0,11,17);break;
    case 'bell':summitMoon(g,[0,0,36]);break;
    case 'shard':
      for(const [x,h,z,r,d,i] of [[0,6,0,7,22,1],[-7,1,4,3,14,11],[5,-8,6,2,7,5],[8,2,-3,3,11,4]]){
        basalt(ink,x,h,z,r,d,i,nocturne?[.34,.29,.458]:[.425,.507,.57],true);
      }
      break;
    case 'gate':gate(ink,0,0,-.11,1,false);break;
    case 'pavilion':pavilion(ink,{x:0,y:-.12,z:0,dx:0,dz:1,kind:1});break;
    case 'stall':merchant(ink,0,0,0,0,1);break;
    case 'grave':memorial(ink,at,1);break;
    case 'lamp':lantern(ink,at);break;
    case 'pool':reflectingPool(ink,at);break;
    case 'archive':case 'chapel':sanctum(ink,{radius:scenery[k][1]},k==='archive');break;
    default:realmScenery(k,ink);
  }
  return g.quads;
}

// Use the existing grass, snow, trail, ponds and ground displacement shaders.
// The first two cliff rings move with the soil. The rock base stays anchored.
function shelf(T,s,terrain,land,root){
  const {r,depth,point,height}=s;
  const n=8*ceil(max(80,tau*r/1.45)/8),rows=ceil(r/1.32);
  const xyz=[s.x,s.p.y,s.z],index=[],lift=[1],ring=[];
  function vertex(x,y,z,a){
    xyz.push(x,y,z);lift.push(a);return lift.length-1;
  }
  for(let j=1;j<=rows;j++)for(let i=0;i<n;i++){
    const t=tau*i/n,[x,z]=point(t,j/rows),y=height(x,z);
    const v=vertex(x,y,z,1),u=i===n-1?v-n+1:v+1;
    if(j===1)index.push(0,u,v);
    else index.push(v-n,u-n,u,v-n,u,v);
    if(j===rows)ring.push([x,y,z,t]);
  }
  const end=index.length;
  // Continue the matching map's faceted crags below a thin, deformable lip.
  const mantle=yun||nocturne?quadPaint(s.crags=[]):null;
  const pointAt=i=>xyz.slice(i*3,i*3+3);
  let from=1+(rows-1)*n;
  for(const [step,[rad,d,a]] of [[1.009,.005,1],[1.003,.026,1],[.989,.073,0],[.965,.16,0],[.94,.31,0],[.76,.56,0],[.51,.72,0],[.33,.84,0],[.11,.94,0],[.001,1,0]].entries()){
    const base=lift.length;
    for(const [i,[x,y,z,t]] of ring.entries()){
      const k=rad*(1+min(1,d*5)*(.057*cos(9*t+s.z)+.042*sin(17*t)+.051*noise(i+step)));
      const h=depth*d*(1+(step<2?0:.084*sin(7*t+step)+.051*noise(i*step))*(1-d));
      const dx=sin(s.x)*r*.19*d,dz=cos(s.z)*r*.13*d;
      vertex(s.x+(x-s.x)*k+dx,y-h,s.z+(z-s.z)*k+dz,a);
      const u=(i+1)%n;
      if(!mantle||step<=2)index.push(from+i,from+u,base+u,from+i,base+u,base+i);
    }
    if(mantle&&step>2){
      const tint=yun?[[.422,.532,.562],[.344,.485,.526],[.392,.499,.541]]:[[.277,.247,.364],[.33,.286,.414],[.218,.203,.334]];
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const col=tint[(step+Math.floor(noise(Math.floor(i/7)+s.z)*3))%3];
        mantle([pointAt(from+i),pointAt(from+j),pointAt(base+j),pointAt(base+i)],col,17.36,.1*(noise(i+s.z)-.5));
      }
    }
    from=base;
  }
  const bottom=vertex(s.x+sin(s.x)*r*.19,s.p.y-depth-1,s.z+cos(s.z)*r*.13,0);
  for(let i=0;i<n;i++)index.push(from+i,from+(i+1)%n,bottom);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('aSoilLift',new T.Float32BufferAttribute(lift,1));
  geo.setIndex(index);geo.computeVertexNormals();
  geo.addGroup(0,end,0);geo.addGroup(end,index.length-end,1);
  const cliff=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...land.cliffMaterial.uniforms,uRim:{value:s.p.y}},
    vertexShader:land.cliffMaterial.vertexShader,fragmentShader:land.cliffMaterial.fragmentShader});
  const m=new T.Mesh(geo,[land.grassMaterial,cliff]);
  m.name='浮岛草甸与岩层';m.renderOrder=1;
  root.add(m);
  return ()=>{geo.dispose();cliff.dispose();};
}
function pendants(s){
  const q=s.crags||[],ink=quadPaint(q),k=s.x*.07+s.z;
  delete s.crags;
  const stone=nocturne?[.287,.24,.402]:yun?[.362,.49,.53]:dwarf?[.245,.254,.33]:[.37,.343,.51];
  for(let j=0;j<s.r*.62;j++){
    const a=j*2.39996+k,b=noise(j+k),r=s.r*(.098+.091*b);
    const [x,z]=s.point(a,j%5?.936:.988);
    basalt(ink,x,s.p.y-s.depth*(.115+.13*noise(k-j)),z,r,s.depth*(.16+.32*noise(3*k+j)),j+k,stone,true);
    if(j%4===1)basalt(ink,x+r*cos(a),s.p.y-s.depth*.56,z+r*sin(a),r*.44,r*1.86,j,stone,true);
  }
  return q;
}

export function skyStone(T,terrain,scene,land,material,prepare){
  // A separate batch owns only the new cliff ornaments. Existing rooms retain
  // their original cellar carving registry.
  let kit,silk,paint;
  const templates=new Map();
  function carved(s,root){
    if(!kit){
      kit=stoneKit({THREE:T,scene},material,prepare);
      paint=kit.pigment;
      if(!yun&&!nocturne){
        // Other realms use the common landscape light with per-vertex stone dyes.
        const cliff=land.cliffMaterial;
        paint=new T.ShaderMaterial({side:T.DoubleSide,uniforms:cliff.uniforms,
          vertexShader:`attribute vec3 aFacade;attribute float aKind;varying vec3 vP,vN,dye;varying float glow;
          void main(){dye=aFacade;glow=abs(aKind-17.42)<.007?1.:0.;
          vP=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);
          gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
          fragmentShader:cliff.fragmentShader.split('void main()')[0]+`varying vec3 dye;varying float glow;
          void main(){float l=lightScalar(vP,normalize(vN),1.,.35);
          gl_FragColor=vec4(dye*(.37+1.06*l+glow*.74),1.);}`});
      }
    }
    const {p,form}=s;
    let slot=templates.get(p.kind);
    if(!slot){
      slot={geo:kit.bake(form?pendants(s):shape(s,T)),users:0};
      if(!form)templates.set(p.kind,slot);
    }
    slot.users++;
    const m=prepare(new T.Mesh(slot.geo,paint));
    m.frustumCulled=true;
    if(!form){
      m.position.set(p.x,p.y,p.z);m.scale.setScalar(p.size*(p.kind==="bell"?.44:1));m.rotation.y=p.angle;
      s.item=m;
    }
    root.add(m);
    return ()=>{if(!--slot.users){slot.geo.dispose();if(!form)templates.delete(p.kind);}};
  }
  return s=>{
    const p=s.p,group=new T.Group(),end=[];
    group.name=s.form?'可建造浮岛':scenery[p.kind][0];
    if(s.form)end.push(shelf(T,s,terrain,land,group));
    if(p.kind==='falls'){
      silk??=waterSilk(T,material.uniforms);
      const geo=curtain(T,{water:{levelAt:()=>NaN}},{w:5.6*p.size,length:109*p.size,y:0,seed:13});
      const attr=geo.attributes.position,c=cos(p.angle),a=sin(p.angle);
      // The waterfall shader reads world positions directly.
      const rest=attr.array.slice();
      const m=new T.Mesh(geo,silk);s.waterfall=m;m.renderOrder=3;group.add(m);end.push(()=>geo.dispose());
      s.fit=y=>{
        for(let i=0,j=0;i<attr.count;i++,j+=3){
          const x=rest[j],z=rest[j+2];
          const u=p.x+c*x+a*z,v=p.z+c*z-a*x;
          const h=z<0?terrain.blocks.surfaceHeight(u,v)-y+.1:0;
          attr.setXYZ(i,u,y+rest[j+1]+h,v);
        }
        attr.needsUpdate=true;geo.computeBoundingSphere();
      };
    }else end.push(carved(s,group));
    s.root=group;
    s.update=()=>{
      if(s.form||outboard(p.kind))return;
      const y=terrain.blocks.surfaceHeight(p.x,p.z);
      if(y===s.base)return;
      s.base=y;
      if(s.item)s.item.position.y=y+.1;
      else s.fit(y);
    };
    s.update();scene.add(group);
    return ()=>{scene.remove(group);for(const fn of end)fn();};
  };
}
