/* ── 音訊引擎 v2 ─────────────────────────────────────────────────────────
   訊號路徑：
     每個音（voice）→ 聲像 → masterGain（使用者音量，聲譜分析也從這裡取樣）
       ├─ 乾聲 ────────────────┐
       └─ 殘響送出 → 卷積殘響 ─┴→ 限幅器 → 輸出
   - 鋼琴：6 個帶非諧性的泛音，高泛音衰減較快，加上擊弦噪音。
   - 電鋼琴、音樂盒：真正的 FM 合成（調變量隨時間衰減）。
   - 木吉他、電吉他：Karplus-Strong 撥弦物理模型（每個音高算一次後快取）。
   - 合成器：三個失諧鋸齒波加濾波器包絡。
   全站仍然只有一個發聲入口：buildAudioVoice / triggerMidi。 */

const AUDIO_MAX_VOICES = 40;
const AUDIO_REVERB_KEY = "nebula.audio.reverb";
let audioBus = null;

function readReverbAmount() {
  try {
    const raw = window.localStorage.getItem(AUDIO_REVERB_KEY);
    const value = raw == null ? 60 : Number(raw);
    return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 60;
  } catch {
    return 60;
  }
}

let audioReverbAmount = readReverbAmount();

function buildReverbImpulse(ctx, seconds = 2.1) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel);
    let low = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      // 前 12ms 留白當作預延遲；尾巴越後面越暗，像房間吸掉高頻
      const pre = i < ctx.sampleRate * 0.012 ? 0 : 1;
      const white = Math.random() * 2 - 1;
      const smooth = 0.18 + t * 0.62;
      low += (white - low) * (1 - smooth);
      data[i] = pre * low * Math.pow(1 - t, 2.6);
    }
  }
  return impulse;
}

function applyReverbLevel() {
  if (!audioBus) return;
  const tone = getAudioProfile();
  const level = (tone.reverb == null ? 0.2 : tone.reverb) * (audioReverbAmount / 60);
  try {
    audioBus.send.gain.setTargetAtTime(Math.max(0, Math.min(1.2, level)), audioContext.currentTime, 0.05);
  } catch {
    audioBus.send.gain.value = level;
  }
}

function setReverbAmount(value, { save = true } = {}) {
  audioReverbAmount = Math.max(0, Math.min(100, Number(value) || 0));
  if (save) {
    try {
      window.localStorage.setItem(AUDIO_REVERB_KEY, String(audioReverbAmount));
    } catch {
      /* 私密模式下不保存也沒關係 */
    }
  }
  applyReverbLevel();
  return audioReverbAmount;
}

function getAudioContext() {
  if (!audioContext) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioContext = new AC({ latencyHint: "interactive" });
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.16;

    const limiter = audioContext.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 10;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.22;

    const send = audioContext.createGain();
    send.gain.value = 0;
    const reverb = audioContext.createConvolver();
    reverb.buffer = buildReverbImpulse(audioContext);
    const reverbTone = audioContext.createBiquadFilter();
    reverbTone.type = "highpass";
    reverbTone.frequency.value = 180;

    const output = audioContext.createGain();
    output.gain.value = 1.5;

    masterGain.connect(limiter);
    masterGain.connect(send);
    send.connect(reverbTone);
    reverbTone.connect(reverb);
    reverb.connect(limiter);
    limiter.connect(output);
    output.connect(audioContext.destination);

    audioBus = { input: masterGain, send, reverb, limiter, output };
    applyReverbLevel();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  return audioContext;
}

/* ── 全站音色 ─────────────────────────────────────────────────────────────
   右上的音色選單改了，整站立刻跟著改。
   osc / partial / filter 等舊欄位保留給多軌譜例（studio/gp-audio.js）讀取；
   engine 之後的欄位是 v2 引擎用的。 */
const AUDIO_TONES = [
  {
    id: "piano", label: "钢琴", en: "Piano",
    osc: "triangle", detune: 2, attack: 0.004, decay: 1.15, filter: 3400, filterEnd: 900, q: 0.6, velocity: 0.34,
    partial: { type: "sine", ratio: 2, gain: 0.22, detune: 2 }, release: 0.16,
    engine: "additive",
    partials: [1, 0.52, 0.3, 0.17, 0.09, 0.05],
    inharmonicity: 0.00042, body: 1.5, sustain: 0.0001, hammer: 0.5, keyTrack: 0.55, reverb: 0.2,
  },
  {
    id: "rhodes", label: "电钢琴", en: "Electric piano",
    osc: "sine", attack: 0.008, decay: 1.5, filter: 2000, filterEnd: 1100, q: 1.1, velocity: 0.36,
    partial: { type: "sine", ratio: 3, gain: 0.15, detune: -3 }, release: 0.3,
    engine: "fm",
    fm: { ratio: 1, index: 1.5, indexDecay: 0.32, bellRatio: 14, bellGain: 0.07, bellDecay: 0.09 },
    body: 2.2, sustain: 0.0001, tremolo: { rate: 4.6, depth: 0.12 }, keyTrack: 0.3, reverb: 0.24,
  },
  {
    id: "guitar", label: "木吉他", en: "Acoustic guitar",
    osc: "sawtooth", attack: 0.003, decay: 0.62, filter: 1600, filterEnd: 380, q: 0.9, velocity: 0.27,
    partial: { type: "triangle", ratio: 2, gain: 0.16, detune: 5 }, release: 0.12,
    engine: "pluck",
    pluck: { damping: 0.9965, brightness: 0.55, position: 0.18, seconds: 3.2 },
    bodyPeaks: [[105, 4.5], [215, 3.2], [2800, 2.5]], level: 1.5, reverb: 0.2,
  },
  {
    id: "electric", label: "电吉他", en: "Electric guitar",
    osc: "sawtooth", attack: 0.006, decay: 0.85, filter: 2400, filterEnd: 900, q: 1.2, velocity: 0.23,
    partial: { type: "square", ratio: 1, gain: 0.1, detune: 7 }, drive: 2.4, release: 0.14,
    engine: "pluck",
    pluck: { damping: 0.9984, brightness: 0.82, position: 0.26, seconds: 4 },
    cabinet: 3400, level: 1.1, reverb: 0.26,
  },
  {
    id: "synth", label: "合成器", en: "Synth",
    osc: "sawtooth", attack: 0.05, decay: 1.2, filter: 1500, filterEnd: 620, q: 1.6, velocity: 0.22,
    partial: { type: "sawtooth", ratio: 1, gain: 0.45, detune: 9 }, release: 0.4,
    engine: "unison",
    unison: [-11, 0, 11], body: 3, sustain: 0.6, keyTrack: 0.4, reverb: 0.34,
  },
  {
    id: "bell", label: "音乐盒", en: "Music box",
    osc: "sine", attack: 0.002, decay: 1, filter: 6200, filterEnd: 2600, q: 0.5, velocity: 0.3,
    partial: { type: "sine", ratio: 3, gain: 0.28, detune: 0 }, release: 0.6,
    engine: "fm",
    fm: { ratio: 3.5, index: 2.2, indexDecay: 0.22, bellRatio: 7.1, bellGain: 0.05, bellDecay: 0.12 },
    body: 0.9, sustain: 0.0001, octave: 1, keyTrack: 0.2, reverb: 0.42,
  },
];

const AUDIO_TONE_MAP = Object.fromEntries(AUDIO_TONES.map((tone) => [tone.id, tone]));

function normalizeAudioTone(id) {
  return AUDIO_TONE_MAP[id] ? id : "piano";
}

function getAudioTone(id = state.audioTone) {
  return AUDIO_TONE_MAP[normalizeAudioTone(id)];
}

function getAudioToneLabel(id, lang = state.lang) {
  const tone = getAudioTone(id);
  if (lang === "en") return tone.en;
  return convertText(tone.label, lang === "zh-CN" ? "zh-CN" : "zh-HK");
}

function getAudioProfile() {
  return getAudioTone();
}

function syncAudioToneUI() {
  const current = normalizeAudioTone(state.audioTone);
  document.querySelectorAll("[data-tone-select]").forEach((select) => {
    if (select.options.length !== AUDIO_TONES.length) {
      select.innerHTML = AUDIO_TONES.map((tone) => `<option value="${tone.id}">${getAudioToneLabel(tone.id)}</option>`).join("");
    } else {
      AUDIO_TONES.forEach((tone, index) => {
        const label = getAudioToneLabel(tone.id);
        if (select.options[index] && select.options[index].textContent !== label) {
          select.options[index].textContent = label;
        }
      });
    }
    if (select.value !== current) select.value = current;
  });
  syncAuditionToneNote();
}

function syncAuditionToneNote() {
  const note = document.getElementById("auditionToneNote");
  if (!note) return;
  const label = getAudioToneLabel(state.audioTone);
  note.textContent = isEnglish() ? `Tone: ${label} · top right` : `音色：${label} · 右上角切换`;
}

function setAudioTone(id, options = {}) {
  const { preview = false, silent = false, save = true } = options;
  const next = normalizeAudioTone(id);
  const changed = next !== state.audioTone;
  state.audioTone = next;
  syncAudioToneUI();
  if (save) persist();
  applyReverbLevel();
  if (changed) {
    stopAllAudio();
    try {
      window.dispatchEvent(new CustomEvent("nebula:tonechange", { detail: { tone: next } }));
    } catch {
      /* ignore */
    }
    if (!silent) {
      const label = getAudioToneLabel(next);
      showToast(isEnglish() ? `Sound: ${label} — applied everywhere` : `音色已换成「${label}」，全站统一`, "success");
    }
  }
  if (preview) {
    window.setTimeout(() => playNotes([60, 64, 67], { mode: "block", duration: 0.9, velocity: 0.85, startAt: 0.01 }), 30);
  }
  return next;
}

function stopVoiceOscillators(voice, when) {
  (voice.oscs || [voice.osc]).forEach((osc) => {
    try {
      osc.stop(when);
    } catch {
      /* already stopped */
    }
  });
}

// 對外統一入口：studio.js / GP 譜例 / 其他模組都由此讀取目前音色
window.NebulaTone = {
  list: () => AUDIO_TONES.map((tone) => ({ id: tone.id, label: tone.label, en: tone.en })),
  get: () => normalizeAudioTone(state.audioTone),
  label: (id) => getAudioToneLabel(id),
  set: (id, options) => setAudioTone(id, options),
  preview: () => setAudioTone(state.audioTone, { preview: true, silent: true, save: false }),
  reverb: () => audioReverbAmount,
  setReverb: (value, options) => setReverbAmount(value, options),
  profile: () => ({ ...getAudioProfile() }),
};

function noteStartOffset(index, mode, duration, gap) {
  const base = mode === "arp" ? index * (duration + gap) : mode === "strum" ? index * 0.028 : 0;
  const swing = state.swing && mode === "arp" && index % 2 === 1 ? duration * 0.32 : 0;
  // 人性化只作用於分解／掃弦，柱式和弦必須同時響，不可讓各聲部錯位
  const humanize = state.humanize && mode !== "block" ? (Math.random() - 0.5) * 0.018 : 0;
  return Math.max(0, base + swing + humanize);
}

const activeAudioVoices = new Set();
const heldPianoVoices = new Map();
const pluckBufferCache = new Map();
let hammerNoiseBuffer = null;
const driveCurveCache = new Map();

function getDriveCurve(amount) {
  if (!driveCurveCache.has(amount)) {
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i += 1) {
      const x = (i * 2) / 1023 - 1;
      curve[i] = Math.tanh(x * amount);
    }
    driveCurveCache.set(amount, curve);
  }
  return driveCurveCache.get(amount);
}

/* Karplus-Strong 撥弦：一段噪音在延遲線裡來回，每一圈被平均濾波磨掉一點高頻。
   用分數延遲的線性內插校準音高，結果依音色＋音高快取。 */
function getPluckBuffer(ctx, toneId, midi, settings) {
  const key = `${toneId}:${midi}:${ctx.sampleRate}`;
  if (pluckBufferCache.has(key)) return pluckBufferCache.get(key);
  const sampleRate = ctx.sampleRate;
  const frequency = pitchToFrequency(midi);
  const seconds = Math.max(0.6, settings.seconds * Math.min(1, 220 / Math.max(110, frequency) + 0.45));
  const length = Math.ceil(sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const out = buffer.getChannelData(0);
  const period = sampleRate / frequency - 0.5;
  const size = Math.max(2, Math.floor(period));
  const frac = period - size;
  const line = new Float32Array(size + 1);
  // 激發：噪音先低通（撥弦力度），再用撥弦位置做梳狀抵消
  let last = 0;
  const bright = settings.brightness;
  for (let i = 0; i < size; i += 1) {
    const white = Math.random() * 2 - 1;
    last += (white - last) * bright;
    line[i] = last;
  }
  const offset = Math.max(1, Math.round(size * settings.position));
  for (let i = size - 1; i >= offset; i -= 1) line[i] -= line[i - offset] * 0.6;
  let mean = 0;
  for (let i = 0; i < size; i += 1) mean += line[i];
  mean /= size;
  for (let i = 0; i < size; i += 1) line[i] -= mean;
  // 高音弦衰減較快
  const damping = Math.pow(settings.damping, Math.max(0.6, frequency / 220));
  let index = 0;
  let previous = 0;
  let peak = 0;
  for (let i = 0; i < length; i += 1) {
    const next = (index + 1) % size;
    const current = line[index];
    const interpolated = current + (line[next] - current) * frac;
    const filtered = (interpolated + previous) * 0.5 * damping;
    previous = interpolated;
    out[i] = current;
    line[index] = filtered;
    index = next;
    const magnitude = current < 0 ? -current : current;
    if (magnitude > peak) peak = magnitude;
  }
  const scale = peak > 0 ? 0.9 / peak : 1;
  const fade = Math.min(length, Math.floor(sampleRate * 0.08));
  for (let i = 0; i < length; i += 1) {
    const tail = i > length - fade ? (length - i) / fade : 1;
    out[i] *= scale * tail;
  }
  if (pluckBufferCache.size > 160) pluckBufferCache.delete(pluckBufferCache.keys().next().value);
  pluckBufferCache.set(key, buffer);
  return buffer;
}

function getHammerNoise(ctx) {
  if (!hammerNoiseBuffer || hammerNoiseBuffer.sampleRate !== ctx.sampleRate) {
    const length = Math.ceil(ctx.sampleRate * 0.04);
    hammerNoiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = hammerNoiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4);
  }
  return hammerNoiseBuffer;
}

function stealOldestVoice() {
  if (activeAudioVoices.size < AUDIO_MAX_VOICES) return;
  const ctx = audioContext;
  let oldest = null;
  activeAudioVoices.forEach((voice) => {
    if (voice.start <= ctx.currentTime && (!oldest || voice.start < oldest.start)) oldest = voice;
  });
  if (!oldest) return;
  try {
    oldest.gain.gain.cancelScheduledValues(ctx.currentTime);
    oldest.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.012);
    stopVoiceOscillators(oldest, ctx.currentTime + 0.06);
  } catch {
    /* ignore */
  }
  oldest.released = true;
  activeAudioVoices.delete(oldest);
}

function buildAudioVoice(midi, at, velocity = 0.7) {
  const ctx = getAudioContext();
  const profile = getAudioProfile();
  stealOldestVoice();
  const start = Math.max(Number.isFinite(at) ? at : ctx.currentTime, ctx.currentTime + 0.002);
  const pitch = midi + (profile.octave || 0) * 12;
  const frequency = pitchToFrequency(pitch);
  const vel = Math.max(0.05, Math.min(1, velocity));

  const sources = [];
  const nodes = [];
  const mix = ctx.createGain();
  nodes.push(mix);

  if (profile.engine === "pluck") {
    const source = ctx.createBufferSource();
    source.buffer = getPluckBuffer(ctx, profile.id, pitch, profile.pluck);
    source.connect(mix);
    sources.push(source);
    mix.gain.value = profile.level || 1;
  } else if (profile.engine === "fm") {
    const fm = profile.fm;
    const carrier = ctx.createOscillator();
    carrier.type = "sine";
    carrier.frequency.value = frequency;
    const modulator = ctx.createOscillator();
    modulator.type = "sine";
    modulator.frequency.value = frequency * fm.ratio;
    const depth = ctx.createGain();
    const index = fm.index * (0.45 + vel * 0.75);
    depth.gain.setValueAtTime(frequency * index, start);
    depth.gain.setTargetAtTime(frequency * index * 0.12, start + 0.005, fm.indexDecay);
    modulator.connect(depth);
    depth.connect(carrier.frequency);
    carrier.connect(mix);
    // 起音瞬間的金屬「叮」：一個很高、很短的泛音
    const tine = ctx.createOscillator();
    tine.type = "sine";
    tine.frequency.value = Math.min(frequency * fm.bellRatio, 11000);
    const tineGain = ctx.createGain();
    tineGain.gain.setValueAtTime(fm.bellGain * vel, start);
    tineGain.gain.setTargetAtTime(0.0001, start, fm.bellDecay);
    tine.connect(tineGain);
    tineGain.connect(mix);
    sources.push(carrier, modulator, tine);
    nodes.push(depth, tineGain);
  } else if (profile.engine === "unison") {
    profile.unison.forEach((cents, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = frequency;
      osc.detune.value = cents;
      const part = ctx.createGain();
      part.gain.value = i === 1 ? 0.5 : 0.36;
      osc.connect(part);
      part.connect(mix);
      sources.push(osc);
      nodes.push(part);
    });
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.value = frequency / 2;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.3;
    sub.connect(subGain);
    subGain.connect(mix);
    sources.push(sub);
    nodes.push(subGain);
  } else {
    // additive：每個泛音有自己的衰減速度，越高越快消失
    const partials = profile.partials || [1, 0.3];
    const stretch = profile.inharmonicity || 0;
    const nyquist = ctx.sampleRate / 2;
    partials.forEach((level, i) => {
      const n = i + 1;
      const partialFrequency = frequency * n * Math.sqrt(1 + stretch * n * n);
      if (partialFrequency > nyquist * 0.9) return;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = partialFrequency;
      if (i === 0 && profile.detune) osc.detune.value = profile.detune;
      const part = ctx.createGain();
      const bright = i === 0 ? 1 : 0.35 + vel * 0.85;
      part.gain.setValueAtTime(level * bright, start);
      part.gain.setTargetAtTime(0.0001, start + 0.01, (profile.body || 1.4) / (1 + i * 0.75));
      osc.connect(part);
      part.connect(mix);
      sources.push(osc);
      nodes.push(part);
    });
    mix.gain.value = 0.62;
    if (profile.hammer) {
      const noise = ctx.createBufferSource();
      noise.buffer = getHammerNoise(ctx);
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.value = Math.min(5200, 900 + frequency * 2.2);
      noiseFilter.Q.value = 0.8;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = profile.hammer * vel * vel;
      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(mix);
      noise.start(start);
      nodes.push(noise, noiseFilter, noiseGain);
    }
  }

  let tail = mix;
  if (profile.drive) {
    const pre = ctx.createGain();
    pre.gain.value = 0.9 + vel * 1.4;
    const shaper = ctx.createWaveShaper();
    shaper.curve = getDriveCurve(profile.drive);
    shaper.oversample = "2x";
    tail.connect(pre);
    pre.connect(shaper);
    tail = shaper;
    nodes.push(pre, shaper);
  }
  (profile.bodyPeaks || []).forEach(([peakFrequency, gainDb]) => {
    const peak = ctx.createBiquadFilter();
    peak.type = "peaking";
    peak.frequency.value = peakFrequency;
    peak.Q.value = 1.4;
    peak.gain.value = gainDb;
    tail.connect(peak);
    tail = peak;
    nodes.push(peak);
  });

  // 低通：音越高、彈得越重就越亮；合成器另外有濾波器包絡
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = profile.engine === "unison" ? profile.q : 0.5;
  const track = Math.pow(2, ((pitch - 60) / 12) * (profile.keyTrack || 0));
  const open = Math.min(16000, (profile.cabinet || profile.filter * 1.9) * track * (0.55 + vel * 0.6));
  if (profile.engine === "unison") {
    filter.frequency.setValueAtTime(Math.max(200, open * 0.35), start);
    filter.frequency.exponentialRampToValueAtTime(open, start + profile.attack + 0.06);
    filter.frequency.setTargetAtTime(Math.max(260, open * 0.42), start + profile.attack + 0.08, 0.5);
  } else {
    filter.frequency.setValueAtTime(open, start);
  }
  tail.connect(filter);

  const gain = ctx.createGain();
  const peak = Math.max(0.02, Math.min(0.9, vel * profile.velocity));
  gain.gain.setValueAtTime(0.0001, start);
  if (profile.engine === "pluck") {
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.002);
  } else {
    gain.gain.exponentialRampToValueAtTime(peak, start + profile.attack);
    const sustain = profile.sustain == null ? 0.0001 : profile.sustain;
    gain.gain.setTargetAtTime(Math.max(0.0001, peak * sustain), start + profile.attack, profile.body || 1.4);
  }
  filter.connect(gain);
  nodes.push(filter, gain);

  let out = gain;
  if (profile.tremolo) {
    const trem = ctx.createGain();
    trem.gain.value = 1;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = profile.tremolo.rate;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = profile.tremolo.depth;
    lfo.connect(lfoDepth);
    lfoDepth.connect(trem.gain);
    gain.connect(trem);
    sources.push(lfo);
    nodes.push(trem, lfoDepth);
    out = trem;
  }
  // 低音偏左、高音偏右，幅度很小，只是讓和弦攤開一點
  if (typeof ctx.createStereoPanner === "function") {
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.45, Math.min(0.45, (pitch - 62) / 54));
    out.connect(panner);
    nodes.push(panner);
    out = panner;
  }
  out.connect(masterGain);

  const lead = sources[0];
  const voice = { osc: lead, oscs: sources, gain, filter, start, released: false, release: profile.release || 0.14 };
  activeAudioVoices.add(voice);
  lead.onended = () => {
    activeAudioVoices.delete(voice);
    sources.concat(nodes).forEach((node) => {
      try {
        node.disconnect();
      } catch {
        /* ignore */
      }
    });
  };
  sources.forEach((source) => source.start(start));
  // 沒有人放開的音也會在自然衰減後自己結束，不佔住聲部
  if (profile.engine !== "pluck" && (profile.sustain == null || profile.sustain < 0.01)) {
    stopVoiceOscillators(voice, start + profile.attack + (profile.body || 1.4) * 7);
  }
  return voice;
}

function fadeVoice(voice, at, timeConstant) {
  const param = voice.gain.gain;
  if (typeof param.cancelAndHoldAtTime === "function") param.cancelAndHoldAtTime(at);
  else param.cancelScheduledValues(at);
  param.setTargetAtTime(0.0001, at, timeConstant);
}

function releaseAudioVoice(voice) {
  if (!voice || voice.released) return;
  voice.released = true;
  try {
    const ctx = getAudioContext();
    const now = Math.max(ctx.currentTime + 0.004, voice.start + 0.02);
    const release = voice.release || 0.14;
    fadeVoice(voice, now, release / 3.5);
    stopVoiceOscillators(voice, now + release * 1.6 + 0.05);
  } catch {
    /* ignore */
  }
}

function triggerMidi(midi, at, duration, velocity = 0.7) {
  const voice = buildAudioVoice(midi, at, velocity);
  const profile = getAudioProfile();
  const release = voice.release;
  const end = voice.start + Math.max(0.1, duration * profile.decay);
  try {
    fadeVoice(voice, Math.max(voice.start + profile.attack + 0.02, end - 0.05), release / 3.5);
    stopVoiceOscillators(voice, end + release * 1.6 + 0.05);
  } catch {
    /* ignore */
  }
}

function stopAllAudio() {
  window.cancelPractice?.();
  window.stopNebulaSynth?.();
  if (!audioContext) return;
  heldPianoVoices.clear();
  const now = audioContext.currentTime;
  activeAudioVoices.forEach((voice) => {
    try {
      if (voice.start > now) {
        // 還沒開始的音直接取消，不讓它在停止之後才冒出來
        voice.gain.gain.cancelScheduledValues(0);
        voice.gain.gain.setValueAtTime(0, 0);
        stopVoiceOscillators(voice, voice.start + 0.01);
      } else {
        fadeVoice(voice, now + 0.004, 0.03);
        stopVoiceOscillators(voice, now + 0.25);
      }
    } catch {
      /* ignore */
    }
    voice.released = true;
  });
}

let muteNoiseBuffer = null;
function triggerMuteClick(at, velocity = 0.22) {
  const ctx = getAudioContext();
  if (!muteNoiseBuffer) {
    const length = Math.max(1, Math.ceil(ctx.sampleRate * 0.055));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
    muteNoiseBuffer = buffer;
  }
  const source = ctx.createBufferSource();
  source.buffer = muteNoiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1100;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.value = Math.max(0.02, velocity * 0.5);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  const start = Math.max(at, ctx.currentTime + 0.002);
  source.start(start);
  const voice = { osc: source, gain, filter, start, released: true };
  activeAudioVoices.add(voice);
  source.onended = () => {
    activeAudioVoices.delete(voice);
    try {
      source.disconnect();
      gain.disconnect();
      filter.disconnect();
    } catch {
      /* ignore */
    }
  };
}

function startPianoVoice(midi, velocity = 0.85) {
  if (!Number.isFinite(midi)) return null;
  if (heldPianoVoices.has(midi)) return heldPianoVoices.get(midi);
  const voice = buildAudioVoice(midi, getAudioContext().currentTime + 0.005, velocity);
  heldPianoVoices.set(midi, voice);
  return voice;
}

function stopPianoVoice(midi) {
  const voice = heldPianoVoices.get(midi);
  if (!voice) return;
  heldPianoVoices.delete(midi);
  releaseAudioVoice(voice);
}

function releaseAllPianoVoices() {
  [...heldPianoVoices.keys()].forEach((midi) => stopPianoVoice(midi));
}
