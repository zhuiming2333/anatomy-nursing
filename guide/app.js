(function(){
  'use strict';
  var G = window.GUIDE;
  var app = document.getElementById('app');
  if (!G || !app) return;

  var KEY = 'anat-guide-v1';
  var state = load();
  var audioCtx = null;

  function load(){
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '{}');
      return { sound: v.sound !== false, check: v.check || {} };
    } catch(e){ return { sound: true, check: {} }; }
  }
  function save(){
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){}
  }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function fmt(sec){
    sec = Math.max(0, Math.round(sec || 0));
    return Math.floor(sec/60) + ':' + pad(sec%60);
  }
  function dur(sec){
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec/60), s = sec%60;
    return m + '′' + (s ? pad(s) + '″' : '');
  }
  function todayStr(){
    var d = new Date();
    return (d.getMonth()+1) + '/' + d.getDate();
  }
  function daysLeft(){
    var exam = new Date(G.meta.exam);
    return Math.ceil((exam.getTime() - Date.now()) / 86400000);
  }
  function icon(name, size){
    var p = {
      sound:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 8a5 5 0 0 1 0 8"/><path d="M19.5 5.5a9 9 0 0 1 0 13"/>',
      mute:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M18 9l4 6M22 9l-4 6"/>',
      arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
      check:'<path d="M4 12l5 5L20 6"/>',
      close:'<path d="M6 6l12 12M18 6L6 18"/>'
    }[name] || '';
    return '<svg width="'+(size||16)+'" height="'+(size||16)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
  }

  function tone(freq, start, length, type, vol){
    if (!audioCtx) return;
    var o = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, audioCtx.currentTime + start);
    g.gain.linearRampToValueAtTime(vol || .035, audioCtx.currentTime + start + .012);
    g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + start + length);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(audioCtx.currentTime + start);
    o.stop(audioCtx.currentTime + start + length + .02);
  }
  function ensureAudio(){
    if (!state.sound) return;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){}
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function sfx(kind){
    if (!state.sound) return;
    ensureAudio();
    if (!audioCtx) return;
    if (kind === 'flip') { tone(520,0,.08,'sine',.028); tone(760,.05,.1,'sine',.02); }
    else if (kind === 'check') { tone(660,0,.07,'triangle',.03); tone(990,.06,.12,'sine',.025); }
    else if (kind === 'open') { tone(300,0,.09,'sine',.025); tone(450,.06,.12,'sine',.018); }
    else { tone(420,0,.05,'sine',.02); }
  }

  function heroHtml(){
    var stats = G.meta.stats || {};
    var n = daysLeft();
    var dayText = n > 0 ? n : (n === 0 ? '今' : '已');
    var dayNote = n > 0 ? '天后考试' : (n === 0 ? '天就是考试' : '考试已过');
    return '<section class="hero wrap" id="overview">'
      + '<div class="hero-grid"><div>'
      + '<div class="kicker">2026 秋 · 系统解剖学 · 护理</div>'
      + '<h1>把老师直播里<br>反复敲的，<em>再过一遍</em>。</h1>'
      + '<p class="hero-sub">两段直播，<b>' + esc(G.meta.duration) + '</b>，老师从运动系统一路串到生殖系统。这个页面把画面、板书和原话拆成 <b>' + G.sections.length + ' 个板块</b>，按考试顺序排好；先看红字，再遮住回忆，最后只看错题。</p>'
      + '</div>'
      + '<aside class="exam-card">'
      + '<div class="exam-date">' + esc(G.meta.examLabel) + '<span>EXAM</span></div>'
      + '<div class="count-days"><b>' + esc(dayText) + '</b><i>' + esc(dayNote) + '</i></div>'
      + '<p class="mono" style="margin:2px 0 0;color:var(--muted)">今天 ' + todayStr() + ' · 建议每天 2 个板块</p>'
      + '<div class="stat-grid">'
      + '<div class="stat"><b>' + G.sections.length + '</b><span>直播板块</span></div>'
      + '<div class="stat"><b>' + (stats.points || 0) + '</b><span>老师强调点</span></div>'
      + '<div class="stat"><b>' + (stats.quotes || 0) + '</b><span>原话摘录</span></div>'
      + '<div class="stat"><b>' + esc(G.meta.duration) + '</b><span>直播总时长</span></div>'
      + '</div></aside></div></section>';
  }

  function tracksHtml(){
    var rows = G.meta.videos.map(function(v){
      var segs = G.sections.filter(function(s){ return s.video === v.id; });
      if (!segs.length) return '';
      var total = segs.reduce(function(a,s){ return a + (s.end - s.start); }, 0) || 1;
      var bar = segs.map(function(s){
        var w = Math.max(2, (s.end - s.start) / total * 100);
        return '<button class="seg" style="flex:' + w + ' 1 0;--c:' + s.accent + '" data-target="' + s.id + '" title="' + esc(s.title + ' ' + fmt(s.start) + '–' + fmt(s.end)) + '">'
          + '<b>' + esc(s.short || s.title) + '</b><i>' + fmt(s.start) + '</i></button>';
      }).join('');
      return '<div class="track"><div class="track-head"><b>' + esc(v.short) + '</b><span>' + esc(v.dur) + '</span></div><div class="track-bar">' + bar + '</div></div>';
    }).join('');
    return '<section class="overview wrap reveal" id="timeline">'
      + '<div class="sec-label"><h2>直播地图</h2><p>按时间轴点击任意板块，直接跳到对应复盘</p></div>'
      + '<div class="tracks">' + rows + '</div>'
      + '<div class="legend"><span><i style="background:#D3402B"></i>运动系统</span><span><i style="background:#C79A45"></i>骨连结</span><span><i style="background:#3F7B57"></i>肌学 / 消化</span><span><i style="background:#3C6C9C"></i>呼吸 / 泌尿</span><span><i style="background:#7A5AA6"></i>生殖 / 腹膜</span></div>'
      + '</section>';
  }

  function pointsHtml(list){
    return '<ul class="points">' + list.map(function(p, i){
      var hot = p.hot || /必考|高频|易错|重点|名词|简答/.test(p.tag || '');
      return '<li><span class="pt-n">' + pad(i+1) + '</span><div>'
        + '<p class="pt-t">' + esc(p.t) + '</p>'
        + (p.d ? '<p class="pt-d">' + esc(p.d) + '</p>' : '')
        + '</div>' + (p.tag ? '<span class="pt-tag' + (hot ? ' hot' : '') + '">' + esc(p.tag) + '</span>' : '')
        + '</li>';
    }).join('') + '</ul>';
  }

  function quizHtml(list){
    if (!list || !list.length) return '';
    return '<div class="quiz"><div class="mono" style="color:var(--muted);font-size:.64rem;letter-spacing:.12em">遮住答案，先自己说一遍</div>'
      + list.map(function(q, i){
        return '<details><summary><span>' + (i+1) + '. ' + esc(q.q) + '</span></summary><div class="ans">' + esc(q.a) + '</div></details>';
      }).join('') + '</div>';
  }

  function sectionHtml(s, i){
    return '<section class="sec-card reveal" id="s-' + s.id + '" data-no="' + pad(i+1) + '" style="--accent:' + s.accent + '">'
      + '<div class="sec-head"><div>'
      + '<p class="sec-kicker"><b>' + esc(s.videoLabel || s.group) + '</b><span>直播 ' + fmt(s.start) + '–' + fmt(s.end) + '</span></p>'
      + '<h3>' + esc(s.title) + '</h3>'
      + '<p class="sec-sub">' + esc(s.sub) + '</p>'
      + '</div><div class="sec-time"><b>' + dur(s.end - s.start) + '</b><span>LIVE</span></div></div>'
      + '<div class="sec-body"><div>'
      + pointsHtml(s.points || [])
      + (s.quote ? '<blockquote class="quote"><p>「' + esc(s.quote.text) + '」</p><cite><span>直播口述 · 转写整理 · ' + fmt(s.quote.at) + '</span><span>' + esc(s.videoLabel || '') + '</span></cite></blockquote>' : '')
      + quizHtml(s.quiz)
      + (s.ref ? '<a class="ref" href="' + esc(s.ref.href) + '">' + esc(s.ref.label) + icon('arrow', 13) + '</a>' : '')
      + '</div>'
      + '<figure class="shot"><img src="' + esc(s.img.thumb) + '" data-full="' + esc(s.img.full) + '" alt="' + esc(s.title) + ' 直播画面" width="640" height="480" decoding="async"><figcaption><b>直播画面</b> · ' + esc(s.img.cap) + '</figcaption></figure>'
      + '</div></section>';
  }


  function drillHtml(){
    var cards = [
      { tab:'practice', n:'01', t:'练习', d:'从强调点抽选择题，答错指出板块与直播时间', meta:'10 / 20 题' },
      { tab:'recite', n:'02', t:'背诵测试', d:'先分简答题与选择题，翻面背标准答法和采分点', meta:'61 简答 · 40 选择' },
      { tab:'list', n:'03', t:'背诵清单', d:'按板块逐条勾掉，勾选与背诵测试同步', meta:'101 个点' }
    ];
    return '<section class="drill wrap" id="drill">'
      + '<div class="drill-head"><div><div class="kicker">DRILL · 练与背</div>'
      + '<h2>光看不够，练三遍</h2><p>先把不会的揪出来，再背标准答法，最后用清单确认没有漏。</p></div>'
      + '<a class="drill-all" href="study.html">打开练与背 <span>→</span></a></div>'
      + '<div class="drill-grid">' + cards.map(function(c){
          return '<a class="drill-card" href="study.html#' + c.tab + '"><i>' + c.n + '</i>'
            + '<b>' + c.t + '</b><span>' + c.d + '</span><em>' + c.meta + '</em></a>';
        }).join('') + '</div></section>';
  }

  function sectionsHtml(){
    return '<div class="sections wrap" id="sections"><div class="sec-label"><h2>' + G.sections.length + ' 个板块</h2><p>每个板块：老师强调 → 原话 → 直播画面 → 自测</p></div>'
      + G.sections.map(sectionHtml).join('') + '</div>';
  }

  function checklistHtml(){
    if (!G.checklist || !G.checklist.length) return '';
    var done = G.checklist.filter(function(c){ return state.check[c.id]; }).length;
    return '<section class="checklist wrap reveal" id="checklist"><div class="check-card">'
      + '<div style="display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap">'
      + '<div><p class="mono" style="color:var(--muted);margin:0 0 6px">FINAL 96 HOURS</p><h2 style="font-family:var(--serif);font-size:1.7rem;margin:0">最后四天，只做四件事</h2></div>'
      + '<div class="mono" id="checkCount" style="color:var(--muted)">' + done + ' / ' + G.checklist.length + ' 完成</div></div>'
      + '<div class="check-grid">' + G.checklist.map(function(c){
        var on = !!state.check[c.id];
        return '<a class="check' + (on ? ' done' : '') + '" href="#s-' + c.target + '" data-check="' + c.id + '">'
          + '<span class="check-box">' + icon('check', 12) + '</span><span><span class="check-t">' + esc(c.title) + '</span><span class="check-d">' + esc(c.desc) + '</span></span></a>';
      }).join('') + '</div>'
      + '<p style="font-size:.76rem;color:var(--muted);margin:14px 0 0">勾选会保存在本机；换设备不同步。</p>'
      + '</div></section>';
  }

  function gapsHtml(){
    if (!G.gaps || !G.gaps.length) return '';
    return '<section class="gaps wrap reveal" id="gaps"><div class="sec-label"><h2>直播没串到的</h2><p>老师这次只讲了运动系统和内脏学；这三块按课件红标自己过一遍</p></div>'
      + '<div class="gap-grid">' + G.gaps.map(function(g){
        return '<a class="gap" href="' + esc(g.href) + '"><b>' + esc(g.title) + '</b><span>' + esc(g.desc) + '</span><em>' + esc(g.meta) + '</em></a>';
      }).join('') + '</div></section>';
  }

  function footHtml(){
    return '<footer class="foot"><div class="wrap foot-in">'
      + '<span>解剖批注 · 考前指南 · 按 2026-12-20 直播整理</span>'
      + '<span><a href="../index.html">完整课件与题库</a> · 关胜涵 制作</span>'
      + '</div></footer>';
  }

  function bind(){
    document.addEventListener('click', function(e){
      var seg = e.target.closest('[data-target]');
      if (seg) {
        var el = document.getElementById('s-' + seg.getAttribute('data-target'));
        if (el) { sfx('flip'); el.scrollIntoView({behavior:'smooth', block:'start'}); }
        return;
      }
      var chk = e.target.closest('[data-check]');
      if (chk) {
        var id = chk.getAttribute('data-check');
        state.check[id] = !state.check[id];
        chk.classList.toggle('done', !!state.check[id]);
        save();
        var total = G.checklist.length;
        var done = G.checklist.filter(function(c){ return state.check[c.id]; }).length;
        var cnt = document.getElementById('checkCount');
        if (cnt) cnt.textContent = done + ' / ' + total + ' 完成';
        sfx('check');
        return;
      }
      var img = e.target.closest('.shot img');
      if (img) {
        var lb = document.getElementById('lightbox');
        var big = document.getElementById('lbImg');
        if (lb && big) {
          big.src = img.getAttribute('data-full');
          big.alt = img.alt;
          lb.classList.add('on');
          sfx('open');
        }
        return;
      }
      if (e.target.closest('#soundBtn')) {
        state.sound = !state.sound;
        save();
        renderSound();
        if (state.sound) { ensureAudio(); sfx('check'); }
        return;
      }
      if (e.target.closest('.lb-close') || (e.target.id === 'lightbox')) {
        var l = document.getElementById('lightbox');
        if (l) l.classList.remove('on');
        return;
      }
      if (e.target.closest('summary')) sfx('open');
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape') {
        var l = document.getElementById('lightbox');
        if (l) l.classList.remove('on');
      }
    });
    document.addEventListener('pointerdown', ensureAudio, {once:true});
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, {rootMargin:'0px 0px -8% 0px', threshold:.08});
      document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('in'); });
    }
  }

  function renderSound(){
    var b = document.getElementById('soundBtn');
    if (!b) return;
    b.innerHTML = icon(state.sound ? 'sound' : 'mute', 16);
    b.setAttribute('aria-label', state.sound ? '关闭音效' : '打开音效');
    b.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
  }

  function mount(){
    app.innerHTML = heroHtml() + tracksHtml() + drillHtml() + sectionsHtml() + checklistHtml() + gapsHtml() + footHtml();
    var topCount = document.getElementById('topCount');
    if (topCount) {
      var n = daysLeft();
      topCount.innerHTML = '<b>' + (n > 0 ? n : 0) + '</b> ' + (n > 0 ? '天' : (n === 0 ? '天 · 今天' : '天 · 已考'));
    }
    renderSound();
    bind();
  }

  mount();
})();
