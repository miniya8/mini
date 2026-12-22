/* =========================================================
 * v4.74 앱 저장소 (서비스 워커) — 두 번째부터 바로 켜지게
 *  - css·js (?v=버전이 붙은 것) : 저장된 것을 바로 씀. 버전이 바뀌면 주소가 달라지므로 새로 받고 예전 것은 지움
 *    → 파일을 고치면 꼭 config.js 와 index.html 의 버전을 올릴 것 (안 올리면 폰에 예전 코드가 남음)
 *  - 첫 화면(index.html) : 항상 인터넷에서 먼저. 3초 안에 안 오거나 끊겨 있으면 저장된 것
 *  - 글꼴·효과음 : 저장된 것을 바로 쓰고, 효과음은 뒤에서 새 것이 있는지 확인
 *  - 그림은 js/core/preload.js 가 따로 저장하므로 여기서는 안 건드림
 * ========================================================= */
const CODE = 'mj-code', PAGE = 'mj-page', FONT = 'mj-font', SND = 'mj-sfx';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const good = r => r && (r.status === 200 || r.type === 'opaque');
async function put(name, req, res) { try { const c = await caches.open(name); await c.put(req, res); return c; } catch (e) { return null; } }
async function code(req) {
  const c = await caches.open(CODE), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.status === 200) { await put(CODE, req, r.clone()).catch(() => {}); tidy(c, new URL(req.url)); } return r;
}
async function tidy(c, u) { try { for (const k of await c.keys()) { const q = new URL(k.url); if (q.pathname === u.pathname && q.search !== u.search) await c.delete(k); } } catch (e) {} }
async function page(req) {
  const c = await caches.open(PAGE), key = new URL('./index.html', self.registration.scope).href;
  const net = fetch(req).then(r => { if (r.status === 200) c.put(key, r.clone()).catch(() => {}); return r; });
  const old = await c.match(key); if (!old) return net;
  return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]);
}
async function keep(name, req, check) {
  const c = await caches.open(name), hit = await c.match(req), get = () => fetch(req).then(r => { if (good(r)) c.put(req, r.clone()).catch(() => {}); return r; });
  if (hit) { if (check) get().catch(() => {}); return hit; } return get();
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || q.headers.has('range')) return; const u = new URL(q.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(keep(FONT, q, u.hostname === 'fonts.googleapis.com')); return; }
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (q.mode === 'navigate') { const p = u.href.slice(self.registration.scope.length).replace(/[?#].*$/, ''); if (p === '' || p === 'index.html') e.respondWith(page(q)); return; }
  if (/\.(js|css)$/.test(u.pathname) && u.searchParams.has('v')) { e.respondWith(code(q)); return; }
  if (/\/assets\/audio\/sfx\//.test(u.pathname)) e.respondWith(keep(SND, q, true));
});
/* 처음 켠 날: 이미 받은 css·js 를 저장해 둠 → 다음에 켤 때부터 바로 */
self.addEventListener('message', e => { const L = e.data && e.data.keep; if (Array.isArray(L)) e.waitUntil((async () => { for (const u of L) { try { await code(new Request(u)); } catch (x) {} } })()); });
