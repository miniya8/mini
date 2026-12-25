/* tempo.js — 전투의 흐름: 적이 나눠서 오는 물결, 행동 되돌리기, 잘못 누름 막기 */
'use strict';
/* ───── 물결: 처음부터 모두 달려들지 않는다. 가까운 부대부터 오고, 나머지는 제자리에서 때를 기다린다
   기다리는 부대도 다치거나 우리가 가까이 가면 곧바로 움직인다. 전장 레벨이 오를수록 한 번에 오는 수가 는다 */
const Wave = (() => {
  const Z = {}; Z.size = (lv, n) => Math.max(2, Math.ceil(n * (lv <= 6 ? .5 : lv <= 12 ? .7 : lv <= 20 ? .9 : 1.15) * [.85, 1, 1.15, 1.3][G.diff]));
  Z.set = () => { const mine = B.units.filter(u => !u.side), L = B.units.filter(u => u.side && u.ai === 'a' && !u.boss).map(u => [u, Math.min(...mine.map(m => dist(u, m)))]).sort((a, b) => a[1] - b[1]), n = Z.size(B.S.lv, mine.length); L.forEach(([u], i) => { const w = Math.floor(i / n); if (w) u.wake = Math.min(6, 1 + w * 2); }); };
  { const s0 = startBattle; startBattle = (S, p, r, q) => { s0(S, p, r, q); if (!r && !S.trial) Z.set(); }; const a0 = aiUnit; aiUnit = async u => {
    if (u.side && u.wake > B.turn && !u.buffs.conf && !u.buffs.stun) { const near = Math.min(99, ...foes(u).filter(v => !v.buffs.stealth).map(e => dist(u, e))); if (near > mvOf(u) + maxR(u) + 1 && u.hp >= u.mhp && u.n >= u.nm) return endAct(u); u.wake = 0; for (const m of mates(u)) if (m.wake > B.turn && dist(m, u) <= 2) m.wake = B.turn; }
    return a0(u); }; }
  return Z;
})();

/* ───── 되돌리기: 부대의 행동 하나를 없던 일로. 한 전투에 쉬움 5, 보통 4, 어려움과 지옥 3번
   턴의 처음으로 가는 되감기(classics.js 의 Rew)와 따로 센다 */
const UNDON = [5, 4, 3, 3], Undo = (() => {
  const Z = {}; let H = [], key = '';
  Z.left = () => B ? Math.max(0, UNDON[G.diff] - (B.und || 0)) : 0; Z.ok = () => Z.left() > 0 && H.length > 0 && key === B.sid + B.t0 && !B.S.trial; Z.last = () => H[H.length - 1];
  /* 행동 직전을 적어 둔다. 옮겨 서 있었다면 옮기기 전으로 */
  Z.push = (label, u, from) => { if (!B || B.fast || B.auto) return; if (key !== B.sid + B.t0) { H = []; key = B.sid + B.t0; } const p = u && [u.x, u.y, u.px, u.py, u.moved]; if (u && from) { u.x = u.px = from[0]; u.y = u.py = from[1]; } const q = Rew.pack(); if (u) [u.x, u.y, u.px, u.py, u.moved] = p; H.push({ ...q, label }); if (H.length > 5) H.shift(); };
  Z.go = () => { if (!Z.ok() || B.mode === 'busy' || B.side) return; const q = H.pop(), n = (B.und || 0) + 1; Rew.load(q, b => { b.und = n; b.rew = B.rew || 0; }); Keep.put(); UI.hud(); Snd.sfx('swish', .7); UI.toast(`되돌렸습니다: ${q.label} · ${Z.left()}번 남음`); };
  Z.ask = async () => { if (!Z.left()) return UI.toast('이번 전투의 되돌리기를 모두 썼습니다'); if (!Z.ok()) return UI.toast('되돌릴 행동이 없습니다'); const q = Z.last(); if (await UI.ask(`<h2>되돌릴까요?</h2><p><b>${q.label}</b>${q.turn < B.turn ? ` (${q.turn}턴)` : ''} 직전으로 돌아갑니다.${q.turn < B.turn ? ' 그 뒤 적의 움직임도 함께 사라집니다.' : ''}</p><p class="note">이번 전투에서 ${Z.left()}번 남았습니다. 얻은 경험치와 쓴 도구도 함께 돌아갑니다.</p>`, [['n', '그만두기', 'b2'], ['y', '되돌린다']]) === 'y') Z.go(); };
  { const nm = u => u.name; const c0 = confirmAct; confirmAct = async () => { const s = sel; if (s && s.tx !== undefined && B.mode !== 'busy') Z.push(`${nm(s.u)}의 ${s.sk ? SK[s.sk].n : '공격'}`, s.u, s.from); return c0(); }; const w0 = waitAct; waitAct = async () => { Z.push(`${nm(sel.u)}의 대기`, sel.u, sel.from); return w0(); }; const i0 = useItem; useItem = async id => { if (G.use[id]) Z.push(`${nm(sel.u)}의 ${USE[id].n}`, sel.u, sel.from); return i0(id); }; const r0 = runCmd; runCmd = async () => { if (B.mode === 'idle') Z.push('맡긴 부대의 행동'); return r0(); }; }
  return Z;
})();
/* 이동하자마자 뜨는 단추를 겹쳐 누르지 않게 잠깐 막는다 */
{ const g0 = goTo; goTo = async (x, y) => { await g0(x, y); UI.ringAt = performance.now(); }; hudEl.addEventListener('click', e => { if (e.target.closest('.acts,.ring') && performance.now() - (UI.ringAt || 0) < 380) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); }
