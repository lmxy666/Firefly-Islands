// Independent save, on the ordinary island terrain. Use the same serialised
// edits as the brushes so every demonstration can be edited or undone.
export const workshop=typeof location!=='undefined'&&new URLSearchParams(location.search).get('world')==='workshop';
export function workshopPlan(){
  const entries=[];let seed=98640;
  const paint=(tool,size,sites,opt={})=>entries.push({tool,seed:++seed,sites,
    pick:{tool,size:{[tool]:size},...opt},stamps:sites.map(([x,z])=>[x,160,z]),way:[0,-1,0]});
  const road=(...sites)=>paint('road',4.3,sites);
  road([68,151],[94,135],[122,135],[143,136],[167,135],[180,134]);
  road([97,135],[97,116],[105,115]);
  road([110,135],[110,144]);road([149,136],[147,145]);
  road([180,134],[180,145]);road([130,135],[128,162],[119,183],[121,202]);
  paint('water',10,[[137,183],[155,180],[180,185],[206,178]],{waterMode:'pond'});
  paint('water',6,[[200,129],[212,124],[221,114]],{waterMode:'pond'});
  paint('water',3.2,[[198,110],[198,118],[198,128]],{waterMode:'spring'});
  const part=(kind,side=0,u=.5,size=1)=>({kind,side,u,size,h:.51});
  function plot(x,z,modules,wall,roof,opts={}){
    const parts=modules.map((p,i)=>({...p,id:i+1,...(['attic','spire','garden','watch','belfry'].includes(p.kind)?{previous:[12,.5]}:{})}));
    const windows=[];
    for(const side of [0,2])for(const u of [.21,.79])windows.push({id:10+windows.length,u,h:.53,side,surface:'wall'});
    const form={type:'square',w:12,d:12,roof:0,wall:16,crown:.82,parts,windows,
      finish:{paint:'natural',wall,roof},villageLayout:true,...opts};
    entries.push({tool:'shed',seed:++seed,houseSite:{x,z,yaw:0,size:16,form}});
  }
  plot(117,115,[part('attic'),part('basement'),part('fireplace')],'plaster','slate',{roof:26});
  plot(150,115,[part('belfry'),part('arcade')],'brick','clay',{stilts:2.16});
  plot(183,115,[part('watch'),part('wheel',1)],'stone','clay',{stilts:4.05});
  plot(110,155,[part('garden'),part('pergola')],'board','cedar');
  plot(147,155,[part('spire'),part('dock',0,0,2)],'plaster','copper',{type:'round',windows:[.16,.34,.66,.84].map((u,id)=>({id,u,h:.52,side:0,surface:'wall'}))});
  plot(184,155,[part('gazebo'),part('chimney',1)],'timber','clay',{roof:13});
  for(const [x,z] of [[80,100],[65,117],[98,88],[128,86],[148,78],[181,81],[207,87],[227,158],[97,187],[75,174]])
    paint('tree',17,[[x,z]],{kind:'fir',fullness:87});
  for(const site of [[94,146],[74,135],[137,100],[166,99],[119,174],[175,175],[204,155],[208,133],[160,171]])
    paint('flowers',6,[site]);
  for(const [x,z] of [[112,134],[144,136],[174,137],[128,164]]){
    const id=++seed;entries.push({tool:'villager',seed:id,resident:{id,x,z}});
  }
  return entries;
}
