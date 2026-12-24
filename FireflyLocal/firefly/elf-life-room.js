// Keep the room-layout footprints and seat/bed heights shared with navigation.
// The same object coordinates are used by the dollhouse and first-person room.
const gold=0xe0b969,bronze=0x9b793d,jade=0x278779,sea=0x164e59,night=0x14394d,
      cream=0xf7eac9,ivory=0xeee7d6,silver=0xb9cfc5,leaf=0x76bd9b,opal=0x83e2cd;
const tau=Math.PI*2;
export function elvenRooms(T,{shared,group,mesh,box,ball,drum,soft,finish,cloth,glow,plant}){
  const wood=finish(0x6a9991,3),core=finish(0x285460,3);
  const templates=new Map();
  const scale=new T.Vector3(),pos=new T.Vector3(),normal=new T.Matrix3();
  // Group filigree by finish once when each design is first requested. Both
  // geometry and materials are shared for all subsequent copies of the piece.
  function template(root,key){
    const groups=new Map(),out=group();
    root.updateMatrixWorld(true);
    root.traverse(m=>{
      if(!m.isMesh)return;
      const mat=m.material;
      if(!groups.has(mat))groups.set(mat,{p:[],n:[],uv:[],idx:[]});
      const {p,n,uv,idx}=groups.get(mat),offset=p.length/3;
      normal.getNormalMatrix(m.matrixWorld);
      const a=m.geometry.attributes,index=m.geometry.index?.array;
      for(let i=0;i<a.position.count;i++){
        pos.fromBufferAttribute(a.position,i).applyMatrix4(m.matrixWorld);
        p.push(pos.x,pos.y,pos.z);
        scale.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
        n.push(scale.x,scale.y,scale.z);
        uv.push(a.uv?.getX(i)??0,a.uv?.getY(i)??0);
      }
      for(let i=0;i<(index?.length??a.position.count);i++)idx.push(offset+(index?index[i]:i));
    });
    let batch=0;
    for(const [mat,{p,n,uv,idx}] of groups){
      const geo=shared('silver/'+key+'/'+batch++,()=>{
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        g.setIndex(idx);
        return g;
      });
      mesh(out,geo,mat,0,0,0,1,1,1);
    }
    templates.set(key,out);
    return out;
  }
  function inlay(g,col,x,y,z,w,h,d,twist=0){
    const shape=shared('opal',()=>new T.OctahedronGeometry(.5));
    mesh(g,shape,col,x,y,z,w,h,d).rotation.z=twist;
  }
  function ring(g,col,x,y,z,r,wire,pitch=0,yaw=0){
    const shape=shared('orbit'+r+'/'+wire,()=>new T.TorusGeometry(r,wire,5,24));
    mesh(g,shape,col,x,y,z,1,1,1).rotation.set(pitch,yaw,0);
  }
  function arc(g,col,r,points){
    const shape=shared('vine'+r+'/'+points.toString(),()=>new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),9,r,5,false));
    return mesh(g,shape,col,0,0,0,1,1,1);
  }
  function seat(g,w,d,h){
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=s*(w*.5-.28),z=t*(d*.5-.32);
      drum(g,core,x,h*.5,z,.192,h,.193,1.72);
      drum(g,gold,x,.197,z,.241,.194);
      drum(g,bronze,x,h*.82,z,.34,.106);
    }
    box(g,core,0,h-.14,0,w-.14,.43,d-.12);
    box(g,gold,0,h+.037,0,w-.081,.066,d-.05);
  }
  function plume(g,x,y,z,size,side,accent=jade){
    const stem=group(g,x,y,z);
    stem.scale.setScalar(size);
    arc(stem,gold,.047,[[0,0,0],[side*.07,.35,0],[side*.44,.93,0],[side*.6,1.21,0]]);
    for(let i=0;i<3;i++){
      const u=i===0?.036:i===1?.165:.36;
      ball(stem,accent,side*(u+.159),.265+i*.255,0,.195,.438,.126).rotation.z=-side*.97;
      ball(stem,i%2?silver:leaf,side*(u-.074),.38+i*.25,0,.154,.373,.112).rotation.z=side*.16;
    }
    inlay(stem,opal,.6*side,1.21,0,.212,.376,.144,-side*.44);
  }
  function skyDial(g,x,y,z,scale){
    const a=group(g,x,y,z);a.scale.setScalar(scale);
    drum(a,core,0,.099,0,1.38,.154,1.38,.87);
    drum(a,gold,0,.214,0,1.25,.091);
    drum(a,bronze,0,.348,0,.49,.296,.49,.73);
    ball(a,sea,0,1.33,0,1.12,1.12,1.12);
    for(const [r,tilt,turn] of [[.67,1.46,.38],[.79,.15,.68],[.92,-.35,-.54],[1.04,.12,0]])
      ring(a,gold,0,1.33,0,r,.036,tilt,turn);
    inlay(a,opal,0,2.48,0,.235,.46,.235);
    for(const t of [-1,1])ball(a,ivory,t*.98,1.31,.174,.218,.218,.218);
  }
  function bed(g,w,d){
    seat(g,w,d,1.29);
    // Scalloped headboard with gilded silver-wood ribs and central moon gem.
    const p=group(g,0,1.32,-4.065);
    for(let i=-5;i<=5;i++){
      const x=i*.468,h=2.016+2.01*(1-Math.abs(i)/5)**1.77;
      box(p,Math.abs(i)%2?core:wood,x,h*.5,0,.456,h,.379);
      inlay(p,ivory,x,h,.04,.484,.752,.344);
      box(p,gold,x,h*.46,.208,.047,h*.86,.037);
    }
    ring(p,gold,0,1.94,.22,.648,.076);
    inlay(p,opal,0,1.96,.266,.63,1.18,.35);
    for(const s of [-1,1]){
      arc(p,gold,.079,[[0,4.27,.052],[s*.81,3.219,.15],[s*1.79,2.538,.15],[s*2.57,2.38,0]]);
      plume(p,s*.688,.869,.25,1.22,s);
      drum(p,bronze,s*2.58,1.61,0,.215,3.22);
      inlay(p,gold,s*2.58,3.32,0,.334,.661,.333);
    }
    soft(g,ivory,0,1.789,0,5.43,.798,7.96,.24);
    soft(g,cream,0,2.579,-2.91,4.295,.866,1.673,.37).rotation.x=.17;
    soft(g,0x337777,0,2.149,1.137,5.59,.91,6.16,.34);
    soft(g,0xa0d3bc,0,2.573,-1.43,5.62,.3,1.02,.14);
    soft(g,0x1c5161,0,2.448,2.767,5.68,.45,1.796,.195);
    for(const z of [2.15,2.296,3.237,3.39])box(g,gold,0,2.678,z,5.26,.033,.046);
    for(let i=-3;i<=3;i++)box(g,i%2?gold:opal,i*.612,2.685,2.76,.358,.027,.358).rotation.y=.785;
    for(const s of [-1,1])box(g,gold,s*2.011,2.608,.312,.087,.04,2.888);
  }
  function table(g){
    drum(g,core,0,.246,0,3.229,.292,3.229,.93);
    drum(g,gold,0,.403,0,3.074,.078);
    drum(g,wood,0,1.677,0,1.01,2.57,1.01,.687);
    for(let i=0;i<6;i++){
      const root=group(g,0,0,0,i*tau/6);
      arc(root,i%2?bronze:gold,.113,[[1.39,.469,0],[.493,1.23,0],[.529,2.058,0],[1.848,2.987,0]]);
      inlay(root,leaf,.665,1.734,0,.312,.794,.27);
    }
    for(const [y,r,h,c] of [[2.926,4.58,.163,core],[3.06,4.952,.174,gold],[3.239,5.27,.227,wood],[3.39,5.386,.122,gold],[3.488,5.253,.09,ivory]])drum(g,c,0,y,0,r,h);
    for(const r of [2.248,2.377])ring(g,bronze,0,3.533,0,r,.025,Math.PI/2);
    skyDial(g,0,3.547,0,.786);
    for(let i=0;i<8;i++){
      const s=group(g,0,0,0,i*tau/8);
      inlay(s,jade,0,3.54,1.912,.363,.052,.504);
    }
  }
  function chair(g,w,d){
    seat(g,w,d,1.794);
    soft(g,0x618d8a,0,2.006,.114,2.579,.422,2.406,.173);
    const p=group(g,0,1.68,-1.288);
    for(const s of [-1,1]){
      arc(p,core,.117,[[s*1.18,0,0],[s*1.092,2.377,0],[s*.859,3.202,0],[0,4.073,0]]);
      arc(p,gold,.055,[[s*1.16,.16,.119],[s*1.057,2.377,.114],[s*.836,3.2,.111],[0,4.064,.113]]);
      arc(p,wood,.079,[[s*.922,.186,0],[s*.738,1.284,0],[0,2.245,0],[s*.49,3.329,0]]);
      plume(p,s*.24,.608,.093,.922,s);
    }
    inlay(p,gold,0,2.463,0,.668,1.33,.228);
    inlay(p,jade,0,2.463,.115,.432,.933,.179);
    inlay(p,opal,0,4.072,0,.339,.57,.314);
  }
  function sofa(g,w,d){
    seat(g,w,d,.869);
    soft(g,0x215058,0,1.131,.078,w-.225,.6,3.628,.255);
    soft(g,0x1c4c58,0,2.337,-1.396,w-.296,3.129,.944,.295);
    for(const s of [-1,1]){
      const x=s*1.448;
      soft(g,0x519f8b,x,1.688,.526,2.856,.829,2.648,.304);
      soft(g,0x337a74,x,3.037,-.729,2.913,2.34,1.126,.393).rotation.x=-.147;
      soft(g,0x20626a,s*3.176,2.046,.028,.796,2.328,3.56,.354);
      soft(g,s===1?0xedcf94:0xa4ced4,s*2.124,2.791,.442,1.512,1.585,.794,.311).rotation.set(-.225,-s*.281,s*.217);
      arc(g,gold,.087,[[s*3.43,2.44,1.754],[s*3.44,3.349,.245],[s*3.444,4.165,-1.343],[s*3.136,4.87,-1.706]]);
      for(let j=0;j<4;j++){
        const p=group(g,s*(2.436+.235*j),3.638,-1.21);
        const h=.84+.229*j;
        inlay(p,j%2?jade:leaf,0,h*.5,0,.43,h,.388,-s*(.12+j*.054));
        inlay(p,gold,-s*.022,h*.59,.149,.057,h*.829,.091,-s*(.12+j*.054));
      }
      box(g,gold,x,1.73,1.858,2.203,.044,.09);
    }
  }
  function cabinet(g,w,d,tall){
    const h=tall?7.37:3.359;
    seat(g,w,d,.497);
    box(g,core,0,h*.5,-d*.5+.189,w-.24,h-.47,.305);
    for(const s of [-1,1]){
      box(g,wood,s*(w/2-.26),h/2,0,.346,h-.118,d-.18);
      drum(g,gold,s*(w/2-.277),h*.5,.983,.109,h-.472);
      inlay(g,opal,s*(w/2-.277),h-.441,1.021,.246,.617,.126);
    }
    box(g,wood,0,h-.08,0,w,.251,d);
    box(g,gold,0,h-.218,0,w-.156,.068,d);
    for(let i=0;i<(tall?2:3);i++){
      const y=1.036+i*.835;
      box(g,core,0,y,.058,w-.82,.765,1.856);
      box(g,wood,0,y,1,w-1.02,.594,.075);
      for(const s of [-1,1]){
        inlay(g,gold,s*.736,y,1.047,.386,.386,.122);
        ball(g,opal,s*.736,y,1.117,.168,.168,.136);
      }
    }
    if(!tall){skyDial(group(g,.752,h+.065,0),0,0,0,.706);plume(g,-1.49,h+.052,0,.774,1);return;}
    const colors=[0x296264,0x343c66,0xb66948,0x42877e,0xd1c593,0x79537a];
    for(let i=0;i<3;i++){
      const y=2.425+i*1.623;
      box(g,wood,0,y,0,w-.5,.17,d-.051);
      for(let j=0;j<10;j++){
        const x=-2.022+.447*j,h=1.136+.231*Math.cos(i*3.3+j*19.521);
        box(g,colors[(j+i*3)%6],x,y+h/2+.09,.293,.416,h,1.393);
        for(const v of [.228,h-.123])box(g,gold,x,y+v,1,.384,.04,.038);
        if(j%2===0)inlay(g,cream,x,y+.58,1.011,.181,.255,.051);
      }
    }
    for(const s of [-1,1]){
      arc(g,bronze,.086,[[s*2.515,h,.652],[s*1.332,h+.165,.652],[0,h+.741,.652]]);
      plume(g,s*1.884,h+.042,.593,.62,-s);
    }
    inlay(g,opal,0,h+.374,.598,.347,.766,.24);
  }
  function lamp(g,off){
    drum(g,core,0,.164,0,2.188,.274,2.188,.874);
    drum(g,gold,0,.34,0,1.913,.13,1.913,.735);
    for(let j=0;j<4;j++){
      const p=group(g,0,0,0,tau*j/4);
      arc(p,j%2?gold:wood,.078,[[.638,.339,0],[.243,1.97,0],[.371,3.307,0],[.983,4.972,0],[.948,6.262,0],[0,7.509,0]]);
      plume(p,.19,.504,.068,1.251,1);
    }
    ring(g,gold,0,4.993,0,1.026,.064,Math.PI/2);
    ring(g,gold,0,6.478,0,.819,.047,Math.PI/2);
    drum(g,gold,0,7.039,0,.062,.942);
    inlay(g,gold,0,6.881,0,.569,.917,.572);
    inlay(g,off?0x406276:glow,0,5.824,0,1.193,2.342,1.193);
    inlay(g,opal,0,4.439,0,.459,.701,.465);
  }
  function flowers(g){
    drum(g,wood,0,.699,0,1.175,1.17,1.175,1.633);
    drum(g,gold,0,1.349,0,2.03,.154);
    drum(g,night,0,1.427,0,1.891,.057);
    for(let j=0;j<8;j++){
      const a=group(g,0,0,0,tau*j/8);
      inlay(a,j%2?opal:cream,0,.799,.813,.374,.814,.154);
    }
    plant(group(g,0,1.458,0),.568);
    for(let i=0;i<3;i++){
      const g1=group(g,0,1.431,0,tau*i/3),h=2.141+i*.408;
      arc(g1,jade,.044,[[0,0,0],[.343,h*.676,0],[.689,h,0]]);
      const base=group(g1,.686,h,.034);
      for(let t=0;t<5;t++){
        const flower=group(base,0,0,0,tau*t/5);
        ball(flower,i%2?0xbbace5:ivory,.19,.128,.042,.441,.205,.313).rotation.z=.53;
      }
      ball(base,gold,0,.186,0,.326,.318,.318);
    }
  }
  return (p,kind,off,w,d)=>{
    const key=kind+(kind==='lamp'&&off?'Off':'');
    if(!templates.has(key)){
      const g=group();
      if(kind==='bed')bed(g,w,d);
      if(kind==='table')table(g);
      if(kind==='chair')chair(g,w,d);
      if(kind==='sofa')sofa(g,w,d);
      if(kind==='shelf'||kind==='chest')cabinet(g,w,d,kind==='shelf');
      if(kind==='lamp')lamp(g,off);
      if(kind==='plant')flowers(g);
      if(kind==='rug'){
        box(g,finish(0xffffff,5),0,.054,0,w,.097,d);
        for(let j=-16;j<=16;j++)for(const s of [-1,1])box(g,j%2?gold:cream,s*4.54,.054,j*.185,.264,.041,.078);
      }
      template(g,key);
    }
    p.add(templates.get(key).clone(true));
    return p;
  };
}
