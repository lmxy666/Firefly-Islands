import assert from 'node:assert/strict';
globalThis.location={search:'?world=grove'};
const {Y:T}=await import('../firefly/assets/chunk-42KUTVXZ.js');
const {shapedRecord,buildHouse,houseGeometry}=await import('../firefly/house-builder.js');
const {additions,roomPart}=await import('../firefly/architecture.js');
const {planPart,changeParts,partLabels}=await import('../firefly/facade-parts.js');
const {joinModels}=await import('../firefly/house-joins.js');
const {connectRooms,dist,offset,world}=await import('../firefly/room-links.js');
const {walkStep}=await import('../firefly/walk-view.js');
const {createJourney}=await import('../firefly/house-walk.js');
const {currentFinish,roofs,walls,paints}=await import('../firefly/house-finishes.js');
const {windowAt}=await import('../firefly/house-windows.js');
const terrain={height:()=>0,open:()=>true,trail:{at:()=>100}};
const house=(type,options={},id=1,z=0,y=0)=>shapedRecord({x:0,z,yaw:0,baseWorld:y},{type,w:11,d:11,wall:21,roof:18,crown:.24,...options},id);
function check(h,m,tag){
  const g=houseGeometry(T,[m],[h]);
  for(const attribute of Object.values(g.attributes))assert(attribute.array.every(Number.isFinite),tag);
  return g;
}
function travel(net){
  for(const room of net.rooms.values())for(const link of room.links){
    const journey=createJourney(net),p=journey.start(room,link.landing);
    const other=net.rooms.get(link.to),end=world(other.pose,other.links[link.index].landing);
    const dir=offset({x:0,z:0,angle:link.angle+room.pose.yaw},.12);
    for(let i=0;i<600&&dist(end,p)>.18;i++)walkStep(p,dir.x,dir.z,terrain,null,[],journey);
    assert(journey.room===other&&dist(end,p)<.19,room.title+' -> '+other.title);
  }
}
for(const type of ['square','round']){
  const roof=house(type),model=buildHouse(roof,terrain);
  assert.equal(model.solids.length,4);
  const tiles=model.quads.filter(q=>q.kind===14&&q.roofSide===0);
  assert(tiles.length>6&&tiles.every(tile=>tile.normal[1]>0));
  const [a,b]=tiles[5].points.slice(2);
  const point=a.map((n,i)=>n*.7+.3*b[i]);
  const w=windowAt({...tiles[5],display:roof,point,base:0});
  assert.equal(w.surface,'roof');
  assert(Math.abs(w.u-(type==='round'?.7/32:.7))<.002);
  const dormer=house(type,{windows:[{...w,id:1}]});
  const mounted=buildHouse(dormer,terrain);
  assert(mounted.quads.some(q=>q.windowId===1&&q.kind===6));
  check(dormer,mounted,'dormer').dispose();
  for(const kind of ['clock','mill','balcony','awning',...Object.keys(additions)]){
    const record=house(type);
    const m=buildHouse(record,terrain);
    const plan=planPart({...m,point:[0,13,11],section:1,display:record},{kind,size:1},[record]);
    assert(plan.mount,kind+' '+plan.hint);
    const h=house(type,changeParts(record.form,plan));
    const out=buildHouse(h,terrain);
    assert.equal(out.mounts.length,1,kind);
    assert(partLabels[kind],kind);
    if(!roomPart(kind))assert(out.quads.some(q=>q.partId===1),kind);
    const g=check(h,out,kind);
    if(kind==='wheel'){
      const drive=out.quads.find(q=>q.drive).drive;
      g.updateWater({flowAt:()=>({x:1,z:0,y:0})},.25);
      assert(drive.angle<0);
    }
    if(kind==='mill')assert(out.quads.some(q=>q.facade?.[0]===-6));
    g.dispose();
  }
  const base=house(type,{roof:0,bower:true}),upper=house(type,{support:{id:1,u:0,v:0,turn:0}},2,0,21.11);
  const m=buildHouse(base,terrain);
  assert.equal(m.doors.length,1);
  assert.equal(m.doors[0].steps,0);
  const net=connectRooms({records:[base,upper],doors:[m.doors,[]]});
  assert.equal(net.rooms.get(1).links[0].kind,'up');
  travel(net);
}
for(let i=0;i<6;i++){
  const finish={wall:walls[i][0],paint:paints[i][0],roof:roofs[i][0]};
  assert.deepEqual(currentFinish({finish}),finish);
  const windows=[.25,.5,.75].map((u,id)=>({id:id+1,u,side:0,h:.5,surface:'wall'}));
  const h=house('square',{windows,finish}),m=buildHouse(h,terrain);
  assert.deepEqual(m.panels[0].bays[0].ids,[1,2,3]);
  check(h,m,'palettes and bays').dispose();
}
const pair=[house('square',{hall:'skyHall'}),house('square',{},2,45,1)];
const linked=joinModels(pair,pair.map(h=>buildHouse(h,terrain)));
assert(linked[0].quads.some(q=>q.gallery));
check(pair[0],linked[0],'bridge').dispose();
const net=connectRooms({records:pair,doors:[[],[]]});
assert(net.rooms.get(1).links[0].frame.sky);
travel(net);
console.log('Grove architectural modules, glazing, matching profiles, kinetic pivots, bower and gallery traversal passed');
