/* 解剖批注 · Service Worker
   页面、样式、脚本与数据：网络优先（改版立刻生效，断网回退缓存）
   图片、three.js 与 3D 模型：缓存优先（首次用过之后离线可看） */
var VERSION = 'anat-notes-v24';
var CACHE = VERSION;
var CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './assets/css/app.css?v=24',
  './assets/js/app.js?v=24',
  './assets/js/slides-meta.js?v=24',
  './assets/js/course.js?v=24',
  './assets/js/data/core.js?v=24',
  './assets/js/data/terms.js?v=24',
  './assets/js/data/qa.js?v=24',
  './assets/js/data/mcq.js?v=24',
  './assets/js/data/fill.js?v=24',
  './assets/js/data/images.js?v=24',
  './assets/js/viewer3d.js?v=24'
];

function abs(u) { return new URL(u, self.registration.scope).href; }

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return c.add(new Request(abs(u), { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) {
      return /^anat-/.test(k) && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function isBigAsset(url) {
  return /\/assets\/img\//.test(url) || /\/assets\/vendor\//.test(url) || /\/assets\/slides\//.test(url) || /\/assets\/js\/data\/m3d[^/]*\.js(?:$|\?)/.test(url);
}

async function networkFirst(req) {
  var c = await caches.open(CACHE);
  try {
    var res = await fetch(req, { cache: 'no-cache' });
    if (res && res.ok && res.type === 'basic') c.put(req, res.clone()).catch(function () {});
    return res;
  } catch (err) {
    var hit = await c.match(req, { ignoreSearch: true });
    if (!hit && req.mode === 'navigate') hit = await c.match(abs('./index.html'));
    if (hit) return hit;
    return new Response('当前处于离线状态，请联网打开一次以缓存内容。', {
      status: 504,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

async function cacheFirst(req) {
  var c = await caches.open(CACHE);
  var hit = await c.match(req, { ignoreSearch: true });
  if (hit) return hit;
  var res = await fetch(req);
  if (res && res.ok && res.type === 'basic') c.put(req, res.clone()).catch(function () {});
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url;
  if (url.indexOf('http') !== 0) return;
  if (new URL(url).origin !== self.location.origin) return;

  if (isBigAsset(url)) {
    e.respondWith(cacheFirst(req));
  } else {
    e.respondWith(networkFirst(req));
  }
});
