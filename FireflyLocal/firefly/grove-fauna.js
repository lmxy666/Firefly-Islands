// The two spirits are part of the same draw as the plaza. Attribute aHome
// carries the neck joint and aUv carries the forward vector, so the animated
// head, ears and antlers share a pivot without a separate set of bones.
import {tools} from './grove-arbor.js';

export function hart(batch,x,y,z,yaw,fawn=false){
  const {tube,curl,gem,quads}=tools();
  const coat=[.99,.95,.87],shadow=[.81,.78,.75],snow=[1,1,.99],velvet=[.95,.59,.51],
    gilt=[1,.72,.27],eye=[.13,.09,.16],hoof=[.29,.24,.24],light=[.29,.88,.85];
  const body=18,head=18.1;
  const s=Math.sin(yaw),c=Math.cos(yaw),scale=fawn?.61:1;
  const forward=[[s,c],[s,c],[s,c],[s,c]];
  const joint=[x+s*1.51*scale,y+4.06*scale,0,z+c*1.51*scale];
  tube([[0,4.06,-2.77,.02],[0,4.1,-2.43,.84],[0,4.03,-1.7,1.11],[0,3.88,-.51,1.19],
    [0,3.83,.65,1.24],[0,4,1.49,1.05],[0,4.09,1.98,.84],[0,4.1,2.35,.06]],coat,body,12);
  tube([[0,4.47,-2.41,.39],[0,4.73,-2.89,.28],[0,5.15,-3.25,.01]],snow,body);
  tube([[0,3.79,1.4,.96],[0,4.7,1.66,.87],[0,5.71,1.99,.61],[0,6.42,2.17,.45],[0,6.86,2.32,.42]],coat,head,10);
  tube([[0,6.6,1.93,.08],[0,6.71,2.36,.67],[0,6.63,2.87,.7],[0,6.33,3.33,.49],
    [0,6.14,3.85,.36],[0,6.15,4.18,.29],[0,6.14,4.37,.08]],coat,head,10);
  gem(0,6.22,4.31,.21,.35,hoof,head);
  gem(0,6.96,3.32,.146,.42,light,head);
  for(const side of [-1,1]){
    // Distinguish the hocks of the hind legs from the front knees.
    const a=side*.66,b=side*.57,k=side*.35;
    tube([[a,4.37,-1.67,.48],[a,3.83,-1.6,.61],[a,2.71,-1.36+k,.33],[b,1.93,-2.22+k,.2],
      [b,1.69,-2.21+k,.16],[b,.43,-1.98+k,.105],[b,.17,-1.9+k,.14]],shadow,body);
    tube([[a,4.36,1.28,.37],[a,3.59,1.34,.43],[b,2.77,1.33,.25],[b,1.86,1.41-k,.19],
      [b,1.56,1.37-k,.125],[b,.39,1.33-k,.115],[b,.16,1.42-k,.15]],coat,body);
    for(const w of [1.49-k,-1.83+k])
      tube([[b,-.14,w,.12],[b,.04,w,.225],[b,.29,w-.07,.142]],hoof,body);
    for(let j=0;j<4;j++)gem(side*(1.08-j*.038),4.26+(j%2)*.29,.26-j*.58,.092,.19,gilt,body);
    gem(side*.603,6.7,3.015,.145,.33,eye,head);
    gem(side*.706,6.74,3.098,.044,.088,snow,head);
    tube([[side*.38,6.94,2.29,.18],[side*1.12,7.38,2.13,.33],[side*1.64,7.88,1.89,.02]],snow,head);
    tube([[side*.65,7.08,2.49,.08],[side*1.09,7.36,2.37,.148],[side*1.49,7.73,2.1,.013]],velvet,head);
    if(fawn)continue;
    const p=(u,v,w,r)=>[u*side,v,w,r];
    curl(p(.34,7,2.34,.19),p(.8,8.46,2.56,.16),p(3.65,8.6,1.08,.11),p(2.45,10.26,.008,.01),gilt,head);
    curl(p(1.16,8.02,2.17,.109),p(.9,8.74,2.32,.104),p(.72,8.99,2.06,.06),p(.35,9.75,2.11,.01),gilt,head,5,6);
    curl(p(2.27,8.87,1.36,.102),p(1.64,9.34,1.26,.094),p(2.09,9.87,.4,.062),p(1.36,10.57,.33,.01),gilt,head,5,6);
    curl(p(2.42,8.95,1.11,.11),p(2.77,9.33,1.05,.106),p(3.56,9.04,.66,.073),p(3.41,9.87,.37,.01),gilt,head,5,6);
    gem(side*2.5,10.26,.008,.097,.44,light,head);
  }
  const orient=([u,v,w])=>[u*c+w*s,v,w*c-u*s];
  for(const q of quads){
    q.points=q.points.map(p=>{const [a,b,d]=orient(p);return [x+a*scale,y+b*scale,z+d*scale]});
    q.normal=orient(q.normal);q.normals=q.normals?.map(orient);
    q.uv=forward;q.pivot=joint;
    batch.push(q);
  }
}
