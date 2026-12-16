# 解剖批注 · 系统解剖学 — 维护规范（SPEC）

纯静态站点，无构建工具、无后端、无 ES module。数据全部以全局对象注入，核心功能 file:// 可开；离线缓存（Service Worker）与 3D 需在 http(s) 下使用。

## 1. 文件职责

| 文件 | 说明 |
|---|---|
| `index.html` | 页面骨架、资源版本号 `?v=22`、Service Worker 注册 |
| `assets/css/app.css` | 全部样式：变量、布局、组件、响应式、深色、动效降级 |
| `assets/js/app.js` | 单页应用全部逻辑：状态、路由、页面渲染、音频、朗读、3D 桥接 |
| `assets/js/course.js` | `window.COURSE`：14 章彩色批注 |
| `assets/js/data/{core,terms,qa,mcq,fill,images}.js` | 旧版 `window.ANAT` 数据 |
| `assets/js/viewer3d.js` + `assets/js/data/m3d.js` + `assets/js/data/m3d-<id>.js` + `assets/vendor/three.min.js` | 3D 查看器、场景索引与 11 个按需加载的场景数据 |
| `sw.js` | 离线缓存 |
| `manifest.webmanifest` / `favicon.svg` | PWA 清单与图标 |
| `README.md` | 面向使用者的说明与来源署名 |

## 2. 数据格式

### window.COURSE（新，课件批注）

```js
window.COURSE = {
  meta: { title, subtitle, updated, counts: { chapters: 14, pages: 716, core: 739, key: 179, chars } },
  chapters: [{
    id: 'lower-limb',           // 小写-连字符；用于 #/learn/<id>、#/focus?ch=
    name: '下肢骨及其连结',
    source: '下肢骨及其连结-大港', // 原文件名（无扩展名）
    kind: 'pdf' | 'ppt' | 'pptx',
    group: '运动系统 · 骨与连结',  // 首页学习地图 / 学习页分组
    icon: '🦴',
    pages: [{ n: 3, t: '一、下肢骨共62块', p: [{ runs: [{ t: '…', lv: 'normal'|'core'|'key' }] }] }],
    stats: { core: 19, key: 0, corePages: 9, keyPages: 0 }
  }]
};
```

- `pages` 保留原课件页序号；空页（封面、图片页）也保留，展示时跳过无文字页。`t` 为程序自动标题，可能含噪声（邮箱、日期、长标题），前端 `titleOf()` 会回退为「章节名 · P页号」。
- 颜色等级 `lv`：`core` = 红 / 橙 / 深红 / 玫红；`key` = 绿 / 紫 / 青；其余（蓝、黑、主题 scheme 色）为 `normal`。一段若同时含两色，渲染保留各 run 的颜色，但重点统计归入 `core`。
- **当前统计**：716 条页面记录、665 页有文字、`core` 段 739、`key` 段 177（原始 `meta.counts.key` 为 179，其中 2 段与红笔同段）。用户可见口径以运行时 `STATS / POINTS` 为准。
- 修改数据时保持 `window.COURSE = {...};` 形式（无 export / import）。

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

- 旧章节 id：`intro, osteo, arthro, myo, digest, resp, urinary, male, female, peritoneum, cardio, lymph, sensory, nervous`（比新 14 章多出不少旧分类，题库筛选用的是这套）。
- `core.js` 的 `tips` / `chapters` 在本版只作题库筛选用，tips 当前未在界面展示；不要删除 `core.js`。
- `vocab.js` / `lecture.js` 已随重写移除（中英术语旧表不在本版界面上，原文件可从 git 历史取回）。

## 3. 前端状态与存储

- localStorage 键：`anat-notes-v2`；默认状态在 `DEFAULT_STATE`：

```js
{ theme:'light', sound:true, speech:true, motion:true, goal:12, ttsRate:1,
  slides:{页面已掌握}, points:{重点已背}, bookmarks:{收藏},
  quiz:{ attempts, best }, today:{ date:'YYYY-MM-DD', count },
  streak:{ days, last:'YYYY-MM-DD' }, lastChapter:'' }
```

- `slides` / `points` / `bookmarks` 的键：页面用「章节 id + 页号」，重点用条目 id（由 `POINTS` 生成）。修改生成规则要兼容旧键或清空测试。
- `slides` 与 `points` 是两套独立掌握度；`today.count` 在自测答对时 +1，用于每日目标环；连续天数由 `streak` 按日计算。
- 设置里「清空进度」只重置 slides / points / bookmarks / quiz / today / streak / lastChapter，保留 theme、goal、sound、speech、motion、ttsRate。
- 学习进度、收藏等所有读写集中走 `loadState()` / `save()`；新增状态要同步加进 `DEFAULT_STATE` 并做类型校验。

## 4. 路由

`parseHash()` → `{ name, arg, q } `，由 `handleRoute()` 分发；`renderChrome()` 重画侧栏 / 顶栏 / 底栏，`paintView()` 切主视图并触发渐显。

| hash | 页面 | 关键实现 |
|---|---|---|
| `#/home` | 今日 | `renderHome`；目标环、统计、抽背、地图 |
| `#/learn` / `#/learn/<chId>` | 学习 | `renderLearn` / `renderChapter`；只看彩标 `only-focus`、遮字、单页掌握 |
| `#/focus?ch=&lv=&q=&bm=1&mask=1` | 重点 | `renderFocus`；筛选状态经 `focusHash()` 同步到 URL；每页 24 条 |
| `#/quiz` | 自测 | `renderQuizSetup` / `renderQuiz` / `quizSummaryHtml`；挖空题每次进入重新生成 |
| `#/bank` | 题库 | `renderBank`；tab = mcq/fill/qa/terms，每页 8 条 |
| `#/atlas` | 图谱 | `renderAtlas`；内部 `AT.tab` = images/3d，3D 懒加载 |
| `#/settings` | 设置 | `renderSettings`；偏好、导出、清空、关于 |

- 自测题生成：`QITEMS` 由 `POINTS` 中每条重点的彩标 run 生成（共 1028 道当前数据）；`makeQuestion()` 返回 `{ q, opts, ans }`，干扰项同章优先、长度相近且不重复出现在题干中；渲染时取 `it.opts` / `it.ans`（历史 bug：误用 `q.opts` 导致崩溃）。
- 遮彩字：`mark.hl.hl-core / .hl-key` 常驻；父级加 `.mask-on` 隐藏，点击给该 mark 加 `.revealed`。按钮文案统一用「遮住彩字 / 揭示彩字」。
- 标题兜底：`titleOf(ch, pg)` 处理空标题、含 `@` 的邮箱、日期开头（`^\d{4}[.\/-]\d`）、长度 >34 的标题。

## 5. 视觉与交互约定

- 设计变量集中在 `app.css` 顶部的 `html[data-theme="light"]` / `[data-theme="dark"]`：`--bg / --paper / --ink / --red / --green / --blue / --gold`。新增颜色用变量，不写死亮色。
- 字体：标题与正文偏衬线 `--font-serif`，界面用 `--font-ui`。版式是「纸墨 + 红笔」的编辑式界面；暗色强调对比度。
- 响应式断点：`>980px` 左侧固定侧栏 236px；`≤980px` 隐藏侧栏、显示底部 62px 标签栏、`view` 底部留 96px；`≤640px` 再收紧网格、隐藏今日 pill；`prefers-reduced-motion` 与 `html[data-motion="off"]` 双保险关闭动效。
- 动效只做淡入、位移、缩放与揭示；不要引入依赖或动画库。音效集中在 `sfx(kind)` / `beep()`（Web Audio 合成，`S.sound` 控制）；朗读用 `speechSynthesis`（`S.speech`、`S.ttsRate`），离开页面要 `stopSpeak()`。
- 可访问性：按钮/链接有 aria-label 或可见文字；焦点环用 `--blue`；`prefers-reduced-motion` 必须保留；弹层打开加 `body.modal-open`，Esc 关闭。
- 3D 生命周期：`ensureM3()` 串行加载 three → viewer3d → `m3d.js`（场景索引）；`initM3()` 渲染场景标签并调用 `loadM3Scene(id)`；`loadM3Scene(id)` 检查 `window.ANAT.m3d.geoms` 是否包含该场景全部 `parts[].g`，缺则用 `loadScript()` 加载 `assets/js/data/m3d-<id>.js?v=22` 后挂载，用 `m3LoadToken` 丢弃已切换场景 / 离开页面的过期回调。`teardown3d()` 在切出图谱、切 tab 或切换场景时销毁旧查看器；不要重复创建 canvas。`#m3hint` 保留在 `#m3stage` 内，加载中显示场景名，失败时显示错误与 `data-action="m3-retry"` 重试按钮，挂载成功后 `display:none`；切场景开始时清空 `#m3parts` / `#m3tools` / `#m3info`。

## 6. Service Worker 与发布

- 当前缓存：`anat-notes-v22`（`sw.js` 顶部 `VERSION`）。`CORE` 预缓存 14 项：页面、样式、app.js、course.js、六份数据 js、viewer3d.js；**不预缓存**大文件（three.min.js、m3d.js 索引与各 `m3d-<id>.js` 场景、图片）。
- 策略：同源 GET；图片 `/assets/img/`、`/assets/vendor/`、`m3d*.js`（索引与各场景文件，匹配 `/\/assets\/js\/data\/m3d[^/]*\.js(?:$|\?)/`）走缓存优先（命中即返回、未命中联网并写入）；其余页面 / 脚本 / 样式 / 数据走网络优先（断网回退缓存，导航请求回退 `index.html`）；跨域请求不拦截。
- 版本升级：发布新代码前同时递增 ① `index.html` 和 `app.js` 里的 `?v=22`（含 three / viewer3d / m3d / 场景文件）；② `sw.js` 的 `VERSION` 与 `CORE` 里的 `?v=22`。旧 `anat-*` 缓存在 activate 时清理。
- 离线边界：首次访问后页面与题库可用；3D 索引随页面在首次进入 3D 时缓存，默认场景（泌尿系统）首次进入 3D 后即可离线；其余场景与图片各自首次联网加载后才离线可用（未加载过的场景离线会显示失败与重试按钮）。file:// 下不注册 SW，核心功能仍可用。
- 发布：GitHub 仓库 `zhuiming2333/anatomy-nursing`，`main` 分支根目录直接作为 GitHub Pages 站点；`.nojekyll` 保留。无需构建命令。

## 7. 验证清单（改动后至少跑一遍）

- 所有路由可进入：home / learn / learn/<id> / focus（含筛选与搜索）/ quiz（答对、答错、总结页）/ bank 四个 tab / atlas 图表与 3D 切换 / settings。
- 遮彩字、揭示、收藏、已背、已掌握、今日目标、连续天数、导出、清空进度在 localStorage 中表现正确。
- 桌面（≥1280）、平板（约 768）、手机（390×844）无横向滚动；移动端底栏不遮挡内容。
- 深色主题下无白底黑字块、对比度可读；`prefers-reduced-motion` / 设置关闭动效后无关键动画。
- 无 console error；Service Worker 安装成功、断网后刷新能打开首页；3D 只在进入 3D 标签后才加载 three / viewer3d / `m3d.js` 索引；首次进入只额外加载默认场景 `m3d-urinary.js`，切换场景只加载对应 `m3d-<id>.js`；场景加载失败后重试可恢复。
- 数据一致性：首页统计 `STATS`（14 / 665 / 739 / 177）、重点 `POINTS` 916、题库 380、图谱 24 与数据文件一致。

## 8. 已知限制 / 后续可做

- 课程数据是程序自动抽取，标题与断行偶有瑕疵；前端标题已兜底，正文以课件为准。
- 自测题为规则挖空，不是人工审题；同一重点的挖空可能偏机械，干扰项取同章彩标，遇到同章不足时分母会变少。后续可人工校订题库快照。
- 重点与题库章节体系不同（新 14 章 vs 旧 14 类）；目前未做跨体系映射，题库筛选沿用旧章节。
- 中英术语 105 条在重写时未接入新界面；如需恢复可从 git 历史取 `vocab.js` 并加一个题库 tab。
- 目录里的 `README.md` 面向使用者，本文件面向维护者；数据生成脚本在仓库外（`anatomy-work/`）。
