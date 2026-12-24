import assert from 'node:assert/strict';
import {Y as T} from '../firefly/assets/chunk-42KUTVXZ.js';
import {stoneKit} from '../firefly/scenery-mesh.js';
import {quadPaint} from '../firefly/yun-timber.js';

const game={THREE:T,scene:new T.Scene()};
const kit=stoneKit(game,{uniforms:{},vertexShader:'void main() {}',fragmentShader:'void main() {}'},m=>m);
const faces=[];
const ink=quadPaint(faces);
ink([[-48,-6,0],[46,-6,0],[46,16,0],[-48,16,0]],[.35,.2,.28],17.36,.1);
ink([[4.9,1,-2],[5.1,1,-2],[5.1,1,0],[4.9,1,0]],[.35,.2,.28],17.36,.1);
kit.make('base',true)(faces);
const rock=game.scene.children[0],original=rock.geometry;
const test=(x,y)=>new T.Raycaster(new T.Vector3(x,y,4),new T.Vector3(0,0,-1)).intersectObject(rock).length>0;
assert(test(0,5));
for(const round of [false,true])for(const yaw of [.14,1.89,-.71]){
 const room={w:7,d:4,round,part:{kind:'basement'},pose:{x:0,z:.26,yaw,baseWorld:0,form:{wall:10}}};
 const group=[room];
 game.cellarRock.enter(group);
 const cut=rock.geometry;
 assert.notEqual(cut,original);
 for(let x=-10;x<=10;x+=.15){
   const a=Math.abs(x*Math.cos(yaw)+.26*Math.sin(yaw));
   const b=Math.abs(x*Math.sin(yaw)-.26*Math.cos(yaw));
   if(round?Math.hypot(x,.26)<7:a<7&&b<4)assert(!test(x,5));
   if(round?Math.hypot(x,.26)>7.45:a>7.4||b>4.4)assert(test(x,5));
   assert(test(x,11));
 }
 for(const a of Object.values(cut.attributes))assert(a.array.every(Number.isFinite));
 assert(cut.index.array.every(i=>i<cut.attributes.position.count));
 game.cellarRock.enter(group);assert.equal(rock.geometry,cut);
 game.cellarRock.enter();assert.equal(rock.geometry,original);assert(test(0,5));
}
game.cellarRock.enter([{part:{kind:'attic'}}]);
assert.equal(rock.geometry,original);
