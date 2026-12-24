// The same placement footprints, seats, bed height, lamp socket and reach
// as the common furniture tools. Everything is built in room-local units.
export function cloudRooms({group,box,ball,drum,soft,finish,cloth,glow}){
  const red=finish(0x9a382c,3),wood=finish(0x632d24,3),black=finish(0x382a2d,3),
    gold=0xe5b45c,pale=0xfcecc6,silk=cloth(0xe9ba79),jade=0x40877b,
    glaze=0x85bfac,teal=cloth(0x3a7773),ivory=cloth(0xe8e0c5);
  function pot(p,x,y,z,k=1){
    drum(p,glaze,x,y+.14*k,z,.33*k,.28*k,.33*k,1.57);
    drum(p,jade,x,y+.27*k,z,.539*k,.042*k);
    drum(p,0x704732,x,y+.29*k,z,.47*k,.021*k);
  }
  function book(p,x,y,z,n,w=1){
    const a=group(p,x,y,z,.096*Math.cos(n*6.7));
    box(a,[0x794137,0x4d675c,0x475273,0x81494b][n%4],0,.144,0,w,.288,1.03);
    box(a,pale,.021,.14,.027,w*.945,.218,1.026);
    for(const s of [-1,1])box(a,gold,s*w*.31,.144,.551,.038,.26,.027);
  }
  return function piece(p,kind,off,w,d){
    function legs(h,r=.23){
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const x=sx*(w*.5-r),z=sz*(d*.5-r);
        box(p,wood,x,h*.5,z,r,h,r);
        box(p,black,x,.17,z,r*1.21,.27,r*1.2);
        box(p,gold,x,.311,z,r*1.223,.061,r*1.222);
        box(p,red,x,h-.32,z,r*1.32,.34,r*1.32);
      }
    }
    if(kind==='bed'){
      legs(1.32,.37);
      box(p,wood,0,1.22,0,5.73,.64,8.59);
      box(p,gold,0,1.254,0,5.744,.084,8.61);
      soft(p,ivory,0,1.75,0,5.43,.716,8.186,.213);
      soft(p,silk,0,2.52,-2.95,3.87,.85,1.7,.355).rotation.x=.12;
      soft(p,teal,0,2.19,1.076,5.39,.48,6.1,.2);
      for(const z of [-1.4,-1.25,3.52])box(p,cloth(0xedc084),0,2.43,z,5.17,.023,.08);
      box(p,red,0,3.01,-4.16,5.71,3.75,.32);
      box(p,silk,0,3.43,-3.97,4.95,2.22,.086);
      for(const sx of [-1,1]){
        for(const sz of [-1,1]){
          box(p,wood,sx*2.639,4.53,sz*4.11,.257,6.84,.257);
          for(const y of [2.19,6.92,7.91])box(p,gold,sx*2.639,y,sz*4.11,.336,.152,.336);
        }
        box(p,red,sx*2.626,7.57,0,.34,.6,8.62);
        for(let i=0;i<4;i++){
          const t=drum(p,i%2?teal:cloth(0x548e7c),sx*2.524,4.72,-3.75+.319*i,.51,5.37,.38,1.08);
          t.rotation.x=-.059*i;
        }
      }
      for(const z of [-4.1,4.1]){
        box(p,red,0,7.57,z,5.72,.636,.33);
        box(p,gold,0,7.32,z,5.73,.097,.358);
        for(const s of [-1,1]){
          box(p,red,2.15*s,7.019,z,.96,.53,.33);
          box(p,gold,2.16*s,7,z+.18,.232,.232,.044).rotation.z=.785;
        }
      }
    }else if(kind==='table'){
      legs(3.38,.311);
      box(p,wood,0,3.08,0,4.94,.558,4.94);
      box(p,red,0,3.39,0,5.36,.294,5.36);
      box(p,gold,0,3.42,0,5.38,.053,5.38);
      box(p,silk,0,3.549,0,2.84,.032,5.37);
      box(p,black,0,3.62,0,2.46,.146,1.86);
      for(let i=0;i<4;i++)pot(p,i%2?.744:-.777,3.69,i<2?.61:-.61);
      ball(p,jade,0,4.01,0,.9,.69,.88);
      drum(p,glaze,0,4.318,0,.59,.112);
      ball(p,gold,0,4.43,0,.15,.15,.15);
      drum(p,glaze,.519,4.115,0,.25,.51,.24,.73).rotation.z=-.96;
      book(p,1.82,3.55,1.07,2,1.12);
    }else if(kind==='chair'||kind==='sofa'){
      const wide=kind==='sofa',s=wide?1.28:1.725,h=wide?3.66:4.96;
      legs(s,.21);
      box(p,wood,0,s,0,w-.076,.29,d-.062);
      const z=-d*.5+.18;
      for(const i of [-1,1]){
        const x=i*(w/2-.23);
        box(p,wood,x,(h+s)*.5,z,.244,h-s,.29);
        box(p,wood,x,s+.63,d*.365,.22,1.27,.243);
        soft(p,red,x,s+1.32,0,.393,.299,d-.226,.127);
        box(p,gold,x,s+1.139,d*.36,.25,.121,.272);
      }
      box(p,red,0,h-.083,z,w,.29,.393);
      box(p,wood,0,s+.71,z,w-.55,.194,.195);
      if(wide){
        soft(p,teal,0,1.706,.04,w-.728,.69,d-.46,.218);
        box(p,wood,0,2.42,z,w-.52,1.98,.17);
        for(let i=-1;i<=1;i++)soft(p,i?silk:ivory,i*2.02,2.84,z+.55,1.884,1.654,.682,.227).rotation.x=-.16;
        box(p,gold,0,1.303,1.934,w-.31,.049,.054);
      }else{
        soft(p,teal,0,1.989,.097,2.276,.322,2.47,.14);
        for(let j=-1;j<=1;j++)box(p,wood,j*.58,3.71,z,.184,2.62,.18);
        box(p,red,0,3.78,z+.053,.793,.776,.27).rotation.z=.785;
        box(p,gold,0,3.78,z+.203,.517,.516,.09).rotation.z=.785;
      }
    }else if(kind==='chest'||kind==='shelf'){
      const tall=kind==='shelf',h=tall?7.46:3.28;
      box(p,wood,0,h*.5,-d*.42,w-.21,h-.44,.26);
      for(const s of [-1,1])box(p,red,(w*.5-.22)*s,h/2,0,.286,h,d-.2);
      for(const y of [.39,2.06,...(tall?[3.83,5.51]:[]),h-.18]){
        box(p,wood,0,y,0,w-.11,.214,d-.19);
        box(p,red,0,y,d*.5-.106,w-.11,.159,.105);
      }
      for(const s of [-1,1]){
        const x=s*(w*.25-.09);
        box(p,red,x,1.21,.12,w*.5-.374,1.465,d-.421);
        box(p,wood,x,1.21,d*.5-.036,w*.5-.707,1.132,.068);
        ball(p,gold,s*.412,1.245,d*.5+.04,.265,.265,.13);
        if(tall){
          for(let i=0;i<4;i++)book(p,x,2.18+i*.287,.262,i,1.872);
          for(let i=0;i<5;i++)drum(p,i%2?pale:0xd5ba8c,x-.788+i*.381,4.6,.16,.33,1.312);
        }
      }
      if(tall){
        for(let i=-1;i<=1;i++){
          ball(p,glaze,i*1.32,6.153,0,.756,1.115,.75);
          drum(p,jade,i*1.32,6.641,0,.327,.459,.327,1.33);
        }
      }else for(let i=0;i<3;i++)book(p,.5,2.18+i*.278,.15,i+1,1.633);
      box(p,wood,0,h,0,w,.19,d);
      box(p,gold,0,h-.065,0,w+.006,.028,d+.004);
    }else if(kind==='lamp'){
      drum(p,black,0,.24,0,2.16,.35,2.16,.85);
      drum(p,red,0,.56,0,1.65,.42,1.65,.52);
      drum(p,wood,0,2.63,0,.304,4.19);
      for(const y of [1.014,4.27,4.82,6.79])drum(p,gold,0,y,0,.596,.22);
      ball(p,off?silk:glow,0,5.82,0,2.22,2.56,2.22);
      for(let i=0;i<8;i++){
        const side=group(p,0,0,0,i*.785398);
        box(side,red,0,5.86,1.074,.054,1.61,.07);
        for(const s of [-1,1])box(side,red,0,5.86+s*.936,.91,.064,.662,.066).rotation.x=-s*.73;
      }
      for(const y of [4.76,6.89])drum(p,red,0,y,0,1.72,.164);
      ball(p,gold,0,7.23,0,.341,.442,.341);
    }else if(kind==='plant'){
      drum(p,jade,0,.657,0,1.39,1.18,1.39,1.625);
      drum(p,glaze,0,1.238,0,2.435,.267);
      drum(p,black,0,1.362,0,2.04,.064);
      for(let i=0;i<3;i++){
        const sprig=group(p,(i-1)*.41,1.39,0,i*2.498),h=[2.23,3.857,2.92][i];
        drum(sprig,0x69925b,0,h/2,0,.14,h);
        for(let j=0;j<4;j++){
          const y=h*(.466+j*.167),s=j%2?1:-1;
          drum(sprig,0x485937,0,y,0,.183,.079);
          ball(sprig,j%2?0x578556:0x8aa358,.376*s,y+.149,0,.264,.91,.16).rotation.z=-s*1.126;
        }
      }
    }else if(kind==='rug'){
      box(p,finish(0xffffff,5),0,.048,0,w,.09,d);
    }
    return p;
  };
}

export function cabinetWall(g,L,h,{box,oak,walnut,gold}){
  const jade=0x315f59;
  box(g,walnut,0,.865,.065,L,1.734,.136);
  for(const [y,thickness,tone] of [[.163,.32,oak],[.345,.061,gold],[1.56,.123,jade],[1.697,.24,oak],[1.845,.059,gold],[h-.77,.2,jade],[h-.544,.072,gold],[h-.212,.43,oak]]){
    box(g,tone,0,y,.122,L,thickness,.2);
  }
  const count=Math.max(1,Math.round(L/3.65)),w=L/count;
  for(let i=0;i<count;i++){
    const x=-L*.5+w*(i+.5);
    box(g,oak,x,.925,.14,w-.207,1.01,.065);
    if(w>2.3)box(g,jade,x,.92,.19,w-.575,.802,.047);
    box(g,gold,x,.918,.222,.238,.238,.053).rotation.z=Math.PI/4;
  }
}

export function inkWash(a,w,h,random){
  a.fillStyle='#fff9eb';a.fillRect(0,0,w,h);
  for(let i=0;i<5;i++){
    a.beginPath();a.moveTo(0,h);
    for(let j=0;j<=112;j++){
      const u=j/112,x=w*u,v=.58+.077*i+.112*Math.sin(u*6.283+1.9*i)+.046*Math.cos(u*18.84-.7*i)
        +.034*Math.sin(u*62.832+i)+random()*.024;
      a.lineTo(x,h*v);
    }
    a.lineTo(w,h);a.fillStyle=['#69948d0f','#679c8d14','#4873710f','#4f7c760e','#34676014'][i];a.fill();
  }
}

export function lotusWeave(a,w,h){
  for(const [s,c] of [[0,'#421f2b'],[6,'#edc278'],[12,'#742836'],[24,'#e6bc6e'],[30,'#28585c'],[65,'#d6ae69'],[71,'#682435'],[78,'#9f373c']]){
    a.fillStyle=c;a.fillRect(s,s,w-2*s,h-2*s);
  }
  function rosette(x,y,k){
    a.save();a.translate(x,y);a.scale(k,k);
    for(const [radius,count,c] of [[211,16,'#603445'],[162,8,'#2c6a68'],[121,8,'#e4ae65'],[84,8,'#562834']]){
      for(let i=0;i<count;i++){
        a.rotate(Math.PI*2/count);a.beginPath();a.moveTo(0,0);
        a.quadraticCurveTo(radius*.506,-.26*radius,radius,0);
        a.quadraticCurveTo(radius*.534,.26*radius,0,0);
        a.strokeStyle='#efc57d';a.lineWidth=4;a.fillStyle=c;a.fill();a.stroke();
      }
    }
    a.fillStyle='#dba852';a.beginPath();a.arc(0,0,27,0,Math.PI*2);a.fill();a.restore();
  }
  rosette(w/2,h/2,1.09);
  for(const x of [171,w-171])for(const y of [188,h-188])rosette(x,y,.382);
  a.strokeStyle='#fec778';a.lineWidth=3;
  for(const y of [46,h-46])for(let x=40;x<w-60;x+=39)a.strokeRect(x,y-9,27,18);
  for(const x of [46,w-46])for(let y=77;y<h-95;y+=39)a.strokeRect(x-8,y,16,27);
}
