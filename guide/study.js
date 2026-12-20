(function () {
  'use strict';
  var G = window.GUIDE;
  var root = document.getElementById('view-practice');
  if (!G || !G.sections || !root) {
    if (root) root.innerHTML = '<div class="st-card"><h2>数据没有加载</h2><p>请从指南首页重新进入。</p></div>';
    return;
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function trim(s) { return String(s == null ? '' : s).replace(/^[\s、，,。；;：:]+|[\s]+$/g, ''); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(sec) {
    if (sec == null) return '';
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + pad(s);
  }
  function daysLeft() {
    var t = new Date(G.meta.exam).getTime() - Date.now();
    return Math.ceil(t / 86400000);
  }
  function get(key, def) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  }
  function set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  var PREF_KEY = 'anat-guide-v1';
  var pref = get(PREF_KEY, {});
  var soundOn = pref.sound !== false;
  var actx = null;
  function sfx(kind) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var seq = { click: [520], reveal: [640, 780], correct: [660, 880], wrong: [300, 220], done: [523, 659, 784, 1046] }[kind] || [520];
      var t0 = actx.currentTime;
      seq.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.06, t0 + i * 0.09 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.09 + 0.16);
        o.connect(g); g.connect(actx.destination);
        o.start(t0 + i * 0.09); o.stop(t0 + i * 0.09 + 0.18);
      });
    } catch (e) {}
  }
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  var ALL = [];
  G.sections.forEach(function (s, si) {
    var short = String(s.title || '').split(/[：:]/)[0];
    (s.points || []).forEach(function (p, pi) {
      ALL.push({
        id: s.id + '@' + pi, si: si, pi: pi, secId: s.id, secName: short,
        secTitle: s.title, video: s.video, videoLabel: s.videoLabel, start: s.start,
        t: p.t, d: p.d, tag: p.tag || '', hot: !!p.hot
      });
    });
  });
  function typeOf(p) {
    if (/简答/.test(p.tag)) return '简答';
    if (/必考/.test(p.tag) || p.hot) return '简答';
    return '选择';
  }
  ALL.forEach(function (p) { p.type = typeOf(p); });
  var SHORT_N = ALL.filter(function (p) { return p.type === '简答'; }).length;
  var CHOICE_N = ALL.length - SHORT_N;

  var CURATED = {
    'bone-basic@0': { std: [
      '按形态分为长骨、短骨、扁骨和不规则骨四类。',
      '长骨呈管状，分布于四肢；短骨呈立方体，见于腕骨和跗骨；扁骨呈板状，构成颅腔、胸腔和盆腔的壁；不规则骨形状不规则，如椎骨。'
    ], keys: ['长骨', '短骨', '扁骨', '不规则骨'] },
    'trunk-bones@1': { std: [
      '椎骨由前方的椎体和后方的椎弓组成，两者围成椎孔，各椎孔连成椎管。',
      '椎弓发出 7 个突起：1 个棘突、2 个横突、4 个关节突（上、下各 2）。'
    ], keys: ['椎体', '椎弓', '椎孔', '7 个突起'] },
    'trunk-bones@4': { std: [
      '胸骨分胸骨柄、胸骨体和剑突三部分。',
      '胸骨角是胸骨柄与胸骨体连接处向前微突的部分，两侧平对第 2 肋软骨，是计数肋和肋间隙的重要标志。',
      '胸骨角向后平对第 4 胸椎下缘，也是上、下纵隔的分界。'
    ], keys: ['柄与体连接处', '第 2 肋', '计数肋', '第 4 胸椎'] },
    'skull@2': { std: [
      '翼点位于颅侧面，是额骨、顶骨、颞骨和蝶骨大翼四骨汇合处，呈 H 形缝。',
      '该处骨质薄弱，内面紧邻脑膜中动脉，骨折时易损伤血管，形成硬膜外血肿。'
    ], keys: ['四骨汇合', 'H 形缝', '脑膜中动脉', '硬膜外血肿'] },
    'joints@1': { std: [
      '关节面：表面覆有关节软骨，减少摩擦、缓冲震荡。',
      '关节囊：分纤维膜和滑膜两层，滑膜分泌滑液润滑关节。',
      '关节腔：由关节软骨和关节囊围成的密闭腔隙，内有少量滑液，呈负压。',
      '三者是滑膜关节必备的基本结构，缺一不可。'
    ], keys: ['关节面', '关节囊', '关节腔', '负压'] },
    'myology@1': { std: [
      '咀嚼肌共四对：咬肌、颞肌、翼内肌、翼外肌。',
      '四对肌均由三叉神经下颌支支配，共同完成咀嚼运动。'
    ], keys: ['咬肌', '颞肌', '翼内肌', '翼外肌'] },
    'myology@3': { std: [
      '胸锁乳突肌起自胸骨柄前面和锁骨内侧端，止于颞骨乳突。',
      '一侧收缩使头向同侧屈、面转向对侧；两侧同时收缩使头后仰。',
      '由副神经支配，是颈部重要的体表标志。'
    ], keys: ['同侧屈', '面转向对侧', '头后仰', '副神经'] },
    'myology@5': { std: [
      '膈位于胸腔与腹腔之间，呈穹窿状，是最重要的呼吸肌。',
      '三个裂孔：腔静脉孔平第 8 胸椎，通过下腔静脉；食管裂孔平第 10 胸椎，通过食管和迷走神经；主动脉裂孔平第 12 胸椎，通过主动脉和胸导管。',
      '收缩时膈顶下降，胸腔容积增大，助吸气；舒张时膈顶回升，助呼气。'
    ], keys: ['T8 腔静脉孔', 'T10 食管裂孔', 'T12 主动脉裂孔', '助吸气'] },
    'viscera-intro@8': { std: [
      '食管长约 25 cm，有三个生理性狭窄。',
      '第一狭窄在食管起始处，距中切牙约 15 cm；第二狭窄在与左主支气管交叉处，距中切牙约 25 cm；第三狭窄在穿膈食管裂孔处，距中切牙约 40 cm。',
      '三狭窄是异物易滞留和食管癌的好发部位。'
    ], keys: ['15 cm', '25 cm', '40 cm', '三个狭窄'] },
    'stomach-duodenum@0': { std: [
      '胃分四部：贲门部、胃底、胃体和幽门部。',
      '幽门部以中间沟分为左侧的幽门窦和右侧的幽门管，临床所称胃窦即幽门窦。'
    ], keys: ['贲门部', '胃底', '胃体', '幽门部', '中间沟'] },
    'colon-anus@4': { std: [
      '齿状线是肛柱下端与各肛瓣边缘连成的锯齿状线。',
      '齿状线以上为黏膜，以下为皮肤；动脉供应、静脉回流、淋巴回流和神经支配在上下均不相同。',
      '齿状线是内痔与外痔的分界，也是肛管重要的解剖标志。'
    ], keys: ['肛柱下端', '肛瓣', '黏膜与皮肤', '内痔外痔分界'] },
    'liver-biliary@6': { std: [
      '胆囊三角由胆囊管、肝总管和肝下面围成，又称 Calot 三角。',
      '三角内有胆囊动脉通过，是胆囊手术中寻找和结扎胆囊动脉的重要标志。'
    ], keys: ['胆囊管', '肝总管', '肝下面', '胆囊动脉'] },
    'respiratory@7': { std: [
      '肺下界：锁骨中线第 6 肋、腋中线第 8 肋、肩胛线第 10 肋。',
      '胸膜下界：锁骨中线第 8 肋、腋中线第 10 肋、肩胛线第 11 肋、后正中线第 12 肋。',
      '胸膜下界比肺下界低约两个肋，胸膜腔穿刺应在胸膜下界之上、沿下位肋骨上缘进针。'
    ], keys: ['肺 6/8/10', '胸膜 8/10/11/12', '低两肋', '肋骨上缘'] },
    'urinary@3': { std: [
      '输尿管有三个生理性狭窄：肾盂与输尿管移行处、跨小骨盆上口髂血管处、穿膀胱壁的壁内段。',
      '结石常在这三处嵌顿，引起肾绞痛和血尿。'
    ], keys: ['移行处', '跨髂血管', '壁内段'] },
    'urinary@7': { std: [
      '男性尿道分前列腺部、膜部和海绵体部。',
      '三狭窄：尿道内口、膜部、尿道外口；三扩大：前列腺部、尿道球部、舟状窝；两弯曲：耻骨下弯固定、耻骨前弯可消失。',
      '导尿时应提起阴茎消除耻骨前弯，遇膜部阻力时不可强行通过。'
    ], keys: ['三狭窄', '三扩大', '两弯曲', '耻骨前弯'] },
    'reproductive@4': { std: [
      '输卵管分四部：子宫部、峡部、壶腹部和漏斗部。',
      '峡部是输卵管结扎术的常用部位；壶腹部是受精的常见部位；漏斗部有输卵管伞，开口于腹腔。'
    ], keys: ['子宫部', '峡部', '壶腹部', '漏斗部'] },
    'reproductive@7': { std: [
      '子宫有四条韧带：阔韧带、圆韧带、主韧带和骶子宫韧带。',
      '阔韧带限制子宫向两侧移动；圆韧带维持子宫前倾；主韧带固定子宫颈；骶子宫韧带维持子宫前屈。'
    ], keys: ['阔韧带', '圆韧带', '主韧带', '骶子宫韧带'] }
  };
  function stdFor(p) {
    var c = CURATED[p.id];
    if (c) return c;
    var parts = String(p.d || '').split(/[；;]/).map(trim).filter(Boolean);
    if (parts.length < 2) parts = String(p.d || '').split(/。/).map(trim).filter(Boolean);
    if (!parts.length) parts = [String(p.d || '')];
    return { std: parts, keys: [] };
  }

  var KNOWN_KEY = 'anat-guide-known-v1';
  var knownArr = get(KNOWN_KEY, []);
  var known = {};
  (Array.isArray(knownArr) ? knownArr : []).forEach(function (id) { known[id] = 1; });
  function saveKnown() { set(KNOWN_KEY, Object.keys(known)); }

  var PCFG_KEY = 'anat-guide-practice-cfg-v1';
  var PHIST_KEY = 'anat-guide-practice-hist-v1';
  var P = {
    phase: 'setup', round: [], idx: 0, score: 0, wrong: [], answered: false,
    opts: [], optsFor: -1, pick: -1,
    cfg: get(PCFG_KEY, { range: 'all', count: 10, hot: false })
  };
  if (!P.cfg || typeof P.cfg !== 'object') P.cfg = { range: 'all', count: 10, hot: false };
  if (P.cfg.count !== 'all') P.cfg.count = Number(P.cfg.count) || 10;
  function poolFor(cfg) {
    return ALL.filter(function (p) {
      if (cfg.range && cfg.range !== 'all' && p.secId !== cfg.range) return false;
      if (cfg.hot && !p.hot) return false;
      return true;
    });
  }
  function sectionOptions(selected) {
    var out = '<option value="all">全部 13 个板块 · ' + ALL.length + ' 个点</option>';
    G.sections.forEach(function (s) {
      var c = ALL.filter(function (p) { return p.secId === s.id; }).length;
      out += '<option value="' + esc(s.id) + '"' + (selected === s.id ? ' selected' : '') + '>' +
        esc(s.no) + '. ' + esc(s.short) + ' · ' + c + ' 点</option>';
    });
    return out;
  }
  function histLine() {
    var h = get(PHIST_KEY, null);
    if (!h || !h.rounds) return '还没有练习记录';
    return '练过 ' + h.rounds + ' 组，最好 ' + h.best + '/' + h.bestTotal;
  }
  function renderPracticeSetup() {
    var counts = [10, 20, 'all'];
    var chips = counts.map(function (c) {
      var on = String(P.cfg.count) === String(c);
      return '<button class="st-chip' + (on ? ' on' : '') + '" data-act="pr-count" data-count="' + c + '">' +
        (c === 'all' ? '全部' : c + ' 题') + '</button>';
    }).join('');
    var pool = poolFor(P.cfg);
    $('#view-practice').innerHTML =
      '<div class="st-card st-setup">' +
        '<div><div class="st-eyebrow">PRACTICE · 选择题</div>' +
        '<h2>先做题，把不会的揪出来</h2>' +
        '<p class="st-hist">从 ' + ALL.length + ' 个强调点出题，四个选项来自同一板块的其它重点。答错会告诉你来源板块和直播时间。</p></div>' +
        '<label class="st-field"><span class="st-label">范围</span>' +
        '<select class="st-select" data-act="pr-range">' + sectionOptions(P.cfg.range) + '</select></label>' +
        '<div class="st-field"><span class="st-label">题量</span><div class="st-chips">' + chips + '</div>' +
        '<p class="st-hist">当前范围 ' + pool.length + ' 个点' + (P.cfg.count === 'all' ? '' : '，抽 ' + Math.min(Number(P.cfg.count) || 10, pool.length) + ' 题') + '</p></div>' +
        '<button class="st-toggle" data-act="pr-hot" aria-pressed="' + (P.cfg.hot ? 'true' : 'false') + '">' +
        '<i></i><span>只考「必考」的点（' + ALL.filter(function (p) { return p.hot; }).length + ' 个）</span></button>' +
        '<div class="st-row-actions"><button class="st-btn primary" data-act="pr-start">开始练习</button>' +
        '<span class="st-hist">' + histLine() + '</span></div>' +
      '</div>';
  }
  function startPractice(points) {
    if (!points || !points.length) { toast('这个范围还没有可练的点'); return; }
    var n = P.cfg.count === 'all' ? points.length : Math.min(Number(P.cfg.count) || 10, points.length);
    P.round = shuffle(points).slice(0, n);
    P.idx = 0; P.score = 0; P.wrong = []; P.answered = false;
    P.opts = []; P.optsFor = -1; P.pick = -1; P.phase = 'run';
    renderPractice(); sfx('click');
  }
  function optionsFor(q) {
    var seen = {}; seen[q.d] = 1;
    var same = shuffle(ALL.filter(function (p) { return p.secId === q.secId && p.id !== q.id && p.d !== q.d; }));
    var other = shuffle(ALL.filter(function (p) { return p.secId !== q.secId && p.d !== q.d; }));
    var picks = [];
    same.concat(other).forEach(function (p) {
      if (picks.length < 3 && !seen[p.d]) { seen[p.d] = 1; picks.push(p); }
    });
    var opts = picks.map(function (p) { return { t: p.d, ok: false }; });
    opts.push({ t: q.d, ok: true });
    return shuffle(opts);
  }
  function renderPracticeRun() {
    var q = P.round[P.idx];
    if (!q) { P.phase = 'summary'; return renderPracticeSummary(); }
    if (P.optsFor !== P.idx) {
      P.opts = optionsFor(q); P.optsFor = P.idx; P.answered = false; P.pick = -1;
    }
    var pct = Math.round(P.idx / P.round.length * 100);
    var letters = ['A', 'B', 'C', 'D'];
    var opts = P.opts.map(function (o, i) {
      var cls = 'st-opt';
      if (P.answered) {
        if (o.ok) cls += ' ok';
        else if (i === P.pick) cls += ' bad';
      }
      return '<button class="' + cls + '" data-opt="' + i + '"' + (P.answered ? ' disabled' : '') + '>' +
        '<i>' + letters[i] + '</i><span>' + esc(o.t) + '</span></button>';
    }).join('');
    var after = '';
    if (P.answered) {
      var ok = P.opts[P.pick] && P.opts[P.pick].ok;
      after = '<div class="st-explain"><b>' + (ok ? '答对了' : '答错了') + '</b>' +
        '<p>' + esc(q.d) + '</p><span>来源：第 ' + (q.si + 1) + ' 板块 · ' + esc(q.secName) +
        ' · 直播 ' + fmt(q.start) + ' 起</span></div>' +
        '<div class="st-next"><button class="st-btn primary" data-act="pr-next">' +
        (P.idx + 1 >= P.round.length ? '看成绩' : '下一题') + '</button></div>';
    }
    $('#view-practice').innerHTML =
      '<div class="st-card st-runcard">' +
        '<div class="st-run-head"><b>第 ' + (P.idx + 1) + ' / ' + P.round.length + ' 题</b>' +
        '<span>已答对 ' + P.score + ' 题</span></div>' +
        '<div class="st-prog"><i style="width:' + pct + '%"></i></div>' +
        '<div class="st-qmeta"><span class="st-sec">第 ' + (q.si + 1) + ' 板块 · ' + esc(q.secName) + '</span>' +
        '<span class="st-typebadge ' + (q.type === '简答' ? 'short' : 'choice') + '">' + (q.type === '简答' ? '简答考点' : '选择题考点') + '</span>' +
        (q.tag ? '<span class="st-tag' + (q.hot ? ' hot' : '') + '">' + esc(q.tag) + '</span>' : '') + '</div>' +
        '<h2 class="st-q">' + esc(q.t.replace(/（必考）/g, '')) + '</h2>' +
        '<div class="st-opts">' + opts + '</div>' + after +
      '</div>';
  }
  function choosePractice(i) {
    if (P.answered) return;
    var o = P.opts[i];
    if (!o) return;
    P.answered = true; P.pick = i;
    if (o.ok) { P.score++; sfx('correct'); } else { P.wrong.push(P.round[P.idx]); sfx('wrong'); }
    renderPractice();
  }
  function nextPractice() {
    if (!P.answered) { toast('先选一个答案'); return; }
    P.idx++; P.answered = false; P.pick = -1; P.optsFor = -1;
    if (P.idx >= P.round.length) { P.phase = 'summary'; sfx('done'); }
    renderPractice();
  }
  function renderPracticeSummary() {
    var total = P.round.length;
    var pct = total ? Math.round(P.score / total * 100) : 0;
    var hist = get(PHIST_KEY, { rounds: 0, best: 0, bestTotal: 0 });
    if (!P.histSaved) {
      hist.rounds = (hist.rounds || 0) + 1;
      if (P.score > hist.best || (P.score === hist.best && total > hist.bestTotal)) {
        hist.best = P.score; hist.bestTotal = total;
      }
      set(PHIST_KEY, hist); P.histSaved = true;
    }
    var wrongHtml = P.wrong.length
      ? '<div class="st-wrong"><h3>答错的 ' + P.wrong.length + ' 个点</h3>' +
        P.wrong.map(function (q) {
          return '<div class="st-wrong-item"><b>' + esc(q.t.replace(/（必考）/g, '')) + '</b>' +
            '<p>' + esc(q.d) + '</p></div>';
        }).join('') + '</div>'
      : '<div class="st-explain" style="margin-top:18px"><b>全对</b><p>这一组没有错题，可以换 20 题或只考必考再压一遍。</p></div>';
    $('#view-practice').innerHTML =
      '<div class="st-card">' +
        '<div class="st-sum"><div class="st-ring" style="--p:' + pct + '"><div><b>' + P.score + '/' + total + '</b><span>答对</span></div></div>' +
        '<div class="st-sum-main"><div class="st-eyebrow">RESULT</div><h2>' +
        (pct >= 90 ? '这组很稳' : pct >= 70 ? '大体记住，还差几处' : pct >= 40 ? '有印象，但不熟' : '这一组要重来') + '</h2>' +
        '<p>正确答案的对错已经记下。错题会留在这里，下一轮可以先只做错题。</p></div></div>' +
        wrongHtml +
        '<div class="st-row-actions" style="margin-top:22px">' +
        (P.wrong.length ? '<button class="st-btn primary" data-act="pr-wrong">重做这 ' + P.wrong.length + ' 道错题</button>' : '') +
        '<button class="st-btn ghost" data-act="pr-again">再来一组</button>' +
        '<a class="st-btn ghost" href="#recite">去背诵这些点</a>' +
        '</div>' +
      '</div>';
  }
  function renderPractice() {
    P.histSaved = P.phase === 'summary' ? (P.histSaved || false) : false;
    if (P.phase === 'setup') renderPracticeSetup();
    else if (P.phase === 'summary') renderPracticeSummary();
    else renderPracticeRun();
  }

  var RCFG_KEY = 'anat-guide-recite-cfg-v1';
  var R = {
    phase: 'setup', queue: [], idx: 0, unknown: [], knownCount: 0,
    revealed: false,
    cfg: get(RCFG_KEY, { range: 'all', order: 'seq', type: 'all' })
  };
  if (!R.cfg || typeof R.cfg !== 'object') R.cfg = { range: 'all', order: 'seq', type: 'all' };
  function recitePool(cfg) {
    return ALL.filter(function (p) {
      if (cfg.range !== 'all' && p.secId !== cfg.range) return false;
      if (cfg.type !== 'all' && p.type !== cfg.type) return false;
      return true;
    });
  }
  function numbered(lines) {
    var marks = '①②③④⑤⑥⑦⑧⑨⑩';
    if (lines.length < 2) return '<span class="st-line"><i>·</i>' + esc(lines[0] || '') + '</span>';
    return lines.map(function (s, i) {
      return '<span class="st-line"><i>' + (marks[i] || (i + 1) + '.') + '</i>' + esc(s) + '</span>';
    }).join('');
  }
  function renderReciteSetup() {
    var pool = recitePool(R.cfg);
    var types = [
      { k: 'all', label: '全部 · ' + ALL.length },
      { k: '简答', label: '简答题 · ' + SHORT_N },
      { k: '选择', label: '选择题 · ' + CHOICE_N }
    ];
    var typeChips = types.map(function (t) {
      return '<button class="st-chip' + (R.cfg.type === t.k ? ' on' : '') + '" data-act="rc-type" data-type="' + t.k + '">' + t.label + '</button>';
    }).join('');
    var orderChips = [
      { k: 'seq', label: '按板块顺序' },
      { k: 'random', label: '打乱顺序' }
    ].map(function (o) {
      return '<button class="st-chip' + (R.cfg.order === o.k ? ' on' : '') + '" data-act="rc-order" data-order="' + o.k + '">' + o.label + '</button>';
    }).join('');
    $('#view-recite').innerHTML =
      '<div class="st-card st-setup">' +
        '<div><div class="st-eyebrow">RECITE · 背诵测试</div>' +
        '<h2>先分清题型，再背标准答法</h2>' +
        '<p class="st-hist">每个点都标了题型。简答题要按「定义 → 分点 → 结论」答，翻面后逐条核对标准答法；选择题考点只看正确表述，盯住数字和左右。</p></div>' +
        '<div class="st-types">' +
          '<div class="st-type"><b>简答题 · ' + SHORT_N + ' 个</b><p>先自己口述一遍，再翻面。标准答法按 ①②③ 列点，阅卷按点给分；先定性，再分结构与位置，最后补临床意义或易错点。</p></div>' +
          '<div class="st-type"><b>选择题 / 填空 · ' + CHOICE_N + ' 个</b><p>看题后回忆正确表述，翻面核对。重点记数字（第几肋、几厘米、几块）、左右（内/外、前/后）和例外。</p></div>' +
        '</div>' +
        '<label class="st-field"><span class="st-label">范围</span>' +
        '<select class="st-select" data-act="rc-range">' + sectionOptions(R.cfg.range) + '</select></label>' +
        '<div class="st-field"><span class="st-label">题型</span><div class="st-chips">' + typeChips + '</div>' +
        '<p class="st-hist">当前范围 ' + pool.length + ' 个点</p></div>' +
        '<div class="st-field"><span class="st-label">顺序</span><div class="st-chips">' + orderChips + '</div></div>' +
        '<div class="st-row-actions"><button class="st-btn primary" data-act="rc-start">开始背诵</button>' +
        '<span class="st-hist">已背 ' + Object.keys(known).length + ' / ' + ALL.length + ' 个点</span></div>' +
      '</div>';
  }
  function startRecite(points) {
    if (!points || !points.length) { toast('这个范围还没有可背的点'); return; }
    R.queue = R.cfg.order === 'random' ? shuffle(points) : points.slice();
    R.idx = 0; R.unknown = []; R.knownCount = 0; R.revealed = false; R.phase = 'run';
    renderRecite(); sfx('click');
  }
  function renderReciteCard() {
    var q = R.queue[R.idx];
    if (!q) { R.phase = 'summary'; return renderReciteSummary(); }
    var pct = Math.round(R.idx / R.queue.length * 100);
    var std = stdFor(q);
    var isShort = q.type === '简答';
    var body;
    if (R.revealed) {
      body = '<div class="st-answer">' +
        '<div class="st-answer-head"><b>' + (isShort ? '标准答法' : '标准表述') + '</b><span>' + (std.std.length > 1 ? std.std.length + ' 点' : '一句话') + '</span></div>' +
        '<div class="st-answer-body">' + numbered(std.std) + '</div>' +
        (std.keys && std.keys.length ? '<div class="st-keys"><span>采分点</span>' + std.keys.map(function (k) { return '<i>' + esc(k) + '</i>'; }).join('') + '</div>' : '') +
        '<p class="st-answer-note">' + (isShort ? '答题时先定性（是什么/分几类），再按点展开，最后补一句临床意义或易错点。' : '选择题盯住数字、左右和例外；这一句就是正确表述。') + '</p>' +
        '</div>';
    } else {
      body = '<p class="st-hint">' + (isShort ? '先在心里按「定义 → 分点 → 结论」答一遍，再翻面核对。' : '先回忆正确表述，尤其注意数字和左右，再翻面核对。') + '</p>' +
        (isShort ? '<div class="st-steps"><span>① 定性</span><span>② 分点</span><span>③ 结论</span></div>' : '');
    }
    $('#view-recite').innerHTML =
      '<div class="st-card st-runcard">' +
        '<div class="st-recite-head"><b>第 ' + (R.idx + 1) + ' / ' + R.queue.length + ' 个</b>' +
        '<span class="st-hist">这一轮背住 ' + R.knownCount + ' 个</span></div>' +
        '<div class="st-prog"><i style="width:' + pct + '%"></i></div>' +
        '<div class="st-qmeta"><span class="st-sec">第 ' + (q.si + 1) + ' 板块 · ' + esc(q.secName) + '</span>' +
        '<span class="st-typebadge ' + (isShort ? 'short' : 'choice') + '">' + (isShort ? '简答题' : '选择题考点') + '</span>' +
        (q.tag ? '<span class="st-tag">' + esc(q.tag) + '</span>' : '') + '</div>' +
        '<div class="st-flip">' +
          '<h2 class="st-prompt">' + esc(q.t.replace(/（必考）/g, '')) + '</h2>' +
          body +
        '</div>' +
        '<div class="st-rec-actions">' +
          (R.revealed
            ? '<button class="st-btn primary" data-act="rc-known">背下来了</button>' +
              '<button class="st-btn ghost" data-act="rc-unknown">还没记住</button>' +
              '<button class="st-btn ghost" data-act="rc-skip">跳过</button>'
            : '<button class="st-btn primary" data-act="rc-reveal">翻面看标准答法</button>' +
              '<button class="st-btn ghost" data-act="rc-skip">跳过</button>') +
        '</div>' +
      '</div>';
  }
  function revealRecite() { R.revealed = true; sfx('reveal'); renderRecite(); }
  function judgeRecite(yes) {
    var q = R.queue[R.idx];
    if (!q) return;
    if (yes) {
      known[q.id] = 1; R.knownCount++; sfx('correct');
    } else {
      delete known[q.id];
      if (!R.unknown.some(function (x) { return x.id === q.id; })) R.unknown.push(q);
      sfx('wrong');
    }
    saveKnown();
    R.idx++; R.revealed = false;
    if (R.idx >= R.queue.length) { R.phase = 'summary'; sfx('done'); }
    renderRecite();
  }
  function skipRecite() {
    R.idx++; R.revealed = false;
    if (R.idx >= R.queue.length) { R.phase = 'summary'; sfx('done'); }
    renderRecite();
  }
  function renderReciteSummary() {
    var total = R.queue.length;
    var left = R.unknown.length;
    var unknownHtml = left
      ? '<div class="st-wrong"><h3>这一轮还没记住的 ' + left + ' 个</h3>' +
        R.unknown.map(function (q) {
          return '<div class="st-wrong-item"><b>' + esc(q.t.replace(/（必考）/g, '')) + '</b>' +
            '<p>' + esc(stdFor(q).std.join(' ')) + '</p></div>';
        }).join('') + '</div>'
      : '<div class="st-explain" style="margin-top:18px"><b>一轮全过</b><p>这一轮都背下来了。可以去清单里勾掉，或者换「全部」再打乱背一遍。</p></div>';
    $('#view-recite').innerHTML =
      '<div class="st-card">' +
        '<div class="st-sum"><div class="st-ring" style="--p:' + (total ? Math.round(R.knownCount / total * 100) : 0) + '"><div><b>' + R.knownCount + '/' + total + '</b><span>背住</span></div></div>' +
        '<div class="st-sum-main"><div class="st-eyebrow">RECITE RESULT</div><h2>' + (left === 0 ? '这一轮全过' : '还有 ' + left + ' 个要回看') + '</h2>' +
        '<p>背住的已经写进本机进度，清单里会自动勾上；没背住的可以只重背这些。</p></div></div>' +
        unknownHtml +
        '<div class="st-row-actions" style="margin-top:22px">' +
        (left ? '<button class="st-btn primary" data-act="rc-again-unknown">只背没记住的 ' + left + ' 个</button>' : '') +
        '<button class="st-btn ghost" data-act="rc-restart">重新开始</button>' +
        '<a class="st-btn ghost" href="#list">去看背诵清单</a>' +
        '</div>' +
      '</div>';
  }
  function renderRecite() {
    if (R.phase === 'setup') renderReciteSetup();
    else if (R.phase === 'summary') renderReciteSummary();
    else renderReciteCard();
  }

  var L = { filter: 'all' };
  function matchesFilter(p) {
    if (L.filter === 'todo') return !known[p.id];
    if (L.filter === 'hot') return p.hot;
    if (L.filter === 'short') return p.type === '简答';
    return true;
  }
  function renderList() {
    var knownN = ALL.filter(function (p) { return known[p.id]; }).length;
    var pct = Math.round(knownN / ALL.length * 100);
    var filters = [
      { k: 'all', label: '全部 ' + ALL.length },
      { k: 'todo', label: '未背 ' + (ALL.length - knownN) },
      { k: 'hot', label: '只看必考' },
      { k: 'short', label: '只看简答' }
    ].map(function (f) {
      return '<button class="st-chip' + (L.filter === f.k ? ' on' : '') + '" data-act="l-filter" data-filter="' + f.k + '">' + f.label + '</button>';
    }).join('');
    var body = '';
    G.sections.forEach(function (s) {
      var secAll = ALL.filter(function (p) { return p.secId === s.id; });
      var items = secAll.filter(matchesFilter);
      if (!items.length) return;
      var secKnown = secAll.filter(function (p) { return known[p.id]; }).length;
      body += '<div class="st-list-sec"><div class="st-list-head"><h3><i>' + pad(s.no) + '</i>' + esc(s.short) + '</h3>' +
        '<span class="st-list-count">' + secKnown + '/' + secAll.length + ' 已背</span>' +
        '<a class="st-go" href="#recite?sec=' + encodeURIComponent(s.id) + '">背这章</a></div>' +
        items.map(function (q) {
          var on = !!known[q.id];
          var isShort = q.type === '简答';
          return '<div class="st-item' + (on ? ' on' : '') + '" data-item="' + esc(q.id) + '">' +
            '<button class="st-check" data-act="l-toggle" data-id="' + esc(q.id) + '" aria-pressed="' + on + '" aria-label="标记已背"></button>' +
            '<div class="st-item-main"><button class="st-item-t" data-act="l-open">' + esc(q.t.replace(/（必考）/g, '')) + '</button>' +
            '<p class="st-item-d" hidden>' + esc(q.d) + '</p></div>' +
            '<span class="st-typebadge small ' + (isShort ? 'short' : 'choice') + '">' + (isShort ? '简答' : '选择') + '</span>' +
            '</div>';
        }).join('') + '</div>';
    });
    if (!body) body = '<p class="st-empty">这个筛选下没有点，换一个筛选看看。</p>';
    $('#view-list').innerHTML =
      '<div class="st-card st-list-card">' +
        '<div class="st-list-top"><div><div class="st-eyebrow">CHECKLIST · 背诵清单</div>' +
        '<h2>背一条，勾一条</h2><p>' + knownN + ' / ' + ALL.length + ' 已背 · 勾选与背诵测试同步，点条目可以展开原句</p></div>' +
        '<div class="st-list-prog"><b>' + pct + '%</b><div class="st-prog"><i style="width:' + pct + '%"></i></div></div></div>' +
        '<div class="st-filters">' + filters +
        '<button class="st-reset" data-act="l-reset">清空已背记录</button></div>' +
        body +
      '</div>';
  }
  function toggleKnown(id) {
    if (known[id]) delete known[id]; else known[id] = 1;
    saveKnown();
    var y = window.scrollY;
    renderList();
    window.scrollTo(0, y);
  }

  function parseHash() {
    var h = location.hash.replace(/^#/, '');
    var i = h.indexOf('?');
    var tab = i < 0 ? h : h.slice(0, i);
    var q = {};
    if (i >= 0) {
      h.slice(i + 1).split('&').forEach(function (kv) {
        if (!kv) return;
        var a = kv.split('=');
        q[decodeURIComponent(a[0] || '')] = decodeURIComponent(a[1] || '');
      });
    }
    return { tab: tab || 'practice', q: q };
  }
  var lastSec = '';
  var currentTab = '';
  function show(force) {
    var h = parseHash();
    var tab = h.tab;
    if (['practice', 'recite', 'list'].indexOf(tab) < 0) tab = 'practice';
    $$('.st-tab').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('data-tab') === tab);
      a.setAttribute('aria-selected', a.getAttribute('data-tab') === tab ? 'true' : 'false');
    });
    $$('.st-view').forEach(function (v) { v.classList.remove('on'); });
    var view = document.getElementById('view-' + tab);
    if (view) view.classList.add('on');
    if (tab === 'practice') renderPractice();
    else if (tab === 'list') renderList();
    else {
      if (h.q.sec && h.q.sec !== lastSec) {
        lastSec = h.q.sec;
        R.cfg.range = h.q.sec;
        set(RCFG_KEY, R.cfg);
        startRecite(recitePool(R.cfg));
      } else {
        if (!h.q.sec) lastSec = '';
        renderRecite();
      }
    }
    if (force || currentTab !== tab) window.scrollTo(0, 0);
    currentTab = tab;
  }

  function updateTop() {
    var el = document.getElementById('topCount');
    if (!el) return;
    var n = daysLeft();
    el.innerHTML = '<b>' + (n > 0 ? n : 0) + '</b> ' + (n > 0 ? '天' : (n === 0 ? '天 · 今天' : '天 · 已考'));
  }
  var ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8 8 0 0 1 0 12"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6"/><path d="M22 9l-5 6"/></svg>';
  function renderSound() {
    var b = document.getElementById('soundBtn');
    if (!b) return;
    b.innerHTML = soundOn ? ICON_ON : ICON_OFF;
    b.setAttribute('aria-label', soundOn ? '关闭音效' : '打开音效');
    b.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  }

  document.addEventListener('click', function (e) {
    var opt = e.target.closest('[data-opt]');
    if (opt) { choosePractice(Number(opt.getAttribute('data-opt'))); return; }
    var tabLink = e.target.closest('.st-tab');
    if (tabLink) {
      e.preventDefault();
      var t = tabLink.getAttribute('data-tab');
      if (parseHash().tab === t) show(true);
      else location.hash = t;
      return;
    }
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'pr-range') return;
    if (act === 'rc-range') return;
    if (act === 'pr-count') {
      P.cfg.count = el.getAttribute('data-count') === 'all' ? 'all' : Number(el.getAttribute('data-count')) || 10;
      set(PCFG_KEY, P.cfg); sfx('click'); renderPracticeSetup(); return;
    }
    if (act === 'pr-hot') {
      P.cfg.hot = !P.cfg.hot; set(PCFG_KEY, P.cfg); sfx('click'); renderPracticeSetup(); return;
    }
    if (act === 'pr-start') { sfx('click'); startPractice(poolFor(P.cfg)); return; }
    if (act === 'pr-next') { nextPractice(); return; }
    if (act === 'pr-wrong') { P.cfg.count = 'all'; startPractice(P.wrong.slice()); return; }
    if (act === 'pr-again') { P.phase = 'setup'; P.histSaved = false; renderPractice(); return; }
    if (act === 'rc-type') {
      R.cfg.type = el.getAttribute('data-type'); set(RCFG_KEY, R.cfg); sfx('click'); renderReciteSetup(); return;
    }
    if (act === 'rc-order') {
      R.cfg.order = el.getAttribute('data-order'); set(RCFG_KEY, R.cfg); sfx('click'); renderReciteSetup(); return;
    }
    if (act === 'rc-start') { sfx('click'); startRecite(recitePool(R.cfg)); return; }
    if (act === 'rc-reveal') { revealRecite(); return; }
    if (act === 'rc-known') { judgeRecite(true); return; }
    if (act === 'rc-unknown') { judgeRecite(false); return; }
    if (act === 'rc-skip') { skipRecite(); return; }
    if (act === 'rc-restart') { R.phase = 'setup'; renderRecite(); return; }
    if (act === 'rc-again-unknown') {
      var list = R.unknown.slice();
      R.cfg.range = 'all'; R.cfg.type = 'all'; R.cfg.order = 'seq';
      startRecite(list); return;
    }
    if (act === 'l-filter') { L.filter = el.getAttribute('data-filter'); sfx('click'); renderList(); return; }
    if (act === 'l-toggle') { toggleKnown(el.getAttribute('data-id')); sfx('click'); return; }
    if (act === 'l-open') {
      var main = el.closest('.st-item-main');
      var d = main ? main.querySelector('.st-item-d') : null;
      if (d) d.hidden = !d.hidden;
      return;
    }
    if (act === 'l-reset') {
      if (!window.confirm('清空所有「已背」记录？练习成绩会保留。')) return;
      known = {}; saveKnown(); renderList(); toast('已清空背诵记录'); return;
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.getAttribute('data-act') === 'pr-range') {
      P.cfg.range = t.value; set(PCFG_KEY, P.cfg); renderPracticeSetup(); return;
    }
    if (t.getAttribute('data-act') === 'rc-range') {
      R.cfg.range = t.value; set(RCFG_KEY, R.cfg); renderReciteSetup(); return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    var tab = parseHash().tab;
    if (tab === 'practice' && P.phase === 'run') {
      if (!P.answered && e.key >= '1' && e.key <= '4') { choosePractice(Number(e.key) - 1); }
      else if (P.answered && e.key === 'Enter') { nextPractice(); }
    } else if (tab === 'recite' && R.phase === 'run') {
      if (!R.revealed && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); revealRecite(); }
      else if (R.revealed && e.key === '1') { judgeRecite(true); }
      else if (R.revealed && e.key === '2') { judgeRecite(false); }
    }
  });

  var soundBtn = document.getElementById('soundBtn');
  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      pref.sound = soundOn;
      set(PREF_KEY, pref);
      renderSound();
      sfx('click');
    });
  }
  window.addEventListener('hashchange', function () { show(false); });
  updateTop();
  renderSound();
  show(true);
})();
