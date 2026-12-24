import {nocturne} from './night-map.js';
import {nocturnalRooms,stoneScreen,tracery,ribVault,vaultPortals} from './night-rooms.js';
import {cloudRooms,cabinetWall} from './yun-rooms.js';
import {yun} from './yun-map.js';
import {dwarf} from './dwarf.js';
import {elf,capital} from './elf.js';
import {heraldry} from './selene-interior.js';
import {elvenRooms} from './elf-life-room.js';
import {foundryPiece} from './foundry.js';
import {furniture,bounds,windowFrames} from './room-layout.js';

import {finishes} from './room-finishes.js';

const tau=2*Math.PI,oak=nocturne?0x62404c:yun?0x96382b:elf?0x72a399:dwarf?0x46505c:0x996b49,walnut=nocturne?0x352738:yun?0x532c29:elf?0x25515c:dwarf?0x282f40:0x624434,honey=nocturne?0xa17153:yun?0xc5934d:elf?0xdeb76a:dwarf?0xcf893d:0xbf9266,trim=nocturne?0xd8bca0:dwarf?0xeab866:0xead7b9,
  cream=0xf1e8d6,gold=nocturne?0xd6ac78:elf?0xf6cf75:0xc49a5e,bronze=0x83623e,sage=0x798678;
export function roomModels(T){
  const cache=new Map(),floorUsers=new Map();
  function shared(key,make){
    if(!cache.has(key))cache.set(key,make());
    return cache.get(key);
  }
  const maps=finishes(T,shared);
  const types=[null,null,null,maps.wood,maps.linen,maps.rug,maps.glass,maps.plaster];
  function finish(color,id){
    return shared('finish'+id+'-'+color,()=>{
      const Material=id===6?T.MeshBasicMaterial:T.MeshLambertMaterial;
      const m=new Material({color,map:types[id]??null});
      m.userData.finish=id;
      if(!T.ColorManagement.enabled)m.color.convertSRGBToLinear();
      return m;
    });
  }
  const cloth=c=>finish(c,4);
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,14,10);
  const group=(parent,x=0,y=0,z=0,angle=0)=>{
    const a=new T.Group();a.position.set(x,y,z);a.rotation.y=angle;parent?.add(a);return a;
  };
  function mesh(parent,geom,col,x,y,z,w,h,d){
    // The outdoor shaders disable Three's global color management.
    // Convert only these material swatches, without changing island colors.
    const mat=typeof col==='number'?finish(col,[oak,honey,walnut,sage].includes(col)?3:0):col;
    const a=new T.Mesh(geom,mat);a.position.set(x,y,z);a.scale.set(w,h,d);
    a.castShadow=!mat.transparent;a.receiveShadow=true;parent.add(a);return a;
  }
  const box=(p,...args)=>mesh(p,cube,...args);
  const ball=(p,...args)=>mesh(p,sphere,...args);
  const drum=(p,c,x,y,z,w,h,d=w,taper=1)=>{
    const diameter=Math.max(w,d)*Math.max(1,taper);
    const sides=diameter<.32?8:diameter<1.2?14:28;
    const geom=shared('c'+sides+'/'+taper,()=>new T.CylinderGeometry(.5*taper,.5,1,sides));
    return mesh(p,geom,c,x,y,z,w,h,d);
  };
  const glow=shared('glow',()=>new T.MeshBasicMaterial({color:elf?0x8dfbea:0xffe5a0}));
  const shade=shared('shade',()=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),g=ctx.createRadialGradient(48,48,2,48,48,48);
    g.addColorStop(0,'rgba(54,21,28,.65)');g.addColorStop(1,'rgba(54,21,28,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
    const map=new T.CanvasTexture(canvas);cache.set('fade',map);
    return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  });
  const plane=new T.PlaneGeometry();
  function shadow(p,x,z,w,d,y=.105){
    const a=mesh(p,plane,shade,x,y,z,w,d,1);a.rotation.x=-Math.PI/2;a.receiveShadow=false;
    a.raycast=()=>{};
  }
  // Project the edges onto a rounded core. Keep the silhouette and the
  // collision footprint identical, including on rotated furniture.
  function soft(p,c,x,y,z,w,h,d,r=.14){
    r=Math.min(r,Math.min(w,h,d)*.475);
    const geom=shared(['pad',w,h,d,r].join('/'),()=>{
      const g=new T.BoxGeometry(w,h,d,4,4,4),{position,normal}=g.attributes;
      const half=new T.Vector3(w/2-r,h/2-r,d/2-r),low=half.clone().negate();
      const pt=new T.Vector3(),center=new T.Vector3();
      for(let i=0;i<position.count;i++){
        pt.fromBufferAttribute(position,i);
        // Pack subdivisions into the bevel, even on very long cushions.
        for(const k of ['x','y','z'])if(pt[k])pt[k]=Math.sign(pt[k])*
          (half[k]+(Math.abs(pt[k])>(half[k]+r)*.8?r:0));
        center.copy(pt).clamp(low,half);
        pt.sub(center).normalize();
        normal.setXYZ(i,pt.x,pt.y,pt.z);
        center.addScaledVector(pt,r);position.setXYZ(i,center.x,center.y,center.z);
      }
      return g;
    });
    return mesh(p,geom,c?.isMaterial?c:cloth(c),x,y,z,1,1,1);
  }
  function plant(p,scale){
    const g=group(p);g.scale.setScalar(scale);
    const blade=shared('blade',()=>{
      const a=new T.BufferGeometry();
      a.setAttribute('position',new T.Float32BufferAttribute([
        0,0,0, .48,.4,.33, .48,.53,0, .48,.4,-.33, 1,.38,0
      ],3));
      a.setIndex([0,1,2,0,2,3,2,1,4,2,4,3,2,1,0,3,2,0,4,1,2,3,4,2]);
      // Front and back need independent normals.
      const b=a.toNonIndexed();b.computeVertexNormals();a.dispose();return b;
    });
    for(let j=0;j<7;j++){
      const stem=group(g,0,0,0,2.4*j),h=1.45+.32*j;
      stem.rotation.z=-.4+.054*j;
      drum(stem,0x51623e,0,h/2,0,.052,h,.052,.48);
      for(let k=0;k<4;k++){
        const b=group(stem,0,h*(.41+.19*k),0,k*2.64);
        const size=.77+.24*Math.cos(k+3*j);
        mesh(b,blade,[0x46644b,0x758754,0x889863,0x536e4a][(j+k)%4],0,0,0,size,size,size).rotation.z=.23*k-.29;
      }
    }
  }
  const portal=nocturne&&vaultPortals(T,{box,mesh,shared,group});
  const cryptPiece=nocturne&&nocturnalRooms(T,{shared,mesh,group,box,ball,drum,soft,finish,cloth,glow});
  const cloudPiece=yun&&cloudRooms({group,box,ball,drum,soft,finish,cloth,glow});
  const grovePiece=elf&&elvenRooms(T,{shared,group,mesh,box,ball,drum,soft,finish,cloth,glow,plant});
  function piece(kind,lightsOff=false){
    const p=group(),[,w,d]=furniture[kind];
    function feet(h){
      for(const x of [-1,1])for(const z of [-1,1]){
        const leg=group(p,x*(w/2-.39),0,z*(d/2-.4));
        drum(leg,walnut,0,h/2,0,.2,h,.2,1.58);
        drum(leg,bronze,0,.14,0,.23,.16);
        drum(leg,oak,0,h*.78,0,.34,.12);
      }
    }
    if(kind!=='rug')shadow(p,0,0,w*1.53,d*1.56);
    if(nocturne)return cryptPiece(p,kind,lightsOff,w,d);
    if(yun)return cloudPiece(p,kind,lightsOff,w,d);
    if(elf)return grovePiece(p,kind,lightsOff,w,d);
    if(dwarf)return foundryPiece(T,kind,lightsOff,p,shared,finish,mesh,glow);
    if(kind==='bed'){
      feet(1.29);
      box(p,walnut,0,1.16,0,5.64,.62,8.55);
      box(p,oak,0,1.18,0,5.71,.42,8.61);
      box(p,walnut,0,2.65,-4.11,5.53,2.96,.37);
      for(const x of [-1.17,1.17]){
        box(p,oak,x,3.05,-3.92,2.23,1.72,.11);
        box(p,walnut,x,3.05,-3.85,1.98,1.5,.08);
        box(p,oak,x,3.05,-3.8,1.88,1.4,.1);
      }
      for(const x of [-2.56,2.56]){
        box(p,walnut,x,2.16,-4.11,.45,4.28,.47);
        box(p,oak,x,4.25,-4.11,.56,.16,.56);
      }
      box(p,oak,0,4.08,-4.1,5.52,.14,.55);
      soft(p,cream,0,1.77,0,5.45,.76,7.99,.22);
      soft(p,0xfff7e8,0,2.53,-2.93,4.12,.85,1.68,.39).rotation.x=.13;
      soft(p,0x768d8b,0,2.13,1.16,5.68,.89,6.17,.38);
      soft(p,0xe6dfca,0,2.53,-1.44,5.69,.34,1.04,.16);
      soft(p,0xb7906a,0,2.46,2.81,5.72,.42,1.74,.2);
      for(const z of [2.24,2.41,3.21,3.38])box(p,cloth(cream),0,2.677,z,5.28,.025,.058);
    }else if(kind==='table'){
      for(const [y,r,h,t] of [[.23,3.06,.25,.96],[.44,2.88,.18,.75],[.68,1.84,.35,.55],[.9,1.21,.14,.9],[1.7,.89,1.54,.7],[2.49,.91,.17,1.2],[2.7,1.37,.32,1.75],[2.99,4.75,.34,1.01],[3.21,5.24,.16,1.03],[3.38,5.4,.19,.99]]){
        drum(p,y===.9?bronze:y<3.24?walnut:oak,0,y,0,r,h,r,t);
      }
      drum(p,cloth(0xcfc2a6),0,3.49,0,2.74,.034);
      const vase=group(p,-.21,3.5,0);
      drum(vase,0x83988d,0,.31,0,.82,.62,.82,1.19);
      drum(vase,0x83988d,0,.74,0,.976,.24,.976,.52);
      drum(vase,0x718b82,0,.95,0,.51,.21);
      drum(vase,bronze,0,1.05,0,.54,.04);
      plant(group(vase,0,1,0),.39);
      const book=group(p,1.28,3.5,.61,-.29);
      box(book,0x603e31,0,.1,0,.94,.19,1.22);
      box(book,cream,.05,.1,0,.87,.13,1.18);
      box(book,bronze,0,.205,0,.5,.01,.08);
    }else if(kind==='chair'){
      feet(1.83);box(p,walnut,0,1.78,0,w,.28,d);
      soft(p,0xb6a183,0,2,.12,2.66,.34,2.47,.16);
      for(const x of [-1.19,1.19])box(p,walnut,x,3.34,-1.27,.25,3.05,.28);
      for(let j=-2;j<=2;j++)drum(p,oak,j*.41,3.68,-1.27,.115,1.88);
      for(const y of [2.76,4.66])box(p,walnut,0,y,-1.27,2.62,.31,.28);
      for(const s of [-1,1])box(p,walnut,s*1.06,.79,0,.14,.16,2.21);
    }else if(kind==='sofa'){
      feet(.72);box(p,walnut,0,.72,0,w-.27,.39,d-.19);
      soft(p,0x51685e,0,2.3,-1.32,w-.28,3.06,1.14,.29);
      soft(p,0x43574d,0,1.04,.1,w-.14,.49,3.59,.2);
      for(const i of [-1,1]){
        soft(p,0x73877a,1.43*i,1.62,.52,2.84,.79,2.72,.29);
        soft(p,0x768a7b,1.43*i,3.02,-.68,2.85,2.36,1.16,.41).rotation.x=-.14;
        soft(p,0x61786a,3.24*i,1.96,.06,.85,2.09,3.66,.32);
        soft(p,i===1?0xb57954:0xe3d3b8,2.16*i,2.8,.41,1.57,1.62,.78,.38).rotation.set(-.29,i*-.32,.24*i);
        for(const y of [1.41,1.84])box(p,cloth(0x9da799),i*1.43,y,1.854,2.29,.036,.044);
      }
    }else if(kind==='shelf'||kind==='chest'){
      const tall=kind==='shelf',h=tall?7.65:3.36;
      feet(.64);box(p,walnut,0,h/2+.17,-.11,w-.31,h-.4,d-.51);
      for(const x of [-1,1])box(p,oak,x*(w/2-.26),h/2,0,.31,h-.1,d-.11);
      for(const y of [.53,h-.19,h])box(p,y===h?oak:walnut,0,y,0,w-(y===h?0:.14),.19,d);
      for(let i=0;i<(tall?2:3);i++){
        const y=1.05+i*.84;
        box(p,oak,0,y,.91,w-.88,.75,.24);
        box(p,walnut,0,y,1.04,w-1.22,.57,.05);
        box(p,oak,0,y,1.077,w-1.33,.48,.04);
        for(const s of [-1,1]){
          ball(p,bronze,s*.98,y,1.11,.28,.28,.09);
          ball(p,gold,s*.98,y,1.21,.17,.17,.2);
        }
      }
      if(tall)for(let row=0;row<3;row++){
        const y=2.48+row*1.68;
        box(p,oak,0,y,0,w-.4,.16,d);
        const colors=[0x783e32,0xb89768,0x436054,0x835331,0x394957,0xd5c7ae,0x643b32,0x465455];
        for(let j=0;j<11;j++){
          const x=-2.06+j*.407,h=1.21+.22*Math.sin(j*34+row),z=1.013+.06*Math.cos(j+row);
          box(p,colors[(j+row*3)%8],x,y+.08+h/2,z-.58,.39,h,1.16);
          for(const dy of [.24,h-.13])box(p,gold,x,y+dy,z,.35,.04,.02);
          if(j%3)box(p,trim,x,y+h*.69,z,.23,.08,.026);
        }
      }
    }else if(kind==='lamp'){
      drum(p,bronze,0,.18,0,2.18,.23,2.18,.9);
      drum(p,walnut,0,.38,0,1.94,.23,1.94,.51);
      drum(p,bronze,0,3,0,.16,5.44);
      for(const y of [.63,4.8,7.13])ball(p,gold,0,y,0,.33,.48,.33);
      const pleats=shared('pleats',()=>{
        const g=new T.CylinderGeometry(.76,1.29,2,72),a=g.attributes.position;
        for(let i=0;i<a.count;i++)if(Math.round(Math.atan2(a.getX(i),a.getZ(i))*72/tau)%2)
          a.setXYZ(i,.92*a.getX(i),a.getY(i),.92*a.getZ(i));
        g.computeVertexNormals();return g;
      });
      mesh(p,pleats,lightsOff?cloth(0xe2d5b8):glow,0,6,0,1,1,1);
      drum(p,bronze,0,5,0,2.59,.077);drum(p,bronze,0,7,0,1.53,.074);
    }else if(kind==='plant'){
      drum(p,0x9c6951,0,.99,0,1.51,1.86,1.51,1.39);
      drum(p,0xb37e60,0,1.91,0,2.26,.32);
      drum(p,walnut,0,2.08,0,1.97,.08);
      plant(group(p,0,2.1,0),1);
    }else if(kind==='rug'){
      box(p,finish(0xffffff,5),0,.048,0,w,.09,d);
      for(let n=-17;n<=17;n++)for(const i of [-1,1])box(p,trim,i*4.54,.05,n*.18,.29,.044,.075);
    }
    return p;
  }
  const plaster=finish(nocturne?0xd5ccd4:elf?0xf8f6e9:dwarf?0xb4b4b4:0xf0e4ce,7);
  // Origin at the plaster surface, positive z pointing into the room.
  function panel(g,len,height){
    if(nocturne)return stoneScreen(g,len,height,{box,oak,walnut,gold});
    if(yun)return cabinetWall(g,len,height,{box,oak,walnut,gold});
    if(elf){
      box(g,walnut,0,1.39,.059,len,2.788,.134);
      for(const [y,h,c] of [[.19,.371,oak],[.415,.086,gold],[2.664,.094,gold],[2.799,.125,oak],[height-.574,.127,gold],[height-.243,.471,walnut]])
        box(g,c,0,y,.128,len,h,.154);
      const n=Math.max(1,Math.round(len/3.612)),span=len/n;
      if(span<.87)return;
      for(let j=0;j<n;j++){
        const x=len*((j+.5)/n-.5);
        box(g,0x356f70,x,1.517,.159,span-.226,1.856,.086);
        box(g,0x4a8b81,x,1.532,.218,span-.413,1.676,.069);
        const size=Math.min(.68,span*.36);
        box(g,gold,x,1.523,.258,size,size,.054).rotation.z=.7854;
        box(g,walnut,x,1.523,.287,size*.811,size*.811,.055).rotation.z=.7854;
        ball(g,0x8fdfcb,x,1.523,.321,size*.364,size*.601,.11);
        for(const s of [-1,1])ball(g,cream,x+s*size*.687,1.526,.259,size*.208,.853,.109).rotation.z=-s*.426;
      }
      return;
    }
    if(dwarf){
      box(g,0x253345,0,1.64,.045,len,3.18,.15);
      for(const y of [.28,2.96,height-.51])box(g,0xc08947,0,y,.13,len,.19,.19);
      box(g,0x354758,0,height-.23,.06,len,.39,.22);
      const n=Math.max(1,Math.round(len/3.1));
      if(len<1)return;
      for(let i=0;i<n;i++){
        const x=len*((i+.5)/n-.5);
        box(g,0x53606a,x,1.62,.13,len/n-.18,2.29,.08);
        box(g,0x2c3946,x,1.62,.18,len/n-.34,2.14,.05);
        for(const [w,z,col] of [[.79,.22,0xc6853a],[.55,.25,0x195659]])
          box(g,col,x,1.62,z,Math.min(w,len/n*.6),Math.min(w,len/n*.6),.05).rotation.z=Math.PI/4;
      }
      return;
    }
    box(g,sage,0,1.45,0,len,2.9,.18);
    for(const [y,h,c,depth] of [[.22,.44,0x526253,.185],[.5,.12,0x91a08e,.15],[2.79,.15,0x56685d,.17],[2.96,.21,sage,.23],[3.11,.08,0xadb3a2,.13],[height-.69,.18,oak,.13],[height-.3,.6,walnut,.25]])
      box(g,c,0,y,depth/2-.01,len+.012,h,depth+.02);
    if(len<.7)return;
    const n=Math.max(1,Math.round(len/3.1));
    for(let j=0;j<n;j++){
      const x=len*((j+.5)/n-.5);
      box(g,0x586959,x,1.63,.095,len/n-.33,1.87,.04);
      box(g,0x8e998a,x,1.63,.12,len/n-.43,1.77,.04);
      box(g,sage,x,1.63,.14,len/n-.56,1.64,.04);
    }
  }
  function build(r,live=false,panes=[]){
    const inset=live?.53:0;
    const base=group(),walls=[],w=r.w-inset,d=r.d-inset,round=r.round;
    const tex=maps.floor(r),wood=new T.MeshLambertMaterial({map:tex});
    const floor=round?new T.CircleGeometry(r.w,64):new T.PlaneGeometry(r.w*2,r.d*2);
    // Siblings may share the same tiles. Let the last live shell release
    // their texture when a walk evicts the room or the editor switches it.
    floorUsers.set(tex,(floorUsers.get(tex)||0)+1);
    let released=false;
    function dispose(){
      if(released)return;
      released=true;
      wood.dispose();floor.dispose();
      const count=floorUsers.get(tex);
      if(count>1)floorUsers.set(tex,count-1);
      else if(count===1){
        floorUsers.delete(tex);cache.delete(tex.name);tex.dispose();
      }
    }
    const surface=mesh(base,floor,wood,0,0,0,1,1,1);surface.rotation.x=-Math.PI/2;
    if(!live)for(const [y,h,c,k] of [[-.78,1.42,walnut,.32],[-.32,.25,honey,.48],[-.12,.22,oak,.4]])
      (round?drum:box)(base,c,0,y,0,w*2+k,h,d*2+k);
    for(const f of r.hearths||[]){
      const g=group(base,f.x,0,f.z,f.a+Math.PI);
      const stone=finish(nocturne?0x95858a:elf?0xdfdfcd:dwarf?0x434c57:0xa78972,7);
      box(g,stone,0,.22,1.86,5.27,.42,2.88);
      box(g,0x231816,0,2.12,1,4.61,3.45,.45);
      for(let j=0;j<7;j++)for(let k=0;k<4;k++){
        const x=(k-1.5)*.82+(j%2?.16:-.16);
        box(g,finish(j%2?0x47312b:0x392823,7),x,.72+j*.46,1.26,.772,.417,.09);
      }
      if(dwarf)foundryPiece(T,'fireplace',false,g,shared,finish,mesh,glow);
      else{
        for(const side of [-1,1])for(let i=0;i<5;i++)box(g,stone,side*1.97,.69+i*.71,1.67,.9,.68,1.52);
        box(g,stone,0,4.13,1.67,4.89,.78,1.66);
        box(g,walnut,0,4.61,1.68,5.39,.27,2.05);
        box(g,plaster,0,6.19,1.42,3.95,2.94,1.27);
      }
      for(const s of [-1,1]){
        box(g,stone,2*s,.59,1.87,1.07,.28,1.54);
        box(g,stone,2*s,3.77,1.87,1.07,.22,1.54);
        box(g,bronze,1.7*s,4.35,2.58,.1,.09,.19);
        box(g,0x342320,.97*s,.74,2.64,.13,.64,.26);
        drum(g,bronze,.97*s,1.07,2.64,.18,.1);
      }
      box(g,honey,0,4.78,1.69,5.55,.11,2.13);
      box(g,walnut,0,4.38,2.52,4.96,.14,.15);
      box(g,0x37231f,0,.87,2.62,2.71,.08,.14);
      for(const x of [-1,1])box(g,0x41291e,0,.76,2+x*.28,2.69,.39,.43).rotation.z=.15*x;
      const tongue=shared('tongue',()=>{
        const shape=new T.SphereGeometry(.5,10,10),p=shape.attributes.position;
        for(let j=0;j<p.count;j++){
          const t=p.getY(j)+.5,r=(1-t)*1.37;
          p.setXYZ(j,p.getX(j)*r+.16*Math.sin(t*6.5)*t,p.getY(j),p.getZ(j)*r);
        }
        shape.computeVertexNormals();return shape;
      });
      for(let i=-3;i<=3;i++){
        const h=1.98-.31*Math.abs(i)+.33*Math.sin(i*2.28+.7);
        mesh(g,tongue,finish(elf?0x1db7cf:0xff6a19,8),i*.32,.79+h*.5,1.88,.75,h,.63).rotation.z=-.23*Math.sin(i*4.1);
        mesh(g,tongue,finish(elf?0xb1ffe5:0xffd567,8),i*.28,.79+h*.32,2.14,.45,h*.64,.52);
      }
      if(dwarf)continue;
      if(elf){
        for(const s of [-1,1]){
          box(g,gold,s*1.93,2.154,2.46,.173,2.994,.205);
          box(g,gold,s*1.122,4.867,2.483,.145,2.973,.134).rotation.z=s*.871;
          drum(g,bronze,s*2.192,5.105,1.946,.427,.704,.423,.733);
          ball(g,glow,s*2.192,5.686,1.947,.33,.604,.322);
        }
        mesh(g,shared('sunset',()=>new T.TorusGeometry(.863,.085,6,28)),gold,0,6.652,2.254,1,1,1);
        mesh(g,shared('opal',()=>new T.OctahedronGeometry(.5)),0x5bcabe,0,6.663,2.276,.803,1.387,.507);
        continue;
      }
      drum(g,bronze,-1.71,4.98,1.82,.46,.26);
      drum(g,cream,-1.71,5.37,1.82,.25,.64);
      mesh(g,tongue,finish(0xffc248,8),-1.71,5.82,1.82,.15,.35,.15);
      drum(g,bronze,1.54,5.04,1.88,.55,.62);
      drum(g,bronze,1.54,5.42,1.88,.31,.24);
      box(g,walnut,0,6.38,2.13,2.52,2.33,.18);
      box(g,0x726046,0,6.38,2.25,2.27,2.1,.09);
      box(g,0x39463d,0,6.38,2.32,2.13,1.93,.09);
      for(const k of [-1,1])box(g,bronze,k*.27,6.42,2.39,.18,1.18,.06).rotation.z=k*.49;
      ball(g,gold,0,6.95,2.4,.28,.28,.13);
    }
    const height=live?r.pose.form.wall-.18:10;
    const wall=(a,x,z)=>{
      const g=group(base,x,0,z,a+Math.PI);walls.push({a,g});return g;
    };
    const count=round?Math.max(20,Math.ceil(tau*w/3)):4;
    for(let i=0;i<count;i++){
      const angle=i*tau/count,len=round?2*w*Math.tan(Math.PI/count)+.09:2*(i%2?d:w)+.16;
      const g=wall(angle,w*Math.sin(angle),d*Math.cos(angle));
      box(g,plaster,0,height*.5,0,len,height,.48);
      if(r.part?.kind==='basement'){
        for(let j=0;j<Math.floor(height/1.16);j++){
          const blocks=Math.max(1,Math.ceil(len/2.9));
          for(let i=0;i<blocks+(j%2);i++){
            const left=Math.max(0,i-(j%2)*.5),right=Math.min(blocks,i+1-(j%2)*.5);
            box(g,finish((nocturne?[0x968895,0x908596,0x796f82,0x807889]:[0x91887f,0xbaa797,0xa69888,0xad9b8d])[(i*7+j*5)%4],7),len*((left+right)/blocks-1)/2,.59+1.16*j,.274,(right-left)*len/blocks-.046,1.096,.12);
          }
        }
      }else{
        const skin=group(g,0,0,.24);
        panel(skin,len,height);
        if(capital&&live&&r.pose.form.royal)heraldry(r,skin,i,len,height,{box,drum,cloth,glow});
      }
      if(r.part?.kind==='attic'){
        box(g,walnut,0,height-.6,.52,len,.43,.69);
        if(!round)for(const s of [-1,1])box(g,oak,s*(len/2-1.59),height-1.68,.53,.33,3.58,.43).rotation.z=s*.81;
      }
      if(!round||i%4===0)for(const s of round?[1]:[-1,1])
        box(g,oak,s*(len/2-.21),height*.5,.03,.65,height,.79);
    }
    function frame(a,x,z,door,width,curtains=false,scale=1){
      const mount=wall(a,x,z);
      const g=scale===1?mount:group(mount,0,0,.24*(1-scale));
      g.scale.z=scale;
      const y=door?3.82:5.99,h=door?7.6:4.75;
      box(g,walnut,0,y,.51,width+.53,h+.57,.31);
      box(g,door?oak:0xfff6d5,0,y,.71,width,h,.13);
      if(door){
        for(let j=-2;j<=2;j++)box(g,honey,j*width/5,y,.79,width/5-.055,h-.16,.13);
        for(const v of [1.24,6.42])box(g,oak,0,v,.89,width,.42,.14);
        ball(g,gold,width*.32,3.52,1.07,.51,.51,.49);
      }else{
        box(g,finish(0xffffff,6),0,y,.83,width-.21,h-.23,.11);
        box(g,oak,0,y,.94,.105,h,.16);
        for(const s of [-1,1]){
          box(g,oak,0,y+s*h/6,.94,width,.092,.17);
          box(g,oak,s*(width/2+.013),y,.88,.23,h+.34,.32);
          box(g,honey,s*(width/2-.115),y,1,.048,h,.086);
        }
        box(g,walnut,0,y-h/2-.16,.85,width+.77,.25,1.04);
        box(g,oak,0,y-h/2-.04,.85,width+.92,.13,1.12);
        box(g,oak,0,y+h/2+.12,.76,width+.64,.21,.59);
        if(curtains&&!dwarf&&!yun&&!nocturne){
          drum(g,bronze,0,y+h/2+.45,1.12,.085,width+1.75).rotation.z=Math.PI/2;
          for(const s of [-1,1]){
            ball(g,gold,s*(width/2+.9),y+h/2+.45,1.12,.19,.19,.19);
            for(let j=0;j<5;j++){
              const xx=s*(width/2-.18+j*.174);
              drum(g,cloth(j%2?0xd7c9ad:0xe9dbbf),xx,y+.27,1.135+.046*(j%2),.26,h+.31,.21,.79);
              drum(g,bronze,xx,y+h/2+.43,1.12,.086,.18);
            }
          }
        }
      }
    }
    if(!live)for(const gate of r.gates)frame(gate.angle,gate.x+Math.sin(gate.angle),gate.z+Math.cos(gate.angle),true,Math.min(5,w*.79));
    for(const pane of panes){
      const {w:span,h,centre:y,inset:t}=pane;
      const g=group(base,pane.localX,y,pane.localZ,pane.yaw+Math.PI);
      // These linings run through the thickness of both wall skins.
      g.userData.lining=true;
      for(const s of [-1,1]){
        box(g,walnut,s*(span/2+.10),0,-t/2+.06,.24,h+.46,t+.34);
        box(g,oak,s*(span/2+.10),0,.22,.32,h+.52,.21);
        box(g,honey,s*(span/2-.046),0,.24,.048,h,.09);
        box(g,oak,0,s*(h/2+.08),-t/2+.09,span+.46,.23,t+.37);
        box(g,walnut,0,s*h/6,-.1,span,.092,.13);
      }
      if(nocturne)tracery(g,span,h,box);
      else if(yun){
        const n=Math.max(2,Math.round(span/1.27));
        for(let i=1;i<n;i++)box(g,walnut,span*(i/n-.5),0,-.1,.085,h,.13);
        for(const s of [-1,1])box(g,walnut,0,h*.363*s,-.1,span,.119,.13);
      }else if(pane.split)box(g,oak,0,0,-.1,.12,h,.14);
      box(g,oak,0,-h/2-.15,.26,span+.68,.17,.53);
      box(g,walnut,0,h/2+.2,.17,span+.65,.16,.28);
    }
    if(!live)for(const {a,x,z,width,curtains,scale} of windowFrames(r))
      frame(a,x,z,false,width,curtains,scale);
    // Keep the newels and treads in the same local frame as the navigation
    // landings. In the cutaway, show a low threshold when a near wall hides.
    if(live){
      const roofColour=nocturne?(r.part?.kind==='basement'?0x62495e:0x715678):cream;
      const ceiling=mesh(base,floor,roofColour,0,height-.12,0,1,1,1);ceiling.rotation.x=Math.PI/2;
      if(nocturne)ribVault(r,base,height,w,d,{box,drum,group});
      return {base,ceiling,surface,tex,dispose};
    }
    for(const l of r.links||[]){
      const {angle:a,width:span,length:run,kind}=l;
      const path=group(base,l.x,0,l.z,a);
      if(kind==='pass'){
        const inset=l.frame.corridor?run/2-1.8:0;
        const port=wall(a,l.x-inset*Math.sin(a),l.z-inset*Math.cos(a));
        box(port,walnut,0,4,.52,span+.68,8.3,.56);
        box(port,0x28314a,0,3.8,.85,span,7.6,.13);
        if(portal&&l.frame.corridor){
          portal(port,r,span,true);
          for(const s of [-1,1])box(path,trim,.31*s,.23,-1.3,.87,.06,.19).rotation.y=.65*s;
          continue;
        }
        for(const sign of [-1,1]){
          box(port,honey,sign*(span/2+.12),3.91,.95,.29,7.9,.44);
          box(port,trim,sign*(span/2+.12),7.18,1,.51,.35,.54);
          box(port,oak,sign*(span/2+.12),.54,1,.54,1,.58);
        }
        for(let j=0;j<4;j++)box(port,0xb27e52,0,.15+j*.19,.95,span*(1-j*.13),.18,.12);
        box(port,honey,0,8.06,1,span+1.12,.39,.57);
        box(port,glow,0,8.04,1.36,.62,.62,.12).rotation.z=Math.PI/4;
        box(path,oak,0,.1,-.95,span+.4,.2,1.88);
        for(const sign of [-1,1])box(path,trim,.31*sign,.23,-1.3,.87,.06,.19).rotation.y=.65*sign;
        continue;
      }
      const up=kind==='up',steps=10,height=up?7.25:.28;
      box(path,walnut,0,.1,0,span+.32,.19,run+.08);
      for(let j=0;j<steps;j++){
        const z=((j+.5)/steps-.5)*run;
        const y=up?(j+1)*height/steps:.29-j*.009;
        const tint=up?oak:[honey,oak,0x844733,walnut,0x573331,0x482931,0x382532,0x302232,0x241d2e,0x1b1829][j];
        box(path,tint,0,y*.5,z,span,y,run/steps+.016);
        if(up)box(path,honey,0,y,z,span+.13,.13,run/steps+.11);
      }
      for(const s of [-1,1]){
        const x=s*span/2;
        for(const j of [0,.5,1]){
          const y=up?j*height:0,z=run*(j-.5);
          box(path,walnut,x,y+1.46,z,.25,2.92,.25);
          ball(path,gold,x,y+3,z,.43,.46,.43);
        }
        box(path,honey,x,2.73+(up?height/2:0),0,.32,.32,Math.hypot(run,up?height:0)+.28).rotation.x=up?-Math.atan2(height,run):0;
      }
      if(!up)box(path,honey,0,2.73,run/2,span+.25,.33,.31);
      else box(path,walnut,0,10.11,.22*run,span+.6,.13,run*.6);
    }
    const ceiling=box(base,cream,0,10.38,0,w*2+1,.4,d*2+1);ceiling.castShadow=false;
    return {base,show(angle,visit){
      ceiling.visible=visit;
      for(const {g,a} of walls)g.visible=visit||Math.cos(a-angle)<.025;
    },dispose};
  }
  function marker(p,valid){
    const [a,b]=bounds(p),g=group(null,p.x,.145,p.z);
    const mat=shared('mark'+valid,()=>new T.MeshBasicMaterial({color:valid?0xffec8a:0xff5447}));
    for(const s of [-1,1]){
      box(g,mat,s*(a+.07),0,0,.135,.07,2*b+.23);
      box(g,mat,0,0,s*(b+.07),2*a+.23,.07,.135);
    }
    return g;
  }
  return {piece,build,marker,box,group,maps,plaster,panel,portal,dispose(){
    for(const resource of cache.values())resource.dispose();
    cache.clear();floorUsers.clear();
    cube.dispose();sphere.dispose();plane.dispose();
  }};
}
