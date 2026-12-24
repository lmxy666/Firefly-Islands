import {lamplight} from './yun-lamplight.js';
import {spirits} from './yun-spirit.js';
import {cranes} from './yun-cranes.js';
import {blades} from './yun-blade.js';
import {tools} from './grove-arbor.js';
import {stoneKit} from './scenery-mesh.js';
import {groundWorks} from './yun-grounds.js';
import {setupWater} from './yun-water.js';
import {orchard} from './yun-orchard.js';
import {massifs,ridgelines,mistBelts,ridgeSurvey,skyArch} from './yun-precipice.js';

export function installYun(game,material,prepare,simulation){
  const {terrain}=game;
  terrain.yunPeaks=[...ridgeSurvey,skyArch].map(([x,z,y,r])=>[x,z,r*1.67,y+Math.min(34,5+r*1.24)]);
  const {make}=stoneKit(game,material,prepare);
  const sync=orchard(game,material,prepare),water=setupWater(game,material,make);
  const swords=blades(game),herons=cranes(game),float=spirits(game),lights=lamplight(game);
  const ground=groundWorks(game,make,simulation);
  let dirty=false;
  addEventListener('cottage-stroke',e=>{if(['water','erase','soilblock','road'].includes(e.detail))dirty=true});
  for(const name of ['cottage-history-change','cottage-reset'])addEventListener(name,()=>dirty=true);
  mistBelts(game);
  const bake=make('九峰云根',true);
  addEventListener('cottage-scenery',()=>{
    const g=tools();massifs(g,terrain);ridgelines(g,terrain);bake(g.quads);sync();water();ground(true);dirty=false;
  },{once:true});
  game.yunFrame=(t,dt)=>{swords(t,dt);herons(t,dt);float();sync();ground(dirty);lights(t);if(dirty){dirty=false;water()}};
}
