import * as T from './three.js';
import {PI,TAU,sin,cos,max,min,hypot,abs,height,sm,bridge,channel,span,lava,radius,random,floor,weather} from './land.js';
import {defs} from './kit.js';
export const plan=[
 ['Gate',0,-9,0,1.34],['Spire',-7.65,-9,0,1.1],['Spire',7.65,-9,0,1.1],
 ['Watch',-11.56,-7],['Watch',11.56,-7],
 ['Rampart',-10,-5.2,-.17],['Rampart',-6.05,-5.4,-.04],['Rampart',5.98,-5.4,.04],['Rampart',9.95,-5.2,.17],
 ['Lodge',-18.6,-2.8,.57,1.04],['Tavern',-12.2,1.15,.22],['Lodge',-6.5,1.43,.06,.86],
 ['Lodge',-22.6,3.76,.8,.85],['Lodge',-17.3,5,.22,.78],['Tavern',-7.7,10,-.56,.87],
 ['Watch',-15.1,12.13,.32,.82],['Lodge',-1.3,14.68,-.51,.83],
 ['Lodge',4.76,13.99,-.33,.84],['Watch',-4.1,18,0,.8],['Watch',4.55,17.83,0,.8],
 ['Rampart',-7.62,17.2,-.25],['Rampart',8.1,16.36,.48],
 ['Foundry',13.63,-1.87,0,.75],['Foundry',20.65,4.97,-.32,1.05],['Foundry',6.38,4.37,-.28,.76],
 ['Stores',-9.39,3.7,.73,.92],['Stores',-5.3,11.36,-.64,.8],['Stores',-19.67,7.4,0,.8],
 ['Rune',-3.04,8.9,0,1.08],['Rune',0,-12.51,0,1.11],
 ['Watch',21.38,10,.55,.84],['Spire',-20,-8,.54,.76],
 ...[[-3.85,2.82],[3.85,2.82],[-3.84,-5.98],[3.84,-5.98],[-12.5,5.65],[-18,9.11],[-4,7.08],[1.2,11.13],
 [7.73,7.58],[7.73,10.92],[17.3,7.58],[17.3,10.92],[-2.23,18],[2.47,18]].map(([x,z])=>['Beacon',x,z,0,.86])
].map(([type,x,z,a=0,s=1],i)=>({type,x,z,a,s,id:'town'+i}));
export const route=[[-19,9],[-14,8.37],[-11.4,5.2],[-5,5.3],[0,6.1],[2.5,9.25],[7.5,9.25],[17.6,9.25],[18.8,8.6]];
const roads=[route,[[0,6.1],[0,-8.9]],[[0,6.1],[2,10],[1.65,12.2]],[[1.6,12],[-4.3,14.3],[-10,14],[-14,8.37]],[[0,18.6],[0,17],[-4.3,14.3]],[[-14,8.37],[-16,2],[-16,-1]],[[-16,2],[-20,6]]];
const roadPoints=[];
for(let road of roads)for(let i=1;i<road.length;i++){
 let [x,z]=road[i-1],[u,v]=road[i],n=Math.ceil(hypot(u-x,v-z)*1.6);
 for(let j=0;j<n;j++)roadPoints.push([x+(u-x)*j/n,z+(v-z)*j/n]);
}
export function border(p,x,z){
  const [_,w,d]=defs[p.type],dx=x-p.x,dz=z-p.z;
  return max(abs(dx*cos(p.a)-dz*sin(p.a))-w*p.s,abs(dx*sin(p.a)+dz*cos(p.a))-d*p.s);
}
export const mountain=(land,x,z)=>land.peaks.some(p=>hypot(x-p.x,z-p.z)<p.r+.6)||z<-4&&x>8.6&&z>-8.1||x>7.3&&x<20&&z>-6&&z<-.4||z<3&&z>-.5&&min(abs(x-8.7),abs(x-18.7))<1.32;
export function woods(land){
 const r=random(123),list=[];
 for(let i=0;i<2100;i++){
   let x=r()*76-38,z=r()*41-20.5,rho=radius(x,z);
   if(abs(x)>24&&rho<.87&&z>-5.5&&z<10)continue;
   if(rho>.952||rho<.71&&r()>.085||mountain(land,x,z)||lava(x,z)||bridge(x,z)||abs(x)<4.7||x>4&&x<19&&z<11&&z>-6)continue;
   if(plan.some(p=>border(p,x,z)<1.18)||roadPoints.some(([u,v])=>hypot(u-x,v-z)<2.18)||list.some(p=>hypot(p.x-x,p.z-z)<1.36))continue;
   let type=r()<.115?'Ore':'Pine',s=(.43+r()*.73)*(z>8?.74:1);
   list.push({x,z,type,s,a:r()*TAU,id:'wild'+i});
 }
 return list;
}
export function blocked(land,sites,x,z){
 const inForge=x>9.88&&x<17.47&&z>-3.54&&z<3.7;
 if(radius(x,z)>.953||!bridge(x,z)&&abs(x-channel(z))<span(z)+.4&&z>-.96||!inForge&&mountain(land,x,z))return true;
 if(z<3.44&&z>-4&&x>7.2&&x<20&&!inForge)return true;
 if(z<-9&&abs(x)<5.75&&(z<-13.69||abs(x)>4.14))return true;
 if(abs(x)>3.08&&abs(x)<3.83&&z<3.48&&z>-7.67)return true;
 if(abs(z-9.25)>1.2&&abs(z-9.25)<1.61&&abs(x-12.5)<4.9)return true;
 for(let p of sites){
   if(border(p,x,z)>.16)continue;
   if(p.type==='Gate'&&abs((x-p.x)*cos(p.a)-(z-p.z)*sin(p.a))<1.04*p.s)continue;
   return true;
 }
 return false;
}
export function structures(scene){
 const r=random(179),boxes=[],obj=new T.Object3D();
 const box=(x,y,z,w,h,d,color,a=0,tilt=0)=>{
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(tilt,a,0,'YXZ');obj.updateMatrix();boxes.push([obj.matrix.clone(),color]);
 };
 // Split steps follow the same slope as the player's feet.
 for(let i=0;i<25;i++){
   let z=3.1-i*.43,h=floor(0,z);
   for(let j=-2;j<=2;j++)box(j*1.29,h-.29,z,1.284,.64,.447,[0x8e8280,0xafa295,0x978f90][Math.floor(3*r())]);
   for(let a of [-1,1]){
     box(a*3.45,h-.14,z,.46,.96,.46,0x494553);
     box(a*3.45,h+.39,z,.49,.14,.45,i%4?0xd7dfdf:0xd89843);
   }
 }
 for(let i=0;i<29;i++){
   let x=7.5+i*10/28,h=floor(x,9.25);
   box(x,h-.22,9.25,.353,.47,3.05,i%3?0x846e65:0xab8a6e);
   for(let a of [-1,1]){
      let z=9.25+a*1.44;
      box(x,h-.36,z,.36,.68,.24,0x39343e);
      box(x,h+.76,z,.37,.106,.124,0xca914a);
      if(i%4===0){
        box(x,h+.34,z,.17,.9,.16,0x493842);
        box(x,h+.81,z,.242,.19,.21,0xefba5d);
        box(x,h-1,z,.26,1.5,.25,0x5e4c49);
      }
   }
 }
 for(let line of roads)for(let i=1;i<line.length;i++){
   let [x,z]=line[i-1],[u,v]=line[i],dx=u-x,dz=v-z,len=hypot(dx,dz),n=Math.ceil(len/.69),a=Math.atan2(dx,dz);
   for(let j=0;j<n;j++)for(let k=-1;k<=1;k++){
      const t=(j+.5)/n,U=x+dx*t+cos(a)*k*.72,V=z+dz*t-sin(a)*k*.72;
      if(bridge(U,V)||abs(U)<3.6&&V<3.32||plan.some(p=>border(p,U,V)<-.06))continue;
      box(U,height(U,V)-.078+r()*.018,V,.715,.29,len/n-.009,[0xaa9986,0xac9484,0x9e9292,0xb9a99b][Math.floor(r()*4)],a+.05*r());
   }
 }
 // Riveted gallery cut into the rock above the hearth.
 box(13.6,5.74,-1,9.7,.31,6.78,0x272739);
 for(let side of [-1,1]){
   for(let j=0;j<10;j++){
     box(13.6+2.86*side,.031,3.13-j*.751,2.52,.24,.74,0x464352);
     box(13.6+1.68*side,.154,3.13-j*.751,.089,.044,.716,0xcd8b37);
   }
   box(13.6+4.3*side,2.72,-1.23,.41,5.48,6.59,0x413848);
   for(let k=0;k<4;k++){
     let z=1.46-k*1.55;
     box(13.6+3.93*side,2.67,z,.33,5.52,.54,0x282530);
     box(13.6+3.73*side,2.5,z,.187,2.54,.158,0xc3802e);
     box(13.6+3.8*side,4.97,z,.8,.38,.94,0x905524);
   }
 }
 for(let j=0;j<10;j++)box(13.6,.16+j*.58,-4.1,9,.574,.65,0x413849);
 function band(x,y,z,w,h,d,col,a){
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,0,a);obj.updateMatrix();
   boxes.push([obj.matrix.clone(),col]);
 }
 for(let x of [10.82,16.38]){
   for(let i=0;i<12;i++){
     const a=i*PI/6;
     band(x+.88*sin(a),2.52+.88*cos(a),-3.63,.49,.21,.24,0xad693a,-a);
     band(x+1.075*sin(a),2.52+1.075*cos(a),-3.63,.24,.24,.24,0xb78148,-a);
     if(i%2===0)band(x+.47*sin(a),2.52+.47*cos(a),-3.56,.15,.85,.11,0x73625d,-a);
   }
   band(x,2.52,-3.51,.55,.55,.32,0xd09954,.785);
   band(x,2.52,-3.31,.29,.29,.19,0x453235,.785);
 }
 for(let a of [-1,1])for(let j=0;j<3;j++){
   box(13.6+4.37*a,2.53,-.3-j*1.45,.86,5,1.32,0x3c3845);
   box(13.6+4.37*a,4.81,-.3-j*1.45,1.24,.26,1.43,0xb98443);
 }
 for(let i=0;i<19;i++){
   let a=PI*(i+.5)/19,x=13.65+4.76*cos(a),h=3+2.95*sin(a);
   obj.position.set(x,h,2.46);obj.scale.set(.795,1.12,1.56);
   obj.rotation.set(0,0,Math.atan2(-2.95*cos(a),4.76*sin(a)));obj.updateMatrix();
   boxes.push([obj.matrix.clone(),i===9?0xb4884f:i%2?0x625d63:0x81716a]);
   obj.position.z+=.8;obj.scale.set(.53,.5,.1);obj.updateMatrix();boxes.push([obj.matrix.clone(),0x39313c]);
   obj.position.z+=.066;obj.scale.set(.29,.14,.09);obj.updateMatrix();boxes.push([obj.matrix.clone(),0xffab49]);
 }
 for(let x of [8.88,18.4]){
   box(x,1.61,2.43,1.13,3.25,1.59,0x39323d);
   for(let h of [.24,2.88])box(x,h,2.45,1.43,.34,1.79,0xb78249);
 }
 // Stone-lined treasury behind the upper gate, with an inlaid runner.
 box(0,6,-11.7,10.94,.12,5.94,0x4e484d);
 box(0,6.11,-11.7,3.06,.064,5.51,0x822526);
 box(0,12.35,-11.63,11.18,.48,5.17,0x353646);
 for(let a of [-1,1]){
   box(a*1.36,6.155,-11.7,.072,.04,5.28,0xdf9443);
   box(a*5.26,9,-11.7,.51,6,5.9,0x4e4857);
   for(let z of [-13.86,-11.95,-10.04]){
     box(a*4.68,9,z,.66,6,.6,0x353646);
     for(let h of [6.36,11.78])box(a*4.68,h,z,.89,.25,.87,0xc09345);
   }
 }
 for(let i=0;i<11;i++)box(i-5,9.13,-14.24,.998,6.3,.5,i%2?0x465165:0x373a48);
 for(let a of [-1,1]){
   for(let x of [1.75,3.68]){
     box(a*x,9.23,-13.95,.26,6,.21,0x232737);
     box(a*x,9.23,-13.82,.079,5.78,.09,0xc7954f);
   }
   box(a*2.74,9.28,-13.92,1.49,4.69,.12,0x952e30);
   for(let z of [7.65,9.38,11.11]){
     band(a*2.74,z,-13.83,.67,.67,.092,0xdba44b,PI/4);
     band(a*2.74,z,-13.76,.42,.42,.096,0x92282d,PI/4);
   }
 }
 for(let i=0;i<8;i++){
   const a=i*PI/4;
   band(1.37*sin(a),9.04+1.37*cos(a),-13.84,1.16,.18,.18,0xc89656,-a);
   band(.98*sin(a),9.04+.98*cos(a),-13.79,.09,.68,.21,0xc89656,-a);
 }
 for(let i=0;i<5;i++){
   box(0,12.53+i*.235,-11.33,10.61-i*1.02,.334,4.6-i*.56,i%2?0x9d6937:0x474457);
 }
 // Broken granite and snow at the treeline.
 for(let i=0;i<820;i++){
   const x=r()*61-30.5,z=r()*41-20.5,rho=radius(x,z);
   if(rho>.98||abs(x)<4||bridge(x,z)||lava(x,z)||plan.some(p=>border(p,x,z)<.5)||roadPoints.some(([u,v])=>hypot(u-x,v-z)<1.55))continue;
   let w=.09+(rho>.74?.67:.26)*r(),h=height(x,z);
   box(x,h-.12,z,w,w*.96,w*1.17,0x61677a,r()*6,r()*.52);
   if(w>.38)box(x,h+w*.41-.11,z,w*.88,.128,w*.98,0xe0f0fa,r()*6);
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),weather(new T.MeshStandardMaterial()),boxes.length);
 boxes.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
 mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);
}
export function town(scene,lib){
 const root=new T.Group();scene.add(root);
 const plinth=new T.BoxGeometry(),base=weather(new T.MeshStandardMaterial({vertexColors:false}));
 const brick=new T.Color();
 let gates=[],batches=[];
 function rebuild(list){
   root.clear();for(let m of batches)m.dispose();batches=[];gates=[];
   let courses=[];
   for(let type in defs){
     let sites=list.filter(p=>p.type===type);
     if(!sites.length)continue;
     let model=lib[type],m;
     if(type!=='Gate'){
        m=new T.InstancedMesh(model.geometry,model.material,sites.length);
        m.castShadow=m.receiveShadow=true;m.userData.sites=sites;
        root.add(m);batches.push(m);
     }
     sites.forEach((p,i)=>{
       const [_,w,d]=defs[type],s=p.s;
       let y=height(p.x,p.z),ob=new T.Object3D();
       if(!['Pine','Ore','Beacon','Gate','Stores'].includes(type)){
         let top=y,low=y;
         for(let a of [-1,0,1])for(let b of [-1,0,1]){
           let v=height(p.x+s*w*a*.86,p.z+s*d*b*.86);top=max(top,v);low=min(low,v);
         }
         y=min(y+.19,top);
         if(type==='Foundry')y=height(p.x,p.z);
         const width=type==='Rampart'?1.98:1.76;
         for(let row=0;row<Math.ceil((y-low+.24)/.356);row++){
           const foot=new T.Object3D();
           foot.scale.set(w*width*s+.045*(row%2),.349,d*1.73*s);
           foot.position.set(p.x,y-.165-.356*row,p.z);foot.rotation.y=p.a;foot.updateMatrix();
           courses.push({p,matrix:foot.matrix,color:row%2?0x4e4c59:0x645d66});
         }
       }
       if(type==='Gate'){
         ob=model.clone();ob.traverse(o=>o.userData.site=p);root.add(ob);gates.push(ob);
       }
       ob.position.set(p.x,y-(type==='Pine'?.23:0),p.z);
       ob.rotation.y=p.a;ob.scale.setScalar(s);ob.updateMatrix();
       if(m)m.setMatrixAt(i,ob.matrix);
     });
   }
   if(courses.length){
     let m=new T.InstancedMesh(plinth,base,courses.length);
     m.userData.sites=courses.map(c=>c.p);m.receiveShadow=true;
     courses.forEach(({matrix,color},i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,brick.set(color))});
     root.add(m);batches.push(m);
   }
 }
 return {root,rebuild,update(dt,eye,people){
   for(let gate of gates){
     const target=(eye&&eye.distanceTo(gate.position)<5)||people.some(p=>p.position.distanceTo(gate.position)<3.5)?1.55:0;
     for(let n of ['Left','Right']){
       let hinge=gate.getObjectByName(n);
       hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,n==='Left'?target:-target,6,dt);
     }
   }
 }};
}
