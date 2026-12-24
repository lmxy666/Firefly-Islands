// Local coordinates and the seat, lamp and mattress sockets stay identical
// between the cutaway editor and a visitor's first-person view.
const tau=Math.PI*2;
const sign=[-1,1];
const ebony=0x322337,walnut=0x552e37,rosewood=0x754346,oro=0xdcb077,
  lead=0x282235,brass=0x936041,silver=0xb6abb7,ivory=0xf6e4c4;
function coffinOutline(T){
  const points=[[-.55,-1],[-1,-.56],[-.65,.98],[-.51,1],[.51,1],[.65,.98],[1,-.56],[.55,-1]];
  const p=[],uv=[];
  function put([x,z],y){p.push(x,y,z);uv.push(.5+.5*x,.5+.5*z);}
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    put([0,0],1);put(a,1);put(b,1);
    put([0,0],0);put(b,0);put(a,0);
    put(a,0);put(b,0);put(a,1);
    put(b,0);put(b,1);put(a,1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
  g.computeVertexNormals();return g;
}
export function nocturnalRooms(T,{shared,mesh,group,box,ball,drum,soft,finish,cloth,glow}){
  const red=cloth(0x902842),berry=cloth(0x5e1e38),dark=finish(ebony,3),ash=finish(walnut,3),
    velvet=cloth(0xaa3851),onyx=finish(0x524451,7),stone=finish(0x8f8391,7);
  const slab=shared('bier',()=>coffinOutline(T));
  // A pierced Gothic arch with two supporting piers and a jewel at the apex.
  function arch(p,x,y,z,w,h,r=.113,c=oro){
    for(const s of sign){
      box(p,c,x+s*w/2,y+h*.314,z,r,h*.637,r);
      const length=Math.hypot(w/2,h*.383);
      box(p,c,x+s*w*.25,y+h*.812,z,r,length+.041,r).rotation.z=s*Math.atan2(w/2,h*.383);
    }
    box(p,oro,x,y+h,z,.16,.16,.16).rotation.z=.785;
  }
  function candle(p,x,y,z,k,off){
    drum(p,oro,x,y+.012,z,.419*k,.062,.419*k);
    drum(p,ivory,x,y+.29*k,z,.216*k,.55*k);
    drum(p,lead,x,y+.585*k,z,.029*k,.108*k);
    if(!off){
      ball(p,glow,x,y+.729*k,z,.159*k,.348*k,.158*k).rotation.z=-.11;
      ball(p,glow,x+.023*k,y+.839*k,z,.076*k,.213*k,.089*k).rotation.z=-.32;
    }
  }
  function rose(p,x,y,z,k,spin){
    const g=group(p,x,y,z,spin);
    for(let i=0;i<9;i++){
      const o=group(g,0,0,0,i*2.397);
      ball(o,i<5?0x351631:0x80142e,0,i*.018,i<5?.219*k:.114*k,i<5?.455*k:.279*k,.49*k,.249*k).rotation.x=i<5?.43:.19;
    }
    ball(g,0xd54759,0,.184*k,0,.197*k,.252*k,.204*k);
  }
  return (p,kind,off,w,d)=>{
    function legs(h,k=.207){
      for(const s of sign)for(const t of sign){
        const x=s*(w/2-k),z=t*(d/2-k);
        box(p,dark,x,h*.5,z,k,h,k);
        box(p,brass,x,.16,z,k*1.29,.227,k*1.24);
        box(p,oro,x,h*.76,z,k*1.17,.076,k*1.16);
      }
    }
    if(kind==='bed'){
      // Chamfered shoulders, tapered foot and a raised, hinged velvet lid.
      const bier=(color,y,h,k=1)=>mesh(p,slab,color,0,y,0,w*.483*k,h,d*.486*k);
      bier(onyx,.041,.342,.93);bier(brass,.36,.14,.98);
      bier(ash,.446,1.469,.97);bier(dark,.57,.354,1);
      bier(oro,1.635,.069,.995);bier(dark,1.74,.39,1);
      bier(oro,2.063,.08,1.01);bier(berry,2.134,.164,.927);
      bier(red,2.278,.101,.864);
      soft(p,velvet,0,2.636,-2.39,3.23,.581,1.875,.259).rotation.x=.11;
      for(const s of sign){
        for(const z of [-1.64,.57,2.22]){
          const g=group(p,s*(2.398-(z+2.27)*.134),1.22,z,-s*1.433);
          box(g,brass,0,0,0,.8,.278,.13);
          box(g,oro,0,-.021,0,.58,.088,.31);
        }
        box(p,oro,s*.48,1.27,4.011,.31,.31,.16).rotation.z=.785;
      }
      const lid=group(p,-2.02,2.03,0);
      lid.rotation.z=1.498;
      for(const [c,y,h,k] of [[dark,0,.312,1],[oro,.31,.061,.955],[berry,.363,.073,.912]]){
        mesh(lid,slab,c,2.201,y,0,w*.471*k,h,d*.48*k);
      }
      // An open lid shows its inner lining more often than its carved
      // face. Keep every boss within the footprint used for path-finding.
      for(const [c,y,h,k] of [[oro,-.049,.061,.946],[berry,-.083,.052,.91],[velvet,-.129,.068,.837]]){
        mesh(lid,slab,c,2.201,y,0,w*.471*k,h,d*.48*k);
      }
      for(const s of sign){
        box(lid,brass,2.201,-.152,s*1.821,.069,.074,1.496);
        box(lid,oro,2.201,-.16,s*2.59,.213,.076,.213).rotation.y=.785;
        for(let j=0;j<4;j++){
          const x=2.201+s*(.221+j*.259),z=-.9+.446*j;
          box(lid,oro,x,-.171,z,.058,.076,.559).rotation.y=(j<2?s:-s)*.41;
        }
      }
      box(lid,oro,2.201,-.189,-.32,.76,.124,.76).rotation.y=.785;
      box(lid,0x68223b,2.201,-.252,-.32,.554,.104,.554).rotation.y=.785;
      box(lid,0xc65852,2.201,-.313,-.32,.318,.057,.318).rotation.y=.785;
      for(const [x,z,u,v] of [[2.235,0,.145,4.86],[2.235,-1.16,2.28,.147]])
        box(lid,oro,x,.47,z,u,.088,v);
      box(lid,brass,2.235,.503,-1.16,.71,.071,.71).rotation.y=.785;
      box(lid,0xc33756,2.235,.56,-1.16,.376,.155,.376).rotation.y=.785;
    }else if(kind==='chair'||kind==='sofa'){
      const low=kind==='sofa',top=low?4.35:5.21,back=-d/2+.26;
      legs(1.79);
      box(p,dark,0,1.62,0,w-.1,.395,d-.11);
      box(p,brass,0,1.787,0,w-.074,.076,d-.105);
      soft(p,velvet,0,2.013,.125,w-.27,.49,d-.38,.22);
      soft(p,berry,0,(top+2)*.5-.294,back,w-.417,top-2+.036,.43,.171);
      for(const s of sign){
        const x=s*(w*.5-.173);
        box(p,dark,x,(top+1.51)/2,back,.231,top-1.41,.338);
        drum(p,oro,x,top+.215,back,.312,.45,.312,.02);
        if(low){
          box(p,dark,x,2.486,d*.37,.193,1.88,.293);
          soft(p,red,x,3.365,.018,.445,.408,d-.193);
          soft(p,cloth(s<0?0xcc8849:0x825775),s*2.31,3.14,-.916,1.43,1.41,.64,.234).rotation.z=s*.186;
        }
      }
      const arches=low?3:1;
      for(let j=0;j<arches;j++){
        const x=(j-(arches-1)/2)*(w-.38)/arches;
        arch(p,x,2.183,back+.261,(w-.55)/arches,top-1.785,.121,brass);
        box(p,oro,x,top-.286,back+.301,.324,.324,.059).rotation.z=.785;
      }
    }else if(kind==='table'){
      for(const [y,k,h,j,c] of [[.164,3.38,.271,.86,dark],[.401,2.87,.216,.8,brass],[1.047,1.473,1.37,.53,ash],[1.78,1.22,.21,1,oro],[2.4,1.121,1.17,1.56,ash],[2.971,3.98,.329,1.13,dark],[3.131,5.217,.305,1,ash],[3.244,5.28,.074,1,oro],[3.29,4.391,.061,1,red]])
        drum(p,c,0,y,0,k,h,k,j);
      candle(p,-.97,3.33,-.74,1.25,off);
      for(const x of [-.85,.89]){
        drum(p,oro,x,3.36,.56,.862,.061);
        drum(p,silver,x,3.412,.56,.724,.074);
        drum(p,brass,x*.717,3.533,-.134,.071,.39);
        drum(p,oro,x*.717,3.823,-.134,.186,.418,.186,2.416);
        drum(p,0x73152e,x*.717,4.034,-.134,.363,.013);
      }
    }else if(kind==='shelf'){
      box(p,dark,0,3.96,-.823,5.407,7.828,.272);
      for(const s of sign){
        box(p,ash,s*2.483,3.989,0,.342,7.874,2.04);
        box(p,brass,s*2.486,3.906,1.044,.174,7.699,.111);
      }
      const books=[0x344467,0x614174,0x823548,0x426164,0x492833,0xa46337];
      for(let j=0;j<=4;j++){
        const y=.329+j*1.757;
        box(p,dark,0,y,0,w-.147,.176,2.176);
        box(p,oro,0,y,1.102,w-.135,.056,.087);
        if(j===4)break;
        for(let i=0;i<10;i++){
          const n=i+15*j,x=(i-4.5)*.45,h=.817+.672*Math.abs(Math.sin(n*7.35));
          const z=(i%3)*.087;
          box(p,books[(n*7+(n%4))%6],x,y+h/2+.105,z,.39,h,1.31);
          box(p,i%3?oro:silver,x,y+h*.788+.1,z+.668,.328,.066,.036);
        }
      }
      for(const i of [-1,0,1])arch(p,i*1.476,7.476,.821,1.36,1.032,.098,brass);
    }else if(kind==='chest'){
      box(p,onyx,0,1.37,0,w-.19,2.476,d-.183);
      for(const y of [.204,2.543])box(p,stone,0,y,0,w,.291,d);
      for(const s of sign)box(p,brass,s*1.397,1.428,0,.239,2.727,d+.015);
      box(p,oro,0,1.731,1.121,.72,.72,.121).rotation.z=.785;
      ball(p,lead,0,1.73,1.218,.19,.31,.132);
    }else if(kind==='lamp'){
      for(const [y,w,h,k,c] of [[.152,1.911,.241,.8,lead],[.414,1.226,.403,.69,brass],[2.525,.373,4.051,.681,ebony],[1.165,.616,.148,.968,oro],[3.745,.636,.197,.784,oro],[4.81,.356,.86,1.236,brass]])drum(p,c,0,y,0,w,h,w,k);
      for(const s of sign)box(p,brass,.446*s,4.271,0,.111,1.3,.124).rotation.z=-s*.757;
      for(const i of [-1,0,1])candle(p,i*.875,i?4.75:5.2,0,i?1.157:1.448,off);
    }else if(kind==='plant'){
      drum(p,onyx,0,.61,0,1.15,1.193,1.15,1.612);
      drum(p,brass,0,1.155,0,1.956,.184);
      drum(p,ebony,0,1.258,0,1.636,.085);
      for(let j=0;j<4;j++){
        const a=j*2.4,x=Math.cos(a)*.72,z=Math.sin(a)*.72,h=1.375+j*.32;
        drum(p,0x35574a,x,1.26+h/2,z,.096,h);
        for(const s of sign)ball(p,0x43725a,x+s*.171,1.666+j*.237,z,.31,.667,.291).rotation.z=-s*.78;
        rose(p,x,1.225+h,z,1.197,a);
      }
    }else if(kind==='rug')box(p,finish(0xffffff,5),0,.055,0,w,.093,d);
    return p;
  };
}

// The head of each through-arch is one shared, pierced spandrel. Its
// profile and the bronze moulding follow the same two parabolic ribs.
// Nothing projects into the navigable width below the spring line.
export function vaultPortals(T,{box,mesh,shared,group}){
  const n=7,spring=6.06,crown=8.09;
  const u=t=>1-t*t,y=t=>spring+(crown-spring)*t*(1.34-.34*t);
  const stone=shared('passage-head',()=>{
    const pos=[];
    function quad(a,b,c,d){pos.push(...a,...b,...c,...a,...c,...d);}
    for(const s of sign)for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n,x=s*u(a),v=s*u(b),h=y(a),g=y(b);
      quad([x,h,-s],[v,g,-s],[v,8.396,-s],[x,8.396,-s]);
      quad([v,g,s],[x,h,s],[x,8.396,s],[v,8.396,s]);
      quad([x,h,s],[v,g,s],[v,g,-s],[x,h,-s]);
    }
    const q=new T.BufferGeometry();
    q.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
    q.computeVertexNormals();
    return q;
  });
  return function portal(parent,r,w,edit=false){
    const radius=r.w-.53,half=w/2;
    const curve=!edit&&r.round?radius-Math.sqrt(Math.max(0,radius*radius-(half+.29)**2)):0;
    const g=group(parent,0,0,(edit?1.05:.82)+curve),ash=0x8a7991;
    mesh(g,stone,0x504259,0,0,-.35,half,1,.361);
    box(g,ebony,0,8.28,-.13,w+.87,.343,.458);
    box(g,brass,0,8.448,.087,w+.99,.106,.161);
    for(const s of sign){
      const x=s*(half+.24);
      box(g,lead,x,3.039,-.32,.48,6.09,1.1);
      box(g,ash,x,3.17,.196,.333,5.691,.222);
      box(g,brass,x,3.19,.309,.095,5.208,.041);
      for(const [v,h,c,k] of [[.234,.47,ash,.62],[.49,.124,oro,.59],[5.855,.114,brass,.53],[6.049,.291,ash,.647],[6.231,.112,oro,.675]]){
        box(g,c,x,v,-.171,k,h,1.21);
      }
      for(let i=0;i<n;i++){
        const a=i/n,b=(i+1)/n,dx=s*half*(u(b)-u(a)),dy=y(b)-y(a);
        const cx=s*half*(u(a)+u(b))/2,cy=(y(a)+y(b))/2;
        for(const [c,k,z,d] of [[ash,.366,.093,.377],[oro,.077,.295,.058]]){
          box(g,c,cx,cy,z,k,Math.hypot(dx,dy)+.068,d).rotation.z=-Math.atan2(dx,dy);
        }
      }
    }
    box(g,oro,0,8.044,.335,.584,.584,.176).rotation.z=Math.PI/4;
    box(g,0x981b46,0,8.044,.441,.368,.368,.102).rotation.z=Math.PI/4;
  };
}

export function stoneScreen(g,len,height,{box,oak,walnut,gold}){
  if(len<.09||height<.15)return;
  const h=Math.min(2.83,height*.32);
  if(h>.6){
    box(g,walnut,0,h*.5,.064,len,h,.123);
    box(g,oak,0,h-.18,.139,len,.224,.153);
    box(g,gold,0,h-.083,.232,len,.054,.052);
    box(g,oak,0,.16,.167,len,.278,.183);
    const n=Math.ceil(len/2.416);
    for(let i=0;i<n;i++){
      const w=len/n;
      if(w<.56)break;
      const x=(i-n*.5+.5)*w;
      box(g,oak,x,h*.509,.154,w*.813,h*.64,.111);
      if(w>1.1&&h>1.53)box(g,brass,x,h*.524,.217,.365,.365,.048).rotation.z=Math.PI/4;
    }
  }
  if(height>2){
    box(g,walnut,0,height-.291,.16,len,.561,.256);
    box(g,gold,0,height-.488,.311,len,.061,.091);
  }
}
export function tracery(g,span,h,box){
  // Open leadwork around real glazing. The center admits the view outside.
  const width=span*.482;
  for(const s of sign){
    const height=Math.min(h*.317,width*1.124);
    const x=s*width*.503,y=.5*h-height*.5;
    box(g,lead,x,y,.036,.084,Math.hypot(width,height),.092).rotation.z=s*Math.atan2(width,height);
    box(g,brass,s*span*.386,0,.021,.062,h,.096);
    box(g,0x92304b,s*span*.39,-h*.294,.061,.218,.218,.052).rotation.z=.785;
  }
  box(g,lead,0,0,.025,.128,h,.109);
  box(g,oro,0,h*.222,.047,.34,.34,.137).rotation.z=.785;
}

// Shallow diagonal ribs leave the full walkable volume free, even in
// a low crypt. Their mesh is clipped by the same stairwell as the ceiling.
export function ribVault(r,base,h,w,d,{box,drum,group}){
  if(h<9||w<4||d<4)return;
  const g=group(base);
  g.userData.vault=true;
  const crypt=r.part?.kind==='basement',archive=r.pose.form.noctis==='library';
  const broad=Math.min(w,d)>11;
  const ash=crypt?0x70576a:archive?0x694352:0x78657a;
  const band=crypt?0xab927f:archive?0xd49358:0xc1966b;
  const top=h-.226,fall=Math.min(.92,.127*Math.min(w,d),.45*(h-7.74));
  function beam(x1,y1,z1,x2,y2,z2,color,b,t){
    const flat=Math.hypot(x2-x1,z2-z1),len=Math.hypot(y2-y1,flat);
    const m=box(g,color,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,b,t,len+.019);
    m.rotation.set(-Math.atan2(y2-y1,flat),Math.atan2(x2-x1,z2-z1),0,'YXZ');
  }
  function rib(x,z,thin=false){
    const thick=thin?.25:broad?.49:.382;
    const y=t=>top-fall*(.22*t+.78*t*t*t)-(thin?.035:0);
    const n=thin?3:5;
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n,v=y(a),u=y(b);
      beam(a*x,v,a*z,b*x,u,b*z,ash,thick,.296);
      if(!thin)beam(a*x,v-.168,a*z,b*x,u-.168,b*z,band,.078,.061);
    }
  }
  if(r.round){
    for(let i=0;i<8;i++)rib(.989*w*Math.sin(i*tau/8),.989*w*Math.cos(i*tau/8),i%2===0);
  }else{
    for(const a of sign)for(const b of sign)rib(a*(w-.24),b*(d-.24));
    if(broad)for(const a of sign){rib(a*(w-.23),0,true);rib(0,a*(d-.23),true);}
  }
  const k=broad?1.31:1;
  drum(g,ebony,0,top-.198,0,k*1.96,.25);
  drum(g,band,0,top-.337,0,k*1.694,.087);
  drum(g,lead,0,top-.407,0,k*1.523,.075);
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    box(g,band,k*.467*Math.sin(a),top-.449,k*.467*Math.cos(a),.1,.083,k*.404).rotation.y=a;
  }
  drum(g,oro,0,top-.497,0,k*.632,.15);
  drum(g,archive?0x4578a2:0x99344f,0,top-.61,0,k*.51,.171,k*.51,.71);
}
