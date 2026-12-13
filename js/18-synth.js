(() => {
  const R=window.NebulaRack,root=document.getElementById('synth');
  const $=q=>root.querySelector(q);
  const t=(cn,en)=>isEnglish()?en:convertText(cn,state.lang);
  const key='nebula.synth.v1', copy=structuredClone.bind(window);
  const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  const pitch=n=>names[n%12]+(Math.floor(n/12)-1);
  const waves=['sine','triangle','sawtooth','square'];
  const params={
    oct:[-2,2,1,'oct'],cut:[40,18000,10,'Hz'],res:[.1,18,.1,'Q'],
    a:[.005,2,.005,'s'],d:[.01,2,.01,'s'],s:[0,100,1,'%'],r:[.01,3,.01,'s'],
    vol:[0,100,1,'%'],mix:[0,100,1,'%'],interval:[-24,24,1,'st'],detune:[-50,50,1,'ct'],
    env:[-5,5,.1,'oct'],fa:[.005,2,.005,'s'],fd:[.01,2,.01,'s'],fs:[0,100,1,'%'],fr:[.01,3,.01,'s'],
    glide:[0,.8,.01,'s'],sub:[0,100,1,'%'],noise:[0,100,1,'%'],unison:[0,40,1,'ct'],
    depth:[0,100,1,'%'],rate:[.1,16,.1,'Hz'],drive:[0,100,1,'%'],delay:[0,80,1,'%'],room:[0,100,1,'%'],
    bass:[-12,12,1,'dB'],treble:[-12,12,1,'dB'],bpm:[50,200,1,'BPM'],swing:[0,70,1,'%'],gate:[10,100,1,'%']
  };
  const choices={wave:[...waves,'custom'],waveB:waves,filter:['lowpass','highpass','bandpass','notch'],mode:['poly','mono'],lfo:waves,dest:['filter','pitch'],beats:[3,4,6],type:['Pluck','Bass','Lead','Pad','Keys','Poly','Drum','FX']};
  const base={
    bypass:[],name:'Willow',type:'Pluck',tags:['Soft','Bright'],level:0,
    wave:'sawtooth',oct:0,cut:1750,res:1.2,filter:'lowpass',a:.01,d:.26,s:14,r:.24,vol:56,
    waveB:'triangle',mix:32,interval:12,detune:6,mode:'poly',glide:0,
    env:2,fa:.01,fd:.24,fs:8,fr:.23,unison:7,sub:12,noise:0,
    lfo:'sine',depth:10,rate:3.5,dest:'filter',drive:0,delay:21,room:22,bass:0,treble:0,arp:false,
    points:Array.from({length:32},(_,i)=>Math.sin(i*Math.PI/16)),
    bpm:106,beats:4,swing:10,gate:84,loop:true,click:false,
    notes:[[0,60,2],[2,64,2],[4,67,2],[6,71,1],[7,72,1],[8,69,3],[11,67,1],[12,64,2],[14,62,2]]
  };
  const presets=[
    {},{name:'Rubber',type:'Bass',tags:['Dark','Short'],level:1,wave:'square',oct:-1,cut:420,res:5,env:2.8,mode:'mono',glide:.055,mix:40,interval:-12},
    {name:'Neon',type:'Lead',tags:['Bright','Wide'],level:2,cut:3700,res:2,s:70,mode:'mono',glide:.1,unison:16,dest:'pitch',depth:15},
    {name:'Dusk',type:'Pad',tags:['Soft','Wide'],level:2,wave:'triangle',waveB:'sawtooth',interval:7,cut:900,a:.32,d:.8,s:76,r:1.8,room:65,unison:12},
    {name:'Glass',type:'Keys',tags:['Clean','Soft'],level:1,wave:'sine',mix:50,interval:19,d:.55,r:.54,s:20,env:0},
    {name:'Orbit',type:'Poly',tags:['Moving','Wide'],level:3,wave:'square',mix:28,interval:7,arp:true,delay:45,rate:1,depth:42},
    {name:'Dust',type:'Drum',tags:['Short','Dirty'],level:2,wave:'sine',mix:0,noise:85,a:.005,d:.08,s:0,r:.07,cut:740,env:4,fd:.06,fs:0,room:8,delay:0},
    {name:'Tide',type:'FX',tags:['Moving','Long'],level:3,wave:'custom',noise:35,filter:'bandpass',cut:1400,res:7,rate:1.3,depth:90,delay:40,r:1.1,env:-2}
  ];
  const tags=['Soft','Bright','Dark','Short','Long','Clean','Dirty','Wide','Moving','Warm'];
  const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
  function validate(obj){
    if(!obj || !Array.isArray(obj.notes)||obj.notes.length>864)throw Error();
    const v=copy(base);
    for(const [k,x] of Object.entries(base)){
      const n=obj[k];
      if(params[k] && Number.isFinite(n))v[k]=clamp(params[k][2]===1?Math.round(n):n,params[k][0],params[k][1]);
      if(choices[k]?.includes(n) || (typeof x==='boolean' && typeof n==='boolean'))v[k]=n;
    }
    if(Number.isInteger(obj.level))v.level=clamp(obj.level,0,3);
    if(typeof obj.name==='string')v.name=obj.name.slice(0,36);
    if(Array.isArray(obj.bypass))v.bypass=[...new Set(obj.bypass.filter(k=>['VCF','OSC B','ENV','LFO','FX','EQ'].includes(k)))];
    if(Array.isArray(obj.tags))v.tags=[...new Set(obj.tags.filter(tag=>tags.includes(tag)))].slice(0,3);
    if(Array.isArray(obj.points)&&obj.points.length===32 && obj.points.every(Number.isFinite))v.points=obj.points.map(x=>clamp(x,-1,1));
    const occupied=new Set();
    v.notes=obj.notes.map(note=>{
      if(!Array.isArray(note)||note.length!==3||!note.every(Number.isInteger))throw Error();
      const [i,n,len]=note;
      if(i<0||i+len>R.length(v)||len<1||n<48||n>83)throw Error();
      for(let j=i;j<i+len;j++){
        const k=j*128+n;if(occupied.has(k))throw Error();occupied.add(k);
      }
      return [i,n,len];
    });
    return v;
  }
  let slots=[copy(base),{...copy(base),...presets[1]}],side=0,library=[];
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved){slots=[validate(saved.slots[0]),validate(saved.slots[1])];side=Number(saved.side===1);library=saved.library.slice(0,32).map(validate)}
  }catch{}
  let p=slots[side],past=[],future=[],dirty=false;
  let ctx,rack,timer,anim,epoch,step,index=-1,playing=false,lastVoice=0;
  let oct=4,brush=2,erase=false,scopeMode=0,gesture=null;
  const held=new Map();
  function notice(msg){if($('#syStatus'))$('#syStatus').textContent=msg}
  function save(){
    slots[side]=p;
    try{localStorage.setItem(key,JSON.stringify({slots,side,library}));dirty=false}
    catch{dirty=true;notice(t('无法保存，请导出文件','Storage unavailable. Export your file.'))}
    for(const [k,stack] of [['undo',past],['redo',future]])if($('[data-act='+k+']'))$('[data-act='+k+']').disabled=!stack.length;
  }
  function remember(){past.push(copy({slots,side}));if(past.length>50)past.shift();future=[]}
  function restore(from,to){
    if(!from.length)return;
    stop();to.push(copy({slots,side}));({side,slots}=from.pop());p=slots[side];render();save();
  }
  const escape=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

  const button=(act,title,on=false)=>`<button type="button" data-act="${act}" class="${on?'sy-on':''}">${title}</button>`;
  const textVal=k=>params[k][3]==='s'?Math.round(p[k]*1000)+' ms':p[k]+' '+params[k][3];
  function slider(k,name){
    const [min,max,step]=params[k];
    return `<label class="sy-range"><span>${name}</span><input aria-label="${name}" type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${p[k]}"><output data-out="${k}">${textVal(k)}</output></label>`;
  }
  function select(k,name){
    const captions={sine:t('正弦','Sine'),triangle:t('三角','Triangle'),square:t('方波','Square'),sawtooth:t('锯齿','Saw'),custom:t('手绘','Drawn'),lowpass:t('低通','Low pass'),highpass:t('高通','High pass'),bandpass:t('带通','Band pass'),notch:t('带阻','Notch'),mono:t('单音','Mono'),poly:t('复音','Poly'),filter:t('滤波','Filter'),pitch:t('音高','Pitch')};
    return `<label class="sy-field"><span>${name}</span><select data-k="${k}">${choices[k].map(v=>`<option value="${v}" ${p[k]===v?'selected':''}>${captions[v]||v}${k==='beats'?'/4':''}</option>`).join('')}</select></label>`;
  }
  function panel(name,code,body){
    const switchable=['VCF','OSC B','ENV','LFO','FX','EQ'].includes(code);
    const off=p.bypass.includes(code);
    const control=switchable?`<button data-act="bypass-${code}" aria-pressed="${!off}" aria-label="${name} ${t('开关','toggle')}">${off?'○ OFF':'● '+code}</button>`:code;
    return `<section class="sy-panel"><h3>${name}<small>${control}</small></h3><fieldset ${off?'disabled':''}>${body}</fieldset></section>`;
  }
  const plot=k=>`<canvas width="560" height="136" data-plot="${k}" aria-label="${k}"></canvas>`;
  const adsr=f=>['a','d','s','r'].map((k,i)=>slider(f+k,[t('起音','Attack'),t('衰减','Decay'),t('延音','Sustain'),t('释音','Release')][i])).join('');
  function modules(){
    return panel(t('振荡器','Oscillator'),'OSC A',plot('wave')+select('wave',t('波形','Wave'))+slider('oct',t('八度','Octave'))+(p.wave==='custom'?`<small>${t('在上方拖动画波形','Drag across the display to draw')}</small>`:''))
      +panel(t('滤波器','Filter'),'VCF',plot('filter')+select('filter',t('模式','Type'))+slider('cut',t('截止','Cutoff'))+slider('res',t('共振','Res.')))
      +panel(t('音量包络','Amplitude'),'ADSR',plot('amp')+adsr(''))
      +panel(t('输出','Output'),'<button data-act="scope">'+(scopeMode?t('频谱','Spectrum'):t('波形','Scope'))+' ⇄</button>',plot('scope')+'<div class="sy-meter"><meter min="-60" max="0" value="-60"></meter><output id="syDb">−∞ dB</output></div>'+slider('vol',t('音量','Volume')))
      +(p.level>=1?panel(t('第二振荡器','Oscillator B'),'OSC B',select('waveB',t('波形','Wave'))+slider('mix',t('混合','Mix'))+slider('interval',t('半音','Interval'))+slider('detune',t('微调','Detune')))
      +panel(t('滤波包络','Filter envelope'),'ENV',slider('env',t('幅度','Amount'))+adsr('f'))
      +panel(t('声部','Voices'),'VOICE',select('mode',t('模式','Mode'))+slider('glide',t('单音滑奏','Glide'))+(p.level>=2?slider('unison',t('齐奏','Unison'))+slider('sub',t('低音','Sub'))+slider('noise',t('噪声','Noise')):'')):'')
      +(p.level>=2?panel(t('低频调制','Modulation'),'LFO',select('lfo',t('波形','Wave'))+select('dest',t('目标','Target'))+slider('rate',t('速率','Rate'))+slider('depth',t('深度','Depth')))
      +panel(t('效果','Effects'),'FX',slider('drive',t('失真','Drive'))+slider('delay',t('延迟','Delay'))+slider('room',t('混响','Reverb'))):'')
      +(p.level>=3?panel(t('均衡与琶音','EQ & Arpeggio'),'EQ',slider('bass',t('低频','Bass'))+slider('treble',t('高频','Treble'))+button('arp',t('分解同时起奏的音','Arpeggiate chords'),p.arp)):'');
  }
  function draw(kind,data){
    const c=$('[data-plot='+kind+']');if(!c)return;
    const g=c.getContext('2d'),w=c.width,h=c.height;
    g.clearRect(0,0,w,h);g.lineWidth=1;g.strokeStyle='#ffffff29';g.beginPath();
    for(let i=1;i<10;i++){g.moveTo(i*w/10,0);g.lineTo(i*w/10,h)}
    for(let i=1;i<4;i++){g.moveTo(0,i*h/4);g.lineTo(w,i*h/4)}
    g.stroke();g.strokeStyle=getComputedStyle(root).getPropertyValue('--label').trim();g.lineWidth=3;g.beginPath();
    if(kind==='amp'){
      const unit=w/(p.a+p.d+.42+p.r);
      [[0,0],[p.a,1],[p.a+p.d,p.s/100],[p.a+p.d+.42,p.s/100],[w/unit,0]].forEach(([x,y])=>g.lineTo(x*unit,h-10-y*(h-22)));
    }else for(let i=0;i<w;i++){
      const x=i/w;
      let y=.5;
      if(kind==='wave')y+=.39*R.wave(p.wave,x*(p.wave==='custom'?1:2),p.points);
      if(kind==='filter'){
        const f=Math.log2(30*650**x/p.cut),lo=1/(1+2**(f*3)),band=Math.exp(-f*f*2);
        y=.13+.58*({lowpass:lo,highpass:1-lo,bandpass:band,notch:1-band}[p.filter])+band*p.res/100;
      }
      if(kind==='scope'&&data)y=scopeMode?.06+.88*data[Math.floor(x*data.length)]/255:.5+.46*data[i];
      g.lineTo(i,(1-y)*h);
    }
    g.stroke();
  }
  function instrument(){
    if(!rack){ctx=getAudioContext();rack=R.graph(ctx,p)}
    if(!anim)anim=requestAnimationFrame(frame);
    return rack;
  }
  const samples=new Float32Array(2048),freqs=new Uint8Array(1024);
  let lastFrame=0;
  function frame(now){
    anim=0;if(!rack)return;
    if(now-lastFrame>32){
      lastFrame=now;
      rack.meter.getFloatTimeDomainData(samples);
      let max=0;for(let i=0;i<samples.length;i++)max=Math.max(max,Math.abs(samples[i]));
      if(scopeMode)rack.meter.getByteFrequencyData(freqs);
      draw('scope',scopeMode?freqs:samples);
      $('meter').value=R.db(max);$('#syDb').textContent=max<.001?'−∞ dB':R.db(max).toFixed(1)+' dB';
      if(playing){
        let pos=ctx.currentTime-epoch;
        if(p.loop)pos%=R.when(p,R.length(p));
        let i=-1;while(i+1<R.length(p)&&R.when(p,i+1)<=pos)i++;
        if(i!==index){index=i;root.querySelectorAll('[data-col]').forEach(b=>b.classList.toggle('sy-now',+b.dataset.col===i))}
      }
      if(!held.size&&!playing&&max<.0001&&ctx.currentTime>lastVoice+1){stop();return}
    }
    anim=requestAnimationFrame(frame);
  }
  function stop(){
    clearInterval(timer);cancelAnimationFrame(anim);anim=0;
    rack?.close();rack=null;held.clear();playing=false;index=-1;
    root.querySelectorAll('.sy-playing,.sy-now').forEach(el=>el.classList.remove('sy-playing','sy-now'));
    if($('meter')){$('meter').value=-60;$('#syDb').textContent='−∞ dB';draw('scope');playLabel()}
  }
  window.stopNebulaSynth=stop;
  const quick=document.createElement('div');
  quick.id='syQuick';
  document.querySelector('.topbar-actions').prepend(quick);
  quick.addEventListener('click',e=>{
    if(e.target.closest('[data-audio]'))play();
    if(e.target.closest('[data-jump]')){
      const part=e.target.closest('[data-jump]').dataset.jump;
      $(part).scrollIntoView({block:'start',behavior:prefersReducedMotion()?'instant':'smooth'});
    }
  });
  function playLabel(){
    const btn=$('[data-act=play]');
    if(btn)quick.querySelector('[data-audio]').textContent=btn.textContent=playing?t('■ 停止','■ Stop'):t('▶ 播放','▶ Play');
  }
  function play(){
    if(playing){stop();return}
    if(!p.notes.length&&!p.click){notice(t('先在下方音格加入音符','Add notes in the grid first'));return}
    stop();instrument();playing=true;playLabel();epoch=ctx.currentTime+.045;step=0;

    function schedule(){
      const time=ctx.currentTime;
      while(playing){
        const col=step%R.length(p),cycle=Math.floor(step/R.length(p));
        const at=epoch+cycle*R.when(p,R.length(p))+R.when(p,col);
        if(!p.loop && cycle){
          if(time>=at){
            clearInterval(timer);playing=false;playLabel();lastVoice=time;
            root.querySelectorAll('.sy-now').forEach(el=>el.classList.remove('sy-now'));index=-1;
          }
          break;
        }
        if(at>time+.095)break;
        if(at>=time-.025)rack.step(col,at);
        step++;
      }
    }
    schedule();timer=setInterval(schedule,22);
  }
  function hit(n,id){
    if(held.has(id))return;
    const r=instrument();lastVoice=ctx.currentTime;
    const voice=r.note(n,lastVoice+.005,id==null?.32:0);
    if(id!=null){held.set(id,{voice,n});$('[data-key="'+n+'"]')?.classList.add('sy-playing')}
  }
  function release(id){
    const item=held.get(id);if(!item)return;
    item.voice.release();held.delete(id);lastVoice=ctx.currentTime;
    $('[data-key="'+item.n+'"]')?.classList.remove('sy-playing');
  }
  const patterns=[
    [[0,60,4],[0,64,4],[0,67,4],[4,59,4],[4,62,4],[4,67,4],[8,60,4],[8,64,4],[8,69,4],[12,60,4],[12,65,4],[12,69,4]],
    [[0,48,2],[3,55,1],[4,60,2],[7,55,1],[8,53,2],[11,60,1],[12,55,2],[14,59,2]],
    base.notes
  ];
  const keys='awsedftgyhujk';
  function keyboard(){
    const start=12*(oct+1);
    return '<div class="sy-piano">'+[...keys].map((k,i)=>{
      const black=names[i%12].includes('♯');
      return `<button class="${black?'sy-black':''}" data-key="${start+i}" aria-label="${pitch(start+i)}" style="--left:${[0,1,1,2,2,3,4,4,5,5,6,6,7][i]}"><b>${k.toUpperCase()}</b><small>${pitch(start+i)}</small></button>`;
    }).join('')+'</div>';
  }
  const atCell=(col,n)=>p.notes.find(([i,m,l])=>m===n&&i<=col&&i+l>col);
  function paint(){
    root.querySelectorAll('[data-cell]').forEach(btn=>{
      const i=+btn.dataset.col,n=+btn.dataset.cell,v=atCell(i,n);
      btn.classList.toggle('sy-set',!!v);btn.classList.toggle('sy-tail',!!v&&v[0]!==i);
      btn.setAttribute('aria-pressed',String(!!v));
    });
  }
  function grid(){
    const count=R.length(p);
    let html='<span>♪</span>'+Array.from({length:count},(_,i)=>`<span data-col="${i}">${i%4===0?1+i/4:'·'}</span>`).join('');
    for(let n=83;n>=48;n--){
      html+=`<button data-listen="${n}">${pitch(n)}</button>`;
      for(let i=0;i<count;i++)html+=`<button data-cell="${n}" data-col="${i}" class="${names[n%12].length>1?'sy-sharp ':''}${i%4===0?'sy-down':''}" aria-label="${pitch(n)} · ${i+1}"></button>`;
    }
    return `<div class="sy-scroll"><div class="sy-grid" style="--count:${count}">${html}</div></div>`;
  }
  function render(){
    const scroll=$('.sy-scroll'),x=scroll?.scrollLeft||0,y=scroll?.scrollTop||276;
    const levels=[t('入门','Basic'),t('进阶','Plus'),t('专业','Pro'),t('完整','Full')];
    const tips=[t('降低截止频率，听高音如何变柔和。','Lower the cutoff to soften the highs.'),t('调高第二振荡器的混合量，试试相隔七个半音。','Turn up oscillator B and set its interval to seven semitones.'),t('用低频调制让音色随时间变化。','Use the LFO to make the timbre move.'),t('选择手绘波形，或叠放音符后开启琶音。','Draw a custom wave or stack notes and turn on arpeggiation.')];
    quick.innerHTML=`<button data-audio></button><button data-jump=".sy-rack">${t('模组','Rack')}</button><button data-jump=".sy-dock">${t('乐句','Notes')}</button>`;
    root.innerHTML=`<div class="sy-strip">
      <select data-select="preset" aria-label="${t('音色预设','Presets')}"><option value="">${t('音色预设','Presets')}</option>${presets.map((s,i)=>`<option value="${i}">${s.name||base.name} · ${s.type||base.type}</option>`).join('')}</select>
      <input id="syName" maxlength="36" aria-label="${t('音色名称','Patch name')}" value="${escape(p.name)}">
      ${button('save',t('另存','Save as'))}
      <div class="sy-group">${button('A','A',!side)}${button('B','B',!!side)}${button('clone',side?'B → A':'A → B')}</div>
      ${button('undo',t('↶ 复原','↶ Undo'))}${button('redo',t('↷ 重做','↷ Redo'))}
      ${button('files',t('音色库与文件','Library & files'))}
      ${button('wav','↓ WAV')}
    </div>
    <div class="sy-box" id="syFiles" hidden>
      <div class="sy-row">
        <select data-select="saved" aria-label="${t('已存音色','Saved sounds')}"><option value="">${t('载入我的音色','My patches')} (${library.length}/32)</option>${library.map((s,i)=>`<option value="${i}">${i+1} · ${escape(s.name)} — ${s.type} ${s.tags.join(' / ')}</option>`).join('')}</select>
        ${button('remove',t('删除所选','Delete selected'))}${button('reset',t('初始化','New patch'))}${button('import',t('导入 JSON','Import JSON'))}${button('export',t('导出 JSON','Export JSON'))}
        <input type="file" accept=".json,application/json" hidden id="syFile">
      </div>
      <div class="sy-row">${select('type',t('类型','Type'))}<small>${t('特性 · 最多三项','Character · up to 3')}</small>${tags.map(tag=>button('tag-'+tag,tag,p.tags.includes(tag))).join('')}</div>
    </div>
    <div class="sy-row sy-help"><div class="sy-group">${levels.map((v,i)=>button('level'+i,v,i===p.level)).join('')}</div>
    <span id="syStatus" role="status">${tips[p.level]}</span></div>
    <div class="sy-rack">${modules()}</div>
    <div class="sy-dock"><div class="sy-row">${button('play','',true)}${button('loop',t('↻ 循环','↻ Loop'),p.loop)}${button('click',t('节拍器','Click'),p.click)}
      ${slider('bpm',t('速度','Tempo'))}${select('beats',t('拍号','Meter'))}${slider('swing',t('摇摆','Swing'))}</div>
    <div class="sy-row sy-keys">${keyboard()}<div class="sy-oct">${button('down','− Z')}<b>C${oct}</b>${button('up','+ X')}</div></div></div>
    <div class="sy-box"><div class="sy-row"><h3>${t('乐句编辑','Piano roll')}</h3>
      ${button('draw',t('画笔','Draw'),!erase)}${button('erase',t('擦除','Erase'),erase)}
      <label>${t('音长','Length')} <select data-select="brush">${[1,2,3,4,6,8].map(i=>`<option value="${i}" ${brush===i?'selected':''}>${i}/16</option>`).join('')}</select></label>
      ${slider('gate',t('连奏','Gate'))}
      <select data-select="pattern" aria-label="${t('示范乐句','Demo phrases')}"><option value="">${t('示范乐句','Demo phrases')}</option><option value="0">C · G · Am · F</option><option value="1">${t('切分低音','Syncopated bass')}</option><option value="2">${t('上行旋律','Rising melody')}</option></select>
      ${button('chord',t('插入当前和弦','Insert dictionary chord'))}${button('clear',t('清空','Clear'))}</div>
      <p>${t('点一下添加或删除音符，向右拖动延长。空格播放，Shift + 空格试听另一版本。','Click to add or delete. Drag right to extend. Space plays. Shift + Space auditions the other slot.')}</p>
      ${grid()}</div>`;
    playLabel();paint();
    $('.sy-scroll').scrollTo(x,y);
    ['wave','filter','amp','scope'].forEach(k=>draw(k));
    save();
  }
  function replace(next){stop();remember();slots[side]=p=next;render()}
  function changeSide(n){
    if(side===n)return;
    const resume=playing;stop();side=n;p=slots[n];render();if(resume)play();
  }
  function download(blob,ext,name=p.name){
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download=(name.replace(/[^\p{L}\d _-]/gu,'').trim()||'Nebula')+'.'+ext;
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  function put(i,n,len){
    const end=Math.min(i+len,R.length(p));
    p.notes=p.notes.filter(([start,m,l])=>m!==n||start+l<=i||start>=end);
    p.notes.push([i,n,end-i]);
  }
  function edit(btn,drag){
    const n=+btn.dataset.cell,i=+btn.dataset.col;
    if(drag && gesture.last===btn)return;
    if(!drag){
      remember();const v=atCell(i,n);
      gesture={n,i,del:erase||!!v,original:copy(p.notes)};
      if(!gesture.del && !playing)hit(n);
    }
    if(gesture.del){
      const v=atCell(i,n);if(v)p.notes.splice(p.notes.indexOf(v),1);
    }else if(i>=gesture.i){
      p.notes=copy(gesture.original);
      put(gesture.i,gesture.n,i===gesture.i?brush:i-gesture.i+1);
    }
    gesture.last=btn;paint();save();
  }
  function drawPoint(e,c){
    const b=c.getBoundingClientRect(),i=clamp(Math.floor((e.clientX-b.left)/b.width*32),0,31);
    const y=clamp(1-2*(e.clientY-b.top)/b.height,-1,1);
    if(gesture.prev!=null){
      const start=gesture.prev;
      for(let j=Math.min(i,start)+1;j<Math.max(i,start);j++)p.points[j]=p.points[start]+(y-p.points[start])*(j-start)/(i-start);
    }
    p.points[i]=y;gesture.prev=i;rack?.update('points');draw('wave');save();
  }
  root.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-cell],[data-key],[data-plot=wave]');if(!b||e.button!==0)return;
    if(b.dataset.plot && p.wave!=='custom')return;
    if(b.hasAttribute('data-cell') && e.pointerType==='touch')return;
    b.setPointerCapture(e.pointerId);
    if(b.hasAttribute('data-cell'))edit(b,false);
    else if(b.dataset.key)hit(+b.dataset.key,e.pointerId);
    else {remember();gesture={drawing:true};drawPoint(e,b)}
  });
  root.addEventListener('pointermove',e=>{
    if(!gesture||!e.target.hasPointerCapture(e.pointerId))return;
    if(gesture.drawing)drawPoint(e,e.target);
    else{
      const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');
      if(b)edit(b,true);
    }
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(ev,e=>{release(e.pointerId);gesture=null});
  let changing=null;
  root.addEventListener('input',e=>{
    const el=e.target,k=el.dataset.k;
    if(el.type==='range'||el.id==='syName'){
      if(changing!==el){remember();changing=el}
      if(el.id==='syName')p.name=el.value;
      else{
        if(playing && k==='bpm'){
          const now=ctx.currentTime;
          epoch=now-(now-epoch)*p.bpm/(+el.value);
        }
        p[k]=+el.value;
        $('[data-out='+k+']').textContent=textVal(k);
        rack?.update(k);
        if(['a','d','s','r'].includes(k))draw('amp');
        if(['cut','res'].includes(k))draw('filter');
      }
      save();
    }
  });
  root.addEventListener('change',async e=>{
    const el=e.target,k=el.dataset.k,val=el.value;
    changing=null;
    if(el.id==='syFile'){
      const f=el.files[0];if(!f)return;
      try{
        if(f.size>100000)throw Error();
        const doc=JSON.parse(await f.text());if(doc.format!=='nebula-rack-1')throw Error();
        replace(validate(doc.patch));notice(t('音色已载入','Patch loaded'));
      }catch{el.value='';notice(t('无法读取音色文件，原设置已保留','Invalid patch. Settings preserved.'))}
    }else if(el.dataset.select==='brush')brush=+val;
    else if(el.dataset.select==='pattern'&&val!==''){
      const resume=playing;
      replace({...copy(p),notes:copy(patterns[+val]),beats:4});
      $('.sy-scroll').scrollTop=val==='1'?600:285;
      if(resume)play();
    }
    else if(el.dataset.select==='preset' && val!==''){
      const resume=playing;
      const next={...copy(base),...copy(presets[+val])};
      for(const k of ['notes','bpm','beats','swing','loop','click','gate','vol'])next[k]=copy(p[k]);
      replace(next);if(resume)play();
    }else if(el.dataset.select==='saved'&&val!==''){
      replace(copy(library[+val]));$('#syFiles').hidden=false;$('[data-select=saved]').value=val;
    }else if(el.tagName==='SELECT'&&k){
      const resume=playing;
      remember();p[k]=k==='beats'?+val:val;
      if(k==='beats')p.notes=p.notes.filter(n=>n[0]<R.length(p)).map(([i,n,l])=>[i,n,Math.min(l,R.length(p)-i)]);
      if(k==='beats'||k==='wave'){
        stop();render();if(resume)play();
      }else {rack?.update(k);draw('filter');save()}
    }
  });
  root.addEventListener('click',async e=>{
    const btn=e.target.closest('button');if(!btn)return;
    const act=btn.dataset.act;
    if(btn.dataset.listen)hit(+btn.dataset.listen);
    if(!e.detail && btn.dataset.key)hit(+btn.dataset.key);
    if((!e.detail || e.pointerType==='touch') && btn.dataset.cell){edit(btn,false);gesture=null}
    if(!act)return;
    if(act==='play')return play();
    if(act.startsWith('bypass-')){
      const code=act.slice(7),resume=playing;
      stop();remember();
      p.bypass=p.bypass.includes(code)?p.bypass.filter(v=>v!==code):[...p.bypass,code];
      render();if(resume)play();return;
    }
    if(act==='A'||act==='B')return changeSide(Number(act==='B'));
    if(act==='clone'){remember();slots[1-side]=copy(p);save();return notice(t('已复制到另一版本，可复原','Copied to other slot. Undo available.'))}
    if(act==='undo')return restore(past,future);
    if(act==='redo')return restore(future,past);
    if(act==='files'){$('#syFiles').hidden=!$('#syFiles').hidden;return}
    if(act==='save'){
      if(library.length>=32)return notice(t('音色库已满，请先导出或删除','Library full. Export or remove a patch.'));
      library.push(copy(p));stop();render();$('#syFiles').hidden=false;$('[data-select=saved]').value=library.length-1;
      if(!dirty)notice(t('已存入本机音色库','Saved locally'));return;
    }
    if(act==='remove'){
      const value=$('[data-select=saved]').value;
      if(value!==''&&confirm(t('从本机音色库删除所选版本？','Remove selected patch from library?'))){
        library.splice(+value,1);stop();render();$('#syFiles').hidden=false;
      }
      return;
    }
    if(act==='reset')return replace({...copy(base),name:'Init',notes:[],wave:'sine',tags:[]});
    if(act==='export')return download(new Blob([JSON.stringify({format:'nebula-rack-1',patch:p})],{type:'application/json'}),'json');
    if(act==='import')return $('#syFile').click();
    if(act==='wav'){
      if(!p.notes.length)return notice(t('请先加入音符','Add notes first'));
      const snapshot=copy(p);
      btn.disabled=true;btn.textContent='…';
      try{download(await R.wav(snapshot),'wav',snapshot.name);notice(t('已导出一小节，不含节拍器','One bar exported without click'))}
      catch{notice(t('导出失败，请减少音符再试','Render failed. Try fewer notes.'))}
      finally{btn.disabled=false;btn.textContent='↓ WAV'}
      return;
    }
    if(act==='scope'){scopeMode=1-scopeMode;btn.textContent=(scopeMode?t('频谱','Spectrum'):t('波形','Scope'))+' ⇄';return}
    if(act==='down'||act==='up'){
      oct=clamp(oct+(act==='up'?1:-1),3,5);
      $('.sy-piano').outerHTML=keyboard();$('.sy-oct b').textContent='C'+oct;
      $('.sy-scroll').scrollTop=(83-12*(oct+1)-6)*24;
      return;
    }
    if(act==='draw'||act==='erase'){
      erase=act==='erase';
      for(const a of ['draw','erase'])$('[data-act='+a+']').classList.toggle('sy-on',a===act);
      return;
    }
    if(act.startsWith('tag-')){
      const v=act.slice(4);
      if(!p.tags.includes(v)&&p.tags.length>=3)return notice(t('最多选择三项特性','Select up to three tags'));
      remember();p.tags=p.tags.includes(v)?p.tags.filter(x=>x!==v):[...p.tags,v];
      btn.classList.toggle('sy-on',p.tags.includes(v));save();return;
    }
    if(['loop','click','arp'].includes(act)){
      remember();p[act]=!p[act];btn.classList.toggle('sy-on',p[act]);save();return;
    }
    if(act.startsWith('level')){
      const resume=playing;stop();remember();p.level=+act.slice(-1);render();if(resume)play();return;
    }
    if(act==='clear'){stop();remember();p.notes=[];paint();save()}
    if(act==='chord'){
      remember();
      const chord=getSelectedChord();
      for(const n of getChordMidi(chord,4))put(0,n>83?n-12:n,4);
      paint();save();$('.sy-scroll').scrollTo(0,240);
      notice(t('已把和弦加入第一拍','Inserted chord on beat one')+' · '+getChordDisplayName(chord));
    }
  });
  window.addEventListener('keydown',e=>{
    if(currentViewId!=='synth'||e.altKey||e.ctrlKey||e.metaKey||e.repeat||document.body.classList.contains('nav-open')||
      e.target.closest('select,textarea,[contenteditable],.topbar-settings,.sidebar,[role=dialog],input:not([type=range])'))return;
    const k=e.key.toLowerCase();
    if(e.code==='Space'){
      if(e.target.closest('button')&&e.target.matches(':focus-visible')&&!e.shiftKey&&!e.target.closest('[data-act=play],[data-audio]'))return;
      e.preventDefault();
      if(e.shiftKey){changeSide(1-side);if(!playing)play()}else play();
    }else if(k==='z'||k==='x')$('[data-act='+(k==='z'?'down':'up')+']').click();
    else if(k.length===1&&keys.includes(k)){e.preventDefault();hit(12*(oct+1)+keys.indexOf(k),k)}
    else if(k==='escape')stop();
  });
  window.addEventListener('keyup',e=>release(e.key.toLowerCase()));
  window.addEventListener('blur',()=>{for(const id of held.keys())release(id);gesture=null});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('nebula:themechange',()=>['wave','filter','amp','scope'].forEach(k=>draw(k)));
  let lang=state.lang;
  function localize(){
    document.querySelector('[data-view=synth]').textContent=t('合成器工坊','Synth Workshop');
    render();
  }
  new MutationObserver(()=>{if(lang!==state.lang){lang=state.lang;stop();localize()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  localize();
})();
