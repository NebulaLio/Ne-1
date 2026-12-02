/* ============================================================================
   V4 + V5 终极升级模块：
   1. 全编制西洋乐器与音乐专业术语五语词典（中/意/德/法/英 80+ 核心词条 + 原声/奏法示范试听）
   2. 吉他全调式指法（CAGED / 3NP 全调式 / 五声蓝调 5 把位 / 现代流行 Neo-Soul & Funk）
      22 组可视化指法图鉴 + 动态逐音亮灯演示 + 特征音高亮
   3. 调式大全可视化实验室（明暗光谱条 + 五维色彩条 + 互动调式琴键 + 互动指板 + Vamp 伴奏试听）
   4. ABRSM 1-8 级随堂真题演练 + 128 道全题型分类闯关题库 + 五线谱题面 + 错题复盘
   5. 全站文案精简通俗化 + 简繁切换零残余全量同步
   ============================================================================ */

state.libActiveTab = "terms";
state.termCategory = "all";
state.termSearch = "";
state.gfCategory = "caged";
state.gfPatternId = "caged-e";
state.gfLabelMode = "finger";
state.quizCategory = "all";
state.quizStreak = 0;
state.quizMistakes = [];
state.abrsmPracticeAnswers = {};

let gfAnimTimers = [];
let modeAnimTimers = [];

function clearGfAnim() {
  gfAnimTimers.forEach((t) => clearTimeout(t));
  gfAnimTimers = [];
  document.querySelectorAll(".playing-gf-node").forEach((el) => el.classList.remove("playing-gf-node"));
}

function clearModeAnim() {
  modeAnimTimers.forEach((t) => clearTimeout(t));
  modeAnimTimers = [];
  document.querySelectorAll(".playing-mode-note").forEach((el) => el.classList.remove("playing-mode-note"));
}

// ── 四：精简全站核心文案（一句话秒懂 + 核心公式 + 实战场景） ──
const CONCISE_CHORD_TEXT = {
  maj: { theory: "明亮稳定，大调收尾与主歌落点首选。", guitar: "开放把位与分解伴奏最常用。" },
  min: { theory: "柔和内省，小调主和弦或大调 ii/vi 级。", guitar: "民谣、流行与爵士小调基础。" },
  dim: { theory: "紧绷不安，常作导音和弦推向主和弦。", guitar: "适合半音经过连接。" },
  aug: { theory: "悬浮扩张，半音上行或梦幻转折常用。", guitar: "每 4 品指型完全对称重复。" },
  sus2: { theory: "拿掉三音换大二度，空灵现代、不甜腻。", guitar: "民谣指弹与后摇空弦伴奏利器。" },
  sus4: { theory: "纯四度制造悬念，极想落回大三音。", guitar: "常与大三和弦交替弹奏增加律动。" },
  "6": { theory: "大三加六度，复古温暖，可替代大七。", guitar: "爵士摇摆与 Bossa 收尾常用。" },
  "7": { theory: "含三全音张力，强烈倾向下行五度解决。", guitar: "Blues 与 ii-V-I 的推进引擎。" },
  maj7: { theory: "温柔通透，爵士、R&B 与都市流行灵魂。", guitar: "省略五音后按弦更轻松清晰。" },
  m7: { theory: "温润松弛，Neo-Soul 与爵士 ii 级核心。", guitar: "5 弦与 6 弦根音把位最实用。" },
  mMaj7: { theory: "小三配大七，悬疑电影感（007 招牌色彩）。", guitar: "常用于小调内声部半音下行线。" },
  halfDim: { theory: "小调 iiø 级标配，半忧郁半紧张的前属和弦。", guitar: "4 根邻弦紧凑按法，连接 V7alt。" },
  dim7: { theory: "全由小三度叠成，极度紧张的万能转调枢纽。", guitar: "同一指型每隔 3 品即可平移复用。" },
  "9": { theory: "属七加九音，比普通属七更饱满且富律动。", guitar: "Funk 切音与蓝调伴奏必备手型。" },
  "11": { theory: "宽广悬浮，实战中常省去三音（作 9sus4）。", guitar: "适合现代流行与融合爵士铺底。" },
  "13": { theory: "属和弦华丽顶点，保留 3、b7、13 最通透。", guitar: "省去五音与十一音，四弦把位即可。" },
  alt: { theory: "汇集 b9/#9/b5/#5 极限张力，解决感最强。", guitar: "V7alt 进入主和弦前的终极增压器。" },
  add9: { theory: "大三直接加九音（无七音），清澈青春感。", guitar: "流行分解和弦与指弹前奏高频和弦。" },
  "5": { theory: "只留根音与五音，无大小调属性，力量纯粹。", guitar: "摇滚失真节奏与重型 Riff 基石。" },
  m6: { theory: "小三加还原六度，Dorian 与小调终止标志。", guitar: "吉普赛爵士与抒情小调收尾首选。" },
  "69": { theory: "六音配九音，比大七更柔和开阔的主和弦。", guitar: "Bossa Nova 与爵士结尾常用。" },
  maj9: { theory: "大七加九音，高级感拉满的现代都会色彩。", guitar: "5 弦根音阶梯指型手感极佳。" },
  maj13: { theory: "大七叠十三音，开阔优雅的现代爵士声场。", guitar: "常配合 #11 音展现 Lydian 光泽。" },
  m9: { theory: "小七加九音，丝滑深邃，Lo-Fi 与 R&B 最爱。", guitar: "无名指小横按 3-2-1 弦即可成型。" },
  m11: { theory: "四度叠置感极强，现代模态爵士与空灵铺垫。", guitar: "按弦简单且音响宽广通透。" },
  "7sus4": { theory: "锁住属和弦三音不放，兼具推进力与开阔感。", guitar: "Herbie 式放克与日系流行招牌。" },
  "9sus4": { theory: "属九挂四（等价于 m7/5音），阳光都市感。", guitar: "City Pop 前奏与副歌转折王牌。" },
  "7b9": { theory: "古典与爵士小调属和弦，强烈的悲剧解决欲。", guitar: "高三弦实质是一个减七和弦。" },
  "7sharp9": { theory: "大三与 #9(小三) 同框摩擦，Hendrix 蓝调摇滚味。", guitar: "Funk 与 Blues-Rock 极具侵略性。" },
  "7b13": { theory: "属七配降十三（#5），准备落入小调或大七。", guitar: "指型紧凑，向主和弦三音半音解决。" },
};

CHORD_QUALITY_LIBRARY.forEach((c) => {
  if (CONCISE_CHORD_TEXT[c.id]) {
    c.theory = CONCISE_CHORD_TEXT[c.id].theory;
    c.guitar = CONCISE_CHORD_TEXT[c.id].guitar;
  }
});

// ── 分馆 A：西洋管弦/现代乐器与专业术语五语对照大词典（78 条全编制精选 + 声音示范） ──
const WESTERN_TERMS_LIBRARY = [
  // 1. 木管乐器与技法 (Woodwinds)
  { cat: "木管乐器", zh: "短笛", it: "Ottavino / Flauto piccolo", de: "Piccoloflöte / Kleine Flöte", fr: "Petite flûte / Piccolo", en: "Piccolo", demo: "piccolo", desc: "木管最高音乐器，实际音高比记谱高八度，高音区清脆穿透全场。" },
  { cat: "木管乐器", zh: "长笛", it: "Flauto (Fl.)", de: "Querflöte / Große Flöte", fr: "Flûte traversière", en: "Flute", demo: "flute", desc: "C 调无簧木管，音色清澈灵动，擅长华丽跑动与飘逸长音。" },
  { cat: "木管乐器", zh: "中音长笛 / 低音长笛", it: "Flauto contralto / Flauto basso", de: "Altflöte / Bassflöte", fr: "Flûte en sol / Flûte basse", en: "Alto Flute / Bass Flute", demo: "altoflute", desc: "中音长笛为 G 调移调乐器（实际低纯四度），音色温润幽暗。" },
  { cat: "木管乐器", zh: "双簧管", it: "Oboe (Ob.)", de: "Oboe / Hoboe", fr: "Hautbois", en: "Oboe", demo: "oboe", desc: "双簧木管代表，带醇厚鼻音与田园牧歌感，乐团标准音 A4 (440Hz) 对音基准。" },
  { cat: "木管乐器", zh: "英国管 (中音双簧管)", it: "Corno inglese (C.ing.)", de: "Englischhorn", fr: "Cor anglais", en: "English Horn / Cor Anglais", demo: "ehorn", desc: "F 调双簧乐器（实际音高比记谱低纯五度），梨形贝尔口，音色苍凉深情。" },
  { cat: "木管乐器", zh: "单簧管（黑管）", it: "Clarinetto (Cl.)", de: "Klarinette", fr: "Clarinette", en: "Clarinet", demo: "clarinet", desc: "单簧圆柱闭管，跨近四八度，常用 B♭ 调（低大二度）与 A 调（低小三度）；「竖笛／直笛」是 Recorder，不是单簧管。" },
  { cat: "木管乐器", zh: "高音单簧管 / 低音单簧管", it: "Clarinetto piccolo / Clarinetto basso", de: "Es-Klarinette / Bassklarinette", fr: "Petite clarinette / Clarinette basse", en: "E♭ Clarinet / Bass Clarinet", demo: "bclarinet", desc: "E♭ 高音管尖锐俏皮；B♭ 低音单簧管深沉如丝绒，管弦配器暗色利器。" },
  { cat: "木管乐器", zh: "大管 (巴松管)", it: "Fagotto (Fg.)", de: "Fagott", fr: "Basson", en: "Bassoon", demo: "bassoon", desc: "木管组低音与次中音支柱，断奏诙谐幽默，连奏悲悯深沉。" },
  { cat: "木管乐器", zh: "低音大管 (倍大管)", it: "Controfagotto (Cfg.)", de: "Kontrafagott", fr: "Contrebasson", en: "Contrabassoon", demo: "cbassoon", desc: "木管家族最低音，实际音响比记谱低一个八度，加固管弦乐极低频。" },
  { cat: "木管乐器", zh: "萨克斯管 (高/中/次中/上低)", it: "Sassofono (Soprano / Contralto / Tenore / Baritono)", de: "Saxophon (Sopran / Alt / Tenor / Bariton)", fr: "Saxophone (Soprano / Alto / Ténor / Baryton)", en: "Saxophone (Soprano / Alto / Tenor / Baritone)", demo: "sax", desc: "阿道夫·萨克斯发明的金属单簧木管，全部使用高音谱号移调记谱（B♭ 或 E♭ 调）。" },
  { cat: "木管乐器", zh: "花舌奏法", it: "Frullato (frull.)", de: "Flatterzunge (Flz.)", fr: "Flatterzunge / Langue roulée", en: "Flutter-tonguing", demo: "flutter", desc: "吹奏时舌尖高速弹动（如发 r 滚音），产生密集戏剧性震音。" },
  { cat: "木管乐器", zh: "双吐 / 三吐奏法", it: "Doppio / Triplo colpo di lingua", de: "Doppelzunge / Dreifachzunge", fr: "Double / Triple coup de langue", en: "Double / Triple tonguing", demo: "staccato", desc: "交替使用舌尖与舌根（T-K 或 T-K-T）断音，实现极速清晰的连续吐音。" },

  // 2. 铜管乐器与技法 (Brass)
  { cat: "铜管乐器", zh: "圆号 (法国号)", it: "Corno (Cor.)", de: "Horn / Waldhorn", fr: "Cor d'harmonie", en: "French Horn", demo: "horn", desc: "F 调移调铜管（实际低纯五度），兼具铜管辉煌与木管柔和，是交响声部粘合剂。" },
  { cat: "铜管乐器", zh: "小号", it: "Tromba (Tr.)", de: "Trompete", fr: "Trompette", en: "Trumpet", demo: "trumpet", desc: "铜管最高音声部，常用 B♭ 调与 C 调，音色嘹亮辉煌、号角感极强。" },
  { cat: "铜管乐器", zh: "短号 / 富鲁格号", it: "Cornetta / Flicorno", de: "Kornett / Flügelhorn", fr: "Cornet à pistons / Bugle", en: "Cornet / Flugelhorn", demo: "flugel", desc: "锥形管径比小号更宽，富鲁格号音色极其温润醇厚，爵士抒情独奏常客。" },
  { cat: "铜管乐器", zh: "次中音长号 / 低音长号", it: "Trombone (Trb.) / Trombone basso", de: "Posaune / Bassposaune", fr: "Trombone / Trombone basse", en: "Tenor Trombone / Bass Trombone", demo: "trombone", desc: "依靠 U 形伸缩滑管改变管长（不移调记谱），庄严雄浑且能奏出真实滑音。" },
  { cat: "铜管乐器", zh: "上低音号 (尤风宁号)", it: "Eufonio / Bombardone", de: "Euphonium / Tenortuba", fr: "Euphonium / Saxhorn basse", en: "Euphonium", demo: "euphonium", desc: "管乐团次中音抒情王子，音色如大提琴般温暖宽厚。" },
  { cat: "铜管乐器", zh: "大号 (低音号)", it: "Tuba / Basso tuba", de: "Tuba / Basstuba", fr: "Tuba", en: "Tuba", demo: "tuba", desc: "交响铜管最低音基石，管体最粗，提供深沉浑厚的低频支撑。" },
  { cat: "铜管乐器", zh: "铜管手塞阻塞音 / 开放音", it: "Chiuso (+) / Aperto (o)", de: "Gestopft (+) / Offen (o)", fr: "Bouché (+) / Ouvert (o)", en: "Stopped (+) / Open (o)", demo: "stopped", desc: "圆号手将右手塞入喇叭口（记号 +）产生金属鼻音；标 o 恢复开放。" },
  { cat: "铜管乐器", zh: "铜管金属咆哮音", it: "Metallico / Forzato", de: "Schmetternd", fr: "Cuivré", en: "Brassy", demo: "brassy", desc: "强力吹奏激发非线性高频泛音，发出撕裂般的金属咆哮声。" },
  { cat: "铜管乐器", zh: "直筒 / 杯形 / 哇音弱音器", it: "Sordina diritta / a tazza / Wah-wah", de: "Spitzdämpfer / Becherdämpfer / Harmon-Dämpfer", fr: "Sourdine sèche / bol / Wah-wah", en: "Straight / Cup / Harmon (Wah) Mute", demo: "mute", desc: "爵士与现代管弦配器常用：Harmon 弱音器正是 Miles Davis 标志性的冷爵士音色。" },

  // 3. 弓弦与拨弦乐器 (Strings & Plucked)
  { cat: "弦乐与拨弦", zh: "小提琴", it: "Violino (Vl.)", de: "Violine / Geige", fr: "Violon", en: "Violin", demo: "violin", desc: "定弦 G3-D4-A4-E5，管弦乐第一与第二声部主力，表现力极广。" },
  { cat: "弦乐与拨弦", zh: "中提琴", it: "Viola (Vla.)", de: "Bratsche / Viola", fr: "Alto", en: "Viola", demo: "viola", desc: "定弦 C3-G3-D4-A4（比小提琴低五度），使用中音谱号（第 3 线为中央 C）。" },
  { cat: "弦乐与拨弦", zh: "大提琴", it: "Violoncello (Vc.)", de: "Violoncello / Cello", fr: "Violoncelle", en: "Cello", demo: "cello", desc: "定弦 C2-G2-D3-A3，音域横跨浑厚低音与凄美男高音区，跨用低/次中/高音谱号。" },
  { cat: "弦乐与拨弦", zh: "低音提琴 (倍大提琴)", it: "Contrabbasso (Cb.)", de: "Kontrabass", fr: "Contrebasse", en: "Double Bass", demo: "dbass", desc: "四度定弦 E1-A1-D2-G2，实际音响比记谱低八度，古典低音与爵士拨弦灵魂。" },
  { cat: "弦乐与拨弦", zh: "竖琴", it: "Arpa", de: "Harfe", fr: "Harpe", en: "Harp", demo: "harp", desc: "47 根弦配 7 个变音踏板（每踏板控制全音域同名音的 ♭/♮/♯），擅长水波般刮奏与泛音。" },
  { cat: "弦乐与拨弦", zh: "古典吉他 / 电吉他 / 电贝斯", it: "Chitarra classica / elettrica / Basso elettrico", de: "Konzertgitarre / E-Gitarre / E-Bass", fr: "Guitare classique / électrique / Basse", en: "Classical Guitar / Electric Guitar / Bass", demo: "guitar", desc: "吉他按 6 弦 E2-A2-D3-G3-B3-E4 定弦，高音谱号低八度移调记谱（𝄞₈）。" },
  { cat: "弦乐与拨弦", zh: "曼陀林 / 鲁特琴", it: "Mandolino / Liuto", de: "Mandoline / Laute", fr: "Mandoline / Luth", en: "Mandolin / Lute", demo: "mandolin", desc: "曼陀林与小提琴定弦相同（双复弦），常以极速拨片震音（Tremolo）演奏。" },
  { cat: "弦乐与拨弦", zh: "拨弦奏法 / 恢复拉奏", it: "Pizzicato (pizz.) / Arco", de: "Gezupft (pizz.) / Mit Bogen (Arco)", fr: "Pincé (pizz.) / Archet (Arco)", en: "Plucked (pizz.) / With the bow (Arco)", demo: "pizz", desc: "pizz. 用手指拨弦；arco 指示结束拨弦、重新用弓拉奏。" },
  { cat: "弦乐与拨弦", zh: "加弱音器 / 去弱音器", it: "Con sordino / Senza sordino", de: "Mit Dämpfer / Ohne Dämpfer", fr: "Avec sourdine / Sans sourdine", en: "With mute / Without mute", demo: "mute", desc: "卡在琴马上抑制高频谐波，音色变得朦胧柔暗如丝绸。" },
  { cat: "弦乐与拨弦", zh: "靠近琴马奏 / 靠近指板奏", it: "Sul ponticello / Sul tasto", de: "Am Steg / Am Griffbrett", fr: "Sur le chevalet / Sur la touche", en: "Near the bridge / Over the fingerboard", demo: "ponticello", desc: "贴琴马（ponticello）发出冰冷玻璃金属声；贴指板（tasto）发出朦胧气声。" },
  { cat: "弦乐与拨弦", zh: "用弓杆击弦或擦弦", it: "Col legno (battuto / tratto)", de: "Mit dem Holz", fr: "Avec le bois", en: "With the wood of the bow", demo: "collegno", desc: "反转琴弓用木杆敲击琴弦，制造干燥诡谲的骨骼敲击声效。" },
  { cat: "弦乐与拨弦", zh: "跳弓 / 抛弓奏法", it: "Spiccato / Saltando (Jeté)", de: "Springbogen / Geworfener Bogen", fr: "Spiccato / Ricochet (Jeté)", en: "Bouncing bow / Thrown bow", demo: "spiccato", desc: "利用弓杆弹性让弓毛离弦跳跃，颗粒轻盈短促。" },
  { cat: "弦乐与拨弦", zh: "锤击顿弓 / 连顿弓", it: "Martellato / Portato (Louré)", de: "Gehämmert / Getragen", fr: "Martelé / Porté", en: "Hammered stroke / Carried stroke", demo: "martellato", desc: "顿弓起音铿锵果断；连顿弓一弓内含多个柔和脉动。" },
  { cat: "弦乐与拨弦", zh: "手指震音 / 弓震音 (碎弓)", it: "Tremolo", de: "Tremolo / Bebung", fr: "Trémolo", en: "Tremolo", demo: "tremolo", desc: "弓尖极速往返擦弦或两音快速交替，营造悬疑紧张或辉煌背景。" },
  { cat: "弦乐与拨弦", zh: "自然泛音 / 人工泛音", it: "Armonici (naturali / artificiali)", de: "Flageolett", fr: "Sons harmoniques", en: "Harmonics (natural / artificial)", demo: "harmonic", desc: "手指虚触弦长节点（1/2、1/3、1/4），发出清冷透明的纯正弦波哨音。" },
  { cat: "弦乐与拨弦", zh: "双音同奏 / 空弦标记", it: "Doppia corda / Corda vuota (0)", de: "Doppelgriff / Leere Saite (0)", fr: "Double corde / Corde à vide (0)", en: "Double stop / Open string (0)", demo: "doublestop", desc: "同时拉响两根弦构成和声；数字 0 指定不按指板直接奏空弦。" },
  { cat: "弦乐与拨弦", zh: "指定在 G 弦上演奏", it: "Sul G (IV corda)", de: "Auf der G-Saite", fr: "Sur la corde de sol", en: "On the G string", demo: "cello", desc: "在最低音弦的高把位演奏旋律，音色极其浓郁紧张（如《G 弦上的咏叹调》）。" },
  { cat: "弦乐与拨弦", zh: "吉他靠弦法 / 不靠弦法", it: "Apoyando / Tirando", de: "Anlegen / Freier Anschlag", fr: "Buté / Pincé", en: "Rest stroke / Free stroke", demo: "guitar", desc: "靠弦（Apoyando）拨后停靠邻弦，旋律厚实突出；不靠弦（Tirando）用于分解和弦。" },

  // 4. 打击与键盘乐器 (Percussion & Keyboard)
  { cat: "打击与键盘", zh: "定音鼓", it: "Timpani (Timp.)", de: "Pauken", fr: "Timbales", en: "Timpani / Kettledrums", demo: "timpani", desc: "交响乐团最重要的有音高打击乐器，通常成套配置 4–5 面，可通过踏板实时调音。" },
  { cat: "打击与键盘", zh: "木琴 / 马林巴琴", it: "Silofono (Xilofono) / Marimba", de: "Xylophon / Marimbaphon", fr: "Xylophone / Marimba", en: "Xylophone / Marimba", demo: "marimba", desc: "木制音条键盘打击乐：木琴清脆干燥（高八度移调记谱）；马林巴带共鸣管，温暖圆润。" },
  { cat: "打击与键盘", zh: "颤音琴 (铁琴) / 钟琴", it: "Vibrafono / Campanelli", de: "Vibraphon / Glockenspiel", fr: "Vibraphone / Jeu de timbres", en: "Vibraphone / Glockenspiel", demo: "vibraphone", desc: "金属音条打击乐：颤音琴带电动旋转叶轮与延音踏板，爵士与现代配器常客；钟琴高两八度。" },
  { cat: "打击与键盘", zh: "管钟 (排钟) / 钢片琴", it: "Campane tubolari / Celesta", de: "Röhrenglocken / Celesta", fr: "Cloches tubulaires / Célesta", en: "Tubular Bells (Chimes) / Celesta", demo: "celesta", desc: "管钟模拟教堂洪钟；钢片琴外如钢琴、内击钢片（柴可夫斯基《糖果仙子舞曲》招牌音色）。" },
  { cat: "打击与键盘", zh: "小军鼓 / 大鼓 / 钹 (镲)", it: "Tamburo militare / Gran cassa / Piatti", de: "Kleine Trommel / Große Trommel / Becken", fr: "Caisse claire / Grosse caisse / Cymbales", en: "Snare Drum / Bass Drum / Cymbals", demo: "perc", desc: "无固定音高核心交响打击组；小军鼓底部装有响弦（Cordiera / Snare）。" },
  { cat: "打击与键盘", zh: "三角铁 / 铃鼓 / 响板 / 大锣", it: "Triangolo / Tamburino / Nacchere / Tam-tam", de: "Triangel / Tamburin / Kastagnetten / Tamtam", fr: "Triangle / Tambour de basque / Castagnettes / Tam-tam", en: "Triangle / Tambourine / Castanets / Tam-tam (Gong)", demo: "bell", desc: "色彩性打击乐器，点缀高潮光辉、民族舞曲律动或深渊共鸣。" },
  { cat: "打击与键盘", zh: "钢琴 / 羽管键琴 / 管风琴", it: "Pianoforte / Clavicembalo / Organo", de: "Klavier / Cembalo / Orgel", fr: "Piano / Clavecin / Orgue", en: "Piano / Harpsichord / Organ", demo: "piano", desc: "三大古典键盘：钢琴靠弦槌轻重控制力度，羽管键琴拨弦清脆，管风琴靠音栓与多层手脚键盘统御声场。" },
  { cat: "打击与键盘", zh: "右手 / 左手演奏标记", it: "Mano destra (m.d.) / Mano sinistra (m.s.)", de: "Rechte Hand (r.H.) / Linke Hand (l.H.)", fr: "Main droite (m.d.) / Main gauche (m.g.)", en: "Right hand (R.H.) / Left hand (L.H.)", demo: "piano", desc: "在双谱表跨手弹奏或独奏声部中明确标注左右手分工。" },
  { cat: "打击与键盘", zh: "延音踏板 (右踏板) / 抬起", it: "Con pedale (Ped.) / Senza pedale (*)", de: "Mit Pedal / Ohne Pedal", fr: "Avec pédale / Sans pédale", en: "Damper pedal / Release pedal", demo: "pedal", desc: "抬起全体止音毡让琴弦自由交感共鸣；换和弦时需遵循『先弹后换（音后踏板）』避免浑浊。" },
  { cat: "打击与键盘", zh: "弱音踏板 (左踏板) / 恢复", it: "Una corda / Tre corde (Tutte le corde)", de: "Mit Verschiebung / Ohne Verschiebung", fr: "Une corde / Trois cordes", en: "Soft pedal (Una corda) / Release", demo: "unacorda", desc: "三角钢琴踩左踏板使琴槌横移少敲一弦（Una corda），音色瞬间转为温润内省的雾面质感。" },
  { cat: "打击与键盘", zh: "中踏板 (选择性持续音踏板)", it: "Pedale tonale (Sostenuto)", de: "Tonhaltepedal", fr: "Pédale tonale", en: "Sostenuto pedal", demo: "pedal", desc: "只保持踩下瞬间正按住的低音，不影响后续右手高音的清晰断奏（印象派与现代钢琴必备）。" },
  { cat: "打击与键盘", zh: "余音任其自然消散", it: "Lasciar vibrare (l.v.)", de: "Klingen lassen", fr: "Laissez vibrer (l.v.)", en: "Let vibrate / Let ring", demo: "pedal", desc: "常见于钹、锣、颤音琴、竖琴与吉他，奏响后不制音，让余音自然衰减。" },
  { cat: "打击与键盘", zh: "琶音滚奏 / 刮奏滑奏", it: "Arpeggiato (𝆃) / Glissando (gliss.)", de: "Gebrochen (Arpeggio) / Glissando", fr: "Arpégé / Glissando", en: "Rolled chord / Glissando", demo: "arp", desc: "Arpeggiato 由低向高依次拨响和弦音；Glissando 沿琴键或琴弦快速连续滑过。" },

  // 5. 速度与节拍律动 (Tempo & Agogics)
  { cat: "速度与律动", zh: "庄板 (极慢且庄严 ~40 BPM)", it: "Grave", de: "Schwer, Ernst", fr: "Grave, Lourd", en: "Very slow and solemn", demo: "grave", desc: "速度最慢且极具分量感，常用于巴洛克序曲引子或悲剧性慢板。" },
  { cat: "速度与律动", zh: "广板 (~46) / 小广板 (~58)", it: "Largo / Larghetto", de: "Breit / Etwas breit", fr: "Large / Un peu large", en: "Broad and stately / Rather broad", demo: "largo", desc: "气息宽广辽阔，注重长线条共鸣（如德沃夏克《新世界》第二乐章 Largo）。" },
  { cat: "速度与律动", zh: "慢板 (~52) / 柔板 (~66)", it: "Lento / Adagio", de: "Langsam / Ruhig, Gemächlich", fr: "Lent / À l'aise", en: "Slow / At ease, leisurely slow", demo: "adagio", desc: "抒情慢乐章核心速度；Adagio 比 Lento 更讲究从容呼吸与歌唱张力。" },
  { cat: "速度与律动", zh: "行板 (~76) / 小行板 (~84)", it: "Andante / Andantino", de: "Gehend / Etwas gehend", fr: "Allant / Un peu allant", en: "Walking pace / Slightly faster than Andante", demo: "andante", desc: "模拟人类从容步行的自然脉动，温和流动而不拖沓。" },
  { cat: "速度与律动", zh: "中板 (~96) / 小快板 (~112)", it: "Moderato / Allegretto", de: "Mäßig / Etwas lebhaft", fr: "Modéré / Un peu animé", en: "Moderate speed / Moderately fast & graceful", demo: "moderato", desc: "Moderato 稳健平衡；Allegretto 轻巧优雅、常带舞曲步态。" },
  { cat: "速度与律动", zh: "快板 (~132)", it: "Allegro", de: "Schnell, Munter, Fröhlich", fr: "Vite, Animé, Gai", en: "Fast, bright and cheerful", demo: "allegro", desc: "古典奏鸣曲第一与末乐章标准速度，原意为『欢快明亮』。" },
  { cat: "速度与律动", zh: "活板 (~156) / 急板 (~180) / 最急板", it: "Vivace / Presto / Prestissimo", de: "Lebhaft / Eilig, Schnell / Äußerst schnell", fr: "Vif / Très vite / Le plus vite possible", en: "Lively & vivid / Very fast / As fast as possible", demo: "presto", desc: "高速炫技与疾风骤雨般的终曲速度阶梯。" },
  { cat: "速度与律动", zh: "渐快 / 催紧推进", it: "Accelerando (accel.) / Stringendo (string.)", de: "Schneller werdend / Drängend", fr: "En accélérant / En pressant", en: "Gradually faster / Pressing forward", demo: "accel", desc: "accel. 单纯加速；stringendo 兼有情绪收紧、向高潮冲刺的紧迫感。" },
  { cat: "速度与律动", zh: "渐慢 / 放宽渐慢", it: "Ritardando (rit.) / Rallentando (rall.) / Allargando", de: "Langsamer werdend / Nachlassend / Verbreiternd", fr: "En retardant / En ralentissant / En élargissant", en: "Holding back / Slowing down / Broadening", demo: "rit", desc: "rit. 为延迟放慢；rall. 为自然减速；Allargando 为边放慢边加重、气势愈发宏伟。" },
  { cat: "速度与律动", zh: "弹性速度 (自由伸缩)", it: "Tempo rubato", de: "Frei im Zeitmaß", fr: "Tempo rubato / Sans rigueur", en: "Robbed / Flexible time", demo: "rubato", desc: "左手伴奏保持稳定节拍框架，右手旋律自然微快微慢呼吸，做到『借拍还拍』。" },
  { cat: "速度与律动", zh: "回原速 / 初始第一速度", it: "A tempo / Tempo primo (Tempo I)", de: "Im vorigen Zeitmaß / Erstes Zeitmaß", fr: "Au mouvement / Premier mouvement", en: "Back in time / Original first tempo", demo: "moderato", desc: "解除渐慢或自由速度，精准回到变化前的基准速度。" },
  { cat: "速度与律动", zh: "换拍后保持单位拍速度不变", it: "L'istesso tempo (Lo stesso tempo)", de: "Dasselbe Zeitmaß", fr: "Même mouvement", en: "The same pace", demo: "moderato", desc: "拍号改变（如 2/4 变 6/8）时，新拍子的大拍时值与旧拍子完全相等。" },
  { cat: "速度与律动", zh: "二二拍子 (切分C拍号)", it: "Alla breve (𝄵 = 2/2)", de: "Alla breve (Zweihalbetakt)", fr: "Alla breve (À deux temps)", en: "Cut time (Two half-note beats per bar)", demo: "allegro", desc: "以二分音符为一拍、每小节两拍，线条比 4/4 拍更流畅宏大。" },

  // 6. 力度、触键与表情风格 (Dynamics & Expression)
  { cat: "力度与表情", zh: "极弱 (ppp) / 很弱 (pp) / 弱 (p) / 中弱 (mp)", it: "Pianissimo possibile / Pianissimo / Piano / Mezzo-piano", de: "Äußerst leise / Sehr leise / Leise / Halbleise", fr: "Très très doux / Très doux / Doux / Moyennement doux", en: "As soft as possible / Very soft / Soft / Moderately soft", demo: "piano_dyn", desc: "弱奏层次：越弱越需要指尖与气息的集中度，做到『弱而不虚、传远清晰』。" },
  { cat: "力度与表情", zh: "中强 (mf) / 强 (f) / 很强 (ff) / 极强 (fff)", it: "Mezzo-forte / Forte / Fortissimo / Fortissimo possibile", de: "Halbstark / Stark / Sehr stark / Äußerst stark", fr: "Moyennement fort / Fort / Très fort / Très très fort", en: "Moderately loud / Loud / Very loud / As loud as possible", demo: "forte_dyn", desc: "强奏层次：依靠手臂自然重量与腔体共鸣，做到『强而不噪、饱满通透』。" },
  { cat: "力度与表情", zh: "渐强 (<) / 渐弱 (>)", it: "Crescendo (cresc.) / Diminuendo (dim.) / Decrescendo", de: "Stärker werdend / Schwächer werdend", fr: "En augmentant / En diminuant", en: "Growing louder / Growing softer", demo: "cresc", desc: "音乐线条呼吸的核心推进力；在长音或模进上作渐强能产生极强的方向感。" },
  { cat: "力度与表情", zh: "突强重音 / 突强后立即转弱", it: "Sforzando (sfz / sf) / Forte-piano (fp)", de: "Stark betont / Stark und sofort leise", fr: "Subitement fort / Fort puis doux", en: "Sudden strong accent / Loud then immediately soft", demo: "sfz", desc: "sfz 为单音爆发重音；fp 在奏响瞬间立刻收弱，常见于古典戏剧性引入。" },
  { cat: "力度与表情", zh: "局部加强 / 保持音", it: "Rinforzando (rfz) / Tenuto (ten. 音符带横线 -)", de: "Verstärkt / Gehalten", fr: "En renforçant / Tenu", en: "Reinforcing a phrase / Held full value", demo: "tenuto", desc: "rfz 针对一小句几颗音短暂加强；Tenuto (-) 指示音符时值给满并略加重量。" },
  { cat: "力度与表情", zh: "连奏 / 断奏 / 楔形极短跳音", it: "Legato / Staccato (.) / Staccatissimo (▼)", de: "Gebunden / Abgestoßen / Äußerst kurz", fr: "Lié / Détaché / Très piqué", en: "Smoothly connected / Detached / Very short & sharp", demo: "staccato", desc: "圆滑线内无缝连奏（Legato）；圆点断奏（Staccato）时值减半；三角楔点（▼）仅占 1/4 时值。" },
  { cat: "力度与表情", zh: "柔美甜美 / 如歌地", it: "Dolce / Cantabile", de: "Zart, Süß / Gesangvoll", fr: "Doux, Tendre / Chantant", en: "Sweetly & gently / In a singing style", demo: "dolce", desc: "要求乐器模仿人声美声歌唱的连贯线条与温暖音色。" },
  { cat: "力度与表情", zh: "富于表情 / 热情奔放 / 充满烈火", it: "Espressivo (espr.) / Appassionato / Con fuoco", de: "Ausdrucksvoll / Leidenschaftlich / Mit Feuer", fr: "Expressif / Passionné / Avec feu", en: "Expressively / Passionately / With fire", demo: "forte_dyn", desc: "浪漫派高频表情术语，提示加大揉弦幅度、动态对比与推进张力。" },
  { cat: "力度与表情", zh: "庄严宏伟 / 悲痛哀伤", it: "Maestoso / Doloroso (Lacrimoso)", de: "Majestätisch, Erhaben / Schmerzvoll", fr: "Majestueux / Douloureux", en: "Majestically / Sorrowfully, tearfully", demo: "grave", desc: "Maestoso 步伐庄重宽广；Doloroso 强调半音叹息与悲剧色彩。" },
  { cat: "力度与表情", zh: "优雅柔美 / 轻巧通透 / 诙谐嬉戏", it: "Grazioso / Leggiero / Scherzando (Giocoso)", de: "Anmutig / Leicht / Scherzhaft", fr: "Gracieux / Léger / En badinant", en: "Gracefully / Lightly & delicately / Playfully", demo: "leggiero", desc: "指触轻盈灵巧，重音点到即止，展现古典与印象派的透明质感。" },
  { cat: "力度与表情", zh: "充满活力 / 富有动力感", it: "Con brio / Con moto / Animato", de: "Mit Schwung / Mit Bewegung / Belebt", fr: "Avec brio / Avec mouvement / Animé", en: "With vigour & spirit / With motion / Animated", demo: "allegro", desc: "Con brio 精神抖擞（如贝多芬《英雄》第一乐章 Allegro con brio）；Con moto 避免慢速拖泥带水。" },
  { cat: "力度与表情", zh: "渐慢且渐弱至消逝", it: "Morendo / Smorzando / Perdendosi / Calando", de: "Ersterbend / Verlöschend / Nachlassend", fr: "En mourant / En s'éteignant / En diminuant", en: "Dying away / Extinguishing / Fading out", demo: "morendo", desc: "常用于乐章末尾，声音像烛光熄灭一样边慢边弱直至无声。" },

  // 7. 曲式、合奏与总谱记号 (Form, Ensemble & Notation)
  { cat: "曲式与记谱", zh: "全乐队合奏 / 独奏", it: "Tutti / Solo", de: "Alle (Tutti) / Allein (Solo)", fr: "Tous / Seul (Solo)", en: "All together / Solo", demo: "tutti", desc: "协奏曲与管弦乐总谱中交替切换全编制合奏与声部首席/独奏家独奏。" },
  { cat: "曲式与记谱", zh: "声部分奏 / 恢复同度齐奏", it: "Divisi (div.) / Unisono (unis.)", de: "Geteilt / Einfach (Unisono)", fr: "Divisés / À l'unisson", en: "Divided / In unison", demo: "doublestop", desc: "弦乐组出现双音或多音和弦时，标 div. 让谱台左右两位乐手分奏上下声部；unis. 合二为一。" },
  { cat: "曲式与记谱", zh: "不间断紧接下一乐章 / 本章整段休止", it: "Attacca (Attacca subito) / Tacet", de: "Sofort weiter / Schweigt", fr: "Enchaînez / Silence (Tacet)", en: "Attack at once / Is silent for whole movement", demo: "sfz", desc: "Attacca 乐章间不停顿直接冲入下一章；Tacet 表示该乐器整章不吹奏。" },
  { cat: "曲式与记谱", zh: "从头反复 / 从记号反复 / 跳转尾声", it: "Da Capo (D.C.) / Dal Segno (D.S.) / Al Coda (𝄌)", de: "Von Anfang / Vom Zeichen / Zur Koda", fr: "Depuis le début / Depuis le signe / À la Coda", en: "From the head / From the sign (𝄋) / To the Coda", demo: "moderato", desc: "D.C. al Fine 为从头反复并在 Fine 处结束；D.S. al Coda 为从 𝄋 记号反复再跳入 𝄌 尾声。" },
  { cat: "曲式与记谱", zh: "自由延长记号 / 华彩乐段", it: "Fermata (𝄐) / Cadenza", de: "Fermate / Kadenz", fr: "Point d'orgue / Cadence", en: "Hold (Pause) / Virtuoso Cadenza", demo: "fermata", desc: "Fermata 适度延长音符时值；Cadenza 为乐队暂停、独奏家自由炫技的华彩段落。" },
  { cat: "曲式与记谱", zh: "顽固低音 / 固定音型", it: "Basso ostinato / Ostinato", de: "Basso ostinato / Beharrliche Figur", fr: "Basse obstinée / Ostinato", en: "Ground bass / Persistent riff", demo: "ostinato", desc: "同一低音线条或节奏动机全曲不断重复（如帕萨卡利亚、恰空舞曲与现代摇滚 Riff）。" },
  { cat: "曲式与记谱", zh: "奏鸣曲 / 交响曲 / 协奏曲", it: "Sonata / Sinfonia / Concerto", de: "Sonate / Symphonie (Sinfonie) / Konzert", fr: "Sonate / Symphonie / Concerto", en: "Sonata / Symphony / Concerto", demo: "tutti", desc: "古典器乐三大体裁：奏鸣曲以呈示-展开-再现构建戏剧张力，交响曲即管弦乐队的奏鸣曲。" },
  { cat: "曲式与记谱", zh: "赋格 / 卡农 / 前奏曲", it: "Fuga / Canone / Preludio", de: "Fuge / Kanon / Präludium (Vorspiel)", fr: "Fugue / Canon / Prélude", en: "Fugue / Canon / Prelude", demo: "canon", desc: "复调音乐核心体裁：卡农严格延时模仿，赋格围绕主题（Subject）与答题（Answer）严密交织。" },
  { cat: "曲式与记谱", zh: "夜曲 / 练习曲 / 谐谑曲", it: "Notturno / Studio / Scherzo", de: "Nachtstück (Notturno) / Etüde / Scherzo", fr: "Nocturne / Étude / Scherzo", en: "Nocturne / Etude (Study) / Scherzo", demo: "dolce", desc: "浪漫派三大独奏体裁：夜曲抒情梦幻，练习曲将高难技术化为艺术，谐谑曲迅疾机智。" },
  { cat: "曲式与记谱", zh: "高八度 / 低八度记号", it: "Ottava alta (8va) / Ottava bassa (8vb / 8ba)", de: "Oktave höher / Oktave tiefer", fr: "À l'octave supérieure / inférieure", en: "One octave higher / One octave lower", demo: "piccolo", desc: "虚线框内音符整体移高或移低 12 个半音演奏；Loco 表示恢复原位。" },
  { cat: "曲式与记谱", zh: "颤音 / 回音 / 长倚音 / 短倚音", it: "Trillo (tr) / Gruppetto (𝆗) / Appoggiatura / Acciaccatura", de: "Triller / Doppelschlag / Vorschlag / Kurzer Vorschlag", fr: "Trille / Gruppetto / Appoggiature / Acciaccature", en: "Trill / Turn / Leaning grace note / Crushed grace note", demo: "trill", desc: "四大古典装饰音：长倚音分走主音一半时值并带重音；带斜杠的短倚音（碎音）在拍前瞬间掠过。" },
];

function playTermDemo(demoType) {
  const ctx = getAudioContext();
  const now = ctx.currentTime + 0.02;
  const playSeq = (midis, gap = 0.16, dur = 0.35, vel = 0.8) => {
    midis.forEach((m, i) => triggerMidi(m, now + i * gap, dur, vel));
  };
  switch (demoType) {
    case "piccolo": playSeq([79, 81, 84, 88, 91], 0.11, 0.25, 0.78); break;
    case "flute": playSeq([67, 71, 74, 79, 76], 0.15, 0.4, 0.8); break;
    case "altoflute": playSeq([55, 59, 62, 67, 64], 0.2, 0.55, 0.78); break;
    case "oboe": playSeq([69, 69, 71, 72, 69], 0.22, 0.48, 0.82); break;
    case "ehorn": playSeq([57, 60, 64, 62, 57], 0.25, 0.65, 0.8); break;
    case "clarinet": playSeq([53, 57, 60, 65, 72, 77], 0.13, 0.35, 0.82); break;
    case "bclarinet": playSeq([41, 45, 48, 53, 48], 0.22, 0.55, 0.85); break;
    case "bassoon": playSeq([40, 43, 47, 52, 47, 40], 0.15, 0.2, 0.85); break;
    case "cbassoon": playSeq([28, 31, 36, 40], 0.28, 0.7, 0.9); break;
    case "sax": playSeq([58, 61, 62, 65, 67, 65], 0.16, 0.4, 0.86); break;
    case "flutter": playSeq([67, 68, 67, 68, 67, 68, 72], 0.055, 0.12, 0.82); break;
    case "horn": playSeq([53, 60, 65, 69, 65], 0.22, 0.65, 0.86); break;
    case "trumpet": playSeq([60, 67, 72, 72, 76], 0.14, 0.35, 0.9); break;
    case "flugel": playSeq([58, 62, 65, 69, 67], 0.24, 0.6, 0.76); break;
    case "trombone": playSeq([46, 53, 58, 62], 0.24, 0.65, 0.9); break;
    case "euphonium": playSeq([48, 52, 55, 60, 59, 60], 0.2, 0.5, 0.84); break;
    case "tuba": playSeq([36, 43, 36, 31, 36], 0.26, 0.65, 0.92); break;
    case "stopped": playSeq([64, 65, 64], 0.18, 0.25, 0.85); break;
    case "brassy": [48, 55, 60, 64, 67, 72].forEach((m) => triggerMidi(m, now, 0.9, 0.95)); break;
    case "mute": playSeq([62, 65, 68, 67], 0.2, 0.35, 0.6); break;
    case "violin": playSeq([55, 62, 69, 76], 0.22, 0.6, 0.85); break;
    case "viola": playSeq([48, 55, 62, 69], 0.22, 0.6, 0.85); break;
    case "cello": playSeq([36, 43, 50, 57], 0.24, 0.75, 0.88); break;
    case "dbass": playSeq([28, 33, 38, 43], 0.26, 0.75, 0.92); break;
    case "harp": playSeq([60, 62, 64, 66, 67, 69, 71, 72, 76, 79], 0.06, 0.9, 0.78); break;
    case "guitar": playSeq([40, 45, 50, 55, 59, 64], 0.05, 0.95, 0.82); break;
    case "mandolin": playSeq([76, 76, 76, 76, 79, 79, 79, 79, 81, 81], 0.05, 0.12, 0.8); break;
    case "pizz": playSeq([60, 64, 67, 72, 67, 64, 60], 0.14, 0.08, 0.85); break;
    case "ponticello": playSeq([76, 83, 88, 91], 0.14, 0.4, 0.75); break;
    case "collegno": playSeq([60, 67, 63, 70, 60], 0.12, 0.05, 0.8); break;
    case "spiccato": playSeq([67, 69, 71, 72, 74, 76], 0.1, 0.07, 0.82); break;
    case "martellato": playSeq([60, 64, 67, 72], 0.2, 0.18, 0.95); break;
    case "tremolo": playSeq([64, 67, 64, 67, 64, 67, 64, 67], 0.06, 0.12, 0.8); break;
    case "harmonic": playSeq([76, 83, 88, 95], 0.22, 0.85, 0.7); break;
    case "doublestop": [60, 64].forEach((m) => triggerMidi(m, now, 0.45, 0.84));[62, 65].forEach((m) => triggerMidi(m, now + 0.45, 0.45, 0.84));[64, 67].forEach((m) => triggerMidi(m, now + 0.9, 0.7, 0.86)); break;
    case "timpani": playSeq([48, 43, 43, 48], 0.22, 0.55, 0.95); break;
    case "marimba": playSeq([60, 64, 67, 71, 72, 67, 64, 60], 0.09, 0.28, 0.85); break;
    case "vibraphone": [60, 64, 67, 71, 74].forEach((m, i) => triggerMidi(m, now + i * 0.08, 1.4, 0.78)); break;
    case "celesta": playSeq([76, 75, 76, 71, 74, 72, 69], 0.13, 0.45, 0.76); break;
    case "perc": playSeq([48, 48, 48, 60, 48, 60], 0.11, 0.06, 0.9); break;
    case "bell": playSeq([84, 91, 96], 0.28, 1.3, 0.82); break;
    case "piano": playSeq([60, 64, 67, 72, 76, 72, 67, 64, 60], 0.11, 0.45, 0.84); break;
    case "pedal": [48, 55, 60, 64, 67, 72, 76].forEach((m, i) => triggerMidi(m, now + i * 0.08, 1.8, 0.82)); break;
    case "unacorda": [60, 64, 67, 71].forEach((m, i) => triggerMidi(m, now + i * 0.18, 1.1, 0.45)); break;
    case "arp": playSeq([48, 52, 55, 60, 64, 67, 72, 76], 0.055, 1.1, 0.82); break;
    case "grave": playSeq([48, 51, 55, 53], 0.55, 0.85, 0.88); break;
    case "largo": playSeq([60, 62, 64, 60, 64, 62, 60], 0.45, 0.75, 0.82); break;
    case "adagio": playSeq([60, 64, 67, 69, 67, 64], 0.36, 0.65, 0.78); break;
    case "andante": playSeq([60, 62, 64, 65, 67, 64, 60], 0.26, 0.38, 0.8); break;
    case "moderato": playSeq([60, 64, 62, 65, 64, 67, 72], 0.2, 0.3, 0.82); break;
    case "allegro": playSeq([60, 62, 64, 65, 67, 69, 71, 72], 0.11, 0.2, 0.86); break;
    case "presto": playSeq([60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 84], 0.065, 0.14, 0.88); break;
    case "accel": [0, 0.34, 0.62, 0.84, 1.0, 1.12, 1.21, 1.28].forEach((t, i) => triggerMidi(60 + i * 2, now + t, 0.2, 0.84)); break;
    case "rit": [0, 0.1, 0.22, 0.38, 0.6, 0.9, 1.32].forEach((t, i) => triggerMidi(72 - i * 2, now + t, 0.35, 0.82)); break;
    case "rubato": [0, 0.28, 0.44, 0.58, 0.82, 1.2].forEach((t, i) => triggerMidi([60, 64, 67, 71, 69, 67][i], now + t, 0.45, 0.8)); break;
    case "piano_dyn": playSeq([60, 64, 67, 72], 0.22, 0.5, 0.36); break;
    case "forte_dyn": playSeq([60, 64, 67, 72], 0.18, 0.65, 0.95); break;
    case "cresc": [0.3, 0.45, 0.6, 0.78, 0.95].forEach((v, i) => triggerMidi(60 + i * 2, now + i * 0.2, 0.35, v)); break;
    case "sfz": [48, 60, 64, 67, 72].forEach((m) => triggerMidi(m, now, 0.45, 0.98)); break;
    case "tenuto": playSeq([60, 62, 64, 67], 0.28, 0.27, 0.86); break;
    case "staccato": playSeq([60, 64, 67, 72, 67, 64, 60], 0.13, 0.06, 0.84); break;
    case "dolce": playSeq([64, 67, 72, 71, 69, 67], 0.26, 0.6, 0.68); break;
    case "leggiero": playSeq([72, 74, 76, 79, 76, 74, 72], 0.09, 0.12, 0.7); break;
    case "morendo": [0.85, 0.68, 0.5, 0.34, 0.2].forEach((v, i) => triggerMidi(67 - i * 2, now + i * 0.28, 0.5, v)); break;
    case "tutti": [36, 48, 55, 60, 64, 67, 72, 76].forEach((m) => triggerMidi(m, now, 1.0, 0.92)); break;
    case "fermata": playSeq([60, 64, 67], 0.18, 0.25, 0.8); triggerMidi(72, now + 0.56, 1.5, 0.9); break;
    case "ostinato": playSeq([48, 55, 58, 55, 48, 55, 58, 55], 0.14, 0.2, 0.84); break;
    case "canon": playSeq([60, 62, 64, 65, 67], 0.18, 0.35, 0.82);[60, 62, 64, 65, 67].forEach((m, i) => triggerMidi(m + 12, now + 0.36 + i * 0.18, 0.35, 0.78)); break;
    case "trill": playSeq([72, 74, 72, 74, 72, 74, 71, 72], 0.065, 0.12, 0.82); break;
    default: playSeq([60, 64, 67, 72], 0.14, 0.4, 0.82);
  }
}

// ── 分馆 B：吉他全调式指法与现代流行指法可视化图鉴（26 组完整图谱） ──
const GUITAR_FINGERING_ATLAS = [
  // 1. CAGED 五把位系统 (5 组)
  {
    id: "caged-e",
    category: "caged",
    title: "E 型把位 (E-Form · 第 1 核心把位)",
    subtitle: "根音在 6、4、1 弦 · 最常用横按与大调音阶骨架",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    chordIntervals: [0, 4, 7],
    charSemitone: 11,
    windowShift: -1,
    windowSpan: 4,
    anchorFingerRule: "中指(2)按 6 弦根音，食指(1)管低 1 品导音，无名指(3)/小指(4)管高 2 品",
    tips: [
      "【口诀】中指锁死 6 弦根音，四品一指不移把，上下贯通两八度。",
      "【横按要领】食指微侧用骨棱贴品丝后沿，拇指在琴颈背面正对中指。",
      "【实战场景】流行大横按伴奏、摇滚 Riff 与同把位大/小调五声无缝切换。",
    ],
  },
  {
    id: "caged-d",
    category: "caged",
    title: "D 型把位 (D-Form · 顺接高三品把位)",
    subtitle: "根音在 4、2 弦 · 高音区三弦组转位与歌唱旋律核心",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    chordIntervals: [0, 4, 7],
    charSemitone: 11,
    windowShift: 1,
    windowSpan: 5,
    anchorFingerRule: "食指(1)按 4 弦根音，小指(4)按 2 弦八度根音，2 弦因定弦需右移 1 品",
    tips: [
      "【口诀】食指 4 弦找根音，3-2-1 弦三角阵，省去低音更清脆。",
      "【避坑】G 弦到 B 弦是大三度定弦，跨到 2 弦时手型务必整体向高品顺移 1 品。",
    ],
  },
  {
    id: "caged-c",
    category: "caged",
    title: "C 型把位 (C-Form · 中把位指弹与分解枢纽)",
    subtitle: "根音在 5、2 弦 · 最适合指弹分解、大七阶梯和弦与内声部加花",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    chordIntervals: [0, 4, 7],
    charSemitone: 11,
    windowShift: 4,
    windowSpan: 4,
    anchorFingerRule: "小指(4)按 5 弦根音，中指(2)按 4 弦三音，食指(1)按 2 弦高八度根音",
    tips: [
      "【口诀】小指 5 弦定根基，4-3-2 弦阶梯排，Neo-Soul 大七最温润。",
      "【实战】小指按稳 5 弦根音后，食指与无名指可在 1–3 弦自由弹出 sus4 与 add9 加花。",
    ],
  },
  {
    id: "caged-a",
    category: "caged",
    title: "A 型把位 (A-Form · 5 弦根音主力把位)",
    subtitle: "根音在 5、3 弦 · 流行封闭和弦、Funk 切音与五声串联核心",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    chordIntervals: [0, 4, 7],
    charSemitone: 11,
    windowShift: 6,
    windowSpan: 5,
    anchorFingerRule: "食指(1)按 5 弦根音，无名指(3)小横按 4-3-2 弦，食指尖轻触闷掉 6 弦",
    tips: [
      "【口诀】5 弦根音食指抓，无名指肚压三弦，指尖顺带消 6 弦。",
      "【实战】弹奏 m7、maj7、9、11 等现代流行和弦时，A 型把位最符合人体工学。",
    ],
  },
  {
    id: "caged-g",
    category: "caged",
    title: "G 型把位 (G-Form · 宽音域双音加花把位)",
    subtitle: "根音在 6、3、1 弦 · Hendrix / Mayer 双音击勾弦加花母体",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    chordIntervals: [0, 4, 7],
    charSemitone: 11,
    windowShift: 9,
    windowSpan: 4,
    anchorFingerRule: "小指(4)按 6 弦根音，食指(1)横按 4-3-2 弦内声部，中指/无名指击弦加花",
    tips: [
      "【口诀】省略全按抓中段，食指平铺 4-3-2，击勾双音味道足。",
      "【实战】不必死磕全封闭 G 型大横按；只抓『食指横按 4-3-2 弦 + 无名指锤击』即是纯正 R&B 伴奏。",
    ],
  },

  // 2. 每弦三音 (3NP) 全七调式与和声/旋律小调系统 (9 组)
  {
    id: "3np-ionian",
    category: "modes3np",
    title: "Ionian 自然大调 · 每弦三音 (3NP)",
    subtitle: "1 2 3 4 5 6 7 · 全全半全全全半 · 高速交替拨弦与连奏基准",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    chordIntervals: [0, 4, 7, 11],
    charSemitone: 11,
    windowShift: -1,
    windowSpan: 6,
    anchorFingerRule: "6/5 弦 1-2-4（全-全扩张），4/3 弦 1-3-4（全-半），2/1 弦 1-2-4",
    tips: [
      "【口诀】每弦固定三颗音，下上拨弦永对称；跨五品时拇指下移送手腕。",
      "【灵魂音】大七度（7）与大三度（3）奠定阳光稳定的大调主功能。",
    ],
  },
  {
    id: "3np-dorian",
    category: "modes3np",
    title: "Dorian 多利亚调式 · 每弦三音 (3NP)",
    subtitle: "1 2 b3 4 5 ♮6 b7 · 灵魂特征音【还原6】· Santana / 爵士放克首选小调",
    intervals: [0, 2, 3, 5, 7, 9, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 9,
    windowShift: -1,
    windowSpan: 5,
    anchorFingerRule: "6 弦 1-3-4（全-半），5/4 弦 1-2-4，重拍长音务必强调玫红色【还原6音】",
    tips: [
      "【秒懂公式】自然小调 + 升高第 6 级（♮6）= 小调的酷感 + 大调的明朗。",
      "【实战】在 m7 → IV7（如 Dm7 → G7）律动上，落点瞄准玫红色 6 音（B 音）立刻出味。",
    ],
  },
  {
    id: "3np-phrygian",
    category: "modes3np",
    title: "Phrygian 弗里几亚调式 · 每弦三音 (3NP)",
    subtitle: "1 b2 b3 4 5 b6 b7 · 灵魂特征音【降2】· 西班牙弗拉门戈与金属暗黑张力",
    intervals: [0, 1, 3, 5, 7, 8, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 1,
    windowShift: 0,
    windowSpan: 5,
    anchorFingerRule: "6/5 弦均为 1-2-4（半-全），食指(1)根音与中指(2)降二音紧贴半音",
    tips: [
      "【秒懂公式】自然小调 + 降低第 2 级（b2）= 紧贴主音上方的半音异域压迫感。",
      "【实战】多用 1→2 指在根音与 b2 音之间做快速击勾颤音，常配 i - bII 和声进行。",
    ],
  },
  {
    id: "3np-lydian",
    category: "modes3np",
    title: "Lydian 利底亚调式 · 每弦三音 (3NP)",
    subtitle: "1 2 3 #4 5 6 7 · 灵魂特征音【升4/#11】· Satriani / 电影配乐星空悬浮感",
    intervals: [0, 2, 4, 6, 7, 9, 11],
    chordIntervals: [0, 4, 7, 11],
    charSemitone: 6,
    windowShift: -1,
    windowSpan: 6,
    anchorFingerRule: "在大三度(3)高半音处按响玫红色【#4音】，彻底消除自然四度的浑浊冲突",
    tips: [
      "【秒懂公式】自然大调 + 升高第 4 级（#4/#11）= 最明亮、无重力的梦幻大调。",
      "【实战】在 maj7 和弦上长停 #4 音并配合宽幅揉弦，瞬间营造太空漂浮感。",
    ],
  },
  {
    id: "3np-mixolydian",
    category: "modes3np",
    title: "Mixolydian 混合利底亚 · 每弦三音 (3NP)",
    subtitle: "1 2 3 4 5 6 b7 · 灵魂特征音【降7】· 属七和弦、Blues-Rock 与放克律动",
    intervals: [0, 2, 4, 5, 7, 9, 10],
    chordIntervals: [0, 4, 7, 10],
    charSemitone: 10,
    windowShift: -1,
    windowSpan: 6,
    anchorFingerRule: "围绕大三度(3)与玫红色小七度(b7)导向音展开，可随时加 b3 蓝调擦音",
    tips: [
      "【秒懂公式】自然大调 + 降低第 7 级（b7）= 既有大调阳光又有蓝调摇摆。",
      "【实战】在 I7 - bVII - IV 摇滚进行或属七和弦上，从 b3 锤击到 3 再落向 b7。",
    ],
  },
  {
    id: "3np-aeolian",
    category: "modes3np",
    title: "Aeolian 自然小调 · 每弦三音 (3NP)",
    subtitle: "1 2 b3 4 5 b6 b7 · 灵魂特征音【降6】· 流行抒情、影视与摇滚标准小调",
    intervals: [0, 2, 3, 5, 7, 8, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 8,
    windowShift: -1,
    windowSpan: 5,
    anchorFingerRule: "6/5 弦同为 1-3-4（全-半）对称手型，b6 到 5 的半音下行最具伤感叙事感",
    tips: [
      "【秒懂公式】1 2 b3 4 5 b6 b7，玫红色【b6 音】倾向半音下行解决到五音（5）。",
      "【实战】6 弦与 5 弦指型完全一致，最适合做八度跳弦与六连音高速模进。",
    ],
  },
  {
    id: "3np-locrian",
    category: "modes3np",
    title: "Locrian 洛克里亚调式 · 每弦三音 (3NP)",
    subtitle: "1 b2 b3 4 b5 b6 b7 · 灵魂特征音【降5】· 半减七和弦 (m7b5) 专属配属音阶",
    intervals: [0, 1, 3, 5, 6, 8, 10],
    chordIntervals: [0, 3, 6, 10],
    charSemitone: 6,
    windowShift: 0,
    windowSpan: 5,
    anchorFingerRule: "食指(1)根音后立即接 b2 与 b5 减五度，专为小调 iiø7 过渡至 V7 设计",
    tips: [
      "【秒懂公式】连五音都被降半音（b5），是唯一没有稳定纯五度的极暗调式。",
      "【实战】无需单独特立独行，在小调 iiø7 - V7b9 - i 的第一小节使用最自然。",
    ],
  },
  {
    id: "3np-harmonic-minor",
    category: "modes3np",
    title: "Harmonic Minor 和声小调 · 每弦三音 (3NP)",
    subtitle: "1 2 b3 4 5 b6 ♮7 · 灵魂特征音【还原7导音】· 古典、新古典速弹与小调 V7",
    intervals: [0, 2, 3, 5, 7, 8, 11],
    chordIntervals: [0, 3, 7, 11],
    charSemitone: 11,
    windowShift: -1,
    windowSpan: 6,
    anchorFingerRule: "b6 到 ♮7 跨三个半音（增二度），在 2/1 弦上形成极具戏剧性的古典张力",
    tips: [
      "【秒懂公式】自然小调 + 升高第 7 级（♮7 导音）= 制造强烈指向主音的半音引力。",
      "【实战】遇到小调里的属七和弦（如 Am 调里的 E7），立刻把 G 升为 G# 即是和声小调。",
    ],
  },
  {
    id: "3np-melodic-minor",
    category: "modes3np",
    title: "Melodic Minor 爵士旋律小调 · 每弦三音 (3NP)",
    subtitle: "1 2 b3 4 5 ♮6 ♮7 · 小三配大六大七 · 现代爵士小调与 Lydian Dominant 母体",
    intervals: [0, 2, 3, 5, 7, 9, 11],
    chordIntervals: [0, 3, 7, 11],
    charSemitone: 11,
    windowShift: -1,
    windowSpan: 6,
    anchorFingerRule: "前半段是小调（1-2-b3），后半段全是大调（4-5-6-7），兼具忧郁与现代光泽",
    tips: [
      "【秒懂公式】把自然大调的 3 音降半音（1 2 b3 4 5 6 7），是现代爵士小调即兴的总钥匙。",
      "【进阶】从它的第 4 级弹起就是 Lydian Dominant，从第 7 级弹起就是 Altered 变化音阶！",
    ],
  },

  // 3. 五声音阶与蓝调 5 把位串联系统 (6 组)
  {
    id: "penta-box1",
    category: "pentablues",
    title: "小调五声 & 蓝调 · 第 1 把位 (Box 1 + Blue Note)",
    subtitle: "1 b3 4 (b5) 5 b7 · 6 弦根音黄金主把位 · 摇滚与蓝调独奏万用基石",
    intervals: [0, 3, 5, 6, 7, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 6,
    windowShift: 0,
    windowSpan: 4,
    anchorFingerRule: "食指(1)锚定 6 弦根音，无名指(3)负责 3/2 弦全音推弦，玫红点为【b5蓝调音】",
    tips: [
      "【推弦甜点】3 弦 4 音推向 5 音、2 弦 b7 推向根音是全球吉他手最常用的黄金推弦位。",
      "【蓝调音用法】玫红色 b5 音（Blue Note）只作半音滑过（4→b5→5），切勿死板长停。",
    ],
  },
  {
    id: "penta-box2",
    category: "pentablues",
    title: "小调五声 & 蓝调 · 第 2 把位 (Box 2 · BB King 甜点区)",
    subtitle: "与关系大调五声同型 · 1、2、3 弦高把位歌唱推弦核心区",
    intervals: [0, 3, 5, 6, 7, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 6,
    windowShift: 2,
    windowSpan: 4,
    anchorFingerRule: "中指(2)按 6 弦 b3 音（即关系大调根音），食指与无名指在 2、1 弦展开歌唱乐句",
    tips: [
      "【口诀】Box 1 往高品走两格就是 Box 2，2 弦根音配合 1 弦推弦正是 BB King 蝴蝶揉弦区。",
    ],
  },
  {
    id: "penta-box3",
    category: "pentablues",
    title: "小调五声 & 蓝调 · 第 3 把位 (Box 3 · 中把位枢纽)",
    subtitle: "根音位于 5 弦与 2 弦 · 衔接低把位与高把位的桥梁",
    intervals: [0, 3, 5, 6, 7, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 6,
    windowShift: 4,
    windowSpan: 5,
    anchorFingerRule: "无名指(3)按 5 弦根音，2 弦指型因大三度定弦向高品顺移 1 格",
    tips: [
      "【实战】常从 Box 2 在 3 弦上用无名指滑音（Slide）直接冲入 Box 3 的 2 弦甜点区。",
    ],
  },
  {
    id: "penta-box4",
    category: "pentablues",
    title: "小调五声 & 蓝调 · 第 4 把位 (Box 4 · 5 弦根音主力区)",
    subtitle: "食指锚定 5 弦根音 · 对应 Am 型封闭和弦的即兴主战场",
    intervals: [0, 3, 5, 6, 7, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 6,
    windowShift: 7,
    windowSpan: 4,
    anchorFingerRule: "食指(1)按 5 弦根音，结构犹如将 Box 1 整体下移一根弦",
    tips: [
      "【口诀】弹 5 弦根音小七和弦（A 型 m7）时，手下直接就是 Box 4，伴奏加花一体成型。",
    ],
  },
  {
    id: "penta-box5",
    category: "pentablues",
    title: "小调五声 & 蓝调 · 第 5 把位 (Box 5 · 回归 Box 1 前哨)",
    subtitle: "小指/无名指位于 6 弦根音 · 向右滑动 2 品即无缝连回高八度 Box 1",
    intervals: [0, 3, 5, 6, 7, 10],
    chordIntervals: [0, 3, 7, 10],
    charSemitone: 6,
    windowShift: 9,
    windowSpan: 4,
    anchorFingerRule: "食指(1)从 6 弦 b7 音起步，无名指(3)落在 6 弦根音，完成五把位闭环",
    tips: [
      "【口诀】Box 5 右侧紧贴 Box 1，常作高八度 Box 1 往下行滑退时的黄金缓冲站。",
    ],
  },
  {
    id: "penta-highway",
    category: "pentablues",
    title: "全指板 2-3 指对角线滑音高速公路 (Diagonal Highway)",
    subtitle: "1 2 3 5 6 · 跨三个八度对角线贯通 · 彻底告别『爬格子盒子感』",
    intervals: [0, 2, 4, 7, 9],
    chordIntervals: [0, 4, 7],
    charSemitone: 9,
    windowShift: -1,
    windowSpan: 9,
    anchorFingerRule: "每两弦固定『食指(1)-无名指(3)』两品格，无名指顺势右滑 2 品即升入下一八度",
    tips: [
      "【秒懂秘籍】为什么大师的五声音阶丝滑连贯？因为他们斜着弹！每次在无名指上直接滑高 2 品，一套『1-3 指』动作即可从第 2 品一路滑到第 14 品。",
    ],
  },

  // 4. 现代流行 / Neo-Soul / Funk / 摇滚实战指法大全 (6 组)
  {
    id: "pop-open-drone",
    category: "modernpop",
    title: "现代流行高把位空弦共鸣指法 (Open-String Drone Voicings)",
    subtitle: "保留 1、2 弦 B/E 空弦持续发光 · 左手在 5-4-3 弦平行滑动",
    intervals: [0, 2, 4, 7, 11],
    chordIntervals: [0, 4, 7, 14],
    charSemitone: 2,
    windowShift: 0,
    windowSpan: 8,
    customFrets: [
      { s: 5, fret: 0, finger: "0", deg: "1", role: "root" },
      { s: 4, fret: 7, finger: "1", deg: "1", role: "root" },
      { s: 3, fret: 9, finger: "3", deg: "5", role: "chord" },
      { s: 2, fret: 9, finger: "4", deg: "9", role: "char" },
      { s: 1, fret: 0, finger: "0", deg: "5", role: "chord" },
      { s: 0, fret: 0, finger: "0", deg: "1", role: "root" },
    ],
    anchorFingerRule: "食指(1)按 5 弦、无名指(3)按 4 弦、小指(4)按 3 弦；手掌拱起让 1、2 空弦自由延音",
    tips: [
      "【实战口诀】同一手型在 2 品(Badd11)、4 品(C#m7)、6 品(D#m7b5)、7 品(E5/9)、9 品(F#m11) 平行移动，1、2 空弦营造灿烂星河声场。",
      "【手型要领】指尖垂直立起，虎口绝对不要贴死琴颈下沿，防止误闷 1、2 空弦。",
    ],
  },
  {
    id: "pop-thumb-mayer",
    category: "modernpop",
    title: "John Mayer / Hendrix 拇指扣弦与 R&B 双音加花指法",
    subtitle: "拇指(T)扣 6 弦根音并闷 5 弦 · 解放小指与无名指做击勾弦旋律加花",
    intervals: [0, 2, 4, 5, 7, 9],
    chordIntervals: [0, 4, 7],
    charSemitone: 9,
    windowShift: 0,
    windowSpan: 4,
    relativeCustomVoicing: [
      { s: 5, rel: 0, finger: "T", deg: "1", role: "root" },
      { s: 4, rel: null },
      { s: 3, rel: 2, finger: "3", deg: "5", role: "chord" },
      { s: 2, rel: 1, finger: "2", deg: "3", role: "chord" },
      { s: 1, rel: 0, finger: "1", deg: "5", role: "chord" },
      { s: 0, rel: 2, finger: "4", deg: "6", role: "char" },
    ],
    anchorFingerRule: "拇指(T)从上方扣住 6 弦根音，食指(1)小横按 2-1 弦，小指(4)自由击勾 6 音与 9 音",
    tips: [
      "【为什么不用大横按？】食指大横按会锁死其余三指；改用拇指 T 扣 6 弦后，无名指与小指可随时在 4、3、2、1 弦做 R&B 双音锤勾（5h7p5）。",
    ],
  },
  {
    id: "pop-neosoul-m9",
    category: "modernpop",
    title: "Neo-Soul 小九 / 大九阶梯横按与滑弦指法 (m9 / maj9)",
    subtitle: "中指(2)按 5 弦根音 + 食指(1)按 b3 + 无名指(3)横按 3-2-1 弦",
    intervals: [0, 2, 3, 7, 10],
    chordIntervals: [0, 3, 7, 10, 14],
    charSemitone: 2,
    windowShift: 5,
    windowSpan: 4,
    relativeCustomVoicing: [
      { s: 5, rel: null },
      { s: 4, rel: 7, finger: "2", deg: "1", role: "root" },
      { s: 3, rel: 5, finger: "1", deg: "b3", role: "chord" },
      { s: 2, rel: 7, finger: "3", deg: "b7", role: "chord" },
      { s: 1, rel: 7, finger: "3", deg: "9", role: "char" },
      { s: 0, rel: 7, finger: "3", deg: "5", role: "chord" },
    ],
    anchorFingerRule: "中指(2)按 5 弦根音，食指(1)按 4 弦，无名指(3)第一指节平铺横按 3-2-1 弦",
    tips: [
      "【Neo-Soul 招牌动作】先在低 1 品拨响整组和弦，瞬间整体半音滑入目标把位，再用小指在 1 弦高 2 品点缀 11 音。",
    ],
  },
  {
    id: "pop-funk-triad",
    category: "modernpop",
    title: "Funk / 日系 City Pop 四弦紧凑切音指法 (9th / 13th Voicing)",
    subtitle: "主动舍弃浑浊低音 · 聚焦 4-3-2-1 弦清脆高频与十六分左手切音",
    intervals: [0, 2, 4, 9, 10],
    chordIntervals: [0, 4, 10, 14, 21],
    charSemitone: 9,
    windowShift: 6,
    windowSpan: 4,
    relativeCustomVoicing: [
      { s: 5, rel: null },
      { s: 4, rel: 7, finger: "2", deg: "1", role: "root" },
      { s: 3, rel: 6, finger: "1", deg: "3", role: "chord" },
      { s: 2, rel: 7, finger: "3", deg: "b7", role: "chord" },
      { s: 1, rel: 7, finger: "3", deg: "9", role: "char" },
      { s: 0, rel: 9, finger: "4", deg: "13", role: "char" },
    ],
    anchorFingerRule: "中指(2)5弦、食指(1)4弦3音、无名指(3)横按3-2弦(b7与9)、小指(4)按1弦13音",
    tips: [
      "【乐队混音秘诀】低音交给贝斯，吉他只抓高四弦的 3-b7-9-13，配合左手『按响即松指压（不离弦）』即可弹出刀刻般的 Funk 切音。",
    ],
  },
  {
    id: "pop-drop2-voice",
    category: "modernpop",
    title: "现代爵士与流行抒情 Drop 2 四弦声部连接指法",
    subtitle: "4-3-2-1 弦每弦一音 · 1 弦最高音天然形成旋律线（Chord Melody 基石）",
    intervals: [0, 4, 7, 11],
    chordIntervals: [0, 4, 7, 11],
    charSemitone: 11,
    windowShift: 2,
    windowSpan: 5,
    relativeCustomVoicing: [
      { s: 5, rel: null },
      { s: 4, rel: null },
      { s: 3, rel: 2, finger: "1", deg: "5", role: "chord" },
      { s: 2, rel: 4, finger: "3", deg: "1", role: "root" },
      { s: 1, rel: 4, finger: "4", deg: "3", role: "chord" },
      { s: 0, rel: 2, finger: "2", deg: "7", role: "char" },
    ],
    anchorFingerRule: "食指(1)4弦、无名指(3)3弦、小指(4)2弦、中指(2)1弦，四指各司一弦",
    tips: [
      "【独奏伴奏一体】将密集和弦次高音降八度即得 Drop 2，高音旋律始终浮在 1 弦最顶层，独奏时和声与旋律同时清晰呈现。",
    ],
  },
  {
    id: "pop-octave-spread",
    category: "modernpop",
    title: "现代摇滚 / J-Rock 八度双音与民谣十度宽音程指法",
    subtitle: "隔一弦高两品(5-3弦)或高三品(4-2弦) · 食指指腹自然闷死中间弦",
    intervals: [0, 2, 4, 7, 9, 11],
    chordIntervals: [0, 4, 12],
    charSemitone: 4,
    windowShift: 2,
    windowSpan: 5,
    relativeCustomVoicing: [
      { s: 5, rel: null },
      { s: 4, rel: 3, finger: "1", deg: "1", role: "root" },
      { s: 3, rel: null },
      { s: 2, rel: 5, finger: "4", deg: "1", role: "root" },
      { s: 1, rel: null },
      { s: 0, rel: null },
    ],
    anchorFingerRule: "食指(1)按 5 弦根音并用指肚闷死 4/6/2/1 弦，小指(4)按 3 弦高 2 品八度音",
    tips: [
      "【口诀】5-3 弦隔两品是八度，4-2 弦隔三品是八度；放开手腕扫弦，因为其余弦全被食指指腹消音，只会响起干净宽广的八度旋律线！",
    ],
  },
];

computeGuitarAtlasNodes = function (pattern, rootPc = state.root) {
  const openMidisHighToLow = [64, 59, 55, 50, 45, 40];
  const base6thFret = mod(rootPc - 4, 12);

  if (pattern.customFrets) {
    return pattern.customFrets.map((n) => ({
      ...n,
      midi: openMidisHighToLow[n.s] + n.fret,
      noteName: noteName(mod(openMidisHighToLow[n.s] + n.fret, 12)),
    }));
  }

  if (pattern.relativeCustomVoicing) {
    const shift = base6thFret === 0 && pattern.windowShift > 0 ? 0 : base6thFret;
    const nodes = [];
    pattern.relativeCustomVoicing.forEach((item) => {
      if (item.rel === null || item.rel === undefined) return;
      let fret = (shift + item.rel) % 12;
      if (fret < 1 && item.rel > 0) fret += 12;
      const midi = openMidisHighToLow[item.s] + fret;
      nodes.push({
        s: item.s,
        fret,
        finger: item.finger,
        deg: item.deg,
        role: item.role,
        midi,
        noteName: noteName(mod(midi, 12)),
      });
    });
    return nodes;
  }

  let winStart = base6thFret + (pattern.windowShift || 0);
  if (winStart < 0) winStart += 12;
  if (winStart > 10) winStart -= 12;
  winStart = Math.max(0, winStart);
  const winEnd = Math.min(15, winStart + (pattern.windowSpan || 4));

  const scaleSet = new Set(pattern.intervals.map((iv) => mod(rootPc + iv, 12)));
  const chordSet = new Set((pattern.chordIntervals || [0, 4, 7]).map((iv) => mod(rootPc + iv, 12)));
  const charPc = pattern.charSemitone !== undefined ? mod(rootPc + pattern.charSemitone, 12) : null;

  const degLabelMap = {
    0: "1", 1: "b2", 2: "2", 3: "b3", 4: "3", 5: "4",
    6: pattern.id.includes("lydian") ? "#4" : "b5",
    7: "5", 8: "b6", 9: "6", 10: "b7", 11: "7",
  };

  const nodes = [];
  for (let s = 5; s >= 0; s--) {
    const openMidi = openMidisHighToLow[s];
    const stringNodes = [];
    for (let fret = winStart; fret <= winEnd; fret++) {
      const midi = openMidi + fret;
      const pc = mod(midi, 12);
      if (!scaleSet.has(pc)) continue;
      const relSemi = mod(pc - rootPc, 12);
      const deg = degLabelMap[relSemi] || `${relSemi}`;
      const role = relSemi === 0 ? "root" : (charPc !== null && pc === charPc) ? "char" : chordSet.has(pc) ? "chord" : "scale";
      let finger = "1";
      if (fret === 0) {
        finger = "0";
      } else {
        const offsetFromIndex = fret - Math.max(1, winStart);
        finger = offsetFromIndex <= 0 ? "1" : offsetFromIndex === 1 ? "2" : offsetFromIndex === 2 ? "3" : "4";
      }
      stringNodes.push({
        s,
        fret,
        finger,
        deg,
        role,
        midi,
        noteName: noteName(pc),
      });
    }
    if (pattern.category === "modes3np" && stringNodes.length > 3) {
      stringNodes.length = 3;
    }
    if (pattern.category === "modes3np" && stringNodes.length === 3) {
      const span1 = stringNodes[1].fret - stringNodes[0].fret;
      stringNodes[0].finger = stringNodes[0].fret === 0 ? "0" : "1";
      stringNodes[1].finger = "2";
      stringNodes[2].finger = "4";
      if (span1 === 2 && stringNodes[2].fret - stringNodes[1].fret === 1) {
        stringNodes[1].finger = "3";
      }
    }
    nodes.push(...stringNodes);
  }
  return nodes;
}

renderWesternTermsLibrary = function () {
  const catWrap = document.getElementById("termCategoryTabs");
  const tbody = document.getElementById("termsTableBody");
  const badge = document.getElementById("termCountBadge");
  if (!catWrap || !tbody) return;

  const categories = ["all", ...new Set(WESTERN_TERMS_LIBRARY.map((t) => t.cat))];
  catWrap.innerHTML = categories
    .map((c) => {
      const active = (state.termCategory || "all") === c;
      return `<button type="button" class="segment ${active ? "active" : ""}" data-term-cat="${escapeHtml(c)}">${c === "all" ? (isEnglish() ? "All categories" : "全部类别") : escapeHtml(c)}</button>`;
    })
    .join("");

  const q = (state.termSearch || "").trim().toLowerCase();
  const filtered = WESTERN_TERMS_LIBRARY.filter((item) => {
    const matchCat = (state.termCategory || "all") === "all" || item.cat === state.termCategory;
    if (!matchCat) return false;
    if (!q) return true;
    const hay = `${item.cat} ${item.zh} ${item.it} ${item.de} ${item.fr} ${item.en} ${item.desc}`.toLowerCase();
    return hay.includes(q);
  });

  if (badge) badge.textContent = isEnglish() ? `${filtered.length} / ${WESTERN_TERMS_LIBRARY.length} terms` : `${filtered.length} / ${WESTERN_TERMS_LIBRARY.length} 条术语`;

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--muted);">${isEnglish() ? "No matching term. Shorten the keyword or switch to All categories." : "未找到匹配的术语，请缩短关键词或切换至「全部类别」。"}</td></tr>`;
    applyLanguageToRoot(tbody);
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (item) => `
        <tr>
          <td><span class="term-cat-pill">${escapeHtml(item.cat)}</span></td>
          <td class="term-lang-primary">
            <div data-no-lang>${escapeHtml(item.zh)}</div>
            <button type="button" class="chip-btn" style="margin-top:4px;min-height:24px;padding:0 8px;font-size:11.5px;" data-term-demo="${escapeHtml(item.demo || "piano")}">${isEnglish() ? "Play" : "试听"}</button>
          </td>
          <td class="term-lang-it">${escapeHtml(item.it)}</td>
          <td class="term-lang-de">${escapeHtml(item.de)}</td>
          <td class="term-lang-fr">${escapeHtml(item.fr)}</td>
          <td class="term-lang-en">${escapeHtml(item.en)}</td>
          <td class="term-desc-cell">${escapeHtml(isBeginnerLevel() ? plainTerm(item.desc) : item.desc)}</td>
        </tr>
      `
    )
    .join("");
  applyLanguageToRoot(catWrap);
  applyLanguageToRoot(tbody);
}

renderGuitarFingeringAtlas = function () {
  const rootSelect = document.getElementById("gfRootSelect");
  const patternGrid = document.getElementById("gfPatternSelectorGrid");
  const fretboardCard = document.getElementById("gfFretboardCard");
  const advicePanel = document.getElementById("gfAdvicePanel");
  if (!patternGrid || !fretboardCard || !advicePanel) return;

  if (rootSelect) {
    rootSelect.innerHTML = NOTE_NAMES.sharp
      .map((n, idx) => `<option value="${idx}" ${idx === state.root ? "selected" : ""}>${noteName(idx)} ${isEnglish() ? "root" : "主音 / 根音"}</option>`)
      .join("");
    rootSelect.value = String(state.root);
    applyLanguageToRoot(rootSelect);
  }

  document.querySelectorAll("[data-gf-cat]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.gfCat === state.gfCategory);
  });
  document.querySelectorAll("[data-gf-label]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.gfLabel === state.gfLabelMode);
  });

  const catPatterns = GUITAR_FINGERING_ATLAS.filter((p) => p.category === state.gfCategory);
  if (!catPatterns.some((p) => p.id === state.gfPatternId)) {
    state.gfPatternId = catPatterns[0]?.id || GUITAR_FINGERING_ATLAS[0].id;
  }
  const activePattern = GUITAR_FINGERING_ATLAS.find((p) => p.id === state.gfPatternId) || GUITAR_FINGERING_ATLAS[0];

  patternGrid.innerHTML = catPatterns
    .map(
      (p) => `
        <button type="button" class="gf-pattern-card ${p.id === activePattern.id ? "active" : ""}" data-gf-pattern="${escapeHtml(p.id)}">
          <strong>${escapeHtml(p.title)}</strong>
          <span>${escapeHtml(p.anchorFingerRule.split("，")[0])}</span>
          <small>${escapeHtml(p.subtitle)}</small>
        </button>
      `
    )
    .join("");

  const nodes = computeGuitarAtlasNodes(activePattern, state.root);
  const nonZero = nodes.filter((n) => n.fret > 0).map((n) => n.fret);
  const minFret = nonZero.length ? Math.min(...nonZero) : 1;
  const maxFret = nodes.length ? Math.max(...nodes.map((n) => n.fret)) : 4;

  const fretCount = 15;
  const leftPad = 68;
  const fretWidth = 48;
  const topPad = 42;
  const stringGap = 24;
  const svgWidth = leftPad + (fretCount + 1) * fretWidth + 32;
  const svgHeight = topPad + 5 * stringGap + 56;
  const stringLabels = ["1弦 e", "2弦 B", "3弦 G", "4弦 D", "5弦 A", "6弦 E"];

  const boxX1 = leftPad + Math.max(1, minFret) * fretWidth;
  const boxX2 = leftPad + (Math.max(minFret, maxFret) + 1) * fretWidth;
  const positionBoxSvg = Number.isFinite(minFret) && minFret <= 15
    ? `
      <rect x="${boxX1}" y="${topPad - 14}" width="${Math.max(fretWidth, boxX2 - boxX1)}" height="${5 * stringGap + 28}" rx="10" fill="rgba(99, 102, 241, 0.1)" stroke="rgba(129, 140, 248, 0.42)" stroke-dasharray="5 4" stroke-width="1.5" />
      <text x="${(boxX1 + boxX2) / 2}" y="${topPad - 20}" text-anchor="middle" fill="#a5b4fc" font-size="11" font-weight="800">把位活动区：第 ${minFret} – ${maxFret} 品（${escapeHtml(activePattern.anchorFingerRule)}）</text>
    `
    : "";

  let fretsSvg = "";
  const inlayFrets = new Set([3, 5, 7, 9, 12, 15]);
  for (let f = 0; f <= fretCount; f++) {
    const fx = leftPad + (f + 1) * fretWidth;
    const isNut = f === 0;
    fretsSvg += `<line x1="${fx}" y1="${topPad}" x2="${fx}" y2="${topPad + 5 * stringGap}" stroke="${isNut ? "#e2e8f0" : "rgba(148,163,184,0.38)"}" stroke-width="${isNut ? 4.5 : 1.6}" />`;
    const centerX = fx - fretWidth / 2;
    fretsSvg += `<text x="${centerX}" y="${topPad + 5 * stringGap + 26}" text-anchor="middle" fill="${inlayFrets.has(f) ? "#fde68a" : "#94a3b8"}" font-size="11" font-weight="800">${f === 0 ? (isEnglish() ? "open" : "空弦0") : (isEnglish() ? `${f}` : `${f}品`)}</text>`;
    if (inlayFrets.has(f)) {
      if (f === 12) {
        fretsSvg += `<circle cx="${centerX}" cy="${topPad + 1.5 * stringGap}" r="4" fill="rgba(148,163,184,0.22)" />`;
        fretsSvg += `<circle cx="${centerX}" cy="${topPad + 3.5 * stringGap}" r="4" fill="rgba(148,163,184,0.22)" />`;
      } else {
        fretsSvg += `<circle cx="${centerX}" cy="${topPad + 2.5 * stringGap}" r="4.5" fill="rgba(148,163,184,0.22)" />`;
      }
    }
  }

  let stringsSvg = "";
  for (let s = 0; s < 6; s++) {
    const sy = topPad + s * stringGap;
    const thickness = 1.2 + s * 0.35;
    stringsSvg += `<line x1="${leftPad + fretWidth}" y1="${sy}" x2="${leftPad + (fretCount + 1) * fretWidth}" y2="${sy}" stroke="rgba(226,232,240,0.68)" stroke-width="${thickness.toFixed(2)}" />`;
    stringsSvg += `<text x="${leftPad - 8}" y="${sy + 4}" text-anchor="end" fill="#cbd5e1" font-size="11.5" font-weight="800">${stringLabels[s]}</text>`;
  }

  const nodesSvg = nodes
    .map((n, idx) => {
      const cx = leftPad + (n.fret + 0.5) * fretWidth;
      const cy = topPad + n.s * stringGap;
      const fill = n.role === "root" ? "#f59e0b" : n.role === "char" ? "#f43f5e" : n.role === "chord" ? "#6366f1" : "#0ea5e9";
      const stroke = n.role === "root" ? "#fef3c7" : n.role === "char" ? "#fecdd3" : "#e0e7ff";
      const textColor = n.role === "root" ? "#0f172a" : "#ffffff";
      const label = state.gfLabelMode === "finger"
        ? n.finger
        : state.gfLabelMode === "degree"
          ? n.deg
          : n.noteName;
      const subHint = state.gfLabelMode === "finger" ? `${n.noteName}(${n.deg})` : `指法:${n.finger}`;
      return `
        <g class="gf-fret-node" data-gf-node-idx="${idx}" data-gf-midi="${n.midi}" title="第 ${n.s + 1} 弦 ${n.fret} 品 · 音名 ${n.noteName} · 度数 ${n.deg} · 建议指法 [${n.finger}]（点击试听）">
          <circle cx="${cx}" cy="${cy}" r="10.2" fill="${fill}" stroke="${stroke}" stroke-width="1.8" />
          <text x="${cx}" y="${cy + 3.8}" text-anchor="middle" fill="${textColor}" font-size="10.5" font-weight="900">${escapeHtml(label)}</text>
          <text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="#cbd5e1" font-size="8.2" font-weight="750">${escapeHtml(subHint)}</text>
        </g>
      `;
    })
    .join("");

  fretboardCard.innerHTML = `
    <div class="staff-card-header">
      <div>
        <strong>${noteName(state.root)} · ${escapeHtml(activePattern.title)} 可视化指法图（点击任意圆点发声 / 点击上方「动态逐音亮灯演示」）</strong>
        <span>🟡 金色=根音(1) · 🔴 玫红=调式特征音/色彩张力 · 🟣 靛紫=和弦骨干音(3/5/7) · 🔵 蔚蓝=音阶音 · 1=食指 2=中指 3=无名指 4=小指 T=拇指</span>
      </div>
      <span>标注模式：${state.gfLabelMode === "finger" ? "左手指法" : state.gfLabelMode === "degree" ? "音程度数" : "音名"}</span>
    </div>
    <div class="staff-svg-wrap">
      <svg class="staff-svg" viewBox="0 0 ${svgWidth} ${svgHeight}" aria-label="吉他16品可视化指法图">
        ${positionBoxSvg}
        ${fretsSvg}
        ${stringsSvg}
        ${nodesSvg}
      </svg>
    </div>
  `;

  advicePanel.innerHTML = `
    <p class="theory-lead">${escapeHtml(uiText("library.atlasLead"))}</p>
    <article class="gf-advice-card">
      <h4>🎯 当前把位速记口诀与手型要领</h4>
      <p><strong>手型定位：</strong>${escapeHtml(isBeginnerLevel() ? plainTerm(activePattern.anchorFingerRule) : activePattern.anchorFingerRule)}</p>
      <ul>
        ${activePattern.tips.map((t) => `<li>${escapeHtml(isBeginnerLevel() ? plainTerm(t) : t)}</li>`).join("")}
      </ul>
    </article>
    <article class="gf-advice-card">
      <h4>${isBeginnerLevel() ? "🎸 先记住这三件事" : "⚡ 现代流行、Neo-Soul 与调式即兴三大实战铁律"}</h4>
      <ul>
        ${isBeginnerLevel() ? `
          <li><strong>手型舒服优先：</strong>先选一个能按实、不闷音的手型；横按还是拇指扣弦，等弹顺了再换。</li>
          <li><strong>低音交给贝斯：</strong>乐队里吉他不用抢 5、6 弦的低音，弹中高音反而更清楚。</li>
          <li><strong>抓「味道音」：</strong>每个调式都有一个最有特色的音，重拍弹它，味道立刻就出来了。</li>
        ` : `
          <li><strong>横按 vs 拇指扣弦：</strong>需要饱满封闭和声时用食指（1）大横按；需要右手切音与高音弦双音击勾加花（<code>5h7p5</code>）时，改用拇指（<code>T</code>）扣 6 弦根音。</li>
          <li><strong>四弦精简原则（去低音化）：</strong>在乐队、Funk 与 City Pop 编曲中，主动舍弃 5、6 弦浑浊低音，只抓 4-3-2-1 弦的 Drop 2 或九/十三和弦。</li>
          <li><strong>锁定玫红色灵魂特征音：</strong>弹调式绝不是从头到尾爬音阶——在重拍瞄准指板上的玫红色特征音（如 Dorian 的 <code>♮6</code>、Lydian 的 <code>#4</code>），一秒弹出大师味。</li>
        `}
      </ul>
    </article>
  `;

  applyLanguageToRoot(patternGrid);
  applyLanguageToRoot(fretboardCard);
  applyLanguageToRoot(advicePanel);
}

function animateCurrentGuitarAtlasPattern() {
  clearGfAnim();
  const activePattern = GUITAR_FINGERING_ATLAS.find((p) => p.id === state.gfPatternId) || GUITAR_FINGERING_ATLAS[0];
  const nodes = computeGuitarAtlasNodes(activePattern, state.root);
  if (!nodes.length) return;
  const ordered = nodes
    .map((n, idx) => ({ ...n, idx }))
    .sort((a, b) => a.midi - b.midi || b.s - a.s);
  const ctx = getAudioContext();
  ordered.forEach((item, step) => {
    const delaySec = step * 0.19;
    triggerMidi(item.midi, ctx.currentTime + 0.02 + delaySec, 0.34, 0.86);
    gfAnimTimers.push(
      window.setTimeout(() => {
        document.querySelectorAll(".playing-gf-node").forEach((el) => el.classList.remove("playing-gf-node"));
        const nodeEl = document.querySelector(`[data-gf-node-idx="${item.idx}"]`);
        if (nodeEl) nodeEl.classList.add("playing-gf-node");
      }, Math.round(delaySec * 1000))
    );
  });
  gfAnimTimers.push(
    window.setTimeout(() => {
      document.querySelectorAll(".playing-gf-node").forEach((el) => el.classList.remove("playing-gf-node"));
    }, ordered.length * 190 + 250)
  );
  showToast(`正在逐音演示：${noteName(state.root)} ${activePattern.title}`, "info");
}

playCurrentGuitarAtlasPattern = function () {
  clearGfAnim();
  const activePattern = GUITAR_FINGERING_ATLAS.find((p) => p.id === state.gfPatternId) || GUITAR_FINGERING_ATLAS[0];
  const nodes = computeGuitarAtlasNodes(activePattern, state.root);
  if (!nodes.length) return;
  const sortedMidis = [...new Set(nodes.map((n) => n.midi))].sort((a, b) => a - b);
  const ctx = getAudioContext();
  const isChordStyle = Boolean(activePattern.customFrets || activePattern.relativeCustomVoicing);
  sortedMidis.forEach((m, idx) => {
    const gap = isChordStyle ? 0.06 : 0.14;
    const dur = isChordStyle ? 0.95 : 0.32;
    triggerMidi(m, ctx.currentTime + 0.02 + idx * gap, dur, 0.84);
  });
  showToast(`正在试听：${noteName(state.root)} ${activePattern.title}`, "info");
}

sendGuitarAtlasPatternToTab = function () {
  const activePattern = GUITAR_FINGERING_ATLAS.find((p) => p.id === state.gfPatternId) || GUITAR_FINGERING_ATLAS[0];
  const nodes = computeGuitarAtlasNodes(activePattern, state.root);
  if (!nodes.length) return;
  pushScoreUndoState();

  const isChordVoicing = Boolean(activePattern.customFrets || activePattern.relativeCustomVoicing);
  if (isChordVoicing) {
    const ordered = [...nodes].sort((a, b) => b.s - a.s);
    const colsNeeded = Math.max(4, ordered.length + 1);
    state.tabBeats = colsNeeded;
    state.tabGrid = createEmptyTabGrid(colsNeeded);
    state.tabDurations = Array.from({ length: colsNeeded }, (_, i) => (i === 0 ? "h" : "e"));
    nodes.forEach((n) => {
      state.tabGrid[n.s][0] = String(n.fret);
    });
    ordered.forEach((n, idx) => {
      state.tabGrid[n.s][idx + 1] = String(n.fret);
    });
  } else {
    const ordered = [...nodes].sort((a, b) => a.midi - b.midi);
    const colsNeeded = Math.max(4, ordered.length);
    state.tabBeats = colsNeeded;
    state.tabGrid = createEmptyTabGrid(colsNeeded);
    state.tabDurations = Array.from({ length: colsNeeded }, () => "e");
    ordered.forEach((n, colIdx) => {
      state.tabGrid[n.s][colIdx] = String(n.fret);
    });
  }

  if (els.tabTitleInput) {
    els.tabTitleInput.value = `${noteName(state.root)} ${activePattern.title}`;
  }
  setView("scores");
  renderTabEditor();
  updateTabPreview();
  renderTabStaffVisual();
  persist();
  document.getElementById("tabTitleInput")?.scrollIntoView({ behavior: "smooth", block: "center" });
  showToast(`已将「${noteName(state.root)} ${activePattern.title}」送入六线谱与五线谱工作台`, "success");
}

// ── 二：调式大全可视化互动升级（明暗光谱条 + 互动调式钢琴 + 互动指板 + 五维雷达条 + Vamp 伴奏试听） ──
const MODE_VISUAL_META = {
  lydian: { charSemi: 6, charLabel: "#4 (#11)", formula: "自然大调 + #4", bright: 100, tension: 35, modern: 95, groove: 70, exotic: 60, vamp: [[0, 4, 7, 11], [2, 6, 9, 14]] },
  ionian: { charSemi: 11, charLabel: "♮4 与 ♮7", formula: "自然大调基准 (1 2 3 4 5 6 7)", bright: 86, tension: 20, modern: 60, groove: 75, exotic: 20, vamp: [[0, 4, 7, 11], [5, 9, 12, 16]] },
  mixolydianFull: { charSemi: 10, charLabel: "b7 (降七音)", formula: "自然大调 + b7", bright: 72, tension: 42, modern: 75, groove: 96, exotic: 35, vamp: [[0, 4, 7, 10], [10, 14, 17, 21]] },
  dorianFull: { charSemi: 9, charLabel: "♮6 (还原六)", formula: "自然小调 + ♮6", bright: 58, tension: 40, modern: 90, groove: 95, exotic: 45, vamp: [[0, 3, 7, 10], [5, 9, 12, 15]] },
  aeolian: { charSemi: 8, charLabel: "b6 (降六音)", formula: "自然小调基准 (1 2 b3 4 5 b6 b7)", bright: 42, tension: 48, modern: 65, groove: 72, exotic: 35, vamp: [[0, 3, 7, 10], [8, 12, 15, 19]] },
  phrygian: { charSemi: 1, charLabel: "b2 (降二音)", formula: "自然小调 + b2", bright: 26, tension: 78, modern: 82, groove: 68, exotic: 92, vamp: [[0, 3, 7], [1, 5, 8]] },
  locrian: { charSemi: 6, charLabel: "b5 与 b2", formula: "自然小调 + b2 + b5", bright: 12, tension: 96, modern: 88, groove: 50, exotic: 85, vamp: [[0, 3, 6, 10], [1, 5, 8, 12]] },
};

function getModeVisualMeta(mode) {
  if (MODE_VISUAL_META[mode.id]) return MODE_VISUAL_META[mode.id];
  const hasMaj3 = mode.intervals.includes(4);
  const hasSharp4 = mode.intervals.includes(6);
  const hasFlat2 = mode.intervals.includes(1);
  const charSemi = hasSharp4 ? 6 : hasFlat2 ? 1 : mode.intervals.includes(8) ? 8 : mode.intervals.at(-1);
  return {
    charSemi,
    charLabel: intervalToLabel(charSemi),
    formula: `半音序列：${mode.intervals.join("-")}`,
    bright: hasMaj3 ? 78 : 45,
    tension: hasFlat2 || hasSharp4 ? 82 : 52,
    modern: 85,
    groove: 76,
    exotic: hasFlat2 ? 92 : 68,
    vamp: [mode.intervals.filter((_, i) => i % 2 === 0).slice(0, 4), mode.intervals.filter((_, i) => i % 2 === 1).slice(0, 4)],
  };
}

renderModes = function () {
  if (!els.modeGallery) return;
  const spectrumBar = document.getElementById("modeSpectrumBar");
  const spectrumOrder = [
    { id: "lydian", name: "Lydian 利底亚", tag: "#4 极亮星空", lv: "亮度 100%" },
    { id: "ionian", name: "Ionian 自然大调", tag: "♮4 阳光基准", lv: "亮度 86%" },
    { id: "mixolydianFull", name: "Mixolydian 混合利底亚", tag: "b7 暖亮摇摆", lv: "亮度 72%" },
    { id: "dorianFull", name: "Dorian 多利亚", tag: "b3+♮6 酷感律动", lv: "亮度 58%" },
    { id: "aeolian", name: "Aeolian 自然小调", tag: "b6 柔和内省", lv: "亮度 42%" },
    { id: "phrygian", name: "Phrygian 弗里几亚", tag: "b2 异域冷暗", lv: "亮度 26%" },
    { id: "locrian", name: "Locrian 洛克里亚", tag: "b2+b5 极暗张力", lv: "亮度 12%" },
  ];

  if (spectrumBar) {
    spectrumBar.innerHTML = `
      <div class="mode-spectrum-head">
        <strong>🌈 调式明暗光谱互动导航（按五度圈升降号数量由最亮 → 最暗排列）</strong>
        <span>点击光谱节点可直接切换调式并试听特征色彩</span>
      </div>
      <div class="mode-spectrum-track">
        ${spectrumOrder.map((sp) => `
          <button type="button" class="spectrum-node ${state.selectedModeId === sp.id ? "active" : ""}" data-spectrum-mode="${sp.id}">
            <strong>${sp.name}</strong>
            <span>${sp.tag}</span>
            <small>${sp.lv}</small>
          </button>
        `).join("")}
      </div>
    `;
    applyLanguageToRoot(spectrumBar);
  }

  const categories = [];
  MODE_DETAILS.forEach((mode) => {
    let group = categories.find((item) => item.category === mode.category);
    if (!group) {
      group = { category: mode.category, modes: [] };
      categories.push(group);
    }
    group.modes.push(mode);
  });

  els.modeGallery.innerHTML = categories
    .map((group) => `
      <div class="mode-group">
        <h4 class="mode-group-title">${group.category} <span>${group.modes.length}</span></h4>
        <div class="mode-group-cards">
          ${group.modes
        .map((mode) => {
          const notes = mode.intervals.map((step) => noteName(state.root + step)).join(" ");
          const meta = getModeVisualMeta(mode);
          return `
                <article class="mode-card ${mode.id === state.selectedModeId ? "active" : ""}" data-mode-detail="${mode.id}" role="button" tabindex="0" aria-pressed="${mode.id === state.selectedModeId}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                    <h4 style="margin:0;">${mode.label}</h4>
                    <span class="mode-char-badge" style="font-size:10.5px;padding:2px 7px;">${isEnglish() ? "Characteristic" : "特征"} ${meta.charLabel}</span>
                  </div>
                  <p class="mode-card-notes">${notes}</p>
                  <p>${escapeHtml(modeLevelText(mode).mood || mode.feature)}</p>
                </article>
              `;
        })
        .join("")}
        </div>
      </div>
    `)
    .join("");

  const selected = MODE_DETAILS.find((mode) => mode.id === state.selectedModeId) || MODE_DETAILS[0];
  const meta = getModeVisualMeta(selected);
  const scaleSet = new Set(selected.intervals.map((iv) => mod(state.root + iv, 12)));
  const charPc = mod(state.root + meta.charSemi, 12);
  const rootPc = mod(state.root, 12);

  const modePianoHtml = PIANO_KEY_LAYOUT.map((k) => {
    const midi = 60 + k.offset;
    const pc = mod(midi, 12);
    const inMode = scaleSet.has(pc);
    const isRoot = pc === rootPc;
    const isChar = inMode && pc === charPc && !isRoot;
    const cls = [
      "mode-mini-key",
      k.black ? "black" : "",
      isRoot ? "is-root" : isChar ? "is-char" : inMode ? "in-mode" : "",
    ].filter(Boolean).join(" ");
    const degLabel = inMode ? intervalToLabel(mod(pc - rootPc, 12)) : "";
    return `
      <button type="button" class="${cls}" data-mode-key-midi="${midi}" title="点击弹奏 ${midiToNoteName(midi)} ${degLabel ? `(${degLabel})` : ""}">
        <span>${noteName(pc)}</span>
        <small style="font-size:9px;opacity:0.85;">${degLabel}</small>
      </button>
    `;
  }).join("");

  const openMidis = [64, 59, 55, 50, 45, 40];
  const sNames = ["e", "B", "G", "D", "A", "E"];
  let miniFretSvg = "";
  for (let f = 0; f <= 12; f++) {
    const fx = 34 + (f + 1) * 34;
    miniFretSvg += `<line x1="${fx}" y1="18" x2="${fx}" y2="108" stroke="${f === 0 ? "#e2e8f0" : "rgba(148,163,184,0.35)"}" stroke-width="${f === 0 ? 3.5 : 1.2}" />`;
    miniFretSvg += `<text x="${fx - 17}" y="124" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-weight="800">${f}</text>`;
  }
  for (let s = 0; s < 6; s++) {
    const sy = 18 + s * 18;
    miniFretSvg += `<line x1="68" y1="${sy}" x2="${34 + 13 * 34}" y2="${sy}" stroke="rgba(226,232,240,0.55)" stroke-width="${1 + s * 0.25}" />`;
    miniFretSvg += `<text x="26" y="${sy + 3.5}" text-anchor="end" fill="#cbd5e1" font-size="10" font-weight="800">${sNames[s]}</text>`;
    for (let f = 0; f <= 12; f++) {
      const midi = openMidis[s] + f;
      const pc = mod(midi, 12);
      if (!scaleSet.has(pc)) continue;
      const cx = 34 + (f + 0.5) * 34;
      const isRoot = pc === rootPc;
      const isChar = pc === charPc && !isRoot;
      const fill = isRoot ? "#f59e0b" : isChar ? "#f43f5e" : "#6366f1";
      const txtCol = isRoot ? "#0f172a" : "#ffffff";
      const deg = intervalToLabel(mod(pc - rootPc, 12));
      miniFretSvg += `
        <g class="gf-fret-node" data-mode-key-midi="${midi}" title="${noteName(pc)} (${deg}) · 点击试听">
          <circle cx="${cx}" cy="${sy}" r="7.2" fill="${fill}" />
          <text x="${cx}" y="${sy + 3}" text-anchor="middle" fill="${txtCol}" font-size="8" font-weight="900">${deg}</text>
        </g>
      `;
    }
  }

  const meters = [
    ["明亮感", meta.bright],
    ["紧张度", meta.tension],
    ["现代感", meta.modern],
    ["律动感", meta.groove],
    ["异域色彩", meta.exotic],
  ];

  const mlv = modeLevelText(selected);
  const detailItems = isBeginnerLevel()
    ? `
      <li><strong>音阶：</strong>${selected.intervals.map((step) => `${noteName(state.root + step)}`).join(" · ")}</li>
      <li><strong>听起来：</strong>${escapeHtml(mlv.mood)}</li>
      <li><strong>什么时候用：</strong>${escapeHtml(mlv.use)}</li>
      <li><strong>怎么弹：</strong>${escapeHtml(mlv.improv)}</li>
    `
    : `
      ${isProLevel() ? `<li><strong>变异公式：</strong>${meta.formula}（全半音结构：${getModeStepFormula(selected)}）</li>` : `<li><strong>秒懂变异公式：</strong>${meta.formula}</li>`}
      <li><strong>当前调式音阶：</strong>${selected.intervals.map((step) => `${noteName(state.root + step)}(${intervalToLabel(step)})`).join(" · ")}</li>
      <li><strong>一句话听感：</strong>${escapeHtml(mlv.mood)}</li>
      <li><strong>招牌和声进行：</strong><code>${escapeHtml(mlv.use)}</code></li>
      <li><strong>实战即兴秘诀：</strong>${escapeHtml(mlv.improv)}</li>
      ${isProLevel() ? `<li><strong>避用/特征：</strong>特征音 ${meta.charLabel}（${noteName(charPc)}），注意与和弦三音、七音的叠置。</li>` : ""}
    `;
  els.modeDetail.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">
      <div>
        <p class="mode-detail-category">${selected.category}</p>
        <h4 style="margin:4px 0;">${noteName(state.root)} ${selected.label} ${levelBadge()}</h4>
      </div>
      <span class="mode-char-badge">★ 灵魂特征音：${meta.charLabel}（${noteName(charPc)}）</span>
    </div>
    <p class="theory-lead">${escapeHtml(uiText("modes.detailLead"))}</p>

    <div class="mode-Play-bar">
      <button type="button" class="primary-button mini-button" data-mode-action="play-scale">▶ 播放调式音阶（琴键亮灯）</button>
      <button type="button" class="secondary-button mini-button" data-mode-action="play-vamp">🎹 试听特征伴奏进行 (Vamp)</button>
      <button type="button" class="ghost-button mini-button" data-mode-action="compare-major">🔀 与同主音自然大调对比</button>
    </div>

    <div class="mode-meters-grid">
      ${meters.map(([label, val]) => `
        <div class="mode-meter-item">
          <div><span>${label}</span><strong>${val}%</strong></div>
          <div class="mode-meter-bar"><div class="mode-meter-fill" style="width:${val}%"></div></div>
        </div>
      `).join("")}
    </div>

    <ul>
      ${detailItems}
    </ul>

    <div style="margin-top:12px;">
      <strong style="font-size:12.5px;color:#c7d2fe;">🎹 互动调式钢琴键盘（🟡主音 · 🔴特征音 ${meta.charLabel} · 🟣调式内音 · 点击琴键实时发声）</strong>
      <div class="mode-piano-strip">${modePianoHtml}</div>
    </div>

    <div style="margin-top:12px;">
      <strong style="font-size:12.5px;color:#c7d2fe;">🎸 调式 12 品吉他指板音位分布（点击任意圆点直接试听）</strong>
      <div class="staff-svg-wrap" style="margin-top:6px;background:rgba(10,15,34,0.75);padding:8px;border-radius:10px;border:1px solid var(--line);">
        <svg class="staff-svg" viewBox="0 0 490 132" style="min-width:440px;">${miniFretSvg}</svg>
      </div>
    </div>
  `;

  applyLanguageToRoot(els.modeGallery);
  applyLanguageToRoot(els.modeDetail);
}

function playSelectedModeScaleAnimated() {
  clearModeAnim();
  const selected = MODE_DETAILS.find((mode) => mode.id === state.selectedModeId) || MODE_DETAILS[0];
  const seq = [...selected.intervals, 12].map((iv) => 60 + mod(state.root, 12) + iv);
  const fullSeq = [...seq, ...seq.slice(0, -1).reverse()];
  const ctx = getAudioContext();
  fullSeq.forEach((midi, idx) => {
    const delay = idx * 0.2;
    triggerMidi(midi, ctx.currentTime + 0.02 + delay, 0.28, 0.84);
    modeAnimTimers.push(
      window.setTimeout(() => {
        document.querySelectorAll(".playing-mode-note").forEach((el) => el.classList.remove("playing-mode-note"));
        const pc = mod(midi, 12);
        document.querySelectorAll("#modeDetail [data-mode-key-midi]").forEach((el) => {
          if (mod(Number(el.dataset.modeKeyMidi), 12) === pc) el.classList.add("playing-mode-note");
        });
      }, Math.round(delay * 1000))
    );
  });
  modeAnimTimers.push(
    window.setTimeout(() => {
      document.querySelectorAll(".playing-mode-note").forEach((el) => el.classList.remove("playing-mode-note"));
    }, fullSeq.length * 200 + 250)
  );
}

function playSelectedModeVamp() {
  const selected = MODE_DETAILS.find((mode) => mode.id === state.selectedModeId) || MODE_DETAILS[0];
  const meta = getModeVisualMeta(selected);
  const base = 60 + mod(state.root, 12);
  const chordA = meta.vamp[0].map((iv) => base + iv);
  const chordB = meta.vamp[1].map((iv) => base + iv);
  playNotes([base - 12, ...chordA], { mode: "block", duration: 0.9, startAt: 0 });
  playNotes([base - 12, ...chordB], { mode: "block", duration: 0.9, startAt: 0.95 });
  playNotes([base - 12, ...chordA], { mode: "arp", duration: 0.45, gap: 0.08, startAt: 1.9 });
  showToast(`正在试听 ${noteName(state.root)} ${selected.label} 特征伴奏进行 (${selected.progression})`, "info");
}

function compareModeWithMajor() {
  const selected = MODE_DETAILS.find((mode) => mode.id === state.selectedModeId) || MODE_DETAILS[0];
  const base = 60 + mod(state.root, 12);
  const majorSeq = [0, 2, 4, 5, 7, 9, 11, 12].map((iv) => base + iv);
  const modeSeq = [...selected.intervals, 12].map((iv) => base + iv);
  const ctx = getAudioContext();
  majorSeq.forEach((m, i) => triggerMidi(m, ctx.currentTime + 0.03 + i * 0.16, 0.22, 0.78));
  modeSeq.forEach((m, i) => triggerMidi(m, ctx.currentTime + 1.55 + i * 0.16, 0.25, 0.88));
  showToast(`先播放 ${noteName(state.root)} 自然大调，随后播放 ${selected.label}，请留意特征音变化`, "info");
}

// ── 三：ABRSM 1–8 级扩充 128 题全题型题库 + 随堂真题 + 五线谱可视化题面 + 错题复盘 ──
const V5_EXTRA_ABRSM_QUESTIONS = [
  { grade: 1, cat: "rhythm", staffMidis: [60, 64, 67], prompt: "在 4/4 拍中，一个附点二分音符（𝅗𝅥.）应当占几拍？", options: ["1.5 拍", "2 拍", "3 拍", "4 拍"], answer: "3 拍", hint: "二分音符 = 2 拍，附点延长原时值的一半（+1 拍），合共 3 拍。" },
  { grade: 1, cat: "scale", staffMidis: [65, 67, 69, 70, 72, 74, 76, 77], prompt: "F 大调音阶中唯一需要降半音（♭）的是哪一个音？", options: ["E♭", "B♭", "A♭", "D♭"], answer: "B♭", hint: "F 大调调号只有 1 个降号：B♭（第 4 级音 F-G-A-B♭）。" },
  { grade: 1, cat: "clef", staffMidis: [60], prompt: "中央 C（Middle C）在高音谱表上的位置是？", options: ["第一线", "下加一线", "第三线", "上加一线"], answer: "下加一线", hint: "中央 C 位于高音谱表下加一线、低音谱表上加一线。" },
  { grade: 1, cat: "term", prompt: "意大利术语「Allegro」与「Adagio」分别代表什么速度？", options: ["快板 与 柔板(慢)", "慢板 与 急板", "渐强 与 渐弱", "连奏 与 断奏"], answer: "快板 与 柔板(慢)", hint: "Allegro = 欢快的快板；Adagio = 从容缓慢的柔板。" },
  { grade: 1, cat: "interval", staffMidis: [62, 69], prompt: "从 D4 到 A4 构成的音程度数是？", options: ["四度", "五度", "六度", "七度"], answer: "五度", hint: "D-E-F-G-A 共包含 5 个音级，为五度（纯五度）。" },
  { grade: 1, cat: "chord", staffMidis: [67, 71, 74], prompt: "G 大调的主三和弦（I 级）由哪三个音组成？", options: ["G - B - D", "G - C - D", "G - B♭ - D", "F♯ - A - D"], answer: "G - B - D", hint: "主三和弦由第 1、3、5 级音构成：G - B - D。" },

  { grade: 2, cat: "rhythm", prompt: "在 3/8 拍中，每小节总共有多少拍？以什么音符为一拍？", options: ["3 拍，以八分音符为一拍", "8 拍，以三分音符为一拍", "3 拍，以四分音符为一拍", "2 拍，以附点四分音符为一拍"], answer: "3 拍，以八分音符为一拍", hint: "下方的 8 代表八分音符为一拍，上方的 3 代表每小节 3 拍。" },
  { grade: 2, cat: "scale", staffMidis: [62, 64, 65, 67, 69, 70, 73, 74], prompt: "D 和声小调（D Harmonic Minor）需要临时升高第 7 级音，该音是？", options: ["B♮", "C♯", "F♯", "G♯"], answer: "C♯", hint: "D 小调调号为 1 个降号（B♭），第 7 级导音 C 升高半音变为 C♯。" },
  { grade: 2, cat: "interval", staffMidis: [65, 69], prompt: "F4 到 A4 之间包含 4 个半音，属于什么性质的三度？", options: ["小三度", "大三度", "纯三度", "增三度"], answer: "大三度", hint: "4 个半音的三度为大三度；3 个半音为小三度。" },
  { grade: 2, cat: "term", prompt: "术语「Ritardando (rit.)」后接「A tempo」是什么意思？", options: ["渐慢，随后恢复原速", "渐快，随后突然停止", "极弱，随后突强", "反复一次后结束"], answer: "渐慢，随后恢复原速", hint: "rit. = 渐慢；a tempo = 回到原来的速度。" },
  { grade: 2, cat: "chord", staffMidis: [70, 74, 77], prompt: "B♭ 大调的主三和弦（Tonic Triad）组成音是？", options: ["B♭ - D - F", "B♭ - D♭ - F", "B - D♯ - F♯", "B♭ - E♭ - G"], answer: "B♭ - D - F", hint: "B♭ 大调第 1、3、5 级音为 B♭ - D - F。" },
  { grade: 2, cat: "clef", prompt: "大调音阶中，第 4 级音与第 2 级音的专业名称分别是？", options: ["下属音 与 上主音", "属音 与 中音", "导音 与 下中音", "主音 与 属音"], answer: "下属音 与 上主音", hint: "1主、2上主、3中、4下属、5属、6下中、7导音。" },

  { grade: 3, cat: "rhythm", prompt: "一个二分音符等于多少个三十二分音符（𝅘𝅥𝅮𝅘𝅥𝅮）？", options: ["8 个", "12 个", "16 个", "32 个"], answer: "16 个", hint: "全音符=32个，二分音符为全音符的一半 = 16 个三十二分音符。" },
  { grade: 3, cat: "scale", staffMidis: [56, 58, 60, 61, 63, 65, 67, 68], prompt: "A♭ 大调与它的关系小调 F 小调共用几个降号？", options: ["2 个降号", "3 个降号", "4 个降号 (B♭ E♭ A♭ D♭)", "5 个降号"], answer: "4 个降号 (B♭ E♭ A♭ D♭)", hint: "A♭ 大调与 F 小调调号均为 4 个降号：B♭、E♭、A♭、D♭。" },
  { grade: 3, cat: "interval", staffMidis: [60, 68], prompt: "C4 到 A♭4 是什么音程？", options: ["小六度", "大六度", "增五度", "小七度"], answer: "小六度", hint: "C 到 A 是大六度（9 半音），降半音到 A♭ 为 8 个半音的小六度。" },
  { grade: 3, cat: "chord", staffMidis: [64, 67, 72], prompt: "C 大三和弦以三音 E 作为最低音（E - G - C）时，称为什么转位？", options: ["原位 (5/3)", "第一转位 (6 和弦)", "第二转位 (6/4 和弦)", "第三转位"], answer: "第一转位 (6 和弦)", hint: "三音在低音为第一转位（六和弦）；五音在低音为第二转位（四六和弦）。" },
  { grade: 3, cat: "clef", prompt: "将一段 F 大调的旋律完整移高一个纯八度，新旋律的调号应该怎么写？", options: ["依然是 1 个降号 (F 大调)", "变成 2 个降号", "变成无升降号", "变成 1 个升号"], answer: "依然是 1 个降号 (F 大调)", hint: "八度移调不改变调性与音名，调号完全不变。" },
  { grade: 3, cat: "term", prompt: "表情术语「Scherzando」与「Morendo」的含义分别是？", options: ["诙谐嬉戏地 与 渐弱渐慢至消逝", "庄严地 与 狂暴地", "甜美地 与 急促地", "断奏 与 连奏"], answer: "诙谐嬉戏地 与 渐弱渐慢至消逝", hint: "Scherzando = 诙谐玩笑般；Morendo = 像呼吸熄灭般渐弱渐慢。" },

  { grade: 4, cat: "rhythm", prompt: "一个双附点二分音符（𝅗𝅥..）的总时值等于多少个八分音符？", options: ["5 个", "6 个", "7 个", "8 个"], answer: "7 个", hint: "二分(4个八分) + 第一附点(2个八分) + 第二附点(1个八分) = 7 个八分音符。" },
  { grade: 4, cat: "clef", staffMidis: [60], prompt: "中提琴（Viola）最常使用的谱号是哪一种？", options: ["高音谱号", "低音谱号", "中音谱号 (Alto Clef，第三线中央C)", "次中音谱号"], answer: "中音谱号 (Alto Clef，第三线中央C)", hint: "中提琴标准用谱为中音谱号（C 谱号居中在第三线）。" },
  { grade: 4, cat: "scale", prompt: "B 大调（5 个升号）的关系小调是哪一个调？", options: ["F♯ 小调", "C♯ 小调", "G♯ 小调", "D♯ 小调"], answer: "G♯ 小调", hint: "大调主音向下数小三度（B → G♯）即为关系小调 G♯ 小调。" },
  { grade: 4, cat: "interval", staffMidis: [65, 71], prompt: "F4 到 B4（包含 6 个半音的四度）属于什么音程？", options: ["纯四度", "增四度 (三全音)", "减五度", "大四度"], answer: "增四度 (三全音)", hint: "F 到 B 为 4 个音级、6 个半音，是自然音阶中唯一的增四度。" },
  { grade: 4, cat: "chord", staffMidis: [65, 69, 72], prompt: "在 C 大调乐句末尾，若和声停在 G 和弦（V 级）上未解决回 C，这属于哪种终止？", options: ["完全终止 (Perfect)", "变格终止 (Plagal)", "半终止 / 不完全终止 (Imperfect)", "阻碍终止 (Interrupted)"], answer: "半终止 / 不完全终止 (Imperfect)", hint: "乐句停在属和弦（V）上制造未完待续感，称为半终止（Imperfect Cadence）。" },
  { grade: 4, cat: "term", prompt: "法文速度与表情术语「Lent」、「Vif」、「Doux」分别对应意大利文的？", options: ["Lento(慢)、Vivace(活板)、Dolce/Piano(轻柔)", "Allegro、Adagio、Forte", "Presto、Moderato、Crescendo", "Arco、Pizzicato、Legato"], answer: "Lento(慢)、Vivace(活板)、Dolce/Piano(轻柔)", hint: "Lent=慢，Vif=活泼快速，Doux=温柔甜美。" },

  { grade: 5, cat: "rhythm", prompt: "5/4 拍与 7/8 拍属于混合/不规则拍子，7/8 拍最常见的拍内分组方式是？", options: ["2+2+3 或 3+2+2", "4+4", "3+3+3", "1+6"], answer: "2+2+3 或 3+2+2", hint: "7 个八分音符通常由两个 2 拍组加一个 3 拍组构成（2+2+3、3+2+2 或 2+3+2）。" },
  { grade: 5, cat: "clef", prompt: "B♭ 调小号吹奏谱面上的 D4 时，实际发出的音乐会音高（Concert Pitch）是？", options: ["C4 (低大二度)", "E4 (高大二度)", "B♭3", "G3"], answer: "C4 (低大二度)", hint: "B♭ 调乐器『记C响B♭』，实际音高比记谱低一个大二度，故记 D 响 C。" },
  { grade: 5, cat: "interval", staffMidis: [60, 76], prompt: "C4 到 E5 跨越了一个八度加一个大三度，它的复音程名称是？", options: ["大九度", "大十度 (Compound Major 3rd)", "纯十一度", "大十二度"], answer: "大十度 (Compound Major 3rd)", hint: "8 + 3 - 1 = 10 度，性质与单音程大三度相同，称为大十度（或复大三度）。" },
  { grade: 5, cat: "chord", staffMidis: [67, 71, 74, 77], prompt: "在数字低音（Figured Bass）中，标记「Ic - Va（即 I6/4 - V5/3）」常用于什么位置？", options: ["乐曲第一小节", "终止四六和弦（Cadential 6/4）进入属和弦前", "变格终止之后", "无调性段落"], answer: "终止四六和弦（Cadential 6/4）进入属和弦前", hint: "I6/4 的六度与四度音均以级进下行解决到 V 的五音与三音，是古典终止标准公式。" },
  { grade: 5, cat: "scale", prompt: "G♭ 大调（6 个降号）的等音调（Enharmonic Equivalent）是哪一个大调？", options: ["F♯ 大调 (6 个升号)", "C♯ 大调 (7 个升号)", "B 大调 (5 个升号)", "D 大调"], answer: "F♯ 大调 (6 个升号)", hint: "G♭ 与 F♯ 同音异名，6 降 + 6 升 = 12。" },
  { grade: 5, cat: "term", prompt: "德文术语「Langsam」、「Lebhaft」、「Mäßig」、「Sehr」依次对应的意思是？", options: ["慢、活泼、中速、非常(很)", "快、慢、强、弱", "渐快、渐慢、突强、连奏", "弱音器、拨弦、踏板、延长"], answer: "慢、活泼、中速、非常(很)", hint: "Langsam=慢(Lento)，Lebhaft=活泼(Vivace)，Mäßig=中速(Moderato)，Sehr=非常(Molto)。" },

  { grade: 6, cat: "chord", staffMidis: [65, 67, 71, 74], prompt: "属七和弦第三转位（七音在最低音，如 F - G - B - D）的数字低音简写是？", options: ["7", "6/5", "4/3", "4/2 (或 2)"], answer: "4/2 (或 2)", hint: "七和弦四个位置数字低音依次为：原位 7、一转 6/5、二转 4/3、三转 4/2。" },
  { grade: 6, cat: "chord", prompt: "在四部和声写作中，第二转位三和弦（6/4 和弦）最标准的重复音是哪一个音？", options: ["重复低音（即和弦的五音）", "重复三音", "重复导音", "不重复任何音"], answer: "重复低音（即和弦的五音）", hint: "6/4 和弦（尤其是终止四六与经过四六）一律优先重复低音（五音）。" },
  { grade: 6, cat: "clef", prompt: "F 调圆号（French Horn in F）谱面上记写 G4，它的实际发音（Concert Pitch）是？", options: ["C4 (低纯五度)", "D5 (高纯五度)", "F4", "B♭3"], answer: "C4 (低纯五度)", hint: "F 调圆号『记C响F』，实际音高比记谱低纯五度，故记 G4 响 C4。" },
  { grade: 6, cat: "scale", prompt: "在巴洛克与古典作品中，一段 A 小调乐曲最常近关系转调到哪两个调？", options: ["C 大调（关系大调）或 E 小调（属调）", "F♯ 大调 或 D♭ 大调", "B 大调 或 E♭ 小调", "A♭ 大调"], answer: "C 大调（关系大调）或 E 小调（属调）", hint: "小调最自然的近关系转调目标是关系大调（III）与五度属小调（v）。" },
  { grade: 6, cat: "interval", prompt: "在「4-3 挂留音（4-3 Suspension）」中，挂留音的三个步骤依次是？", options: ["预备 (Preparation) → 挂留不协和 (Suspension) → 级进下行解决 (Resolution)", "跳进上行 → 保持 → 跳进下行", "休止 → 突强 → 保持", "半音上行 → 八度跳进"], answer: "预备 (Preparation) → 挂留不协和 (Suspension) → 级进下行解决 (Resolution)", hint: "古典挂留三部曲：前拍协和预备 → 强拍挂留碰撞 → 弱拍下行解决。" },
  { grade: 6, cat: "term", prompt: "弦乐分谱上标记「con sord.」、「sul ponticello」、「col legno」分别指示什么？", options: ["加弱音器、贴近琴马奏、用弓杆奏", "去弱音器、贴指板奏、拨弦", "分部奏、齐奏、泛音", "跳弓、顿弓、揉弦"], answer: "加弱音器、贴近琴马奏、用弓杆奏", hint: "sord.=弱音器，ponticello=琴马，legno=木质弓杆。" },

  { grade: 7, cat: "chord", staffMidis: [66, 69, 72, 75], prompt: "在 G 大调中，导音减七和弦（vii°7）由哪四个音组成？", options: ["F♯ - A - C - E♭", "F♯ - A - C - E", "G - B - D - F", "E - G - B♭ - D♭"], answer: "F♯ - A - C - E♭", hint: "从导音 F♯ 起按小三度叠置：F♯ - A - C - E♭（借用同主音和声小调的降六级音 E♭）。" },
  { grade: 7, cat: "chord", prompt: "数字低音中，数字「5」带一条斜线（5̸）或数字前带「♯」号代表什么？", options: ["将该数字对应的音升高半音", "将该音降低半音", "省略该声部", "高八度演奏"], answer: "将该数字对应的音升高半音", hint: "单独的 ♯ 表示低音上方三度音升高半音；数字带斜线表示该音程升高半音。" },
  { grade: 7, cat: "clef", prompt: "A 调单簧管（Clarinet in A）演奏谱面上的 C5 时，实际发出的音高是？", options: ["A4 (低小三度)", "E♭5 (高小三度)", "B♭4", "G4"], answer: "A4 (低小三度)", hint: "A 调乐器『记C响A』，实际音高比记谱低一个小三度（3 个半音）。" },
  { grade: 7, cat: "scale", prompt: "旋律中紧接在强拍主音之前、提前半拍奏响主音的和弦外音称为？", options: ["先现音 (Anticipation)", "经过音 (Passing note)", "助音 (Auxiliary note)", "倚音 (Appoggiatura)"], answer: "先现音 (Anticipation)", hint: "Anticipation 在和弦尚未切换的弱拍提前奏出下一和弦的目标音。" },
  { grade: 7, cat: "interval", staffMidis: [56, 66], prompt: "在 C 大调或 C 小调中，增六和弦的低音 A♭ 到高音 F♯ 构成什么音程？如何解决？", options: ["增六度，两音反向半音扩张解决到 G-G 纯八度", "小七度，同向解决到 F-F", "纯五度，保持不动", "减七度，向内收缩到 A-F"], answer: "增六度，两音反向半音扩张解决到 G-G 纯八度", hint: "b6(A♭) 下行半音到 5(G)，#4(F♯) 上行半音到 5(G)，向外扩张到属音八度。" },
  { grade: 7, cat: "term", prompt: "德文管弦乐术语「Mit Dämpfer」与法文「Avec sourdine」共同对应哪一个意大利术语？", options: ["Con sordino (加弱音器)", "Senza sordino (去弱音器)", "Pizzicato (拨弦)", "Tutti (全奏)"], answer: "Con sordino (加弱音器)", hint: "德 Dämpfer = 法 sourdine = 意 sordino = 英 mute（弱音器）。" },

  { grade: 8, cat: "chord", staffMidis: [56, 60, 62, 66], prompt: "在 C 大调/小调中，由「A♭ - C - D - F♯」四个音构成的增六和弦属于哪一种？", options: ["意大利增六 (It+6)", "法国增六 (Fr+6，含第2级音D)", "德国增六 (Ger+6，含降3级E♭)", "那不勒斯六和弦 (N6)"], answer: "法国增六 (Fr+6，含第2级音D)", hint: "It+6 = A♭-C-F♯；Fr+6 加 2 级音 D；Ger+6 加 b3 级音 E♭。" },
  { grade: 8, cat: "chord", staffMidis: [53, 61, 65, 69], prompt: "那不勒斯六和弦（Neapolitan 6th, N6）在 C 小调中的低音与上方和弦组成音是？", options: ["低音 F，上方构成 D♭ - F - A♭（♭II 级大三第一转位）", "低音 D，上方 D - F♯ - A", "低音 A♭，上方 A♭ - C - E♭", "低音 G，上方 G - B - D"], answer: "低音 F，上方构成 D♭ - F - A♭（♭II 级大三第一转位）", hint: "N6 是降二级大三和弦（D♭-F-A♭）的第一转位，三音 F 在最低音。" },
  { grade: 8, cat: "clef", prompt: "在交响乐总谱中，英国管（Cor Anglais in F）与低音单簧管（Bass Clarinet in B♭）分别比记谱低多少？", options: ["英国管低纯五度，低音单簧管低大九度(或大二度)", "两者皆高八度", "两者皆不移调", "英国管高四度，低音单簧管低五度"], answer: "英国管低纯五度，低音单簧管低大九度(或大二度)", hint: "英国管为 F 调（低纯五度）；B♭ 低音单簧管用高音谱号记谱时实际低大九度。" },
  { grade: 8, cat: "scale", prompt: "十二音序列技法（Twelve-Tone Serialism）中，音列的四种基本变形是？", options: ["原型 (P)、逆行 (R)、倒影 (I)、逆行倒影 (RI)", "大调、小调、和声、旋律", "原位、一转、二转、三转", "呈示、展开、再现、尾声"], answer: "原型 (P)、逆行 (R)、倒影 (I)、逆行倒影 (RI)", hint: "Prime (原型)、Retrograde (逆行)、Inversion (倒影)、Retrograde Inversion (逆行倒影)。" },
  { grade: 8, cat: "interval", staffMidis: [60, 62, 64, 66, 68, 70], prompt: "德彪西常用的「全音阶（Whole-Tone Scale）」由几个音构成？相邻音全部是什么音程？", options: ["6 个音，相邻全是大二度（全音）", "7 个音，全全半全全全半", "8 个音，全半交替", "5 个音，无半音"], answer: "6 个音，相邻全是大二度（全音）", hint: "如 C - D - E - F♯ - G♯ - A♯，无半音倾向，营造印象派失重色彩。" },
  { grade: 8, cat: "term", prompt: "管乐总谱上的德文标记「Flatterzunge (Flz.)」与圆号标记「Gestopft (+)」分别是？", options: ["花舌奏法 与 手塞阻塞音", "双吐奏法 与 开放音", "弱音器 与 滑音", "拔管调音 与 呼吸记号"], answer: "花舌奏法 与 手塞阻塞音", hint: "Flatterzunge = 意 Frullato（花舌）；Gestopft = 意 Chiuso / 法 Bouché（手塞音）。" },
];

ABRSM_QUESTION_BANK.forEach((q) => {
  if (q.cat) return;
  const p = q.prompt;
  if (/音符|拍|連音|连音|附點|附点|時值|时值/.test(p)) q.cat = "rhythm";
  else if (/譜號|谱号|移調|移调|樂器|乐器|法國號|法国号|單簧管|单簧管|小號|小号/.test(p)) q.cat = "clef";
  else if (/術語|术语|縮寫|缩写|cresc|十二音|華格納|华格纳|序列/.test(p)) q.cat = "term";
  else if (/度|半音|全音/.test(p) && !/和弦|調號|调号|音階|音阶/.test(p)) q.cat = "interval";
  else if (/和弦|終止|终止|轉位|转位|低音|五度|SATB|懸留|悬留|持續音|持续音/.test(p)) q.cat = "chord";
  else q.cat = "scale";
});
V5_EXTRA_ABRSM_QUESTIONS.forEach((q) => ABRSM_QUESTION_BANK.push(q));

const CONCISE_HISTORY = [
  { era: "古希腊 · 约前6世纪", title: "毕达哥拉斯：弦长比例与纯五度", body: "发现弦长比 2:1 为八度、3:2 为纯五度，奠定『五度相生律』与四音音列（Tetrachord）基础。" },
  { era: "中世纪 · 500–1400", title: "葛丽果圣歌与唱名 Do-Re-Mi 诞生", body: "11 世纪修士圭多（Guido d'Arezzo）发明四线谱与六声唱名，中古教会调式（Dorian、Phrygian 等）定型。" },
  { era: "文艺复兴 · 1400–1600", title: "五线谱成熟与复调对位黄金期", body: "帕勒斯替那（Palestrina）将声乐复调对位推向极致和谐，教会调式逐步向大小调体系过渡。" },
  { era: "巴洛克 · 1600–1750", title: "巴赫《平均律》与功能和声确立", body: "大小调与数字低音（Figured Bass）普及；巴赫以 24 大小调证明十二平均律自由转调的可行性，拉摩著《和声论》。" },
  { era: "古典时期 · 1750–1820", title: "海顿、莫扎特、贝多芬与奏鸣曲式", body: "主–下属–属（T–S–D–T）功能和声与奏鸣曲式高度严谨，终止式与近关系转调成为结构支柱。" },
  { era: "浪漫时期 · 1820–1900", title: "肖邦、瓦格纳与半音化色彩极扩张", body: "大量运用拿坡里六、增六和弦、高叠九/十一/十三和弦与等音远关系转调，瓦格纳《特里斯坦》将调性推向悬崖。" },
  { era: "20 世纪初", title: "德彪西印象派调式与勋伯格十二音", body: "德彪西以全音阶、五声与平行和弦打破功能束缚；勋伯格创立无调性与十二音序列技法。" },
  { era: "1920 至今 · 爵士与现代流行", title: "从 Bebop 爵士到 Neo-Soul 与现代编曲", body: "爵士乐建立 ii–V–I、三全音替代与配属音阶体系；当代 R&B、City Pop 与摇滚将其融入大众流行语汇。" },
];
THEORY_HISTORY.length = 0;
CONCISE_HISTORY.forEach((item) => THEORY_HISTORY.push(item));

renderAbrsmKnowledge = function () {
  if (!els.abrsmKnowledgePanel) return;
  document.querySelectorAll("[data-abrsm-grade]").forEach((tab) => {
    tab.classList.toggle("active", Number(tab.dataset.abrsmGrade) === state.abrsmGrade);
  });
  const gradeData = ABRSM_KNOWLEDGE.find((item) => item.grade === state.abrsmGrade) || ABRSM_KNOWLEDGE[0];
  const gradeQuestions = ABRSM_QUESTION_BANK.filter((q) => q.grade === state.abrsmGrade).slice(-6);

  const practiceHtml = gradeQuestions.map((q, qIdx) => {
    const key = `g${state.abrsmGrade}-q${qIdx}`;
    state.abrsmPracticeAnswers = state.abrsmPracticeAnswers || {};
    const chosen = state.abrsmPracticeAnswers[key];
    return `
      <article class="abrsm-q-card">
        <p>${qIdx + 1}. ${escapeHtml(q.prompt)}</p>
        <div class="abrsm-q-opts">
          ${q.options.map((opt) => {
      let cls = "abrsm-q-btn";
      if (chosen !== undefined) {
        if (opt === q.answer) cls += " correct";
        else if (opt === chosen) cls += " wrong";
      }
      return `<button type="button" class="${cls}" data-abrsm-inline-key="${key}" data-abrsm-inline-opt="${escapeHtml(opt)}" data-abrsm-inline-ans="${escapeHtml(q.answer)}">${escapeHtml(opt)}</button>`;
    }).join("")}
        </div>
        ${chosen !== undefined ? `<div class="abrsm-q-explain">${chosen === q.answer ? "✓ 回答正确！" : `✕ 正确答案：${escapeHtml(q.answer)}。`} ${escapeHtml(q.hint)}</div>` : ""}
      </article>
    `;
  }).join("");

  const levelTip = isBeginnerLevel()
    ? "刚开始的话，先看 1–2 级：拍号、音名、半音全音与大小三度是最重要的地基。"
    : isProLevel()
      ? "6–8 级的内容直接对应四部写作、增六和弦、等音转调与总谱阅读，可作为编配自查清单。"
      : "想验证学习成果，可到「测验闯关」选择对应级别题库。";

  els.abrsmKnowledgePanel.innerHTML = `
    <div class="abrsm-grade-head">
      <div>
        <h4>${gradeData.title} ${levelBadge()}</h4>
        <p class="abrsm-grade-tip">${escapeHtml(levelTip)}</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <button type="button" class="primary-button mini-button" data-jump-quiz-grade="${gradeData.grade}">🎯 ${isEnglish() ? `Start Grade ${gradeData.grade} drills` : `进入第 ${gradeData.grade} 级专项闯关模式`} →</button>
      </div>
    </div>
    <div class="abrsm-topic-grid">
      ${gradeData.topics
      .map(
        (topic) => `
            <article class="abrsm-topic">
              <h4>${topic.title}</h4>
              <ul>${topic.points.map((point) => `<li>${point}</li>`).join("")}</ul>
            </article>
          `
      )
      .join("")}
    </div>
    <div class="abrsm-inline-quiz">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <h4 style="margin:0;color:#fde68a;">✍️ ${isEnglish() ? `ABRSM Grade ${gradeData.grade} · practice with instant feedback` : `ABRSM 第 ${gradeData.grade} 级 · 随堂真题即学即练（点击选项即时批改解析）`}</h4>
        <button type="button" class="ghost-button mini-button" data-reset-abrsm-inline="${gradeData.grade}">${isEnglish() ? "Reset this grade" : "重置本级练习"}</button>
      </div>
      <div class="abrsm-inline-grid">${practiceHtml}</div>
    </div>
  `;
  applyLanguageToRoot(els.abrsmKnowledgePanel);
}

function buildQuizQuestionPool() {
  const grade = state.quizGrade || 0;
  const cat = state.quizCategory || "all";
  let pool = ABRSM_QUESTION_BANK.filter((q) => {
    const matchGrade = grade === 0 || q.grade === grade;
    const matchCat = cat === "all" || q.cat === cat;
    return matchGrade && matchCat;
  });
  if (!pool.length) {
    pool = ABRSM_QUESTION_BANK.filter((q) => grade === 0 || q.grade === grade);
  }
  return pool;
}

function renderQuizStaffSvg(midis) {
  if (!Array.isArray(midis) || !midis.length) return "";
  const bottomY = 78;
  const lineGap = 9;
  const lines = [0, 2, 4, 6, 8].map((s) => {
    const y = staffStepToY(s, bottomY, lineGap);
    return `<line x1="16" y1="${y}" x2="290" y2="${y}" stroke="rgba(148,163,184,0.42)" stroke-width="1.2" />`;
  }).join("");
  const stepX = Math.min(34, Math.floor(200 / Math.max(1, midis.length)));
  const notesSvg = midis.map((midi, i) => {
    const cx = 68 + i * stepX;
    const coord = midiToStaffCoord(midi, "treble");
    const cy = staffStepToY(coord.stepsFromBottomLine, bottomY, lineGap);
    const acc = coord.alter === 1 ? "♯" : coord.alter === -1 ? "♭" : "";
    return `
      <g class="staff-note-group" data-staff-midi="${midi}">
        ${renderLedgerLinesSvg(coord.stepsFromBottomLine, cx, bottomY, lineGap)}
        ${acc ? `<text x="${cx - 12}" y="${cy + 4}" fill="#fbbf24" font-size="11" font-weight="800">${acc}</text>` : ""}
        ${renderNoteHeadSvg(cx, cy, "q", "#818cf8", coord.stepsFromBottomLine < 4)}
      </g>
    `;
  }).join("");
  return `<svg viewBox="0 0 310 98" style="width:280px;height:82px;display:block;"><text x="22" y="${bottomY - 5}" fill="#818cf8" font-size="34" font-family="serif">𝄞</text>${lines}${notesSvg}</svg>`;
}

const CAT_LABELS = {
  all: "综合题型",
  rhythm: "节奏与拍号",
  scale: "调号与音阶",
  interval: "音程计算",
  chord: "和弦与终止式",
  clef: "谱号与移调",
  term: "五语术语记号",
};

nextQuiz = function () {
  const total = state.quiz.total || 0;
  const correct = state.quiz.correct || 0;
  const cat = state.quizCategory || "all";
  let question;

  if (state.quizGrade === 0 && cat === "all" && Math.random() < 0.35) {
    question = Math.random() > 0.5 ? makeChordQuestion() : makeIntervalQuestion();
    question.cat = question.type === "chord" ? "chord" : "interval";
    question.grade = 0;
    question.staffMidis = [60 + state.root, 64 + state.root, 67 + state.root];
  } else {
    const pool = buildQuizQuestionPool();
    const picked = pool[Math.floor(Math.random() * pool.length)] || ABRSM_QUESTION_BANK[0];
    question = {
      type: "abrsm",
      grade: picked.grade,
      cat: picked.cat || "scale",
      prompt: picked.prompt,
      options: [...picked.options].sort(() => Math.random() - 0.5),
      answer: picked.answer,
      hint: picked.hint,
      staffMidis: picked.staffMidis || null,
    };
  }

  state.quiz = {
    ...question,
    total: total + 1,
    correct,
    selectedIndex: null,
    answered: false,
  };
}

renderQuiz = function () {
  if (!els.quizPrompt) return;
  if (!state.quiz.answer) nextQuiz();
  els.quizScore.textContent = `${state.quiz.correct} / ${state.quiz.total}`;

  document.querySelectorAll("[data-quiz-grade]").forEach((tab) => {
    tab.classList.toggle("active", Number(tab.dataset.quizGrade) === state.quizGrade);
  });
  document.querySelectorAll("[data-quiz-cat]").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.quizCat === (state.quizCategory || "all"));
  });

  const gradeBadge = state.quiz.grade > 0
    ? `<span class="quiz-badge">ABRSM ${isEnglish() ? "Grade " : ""}${state.quiz.grade}${isEnglish() ? "" : " 级"}</span>`
    : `<span class="quiz-badge">${isEnglish() ? "Question bank" : "综合题库"}</span>`;
  const catLabel = isEnglish()
    ? ({ all: "Mixed", rhythm: "Rhythm & metre", scale: "Keys & scales", interval: "Intervals", chord: "Chords & cadences", clef: "Clefs & transposition", term: "Terminology" }[state.quiz.cat] || "Theory")
    : (CAT_LABELS[state.quiz.cat] || "乐理选择题");
  const catBadge = `<span class="quiz-badge" style="background:rgba(245,158,11,0.16);color:#fde68a;border-color:rgba(245,158,11,0.35);">${catLabel}</span>`;

  const staffHtml = state.quiz.staffMidis ? renderQuizStaffSvg(state.quiz.staffMidis) : "";
  const audioStageHtml = state.quiz.staffMidis
    ? `
      <div class="quiz-visual-stage">
        ${staffHtml}
        <button type="button" class="secondary-button mini-button" data-play-quiz-audio="1">🔊 ${isEnglish() ? "Hear this question" : "试听本题音高 / 和弦"}</button>
      </div>
    `
    : "";

  els.quizPrompt.innerHTML = `
    <h4>${gradeBadge}${catBadge}${isEnglish() ? `Question ${state.quiz.total}` : `第 ${state.quiz.total} 题`} ${levelBadge()}</h4>
    <p style="font-size:16px;font-weight:750;color:var(--ink);margin-top:8px;">${state.quiz.prompt}</p>
    ${audioStageHtml}
  `;

  els.quizOptions.innerHTML = state.quiz.options
    .map((option, index) => {
      const classes = ["quiz-option"];
      if (state.quiz.answered) {
        classes.push("locked");
        if (option === state.quiz.answer) classes.push("correct");
        if (index === state.quiz.selectedIndex && option !== state.quiz.answer) classes.push("wrong");
      }
      return `
        <button class="${classes.join(" ")}" data-quiz-option="${index}" type="button" ${state.quiz.answered ? "disabled" : ""}>${option}</button>
      `;
    })
    .join("");

  renderQuizRightPanel();
  applyLanguageToRoot(els.quizPrompt);
  applyLanguageToRoot(els.quizOptions);
}

function renderQuizRightPanel(lastFeedbackHtml = "") {
  if (!els.quizNotes) return;
  const totalDone = state.quiz.answered ? state.quiz.total : Math.max(0, state.quiz.total - 1);
  const acc = totalDone > 0 ? Math.round((state.quiz.correct / totalDone) * 100) : 0;
  state.quizMistakes = state.quizMistakes || [];
  const mistakesHtml = state.quizMistakes.length
    ? state.quizMistakes.slice(0, 6).map((m) => `
        <div class="mistake-item">
          <strong>[${isEnglish() ? "G" : "G"}${m.grade || (isEnglish() ? "mixed" : "综")}] ${escapeHtml(m.prompt)}</strong>
          <div style="color:#34d399;margin-top:3px;">✓ ${isEnglish() ? "Correct" : "正确"}：${escapeHtml(m.answer)}${isEnglish() ? " (you chose " : "（误选："}${escapeHtml(m.chosen)}${isEnglish() ? ")" : "）"}</div>
          <div style="color:var(--muted);margin-top:2px;">💡 ${escapeHtml(m.hint)}</div>
        </div>
      `).join("")
    : `<div class="empty-state" style="padding:12px;">🎉 ${isEnglish() ? "No mistakes yet — keep the streak going!" : "暂无错题，保持全对连胜！"}</div>`;

  els.quizNotes.innerHTML = `
    <div class="quiz-stats-strip">
      <div class="quiz-stat-box"><strong>${totalDone > 0 ? `${acc}%` : "—"}</strong><span>${totalDone > 0 ? (isEnglish() ? "Accuracy" : "答题正确率") : (isEnglish() ? "Not answered yet" : "尚未作答")}</span></div>
      <div class="quiz-stat-box"><strong>🔥 ${state.quizStreak || 0}</strong><span>${isEnglish() ? "Current streak" : "当前连胜"}</span></div>
      <div class="quiz-stat-box"><strong>${ABRSM_QUESTION_BANK.length} ${isEnglish() ? "questions" : "题"}</strong><span>${isEnglish() ? "Question bank" : "总题库容量"}</span></div>
    </div>
    ${lastFeedbackHtml || (isEnglish()
      ? `<h4>💡 Before you answer ${levelBadge()}</h4><p>${escapeHtml(state.quiz.preHint || "Read what the question asks, then eliminate the obviously wrong options.")}</p><p class="quiz-hint-note">${escapeHtml(uiText("quiz.lead"))} Combine the grade and question-type filters above; the explanation appears after you answer.</p>`
      : `<h4>💡 作答提示 ${levelBadge()}</h4><p>${escapeHtml(isBeginnerLevel() ? plainTerm(state.quiz.preHint || state.quiz.hint) : state.quiz.preHint || "先看清楚題目問的是什麼，再排除明顯不合的選項。")}</p><p class="quiz-hint-note">${escapeHtml(uiText("quiz.lead"))} 可按上方「1–8 级」与「专项题型」自由组合刷题；作答後才顯示解析。</p>`)}
    <div style="margin-top:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h4 style="margin:0;">📕 ${isEnglish() ? `Mistake log (${state.quizMistakes.length})` : `错题复盘本 (${state.quizMistakes.length})`}</h4>
        ${state.quizMistakes.length ? `<button type="button" class="ghost-button mini-button" data-clear-mistakes="1">${isEnglish() ? "Clear mistakes" : "清空错题"}</button>` : ""}
      </div>
      <div class="mistake-list">${mistakesHtml}</div>
    </div>
  `;
  applyLanguageToRoot(els.quizNotes);
}

answerQuiz = function (index) {
  if (state.quiz.answered) return;
  const chosen = state.quiz.options[index];
  const isCorrect = chosen === state.quiz.answer;
  state.quiz.answered = true;
  state.quiz.selectedIndex = index;
  if (isCorrect) {
    state.quiz.correct += 1;
    state.quizStreak = (state.quizStreak || 0) + 1;
  } else {
    state.quizStreak = 0;
    state.quizMistakes = state.quizMistakes || [];
    state.quizMistakes.unshift({
      grade: state.quiz.grade,
      prompt: state.quiz.prompt,
      answer: state.quiz.answer,
      chosen,
      hint: state.quiz.hint,
    });
  }
  if (state.quiz.staffMidis) {
    playNotes(state.quiz.staffMidis, { mode: "arp", duration: 0.28, gap: 0.08 });
  }
  renderQuiz();
  renderQuizRightPanel(`
    <h4>${isCorrect ? "✅ 回答正确！" : "❌ 再记一下"} ${levelBadge()}</h4>
    <p class="quiz-level-feedback">${escapeHtml(uiText(isCorrect ? "quiz.correct" : "quiz.wrong"))}</p>
    <p><strong>正确答案：</strong>${escapeHtml(state.quiz.answer)}</p>
    <p>${escapeHtml(isBeginnerLevel() ? plainTerm(state.quiz.hint) : state.quiz.hint)}</p>
    <p class="quiz-hint-note">${escapeHtml(uiText("quiz.autoNext"))} 或点击「下一题」立即跳转……</p>
  `);
  els.quizScore.textContent = `${state.quiz.correct} / ${state.quiz.total}`;
  clearTimeout(state.quizTimer);
  state.quizTimer = setTimeout(() => {
    advanceQuiz();
  }, isCorrect ? 1400 : 2800);
}

renderMusicLibrary = function () {
  renderWesternTermsLibrary();
  renderGuitarFingeringAtlas();
}

bindV4LibraryEvents = function () {
  document.addEventListener("click", (event) => {
    const libTab = event.target.closest("[data-lib-tab]");
    if (libTab) {
      state.libActiveTab = libTab.dataset.libTab;
      document.querySelectorAll("[data-lib-tab]").forEach((b) => b.classList.toggle("active", b.dataset.libTab === state.libActiveTab));
      const termsPane = document.getElementById("libTermsPane");
      const atlasPane = document.getElementById("libGuitarAtlasPane");
      if (termsPane) termsPane.hidden = state.libActiveTab !== "terms";
      if (atlasPane) atlasPane.hidden = state.libActiveTab !== "guitar-atlas";
      if (els.viewLeadText) {
        els.viewLeadText.textContent = uiText(state.libActiveTab === "guitar-atlas" ? "library.atlasLead" : "library.termsLead");
        refreshLanguage(els.viewLeadText);
      }
      return;
    }

    const termCatBtn = event.target.closest("[data-term-cat]");
    if (termCatBtn) {
      state.termCategory = termCatBtn.dataset.termCat;
      renderWesternTermsLibrary();
      return;
    }

    const termDemoBtn = event.target.closest("[data-term-demo]");
    if (termDemoBtn) {
      playTermDemo(termDemoBtn.dataset.termDemo);
      return;
    }

    const gfCatBtn = event.target.closest("[data-gf-cat]");
    if (gfCatBtn) {
      state.gfCategory = gfCatBtn.dataset.gfCat;
      renderGuitarFingeringAtlas();
      return;
    }

    const gfLabelBtn = event.target.closest("[data-gf-label]");
    if (gfLabelBtn) {
      state.gfLabelMode = gfLabelBtn.dataset.gfLabel;
      renderGuitarFingeringAtlas();
      return;
    }

    const gfPatternBtn = event.target.closest("[data-gf-pattern]");
    if (gfPatternBtn) {
      state.gfPatternId = gfPatternBtn.dataset.gfPattern;
      renderGuitarFingeringAtlas();
      playCurrentGuitarAtlasPattern();
      return;
    }

    const gfFretNode = event.target.closest("[data-gf-midi]");
    if (gfFretNode) {
      const midi = Number(gfFretNode.dataset.gfMidi);
      if (Number.isFinite(midi)) {
        const ctx = getAudioContext();
        triggerMidi(midi, ctx.currentTime + 0.01, 0.72, 0.88);
      }
      return;
    }

    const spectrumNode = event.target.closest("[data-spectrum-mode]");
    if (spectrumNode) {
      state.selectedModeId = spectrumNode.dataset.spectrumMode;
      renderModes();
      playSelectedModeScaleAnimated();
      persist();
      return;
    }

    const modeKey = event.target.closest("[data-mode-key-midi]");
    if (modeKey) {
      const midi = Number(modeKey.dataset.modeKeyMidi);
      if (Number.isFinite(midi)) {
        const ctx = getAudioContext();
        triggerMidi(midi, ctx.currentTime + 0.01, 0.65, 0.88);
      }
      return;
    }

    const modeAction = event.target.closest("[data-mode-action]");
    if (modeAction) {
      const act = modeAction.dataset.modeAction;
      if (act === "play-scale") playSelectedModeScaleAnimated();
      else if (act === "play-vamp") playSelectedModeVamp();
      else if (act === "compare-major") compareModeWithMajor();
      return;
    }

    const inlineBtn = event.target.closest("[data-abrsm-inline-key]");
    if (inlineBtn) {
      const k = inlineBtn.dataset.abrsmInlineKey;
      const opt = inlineBtn.dataset.abrsmInlineOpt;
      state.abrsmPracticeAnswers[k] = opt;
      renderAbrsmKnowledge();
      return;
    }

    const resetInlineBtn = event.target.closest("[data-reset-abrsm-inline]");
    if (resetInlineBtn) {
      const g = resetInlineBtn.dataset.resetAbrsmInline;
      Object.keys(state.abrsmPracticeAnswers).forEach((k) => {
        if (k.startsWith(`g${g}-`)) delete state.abrsmPracticeAnswers[k];
      });
      renderAbrsmKnowledge();
      return;
    }

    const jumpQuizBtn = event.target.closest("[data-jump-quiz-grade]");
    if (jumpQuizBtn) {
      const g = Number(jumpQuizBtn.dataset.jumpQuizGrade);
      setView("quiz");
      switchQuizGrade(g);
      return;
    }

    const quizCatBtn = event.target.closest("[data-quiz-cat]");
    if (quizCatBtn) {
      state.quizCategory = quizCatBtn.dataset.quizCat;
      state.quiz.answer = "";
      clearTimeout(state.quizTimer);
      nextQuiz();
      renderQuiz();
      return;
    }

    const playQuizAudioBtn = event.target.closest("[data-play-quiz-audio]");
    if (playQuizAudioBtn && state.quiz.staffMidis) {
      playNotes(state.quiz.staffMidis, { mode: "arp", duration: 0.35, gap: 0.12 });
      return;
    }

    const clearMistakesBtn = event.target.closest("[data-clear-mistakes]");
    if (clearMistakesBtn) {
      state.quizMistakes = [];
      renderQuizRightPanel();
      return;
    }
  });

  document.getElementById("termSearchInput")?.addEventListener("input", (e) => {
    state.termSearch = e.target.value;
    renderWesternTermsLibrary();
  });

  document.getElementById("exportTermsTxtBtn")?.addEventListener("click", () => {
    const lines = [
      "Nebula · 西洋乐器与音乐专业术语五语对照总表（中文 / Italiano / Deutsch / Français / English）",
      "=========================================================================================",
      ...WESTERN_TERMS_LIBRARY.map(
        (t, idx) => `${idx + 1}. [${t.cat}] ${t.zh} | 意: ${t.it} | 德: ${t.de} | 法: ${t.fr} | 英: ${t.en}\n   解析：${t.desc}`
      ),
    ];
    downloadTextFile("Nebula_西洋乐器与音乐术语五语词典.txt", convertText(lines.join("\n\n"), state.lang));
    showToast("五语音乐术语对照表 TXT 已导出", "success");
  });

  document.getElementById("gfRootSelect")?.addEventListener("change", (e) => {
    state.root = Number(e.target.value) || 0;
    renderAll();
    renderGuitarFingeringAtlas();
    persist();
  });

  document.getElementById("playGfPatternBtn")?.addEventListener("click", playCurrentGuitarAtlasPattern);
  document.getElementById("animateGfPatternBtn")?.addEventListener("click", animateCurrentGuitarAtlasPattern);
  document.getElementById("sendGfToTabBtn")?.addEventListener("click", sendGuitarAtlasPatternToTab);
}

const _prevRenderAllV3 = renderAll;
renderAll = function () {
  _prevRenderAllV3();
  renderMusicLibrary();
  applyLanguage(document);
  renderLevelChrome();
};

bindV4LibraryEvents();
applyTheme();
renderAll();
initLanguageObserver();
renderLevelChrome();
