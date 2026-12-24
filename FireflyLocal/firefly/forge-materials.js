// Keep the brush's original core and footprint. Only the drawn geometry changes.
export function crystals(T,cores){
  const pos=[],tints=[];
  const colors=[[.16,.83,.90],[.70,.43,1],[1,.54,.14]];
  for(const [[x,y,z],r,root,squash,tone=0] of cores){
    const phase=x*3.63+z*.47;
    const base=y-r*squash*.85;
    function shard(theta,distance,width,h,lean){
      const dx=Math.cos(theta),dz=Math.sin(theta);
      function vertex(i,t,scale){
        const a=i*2*Math.PI/5+phase;
        return [x+dx*(distance+lean*t)+width*scale*Math.cos(a),base+h*t,z+dz*(distance+lean*t)+width*scale*Math.sin(a)];
      }
      const tip=vertex(0,1,0);
      function tri(a,b,c,v){
        pos.push(...a,...b,...c);
        for(const k of v)tints.push(...colors[tone].map(m=>m*k));
      }
      for(let i=0;i<5;i++){
        const a=vertex(i,0,.78),b=vertex(i+1,0,.78),c=vertex(i+1,.73,1),d=vertex(i,.73,1);
        tri(a,d,b,[.31,.96,.31]);tri(d,c,b,[.96,.96,.31]);tri(d,tip,c,[1.03,1.53,1.03]);
      }
    }
    shard(phase,0,r*.44,r*2.05,r*.21);
    for(let i=0;i<4;i++)shard(phase+i*1.571,r*.39,r*.29,r*(1.04+.39*Math.sin(phase+i*2)),r*.42);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('aGem',new T.Float32BufferAttribute(tints,3));
  g.computeVertexNormals();return g;
}
export function gemMaterial(T,uniforms,terrain,lights,field){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms,
    vertexShader:`attribute vec3 aGem; varying vec3 vP,vN,vGem;
    ${terrain}
    void main(){
      vP=position+vec3(0.,sunkAt(position.xz),0.);vN=normal;vGem=aGem;
      gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
    }`,
    fragmentShader:`varying vec3 vP,vN,vGem;
    ${lights}
    ${field}
    void main(){
      if(insideStructure(vP))discard;
      vec3 n=normalize(vN);
      float shade=shadowAt(vP+n*.7+uSunDir*.6);
      float cut=dot(n,normalize(vec3(-.54,.68,.36)));
      float glint=pow(max(0.,dot(n,normalize(uSunDir+normalize(cameraPosition-vP)))),12.);
      vec3 col=vGem*(.61+.25*cut+.34*shade*uSun*max(dot(n,uSunDir),0.));
      col+=vec3(.45,.75,.88)*(.42*glint+.18*max(0.,n.y));
      gl_FragColor=vec4(col,1.);
    }`});
}

// Cool crust, broken seams and a thin border of light next to the rock.
export const magma=`{
  vec2 q=p*.19+tilt*.55;
  vec2 flow=vec2(uTime*.052,-uTime*.021);
  q+=.72*vec2(vnoise(q*.9+flow),vnoise(q*.85-flow+13.));
  float heat=vnoise(q+flow)*.65+vnoise(q*2.25-flow)*.25+vnoise(q*5.4)*.1;
  float seam=1.-smoothstep(.012,.084,abs(heat-.48));
  float rim=1.-smoothstep(.1,1.3,-reach);
  vec3 lava=mix(vec3(.21,.079,.093),vec3(.85,.20,.057),smoothstep(.18,.54,heat));
  lava=mix(lava,vec3(1.,.47,.045),max(seam,rim*.88));
  lava+=vec3(.48,.35,.14)*pow(max(seam,rim),3.)*(.5+.5*heat);
  gl_FragColor=vec4(lava,smoothstep(.0,.35,-reach));
  return;}`;
export const rime=`
  float frost=smoothstep(.54,.90,vHeight+.24*(vnoise(vP.xz*.26)-.5));
  float lum=dot(colour,vec3(.29,.59,.12));
  colour=mix(vec3(.036,.092,.14)+lum*vec3(.51,.93,1.05),colour,.21);
  colour+=vec3(.43,.46,.51)*frost*(.24+.72*day)*smoothstep(.18,.7,lum);`;
export const basalt=`
  float lightness=clamp(L+vTone,.0,1.);
  float metal=clamp(.085+.87*lightness+.07*(vnoise(vP.xz*2.74+vP.y*.91)-.5),0.,1.);
  vec3 eye=normalize(cameraPosition-vP);
  float sheen=pow(max(0.,dot(N,normalize(uSunDir+eye))),22.)*shade*uSun;
  float edgeLight=pow(1.-clamp(abs(dot(N,eye)),0.,1.),3.);
  vec3 glint=vec3(.24,.29,.32)*(sheen+edgeLight*.34);
  if(vKind>22.5){
    float alloy=vFinish.x,paint=vFinish.y,trim=vFacade.y;
    bool rock=abs(alloy-2.)<.25||trim>3.5;
    vec3 tint=alloy<1.5?vec3(.35,.465,.56):alloy<2.5?vec3(.395,.422,.485):
      alloy<3.5?vec3(.68,.354,.206):alloy<4.5?vec3(.23,.32,.395):
      alloy<5.5?vec3(.155,.431,.472):vec3(.234,.243,.35);
    if(paint>.5)tint=mix(tint,paint<1.5?vec3(.78,.542,.255):paint<2.5?vec3(.634,.204,.162):
      paint<3.5?vec3(.158,.475,.448):paint<4.5?vec3(.665,.747,.8):vec3(.213,.224,.286),.87);
    if(trim>3.5)tint=vec3(.28,.308,.364);
    else if(trim>2.5)tint=vec3(.085,.106,.16);
    else if(trim>1.5)tint=vec3(.24,1.13,1.23);
    else if(trim>.5)tint=vec3(.977,.634,.245);
    float fine=1.-smoothstep(.055,.35,length(fwidth(vUv)));
    float scars=vnoise(vUv*1.4)-.5;
    float strokes=vnoise(vUv*(rock?vec2(9.):vec2(.89,15.)))-.5;
    float grain=scars*(rock?.12:.045)+fine*strokes*(rock?.085:.061);
    float steel=clamp(.13+.93*L+vTone*1.31+grain+.15*N.y,0.,1.24);
    colour=tint*(.19+steel*.86)*mix(vec3(.71,.795,1.),vec3(1.07,1.,.9),lightness);
    if(!rock)colour+=glint;
    if(trim>1.5&&trim<2.5)colour=tint*(.77+.18*uDusk);
  }else if(abs(vKind-4.)<.1&&vFacade.x>0.||abs(vFacade.x+4.)<.1){
    colour=mix(vec3(.068,.086,.117),vec3(.21,.267,.315),metal);
  }else if(vKind<.1&&vFacade.x>0.){
    float seam=abs(fract(vUv.x*.72)-.5);
    colour=mix(vec3(.074,.103,.139),vec3(.315,.381,.44),metal)*(1.-.52*smoothstep(.444,.5,seam))+glint;
  }else if(abs(vKind-17.6)<.025)colour=mix(vec3(.218,.041,.073),vec3(.8,.14,.118),metal);
  else if(abs(vKind-17.75)<.025)colour=vec3(1.19,.24,.035);
  else if(abs(vKind-16.12)<.016)colour=mix(vec3(.08,.105,.16),vec3(.32,.385,.44),metal);
  else if(abs(vKind-16.22)<.016)colour=mix(vec3(.13,.16,.215),vec3(.49,.54,.57),metal);
  else if(abs(vKind-16.32)<.016)colour=mix(vec3(.055,.067,.096),vec3(.15,.19,.23),metal);
  else if(abs(vKind-16.42)<.016)colour=mix(vec3(.46,.24,.082),vec3(1.12,.85,.41),metal);
  else if(abs(vKind-16.54)<.016)colour=mix(vec3(.245,.117,.064),vec3(.82,.394,.185),metal);
  else if(abs(vKind-16.65)<.016)colour=vec3(1.27,.59,.103);
  else if(abs(vKind-16.76)<.016)colour=mix(vec3(.025,.126,.148),vec3(.145,.46,.485),metal);
  else if(abs(vKind-16.86)<.016){
    vec3 cap=vFinish.z<.5?vec3(.124,.431,.434):vFinish.z<1.5?vec3(.367,.478,.608):
      vFinish.z<2.5?vec3(.811,.335,.141):vFinish.z<3.5?vec3(.527,.313,.618):
      vFinish.z<4.5?vec3(.92,.596,.203):vec3(.227,.217,.309);
    colour=cap*(.265+.84*metal)+glint+vec3(.035,.043,.047)*(vnoise(vP.xz*.64+vP.y)-.47);
  }
  else if(abs(vKind-17.25)<.025)colour=mix(vec3(.35,.167,.045),vec3(1.,.685,.26),metal);
  else if(abs(vKind-17.4)<.025)colour=vec3(.16,.85,.93)*(.84+.16*lightness);
  else if(abs(vKind-16.)<.1||abs(vKind-17.)<.1)
    colour=colour*vec3(.62,.76,.86)+vec3(.013,.023,.037);
  else if(abs(vKind-9.)<.1||abs(vKind-18.)<.1)colour=colour*vec3(.61,.57,.55);
  else if(abs(vKind-12.)<.1||abs(vKind-8.)<.1)colour*=vec3(.74,.87,.88);`;
