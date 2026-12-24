import assert from 'node:assert/strict';
import {buildHouse,shapedRecord,createReliefPreview} from '../firefly/house-builder.js';
import {joinModels} from '../firefly/house-joins.js';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {walls} from '../firefly/house-finishes.js';

const flat={height:()=>0,trail:{at:(x,z)=>Math.hypot(x,z-13)-2}};
const shell=(type,wall,x=0)=>shapedRecord({x,z:0,yaw:0,baseWorld:0},{
  type,w:12,d:12,wall:19,roof:0,crown:.1,finish:{wall},
  windows:(type==='round'?[.44,.5,.56]:[.35,.5,.65]).map((u,id)=>({id,u,side:type==='round'?0:1,h:.58,surface:'wall'}))
},17+x);

for(const type of ['square','round'])for(const [code,[wall]] of walls.entries()){
  const r=shell(type,wall),m=buildHouse(r,flat);
  const skin=m.quads.filter(q=>q.kind>22);
  assert.equal(m.doors.length,1);
  assert.equal(m.panels.flatMap(p=>p.holes).length,1);
  if(!code){assert.equal(skin.length,0);continue;}
  assert.ok(skin.some(q=>Math.abs(q.normal[1])>.35),wall+' needs bevels');
  assert.ok(skin.some(q=>q.section===1&&q.points.some(p=>p[2]>12.07)),wall+' needs depth');
  for(const q of skin){
    assert.equal(q.kind,22+code);
    assert.ok(q.uv.flat().every(Number.isFinite)&&q.points.flat().every(Number.isFinite));
    assert.ok(Math.abs(Math.hypot(...q.normal)-1)<1e-6);
    const panel=m.panels[q.section-1];
    for(const [x,y,z] of q.points){
      const s=type==='round'?(Math.atan2(x,z)*12+panel.side.length)%panel.side.length:[12+x,12-z,12-x,12+z][q.section-1];
      for(const [a,b,lo,hi] of panel.holes){
        assert.ok(s<=a+.08||s>=b-.08||y<=lo+.001||y>=hi-.001,'window clear');
      }
      for(const arc of panel.arches){
        assert.ok(Math.hypot(s-arc.x,Math.max(0,y-arc.spring))>=arc.radius-.1,'door clear');
      }
    }
  }
}
const houses=[shell('square','stone'),shell('square','lap',21)];
const models=joinModels(houses,houses.map(r=>buildHouse(r,flat)));
const group=new T.Group(),mat=new T.ShaderMaterial({uniforms:{uTryLook:{value:new T.Vector4()}}});
const preview=createReliefPreview(T,group,mat),count=models[0].quads.length;
preview({models},houses,1,[3,0,1]);
const mesh=group.children[0],g=mesh.geometry;
assert.ok(mesh.visible);
assert.ok(g.attributes.aBuildPart.array.every(i=>i>=17&&i<=21));
preview({models},houses,1,[3,2,2]);
assert.equal(mesh.geometry,g,'paint-only changes reuse geometry');
preview({models},houses);
assert.equal(mesh.visible,false);
assert.equal(models[0].quads.length,count,'preview preserves neighbours');
console.log('Wall relief, door and window clearances, curved facades and preview passed.');
