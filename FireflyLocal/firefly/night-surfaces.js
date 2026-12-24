// Lead window glass and stonework use derivatives to fade detail smaller
// than a pixel. A walk up to a wall reveals the mortar, slate and gold leaf.
export const glassShader=`
    vec2 xy=vUv;
    vec2 facets=vec2(xy.x*1.5+xy.y*2.7,xy.x*1.5-xy.y*2.7);
    float seed=hash21(floor(facets)+floor(vBuildPart/16.));
    float column=hash21(vec2(floor(vBuildPart/16.),.304));
    vec3 azure=mix(vec3(.235,.227,.855),vec3(.057,.824,.965),seed);
    vec3 red=mix(vec3(.784,.064,.194),vec3(1.,.327,.087),seed);
    vec3 honey=mix(vec3(1.,.445,.129),vec3(1.,.844,.419),seed);
    float lobe=length(vec2(xy.x,xy.y-.35));
    vec3 pigment=mix(azure,red,step(.41,column));
    pigment=mix(pigment,honey,.38+.62*step(.44,seed)*smoothstep(.22,.86,column));
    pigment=mix(pigment,azure,smoothstep(.78,.93,lobe)*.67);
    float magnify=1.-smoothstep(.53,1.98,length(fwidth(facets)));
    pigment=mix(column<.22?vec3(.258,.612,1.56):column<.41?vec3(1.42,.19,.37):vec3(1.54,.769,.286),pigment,magnify);
    lattice=max(lattice*.82,(1.-smoothstep(.014,.014+max(.026,fwidth(lobe)),abs(lobe-.47)))*magnify);
    float warm=clamp(.18+1.26*uDusk+vOccupancy*.22,.23,1.38);
    glass=mix(pigment*vec3(.86,.86,1.),pigment*warm,.81)*(.82+.51*(1.-smoothstep(.265,1.20,length(xy))));
    glass+=vec3(.115,.125,.237)*(1.-uDusk);
    glass=mix(glass,glass*vec3(1.31,1.,.69)+vec3(.16,.062,.015),vOccupancy*.4);
`;
export const nightSurface=`
  if(vKind>=17.01&&vKind<=17.49&&dot(vFacade,vFacade)>.01){
    vec3 p=vFacade;
    float sideLight=.5+.34*N.x+.19*N.y+.18*N.z;
    float key=clamp(.16+.83*L+vTone+.134*sideLight,0.,1.);
    vec3 light=mix(vec3(.49,.5,.67),vec3(1.18,1.086,1.045),key);
    light=mix(light,vec3(.32,.322,.611)+vec3(.624,.532,.597)*(.79*key+.33*sideLight),uDusk);
    if(vKind<17.095){
      float code=vFinish.z;
      p=code<.5?vec3(.205,.181,.301):code<1.5?vec3(.634,.155,.201):
        code<2.5?vec3(.269,.297,.494):code<3.5?vec3(.144,.395,.511):
        code<4.5?vec3(.473,.089,.234):vec3(.407,.236,.329);
      vec2 f=vUv*vec2(.71,.834);
      f.x+=.5*mod(floor(f.y),2.);
      vec2 a=fract(f);
      float grit=hash21(floor(f))-.5;
      float cover=1.-smoothstep(.27,1.32,length(fwidth(f)));
      float bevel=smoothstep(.04,.147,a.y)*(1.-smoothstep(.147,.25,a.y));
      p*=1.+cover*(grit*.159-.29*(1.-smoothstep(.001,.061,min(min(a.x,1.-a.x),a.y)))+.12*bevel-.076*a.y);
      p+=vec3(.042,.084,.137)*max(N.y,0.);
      p+=vec3(.16,.012,.066)*smoothstep(.23,.91,-N.x)*uDusk;
    }else if(vKind<17.145){
      p*=.933+.116*vnoise(vP.xz*.61+vP.y*.25);
    }else if(vKind<17.166){
      // Both halves of a lifting bridge share a local paving grid.
      vec2 tile=vUv;
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 v=fract(tile),d=.5-abs(v-.5);
      float rim=min(d.x*1.32,d.y);
      float aa=1.-smoothstep(.32,1.11,length(fwidth(vUv)));
      float joint=smoothstep(.004,.027,rim);
      float bevel=(1.-smoothstep(.026,.063,rim))*joint*(v.x+v.y-.84);
      p*=.982+.116*vnoise(vP.xz*1.46)+aa*(.15*(hash21(floor(tile))-.5)-.61*(1.-joint)-bevel*.265);
      p+=vec3(.066,.059,.117)*uDusk*joint;
    }else if(vKind<17.179){
      // A runner with cut velvet, brass thread and a repeating star border.
      vec2 q=vUv;
      float aa=1.-smoothstep(.064,.413,length(fwidth(q)));
      vec2 star=abs(vec2(fract(q.x)-.5,q.y*.5));
      float rho=length(star),ribbon=abs(star.x+star.y-.238);
      float edge=abs(q.y);
      float leaf=abs(abs(fract(q.x*6.)-.5)*.35+abs(edge-.84)-.089);
      float thread=min(abs(edge-.722),min(abs(edge-.956),leaf));
      float iris=abs(rho-.115-.036*cos(8.*atan(star.y,star.x+.00001)));
      float embroidery=1.-smoothstep(.004,.016,min(thread,min(ribbon,iris)));
      p*=.815+.13*vnoise(vP.xz*1.79)+aa*(.155*step(edge,.683)+.28*(1.-smoothstep(.087,.227,rho)));
      p=mix(p,vec3(.957,.661,.378),aa*embroidery*.885);
      p+=vec3(.09,.034,.021)*uDusk*aa;

    }else if(vKind<17.26){
      float rim=pow(1.-clamp(abs(dot(normalize(cameraPosition-vP),N)),0.,1.),3.);
      p+=vec3(.52,.27,.034)*(rim+.09+.37*uDusk);
    }else if(vKind<17.33){
      p*=.902+.157*vnoise(vP.xz*.166+vP.y*.33);
    }else if(vKind<17.39){
      vec2 rock=vec2(vP.x*.82+vP.z*.68,vP.y);
      float fold=vnoise(rock*vec2(.126,.036)+vnoise(vP.xz*.08));
      float fine=vnoise(rock*vec2(.46,.029)+.64*fold);
      float veins=smoothstep(.473,.61,mix(fine,fold,.78));
      p*=.47+.68*fold+.21*fine+.21*veins;
      p+=vec3(.074,.064,.148)*smoothstep(-.17,.83,N.y);
      light=mix(light,vec3(.57,.54,.76),uDusk*.34);
    }
    colour=p*light;
    if(vKind>17.39){
      if(vKind>17.44&&vKind<17.47){
        float r=length(vUv),a=atan(vUv.y,vUv.x);
        float petal=abs(sin(a*6.)),dust=hash21(floor((vUv+1.)*8.));
        vec3 lumen=mix(p,mix(vec3(.205,.33,1.),vec3(1.,.124,.37),.5+.5*sin(3.*a)),.39);
        lumen=mix(lumen,vec3(1.36,.637,.119),.74*smoothstep(.38,.94,petal));
        lumen=mix(vec3(1.68,.998,.65),lumen,smoothstep(.174,.31,r))*(.932+.18*dust);
        float ribs=min(min(abs(r-.813),abs(r-.223)),min(abs(r-.938),min(abs(r-.422-.21*petal),petal*.32+.1*step(r,.22))));
        float ink=(1.-smoothstep(.017,.047,ribs))*(1.-smoothstep(.045,.204,length(fwidth(vUv))));
        colour=mix(lumen*(.749+uDusk*.874),vec3(.087,.043,.139),ink);
      }else if(vKind>17.47){
        // Tall sanctuary lancets. Dark lead retains its width up close,
        // while the lit glass blends back to one hue in the skyline.
        vec2 q=vec2(vUv.x*1.34,vUv.y*12.);
        vec2 grid=vec2(q.x+q.y,q.x-q.y);
        vec2 d=.5-abs(fract(grid)-.5);
        float seed=hash21(floor(grid));
        float edge=abs(vUv.x-.5)*2.;
        float width=clamp(length(fwidth(grid))*.25,.022,.195);
        float bands=abs(fract(vUv.y*4.+.5)-.5);
        float lead=min(min(d.x,d.y),min(.992-edge,bands*2.27));
        float aa=1.-smoothstep(.51,1.87,length(fwidth(grid)));
        float clear=smoothstep(.011,.037+width,lead);
        vec3 jewel=mix(p,p.b>p.r?vec3(.193,.114,.82):vec3(.62,.047,.338),.21+.41*seed);
        float gem=abs((edge*.68+bands*5.16)-.58);
        jewel=mix(jewel,vec3(1.24,.628,.224),1.-smoothstep(.02,.112,gem));
        jewel=mix(jewel,vec3(.318,.126,.518),smoothstep(.79,.84,edge));
        vec3 far=mix(p,vec3(1.,.26,.548),.13);
        colour=mix(far,mix(vec3(.099,.066,.153),jewel*(1.15+.33*seed),clear),aa)*(.736+.61*uDusk);
      }else if(vKind<17.44){
        colour=p*vec3(1.53,1.36,1.14)*(.625+uDusk*.74);
      }
    }else{
      colour+=vec3(.221,.052,.062)*uDusk*smoothstep(.12,.86,-N.x)*(.41+.47*N.y);
    }
    if(vKind>17.33&&vKind<17.39){
      float depth=clamp(-(viewMatrix*vec4(vP,1.)).z,0.,2400.);
      float fog=(1.-smoothstep(-85.,32.,vP.y))*.93+(isOrthographic?.17*(1.-smoothstep(45.,320.,vP.z)):.67*smoothstep(133.,534.,depth));
      colour=mix(colour,mix(vec3(.616,.626,.787),vec3(.235,.17,.351),uDusk),min(fog,.92));
    }
  }else if(abs(vKind-4.)<.38||abs(vKind-9.)<.37||abs(vKind-20.)<.36){
    bool plinth=vKind>8.5;
    float code=plinth?2.:vFinish.x;
    vec3 p=code<.5?vec3(.746,.697,.705):code<1.5?vec3(.617,.286,.31):code<2.5?vec3(.463,.45,.549):
       code<3.5?vec3(.679,.543,.498):code<4.5?vec3(.477,.236,.341):vec3(.436,.329,.406);
    vec2 uv=vec2(vUv.x,vP.y)/mix(vec2(3.5,1.66),vec2(2.48,1.14),step(.5,code)*step(code,1.5));
    uv.x+=.5*mod(floor(uv.y),2.);
    float q=hash21(floor(uv))-.5;
    vec2 d=abs(fract(uv)-.5);
    float detail=1.-smoothstep(.3,1.2,length(fwidth(uv)));
    float joints=1.-smoothstep(.009,.048,min(.5-d.y,(.5-d.x)*1.64)-.058*d.y*d.x);
    float tooth=step(.78,fract(uv.y))*(1.-joints);
    float grain=.12*vnoise(vP.xz*.42+vP.y*.79)+.126*vnoise(vP.xz*.114-vP.y*.137);
    p*=.851+grain+detail*(q*.23-.26*joints+.055*tooth)*(code<.5?.42:1.);
    float tint=vFinish.y;
    if(tint>.5&&!plinth){
      p*=tint<1.5?vec3(1.24,1.055,.791):tint<2.5?vec3(1.25,.652,.773):tint<3.5?vec3(.628,1.,.997):tint<4.5?vec3(.908,.95,1.31):vec3(.565,.552,.7);
    }
    float key=clamp(.134+.877*L+.137*N.x+.123*N.y+.145*N.z,0.,1.);
    colour=p*mix(vec3(.579,.538,.738),vec3(1.26,1.107,1.),key);
    colour*=mix(vec3(1.),vec3(.781,.75,1.065),uDusk);
    colour+=vec3(.209,.013,.04)*uDusk*smoothstep(.074,1.,-N.x);
    if(plinth)colour*=.81;
  }else `;
export const nightPath=`
   {
     vec2 stone=p/vec2(3.37,1.84);
     stone.x+=mod(floor(stone.y),2.)*.5;
     vec2 d=abs(fract(stone)-.5);
     float detail=1.-smoothstep(.31,1.22,length(fwidth(stone)));
     float joints=smoothstep(.443,.509,max(d.y,d.x)+.035*d.x*d.y);
     float grain=.16*vnoise(p*.28)+.115*(hash21(floor(stone)+.1)-.5);
     vec3 trail=vec3(.568,.491,.564)*(.937+grain-.21*detail*joints);
     trail*=mix(vec3(.568,.516,.796),vec3(1.22,1.13,1.016),clamp(level,0.,1.));
     return vec4(trail,1.-smoothstep(-.2,.2,e));
   }
`;
export const nightWater=`
  colour=mix(colour,vec3(.076,.298,.472)*(.59+.71*lamp),.43);
  colour+=vec3(.044,.09,.153)*(.84+.25*lamp);
  colour=mix(colour,colour*vec3(.8,.688,.86)+vec3(.034,.005,.063),uDusk);
`;

// A cool meadow with scattered blood-red and ink-black petals. Colour
// variants follow the brush pigment, so a painted flower bed can be edited.
export const shadeField=`
  float damp=vnoise(vP.xz*.052+vP.y*.049);
  float humus=dot(ground,vec3(.277,.544,.179));
  vec3 duskGrass=mix(vec3(.19,.278,.353),vec3(.263,.43,.354),damp);
  duskGrass*=.285+1.526*humus;
  ground=mix(duskGrass,ground*vec3(.984,.927,1.043),clamp(worn+.108,.0,1.));
`;
export const shadeStem=`
  float inkG=dot(colour,vec3(.241,.58,.179));
  colour=mix(vec3(.227,.328,.421),vec3(.264,.478,.395),clamp(.5+.37*sin(.083*vPlantPos.x+.115*vPlantPos.z),0.,1.))*(.172+inkG*1.49);
  colour+=vec3(.086,.015,.128)*smoothstep(.52,.95,s);
`;
export const shadeBud=`
  if(vTone.z<1.5){
    float luma=dot(colour,vec3(.221,.614,.165));
    colour=mix(vec3(.065,.096,.143),vec3(.236,.404,.37),luma);
    colour+=vec3(.062,.018,.136)*smoothstep(.41,.86,vQ.y);
  }else{
    float bed=sin(.27*vPlantPos.x+cos(.237*vPlantPos.z)*2.4);
    float petal=length(vQ);
    vec3 rim=vec3(.902,.065,.207);
    vec3 group=mix(vec3(.061,.034,.102),vec3(.714,.045,.158),smoothstep(-.22,.181,bed));
    group=mix(group,vec3(.56,.429,.843),smoothstep(.71,.99,bed)*.67);
    colour=mix(group,rim,.33*smoothstep(.61,1.05,petal));
    colour*=.668+.694*level;
    colour+=vec3(.104,.015,.117)*uDusk;
  }
`;
