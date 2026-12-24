// Moon bridges are normal walkable ground. This module selects destinations,
// the shared walking map still plans every step and handles edited obstacles.
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const roles=['warden','scribe','acolyte','count'];
const role=p=>p.job||roles[p.id%4];
const available=p=>!p.hidden&&!p.flight&&!p.trip&&!p.pair&&!p.aboard&&!p.talking&&!p.controlled&&!p.emberPose?.offering;
const point=([x,z])=>({x,z});
const shore=(end,d)=>({x:end.x+d*end.dx,z:end.z+d*end.dz});

// Let each house have its own supper hour. A new crowd, or a group waking
// up together, shouldn't immediately file back inside to find a chair.
export function mealDelay(p,first){
  return first?9+(p.id*23%77):71+(p.id*17%43);
}

function assignment(site,i,side,mission){
  const start=site.sides[side],other=site.sides[1-side];
  const flank=side===0?-1:1;
  // Pause out of the central aisle by the glass or the shelves.
  return {mission,site:i,side,stage:0,remaining:85,walked:0,stuck:0,
    stops:[shore(start,5),point(site.at(flank*2.4,flank*3.87)),shore(other,-4.1)],
    face:point(site.at(flank*2.4,flank*10.6))};
}

export function nightRounds(terrain,residents){
  let timer=0,retry=0,round=0,open=false;
  const assigned=new Set();
  const release=p=>{p.moonDuty=null;p.lastWatch=round;};
  function dispatch(phase){
    for(let i=0;i<phase.sites.length;i++){
      const site=phase.sites[i];
      for(let side=0;side<2;side++){
        const key=i*2+side;
        if(assigned.has(key))continue;
        const errand=(side+round)%2===0;
        const mission=errand?(i?'scribe':'acolyte'):'warden';
        const gate=site.sides[side];
        let best=null,score=Infinity;
        for(const p of residents){
          if(!available(p)||p.moonDuty||p.lastWatch===round-1||p.flower)continue;
          const d=distance(p,gate);
          if(d>69||d>21&&phase.sites.some(q=>q.occupied(p)))continue;
          const cost=d-(role(p)===mission?18:0);
          if(cost<score){score=cost;best=p;}
        }
        if(best){
          assigned.add(key);
          best.route.length=0;best.goal=null;
          best.moonDuty=assignment(site,i,side,mission);
          best.visitIn=Math.max(best.visitIn||0,14);
        }
      }
    }
  }
  function tick(dt,rest){
    const phase=terrain.highWalk;
    if(rest||!phase?.active||phase.waiting){
      if(open)for(const p of residents)if(p.moonDuty)release(p);
      open=false;timer=0;assigned.clear();return;
    }
    for(const p of residents){
      const duty=p.moonDuty;
      if(!duty)continue;
      duty.remaining-=dt;
      if(!available(p)||duty.remaining<=0)release(p);
    }
    open=true;
    timer-=dt;retry-=dt;
    // Staggered door departures can take longer than the first unfolding.
    // Fill only empty posts and never recruit a new party on top of one
    // that is still on the road.
    if(timer<=0){
      assigned.clear();round++;timer=54;retry=0;
      for(const p of residents)if(p.moonDuty)assigned.add(p.moonDuty.site*2+p.moonDuty.side);
    }
    if(retry<=0&&assigned.size<phase.sites.length*2){dispatch(phase);retry=2.8;}
  }
  function arrive(p,act){
    const d=p.moonDuty;
    const mark=d.stops[d.stage],r=distance(p,mark);
    const allowance=[8,4.2,6.1][d.stage];
    if(r<allowance){
      d.stage++;
      d.stuck=0;d.walked=0;
      if(d.stage===2){
        const action=d.mission==='scribe'?'read':d.mission==='acolyte'?'pray':'vigil';
        act(p,action,action==='vigil'?4.5:7.3,d.face);
        return;
      }
      if(d.stage===3)release(p);
    }else{
      if(d.walked&&d.walked-r<1.45)d.stuck++;
      else d.stuck=0;
      d.walked=r;
      // The player can wall off either approach in the middle of a trip.
      if(d.stuck>=3)release(p);
    }
    act(p,'idle',.07);
  }
  return {tick,arrive};
}
