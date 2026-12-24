import {nocturne} from './night-map.js';
import {yun} from './yun-map.js';
import {dwarf} from './dwarf.js';
import {elf} from './elf.js';
// The IDs are stable in island saves. The forge has its own ordering and mesh codes.
const armour=[['stone','堡垒重甲'],['plaster','玄武岩垒'],['brick','铆铜壁'],['timber','锻钢立柱'],['lap','龙鳞叠甲'],['board','秘纹石板']];
const alloys=[['natural','原铸色','#657a90'],['honey','古金','#c08a45'],['rose','赤铁','#ab4234'],['sage','孔雀铜','#257b77'],['mist','寒银','#a2bfce'],['walnut','乌钢','#353549']];
const caps=[['copper','青铜脊'],['slate','精钢顶'],['clay','赤铜顶'],['plum','紫晶顶'],['cedar','熔金顶'],['auto','黑曜顶']];
// Keep save data independent of attribute indices. Missing finishes retain
// the original plaster, tower slate rule and the preset's hand-picked roofs.
const groveWalls=[['plaster','月白圣殿'],['brick','星纹玄石'],['stone','远古遗迹'],['timber','银木居所'],['lap','翡翠宫廷'],['board','霜晶墙']];
const grovePaint=[['natural','本色','#e7e6ce'],['honey','凝金','#f3c976'],['rose','樱霞','#efafbd'],['sage','嫩芽','#95ddbb'],['mist','月霜','#a2c8ed'],['walnut','暮星','#8774bf']];
const groveRoof=[['auto','孔雀青'],['clay','琥珀金'],['slate','月青蓝'],['copper','翡翠绿'],['plum','紫水晶'],['cedar','银叶白']];
const cloudWalls=[['plaster','粉墙'],['brick','青砖'],['stone','白石'],['timber','朱柱'],['lap','叠木'],['board','杉板']];
const cloudPaint=[['natural','素色','#ede5ce'],['honey','杏黄','#efbe7d'],['rose','绛红','#c9533c'],['sage','竹青','#9fbf98'],['mist','烟青','#9eaebc'],['walnut','檀木','#845548']];
const cloudRoofs=[['auto','黛青'],['clay','琉璃金'],['slate','鸦青'],['copper','孔雀绿'],['plum','紫檀'],['cedar','栗褐']];
const nightWalls=[['plaster','月白石'],['brick','焰红砖'],['stone','冷灰岩'],['timber','暮棕灰泥'],['lap','酒红岩'],['board','灰榆木']];
const nightPaint=[['natural','原色','#aea2b7'],['honey','鎏金','#deab62'],['rose','红绒','#ad304c'],['sage','湖碧','#578a8e'],['mist','月蓝','#8496d4'],['walnut','炭黑','#393348']];
const nightRoofs=[['auto','黑曜顶'],['clay','赤瓦'],['slate','靛蓝板岩'],['copper','蓝铜'],['plum','蔷薇红'],['cedar','紫檀']];
export const walls=nocturne?nightWalls:yun?cloudWalls:elf?groveWalls:dwarf?armour:[['plaster','灰泥'],['brick','红砖'],['stone','石砌'],['timber','木骨架'],['lap','横木板'],['board','竖木板']];
export const paints=nocturne?nightPaint:yun?cloudPaint:elf?grovePaint:dwarf?alloys:[['natural','本色','#ead4b4'],['honey','麦黄','#e6b065'],['rose','陶粉','#d48c7b'],['sage','鼠尾草','#93ac80'],['mist','雾蓝','#85a5b5'],['walnut','胡桃','#876054']];
export const roofs=nocturne?nightRoofs:yun?cloudRoofs:elf?groveRoof:dwarf?caps:[['auto','原样'],['clay','陶瓦'],['slate','青石瓦'],['copper','铜绿瓦'],['plum','紫釉瓦'],['cedar','木瓦']];
const index=(items,name)=>Math.max(0,items.findIndex(([key])=>key===name));
export function finishCodes(look){
  return [index(walls,look?.wall)+(dwarf?1:0),index(paints,look?.paint),index(roofs,look?.roof)];
}
export function currentFinish(form){
  const [a,b,c]=finishCodes(form.finish);
  return {wall:walls[a-(dwarf?1:0)][0],paint:paints[b][0],roof:roofs[c][0]};
}

// The recessed wall is visible between raised pieces. Each front, bevel and
// return is lit using its own geometric normal, including the shadow pass.
export const facadeShader=`
vec3 wallFinish(vec3 plaster,vec2 uv,float level){
  bool plinth=vFacade.x< -3.5&&vFinish.x>2.5;
  float kind=plinth?2.:vFinish.x,paint=plinth?0.:vFinish.y;
  bool raised=vKind>22.5;
  bool beam=kind>2.5&&kind<3.5;
  float px=max(fwidth(uv.x),fwidth(uv.y));
  float fine=1.-smoothstep(.09,.45,px);
  vec3 light=mix(vec3(.42,.43,.60),vec3(1.32,1.24,1.08),smoothstep(-.13,1.04,level));
  light*=mix(vec3(1.),vec3(.72,.78,1.),uDusk*.72);
  vec3 base=plaster;
  if(kind>.5&&kind<2.5){
    bool brick=kind<1.5;
    if(raised){
      vec2 q=uv+vec2(.23,.17)*vnoise(uv*.78);
      float grain=(vnoise(q*4.5)-.5)*.068*fine+(vnoise(q*1.14)-.5)*.095;
      float pores=smoothstep(.66,.94,vnoise(q*10.))*.076*fine;
      vec3 albedo=brick?vec3(.754,.411,.285):vec3(.659,.637,.613);
      base=(albedo+grain-pores+vTone*vec3(.25,.30,.39))*light;
    }else{
      vec3 mortar=brick?vec3(.605,.48,.409):vec3(.36,.345,.351);
      base=light*(mortar+(vnoise(uv*4.8)-.5)*.06*fine);
    }
  }else if(kind>2.5&&raised){
    float seed=vTone*23.;
    vec2 p=uv+vec2(seed,0.);
    float bend=vnoise(p*vec2(1.25,.37))*.16;
    vec2 knot=vec2((fract(p.x*.6)-.5)*1.67,(fract(p.y*.12+seed)-.5)*4.);
    float swirl=exp(-dot(knot,knot)*11.);
    float grain=(vnoise(vec2((p.x+bend+.13*swirl)*11.,p.y*.66))-.5)*.126;
    grain+=(vnoise(p*vec2(3.3,.31))-.5)*.103-.106*swirl;
    vec3 wood=beam?vec3(.423,.247,.173):kind<4.5?vec3(.721,.479,.295):vec3(.66,.411,.261);
    base=light*(wood+grain*fine+vTone*.22);
  }else if(kind>3.5){
    base=light*vec3(.308,.168,.123);
  }
  ${yun?`
  if(kind<.5)base=mix(base,light*vec3(.929,.874,.747),.52);
  if(kind>.5&&kind<1.5){
    float contrast=dot(base,vec3(.29,.57,.14));
    base=contrast*vec3(.88,.984,1.053);
  }
  if(kind>1.5&&kind<2.5)base=mix(base,base*vec3(1.26,1.26,1.34),.69);
  if(beam&&raised)base*=vec3(1.37,.76,.58);
  `:""}
  if(paint>.5&&!(raised&&beam)){
    vec3 tint=paint<1.5?vec3(1.06,.81,.47):paint<2.5?vec3(1.02,.644,.572):
      paint<3.5?vec3(.65,.853,.652):paint<4.5?vec3(.586,.784,.92):vec3(.607,.399,.329);
    ${yun?"if(paint>1.5&&paint<2.5)tint=vec3(1.04,.383,.273);":""}
    float value=dot(base,vec3(.26,.63,.11));
    base=mix(base,tint*value*(kind>3.5?1.44:kind>.5&&kind<2.5?1.22:1.),.87);
  }
  return base;
}

vec3 roofFinish(vec3 original,float energy,vec2 uv){
  float kind=vFinish.z;
  if(kind<2.5)return original;
  float seed=vnoise(vP.xz*.235+vP.y*.13);
  vec3 dark=vec3(.12,.238,.263),bright=vec3(.475,.801,.659);
  if(kind<3.5){
    float oxide=smoothstep(.49,.85,seed)*.39;
    bright=mix(bright,vec3(.93,.566,.316),oxide);
  }else if(kind<4.5){
    dark=vec3(.219,.135,.29);bright=vec3(.727,.497,.696);
    energy+=.096*smoothstep(.62,.96,uv.y);
  }else{
    dark=vec3(.229,.136,.122);bright=vec3(.867,.621,.371);
    energy+=.11*(vnoise(vec2(uv.x*6.,uv.y*.59))-.5)*(1.-smoothstep(.17,.68,fwidth(uv.x)));
  }
  return mix(dark,bright,smoothstep(-.19,1.09,energy+.128*(seed-.5)))*mix(vec3(1.),vec3(.67,.69,.90),uDusk);
}
`;
