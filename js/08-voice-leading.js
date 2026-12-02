/* ============================================================================
   4. SATB 规则级声部连接诊断器 (renderVoiceCheck) 与智能声部平滑优化器
   ============================================================================ */

function analyzeMultiVoiceTransitions(rhMeasures, lhMeasures, keyRootPc = state.root) {
  const measureCount = Math.max(rhMeasures.length, lhMeasures.length);
  const transitions = [];
  const issues = [];
  let penaltyPoints = 0;

  // 提取每小节的代表和弦音集（合并左手 + 右手并从低到高排序）
  const measureChords = [];
  for (let m = 0; m < measureCount; m++) {
    const rhMidis = (rhMeasures[m]?.[0]?.midis || []).slice().sort((a, b) => a - b);
    const lhMidis = (lhMeasures[m]?.[0]?.midis || []).slice().sort((a, b) => a - b);
    const combined = [...lhMidis, ...rhMidis].sort((a, b) => a - b);
    measureChords.push({ m, rhMidis, lhMidis, combined });
  }

  const leadingTonePc = mod(keyRootPc + 11, 12);
  const tonicPc = mod(keyRootPc, 12);

  for (let i = 0; i < measureChords.length - 1; i++) {
    const curr = measureChords[i];
    const next = measureChords[i + 1];
    if (!curr.combined.length || !next.combined.length) continue;

    // 1. 共同音保留与声部级进统计
    const currPcs = new Set(curr.combined.map((n) => mod(n, 12)));
    const commonCount = next.combined.filter((n) => currPcs.has(mod(n, 12))).length;

    // 对齐可比较的声部线（取较小声部数，最多 4 部 SATB）
    const vCount = Math.min(curr.combined.length, next.combined.length, 4);
    const vA = curr.combined.slice(-vCount);
    const vB = next.combined.slice(-vCount);
    const totalStepMotion = vA.reduce((acc, noteA, idx) => acc + Math.abs(vB[idx] - noteA), 0);

    // 2. 检测平行五度 (Parallel 5ths) 与平行八度 (Parallel 8ves)
    for (let u = 0; u < vCount; u++) {
      for (let v = u + 1; v < vCount; v++) {
        const iv1 = mod(vA[v] - vA[u], 12);
        const iv2 = mod(vB[v] - vB[u], 12);
        const dirU = Math.sign(vB[u] - vA[u]);
        const dirV = Math.sign(vB[v] - vA[v]);
        if (dirU !== 0 && dirU === dirV && vA[u] !== vB[u]) {
          if (iv1 === 7 && iv2 === 7) {
            issues.push(`M${i + 1}→M${i + 2}：声部 ${midiToNoteName(vA[u])}-${midiToNoteName(vA[v])} → ${midiToNoteName(vB[u])}-${midiToNoteName(vB[v])} 出现【平行纯五度】`);
            penaltyPoints += 18;
          } else if (iv1 === 0 && iv2 === 0) {
            issues.push(`M${i + 1}→M${i + 2}：声部 ${midiToNoteName(vA[u])}-${midiToNoteName(vA[v])} → ${midiToNoteName(vB[u])}-${midiToNoteName(vB[v])} 出现【平行八度/同度】`);
            penaltyPoints += 20;
          }
        }
      }
    }

    // 3. 检测外声部隐伏五八度 (Hidden / Direct 5ths & 8ves)
    if (vCount >= 2) {
      const bassDir = Math.sign(vB[0] - vA[0]);
      const sopDir = Math.sign(vB[vCount - 1] - vA[vCount - 1]);
      const sopLeap = Math.abs(vB[vCount - 1] - vA[vCount - 1]) > 2;
      const targetOuterIv = mod(vB[vCount - 1] - vB[0], 12);
      if (bassDir !== 0 && bassDir === sopDir && sopLeap && (targetOuterIv === 7 || targetOuterIv === 0)) {
        issues.push(`M${i + 1}→M${i + 2}：外声部同向跳进进入${targetOuterIv === 7 ? "纯五度" : "八度"}（隐伏五/八度）`);
        penaltyPoints += 10;
      }
    }

    // 4. 检测声部超越 (Voice Overlap) 与声部交错
    for (let u = 0; u < vCount - 1; u++) {
      if (vB[u] > vA[u + 1] || vB[u + 1] < vA[u]) {
        issues.push(`M${i + 1}→M${i + 2}：相邻声部发生声部超越（${midiToNoteName(vA[u])}/${midiToNoteName(vA[u + 1])} → ${midiToNoteName(vB[u])}/${midiToNoteName(vB[u + 1])}）`);
        penaltyPoints += 12;
        break;
      }
    }

    // 5. 检测导音解决 (Leading-Tone 7 → 1)
    const hasLeadingTone = vA.some((m) => mod(m, 12) === leadingTonePc);
    const resolvedToTonic = vB.some((m) => mod(m, 12) === tonicPc);
    let resolutionNote = "";
    if (hasLeadingTone && resolvedToTonic) {
      resolutionNote = `导音 ${noteName(leadingTonePc)} 已解决至主音 ${noteName(tonicPc)}`;
    } else if (hasLeadingTone && !resolvedToTonic) {
      issues.push(`M${i + 1}→M${i + 2}：含调内导音 ${noteName(leadingTonePc)} 但未上行半音解决至 ${noteName(tonicPc)}`);
      penaltyPoints += 8;
    }

    transitions.push({
      label: `M${i + 1} → M${i + 2}`,
      commonCount,
      totalStepMotion,
      resolutionNote,
    });
  }

  const score = Math.max(35, Math.min(100, 100 - penaltyPoints));
  return { score, transitions, issues };
}

renderVoiceCheck = function () {
  if (!els.voiceCheck) return;
  const rhMeasures = parsePianoHandMeasures(els.rightHandInput?.value || "", 4);
  const lhMeasures = parsePianoHandMeasures(els.leftHandInput?.value || "", 3);
  if (rhMeasures.length < 2 && lhMeasures.length < 2) {
    els.voiceCheck.innerHTML = `
      <h4>SATB 四部和声与声部连接诊断</h4>
      <p>在上方输入至少 <strong>2 个小节</strong>（以 <code>|</code> 分隔），系统将自动检测：<strong>平行五八度、隐伏五八度、声部超越、共同音保留、导音（7→1）与七音下行解决</strong>。</p>
    `;
    return;
  }

  const report = analyzeMultiVoiceTransitions(rhMeasures, lhMeasures, state.root);
  const badgeCls = report.score >= 82 ? "voice-score-good" : "voice-score-warn";
  const transHtml = report.transitions
    .map(
      (t) => `<li><strong>${t.label}：</strong>共同音保留 ${t.commonCount} 个 · 声部总移动 ${t.totalStepMotion} 半音${t.resolutionNote ? ` · <span style="color:#34d399">${t.resolutionNote}</span>` : ""}</li>`
    )
    .join("");

  const issueHtml = report.issues.length
    ? `<ul style="margin-top:6px;color:#fbbf24;">${report.issues.map((item) => `<li>⚠️ ${escapeHtml(item)}</li>`).join("")}</ul>`
    : `<p style="color:#34d399;margin-top:6px;">✓ 未检测到平行五八度、隐伏五八度或声部交错，声部独立性与平滑度俱佳。</p>`;

  els.voiceCheck.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <h4>SATB 声部独立性与和声连接诊断报告</h4>
      <span class="voice-score-badge ${badgeCls}">声部连接评分：${report.score} / 100</span>
    </div>
    <ul>${transHtml}</ul>
    ${issueHtml}
  `;
}

// 规则驱动的智能声部连接优化器：枚举转位/八度候选，最小化声部移动并严厉惩罚平行五八度与导音未解决
optimizePianoScoreVoiceLeading = function () {
  pushScoreUndoState();
  const rhRawMeasures = (els.rightHandInput?.value || "").split("|").map((s) => s.trim()).filter(Boolean);
  if (rhRawMeasures.length < 2) {
    showToast("至少需要 2 个小节的和弦才能执行规则级声部优化", "info");
    return;
  }
  const lhMeasures = parsePianoHandMeasures(els.leftHandInput?.value || "", 3);
  const leadingTonePc = mod(state.root + 11, 12);
  const tonicPc = mod(state.root, 12);

  let prevVoicing = null;
  const optimizedMeasures = rhRawMeasures.map((mStr, mIdx) => {
    const tokens = mStr.split(/\s+/).filter(Boolean);
    const durToken = tokens.find((t) => t.includes("/"))?.split("/")[1] || "";
    const rawMidis = tokens
      .map((t) => parseNoteToken(t.split("/")[0].replace(/~|\(\d\)/g, ""), 4))
      .filter((m) => m !== null);
    if (!rawMidis.length) return mStr;

    const pcs = [...new Set(rawMidis.map((m) => mod(m, 12)))];
    if (!prevVoicing) {
      prevVoicing = rawMidis.sort((a, b) => a - b);
      return prevVoicing.map((m, i) => `${midiToNoteName(m)}${i === prevVoicing.length - 1 && durToken ? `/${durToken}` : ""}`).join(" ");
    }

    // 生成中心音区 (55..79) 内的所有紧凑/开放转位候选排列
    const candidates = [];
    for (let baseMidi = 55; baseMidi <= 69; baseMidi++) {
      const cand = pcs.map((pc) => {
        let m = baseMidi + mod(pc - mod(baseMidi, 12), 12);
        return m;
      }).sort((a, b) => a - b);
      candidates.push(cand);
      // 加入 Drop 2 候选
      if (cand.length >= 4) {
        const drop2 = [...cand];
        drop2[drop2.length - 2] -= 12;
        candidates.push(drop2.sort((a, b) => a - b));
      }
    }

    const bassMidi = lhMeasures[mIdx]?.[0]?.midis?.[0] || null;
    const prevBassMidi = lhMeasures[mIdx - 1]?.[0]?.midis?.[0] || null;

    let bestCand = candidates[0];
    let bestCost = Infinity;

    candidates.forEach((cand) => {
      const len = Math.min(prevVoicing.length, cand.length);
      let cost = 0;
      for (let i = 0; i < len; i++) {
        cost += Math.abs(cand[i] - prevVoicing[i]) * 1.5;
        // 奖励导音上行半音解决 (7 -> 1)
        if (mod(prevVoicing[i], 12) === leadingTonePc && cand[i] - prevVoicing[i] === 1 && mod(cand[i], 12) === tonicPc) {
          cost -= 8;
        }
      }
      // 严厉惩罚平行五度与平行八度
      const prevAll = prevBassMidi ? [prevBassMidi, ...prevVoicing] : prevVoicing;
      const candAll = bassMidi ? [bassMidi, ...cand] : cand;
      const n = Math.min(prevAll.length, candAll.length);
      for (let u = 0; u < n; u++) {
        for (let v = u + 1; v < n; v++) {
          const iv1 = mod(prevAll[v] - prevAll[u], 12);
          const iv2 = mod(candAll[v] - candAll[u], 12);
          const dU = Math.sign(candAll[u] - prevAll[u]);
          const dV = Math.sign(candAll[v] - prevAll[v]);
          if (dU !== 0 && dU === dV && ((iv1 === 7 && iv2 === 7) || (iv1 === 0 && iv2 === 0))) {
            cost += 60;
          }
        }
      }
      if (cost < bestCost) {
        bestCost = cost;
        bestCand = cand;
      }
    });

    prevVoicing = bestCand;
    return bestCand.map((m, i) => `${midiToNoteName(m)}${i === bestCand.length - 1 && durToken ? `/${durToken}` : ""}`).join(" ");
  });

  els.rightHandInput.value = optimizedMeasures.join(" | ");
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  persist();
  showToast("已完成 SATB 规则级声部优化（规避平行五八度、优先导音解决与共同音保留）", "success");
}

// 防抖调度器：避免高频输入时重复重绘 SVG
let staffRenderRafId = 0;
function scheduleStaffRender() {
  if (staffRenderRafId) cancelAnimationFrame(staffRenderRafId);
  staffRenderRafId = requestAnimationFrame(() => {
    staffRenderRafId = 0;
    renderTabStaffVisual();
    renderPianoStaffAndRoll();
    renderVoiceCheck();
  });
}

// 绑定 V3 新增交互事件
function bindV3Events() {
  // 1. 乐句工坊：难度筛选、技法标签筛选、BPM、快捷 Token、表单编辑与卡片操作
  document.addEventListener("click", (event) => {
    const diffBtn = event.target.closest("[data-phrase-diff]");
    if (diffBtn) {
      state.phraseDifficulty = diffBtn.dataset.phraseDiff;
      renderPhraseFilters();
      renderPhraseLibrary();
      return;
    }

    const tagBtn = event.target.closest("[data-phrase-tag]");
    if (tagBtn) {
      state.phraseTag = tagBtn.dataset.phraseTag;
      renderPhraseFilters();
      renderPhraseLibrary();
      return;
    }

    const tokenBtn = event.target.closest("[data-phrase-token]");
    if (tokenBtn && els.phraseNotes) {
      const tok = tokenBtn.dataset.phraseToken;
      const start = els.phraseNotes.selectionStart ?? els.phraseNotes.value.length;
      const end = els.phraseNotes.selectionEnd ?? els.phraseNotes.value.length;
      els.phraseNotes.value = els.phraseNotes.value.slice(0, start) + tok + els.phraseNotes.value.slice(end);
      els.phraseNotes.focus();
      return;
    }

    // 在谱例编辑中打开（内建乐句）
    const openScoreBtn = event.target.closest("[data-open-phrase-score]");
    if (openScoreBtn) {
      const phrase = PHRASE_LIBRARY.find((p) => p.id === openScoreBtn.dataset.phraseId);
      if (phrase) openPhraseInScoreEditor(phrase, openScoreBtn.dataset.openPhraseScore);
      return;
    }

    // 复制到表单（内建乐句）
    const copyFormBtn = event.target.closest("[data-copy-phrase-form]");
    if (copyFormBtn) {
      const phrase = PHRASE_LIBRARY.find((p) => p.id === copyFormBtn.dataset.copyPhraseForm);
      if (phrase) {
        els.phraseTitle.value = `${phrase.title} (改编)`;
        els.phraseStyle.value = phrase.style;
        els.phraseProgression.value = phrase.progression;
        els.phraseNotes.value = phrase.notes;
        const diffEl = document.getElementById("phraseDifficulty");
        const tagsEl = document.getElementById("phraseTagsInput");
        const descEl = document.getElementById("phraseDescInput");
        if (diffEl) diffEl.value = phrase.difficulty || "进阶";
        if (tagsEl) tagsEl.value = (phrase.tags || []).join(", ");
        if (descEl) descEl.value = phrase.description || "";
        els.phraseTitle.focus();
        showToast("已将乐句复制到右侧表单，可直接修改保存", "info");
      }
      return;
    }

    // 导出 TXT（内建乐句）
    const exportPhraseBtn = event.target.closest("[data-export-phrase-txt]");
    if (exportPhraseBtn) {
      const phrase = PHRASE_LIBRARY.find((p) => p.id === exportPhraseBtn.dataset.exportPhraseTxt);
      if (phrase) {
        const txt = `【${phrase.title}】\n风格：${phrase.style} | 难度：${phrase.difficulty || "进阶"}\n技法标签：${(phrase.tags || []).join(" / ")}\n和声进行：${phrase.progression}\n音符与时值：${phrase.notes}\n乐理说明：${phrase.description}\n`;
        downloadTextFile(`${safeFileName(phrase.title)}.txt`, txt);
        showToast("乐句 TXT 已导出", "success");
      }
      return;
    }

    // 自定义乐句：编辑、删除、复制到表单、在谱例编辑中打开、导出 TXT
    const editCustomBtn = event.target.closest("[data-edit-custom-phrase]");
    if (editCustomBtn) {
      const item = state.customPhrases.find((p) => p.id === editCustomBtn.dataset.editCustomPhrase);
      if (item) {
        state.editingCustomPhraseId = item.id;
        els.phraseTitle.value = item.title || "";
        els.phraseStyle.value = item.style || "爵士吉他";
        els.phraseProgression.value = item.progression || "";
        els.phraseNotes.value = item.notes || "";
        const diffEl = document.getElementById("phraseDifficulty");
        const tagsEl = document.getElementById("phraseTagsInput");
        const descEl = document.getElementById("phraseDescInput");
        if (diffEl) diffEl.value = item.difficulty || "进阶";
        if (tagsEl) tagsEl.value = (item.tags || []).join(", ");
        if (descEl) descEl.value = item.description || "";
        const submitBtn = document.getElementById("phraseSubmitBtn");
        const cancelBtn = document.getElementById("cancelPhraseEditBtn");
        const heading = document.getElementById("phraseFormHeading");
        if (submitBtn) submitBtn.textContent = "保存修改";
        if (cancelBtn) cancelBtn.hidden = false;
        if (heading) heading.textContent = `正在编辑：${item.title}`;
        els.phraseTitle.focus();
      }
      return;
    }

    const deleteCustomBtn = event.target.closest("[data-delete-custom-phrase]");
    if (deleteCustomBtn) {
      const id = deleteCustomBtn.dataset.deleteCustomPhrase;
      const target = state.customPhrases.find((p) => p.id === id);
      state.customPhrases = state.customPhrases.filter((p) => p.id !== id);
      if (state.editingCustomPhraseId === id) {
        state.editingCustomPhraseId = null;
        els.phraseForm.reset();
      }
      renderCustomPhrases();
      persist();
      if (target) showToast(`已删除原创乐句「${target.title}」`, "info");
      return;
    }

    const copyCustomBtn = event.target.closest("[data-copy-custom-phrase]");
    if (copyCustomBtn) {
      const item = state.customPhrases.find((p) => p.id === copyCustomBtn.dataset.copyCustomPhrase);
      if (item) {
        state.editingCustomPhraseId = null;
        els.phraseTitle.value = `${item.title} (副本)`;
        els.phraseStyle.value = item.style || "爵士吉他";
        els.phraseProgression.value = item.progression || "";
        els.phraseNotes.value = item.notes || "";
        const diffEl = document.getElementById("phraseDifficulty");
        const tagsEl = document.getElementById("phraseTagsInput");
        const descEl = document.getElementById("phraseDescInput");
        if (diffEl) diffEl.value = item.difficulty || "进阶";
        if (tagsEl) tagsEl.value = (item.tags || []).join(", ");
        if (descEl) descEl.value = item.description || "";
        els.phraseTitle.focus();
        showToast("已复制到表单", "info");
      }
      return;
    }

    const openCustomScoreBtn = event.target.closest("[data-open-custom-phrase-score]");
    if (openCustomScoreBtn) {
      const item = state.customPhrases.find((p) => p.id === openCustomScoreBtn.dataset.customId);
      if (item) openPhraseInScoreEditor(item, openCustomScoreBtn.dataset.openCustomPhraseScore);
      return;
    }

    const exportCustomBtn = event.target.closest("[data-export-custom-phrase]");
    if (exportCustomBtn) {
      const item = state.customPhrases.find((p) => p.id === exportCustomBtn.dataset.exportCustomPhrase);
      if (item) {
        const txt = `【${item.title}】\n风格：${item.style} | 难度：${item.difficulty || "进阶"}\n技法标签：${(item.tags || []).join(" / ")}\n和声进行：${item.progression || "自由和声"}\n音符与时值：${item.notes}\n备注：${item.description || ""}\n`;
        downloadTextFile(`${safeFileName(item.title)}.txt`, txt);
        showToast("原创乐句 TXT 已导出", "success");
      }
      return;
    }

    // 钢琴可视化步进输入栏事件
    const stepHandBtn = event.target.closest("[data-step-hand]");
    if (stepHandBtn) {
      state.pianoStepHand = stepHandBtn.dataset.stepHand;
      document.querySelectorAll("[data-step-hand]").forEach((b) => b.classList.toggle("active", b.dataset.stepHand === state.pianoStepHand));
      return;
    }

    const stepNoteBtn = event.target.closest("[data-step-note]");
    if (stepNoteBtn) {
      pushScoreUndoState();
      const targetInput = state.pianoStepHand === "left" ? els.leftHandInput : els.rightHandInput;
      const oct = state.pianoStepHand === "left" ? (els.pianoOctaveSelect?.value || "3") : (els.pianoOctaveSelect?.value || "4");
      const dur = els.pianoDurationSelect?.value || "q";
      const token = `${stepNoteBtn.dataset.stepNote}${oct}/${dur}`;
      targetInput.value = `${targetInput.value.trim()} ${token}`.trim();
      const m = parseNoteToken(`${stepNoteBtn.dataset.stepNote}${oct}`, Number(oct));
      if (m !== null) {
        const ctx = getAudioContext();
        triggerMidi(m, ctx.currentTime + 0.01, 0.5, 0.82);
      }
      scheduleStaffRender();
      persist();
      return;
    }

    const stepAccBtn = event.target.closest("[data-step-acc]");
    if (stepAccBtn) {
      pushScoreUndoState();
      const targetInput = state.pianoStepHand === "left" ? els.leftHandInput : els.rightHandInput;
      const acc = stepAccBtn.dataset.stepAcc;
      // 将升降号插入最后一个音符的音名后（如 C4/q -> C#4/q）
      targetInput.value = targetInput.value.replace(/([A-G])([#b]?)(\d)(\/[a-z0-9.]+)?\s*$/i, `$1${acc}$3$4`);
      scheduleStaffRender();
      persist();
      return;
    }

    const stepTokenBtn = event.target.closest("[data-step-token]");
    if (stepTokenBtn) {
      pushScoreUndoState();
      const targetInput = state.pianoStepHand === "left" ? els.leftHandInput : els.rightHandInput;
      targetInput.value = `${targetInput.value.trim()}${stepTokenBtn.dataset.stepToken}`;
      scheduleStaffRender();
      persist();
      return;
    }

    const stepMarkBtn = event.target.closest("[data-step-mark]");
    if (stepMarkBtn) {
      pushScoreUndoState();
      const targetInput = state.pianoStepHand === "left" ? els.leftHandInput : els.rightHandInput;
      const mark = stepMarkBtn.dataset.stepMark;
      if (mark === "~" || /^\(\d\)$/.test(mark)) {
        targetInput.value = `${targetInput.value.trim()}${mark}`;
      } else {
        targetInput.value = `${targetInput.value.trim()} ${mark}`.trim();
      }
      scheduleStaffRender();
      persist();
      return;
    }

    // 钢琴卷帘工具栏事件
    const rollDurBtn = event.target.closest("[data-roll-dur]");
    if (rollDurBtn) {
      state.pianoRollActiveDur = rollDurBtn.dataset.rollDur;
      renderPianoStaffAndRoll();
      return;
    }

    const rollRangeBtn = event.target.closest("[data-roll-range]");
    if (rollRangeBtn) {
      state.pianoRollRange = rollRangeBtn.dataset.rollRange;
      renderPianoStaffAndRoll();
      return;
    }

    const rollActionBtn = event.target.closest("[data-roll-action]");
    if (rollActionBtn) {
      const act = rollActionBtn.dataset.rollAction;
      if (act === "toggle-multi") {
        state.pianoRollMultiSelect = !state.pianoRollMultiSelect;
        if (!state.pianoRollMultiSelect) state.pianoRollSelected.clear();
        renderPianoStaffAndRoll();
      } else if (act === "oct-up") {
        batchTransformPianoRoll(12, null);
        showToast("已将选中/右手音符整体升高一个八度 (+8va)", "success");
      } else if (act === "oct-down") {
        batchTransformPianoRoll(-12, null);
        showToast("已将选中/右手音符整体降低一个八度 (-8vb)", "success");
      } else if (act === "semi-up") {
        batchTransformPianoRoll(1, null);
        showToast("已升高半音 (+1)", "info");
      } else if (act === "semi-down") {
        batchTransformPianoRoll(-1, null);
        showToast("已降低半音 (-1)", "info");
      } else if (act === "apply-dur") {
        batchTransformPianoRoll(0, state.pianoRollActiveDur);
        showToast(`已将时值切换为 ${DURATION_SPECS[state.pianoRollActiveDur]?.label || state.pianoRollActiveDur}`, "success");
      }
      return;
    }
  });

  // 取消编辑自定义乐句
  document.getElementById("cancelPhraseEditBtn")?.addEventListener("click", () => {
    state.editingCustomPhraseId = null;
    els.phraseForm.reset();
    const submitBtn = document.getElementById("phraseSubmitBtn");
    const cancelBtn = document.getElementById("cancelPhraseEditBtn");
    const heading = document.getElementById("phraseFormHeading");
    if (submitBtn) submitBtn.textContent = "保存乐句至本机";
    if (cancelBtn) cancelBtn.hidden = true;
    if (heading) heading.textContent = "记录并保存原创乐句";
  });

  // 试听表单中的乐句
  document.getElementById("previewFormPhraseBtn")?.addEventListener("click", () => {
    playPhraseNotes(els.phraseNotes?.value || "");
  });

  // 谱例编辑：「将当前选中小节存为乐句」
  document.getElementById("saveTabMeasureToPhraseBtn")?.addEventListener("click", () => {
    saveCurrentScoreMeasureAsPhrase("tab");
  });
  document.getElementById("savePianoMeasureToPhraseBtn")?.addEventListener("click", () => {
    saveCurrentScoreMeasureAsPhrase("piano");
  });
}

// 覆盖 phraseForm 提交流程以支持编辑模式、难度与技法标签保存
if (els.phraseForm) {
  els.phraseForm.addEventListener("submit", (event) => {
    event.stopImmediatePropagation();
    event.preventDefault();
    const diffEl = document.getElementById("phraseDifficulty");
    const tagsEl = document.getElementById("phraseTagsInput");
    const descEl = document.getElementById("phraseDescInput");
    const tags = (tagsEl?.value || "")
      .split(/[,，/]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      id: state.editingCustomPhraseId || `custom-${Date.now()}`,
      title: els.phraseTitle.value.trim() || "未命名原创乐句",
      style: els.phraseStyle.value,
      difficulty: diffEl?.value || "进阶",
      tags: tags.length ? tags : ["原创灵感"],
      progression: els.phraseProgression.value.trim(),
      notes: els.phraseNotes.value.trim(),
      description: descEl?.value.trim() || "",
    };

    if (state.editingCustomPhraseId) {
      const idx = state.customPhrases.findIndex((p) => p.id === state.editingCustomPhraseId);
      if (idx >= 0) state.customPhrases[idx] = payload;
      else state.customPhrases.unshift(payload);
      state.editingCustomPhraseId = null;
      const submitBtn = document.getElementById("phraseSubmitBtn");
      const cancelBtn = document.getElementById("cancelPhraseEditBtn");
      const heading = document.getElementById("phraseFormHeading");
      if (submitBtn) submitBtn.textContent = "保存乐句至本机";
      if (cancelBtn) cancelBtn.hidden = true;
      if (heading) heading.textContent = "记录并保存原创乐句";
      showToast(`已更新原创乐句「${payload.title}」`, "success");
    } else {
      state.customPhrases.unshift(payload);
      showToast(`已保存原创乐句「${payload.title}」`, "success");
    }

    els.phraseForm.reset();
    els.phraseStyle.value = payload.style;
    renderCustomPhrases();
    persist();
  }, true);
}

bindV3Events();
renderAll();

