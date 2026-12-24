// Keep the original surface coordinates, snow pass, collision field and water solver.
// World-space patterns stay fixed when the camera or light rotates.
export const moonPath=`
  vec2 plate=mat2(.866,.5,-.5,.866)*p/2.12;
  vec2 tile=fract(plate)-.5;
  float edge=max(abs(tile.x),abs(tile.y));
  float aastep=max(fwidth(edge)*.56,.012);
  float grout=smoothstep(.473-aastep,.473+aastep,edge);
  float inlay=(1.-smoothstep(.015,.022+aastep,abs(abs(tile.x)+abs(tile.y)-.316)))
              *step(.74,vnoise(floor(plate)*1.81));
  vec3 pale=mix(vec3(.10,.145,.20),vec3(.98,.896,.674),clamp(level*.90+.08,.0,1.));
  pale*=.93+.15*vnoise(floor(plate)*2.5)+.049*vnoise(p*3.2);
  pale=mix(pale,vec3(.76,.453,.15)*(.58+.65*level),inlay);
  pale=mix(pale,pale*vec3(.41,.57,.61),.71*grout);
  pale=mix(pale,vec3(.205,.44,.32)*(.49+.74*level),.49*moss);
  return vec4(pale,1.-smoothstep(-.2,.2,e));`;
// Antialias joints in screen space. At island scale use the averaged
// limestone tone instead of sampling several hairline inlays per pixel.
export const capitalPath=`
  vec2 plate=mat2(.866,.5,-.5,.866)*p/2.56;
  vec2 tile=fract(plate)-.5;
  float edge=max(abs(tile.x),abs(tile.y));
  float footprint=length(fwidth(plate));
  float show=1.-smoothstep(.17,.54,footprint);
  float aa=min(.24,max(.013,.35*footprint));
  float grout=smoothstep(.46-aa,.46+aa,edge);
  float petal=1.-smoothstep(.013,.027+aa,abs(abs(tile.x)+abs(tile.y)-.35));
  petal*=step(.83,vnoise(floor(plate)*1.81));
  float brightness=.15+.75*clamp(level,.0,1.06);
  vec3 albedo=vec3(.884,.823,.69)+.039*(vnoise(p*.152)-.5);
  albedo+=.105*show*(vnoise(floor(plate)*1.7)-.5);
  albedo=mix(albedo,vec3(.599,.406,.191),petal*show);
  albedo*=1.-.23*show*grout;
  vec3 stone=mix(vec3(.109,.145,.182),albedo,brightness);
  stone=mix(stone,vec3(.143,.385,.289)*(.44+.74*level),.44*moss);
  return vec4(stone,1.-smoothstep(-.25,.25,e));`;
export const moonWater=`
  vec2 stars=p*.93;
  float waveLine=sin(stars.x*1.4+sin(stars.y+uTime*.52)+uTime*.69)+
    sin(stars.y*1.7+cos(stars.x*1.32-uTime*.52)-uTime*.42);
  float web=pow(max(.0,1.-abs(waveLine)*.66),4.)*(1.-smoothstep(.25,.83,length(fwidth(stars))));
  vec3 jade=mix(vec3(.047,.256,.34),vec3(.16,.78,.75),clamp(tone+.18*shore,0.,1.));
  colour=mix(colour*vec3(.69,1.07,1.136),jade*(.34+.69*clamp(day,.0,1.)),.36);
  colour+=vec3(.21,.64,.64)*(.065+web*.22)*(.48+.52*shore);
  colour+=vec3(.086,.47,.44)*exp(-depth*1.62)*(.22+.46*uDusk);`;
export const starlitRock=`
  float crystal=step(4.99,vLook.w);
  float vein=abs(tuft-.44+sin(dot(vP,vec3(.44,.92,.12)))*.078);
  float cut=1.-smoothstep(.009,.019+fwidth(vein),vein);
  vec3 pearl=mix(vec3(.105,.16,.253),vec3(.72,.843,.839),clamp(.77*L+.10*N.y+.11*tuft,.0,1.));
  vec3 prism=mix(vec3(.122,.365,.437),vec3(.467,.94,.929),smoothstep(.25,1.18,L+.28*tuft));
  if(vLook.w>7.9)prism=mix(vec3(.229,.088,.439),vec3(.827,.707,.983),clamp(L+.14*N.y,.0,1.));
  colour=mix(pearl,prism*(.77+.33*N.y)+vec3(.06,.14,.18)*uDusk,crystal);
  colour+=mix(vec3(.14,.105,.072),vec3(.42,.66,.635),crystal)*cut*(.55+.45*tuft);
  if(vLook.w>=2.&&vLook.w<5.)colour=mix(colour,vec3(.934,.96,1.)*(.48+.57*L),smoothstep(2.8,4.01,vLook.w+.37*tuft));
  mossy*=.76*(1.-crystal);`;
export const gladeCanopy=`
  float greenLeaf=smoothstep(-.015,.1,colour.g-colour.r);
  vec3 pale=colour*vec3(.875,1.016,1.133)+vec3(.005,.028,.05)*greenLeaf;
  colour=mix(pale,vec3(colour.r*1.14,colour.g*1.05,colour.b*1.15),.86*(1.-greenLeaf));
  colour+=vec3(.022,.072,.085)*(1.-day)*(.7+.3*tuft);`;
export const moonFlower=`
  if(vTone.z>1.5){
    float pollen=1.-smoothstep(.12,.46,length(vQ));
    colour=colour*vec3(.98,1.015,1.09)+(.09+.34*uDusk)*vec3(.42,.88,1.);
    colour=mix(colour,vec3(1.,.85,.49),pollen*(.5+.32*uDusk));
  }else colour=colour*vec3(.8,1.01,1.13)+vec3(.008,.027,.052);
`;
