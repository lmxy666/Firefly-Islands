import {visitIslands} from './ExportSession.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';

const folder=new URL('../Comparison/GrassLight/',import.meta.url);
mkdirSync(folder,{recursive:true});
const label=process.argv[2]||'fixed';
assert.match(label,/^[a-z0-9-]+$/);
process.argv.splice(2,process.argv.length,'local');
await visitIslands({width:1600,height:900},async(world,ev,call,errors)=>{
  console.log(await ev(()=>{
    document.querySelector('.picture-modes button:last-child').click();
    const play=document.querySelector('#climate-play');
    if(play.textContent.includes('暂停'))play.click();
    const hour=document.querySelector('#climate-hour');hour.value=645;hour.dispatchEvent(new Event('input'));
    document.querySelector('[data-weather=clear]').click();
    const c=cottage,b=document.querySelector('#ray-options button');
    if(b.ariaPressed!=='true')b.click();
    return [c.terrain.box,c.controls.target.toArray(),c.camera.position.toArray()];
  }));
  for(let i=0;await ev(()=>document.querySelector('#ray-options button').ariaBusy);i++){
    if(i>400)throw Error('BVH timeout');
    await wait(240);
  }
  await wait(800);
  const data=await ev(()=>{
    const {state,controls,camera,renderer,scene,pipeline,light}=cottage;
    const b=document.querySelector('#ray-options button');
    if(b.ariaPressed!=='true')throw Error('BVH unavailable');
    state.touched=true;controls.enableDamping=false;
    camera.clearViewOffset();
    const render=(on,count)=>{
      if((b.ariaPressed==='true')!==on)b.click();
      pipeline.resetView();
      for(let i=0;i<count;i++)pipeline.render(scene,camera);
      if(renderer.info.programs.some(p=>p.diagnostics?.runnable===false)||renderer.getContext().isContextLost())throw Error('WebGL error');
      return renderer.domElement.toDataURL().split(',')[1];
    };
    const c=controls.target.clone();
    const view=(angle,height)=>{
      camera.position.copy(c).addScaledVector(new cottage.THREE.Vector3(Math.sin(angle),.68,Math.cos(angle)).normalize(),800);
      camera.zoom=innerHeight/height;camera.updateProjectionMatrix();controls.update();camera.updateMatrixWorld();
    };
    view(-.45,152);
    const off=render(false,5),on=render(true,6);
    view(-.435,152);
    const moving=render(true,1),movingOff=render(false,1);
    return {off,on,moving,movingOff};
  });
  assert.notEqual(data.off,data.on);assert.deepEqual(errors,[]);
  for(const [k,v] of Object.entries(data))writeFileSync(new URL(label+'-'+k+'.png',folder),Buffer.from(v,'base64'));
});
