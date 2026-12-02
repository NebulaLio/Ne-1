/* ── 進行生成器 ───────────────────────────────────────────────────────────
   依情緒從樂句骨架出發，再做代理／借用替換，產生 4 或 8 小節的和弦進行。
   級數一律以「同主音大調」為基準書寫（小調的三、六、七級寫成 bIII、bVI、bVII），
   這樣大小調共用同一套解析。可以鎖住喜歡的小節，只重抽其餘的。 */
(function () {
  const root = document.getElementById("labRoot");
  if (!root || !window.NebulaV2) return;
  const { t, store, onEnter, onLeave, onLanguage } = window.NebulaV2;

  const NUMERALS = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
  const QUALITIES = {
    maj: { intervals: [0, 4, 7], suffix: "" },
    min: { intervals: [0, 3, 7], suffix: "m" },
    dim: { intervals: [0, 3, 6], suffix: "dim" },
    sus4: { intervals: [0, 5, 7], suffix: "sus4" },
    maj7: { intervals: [0, 4, 7, 11], suffix: "maj7" },
    7: { intervals: [0, 4, 7, 10], suffix: "7" },
    m7: { intervals: [0, 3, 7, 10], suffix: "m7" },
    m7b5: { intervals: [0, 3, 6, 10], suffix: "m7b5" },
    "7sus4": { intervals: [0, 5, 7, 10], suffix: "7sus4" },
  };

  // 每種情緒：前半句（可停在不穩定的地方）與後半句（要能收束）
  const MOODS = {
    bright: {
      zh: "明亮", en: "Bright", tempo: 112,
      major: { open: ["I V vi IV", "I IV V IV", "I vi IV V", "IV I V vi", "I iii IV V"], close: ["I V vi IV", "IV V I I", "ii V I I", "vi IV V I", "IV I V I"] },
      minor: { open: ["i bVII bVI bVII", "i bIII bVII iv", "bVI bVII i i", "i bVII bIII bVI"], close: ["bVI bVII i i", "iv bVII bIII i", "i bVI bIII bVII", "bIII bVII i i"] },
    },
    ballad: {
      zh: "抒情", en: "Ballad", tempo: 72,
      major: { open: ["I V/vi vi IV", "I iii IV V", "IV V iii vi", "I V vi iii", "vi IV I V"], close: ["IV V iii vi", "ii V I I", "IV iv I I", "ii Vsus4 V I", "IV V I I"] },
      minor: { open: ["i bVI bIII bVII", "i iv bVII bIII", "i v bVI bIII", "bVI bVII i v"], close: ["iv V i i", "bVI bVII i i", "ii° V i i", "iv bVII bIII V"] },
    },
    melancholy: {
      zh: "忧郁", en: "Melancholy", tempo: 80,
      major: { open: ["vi IV I V", "I iii vi IV", "vi iii IV I", "I V vi iv"], close: ["IV iv I I", "vi IV V I", "ii iv I I", "IV V vi vi"] },
      minor: { open: ["i bVI iv V", "i v bVI iv", "i bVII bVI V", "i iv i V"], close: ["iv V i i", "bVI V i i", "ii° V i i", "iv i V i"] },
    },
    tense: {
      zh: "紧张", en: "Tense", tempo: 126,
      major: { open: ["I bVII IV I", "I bIII IV bVI", "vi V IV V", "I bVI bVII I"], close: ["bVI bVII I I", "IV bVII I I", "ii bII I I", "bVI V I I"] },
      minor: { open: ["i bII i V", "i bVI V V", "i iv bII V", "i bV iv V"], close: ["bVI V i i", "bII V i i", "iv V i i", "i bII i i"] },
    },
    jazz: {
      zh: "爵士", en: "Jazz", tempo: 120, sevenths: true,
      major: { open: ["I vi ii V", "iii VI7 ii V", "I V/ii ii V", "IV iv iii VI7", "I I7 IV iv"], close: ["ii V I VI7", "ii bII7 I I", "ii V I I", "iii VI7 ii V"] },
      minor: { open: ["i vi° ii° V", "i iv bVII bIII", "i bVI ii° V", "iv bVII bIII bVI"], close: ["ii° V i i", "bVI V i i", "ii° bII7 i i", "ii° V i V"] },
    },
    epic: {
      zh: "史诗", en: "Epic", tempo: 96,
      major: { open: ["I V vi IV", "vi IV I V", "I bVI bVII I", "IV V vi V"], close: ["bVI bVII I I", "IV V I I", "vi IV V V", "IV bVII I I"] },
      minor: { open: ["i bVI bIII bVII", "i bVII bVI bVII", "bVI bVII i bIII", "i bIII bVII iv"], close: ["bVI bVII i i", "iv bVI bVII i", "bVI bVII bIII V", "i bVII bVI V"] },
    },
  };

  const saved = store("lab", { mood: "bright", mode: "major", bars: 4, sevenths: false, tempo: 0, key: null });
  const prefs = saved.read();
  if (!MOODS[prefs.mood]) prefs.mood = "bright";
  if (prefs.mode !== "minor") prefs.mode = "major";
  prefs.bars = prefs.bars === 8 ? 8 : 4;

  const lab = { chords: [], locked: [], playing: -1, timers: [], loop: false };
  const keyPc = () => (Number.isInteger(prefs.key) ? prefs.key : state.root);
  const tempo = () => prefs.tempo || MOODS[prefs.mood].tempo;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function parseToken(token) {
    const [head, target] = token.split("/");
    if (target) {
      // 副屬和弦：V/x = x 上方純五度的屬七
      const goal = parseToken(target);
      return { token, pc: (goal.pc + 7) % 12, quality: "7", fn: "D", secondary: target };
    }
    const match = head.match(/^(b|#)?([IViv]+)(.*)$/);
    const numeral = match[2];
    const upper = numeral === numeral.toUpperCase();
    const pc = (NUMERALS[numeral.toUpperCase()] + (match[1] === "b" ? -1 : match[1] === "#" ? 1 : 0) + 12) % 12;
    const tail = match[3];
    let quality = upper ? "maj" : "min";
    if (tail === "°") quality = "dim";
    else if (tail === "7") quality = upper ? "7" : "m7";
    else if (tail === "sus4") quality = "sus4";
    return { token, pc, quality, explicit: tail === "7" };
  }

  function addSeventh(chord) {
    if (chord.explicit || chord.quality.length > 3 && chord.quality !== "sus4") return chord.quality;
    if (chord.quality === "min") return "m7";
    if (chord.quality === "dim") return "m7b5";
    if (chord.quality === "sus4") return "7sus4";
    // 大三和弦：屬功能（V、bVII、bII）加小七度，其餘加大七度
    return [7, 10, 1].includes(chord.pc) ? "7" : "maj7";
  }

  function functionOf(chord) {
    if (chord.fn) return chord.fn;
    const minor = prefs.mode === "minor";
    const table = minor
      ? { 0: "T", 3: "T", 8: "S", 5: "S", 2: "S", 1: "S", 7: "D", 10: "D", 11: "D", 9: "T", 6: "D" }
      : { 0: "T", 4: "T", 9: "T", 5: "S", 2: "S", 8: "S", 1: "D", 7: "D", 11: "D", 10: "S", 3: "T", 6: "D" };
    return table[chord.pc] || "T";
  }

  function build(token) {
    const chord = parseToken(token);
    const quality = prefs.sevenths || MOODS[prefs.mood].sevenths ? addSeventh(chord) : chord.quality;
    return { token, pc: chord.pc, quality, fn: functionOf(chord), secondary: chord.secondary || null };
  }

  function generate() {
    const bank = MOODS[prefs.mood][prefs.mode];
    let tokens = [];
    if (prefs.bars === 8) {
      const first = pick(bank.open);
      tokens = `${first} ${pick(bank.close)}`.split(" ");
    } else {
      tokens = pick(Math.random() < 0.5 ? bank.open : bank.close).split(" ");
      // 四小節要能循環：結尾若停在主和弦兩次，後一個換成屬和弦把人帶回開頭
      if (tokens[2] === tokens[3]) tokens[3] = "V";
    }
    const fresh = tokens.map(build);
    lab.chords = fresh.map((chord, index) => (lab.locked[index] && lab.chords[index] ? lab.chords[index] : chord));
    lab.locked = lab.chords.map((_, index) => Boolean(lab.locked[index]));
  }

  // 降號調（F、Bb、Eb、Ab、Db）、小調與借用和弦一律用降號拼寫：C 小調寫 Eb，不寫 D#
  const useFlats = (chord) => (chord && chord.token.includes("b")) || prefs.mode === "minor" || [5, 10, 3, 8, 1].includes(keyPc());

  function chordName(chord) {
    const pc = (keyPc() + chord.pc) % 12;
    return `${noteName(pc, useFlats(chord))}${QUALITIES[chord.quality].suffix}`;
  }

  const spell = (midi, chord) => `${noteName(midi, useFlats(chord))}${Math.floor(midi / 12) - 1}`;

  function romanLabel(chord) {
    if (chord.secondary) return chord.token;
    const base = chord.token.replace(/7$|sus4$|°$/, "");
    const suffix = { maj: "", min: "", dim: "°", sus4: "sus4", maj7: "maj7", 7: "7", m7: "7", m7b5: "ø7", "7sus4": "7sus4" }[chord.quality];
    return `${base}${suffix}`;
  }

  // 聲部連接：每個和弦選離上一個和弦最近的轉位，低音另外彈根音
  function voice(chord, previous) {
    const rootMidi = 48 + ((keyPc() + chord.pc) % 12);
    const intervals = QUALITIES[chord.quality].intervals;
    let best = null;
    for (let inversion = 0; inversion < intervals.length; inversion += 1) {
      for (const shift of [0, 12]) {
        const notes = intervals.map((interval, index) => rootMidi + shift + interval + (index < inversion ? 12 : 0)).sort((a, b) => a - b);
        if (notes[0] < 52 || notes[notes.length - 1] > 79) continue;
        const centre = notes.reduce((sum, note) => sum + note, 0) / notes.length;
        const target = previous ? previous.reduce((sum, note) => sum + note, 0) / previous.length : 64;
        const cost = Math.abs(centre - target);
        if (!best || cost < best.cost) best = { notes, cost };
      }
    }
    const notes = best ? best.notes : intervals.map((interval) => rootMidi + 12 + interval);
    return { notes, bass: rootMidi - 12 < 36 ? rootMidi : rootMidi - 12 };
  }

  function voicings() {
    let previous = null;
    return lab.chords.map((chord) => {
      const voiced = voice(chord, previous);
      previous = voiced.notes;
      return voiced;
    });
  }

  function clearTimers() {
    lab.timers.forEach((id) => window.clearTimeout(id));
    lab.timers = [];
  }

  function markPlaying(index) {
    lab.playing = index;
    root.querySelectorAll("[data-lab-card]").forEach((card) => card.classList.toggle("is-playing", Number(card.dataset.labCard) === index));
    const button = root.querySelector("[data-lab-play]");
    if (button) button.textContent = index >= 0 ? t("停止", "Stop") : t("播放", "Play");
  }

  function stop() {
    clearTimers();
    stopAllAudio();
    markPlaying(-1);
  }

  // 一小節一小節排程（提早 0.2 秒），不必一次建立整首的聲部
  function play() {
    stop();
    const ctx = getAudioContext();
    const bar = (60 / tempo()) * 4;
    const start = ctx.currentTime + 0.1;
    const voicedBars = voicings();
    voicedBars.forEach((voiced, index) => {
      const at = start + index * bar;
      lab.timers.push(window.setTimeout(() => {
        triggerMidi(voiced.bass, at, bar * 0.95, 0.7);
        voiced.notes.forEach((note, order) => triggerMidi(note, at + order * 0.012, bar * 0.95, 0.62));
        // 第三拍再輕輕補一下，聽得出小節長度
        voiced.notes.forEach((note) => triggerMidi(note, at + bar / 2, bar * 0.45, 0.4));
      }, Math.max(0, (at - ctx.currentTime - 0.2) * 1000)));
      lab.timers.push(window.setTimeout(() => markPlaying(index), (at - ctx.currentTime) * 1000));
    });
    lab.timers.push(window.setTimeout(() => {
      if (lab.loop) play();
      else markPlaying(-1);
    }, (start + voicedBars.length * bar - ctx.currentTime) * 1000));
    markPlaying(0);
  }

  function audition(index) {
    stop();
    const voiced = voicings()[index];
    const now = getAudioContext().currentTime + 0.04;
    triggerMidi(voiced.bass, now, 1.4, 0.7);
    voiced.notes.forEach((note, order) => triggerMidi(note, now + order * 0.02, 1.4, 0.65));
  }

  function describe() {
    const tokens = lab.chords.map((chord) => chord.token);
    const notes = [];
    const borrowed = prefs.mode === "major" ? tokens.filter((token) => /^b|^iv$/.test(token)) : tokens.filter((token) => /^bII|^V$|^V7$/.test(token));
    if (prefs.mode === "major" && borrowed.length) {
      notes.push(t(`${[...new Set(borrowed)].join("、")} 借自同主音小调，颜色会暗一下。`, `${[...new Set(borrowed)].join(", ")} borrowed from the parallel minor, which darkens the colour for a moment.`));
    }
    if (prefs.mode === "minor" && tokens.some((token) => /^V7?$/.test(token))) {
      notes.push(t("大写的 V 用了和声小调的导音，回到 i 的拉力更强。", "The major V uses the leading tone from harmonic minor, so the pull back to i is stronger."));
    }
    if (tokens.some((token) => token.startsWith("bII"))) {
      notes.push(t("bII 是那不勒斯／三全音代理的位置，从上方半音滑进主和弦。", "bII is the Neapolitan or tritone-substitute spot, sliding into the tonic from a semitone above."));
    }
    lab.chords.forEach((chord) => {
      if (chord.secondary) notes.push(t(`${chord.token} 是副属和弦，专门把耳朵推向 ${chord.secondary}。`, `${chord.token} is a secondary dominant that points at ${chord.secondary}.`));
    });
    for (let i = 0; i + 2 < tokens.length; i += 1) {
      if (/^ii/.test(tokens[i]) && /^V/.test(tokens[i + 1]) && /^[Ii]$/.test(tokens[i + 2].replace(/7$/, ""))) {
        notes.push(t(`第 ${i + 1}–${i + 3} 小节是 ii–V–I，最常见的收束方式。`, `Bars ${i + 1}–${i + 3} form a ii–V–I, the most common way to close a phrase.`));
        break;
      }
    }
    const last = lab.chords[lab.chords.length - 1];
    notes.push(last.fn === "D"
      ? t("结尾停在属功能，循环播放时会自然接回开头。", "It ends on a dominant, so it loops back to the start naturally.")
      : last.fn === "T"
        ? t("结尾回到主功能，听起来像一句话说完了。", "It ends on the tonic, so the phrase sounds finished.")
        : t("结尾停在下属功能，悬着没有落地，适合接副歌。", "It ends on a subdominant and stays open, a good lead-in to a chorus."));
    return notes;
  }

  function sendToBuilder() {
    // 功能和聲頁的級數以「當前調式」為基準，小調要把 bIII/bVI/bVII 改寫回 III/VI/VII
    const tail = { maj: "", min: "", dim: "dim", sus4: "sus4", maj7: "maj7", 7: "7", m7: "7", m7b5: "ø7", "7sus4": "7sus4" };
    const tokens = lab.chords.map((chord) => {
      if (chord.secondary) return chord.token.replace(/^V\//, "V7/");
      let token = chord.token.replace(/7$|sus4$|°$/, "");
      if (prefs.mode === "minor") {
        if (/^b(III|VI|VII|iii|vi|vii)/.test(token)) token = token.slice(1);
        else if (/^(III|VI|VII|iii|vi|vii)/.test(token)) token = `#${token}`;
      }
      return `${token}${tail[chord.quality]}`;
    });
    state.root = keyPc();
    state.mode = prefs.mode === "minor" ? "minor" : "major";
    state.progression = tokens;
    persist();
    renderAll();
    setView("progressions");
    showToast(t("已送到「功能和声」，可以继续调整与分析。", "Sent to Functional Harmony for editing and analysis."), "success");
  }

  function copyNames() {
    const text = lab.chords.map(chordName).join(" | ");
    const done = () => showToast(t(`已复制：${text}`, `Copied: ${text}`), "success");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => showToast(text, "info"));
    } else {
      showToast(text, "info");
    }
  }

  const FN_LABEL = { T: ["主", "Tonic"], S: ["下属", "Subdominant"], D: ["属", "Dominant"] };

  function render() {
    if (!lab.chords.length) generate();
    const names = NOTE_NAMES[[5, 10, 3, 8, 1].includes(keyPc()) || prefs.mode === "minor" ? "flat" : "sharp"];
    const voiced = voicings();
    const cards = lab.chords.map((chord, index) => `
      <li class="lab-card fn-${chord.fn}${lab.playing === index ? " is-playing" : ""}" data-lab-card="${index}">
        <span class="lab-bar">${t(`第 ${index + 1} 小节`, `Bar ${index + 1}`)}</span>
        <button class="lab-chord" type="button" data-lab-audition="${index}" title="${t("试听这个和弦", "Hear this chord")}">
          <strong data-no-lang>${escapeHtml(chordName(chord))}</strong>
          <span class="lab-roman" data-no-lang>${escapeHtml(romanLabel(chord))}</span>
        </button>
        <span class="lab-fn">${t(FN_LABEL[chord.fn][0], FN_LABEL[chord.fn][1])}</span>
        <span class="lab-notes" data-no-lang>${voiced[index].notes.map((note) => spell(note, chord)).join(" ")}</span>
        <button class="lab-lock${lab.locked[index] ? " is-locked" : ""}" type="button" data-lab-lock="${index}" aria-pressed="${Boolean(lab.locked[index])}">${lab.locked[index] ? t("已锁定", "Locked") : t("锁定", "Lock")}</button>
      </li>`).join("");
    const segmented = (name, options, current) => `<div class="segmented" role="group">${options.map(([value, text]) => `<button class="segment${String(value) === String(current) ? " active" : ""}" type="button" data-lab-${name}="${value}" aria-pressed="${String(value) === String(current)}">${text}</button>`).join("")}</div>`;
    root.innerHTML = `
      <section class="v2-panel lab-controls">
        <label class="v2-field"><span class="v2-field-label">${t("调", "Key")}</span>
          <select data-lab-key>${names.map((name, pc) => `<option value="${pc}" ${pc === keyPc() ? "selected" : ""}>${name}</option>`).join("")}</select>
        </label>
        <div class="v2-field"><span class="v2-field-label">${t("调式", "Mode")}</span>${segmented("mode", [["major", t("大调", "Major")], ["minor", t("小调", "Minor")]], prefs.mode)}</div>
        <div class="v2-field lab-mood"><span class="v2-field-label">${t("情绪", "Mood")}</span>${segmented("mood", Object.entries(MOODS).map(([id, mood]) => [id, t(mood.zh, mood.en)]), prefs.mood)}</div>
        <div class="v2-field"><span class="v2-field-label">${t("长度", "Length")}</span>${segmented("bars", [[4, t("4 小节", "4 bars")], [8, t("8 小节", "8 bars")]], prefs.bars)}</div>
        <div class="v2-field"><span class="v2-field-label">${t("和弦", "Chords")}</span>${segmented("sevenths", [[0, t("三和弦", "Triads")], [1, t("七和弦", "Sevenths")]], prefs.sevenths || MOODS[prefs.mood].sevenths ? 1 : 0)}</div>
        <label class="v2-field"><span class="v2-field-label">${t("速度", "Tempo")}</span>
          <span class="v2-range"><input type="range" min="50" max="180" step="2" value="${tempo()}" data-lab-tempo /><output>${tempo()} BPM</output></span>
        </label>
      </section>
      <section class="v2-panel lab-stage">
        <ol class="lab-track lab-track-${lab.chords.length}">${cards}</ol>
        <div class="lab-actions">
          <button class="primary-button" type="button" data-lab-generate>${lab.locked.some(Boolean) ? t("重抽没锁定的小节", "Re-roll unlocked bars") : t("换一条进行", "Generate another")}</button>
          <button class="secondary-button" type="button" data-lab-play>${lab.playing >= 0 ? t("停止", "Stop") : t("播放", "Play")}</button>
          <label class="lab-loop"><input type="checkbox" data-lab-loop ${lab.loop ? "checked" : ""} /> ${t("循环", "Loop")}</label>
          <span class="lab-spacer"></span>
          <button class="ghost-button" type="button" data-lab-copy>${t("复制和弦名", "Copy chord names")}</button>
          <button class="ghost-button" type="button" data-lab-send>${t("送到功能和声", "Send to Functional Harmony")}</button>
        </div>
      </section>
      <section class="v2-panel lab-why">
        <header class="v2-panel-head"><h3>${t("这条进行为什么成立", "Why this progression works")}</h3></header>
        <ul>${describe().map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
      </section>`;
  }

  root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    const data = target.dataset;
    if (data.labMode || data.labMood || data.labBars || data.labSevenths !== undefined) {
      if (data.labMode) prefs.mode = data.labMode;
      if (data.labMood) {
        prefs.mood = data.labMood;
        prefs.tempo = 0;
      }
      if (data.labBars) prefs.bars = Number(data.labBars);
      if (data.labSevenths !== undefined) prefs.sevenths = data.labSevenths === "1";
      saved.write(prefs);
      stop();
      lab.locked = [];
      generate();
      render();
    } else if (data.labGenerate !== undefined) {
      stop();
      generate();
      render();
    } else if (data.labPlay !== undefined) {
      if (lab.playing >= 0) stop();
      else play();
    } else if (data.labAudition !== undefined) {
      audition(Number(data.labAudition));
    } else if (data.labLock !== undefined) {
      const index = Number(data.labLock);
      lab.locked[index] = !lab.locked[index];
      render();
    } else if (data.labCopy !== undefined) copyNames();
    else if (data.labSend !== undefined) sendToBuilder();
  });
  root.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches("[data-lab-key]")) {
      prefs.key = Number(target.value);
      saved.write(prefs);
      stop();
      render();
    } else if (target.matches("[data-lab-loop]")) {
      lab.loop = target.checked;
    }
  });
  root.addEventListener("input", (event) => {
    const target = event.target;
    if (target.matches("[data-lab-tempo]")) {
      prefs.tempo = Number(target.value);
      target.nextElementSibling.textContent = `${prefs.tempo} BPM`;
      saved.write(prefs);
    }
  });

  onEnter("lab", render);
  onLeave("lab", stop);
  onLanguage(render);
  render();
})();
