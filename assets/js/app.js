/* 解剖批注 · 系统解剖学 — app.js
   以课件彩标为核心的 SPA：今日 / 冲刺 / 学习 / 课件 / 重点 / 自测 / 题库 / 图谱 / 设置
   无依赖，所有数据来自 window.COURSE 与 window.ANAT。 */
(function () {
  'use strict';

  var rootEl = document.documentElement;
  rootEl.classList.add('js');
  var C = window.COURSE || { meta: {}, chapters: [] };
  var A = window.ANAT || {};
  var CH = C.chapters || [];
  var IMAGES = A.images || [];
  var META = C.meta || {};
  var SM = window.SLIDE_META || { chapters: {}, total: 0 };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- icons ---------------- */
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
    learn: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
    focus: '<path d="m9 11-6 6v3h4l6-6"/><path d="m14 6 4 4"/><path d="M11 8l6-5 4 4-5 6z"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    bank: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    atlas: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h9M17 18h3"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
    more: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    flame: '<path d="M12 22c4 0 7-3 7-7 0-3-2-5.5-4-8-1 2-2 3-3 3.5C12 8 11 5 9 2c-.5 4-4 7-4 12 0 4.5 3 8 7 8z"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    download: '<path d="M12 3v12M7 11l5 5 5-5M4 20h16"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    slides: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8M12 16v5M7 9h10M7 12h6"/>',
    sprint: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  function icon(name, size) {
    size = size || 18;
    return '<svg class="ico" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- preferences & state ---------------- */
  var STORE_KEY = 'anat-notes-v2';
  var DEFAULT_STATE = {
    theme: 'light', sound: true, speech: true, motion: true, goal: 12, ttsRate: 1,
    slides: {}, points: {}, bookmarks: {},
    quiz: { attempts: 0, best: 0 },
    today: { date: '', count: 0 },
    streak: { days: 0, last: '' },
    lastChapter: '', lastPages: {},
    examDate: '2026-12-24',
    sprint: { date: '', ids: [], i: 0, got: 0, missed: [], scope: 'hl' }
  };
  function defaultState() { return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
  function loadState() {
    var d = defaultState(), raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    if (raw && typeof raw === 'object') {
      Object.keys(d).forEach(function (k) {
        if (raw[k] === undefined || raw[k] === null) return;
        if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) {
          if (typeof raw[k] === 'object' && !Array.isArray(raw[k])) d[k] = Object.assign({}, d[k], raw[k]);
        } else if (typeof d[k] === typeof raw[k]) {
          d[k] = raw[k];
        }
      });
    }
    if (d.theme !== 'dark') d.theme = 'light';
    if (typeof d.goal !== 'number' || d.goal < 1) d.goal = 12;
    if (typeof d.ttsRate !== 'number' || d.ttsRate < 0.5) d.ttsRate = 1;
    if (!d.lastPages || typeof d.lastPages !== 'object' || Array.isArray(d.lastPages)) d.lastPages = {};
    if (typeof d.examDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.examDate)) d.examDate = '2026-12-24';
    if (!d.sprint || typeof d.sprint !== 'object' || Array.isArray(d.sprint)) d.sprint = { date: '', ids: [], i: 0, got: 0, missed: [], scope: 'hl' };
    var spd = { date: '', ids: [], i: 0, got: 0, missed: [], scope: 'hl' };
    Object.keys(spd).forEach(function (k) { if (d.sprint[k] === undefined || d.sprint[k] === null) d.sprint[k] = spd[k]; });
    if (!Array.isArray(d.sprint.ids)) d.sprint.ids = [];
    if (!Array.isArray(d.sprint.missed)) d.sprint.missed = [];
    d.sprint.i = Math.max(0, parseInt(d.sprint.i, 10) || 0);
    d.sprint.got = Math.max(0, parseInt(d.sprint.got, 10) || 0);
    d.sprint.scope = d.sprint.scope === 'all' ? 'all' : 'hl';
    if (typeof d.sprint.date !== 'string') d.sprint.date = '';
    return d;
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* 无痕模式等 */ }
  }
  var S = loadState();
  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function applyPrefs() {
    rootEl.setAttribute('data-theme', S.theme === 'dark' ? 'dark' : 'light');
    if (S.motion) rootEl.removeAttribute('data-motion'); else rootEl.setAttribute('data-motion', 'off');
    var mt = document.getElementById('meta-theme');
    if (mt) mt.setAttribute('content', S.theme === 'dark' ? '#12161B' : '#F4EFE6');
  }

  /* ---------------- dates / progress ---------------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function yesterdayStr() { var d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); }
  function dateLabel() {
    var d = new Date(), wd = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 · 周' + wd;
  }
  function ensureToday() {
    var t = dayStr();
    if (!S.today || S.today.date !== t) { S.today = { date: t, count: 0 }; return true; }
    return false;
  }
  function refreshStreak() {
    if (S.streak.last && S.streak.last !== dayStr() && S.streak.last !== yesterdayStr()) S.streak.days = 0;
  }
  function bumpToday() {
    ensureToday();
    S.today.count++;
    if (S.streak.last !== S.today.date) {
      S.streak.days = (S.streak.last === yesterdayStr()) ? (S.streak.days || 0) + 1 : 1;
      S.streak.last = S.today.date;
    }
    save();
    refreshChromeCounts();
    if (S.today.count === S.goal) {
      sfx('complete');
      confetti(60);
      toast('今日目标达成，红笔又进账了');
    }
  }
  function refreshChromeCounts() {
    $$('[data-today-count]').forEach(function (el) { el.textContent = S.today.count; });
    $$('[data-goal-num]').forEach(function (el) { el.textContent = S.goal; });
    $$('[data-goal-text]').forEach(function (el) { el.textContent = S.today.count + ' / ' + S.goal; });
    var pct = Math.min(100, Math.round(S.today.count / Math.max(1, S.goal) * 100));
    $$('[data-goal-fill]').forEach(function (el) { el.style.width = pct + '%'; });
    $$('[data-streak-days]').forEach(function (el) { el.textContent = S.streak.days; });
  }

  /* ---------------- data derived ---------------- */
  var CHMAP = {};
  CH.forEach(function (ch) { CHMAP[ch.id] = ch; });
  var CH_COLORS = {
    'lower-limb': '#9C6B3F', 'myology': '#8D5A4A', 'digestive': '#A8562F', 'respiratory': '#4B7C74',
    'female-repro': '#9C5B76', 'circulation': '#A83A2F', 'sense-organs': '#8A6D3B', 'nervous-intro': '#4A5570',
    'spinal-cord': '#56688F', 'brainstem': '#3F6B8E', 'cerebellum': '#6D5B8C', 'spinal-nerves': '#3F7A6B',
    'cranial-nerves': '#7A5A9C', 'autonomic': '#8A6D3B'
  };
  function chapterColor(id) { return CH_COLORS[id] || '#A83A2F'; }
  function chapterIndex(id) { for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return i; return -1; }
  function slideSrc(chId, n) { return 'assets/slides/' + chId + '/' + n + '.webp'; }
  function slideThumb(chId, n) { return 'assets/slides/thumbs/' + chId + '/' + n + '.webp'; }
  function deckInfo(chId) { return (SM.chapters && SM.chapters[chId]) || null; }
  function deckCount(ch) { var m = deckInfo(ch.id); return (m && m.count) || (ch.pages || []).length; }
  function findPage(ch, n) { var a = ch.pages || []; for (var i = 0; i < a.length; i++) if (a[i].n === n) return a[i]; return null; }
  function isMastered(chId, n) { return !!S.slides[chId + '#' + n]; }
  function pageLevel(pg) {
    var c = false, k = false;
    (pg.p || []).forEach(function (pa) { if (paraHas(pa, 'core')) c = true; else if (paraHas(pa, 'key')) k = true; });
    return c ? 'core' : (k ? 'key' : '');
  }
  function dayNo(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000); }
  function parseDayStr(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; }
  function examInfo() {
    var now = new Date(), ex = parseDayStr(S.examDate) || parseDayStr('2026-12-24');
    var days = dayNo(ex.y, ex.m, ex.d) - dayNo(now.getFullYear(), now.getMonth() + 1, now.getDate());
    return { date: S.examDate, y: ex.y, m: ex.m, d: ex.d, days: days, label: ex.m + ' 月 ' + ex.d + ' 日' };
  }
  function daysLeftForPlan() { return Math.max(1, examInfo().days); }
  function slidesOf(ch) { return (ch.pages || []).slice(); }
  function paraHas(para, lv) { return (para.runs || []).some(function (r) { return r.lv === lv; }); }
  function paraText(para) { return (para.runs || []).map(function (r) { return r.t || ''; }).join(''); }
  function paraRunsHtml(runs) {
    var out = '';
    (runs || []).forEach(function (r) {
      var t = esc(r.t);
      if (r.lv === 'core' || r.lv === 'key') out += '<mark class="hl hl-' + r.lv + '">' + t + '</mark>';
      else out += t;
    });
    return out;
  }
  function chapterStats(ch) {
    var slides = slidesOf(ch), done = 0;
    slides.forEach(function (pg) { if (S.slides[ch.id + '#' + pg.n]) done++; });
    var total = slides.length;
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function ptCount(ch, lv) { return CH_POINTS[ch.id].filter(function (pt) { return pt.lv === lv; }).length; }
  function overallProgress() {
    var ms = 0, mp = 0;
    CH.forEach(function (ch) { ms += chapterStats(ch).done; });
    POINTS.forEach(function (pt) { if (S.points[pt.id]) mp++; });
    return { masteredSlides: ms, masteredPoints: mp, pct: STATS.slides ? Math.round(ms / STATS.slides * 100) : 0 };
  }
  function bookmarkCount() { return POINTS.filter(function (pt) { return S.bookmarks[pt.id]; }).length; }
  function titleOf(ch, pg) {
    var t = (pg && pg.t) || '';
    if (!t || /@|^\d{4}[.\/-]\d/.test(t) || t.length > 34) return ch.name + ' · P' + pg.n;
    return t;
  }
  function legacyName(id) { var arr = A.chapters || []; for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i].name; return id || '其他'; }
  function bankTotalAll() { return (A.mcq || []).length + (A.fill || []).length + (A.qa || []).length + (A.terms || []).length; }

  var CH_POINTS = {}, POINTS = [], POINT_BY_ID = {}, QITEMS = [];
  var STATS = { chapters: CH.length, pages: 0, slides: 0, annotated: 0, core: 0, key: 0 };
  CH.forEach(function (ch) {
    CH_POINTS[ch.id] = [];
    (ch.pages || []).forEach(function (pg) {
      STATS.pages++; STATS.slides++;
      if (pg.p && pg.p.length) STATS.annotated++;
      (pg.p || []).forEach(function (para, pi) {
        var hasCore = paraHas(para, 'core'), hasKey = paraHas(para, 'key');
        if (hasCore || hasKey) {
          var pt = {
            id: ch.id + '@' + pg.n + '@' + pi, ch: ch.id, chName: ch.name, page: pg.n,
            title: titleOf(ch, pg), para: pi, lv: hasCore ? 'core' : 'key',
            runs: para.runs || [], text: paraText(para)
          };
          CH_POINTS[ch.id].push(pt); POINTS.push(pt); POINT_BY_ID[pt.id] = pt;
          if (hasCore) STATS.core++; else STATS.key++;
        }
        /* 挖空题：合并相邻同色 run，保留位置并去掉答案两侧标点 */
        var merge = [];
        (para.runs || []).forEach(function (r) {
          if (!r.t) return;
          var lv = r.lv === 'core' ? 'core' : (r.lv === 'key' ? 'key' : 'normal');
          var last = merge[merge.length - 1];
          if (last && last.lv === lv) last.t += r.t; else merge.push({ t: r.t, lv: lv });
        });
        var plain = '', segs = [];
        merge.forEach(function (m) {
          if (m.lv === 'normal') plain += m.t;
          else { var s = plain.length; plain += m.t; segs.push({ start: s, end: plain.length, lv: m.lv, raw: m.t }); }
        });
        segs.forEach(function (sg) {
          var raw = sg.raw, pre = '', post = '', a = raw;
          while (a && /^[\s，。；：、,.;:!?！？（）()【】\[\]“”"'《》]/.test(a)) { pre += a[0]; a = a.slice(1); }
          while (a && /[\s，。；：、,.;:!?！？（）()【】\[\]“”"'《》]$/.test(a)) { post = a[a.length - 1] + post; a = a.slice(0, -1); }
          if (!a || a.length > 40 || !/[A-Za-z0-9\u4e00-\u9fa5]/.test(a)) return;
          var before = plain.slice(0, sg.start) + pre;
          var after = post + plain.slice(sg.end);
          if (before.length > 110) before = '…' + before.slice(-110);
          if (after.length > 90) after = after.slice(0, 90) + '…';
          QITEMS.push({
            id: ch.id + '|' + pg.n + '|' + pi + '|' + sg.start + '|' + a, ch: ch.id, chName: ch.name,
            page: pg.n, title: titleOf(ch, pg), para: pi, lv: sg.lv, answer: a,
            before: before, after: after, text: plain, runs: para.runs || []
          });
        });
      });
    });
  });

  /* ---------------- sound (WebAudio synth) ---------------- */
  var actx = null;
  function audio() {
    if (!S.sound) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function beep(freq, start, dur, type, vol, slideTo) {
    var ctx = audio(); if (!ctx) return;
    try {
      var t0 = ctx.currentTime + start;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.04);
    } catch (e) { /* ignore */ }
  }
  function sfx(kind) {
    if (!S.sound) return;
    if (kind === 'click') beep(520, 0, 0.045, 'sine', 0.032);
    else if (kind === 'flip') beep(330, 0, 0.08, 'triangle', 0.04, 220);
    else if (kind === 'soft') beep(620, 0, 0.05, 'sine', 0.025);
    else if (kind === 'toggle') beep(440, 0, 0.06, 'triangle', 0.04, 660);
    else if (kind === 'reveal') beep(780, 0, 0.09, 'sine', 0.045, 1040);
    else if (kind === 'correct') { beep(660, 0, 0.1, 'sine', 0.055); beep(880, 0.09, 0.16, 'sine', 0.05); }
    else if (kind === 'wrong') beep(190, 0, 0.16, 'sawtooth', 0.032, 120);
    else if (kind === 'complete') [523, 659, 784, 1047].forEach(function (f, i) { beep(f, i * 0.11, 0.22, 'sine', 0.05); });
  }

  /* ---------------- speech ---------------- */
  var speakingBtn = null;
  function stopSpeak() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    if (speakingBtn) {
      speakingBtn.classList.remove('on');
      var old = speakingBtn.getAttribute('data-label');
      if (old) speakingBtn.innerHTML = old;
      speakingBtn = null;
    }
  }
  function toggleSpeak(btn, text) {
    if (!('speechSynthesis' in window)) { toast('当前浏览器不支持朗读'); return; }
    if (speakingBtn === btn) { stopSpeak(); return; }
    stopSpeak();
    if (!S.speech) { toast('朗读已关闭，可在设置里打开'); return; }
    if (!text) { toast('没有可朗读的内容'); return; }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; u.rate = Math.max(0.6, Math.min(1.6, S.ttsRate || 1)); u.pitch = 1;
    if (!btn.getAttribute('data-label')) btn.setAttribute('data-label', btn.innerHTML);
    btn.classList.add('on'); btn.innerHTML = icon('stop', 15) + '停止';
    speakingBtn = btn;
    var done = function () {
      if (speakingBtn === btn) {
        btn.classList.remove('on');
        var l = btn.getAttribute('data-label'); if (l) btn.innerHTML = l;
        speakingBtn = null;
      }
    };
    u.onend = done; u.onerror = done;
    try { window.speechSynthesis.speak(u); } catch (e) { done(); toast('朗读启动失败'); }
  }

  /* ---------------- modal / toast / confetti ---------------- */
  var lastFocus = null, modalOnClose = null, pendingConfirm = null, toastTimer = null;
  function openModal(inner, opts) {
    opts = opts || {};
    var m = $('#modal');
    lastFocus = document.activeElement;
    m.innerHTML = '<div class="modal-backdrop" data-action="close-modal"></div>' + inner;
    m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalOnClose = opts.onClose || null;
    var f = m.querySelector('.modal-close') || m.querySelector('button,a');
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  function closeModal() {
    var m = $('#modal');
    if (!m.classList.contains('open')) return;
    m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); m.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (modalOnClose) { var cb = modalOnClose; modalOnClose = null; cb(); }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  function openConfirm(title, text, label, fn) {
    pendingConfirm = fn;
    openModal('<div class="modal-card small"><button class="icon-btn modal-close" data-action="close-modal" aria-label="关闭">' + icon('x', 16) + '</button><div class="confirm-title">' + esc(title) + '</div><div class="confirm-text">' + esc(text) + '</div><div class="confirm-actions"><button class="btn btn-ghost btn-sm" data-action="close-modal">取消</button><button class="btn btn-danger btn-sm" data-action="confirm-yes">' + esc(label) + '</button></div></div>', { onClose: function () { pendingConfirm = null; } });
  }
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2100);
  }
  function confetti(count) {
    if (!S.motion || reducedMotion) return;
    var box = $('#confetti'); if (!box) return;
    var colors = ['#C23A2E', '#2C7A5B', '#B07A1E', '#2E5D9F', '#E9A23B', '#F4EFE6'];
    var out = '';
    for (var i = 0; i < (count || 36); i++) {
      var left = Math.random() * 100, delay = Math.random() * 0.35, dur = 1.6 + Math.random() * 1.5;
      var dx = (Math.random() * 2 - 1) * 180, rot = 360 + Math.random() * 720, size = 5 + Math.random() * 6;
      out += '<i style="left:' + left.toFixed(1) + '%;background:' + colors[i % colors.length] + ';width:' + size.toFixed(1) + 'px;height:' + (size * 1.6).toFixed(1) + 'px;animation-delay:' + delay.toFixed(2) + 's;animation-duration:' + dur.toFixed(2) + 's;--dx:' + dx.toFixed(0) + 'px;--rot:' + rot.toFixed(0) + 'deg"></i>';
    }
    box.innerHTML = out;
    clearTimeout(box._t);
    box._t = setTimeout(function () { box.innerHTML = ''; }, 3400);
  }
  function openMoreSheet() {
    openModal('<div class="modal-card sheet"><button class="icon-btn modal-close" data-action="close-modal" aria-label="关闭">' + icon('x', 16) + '</button><div class="sheet-title">更多</div>'
      + '<a class="sheet-item" href="#/focus">' + icon('focus', 18) + '重点<small>全站彩标速览与遮字回忆</small></a>'
      + '<a class="sheet-item" href="#/quiz">' + icon('quiz', 18) + '自测<small>从红笔彩标自动挖空</small></a>'
      + '<a class="sheet-item" href="#/bank">' + icon('bank', 18) + '题库<small>选择 · 填空 · 问答 · 名词</small></a>'
      + '<a class="sheet-item" href="#/atlas">' + icon('atlas', 18) + '图谱<small>解剖图与 3D 模型</small></a>'
      + '<a class="sheet-item" href="#/settings">' + icon('settings', 18) + '设置<small>偏好 · 考试日期 · 进度 · 导出</small></a></div>');
  }
  function deckModalBody(ch, n) {
    var pg = findPage(ch, n), total = deckCount(ch), lv = pg ? pageLevel(pg) : '';
    var paras = (pg && pg.p) || [];
    var body = paras.length ? paras.map(function (pa) {
      var cl = 'para norm';
      if (paraHas(pa, 'core')) cl = 'para has-core'; else if (paraHas(pa, 'key')) cl = 'para has-key';
      return '<p class="' + cl + '">' + paraRunsHtml(pa.runs) + '</p>';
    }).join('') : '<p class="deck-empty">这一页没有可提取的文字。看大图，对照课件把结构记下来。</p>';
    var tag = lv ? '<span class="tag ' + lv + '">' + (lv === 'core' ? '红笔重点' : '绿笔理解') + '</span>' : '<span class="tag plain">原文页</span>';
    return '<button class="icon-btn modal-close" data-action="close-modal" aria-label="关闭">' + icon('x', 16) + '</button>'
      + '<div class="deck-modal-grid"><div class="deck-modal-fig"><img class="deck-big" src="' + slideSrc(ch.id, n) + '" alt="' + esc(ch.name) + ' P' + n + '"></div>'
      + '<aside class="deck-modal-side"><div class="eyebrow">' + esc(ch.name) + ' · P.' + n + '</div><h3 class="deck-modal-title">' + esc(titleOf(ch, pg || { n: n, t: '' })) + '</h3>'
      + '<div class="deck-modal-tags">' + tag + (isMastered(ch.id, n) ? '<span class="tag done">' + icon('check', 12) + '已掌握</span>' : '') + '</div>'
      + '<div class="deck-modal-notes">' + body + '</div>'
      + '<div class="deck-modal-actions"><div class="modal-nav"><button class="btn btn-ghost btn-sm" data-action="deck-prev"' + (n <= 1 ? ' disabled' : '') + '>' + icon('arrowL', 15) + '上一页</button><span class="modal-count">' + n + ' / ' + total + '</span><button class="btn btn-ghost btn-sm" data-action="deck-next"' + (n >= total ? ' disabled' : '') + '>下一页' + icon('arrowR', 15) + '</button></div><a class="btn btn-primary btn-sm" href="#/learn/' + ch.id + '?p=' + n + '">' + icon('learn', 15) + '去学习这一页</a></div>'
      + '</aside></div>';
  }
  function deckModalHtml(chId, n) {
    var ch = CHMAP[chId]; if (!ch) return '';
    return '<div class="modal-card deck-modal">' + deckModalBody(ch, n) + '</div>';
  }
  function openDeckLightbox(chId, n) {
    var ch = CHMAP[chId]; if (!ch) return;
    n = Math.max(1, Math.min(deckCount(ch), parseInt(n, 10) || 1));
    SL.lightbox = { ch: chId, n: n };
    openModal(deckModalHtml(chId, n), { onClose: function () { SL.lightbox = null; } });
    sfx('flip');
  }
  function refreshDeckLightbox() {
    if (!SL.lightbox) return;
    var card = $('#modal .modal-card'); if (!card) return;
    card.outerHTML = deckModalHtml(SL.lightbox.ch, SL.lightbox.n);
  }
  function stepDeckLightbox(dir) {
    if (!SL.lightbox) return;
    var ch = CHMAP[SL.lightbox.ch]; if (!ch) return;
    var n = SL.lightbox.n + dir; if (n < 1 || n > deckCount(ch)) return;
    SL.lightbox.n = n; refreshDeckLightbox(); sfx('flip');
  }
  function openLightbox(i) {
    var im = IMAGES[i]; if (!im) return;
    openModal('<div class="modal-card"><button class="icon-btn modal-close" data-action="close-modal" aria-label="关闭">' + icon('x', 16) + '</button><img class="lightbox-img" src="assets/img/' + esc(im.file) + '" alt="' + esc(im.title) + '"><div class="lightbox-cap"><b>' + esc(im.title) + '</b>' + esc(im.desc || '') + (im.credit ? '<small>来源：' + esc(im.credit) + '</small>' : '') + '</div></div>');
  }

  /* ---------------- reveal on scroll ---------------- */
  var revealIO = null;
  function initReveal() {
    if (revealIO) { revealIO.disconnect(); revealIO = null; }
    var els = $$('.reveal');
    if (!S.motion || reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.03 });
    els.forEach(function (el) { if (!el.classList.contains('in')) revealIO.observe(el); });
  }

  /* ---------------- 3D lazily loaded viewer ---------------- */
  var AT = { tab: 'images', sceneId: '' };
  var m3State = { viewer: null, host: null, scene: null, selected: -1, isolated: false };
  var m3Ready = false, m3Loading = false, m3LoadToken = 0;
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('加载失败：' + src)); };
      document.head.appendChild(s);
    });
  }
  function teardown3d() {
    if (m3State.viewer) { try { m3State.viewer.destroy(); } catch (e) { /* ignore */ } }
    m3State.viewer = null; m3State.host = null; m3State.scene = null; m3State.selected = -1; m3State.isolated = false;
  }
  function m3HintError(prefix, err) {
    var h = $('#m3hint'); if (!h) return;
    h.style.display = '';
    h.innerHTML = esc(prefix + '：' + (err && err.message ? err.message : '未知错误')) + '<br><button class="btn btn-ghost btn-sm" data-action="m3-retry" style="margin-top:8px;pointer-events:auto">重试</button>';
  }
  function ensureM3(force) {
    if (window.M3D && window.ANAT && window.ANAT.m3d && window.THREE) { m3Ready = true; initM3(); return; }
    if (m3Loading && !force) return;
    m3Loading = true;
    var hint = $('#m3hint'); if (hint) { hint.style.display = ''; hint.textContent = '正在准备 3D 模型…'; }
    loadScript('assets/vendor/three.min.js?v=23')
      .then(function () { return loadScript('assets/js/viewer3d.js?v=23'); })
      .then(function () { return loadScript('assets/js/data/m3d.js?v=23'); })
      .then(function () { m3Ready = true; m3Loading = false; initM3(); })
      .catch(function (err) {
        m3Loading = false;
        m3HintError('3D 模型加载失败', err);
      });
  }
  function initM3() {
    if (currentRoute.name !== 'atlas' || AT.tab !== '3d') return;
    var host = $('#m3stage'); if (!host || !window.M3D) return;
    if (m3State.viewer && m3State.host !== host) teardown3d();
    var scenes = window.M3D.scenes();
    if (!scenes.length) { var h = $('#m3hint'); if (h) { h.style.display = ''; h.textContent = '没有可用的 3D 模型。'; } return; }
    var sid = AT.sceneId;
    var ok = scenes.some(function (s) { return s.id === sid; });
    if (!ok) sid = scenes[0].id;
    var chips = $('#m3chips');
    if (chips) chips.innerHTML = scenes.map(function (s) { return '<button class="chip' + (s.id === sid ? ' on' : '') + '" data-action="m3-scene" data-id="' + s.id + '">' + esc(s.name) + '</button>'; }).join('');
    if (m3State.viewer && AT.sceneId === sid && m3State.host === host) return;
    loadM3Scene(sid);
  }
  function m3SceneReady(sc) {
    var geoms = (window.ANAT && window.ANAT.m3d && window.ANAT.m3d.geoms) || {};
    return (sc.parts || []).every(function (p) { return !!geoms[p.g]; });
  }
  function loadM3Scene(id) {
    if (currentRoute.name !== 'atlas' || AT.tab !== '3d') return;
    var host = $('#m3stage'); if (!host || !window.M3D) return;
    var sc = window.M3D.scene(id); if (!sc) return;
    var token = ++m3LoadToken;
    AT.sceneId = id;
    teardown3d();
    var hint = $('#m3hint');
    if (hint) {
      hint.style.display = '';
      hint.innerHTML = '正在加载「' + esc(sc.name) + '」模型…<br><span class="muted">首次打开需下载本场景模型</span>';
    }
    var chips = $('#m3chips');
    if (chips) $$('.chip', chips).forEach(function (c) { c.classList.toggle('on', c.dataset.id === id); });
    var partsEl = $('#m3parts'); if (partsEl) partsEl.innerHTML = '';
    var toolsEl = $('#m3tools'); if (toolsEl) toolsEl.innerHTML = '';
    var infoEl = $('#m3info'); if (infoEl) infoEl.textContent = '';
    function mount() {
      if (token !== m3LoadToken || currentRoute.name !== 'atlas' || AT.tab !== '3d') return;
      var host2 = $('#m3stage'); if (!host2 || !window.M3D) return;
      try {
        var viewer = window.M3D.create(host2, {});
        m3State.viewer = viewer; m3State.host = host2; m3State.scene = sc; m3State.selected = -1; m3State.isolated = false;
        viewer.load(sc, function (i) { m3State.selected = i; syncM3UI(); });
        var h = $('#m3hint'); if (h) { h.style.display = 'none'; h.textContent = ''; }
        renderM3Parts(sc);
        var tools = $('#m3tools');
        if (tools) tools.innerHTML = '<button class="btn btn-ghost btn-sm" data-action="m3-reset">' + icon('refresh', 15) + '重置视角</button><button class="btn btn-ghost btn-sm" data-action="m3-isolate">' + icon('eye', 15) + '单独显示</button><span class="toolbar-note">拖拽旋转 · 滚轮缩放 · 点选结构</span>';
        syncM3UI();
      } catch (err) {
        teardown3d();
        m3HintError('3D 模型初始化失败', err);
      }
    }
    if (m3SceneReady(sc)) { mount(); return; }
    loadScript('assets/js/data/m3d-' + id + '.js?v=23')
      .then(function () {
        if (token !== m3LoadToken) return;
        if (!m3SceneReady(sc)) throw new Error('模型数据不完整');
        mount();
      })
      .catch(function (err) {
        if (token !== m3LoadToken) return;
        m3HintError('3D 模型加载失败', err);
      });
  }
  function renderM3Parts(sc) {
    var parts = $('#m3parts'); if (!parts) return;
    var viewer = m3State.viewer;
    var buttons = [];
    (sc.parts || []).forEach(function (p, i) {
      var mesh = viewer && viewer.parts ? viewer.parts[i] : null;
      if (mesh && mesh.visible === false) return;
      buttons.push('<button class="m3-part" data-action="m3-part" data-i="' + i + '">' + esc(p.n) + '</button>');
    });
    parts.innerHTML = buttons.join('');
  }
  function syncM3UI() {
    var sc = m3State.scene; if (!sc) return;
    var info = $('#m3info');
    if (info) {
      var i = m3State.selected;
      if (i >= 0 && sc.parts[i]) info.innerHTML = '<b>' + esc(sc.parts[i].n) + '</b> · ' + esc(sc.name) + (m3State.isolated ? ' · 单独显示中' : '');
      else info.innerHTML = '<b>' + esc(sc.name) + '</b>' + (sc.note ? ' · ' + esc(sc.note) : '') + ' · 点选结构或使用下方工具';
    }
    $$('.m3-part').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === m3State.selected); });
  }
  function handleM3Part(i) {
    var viewer = m3State.viewer; if (!viewer) return;
    if (typeof i !== 'number' || isNaN(i)) return;
    if (m3State.selected === i) viewer.select(-1); else viewer.select(i);
    sfx('click');
  }
  function handleM3Reset() {
    var viewer = m3State.viewer; if (!viewer) return;
    viewer.reset();
    m3State.isolated = false;
    var iso = $('[data-action="m3-isolate"]');
    if (iso) { iso.classList.remove('on'); iso.innerHTML = icon('eye', 15) + '单独显示'; }
    sfx('click');
  }
  function handleM3Isolate() {
    var viewer = m3State.viewer; if (!viewer) return;
    m3State.isolated = !m3State.isolated;
    viewer.isolate(m3State.isolated);
    var iso = $('[data-action="m3-isolate"]');
    if (iso) { iso.classList.toggle('on', m3State.isolated); iso.innerHTML = icon('eye', 15) + (m3State.isolated ? '取消单独' : '单独显示'); }
    syncM3UI();
    sfx('toggle');
  }

  /* ---------------- chrome ---------------- */
  var NAV_DEFS = [
    { r: 'home', label: '今日', icon: 'home' },
    { r: 'sprint', label: '冲刺', icon: 'sprint' },
    { r: 'learn', label: '学习', icon: 'learn' },
    { r: 'slides', label: '课件', icon: 'slides' },
    { r: 'focus', label: '重点', icon: 'focus' },
    { r: 'quiz', label: '自测', icon: 'quiz' },
    { r: 'bank', label: '题库', icon: 'bank' },
    { r: 'atlas', label: '图谱', icon: 'atlas' },
    { r: 'settings', label: '设置', icon: 'settings' }
  ];
  var TITLES = { home: '今日 · 总览', sprint: '冲刺 · 考前图文回忆', learn: '学习 · 图文对照', slides: '课件 · PPT / PDF 原图', focus: '重点 · 彩标速览', quiz: '自测 · 红笔挖空', bank: '题库 · 选择/填空/问答/名词', atlas: '图谱 · 图片与 3D', settings: '设置 · 偏好与数据' };
  function navItem(n, active) {
    var on = active === n.r, count = '';
    if (n.r === 'focus') count = '<span class="nav-count">' + POINTS.length + '</span>';
    else if (n.r === 'bank') count = '<span class="nav-count">' + bankTotalAll() + '</span>';
    else if (n.r === 'atlas') count = '<span class="nav-count">' + IMAGES.length + '</span>';
    return '<a class="nav-item' + (on ? ' on' : '') + '" href="#/' + n.r + '"' + (on ? ' aria-current="page"' : '') + '>' + icon(n.icon, 18) + '<span>' + n.label + '</span>' + count + '</a>';
  }
  function renderRail(active) {
    var rail = $('#rail'); if (!rail) return;
    var pct = Math.min(100, Math.round(S.today.count / Math.max(1, S.goal) * 100));
    var byR = {}; NAV_DEFS.forEach(function (n) { byR[n.r] = n; });
    var groups = [{ label: '每日', keys: ['home', 'sprint'] }, { label: '课程', keys: ['learn', 'slides', 'focus'] }, { label: '训练', keys: ['quiz', 'bank', 'atlas'] }, { label: '系统', keys: ['settings'] }];
    rail.innerHTML = '<a class="rail-brand" href="#/home" aria-label="回到今日"><span class="brand-seal">解</span><span class="brand-text"><strong>解剖批注</strong><span>ANATOMY NOTES</span></span></a>'
      + '<nav class="rail-nav" aria-label="主导航">' + groups.map(function (g) { return '<div class="nav-label">' + g.label + '</div>' + g.keys.map(function (k) { return navItem(byR[k], active); }).join(''); }).join('') + '</nav>'
      + '<div class="rail-foot"><div class="streak-card"><div class="streak-top">' + icon('flame', 16) + '<span>连续学习</span><b data-streak-days>' + S.streak.days + '</b><small>天</small></div>'
      + '<div class="rail-goal"><span>今日进度 <b data-goal-text>' + S.today.count + ' / ' + S.goal + '</b></span><div class="bar"><div class="bar-fill" data-goal-fill style="width:' + pct + '%;background:var(--gold)"></div></div></div></div></div>';
  }
  function renderTopbar(route) {
    var bar = $('#topbar'); if (!bar) return;
    var dark = S.theme === 'dark';
    var title = TITLES[route.name] || TITLES.home;
    bar.innerHTML = '<div class="tb-left"><a class="tb-brand-m" href="#/home"><span class="seal">解</span>解剖批注</a><span class="tb-title">' + esc(title) + '</span><span class="tb-date">' + dateLabel() + '</span></div>'
      + '<div class="tb-right"><span class="today-pill">' + icon('target', 14) + '今日 <b data-today-count>' + S.today.count + '</b> / <span data-goal-num>' + S.goal + '</span></span>'
      + '<a class="guide-pill" href="guide/" title="老师考前直播的复盘指南">直播指南</a>'
      + '<button class="icon-btn" data-action="toggle-sound" aria-label="' + (S.sound ? '关闭音效' : '打开音效') + '" title="' + (S.sound ? '音效开' : '音效关') + '">' + icon(S.sound ? 'sound' : 'mute', 18) + '</button>'
      + '<button class="icon-btn" data-action="toggle-theme" aria-label="切换主题" title="' + (dark ? '切到浅色' : '切到深色') + '">' + icon(dark ? 'sun' : 'moon', 18) + '</button></div>';
  }
  function renderTabbar(active) {
    var tab = $('#tabbar'); if (!tab) return;
    var moreOn = ['focus', 'quiz', 'bank', 'atlas', 'settings'].indexOf(active) >= 0;
    var byR = {}; NAV_DEFS.forEach(function (n) { byR[n.r] = n; });
    tab.innerHTML = ['home', 'learn', 'sprint', 'slides'].map(function (k) {
      var n = byR[k];
      return '<a class="tab-item' + (active === n.r ? ' on' : '') + '" href="#/' + n.r + '"' + (active === n.r ? ' aria-current="page"' : '') + '>' + icon(n.icon, 21) + '<span>' + n.label + '</span></a>';
    }).join('') + '<button class="tab-item' + (moreOn ? ' on' : '') + '" data-action="open-more">' + icon('more', 21) + '<span>更多</span></button>';
  }

  /* ---------------- router / paint ---------------- */
  var currentRoute = { name: 'home', arg: '', q: new URLSearchParams('') };
  var lastKey = '';
  var ALLOWED = ['home', 'sprint', 'learn', 'slides', 'focus', 'quiz', 'bank', 'atlas', 'settings'];
  var F = { ch: 'all', lv: 'all', q: '', bm: false, mask: false, limit: 24, fp: '' };
  var CH_UI = { only: false, mask: false };
  var QZ = { chapter: 'all', level: 'all', count: 10 };
  var quiz = null;
  var SL = { only: false, lightbox: null };
  var B = { tab: 'mcq', chapter: 'all', limit: 8, picked: {} };
  var BANK_LIMIT = 8;
  var qaOpen = {};

  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, '');
    var parts = raw.split('?');
    var path = parts[0] || 'home';
    var q = new URLSearchParams(parts[1] || '');
    var seg = path.split('/');
    var name = seg[0] || 'home';
    var arg = '';
    try { arg = seg[1] ? decodeURIComponent(seg[1]) : ''; } catch (e) { arg = ''; }
    return { name: name, arg: arg, q: q };
  }
  function focusHash(o) {
    o = o || {};
    var ch = 'ch' in o ? o.ch : F.ch;
    var lv = 'lv' in o ? o.lv : F.lv;
    var q = 'q' in o ? o.q : F.q;
    var bm = 'bm' in o ? o.bm : F.bm;
    var mask = 'mask' in o ? o.mask : F.mask;
    var p = new URLSearchParams();
    if (ch && ch !== 'all') p.set('ch', ch);
    if (lv && lv !== 'all') p.set('lv', lv);
    if (q) p.set('q', q);
    if (bm) p.set('bm', '1');
    if (mask) p.set('mask', '1');
    var s = p.toString();
    return '#/focus' + (s ? '?' + s : '');
  }
  function syncFocusFromRoute(q) {
    var ch = q.get('ch') || 'all'; if (ch !== 'all' && !CHMAP[ch]) ch = 'all';
    var lv = q.get('lv') || 'all'; if (['all', 'core', 'key'].indexOf(lv) < 0) lv = 'all';
    var text = q.get('q') || '';
    if (text.length > 40) text = text.slice(0, 40);
    var bm = q.get('bm') === '1', mask = q.get('mask') === '1';
    var fp = [ch, lv, text, bm ? '1' : '0'].join('|');
    if (F.fp !== fp) { F.fp = fp; F.limit = 24; }
    F.ch = ch; F.lv = lv; F.q = text; F.bm = bm; F.mask = mask;
  }
  function go(hash) {
    if (location.hash === hash) handleRoute(); else location.hash = hash;
  }
  function handleRoute() {
    var r = parseHash();
    if (ALLOWED.indexOf(r.name) < 0) r.name = 'home';
    if (r.name === 'learn' && r.arg && !CHMAP[r.arg]) r.arg = '';
    if (r.name === 'focus') syncFocusFromRoute(r.q);
    currentRoute = r;
    var key = r.name + '/' + (r.arg || '');
    if (r.name === 'learn') key += '?p=' + (r.q.get('p') || '');
    if (key !== lastKey) { lastKey = key; try { window.scrollTo(0, 0); } catch (e) { /* ignore */ } }
    renderChrome(r);
    paintView(r);
  }
  function renderChrome(r) {
    renderRail(r.name); renderTopbar(r); renderTabbar(r.name);
  }
  function paintView(r) {
    var view = $('#view'); if (!view) return;
    if (!(r.name === 'atlas' && AT.tab === '3d')) teardown3d();
    switch (r.name) {
      case 'home': renderHome(view); break;
      case 'sprint': renderSprint(view); break;
      case 'slides': renderSlides(view, r); break;
      case 'learn': if (r.arg && CHMAP[r.arg]) renderChapter(view, r.arg, r); else renderLearn(view); break;
      case 'focus': renderFocus(view); break;
      case 'quiz': renderQuiz(view); break;
      case 'bank': renderBank(view); break;
      case 'atlas': renderAtlas(view); break;
      case 'settings': renderSettings(view); break;
      default: renderHome(view);
    }
    initReveal();
  }
  function pageHead(kicker, title, desc, extra) {
    return '<div class="page-head"><div><div class="page-kicker">' + kicker + '</div><h1 class="page-title">' + title + '</h1><div class="page-desc">' + desc + '</div></div>' + (extra || '') + '</div>';
  }

  /* ---------------- home ---------------- */
  var SPR_OPEN = false;
  function sprintPool(scope) {
    var out = [], rank = { core: 0, key: 1, '': 2 };
    CH.forEach(function (ch) {
      (ch.pages || []).forEach(function (pg) {
        if (S.slides[ch.id + '#' + pg.n]) return;
        var lv = pageLevel(pg);
        if (scope === 'hl' && !lv) return;
        out.push({ ch: ch.id, chName: ch.name, page: pg.n, lv: lv, r: rank[lv], i: out.length });
      });
    });
    out.sort(function (x, y) { return x.r - y.r || x.i - y.i; });
    return out;
  }
  function sprintDailyTarget() {
    var pool = sprintPool(S.sprint.scope === 'all' ? 'all' : 'hl'), days = daysLeftForPlan();
    return pool.length ? Math.max(1, Math.ceil(pool.length / days)) : 0;
  }
  function newSprintPlan() {
    var scope = S.sprint.scope === 'all' ? 'all' : 'hl';
    var pool = sprintPool(scope).map(function (o) { return o.ch + '#' + o.page; });
    var days = daysLeftForPlan(), n = Math.min(pool.length, Math.max(1, Math.ceil(pool.length / days)));
    S.sprint = { date: dayStr(), ids: pool.slice(0, n), i: 0, got: 0, missed: [], scope: scope };
    save();
  }
  function ensureSprintPlan() {
    if (!S.sprint.date || S.sprint.date !== dayStr() || !Array.isArray(S.sprint.ids)) newSprintPlan();
  }
  function planToday() { return (S.sprint.date === dayStr() && S.sprint.ids.length) ? S.sprint : null; }
  function sprintTripId(id) { var p = String(id).split('#'); var ch = CHMAP[p[0]]; var n = parseInt(p[1], 10); if (!ch || !findPage(ch, n)) return null; return { ch: ch, n: n, pg: findPage(ch, n) }; }
  function sprintQueueState() {
    var p = planToday();
    if (!p) return 'none';
    if (p.i >= p.ids.length) return 'done';
    return 'active';
  }

  var CORE_POINTS = POINTS.filter(function (pt) { return pt.lv === 'core'; });
  var quotePool = CORE_POINTS.length ? CORE_POINTS : POINTS;
  var quoteIdx = quotePool.length ? Math.floor(Math.random() * quotePool.length) : 0;
  function quoteInner(pt) {
    if (!pt) return '';
    var href = '#/learn/' + pt.ch + '?p=' + pt.page;
    return '<div class="quote-card card" id="quote-card"><div class="quote-head"><span class="eyebrow">红笔抽背</span><span class="quote-src">' + esc(pt.chName) + ' · P' + pt.page + ' · ' + esc(pt.title) + '</span></div>'
      + '<div class="quote-main"><a class="quote-figure" href="' + href + '" aria-label="查看原页"><img loading="lazy" src="' + slideThumb(pt.ch, pt.page) + '" alt="' + esc(pt.chName) + ' P' + pt.page + ' 课件"></a><div class="quote-text mask-on" id="quote-body">' + paraRunsHtml(pt.runs) + '</div></div>'
      + '<div class="quote-foot"><button class="btn btn-ghost btn-sm" data-action="toggle-mask" data-target="#quote-body">' + icon('eye', 15) + '显示彩字</button>'
      + '<button class="btn btn-ghost btn-sm" data-action="quote-next">' + icon('refresh', 15) + '换一条</button>'
      + '<button class="btn btn-ghost btn-sm" data-action="speak-point" data-id="' + pt.id + '">' + icon('sound', 15) + '朗读</button>'
      + '<a class="btn btn-ghost btn-sm" href="' + href + '">' + icon('book', 15) + '看原文</a></div></div>';
  }
  function statCard(ic, color, num, label) {
    return '<div class="stat-card ' + color + '"><div class="stat-ico">' + icon(ic, 19) + '</div><div><div class="stat-num">' + num + '</div><div class="stat-label">' + label + '</div></div></div>';
  }
  function renderHome(view) {
    var ov = overallProgress(), ex = examInfo(), plan = planToday();
    var targetEst = sprintDailyTarget();
    var pct = Math.min(1, S.goal ? S.today.count / S.goal : 0);
    var R = 66, CIRC = 2 * Math.PI * R;
    var groups = [];
    CH.forEach(function (ch) { if (groups.indexOf(ch.group) < 0) groups.push(ch.group); });
    var mapHtml = groups.map(function (g) {
      var items = CH.filter(function (ch) { return ch.group === g; }).map(function (ch) {
        var st = chapterStats(ch);
        return '<a class="map-item" href="#/learn/' + ch.id + '" style="--accent:' + chapterColor(ch.id) + '"><span class="map-ico">' + (ch.icon || '📖') + '</span><span class="map-name">' + esc(ch.name) + '</span><span class="map-bar"><i style="width:' + st.pct + '%"></i></span><span class="map-pct">' + st.pct + '%</span></a>';
      }).join('');
      return '<div class="map-group"><span class="map-group-name">' + esc(g) + '</span><div class="map-items">' + items + '</div></div>';
    }).join('');
    var lastId = (S.lastChapter && CHMAP[S.lastChapter]) ? S.lastChapter : '';
    var heroCta = lastId ? '继续学 · ' + esc(CHMAP[lastId].name) : '开始学习';
    var heroLink = lastId ? '#/learn/' + lastId : '#/learn';
    var remaining = Math.max(0, S.goal - S.today.count);
    var quote = quotePool[quoteIdx];
    var examText = ex.days > 0 ? ('还有 <b>' + ex.days + '</b> 天') : (ex.days === 0 ? '就是<b>今天</b>' : '已过 <b>' + Math.abs(ex.days) + '</b> 天');
    var planText = plan ? ('今天已冲刺 ' + Math.min(plan.i, plan.ids.length) + ' / ' + plan.ids.length + ' 页') : ('按剩余天数，每天约 ' + targetEst + ' 页');
    var progressText = plan ? ('已冲刺 ' + Math.min(plan.i, plan.ids.length) + ' / ' + plan.ids.length) : ('每天约 ' + targetEst + ' 页');

    view.innerHTML = '<div class="page">'
      + '<section class="hero">'
      + '<svg class="hero-deco" viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="250" cy="190" r="140"/><circle cx="250" cy="190" r="96"/><circle cx="250" cy="190" r="52"/><path d="M250 50v100M250 230v120M110 190h100M290 190h100"/><path d="M160 100l180 180M340 100 160 280"/></svg>'
      + '<div class="hero-copy"><div class="hero-kicker">系统解剖学 · ' + CH.length + ' 章 · ' + STATS.slides + ' 张幻灯片</div>'
      + '<h1 class="hero-title">把老师的<em class="title-mark">红笔</em>，<br>对照图背进脑子。</h1>'
      + '<p class="hero-desc">' + CH.length + ' 份课程 PPT / PDF 的 ' + STATS.slides + ' 张幻灯片全部导出：先看课件原图，再读红、绿彩标批注——有颜色的是重点，而整块内容都要连图记住。可以遮住彩字默背，也可以直接拿彩标挖空自测。</p>'
      + '<div class="hero-actions"><a class="btn btn-primary" href="#/sprint">' + icon('sprint', 17) + '今日冲刺</a><a class="btn btn-ghost" href="' + heroLink + '">' + icon('learn', 17) + heroCta + '</a><a class="btn btn-ghost" href="#/slides">' + icon('slides', 17) + '课件浏览</a></div></div>'
      + '<div class="hero-side"><a class="exam-chip" href="#/sprint"><span class="exam-chip-ico">' + icon('clock', 20) + '</span><span class="exam-chip-text"><small>距离 ' + ex.label + ' 考试</small><b>' + examText + '</b></span><em>今日冲刺 ' + icon('arrowR', 13) + '</em></a>'
      + '<div class="ring-wrap"><svg class="ring ring-svg" width="158" height="158" viewBox="0 0 158 158" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C23A2E"/><stop offset="1" stop-color="#E9A23B"/></linearGradient></defs><circle class="ring-track" cx="79" cy="79" r="' + R + '" stroke-width="11"/><circle class="ring-val" cx="79" cy="79" r="' + R + '" stroke-width="11" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + (CIRC * (1 - pct)).toFixed(1) + '"/></svg><div class="ring-center"><span class="ring-num">' + S.today.count + '</span><span class="ring-sub">今日 · 目标 ' + S.goal + '</span></div></div>'
      + '<div class="hero-side-text"><span class="hero-chip">今日</span><p class="today-note">' + (remaining <= 0 ? '今日目标已完成，继续保持。' : '再来 <b>' + remaining + '</b> 个，今日目标就达成。') + '</p><p class="today-note">' + planText + '</p><p class="today-note">连续 <b>' + S.streak.days + '</b> 天 · 已掌握 <b>' + ov.masteredSlides + '</b> / ' + STATS.slides + ' 页</p></div></div>'
      + '</section>'
      + '<div class="stat-grid">' + statCard('learn', 'red', STATS.chapters, '章课程课件') + statCard('layers', 'blue', STATS.slides, '张幻灯片原图') + statCard('focus', 'red', STATS.core, '段红笔核心') + statCard('book', 'green', STATS.key, '段绿笔理解') + '</div>'
      + '<div class="legend"><span class="legend-title">看色识重点</span><span class="legend-item"><i class="dot red"></i><b>红色 · 玫红 · 橙</b> 老师标出的核心考点</span><span class="legend-item"><i class="dot green"></i><b>绿 · 紫 · 青</b> 理解、分类与补充</span><span class="legend-item"><i class="dot blue"></i>蓝 / 黑为正文</span><span class="legend-note">颜色取自 PPT / PDF 原始字体色</span></div>'
      + '<section class="section"><div class="sec-head"><div><h2 class="sec-title">今天怎么学</h2><div class="sec-sub">看课件图 → 回忆整块内容 → 翻面对照批注</div></div><a class="sec-link" href="#/sprint">进入冲刺 ' + icon('arrowR', 14) + '</a></div><div class="entry-grid">'
      + '<a class="entry-card sprint" href="#/sprint"><span class="entry-ico">' + icon('sprint', 22) + '</span><div class="entry-main"><div class="entry-kicker">考前冲刺 · ' + ex.label + '</div><h3>' + (ex.days >= 0 ? '距考试 ' + ex.days + ' 天' : '考试已结束') + '</h3><p>' + (ex.days >= 0 ? '按未掌握页数与剩余天数排计划：' + progressText + '。看图回忆，翻面对照批注。' : '考试日期已过，仍可在设置里修改日期继续复习。') + '</p><div class="entry-bar"><i style="width:' + (plan && plan.ids.length ? Math.round(Math.min(plan.i, plan.ids.length) / plan.ids.length * 100) : 0) + '%"></i></div></div><span class="entry-go">' + icon('arrowR', 17) + '</span></a>'
      + '<a class="entry-card decks" href="#/slides"><span class="entry-ico">' + icon('slides', 22) + '</span><div class="entry-main"><div class="entry-kicker">PPT / PDF 浏览</div><h3>' + CH.length + ' 份课件 · ' + STATS.slides + ' 页</h3><p>把原始课件当图集翻：封面、缩略图墙、全屏大图与逐页批注都在一起，可随时跳去学习某一页。</p><div class="entry-bar muted"><i style="width:' + Math.round(STATS.annotated / Math.max(1, STATS.slides) * 100) + '%"></i></div></div><span class="entry-go">' + icon('arrowR', 17) + '</span></a>'
      + '</div></section>'
      + '<section class="section"><div class="sec-head"><div><h2 class="sec-title">今日抽背</h2><div class="sec-sub">先看图、遮住彩字回忆，再点开对答案</div></div><a class="sec-link" href="#/focus">全部 ' + POINTS.length + ' 条重点 ' + icon('arrowR', 14) + '</a></div><div id="quote-wrap">' + quoteInner(quote) + '</div></section>'
      + '<section class="section"><div class="sec-head"><div><h2 class="sec-title">学习地图</h2><div class="sec-sub">按课程顺序 · ' + groups.length + ' 组 ' + CH.length + ' 章</div></div><a class="sec-link" href="#/learn">进入章节 ' + icon('arrowR', 14) + '</a></div><div class="map-card card">' + mapHtml + '</div></section>'
      + '</div>';
    $$('.map-item', view).forEach(function (a) {
      var id = (a.getAttribute('href') || '').replace('#/learn/', '');
      var bar = $('.map-bar i', a); if (bar) bar.style.background = chapterColor(id);
    });
  }

  /* ---------------- learn ---------------- */
  function renderLearn(view) {
    var ov = overallProgress();
    var groups = [];
    CH.forEach(function (ch) { if (groups.indexOf(ch.group) < 0) groups.push(ch.group); });
    var html = groups.map(function (g) {
      var cards = CH.filter(function (ch) { return ch.group === g; }).map(function (ch) {
        var st = chapterStats(ch), color = chapterColor(ch.id);
        return '<a class="chapter-card reveal" href="#/learn/' + ch.id + '" style="--accent:' + color + '">'
          + '<div class="ch-cover"><img loading="lazy" src="' + slideThumb(ch.id, 1) + '" alt="' + esc(ch.name) + ' 封面"><span class="ch-ico">' + (ch.icon || '📖') + '</span>' + (st.pct >= 100 ? '<span class="ch-done">' + icon('check', 14) + '</span>' : '') + '</div>'
          + '<div class="ch-main"><div class="ch-name">' + esc(ch.name) + '</div>'
          + '<div class="ch-meta">' + st.total + ' 页课件 · 红笔 ' + ptCount(ch, 'core') + ' 段 · 绿笔 ' + ptCount(ch, 'key') + ' 段</div>'
          + '<div class="ch-progress"><div class="bar"><div class="bar-fill" style="width:' + st.pct + '%;background:' + color + '"></div></div><div class="ch-foot"><span>已掌握 ' + st.done + ' / ' + st.total + ' 页</span><span class="pct">' + st.pct + '%</span></div></div></div>'
          + '</a>';
      }).join('');
      return '<h3 class="group-title">' + esc(g) + '</h3><div class="chapter-grid">' + cards + '</div>';
    }).join('');
    view.innerHTML = '<div class="page">' + pageHead('学习 · ' + CH.length + ' 章', '按章学，一页一页对照图吃透', '每章都是一份完整课件：左图右批注，先看幻灯片原图，再读老师的彩标批注。有颜色的是重点，整块内容都要连图记住；可以遮住彩字默背，也可以只看彩标。', '')
      + '<div class="learn-overview"><div class="lo-text"><b>学习进度</b><span>已掌握 ' + ov.masteredSlides + ' / ' + STATS.slides + ' 页 · 已背 ' + ov.masteredPoints + ' / ' + POINTS.length + ' 条重点</span></div><div class="lo-bar"><div class="bar"><div class="bar-fill" style="width:' + ov.pct + '%;background:var(--green)"></div></div></div><span class="toolbar-note">' + ov.pct + '%</span></div>'
      + html + '</div>';
  }
    function renderChapter(view, id, r) {
    var ch = CHMAP[id], idx = chapterIndex(id);
    var pages = slidesOf(ch), total = pages.length, st = chapterStats(ch), color = chapterColor(ch.id);
    if (!total) {
      view.innerHTML = '<div class="page">' + pageHead('学习', esc(ch.name), '这一章暂时没有可用页面。', '') + '<div class="card empty"><b>课件内容为空</b><p>请换一章继续学习。</p><a class="btn btn-ghost btn-sm" href="#/learn">返回章节</a></div></div>';
      return;
    }
    var want = r && r.q ? parseInt(r.q.get('p'), 10) : NaN;
    var n = (want && findPage(ch, want)) ? want : (findPage(ch, S.lastPages[id]) ? S.lastPages[id] : pages[0].n);
    if (!findPage(ch, n)) n = pages[0].n;
    var pg = findPage(ch, n);
    var pi = 0;
    for (var k = 0; k < pages.length; k++) if (pages[k].n === n) { pi = k; break; }
    var prevPage = pi > 0 ? pages[pi - 1] : null, nextPage = pi < pages.length - 1 ? pages[pi + 1] : null;
    var paras = pg.p || [];
    var lv = pageLevel(pg), hasHl = !!lv;
    var pc = paras.filter(function (pa) { return paraHas(pa, 'core'); }).length;
    var pk = paras.filter(function (pa) { return paraHas(pa, 'key'); }).length;
    var mastered = isMastered(id, n);
    var title = titleOf(ch, pg);
    S.lastChapter = id; S.lastPages[id] = n; save();
    var prevCh = idx > 0 ? CH[idx - 1] : null, nextCh = idx >= 0 && idx < CH.length - 1 ? CH[idx + 1] : null;
    var body = paras.length ? paras.map(function (pa) {
      var cl = 'para norm';
      if (paraHas(pa, 'core')) cl = 'para has-core'; else if (paraHas(pa, 'key')) cl = 'para has-key';
      return '<p class="' + cl + '">' + paraRunsHtml(pa.runs) + '</p>';
    }).join('') : '<div class="reader-empty"><b>这一页是纯图页</b><p>课件里没有可提取的文字。直接看左侧原图，把结构、位置和名称一起记下来；读图本身就是复习。</p></div>';
    if (!hasHl) body += '<div class="no-hl-note">' + icon('info', 15) + '<span>' + (paras.length ? '本页没有彩标：打开「只看彩标」时正文会隐藏，直接看图回忆即可。' : '本页没有文字彩标：看图记忆整页内容。') + '</span></div>';
    var dots = pages.map(function (p2) {
      var plv = pageLevel(p2), m = isMastered(id, p2.n);
      return '<button class="pagenav-btn' + (plv ? ' ' + plv : '') + (m ? ' mastered' : '') + (p2.n === n ? ' current' : '') + '" data-action="reader-go" data-ch="' + ch.id + '" data-n="' + p2.n + '" title="P.' + p2.n + ' · ' + esc(titleOf(ch, p2)) + '"' + (p2.n === n ? ' aria-current="page"' : '') + '>' + p2.n + '</button>';
    }).join('');
    var pageLink = function (page) { return '#/learn/' + ch.id + '?p=' + page.n; };
    view.innerHTML = '<div class="page chapter-wrap reader-page' + (CH_UI.only ? ' only-focus' : '') + (CH_UI.mask ? ' mask-on' : '') + (hasHl ? '' : ' no-hl-page') + '" data-chapter="' + ch.id + '" data-page="' + n + '" style="--accent:' + color + '">'
      + '<div class="reader-top"><a class="back-link" href="#/learn">' + icon('arrowL', 15) + '全部章节</a><a class="back-link reader-deck-link" href="#/slides/' + ch.id + '">' + icon('slides', 15) + '本课件缩略图</a></div>'
      + '<div class="chapter-hero"><span class="ch-hero-ico">' + (ch.icon || '📖') + '</span><div class="ch-hero-main"><div class="eyebrow">' + esc(ch.group || '') + ' · ' + (ch.kind === 'pdf' ? 'PDF 课件' : 'PPT 课件') + ' · 第 ' + (idx + 1) + ' / ' + CH.length + ' 章</div><h1>' + esc(ch.name) + '</h1><div class="ch-hero-meta">' + total + ' 页幻灯片 · 红笔 ' + ptCount(ch, 'core') + ' 段 · 绿笔 ' + ptCount(ch, 'key') + ' 段 · 来源：' + esc(ch.source || '课程课件') + '</div></div>'
      + '<div class="ch-hero-stats"><div class="hero-stat"><div class="hero-stat-num">' + total + '</div><div class="hero-stat-label">幻灯片</div></div><div class="hero-stat"><div class="hero-stat-num red">' + ptCount(ch, 'core') + '</div><div class="hero-stat-label">红笔段落</div></div><div class="hero-stat"><div class="hero-stat-num green">' + ptCount(ch, 'key') + '</div><div class="hero-stat-label">绿笔段落</div></div></div></div>'
      + '<div class="ch-progress-row"><div class="bar"><div class="bar-fill" data-ch-fill style="width:' + st.pct + '%;background:var(--accent)"></div></div><span data-ch-text>已掌握 ' + st.done + ' / ' + st.total + ' 页</span></div>'
      + '<div class="toolbar reader-toolbar"><div class="toolbar-left"><label class="switch"><input type="checkbox" id="only-focus"' + (CH_UI.only ? ' checked' : '') + '><span class="track"></span><span>只看彩标</span></label><label class="switch"><input type="checkbox" id="chap-mask"' + (CH_UI.mask ? ' checked' : '') + '><span class="track"></span><span>遮住彩字</span></label></div><div class="toolbar-right"><span class="toolbar-note" data-ch-note>第 ' + (pi + 1) + ' / ' + total + ' 页 · 已掌握 ' + st.done + '</span></div></div>'
      + '<div class="reader-grid">'
      + '<div class="reader-figure"><div class="reader-fig-card card"><button class="fig-zoom" type="button" data-action="deck-open" data-ch="' + ch.id + '" data-n="' + n + '" aria-label="放大查看第 ' + n + ' 页课件图"><img id="reader-img" src="' + slideSrc(ch.id, n) + '" alt="' + esc(ch.name) + ' 第 ' + n + ' 页课件" width="' + ((deckInfo(ch.id) || {}).w || 1600) + '" height="' + ((deckInfo(ch.id) || {}).h || 1200) + '"><span class="fig-zoom-hint">' + icon('search', 16) + '点击放大</span></button>'
      + '<div class="fig-foot"><span class="fig-page">P.' + n + ' <small>/ ' + total + '</small></span><span class="fig-tip">' + icon('eye', 14) + '先看图回忆，再看批注</span><a class="fig-link" href="' + slideSrc(ch.id, n) + '" target="_blank" rel="noopener">新窗口打开原图</a></div></div></div>'
      + '<aside class="reader-notes card"><div class="reader-head"><div class="eyebrow">第 ' + n + ' 页 · ' + (ch.kind === 'pdf' ? 'PDF' : 'PPT') + '</div><h2 class="reader-title">' + esc(title) + '</h2><div class="slide-tags">' + (pc ? '<span class="tag core">红笔 ' + pc + '</span>' : '') + (pk ? '<span class="tag key">绿笔 ' + pk + '</span>' : '') + (hasHl ? '' : '<span class="tag plain">纯图 / 无彩标</span>') + '</div></div>'
      + '<div class="reader-body">' + body + '</div>'
      + '<div class="reader-actions"><button class="btn btn-ghost btn-sm" data-action="speak-slide" data-ch="' + ch.id + '" data-n="' + n + '">' + icon('sound', 15) + '朗读本页</button><button class="btn btn-ghost btn-sm master-btn' + (mastered ? ' on' : '') + '" data-action="slide-master" data-ch="' + ch.id + '" data-n="' + n + '">' + icon('check', 15) + (mastered ? '已掌握' : '记牢了') + '</button></div>'
      + '<div class="reader-hint">' + icon('info', 14) + '有颜色的是重点，周围正文也要连图一起记。点彩字可单独揭示。</div></aside>'
      + '</div>'
      + '<div class="reader-pager"><button class="btn btn-ghost pager-btn"' + (prevPage ? ' data-action="reader-go" data-ch="' + ch.id + '" data-n="' + prevPage.n + '"' : ' disabled') + '>' + icon('arrowL', 16) + '<span><small>上一页</small><b>' + (prevPage ? 'P.' + prevPage.n + ' · ' + esc(titleOf(ch, prevPage)) : '已经是第一页') + '</b></span></button>'
      + '<div class="pager-mid"><span class="pager-num">' + (pi + 1) + ' / ' + total + '</span><span class="pager-kbd">← → 键盘翻页</span></div>'
      + '<button class="btn btn-ghost pager-btn next"' + (nextPage ? ' data-action="reader-go" data-ch="' + ch.id + '" data-n="' + nextPage.n + '"' : ' disabled') + '><span><small>下一页</small><b>' + (nextPage ? 'P.' + nextPage.n + ' · ' + esc(titleOf(ch, nextPage)) : '已经是最后一页') + '</b></span>' + icon('arrowR', 16) + '</button></div>'
      + '<details class="pagenav"><summary><span class="pagenav-title">' + icon('layers', 15) + '页码导航 <b>' + total + '</b> 页</span><span class="pagenav-key"><i class="pn-dot core"></i>红笔页<i class="pn-dot key"></i>绿笔页<i class="pn-check">✓</i>已掌握</span></summary><div class="pagenav-grid">' + dots + '</div></details>'
      + '<div class="chapter-nav">' + (prevCh ? '<a class="chap-link prev" href="#/learn/' + prevCh.id + '"><small>' + icon('arrowL', 13) + '上一章</small><b>' + esc(prevCh.name) + '</b></a>' : '') + (nextCh ? '<a class="chap-link next" href="#/learn/' + nextCh.id + '"><small>下一章' + icon('arrowR', 13) + '</small><b>' + esc(nextCh.name) + '</b></a>' : '') + '</div>'
      + '</div>';
    bindChapter(view);
  }
  function bindChapter(view) {
    var root = $('.chapter-wrap', view); if (!root) return;
    var of = $('#only-focus', view);
    if (of) of.addEventListener('change', function () { CH_UI.only = of.checked; root.classList.toggle('only-focus', of.checked); sfx('toggle'); });
    var cm = $('#chap-mask', view);
    if (cm) cm.addEventListener('change', function () {
      CH_UI.mask = cm.checked;
      if (cm.checked) $$('.hl.revealed', root).forEach(function (h) { h.classList.remove('revealed'); });
      root.classList.toggle('mask-on', cm.checked); sfx('toggle');
    });
  }
  function updateChapterProgress(chId, view) {
    var ch = CHMAP[chId]; if (!ch) return;
    var st = chapterStats(ch);
    var root = $('.chapter-wrap[data-chapter="' + chId + '"]', view) || view;
    $$('[data-ch-fill]', root).forEach(function (el) { el.style.width = st.pct + '%'; });
    $$('[data-ch-text]', root).forEach(function (el) { el.textContent = '已掌握 ' + st.done + ' / ' + st.total + ' 页'; });
    $$('[data-ch-note]', root).forEach(function (el) {
      var pgNow = parseInt(root.getAttribute('data-page'), 10);
      el.textContent = pgNow ? ('第 ' + pgNow + ' / ' + st.total + ' 页 · 已掌握 ' + st.done) : ('已掌握 ' + st.done + ' / ' + st.total + ' 页');
    });
    $$('.pagenav-btn', root).forEach(function (b) { b.classList.toggle('mastered', isMastered(chId, parseInt(b.getAttribute('data-n'), 10))); });
  }

  /* ---------------- slides (courseware browser) ---------------- */
  function renderSlides(view, r) {
    var ch = r && r.arg && CHMAP[r.arg] ? CHMAP[r.arg] : null;
    if (ch) { renderDeck(view, ch); return; }
    var ov = overallProgress();
    var groups = [];
    CH.forEach(function (c2) { if (groups.indexOf(c2.group) < 0) groups.push(c2.group); });
    var html = groups.map(function (g) {
      var cards = CH.filter(function (c2) { return c2.group === g; }).map(function (c2) {
        var st = chapterStats(c2), color = chapterColor(c2.id);
        return '<a class="deck-card reveal" href="#/slides/' + c2.id + '" style="--accent:' + color + '">'
          + '<div class="deck-cover"><img loading="lazy" src="' + slideThumb(c2.id, 1) + '" alt="' + esc(c2.name) + ' 封面"><span class="deck-cover-badge">' + deckCount(c2) + ' 页</span></div>'
          + '<div class="deck-main"><div class="deck-kicker">' + (c2.kind === 'pdf' ? 'PDF 课件' : 'PPT 课件') + '</div><h3 class="deck-name">' + esc(c2.name) + '</h3><div class="deck-meta">红笔 ' + ptCount(c2, 'core') + ' 段 · 绿笔 ' + ptCount(c2, 'key') + ' 段</div>'
          + '<div class="bar"><div class="bar-fill" style="width:' + st.pct + '%;background:' + color + '"></div></div><div class="deck-foot"><span>已掌握 ' + st.done + ' / ' + st.total + '</span><span class="pct">' + st.pct + '%</span></div></div></a>';
      }).join('');
      return '<h3 class="group-title">' + esc(g) + '</h3><div class="deck-list">' + cards + '</div>';
    }).join('');
    view.innerHTML = '<div class="page">' + pageHead('课件 · ' + CH.length + ' 份 PPT / PDF', '把整份课件摊开看', '这里是原始课件的 ' + STATS.slides + ' 张幻灯片：' + STATS.annotated + ' 页带有文字批注。点进任意一份课件看缩略图墙，再点一页全屏浏览大图与批注，随时跳去学习那一页。', '')
      + '<div class="deck-overview card"><div class="deck-overview-stats"><div><b>' + CH.length + '</b><span>份课件</span></div><div><b>' + STATS.slides + '</b><span>张幻灯片</span></div><div><b>' + ov.masteredSlides + '</b><span>页已掌握</span></div><div><b>' + Math.round(ov.masteredSlides / Math.max(1, STATS.slides) * 100) + '%</b><span>总进度</span></div></div></div>'
      + html + '</div>';
  }
  function renderDeck(view, ch) {
    var pages = slidesOf(ch), total = pages.length, st = chapterStats(ch), color = chapterColor(ch.id);
    var list = SL.only ? pages.filter(function (pg) { return !!pageLevel(pg); }) : pages;
    var grid = list.map(function (pg) {
      var lv = pageLevel(pg), m = isMastered(ch.id, pg.n);
      return '<button class="deck-thumb' + (lv ? ' ' + lv : '') + (m ? ' mastered' : '') + '" data-action="deck-open" data-ch="' + ch.id + '" data-n="' + pg.n + '" title="P.' + pg.n + ' · ' + esc(titleOf(ch, pg)) + '">'
        + '<span class="deck-thumb-img"><img loading="lazy" src="' + slideThumb(ch.id, pg.n) + '" alt="第 ' + pg.n + ' 页" width="' + ((deckInfo(ch.id) || {}).w || 1600) + '" height="' + ((deckInfo(ch.id) || {}).h || 1200) + '"><span class="deck-num">' + pg.n + '</span>' + (m ? '<span class="deck-mastered">' + icon('check', 12) + '</span>' : '') + (lv ? '<span class="deck-lv ' + lv + '"></span>' : '') + '</span>'
        + '<span class="deck-cap">' + esc(titleOf(ch, pg)) + '</span></button>';
    }).join('');
    view.innerHTML = '<div class="page deck-page">' + pageHead('课件浏览 · ' + esc(ch.group || ''), esc(ch.name), (ch.kind === 'pdf' ? 'PDF 课件' : 'PPT 课件') + ' · ' + total + ' 张幻灯片 · 红笔 ' + ptCount(ch, 'core') + ' 段 · 绿笔 ' + ptCount(ch, 'key') + ' 段 · 来源：' + esc(ch.source || '课程课件'), '')
      + '<div class="deck-toolbar card"><a class="btn btn-ghost btn-sm" href="#/slides">' + icon('arrowL', 15) + '全部课件</a><label class="switch"><input type="checkbox" id="deck-only"' + (SL.only ? ' checked' : '') + '><span class="track"></span><span>只看彩标页</span></label><span class="toolbar-note">显示 <b>' + list.length + '</b> / ' + total + ' 页 · 已掌握 ' + st.done + ' 页</span><a class="sec-link" href="#/learn/' + ch.id + '">进入学习 ' + icon('arrowR', 14) + '</a></div>'
      + (list.length ? '<div class="deck-grid">' + grid + '</div>' : '<div class="card empty"><div class="empty-ico">' + icon('slides', 22) + '</div><b>这份课件没有彩标页</b><p>关掉「只看彩标页」就能浏览全部幻灯片。</p></div>')
      + '<div class="chapter-nav"><a class="chap-link next" href="#/learn/' + ch.id + '"><small>学习这一章</small><b>' + icon('learn', 15) + '看图对照批注 ' + icon('arrowR', 15) + '</b></a></div></div>';
    var only = $('#deck-only', view);
    if (only) only.addEventListener('change', function () { SL.only = only.checked; sfx('toggle'); paintView(currentRoute); });
  }

  /* ---------------- sprint ---------------- */
  function uniqueIds(a) { var seen = {}, out = []; (a || []).forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } }); return out; }
  function renderSprint(view) {
    ensureSprintPlan();
    var ex = examInfo(), plan = S.sprint, scope = plan.scope === 'all' ? 'all' : 'hl';
    var oldIds = plan.ids || [], oldI = plan.i || 0, keptIds = [], keptBefore = 0;
    oldIds.forEach(function (id, j) {
      var t0 = sprintTripId(id);
      if (!t0 || isMastered(t0.ch.id, t0.pg.n)) return;
      keptIds.push(id); if (j < oldI) keptBefore++;
    });
    if (keptIds.length !== oldIds.length || keptBefore !== oldI) { plan.ids = keptIds; plan.i = keptBefore; save(); }
    var total = plan.ids.length, idx = Math.min(plan.i, total), active = idx < total;
    var pool = sprintPool(scope), poolAll = sprintPool('all'), poolHl = sprintPool('hl');
    var target = pool.length ? Math.max(1, Math.ceil(pool.length / daysLeftForPlan())) : 0;
    var missedIds = uniqueIds(plan.missed), missedN = missedIds.length;
    var exLabel = ex.days > 0 ? ('还有 ' + ex.days + ' 天') : (ex.days === 0 ? '就是今天' : '考试已过');
    var titleTxt = ex.days > 0 ? '看图回忆，翻面对照，<em class="title-mark">今天先拿下 ' + Math.min(target, Math.max(0, total - idx)) + ' 页</em>' : '把没掌握的那一页，再拿下来';
    var desc = (pool.length ? ('按剩余 ' + daysLeftForPlan() + ' 天和未掌握页数排计划：每天约 ' + target + ' 页，今天先排 ' + total + ' 页。先看课件图回忆整块内容，再翻面对照彩标批注。') : '这个范围里的 ' + (scope === 'hl' ? '彩标页' : '幻灯片') + '已经全部掌握，可以去自测或换一份课件巩固。');
    var overview = '<div class="sprint-overview card"><div class="sprint-stats">'
      + '<div class="sp-stat"><span>距离 ' + ex.label + ' 考试</span><b>' + (ex.days > 0 ? ex.days + '<small> 天</small>' : (ex.days === 0 ? '今天' : '已结束')) + '</b></div>'
      + '<div class="sp-stat"><span>未掌握 · ' + (scope === 'hl' ? '彩标页' : '全部页') + '</span><b>' + pool.length + '<small> 页</small></b></div>'
      + '<div class="sp-stat"><span>每天计划</span><b>' + target + '<small> 页</small></b></div>'
      + '<div class="sp-stat"><span>今日计划</span><b>' + idx + '<small> / ' + total + ' 页</small></b></div></div>'
      + '<div class="sprint-planbar"><div class="bar"><div class="bar-fill" style="width:' + (total ? Math.round(idx / total * 100) : 0) + '%"></div></div><span>今日已记牢 <b>' + (plan.got || 0) + '</b> 页' + (missedN ? ' · 待巩固 <b>' + missedN + '</b> 页' : '') + '</span></div>'
      + '<div class="sprint-controls"><div class="chips"><span class="chip-label">计划范围</span><button class="chip' + (scope === 'all' ? ' on' : '') + '" data-action="sprint-scope" data-v="all">全部页 ' + poolAll.length + '</button><button class="chip' + (scope === 'hl' ? ' on' : '') + '" data-action="sprint-scope" data-v="hl">只排彩标页 ' + poolHl.length + '</button></div><button class="btn btn-ghost btn-sm" data-action="sprint-new">' + icon('refresh', 15) + '重新排今日计划</button></div></div>';
    var inner = '';
    if (active) {
      var t = sprintTripId(plan.ids[idx]), ch = t.ch, pg = t.pg, lv = pageLevel(pg);
      var paras = pg.p || [];
      var body = paras.length ? paras.map(function (pa) {
        var cl = 'para norm';
        if (paraHas(pa, 'core')) cl = 'para has-core'; else if (paraHas(pa, 'key')) cl = 'para has-key';
        return '<p class="' + cl + '">' + paraRunsHtml(pa.runs) + '</p>';
      }).join('') : '<div class="reader-empty"><b>这一页是纯图页</b><p>课件里没有可提取的文字。看着图，把结构、位置和名称在心里过一遍，再判断自己有没有记牢。</p></div>';
      if (!SPR_OPEN) {
        inner = '<div class="sprint-prompt card"><span class="prompt-badge">' + icon('eye', 15) + '先看图回忆</span><h3>这一页在讲什么？</h3><p>看过课件图后，先在心里过一遍整块内容：标题、结构名称、红笔标注的位置。想不起来，再翻面对照批注。</p><button class="btn btn-primary btn-lg" data-action="sprint-flip">' + icon('eye', 17) + '翻面对照批注</button><span class="prompt-kbd">点击图片也可以放大</span></div>';
      } else {
        var tags = (lv ? '<span class="tag ' + lv + '">' + (lv === 'core' ? '红笔重点' : '绿笔理解') + '</span>' : '<span class="tag plain">纯图 / 无彩标</span>');
        inner = '<div class="sprint-answer card"><div class="sprint-answer-head"><span class="eyebrow">翻面对照</span><div class="slide-tags">' + tags + '</div></div><div class="sprint-notes">' + body + '</div><div class="sprint-judge"><button class="btn btn-ghost judge-miss" data-action="sprint-miss">' + icon('x', 16) + '还没记住</button><button class="btn btn-primary judge-got" data-action="sprint-got">' + icon('check', 16) + '记牢了</button></div><div class="sprint-judge-hint">「记牢了」会计入今日进度并标记为已掌握；「还没记住」放进本轮巩固清单，稍后重刷。</div></div>';
      }
      inner = '<div class="sprint-stage' + (SPR_OPEN ? ' revealed' : '') + '"><div class="sprint-card card">'
        + '<div class="sprint-head"><span class="sprint-count">第 ' + (idx + 1) + ' / ' + total + ' 页</span><span class="sprint-src">' + esc(ch.name) + ' · P.' + pg.n + ' · ' + esc(titleOf(ch, pg)) + '</span></div>'
        + '<div class="sprint-fig-wrap"><button class="sprint-fig" type="button" data-action="deck-open" data-ch="' + ch.id + '" data-n="' + pg.n + '" aria-label="放大查看第 ' + pg.n + ' 页"><img class="sprint-img" src="' + slideSrc(ch.id, pg.n) + '" alt="' + esc(ch.name) + ' 第 ' + pg.n + ' 页" width="' + ((deckInfo(ch.id) || {}).w || 1600) + '" height="' + ((deckInfo(ch.id) || {}).h || 1200) + '"><span class="fig-zoom-hint">' + icon('search', 16) + '放大</span></button></div>'
        + inner + '</div></div>';
    } else {
      var doneTitle, doneSub, actions;
      if (!total) {
        doneTitle = pool.length ? '今天没有排到新页' : '这个范围已经全部掌握';
        doneSub = pool.length ? '今天的计划已经排完；可以重新排一份，或换一个范围。' : (scope === 'hl' && poolAll.length ? '彩标页都记牢了。可以切到「全部页」，把纯图页和正文也过一遍。' : '所有幻灯片都已掌握，可以去自测检验一下。');
        actions = '<button class="btn btn-primary" data-action="sprint-new">' + icon('refresh', 16) + '重新排今日计划</button>' + (scope === 'hl' && poolAll.length ? '<button class="btn btn-ghost" data-action="sprint-scope" data-v="all">' + icon('slides', 16) + '切到全部页</button>' : '') + '<a class="btn btn-ghost" href="#/quiz">' + icon('quiz', 16) + '去自测</a>';
      } else {
        doneTitle = '今日这一轮冲刺完成';
        doneSub = '记牢了 <b>' + (plan.got || 0) + '</b> 页' + (missedN ? '，还有 <b>' + missedN + '</b> 页没记住。先重刷这几页，再结束今天的冲刺。' : '，没有遗漏。今日计划里的每一页都已掌握。');
        actions = (missedN ? '<button class="btn btn-primary" data-action="sprint-retry">' + icon('refresh', 16) + '重刷没记住的 ' + missedN + ' 页</button>' : '') + '<button class="btn btn-ghost" data-action="sprint-new">' + icon('sprint', 16) + '再排一轮新计划</button><a class="btn btn-ghost" href="#/quiz">' + icon('quiz', 16) + '去自测</a>';
      }
      inner = '<div class="sprint-summary card"><div class="summary-seal">' + icon(missedN ? 'refresh' : 'check', 30) + '</div><div class="eyebrow">今日冲刺</div><h2>' + doneTitle + '</h2><p>' + doneSub + '</p>'
        + '<div class="sprint-sum-grid"><div><b>' + (plan.got || 0) + '</b><span>本轮记牢</span></div><div><b>' + missedN + '</b><span>还没记住</span></div><div><b>' + pool.length + '</b><span>剩余未掌握</span></div><div><b>' + S.today.count + '</b><span>今日总进度</span></div></div>'
        + '<div class="sprint-sum-actions">' + actions + '</div></div>';
    }
    view.innerHTML = '<div class="page sprint-page">' + pageHead('冲刺 · ' + ex.label + ' 考试 · ' + exLabel, titleTxt, desc, '') + overview + inner + '</div>';
    if (active) {
      var nextId = plan.ids[idx + 1];
      if (nextId) { var nt = sprintTripId(nextId); if (nt) { try { var im = new Image(); im.src = slideSrc(nt.ch.id, nt.pg.n); } catch (e) { /* ignore */ } } }
    }
  }

  /* ---------------- focus ---------------- */
  function pointsFiltered() {
    var q = (F.q || '').toLowerCase();
    return POINTS.filter(function (pt) {
      if (F.ch !== 'all' && pt.ch !== F.ch) return false;
      if (F.lv !== 'all' && pt.lv !== F.lv) return false;
      if (F.bm && !S.bookmarks[pt.id]) return false;
      if (q) {
        var hay = (pt.text + ' ' + pt.chName + ' ' + pt.title).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }
  function renderFocus(view) {
    var list = pointsFiltered(), shown = list.slice(0, F.limit);
    var allN = POINTS.length, coreN = POINTS.filter(function (p) { return p.lv === 'core'; }).length, keyN = allN - coreN;
    var chChips = '<a class="chip' + (F.ch === 'all' ? ' on' : '') + '" href="' + focusHash({ ch: 'all' }) + '">全部 ' + allN + '</a>' + CH.map(function (ch) {
      return '<a class="chip' + (F.ch === ch.id ? ' on' : '') + '" href="' + focusHash({ ch: ch.id }) + '">' + esc(ch.name) + ' · ' + CH_POINTS[ch.id].length + '</a>';
    }).join('');
    var lvChips = '<a class="chip' + (F.lv === 'all' ? ' on' : '') + '" href="' + focusHash({ lv: 'all' }) + '">全部 ' + allN + '</a>'
      + '<a class="chip core' + (F.lv === 'core' ? ' on' : '') + '" href="' + focusHash({ lv: 'core' }) + '">红笔核心 ' + coreN + '</a>'
      + '<a class="chip key' + (F.lv === 'key' ? ' on' : '') + '" href="' + focusHash({ lv: 'key' }) + '">绿笔理解 ' + keyN + '</a>';
    var bmCount = bookmarkCount();
    var cards = shown.map(function (pt) {
      var on = !!S.points[pt.id], bm = !!S.bookmarks[pt.id];
      var href = '#/learn/' + pt.ch + '?p=' + pt.page;
      return '<article class="point-card' + (on ? ' mastered' : '') + '">'
        + '<div class="point-head"><span class="point-level ' + pt.lv + '">' + (pt.lv === 'core' ? '红笔' : '绿笔') + '</span><span class="point-src">' + esc(pt.chName) + ' · P' + pt.page + ' · ' + esc(pt.title) + '</span>'
        + '<button class="bookmark-btn' + (bm ? ' on' : '') + '" data-action="bookmark" data-id="' + pt.id + '" aria-label="收藏" aria-pressed="' + bm + '" title="收藏">' + icon('bookmark', 17) + '</button></div>'
        + '<div class="point-main"><a class="point-thumb" href="' + href + '" aria-label="看原页 P.' + pt.page + '"><img loading="lazy" src="' + slideThumb(pt.ch, pt.page) + '" alt="' + esc(pt.chName) + ' P.' + pt.page + ' 课件"><span>' + icon('search', 13) + '看原页</span></a><div class="point-body">' + paraRunsHtml(pt.runs) + '</div></div>'
        + '<div class="point-actions"><a class="btn btn-ghost btn-sm" href="' + href + '">' + icon('book', 15) + '看原页</a><div class="sa-right"><button class="btn btn-ghost btn-sm" data-action="speak-point" data-id="' + pt.id + '">' + icon('sound', 15) + '朗读</button>'
        + '<button class="btn btn-ghost btn-sm master-btn' + (on ? ' on' : '') + '" data-action="point-master" data-id="' + pt.id + '">' + icon('check', 15) + (on ? '已背' : '标记已背') + '</button></div></div></article>';
    }).join('');
    var listHtml = list.length
      ? '<div class="point-list' + (F.mask ? ' mask-on' : '') + '" id="point-list">' + cards + '</div>' + (list.length > F.limit ? '<div class="load-more"><button class="btn btn-ghost" data-action="focus-more">再加载 24 条（还有 ' + (list.length - F.limit) + ' 条）</button></div>' : '')
      : '<div class="card empty"><div class="empty-ico">' + icon('search', 22) + '</div><b>没有找到匹配的重点</b><p>换个关键词，或者清空筛选看看全部彩标。</p><a class="btn btn-ghost btn-sm" href="#/focus">清空筛选</a></div>';
    view.innerHTML = '<div class="page">' + pageHead('重点 · 全站彩标', '红笔是考点，绿笔是理解', '把 ' + CH.length + ' 章里的彩标片段全部拆出来：共 <b>' + allN + '</b> 条，其中红笔核心 ' + coreN + ' 条、绿笔理解 ' + keyN + ' 条。打开「遮住彩字」逐条回忆，点一下色块揭示答案。', '')
      + '<div class="filter-panel card"><div class="chapter-scroller" aria-label="按章节筛选">' + chChips + '</div>'
      + '<div class="filter-row"><div class="chips">' + lvChips + '</div><a class="chip' + (F.bm ? ' on' : '') + '" href="' + focusHash({ bm: !F.bm }) + '">' + icon('bookmark', 13) + '只看收藏 ' + bmCount + '</a></div>'
      + '<div class="filter-row"><div class="search-box">' + icon('search', 16) + '<input type="search" id="focus-q" placeholder="搜一搜：胸骨角 / 内囊 / 12 对" value="' + esc(F.q) + '" aria-label="搜索重点">' + (F.q ? '<button class="search-clear" data-action="focus-clear" aria-label="清空搜索">' + icon('x', 14) + '</button>' : '') + '</div><button class="search-go" data-action="focus-search">搜索</button>'
      + '<label class="switch"><input type="checkbox" id="focus-mask"' + (F.mask ? ' checked' : '') + '><span class="track"></span><span>遮住彩字</span></label></div>'
      + '<div class="filter-row">' + (F.q ? '<span class="focus-search-chip">搜索「' + esc(F.q) + '」<button data-action="focus-clear" aria-label="清除">' + icon('x', 12) + '</button></span>' : '') + '<span class="toolbar-note">找到 <b>' + list.length + '</b> 条 · 已显示 ' + shown.length + ' 条</span><a class="sec-link" style="margin-left:auto" href="#/focus">重置筛选</a></div></div>'
      + listHtml + '</div>';
    bindFocus(view);
  }
  function bindFocus(view) {
    var input = $('#focus-q', view);
    if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(focusHash({ q: input.value.trim() })); sfx('click'); } });
    var mask = $('#focus-mask', view);
    if (mask) mask.addEventListener('change', function () { sfx('toggle'); go(focusHash({ mask: mask.checked })); });
    var input2 = $('#focus-q', view);
    if (input2) input2.addEventListener('search', function () { if (!input2.value) go(focusHash({ q: '' })); });
  }

  /* ---------------- quiz ---------------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function quizPool() {
    return QITEMS.filter(function (q) {
      if (QZ.chapter !== 'all' && q.ch !== QZ.chapter) return false;
      if (QZ.level !== 'all' && q.lv !== QZ.level) return false;
      return true;
    });
  }
  function distractorsFor(item, n) {
    var ans = item.answer, same = [], glob = [], seen = {};
    seen[ans] = true;
    QITEMS.forEach(function (o) {
      if (!o.answer || o.answer === ans || o.answer.length > 40) return;
      if (item.before.indexOf(o.answer) >= 0 || item.after.indexOf(o.answer) >= 0) return;
      var score = 0;
      if (o.ch === item.ch) score += 3;
      if (o.lv === item.lv) score += 1;
      var diff = Math.abs(o.answer.length - ans.length);
      score -= diff * 0.8;
      if (diff <= 2) score += 1.5;
      if (o.answer.indexOf(ans) >= 0 || ans.indexOf(o.answer) >= 0) score -= 4;
      if (o.lv === 'core') score += 0.3;
      var rec = { a: o.answer, score: score + Math.random() * 2.2 };
      if (o.ch === item.ch) same.push(rec); else glob.push(rec);
    });
    function uniq(arr) { var s = {}; return arr.filter(function (r) { if (s[r.a]) return false; s[r.a] = true; return true; }); }
    same = uniq(same); glob = uniq(glob);
    same.sort(function (a, b) { return b.score - a.score; });
    glob.sort(function (a, b) { return b.score - a.score; });
    var out = [], picked = {};
    var topSame = shuffle(same.slice(0, 10));
    topSame.forEach(function (r) { if (out.length < n && !picked[r.a]) { picked[r.a] = true; out.push(r.a); } });
    var topGlob = shuffle(glob.slice(0, 18));
    topGlob.forEach(function (r) { if (out.length < n && !picked[r.a]) { picked[r.a] = true; out.push(r.a); } });
    if (out.length < n) {
      shuffle(glob).forEach(function (r) { if (out.length < n && !picked[r.a]) { picked[r.a] = true; out.push(r.a); } });
    }
    return out;
  }
  function makeQuestion(item) {
    var ds = distractorsFor(item, 3);
    if (ds.length < 3) return null;
    var opts = shuffle([item.answer].concat(ds));
    return { q: item, opts: opts, ans: opts.indexOf(item.answer), chosen: undefined };
  }
  function startQuiz() {
    var pool = quizPool();
    if (pool.length < 4) { toast('这个范围的彩标太少，换一个范围试试'); return; }
    var n = Math.min(QZ.count, pool.length);
    var picked = shuffle(pool), items = [];
    for (var i = 0; i < picked.length && items.length < n; i++) {
      var mq = makeQuestion(picked[i]);
      if (mq) items.push(mq);
    }
    if (items.length < 4) { toast('这个范围可挖空的题不足 4 道，换一个范围试试'); return; }
    quiz = { items: items, i: 0, score: 0, wrong: [], done: false };
    sfx('click');
    paintView(currentRoute);
  }
  function renderQuiz(view) {
    if (!quiz) { renderQuizSetup(view); return; }
    if (quiz.done) { view.innerHTML = quizSummaryHtml(); return; }
    var total = quiz.items.length, it = quiz.items[quiz.i], q = it.q;
    var answered = it.chosen !== undefined;
    var correct = answered && it.chosen === it.ans;
    var opts = it.opts.map(function (o, j) {
      var cls = 'option';
      if (answered) {
        if (j === it.ans) cls += ' correct';
        else if (j === it.chosen) cls += ' wrong';
        else cls += ' dim';
      }
      return '<button class="' + cls + '" data-action="quiz-opt" data-i="' + j + '"' + (answered ? ' disabled' : '') + '><span class="option-key">' + 'ABCD'[j] + '</span><span>' + esc(o) + '</span></button>';
    }).join('');
    var explain = '';
    if (answered) {
      explain = '<div class="q-explain' + (correct ? '' : ' wrong') + '"><span class="ans-line">' + (correct ? '答对了，原句是：' : '正确答案：<b>' + esc(q.answer) + '</b> · 原句：') + '</span>' + paraRunsHtml(q.runs) + '</div>';
    }
    var progress = Math.round((quiz.i + (answered ? 1 : 0)) / total * 100);
    view.innerHTML = '<div class="page"><div class="quiz-shell">'
      + '<div class="quiz-top"><span class="quiz-step">第 ' + (quiz.i + 1) + ' / ' + total + ' 题 · 已答对 ' + quiz.score + '</span><button class="quiz-exit" data-action="quiz-exit">' + icon('x', 14) + '退出自测</button></div>'
      + '<div class="quiz-meter bar"><div class="bar-fill" style="width:' + progress + '%;background:var(--red)"></div></div>'
      + '<div class="q-card"><div class="q-source">' + esc(q.chName) + ' · P' + q.page + ' · ' + (q.lv === 'core' ? '红笔核心' : '绿笔理解') + ' · ' + esc(q.title) + '</div>'
      + '<div class="q-text">' + esc(q.before) + '<span class="q-blank">?</span>' + esc(q.after) + '</div>'
      + '<div class="options">' + opts + '</div>' + explain + '</div>'
      + '<div class="quiz-foot"><span class="quiz-score-note">' + (answered ? (correct ? '答对了 · 今日进度 +1' : '别急，回看原句再记一遍') : '从四个选项里挑一个，点击即判分') + '</span>' + (answered ? '<button class="btn btn-primary" data-action="quiz-next">' + (quiz.i === total - 1 ? '查看结果' : '下一题') + icon('arrowR', 16) + '</button>' : '') + '</div>'
      + '</div></div>';
  }
  function renderQuizSetup(view) {
    var pool = quizPool();
    var chChips = '<button class="chip' + (QZ.chapter === 'all' ? ' on' : '') + '" data-action="qz-chapter" data-v="all">全部章节</button>' + CH.map(function (ch) {
      return '<button class="chip' + (QZ.chapter === ch.id ? ' on' : '') + '" data-action="qz-chapter" data-v="' + ch.id + '">' + esc(ch.name) + '</button>';
    }).join('');
    var lvChips = [['all', '全部彩标'], ['core', '红笔核心'], ['key', '绿笔理解']].map(function (x) {
      return '<button class="chip' + (QZ.level === x[0] ? ' on' : '') + '" data-action="qz-level" data-v="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
    var countChips = [10, 20].map(function (n) {
      return '<button class="chip' + (QZ.count === n ? ' on' : '') + '" data-action="qz-count" data-v="' + n + '">' + n + ' 题</button>';
    }).join('');
    var best = S.quiz && S.quiz.best ? S.quiz.best + '%' : '—';
    var attempts = S.quiz && S.quiz.attempts ? S.quiz.attempts : 0;
    view.innerHTML = '<div class="page">' + pageHead('自测 · 红笔挖空', '遮住红笔，四个选项里挑一个', '题目不是手写的：程序把你课程里的红笔、绿笔片段挖成空，再从同章重点里挑三个干扰项。<b>答对一题，今日进度 +1</b>。', '')
      + '<div class="card quiz-setup">'
      + '<div class="setup-block"><span class="setup-label">范围 · 章节</span><div class="chips">' + chChips + '</div></div>'
      + '<div class="setup-block"><span class="setup-label">颜色 · 只看哪类批注</span><div class="chips">' + lvChips + '</div><div class="setup-hint">红笔多为考点，绿笔多为理解与分类。第一遍建议先选「红笔核心」，第二遍再试「全部彩标」。</div></div>'
      + '<div class="setup-block"><span class="setup-label">题量</span><div class="chips">' + countChips + '</div></div>'
      + '<div class="quiz-score-note">当前范围共 <b>' + pool.length + '</b> 道可挖空题 · 历史最佳 <b>' + best + '</b> · 已测 ' + attempts + ' 组 · 已掌握重点 ' + overallProgress().masteredPoints + ' 条</div>'
      + '<div class="setup-actions"><a class="btn btn-ghost" href="#/focus">' + icon('focus', 15) + '先去背重点</a><button class="btn btn-primary" data-action="quiz-start">' + icon('play', 16) + '开始自测</button></div>'
      + '</div></div>';
  }
  function quizSummaryHtml() {
    var total = quiz.items.length, pct = Math.round(quiz.score / total * 100);
    var title, desc;
    if (pct >= 90) { title = '红笔已经长在你脑子里了'; desc = '这一组几乎全对。可以换「全部彩标」或更大的题量，把绿笔的理解题也收进来。'; }
    else if (pct >= 75) { title = '很稳，再扫一遍错题'; desc = '大部分考点已经认得出。把下面错题的原句读一遍，再换一组巩固。'; }
    else if (pct >= 60) { title = '基础在手，细节再补'; desc = '方向是对的，错的题多半是相近概念。点进原章节，把那一页的上下文再看一眼。'; }
    else { title = '别急，先把红笔原文再读一遍'; desc = '挖空比认读难，错得多说明还没形成提取记忆。去「重点」页遮住彩字练两轮，再回来。'; }
    var R = 62, CIR = 2 * Math.PI * R;
    var wrongHtml = '';
    if (quiz.wrong.length) {
      wrongHtml = '<div class="wrong-review"><h3>错题回看（' + quiz.wrong.length + '）</h3>' + quiz.wrong.map(function (w) {
        var q = w.item.q;
        return '<div class="wrong-item"><div>' + esc(q.before) + ' <span class="q-blank">?</span> ' + esc(q.after) + '</div><div class="wi-ans">正确答案：' + esc(q.answer) + ' · 你选了：' + esc(w.item.opts[w.chosen]) + '</div><span class="wi-src">' + esc(q.chName) + ' · P' + q.page + ' · ' + esc(q.title) + '</span></div>';
      }).join('') + '</div>';
    }
    return '<div class="page"><div class="card quiz-summary">'
      + '<div class="score-ring"><svg class="ring" width="150" height="150" viewBox="0 0 150 150" aria-hidden="true"><defs><linearGradient id="quizGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C23A2E"/><stop offset="1" stop-color="#E9A23B"/></linearGradient></defs><circle class="ring-track" cx="75" cy="75" r="' + R + '" stroke-width="10"/><circle class="ring-val" cx="75" cy="75" r="' + R + '" stroke-width="10" style="stroke:url(#quizGrad)" stroke-dasharray="' + CIR.toFixed(1) + '" stroke-dashoffset="' + (CIR * (1 - pct / 100)).toFixed(1) + '"/></svg><div class="score-big">' + pct + '<small>%</small></div></div>'
      + '<h2 class="summary-title">' + title + '</h2><p class="summary-desc">答对 ' + quiz.score + ' / ' + total + ' 题。' + desc + '</p>'
      + '<div class="summary-actions"><button class="btn btn-primary" data-action="quiz-restart">' + icon('refresh', 16) + '再来一组</button><button class="btn btn-ghost" data-action="quiz-setup">' + icon('settings', 16) + '换个范围</button><a class="btn btn-ghost" href="#/focus">' + icon('focus', 15) + '去背重点</a></div>'
      + wrongHtml + '</div></div>';
  }
  function answerQuiz(i) {
    if (!quiz || quiz.done) return;
    var it = quiz.items[quiz.i];
    if (!it || it.chosen !== undefined) return;
    it.chosen = i;
    if (i === it.ans) { quiz.score++; bumpToday(); sfx('correct'); }
    else { quiz.wrong.push({ item: it, chosen: i }); sfx('wrong'); }
    paintView(currentRoute);
  }
  function nextQuiz() {
    if (!quiz || quiz.done) return;
    var it = quiz.items[quiz.i];
    if (!it || it.chosen === undefined) return;
    if (quiz.i >= quiz.items.length - 1) {
      quiz.done = true;
      var total = quiz.items.length, pct = Math.round(quiz.score / total * 100);
      S.quiz.attempts = (S.quiz.attempts || 0) + 1;
      if (pct > (S.quiz.best || 0)) S.quiz.best = pct;
      save();
      sfx('complete');
      if (pct >= 80) confetti(70);
      paintView(currentRoute);
      try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    } else {
      quiz.i++;
      paintView(currentRoute);
      try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    }
  }

  /* ---------------- bank ---------------- */
  var MCQ_MAP = {};
  (A.mcq || []).forEach(function (q) { MCQ_MAP[q.id] = q; });
  function renderBank(view) {
    var tabs = [['mcq', '选择题'], ['fill', '填空题'], ['qa', '问答题'], ['terms', '名词解释']];
    var counts = { mcq: (A.mcq || []).length, fill: (A.fill || []).length, qa: (A.qa || []).length, terms: (A.terms || []).length };
    var data = bankDataAll(), list = bankFilter(data), shown = list.slice(0, B.limit);
    var cards = shown.map(function (x, i) {
      if (B.tab === 'mcq') return mcqCard(x, i);
      if (B.tab === 'fill') return fillCard(x, i);
      if (B.tab === 'qa') return qaCard(x, i);
      return termCard(x, i);
    }).join('');
    var chapterOpts = '<option value="all">全部章节</option>' + (A.chapters || []).map(function (c) {
      return '<option value="' + c.id + '"' + (B.chapter === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
    view.innerHTML = '<div class="page">' + pageHead('题库 · ' + bankTotalAll() + ' 题', '把旧题库接进新界面', '选择、填空、问答、名词解释四类题，按课程章节筛。题目为公开学习资料，答案点击即现，适合第二遍复习时查漏。', '')
      + '<div class="bank-tabs">' + tabs.map(function (t) {
        return '<button class="bank-tab' + (B.tab === t[0] ? ' on' : '') + '" data-action="bank-tab" data-tab="' + t[0] + '">' + t[1] + '<span class="n">' + counts[t[0]] + '</span></button>';
      }).join('') + '</div>'
      + '<div class="bank-toolbar"><select class="select" id="bank-chapter" aria-label="按章节筛选">' + chapterOpts + '</select><span class="hint">共 ' + list.length + ' 题 · 已显示 ' + shown.length + ' 题</span></div>'
      + (cards || '<div class="card empty"><div class="empty-ico">' + icon('bank', 22) + '</div><b>这一章暂时没有这类题</b><p>换一个章节，或切到别的题型看看。</p></div>')
      + (list.length > B.limit ? '<div class="load-more"><button class="btn btn-ghost" data-action="bank-more">再加载 ' + BANK_LIMIT + ' 题（还有 ' + (list.length - B.limit) + ' 题）</button></div>' : '')
      + '</div>';
    bindBank(view);
  }
  function bankDataAll() {
    if (B.tab === 'mcq') return A.mcq || [];
    if (B.tab === 'fill') return A.fill || [];
    if (B.tab === 'qa') return A.qa || [];
    return A.terms || [];
  }
  function bankFilter(data) {
    if (B.chapter === 'all') return data;
    return data.filter(function (x) { return x.chapter === B.chapter; });
  }
  function mcqCard(q, i) {
    var picked = B.picked[q.id], answered = picked !== undefined;
    var opts = (q.opts || []).map(function (o, j) {
      var cls = 'mcq-opt';
      if (answered) {
        cls += ' done';
        if (j === q.ans) cls += ' correct'; else if (j === picked) cls += ' wrong'; else cls += ' dim';
      }
      return '<button class="' + cls + '" data-action="bank-mcq" data-id="' + esc(q.id) + '" data-i="' + j + '"><span class="k">' + 'ABCDE'[j] + '</span><span>' + esc(o) + '</span></button>';
    }).join('');
    var expText = '<b>答案：' + 'ABCDE'[q.ans] + '. ' + esc((q.opts || [])[q.ans] || '') + '</b>' + (q.exp ? ' · ' + esc(q.exp) : '');
    return '<div class="bank-card" data-card="' + esc(q.id) + '"><div class="bank-q"><span class="q-num">' + (i + 1) + '.</span><span class="q-txt">' + esc(q.q) + '<span class="bank-meta">' + esc(legacyName(q.chapter)) + ' · 单选</span></span></div><div class="mcq-options">' + opts + '</div><div class="bank-exp' + (answered ? ' show' : '') + '">' + expText + '</div></div>';
  }
  function fillCard(f, i) {
    var bi = 0;
    var html = esc(f.text || '').replace(/\{([^}]*)\}/g, function (m, ans) {
      bi++;
      return '<button class="blank-inline" data-action="bank-blank" data-ans="' + esc(ans) + '" aria-label="点击显示答案">?</button>';
    });
    return '<div class="bank-card" data-card="' + esc(f.id) + '"><div class="bank-tags" style="margin-bottom:8px"><span class="bank-tag">' + esc(legacyName(f.chapter)) + ' · 填空</span><span class="bank-tag">第 ' + (i + 1) + ' 题</span></div><div class="fill-text">' + html + '</div><div class="bank-actions"><button class="btn btn-ghost btn-sm" data-action="fill-all" data-id="' + esc(f.id) + '">' + icon('eye', 15) + '显示全部</button></div></div>';
  }
  function qaCard(q, i) {
    var open = !!qaOpen[q.id];
    var pts = (q.points || []).map(function (pt) { return '<span class="pt-chip">' + esc(pt.k) + (pt.t ? ' · ' + esc(pt.t) : '') + '</span>'; }).join('');
    var tags = (q.tags || []).map(function (t) { return '<span class="bank-tag">' + esc(t) + '</span>'; }).join('');
    return '<div class="bank-card" data-card="' + esc(q.id) + '"><div class="bank-q"><span class="q-num">' + (i + 1) + '.</span><span class="q-txt">' + esc(q.q) + '<span class="bank-meta">' + esc(legacyName(q.chapter)) + (q.star ? ' · ' + '★'.repeat(Math.min(5, q.star)) : '') + '</span></span></div>'
      + '<div class="bank-actions"><button class="btn btn-ghost btn-sm" data-action="qa-toggle" data-id="' + esc(q.id) + '">' + icon('eye', 15) + (open ? '收起答案' : '看答案') + '</button></div>'
      + '<div class="answer-box' + (open ? ' show' : '') + '"><b>答题要点：</b>' + esc(q.a || '') + (pts ? '<div>' + pts + '</div>' : '') + '</div>'
      + (tags ? '<div class="bank-tags" style="margin-top:9px">' + tags + '</div>' : '') + '</div>';
  }
  function termCard(t, i) {
    var tags = (t.tags || []).map(function (x) { return '<span class="bank-tag">' + esc(x) + '</span>'; }).join('');
    var clozes = (t.clozes || []).map(function (x) { return '<span class="bank-tag">' + esc(x) + '</span>'; }).join('');
    return '<div class="bank-card" data-card="' + esc(t.id) + '"><div class="term-head"><span class="term-word">' + esc(t.term) + '</span>' + (t.en ? '<span class="term-en">' + esc(t.en) + '</span>' : '') + '<span class="bank-meta" style="margin-left:auto">' + esc(legacyName(t.chapter)) + ' · 第 ' + (i + 1) + ' 条</span></div><div class="fill-text" style="font-size:14.5px;line-height:1.85">' + esc(t.def || '') + '</div>'
      + ((tags || clozes) ? '<div class="bank-tags" style="margin-top:9px">' + tags + clozes + '</div>' : '') + '</div>';
  }
  function bindBank(view) {
    var sel = $('#bank-chapter', view);
    if (sel) sel.addEventListener('change', function () { B.chapter = sel.value; B.limit = BANK_LIMIT; paintView(currentRoute); });
  }
  function answerMCQ(btn) {
    var id = btn.dataset.id, i = +btn.dataset.i;
    if (!id || B.picked[id] !== undefined) return;
    var q = MCQ_MAP[id]; if (!q) return;
    B.picked[id] = i;
    var card = btn.closest('.bank-card');
    if (card) {
      $$('.mcq-opt', card).forEach(function (b, j) {
        b.classList.add('done');
        if (j === q.ans) b.classList.add('correct'); else if (j === i) b.classList.add('wrong'); else b.classList.add('dim');
      });
      var exp = $('.bank-exp', card);
      if (exp) {
        exp.classList.add('show');
        exp.innerHTML = '<b>答案：' + 'ABCDE'[q.ans] + '. ' + esc((q.opts || [])[q.ans] || '') + '</b>' + (q.exp ? ' · ' + esc(q.exp) : '');
      }
    }
    sfx(i === q.ans ? 'correct' : 'wrong');
  }
  function revealFill(btn) {
    if (!btn || btn.classList.contains('revealed')) return;
    btn.textContent = btn.getAttribute('data-ans') || '';
    btn.classList.add('revealed');
  }
  function toggleQA(btn) {
    var id = btn.dataset.id, card = btn.closest('.bank-card');
    if (!card) return;
    var box = $('.answer-box', card); if (!box) return;
    var open = !box.classList.contains('show');
    box.classList.toggle('show', open);
    if (open) { qaOpen[id] = true; btn.innerHTML = icon('eye', 15) + '收起答案'; }
    else { delete qaOpen[id]; btn.innerHTML = icon('eye', 15) + '看答案'; }
    sfx('click');
  }

  /* ---------------- atlas ---------------- */
  function renderAtlas(view) {
    var is3d = AT.tab === '3d';
    var imagesHtml = '<div class="img-grid">' + IMAGES.map(function (im, i) {
      var contain = /\.svg$/.test(im.file || '');
      return '<button class="img-card" data-action="lightbox" data-idx="' + i + '"><span class="img-thumb' + (contain ? ' contain' : '') + '"><img loading="lazy" src="assets/img/' + esc(im.file) + '" alt="' + esc(im.title) + '"></span><span class="img-info"><span class="img-title">' + esc(im.title) + '</span><span class="img-desc">' + esc(im.desc || '') + '</span></span></button>';
    }).join('') + '</div>';
    var m3Html = '<div class="atlas-3d-wrap card"><div class="m3-chips" id="m3chips"></div><div class="m3-stage" id="m3stage"><span class="m3-hint" id="m3hint">正在准备 3D 模型…</span></div><div class="m3-tools" id="m3tools"></div><div class="m3-parts" id="m3parts"></div><div class="m3-info" id="m3info"></div><div class="m3-note">模型来自 BodyParts3D（© DBCLS，CC BY-SA 2.1 JP），已抽稀压缩。拖拽旋转，滚轮缩放，点选结构可看名称；部分默认隐藏的结构（如心室壁）不在此列出。</div></div>';
    view.innerHTML = '<div class="page">' + pageHead('图谱 · 图与模型', '先认图，再认结构', '24 张解剖图与手绘通路图，加上 11 个可旋转的 3D 模型。图片点击放大；模型首次打开时才加载，之后会被浏览器缓存。', '')
      + '<div class="seg atlas-tabs" style="margin-bottom:16px"><button class="seg-btn' + (!is3d ? ' on' : '') + '" data-action="atlas-tab" data-v="images">图谱 ' + IMAGES.length + '</button><button class="seg-btn' + (is3d ? ' on' : '') + '" data-action="atlas-tab" data-v="3d">3D 模型 11</button></div>'
      + (is3d ? m3Html : imagesHtml) + '</div>';
    if (is3d) ensureM3();
  }

  /* ---------------- settings ---------------- */
  function ttsLabel(r) { return (Math.round(r * 100) / 100) + '×'; }
  function setRow(label, hint, control) {
    return '<div class="set-row"><div><div class="set-label">' + label + '</div><div class="set-hint">' + hint + '</div></div><div class="set-control">' + control + '</div></div>';
  }
  function renderSettings(view) {
    var ov = overallProgress();
    view.innerHTML = '<div class="page">' + pageHead('设置 · 偏好与数据', '让这个站顺手一点', '偏好只保存在当前浏览器的 localStorage 里，不会上传。换设备请用下方导出备份。', '')
      + '<div class="settings-grid">'
      + '<div class="card set-card"><h2>' + icon('sun', 19) + '外观与动效</h2><div class="set-desc">浅色是纸墨与红笔，深色是夜读模式；所有颜色和进度都随主题切换。</div>'
      + setRow('主题', '浅色 / 深色', '<div class="seg"><button class="seg-btn' + (S.theme === 'light' ? ' on' : '') + '" data-action="set-theme" data-v="light">浅色</button><button class="seg-btn' + (S.theme === 'dark' ? ' on' : '') + '" data-action="set-theme" data-v="dark">深色</button></div>')
      + setRow('界面动效', '翻页、揭示、彩带；关闭后瞬间切换', '<label class="switch"><input type="checkbox" id="set-motion"' + (S.motion ? ' checked' : '') + '><span class="track"></span><span id="set-motion-label">' + (S.motion ? '开启' : '关闭') + '</span></label>')
      + '</div>'
      + '<div class="card set-card"><h2>' + icon('sound', 19) + '声音与朗读</h2><div class="set-desc">音效由 Web Audio 实时合成，不加载任何音频文件；朗读使用浏览器自带的中文语音。</div>'
      + setRow('音效', '点击、翻页、答对/答错与完成', '<label class="switch"><input type="checkbox" id="set-sound"' + (S.sound ? ' checked' : '') + '><span class="track"></span><span id="set-sound-label">' + (S.sound ? '已开启' : '已关闭') + '</span></label><button class="btn btn-ghost btn-sm" data-action="test-sound">' + icon('play', 14) + '试听</button>')
      + setRow('朗读', '在重点、章节页用系统语音读出来', '<label class="switch"><input type="checkbox" id="set-speech"' + (S.speech ? ' checked' : '') + '><span class="track"></span><span id="set-speech-label">' + (S.speech ? '已开启' : '已关闭') + '</span></label>')
      + setRow('朗读速度', '0.7× 到 1.5×', '<input class="range" type="range" id="set-rate" min="0.7" max="1.5" step="0.05" value="' + S.ttsRate + '" aria-label="朗读速度"><b class="muted" id="rate-val" style="font-family:var(--font-mono);font-size:12px;min-width:42px;text-align:right">' + ttsLabel(S.ttsRate) + '</b>')
      + '<div class="set-hint">提示：朗读依赖浏览器中文语音（zh-CN），桌面版 Chrome / Edge 通常可用；手机端需系统装有中文语音包。</div>'
      + '</div>'
      + '<div class="card set-card"><h2>' + icon('clock', 19) + '考试日期与冲刺</h2><div class="set-desc">冲刺页按考试日期和尚未掌握的页数，自动算出每天要拿下的页数。</div>'
      + setRow('考试日期', '默认 12 月 24 日；修改后会按新日期重新排今天的冲刺计划', '<input class="input" type="date" id="set-exam" value="' + esc(S.examDate || '') + '" aria-label="考试日期">')
      + '<div class="set-hint">今天距考试 ' + (examInfo().days >= 0 ? examInfo().days + ' 天' : '已结束 ' + Math.abs(examInfo().days) + ' 天') + '。剩余天数按自然日计算，至少按 1 天排计划；每天第一次打开冲刺会重新排一轮。</div></div>'
      + '<div class="card set-card"><h2>' + icon('target', 19) + '每日目标</h2><div class="set-desc">自测每答对一题或冲刺每记牢一页记 1 次，达到目标后首页的今日圆环会闭合。</div>'
      + setRow('每日学习进度', '建议 8–20，量力而行', '<input class="range" type="range" id="set-goal" min="3" max="40" step="1" value="' + S.goal + '" aria-label="每日目标"><b class="muted" id="goal-val" style="font-family:var(--font-mono);font-size:12px;min-width:24px;text-align:right">' + S.goal + '</b>')
      + '<div class="set-stats"><div class="set-stat"><b>' + S.streak.days + '</b><span>连续天数</span></div><div class="set-stat"><b>' + S.today.count + '</b><span>今日已答对</span></div><div class="set-stat"><b>' + (S.quiz.best || 0) + '%</b><span>自测最佳</span></div></div>'
      + '</div>'
      + '<div class="card set-card"><h2>' + icon('book', 19) + '学习进度</h2><div class="set-desc">已掌握页面、已背重点、收藏与自测记录都保存在本机浏览器。</div>'
      + '<div class="set-stats"><div class="set-stat"><b>' + ov.masteredSlides + '</b><span>已掌握页</span></div><div class="set-stat"><b>' + ov.masteredPoints + '</b><span>已背重点</span></div><div class="set-stat"><b>' + bookmarkCount() + '</b><span>收藏</span></div></div>'
      + '<div class="set-row"><div><div class="set-label">导出学习进度</div><div class="set-hint">生成一个 JSON 文件，包含进度与偏好，方便备份。</div></div><button class="btn btn-ghost btn-sm" data-action="export-data">' + icon('download', 15) + '导出 JSON</button></div>'
      + '<div class="set-row"><div><div class="set-label">清空学习进度</div><div class="set-hint">清空页面掌握、已背重点、收藏与自测成绩；外观、声音与考试日期保留。</div></div><button class="btn btn-danger btn-sm" data-action="reset-data">' + icon('trash', 15) + '清空</button></div>'
      + '</div>'
      + '<div class="card set-card"><h2>' + icon('info', 19) + '关于</h2><div class="set-desc">一份按老师批注颜色组织的系统解剖学复习站，配课件原图与考前冲刺。</div><div class="about-list">'
      + '<div><b>内容来源：</b>' + CH.length + ' 份系统解剖学课程 PPT / PDF，共 ' + STATS.slides + ' 张幻灯片原图；红、绿、蓝按原文颜色还原，页面文字与标题由程序自动提取，仅作复习辅助。</div>'
      + '<div><b>学习结构：</b>课件浏览（缩略图墙 + 全屏大图）→ 图文对照学习（左图右批注）→ 考前冲刺（按考试日期与未掌握页数每日排计划，先看图回忆再翻面对照）。</div>'
      + '<div><b>3D 模型：</b>BodyParts3D（© DBCLS，CC BY-SA 2.1 JP），已抽稀压缩。</div>'
      + '<div><b>题库与图谱：</b>公开学习资料，仅供个人学习使用。</div>'
      + '<div><b>数据存储：</b>全部保存在本机浏览器 localStorage，不联网、不上传。</div></div>'
      + '<div class="about-sign">关胜涵 制作<small>解剖批注 · 系统解剖学学习站</small></div></div>'
      + '</div></div>';
    bindSettings(view);
  }
  function bindSettings(view) {
    var m = $('#set-motion', view);
    if (m) m.addEventListener('change', function () {
      S.motion = m.checked; save(); applyPrefs();
      var l = $('#set-motion-label'); if (l) l.textContent = S.motion ? '开启' : '关闭';
      initReveal(); if (S.motion) sfx('toggle');
    });
    var snd = $('#set-sound', view);
    if (snd) snd.addEventListener('change', function () {
      S.sound = snd.checked; save();
      var l = $('#set-sound-label'); if (l) l.textContent = S.sound ? '已开启' : '已关闭';
      if (S.sound) sfx('toggle');
      renderTopbar(currentRoute);
    });
    var sp = $('#set-speech', view);
    if (sp) sp.addEventListener('change', function () {
      S.speech = sp.checked; save();
      if (!S.speech) stopSpeak();
      var l = $('#set-speech-label'); if (l) l.textContent = S.speech ? '已开启' : '已关闭';
      toast(S.speech ? '朗读已开启' : '朗读已关闭');
    });
    var rate = $('#set-rate', view);
    if (rate) {
      rate.addEventListener('input', function () {
        S.ttsRate = parseFloat(rate.value) || 1;
        var l = $('#rate-val'); if (l) l.textContent = ttsLabel(S.ttsRate);
      });
      rate.addEventListener('change', function () { S.ttsRate = parseFloat(rate.value) || 1; save(); });
    }
    var exam = $('#set-exam', view);
    if (exam) exam.addEventListener('change', function () {
      var pd = parseDayStr(exam.value);
      if (!pd) { toast('请选择有效的考试日期'); exam.value = S.examDate || ''; return; }
      S.examDate = exam.value; SPR_OPEN = false; newSprintPlan(); save(); sfx('toggle');
      toast('考试日期已改为 ' + pd.m + ' 月 ' + pd.d + ' 日，冲刺计划已重排');
      paintView(currentRoute);
    });
    var goal = $('#set-goal', view);
    if (goal) {
      goal.addEventListener('input', function () {
        S.goal = Math.max(3, Math.min(40, parseInt(goal.value, 10) || 12));
        var l = $('#goal-val'); if (l) l.textContent = S.goal;
        refreshChromeCounts();
      });
      goal.addEventListener('change', function () { S.goal = Math.max(3, Math.min(40, parseInt(goal.value, 10) || 12)); save(); refreshChromeCounts(); });
    }
  }
  function exportData() {
    var data = { app: 'anatomy-notes', version: 2, exportedAt: new Date().toISOString(), state: S };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'anatomy-notes-' + dayStr() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
    toast('已导出学习进度'); sfx('click');
  }
  function resetProgress() {
    var keep = { theme: S.theme, sound: S.sound, speech: S.speech, motion: S.motion, goal: S.goal, ttsRate: S.ttsRate, examDate: S.examDate };
    S = defaultState();
    Object.keys(keep).forEach(function (k) { S[k] = keep[k]; });
    ensureToday(); save(); applyPrefs(); stopSpeak();
    renderTopbar(currentRoute); paintView(currentRoute);
    toast('学习进度已清空');
  }

  function readerGo(chId, n) {
    var ch = CHMAP[chId]; if (!ch) return;
    var pg = findPage(ch, n); if (!pg) return;
    S.lastPages[chId] = pg.n; S.lastChapter = chId; save();
    go('#/learn/' + chId + '?p=' + pg.n);
  }
  function scrollToSprintTop() {
    var el = $('.sprint-card');
    if (!el) { try { window.scrollTo({ top: 0, behavior: S.motion ? 'smooth' : 'auto' }); } catch (e) { window.scrollTo(0, 0); } return; }
    var y = Math.max(0, el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - 76);
    try { window.scrollTo({ top: y, behavior: S.motion ? 'smooth' : 'auto' }); } catch (e) { window.scrollTo(0, y); }
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var hl = t.closest('.hl');
    if (hl && hl.closest('.mask-on')) {
      if (!hl.classList.contains('revealed')) { hl.classList.add('revealed'); sfx('reveal'); }
      return;
    }
    var ae = t.closest('[data-action]');
    if (!ae) {
      var link = t.closest('a[href^="#/"]');
      if (link && $('#modal') && $('#modal').classList.contains('open')) closeModal();
      return;
    }
    var action = ae.getAttribute('data-action');
    switch (action) {
      case 'toggle-sound':
        S.sound = !S.sound; save(); if (S.sound) sfx('toggle');
        renderTopbar(currentRoute); if (currentRoute.name === 'settings') paintView(currentRoute);
        toast(S.sound ? '音效已打开' : '音效已关闭'); break;
      case 'toggle-theme':
        S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); applyPrefs(); sfx('toggle');
        renderTopbar(currentRoute); if (currentRoute.name === 'settings') paintView(currentRoute); break;
      case 'open-more': sfx('click'); openMoreSheet(); break;
      case 'close-modal': closeModal(); break;
      case 'deck-open': openDeckLightbox(ae.dataset.ch, parseInt(ae.dataset.n, 10)); break;
      case 'deck-prev': if (SL.lightbox) stepDeckLightbox(-1); break;
      case 'deck-next': if (SL.lightbox) stepDeckLightbox(1); break;
      case 'reader-go': {
        var rch = CHMAP[ae.dataset.ch];
        if (rch) readerGo(rch.id, parseInt(ae.dataset.n, 10));
        break;
      }
      case 'sprint-flip': SPR_OPEN = true; sfx('reveal'); paintView(currentRoute); break;
      case 'sprint-got': {
        var gotPlan = S.sprint, gi = Math.min(gotPlan.i, gotPlan.ids.length), gid = gotPlan.ids[gi];
        if (!gid || !sprintTripId(gid)) break;
        S.slides[gid] = true;
        gotPlan.got = (gotPlan.got || 0) + 1; gotPlan.i = gi + 1; SPR_OPEN = false; save();
        bumpToday();
        var hitGoal = S.today.count === S.goal;
        var finished = gotPlan.i >= gotPlan.ids.length && uniqueIds(gotPlan.missed).length === 0;
        if (!hitGoal) {
          if (finished) { sfx('complete'); confetti(70); toast('今日冲刺计划全部记牢！'); }
          else sfx('correct');
        }
        paintView(currentRoute); scrollToSprintTop(); break;
      }
      case 'sprint-miss': {
        var missPlan = S.sprint, mi = Math.min(missPlan.i, missPlan.ids.length), mid = missPlan.ids[mi];
        if (!mid) break;
        missPlan.missed = missPlan.missed || []; missPlan.missed.push(mid);
        missPlan.i = mi + 1; SPR_OPEN = false; save(); sfx('wrong');
        paintView(currentRoute); scrollToSprintTop(); break;
      }
      case 'sprint-retry': {
        var rp = S.sprint;
        var retryIds = uniqueIds(rp.missed).filter(function (id) { var t2 = sprintTripId(id); return t2 && !isMastered(t2.ch.id, t2.pg.n); });
        if (!retryIds.length) { rp.missed = []; save(); toast('没记住的页面已经全部掌握'); paintView(currentRoute); break; }
        rp.ids = retryIds; rp.i = 0; rp.got = 0; rp.missed = []; SPR_OPEN = false; save();
        sfx('flip'); paintView(currentRoute); scrollToSprintTop(); break;
      }
      case 'sprint-new': {
        SPR_OPEN = false; newSprintPlan(); sfx('flip'); paintView(currentRoute);
        if (S.sprint.ids.length) { toast('已重新排今日计划'); scrollToSprintTop(); } else toast('这个范围已经全部掌握');
        break;
      }
      case 'sprint-scope': {
        var sc = ae.dataset.v === 'hl' ? 'hl' : 'all';
        if ((S.sprint.scope || 'all') === sc) break;
        S.sprint.scope = sc; save(); SPR_OPEN = false; newSprintPlan(); sfx('flip'); paintView(currentRoute);
        if (S.sprint.ids.length) { toast(sc === 'hl' ? '已切换为只排彩标页' : '已切换为全部页'); scrollToSprintTop(); }
        else toast(sc === 'hl' ? '彩标页已经全部掌握' : '所有页已经全部掌握');
        break;
      }
      case 'confirm-yes': {
        var fn = pendingConfirm; pendingConfirm = null; closeModal(); if (fn) fn(); break;
      }
      case 'set-theme': {
        var v = ae.dataset.v === 'dark' ? 'dark' : 'light';
        if (S.theme !== v) { S.theme = v; save(); applyPrefs(); sfx('toggle'); renderTopbar(currentRoute); paintView(currentRoute); }
        break;
      }
      case 'test-sound': if (!S.sound) { toast('音效已关闭，先打开开关'); break; } sfx('correct'); toast('试听：答对时的提示音'); break;
      case 'export-data': exportData(); break;
      case 'reset-data': sfx('click'); openConfirm('清空学习进度', '已掌握的页面、已背重点、收藏与自测成绩会清空，外观和声音偏好保留。此操作不可撤销。', '清空进度', resetProgress); break;
      case 'quote-next': {
        if (quotePool.length) {
          quoteIdx = (quoteIdx + 1 + Math.floor(Math.random() * Math.max(1, quotePool.length - 1))) % quotePool.length;
          var wrap = $('#quote-wrap');
          if (wrap) { wrap.innerHTML = quoteInner(quotePool[quoteIdx]); initReveal(); }
          sfx('flip');
        }
        break;
      }
      case 'toggle-mask': {
        var sel = ae.getAttribute('data-target');
        var target = sel ? document.querySelector(sel) : null;
        if (!target) break;
        var on = target.classList.toggle('mask-on');
        if (on) {
          $$('.hl', target).forEach(function (h) { h.classList.remove('revealed'); });
          ae.innerHTML = icon('eye', 15) + '显示彩字';
        } else {
          $$('.hl.revealed', target).forEach(function (h) { h.classList.remove('revealed'); });
          ae.innerHTML = icon('eye', 15) + '遮住彩字';
        }
        sfx('toggle'); break;
      }
      case 'speak-point': {
        var pt = POINT_BY_ID[ae.dataset.id];
        if (pt) toggleSpeak(ae, pt.text); break;
      }
      case 'speak-slide': {
        var chS = CHMAP[ae.dataset.ch];
        if (!chS) break;
        var pgN = parseInt(ae.dataset.n, 10);
        var pgS = (chS.pages || []).filter(function (p) { return p.n === pgN; })[0];
        if (!pgS) break;
        var text = (pgS.p || []).map(paraText).join('。');
        toggleSpeak(ae, (pgS.t ? pgS.t + '。' : '') + text); break;
      }
      case 'slide-master': {
        var chId = ae.dataset.ch, n = ae.dataset.n, key = chId + '#' + n;
        var onS = !S.slides[key];
        if (onS) S.slides[key] = true; else delete S.slides[key];
        save();
        ae.classList.toggle('on', onS); ae.innerHTML = icon('check', 15) + (onS ? '已掌握' : '记牢了');
        updateChapterProgress(chId, $('#view')); sfx(onS ? 'soft' : 'click');
        if (onS) { if (!$('.reader-notes .slide-tags .tag.done')) { var tg = $('.reader-notes .slide-tags'); if (tg) tg.insertAdjacentHTML('beforeend', '<span class="tag done">' + icon('check', 12) + '已掌握</span>'); } }
        else { var td = $('.reader-notes .slide-tags .tag.done'); if (td) td.remove(); }
        break;
      }
      case 'point-master': {
        var pid = ae.dataset.id, onP = !S.points[pid];
        if (onP) S.points[pid] = true; else delete S.points[pid];
        save();
        var pc = ae.closest('.point-card'); if (pc) pc.classList.toggle('mastered', onP);
        ae.classList.toggle('on', onP); ae.innerHTML = icon('check', 15) + (onP ? '已背' : '标记已背');
        sfx(onP ? 'soft' : 'click'); break;
      }
      case 'bookmark': {
        var bid = ae.dataset.id;
        if (S.bookmarks[bid]) delete S.bookmarks[bid]; else S.bookmarks[bid] = true;
        save();
        if (currentRoute.name === 'focus' && F.bm) { paintView(currentRoute); toast(S.bookmarks[bid] ? '已收藏' : '已取消收藏'); }
        else { ae.classList.toggle('on', !!S.bookmarks[bid]); ae.setAttribute('aria-pressed', S.bookmarks[bid] ? 'true' : 'false'); sfx('click'); }
        break;
      }
      case 'focus-search': {
        var inp = $('#focus-q'); var qv = inp ? inp.value.trim() : '';
        sfx('click'); go(focusHash({ q: qv })); break;
      }
      case 'focus-clear': sfx('click'); go(focusHash({ q: '' })); break;
      case 'focus-more': F.limit += 24; sfx('click'); paintView(currentRoute); break;
      case 'quiz-start': startQuiz(); break;
      case 'quiz-exit': quiz = null; sfx('click'); paintView(currentRoute); break;
      case 'qz-chapter': QZ.chapter = ae.dataset.v || 'all'; sfx('click'); paintView(currentRoute); break;
      case 'qz-level': QZ.level = ae.dataset.v || 'all'; sfx('click'); paintView(currentRoute); break;
      case 'qz-count': QZ.count = parseInt(ae.dataset.v, 10) === 20 ? 20 : 10; sfx('click'); paintView(currentRoute); break;
      case 'quiz-opt': answerQuiz(parseInt(ae.dataset.i, 10)); break;
      case 'quiz-next': nextQuiz(); break;
      case 'quiz-restart': startQuiz(); break;
      case 'quiz-setup': quiz = null; sfx('click'); paintView(currentRoute); break;
      case 'bank-tab': B.tab = ae.dataset.tab || 'mcq'; B.limit = BANK_LIMIT; sfx('click'); paintView(currentRoute); break;
      case 'bank-more': B.limit += BANK_LIMIT; sfx('click'); paintView(currentRoute); break;
      case 'bank-mcq': answerMCQ(ae); break;
      case 'bank-blank': if (!ae.classList.contains('revealed')) { revealFill(ae); sfx('reveal'); } break;
      case 'fill-all': {
        var fcard = ae.closest('.bank-card'); if (!fcard) break;
        $$('.blank-inline', fcard).forEach(function (b) { revealFill(b); });
        ae.disabled = true; ae.innerHTML = icon('check', 15) + '已全部显示'; sfx('reveal'); break;
      }
      case 'qa-toggle': toggleQA(ae); break;
      case 'atlas-tab': {
        var tv = ae.dataset.v === '3d' ? '3d' : 'images';
        if (AT.tab !== tv) { AT.tab = tv; sfx('click'); paintView(currentRoute); }
        break;
      }
      case 'lightbox': openLightbox(parseInt(ae.dataset.idx, 10)); break;
      case 'm3-scene': loadM3Scene(ae.dataset.id); sfx('click'); break;
      case 'm3-part': handleM3Part(parseInt(ae.dataset.i, 10)); break;
      case 'm3-reset': handleM3Reset(); break;
      case 'm3-isolate': handleM3Isolate(); break;
      case 'm3-retry': sfx('click'); ensureM3(); break;
      default: break;
    }
  }
  function onKey(e) {
    var modalEl = $('#modal'), modalOpen = modalEl && modalEl.classList.contains('open');
    if (e.key === 'Escape') { if (modalOpen) closeModal(); return; }
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (modalOpen) {
      if (SL.lightbox && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); stepDeckLightbox(e.key === 'ArrowLeft' ? -1 : 1); }
      return;
    }
    if (currentRoute.name === 'learn' && currentRoute.arg && CHMAP[currentRoute.arg] && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      var ch = CHMAP[currentRoute.arg], pages = slidesOf(ch);
      var cur = S.lastPages[ch.id] || (pages[0] && pages[0].n), i = 0;
      for (var k = 0; k < pages.length; k++) if (pages[k].n === cur) { i = k; break; }
      var nx = pages[i + (e.key === 'ArrowRight' ? 1 : -1)];
      if (nx) { e.preventDefault(); readerGo(ch.id, nx.n); }
    }
  }
  function init() {
    applyPrefs(); ensureToday(); refreshStreak();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq.addEventListener) mq.addEventListener('change', function () { reducedMotion = mq.matches; });
      } catch (e) { /* ignore */ }
    }
    window.addEventListener('hashchange', handleRoute);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('pagehide', function () { try { stopSpeak(); } catch (e) { /* ignore */ } });
    save();
    handleRoute();
  }
  init();
})();
