// Silverwood · geometry in the same local tangent frame as editable walls.
import {silverspire} from './silverspire-data.js';
export const IVORY=16.12,GOLD=16.22,INK=16.32,LEAF=16.42,STAR=16.54,PALE=16.65,GLAZE=16.76,IRIS=16.86;
const tau=Math.PI*2, mix=(a,b,t)=>a+(b-a)*t;
function normal([a,b,c,d]){
  const u=b.map((n,i)=>n-a[i]),v=d.map((n,i)=>n-a[i]);
  return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
}
export function inlay(name,place,panel,spin=0){
  const [points,faces]=silverspire[name];
  const verts=points.map(p=>place(...p));
  for(const [kind,a,b,c,d] of faces)panel(kind,[verts[a],verts[b],verts[c],verts[d]],0,spin);
}
export function mount(name,place,face,meta={}){
  inlay(name,place,(kind,v)=>face(kind,v,normal(v),0,null,meta));
}
// Keep the walking attic envelope linear. Else a concave spire rises from
// broad flared eaves. Dormers use this same inverse profile.
export const curvedRoof=f=>f.roof>3.5&&!f.parts?.some(p=>p.kind==='attic');
export const roofInset=(f,t)=>!curvedRoof(f)?t:f.royal==='dome'?1-Math.sqrt(Math.max(0,1-t*t)):t+.68*t*(1-t);
export function tier(eave,end,f,t){
  const u=roofInset(f,t);
  return eave.map(([x,y,z],i)=>[mix(x,end[i][0],u),y+f.roof*t,mix(z,end[i][2],u)]);
}
export function leafVault(f,eave,end,face){
  const round=f.type==='round',n=eave.length,steps=Math.max(4,Math.min(19,Math.ceil(f.roof/1.56)));
  const peak=end[0][1], rows=Array.from({length:steps+1},(_,i)=>tier(eave,end,f,i/steps));
  const s=Math.min(1,f.roof/9,Math.min(f.w,f.d)/7);
  const put=(k,v,t=0,meta=null,uv=null)=>face(k,v,normal(v),t,uv,meta);
  const skin=(p,h,d)=>[p[0]*(1+d/(f.w+1.15)),p[1]+h,p[2]*(1+d/(f.d+1.15))];
  let offset=0;
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    const length=Math.hypot(eave[j][0]-eave[i][0],eave[j][2]-eave[i][2]);
    const meta={roofSide:i};
    const a=eave[i],b=eave[j];
    // Projecting soffit, warm fascia, a pair of polished edges.
    for(const [material,lo,hi,d] of [[INK,-.72,.03,0],[GOLD,-.69,-.52,.035],[PALE,-.18,.115,.055]]){
      put(material,[skin(a,lo,d),skin(b,lo,d),skin(b,hi,d),skin(a,hi,d)],0,meta);
    }
    put(INK,[skin(a,-.7,0),skin(a,-.7,-1.7),skin(b,-.7,-1.7),skin(b,-.7,0)],-.1,meta);
    let dist=0;
    for(let k=0;k<steps;k++){
      const row=rows[k],next=rows[k+1],x=row[i],y=row[j],z=next[j],w=next[i];
      const along=dist+Math.hypot(x[0]-w[0],x[1]-w[1],x[2]-w[2]);
      const width=p=>Math.hypot(p[i][0]-p[j][0],p[i][2]-p[j][2]);
      const center=offset+length/2,low=width(row)*.5,high=width(next)*.5;
      // The lip overlaps the lower course. Keep roofSide for picking and
      // kind 14 for the shared flashing/clipping code.
      const lip=k===0?0:Math.min(.109,.037*low+.025,f.roof/50);
      put(14,[skin(x,0,lip),skin(y,0,lip),z,w],.032*Math.sin(k*1.69),meta,
        [[center-low,dist],[center+low,dist],[center+high,along],[center-high,along]]);
      if(lip>0)put(k===1||k===steps-2?GOLD:INK,[x,y,skin(y,0,lip),skin(x,0,lip)],-.04,meta);
      dist=along;
    }
    offset+=length;
    // Raised leaves running from eaves to finial. Each ridge has a central
    // edge, two sloped faces and a cast leaf at the tip.
    if(!round||!(i%4)){
      const len=Math.hypot(a[0],a[2]),nx=a[0]/len,nz=a[2]/len;
      const rib=(k,u)=>{
        const [x,y,z]=rows[k][i];
        const rad=.19+.26*(1-k/steps);
        return [x+u*rad*nz+.13*nx,y+(u?.10:.36),z-u*rad*nx+.13*nz];
      };
      for(let k=0;k<steps;k++)for(let h=-1;h<1;h++)
        put(h===-1?GOLD:PALE,[rib(k,h),rib(k,h+1),rib(k+1,h+1),rib(k+1,h)],.06,meta);
      if(s>.25&&(!round||i%8===0))mount('crest',(x,y,z)=>[a[0]+s*(x*nz+z*nx),a[1]+s*(y+.49),a[2]+s*(-x*nx+z*nz)],face,meta);
    }
    const p=[0,peak,0];
    put(GLAZE,[end[i],end[j],p,p],.05,meta);
  }
  const span=round?0:Math.abs(end[0][2]);
  if(span>.02){
    const v=(x,z)=>[x,peak+.48-.98*Math.abs(x),z];
    for(const sign of [-1,1])put(GOLD,[v(0,-span),v(.57*sign,-span),v(.57*sign,span),v(0,span)]);
  }
  const size=s*(round?1.07:.77);
  if(size>.12)for(const z0 of span>1.77?[-span,span]:[0])
    mount('spire',(x,y,z)=>[x*size,peak+size*y,z0+size*z],face,{roofSide:z0<0?2:0});
}

// One sculpted shaft per corner, shared by adjacent walls. On a drum the
// capitals follow arc length. Their sockets stay clear of doors and panes.
export function arcade({L,idx,f,point,face,trim,clearBay,round,entries,doorWidth}){
  const n=round?Math.max(20,Math.ceil(L/2.6)):1;
  for(let j=0;j<n;j++){
    const l=j*L/n,r=(j+1)*L/n;
    trim(IVORY,l,r,f.wall-1.03,f.wall-.38,-.05,.45,.04);
    trim(GOLD,l,r,f.wall-.54,f.wall-.31,.41,.55,.1);
    if(!entries.some(t=>Math.abs((l+r)/2-t)<doorWidth+(r-l)/2+.46))
      trim(PALE,l,r,1.57,1.84,.055,.286,.07);
  }
  const count=round?Math.min(8,Math.max(4,2*Math.round(L/24))):1;
  const size=Math.min(.94,f.wall/13,Math.min(f.w,f.d)/6);
  for(let i=0;i<count;i++){
    const s=round?L*(i+.5)/count:0;
    if(!clearBay(s,f.wall*.38,.77)||!clearBay(s,f.wall*.73,.77))continue;
    if(f.windows?.some(w=>w.surface==='wall'&&w.side===idx&&Math.abs(w.u*L-s)<2.98))continue;
    if(f.parts?.some(p=>p.side===idx&&Math.abs(p.u*L-s)<4))continue;
    mount('column',(x,y,z)=>point(s+size*x,-.19+y*(f.wall-.07)*.1,.22+size*z),face);
  }
  // Pendant tracery appears on free bays, always above head height.
  if(f.wall>11){
    const n=round?count:Math.max(1,Math.round(L/11));
    for(let i=0;i<n;i++){
      const s=round?L*i/n:L*(i+.5)/n;
      if(!clearBay(s,f.wall-2.3,1.33)||f.parts?.some(p=>p.side===idx&&Math.abs(p.u*L-s)<4))continue;
      for(const sign of [-1,1]){
        let last;
        for(let k=0;k<=5;k++){
          const t=k/5, u=s+sign*(.055+2.25*t*t),y=f.wall-3.04+2.18*t;
          const here=[point(u,y,.32),point(u+sign*.22,y,.33)];
          if(last){
            const v=[last[0],last[1],here[1],here[0]];
            face(PALE,v,normal(v),0);
          }
          last=here;
        }
      }
      const v=[point(s-.23,f.wall-2.17,.35),point(s,f.wall-2.7,.39),point(s+.23,f.wall-2.17,.35),point(s,f.wall-1.4,.45)];
      face(STAR,v,normal(v));
    }
  }
}

// Tangent coordinates let the crown wrap across a round tower's seam.
export function archTrim(point,face,s,width,spring,rise,depth,thickness=.19){
  for(const sign of [-1,1]){
    let prev;
    for(let k=0;k<=7;k++){
      const t=k/7, u=sign*width*(1-t*t),v=spring+rise*(t*.88+.12*t*t);
      const levels=[point(s+u,v,depth),point(s+u*(1+thickness/width),v+t*thickness,depth+.2),
                    point(s+u*(1+thickness*2/width),v+t*thickness*2,depth-.03)];
      if(prev)for(let h=0;h<2;h++){
        const q=[prev[h],prev[h+1],levels[h+1],levels[h]];
        face(h?PALE:GOLD,q,normal(q),.035);
      }
      prev=levels;
    }
  }
}
