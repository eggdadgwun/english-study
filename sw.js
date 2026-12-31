/* 앱으로 설치했을 때 인터넷 없이도 열리게 하는 서비스 워커.
   버전은 js/version.js, 저장할 파일 목록은 index.html 에서 읽으므로 새 버전을 낼 때 이 파일은 고치지 않아도 됩니다. */
self.window = self;
importScripts('js/version.js');
const PREFIX = 'ontalab-english-', CACHE = PREFIX + self.APP_VERSION; /* 같은 주소를 쓰는 수학·과학·프랑스어 앱의 저장소와 겹치지 않는 이름 */
const WAIT = 4000;

async function install() {
  const page = await fetch('./', { cache: 'no-cache' }), html = await page.clone().text();
  /* 배포 도중이라 버전이 서로 다르면 저장하지 않음. 다음에 열 때 다시 시도 */
  if (!page.ok || !html.includes('js/version.js?v=' + self.APP_VERSION + '"')) throw new Error('version mismatch');
  const files = new Set([...html.matchAll(/(?:src|href)="((?:js|css|img)\/[^"]+|manifest\.webmanifest)"/g)].map(m => m[1]));
  const cache = await caches.open(CACHE);
  await cache.addAll([...files].map(f => new Request(f, { cache: 'no-cache' })));
  await cache.put('./', page);
  await self.skipWaiting();
}

async function clean() {
  const old = (await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
}

const saved = async key => (await caches.open(CACHE)).match(key);

/* 화면은 인터넷에서 먼저 받고, 안 되거나 너무 느리면 저장해 둔 것을 엶 */
async function page(request) {
  const net = fetch(request).then(r => { if (r.status >= 500) throw new Error('server ' + r.status); return r; });
  const slow = new Promise((_, no) => setTimeout(no, WAIT, new Error('slow')));
  try { return await Promise.race([net, slow]); } catch (e) { return (await saved('./')) || net; }
}

self.addEventListener('install', e => e.waitUntil(install()));
self.addEventListener('activate', e => e.waitUntil(clean()));
self.addEventListener('fetch', e => {
  const r = e.request;
  /* 새 버전 확인과 업데이트 단추(js/update.js)는 언제나 인터넷에서 직접 받음 */
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope) || r.cache === 'no-store' || r.cache === 'reload') return;
  if (r.mode === 'navigate') e.respondWith(page(r));
  else e.respondWith(saved(r).then(hit => hit || fetch(r)));
});
