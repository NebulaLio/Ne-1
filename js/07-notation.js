/* ============================================================================
   V3 终极升级模块：
   1. 排版级五线谱引擎（Beaming 自动符杠、同音连音线 Tie / 技法圆滑线 Slur、
      力度/踏板/指法、第三线符干方向规则、二度防碰撞错位、吉他 𝄞₈ + TAB 双谱表对齐联排）
   2. 扩展节奏系统（附点、双附点、三连音、数字/字母双语法）与复合吉他技法解析
   3. SATB 规则级声部优化与深度平行/隐伏/导音/七音诊断
   4. 互动钢琴卷帘窗（多选、时值切换、批量八度/半音移调、音区切换）
   5. 乐句工坊全面重构（30 条带标签与难度分级语汇、微型钢琴+音程条、节奏高亮回放、
      自定义乐句完整 CRUD、与谱例编辑器双向互通）
   ============================================================================ */

// 1. 扩展时值规格表（兼容字母与数字语法：/w /1, /hd /2., /h /2, /qd /4., /qdd /4.., /q /4, /qt /4t, /ed /8., /e /8, /et /8t, /s /16, /st /16t）
Object.assign(DURATION_SPECS, {
  w: { code: "w", symbol: "𝅝", label: "全音符 (4拍)", beats: 4, xmlType: "whole", beamLevel: 0 },
  hd: { code: "hd", symbol: "𝅗𝅥.", label: "附点二分 (3拍)", beats: 3, xmlType: "half", dot: true, beamLevel: 0 },
  h: { code: "h", symbol: "𝅗𝅥", label: "二分 (2拍)", beats: 2, xmlType: "half", beamLevel: 0 },
  qdd: { code: "qdd", symbol: "♩..", label: "双附点四分 (1.75拍)", beats: 1.75, xmlType: "quarter", dot: true, doubleDot: true, beamLevel: 0 },
  qd: { code: "qd", symbol: "♩.", label: "附点四分 (1.5拍)", beats: 1.5, xmlType: "quarter", dot: true, beamLevel: 0 },
  q: { code: "q", symbol: "♩", label: "四分 (1拍)", beats: 1, xmlType: "quarter", beamLevel: 0 },
  qt: { code: "qt", symbol: "♩³", label: "四分三连音 (2/3拍)", beats: 2 / 3, xmlType: "quarter", triplet: true, beamLevel: 0 },
  ed: { code: "ed", symbol: "♪.", label: "附点八分 (3/4拍)", beats: 0.75, xmlType: "eighth", dot: true, beamLevel: 1 },
  e: { code: "e", symbol: "♪", label: "八分 (1/2拍)", beats: 0.5, xmlType: "eighth", beamLevel: 1 },
  et: { code: "et", symbol: "♪³", label: "八分三连音 (1/3拍)", beats: 1 / 3, xmlType: "eighth", triplet: true, beamLevel: 1 },
  s: { code: "s", symbol: "♬", label: "十六分 (1/4拍)", beats: 0.25, xmlType: "16th", beamLevel: 2 },
  st: { code: "st", symbol: "♬³", label: "十六分三连 (1/6拍)", beats: 1 / 6, xmlType: "16th", triplet: true, beamLevel: 2 },
});

const NUMERIC_DURATION_ALIASES = {
  "1": "w",
  "2.": "hd",
  "2": "h",
  "4..": "qdd",
  "4.": "qd",
  "4": "q",
  "4t": "qt",
  "8.": "ed",
  "8": "e",
  "8t": "et",
  "16": "s",
  "16t": "st",
};

function resolveDurationCode(rawCode, fallback = "q") {
  if (!rawCode) return fallback;
  const clean = String(rawCode).trim().toLowerCase();
  if (DURATION_SPECS[clean]) return clean;
  if (NUMERIC_DURATION_ALIASES[clean]) return NUMERIC_DURATION_ALIASES[clean];
  return fallback;
}

// 2. 扩充至 30 条结构化高质量乐句库（含技法标签、难度分级、精确时值与深度乐理说明）
const V3_PHRASE_LIBRARY = [
  // ── 爵士吉他 (10 条) ──
  {
    id: "jg-01",
    title: "ii-V-I 导音半音包围 (Enclosure)",
    style: "爵士吉他",
    difficulty: "进阶",
    tags: ["导向音", "包围音 Enclosure", "ii-V-I"],
    progression: "Dm7 - G7 - Cmaj7",
    notes: "F4/8 A4/8 C5/8 E5/8 | D5/8 B4/8 G#4/8 F4/8 | E4/2 G4/2",
    description: "Dm7 上行琶音至九音 E，G7 上通过 G#-F 上下包围目标三音 E，是 Bebop 最经典的落地手法。",
  },
  {
    id: "jg-02",
    title: "属七 #9/b9 变化音张力下行线",
    style: "爵士吉他",
    difficulty: "专业",
    tags: ["半音经过", "三全音替代", "ii-V-I"],
    progression: "Dm7 - G7alt - Cmaj9",
    notes: "A4/8 C5/8 D5/8 F5/8 | D#5/8 C#5/8 A#4/8 G#4/8 | G4/4 E4/4 D4/2",
    description: "G7alt 连续经过 b13(D#)、#11(C#)、#9(A#)、b9(G#)，顺滑解决至 Cmaj9 的五音 G 与三音 E。",
  },
  {
    id: "jg-03",
    title: "Wes Montgomery 八度滑音律动句",
    style: "爵士吉他",
    difficulty: "入门",
    tags: ["导向音", "四度模进"],
    progression: "Gm7 - C7 - Fmaj7",
    notes: "G4/4 A4/8 Bb4/8 | C5/4 D5/8 E5/8 | F5/2 C5/2",
    description: "模仿 Wes 标志性的拇指八度线条，突出每小节第一拍的长时值重音与后半拍八分推动。",
  },
  {
    id: "jg-04",
    title: "小调 iiø7-V7b9-im7 弗里吉亚属音句",
    style: "爵士吉他",
    difficulty: "进阶",
    tags: ["导向音", "半音经过", "ii-V-I"],
    progression: "Bm7b5 - E7b9 - Am6",
    notes: "B3/8 D4/8 F4/8 A4/8 | G#4/8 B4/8 F4/8 E4/8 | C4/4 E4/4 F#4/2",
    description: "利用和声小调五级 E7b9 的 G#-F 增二度色彩音程，最终落在 Am6 的大六度特征音 F# 上。",
  },
  {
    id: "jg-05",
    title: "三全音替代 Db7(#11) 远距离跨调连接",
    style: "爵士吉他",
    difficulty: "专业",
    tags: ["三全音替代", "Upper Structure", "导向音"],
    progression: "Dm7 - Db7#11 - Cmaj7",
    notes: "D4/8 F4/8 A4/8 C5/8 | B4/8 G4/8 F4/8 Db4/8 | C4/4 E4/4 B4/2",
    description: "G7 与 Db7 共享 B-F 三全音骨架，在 Db7 上弹出 #11 音 G，形成现代爵士的 Lydian Dominant 色彩。",
  },
  {
    id: "jg-06",
    title: "Charlie Christian 摇摆蓝调大六度动机",
    style: "爵士吉他",
    difficulty: "入门",
    tags: ["导向音", "半音经过"],
    progression: "Bb7 - Eb7 - Bb7",
    notes: "F4/8 G4/8 Bb4/4 | Ab4/8 G4/8 Eb4/4 | D4/8 F4/8 G4/2",
    description: "围绕五音与六音（F-G）构建经典 Swing Riff，在 IV7 和弦上仅将 D 降为 Db/Ab 即可无缝呼应。",
  },
  {
    id: "jg-07",
    title: "Pat Metheny 宽音程四度开放歌唱线",
    style: "爵士吉他",
    difficulty: "进阶",
    tags: ["四度模进", "挂留解决"],
    progression: "Em9 - A13sus4 - Dmaj9",
    notes: "B4/4 F#4/8 G4/8 | E4/4 A4/4 | F#4/2 C#5/2",
    description: "打破传统级进，以纯四度与五度跳进拉开空间感，非常适合配合滑音与延迟效果器演奏。",
  },
  {
    id: "jg-08",
    title: "Grant Green 放克蓝调三连音回旋句",
    style: "爵士吉他",
    difficulty: "进阶",
    tags: ["半音经过", "包围音 Enclosure"],
    progression: "F7 - Bb7 - F7",
    notes: "F4/8t Ab4/8t A4/8t C5/4 D5/4 | Eb5/8 D5/8 C5/8 Ab4/8 | F4/2 A4/2",
    description: "小三度 Ab 到大三度 A 的三连音擦音（Blue Note），兼具蓝调泥土气息与 Bebop 精准节奏。",
  },
  {
    id: "jg-09",
    title: "Upper Structure 上方大三和弦叠置琶音",
    style: "爵士吉他",
    difficulty: "专业",
    tags: ["Upper Structure", "三全音替代"],
    progression: "G7alt - Cmaj9",
    notes: "Db4/8 F4/8 Ab4/8 Eb4/8 | G4/8 B4/8Eb5/8 D5/8 | B4/2 G4/2",
    description: "在 G7 低音上叠置 Db 大三与 Eb 大三和弦，瞬间勾勒出 b5、b9、b13 与 #9 的复合现代色彩。",
  },
  {
    id: "jg-10",
    title: "Bossa Nova 切分导向音伴奏旋律线",
    style: "爵士吉他",
    difficulty: "入门",
    tags: ["导向音", "ii-V-I"],
    progression: "Fmaj7 - Fm6 - Em7 - A7b9",
    notes: "E4/4. A4/8 C5/2 | D4/4. Ab4/8 C5/2 | D4/4. G4/8 B4/4 C#4/4",
    description: "大四度/同主音小六和弦（Fmaj7 → Fm6）产生 E → D → Db → C 的柔美内声部半音下行。",
  },

  // ── 古典钢琴 (10 条) ──
  {
    id: "cp-01",
    title: "莫扎特式阿尔贝蒂低音与装饰音终止",
    style: "古典钢琴",
    difficulty: "入门",
    tags: ["阿尔贝蒂低音", "挂留解决"],
    progression: "C - F - G7 - C",
    notes: "C4/8 G4/8 E4/8 G4/8 | F4/8 A4/8 C5/8 A4/8 | D4/8 G4/8 F4/8 G4/8 | E4/2 C4/2",
    description: "古典奏鸣曲最典型的低音-高音-中音-高音分解织体，既维持和声清晰度又赋予轻盈律动。",
  },
  {
    id: "cp-02",
    title: "巴赫二部创意曲式模进对位句",
    style: "古典钢琴",
    difficulty: "进阶",
    tags: ["巴洛克对位", "四度模进", "半音经过"],
    progression: "Am - Dm - G - C",
    notes: "A4/16 B4/16 C5/16 A4/16 E5/8 E4/8 | F4/16 G4/16 A4/16 F4/16 D5/8 D4/8 | G4/8 F4/8 E4/8 D4/8 | C4/1",
    description: "通过十六分音符动机在下属方向做五度循环模进，八度大跳形成天然的双声部隐伏对位感。",
  },
  {
    id: "cp-03",
    title: "肖邦夜曲风半音叹息倚音线",
    style: "古典钢琴",
    difficulty: "进阶",
    tags: ["挂留解决", "半音经过", "包围音 Enclosure"],
    progression: "Cm - Fm6 - G7 - Cm",
    notes: "G4/4 Ab4/8 G4/8 | F#4/8 G4/8 C5/4 | B4/8t C5/8t D5/8t F4/4 | Eb4/2 C4/2",
    description: "浪漫派标志性的小二度上倚音（Ab→G）与下邻音（F#→G），配合三连音华彩营造歌唱般呼吸。",
  },
  {
    id: "cp-04",
    title: "巴洛克 4-3 连续挂留锁链下行",
    style: "古典钢琴",
    difficulty: "进阶",
    tags: ["挂留解决", "巴洛克对位", "导向音"],
    progression: "Cmaj7 - Fmaj7 - Bm7b5 - E7 - Am",
    notes: "E5/2 D5/2~ | D5/4 C5/4 B4/2~ | B4/4 A4/4 G#4/2 | A4/1",
    description: "上一小节的协和音跨小节延留成为下一和弦的七音或四音，再级进下行解决，声部张力绵延不绝。",
  },
  {
    id: "cp-05",
    title: "贝多芬悲怆风减七和弦戏剧性琶音",
    style: "古典钢琴",
    difficulty: "专业",
    tags: ["半音经过", "导向音"],
    progression: "G#dim7 - Am - Dm6 - E7",
    notes: "G#3/8 B3/8 D4/8 F4/8 | E4/4 C4/4 | B3/8 D4/8 F4/8 Ab4/8 | G#4/2 E4/2",
    description: "导减七和弦（G#-B-D-F）由低向高急速推进，在最高音 F 半音坍缩到主和弦三音 E，戏剧张力极强。",
  },
  {
    id: "cp-06",
    title: "德彪西印象派全音阶与平行五度色彩",
    style: "古典钢琴",
    difficulty: "进阶",
    tags: ["四度模进", "Upper Structure"],
    progression: "Caug7 - D9#11",
    notes: "C4/8 D4/8 E4/8 F#4/8 | G#4/4 Bb4/4 | C5/8 Bb4/8 G#4/8 F#4/8 | E4/2 C4/2",
    description: "完全剥离半音导音倾向的六音全音阶（Whole-Tone），如同水彩晕染般悬浮无重力。",
  },
  {
    id: "cp-07",
    title: "拉赫玛尼诺夫宽广钟声八度内声部线",
    style: "古典钢琴",
    difficulty: "专业",
    tags: ["挂留解决", "半音经过"],
    progression: "Cm - Abmaj7 - Fm7 - G7",
    notes: "G4/4 Eb4/4 C5/4 G4/4 | Ab4/4 Eb4/4 C5/4 Ab4/4 | F4/4 C4/4 Ab4/4 F4/4 | G4/2 B3/2",
    description: "高音保持钟摆式八度框架，内声部 G → Ab → F → G 勾勒出厚重的俄派交响化钢琴声场。",
  },
  {
    id: "cp-08",
    title: "那不勒斯六和弦 (bII6) 古典悲剧终止",
    style: "古典钢琴",
    difficulty: "专业",
    tags: ["半音经过", "导向音", "挂留解决"],
    progression: "Am - Bb/D - E7 - Am",
    notes: "A4/4 E4/4 | F4/4 D5/4 | B4/8 G#4/8 E4/4 | A4/1",
    description: "小调下属和弦替换为降二级大三第一转位（Bb/D），高音从 D5 经减三度直落导音 G#4，色彩深邃。",
  },
  {
    id: "cp-09",
    title: "帕赫贝尔卡农式低音线条与三度叠置",
    style: "古典钢琴",
    difficulty: "入门",
    tags: ["阿尔贝蒂低音", "巴洛克对位"],
    progression: "C - G - Am - Em - F - C - F - G",
    notes: "E5/4 D5/4 C5/4 B4/4 | A4/4 G4/4 A4/4 B4/4 | C5/2 G4/2",
    description: "高音声部以纯粹的音阶级进下行穿越八个和弦，是学习声部连接与和弦外音的最佳入门范本。",
  },
  {
    id: "cp-10",
    title: "勃拉姆斯三连音对二连音复节奏织体",
    style: "古典钢琴",
    difficulty: "专业",
    tags: ["挂留解决", "四度模进"],
    progression: "Dm7 - G7 - Cmaj7",
    notes: "D4/8t F4/8t A4/8t C5/8t A4/8t F4/8t | B3/8t D4/8t G4/8t F4/4 | E4/2 G4/2",
    description: "三连音流动线条打破方正节拍重音，在弱拍提前预示下一和弦骨干音。",
  },

  // ── 流行键盘与现代 Neo-Soul / 日常练习 (10 条) ──
  {
    id: "pk-01",
    title: "Neo-Soul 双音滑音 (Grace Note Double-Stop)",
    style: "流行键盘",
    difficulty: "进阶",
    tags: ["挂留解决", "包围音 Enclosure"],
    progression: "Fmaj9 - Em7 - Dm9 - Cmaj9",
    notes: "G4/8 A4/8 C5/4 | F#4/16 G4/8. B4/4 | E4/8 F4/8 A4/4 | D4/8 E4/8 G4/2",
    description: "右手高音固定五音/六音，下方声部从大二度或半音快速滑入三音，营造温暖的电钢琴 R&B 颗粒感。",
  },
  {
    id: "pk-02",
    title: "Gospel 福音风经过减七上行推升",
    style: "流行键盘",
    difficulty: "专业",
    tags: ["半音经过", "导向音"],
    progression: "C/E - F - F#dim7 - C/G",
    notes: "C4/4 G4/4 | F4/4 A4/4 | F#4/8 A4/8 C5/8 Eb5/8 | E5/2 G4/2",
    description: "在 IV 级 F 与 I6/4 和弦 C/G 之间插入 #iv°7（F#dim7），低音 E-F-F#-G 形成极具张力的半音上行。",
  },
  {
    id: "pk-03",
    title: "日系 City Pop 副歌转折（Fmaj7–G7sus4–Em7–A7b9）",
    style: "流行键盘",
    difficulty: "进阶",
    tags: ["导向音", "挂留解决", "副属/半音张力"],
    progression: "Fmaj7 - G7sus4 - Em7 - A7b9",
    notes: "A4/8 G4/8 E4/8 C4/8 | F4/4 D4/4 | G4/8 F#4/8 E4/8 D4/8 | C#4/4 G4/4",
    description: "这不是 4536251，而是 Fmaj7–G7sus4–Em7–A7b9 的副歌转折：G7sus4 保持四音 F 不急于解决，随后在 A7b9 上亮出特征三音 C# 与九音 Bb，引出高潮。",
  },
  {
    id: "pk-04",
    title: "现代流行 Add9 与 Sus2 钟摆透明织体",
    style: "流行键盘",
    difficulty: "入门",
    tags: ["挂留解决", "阿尔贝蒂低音"],
    progression: "Cadd9 - G/B - Am7 - Fmaj7",
    notes: "D4/8 E4/8 G4/8 C5/8 | D4/8 G4/8 B4/8 G4/8 | C4/8 E4/8 G4/8 C5/8 | A3/8 C4/8 E4/8 A4/8",
    description: "全程保留 G4 与 D4/E4 作为共同持续音（Pedal Point），无论低音如何变化，高音始终清澈统一。",
  },
  {
    id: "pk-05",
    title: "R&B 小调十一和弦五声音阶瀑布下行",
    style: "流行键盘",
    difficulty: "进阶",
    tags: ["四度模进", "Upper Structure"],
    progression: "Dm11 - G13sus4 - Cmaj9",
    notes: "C5/8 A4/8 G4/8 F4/8 | D4/8 C4/8 A3/8 G3/8 | B3/4 E4/4 D4/2",
    description: "在 Dm11 上直接使用 F 大调/D 小调五声音阶跨两个八度倾泻而下，音响干净且富有现代律动。",
  },
  {
    id: "pk-06",
    title: "导向音 3-7 骨架极简内声部练习",
    style: "日常练习素材",
    difficulty: "入门",
    tags: ["导向音", "ii-V-I"],
    progression: "Dm7 - G7 - Cmaj7 - A7",
    notes: "F4/2 C5/2 | F4/2 B4/2 | E4/2 B4/2 | G4/2 C#5/2",
    description: "只弹每个和弦的三音与七音：Dm7(F-C) → G7(F-B) → Cmaj7(E-B) → A7(G-C#)，体会最小半音移动。",
  },
  {
    id: "pk-07",
    title: "全音域四度叠置 (Quartal) 现代模进练习",
    style: "日常练习素材",
    difficulty: "进阶",
    tags: ["四度模进", "Upper Structure"],
    progression: "Dorian 四度平移",
    notes: "D4/8 G4/8 C5/8 F5/8 | E4/8 A4/8 D5/8 G5/8 | F4/8 B4/8 E5/8 A5/8 | G4/2 C5/2",
    description: "受 McCoy Tyner 启发，沿 D Dorian 音阶平行推移纯四度结构，彻底打破三度叠置的传统听感。",
  },
  {
    id: "pk-08",
    title: "Bebop 半音经过音阶 (Dominant Bebop) 顺阶跑动",
    style: "日常练习素材",
    difficulty: "进阶",
    tags: ["半音经过", "ii-V-I"],
    progression: "G7 属七跑动练习",
    notes: "G4/8 F#4/8 F4/8 E4/8 | D4/8 C4/8 B3/8 A3/8 | G3/2 B3/2",
    description: "在主音 G 与降七音 F 之间加入经过大七音 F#，使得八分音符下行时所有和弦音都恰好落在强拍上。",
  },
  {
    id: "pk-09",
    title: "双目标包围音 (Double Enclosure) 强化训练",
    style: "日常练习素材",
    difficulty: "专业",
    tags: ["包围音 Enclosure", "导向音"],
    progression: "C 大调三和弦目标音包围",
    notes: "D4/8 B3/8 C4/4 | F4/8 D#4/8 E4/4 | A4/8 F#4/8 G4/2",
    description: "依次对 C 大三和弦的 1、3、5 音执行「上方自然音 + 下方半音 → 目标音」包围，建立指板与键盘肌肉记忆。",
  },
  {
    id: "pk-10",
    title: "背道而驰：外声部反向级进对位练习",
    style: "日常练习素材",
    difficulty: "入门",
    tags: ["巴洛克对位", "挂留解决"],
    progression: "C - G/B - Am - G6",
    notes: "C4/4 D4/4 E4/4 F4/4 | G4/4 F4/4 E4/4 D4/4 | C4/1",
    description: "训练双手独立性：当低音下行（C-B-A-G）时，高音旋律反向级进上行（C-D-E-F#），天然规避平行五八度。",
  },
];

// 将原 PHRASE_LIBRARY 替换为 30 条结构化语汇
PHRASE_LIBRARY.length = 0;
V3_PHRASE_LIBRARY.forEach((item) => PHRASE_LIBRARY.push(item));

// 乐句工坊与钢琴卷帘扩展状态
state.phraseDifficulty = state.phraseDifficulty || "all";
state.phraseTag = state.phraseTag || "all";
state.phraseBpm = state.phraseBpm || 108;
state.editingCustomPhraseId = null;
state.pianoStepHand = "right";
state.pianoRollMultiSelect = false;
state.pianoRollSelected = new Set(); // format: `${midi}:${colIdx}`
state.pianoRollRange = "all"; // "all" | "treble" | "bass"
state.pianoRollActiveDur = "q";

let phrasePlayTimers = [];

function stopPhrasePlayback() {
  phrasePlayTimers.forEach((id) => clearTimeout(id));
  phrasePlayTimers = [];
  document.querySelectorAll(".playing-phrase-note, .playing-phrase-key, .key-playing").forEach((el) => {
    el.classList.remove("playing-phrase-note", "playing-phrase-key", "key-playing");
  });
}

// 解析带时值的乐句字符串，如 "D4/8 F4/8 A4/8 C5/8 | B4/8 G#4/8 A4/8 F4/8 | E4/2 G4/2"
function parseRhythmicPhraseEvents(notesText, fallbackOctave = 4) {
  const raw = String(notesText || "").trim();
  if (!raw) return [];
  const events = [];
  const measures = raw.split("|").map((s) => s.trim()).filter(Boolean);
  measures.forEach((mStr, mIdx) => {
    const tokens = mStr.replace(/,/g, " ").split(/\s+/).filter(Boolean);
    tokens.forEach((tok) => {
      // 跳过纯表情标记
      if (/^(pp|p|mp|mf|f|ff|cresc\.|dim\.|Ped\.|\*|<|>)$/i.test(tok)) return;
      const cleanTok = tok.replace(/~$/g, "").replace(/\(\d\)/g, "");
      const [notePart, durPart] = cleanTok.split("/");
      const durCode = resolveDurationCode(durPart, "e");
      const durBeats = DURATION_SPECS[durCode]?.beats || 0.5;
      const midi = parseNoteToken(notePart, fallbackOctave);
      if (midi !== null) {
        events.push({
          midi,
          noteName: midiToNoteName(midi),
          durCode,
          durBeats,
          measureIndex: mIdx,
          tied: tok.endsWith("~"),
        });
      }
    });
  });
  return events;
}

// 渲染每张乐句卡片下方的「微型钢琴键 + 音高音程走向条」
function renderPhraseMiniVisual(notesText) {
  const events = parseRhythmicPhraseEvents(notesText, 4);
  if (!events.length) return "";
  const minMidi = Math.min(...events.map((e) => e.midi));
  const maxMidi = Math.max(...events.map((e) => e.midi));
  const span = Math.max(12, maxMidi - minMidi);
  const firstPc = mod(events[0].midi, 12);

  const contourBars = events.slice(0, 16).map((ev, idx) => {
    const ratio = (ev.midi - minMidi) / span;
    const heightPct = Math.round(24 + ratio * 74);
    const prev = idx > 0 ? events[idx - 1].midi : null;
    const diff = prev !== null ? ev.midi - prev : 0;
    const diffLabel = idx === 0 ? "起" : diff === 0 ? "同" : diff > 0 ? `+${diff}` : `${diff}`;
    return `
      <div class="phrase-contour-node" data-phrase-step-idx="${idx}" data-phrase-midi="${ev.midi}" title="${ev.noteName} (${DURATION_SPECS[ev.durCode]?.label || ev.durCode}) · 较前音半音差 ${diffLabel}">
        <div class="phrase-contour-bar" style="height:${heightPct}%"></div>
        <span class="phrase-contour-label">${ev.noteName}</span>
      </div>
    `;
  }).join("");

  // 24 键微型键盘 (C4=60 到 B5=83，自适应乐句音区)
  const baseOctaveMidi = Math.floor(minMidi / 12) * 12;
  const pitchSet = new Set(events.map((e) => e.midi));
  const blackPcs = new Set([1, 3, 6, 8, 10]);
  const miniKeys = Array.from({ length: 24 }, (_, k) => {
    const m = baseOctaveMidi + k;
    const isBlack = blackPcs.has(mod(m, 12));
    const inPhrase = pitchSet.has(m);
    return `<div class="phrase-mini-key ${isBlack ? "is-black" : ""} ${inPhrase ? "in-phrase" : ""}" data-mini-key-midi="${m}" title="${midiToNoteName(m)}"></div>`;
  }).join("");

  const rootDegName = noteName(firstPc);
  return `
    <div class="phrase-mini-viz" aria-label="乐句音高轮廓与微型键盘">
      <div class="phrase-contour-strip">${contourBars}</div>
      <div class="phrase-mini-kb">${miniKeys}</div>
      <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:0.68rem;color:var(--muted);">
        <span>${isEnglish() ? `First note: ${rootDegName} · Range: ${maxMidi - minMidi} semitones` : `首音：${rootDegName} · 音域跨度：${maxMidi - minMidi} 半音`}</span>
        <span>${isEnglish() ? `${events.length} note events (the keyboard highlights as it plays)` : `共 ${events.length} 个音符事件（播放时同步高亮主钢琴键）`}</span>
      </div>
    </div>
  `;
}

// 节奏化乐句播放 + 同步高亮卡片微型键与顶部主钢琴键盘
playPhraseNotes = function (text, cardEl = null) {
  stopPhrasePlayback();
  const events = parseRhythmicPhraseEvents(text, 4);
  if (!events.length) {
    showToast("未识别到有效音符，请检查格式（如 C4/8 E4/8 G4/4）", "info");
    return;
  }
  const bpmInput = document.getElementById("phraseBpmInput");
  const bpm = Math.max(50, Math.min(220, Number(bpmInput?.value || state.phraseBpm || 108)));
  state.phraseBpm = bpm;
  const secPerBeat = 60 / bpm;
  const ctx = getAudioContext();

  let elapsed = 0.03;
  events.forEach((ev, idx) => {
    const durSec = Math.max(0.12, ev.durBeats * secPerBeat);
    const startAt = ctx.currentTime + elapsed;
    triggerMidi(ev.midi, startAt, durSec * 0.92, 0.84);

    const delayMs = Math.round(elapsed * 1000);
    phrasePlayTimers.push(
      window.setTimeout(() => {
        // 清理上一个高亮
        document.querySelectorAll(".playing-phrase-note, .playing-phrase-key, .key-playing").forEach((el) => {
          el.classList.remove("playing-phrase-note", "playing-phrase-key", "key-playing");
        });
        if (cardEl) {
          cardEl.querySelector(`[data-phrase-step-idx="${idx}"]`)?.classList.add("playing-phrase-note");
          cardEl.querySelector(`[data-mini-key-midi="${ev.midi}"]`)?.classList.add("playing-phrase-key");
        }
        // 同步高亮主钢琴键盘 (#pianoVisual)
        document.querySelectorAll(`#pianoVisual [data-midi="${ev.midi}"]`).forEach((k) => k.classList.add("key-playing"));
      }, delayMs)
    );
    elapsed += durSec;
  });

  phrasePlayTimers.push(
    window.setTimeout(() => {
      document.querySelectorAll(".playing-phrase-note, .playing-phrase-key, .key-playing").forEach((el) => {
        el.classList.remove("playing-phrase-note", "playing-phrase-key", "key-playing");
      });
    }, Math.round(elapsed * 1000) + 120)
  );
}

// 渲染乐句工坊三维筛选器（风格 + 难度分级 + 核心技法标签）
renderPhraseFilters = function () {
  const styles = ["all", ...new Set(PHRASE_LIBRARY.map((item) => item.style))];
  if (els.phraseFilters) {
    els.phraseFilters.innerHTML = styles
      .map((style) => {
        const active = state.phraseStyle === style;
        return `<button class="segment ${active ? "active" : ""}" data-phrase-style="${style}" type="button">${style === "all" ? (isEnglish() ? "All styles (30)" : "全部风格 (30)") : isEnglish() ? translateEnglishString(style) : style}</button>`;
      })
      .join("");
  }

  const diffWrap = document.getElementById("phraseDifficultyFilters");
  if (diffWrap) {
    const diffs = ["all", "入门", "进阶", "专业"];
    diffWrap.innerHTML = `<span class="tool-strip-label">${isEnglish() ? "Difficulty:" : "难度："}</span>` + diffs
      .map((d) => {
        const active = (state.phraseDifficulty || "all") === d;
        return `<button type="button" class="chip-btn ${active ? "active" : ""}" data-phrase-diff="${d}">${d === "all" ? (isEnglish() ? "All levels" : "全部难度") : isEnglish() ? translateEnglishString(d) : d}</button>`;
      })
      .join("");
  }

  const tagWrap = document.getElementById("phraseTagFilters");
  if (tagWrap) {
    const allTags = ["all", ...new Set(PHRASE_LIBRARY.flatMap((item) => item.tags || []))];
    tagWrap.innerHTML = `<span class="tool-strip-label">${isEnglish() ? "Technique tags:" : "技法标签："}</span>` + allTags
      .map((t) => {
        const active = (state.phraseTag || "all") === t;
        return `<button type="button" class="chip-btn ${active ? "active" : ""}" data-phrase-tag="${escapeHtml(t)}">${t === "all" ? (isEnglish() ? "All techniques" : "全部技法") : isEnglish() ? translateEnglishString(t) : escapeHtml(t)}</button>`;
      })
      .join("");
  }
}

renderPhraseLibrary = function () {
  if (!els.phraseList) return;
  const styleFilter = state.phraseStyle || "all";
  const diffFilter = state.phraseDifficulty || "all";
  const tagFilter = state.phraseTag || "all";

  const items = PHRASE_LIBRARY.filter((item) => {
    const matchStyle = styleFilter === "all" || item.style === styleFilter;
    const matchDiff = diffFilter === "all" || item.difficulty === diffFilter;
    const matchTag = tagFilter === "all" || (item.tags || []).includes(tagFilter);
    return matchStyle && matchDiff && matchTag;
  });

  if (!items.length) {
    els.phraseList.innerHTML = `<div class="empty-state">当前筛选条件下暂无匹配乐句，可点击「全部风格 / 全部难度 / 全部技法」重置。</div>`;
    return;
  }

  els.phraseList.innerHTML = items
    .map(
      (item) => `
        <article class="phrase-card" data-phrase-card-id="${escapeHtml(item.id)}">
          <div class="phrase-meta">
            <span class="tag">${escapeHtml(item.style)}</span>
            <span class="difficulty-badge diff-${escapeHtml(item.difficulty || "进阶")}">${escapeHtml(item.difficulty || "进阶")}</span>
            <span class="tag">${escapeHtml(item.progression)}</span>
            ${(item.tags || []).map((t) => `<span class="tech-tag-badge">#${escapeHtml(t)}</span>`).join("")}
          </div>
          <h4>${escapeHtml(item.title)}</h4>
          <code>${escapeHtml(item.notes)}</code>
          ${renderPhraseMiniVisual(item.notes)}
          <p>${escapeHtml(isBeginnerLevel() ? `${plainTechnique(item.tags)} 先跟着「${item.progression}」听一遍节奏。` : item.description)}</p>
          <div class="phrase-card-actions">
            <button class="primary-button mini-button" data-play-phrase="${escapeHtml(item.notes)}" type="button">${isEnglish() ? "▶ Play rhythm" : "▶ 节奏播放"}</button>
            <button class="secondary-button mini-button" data-open-phrase-score="piano" data-phrase-id="${escapeHtml(item.id)}" type="button">🎹 在谱例编辑中打开(钢琴)</button>
            <button class="secondary-button mini-button" data-open-phrase-score="tab" data-phrase-id="${escapeHtml(item.id)}" type="button">🎸 在谱例编辑中打开(吉他TAB)</button>
            <button class="ghost-button mini-button" data-copy-phrase-form="${escapeHtml(item.id)}" type="button">${isEnglish() ? "📋 Copy to form" : "📋 复制到表单"}</button>
            <button class="ghost-button mini-button" data-export-phrase-txt="${escapeHtml(item.id)}" type="button">⬇ 导出 TXT</button>
          </div>
        </article>
      `
    )
    .join("");
}

renderCustomPhrases = function () {
  if (!els.customPhraseList) return;
  if (!state.customPhrases.length) {
    els.customPhraseList.innerHTML = '<div class="empty-state">你创建的原创乐句或从谱例编辑器保存的片段会出现在这里（支持编辑、删除、复制到表单、导出 TXT 及一键送入谱例编辑器）。</div>';
    return;
  }
  els.customPhraseList.innerHTML = state.customPhrases
    .map(
      (item) => `
        <article class="custom-item phrase-card" data-custom-phrase-card="${escapeHtml(item.id)}">
          <div class="phrase-meta">
            <span class="tag">${escapeHtml(item.style || "原创乐句")}</span>
            <span class="difficulty-badge diff-${escapeHtml(item.difficulty || "进阶")}">${escapeHtml(item.difficulty || "进阶")}</span>
            <span class="tag">${escapeHtml(item.progression || "自由和声")}</span>
            ${(item.tags || []).map((t) => `<span class="tech-tag-badge">#${escapeHtml(t)}</span>`).join("")}
          </div>
          <h4>${escapeHtml(item.title)}</h4>
          <code>${escapeHtml(item.notes)}</code>
          ${renderPhraseMiniVisual(item.notes)}
          ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}
          <div class="phrase-card-actions">
            <button class="primary-button mini-button" data-play-custom-phrase="${escapeHtml(item.notes)}" type="button">${isEnglish() ? "▶ Play rhythm" : "▶ 节奏播放"}</button>
            <button class="secondary-button mini-button" data-edit-custom-phrase="${escapeHtml(item.id)}" type="button">✏️ 编辑</button>
            <button class="secondary-button mini-button" data-open-custom-phrase-score="piano" data-custom-id="${escapeHtml(item.id)}" type="button">🎹 在谱例编辑中打开(钢琴)</button>
            <button class="secondary-button mini-button" data-open-custom-phrase-score="tab" data-custom-id="${escapeHtml(item.id)}" type="button">🎸 在谱例编辑中打开(吉他)</button>
            <button class="ghost-button mini-button" data-copy-custom-phrase="${escapeHtml(item.id)}" type="button">${isEnglish() ? "📋 Copy to form" : "📋 复制到表单"}</button>
            <button class="ghost-button mini-button" data-export-custom-phrase="${escapeHtml(item.id)}" type="button">⬇ 导出 TXT</button>
            <button class="ghost-button mini-button danger-button" data-delete-custom-phrase="${escapeHtml(item.id)}" type="button">🗑️ 删除</button>
          </div>
        </article>
      `
    )
    .join("");
}

function plainTechnique(tags = []) {
  const map = {
    "导向音": "先靠近目标和弦里最重要的音，再落下去。",
    "包围音 Enclosure": "从目标音的上方和下方绕过去，最后落到它。",
    "三全音替代": "用一个相差半个八度的和弦，替换原来的属和弦。",
    "Upper Structure": "在属和弦上面再叠一个和弦，让颜色更高级。",
    "四度模进": "用四度关系把同一个动机重复往上或往下搬。",
    "半音经过": "用半音当桥梁，把两个和弦音连起来。",
    "挂留解决": "先留住前一个音，等一拍再放它走。",
    "ii-V-I": "准备—推进—回家，最常用的三块积木。",
    "阿尔贝蒂低音": "低音用「低—高—中—高」的分解型伴奏。",
  };
  const hit = (tags || []).find((tag) => map[tag]);
  return hit ? map[hit] : "先跟着和弦换，再把旋律弹进去。";
}

function renderPhraseGuide() {
  if (!els.phraseGuide) return;
  const chord = getSelectedChord();
  const lv = chordLevelText(chord);
  if (isBeginnerLevel()) {
    els.phraseGuide.innerHTML = `
      <h4>写一句好听的旋律 ${levelBadge()}</h4>
      <p><strong>1. 先跟着和弦换音：</strong>每一小节先找到和弦里最重要的两个音，旋律尽量落在它们附近。</p>
      <p><strong>2. 用级进当桥：</strong>两个远一点的音之间，用相邻的音走过去，会比直接跳好听。</p>
      <p><strong>3. 留一点空白：</strong>不要每一拍都塞满，长音和停顿会让句子更像「说话」。</p>
      <p class="theory-lead">当前和弦 ${getChordDisplayName(chord)}：${escapeHtml(lv.use)}</p>
    `;
  } else if (isProLevel()) {
    els.phraseGuide.innerHTML = `
      <h4>乐句工程：从语音到和声落点 ${levelBadge()}</h4>
      <p><strong>1. Guide-tone line：</strong>以 3/7 为骨架，让每个和弦切换的强拍落在目标音上，避免根音堆叠。</p>
      <p><strong>2. Enclosure / 半音趋近：</strong>用「上方自然音 + 下方半音」夹击目标音；注意包围音的方向与节奏位置。</p>
      <p><strong>3. 节奏位移与呼吸：</strong>用三连音、附点、跨小节延音线制造密度对比；长句末尾留 1–2 拍空间给下一个和声。</p>
      <p class="theory-lead">当前 ${getChordDisplayName(chord)}：${escapeHtml(lv.tip)}</p>
    `;
  } else {
    els.phraseGuide.innerHTML = `
      <h4>高水准乐句写作 3 大黄金法则 ${levelBadge()}</h4>
      <p><strong>1. 锁定导向音（3 音与 7 音）：</strong>在和弦切换的第一拍优先落在目标和弦的三音或七音上，无需弹出根音即可清晰勾勒和声走向。</p>
      <p><strong>2. 包围音（Enclosure）与半音趋近：</strong>在进入强拍目标音之前，先用「上方自然音 + 下方半音」夹击目标音，制造爵士与浪漫派特有的灵动颗粒感。</p>
      <p><strong>3. 节奏对比与留白：</strong>避免全篇等时值八分音符机械跑动；尝试用三连音（<code>/8t</code>）、附点（<code>/4.</code>）与跨小节延音线（<code>~</code>）形成呼吸对比。</p>
    `;
  }
  refreshLanguage(els.phraseGuide);
}

// 将乐句一键加载到谱例编辑器（自动填入钢琴右手 + 自动映射吉他最舒适把位 TAB）
function openPhraseInScoreEditor(phraseItem, targetMode = "piano") {
  if (!phraseItem) return;
  pushScoreUndoState();
  const events = parseRhythmicPhraseEvents(phraseItem.notes, 4);
  if (!events.length) {
    showToast("该乐句暂无可解析音符", "info");
    return;
  }

  // 1. 填入钢琴谱右手，并根据 progression 自动生成左手低音与三七音骨架
  if (els.pianoTitleInput) els.pianoTitleInput.value = phraseItem.title;
  if (els.rightHandInput) els.rightHandInput.value = phraseItem.notes;
  if (els.scoreMemoInput) {
    els.scoreMemoInput.value = `${phraseItem.style} · ${phraseItem.progression || ""} · ${phraseItem.description || ""}`.trim();
  }
  if (els.leftHandInput && !els.leftHandInput.value.trim()) {
    const measures = phraseItem.notes.split("|").map((s) => s.trim()).filter(Boolean);
    const lhAuto = measures.map((mStr) => {
      const firstEv = parseRhythmicPhraseEvents(mStr, 4)[0];
      if (!firstEv) return "C3 G3/h";
      const rootMidi = 48 + mod(firstEv.midi, 12);
      return `${midiToNoteName(rootMidi)} ${midiToNoteName(rootMidi + 7)}/h`;
    });
    els.leftHandInput.value = lhAuto.join(" | ");
  }

  // 2. 同时自动转换为吉他 TAB（寻找最舒适弦与品位）
  const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
  const capo = Number(state.tabCapo) || 0;
  const beatsNeeded = Math.max(4, events.length);
  state.tabBeats = beatsNeeded;
  state.tabGrid = createEmptyTabGrid(beatsNeeded);
  state.tabDurations = events.map((ev) => ev.durCode || "e");
  while (state.tabDurations.length < beatsNeeded) state.tabDurations.push("q");

  events.forEach((ev, colIdx) => {
    // 找最佳弦与品位（优先 0..15 品，且尽量靠近中把位 5 品）
    let bestRow = 0;
    let bestFret = 0;
    let bestCost = 999;
    for (let row = 0; row < 6; row++) {
      const openMidi = tuning.midi[5 - row] + capo;
      const fret = ev.midi - openMidi;
      if (fret >= 0 && fret <= 19) {
        const cost = Math.abs(fret - 5) + (row === 5 ? 1.5 : 0);
        if (cost < bestCost) {
          bestCost = cost;
          bestRow = row;
          bestFret = fret;
        }
      }
    }
    state.tabGrid[bestRow][colIdx] = String(bestFret);
  });
  if (els.tabTitleInput) els.tabTitleInput.value = phraseItem.title;

  setView("scores");
  renderTabEditor();
  updateTabPreview();
  renderTabStaffVisual();
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  persist();

  if (targetMode === "tab") {
    document.getElementById("tabTitleInput")?.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast(`已将「${phraseItem.title}」转换为吉他六线谱与五线谱联排`, "success");
  } else {
    document.getElementById("pianoTitleInput")?.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast(`已将「${phraseItem.title}」载入钢琴双声部工作台`, "success");
  }
}

// 从谱例编辑器将当前选中小节（或全曲）存为自定义乐句
function saveCurrentScoreMeasureAsPhrase(sourceType = "piano") {
  const mFilter = state.scoreMeasureFilter || "all";
  let notesStr = "";
  let title = "";
  let style = sourceType === "tab" ? "爵士吉他" : "古典钢琴";

  if (sourceType === "piano") {
    const rawMeasures = (els.rightHandInput?.value || "").split("|").map((s) => s.trim()).filter(Boolean);
    if (!rawMeasures.length) {
      showToast("右手声部为空，请先输入或插入音符", "info");
      return;
    }
    if (mFilter !== "all" && rawMeasures[Number(mFilter)]) {
      notesStr = rawMeasures[Number(mFilter)];
      title = `${els.pianoTitleInput?.value.trim() || "钢琴片段"} (第 ${Number(mFilter) + 1} 小节)`;
    } else {
      notesStr = rawMeasures.join(" | ");
      title = `${els.pianoTitleInput?.value.trim() || "钢琴原创乐句"}`;
    }
  } else {
    const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
    const capo = Number(state.tabCapo) || 0;
    const bpmCount = getBeatsPerMeasure();
    const totalMeasures = Math.max(1, Math.ceil(state.tabBeats / bpmCount));
    const targetMeasures = mFilter !== "all" ? [Number(mFilter)] : Array.from({ length: totalMeasures }, (_, i) => i);
    const measureStrings = [];
    targetMeasures.forEach((m) => {
      const startCol = m * bpmCount;
      const endCol = Math.min(state.tabBeats, startCol + bpmCount);
      const colTokens = [];
      for (let col = startCol; col < endCol; col++) {
        const dur = state.tabDurations[col] || "q";
        for (let row = 0; row < 6; row++) {
          const parsed = parseTabCellToken(state.tabGrid[row]?.[col]);
          if (parsed && !parsed.muted) {
            const midi = tuning.midi[5 - row] + capo + parsed.fret;
            colTokens.push(`${midiToNoteName(midi)}/${dur}`);
            break; // 取旋律最高音
          }
        }
      }
      if (colTokens.length) measureStrings.push(colTokens.join(" "));
    });
    if (!measureStrings.length) {
      showToast("当前吉他谱小节内暂无有效音符", "info");
      return;
    }
    notesStr = measureStrings.join(" | ");
    title = `${els.tabTitleInput?.value.trim() || "吉他 TAB 乐句"}${mFilter !== "all" ? ` (M${Number(mFilter) + 1})` : ""}`;
  }

  const newPhrase = {
    id: `custom-${Date.now()}`,
    title,
    style,
    difficulty: "进阶",
    tags: ["谱例提取"],
    progression: `${state.scoreKeySig || "C"} 调 · ${state.scoreTimeSig || "4/4"}`,
    notes: notesStr,
    description: `从谱例编辑器提取（速度 ${state.scoreBpm || 100} BPM）`,
  };
  state.customPhrases.unshift(newPhrase);
  renderCustomPhrases();
  persist();
  showToast(`已存至乐句工坊：「${title}」`, "success");
}

/* ============================================================================
   3. 吉他复合技法解析器与排版级五线谱 (Engraving-Grade Staff) 渲染引擎
   ============================================================================ */

// 支持复合吉他技法：5h7p5, 7b9r7, 5/7\5, 5m (PM), 7t12 (Tap), g5h7 (Grace), 12~, 12◇, x
parseTabCellToken = function (raw) {
  const text = String(raw ?? "").trim();
  if (!text) return null;
  if (text.toLowerCase() === "x") {
    return { muted: true, fret: 0, secondaryFret: null, frets: [0], techs: ["x"], tech: "x", raw: "x" };
  }
  let working = text;
  const grace = /^g/i.test(working);
  if (grace) working = working.slice(1);
  const palmMute = /m$/i.test(working) || /^pm/i.test(working);
  working = working.replace(/^pm/i, "").replace(/m$/i, "");
  const vibrato = working.includes("~");
  const harmonic = working.includes("◇") || /^<\d+>$/.test(working);
  working = working.replace(/[~◇<>]/g, "");

  // 提取所有数字品位与中间的技法字母 (h, p, b, r, /, \, t)
  const frets = [];
  const techs = [];
  const regex = /(\d{1,2})([hpbr\/\\t])?/gi;
  let m;
  while ((m = regex.exec(working)) !== null) {
    frets.push(Number(m[1]));
    if (m[2]) techs.push(m[2].toLowerCase());
  }
  if (!frets.length) return null;
  if (palmMute) techs.push("PM");
  if (vibrato) techs.push("~");
  if (harmonic) techs.push("◇");
  if (grace) techs.unshift("g");

  return {
    muted: false,
    fret: frets[0],
    secondaryFret: frets.length > 1 ? frets[1] : null,
    tertiaryFret: frets.length > 2 ? frets[2] : null,
    frets,
    techs,
    tech: techs[0] || "",
    palmMute,
    vibrato,
    harmonic,
    grace,
    raw: text,
  };
}

// 排版级核心算法 1：计算同拍多声部/和弦音符簇的符干方向、二度音程错位与临时记号分列
function computeEngravedChordLayout(midis, clef, bottomY, lineGap = 10, forceStemUp = null) {
  const sorted = [...new Set(midis)].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const coords = sorted.map((midi) => {
    const c = midiToStaffCoord(midi, clef);
    return {
      midi,
      ...c,
      cy: staffStepToY(c.stepsFromBottomLine, bottomY, lineGap),
      headOffsetX: 0,
      accCol: 0,
    };
  });

  // 第三线（stepsFromBottomLine === 4）规则：
  // 距离第三线最远的音决定符干方向，或在第三线及以上朝下(false)，以下朝上(true)
  const minStep = coords[0].stepsFromBottomLine;
  const maxStep = coords[coords.length - 1].stepsFromBottomLine;
  const avgStep = coords.reduce((acc, c) => acc + c.stepsFromBottomLine, 0) / coords.length;
  const stemUp = forceStemUp !== null
    ? forceStemUp
    : Math.abs(maxStep - 4) > Math.abs(minStep - 4)
      ? maxStep < 4
      : avgStep < 4;

  // 二度音程碰撞检测与错位：若相邻音级差 <= 1，将高音向符干另一侧错开 12.5px
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    if (Math.abs(curr.stepsFromBottomLine - prev.stepsFromBottomLine) <= 1 && prev.headOffsetX === 0) {
      curr.headOffsetX = stemUp ? 12.5 : -12.5;
    }
  }

  // 临时记号碰撞避让：相邻三度内的升降号自动排成第 0、1 列
  let accCounter = 0;
  for (let i = coords.length - 1; i >= 0; i--) {
    if (coords[i].alter !== 0) {
      coords[i].accCol = accCounter % 2;
      accCounter += 1;
    }
  }

  const topY = coords[coords.length - 1].cy;
  const bottomNoteY = coords[0].cy;
  const stemXOffset = stemUp ? 6.2 : -6.2;
  const defaultStemTipY = stemUp ? topY - 28 : bottomNoteY + 28;

  return {
    coords,
    stemUp,
    topY,
    bottomNoteY,
    stemXOffset,
    defaultStemTipY,
  };
}

// 渲染单个音符头（不含符尾，供连体符杠与独立音符共用）
function renderEngravedNoteHeadOnly(cx, cy, durationCode = "q", color = "#818cf8") {
  const isHollow = durationCode === "w" || durationCode === "h" || durationCode === "hd";
  const spec = DURATION_SPECS[durationCode] || DURATION_SPECS.q;
  let svg = `<ellipse cx="${cx}" cy="${cy}" rx="6.6" ry="4.7" transform="rotate(-18 ${cx} ${cy})" fill="${isHollow ? "none" : color}" stroke="${color}" stroke-width="2" />`;
  if (spec.dot) {
    svg += `<circle cx="${cx + 11}" cy="${cy - 2.5}" r="2.1" fill="${color}" />`;
  }
  if (spec.doubleDot) {
    svg += `<circle cx="${cx + 16}" cy="${cy - 2.5}" r="2.1" fill="${color}" />`;
  }
  return svg;
}

// 排版级核心算法 2：对一个小节内的音符事件序列进行自动符杠分组（Beaming）与渲染
// events: [{ cx, midis, dur, dynamic, pedal, finger, tieNext, slurNext, techLabel, muted }]
function renderEngravedMeasureEventsSvg(events, clef, bottomY, lineGap, color = "#818cf8") {
  let svg = "";
  const layouts = events.map((ev) => {
    if (!ev.midis || !ev.midis.length) return null;
    return computeEngravedChordLayout(ev.midis, clef, bottomY, lineGap, ev.forceStemUp ?? null);
  });

  // 识别可连体符杠的组（连续 2~4 个 beamLevel >= 1 的音符）
  const beamGroups = [];
  let currentGroup = [];
  events.forEach((ev, idx) => {
    const spec = DURATION_SPECS[ev.dur] || DURATION_SPECS.q;
    if (layouts[idx] && !ev.muted && spec.beamLevel >= 1) {
      currentGroup.push(idx);
      if (currentGroup.length === 4) {
        beamGroups.push([...currentGroup]);
        currentGroup = [];
      }
    } else {
      if (currentGroup.length >= 2) beamGroups.push([...currentGroup]);
      currentGroup = [];
    }
  });
  if (currentGroup.length >= 2) beamGroups.push([...currentGroup]);

  const beamedIndices = new Set(beamGroups.flat());

  // 1. 渲染连体符杠组 (Beamed Groups)
  beamGroups.forEach((group) => {
    const firstIdx = group[0];
    const lastIdx = group[group.length - 1];
    // 组内统一符干方向
    const avgStepAll = group.reduce((acc, idx) => {
      const l = layouts[idx];
      const s = l.coords.reduce((a, c) => a + c.stepsFromBottomLine, 0) / l.coords.length;
      return acc + s;
    }, 0) / group.length;
    const groupStemUp = avgStepAll < 4;

    // 重新按统一符干方向计算组内各拍布局
    group.forEach((idx) => {
      layouts[idx] = computeEngravedChordLayout(events[idx].midis, clef, bottomY, lineGap, groupStemUp);
    });

    const firstLayout = layouts[firstIdx];
    const lastLayout = layouts[lastIdx];
    const x1 = events[firstIdx].cx + firstLayout.stemXOffset;
    const x2 = events[lastIdx].cx + lastLayout.stemXOffset;
    let y1 = firstLayout.defaultStemTipY;
    let y2 = lastLayout.defaultStemTipY;

    // 限制符杠斜率在排版美学范围 [-0.25, 0.25]
    const dx = Math.max(1, x2 - x1);
    const maxDy = Math.min(14, dx * 0.22);
    if (Math.abs(y2 - y1) > maxDy) {
      const midY = (y1 + y2) / 2;
      y1 = midY - Math.sign(y2 - y1) * (maxDy / 2);
      y2 = midY + Math.sign(y2 - y1) * (maxDy / 2);
    }
    // 确保符杠不会切进中间较高的音符头
    group.forEach((idx) => {
      const t = (events[idx].cx + layouts[idx].stemXOffset - x1) / dx;
      const beamYAtNode = y1 + t * (y2 - y1);
      if (groupStemUp) {
        const neededY = layouts[idx].topY - 22;
        if (beamYAtNode > neededY) {
          const shift = beamYAtNode - neededY;
          y1 -= shift;
          y2 -= shift;
        }
      } else {
        const neededY = layouts[idx].bottomNoteY + 22;
        if (beamYAtNode < neededY) {
          const shift = neededY - beamYAtNode;
          y1 += shift;
          y2 += shift;
        }
      }
    });

    // 绘制组内每个音符的音符头、加线、升降号与连接至主符杠的符干
    group.forEach((idx) => {
      const ev = events[idx];
      const layout = layouts[idx];
      const stemX = ev.cx + layout.stemXOffset;
      const t = (stemX - x1) / dx;
      const beamY = y1 + t * (y2 - y1);
      const stemStartY = groupStemUp ? layout.bottomNoteY : layout.topY;

      svg += `<line x1="${stemX}" y1="${stemStartY}" x2="${stemX}" y2="${beamY}" stroke="${color}" stroke-width="1.8" />`;
      layout.coords.forEach((c) => {
        const hx = ev.cx + c.headOffsetX;
        const acc = c.alter === 1 ? "♯" : c.alter === -1 ? "♭" : "";
        svg += `<g class="staff-note-group" data-staff-midi="${c.midi}">`;
        svg += renderLedgerLinesSvg(c.stepsFromBottomLine, hx, bottomY, lineGap);
        if (acc) {
          svg += `<text x="${ev.cx - 15 - c.accCol * 10}" y="${c.cy + 4}" fill="#fbbf24" font-size="11.5" font-weight="800">${acc}</text>`;
        }
        svg += renderEngravedNoteHeadOnly(hx, c.cy, ev.dur, color);
        svg += `</g>`;
      });
    });

    // 主符杠 (Primary 8th Beam)
    const beamThickness = groupStemUp ? 4.2 : -4.2;
    svg += `<polygon points="${x1},${y1} ${x2},${y2} ${x2},${y2 + beamThickness} ${x1},${y1 + beamThickness}" fill="${color}" />`;

    // 副符杠 (Secondary 16th Beam)
    const secondaryOffset = groupStemUp ? 6.8 : -6.8;
    for (let g = 0; g < group.length - 1; g++) {
      const idxA = group[g];
      const idxB = group[g + 1];
      const specA = DURATION_SPECS[events[idxA].dur] || DURATION_SPECS.e;
      const specB = DURATION_SPECS[events[idxB].dur] || DURATION_SPECS.e;
      if (specA.beamLevel >= 2 && specB.beamLevel >= 2) {
        const sx1 = events[idxA].cx + layouts[idxA].stemXOffset;
        const sx2 = events[idxB].cx + layouts[idxB].stemXOffset;
        const sy1 = y1 + ((sx1 - x1) / dx) * (y2 - y1) + secondaryOffset;
        const sy2 = y1 + ((sx2 - x1) / dx) * (y2 - y1) + secondaryOffset;
        svg += `<polygon points="${sx1},${sy1} ${sx2},${sy2} ${sx2},${sy2 + beamThickness * 0.85} ${sx1},${sy1 + beamThickness * 0.85}" fill="${color}" />`;
      } else if (specB.beamLevel >= 2 && g === group.length - 2) {
        // 附点八分 + 十六分 (ed + s) 的尾端短符杠
        const sx2 = events[idxB].cx + layouts[idxB].stemXOffset;
        const sx1 = sx2 - 11;
        const sy2 = y1 + ((sx2 - x1) / dx) * (y2 - y1) + secondaryOffset;
        const sy1 = y1 + ((sx1 - x1) / dx) * (y2 - y1) + secondaryOffset;
        svg += `<polygon points="${sx1},${sy1} ${sx2},${sy2} ${sx2},${sy2 + beamThickness * 0.85} ${sx1},${sy1 + beamThickness * 0.85}" fill="${color}" />`;
      }
    }

    // 三连音括弧标记 ┌ 3 ┐
    if (group.some((idx) => DURATION_SPECS[events[idx].dur]?.triplet)) {
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2 + (groupStemUp ? -8 : 14);
      svg += `<text x="${midX}" y="${midY}" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="900" font-style="italic">3</text>`;
    }
  });

  // 2. 渲染未分组的独立音符 / 休止符
  events.forEach((ev, idx) => {
    const layout = layouts[idx];
    if (!layout) {
      svg += `<text x="${ev.cx}" y="${staffStepToY(4, bottomY, lineGap) + 4}" text-anchor="middle" fill="#64748b" font-size="14">𝄽</text>`;
      return;
    }
    if (ev.muted) {
      const cy = layout.coords[0].cy;
      svg += `<text x="${ev.cx}" y="${cy + 4}" text-anchor="middle" fill="#fb7185" font-size="13" font-weight="900">✕</text>`;
      return;
    }
    if (!beamedIndices.has(idx)) {
      const spec = DURATION_SPECS[ev.dur] || DURATION_SPECS.q;
      const hasStem = ev.dur !== "w";
      const stemX = ev.cx + layout.stemXOffset;
      const stemStartY = layout.stemUp ? layout.bottomNoteY : layout.topY;
      const stemTipY = layout.defaultStemTipY;
      if (hasStem) {
        svg += `<line x1="${stemX}" y1="${stemStartY}" x2="${stemX}" y2="${stemTipY}" stroke="${color}" stroke-width="1.8" />`;
      }
      if (spec.beamLevel >= 1) {
        const flagDir = layout.stemUp ? 1 : -1;
        svg += `<path d="M ${stemX} ${stemTipY} c 6 ${4 * flagDir}, 11 ${9 * flagDir}, 8 ${17 * flagDir}" fill="none" stroke="${color}" stroke-width="1.9" />`;
      }
      if (spec.beamLevel >= 2) {
        const flagDir = layout.stemUp ? 1 : -1;
        svg += `<path d="M ${stemX} ${stemTipY + 6 * flagDir} c 6 ${4 * flagDir}, 11 ${9 * flagDir}, 8 ${17 * flagDir}" fill="none" stroke="${color}" stroke-width="1.9" />`;
      }
      if (spec.triplet) {
        svg += `<text x="${ev.cx}" y="${stemTipY + (layout.stemUp ? -6 : 12)}" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="900" font-style="italic">3</text>`;
      }
      layout.coords.forEach((c) => {
        const hx = ev.cx + c.headOffsetX;
        const acc = c.alter === 1 ? "♯" : c.alter === -1 ? "♭" : "";
        svg += `<g class="staff-note-group" data-staff-midi="${c.midi}">`;
        svg += renderLedgerLinesSvg(c.stepsFromBottomLine, hx, bottomY, lineGap);
        if (acc) {
          svg += `<text x="${ev.cx - 15 - c.accCol * 10}" y="${c.cy + 4}" fill="#fbbf24" font-size="11.5" font-weight="800">${acc}</text>`;
        }
        svg += renderEngravedNoteHeadOnly(hx, c.cy, ev.dur, color);
        svg += `</g>`;
      });
    }

    // 3. 渲染同音连音线 (Tie) 与圆滑线/技法弧线 (Slur)
    if (idx < events.length - 1 && layouts[idx + 1]) {
      const nextEv = events[idx + 1];
      const nextLayout = layouts[idx + 1];
      const hasSamePitch = ev.midis.some((m) => nextEv.midis.includes(m));
      if (ev.tieNext || hasSamePitch || ev.slurNext) {
        const isUpArc = !layout.stemUp;
        const yStart = isUpArc ? layout.topY - 7 : layout.bottomNoteY + 7;
        const yEnd = isUpArc ? nextLayout.topY - 7 : nextLayout.bottomNoteY + 7;
        const ctrlY = (yStart + yEnd) / 2 + (isUpArc ? -12 : 12);
        const xStart = ev.cx + 5;
        const xEnd = nextEv.cx - 5;
        svg += `<path d="M ${xStart} ${yStart} Q ${(xStart + xEnd) / 2} ${ctrlY} ${xEnd} ${yEnd}" fill="none" stroke="${ev.slurNext ? "#fbbf24" : color}" stroke-width="1.7" opacity="0.9" />`;
      }
    }

    // 4. 渲染力度记号 (Dynamics: pp, p, mp, mf, f, ff, cresc., dim.)、延音踏板 (Ped. / *)、指法 (1-5 / p i m a)
    if (ev.dynamic) {
      svg += `<text x="${ev.cx - 6}" y="${bottomY + 20}" fill="#f59e0b" font-family="Georgia, 'Times New Roman', serif" font-size="12.5" font-weight="900" font-style="italic">${escapeHtml(ev.dynamic)}</text>`;
      if (ev.dynamic === "cresc." || ev.dynamic === "<") {
        svg += `<polyline points="${ev.cx + 28},${bottomY + 16} ${ev.cx + 58},${bottomY + 12} ${ev.cx + 28},${bottomY + 16} ${ev.cx + 58},${bottomY + 20}" fill="none" stroke="#f59e0b" stroke-width="1.4" />`;
      } else if (ev.dynamic === "dim." || ev.dynamic === ">") {
        svg += `<polyline points="${ev.cx + 28},${bottomY + 12} ${ev.cx + 58},${bottomY + 16} ${ev.cx + 28},${bottomY + 20} ${ev.cx + 58},${bottomY + 16}" fill="none" stroke="#f59e0b" stroke-width="1.4" />`;
      }
    }
    if (ev.pedal) {
      const pedLabel = ev.pedal === "*" ? "✶" : "𝆮 Ped.";
      svg += `<text x="${ev.cx - 8}" y="${bottomY + 32}" fill="#38bdf8" font-family="Georgia, serif" font-size="11" font-weight="800" font-style="italic">${pedLabel}</text>`;
    }
    if (ev.finger) {
      svg += `<text x="${ev.cx}" y="${layout.topY - 12}" text-anchor="middle" fill="#a5b4fc" font-size="10" font-weight="800">${escapeHtml(ev.finger)}</text>`;
    }
    if (ev.techLabel) {
      svg += `<text x="${ev.cx}" y="${layout.topY - 21}" text-anchor="middle" fill="#fbbf24" font-size="9.5" font-weight="900">${escapeHtml(ev.techLabel)}</text>`;
    }
  });

  return svg;
}

// 渲染五线谱调号升降号
function renderKeySignatureSvg(keySigCode, startX, bottomY, lineGap = 10, clef = "treble") {
  const spec = KEY_SIGNATURE_SPECS[keySigCode] || KEY_SIGNATURE_SPECS.C;
  // 高音谱表升号位置 (F5, C5, G5, D5, A4, E5) 对应 stepsFromBottomLine
  const sharpStepsTreble = [8, 5, 9, 6, 3, 7];
  const flatStepsTreble = [4, 7, 3, 6, 2, 5];
  const shift = clef === "bass" ? -2 : 0;
  let svg = "";
  if (spec.fifths > 0) {
    for (let i = 0; i < spec.fifths; i++) {
      const y = staffStepToY(sharpStepsTreble[i] + shift, bottomY, lineGap);
      svg += `<text x="${startX + i * 8}" y="${y + 4}" fill="#fbbf24" font-size="12" font-weight="800">♯</text>`;
    }
  } else if (spec.fifths < 0) {
    for (let i = 0; i < Math.abs(spec.fifths); i++) {
      const y = staffStepToY(flatStepsTreble[i] + shift, bottomY, lineGap);
      svg += `<text x="${startX + i * 8}" y="${y + 4}" fill="#fbbf24" font-size="12" font-weight="800">♭</text>`;
    }
  }
  return svg;
}

// 吉他五线谱 + 六线谱 TAB 上下严格对齐联排总谱（高音移调谱号 𝄞₈ + 6 线 TAB + 技法弧线 + 指法 p i m a）
renderTabStaffVisual = function () {
  const wrap = document.getElementById("tabStaffVisual");
  if (!wrap) return;
  const tuning = GUITAR_TUNINGS[state.tabTuning || "standard"] || GUITAR_TUNINGS.standard;
  const capo = Number(state.tabCapo) || 0;
  const beats = state.tabBeats;
  const bpmCount = getBeatsPerMeasure();
  const durations = normalizeTabDurations(state.tabDurations, beats);
  const colWidth = 58;
  const startX = 122;
  const width = Math.max(700, startX + beats * colWidth + 56);

  // 上方高音移调五线谱 (𝄞₈) 与下方六线谱 (TAB) 纵坐标
  const staffBottomY = 98;
  const staffLineGap = 10;
  const tabTopY = 142;
  const tabLineGap = 11;
  const tabBottomY = tabTopY + 5 * tabLineGap;

  const staffLines = [0, 2, 4, 6, 8].map((s) => {
    const y = staffStepToY(s, staffBottomY, staffLineGap);
    return `<line x1="24" y1="${y}" x2="${width - 24}" y2="${y}" stroke="rgba(148,163,184,0.38)" stroke-width="1.2" />`;
  }).join("");

  const tabLines = [0, 1, 2, 3, 4, 5].map((r) => {
    const y = tabTopY + r * tabLineGap;
    return `<line x1="24" y1="${y}" x2="${width - 24}" y2="${y}" stroke="rgba(148,163,184,0.32)" stroke-width="1.1" />`;
  }).join("");

  const [sigNum, sigDen] = (state.scoreTimeSig || "4/4").split("/");
  const keySpec = KEY_SIGNATURE_SPECS[state.scoreKeySig || "C"] || KEY_SIGNATURE_SPECS.C;
  const keySvg = renderKeySignatureSvg(state.scoreKeySig || "C", 54, staffBottomY, staffLineGap, "treble");
  const keyOffset = Math.abs(keySpec.fifths) * 8;

  const pimaMap = ["a", "m", "i", "p", "p", "p"]; // 右手古典/指弹默认指法提示
  let allMeasuresStaffSvg = "";
  let tabNumbersSvg = "";

  const totalMeasures = Math.max(1, Math.ceil(beats / bpmCount));
  for (let m = 0; m < totalMeasures; m++) {
    const startCol = m * bpmCount;
    const endCol = Math.min(beats, startCol + bpmCount);
    const barX = startX + startCol * colWidth - colWidth / 2;

    if (m > 0) {
      // 贯穿五线谱与六线谱的联合小节线
      allMeasuresStaffSvg += `<line x1="${barX}" y1="${staffStepToY(8, staffBottomY, staffLineGap)}" x2="${barX}" y2="${tabBottomY}" stroke="rgba(148,163,184,0.62)" stroke-width="1.5" />`;
    }
    allMeasuresStaffSvg += `<text x="${(m === 0 ? startX - 18 : barX + 5)}" y="22" fill="#94a3b8" font-size="10" font-weight="800">M${m + 1}</text>`;

    const measureEvents = [];
    for (let col = startCol; col < endCol; col++) {
      const cx = startX + col * colWidth;
      const dur = durations[col] || "q";
      const activeTokens = [];
      for (let row = 0; row < 6; row++) {
        const parsed = parseTabCellToken(state.tabGrid[row]?.[col]);
        if (!parsed) continue;
        const openMidi = tuning.midi[5 - row] + capo;
        const midi = openMidi + parsed.fret;
        activeTokens.push({ row, parsed, midi });
      }

      if (!activeTokens.length) {
        measureEvents.push({ cx, midis: [], dur });
        continue;
      }

      // 吉他五线谱使用高八度移调记谱 (𝄞₈：记谱比实际音响高一个八度，即 midi + 12)
      const displayMidis = activeTokens.filter((t) => !t.parsed.muted).map((t) => t.midi + 12);
      const anyMuted = activeTokens.some((t) => t.parsed.muted) && !displayMidis.length;
      const topToken = activeTokens[0];
      const pima = pimaMap[topToken.row] || "i";
      const techBadges = activeTokens
        .map((t) => (t.parsed.techs.length ? t.parsed.raw : ""))
        .filter(Boolean)
        .join(" ");

      measureEvents.push({
        cx,
        midis: displayMidis,
        dur,
        muted: anyMuted,
        finger: pima,
        techLabel: techBadges,
        slurNext: activeTokens.some((t) => /[hpb\/\\]/i.test(t.parsed.tech)),
        dynamic: col === 0 ? "mf" : "",
      });

      // 在下方六线谱严格同一 X 坐标绘制品位数字与技法弧线
      activeTokens.forEach((item) => {
        const ty = tabTopY + item.row * tabLineGap;
        const label = item.parsed.muted ? "✕" : item.parsed.raw;
        const badgeWidth = Math.max(14, label.length * 7.5);
        tabNumbersSvg += `
          <g class="staff-note-group" data-staff-midi="${item.midi}">
            <rect x="${cx - badgeWidth / 2}" y="${ty - 6.5}" width="${badgeWidth}" height="13" rx="3" fill="#0f172a" opacity="0.88" />
            <text x="${cx}" y="${ty + 3.8}" text-anchor="middle" fill="${item.parsed.tech ? "#fbbf24" : "#e2e8f0"}" font-size="10.5" font-weight="800">${escapeHtml(label)}</text>
          </g>
        `;
        // 若含复合技法 (如 5h7, 7b9, 5/7)，在六线谱上方绘制圆滑技法弧线
        if (item.parsed.secondaryFret !== null) {
          const arcLabel = item.parsed.tech.toUpperCase();
          tabNumbersSvg += `<path d="M ${cx - 8} ${ty - 8} Q ${cx} ${ty - 17} ${cx + 10} ${ty - 8}" fill="none" stroke="#f59e0b" stroke-width="1.4" />`;
          tabNumbersSvg += `<text x="${cx + 1}" y="${ty - 14}" text-anchor="middle" fill="#fbbf24" font-size="8.5" font-weight="900">${escapeHtml(arcLabel)}</text>`;
        }
      });
    }

    allMeasuresStaffSvg += renderEngravedMeasureEventsSvg(measureEvents, "treble", staffBottomY, staffLineGap, "#818cf8");
  }

  const repeatLeft = state.scoreRepeat === "repeat" ? `<text x="${startX - 26}" y="${staffBottomY - 12}" fill="#f59e0b" font-size="22" font-weight="900">𝄆</text>` : "";
  const repeatRight = state.scoreRepeat === "repeat" ? `<text x="${width - 38}" y="${staffBottomY - 12}" fill="#f59e0b" font-size="22" font-weight="900">𝄇</text>` : "";

  wrap.innerHTML = `
    <div class="staff-card-header">
      <div>
        <strong>${isEnglish() ? `Guitar engraving staff (𝄞₈) + TAB, vertically aligned (${tuning.label}${capo ? ` · Capo ${capo}` : ""})` : `吉他排版级五线谱 (𝄞₈) + 六线谱 (TAB) 垂直对齐总谱（${tuning.label}${capo ? ` · Capo ${capo}` : ""}）`}</strong>
        <span>${isEnglish() ? "Automatic beaming · third-line stem rules · second-interval displacement · technique slurs and p/i/m/a fingering" : "自动连体符杠 (Beaming) · 第三线符干规则 · 二度防重叠 · 技法圆滑线与 p/i/m/a 右手指法"}</span>
      </div>
      <span>拍号 ${state.scoreTimeSig} · 调号 ${state.scoreKeySig} · ${state.scoreBpm} BPM</span>
    </div>
    <div class="staff-svg-wrap">
      <svg class="staff-svg" viewBox="0 0 ${width} ${tabBottomY + 24}" aria-label="吉他五线谱与六线谱对齐联排总谱">
        <line x1="24" y1="${staffStepToY(8, staffBottomY, staffLineGap)}" x2="24" y2="${tabBottomY}" stroke="#818cf8" stroke-width="3" />
        ${staffLines}
        ${tabLines}
        <text x="29" y="${staffBottomY - 6}" fill="#818cf8" font-size="38" font-family="serif">𝄞</text>
        <text x="38" y="${staffBottomY + 8}" fill="#818cf8" font-size="11" font-weight="900" font-style="italic">8</text>
        <text x="30" y="${tabTopY + 18}" fill="#f59e0b" font-size="11.5" font-weight="900">T</text>
        <text x="30" y="${tabTopY + 31}" fill="#f59e0b" font-size="11.5" font-weight="900">A</text>
        <text x="30" y="${tabTopY + 44}" fill="#f59e0b" font-size="11.5" font-weight="900">B</text>
        ${keySvg}
        <text x="${68 + keyOffset}" y="${staffBottomY - 22}" fill="#cbd5e1" font-size="15" font-weight="900">${sigNum}</text>
        <text x="${68 + keyOffset}" y="${staffBottomY - 4}" fill="#cbd5e1" font-size="15" font-weight="900">${sigDen}</text>
        ${repeatLeft}
        ${allMeasuresStaffSvg}
        ${tabNumbersSvg}
        ${repeatRight}
        <line x1="${width - 24}" y1="${staffStepToY(8, staffBottomY, staffLineGap)}" x2="${width - 24}" y2="${tabBottomY}" stroke="rgba(148,163,184,0.88)" stroke-width="2.6" />
      </svg>
    </div>
  `;
}

// 升级钢琴双声部文本解析：支持数字/字母时值（/8, /4, /2, /8t, /e, /q）、连音线(~)、指法((1)-(5))、力度(pp-ff, cresc., dim.)、踏板(Ped., *)
parsePianoHandMeasures = function (text, fallbackOctave = 4) {
  const rawMeasures = String(text || "")
    .split("|")
    .map((m) => m.trim())
    .filter(Boolean);
  if (!rawMeasures.length) return [];

  return rawMeasures.map((measureStr) => {
    const hasComma = measureStr.includes(",");
    const rawGroups = hasComma
      ? measureStr.split(",").map((g) => g.trim()).filter(Boolean)
      : [measureStr];

    const events = [];
    rawGroups.forEach((groupStr) => {
      const tokens = groupStr.split(/\s+/).filter(Boolean);
      // 检查是否整个 group 是一串带独立时值的单音跑动（如 "E4/8 G4/8 B4/8 D5/8"）
      const noteTokensWithExplicitDur = tokens.filter((t) => t.includes("/") && parseNoteToken(t.split("/")[0].replace(/~|\(\d\)/g, ""), fallbackOctave) !== null);
      const isMelodicRun = !hasComma && noteTokensWithExplicitDur.length >= 2;

      if (isMelodicRun) {
        let pendingDyn = "";
        let pendingPed = "";
        tokens.forEach((tok) => {
          if (/^(pp|p|mp|mf|f|ff|cresc\.|dim\.|<|>)$/i.test(tok)) {
            pendingDyn = tok;
            return;
          }
          if (/^(Ped\.|\*)$/i.test(tok)) {
            pendingPed = tok;
            return;
          }
          let working = tok;
          const tieNext = working.includes("~");
          working = working.replace(/~/g, "");
          const fingerMatch = working.match(/\((\d)\)/);
          const finger = fingerMatch ? fingerMatch[1] : "";
          working = working.replace(/\(\d\)/g, "");
          const [notePart, durPart] = working.split("/");
          const dur = resolveDurationCode(durPart, "e");
          const m = parseNoteToken(notePart, fallbackOctave);
          if (m !== null) {
            events.push({
              midis: [m],
              dur,
              tieNext,
              finger,
              dynamic: pendingDyn,
              pedal: pendingPed,
            });
            pendingDyn = "";
            pendingPed = "";
          }
        });
      } else {
        let dur = "h";
        const midis = [];
        let dynamic = "";
        let pedal = "";
        let finger = "";
        let tieNext = false;

        tokens.forEach((tok) => {
          if (/^(pp|p|mp|mf|f|ff|cresc\.|dim\.|<|>)$/i.test(tok)) {
            dynamic = tok;
            return;
          }
          if (/^(Ped\.|\*)$/i.test(tok)) {
            pedal = tok;
            return;
          }
          let working = tok;
          if (working.includes("~")) {
            tieNext = true;
            working = working.replace(/~/g, "");
          }
          const fingerMatch = working.match(/\((\d)\)/);
          if (fingerMatch) {
            finger = fingerMatch[1];
            working = working.replace(/\(\d\)/g, "");
          }
          const [notePart, durPart] = working.split("/");
          if (durPart) dur = resolveDurationCode(durPart, dur);
          const m = parseNoteToken(notePart, fallbackOctave);
          if (m !== null) midis.push(m);
        });
        if (midis.length) {
          events.push({ midis, dur, dynamic, pedal, finger, tieNext });
        }
      }
    });
    return events;
  });
}

// 渲染排版级钢琴高低音大谱表 (Grand Staff) + 深度交互钢琴卷帘窗 (Piano Roll)
renderPianoStaffAndRoll = function () {
  const staffContainer = document.getElementById("pianoStaffVisual");
  const rollContainer = document.getElementById("pianoRollVisual");
  if (!staffContainer || !rollContainer) return;

  const rhMeasures = parsePianoHandMeasures(els.rightHandInput?.value || "", 4);
  const lhMeasures = parsePianoHandMeasures(els.leftHandInput?.value || "", 3);
  const measureCount = Math.max(1, rhMeasures.length, lhMeasures.length);
  const measureWidth = 178;
  const startX = 118;
  const width = Math.max(700, startX + measureCount * measureWidth + 54);
  const trebleBottomY = 98;
  const bassBottomY = 198;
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
  const keySpec = KEY_SIGNATURE_SPECS[state.scoreKeySig || "C"] || KEY_SIGNATURE_SPECS.C;
  const keyOffset = Math.abs(keySpec.fifths) * 8;
  const trebleKeySvg = renderKeySignatureSvg(state.scoreKeySig || "C", 58, trebleBottomY, lineGap, "treble");
  const bassKeySvg = renderKeySignatureSvg(state.scoreKeySig || "C", 58, bassBottomY, lineGap, "bass");

  let staffEventsSvg = "";
  for (let m = 0; m < measureCount; m++) {
    const mStartX = startX + m * measureWidth;
    if (m > 0) {
      staffEventsSvg += `<line x1="${mStartX - 18}" y1="${staffStepToY(8, trebleBottomY, lineGap)}" x2="${mStartX - 18}" y2="${bassBottomY}" stroke="rgba(148,163,184,0.62)" stroke-width="1.5" />`;
    }
    staffEventsSvg += `<text x="${mStartX - 12}" y="22" fill="#94a3b8" font-size="10" font-weight="800">M${m + 1}</text>`;

    const rhEvents = (rhMeasures[m] || []).map((ev, idx, arr) => ({
      ...ev,
      cx: mStartX + idx * Math.floor((measureWidth - 36) / Math.max(1, arr.length)),
    }));
    const lhEvents = (lhMeasures[m] || []).map((ev, idx, arr) => ({
      ...ev,
      cx: mStartX + idx * Math.floor((measureWidth - 36) / Math.max(1, arr.length)),
    }));

    staffEventsSvg += renderEngravedMeasureEventsSvg(rhEvents, "treble", trebleBottomY, lineGap, "#818cf8");
    staffEventsSvg += renderEngravedMeasureEventsSvg(lhEvents, "bass", bassBottomY, lineGap, "#f59e0b");
  }

  staffContainer.innerHTML = `
    <div class="staff-card-header">
      <div>
        <strong>排版级高低音大谱表（Grand Staff · 自动符杠 Beaming / 连音线 / 力度 / 踏板 / 二度错位）</strong>
        <span>点击谱面任意音符可直接发声 · 支持数字时值 (/8 /4 /2) 与字母时值 (/e /q /h)</span>
      </div>
      <span>${state.scoreTimeSig} · ${state.scoreKeySig} 调</span>
    </div>
    <div class="staff-svg-wrap">
      <svg class="staff-svg" viewBox="0 0 ${width} 242" aria-label="钢琴排版级高低音大谱表视图">
        <line x1="24" y1="${staffStepToY(8, trebleBottomY, lineGap)}" x2="24" y2="${bassBottomY}" stroke="#818cf8" stroke-width="3.2" />
        ${trebleLines}
        ${bassLines}
        <text x="30" y="${trebleBottomY - 6}" fill="#818cf8" font-size="38" font-family="serif">𝄞</text>
        <text x="30" y="${bassBottomY - 10}" fill="#f59e0b" font-size="32" font-family="serif">𝄢</text>
        ${trebleKeySvg}
        ${bassKeySvg}
        <text x="${70 + keyOffset}" y="${trebleBottomY - 22}" fill="#cbd5e1" font-size="14" font-weight="900">${sigNum}</text>
        <text x="${70 + keyOffset}" y="${trebleBottomY - 4}" fill="#cbd5e1" font-size="14" font-weight="900">${sigDen}</text>
        <text x="${70 + keyOffset}" y="${bassBottomY - 22}" fill="#cbd5e1" font-size="14" font-weight="900">${sigNum}</text>
        <text x="${70 + keyOffset}" y="${bassBottomY - 4}" fill="#cbd5e1" font-size="14" font-weight="900">${sigDen}</text>
        ${staffEventsSvg}
        <line x1="${width - 24}" y1="${staffStepToY(8, trebleBottomY, lineGap)}" x2="${width - 24}" y2="${bassBottomY}" stroke="rgba(148,163,184,0.88)" stroke-width="2.6" />
      </svg>
    </div>
  `;

  // 渲染深度交互钢琴卷帘窗（支持多选、时值切换、八度升降 +8va/-8vb、半音移调、音区切换）
  const rollCols = Math.max(4, measureCount);
  const trebleMidis = [76, 74, 72, 71, 69, 67, 65, 64, 62, 60]; // C4-E5
  const bassMidis = [59, 57, 55, 53, 52, 50, 48, 45, 43, 36];   // C2-B3
  const rollMidis = state.pianoRollRange === "treble"
    ? trebleMidis
    : state.pianoRollRange === "bass"
      ? bassMidis
      : [...trebleMidis, ...bassMidis.slice(1)];

  rollContainer.style.setProperty("--roll-cols", rollCols);

  const headerRow = `<div class="roll-pitch-label">音高 \\ 小节</div>` +
    Array.from({ length: rollCols }, (_, c) => `<div class="roll-pitch-label" style="justify-content:center;">M${c + 1}</div>`).join("");

  const gridRows = rollMidis.map((midi) => {
    const name = midiToNoteName(midi);
    const cells = Array.from({ length: rollCols }, (_, colIdx) => {
      const rhEv = (rhMeasures[colIdx] || []).find((ev) => ev.midis.includes(midi));
      const lhEv = (lhMeasures[colIdx] || []).find((ev) => ev.midis.includes(midi));
      const activeEv = rhEv || lhEv;
      const durSymbol = activeEv ? (DURATION_SPECS[activeEv.dur]?.symbol || "♩") : "";
      const cls = rhEv && lhEv ? "both-active" : rhEv ? "rh-active" : lhEv ? "lh-active" : "";
      state.pianoRollSelected = state.pianoRollSelected || new Set();
      const selCls = state.pianoRollSelected.has(`${midi}:${colIdx}`) ? "roll-selected" : "";
      return `<button type="button" class="roll-cell ${cls} ${selCls}" data-roll-midi="${midi}" data-roll-col="${colIdx}" title="${name}（M${colIdx + 1}）· 单击增删 / 按住 Shift 多选">${durSymbol}</button>`;
    }).join("");
    return `<div class="roll-pitch-label">${name}</div>${cells}`;
  }).join("");

  rollContainer.innerHTML = `
    <div class="staff-card-header">
      <div>
        <strong>互动钢琴卷帘窗（Piano Roll · 支持多选、批量八度/半音移调与时值写入）</strong>
        <span>点击网格写入当前选定时值；开启「多选模式」或按住 Shift 点击可选中多个音符批量升降八度</span>
      </div>
      <span>已选 ${(state.pianoRollSelected || new Set()).size} 个音符格</span>
    </div>
    <div class="roll-toolbar">
      <button type="button" class="chip-btn ${state.pianoRollMultiSelect ? "active" : ""}" data-roll-action="toggle-multi">🔲 多选模式 (${state.pianoRollMultiSelect ? "开启" : "关闭"})</button>
      <span class="tool-strip-label">写入时值：</span>
      ${["w", "h", "qd", "q", "e", "et", "s"].map((d) => `<button type="button" class="chip-btn ${state.pianoRollActiveDur === d ? "active" : ""}" data-roll-dur="${d}">${DURATION_SPECS[d].symbol}</button>`).join("")}
      <button type="button" class="chip-btn" data-roll-action="apply-dur" title="将所选时值应用到已选中的卷帘音符">⏱ 改选中时值</button>
      <button type="button" class="chip-btn" data-roll-action="oct-up" title="将选中（或右手全部）音符升八度">+8va 升八度</button>
      <button type="button" class="chip-btn" data-roll-action="oct-down" title="将选中（或右手全部）音符降八度">-8vb 降八度</button>
      <button type="button" class="chip-btn" data-roll-action="semi-up">+1 半音</button>
      <button type="button" class="chip-btn" data-roll-action="semi-down">-1 半音</button>
      <button type="button" class="chip-btn" data-roll-range="${state.pianoRollRange === "all" ? "treble" : state.pianoRollRange === "treble" ? "bass" : "all"}">🔍 音区：${state.pianoRollRange === "all" ? "全音域" : state.pianoRollRange === "treble" ? "仅高音区" : "仅低音区"}</button>
    </div>
    <div class="piano-roll-grid" style="--roll-cols:${rollCols}">
      ${headerRow}
      ${gridRows}
    </div>
  `;
}

// 升级钢琴卷帘点击与批量编辑
togglePianoRollCell = function (midi, colIdx, shiftKey = false) {
  const key = `${midi}:${colIdx}`;
  if (shiftKey || state.pianoRollMultiSelect) {
    if (state.pianoRollSelected.has(key)) state.pianoRollSelected.delete(key);
    else state.pianoRollSelected.add(key);
    renderPianoStaffAndRoll();
    return;
  }
  pushScoreUndoState();
  const isRightHand = midi >= 60;
  const targetInput = isRightHand ? els.rightHandInput : els.leftHandInput;
  const fallbackOctave = isRightHand ? 4 : 3;
  const rawParts = targetInput.value.trim()
    ? targetInput.value.split("|").map((s) => s.trim())
    : [];
  while (rawParts.length <= colIdx) rawParts.push("");
  const currentTokens = rawParts[colIdx].split(/\s+/).filter(Boolean);
  const durSuffix = state.pianoRollActiveDur && state.pianoRollActiveDur !== "h" ? `/${state.pianoRollActiveDur}` : "";
  const noteStr = `${midiToNoteName(midi)}${durSuffix}`;
  const existingIdx = currentTokens.findIndex((tok) => parseNoteToken(tok.split("/")[0].replace(/~|\(\d\)/g, ""), fallbackOctave) === midi);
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

function batchTransformPianoRoll(deltaSemitones = 0, newDurCode = null) {
  pushScoreUndoState();
  const hasSelection = state.pianoRollSelected.size > 0;
  const newSelected = new Set();

  const transformHandInput = (inputEl, fallbackOct) => {
    if (!inputEl || !inputEl.value.trim()) return;
    const measures = inputEl.value.split("|").map((s) => s.trim());
    const updated = measures.map((mStr, colIdx) => {
      return mStr.split(/\s+/).filter(Boolean).map((tok) => {
        if (/^(pp|p|mp|mf|f|ff|cresc\.|dim\.|Ped\.|\*|,)$/i.test(tok)) return tok;
        const [notePart, durPart] = tok.split("/");
        const cleanNote = notePart.replace(/~|\(\d\)/g, "");
        const m = parseNoteToken(cleanNote, fallbackOct);
        if (m === null) return tok;
        const selKey = `${m}:${colIdx}`;
        if (hasSelection && !state.pianoRollSelected.has(selKey)) return tok;
        const shiftedMidi = Math.max(24, Math.min(96, m + deltaSemitones));
        if (hasSelection) newSelected.add(`${shiftedMidi}:${colIdx}`);
        const finalDur = newDurCode || durPart || "";
        return `${midiToNoteName(shiftedMidi)}${finalDur ? `/${finalDur}` : ""}`;
      }).join(" ");
    });
    inputEl.value = updated.join(" | ");
  };

  transformHandInput(els.rightHandInput, 4);
  if (hasSelection) transformHandInput(els.leftHandInput, 3);
  if (hasSelection) state.pianoRollSelected = newSelected;
  renderPianoStaffAndRoll();
  renderVoiceCheck();
  persist();
}
