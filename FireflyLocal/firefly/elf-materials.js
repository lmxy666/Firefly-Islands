// Injected only on the Grove. Geometry, glass occupancy, shadow projection,
// editing previews and seasonal snow stay in the common building pass.
export const moonstone=`
{
  float light=clamp(.06+L*.99+vTone,.0,1.16);
  vec3 lightTint=mix(vec3(.458,.47,.61),vec3(1.18,1.14,1.03),light)*
                 mix(vec3(1.),vec3(.89,.90,1.015),uDusk);
  vec3 eyeDir=normalize(cameraPosition-vP);
  float gleam=pow(max(0.,dot(N,normalize(uSunDir+eyeDir))),18.)*shade*uSun;
  float grazing=pow(1.-clamp(abs(dot(N,eyeDir)),0.,1.),3.);
  float fine=1.-smoothstep(.08,.45,length(fwidth(vUv)));
  float cloud=vnoise(vP.xz*.37+vP.y*.18);
  float ripple=vnoise(vP.xz*.56+vP.y*.51+cloud*1.8);
  float veins=(1.-smoothstep(.0,.125,abs(ripple-.61)))*fine;
  vec3 bone=vec3(.90,.894,.81)+(cloud-.5)*.073-vec3(.138,.091,.036)*veins;
  vec3 gold=mix(vec3(.45,.218,.087),vec3(1.12,.86,.42),clamp(light+.08,0.,1.))
    + vec3(.70,.60,.36)*(gleam+.17*grazing+.12*max(0.,N.y));
  gold+=vec3(.136,.109,.045)*uDusk*(1.-clamp(light,0.,1.));
  vec3 silverWood=vec3(.436,.376,.32)+.09*(cloud-.36)+.12*fine*(vnoise(vUv*vec2(7.,.41))-.44);
  vec3 bronze=vec3(.132,.269,.282)+vec3(.09,.084,.012)*cloud;
  vec3 jade=vFinish.z<.5?vec3(.076,.448,.483):vFinish.z<1.5?vec3(.832,.45,.151):
    vFinish.z<2.5?vec3(.213,.409,.592):vFinish.z<3.5?vec3(.124,.491,.359):
    vFinish.z<4.5?vec3(.44,.282,.653):vec3(.478,.681,.723);
  if(vKind>22.5 || abs(vKind-4.)<.15 || abs(vFacade.x+4.)<.08){
    float shell=vFinish.x,paint=vFinish.y;
    bool plinth=abs(vFacade.x+4.)<.08;
    vec3 stone=shell<.5?bone:shell<1.5?vec3(.235,.22,.373)+.113*ripple+.086*veins:
      shell<2.5?vec3(.636,.682,.606)+.13*(ripple-.48)-.14*veins:
      shell<3.5?(vKind>22.5?silverWood:vec3(.86,.799,.646)+.045*ripple):
      shell<4.5?vec3(.30,.616,.547)+.112*ripple+.093*veins:bone*vec3(.78,.941,1.12);
    if(plinth)stone=mix(stone,vec3(.35,.448,.48),.45);
    if(paint>.5){
      vec3 tint=paint<1.5?vec3(1.18,.89,.54):paint<2.5?vec3(1.10,.703,.74):
        paint<3.5?vec3(.53,1.,.79):paint<4.5?vec3(.67,.86,1.17):vec3(.559,.462,.797);
      stone=mix(stone,tint*dot(stone,vec3(.29,.6,.11)),.86);
    }
    float shadeLine=1.;
    if(vKind<22.5 && shell>.5 && (shell<2.5||shell>3.5))shadeLine=.77;
    if(shell<.5&&vFacade.x>0.){
      float line=abs(fract(vUv.y*.31)-.5);
      shadeLine-=.078*fine*(1.-smoothstep(.0,.021,line));
      shadeLine-=.105*(1.-smoothstep(.05,2.4,vFacade.x-vUv.y));
    }
    colour=stone*lightTint*shadeLine+vec3(.096,.116,.125)*gleam;
    if(plinth || abs(shell-2.)<.1)colour=mix(colour,vec3(.25,.465,.226)*lightTint,
       smoothstep(.45,.88,cloud*.61+ripple*.39)*(.28+.34*(plinth?clamp(vFacade.y,0.,1.):0.)));
  }else if(abs(vKind-16.22)<.03||abs(vKind-12.)<.1||abs(vKind-18.)<.1)colour=gold;
  else if(abs(vKind-16.65)<.03)colour=mix(gold,bone*lightTint,.46)+.13*gleam;
  else if(abs(vKind-16.54)<.03||abs(vKind-19.)<.16)
    colour=vec3(.23,1.03,.928)*(.79+.34*uDusk)+.28*grazing+.15*max(0.,N.y);
  else if(abs(vKind-16.42)<.03)colour=vec3(.128,.558,.383)*lightTint+.13*grazing;
  else if(abs(vKind-16.32)<.03)colour=bronze*lightTint+.08*gleam;
  else if(abs(vKind-16.86)<.03)colour=vec3(.746,.495,.935)*(.68+.3*uDusk)+.19*grazing;
  else if(abs(vKind-16.76)<.03||abs(vKind-14.)<.1||abs(vKind-8.)<.1){
    // Alternating rows of embossed scales. Fade joints before sub-pixel detail crawls.
    vec2 uv=vUv*vec2(.69,.83);
    float row=floor(uv.y);
    float s=uv.x+.5*mod(row,2.);
    float edge=abs(fract(s)-.5);
    float band=fract(uv.y-.32*edge*edge);
    float noise=hash21(vec2(floor(s),row));
    float detail=1.-smoothstep(.14,.74,length(fwidth(uv)));
    float scale=.98+detail*(.13*(noise-.48)+.11*smoothstep(.76,1.,band)-
      .22*(1.-smoothstep(.0,.114,band))-.13*smoothstep(.443,.50,edge));
    colour=jade*lightTint*scale*(.92+.22*cloud)+vec3(.17,.41,.46)*(.32*grazing+.46*gleam)
       +vec3(.056,.043,.061)*(.55+light);
  }else if(abs(vKind-16.12)<.03||abs(vKind-16.)<.03||abs(vKind-5.)<.1||
           abs(vKind-20.)<.1||abs(vKind-9.)<.1)colour=bone*lightTint*(.91+.18*max(0.,N.y));
  else if(vKind<.1)colour=(vFacade.x>.5?bronze*.87+.054*fine*sin(vUv.x*6.):silverWood)*lightTint;
}
`;
