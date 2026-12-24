// The clip is the AAC track of the supplied recording. Keep the island's
// harp running behind a separate gain so its volume setting stays intact.
export function emberAudio(sound){
  let ctx,normal,score,source,clip,loading=false,wanted=false,gate=false;
  function connect(){
    if(ctx)return true;
    if(!sound?.ctx||!sound.buses)return false;
    ctx=sound.ctx;
    const {master,music}=sound.buses;
    normal=ctx.createGain();score=ctx.createGain();
    music.disconnect(master);music.connect(normal).connect(master);
    score.connect(master);
    return true;
  }
  async function prepare(){
    if(!connect()||clip||loading)return;
    loading=true;
    try{
      const response=await fetch(new URL('./sounds/ember.m4a',import.meta.url));
      if(!response.ok)throw Error(response.status);
      clip=await ctx.decodeAudioData(await response.arrayBuffer());
      let first=0;
      const samples=clip.getChannelData(0);
      while(first<samples.length&&Math.abs(samples[first])<.016)first++;
      clipStart=Math.max(0,first/clip.sampleRate-.04);
      // Taper the cut in the recording to avoid a click on each repeat.
      const end=Math.floor((clip.duration-.035)*clip.sampleRate);
      const edge=Math.round(.022*clip.sampleRate);
      for(let i=0;i<clip.numberOfChannels;i++){
        const channel=clip.getChannelData(i);
        for(let j=0;j<edge;j++)channel[end-1-j]*=j/edge;
      }
      update();
    }catch(err){console.warn('点烟配乐加载失败',err);}
    finally{loading=false;}
  }
  let clipStart=0;
  function fade(node,value,time){
    const param=node.gain;
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(value,ctx.currentTime,time);
  }
  function update(){
    if(!ctx)return;
    const on=wanted&&!!clip;
    if(on)score.gain.value=sound.buses.music.gain.value*.39;
    if(gate===on)return;
    gate=on;fade(normal,on?0:1,.15);
    if(on){
      source=ctx.createBufferSource();source.buffer=clip;
      source.loop=true;source.loopStart=clipStart;source.loopEnd=clip.duration-.035;
      const gain=ctx.createGain();gain.gain.value=0;
      source.connect(gain).connect(score);
      source.level=gain;fade(gain,1,.075);source.start(0,clipStart);
    }else{
      fade(source.level,0,.075);source.stop(ctx.currentTime+.45);source=null;
    }
  }
  function click(){
    if(!connect())return;
    for(const [delay,hz] of [[0,1250],[.042,2380]]){
      const a=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type='triangle';osc.frequency.setValueAtTime(hz,a);
      osc.frequency.exponentialRampToValueAtTime(255,a+.044);
      gain.gain.setValueAtTime(.11,a);gain.gain.exponentialRampToValueAtTime(.0001,a+.066);
      osc.connect(gain).connect(sound.buses.nature);osc.start(a);osc.stop(a+.07);
    }
  }
  return {click,prepare,set(on){
    wanted=on;
    if(on&&!ctx)prepare();
    update();
  },get playing(){return gate;}};
}
