import {nightQuarters,quarter,viaducts,eclipses,moonUp} from './night-map.js';
import {capitalGuide} from './selene-guide.js';
const sights=[
 ['蔷薇王庭',387,112,155,-14,17,3.05,387,138,387,96,.415],
 ['守夜圣堂',118,212,90,25,16,5.06,118,239,118,202,.443],
 ['地下墓穴',53,235,81,-47,19,7.02,69,227,53,232,.24],
 ['黑暗图书馆',627,199,106,-21,17,4.57,627,237,627,199,.512],
 ['星晷礼拜堂',239,265,82,27,17,5.25,162,270,239,265,.231],
 ['禁书密阁',530,350,66,-27,16,5.36,443,371,530,350,.379],
 ['鸦翼港',210,462,37,-42,22,4.67,223,480,202,474,.229],
 ['暮鸦港',368,474,33,15,26,3.21,371,526,375,382,.137]
];
const route=[[7,376,476,40,8,24,3.17,28],[6,214,457,37,-41,14,4.61,42],
 [2,86,263,71,-26,13,7.21,47],[1,118,212,92,18,12,4.22,-24],
 [4,236,265,83,-33,18,4.56,34],[0,387,116,149,27,11,3.45,-23],
 [3,627,212,109,-14,17,3.97,-30],[5,530,350,65,14,12,4.74,-21],
 [-1,384,287,125,3,22,1.12,12]];
function district({x,z}){
  for(const p of eclipses)if(Math.hypot(x-p.isle[0],z-p.isle[1])<p.radius+1)return p.name;
  return nightQuarters[quarter(x,z)].name;
}
const moon='<svg width="23" height="23" viewBox="0 0 32 32" stroke="#36203e" fill="none" stroke-width="2.17" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="12.6" fill="#cd354c"/><path fill="#fa735a" stroke="none" d="M5 19Q13 7 26 10Q23 4 16 4Q6 4 5 19"/><path fill="#f9d8a5" d="m13 12 3-8 2 8 6 3-6 2-2 10-3-10-5-2Z"/></svg>';
const sun='<svg width="23" height="23" viewBox="0 0 32 32" fill="#f5aa43" stroke="#5c3142" stroke-linejoin="round" stroke-width="2.13" aria-hidden="true"><path d="M16 1l3 7 7-3-2 8 7 3-7 3 2 8-7-3-3 7-3-7-8 2 3-7-7-3 7-3-3-8 8 3Z"/><circle cx="16" cy="16" r="7.7" fill="#ffe493"/></svg>';
function ink(){
  const isles=nightQuarters.map(p=>{
    const ring=p.ring.filter((a,i)=>i%3===0).map(([x,z])=>Math.round(x)+','+Math.round(z)).join(' ');
    return '<polygon fill="url(#ink-pen)" stroke="#deada3" stroke-width="3" points="'+ring+'"/>';
  }).join('');
  const bridges=viaducts.map(([x,z,u,v])=>'<path fill="none" d="M'+x+' '+z+'L'+u+' '+v+'" stroke="#ecc491" stroke-linecap="round" stroke-width="10"/>').join('');
  const magic=eclipses.map(({a,b,isle,radius})=>'<path fill="none" d="M'+a.join(' ')+'L'+isle.join(' ')+' '+b.join(' ')+'" stroke="currentColor" stroke-dasharray="10 7" stroke-width="7"/><circle cx="'+isle[0]+'" cy="'+isle[1]+'" r="'+radius+'" fill="#943058" stroke="currentColor" stroke-width="5"/>').join('');
  return '<svg aria-hidden="true" viewBox="-45 -10 852 616"><defs><linearGradient id="ink-pen" x2=".34" y2="1"><stop stop-color="#a54966"/><stop offset="1" stop-color="#483960"/></linearGradient></defs>'+
   isles+bridges+'<path fill="none" stroke="#85c8df" stroke-width="12" d="M200 401Q352 374 351 473T321 556M447 377Q361 442 440 503"/><g id="moon-roads">'+magic+'</g><g id="selene-buildings" fill="#fbe5bf" opacity=".77"></g></svg>';
}
export function nightGuide(nav){
  const places=[[51,14],[19,29],[13,48],[79,31],[34,44],[68,60],[24,75],[50,85]];
  capitalGuide(nav,{sights,route,ink,city:'血月古堡',title:'夜城导览',start:'暮鸦港',district,
    position:(x,z,i)=>places[i],crest:moon,
    hint:'虚线是月桥。傍晚六点血月升起，清晨六点合拢。'});
  const clock=document.createElement('button');
  clock.type='button';clock.id='moon-change';
  const game=window.cottage;
  clock.onclick=()=>{
    if(!game.state.ready)return;
    nav.querySelector('details').open=false;
    game.climate.jumpDayNight();
    game.climate.update();
    sync();
  };
  nav.append(clock);
  const note=document.createElement('div');note.className='bridge-advice';note.hidden=true;
  note.setAttribute('role','status');document.body.append(note);
  let state='';
  const names=eclipses.map(p=>p.name);
  function sync(){
    const phase=game.nocturne.phase,night=moonUp(game.climate.minute);
    const busy=night?!phase.active:phase.amount>0;
    const k=night+'/'+busy+'/'+phase.held+'/'+phase.waiting;
    if(k===state)return;
    state=k;
    nav.classList.toggle('lunar',phase.active);
    clock.classList.toggle('by-day',!night);
    clock.innerHTML=(night?sun:moon)+'<span>'+(night?'切至白昼':'唤起血月')+'</span>';
    clock.title=night?'切到早上八点，居民归寝，月桥和密阁收起':'切到晚上十点，唤醒居民、赤铜夜翼和两座月桥';
    const text=phase.held?'月桥正为你停留，回到岸上后才会合拢':phase.waiting?'等最后的行人离开月桥':
      busy?(night?'血月升起，月桥正在展开':'晨光照临，月桥正在合拢'):'';
    note.hidden=!text;
    if(text)note.textContent=text;
    for(const el of nav.querySelectorAll('.atlas button')){
      if(names.includes(el.textContent)){
        el.classList.add('veiled-hall');
        el.title=phase.active?'俯瞰'+el.textContent:'入夜后浮现，可从岸边漫游';
      }
    }
  }
  // Both destinations use a safe bank as the landing, even during a change
  // of time. Daylight never spawns a walker into a void.
  game.nocturne.syncGuide=sync;
  sync();
}
