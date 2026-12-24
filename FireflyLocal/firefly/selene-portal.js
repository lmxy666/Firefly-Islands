// Frame the real door, leaving its hinge, leaf, steps and walking plane
// untouched. The canopied portal is retired if the wall loses that entrance.
import {metal,stone,marble,limestone,lapis,patina,moon,pearl,gilt,brass,column} from './selene-craft.js';
const {PI,cos,sin,hypot,abs}=Math;
export function portico(g,terrain,house,door){
  const {x,y,z,nx,nz}=door;
  const large=house.form.royal==='palace',r=large?6.7:5.2,h=large?11:9.5,v=large?6.1:4.5;
  const p=(u,w,t,l)=>[x+nz*u+nx*t,y+w,z-nx*u+nz*t,l];
  const face=(ps,dye,k=stone,tone=0)=>g.face(ps.map(q=>q.slice(0,3)),dye,k,tone);
  const foot=s=>p(r*s,0,v);
  if([-1,1].some(s=>{
    const [u,,w]=foot(s);
    return abs(terrain.height(u,w)-y)>2.7||terrain.water.at(u,w)<1;
  }))return;
  const roof=(s,a,b,k=0)=>{
    const dip=3.8*a*(1-a);
    return p(s*(r+.57)*(1-a),h+6.51*a-dip+1.28*(1-b)+k,v*b+.58,0);
  };
  for(const s of [-1,1]){
    const [u,,w]=foot(s),pad=terrain.height(u,w);
    column(g,u,pad,w,h+y-pad,1.21);
    terrain.groveCrests.push([u,w,1.47]);
    g.tube([p(s*r,h-.74,v,.84),p(s*r,h+2,v,.69),p(s*r,h+5.63,v,.045)],brass,metal,7);
    g.gem(u,y+h+3.23,w,.54,2.41,moon);
    g.curl(p(s*r,.9,v,.42),p(s*(r+.4),h-1,v,.73),p(.37*s*r,h,v,.52),p(0,h+4.9,v,.42),marble,stone,6,14);
    g.curl(p(s*r,h*.34,v+.09,.18),p(.9*s*r,h-.22,v+.65,.164),p(.42*s*r,h-.62,v+.67,.225),p(0,h+4.42,v+.68,.084),gilt,metal,5,11);
    g.curl(p(s*r,h*.41,v,.46),p(s*r,h-1.4,v,.49),p(s*r,h-2,.65,.57),p(s*r,h+1,.47,.69),marble,stone);
    for(let k=0;k<10;k++){
      const a=k/10,b=(k+1)/10;
      face([roof(s,a,0),roof(s,b,0),roof(s,b,1),roof(s,a,1)],large?lapis:patina,stone,.038*(k%2));
      face([roof(s,a,1),roof(s,b,1),roof(s,b,1,-.55),roof(s,a,1,-.55)],gilt,metal);
      face([roof(s,a,1,-.55),roof(s,b,1,-.55),roof(s,b,0,-.55),roof(s,a,0,-.55)],limestone,stone);
      if(k%2===0)g.tube([roof(s,a,0,.04),roof(s,a,1,.04)].map(q=>[...q.slice(0,3),.11]),brass,metal,4);
    }
    g.tube([p(s*(r+.62),h+.095,v+.71,.16),p(s*(r+.62),h+1.39,.09,.16)],brass,metal,5);
    // Tall gold veins on each side of the inner lancet.
    for(const off of [0,.8])g.curl(
      p(s*(3.68+off),.07,.62,.38),p(s*(3.68+off),9,.52,.33),
      p(s*(3.93+off),8.8,.66,.36),p(0,12.22+off,.73,.19),off?marble:brass,off?stone:metal,6,9);
  }
  g.tube([p(0,h+8.1,.16,.34),p(0,h+6.61,v+.66,.34)],gilt,metal);
  const base=p(0,h+5.53,v+.91);
  g.tube(Array.from({length:29},(_,i)=>p(1.72*cos(i*PI/14),h+5.51+2.23*sin(i*PI/14),v+.89,.27)),brass,metal,5);
  g.gem(...base.slice(0,3),.84,4.11,pearl);
}
