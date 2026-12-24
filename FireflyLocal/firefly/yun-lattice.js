import {TIMBER,ROOF,GILT,red,umber,tile,gold,lapis,green} from './yun-timber.js';

// Local window coordinates are unrolled around the host wall. The caller
// maps every post and cap through the same curve as the selectable glass.
export function lattice({left,right,H,headroom,seams,depth,back,roof,strip,bow,panel}){
  const wood={kind:TIMBER,facade:umber},paint={kind:TIMBER,facade:red},
    dark={kind:TIMBER,facade:lapis},brass={kind:GILT,facade:gold},
    glaze={kind:ROOF,facade:tile},celadon={kind:TIMBER,facade:green};
  strip(wood,left-.19,right+.19,-.31,.105,depth-.51,depth+.52);
  strip(brass,left-.24,right+.24,-.18,-.09,depth+.355,depth+.55);
  strip(dark,left-.145,right+.145,H-.25,H+.21,depth-.18,depth+.49);
  for(const x of seams){
    strip(paint,x-.14,x+.14,.04,H+.03,depth-.18,depth+.267);
    strip(wood,x-.245,x+.245,H-.48,H-.215,depth+.1,depth+.41);
    strip(celadon,x-.345,x+.345,H-.319,H-.185,depth+.32,depth+.466);
    strip(brass,x-.075,x+.075,H-.56,H-.385,depth+.28,depth+.461);
  }
  const count=seams.length-1;
  // Remain just proud of the glass. At a distance the anti-aliased lattice
  // shader takes over the fine joinery between the real transoms.
  for(let i=0;i<count;i++){
    const a=seams[i],b=seams[i+1],m=(a+b)*.5;
    strip(wood,a,b,H*.708,H*.744,depth+.057,depth+.167);
    strip(wood,a,b,H*.189,H*.223,depth+.054,depth+.155);
    if(b-a>2.4)strip(wood,m-.061,m+.061,.14,H*.715,depth+.059,depth+.17);
  }
  if(!roof&&headroom<1.3)return;
  const n=4*count+2,w=right-left+1.28;
  const edge=(i,z,delta=0)=>{
    const u=i/n,x=left-.64+u*w;
    const d=depth+bow(x)+.96-z*(roof?depth-back+.96:depth+1.32);
    return [x,H+.297+Math.abs(u*2-1)**4*.404+z*z*.574+delta,d];
  };
  for(let i=0;i<n;i++){
    for(const d of [0,.5])panel(glaze,[edge(i,d),edge(i+1,d),edge(i+1,d+.5),edge(i,d+.5)],i%2?.04:0);
    panel(dark,[edge(i,0,-.188),edge(i+1,0,-.188),edge(i+1,0),edge(i,0)]);
    panel(brass,[edge(i,0,-.193),edge(i+1,0,-.193),edge(i+1,0,-.114),edge(i,0,-.114)]);
  }
  for(const i of [0,n])panel(wood,[edge(i,0),edge(i,1),edge(i,1,-.27),edge(i,0,-.189)]);
}
