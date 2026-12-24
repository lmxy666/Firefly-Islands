import {writeFileSync} from 'node:fs';
import {shapedRecord, buildHouse} from '../firefly/house-builder.js';
import {joinModels} from '../firefly/house-joins.js';
import {addPineBoughs} from '../firefly/pine-boughs.js';

// Export one immutable mesh set. Both renderers read the very same arrays.
const batches = new Map();
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
let seed=58217;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function tri(color,a,b,c,n=null) {
  let normal=unit(cross(sub(b,a),sub(c,a)));
  if(Math.hypot(...normal)<.1)return;
  if(n&&normal.reduce((s,v,i)=>s+v*n[i],0)<0){[b,c]=[c,b];normal=normal.map(x=>-x);}
  if(!batches.has(color))batches.set(color,{color,positions:[],normals:[]});
  const batch=batches.get(color);
  for(const p of [a,b,c]){
    batch.positions.push(...p.map(x=>+x.toFixed(3)));
    batch.normals.push(...(n||normal).map(x=>+x.toFixed(4)));
  }
}
const terrain={height:()=>0,trail:{at:(x,z)=>Math.abs(x+9)<3&&z>7?-1:10}};
const homes=[[-7,0,'square',10,9,14,11,.60],[6,3,'round',6.5,6.5,17.8,10,.045]].map(([x,z,type,w,d,wall,roof,crown],i)=>
  shapedRecord({x,z,yaw:0},{type,w,d,wall,roof,crown,windows:[{id:1,side:0,u:type==='round'?.07:.78,h:.54,surface:'wall'}]},i+1));
const materials=['77503c','a75a47','e5ceb0','87634e','e2cfae','ae957f','4d615c','f5ce82','a46c58','b6a791','528350','6c8293','a95f45'];
for(const [i,model] of joinModels(homes,homes.map((h,i)=>buildHouse(h,terrain,[homes[1-i]]))).entries()){
  for(const f of model.quads){
    const base=materials[f.kind]||'a26754';
    const shade=f.kind>=11?(i?['ab654c','ac7056','b6775d','995744']:['6d7994','737a99','8590a5','666e88'])[Math.abs(Math.round(f.tone*32))%4]:base;
    tri(shade,...f.points.slice(0,3),f.normal);tri(shade,f.points[0],f.points[2],f.points[3],f.normal);
  }
}
const tau=2*Math.PI, ring=[];
for(let i=0;i<76;i++){const a=i*tau/76,r=1+.027*Math.sin(5*a)+.022*Math.cos(9*a);ring.push([30*r*Math.cos(a),-.32,22*r*Math.sin(a)]);}
for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],lo=p=>[p[0]*.965,-3.2,p[2]*.965],rim=p=>[p[0]*1.01,-1.05,p[2]*1.01];
  tri('91a76d',[0,-.32,0],a,b,[0,1,0]);
  for(const [top,bot,col] of [[p=>p,rim,'88775b'],[rim,lo,['777987','747782','82818a'][i%3]]]){
    tri(col,top(a),top(b),bot(a));tri(col,bot(a),top(b),bot(b));
  }
}
for(let i=0;i<2700;i++){
  const x=(random()-.5)*60,z=(random()-.5)*44;
  if((x/29)**2+(z/21)**2>1||Math.abs(x+9)<3&&z>7)continue;
  const h=.38+random()*.65, col=['78915e','a9b97a','8ba066'][i%3];
  tri(col,[x-.13,-.3,z],[x+.13,-.3,z],[x+.17,h-.3,z+.09],[0,.92,.39]);
}
const px=15,pz=-5,H=29,pads=[];
const trunk={heading:.66,point:u=>[px+.6*u*u,H*u,pz]};
for(let i=0;i<10;i++){
  const at=j=>[px+.84*Math.cos(j*tau/10),-.3,pz+.84*Math.sin(j*tau/10)];
  tri('755847',at(i),[px+.5,H,pz],at(i+1));
}
addPineBoughs(pads,trunk,H,{fullness:1,tone:'forest'},[]);
for(const p of pads){
  const point=(u,v,y)=>p.base.map((x,i)=>x+p.along[i]*u*p.length+p.side[i]*v*p.width+(i===1?y:0));
  for(let j=0;j<7;j++){
    const t=j/7,k=(1-t)*.46+.085,col=['507754','476c50','688b5b','587f55'][Math.floor(p.seed*13+j/3)%4];
    for(const side of [-1,1]){
      const a=point(t,0,.26),b=point(t+.18,k*side,-.24),c=point(t+.32,0,-.24);
      tri(col,a,b,c,[.22*p.along[0],.97,.22*p.along[2]]);
    }
  }
}
const data={meshes:[...batches.values()],width:960,height:640,ortho:25,target:[0,10,0],eye:[36,37,68],sun:[-34,50,28]};
writeFileSync(new URL('./Unity/Assets/Resources/Island.json',import.meta.url),JSON.stringify(data));
console.log(data.meshes.length+' material batches, '+data.meshes.reduce((s,m)=>s+m.positions.length/9,0)+' triangles');
