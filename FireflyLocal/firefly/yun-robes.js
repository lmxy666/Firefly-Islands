// The same instanced rig is used outdoors, inside the house and in flight.
// Outfit pieces use body, head and sleeve joints; there is no second crowd.
export const robeTones=[0x498781,0xba6460,0x477496,0x8774ad,0x48606c,0x449979,0xcf825a];
const white=0xffefd6,bronze=0xd4974f,glint=0xffdc89,belt=0x354459,jade=0x53d8bb;
export function dressAdept({shape,tube,round},body,head,hair,skin,coat,p,bundled,sit,sleep){
  const hairPin=(p.id%3)!==0,long=p.id%2===0;
  const scarf=p.id%3===2?0xf9d0a2:white;
  const sway=.08*Math.sin(p.elapsed*2.17+p.id);
  // Layered cross-collar, contrasting inner lapel, hem and suspended sash.
  shape(tube,body,coat,0,.85,0,1.2,2.14,.98);
  shape(round,body,scarf,0,1.95,-.02,1.01,.39,.86);
  for(const s of [-1,1]){
    shape(round,body,scarf,s*.37,1.42,s>0?.84:.93,.193,.88,.13,-s*.64);
    shape(round,body,bronze,s*.57,1.4,s>0?.80:.91,.064,.83,.146,-s*.64);
  }
  if(!sit&&!sleep){
    shape(tube,body,scarf,0,-.76,0,1.23,1.62,1.11);
    shape(tube,body,coat,0,-.58,0,1.3,1.55,1.15);
    shape(tube,body,bronze,0,-1.31,0,1.29,.108,1.14);
    shape(round,body,scarf,-.39,-.52,1.04,.168,.85,.13,-.31+sway);
    shape(round,body,coat,.41,-.58,1.01,.54,.76,.12,.34);
  }
  shape(tube,body,belt,0,.34,0,1.34,.41,1.097);
  shape(tube,body,glint,0,.23,0,1.35,.073,1.113);
  shape(round,body,glint,0,.37,1.08,.305,.288,.114);
  shape(round,body,jade,0,.37,1.17,.18,.17,.086);
  shape(round,body,bronze,.92,.05,.82,.057,.49,.057,-.11+sway);
  shape(round,body,jade,.99,-.36,.81,.201,.27,.079,-.11+sway);
  if(bundled)shape(round,body,white,0,1.75,-.22,1.58,.52,.96);
  shape(round,head,hair,0,.16,-.29,1.51,1.49,1.49);
  shape(round,head,skin,0,-.057,.22,1.405,1.28,1.246);
  shape(round,head,skin,0,-.14,1.419,.136,.137,.117);
  shape(round,head,hair,0,.97,-.12,1.49,.81,1.32);
  for(const s of [-1,1]){
    shape(round,head,hair,s*1.19,.33,.47,.314,.843,.49,s*.14);
    shape(round,head,skin,s*1.344,-.16,.18,.219,.34,.267);
    shape(round,head,hair,s*.62,1.025,.96,.848,.338,.42,s*.26);
    shape(round,head,hair,s*.546,.378,1.411,.231,.075,.049,s*.096);
    shape(round,head,0x251e2b,s*.534,.01,1.41,sleep?.224:.15,sleep?.046:.221,.091);
    if(!sleep)shape(round,head,white,s*.542-.022,.093,1.495,.039,.048,.03);
    shape(round,head,0xee9279,s*.855,-.264,1.244,.207,.093,.071);
    shape(round,head,hair,s*1.279,-.63,.455,.153,long?1.17:.73,.214,s*.04+sway);
    if(long){
      shape(round,head,bronze,s*1.34,-.57,.285,.076,.231,.067);
      shape(round,head,jade,s*1.34,-.82,.294,.121,.19,.13);
    }
  }
  if(sleep)return;
  if(long)shape(round,head,hair,0,-.91,-1.27,.81,1.974,.53,sway);
  shape(tube,head,bronze,0,1.57,-.46,.716,.288,.743);
  shape(round,head,hair,0,1.921,-.46,.671,.663,.707);
  shape(tube,head,hairPin?coat:bronze,0,1.774,-.443,.766,.118,.782);
  shape(round,head,glint,0,1.938,-.418,1.304,.081,.074,.186);
  shape(round,head,jade,1.211,2.18,-.418,.15,.166,.17);
  if(hairPin){
    shape(round,head,bronze,1.18,1.74,-.381,.03,.427,.04,-.12+sway);
    shape(round,head,jade,1.14,1.265,-.381,.133,.257,.098,-.12+sway);
  }else{
    shape(tube,head,glint,0,2.268,-.464,.53,.53,.53);
    shape(round,head,jade,0,2.25,.005,.16,.238,.128);
  }
}
