/* 센니&쿵야 위시맵 service worker */
const CACHE = 'senni-places-v46';
const ASSETS = [
  './',
  './index.html',
  './sync.js?v=5',
  './coffee-data.js?v=4',
  './wellness-data.js?v=1',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon-maskable-512.png',
  './img/p-guryangri-ginkgo.jpg',
  './img/p-nokcheon-hotel.jpg',
  './img/p-starbucks-namsan.jpg',
  './img/p-sonocam-gyeongju.jpg',
  './img/p-tree-ponds.jpg',
  './img/p-hyatt-kl-midtown.jpg',
  './img/p-siloam-sauna.jpg',
  './img/p-cafedeparis-ulsan.jpg',
  './img/p-cafe-kyungja.jpg',
  './img/p-gajoen-kanade.jpg',
  './img/p-osung-jewelry.jpg',
  './img/p-vodastay-songjeong.jpg',
  './img/p-kumho-hwasun.jpg',
  './img/p-nowon-jump.jpg',
  './img/p-unjeong-spa.jpg',
  './img/p-velbekomme.jpg',
  './img/p-neoguri-bath.jpg',
  './img/p-jogaeeopanjang.jpg',
  './img/p-yongsan-garden.jpg',
  './img/p-jeonggwan-jacuzzi.jpg',
  './img/p-sihaon.jpg',
  './img/p-delpino-ambrosia.jpg',
  './img/p-pavilion-kl.jpg',
  './img/p-beomseo-jiji.jpg',
  './img/p-fourseason-sulfur.jpg',
  './img/p-mercure-ulsan-sauna.jpg',
  './img/p-kj-oncheon.jpg',
  './img/p-gongeoptap-sauna.jpg',
  './img/p-tanibay-sauna.jpg',
  './img/p-yeonhwatang.jpg',
  './img/p-halmaejip.jpg',
  './img/p-mercure-magok-bar.jpg',
  './img/p-mapo-eight.jpg',
  './img/p-the22-namdaemun.jpg',
  './img/p-munsterdam.jpg',
  './img/p-chuncheon-museum.jpg',
  './img/p-calvo-tacoman.jpg',
  './img/p-teaandflow-busan.jpg',
  './img/p-sparex-gmc.jpg',
  './assets/ag-coffee.jpg',
  './assets/busan-3006.jpg',
  './img/coffee-coffeelibre.jpg',
  './img/coffee-momos.jpg',
  './img/coffee-bohemian.jpg',
  './img/coffee-centercoffee.jpg',
  './img/coffee-rule.jpg',
  './img/coffee-finder.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 타일·폰트·Firebase SDK 등 바깥 요청은 건드리지 않는다
  if (url.origin !== self.location.origin) return;

  // 화면(HTML)은 네트워크 우선 → 새 배포가 첫 실행에 바로 반영 (오프라인이면 캐시)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
        }
        return res;
      }).catch(() => caches.match('./index.html').then(hit => hit || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
