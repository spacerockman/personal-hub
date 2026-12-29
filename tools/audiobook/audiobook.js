/* ============================================================
   Audiobook Studio — Browser TTS Reader + Local Audio Player
   Stores books & progress privately on device (IndexedDB + localStorage)
   ============================================================ */

(function () {
  const DB_NAME = "jojo-audiobook-db-v1";
  const STORE_BOOKS = "books";
  const AUDIO_POS_KEY = "jojo-audiobook-audio-pos-v1";
  const PREFS_KEY = "jojo-audiobook-prefs-v1";

  const SAMPLE_BOOK = {
    id: "sample-intro",
    title: "示例书 · 早晨五分钟听读",
    addedAt: 1735450000000,
    index: 0,
    text: [
      "第一章 欢迎来到你的有声书空间",
      "这是一个完全运行在你浏览器里的个人有声书小工具。不需要注册账号，也不需要把书上传到任何地方。",
      "你可以直接点上方的播放按钮，听这一段示例文字；也可以在左边导入自己的文本文件，或者粘贴文章和小说章节，自动转成可以边看边听的有声书。",
      "点下面任意一句话，就能立刻跳到那一句开始朗读。语速、声音、字号和定时关闭都可以按你的习惯调整。",
      "第二章 两种收听方式",
      "除了把文字自动朗读出来，你还可以切换到上方的本地音频模式，直接打开电脑或手机里现成的音频文件来听。",
      "不管是听长篇小说、学习资料，还是睡前定时听二十分钟，它都会记住你上次听到哪里，下次打开接着听就行。"
    ].join("\n\n")
  };

  const state = {
    mode: "tts",
    books: [],
    activeBookId: null,
    segments: [],
    chapters: [],
    currentIndex: 0,
    playing: false,
    speakToken: 0,
    voices: [],
    prefs: {
      voiceURI: "",
      rate: 1.0,
      fontSize: 17,
      sleepMin: 0
    },
    sleepEndAt: 0,
    sleepTimerId: null,
    // Audio mode
    tracks: [],
    activeTrackId: null,
    audioPositions: {}
  };

  // --- DOM ---
  const $ = (id) => document.getElementById(id);
  const el = {
    modeTts: $("mode-tts"),
    modeAudio: $("mode-audio"),
    ttsView: $("view-tts"),
    audioView: $("view-audio"),
    ttsSidebar: $("tts-sidebar"),
    audioSidebar: $("audio-sidebar"),
    bookList: $("book-list"),
    chapterPanel: $("chapter-panel"),
    chapterList: $("chapter-list"),
    readerTitle: $("reader-title"),
    readerSub: $("reader-sub"),
    script: $("script-area"),
    btnPrev: $("btn-prev"),
    btnPlay: $("btn-play"),
    btnNext: $("btn-next"),
    voiceSelect: $("voice-select"),
    rateSelect: $("rate-select"),
    sleepSelect: $("sleep-select"),
    progressRange: $("progress-range"),
    progressLabel: $("progress-label"),
    statusText: $("status-text"),
    timerBadge: $("timer-badge"),
    fontDec: $("font-dec"),
    fontInc: $("font-inc"),
    fileTextInput: $("file-text-input"),
    btnImportText: $("btn-import-text"),
    btnPasteText: $("btn-paste-text"),
    modalBackdrop: $("paste-modal"),
    pasteTitle: $("paste-title"),
    pasteBody: $("paste-body"),
    pasteCancel: $("paste-cancel"),
    pasteSave: $("paste-save"),
    // Audio DOM
    audioEl: $("audio-el"),
    dropzone: $("audio-dropzone"),
    fileAudioInput: $("file-audio-input"),
    btnAddAudio: $("btn-add-audio"),
    trackList: $("track-list"),
    audioTrackTitle: $("audio-track-title"),
    audioTrackSub: $("audio-track-sub"),
    audioPrev: $("audio-prev"),
    audioPlay: $("audio-play"),
    audioBack15: $("audio-back15"),
    audioFwd30: $("audio-fwd30"),
    audioNext: $("audio-next"),
    audioRate: $("audio-rate"),
    audioSleep: $("audio-sleep"),
    audioRange: $("audio-range"),
    audioTime: $("audio-time"),
    audioTimerBadge: $("audio-timer-badge")
  };

  const SVG_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
  const SVG_PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>`;

  function isEn() {
    return localStorage.getItem("jojo-hub-lang") === "en";
  }

  function t(zh, en) {
    return isEn() ? en : zh;
  }

  // --- Prefs ---
  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      state.prefs = { ...state.prefs, ...saved };
    } catch (_) {}
    try {
      state.audioPositions = JSON.parse(localStorage.getItem(AUDIO_POS_KEY) || "{}");
    } catch (_) {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(state.prefs));
    } catch (_) {}
  }

  function saveAudioPos() {
    try {
      localStorage.setItem(AUDIO_POS_KEY, JSON.stringify(state.audioPositions));
    } catch (_) {}
  }

  // --- IndexedDB for Bookshelf ---
  function openDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("no-idb"));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_BOOKS)) {
          db.createObjectStore(STORE_BOOKS, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbGetAllBooks() {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_BOOKS, "readonly");
        const req = tx.objectStore(STORE_BOOKS).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      try {
        return JSON.parse(localStorage.getItem("jojo-audiobook-fallback-books") || "[]");
      } catch (__) {
        return [];
      }
    }
  }

  async function dbPutBook(book) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_BOOKS, "readwrite");
        tx.objectStore(STORE_BOOKS).put(book);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      try {
        const list = state.books;
        localStorage.setItem("jojo-audiobook-fallback-books", JSON.stringify(list));
      } catch (__) {}
    }
  }

  async function dbDeleteBook(id) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_BOOKS, "readwrite");
        tx.objectStore(STORE_BOOKS).delete(id);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      try {
        localStorage.setItem("jojo-audiobook-fallback-books", JSON.stringify(state.books));
      } catch (__) {}
    }
  }

  // --- Text Parsing ---
  function isHeadingLine(line) {
    const s = line.trim();
    if (!s || s.length > 48) return false;
    return (
      /^#{1,3}\s+/.test(s) ||
      /^第[零一二三四五六七八九十百千万\d]+[章节回部卷篇]/.test(s) ||
      /^chapter\s+\d+/i.test(s) ||
      /^part\s+\d+/i.test(s)
    );
  }

  function splitLongChunk(text, maxLen) {
    if (text.length <= maxLen) return [text];
    const parts = [];
    let buf = "";
    const sentences = text.match(/[^。！？；!?;]+[。！？；!?;”’"']*/g) || [text];
    for (const s of sentences) {
      if ((buf + s).length > maxLen && buf) {
        parts.push(buf.trim());
        buf = s;
      } else {
        buf += s;
      }
    }
    if (buf.trim()) parts.push(buf.trim());
    // Hard split if a single sentence has no punctuation and is still huge
    const finalParts = [];
    for (const p of parts) {
      if (p.length <= maxLen + 40) {
        finalParts.push(p);
      } else {
        for (let i = 0; i < p.length; i += maxLen) {
          finalParts.push(p.slice(i, i + maxLen));
        }
      }
    }
    return finalParts;
  }

  function parseBookText(rawText) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    const segments = [];
    const chapters = [];
    for (const rawLine of lines) {
      const cleaned = rawLine.trim();
      if (!cleaned) continue;
      if (isHeadingLine(cleaned)) {
        const label = cleaned.replace(/^#{1,3}\s+/, "");
        chapters.push({ title: label, index: segments.length });
        segments.push({ text: label, heading: true });
      } else {
        const chunks = splitLongChunk(cleaned, 150);
        for (const chunk of chunks) {
          segments.push({ text: chunk, heading: false });
        }
      }
    }
    return { segments, chapters };
  }

  function getActiveBook() {
    return state.books.find((b) => b.id === state.activeBookId) || null;
  }

  // --- Voices ---
  function populateVoices() {
    if (!("speechSynthesis" in window)) {
      el.voiceSelect.innerHTML = `<option value="">${t("当前浏览器不支持朗读", "Speech unavailable")}</option>`;
      return;
    }
    const voices = window.speechSynthesis.getVoices() || [];
    state.voices = voices.slice().sort((a, b) => {
      const score = (v) => {
        if (/^zh/i.test(v.lang)) return 0;
        if (/^en/i.test(v.lang)) return 1;
        return 2;
      };
      const diff = score(a) - score(b);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });

    if (!state.voices.length) {
      el.voiceSelect.innerHTML = `<option value="">${t("默认声音", "Default voice")}</option>`;
      return;
    }

    el.voiceSelect.innerHTML = "";
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = t("自动匹配声音", "Auto voice");
    el.voiceSelect.appendChild(defOpt);

    for (const v of state.voices) {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      el.voiceSelect.appendChild(opt);
    }

    if (state.prefs.voiceURI && state.voices.some((v) => v.voiceURI === state.prefs.voiceURI)) {
      el.voiceSelect.value = state.prefs.voiceURI;
    }
  }

  function pickVoiceForText(text) {
    if (state.prefs.voiceURI) {
      const found = state.voices.find((v) => v.voiceURI === state.prefs.voiceURI);
      if (found) return found;
    }
    const hasChinese = /[\u4e00-\u9fff]/.test(text);
    if (hasChinese) {
      return state.voices.find((v) => /^zh[-_]CN/i.test(v.lang)) || state.voices.find((v) => /^zh/i.test(v.lang)) || null;
    }
    return state.voices.find((v) => /^en/i.test(v.lang)) || null;
  }

  // --- Sleep Timer ---
  function clearSleepTimer() {
    if (state.sleepTimerId) {
      clearInterval(state.sleepTimerId);
      state.sleepTimerId = null;
    }
    state.sleepEndAt = 0;
    el.timerBadge.textContent = "";
    el.audioTimerBadge.textContent = "";
  }

  function setSleepMinutes(mins) {
    clearSleepTimer();
    const m = Number(mins) || 0;
    el.sleepSelect.value = String(m);
    el.audioSleep.value = String(m);
    if (m <= 0) return;

    state.sleepEndAt = Date.now() + m * 60 * 1000;
    const tick = () => {
      const left = state.sleepEndAt - Date.now();
      if (left <= 0) {
        clearSleepTimer();
        stopSpeech();
        if (!el.audioEl.paused) el.audioEl.pause();
        el.statusText.textContent = t("定时已到，已自动暂停", "Sleep timer ended — paused");
        return;
      }
      const mm = Math.floor(left / 60000);
      const ss = Math.floor((left % 60000) / 1000);
      const label = `${t("定时", "Timer")} ${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
      el.timerBadge.textContent = label;
      el.audioTimerBadge.textContent = label;
    };
    tick();
    state.sleepTimerId = setInterval(tick, 1000);
  }

  // --- TTS Playback ---
  function updatePlayButtons() {
    el.btnPlay.innerHTML = state.playing ? SVG_PAUSE : SVG_PLAY;
    el.btnPlay.setAttribute("aria-label", state.playing ? t("暂停", "Pause") : t("播放", "Play"));
    el.audioPlay.innerHTML = !el.audioEl.paused ? SVG_PAUSE : SVG_PLAY;
    el.audioPlay.setAttribute("aria-label", !el.audioEl.paused ? t("暂停", "Pause") : t("播放", "Play"));
  }

  function stopSpeech() {
    state.speakToken += 1;
    state.playing = false;
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    updatePlayButtons();
  }

  function persistBookProgress() {
    const book = getActiveBook();
    if (!book) return;
    book.index = state.currentIndex;
    book.totalSegments = state.segments.length;
    book.updatedAt = Date.now();
    dbPutBook(book);
    renderBookshelf();
  }

  function highlightActiveSegment(scroll = true) {
    const nodes = el.script.querySelectorAll(".ab-segment");
    nodes.forEach((n) => {
      const idx = Number(n.dataset.index);
      const active = idx === state.currentIndex;
      n.classList.toggle("active", active);
      if (active && scroll) {
        const top = n.offsetTop - el.script.offsetTop - el.script.clientHeight / 2 + n.clientHeight / 2;
        el.script.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    });

    const total = state.segments.length;
    const pct = total ? Math.round(((state.currentIndex + 1) / total) * 100) : 0;
    el.progressRange.max = String(Math.max(0, total - 1));
    el.progressRange.value = String(state.currentIndex);
    el.progressLabel.textContent = total
      ? `${state.currentIndex + 1} / ${total} · ${pct}%`
      : "0 / 0";

    // Active chapter highlight
    let currentChapIdx = -1;
    for (const ch of state.chapters) {
      if (ch.index <= state.currentIndex) currentChapIdx = ch.index;
    }
    el.chapterList.querySelectorAll(".ab-chapter-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.index) === currentChapIdx);
    });
  }

  function speakCurrentSegment() {
    if (!("speechSynthesis" in window)) {
      el.statusText.textContent = t(
        "当前浏览器不支持自动朗读，请换个浏览器或切到本地音频模式。",
        "Your browser does not support speech synthesis. Try local audio mode."
      );
      state.playing = false;
      updatePlayButtons();
      return;
    }
    if (state.currentIndex >= state.segments.length) {
      state.playing = false;
      updatePlayButtons();
      el.statusText.textContent = t("已经读完这一本啦。", "Finished this book.");
      return;
    }

    const token = ++state.speakToken;
    const seg = state.segments[state.currentIndex];
    highlightActiveSegment(true);
    persistBookProgress();

    try {
      window.speechSynthesis.cancel();
    } catch (_) {}

    const utter = new SpeechSynthesisUtterance(seg.text);
    const chosenVoice = pickVoiceForText(seg.text);
    if (chosenVoice) {
      utter.voice = chosenVoice;
      utter.lang = chosenVoice.lang;
    } else {
      utter.lang = /[\u4e00-\u9fff]/.test(seg.text) ? "zh-CN" : "en-US";
    }
    utter.rate = Number(state.prefs.rate) || 1.0;

    state.playing = true;
    updatePlayButtons();
    el.statusText.textContent = t("正在朗读 · 按空格键可暂停或继续", "Reading · Press Space to pause/resume");

    const queuedAt = Date.now();
    let spokenAt = queuedAt;
    utter.onstart = () => {
      spokenAt = Date.now();
    };

    utter.onend = () => {
      if (token !== state.speakToken) return;
      const elapsed = Date.now() - spokenAt;
      if (elapsed < 120 && seg.text.length > 6) {
        state.playing = false;
        updatePlayButtons();
        el.statusText.textContent = t(
          "当前设备没有可用的朗读声音，可以换个浏览器或切到本地音频模式。",
          "No speech voice is available on this device. Try another browser or local audio mode."
        );
        return;
      }
      if (state.currentIndex + 1 < state.segments.length) {
        state.currentIndex += 1;
        speakCurrentSegment();
      } else {
        state.playing = false;
        updatePlayButtons();
        el.statusText.textContent = t("已经读完这一本啦。", "Finished this book.");
      }
    };

    utter.onerror = (ev) => {
      if (token !== state.speakToken) return;
      if (ev.error === "interrupted" || ev.error === "canceled") return;
      state.playing = false;
      updatePlayButtons();
      el.statusText.textContent = t(
        "朗读被中断了，可以再点一次播放继续。",
        "Playback stopped unexpectedly. Press Play to retry."
      );
    };

    setTimeout(() => {
      if (token !== state.speakToken) return;
      window.speechSynthesis.speak(utter);
    }, 30);
  }

  function togglePlay() {
    if (!state.segments.length) return;
    if (state.playing) {
      stopSpeech();
      el.statusText.textContent = t("已暂停", "Paused");
    } else {
      if (!el.audioEl.paused) el.audioEl.pause();
      speakCurrentSegment();
    }
  }

  function jumpTo(index, autoPlay) {
    if (!state.segments.length) return;
    const clamped = Math.max(0, Math.min(state.segments.length - 1, index));
    state.currentIndex = clamped;
    if (autoPlay || state.playing) {
      speakCurrentSegment();
    } else {
      highlightActiveSegment(true);
      persistBookProgress();
    }
  }

  // --- Rendering ---
  function renderBookshelf() {
    el.bookList.innerHTML = "";
    if (!state.books.length) {
      const empty = document.createElement("div");
      empty.className = "ab-empty";
      empty.textContent = t("书架还是空的，导入一本书试试吧。", "No books yet. Import one to get started.");
      el.bookList.appendChild(empty);
      return;
    }

    const sorted = state.books.slice().sort((a, b) => (b.updatedAt || b.addedAt || 0) - (a.updatedAt || a.addedAt || 0));
    for (const book of sorted) {
      const total = book.totalSegments || parseBookText(book.text).segments.length || 1;
      const idx = Math.min(book.index || 0, total - 1);
      const pct = Math.round(((idx + 1) / total) * 100);

      const item = document.createElement("div");
      item.className = "ab-book-item" + (book.id === state.activeBookId ? " active" : "");
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");

      const row = document.createElement("div");
      row.className = "ab-book-row";

      const title = document.createElement("div");
      title.className = "ab-book-title";
      title.textContent = book.title;

      const del = document.createElement("button");
      del.className = "ab-book-del";
      del.type = "button";
      del.title = t("移除这本书", "Remove book");
      del.textContent = "×";
      del.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (!window.confirm(t(`确定从书架移除《${book.title}》吗？`, `Remove "${book.title}"?`))) return;
        const wasActive = book.id === state.activeBookId;
        if (wasActive) stopSpeech();
        state.books = state.books.filter((b) => b.id !== book.id);
        await dbDeleteBook(book.id);
        if (wasActive) {
          selectBook(state.books[0]?.id || null);
        } else {
          renderBookshelf();
        }
      });

      row.appendChild(title);
      row.appendChild(del);

      const meta = document.createElement("div");
      meta.className = "ab-book-meta";
      const chars = (book.text || "").length;
      meta.innerHTML = `<span>${chars} ${t("字", "chars")}</span><span>${pct}%</span>`;

      const bar = document.createElement("div");
      bar.className = "ab-mini-progress";
      const fill = document.createElement("span");
      fill.style.width = `${pct}%`;
      bar.appendChild(fill);

      item.appendChild(row);
      item.appendChild(meta);
      item.appendChild(bar);

      item.addEventListener("click", () => selectBook(book.id));
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectBook(book.id);
        }
      });
      el.bookList.appendChild(item);
    }
  }

  function renderReader() {
    const book = getActiveBook();
    el.script.style.fontSize = `${state.prefs.fontSize}px`;
    el.script.innerHTML = "";
    el.chapterList.innerHTML = "";

    if (!book) {
      el.readerTitle.textContent = t("请先选一本书或导入文字", "Pick or import a book");
      el.readerSub.textContent = "";
      el.chapterPanel.hidden = true;
      el.progressRange.value = "0";
      el.progressLabel.textContent = "0 / 0";
      return;
    }

    el.readerTitle.textContent = book.title;
    const estMin = Math.max(1, Math.round((book.text || "").length / 260));
    el.readerSub.textContent = `${(book.text || "").length} ${t("字", "chars")} · ${t("预计约", "~")}${estMin} ${t("分钟", "min")}`;

    if (state.chapters.length) {
      el.chapterPanel.hidden = false;
      for (const ch of state.chapters) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ab-chapter-btn";
        btn.dataset.index = String(ch.index);
        btn.textContent = ch.title;
        btn.addEventListener("click", () => jumpTo(ch.index, true));
        el.chapterList.appendChild(btn);
      }
    } else {
      el.chapterPanel.hidden = true;
    }

    const frag = document.createDocumentFragment();
    state.segments.forEach((seg, idx) => {
      const p = document.createElement("p");
      p.className = "ab-segment" + (seg.heading ? " heading" : "");
      p.dataset.index = String(idx);
      p.textContent = seg.text;
      p.addEventListener("click", () => jumpTo(idx, true));
      frag.appendChild(p);
    });
    el.script.appendChild(frag);
    highlightActiveSegment(false);
  }

  function selectBook(id) {
    stopSpeech();
    state.activeBookId = id;
    const book = getActiveBook();
    if (book) {
      const parsed = parseBookText(book.text);
      state.segments = parsed.segments;
      state.chapters = parsed.chapters;
      state.currentIndex = Math.max(0, Math.min(book.index || 0, Math.max(0, state.segments.length - 1)));
      el.statusText.textContent = t("已准备好，点击播放开始收听", "Ready — press Play to start listening");
    } else {
      state.segments = [];
      state.chapters = [];
      state.currentIndex = 0;
    }
    renderBookshelf();
    renderReader();
  }

  async function addBook(title, text) {
    const cleanText = String(text || "").trim();
    if (!cleanText) return;
    const parsed = parseBookText(cleanText);
    const book = {
      id: "book-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      title: String(title || t("未命名书籍", "Untitled")).trim() || t("未命名书籍", "Untitled"),
      text: cleanText,
      index: 0,
      totalSegments: parsed.segments.length,
      addedAt: Date.now(),
      updatedAt: Date.now()
    };
    state.books.push(book);
    await dbPutBook(book);
    selectBook(book.id);
  }

  // --- Audio Mode ---
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const s = Math.floor(sec);
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    if (hh > 0) {
      return `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    }
    return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  }

  function trackKey(file) {
    return `${file.name}::${file.size}`;
  }

  function addAudioFiles(fileList) {
    const files = Array.from(fileList || []).filter(
      (f) => f.type.startsWith("audio/") || /\.(mp3|m4a|m4b|wav|ogg|flac|aac|opus)$/i.test(f.name)
    );
    if (!files.length) return;
    for (const file of files) {
      const id = "trk-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
      state.tracks.push({
        id,
        name: file.name.replace(/\.[^.]+$/, ""),
        size: file.size,
        key: trackKey(file),
        url: URL.createObjectURL(file)
      });
    }
    renderTracks();
    if (!state.activeTrackId && state.tracks.length) {
      selectTrack(state.tracks[0].id, false);
    }
  }

  function renderTracks() {
    el.trackList.innerHTML = "";
    if (!state.tracks.length) {
      const empty = document.createElement("div");
      empty.className = "ab-empty";
      empty.textContent = t(
        "还没有选择音频文件。拖进来或点击上面按钮就能开始听。",
        "No audio files yet. Drop files or click above to start."
      );
      el.trackList.appendChild(empty);
      return;
    }
    state.tracks.forEach((trk, idx) => {
      const row = document.createElement("div");
      row.className = "ab-track-item" + (trk.id === state.activeTrackId ? " active" : "");
      const name = document.createElement("div");
      name.className = "ab-track-name";
      name.textContent = `${idx + 1}. ${trk.name}`;
      const meta = document.createElement("div");
      meta.className = "ab-track-meta";
      const saved = state.audioPositions[trk.key] || 0;
      meta.textContent = saved > 5 ? `${t("上次听到", "Saved")} ${formatTime(saved)}` : `${(trk.size / 1024 / 1024).toFixed(1)} MB`;
      row.appendChild(name);
      row.appendChild(meta);
      row.addEventListener("click", () => selectTrack(trk.id, true));
      el.trackList.appendChild(row);
    });
  }

  function selectTrack(id, autoPlay) {
    stopSpeech();
    const trk = state.tracks.find((x) => x.id === id);
    if (!trk) return;
    state.activeTrackId = id;
    el.audioEl.src = trk.url;
    el.audioEl.playbackRate = Number(el.audioRate.value) || 1.0;
    el.audioTrackTitle.textContent = trk.name;
    el.audioTrackSub.textContent = t("仅在本机播放，不上传文件", "Playing locally on this device");
    const saved = state.audioPositions[trk.key] || 0;
    el.audioEl.onloadedmetadata = () => {
      el.audioRange.max = String(Math.max(1, el.audioEl.duration || 1));
      if (saved > 2 && saved < (el.audioEl.duration || 0) - 3) {
        el.audioEl.currentTime = saved;
      }
      el.audioTime.textContent = `${formatTime(el.audioEl.currentTime)} / ${formatTime(el.audioEl.duration)}`;
      if (autoPlay) el.audioEl.play().catch(() => {});
    };
    renderTracks();
  }

  function switchMode(mode) {
    state.mode = mode;
    el.modeTts.classList.toggle("active", mode === "tts");
    el.modeAudio.classList.toggle("active", mode === "audio");
    el.ttsView.hidden = mode !== "tts";
    el.ttsSidebar.hidden = mode !== "tts";
    el.audioView.hidden = mode !== "audio";
    el.audioSidebar.hidden = mode !== "audio";
  }

  // --- Wire Events ---
  function bindEvents() {
    el.modeTts.addEventListener("click", () => switchMode("tts"));
    el.modeAudio.addEventListener("click", () => switchMode("audio"));

    el.btnPlay.addEventListener("click", togglePlay);
    el.btnPrev.addEventListener("click", () => jumpTo(state.currentIndex - 1, state.playing));
    el.btnNext.addEventListener("click", () => jumpTo(state.currentIndex + 1, state.playing));

    el.voiceSelect.addEventListener("change", () => {
      state.prefs.voiceURI = el.voiceSelect.value;
      savePrefs();
      if (state.playing) speakCurrentSegment();
    });

    el.rateSelect.addEventListener("change", () => {
      state.prefs.rate = Number(el.rateSelect.value) || 1.0;
      savePrefs();
      if (state.playing) speakCurrentSegment();
    });

    el.sleepSelect.addEventListener("change", () => setSleepMinutes(el.sleepSelect.value));
    el.audioSleep.addEventListener("change", () => setSleepMinutes(el.audioSleep.value));

    el.progressRange.addEventListener("input", () => {
      state.currentIndex = Number(el.progressRange.value) || 0;
      highlightActiveSegment(true);
    });
    el.progressRange.addEventListener("change", () => {
      jumpTo(Number(el.progressRange.value) || 0, state.playing);
    });

    el.fontDec.addEventListener("click", () => {
      state.prefs.fontSize = Math.max(14, state.prefs.fontSize - 1);
      el.script.style.fontSize = `${state.prefs.fontSize}px`;
      savePrefs();
    });
    el.fontInc.addEventListener("click", () => {
      state.prefs.fontSize = Math.min(26, state.prefs.fontSize + 1);
      el.script.style.fontSize = `${state.prefs.fontSize}px`;
      savePrefs();
    });

    el.btnImportText.addEventListener("click", () => el.fileTextInput.click());
    el.fileTextInput.addEventListener("change", async () => {
      const file = el.fileTextInput.files?.[0];
      if (!file) return;
      const text = await file.text();
      await addBook(file.name.replace(/\.(txt|md|markdown)$/i, ""), text);
      el.fileTextInput.value = "";
    });

    el.btnPasteText.addEventListener("click", () => {
      el.pasteTitle.value = "";
      el.pasteBody.value = "";
      el.modalBackdrop.hidden = false;
      el.pasteTitle.focus();
    });
    el.pasteCancel.addEventListener("click", () => {
      el.modalBackdrop.hidden = true;
    });
    el.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === el.modalBackdrop) el.modalBackdrop.hidden = true;
    });
    el.pasteSave.addEventListener("click", async () => {
      if (!el.pasteBody.value.trim()) return;
      await addBook(el.pasteTitle.value.trim() || t("粘贴的文章", "Pasted Note"), el.pasteBody.value);
      el.modalBackdrop.hidden = true;
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || !el.modalBackdrop.hidden) return;
      if (state.mode === "tts") {
        if (e.code === "Space") {
          e.preventDefault();
          togglePlay();
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          jumpTo(state.currentIndex - 1, state.playing);
        } else if (e.code === "ArrowRight") {
          e.preventDefault();
          jumpTo(state.currentIndex + 1, state.playing);
        }
      } else if (state.mode === "audio" && state.activeTrackId && e.code === "Space") {
        e.preventDefault();
        if (el.audioEl.paused) el.audioEl.play().catch(() => {});
        else el.audioEl.pause();
      }
    });

    // Audio events
    el.btnAddAudio.addEventListener("click", () => el.fileAudioInput.click());
    el.dropzone.addEventListener("click", () => el.fileAudioInput.click());
    el.fileAudioInput.addEventListener("change", () => {
      addAudioFiles(el.fileAudioInput.files);
      el.fileAudioInput.value = "";
    });
    ["dragenter", "dragover"].forEach((ev) => {
      el.dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        el.dropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      el.dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        el.dropzone.classList.remove("dragover");
        if (ev === "drop" && e.dataTransfer?.files) addAudioFiles(e.dataTransfer.files);
      });
    });

    el.audioPlay.addEventListener("click", () => {
      if (!state.activeTrackId) return;
      stopSpeech();
      if (el.audioEl.paused) el.audioEl.play().catch(() => {});
      else el.audioEl.pause();
    });
    el.audioBack15.addEventListener("click", () => {
      el.audioEl.currentTime = Math.max(0, el.audioEl.currentTime - 15);
    });
    el.audioFwd30.addEventListener("click", () => {
      el.audioEl.currentTime = Math.min(el.audioEl.duration || 0, el.audioEl.currentTime + 30);
    });
    el.audioPrev.addEventListener("click", () => {
      const idx = state.tracks.findIndex((x) => x.id === state.activeTrackId);
      if (idx > 0) selectTrack(state.tracks[idx - 1].id, true);
    });
    el.audioNext.addEventListener("click", () => {
      const idx = state.tracks.findIndex((x) => x.id === state.activeTrackId);
      if (idx >= 0 && idx + 1 < state.tracks.length) selectTrack(state.tracks[idx + 1].id, true);
    });
    el.audioRate.addEventListener("change", () => {
      el.audioEl.playbackRate = Number(el.audioRate.value) || 1.0;
    });
    el.audioRange.addEventListener("input", () => {
      el.audioEl.currentTime = Number(el.audioRange.value) || 0;
    });

    el.audioEl.addEventListener("play", updatePlayButtons);
    el.audioEl.addEventListener("pause", updatePlayButtons);
    el.audioEl.addEventListener("timeupdate", () => {
      const cur = el.audioEl.currentTime || 0;
      const dur = el.audioEl.duration || 0;
      if (dur > 0) {
        el.audioRange.max = String(dur);
        el.audioRange.value = String(cur);
      }
      el.audioTime.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      const trk = state.tracks.find((x) => x.id === state.activeTrackId);
      if (trk && Math.floor(cur) % 3 === 0) {
        state.audioPositions[trk.key] = cur;
        saveAudioPos();
      }
    });
    el.audioEl.addEventListener("ended", () => {
      const idx = state.tracks.findIndex((x) => x.id === state.activeTrackId);
      if (idx >= 0 && idx + 1 < state.tracks.length) {
        selectTrack(state.tracks[idx + 1].id, true);
      }
    });

    window.addEventListener("beforeunload", () => stopSpeech());
    window.__hubRender = () => {
      populateVoices();
      renderBookshelf();
      renderReader();
      renderTracks();
      updatePlayButtons();
    };
  }

  async function init() {
    loadPrefs();
    el.rateSelect.value = String(state.prefs.rate || 1);
    el.audioRate.value = String(state.prefs.rate || 1);
    populateVoices();
    if ("speechSynthesis" in window && typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    const stored = await dbGetAllBooks();
    if (stored.length) {
      state.books = stored;
    } else {
      state.books = [{ ...SAMPLE_BOOK }];
      await dbPutBook(state.books[0]);
    }
    bindEvents();
    updatePlayButtons();
    renderTracks();
    selectBook(state.books[0].id);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
