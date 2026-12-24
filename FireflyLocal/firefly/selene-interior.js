// The wall at the head of a hall carries the same celestial motif as its
// roof. These shallow reliefs are children of the wall: normal door, pane
// and passage cuts therefore continue through the cloth and metalwork.
const {cos,sin,PI,hypot,min}=Math;
const blue=0x163b58,teal=0x146363,moss=0x266149,ivory=0xf6e6bd,brass=0xf0bf64;
export function heraldry(r,g,wall,length,height,{box,drum,cloth,glow}){
  const role=r.pose.form.royal;
  if(!['palace','wing','school','library'].includes(role)||length<22||height<13||r.round||r.part)return;
  const starhall=role==='palace',scholar=role==='school'||role==='library';
  const ink=scholar?blue:starhall?teal:moss;
  const h=height,y=h*.355,stretch=min(1.07,h/21,length/42);
  const line=(x,z,u,v,c,d=.17,k=.08)=>{
    box(g,c,(x+u)/2,(z+v)/2,d,hypot(u-x,v-z)+.022,k,.055).rotation.z=Math.atan2(v-z,u-x);
  };
  function circle(x,y,r,d,n,c,w){
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,b=2*PI*(i+1)/n;
      line(x+cos(a)*r,y+sin(a)*r,x+cos(b)*r,y+sin(b)*r,c,d,w);
    }
  }
  function rosette(x,y,r,z){
    for(let i=0;i<8;i++){
      const a=PI*i/4,k=r*(i%2?.64:1);
      const u=x+cos(a)*k,v=y+sin(a)*k;
      for(const side of [-1,1]){
        const t=a+side*PI/6;
        line(x+r*.283*cos(t),y+r*.283*sin(t),u,v,i%2?ivory:brass,z,r*.057);
      }
    }
    box(g,glow,x,y,z+.033,.362*r,.362*r,.081).rotation.z=PI/4;
  }
  // Narrow fan vault ribs at cornice height, clear of the stairs.
  for(const s of [-1,1]){
    const x=s*(length*.5-1.22),run=min(length*.23,8.5);
    box(g,ink,x,h*.5,.119,.53,h-.35,.21);
    for(const d of [-1,1])box(g,brass,x+d*.24,h*.5,.241,.082,h-.41,.076);
    const y=h*.66;
    for(let j=0;j<8;j++){
      const loc=t=>[x-s*run*(1-cos(t*PI/2)),y+(h-y-1.12)*sin(t*PI/2)];
      const [a,b]=loc(j/8),[u,v]=loc((j+1)/8);
      line(a,b,u,v,ink,.108,.408);line(a,b,u,v,brass,.188,.109);
    }
  }
  if(wall!==2)return;
  for(const s of [-1,1]){
    const x=length*.214*s,w=min(1.88,length*.038),top=h-1.93,bottom=h*.324;
    box(g,brass,x,top+.22,.157,w*2+.77,.23,.31);
    for(const q of [-1,1]){
      const xx=x+q*(w+.37);
      box(g,brass,xx,top+.22,.16,.42,.42,.22).rotation.z=PI/4;
    }
    box(g,cloth(ink),x,(bottom+top)*.5,.102,w*2,top-bottom,.109);
    box(g,cloth(ink),x,bottom,.098,w*1.414,w*1.414,.095).rotation.z=PI/4;
    for(const q of [-1,1]){
      const u=x+q*(w-.187);
      line(u,top,u,bottom,brass,.199,.104);
      line(u,bottom,x,bottom-w+.187,brass,.199,.104);
      line(u,bottom+1.8,x,bottom-w+1.98,ivory,.202,.068);
    }
    rosette(x,top-(top-bottom)*.38,w*.757,.205);
  }
  if(!starhall&&!scholar)return;
  const radius=3.05*stretch;
  drum(g,ink,0,y,.104,radius*2.07,.094).rotation.x=PI/2;
  circle(0,y,radius,.19,32,brass,.16);
  circle(0,y,radius*.73,.193,24,ivory,.071);
  rosette(0,y,radius*.95,.244);
  for(const side of [-1,1]){
    const pin=t=>[side*radius*1.39*(1-t*t*t),y+radius*(1.82*t-.67*(1-t)**3)];
    for(let j=0;j<10;j++){
      const [a,b]=pin(j/10),[u,v]=pin((j+1)/10);
      line(a,b,u,v,ink,.067,.245);line(a,b,u,v,brass,.144,.119);
    }
    for(let j=0;j<6;j++){
      const t=PI*(j+.5)/6,x=side*(radius+.43)*sin(t),z=y+(radius+.43)*cos(t);
      box(g,brass,x,z,.17,.248,.248,.128).rotation.z=PI/4;
    }
  }
}
