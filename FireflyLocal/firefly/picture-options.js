// Automatic mode sheds the costliest passes first. A manual choice wins
// until the player picks another preset or restores the current preset.
const key='cottage-picture-v1';
export const switches=[
  ['temporal','时域超分辨率','合并连续帧，重建细节'],
  ['motion','运动矢量补偿','转动视角时对齐边缘'],
  ['bounce','屏幕空间全局光照','让邻近表面反射色彩'],
  ['contact','接触阴影','加深物体与地面的接缝'],
  ['shafts','体积光','让阳光穿过云隙和树林']
];
export function cleanOptions(value){
  const output={};
  for(const [name] of switches)if(typeof value?.[name]==='boolean')output[name]=value[name];
  if(Number.isFinite(value?.detail))output.detail=Math.max(0,Math.min(100,value.detail));
  if([.5,.67,.8,.9,1].includes(value?.scale))output.scale=value.scale;
  return output;
}
export function readOptions(mode){
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved?.mode===mode)return cleanOptions(saved.options);
  }catch{}
  return {};
}
export function writeOptions(mode,options){
  try{localStorage.setItem(key,JSON.stringify({mode,options:cleanOptions(options)}));}catch{}
}
export function picture(mode,index,options){
  const tier=mode==='auto'?[3,2,1,0][index]:({low:0,medium:2,high:3})[mode]??2;
  return {temporal:tier>0,motion:true,bounce:tier>=2,contact:tier>=1,
    shafts:tier>=2,detail:[58,55,48,36][tier],tier,...options};
}
