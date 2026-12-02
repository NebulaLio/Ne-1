/* ── 無障礙收尾：分頁語意、彈窗焦點圈 ───────────────────────── */
function syncTabA11y() {
  document.querySelectorAll('[role="tablist"], .segmented').forEach((list) => {
    const tabs = Array.from(list.querySelectorAll("button"));
    if (!tabs.length) return;
    list.setAttribute("role", "tablist");
    tabs.forEach((tab) => {
      tab.setAttribute("role", "tab");
      const active =
        tab.classList.contains("active") ||
        tab.getAttribute("aria-pressed") === "true" ||
        tab.getAttribute("aria-selected") === "true";
      tab.setAttribute("aria-selected", active ? "true" : "false");
      if (!tab.hasAttribute("tabindex")) tab.tabIndex = active ? 0 : -1;
    });
  });
}

function getVisibleFocusable(modal) {
  return Array.from(
    modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
  ).filter((el) => !el.disabled && el.getAttribute("aria-hidden") !== "true" && el.offsetParent !== null);
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const modal = ["shortcutModal", "printModal"]
    .map((id) => document.getElementById(id))
    .find((el) => el && !el.hidden);
  if (!modal) return;
  const focusables = getVisibleFocusable(modal);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!modal.contains(document.activeElement)) {
    event.preventDefault();
    first.focus({ preventScroll: true });
    return;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus({ preventScroll: true });
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
  }
});

document.addEventListener("click", () => {
  window.setTimeout(syncTabA11y, 0);
});

syncTabA11y();
const _prevRenderAllA11y = renderAll;
renderAll = function () {
  _prevRenderAllA11y();
  syncTabA11y();
};
