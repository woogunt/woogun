(() => {
  "use strict";

  // =========================================================
  // 상수
  // =========================================================
  const KEY = "uridul-v1";
  const SESSION_KEY = "uridul-session";
  const LOCAL_KEY = "uridul-local"; // 이 기기 전용 설정 (위젯 배치, 배경, 알림 읽음)
  const DAY = 86400000;
  const SHARE_ENABLED = !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.projectId);
  const COLLS = ["events", "bucket", "diary", "comments", "records", "expenses", "photos", "places"];

  const MOODS = ["😊", "🥰", "😴", "😢", "😠", "🤒"];
  const CULTURE = [
    { id: "movie", label: "영화", em: "🎬" },
    { id: "exhibit", label: "전시", em: "🖼️" },
    { id: "escape", label: "방탈출", em: "🔐" },
  ];
  const FOOD = [
    { id: "restaurant", label: "음식점", em: "🍽️" },
    { id: "cafe", label: "카페", em: "☕" },
    { id: "cooking", label: "요리", em: "🍳" },
  ];
  const EXP_CATS = ["식비", "카페", "문화", "교통", "숙소", "쇼핑", "선물", "기타"];
  const DEFAULT_WIDGETS = ["dday", "calendar", "diary", "album"];
  const DEFAULT_TITLE = "우리둘"; // 이름을 정하지 않았을 때
  // 버튼 아이콘 (글자 대신 그림이라 어느 폰에서나 정확히 가운데)
  const ICON = {
    plus: `<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
    bell: `<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>`,
    gear: `<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    back: `<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
    next: `<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
    search: `<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>`,
    camera: `<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.4"/></svg>`,
    up: `<svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`,
    down: `<svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>`,
    close: `<svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  };


  // =========================================================
  // 저장소
  // =========================================================
  const defaults = () => ({
    profile: null, // { p1, p2, start, dayOne }
    moods: {},     // { "YYYY-MM-DD": { p1, p2 } }
    events: [],    // { id, date, end?, title, owner: "p1"|"p2"|"both", time?, memo?, by, at }
    bucket: [],    // { id, title, done, by, at }
    diary: [],     // { id, date, title, body, photo, by, at }
    comments: [],  // { id, diaryId, body, by, at } — 일기 댓글
    records: [],   // { id, cat, title, date, rating, memo, photo, by, at }
    expenses: [],  // { id, date, title, amount, cat, payer, by, at }
    photos: [],    // { id, src, by, at }
    places: [],    // { id: "kr-seoul" | "w-jp", by, at }
  });

  const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  let state = Object.assign(defaults(), readJSON(KEY) || {});
  let local = Object.assign({ widgets: DEFAULT_WIDGETS.slice(), bg: null, lastSeen: Date.now(), glass: { alpha: 0.32, blur: 24, tone: "auto" } }, readJSON(LOCAL_KEY) || {});
  if (!local.glass) local.glass = { alpha: 0.32, blur: 24, tone: "auto" };
  if (!local.glass.tone) local.glass.tone = "auto";
  let session = readJSON(SESSION_KEY); // 공유 모드: { roomId, role, code? }

  // ---- 이전 버전 데이터 변환 ----
  if (state.profile && state.profile.me !== undefined) {
    const { me, you, ...rest } = state.profile;
    state.profile = { p1: me, p2: you, ...rest };
    for (const k in state.moods) {
      const { me: a, you: b } = state.moods[k];
      state.moods[k] = JSON.parse(JSON.stringify({ p1: a || undefined, p2: b || undefined }));
    }
  }
  if (Array.isArray(state.letters)) {
    for (const l of state.letters) {
      const d = new Date(l.at);
      state.diary.push({
        id: l.id, date: ymd(d), title: "편지", body: l.body,
        by: state.profile && l.from === state.profile.p2 ? "p2" : "p1", at: l.at,
      });
    }
    delete state.letters;
  }
  if (state.theme !== undefined) delete state.theme;

  const shared = () => !!(session && session.roomId);
  const role = () => (session && session.role) || local.myRole || "p1";
  const other = () => (role() === "p1" ? "p2" : "p1");
  const nameOf = (r) => (state.profile && state.profile[r]) || (r === role() ? "나" : "상대");

  function save() {
    // 공유 모드에서는 사진류를 서버에서 다시 받으므로 로컬 캐시에서 제외 (용량 절약)
    const data = shared()
      ? { ...state, photos: [], diary: state.diary.map(stripPhoto), records: state.records.map(stripPhoto) }
      : state;
    if (!writeJSON(KEY, data)) toast("저장 공간이 부족해요. 사진을 몇 장 지워주세요.");
  }
  const stripPhoto = ({ photo, ...rest }) => rest;
  // ---- 배경 사진은 큰 저장 공간(IndexedDB)에 따로 (localStorage는 작아서 가득 차면 저장이 안 됨) ----
  const IDB_NAME = "uridul", IDB_STORE = "kv";
  function idb(mode, fn) {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE);
        req.onerror = () => resolve(undefined);
        req.onsuccess = () => {
          try {
            const tx = req.result.transaction(IDB_STORE, mode);
            const out = fn(tx.objectStore(IDB_STORE));
            tx.oncomplete = () => resolve(out && "result" in out ? out.result : true);
            tx.onerror = () => resolve(undefined);
          } catch { resolve(undefined); }
        };
      } catch { resolve(undefined); }
    });
  }
  const idbGet = (k) => idb("readonly", (st) => st.get(k));
  const idbSet = (k, v) => idb("readwrite", (st) => (v == null ? st.delete(k) : st.put(v, k)));
  let bgStored = local.bg || null;       // IndexedDB에 마지막으로 저장한 배경
  let bgInIdb = false;                   // IndexedDB를 쓸 수 있는지
  const bgLoaded = (async () => {
    const v = await idbGet("bg");
    if (v === undefined && !("indexedDB" in window)) return;
    bgInIdb = true;
    if (typeof v === "string" && v) { if (!local.bg) local.bg = v; bgStored = v; }
    else if (local.bg) { await idbSet("bg", local.bg); bgStored = local.bg; } // 예전처럼 localStorage에 있던 배경을 옮김
    writeLocalNow();
  })().finally(() => { if (!prefsSnap) prefsSnap = snapOf(); });
  function writeLocalNow() {
    // 배경 사진은 IndexedDB에 있으면 localStorage에는 빼고 저장 (용량 절약)
    const data = bgInIdb ? { ...local, bg: undefined } : local;
    if (!writeJSON(LOCAL_KEY, data)) {
      if (!bgInIdb) toast("배경 사진이 너무 커서 이 폰에 저장하지 못했어요. 다른 사진으로 해보세요.");
    }
    if (bgInIdb && (local.bg || null) !== bgStored) { bgStored = local.bg || null; idbSet("bg", bgStored); }
  }
  const saveLocal = () => { writeLocalNow(); schedulePrefsSync(); };

  // ---- 내 기기 설정을 내 구글 계정에 백업 (Firebase 공유 모드) ----
  // 항목마다 "언제 바꿨는지"를 따로 기록해서, 바꾼 적 없는 기본값(예: 배경 없음)이 다른 폰의 설정을 덮어쓰지 않게
  const PREF_KEYS = ["bg", "bgLum", "glass", "calPhotos", "lastSeen", "myRole", "icsSent"];
  if (!local.prefTimes) local.prefTimes = {};
  let prefsSnap = null, prefsTimer = null, prefsReady = false;
  const snapOf = () => { const o = {}; for (const k of PREF_KEYS) o[k] = JSON.stringify(local[k] === undefined ? null : local[k]); return o; };
  function schedulePrefsSync() {
    // 바뀐 항목에 "바꾼 시각"을 항상 기록 (로그인 확인 전에 바꿔도 나중에 덮어써지지 않게)
    if (!prefsSnap) return;
    const now = snapOf();
    const changed = PREF_KEYS.filter((k) => now[k] !== prefsSnap[k]);
    if (!changed.length) return;
    const at = Date.now();
    for (const k of changed) local.prefTimes[k] = at;
    prefsSnap = now;
    writeLocalNow();
    if (!prefsReady || !session || session.artifact || !syncMod || !syncMod.savePrefs) return;
    clearTimeout(prefsTimer);
    prefsTimer = setTimeout(pushPrefs, 1500);
  }
  async function pushPrefs() {
    try {
      const values = {}, times = {};
      for (const k of PREF_KEYS) if (local.prefTimes[k]) { values[k] = local[k] === undefined ? null : local[k]; times[k] = local.prefTimes[k]; }
      // 계정에 올리는 배경은 문서 크기 제한(1MB) 안으로 줄여서
      if (typeof values.bg === "string" && values.bg.length > 700000) values.bg = await shrinkDataURL(values.bg, 700000);
      await syncMod.savePrefs({ values, times });
    } catch (e) { console.warn("prefs", e); }
  }
  // 로그인 직후: 계정 쪽에서 더 나중에 바꾼 항목만 가져옴
  async function restorePrefs(s) {
    if (!s.loadPrefs) return;
    await bgLoaded;
    const remote = await s.loadPrefs();
    let changed = false;
    if (remote && remote.times && remote.values) {
      for (const k of PREF_KEYS) {
        const t = remote.times[k] || 0;
        if (t > (local.prefTimes[k] || 0) && k in remote.values) { local[k] = remote.values[k]; local.prefTimes[k] = t; changed = true; }
      }
    } else if (remote) {
      // 예전 방식으로 저장된 설정: 이 폰에 없는 값만 채움 (있는 값은 절대 지우지 않음)
      for (const k of PREF_KEYS) {
        if (remote[k] != null && (local[k] == null)) { local[k] = remote[k]; changed = true; }
      }
    }
    prefsSnap = snapOf();
    prefsReady = !!(session && !session.artifact);
    if (changed) { writeLocalNow(); applyBg(); render(); }
    // 이 폰에서 바꾼 적 있는 항목은 새 방식으로 올려둠
    if (Object.keys(local.prefTimes).length) { clearTimeout(prefsTimer); prefsTimer = setTimeout(pushPrefs, 1500); }
  }
  const saveSession = () => {
    if (session && session.artifact) return; // claude.ai 링크 공유는 열 때마다 확인
    try { session ? writeJSON(SESSION_KEY, session) : localStorage.removeItem(SESSION_KEY); } catch { /* 저장소 막힘 */ }
  };
  if (session && session.artifact) session = null;

  // =========================================================
  // 유틸
  // =========================================================
  function $(s, el = document) { return el.querySelector(s); }
  function $$(s, el = document) { return [...el.querySelectorAll(s)]; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function ymd(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function parse(s) { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); }
  function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
  // 여러 날 일정: date(시작) ~ end(끝, 없으면 하루)
  const evEnd = (e) => (e.end && e.end > e.date ? e.end : e.date);
  const evCovers = (e, k) => e.date <= k && k <= evEnd(e);
  const evMulti = (e) => evEnd(e) !== e.date;
  function evDays(e) {
    const out = []; const end = evEnd(e);
    for (let d = parse(e.date), i = 0; i < 366; i++, d = addDays(d, 1)) { const k = ymd(d); out.push(k); if (k >= end) break; }
    return out;
  }
  const evRange = (e) => {
    if (!evMulti(e)) return "";
    const a = parse(e.date), b = parse(evEnd(e));
    return `${a.getMonth() + 1}/${a.getDate()} ~ ${b.getMonth() + 1}/${b.getDate()}`;
  };
  function diffDays(a, b) { return Math.round((parse(ymd(b)) - parse(ymd(a))) / DAY); }
  const WD = ["일", "월", "화", "수", "목", "금", "토"];
  const fmt = (d) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  const fmtW = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`;
  const fmtLong = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`;
  const won = (n) => `${Math.round(n || 0).toLocaleString("ko-KR")}원`;
  const stars = (n) => "★".repeat(n || 0) + "☆".repeat(5 - (n || 0));

  // 사진 dataURL만 허용 (스타일/속성에 넣기 전 검증)
  const IMG_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const safeImg = (s) => (typeof s === "string" && IMG_RE.test(s) ? s : "");
  const bgStyle = (s) => (safeImg(s) ? `style="background-image:url('${s}')"` : "");

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 2500);
  }

  function resizeImage(file, max, quality = 0.75) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  function pickImages({ multiple = false, capture = false, video = false } = {}) {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file"; input.accept = video ? "image/*,video/*" : "image/*"; input.multiple = multiple;
      if (capture) input.setAttribute("capture", "environment");
      input.onchange = () => resolve([...input.files]);
      input.click();
    });
  }

  // =========================================================
  // 동기화 / 저장
  // =========================================================
  let syncMod = null;
  let artifactBackend = null; // claude.ai 링크(아티팩트)의 공유 저장소
  async function sync() {
    if (artifactBackend) return artifactBackend;
    if (!syncMod) syncMod = await import("./sync.js?v=2026122605146"); // 버전 표시로 예전 저장본 대신 새 파일
    await syncMod.init();
    return syncMod;
  }

  // ---------------------------------------------------------
  // claude.ai 아티팩트 공유 저장소 (db) — 링크 하나가 둘만의 공간
  //   space/main            { profile, moods, members: { p1: 사용자id, p2: 사용자id } }
  //   space/main/<컬렉션>/<id>  일정·일기·사진 등 하나씩
  // ---------------------------------------------------------
  const SPACE = "space/main";
  const DOC_MAX = 240000; // 문서 하나 256KiB 제한 → 사진은 이보다 작게
  const withTimeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((res) => setTimeout(() => res(null), ms))]);
  const plain = (o) => JSON.parse(JSON.stringify(o)); // undefined 제거

  // 사진(dataURL)이 너무 크면 더 작게 다시 압축
  function shrinkDataURL(src, maxLen = DOC_MAX) {
    if (typeof src !== "string" || src.length <= maxLen) return Promise.resolve(src);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        for (const [max, q] of [[960, 0.72], [820, 0.66], [700, 0.6], [560, 0.55], [420, 0.5]]) {
          const sc = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          const out = c.toDataURL("image/jpeg", q);
          if (out.length <= maxLen) return resolve(out);
        }
        resolve(null);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  async function shrinkItem(data) {
    const out = { ...data };
    for (const k of ["src", "photo"]) if (typeof out[k] === "string") out[k] = await shrinkDataURL(out[k]);
    return out;
  }

  function makeArtifactBackend(db, uid) {
    const space = db.doc(SPACE);
    const coll = (c) => db.collection(`${SPACE}/${c}`);
    const roomFrom = (d) => ({ ...d, members: Object.values(d.members || {}).filter(Boolean) });
    return {
      async init() {},
      async createRoom(profile, localData = {}) {
        // 이미 공간이 있으면 절대 덮어쓰지 않음 (다른 기기나 상대가 먼저 만든 경우)
        const cur = await space.get();
        if (cur.exists) throw Object.assign(new Error("space exists"), { code: "exists" });
        await space.set(plain({ profile, moods: localData.moods || {}, members: { p1: uid }, createdAt: Date.now() }));
        // 이 기기에 있던 기록을 함께 올림 (하나씩, 사진은 크기를 줄여서)
        for (const c of COLLS) {
          for (const item of localData[c] || []) {
            const { id, ...rest } = item;
            try { await coll(c).doc(id).set(plain(await shrinkItem(rest))); } catch (e) { console.error("upload", c, id, e); }
          }
        }
        return { roomId: "artifact", role: "p1", artifact: true };
      },
      async claim(r) {
        await space.update({ members: { [r]: uid } });
        return { roomId: "artifact", role: r, artifact: true };
      },
      async switchRole(from, to) {
        await space.update({ members: { [to]: uid, [from]: null } });
      },
      subscribe(_, { onRoom, onColl, onError }) {
        const unsubs = [
          space.onSnapshot((snap) => { if (snap.exists) onRoom(roomFrom(snap.data())); }, onError),
          ...COLLS.map((c) => coll(c).onSnapshot((qs) => onColl(c, qs.docs.map((d) => ({ id: d.id, ...d.data() }))), onError)),
        ];
        return () => unsubs.forEach((u) => u());
      },
      ops: {
        add: async (_, c, { id, ...data }) => coll(c).doc(id).set(plain(await shrinkItem(data))),
        update: async (_, c, id, patch) => coll(c).doc(id).update(plain(await shrinkItem(patch))),
        remove: (_, c, id) => coll(c).doc(id).delete(),
        setProfile: (_, profile) => space.update(plain({ profile })),
        setWidgets: (_, widgets) => space.update({ widgets }),
        setMood: (_, date, r, mood) => space.update({ moods: { [date]: { [r]: mood ?? null } } }),
      },
    };
  }

  function setBadge(text, off) {
    const b = $("#syncBadge");
    const live = !!text && text.startsWith("● "); // 공유 중이면 초록 불이 깜빡임
    b.classList.toggle("hidden", !text);
    b.classList.toggle("off", !!off);
    b.classList.toggle("live", live);
    b.textContent = live ? text.slice(2) : text || "";
    if (live) b.insertAdjacentHTML("afterbegin", '<i class="live-dot" aria-hidden="true"></i>');
  }

  async function remote(fn) {
    try {
      await fn(await sync());
    } catch (e) {
      console.error(e);
      toast("저장에 실패했어요. 인터넷 연결을 확인해주세요.");
    }
  }

  // 모든 데이터 변경은 store를 거침: 로컬 모드면 바로 저장, 공유 모드면 서버에 쓰고 실시간 구독으로 갱신
  const store = {
    async add(coll, item) {
      item = { by: role(), at: Date.now(), ...item };
      if (shared()) {
        await remote((s) => s.ops.add(session.roomId, coll, item));
        notifyPartner(coll, item);
        return;
      }
      state[coll] = state[coll].filter((x) => x.id !== item.id);
      state[coll].push(item); sortColl(coll); save(); render();
    },
    async update(coll, id, patch) {
      if (shared()) return remote((s) => s.ops.update(session.roomId, coll, id, patch));
      Object.assign(state[coll].find((x) => x.id === id) || {}, patch); sortColl(coll); save(); render();
    },
    async remove(coll, id) {
      if (shared()) return remote((s) => s.ops.remove(session.roomId, coll, id));
      state[coll] = state[coll].filter((x) => x.id !== id); save(); render();
    },
    async setProfile(p) {
      if (shared()) return remote((s) => s.ops.setProfile(session.roomId, p));
      state.profile = p; save(); render();
    },
    async setMood(date, who, mood) {
      if (shared()) return remote((s) => s.ops.setMood(session.roomId, date, who, mood));
      state.moods[date] = { ...(state.moods[date] || {}), [who]: mood }; save(); render();
    },
  };

  const byAtDesc = (a, b) => (b.at || 0) - (a.at || 0);
  const SORTERS = {
    comments: (a, b) => (a.at || 0) - (b.at || 0),
    events: (a, b) => a.date.localeCompare(b.date),
    diary: (a, b) => b.date.localeCompare(a.date) || byAtDesc(a, b),
    records: (a, b) => (b.date || "").localeCompare(a.date || "") || byAtDesc(a, b),
    expenses: (a, b) => b.date.localeCompare(a.date) || byAtDesc(a, b),
  };
  const sortColl = (c) => state[c].sort(SORTERS[c] || byAtDesc);

  // ---- 실시간 구독 ----
  let unsubscribe = null;
  let memberCount = 2;

  async function connect() {
    if (unsubscribe) unsubscribe();
    setBadge("연결 중…", true);
    let s;
    try { s = await sync(); } catch (e) { console.error(e); setBadge("오프라인", true); return; }
    if (!session.artifact && s.remember) {
      s.remember(session.roomId, session.role).catch(() => {})
        .then(() => restorePrefs(s)).catch((e) => console.warn("restore prefs", e));
      refreshPush(s);
    }
    unsubscribe = s.subscribe(session.roomId, {
      onRoom(room) {
        state.profile = room.profile;
        state.moods = room.moods || {};
        state.push = room.push || {};
        if (validWidgets(room.widgets)) {
          state.widgets = validWidgets(room.widgets);
          if (!press || !press.dragging) { local.widgets = state.widgets; saveLocal(); }
        } else if (!state.widgetsPushed) {
          state.widgetsPushed = true; // 아직 공유된 배치가 없으면 지금 내 배치를 둘의 배치로
          s.ops.setWidgets(session.roomId, validWidgets(local.widgets) || DEFAULT_WIDGETS.slice()).catch((e) => console.warn(e));
        }
        memberCount = room.members.length;
        if (memberCount >= 2 && session.code) { delete session.code; saveSession(); }
        setBadge(memberCount >= 2 ? "● 공유 중" : "상대 기다리는 중", memberCount < 2);
        save(); render();
      },
      onColl(coll, items) {
        state[coll] = items; sortColl(coll);
        save(); render();
      },
      onError(e) {
        console.error(e);
        if (e && e.coll) return; // 일정·댓글 같은 목록 하나의 오류로는 로그아웃하지 않음
        if (session && session.artifact) { setBadge(e && e.code === "revoked" ? "연결 끊김" : "오프라인", true); return; }
        if (e.code === "permission-denied" || e.message === "not-found") {
          setBadge("연결 끊김", true);
          toast("이 기기의 연결이 해제됐어요. 상대에게 새 초대 코드를 받아주세요.");
          disconnectLocal();
        } else {
          setBadge("오프라인", true);
        }
      },
    });
  }

  function disconnectLocal() {
    if (unsubscribe) unsubscribe();
    unsubscribe = null;
    session = null; saveSession();
    state = defaults(); save();
    closeAllPages(); boot();
  }

  // =========================================================
  // 날짜 계산
  // =========================================================
  function ddayCount() {
    const p = state.profile;
    return diffDays(parse(p.start), today()) + (p.dayOne ? 1 : 0);
  }
  function anniversaries(limitYears = 30) {
    const p = state.profile;
    const start = parse(p.start);
    const offset = p.dayOne ? 1 : 0;
    const list = [];
    for (let n = 100; n <= 365 * limitYears; n += 100) list.push({ label: `${n}일`, date: addDays(start, n - offset) });
    for (let y = 1; y <= limitYears; y++) {
      const d = new Date(start); d.setFullYear(start.getFullYear() + y);
      list.push({ label: `${y}주년`, date: d });
    }
    return list.sort((a, b) => a.date - b.date);
  }
  const upcomingAnniv = (count) => anniversaries().filter((a) => a.date >= today()).slice(0, count);
  // ---- 법정 공휴일 (대체공휴일 자동 계산) ----
  // 음력 명절은 양력 날짜표: [설날, 부처님오신날, 추석]
  const LUNAR = {
    2024: ["2024-02-10", "2024-05-15", "2024-09-17"], 2025: ["2025-01-29", "2025-05-05", "2025-10-06"],
    2026: ["2026-02-17", "2026-05-24", "2026-09-25"], 2027: ["2027-02-07", "2027-05-13", "2027-09-15"],
    2028: ["2028-01-27", "2028-05-02", "2028-10-03"], 2029: ["2029-02-13", "2029-05-20", "2029-09-22"],
    2030: ["2030-02-03", "2030-05-09", "2030-09-12"], 2031: ["2031-01-23", "2031-05-28", "2031-10-01"],
    2032: ["2032-02-11", "2032-05-16", "2032-09-19"],
  };
  // 선거일 등 그 해에만 쉬는 날
  const EXTRA_HOL = { "2024-04-10": "국회의원 선거", "2024-10-01": "국군의 날", "2025-01-27": "임시공휴일", "2025-06-03": "대통령 선거", "2026-06-03": "지방선거", "2028-04-12": "국회의원 선거", "2030-06-12": "지방선거" };
  const holCache = {};
  function holidaysOf(y) {
    if (holCache[y]) return holCache[y];
    const h = new Map();
    const add = (k, name) => { if (!h.has(k)) h.set(k, name); else if (!h.get(k).includes(name)) h.set(k, h.get(k) + "·" + name); };
    const fixed = [["01-01", "신정"], ["03-01", "삼일절"], ["05-05", "어린이날"], ["06-06", "현충일"], ["08-15", "광복절"], ["10-03", "개천절"], ["10-09", "한글날"], ["12-25", "성탄절"]];
    for (const [md, n] of fixed) add(`${y}-${md}`, n);
    const lunar = LUNAR[y];
    const blocks = [];
    if (lunar) {
      for (const [i, n] of [[0, "설날"], [2, "추석"]]) {
        const c = parse(lunar[i]); const days = [-1, 0, 1].map((o) => ymd(addDays(c, o)));
        blocks.push({ days, name: n });
      }
      add(lunar[1], "부처님오신날");
    }
    for (const k in EXTRA_HOL) if (k.startsWith(y + "-")) add(k, EXTRA_HOL[k]);
    // 명절 연휴(전날~다음날) 먼저 넣고, 겹치는지 보려고 원래 공휴일 목록 저장
    const base = new Map(h);
    for (const b of blocks) for (const k of b.days) add(k, b.name);
    const isHol = (k) => h.has(k);
    const nextFree = (k, skipSat) => { let d = addDays(parse(k), 1); while (isHol(ymd(d)) || d.getDay() === 0 || (skipSat && d.getDay() === 6)) d = addDays(d, 1); return ymd(d); };
    // 설날·추석: 연휴가 일요일이나 다른 공휴일과 겹치면 연휴 다음 첫 평일
    for (const b of blocks) {
      if (b.days.some((k) => parse(k).getDay() === 0 || base.has(k))) add(nextFree(b.days[2], false), "대체공휴일(" + b.name + ")");
    }
    // 삼일절·어린이날·광복절·개천절·한글날·부처님오신날·성탄절: 토/일요일이나 다른 공휴일과 겹치면 다음 첫 평일
    const subs = ["03-01", "05-05", "08-15", "10-03", "10-09", "12-25"].map((md) => `${y}-${md}`);
    if (lunar) subs.push(lunar[1]);
    for (const k of new Set(subs)) {
      const wd = parse(k).getDay();
      // 설날·추석 연휴와 겹친 날은 위에서 연휴 대체공휴일 하나로 처리됨
      if (blocks.some((b) => b.days.includes(k))) continue;
      const overlap = (base.get(k) || "").includes("·");
      if (wd === 0 || wd === 6 || overlap) {
        const nm = (base.get(k) || "").split("·")[0];
        add(nextFree(k, true), "대체공휴일(" + nm + ")");
      }
    }
    holCache[y] = h;
    return h;
  }
  const holidayOn = (k) => holidaysOf(+k.slice(0, 4)).get(k) || "";

  function specialDays() {
    const m = new Map(anniversaries().map((a) => [ymd(a.date), a.label]));
    m.set(state.profile.start, "처음 만난 날");
    return m;
  }

  // =========================================================
  // 입력 폼 (바텀 시트)
  // =========================================================
  let formSubmit = null;

  function openForm({ title, fields, okText = "저장", onSubmit }) {
    $("#modalTitle").textContent = title;
    $("#modalOk").textContent = okText;
    $("#modalFields").innerHTML = fields.map(fieldHTML).join("");
    formSubmit = onSubmit;
    $("#modal").classList.remove("hidden");
    const first = $("#modalFields input:not([type=hidden]), #modalFields textarea");
    if (first && first.type !== "date") setTimeout(() => first.focus(), 50);
  }
  // 브라우저 confirm() 대신 쓰는 확인 창 (일부 환경에서 confirm이 막혀 있음)
  function ask(message, okText = "확인") {
    return new Promise((resolve) => {
      const box = $("#askBox");
      $("#askMsg").textContent = message;
      $("#askOk").textContent = okText;
      box.classList.remove("hidden");
      const done = (v) => { box.classList.add("hidden"); box.onclick = null; resolve(v); };
      box.onclick = (e) => {
        if (e.target.id === "askOk") done(true);
        else if (e.target.id === "askCancel" || e.target === box) done(false);
      };
    });
  }

  function closeForm() { $("#modal").classList.add("hidden"); formSubmit = null; }

  function fieldHTML(f) {
    const v = f.value ?? "";
    const req = f.required ? "required" : "";
    const ph = f.placeholder ? `placeholder="${esc(f.placeholder)}"` : "";
    const ml = f.max ? `maxlength="${f.max}"` : "";
    let inner;
    switch (f.type) {
      case "textarea":
        inner = `<textarea name="${f.name}" rows="${f.rows || 5}" ${req} ${ph} ${ml}>${esc(v)}</textarea>`; break;
      case "seg":
        inner = `<input type="hidden" name="${f.name}" value="${esc(v)}" />
          <div class="seg seg-input ${f.colored ? "seg-own" : ""} ${f.wrap ? "seg-wrap" : ""}" data-seg="${f.name}" ${f.multi ? "data-multi" : ""}>${f.options.map((o) =>
            `<button type="button" data-v="${esc(o.value)}" class="${f.colored ? "own-" + esc(o.value) : ""} ${(f.multi ? String(v).split(",").includes(o.value) : o.value === v) ? "on" : ""}">${esc(o.label)}</button>`).join("")}</div>`;
        break;
      case "note":
        return `<p class="form-note">${esc(f.label)}</p>`;
      case "select":
        inner = `<select name="${f.name}">${f.options.map((o) =>
          `<option value="${esc(o.value)}" ${o.value === v ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
        break;
      case "rating":
        inner = `<input type="hidden" name="${f.name}" value="${+v || 0}" />
          <div class="stars" data-stars="${f.name}">${[1, 2, 3, 4, 5].map((n) =>
            `<button type="button" data-n="${n}" class="${n <= v ? "on" : ""}">★</button>`).join("")}</div>`;
        break;
      case "photo":
        inner = `<input type="hidden" name="${f.name}" value="${esc(safeImg(v))}" />
          <div class="photo-field" data-photo="${f.name}">
            <div class="thumb" ${bgStyle(v)}>${safeImg(v) ? "" : "📷"}</div>
            <button type="button" class="link" data-photo-clear>${safeImg(v) ? "사진 빼기" : "사진 추가"}</button>
          </div>`;
        break;
      default:
        inner = `<input type="${f.type || "text"}" name="${f.name}" value="${esc(v)}" ${req} ${ph} ${ml}
          ${f.type === "number" ? 'inputmode="numeric" min="0" step="1"' : ""} />`;
    }
    return `<label>${esc(f.label)}${inner}</label>`;
  }

  $("#modalFields").addEventListener("click", async (e) => {
    const segBtn = e.target.closest("[data-seg] button");
    if (segBtn) {
      const seg = segBtn.parentElement;
      if (seg.hasAttribute("data-multi")) segBtn.classList.toggle("on");
      else $$("button", seg).forEach((b) => b.classList.toggle("on", b === segBtn));
      $(`input[name="${seg.dataset.seg}"]`, $("#modalFields")).value = $$("button.on", seg).map((b) => b.dataset.v).join(",");
      return;
    }
    const star = e.target.closest("[data-stars] button");
    if (star) {
      const box = star.parentElement; const n = +star.dataset.n;
      $$("button", box).forEach((b) => b.classList.toggle("on", +b.dataset.n <= n));
      $(`input[name="${box.dataset.stars}"]`, $("#modalFields")).value = n;
      return;
    }
    const pf = e.target.closest("[data-photo]");
    if (pf) {
      e.preventDefault();
      const input = $(`input[name="${pf.dataset.photo}"]`, $("#modalFields"));
      const thumb = $(".thumb", pf), btn = $("[data-photo-clear]", pf);
      if (input.value && e.target.closest("[data-photo-clear]")) {
        input.value = ""; thumb.removeAttribute("style"); thumb.textContent = "📷"; btn.textContent = "사진 추가";
        return;
      }
      const [file] = await pickImages();
      if (!file) return;
      try {
        const src = await resizeImage(file, 720, 0.72);
        input.value = src; thumb.style.backgroundImage = `url('${src}')`; thumb.textContent = ""; btn.textContent = "사진 빼기";
      } catch { toast("사진을 읽을 수 없어요."); }
    }
  });
  $("#modalForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target));
    for (const k in values) if (typeof values[k] === "string") values[k] = values[k].trim();
    const fn = formSubmit;
    closeForm();
    if (fn) await fn(values);
  });
  $("#modalCancel").addEventListener("click", closeForm);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeForm(); });

  // =========================================================
  // 위젯
  // =========================================================
  const latestPhotoBy = (r) => state.photos.find((p) => p.by === r && safeImg(p.src));
  const visited = (prefix) => state.places.filter((p) => p.id.startsWith(prefix));

  // ---- 데이트 지도: 시·도 → 시·군·구 ----
  const SGG = window.SGG_INDEX || {};
  const SGG_TOTAL = Object.values(SGG).reduce((n, l) => n + l.length, 0);
  const PROV_OF_CODE = {};
  for (const [prov, list] of Object.entries(SGG)) list.forEach(([code]) => (PROV_OF_CODE[code] = prov));
  const provName = (prov) => (window.MAP_KR.locations.find((l) => l.id === prov) || {}).name || prov;
  const sggName = (code) => ((SGG[PROV_OF_CODE[code]] || []).find(([c]) => c === code) || [])[1] || code;

  // 가본 구: 지도에 표시했거나 사진을 넣은 곳. photo = 그 구의 대표 사진(직접 고른 것, 없으면 가장 최근)
  function districtState() {
    const visitedSet = new Set(visited("d-").map((p) => p.id.slice(2)));
    const photo = new Map();
    for (const p of state.photos) {
      if (typeof p.place !== "string" || !p.place.startsWith("d-") || !safeImg(p.src)) continue;
      const code = p.place.slice(2);
      visitedSet.add(code);
      const cur = photo.get(code);
      if (!cur || (p.coverAt || 0) > (cur.coverAt || 0)) photo.set(code, p);
    }
    return { visited: visitedSet, photo };
  }
  function provinceState() {
    const ds = districtState();
    const out = {};
    for (const [prov, list] of Object.entries(SGG)) {
      const codes = list.map(([c]) => c);
      const n = codes.filter((c) => ds.visited.has(c)).length;
      const ph = codes.map((c) => ds.photo.get(c)).find(Boolean);
      out[prov] = { n, total: codes.length, photo: ph, on: n > 0 || state.places.some((p) => p.id === `kr-${prov}`) };
    }
    return out;
  }

  // 사진을 지역 모양 안에 채우는 SVG 패턴. 위치/크기는 그린 뒤 fitPatterns()가 맞춤
  let patSeq = 0;
  function mapShapes(locs, { info, action, label }) {
    let defs = "";
    const paths = locs.map((l) => {
      const st = info(l.id);
      let fill = "";
      if (st.photo) {
        const pid = `ph${++patSeq}`;
        const fr = st.photo.frame;
        defs += `<pattern id="${pid}" patternUnits="userSpaceOnUse"><image href="${st.photo.src}" preserveAspectRatio="${fr && fr.a ? "none" : "xMidYMid slice"}" /></pattern>`;
        fill = `style="fill:url(#${pid})" data-ph="${pid}" ${fr && fr.a ? `data-fr="${esc([fr.x, fr.y, fr.z, fr.a].map(Number).join(","))}"` : ""}`;
      }
      return `<path d="${l.path}" class="${st.on ? "on" : ""} ${st.photo ? "photo" : ""}" ${fill} ${action ? `data-action="${action}" data-v="${esc(l.id)}"` : ""}><title>${esc(label(l))}</title></path>`;
    }).join("");
    return `${defs ? `<defs>${defs}</defs>` : ""}${paths}`;
  }
  function fitPatterns(root) {
    $$("path[data-ph]", root).forEach((path) => {
      const pat = path.ownerSVGElement.getElementById(path.dataset.ph);
      if (!pat) return;
      let b;
      try { b = path.getBBox(); } catch { return; }
      if (!b.width) return;
      const img = pat.querySelector("image");
      const fr = path.dataset.fr ? path.dataset.fr.split(",").map(Number) : null;
      if (!fr || fr.some((n) => !isFinite(n))) {
        pat.setAttribute("x", b.x); pat.setAttribute("y", b.y);
        pat.setAttribute("width", b.width); pat.setAttribute("height", b.height);
        img.setAttribute("x", 0); img.setAttribute("y", 0);
        img.setAttribute("width", b.width); img.setAttribute("height", b.height);
        return;
      }
      const r = frameRect(b, { x: fr[0], y: fr[1], z: fr[2], a: fr[3] });
      // 사진이 모양보다 작아도 반복되지 않게, 모양+사진을 다 덮는 크기로
      const px = Math.min(b.x, r.x), py = Math.min(b.y, r.y);
      const pw = Math.max(b.x + b.width, r.x + r.w) - px, ph = Math.max(b.y + b.height, r.y + r.h) - py;
      pat.setAttribute("x", px); pat.setAttribute("y", py); pat.setAttribute("width", pw); pat.setAttribute("height", ph);
      img.setAttribute("x", r.x - px); img.setAttribute("y", r.y - py); img.setAttribute("width", r.w); img.setAttribute("height", r.h);
    });
  }
  // 사진 배치: 모양을 꽉 채우는 크기 × z, 가운데에서 (x, y)만큼 이동 (모양 크기 대비 비율)
  function frameRect(b, f) {
    const a = f.a || 1;
    const s0 = Math.max(b.width / a, b.height); // 사진 높이 (꽉 채우는 기준)
    const h = s0 * (f.z || 1), w = h * a;
    return { x: b.x + (b.width - w) / 2 + (f.x || 0) * b.width, y: b.y + (b.height - h) / 2 + (f.y || 0) * b.height, w, h };
  }

  // ---- 지도 모양에 맞게 사진 위치/크기 맞추기 ----
  async function openFramer(code) {
    const prov = PROV_OF_CODE[code];
    const m = window.MAP_SGG && window.MAP_SGG[prov];
    const loc = m && m.locations.find((x) => x.id === code);
    const pics = state.photos.filter((p) => p.place === `d-${code}` && safeImg(p.src));
    if (!loc || !pics.length) return;
    let cur = districtState().photo.get(code) || pics[0];
    let f = null;
    const box = document.createElement("div");
    box.className = "framer";
    box.innerHTML = `<div class="framer-head"><button class="btn" data-f="cancel">취소</button><b>사진 위치 맞추기</b><button class="btn primary" data-f="save">저장</button></div>
      <div class="framer-stage"><svg class="framer-svg" viewBox="${m.viewBox}">
        <defs><clipPath id="frClip"><path d="${loc.path}" /></clipPath></defs>
        <image class="fr-ghost" preserveAspectRatio="none" opacity=".35" />
        <g clip-path="url(#frClip)"><image class="fr-img" preserveAspectRatio="none" /></g>
        <path class="fr-outline" d="${loc.path}" />
      </svg></div>
      <p class="framer-tip">한 손가락으로 끌어서 옮기고, 두 손가락으로 벌리거나 오므려서 크기를 바꿔요.<br>흐리게 보이는 부분은 모양 밖이라 잘려요.</p>
      <div class="framer-zoom"><span>－</span><input type="range" min="50" max="400" step="1" data-f="zoom" aria-label="사진 크기" /><span>＋</span></div>
      <div class="framer-btns"><button class="btn" data-f="reset">처음대로</button></div>
      ${pics.length > 1 ? `<div class="framer-pics">${pics.map((p) => `<img src="${p.src}" data-pid="${esc(p.id)}" alt="" />`).join("")}</div>` : ""}`;
    document.body.appendChild(box);
    const svg = $(".framer-svg", box), outline = $(".fr-outline", box);
    const imgs = [$(".fr-img", box), $(".fr-ghost", box)];
    const zoomEl = $("[data-f=zoom]", box);
    const b = outline.getBBox();
    const pad = Math.max(b.width, b.height) * 0.35;
    svg.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
    const aspectOf = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im.naturalWidth / im.naturalHeight || 1); im.onerror = () => res(1); im.src = src; });
    const draw = () => {
      const r = frameRect(b, f);
      for (const im of imgs) { im.setAttribute("x", r.x); im.setAttribute("y", r.y); im.setAttribute("width", r.w); im.setAttribute("height", r.h); }
      zoomEl.value = Math.round(f.z * 100);
    };
    async function pick(p) {
      cur = p;
      for (const im of imgs) im.setAttribute("href", p.src);
      const a = await aspectOf(p.src);
      f = p.frame && p.frame.a ? { ...p.frame, a } : { x: 0, y: 0, z: 1, a };
      $$(".framer-pics img", box).forEach((el) => el.classList.toggle("on", el.dataset.pid === p.id));
      draw();
    }
    await pick(cur);
    const clampZ = (z) => Math.min(4, Math.max(0.5, z));
    // 손가락 끌기 / 두 손가락 확대
    const pts = new Map();
    let last = null;
    const unitsPerPx = () => { const ctm = svg.getScreenCTM(); return ctm ? 1 / ctm.a : 1; };
    const stage = $(".framer-stage", box);
    stage.addEventListener("pointerdown", (e) => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = null; });
    stage.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      e.preventDefault();
      const prev = pts.get(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        const k = unitsPerPx();
        f.x += ((e.clientX - prev.x) * k) / b.width; f.y += ((e.clientY - prev.y) * k) / b.height;
      } else if (pts.size === 2) {
        const [p1, p2] = [...pts.values()];
        const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (last) f.z = clampZ(f.z * (d / last));
        last = d;
      }
      draw();
    });
    const up = (e) => { pts.delete(e.pointerId); last = null; };
    stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
    stage.addEventListener("wheel", (e) => { e.preventDefault(); f.z = clampZ(f.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); draw(); }, { passive: false });
    box.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
    zoomEl.addEventListener("input", () => { f.z = clampZ(zoomEl.value / 100); draw(); });
    box.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-f], [data-pid]");
      if (!t) return;
      if (t.dataset.pid) { const p = pics.find((x) => x.id === t.dataset.pid); if (p) pick(p); return; }
      const act = t.dataset.f;
      if (act === "reset") { f = { x: 0, y: 0, z: 1, a: f.a }; draw(); }
      else if (act === "cancel") box.remove();
      else if (act === "save") {
        const frame = { x: +f.x.toFixed(4), y: +f.y.toFixed(4), z: +f.z.toFixed(3), a: +f.a.toFixed(4) };
        box.remove();
        await store.update("photos", cur.id, { frame, coverAt: Date.now() });
        toast("사진 위치를 저장했어요.");
      }
    });
  }

  function koreaSVG(clickable) {
    const ps = provinceState();
    const m = window.MAP_KR;
    return `<svg class="map-svg" viewBox="${m.viewBox}" role="img" aria-label="대한민국 지도">${mapShapes(m.locations, {
      info: (id) => ps[id] || {}, action: clickable ? "region" : null,
      label: (l) => `${l.name} ${ps[l.id] ? `${ps[l.id].n}/${ps[l.id].total}` : ""}`,
    })}</svg>`;
  }

  // 시·도별 시·군·구 지도는 필요할 때만 불러옴
  const scriptLoads = {};
  function loadScript(src) {
    if (!scriptLoads[src]) {
      scriptLoads[src] = new Promise((resolve, reject) => {
        const el = document.createElement("script");
        el.src = src; el.onload = resolve;
        el.onerror = () => { delete scriptLoads[src]; reject(new Error(src)); };
        document.head.appendChild(el);
      });
    }
    return scriptLoads[src];
  }
  function districtSVG(code) {
    const prov = PROV_OF_CODE[code];
    const m = window.MAP_SGG && window.MAP_SGG[prov];
    const l = m && m.locations.find((x) => x.id === code);
    if (!l) { if (prov) loadScript(`maps/sgg/${prov}.js`).then(render, () => {}); return ""; }
    const ds = districtState();
    return `<svg class="map-svg one" viewBox="${m.viewBox}" data-fit="1">${mapShapes([l], {
      info: () => ({ on: true, photo: ds.photo.get(code) }), action: null, label: (x) => x.name })}</svg>`;
  }

  // 구 하나만 그릴 때는 viewBox를 그 모양에 맞게 줄임
  function fitOne() {
    $$("svg.one[data-fit]", $("#pageBody")).forEach((svg) => {
      try {
        const b = svg.querySelector("path").getBBox();
        const pad = Math.max(b.width, b.height) * 0.06;
        svg.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
        fitPatterns(svg);
      } catch { /* 숨겨진 상태 */ }
    });
  }

  function regionSVG(prov) {
    const m = window.MAP_SGG && window.MAP_SGG[prov];
    if (!m) {
      loadScript(`maps/sgg/${prov}.js`).then(render, () => toast("지도를 불러오지 못했어요."));
      return `<div class="empty-hint">지도를 불러오는 중…</div>`;
    }
    const ds = districtState();
    return `<svg class="map-svg region-svg" viewBox="${m.viewBox}" role="img" aria-label="${esc(provName(prov))} 지도">${mapShapes(m.locations, {
      info: (code) => ({ on: ds.visited.has(code), photo: ds.photo.get(code) }), action: "district", label: (l) => l.name,
    })}</svg>`;
  }

  function worldSVG(clickable) {
    const m = window.MAP_WORLD;
    if (!m) { loadWorld(); return `<div class="empty-hint">지도를 불러오는 중…</div>`; }
    const on = new Set(visited("w-").map((p) => p.id.slice(2)));
    return `<svg class="map-svg" viewBox="${m.viewBox}" role="img" aria-label="세계 지도">${m.locations.map((l) =>
      `<path d="${l.path}" class="${on.has(l.id) ? "on" : ""}" ${clickable ? `data-action="place" data-id="w-${l.id}"` : ""}><title>${esc(countryName(l.id, l.name))}</title></path>`
    ).join("")}</svg>`;
  }
  let worldLoading = false;
  function loadWorld() {
    if (worldLoading) return;
    worldLoading = true;
    const s = document.createElement("script");
    s.src = "maps/world.js";
    s.onload = () => render();
    s.onerror = () => { worldLoading = false; toast("세계 지도를 불러오지 못했어요."); };
    document.head.appendChild(s);
  }
  let regionNames;
  function countryName(id, fallback) {
    try {
      regionNames = regionNames || new Intl.DisplayNames(["ko"], { type: "region" });
      return regionNames.of(id.toUpperCase()) || fallback;
    } catch { return fallback; }
  }

  function recordTiles(cats, withCount) {
    return `<div class="tiles">${cats.map((c) => {
      const items = state.records.filter((r) => r.cat === c.id);
      const ph = items.find((r) => safeImg(r.photo));
      const label = withCount ? `${c.label} ${items.length}` : `${c.label}${items.length ? ` ${items.length}` : ""}`;
      return `<div class="tile ${withCount ? "" : "left"} ${ph ? "has-photo" : ""}" ${ph ? bgStyle(ph.photo) : ""}><span>${esc(label)}</span></div>`;
    }).join("")}</div>`;
  }

  function monthExpenses(y, m) {
    const prefix = `${y}-${pad(m + 1)}`;
    return state.expenses.filter((x) => x.date.startsWith(prefix));
  }
  function payerBars(list) {
    const total = list.reduce((s, x) => s + (+x.amount || 0), 0) || 1;
    const sums = { p1: 0, p2: 0, both: 0 };
    list.forEach((x) => (sums[x.payer] = (sums[x.payer] || 0) + (+x.amount || 0)));
    const rows = [[role(), nameOf(role())], [other(), nameOf(other())], ["both", "같이"]];
    return `<div class="bars">${rows.map(([k, label]) =>
      `<div class="bar-row"><span>${esc(label)}</span><div class="bar"><i style="width:${(sums[k] / total) * 100}%"></i></div><span>${won(sums[k])}</span></div>`
    ).join("")}</div>`;
  }

  const WIDGETS = {
    dday: {
      name: "디데이", page: "anniv",
      html() {
        const n = ddayCount();
        const next = upcomingAnniv(1)[0];
        const left = next ? diffDays(today(), next.date) : null;
        return `<div class="w-title"><span><span class="em">📅</span>디데이</span></div>
          <div class="dday-big">${n >= 0 ? `D+${n}` : `D${n}`}</div>
          <div class="dday-sub">${esc(nameOf(role()))} ♥ ${esc(nameOf(other()))}${next ? ` · ${next.label}까지 ${left === 0 ? "오늘!" : `D-${left}`}` : ""}</div>`;
      },
    },
    calendar: {
      name: "캘린더", page: "calendar", cls: "w-calendar",
      html() {
        const t = today();
        const ph = state.photos.find((p) => safeImg(p.src));
        const bg = ph ? ph.src : local.bg;
        const y = t.getFullYear(), m = t.getMonth();
        const first = new Date(y, m, 1).getDay();
        const days = new Date(y, m + 1, 0).getDate();
        const special = specialDays();
        const ev = new Set(state.events.flatMap((x) => evDays(x)));
        let cells = WD.map((w, i) => `<span class="${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${w}</span>`).join("");
        cells += "<span></span>".repeat(first);
        for (let d = 1; d <= days; d++) {
          const k = ymd(new Date(y, m, d)); const wd = (first + d - 1) % 7;
          const cls = [(wd === 0 || holidayOn(k)) && "sun", wd === 6 && !holidayOn(k) && "sat", d === t.getDate() && "today", (ev.has(k) || special.has(k)) && "heart"].filter(Boolean).join(" ");
          cells += `<span class="${cls}" data-action="cal-open" data-v="${k}">${d}</span>`;
        }
        return `<div class="today-photo" ${bgStyle(bg)}><div class="wd">${WD[t.getDay()]}요일</div><div class="d">${t.getDate()}</div></div>
          <div class="mini-cal"><div class="m">${m + 1}월</div><div class="g">${cells}</div></div>`;
      },
    },
    diary: {
      name: "커플 일기장", page: "diary",
      html() {
        const items = state.diary.slice(0, 2);
        return `<div class="w-title"><span><span class="em">✍️</span>커플 일기장</span></div>
          ${items.length ? items.map(diaryItemHTML).join("") : `<div class="empty-hint">오늘 있었던 일을 함께 기록해보세요.</div>`}
          <button class="btn w-btn" data-action="diary-new">오늘 일기 쓰기</button>`;
      },
    },
    mood: {
      name: "오늘의 기분", page: null,
      html() {
        const mood = state.moods[ymd(today())] || {};
        const col = (who, mine) => `<div class="mood-col"><div class="muted small">${esc(nameOf(who))}${mine ? " (나)" : ""}</div>
          <div class="mood-pick">${MOODS.map((m) => `<button type="button" data-action="${mine ? "mood" : "mood-other"}" data-v="${m}" class="${mood[who] === m ? "on" : ""}">${m}</button>`).join("")}</div></div>`;
        return `<div class="w-title"><span><span class="em">💗</span>오늘의 기분</span></div>
          <div class="mood-row">${col(role(), true)}${col(other(), false)}</div>`;
      },
    },
    anniv: {
      name: "기념일", page: "anniv",
      html() {
        return `<div class="w-title"><span><span class="em">🎉</span>기념일</span></div>
          <ul class="list">${upcomingAnniv(3).map((a) => {
            const left = diffDays(today(), a.date);
            return `<li><span class="grow"><strong>${a.label}</strong> <span class="muted small">${fmt(a.date)}</span></span><span class="tag">${left === 0 ? "오늘" : `D-${left}`}</span></li>`;
          }).join("")}</ul>`;
      },
    },
    culture: {
      name: "문화 기록장", page: "culture",
      html: () => `<div class="w-title"><span><span class="em">📜</span>문화 기록장</span></div>${recordTiles(CULTURE, true)}`,
    },
    food: {
      name: "맛집 기록장", page: "food",
      html: () => `<div class="w-title"><span><span class="em">🍜</span>맛집 기록장</span></div>${recordTiles(FOOD, false)}`,
    },
    korea: {
      name: "데이트 지도", page: "korea", cls: "w-korea",
      html() {
        const n = districtState().visited.size;
        const pct = SGG_TOTAL ? Math.round((n / SGG_TOTAL) * 1000) / 10 : 0;
        return `<div class="w-title"><span><span class="em">🗺️</span>데이트 지도</span><span class="side">전국 ${pct}%</span></div>${koreaSVG(false)}`;
      },
    },
    world: {
      name: "세계 지도", page: "world",
      html() {
        return `<div class="w-title"><span><span class="em">🌏</span>세계 지도</span><span class="side">${visited("w-").length}개국</span></div>${worldSVG(false)}`;
      },
    },
    album: {
      name: "공유 앨범", page: "album",
      html() {
        const mine = latestPhotoBy(role()), theirs = latestPhotoBy(other());
        const slot = (p, empty, who) => {
          const act = who === role() ? 'data-action="photo-add"' : "";
          return p
            ? `<div class="slot has-photo" ${act} ${bgStyle(p.src)}><span class="who">${esc(nameOf(who))}</span></div>`
            : `<div class="slot" ${act}>${empty}</div>`;
        };
        return `<div class="w-title"><span><span class="em">📸</span>공유 앨범</span></div>
          <div class="duo">${slot(mine, "눌러서 사진을 올려보세요!", role())}${slot(theirs, "상대방 사진은 아직이에요", other())}</div>
          <button class="btn w-btn" data-action="photo-take">사진 찍기</button>`;
      },
    },
    budget: {
      name: "데이트 가계부", page: "budget",
      html() {
        const t = today();
        const list = monthExpenses(t.getFullYear(), t.getMonth());
        const total = list.reduce((s, x) => s + (+x.amount || 0), 0);
        return `<div class="w-title"><span><span class="em">💰</span>데이트 가계부</span><span class="side">${t.getMonth() + 1}월</span></div>
          <div class="money">${won(total)}</div>${list.length ? payerBars(list) : `<div class="empty-hint">이번 달 데이트 비용을 기록해보세요.</div>`}`;
      },
    },
    bucket: {
      name: "버킷리스트", page: "bucket", cls: "half",
      html() {
        const all = bucketItems(), total = all.length, done = all.filter((x) => x.done).length;
        const next = all.filter((x) => !x.done).slice(0, 3);
        return `<div class="w-title"><span><span class="em">✅</span>버킷리스트</span><span class="side">${done}/${total}</span></div>
          <div class="progress"><div style="width:${total ? (done / total) * 100 : 0}%"></div></div>
          ${next.length ? `<ul class="mini-list">${next.map((x) => `<li>${esc(x.title)}</li>`).join("")}</ul>` : `<div class="empty-hint">함께 하고 싶은 일을 적어보세요.</div>`}`;
      },
    },
    wish: {
      name: "위시리스트", page: "wish", cls: "half",
      html() {
        const all = wishItems(), left = all.filter((x) => !x.done);
        const next = [...left].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 4);
        return `<div class="w-title"><span><span class="em">💝</span>위시리스트</span><span class="side">${left.length}</span></div>
          ${next.length ? `<ul class="mini-list">${next.map((x) => `<li><span class="wem">${wishCat(x.cat).em}</span>${esc(x.title)}</li>`).join("")}</ul>`
            : `<div class="empty-hint">가고 싶은 곳, 먹고 싶은 것을 적어보세요.</div>`}`;
      },
    },
  };

  function widgetHTML(key, opts = {}) {
    const w = WIDGETS[key];
    if (!w) return "";
    const tone = opts.preview ? "" : `data-tone="${toneCache[key] || (local.glass.tone === "dark" ? "dark" : "light")}"`;
    return `<section class="widget glass ${w.cls || ""}" ${!opts.preview && w.page ? `data-open="${w.page}"` : ""} data-w="${key}" ${tone}>${w.html()}</section>`;
  }

  function diaryItemHTML(d) {
    const dt = parse(d.date);
    return `<div class="diary-item">
      <div class="thumb" ${bgStyle(d.photo)}>${safeImg(d.photo) ? "" : "📝"}</div>
      <div style="min-width:0">
        <div class="diary-meta"><span class="who-${d.by === "p2" ? "p2" : "p1"}">${esc(nameOf(d.by))}</span> · ${fmtLong(dt)}</div>
        <div class="diary-title">${esc(d.title)}</div>
        <div class="clamp">${esc(d.body)}</div>
        ${commentsOf(d.id).length ? `<div class="cmt-count">💬 댓글 ${commentsOf(d.id).length}</div>` : ""}
      </div>
    </div>`;
  }
  const commentsOf = (diaryId) => state.comments.filter((c) => c.diaryId === diaryId);

  function renderHome() {
    const invite = shared() && session.artifact && memberCount < 2
      ? `<section class="widget glass" data-open="settings" style="text-align:center">
          <div style="font-weight:800;font-size:17px">💌 ${esc(nameOf(other()))}님을 초대해주세요</div>
          <div class="muted small" style="margin-top:6px">공유 → 이메일로 <b>편집자</b> 초대 → 상대가 이 링크를 열면 끝! (눌러서 자세히)</div></section>`
      : shared() && memberCount < 2 && session.code
      ? `<section class="widget glass" data-open="settings" style="text-align:center">
          <div class="muted small">${esc(nameOf(other()))}님을 초대해주세요</div>
          <button class="btn kakao" data-action="share-invite" style="margin:10px 0 6px">💬 카카오톡으로 초대 링크 보내기</button>
          <div class="muted small">또는 초대 코드 <b class="code-inline">${esc(session.code)}</b> <button class="link" data-action="copy-code">복사</button></div></section>`
      : "";
    $("#widgets").innerHTML = invite + (widgetList().map((k) => widgetHTML(k)).join("")
      || `<div class="widget glass" data-action="gallery"><div class="empty-hint">홈 화면이 비어 있어요. ＋를 눌러 블럭을 추가해보세요.</div></div>`);
    $("#bellDot").classList.toggle("hidden", !notifications().some((n) => n.at > local.lastSeen));
    fitPatterns($("#widgets"));
    updateTones();
  }

  function applyBg() {
    const bg = $("#bg");
    const src = safeImg(local.bg);
    bg.style.backgroundImage = src ? `url('${src}')` : "";
    bg.classList.toggle("photo", !!src);
    // 블럭 화면 바탕(블러)에도 같은 사진 사용
    document.documentElement.style.setProperty("--bg-image", src ? `url("${src}")` : "none");
    document.documentElement.classList.toggle("has-bg", !!src);
    applyGlass();
  }
  // 블럭 반투명 정도와 블러 세기 (기기별)
  function applyGlass() {
    const a = Math.min(0.85, Math.max(0.05, +local.glass.alpha || 0.32));
    const b = Math.min(40, Math.max(0, +local.glass.blur || 0));
    const root = document.documentElement.style;
    root.setProperty("--glass-alpha", a);
    root.setProperty("--glass-border", Math.min(0.7, a + 0.15));
    root.setProperty("--glass-blur", `${b}px`);
    buildLumGrid();
  }

  // ---- 블럭 색 자동: 블럭 뒤에 있는 배경 부분의 밝기를 보고 밝은/어두운 유리를 고름 ----
  const GRID_W = 24, GRID_H = 48;
  let lumGrid = null; // 화면 크기에 맞춰 잘린(cover) 배경의 밝기 격자
  let lumImg = null;
  function buildLumGrid() {
    const src = safeImg(local.bg);
    if (!src) { lumGrid = null; lumImg = null; document.documentElement.style.backgroundColor = ""; updateTones(); return; }
    const draw = (img) => {
      const c = document.createElement("canvas"); c.width = GRID_W; c.height = GRID_H;
      const g = c.getContext("2d");
      // background-size: cover 와 같은 방식으로 자르기
      const vw = innerWidth, vh = innerHeight;
      const sc = Math.max(vw / img.width, vh / img.height);
      const sw = vw / sc, sh = vh / sc;
      g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, GRID_W, GRID_H);
      const d = g.getImageData(0, 0, GRID_W, GRID_H).data;
      lumGrid = new Float32Array(GRID_W * GRID_H);
      for (let i = 0; i < lumGrid.length; i++) lumGrid[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
      // 화면 맨 아래(사파리 주소창 뒤)가 사진 아래쪽과 같은 색이 되도록
      let r = 0, g2 = 0, b = 0, n = 0;
      for (let y = GRID_H - 3; y < GRID_H; y++) for (let x = 0; x < GRID_W; x++) { const k = (y * GRID_W + x) * 4; r += d[k]; g2 += d[k + 1]; b += d[k + 2]; n++; }
      document.documentElement.style.backgroundColor = `rgb(${Math.round(r / n)}, ${Math.round(g2 / n)}, ${Math.round(b / n)})`;
      updateTones();
    };
    if (lumImg && lumImg.src === src && lumImg.complete) return draw(lumImg);
    lumImg = new Image();
    lumImg.onload = () => draw(lumImg);
    lumImg.src = src;
  }
  function lumAt(rect) {
    if (!lumGrid) return 1;
    const x0 = Math.max(0, Math.floor((rect.left / innerWidth) * GRID_W)), x1 = Math.min(GRID_W, Math.ceil((rect.right / innerWidth) * GRID_W));
    const y0 = Math.max(0, Math.floor((rect.top / innerHeight) * GRID_H)), y1 = Math.min(GRID_H, Math.ceil((rect.bottom / innerHeight) * GRID_H));
    let sum = 0, n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { sum += lumGrid[y * GRID_W + x]; n++; }
    return n ? sum / n : null;
  }
  function toneFor(el) {
    if (local.glass.tone !== "auto") return local.glass.tone;
    if (!lumGrid) return "light";
    const l = lumAt(el.getBoundingClientRect());
    if (l == null) return el.dataset.tone || "light"; // 화면 밖이면 그대로
    // 경계에서 깜빡이지 않도록 약간의 여유
    const cur = el.dataset.tone;
    if (cur === "dark") return l > 0.56 ? "light" : "dark";
    if (cur === "light") return l < 0.48 ? "dark" : "light";
    return l < 0.52 ? "dark" : "light";
  }
  const toneCache = {}; // 다시 그릴 때 깜빡이지 않도록 블럭별 마지막 색을 기억
  function updateTones() {
    $$("#widgets .glass").forEach((el) => {
      el.dataset.tone = toneFor(el);
      if (el.dataset.w) toneCache[el.dataset.w] = el.dataset.tone;
    });
    // 설정의 미리보기 카드는 전체 사진 밝기 기준
    const overall = local.glass.tone !== "auto" ? local.glass.tone
      : (safeImg(local.bg) && local.bgLum != null && local.bgLum < 0.5 ? "dark" : "light");
    $$(".bg-preview-card").forEach((el) => { el.dataset.tone = overall; });
    $("#page").dataset.tone = overall;
  }
  let toneRaf = 0;
  const scheduleTones = () => { if (!toneRaf) toneRaf = requestAnimationFrame(() => { toneRaf = 0; updateTones(); }); };
  window.addEventListener("scroll", scheduleTones, { passive: true });
  window.addEventListener("resize", () => buildLumGrid());
  // 사진의 평균 밝기 (0~1)
  function imageLuminance(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = 24; c.height = 48;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0, 24, 48);
        const d = g.getImageData(0, 0, 24, 48).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 4) sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
        resolve(sum / (d.length / 4));
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  function bgPreviewHTML() {
    return `<div class="bg-preview ${safeImg(local.bg) ? "" : "default"}" ${bgStyle(local.bg)} data-action="bg-change" role="button" aria-label="배경화면 바꾸기">
      <div class="glass bg-preview-card"><strong>D+${ddayCount()}</strong><span>${esc(nameOf(role()))} ♥ ${esc(nameOf(other()))}</span></div>
      <div class="glass bg-preview-card small"></div>
    </div>`;
  }

  // ---- 블럭 배치: 공유 중이면 둘이 같은 배치 ----
  const validWidgets = (list) => (Array.isArray(list) ? list.filter((k, i) => WIDGETS[k] && list.indexOf(k) === i) : null);
  function widgetList() {
    return (shared() && validWidgets(state.widgets)) || validWidgets(local.widgets) || DEFAULT_WIDGETS.slice();
  }
  function setWidgets(list, skipRender) {
    list = validWidgets(list) || [];
    local.widgets = list; saveLocal();
    if (shared()) {
      state.widgets = list; save();
      remote((s) => s.ops.setWidgets(session.roomId, list));
    }
    if (!skipRender) render(); else renderHome();
  }

  // ---- 휴대폰 알림: 우리 앱 자체 푸시 (Firebase Cloud Messaging + Apps Script 중계, 무료) ----
  const PUSH = window.PUSH_CONFIG || {};
  const PUSH_READY = !!(PUSH.vapidKey && PUSH.relayUrl);
  const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  const IS_STANDALONE = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  const NOTIFY_TEXT = {
    diary: "일기를 썼어요 ✍️", comments: "일기에 댓글을 남겼어요 💬", photos: "사진을 올렸어요 📸",
    events: "일정을 추가했어요 📅", records: "기록을 남겼어요 📜", videos: "영상을 올렸어요 🎬", expenses: "데이트 지출을 기록했어요 💰",
    bucket: "버킷·위시리스트를 추가했어요 💝", places: "데이트 지도에 표시했어요 🗺️",
  };
  const notifyQueue = {};
  let notifyTimer = null;
  function notifyPartner(coll, item) {
    if (coll === "photos" && item && item.kind === "video") coll = "videos";
    if (!PUSH_READY || !shared() || session.artifact || !NOTIFY_TEXT[coll]) return;
    const token = state.push && state.push[other()];
    if (!token) return;
    notifyQueue[coll] = (notifyQueue[coll] || 0) + 1;
    // 사진 여러 장처럼 한꺼번에 올리면 알림 하나로 묶기
    clearTimeout(notifyTimer);
    notifyTimer = setTimeout(() => {
      const parts = Object.entries(notifyQueue).map(([c, n]) => (c === "photos" && n > 1 ? `사진 ${n}장을 올렸어요 📸` : NOTIFY_TEXT[c]));
      for (const k in notifyQueue) delete notifyQueue[k];
      sendPush(token, appTitle(), `${nameOf(role())}님이 ${parts.join(", ")}`);
    }, 2500);
  }
  function sendPush(token, title, body) {
    // Apps Script는 단순 요청만 받아서 text/plain + no-cors 로 보냄 (응답은 볼 수 없음)
    return fetch(PUSH.relayUrl, {
      method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ token, title, body }),
    }).then(() => true).catch(() => false);
  }
  // 이미 알림을 켠 폰이면, 열 때마다 토큰을 확인해서 바뀌었으면 갱신
  async function refreshPush(s) {
    if (!PUSH_READY || !local.pushOn || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      const token = await s.enablePush(PUSH.vapidKey);
      if (token && token !== (state.push && state.push[role()])) {
        await s.ops.setPushToken(session.roomId, role(), token);
        state.push = { ...(state.push || {}), [role()]: token };
      }
      s.onForegroundPush((payload) => {
        const n = payload && payload.notification;
        if (n) toast(n.body || n.title || "새 소식이 있어요");
      });
    } catch (e) { console.warn("push refresh", e); }
  }

  // =========================================================
  // 페이지 (전체 화면)
  // =========================================================
  const pageStack = [];
  const ui = { calMonth: null, selDate: null, recCat: {}, budgetMonth: null, wishCat: "all" };
  // 위시리스트는 버킷리스트와 같은 저장 공간에 kind: "wish"로 저장
  const WISH_CATS = [
    { id: "go", em: "📍", label: "가고 싶은 곳", short: "갈 곳" },
    { id: "eat", em: "🍽️", label: "먹고 싶은 것", short: "먹을 것" },
    { id: "do", em: "✨", label: "해보고 싶은 것", short: "해볼 것" },
    { id: "have", em: "🎁", label: "갖고 싶은 것", short: "갖고픈 것" },
    { id: "etc", em: "💭", label: "기타", short: "기타" },
  ];
  const wishCat = (id) => WISH_CATS.find((c) => c.id === id) || WISH_CATS[4];
  const isWish = (x) => x.kind === "wish";
  const bucketItems = () => state.bucket.filter((x) => !isWish(x));
  const wishItems = () => state.bucket.filter(isWish);

  function openPage(key, arg) {
    pageStack.push({ key, arg });
    renderPage(true);
  }
  function back() {
    pageStack.pop();
    renderPage(true);
  }
  function closeAllPages() {
    pageStack.length = 0;
    renderPage(true);
  }
  $("#pageBack").addEventListener("click", back);

  // ---- 아이폰처럼: 화면 왼쪽 가장자리에서 오른쪽으로 밀면 뒤로 ----
  const EDGE = 32;          // 왼쪽 가장자리 몇 px 안에서 시작해야 하는지
  let edge = null;          // { x0, y0, t0, dx, active }
  const pageEl = $("#page");
  pageEl.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || !pageStack.length || !$("#modal").classList.contains("hidden")) return;
    const t = e.touches[0];
    if (t.clientX > EDGE) return;
    edge = { x0: t.clientX, y0: t.clientY, t0: Date.now(), dx: 0, active: false };
  }, { passive: true });
  pageEl.addEventListener("touchmove", (e) => {
    if (!edge) return;
    const t = e.touches[0];
    const dx = t.clientX - edge.x0, dy = t.clientY - edge.y0;
    if (!edge.active) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { edge = null; return; } // 위아래 스크롤이면 무시
      if (dx < 8) return;
      edge.active = true;
      pageEl.classList.add("swiping");
    }
    if (e.cancelable) e.preventDefault();
    edge.dx = Math.max(0, dx);
    pageEl.style.transform = `translateX(${edge.dx}px)`;
    pageEl.style.setProperty("--swipe", String(Math.min(1, edge.dx / innerWidth)));
  }, { passive: false });
  function edgeEnd() {
    if (!edge) return;
    const { dx, active, t0 } = edge;
    edge = null;
    if (!active) return;
    const speed = dx / Math.max(1, Date.now() - t0); // px/ms
    const leave = dx > innerWidth * 0.33 || (speed > 0.5 && dx > 40);
    pageEl.classList.remove("swiping");
    pageEl.classList.add("swipe-anim");
    pageEl.style.transform = leave ? `translateX(${innerWidth}px)` : "translateX(0)";
    setTimeout(() => {
      pageEl.classList.remove("swipe-anim");
      pageEl.style.transform = "";
      pageEl.style.removeProperty("--swipe");
      if (leave) { pageEl.classList.add("no-enter"); back(); setTimeout(() => pageEl.classList.remove("no-enter"), 50); }
    }, 220);
  }
  pageEl.addEventListener("touchend", edgeEnd);
  pageEl.addEventListener("touchcancel", edgeEnd);

  function renderPage(scrollTop) {
    const top = pageStack[pageStack.length - 1];
    $("#page").classList.toggle("hidden", !top);
    if (!top) { $("#pageBody").innerHTML = ""; return; }
    const p = PAGES[top.key];
    // 설정 페이지에서 입력 중이면 덮어쓰지 않음
    if (!scrollTop && top.key === "settings" && $("#pageBody").contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;
    $("#pageTitle").textContent = typeof p.title === "function" ? p.title(top.arg) : p.title;
    $("#pageAction").innerHTML = p.action ? p.action(top.arg) : "";
    const scroll = $("#pageBody").scrollTop;
    $("#pageBody").innerHTML = p.html(top.arg);
    $("#pageBody").scrollTop = scrollTop ? 0 : scroll;
    fitPatterns($("#pageBody"));
    fitOne();
    updateTones();
  }

  const addBtn = (action, label = "＋ 추가", extra = "") => `<button class="add-btn" data-action="${action}" ${extra}>${label}</button>`;

  const PAGES = {
    // ---- 블럭 추가 (＋) ----
    gallery: {
      title: "블럭 추가",
      html() {
        return `<div class="card bg-quick" data-action="bg-change" data-close="1" role="button">
            <div class="bg-thumb ${safeImg(local.bg) ? "" : "default"}" ${bgStyle(local.bg)}></div>
            <div class="grow"><strong>홈 배경화면</strong><div class="muted small">눌러서 내 사진으로 바꾸기</div></div>
            <span class="pill">바꾸기</span>
          </div>
          <p class="muted small" style="margin:0 4px 14px">블럭을 누르면 홈 화면에 추가되고 바로 열려요.</p>
          ${Object.keys(WIDGETS).sort((x, y) => widgetList().includes(x) - widgetList().includes(y)).map((k) => {
            const added = widgetList().includes(k);
            return `<div class="gallery-item" data-action="w-add" data-k="${k}">
              <div class="preview">${widgetHTML(k, { preview: true })}</div>
              <div class="label">${WIDGETS[k].name}${added ? ` <span class="pill">홈에 있음 · 열기</span>` : ""}</div></div>`;
          }).join("")}`;
      },
    },

    // ---- 알림 ----
    notifications: {
      title: "알림",
      html() {
        const list = notifications();
        return `<div class="card"><ul class="list">${list.length ? list.map((n) => `<li class="notice">
            <div class="thumb" ${bgStyle(n.photo)}>${safeImg(n.photo) ? "" : n.em}</div>
            <span class="grow">${esc(n.text)}<div class="muted small">${timeAgo(n.at)}</div></span></li>`).join("")
          : `<li class="empty">아직 새 소식이 없어요</li>`}</ul></div>`;
      },
    },

    // ---- 기념일 ----
    anniv: {
      title: "디데이 · 기념일",
      html() {
        const n = ddayCount(), p = state.profile;
        const days = Math.max(0, diffDays(parse(p.start), today()));
        return `<div class="card" style="text-align:center">
            <div class="muted">${esc(nameOf(role()))} ♥ ${esc(nameOf(other()))}</div>
            <div class="dday-big" style="margin:6px 0">${n >= 0 ? `D+${n}` : `D${n}`}</div>
            <div class="muted small">${fmt(parse(p.start))}부터 · ${Math.floor(days / 7).toLocaleString()}주 · 약 ${(days * 24).toLocaleString()}시간</div>
          </div>
          <div class="card"><h3>다가오는 기념일</h3><ul class="list">${upcomingAnniv(12).map((a) => {
            const left = diffDays(today(), a.date);
            return `<li><span class="grow"><strong>${a.label}</strong> <span class="muted small">${fmtW(a.date)}</span></span><span class="tag">${left === 0 ? "오늘" : `D-${left}`}</span></li>`;
          }).join("")}</ul></div>`;
      },
    },

    // ---- 커플 캘린더 ----
    calendar: {
      title: "",
      action: () => `<button class="round-glass" data-action="cal-search" aria-label="일정 검색">${ICON.search}</button>`,
      html() {
        const cm = ui.calMonth || (ui.calMonth = new Date(today().getFullYear(), today().getMonth(), 1));
        const sel = ui.selDate || (ui.selDate = ymd(today()));
        const who = ui.calWho || (ui.calWho = { p1: true, p2: true, both: true });
        const showPhotos = local.calPhotos !== false;
        const y = cm.getFullYear(), m = cm.getMonth();
        const first = new Date(y, m, 1);
        const startD = addDays(first, -first.getDay());
        const weeks = Math.ceil((first.getDay() + new Date(y, m + 1, 0).getDate()) / 7);
        const t = ymd(today());
        const special = specialDays();

        // 날짜별로 묶기
        const evBy = {};
        for (const e of state.events) if (who[ownerOf(e)]) for (const k of evDays(e)) (evBy[k] = evBy[k] || []).push(e);
        // 여러 날 일정을 먼저(시작일 순) 놓아서 매일 같은 줄에 이어지게
        const evSort = (a, b) => (evMulti(b) - evMulti(a)) || (evMulti(a) ? a.date.localeCompare(b.date) || evEnd(b).localeCompare(evEnd(a)) || a.id.localeCompare(b.id) : 0) || (a.time || "").localeCompare(b.time || "");
        for (const k in evBy) evBy[k].sort(evSort);
        const evChip = (e, k, d) => {
          if (!evMulti(e)) return `<span class="ev ${ownerOf(e)}">${esc(e.title)}</span>`;
          const first = k === e.date, last = k === evEnd(e);
          const cls = ["ev", "span", ownerOf(e), first && "s-start", last && "s-end", !first && d.getDay() === 0 && "s-wk", !last && d.getDay() === 6 && "s-wkend"].filter(Boolean).join(" ");
          // 제목은 첫날과 매주 일요일(줄이 바뀔 때)에만
          const label = first || d.getDay() === 0 ? esc(e.title) : "&nbsp;";
          return `<span class="${cls}">${label}</span>`;
        };
        const phBy = photosByDate();

        let cells = "";
        for (let i = 0; i < weeks * 7; i++) {
          const d = addDays(startD, i); const k = ymd(d);
          const evs = evBy[k] || [];
          const ph = showPhotos && phBy[k] && phBy[k][0];
          const hol = holidayOn(k);
          const cls = ["c2", d.getMonth() !== m && "other", k === t && "today", k === sel && "sel",
            (d.getDay() === 0 || hol) && "sun", d.getDay() === 6 && !hol && "sat"].filter(Boolean).join(" ");
          let body = hol ? `<span class="c2-hol">${esc(hol.replace(/^대체공휴일.*/, "대체공휴일"))}</span>` : "";
          if (special.has(k)) body += `<span class="ev anniv">♥ ${esc(special.get(k))}</span>`;
          if (ph) body += `<span class="c2-photo" ${bgStyle(ph.src)}>${evs.length ? `<i class="c2-dot ${ownerOf(evs[0])}"></i>` : ""}</span>`;
          else {
            const max = special.has(k) ? 1 : 2;
            body += evs.slice(0, max).map((e) => evChip(e, k, d)).join("");
            if (evs.length > max) body += `<span class="ev more">+${evs.length - max}</span>`;
          }
          cells += `<button type="button" class="${cls}" data-action="cal-sel" data-v="${k}"><span class="c2-num">${d.getDate()}</span>${body}</button>`;
        }

        // 선택한 날
        const selEvents = state.events.filter((e) => evCovers(e, sel)).sort(evSort);
        const selPhotos = phBy[sel] || [];
        const selDiary = state.diary.filter((x) => x.date === sel);
        const ownerLabel = (o) => (o === "both" ? "우리" : nameOf(o));
        const list = [
          ...(holidayOn(sel) ? [`<div class="day-item"><span class="pill2 hol">공휴일</span><span class="grow">${esc(holidayOn(sel))}</span></div>`] : []),
          ...(special.has(sel) ? [`<div class="day-item anniv"><span class="pill2 anniv">기념일</span><span class="grow">♥ ${esc(special.get(sel))}</span></div>`] : []),
          ...selEvents.map((e) => `<button class="day-item" data-action="event-edit" data-id="${esc(e.id)}">
              <span class="pill2 ${ownerOf(e)}">${esc(ownerLabel(ownerOf(e)))}</span>
              <span class="grow"><b>${esc(e.title)}</b>${e.memo ? `<span class="muted small"> · ${esc(e.memo)}</span>` : ""}</span>
              ${evMulti(e) ? `<span class="muted small">${esc(evRange(e))}</span>` : ""}${e.time ? `<span class="muted small">${esc(e.time)}</span>` : ""}</button>`),
          ...selDiary.map((x) => `<button class="day-item" data-action="open" data-page="diary"><span class="pill2 diary">일기</span><span class="grow">✍️ ${esc(x.title)}</span></button>`),
        ];

        const search = ui.calSearch ? (() => {
          const q = ui.calSearch.toLowerCase();
          const hits = state.events.filter((e) => (e.title + " " + (e.memo || "")).toLowerCase().includes(q)).sort((a, b) => b.date.localeCompare(a.date));
          return `<div class="card"><div class="w-title" style="margin-bottom:8px"><span style="font-size:16px">🔍 "${esc(ui.calSearch)}"</span><button class="link" data-action="cal-search-clear">닫기</button></div>
            ${hits.length ? hits.slice(0, 30).map((e) => `<button class="day-item" data-action="cal-goto" data-v="${esc(e.date)}">
              <span class="pill2 ${ownerOf(e)}">${esc(ownerLabel(ownerOf(e)))}</span><span class="grow">${esc(e.title)}</span><span class="muted small">${evMulti(e) ? esc(evRange(e)) : fmt(parse(e.date))}</span></button>`).join("")
              : `<div class="empty-hint">찾는 일정이 없어요</div>`}</div>`;
        })() : "";

        return `${search}
          <h2 class="cal2-title">🗓️ 커플 캘린더</h2>
          <div class="cal2-bar">
            <button class="cal2-month" data-action="cal-month">${y}년 ${m + 1}월 <span aria-hidden="true">⌄</span></button>
            <label class="toggle"><span>사진</span><input type="checkbox" id="calPhotoToggle" ${showPhotos ? "checked" : ""} /><i></i></label>
          </div>
          <div class="cal2-who">
            ${[["p1", nameOf("p1")], ["p2", nameOf("p2")], ["both", "우리"]].map(([k, l]) =>
              `<button class="who-chip ${k} ${who[k] ? "on" : ""}" data-action="cal-who" data-v="${k}" aria-pressed="${who[k]}">${esc(l)}</button>`).join("")}
          </div>
          <div class="cal2 card" id="cal2">
            <div class="c2-week">${WD.map((w, i) => `<span class="${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${w}</span>`).join("")}</div>
            <div class="c2-grid">${cells}</div>
          </div>
          <button class="btn full ics-btn" data-action="cal-export">📲 ${m + 1}월 일정을 아이폰 캘린더에 넣기</button>
          <div class="day-head">
            <h3>${fmtLong(parse(sel))}</h3>
            <div class="day-btns">
              <button class="round-plus" data-action="cal-photo-add" aria-label="이 날 사진 추가">${ICON.camera}</button>
              <button class="round-plus" data-action="event-new" aria-label="이 날 일정 추가">${ICON.plus}</button>
            </div>
          </div>
          ${list.length ? `<div class="card day-list">${list.join("")}</div>` : `<p class="muted day-empty">이 날 일정이 없어요</p>`}
          ${selPhotos.length ? `<div class="photo-grid day-photos">${selPhotos.map((p) => mediaTile(p, fmtW(parse(sel)))).join("")}</div>` : ""}`;
      },
    },

    // ---- 일기 ----
    diary: {
      title: "커플 일기장",
      action: () => addBtn("diary-new", "＋ 쓰기"),
      html() {
        if (!state.diary.length) return `<div class="card empty-card"><div class="empty-hint">아직 일기가 없어요. 오늘 있었던 일을 남겨보세요!</div><button class="btn primary full" data-action="diary-new">✍️ 첫 일기 쓰기</button></div>`;
        return state.diary.map((d) => `<div class="card">
          ${safeImg(d.photo) ? `<img src="${d.photo}" alt="" style="width:100%;border-radius:18px;margin-bottom:12px;display:block" />` : ""}
          <div class="diary-meta"><span class="who-${d.by === "p2" ? "p2" : "p1"}">${esc(nameOf(d.by))}</span> · ${fmtLong(parse(d.date))}</div>
          <div class="diary-title" style="font-size:18px;margin:6px 0 8px">${esc(d.title)}</div>
          <div style="white-space:pre-wrap;line-height:1.7;overflow-wrap:anywhere">${esc(d.body)}</div>
          ${d.by === role() ? `<div class="rec-actions"><button class="link" data-action="diary-edit" data-id="${esc(d.id)}">수정</button><button class="link" data-action="del" data-coll="diary" data-id="${esc(d.id)}" data-confirm="이 일기를 지울까요? 달린 댓글도 함께 지워져요.">삭제</button></div>` : ""}
          <div class="cmts">
            ${commentsOf(d.id).map((c) => `<div class="cmt">
              <span class="cmt-who who-${c.by === "p2" ? "p2" : "p1"}">${esc(nameOf(c.by))}</span>
              <span class="cmt-body">${esc(c.body)}</span>
              <span class="cmt-meta">${timeAgo(c.at)}${c.by === role() ? ` · <button class="link cmt-del" data-action="del" data-coll="comments" data-id="${esc(c.id)}" data-confirm="이 댓글을 지울까요?">삭제</button>` : ""}</span>
            </div>`).join("")}
            <button class="cmt-add" data-action="comment-new" data-id="${esc(d.id)}">💬 ${commentsOf(d.id).length ? "댓글 달기" : "첫 댓글 달기"}</button>
          </div>
        </div>`).join("");
      },
    },

    // ---- 문화/맛집 기록장 ----
    culture: { title: "문화 기록장", action: () => addBtn("rec-new", "＋ 기록", 'data-group="culture"'), html: () => recordsPage("culture", CULTURE) },
    food: { title: "맛집 기록장", action: () => addBtn("rec-new", "＋ 기록", 'data-group="food"'), html: () => recordsPage("food", FOOD) },

    // ---- 데이트 지도 ----
    korea: {
      title: "데이트 지도",
      html() {
        const ps = provinceState();
        const n = districtState().visited.size;
        const pct = SGG_TOTAL ? Math.round((n / SGG_TOTAL) * 1000) / 10 : 0;
        return `<div class="card"><div class="w-title"><span>전국 ${pct}% 정복</span><span class="side">${n}/${SGG_TOTAL}곳</span></div>
            ${koreaSVG(true)}
            <p class="muted small">시·도를 누르면 시·군·구 지도가 열려요. 가본 곳에 사진을 넣어보세요.</p>
            <div class="region-chips">${window.MAP_KR.locations.slice().sort((a, b) => (ps[b.id]?.n || 0) - (ps[a.id]?.n || 0)).map((l) =>
              `<button class="chip ${ps[l.id]?.on ? "on" : ""}" data-action="region" data-v="${l.id}">${l.name}${ps[l.id]?.n ? ` ${ps[l.id].n}` : ""}</button>`).join("")}</div></div>`;
      },
    },

    // ---- 시·도 안의 시·군·구 ----
    region: {
      title: (prov) => provName(prov),
      html(prov) {
        const ds = districtState();
        const list = SGG[prov] || [];
        const n = list.filter(([c]) => ds.visited.has(c)).length;
        const legacy = state.places.some((p) => p.id === `kr-${prov}`);
        return `<div class="card"><div class="w-title"><span>${esc(provName(prov))}</span><span class="side">${n}/${list.length}곳</span></div>
            ${regionSVG(prov)}
            <p class="muted small">구·군을 누르면 사진을 넣고 가본 곳으로 표시할 수 있어요.</p>
            <div class="region-chips">${list.map(([c, name]) =>
              `<button class="chip ${ds.visited.has(c) ? "on" : ""}" data-action="district" data-v="${c}">${ds.photo.has(c) ? "📷 " : ""}${esc(name)}</button>`).join("")}</div>
            ${legacy ? `<button class="link" style="margin-top:10px" data-action="place" data-id="kr-${prov}">이전 방식의 '${esc(provName(prov))} 전체' 표시 지우기</button>` : ""}
          </div>`;
      },
    },

    // ---- 시·군·구 하나: 가본 곳 표시 + 사진 ----
    district: {
      title: (code) => sggName(code),
      action: (code) => addBtn("place-photo", "＋ 사진", `data-v="${esc(code)}"`),
      html(code) {
        const ds = districtState();
        const pics = state.photos.filter((p) => p.place === `d-${code}` && safeImg(p.src));
        return `<div class="card district-head">
            <div class="district-shape">${districtSVG(code)}</div>
            <div class="stack" style="gap:8px">
              ${pics.length ? `<button class="btn" data-action="photo-frame" data-v="${esc(code)}">✋ 사진 위치 맞추기</button>` : ""}
              <div class="muted small">${esc(provName(PROV_OF_CODE[code]))}</div>
              <button class="btn ${ds.visited.has(code) ? "primary" : ""}" data-action="place" data-id="d-${code}" ${pics.length ? "disabled" : ""}>
                ${ds.visited.has(code) ? "♥ 가본 곳" : "가본 곳으로 표시"}</button>
              ${pics.length ? `<div class="muted small">사진이 있는 곳은 가본 곳으로 표시돼요.</div>` : ""}
            </div></div>
          ${pics.length
            ? `<div class="photo-grid">${pics.map((p) => `<img src="${p.src}" data-action="view-photo" data-id="${esc(p.id)}" alt="${esc(sggName(code))} 사진" loading="lazy" />`).join("")}</div>`
            : `<div class="card empty-card"><div class="empty-hint">아직 사진이 없어요. 이곳에서의 추억을 넣어보세요.</div>
                <button class="btn primary full" data-action="place-photo" data-v="${esc(code)}">📷 사진 넣기</button></div>`}`;
      },
    },

    // ---- 세계 지도 ----
    world: {
      title: "세계 지도",
      html() {
        const vis = visited("w-");
        const m = window.MAP_WORLD;
        const opts = m ? m.locations.map((l) => ({ id: l.id, name: countryName(l.id, l.name) }))
          .filter((l) => !vis.some((v) => v.id === `w-${l.id}`))
          .sort((a, b) => a.name.localeCompare(b.name, "ko")) : [];
        return `<div class="card"><div class="w-title"><span>함께 간 나라</span><span class="side">${vis.length}개국</span></div>
            ${worldSVG(true)}
            ${m ? `<div style="display:flex;gap:8px;margin-top:14px"><select id="countrySel">${opts.map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join("")}</select>
              <button class="btn primary" data-action="country-add">추가</button></div>` : ""}
            <div class="region-chips">${vis.map((v) => `<button class="chip on" data-action="place" data-id="${esc(v.id)}">${esc(countryName(v.id.slice(2), v.id))} ✕</button>`).join("")}</div></div>`;
      },
    },

    // ---- 앨범 ----
    album: {
      title: "공유 앨범",
      html() {
        const pics = state.photos.filter((p) => safeImg(p.src));
        return `<div class="card">${WIDGETS.album.html().replace(/<div class="w-title">[\s\S]*?<\/div>/, "")}
            <button class="btn full" style="margin-top:8px" data-action="photo-add">앨범에서 사진·영상 올리기</button>
            <p class="muted small">사진은 압축해서 저장돼요. 영상은 30MB까지 올릴 수 있어요 (아이폰 기준 1080p 10~20초).</p></div>
          <div class="photo-grid">${pics.map((p) => mediaTile(p, "앨범")).join("")}</div>`;
      },
    },

    // ---- 가계부 ----
    budget: {
      title: "데이트 가계부",
      action: () => addBtn("exp-new", "＋ 지출"),
      html() {
        const bm = ui.budgetMonth || (ui.budgetMonth = new Date(today().getFullYear(), today().getMonth(), 1));
        const list = monthExpenses(bm.getFullYear(), bm.getMonth());
        const total = list.reduce((s, x) => s + (+x.amount || 0), 0);
        const byCat = {};
        list.forEach((x) => (byCat[x.cat] = (byCat[x.cat] || 0) + (+x.amount || 0)));
        const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
        return `<div class="card">
            <div class="cal-head"><button data-action="bm-move" data-v="-1" aria-label="이전 달">${ICON.back}</button><strong>${bm.getFullYear()}년 ${bm.getMonth() + 1}월</strong><button data-action="bm-move" data-v="1" aria-label="다음 달">${ICON.next}</button></div>
            <div class="money" style="text-align:center">${won(total)}</div>
            ${list.length ? payerBars(list) : ""}
          </div>
          ${cats.length ? `<div class="card"><h3>카테고리별</h3><div class="bars">${cats.map(([c, v]) =>
            `<div class="bar-row"><span>${esc(c)}</span><div class="bar"><i style="width:${(v / total) * 100}%"></i></div><span>${won(v)}</span></div>`).join("")}</div></div>` : ""}
          <div class="card"><h3>내역</h3><ul class="list">${list.map((x) => `<li data-action="exp-edit" data-id="${esc(x.id)}" style="cursor:pointer">
              <span class="grow">${esc(x.title)}<div class="muted small">${fmtW(parse(x.date))} · ${esc(x.cat)} · ${x.payer === "both" ? "같이" : esc(nameOf(x.payer))}</div></span>
              <strong>${won(x.amount)}</strong></li>`).join("") || `<li class="empty" style="flex-direction:column"><span>이 달의 지출이 없어요</span><button class="btn primary full" data-action="exp-new">💰 지출 기록하기</button></li>`}</ul></div>`;
      },
    },

    // ---- 버킷리스트 ----
    bucket: {
      title: "버킷리스트",
      action: () => addBtn("bucket-new"),
      html() {
        const all = bucketItems(), total = all.length, done = all.filter((x) => x.done).length;
        const sorted = [...all].sort((a, b) => a.done - b.done);
        return `<div class="card"><div class="w-title"><span>함께 이룬 꿈</span><span class="side">${done}/${total}</span></div>
          <div class="progress"><div style="width:${total ? (done / total) * 100 : 0}%"></div></div>
          <ul class="list checklist">${sorted.map((x) => `<li class="${x.done ? "done" : ""}">
            <input type="checkbox" data-action="bucket-toggle" data-id="${esc(x.id)}" ${x.done ? "checked" : ""} aria-label="완료" />
            <span class="grow">${esc(x.title)}</span>
            <button class="del" data-action="del" data-coll="bucket" data-id="${esc(x.id)}" aria-label="삭제">✕</button></li>`).join("")
            || `<li class="empty">함께 하고 싶은 일을 적어보세요</li>`}</ul></div>`;
      },
    },

    // ---- 위시리스트 ----
    wish: {
      title: "위시리스트",
      action: () => addBtn("wish-new"),
      html() {
        const cur = ui.wishCat;
        const all = wishItems();
        const list = all.filter((x) => cur === "all" || x.cat === cur)
          .sort((a, b) => a.done - b.done || (b.at || 0) - (a.at || 0));
        const count = (id) => all.filter((x) => !x.done && (id === "all" || x.cat === id)).length;
        return `<div class="chip-row">${[{ id: "all", em: "", label: "전체" }, ...WISH_CATS].map((c) =>
            `<button class="chip ${c.id === cur ? "on" : ""}" data-action="wish-cat" data-v="${c.id}">${c.em ? c.em + " " : ""}${c.label}${count(c.id) ? ` <b>${count(c.id)}</b>` : ""}</button>`).join("")}</div>
          <div class="card"><ul class="list checklist">${list.map((x) => `<li class="${x.done ? "done" : ""}">
            <input type="checkbox" data-action="bucket-toggle" data-id="${esc(x.id)}" ${x.done ? "checked" : ""} aria-label="해봤어요" />
            <span class="grow" data-action="wish-edit" data-id="${esc(x.id)}" style="cursor:pointer">${wishCat(x.cat).em} ${esc(x.title)}
              <div class="muted small">${esc(nameOf(x.by))}${x.memo ? " · " + esc(x.memo) : ""}</div></span>
            <button class="del" data-action="del" data-coll="bucket" data-id="${esc(x.id)}" aria-label="삭제">✕</button></li>`).join("")
            || `<li class="empty" style="flex-direction:column"><span>${cur === "all" ? "아직 위시리스트가 비어 있어요" : wishCat(cur).label + "을 적어보세요"}</span><button class="btn primary full" data-action="wish-new">💝 추가하기</button></li>`}</ul></div>
          <p class="muted small" style="text-align:center">이룬 건 체크하면 아래로 내려가요.</p>`;
      },
    },

    // ---- 설정 ----
    settings: {
      title: "설정",
      html() {
        const p = state.profile, on = shared(), waiting = on && memberCount < 2;
        const mine = widgetList();
        return `<div class="card stack" id="bgCard"><h3 style="margin:0">홈 배경화면</h3>
            ${bgPreviewHTML()}
            <div class="bg-btns">
              <button class="btn primary" data-action="bg-change">🖼️ 배경화면 바꾸기</button>
              ${local.bg ? `<button class="btn" data-action="bg-reset">기본 배경</button>` : ""}
            </div>
            <div><div class="field-label">블럭 색</div>
              <div class="seg" style="margin:6px 0 0">${[["auto", "자동"], ["light", "밝게"], ["dark", "어둡게"]].map(([v, l]) =>
                `<button type="button" class="${local.glass.tone === v ? "on" : ""}" data-action="glass-tone" data-v="${v}">${l}</button>`).join("")}</div></div>
            <label for="glassAlpha">블럭 투명도 <span class="muted" id="glassAlphaVal">${Math.round((1 - local.glass.alpha) * 100)}%</span>
              <input type="range" id="glassAlpha" min="15" max="95" step="1" value="${Math.round((1 - local.glass.alpha) * 100)}" class="range" /></label>
            <label for="glassBlur">블러 세기 <span class="muted" id="glassBlurVal">${local.glass.blur}</span>
              <input type="range" id="glassBlur" min="0" max="40" step="1" value="${local.glass.blur}" class="range" /></label>
            <p class="muted small" style="margin:0">배경화면과 블럭 설정은 내 폰에만 적용돼요.${shared() && !session.artifact ? " 구글 로그인이면 내 계정에 저장돼서, 앱을 지웠다 다시 깔아도 그대로예요." : ""}</p>
          </div>
          <div class="card"><h3>홈 블럭</h3>
            <p class="muted small" style="margin:-4px 0 6px">홈 화면에서 블럭을 꾹 누르면 끌어서 순서를 바꿀 수 있어요.${shared() ? ` 블럭 추가·순서는 ${esc(nameOf(other()))}님 홈에도 똑같이 바뀌어요.` : ""}</p>
            <ul class="list my-widgets">${mine.map((k, i) => `<li><span class="grow">${WIDGETS[k].name}</span>
              <button class="icon-sq" data-action="w-up" data-k="${k}" ${i === 0 ? "disabled" : ""} aria-label="${WIDGETS[k].name} 위로">${ICON.up}</button>
              <button class="icon-sq" data-action="w-down" data-k="${k}" ${i === mine.length - 1 ? "disabled" : ""} aria-label="${WIDGETS[k].name} 아래로">${ICON.down}</button>
              <button class="icon-sq" data-action="w-remove" data-k="${k}" aria-label="${WIDGETS[k].name} 빼기">${ICON.close}</button></li>`).join("") || `<li class="empty">홈 화면에 블럭이 없어요</li>`}</ul>
            ${mine.length < Object.keys(WIDGETS).length ? `<button class="btn primary full" style="margin-top:10px" data-action="gallery">＋ 블럭 추가하기</button>` : ""}
          </div>
          <div class="card stack"><h3 style="margin:0">홈 화면 아이콘</h3>
            <div class="icon-row">
              <img class="app-icon-preview" src="${appIcon() || "icon-180.png"}" alt="지금 아이콘" />
              <div class="stack" style="gap:8px;flex:1">
                <button class="btn primary" data-action="icon-change">📷 우리 사진으로 바꾸기</button>
                ${appIcon() ? `<button class="btn" data-action="icon-reset">기본 하트로</button>` : ""}
              </div>
            </div>
            <p class="muted small" style="margin:0">바꾼 사진은 ${esc(nameOf(other()))}님 폰에도 똑같이 적용돼요.<br />
              폰 홈 화면 아이콘은 추가할 때 정해져요. 바꾼 뒤에는 홈 화면의 앱을 <b>지우고 다시 "홈 화면에 추가"</b>해 주세요. (기록은 그대로예요)</p>
          </div>
          ${shared() && !session.artifact && PUSH_READY ? (() => {
            const mine = !!(state.push && state.push[role()]) && local.pushOn;
            const theirs = !!(state.push && state.push[other()]);
            const blocked = typeof Notification !== "undefined" && Notification.permission === "denied";
            const needHome = IS_IOS && !IS_STANDALONE;
            return `<div class="card stack"><div class="w-title" style="margin:0"><span style="font-size:16px">🔔 휴대폰 알림</span><span class="pill">${mine ? "켜짐" : "꺼짐"}</span></div>
            <p class="muted small" style="margin:0">${esc(nameOf(other()))}님이 일기·사진·일정·댓글 같은 걸 올리면 이 폰 잠금화면에 알림이 와요.</p>
            ${mine ? `<button class="btn" data-action="push-test">테스트 알림 보내기</button>
                <button class="link" data-action="push-off">이 폰에서 알림 끄기</button>`
              : needHome ? `<div class="kakao-note">아이폰은 <b>홈 화면에 추가한 앱</b>에서만 알림을 켤 수 있어요.<br />사파리 공유(□↑) → <b>홈 화면에 추가</b> → 홈 화면 아이콘으로 열고 여기서 켜주세요.</div>`
              : blocked ? `<div class="kakao-note">알림이 차단돼 있어요. 폰 <b>설정 → 알림</b>에서 이 앱의 알림을 허용한 뒤 다시 눌러주세요.</div>
                  <button class="btn primary" data-action="push-on">이 폰으로 알림 받기</button>`
              : `<button class="btn primary" data-action="push-on">이 폰으로 알림 받기</button>`}
            <p class="muted small" style="margin:0">${theirs ? `✅ ${esc(nameOf(other()))}님도 알림을 켰어요. 내가 올리면 ${esc(nameOf(other()))}님 폰에 알림이 가요.` : `${esc(nameOf(other()))}님은 아직 알림을 안 켰어요. ${esc(nameOf(other()))}님 폰에서도 켜야 ${esc(nameOf(other()))}님에게 알림이 가요.`}</p>
            <p class="muted small" style="margin:0">알림에는 "${esc(nameOf(other()))}님이 사진을 올렸어요"처럼 무엇을 올렸는지만 나와요.</p>
          </div>`;
          })() : ""}
          <div class="card"><h3>나는 누구인가요?</h3>
            <p class="muted small" style="margin:-4px 0 10px">이 기기를 쓰는 사람을 골라주세요. 잘못 되어 있으면 여기서 바꿀 수 있어요.</p>
            <div class="seg" style="margin:0">${["p1", "p2"].map((r) =>
              `<button type="button" class="${role() === r ? "on" : ""}" data-action="switch-role" data-v="${r}" aria-pressed="${role() === r}">${esc(p[r] || (r === "p1" ? "첫 번째 사람" : "두 번째 사람"))}${role() === r ? " (나)" : ""}</button>`).join("")}</div>
          </div>
          <div class="card"><h3>우리 정보</h3>
            <form id="profileForm" class="stack">
              <label>우리 공간 이름<input name="title" maxlength="16" value="${esc(p.title || "")}" placeholder="${esc(DEFAULT_TITLE)}" /></label>
              <label>나의 이름<input name="me" required maxlength="12" value="${esc(p[role()])}" /></label>
              <label>상대 이름<input name="you" required maxlength="12" value="${esc(p[other()])}" /></label>
              <label>처음 만난 날<input name="start" type="date" required value="${esc(p.start)}" /></label>
              <label class="row"><input type="checkbox" name="dayOne" ${p.dayOne ? "checked" : ""} /> 만난 날을 1일로 세기</label>
              <button class="btn primary" type="submit">저장</button>
            </form></div>
          ${on && session.artifact ? `<div class="card stack">
            <div class="w-title" style="margin:0"><span style="font-size:16px">함께 쓰기</span><span class="pill">${waiting ? "상대 기다리는 중" : "연결됨"}</span></div>
            ${waiting ? `<p class="muted small" style="margin:0">이 링크가 둘만의 공간이에요. 상대를 이렇게 초대하세요.</p>
              <ol class="steps">
                <li>화면 위쪽의 <b>공유(Share)</b> 버튼을 눌러요.</li>
                <li>${esc(nameOf(other()))}님의 이메일을 넣고, 권한을 <b>편집자(Editor)</b>로 골라 초대해요. <span class="muted">(보기 권한이면 기록을 남길 수 없어요)</span></li>
                <li>${esc(nameOf(other()))}님이 claude.ai에 로그인해서 이 링크를 열고 <b>"${esc(nameOf(other()))}(으)로 참여하기"</b>를 누르면 끝!</li>
              </ol>` : `<p class="muted small" style="margin:0">${esc(nameOf(other()))}님과 이 링크에서 실시간으로 함께 쓰고 있어요. 한 명이 기록하면 상대 화면에도 바로 보여요.</p>`}
          </div>` : (SHARE_ENABLED || on) ? `<div class="card stack">
            <div class="w-title" style="margin:0"><span style="font-size:16px">실시간 공유</span><span class="pill">${!on ? "꺼짐" : waiting ? "대기 중" : "연결됨"}</span></div>
            <p class="muted small" style="margin:0">${!on
              ? "초대 코드를 만들어 상대에게 보내면, 지금까지의 기록이 함께 공유되고 실시간으로 같이 볼 수 있어요."
              : waiting
                ? (session.code ? "상대가 아래 코드를 입력하면 연결돼요. (7일간 유효)" : "상대를 기다리고 있어요. 코드를 잃어버렸다면 새 초대 코드를 만드세요.")
                : `${esc(nameOf(other()))}님과 실시간으로 공유 중이에요.`}</p>
            ${waiting && session.code ? `<button class="btn kakao" data-action="share-invite">💬 카카오톡으로 초대 링크 보내기</button>
              <div class="muted small" style="text-align:center">초대 코드 <b class="code-inline">${esc(session.code)}</b> <button class="link" data-action="copy-code">복사</button></div>` : ""}
            ${waiting && !session.code ? `<button class="btn kakao" data-action="new-invite">💬 새 초대 링크 만들기</button>` : ""}
            ${!on ? `<button class="btn google-btn" data-action="share-start">${GOOGLE_G} 구글로 로그인하고 공유 시작</button>
              <button class="link" data-action="share-start" data-anon="1">로그인 없이 공유 시작</button>` : `
              ${accountRowHTML()}
              <button class="btn" data-action="share-reset">상대 다시 연결 (상대를 내보내고 새 초대)</button>
              <button class="btn danger" data-action="share-leave">이 기기에서 로그아웃</button>`}
          </div>` : ""}
          ${on && session.artifact ? "" : `<div class="card stack">
            <button class="btn" data-action="export">데이터 내보내기 (JSON)</button>
            <label class="btn" style="color:var(--text)">데이터 가져오기<input type="file" id="importInput" accept="application/json" hidden /></label>
            <button class="btn danger" data-action="reset">모든 데이터 초기화</button>
          </div>`}
          <p class="muted small" style="text-align:center">지도 데이터: svg-maps (CC BY 4.0), korea-sigungu-geocoding (MIT)</p>`;
      },
    },
  };

  // 일정의 주인: 나 / 상대 / 우리 (예전 일정은 쓴 사람 기준)
  const ownerOf = (e) => (e.owner === "p1" || e.owner === "p2" || e.owner === "both" ? e.owner : e.by === "p2" ? "p2" : "p1");
  // 날짜별 사진 (사진에 날짜가 없으면 올린 날)
  function photosByDate() {
    const out = {};
    for (const p of state.photos) {
      if (!safeImg(p.src)) continue;
      const k = /^\d{4}-\d{2}-\d{2}$/.test(p.date || "") ? p.date : ymd(new Date(p.at || Date.now()));
      (out[k] = out[k] || []).push(p);
    }
    return out;
  }

  function eventForm(ev, date) {
    const owners = [{ value: role(), label: nameOf(role()) }, { value: other(), label: nameOf(other()) }, { value: "both", label: "우리" }];
    openForm({
      title: ev ? "일정 수정" : `${fmtW(parse(date))} 일정`,
      fields: [
        { name: "owner", label: "누구 일정인가요?", type: "seg", colored: true, value: ev ? ownerOf(ev) : "both", options: owners },
        { name: "title", label: "일정", value: ev?.title, required: true, max: 40, placeholder: "예) 롯데월드 데이트" },
        { name: "date", label: "시작 날짜", type: "date", value: ev ? ev.date : date, required: true },
        { name: "end", label: "끝나는 날짜 (여러 날 일정이면)", type: "date", value: ev && evMulti(ev) ? evEnd(ev) : "" },
        { name: "time", label: "시간 (선택)", type: "time", value: ev?.time || "" },
        { name: "memo", label: "메모 (선택)", value: ev?.memo, max: 60, placeholder: "예) 강남역 2번 출구" },
      ],
      async onSubmit(v) {
        let start = v.date, end = v.end || "";
        if (end && end < start) [start, end] = [end, start];
        if (end && (parse(end) - parse(start)) / 864e5 > 365) { toast("일정은 1년 안으로 정해주세요."); return false; }
        if (end === start) end = "";
        const data = { owner: v.owner || "both", title: v.title, date: start, end, time: v.time || "", memo: v.memo || "" };
        if (ev) await store.update("events", ev.id, data);
        else await store.add("events", { id: uid(), ...data });
        ui.selDate = start;
        const d = parse(start);
        ui.calMonth = new Date(d.getFullYear(), d.getMonth(), 1);
        renderPage();
      },
    });
    if (ev) {
      const del = document.createElement("button");
      del.type = "button"; del.className = "btn danger full"; del.textContent = "이 일정 삭제"; del.style.marginTop = "10px";
      del.onclick = async () => { closeForm(); if (await ask("이 일정을 지울까요?", "삭제")) store.remove("events", ev.id); };
      $("#modalFields").appendChild(del);
    }
  }

  function wishForm(x) {
    const cur = ui.wishCat !== "all" ? ui.wishCat : "go";
    openForm({
      title: x ? "위시리스트 수정" : "위시리스트 추가",
      fields: [
        { name: "cat", label: "종류", type: "seg", wrap: true, value: x ? x.cat || "etc" : cur, options: WISH_CATS.map((c) => ({ value: c.id, label: `${c.em} ${c.short}` })) },
        { name: "title", label: "무엇인가요?", value: x?.title, required: true, max: 50, placeholder: "예) 오사카 유니버셜, 성수 OO 파스타" },
        { name: "memo", label: "메모 (선택)", value: x?.memo, max: 100, placeholder: "예) 봄에 가기, 링크, 가격" },
      ],
      async onSubmit(v) {
        const data = { kind: "wish", cat: v.cat, title: v.title, memo: v.memo || "" };
        if (x) await store.update("bucket", x.id, data);
        else await store.add("bucket", { id: uid(), ...data, done: false });
        if (ui.wishCat !== "all" && ui.wishCat !== v.cat) ui.wishCat = "all";
        renderPage();
      },
    });
  }

  // ---- 한 달 일정을 아이폰(기본 캘린더) 파일(.ics)로 ----
  function monthEvents(y, m) {
    const first = `${y}-${pad(m + 1)}-01`, last = `${y}-${pad(m + 1)}-${pad(new Date(y, m + 1, 0).getDate())}`;
    return state.events.filter((e) => e.date <= last && evEnd(e) >= first)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
  }
  function buildICS(list) {
    const esc2 = (t) => String(t || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
    const dk = (k) => k.replace(/-/g, "");
    const nextDay = (k) => { const d = parse(k); d.setDate(d.getDate() + 1); return dk(ymd(d)); };
    const fold = (line) => { const out = []; let cur = ""; for (const ch of line) { if (new TextEncoder().encode(cur + ch).length > 73) { out.push(cur); cur = " " + ch; } else cur += ch; } out.push(cur); return out.join("\r\n"); };
    const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//uridul//couple calendar//KO", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VTIMEZONE", "TZID:Asia/Seoul", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0900", "TZOFFSETTO:+0900", "TZNAME:KST", "END:STANDARD", "END:VTIMEZONE"];
    for (const e of list) {
      const o = ownerOf(e);
      const who = o === "both" ? "" : `[${nameOf(o)}] `;
      lines.push("BEGIN:VEVENT", `UID:${e.id}@uridul`, `DTSTAMP:${now}`, `SUMMARY:${esc2(who + e.title)}`);
      if (e.time && /^\d\d:\d\d$/.test(e.time)) {
        const [hh, mm] = e.time.split(":").map(Number);
        const endH = Math.min(23, hh + 1), endM = hh + 1 > 23 ? 59 : mm;
        lines.push(`DTSTART;TZID=Asia/Seoul:${dk(e.date)}T${pad(hh)}${pad(mm)}00`, `DTEND;TZID=Asia/Seoul:${dk(evEnd(e))}T${pad(endH)}${pad(endM)}00`);
      } else {
        lines.push(`DTSTART;VALUE=DATE:${dk(e.date)}`, `DTEND;VALUE=DATE:${nextDay(evEnd(e))}`);
      }
      if (e.memo) lines.push(`DESCRIPTION:${esc2(e.memo)}`);
      lines.push("END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    return lines.map(fold).join("\r\n") + "\r\n";
  }
  // 아이폰 캘린더에 이미 넣은 일정 기억: { 일정id: "제목|날짜|끝|시간" }
  const icsSig = (e) => [String(e.title || "").trim(), e.date, evEnd(e), e.time || ""].join("|");
  // 같은 날, 같은 시간, 같은 이름의 일정 (둘이 같은 일정을 각자 적은 경우)
  const sameKey = (e) => [String(e.title || "").replace(/\s+/g, "").toLowerCase(), e.date, evEnd(e), e.time || ""].join("|");
  function exportMonthICS() {
    const cm = ui.calMonth || today();
    const y = cm.getFullYear(), m = cm.getMonth();
    const sent = local.icsSent || {};
    const all = monthEvents(y, m);
    if (!all.length) { toast(`${m + 1}월에는 넣을 일정이 없어요.`); return; }
    const isSent = (e) => sent[e.id] === icsSig(e);
    const fresh = all.filter((e) => !isSent(e));
    const done = all.length - fresh.length;
    const cnt = (k) => fresh.filter((e) => ownerOf(e) === k).length;
    const opts = [role(), other(), "both"].map((k) => ({ value: k, label: `${k === "both" ? "우리" : nameOf(k)} ${cnt(k)}` }));
    const def = [role(), "both"].filter((k) => cnt(k)).join(",") || opts.filter((o) => cnt(o.value)).map((o) => o.value).join(",") || [role(), "both"].join(",");
    const fields = [
      { name: "who", label: "누구 일정을 넣을까요? (여러 개 고를 수 있어요)", type: "seg", multi: true, colored: true, value: def, options: opts },
    ];
    if (done) fields.push(
      { name: "again", label: `이미 넣은 일정 ${done}개`, type: "seg", value: "skip", options: [{ value: "skip", label: "빼고 넣기" }, { value: "all", label: "다시 넣기" }] },
    );
    fields.push({ name: "_n", type: "note", label: done
      ? "이미 아이폰 캘린더에 넣은 일정은 빼고, 새로 생기거나 바뀐 일정만 넣어요. 아이폰에서 지웠다면 '다시 넣기'를 골라주세요."
      : "다음 화면에서 '모두 추가'를 누르면 돼요. 이미 넣은 일정은 다음부터 자동으로 빼요." });
    openForm({
      title: `${m + 1}월 일정을 아이폰 캘린더에`,
      okText: "아이폰 캘린더에 넣기",
      fields,
      onSubmit(v) {
        const pick = (v.who || "").split(",").filter(Boolean);
        const pool = v.again === "all" ? all : fresh;
        // 이번에 넣을 것 중 똑같은 일정이 여러 개면 하나만
        const seen = new Set(), skipDup = [];
        const list = [];
        for (const e of pool.filter((x) => pick.includes(ownerOf(x)))) {
          const k = sameKey(e);
          if (seen.has(k)) { skipDup.push(e); continue; }
          seen.add(k); list.push(e);
        }
        if (!list.length) { toast(done && v.again !== "all" ? "새로 넣을 일정이 없어요. 모두 이미 넣었어요." : "고른 사람의 일정이 없어요."); return; }
        downloadICS(buildICS(list), `우리둘-${y}-${pad(m + 1)}.ics`);
        const next = { ...sent };
        for (const e of [...list, ...skipDup]) next[e.id] = icsSig(e);
        // 지워진 일정 기록은 정리
        const ids = new Set(state.events.map((e) => e.id));
        for (const id of Object.keys(next)) if (!ids.has(id)) delete next[id];
        local.icsSent = next; saveLocal();
        const skipped = (v.again === "all" ? 0 : done) + skipDup.length;
        if (skipped) toast(`겹치는 일정 ${skipped}개는 빼고 ${list.length}개를 넣어요`);
      },
    });
  }
  function downloadICS(text, name) {
    const blob = new Blob([text], { type: "text/calendar;charset=utf-8" });
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    // 아이폰: 파일을 열면 캘린더의 '모두 추가' 화면이 바로 뜸 / 그 밖: 파일로 저장
    if (!ios) link.download = name;
    document.body.appendChild(link); link.click(); link.parentNode.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function recordsPage(group, cats) {
    const cur = ui.recCat[group] || "all";
    const list = state.records.filter((r) => cats.some((c) => c.id === r.cat) && (cur === "all" || r.cat === cur));
    const catOf = (id) => cats.find((c) => c.id === id) || { em: "📌", label: "" };
    return `<div class="seg">${[{ id: "all", label: "전체" }, ...cats].map((c) =>
        `<button class="${c.id === cur ? "on" : ""}" data-action="rec-cat" data-group="${group}" data-v="${c.id}">${c.label}</button>`).join("")}</div>
      ${list.length ? list.map((r) => `<div class="card rec">
        <div class="thumb" ${bgStyle(r.photo)}>${safeImg(r.photo) ? "" : catOf(r.cat).em}</div>
        <div style="min-width:0">
          <div class="rec-top"><span class="diary-meta">${catOf(r.cat).label}${r.date ? ` · ${fmt(parse(r.date))}` : ""}</span><span class="stars-view">${stars(+r.rating)}</span></div>
          <div class="diary-title">${esc(r.title)}</div>
          ${r.memo ? `<div class="clamp">${esc(r.memo)}</div>` : ""}
          <div class="rec-actions"><button class="link" data-action="rec-edit" data-id="${esc(r.id)}" data-group="${group}">수정</button>
            <button class="link" data-action="del" data-coll="records" data-id="${esc(r.id)}" data-confirm="이 기록을 지울까요?">삭제</button></div>
        </div></div>`).join("") : `<div class="card empty-card"><div class="empty-hint">아직 기록이 없어요.</div><button class="btn primary full" data-action="rec-new" data-group="${group}">첫 기록 남기기</button></div>`}`;
  }

  // =========================================================
  // 알림
  // =========================================================
  function notifications() {
    if (!state.profile) return [];
    const who = other();
    const n = nameOf(who);
    const out = [];
    const push = (list, fn) => list.filter((x) => x.by === who && x.at).forEach((x) => out.push({ at: x.at, ...fn(x) }));
    push(state.diary, (x) => ({ em: "✍️", text: `${n}님이 일기를 썼어요: ${x.title}`, photo: x.photo }));
    push(state.comments, (x) => {
      const d = state.diary.find((y) => y.id === x.diaryId);
      return { em: "💬", text: `${n}님이 ${d ? `"${d.title}"에 ` : ""}댓글을 남겼어요: ${x.body}` };
    });
    push(state.photos, (x) => ({ em: x.kind === "video" ? "🎬" : "📸", text: x.place ? `${n}님이 ${placeName(x.place)}에 사진을 넣었어요` : x.kind === "video" ? `${n}님이 영상을 올렸어요` : `${n}님이 사진을 올렸어요`, photo: x.src }));
    push(state.events, (x) => ({ em: "📅", text: `${n}님이 일정을 추가했어요: ${evMulti(x) ? evRange(x) : fmtW(parse(x.date))} ${x.title}` }));
    push(state.records, (x) => ({ em: "📜", text: `${n}님이 기록을 남겼어요: ${x.title}`, photo: x.photo }));
    push(state.expenses, (x) => ({ em: "💰", text: `${n}님이 지출을 기록했어요: ${x.title} ${won(x.amount)}` }));
    push(state.bucket, (x) => (isWish(x) ? { em: wishCat(x.cat).em, text: `${n}님이 위시리스트에 추가했어요: ${x.title}` } : { em: "✅", text: `${n}님이 버킷리스트를 추가했어요: ${x.title}` }));
    push(state.places, (x) => ({ em: "🗺️", text: `${n}님이 지도에 표시했어요: ${placeName(x.id)}` }));
    return out.sort((a, b) => b.at - a.at).slice(0, 40);
  }
  function placeName(id) {
    if (id.startsWith("d-")) return `${provName(PROV_OF_CODE[id.slice(2)])} ${sggName(id.slice(2))}`;
    if (id.startsWith("kr-")) return (window.MAP_KR.locations.find((l) => `kr-${l.id}` === id) || {}).name || id;
    return countryName(id.slice(2), id);
  }
  function timeAgo(at) {
    const s = (Date.now() - at) / 1000;
    if (s < 60) return "방금";
    if (s < 3600) return `${Math.floor(s / 60)}분 전`;
    if (s < 86400) return `${Math.floor(s / 3600)}시간 전`;
    return fmtW(new Date(at));
  }

  // =========================================================
  // 동작
  // =========================================================
  const todayStr = () => ymd(today());

  function diaryForm(d) {
    openForm({
      title: d ? "일기 수정" : "오늘 일기 쓰기",
      fields: [
        { name: "date", label: "날짜", type: "date", value: d ? d.date : todayStr(), required: true },
        { name: "title", label: "제목", value: d?.title, required: true, max: 40, placeholder: "오늘의 한 줄" },
        { name: "body", label: "내용", type: "textarea", value: d?.body, required: true, max: 3000, rows: 7, placeholder: "오늘 우리는…" },
        { name: "photo", label: "사진", type: "photo", value: d?.photo },
      ],
      async onSubmit(v) {
        const data = { date: v.date, title: v.title, body: v.body, photo: v.photo || null };
        if (d) await store.update("diary", d.id, data);
        else await store.add("diary", { id: uid(), ...data });
      },
    });
  }

  function recordForm(group, r) {
    const cats = group === "culture" ? CULTURE : FOOD;
    const cur = ui.recCat[group];
    openForm({
      title: r ? "기록 수정" : group === "culture" ? "문화 기록 추가" : "맛집 기록 추가",
      fields: [
        { name: "cat", label: "종류", type: "seg", value: r ? r.cat : (cur && cur !== "all" ? cur : cats[0].id), options: cats.map((c) => ({ value: c.id, label: c.label })) },
        { name: "title", label: group === "culture" ? "제목" : "이름", value: r?.title, required: true, max: 40, placeholder: group === "culture" ? "예) 인사이드 아웃 2" : "예) 성수 OO식당" },
        { name: "date", label: "날짜", type: "date", value: r ? r.date : todayStr() },
        { name: "rating", label: "별점", type: "rating", value: r ? +r.rating : 0 },
        { name: "memo", label: "한줄평", type: "textarea", value: r?.memo, max: 500, rows: 3 },
        { name: "photo", label: "사진", type: "photo", value: r?.photo },
      ],
      async onSubmit(v) {
        const data = { cat: v.cat, title: v.title, date: v.date, rating: +v.rating || 0, memo: v.memo, photo: v.photo || null };
        if (r) await store.update("records", r.id, data);
        else await store.add("records", { id: uid(), ...data });
      },
    });
  }

  function expenseForm(x) {
    openForm({
      title: x ? "지출 수정" : "지출 추가",
      fields: [
        { name: "title", label: "내용", value: x?.title, required: true, max: 30, placeholder: "예) 저녁 파스타" },
        { name: "amount", label: "금액 (원)", type: "number", value: x?.amount, required: true },
        { name: "date", label: "날짜", type: "date", value: x ? x.date : todayStr(), required: true },
        { name: "cat", label: "카테고리", type: "select", value: x ? x.cat : "식비", options: EXP_CATS.map((c) => ({ value: c, label: c })) },
        { name: "payer", label: "누가 냈나요?", type: "seg", value: x ? x.payer : role(),
          options: [{ value: role(), label: nameOf(role()) }, { value: other(), label: nameOf(other()) }, { value: "both", label: "같이" }] },
      ],
      async onSubmit(v) {
        const data = { title: v.title, amount: Math.max(0, Math.round(+v.amount || 0)), date: v.date, cat: v.cat, payer: v.payer };
        if (x) await store.update("expenses", x.id, data);
        else await store.add("expenses", { id: uid(), ...data });
      },
    });
    if (x) {
      // 수정 시 삭제 버튼 제공
      const del = document.createElement("button");
      del.type = "button"; del.className = "btn danger full"; del.textContent = "이 지출 삭제"; del.style.marginTop = "10px";
      del.onclick = async () => { closeForm(); if (await ask("이 지출을 지울까요?", "삭제")) store.remove("expenses", x.id); };
      $("#modalFields").appendChild(del);
    }
  }

  async function addPhotos(capture, extra = {}) {
    const files = await pickImages({ multiple: !capture, capture, video: true });
    if (!files.length) return;
    if (shared() && files.some((f) => !isVideo(f))) toast("사진을 올리는 중…");
    for (const f of files) {
      if (isVideo(f)) { await addVideo(f, extra); continue; }
      try {
        // 공유 모드: 문서 1개당 1MB 제한이 있어 조금 더 작게 저장
        const src = await resizeImage(f, shared() ? 960 : 1080);
        await store.add("photos", { id: uid(), src, date: todayStr(), ...extra });
      } catch { /* 읽을 수 없는 파일은 건너뜀 */ }
    }
  }

  // ---- 영상 ----
  const VIDEO_MAX = 30 * 1024 * 1024; // 무료 저장 공간(1GB)을 아끼려고 영상 하나 30MB까지
  const isVideo = (f) => /^video\//.test(f.type) || /\.(mov|mp4|m4v|webm)$/i.test(f.name || "");
  const fmtDur = (sec) => { sec = Math.round(sec || 0); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; };
  // 영상 첫 장면을 미리보기 사진으로
  function videoPoster(file) {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.preload = "metadata";
      const url = URL.createObjectURL(file);
      let done = false;
      const finish = (poster) => { if (done) return; done = true; URL.revokeObjectURL(url); resolve({ poster, duration: v.duration || 0 }); };
      v.onloadeddata = () => { try { v.currentTime = Math.min(0.5, (v.duration || 1) / 3); } catch { finish(""); } };
      v.onseeked = () => {
        try {
          const sc = Math.min(1, 640 / Math.max(v.videoWidth || 1, v.videoHeight || 1));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round((v.videoWidth || 320) * sc)); c.height = Math.max(1, Math.round((v.videoHeight || 240) * sc));
          c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
          finish(c.toDataURL("image/jpeg", 0.72));
        } catch { finish(""); }
      };
      v.onerror = () => finish("");
      setTimeout(() => finish(""), 8000);
      v.src = url;
    });
  }
  // 미리보기를 못 만들면 쓰는 기본 그림
  function fallbackPoster() {
    const c = document.createElement("canvas"); c.width = 320; c.height = 320;
    const g = c.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 0, 320); grd.addColorStop(0, "#7ea6e0"); grd.addColorStop(1, "#ffb6c6");
    g.fillStyle = grd; g.fillRect(0, 0, 320, 320);
    g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.moveTo(130, 110); g.lineTo(130, 210); g.lineTo(215, 160); g.closePath(); g.fill();
    return c.toDataURL("image/jpeg", 0.8);
  }
  async function addVideo(file, extra = {}) {
    if (!shared() || session.artifact) { toast("영상은 구글 로그인으로 함께 쓸 때만 올릴 수 있어요."); return; }
    if (file.size > VIDEO_MAX) {
      await ask(`영상이 너무 커요 (${Math.round(file.size / 1048576)}MB).\n30MB까지 올릴 수 있어요.\n\n사진 앱에서 영상을 열고 [편집]으로 길이를 짧게 자른 뒤 다시 올려주세요.`, "확인");
      return;
    }
    try {
      const { poster, duration } = await videoPoster(file);
      const id = uid();
      const s = await sync();
      toast("영상을 올리는 중… 0%");
      const chunks = await s.putMedia(session.roomId, id, file, (p) => toast(`영상을 올리는 중… ${Math.round(p * 100)}%`));
      await store.add("photos", { id, kind: "video", src: poster || fallbackPoster(), chunks, mime: file.type || "video/mp4", size: file.size, duration, date: todayStr(), ...extra });
      toast("영상을 올렸어요 🎬");
    } catch (err) {
      console.error(err);
      toast("영상을 올리지 못했어요. 인터넷 연결을 확인해주세요.");
    }
  }
  const videoURLs = new Map(); // 한 번 받은 영상은 다시 받지 않음
  async function openVideo(p) {
    const vid = $("#viewerVideo");
    $("#viewerImg").classList.add("hidden");
    vid.classList.remove("hidden"); vid.poster = safeImg(p.src); vid.removeAttribute("src");
    $("#viewerLoading").classList.remove("hidden");
    try {
      let url = videoURLs.get(p.id);
      if (!url) {
        const s = await sync();
        url = URL.createObjectURL(await s.getMedia(session.roomId, p.id, p.chunks, p.mime));
        videoURLs.set(p.id, url);
      }
      if (viewing !== p.id) return;
      vid.src = url;
      vid.play().catch(() => {});
    } catch (err) {
      console.error(err);
      toast("영상을 불러오지 못했어요.");
    } finally { $("#viewerLoading").classList.add("hidden"); }
  }
  function closeViewer() {
    const vid = $("#viewerVideo");
    vid.pause(); vid.removeAttribute("src"); vid.load(); vid.classList.add("hidden");
    $("#viewerImg").classList.remove("hidden");
    $("#viewerLoading").classList.add("hidden");
    $("#viewer").classList.add("hidden");
  }
  // 사진/영상 칸 (영상은 ▶ 표시)
  function mediaTile(p, alt) {
    if (p.kind === "video") return `<div class="vid-tile" data-action="view-photo" data-id="${esc(p.id)}" role="button" aria-label="영상 보기">
      <img src="${p.src}" alt="${esc(alt)} 영상" loading="lazy" /><span class="vid-badge">▶ ${fmtDur(p.duration)}</span></div>`;
    return `<img src="${p.src}" data-action="view-photo" data-id="${esc(p.id)}" alt="${esc(alt)} 사진" loading="lazy" />`;
  }

  function moveWidget(k, dir) {
    const list = widgetList().slice();
    const i = list.indexOf(k), j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    setWidgets(list);
  }

  let viewing = null;

  const ACTIONS = {
    open: (el) => openPage(el.dataset.page),
    gallery: () => openPage("gallery"),
    "open-settings": () => openPage("settings"),
    // ＋에서 블럭 선택: 홈에 추가하고 바로 그 블럭을 연다 (이미 있으면 열기만)
    "w-add": (el) => {
      const k = el.dataset.k;
      const isNew = !widgetList().includes(k);
      closeAllPages();
      if (isNew) setWidgets([...widgetList(), k]); else render();
      const w = $(`#widgets [data-w="${k}"]`);
      if (w) { w.scrollIntoView({ block: "center" }); w.classList.add("flash"); }
      if (WIDGETS[k].page) openPage(WIDGETS[k].page);
      if (isNew) toast(`홈에 ${WIDGETS[k].name} 블럭을 추가했어요`);
    },
    "cal-open": (el) => {
      ui.selDate = el.dataset.v;
      const d = parse(ui.selDate);
      ui.calMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      openPage("calendar");
    },
    "w-remove": (el) => setWidgets(widgetList().filter((k) => k !== el.dataset.k)),
    "w-up": (el) => moveWidget(el.dataset.k, -1),
    "w-down": (el) => moveWidget(el.dataset.k, 1),

    mood: (el) => {
      const k = todayStr();
      const cur = (state.moods[k] || {})[role()];
      store.setMood(k, role(), cur === el.dataset.v ? null : el.dataset.v);
    },
    "mood-other": () => toast("상대의 기분은 상대가 골라요 😉"),

    del: async (el) => {
      if (el.dataset.confirm && !(await ask(el.dataset.confirm, "삭제"))) return;
      const { coll, id } = el.dataset;
      const orphans = coll === "diary" ? commentsOf(id) : [];
      await store.remove(coll, id);
      for (const c of orphans) await store.remove("comments", c.id);
    },
    "comment-new": (el) => {
      const d = state.diary.find((x) => x.id === el.dataset.id); if (!d) return;
      openForm({
        title: `"${d.title}"에 댓글`,
        fields: [{ name: "body", label: `${nameOf(role())}의 댓글`, type: "textarea", rows: 3, required: true, max: 300, placeholder: "따뜻한 한마디를 남겨보세요" }],
        okText: "댓글 달기",
        onSubmit: (v) => store.add("comments", { id: uid(), diaryId: d.id, body: v.body }),
      });
    },

    "diary-new": () => diaryForm(null),
    "diary-edit": (el) => diaryForm(state.diary.find((d) => d.id === el.dataset.id)),

    "rec-new": (el) => recordForm(el.dataset.group, null),
    "rec-edit": (el) => recordForm(el.dataset.group, state.records.find((r) => r.id === el.dataset.id)),
    "rec-cat": (el) => { ui.recCat[el.dataset.group] = el.dataset.v; renderPage(); },

    "event-new": () => eventForm(null, ui.selDate || todayStr()),
    "event-edit": (el) => { const ev = state.events.find((x) => x.id === el.dataset.id); if (ev) eventForm(ev); },
    "cal-sel": (el) => {
      ui.selDate = el.dataset.v;
      const d = parse(ui.selDate);
      if (d.getMonth() !== ui.calMonth.getMonth() || d.getFullYear() !== ui.calMonth.getFullYear()) ui.calMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      renderPage();
    },
    "cal-export": () => exportMonthICS(),
    "cal-move": (el) => { ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + +el.dataset.v, 1); renderPage(); },
    "cal-month": () => openForm({
      title: "달 선택",
      fields: [{ name: "month", label: "몇 년 몇 월로 갈까요?", type: "month", value: `${ui.calMonth.getFullYear()}-${pad(ui.calMonth.getMonth() + 1)}`, required: true }],
      okText: "이동",
      onSubmit: (v) => {
        const [yy, mm] = (v.month || "").split("-").map(Number);
        if (yy && mm) { ui.calMonth = new Date(yy, mm - 1, 1); renderPage(); }
      },
    }),
    "cal-who": (el) => {
      const k = el.dataset.v;
      ui.calWho[k] = !ui.calWho[k];
      if (!ui.calWho.p1 && !ui.calWho.p2 && !ui.calWho.both) ui.calWho[k] = true; // 하나는 켜두기
      renderPage();
    },
    "cal-photo-add": () => addPhotos(false, { date: ui.selDate || todayStr() }),
    "cal-search": () => openForm({
      title: "일정 검색",
      fields: [{ name: "q", label: "찾을 말", required: true, max: 30, placeholder: "예) 여행, 생일", value: ui.calSearch || "" }],
      okText: "검색",
      onSubmit: (v) => { ui.calSearch = v.q; renderPage(true); },
    }),
    "cal-search-clear": () => { ui.calSearch = ""; renderPage(); },
    "cal-goto": (el) => {
      const d = parse(el.dataset.v);
      ui.selDate = el.dataset.v; ui.calMonth = new Date(d.getFullYear(), d.getMonth(), 1); ui.calSearch = "";
      renderPage(true);
    },

    "bucket-new": () => openForm({
      title: "버킷리스트 추가",
      fields: [{ name: "title", label: "함께 하고 싶은 일", required: true, max: 50, placeholder: "예) 제주도 한 달 살기" }],
      onSubmit: (v) => store.add("bucket", { id: uid(), title: v.title, done: false }),
    }),
    "bucket-toggle": (el) => store.update("bucket", el.dataset.id, { done: el.checked }),
    "wish-cat": (el) => { ui.wishCat = el.dataset.v; renderPage(); },
    "wish-new": () => wishForm(null),
    "wish-edit": (el) => wishForm(state.bucket.find((x) => x.id === el.dataset.id)),

    "exp-new": () => expenseForm(null),
    "exp-edit": (el) => expenseForm(state.expenses.find((x) => x.id === el.dataset.id)),
    "bm-move": (el) => { ui.budgetMonth = new Date(ui.budgetMonth.getFullYear(), ui.budgetMonth.getMonth() + +el.dataset.v, 1); renderPage(); },

    place: (el) => {
      const id = el.dataset.id;
      if (state.places.some((p) => p.id === id)) store.remove("places", id);
      else store.add("places", { id });
    },
    "country-add": () => { const v = $("#countrySel")?.value; if (v) store.add("places", { id: `w-${v}` }); },

    region: (el) => openPage("region", el.dataset.v),
    district: (el) => openPage("district", el.dataset.v),
    "photo-frame": (el) => openFramer(el.dataset.v),
    "place-photo": async (el) => {
      const code = el.dataset.v;
      const files = await pickImages({ multiple: true });
      if (!files.length) return;
      if (shared()) toast("사진을 올리는 중…");
      for (const f of files) {
        try {
          const src = await resizeImage(f, shared() ? 960 : 1080);
          await store.add("photos", { id: uid(), src, place: `d-${code}` });
        } catch { /* 읽을 수 없는 파일은 건너뜀 */ }
      }
      if (!state.places.some((p) => p.id === `d-${code}`)) store.add("places", { id: `d-${code}` });
    },
    "photo-take": () => addPhotos(true),
    "photo-add": () => addPhotos(false),
    "view-photo": (el) => {
      const p = state.photos.find((x) => x.id === el.dataset.id); if (!p) return;
      viewing = p.id;
      $("#viewerImg").src = safeImg(p.src);
      if (p.kind === "video") openVideo(p);
      $("#viewerCap").textContent = `${nameOf(p.by)} · ${p.date ? fmt(parse(p.date)) : fmt(new Date(p.at))}${p.place ? ` · ${placeName(p.place)}` : ""}`;
      $("#viewer").classList.remove("hidden");
    },

    "bg-change": async (el) => {
      const [f] = await pickImages(); if (!f) return;
      try {
        local.bg = await resizeImage(f, 1600, 0.72);
        local.bgLum = await imageLuminance(local.bg);
        saveLocal(); applyBg();
        if (el.dataset.close) closeAllPages();
        render();
        toast("배경화면을 바꿨어요");
      } catch { toast("사진을 읽을 수 없어요."); }
    },
    "bg-reset": () => { local.bg = null; local.bgLum = null; saveLocal(); applyBg(); render(); },
    "glass-tone": (el) => { local.glass.tone = el.dataset.v; saveLocal(); updateTones(); renderPage(); },

    "copy-code": () => {
      if (!session?.code) return;
      navigator.clipboard?.writeText(session.code).then(() => toast("초대 코드를 복사했어요"), () => toast(session.code));
    },
    // 폰의 공유 창(카카오톡 등)으로 초대 링크 보내기. 공유 창이 없으면 링크를 복사
    "share-invite": async () => {
      if (!session?.code) return;
      const url = inviteURL(session.code);
      const text = `${nameOf(role())}님이 '${appTitle()}'에 초대했어요 💕\n링크를 눌러 참여해 주세요. (7일 동안 쓸 수 있어요)`;
      if (navigator.share) {
        try { await navigator.share({ title: `${appTitle()} 초대`, text, url }); return; }
        catch (e) { if (e && e.name === "AbortError") return; }
      }
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast("초대 링크를 복사했어요. 카카오톡 대화방에 붙여넣어 보내주세요");
      } catch {
        await ask(`이 링크를 복사해서 카카오톡으로 보내주세요\n\n${url}`, "확인");
      }
    },
    "new-invite": async () => {
      try {
        const s = await sync();
        session.code = await s.newInvite(session.roomId, role());
        saveSession(); render();
        ACTIONS["share-invite"]();
      } catch (err) { console.error(err); toast("초대를 만들지 못했어요. 인터넷 연결을 확인해주세요."); }
    },
    "push-on": async (el) => {
      if (typeof Notification === "undefined") { toast("이 브라우저에서는 알림을 쓸 수 없어요."); return; }
      el.disabled = true;
      try {
        // 버튼을 누른 바로 그 순간에 허용을 물어야 해요 (아이폰 규칙)
        const perm = await Notification.requestPermission();
        if (perm !== "granted") { toast("알림이 허용되지 않았어요. 폰 설정에서 이 앱의 알림을 허용해주세요."); render(); return; }
        const s = await sync();
        const token = await s.enablePush(PUSH.vapidKey);
        await s.ops.setPushToken(session.roomId, role(), token);
        state.push = { ...(state.push || {}), [role()]: token };
        local.pushOn = true; saveLocal();
        s.onForegroundPush((payload) => { const n = payload && payload.notification; if (n) toast(n.body || n.title); });
        render();
        toast("알림을 켰어요! 테스트 알림으로 확인해보세요");
      } catch (err) {
        console.error(err);
        toast(err.friendly ? err.message : "알림을 켜지 못했어요. 잠시 후 다시 해주세요.");
      } finally { el.disabled = false; }
    },
    "push-off": async () => {
      if (!(await ask("이 폰에서 알림을 끌까요?", "끄기"))) return;
      try {
        const s = await sync();
        await s.disablePush();
        await s.ops.setPushToken(session.roomId, role(), "");
        const n = { ...(state.push || {}) }; delete n[role()]; state.push = n;
        local.pushOn = false; saveLocal();
        render();
      } catch (err) { console.error(err); toast("실패했어요. 인터넷 연결을 확인해주세요."); }
    },
    "push-test": async () => {
      const token = state.push && state.push[role()]; if (!token) return;
      await sendPush(token, `${appTitle()} 테스트`, "알림이 잘 와요! 💕 이제 상대가 뭔가 올리면 이렇게 알려드릴게요.");
      toast("테스트 알림을 보냈어요. 앱을 닫고 잠시 기다려보세요");
    },
    "icon-change": async () => {
      const [f] = await pickImages(); if (!f) return;
      try {
        const icon = await makeIcon(f);
        await store.setProfile({ ...state.profile, icon });
        local.icon = icon; saveLocal(); applyTitle(); render();
        toast("아이콘을 바꿨어요. 홈 화면의 앱을 지우고 다시 추가해 주세요");
      } catch (err) { console.error(err); toast("사진을 읽을 수 없어요."); }
    },
    "icon-reset": async () => {
      await store.setProfile({ ...state.profile, icon: "" });
      local.icon = ""; saveLocal(); applyTitle(); render();
      toast("기본 하트 아이콘으로 바꿨어요");
    },
    // 이 기기의 사람(나) 바꾸기
    "switch-role": async (el) => {
      const to = el.dataset.v, from = role();
      if (to === from) return;
      const toName = nameOf(to);
      const alone = !shared() || memberCount < 2;
      if (!alone && !(await ask(`${toName}님으로 바꿀까요?\n상대도 ${toName}님으로 되어 있으면 둘 다 같은 사람으로 보여요. 상대 폰에서는 반대로 바꿔주세요.`, "바꾸기"))) return;
      // 상대가 아직 안 들어왔으면, 지금까지 남긴 기록도 바뀐 사람 것으로 옮길지 물어봄
      const mine = alone ? ["events", "bucket", "diary", "records", "expenses", "photos", "places"]
        .flatMap((c) => state[c].filter((x) => x.by === from).map((x) => [c, x])) : [];
      const moveRecords = mine.length > 0 && (await ask(`지금까지 남긴 기록 ${mine.length}개도 ${toName}님이 쓴 걸로 바꿀까요?`, "같이 바꾸기"));
      try {
        if (shared() && session.artifact) await artifactBackend.switchRole(from, to);
        session ? (session.role = to) : (local.myRole = to);
        if (session) {
          saveSession();
          if (!session.artifact) {
            const s = await sync();
            await s.remember(session.roomId, to);
            // 상대를 기다리는 중이면, 초대 링크도 상대 자리로 다시 만들기
            if (memberCount < 2) {
              if (session.code) await s.deleteInvite(session.code);
              session.code = await s.newInvite(session.roomId, to);
            }
            saveSession();
          }
        } else saveLocal();
        if (moveRecords) {
          for (const [c, x] of mine) {
            const patch = { by: to };
            if (c === "events" && x.owner === from) patch.owner = to;
            await store.update(c, x.id, patch);
          }
        }
        toast(`이제 이 기기는 ${toName}님이에요`);
        render();
      } catch (err) {
        console.error(err);
        toast("바꾸지 못했어요. 인터넷 연결을 확인해주세요.");
      }
    },
    "link-google": async (el) => {
      el.disabled = true;
      try {
        const s = await sync();
        await s.linkGoogle();
        if (session && !session.artifact) await s.remember(session.roomId, session.role);
        toast("구글 계정을 연결했어요. 이제 폰을 바꿔도 로그인만 하면 돼요");
        render();
      } catch (err) { el.disabled = false; toast(err.friendly ? err.message : "구글 계정 연결에 실패했어요."); }
    },
    "share-start": async (el) => {
      el.disabled = true;
      try {
        const s = await sync();
        if (!s.currentUser()) {
          if (el.dataset.anon) await s.signInAnon();
          else await s.signInGoogle();
        }
        session = await s.createRoom(state.profile, state);
        saveSession(); save(); memberCount = 1;
        connect(); render();
        toast("초대 코드가 만들어졌어요!");
      } catch (err) {
        console.error(err); el.disabled = false;
        toast(err.friendly ? err.message : "연결에 실패했어요. 인터넷 연결을 확인해주세요.");
      }
    },
    "share-reset": async () => {
      if (!(await ask("상대의 연결을 끊고 새 초대 링크를 만들까요?\n(상대가 로그인 없이 쓰다가 폰을 바꿨을 때 사용해요. 구글로 로그인한 상대는 다시 로그인만 하면 돼서 필요 없어요)", "새 초대 만들기"))) return;
      try {
        const s = await sync();
        session.code = await s.resetInvite(session.roomId, role());
        saveSession(); render();
      } catch (err) { console.error(err); toast("실패했어요. 인터넷 연결을 확인해주세요."); }
    },
    "share-leave": async () => {
      if (!(await ask("이 기기에서 연결을 끊을까요?\n데이터는 상대 기기와 서버에 그대로 남아요. 다시 연결하려면 상대에게 새 초대 코드를 받아야 해요.", "연결 끊기"))) return;
      try { if (!session?.artifact) await (await sync()).signOut(); } catch { /* 오프라인 */ }
      disconnectLocal();
    },
    export: () => {
      const blob = new Blob([JSON.stringify(state)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `uridul-backup-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    },
    reset: async () => {
      const msg = shared()
        ? "이 기기의 데이터를 지우고 연결을 끊을까요?\n(서버와 상대 기기의 데이터는 남아있어요)"
        : "정말 모든 데이터를 지울까요? 되돌릴 수 없어요.";
      if (!(await ask(msg, "초기화"))) return;
      disconnectLocal();
    },
  };

  // 클릭 위임: data-action 우선, 그다음 위젯 열기
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-action]");
    if (a && ACTIONS[a.dataset.action]) {
      if (a.tagName !== "INPUT") e.preventDefault();
      ACTIONS[a.dataset.action](a, e);
      return;
    }
    const w = e.target.closest(".widget[data-open]");
    if (w) openPage(w.dataset.open);
  });

  // =========================================================
  // 홈 블럭 꾹 눌러서 순서 바꾸기
  // =========================================================
  const LONG_PRESS_MS = 450;
  let press = null; // { el, x0, y0, y, timer, dragging, grab, shift }
  let suppressClick = false;
  let autoScroll = null;

  function pressStart(el, x, y) {
    pressCancel();
    press = { el, x0: x, y0: y, x, y, dragging: false, shift: 0, shiftX: 0 };
    press.timer = setTimeout(beginDrag, LONG_PRESS_MS);
  }
  function pressCancel() {
    if (!press) return;
    clearTimeout(press.timer);
    press = null;
  }
  function beginDrag() {
    if (!press) return;
    const { el } = press;
    press.dragging = true;
    press.grab = press.y - el.getBoundingClientRect().top;
    press.grabX = press.x - el.getBoundingClientRect().left;
    el.classList.add("dragging");
    document.body.classList.add("reordering");
    try { if (navigator.vibrate) navigator.vibrate(15); } catch { /* 진동 미지원 */ }
    autoScroll = setInterval(() => {
      if (!press) return;
      const edge = 90;
      if (press.y < edge) window.scrollBy(0, -12);
      else if (press.y > innerHeight - edge) window.scrollBy(0, 12);
      else return;
      dragTo(press.y, press.x);
    }, 16);
  }
  function dragTo(y, x = press.x) {
    const { el } = press;
    press.y = y; press.x = x;
    // 손가락 위치에 맞춰 앞뒤 블럭과 자리를 바꿈 (반 칸 블럭은 같은 줄에서 좌우로도)
    const cy = y - press.grab + el.offsetHeight / 2;
    const cx = x - press.grabX + el.offsetWidth / 2;
    const before = (b) => (cy < b.top ? true : cy > b.bottom ? false
      : el.classList.contains("half") && b.width < el.parentNode.clientWidth * 0.75 ? cx < b.left + b.width / 2 : cy < b.top + b.height / 2);
    let moved = true, guard = 0;
    while (moved && guard++ < 50) {
      moved = false;
      const prev = el.previousElementSibling, next = el.nextElementSibling;
      if (prev && prev.matches(".widget[data-w]") && before(prev.getBoundingClientRect())) { el.parentNode.insertBefore(el, prev); moved = true; continue; }
      if (next && next.matches(".widget[data-w]") && !before(next.getBoundingClientRect())) { el.parentNode.insertBefore(next, el); moved = true; }
    }
    el.style.transform = "none";
    const r0 = el.getBoundingClientRect();
    press.shift = y - press.grab - r0.top;
    press.shiftX = el.classList.contains("half") ? x - press.grabX - r0.left : 0;
    el.style.transform = `translate(${press.shiftX}px, ${press.shift}px) scale(1.03)`;
    scheduleTones();
  }
  function pressEnd() {
    if (!press) return;
    clearTimeout(press.timer);
    clearInterval(autoScroll);
    if (press.dragging) {
      const { el } = press;
      el.classList.remove("dragging");
      el.style.transform = "";
      document.body.classList.remove("reordering");
      setWidgets($$("#widgets .widget[data-w]").map((w) => w.dataset.w), true);
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 250);
      renderHome();
      toast("블럭 순서를 바꿨어요");
    }
    press = null;
  }
  const widgetAt = (target) => {
    const w = target.closest && target.closest("#widgets .widget[data-w]");
    return w && !target.closest("input, textarea, select") ? w : null;
  };

  // 터치
  const widgetsEl = $("#widgets");
  widgetsEl.addEventListener("touchstart", (e) => {
    const w = widgetAt(e.target);
    if (w && e.touches.length === 1) pressStart(w, e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (!press) return;
    const t = e.touches[0];
    if (press.dragging) { e.preventDefault(); dragTo(t.clientY, t.clientX); }
    else if (Math.hypot(t.clientX - press.x0, t.clientY - press.y0) > 10) pressCancel(); // 스크롤하려는 것
  }, { passive: false });
  document.addEventListener("touchend", pressEnd);

  // 블럭이 한 화면에 다 들어가면 홈 화면이 끌려 움직이지 않게 (CSS를 지원하지 않는 옛 iOS용)
  document.addEventListener("touchmove", (e) => {
    if (press && press.dragging) return;
    if (!$("#page").classList.contains("hidden") || !$("#modal").classList.contains("hidden")) return;
    if (e.target.closest && e.target.closest(".page-body, .modal-card, .viewer, textarea, select")) return;
    if (document.documentElement.scrollHeight <= innerHeight + 1 && e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener("touchcancel", pressEnd);

  // 마우스 (PC)
  widgetsEl.addEventListener("mousedown", (e) => {
    const w = widgetAt(e.target);
    if (w && e.button === 0) pressStart(w, e.clientX, e.clientY);
  });
  document.addEventListener("mousemove", (e) => {
    if (!press) return;
    if (press.dragging) { e.preventDefault(); dragTo(e.clientY, e.clientX); }
    else if (Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > 10) pressCancel();
  });
  document.addEventListener("mouseup", pressEnd);

  // 꾹 누른 뒤 손을 떼면 생기는 클릭은 무시 (블럭이 열리지 않게)
  document.addEventListener("click", (e) => {
    if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; }
  }, true);
  widgetsEl.addEventListener("contextmenu", (e) => { if (widgetAt(e.target)) e.preventDefault(); });

  $("#addBtn").addEventListener("click", () => openPage("gallery"));
  $("#gearBtn").addEventListener("click", () => openPage("settings"));
  $("#bellBtn").addEventListener("click", () => {
    openPage("notifications");
    local.lastSeen = Date.now(); saveLocal(); renderHome();
  });

  $("#viewerClose").addEventListener("click", closeViewer);
  $("#viewerDel").addEventListener("click", async () => {
    const p = state.photos.find((x) => x.id === viewing);
    const isVid = p && p.kind === "video";
    if (!(await ask(isVid ? "이 영상을 지울까요?" : "이 사진을 지울까요?", "삭제"))) return;
    closeViewer();
    await store.remove("photos", viewing);
    if (isVid && shared() && !session.artifact) (await sync()).deleteMedia(session.roomId, p.id, p.chunks).catch(() => {});
  });

  // 설정 폼
  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "profileForm") return;
    e.preventDefault();
    const f = new FormData(e.target);
    document.activeElement?.blur();
    await store.setProfile({
      ...state.profile,
      title: (f.get("title") || "").trim(),
      [role()]: f.get("me").trim(),
      [other()]: f.get("you").trim(),
      start: f.get("start"),
      dayOne: f.get("dayOne") === "on",
    });
    toast("저장했어요.");
  });
  // 캘린더를 옆으로 밀면 이전/다음 달
  let calSwipe = null;
  $("#pageBody").addEventListener("touchstart", (e) => {
    if (!e.target.closest("#cal2") || e.touches.length !== 1 || e.touches[0].clientX <= 32) return;
    calSwipe = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  $("#pageBody").addEventListener("touchend", (e) => {
    if (!calSwipe) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - calSwipe.x, dy = t.clientY - calSwipe.y;
    calSwipe = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && ui.calMonth) {
      ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + (dx < 0 ? 1 : -1), 1);
      renderPage();
    }
  }, { passive: true });

  document.addEventListener("change", (e) => {
    if (e.target.id !== "calPhotoToggle") return;
    local.calPhotos = e.target.checked; saveLocal(); renderPage();
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "glassAlpha") {
      local.glass.alpha = (100 - +e.target.value) / 100;
      $("#glassAlphaVal").textContent = `${e.target.value}%`;
    } else if (e.target.id === "glassBlur") {
      local.glass.blur = +e.target.value;
      $("#glassBlurVal").textContent = e.target.value;
    } else return;
    applyGlass(); saveLocal();
  });
  document.addEventListener("change", async (e) => {
    if (e.target.id !== "importInput") return;
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (shared()) { toast("공유 중에는 가져오기를 할 수 없어요."); return; }
    try {
      const data = JSON.parse(await file.text());
      if (!data.profile) throw new Error();
      localStorage.setItem(KEY, JSON.stringify(data));
      location.reload();
    } catch {
      toast("올바른 백업 파일이 아니에요.");
    }
  });

  // =========================================================
  // 시작 화면
  // =========================================================
  function busy(form, on) { $$("button, input", form).forEach((el) => (el.disabled = on)); }

  $("#setupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const profile = { title: (f.get("title") || "").trim(), p1: f.get("me").trim(), p2: f.get("you").trim(), start: f.get("start"), dayOne: true };
    if (artifactBackend) {
      busy(e.target, true);
      $("#setupMsg").textContent = "우리 공간을 만드는 중…";
      try {
        session = await artifactBackend.createRoom(profile);
        enterShared(session.role, { profile, moods: {}, members: [1] });
      } catch (err) {
        console.error(err);
        if (err && err.code === "exists") { busy(e.target, false); startInArtifact(); return; }
        $("#setupMsg").textContent = "저장하지 못했어요. 이 링크의 편집 권한이 있는지 확인해주세요.";
      } finally { busy(e.target, false); }
      return;
    }
    if (!SHARE_ENABLED) { state.profile = profile; save(); boot(); return; }
    busy(e.target, true);
    $("#setupMsg").textContent = "우리 공간을 만드는 중…";
    try {
      const s = await sync();
      session = await s.createRoom(profile);
      saveSession(); memberCount = 1;
      state.profile = profile; save(); boot();
    } catch (err) {
      console.error(err);
      $("#setupMsg").textContent = "연결에 실패했어요. 인터넷 연결을 확인해주세요.";
    } finally {
      busy(e.target, false);
    }
  });

  $("#joinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    busy(e.target, true);
    $("#setupMsg").textContent = "연결하는 중…";
    try {
      const s = await sync();
      const r = await s.joinRoom(e.target.code.value);
      session = { roomId: r.roomId, role: r.role };
      saveSession();
      state = defaults();
      state.profile = { p1: "", p2: "", start: todayStr(), dayOne: true }; // 구독으로 곧 채워짐
      save(); boot();
      toast("연결됐어요! 💕");
    } catch (err) {
      console.error(err);
      $("#setupMsg").textContent = err.message || "연결에 실패했어요.";
    } finally {
      busy(e.target, false);
    }
  });

  // =========================================================
  // 렌더 / 부팅
  // =========================================================
  function render() {
    applyTitle();
    if (!state.profile) return;
    renderHome();
    renderPage(false);
  }

  // ---- 초대 링크 (?invite=코드) ----
  const inviteURL = (code) => `${location.origin}${location.pathname}?invite=${encodeURIComponent(code)}` +
    (state.profile && state.profile.title ? `&n=${encodeURIComponent(state.profile.title)}` : "");
  function pendingInvite() {
    try {
      const c = new URLSearchParams(location.search).get("invite");
      return c && /^[A-Za-z0-9]{6}$/.test(c) ? c.toUpperCase() : null;
    } catch { return null; }
  }
  function clearInvite() {
    try { if (location.search) history.replaceState(null, "", location.pathname + location.hash); } catch { /* 무시 */ }
  }
  const IN_KAKAO = /KAKAOTALK/i.test(navigator.userAgent || "");

  const GOOGLE_G = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 2.9-2.2 5.4-4.7 7.1l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.5z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>`;

  function accountRowHTML() {
    const u = syncMod && syncMod.currentUser ? syncMod.currentUser() : null;
    if (u && !u.isAnonymous) return `<div class="account-row">${GOOGLE_G}<span class="grow">구글 계정으로 로그인됨<div class="muted small">${esc(u.email)}</div></span></div>`;
    return `<div class="account-row"><span class="grow">로그인 없이 사용 중<div class="muted small">폰을 바꾸면 다시 초대를 받아야 해요. 구글 계정을 연결해 두면 로그인만 하면 돼요.</div></span></div>
      <button class="btn google-btn" data-action="link-google">${GOOGLE_G} 구글 계정 연결하기</button>`;
  }

  function setupStage(stage) {
    // stage: "auth" 로그인 고르기 / "form" 새로 만들기·코드 입력 / "busy" 확인 중
    $("#authBox").classList.toggle("hidden", stage !== "auth");
    $("#setupForm").classList.toggle("hidden", stage !== "form");
    $("#joinBox").classList.toggle("hidden", stage !== "form");
    $("#setupLead").textContent = stage === "auth" && pendingInvite()
      ? "둘만의 공간에 초대받았어요 💌 로그인하면 바로 연결돼요."
      : stage === "form" && !pendingInvite() ? "우리만의 공간을 만들어볼까요?" : $("#setupLead").dataset.def;
    $("#kakaoNote").classList.toggle("hidden", !(stage === "auth" && IN_KAKAO));
  }

  // Firebase 모드 첫 화면: 로그인 → 내 공간 찾기 → (초대 링크면) 바로 참여 → 아니면 새로 만들기
  async function firebaseStart() {
    setupStage("busy");
    $("#setupMsg").textContent = "불러오는 중…";
    let s;
    try { s = await sync(); } catch (e) { console.error(e); setupStage("form"); $("#setupMsg").textContent = "서버에 연결하지 못했어요. 인터넷 연결을 확인해주세요."; return; }
    if (!s.currentUser()) { $("#setupMsg").textContent = ""; setupStage("auth"); return; }
    await afterSignIn();
  }

  async function afterSignIn() {
    const s = await sync();
    setupStage("busy");
    $("#setupMsg").textContent = "내 공간을 찾는 중…";
    const mine = await s.myRoom();
    if (mine) { clearInvite(); return enterFirebase(mine); }
    const code = pendingInvite();
    if (code) {
      $("#setupMsg").textContent = "초대받은 공간에 연결하는 중…";
      try {
        const r = await s.joinRoom(code);
        clearInvite();
        toast("연결됐어요! 💕");
        return enterFirebase(r);
      } catch (err) {
        setupStage("form");
        $("#joinForm").code.value = code;
        $("#setupMsg").textContent = err.friendly ? err.message : "연결에 실패했어요.";
        return;
      }
    }
    $("#setupMsg").textContent = "";
    setupStage("form");
  }

  function enterFirebase(r) {
    session = { roomId: r.roomId, role: r.role, ...(r.code ? { code: r.code } : {}) };
    saveSession();
    state = defaults();
    state.profile = { p1: "", p2: "", start: todayStr(), dayOne: true }; // 구독으로 곧 채워짐
    save(); boot();
  }

  $("#googleBtn").addEventListener("click", async () => {
    if (IN_KAKAO) { toast("카카오톡 안에서는 구글 로그인이 안 돼요. '다른 브라우저로 열기'를 눌러주세요"); return; }
    $("#googleBtn").disabled = true;
    try {
      const s = await sync();
      await s.signInGoogle();
      await afterSignIn();
    } catch (err) {
      $("#setupMsg").textContent = err.friendly ? err.message : "구글 로그인에 실패했어요.";
    } finally { $("#googleBtn").disabled = false; }
  });
  $("#anonBtn").addEventListener("click", async () => {
    try { await (await sync()).signInAnon(); await afterSignIn(); }
    catch (err) { console.error(err); $("#setupMsg").textContent = "연결에 실패했어요. 인터넷 연결을 확인해주세요."; }
  });
  $("#openExternal").addEventListener("click", () => {
    // 카카오톡 인앱 브라우저 → 폰 기본 브라우저로 열기
    location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.href);
  });

  // ---- 앱 이름 (처음 만들 때 정하고, 설정에서 바꿀 수 있음) ----
  function invitedTitle() {
    try { const n = new URLSearchParams(location.search).get("n"); return n ? n.slice(0, 16) : ""; } catch { return ""; }
  }
  function appTitle() {
    return (state.profile && state.profile.title) || local.title || invitedTitle() || DEFAULT_TITLE;
  }
  // ---- 홈 화면 아이콘 (둘이 같은 사진, 설정에서 바꿈) ----
  function appIcon() {
    // 공유된 값이 있으면(비워둔 것 포함) 그걸 따르고, 아직 모를 때만 이 기기에 저장해둔 값
    const ic = state.profile && state.profile.icon !== undefined ? state.profile.icon : local.icon || "";
    return safeImg(ic);
  }
  let lastIcon = null;
  function applyIcon() {
    const ic = appIcon();
    if (state.profile && (state.profile.icon || "") !== (local.icon || "")) { local.icon = state.profile.icon || ""; saveLocal(); }
    if (ic === lastIcon) return false;
    lastIcon = ic;
    $("#appleIcon").setAttribute("href", ic || "icon-180.png");
    $("#favIcon").setAttribute("href", ic || "favicon.png");
    return true;
  }
  // 사진 → 가운데를 정사각형으로 잘라 아이콘 크기로
  function makeIcon(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const c = document.createElement("canvas"); c.width = c.height = 512;
        c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 512, 512);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  let manifestURL = null;
  function applyTitle() {
    const iconChanged = applyIcon();
    const t = appTitle();
    if (state.profile && state.profile.title !== undefined && local.title !== state.profile.title) {
      local.title = state.profile.title; saveLocal(); // 다음에 열 때 로그인 화면에도 이 이름이 보이도록
    }
    if (document.title === t && !iconChanged) return;
    document.title = t;
    $("#appName").textContent = t;
    const apple = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (apple) apple.setAttribute("content", t);
    // 홈 화면에 추가할 때 이름 (안드로이드 크롬)
    try {
      const link = document.querySelector('link[rel="manifest"]');
      if (link && location.protocol.startsWith("http")) {
        const ic = appIcon();
        const icons = ic ? [{ src: ic, sizes: "512x512", type: ic.startsWith("data:image/png") ? "image/png" : "image/jpeg" }]
          : [{ src: new URL("icon-192.png", location.href).href, sizes: "192x192", type: "image/png" }, { src: new URL("icon-512.png", location.href).href, sizes: "512x512", type: "image/png" }];
        const m = { name: t, short_name: t.slice(0, 12), start_url: location.origin + location.pathname, display: "standalone", background_color: "#dbe7f7", theme_color: "#7ea6e0", lang: "ko", icons };
        if (manifestURL) URL.revokeObjectURL(manifestURL);
        manifestURL = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: "application/manifest+json" }));
        link.setAttribute("href", manifestURL);
      }
    } catch { /* 지원 안 하는 브라우저 */ }
  }

  // ---- 왼쪽 위 배포 시각 (배포할 때 version.json 에 기록됨) ----
  async function showDeployInfo() {
    if (!location.protocol.startsWith("http")) return;
    try {
      const res = await fetch("version.json", { cache: "no-store" });
      if (!res.ok) return;
      const { deployedAt } = await res.json();
      const d = new Date(deployedAt);
      if (isNaN(d)) return;
      const el = $("#deployInfo");
      el.textContent = `업데이트 ${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      el.title = `마지막 업데이트: ${d.toLocaleString("ko-KR")}`;
      el.classList.remove("hidden");
    } catch { /* 기록이 없으면 표시 안 함 */ }
  }

  function boot() {
    applyTitle();
    applyBg();
    const ready = !!state.profile;
    $("#loading").classList.add("hidden");
    $("#artifactJoin").classList.add("hidden");
    $("#setupForm").classList.remove("hidden");
    $("#setup").classList.toggle("hidden", ready);
    $("#app").classList.toggle("hidden", !ready);
    $("#joinBox").classList.toggle("hidden", !SHARE_ENABLED || !!artifactBackend);
    $("#authBox").classList.add("hidden");
    $("#kakaoNote").classList.add("hidden");
    $("#setupMsg").textContent = "";
    setBadge(null);
    if (ready) {
      if (shared()) connect();
      if (pendingInvite()) clearInvite(); // 이미 연결된 기기에서 초대 링크를 연 경우
      render();
    } else {
      $("#setupForm").start.value = todayStr();
      if (SHARE_ENABLED && !artifactBackend) firebaseStart(); // 구글 로그인 / 초대 링크
    }
  }

  // ---------------------------------------------------------
  // claude.ai 링크로 열렸는지 확인하고, 그렇다면 둘이 함께 쓰는 공간으로 연결
  // ---------------------------------------------------------
  function enterShared(r, room) {
    const theme = state;
    state = Object.assign(defaults(), { profile: room.profile, moods: room.moods || {} });
    // 공유 데이터가 오기 전까지는 이 기기에 있던 기록을 잠깐 보여줌
    if (r === "p1" && theme.profile) for (const c of COLLS) state[c] = theme[c] || [];
    session = { roomId: "artifact", role: r, artifact: true };
    memberCount = Array.isArray(room.members) ? room.members.length : Object.values(room.members || {}).filter(Boolean).length;
    save(); boot();
  }

  function showSetupMessage(html) {
    $("#loading").classList.add("hidden");
    $("#app").classList.add("hidden");
    $("#setup").classList.remove("hidden");
    $("#setupForm").classList.add("hidden");
    $("#joinBox").classList.add("hidden");
    $("#setupMsg").textContent = "";
    const box = $("#artifactJoin");
    box.innerHTML = html;
    box.classList.remove("hidden");
  }

  function showJoin(room, canWrite) {
    const members = room.members || {};
    const p = room.profile || {};
    if (canWrite === false) {
      showSetupMessage(`<p><b>${esc(p.p1 || "")}</b>${p.p1 ? "님의 " : ""}공간을 보기 권한으로 열었어요.</p>
        <p class="muted small">함께 기록하려면 공유한 사람에게 <b>편집자(Editor)</b>로 다시 초대해 달라고 해주세요.</p>`);
      return;
    }
    const free = ["p1", "p2"].filter((r) => !members[r]);
    const choices = free.length ? free : ["p1", "p2"];
    showSetupMessage(`<p style="margin:0 0 6px"><b>${esc(p.p1 || "")} ♥ ${esc(p.p2 || "")}</b></p>
      <p class="muted small" style="margin:0 0 16px">${free.length ? "둘만의 공간에 초대받았어요. 아래 버튼을 눌러 참여하세요." : "누구인지 골라주세요. (새 계정으로 다시 들어온 경우)"}</p>
      <div class="stack">${choices.map((r) => `<button class="btn primary" data-join-role="${r}">${esc(p[r] || "")}(으)로 참여하기</button>`).join("")}</div>`);
    $$("#artifactJoin [data-join-role]").forEach((b) => b.addEventListener("click", async () => {
      $$("#artifactJoin button").forEach((x) => (x.disabled = true));
      try {
        const sess = await artifactBackend.claim(b.dataset.joinRole);
        enterShared(sess.role, room);
        toast("연결됐어요! 💕");
      } catch (err) {
        console.error(err);
        $$("#artifactJoin button").forEach((x) => (x.disabled = false));
        toast("참여하지 못했어요. 편집자 권한으로 초대받았는지 확인해주세요.");
      }
    }));
  }

  async function startInArtifact() {
    $("#setup").classList.add("hidden");
    $("#app").classList.add("hidden");
    $("#loading").classList.remove("hidden");
    applyBg();
    const db = await withTimeout(window.claude.use("db"), 10000);
    const user = db ? await withTimeout(window.claude.use("user"), 10000) : null;
    const uid = user ? await withTimeout(user.id(), 10000) : null;
    if (!db || !uid) { boot(); return; } // 공유 저장소를 쓸 수 없으면 이 기기에만 저장
    artifactBackend = makeArtifactBackend(db, uid);
    const canWrite = await withTimeout(user.can ? user.can("data.write") : null, 5000);
    const snap = await withTimeout(db.doc(SPACE).get(), 10000);
    if (!snap) { artifactBackend = null; boot(); toast("공유 공간에 연결하지 못했어요. 지금은 이 기기에만 저장돼요."); return; }
    if (snap.exists) {
      const room = snap.data();
      const members = room.members || {};
      const mine = ["p1", "p2"].find((r) => members[r] === uid);
      if (mine) return enterShared(mine, room);
      return showJoin(room, canWrite);
    }
    if (canWrite === false) {
      showSetupMessage(`<p>아직 만들어진 공간이 없어요.</p><p class="muted small">이 링크를 만든 사람이 먼저 열어야 해요. 함께 쓰려면 <b>편집자(Editor)</b>로 초대받아야 해요.</p>`);
      return;
    }
    if (state.profile) {
      // 이 기기에서 쓰던 기록으로 둘만의 공간을 만듦
      $("#loadingMsg").textContent = "기록을 함께 쓰는 공간으로 옮기는 중…";
      try {
        session = await artifactBackend.createRoom(state.profile, state);
        enterShared("p1", { profile: state.profile, moods: state.moods, members: [uid] });
        toast("이제 이 링크에서 둘이 함께 쓸 수 있어요");
      } catch (err) {
        console.error(err);
        if (err && err.code === "exists") return startInArtifact(); // 그새 만들어졌으면 다시 확인
        artifactBackend = null; boot();
        toast("공유 공간을 만들지 못했어요. 지금은 이 기기에만 저장돼요.");
      }
      return;
    }
    boot(); // 처음이면 이름/날짜 입력 → 저장하면 공유 공간이 만들어짐
  }

  if (window.claude && typeof window.claude.use === "function") startInArtifact();
  else boot();
  bgLoaded.then(() => { applyBg(); if (state.profile) render(); });
  showDeployInfo();
})();
