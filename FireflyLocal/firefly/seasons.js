// The calendar follows whole island days. Moving the hour slider does not
// advance the date. Manual selection holds one season without stopping time.
export const seasons=['spring','summer','autumn','winter'];
export const labels=['春','夏','秋','冬'];
const clamp=x=>Math.min(1,Math.max(0,x));
const toward=(a,b,k)=>Math.max(a-k,Math.min(a+k,b));
export function calendar(state){
  const day=Math.floor(state.minutes/1440);
  const days=[1,3,7].includes(state.daysPerSeason)?state.daysPerSeason:3;
  const elapsed=Math.max(0,day-(state.yearStart??0));
  const fixed=seasons.indexOf(state.season);
  const index=fixed<0?Math.floor(elapsed/days)%4:fixed;
  return {index,name:seasons[index],day:elapsed%days+1,days,auto:fixed<0};
}
// A negative rank marks evergreen foliage. Adjacent sprays in a crown
// share part of their timing but peel away over several gusts.
export function leafRank(tree,pad){
  if(tree.kind!=='blossom')return -1;
  const [x,y,z]=pad.centre;
  const phase=Math.sin(x*12.9898+y*3.71+z*78.233)*43758.545;
  const seed=pad.seed??0;
  return .55*(phase-Math.floor(phase))+.45*(seed-Math.floor(seed));
}
function shedTarget(state,date){
  if(date.index===3)return 1;
  if(date.index!==2)return 0;
  if(!date.auto)return .72;
  const fraction=(date.day-1+(state.minutes%1440)/1440)/date.days;
  return Math.min(1,.26+.78*fraction);
}
export function seasonState(state){
  const date=calendar(state),{index}=date;
  return {weights:seasons.map((_,i)=>+(i===index)),
    snow:clamp(Number.isFinite(state.snow)?state.snow:index===3?.57:0),
    ice:clamp(Number.isFinite(state.ice)?state.ice:index===3?.45:0),
    shed:clamp(Number.isFinite(state.shed)?state.shed:shedTarget(state,date)),
    litter:clamp(Number.isFinite(state.litter)?state.litter:index===2?.25:0)};
}
export function evolve(s,state,dt,precipitation,daylight,dwarf){
  const date=calendar(state),i=date.index;
  const time=Math.min(2,Math.max(0,dt));
  const blend=1-Math.exp(-time*1.32);
  s.weights.forEach((w,k)=>s.weights[k]=w+((i===k?1:0)-w)*blend);
  const temperature=[12,26,11,-6][i]+(daylight-1)*6-precipitation*2-(dwarf?2:0);
  const frost=i===3;
  // Real time lets a player inspect the transition with the clock paused.
  // At the fastest speed there is still time to freeze before the next season.
  const step=time*(state.paused?1:1+Math.min(2,state.speed/30));
  const melt=step*(.04+Math.max(0,temperature)*.003+precipitation*.036);
  s.snow=toward(s.snow,frost?Math.max(.68,s.snow,precipitation):0,
    frost?step*(.069+.068*precipitation):melt);
  s.ice=dwarf?0:toward(s.ice,frost?1:0,frost?step*.082:melt*.81);
  const target=shedTarget(state,date);
  s.shed=toward(s.shed,target,step*(i===2?.042:frost?.153:.13));
  s.litter=toward(s.litter,i===2?Math.min(1,s.shed*1.45):0,step*(i===2?.055:frost?.018:.084));
  return {...date,temperature:Math.round(temperature),snow:s.snow,ice:s.ice,litter:s.litter,shed:s.shed};
}
export function seasonUniforms(T){
  return {uSeasons:{value:new T.Vector4(1,0,0,0)},uShed:{value:0},uSnow:{value:0},uFreeze:{value:0}};
}
