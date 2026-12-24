// All geometry is baked into the same two draw calls as a standard port.
// Keep the signal spire, deck and stairs in the collision frame of airports.js.
const moon=0xe9eacb, silver=0xafcfca, cobalt=0x214d65, sea=0x218781,
      reef=0x146362, brass=0xc49348, gold=0xffd384, stone=0x598d91, light=0x67fff4;
const circle=Math.PI*2;
function star({tri},x,y,z,r){
  const point=(a,d)=>[x+d*Math.cos(a),y,z+d*Math.sin(a)];
  for(let j=0;j<8;j++){
    const a=j*circle/8;
    for(const s of [-1,1])tri([x,y,z],point(a,r*(j%2?.67:1)),point(a+s*circle/16,r*.21),s>0?gold:brass,.16);
  }
}
export function starPort(g){
  const {box,beam,post,quad}=g;
  box(0,-1.05,0,24,1.7,16,stone);
  for(const s of [-1,1]){
    box(s*11.8,-.65,0,.52,.35,16,brass);
    box(0,-.65,s*8,24,.35,.26,brass);
    for(const t of [-1,1]){
      const x=s*10.6,z=t*6.75;
      post(x,-11,z,1.28,.78,7,stone);
      post(x,-4,z,.8,1.8,2.7,moon);
      post(x,-2.7,z,1.25,1.49,.28,gold);
      beam([x,-6,z],[s*5,-1,z],.66,stone);
      post(x,0,z,.86,.41,2.6,moon);
      post(x,2.5,z,.44,.72,.43,gold);
      post(x,2.93,z,.7,.44,.44,reef);
      post(x,3.37,z,.08,.48,.69,light,6,.6);
      post(x,4.06,z,.48,.025,1.6,light,6,.8);
    }
    for(let j=-6;j<=6;j++){
      const x=s*10.6,y=1.62+.022*j*j;
      if(j%3===0)post(x,0,j,.095,.06,y,brass,5);
      beam([x,y,j-.5],[x,1.62+.022*(j+1)**2,j+.5],.18,gold);
    }
  }
  for(let i=-7;i<=7;i++)box(0,-.19,i*1.06,23.9,.38,1.043,[moon,silver,moon,moon][Math.abs(i+2)%4]);
  post(0,.012,0,6.4,6.4,.062,cobalt,48);
  for(let i=0;i<48;i++){
    const at=(j,r)=>[r*Math.cos(circle*j/48),.084,r*Math.sin(circle*j/48)];
    for(const [r,w,col] of [[6,.19,brass],[5.12,.078,light],[2.75,.115,gold]])
      quad(at(i,r),at(i,r+w),at(i+1,r+w),at(i+1,r),col,col===light?.68:0);
    beam(at(i,5.43),at(i,i%3===0?5.94:5.62),.08,gold,.4);
  }
  star(g,0,.12,0,5.2);
  // Six ribs curve inward to hold a suspended crystal above the lighthouse.
  const x=-9,z=5.2;
  for(const [y,r,s,h,col] of [[0,2.5,2,1,moon],[1,2,1.85,.26,gold],[1.26,1.85,1,6,moon],
    [7.26,1,2,1,sea],[8.26,2,2.14,.29,gold],[8.55,2.14,.56,.44,cobalt],
    [9,.04,.99,1.36,light],[10.36,.99,.03,3.42,light]]){
    post(x,y,z,r,s,h,col,8,col===light?.74:0);
  }
  for(let j=0;j<6;j++){
    const at=(r,h)=>[x+r*Math.sin(j*circle/6),h,z+r*Math.cos(j*circle/6)];
    beam(at(2.15,.93),at(1.17,6.78),.15,brass);
    beam(at(2.08,8.34),at(1.83,11.55),.17,brass);
    beam(at(1.83,11.55),at(.24,15.38),.14,gold);
  }
  post(x,14.94,z,.44,.035,3.8,gold);
}
export function windSailer(g){
  const {tri,quad,beam,post,box}=g;
  // A dhow hull with a raised prow and split, fluted tail. The old helm's
  // pivot is preserved at +5.2 so first-person hands still meet the handles.
  function section(i,j,s){
    const t=(i-9)/9,u=j/4,h=Math.abs(t);
    return [11.6*t,1.41+2.25*h**4-(1-u)*(1.89-1.65*h*h),
      s*(.044+2.82*(1-h*h)*Math.sin(.12+u*1.63))];
  }
  for(let i=0;i<18;i++){
    const left=section(i,4,-1),right=section(i,4,1);
    quad(left,right,section(i+1,4,1),section(i+1,4,-1),i%2?reef:sea);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        quad(section(i,j,s),section(i+1,j,s),section(i+1,j+1,s),section(i,j+1,s),
          [cobalt,reef,silver,moon][j]);
        if(j===2||j===3)beam(section(i,j,s),section(i+1,j,s),.105,brass);
      }
      const rail=k=>{const [x,y,z]=section(k,4,s);return [x,y+.83+.92*Math.abs((k-9)/9)**4,z];};
      if(i%2===0)beam(section(i,4,s),rail(i),.11,gold);
      beam(rail(i),rail(i+1),.136,gold);
      if(i%3===0){
        const [x,y,z]=rail(i);
        post(x,y,z,.19,.04,.69,light,6,.66);
      }
    }
  }
  post(0,-.26,0,1.8,2.1,.63,brass,12);
  post(0,-.86,0,.06,1.14,.65,light,6,.49);
  const pole=-3.85;
  // The split lateen sail is a curved surface with alternating fabric gores.
  // It stays aft of the pilot's head, leaving the entire forward view clear.
  post(pole,1.44,0,.23,.12,23,brass);
  post(pole,24.4,0,.4,0,1.84,light,6,.62);
  function sail(t,u){
    const stretch=Math.sin(Math.PI*t)**.67;
    return [pole+13.5*stretch*u-.72*Math.sin(Math.PI*t),5+18.8*t+1.65*u*stretch,
      -2.4*Math.sin(u*Math.PI)*stretch];
  }
  for(let i=0;i<16;i++){
    const a=i/16,b=(i+1)/16;
    for(let j=0;j<7;j++){
      const from=j/7,to=(j+1)/7;
      const color=[reef,sea,moon,silver,moon,sea,cobalt][j];
      const v=[sail(a,from),sail(a,to),sail(b,to),sail(b,from)];
      if(i===0)tri(v[0],v[2],v[3],color);
      else if(i===15)tri(v[0],v[1],v[2],color);
      else quad(...v,color);
    }
    for(const t of [2/7,5/7,1])beam(sail(a,t),sail(b,t),t===1?.21:.084,gold);
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      // Swept leaf-like flight feathers. The shader bends the ribs and webbing
      // together around their planted roots, using the existing ship clock.
      const feather=(t,u)=>{
        const spread=Math.sin(Math.PI*t)**.67;
        return [6.7-i*4.26-(5.2+i*2.07)*t-3.6*spread*u,2.4+(6-i*.74)*t+4.9*t*t+.97*spread*(1-u*u),
          s*(1.86+(16.4-i*2.31)*t+u*spread*.39)];
      };
      for(let j=0;j<10;j++){
        const a=j/10,b=(j+1)/10;
        for(let k=0;k<4;k++){
          const m=k/4,n=(k+1)/4,col=[sea,moon,silver,reef][k];
          const vertices=[feather(a,m),feather(b,m),feather(b,n),feather(a,n)];
          if(j===0)tri(vertices[0],vertices[1],vertices[2],col,-3);
          else if(j===9)tri(vertices[0],vertices[1],vertices[3],col,-3);
          else quad(...vertices,col,-3);
        }
        beam(feather(a,0),feather(b,0),.18,gold,-3);
        beam(feather(a,.51),feather(b,.51),.086,light,-4);
      }
    }
    for(let j=0;j<3;j++){
      const start=[-7-j*.1,2.56+j*.53,s*.88],tip=[-17-j*2,3+j*3.47,s*(4.39-j*.53)];
      const centre=[-12-j,3.7+j*2.26,s*(3.6-j*.35)];
      tri(start,centre,tip,j%2?silver:reef);
      beam(start,tip,.17,gold);
      beam(centre,tip,.11,light,.55);
    }
    for(let j=0;j<4;j++){
      const point=n=>[9+n*.84,2.29+n*.41+.107*n*n,s*(1.2-n*.28)];
      beam(point(j),point(j+1),.22,gold);
    }
    beam([pole,18.72,0],[-8,2,s*1.47],.089,brass);
  }
  post(12.34,5.56,0,.04,.44,.54,light,6,.85);
  post(12.34,6.1,0,.44,0,1.61,light,6,.81);
  box(pole,2,0,2.48,.47,3.44,cobalt);
  star(g,pole,2.28,0,1.15);
}
