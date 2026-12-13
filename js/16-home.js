(() => {
  const home = document.querySelector('#home');
  const key = 'nebula.practice.day';
  const today = () => new Date().toDateString();
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.date === today()) return saved;
    } catch {}
    return {date:today(),ear:0,right:0,rhythm:0,best:0};
  }
  let record = read();
  window.recordPractice = (type,score) => {
    if (record.date !== today()) record = read();
    record[type]++;
    if(type==='ear') record.right+=score;
    else record.best=Math.max(record.best,score);
    try { localStorage.setItem(key,JSON.stringify(record)); } catch {}
    updateGuide();
  };
  const chords = [
    ['C','I',[60,64,67]],['G','V',[59,62,67]],['Am','vi',[60,64,69]],['F','IV',[60,65,69]],
    ['Dm','ii',[62,65,69]],['Em','iii',[59,64,67]]
  ];
  const songs = [[0,1,2,3],[4,1,0,0],[0,5,3,1]];
  let song=0, timers=[];
  const t=(zh,en)=>isEnglish()?en:convertText(zh,state.lang);
  function mark(i) {
    home.querySelectorAll('[data-note]').forEach((btn,j)=>btn.classList.toggle('sounding',i===j));
  }
  window.cancelPractice=()=>{
    timers.forEach(clearTimeout);
    timers=[];
    home.classList.remove('playing');
    mark(-1);
    const play=home.querySelector('[data-play]');
    if(play) play.textContent=t('▶　播放进行','▶　Play all');
  };
  function play(index) {
    const running=timers.length;
    stopAllAudio();
    if(running && index===undefined) return;
    const ctx=getAudioContext();
    const all=index===undefined;
    const ids=all?songs[song]:[songs[song][index]];
    const start=ctx.currentTime+.03;
    home.classList.add('playing');
    home.querySelector('[data-play]').textContent=t('■　停止','■　Stop');
    ids.forEach((id,i)=>{
      chords[id][2].forEach(m=>triggerMidi(m,start+i*1.5,1.25,.7));
      timers.push(setTimeout(()=>mark(all?i:index),i*1500+30));
    });
    timers.push(setTimeout(window.cancelPractice,ids.length*1500+30));
  }
  function render() {
    if(record.date!==today()) record=read();
    const titles=[t('听见和弦的起伏','Hear the rise and fall'),t('听见回家的感觉','Listen for home'),t('听见悬念','Hear the tension')];
    const tips=[t('留意从 G 到 Am 的变化。最高音从 G 走到 A，和弦也从大三和弦转为小三和弦。','Follow the top note from G to A as the chord changes from major to minor.'),
    t('听 G 如何落到 C。试着跟唱最低音 B 到 C，感受半音带来的解决感。','Sing the bass from B to C. Notice how the half step resolves.'),
    t('停在 G 时，试着哼出你想听的下一个音。再点第一个 C，听听是否吻合。','Hum the note you expect after G. Then tap the first C to compare.')];
    const done=Number(record.ear>=5)+Number(record.rhythm>=1);
    const row=(id,num,title,desc,stat,ok)=>`<button data-go="${id}"><b>${ok?'✓':num}</b><span>${title}<small>${desc}</small></span><em>${stat}</em><strong>→</strong></button>`;
    home.innerHTML=`<article class="album">
      <div class="sleeve"><div class="disc"><div><b>NEBULA</b><i></i>STEREO　·　0${song+1}</div></div></div>
      <div class="liner"><div class="edition">SIDE A　 /　 0${song+1}　 ───　 C ${t('大调','MAJOR')}</div>
      <h2>${titles[song]}</h2><p>${tips[song]}</p>
      <div class="actions"><button data-play>${t('▶　播放进行','▶　Play all')}</button><button data-next>${t('换一组','Next set')}　↻</button></div></div>
      <div class="bars">${songs[song].map((id,i)=>{
        const [name,degree,notes]=chords[id];
        return `<button data-note="${i}"><span>${degree}</span><b>${name}</b><small>${notes.map(n=>'C D EF G A B'[n%12]).join(' · ')}</small></button>`;
      }).join('')}</div></article>
      <div class="daily"><h3>${t('练习清单','Practice list')}</h3><span>${done} / 2　${t('已完成','complete')}</span></div>
      <div class="tasks">${row('ear','01',t('听力训练','Ear training'),t('完成 5 题，答错后对照试听','Answer 5 questions and compare missed sounds'),record.ear?t(`答对 ${record.right} / ${record.ear}`,`${record.right} / ${record.ear} correct`):'0 / 5',record.ear>=5)}
      ${row('rhythm','02',t('节奏训练','Rhythm training'),t('跟着预备拍，练 1 小节，至少敲中 1 个音','Count in and hit at least one note in a bar'),record.rhythm?t(`最高 ${record.best} 分`,`Best ${record.best}`):'0 / 1',record.rhythm>0)}</div>`;
  }
  home.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const d=btn.dataset;
    if(d.go)setView(d.go);
    if('play' in d)play();
    if('note' in d)play(Number(d.note));
    if('next' in d){
      stopAllAudio(); song=(song+1)%songs.length; render();
      home.querySelector('[data-next]').focus({preventScroll:true});
    }
  });
  window.refreshPractice=render;
  const guide=document.createElement('button');
  guide.type='button';
  guide.id='practiceGuide';
  document.querySelector('#viewLead').after(guide);
  guide.addEventListener('click',()=>setView(guide.dataset.target));
  function updateGuide(){
    if(record.date!==today()) record=read();
    const ear=currentViewId==='ear';
    const next=ear && record.ear>=5 && !record.rhythm?'rhythm':!ear && record.rhythm && record.ear<5?'ear':'home';
    guide.dataset.target=next;
    const progress=ear?t(`今日听力 ${Math.min(record.ear,5)} / 5`,`Ear training ${Math.min(record.ear,5)} / 5`):t(`今日节奏 ${Math.min(record.rhythm,1)} / 1`,`Rhythm ${Math.min(record.rhythm,1)} / 1`);
    const action=next==='home'?t('返回清单','Practice list'):next==='ear'?t('去练听力','Ear training'):t('去练节奏','Rhythm');
    guide.textContent=progress+'　·　'+action+' →';
  }
  window.updatePracticeGuide=updateGuide;
  function language(){
    updateGuide();
    document.querySelector('[data-view="home"]').textContent=t('今日练习','Daily practice');
    document.querySelectorAll('[data-theme-choice]').forEach((b,i)=>b.lastChild.textContent=t(['松林','陶土','墨海','琥珀','梅酒'][i],['Pine','Clay','Ink','Amber','Plum'][i]));
    render();
  }
  let lang=state.lang;
  new MutationObserver(()=>{if(lang!==state.lang){lang=state.lang;window.cancelPractice();language()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && currentViewId==='home' && record.date!==today())render()});
  language();
})();
