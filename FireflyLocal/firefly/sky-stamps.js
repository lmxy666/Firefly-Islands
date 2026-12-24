// Small flat gouache icons, drawn to match the 64px brush tray.
function stamp(d){
  return '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#282037" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
}
const sun='<path fill="#ee9453" d="m20 2 4 8 9-3-2 9 7 4-8 4 3 9-9-3-4 8-4-8-9 3 3-9-8-4 8-4-3-9 9 3Z"/><path fill="#ffdb66" d="M11 20q0-9 9-9c13 0 12 19 0 18q-9 0-9-9Z"/><path stroke="#fff6bf" d="M14 19q.5-4 5-5"/>';
const cloud='<path fill="#bcd7e7" d="M9 28Q2 28 3 21t7-6q1-9 10-9 7 0 10 9c8 0 11 14-1 13Z"/><path d="M12 16q1-7 8-7M7 21q0-2 3-2" stroke="#fff8dd" stroke-width="3"/><path d="M9 25h20q5 0 5-3" stroke="#97afcd"/>';
const moon='<path fill="#ffe398" d="M26 4A16 16 0 1 0 36 28C18 33 12 14 26 4Z"/><path fill="#fff4d2" d="m31 7 2 5 4 1-4 3-2 5-2-5-5-2 5-2Z"/>';
const rain='<path stroke-width="5" d="m12 26-2 6m11-6-2 9m11-9-2 6"/><path stroke="#83cce2" d="m12 26-2 6m11-6-2 9m11-9-2 6"/>';
const snow='<path d="M7 8l26 24M32 8 7 31M20 3v34M4 20h32M14 7l6 5 6-5M14 33l6-5 6 5M7 14l5 6-5 6m26-12-5 6 5 6" stroke="#302945" stroke-width="5"/><path d="M7 8l26 24M32 8 7 31M20 3v34M4 20h32M14 7l6 5 6-5M14 33l6-5 6 5M7 14l5 6-5 6m26-12-5 6 5 6" stroke="#e4fbff"/>';
const icons={clear:stamp(sun),night:stamp(moon),snow:stamp(snow),
 auto:stamp('<g transform="translate(10 -1) scale(.7)">'+sun+'</g><g transform="translate(1 12) scale(.83)">'+cloud+'</g>'),
 cloud:stamp('<g transform="translate(0 4)">'+cloud+'</g>'),rain:stamp(rain+'<g transform="translate(0 -3)">'+cloud+'</g>')};
export function skyStamps(buttons,mark){
  let previous;
  return (weather,night,winter)=>{
    const key=weather==='rain'&&winter?'snow':weather==='clear'&&night?'night':weather;
    if(previous!==key)mark.innerHTML=icons[key]||icons.clear;
    previous=key;
    for(const b of buttons){
      const k=b.dataset.weather;
      const glyph=k==='rain'&&winter?'snow':k;
      if(b.dataset.glyph===glyph&&b.querySelector('svg'))continue;
      b.dataset.glyph=glyph;
      b.querySelector('svg')?.remove();
      b.insertAdjacentHTML('afterbegin',icons[glyph]||icons.auto);
    }
  };
}
