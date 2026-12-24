// Work stations occupy walkable spaces, with a separate gaze point so a
// resident can face a landmark without trying to walk onto a lake or trunk.
import {capital} from './elf.js';
import {stations} from './selene-map.js';
const places=capital?stations:[
  {x:139,z:131,action:'pray',face:{x:128,z:111}},
  {x:149,z:110,action:'pray',face:{x:128,z:111}},
  {x:207,z:161,action:'meditate',face:{x:219,z:195}},
  {x:248,z:236,action:'meditate',face:{x:219,z:195}},
  {x:82,z:92,action:'watch',face:{x:82,z:75}},
  {x:151,z:242,action:'harp',face:{x:161,z:251}},
  {x:169,z:245,action:'harp',face:{x:155,z:245}}
];
export const vigil=(p,min)=>!p.trip&&min>=1080&&min<1270&&(p.job==='watch'||p.id%6===1);
export function elvenRoute(p,min){
  if(!p.job && p.recent.length%2===1 && p.id%3)return;
  const shift=Math.floor(min/132);
  const job=min>=1020&&p.id%3===1?'watch':min<710&&p.id%3===2?'pray':p.job;
  let score=-Infinity,dest;
  for(const [i,d] of places.entries()){
    const dist=Math.hypot(d.x-p.x,d.z-p.z);
    if(!p.job&&dist>87)continue;
    const fresh=!p.recent.slice(0,2).some(r=>r.action===d.action);
    const n=(d.action===job?57:0)+(fresh?41:0)+(i===(p.id+shift)%places.length?35:0)-dist*.39;
    if(n>score){score=n;dest=d;}
  }
  return dest;
}

export const elvenColors={
  coat:[0x216e75,0x438675,0x545398,0x556fa9,0x693c75,0x387855,0xbb6d61],
  hair:[0xffdb85,0xc9e8e8,0x4b384a,0x914d39,0xf4ece2,0x63929b],
  skin:[0xffd4af,0xe9ae87,0xc48963,0xf1c0a0]
};
const gold=0xf8d581,deep=0x21394a,mint=0x66f8db,ivory=0xfff4d6;
export function elvenRig(T,{shape,round,tube,cone,gem}){
  const instrument=new T.Matrix4(),size=new T.Vector3();
  const arm=new T.Matrix4(),wrist=new T.Vector3(),elbow=new T.Vector3(),shoulder=new T.Vector3();
  const vertical=new T.Vector3(0,1,0),direction=new T.Vector3(),q=new T.Quaternion();
  const jewel=(joint,x,y,z,r)=>shape(gem,joint,mint,x,y,z,r,r*1.52,r*.62);
  function dress(body,head,hair,skin,coat,person,bundled,sit,sleep,eyes){
    const {id,stride,elapsed}=person;
    const accent=id%2?0x409585:0x8394bb;
    const swish=person.action==='walk'?.19*Math.sin(stride):.05*Math.sin(2*elapsed);
    shape(tube,body,coat,0,.72,0,1.13,2.24,.82);
    shape(tube,body,deep,0,.38,0,1.13,.32,.86);
    shape(tube,body,gold,0,.39,0,1.145,.115,.875);
    shape(tube,body,accent,0,-.14,0,1.19,.68,.91);
    shape(tube,body,gold,0,-.47,0,1.21,.092,.92);
    if(!sit&&!sleep){
      shape(round,body,deep,0,.16,-.8,1.28,1.85,.36,swish);
      for(const side of [-1,1]){
        shape(round,body,accent,.56*side,.13,-1,.67,1.66,.27,swish+side*.153);
        shape(round,body,gold,.23*side,.3,-1.26,.046,.72,.04,-side*.39+swish);
      }
      jewel(body,0,.23,-1.26,.168);
    }
    shape(round,body,bundled?ivory:accent,0,1.85,0,1.28,bundled?.44:.28,.96);
    shape(round,body,gold,0,1.33,.85,.28,.35,.13);
    jewel(body,0,1.33,.96,.178);
    shape(round,head,hair,0,.23,-.29,1.5,1.51,1.41);
    shape(round,head,skin,0,.02,.24,1.385,1.31,1.27);
    shape(round,head,skin,0,-.16,1.455,.165,.126,.143);
    if(!sleep){
      shape(round,head,hair,0,-.52,-1.03,1.31,1.58,.65);
      if(id%2)shape(round,head,hair,.02,.99,-1.05,.91,1,.91);
      if(id%2)shape(tube,head,gold,0,.46,-1.11,.88,.16,.92);
    }
    for(const s of [-1,1]){
      shape(round,body,gold,s*.89,1.66,.48,.58,.17,.39,-s*.32);
      shape(round,body,accent,s*1.13,1.52,.51,.49,.19,.36,-s*.3);
      shape(round,body,gold,s*.34,.96,.79,.046,.53,.045,-s*.63);
      // A tapered pinna with a recessed inner surface and a suspended drop.
      shape(cone,head,skin,s*1.83,.13,.16,.44,1.75,.265,-s*1.05);
      shape(cone,head,0xc37a65,s*1.821,.18,.27,.219,1.24,.123,-s*1.05);
      shape(round,head,gold,s*1.545,-.25,.39,.117,.12,.098);
      jewel(head,s*1.55,-.47,.39,.106);
      shape(round,head,hair,s*1.164,-.21,.59,.287,1.18,.41,s*.16);
      if(!sleep){
        shape(round,head,hair,s*1.1,-.99,-.72,.42,1.73,.48,s*.11+swish);
        shape(tube,head,gold,s*1.23,-1.89,-.72,.397,.126,.406);
        shape(round,head,hair,s*.49,1.15,1,.867,.438,.39,s*.346);
      }
      shape(round,head,deep,s*.513,.017,1.416,eyes?.212:.151,eyes?.038:.214,.091);
      if(!eyes){
        shape(round,head,0x286c61,s*.513,-.041,1.486,.12,.13,.049);
        shape(round,head,ivory,s*.513-.047,.069,1.511,.057,.057,.039);
      }
      shape(round,head,0xe79077,s*.804,-.266,1.236,.217,.095,.058);
      shape(round,head,hair,s*.584,.418,1.329,.248,.043,.053,s*.19);
      if(!sleep){
        shape(round,head,gold,s*.515,1.015,1.38,.612,.063,.085,s*.26);
        shape(cone,head,gold,s*1.056,1.483,1.153,.157,.961,.112,-s*.52);
        shape(round,head,accent,s*1.262,1.421,.99,.161,.496,.117,-s*.78);
      }
    }
    if(!sleep){
      shape(gem,head,gold,0,.919,1.418,.24,.398,.112);
      jewel(head,0,.927,1.538,.157);
    }
  }
  function prop(body,head,action,ease,time){
    if(ease<.05)return;
    if(action==='harp'){
      instrument.makeRotationZ(.115*Math.sin(2*time)).setPosition(0,1.17,1.754).premultiply(body);
      instrument.scale(size.set(ease,ease,ease));
      shape(round,instrument,deep,0,-1.01,0,1.033,.366,.338);
      shape(round,instrument,gold,0,-.87,.12,1.06,.204,.26);
      for(const s of [-1,1]){
        shape(tube,instrument,gold,s*.907,.013,0,.127,2.152,.132,-s*.178);
        shape(round,instrument,ivory,s*1.045,1.026,0,.209,.222,.186);
        jewel(instrument,s*1.046,1.052,.137,.12);
        shape(round,instrument,gold,s*.562,.935,0,.626,.122,.146,s*.188);
      }
      for(let i=-3;i<=3;i++){
        const h=1.668+.04*Math.abs(i);
        shape(tube,instrument,i%2?mint:ivory,i*.212+.026*Math.sin(time*14+i*4),h*.5-.782,0,.025,h,.022);
      }
    }else if(action==='watch'){
      instrument.makeRotationX(Math.PI*.5).setPosition(.513,.017,2.728).premultiply(head);
      instrument.scale(size.set(ease,ease,ease));
      shape(tube,instrument,deep,0,0,0,.296,2.48,.296);
      for(const j of [-1,0,1])shape(tube,instrument,gold,0,j*1.08,0,.352,.28,.36);
      shape(round,instrument,mint,0,1.26,0,.29,.09,.29);
    }else if(action==='pray'||action==='meditate'){
      for(let i=0;i<4;i++){
        const a=time*1.85+Math.PI*i*.5;
        const r=action==='pray'?1.03:1.9;
        jewel(body,r*Math.cos(a),1.39+.5*Math.sin(time*2.48+i*1.3),1.51+r*.41*Math.sin(a),ease*.137);
      }
    }
  }
  function sight(body,head,coat,skin,ease){
    // The eyepiece follows the observer's gaze. Reach from a raised elbow
    // to the underside of that exact barrel instead of waving underneath it.
    wrist.set(.513,-.407,1.964).applyMatrix4(head);
    elbow.set(1.58,2.11,.93).applyMatrix4(body);
    shoulder.set(1.02,1.61,0).applyMatrix4(body);
    const line=(a,b,r,cuff)=>{
      direction.subVectors(b,a);
      const len=direction.length();
      q.setFromUnitVectors(vertical,direction.normalize());
      arm.makeRotationFromQuaternion(q).setPosition(a);
      shape(round,arm,coat,0,len*.5,0,r,len*.5+.265,r);
      if(cuff)shape(tube,arm,gold,0,len-.276,0,r+.036,.137,r+.036);
    };
    const start=direction.set(1.21,.102,0).applyMatrix4(body);
    wrist.lerp(start,1-ease);elbow.lerp(shoulder,.54*(1-ease));
    line(shoulder,elbow,.35,false);line(elbow,wrist,.319,true);
    instrument.identity().setPosition(wrist);
    shape(round,instrument,skin,0,0,0,.338,.365,.338);
  }
  function lantern(hand,root,mat){
    instrument.copy(root);
    mat.makeTranslation(0,-1.52,0).premultiply(hand);
    instrument.copyPosition(mat);
    shape(tube,instrument,gold,0,-.38,0,.058,.57,.058);
    for(const s of [-1,1])shape(tube,instrument,gold,0,-1.011+s*.51,0,.478,.14,.471);
    shape(gem,instrument,mint,0,-1.02,0,.565,.715,.565);
    for(const s of [-1,1])shape(tube,instrument,deep,s*.356,-1.03,0,.057,1.03,.059);
    jewel(instrument,0,-1.802,0,.126);
  }
  return {dress,prop,lantern,sight};
}
