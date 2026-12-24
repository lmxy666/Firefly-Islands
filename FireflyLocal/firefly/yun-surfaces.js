// Fired roof tiles, pigmented lacquer, pale limestone, woven silk and mist.
export const yunSurface=`
  else if(vKind>=17.01&&vKind<=17.49&&dot(vFacade,vFacade)>.01){
    float sun=clamp(.07+.89*L+.08*N.y+vTone,0.,1.06);
    vec3 pigment=vFacade;
    float detail=1.-smoothstep(.26,1.45,length(fwidth(vUv)));
    if(vKind<17.095){
      // Only the editable main vault reads the live swatch. Archways,
      // garden walls, pergolas and lantern roofs keep their own glazes.
      if(vKind<17.036||(vKind>17.065&&vKind<17.091)){
        float code=vFinish.z;
        pigment=code<.5?vec3(.212,.314,.34):code<1.5?vec3(.881,.511,.124):
            code<2.5?vec3(.159,.264,.325):code<3.5?vec3(.108,.438,.382):
            code<4.5?vec3(.373,.22,.335):vec3(.403,.313,.238);
        if(vKind>17.076)pigment*=.68;
        else if(vKind>17.065)pigment*=1.28;
      }
      // Roof barrel covers. Fade the fine fluting at a distance.
      vec2 roof=vUv*vec2(1.26,1.06);
      float course=smoothstep(.57,.92,fract(roof.y));
      float cap=pow(max(0.,cos(roof.x*6.283185)),5.);
      float bead=pow(max(0.,cos((roof.x-.105)*6.283185)),9.);
      float grain=hash21(floor(roof+.001))-.5;
      pigment*=1.+detail*(cap*.15+bead*.115-.19*course+.093*grain);
      pigment+=vec3(.12,.16,.15)*detail*bead*sun;
      pigment+=vec3(.04,.062,.087)*pow(clamp(N.y,0.,1.),3.);
    }else if(vKind<17.18){
      float grain=vnoise(vec2(vP.x*1.1+vP.z*.78,vP.y*.2));
      pigment*=.96+.071*grain;
    }else if(vKind<17.26){
      float rim=pow(1.-abs(dot(normalize(cameraPosition-vP),N)),3.);
      pigment+=(vec3(1.,.84,.52)*.31*rim+vec3(.11,.08,.03))*sun;
    }else if(vKind<17.33){
      vec2 f=vec2(vP.x*.64+vP.z*.79,vP.y*.35);
      pigment*=.89+.15*vnoise(f*.43)+.055*vnoise(f*2.2);
    }else if(vKind<17.39){
      // Upright limestone flutes run through the horizontal ledges. Keep a
      // little blue silk in the distance to separate roofs from the ranges.
      vec2 stone=vec2(.65*vP.x-.54*vP.z,vP.y);
      float ink=vnoise(vP.xz*.074);
      float fold=vnoise(stone*vec2(.247,.036)+.74*ink);
      float seam=vnoise(stone*vec2(.072,.142)+.37*fold);
      float flute=vnoise(stone*vec2(.59,.031)+.71*fold);
      pigment*=.52+.43*fold+.134*seam+.296*flute;
      float wet=smoothstep(.62,.815,mix(seam,flute,.43));
      pigment=mix(pigment,vec3(.14,.383,.309),.54*wet);
      pigment=mix(pigment,vec3(.54,.723,.588),.32*smoothstep(.26,.96,N.y)*fold);
      float depth=clamp(-(viewMatrix*vec4(vP,1.)).z,0.,2400.);
      float distanceMist=isOrthographic?.27*(1.-smoothstep(-35.,175.,vP.z)):.46*smoothstep(110.,602.,depth);
      float haze=.7*(1.-smoothstep(-72.,58.,vP.y+ink*16.))+distanceMist;
      pigment=mix(pigment,vec3(.74,.895,.957),min(haze,.83));
      sun=mix(sun,.712,min(.93,haze));
    }else if(vKind>17.44){
      pigment*=.92+.125*vnoise(vP.xz*.68+vP.y*.17);
      sun=.34+.64*sun;
    }
    vec3 light=mix(vec3(.475,.50,.61),vec3(1.24,1.19,1.055),sun);
    colour=pigment*light*mix(vec3(1.),vec3(.56,.67,.94),uDusk);
    if(abs(vKind-17.42)<.021)colour=mix(pigment,pigment*vec3(1.93,1.45,.89),.33+.67*uDusk);
  }
`;
export const cloudpath=`
   {
    vec2 block=p/vec2(4.4,2.32);
    block.x+=floor(block.y)*.5;
    vec2 g=min(fract(block),1.-fract(block));
    float edge=1.-smoothstep(.006,.039,min(g.x,g.y));
    float mottled=vnoise(p*.42)*.05+(hash21(floor(block))-.5)*.052;
    vec3 trail=mix(vec3(.783,.747,.673),vec3(.93,.872,.747),smoothstep(-.54,.54,mottled*9.));
    trail*=(.96+.14*mottled-.17*edge);
    return vec4(trail*mix(vec3(.47,.49,.61),vec3(1.2,1.14,1.04),clamp(level,0.,1.)),1.-smoothstep(-.2,.2,e));
   }
`;
export const cloudwater=`colour=mix(colour,vec3(.19,.69,.65)*(.51+.63*lamp),.17);`;
