import assert from 'node:assert/strict';
import {parseOrder,readPlace,recordFor,suggest} from '../firefly/order-plan.js';

for(const [input,tool,count] of [
  ['请在房子旁边种三棵松树','tree',3],['种五棵杉树','tree',5],['栽两棵阔叶树','tree',2],
  ['在左边造一座圆塔','shed',1],['在东边扩展两块土地','soilblock',2],
  ['在松树旁种花','flowers',1],['来帮忙盖个小屋','shed',1],['在池塘边搭个篝火','campfire',1],
  ['种灌木','bush',1],['在这里种草','grass',1]
]){
  const item=parseOrder(input);
  assert.equal(item.tool,tool,input);
  assert.equal(item.count,count);
}
assert.equal(parseOrder('种三棵树').crew,2);
assert.equal(parseOrder('造一座圆塔').type,'round');
assert.equal(parseOrder('盖一个房子').crew,3);
assert.equal(readPlace('换到左边').where,'左');
assert.equal(readPlace('在小路旁边').landmark,'小路');
for(const text of ['种十棵树','拆掉房子','不要建房','种树和种花','砍树','你好','给我建两座圆塔'])assert(parseOrder(text).error,text);
for(const [text,key] of [['开工','start'],['继续','resume'],['停工','cancel'],['暂停','pause'],['进度','status']])assert.equal(parseOrder(text).control,key);
const empty={scan:()=>[],records:[]};
const game={terrain:{box:{x0:-100,x1:100,z0:-90,z1:90},edge:(x,z)=>100-Math.hypot(x,z),
  water:{at:()=>20},runoff:{depthAt:()=>0}},
  garden:{beds:{wood:empty,stones:empty,fires:empty,sheds:empty}},
  camera:{matrixWorld:{elements:{8:0,10:1}}}};
const tree=parseOrder('在左边种三棵松树');
const sites=suggest(game,tree,{x:3,z:3});
assert.equal(sites.length,3);
assert(sites.every(p=>p.x<0));
assert.equal(recordFor(tree,sites[0],41).workPoint.kind,'pine');
assert.deepEqual(recordFor(parseOrder('扩展土地'),{x:100,z:10},65).soilHits,[[100,10,0]]);
console.log('Order tests passed');
