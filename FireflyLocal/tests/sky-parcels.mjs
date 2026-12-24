import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
globalThis.location={search:'?world=yun'};
globalThis.addEventListener=()=>{};
const {landforms,scenery,survey,plane,project,local,solid,validateSite,reserved}=await import('../firefly/sky-parcels.js');
const {skyArch}=await import('../firefly/yun-precipice.js');
const {bridgeSpan}=await import('../firefly/bridges.js');
const base={id:18,x:-44,z:519,y:102,angle:1.23};
for(const kind of Object.keys(landforms))for(const size of [16,34,76]){
  const p={...base,kind,size},s=survey(p);
  assert.ok(validateSite(p));
  assert.equal(s.height(p.x,p.z),p.y);
  for(let i=0;i<100;i++){
    const t=i*Math.PI/50;
    assert.ok(Math.abs(s.edge(...s.point(t)))<1e-6);
    assert.ok(s.edge(...s.point(t,.9))>0);
    assert.ok(s.edge(...s.point(t,1.25))<0);
  }
}
assert.ok(reserved(...skyArch.slice(0,2),1));
const xy=local(base,...project(base,12,9));
assert.ok(Math.hypot(xy[0]-12,xy[1]-9)<1e-6);
assert.equal(plane([1,4,3,1,1,1],12),undefined);
assert.deepEqual(plane([5,44,6,0,-1,.5],34),{x:5,y:34,z:11});
const gate=survey({...base,kind:'gate',size:1});
assert.equal(solid(gate,base.x,base.z),false);
assert.equal(solid(gate,...project(base,8.61,0)),true);
assert.equal(validateSite({...base,kind:'toString',size:1}),false);
assert.equal(validateSite({...base,kind:'meadow',size:200}),false);
const span=bridgeSpan({a:{x:10,z:0},b:{x:96,z:0},royal:true},{
  sky:{island:x=>x<20},edge:x=>x<20||x>86?12:-9,blocks:{surfaceHeight:x=>x<20?25:34}
});
assert.ok(span.skySpan&&span.width>10);
assert.equal(span.at(54,0).rail,false);
assert.ok(span.crossesRail({x:50,z:0},{x:53,z:18}));
const transfer=new URL('../transfer/index.html',import.meta.url);
const html=readFileSync(existsSync(transfer)?transfer:new URL('../../Tools/Transfer/index.html',import.meta.url),'utf8');
const start=html.indexOf('const object=x=>'),end=html.indexOf('function safeTree',start);
const valid=new Function(html.slice(start,end)+';return entry')();
const entry=skySite=>({tool:'soilblock',seed:18,skySite});
for(const kind of Object.keys(scenery))assert.ok(valid(entry({...base,kind,size:1})),kind);
for(const kind of Object.keys(landforms))assert.ok(valid(entry({...base,kind,size:38})),kind);
assert.ok(valid(entry({remove:18})));
assert.ok(!valid(entry({...base,kind:'ridge',size:-5})));
assert.ok(!valid(entry({remove:-1})));
console.log('浮岛形状与坐标、造景通道、悬桥边界、存档传输检查通过');
