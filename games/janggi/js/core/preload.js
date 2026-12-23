/* =========================================================
 * v4.65 그림 미리 받기
 *  1) 대국 전 준비 화면: 그 판에 쓸 기물·장기판·이펙트 그림을 받아서 펼쳐 둔 다음 시작
 *  2) 한 번에 받기: 모든 그림을 폰(브라우저 저장소)에 넣어 두고 다음부터는 거기서 꺼내 씀
 *  - 그림 목록은 js/data/filelist.js (크기:내용표시). 그림 파일을 바꾸거나 추가하면 이 목록도 꼭 다시 만들 것
 *    → 내용표시가 달라진 그림만 다시 받음. 목록에 없는 그림은 예전 방식 그대로 불러옴
 *  - 저장소를 못 쓰는 브라우저·파일로 바로 연 경우에도 예전 방식으로 그대로 동작
 * ========================================================= */
MJ.Preload = (function () {
  const FILES = MJ.FILELIST || {}, NAME = 'mj-images';
  const base = p => String(p || '').replace(/[#?].*$/, '');
  const sizeOf = p => (FILES[p] ? parseInt(FILES[p], 10) : 0);
  const ALL = Object.keys(FILES), TOTAL = ALL.reduce((a, p) => a + sizeOf(p), 0);
  const web = /^http/.test(location.protocol);
  const keyOf = p => location.origin + '/__mjstore/' + p + '?h=' + FILES[p].split(':')[1];
  const have = new Set(), flying = new Map();
  let boxP = null, saved = false, full = false;

  /* 저장소 열기 + 이미 있는 그림 확인 + 예전 그림 지우기 (한 번만) */
  function box() {
    if (boxP) return boxP;
    boxP = (async () => {
      if (!web || !window.caches) return null;
      try {
        const C = await caches.open(NAME), want = new Map(ALL.map(p => [keyOf(p), p]));
        (await C.keys()).forEach(r => { const p = want.get(r.url); if (p) have.add(p); else C.delete(r); });
        saved = true; return C;
      } catch (e) { return null; }
    })();
    boxP.then(tell);
    return boxP;
  }
  async function net(p) {
    const ac = window.AbortController ? new AbortController() : null, t = setTimeout(() => ac && ac.abort(), 60000);
    try {
      const go = async o => { const r = await fetch(p, Object.assign({ signal: ac ? ac.signal : undefined }, o)); if (!r.ok) throw new Error(r.status); return r.blob(); };
      let b = await go({}); if (b.size !== sizeOf(p)) b = await go({ cache: 'reload' });   // 브라우저가 예전 그림을 주면 새로 받음
      return b;
    } finally { clearTimeout(t); }
  }
  async function load(p) {
    const C = await box();
    if (C && have.has(p)) { try { const r = await C.match(keyOf(p)); if (r) return await r.blob(); } catch (e) {} have.delete(p); }
    const b = await net(p);
    if (b.size === sizeOf(p)) {
      if (C) { try { await C.put(keyOf(p), new Response(b, { headers: { 'content-type': b.type || 'image/webp' } })); have.add(p); } catch (e) { full = true; } }
      else have.add(p);   // 저장소가 없으면 이번에 켠 동안만
    }
    return b;
  }
  /* 그림 한 장 (저장된 것이 있으면 그것, 없으면 받아서 저장) → Blob */
  function get(path) {
    const p = base(path); if (!web || !FILES[p]) return Promise.reject(new Error('no'));
    let f = flying.get(p); if (f) return f;
    f = load(p); flying.set(p, f); const end = () => { flying.delete(p); tell(); }; f.then(end, end); return f;
  }
  /* Image 에 그림 넣기: 저장된 그림 → 안 되면 원래 주소 */
  function src(im, path) {
    const plain = () => { im.src = path; };
    get(path).then(b => {
      const u = URL.createObjectURL(b), oe = im.onerror, off = () => setTimeout(() => URL.revokeObjectURL(u), 15000);
      im.addEventListener('load', off, { once: true });
      im.onerror = () => { im.onerror = oe; URL.revokeObjectURL(u); plain(); };
      im.src = u;
    }, plain);
  }

  /* ---------- 2) 한 번에 받기 ---------- */
  const FLAG = 'mj-dl-all', subs = []; let run = 0, gateOn = false, tt = 0;
  function flag(v) { try { if (v === undefined) return localStorage.getItem(FLAG) === '1'; if (v) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG); } catch (e) {} return false; }
  function tell() { if (tt) return; tt = setTimeout(() => { tt = 0; subs.forEach(f => { try { f(info()); } catch (e) {} }); }, 150); }
  function info() { let b = 0; have.forEach(p => { b += sizeOf(p); }); return { on: web && ALL.length > 0, bytes: b, total: TOTAL, p: TOTAL ? b / TOTAL : 1, done: have.size >= ALL.length, running: !!run, keeps: saved, full }; }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const busy = () => gateOn || document.hidden || (MJ.UI && MJ.UI.current && MJ.UI.current() === 'game');   // 대국 중에는 쉼
  async function startAll(quiet) {
    if (run || !web) return; const me = run = Date.now(); full = false; flag(true); tell();
    await box();
    if (navigator.storage && navigator.storage.persist && !quiet) navigator.storage.persist().catch(() => {});
    const todo = ALL.filter(p => !have.has(p)); let bad = 0;
    const work = async () => { while (run === me && !full && bad < 12) { if (busy()) { await sleep(900); continue; } const p = todo.shift(); if (!p) return; try { await get(p); if (!have.has(p)) bad++; } catch (e) { bad++; await sleep(1200); } } };
    await Promise.all([work(), work(), work(), work()]);
    if (run !== me) return; run = 0; tell();
    const ok = have.size >= ALL.length;
    if (ok && !saved) flag(false);
    if (quiet && !ok) return;
    if (MJ.UI && MJ.UI.toast) MJ.UI.toast(ok ? (saved ? '✅ 그림을 모두 받아 저장했어요' : '✅ 그림을 모두 받았어요 (이 브라우저는 저장이 안 돼서 다시 켜면 또 받아야 할 수 있어요)') : full ? '⚠️ 폰 저장 공간이 부족해서 다 받지 못했어요' : '⚠️ 몇 장을 받지 못했어요. 인터넷을 확인하고 다시 눌러 주세요', 4500);
  }
  function stopAll() { run = 0; flag(false); tell(); }
  async function clear() { stopAll(); try { await caches.delete(NAME); } catch (e) {} have.clear(); boxP = null; await box(); tell(); }
  const mb = n => (n / 1e6 < 10 ? (n / 1e6).toFixed(1) : Math.round(n / 1e6)) + 'MB';
  function menuButton() {
    const at = document.querySelector('#scr-menu .menu-btns'); if (!at || !web || !ALL.length) return;
    const b = document.createElement('button'); b.className = 'dl-row'; b.hidden = true; b.innerHTML = '<i></i><span>📥</span><b></b><small></small>'; at.appendChild(b);
    b.onclick = () => { MJ.Audio.sfx('button'); if (run) stopAll(); else startAll(); };
    const draw = () => {
      const s = info(); b.hidden = s.done; b.classList.toggle('run', s.running); b.querySelector('i').style.width = (s.p * 100).toFixed(1) + '%';
      b.querySelector('b').textContent = s.running ? `그림 받는 중 ${Math.floor(s.p * 100)}%` : s.bytes > TOTAL * 0.02 ? '남은 그림 한 번에 받기' : '그림 한 번에 받기';
      b.querySelector('small').textContent = s.running ? '누르면 멈춤' : `약 ${mb(Math.max(0, s.total - s.bytes))} · 와이파이 추천`;
    };
    subs.push(draw); box().then(draw);
  }

  /* ---------- 1) 대국 전 준비 ---------- */
  const FX = ['fx_boom', 'fx_smoke', 'fx_flame', 'fx_pack5', 'fx_pack6', 'fx_tex', 'fx_ground', 'fx_river', 'fx_items', 'env_props'].map(n => 'assets/images/ui/' + n + '.webp');
  function job(Ls, boards) {
    const A = MJ.Assets, set = new Set();
    Ls.forEach(L => L && A.sheetsOf(L).forEach(p => set.add(p)));
    const sheets = [...set]; A.pinExtra(sheets);
    (boards || []).forEach(id => { const B = id && MJ.Registry.get('board', id); if (B && B.image) set.add(B.image); });
    const list = [...set]; list.forEach(p => { if (A.status(p) === 'missing' && FILES[base(p)]) A.forget(p); });
    const left = () => list.filter(p => !A.img(p) && A.status(p) !== 'missing');   // img() 가 불러오기도 시작함
    const wait = left();
    try { MJ.GFX4.load(); MJ.GFX5.load(); MJ.UnitFX.load(); if (MJ.Store.get().settings.envProps !== false) MJ.EnvProps.load(); } catch (e) {}
    const dl = [...new Set(wait.concat(FX).map(base))].filter(p => FILES[p] && !fxDone.has(p)), tot = dl.reduce((a, p) => a + sizeOf(p), 0); let got = 0, open = dl.length;
    dl.forEach(p => { const f = () => { got += sizeOf(p); open--; if (FX.includes(p)) fxDone.add(p); }; if (web) get(p).then(f, f); else f(); });
    return { p: () => { const n = left().length; return n || open ? Math.min(0.99, (tot ? got / tot : 1) * 0.7 + (wait.length ? 1 - n / wait.length : 1) * 0.29) : 1; }, ready: !wait.length };
  }
  const fxDone = new Set();
  /* 준비 화면. rows = 이름들, o = { limit 초, skip(), } → { set(i, p), close() } */
  function panel(rows, skip) {
    gateOn = true;
    const el = document.createElement('div'); el.className = 'opp-wait pl-gate';
    el.innerHTML = '<div class="ow-card"><div class="pl-ic">⚔️</div><b>대국 준비 중</b><small>그림을 미리 펼쳐 두고 있어요</small><div class="pl-rows"></div><button class="btn pl-skip" hidden>기다리지 않고 시작</button></div>';
    const box = el.querySelector('.pl-rows'), R = rows.map(n => { const r = document.createElement('div'); r.className = 'pl-row'; r.innerHTML = '<span></span><em>0%</em><u><i></i></u>'; r.querySelector('span').textContent = n; box.appendChild(r); return r; });
    document.body.appendChild(el);
    const sk = el.querySelector('.pl-skip'), t = setTimeout(() => { sk.hidden = false; }, 6000); sk.onclick = () => { MJ.Audio.sfx('button'); sk.hidden = true; skip(); };
    let shut = false;
    return {
      set(i, p) { const r = R[i]; if (!r) return; r.querySelector('em').textContent = p >= 1 ? '✅' : Math.floor(p * 100) + '%'; r.querySelector('i').style.width = (p * 100).toFixed(1) + '%'; },
      close() { if (shut) return; shut = true; gateOn = false; clearTimeout(t); el.classList.add('out'); setTimeout(() => el.remove(), 300); },
    };
  }
  /* 혼자·AI·2인: 다 되면 cb (이미 다 펼쳐져 있으면 바로) */
  let cur = null;
  function gate(Ls, boards, cb) {
    closeGate();
    let J; try { J = job(Ls, boards); } catch (e) { return cb(); }
    if (J.ready) return cb();
    const t0 = Date.now(); let P = null;
    const end = () => { if (cur !== me) return; closeGate(); cb(); };
    const me = cur = { close() { clearInterval(iv); if (P) P.close(); } };
    const iv = setInterval(() => { const p = J.p(), dt = Date.now() - t0; if (p >= 1 || dt > 25000) return end(); if (!P && dt > 250) P = panel(['그림 준비'], end); if (P) P.set(0, p); }, 100);   // 금방 끝나면 화면을 띄우지 않음
  }
  /* 멀티: 두 사람 진행을 같이 보여 줌. o = { Ls, boards, me, opp, send(p), ready(), oppReady }  ready = 둘 다 끝남(방장만 씀) */
  function online(o) {
    closeGate();
    let J = null; try { J = job(o.Ls, o.boards); } catch (e) {}
    const t0 = Date.now(); let mine = 0, his = o.oppReady ? 1 : 0, last = -1, fired = false, force = false;
    const P = panel(o.oppReady ? [o.me] : [o.me, o.opp], () => { force = true; mine = 1; tick(); });
    const go = () => { if (fired) return; fired = true; if (o.ready) { closeGate(); o.ready(); } };
    const tick = () => {
      if (cur !== me) return; const dt = Date.now() - t0;
      if (mine < 1) mine = J && dt < 30000 ? J.p() : 1;
      P.set(0, mine); P.set(1, his);
      if (mine !== last && (mine >= 1 || mine - last > 0.04)) { last = mine; o.send(Math.round(mine * 100) / 100); }
      if (mine >= 1 && (his >= 1 || dt > 40000 || (force && o.ready))) go();
      if (!o.ready && dt > 60000) closeGate();   // 방장 쪽 신호가 끝내 안 오면 화면만 걷음
    };
    const iv = setInterval(tick, 150), me = cur = { close() { clearInterval(iv); P.close(); }, opp(p) { his = Math.max(his, +p || 0); tick(); } };
    tick();
  }
  function closeGate() { const c = cur; cur = null; if (c) c.close(); }
  function oppProgress(p) { if (cur && cur.opp) cur.opp(p); }
  /* 상대가 방에 들어오면 상대 스킨을 조용히 받아만 둠 */
  function quiet(L) { try { if (web && L && L.skins) MJ.Assets.sheetsOf(L).forEach(p => get(p).catch(() => {})); } catch (e) {} }

  function init() {
    menuButton();
    box().then(() => { if (flag() && have.size < ALL.length) setTimeout(() => startAll(true), 5000); });   // 받다 멈췄거나 바뀐 그림이 있으면 이어서
  }
  return { get, src, gate, online, oppProgress, closeGate, quiet, startAll, stopAll, clear, info, mb, onChange: f => subs.push(f), init };
})();
