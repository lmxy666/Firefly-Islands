// The same articulated outfit is used in the streets, inside the houses
// and at the helm. The scallops move with a single pivot at the shoulder.
export const courtColors={
  coat:[0x8e2840,0x434577,0x49364d,0x562c64,0x294760],
  skin:[0xf9d6c9,0xf1d7e0,0xe2b8b2,0xe5c5cc],
  hair:[0x261934,0x311e37,0x482333,0xc7bacf,0x211d30,0x4d415f]
};
export function mantle(T){
  const g=new T.BufferGeometry(),p=[],ix=[];
  const ring=25;
  for(let row=0;row<5;row++)for(let i=0;i<ring;i++){
    const a=(i-12)*.111,t=row/4;
    const pleat=Math.cos(Math.PI*i/2);
    const x=Math.sin(a)*(1.44+t*(.35+.072*pleat));
    const y=1.65-t*(3.29+.39*pleat*t);
    const z=-Math.cos(a)*(.96+t*(.74+.17*pleat))-.1-t*.28;
    p.push(x,y,z);
    if(!row||!i)continue;
    const c=i+ring*row;
    ix.push(c-ring-1,c-ring,c,c-ring-1,c,c-1,c,c-ring,c-ring-1,c-1,c,c-ring-1);
  }
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
  g.setIndex(ix.slice());
  // Separate inner-face normals; never average opposite winding to zero.
  const fabric=g.toNonIndexed();g.dispose();fabric.computeVertexNormals();
  return fabric;
}
// The handle follows the wrist. Its cage swings around a vertical rest pose
// instead of inheriting the rotation of the forearm. Reuse the existing
// joint batches and billboard stream, even when all four posts are staffed.
export function createWatchLight(T,{shape,tube,gem,cue}){
  const hanging=new T.Matrix4(),pin=new T.Matrix4(),spark=new T.Color();
  return (hand,root,p)=>{
    const walking=p.action==='walk';
    const t=walking?p.stride:p.elapsed;
    const swing=walking?.132*Math.sin(t-.63):.026*Math.sin(2.1*t);
    const flicker=.93+.052*Math.sin(5.12*t)+.061*Math.sin(2.216*t);
    pin.makeTranslation(0,-1.53,0).premultiply(hand);
    hanging.copy(root).copyPosition(pin).multiply(pin.makeRotationX(swing));
    for(const side of [-1,1]){
      shape(tube,hanging,0xdaa24c,side*.237,-.31,0,.046,.64,.047,side*.69);
      shape(tube,hanging,0x58323d,side*.443,-1.046,0,.059,1.09,.061);
    }
    shape(tube,hanging,0xfaaf58,0,-.531,0,.55,.194,.515);
    shape(tube,hanging,0xe5a049,0,-1.573,0,.52,.211,.517);
    shape(gem,hanging,0xd29158,0,-1.82,0,.164,.266,.171);
    shape(gem,hanging,0xb7fbff,0,-1.053,0,.507,.752,.507);
    gem.setColorAt(gem.count-1,spark.setRGB(.57*flicker,1.71*flicker,2.76*flicker));
    pin.makeTranslation(0,-1.02,0).premultiply(hanging);
    cue.setMatrixAt(cue.count++,hanging.makeScale(5.8*flicker,4,1).copyPosition(pin));
  };
}

export function vampireRig(T,{round,tube,shape,cone,gem,cape}){
  const fabric=new T.Matrix4();
  return function dress(body,head,hair,skin,coat,p,winter,sit,sleep){
    const id=p.id,house=(id+(id>>>6))%4;
    const trim=[0xe9bb74,0xc5c5dd,0xeaba80,0xcdb0e8][house];
    const velvet=[0xac2039,0x643661,0x891932,0x7b294f][house];
    const stone=house===1?0x76e9fd:0xff3544;
    const lace=0xf0dcbe,ink=0x241b33;
    const closed=sleep||p.action==='pray'&&p.elapsed>.45&&p.remaining>.42;
    const nod=p.action==='walk'?Math.sin(p.stride)*.061:.016*Math.sin(p.elapsed*2);
    if(!sleep&&!sit){
      fabric.makeRotationX(.035+nod+(p.action==='walk'?.1:0)).premultiply(body);
      shape(cape,fabric,velvet,0,0,0,1,.985,1);
      shape(cape,fabric,ink,0,.035,-.044,1.013,.93,1.027);
    }
    shape(tube,body,coat,0,.81,0,1.19,2.23,.94);
    shape(tube,body,ink,0,.37,0,1.215,.21,.945);
    shape(gem,body,trim,0,.4,.915,.29,.21,.1);
    if(!sleep){
      shape(round,body,winter?0xeaeadf:velvet,0,1.84,-.13,1.34,winter?.44:.29,1.01);
      for(const sign of [-1,1]){
        shape(cone,body,ink,sign*1.14,2.41,-.61,.82,2.08,.73,-sign*.63);
        shape(cone,body,velvet,sign*1.19,2.44,-.39,.664,1.98,.54,-sign*.63);
        shape(round,body,trim,sign*.43,1.25,.79,.071,.75,.108,-sign*.63);
        shape(round,body,lace,sign*.149,1.29,.89,.18,.5,.12,-sign*.17);
        shape(gem,body,trim,sign*1.19,1.58,.36,.23,.24,.17);
      }
      shape(gem,body,trim,0,1.54,1.04,.295,.38,.18);
      shape(gem,body,stone,0,1.54,1.093,.2,.265,.189);
    }
    shape(round,head,hair,0,.24,-.23,1.51,1.4,1.41);
    shape(round,head,skin,0,0,.254,1.39,1.27,1.25);
    shape(round,head,0xa64c60,0,-.51,1.405,.354,.054,.052);
    shape(round,head,skin,0,-.196,1.47,.145,.118,.087);
    for(const sign of [-1,1]){
      const s=sign;
      shape(cone,head,skin,1.46*s,.004,.24,.343,.92,.281,-s*.98);
      shape(round,head,0xdb8394,1.475*s,-.026,.43,.123,.196,.077,-s*.98);
      shape(round,head,hair,1.177*s,.46,.664,.337,.805,.44,s*.31);
      shape(round,head,hair,.66*s,1.028,.888,.91,.413,.493,s*.306);
      shape(round,head,hair,.57*s,.393,1.4,.291,.046,.074,s*.18);
      shape(round,head,ink,s*.514,.006,1.409,closed?.21:.164,closed?.041:.229,.095);
      if(!closed){
        shape(round,head,0xef2b42,s*.514,-.028,1.475,.087,.123,.04);
        shape(round,head,0xffefda,s*.514-.03,.066,1.51,.039,.04,.023);
      }
      shape(cone,head,0xfff2d6,s*.219,-.594,1.42,.086,.25,.069,Math.PI-.19*s);
      if(house%2&&!sleep)shape(gem,head,stone,s*1.48,-.329,.347,.105,.233,.127);
      if(house===1||house===2)shape(round,head,hair,s*1.019,-.149,-.472,.574,sleep?.86:1.48,.623,-s*.19);
    }
    if((house===0||house===2)&&!sleep){
      shape(gem,head,trim,0,1.056,1.2,.213,.396,.147);
      shape(gem,head,stone,0,1.015,1.273,.127,.236,.095);
      for(const s of [-1,1])shape(round,head,trim,s*.726,1.162,.983,.737,.053,.21,.213*s);
    }else if(house===3&&!sleep){
      shape(round,head,hair,0,1.263,-.817,.853,.814,.87);
      shape(tube,head,velvet,0,1.42,-.691,.923,.317,.913);
      shape(gem,head,trim,.847,1.48,-.31,.407,.228,.264);
    }
  };
}
