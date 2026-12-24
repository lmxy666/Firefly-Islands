// Build the inner canopy separately so changing its density never shifts the
// garden generator's random sequence (including when replaying an old garden).
export function addPineBoughs(pads, trunk, height, look, branches) {
  const phase = trunk.heading;
  const fullness = Math.max(0, Math.min(1, look.fullness ?? .7));
  // Keep the painterly needle clusters as highlights at the ends of real limbs.
  // Lay shadowed, drooping sprays along those limbs to connect them to the crown.
  for (const pad of pads) { pad.width*=.72; pad.length*=.78; }
  for (const limb of branches) {
    if(limb.depth!==1||!limb.ring||limb.broken)continue;
    const path=limb.path;
    for(const t of [.42,.72,.91]){
      const k=Math.min(path.length-1,Math.max(1,Math.round(t*(path.length-1))));
      const base=path[k],heading=Math.atan2(base[2]-path[0][2],base[0]-path[0][0]);
      for(const sign of [-1,1]){
        const a=heading+sign*.60, length=height*(.056+.047*fullness)*(1.1-.24*t);
        pads.push({base,along:[.96*Math.cos(a),-.28,.96*Math.sin(a)],side:[-Math.sin(a),0,Math.cos(a)],
          length,width:length*.64,centre:[base[0],base[1]-length*.68,base[2]],bone:limb.ring[k].index,
          variant:7,flip:sign>0,seed:t,curl:-.17,relief:.84,ao:.88,youth:.48,sun:.58,hue:.018});
      }
    }
  }
  const tiers = 6 + Math.round(fullness * 4);
  for (let row = 0; row < tiers; row++) {
    const u = row / (tiers - 1);
    const level = .245 + u * .738;
    const radius = height * (.048 + .218 * (1 - u) ** .78) * (.72 + .35 * fullness);
    const count = Math.round(5 + (1 - u) * (2 + 4 * fullness));
    for (let j = 0; j < count; j++) {
      const seed = Math.sin(phase * 13 + row * 19.3 + j * 4.7);
      const angle = phase + row * 2.39996 + (j + seed * .12) * 2 * Math.PI / count;
      const origin = trunk.point(level + .012 * seed);
      for (const fork of [-1, 0, 1]) {
        const heading = angle + fork * (.29+.07*seed);
        const slope = -.30 + .63*u + seed*.13 - .14*Math.abs(fork);
        const horizontal = 1 / Math.hypot(1, slope);
        const length = radius * (1 + seed*.15) * (fork ? .73 : 1.07);
        const base = origin.map((v,i) => v + (i===1 ? -.08 : i===0 ? Math.cos(angle) : Math.sin(angle)) * radius * (fork ? .32 : .08));
        pads.push({
          base, along:[Math.cos(heading)*horizontal,slope*horizontal,Math.sin(heading)*horizontal],
          side:[-Math.sin(heading),.31*fork+.14*seed,Math.cos(heading)], length, width:length*(fork ? .68 : .63),
          centre:[base[0]+.25*length*Math.cos(heading),base[1]-.75*length,base[2]+.25*length*Math.sin(heading)], bone:-1,
          variant:7, flip:seed>0, seed:(seed+1)/2, curl:-.29+.16*u+.045*seed,
          ao:.81+.11*u+(fork ? .045 : 0), relief:.88, youth:.32+.28*u,
          sun:.45+.20*Math.cos(heading+1.3), hue:.018+seed*.036,
          tone:look.tone==='forest' && (j+row)%4===0 ? 'fir' : look.tone
        });
      }
    }
  }
}

// Paired, overlapping needle fans keep a legible serrated silhouette at island scale.
export function firSpray() {
  const strokes = [];
  function stroke(a,b,width,tone,shade,bend=0) {
    strokes.push({a,b,m:[(a[0]+b[0])*.5+bend,(a[1]+b[1])*.5+.025],width,tone,shade,power:.63});
  }
  stroke([.5,.015],[.51,.98],.035,.79,.48);
  for(let i=0;i<13;i++) for(const sign of [-1,1]) {
    const jitter=Math.sin(i*24.7+sign*3.73);
    const u=i/13, y=.036+u*.855+.014*jitter, centre=.5+.018*Math.sin(5*y);
    const span=(.26+.19*Math.sin(Math.PI*(u+.12)))*(1-u*.64)*(1+.12*jitter);
    const tip=[centre+sign*span,y+.105+.066*(1-u)+.034*jitter];
    // Carry the value of a whole branchlet in green, so the mip chain
    // preserves overlapping sprays after the finest needles disappear.
    const light=.49+.21*jitter+.09*sign+.13*u;
    stroke([centre,y],tip,.038+.012*(1-u),.75+.18*u,light-.11,sign*.028);
    for(let j=1;j<=6;j++){
      const t=j/7, x=centre+sign*span*t, z=y+(tip[1]-y)*t;
      const tuft=.082+.024*Math.sin(j*9.8+i);
      stroke([x,z],[x+sign*tuft*.73,z+tuft*(1-u*.4)],.020,.81+.17*t,light+.10);
      stroke([x,z],[x+sign*tuft,z+tuft*.20],.015,.74+.18*t,light-.06);
    }
  }
  return strokes;
}
