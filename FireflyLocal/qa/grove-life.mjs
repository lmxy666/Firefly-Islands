import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {visitIslands} from '../../FireflyUnity/Tools/ExportSession.mjs';

process.argv.splice(2,Infinity,'grove');
await visitIslands({width:1400,height:890,measure:true}, async (world,evaluate,call,errors)=>{
  const samples=await evaluate(async()=>{
    const {THREE:T,terrain,tools}=window.cottage;
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(1380,910);
    renderer.setClearColor(0x24334a);
    const camera=new T.OrthographicCamera(-13.8,13.8,9.1,-9.1,.05,180);
    const images={};
    const take=(name,scene,eye=[9,18,40],at=[0,3.5,0],zoom=1)=>{
      camera.position.set(...eye);camera.lookAt(...at);camera.zoom=zoom;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      images[name]=renderer.domElement.toDataURL('image/png').split(',')[1];
    };
    const scene=new T.Scene(),sun=new T.DirectionalLight(0xffeabc,2.1);
    scene.add(new T.HemisphereLight(0xe8faff,0xd2e5e6,2.1),sun);
    sun.position.set(5,9,6);
    const {roomModels}=await import('./room-model.js'),models=roomModels(T);
    const shell=models.build({w:12.8,d:10,round:false,hearths:[],gates:[],windows:[],links:[]});
    shell.show(.23,false);scene.add(shell.base);
    const sizes={};
    for(const [name,x,z,angle] of [
      ['plant',8.8,-3.8],['shelf',8.1,-8.2],['lamp',-3.84,-7.4],['bed',-8.6,-4.85],
      ['chest',-10.5,3.8,Math.PI/2],['rug',-.42,.45],['sofa',.67,-6.9],['table',-.35,.48],
      ['chair',4.51,.48,-Math.PI/2],['chair',-5.33,.48,Math.PI/2]
    ]){
      const piece=models.piece(name);
      const b=new T.Box3().setFromObject(piece.children.at(-1));
      sizes[name]=[...b.min.toArray(),...b.max.toArray()].map(x=>+x.toFixed(2));
      piece.position.set(x,0,z);piece.rotation.y=angle||0;scene.add(piece);
    }
    take('room',scene,[9,22,40],[0,2.8,-1],.924);
    const {createVillagerModel}=await import('./villager-model.js');
    const actor=new T.Scene();
    const light={uniforms:{uSunDir:{value:new T.Vector3(.41,.63,.59)},uSun:{value:.94},uPass:{value:0},uDusk:{value:0}}};
    const draw=createVillagerModel(T,actor,light,{blocks:{surfaceNormal:()=>[0,1,0]}},24);
    draw(['harp','pray','meditate','watch','walk'].map((action,i)=>({
      action,id:1+i*16,elapsed:1.55,remaining:5,angle:.03,stride:.2,y:0,x:5*(i-2),z:0,patrol:true
    })));
    take('residents',actor,[-3,8,35],[0,3.8,0]);
    const port=[...tools.airports.ports.values()][0];
    const {airFleet}=await import('./aerostat.js'),fleet=airFleet(T,light,false);
    const air=new T.Scene(),ship=fleet.ship();
    air.add(ship);ship.position.y=18;
    air.add(fleet.dock());
    take('wings',air,[29,47,55],[0,17,0],.316);
    renderer.dispose();
    models.dispose();
    const actions=new Set(),phases=new Set(),actorCounts=[];
    const hour=document.querySelector('#climate-hour');
    for(const minute of [614,1170,1360]){
      hour.value=minute;hour.dispatchEvent(new Event('input',{bubbles:true}));cottage.climate.update();
      for(let i=0;i<780;i++){
        tools.villagers.step(.065,minute>1080);
        for(const p of tools.villagers.residents)actions.add(p.action);
        phases.add(port.phase);
      }
      actorCounts.push([...tools.villagers.residents].filter(p=>p.patrol).length);
    }
    return {images,sizes,port:port?.phase,trees:terrain.groveTrees?.length,actions:[...actions],phases:[...phases],actorCounts};
  });
  for(const [name,png] of Object.entries(samples.images))
    writeFileSync(new URL('./grove-'+name+'.png',import.meta.url),Buffer.from(png,'base64'));
  delete samples.images;console.log(samples);
  assert.deepEqual(errors,[]);
});
