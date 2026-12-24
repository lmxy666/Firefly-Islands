// All finishes are local, deterministic and shared between rooms of a visit.
// Cache only the immutable CPU images. Each renderer still owns its
// texture objects and can safely dispose of them on leaving a house.
import {dwarf} from './dwarf.js';
import {nocturne} from './night-map.js';
import {ashlar,weaving,lancet,marble} from './night-loom.js';
import {yun} from './yun-map.js';
import {inkWash,lotusWeave} from './yun-rooms.js';
import {elf} from './elf.js';
// Keep at most 3 floor images (6.75 MiB in RGBA) between visits. They
// can be shared by the room editor and roaming view, never their GPU maps.
const swatches=new Map(),floorImages=new Map();
function zodiac(a,x,y,r,bright=false){
  a.save();a.translate(x,y);
  const gold=bright?'#e9c679':'#947349',mist=bright?'#7dd6c7':'#739d93';
  for(const [n,w,c] of [[1,.016,gold],[.958,.006,gold],[.859,.008,mist],[.704,.007,gold],[.531,.009,mist],[.15,.019,gold]]){
    a.lineWidth=w*r;a.strokeStyle=c;a.beginPath();a.arc(0,0,n*r,0,2*Math.PI);a.stroke();
  }
  for(let i=0;i<64;i++){
    a.rotate(Math.PI/32);
    a.fillStyle=i%2?mist:gold;
    a.fillRect(-r*.003,r*.892,r*.006,r*(i%4?.027:.058));
    if(i%4!==0)continue;
    a.fillStyle=i%8?mist:gold;
    a.beginPath();a.moveTo(0,r*.124);
    const top=r*(i%8?.556:.815);
    a.quadraticCurveTo(-r*.136,r*.325,0,top);
    a.quadraticCurveTo(r*.136,r*.325,0,r*.124);
    a.fill();a.rotate(Math.PI/16);
    a.fillStyle=gold;a.beginPath();a.ellipse(0,.742*r,.031*r,.073*r,0,0,Math.PI*2);a.fill();
    a.rotate(-Math.PI/16);
  }
  a.restore();
}
// The first walk past a door needs these CPU canvases immediately. Paint
// them once while the GPU is still linking the outdoor shaders. No WebGL
// textures are uploaded here, and empty islands pay nothing.
export function warmRoomFinishes(T){
  const maps=finishes(T,(_key,make)=>make());
  for(const value of Object.values(maps))if(value.isTexture)value.dispose();
}

export function finishes(T,shared){
  let seed=7023;
  // Park–Miller modulo 2^31−1. Folding the high bits gives the exact
  // same swatch without a floating-point remainder on every texel.
  const random=()=>{
    const p=seed*16807;
    seed=(p&0x7fffffff)+Math.floor(p/2147483648);
    if(seed>=2147483647)seed-=2147483647;
    return seed/2147483647;
  };
  function paint(name,w,h,draw,key=name){
    return shared(key,()=>{
      const images=name.startsWith('floor-')?floorImages:swatches;
      let c=images.get(key);
      if(!c){
        seed=7023;
        for(const ch of name)seed=(seed*31+ch.charCodeAt(0))%2147483647;
        c=document.createElement('canvas');c.width=w;c.height=h;
        const ctx=c.getContext('2d',{willReadFrequently:true});
        draw(ctx,w,h);
      }
      images.delete(key);
      images.set(key,c);
      if(images===floorImages&&images.size>3)images.delete(images.keys().next().value);
      const tex=new T.CanvasTexture(c);tex.name=key;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
      return tex;
    });
  }
  function grain(ctx,amount,weave=false){
    const {width:w,height:h}=ctx.canvas,b=ctx.getImageData(0,0,w,h),pixels=b.data;
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const v=(random()-.5)*amount+(weave?((y%4<2?5:-5)+(x%4<2?4:-4)):0);
      pixels[i]+=v;pixels[i+1]+=v;pixels[i+2]+=v;
    }
    ctx.putImageData(b,0,0);
  }
  const wood=paint('wood',768,384,(a,w,h)=>{
    a.fillStyle='#f4f1ec';a.fillRect(0,0,w,h);
    for(let i=-35;i<h+36;i+=.72){
      a.beginPath();
      const offset=random()*2;
      for(let x=0;x<=w;x+=5){
        const curl=Math.exp(-(((x-322)/136)**2+((i-198)/36)**2));
        const y=i+Math.sin(.011*x+i*.015)*4+Math.cos(.031*x+i*.059)*1.5+
          28*curl*Math.tanh((i-198)*.17)+offset+random()*.8;
        a.lineTo(x,y);
      }
      a.lineWidth=.3+random()*1.7;
      a.strokeStyle=i%11<1.4?'#6233122c':random()<.37?'#ffffff87':'#4d311211';a.stroke();
    }
    grain(a,14);
  });
  const linen=paint('linen',512,512,(a,w,h)=>{
    a.fillStyle='#f0eee9';a.fillRect(0,0,w,h);
    for(let i=0;i<1800;i++){
      a.fillStyle=random()<.5?'#63452a11':'#ffffff66';
      a.fillRect(random()*w,random()*h,1+random()*55,1);
    }
    grain(a,24,true);
  });
  const plaster=paint('lime',512,512,(a,w,h)=>{
    if(nocturne){ashlar(a,w,h,random);grain(a,14);return;}
    if(yun){inkWash(a,w,h,random);grain(a,11);return;}
    if(elf){
      a.fillStyle='#efefea';a.fillRect(0,0,w,h);
      for(let i=0;i<47;i++){
        const y0=random()*h*1.4,drift=random()*.28+.21;
        a.beginPath();a.moveTo(0,y0);
        for(let x=1;x<w;x+=3)a.lineTo(x,y0-x*drift+Math.sin(x*.023+i)*12+Math.sin(x*.078+i*3.71)*4.6+random()*1.8);
        a.strokeStyle=i%3?'#fff9eade':'#6a97932b';a.lineWidth=.466+random()*1.88;a.stroke();
      }
      grain(a,9);return;
    }
    if(dwarf){
        a.fillStyle='#9b9a99';a.fillRect(0,0,w,h);
        for(let y=0;y<8;y++)for(let x=-1;x<6;x++){
          const u=(x+.5*(y%2))*w/6,v=y*h/8;
          a.fillStyle=['#ddd8d5','#d6d5d7','#e6dfd8','#d0ced0'][Math.floor(random()*4)];
          a.fillRect(u+1,v+1,w/6-2,h/8-2);
          a.fillStyle='#fffcf3';a.fillRect(u+1,v+1,w/6-2,1.4);
        }
        grain(a,19);return;
      }
      a.fillStyle='#f4f2ef';a.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){
      a.fillStyle=random()<.52?'#91725205':'#ffffff1a';
      a.beginPath();a.ellipse(random()*w,random()*h,3+random()*52,3+random()*24,random()*3,0,Math.PI*2);a.fill();
    }
    grain(a,10);
  });
  const rug=paint('carpet',900,650,(a,w,h)=>{
    if(nocturne){weaving(a,w,h);grain(a,19,true);return;}
    if(yun){lotusWeave(a,w,h);grain(a,19,true);return;}
    if(elf){
      for(const [n,c] of [[0,'#152f47'],[6,'#c89d58'],[12,'#1b6464'],[31,'#d5b673'],[37,'#152f47'],[45,'#278177'],[76,'#caae63'],[81,'#193b52']]){
        a.fillStyle=c;a.fillRect(n,n,w-2*n,h-2*n);
      }
      for(let k=0;k<4;k++){
        a.save();
        a.translate(k===1||k===2?w:0,k>=2?h:0);a.rotate(k*Math.PI/2);
        const n=k%2?13:19,step=((k%2?h:w)-115)/n;
        for(let j=0;j<=n;j++){
          a.fillStyle=j%2?'#f7db9b':'#91d8bf';
          a.beginPath();a.ellipse(58+j*step,60,7,13,j%2?.844:-.844,0,Math.PI*2);a.fill();
        }
        for(let j=0;j<2;j++){
          a.strokeStyle='#c0c680';a.lineWidth=2;a.beginPath();a.moveTo(104,104);
          a.quadraticCurveTo(111+j*50,219-j*85,219,238);a.stroke();
        }
        zodiac(a,155,155,53,true);
        a.restore();
      }
      zodiac(a,w/2,h/2,215,true);
      grain(a,37,true);return;
    }
    const wine='#924539',ink='#34484c',wheat='#d3ab70',ivory='#ebd5aa',moss='#7f927c';
    for(const [n,c] of [[0,ink],[6,wheat],[11,wine],[22,ivory],[28,ink],[72,wheat],[77,wine],[87,ivory],[91,ink],[97,wine]]){
      a.fillStyle=c;a.fillRect(n,n,w-2*n,h-2*n);
    }
    function flower(x,y,r,c,b,count=8){
      a.save();a.translate(x,y);
      for(let i=0;i<count;i++){
        a.rotate(2*Math.PI/count);a.fillStyle=c;a.beginPath();
        a.ellipse(0,r*.56,r*.89/count*1.8,r*.43,0,0,Math.PI*2);a.fill();
      }
      a.fillStyle=b;a.beginPath();a.arc(0,0,r*.27,0,Math.PI*2);a.fill();a.restore();
    }
    function star(x,y,r,c){
      a.fillStyle=c;a.beginPath();
      for(let i=0;i<32;i++){
        const t=i*Math.PI/16,s=i%2?.79*r:r;
        a.lineTo(x+Math.cos(t)*s,y+Math.sin(t)*s);
      }
      a.closePath();a.fill();
    }
    for(let j=0;j<=16;j++)for(const y of [50,600])flower(50+j*50,y,19,j%2?moss:wheat,j%2?ivory:wine);
    for(let j=1;j<11;j++)for(const x of [50,850])flower(x,50+j*50,19,j%2?moss:wheat,ivory);
    for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
      const x=w/2+i*76,y=h/2+j*64;
      star(x,y,27,ink);flower(x,y,19,wheat,wine);
      if(i<4&&j<3){
        flower(x+38,y+32,13,ivory,ink,6);
        for(const s of [-1,1])for(const k of [-1,1]){
          a.fillStyle=moss;a.beginPath();a.ellipse(x+38+s*16,y+32+k*12,9,3,s*k*.68,0,0,Math.PI*2);a.fill();
        }
      }
    }
    a.translate(w/2,h/2);
    for(const [r,c] of [[168,ivory],[158,ink],[125,wheat],[116,ink],[82,wheat],[75,wine]])star(0,0,r,c);
    for(let j=0;j<16;j++){a.rotate(Math.PI/8);flower(100,0,14,j%2?moss:ivory,wine);}
    flower(0,0,62,ivory,ink,12);flower(0,0,23,wheat,wine);
    grain(a,42,true);
  });
  const glass=paint('panes',128,256,(a,w,h)=>{
    if(nocturne){lancet(a,w,h);grain(a,6);return;}
    const g=a.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#b6daea');g.addColorStop(.6,'#fff6d8');g.addColorStop(1,'#99af97');
    a.fillStyle=g;a.fillRect(0,0,w,h);
    for(let i=0;i<340;i++){
      a.fillStyle=random()<.5?'#68846b12':'#fffcc932';
      a.beginPath();a.arc(w*random(),h*(1-.47*random()**2),4+random()*14,0,Math.PI*2);a.fill();
    }
    grain(a,6);
  });
  // Same-size rooms share the floor. Sample a different cut for each plank.
  function floor(r){
    const rows=Math.max(6,Math.round(r.d*1.08)),cols=Math.max(2,Math.round(r.w/4));
    // The old seed determines variation, but the size of a tessellated
    // stone floor also controls its perimeter and central rose.
    const name='floor-'+rows+'-'+cols+((elf||nocturne)&&r.round?'-round':'');
    const key=elf||nocturne||dwarf?name+'-'+r.w+'x'+r.d+(r.round?'-r':''):name;
    return paint(name,768,768,(a,w,h)=>{
      if(nocturne){marble(a,w,h,r,random);grain(a,11);return;}
      if(elf){
        const dx=w/Math.round(Math.max(5,r.w*.52)),dy=h/Math.round(Math.max(5,r.d*.52));
        a.fillStyle='#90a79d';a.fillRect(0,0,w,h);
        for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
          a.fillStyle=['#d4d5be','#e1dfcb','#dadbc9','#d0d7c4','#d6dacd'][Math.floor(random()*5)];
          a.fillRect(x+1,y+1,dx-1.85,dy-1.8);
          a.fillStyle='#fff8df';a.fillRect(x+2,y+2,dx-2,1.5);
          a.fillStyle='#699185';a.save();a.translate(x,y);a.rotate(.785);a.fillRect(-6,-6,12,12);a.restore();
        }
        a.globalCompositeOperation='multiply';
        a.drawImage(plaster.image,0,0,w,h);
        a.globalCompositeOperation='source-over';
        for(const [g,c,n] of [[.085,'#406967',29],[.068,'#ca9e5b',4],[.101,'#d6b96e',4]]){
          a.strokeStyle=c;a.lineWidth=n;
          if(r.round){a.beginPath();a.arc(w*.5,h*.5,w*(.5-g),0,Math.PI*2);a.stroke();}
          else a.strokeRect(w*g,h*g,w*(1-2*g),h*(1-2*g));
        }
        a.globalAlpha=.695;zodiac(a,w*.5,h*.5,w*.304);
        grain(a,11);return;
      }
      if(dwarf){
          const nx=Math.max(4,Math.round(r.w*.69)),nz=Math.max(4,Math.round(r.d*.69));
          const sx=w/nx,sz=h/nz;
          a.fillStyle='#34343c';a.fillRect(0,0,w,h);
          for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
            const x=i*sx,z=j*sz;
            a.fillStyle=['#66636a','#6b6868','#756f6c','#827972','#756f70'][Math.floor(random()*5)];
            a.fillRect(x+1,z+1,sx-2,sz-2);
            a.fillStyle='#ecc69755';a.fillRect(x+2,z+1,sx-4,1.5);
          }
          for(const [t,c,line] of [[.07,'#222e3e',24],[.051,'#d39a4d',3],[.088,'#d39a4d',3]]){
            a.strokeStyle=c;a.lineWidth=line;
            if(r.round){a.beginPath();a.arc(w/2,h/2,w*(.5-t),0,Math.PI*2);a.stroke();}
            else a.strokeRect(t*w,t*h,(1-2*t)*w,(1-2*t)*h);
          }
          const n=36;
          for(let j=0;j<n;j++){
            const t=j/n,x=r.round?.5+.43*Math.sin(t*6.283):.07+.86*Math.min(1,Math.max(0,1.5-Math.abs(4*t-1.5))),
              z=r.round?.5+.43*Math.cos(t*6.283):.07+.86*Math.min(1,Math.max(0,1.5-Math.abs(4*t-2.5)));
            a.save();a.translate(w*x,h*z);a.rotate(Math.PI/4);a.fillStyle='#e9b86b';a.fillRect(-5,-5,10,10);a.restore();
          }
          grain(a,17);return;
        }
        a.fillStyle='#694934';a.fillRect(0,0,w,h);
      const dh=h/rows,dw=w/cols;
      for(let j=0;j<rows;j++)for(let x=-dw*random();x<w;x+=dw){
        const y=j*dh;
        a.fillStyle=['#bc936b','#caa27b','#b78e69','#c49872','#cdab85'][Math.floor(random()*5)];
        a.fillRect(x+1,y+1,dw-1.3,dh-1.5);
        a.globalCompositeOperation='multiply';
        a.drawImage(wood.image,0,random()*292,768,90,x+1,y+1,dw-1.3,dh-1.5);
        a.globalCompositeOperation='source-over';a.fillStyle='#ffe0aa8a';a.fillRect(x+1,y+1,dw-2,1);
      }
    },key);
  }
  return {wood,linen,plaster,rug,glass,floor};
}
