/* ── 聽力訓練 ─────────────────────────────────────────────────────────────
   三種題型：音程、和弦性質、調內音級。
   出題是加權隨機：答錯率高的項目權重較大，所以弱項會更常出現。
   成績保存在本機（nebula.v2.ear）。 */
(function () {
  const root = document.getElementById("earRoot");
  if (!root || !window.NebulaV2) return;
  const { t, store, onEnter, onLeave, onLanguage, isActive } = window.NebulaV2;

  const INTERVALS = [
    { id: "m2", semitones: 1, zh: "小二度", en: "Minor 2nd" },
    { id: "M2", semitones: 2, zh: "大二度", en: "Major 2nd" },
    { id: "m3", semitones: 3, zh: "小三度", en: "Minor 3rd" },
    { id: "M3", semitones: 4, zh: "大三度", en: "Major 3rd" },
    { id: "P4", semitones: 5, zh: "纯四度", en: "Perfect 4th" },
    { id: "TT", semitones: 6, zh: "三全音", en: "Tritone" },
    { id: "P5", semitones: 7, zh: "纯五度", en: "Perfect 5th" },
    { id: "m6", semitones: 8, zh: "小六度", en: "Minor 6th" },
    { id: "M6", semitones: 9, zh: "大六度", en: "Major 6th" },
    { id: "m7", semitones: 10, zh: "小七度", en: "Minor 7th" },
    { id: "M7", semitones: 11, zh: "大七度", en: "Major 7th" },
    { id: "P8", semitones: 12, zh: "纯八度", en: "Octave" },
  ];
  const CHORDS = [
    { id: "maj", intervals: [0, 4, 7], zh: "大三和弦", en: "Major" },
    { id: "min", intervals: [0, 3, 7], zh: "小三和弦", en: "Minor" },
    { id: "dim", intervals: [0, 3, 6], zh: "减三和弦", en: "Diminished" },
    { id: "aug", intervals: [0, 4, 8], zh: "增三和弦", en: "Augmented" },
    { id: "sus4", intervals: [0, 5, 7], zh: "挂四和弦", en: "Sus4" },
    { id: "maj7", intervals: [0, 4, 7, 11], zh: "大七和弦", en: "Major 7th" },
    { id: "7", intervals: [0, 4, 7, 10], zh: "属七和弦", en: "Dominant 7th" },
    { id: "m7", intervals: [0, 3, 7, 10], zh: "小七和弦", en: "Minor 7th" },
    { id: "m7b5", intervals: [0, 3, 6, 10], zh: "半减七和弦", en: "Half-diminished" },
    { id: "dim7", intervals: [0, 3, 6, 9], zh: "减七和弦", en: "Diminished 7th" },
  ];
  const DEGREES = [
    { id: "1", semitones: 0, zh: "1 主音", en: "1 Tonic" },
    { id: "2", semitones: 2, zh: "2 上主音", en: "2 Supertonic" },
    { id: "3", semitones: 4, zh: "3 中音", en: "3 Mediant" },
    { id: "4", semitones: 5, zh: "4 下属音", en: "4 Subdominant" },
    { id: "5", semitones: 7, zh: "5 属音", en: "5 Dominant" },
    { id: "6", semitones: 9, zh: "6 下中音", en: "6 Submediant" },
    { id: "7", semitones: 11, zh: "7 导音", en: "7 Leading tone" },
  ];
  const MODES = {
    interval: {
      zh: "音程", en: "Intervals", items: INTERVALS,
      levels: [["M2", "M3", "P4", "P5", "P8"], ["m2", "M2", "m3", "M3", "P4", "P5", "M6", "P8"], INTERVALS.map((item) => item.id)],
    },
    chord: {
      zh: "和弦性质", en: "Chord quality", items: CHORDS,
      levels: [["maj", "min"], ["maj", "min", "dim", "aug", "sus4"], CHORDS.map((item) => item.id)],
    },
    degree: {
      zh: "调内音级", en: "Scale degrees", items: DEGREES,
      levels: [["1", "3", "5"], ["1", "2", "3", "4", "5"], DEGREES.map((item) => item.id)],
    },
  };
  const LEVEL_NAMES = [["入门", "Starter"], ["进阶", "Core"], ["完整", "Full"]];
  const DIRECTIONS = [["up", "上行", "Ascending"], ["down", "下行", "Descending"], ["together", "同时", "Together"]];

  const saved = store("ear", { mode: "interval", level: 0, direction: "up", stats: {} });
  const prefs = saved.read();
  if (!MODES[prefs.mode]) prefs.mode = "interval";
  prefs.level = Math.max(0, Math.min(2, Number(prefs.level) || 0));

  const session = { question: null, answered: false, picked: null, streak: 0, total: 0, correct: 0 };

  const label = (item) => t(item.zh, item.en);
  const statKey = (mode, id) => `${mode}:${id}`;
  const getStat = (mode, id) => prefs.stats[statKey(mode, id)] || { seen: 0, right: 0 };
  const pool = () => {
    const mode = MODES[prefs.mode];
    const ids = mode.levels[prefs.level];
    return mode.items.filter((item) => ids.includes(item.id));
  };

  function pickWeighted(items) {
    const weights = items.map((item) => {
      const stat = getStat(prefs.mode, item.id);
      const missRate = stat.seen ? 1 - stat.right / stat.seen : 0.5;
      const repeat = session.question && session.question.item.id === item.id ? 0.35 : 1;
      return (1 + missRate * 3) * repeat;
    });
    let roll = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
    for (let i = 0; i < items.length; i += 1) {
      roll -= weights[i];
      if (roll <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function newQuestion() {
    const item = pickWeighted(pool());
    const question = { item, mode: prefs.mode };
    if (prefs.mode === "interval") {
      question.low = 52 + Math.floor(Math.random() * 13);
      question.direction = prefs.direction;
    } else if (prefs.mode === "chord") {
      question.low = 50 + Math.floor(Math.random() * 12);
    } else {
      question.tonic = 55 + Math.floor(Math.random() * 10);
      question.octave = Math.random() < 0.3 && item.semitones > 4 ? -12 : 0;
    }
    session.question = question;
    session.answered = false;
    session.picked = null;
  }

  function playItem(question, item, { withContext = true } = {}) {
    stopAllAudio();
    const ctx = getAudioContext();
    const now = ctx.currentTime + 0.06;
    if (question.mode === "interval") {
      const high = question.low + item.semitones;
      if (question.direction === "together") {
        triggerMidi(question.low, now, 1.5, 0.75);
        triggerMidi(high, now, 1.5, 0.75);
      } else {
        const order = question.direction === "down" ? [high, question.low] : [question.low, high];
        triggerMidi(order[0], now, 0.75, 0.78);
        triggerMidi(order[1], now + 0.7, 1.2, 0.78);
      }
    } else if (question.mode === "chord") {
      item.intervals.forEach((interval) => triggerMidi(question.low + interval, now, 1.7, 0.7));
    } else {
      // 先用 I–IV–V–I 建立調性，再出題
      let at = now;
      if (withContext) {
        [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]].forEach((chord) => {
          chord.forEach((interval) => triggerMidi(question.tonic - 12 + interval, at, 0.5, 0.55));
          at += 0.5;
        });
        at += 0.35;
      }
      triggerMidi(question.tonic + item.semitones + question.octave, at, 1.4, 0.85);
    }
  }

  function answer(id) {
    const question = session.question;
    if (!question || session.answered) return;
    session.answered = true;
    session.picked = id;
    const right = id === question.item.id;
    const key = statKey(question.mode, question.item.id);
    const stat = prefs.stats[key] || { seen: 0, right: 0 };
    stat.seen += 1;
    if (right) stat.right += 1;
    prefs.stats[key] = stat;
    session.total += 1;
    window.recordPractice?.("ear",Number(right));
    if (right) {
      session.correct += 1;
      session.streak += 1;
    } else {
      session.streak = 0;
    }
    saved.write(prefs);
    render();
    root.querySelector("[data-ear-next]")?.focus({ preventScroll: true });
  }

  function next() {
    newQuestion();
    render();
    playItem(session.question, session.question.item);
  }

  function segmented(name, options, current) {
    return `<div class="segmented" role="group">${options
      .map(([value, text]) => `<button class="segment${String(value) === String(current) ? " active" : ""}" type="button" data-ear-${name}="${value}" aria-pressed="${String(value) === String(current)}">${escapeHtml(text)}</button>`)
      .join("")}</div>`;
  }

  function renderStats() {
    const mode = MODES[prefs.mode];
    const rows = pool().map((item) => {
      const stat = getStat(prefs.mode, item.id);
      const percent = stat.seen ? Math.round((stat.right / stat.seen) * 100) : null;
      return `<li class="ear-stat">
        <span class="ear-stat-name">${escapeHtml(label(item))}</span>
        <span class="ear-stat-bar" aria-hidden="true"><span style="width:${percent == null ? 0 : percent}%"></span></span>
        <span class="ear-stat-value">${percent == null ? "—" : `${percent}%`}<small>${stat.seen ? ` · ${stat.right}/${stat.seen}` : ""}</small></span>
      </li>`;
    });
    const weakest = pool()
      .map((item) => ({ item, stat: getStat(prefs.mode, item.id) }))
      .filter((entry) => entry.stat.seen >= 3)
      .sort((a, b) => a.stat.right / a.stat.seen - b.stat.right / b.stat.seen)[0];
    const hint = weakest && weakest.stat.right / weakest.stat.seen < 0.8
      ? t(`目前最弱：${label(weakest.item)}，接下来会多出几题。`, `Weakest so far: ${label(weakest.item)}. It will come up more often.`)
      : t("每个项目答满 3 题后，这里会指出你的弱项。", "After 3 answers per item, your weakest one shows up here.");
    return `<section class="v2-panel ear-stats" aria-label="${t("正确率", "Accuracy")}">
      <header class="v2-panel-head">
        <h3>${t(`${mode.zh}正确率`, `${mode.en} accuracy`)}</h3>
        <button class="ghost-button" type="button" data-ear-reset>${t("清除这一项的成绩", "Clear these results")}</button>
      </header>
      <ul class="ear-stat-list">${rows.join("")}</ul>
      <p class="v2-note">${escapeHtml(hint)}</p>
    </section>`;
  }

  function render() {
    const question = session.question;
    const options = pool();
    const prompt = !question
      ? t("按「开始」听第一题。", "Press Start to hear the first question.")
      : prefs.mode === "interval"
        ? t("这两个音是什么音程？", "What interval is this?")
        : prefs.mode === "chord"
          ? t("这是哪一种和弦？", "What kind of chord is this?")
          : t("最后那个音是调内的第几级？", "Which scale degree is the last note?");
    const answersHtml = options
      .map((item, index) => {
        let stateClass = "";
        if (session.answered) {
          if (item.id === question.item.id) stateClass = " is-right";
          else if (item.id === session.picked) stateClass = " is-wrong";
        }
        return `<button class="ear-answer${stateClass}" type="button" data-ear-answer="${item.id}" ${question ? "" : "disabled"}>
          <kbd>${index < 9 ? index + 1 : index === 9 ? 0 : ""}</kbd><span>${escapeHtml(label(item))}</span>
        </button>`;
      })
      .join("");
    let feedback = "";
    if (question && session.answered) {
      const right = session.picked === question.item.id;
      const pickedItem = MODES[question.mode].items.find((item) => item.id === session.picked);
      feedback = `<div class="ear-feedback ${right ? "is-right" : "is-wrong"}" role="status">
        <strong>${right ? t("答对了", "Correct") : t(`答案是${label(question.item)}`, `It was ${label(question.item)}`)}</strong>
        <span class="ear-compare">
          <button class="ghost-button" type="button" data-ear-hear="${question.item.id}">${t(`再听${label(question.item)}`, `Hear ${label(question.item)}`)}</button>
          ${right || !pickedItem ? "" : `<button class="ghost-button" type="button" data-ear-hear="${pickedItem.id}">${t(`听你选的${label(pickedItem)}`, `Hear your pick: ${label(pickedItem)}`)}</button>`}
        </span>
      </div>`;
    }
    const accuracy = session.total ? `${Math.round((session.correct / session.total) * 100)}%` : "—";
    root.innerHTML = `
      <div class="v2-grid ear-grid">
        <section class="v2-panel ear-main">
          <div class="ear-controls">
            <div class="v2-field"><span class="v2-field-label">${t("题型", "Type")}</span>${segmented("mode", Object.entries(MODES).map(([id, mode]) => [id, t(mode.zh, mode.en)]), prefs.mode)}</div>
            <div class="v2-field"><span class="v2-field-label">${t("范围", "Range")}</span>${segmented("level", LEVEL_NAMES.map(([zh, en], index) => [index, `${t(zh, en)} · ${MODES[prefs.mode].levels[index].length}`]), prefs.level)}</div>
            ${prefs.mode === "interval" ? `<div class="v2-field"><span class="v2-field-label">${t("方向", "Direction")}</span>${segmented("direction", DIRECTIONS.map(([id, zh, en]) => [id, t(zh, en)]), prefs.direction)}</div>` : ""}
          </div>
          <div class="ear-stage">
            <p class="ear-prompt" aria-live="polite">${escapeHtml(prompt)}</p>
            <div class="ear-actions">
              ${question
                ? `<button class="primary-button" type="button" data-ear-replay>${t("再听一次", "Play again")}<kbd>${t("空格", "Space")}</kbd></button>
                   <button class="secondary-button" type="button" data-ear-next ${session.answered ? "" : "disabled"}>${t("下一题", "Next question")}<kbd>Enter</kbd></button>`
                : `<button class="primary-button" type="button" data-ear-start>${t("开始", "Start")}</button>`}
            </div>
          </div>
          <div class="ear-answers" role="group" aria-label="${t("答案", "Answers")}">${answersHtml}</div>
          ${feedback}
          <dl class="ear-session">
            <div><dt>${t("本次", "This session")}</dt><dd>${session.correct} / ${session.total}</dd></div>
            <div><dt>${t("正确率", "Accuracy")}</dt><dd>${accuracy}</dd></div>
            <div><dt>${t("连续答对", "Streak")}</dt><dd>${session.streak}</dd></div>
          </dl>
        </section>
        ${renderStats()}
      </div>`;
  }

  root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    const data = target.dataset;
    if (data.earMode || data.earLevel !== undefined || data.earDirection) {
      if (data.earMode) prefs.mode = data.earMode;
      if (data.earLevel !== undefined) prefs.level = Number(data.earLevel);
      if (data.earDirection) prefs.direction = data.earDirection;
      saved.write(prefs);
      session.question = null;
      session.answered = false;
      stopAllAudio();
      render();
    } else if (data.earStart !== undefined || data.earNext !== undefined) {
      next();
    } else if (data.earReplay !== undefined) {
      playItem(session.question, session.question.item);
    } else if (data.earAnswer) {
      answer(data.earAnswer);
    } else if (data.earHear) {
      const item = MODES[session.question.mode].items.find((entry) => entry.id === data.earHear);
      if (item) playItem(session.question, item, { withContext: false });
    } else if (data.earReset !== undefined) {
      Object.keys(prefs.stats).forEach((key) => {
        if (key.startsWith(`${prefs.mode}:`)) delete prefs.stats[key];
      });
      saved.write(prefs);
      render();
      showToast(t("已清除这一项的成绩", "Results cleared"), "success");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!isActive("ear") || event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (event.code === "Space") {
      event.preventDefault();
      if (session.question) playItem(session.question, session.question.item);
      else next();
    } else if (event.key === "Enter" && session.question && session.answered) {
      event.preventDefault();
      next();
    } else if (/^[0-9]$/.test(event.key) && session.question && !session.answered) {
      const index = event.key === "0" ? 9 : Number(event.key) - 1;
      const item = pool()[index];
      if (item) {
        event.preventDefault();
        answer(item.id);
      }
    }
  });

  onEnter("ear", render);
  onLeave("ear", () => stopAllAudio());
  onLanguage(render);
  render();
})();
