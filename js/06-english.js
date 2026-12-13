/* ── English interface layer ─────────────────────────────────────────── */
const EN_UI = new Map(Object.entries({
  "乐理与创作的星际地图": "Music theory & creative star map",
  "和弦词典": "Chord Dictionary",
  "乐理解析": "Theory Guide",
  "音程词典": "Interval Dictionary",
  "五度圈": "Circle of Fifths",
  "功能和声": "Functional Harmony",
  "调式大全": "Mode Library",
  "声谱分析": "Spectral Analysis",
  "声部进行": "Voice Leading",
  "乐理图书馆": "Theory Library",
  "乐句工坊": "Phrase Workshop",
  "测验闯关": "Quiz Arena",
  "谱例编辑": "Score Editor",
  "当前主音": "Current root",
  "自然音阶 · 可切换升降号记谱": "Natural scale · switch flat/sharp spelling",
  "探索和声与旋律的无限可能": "Explore harmony and melody without limits",
  "设置": "Settings",
  "界面主题": "Theme",
  "星云": "Nebula",
  "工业": "Industrial",
  "录音室": "Studio",
  "解说层级": "Explanation level",
  "✧ 初学者": "✧ Beginner",
  "✦ 学过乐理": "✦ Learner",
  "✵ 音乐人": "✵ Musician",
  "界面语言": "Language",
  "English：全站英文内容（含课程与回馈）。": "English: full English interface and lesson content.",
  "显示与风格": "Display & style",
  "简体": "简体",
  "繁體": "繁體",
  "降号记谱 (♭)": "Flat notation (♭)",
  "爵士": "Jazz",
  "古典": "Classical",
  "流行": "Pop",
  "核心调式": "Core mode",
  "自然大调": "Major",
  "自然小调": "Natural minor",
  "和声小调": "Harmonic minor",
  "旋律小调": "Melodic minor",
  "多利亚调式 (Dorian)": "Dorian",
  "混合利底亚 (Mixolydian)": "Mixolydian",
  "选择和弦，查看功能、构成、声部连接与可选配属音阶。": "Choose a chord to see its function, construction, voice leading and available scales.",
  "学过乐理视角": "Learner view",
  "快速检索和弦": "Search chords",
  "全部": "All",
  "三和弦": "Triads",
  "七和弦": "Sevenths",
  "高叠扩展": "Extensions",
  "变化张力": "Altered",
  "吉他常用": "Guitar-friendly",
  "当前和弦焦点": "Chord focus",
  "互动钢琴键盘": "Interactive piano",
  "点击、拖拽滑奏，或使用电脑键盘 A S D F G H J K 实时弹奏": "Click or drag to play, or use A S D F G H J K on your keyboard",
  "待弹奏": "Ready",
  "深度解析": "Deep dive",
  "和声与配器注解": "Harmony & voicing notes",
  "和弦": "Chords",
  "音阶": "Scale",
  "进行": "Progression",
  "声部": "Voices",
  "奏法模式": "Playback mode",
  "柱式齐奏": "Block chords",
  "分解琶音": "Arpeggio",
  "吉他扫弦": "Guitar strum",
  "合成示意音色": "Synth sound",
  "合成钢琴（示意）": "Synth piano (demo)",
  "合成电钢（示意）": "Synth electric piano (demo)",
  "合成吉他（示意）": "Synth guitar (demo)",
  "合成器（示意）": "Synth (demo)",
  "摇摆律动": "Swing",
  "人性化微调": "Humanize",
  "▶ 试听和弦": "▶ Audition chord",
  "♪ 分解琶音": "♪ Arpeggiate",
  "↗ 上行音阶": "↗ Scale up",
  "↘ 下行音阶": "↘ Scale down",
  "■ 停止发声": "■ Stop audio",
  "调式音阶与自然音和弦": "Mode scale & diatonic chords",
  "起始和弦": "From chord",
  "目标和弦": "To chord",
  "↻ 更新聲部軌跡": "↻ Update voice paths",
  "↻ 更新声部轨迹": "↻ Update voice paths",
  "▶ 對比試聽": "▶ Compare",
  "▶ 对比试听": "▶ Compare",
  "✨ 自動平滑配置": "✨ Auto-smooth",
  "✨ 自动平滑配置": "✨ Auto-smooth",
  "平滑连接范例": "Smooth example",
  "问题声部对照": "Problem example",
  "手动偏移": "Manual offset",
  "四部和声与导向音连接": "Four-part harmony & guide-tone connection",
  "声部进行轨迹分析": "Voice-leading paths",
  "加入当前和弦": "Add current chord",
  "清空轨道": "Clear lane",
  "载入标准范例": "Load standard example",
  "起始音（下方音）": "Lower note",
  "目标音（上方音）": "Upper note",
  "上方音八度（可测复音程）": "Upper octave (compound intervals)",
  "▶ 先後響": "▶ Sequential",
  "♬ 一起響": "♬ Together",
  "音程距离计算器": "Interval calculator",
  "速度 BPM": "Tempo BPM",
  "调号": "Key signature",
  "无反复": "No repeats",
  "显示全部小节": "Show all bars",
  "▶ 播放吉他谱": "▶ Play guitar score",
  "▶ 播放钢琴谱": "▶ Play piano score",
  "保存吉他谱": "Save guitar score",
  "保存乐句至本机": "Save phrase locally",
  "下一题": "Next question",
  "↶ 撤销": "↶ Undo",
  "↷ 重做": "↷ Redo",
  "⏹ 停止播放": "⏹ Stop playback",
  "中文名称": "Chinese",
  "意大利文 (Italiano)": "Italian",
  "德文 (Deutsch)": "German",
  "法文 (Français)": "French",
  "英文 (English)": "English",

  /* ── UI refresh (2026-11)：簡潔版文案的英文對照 ── */
  "乐理与创作星图": "Music theory & creation",
  "主音": "Root",
  "解说深度": "Explanation depth",
  "语言": "Language",
  "显示": "Display",
  "主题": "Theme",
  "默认调式": "Default mode",
  "预设调式": "Default mode",
  "英文模式会一并翻译课程与回馈。": "English mode also translates lessons and feedback.",
  "工作区备份": "Workspace backup",
  "导出": "Export",
  "导入": "Import",
  "偏好、乐句与谱例只存这台设备。": "Preferences, phrases and scores stay on this device.",
  "登录": "Sign in",
  "登出": "Sign out",
  "试听": "Audition",
  "试听和弦": "Play chord",
  "分解琶音": "Arpeggio",
  "上行音阶": "Scale up",
  "下行音阶": "Scale down",
  "停止": "Stop",
  "A 起": "SET A",
  "B 止": "SET B",
  "清除": "Clear",
  "全站音色": "Global tone",
  "音色": "Tone",
  "试听当前音色": "Preview this sound",
  "钢琴": "Piano",
  "电钢琴": "Electric piano",
  "木吉他": "Acoustic guitar",
  "电吉他": "Electric guitar",
  "合成器": "Synth",
  "音乐盒": "Music box",
  "选择一个和弦：功能、构成、声部连接与可配音阶。": "Pick a chord: function, construction, voice leading and matching scales.",
  "搜索和弦：maj7、变化属、挂留…": "Search chords: maj7, altered, sus…",
  "当前和弦": "Current chord",
  "互动钢琴": "Interactive piano",
  "点击或拖拽弹奏 · 键盘 A S D F G H J K": "Click or drag to play · keys A S D F G H J K",
  "准备": "Ready",
  "解析": "Analysis",
  "和声与配器": "Harmony & voicing",
  "奏法": "Playing style",
  "柱式和弦": "Block chords",
  "摇摆": "Swing",
  "人性化": "Humanize",
  "调式与自然音和弦": "Mode & diatonic chords",
  "ABRSM 1–8 级": "ABRSM grades 1–8",
  "分级乐理大纲": "Graded theory syllabus",
  "和声演进": "Harmony timeline",
  "和声体系如何演进": "How harmony evolved",
  "音程计算与听辨": "Interval calculator & ear training",
  "音程计算器": "Interval calculator",
  "下方音": "Lower note",
  "上方音": "Upper note",
  "上方八度": "Upper octave",
  "先后响": "Sequential",
  "一起响": "Together",
  "常用进行": "Common progressions",
  "和声进行库": "Progression library",
  "点击或拖拽编排": "Click or drag to arrange",
  "级数与功能评估": "Degrees & function",
  "载入范例": "Load example",
  "点击卡片，联动右侧琴键与指板": "Click a card to sync the keys and fretboard",
  "全部调式与特征音阶": "All modes & characteristic scales",
  "四部声部连接": "Four-part voice leading",
  "声部轨迹分析": "Voice-leading paths",
  "更新声部轨迹": "Update voice paths",
  "对比试听": "Compare",
  "自动平滑": "Auto-smooth",
  "平滑范例": "Smooth example",
  "问题对照": "Problem example",
  "术语词典 · 五语": "Term dictionary · 5 languages",
  "吉他指法图鉴": "Guitar shape atlas",
  "西洋乐器与术语五语对照": "Western instruments & terms in five languages",
  "五语检索（中／英／意／德／法）": "Search in Chinese, English, Italian, German or French",
  "搜索术语：Pizzicato、拨弦、慢板…": "Search terms: Pizzicato, plucked, adagio…",
  "CAGED · 3NP · 五声蓝调 · 现代流行": "CAGED · 3NP · pentatonic blues · modern pop",
  "吉他指法系统图鉴": "Guitar shape-system atlas",
  "试听把位": "Audition position",
  "逐音演示": "Note-by-note demo",
  "送入六线谱": "Send to tab",
  "左手指法": "Fingering",
  "音程度数": "Degrees",
  "音名": "Note names",
  "30 条乐句 · 可筛选 · 可试听": "30 phrases · filterable · auditionable",
  "乐句语汇库": "Phrase library",
  "BPM": "BPM",
  "写下自己的乐句": "Write your own phrase",
  "记录原创乐句": "Save an original phrase",
  "音符与时值（如 C4/8；| 分小节）": "Notes & durations (e.g. C4/8; | per bar)",
  "要点（可选）": "Notes (optional)",
  "保存乐句": "Save phrase",
  "我的乐句": "My phrases",
  "听辨与刷题": "Ear training & drills",
  "乐理闯关": "Theory quiz",
  "级别": "Grade",
  "题型": "Category",
  "综合": "Mixed",
  "术语记号": "Term marks",
  "多轨工作台": "Multi-track workbench",
  "六线谱 + 钢琴": "Tab + piano",
  "多轨五线谱 + 六线谱 · 技法 · 循环播放 · MIDI / MusicXML / PDF": "Multi-track staff + tab · techniques · looping · MIDI / MusicXML / PDF",
  "多轨五线谱与六线谱 · 可导出 MIDI / MusicXML / PDF": "Multi-track staff & tab · export MIDI / MusicXML / PDF",
  "六线谱与五线谱": "Tab & staff",
  "六线谱编辑": "Tab editing",
  "大谱表与钢琴卷帘": "Grand staff & piano roll",
  "钢琴双声部": "Two-hand piano",
  "填入当前拍位": "Insert at cursor",
  "存为乐句": "Save as phrase",
  "双手填入": "Fill both hands",
  "存为快照": "Save snapshot",
  "打印 / 存为 PDF": "Print / save PDF",
  "看见声音的结构": "See the structure of sound",
  "即时频谱、泛音列与十二半音色度，把声音拆成看得见的图。": "Real-time spectrum, harmonics and 12-pitch chroma — sound made visible.",
  "持续发声": "Hold tone",
  "播放和弦": "Play chord",
  "播放音阶": "Play scale",
  "按下「持续发声」或弹奏音符即可显示频谱": "Press Hold tone or play a note to see the spectrum",
  "12 个调与关系大小调": "12 keys & relative minors",
  "点击选调 · 双击设为主音": "Click to select · double-click to set the tonic",
  "设为主音": "Set as tonic",
  "键盘快捷键": "Keyboard shortcuts",
  "关闭": "Close",
  "在输入框打字时，快捷键会自动停用。": "Shortcuts pause while you type in a field.",
  "已停止发声": "Sound stopped",
}));

const EN_LEVEL_LABEL = { beginner: "Beginner", learner: "Learner", pro: "Musician" };
const EN_LEVEL_META = {
  beginner: { label: "Beginner", short: "Beginner", icon: "✧", tagline: "Start with the sound, then learn how to use it", desc: "Plain-language listening first; every term is translated the first time it appears." },
  learner: { label: "Learner", short: "Learner", icon: "✦", tagline: "Functions, degrees and resolutions", desc: "Keeps standard theory terms, with concrete progressions and practice paths." },
  pro: { label: "Musician", short: "Pro", icon: "✵", tagline: "Guide tones, tension and arranging", desc: "Guide-tone resolution, tension structure, voicings, substitutions and modal interchange." },
};
const CHORD_TONE_ROLES_EN = {
  "1": "root", b3: "minor 3rd", 3: "major 3rd", 5: "perfect 5th", b5: "diminished 5th", "#5": "augmented 5th",
  b7: "minor 7th", maj7: "major 7th", bb7: "diminished 7th", b9: "minor 9th", 9: "major 9th", "#9": "augmented 9th",
  11: "11th", "#11": "augmented 11th", b13: "minor 13th", 13: "major 13th", 6: "6th", 4: "sus4", 2: "sus2",
};
const FUNCTION_LABELS_EN = { T: "Tonic (T)", S: "Subdominant (S)", D: "Dominant (D)", N: "Neapolitan (N)", color: "Colour" };
const EN_INTERVAL_NAMES = {
  P1: "Perfect unison", m2: "Minor 2nd", M2: "Major 2nd", m3: "Minor 3rd", M3: "Major 3rd",
  P4: "Perfect 4th", A4: "Augmented 4th", d5: "Diminished 5th", P5: "Perfect 5th",
  m6: "Minor 6th", M6: "Major 6th", m7: "Minor 7th", M7: "Major 7th", P8: "Perfect octave",
};
const EN_VIEW_META = {
  synth:{title:"Synth Workshop",eyebrow:"",lead:" "},
  home:{title:"Daily practice", eyebrow:"", lead:" "},
  ear: { title: "Ear Training", eyebrow: "Intervals, chords and scale degrees by ear", lead: "Listen first, then answer. Questions you miss come back more often." },
  rhythm: { title: "Rhythm Trainer", eyebrow: "Tap patterns against the click", lead: "Hear the pattern once, then tap it with the space bar or the pad." },
  lab: { title: "Progression Lab", eyebrow: "Chord progressions by mood and style", lead: "Pick a key, a mood and a length to get a progression you can play straight away." },
  dictionary: { title: "Chord Dictionary", eyebrow: "Explore harmony and melody without limits", lead: "Choose a chord to see its function, construction, voice leading and available scales." },
  theory: { title: "Theory Guide", eyebrow: "Functional harmony, voice leading and arranging", lead: "Read harmony from function, construction and voice leading outward." },
  intervals: { title: "Interval Dictionary", eyebrow: "Distance, colour and resolution", lead: "Measure, hear and resolve every interval from unison to compound tenths." },
  fifths: { title: "Circle of Fifths", eyebrow: "Keys, relatives and modulation paths", lead: "Navigate keys by fifths and hear the seven diatonic chords." },
  progressions: { title: "Functional Harmony", eyebrow: "Build, analyse and hear progressions", lead: "Drag degrees into a lane and read T/S/D function and voice leading." },
  modes: { title: "Mode Library", eyebrow: "Character, colour and improvisation", lead: "Each mode is a weather system: hear its colour and find its characteristic note." },
  analysis: { title: "Spectral Analysis", eyebrow: "FFT, harmonics and chroma", lead: "See low/mid/high energy, the harmonic series and a 12-pitch chroma map in real time." },
  voice: { title: "Voice Leading", eyebrow: "Four voices, guide tones and smooth motion", lead: "Four lines, one goal: move each voice as little as possible and resolve guide tones." },
  library: { title: "Theory Library", eyebrow: "Terms, guitar atlas and arranging notes", lead: "A five-language glossary and a visual guitar atlas for modern playing." },
  phrases: { title: "Phrase Workshop", eyebrow: "Original licks and practice material", lead: "Save, edit and audition your own phrases, then send them to the score editor." },
  quiz: { title: "Quiz Arena", eyebrow: "Ear training and theory drills", lead: "Answer before the explanation appears; each question trains one skill." },
  scores: { title: "Score Editor", eyebrow: "Tab, standard notation and piano", lead: "Edit tab or piano scores without syntax, then export MIDI, MusicXML or PDF." },
};

function isEnglish() {
  return state.lang === "en";
}

function translateEnglishString(text) {
  if (!text) return text;
  const trimmed = text.trim();
  if (!LANG_CJK_RE.test(trimmed)) return text;
  const simplified = convertText(trimmed, "zh-CN");
  const generated = window.EN_TEXT_MAP || null;
  const exact = EN_UI.get(simplified) || EN_UI.get(trimmed) || (generated ? generated[simplified] || generated[trimmed] : null);
  if (exact) return text.replace(trimmed, exact);
  if (window.EN_PHRASE_RE && window.EN_PHRASE_MAP) {
    const phraseTranslated = text.replace(window.EN_PHRASE_RE, (match) => window.EN_PHRASE_MAP[match] || match);
    if (phraseTranslated !== text) return phraseTranslated;
  }
  const patterns = [
    [/^(\d+) 个和弦$/, "$1 chords"],
    [/^(\d+) 条术语$/, "$1 terms"],
    [/^声部 (\d+)（V(\d+)）$/, "Voice $1 (V$2)"],
    [/^声部 (\d+)$/, "Voice $1"],
    [/^(\d+) 半音$/, "$1 semitones"],
    [/^([+-]?\d+) 半音$/, "$1 semitones"],
    [/^第 (\d+) 步$/, "Step $1"],
    [/^(\d+) 个音$/, "$1 notes"],
    [/^(.+?)，这些音组成哪一个和弦？$/, "Which chord do $1 form?"],
    [/^(.+?)，这几个音叠起来最像哪种和弦？$/, "Which chord do these notes ($1) most resemble?"],
    [/^(.+?)，这是什么音程？$/, "What interval is $1?"],
    [/^(.+?) 小节$/, "$1 bars"],
  ];
  for (const [re, replacement] of patterns) {
    if (re.test(simplified)) return text.replace(trimmed, simplified.replace(re, replacement));
  }
  return text;
}

function translateEnglishTextNode(node) {
  const raw = node.nodeValue;
  const trimmed = raw.trim();
  if (!trimmed || !LANG_CJK_RE.test(trimmed)) return;
  const translated = translateEnglishString(trimmed);
  if (translated && translated !== trimmed) {
    if (node.__zhText === undefined) node.__zhText = raw;
    node.nodeValue = raw.replace(trimmed, translated);
  }
}

function translateEnglishAttributes(element) {
  if (!element || element.nodeType !== Node.ELEMENT_NODE) return;
  if (element.dataset && element.dataset.noLang !== undefined) return;
  LANG_ATTRS.forEach((attr) => {
    const value = element.getAttribute(attr);
    if (!value || !LANG_CJK_RE.test(value)) return;
    const translated = translateEnglishString(value);
    if (translated !== value) {
      if (!element.__zhAttrs) element.__zhAttrs = {};
      if (element.__zhAttrs[attr] === undefined) element.__zhAttrs[attr] = value;
      element.setAttribute(attr, translated);
    }
  });
}

function translateEnglishRoot(root) {
  if (!root || !root.nodeType) return;
  if (root.nodeType === Node.TEXT_NODE) {
    translateEnglishTextNode(root);
    return;
  }
  const scope = root.nodeType === Node.ELEMENT_NODE ? root : (root.nodeType === Node.DOCUMENT_NODE ? root.body : null);
  if (!scope) return;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      if (!node.nodeValue || !LANG_CJK_RE.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
      let el = node.parentElement;
      while (el) {
        if (LANG_SKIP_TAGS.has(el.tagName)) return NodeFilter.FILTER_REJECT;
        if (el.dataset && el.dataset.noLang !== undefined) return NodeFilter.FILTER_REJECT;
        el = el.parentElement;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  let current = walker.nextNode();
  while (current) { nodes.push(current); current = walker.nextNode(); }
  nodes.forEach(translateEnglishTextNode);
  scope.querySelectorAll?.("*").forEach(translateEnglishAttributes);
  if (scope.nodeType === Node.ELEMENT_NODE) translateEnglishAttributes(scope);
}

function restoreLanguageOriginals(root) {
  if (!root || !root.nodeType) return;
  const scope = root.nodeType === Node.ELEMENT_NODE ? root : (root.nodeType === Node.DOCUMENT_NODE ? root.body : null);
  if (!scope) return;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let current = walker.nextNode();
  while (current) { nodes.push(current); current = walker.nextNode(); }
  nodes.forEach((node) => {
    if (node.__zhText !== undefined) {
      node.nodeValue = node.__zhText;
      delete node.__zhText;
    }
  });
  scope.querySelectorAll?.("*").forEach((el) => {
    if (!el.__zhAttrs) return;
    Object.entries(el.__zhAttrs).forEach(([attr, value]) => el.setAttribute(attr, value));
    delete el.__zhAttrs;
  });
}


initialize();

