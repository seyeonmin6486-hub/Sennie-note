/* 센니 노트 서비스워커 — 오프라인에서도 열리고, 업데이트는 다음 실행에 반영 */
var CACHE = 'senni-note-v27';
var ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/style.css?v=11',
  './assets/library.css?v=8',
  './assets/app.js?v=11',
  './assets/library.js?v=6',
  './assets/data.js?v=17',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        /* 이 앱(센니 노트)의 옛 캐시만 지운다 — 같은 출처의 다른 앱 캐시는 건드리지 않는다 */
        return (k !== CACHE && k.indexOf('senni-note-') === 0) ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 화면(HTML): 네트워크 우선 → 오프라인이면 캐시
  // 이 캐시의 ./index.html 은 '센니 노트' 루트 문서 전용으로만 갱신한다.
  // (/dashboard/ · /jamsil/ · /italy-honeymoon/ 같은 하위 페이지가 노트 오프라인 캐시를 덮어쓰지 않게)
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html')) {
    var scopeRoot = new URL(self.registration.scope).pathname;      // 예: /Sennie-note/
    var isNoteRoot = url.pathname === scopeRoot || url.pathname === scopeRoot.replace(/\/$/, '') || url.pathname === scopeRoot + 'index.html';
    e.respondWith(
      fetch(req).then(function (res) {
        if (isNoteRoot && res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        if (isNoteRoot) return caches.match('./index.html').then(function (r) { return r || caches.match('./'); });
        return caches.match(req);
      })
    );
    return;
  }

  // 그 외 정적 파일: 캐시 먼저 보여주고 뒤에서 갱신
  e.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
