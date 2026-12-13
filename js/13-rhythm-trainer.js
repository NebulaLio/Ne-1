/* ── 節奏訓練 ─────────────────────────────────────────────────────────────
   一小節 4/4、十六分音符格。每一拍從該難度的「節奏細胞」裡抽一個組成題目。
   流程：預備拍一小節 → 使用者敲一小節 → 逐個音比對早晚（毫秒）。
   時間一律用 AudioContext 的時鐘，並扣掉輸出延遲與使用者自己設定的補償。 */
(function () {
  const root = document.getElementById("rhythmRoot");
  if (!root || !window.NebulaV2) return;
  const { t, store, onEnter, onLeave, onLanguage, isActive } = window.NebulaV2;

  // 每個細胞是一拍內的發聲位置（0–3 = 十六分音符的第幾格）
  const CELLS = [
    [[0], [0], [0], []],
    [[0], [0, 2], [0, 2], [], [0]],
    [[0], [0, 2], [0, 2, 3], [0, 1, 2], [0, 1, 2, 3], [0, 3]],
    [[0, 2], [2], [0, 3], [1, 2], [0, 1, 3], [0, 2, 3], [1, 3], [0]],
  ];
  const LEVELS = [["四分音符", "Quarters"], ["八分音符", "Eighths"], ["十六分音符", "Sixteenths"], ["切分", "Syncopation"]];
  const COUNT_LABELS = ["1", "e", "&", "a", "2", "e", "&", "a", "3", "e", "&", "a", "4", "e", "&", "a"];

  const saved = store("rhythm", { level: 1, bpm: 80, compensation: 0, best: {} });
  const prefs = saved.read();
  prefs.level = Math.max(0, Math.min(3, Number(prefs.level) || 0));
  prefs.bpm = Math.max(50, Math.min(140, Number(prefs.bpm) || 80));

  const run = { pattern: [], phase: "idle", barStart: 0, taps: [], result: null, timers: [] };

  function newPattern() {
    const cells = CELLS[prefs.level];
    let pattern = [];
    do {
      pattern = [];
      for (let beat = 0; beat < 4; beat += 1) {
        const cell = cells[Math.floor(Math.random() * cells.length)];
        cell.forEach((slot) => pattern.push(beat * 4 + slot));
      }
    } while (pattern.length < 2);
    run.pattern = pattern;
    run.result = null;
    run.taps = [];
  }

  const beatSeconds = () => 60 / prefs.bpm;
  const slotSeconds = () => beatSeconds() / 4;

  function blip(at, frequency, level, length = 0.045) {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(frequency, at);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.6, at + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(at);
    osc.stop(at + length + 0.02);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  function clearTimers() {
    run.timers.forEach((id) => window.clearTimeout(id));
    run.timers = [];
  }

  function later(seconds, fn) {
    run.timers.push(window.setTimeout(fn, Math.max(0, seconds * 1000)));
  }

  function scheduleClicks(start, bars) {
    for (let beat = 0; beat < bars * 4; beat += 1) {
      blip(start + beat * beatSeconds(), beat % 4 === 0 ? 1560 : 1040, beat % 4 === 0 ? 1.1 : 0.7);
    }
  }

  function setPhase(phase) {
    run.phase = phase;
    render();
  }

  function stop() {
    clearTimers();
    stopAllAudio();
    if (run.phase !== "idle") setPhase("idle");
  }

  function demo() {
    stop();
    const ctx = getAudioContext();
    const start = ctx.currentTime + 0.15;
    scheduleClicks(start, 2);
    const barStart = start + 4 * beatSeconds();
    run.pattern.forEach((slot) => blip(barStart + slot * slotSeconds(), 520, 1.6, 0.09));
    run.barStart = barStart;
    setPhase("count-demo");
    later(barStart - ctx.currentTime, () => setPhase("demo"));
    later(barStart + 4 * beatSeconds() - ctx.currentTime, () => setPhase("idle"));
  }

  function attempt() {
    stop();
    const ctx = getAudioContext();
    const start = ctx.currentTime + 0.15;
    scheduleClicks(start, 2);
    run.barStart = start + 4 * beatSeconds();
    run.taps = [];
    run.result = null;
    setPhase("count-tap");
    // 提早半拍開放敲擊，搶拍的第一下才不會漏掉
    later(run.barStart - beatSeconds() / 2 - ctx.currentTime, () => setPhase("tap"));
    later(run.barStart + 4 * beatSeconds() + slotSeconds() - ctx.currentTime, finish);
  }

  function tap() {
    if (run.phase !== "tap") return;
    const ctx = getAudioContext();
    const heard = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - prefs.compensation / 1000;
    run.taps.push(heard - run.barStart);
    blip(ctx.currentTime + 0.001, 300, 0.9, 0.03);
    const pad = root.querySelector("[data-rhythm-pad]");
    if (pad && !prefersReducedMotion()) {
      pad.animate([{backgroundColor:"color-mix(in srgb, var(--accent) 40%, transparent)"},{backgroundColor:"transparent"}], {duration:140,easing:"ease-out"});
    }
  }

  function finish() {
    const windowSeconds = Math.min(0.14, slotSeconds() * 0.9);
    const unused = run.taps.slice();
    const notes = run.pattern.map((slot) => {
      const expected = slot * slotSeconds();
      let bestIndex = -1;
      unused.forEach((tapTime, index) => {
        if (Math.abs(tapTime - expected) <= windowSeconds && (bestIndex < 0 || Math.abs(tapTime - expected) < Math.abs(unused[bestIndex] - expected))) {
          bestIndex = index;
        }
      });
      if (bestIndex < 0) return { slot, offset: null };
      const offset = unused.splice(bestIndex, 1)[0] - expected;
      return { slot, offset };
    });
    const hits = notes.filter((note) => note.offset != null);
    const mean = hits.length ? hits.reduce((sum, note) => sum + note.offset, 0) / hits.length : 0;
    const spread = hits.length ? hits.reduce((sum, note) => sum + Math.abs(note.offset), 0) / hits.length : 0;
    const accuracy = Math.max(0, hits.reduce((sum, note) => sum + (1 - Math.abs(note.offset) / windowSeconds), 0) - unused.length * 0.5);
    const score = Math.round((accuracy / run.pattern.length) * 100);
    if(hits.length) window.recordPractice?.("rhythm",score);
    run.result = { notes, extra: unused, mean, spread, score, taps: run.taps.slice() };
    const key = String(prefs.level);
    if (!prefs.best[key] || score > prefs.best[key]) prefs.best[key] = score;
    saved.write(prefs);
    setPhase("idle");
  }

  function renderGrid() {
    const result = run.result;
    const cells = COUNT_LABELS.map((count, slot) => {
      const on = run.pattern.includes(slot);
      let mark = "";
      let stateClass = "";
      if (result && on) {
        const note = result.notes.find((entry) => entry.slot === slot);
        if (note.offset == null) {
          stateClass = " is-missed";
          mark = `<small>${t("漏", "miss")}</small>`;
        } else {
          const ms = Math.round(note.offset * 1000);
          stateClass = Math.abs(ms) <= 35 ? " is-tight" : " is-loose";
          mark = `<small>${ms > 0 ? "+" : ""}${ms}</small>`;
        }
      }
      return `<div class="rhythm-cell${slot % 4 === 0 ? " is-beat" : ""}${on ? " is-on" : ""}${stateClass}">
        <span class="rhythm-dot" aria-hidden="true"></span>${mark}<span class="rhythm-count">${count}</span>
      </div>`;
    }).join("");
    const spoken = run.pattern.map((slot) => COUNT_LABELS[slot] === "e" || COUNT_LABELS[slot] === "a" || COUNT_LABELS[slot] === "&" ? `${Math.floor(slot / 4) + 1}${COUNT_LABELS[slot]}` : COUNT_LABELS[slot]).join(" ");
    return `<div class="rhythm-grid" role="img" aria-label="${t("要敲的位置", "Tap on")}: ${spoken}">${cells}</div>`;
  }

  function renderResult() {
    const result = run.result;
    if (!result) return `<p class="v2-note">${t("格子里的圆点是要敲的位置。数字是拍子，e、&、a 是一拍里的后三个十六分音符。", "Dots mark where to tap. Numbers are beats; e, & and a are the other three sixteenths in each beat.")}</p>`;
    const hits = result.notes.filter((note) => note.offset != null).length;
    const meanMs = Math.round(result.mean * 1000);
    const tendency = Math.abs(meanMs) < 15
      ? t("整体落在拍点上。", "You are sitting on the beat.")
      : meanMs > 0
        ? t(`整体偏晚 ${meanMs} 毫秒，试着提早一点下手。`, `You are ${meanMs} ms late on average. Aim a little earlier.`)
        : t(`整体偏早 ${-meanMs} 毫秒，等拍子到了再敲。`, `You are ${-meanMs} ms early on average. Wait for the beat.`);
    return `<div class="rhythm-result" role="status">
      <p class="rhythm-score"><strong>${result.score}</strong><span>${t("分", "points")}</span></p>
      <ul>
        <li>${t(`敲中 ${hits} / ${run.pattern.length} 个音`, `${hits} of ${run.pattern.length} notes hit`)}${result.extra.length ? t(`，多敲 ${result.extra.length} 下`, `, ${result.extra.length} extra taps`) : ""}</li>
        <li>${t(`平均误差 ${Math.round(result.spread * 1000)} 毫秒`, `Average error ${Math.round(result.spread * 1000)} ms`)}</li>
        <li>${tendency}</li>
      </ul>
    </div>`;
  }

  function render() {
    if (!run.pattern.length) newPattern();
    const busy = run.phase !== "idle";
    const status = {
      idle: run.result ? t("看看每个音早了还是晚了，再试一次。", "Check which notes were early or late, then try again.") : t("先听示范，或直接开始敲。", "Hear the pattern first, or start tapping."),
      "count-demo": t("预备拍…", "Count-in…"),
      demo: t("示范中", "Playing the pattern"),
      "count-tap": t("预备拍…下一小节开始敲", "Count-in… tap on the next bar"),
      tap: t("现在敲", "Tap now"),
    }[run.phase];
    const best = prefs.best[String(prefs.level)];
    root.innerHTML = `
      <div class="v2-grid rhythm-layout">
        <section class="v2-panel rhythm-main">
          <div class="ear-controls">
            <div class="v2-field"><span class="v2-field-label">${t("难度", "Level")}</span>
              <div class="segmented" role="group">${LEVELS.map(([zh, en], index) => `<button class="segment${index === prefs.level ? " active" : ""}" type="button" data-rhythm-level="${index}" aria-pressed="${index === prefs.level}">${t(zh, en)}</button>`).join("")}</div>
            </div>
            <label class="v2-field"><span class="v2-field-label">${t("速度", "Tempo")}</span>
              <span class="v2-range"><input type="range" min="50" max="140" step="2" value="${prefs.bpm}" data-rhythm-bpm ${busy ? "disabled" : ""} /><output>${prefs.bpm} BPM</output></span>
            </label>
          </div>
          ${renderGrid()}
          <p class="rhythm-status" aria-live="polite">${status}</p>
          <div class="rhythm-actions">
            <button class="secondary-button" type="button" data-rhythm-demo ${busy ? "disabled" : ""}>${t("听示范", "Hear the pattern")}</button>
            <button class="primary-button" type="button" data-rhythm-start ${busy ? "disabled" : ""}>${run.result ? t("再敲一次", "Tap it again") : t("开始敲", "Start tapping")}</button>
            <button class="secondary-button" type="button" data-rhythm-new ${busy ? "disabled" : ""}>${t("换一个节奏", "New pattern")}</button>
            ${busy ? `<button class="ghost-button" type="button" data-rhythm-stop>${t("停止", "Stop")}</button>` : ""}
          </div>
          <button class="rhythm-pad${run.phase === "tap" ? " is-live" : ""}" type="button" data-rhythm-pad ${run.phase === "tap" ? "" : "disabled"}>
            <span>${t("敲这里", "Tap here")}</span><kbd>${t("空格", "Space")}</kbd>
          </button>
        </section>
        <section class="v2-panel rhythm-side">
          <header class="v2-panel-head"><h3>${t("这一次的结果", "This attempt")}</h3>${best != null ? `<span class="v2-chip">${t(`本难度最高 ${best} 分`, `Best at this level: ${best}`)}</span>` : ""}</header>
          ${renderResult()}
          <label class="v2-field rhythm-comp"><span class="v2-field-label">${t("延迟补偿", "Latency offset")}</span>
            <span class="v2-range"><input type="range" min="0" max="300" step="10" value="${prefs.compensation}" data-rhythm-comp /><output>${prefs.compensation} ms</output></span>
          </label>
          <p class="v2-note">${t("用蓝牙耳机时声音会晚到。如果你明明敲在拍子上却总是显示偏晚，把补偿调高，直到平均误差接近 0。", "Bluetooth headphones delay the sound. If you tap on the beat but always read late, raise the offset until the average error is near 0.")}</p>
        </section>
      </div>`;
  }

  root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    const data = target.dataset;
    if (data.rhythmLevel !== undefined) {
      prefs.level = Number(data.rhythmLevel);
      saved.write(prefs);
      stop();
      newPattern();
      render();
    } else if (data.rhythmDemo !== undefined) demo();
    else if (data.rhythmStart !== undefined) attempt();
    else if (data.rhythmStop !== undefined) stop();
    else if (data.rhythmNew !== undefined) {
      newPattern();
      render();
    }
  });
  // 敲擊用 pointerdown，不等放開，才量得到真正的下手時間
  root.addEventListener("pointerdown", (event) => {
    if (event.target.closest("[data-rhythm-pad]")) {
      event.preventDefault();
      tap();
    }
  });
  root.addEventListener("input", (event) => {
    const target = event.target;
    if (target.matches("[data-rhythm-bpm]")) {
      prefs.bpm = Number(target.value);
      target.nextElementSibling.textContent = `${prefs.bpm} BPM`;
      saved.write(prefs);
    } else if (target.matches("[data-rhythm-comp]")) {
      prefs.compensation = Number(target.value);
      target.nextElementSibling.textContent = `${prefs.compensation} ms`;
      saved.write(prefs);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (!isActive("rhythm") || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "SELECT" || tag === "TEXTAREA" || (tag === "INPUT" && document.activeElement.type !== "range")) return;
    if (event.code === "Space") {
      event.preventDefault();
      if (run.phase === "tap") tap();
      else if (run.phase === "idle") attempt();
    }
  });

  onEnter("rhythm", render);
  onLeave("rhythm", stop);
  onLanguage(render);
  render();
})();
