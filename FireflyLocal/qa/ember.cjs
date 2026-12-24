const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
for(const world of process.argv.slice(2)){
  const page=await browser.newPage({viewport:{width:1080,height:680}});
  const errors=[];
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,800))}else if(m.type()==='warning'&&m.text().includes('点烟'))console.warn(m.text())});
  page.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.stack)});
  await page.goto('http://127.0.0.1:8752/firefly/?world='+world);
  await page.waitForFunction(()=>window.cottage?.state.ready,null,{timeout:55000});
  const setup=await page.evaluate(()=>{
    window.dispatchEvent(new Event('pointerup'));
    const v=cottage.tools.villagers,m=v.navigation(),res=[...v.residents].filter(p=>!p.hidden&&!p.aboard&&!p.flight&&!p.trip&&!p.pair&&!p.seated);
    const step=v.step.bind(v);
    window.sim=n=>{for(let i=0;i<n;i++)step(.05,false)};
    v.step=()=>{};
    const open=(x,z)=>[0,1,2,3,4,5,6].every(i=>m.open(x,z+i)&&Math.abs(m.height(x,z+i)-m.height(x,z))<.65);
    const p=res.find(p=>open(p.x,p.z))||res[0];
    if(!p)throw Error('no residents');
    if(!open(p.x,p.z)){
      const b=cottage.terrain.box;
      outer:for(let x=b.x0+25;x<b.x1;x+=3)for(let z=b.z0+35;z<b.z1;z+=3)if(open(x,z)){p.x=x;p.z=z;break outer}
    }
    v.interrupt(p);p.y=m.height(p.x,p.z);p.angle=p.facing=0;p.cooldown=30;p.remaining=9;
    window.guest=p;
    const me=res.find(q=>q!==p);
    me.x=p.x;me.z=p.z+5.6;me.y=m.height(me.x,me.z);
    window.stageGuest=distance=>{
      v.interrupt(p);p.x=me.x;p.z=me.z-distance;p.y=m.height(p.x,p.z);
      p.angle=p.facing=0;p.cooldown=30;p.remaining=9;
      p.visitIn=50;sim(2);
    };
    if(!v.walk.enter(me,'测试',Math.PI))throw Error('enter failed');
    sim(2);window.act=v.walk.ember;
    return [res.length,p.x,p.z,act.target===p,cottage.sound.ctx?.state];
  });
  console.log(world,setup);
  const play=async(key,n,name)=>{
    await page.evaluate(([code,n])=>{
      if(code)for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
      sim(n);
    },[key,n]);
    if(name){
      await page.waitForTimeout(450);
      await page.screenshot({path:'qa/ember-'+world+'-'+name+'.jpg',quality:93});
    }
    const state=await page.evaluate(()=>[act.phase,act.playing,act.sharing,act.remaining,!!guest.emberPose?.offering]);
    console.log(name||key||'tick',state);return state;
  };
  assert.equal(setup[3],true);
  await page.evaluate(()=>{
    stageGuest(2.8);
    document.querySelector('[data-ember=b]').click();
    sim(11);
  });
  assert.equal(await page.evaluate(()=>act.sharing),true);
  await page.evaluate(()=>{guest.z-=7;sim(2)});
  assert.equal(await page.evaluate(()=>act.sharing||!!guest.emberPose),false);
  await page.evaluate(()=>stageGuest(5.6));
  assert.deepEqual((await play('KeyB',23,'share')).slice(0,3),['idle',true,true]);
  assert.equal((await play('',25))[4],false);
  assert.equal((await play('',60))[1],true);
  assert.deepEqual((await play('KeyG',23,'light')).slice(0,2),['light',true]);
  const rest=await play('',45,'rest');
  assert.equal(rest[0],'lit');
  await play('KeyX',12,'draw');
  assert.ok((await play('',19,'puff'))[3]<rest[3]-.05);
  assert.equal((await play('KeyG',9,'curl'))[0],'windup');
  assert.equal((await play('',4,'load'))[0],'windup');
  assert.deepEqual((await play('',3,'flick')).slice(0,2),['fly',false]);
  assert.equal((await play('',40))[0],'idle');
  await play('',510);
  assert.equal(await page.evaluate(()=>!!guest.emberPose),false);
  await page.evaluate(()=>{document.querySelector('[data-ember=g]').click();sim(9)});
  assert.deepEqual((await play('KeyG',5)).slice(0,2),['idle',false]);
  assert.deepEqual((await play('KeyG',1340)).slice(0,2),['idle',false]);
  await play('KeyG',72);
  await page.evaluate(()=>stageGuest(5.6));
  assert.deepEqual((await play('KeyB',26)).slice(0,3),['lit',true,true]);
  assert.deepEqual((await play('Escape',2)).slice(0,2),['idle',false]);
  assert.equal(await page.evaluate(()=>!!guest.emberPose),false);
  assert.deepEqual(errors,[]);
  await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
