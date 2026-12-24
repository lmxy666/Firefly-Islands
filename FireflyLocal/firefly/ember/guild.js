import * as T from './three.js';
import {floor,hypot,abs,random,PI,sin} from './land.js';
import {blocked,route} from './city.js';
// Quarter-unit sampling along streets. Split a patrol whenever construction
// obstructs it, so a new wall can't leave residents walking through masonry.
const journeys=[
  [[-1.1,-11],[-1.1,5.62],[-5.97,5.62]],
  [[.94,-10.68],[.94,5.7],[2.72,8.86],[7.5,8.86],[18.71,8.86]],
  route,
  [[-20.42,6.36],[-16.63,8.65],[-13.7,8.2],[-11.4,4.68],[-6.18,4.68]],
  [[-11.48,5.74],[-14,8.38],[-9.64,13.65],[-4.06,14.55],[-.15,17.67]],
  [[-4.6,14.01],[1.25,11.63],[2.39,9.67],[17.89,9.67]],
  [[-5.4,6.05],[-1,6.05],[2,9.38],[2,11.31],[6,10.66]],
  [[10.88,-2.6],[10.88,5.78],[9.33,6.7],[6.8,6.9]]
];
export function guild(scene,models,land){
 const r=random(2873),people=[];
 for(let i=0;i<journeys.length;i++){
   let p=new T.Group(),body=models[['Miner','Mason','Smith'][i%3]].clone();
   const boots=[models.Boot.clone(),models.Boot.clone()];
   boots[0].position.x=-.142;boots[1].position.x=.142;
   p.add(body,...boots);scene.add(p);people.push(p);
   p.userData={body,boots,offset:r(),pace:1.14+.55*r(),phase:r()*6,rest:i*.34,dir:i%2?1:-1};
   p.scale.setScalar(.9+r()*.17);
 }
 function routes(sites){
   people.forEach((p,i)=>{
     const trails=[[]],way=journeys[i],state=p.userData;
     for(let j=1;j<way.length;j++){
       const [x,z]=way[j-1],[u,v]=way[j],n=Math.ceil(hypot(u-x,v-z)*5);
       for(let k=0;k<n;k++){
         let a=x+(u-x)*k/n,b=z+(v-z)*k/n;
         if(blocked(land,sites,a,b)){
            if(trails.at(-1).length)trails.push([]);
         }else trails.at(-1).push(new T.Vector3(a,floor(a,b)+.07,b));
       }
     }
     let trail=trails.sort((a,b)=>b.length-a.length)[0];
     if(trail.length<4){p.visible=false;return}
     let start=Math.floor(state.offset*(trail.length-1));
     if(state.trail){
       let best=Infinity;
       trail.forEach((v,n)=>{let d=v.distanceToSquared(p.position);if(d<best){best=d;start=n}});
     }
     p.visible=true;p.position.copy(trail[start]);state.trail=trail;state.at=start;
   });
 }
 function update(dt){
   for(let p of people){
     if(!p.visible)continue;
     const o=p.userData,{trail,boots,body}=o;
     if(o.rest>0){o.rest-=dt;body.rotation.y=.22*sin(o.rest*3);continue}
     body.rotation.y=0;o.at+=o.dir*dt*o.pace*5;
     if(o.at<=0||o.at>=trail.length-1){o.dir*=-1;o.rest=1.1+2.5*r();o.at=T.MathUtils.clamp(o.at,0,trail.length-1)}
     const k=Math.min(trail.length-2,Math.floor(o.at)),u=trail[k],v=trail[k+1];
     p.position.lerpVectors(u,v,o.at-k);
     const angle=Math.atan2(v.x-u.x,v.z-u.z)+(o.dir<0?PI:0);
     p.rotation.y+=Math.atan2(sin(angle-p.rotation.y),Math.cos(angle-p.rotation.y))*Math.min(1,dt*12);
     o.phase+=dt*o.pace*7.46;
     body.position.y=.045*abs(sin(o.phase));body.rotation.z=.056*sin(o.phase);
     for(let i=0;i<2;i++){
       let t=o.phase+i*PI;
       boots[i].position.set(i?.142:-.142,.102*Math.max(0,sin(t)),.144*Math.cos(t));
     }
   }
 }
 return {routes,people,update};
}
