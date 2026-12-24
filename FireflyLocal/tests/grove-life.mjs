import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';

globalThis.location={search:'?world=grove'};
const bus=new EventTarget();
globalThis.addEventListener=bus.addEventListener.bind(bus);
const {createVillagers}=await import('../firefly/villagers.js');
const {vigil}=await import('../firefly/elf-life.js');
const {airspace}=await import('../firefly/airship-helm.js');
const {createVillagerModel}=await import('../firefly/villager-model.js');
const {airFleet}=await import('../firefly/aerostat.js');
const empty={scan:()=>[]};
const beds={wood:empty,stones:empty,cores:empty,discs:empty,fires:{records:[]},fences:{records:[]},
  sheds:{records:[],doors:[],updateHomes(){}}};
const terrain={blocks:{surfaceHeight:()=>4,surfaceNormal:()=>[0,1,0]},
  box:{x0:0,x1:410,z0:0,z1:328},edge:()=>70,water:{at:()=>30},trail:{at:()=>1},runoff:{depthAt:()=>0}};
const light={uniforms:{uTime:{value:0},uPass:{value:0},uSeasons:{value:new T.Vector4()}}};
const sim=createVillagers(T,new T.Scene(),light,terrain,beds);
assert(sim.navigation().clear(128,111));
terrain.groveTrees=[{x:128,z:111,r:10,height:150}];
terrain.groveFair=[[201,220,0]];
terrain.groveLamps=[[101,110]];
terrain.groveDeer=[[88,112]];
for(const [x,z] of [[128,111],[138,111],[201,220],[101,110],[88,112]])assert(!sim.navigation().clear(x,z));
const space=airspace(terrain,beds,{x:332,z:228,y:8,altitude:108});
assert(space.floor(128,111)>=169&&space.floor(332,228)<100);
terrain.groveTrees=[];
assert(sim.navigation().clear(128,111));
for(const minute of [1000,1100,1269,1270])assert.equal(vigil({job:'watch'},minute),minute>=1080&&minute<1270);
for(const factory of Object.values(airFleet(T,light,false))){
  const mesh=factory();
  for(const attr of Object.values(mesh.geometry.attributes))assert(attr.array.every(Number.isFinite));
}

// Exercise each animation at maximum occupancy, including winter layers.
for(const indoors of [true,false]){
  const scene=new T.Scene(),draw=createVillagerModel(T,scene,light,terrain,24,indoors);
  for(const winter of [0,1])for(const action of ['watch','pray','meditate','harp','walk','read','gift','sleep','steer','flowers']){
    light.uniforms.uSeasons.value.w=winter;
    const group=Array.from({length:24},(_,id)=>({
      id,x:id*3,y:0,z:0,action,stride:2,elapsed:1.7,remaining:4,angle:.18,
      patrol:true,flower:true,garland:10,pair:{first:id,dx:3,dy:0,dz:1}
    }));
    draw(group);
    for(const mesh of scene.children){
      assert(mesh.count<=mesh.instanceMatrix.count,action);
      assert(mesh.instanceMatrix.array.subarray(0,mesh.count*16).every(Number.isFinite),action);
    }
  }
}
console.log('PASS grove animation batches, airspace and obstacle refresh');
