import {joinery,shade,GILT,LIGHT} from './yun-timber.js';

// Local coordinates, with +z at the street. Geometry is baked once per kind.
const oak=[.42,.239,.155],timber=[.253,.164,.13],iron=[.214,.254,.323],
  stone=[.63,.568,.517],brass=[.87,.558,.217],cream=[.986,.834,.573],
  tile=[.695,.24,.145],amber=[1,.697,.275],jade=[.153,.621,.512],
  mint=[.422,.978,.868],ivory=[.886,.86,.742],blue=[.254,.45,.644];
const {sin,cos,PI}=Math;
export function realmScenery(kind,ink){
  const {box,rod,post}=joinery(ink);
  const ring=(n,f)=>{for(let i=0;i<n;i++)f(i*2*PI/n,i)};
  function radial(t){
    return joinery(ink,(x,y,z)=>[x*cos(t)+z*sin(t),y,z*cos(t)-x*sin(t)]);
  }
  function gem(x,y,z,r,h,dye,lit=LIGHT){
    post(x,y,z,h*.42,.03,dye,6,r,lit);
    post(x,y+h*.42,z,h*.58,r,dye,6,.018,lit);
  }
  function basin(r,dye){
    post(0,-.64,0,1,r,dye,16,r*.95);
    for(let row=0;row<3;row++)ring(14,(t,i)=>{
      radial(t+row*PI/14).box(0,.34+.54*row,r*.824,r*.383,.524,r*(row===2?.27:.23),
        shade(dye,.88+.12*sin(i*9+row)));
    });
    post(0,1.52,0,.04,r*.76,blue,24,.001);
  }
  switch(kind){
    case 'well':
      basin(3.54,stone);
      for(const sign of [-1,1]){
        box(sign*2.92,.07,0,.52,7.29,.61,oak);
        box(sign*2.92,5.79,0,.59,.41,.68,timber);
        for(let j=0;j<4;j++){
          const v=j*.71;
          const edge=(x,q)=>[x,9.13-q*.76,sign*q];
          for(let i=0;i<9;i++){
            const x=-4.05+i*.90;
            ink([edge(x,v),edge(x+.91,v),edge(x+.91,v+.78),edge(x,v+.78)],shade(tile,.92+.08*cos(i*7+j)));
          }
        }
        rod([[-4,7,sign*2.76],[4,7,sign*2.76]],.17,timber);
      }
      rod([[-4.2,9.15,0],[4.2,9.15,0]],.2,tile);
      rod([[-3.6,5,0],[3.6,5,0]],.27,oak);
      post(0,3.32,0,1.68,.064,cream);
      post(0,2.37,0,1,.64,oak,10,.77);
      post(0,3.15,0,.13,.79,iron);
      break;
    case 'streetlamp':
      post(0,-.65,0,1.67,1.04,stone,8,.76);
      post(0,1,0,5.47,.33,iron,8,.225);
      for(const y of [1,5.8,6.31,8.45])post(0,y,0,.21,y<6?.53:1.12,brass);
      post(0,6.5,0,2,.79,amber,6,.98,LIGHT);
      ring(6,t=>radial(t).box(0,6.41,.88,.09,2.14,.12,iron));
      post(0,8.6,0,1,1.32,iron,6,.18);
      gem(0,9.47,0,.22,.52,brass,GILT);
      break;
    case 'market':
      for(const x of [-4.36,4.36])for(const z of [-2.35,2.35])box(x,-.56,z,.36,6.95,.36,oak);
      box(0,-.44,0,9,2.8,5.42,timber);
      box(0,2.3,0,9.66,.32,5.94,oak);
      for(let i=0;i<11;i++){
        const x=i*.9-4.95,dye=i%2?cream:tile;
        for(const s of [-1,1]){
          ink([[x,8,0],[x+.91,8,0],[x+.91,6.3,3.2*s],[x,6.3,3.2*s]],dye);
          box(x+.45,5.68,3.2*s,.9,.66,.18,dye);
        }
        box(x+.45,.06,2.76,.83,2.23,.12,shade(oak,1+.12*sin(i)));
      }
      for(let i=-1;i<=1;i++){
        box(i*3,2.58,.46,2.9,.54,3.42,oak);
        for(let j=0;j<9;j++)gem(i*3+(j%3-1)*.82,3,.46+(Math.floor(j/3)-1)*.85,.46,.86,[tile,brass,jade][i+1],17.11);
      }
      break;
    case 'anvil':
      box(0,-.7,0,6.4,1.36,4.72,stone,17.11,.94);
      box(0,.62,0,5.84,.46,4.28,brass);
      box(0,1,0,5.46,1.6,4,iron,17.11,.64);
      box(0,2.58,0,3.35,1.14,2.35,iron,17.11,1.45);
      box(0,3.71,0,6.25,.98,3.62,shade(iron,1.5));
      rod([[2.95,4.1,0,.86],[4.44,4.54,0,.11]],.5,iron);
      for(const sign of [-1,1]){
        box(sign*2.4,3.74,0,.32,1,3.68,brass);
        rod([[0,1.22,sign*2],[0,2.13,sign*1.68]],.22,amber,LIGHT);
      }
      break;
    case 'beacon':
      for(const [y,h,r,end,dye] of [[-.8,1.65,2.52,2,iron],[.85,.3,2.12,2.12,brass],[1.15,3.7,1.9,1.44,iron],
        [4.85,1.05,1.46,2.56,stone],[5.9,.42,2.67,2.67,brass]])post(0,y,0,h,r,dye,8,end);
      ring(8,t=>{
        radial(t).rod([[0,1.64,1.86],[0,4.53,1.52]],.155,amber,LIGHT);
        gem(sin(t)*1.32,5.82,cos(t)*1.32,.78,2.79+.4*sin(t*3),[1,.32,.065]);
      });
      gem(0,5.74,0,1.36,4.22,amber);
      break;
    case 'crystals':
      post(0,-.82,0,1.3,4,iron,9,3.42);
      ring(7,(t,i)=>{
        const h=3+3*(.5+.5*sin(i*8.7));
        radial(t).rod([[0,.15,1.91,.94],[0,h*.74,2.75,.83],[0,h,3.31,.03]],1,i%2?blue:jade);
        radial(t).rod([[0,.6,2.84],[0,h*.74,3.64]],.058,mint,LIGHT);
      });
      post(0,.21,0,7.46,1.73,jade,6,1.44);
      post(0,7.67,0,3.1,1.44,mint,6,.02,LIGHT);
      break;
    case 'moonarch':
      for(const s of [-1,1]){
        const x=5.6*s;
        post(x,-.86,0,1.63,1.43,ivory,8,1.15);
        post(x,.74,0,6.47,.8,ivory,8,.56);
        for(const y of [.8,6.56])post(x,y,0,.36,1,brass);
        const arc=Array.from({length:13},(_,i)=>[x*cos(i*PI/24),7+6.96*sin(i*PI/24),0,.72-i*.023]);
        rod(arc,.58,ivory);
        rod(arc.map(([x,y])=>[x,y,.62]),.105,brass);
        for(let i=1;i<9;i++) {
          const [a,b]=arc[i];
          rod([[a,b,0,.14],[a+s*.93,b+.86,0,.57],[a+s*1.29,b+2,0,.02]],.4,jade);
        }
      }
      gem(0,11.42,0,1.05,3.83,mint);
      break;
    case 'starlily':
      post(0,-.89,0,1.2,1.33,ivory,8,.88);
      post(0,.3,0,4.16,.38,brass,8,.2);
      ring(7,t=>radial(t).rod([[0,3.95,0,.16],[0,5,1.37,.65],[0,6.65,2,.025]],.4,jade));
      gem(0,4.65,0,1.03,4,mint);
      break;
    case 'spring':
      basin(5.22,ivory);
      ring(12,t=>radial(t).rod([[0,1.8,4.23,.14],[0,2.63,3.45,.43],[0,3.34,3.27,.04]],.2,jade));
      post(0,1.45,0,1.46,.86,brass,8,.5);
      rod(Array.from({length:19},(_,i)=>{
        const a=i*.25-.77;return [2.39*cos(a),5.02-2.38*sin(a),0,.05+.61*sin(PI*i/18)];
      }),.4,cream,GILT);
      gem(0,4.4,0,.72,2.32,mint);
      break;
    default:throw Error('Unknown landscape model '+kind);
  }
}
