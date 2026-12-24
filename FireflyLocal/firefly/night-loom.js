// A single repeating brass rose and its woven / glass / stone variations.
const tau=Math.PI*2;
function rose(a,x,y,r,bright){
  a.save();a.translate(x,y);a.scale(r,r);
  a.strokeStyle=bright?'#f9ce87':'#bb9069';a.lineJoin='round';
  function ring(t,c,k=.012){a.beginPath();a.arc(0,0,t,0,tau);a.lineWidth=k;
    if(c){a.fillStyle=c;a.fill()}a.stroke()}
  ring(1,bright?'#271e39':'#473747');ring(.949,null,.006);
  for(let i=0;i<12;i++){
    a.rotate(Math.PI/6);
    a.fillStyle=bright?(i%2?'#a62542':'#77233c'):'#694454';
    a.beginPath();a.moveTo(0,.206);a.bezierCurveTo(-.213,.552,-.181,.638,0,.907);
    a.bezierCurveTo(.181,.638,.213,.552,0,.206);a.closePath();a.fill();a.stroke();
    a.beginPath();a.moveTo(0,.44);a.lineTo(-.031,.612);a.lineTo(0,.69);a.lineTo(.031,.612);a.closePath();
    a.fillStyle='#d9a877';a.fill();
  }
  ring(.334,'#45263e',.014);ring(.281,'#c64a49');
  a.fillStyle='#752039';a.beginPath();a.arc(.087,-.015,.204,0,tau);a.fill();
  a.restore();
}
function border(a,w,h,k){
  const pad=Math.min(w,h)*k;
  for(const [i,c,f] of [[0,'#211b30',.41],[.14,'#b88561',.069],[.37,'#cea07a',.047],[.52,'#402438',.142],[.744,'#9b6850',.063]]){
    const m=pad*(.31+i);
    a.strokeStyle=c;a.lineWidth=pad*f;a.strokeRect(m,m,w-2*m,h-2*m);
  }
}
export function weaving(a,w,h){
  a.fillStyle='#77213b';a.fillRect(0,0,w,h);
  for(let i=-9;i<12;i++)for(let s=0;s<2;s++){
    a.beginPath();a.moveTo(i*54,0);a.lineTo(i*54+(s?1:-1)*h,h);a.strokeStyle='#d89d812c';a.lineWidth=3;a.stroke();
  }
  border(a,w,h,.094);
  for(let x=137;x<w;x+=150)for(let y=139;y<h-56;y+=184)rose(a,x,y,40,false);
  rose(a,w*.5,h*.5,235,true);
  for(const x of [109,w-109])for(const y of [108,h-108])rose(a,x,y,63,true);
}
export function marble(a,w,h,r,random){
  const cols=Math.max(4,Math.round(r.w*.449)),rows=Math.max(4,Math.round(r.d*.449));
  const dx=w/cols,dy=h/rows;
  a.fillStyle='#463a4e';a.fillRect(0,0,w,h);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=i*dx,y=j*dy;
    a.fillStyle=(i+j)%2?['#71637a','#685966'][Math.round(random())]:['#968395','#9d9099'][Math.round(random())];
    a.fillRect(x+1.1,y+1.1,dx-1.9,dy-1.9);
    for(let k=0;k<3;k++){
      a.beginPath();a.moveTo(x+random()*dx,y);
      a.bezierCurveTo(x+random()*dx,y+.3*dy,x+random()*dx,y+.68*dy,x+random()*dx,y+dy);
      a.strokeStyle=k%2?'#f8d2a413':'#462e4716';a.lineWidth=random()*2+.61;a.stroke();
    }
    a.save();a.translate(x,y);a.rotate(.785);a.fillStyle='#ceb184';a.fillRect(-6,-6,12,12);a.restore();
  }
  if(r.round){
    a.beginPath();a.arc(w*.5,h*.5,w*.469,0,tau);
    a.strokeStyle='#392e42';a.lineWidth=24;a.stroke();a.lineWidth=3;a.strokeStyle='#bf976d';a.stroke();
  }else border(a,w,h,.056);
  if(Math.min(r.w,r.d)>10)rose(a,w*.5,h*.5,142,false);
}
export function lancet(a,w,h){
  a.fillStyle='#221d3e';a.fillRect(0,0,w,h);
  for(let i=0;i<4;i++)for(let j=0;j<7;j++){
    const x=(i+.5)*w/4,y=(j+.5)*h/7;
    a.beginPath();a.moveTo(x,y-17);a.lineTo(x+13,y+1);a.lineTo(x,y+17);a.lineTo(x-13,y+1);a.closePath();
    a.fillStyle=['#6285c1','#ef8470','#9762a4','#c84666','#e5a362'][(i+j*3)%5];a.fill();
  }
  rose(a,w/2,h*.37,w*.412,true);
  a.strokeStyle='#e1b369';a.lineWidth=3;a.strokeRect(4,4,w-8,h-8);
}
export function ashlar(a,w,h,random){
  a.fillStyle='#aaa3ad';a.fillRect(0,0,w,h);
  const bw=w/6,bh=h/10;
  for(let j=0;j<10;j++)for(let i=-1;i<6;i++){
    const x=(i+(j%2)*.5)*bw,y=j*bh;
    a.fillStyle=['#e7dfe1','#ddd4ce','#cfcadb','#ded7d9'][Math.floor(random()*4)];
    a.beginPath();a.roundRect(x+1,y+1,bw-2,bh-2,4);a.fill();
    a.fillStyle='#ffffff43';a.fillRect(x+4,y+1,bw-8,2);
  }
}

// The inner lancet and the light it casts share a normalized pane frame.
// The centre stays clear enough to watch the moon bridges through it.
export const lancetColour=`
vec3 glassPetals(vec2 f){
  vec2 wing=vec2(abs(f.x),f.y);
  vec2 d=wing-vec2(.408,.314);
  float v=abs(d.x)+abs(d.y)*1.56;
  float ray=length(vec2(d.x,d.y*1.53));
  float diamond=abs(fract(wing.x*1.47+wing.y*2.8+.42)-.5)+abs(fract(wing.x*1.47-wing.y*2.8+.42)-.5);
  vec3 jewel=mix(vec3(.873,.097,.274),vec3(.369,.142,.697),smoothstep(.28,.74,diamond));
  jewel=mix(jewel,vec3(.094,.53,.926),smoothstep(.48,.767,wing.x));
  jewel=mix(jewel,vec3(.933,.617,.269),1.-smoothstep(.014,.103,abs(v-.352)));
  jewel=mix(jewel,vec3(1.08,.69,.331),1.-smoothstep(.08,.21,ray));
  float cuff=smoothstep(.76,.82,abs(wing.y));
  return mix(jewel,vec3(.679,.142,.309)+.37*jewel,cuff);
}
`;
export const lancetPane=`
  vec2 grille=vec2(abs(q.x)*1.47+q.y*2.8,abs(q.x)*1.47-q.y*2.8)+.42;
  vec2 tile=.5-abs(fract(grille)-.5);
  float clear=1.-smoothstep(.11,.32,length(fwidth(grille)));
  float hem=max(abs(q.x),abs(q.y));
  float seam=min(min(tile.x,tile.y),min(abs(hem-.811),abs(hem-.956)));
  float cames=(1.-smoothstep(.009,.026+length(fwidth(q)),seam))*clear;
  float rose=1.-smoothstep(.36,.421,abs(abs(q.x)-.408)+1.56*abs(q.y-.314));
  float pattern=max(smoothstep(.46,.91,hem),rose);
  vec3 jewel=glassPetals(q);
  float depth=.181+.47*pattern+.14*fresnel;
  vec3 light=mix(jewel*(1.13-.21*night),sky,.14+.36*fresnel);
  gl_FragColor=vec4(mix(light+.21*shine+.045*streak,vec3(.119,.081,.158),cames),
     mix(min(.92,depth+.077*edge),.91,cames));
`;
