// Traditional garden wall. Track the continuous route across editing and
// hill grades, with a tiled ridge, stone footing and round portal over paths.
const plaster={kind:17.29,facade:[.955,.886,.747]},slate={kind:17.05,facade:[.106,.223,.26]},
  tile={kind:17.05,facade:[.18,.354,.344]},ash={kind:17.29,facade:[.538,.527,.528]},
  rock={kind:17.29,facade:[.67,.66,.635]},red={kind:17.13,facade:[.65,.188,.102]},
  ebony={kind:17.13,facade:[.358,.122,.083]},gilt={kind:17.21,facade:[.922,.613,.184]};
const {abs,sqrt,max,min,round}=Math,flat=y=>()=>y;

export function gardenWall({face,segment,straight,point,ground,stone,height,left,right,k,bays,road}){
  const w=right-left,top=road?max(9.2,height):height;
  const pos=(s,d,y)=>{
    const [x,z]=straight(s,d);
    return [x,ground(x,z)+y,z];
  };
  const box=(l,r,d,a,b,mat)=>segment(straight,l,r,d,flat(a),flat(b),mat,0);
  const pillar=(s,h)=>{
    box(s-.57,s+.57,.59,-.42,h,red);
    box(s-.72,s+.72,.74,-.4,.67,rock);
    box(s-.683,s+.683,.68,h-.47,h-.28,gilt);
    box(s-.68,s+.68,.7,h-.11,h+.19,ebony);
    box(s-.421,s+.421,.43,h+.19,h+.57,gilt);
  };
  function ridge(h,flare){
    // Two sweeps across the pitch of the hipped cap. Raised edge bands
    // catch the light from below as well as from the city camera.
    const width=stone?1.5:1.28;
    const cuts=max(2,round(w/.93));
    const lift=s=>flare?.75*abs((s-left)/w*2-1)**4:0;
    const panel=(s,side,d)=>pos(s,width*side*d,h+.62-.87*d+.235*d*d+lift(s));
    for(let r=0;r<cuts;r++){
      const a=left+w*r/cuts,b=left+w*(r+1)/cuts;
      for(const side of [-1,1]){
        const mat=r%2?slate:tile;
        face(mat,[panel(a,side,0),panel(a,side,1),panel(b,side,1),panel(b,side,0)],0);
        face(mat,[panel(a,side,1),pos(a,width*side,h-.26+lift(a)),
          pos(b,width*side,h-.26+lift(b)),panel(b,side,1)],-.064);
      }
      if(flare)segment(straight,a,b,.237,s=>h+.52+lift(s),s=>h+.85+lift(s),slate,.07);
    }
    for(const s of [left,right])for(const d of [1,-1])
      face(slate,[pos(s,0,h-.21),pos(s,d*width,h-.26+lift(s)),panel(s,d,1),panel(s,d,0)]);
    box(left,right,1.16,h-.52,h-.13,ebony);
    box(left,right,1.12,h-.182,h+.113,tile);
    if(!flare)box(left,right,.23,h+.54,h+.84,slate);
  }
  if(!stone){
    if(!k)pillar(left,road?top:height);
    pillar(right,road?top:height);
    if(road){
      box(left,right,.66,top-.89,top,red);
      box(left,right,.67,top-.87,top-.67,gilt);
      ridge(top,true);
    }else{
      for(const t of [.2,.73]){
        box(left,right,.35,t*height-.215,t*height+.215,red);
        if(t>.5)box(left,right,.41,t*height+.21,t*height+.31,gilt);
      }
      const n=max(2,round(w/1.58));
      for(let i=1;i<n;i++){
        const a=left+w*i/n;
        box(a-.1,a+.1,.132,height*.2,height*.73,i%2?red:ebony);
      }
    }
    return;
  }
  if(road){
    const centre=top*.392,radius=top*.422;
    const dy=s=>radius*sqrt(max(0,1-((2*s-left-right)/w)**2));
    const lower=s=>max(-.16,centre-dy(s)),upper=s=>centre+dy(s);
    // Build the facing as an elliptical annulus. A fixed vertical offset
    // leaves the sides paper thin and puts the plaster return at exactly
    // the same depth as the ceramic intrados, especially on a steep slope.
    const half=w*.5,mid=left+half,n=max(18,round(w/.64));
    const border=min(.53,w*.13),toe=min(.14,border/3);
    for(let i=0;i<n;i++){
      const a=mid-half*Math.cos(Math.PI*i/n),b=mid-half*Math.cos(Math.PI*(i+1)/n);
      segment(point,a,b,1,s=>upper(s)+toe,flat(top-.27),plaster,0);
      if(lower(a)>-.1||lower(b)>-.1)
        segment(point,a,b,1,flat(-.62),s=>lower(s)-toe,plaster,0);
    }
    function arc(i,side,band=0){
      const t=i*Math.PI/n;
      return pos(mid-(half+band-toe)*Math.cos(t),side,centre+(radius+band)*Math.sin(t));
    }
    for(let i=-n;i<n;i++){
      const j=i+1;
      if(i<0&&
        centre+radius*Math.max(Math.sin(i*Math.PI/n),Math.sin(j*Math.PI/n))<-.19)continue;
      const tone=.027*(i%3);
      face(slate,[arc(i,-1.15),arc(j,-1.15),arc(j,1.15),arc(i,1.15)],tone);
      for(const d of [-1,1]){
        const a=d*1.15,b=d*1.18;
        face(slate,[arc(i,a),arc(j,a),arc(j,a,border),arc(i,a,border)],tone);
        face(slate,[arc(i,a,border),arc(j,a,border),arc(j,.91*d,border),arc(i,.91*d,border)],tone);
        face(tile,[arc(i,b,border*.66),arc(i,b,border*.86),arc(j,b,border*.86),arc(j,b,border*.66)],tone);
      }
    }
    ridge(top,false);
  }else{
    box(left,right,1,-.61,top-.28,plaster);
    box(left,right,1.088,-.55,min(1.25,top*.23),ash);
    box(left,right,1.148,min(1.22,top*.2),min(1.43,top*.26),rock);
    box(left,right,1.052,top-.93,top-.72,ash);
    if(!k||k%6===0)box(left-.27,left+.27,1.11,-.55,top-.42,rock);
    if(k===bays-1)box(right-.27,right+.27,1.11,-.55,top-.42,rock);
    ridge(top,false);
  }
}
