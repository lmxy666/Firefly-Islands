// The same measurements define the timber frames, roof ridges and the
// flight envelope. A roof attachment replaces the ordinary roof in a save.
export const spires={
  spire:{tiers:3,wall:6.62},
  watch:{tiers:2,wall:7.7},
  belfry:{tiers:1,wall:10.73}
};
export const shortRoof=2.16,topRoof=4.14,finial=2.64,overlap=.61;
export const accessoryScale=[.75,1,1.28];
export function palaceRise(form){
  if(!form)return 0;
  let rise=form.roof||0;
  if(!form.parts?.length)return rise;
  for(const item of form.parts){
    const tower=spires[item.kind];
    if(tower){
      const s=Math.min(form.d,form.w)*.45*(accessoryScale[item.size]||1)/5;
      rise=Math.max(rise,.18+(tower.tiers*tower.wall+(tower.tiers-1)*shortRoof*overlap+topRoof+finial)*s);
    }else if(item.kind==='attic')rise=Math.max(rise,14);
    else if(item.kind==='garden')rise=Math.max(rise,5);
    else if(item.kind==='chimney'||item.kind==='fireplace')rise=Math.max(rise,.65*(form.roof||0)+7.36);
  }
  return rise;
}
