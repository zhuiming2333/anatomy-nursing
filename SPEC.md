# 解剖批注 · 系统解剖学 — 维护规范（SPEC）

纯静态站点，无构建工具、无后端、无 ES module。数据全部以全局对象注入，核心功能 file:// 可开；离线缓存（Service Worker）与 3D 需在 http(s) 下使用。

## 1. 文件职责

| 文件 | 说明 |
|---|---|
| `index.html` | 页面骨架、资源版本号 `?v=23`、Service Worker 注册 |
| `assets/css/app.css` | 全部样式：变量、布局、组件、阅读器、课件、冲刺、响应式、深色、动效降级 |
| `assets/js/app.js` | 单页应用全部逻辑：状态、路由、页面渲染、阅读器、课件弹窗、冲刺、音频、朗读、3D 桥接 |
| `assets/js/course.js` | `window.COURSE`：14 章 811 页彩色批注（含只有图片的页） |
| `assets/js/slides-meta.js` | `window.SLIDE_META`：各章幻灯片张数与宽高，用于显示与预加载 |
| `assets/slides/<章节>/<n>.webp` | 811 张幻灯片原图（全尺寸 1600×1200，循环系统为 1600×900） |
| `assets/slides/thumbs/<章节>/<n>.webp` | 811 张缩略图（章节封面、课件缩略图墙、抽背与重点缩略图） |
| `assets/js/data/{core,terms,qa,mcq,fill,images}.js` | 旧版 `window.ANAT` 数据（题库与图谱） |
| `assets/js/viewer3d.js` + `assets/js/data/m3d.js` + `assets/js/data/m3d-<id>.js` + `assets/vendor/three.min.js` | 3D 查看器、场景索引与 11 个按需加载的场景数据 |
| `sw.js` | 离线缓存（`anat-notes-v23`） |
| `manifest.webmanifest` / `favicon.svg` | PWA 清单与图标 |
| `README.md` | 面向使用者的说明与来源署名 |

## 2. 数据格式

### window.COURSE（课件批注）

```js
window.COURSE = {
  meta: { title, subtitle, updated, counts: { chapters: 14, pages: 811, core: 739, key: 179, chars: 62791 } },
  chapters: [{
    id: "lower-limb",           // 小写-连字符；用于 #/learn/<id>、#/slides/<id>、#/focus?ch=
    name: "下肢骨及其连结",
    source: "下肢骨及其连结-大港", // 原文件名（无扩展名）
    kind: "pdf" | "ppt" | "pptx",
    group: "运动系统 · 骨与连结",  // 首页学习地图 / 课件页分组
    icon: "🦴",
    pages: [{ n: 3, t: "一、下肢骨共62块", p: [{ runs: [{ t: "…", lv: "normal"|"core"|"key" }] }] }],
    stats: { core: 19, key: 0, corePages: 9, keyPages: 0 }
  }]
};
```

- `pages` 覆盖课件全部页：`n` 从 1 到该章页数连续，与课件原页、幻灯片图文件一一对应；封面、纯图页也保留（`p: []`）。学习统计按全页计算，抽背 / 标题等有文字的页用 `p.length > 0` 判断。
- 颜色等级 `lv`：`core` = 红 / 橙 / 深红 / 玫红；`key` = 绿 / 紫 / 青；其余（蓝、黑、主题 scheme 色）为 `normal`。邻接同色 run 在生成时合并；一段若同时含两色，渲染保留各 run 的颜色，但重点条目归入 `core`。
- **当前统计（运行时常量）**：14 章、811 页、665 页有文字、`POINTS` 916 条（`core` 739 + `key` 177）、`QITEMS` 1028 道、`STATS.slides = 811`。`meta.counts.key` 为 179（按原始 run 计数），与 177 条的差异来自同段红绿混排。
- 标题 `t` 为程序自动标题，可能含噪声；前端 `titleOf()` 对空标题、邮箱（含 `@`）、日期开头（`^\d{4}[.\/-]\d`）、长度 >34 的标题回退为「章节名 · P页号」。正文以课件原图为准。
- 修改数据保持 `window.COURSE = {...};`（无 export / import）。

### window.SLIDE_META

```js
window.SLIDE_META = {
  chapters: { "lower-limb": { count: 37, w: 1600, h: 1200, expected: 37 }, /* …14 章 */ },
  total: 811
};
```

- `count` 为实际生成的幻灯片图数量，`expected` 为 course.js 中的页数，构建时应相等；`w`/`h` 用于 `<img width height>` 防止布局跳动。
- 图片路径固定为 `assets/slides/<章节id>/<页号>.webp` 与 `assets/slides/thumbs/<章节id>/<页号>.webp`；`app.js` 中 `slideSrc()` / `slideThumb()` 是唯一拼接入口。

### window.ANAT（旧，题库与图谱）

```js
window.ANAT = {
  meta, chapters: [{ id, name, glyph, color }], tips: [{ id, kind, chapter, title, text, note }],
  terms: [{ id, term, en, chapter, def, tags, clozes }],
  qa:    [{ id, q, chapter, star, a, points: [{ k, t }], tags }],
  mcq:   [{ id, q, chapter, opts: [...], ans /* 索引 */, exp? }],
  fill:  [{ id, chapter, text /* 答案用 {…} 包裹 */ }],
  images:[{ file, title, chapter, type, desc, credit }]
};
```

- 旧章节 id：`intro, osteo, arthro, myo, digest, resp, urinary, male, female, peritoneum, cardio, lymph, sensory, nervous`（题库筛选用这套，与新 14 章不一一对应）。
- `core.js` 的 `tips` / `chapters` 在本版只作题库筛选用，tips 当前未在界面展示；不要删除 `core.js`。
- `vocab.js` / `lecture.js` 已随重写移除（中英术语旧表不在本版界面上，原文件可从 git 历史取回）。

## 3. 前端状态与存储

- localStorage 键：`anat-notes-v2`；默认状态在 `DEFAULT_STATE`：

```js
{ theme:"light", sound:true, speech:true, motion:true, goal:12, ttsRate:1,
  examDate:"2026-12-24",
  slides:{页面已掌握}, points:{重点已背}, bookmarks:{收藏},
  quiz:{ attempts, best }, today:{ date:"YYYY-MM-DD", count },
  streak:{ days, last:"YYYY-MM-DD" }, lastChapter:"", lastPages:{章节id:页号},
  sprint:{ date:"", ids:[], i:0, got:0, missed:[], scope:"hl" } }
```

- `slides` 键为「章节 id + `#` + 页号」（如 `lower-limb#5`）；`points` / `bookmarks` 键为重点条目 id（`POINTS` 生成，`章节@页号@段序号`）。修改生成规则要兼容旧键或清空测试。
- `sprint.scope` 只能是 `hl`（只排有彩标的页，默认）或 `all`（全部页）；`sprint.date` 为当天日期；`ids` 为当天计划页面键（`章节#页号`），`i` 当前进度，`got` 本轮记牢数，`missed` 没记住的队列；已掌握页在进入冲刺时自动从计划剔除，跨日自动重排。`newSprintPlan()` 在进冲刺页、改考试日期 / 每日目标 / 范围时调用。
- `examDate` 为本地日期 `YYYY-MM-DD`（默认 2026-12-24），`examInfo()` 计算距考试天数与文案；`daysLeftForPlan()` 至少返回 1，避免考试当天除零。
- `slides` 与 `points` 是两套独立掌握度；`today.count` 在自测答对或冲刺点「记牢了」时 +1，达到 `goal` 时触发完成音效与彩带；连续天数由 `streak` 按日计算（`bumpToday()`）。
- 设置里「清空进度」只重置 slides / points / bookmarks / quiz / today / streak / lastChapter / lastPages / sprint，保留 theme、goal、sound、speech、motion、ttsRate、examDate。
- 学习进度、收藏等所有读写集中走 `loadState()` / `save()`；新增状态要同步加进 `DEFAULT_STATE` 并做类型校验（见 `loadState` 中对 `lastPages` / `examDate` / `sprint` 的兜底）。

## 4. 路由与页面

`parseHash()` → `{ name, arg, q }`，由 `handleRoute()` 分发；`renderChrome()` 重画侧栏 / 顶栏 / 底栏，`paintView()` 切主视图并触发渐显。`handleRoute` 用 name/arg/query 组合成 key 判断是否回到顶部；`learn` 的 key 包含 `?p=`。

| hash | 页面 | 关键实现 |
|---|---|---|
| `#/home` | 今日 | `renderHome`；倒计时、目标环、统计、今日冲刺与课件入口、抽背、学习地图 |
| `#/sprint` | 冲刺 | `renderSprint`；`ensureSprintPlan()` 自动排计划；看图回忆 → 翻面对照批注 → 记牢 / 没记住；范围切换、重排、重刷没记住的页 |
| `#/learn` / `#/learn/<chId>?p=<n>` | 学习 | `renderLearn`（章节卡片）/ `renderChapter`（单页图文阅读器）；`readerGo()` 翻页；`S.lastPages` 记忆上次页码；支持「只看彩标」「遮住彩字」、朗读本页、记牢 |
| `#/slides` / `#/slides/<chId>` | 课件 | `renderSlides`（14 份课件封面与进度）/ `renderDeck`（缩略图墙、只看彩标页）；`openDeckLightbox` 全屏大图 + 批注，左右翻页 |
| `#/focus?ch=&lv=&q=&bm=1&mask=1` | 重点 | `renderFocus`；筛选状态经 `focusHash()` 同步到 URL；每页 24 条；每条带原页缩略图与看原页链接 |
| `#/quiz` | 自测 | `renderQuizSetup` / `renderQuiz` / `quizSummaryHtml`；挖空题每次进入重新生成 |
| `#/bank` | 题库 | `renderBank`；tab = mcq/fill/qa/terms，每页 8 条 |
| `#/atlas` | 图谱 | `renderAtlas`；内部 `AT.tab` = images/3d，3D 懒加载 |
| `#/settings` | 设置 | `renderSettings`；主题、动效、音效、朗读语速、考试日期、每日目标、统计、导出、清空、关于 |

- 导航：`NAV_DEFS` 顺序 home / sprint / learn / slides / focus / quiz / bank / atlas / settings；桌面侧栏分「每日：home,sprint；课程：learn,slides,focus；训练：quiz,bank,atlas；系统：settings」；手机底栏固定 home / learn / sprint / slides + 更多（focus/quiz/bank/atlas/settings）。
- 冲刺计划：`sprintPool(scope)` 取未掌握页并按 `core > key > normal` 稳定排序；`sprintDailyTarget()` = ceil(未掌握页数 / `daysLeftForPlan()`)，至少 1 页；`newSprintPlan()` 从队首取「当天目标」页写入 `S.sprint`。`sprint-got` 写 `S.slides[id]=true`、`got++`、`i++` 并 `bumpToday()`；`sprint-miss` 把当前页加入 `missed` 后 `i++`；完成且 `missed` 为空时放完成音效与彩带；`sprint-retry` 只重刷 `missed` 中仍未掌握的页。
- 阅读器：`renderChapter(view,id,r)` 从 `r.q.get("p")` 或 `S.lastPages[id]` 取页并校验；左图 `<button.fig-zoom data-action="deck-open">` 可放大；右侧批注按 `renderRuns` 还原颜色。键盘 ←/→ 在 learn 路由调用 `readerGo`；有弹窗时优先给 `stepDeckLightbox(±1)`；Esc 只关弹窗。
- 课件弹窗：`deckModalBody(ch,n)` / `openDeckLightbox(chId,n)` / `refreshDeckLightbox()`（只替换 `.modal-card` 内容，保留弹窗与滚动位置）/ `stepDeckLightbox(dir)` 循环翻页；`SL.lightbox = { ch, n }`。
- 自测题生成：`QITEMS` 由 `POINTS` 中每条重点的彩标 run 生成（共 1028 道当前数据）；`makeQuestion()` 返回 `{ q, opts, ans }`，干扰项同章优先、长度相近且不重复出现在题干中；渲染时取 `it.opts` / `it.ans`。
- 遮彩字：`mark.hl.hl-core / .hl-key` 常驻；父级加 `.mask-on` 隐藏，点击给该 mark 加 `.revealed`。按钮文案统一用「遮住彩字 / 揭示彩字」。阅读器内 `.hl` 点击由事件委托在 `.mask-on` 父级时给该 mark 加 `.revealed`。
- 标题兜底：`titleOf(ch, pg)` 处理空标题、含 `@` 的邮箱、日期开头、长度 >34 的标题，回退「章名 · Pn」。

## 5. 视觉与交互约定

- 设计变量集中在 `app.css` 顶部的 `:root`（字体、`--rail-w:236px`、`--topbar-h:58px`、`--radius:20px`）与 `html[data-theme="light"]` / `[data-theme="dark"]`：`--bg / --paper / --ink / --red / --green / --blue / --gold`。新增颜色用变量，不写死亮色。
- 字体：标题与正文偏衬线 `--font-serif`，界面用 `--font-ui`，小标签用 `--font-mono`。版式是「纸墨 + 红笔」的编辑式界面；暗色强调对比度。
- 响应式断点：`>1080px` 完整侧栏；`≤1040px` 阅读器 `.reader-grid` 与课件弹窗 `.deck-modal-grid` 改单列；`≤980px` 隐藏侧栏、显示底部标签栏、`.view` 底部留 96px；`≤640px` 再收紧网格、`.deck-grid` 两列、`.sprint-judge` 纵排、`.quote-figure` 92px；`prefers-reduced-motion` 与 `html[data-motion="off"]` 双保险关闭动效。
- 动效只做淡入、位移、缩放与揭示；不要引入依赖或动画库。音效集中在 `sfx(kind)` / `beep()`（Web Audio 合成，`S.sound` 控制；kind = click / flip / soft / toggle / reveal / correct / wrong / complete）；朗读用 `speechSynthesis`（`S.speech`、`S.ttsRate`），离开页面要 `stopSpeak()`。
- 可访问性：按钮/链接有 aria-label 或可见文字；焦点环用 `--blue`；`prefers-reduced-motion` 必须保留；弹层打开加 `body.modal-open`，Esc 关闭；弹窗里点击 `.modal-close` 或遮罩关闭。
- 3D 生命周期：`ensureM3()` 串行加载 three → viewer3d → `m3d.js`（场景索引，`?v=23`）；`initM3()` 渲染场景标签并调用 `loadM3Scene(id)`；`loadM3Scene(id)` 检查 `window.ANAT.m3d.geoms` 是否包含该场景全部 `parts[].g`，缺则用 `loadScript()` 加载 `assets/js/data/m3d-<id>.js?v=23` 后挂载，用 `m3LoadToken` 丢弃已切换场景 / 离开页面的过期回调。`teardown3d()` 在切出图谱、切 tab 或切换场景时销毁旧查看器；不要重复创建 canvas。`#m3hint` 保留在 `#m3stage` 内，加载中显示场景名，失败时显示错误与 `data-action="m3-retry"` 重试按钮，挂载成功后 `display:none`；切场景开始时清空 `#m3parts` / `#m3tools` / `#m3info`。

## 6. Service Worker 与发布

- 当前缓存：`anat-notes-v23`（`sw.js` 顶部 `VERSION`）。`CORE` 预缓存 15 项：页面、样式、app.js、course.js、slides-meta.js、六份数据 js、viewer3d.js；**不预缓存**大文件（three.min.js、m3d.js 索引与各 `m3d-<id>.js` 场景、图片、幻灯片）。
- 大资源策略（`isBigAsset`）：`/assets/img/`、`/assets/slides/`、`/assets/vendor/`、`m3d*.js`（匹配 `/\/assets\/js\/data\/m3d[^/]*\.js(?:$|\?)/`）走缓存优先（命中即返回、未命中联网并写入）；其余页面 / 脚本 / 样式 / 数据走网络优先（断网回退缓存，导航请求回退 `index.html`）；跨域请求不拦截。
- 版本升级：发布新代码前同时递增 ① `index.html` 和 `app.js` 里的 `?v=23`（含 three / viewer3d / m3d 索引与场景文件）；② `sw.js` 的 `VERSION` 与 `CORE` 里的 `?v=23`。旧 `anat-*` 缓存在 activate 时清理。
- 离线边界：首次访问后页面、批注与旧题库可用；幻灯片图、图谱图片各自首次加载后才离线可用（811 张全量约 76MB，不预缓存）；3D 索引随页面在首次进入 3D 时缓存，默认场景（泌尿系统）首次进入 3D 后即可离线；其余场景离线时未加载过会显示失败与重试按钮。file:// 下不注册 SW，核心功能仍可用。
- 发布：GitHub 仓库 `zhuiming2333/anatomy-nursing`，`main` 分支根目录直接作为 GitHub Pages 站点；`.nojekyll` 保留。无需构建命令。

## 7. 验证清单（改动后至少跑一遍）

- 所有路由可进入：home / sprint（翻面、记牢、没记住、完成总结、重刷、切范围、重排）/ learn（翻页、键盘、页码跳转、大图、遮字、只看彩标、掌握、朗读）/ learn/<id>?p=<n> / slides 与 slides/<id>（只看彩标页、缩略图、弹窗左右翻页）/ focus（筛选与搜索、看原页）/ quiz（答对、答错、总结页）/ bank 四个 tab / atlas 图片与 3D 切换 / settings（考试日期改动后冲刺重排、导出、清空）。
- 阅读器：`ArrowRight` / `ArrowLeft` 翻页且地址栏 `?p=` 同步；阅读器按钮「记牢了」写 `S.slides` 并更新进度、页码网格 `.mastered` 与标签「已掌握」；大图弹窗打开后左右键翻页、Esc 关闭。
- 冲刺：默认 `scope=hl`；距离 12-24 约 8 天时全新状态应显示未掌握彩标页 318 页、每天计划 40 页（`all` 为 811 页、102 页/天）；以实际数据与 `bumpToday` 结果为准；记牢计入今日目标；没记住的页在本轮结束后可单独重刷。
- 遮彩字、揭示、收藏、已背、已掌握、今日目标、连续天数、导出、清空进度在 localStorage 中表现正确（清空保留 examDate）。
- 桌面（≥1280）、平板（约 768）、手机（390×844，另测 360）无横向滚动；移动端底栏不遮挡内容；阅读器 / 课件弹窗 / 冲刺在窄屏不溢出。
- 深色主题下无白底黑字块、对比度可读；`prefers-reduced-motion` / 设置关闭动效后无关键动画。
- 无 console error；Service Worker 安装成功、断网后刷新能打开首页；看过的幻灯片图断网后仍能显示；3D 只在进入 3D 标签后才加载 three / viewer3d / `m3d.js` 索引；首次进入只额外加载默认场景 `m3d-urinary.js`，切换场景只加载对应 `m3d-<id>.js`；场景加载失败后重试可恢复。
- 数据一致性：首页统计 `STATS`（14 / 811 / 665 / 739 / 177）、重点 `POINTS` 916、自测 `QITEMS` 1028、旧题库 380、图谱 24、幻灯片原图与缩略图各 811 张且与 `SLIDE_META.chapters[id].count` 一致。

## 8. 已知限制 / 后续可做

- 课程批注是程序自动抽取，标题与断行偶有瑕疵；前端标题已兜底，正文与重点以课件原图为准。
- 幻灯片原图由对应课件逐页导出，与课件原页一一对应；如需更新某一章，只需重新生成该章 `assets/js/course.js` 中的 pages 与 `slides-meta.js` 中对应条目、替换 `assets/slides/<id>/` 与 `thumbs/<id>/` 的图，并递增版本号。
- 自测题为规则挖空，不是人工审题；同一重点的挖空可能偏机械，干扰项取同章彩标，遇到同章不足时分母会变少。后续可人工校订题库快照。
- 重点与题库章节体系不同（新 14 章 vs 旧 14 类）；目前未做跨体系映射，题库筛选沿用旧章节。
- 中英术语 105 条在重写时未接入新界面；如需恢复可从 git 历史取 `vocab.js` 并加一个题库 tab。
- 幻灯片图按需缓存、不预缓存全量；离线前需要在联网状态看过对应页。
- 目录里的 `README.md` 面向使用者，本文件面向维护者；数据生成脚本在仓库外（`anatomy-work/`）。