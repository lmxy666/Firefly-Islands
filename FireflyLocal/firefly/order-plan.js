import {dwarf} from './dwarf.js';
import {insideHouse} from './house-joins.js';

const numerals='零一二三四五六七八九十';
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function readPlace(text){
  if(dwarf)text=text.replace(/熔岩池?|岩浆/g,'池塘').replace(/石板路/g,'小路').replace(/炉火/g,'篝火');
  const where=text.match(/左上|左下|右上|右下|西北|东北|西南|东南|左|右|上方|下方|东|南|西|北|中间|中心|这里|这儿|附近|身边|旁边|岸边|岛边|这边/)?.[0];
  const landmark=text.match(/(房子|房屋|小屋|篝火|池塘|水塘|湖|池|小路|松树|大树)(?:的)?(?:旁|边|附|前|后|左|右|周)/)?.[1];
  return {where,landmark};
}
export function parseOrder(input){
  let text=input.normalize('NFKC').replace(/\s+/g,'').replace(/两/g,'二');
  const crystal=dwarf&&text.match(/冰晶|紫晶|琥珀|晶簇|水晶/)?.[0];
  if(dwarf)text=text.replace(/冰晶|紫晶|琥珀|晶簇|水晶/g,'灌木').replace(/炉火/g,'篝火').replace(/银冠树/g,'阔叶树');
  if(/^(取消|停工|算了|别干了|停止|不用了|别建了|不建了|别做了)/.test(text))return {control:'cancel'};
  if(/^(开工|确认|好[的啊]?|就这里|开始|可以|行|动工)吧?[!！。]?$/.test(text))return {control:'start'};
  if(/^(暂停|等等|先停一下)/.test(text))return {control:'pause'};
  if(/^(继续|复工)/.test(text))return {control:'resume'};
  if(/进度|干到哪|还要多久|完成了吗/.test(text))return {control:'status'};
  if(/不要|不用|别|不想|不许|取消|砍|拆|删|挖掉|移走|清除|烧掉/.test(text))return {error:'我不会拆掉已有的东西。要停止手头的工程，可以说「停工」。'};
  if(/^(你好|嗨|在吗|哈喽|早上好|晚上好)[呀啊吗!！。？?]*$/.test(text))return {error:'我在呢！想让我做点什么？我可以盖房子、种树、种花，也能和大家一起扩岛。'};
  const matches=[
    ['soilblock',/扩[展建大充]?(?:一[下点])?(?:\d+|[一二三四五六七八九十几])?块?(?:地|土|岛|小岛|陆|海岸)|填海|拓[地土荒]|加(?:\d+|[一二三四五六七八九十几])?块?土|造地|把(?:岛屿|土地|小岛).{0,5}扩/],
    ['tree',/(?:种|栽|植|放)[^，。]{0,10}(?:树(?!丛)|松|杉)|^[松杉柏]树$|树林/],
    ['flowers',/种[^，。]{0,7}花(?!树)|花田|花圃|花丛/],
    ['bush',/灌木|树丛/],
    ['grass',/种[^，。]{0,6}草|草坪/],
    ['campfire',/(?:点|升|生|搭|建|放|弄|堆|架).{0,6}(?:篝火|营火|火堆)|^篝火$/],
    ['shed',/(?:建|盖|造|搭|修|起|放).{0,10}(?:屋|楼|塔|房|住宅|小院)|^(?:房子|小屋|圆塔|方楼|房屋)$/]
  ].filter(([,r])=>r.test(text));
  if(matches.length>1)return {error:'咱们一项项来吧。先说一件要做的事，比如「在房子旁边种三棵松树」。'};
  if(!matches.length&&dwarf)return {error:'我能盖方楼或圆塔、扩岛、种树、种花、种草、放晶簇和点炉火。试试「在石板路旁放两簇紫晶」。'};
  if(!matches.length)return {error:'我会盖方屋或圆塔、扩岛、种树、种花、种草、种灌木和搭篝火。试试「在左边种三棵树」，也可以说「进度」。'};
  const tool=matches[0][0];
  const amount=text.match(/([0-9]+|[零一二三四五六七八九十]+|几)(?:片|棵|株|颗|丛|簇|块|幢|座|个|栋|间|所|堆)/)?.[1];
  const count=!amount?(/一排|树林|一圈/.test(text)?4:1):amount==='几'?3:/^\d+$/.test(amount)?Number(amount):numerals.indexOf(amount);
  const max=tool==='shed'||tool==='campfire'?1:tool==='soilblock'?6:8;
  if(count<1||count>max)return {error:'这项工作每次最多能做 '+max+' 处。请重新说一下数量。'};
  const big=/大房|大一[些点]|大号|大型|高塔|大树|大屋/.test(text);
  const type=/圆|筒|塔/.test(text)?'round':'square';
  const kind=/杉|冷杉/.test(text)?'fir':/阔|紫|樱|花树/.test(text)?'blossom':'pine';
  const tone=dwarf&&tool==='bush'?(crystal==='紫晶'?'white':crystal==='琥珀'?'pink':null):tool==='tree'?(/紫/.test(text)?'violet':/金黄|金色/.test(text)?'golden':null):'white';
  const size={tree:big?29:21,shed:big?19:13,soilblock:20,flowers:6,grass:7,bush:6,campfire:6}[tool];
  const label={tree:{pine:'松树',fir:'杉树',blossom:'阔叶树'}[kind],shed:type==='round'?'圆塔':'方屋',soilblock:'扩岛地块',flowers:'花丛',grass:'草地',bush:dwarf?crystal||'晶簇':'灌木',campfire:dwarf?'炉火':'篝火'}[tool];
  const {where,landmark}=readPlace(text);
  const crew=tool==='shed'?3:tool==='soilblock'||count>=3||big||/一起|帮手|叫人/.test(text)?2:1;
  const seconds={shed:big?36:27,tree:7,soilblock:13,flowers:5,grass:5,bush:6,campfire:8}[tool];
  return {tool,type,kind,tone,size,label,count,where,landmark,crew,seconds};
}

const sample=(p,angle,r)=>({x:p.x+r*Math.cos(angle),z:p.z+r*Math.sin(angle)});
export function validSite(game,spec,position){
  const {x,z,yaw=0}=position,{tool,size,type}=spec;
  const {terrain:t,garden:{beds:b},tools}=game;
  if(!Number.isFinite(x+z+yaw))return;
  if(tool==='soilblock'){
    const target=t.blocks.fillTarget(x,z);
    if(!target||target.length!==2||t.edge(x,z)>4)return;
    const [i,j]=target,w=t.blocks.cellWidth;
    return {x:i*w,z:j*w,yaw,r:10};
  }
  const margin=tool==='tree'?9:tool==='shed'?size*.7:size;
  if(t.edge(x,z)<margin||t.water.at(x,z)<Math.min(5,margin)||t.runoff.depthAt(x,z)>.45)return;
  if(b.sheds.records.some(h=>insideHouse(h,x,z,margin)))return;
  if(tool==='shed'){
    const house=tools.planHouse(x,z,yaw,size,type);
    if(!house||b.sheds.records.some(h=>house.corners.some(([a,c])=>insideHouse(h,a,c,1))))return;
    return {x,z,yaw,r:house.form.w,house};
  }
  if(b.fires.records.some(f=>dist(position,f)<f.foot+margin))return;
  if(b.wood.scan((a,c,v)=>Math.hypot(a-x,c-z)<v.foot+margin,[x,z,margin+32]).length)return;
  if(b.stones.scan((a,c,v)=>Math.hypot(a-x,c-z)<v.rock.reach+margin*.66,[x,z,margin+32]).length)return;
  return {x,z,yaw,r:tool==='tree'?4.5:margin*.7};
}

// Screen-relative words follow the camera. Cardinal directions stay on the map.
export function suggest(game,spec,person,pin){
  const {terrain:t,camera,garden:{beds:b}}=game;
  const {tool,count,where='',landmark}=spec,soil=tool==='soilblock';
  const c=person,box=t.box,mid={x:(box.x0+box.x1)/2,z:(box.z0+box.z1)/2};
  const e=camera.matrixWorld.elements, yaw=Math.atan2(e[8],e[10]);
  let origin=pin;
  if(!pin&&landmark){
    const places=/房|屋/.test(landmark)?b.sheds.records:/火/.test(landmark)?b.fires.records:
      /树/.test(landmark)?b.wood.scan(()=>true).map(v=>({x:v.root[0],z:v.root[2]})):[];
    if(/湖|池|塘|路/.test(landmark)){
      for(let x=box.x0;x<=box.x1;x+=5)for(let z=box.z0;z<=box.z1;z+=5){
        if(t.edge(x,z)>0&&(/路/.test(landmark)?t.trail:t.water).at(x,z)<0)places.push({x,z});
      }
    }
    origin=[...places].sort((a,b)=>dist(a,c)-dist(b,c))[0];
    if(!origin)return [];
  }
  if(!pin&&/[左右上下东西南北]/.test(where)){
    const dx=/右|东/.test(where)?1:/左|西/.test(where)?-1:0;
    const dz=/下|南/.test(where)?1:/上|北/.test(where)?-1:0;
    origin=sample(origin||mid,Math.atan2(dz,dx)-(/[东西南北]/.test(where)?0:yaw),origin?25:soil?125:55);
  }
  origin??=/中/.test(where)?mid:person;
  const candidates=[];
  if(soil){
    const w=t.blocks.cellWidth;
    for(let x=Math.floor(box.x0/w-2)*w;x<=box.x1+2*w;x+=w)
      for(let z=Math.floor(box.z0/w-2)*w;z<=box.z1+2*w;z+=w)
        if(t.blocks.fillTarget(x,z)?.length===2)candidates.push({x,z});
  }else{
    candidates.push(origin);
    for(let r=5;r<=(pin?45:65);r+=5)for(let i=0;i<r*1.25;i++)
      candidates.push(sample(origin,i*2*Math.PI/Math.ceil(r*1.25),r));
  }
  candidates.sort((a,b)=>dist(a,origin)-dist(b,origin));
  const sites=[];
  for(const point of candidates){
    if(!sites.length&&pin&&dist(point,pin)>(soil?30:10))break;
    if(sites.some(q=>dist(q,point)<(soil?19:tool==='tree'?20:10)))continue;
    if(soil&&sites.length&&sites.every(q=>dist(point,q)>29))continue;
    const site=validSite(game,spec,{x:point.x,z:point.z,yaw});
    if(!site)continue;
    sites.push(site);
    if(sites.length===count)break;
  }
  return sites;
}

export function recordFor(spec,site,seed){
  const {tool,size,kind,tone}=spec,{x,z,yaw,house}=site;
  if(tool==='shed')return {seed,tool,houseSite:{x,z,yaw,size,form:house.form}};
  if(tool==='soilblock')return {seed,tool,pick:{tool},stamps:[[x,150,z]],soilHits:[[x,z,0]],way:[0,-1,0]};
  return {seed,tool,workPoint:{x,z,size,kind,tone}};
}
