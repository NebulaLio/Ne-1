/* ── 和弦星座圖 ───────────────────────────────────────────────────────────
   把十二個半音排成一圈（C 在正上方，順時針每格一個半音），
   和弦音是亮星，依音高順序連線。每種和弦性質都有固定的形狀：
   大三和弦是一個偏斜的三角形，減七和弦是正方形，增三和弦是正三角形。
   換主音只會讓形狀旋轉，所以形狀本身就是和弦性質。 */
(function () {
  const nameEl = document.getElementById("selectedChordName");
  const tonesEl = document.getElementById("selectedChordTones");
  if (!nameEl || !tonesEl || typeof getSelectedChord !== "function") return;

  const host = document.createElement("figure");
  host.className = "chord-constellation";
  host.id = "chordConstellation";
  const heading = nameEl.closest(".focus-header") || nameEl.parentElement;
  heading.insertAdjacentElement("afterend", host);

  const point = (pc, radius) => {
    const angle = (pc / 12) * Math.PI * 2 - Math.PI / 2;
    return [100 + Math.cos(angle) * radius, 100 + Math.sin(angle) * radius];
  };

  function draw() {
    const chord = getSelectedChord();
    if (!chord || !Array.isArray(chord.intervals)) return;
    const rootPc = mod(state.root, 12);
    const pcs = [...new Set(chord.intervals.map((interval) => mod(rootPc + interval, 12)))];
    const ordered = pcs.slice().sort((a, b) => mod(a - rootPc, 12) - mod(b - rootPc, 12));
    const names = state.useFlats ? NOTE_NAMES.flat : NOTE_NAMES.sharp;
    const outline = ordered.map((pc) => point(pc, 70).map((value) => value.toFixed(1)).join(",")).join(" ");
    const ticks = Array.from({ length: 12 }, (_, pc) => {
      const on = pcs.includes(pc);
      const [x, y] = point(pc, 70);
      const [lx, ly] = point(pc, 89);
      const isRoot = pc === rootPc;
      return `<g class="star${on ? " is-on" : ""}${isRoot ? " is-root" : ""}">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isRoot ? 6.5 : on ? 5 : 1.6}"></circle>
        <text x="${lx.toFixed(1)}" y="${(ly + 3.6).toFixed(1)}" text-anchor="middle">${names[pc]}</text>
      </g>`;
    }).join("");
    const label = `${nameEl.textContent.trim()}: ${ordered.map((pc) => names[pc]).join(" ")}`;
    host.innerHTML = `<svg viewBox="0 0 200 200" role="img" aria-label="${escapeHtml(label)}" data-no-lang>
      <circle class="orbit" cx="100" cy="100" r="70"></circle>
      <polygon class="shape" points="${outline}"></polygon>
      ${ticks}
    </svg>`;
  }

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };
  new MutationObserver(schedule).observe(tonesEl, { childList: true, subtree: true, characterData: true });
  new MutationObserver(schedule).observe(nameEl, { childList: true, characterData: true, subtree: true });
  draw();
})();
