import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installGraphicsRecovery} from '../firefly/graphics-recovery.js';

function temporaryDriver(){
  const domElement=new EventTarget(),state={last:0},queue=[],timers=new Map();
  const game={state,renderer:{domElement,getContext:()=>({isContextLost:()=>state.graphicsLost})},pipeline:{resetView(){state.resets=(state.resets||0)+1;}}};
  const save={dirty:true,issue:'',flush(){if(!this.issue)this.dirty=false;}};
  const host={
    document:{createElement:()=>({setAttribute(){},append(...nodes){this.nodes=nodes;},remove(){host.visible=null;}}),
      body:{append(el){host.visible=el;}}},
    setTimeout:fn=>(timers.set(fn,fn),fn),clearTimeout:id=>timers.delete(id),
    location:{reload:()=>host.reloads++},requestAnimationFrame:fn=>queue.push(fn),reloads:0
  };
  installGraphicsRecovery(game,host,()=>save);
  return {host,state,save,timers,
    lost(){assert.equal(domElement.dispatchEvent(new Event('webglcontextlost',{cancelable:true})),false);},
    restore(){domElement.dispatchEvent(new Event('webglcontextrestored'));},
    frame(){for(const callback of queue.splice(0))callback();}
  };
}

test('driver interruptions flush the current revision and wait for a new frame, including a second interruption',()=>{
  const d=temporaryDriver();
  d.lost();assert(d.state.graphicsLost);assert(!d.save.dirty);
  const first=d.host.visible;
  d.restore();d.frame();
  assert.equal(d.host.visible,first);
  d.lost();d.state.last++;d.frame();
  assert.equal(d.host.visible,first);assert.equal(d.timers.size,1);
  d.restore();d.state.last++;d.frame();
  assert.equal(d.state.resets,2);assert(!d.state.graphicsLost);
  assert.equal(d.host.visible,null);assert.equal(d.timers.size,0);assert.equal(d.host.reloads,0);
});

test('a prolonged interruption cannot silently discard a pending edit or another tab’s save',()=>{
  const d=temporaryDriver();
  d.save.issue='conflict';d.lost();
  const [message,button]=d.host.visible.nodes;
  assert(button.hidden);
  for(const timer of d.timers.values())timer();
  assert(!button.hidden);button.onclick();
  assert.equal(d.host.reloads,0);assert.match(message.textContent,/备份/);
  d.save.dirty=false;button.onclick();assert.equal(d.host.reloads,0);
  d.save.issue='';d.save.switching=true;button.onclick();assert.equal(d.host.reloads,0);
  d.save.switching=false;button.onclick();assert.equal(d.host.reloads,1);
});
