/* input.js — 카메라, 터치/마우스 입력, 행동 선택 */
'use strict';
/* ---------- 카메라 ---------- */
const cam = { x: 0, y: 0, z: 1, tx: 0, ty: 0 };
function insets() { const land = VW > VH; return { t: 58, b: Math.max(land ? 20 : 190, UI.dockH || 0, UI.pad || 0), r: land && VW > 700 ? 0 : 0 }; }
function fitCam(first) { if (!B) return; const zmin = Math.max(.45, Math.min(VW / (B.W * T), (VH - 120) / (B.H * T))); cam.min = Math.min(zmin, 1); if (first) cam.z = clamp(VW < 600 ? Math.max(VW / (8.2 * T), Math.min((VH - 20) / (B.H * T), VW / (6.3 * T)), .6) : Math.max(VW / (18 * T), .85), cam.min, 1.6); clampCam(); }
function clampCam() { const I = insets(), w = B.W * T * cam.z, h = B.H * T * cam.z; const f = (v, s, W, a, b) => s <= W - a - b ? (W - a - b - s) / 2 + a : clamp(v, W - b - s, a); cam.tx = f(cam.tx, w, VW, 0, 0); cam.ty = f(cam.ty, h, VH, I.t, I.b); }
function focus(u, now) { cam.tx = VW / 2 - (u.x + .5) * T * cam.z; cam.ty = (VH - 90) / 2 - (u.y + .5) * T * cam.z; clampCam(); if (now) { cam.x = cam.tx; cam.y = cam.ty; } }
const toTile = (mx, my) => [Math.floor((mx - cam.x) / cam.z / T), Math.floor((my - cam.y) / cam.z / T)], toScr = (x, y) => [cam.x + (x + .5) * T * cam.z, cam.y + (y + .5) * T * cam.z];

/* ---------- 입력 ---------- */
let sel = null; // {u,R,mode,sk,from,path,tx,ty}
function select(u) { sel = { u, R: reach(u), mode: u.moved ? 'menu' : 'move', from: [u.x, u.y] }; Snd.pluck(u.uid % 6, .22); B.hint = 0; UI.hud(); }
function desel() { if (sel && sel.slip) return endSlip(); sel = null; UI.hud(); }
async function tapTile(x, y) {
  if (B && Place.on) return Place.tap(x, y); if (B && Relay.stop()) return; if (!B || B.mode !== 'idle' || B.side || B.auto) return; const u = unitAt(x, y), v = ter(x, y);
  if (!sel) { if (u && u.side === 0 && !u.ally && !u.acted) return select(u); if (u) { sel = { u, R: reach(u), mode: 'info' }; Snd.sfx('tap', .3); return UI.hud(); } if (v) UI.tileInfo(x, y); return; }
  const s = sel; if (s.mode === 'info') { sel = null; if (u && u !== s.u) return tapTile(x, y); return UI.hud(); }
  if (s.slip) { const n = s.R[x + ',' + y]; return n && !n.block && n.c ? goTo(x, y) : UI.toast('초록 칸으로 옮기거나 아래의 「제자리에서 끝내기」를 누르세요'); }
  if (s.mode === 'move') {
    /* 고른 부대를 한 번 더 누르면 제자리에서 행동 메뉴가 열린다. 메뉴에서 또 누르면 고르기가 풀린다 */ if (u === s.u) { s.mode = 'menu'; UI.ringAt = performance.now(); Snd.sfx('tap', .4); return UI.hud(); }
    if (u && u.side === 0 && !u.ally && u !== s.u && !u.acted) return select(u); if (u && u.ally) { sel = { u, R: reach(u), mode: 'info' }; return UI.hud(); } if (u && u.side === 1) { // 바로 공격: 자동 접근
      const c = Object.values(s.R).filter(n => !n.block && inRng(s.u, dist(n, u))).sort((a, b) => dist(b, u) - dist(a, u) || ter(b.x, b.y).d - ter(a.x, a.y).d || a.c - b.c)[0]; if (c) { await goTo(c.x, c.y); if (sel && sel.mode === 'menu') { sel.mode = 'target'; sel.sk = ''; aim(u.x, u.y); } return; } sel = { u, R: reach(u), mode: 'info' }; return UI.hud(); }
    const n = s.R[x + ',' + y]; if (n && !n.block) return goTo(x, y); return desel();
  }
  if (['skills', 'items', 'cmd'].includes(s.mode)) { s.mode = s.mode === 'cmd' && s.back === 'move' ? 'move' : 'menu'; return UI.hud(); }
  if (s.mode === 'menu') { const still = !s.u.moved && s.u.x === s.from[0] && s.u.y === s.from[1] && !s.ran; if (u === s.u) return still ? desel() : undefined; if (u && u.side === 1 && inRng(s.u, dist(s.u, u))) { s.mode = 'target'; s.sk = ''; return aim(x, y); } /* 제자리 메뉴를 연 채로 갈 수 있는 칸이나 다른 부대를 누르면 곧바로 이어진다 */ if (still) { s.mode = 'move'; return tapTile(x, y); } return cancel(); }
  if (s.mode === 'target') return aim(x, y);
}
async function goTo(x, y) { const s = sel; Keep.put(s.slip ? { k: 'slip', uid: s.u.uid } : { k: 'go', uid: s.u.uid, x, y }); B.mode = 'busy'; UI.hud(); s.ran = await walk(s.u, pathTo(s.R, x, y)); B.mode = 'idle'; if (s.u.trapped) { s.u.trapped = 0; sel = null; await finish(s.u); return; } s.u.halted = 0; if (s.slip) { sel = null; return finish(s.u); } s.mode = 'menu'; Keep.put({ k: 'menu', uid: s.u.uid, from: s.from, ran: s.ran }); Snd.sfx('tap', .4); UI.hud(); }
function cancel() { const s = sel; if (!s || B.mode === 'busy') return; Snd.sfx('tap', .3); if (['skills', 'items', 'cmd'].includes(s.mode)) { s.mode = s.mode === 'cmd' && s.back === 'move' ? 'move' : 'menu'; return UI.hud(); } if (s.mode === 'target') { s.mode = 'menu'; s.tx = undefined; return UI.hud(); } if (s.slip) return endSlip(); if (s.mode === 'menu' && s.u.moved) return desel(); if (s.mode === 'menu') { s.u.x = s.u.px = s.from[0]; s.u.y = s.u.py = s.from[1]; s.mode = 'move'; s.ran = 0; Keep.put(); return UI.hud(); } desel(); }
function chooseSk(id) { const s = sel, sk = SK[id]; s.sk = id || ''; s.mode = 'target'; s.tx = undefined; const r = id ? skRng(s.u, sk) : null; if (r && r[1] === 0) { s.tx = s.u.x; s.ty = s.u.y; } UI.hud(); }
function aim(x, y) {
  const s = sel, u = s.u, sk = s.sk ? SK[s.sk] : null, d = Math.abs(x - u.x) + Math.abs(y - u.y), r = sk ? skRng(u, sk) : atkRng(u), t = unitAt(x, y); if (!ter(x, y)) return; if (d < r[0] || d > r[1] || (sk && sk.line && sk.tp === 'aoe' && x !== u.x && y !== u.y)) return cancel();
  if (!sk || sk.tp === 'atk') { if (!t || t.side === u.side) return UI.toast('적을 선택하세요'); } else if (s.sk === 'trap') { if (t || ter(x, y).mv[0] >= 99) return UI.toast('빈 칸을 선택하세요'); } else if (s.sk === 'resurrect') { if (t || ter(x, y).mv[0] >= 99) return UI.toast('빈 칸을 선택하세요'); if (!fallen(0).length) return UI.toast('퇴각한 아군이 없습니다'); } else if (sk.act === 'summon' || sk.act === 'blink' || sk.act === 'camp') { if (t || ter(x, y).mv[0] >= 99 || sk.act === 'camp' && 'hr=~FWKGA'.includes(tch(x, y))) return UI.toast('빈 칸을 선택하세요'); if (sk.act === 'summon' && B.units.some(v => v.decoy && v.hp > 0 && !v.side)) return UI.toast('허수 병사는 한 부대만 둘 수 있습니다'); } else if (sk.act === 'swap') { if (!t || t.side || t === u) return UI.toast('자리를 바꿀 아군을 선택하세요'); } else if (s.sk === 'encore') { if (!t || t.side || !t.acted) return UI.toast('행동을 마친 아군을 선택하세요'); } else if (sk.tp !== 'act' && !targetsIn(u, sk, x, y).length) return UI.toast('범위 안에 대상이 없습니다'); if (sk && sk.need && !targetsIn(u, sk, x, y).some(v => needOk(sk, v.x, v.y))) return UI.toast(sk.need === 'wet' ? '물가의 적에게만 통합니다' : '산 옆의 적에게만 통합니다'); if (sk && sk.el === 'fire' && B.wx === 'rain') return UI.toast('비가 와서 불을 쓸 수 없습니다');
  if (s.tx === x && s.ty === y) return confirmAct(); s.tx = x; s.ty = y; Snd.sfx('tap', .4); UI.hud();
}
/* 전용 무공과 고유기는 갈래를 바꿔도 같은 기술로 친다 */
const skBase = k => k.replace(/^(own_[a-z]+\d)[ps]$/, '$1').replace(/^(sg_.+?)x?[ps]?$/, (m, a) => SK[k] && SK[k].who ? 'sg_' + SK[k].who : a), noteSk = (u, k) => { const c = u.hero && G.chars[u.id]; if (c) c.rs = [skBase(k), ...(c.rs || []).filter(q => q !== skBase(k))].slice(0, 16); };
async function confirmAct() { const s = sel, u = s.u; if (!s || s.tx === undefined || B.mode === 'busy') return; const sk = s.sk ? SK[s.sk] : null, t = unitAt(s.tx, s.ty); if (s.sk) noteSk(u, s.sk); Keep.put({ k: 'act', uid: u.uid, sk: s.sk || '', x: s.tx, y: s.ty, from: s.from, ran: s.ran || 0 }); B.mode = 'busy'; sel = null; UI.hud(); if (!sk || sk.tp === 'atk') { await doAttack(u, t, s.sk, { ran: s.ran || 0 }); if (Path.canSlip(u) && !u.again) { if (await endAct(u)) return; if (u.hp > 0 && u.acted) { B.mode = 'idle'; sel = { u, R: Path.slipR(u), mode: 'move', from: [u.x, u.y], slip: 1 }; Keep.put({ k: 'slip', uid: u.uid }); UI.toast('치고 빠지기 — 옮길 칸을 누르세요. 머무르려면 아래 단추를 누르세요'); return UI.hud(); } } } else await doSkill(u, s.sk, s.tx, s.ty); await finish(u); }
/* 치고 빠지기를 끝낸다 */
function endSlip() { const u = sel.u; sel = null; return finish(u); }
/* 대기: 움직이지 않았으면 숨을 고른다 — 체력 8%, 병사 1명(지휘 범위 안이면 2명) */
const restU = (u, rest) => { u.mp = Math.min(u.mmp, u.mp + (rest ? 4 : 1)); if (rest) { const k = Math.min(u.nm - u.n, inCmd(u) || u.id === G.me ? 2 : 1); u.n += k; if (k) text(u, `병사 +${k}`, '#b8ffb0'); if (u.hp < u.mhp) healU(u, u.mhp * .08); } };
async function waitAct() { const u = sel.u, rest = !sel.ran && !u.extra; Keep.put({ k: 'wait', uid: u.uid, from: sel.from, ran: sel.ran || 0 }); sel = null; restU(u, rest); await finish(u); }
async function useItem(id) { const u = sel.u, I = USE[id]; if (!G.use[id]) return; Keep.put({ k: 'item', uid: u.uid, id, from: sel.from, ran: sel.ran || 0 }); G.use[id]--; sel = null; B.mode = 'busy'; UI.hud(); fieldFx.buff(u.x, u.y, I.mp ? '#7fb8ff' : '#8aff9a'); Snd.sfx('heal'); if (I.hp) healU(u, u.mhp * I.hp, I.hp >= 1 ? 1 : I.hp); if (I.mp) { u.mp = Math.min(u.mmp, u.mp + I.mp); text(u, '책략 +' + I.mp, '#8ac8ff'); } if (I.clean) for (const b of BAD) delete u.buffs[b]; if (I.up) for (const [k, n] of I.up) addSt(u, k, n); if (I.bread) Snd.sfx('crunch', .9); await sleep(500); await finish(u); }
async function finish(u) { B.mode = 'busy'; /* 내가 직접 옮긴 자리가 방어·사수의 새 기준 자리 */ u.home = [u.x, u.y]; if (await endAct(u)) return; B.mode = 'idle'; Keep.put(); if (!Relay.mine().length && (G.opt.relay !== 0 && B.stopR !== B.turn || !Relay.left())) return endTurn(); UI.hud(); }
{
  const pt = new Map(); let mv = 0, pd = 0, st = null, lp = 0, pk = '';
  /* 길게 누르기(손가락)와 오른쪽 단추(마우스): 부대의 상세 정보 */ const deep = (x, y) => { if (!B || Duel.on || !modalEl.hidden || B.mode !== 'idle' && !Place.on) return 0; const u = unitAt(...toTile(x, y)); if (!u || !Gim.seen(u) || u.side && u.buffs.stealth) return 0; UI.unitInfo(u); return 1; };
  cv.addEventListener('contextmenu', e => { e.preventDefault(); if (pk === 'mouse' && !deep(e.clientX, e.clientY) && B && !Duel.on && sel) cancel(); });
  cv.addEventListener('pointerdown', e => { pk = e.pointerType; clearTimeout(lp); if (e.button === 2) return; cv.setPointerCapture(e.pointerId); if (pk !== 'mouse' && !pt.size) lp = setTimeout(() => { if (mv <= 9 && pt.size === 1 && deep(e.clientX, e.clientY)) { mv = 99; Snd.sfx('tap', .5); } }, 480); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) { mv = 0; st = [e.clientX, e.clientY, cam.tx, cam.ty]; } else { mv = 99; const [a, b] = [...pt.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]) / cam.z; } });
  cv.addEventListener('pointermove', e => { if (!B) return; if (e.pointerType === 'mouse') { B.hov = toTile(e.clientX, e.clientY); UI.hover(e); } if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, [e.clientX, e.clientY]); if (Duel.on) return; if (pt.size === 1 && st) { const dx = e.clientX - st[0], dy = e.clientY - st[1]; mv = Math.max(mv, Math.hypot(dx, dy)); if (mv > 9) { cam.tx = st[2] + dx; cam.ty = st[3] + dy; clampCam(); cam.x = cam.tx; cam.y = cam.ty; } } else if (pt.size === 2) { const [a, b] = [...pt.values()]; zoom(Math.hypot(a[0] - b[0], a[1] - b[1]) / pd, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } });
  const up = e => { clearTimeout(lp); if (!pt.has(e.pointerId)) return; const one = pt.size === 1; pt.delete(e.pointerId); if (Duel.on) { Duel.tap(); return; } if (one && mv <= 9 && B && e.type === 'pointerup') tapTile(...toTile(e.clientX, e.clientY)); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); const zoom = (z, mx, my) => { z = clamp(z, cam.min || .5, 1.8); const wx = (mx - cam.x) / cam.z, wy = (my - cam.y) / cam.z; cam.z = z; cam.tx = mx - wx * z; cam.ty = my - wy * z; clampCam(); cam.x = cam.tx; cam.y = cam.ty; };
  cv.addEventListener('wheel', e => { e.preventDefault(); if (B && !Duel.on) zoom(cam.z * (e.deltaY < 0 ? 1.1 : .9), e.clientX, e.clientY); }, { passive: false });
  addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && Duel.on) { e.preventDefault(); Duel.tap(); } });
}

