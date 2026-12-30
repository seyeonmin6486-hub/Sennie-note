/* 센니&쿵야 위시맵 service worker */
const CACHE = 'senni-places-v59';
const ASSETS = [
  './',
  './index.html',
  './sync.js?v=5',
  './coffee-data.js?v=6',
  './wellness-data.js?v=4',
  './aipick-data.js?v=4',
  './lounge-data.js?v=3',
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
  './assets/wellness/w-ananticove.jpg',
  './assets/wellness/w-banyan.jpg',
  './assets/wellness/w-chuidasun.jpg',
  './assets/wellness/w-cimer.jpg',
  './assets/wellness/w-dalbo.jpg',
  './assets/wellness/w-egattoc.jpg',
  './assets/wellness/w-forestresom.jpg',
  './assets/wellness/w-healience.jpg',
  './assets/wellness/w-inspire.jpg',
  './assets/wellness/w-jangheung.jpg',
  './assets/wellness/w-jwjeju.jpg',
  './assets/wellness/w-naong.jpg',
  './assets/wellness/w-ongdalsem.jpg',
  './assets/wellness/w-osaek.jpg',
  './assets/wellness/w-parkroche.jpg',
  './assets/wellness/w-podo.jpg',
  './assets/wellness/w-potalaka.jpg',
  './assets/wellness/w-romyzian.jpg',
  './assets/wellness/w-sancheong.jpg',
  './assets/wellness/w-seolhaeone.jpg',
  './assets/wellness/w-shilla.jpg',
  './assets/wellness/w-skysea.jpg',
  './assets/wellness/w-sooperang.jpg',
  './assets/wellness/w-splas.jpg',
  './assets/wellness/w-supaeseo.jpg',
  './assets/wellness/w-thestay.jpg',
  './assets/wellness/w-village.jpg',
  './assets/wellness/w-wando.jpg',
  './assets/wellness/w-wehotel.jpg',
  './assets/aipick/a-alpshotspring.jpg',
  './assets/aipick/a-byeolnansup.jpg',
  './assets/aipick/a-charivillage.jpg',
  './assets/aipick/a-ganwoljae.jpg',
  './assets/aipick/a-guryangri.jpg',
  './assets/aipick/a-hakseong.jpg',
  './assets/aipick/a-jakcheonjeong.jpg',
  './assets/aipick/a-jeongjahang.jpg',
  './assets/aipick/a-lapiccola.jpg',
  './assets/aipick/a-mamakku.jpg',
  './assets/aipick/a-oldpeanut.jpg',
  './assets/aipick/a-peashoot.jpg',
  './assets/aipick/a-potter.jpg',
  './assets/aipick/a-rosegarden.jpg',
  './assets/aipick/a-taehwagarden.jpg',
  './assets/aipick/a-ungokdoga.jpg',
  './assets/aipick/a-gungjung-samgyetang.jpg',
  './assets/aipick/a-deundeun-hanwoo.jpg',
  './assets/aipick/a-daeil-naengmyeon.jpg',
  './assets/aipick/a-tteokbokki-jota.jpg',
  './assets/aipick/a-yaum-bossam.jpg',
  './assets/aipick/a-jeongja-gajami.jpg',
  './assets/aipick/a-the-jjamppong.jpg',
  './assets/aipick/a-gogung-samgyetang.jpg',
  './assets/aipick/a-hadong-sikdang.jpg',
  './assets/aipick/a-dawangam-doljjamppong.jpg',
  './assets/aipick/a-ilmwon.jpg',
  './assets/aipick/a-chowon-yangdari.jpg',
  './assets/aipick/a-heukmaneul-bossam.jpg',
  './assets/aipick/a-gyeongju-janchi.jpg',
  './assets/aipick/a-deulmaru.jpg',
  './assets/aipick/a-gongwon-bulgogi.jpg',
  './assets/aipick/a-cheonggiwa-gomtang.jpg',
  './assets/aipick/a-sijang-gomtang.jpg',
  './assets/lounge/l-1914.jpg',
  './assets/lounge/l-signiel.jpg',
  './assets/lounge/l-lattitude32.jpg',
  './assets/lounge/l-naru.jpg',
  './assets/lounge/l-jw.jpg',
  './assets/lounge/l-mercato.jpg',
  './assets/lounge/l-mortons.jpg',
  './assets/lounge/l-ninthgate.jpg',
  './assets/lounge/l-boccalino.jpg',
  './assets/lounge/l-josunlounge.jpg',
  './assets/lounge/l-library.jpg',
  './assets/lounge/l-gallery.jpg',
  './assets/lounge/l-lobbylounge.jpg',
  './assets/lounge/l-peninsula.jpg',
  './assets/lounge/l-pavilion.jpg',
  './assets/jinmi-mandu.jpg',
  './assets/yujeong1995.jpg',
  './assets/inaki.jpg',
  './assets/umyongbaek-jonggak.jpg',
  './assets/sosowon.jpg',
  './assets/jamaegukbap.jpg',
  './assets/diverso.jpg',
  './assets/mimiru.jpg',
  './assets/daegwol.jpg',
  './assets/halmae-nakji.jpg',
  './assets/ulsan-bookbang.jpg',
  './assets/silla-seogo.jpg',
  './assets/red-tomato.jpg',
  './assets/naeum-lasagna.jpg',
  './assets/gil-sashimi.jpg',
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
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k.indexOf('senni-places-') === 0).map(k => caches.delete(k))))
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
