// The moon follows the world clock. In a walk or in an airship it is a
// direction on the celestial sphere, so looking away really moves it offscreen.
export const moonFunction=`
float lunarInk(vec2 p) {
  vec2 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
             mix(hash(cell+vec2(0.,1.)),hash(cell+1.),f.x),f.y);
}
vec3 bloodSky(vec3 sky,vec2 uv,vec2 pixels,vec3 look,bool walking) {
  float d=(1.-daylight)*(1.-.53*rain);
  vec3 axis=normalize(vec3((moon.x-.5)*1.88,.048+moon.y*.55,-1.));
  vec3 east=normalize(cross(axis,vec3(0.,1.,0.)));
  vec3 up=cross(east,axis);
  vec2 xy=walking?vec2(dot(look,east),dot(look,up))*.71:(uv-moon)*pixels;
  // Continue the glow smoothly over the back of the sphere. Switching
  // the UVs at the horizon left a straight line across oblique views.
  float behind=walking?min(0.,dot(look,axis)):0.;
  float r=length(xy)+1.42*behind*behind;
  float h=walking?.38+.88*look.y:uv.y;
  vec3 indigo=mix(vec3(.084,.059,.157),vec3(.214,.187,.356),smoothstep(.14,.49,h));
  indigo=mix(indigo,vec3(.084,.052,.186),smoothstep(.53,1.,h));
  indigo+=vec3(.171,.048,.110)*exp(-abs(h-.48)*7.);
  indigo+=vec3(.145,.205,.353)*max(0.,.48-h);
  sky=mix(sky,sky*vec3(.851,.782,.944)+vec3(.045,.017,.077),.77*daylight);
  sky=mix(sky,indigo*(1.-.37*rain),d*.897);
  float field=exp(-r*4.41);
  sky+=vec3(1.04,.122,.157)*field*d;
  sky+=vec3(.261,.069,.153)*d*exp(-abs(h-moon.y)*7.1-r*2.17);
  float radius=walking?.115:.127;
  float rad=r/radius;
  if(rad<1.05&&d>.001){
    vec2 p=xy/radius;
    float nz=sqrt(max(0.,1.-dot(p,p)));
    vec2 map=p*(1.-.19*nz);
    float crust=lunarInk(map*3.87+3.6);
    float middle=lunarInk(map*9.58-crust*.32);
    float detail=lunarInk(map*21.37+middle);
    float fine=lunarInk(map*62.31+2.);
    float f=.502*crust+.29*middle+.141*detail+.067*fine;
    float basin=smoothstep(.475,.618,f);
    float ember=.39*(1.-nz)+.32*(1.-p.y*.7+p.x*.32)+.32*middle+.25*fine;
    vec3 lunar=mix(vec3(.789,.029,.071),vec3(1.49,.433,.251),clamp(ember-.48*basin,0.,1.));
    lunar=mix(lunar,vec3(.722,.072,.137),.38*smoothstep(.51,.64,f));
    lunar+=vec3(.41,.24,.146)*smoothstep(.80,1.,rad);
    lunar+=vec3(.618,.49,.26)*smoothstep(.962,1.,rad);
    sky=mix(sky,lunar,(1.-smoothstep(.984,1.004,rad))*d);
  }
  sky+=vec3(.482,.099,.088)*exp(-abs(rad-1.)*12.)*d;
  // Sparse, fixed upper stars. Haze and the lunar disk mask them.
  vec2 stars=uv*pixels*51.;
  float roll=hash(floor(stars)+9.);
  if(roll>.972&&rad>1.05){
    vec2 s=abs(fract(stars)-.5);
    float k=exp(-104.*dot(s,s))+exp(-132.*min(s.x,s.y)-10.*max(s.x,s.y));
    sky+=vec3(.871,.783,1.21)*k*d*smoothstep(.33,.79,h);
  }
  return sky;
}`;
export const moonRender='sky=bloodSky(sky,uv,pixels,look,walking);';
