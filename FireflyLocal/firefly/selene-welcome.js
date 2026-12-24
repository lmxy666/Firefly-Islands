// Small engraved view of the city while the editable world is assembled.
// It shares the existing load stages, progress counts and error/retry UI.
import {elfIcon} from './elven-ui.js';
const root=document.querySelector('#loading.moonfall');
if(root){
  const tools={island:'home',stones:'stone',flowers:'flowers',grass:'grass',trees:'tree',garden:'shed',dusk:'campfire'};
  for(const step of root.querySelectorAll('.step'))elfIcon(tools[step.dataset.step],step);
  const scene=document.createElement('div');
  scene.className='moonfall-seal';scene.setAttribute('aria-hidden','true');
  const tower=(x,y,k,c='#1c5056',roof='#248077')=>`
    <g transform="translate(${x} ${y}) scale(${k})">
      <path d="M-11 0V-40H11V0Z" fill="${c}"/>
      <path d="M-13 -37Q-3 -46 0 -67Q3 -46 13 -37Q0 -33 -13 -37Z" fill="${roof}" stroke="#f4cd83"/>
      <path stroke="#edc783" fill="none" d="M-4 -36Q0 -53 0 -73M4 -36Q0 -53 0 -73M-11 -32H11"/>
      <path fill="#ffecb4" d="M-1 -18V-25L0 -27L1 -25V-18ZM-7 -17V-24L-6 -26L-5 -24V-17ZM5 -17V-24L6 -26L7 -24V-17Z"/>
      <circle cy="-71" r="1.7" fill="#ffdb89"/>
    </g>`;
  const mirror=markup=>markup+'<g transform="translate(620) scale(-1 1)">'+markup+'</g>';
  const star=(x,y,k)=>'<path fill="#ffe3a5" transform="translate('+x+' '+y+') scale('+k+')" d="M0 -8L1 -1L6 0L1 1L0 8L-1 1L-6 0L-1 -1Z"/>';
  scene.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 190" fill="none">
    <defs>
      <linearGradient id="mMoon" x2="0" y2="1">
        <stop stop-color="#ffeab5"/><stop offset="1" stop-color="#fbce86" stop-opacity=".04"/>
      </linearGradient>
      <linearGradient id="mFalls" x2="0" y2="1">
        <stop stop-color="#99ead2"/><stop offset="1" stop-color="#51aaad" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <circle cx="310" cy="111" r="87" fill="url(#mMoon)" opacity=".76"/>
    <g stroke="#eaca95" opacity=".5"><path d="M217 111A93 93 0 0 1 403 111M210 111A100 100 0 0 1 410 111" stroke-dasharray="1 4"/>
      <path d="M225 98A86 86 0 0 1 395 98"/><path d="M122 70Q310 173 502 55M57 118Q310 41 563 118" opacity=".37"/></g>
    ${[[88,88,.92],[108,62,.45],[172,30,.91],[203,56,.6],[113,115,.74],[419,75,.9],[458,26,.77],[500,63,.5],[524,86,1.2],[557,118,.68],[255,29,.67],[364,21,.54]].map(a=>star(...a)).join('')}
    ${mirror('<path fill="#1c4f57" d="M48 150L98 116L126 128L191 94L209 104L251 71L310 130V163H58Z"/>')}
    ${mirror(tower(260,132,1.19)+tower(239,127,.72)+tower(286,116,.82,'#28656c','#235976'))}
    ${tower(310,126,1.45,'#29605e','#164754')}
    <path stroke="#ffe9b5" d="M310 38C301 30 292 16 301 7M310 38C319 30 328 16 319 7"/>
    ${star(310,14,1.38)}
    <g fill="#ab6776">
      <path d="M116 96Q84 80 120 64Q133 42 156 58Q171 40 192 65Q224 63 219 83Q199 107 179 93Q149 110 135 93Z"/>
      <path fill="#ebac9e" d="M104 83Q95 68 123 65Q136 40 158 55Q187 39 194 64Q213 62 214 77Q191 66 175 82Q155 62 136 83Z"/>
      <path fill="#244350" d="M133 144C166 116 161 96 120 79Q154 92 157 99L150 67L166 95L184 69L171 98L210 74C178 106 150 106 183 144Z"/>
    </g>
    <g transform="translate(460 78)" stroke="#f6c778"><circle r="21"/><ellipse rx="30" ry="8" transform="rotate(-29)"/><ellipse rx="8" ry="26" transform="rotate(-30)"/></g>
    ${star(460,78,.92)+tower(460,155,.94,'#224456','#685287')+tower(489,151,.99)+tower(118,157,.72)}
    <path fill="#153844" d="M44 148L117 131L195 134L232 112L280 105L344 105L400 115L453 135L486 128L572 158L460 181H138Z"/>
    ${mirror(`
      <path d="M195 135Q225 125 251 118" stroke="#96cbbc" stroke-width="4"/>
      <path d="M199 135Q222 120 242 122L238 178H190Z" fill="url(#mFalls)"/>
      <path d="M204 135L199 162M218 129L213 158M227 128L225 167" stroke="#c9fcdb" opacity=".64"/>
      ${tower(274,151,.87,'#2d7170')+tower(244,158,.66,'#297073','#325579')+tower(165,168,.78)}
      <path d="M110 151Q169 131 230 143Q272 151 310 144V182H110Z" fill="#0d2b37"/>
      <path d="M118 154Q172 135 233 152Q267 162 310 149" stroke="#e9bf87" stroke-width="1.7"/>
      <path d="M129 155Q157 137 184 155M193 155Q225 142 254 164" stroke="#528d92" stroke-width="3"/>
    `)}
    <path d="M55 167H565M101 174H213M264 175H385M400 174H519M149 181H353M364 181H480" stroke="#d5b886" stroke-width=".8"/>
    <path d="M50 168L46 163L42 168L46 172ZM570 168L574 163L578 168L574 172Z" fill="#f0ce92"/>
  </svg><strong>月瀑王都</strong>`;
  root.prepend(scene);
}
