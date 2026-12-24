import assert from 'node:assert/strict';
import {shoreDistance} from '../firefly/shore-distance.js';
function reference(x,z,p){
 let d=Infinity,inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[j],[u,v]=p[i],dx=u-a,dz=v-b;
  if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)inside=!inside;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  d=Math.min(d,Math.hypot(x-a-dx*t,z-b-dz*t));
 }
 return inside?d:-d;
}
let seed=21606;
function r(){return(seed=seed*16807%2147483647)/2147483647}
for(const p of [[[0,0],[0,0],[75,0],[75,90],[56,27],[43,89],[0,90]],
  Array.from({length:391},(_,i)=>{const a=i*2*Math.PI/391,q=185+24*Math.sin(7*a)+r()*11;return [280+q*Math.cos(a),220+q*Math.sin(a)]})]){
 const d=shoreDistance(p);
 const test=(x,z)=>assert(Math.abs(d(x,z)-reference(x,z,p))<1e-9);
 for(const [x,z] of p){test(x,z);test(x+1e-6,z-1e-6)}
 for(let i=0;i<2000;i++)test(r()*810-130,r()*711-85);
 for(let z=0;z<480;z+=39)for(let x=-110;x<640;x+=3.7)test(x,z);
}
console.log('Exact shoreline distance verified at vertices, inlets, long edges, duplicate points and random positions.');
