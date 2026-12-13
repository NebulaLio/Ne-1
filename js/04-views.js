
function midiToNoteName(midi) {
  const pitchClassNames = state.useFlats ? NOTE_NAMES.flat : NOTE_NAMES.sharp;
  const octave = Math.floor(midi / 12) - 1;
  return `${pitchClassNames[mod(midi, 12)]}${octave}`;
}

function parseNoteToken(token, fallbackOctave = 4) {
  const match = String(token).trim().match(/^([A-Ga-g])([#b]?)(-?\d+)?$/);
  if (!match) return null;
  const octave = match[3] !== undefined ? Number(match[3]) : fallbackOctave;
  const midi = noteToPitch(`${match[1].toUpperCase()}${match[2]}${octave}`, octave);
  return midi;
}

function playNotes(sequence, { duration = 0.34, gap = 0.05, mode = "block", velocity = 0.7, startAt = 0 } = {}) {
  if (!startAt) stopAllAudio();
  const ctx = getAudioContext();
  const now = ctx.currentTime + 0.04 + startAt;
  sequence.forEach((item, index) => {
    const midi = typeof item === "number" ? item : noteToPitch(item);
    if (midi === null || Number.isNaN(midi)) return;
    const at = now + noteStartOffset(index, mode, duration, gap);
    triggerMidi(midi, at, duration, velocity);
  });
}

function playChordNotes(notes, { arpeggio = false, octave = 4, octaveLift = 0 } = {}) {
  const baseMidi = notes.map((note) => {
    const midi = noteToPitch(note, octave);
    return midi === null ? null : midi + octaveLift * 12;
  }).filter((value) => value !== null);
  if (!baseMidi.length) return;

  playNotes(baseMidi, { mode: arpeggio ? "arp" : state.playbackMode, duration: arpeggio ? 0.32 : 0.9, gap: 0.06, velocity: 0.85 });
}

function playSequence(noteNames, { ascending = true, tempo = 0.26 } = {}) {
  stopAllAudio();
  const seq = ascending ? noteNames : [...noteNames].reverse();
  const ctx = getAudioContext();
  const now = ctx.currentTime + 0.04;
  seq.forEach((note, index) => {
    const midi = noteToPitch(`${note}4`);
    if (midi === null) return;
    const at = now + index * tempo + (state.swing && index % 2 === 1 ? tempo * 0.22 : 0);
    triggerMidi(midi, at, tempo * 0.9, 0.78);
  });
}

function playPhraseNotes(text) {
  const sequence = String(text)
    .split(/[|\n,]/)
    .flatMap((part) => part.trim().split(/\s+/))
    .map((token) => parseNoteToken(token))
    .filter((value) => value !== null);
  if (sequence.length) playNotes(sequence, { mode: "arp", duration: 0.22, gap: 0.03 });
}

function intervalToLabel(interval) {
  const normalized = mod(interval, 12);
  if (normalized === 0) return "1";
  if (normalized === 1) return "b9";
  if (normalized === 2) return "9";
  if (normalized === 3) return "m3";
  if (normalized === 4) return "3";
  if (normalized === 5) return "11";
  if (normalized === 6) return "b5";
  if (normalized === 7) return "5";
  if (normalized === 8) return "#5";
  if (normalized === 9) return "13";
  if (normalized === 10) return "b7";
  if (normalized === 11) return "maj7";
  return `${normalized}`;
}

// 依和弦性質決定單一正確標籤，避免同一音同時出現 m3 / b3 / #9 / b2 等互相打架的寫法
function chordToneLabel(chord, interval) {
  const semitone = mod(interval, 12);
  const overrides = chord && CHORD_TONE_LABEL_OVERRIDES[chord.id];
  if (overrides && overrides[semitone]) return overrides[semitone];
  const extended = chord && ["seventh", "extended", "altered"].includes(chord.category);
  const map = {
    0: "1",
    1: "b9",
    2: extended ? "9" : "2",
    3: "b3",
    4: "3",
    5: extended ? "11" : "4",
    6: "b5",
    7: "5",
    8: "#5",
    9: extended ? "13" : "6",
    10: "b7",
    11: "maj7",
  };
  return map[semitone] || `${semitone}`;
}

function chordToneRole(label) {
  if (isEnglish()) return CHORD_TONE_ROLES_EN[label] || "extension";
  return CHORD_TONE_ROLES[label] || "延伸音";
}

function chordToneNote(chord, interval) {
  const label = chordToneLabel(chord, interval);
  const preferFlats = label.startsWith("b") || (!label.startsWith("#") && state.useFlats);
  return noteName(state.root + interval, preferFlats);
}

function intervalToDegree(interval, mode = state.mode) {
  const scale = getScaleSteps(mode);
  const target = mod(interval, 12);
  const idx = scale.indexOf(target);
  if (idx >= 0) return DEGREE_NAMES[idx];
  const lower = scale.reduce((best, value, i) => {
    const diff = mod(target - value, 12);
    if (best === null || diff < best.diff) return { diff, index: i };
    return best;
  }, null);
  if (!lower) return `${target}`;
  const sign = mod(target - scale[lower.index], 12);
  const accidental = sign <= 1 ? "b" : "#";
  return `${accidental}${DEGREE_NAMES[lower.index]}`;
}

function getModeLabel() {
  if (isEnglish()) {
    return {
      major: "Major", minor: "Natural minor", harmonicMinor: "Harmonic minor", melodicMinor: "Melodic minor",
      dorian: "Dorian", mixolydian: "Mixolydian", phrygian: "Phrygian", lydian: "Lydian", aeolian: "Aeolian", locrian: "Locrian",
    }[state.mode] || MODE_DETAILS.find((mode) => mode.id === state.mode)?.label || state.mode;
  }
  return MODE_LABELS[state.mode] || MODE_DETAILS.find((mode) => mode.id === state.mode)?.label || state.mode;
}

function getScaleSteps(mode = state.mode) {
  return SCALE_LIBRARY[mode] || MODE_DETAILS.find((item) => item.id === mode)?.intervals || SCALE_LIBRARY.major;
}

function getScaleNotes() {
  return getScaleSteps().map((step) => mod(state.root + step, 12));
}

function getDegreeLabels() {
  return DEGREE_LABELS[state.mode] || DEGREE_LABELS.major;
}

function chordMatchesQuery(chord, query) {
  if (!query) return true;
  const haystack = [
    chord.id,
    chord.name,
    chord.symbols.join(" "),
    chord.theory,
    chord.function,
    chord.guitar,
    chord.category,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function getChordNoteNames(chord) {
  return chord.intervals.map((interval) => chordToneNote(chord, interval));
}

function getChordPitchClasses(chord) {
  return new Set(chord.intervals.map((interval) => mod(state.root + interval, 12)));
}

function getChordMidi(chord, baseOctave = 4) {
  return chord.intervals.map((interval) => {
    const midi = 12 * (baseOctave + 1) + state.root + interval;
    return midi < 60 ? midi + 12 : midi;
  });
}

function normalizeSearch(value) {
  return String(value == null ? "" : value)
    .toLowerCase()
    .replace(/[♯]/g, "#")
    .replace(/[♭]/g, "b")
    .replace(/[，、,／]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function noteNameToPc(name) {
  const cleaned = String(name || "").replace(/♯/g, "#").replace(/♭/g, "b");
  const match = cleaned.match(/^([A-Ga-g])([#b]?)$/);
  if (!match) return null;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[match[1].toUpperCase()];
  const accidental = match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0;
  return mod(base + accidental, 12);
}

function chordQualityTokens(chord) {
  const tokens = new Set();
  const addToken = (value) => {
    const raw = String(value == null ? "" : value).trim();
    if (!raw) return;
    let normalized;
    if (raw === "M") normalized = "maj";
    else if (raw === "M7") normalized = "maj7";
    else if (raw === "Δ7" || raw === "△7" || raw === "Δ") normalized = "maj7";
    else if (raw === "mM7" || raw === "mMaj7") normalized = "mmaj7";
    else normalized = normalizeSearch(raw).replace(/\s+/g, "");
    if (normalized) tokens.add(normalized);
  };
  [chord.id, chord.name, ...(chord.symbols || [])].forEach(addToken);
  return tokens;
}

function chordChineseText(chord) {
  return normalizeSearch(
    [
      ...(CHORD_SEARCH_ALIASES[chord.id] || []),
      chord.theory,
      chord.function,
      chord.guitar,
      chordCategoryLabel(chord.category),
    ].join(" ")
  );
}

// 解析「根音＋性質」形式的查詢（Cm7 / Calt / C9sus4）；供搜尋與主音自動切換使用
function parseRootQualifiedQuery(query) {
  const normalized = normalizeSearch(query).replace(/\s+/g, "");
  const match = normalized.match(/^([a-g])([#b]?)(.+)$/);
  if (!match) return null;
  const pc = noteNameToPc(`${match[1]}${match[2]}`);
  if (pc === null) return null;
  const suffix = match[3];
  const knownQuality = CHORD_QUALITY_LIBRARY.some((chord) => chordQualityTokens(chord).has(suffix));
  if (!knownQuality && !(suffix in CHORD_SUFFIX_TO_QUALITY)) return null;
  return { pc, suffix };
}

function chordMatchesQuery(chord, query) {
  const normalized = normalizeSearch(query);
  if (!normalized) return true;
  const tokens = chordQualityTokens(chord);
  const text = chordChineseText(chord);
  const rootQualified = parseRootQualifiedQuery(normalized);
  if (rootQualified) {
    if (mod(rootQualified.pc, 12) !== mod(state.root, 12)) return false;
    return tokens.has(rootQualified.suffix) || normalizeSearch(chord.id) === rootQualified.suffix || (CHORD_SUFFIX_TO_QUALITY[rootQualified.suffix] || "") === chord.id;
  }
  const terms = normalized.split(/\s+/).filter(Boolean);
  return terms.every((term) => {
    if (/[\u3400-\u9fff]/.test(term)) return text.includes(term);
    return tokens.has(term);
  });
}

function getChordScaleRecommendation(chord) {
  return getChordScaleRecommendations(chord)[0];
}

function buildScaleChoice(scale, notes, why, characteristic = [], avoid = [], use = "") {
  return { scale, notes, why, characteristic, avoid, use };
}

function noteListFromSteps(steps) {
  return steps.map((step) => noteName(state.root + step)).join(" ");
}

function getChordScaleRecommendations(chord) {
  const id = chord.id;
  if (["maj", "6", "69", "maj7", "maj9"].includes(id)) {
    return [
      buildScaleChoice("Ionian · 自然大调音阶", [0, 2, 4, 5, 7, 9, 11], "最稳定的大调主功能配属音阶，音色明亮纯净。", ["3", "6", "maj7"], ["11（与大三音形成小九度冲突）"], "标准大调主和弦、古典与流行终止落点"),
      buildScaleChoice("Lydian · 利底亚音阶", [0, 2, 4, 6, 7, 9, 11], "升高四度（#11）消除了自然十一音的半音摩擦，现代空间感极佳。", ["#11", "maj7"], [], "现代爵士、影视配乐、静态大七和弦铺底"),
      buildScaleChoice("Major Pentatonic · 大调五声音阶", [0, 2, 4, 7, 9], "略去四度与七度半音倾向，旋律线条干净洗练。", ["6/13", "9"], [], "流行旋律写作、即兴入门"),
    ];
  }
  if (["maj13"].includes(id)) {
    return [
      buildScaleChoice("Lydian · 利底亚音阶", [0, 2, 4, 6, 7, 9, 11], "当十三音与延伸音并存时，#11 能保持声部通透不浑浊。", ["#11", "13", "maj7"], [], "大十三和弦、上方结构三和弦、开放排列"),
      buildScaleChoice("Ionian · 自然大调音阶", [0, 2, 4, 5, 7, 9, 11], "延续传统自然大调和声语境。", ["6/13", "maj7"], ["11"], "传统大调抒情段落"),
    ];
  }
  if (["min", "m7", "m9", "m11", "m6"].includes(id)) {
    return [
      buildScaleChoice("Dorian · 多利亚音阶", [0, 2, 3, 5, 7, 9, 10], "还原六度赋予小和弦温润而富有律动的现代爵士气质。", ["m3", "6", "b7"], [], "大调 ii7 级、m9 和弦、调式律动伴奏"),
      buildScaleChoice("Aeolian · 自然小调音阶", [0, 2, 3, 5, 7, 8, 10], "降六度带来柔和内省的暗色调，契合自然小调叙事。", ["b6", "b7"], ["b6（避免长时间停留在五音上方半音）"], "小调主和弦、抒情流行段落"),
      buildScaleChoice("Minor Pentatonic · 小调五声音阶", [0, 3, 5, 7, 10], "纯粹由稳定骨干音构成，句法铿锵易记。", ["m3", "b7"], [], "蓝调、摇滚与吉他独奏即兴"),
    ];
  }
  if (["7", "9", "13", "7sus4", "9sus4"].includes(id)) {
    return [
      buildScaleChoice("Mixolydian · 混合利底亚音阶", [0, 2, 4, 5, 7, 9, 10], "大三度与小七度共同确立属功能三全音，9 与 13 音提供自然延伸。", ["3", "b7", "13"], ["11（在非挂留属和弦中避免停留）"], "标准属七和弦、蓝调、流行属功能推进"),
      buildScaleChoice("Bebop Dominant · 比巴普属音阶", [0, 2, 4, 5, 7, 9, 10, 11], "在降七度与根音之间加入大七度经过音，使八分音符长句强拍均落在和弦音上。", ["3", "b7", "还原7（经过音）"], [], "爵士摇摆乐、比巴普流动长句"),
      buildScaleChoice("Lydian Dominant · 利底亚属音阶", [0, 2, 4, 6, 7, 9, 10], "结合属七框架与 #11 张力，是三全音替代属和弦与非功能属和弦的首选。", ["#11", "b7", "13"], [], "三全音替代（bII7）、融合爵士"),
    ];
  }
  if (["7b9", "7b13"].includes(id)) {
    return [
      buildScaleChoice("Phrygian Dominant · 属弗里几亚音阶", [0, 1, 4, 5, 7, 8, 10], "源自和声小调第五级，兼备 b9 与 b13，强烈指向小调主和弦解决。", ["b9", "3", "b13", "b7"], [], "小调 V7b9 终止、古典及弗拉门戈色彩"),
      buildScaleChoice("Half-Whole Diminished · 半全对称减音阶", [0, 1, 3, 4, 6, 7, 9, 10], "半音与全音交替的八音对称结构，同时囊括 b9、#9、#11 与还原 13 音。", ["b9", "#9", "#11", "13"], [], "强力属功能解决、大乐队铜管编写"),
    ];
  }
  if (["7sharp9", "alt"].includes(id)) {
    return [
      buildScaleChoice("Altered Scale · 变化属音阶 (Super Locrian)", [0, 1, 3, 4, 6, 8, 10], "源自旋律小调第七级，汇集全部变化张力音（b9、#9、b5、#5），解决倾向极强。", ["b9", "#9", "b5", "#5", "b7"], [], "V7alt 强力解决至大/小调主和弦"),
      buildScaleChoice("Half-Whole Diminished · 半全对称减音阶", [0, 1, 3, 4, 6, 7, 9, 10], "保留纯五度与大十三度，适合构建对称音型模进。", ["b9", "#9", "#11", "13"], [], "对称减音阶属乐句"),
      buildScaleChoice("Blues Scale · 蓝调音阶", [0, 3, 4, 6, 7, 10], "将 #9 音诠释为蓝调降三度摩擦音，张力鲜明直接。", ["#9(b3)", "3", "b7"], [], "放克、蓝调摇滚与融合爵士"),
    ];
  }
  if (["halfDim"].includes(id)) {
    return [
      buildScaleChoice("Locrian ♮2 · 自然二度洛克里亚音阶", [0, 2, 3, 5, 6, 8, 10], "源自旋律小调第六级，大二度替代了刺耳的小二度，旋律更顺畅。", ["m3", "b5", "b7", "还原9"], [], "现代爵士小调 iiø7 - V7alt - i"),
      buildScaleChoice("Locrian · 洛克里亚音阶", [0, 1, 3, 5, 6, 8, 10], "保留 b9（小二度）半音色彩，营造紧凑暗沉的导向张力。", ["b2", "b5"], [], "传统半减七和弦过渡"),
    ];
  }
  if (["dim", "dim7"].includes(id)) {
    return [
      buildScaleChoice("Whole-Half Diminished · 全半对称减音阶", [0, 2, 3, 5, 6, 8, 9, 11], "全音与半音交替的对称八音音阶，契合减七和弦的每小三度等音循环。", ["m3", "b5", "bb7", "还原7色彩音"], [], "导音减七（vii°7）、半音经过减七"),
      buildScaleChoice("Diminished Arpeggio · 减七琶音音群", [0, 3, 6, 9], "直接围绕小三度叠置骨干音展开模进，声部指向最清晰。", ["小三度对称循环"], [], "把位串联、转位半音连接"),
    ];
  }
  if (["aug"].includes(id)) {
    return [
      buildScaleChoice("Whole Tone · 全音音阶", [0, 2, 4, 6, 8, 10], "纯由全音构成的六音对称音阶，与增三和弦同样具备无中心漂浮感。", ["3", "#5", "b7"], [], "增三/增属和弦、印象派悬浮段落"),
      buildScaleChoice("Lydian Augmented · 增利底亚音阶", [0, 2, 4, 6, 8, 9, 11], "源自旋律小调第三级，兼具 #4 与 #5 的现代梦幻色彩。", ["#5", "#11", "maj7"], [], "电影感大七增五和弦（maj7#5）"),
    ];
  }
  return [
    buildScaleChoice("Major Pentatonic · 大调五声音阶", [0, 2, 4, 7, 9], "先稳固和弦骨干音，再以五声音阶串联旋律线条。", ["1", "3", "5"], [], "旋律构建与即兴入门"),
    buildScaleChoice("Current Mode Scale · 当前调式自然音阶", SCALE_LIBRARY[state.mode] || SCALE_LIBRARY.major, "与当前全局调式保持一致，确保调内和声统一。", ["调内自然音级"], [], "调内功能和声写作"),
  ];
}

function getFunctionClass(chord) {
  if (["7", "9", "11", "13", "7b9", "7sharp9", "7b13", "alt", "dim", "dim7"].includes(chord.id)) return "Dominant";
  if (["m7", "m9", "m11", "halfDim", "sus2", "sus4", "7sus4", "9sus4"].includes(chord.id)) return "Subdominant";
  if (["maj", "maj7", "maj9", "maj13", "6", "69", "min", "m6", "mMaj7", "add9"].includes(chord.id)) return "Tonic";
  return "Color";
}

function functionToneClass(chord) {
  const cls = getFunctionClass(chord);
  return {
    Tonic: "tonic",
    Dominant: "dominant",
    Subdominant: "subdominant",
    Color: "color",
  }[cls] || "color";
}

function getFunctionLabel(chord, plain = false) {
  const cls = getFunctionClass(chord);
  if (isEnglish()) {
    if (plain) {
      return { Tonic: "home chord", Dominant: "pull-home chord", Subdominant: "bridge chord", Color: "colour chord" }[cls] || "colour chord";
    }
    return { Tonic: "Tonic function", Dominant: "Dominant function", Subdominant: "Subdominant function", Color: "Colour function" }[cls] || cls;
  }
  if (plain) {
    return {
      Tonic: "家（主和弦）",
      Dominant: "想回家的推力（属和弦）",
      Subdominant: "离开家的桥（下属和弦）",
      Color: "换颜色的和弦",
    }[cls] || "色彩和弦";
  }
  return {
    Tonic: "主功能 (Tonic)",
    Dominant: "属功能 (Dominant)",
    Subdominant: "下属功能 (Subdominant)",
    Color: "色彩功能 (Color)",
  }[cls] || cls;
}

function getResolutionAdvice(chord) {
  const root = noteName(state.root);
  const upFourth = noteName(state.root + 5);
  const downHalf = noteName(state.root - 1);
  const downFifth = noteName(state.root - 5);
  const lv = chordLevelText(chord);
  if (isEnglish()) {
    const cls = getFunctionClass(chord);
    if (cls === "Dominant") {
      return isBeginnerLevel()
        ? `It wants to go home, usually to ${upFourth}. Move the most tense note one step toward its nearest stable note and it will sound smooth.`
        : `${root}${chord.name} usually resolves to ${upFourth} (or the parallel minor tonic). The 3rd rises, the 7th falls, and altered tensions resolve by semitone.`;
    }
    if (chord.id === "halfDim") return `It behaves like a half-open door: usually it moves to a tighter dominant first, then back to the minor tonic (${downFifth}7alt → i).`;
    if (["sus2", "sus4", "7sus4", "9sus4"].includes(chord.id)) return "The suspended note sounds undecided: it can fall back to the 3rd, or stay suspended for a modern open colour.";
    if (["dim", "dim7"].includes(chord.id)) return `It works as a chromatic passage between stable chords; move it up or down by semitone, for example towards ${downHalf} or ${upFourth}.`;
    return isProLevel()
      ? `${lv.use} To move forward, go to a IV/ii subdominant area, then return through V.`
      : "It is stable enough to sit on; to keep moving, go to a subdominant or dominant chord.";
  }
  if (isBeginnerLevel()) {
    if (getFunctionClass(chord) === "Dominant") {
      return `它最想走到「家」和弦（通常是 ${upFourth} 那个位置）。弹的时候把最紧张的音往最近的方向挪，就会很顺。`;
    }
    if (chord.id === "halfDim") return "它像半开半关的门，常先走到一个更紧的属和弦，再回到小调的家。";
    if (["sus2", "sus4", "7sus4", "9sus4"].includes(chord.id)) return "挂留音像「还没决定」，可以回到三音收尾，也可以一直悬着制造现代感。";
    if (["dim", "dim7"].includes(chord.id)) return "它很紧，适合当作两个稳定和弦之间的过道，半音往上或往下走都行。";
    return "它本身很稳，可以停住；想继续走，就接一个下属或属和弦。";
  }
  if (getFunctionClass(chord) === "Dominant") {
    return `${root}${chord.name} 常解决到 ${upFourth} 或同目标小调；三音向上、七音向下，变化张力半音解决最自然。`;
  }
  if (chord.id === "halfDim") return `${root}m7b5 常作为小调 iiø，倾向进入 ${downFifth}7alt 再解决到小调主和弦。`;
  if (["sus2", "sus4", "7sus4", "9sus4"].includes(chord.id)) return "悬挂音倾向回到三音；也可以保持不解决，形成现代流行或 fusion 的开放感。";
  if (["dim", "dim7"].includes(chord.id)) return `可半音上行或下行解决，例如经过到 ${downHalf} 或 ${upFourth}，适合连接两个稳定和弦。`;
  return isProLevel() ? `${lv.use} 需要推进时可接 IV/ii 类下属功能，再经 V 回归。` : "稳定和弦可作为起点或终点；如果要推进，可去 IV/ii 类下属功能，再到 V 回归。";
}

function getTensionSummary(chord) {
  const tensions = chord.intervals
    .filter((interval) => Math.abs(interval) > 7 || [1, 2, 5, 6, 8, 9, 10, 11].includes(mod(interval, 12)))
    .map((interval) => `${chordToneLabel(chord, interval)} ${chordToneNote(chord, interval)}`);
  if (isEnglish()) {
    if (!tensions.length) return "It uses only the core chord tones, so it sounds clean and relaxed.";
    return isBeginnerLevel()
      ? `Its tension comes from ${tensions.join(", ")}. Don't leave those intervals sitting in the low register; move on before they sound muddy.`
      : isProLevel()
        ? `${tensions.join(", ")}. Control how much tension you stack to change the urgency of resolution; watch low-register muddiness in close voicings.`
        : `${tensions.join(", ")}. Keep them in the upper voices and resolve them by step.`;
  }
  if (isBeginnerLevel()) {
    if (!tensions.length) return "它只用最核心的几个音，听起来干净、不紧绷。";
    if (chord.intervals.length <= 3) {
      return `它的紧绷感来自 ${tensions.join("、")} 这种不稳定的距离；弹的时候别在低音区久留，早点走到下一个和弦就好。`;
    }
    return `它比普通三和弦多了 ${chord.intervals.length - 3} 个「加料音」，所以听起来更满、更紧；想放松就少弹这些音。`;
  }
  if (isProLevel()) {
    return tensions.length
      ? `${tensions.join("、")}。控制张力密度即可改变解决的急迫感；密集排列时注意低音区浑浊。`
      : "以根音、三音、五音为主，没有明显高位张力；可用延伸音重新上色。";
  }
  return tensions.length ? tensions.join("、") : "以根音、三音、五音为主，没有明显高位张力。";
}

function getVoiceLeadingAdvice(chord) {
  const notes = getChordMidi(chord);
  const compact = notes.map((midi) => midiToNoteName(midi)).join(" - ");
  const functionClass = getFunctionClass(chord);
  const lv = chordLevelText(chord);
  if (isEnglish()) {
    if (isBeginnerLevel()) return `Keep the chord tones close together instead of leaping every voice. Hold common tones, then move the rest by the smallest step. Try this voicing: ${compact}.`;
    if (functionClass === "Dominant") return `Anchor the 3rd and 7th as guide tones; on resolution the 3rd rises and the 7th falls. Reference close voicing: ${compact}.`;
    if (functionClass === "Subdominant") return `Use it as a bridge into the dominant: move the bass by step or a fourth/fifth, and keep inner voices on common tones or steps. Reference close voicing: ${compact}.`;
    return isProLevel()
      ? `Build around 3/7, leave the root to the bass, and omit the 5th when the texture is dense. Reference voicing: ${compact}. ${lv.tip}`
      : `It works well as a stable landing point. The left hand can cover root and 5th while the right hand spreads 3rd, 7th and extensions; guitar can omit the perfect 5th. Reference close voicing: ${compact}.`;
  }
  if (isBeginnerLevel()) {
    return `把和弦音尽量放在附近，不要每个音都跳很远；先保留共同音，再让其余的音走最近的格。可以试试这组排列：${compact}。`;
  }
  if (functionClass === "Dominant") {
    return `优先锁定三音与七音作为核心导向音（Guide Tones）；解决时令三音上行、七音下行平滑过渡。参考密集排列：${compact}。`;
  }
  if (functionClass === "Subdominant") {
    return `常作为进入属和弦的桥梁，低音宜级进或四五度跳进，内声部尽量保持共同音或级进。参考密集排列：${compact}。`;
  }
  if (isProLevel()) {
    return `以 3/7 为骨架，把根音交给低音、五音视密度省略；参考排列 ${compact}。${lv.tip}`;
  }
  return `适合作为乐句稳定落点。键盘编配可由左手承担根音与五音，右手铺陈三音、七音及延伸音；吉他可省略纯五音。参考密集排列：${compact}。`;
}

function getTheoryHtml(chord = getSelectedChord()) {
  const chordScales = getChordScaleRecommendations(chord);
  const shownScales = isBeginnerLevel() ? chordScales.slice(0, 2) : chordScales;
  const scaleRows = shownScales
    .map((choice) => {
      if (isBeginnerLevel()) {
        return `
          <article class="scale-choice">
            <strong>${choice.scale}</strong>
            <span>${noteListFromSteps(choice.notes)}</span>
            <p>${escapeHtml(plainTerm(choice.why))}</p>
            <small>${isEnglish() ? "Find a landing note inside this set; don't linger on the notes marked “handle with care”." : "先在这组音里找落点；标着「少碰」的音不要停太久。"}</small>
          </article>
        `;
      }
      return `
        <article class="scale-choice">
          <strong>${choice.scale}</strong>
          <span>${noteListFromSteps(choice.notes)}</span>
          <p>${choice.why}</p>
          <small>${isEnglish()
          ? `Characteristic: ${choice.characteristic.join(", ") || "chord tones"} · Avoid: ${choice.avoid.join(", ") || "no strict avoid notes"} · Use: ${choice.use}`
          : `特征音：${choice.characteristic.join("、") || "和弦骨干音"} · 避用音：${choice.avoid.join("、") || "无严格避用音"} · 适用场景：${choice.use}`}</small>
        </article>
      `;
    })
    .join("");
  const functionLabel = getFunctionLabel(chord, isBeginnerLevel());
  const styleAdvice = isEnglish()
    ? {
      jazz: isBeginnerLevel()
        ? "In jazz, treat the 7th and 9th as seasoning: don't play every extension at once. The 3rd and 7th matter most."
        : "Jazz view: focus on the 3rd/7th guide-tone line and upper tensions (9/11/13); you can omit the perfect 5th or use a tritone substitution.",
      classical: isBeginnerLevel()
        ? "In classical music the important thing is the pull away from home and back again; don't let two voices move in parallel forever."
        : "Classical view: tonic–subdominant–dominant logic, standard cadences and suspension resolutions; avoid parallel fifths and octaves strictly.",
      pop: isBeginnerLevel()
        ? "In pop, keep the melody singable and the bass moving smoothly; the chord doesn't need to be packed full."
        : "Pop view: singable melodic lines, smooth bass motion (slash chords) and the open, spacious colour of spread voicings.",
    }[state.styleMode] || ""
    : {
      jazz: isBeginnerLevel()
        ? "爵士里先把七音、九音当成「加料」，不要一次全弹；三音和七音最重要。"
        : "爵士视角：聚焦三音、七音导向线与高叠张力音（9/11/13），可省略纯五音或引入三全音替代。",
      classical: isBeginnerLevel()
        ? "古典里最重要的是「离开—回家」的方向，并且不要让两个声部一直平行走。"
        : "古典视角：注重主–下属–属功能逻辑、终止式规范、挂留音解决，严格避免平行五度与平行八度。",
      pop: isBeginnerLevel()
        ? "流行里先让旋律好唱，低音走得顺，和弦不用塞太满。"
        : "流行视角：强调旋律线条的歌唱性、顺畅的低音走向（Slash Chord）以及开放和弦的空间色彩。",
    }[state.styleMode] || "";
  const lv = chordLevelText(chord);
  const label = (key, fallback) => escapeHtml(uiText(`labels.${key}`) || fallback);
  const intro = isBeginnerLevel()
    ? `<p class="theory-lead">${escapeHtml(lv.summary)} ${escapeHtml(lv.use)}</p>`
    : isProLevel()
      ? `<p class="theory-lead">${escapeHtml(lv.summary)} <strong>${escapeHtml(functionLabel)}</strong> · ${escapeHtml(lv.use)}</p>`
      : "";
  return `
    <h4>${getChordDisplayName(chord)} · ${functionLabel} ${levelBadge()}</h4>
    ${intro}
    <ul>
      <li><strong>${label("function", "功能属性")}：</strong>${isEnglish() ? functionLabel : isBeginnerLevel() ? functionLabel : `${functionLabel} · ${chord.function}`}</li>
      <li><strong>${label("resolution", "解决倾向")}：</strong>${getResolutionAdvice(chord)}</li>
      <li><strong>${label("tension", "张力与色彩")}：</strong>${getTensionSummary(chord)}</li>
      <li><strong>${label("voice", "声部连接")}：</strong>${getVoiceLeadingAdvice(chord)}</li>
      <li><strong>${label("style", "风格要领")}：</strong>${styleAdvice}</li>
      <li><strong>${label("practice", "练习建议")}：</strong>${escapeHtml(lv.tip)}</li>
    </ul>
    <div class="scale-choice-list">
      <h4>${label("scale", "推荐配属音阶（Chord-Scale）")} ${isBeginnerLevel() ? `<span class="mini-hint">${isEnglish() ? "The first two are enough to start" : "先看前两组就够"}</span>` : ""}</h4>
      ${scaleRows}
    </div>
  `;
}

function getScaleTheoryHtml() {
  const modeNotes = getScaleNotes().map((n) => noteName(n)).join(" ");
  const rootNote = noteName(state.root);
  const modeLabel = getModeLabel();
  if (isEnglish()) {
    return `
      <h4>${rootNote} ${modeLabel} ${levelBadge()}</h4>
      <p class="theory-lead">${escapeHtml(uiText("theory.scaleLead"))}</p>
      <ul>
        <li><strong>Scale:</strong>${modeNotes}</li>
        <li><strong>Degrees:</strong>${getDegreeLabels().join(" - ")}</li>
        <li><strong>Practice:</strong>Sing 1-3-5-7 first, then add 2/4/6; don't just memorise note names.</li>
        <li><strong>Improvise:</strong>${isProLevel() ? "Build a 3/7 skeleton and treat 9/11/13 as tension; mind avoid notes and resolution." : "Land on chord tones, then connect them with neighbour and passing notes."}</li>
      </ul>
    `;
  }
  const bullets = isBeginnerLevel()
    ? `
      <li><strong>这组音：</strong>${modeNotes}</li>
      <li><strong>怎么听：</strong>先听 ${rootNote} 是不是「家」，再听它听起来偏亮还是偏暗。</li>
      <li><strong>怎么练：</strong>先唱 1-3-5（家、中间、支撑），再把 2/4/6 当成连接音。</li>
      <li><strong>怎么用：</strong>旋律落在 1/3/5 最稳，想制造一点悬念就停在 2/4/6。</li>
    `
    : `
      <li><strong>音阶：</strong>${modeNotes}</li>
      <li><strong>功能：</strong>${getDegreeLabels().join(" - ")}</li>
      <li><strong>练习：</strong>先唱 1-3-5-7，再补 2/4/6，避免只背音名。</li>
      <li><strong>即兴：</strong>${isProLevel() ? "用 3/7 建立骨架，把 9/11/13 当张力层；注意避免音与解决方向。" : "围绕当前和弦音落点，用邻音和经过音连接。"}</li>
    `;
  return `
    <h4>${rootNote} ${modeLabel} ${levelBadge()}</h4>
    <p class="theory-lead">${escapeHtml(uiText("theory.scaleLead"))}</p>
    <ul>${bullets}</ul>
  `;
}

function getProgressionTheoryHtml() {
  const analysis = analyzeProgression(state.progression);
  if (isEnglish()) {
    const feel = analysis.score >= 80 ? "smooth, with a strong sense of coming home" : analysis.score >= 60 ? "mostly smooth, with one turn in the middle" : "surprising — good for a section that wants a twist";
    return `
      <h4>How this progression feels ${levelBadge()}</h4>
      <p class="theory-lead">${escapeHtml(uiText("progressions.lead"))}</p>
      <ul>
        <li><strong>Chords:</strong>${state.progression.map(degreeToChordName).join(" - ") || "no chords yet"}</li>
        <li><strong>Sound:</strong>${feel}.</li>
        <li><strong>Next:</strong>Try ${analysis.nextSuggestions.slice(0, 2).join(" or ") || "the tonic"}.</li>
      </ul>
      ${analysis.events.length ? `<div class="analysis-tags">${analysis.events.map((event) => `<span>${escapeHtml(translateEnglishString(event))}</span>`).join("")}</div>` : ""}
    `;
  }
  if (isBeginnerLevel()) {
    const feel = analysis.score >= 80 ? "很顺、很有回家的感觉" : analysis.score >= 60 ? "大致顺，但中间会拐一下" : "走向比较意外，适合想要惊喜的段落";
    return `
      <h4>这条进行的感觉 ${levelBadge()}</h4>
      <p class="theory-lead">${escapeHtml(uiText("progressions.lead"))}</p>
      <ul>
        <li><strong>实际和弦：</strong>${state.progression.map(degreeToChordName).join(" - ") || "还没有和弦"}</li>
        <li><strong>听起来：</strong>${feel}。</li>
        <li><strong>下一步：</strong>可以试试接 ${analysis.nextSuggestions.slice(0, 2).join(" 或 ") || "主和弦"}。</li>
      </ul>
      ${analysis.events.length ? `<div class="analysis-tags">${analysis.events.map((event) => `<span>${escapeHtml(plainTerm(event))}</span>`).join("")}</div>` : ""}
    `;
  }
  return `
    <h4>功能进行分析 ${levelBadge()}</h4>
    <ul>
      <li><strong>罗马数字：</strong>${analysis.roman}</li>
      <li><strong>功能链：</strong>${analysis.functions}</li>
      <li><strong>${isProLevel() ? "四维评分" : "专业评分"}：</strong>${renderScoreLine(analysis.scores)}</li>
      <li><strong>替代建议：</strong>${analysis.suggestion}</li>
      <li><strong>下一和弦：</strong>${analysis.nextSuggestions.join("、")}</li>
    </ul>
    ${analysis.events.length ? `<div class="analysis-tags">${analysis.events.map((event) => `<span>${event}</span>`).join("")}</div>` : ""}
  `;
}

function getVoiceTheoryHtml() {
  const a = chordById(els.voiceChordA?.value || "maj7");
  const b = chordById(els.voiceChordB?.value || "7");
  const comparison = compareVoiceLeading(a, b);
  if (isEnglish()) {
    return `
      <h4>${a.name} → ${b.name} ${levelBadge()}</h4>
      <p>Maximum motion ${Math.abs(Math.max(...comparison.moves.map((move) => move.distance)))} semitones; common tones ${comparison.moves.filter((move) => move.distance === 0).length}. Score ${comparison.check.rating}/100.</p>
      <p class="theory-lead">Watch common tones, guide tones and parallel fifths/octaves.</p>
    `;
  }
  const summary = isBeginnerLevel() ? plainTerm(comparison.summary) : comparison.summary;
  return `
    <h4>${a.name} → ${b.name} ${levelBadge()}</h4>
    <p>${summary}</p>
    ${isProLevel() ? `<p class="theory-lead">评分 ${comparison.check.rating}/100 · 关注共同音、导向音与平行五八度。</p>` : ""}
  `;
}

function chordById(id) {
  return CHORD_QUALITY_LIBRARY.find((chord) => chord.id === id) || CHORD_QUALITY_LIBRARY[0];
}

function parseDegreeToken(token) {
  const raw = String(token == null ? "" : token).trim();
  const fallback = { raw, semitone: 0, quality: "maj", romanIndex: 0, borrowed: false, secondary: null, suffix: "" };
  if (!raw) return fallback;
  const parts = raw.split("/");
  const head = parts[0].trim();
  const targetToken = parts[1] ? parts[1].trim() : null;
  const match = head.match(/^([b#]*)([ivIV]+)(.*)$/);
  if (!match) return fallback;
  const accidental = match[1] || "";
  const romanLetters = match[2];
  const suffix = (match[3] || "").trim();
  const romanIndex = ROMAN_DEGREE_INDEX[romanLetters.toUpperCase()] ?? 0;
  const modeSteps = SCALE_LIBRARY[state.mode] || SCALE_LIBRARY.major;
  const accidentalOffset = accidental.split("").reduce((sum, ch) => sum + (ch === "b" ? -1 : ch === "#" ? 1 : 0), 0);
  const isLowerCase = romanLetters === romanLetters.toLowerCase();
  let quality = suffix
    ? CHORD_SUFFIX_TO_QUALITY[suffix] ?? (isLowerCase ? "min" : "maj")
    : isLowerCase ? "min" : "maj";
  // 小寫級數本身就代表小三和弦：ii7 是 Dm7、不是 D7；vi9 是 Am9
  if (isLowerCase) quality = { "7": "m7", "9": "m9", "11": "m11", "6": "m6", maj7: "mMaj7" }[quality] || quality;
  const semitone = mod((modeSteps[romanIndex] ?? 0) + accidentalOffset, 12);
  if (targetToken) {
    const target = parseDegreeToken(targetToken);
    return {
      raw,
      semitone: mod(target.semitone + 7, 12),
      quality: "7",
      romanIndex,
      borrowed: false,
      secondary: targetToken,
      target,
      suffix,
    };
  }
  return { raw, semitone, quality, romanIndex, borrowed: accidental.length > 0, secondary: null, suffix, accidental, isLowerCase };
}

function degreeFunctionInfo(degree) {
  const parsed = parseDegreeToken(degree);
  if (parsed.secondary) return { ...parsed, fn: "D" };
  const pattern = state.mode === "minor" ? DEGREE_FUNCTIONS_MINOR : DEGREE_FUNCTIONS_MAJOR;
  let fn = pattern[parsed.romanIndex] || "color";
  if (parsed.borrowed) {
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII"][parsed.romanIndex];
    if (roman === "II") fn = "N";
    else if (roman === "III") fn = "T";
    else if (roman === "VI") fn = "S";
    else if (roman === "VII") fn = "D";
    else fn = pattern[parsed.romanIndex] || "color";
  }
  return { ...parsed, fn };
}

function degreeFunction(degree) {
  return degreeFunctionInfo(degree).fn;
}

function detectProgressionEvents(degrees, functions) {
  const events = [];
  const infos = degrees.map((degree) => degreeFunctionInfo(degree));
  degrees.forEach((degree, index) => {
    const info = infos[index];
    if (info.secondary) events.push(`${degree}：次属和弦（Secondary Dominant），临时离调强化 ${info.secondary}。`);
    if (String(degree) === "bII7") events.push("bII7：三全音替代属（Tritone Sub），共享导向音并半音下行解决至主和弦。");
    if (info.borrowed) events.push(`${degree}：调式互换借用和弦（Modal Interchange），功能为${FUNCTION_LABELS[info.fn] || "色彩"}。`);
    if (/alt|b9|#9|b13/.test(String(degree))) events.push(`${degree}：变化属和弦（Altered Dominant），变化张力音宜半音级进解决。`);
    if (info.fn === "D" && functions[index + 1] === "D") {
      events.push("连续属功能链（Extended Dominants）：持续积蓄解决动力，注意别让张力停留太久。");
    }
    if (info.fn === "D" && functions[index + 1] === "T") {
      events.push(`${degree} → ${degrees[index + 1]}：属到主的功能解决，是调性闭合的核心。`);
    }
  });
  if (infos.some((info) => info.fn === "N")) events.push("那不勒斯和弦（bII）：以下屬色彩準備屬和弦，常见于小调与古典终止。");
  return [...new Set(events)];
}

function progressionVoiceSmoothness(degrees) {
  if (degrees.length < 2) return 50;
  let total = 0;
  let pairs = 0;
  for (let i = 0; i < degrees.length - 1; i++) {
    const a = chordNameToMidiSet(degreeToChordName(degrees[i]));
    const b = chordNameToMidiSet(degreeToChordName(degrees[i + 1]));
    if (!a.length || !b.length) continue;
    const avg = a.slice(0, 4).reduce((sum, from, index) => {
      let to = b[index % b.length];
      while (to - from > 6) to -= 12;
      while (from - to > 6) to += 12;
      return sum + Math.abs(to - from);
    }, 0) / Math.min(4, a.length);
    total += avg;
    pairs += 1;
  }
  if (!pairs) return 50;
  return Math.max(15, Math.min(100, Math.round(100 - (total / pairs) * 10)));
}

function renderScoreLine(scores) {
  return [
    `声部平滑 ${scores.voiceLeading}`,
    `功能逻辑 ${scores.functionalStrength}`,
    `张力收放 ${scores.tensionRelease}`,
    `风格契合 ${scores.styleUsage}`,
  ].join(" · ");
}

function getNextChordSuggestions(degrees, functions) {
  if (!degrees.length) return ["I", "vi", "IV", "V"];
  const lastFn = functions.at(-1);
  if (lastFn === "T") return state.styleMode === "classical" ? ["IV", "ii7", "V"] : ["ii7", "IV", "V7", "vi"];
  if (lastFn === "S") return ["V", "V7", "V7alt"];
  if (lastFn === "D") return ["I", "Imaj7", "vi"];
  if (lastFn === "N") return ["V", "I"];
  return ["ii7", "V7", "Imaj7"];
}

function analyzeProgression(degrees = []) {
  if (!degrees.length) {
    return {
      empty: true,
      roman: "尚未添加和弦",
      functions: "尚未建立功能链",
      score: 0,
      scores: { voiceLeading: 0, functionalStrength: 0, tensionRelease: 0, styleUsage: 0 },
      events: [],
      nextSuggestions: ["I", "vi", "IV", "V"],
      suggestion: "先在右侧或下方点选级数，建立 2–4 个和弦的进行，再让系统评估功能链与声部连接。",
    };
  }
  const infos = degrees.map((degree) => degreeFunctionInfo(degree));
  const functions = infos.map((info) => info.fn);
  const events = detectProgressionEvents(degrees, functions);
  const scores = {
    voiceLeading: progressionVoiceSmoothness(degrees),
    functionalStrength: 50,
    tensionRelease: 50,
    styleUsage: 50,
  };
  for (let i = 0; i < functions.length - 1; i += 1) {
    const a = functions[i];
    const b = functions[i + 1];
    if (a === "T" && b === "S") scores.functionalStrength += 5;
    if (a === "S" && b === "D") {
      scores.functionalStrength += 9;
      scores.tensionRelease += 6;
    }
    if (a === "D" && b === "T") {
      scores.functionalStrength += 12;
      scores.tensionRelease += 14;
    }
    if (a === "T" && b === "D") {
      scores.functionalStrength += 5;
      scores.tensionRelease += 3;
    }
    if (a === "D" && b === "S") {
      scores.functionalStrength -= 6;
      scores.tensionRelease -= 4;
    }
    if (a === "S" && b === "T") scores.functionalStrength += 3;
    if (a === "D" && b === "D") {
      scores.functionalStrength += 4;
      scores.tensionRelease += 4;
    }
  }
  if (functions.at(-1) === "T") scores.tensionRelease += 6;
  const borrowedCount = infos.filter((info) => info.borrowed).length;
  const secondaryCount = infos.filter((info) => info.secondary).length;
  const alteredCount = degrees.filter((degree) => /alt|b9|#9|b13/.test(String(degree))).length;
  scores.functionalStrength -= borrowedCount * 3;
  scores.styleUsage += borrowedCount * 6;
  scores.functionalStrength += secondaryCount * 6;
  scores.tensionRelease += alteredCount * 4;
  scores.styleUsage += alteredCount * 3;
  if (degrees.length >= 4) scores.styleUsage += 6;
  const joined = degrees.join("-");
  if (state.styleMode === "jazz" && infos.some((info) => ["maj7", "m7", "7", "9", "13", "alt", "m9", "m11"].includes(info.quality))) {
    scores.styleUsage += 14;
  }
  if (state.styleMode === "classical") {
    const triadic = infos.every((info) => ["maj", "min", "dim", "aug"].includes(info.quality));
    scores.styleUsage += triadic ? 12 : -10;
  }
  if (state.styleMode === "pop" && /^I(-V|-vi|-IV){3}$/.test(joined)) scores.styleUsage += 12;
  Object.keys(scores).forEach((key) => {
    scores[key] = Math.max(20, Math.min(100, Math.round(scores[key])));
  });
  const score = Math.round(
    scores.voiceLeading * 0.35 + scores.functionalStrength * 0.3 + scores.tensionRelease * 0.2 + scores.styleUsage * 0.15
  );
  const suggestion = (() => {
    if (!functions.includes("D")) return "加入 V 或 V7（也可用 bII7 三全音替代），进行会更有解决感。";
    if (!functions.includes("S")) return "在属和弦前加入 ii7 或 IV，可让推进更自然。";
    if (functions.at(-1) !== "T") return "目前停在非主功能；可再补一个 I / Imaj7 让终止更完整。";
    if (state.styleMode === "jazz" && !degrees.some((degree) => /alt|b9|#9|b13/.test(String(degree)))) {
      return "爵士化可把 V7 换成 V7alt、7b9；注意 alt 在本站的精簡定义只含 b9/#9。";
    }
    return "进行已有清楚功能链，可尝试 modal interchange：bVImaj7 或 bVII7。";
  })();
  return {
    empty: false,
    roman: degrees.join(" - "),
    functions: functions.map((fn) => (isEnglish() ? FUNCTION_LABELS_EN[fn] : FUNCTION_LABELS[fn]) || (isEnglish() ? "Colour" : "色彩和声")).join(" → "),
    score,
    scores,
    events,
    nextSuggestions: getNextChordSuggestions(degrees, functions),
    suggestion,
  };
}

function degreeToChordName(degree) {
  const info = parseDegreeToken(degree);
  const suffix = CHORD_QUALITY_SUFFIX[info.quality] ?? "";
  const head = String(degree).split("/")[0];
  const preferFlats = head.includes("b") || (state.useFlats && !head.includes("#"));
  return `${noteName(state.root + info.semitone, preferFlats)}${suffix}`;
}

function chordNameToMidiSet(name) {
  const match = String(name).match(/^([A-G](?:#|b)?)(.*)$/);
  if (!match) return [];
  const rootMidi = noteToPitch(`${match[1]}4`);
  if (rootMidi === null) return [];
  const suffix = match[2] || "";
  const quality = CHORD_QUALITY_LIBRARY.find((chord) => {
    const suffixes = [chord.name, ...chord.symbols].filter(Boolean);
    return suffixes.includes(suffix) || (suffix === "" && chord.id === "maj");
  }) || CHORD_QUALITY_LIBRARY.find((chord) => chord.id === "maj");
  return quality.intervals.map((interval) => {
    const midi = rootMidi + interval;
    return midi < 60 ? midi + 12 : midi;
  }).sort((a, b) => a - b);
}

function getCompactVoicing(chord, root = state.root, baseOctave = 4) {
  return chord.intervals.map((interval) => {
    const midi = 12 * (baseOctave + 1) + root + interval;
    return midi < 60 ? midi + 12 : midi;
  }).slice(0, 4).sort((a, b) => a - b);
}

function normalizeVoiceAdjustments(length = 4) {
  while (state.voiceAdjustments.length < length) state.voiceAdjustments.push(0);
  state.voiceAdjustments = state.voiceAdjustments.slice(0, length).map((value) => Number(value) || 0);
}

function buildVoiceMoves(source, targetRaw, adjustments = []) {
  const moves = source.map((from, index) => {
    const raw = targetRaw[index % targetRaw.length] || targetRaw[0];
    let to = raw;
    while (to - from > 6) to -= 12;
    while (from - to > 6) to += 12;
    to += adjustments[index] || 0;
    return { from, to, distance: to - from };
  });
  return moves;
}

function detectParallelPerfects(moves, hidden = false) {
  const issues = [];
  for (let i = 0; i < moves.length; i++) {
    for (let j = i + 1; j < moves.length; j++) {
      const startInterval = mod(moves[j].from - moves[i].from, 12);
      const endInterval = mod(moves[j].to - moves[i].to, 12);
      const sameDirection = Math.sign(moves[i].distance) === Math.sign(moves[j].distance) && Math.sign(moves[i].distance) !== 0;
      const perfectEnd = endInterval === 0 || endInterval === 7;
      if (!sameDirection || !perfectEnd) continue;
      if (!hidden && startInterval === endInterval) issues.push(`声部 ${i + 1}-${j + 1} 可能形成平行${endInterval === 7 ? "五度" : "八度"}。`);
      if (hidden && startInterval !== endInterval && (Math.abs(moves[i].distance) > 2 || Math.abs(moves[j].distance) > 2)) {
        issues.push(`声部 ${i + 1}-${j + 1} 有隐藏${endInterval === 7 ? "五度" : "八度"}倾向。`);
      }
    }
  }
  return issues;
}

function chordPitchClassSet(chord, rootPc) {
  return new Set(chord.intervals.map((interval) => mod(rootPc + interval, 12)));
}

function nearestMidiForPc(pc, targetMidi) {
  let midi = targetMidi - mod(targetMidi, 12) + mod(pc, 12);
  while (midi - targetMidi > 6) midi -= 12;
  while (targetMidi - midi > 6) midi += 12;
  return midi;
}

function voiceCorePcs(chord, rootPc) {
  const pcs = chord.intervals.map((interval) => mod(rootPc + interval, 12));
  const priority = [];
  const add = (pc) => {
    if (pc !== undefined && !priority.includes(pc)) priority.push(pc);
  };
  add(pcs[0]);
  add(pcs.find((pc) => [3, 4].includes(mod(pc - rootPc, 12))));
  add(pcs.find((pc) => [10, 11].includes(mod(pc - rootPc, 12))));
  pcs.forEach(add);
  return priority;
}

function chordDisplayFor(chord, rootPc) {
  return `${noteName(rootPc)}${CHORD_QUALITY_SUFFIX[chord.id] ?? chord.name}`;
}

function evaluateVoiceLeading(chordA, chordB, moves, context = {}) {
  const rootA = Number.isFinite(context.rootA) ? context.rootA : state.root;
  const rootB = Number.isFinite(context.rootB) ? context.rootB : state.root;
  const targetPcs = chordPitchClassSet(chordB, rootB);
  const covered = new Set(moves.map((move) => mod(move.to, 12)));
  const maxMove = Math.max(...moves.map((move) => Math.abs(move.distance)));
  const commonTones = moves.filter((move) => mod(move.from, 12) === mod(move.to, 12)).length;
  const stepwise = moves.filter((move) => Math.abs(move.distance) <= 2).length;
  const issues = [];
  const advice = [];
  const severe = [];
  const outside = moves
    .map((move, index) => ({ ...move, voiceIndex: index }))
    .filter((move) => !targetPcs.has(mod(move.to, 12)));
  outside.forEach((move) => {
    severe.push(
      `第 ${move.voiceIndex + 1} 声部目标音 ${midiToNoteName(move.to)} 不属于 ${chordDisplayFor(chordB, rootB)}；请先修正目标音，再谈平滑。`
    );
  });
  const corePcs = voiceCorePcs(chordB, rootB).slice(0, Math.min(3, moves.length));
  const missingCore = corePcs.filter((pc) => !covered.has(pc));
  if (missingCore.length) {
    issues.push(`目标排列缺少 ${missingCore.map((pc) => noteName(pc)).join("、")}，至少保留根音、三音与七音。`);
  }
  const dominantRootPc = mod(rootB + 7, 12);
  const isDominantToTarget = mod(rootA, 12) === dominantRootPc || (chordA.id === "dim" && mod(rootA, 12) === mod(rootB + 11, 12));
  const leadingPc = mod(rootB + 11, 12);
  const flat7Pc = mod(rootA + 10, 12);
  const hasFlat7 = chordA.intervals.some((interval) => mod(interval, 12) === 10);
  moves.forEach((move, index) => {
    if (isDominantToTarget && !targetPcs.has(leadingPc) && mod(move.from, 12) === leadingPc && mod(move.to, 12) !== mod(rootB, 12)) {
      const text = `第 ${index + 1} 声部：导音 ${midiToNoteName(move.from)} 在这里应上行解决到 ${noteName(rootB)}。`;
      (state.styleMode === "classical" ? severe : issues).push(text);
    }
    if (isDominantToTarget && hasFlat7 && mod(move.from, 12) === flat7Pc && move.distance > 0) {
      const text = `第 ${index + 1} 声部：属七的七音 ${midiToNoteName(move.from)} 通常下行解决。`;
      (state.styleMode === "jazz" ? issues : severe).push(text);
    }
    if (Math.abs(move.distance) > 7) issues.push(`第 ${index + 1} 声部跳进 ${Math.abs(move.distance)} 半音，建议改用转位或共同音。`);
  });
  severe.push(...detectParallelPerfects(moves));
  if (state.styleMode === "classical") issues.push(...detectParallelPerfects(moves, true));
  if (commonTones) advice.push(`保留 ${commonTones} 个共同音，稳定度好。`);
  if (stepwise < Math.max(2, moves.length - 1)) advice.push("可尝试让更多内声级进，级进优于跳进。");
  if (state.styleMode === "jazz") advice.push("爵士 comping 可接受较开放声部，但 3-7/7-3 guide tones 要保持清楚。");
  if (state.styleMode === "classical") advice.push("古典模式按 chorale style 更严格：导音、七音、平行与隐藏五八度都要检查。");
  let rating = 80 + commonTones * 8 + stepwise * 4 - maxMove * 6 - severe.length * 24 - issues.length * 7;
  rating = Math.max(20, Math.min(100, Math.round(rating)));
  if (outside.length) rating = Math.min(rating, 45);
  const summary = `最大移动 ${maxMove} 半音；共同音 ${commonTones} 个；级进/保留 ${stepwise}/${moves.length}${outside.length ? `；${outside.length} 个目标音不属于目标和弦` : ""}。${rating >= 82 ? "声部非常平滑。" : rating >= 62 ? "可用，但还能优化。" : "目标音或声部进行仍需修正。"}`;
  return { maxMove, commonTones, stepwise, severe, issues, advice, outside, rating, summary };
}

function compareVoiceLeading(chordA, chordB, options = {}) {
  const rootA = Number.isFinite(options.rootA) ? options.rootA : state.root;
  const rootB = Number.isFinite(options.rootB) ? options.rootB : state.root;
  const source = getCompactVoicing(chordA, rootA);
  const targetRaw = getCompactVoicing(chordB, rootB);
  normalizeVoiceAdjustments(source.length);
  let moves;
  if (Array.isArray(options.voicingB) && options.voicingB.length === source.length) {
    moves = source.map((from, index) => ({ from, to: options.voicingB[index], distance: options.voicingB[index] - from }));
  } else {
    const adjustments = options.adjustments || state.voiceAdjustments;
    moves = buildVoiceMoves(source, targetRaw, adjustments);
  }
  const check = evaluateVoiceLeading(chordA, chordB, moves, { rootA, rootB });
  return {
    source,
    target: moves.map((move) => move.to),
    moves,
    summary: check.summary,
    parallelRisk: check.severe.some((item) => item.includes("平行")),
    check,
    rootA,
    rootB,
  };
}

function resetVoiceAdjustments() {
  state.voiceAdjustments = [0, 0, 0, 0];
  state.voiceVoicingB = null;
}

function optimizeVoiceLeadingAdjustments(chordA, chordB, options = {}) {
  const rootA = Number.isFinite(options.rootA) ? options.rootA : state.root;
  const rootB = Number.isFinite(options.rootB) ? options.rootB : state.root;
  const source = getCompactVoicing(chordA, rootA);
  const core = voiceCorePcs(chordB, rootB);
  const targetPcs = core.slice(0, Math.min(source.length, Math.max(1, chordB.intervals.length)));
  const permutations = [];
  const build = (remaining, prefix) => {
    if (!remaining.length) {
      permutations.push(prefix);
      return;
    }
    remaining.forEach((pc, index) => {
      build([...remaining.slice(0, index), ...remaining.slice(index + 1)], [...prefix, pc]);
    });
  };
  build(targetPcs, []);
  let best = null;
  const seen = new Set();
  permutations.forEach((order) => {
    const key = order.join(",");
    if (seen.has(key)) return;
    seen.add(key);
    const voicing = source.map((from, index) => nearestMidiForPc(order[index % order.length], from));
    const moves = voicing.map((to, index) => ({ from: source[index], to, distance: to - source[index] }));
    const check = evaluateVoiceLeading(chordA, chordB, moves, { rootA, rootB });
    if (!best || check.rating > best.rating || (check.rating === best.rating && check.severe.length < best.severeCount)) {
      best = { voicing, rating: check.rating, severeCount: check.severe.length };
    }
  });
  state.voiceVoicingB = best ? best.voicing : source;
  state.voiceAdjustments = [0, 0, 0, 0];
  return state.voiceVoicingB;
}

const INTERVAL_LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const INTERVAL_LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const INTERVAL_BASE_STEPS = [0, 2, 4, 5, 7, 9, 11];

function parseSpelledNote(name) {
  const match = String(name || "").trim().match(/^([A-Ga-g])([#b♯♭]?)$/);
  if (!match) return null;
  const letter = INTERVAL_LETTERS.indexOf(match[1].toUpperCase());
  const accidental = match[2] === "#" || match[2] === "♯" ? 1 : match[2] === "b" || match[2] === "♭" ? -1 : 0;
  return {
    letter,
    accidental,
    pc: mod(INTERVAL_LETTER_PC[match[1].toUpperCase()] + accidental, 12),
  };
}

function getIntervalInfo(a, b, options = {}) {
  if (typeof a === "string" && typeof b === "string" && parseSpelledNote(a) && parseSpelledNote(b)) {
    const parsedA = parseSpelledNote(a);
    const parsedB = parseSpelledNote(b);
    const octA = Number.isFinite(options.octA) ? options.octA : 4;
    const octB = Number.isFinite(options.octB) ? options.octB : 4;
    const midiA = 12 * (octA + 1) + parsedA.pc;
    const midiB = 12 * (octB + 1) + parsedB.pc;
    let shift = 0;
    while (midiB + shift * 12 <= midiA) shift += 1;
    const semitones = midiB + shift * 12 - midiA;
    const diatonicA = parsedA.letter + 7 * octA;
    const diatonicB = parsedB.letter + 7 * (octB + shift);
    const degree = diatonicB - diatonicA + 1;
    const simpleIndex = (degree - 1) % 7;
    const expected = INTERVAL_BASE_STEPS[simpleIndex] + 12 * Math.floor((degree - 1) / 7);
    const diff = semitones - expected;
    const perfectBase = [0, 3, 4].includes(simpleIndex);
    let quality;
    if (perfectBase) {
      quality = diff === 0 ? "perfect" : diff === 1 ? "augmented" : diff === -1 ? "diminished" : diff > 1 ? "augmented" : "diminished";
    } else {
      quality = diff === 0 ? "major" : diff === 1 ? "augmented" : diff === -1 ? "minor" : diff < -1 ? "diminished" : "augmented";
    }
    const prefix = { perfect: "P", major: "M", minor: "m", augmented: "A", diminished: "d" }[quality];
    const qualityLabel = { perfect: "纯", major: "大", minor: "小", augmented: "增", diminished: "减" }[quality];
    const code = `${prefix}${degree}`;
    const reference = INTERVAL_REFERENCE.find((item) => item[0] === code);
    const simpleReference = INTERVAL_REFERENCE.find((item) => item[2] === semitones && item[0] !== "A4" && item[0] !== "d5");
    return {
      code,
      name: isEnglish() ? (EN_INTERVAL_NAMES[code] || `${quality} ${degree}`) : `${qualityLabel}${degree}度`,
      semitones,
      degree,
      text: reference ? reference[3] : simpleReference ? simpleReference[3] : "复合音程：先算八度，再看剩余音程的性质。",
    };
  }
  const semitones = mod(Number(b) - Number(a), 12);
  const simple = INTERVAL_REFERENCE.find((item) => item[2] === semitones && !["A4", "d5"].includes(item[0])) || INTERVAL_REFERENCE[0];
  return {
    code: semitones === 6 ? "TT" : simple[0],
    name: semitones === 6 ? "三全音（增四／减五）" : simple[1],
    semitones,
    text: semitones === 6 ? "六個半音；拼写决定是增四度还是减五度。" : simple[3],
  };
}
function createEmptyTabGrid(beats = 4) {
  return Array.from({ length: 6 }, () => Array.from({ length: beats }, () => ""));
}

function normalizeTabGrid(grid, beats) {
  const source = Array.isArray(grid) && grid.length === 6 ? grid : createEmptyTabGrid(beats);
  return source.map((row) => {
    const next = Array.isArray(row) ? row.slice(0, beats) : [];
    while (next.length < beats) next.push("");
    return next;
  });
}

function getChordDisplayName(chord) {
  const rootName = noteName(state.root);
  return `${rootName}${CHORD_QUALITY_SUFFIX[chord.id] ?? chord.name}`;
}

function getSelectedChord() {
  return CHORD_QUALITY_LIBRARY.find((item) => item.id === state.selectedChordId) ||
    CHORD_QUALITY_LIBRARY[0];
}

function chordCategoryLabel(category) {
  if (isEnglish()) {
    return { triad: "Triad", seventh: "Seventh", extended: "Extension", altered: "Altered", guitar: "Guitar-friendly" }[category] || category;
  }
  return {
    triad: "三和弦",
    seventh: "七和弦",
    extended: "扩展",
    altered: "变化",
    guitar: "吉他常用",
  }[category] || category;
}

function rootLabel(note) {
  return noteName(note);
}

function renderRootStrip() {
  const roots = Array.from({ length: 12 }, (_, i) => i);
  els.rootStrip.innerHTML = `
    <label class="root-select-label" for="rootSelect">主音</label>
    <select id="rootSelect" class="root-select" aria-label="选择当前主音">
      ${roots.map((note) => `<option value="${note}" ${note === state.root ? "selected" : ""}>${rootLabel(note)}</option>`).join("")}
    </select>
    <span class="root-hint">${escapeHtml(getModeLabel())}</span>
  `;
}

function renderChordRail(chords) {
  const rail = document.getElementById("chordRail");
  if (!rail) return;
  rail.innerHTML = chords
    .map((chord) => {
      const active = chord.id === state.selectedChordId;
      return `<button type="button" class="chord-chip ${active ? "active" : ""}" data-chord="${chord.id}" aria-pressed="${active}">${escapeHtml(getChordDisplayName(chord))}</button>`;
    })
    .join("");
}

function renderChordDetails(chord) {
  const notes = getChordNoteNames(chord);
  const roman = intervalToDegree(0);
  const rootNote = noteName(state.root);
  const scaleNotes = getScaleNotes();
  const selectedDegree = getDegreeLabels()[0];
  const lv = chordLevelText(chord);
  const meta = levelMeta();
  const construction = chord.intervals.map((interval) => {
    const label = chordToneLabel(chord, interval);
    const role = chordToneRole(label);
    const note = chordToneNote(chord, interval);
    const roleCap = role ? role.charAt(0).toUpperCase() + role.slice(1) : role;
    return isEnglish()
      ? `${roleCap} ${label} = ${note} (${interval} semitones)`
      : `${role} ${label} = ${note}（${interval} 半音）`;
  });
  const pitchInfo = notes
    .map((note, index) => {
      const interval = chord.intervals[index];
      const label = chordToneLabel(chord, interval);
      return `${label}:${note}`;
    })
    .join(" · ");

  els.currentRootLabel.textContent = rootNote;
  els.currentRootHint.textContent = `${rootNote} ${getModeLabel()} / ${scaleNotes.map((n) => noteName(n)).join(" ")}`;
  els.selectedChordName.textContent = getChordDisplayName(chord);
  const analysisText = isEnglish()
    ? `${lv.summary} ${lv.use}${isBeginnerLevel() ? ` Playing tip: ${lv.tip}` : isProLevel() ? ` Arranging: ${lv.tip}` : ""}`
    : isBeginnerLevel()
      ? `${lv.summary} ${lv.use} 上手提示：${lv.tip}`
      : isProLevel()
        ? `${lv.summary} ${lv.use} 编配：${lv.tip}`
        : `${lv.summary} 功能：${chord.function}。${lv.use}`;
  els.selectedChordAnalysis.innerHTML = `<span class="analysis-level" data-level="${levelKey()}">${meta.icon} ${escapeHtml(meta.label)}</span><span>${escapeHtml(analysisText)}</span>`;
  els.selectedChordTones.innerHTML = notes
    .map((note, index) => {
      const interval = chord.intervals[index];
      const label = chordToneLabel(chord, interval);
      const role = chordToneRole(label);
      const cls = label.includes("#") || label.includes("b") ? "altered" : label === "3" || label === "b3" || label === "b7" || label === "maj7" ? "degree" : "";
      return `<span class="tone-pill ${cls}" title="${role}">${label} ${note}</span>`;
    })
    .join("");
  els.constructionStrip.innerHTML = construction
    .map((step, index) => `<div class="construction-step"><strong>第 ${index + 1} 步</strong><span>${escapeHtml(step)}</span></div>`)
    .join("");
  const levelLabel = isEnglish() ? "What it does" : isBeginnerLevel() ? "它能做什么" : isProLevel() ? "功能定位" : "调内作用";
  const tipLabel = isEnglish() ? "Playing tip" : isBeginnerLevel() ? "上手提示" : isProLevel() ? "编配要点" : "练习提示";
  els.selectedChordDetails.innerHTML = `
    <div><dt>${isEnglish() ? "Category" : "类别"}</dt><dd>${chordCategoryLabel(chord.category)}</dd></div>
    <div><dt>${isEnglish() ? "Construction" : "构成"}</dt><dd>${pitchInfo}</dd></div>
    <div><dt>${levelLabel}</dt><dd>${isEnglish() ? `${getFunctionLabel(chord)}. ${lv.use}` : analyzeChordFunction(chord)}</dd></div>
    <div><dt>${tipLabel}</dt><dd>${escapeHtml(lv.tip)}</dd></div>
  `;
}

function analyzeChordFunction(chord) {
  const lv = chordLevelText(chord);
  const functionLabel = getFunctionLabel(chord);
  const third = chord.intervals.find((value) => mod(value, 12) === 3 || mod(value, 12) === 4);
  const seventh = chord.intervals.find((value) => mod(value, 12) === 10 || mod(value, 12) === 11);
  const tension = chord.intervals
    .filter((interval) => [1, 5, 6, 8, 9, 13, 14, 15, 17, 21].includes(interval))
    .map((interval) => chordToneLabel(chord, interval))
    .join("、");
  const signature = `${noteName(state.root)}${chord.name}`;
  const extras = [];
  if (third !== undefined) extras.push(`三音 ${chordToneLabel(chord, third)} 决定性质`);
  if (seventh !== undefined) extras.push(`七音 ${chordToneLabel(chord, seventh)} 提供走向`);
  if (tension) extras.push(`张力音 ${tension}`);
  const base = chord.function || "色彩功能";

  if (isBeginnerLevel()) {
    const plainRole = {
      Tonic: "它是这段音乐里的「家」，听起来最稳，适合开头、停顿或收尾。",
      Dominant: "它带着很强的「想回家」的推力，通常会走向主和弦。",
      Subdominant: "它像离开家的一座桥，常把音乐推向属和弦。",
      Color: "它不直接负责回家，而是给音乐换一种颜色或制造转折。",
    }[getFunctionClass(chord)] || "它负责提供和声色彩。";
    return `${plainRole} ${plainTerm(lv.use || base)}`;
  }
  if (isProLevel()) {
    return `${signature}：${functionLabel}（${base}）。${extras.length ? extras.join("；") + "。" : ""}${lv.tip}`;
  }
  const color = chord.color === "altered" ? "张力强，适合解决。" : "音色较稳，适合铺陈。";
  return `${signature} 归属 ${base}，${color}${extras.length ? ` ${extras.join("；")}` : ""}`;
}

const PIANO_KEY_LAYOUT = [
  { offset: 0, pitch: 0, black: false, shortcut: "A" },
  { offset: 1, pitch: 1, black: true, shortcut: "W" },
  { offset: 2, pitch: 2, black: false, shortcut: "S" },
  { offset: 3, pitch: 3, black: true, shortcut: "E" },
  { offset: 4, pitch: 4, black: false, shortcut: "D" },
  { offset: 5, pitch: 5, black: false, shortcut: "F" },
  { offset: 6, pitch: 6, black: true, shortcut: "T" },
  { offset: 7, pitch: 7, black: false, shortcut: "G" },
  { offset: 8, pitch: 8, black: true, shortcut: "Y" },
  { offset: 9, pitch: 9, black: false, shortcut: "H" },
  { offset: 10, pitch: 10, black: true, shortcut: "U" },
  { offset: 11, pitch: 11, black: false, shortcut: "J" },
  { offset: 12, pitch: 0, black: false, shortcut: "K" },
  { offset: 13, pitch: 1, black: true, shortcut: "O" },
];

const KEYBOARD_SHORTCUT_TO_OFFSET = Object.fromEntries(
  PIANO_KEY_LAYOUT.map((item) => [item.shortcut.toLowerCase(), item.offset])
);

// 互動鋼琴擴展到 C3–C#5（約兩個八度），短鍵盤映射仍只覆蓋中央 C 附近
function getPianoRenderLayout() {
  const layout = [];
  for (let offset = -12; offset <= 13; offset += 1) {
    const pitch = mod(offset, 12);
    const matched = PIANO_KEY_LAYOUT.find((item) => item.offset === offset);
    layout.push({
      offset,
      pitch,
      black: [1, 3, 6, 8, 10].includes(pitch),
      shortcut: matched ? matched.shortcut : "",
    });
  }
  return layout;
}

let isPianoPointerDown = false;
let lastPointerMidi = null;
const activeKeyTimers = new WeakMap();

function updatePlayedNoteBadge(midi) {
  const pc = mod(midi, 12);
  const relSemitones = mod(pc - state.root, 12);
  const intervalInfo = getIntervalInfo(state.root, pc);
  const fullNote = midiToNoteName(midi);
  const freq = pitchToFrequency(midi).toFixed(1);
  const badge = document.getElementById("lastPlayedNoteBadge");
  if (badge) {
    const roleLabel = relSemitones === 0 ? "主音" : `距主音 ${intervalInfo.name} (${intervalToLabel(relSemitones)})`;
    badge.textContent = convertText(`♪ ${fullNote} · ${freq} Hz · ${roleLabel}`, state.lang);
    badge.classList.add("active");
  }
}

function pressPianoKey(midi, keyEl) {
  if (!Number.isFinite(midi)) return;
  updatePlayedNoteBadge(midi);
  startPianoVoice(midi, 0.85);
  if (keyEl) keyEl.classList.add("playing");
}

function releasePianoKey(midi, keyEl) {
  stopPianoVoice(midi);
  if (keyEl) keyEl.classList.remove("playing");
}

function playInteractivePianoKey(midi, keyEl) {
  pressPianoKey(midi, keyEl);
  window.setTimeout(() => releasePianoKey(midi, keyEl), 340);
}

function renderPianoVisual(chord) {
  const activePitches = getChordPitchClasses(chord);
  const scalePitches = new Set(getScaleNotes().map((note) => mod(note, 12)));
  const baseMidi = 60; // C4
  els.pianoVisual.innerHTML = getPianoRenderLayout()
    .map((key) => {
      const midi = baseMidi + key.offset;
      const octaveNum = Math.floor(midi / 12) - 1;
      const base = noteName(key.pitch);
      const pitch = mod(key.pitch, 12);
      const isRoot = pitch === mod(state.root, 12);
      const active = activePitches.has(pitch);
      const scaleActive = !active && scalePitches.has(pitch);
      const roleHint = active ? "和弦组成音" : scaleActive ? "调式音阶音" : "半音经过音";
      return `
        <button
          type="button"
          class="piano-key ${key.black ? "black" : ""} ${active ? "active" : ""} ${scaleActive ? "scale-active" : ""} ${isRoot ? "root-key" : ""}"
          data-piano-midi="${midi}"
          data-piano-offset="${key.offset}"
          aria-label="弹奏 ${base}${octaveNum}（${roleHint}，快捷键 ${key.shortcut}）"
          title="点击弹奏 ${base}${octaveNum} · 键盘快捷键 [${key.shortcut}]"
        >
          <span class="piano-key-shortcut">${key.shortcut}</span>
          <span class="piano-key-note">${base}<small>${octaveNum}</small></span>
        </button>
      `;
    })
    .join("");
}

function renderFretboardVisual(chord) {
  const activePitches = getChordPitchClasses(chord);
  const scalePitches = new Set(getScaleNotes().map((note) => mod(note, 12)));
  const frets = Array.from({ length: 12 }, (_, i) => i);
  const rows = STRING_TUNING.map((stringInfo, stringIdx) => {
    const cells = frets
      .map((fret) => {
        const pitch = mod(stringInfo.open + fret, 12);
        const note = noteName(pitch);
        const active = activePitches.has(pitch);
        const scaleActive = !active && scalePitches.has(pitch);
        const marker = active
          ? `<span class="fret-dot chord-dot">${note}</span>`
          : scaleActive
            ? `<span class="fret-dot scale-dot">${note}</span>`
            : "";
        return `<div class="fret-cell ${scaleActive ? "scale-active" : ""}">${marker}</div>`;
      })
      .join("");
    return `<div class="fretboard"><div class="string-label">${stringInfo.string}</div>${cells}</div>`;
  });
  const header = `<div class="fretboard"><div class="fret-number"></div>${frets
    .map((fret) => `<div class="fret-number">${fret}</div>`)
    .join("")}</div>`;
  els.fretboardVisual.innerHTML = `${header}${rows.join("")}`;
}

function renderVoicings(chord) {
  const tones = getChordNoteNames(chord);
  const midi = getChordMidi(chord);
  const compact = midi.slice(0, 4).map((note) => midiToNoteName(note)).join(" ");
  const drop2 = midi.slice(0, 4).sort((a, b) => a - b);
  if (drop2.length >= 4) drop2[drop2.length - 2] -= 12;
  drop2.sort((a, b) => a - b);
  const drop3 = midi.slice(0, 4).sort((a, b) => a - b);
  if (drop3.length >= 4) drop3[drop3.length - 3] -= 12;
  drop3.sort((a, b) => a - b);
  const rootless37 = chord.intervals
    .filter((interval) => [3, 4, 9, 10, 11, 13, 14, 15, 17, 20, 21].includes(interval))
    .slice(0, 4)
    .map((interval) => chordToneNote(chord, interval));
  const quartal = [0, 5, 10, 15].map((interval) => chordToneNote(chord, interval));
  const upperStructure = getFunctionClass(chord) === "Dominant"
    ? [14, 18, 21].map((interval) => chordToneNote(chord, interval))
    : [14, 18, 23].map((interval) => chordToneNote(chord, interval));
  const chorale = getCompactVoicing(chord, state.root, 3).map((note) => midiToNoteName(note));
  const guitarOmit = chord.intervals
    .filter((interval) => mod(interval, 12) !== 7)
    .slice(0, 4)
    .map((interval) => chordToneNote(chord, interval));
  const cards = [
    ["close", isEnglish() ? "Close voicing" : "键盘密集排列", compact, "音区集中，适合听辨和弦基本性质与键盘柱式伴奏。"],
    ["drop2", isEnglish() ? "Drop 2 open voicing" : "Drop 2 开放排列", drop2.map((note) => midiToNoteName(note)).join(" "), "将次高音降低八度（四音以上才成立），适合抒情慢板伴奏与吉他四声部把位。"],
    ["drop3", isEnglish() ? "Drop 3 wide voicing" : "Drop 3 宽广排列", drop3.map((note) => midiToNoteName(note)).join(" "), "将第三高音降低八度（四音以上才成立），低音间距更开阔。"],
    ["rootless", isEnglish() ? "Rootless guide-tone voicing" : "无根音导向排列", rootless37.join(" ") || tones.slice(1).join(" "), "省去根音（交由贝斯承担），凸显三音、七音与高叠张力。"],
    ["upper", isEnglish() ? "Upper-structure triad" : "上方三和弦结构", upperStructure.join(" "), "在属和弦上方叠置三和弦，快速构建变化属与利底亚属色彩。"],
    ["quartal", isEnglish() ? "Quartal voicing" : "四度叠置排列", quartal.join(" "), "以纯四度/增四度叠置打破三度框架，呈现现代调式爵士空间感。"],
    ["chorale", isEnglish() ? "Four-part chorale" : "四部合唱排列", chorale.join(" "), "古典四部和声均衡分布，便于检验声部平滑度与导音解决。"],
    ["guitar", isEnglish() ? "Guitar-friendly omit-5" : "吉他实用简省（省略五音）", guitarOmit.join(" "), "真正省略纯五音，保留根音、三音与七音等核心骨架以利按弦。"],
  ];
  els.voicingStrip.innerHTML = cards
    .map(([key, title, body, fallback]) => {
      const context = (NBL && NBL.voicingText(key, levelKey())) || fallback;
      return `<article class="voicing-card"><strong>${title}</strong><span>${body}</span><small>${escapeHtml(context)}</small></article>`;
    })
    .join("");
  refreshLanguage(els.voicingStrip);
}

function renderTheoryPanel() {
  if (!els.theoryPanel) return;
  const chord = getSelectedChord();
  const html = {
    chord: getTheoryHtml(chord),
    scale: getScaleTheoryHtml(),
    progression: getProgressionTheoryHtml(),
    voice: getVoiceTheoryHtml(),
  }[state.theoryFocus] || getTheoryHtml(chord);
  els.theoryPanel.innerHTML = html;
  document.querySelectorAll("[data-theory-focus]").forEach((button) => {
    button.classList.toggle("active", button.dataset.theoryFocus === state.theoryFocus);
  });
  refreshLanguage(els.theoryPanel);
}

function renderChordGrid() {
  const filtered = CHORD_QUALITY_LIBRARY.filter((chord) => {
    const byCategory =
      state.category === "all" ||
      chord.category === state.category ||
      (state.category === "guitar" && GUITAR_FRIENDLY_IDS.has(chord.id));
    return byCategory && chordMatchesQuery(chord, state.chordSearch);
  });
  els.chordGrid.innerHTML = filtered
    .map((chord) => {
      const active = chord.id === state.selectedChordId;
      const tones = getChordNoteNames(chord)
        .map((note, index) => `<span class="tone-pill">${chordToneLabel(chord, chord.intervals[index])} ${note}</span>`)
        .join("");
      const functionClass = getFunctionClass(chord);
      const lv = chordLevelText(chord);
      return `
        <button class="chord-card ${active ? "active" : ""} ${functionToneClass(chord)}" data-chord="${chord.id}" type="button" aria-pressed="${active}" title="${escapeHtml(lv.summary || chord.theory)}">
          <span class="function-badge">${functionClass}</span>
          <h4>${getChordDisplayName(chord)}</h4>
          <div class="tone-row">${tones}</div>
          <p>${escapeHtml(lv.summary || chord.theory)}</p>
        </button>
      `;
    })
    .join("");
  if (els.chordCount) {
    els.chordCount.textContent = isEnglish() ? `${filtered.length} chords` : `${filtered.length} 个和弦`;
  }
  renderChordRail(filtered);
  if (!filtered.length) {
    els.chordGrid.innerHTML = `<div class="empty-state">${escapeHtml(uiText("empty.noMatch"))} </div>`;
  }
  refreshLanguage(els.chordGrid, els.chordCount);
}

function renderToolbox(selectedId = TOOLBOX_ITEMS[0]?.id) {
  if (!els.toolboxGrid) return;
  const selected = TOOLBOX_ITEMS.find((item) => item.id === selectedId) || TOOLBOX_ITEMS[0];
  const priorityClass = (priority) => {
    if (priority === "核心" || priority === "高") return "high";
    if (priority === "实用" || priority === "进阶" || priority === "中") return "medium";
    return "new";
  };
  els.toolboxGrid.innerHTML = TOOLBOX_ITEMS.map((item) => `
    <button class="tool-card ${item.id === selected.id ? "active" : ""}" data-toolbox-id="${item.id}" type="button">
      <span class="priority-chip ${priorityClass(item.priority)}">${item.priority}</span>
      <strong>${item.title}</strong>
      <p>${escapeHtml(isBeginnerLevel() ? plainTerm(item.description) : item.description)}</p>
      <small>${item.source}</small>
    </button>
  `).join("");
  els.toolboxDetail.innerHTML = `
    <h4>${selected.title}</h4>
    <ul>
      <li><strong>功能定位：</strong>${selected.priority}模块 · ${selected.source}</li>
      <li><strong>功能概述：</strong>${selected.description}</li>
      <li><strong>使用指南：</strong>${selected.recommendation}</li>
      <li><strong>模块联动：</strong>点击下方按钮即可直达对应工作台。</li>
    </ul>
    <button class="primary-button" data-toolbox-open="${selected.action}" type="button">前往该工作台</button>
  `;
}

function renderScaleView() {
  const scaleNotes = getScaleNotes();
  const degreeLabels = getDegreeLabels();
  els.scaleTitle.textContent = `${noteName(state.root)} ${getModeLabel()}`;
  const scaleLead = document.getElementById("scaleLead");
  if (scaleLead) {
    scaleLead.textContent = uiText("theory.scaleLead");
  }
  els.scaleTones.innerHTML = scaleNotes
    .map((note, index) => {
      const degree = isBeginnerLevel() ? String(index + 1) : degreeLabels[index];
      return `<span class="tone-pill degree">${degree} ${noteName(note)}</span>`;
    })
    .join("");
  els.degreeTable.innerHTML = scaleNotes
    .map((note, index) => {
      const degree = degreeLabels[index];
      const displayDegree = isBeginnerLevel() ? String(index + 1) : degree;
      const hint = (NBL && NBL.degreeText(String(index + 1), levelKey())) || DEGREE_FUNCTION_HINTS[degree] || "色彩/经过";
      const chord = deriveDiatonicChord(index);
      return `
        <div class="degree-row">
          <strong>${displayDegree}</strong>
          <span>${noteName(note)}</span>
          <span>${chord} · ${escapeHtml(hint)}</span>
        </div>
      `;
    })
    .join("");
  refreshLanguage(scaleLead, els.scaleTones, els.degreeTable);
}

function renderIntervalTool() {
  if (!els.intervalNoteA) return;
  const spellings = [
    ["C", "C"], ["C#", "C♯"], ["Db", "D♭"], ["D", "D"], ["D#", "D♯"], ["Eb", "E♭"],
    ["E", "E"], ["F", "F"], ["F#", "F♯"], ["Gb", "G♭"], ["G", "G"], ["G#", "G♯"],
    ["Ab", "A♭"], ["A", "A"], ["A#", "A♯"], ["Bb", "B♭"], ["B", "B"],
  ];
  const options = spellings.map(([value, label]) => `<option value="${value}">${label}</option>`).join("");
  if (!els.intervalNoteA.innerHTML) {
    els.intervalNoteA.innerHTML = options;
    els.intervalNoteB.innerHTML = options;
    els.intervalNoteA.value = "C";
    els.intervalNoteB.value = "G";
  }
  const aName = els.intervalNoteA.value || "C";
  const bName = els.intervalNoteB.value || "G";
  const octB = Number(els.intervalOctaveB?.value || 4);
  const info = getIntervalInfo(aName, bName, { octA: 4, octB });
  const lv = intervalLevelText(info.code);
  const soundLabel = isEnglish()
    ? (isBeginnerLevel() ? "Sounds like" : isProLevel() ? "Sound and tendency" : "Sound")
    : (isBeginnerLevel() ? "听起来" : isProLevel() ? "音响与倾向" : "听感");
  const compoundLabel = info.degree > 7
    ? (isEnglish() ? "Compound interval (over an octave)" : "复合音程（跨八度）")
    : (isEnglish() ? "Simple interval" : "单音程");
  els.intervalResult.innerHTML = `
    <h4>${aName}4 → ${bName}${octB} ${levelBadge()}</h4>
    <p class="theory-lead">${escapeHtml(uiText("intervals.lead"))}</p>
    <ul>
      <li><strong>${isEnglish() ? "Interval" : "音程"}：</strong>${info.name} (${info.code}) · ${compoundLabel}</li>
      <li><strong>${isEnglish() ? "Semitones" : "半音数"}：</strong>${info.semitones}</li>
      <li><strong>${soundLabel}：</strong>${escapeHtml(lv.sound || info.text)}</li>
      <li><strong>${isEnglish() ? "How to use it" : "怎么用"}：</strong>${escapeHtml(lv.use || "")}</li>
    </ul>
  `;
  els.intervalReference.innerHTML = INTERVAL_REFERENCE.map(
    ([code, name, semitones, text]) => {
      const item = (NBL && NBL.intervalText(code, levelKey())) || { sound: text, use: "" };
      return `
        <article class="interval-item" data-interval-ref="${semitones}" data-interval-code="${code}" role="button" tabindex="0" title="${isEnglish() ? "Click to load this interval" : "点击载入这个音程"}">
          <strong>${code}</strong>
          <span>${isEnglish() ? EN_INTERVAL_NAMES[code] || name : name} · ${semitones} ${isEnglish() ? "semitones" : "半音"} · ${escapeHtml(item.sound)}</span>
          ${isBeginnerLevel() ? "" : `<small>${escapeHtml(item.use)}</small>`}
        </article>
      `;
    }
  ).join("");
  refreshLanguage(els.intervalResult, els.intervalReference);
}

function renderProgressionLibrary() {
  if (!els.progressionLibrary) return;
  els.progressionLibrary.innerHTML = PROGRESSION_PRESETS.map(
    (preset, index) => `
      <article class="progression-card drag-source" draggable="true" data-preset="${index}" data-drag-degree="${preset.degrees[0]}" role="button" tabindex="0" aria-label="载入进行：${escapeHtml(preset.title)}">
        <strong>${preset.title}</strong>
        <span>${preset.degrees.join(" - ")}</span>
        <p>${escapeHtml((NBL && NBL.progressionNote(index, levelKey())) || preset.note)}</p>
      </article>
    `
  ).join("");
  refreshLanguage(els.progressionLibrary);
}

function renderProgressionBuilder() {
  if (!els.progressionPalette) return;
  const paletteLabelEn = {
    I: "Tonic", i: "Minor tonic", ii7: "Pre-dominant", iii: "Mediant / tonic sub", iv: "Minor subdominant",
    IV: "Subdominant", V: "Dominant triad", V7: "Dominant", V7alt: "Altered dominant", "V7/ii": "Secondary dominant → ii",
    "V7/V": "Secondary dominant → V", vi: "Tonic substitute", "iiø7": "Minor pre-dominant", bII7: "Tritone sub",
    bIIImaj7: "Parallel-minor borrow", bVI: "Borrowed submediant", bVImaj7: "Borrowed colour", bVII: "Borrowed subtonic", bVII7: "Borrowed / swing",
  };
  els.progressionPalette.innerHTML = PROGRESSION_PALETTE.map(
    (item) => `
      <button class="palette-chord drag-source" draggable="true" data-drag-degree="${item.degree}" data-add-degree="${item.degree}" type="button">
        <strong>${item.degree}</strong>
        <span>${degreeToChordName(item.degree)} · ${isEnglish() ? paletteLabelEn[item.degree] || translateEnglishString(item.label) : item.label}</span>
      </button>
    `
  ).join("");
  els.progressionLane.innerHTML = state.progression.length
    ? state.progression.map((degree, index) => `
        <button class="lane-chord" data-remove-degree="${index}" type="button" title="${isEnglish() ? "Click to remove" : "点击移除"}">
          <strong>${degree}</strong>
          <span>${degreeToChordName(degree)} · ${isEnglish() ? "click to remove" : isBeginnerLevel() ? "点一下移除" : "点击移除"}</span>
        </button>
      `).join("")
    : `<div class="empty-state">${escapeHtml(uiText("progressions.emptyLane"))}</div>`;
  const analysis = analyzeProgression(state.progression);
  let levelSummary;
  if (isEnglish()) {
    if (analysis.empty) {
      levelSummary = `
        <p class="theory-lead">${escapeHtml(uiText("progressions.lead"))}</p>
        <ul>
          <li><strong>Status:</strong>No chords yet, so no score is shown (not 46, not 0).</li>
          <li><strong>Start with:</strong>I → vi → IV → V, or I → IV → V → I.</li>
          <li><strong>Next:</strong>Click a degree on the left, or drag it into the lane.</li>
        </ul>`;
    } else if (isBeginnerLevel()) {
      const feel = analysis.score >= 80 ? "very smooth, with a strong sense of coming home" : analysis.score >= 60 ? "mostly smooth, with one turn in the middle" : "surprising — good for a section that wants a twist";
      levelSummary = `
        <p class="theory-lead">${escapeHtml(uiText("progressions.lead"))}</p>
        <ul>
          <li><strong>Chords:</strong>${state.progression.map(degreeToChordName).join(" - ") || "no chords yet"}</li>
          <li><strong>Sound:</strong>${feel}.</li>
          <li><strong>Next:</strong>Try ${analysis.nextSuggestions.slice(0, 2).join(" or ") || "the tonic"}.</li>
        </ul>`;
    } else {
      levelSummary = `
        <ul>
          <li><strong>Function chain:</strong>${analysis.functions}</li>
          <li><strong>${isProLevel() ? "Four-part score" : "Overall score"}:</strong>${isProLevel() ? renderScoreLine(analysis.scores) : `${analysis.score}/100`}</li>
          <li><strong>Substitution:</strong>${translateEnglishString(analysis.suggestion)}</li>
          <li><strong>Next chords:</strong>${analysis.nextSuggestions.join(", ")}</li>
          <li><strong>Actual chords:</strong>${state.progression.map(degreeToChordName).join(" - ") || "not built yet"}</li>
        </ul>`;
    }
  } else {
    levelSummary = analysis.empty
      ? `
      <p class="theory-lead">${escapeHtml(uiText("progressions.lead"))}</p>
      <ul>
        <li><strong>进行状态：</strong>尚未建立和弦，所以不显示分数（不是 46 分，也不是 0 分）。</li>
        <li><strong>建议起手：</strong>I → vi → IV → V，或 I → IV → V → I。</li>
        <li><strong>下一步：</strong>从左侧素材点选级数，或直接拖进轨道。</li>
      </ul>
    `
      : isBeginnerLevel()
        ? (() => {
          const feel = analysis.score >= 80 ? "很顺、很有回家的感觉" : analysis.score >= 60 ? "大致顺，但中间会拐一下" : "走向比较意外，适合想要惊喜的段落";
          return `
          <p class="theory-lead">${escapeHtml(uiText("progressions.lead"))}</p>
          <ul>
            <li><strong>实际和弦：</strong>${state.progression.map(degreeToChordName).join(" - ") || "还没有和弦"}</li>
            <li><strong>听起来：</strong>${feel}。</li>
            <li><strong>下一步：</strong>可以试试接 ${analysis.nextSuggestions.slice(0, 2).join(" 或 ") || "主和弦"}。</li>
          </ul>
        `;
        })()
        : `
      <ul>
        <li><strong>功能链：</strong>${analysis.functions}</li>
        <li><strong>${isProLevel() ? "四维评分" : "综合评分"}：</strong>${isProLevel() ? renderScoreLine(analysis.scores) : `${analysis.score}/100`}</li>
        <li><strong>替代建议：</strong>${analysis.suggestion}</li>
        <li><strong>下一和弦建议：</strong>${analysis.nextSuggestions.join("、")}</li>
        <li><strong>实际和弦：</strong>${state.progression.map(degreeToChordName).join(" - ") || "尚未建立"}</li>
      </ul>
    `;
  }
  els.progressionAnalysis.innerHTML = `
    <h4>${isEnglish() ? (isBeginnerLevel() ? "How this progression feels" : "Functional analysis") : (isBeginnerLevel() ? "这条进行的感觉" : "功能进行分析")} ${levelBadge()}</h4>
    ${levelSummary}
    ${analysis.events.length ? `<div class="analysis-tags">${analysis.events.map((event) => `<span>${escapeHtml(isBeginnerLevel() ? plainTerm(event) : isEnglish() ? translateEnglishString(event) : event)}</span>`).join("")}</div>` : ""}
  `;
  refreshLanguage(els.progressionLane, els.progressionAnalysis);
}

function getModeStepFormula(mode) {
  const steps = [];
  for (let i = 1; i < mode.intervals.length; i += 1) {
    steps.push(mode.intervals[i] - mode.intervals[i - 1]);
  }
  steps.push(12 + mode.intervals[0] - mode.intervals[mode.intervals.length - 1]);
  return steps
    .map((step) => {
      if (step === 1) return "半";
      if (step === 2) return "全";
      return `${step} 半音`;
    })
    .join(" ");
}

function renderModes() {
  if (!els.modeGallery) return;
  const categories = [];
  MODE_DETAILS.forEach((mode) => {
    let group = categories.find((item) => item.category === mode.category);
    if (!group) {
      group = { category: mode.category, modes: [] };
      categories.push(group);
    }
    group.modes.push(mode);
  });
  els.modeGallery.innerHTML = categories
    .map((group) => `
      <div class="mode-group">
        <h4 class="mode-group-title">${group.category} <span>${group.modes.length}</span></h4>
        <div class="mode-group-cards">
          ${group.modes
        .map((mode) => {
          const notes = mode.intervals.map((step) => noteName(state.root + step)).join(" ");
          return `
                <article class="mode-card ${mode.id === state.selectedModeId ? "active" : ""}" data-mode-detail="${mode.id}">
                  <h4>${mode.label}</h4>
                  <p class="mode-card-notes">${notes}</p>
                  <p>${mode.feature}</p>
                </article>
              `;
        })
        .join("")}
        </div>
      </div>
    `)
    .join("");
  const selected = MODE_DETAILS.find((mode) => mode.id === state.selectedModeId) || MODE_DETAILS[0];
  els.modeDetail.innerHTML = `
    <h4>${selected.label}</h4>
    <p class="mode-detail-category">${selected.category}</p>
    <ul>
      <li><strong>音阶：</strong>${selected.intervals.map((step) => noteName(state.root + step)).join(" ")}</li>
      <li><strong>音程結構（半音數）：</strong>${selected.intervals.slice(1).map((step, i) => step - selected.intervals[i]).join("、")}（回到八度：${12 + selected.intervals[0] - selected.intervals[selected.intervals.length - 1]}）</li>
      <li><strong>全半音排列：</strong>${getModeStepFormula(selected)}</li>
      <li><strong>特点：</strong>${selected.feature}</li>
      <li><strong>范例进行：</strong>${selected.progression}</li>
      <li><strong>即兴提示：</strong>${selected.improv}</li>
    </ul>
  `;
}

function voiceSelectValue(rootPc, qualityId) {
  return `${mod(rootPc, 12)}|${qualityId}`;
}

function parseVoiceSelect(select, fallbackRoot, fallbackQuality) {
  const value = String(select && select.value ? select.value : "");
  const [pcRaw, qualityId] = value.split("|");
  const pc = Number(pcRaw);
  return {
    chord: chordById(qualityId || fallbackQuality),
    root: Number.isFinite(pc) ? mod(pc, 12) : mod(fallbackRoot, 12),
  };
}

function renderVoiceControls() {
  if (!els.voiceChordA) return;
  const root = state.root;
  const options = Array.from({ length: 12 }, (_, pc) => {
    const items = CHORD_QUALITY_LIBRARY.map((chord) => {
      const label = `${noteName(pc)}${CHORD_QUALITY_SUFFIX[chord.id] ?? chord.name}`;
      return `<option value="${voiceSelectValue(pc, chord.id)}">${label}</option>`;
    }).join("");
    return `<optgroup label="${noteName(pc)}">${items}</optgroup>`;
  }).join("");
  const defaultA = voiceSelectValue(root + 7, "7");
  const defaultB = voiceSelectValue(root, "maj7");
  const valueA = state.voiceAValue && state.voiceAValue.includes("|") ? state.voiceAValue : defaultA;
  const valueB = state.voiceBValue && state.voiceBValue.includes("|") ? state.voiceBValue : defaultB;
  els.voiceChordA.innerHTML = options;
  els.voiceChordB.innerHTML = options;
  els.voiceChordA.value = valueA;
  els.voiceChordB.value = valueB;
  if (!els.voiceChordA.value) els.voiceChordA.value = defaultA;
  if (!els.voiceChordB.value) els.voiceChordB.value = defaultB;
  state.voiceAValue = els.voiceChordA.value;
  state.voiceBValue = els.voiceChordB.value;
  document.querySelectorAll("[data-voice-example]").forEach((button) => {
    button.classList.toggle("active", button.dataset.voiceExample === state.voiceExample);
  });
  renderVoiceVisual();
}

function renderVoiceAdjusters(comparison) {
  if (!els.voiceAdjusters) return;
  normalizeVoiceAdjustments(comparison.moves.length);
  els.voiceAdjusters.innerHTML = comparison.moves
    .map((move, index) => `
      <div class="voice-adjuster" data-voice-row="${index}">
        <div class="voice-adjuster-name">
          <strong>聲部 ${index + 1}（V${index + 1}）</strong>
          <span>${midiToNoteName(move.from)} → ${midiToNoteName(move.to)}</span>
        </div>
        <label class="voice-adjuster-field">
          <span class="voice-field-label">手動偏移</span>
          <select data-voice-adjust="${index}" aria-label="聲部 ${index + 1} 手動偏移半音數">
            ${[-12, -7, -5, -2, -1, 0, 1, 2, 5, 7, 12].map((value) => `
              <option value="${value}" ${state.voiceAdjustments[index] === value ? "selected" : ""}>${value > 0 ? "+" : ""}${value} 半音</option>
            `).join("")}
          </select>
        </label>
      </div>
    `)
    .join("");
}

function renderVoiceVisual() {
  if (!els.voiceVisual) return;
  const selectionA = parseVoiceSelect(els.voiceChordA, state.root + 7, "7");
  const selectionB = parseVoiceSelect(els.voiceChordB, state.root, "maj7");
  const chordA = selectionA.chord;
  const chordB = selectionB.chord;
  if (!state.voiceVoicingB && state.voiceExample === "good" && state.voiceAdjustments.every((value) => value === 0)) {
    optimizeVoiceLeadingAdjustments(chordA, chordB, { rootA: selectionA.root, rootB: selectionB.root });
  }
  const comparison = compareVoiceLeading(chordA, chordB, {
    rootA: selectionA.root,
    rootB: selectionB.root,
    voicingB: state.voiceVoicingB,
  });
  renderVoiceAdjusters(comparison);
  const laneYs = [94, 174, 254, 334];
  const x1 = 170;
  const x2 = 760;
  const labelX1 = 96;
  const labelX2 = 806;
  const centerX = 465;
  const rows = comparison.moves.map((move, index) => {
    const y = laneYs[index] || laneYs.at(-1);
    const direction = move.distance > 0 ? "up" : move.distance < 0 ? "down" : "same";
    const bend = direction === "up" ? -18 : direction === "down" ? 18 : 0;
    const path = `M ${x1} ${y} C ${x1 + 165} ${y + bend}, ${x2 - 165} ${y + bend}, ${x2} ${y}`;
    const distanceLabel = move.distance > 0 ? `+${move.distance}` : `${move.distance}`;
    return `
      <line class="voice-guide" x1="76" y1="${y}" x2="844" y2="${y}"></line>
      <text class="voice-index" x="44" y="${y + 6}">V${index + 1}</text>
      <path class="voice-line ${direction}" d="${path}"></path>
      <circle class="voice-note source" cx="${x1}" cy="${y}" r="20"></circle>
      <circle class="voice-note target" cx="${x2}" cy="${y}" r="20"></circle>
      <text class="voice-label note-left" x="${labelX1}" y="${y + 6}">${midiToNoteName(move.from)}</text>
      <text class="voice-label note-right" x="${labelX2}" y="${y + 6}">${midiToNoteName(move.to)}</text>
      <rect class="voice-distance-pill" x="${centerX - 26}" y="${y - 16}" width="52" height="32" rx="16"></rect>
      <text class="voice-distance" x="${centerX}" y="${y + 6}">${distanceLabel}</text>
    `;
  }).join("");
  els.voiceVisual.innerHTML = `
    <defs>
      <linearGradient id="voiceGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#6366f1"></stop>
        <stop offset="100%" stop-color="#7c3aed"></stop>
      </linearGradient>
      <linearGradient id="voiceGoldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#f59e0b"></stop>
        <stop offset="100%" stop-color="#fb923c"></stop>
      </linearGradient>
      <marker id="arrowHead" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
        <path d="M0,0 L0,6 L9,3 z" fill="#7c3aed"></path>
      </marker>
    </defs>
    <rect class="voice-stage" x="24" y="24" width="872" height="372" rx="26"></rect>
    <text class="voice-title-left" x="${x1}" y="54">${chordDisplayFor(chordA, selectionA.root)}</text>
    <text class="voice-title-right" x="${x2}" y="54">${chordDisplayFor(chordB, selectionB.root)}</text>
    ${rows}
  `;
  const moves = comparison.moves;
  const check = comparison.check;
  const startName = chordDisplayFor(chordA, selectionA.root);
  const targetName = chordDisplayFor(chordB, selectionB.root);
  const commonMoves = moves.filter((move) => mod(move.from, 12) === mod(move.to, 12));
  const commonNames = [...new Set(commonMoves.map((move) => midiToNoteName(move.from)))];
  const targetPcs = [...chordPitchClassSet(chordB, selectionB.root)];
  const targetToneNames = targetPcs.map((pc) => noteName(pc, state.useFlats));
  const coveredPcs = new Set(moves.map((move) => mod(move.to, 12)));
  const missingPcs = targetPcs.filter((pc) => !coveredPcs.has(pc));
  const outside = (check.outside || []).map((move) => ({
    voice: move.voiceIndex + 1,
    note: midiToNoteName(move.to),
  }));
  const biggestIndex = moves.reduce((best, move, index) => (Math.abs(move.distance) > Math.abs(moves[best].distance) ? index : best), 0);
  const biggest = moves[biggestIndex] || { from: 60, to: 60, distance: 0 };
  const maxMove = Math.abs(biggest.distance);
  const stepwiseCount = moves.filter((move) => Math.abs(move.distance) <= 2).length;
  const leadingMove = moves.find(
    (move) => mod(move.from, 12) === mod(selectionB.root + 11, 12) && mod(move.to, 12) === mod(selectionB.root, 12)
  );
  const parallelIssue = check.severe.find((item) => item.includes("平行"));
  const verdict = outside.length || parallelIssue || check.severe.length ? "bad" : check.issues.length || missingPcs.length || check.rating < 80 ? "warn" : "good";
  const leadingText = leadingMove
    ? `導音 ${midiToNoteName(leadingMove.from)} → ${midiToNoteName(leadingMove.to)}`
    : "";
  let summary = (() => {
    if (isBeginnerLevel()) {
      if (verdict === "good") {
        return `這組 ${startName} → ${targetName} 聽起來很順：${commonNames.length ? `四個聲部一起保留了 ${commonNames.join("、")}，` : ""}最大移動只有 ${maxMove} 半音，沒有突然的大跳。`;
      }
      if (verdict === "warn") {
        return `這組 ${startName} → ${targetName} 大致好聽，還有 ${Math.max(1, check.issues.length + missingPcs.length)} 個地方可以更省力；先照下面第一個建議調整，再按「對比試聽」聽一次。`;
      }
      if (outside.length) {
        return `有聲部停在 ${targetName} 以外的音；先把它移回 ${targetToneNames.join("、")}，聲音會馬上變乾淨。`;
      }
      if (parallelIssue) {
        return "有兩個聲部一起平著走到五度或八度，聲音會突然變空；先照下面建議把其中一個聲部換方向。";
      }
      return `有 ${check.severe.length} 個地方需要修正；先處理下面標紅的建議，再按「對比試聽」。`;
    }
    if (isProLevel()) {
      const guide = leadingMove ? `${midiToNoteName(leadingMove.from)}→${midiToNoteName(leadingMove.to)}` : "";
      if (verdict === "good") {
        return `Voice-leading ${check.rating}/100｜max motion ${maxMove} semitones；common tones ${commonNames.length ? commonNames.join("、") : "none"}${guide ? `；guide tone ${guide} resolved` : ""}；no parallel/hidden perfect intervals。`;
      }
      if (verdict === "warn") {
        const firstIssue = check.issues[0] || (missingPcs.length ? `missing target tones ${missingPcs.map((pc) => noteName(pc)).join("/")}` : "motion can be smaller");
        return `Voice-leading ${check.rating}/100｜max motion ${maxMove} semitones；${firstIssue}；先處理再比較評分。`;
      }
      if (outside.length) {
        return `target-membership errors：${outside.map((item) => `V${item.voice} ${item.note}`).join("、")} 不屬於 ${targetName}；先修正再評估 voice-leading。`;
      }
      return `${parallelIssue || "severe voice-leading issue"}；先修正規則問題再比較評分。`;
    }
    if (verdict === "good") {
      return `最大移動 ${maxMove} 半音${commonNames.length ? `，共同音 ${commonNames.join("、")} 保持不動` : ""}${leadingText ? `；${leadingText} 依半音傾向解決` : ""}，沒有平行五／八度，功能轉換清楚。`;
    }
    if (verdict === "warn") {
      const firstIssue = check.issues[0] || (missingPcs.length ? `目標和弦的 ${missingPcs.map((pc) => noteName(pc)).join("、")} 還沒有聲部負責` : "聲部移動可以再縮小");
      return `功能方向合理，但還有 ${Math.max(1, check.issues.length + missingPcs.length)} 個可改進點：${firstIssue}`;
    }
    if (outside.length) {
      return `有 ${outside.length} 個目標音不屬於 ${targetName}；先修正目標音，再評估平滑度。`;
    }
    if (parallelIssue) {
      return `${parallelIssue}先修正平行五／八度，再評估平滑度。`;
    }
    return `有 ${check.severe.length} 個規則問題需要修正；先處理標紅項目。`;
  })();
  const tips = [];
  if (outside.length) {
    tips.push({
      tone: "bad",
      title: `先修正 ${outside.length} 個目標音`,
      text: `${outside.map((item) => `V${item.voice} 的 ${item.note}`).join("、")} 不屬於 ${targetName}；請移到 ${targetToneNames.join("、")}。`,
    });
  } else if (commonNames.length) {
    tips.push({
      tone: "good",
      title: "保留共同音",
      text: `${commonNames.join("、")} 在轉換中保持不動，是這組連接最穩定的地方。${isBeginnerLevel() ? "" : "共同音讓功能轉換保持穩定，內聲部也不必移動。"}`,
    });
  } else {
    tips.push({
      tone: "good",
      title: "聲部都有目標音",
      text: `四個聲部都落在 ${targetName} 的和弦音上；沒有共同音時，讓每個聲部走最近的一格。`,
    });
  }
  if (leadingMove) {
    tips.push({
      tone: "good",
      title: isBeginnerLevel() ? "帶路的音已回家" : "導音已解決",
      text: isBeginnerLevel()
        ? `帶路的音 ${midiToNoteName(leadingMove.from)} 上行到 ${midiToNoteName(leadingMove.to)}，照著屬到主的方向回家了。`
        : `導音 ${midiToNoteName(leadingMove.from)} 依半音傾向解決到 ${midiToNoteName(leadingMove.to)}，這是屬和聲推動到主和弦的關鍵。`,
    });
  } else if (maxMove > 7) {
    tips.push({
      tone: "warn",
      title: "把大跳改小",
      text: `V${biggestIndex + 1} 從 ${midiToNoteName(biggest.from)} 到 ${midiToNoteName(biggest.to)} 移動 ${maxMove} 半音；可試轉位或保留共同音。`,
    });
  } else if (stepwiseCount >= Math.max(2, moves.length - 1)) {
    tips.push({
      tone: "good",
      title: "以級進為主",
      text: `四個聲部中有 ${stepwiseCount} 個只走 1–2 半音，線條聽起來很順。`,
    });
  } else {
    tips.push({
      tone: "warn",
      title: "讓內聲部級進",
      text: `目前有 ${moves.length - stepwiseCount} 個聲部走超過 2 半音；先讓內聲部級進，外聲部再跳。`,
    });
  }
  if (parallelIssue) {
    tips.push({
      tone: "bad",
      title: "平行五／八度",
      text: isBeginnerLevel()
        ? "有兩個聲部一起往同方向走到五度或八度，聲音會突然變空；把其中一個聲部換方向或換音就會改善。"
        : parallelIssue,
    });
  } else if (missingPcs.length) {
    tips.push({
      tone: "warn",
      title: "補齊和弦音",
      text: `${targetName} 的 ${missingPcs.map((pc) => noteName(pc, state.useFlats)).join("、")} 目前沒有聲部負責，可把一個內聲部移過去。`,
    });
  } else {
    tips.push({
      tone: "good",
      title: "和弦音齊全",
      text: `${targetName} 的 ${targetToneNames.join("、")} 都至少由一個聲部負責。`,
    });
  }
  if (isEnglish()) {
    if (verdict === "good") {
      summary = isBeginnerLevel()
        ? `${startName} → ${targetName} sounds smooth: ${commonNames.length ? `the voices keep ${commonNames.join(", ")} in common, ` : ""}and the largest move is only ${maxMove} semitones, with no sudden leap.`
        : `Maximum motion ${maxMove} semitones${commonNames.length ? `; common tones ${commonNames.join(", ")}` : ""}${leadingText ? `; ${leadingText} resolves upward` : ""}. No parallel fifths or octaves.`;
    } else if (verdict === "warn") {
      summary = isBeginnerLevel()
        ? `${startName} → ${targetName} mostly works; there are ${Math.max(1, check.issues.length + missingPcs.length)} places you can make easier. Try the first suggestion, then hit Compare.`
        : `The function is clear, but ${Math.max(1, check.issues.length + missingPcs.length)} points can improve: ${check.issues[0] || (missingPcs.length ? `missing target tones ${missingPcs.map((pc) => noteName(pc)).join(", ")}` : "reduce the largest motion")}`;
    } else if (outside.length) {
      summary = `${outside.length} target notes fall outside ${targetName} (${outside.map((item) => `V${item.voice} ${item.note}`).join(", ")}); fix those first, then judge smoothness.`;
    } else {
      summary = `${parallelIssue || "A voice-leading rule is broken"} Fix the red item first, then compare the score.`;
    }
    const englishTips = [];
    if (outside.length) {
      englishTips.push({ tone: "bad", title: `Fix ${outside.length} target notes`, text: `${outside.map((item) => `V${item.voice} ${item.note}`).join(", ")} are outside ${targetName}; move them to ${targetToneNames.join(", ")}.` });
    } else if (commonNames.length) {
      englishTips.push({ tone: "good", title: "Keep the common tones", text: `${commonNames.join(", ")} stay put through the change; that is what makes this connection stable.` });
    } else {
      englishTips.push({ tone: "good", title: "Every voice has a target", text: `All four voices land on chord tones of ${targetName}; when there are no common tones, move each voice by the smallest step.` });
    }
    if (leadingMove) {
      englishTips.push({ tone: "good", title: "Guide tone resolved", text: `The leading tone ${midiToNoteName(leadingMove.from)} rises to ${midiToNoteName(leadingMove.to)}, exactly the pull a dominant wants.` });
    } else if (maxMove > 7) {
      englishTips.push({ tone: "warn", title: "Reduce the leap", text: `V${biggestIndex + 1} moves ${midiToNoteName(biggest.from)} → ${midiToNoteName(biggest.to)} (${maxMove} semitones); try an inversion or keep a common tone.` });
    } else {
      englishTips.push({ tone: "good", title: "Mostly stepwise", text: `${stepwiseCount} of 4 voices move only 1–2 semitones, so the line stays smooth.` });
    }
    if (parallelIssue) {
      englishTips.push({ tone: "bad", title: "Parallel fifths/octaves", text: "Two voices move in the same direction into a fifth or octave; change one voice's direction or note." });
    } else if (missingPcs.length) {
      englishTips.push({ tone: "warn", title: "Complete the chord", text: `${missingPcs.map((pc) => noteName(pc)).join(", ")} of ${targetName} has no voice yet; move an inner voice there.` });
    } else {
      englishTips.push({ tone: "good", title: "All chord tones covered", text: `${targetToneNames.join(", ")} of ${targetName} are each covered by at least one voice.` });
    }
    tips.length = 0;
    tips.push(...englishTips.slice(0, 3));
  }
  const verdictLabel = isEnglish()
    ? (verdict === "good" ? "Pass · Smooth" : verdict === "warn" ? "Suggestion · Refine" : "Fix · Needs work")
    : (verdict === "good" ? "通過 · 銜接流暢" : verdict === "warn" ? "建議 · 可再優化" : "待修正 · 需調整");
  const scoreCaption = isEnglish()
    ? (isBeginnerLevel() ? "smoothness" : isProLevel() ? "Voice-leading score" : "voice-leading score")
    : (isBeginnerLevel() ? "聽起來的順暢度" : isProLevel() ? "Voice-leading score" : "聲部平滑分數");
  const lead = isEnglish()
    ? (isBeginnerLevel()
      ? "Think of the four voices as four melodies: hold if you can, and when you move, take the smallest step."
      : isProLevel()
        ? "SATB voice-leading audit: target membership, 3/7 guide-tone resolution, parallel and hidden perfect intervals, voice crossing."
        : "Check common tones and the leading tone first, then the largest move, whether all target tones are present, and parallel fifths/octaves.")
    : isBeginnerLevel()
      ? "把四個聲部想成四條旋律：能不動就不動，要動就走最近的一格。"
      : isProLevel()
        ? "SATB voice-leading audit：目標音正確性、3/7 導向音解決、平行與隱伏五八度、聲部交越。"
        : "先看共同音與導音，再看最大移動、目標音是否齊全，以及平行五／八度。";
  const footnote = isEnglish()
    ? "The score only measures voice motion and target-note correctness, not whether the chord choice itself is musically interesting."
    : isBeginnerLevel()
      ? "分數只看四個聲部走得順不順；和弦選得好不好，會再由功能和聲另外評估。"
      : isProLevel()
        ? "評分包含 target-chord membership、voice motion、common tones 與 parallel/hidden perfect intervals。"
        : "分數綜合目標音正確性、最大移動、共同音與平行五／八度，不代表和弦選擇的藝術評價。";
  els.voiceWarnings.innerHTML = `
    <div class="voice-result ${verdict}">
      <p class="voice-lead">${escapeHtml(lead)}</p>
      <div class="voice-result-head">
        <div class="voice-verdict">
          <span class="voice-verdict-pill ${verdict}">${verdictLabel}</span>
          <p class="voice-verdict-summary">${escapeHtml(summary)}</p>
        </div>
        <div class="voice-score" role="status" aria-label="聲部評分 ${check.rating} 分，滿分 100">
          <strong>${check.rating}</strong><span>/100</span>
          <small>${scoreCaption}</small>
        </div>
      </div>
      <ul class="voice-suggestions">
        ${tips.slice(0, 3).map((tip) => `
          <li class="voice-tip ${tip.tone}">
            <span class="voice-tip-dot" aria-hidden="true"></span>
            <div>
              <strong>${escapeHtml(isBeginnerLevel() ? plainTerm(tip.title) : tip.title)}</strong>
              <p>${escapeHtml(isBeginnerLevel() ? plainTerm(tip.text) : tip.text)}</p>
            </div>
          </li>
        `).join("")}
      </ul>
      <p class="voice-footnote">${escapeHtml(footnote)}</p>
    </div>
  `;
  refreshLanguage(els.voiceWarnings);
}

function renderPhraseGuide() {
  if (!els.phraseGuide) return;
  const chord = getSelectedChord();
  const suggestions = {
    jazz: `先抓 ${chord.name} 的三音与七音，再用 ${getChordScaleRecommendation(chord).scale} 连接到目标和弦。`,
    classical: "以动机发展和声部进行为主，优先考虑邻接、经过与挂留。",
    pop: "先保持旋律可唱，再用 I-V-vi-IV 或同类循环撑住整体。",
  };
  els.phraseGuide.innerHTML = `
    <h4>创作引导</h4>
    <ul>
      <li><strong>当前和弦：</strong>${getChordDisplayName(chord)}</li>
      <li><strong>发展建议：</strong>${suggestions[state.styleMode] || suggestions.jazz}</li>
      <li><strong>非和弦音：</strong>可用经过音、辅助音、挂留音与邻音增加线性流动。</li>
    </ul>
  `;
}

function renderVoiceCheck() {
  if (!els.voiceCheck) return;
  const lines = [
    els.rightHandInput.value.trim(),
    els.leftHandInput.value.trim(),
  ].filter(Boolean);
  const pairs = lines.flatMap((line) => line.split("|").map((part) => part.trim()).filter(Boolean));
  const bad = [];
  for (let i = 0; i < pairs.length - 1; i++) {
    const current = pairs[i].split(/\s+/).map((note) => parseNoteToken(note)).filter((n) => n !== null);
    const next = pairs[i + 1].split(/\s+/).map((note) => parseNoteToken(note)).filter((n) => n !== null);
    if (!current.length || !next.length) continue;
    if (current.length >= 2 && next.length >= 2) {
      const currentInterval = mod(current[1] - current[0], 12);
      const nextInterval = mod(next[1] - next[0], 12);
      if ((currentInterval === 7 && nextInterval === 7) || (currentInterval === 0 && nextInterval === 0)) {
        bad.push(`第 ${i + 1} 组可能有平行五度/八度。`);
      }
    }
  }
  els.voiceCheck.innerHTML = `
    <h4>声部检查 ${levelBadge()}</h4>
    <p>${bad.length ? escapeHtml(bad.map((item) => (isBeginnerLevel() ? plainTerm(item) : item)).join(" ")) : (isBeginnerLevel() ? "暂时没有听到明显的撞音；可以继续用分解和弦检查。" : "暂未发现明显平行五度/八度；可继续用分解和弦检查。")}</p>
  `;
  refreshLanguage(els.voiceCheck);
}

function updateVoiceExampleState(example) {
  state.voiceExample = example;
  const root = state.root;
  state.voiceAValue = voiceSelectValue(root + 7, "7");
  state.voiceBValue = voiceSelectValue(root, "maj7");
  state.voiceVoicingB = null;
  if (example === "bad") {
    state.voiceAdjustments = [7, -5, 7, -5];
  } else {
    state.voiceAdjustments = [0, 0, 0, 0];
  }
  renderVoiceControls();
  renderVoiceVisual();
  persist();
}

function renderQuiz() {
  if (!state.quiz.answer) nextQuiz();
  const answeredCount = state.quiz.answered ? state.quiz.total : Math.max(0, state.quiz.total - 1);
  els.quizScore.textContent = `${state.quiz.correct} / ${answeredCount}`;
  document.querySelectorAll("[data-quiz-grade]").forEach((tab) => {
    tab.classList.toggle("active", Number(tab.dataset.quizGrade) === state.quizGrade);
  });
  const gradeBadge =
    state.quiz.type === "abrsm"
      ? `<span class="quiz-badge">${isEnglish() ? `ABRSM Grade ${state.quiz.grade}` : `ABRSM ${state.quiz.grade} 級`}</span>`
      : `<span class="quiz-badge">${isEnglish() ? "Mixed ear training" : "綜合聽辨"}</span>`;
  const questionTitle = isEnglish()
    ? (state.quiz.type === "chord" ? "Which chord is this?" : state.quiz.type === "interval" ? "Which interval is this?" : "Theory multiple choice")
    : state.quiz.type === "chord"
      ? "這是哪個和弦？"
      : state.quiz.type === "interval"
        ? "這是哪個音程？"
        : "樂理選擇題";
  els.quizPrompt.innerHTML = `<h4>${gradeBadge}${questionTitle}</h4><p>${state.quiz.prompt}</p>`;
  els.quizOptions.innerHTML = state.quiz.options
    .map((option, index) => {
      const classes = ["quiz-option"];
      if (state.quiz.answered) {
        classes.push("locked");
        if (option === state.quiz.answer) classes.push("correct");
        if (index === state.quiz.selectedIndex && option !== state.quiz.answer) classes.push("wrong");
      }
      return `
        <button class="${classes.join(" ")}" data-quiz-option="${index}" type="button" ${state.quiz.answered ? "disabled" : ""}>${option}</button>
      `;
    })
    .join("");
  if (!state.quiz.answered) {
    els.quizNotes.innerHTML = isEnglish()
      ? `<h4>Before you answer</h4><p>${state.quiz.preHint || "Read what the question asks—chord, interval or degree—then compare the options."}</p><p class="quiz-hint-note">No answer hints before you choose; the explanation appears after you answer.</p>`
      : `<h4>作答提示</h4><p>${state.quiz.preHint || "先看清楚題目問的是和弦、音程還是級數，再從選項中判斷。"}</p><p class="quiz-hint-note">作答前不顯示答案提示；選答後才會出現解析。</p>`;
  }
}

function makeChordQuestion() {
  const chord = CHORD_QUALITY_LIBRARY[Math.floor(Math.random() * CHORD_QUALITY_LIBRARY.length)];
  const correct = `${noteName(state.root)}${chord.name}`;
  const wrongs = CHORD_QUALITY_LIBRARY.filter((item) => item.id !== chord.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((item) => `${noteName(state.root)}${item.name}`);
  return {
    type: "chord",
    prompt: isEnglish()
      ? `${getChordNoteNames(chord).join(", ")} — which chord do these notes make?`
      : isBeginnerLevel()
        ? `${getChordNoteNames(chord).join("、")}，这几个音叠起来最像哪种和弦？`
        : `${getChordNoteNames(chord).join("、")}，这些音组成哪一个和弦？`,
    options: [correct, ...wrongs].sort(() => Math.random() - 0.5),
    answer: correct,
    preHint: isEnglish() ? "Find the root first, then check the 3rd and 7th; extensions (9, 11, 13) usually don't change the basic name." : "先找出根音，再看三音与七音；延伸音（9、11、13）通常不改变和弦的基本名称。",
    hint: isEnglish() ? `${getChordDisplayName(chord)}: ${getChordNoteNames(chord).join(", ")}. ${translateEnglishString(chord.theory)}` : `${getChordDisplayName(chord)}：${getChordNoteNames(chord).join("、")}。${chord.theory}`,
  };
}

function makeIntervalQuestion() {
  const interval = INTERVAL_REFERENCE[Math.floor(Math.random() * (INTERVAL_REFERENCE.length - 1))];
  const a = NOTE_NAMES.sharp[Math.floor(Math.random() * 12)];
  const b = NOTE_NAMES.sharp[(NOTE_NAMES.sharp.indexOf(a) + interval[2]) % 12];
  const answer = interval[1];
  const wrongs = INTERVAL_REFERENCE.filter((item) => item[1] !== interval[1])
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((item) => item[1]);
  return {
    type: "interval",
    prompt: `${a} → ${b}`,
    options: [answer, ...wrongs].sort(() => Math.random() - 0.5),
    answer,
    preHint: isEnglish() ? "Count the semitones first, then decide the number and quality; major/minor and perfect intervals use different names." : "先數半音數，再判斷是幾度與什麼性質；大小音程與純音程的稱呼不同。",
    hint: isEnglish() ? `The answer is ${interval[0]} ${interval[1]}: ${interval[3]}` : `答案是 ${interval[0]} ${interval[1]}：${interval[3]}`,
  };
}

function makeAbrsmQuestion(grade) {
  const pool = ABRSM_QUESTION_BANK.filter((item) => item.grade === grade);
  const picked = pool[Math.floor(Math.random() * pool.length)];
  return {
    type: "abrsm",
    prompt: picked.prompt,
    options: [...picked.options].sort(() => Math.random() - 0.5),
    answer: picked.answer,
    preHint: "先確認題目問的是調號、級數、和弦性質還是終止式，再排除明顯不合的選項。",
    hint: picked.hint,
    staffMidis: picked.staffMidis,
  };
}

function nextQuiz() {
  const total = state.quiz.total || 0;
  const correct = state.quiz.correct || 0;
  let question;
  if (state.quizGrade > 0) {
    question = makeAbrsmQuestion(state.quizGrade);
  } else if (Math.random() > 0.45) {
    question = makeChordQuestion();
  } else {
    question = makeIntervalQuestion();
  }
  state.quiz = {
    ...question,
    total: total + 1,
    correct,
    selectedIndex: null,
    answered: false,
    grade: state.quizGrade,
  };
}

function answerQuiz(index) {
  if (state.quiz.answered) return;
  const chosen = state.quiz.options[index];
  const isCorrect = chosen === state.quiz.answer;
  state.quiz.answered = true;
  state.quiz.selectedIndex = index;
  if (isCorrect) state.quiz.correct += 1;
  renderQuiz();
  els.quizNotes.innerHTML = `
    <h4>${isCorrect ? "答對了！" : "再想一下"}</h4>
    <p><strong>正確答案：</strong>${state.quiz.answer}。</p>
    <p>${state.quiz.hint}</p>
    <p class="quiz-hint-note">${isCorrect ? "稍候自動跳往下一題……" : "請記住答案，稍候自動跳往下一題……"}</p>
  `;
  els.quizScore.textContent = `${state.quiz.correct} / ${state.quiz.total}`;
  clearTimeout(state.quizTimer);
  state.quizTimer = setTimeout(() => {
    advanceQuiz();
  }, isCorrect ? 1300 : 2800);
}

function advanceQuiz() {
  clearTimeout(state.quizTimer);
  nextQuiz();
  renderQuiz();
}

function switchQuizGrade(grade) {
  state.quizGrade = grade;
  state.quiz.answer = "";
  clearTimeout(state.quizTimer);
  nextQuiz();
  renderQuiz();
  persist();
}

function deriveDiatonicChord(index) {
  const degreeLabels = getDegreeLabels();
  const mode = state.mode;
  const scale = SCALE_LIBRARY[mode] || SCALE_LIBRARY.major;
  const rootNote = noteName(mod(state.root + scale[index], 12));
  const patterns = {
    major: ["maj", "min", "min", "maj", "maj", "min", "dim"],
    minor: ["min", "dim", "maj", "min", "min", "maj", "maj"],
    harmonicMinor: ["min", "dim", "aug", "min", "maj", "maj", "dim"],
    melodicMinor: ["min", "min", "aug", "maj", "maj", "dim", "dim"],
    dorian: ["min", "min", "maj", "maj", "min", "dim", "maj"],
    mixolydian: ["maj", "min", "dim", "maj", "min", "min", "maj"],
  };
  const pattern = patterns[mode] || patterns.major;
  const quality = pattern[index];
  return `${rootNote}${quality === "maj" ? "" : quality === "min" ? "m" : quality === "dim" ? "dim" : quality === "aug" ? "aug" : quality}`;
}

function renderKnowledge() {
  const cards = [
    { key: "classical", title: isEnglish() ? "Classical piano harmony" : "古典钢琴和声" },
    { key: "jazz", title: isEnglish() ? "Jazz guitar harmony" : "爵士吉他和声" },
    { key: "modes", title: isEnglish() ? "Mode training" : "调式训练" },
    { key: "arrangement", title: isEnglish() ? "Arranging habits" : "编配习惯" },
  ];
  els.knowledgeGrid.innerHTML = cards
    .map((card) => {
      const content = (NBL && NBL.knowledgeText(card.key, levelKey())) || { body: "", points: [] };
      return `
        <article class="knowledge-card">
          <h4>${card.title}</h4>
          <p>${escapeHtml(content.body)}</p>
          <ul>${(content.points || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </article>
      `;
    })
    .join("");
  refreshLanguage(els.knowledgeGrid);
  renderAbrsmKnowledge();
  renderTheoryHistory();
}

function renderAbrsmKnowledge() {
  if (!els.abrsmKnowledgePanel) return;
  document.querySelectorAll("[data-abrsm-grade]").forEach((tab) => {
    tab.classList.toggle("active", Number(tab.dataset.abrsmGrade) === state.abrsmGrade);
  });
  const gradeData = ABRSM_KNOWLEDGE.find((item) => item.grade === state.abrsmGrade) || ABRSM_KNOWLEDGE[0];
  els.abrsmKnowledgePanel.innerHTML = `
    <div class="abrsm-grade-head">
      <h4>${gradeData.title}</h4>
      <p class="abrsm-grade-tip">想驗證學習成果？可到「測驗模式」選擇 ABRSM ${gradeData.grade} 級題庫。</p>
    </div>
    <div class="abrsm-topic-grid">
      ${gradeData.topics
      .map(
        (topic) => `
            <article class="abrsm-topic">
              <h4>${topic.title}</h4>
              <ul>${topic.points.map((point) => `<li>${point}</li>`).join("")}</ul>
            </article>
          `
      )
      .join("")}
    </div>
  `;
}

function renderTheoryHistory() {
  if (!els.theoryHistoryTimeline) return;
  const intro = NBL ? NBL.historyIntro(levelKey()) : "";
  els.theoryHistoryTimeline.innerHTML = `
    <p class="history-intro">${escapeHtml(intro)}</p>
    ${THEORY_HISTORY.map(
    (item) => `
      <div class="history-item">
        <div class="history-dot"></div>
        <div class="history-body">
          <p class="history-era">${item.era}</p>
          <h4>${item.title}</h4>
          <p>${item.body}</p>
        </div>
      </div>
    `
  ).join("")}
  `;
  refreshLanguage(els.theoryHistoryTimeline);
}

function renderPhraseFilters() {
  const styles = ["all", ...new Set(PHRASE_LIBRARY.map((item) => item.style))];
  els.phraseFilters.innerHTML = styles
    .map((style) => {
      const active = state.phraseStyle === style;
      return `<button class="segment ${active ? "active" : ""}" data-phrase-style="${style}" type="button">${style === "all" ? "全部乐句" : style}</button>`;
    })
    .join("");
}

function renderPhraseLibrary() {
  const styleFilter = state.phraseStyle;
  const items = PHRASE_LIBRARY.filter((item) => styleFilter === "all" || item.style === styleFilter);
  els.phraseList.innerHTML = items
    .map(
      (item) => `
        <article class="phrase-card">
          <div class="phrase-meta">
            <span class="tag">${item.style}</span>
            <span class="tag">${escapeHtml(item.progression)}</span>
          </div>
          <h4>${escapeHtml(item.title)}</h4>
          <code>${escapeHtml(item.notes)}</code>
          <p>${escapeHtml(item.description)}</p>
          <button class="ghost-button" data-play-phrase="${escapeHtml(item.notes)}" type="button">播放</button>
        </article>
      `
    )
    .join("");
}

function renderCustomPhrases() {
  if (!state.customPhrases.length) {
    els.customPhraseList.innerHTML = '<div class="empty-state">你创建的乐句会出现在这里。</div>';
    return;
  }
  els.customPhraseList.innerHTML = state.customPhrases
    .map(
      (item) => `
        <article class="custom-item">
          <h4>${escapeHtml(item.title)}</h4>
          <p>${escapeHtml(item.style)} · ${escapeHtml(item.progression || "未写进行")}</p>
          <p>${escapeHtml(item.notes)}</p>
          <button class="ghost-button" data-play-custom-phrase="${escapeHtml(item.notes)}" type="button">播放</button>
        </article>
      `
    )
    .join("");
}

function syncScoreStructureSelectors() {
  const ts = document.getElementById("scoreTimeSig");
  const ks = document.getElementById("scoreKeySig");
  const bpm = document.getElementById("scoreBpm");
  const rep = document.getElementById("scoreRepeatSelect");
  const tun = document.getElementById("tabTuningSelect");
  const capo = document.getElementById("tabCapoSelect");
  const pos = document.getElementById("tabChordPosition");
  const compact = document.getElementById("tabCompactToggle");
  if (ts) ts.value = state.scoreTimeSig || "4/4";
  if (ks) ks.value = state.scoreKeySig || "C";
  if (bpm) bpm.value = String(state.scoreBpm || 100);
  if (rep) rep.value = state.scoreRepeat || "none";
  if (tun) tun.value = state.tabTuning || "standard";
  if (capo) capo.value = String(state.tabCapo || 0);
  if (pos) pos.value = String(state.tabChordPosition || 0);
  if (compact) compact.checked = !!state.tabCompact;
}

function renderTabEditor() {
  state.tabGrid = normalizeTabGrid(state.tabGrid, state.tabBeats);
  state.tabDurations = normalizeTabDurations(state.tabDurations, state.tabBeats);
  const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
  const stringsHighToLow = [...tuning.names].reverse();
  const bpmCount = getBeatsPerMeasure();
  const totalMeasures = Math.max(1, Math.ceil(state.tabBeats / bpmCount));

  const filterSelect = document.getElementById("scoreMeasureFilter");
  if (filterSelect) {
    const prevVal = state.scoreMeasureFilter || "all";
    filterSelect.innerHTML = `<option value="all">${isEnglish() ? `Show all bars (${totalMeasures})` : `显示全部小节 (${totalMeasures} 小节)`}</option>` +
      Array.from({ length: totalMeasures }, (_, m) => `<option value="${m}">${isEnglish() ? `Bar ${m + 1} only (M${m + 1})` : `仅看第 ${m + 1} 小节 (M${m + 1})`}</option>`).join("");
    filterSelect.value = prevVal !== "all" && Number(prevVal) >= totalMeasures ? "all" : prevVal;
    state.scoreMeasureFilter = filterSelect.value;
  }

  const measuresHtml = [];
  for (let m = 0; m < totalMeasures; m++) {
    if (state.scoreMeasureFilter !== "all" && Number(state.scoreMeasureFilter) !== m) continue;
    const startCol = m * bpmCount;
    const endCol = Math.min(state.tabBeats, startCol + bpmCount);
    const colsInMeasure = endCol - startCol;
    if (colsInMeasure <= 0) continue;

    const durCells = Array.from({ length: colsInMeasure }, (_, idx) => {
      const col = startCol + idx;
      const dCode = state.tabDurations[col] || "q";
      const spec = DURATION_SPECS[dCode] || DURATION_SPECS.q;
      const isCur = col === state.tabCursor;
      return `<button type="button" class="tab-dur-badge ${isCur ? "active-col" : ""}" data-dur-col="${col}" title="第 ${col + 1} 拍时值：${spec.label}（点击切换）">${spec.symbol}</button>`;
    }).join("");

    const rowsHtml = stringsHighToLow.map((sName, rowIndex) => {
      const cells = Array.from({ length: colsInMeasure }, (_, idx) => {
        const col = startCol + idx;
        const val = state.tabGrid[rowIndex]?.[col] || "";
        return `<input data-row="${rowIndex}" data-col="${col}" maxlength="8" placeholder="-" aria-label="${sName} 弦第 ${col + 1} 拍" value="${escapeHtml(val)}" />`;
      }).join("");
      return `<div class="tab-measure-row" style="--m-beats:${colsInMeasure}"><span>${sName}</span>${cells}</div>`;
    }).join("");

    const repeatBadge = state.scoreRepeat === "repeat"
      ? (m === 0 ? "𝄆 " : "") + (m === totalMeasures - 1 ? " 𝄇" : "")
      : "";

    measuresHtml.push(`
      <div class="tab-measure-box">
        <div class="tab-measure-head">
          <span>${isEnglish() ? `Bar ${m + 1} (M${m + 1})` : `第 ${m + 1} 小节 (M${m + 1})`}</span>
          <span>${state.scoreTimeSig}</span>
        </div>
        <div class="tab-dur-row" style="--m-beats:${colsInMeasure}">
          <span>拍</span>${durCells}
        </div>
        ${rowsHtml}
      </div>
    `);
  }

  els.tabEditor.innerHTML = `<div class="tab-measures-wrap ${state.tabCompact ? "compact-wrap" : ""}">${measuresHtml.join("")}</div>`;
}

function serializeTabGrid(grid = state.tabGrid, beats = state.tabBeats) {
  const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
  const strings = [...tuning.names].reverse();
  const bpmCount = getBeatsPerMeasure();
  const durations = normalizeTabDurations(state.tabDurations, beats);

  const durRow = [];
  for (let col = 0; col < beats; col++) {
    if (col > 0 && col % bpmCount === 0) durRow.push("|");
    const d = (durations[col] || "q").toUpperCase().padStart(3, " ");
    durRow.push(d);
  }

  const bodyLines = strings.map((label, rowIndex) => {
    const row = grid[rowIndex] || [];
    const tokens = [];
    for (let col = 0; col < beats; col++) {
      if (col > 0 && col % bpmCount === 0) tokens.push("|");
      const raw = String(row[col] ?? "").trim();
      tokens.push((raw === "" ? "---" : raw).padStart(3, "-"));
    }
    return `${label.padEnd(2, " ")}|${tokens.join("-")}|`;
  });

  const headerMeta = isEnglish()
    ? `Tuning: ${tuning.label} | Capo: ${state.tabCapo || 0} | Time: ${state.scoreTimeSig || "4/4"} | Key: ${state.scoreKeySig || "C"} | Tempo: ${state.scoreBpm || 100} BPM`
    : `调弦: ${tuning.label} | Capo: ${state.tabCapo || 0} | 拍号: ${state.scoreTimeSig || "4/4"} | 调号: ${state.scoreKeySig || "C"} | 速度: ${state.scoreBpm || 100} BPM`;
  return `${headerMeta}\n${isEnglish() ? "Beat" : "拍"}|${durRow.join(" ")}|\n${bodyLines.join("\n")}`;
}

function buildTabScore(title, memo = "") {
  return {
    type: "tab",
    title,
    memo: memo || `${GUITAR_TUNINGS[state.tabTuning || "standard"]?.label || "标准调弦"} · Capo ${state.tabCapo || 0} · ${state.scoreTimeSig} · ${state.scoreBpm} BPM`,
    body: serializeTabGrid(),
    payload: {
      tabBeats: state.tabBeats,
      tabGrid: JSON.parse(JSON.stringify(state.tabGrid)),
      tabDurations: [...(state.tabDurations || [])],
      tabTuning: state.tabTuning || "standard",
      tabCapo: state.tabCapo || 0,
      scoreTimeSig: state.scoreTimeSig || "4/4",
      scoreKeySig: state.scoreKeySig || "C",
      scoreBpm: state.scoreBpm || 100,
      scoreRepeat: state.scoreRepeat || "none",
    },
  };
}

function buildPianoScore(title, memo = "") {
  const rightHand = els.rightHandInput.value.trim() || "-";
  const leftHand = els.leftHandInput.value.trim() || "-";
  return {
    type: "piano",
    title,
    memo: memo || (isEnglish()
      ? `Time ${state.scoreTimeSig} · Key ${state.scoreKeySig} · ${state.scoreBpm} BPM`
      : `拍号 ${state.scoreTimeSig} · 调号 ${state.scoreKeySig} · ${state.scoreBpm} BPM`),
    body: `右手（RH）：${rightHand}\n左手（LH）：${leftHand}`,
    payload: {
      rightHand: els.rightHandInput.value.trim(),
      leftHand: els.leftHandInput.value.trim(),
      memo: els.scoreMemoInput.value.trim(),
      scoreTimeSig: state.scoreTimeSig || "4/4",
      scoreKeySig: state.scoreKeySig || "C",
      scoreBpm: state.scoreBpm || 100,
      scoreRepeat: state.scoreRepeat || "none",
    },
  };
}

function buildScoreTxt(score) {
  const typeLabel = score.type === "tab" ? "吉他譜（六線譜）" : "鋼琴譜";
  const exportedAt = new Date().toLocaleString("zh-HK");
  const raw = `\uFEFF${typeLabel}：${score.title}
説明：${score.memo || "無"}
匯出時間：${exportedAt}

${score.body}
`;
  return convertText(raw, state.lang);
}

function updateTabPreview() {
  els.tabPreview.textContent = serializeTabGrid();
}

// ── 譜例編輯：和弦一鍵輸入 ────────────────────────────────
function buildChordRootOptions() {
  return NOTE_NAMES.sharp
    .map((note, index) => `<option value="${index}">${note}</option>`)
    .join("");
}

function renderChordInsertSelectors() {
  const rootOptions = buildChordRootOptions();
  if (els.tabChordRoot) {
    els.tabChordRoot.innerHTML = rootOptions;
    els.tabChordRoot.value = String(state.tabChordRoot);
  }
  if (els.pianoChordRoot) {
    els.pianoChordRoot.innerHTML = rootOptions;
    els.pianoChordRoot.value = String(state.pianoChordRoot);
  }
  if (els.tabChordQuality) {
    els.tabChordQuality.innerHTML = GUITAR_CHORD_INSERT_QUALITIES.map(
      (item) => `<option value="${item.id}">${isEnglish() ? item.labelEn : item.label}</option>`
    ).join("");
    els.tabChordQuality.value = state.tabChordQuality;
  }
  if (els.pianoChordQuality) {
    els.pianoChordQuality.innerHTML = CHORD_QUALITY_LIBRARY.map(
      (item) => `<option value="${item.id}">${item.name}（${item.id}）</option>`
    ).join("");
    els.pianoChordQuality.value = state.pianoChordQuality;
  }
}

function renderTabChordQuick() {
  if (!els.tabChordQuick) return;
  els.tabChordQuick.innerHTML = GUITAR_QUICK_CHORDS.map(
    (item) =>
      `<button type="button" class="mini-button chord-quick-chip" data-quick-root="${item.root}" data-quick-quality="${item.quality}">${item.label}</button>`
  ).join("");
}

function renderTabChordPreview() {
  if (!els.tabChordPreview) return;
  const root = Number(els.tabChordRoot?.value ?? state.tabChordRoot);
  const quality = els.tabChordQuality?.value || state.tabChordQuality;
  const chord = chordById(quality);
  const variants = getGuitarChordVariants(root, quality, state.tabTuning || "standard");
  const posIdx = Number(document.getElementById("tabChordPosition")?.value ?? state.tabChordPosition ?? 0);
  const picked = variants[posIdx % variants.length] || variants[0];
  const shape = picked.shape;
  const chordName = `${noteName(root)}${chord ? chord.name : ""}`;
  const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
  const rows = tuning.names
    .map((label, index) => {
      const value = shape[index] === "x" ? "✕" : String(shape[index]);
      return `<div class="shape-row"><span class="shape-string">${label}</span><span class="shape-fret">${value}</span></div>`;
    })
    .join("");
  els.tabChordPreview.innerHTML = `
    <div class="shape-head">
      <strong>${chordName}</strong>
      <span class="shape-hint">${picked.label} · 调弦 ${tuning.names.join(" ")}</span>
    </div>
    <div class="shape-box">${rows}</div>
  `;
}

function focusTabCell(row, col) {
  const target = els.tabEditor.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
  if (target) {
    target.focus();
    target.select();
  }
}

function insertGuitarChord(root, quality) {
  pushScoreUndoState();
  const chord = chordById(quality);
  const shape = getGuitarChordShape(root, quality, state.tabChordPosition || 0);
  const chordName = `${noteName(root)}${chord ? chord.name : ""}`;
  let col = Number.isFinite(state.tabCursor) ? state.tabCursor : 0;
  if (col < 0 || col >= state.tabBeats) col = state.tabBeats - 1;
  state.tabGrid = normalizeTabGrid(state.tabGrid, state.tabBeats);
  state.tabDurations = normalizeTabDurations(state.tabDurations, state.tabBeats);
  state.tabDurations[col] = state.activeTabDuration || "q";
  const rowsHighToLow = [...shape].reverse();
  rowsHighToLow.forEach((value, row) => {
    state.tabGrid[row][col] = value === "x" ? "" : String(value);
  });
  const nextCol = col + 1;
  if (nextCol >= state.tabBeats) {
    state.tabBeats += 1;
    state.tabGrid = normalizeTabGrid(state.tabGrid, state.tabBeats - 1).map((row) => [...row, ""]);
    state.tabDurations = normalizeTabDurations(state.tabDurations, state.tabBeats);
  }
  state.tabCursor = nextCol;
  renderTabEditor();
  updateTabPreview();
  renderTabStaffVisual();
  focusTabCell(0, nextCol);
  persist();
  showToast(`已将 ${chordName} 指法填入第 ${col + 1} 拍`, "success");
}

function appendNotesToScoreTextarea(textarea, notes) {
  const current = textarea.value.trim();
  textarea.value = current ? `${current} | ${notes}` : notes;
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
}

function insertPianoChord(hand) {
  pushScoreUndoState();
  const root = Number(els.pianoChordRoot.value);
  const chord = chordById(els.pianoChordQuality.value);
  if (!chord) return;
  const voicingType = document.getElementById("pianoVoicingType")?.value || state.pianoVoicingType || "close";
  const octave = Number(document.getElementById("pianoOctaveSelect")?.value || state.pianoOctave || 4);
  const durCode = document.getElementById("pianoDurationSelect")?.value || state.pianoDuration || "h";
  const chordName = `${noteName(root)}${chord.name}`;

  if (hand === "both") {
    const rhMidis = buildAdvancedPianoVoicing(root, chord, voicingType, Math.max(4, octave));
    const rhNotes = rhMidis.map((m, i) => `${midiToNoteName(m)}${i === rhMidis.length - 1 ? `/${durCode}` : ""}`).join(" ");
    const bassOct = Math.min(3, octave - 1);
    const rootMidi = 12 * (bassOct + 1) + root;
    const fifthInterval = ["dim", "dim7", "halfDim"].includes(chord.id) ? 6 : chord.id === "aug" ? 8 : 7;
    const lhNotes = `${midiToNoteName(rootMidi)} ${midiToNoteName(rootMidi + fifthInterval)}/${durCode}`;
    appendNotesToScoreTextarea(els.rightHandInput, rhNotes);
    appendNotesToScoreTextarea(els.leftHandInput, lhNotes);
    renderPianoStaffAndRoll();
    renderVoiceCheck();
    persist();
    showToast(`已将 ${chordName}（${voicingType}）智能分配至双手声部`, "success");
    return;
  }

  const target = hand === "right" ? els.rightHandInput : els.leftHandInput;
  let notes;
  if (hand === "right") {
    const midis = buildAdvancedPianoVoicing(root, chord, voicingType, octave);
    notes = midis.map((m, i) => `${midiToNoteName(m)}${i === midis.length - 1 ? `/${durCode}` : ""}`).join(" ");
  } else {
    const bassOct = Math.min(3, octave);
    const rootMidi = 12 * (bassOct + 1) + root;
    const fifthInterval = ["dim", "dim7", "halfDim"].includes(chord.id) ? 6 : chord.id === "aug" ? 8 : 7;
    const fifthMidi = rootMidi + fifthInterval;
    notes = `${midiToNoteName(rootMidi)} ${midiToNoteName(fifthMidi)}/${durCode}`;
  }
  appendNotesToScoreTextarea(target, notes);
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  persist();
  showToast(`已将 ${chordName} 填入${hand === "right" ? "右手" : "左手"}声部`, "success");
}

function loadSavedScoreToEditor(score) {
  if (!score) return;
  pushScoreUndoState();
  state.editingScoreId = score.id;
  if (score.type === "tab") {
    els.tabTitleInput.value = score.title || "";
    if (score.payload) {
      state.tabBeats = score.payload.tabBeats || 4;
      state.tabGrid = normalizeTabGrid(score.payload.tabGrid, state.tabBeats);
      state.tabDurations = normalizeTabDurations(score.payload.tabDurations, state.tabBeats);
      state.tabTuning = score.payload.tabTuning || "standard";
      state.tabCapo = Number(score.payload.tabCapo) || 0;
      state.scoreTimeSig = score.payload.scoreTimeSig || state.scoreTimeSig;
      state.scoreKeySig = score.payload.scoreKeySig || state.scoreKeySig;
      state.scoreBpm = score.payload.scoreBpm || state.scoreBpm;
      state.scoreRepeat = score.payload.scoreRepeat || "none";
    }
    syncScoreStructureSelectors();
    renderTabEditor();
    updateTabPreview();
    renderTabStaffVisual();
    els.tabTitleInput.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast(`已加载吉他谱「${score.title}」到编辑器，修改后点击保存即可更新`, "success");
  } else {
    els.pianoTitleInput.value = score.title || "";
    if (score.payload) {
      els.rightHandInput.value = score.payload.rightHand || "";
      els.leftHandInput.value = score.payload.leftHand || "";
      els.scoreMemoInput.value = score.payload.memo || "";
      state.scoreTimeSig = score.payload.scoreTimeSig || state.scoreTimeSig;
      state.scoreKeySig = score.payload.scoreKeySig || state.scoreKeySig;
      state.scoreBpm = score.payload.scoreBpm || state.scoreBpm;
      state.scoreRepeat = score.payload.scoreRepeat || "none";
    } else {
      const lines = String(score.body || "").split("\n");
      els.rightHandInput.value = (lines[0] || "").replace(/^.*[:：]\s*/, "").trim();
      els.leftHandInput.value = (lines[1] || "").replace(/^.*[:：]\s*/, "").trim();
      els.scoreMemoInput.value = score.memo || "";
    }
    syncScoreStructureSelectors();
    renderPianoStaffAndRoll();
    renderVoiceCheck();
    els.pianoTitleInput.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast(`已加载钢琴谱「${score.title}」到编辑器，修改后点击保存即可更新`, "success");
  }
  persist();
}

function renderSavedScores() {
  if (!state.scores.length) {
    els.savedScores.innerHTML = `<div class="empty-state">${isEnglish() ? "No scores saved yet. Write a guitar or piano score above, then press Save to archive it." : "还没有保存任何谱例。编写上方吉他谱或钢琴谱后点击保存即可归档。"}</div>`;
    return;
  }
  els.savedScores.innerHTML = state.scores
    .slice()
    .reverse()
    .map(
      (score) => `
        <article class="saved-score">
          <div class="saved-score-head">
            <h4>${score.type === "tab" ? "吉他谱" : "钢琴谱"} · ${escapeHtml(score.title)}</h4>
            <div class="saved-score-actions">
              <button class="primary-button mini-button" data-load-score="${score.id}" type="button">✎ 加载到编辑器</button>
              <button class="secondary-button mini-button" data-play-saved-score="${score.id}" type="button">▶ 试听</button>
              <button class="ghost-button mini-button" data-export-score="${score.id}" type="button">导出 TXT</button>
              <button class="ghost-button mini-button" data-export-saved-midi="${score.id}" type="button">MIDI</button>
              <button class="ghost-button mini-button" data-export-saved-xml="${score.id}" type="button">MusicXML</button>
              <button class="ghost-button mini-button danger-button" data-delete-score="${score.id}" type="button">删除</button>
            </div>
          </div>
          <p class="saved-score-memo">${escapeHtml(score.memo || "无说明")}</p>
          <pre class="saved-score-body">${escapeHtml(score.body)}</pre>
        </article>
      `
    )
    .join("");
}

function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.prefs,
      JSON.stringify({
        useFlats: state.useFlats,
        mode: state.mode,
        root: state.root,
        selectedChordId: state.selectedChordId,
        category: state.category,
        chordSearch: state.chordSearch,
        phraseStyle: state.phraseStyle,
        styleMode: state.styleMode,
        lang: state.lang,
        level: state.level,
        theme: state.theme || "pine",
        playbackMode: state.playbackMode,
        tabTuning: state.tabTuning || "standard",
        tabCapo: state.tabCapo || 0,
        tabCompact: !!state.tabCompact,
        tabDurations: state.tabDurations || [],
        tabChordPosition: state.tabChordPosition || 0,
        scoreTimeSig: state.scoreTimeSig || "4/4",
        scoreKeySig: state.scoreKeySig || "C",
        scoreBpm: state.scoreBpm || 100,
        scoreRepeat: state.scoreRepeat || "none",
        audioTone: state.audioTone,
        swing: state.swing,
        humanize: state.humanize,
        theoryFocus: state.theoryFocus,
        selectedModeId: state.selectedModeId,
        progression: state.progression,
        voiceAdjustments: state.voiceAdjustments,
        voiceExample: state.voiceExample,
        voiceAValue: state.voiceAValue,
        voiceBValue: state.voiceBValue,
        tabBeats: state.tabBeats,
        tabGrid: state.tabGrid,
        quizGrade: state.quizGrade,
        quizCategory: state.quizCategory,
        abrsmGrade: state.abrsmGrade,
        tabChordRoot: state.tabChordRoot,
        tabChordQuality: state.tabChordQuality,
        pianoChordRoot: state.pianoChordRoot,
        pianoChordQuality: state.pianoChordQuality,
      })
    );
    localStorage.setItem(STORAGE_KEYS.customPhrases, JSON.stringify(state.customPhrases));
    // 同步到 Firestore
    if (window.firebaseAuth?.currentUser && window.firebaseDb) {
      const user = window.firebaseAuth.currentUser;
      import("https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js").then(({ doc, setDoc }) => {
        setDoc(doc(window.firebaseDb, "users", user.uid, "data", "phrases"), {
          phrases: state.customPhrases,
          updatedAt: new Date().toISOString()
        }).catch(err => console.error("樂句同步失敗", err));
      });
    }
    localStorage.setItem(STORAGE_KEYS.scores, JSON.stringify(state.scores));
  } catch {
    if (!persist.warned) {
      persist.warned = true;
      showToast("本机保存失败（浏览器可能限制储存）。请用右上角「导出工作区」备份，否则重开后会丢失内容。", "error");
    }
  }
}

function loadState() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_KEYS.prefs) || "{}");
    state.useFlats = !!prefs.useFlats;
    state.mode = prefs.mode || "major";
    state.root = Number.isFinite(prefs.root) ? prefs.root : 0;
    state.selectedChordId = prefs.selectedChordId || "maj7";
    state.category = prefs.category || "all";
    if (state.category === "favorites") state.category = "all";
    state.chordSearch = prefs.chordSearch || "";
    state.phraseStyle = prefs.phraseStyle || "all";
    state.styleMode = prefs.styleMode || "jazz";
    state.lang = ["zh-CN", "zh-HK", "en"].includes(prefs.lang) ? prefs.lang : "zh-HK";
    state.level = NBL ? NBL.normalizeLevel(prefs.level) : "learner";
    state.theme = THEME_OPTIONS.includes(prefs.theme) ? prefs.theme : "pine";
    state.tabTuning = prefs.tabTuning || "standard";
    state.tabCapo = Number.isFinite(prefs.tabCapo) ? prefs.tabCapo : 0;
    state.tabCompact = !!prefs.tabCompact;
    state.tabChordPosition = Number.isFinite(prefs.tabChordPosition) ? prefs.tabChordPosition : 0;
    state.scoreTimeSig = prefs.scoreTimeSig || "4/4";
    state.scoreKeySig = prefs.scoreKeySig || "C";
    state.scoreBpm = Number.isFinite(prefs.scoreBpm) ? prefs.scoreBpm : 100;
    state.scoreRepeat = prefs.scoreRepeat || "none";
    state.tabDurations = normalizeTabDurations(prefs.tabDurations, Number.isFinite(prefs.tabBeats) ? prefs.tabBeats : 4);
    state.playbackMode = prefs.playbackMode || "block";
    state.audioTone = normalizeAudioTone(prefs.audioTone || "piano");
    state.swing = !!prefs.swing;
    state.humanize = prefs.humanize !== false;
    state.theoryFocus = prefs.theoryFocus || "chord";
    state.selectedModeId = prefs.selectedModeId || "ionian";
    state.progression = Array.isArray(prefs.progression) ? prefs.progression : ["I", "vi", "IV", "V"];
    state.voiceAdjustments = Array.isArray(prefs.voiceAdjustments) ? prefs.voiceAdjustments : [0, 0, 0, 0];
    state.voiceExample = prefs.voiceExample || "good";
    state.voiceAValue = typeof prefs.voiceAValue === "string" ? prefs.voiceAValue : null;
    state.voiceBValue = typeof prefs.voiceBValue === "string" ? prefs.voiceBValue : null;
    state.tabBeats = Number.isFinite(prefs.tabBeats) ? prefs.tabBeats : 4;
    state.tabGrid = normalizeTabGrid(prefs.tabGrid, state.tabBeats);
    state.quizGrade = Number.isFinite(prefs.quizGrade) ? Math.min(8, Math.max(0, prefs.quizGrade)) : 0;
    state.quizCategory = typeof prefs.quizCategory === "string" ? prefs.quizCategory : "all";
    state.abrsmGrade = Number.isFinite(prefs.abrsmGrade) ? Math.min(8, Math.max(1, prefs.abrsmGrade)) : 1;
    state.tabChordRoot = Number.isFinite(prefs.tabChordRoot) ? prefs.tabChordRoot : 0;
    state.tabChordQuality = prefs.tabChordQuality || "maj";
    state.pianoChordRoot = Number.isFinite(prefs.pianoChordRoot) ? prefs.pianoChordRoot : 0;
    state.pianoChordQuality = prefs.pianoChordQuality || "maj";
    state.customPhrases = JSON.parse(localStorage.getItem(STORAGE_KEYS.customPhrases) || "[]");
    // 從 Firestore 載入（如果已登入）
    if (window.firebaseAuth?.currentUser && window.firebaseDb) {
      const user = window.firebaseAuth.currentUser;
      import("https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js").then(async ({ doc, getDoc }) => {
        try {
          const snap = await getDoc(doc(window.firebaseDb, "users", user.uid, "data", "phrases"));
          if (snap.exists()) {
            const data = snap.data();
            if (Array.isArray(data.phrases)) {
              state.customPhrases = data.phrases;
              renderCustomPhrases?.(); // 如果有這個函數就呼叫，沒有可忽略
              console.log("已從雲端載入樂句");
            }
          }
        } catch (e) {
          console.error("載入樂句失敗", e);
        }
      });
    }
    state.scores = JSON.parse(localStorage.getItem(STORAGE_KEYS.scores) || "[]");
    // 清理舊版收藏與自訂 Logo 殘留的本機資料
    localStorage.removeItem("music-dictionary-favorites-v2");
    localStorage.removeItem("music-dictionary-favorites-v1");
    localStorage.removeItem("music-dictionary-logo-v1");
  } catch {
    // ignore corrupt local state
  }
}

const VIEW_META = {
  dictionary: { title: "和弦词典", sector: "SECTOR 01 · HARMONY ATLAS", eyebrow: "探索和声与旋律的无限可能", lead: "dictionary.focusLead", leadText: "选一个和弦，看它的功能、构成、声部连接与可配音阶。" },
  theory: { title: "乐理解析", sector: "SECTOR 02 · SCALE SYSTEM", eyebrow: "调式音阶与自然音和弦", lead: "theory.scaleLead" },
  intervals: { title: "音程词典", sector: "SECTOR 03 · INTERVAL RANGE", eyebrow: "音程测算与听辨", lead: "intervals.lead" },
  fifths: { title: "五度圈", sector: "SECTOR 04 · CIRCLE OF FIFTHS", eyebrow: "12 个调、调号与关系大小调", leadText: "读调号、找关系大小调、规划转调，并直接试听 I–IV–V–I。" },
  progressions: { title: "功能和声", sector: "SECTOR 05 · FUNCTION CHAIN", eyebrow: "经典和声范式与功能评估", lead: "progressions.lead" },
  modes: { title: "调式大全", sector: "SECTOR 06 · MODAL SPECTRUM", eyebrow: "调式色彩与即兴指南", lead: "modes.galleryLead" },
  analysis: { title: "声谱分析", sector: "SECTOR 07 · SIGNAL LAB", eyebrow: "对数频谱、泛音列与十二半音色度", leadText: "即时观察频率能量、泛音结构与十二半音分布。" },
  voice: { title: "声部进行", sector: "SECTOR 08 · VOICE ORBIT", eyebrow: "四部和声与导向音连接", lead: "voice.lead" },
  library: { title: "乐理图书馆", sector: "SECTOR 09 · TERM ARCHIVE", eyebrow: "五语术语与指法图鉴", lead: "library.termsLead" },
  phrases: { title: "乐句工坊", sector: "SECTOR 10 · PHRASE FORGE", eyebrow: "结构化语汇与创作工坊", lead: "phrases.lead" },
  quiz: { title: "测验闯关", sector: "SECTOR 11 · TRIAL DECK", eyebrow: "互动题库与听辨强化", lead: "quiz.lead" },
  scores: { title: "谱例编辑", sector: "SECTOR 12 · SCORE LAB", eyebrow: "六线谱与钢琴双声部工作台", lead: "scores.lead" },
  ear: { title: "听力训练", sector: "SECTOR 13 · EAR ROOM", eyebrow: "音程、和弦与音级听辨", leadText: "先听，再选答案。答错的题目会更常出现。" },
  rhythm: { title: "节奏训练", sector: "SECTOR 14 · PULSE", eyebrow: "跟着节拍器敲出节奏型", leadText: "听一遍示范，再用空格键或按钮把节奏敲出来。" },
  lab: { title: "进行生成器", sector: "SECTOR 15 · PROGRESSION LAB", eyebrow: "按情绪与风格生成和弦进行", leadText: "选调、情绪和长度，生成一条能直接试听的和弦进行。" },
};
VIEW_META.home = { title:"今日练习", sector:"", eyebrow:"", leadText:" " };
VIEW_META.synth = {title:"合成器工坊",sector:"",eyebrow:"",leadText:" "};
const VIEW_ORDER = Object.keys(VIEW_META);
let currentViewId = "dictionary";
let navLastFocused = null;

function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function renderLevelChrome() {
  const meta = levelMeta();
  const key = levelKey();
  document.documentElement.setAttribute("data-level", key);
  if (els.levelChip) {
    els.levelChip.dataset.level = key;
    els.levelChip.title = meta.desc;
  }
  if (els.levelChipText) els.levelChipText.textContent = isEnglish() ? `${EN_LEVEL_LABEL[key] || meta.label} view` : `${meta.label}视角`;
  if (els.levelSwitch) {
    els.levelSwitch.querySelectorAll("[data-level]").forEach((button) => {
      const active = button.dataset.level === key;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  const metaView = VIEW_META[currentViewId] || VIEW_META.dictionary;
  const enMeta = isEnglish() ? (EN_VIEW_META[currentViewId] || EN_VIEW_META.dictionary) : null;
  const leadPath = currentViewId === "library" && state.libActiveTab === "guitar-atlas" ? "library.atlasLead" : metaView.lead;
  if (els.viewLeadText) els.viewLeadText.textContent = enMeta ? enMeta.lead : metaView.leadText || uiText(leadPath);
  if (els.viewCoord) els.viewCoord.textContent = metaView.sector;
  if (els.topbarEyebrow) els.topbarEyebrow.textContent = enMeta ? enMeta.eyebrow : metaView.eyebrow;
  refreshLanguage(els.viewLeadText, els.viewCoord, els.topbarEyebrow, els.levelChipText);
}

function closeMobileNav() {
  document.body.classList.remove("nav-open");
  if (els.navOverlay) els.navOverlay.hidden = true;
  if (els.navToggle) els.navToggle.setAttribute("aria-expanded", "false");
}

function openMobileNav() {
  document.body.classList.add("nav-open");
  if (els.navOverlay) els.navOverlay.hidden = false;
  if (els.navToggle) els.navToggle.setAttribute("aria-expanded", "true");
  const first = document.querySelector(".nav-button");
  if (first) first.focus({ preventScroll: true });
}

function setView(name, options = {}) {
  stopAllAudio();
  const next = VIEW_META[name] ? name : "dictionary";
  const { push = true, scroll = true, focus = true, animate = true } = options;
  const changed = next !== currentViewId;
  currentViewId = next;
  document.body.dataset.page = next;
  window.updatePracticeGuide?.();
  if(next==="home") window.refreshPractice?.();
  document.querySelectorAll(".view").forEach((view) => {
    const on = view.id === next;
    view.classList.toggle("active", on);
    view.setAttribute("aria-hidden", String(!on));
    if (on && changed && animate && !prefersReducedMotion()) {
      view.animate([{opacity:.55, transform:"translateY(5px)"},{opacity:1, transform:"none"}], {duration:185,easing:"ease-out"});
    }
  });
  document.querySelectorAll(".nav-button").forEach((button) => {
    const on = button.dataset.view === next;
    button.classList.toggle("active", on);
    if (on) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (els.viewTitle) {
    els.viewTitle.textContent = isEnglish() ? EN_VIEW_META[next]?.title || VIEW_META[next].title : VIEW_META[next].title;
    refreshLanguage(els.viewTitle);
  }
  renderLevelChrome();
  document.title = isEnglish()
    ? `${EN_VIEW_META[next]?.title || VIEW_META[next].title} · Nebula Music Theory`
    : convertText(`${VIEW_META[next].title} · Nebula 乐理与创作星图`, state.lang);
  if (push && location.hash !== `#${next}`) {
    try {
      history.pushState({ view: next }, "", `#${next}`);
    } catch {
      // file:// or sandboxed history restrictions
    }
  }
  if (scroll) {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
  if (focus && els.viewTitle && changed) {
    try {
      els.viewTitle.focus({ preventScroll: true });
    } catch {
      // ignore
    }
  }
  closeMobileNav();
}

function renderDictionaryFocus() {
  const chord = getSelectedChord();
  renderChordDetails(chord);
  renderPianoVisual(chord);
  renderFretboardVisual(chord);
  renderDictionaryStaffVisual(chord);
  renderVoicings(chord);
  renderTheoryPanel();
  renderChordGrid();
  refreshLanguage(els.selectedChordAnalysis, els.selectedChordDetails, els.constructionStrip, els.theoryPanel, els.chordGrid, els.voicingStrip, els.pianoVisual);
}

function applyLevel(nextLevel, options = {}) {
  const normalized = NBL ? NBL.normalizeLevel(nextLevel) : "learner";
  if (normalized === state.level) {
    renderLevelChrome();
    return;
  }
  state.level = normalized;
  persist();
  document.body.classList.add("level-switching");
  window.clearTimeout(applyLevel.timer);
  applyLevel.timer = window.setTimeout(() => document.body.classList.remove("level-switching"), 460);
  renderAll();
  renderLevelChrome();
  if (options.announce !== false) {
    const meta = levelMeta();
    showToast(`已切换到「${meta.label}」视角 · ${meta.tagline}`, "info");
  }
}

function debounce(fn, delay = 140) {
  let timer = 0;
  return function debounced(...args) {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn.apply(this, args), delay);
  };
}


function bindEvents() {
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  document.addEventListener("click", (event) => {
    const levelButton = event.target.closest("#levelSwitch [data-level]");
    if (levelButton) {
      applyLevel(levelButton.dataset.level);
      return;
    }

    const rootButton = event.target.closest("[data-root]");
    if (rootButton) {
      state.root = Number(rootButton.dataset.root);
      renderAll();
      persist();
      return;
    }

    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) {
      state.category = categoryButton.dataset.category;
      document.querySelectorAll("[data-category]").forEach((button) => {
        const active = button.dataset.category === state.category;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      renderChordGrid();
      persist();
      return;
    }

    const chordButton = event.target.closest("[data-chord]");
    if (chordButton) {
      if (state.selectedChordId === chordButton.dataset.chord) return;
      state.selectedChordId = chordButton.dataset.chord;
      renderDictionaryFocus();
      const nextActive = els.chordGrid.querySelector(`[data-chord="${state.selectedChordId}"]`);
      if (nextActive) nextActive.focus({ preventScroll: true });
      persist();
      return;
    }

    const toolboxButton = event.target.closest("[data-toolbox-id]");
    if (toolboxButton) {
      renderToolbox(toolboxButton.dataset.toolboxId);
      return;
    }

    const toolboxOpen = event.target.closest("[data-toolbox-open]");
    if (toolboxOpen) {
      setView(toolboxOpen.dataset.toolboxOpen);
      return;
    }

    const phraseStyleButton = event.target.closest("[data-phrase-style]");
    if (phraseStyleButton) {
      state.phraseStyle = phraseStyleButton.dataset.phraseStyle;
      renderPhraseFilters();
      renderPhraseLibrary();
      persist();
      return;
    }

    const styleModeButton = event.target.closest("[data-style-mode]");
    if (styleModeButton) {
      state.styleMode = styleModeButton.dataset.styleMode;
      document.querySelectorAll("[data-style-mode]").forEach((button) => {
        button.classList.toggle("active", button.dataset.styleMode === state.styleMode);
      });
      renderTheoryPanel();
      renderPhraseGuide();
      refreshLanguage(els.theoryPanel, els.phraseGuide);
      persist();
      return;
    }

    const langButton = event.target.closest("[data-lang]");
    if (langButton) {
      state.lang = langButton.dataset.lang === "zh-CN" ? "zh-CN" : langButton.dataset.lang === "en" ? "en" : "zh-HK";
      applyLanguage(document);
      renderAll();
      persist();
      return;
    }

    const voiceExampleButton = event.target.closest("[data-voice-example]");
    if (voiceExampleButton) {
      updateVoiceExampleState(voiceExampleButton.dataset.voiceExample);
      return;
    }

    const theoryButton = event.target.closest("[data-theory-focus]");
    if (theoryButton) {
      state.theoryFocus = theoryButton.dataset.theoryFocus;
      renderTheoryPanel();
      persist();
      return;
    }

    const presetButton = event.target.closest("[data-preset]");
    if (presetButton) {
      const preset = PROGRESSION_PRESETS[Number(presetButton.dataset.preset)];
      if (preset) {
        state.progression = [...preset.degrees];
        renderProgressionBuilder();
        renderTheoryPanel();
        persist();
      }
      return;
    }

    const addDegreeButton = event.target.closest("[data-add-degree]");
    if (addDegreeButton) {
      state.progression.push(addDegreeButton.dataset.addDegree);
      renderProgressionBuilder();
      renderTheoryPanel();
      persist();
      return;
    }

    const removeDegreeButton = event.target.closest("[data-remove-degree]");
    if (removeDegreeButton) {
      state.progression.splice(Number(removeDegreeButton.dataset.removeDegree), 1);
      renderProgressionBuilder();
      renderTheoryPanel();
      persist();
      return;
    }

    const modeCard = event.target.closest("[data-mode-detail]");
    if (modeCard) {
      state.selectedModeId = modeCard.dataset.modeDetail;
      renderModes();
      const nextMode = document.querySelector(`[data-mode-detail="${state.selectedModeId}"]`);
      if (nextMode) nextMode.focus({ preventScroll: true });
      persist();
      return;
    }

    const quizOption = event.target.closest("[data-quiz-option]");
    if (quizOption) {
      answerQuiz(Number(quizOption.dataset.quizOption));
      return;
    }

    const quizGradeTab = event.target.closest("[data-quiz-grade]");
    if (quizGradeTab) {
      switchQuizGrade(Number(quizGradeTab.dataset.quizGrade));
      return;
    }

    const abrsmGradeTab = event.target.closest("[data-abrsm-grade]");
    if (abrsmGradeTab) {
      state.abrsmGrade = Number(abrsmGradeTab.dataset.abrsmGrade);
      renderAbrsmKnowledge();
      persist();
      return;
    }

    const quickChord = event.target.closest("[data-quick-root]");
    if (quickChord) {
      const root = Number(quickChord.dataset.quickRoot);
      const quality = quickChord.dataset.quickQuality;
      state.tabChordRoot = root;
      state.tabChordQuality = quality;
      if (els.tabChordRoot) els.tabChordRoot.value = String(root);
      if (els.tabChordQuality) els.tabChordQuality.value = quality;
      renderTabChordPreview();
      insertGuitarChord(root, quality);
      return;
    }

    const phrasePlay = event.target.closest("[data-play-phrase], [data-play-custom-phrase]");
    if (phrasePlay) {
      playPhraseNotes(phrasePlay.dataset.playPhrase || phrasePlay.dataset.playCustomPhrase || "", phrasePlay.closest(".phrase-card"));
      return;
    }
  });

  els.notationToggle.addEventListener("change", () => {
    state.useFlats = els.notationToggle.checked;
    renderAll();
    persist();
  });

  // 四种主题色切换与五线谱点击发声
  document.addEventListener("click", (event) => {
    const themeBtn = event.target.closest("[data-theme-choice]");
    if (themeBtn) {
      state.theme = themeBtn.dataset.themeChoice;
      applyTheme();
      persist();
      return;
    }

    const staffNote = event.target.closest("[data-staff-midi]");
    if (staffNote) {
      const midi = Number(staffNote.dataset.staffMidi);
      if (Number.isFinite(midi)) {
        const ctx = getAudioContext();
        triggerMidi(midi, ctx.currentTime + 0.01, 0.72, 0.86);
      }
      return;
    }

    const playStaffChord = event.target.closest("[data-play-staff-chord]");
    if (playStaffChord) {
      playChordNotes(getChordNoteNames(getSelectedChord()), { arpeggio: false });
      return;
    }

    const durChip = event.target.closest("[data-tab-dur]");
    if (durChip) {
      pushScoreUndoState();
      const code = durChip.dataset.tabDur;
      state.activeTabDuration = code;
      document.querySelectorAll("[data-tab-dur]").forEach((btn) => btn.classList.toggle("active", btn.dataset.tabDur === code));
      if (Number.isFinite(state.tabCursor) && state.tabCursor >= 0 && state.tabCursor < state.tabBeats) {
        state.tabDurations = normalizeTabDurations(state.tabDurations, state.tabBeats);
        state.tabDurations[state.tabCursor] = code;
        renderTabEditor();
        updateTabPreview();
        renderTabStaffVisual();
        persist();
      }
      return;
    }

    const durColBadge = event.target.closest("[data-dur-col]");
    if (durColBadge) {
      pushScoreUndoState();
      const col = Number(durColBadge.dataset.durCol);
      state.tabCursor = col;
      const order = ["w", "h", "qd", "q", "e", "s"];
      const cur = state.tabDurations[col] || "q";
      const next = order[(order.indexOf(cur) + 1) % order.length];
      state.tabDurations[col] = next;
      renderTabEditor();
      updateTabPreview();
      renderTabStaffVisual();
      persist();
      return;
    }

    const techChip = event.target.closest("[data-tab-tech]");
    if (techChip) {
      pushScoreUndoState();
      const tech = techChip.dataset.tabTech;
      const col = Number.isFinite(state.tabCursor) ? state.tabCursor : 0;
      const row = Number.isFinite(state.tabCursorRow) ? state.tabCursorRow : 0;
      if (!state.tabGrid[row]) state.tabGrid[row] = [];
      const curVal = String(state.tabGrid[row][col] || "").trim();
      if (tech === "x") {
        state.tabGrid[row][col] = curVal === "x" ? "" : "x";
      } else {
        const baseMatch = curVal.match(/^(\d{1,2})/);
        const baseFret = baseMatch ? Number(baseMatch[1]) : 5;
        if (["h", "p", "b", "/"].includes(tech)) {
          state.tabGrid[row][col] = `${baseFret}${tech}${baseFret + 2}`;
        } else if (tech === "\\") {
          state.tabGrid[row][col] = `${Math.max(2, baseFret)}\\${Math.max(0, baseFret - 2)}`;
        } else {
          state.tabGrid[row][col] = `${baseFret}${tech}`;
        }
      }
      renderTabEditor();
      updateTabPreview();
      renderTabStaffVisual();
      focusTabCell(row, col);
      persist();
      return;
    }

    const rollCell = event.target.closest("[data-roll-midi]");
    if (rollCell) {
      togglePianoRollCell(Number(rollCell.dataset.rollMidi), Number(rollCell.dataset.rollCol));
      return;
    }
  });

  els.playbackModeSelect.addEventListener("change", () => {
    state.playbackMode = els.playbackModeSelect.value;
    persist();
  });

  els.audioToneSelect.addEventListener("change", () => {
    setAudioTone(els.audioToneSelect.value, { preview: true });
  });

  document.getElementById("tonePreviewBtn")?.addEventListener("click", () => {
    setAudioTone(state.audioTone, { preview: true, silent: true, save: false });
    const label = getAudioToneLabel(state.audioTone);
    showToast(isEnglish() ? `Preview: ${label}` : `正在试听：${label}`, "info");
  });

  els.swingToggle.addEventListener("change", () => {
    state.swing = els.swingToggle.checked;
    persist();
  });

  els.humanizeToggle.addEventListener("change", () => {
    state.humanize = els.humanizeToggle.checked;
    persist();
  });

  const runChordSearch = debounce(() => {
    const rootInfo = parseRootQualifiedQuery(state.chordSearch);
    if (rootInfo && mod(rootInfo.pc, 12) !== mod(state.root, 12)) {
      state.root = rootInfo.pc;
      renderAll();
    } else {
      renderChordGrid();
    }
    persist();
  }, 120);

  const syncSearchClear = () => {
    if (els.clearChordSearch) els.clearChordSearch.hidden = !els.chordSearch.value;
  };

  const clearChordSearch = () => {
    els.chordSearch.value = "";
    state.chordSearch = "";
    syncSearchClear();
    renderChordGrid();
    persist();
    els.chordSearch.focus();
  };

  els.chordSearch.addEventListener("input", () => {
    state.chordSearch = els.chordSearch.value.trim();
    syncSearchClear();
    runChordSearch();
  });

  els.rootStrip.addEventListener("change", (event) => {
    const select = event.target.closest("#rootSelect");
    if (!select) return;
    state.root = Number(select.value) || 0;
    renderAll();
    persist();
  });

  els.chordSearch.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (els.chordSearch.value) clearChordSearch();
      else els.chordSearch.blur();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const first = els.chordGrid.querySelector("[data-chord]");
      if (first) first.click();
    }
  });

  if (els.clearChordSearch) {
    els.clearChordSearch.addEventListener("click", (event) => {
      event.preventDefault();
      clearChordSearch();
    });
  }

  if (els.navToggle) {
    els.navToggle.addEventListener("click", () => {
      if (document.body.classList.contains("nav-open")) closeMobileNav();
      else openMobileNav();
    });
  }
  if (els.navClose) els.navClose.addEventListener("click", closeMobileNav);
  if (els.navOverlay) els.navOverlay.addEventListener("click", closeMobileNav);

  const mainNav = document.getElementById("mainNav");
  if (mainNav) {
    mainNav.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      const buttons = Array.from(mainNav.querySelectorAll(".nav-button"));
      const index = buttons.indexOf(document.activeElement);
      if (index < 0) return;
      event.preventDefault();
      let next = index;
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = buttons.length - 1;
      else if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % buttons.length;
      else next = (index + buttons.length - 1) % buttons.length;
      buttons[next].focus({ preventScroll: true });
    });
  }

  if (els.backToTop) {
    els.backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (event.target.closest("button, input, select, textarea, a")) return;
    const modeCard = event.target.closest("[data-mode-detail]");
    if (modeCard) {
      event.preventDefault();
      modeCard.click();
      return;
    }
    const presetCard = event.target.closest("[data-preset]");
    if (presetCard) {
      event.preventDefault();
      presetCard.click();
    }
  });

  let scrollFrame = 0;
  const updateScrollUi = () => {
    scrollFrame = 0;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (els.scrollProgress) els.scrollProgress.style.transform = `scaleX(${ratio})`;
    if (els.backToTop) els.backToTop.classList.toggle("visible", window.scrollY > 640);
    document.body.classList.toggle("scrolled", window.scrollY > 24);
  };
  window.addEventListener(
    "scroll",
    () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(updateScrollUi);
    },
    { passive: true }
  );
  updateScrollUi();

  const topbarEl = document.querySelector(".topbar");
  if (topbarEl && typeof ResizeObserver !== "undefined") {
    const syncTopbarHeight = () => {
      document.documentElement.style.setProperty("--topbar-height", `${topbarEl.offsetHeight}px`);
    };
    const topbarObserver = new ResizeObserver(syncTopbarHeight);
    topbarObserver.observe(topbarEl);
    window.addEventListener("resize", syncTopbarHeight, { passive: true });
    syncTopbarHeight();
  }

  const openShortcutModal = () => {
    if (!els.shortcutModal) return;
    navLastFocused = document.activeElement;
    els.shortcutModal.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => els.closeShortcutBtn?.focus({ preventScroll: true }));
  };
  const closeShortcutModal = () => {
    if (!els.shortcutModal || els.shortcutModal.hidden) return;
    els.shortcutModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (navLastFocused && typeof navLastFocused.focus === "function") {
      navLastFocused.focus({ preventScroll: true });
      navLastFocused = null;
    }
  };
  if (els.shortcutHelpBtn) els.shortcutHelpBtn.addEventListener("click", openShortcutModal);
  if (els.closeShortcutBtn) els.closeShortcutBtn.addEventListener("click", closeShortcutModal);
  if (els.shortcutModal) {
    els.shortcutModal.addEventListener("click", (event) => {
      if (event.target === els.shortcutModal) closeShortcutModal();
    });
  }
  window.toggleShortcutModal = () => {
    if (els.shortcutModal && els.shortcutModal.hidden) openShortcutModal();
    else closeShortcutModal();
  };

  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const typing = active && (["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName) || active.isContentEditable);
    if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === "k") {
      event.preventDefault();
      setView("dictionary");
      syncSearchClear();
      els.chordSearch.focus({ preventScroll: true });
      els.chordSearch.select();
      return;
    }
    if (event.key === "?" && !typing) {
      event.preventDefault();
      window.toggleShortcutModal();
      return;
    }
    if (event.key === "Escape") {
      if (els.shortcutModal && !els.shortcutModal.hidden) {
        closeShortcutModal();
        return;
      }
      const printModal = document.getElementById("printModal");
      if (printModal && !printModal.hidden) {
        printModal.hidden = true;
        document.body.classList.remove("modal-open");
        return;
      }
      if (document.body.classList.contains("nav-open")) {
        closeMobileNav();
        return;
      }
      if (active === els.chordSearch && els.chordSearch.value) {
        clearChordSearch();
      }
      return;
    }
    if (typing) return;
    if (event.altKey && /^[0-9]$/.test(event.key)) {
      event.preventDefault();
      const index = event.key === "0" ? 9 : Number(event.key) - 1;
      setView(VIEW_ORDER[index]);
      return;
    }
    if (event.key === "[" || event.key === "]") {
      event.preventDefault();
      const index = VIEW_ORDER.indexOf(currentViewId);
      const step = event.key === "]" ? 1 : VIEW_ORDER.length - 1;
      setView(VIEW_ORDER[(index + step) % VIEW_ORDER.length]);
      return;
    }
    if (event.key === "/") {
      event.preventDefault();
      setView("dictionary");
      els.chordSearch.focus({ preventScroll: true });
    }
  });

  window.addEventListener("popstate", () => {
    const name = (location.hash || "#home").replace("#", "");
    if (VIEW_META[name] && name !== currentViewId) {
      setView(name, { push: false, scroll: true });
    }
  });
  window.addEventListener("hashchange", () => {
    const name = (location.hash || "#home").replace("#", "");
    if (VIEW_META[name] && name !== currentViewId) {
      setView(name, { push: false, scroll: true });
    }
  });

  const printModal = document.getElementById("printModal");
  if (printModal) {
    printModal.addEventListener("click", (event) => {
      if (event.target === printModal) {
        printModal.hidden = true;
        document.body.classList.remove("modal-open");
      }
    });
  }

  els.modeSelect.addEventListener("change", () => {
    state.mode = els.modeSelect.value;
    renderAll();
    persist();
  });

  // 互动钢琴键盘：支持鼠标点击、按住滑动（滑奏）、触屏与键盘按键发声
  els.pianoVisual.addEventListener("pointerdown", (event) => {
    const keyEl = event.target.closest("[data-piano-midi]");
    if (!keyEl) return;
    event.preventDefault();
    isPianoPointerDown = true;
    const midi = Number(keyEl.dataset.pianoMidi);
    lastPointerMidi = midi;
    pressPianoKey(midi, keyEl);
  });

  els.pianoVisual.addEventListener("pointerover", (event) => {
    if (!isPianoPointerDown) return;
    const keyEl = event.target.closest("[data-piano-midi]");
    if (!keyEl) return;
    const midi = Number(keyEl.dataset.pianoMidi);
    if (midi !== lastPointerMidi) {
      const previousEl = lastPointerMidi === null ? null : els.pianoVisual.querySelector(`[data-piano-midi="${lastPointerMidi}"]`);
      if (previousEl) previousEl.classList.remove("playing");
      if (lastPointerMidi !== null) stopPianoVoice(lastPointerMidi);
      lastPointerMidi = midi;
      pressPianoKey(midi, keyEl);
    }
  });

  const endPianoPointer = () => {
    isPianoPointerDown = false;
    releaseAllPianoVoices();
    els.pianoVisual.querySelectorAll(".piano-key.playing").forEach((key) => key.classList.remove("playing"));
    lastPointerMidi = null;
  };

  window.addEventListener("pointerup", endPianoPointer);
  window.addEventListener("pointercancel", endPianoPointer);

  els.pianoVisual.addEventListener("keydown", (event) => {
    const keyEl = event.target.closest("[data-piano-midi]");
    if (!keyEl) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pressPianoKey(Number(keyEl.dataset.pianoMidi), keyEl);
    }
  });
  els.pianoVisual.addEventListener("keyup", (event) => {
    const keyEl = event.target.closest("[data-piano-midi]");
    if (!keyEl) return;
    if (event.key === "Enter" || event.key === " ") {
      releasePianoKey(Number(keyEl.dataset.pianoMidi), keyEl);
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const activeEl = document.activeElement;
    if (activeEl && ["INPUT", "TEXTAREA", "SELECT"].includes(activeEl.tagName)) return;
    const dictView = document.getElementById("dictionary");
    if (!dictView || !dictView.classList.contains("active")) return;
    const offset = KEYBOARD_SHORTCUT_TO_OFFSET[event.key.toLowerCase()];
    if (offset === undefined) return;
    const keyEl = els.pianoVisual.querySelector(`[data-piano-offset="${offset}"]`);
    if (keyEl) pressPianoKey(Number(keyEl.dataset.pianoMidi), keyEl);
  });

  window.addEventListener("keyup", (event) => {
    const offset = KEYBOARD_SHORTCUT_TO_OFFSET[event.key.toLowerCase()];
    if (offset === undefined) return;
    const keyEl = els.pianoVisual.querySelector(`[data-piano-offset="${offset}"]`);
    if (keyEl) releasePianoKey(Number(keyEl.dataset.pianoMidi), keyEl);
  });

  window.addEventListener("blur", () => {
    releaseAllPianoVoices();
    els.pianoVisual.querySelectorAll(".piano-key.playing").forEach((key) => key.classList.remove("playing"));
  });

  els.playChordBtn.addEventListener("click", () => playChordNotes(getChordNoteNames(getSelectedChord()), { arpeggio: false }));
  els.playArpBtn.addEventListener("click", () => playChordNotes(getChordNoteNames(getSelectedChord()), { arpeggio: true }));
  els.playScaleUpBtn.addEventListener("click", () => playSequence(getScaleNotes().map((note) => noteName(note)), { ascending: true }));
  els.playScaleDownBtn.addEventListener("click", () => playSequence(getScaleNotes().map((note) => noteName(note)), { ascending: false }));
  document.getElementById("stopAllAudioBtn")?.addEventListener("click", () => {
    stopAllAudio();
    showToast(isEnglish() ? "Sound stopped" : "已停止发声", "info");
  });

  document.getElementById("exportWorkspaceBtn")?.addEventListener("click", () => {
    const storage = {};
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("music-dictionary-") || key.startsWith("nebula-studio-")) {
        storage[key] = localStorage.getItem(key);
      }
    });
    const payload = {
      app: "nebula.ink",
      version: 1,
      exportedAt: new Date().toISOString(),
      storage,
    };
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    downloadTextFile(`Nebula_工作区备份_${stamp}.json`, JSON.stringify(payload, null, 2));
    showToast("已导出整份工作区备份；清除网站资料前请先保存这份文件", "success");
  });

  document.getElementById("importWorkspaceBtn")?.addEventListener("click", () => {
    document.getElementById("importWorkspaceInput")?.click();
  });

  document.getElementById("importWorkspaceInput")?.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || "{}"));
        if (!payload || payload.app !== "nebula.ink" || !payload.storage || typeof payload.storage !== "object") {
          throw new Error("不是有效的 Nebula 工作区备份");
        }
        const keys = Object.keys(payload.storage).filter(
          (key) => key.startsWith("music-dictionary-") || key.startsWith("nebula-studio-")
        );
        if (!keys.length) throw new Error("备份内没有可导入的资料");
        if (!window.confirm(`将导入 ${keys.length} 项资料，并覆盖本机同名的偏好、乐句与谱例。要继续吗？`)) {
          event.target.value = "";
          return;
        }
        keys.forEach((key) => localStorage.setItem(key, payload.storage[key]));
        showToast("工作区已导入，正在重新载入…", "success");
        window.setTimeout(() => window.location.reload(), 500);
      } catch (error) {
        showToast(`导入失败：${error.message || "文件格式不正确"}`, "error");
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file, "utf-8");
  });
  els.addCurrentChordBtn.addEventListener("click", () => {
    const chord = getSelectedChord();
    state.progression.push(`I${chord.name}`);
    renderProgressionBuilder();
    renderTheoryPanel();
    persist();
  });

  els.intervalNoteA.addEventListener("change", renderIntervalTool);
  els.intervalNoteB.addEventListener("change", renderIntervalTool);
  els.intervalOctaveB?.addEventListener("change", renderIntervalTool);
  const playSelectedInterval = (mode) => {
    const aName = els.intervalNoteA.value || "C";
    const bName = els.intervalNoteB.value || "G";
    const octB = Number(els.intervalOctaveB?.value || 4);
    const midiA = noteToPitch(`${aName}4`);
    const midiB = noteToPitch(`${bName}${octB}`);
    if (midiA === null || midiB === null) return;
    playNotes([midiA, midiB], { mode, duration: mode === "block" ? 1.1 : 0.5, gap: 0.12 });
  };
  els.playIntervalBtn.addEventListener("click", () => playSelectedInterval("arp"));
  document.getElementById("playIntervalHarmonyBtn")?.addEventListener("click", () => playSelectedInterval("block"));

  els.intervalReference.addEventListener("click", (event) => {
    const card = event.target.closest("[data-interval-ref]");
    if (!card) return;
    const semitones = Number(card.dataset.intervalRef);
    const code = card.dataset.intervalCode || "";
    const useFlat = code.startsWith("d");
    els.intervalNoteA.value = "C";
    els.intervalNoteB.value = (useFlat ? NOTE_NAMES.flat : NOTE_NAMES.sharp)[mod(semitones, 12)];
    if (els.intervalOctaveB) els.intervalOctaveB.value = String(4 + Math.floor(semitones / 12));
    renderIntervalTool();
  });
  els.intervalReference.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-interval-ref]");
    if (!card || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    card.click();
  });

  els.clearProgressionBtn.addEventListener("click", () => {
    state.progression = [];
    renderProgressionBuilder();
    renderTheoryPanel();
    persist();
  });

  els.loadProgressionBtn.addEventListener("click", () => {
    state.progression = ["I", "vi", "IV", "V"];
    renderProgressionBuilder();
    renderTheoryPanel();
    persist();
  });

  els.progressionPalette.addEventListener("dragstart", (event) => {
    const source = event.target.closest("[data-drag-degree]");
    if (source && event.dataTransfer) event.dataTransfer.setData("text/plain", source.dataset.dragDegree);
  });

  els.progressionLane.addEventListener("dragover", (event) => {
    event.preventDefault();
  });

  els.progressionLane.addEventListener("drop", (event) => {
    event.preventDefault();
    const degree = event.dataTransfer?.getData("text/plain");
    if (!degree) return;
    state.progression.push(degree);
    renderProgressionBuilder();
    renderTheoryPanel();
    persist();
  });

  els.voiceChordA.addEventListener("change", () => {
    state.voiceAValue = els.voiceChordA.value;
    state.voiceVoicingB = null;
    renderVoiceVisual();
    persist();
  });
  els.voiceChordB.addEventListener("change", () => {
    state.voiceBValue = els.voiceChordB.value;
    state.voiceVoicingB = null;
    renderVoiceVisual();
    persist();
  });
  els.visualizeVoiceBtn.addEventListener("click", renderVoiceVisual);
  els.optimizeVoiceBtn.addEventListener("click", () => {
    const a = parseVoiceSelect(els.voiceChordA, state.root + 7, "7");
    const b = parseVoiceSelect(els.voiceChordB, state.root, "maj7");
    optimizeVoiceLeadingAdjustments(a.chord, b.chord, { rootA: a.root, rootB: b.root });
    renderVoiceVisual();
    showToast("已保留目标和弦的根音／三音／七音，并把各声部移到最近的合法音", "success");
    persist();
  });
  els.voiceAdjusters.addEventListener("change", (event) => {
    const select = event.target.closest("[data-voice-adjust]");
    if (!select) return;
    state.voiceVoicingB = null;
    state.voiceAdjustments[Number(select.dataset.voiceAdjust)] = Number(select.value);
    renderVoiceVisual();
    persist();
  });
  els.playVoiceBtn.addEventListener("click", () => {
    const a = parseVoiceSelect(els.voiceChordA, state.root + 7, "7");
    const b = parseVoiceSelect(els.voiceChordB, state.root, "maj7");
    const comparison = compareVoiceLeading(a.chord, b.chord, {
      rootA: a.root,
      rootB: b.root,
      voicingB: state.voiceVoicingB,
    });
    playNotes(comparison.source, { mode: "block", duration: 0.8, startAt: 0 });
    playNotes(comparison.target, { mode: "block", duration: 0.8, startAt: 0.9 });
  });

  els.nextQuizBtn.addEventListener("click", () => {
    advanceQuiz();
  });

  // 譜例編輯：和弦一鍵輸入
  els.tabChordRoot?.addEventListener("change", () => {
    state.tabChordRoot = Number(els.tabChordRoot.value);
    renderTabChordPreview();
    persist();
  });
  els.tabChordQuality?.addEventListener("change", () => {
    state.tabChordQuality = els.tabChordQuality.value;
    renderTabChordPreview();
    persist();
  });
  els.insertTabChordBtn?.addEventListener("click", () => {
    insertGuitarChord(Number(els.tabChordRoot.value), els.tabChordQuality.value);
  });
  els.pianoChordRoot?.addEventListener("change", () => {
    state.pianoChordRoot = Number(els.pianoChordRoot.value);
    persist();
  });
  els.pianoChordQuality?.addEventListener("change", () => {
    state.pianoChordQuality = els.pianoChordQuality.value;
    persist();
  });
  els.insertPianoRightBtn?.addEventListener("click", () => insertPianoChord("right"));
  els.insertPianoLeftBtn?.addEventListener("click", () => insertPianoChord("left"));

  els.phraseForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const item = {
      id: `custom-${Date.now()}`,
      title: els.phraseTitle.value.trim(),
      style: els.phraseStyle.value,
      progression: els.phraseProgression.value.trim(),
      notes: els.phraseNotes.value.trim(),
    };
    state.customPhrases.push(item);
    els.phraseForm.reset();
    els.phraseStyle.value = item.style;
    renderCustomPhrases();
    persist();
  });

  els.addTabBeatBtn.addEventListener("click", () => {
    state.tabBeats += 1;
    state.tabGrid = normalizeTabGrid(state.tabGrid, state.tabBeats - 1).map((row) => [...row, ""]);
    renderTabEditor();
    updateTabPreview();
    persist();
  });

  els.removeTabBeatBtn.addEventListener("click", () => {
    if (state.tabBeats <= 1) {
      showToast("至少要保留 1 個小節格", "info");
      return;
    }
    state.tabBeats -= 1;
    state.tabGrid = normalizeTabGrid(state.tabGrid, state.tabBeats);
    renderTabEditor();
    updateTabPreview();
    persist();
  });

  els.clearTabBtn.addEventListener("click", () => {
    state.tabBeats = 4;
    state.tabGrid = createEmptyTabGrid(state.tabBeats);
    els.tabTitleInput.value = "";
    renderTabEditor();
    updateTabPreview();
    persist();
  });

  els.exportTabBtn.addEventListener("click", () => {
    const title = els.tabTitleInput.value.trim() || convertText("未命名吉他譜", state.lang);
    const score = buildTabScore(title, "");
    downloadTextFile(`${safeFileName(title)}.txt`, buildScoreTxt(score));
    showToast("吉他譜 TXT 已匯出", "success");
  });

  els.saveTabBtn.addEventListener("click", () => {
    const count = state.scores.filter((s) => s.type === "tab").length + 1;
    const title = els.tabTitleInput.value.trim() || convertText(`未命名吉他譜 ${count}`, state.lang);
    const built = buildTabScore(title, "");
    const existingIdx = state.editingScoreId ? state.scores.findIndex((s) => s.id === state.editingScoreId && s.type === "tab") : -1;
    if (existingIdx >= 0) {
      state.scores[existingIdx] = { id: state.editingScoreId, ...built };
      state.editingScoreId = null;
      showToast(`已更新吉他谱「${title}」`, "success");
    } else {
      state.scores.push({ id: `tab-${Date.now()}`, ...built });
      showToast("吉他谱已保存到本机谱例库", "success");
    }
    renderSavedScores();
    persist();
  });

  els.clearPianoBtn.addEventListener("click", () => {
    els.pianoTitleInput.value = "";
    els.rightHandInput.value = "";
    els.leftHandInput.value = "";
    els.scoreMemoInput.value = "";
    renderVoiceCheck();
  });

  els.exportPianoBtn.addEventListener("click", () => {
    const title = els.pianoTitleInput.value.trim() || convertText("未命名鋼琴譜", state.lang);
    const memo = els.scoreMemoInput.value.trim();
    const score = buildPianoScore(title, memo);
    downloadTextFile(`${safeFileName(title)}.txt`, buildScoreTxt(score));
    showToast("鋼琴譜 TXT 已匯出", "success");
  });

  els.savePianoBtn.addEventListener("click", () => {
    const count = state.scores.filter((s) => s.type === "piano").length + 1;
    const title = els.pianoTitleInput.value.trim() || convertText(`未命名鋼琴譜 ${count}`, state.lang);
    const memo = els.scoreMemoInput.value.trim();
    const built = buildPianoScore(title, memo);
    const existingIdx = state.editingScoreId ? state.scores.findIndex((s) => s.id === state.editingScoreId && s.type === "piano") : -1;
    if (existingIdx >= 0) {
      state.scores[existingIdx] = { id: state.editingScoreId, ...built };
      state.editingScoreId = null;
      showToast(`已更新钢琴谱「${title}」`, "success");
    } else {
      state.scores.push({ id: `piano-${Date.now()}`, ...built });
      showToast("钢琴谱已保存到本机谱例库", "success");
    }
    renderSavedScores();
    persist();
  });

  els.savedScores.addEventListener("click", (event) => {
    const loadBtn = event.target.closest("[data-load-score]");
    if (loadBtn) {
      const score = state.scores.find((item) => item.id === loadBtn.dataset.loadScore);
      if (score) loadSavedScoreToEditor(score);
      return;
    }
    const playBtn = event.target.closest("[data-play-saved-score]");
    if (playBtn) {
      const score = state.scores.find((item) => item.id === playBtn.dataset.playSavedScore);
      if (score) {
        loadSavedScoreToEditor(score);
        if (score.type === "tab") playTabScore();
        else playPianoScore();
      }
      return;
    }
    const midiBtn = event.target.closest("[data-export-saved-midi]");
    if (midiBtn) {
      const score = state.scores.find((item) => item.id === midiBtn.dataset.exportSavedMidi);
      if (score) {
        loadSavedScoreToEditor(score);
        exportScoreAsMidi(score.type);
      }
      return;
    }
    const xmlBtn = event.target.closest("[data-export-saved-xml]");
    if (xmlBtn) {
      const score = state.scores.find((item) => item.id === xmlBtn.dataset.exportSavedXml);
      if (score) {
        loadSavedScoreToEditor(score);
        exportScoreAsMusicXml(score.type);
      }
      return;
    }
    const exportButton = event.target.closest("[data-export-score]");
    if (exportButton) {
      const score = state.scores.find((item) => item.id === exportButton.dataset.exportScore);
      if (score) {
        downloadTextFile(`${safeFileName(score.title)}.txt`, buildScoreTxt(score));
        showToast("谱例 TXT 已导出", "success");
      }
      return;
    }
    const deleteButton = event.target.closest("[data-delete-score]");
    if (deleteButton) {
      const score = state.scores.find((item) => item.id === deleteButton.dataset.deleteScore);
      state.scores = state.scores.filter((item) => item.id !== deleteButton.dataset.deleteScore);
      renderSavedScores();
      persist();
      if (score) showToast(`已删除「${score.title}」`, "info");
    }
  });

  els.tabEditor.addEventListener("input", (event) => {
    const input = event.target.closest("input[data-row][data-col]");
    if (!input) return;
    pushScoreUndoState();
    const row = Number(input.dataset.row);
    const col = Number(input.dataset.col);
    input.value = input.value.replace(/[^0-9hpbr/\\tmgx~◇]/gi, "").slice(0, 8);
    if (!state.tabGrid[row]) state.tabGrid[row] = [];
    state.tabGrid[row][col] = input.value.trim();
    updateTabPreview();
    renderTabStaffVisual();
    persist();
  });

  els.tabEditor.addEventListener("keydown", (event) => {
    const input = event.target.closest("input[data-row][data-col]");
    if (!input) return;
    const row = Number(input.dataset.row);
    const col = Number(input.dataset.col);
    let nextRow = row;
    let nextCol = col;
    if (event.key === "ArrowRight" || event.key === "Enter" || event.key === "Tab") {
      nextCol = Math.min(state.tabBeats - 1, col + 1);
    } else if (event.key === "ArrowLeft") {
      nextCol = Math.max(0, col - 1);
    } else if (event.key === "ArrowDown") {
      nextRow = Math.min(5, row + 1);
    } else if (event.key === "ArrowUp") {
      nextRow = Math.max(0, row - 1);
    } else {
      return;
    }
    if (event.key !== "Tab") event.preventDefault();
    const next = els.tabEditor.querySelector(`input[data-row="${nextRow}"][data-col="${nextCol}"]`);
    if (next) {
      next.focus();
      next.select();
    }
  });

  els.tabEditor.addEventListener("focusin", (event) => {
    const input = event.target.closest("input[data-row][data-col]");
    if (input) {
      state.tabCursor = Number(input.dataset.col);
      state.tabCursorRow = Number(input.dataset.row);
      document.querySelectorAll(".tab-dur-badge").forEach((b) => {
        b.classList.toggle("active-col", Number(b.dataset.durCol) === state.tabCursor);
      });
    }
  });

  els.rightHandInput.addEventListener("input", () => {
    renderPianoStaffAndRoll();
    renderVoiceCheck();
    persist();
  });
  els.leftHandInput.addEventListener("input", () => {
    renderPianoStaffAndRoll();
    renderVoiceCheck();
    persist();
  });

  // 曲谱结构、播放、导出、撤销重做、整小节增删绑定
  document.getElementById("scoreTimeSig")?.addEventListener("change", (e) => {
    pushScoreUndoState();
    state.scoreTimeSig = e.target.value;
    renderTabEditor();
    updateTabPreview();
    renderTabStaffVisual();
    renderPianoStaffAndRoll();
    persist();
  });
  document.getElementById("scoreKeySig")?.addEventListener("change", (e) => {
    pushScoreUndoState();
    state.scoreKeySig = e.target.value;
    renderTabStaffVisual();
    renderPianoStaffAndRoll();
    persist();
  });
  document.getElementById("scoreBpm")?.addEventListener("change", (e) => {
    state.scoreBpm = Math.max(40, Math.min(240, Number(e.target.value) || 100));
    updateTabPreview();
    renderTabStaffVisual();
    persist();
  });
  document.getElementById("scoreRepeatSelect")?.addEventListener("change", (e) => {
    state.scoreRepeat = e.target.value;
    renderTabEditor();
    renderTabStaffVisual();
    persist();
  });
  document.getElementById("scoreMeasureFilter")?.addEventListener("change", (e) => {
    state.scoreMeasureFilter = e.target.value;
    renderTabEditor();
  });
  document.getElementById("tabTuningSelect")?.addEventListener("change", (e) => {
    pushScoreUndoState();
    state.tabTuning = e.target.value;
    renderTabChordPreview();
    renderTabEditor();
    updateTabPreview();
    renderTabStaffVisual();
    persist();
  });
  document.getElementById("tabCapoSelect")?.addEventListener("change", (e) => {
    pushScoreUndoState();
    state.tabCapo = Number(e.target.value) || 0;
    updateTabPreview();
    renderTabStaffVisual();
    persist();
  });
  document.getElementById("tabCompactToggle")?.addEventListener("change", (e) => {
    state.tabCompact = e.target.checked;
    renderTabEditor();
    persist();
  });
  document.getElementById("tabChordPosition")?.addEventListener("change", (e) => {
    state.tabChordPosition = Number(e.target.value) || 0;
    renderTabChordPreview();
    persist();
  });
  document.getElementById("addTabMeasureBtn")?.addEventListener("click", () => {
    pushScoreUndoState();
    const bpmCount = getBeatsPerMeasure();
    state.tabBeats += bpmCount;
    state.tabGrid = normalizeTabGrid(state.tabGrid, state.tabBeats);
    state.tabDurations = normalizeTabDurations(state.tabDurations, state.tabBeats);
    renderTabEditor();
    updateTabPreview();
    renderTabStaffVisual();
    persist();
  });
  document.getElementById("removeTabMeasureBtn")?.addEventListener("click", () => {
    const bpmCount = getBeatsPerMeasure();
    if (state.tabBeats <= bpmCount) {
      showToast("至少需保留 1 个完整小节", "info");
      return;
    }
    pushScoreUndoState();
    state.tabBeats -= bpmCount;
    state.tabGrid = normalizeTabGrid(state.tabGrid, state.tabBeats);
    state.tabDurations = normalizeTabDurations(state.tabDurations, state.tabBeats);
    renderTabEditor();
    updateTabPreview();
    renderTabStaffVisual();
    persist();
  });
  document.getElementById("playTabBtn")?.addEventListener("click", playTabScore);
  document.getElementById("playPianoBtn")?.addEventListener("click", playPianoScore);
  document.getElementById("stopScorePlayBtn")?.addEventListener("click", stopScorePlayback);
  document.getElementById("insertPianoBothBtn")?.addEventListener("click", () => insertPianoChord("both"));
  document.getElementById("optimizePianoScoreBtn")?.addEventListener("click", optimizePianoScoreVoiceLeading);
  document.getElementById("exportTabMidiBtn")?.addEventListener("click", () => exportScoreAsMidi("tab"));
  document.getElementById("exportPianoMidiBtn")?.addEventListener("click", () => exportScoreAsMidi("piano"));
  document.getElementById("exportTabXmlBtn")?.addEventListener("click", () => exportScoreAsMusicXml("tab"));
  document.getElementById("exportPianoXmlBtn")?.addEventListener("click", () => exportScoreAsMusicXml("piano"));
  document.getElementById("exportTabPdfBtn")?.addEventListener("click", () => openPrintPreviewModal("tab"));
  document.getElementById("exportPianoPdfBtn")?.addEventListener("click", () => openPrintPreviewModal("piano"));
  document.getElementById("triggerBrowserPrintBtn")?.addEventListener("click", () => window.print());
  document.getElementById("closePrintModalBtn")?.addEventListener("click", () => {
    const modal = document.getElementById("printModal");
    if (modal) modal.hidden = true;
    document.body.classList.remove("modal-open");
  });
  document.getElementById("scoreUndoBtn")?.addEventListener("click", () => {
    if (scoreHistory.undoStack.length <= 1) return;
    const current = scoreHistory.undoStack.pop();
    scoreHistory.redoStack.push(current);
    applyScoreSnapshot(scoreHistory.undoStack.at(-1));
    showToast("已撤销上一步修改", "info");
  });
  document.getElementById("scoreRedoBtn")?.addEventListener("click", () => {
    if (!scoreHistory.redoStack.length) return;
    const next = scoreHistory.redoStack.pop();
    scoreHistory.undoStack.push(next);
    applyScoreSnapshot(next);
    showToast("已重做修改", "info");
  });
  document.getElementById("scoreSnapshotBtn")?.addEventListener("click", () => {
    const snap = captureScoreSnapshot(`快照 #${scoreHistory.snapshots.length + 1}`);
    scoreHistory.snapshots.push(snap);
    updateUndoRedoButtons();
    showToast(`已保存当前版本快照：${snap.label}`, "success");
  });
  document.getElementById("scoreVersionSelect")?.addEventListener("change", (e) => {
    if (e.target.value === "") return;
    const snap = scoreHistory.snapshots[Number(e.target.value)];
    if (snap) {
      applyScoreSnapshot(snap);
      showToast(`已恢复到 ${snap.label}`, "success");
    }
  });
}

function applyTheme() {
  const theme = THEME_OPTIONS.includes(state.theme) ? state.theme : "pine";
  document.body.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue("--atlas-ground").trim();
  document.body.classList.toggle("dark-mode", ["amber","plum"].includes(theme));
  document.documentElement.style.colorScheme = !document.body.classList.contains("dark-mode") ? "light" : "dark";
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    const active = btn.dataset.themeChoice === theme;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  if (typeof window !== "undefined" && typeof window.CustomEvent === "function") {
    try {
      window.dispatchEvent(new CustomEvent("nebula:themechange", { detail: { theme } }));
    } catch {
      // ignore event dispatch restrictions
    }
  }
}

function populateModeSelect() {
  if (!els.modeSelect) return;
  const entries = [];
  const seen = new Set();
  ["major", "minor", "harmonicMinor", "melodicMinor", "dorian", "mixolydian"].forEach((id) => {
    entries.push({ id, label: MODE_LABELS[id] || id });
    seen.add(id);
  });
  MODE_DETAILS.forEach((mode) => {
    if (seen.has(mode.id)) return;
    entries.push({ id: mode.id, label: mode.label });
    seen.add(mode.id);
  });
  els.modeSelect.innerHTML = entries.map((entry) => `<option value="${entry.id}">${entry.label}</option>`).join("");
  els.modeSelect.value = entries.some((entry) => entry.id === state.mode) ? state.mode : "major";
}

function renderAll() {
  els.notationToggle.checked = state.useFlats;
  applyTheme();
  syncScoreStructureSelectors();
  els.playbackModeSelect.value = state.playbackMode;
  syncAudioToneUI();
  els.swingToggle.checked = state.swing;
  els.humanizeToggle.checked = state.humanize;
  populateModeSelect();
  els.modeSelect.value = state.mode;
  els.chordSearch.value = state.chordSearch;
  if (els.clearChordSearch) els.clearChordSearch.hidden = !els.chordSearch.value;
  document.querySelectorAll("[data-style-mode]").forEach((button) => {
    button.classList.toggle("active", button.dataset.styleMode === state.styleMode);
  });
  document.querySelectorAll("[data-category]").forEach((button) => {
    const active = button.dataset.category === state.category;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderRootStrip();
  const chord = getSelectedChord();
  renderChordDetails(chord);
  renderPianoVisual(chord);
  renderFretboardVisual(chord);
  renderDictionaryStaffVisual(chord);
  renderVoicings(chord);
  renderTheoryPanel();
  renderChordGrid();
  renderScaleView();
  renderKnowledge();
  renderIntervalTool();
  renderProgressionLibrary();
  renderProgressionBuilder();
  renderModes();
  renderVoiceControls();
  renderPhraseFilters();
  renderPhraseLibrary();
  renderPhraseGuide();
  renderCustomPhrases();
  renderTabEditor();
  updateTabPreview();
  renderTabStaffVisual();
  renderChordInsertSelectors();
  renderTabChordQuick();
  renderTabChordPreview();
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  renderSavedScores();
  if (!scoreHistory.undoStack.length) pushScoreUndoState();
  renderQuiz();
  state.phraseStyle = state.phraseStyle || "all";
  document.querySelectorAll("[data-phrase-style]").forEach((button) => {
    button.classList.toggle("active", button.dataset.phraseStyle === state.phraseStyle);
  });
  applyLanguage(document);
}

