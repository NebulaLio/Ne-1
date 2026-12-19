# Nebula · 樂理與創作星圖

從一段四小節的和弦進行開始，聽出哪個音變了，在琴鍵和指板上找到它，再用合成器寫自己的樂句。

**[今日練習](https://www.nebula.ink/#home)** · [和弦詞典](https://www.nebula.ink/#dictionary) · [進行生成器](https://www.nebula.ink/#lab) · [合成器工坊](https://www.nebula.ink/#synth)

![今日練習的唱片與 C、G、Am、F 四個可單獨播放的小節，下方是聽力和節奏清單](readme-assets/practice.webp)

## 先聽 G 到 Am 的那一步

按「播放進行」聽完 **C → G → Am → F**，再分別點第二、第三小節。對照卡片上的音名，最高音從 G 走到 A，另外兩個音也分別從 B 走到 C、從 D 走到 E。換成木吉他，再聽一次。

| 想知道和弦裡有哪些音 | 想為旋律換一組和弦 |
| --- | --- |
| ![Cmaj7 的十二音圓圖、鍵盤、五線譜和吉他指板](readme-assets/chord.webp) | ![進行生成器的四個小節，各有鎖定按鈕與和聲功能](readme-assets/progression.webp) |
| 在[和弦詞典](https://www.nebula.ink/#dictionary)先選 C，再選 Cmaj7。找出多出來的 B，聽聽它和高一個八度的 C 靠得有多近。 | 在[進行生成器](https://www.nebula.ink/#lab)鎖定喜歡的小節，按「換一條進行」重抽其餘部分。按「送到功能和聲」查看每個和弦的作用。 |

每天可以接著做兩個短練習。完成 **[5 題聽力](https://www.nebula.ink/#ear)**，答錯時對照試聽兩個選項。再跟著預備拍敲 **[1 小節節奏](https://www.nebula.ink/#rhythm)**，至少命中一個音就會記入當日進度。節奏頁會標出每一下早了或晚了多少毫秒。

## 用 Orbit 聽出濾波器的作用

[試聽 Nebula-Orbit.wav](https://raw.githubusercontent.com/NebulaLio/Ne-1/main/examples/Nebula-Orbit.wav)　·　[取得可編輯的 JSON](examples/Nebula-Orbit.json)

![載入 Orbit 後的完整合成器，右上角的頻譜顯示播放中的輸出](readme-assets/orbit.webp)

1. 將範例 JSON 下載到本機。在[合成器工坊](https://www.nebula.ink/#synth)選 A，打開「音色庫與文件」，按「導入 JSON」選取範例。先調低音量，再按播放。
2. 按 **A → B** 複製音色和樂句，切到 B。把低通濾波器的「截止」往下拉，聽高音如何變柔和。複製會覆蓋 B，可按復原。
3. 按 `Shift + 空白鍵` 換版本試聽。點「輸出」旁的波形按鈕切到頻譜，比較兩個版本的高頻。
4. 在樂句音格點一下加入音符，再點一次刪除。用滑鼠往右拖可以延長，手機上先選音長再點格子。按 `空白鍵` 播放或停止。

**帶走作品**　想繼續編輯就匯出當前版本的 JSON。想給別人聽就下載 WAV，內含一小節和尾音，格式為 44.1 kHz、16 位元立體聲，不含節拍器。

> **備份提醒**　設定裡的「工作區備份」涵蓋偏好、樂句與譜例。合成器 A/B、音色庫（最多 32 份）和每日練習另存於目前瀏覽器。清除網站資料前，請另行匯出重要音色。

## 本機執行與維護

使用支援 Web Audio 的瀏覽器開啟 `index.html` 即可練習。要在固定的本機網址開發，可在倉庫根目錄執行以下指令，再開啟 [localhost:8000](http://localhost:8000/)。線上登入仍需原有服務。

```bash
python -m http.server 8000 --bind 127.0.0.1
```

- [今日練習](js/16-home.js)負責首頁和每日紀錄。[音訊引擎](js/03-audio.js)提供全站樂器，合成器另有[聲音引擎](js/17-synth-engine.js)和[介面](js/18-synth.js)。
- 修改 [content/](content/) 的三種深度解說後，執行 `node tools/build-levels.js` 重新產生 `levels.js`。共用全域狀態的腳本需保持 [index.html](index.html) 中的載入順序。
- [歷版開發筆記與完整操作說明](HISTORY.md)　·　[部署與網域設定](DEPLOYMENT.md)
