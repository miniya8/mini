/* =========================================================
 * 세미니의 페스티벌 : 메인 화면 빠른 실행 (서비스 워커)
 *  - 메인 화면(index.html)과 assets/hub 만 다룸. 게임 폴더의 파일은 건드리지 않음
 *  - index.html · js · css : 항상 인터넷에서 먼저 받고, 3초 안에 안 오거나 끊겨 있으면 저장된 것 → 고쳐서 올리면 바로 새 화면이 보임
 *  - 그림 · 글꼴 : 저장된 것을 바로 쓰고, 그림은 하루 한 번 뒤에서 새 것으로 바꿔 둠
 *  - 영상 · 음악 : 저장하지 않음
 *  문제가 생겨 저장소를 비우고 싶으면 아래 VER 의 숫자를 올리면 됨
 * ========================================================= */
const PRE = 'semini-hub-', VER = PRE + '1';
const ROOT = self.registration.scope, HUB = ROOT + 'assets/hub/', PAGE = ROOT + 'index.html';
const good = r => r && (r.status === 200 || r.type === 'opaque');
const bare = u => u.split(/[?#]/)[0];
const isPage = u => bare(u) === ROOT || bare(u) === PAGE;
const isFont = u => /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
const isCode = u => u.startsWith(HUB) && /\.(js|css|webmanifest)$/.test(bare(u));
const isPic = u => u.startsWith(HUB) && /\.(webp|png|svg)$/.test(bare(u));

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VER); const r = await fetch(PAGE, { cache: 'no-cache' }); if (r.ok) await c.put(PAGE, r); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== VER) await caches.delete(k);
  await self.clients.claim();
})()));
// 첫 방문 때 이미 받아 둔 그림과 코드를 저장
self.addEventListener('message', e => {
  const L = e.data && e.data.keep; if (!Array.isArray(L)) return;
  e.waitUntil((async () => {
    const c = await caches.open(VER);
    for (const u of L) { if (typeof u !== 'string' || !(isCode(u) || isPic(u) || isFont(u))) continue; const k = isFont(u) ? u : bare(u);
      try { if (!await c.match(k)) { const r = await fetch(u, isFont(u) && u.includes('googleapis') ? { mode: 'no-cors' } : {}); if (good(r)) await c.put(k, r); } } catch (x) {} }
  })());
});
async function save(key, r) { try { if (good(r)) await (await caches.open(VER)).put(key, r); } catch (x) {} } // 저장 공간이 모자라도 화면은 그대로 나옴
async function fresh(e, key) {
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.status === 200 && !r.redirected) e.waitUntil(save(key, r.clone())); return r; });
  const old = await caches.match(key, { cacheName: VER }); if (!old) return net;
  e.waitUntil(net.catch(() => {}));
  return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(f => setTimeout(() => f(old), 3000))]);
}
async function stored(e, key, renew) {
  const old = await caches.match(key, { cacheName: VER }), get = () => fetch(e.request).then(r => { if (good(r)) e.waitUntil(save(key, r.clone())); return r; });
  if (!old) return get();
  if (renew && Date.now() - Date.parse(old.headers.get('date') || 0) > 864e5) e.waitUntil(get().catch(() => {}));
  return old;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = q.url; if (q.method !== 'GET' || q.headers.has('range')) return;
  if (q.mode === 'navigate') { if (isPage(u)) e.respondWith(fresh(e, PAGE)); return; }
  if (isCode(u)) e.respondWith(fresh(e, bare(u)));
  else if (isPic(u)) e.respondWith(stored(e, bare(u), true));
  else if (isFont(u)) e.respondWith(stored(e, u, false));
});
