import {cityDistrict,capitalShore} from './selene-map.js';
import {flight,reel} from './selene-tour.js';

// Each viewpoint is a normal orbit target and zoom, so scouting a district
// never changes a save, the time of day or the player's graphics settings.
const royalSights=[
  // name, plan x/z, focal height, azimuth, elevation, zoom, walking x/z,
  // landmark to face and pitch (radians).
  ['白金圣宫',320,92,122,-11,23,1.84,320,141,320,90,.608],
  ['圣树花庭',123,156,85,-18,20,2.12,96,180,126,151,.54],
  ['天穹学宫',525,121,87,21,23,2.66,511,145,527,119,.61],
  ['双瀑回廊',320,190,57,1,19,1.94,195,212,218,168,.276],
  ['镜月湖',329,294,21,32,23,2.19,320,330,320,153,.19],
  ['逐风港',565,292,43,28,26,2.68,574,321,573,297,.12],
  ['风铃花田',99,347,22,-98,42,4.58,65,332,103,327,.08],
  ['晚潮别院',498,360,26,102,34,3.48,439,376,498,322,.139],
  ['银灯市集',309,375,16,-19,49,4.13,298,376,263,372,.075],
  ['新月城门',320,420,31,8,22,3.74,320,448,320,259,.29]
];
const mapInk=()=>{
  const shore=capitalShore().map(([x,z])=>Math.round(x)+','+Math.round(z)).join(' ');
  return `<svg viewBox="0 -10 660 500" aria-hidden="true">
    <defs>
      <linearGradient id="woodland" x2=".52" y2="1"><stop stop-color="#528f80"/><stop offset="1" stop-color="#275550"/></linearGradient>
      <clipPath id="landmask"><polygon points="${shore}"/></clipPath>
    </defs>
    <polygon points="${shore}" fill="url(#woodland)" stroke="#ebcc84" stroke-width="3"/>
    <g clip-path="url(#landmask)">
      <path d="M8 162L139 40 373 -28 638 71 659 186 523 157 419 135 326 170 180 134 123 198Z" fill="#bce5aa" opacity=".12"/>
      <path d="M319 444V93M110 376H564M142 174L124 362M470 114L551 316M91 131L376 123 554 120M91 213H579" fill="none" stroke="#fff3af" opacity=".58" stroke-width="4"/>
      <g fill="none" stroke="#75e9dd" stroke-linecap="round">
        <path d="M210 82Q215 156 208 231T219 465M434 99Q431 179 431 236T438 442" stroke-width="21"/>
        <path d="M36 290Q125 258 241 285T418 286L589 251" stroke-width="17"/>
      </g>
      <path d="M206 238Q320 308 444 247Q408 311 446 340Q340 314 212 333Z" fill="#75e9dd"/>
      <path d="M305 418H335M238 375H187M402 375H470M320 341V260M188 125H241M401 121H465M178 211H247M394 210H475M161 243L153 314M480 238L485 301" stroke="#ffda91" stroke-width="8"/>
      <g id="selene-buildings" fill="#f6e4b0" opacity=".68"/>
    </g>
    <path fill="#a6ddd0" d="M50 30L54 61 82 65 54 69 50 101 46 69 18 65 46 61Z"/>
    <circle cx="50" cy="65" r="19" fill="none" stroke="#8db1a2" stroke-width="2"/>
  </svg>`;
};
const crest=`<svg width="21" height="21" viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="14" cy="14" r="10"/><path d="M14 0 16.2 11.5 26.5 14 16.2 16.2 14 28 11.8 16.2 1.5 14 11.8 11.5Z" fill="currentColor" stroke="none"/></svg>`;

export function capitalGuide(nav,variant={}){
  const {sights=royalSights,city='月瀑王都',title='王都导览',start='南门',
    district=cityDistrict,ink=mapInk,hint='点地名俯瞰街区，或从选中地点进入漫游',
    position=(x,z,i)=>[x/6.6,(z+10+(i===8?-11:i===9?12:0))/5]}=variant;
  nav.setAttribute('aria-label',city);
  nav.classList.add('royal-guide');
  nav.innerHTML=`
    <details id="selene-tour">
      <summary>${variant.crest||crest}${title}</summary>
      <section class="chart" aria-label="${city}导览">
        <header><strong>${city}</strong><button type="button" id="selene-reel-start" title="沿${sights.length}处景点自动巡游">巡游</button><button type="button" id="selene-home">全景</button></header>
        <div class="atlas">${ink()}</div>
        <footer>${hint}</footer>
      </section>
    </details>
    <button id="selene-walk" type="button">从${start}漫游</button>
`;
  const tour=nav.querySelector('#selene-tour');
  const map=tour.querySelector('.atlas'),walking=nav.querySelector('#selene-walk');

  let voyage=0,selected=sights.length-1;
  function close(){tour.open=false;}
  function redraw(){
    const houses=window.cottage?.garden.beds.sheds?.walkBatch().shown||[];
    map.querySelector('#selene-buildings').innerHTML=houses.filter(h=>!h.form.support).map(h=>
      '<circle cx="'+Number(h.x)+'" cy="'+Number(h.z)+'" r="'+Math.max(3,h.form.w*.56)+'"/>').join('');
  }
  function choose(n){
    selected=n;
    const name=n===sights.length-1?start:sights[n][0];
    walking.textContent='从'+name+'漫游';
    [...map.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
    walking.title='从'+sights[n][0]+'出发 · 第一人称';
  }
  function focus(n){
    const c=window.cottage;
    if(!c?.state.ready)return;
    const [,x,z,y,az,el,k]=sights[n];
    const ride=flight(c,x,z,y,az,el,k);
    const start=performance.now(),key=++voyage;
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:695;
    function move(){
      if(key!==voyage||!c.controls.enabled||document.body.classList.contains('walking'))return;
      const v=duration?Math.min(1,(performance.now()-start)/duration):1;
      ride(v);
      if(v<1)requestAnimationFrame(move);
      else c.pipeline.resetView();
    }
    choose(n);close();move();
  }
  sights.forEach(([name,x,z],i)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=name;b.title='俯瞰'+name;
    const [left,top]=position(x,z,i);
    b.style.left=left+'%';b.style.top=top+'%';
    b.onclick=()=>focus(i);
    map.append(b);
  });
  choose(selected);
  reel(nav,sights,choose,()=>{++voyage;close();},variant);
  walking.onclick=()=>{
    const c=window.cottage;
    if(!c?.state.ready)return;
    ++voyage;
    const [,,,,,,,x,z,fx,fz,pitch]=sights[selected];
    const people=c.tools.villagers,terrain=people.navigation();
    const pad=people.swords?.field.landing({x,z},terrain,null,20);
    if(pad&&people.walk.tour(pad.x,pad.z,city,district,Math.atan2(fx-pad.x,fz-pad.z),pitch)){
      close();return;
    }
    // Keep the experience useful after a player builds over an arrival.
    for(let i=0;i<120;i++){
      const r=1.86*Math.sqrt(i),x1=x+Math.cos(i*2.4)*r,z1=z+Math.sin(i*2.4)*r;
      if(!terrain.open(x1,z1)||!terrain.dry(x1,z1))continue;
      const facing=Math.atan2(fx-x1,fz-z1);
      if(people.walk.tour(x1,z1,city,district,facing,pitch)){close();return;}
    }
    walking.textContent='附近无法落脚';
    setTimeout(()=>choose(selected),1800);
  };
  nav.querySelector('#selene-home').onclick=()=>{
    ++voyage;close();choose(sights.length-1);
    const c=window.cottage;if(!c?.state.ready)return;
    c.controls.reset();c.state.touched=false;c.pipeline.resetView();
  };
  tour.ontoggle=()=>{if(tour.open){redraw();}};

  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target)){++voyage;close();}},true);
  document.addEventListener('wheel',()=>{++voyage;},{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tour.open){
    const box=tour;close();box.querySelector('summary').focus({preventScroll:true});e.stopPropagation();
  }},true);
}
