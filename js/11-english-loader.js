/* ── v2 共用層 ───────────────────────────────────────────────────────────
   1. 英文語言包延遲載入：levels-en.js 與 en-map.js 合計約 840 KB，
      只有切到 English 時才下載，中文使用者不必為它付出載入時間。
   2. NebulaV2：新模組共用的小工具（雙語文字、分頁進出通知、本機保存）。
   3. 設定面板裡的「空間感」滑桿。 */
(function () {
  const extraEnglish = {
    查阅: "Look up",
    理解: "Understand",
    练习: "Practise",
    创作: "Create",
    听力训练: "Ear Training",
    节奏训练: "Rhythm Trainer",
    进行生成器: "Progression Lab",
    空间感: "Room",
    蓝晒星图: "Cyanotype",
    "残响的多少。0 是完全干声，适合听清和弦里的每个音。": "How much reverb. 0 is fully dry, which makes each chord tone easier to hear.",
  };

  let packPromise = null;
  let packReady = false;

  function mergeExtraEnglish() {
    window.EN_TEXT_MAP = Object.assign(window.EN_TEXT_MAP || {}, extraEnglish);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`load failed: ${src}`));
      document.head.appendChild(script);
    });
  }

  function loadEnglishPack() {
    if (!packPromise) {
      packPromise = loadScript("levels-en.js")
        .then(() => loadScript("en-map.js"))
        .then(() => {
          packReady = true;
          mergeExtraEnglish();
        })
        .catch((error) => {
          packPromise = null;
          throw error;
        });
    }
    return packPromise;
  }

  mergeExtraEnglish();

  const langListeners = [];
  let lastLang = state.lang;
  const baseApplyLanguage = applyLanguage;
  applyLanguage = function applyLanguageWithLazyPack(root) {
    if (state.lang === "en" && !packReady) {
      loadEnglishPack()
        .then(() => {
          if (state.lang !== "en") return;
          renderAll();
          baseApplyLanguage(document.body);
        })
        .catch(() => {
          showToast("English language pack could not be loaded. Check your connection and switch language again.", "error");
        });
    }
    const result = baseApplyLanguage(root);
    if (state.lang !== lastLang) {
      lastLang = state.lang;
      langListeners.forEach((listener) => {
        try {
          listener(state.lang);
        } catch (error) {
          console.error(error);
        }
      });
    }
    return result;
  };

  const enterListeners = {};
  const leaveListeners = {};
  const baseSetView = setView;
  setView = function setViewWithModuleHooks(name, options) {
    const previous = currentViewId;
    const result = baseSetView(name, options);
    if (previous !== currentViewId) (leaveListeners[previous] || []).forEach((listener) => listener());
    (enterListeners[currentViewId] || []).forEach((listener) => listener());
    return result;
  };

  function store(key, fallback) {
    const fullKey = `nebula.v2.${key}`;
    return {
      read() {
        try {
          const raw = window.localStorage.getItem(fullKey);
          return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
        } catch {
          return { ...fallback };
        }
      },
      write(value) {
        try {
          window.localStorage.setItem(fullKey, JSON.stringify(value));
        } catch {
          /* 私密模式：這一輪照常使用，只是不保存 */
        }
      },
    };
  }

  window.NebulaV2 = {
    // 中文原文一律寫簡體，由既有的語言層轉成繁體；英文直接給譯文
    t: (zh, en) => (state.lang === "en" ? en : zh),
    onEnter(view, listener) {
      (enterListeners[view] = enterListeners[view] || []).push(listener);
    },
    onLeave(view, listener) {
      (leaveListeners[view] = leaveListeners[view] || []).push(listener);
    },
    onLanguage(listener) {
      langListeners.push(listener);
    },
    isActive: (view) => currentViewId === view,
    store,
    loadEnglishPack,
  };

  if (state.lang === "en") applyLanguage(document.body);

  const reverbInput = document.getElementById("reverbAmount");
  const reverbValue = document.getElementById("reverbAmountValue");
  if (reverbInput && window.NebulaTone) {
    const sync = (value) => {
      reverbInput.value = String(value);
      if (reverbValue) reverbValue.textContent = String(value);
    };
    sync(window.NebulaTone.reverb());
    reverbInput.addEventListener("input", () => sync(window.NebulaTone.setReverb(reverbInput.value)));
    reverbInput.addEventListener("change", () => window.NebulaTone.preview());
  }
})();
