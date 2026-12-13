// Shared synthesis graph for live notes and OfflineAudioContext renders.
window.NebulaRack = (() => {
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const db = x => 20 * Math.log10(Math.max(1e-5,x));
  const stepTime = p => 15 / p.bpm;
  const length = p => p.beats * 4;
  const when = (p,i) => (i + (i % 2) * p.swing / 100) * stepTime(p);
  const wave = (type,x,points) => {
    const phase=x-Math.floor(x);
    if(type==='custom')return points[Math.floor(phase*points.length)];
    return type==='sine'?Math.sin(2*Math.PI*phase):type==='triangle'?1-4*Math.abs(phase-.5):type==='square'?(phase<.5?1:-1):phase*2-1;
  };
  function periodic(ctx,values){
    const real=new Float32Array(17),imag=new Float32Array(17);
    values.forEach((x,i)=>{
      for(let k=1;k<real.length;k++){
        real[k]+=x*Math.cos(2*Math.PI*k*i/values.length);
        imag[k]+=x*Math.sin(2*Math.PI*k*i/values.length);
      }
    });
    if(!values.some(x=>x!==values[0]))imag[1]=1;
    return ctx.createPeriodicWave(real,imag);
  }
  function graph(ctx,p){
    const input=ctx.createGain(),master=ctx.createGain(),meter=ctx.createAnalyser();
    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-9;compressor.ratio.value=12;compressor.attack.value=.002;
    const gain=(v)=>{const g=ctx.createGain();g.gain.value=v;return g};
    const low=ctx.createBiquadFilter(),high=ctx.createBiquadFilter();
    low.type='lowshelf';low.frequency.value=220;
    high.type='highshelf';high.frequency.value=3500;
    const shape=ctx.createWaveShaper(),dry=gain(1),wet=gain(0);
    shape.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*5));
    input.connect(dry).connect(low);input.connect(shape).connect(wet).connect(low);
    low.connect(high).connect(master);
    const echo=ctx.createDelay(2),feedback=gain(.32),send=gain(0);
    high.connect(echo).connect(feedback).connect(echo);echo.connect(send).connect(master);
    const room=ctx.createConvolver(),space=gain(0);
    const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.65),ctx.sampleRate);
    for(let i=0;i<2;i++){
      const data=ir.getChannelData(i);
      for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*(1-j/data.length)**3;
    }
    room.buffer=ir;
    high.connect(room).connect(space).connect(master);
    meter.fftSize=2048;master.connect(compressor).connect(meter).connect(ctx.destination);
    const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const buf=noise.getChannelData(0);
    for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
    const active=new Set();
    let previous=null,custom=periodic(ctx,p.points);
    const target=(param,v)=>param.setTargetAtTime(v,ctx.currentTime,.012);
    function update(key){
      if(key==='points')custom=periodic(ctx,p.points);
      const level=p.level;
      const fx=level>=2&&!p.bypass.includes('FX'),eq=level>=3&&!p.bypass.includes('EQ');
      const amount=fx?p.drive/100:0;
      target(dry.gain,1-amount);target(wet.gain,amount*.55);
      target(low.gain,eq?p.bass:0);target(high.gain,eq?p.treble:0);
      target(send.gain,fx?p.delay/100:0);
      target(space.gain,fx?p.room/100:0);
      echo.delayTime.value=stepTime(p)*3;
      target(master.gain,p.vol*.0032);
      for(const v of active)v.adjust(key);
    }
    master.gain.value=p.vol*.0032;update();
    function note(midi,t,duration){
      const nodes=[],oscillators=[],level=p.level;
      const amp=gain(0),filter=ctx.createBiquadFilter();
      const freq=hz(midi+12*p.oct);
      const cutoff=()=>Math.min(19500,p.cut);
      filter.type=p.filter;filter.frequency.value=cutoff();filter.Q.value=p.res;
      if(level>=1 && !p.bypass.includes('ENV') && p.env){
        filter.frequency.setValueAtTime(cutoff(),t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(25,Math.min(19500,p.cut*2**p.env)),t+p.fa);
        filter.frequency.exponentialRampToValueAtTime(Math.max(25,Math.min(19500,p.cut*2**(p.env*p.fs/100))),t+p.fa+p.fd);
      }
      const source=p.bypass.includes('VCF')?amp:filter;
      if(source===filter)filter.connect(amp);
      amp.connect(input);
      function oscillator(type,ratio,volume,cents,primary){
        const osc=ctx.createOscillator();
        if(type==='custom')osc.setPeriodicWave(custom);else osc.type=type;
        osc.detune.value=cents;
        if(previous && level>=1 && p.mode==='mono' && p.glide){
          osc.frequency.setValueAtTime(previous*ratio,t);
          osc.frequency.exponentialRampToValueAtTime(freq*ratio,t+p.glide);
        }else osc.frequency.value=freq*ratio;
        osc.connect(gain(volume)).connect(source);
        nodes.push(osc);oscillators.push({osc,primary});
      }
      const spread=level>=2?p.unison:0;
      oscillator(p.wave,1,spread?.52:.85,0,true);
      if(spread){
        oscillator(p.wave,1,.24,-spread,true);
        oscillator(p.wave,1,.24,spread,true);
      }
      if(level>=1 && !p.bypass.includes('OSC B') && p.mix)oscillator(p.waveB,2**(p.interval/12),p.mix/125,p.detune,false);
      if(level>=2 && p.sub)oscillator('sine',.5,p.sub/100,0,false);
      if(level>=2 && p.noise){
        const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;src.connect(gain(p.noise/200)).connect(source);nodes.push(src);
      }
      if(level>=2 && !p.bypass.includes('LFO') && p.depth){
        const lfo=ctx.createOscillator();lfo.type=p.lfo;lfo.frequency.value=p.rate;
        const mod=gain(p.depth*(p.dest==='filter'?15:1));lfo.connect(mod);
        if(p.dest==='filter')mod.connect(filter.detune);else oscillators.forEach(o=>mod.connect(o.osc.detune));
        nodes.push(lfo);
      }
      const a=p.a,d=p.d,s=p.s/100;
      amp.gain.setValueAtTime(0,t);
      amp.gain.linearRampToValueAtTime(1,t+a);
      amp.gain.linearRampToValueAtTime(s,t+a+d);
      let end=Infinity;
      function release(off=ctx.currentTime,tail=p.r){
        if(off>=end)return;
        end=off;
        const dt=Math.max(0,off-t);
        const val=dt<a?dt/a:dt<a+d?1-(1-s)*(dt-a)/d:s;
        amp.gain.cancelScheduledValues(off);
        amp.gain.linearRampToValueAtTime(val,off);
        amp.gain.linearRampToValueAtTime(0,off+tail);
        if(level>=1 && !p.bypass.includes('ENV') && p.env && off>t){
          if(filter.frequency.cancelAndHoldAtTime)filter.frequency.cancelAndHoldAtTime(off);
          else filter.frequency.cancelScheduledValues(off);
          filter.frequency.exponentialRampToValueAtTime(cutoff(),off+p.fr);
        }
        nodes.forEach(n=>n.stop(off+tail+.015));
      }
      function adjust(k){
        if(k==='cut'){filter.frequency.cancelScheduledValues(ctx.currentTime);target(filter.frequency,cutoff())}
        if(k==='res')target(filter.Q,p.res);
        if(k==='filter')filter.type=p.filter;
        if(k==='wave'||k==='points')for(const {osc,primary} of oscillators)if(primary){
          if(p.wave==='custom')osc.setPeriodicWave(custom);else osc.type=p.wave;
        }
      }
      const voice={release,adjust,t};
      if(level>=1 && p.mode==='mono')for(const old of active)old.release(t,.014);
      previous=freq;
      nodes[0].onended=()=>{active.delete(voice);amp.disconnect()};
      active.add(voice);
      nodes.forEach(n=>n.start(t));
      if(duration)release(t+duration);
      return voice;
    }
    function step(i,t){
      const pitches=p.notes.filter(n=>n[0]===i).sort((a,b)=>a[1]-b[1]);
      const dt=stepTime(p);
      pitches.forEach(([start,n,len],j)=>{
        const shift=p.level>=3 && !p.bypass.includes('EQ') && p.arp?j*dt/Math.max(1,pitches.length):0;
        note(n,t+shift,Math.max(.025,(when(p,start+len)-when(p,start)-shift)*p.gate/100));
      });
      if(p.click && i%4===0){
        const tick=ctx.createOscillator(),g=gain(.22);
        tick.frequency.value=i===0?1400:880;
        g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.0001,t+.055);
        tick.connect(g).connect(master);tick.start(t);tick.stop(t+.06);
      }
    }
    function close(){
      const now=ctx.currentTime;
      master.gain.cancelScheduledValues(now);target(master.gain,0);
      for(const voice of active)voice.release(now,.02);
      setTimeout(()=>{meter.disconnect();feedback.disconnect();input.disconnect();room.disconnect()},90);
    }
    return {note,step,update,meter,close};
  }
  async function wav(p){
    const rate=44100,duration=when(p,length(p))+p.r+(p.level>=2 && (p.delay||p.room)?3:.1);
    const ctx=new OfflineAudioContext(2,Math.ceil(duration*rate),rate);
    p.click=false;
    const rack=graph(ctx,p);
    for(let i=0;i<length(p);i++)rack.step(i,when(p,i));
    const result=await ctx.startRendering();
    const size=result.length*4,buffer=new ArrayBuffer(size+44),v=new DataView(buffer);
    function ascii(offset,str){[...str].forEach((c,i)=>v.setUint8(offset+i,c.charCodeAt(0)))}
    ascii(0,'RIFF');ascii(8,'WAVEfmt ');ascii(36,'data');
    for(const [k,n] of [[4,size+36],[16,16],[24,rate],[28,rate*4],[40,size]])v.setUint32(k,n,true);
    for(const [k,n] of [[20,1],[22,2],[32,4],[34,16]])v.setUint16(k,n,true);
    for(let ch=0;ch<2;ch++){
      const data=result.getChannelData(ch);
      data.forEach((n,i)=>v.setInt16(44+i*4+ch*2,Math.max(-1,Math.min(1,n))*32767,true));
    }
    return new Blob([buffer],{type:'audio/wav'});
  }
  return {graph,wav,db,stepTime,length,when,wave};
})();
