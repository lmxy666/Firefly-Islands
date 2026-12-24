// Cloud pines, peach trees and groves of jointed bamboo. The trunk is a
// normal garden record so the same brush, pruning, wind, shadows, soil edits
// and undo history still work. The canopy comes from those exact forks.
import {noise} from './yun-map.js';
import {fieldShader,branchShader} from './plant-clearance.js';
const {PI,cos,sin,max,min}=Math,turn=2*PI;
const tone=(rgb,q)=>rgb.map(u=>min(1,u*q));
const silk={violet:[.81,.58,.91],fresh:[.99,.81,.79],golden:[1,.74,.46],blue:[.62,.81,.98]};
const green={violet:[.34,.33,.55],fresh:[.42,.68,.34],golden:[.8,.63,.26],blue:[.18,.5,.52]};
export function yunSapling(ctx,x,z,size,kind,look){
  const py=ctx.terrain.height(x,z),seed=ctx.rnd(),rnd=k=>noise(seed*3811+k),root=[x,py,z];
  const branches=[],sprays=[],s=seed*turn,spread=.55+(look?.fullness??.75)*.55;
  const pine=kind==='pine',bamboo=kind==='fir',height=size*(pine?1.65:bamboo?1.26:1.12);
  const H=height,h=H/30,foot=Math.max(1.65,(pine?.092:.094)*H);
  const col=bamboo?green[look?.tone]||[.306,.604,.285]:pine?green[look?.tone]||[.133,.465,.363]:silk[look?.tone]||[.985,.564+.115*rnd(163),.674+.065*rnd(163)];
  function wood(path,radii,depth=0){
    branches.push({path,radii,depth,fork:0,rig:null,lobes:null,broken:false,sides:depth?5:8,cols:Math.max(3,Math.round(radii[0]*15))});
  }
  const at=(v,a,r,b)=>[v[0]+cos(a)*r,v[1]+b,v[2]+sin(a)*r];
  const bough=(p,q,a,r,w,dir,k,dye=col)=>{
    const b=at(p,a,r,w),f=at(b,a+.31,.34*r,pine?w*.61:w*.25);
    wood([p,q,b,f],[.48*h,.32*h,.245*h,.082*h],1);
    tuft(f,r*(pine?.69:1)*spread,dir,k,dye);
    const l=at(q,a-1.19,.47*r,.41*w);
    wood([q,l],[.25*h,.092*h],2);
    tuft(l,r*.63*spread,dir+.55,k+51,dye);
  };
  function tuft(p,r,dir,k,dye){
    if(pine){
      // Level windswept pads with a broad domed top and trailing tufts.
      const val=(.77+.32*rnd(k+47))*(.72+.35*(p[1]-py)/H);
      for(let i=0;i<5;i++){
        const a=dir+i*2.38;
        const pos=at(p,a,i?r*(.24+.22*rnd(k+i)):0,(i?0:.17)*r);
        const m=r*(i?.74+.41*rnd(k*3+i):1.72);
        sprays.push([pos,m,m*.65,a,.07+.51*rnd(k+i*4),0,tone(dye,val*(i?.98:1.18)),.035*(5-i)]);
      }
    }else{
      const m=r*(.80+.30*rnd(k+94));
      for(let i=0;i<7;i++){
        const a=dir+i*2.399,t=i/6,point=at(p,a,i?r*.41:0,i?m*(.44-.57*t):.3*r);
        const w=m*(i?1+.35*rnd(k+i):1.67);
        sprays.push([point,w,w*.89,a,i?.11+.96*rnd(k+5+i):.12,1,tone(dye,1.15-.34*t),.15-.24*t]);
      }
    }
  }
  if(bamboo){
    for(let k=0;k<6;k++){
      const a=s+2.39*k,b=at(root,a,k?2.25*h:0,-1),L=H*(k?.61+.43*rnd(k):1),
        lean=H*(.055+.18*rnd(k+9)),point=t=>at(b,a,t*t*lean,L*t);
      const nodes=[],radii=[];
      for(let j=0;j<=9;j++){
        const p=point(j/9),r=h*(.245-.115*j/9);
        nodes.push(p);radii.push(r);
        if(j<4)continue;
        const d=a+2.41*j,off=at(p,d,2.86*h,1.72*h);
        wood([p,off],[.12*h,.036*h],1);
        for(let m=-1;m<=1;m++){
          const w=h*(3.6+3*rnd(101+11*j+k*37+m))*spread;
          sprays.push([at(off,d+m,w*.24,0),w,w*.73,d+m*.84,.18+.83*rnd(51+3*j+m),2,
            tone(col,(.54+j*.065)*(.84+.38*rnd(13*k+m+j))),.2*(j/9-.6)]);
        }
      }
      wood(nodes,radii,k?1:0);
    }
    // Keep this first for stem picking and tree-to-terrain anchoring.
    const trunk=branches.findIndex(b=>b.depth===0);branches.unshift(...branches.splice(trunk,1));
  }else{
    const limb=pine?.18:.15;
    const core=[at(root,s,0,-1.6),root,at(root,s,.03*H,.18*H),at(root,s,.128*H,.36*H),
      at(root,s+.86,.08*H,.48*H),at(root,s-.55,.048*H,.71*H),at(root,s+.46,.126*H,.89*H)];
    if(!pine){core[3][1]-=.07*H;core[5][1]-=.078*H}
    wood(core,[1.96,1.68,1.32,1.05,.81,.63,.27].map(v=>v*h*(pine?1:.88)));
    for(let j=0;j<4;j++){
      const a=s+j*1.571;
      wood([core[2],at(root,a,1.6*h,h),at(root,a,4*h,-.85)],[.75*h,.7*h,.12*h],1);
    }
    const n=pine?9:8;
    for(let k=0;k<n;k++){
      const level=k/(n-1),p=core[3+Math.floor(3.4*level)];
      const a=s+k*2.394,r=H*(pine?.29-.17*level:.31-.137*level)*(.8+.42*rnd(23+k));
      const q=at(p,a-.26,r*.52,H*(pine?.008:.12)),y=H*(pine?.061+.048*rnd(7+k):limb+.044*rnd(k));
      bough(p,q,a,r,y,a,k+110);
    }
    tuft(core[6],.219*H*spread,s,245,col);
  }
  return {kind,root,height,foot,flaws:0,flex:0,seed,leaves:[],tips:[],bones:[],look:look||{},pads:[],
    box:{centre:[x,py+H*.51,z],reach:H*.68},crown:[x,py+H*.76,z],branches,sprays};
}

// A small procedural brush atlas. The three silhouettes stay distinct even
// at the scale of a single branch. RGB stores hand-varied light and blush.
function paint(T){
  const c=document.createElement('canvas'),w=256;c.width=3*w;c.height=w;
  const a=c.getContext('2d');
  for(let i=0;i<3;i++){
    a.save();a.translate(w*i+w/2,w/2);a.beginPath();a.rect(-126,-126,252,252);a.clip();
    const dot=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,turn);a.fill()};
    const leaf=(x,y,d,L,W,color)=>{
      a.save();a.translate(x,y);a.rotate(d);
      a.fillStyle=color;a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(L*.45,-W,L,-W*.1);
      a.quadraticCurveTo(L*.58,W,0,0);a.fill();a.restore();
    };
    for(let k=0;k<(i===2?12:78);k++){
      const t=k*2.39,d=i===2?0:Math.sqrt(noise(k+41))*81;
      const x=cos(t)*d,y=sin(t)*d*(i?.97:.76);
      const v=170+Math.round(41*noise(k+57)-y*.25);
      if(i===2){
        const l=34+32*noise(k*.28+37);
        a.strokeStyle='rgb(126,123,81)';a.lineWidth=1.88;a.beginPath();a.moveTo(0,0);a.lineTo(l*cos(t),l*sin(t));a.stroke();
        for(let j=0;j<7;j++){
          const m=l*(j+2)/9;
          leaf(cos(t)*m,sin(t)*m,t+.6*(j%2?1:-1),47+noise(k+534+j)*18,7+noise(k+18+j)*6,'rgb('+v+','+(v+j*7)+','+(v-53)+')');
        }
      }else{
        dot(x,y,i?21:19,'rgb('+(v-20)+','+(v-26)+','+(v-23)+')');
        for(let j=0;j<(i?17:24);j++){
          const s=j*2.39,o=x+cos(s)*18,b=y+sin(s)*16;
          const q=Math.round(v+noise(k+83*j)*52);
          if(i){
            const m=4+noise(k+5*j)*5;
            const dye='rgb('+(q+4)+','+(q-10)+','+(q-1)+')';
            for(let h=0;h<5;h++)dot(o+cos(h*1.257)*m,b+sin(h*1.257)*m,m*.79,dye);
            dot(o,b,m*.45,'rgb(255,163,107)');
          }else leaf(o,b,s-.19,16+noise(k*5+j)*12,6+9*noise(k+2*j),'rgb('+(q-13)+','+(q+2)+','+(q-7)+')');
        }
      }
    }
    a.restore();
  }
  const texture=new T.CanvasTexture(c);texture.anisotropy=4;
  return texture;
}

export function orchard(game,base,prepare,options={}){
  const T=game.THREE,uniforms={...base.uniforms,uInk:{value:paint(T)}};
  const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:branchShader+base.vertexShader.replace('vUv = aUv;',`
      float ripple=uTime*1.62+position.x*.31+position.z*.43;
      float breeze=.07+.194*uWind;
      vP+=breeze*vec3(sin(ripple*.85),.58*sin(ripple*1.2),cos(ripple))*(.6+1.4*aUv.y);
      vBough=boughReach(aSoilAnchor,vP);
      vUv = aUv;`),
    fragmentShader:'varying float vBough;\nuniform sampler2D uInk;\n'+fieldShader+
      // Omit the complete architectural colour program for leaf cards.
      base.fragmentShader.replace(/vec3 colour;\s*([\s\S]*?)vec3 lit=fireTint\(colour,L,fire\);/, 'vec3 lit=fireTint(colour,L,fire);')
      .replace('void main() {',`void main() {
        if(vBough<0.||insideStructure(vP))discard;
        vec4 stroke=texture2D(uInk,vec2((vUv.x+vKind)/3.,vUv.y));
        if(stroke.a<.36)discard;
      `).replace('vec3 lit=fireTint(colour,L,fire);',`
        float tone=clamp(.26+L*.64+N.y*.11+vTone,.07,1.15);
        float peach=1.-step(.4,abs(vKind-1.));
        vec3 leaves=vFacade*stroke.rgb*1.13;
        leaves*=mix(vec3(.44,.49,.62),vec3(1.31,1.21,.98),tone);
        leaves+=.13*peach*vec3(1.,.63,.62)*smoothstep(.53,.98,tone);
        leaves=mix(leaves,seasonalGreen(leaves,vP,tone,1.-peach),.65*uSeasons.z+.42*uSeasons.w);
        ${options.night?'leaves+=vec3(.13,.026,.081)*uDusk*smoothstep(.28,1.,N.y);leaves*=vec3(1.11,.94,1.08);':''}
        vec3 lit=fireTint(leaves*mix(vec3(1.),vec3(.46,.55,.84),uDusk),L,fire);
      `).replace('if(vFacade.x>0.','if(false && vFacade.x>0.')});
  const mesh=prepare(new T.Mesh(new T.BufferGeometry(),mat));
  mesh.name=options.name||'庭松 · 桃林 · 修竹';mesh.frustumCulled=false;game.scene.add(mesh);
  let old=null;
  return function sync(){
    const bed=game.garden.beds.wood;
    const state=bed.mesh.userData.skeleton||bed.mesh.geometry;
    if(!state||old===state)return;
    old=state;
    const trees=bed.scan((x,z,t)=>!!t.sprays);
    const n=4*trees.reduce((n,t)=>n+t.sprays.length,0),geo=new T.BufferGeometry();
    const attr=(k,d)=>{const a=new Float32Array(n*d);geo.setAttribute(k,new T.BufferAttribute(a,d));return a};
    const pos=attr('position',3),norm=attr('normal',3),uv=attr('aUv',2),root=attr('aSoilAnchor',2),
      pigment=attr('aFacade',3),kind=attr('aKind',1),mood=attr('aTone',1);
    const ix=n>65535?new Uint32Array(n/2*3):new Uint16Array(n/2*3);
    let v=0,m=0;
    for(const t of trees)for(const [[x,y,z],w,d,a,lean,k,c,l] of t.sprays){
      const A=cos(a),B=sin(a),C=cos(lean),D=sin(lean);
      ix[m++]=v;ix[m++]=v+1;ix[m++]=v+2;ix[m++]=v;ix[m++]=v+2;ix[m++]=v+3;
      for(let j=0;j<4;j++,v++){
        const u=j===0||j===3?-.5:.5,b=j<2?-.5:.5,row=v*3;
        pos[row]=x+A*w*u+B*d*C*b;pos[row+1]=y+D*d*b;pos[row+2]=z+B*w*u-A*d*C*b;
        norm[row]=A*u+B*.83*b;norm[row+1]=.92+.62*b;norm[row+2]=B*u-A*.83*b;
        root[v*2]=t.root[0];root[v*2+1]=t.root[2];uv[v*2]=u+.5;uv[v*2+1]=b+.5;
        pigment.set(c,row);kind[v]=k;mood[v]=l;
      }
    }
    geo.setIndex(new T.BufferAttribute(ix,1));
    mesh.geometry.dispose();mesh.geometry=geo;mesh.visible=n>0;
  };
}
