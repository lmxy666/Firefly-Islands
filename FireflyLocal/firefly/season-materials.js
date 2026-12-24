// These uniforms are shared by the landscape and every new brush instance.
export const seasonData=`
uniform vec4 uSeasons;
uniform float uSnow,uFreeze;
`;
export const seasonalSurface=seasonData+`
vec3 seasonalGreen(vec3 base,vec3 p,float sun,float evergreen){
  float hue=vnoise(p.xz*.077+p.y*.026);
  float light=clamp(sun*.86+dot(base,vec3(.07,.17,.03)),.0,1.);
  vec3 spring=mix(vec3(.095,.285,.145),vec3(.805,.953,.324),light);
  vec3 gold=mix(vec3(.76,.205,.034),vec3(1.06,.774,.103),smoothstep(.23,.78,hue));
  vec3 autumn=mix(vec3(.29,.089,.046),gold,light)*(.77+.35*light);
  vec3 summer=base*vec3(.88,1.055,.87);
  vec3 winter=base*vec3(.68,.76,.93)+vec3(.07,.055,.084);
  return base+(spring-base)*.41*uSeasons.x+(summer-base)*uSeasons.y
    +(autumn-base)*uSeasons.z*mix(.91,.28,evergreen)+(winter-base)*uSeasons.w;
}
// A world-space snow line advances from high, sheltered patches to sunlit
// slopes. The material keeps the local shading and relief under the powder.
vec3 snowOn(vec3 base,vec3 p,float up,float light,float heat){
  if(uSnow<.001||up<.06)return base;
  float drift=.63*vnoise(p.xz*.118+vec2(.047,-.036)*p.y)+.37*vnoise(p.xz*.66+p.y*.13);
  float lay=uSnow*1.25+drift*.44+min(.125,max(0.,p.y*.002))
            -.54*(1.-clamp(up,0.,1.))-.48-.51*clamp(heat,0.,2.);
  float cover=smoothstep(-.15,.17,lay)*smoothstep(.06,.37,up);
  float l=clamp(.18+.67*light+.14*drift,.06,1.);
  vec3 powder=mix(vec3(.295,.455,.674),vec3(1.,.994,.957),l);
  powder*=mix(vec3(1.),vec3(.54,.56,.79),uDusk);
  return mix(base,powder+base*.046,.962*cover);
}
`;
export const frozenPond=`
  if(uFreeze>.001){
    vec2 iceUV=p*.32;
    float frost=vnoise(iceUV*.36)*.68+.32*vnoise(iceUV*1.85);
    float ice=smoothstep(.0,.29,uFreeze*1.4-.99+frost*.62+.27*exp(-depth*.84));
    float fissure=abs(vnoise(iceUV+vec2(.013,-.07))-.49);
    float veins=1.-smoothstep(.002,.009+fwidth(fissure),fissure);
    vec3 sheet=mix(vec3(.124,.425,.596),vec3(.639,.882,.964),frost);
    sheet+=vec3(.15,.16,.138)*veins+.076*lamp;
    sheet*=mix(vec3(1.),vec3(.33,.38,.57),uDusk);
    vec3 glaze=mix(sheet,snowOn(sheet,vP,.63,lamp*.54+.22,.94),.30);
    colour=mix(colour,glaze,ice);
    clearWater=mix(clearWater,1.,ice);
  }
`;
