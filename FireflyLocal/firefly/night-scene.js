import {nightAir} from './night-air.js';
import {publicWorks} from './night-sites.js';
import {nightMechanism} from './night-liturgy.js';
import {nightOrchard,roseBeds} from './night-garden.js';
import {undercroft} from './night-cliffs.js';
import {stoneKit} from './scenery-mesh.js';
export function installNocturne(game,material,prepare,simulation){
  const {terrain}=game;
  const kit=stoneKit(game,material,prepare);
  const grove=nightOrchard(game,material,prepare),roses=roseBeds(game);
  const mechanism=game.nocturne=nightMechanism(game,kit,simulation);
  const sites=mechanism.sites=publicWorks(game,kit,simulation);
  const sky=nightAir(game,sites);
  const roots=kit.batch('渊底 · 黑曜石柱');
  let ready=false;
  addEventListener('cottage-scenery',()=>{
    game.cellarRock.add(roots(ink=>undercroft(terrain,ink)));
    sites.update();grove();roses();mechanism.mount();ready=true;
  },{once:true});
  game.nightFrame=(t,dt)=>{
    if(!ready)return;
    sites.update();grove();roses();mechanism.tick(dt);sky(t,dt);mechanism.syncGuide?.();
  };
}
