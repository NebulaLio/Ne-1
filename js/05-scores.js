/* ============================================================
   终极升级模块：四色主题、五线谱引擎、全功能吉他/钢琴工作台、
   多格式导出（MIDI / MusicXML / PDF 打印 / GP Tab）、撤销重做与回载
   ============================================================ */

const THEME_OPTIONS = ['pine', 'clay', 'ink', 'amber', 'plum'];

const GUITAR_TUNINGS = {
  standard: { label: "标准调弦 (E A D G B e)", midi: [40, 45, 50, 55, 59, 64], names: ["E", "A", "D", "G", "B", "e"] },
  dropD: { label: "Drop D 调弦 (D A D G B e)", midi: [38, 45, 50, 55, 59, 64], names: ["D", "A", "D", "G", "B", "e"] },
  halfDown: { label: "降半音调弦 (Eb Ab Db Gb Bb eb)", midi: [39, 44, 49, 54, 58, 63], names: ["Eb", "Ab", "Db", "Gb", "Bb", "eb"] },
  openD: { label: "开放 D 调弦 (D A D F# A d)", midi: [38, 45, 50, 54, 57, 62], names: ["D", "A", "D", "F#", "A", "d"] },
  openG: { label: "开放 G 调弦 (D G D G B d)", midi: [38, 43, 50, 55, 59, 62], names: ["D", "G", "D", "G", "B", "d"] },
  dadgad: { label: "DADGAD 指弹调弦 (D A D G A d)", midi: [38, 45, 50, 55, 57, 62], names: ["D", "A", "D", "G", "A", "d"] },
};

const DURATION_SPECS = {
  w: { code: "w", symbol: "𝅝", label: "全音符 (4拍)", beats: 4, xmlType: "whole" },
  h: { code: "h", symbol: "𝅗𝅥", label: "二分 (2拍)", beats: 2, xmlType: "half" },
  qd: { code: "qd", symbol: "♩.", label: "附点四分 (1.5拍)", beats: 1.5, xmlType: "quarter", dot: true },
  q: { code: "q", symbol: "♩", label: "四分 (1拍)", beats: 1, xmlType: "quarter" },
  e: { code: "e", symbol: "♪", label: "八分 (1/2拍)", beats: 0.5, xmlType: "eighth" },
  s: { code: "s", symbol: "♬", label: "十六分 (1/4拍)", beats: 0.25, xmlType: "16th" },
};

const KEY_SIGNATURE_SPECS = {
  C: { label: "C 大调 / A 小调 (0)", fifths: 0, sharps: [], flats: [] },
  G: { label: "G 大调 / E 小调 (1♯)", fifths: 1, sharps: ["F"], flats: [] },
  D: { label: "D 大调 / B 小调 (2♯)", fifths: 2, sharps: ["F", "C"], flats: [] },
  A: { label: "A 大调 / F♯ 小调 (3♯)", fifths: 3, sharps: ["F", "C", "G"], flats: [] },
  E: { label: "E 大调 / C♯ 小调 (4♯)", fifths: 4, sharps: ["F", "C", "G", "D"], flats: [] },
  B: { label: "B 大调 / G♯ 小调 (5♯)", fifths: 5, sharps: ["F", "C", "G", "D", "A"], flats: [] },
  "F#": { label: "F♯ 大调 / D♯ 小调 (6♯)", fifths: 6, sharps: ["F", "C", "G", "D", "A", "E"], flats: [] },
  F: { label: "F 大调 / D 小调 (1♭)", fifths: -1, sharps: [], flats: ["B"] },
  Bb: { label: "B♭ 大调 / G 小调 (2♭)", fifths: -2, sharps: [], flats: ["B", "E"] },
  Eb: { label: "E♭ 大调 / C 小调 (3♭)", fifths: -3, sharps: [], flats: ["B", "E", "A"] },
  Ab: { label: "A♭ 大调 / F 小调 (4♭)", fifths: -4, sharps: [], flats: ["B", "E", "A", "D"] },
  Db: { label: "D♭ 大调 / B♭ 小调 (5♭)", fifths: -5, sharps: [], flats: ["B", "E", "A", "D", "G"] },
};

// 扩展完整 6 弦 E 型与 5 弦 A 型指法模板，覆盖全部 30 种和弦性质
const FULL_E_FORM_SHAPES = {
  maj: [0, 2, 2, 1, 0, 0],
  min: [0, 2, 2, 0, 0, 0],
  dim: [0, 1, 2, 0, "x", "x"],
  aug: [0, 3, 2, 1, 1, 0],
  "5": [0, 2, 2, "x", "x", "x"],
  sus2: [0, 2, 4, 4, 0, 0],
  sus4: [0, 2, 2, 2, 0, 0],
  "6": [0, "x", 2, 1, 2, 0],
  m6: [0, "x", 2, 0, 2, 0],
  "69": [0, 2, 2, 1, 2, 2],
  "7": [0, 2, 0, 1, 0, 0],
  maj7: [0, "x", 1, 1, 0, "x"],
  m7: [0, "x", 0, 0, 0, "x"],
  mMaj7: [0, "x", 1, 0, 0, "x"],
  halfDim: [0, "x", 0, 0, -1, "x"],
  dim7: [0, "x", -1, 0, -1, "x"],
  "9": [0, 2, 0, 1, 0, 2],
  maj9: [0, 2, 1, 1, 0, 2],
  m9: [0, 2, 0, 0, 0, 2],
  "11": [0, "x", 0, 2, 0, 2],
  m11: [0, "x", 0, 0, 0, 0],
  "13": [0, "x", 0, 1, 2, 2],
  maj13: [0, "x", 1, 1, 2, 2],
  add9: [0, 2, 4, 1, 0, 0],
  "7sus4": [0, 2, 0, 2, 0, 0],
  "9sus4": [0, 2, 0, 2, 0, 2],
  "7b9": [0, 2, 0, 1, 0, 1],
  "7sharp9": [0, 2, 0, 1, 3, 3],
  "7b13": [0, "x", 0, 1, 1, 0],
  alt: [0, "x", 0, 1, 1, 3],
};

const FULL_A_FORM_SHAPES = {
  maj: ["x", 0, 2, 2, 2, 0],
  min: ["x", 0, 2, 2, 1, 0],
  dim: ["x", 0, 1, 2, 1, "x"],
  aug: ["x", 0, 3, 2, 2, 1],
  "5": ["x", 0, 2, 2, "x", "x"],
  sus2: ["x", 0, 2, 2, 0, 0],
  sus4: ["x", 0, 2, 2, 3, 0],
  "6": ["x", 0, 2, 2, 2, 2],
  m6: ["x", 0, 2, 2, 1, 2],
  "69": ["x", 0, -1, -1, 0, 0],
  "7": ["x", 0, 2, 0, 2, 0],
  maj7: ["x", 0, 2, 1, 2, 0],
  m7: ["x", 0, 2, 0, 1, 0],
  mMaj7: ["x", 0, 2, 1, 1, 0],
  halfDim: ["x", 0, 1, 0, 1, "x"],
  dim7: ["x", 0, 1, -1, 1, "x"],
  "9": ["x", 0, -1, 0, 0, 0],
  maj9: ["x", 0, -1, 1, 0, 0],
  m9: ["x", 0, -2, 0, 0, 0],
  "11": ["x", 0, 0, 0, 0, 0],
  m11: ["x", 0, 0, 0, 1, 0],
  "13": ["x", 0, -1, 0, 0, 2],
  maj13: ["x", 0, -1, 1, 0, 2],
  add9: ["x", 0, 2, 4, 2, 0],
  "7sus4": ["x", 0, 2, 0, 3, 0],
  "9sus4": ["x", 0, 0, 0, 0, 0],
  "7b9": ["x", 0, -1, 0, -1, "x"],
  "7sharp9": ["x", 0, -1, 0, 1, "x"],
  "7b13": ["x", 0, 2, 0, 2, 1],
  alt: ["x", 0, -1, 0, 1, 1],
};

// 智能吉他把位求解器：支持全部 30 种和弦性质、任意调弦及 3 种把位（低把位/中把位/高把位）
function getGuitarChordVariants(rootPc, qualityId, tuningKey = state.tabTuning || "standard") {
  const chord = chordById(qualityId);
  const tuning = GUITAR_TUNINGS[tuningKey] || GUITAR_TUNINGS.standard;
  const variants = [];
  const transposeShape = (template, baseFret) => {
    let fretBase = baseFret;
    const hasNegative = template.some((value) => typeof value === "number" && value + fretBase < 0);
    if (hasNegative) fretBase += 12;
    return template.map((value) => (value === "x" ? "x" : Math.max(0, value + fretBase)));
  };

  if (tuningKey === "standard") {
    const openKey = `${rootPc}:${qualityId}`;
    if (GUITAR_OPEN_SHAPES[openKey]) {
      variants.push({ label: "开放/标准把位", shape: parseShapeString(GUITAR_OPEN_SHAPES[openKey]) });
    }
    const eTemplate = FULL_E_FORM_SHAPES[qualityId];
    if (eTemplate) {
      const rawBase = mod(rootPc - 4, 12);
      const needsOctave = eTemplate.some((v) => typeof v === "number" && v + rawBase < 0);
      const baseFret = needsOctave ? rawBase + 12 : rawBase;
      const shape = transposeShape(eTemplate, rawBase);
      variants.push({ label: `6 弦根音把位 (${baseFret || 1}品)`, shape });
    }
    const aTemplate = FULL_A_FORM_SHAPES[qualityId];
    if (aTemplate) {
      const rawBase = mod(rootPc - 9, 12);
      const needsOctave = aTemplate.some((v) => typeof v === "number" && v + rawBase < 0);
      const baseFret = needsOctave ? rawBase + 12 : rawBase;
      const shape = transposeShape(aTemplate, rawBase);
      variants.push({ label: `5 弦根音把位 (${baseFret || 1}品)`, shape });
    }
  }

  // 针对特殊调弦或补充第 3 把位（高把位 Drop 2 / 算法求解）
  const targetPcs = chord.intervals.map((iv) => mod(rootPc + iv, 12));
  [0, 4, 7].forEach((minFret, idx) => {
    if (variants.length >= 3) return;
    const solved = tuning.midi.map((openMidi, sIdx) => {
      if (idx === 2 && sIdx < 2) return "x"; // 高把位四弦紧凑排列省略 5、6 弦
      let bestFret = "x";
      let bestDist = 99;
      for (let fret = minFret; fret <= minFret + 4; fret++) {
        const pc = mod(openMidi + fret, 12);
        if (sIdx === 0 && idx === 0 && pc !== rootPc) continue;
        if (targetPcs.includes(pc)) {
          const dist = Math.abs(fret - (minFret + 1.5));
          if (dist < bestDist) {
            bestDist = dist;
            bestFret = fret;
          }
        }
      }
      return bestFret;
    });
    if (solved.filter((v) => v !== "x").length >= 3) {
      variants.push({
        label: idx === 0 ? "低把位指型" : idx === 1 ? "中把位指型" : "高把位紧凑指型",
        shape: solved,
      });
    }
  });

  if (!variants.length) {
    variants.push({ label: "通用把位", shape: [rootPc, rootPc + 2, rootPc + 2, rootPc + 1, "x", "x"] });
  }
  return variants;
}

/* ── 五线谱 SVG 渲染引擎（和弦词典 + 吉他六线谱 + 钢琴大谱表） ─── */
const DIATONIC_MAP = [
  { step: 0, alter: 0, flatStep: 0, flatAlter: 0 },   // 0: C
  { step: 0, alter: 1, flatStep: 1, flatAlter: -1 },  // 1: C# / Db
  { step: 1, alter: 0, flatStep: 1, flatAlter: 0 },   // 2: D
  { step: 1, alter: 1, flatStep: 2, flatAlter: -1 },  // 3: D# / Eb
  { step: 2, alter: 0, flatStep: 2, flatAlter: 0 },   // 4: E
  { step: 3, alter: 0, flatStep: 3, flatAlter: 0 },   // 5: F
  { step: 3, alter: 1, flatStep: 4, flatAlter: -1 },  // 6: F# / Gb
  { step: 4, alter: 0, flatStep: 4, flatAlter: 0 },   // 7: G
  { step: 4, alter: 1, flatStep: 5, flatAlter: -1 },  // 8: G# / Ab
  { step: 5, alter: 0, flatStep: 5, flatAlter: 0 },   // 9: A
  { step: 5, alter: 1, flatStep: 6, flatAlter: -1 },  // 10: A# / Bb
  { step: 6, alter: 0, flatStep: 6, flatAlter: 0 },   // 11: B
];

function midiToStaffCoord(midi, clef = "treble", useFlats = state.useFlats) {
  const octave = Math.floor(midi / 12) - 1;
  const pc = mod(midi, 12);
  const info = DIATONIC_MAP[pc];
  const stepInOctave = useFlats ? info.flatStep : info.step;
  const alter = useFlats ? info.flatAlter : info.alter;
  const diatonicStep = octave * 7 + stepInOctave;
  // Treble bottom line E4 = octave 4 * 7 + 2 = 30
  // Bass bottom line G2 = octave 2 * 7 + 4 = 18
  const refStep = clef === "bass" ? 18 : 30;
  const stepsFromBottomLine = diatonicStep - refStep;
  return { diatonicStep, stepsFromBottomLine, alter, octave, pc };
}

function staffStepToY(stepsFromBottomLine, bottomLineY, lineGap = 10) {
  return bottomLineY - stepsFromBottomLine * (lineGap / 2);
}

function renderLedgerLinesSvg(stepsFromBottomLine, cx, bottomLineY, lineGap = 10) {
  const lines = [];
  if (stepsFromBottomLine <= -2) {
    for (let s = -2; s >= stepsFromBottomLine; s -= 2) {
      const y = staffStepToY(s, bottomLineY, lineGap);
      lines.push(`<line x1="${cx - 12}" y1="${y}" x2="${cx + 12}" y2="${y}" stroke="currentColor" stroke-width="1.5" opacity="0.78" />`);
    }
  } else if (stepsFromBottomLine >= 10) {
    for (let s = 10; s <= stepsFromBottomLine; s += 2) {
      const y = staffStepToY(s, bottomLineY, lineGap);
      lines.push(`<line x1="${cx - 12}" y1="${y}" x2="${cx + 12}" y2="${y}" stroke="currentColor" stroke-width="1.5" opacity="0.78" />`);
    }
  }
  return lines.join("");
}

function renderNoteHeadSvg(x, y, durationCode = "q", color = "#818cf8", stemUp = true) {
  const isHollow = durationCode === "w" || durationCode === "h";
  const hasStem = durationCode !== "w";
  const isEighth = durationCode === "e" || durationCode === "s";
  const isSixteenth = durationCode === "s";
  const isDotted = durationCode === "qd";
  const stemX = stemUp ? x + 6 : x - 6;
  const stemY2 = stemUp ? y - 28 : y + 28;
  let svg = `<ellipse cx="${x}" cy="${y}" rx="6.8" ry="4.8" transform="rotate(-18 ${x} ${y})" fill="${isHollow ? "none" : color}" stroke="${color}" stroke-width="2" />`;
  if (hasStem) {
    svg += `<line x1="${stemX}" y1="${y}" x2="${stemX}" y2="${stemY2}" stroke="${color}" stroke-width="1.8" />`;
  }
  if (isEighth) {
    const flagDir = stemUp ? 1 : -1;
    svg += `<path d="M ${stemX} ${stemY2} q 9 ${6 * flagDir} 7 ${15 * flagDir}" fill="none" stroke="${color}" stroke-width="1.8" />`;
  }
  if (isSixteenth) {
    const flagDir = stemUp ? 1 : -1;
    svg += `<path d="M ${stemX} ${stemY2 + 6 * flagDir} q 9 ${6 * flagDir} 7 ${15 * flagDir}" fill="none" stroke="${color}" stroke-width="1.8" />`;
  }
  if (isDotted) {
    svg += `<circle cx="${x + 11}" cy="${y - 2}" r="2.2" fill="${color}" />`;
  }
  return svg;
}

// 1. 和弦词典：吉他指板下方的互动五线谱（左：和弦叠置，右：当前调式音阶）
function renderDictionaryStaffVisual(chord) {
  const container = document.getElementById("chordStaffVisual");
  if (!container) return;
  const chordMidis = getChordMidi(chord, 4);
  const scaleNotes = getScaleNotes();
  const scaleMidis = scaleNotes.map((pc, idx) => {
    let m = 60 + pc;
    if (idx > 0 && m < 60 + scaleNotes[0]) m += 12;
    return m;
  });

  const bottomY = 104;
  const lineGap = 11;
  const staffLines = [0, 2, 4, 6, 8].map((s) => {
    const y = staffStepToY(s, bottomY, lineGap);
    return `<line x1="28" y1="${y}" x2="752" y2="${y}" stroke="var(--staff-line)" stroke-width="1.2" />`;
  }).join("");

  // 左侧：和弦音叠置 + 分解展示
  const chordStackX = 118;
  const chordNotesSvg = chordMidis.map((midi, i) => {
    const coord = midiToStaffCoord(midi, "treble");
    // 防止二度音符头重叠
    const prevCoord = i > 0 ? midiToStaffCoord(chordMidis[i - 1], "treble") : null;
    const xShift = prevCoord && Math.abs(coord.stepsFromBottomLine - prevCoord.stepsFromBottomLine) <= 1 ? 13 : 0;
    const cx = chordStackX + xShift;
    const cy = staffStepToY(coord.stepsFromBottomLine, bottomY, lineGap);
    const acc = coord.alter === 1 ? "♯" : coord.alter === -1 ? "♭" : "";
    const noteLabel = midiToNoteName(midi);
    const ivLabel = chordToneLabel(chord, chord.intervals[i]);
    return `
      <g class="staff-note-group" data-staff-midi="${midi}">
        ${renderLedgerLinesSvg(coord.stepsFromBottomLine, cx, bottomY, lineGap)}
        ${acc ? `<text x="${cx - 18}" y="${cy + 4}" fill="var(--staff-acc)" font-size="13" font-weight="800">${acc}</text>` : ""}
        ${renderNoteHeadSvg(cx, cy, "w", "var(--staff-note)", false)}
        <text x="${cx + 16 + (i % 2) * 38}" y="${cy + 4}" fill="var(--staff-text)" font-size="10.5" font-weight="800">${ivLabel}:${noteLabel}</text>
      </g>
    `;
  }).join("");

  // 右侧：调式音阶逐音展示
  const scaleStartX = 285;
  const scaleStepX = Math.min(62, Math.floor(440 / Math.max(1, scaleMidis.length)));
  const degreeLabels = getDegreeLabels();
  const scaleNotesSvg = scaleMidis.map((midi, idx) => {
    const cx = scaleStartX + idx * scaleStepX;
    const coord = midiToStaffCoord(midi, "treble");
    const cy = staffStepToY(coord.stepsFromBottomLine, bottomY, lineGap);
    const acc = coord.alter === 1 ? "♯" : coord.alter === -1 ? "♭" : "";
    const noteLabel = midiToNoteName(midi);
    const deg = degreeLabels[idx] || `${idx + 1}`;
    const isChordTone = getChordPitchClasses(chord).has(mod(midi, 12));
    const color = isChordTone ? "var(--staff-note)" : "var(--staff-scale)";
    return `
      <g class="staff-note-group" data-staff-midi="${midi}">
        ${renderLedgerLinesSvg(coord.stepsFromBottomLine, cx, bottomY, lineGap)}
        ${acc ? `<text x="${cx - 15}" y="${cy + 4}" fill="var(--staff-acc)" font-size="12" font-weight="800">${acc}</text>` : ""}
        ${renderNoteHeadSvg(cx, cy, "q", color, coord.stepsFromBottomLine < 4)}
        <text x="${cx}" y="136" text-anchor="middle" fill="var(--staff-text)" font-size="10.5" font-weight="800">${noteLabel}</text>
        <text x="${cx}" y="150" text-anchor="middle" fill="var(--staff-sub)" font-size="9.5" font-weight="700">${deg}</text>
      </g>
    `;
  }).join("");

  container.innerHTML = `
    <div class="staff-card-header">
      <div>
        <strong>${isEnglish()
          ? `Staff map · ${getChordDisplayName(chord)} & ${noteName(state.root)} ${getModeLabel()}`
          : `五线谱音位对照（${getChordDisplayName(chord)} 与 ${noteName(state.root)} ${getModeLabel()}）`}</strong>
        <span>${isEnglish()
          ? "Click any note to hear it · violet = chord tone, amber = scale tone"
          : "点击谱面任意音符可直接发声 · 蓝紫色为和弦音，琥珀色为音阶音"}</span>
      </div>
      <button type="button" class="ghost-button mini-button" data-play-staff-chord="1">${isEnglish() ? "▶ Play staff chord" : "▶ 试听五线谱和弦"}</button>
    </div>
    <div class="staff-svg-wrap">
      <svg class="staff-svg" viewBox="0 0 780 162" aria-label="和弦与调式五线谱视图" style="color: var(--staff-line)">
        ${staffLines}
        <text x="36" y="${bottomY - 8}" fill="var(--staff-clef)" font-size="42" font-family="serif">𝄞</text>
        <text x="118" y="34" text-anchor="middle" fill="var(--staff-label)" font-size="11.5" font-weight="800">${getChordDisplayName(chord)} ${isEnglish() ? "stacked chord" : "叠置和弦"}</text>
        ${chordNotesSvg}
        <line x1="238" y1="${staffStepToY(8, bottomY, lineGap)}" x2="238" y2="${bottomY}" stroke="var(--staff-guide)" stroke-width="1.6" />
        <text x="480" y="34" text-anchor="middle" fill="var(--staff-scale)" font-size="11.5" font-weight="800">${noteName(state.root)} ${getModeLabel()} ${isEnglish() ? "scale (click a note to hear it)" : "音阶（点击单音试听）"}</text>
        ${scaleNotesSvg}
        <line x1="748" y1="${staffStepToY(8, bottomY, lineGap)}" x2="748" y2="${bottomY}" stroke="var(--staff-guide-strong)" stroke-width="2.5" />
      </svg>
    </div>
  `;
}

/* ── 谱例编辑：撤销 / 重做 / 版本快照系统 ────────────────────── */
const scoreHistory = {
  undoStack: [],
  redoStack: [],
  snapshots: [],
  isRestoring: false,
};

function captureScoreSnapshot(label = "") {
  return {
    timestamp: new Date().toLocaleTimeString("zh-HK", { hour12: false }),
    label: label || `版本 ${scoreHistory.snapshots.length + 1}`,
    scoreTimeSig: state.scoreTimeSig || "4/4",
    scoreKeySig: state.scoreKeySig || "C",
    scoreBpm: state.scoreBpm || 100,
    scoreRepeat: state.scoreRepeat || "none",
    tabTuning: state.tabTuning || "standard",
    tabCapo: state.tabCapo || 0,
    tabBeats: state.tabBeats,
    tabGrid: JSON.parse(JSON.stringify(state.tabGrid)),
    tabDurations: [...(state.tabDurations || [])],
    tabTitle: els.tabTitleInput?.value || "",
    pianoTitle: els.pianoTitleInput?.value || "",
    rightHand: els.rightHandInput?.value || "",
    leftHand: els.leftHandInput?.value || "",
    scoreMemo: els.scoreMemoInput?.value || "",
  };
}

function pushScoreUndoState() {
  if (scoreHistory.isRestoring) return;
  const snap = captureScoreSnapshot();
  const prev = scoreHistory.undoStack.at(-1);
  if (prev && JSON.stringify({ ...prev, timestamp: "" }) === JSON.stringify({ ...snap, timestamp: "" })) return;
  scoreHistory.undoStack.push(snap);
  if (scoreHistory.undoStack.length > 40) scoreHistory.undoStack.shift();
  scoreHistory.redoStack = [];
  updateUndoRedoButtons();
}

function applyScoreSnapshot(snap) {
  if (!snap) return;
  scoreHistory.isRestoring = true;
  state.scoreTimeSig = snap.scoreTimeSig || "4/4";
  state.scoreKeySig = snap.scoreKeySig || "C";
  state.scoreBpm = snap.scoreBpm || 100;
  state.scoreRepeat = snap.scoreRepeat || "none";
  state.tabTuning = snap.tabTuning || "standard";
  state.tabCapo = Number(snap.tabCapo) || 0;
  state.tabBeats = snap.tabBeats || 4;
  state.tabGrid = normalizeTabGrid(snap.tabGrid, state.tabBeats);
  state.tabDurations = normalizeTabDurations(snap.tabDurations, state.tabBeats);
  if (els.tabTitleInput) els.tabTitleInput.value = snap.tabTitle || "";
  if (els.pianoTitleInput) els.pianoTitleInput.value = snap.pianoTitle || "";
  if (els.rightHandInput) els.rightHandInput.value = snap.rightHand || "";
  if (els.leftHandInput) els.leftHandInput.value = snap.leftHand || "";
  if (els.scoreMemoInput) els.scoreMemoInput.value = snap.scoreMemo || "";
  syncScoreStructureSelectors();
  renderTabEditor();
  updateTabPreview();
  renderTabStaffVisual();
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  persist();
  scoreHistory.isRestoring = false;
  updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
  const undoBtn = document.getElementById("scoreUndoBtn");
  const redoBtn = document.getElementById("scoreRedoBtn");
  if (undoBtn) undoBtn.disabled = scoreHistory.undoStack.length <= 1;
  if (redoBtn) redoBtn.disabled = scoreHistory.redoStack.length === 0;
  const versionSelect = document.getElementById("scoreVersionSelect");
  if (versionSelect) {
    versionSelect.innerHTML = `<option value="">历史快照 (${scoreHistory.snapshots.length})</option>` +
      scoreHistory.snapshots.map((s, idx) => `<option value="${idx}">${escapeHtml(s.label)} · ${s.timestamp}</option>`).join("");
  }
}

function getBeatsPerMeasure() {
  const sig = state.scoreTimeSig || "4/4";
  const [num] = sig.split("/").map(Number);
  return num || 4;
}

function normalizeTabDurations(durations, beats) {
  const arr = Array.isArray(durations) ? durations.slice(0, beats) : [];
  while (arr.length < beats) arr.push("q");
  return arr.map((d) => (DURATION_SPECS[d] ? d : "q"));
}

// 解析六线谱单元格（如 "7h9", "5b7", "x", "12~"）
function parseTabCellToken(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return null;
  if (text.toLowerCase() === "x") {
    return { muted: true, fret: 0, secondaryFret: null, tech: "x", raw: "x" };
  }
  const match = text.match(/^(\d{1,2})(?:([hpb\/\\~◇])(\d{1,2})?)?$/i);
  if (match) {
    return {
      muted: false,
      fret: Number(match[1]),
      tech: match[2] || "",
      secondaryFret: match[3] !== undefined ? Number(match[3]) : null,
      raw: text,
    };
  }
  const numOnly = parseInt(text, 10);
  if (!Number.isNaN(numOnly)) {
    return { muted: false, fret: numOnly, tech: "", secondaryFret: null, raw: String(numOnly) };
  }
  return null;
}

// 渲染吉他同步五线谱
function renderTabStaffVisual() {
  const wrap = document.getElementById("tabStaffVisual");
  if (!wrap) return;
  const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
  const capo = Number(state.tabCapo) || 0;
  const beats = state.tabBeats;
  const bpmCount = getBeatsPerMeasure();
  const durations = normalizeTabDurations(state.tabDurations, beats);
  const colWidth = 54;
  const startX = 108;
  const width = Math.max(660, startX + beats * colWidth + 60);
  const bottomY = 106;
  const lineGap = 10;

  const staffLines = [0, 2, 4, 6, 8].map((s) => {
    const y = staffStepToY(s, bottomY, lineGap);
    return `<line x1="20" y1="${y}" x2="${width - 24}" y2="${y}" stroke="rgba(148,163,184,0.38)" stroke-width="1.2" />`;
  }).join("");

  const [sigNum, sigDen] = (state.scoreTimeSig || "4/4").split("/");
  const keySpec = KEY_SIGNATURE_SPECS[state.scoreKeySig || "C"] || KEY_SIGNATURE_SPECS.C;
  const keyLabel = keySpec.fifths > 0 ? `${keySpec.fifths}♯` : keySpec.fifths < 0 ? `${Math.abs(keySpec.fifths)}♭` : "♮";

  let notesSvg = "";
  for (let col = 0; col < beats; col++) {
    const cx = startX + col * colWidth;
    const dur = durations[col] || "q";
    // 小节线
    if (col > 0 && col % bpmCount === 0) {
      const barX = cx - colWidth / 2;
      notesSvg += `<line x1="${barX}" y1="${staffStepToY(8, bottomY, lineGap)}" x2="${barX}" y2="${bottomY}" stroke="rgba(148,163,184,0.68)" stroke-width="1.6" />`;
      notesSvg += `<text x="${barX + 4}" y="26" fill="#94a3b8" font-size="10" font-weight="800">M${Math.floor(col / bpmCount) + 1}</text>`;
    }
    const activeTokens = [];
    for (let row = 0; row < 6; row++) {
      const parsed = parseTabCellToken(state.tabGrid[row]?.[col]);
      if (!parsed) continue;
      // row 0 是最高音弦 e，对应 tuning.midi[5 - row]
      const openMidi = tuning.midi[5 - row] + capo;
      const midi = openMidi + parsed.fret;
      activeTokens.push({ row, parsed, midi });
    }
    if (!activeTokens.length) {
      notesSvg += `<text x="${cx}" y="${staffStepToY(4, bottomY, lineGap) + 4}" text-anchor="middle" fill="#64748b" font-size="13">𝄽</text>`;
      continue;
    }
    activeTokens.forEach((item, idx) => {
      // 吉他记谱高八度记谱（高音谱表移调乐器惯例，+12 使低把位落在五线谱舒适区）
      const displayMidi = item.midi + 12;
      const coord = midiToStaffCoord(displayMidi, "treble");
      const cy = staffStepToY(coord.stepsFromBottomLine, bottomY, lineGap);
      const acc = coord.alter === 1 ? "♯" : coord.alter === -1 ? "♭" : "";
      if (item.parsed.muted) {
        notesSvg += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fb7185" font-size="13" font-weight="900">✕</text>`;
      } else {
        notesSvg += `
          <g class="staff-note-group" data-staff-midi="${item.midi}">
            ${renderLedgerLinesSvg(coord.stepsFromBottomLine, cx, bottomY, lineGap)}
            ${acc ? `<text x="${cx - 14}" y="${cy + 4}" fill="#fbbf24" font-size="11" font-weight="800">${acc}</text>` : ""}
            ${renderNoteHeadSvg(cx, cy, dur, "#818cf8", idx === 0)}
            ${item.parsed.tech ? `<text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="#f59e0b" font-size="10" font-weight="900">${escapeHtml(item.parsed.raw)}</text>` : ""}
          </g>
        `;
      }
    });
  }

  const repeatLeft = state.scoreRepeat === "repeat" ? `<text x="86" y="${bottomY - 12}" fill="#f59e0b" font-size="22" font-weight="900">𝄆</text>` : "";
  const repeatRight = state.scoreRepeat === "repeat" ? `<text x="${width - 38}" y="${bottomY - 12}" fill="#f59e0b" font-size="22" font-weight="900">𝄇</text>` : "";

  wrap.innerHTML = `
    <div class="staff-card-header">
      <strong>吉他五线谱实时联动预览（${tuning.label}${capo ? ` · Capo ${capo}` : ""}）</strong>
      <span>拍号 ${state.scoreTimeSig} · 调号 ${state.scoreKeySig} (${keyLabel}) · 速度 ${state.scoreBpm} BPM</span>
    </div>
    <div class="staff-svg-wrap">
      <svg class="staff-svg" viewBox="0 0 ${width} 142" aria-label="吉他五线谱同步视图">
        ${staffLines}
        <text x="26" y="${bottomY - 6}" fill="#818cf8" font-size="38" font-family="serif">𝄞</text>
        <text x="58" y="48" fill="#fbbf24" font-size="11" font-weight="800">${keyLabel}</text>
        <text x="72" y="${bottomY - 22}" fill="#cbd5e1" font-size="15" font-weight="900">${sigNum}</text>
        <text x="72" y="${bottomY - 4}" fill="#cbd5e1" font-size="15" font-weight="900">${sigDen}</text>
        ${repeatLeft}
        ${notesSvg}
        ${repeatRight}
        <line x1="${width - 24}" y1="${staffStepToY(8, bottomY, lineGap)}" x2="${width - 24}" y2="${bottomY}" stroke="rgba(148,163,184,0.85)" stroke-width="2.4" />
      </svg>
    </div>
  `;
}

/* ── 钢琴大谱表（Grand Staff SVG）与互动钢琴卷帘（Piano Roll） ── */
function parsePianoHandMeasures(text, fallbackOctave = 4) {
  const rawMeasures = String(text || "")
    .split("|")
    .map((m) => m.trim())
    .filter(Boolean);
  if (!rawMeasures.length) return [];
  return rawMeasures.map((measureStr) => {
    // 支持用逗号分隔同小节内的多拍，或者空格分隔同拍和弦/单音
    const beatGroups = measureStr.includes(",")
      ? measureStr.split(",").map((g) => g.trim()).filter(Boolean)
      : [measureStr];
    return beatGroups.map((group) => {
      const tokens = group.split(/\s+/).filter(Boolean);
      let dur = "q";
      const midis = [];
      tokens.forEach((tok) => {
        const [notePart, durPart] = tok.split("/");
        if (durPart && DURATION_SPECS[durPart]) dur = durPart;
        const m = parseNoteToken(notePart, fallbackOctave);
        if (m !== null) midis.push(m);
      });
      return { midis, dur };
    });
  });
}

function renderPianoStaffAndRoll() {
  const staffContainer = document.getElementById("pianoStaffVisual");
  const rollContainer = document.getElementById("pianoRollVisual");
  if (!staffContainer || !rollContainer) return;

  const rhMeasures = parsePianoHandMeasures(els.rightHandInput?.value || "", 4);
  const lhMeasures = parsePianoHandMeasures(els.leftHandInput?.value || "", 3);
  const measureCount = Math.max(1, rhMeasures.length, lhMeasures.length);
  const measureWidth = 140;
  const startX = 104;
  const width = Math.max(660, startX + measureCount * measureWidth + 50);
  const trebleBottomY = 92;
  const bassBottomY = 182;
  const lineGap = 10;

  const trebleLines = [0, 2, 4, 6, 8].map((s) => {
    const y = staffStepToY(s, trebleBottomY, lineGap);
    return `<line x1="24" y1="${y}" x2="${width - 24}" y2="${y}" stroke="rgba(148,163,184,0.38)" stroke-width="1.2" />`;
  }).join("");

  const bassLines = [0, 2, 4, 6, 8].map((s) => {
    const y = staffStepToY(s, bassBottomY, lineGap);
    return `<line x1="24" y1="${y}" x2="${width - 24}" y2="${y}" stroke="rgba(148,163,184,0.38)" stroke-width="1.2" />`;
  }).join("");

  const [sigNum, sigDen] = (state.scoreTimeSig || "4/4").split("/");
  let staffEventsSvg = "";

  for (let m = 0; m < measureCount; m++) {
    const mStartX = startX + m * measureWidth;
    if (m > 0) {
      staffEventsSvg += `<line x1="${mStartX - 16}" y1="${staffStepToY(8, trebleBottomY, lineGap)}" x2="${mStartX - 16}" y2="${bassBottomY}" stroke="rgba(148,163,184,0.6)" stroke-width="1.5" />`;
    }
    staffEventsSvg += `<text x="${mStartX - 10}" y="26" fill="#94a3b8" font-size="10" font-weight="800">M${m + 1}</text>`;

    const rhEvents = rhMeasures[m] || [];
    rhEvents.forEach((ev, bIdx) => {
      const cx = mStartX + bIdx * Math.floor((measureWidth - 28) / Math.max(1, rhEvents.length));
      ev.midis.forEach((midi) => {
        const coord = midiToStaffCoord(midi, "treble");
        const cy = staffStepToY(coord.stepsFromBottomLine, trebleBottomY, lineGap);
        const acc = coord.alter === 1 ? "♯" : coord.alter === -1 ? "♭" : "";
        staffEventsSvg += `
          <g class="staff-note-group" data-staff-midi="${midi}">
            ${renderLedgerLinesSvg(coord.stepsFromBottomLine, cx, trebleBottomY, lineGap)}
            ${acc ? `<text x="${cx - 14}" y="${cy + 4}" fill="#fbbf24" font-size="11" font-weight="800">${acc}</text>` : ""}
            ${renderNoteHeadSvg(cx, cy, ev.dur, "#818cf8", true)}
          </g>
        `;
      });
    });

    const lhEvents = lhMeasures[m] || [];
    lhEvents.forEach((ev, bIdx) => {
      const cx = mStartX + bIdx * Math.floor((measureWidth - 28) / Math.max(1, lhEvents.length));
      ev.midis.forEach((midi) => {
        const coord = midiToStaffCoord(midi, "bass");
        const cy = staffStepToY(coord.stepsFromBottomLine, bassBottomY, lineGap);
        const acc = coord.alter === 1 ? "♯" : coord.alter === -1 ? "♭" : "";
        staffEventsSvg += `
          <g class="staff-note-group" data-staff-midi="${midi}">
            ${renderLedgerLinesSvg(coord.stepsFromBottomLine, cx, bassBottomY, lineGap)}
            ${acc ? `<text x="${cx - 14}" y="${cy + 4}" fill="#fbbf24" font-size="11" font-weight="800">${acc}</text>` : ""}
            ${renderNoteHeadSvg(cx, cy, ev.dur, "#f59e0b", false)}
          </g>
        `;
      });
    });
  }

  staffContainer.innerHTML = `
    <div class="staff-card-header">
      <strong>高低音大谱表（Grand Staff · 右手高音谱表 + 左手低音谱表）</strong>
      <span>点击音符可试听 · 小节以“|”分隔，小节内分拍可用“,”分隔，时值可加 /w /h /q /e</span>
    </div>
    <div class="staff-svg-wrap">
      <svg class="staff-svg" viewBox="0 0 ${width} 214" aria-label="钢琴高低音大谱表视图">
        <line x1="24" y1="${staffStepToY(8, trebleBottomY, lineGap)}" x2="24" y2="${bassBottomY}" stroke="#818cf8" stroke-width="3" />
        ${trebleLines}
        ${bassLines}
        <text x="30" y="${trebleBottomY - 6}" fill="#818cf8" font-size="38" font-family="serif">𝄞</text>
        <text x="30" y="${bassBottomY - 10}" fill="#f59e0b" font-size="32" font-family="serif">𝄢</text>
        <text x="68" y="${trebleBottomY - 22}" fill="#cbd5e1" font-size="14" font-weight="900">${sigNum}</text>
        <text x="68" y="${trebleBottomY - 4}" fill="#cbd5e1" font-size="14" font-weight="900">${sigDen}</text>
        <text x="68" y="${bassBottomY - 22}" fill="#cbd5e1" font-size="14" font-weight="900">${sigNum}</text>
        <text x="68" y="${bassBottomY - 4}" fill="#cbd5e1" font-size="14" font-weight="900">${sigDen}</text>
        ${staffEventsSvg}
        <line x1="${width - 24}" y1="${staffStepToY(8, trebleBottomY, lineGap)}" x2="${width - 24}" y2="${bassBottomY}" stroke="rgba(148,163,184,0.85)" stroke-width="2.4" />
      </svg>
    </div>
  `;

  // 渲染互动钢琴卷帘窗（Piano Roll）
  const rollCols = Math.max(4, measureCount);
  const scalePcs = getScaleNotes();
  const rollMidis = [
    72, 71, 69, 67, 65, 64, 62, 60, // 右手常用区 C4-C5
    55, 53, 52, 50, 48, 45, 43      // 左手常用区 G2-G3
  ];
  rollContainer.style.setProperty("--roll-cols", rollCols);

  const headerRow = `<div class="roll-pitch-label">小节</div>` +
    Array.from({ length: rollCols }, (_, c) => `<div class="roll-pitch-label" style="justify-content:center;">M${c + 1}</div>`).join("");

  const gridRows = rollMidis.map((midi) => {
    const name = midiToNoteName(midi);
    const cells = Array.from({ length: rollCols }, (_, colIdx) => {
      const rhHas = (rhMeasures[colIdx] || []).some((ev) => ev.midis.includes(midi));
      const lhHas = (lhMeasures[colIdx] || []).some((ev) => ev.midis.includes(midi));
      const cls = rhHas && lhHas ? "both-active" : rhHas ? "rh-active" : lhHas ? "lh-active" : "";
      return `<button type="button" class="roll-cell ${cls}" data-roll-midi="${midi}" data-roll-col="${colIdx}" title="点击切换 ${name}（第 ${colIdx + 1} 小节）"></button>`;
    }).join("");
    return `<div class="roll-pitch-label">${name}</div>${cells}`;
  }).join("");

  rollContainer.innerHTML = `
    <div class="staff-card-header">
      <strong>互动钢琴卷帘窗（Piano Roll）</strong>
      <span>点击网格可直接增删音符（C4 及以上归入右手，B3 及以下归入左手）</span>
    </div>
    <div class="piano-roll-grid" style="--roll-cols:${rollCols}">
      ${headerRow}
      ${gridRows}
    </div>
  `;
}

function togglePianoRollCell(midi, colIdx) {
  pushScoreUndoState();
  const isRightHand = midi >= 60;
  const targetInput = isRightHand ? els.rightHandInput : els.leftHandInput;
  const fallbackOctave = isRightHand ? 4 : 3;
  const rawParts = targetInput.value.trim()
    ? targetInput.value.split("|").map((s) => s.trim())
    : [];
  while (rawParts.length <= colIdx) rawParts.push("");
  const currentTokens = rawParts[colIdx].split(/\s+/).filter(Boolean);
  const noteStr = midiToNoteName(midi);
  const existingIdx = currentTokens.findIndex((tok) => parseNoteToken(tok.split("/")[0], fallbackOctave) === midi);
  if (existingIdx >= 0) {
    currentTokens.splice(existingIdx, 1);
  } else {
    currentTokens.push(noteStr);
    const ctx = getAudioContext();
    triggerMidi(midi, ctx.currentTime + 0.01, 0.55, 0.85);
  }
  rawParts[colIdx] = currentTokens.join(" ");
  targetInput.value = rawParts.filter((p, i) => p || i < rawParts.length - 1).join(" | ");
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  persist();
}

/* ── 钢琴和弦高级排列构建器与自动声部优化 ─────────────────────── */
function buildAdvancedPianoVoicing(rootPc, chord, voicingType = "close", octave = 4) {
  const baseMidi = 12 * (octave + 1) + rootPc;
  let midis = chord.intervals.map((iv) => baseMidi + iv);
  if (voicingType === "inv1" && midis.length >= 2) {
    midis[0] += 12;
  } else if (voicingType === "inv2" && midis.length >= 3) {
    midis[0] += 12;
    midis[1] += 12;
  } else if (voicingType === "inv3" && midis.length >= 4) {
    midis[0] += 12;
    midis[1] += 12;
    midis[2] += 12;
  } else if (voicingType === "drop2" && midis.length >= 4) {
    midis.sort((a, b) => a - b);
    midis[midis.length - 2] -= 12;
  } else if (voicingType === "drop3" && midis.length >= 4) {
    midis.sort((a, b) => a - b);
    midis[midis.length - 3] -= 12;
  } else if (voicingType === "rootless") {
    // 省略根音，保留三、七、九/十三音
    const nonRoot = chord.intervals.filter((iv) => mod(iv, 12) !== 0);
    midis = (nonRoot.length ? nonRoot : chord.intervals).map((iv) => baseMidi + iv);
    if (!nonRoot.some((iv) => iv >= 12)) midis.push(baseMidi + 14);
  } else if (voicingType === "quartal") {
    midis = [0, 5, 10, 15].map((iv) => baseMidi + iv);
  }
  return midis.sort((a, b) => a - b);
}

function optimizePianoScoreVoiceLeading() {
  pushScoreUndoState();
  const measures = els.rightHandInput.value.split("|").map((s) => s.trim()).filter(Boolean);
  if (measures.length < 2) {
    showToast("至少需要 2 个小节的和弦才能优化声部平滑度", "info");
    return;
  }
  let prevMidis = null;
  const optimized = measures.map((mStr) => {
    const tokens = mStr.split(/\s+/).filter(Boolean);
    const midis = tokens.map((t) => parseNoteToken(t.split("/")[0], 4)).filter((m) => m !== null);
    if (!midis.length) return mStr;
    if (!prevMidis) {
      prevMidis = midis;
      return midis.map((m) => midiToNoteName(m)).join(" ");
    }
    const avgPrev = prevMidis.reduce((a, b) => a + b, 0) / prevMidis.length;
    const adjusted = midis.map((m) => {
      let best = m;
      [-12, 0, 12].forEach((shift) => {
        if (Math.abs(m + shift - avgPrev) < Math.abs(best - avgPrev)) {
          best = m + shift;
        }
      });
      return Math.max(48, Math.min(84, best));
    }).sort((a, b) => a - b);
    prevMidis = adjusted;
    return adjusted.map((m) => midiToNoteName(m)).join(" ");
  });
  els.rightHandInput.value = optimized.join(" | ");
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  persist();
  showToast("已按最小声部移动原则平滑优化右手和弦连接", "success");
}

/* ── 谱例实时回放引擎（吉他六线谱 + 钢琴双声部合奏） ────────────── */
let scorePlaybackTimers = [];

function stopScorePlayback() {
  scorePlaybackTimers.forEach((id) => clearTimeout(id));
  scorePlaybackTimers = [];
  document.querySelectorAll(".playing-col").forEach((el) => el.classList.remove("playing-col"));
  stopAllAudio();
}

window.addEventListener("pagehide", () => stopAllAudio());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAllAudio();
});

function playTabScore() {
  stopScorePlayback();
  const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
  const capo = Number(state.tabCapo) || 0;
  const bpm = Math.max(40, Math.min(240, Number(state.scoreBpm) || 100));
  const secPerBeat = 60 / bpm;
  const beats = state.tabBeats;
  const durations = normalizeTabDurations(state.tabDurations, beats);
  const ctx = getAudioContext();

  // 根据反复记号展开播放列序列
  let colsToPlay = Array.from({ length: beats }, (_, i) => i);
  if (state.scoreRepeat === "repeat") {
    colsToPlay = [...colsToPlay, ...colsToPlay];
  } else if (state.scoreRepeat === "dc" && beats >= 2) {
    colsToPlay = [...colsToPlay, ...colsToPlay.slice(0, Math.ceil(beats / 2))];
  }

  let elapsed = 0.04;
  colsToPlay.forEach((col) => {
    const durCode = durations[col] || "q";
    const durBeats = DURATION_SPECS[durCode]?.beats || 1;
    const stepDuration = durBeats * secPerBeat;
    const startAt = ctx.currentTime + elapsed;

    let noteIndex = 0;
    for (let row = 5; row >= 0; row--) {
      const parsed = parseTabCellToken(state.tabGrid[row]?.[col]);
      if (!parsed) continue;
      const openMidi = tuning.midi[5 - row] + capo;
      const primaryMidi = openMidi + parsed.fret;
      const strumOffset = noteIndex * 0.018;
      noteIndex += 1;

      if (parsed.muted) {
        triggerMuteClick(startAt + strumOffset, 0.24);
      } else {
        triggerMidi(primaryMidi, startAt + strumOffset, stepDuration * 0.92, 0.82);
        if (parsed.secondaryFret !== null) {
          const secondMidi = openMidi + parsed.secondaryFret;
          triggerMidi(secondMidi, startAt + stepDuration * 0.48, stepDuration * 0.5, 0.78);
        } else if (parsed.tech === "b") {
          triggerMidi(primaryMidi + 2, startAt + stepDuration * 0.45, stepDuration * 0.5, 0.78);
        }
      }
    }

    const highlightDelay = Math.round(elapsed * 1000);
    scorePlaybackTimers.push(
      window.setTimeout(() => {
        document.querySelectorAll(".playing-col").forEach((el) => el.classList.remove("playing-col"));
        document.querySelectorAll(`[data-col="${col}"], [data-dur-col="${col}"]`).forEach((el) => el.classList.add("playing-col"));
      }, highlightDelay)
    );
    elapsed += stepDuration;
  });

  scorePlaybackTimers.push(
    window.setTimeout(() => {
      document.querySelectorAll(".playing-col").forEach((el) => el.classList.remove("playing-col"));
    }, Math.round(elapsed * 1000) + 120)
  );
  showToast(`正在回放吉他谱（${bpm} BPM · ${tuning.names.join("")}）`, "info");
}

function playPianoScore() {
  stopScorePlayback();
  const rhMeasures = parsePianoHandMeasures(els.rightHandInput?.value || "", 4);
  const lhMeasures = parsePianoHandMeasures(els.leftHandInput?.value || "", 3);
  const measureCount = Math.max(rhMeasures.length, lhMeasures.length);
  if (!measureCount) {
    showToast("请先输入或插入钢琴双手音符", "info");
    return;
  }
  const bpm = Math.max(40, Math.min(240, Number(state.scoreBpm) || 100));
  const secPerBeat = 60 / bpm;
  const ctx = getAudioContext();

  let measureIndices = Array.from({ length: measureCount }, (_, i) => i);
  if (state.scoreRepeat === "repeat") {
    measureIndices = [...measureIndices, ...measureIndices];
  }

  let elapsed = 0.04;
  measureIndices.forEach((mIdx) => {
    const rhEvents = rhMeasures[mIdx] || [];
    const lhEvents = lhMeasures[mIdx] || [];
    const maxEvents = Math.max(1, rhEvents.length, lhEvents.length);
    for (let eIdx = 0; eIdx < maxEvents; eIdx++) {
      const rhEv = rhEvents[eIdx];
      const lhEv = lhEvents[eIdx];
      const durCode = rhEv?.dur || lhEv?.dur || "h";
      const durSec = (DURATION_SPECS[durCode]?.beats || 1.5) * secPerBeat;
      const at = ctx.currentTime + elapsed;
      if (rhEv) rhEv.midis.forEach((m, idx) => triggerMidi(m, at + idx * 0.012, durSec * 0.92, 0.82));
      if (lhEv) lhEv.midis.forEach((m, idx) => triggerMidi(m, at + idx * 0.012, durSec * 0.95, 0.72));
      elapsed += durSec;
    }
  });
  showToast(`正在回放钢琴双声部谱例（${bpm} BPM）`, "info");
}

/* ── 标准二进制 MIDI (.mid) 与 MusicXML (.musicxml) 导出引擎 ── */
function encodeVarLen(value) {
  let buffer = value & 0x7f;
  const bytes = [];
  while ((value >>= 7) > 0) {
    buffer <<= 8;
    buffer |= (value & 0x7f) | 0x80;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return bytes;
}

function buildMidiTrackData(events, name = "") {
  const track = [];
  if (name) {
    const bytes = [...name].map((ch) => ch.charCodeAt(0) & 0x7f);
    track.push(0x00, 0xff, 0x03, bytes.length, ...bytes);
  }
  const rawMsgs = [];
  events.forEach((ev) => {
    rawMsgs.push({ tick: ev.startTick, type: 0x90, midi: ev.midi, vel: ev.velocity || 84 });
    rawMsgs.push({ tick: ev.startTick + Math.max(60, ev.durationTicks), type: 0x80, midi: ev.midi, vel: 0 });
  });
  rawMsgs.sort((a, b) => a.tick - b.tick || a.type - b.type);
  let lastTick = 0;
  rawMsgs.forEach((msg) => {
    const delta = Math.max(0, msg.tick - lastTick);
    lastTick = msg.tick;
    track.push(...encodeVarLen(delta), msg.type, msg.midi & 0x7f, msg.vel & 0x7f);
  });
  track.push(0x00, 0xff, 0x2f, 0x00);
  return track;
}

function buildStandardMidiBytes(events, bpm = 100) {
  // Format 0 single-track standard MIDI file, 480 ticks per quarter note
  const tpq = 480;
  const mpq = Math.round(60000000 / bpm);
  const track = [];
  // Tempo meta event
  track.push(0x00, 0xff, 0x51, 0x03, (mpq >> 16) & 0xff, (mpq >> 8) & 0xff, mpq & 0xff);
  track.push(...buildMidiTrackData(events));
  const header = [
    0x4d, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06,
    0x00, 0x00, 0x00, 0x01, (tpq >> 8) & 0xff, tpq & 0xff,
  ];
  const len = track.length;
  const trackHeader = [
    0x4d, 0x54, 0x72, 0x6b,
    (len >> 24) & 0xff, (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff,
  ];
  return new Uint8Array([...header, ...trackHeader, ...track]);
}

function buildMultiTrackMidiBytes(tracks, bpm = 100) {
  const tpq = 480;
  const mpq = Math.round(60000000 / bpm);
  const tempoTrack = [0x00, 0xff, 0x51, 0x03, (mpq >> 16) & 0xff, (mpq >> 8) & 0xff, mpq & 0xff, 0x00, 0xff, 0x2f, 0x00];
  const chunks = [tempoTrack, ...tracks.map((track) => buildMidiTrackData(track.events, track.name))];
  const bytes = [];
  bytes.push(0x4d, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06, 0x00, 0x01);
  bytes.push((chunks.length >> 8) & 0xff, chunks.length & 0xff, (tpq >> 8) & 0xff, tpq & 0xff);
  chunks.forEach((chunk) => {
    const len = chunk.length;
    bytes.push(0x4d, 0x54, 0x72, 0x6b, (len >> 24) & 0xff, (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff, ...chunk);
  });
  return new Uint8Array(bytes);
}

function downloadBinaryFile(filename, uint8Array, mime = "audio/midi") {
  const blob = new Blob([uint8Array], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportScoreAsMidi(type = "tab") {
  const tpq = 480;
  const bpm = Number(state.scoreBpm) || 100;
  let title = "";
  let midiBytes = null;

  if (type === "tab") {
    title = els.tabTitleInput?.value.trim() || "Nebula_Guitar_Tab";
    const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
    const capo = Number(state.tabCapo) || 0;
    const durations = normalizeTabDurations(state.tabDurations, state.tabBeats);
    const events = [];
    let currentTick = 0;
    for (let col = 0; col < state.tabBeats; col++) {
      const durBeats = DURATION_SPECS[durations[col] || "q"]?.beats || 1;
      const durTicks = Math.round(durBeats * tpq);
      for (let row = 0; row < 6; row++) {
        const parsed = parseTabCellToken(state.tabGrid[row]?.[col]);
        if (!parsed || parsed.muted) continue;
        const midi = tuning.midi[5 - row] + capo + parsed.fret;
        events.push({ startTick: currentTick, durationTicks: durTicks, midi, velocity: 88 });
      }
      currentTick += durTicks;
    }
    midiBytes = buildStandardMidiBytes(events, bpm);
  } else {
    title = els.pianoTitleInput?.value.trim() || "Nebula_Piano_Score";
    const rhMeasures = parsePianoHandMeasures(els.rightHandInput?.value || "", 4);
    const lhMeasures = parsePianoHandMeasures(els.leftHandInput?.value || "", 3);
    const count = Math.max(1, rhMeasures.length, lhMeasures.length);
    const [beatsNum, beatType] = (state.scoreTimeSig || "4/4").split("/");
    const measureTicks = Math.max(1, Math.round(Number(beatsNum) * ((tpq * 4) / Number(beatType))));
    const rhEvents = [];
    const lhEvents = [];
    const addHand = (evs, target, velocity, measureStart) => {
      let tick = measureStart;
      (evs || []).forEach((ev) => {
        const durTicks = Math.round((DURATION_SPECS[ev.dur]?.beats || 1) * tpq);
        (ev.midis || []).forEach((midi) => target.push({ startTick: tick, durationTicks: durTicks, midi, velocity }));
        tick += durTicks;
      });
    };
    for (let m = 0; m < count; m += 1) {
      const measureStart = m * measureTicks;
      addHand(rhMeasures[m], rhEvents, 88, measureStart);
      addHand(lhMeasures[m], lhEvents, 76, measureStart);
    }
    midiBytes = buildMultiTrackMidiBytes(
      [
        { name: "Right Hand", events: rhEvents },
        { name: "Left Hand", events: lhEvents },
      ],
      bpm
    );
  }

  downloadBinaryFile(`${safeFileName(title)}.mid`, midiBytes, "audio/midi");
  showToast(
    type === "piano" ? `已导出多轨 MIDI（右手／左手分轨）：${safeFileName(title)}.mid` : `已导出标准 MIDI 文件：${safeFileName(title)}.mid`,
    "success"
  );
}

function midiToXmlPitch(midi, preferFlats = state.useFlats) {
  const sharpSteps = ["C", "C", "D", "D", "E", "F", "F", "G", "G", "A", "A", "B"];
  const sharpAlters = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  const flatSteps = ["C", "D", "D", "E", "E", "F", "G", "G", "A", "A", "B", "B"];
  const flatAlters = [0, -1, 0, -1, 0, 0, -1, 0, -1, 0, -1, 0];
  const pc = mod(midi, 12);
  const octave = Math.floor(midi / 12) - 1;
  return {
    step: preferFlats ? flatSteps[pc] : sharpSteps[pc],
    alter: preferFlats ? flatAlters[pc] : sharpAlters[pc],
    octave,
  };
}

function exportScoreAsMusicXml(type = "tab") {
  const [beatsNum, beatType] = (state.scoreTimeSig || "4/4").split("/");
  const keySpec = KEY_SIGNATURE_SPECS[state.scoreKeySig || "C"] || KEY_SIGNATURE_SPECS.C;
  const preferFlats = (keySpec.flats && keySpec.flats.length > 0) || (state.useFlats && !(keySpec.sharps && keySpec.sharps.length));
  const title = (type === "tab" ? els.tabTitleInput?.value : els.pianoTitleInput?.value)?.trim() || (type === "tab" ? "Nebula Guitar Tab" : "Nebula Piano Score");
  const bpmCount = getBeatsPerMeasure();
  let measuresXml = "";

  if (type === "tab") {
    const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
    const capo = Number(state.tabCapo) || 0;
    const durations = normalizeTabDurations(state.tabDurations, state.tabBeats);
    const totalMeasures = Math.max(1, Math.ceil(state.tabBeats / bpmCount));

    for (let m = 0; m < totalMeasures; m++) {
      let notesXml = "";
      for (let b = 0; b < bpmCount; b++) {
        const col = m * bpmCount + b;
        if (col >= state.tabBeats) break;
        const durSpec = DURATION_SPECS[durations[col] || "q"] || DURATION_SPECS.q;
        const active = [];
        for (let row = 5; row >= 0; row--) {
          const parsed = parseTabCellToken(state.tabGrid[row]?.[col]);
          if (parsed && !parsed.muted) {
            active.push({ stringNum: row + 1, fret: parsed.fret, midi: tuning.midi[5 - row] + capo + parsed.fret });
          }
        }
        if (!active.length) {
          notesXml += `<note><rest/><duration>${Math.round(durSpec.beats * 4)}</duration><type>${durSpec.xmlType}</type></note>`;
        } else {
          active.forEach((item, idx) => {
            const p = midiToXmlPitch(item.midi, preferFlats);
            notesXml += `
              <note>
                ${idx > 0 ? "<chord/>" : ""}
                <pitch><step>${p.step}</step>${p.alter ? `<alter>${p.alter}</alter>` : ""}<octave>${p.octave}</octave></pitch>
                <duration>${Math.round(durSpec.beats * 4)}</duration>
                <type>${durSpec.xmlType}</type>
                <notations><technical><string>${item.stringNum}</string><fret>${item.fret}</fret></technical></notations>
              </note>`;
          });
        }
      }
      measuresXml += `
        <measure number="${m + 1}">
          ${m === 0 ? `<attributes><divisions>4</divisions><key><fifths>${keySpec.fifths}</fifths></key><time><beats>${beatsNum}</beats><beat-type>${beatType}</beat-type></time><clef><sign>TAB</sign><line>5</line></clef></attributes>` : ""}
          ${notesXml}
        </measure>`;
    }
  } else {
    const rhMeasures = parsePianoHandMeasures(els.rightHandInput?.value || "", 4);
    const lhMeasures = parsePianoHandMeasures(els.leftHandInput?.value || "", 3);
    const totalMeasures = Math.max(1, rhMeasures.length, lhMeasures.length);
    const divisions = 4;
    const measureDivisions = Math.max(1, Math.round(Number(beatsNum) * (16 / Number(beatType))));
    const restType = measureDivisions >= 16 ? "whole" : measureDivisions >= 8 ? "half" : "quarter";
    const renderHandXml = (evs, staff) => {
      if (!evs || !evs.length) {
        return `<note><rest/><duration>${measureDivisions}</duration><type>${restType}</type><staff>${staff}</staff></note>`;
      }
      let notesXml = "";
      evs.forEach((ev) => {
        const durSpec = DURATION_SPECS[ev.dur || "q"] || DURATION_SPECS.q;
        (ev.midis || []).forEach((midi, idx) => {
          const p = midiToXmlPitch(midi, preferFlats);
          notesXml += `
            <note>
              ${idx > 0 ? "<chord/>" : ""}
              <pitch><step>${p.step}</step>${p.alter ? `<alter>${p.alter}</alter>` : ""}<octave>${p.octave}</octave></pitch>
              <duration>${Math.round(durSpec.beats * divisions)}</duration>
              <type>${durSpec.xmlType}</type>
              <staff>${staff}</staff>
            </note>`;
        });
      });
      return notesXml;
    };
    for (let m = 0; m < totalMeasures; m += 1) {
      measuresXml += `
        <measure number="${m + 1}">
          ${m === 0 ? `<attributes><divisions>${divisions}</divisions><key><fifths>${keySpec.fifths}</fifths></key><time><beats>${beatsNum}</beats><beat-type>${beatType}</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes>` : ""}
          ${renderHandXml(rhMeasures[m], 1)}
          <backup><duration>${measureDivisions}</duration></backup>
          ${renderHandXml(lhMeasures[m], 2)}
        </measure>`;
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="3.1">
  <work><work-title>${escapeHtml(title)}</work-title></work>
  <part-list>
    <score-part id="P1"><part-name>${type === "tab" ? "Guitar" : "Piano"}</part-name></score-part>
  </part-list>
  <part id="P1">${measuresXml}</part>
</score-partwise>`;

  downloadTextFile(`${safeFileName(title)}.musicxml`, xml);
  showToast(`已导出 MusicXML（可导入 Guitar Pro / MuseScore）`, "success");
}

function openPrintPreviewModal(type = "tab") {
  const modal = document.getElementById("printModal");
  const body = document.getElementById("printSheetPreview");
  if (!modal || !body) return;
  const title = (type === "tab" ? els.tabTitleInput?.value : els.pianoTitleInput?.value)?.trim() || (type === "tab" ? "未命名吉他谱" : "未命名钢琴谱");
  const memo = els.scoreMemoInput?.value.trim() || "无附加备注";
  const staffHtml = type === "tab"
    ? (document.getElementById("tabStaffVisual")?.querySelector(".staff-svg-wrap")?.innerHTML || "")
    : (document.getElementById("pianoStaffVisual")?.querySelector(".staff-svg-wrap")?.innerHTML || "");
  const textBody = type === "tab" ? serializeTabGrid() : buildPianoScore(title, memo).body;

  body.innerHTML = `
    <h3>${escapeHtml(title)}</h3>
    <p class="print-meta">拍号：${state.scoreTimeSig} · 调号：${state.scoreKeySig} · 速度：${state.scoreBpm} BPM · 备注：${escapeHtml(memo)}</p>
    <div class="print-sheet">
      ${staffHtml ? `<div class="print-staff">${staffHtml}</div>` : `<pre>${escapeHtml(textBody)}</pre>`}
    </div>
  `;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  window.requestAnimationFrame(() => {
    document.getElementById("closePrintModalBtn")?.focus({ preventScroll: true });
  });
}

function initialize() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  loadState();
  bindEvents();
  renderAll();
  initLanguageObserver();
  const initial = (location.hash || "").replace("#", "");
  const initialHash = location.hash;
  // 移除錨點再載入，避免瀏覽器把 #view 當錨點捲到半頁（頁首與導語會被藏住）
  if (initialHash && VIEW_META[initial]) {
    try {
      history.replaceState({ view: initial }, "", location.pathname + location.search);
    } catch {
      /* ignore */
    }
  }
  setView(VIEW_META[initial] ? initial : "home", { push: false, scroll: false, focus: false, animate: false });
  renderLevelChrome();
  window.scrollTo(0, 0);
  if (initialHash && VIEW_META[initial]) {
    window.addEventListener(
      "load",
      () => {
        window.scrollTo(0, 0);
        window.requestAnimationFrame(() => window.scrollTo(0, 0));
        try {
          history.replaceState({ view: initial }, "", initialHash);
        } catch {
          /* ignore */
        }
      },
      { once: true }
    );
  }
}
