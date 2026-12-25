/* save.js — 기록. 자동 기록 하나, 손으로 남기는 칸 다섯, 안전 복사본, 클라우드 복사본
   원칙: 플레이어가 누른 행동은 '실행하기 전에' 먼저 적는다. 도중에 꺼져도 다시 열면 그 행동부터 이어진다
     G.susp       하던 전투 (부대 행동 하나가 끝날 때마다 새로 적는다)
     G.susp.pend  막 누른 행동. 끝나기 전에 꺼지면 다시 열었을 때 이어서 실행한다
     G.after      이긴 뒤의 이야기와 보상 단계,  G.flow 고른 선택지의 남은 부분 */
'use strict';
const Store = (() => {
  const S = { bad: 0, cloud: 0 }, MEM = {}, SL = n => 'semini_hero_slot_' + n, BAK = 'semini_hero_bak', REW = 'semini_hero_rew'; S.N = 5; S.REW = REW;
  const raw = k => { if (MEM[k] !== undefined) return MEM[k]; try { return localStorage.getItem(k); } catch (e) { return null; } };
  /* 보관함(IndexedDB): 브라우저 저장소가 막히거나 지워졌을 때를 위한 두 번째 자리 */
  let dbp; const idb = () => dbp = dbp || new Promise((ok, no) => { const q = indexedDB.open('semini_hero', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const idSet = async (k, v) => { try { const d = await idb(); await new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = t.onabort = no; }); return 1; } catch (e) { return 0; } }, idGet = async k => { try { const d = await idb(); return await new Promise((ok, no) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result ?? null); q.onerror = no; }); } catch (e) { return null; } };
  const warn = () => { if (S.bad++) return; UI.toast('이 브라우저에 기록할 수 없습니다. 설정에서 기록 코드를 복사해 두세요'); };
  /* 쓰고 나서 다시 읽어 맞는지 확인한다 */
  S.write = (k, v) => { let ok = 0; MEM[k] = v; for (let i = 0; i < 2 && !ok; i++) { try { localStorage.setItem(k, v); ok = localStorage.getItem(k) === v; } catch (e) { try { localStorage.removeItem(REW); if (k !== BAK) localStorage.removeItem(BAK); } catch (e2) { } } } const p = k === SAVE ? idLater(v) : idSet(k, v); if (!ok) Promise.resolve(p).then(r => r ? 0 : warn()); else S.bad = 0; return ok; };
  let iq = null, iw = 0; const idLater = v => { iq = v; if (iw) return iw; return iw = (async () => { let r = 1; while (iq !== null) { const q = iq; iq = null; r = await idSet(SAVE, q); } iw = 0; return r; })(); };
  S.drop = k => { delete MEM[k]; try { localStorage.removeItem(k); } catch (e) { } return idSet(k, null); };
  const parse = s => { if (!s) return null; try { const o = JSON.parse(s); return o && (o.dead || o.chars && o.chars[o.me]) ? o : null; } catch (e) { return null; } };
  S.peek = k => parse(raw(k)); S.read = k => { const g = S.peek(k); if (!g || g.dead) return null; try { return migrate(g); } catch (e) { return null; } };
  S.slot = n => S.read(SL(n)); S.key = SL; S.bak = () => S.read(BAK);
  /* 지금 이야기와 다른 기록 위에 덮어쓰기 전에, 그 기록을 안전 복사본으로 옮긴다 */
  S.guard = next => { const s = raw(SAVE), g = parse(s); if (g && !g.dead && (!next || g.rid !== next.rid || (g.ts || 0) > (next.ts || 0))) S.write(BAK, s); };
  S.put = n => { if (!G) return 0; const s = JSON.stringify({ ...G, ts: Date.now() }), ok = S.write(SL(n), s); push('slot' + n, s, 1); return ok || !S.bad; };
  S.del = n => { const s = JSON.stringify({ dead: 1, ts: Date.now() }); S.write(SL(n), s); push('slot' + n, s, 1); };
  S.auto = () => { G.ts = Math.max(Date.now(), (G.ts || 0) + 1); G.rid = G.rid || Math.random().toString(36).slice(2, 10); const s = JSON.stringify(G), ok = S.write(SAVE, s); push('auto', s); return ok; };
  /* ---- 클라우드: 이 게임 페이지에 딸린 저장소. 없으면 조용히 넘어간다 ---- */
  let col = null; const Q = {}, last = {}; let busy = 0, tm = 0;
  const b64 = async s => { if (!window.CompressionStream) return { j: s }; const b = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return { z: btoa(o) }; };
  const unb = async d => d.j || new Response(new Blob([Uint8Array.from(atob(d.z), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const push = (id, s, now) => { Q[id] = s; if (!col || !S.synced) return; clearTimeout(tm); tm = setTimeout(flush, now ? 50 : Math.max(1200, 8000 - (Date.now() - (last.t || 0)))); };
  const flush = async () => { if (busy || !col || !S.synced) return; busy = 1; clearTimeout(tm); try { for (const id in Q) { const s = Q[id]; delete Q[id]; if (last[id] === s) continue; try { const d = await b64(s); await col.doc(id).set({ ...d, ts: JSON.parse(s).ts || 0 }); last[id] = s; last.t = Date.now(); S.cloud = 2; } catch (e) { if (!(id in Q)) Q[id] = s; S.cloud = 1; last.t = Date.now(); if (e && ['revoked', 'not_granted', 'quota_exceeded', 'invalid_argument', 'capability_disabled'].includes(e.code)) { col = null; S.cloud = 0; } break; } } } finally { busy = 0; if (col && Object.keys(Q).length) tm = setTimeout(flush, 9000); } };
  S.flush = flush;
  /* 켤 때 한 번: 비어 있거나 더 오래된 자리를 두 번째 자리와 클라우드에서 채운다. 자동 기록은 하던 것을 멋대로 바꾸지 않고 물어본다 */
  const heal = (k, s, from) => { const n = parse(s), c = S.peek(k); if (!n) return 0; if (!c || (n.ts || 0) > (c.ts || 0) && (k !== SAVE || !from)) { S.write(k, s); return 1; } if (k === SAVE && from && (n.ts || 0) > (c.ts || 0) + 3000) S.newer = s; return 0; };
  S.boot = async () => {
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => 0); } catch (e) { }
    let ch = 0; for (const k of [SAVE, BAK, 1, 2, 3, 4, 5].map(k => typeof k === 'number' ? SL(k) : k)) { const s = await idGet(k); if (s) ch += heal(k, s); } if (ch) S.redraw();
    try { if (!window.claude || !claude.use) return; const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]), id = us && await us.id(); if (!db || !id) return; const c = db.collection('data/users/' + id), get = async (n = 0) => { const L = await c.get(); if (L.metadata && L.metadata.fromCache && n < 5) { await new Promise(r => setTimeout(r, 1500)); return get(n + 1); } return L; }, L = await get(); if (L.metadata && L.metadata.fromCache) return; col = c; ch = 0; const seen = {};
      for (const d of L.docs) { const o = d.data(); seen[d.id] = o.ts || 0; if (!/^(auto|slot[1-5])$/.test(d.id)) continue; const k = d.id === 'auto' ? SAVE : SL(d.id[4]); if ((o.ts || 0) <= ((S.peek(k) || {}).ts || 0)) continue; try { const s = await unb(o); if (d.id === 'auto' && G) { if (parse(s) && parse(s).rid !== G.rid) S.write(BAK, s); continue; } ch += heal(k, s, 1); } catch (e) { } }
      S.synced = 1; S.cloud = 2; for (const id2 of ['auto', 'slot1', 'slot2', 'slot3', 'slot4', 'slot5']) { const k = id2 === 'auto' ? SAVE : SL(id2[4]), s = raw(k); if (s && ((parse(s) || {}).ts || 0) > (seen[id2] || 0) && !(id2 === 'auto' && S.newer)) Q[id2] = s; } if (ch || S.newer) S.redraw(); flush();
    } catch (e) { S.cloud = 0; }
  };
  S.redraw = () => { if ($('.ttl') && !G0busy()) UI.title(); }; const G0busy = () => !dlg.hidden || !!document.querySelector('#modal:not([hidden]) .box, .modal:not([hidden])');
  /* 더 최근 기록을 고르지 않았을 때도 버리지 않고 지난 기록 칸에 남긴다 */
  S.stash = () => { if (S.newer) { S.write(BAK, S.newer); S.newer = null; } };
  S.useNewer = () => { const s = S.newer; if (!s) return; S.guard(null); S.write(SAVE, s); S.newer = null; };
  addEventListener('pagehide', () => { Keep.leave(); flush(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { Keep.leave(); flush(); } });
  return S;
})();

/* ---------- 전투 중의 기록 ---------- */
const Keep = {
  on: 0, dirty: 0,
  /* 지금 전장을 적는다. pend 는 곧 실행할 행동. pend 가 있으면 끝날 때까지 다른 저장이 중간 상태를 덮지 못하게 잠근다 */
  put(pend) { if (!B || B.fast) return; const { canvas, S, pend: _, ...o } = B; G.susp = { ...o, over: 0, auto: 0, ver: 3, mode: 'idle', towerF: S.tower || 0, ...(pend ? { pend } : {}) }; Keep.on = 0; Store.auto(); Keep.on = pend && !['menu', 'slip', 'place'].includes(pend.k) ? 1 : 0; Keep.dirty = 0; },
  /* 화면을 떠날 때: 전투 밖이면 지금 상태를 한 번 더 적는다 */
  /* 고른 부대가 옮겨 서 있으면 그 상태까지 적는다 */
  here() { if (!B || B.fast || Keep.on || B.over || B.side || B.mode !== 'idle' || B.auto || $('.ttl')) return 0; const s = sel; Keep.put(s && s.u && !s.u.side && !s.u.ally && s.from && s.mode !== 'info' ? s.slip ? { k: 'slip', uid: s.u.uid } : s.u.x !== s.from[0] || s.u.y !== s.from[1] ? { k: 'menu', uid: s.u.uid, from: s.from, ran: s.ran || 0 } : null : null); return 1; },
  leave() { if (!G || Keep.on || $('.ttl')) return; if (!B) save(); else Keep.here(); },
  free() { Keep.on = 0; },
  /* 기록에서 전투를 되살린다 */
  async resume(b) {
    const p = b.pend, S = b.towerF ? towerStage(b.towerF) : stageOf(b.sid); if (!S) { G.susp = null; save(); return UI.camp(); } delete b.pend; scr.innerHTML = ''; liveKey = null; startBattle(S, [], b); B.auto = 0; Rew.thaw(); Snd.bgm(tuneOf(S)); Snd.ambient(ambOf(S, B.wx)); const U = i => B.units.find(u => u.uid === i), back = () => { B.mode = 'idle'; UI.hud(); };
    if (!p) return back(); if (p.k === 'place') { B.mode = 'busy'; Keep.put(p); await Place.run(S); return playerPhase(1); }
    if (p.k === 'win') { B.over = 1; return UI.victory(); } if (p.k === 'lose') { B.over = 1; return UI.defeat(p.why); }
    B.mode = 'idle'; if (p.k === 'end') { UI.toast('적의 차례부터 이어집니다'); UI.hud(); return endTurn(); } if (p.k === 'auto') { B.auto = 1; UI.hud(); return autoTurn(); }
    const u = U(p.uid); if (!u || u.hp <= 0) return back(); focus(u, 1); const at = (x, y, f) => { const q = [u.x, u.y]; u.x = x; u.y = y; const r = f(); u.x = q[0]; u.y = q[1]; return r; };
    const from = p.from || [u.x, u.y], R = p.k === 'slip' ? Path.slipR(u) : at(from[0], from[1], () => reach(u)); sel = { u, R, mode: 'menu', from, ran: p.ran || 0 };
    if (p.k === 'slip') { sel.mode = 'move'; sel.slip = 1; return UI.hud(); } if (p.k === 'menu') return UI.hud(); UI.toast('마지막 행동부터 이어집니다'); UI.hud();
    if (p.k === 'go') { sel.mode = 'move'; const n = sel.R[p.x + ',' + p.y]; return n && !n.block ? goTo(p.x, p.y) : UI.hud(); } if (p.k === 'item') return G.use[p.id] ? useItem(p.id) : UI.hud(); if (p.k === 'wait') return waitAct();
    if (p.k === 'act') { Object.assign(sel, { mode: 'target', sk: p.sk || '', tx: p.x, ty: p.y }); const t = unitAt(p.x, p.y), sk = p.sk ? SK[p.sk] : null; if ((!sk || sk.tp === 'atk') && (!t || t.side === u.side)) { sel.mode = 'menu'; return UI.hud(); } return confirmAct(); } back();
  }
};
/* 행동이 진행되는 동안의 저장은 미뤄 둔다. 절반만 끝난 상태가 기록되면 경험치가 두 번 들어오거나 행동이 사라진다 */
save = () => { if (!G) return; settle(); if (Keep.on) { Keep.dirty = 1; return 1; } return Store.auto(); };
load = () => Store.read(SAVE);
snapshot = () => { if (!B || B.over || B.fast) return; Keep.put(); Rew.push(); Rew.freeze(); };
/* 전투 밖에서 누른 것도 빠짐없이: 단추 하나를 처리할 때마다 확인해서 적는다 */
document.addEventListener('click', e => { if (e.target.closest('[data-a],[data-r],[data-i],[data-o],[data-h],[data-c]')) setTimeout(() => { if (G && B) return Keep.here(); if (G && !B && !$('.ttl') && !Keep.on && JSON.stringify(G) !== Keep.was) { save(); Keep.was = JSON.stringify(G); } }, 350); });

/* ---------- 이긴 뒤의 이야기: 어디서 꺼져도 이어진다 ---------- */
async function afterWin() {
  const A = G.after; if (!A) return; const S = A.tw ? null : stageOf(A.id), done = () => { G.after = null; save(); };
  if (A.tw) { G.tower = Math.max(G.tower, A.tw); done(); return UI.tower(); } if (!S) { done(); return UI.camp(); }
  if (S.quest) { if (A.first) { scr.innerHTML = ''; document.body.className = 'menuing'; await UI.talk(S.post, S.bg); G.cleared.push(S.id); if (S.gain) S.gain(G); } done(); return UI.town(); }
  if (A.first) { document.body.className = 'menuing'; scr.innerHTML = ''; if (!A.g) { await UI.talk(S.post, S.bg); if (!G.cleared.includes(S.id)) G.cleared.push(S.id); if (!G.visited.includes(S.id)) G.visited.push(S.id); if (S.gain) S.gain(G); A.g = 1; save(); } for (const id of S.join || []) if (!G.chars[id]) await UI.joinCard(id, S.lv + 1); if (!A.p) { await palTurn(S); A.p = 1; save(); } const nx = nextOf(S); G.after = null; G.node = nx; save(); await advance(nx); save(); } else done();
  HUB[G.node] ? UI.world() : UI.camp();
}
/* 사람이 합류하는 순간에도 바로 적는다 */
{ const j0 = UI.joinCard; UI.joinCard = (id, lv) => { const p = j0(id, lv); save(); return p; }; }

/* ---------- 이어하기와 기록 칸 ---------- */
async function continueGame(g) {
  if (g) G = g; Keep.free(); Place.on = 0; Place.sel = null; B = null; sel = null; liveKey = null; UI.close(); dlg.hidden = true; if (!G) return UI.title(); 
  if (G.susp && G.susp.ver === 3) return Keep.resume(G.susp); document.body.className = 'menuing';
  if (G.after) return afterWin(); if (G.flow || ENDS[G.node]) { scr.innerHTML = ''; await advance(G.node); return HUB[G.node] ? UI.world() : UI.camp(); } UI.camp();
}
const whenT = t => { if (!t) return '이전 판의 기록'; const d = new Date(t), n = new Date(), z = v => String(v).padStart(2, '0'); return `${d.toDateString() === n.toDateString() ? '오늘' : `${d.getMonth() + 1}월 ${d.getDate()}일`} ${z(d.getHours())}:${z(d.getMinutes())}`; };
const whereT = g => { const b = g.susp && g.susp.ver === 3 ? g.susp : null, S = STG[b ? b.sid : g.node], h = HUB[g.node]; return b ? `${b.towerF ? `무한전장 ${b.towerF}층` : S ? S.t : '전투'} · ${b.turn}턴째` : S ? `${S.n}장 ${S.t}` : h ? `${h.t} · 승리 ${h.list().filter(i => g.cleared.includes(i) || g.flags['done_' + i]).length}` : g.node === 'END' ? '이야기의 끝' : '갈림길'; };
const saveCard = (g, head, btns) => `<div class="svc ${g ? '' : 'no'}">${g ? pic(g.me) : `<i>${ic('scroll-unfurled')}</i>`}<div><b>${head}</b>${g ? `<span>${CH[g.me].n} Lv.${g.chars[g.me].lv} · ${DIFF[g.diff].n}${g.round > 1 ? ` · ${g.round}회차` : ''}</span><small>${whereT(g)}</small><small>${whenT(g.ts)} · 금 ${g.gold.toLocaleString()} · 동료 ${g.order.length}</small>` : '<small>비어 있음</small>'}</div><p>${btns}</p></div>`;
/* 전투 중에는 행동 사이에만 손 저장을 받는다 */
const canPut = () => G && !$('.ttl') && !(B && (B.mode !== 'idle' || B.over || B.side || B.auto));
UI.saves = () => {
  const put = canPut(), b = Store.bak(), inB = B && !B.over; 
  UI.modal(`<h2>기록</h2><p class="note">자동 기록은 누를 때마다 저절로 남습니다. 아래 다섯 칸은 원하는 순간을 따로 남기는 곳입니다.${Store.cloud === 2 ? ' 기기 안과 클라우드 두 곳에 함께 보관하고 있습니다.' : ' 지금은 이 기기에만 보관하고 있습니다.'}</p><div class="svs">${saveCard(Store.read(SAVE), '자동 기록', $('.ttl') ? '<button class="btn sm" data-a="svload:0">이어하기</button>' : '')}${Array.from({ length: Store.N }, (_, i) => i + 1).map(n => { const g = Store.slot(n); return saveCard(g, n + '번 칸', `${put ? `<button class="btn sm" data-a="svput:${n}">저장</button>` : ''}${g ? `<button class="btn b2 sm" data-a="svload:${n}">불러오기</button><button class="btn b2 sm" data-a="svdel:${n}">지우기</button>` : ''}`); }).join('')}${b ? saveCard(b, '지난 기록', '<button class="btn b2 sm" data-a="svload:b">불러오기</button>') : ''}</div>${b ? '<p class="note">지난 기록: 새로 시작하거나 다른 칸을 불러오기 전에 하던 이야기입니다.</p>' : ''}${inB && !put ? '<p class="note">부대가 움직이는 동안에는 손으로 저장할 수 없습니다. 내 차례가 돌아오면 다시 열어 주세요.</p>' : ''}<div class="act"><button class="btn" data-a="close">닫기</button></div>`);
};
Object.assign(ACT, {
  saves: () => UI.saves(),
  async svput(n) { const g = Store.slot(n); if (g && await UI.ask(`<h2>${n}번 칸에 덮어쓸까요?</h2><p>${CH[g.me].n} · ${whereT(g)} (${whenT(g.ts)}) 기록이 지금 기록으로 바뀝니다.</p>`, [['n', '그만두기', 'b2'], ['y', '덮어쓴다']]) !== 'y') return UI.saves(); if (B && canPut()) Keep.here(); const ok = Store.put(n); Snd.sfx('page', .5); UI.toast(ok ? `${n}번 칸에 저장했습니다` : '저장하지 못했습니다. 기록 코드를 복사해 두세요'); UI.saves(); },
  async svload(n) { const g = n === '0' ? load() : n === 'b' ? Store.bak() : Store.slot(n); if (!g) return UI.toast('읽을 수 없는 기록입니다'); if (B && (B.mode === 'busy' || Keep.on)) return UI.toast('부대가 움직이고 있습니다. 끝난 뒤에 불러오세요'); if (n !== '0' && !$('.ttl') && await UI.ask('<h2>불러올까요?</h2><p>지금 하던 이야기는 「지난 기록」에 옮겨 둡니다.</p>', [['n', '그만두기', 'b2'], ['y', '불러온다']]) !== 'y') return UI.saves(); if (n !== '0') { Keep.free(); Store.guard(null); } scr.innerHTML = ''; G = g; if (n !== '0') Store.auto(); Snd.sfx('page', .5); await continueGame(); },
  async svdel(n) { if (await UI.ask(`<h2>${n}번 칸을 지울까요?</h2><p>지운 기록은 되돌릴 수 없습니다.</p>`, [['n', '그만두기', 'b2'], ['y', '지운다']]) === 'y') { Store.del(n); UI.toast('지웠습니다'); } UI.saves(); },
  async cont() { Store.stash(); G = load(); await continueGame(); },
  async contnew() { Store.useNewer(); G = load(); await continueGame(); }
});
