/* ai.js — 적군과 자동 전투의 판단 */
'use strict';
/* ---------- AI ---------- */
/* 움직이는 차례: 여럿의 힘을 올리는 이가 먼저, 그다음 멀리서 쏘는 부대, 붙어 싸우는 부대. 치유하는 이는 모두 움직인 뒤에 다친 곳을 보고 나선다. 적장은 맨 끝
   앙코르로 다시 힘을 얻은 부대가 있으면 한 바퀴 더 돈다 */
const turnRank = u => { if (u.boss && u.side) return 9; const S_ = u.buffs.seal ? [] : u.sk.filter(k => SK[k] && u.mp >= mpOf(u, SK[k])).map(k => SK[k]), heal = S_.some(k => k.tp === 'heal') && SUPPORT.has(u.cl), up = S_.some(k => k.tp === 'buff' && !k.foe && k.ar > 0 && [k.st, k.st2].some(q => q && ['atkUp', 'focus', 'spd'].includes(q[0]))), hurt_ = heal && mates(u).some(m => m.hp < m.mhp * .7); return Encore.has(u) ? 6 : up && !hurt_ ? 0 : heal ? 7 : 4 - Math.min(3, maxR(u) * .5); };
/* 한 부대의 차례를 끝까지. 앙코르를 받은 부대는 뒤로 미루지 않고 바로 이어서 움직인다 */
async function aiRun(u, mine) { let guard = 0; while (B && u.hp > 0 && !u.acted && !B.over && guard++ < 4) await aiUnit(u); /* 승패가 갈려 전장을 떠난 뒤라면 여기서 멈춘다 */ if (!B) return; if (u.hp > 0 && !u.acted && !B.over) await endAct(u); for (let i = 0; i < 6 && B && !B.over; i++) { const m = B.units.find(v => v.enc && v !== u && v.hp > 0 && !v.acted && mine(v)); if (!m) return; m.enc = 0; await sleep(160 / G.opt.spd); await aiRun(m, mine); } }
async function aiPhase(side, ally) { const mine = u => u.side === side && (side || (ally ? u.ally : !u.ally)); for (let pass = 0; pass < 8; pass++) { const list = B.units.filter(u => mine(u) && u.hp > 0 && !u.acted).map(u => [u, turnRank(u)]).sort((a, b) => a[1] - b[1]).map(q => q[0]); if (!list.length) return; for (const u of list) { if (u.hp > 0 && !u.acted) await aiRun(u, mine); if (!B || B.over) return; } } }
/* ───── 앙코르(다시 행동) ─────
   받는 이가 다시 움직여 무엇을 할 수 있는지로 값을 매긴다: 이번에 닿는 적을 얼마나 깎는지, 쓰러뜨리는지, 다친 아군을 고칠 수 있는지. 닿는 적이 없거나 크게 다친 이에게는 쓰지 않는다
   맡긴 부대끼리만 주고받는다. 직접 움직이는 부대에게 걸면 차례가 넘어가며 헛되이 사라지기 때문이다 */
const Encore = {
  has: u => !u.side && !u.buffs.seal && u.sk.includes('encore') && u.mp >= mpOf(u, SK.encore),
  can: (u, v) => v !== u && v.hp > 0 && v.acted && !v.decoy && !v.side === !u.side && !!v.ally === !!u.ally && !v.buffs.stun && !v.buffs.conf && (B.auto || u.ally || !!cmdOf_(v)) && !Encore.has(v),
  worth(v, E) {
    const mv = v.buffs.root ? 0 : mvOf(v); let b = 0; if (SUPPORT.has(v.cl) && v.sk.some(k => SK[k] && SK[k].tp === 'heal' && v.mp >= mpOf(v, SK[k]))) for (const m of mates(v)) if (m !== v && m.hp < m.mhp * .55 && dist(m, v) <= mv + 3) b = Math.max(b, 34 + (1 - m.hp / m.mhp) * 30);
    if (v.hp < v.mhp * .38) return b; for (const e of E) { const d = dist(v, e), L = ['', ...v.sk.filter(k => SK[k] && SK[k].tp === 'atk' && !v.buffs.seal && v.mp >= mpOf(v, SK[k]))]; for (const k of L) { const sk = k ? SK[k] : {}, r = k ? skRng(v, sk) : atkRng(v); if (d > mv + r[1]) continue; const q = split(e, dmg(v, e, sk, { d0: -1 }) * (sk.hits || 1) * hitP(v, e, sk) / 100, 0), z = Math.min(1, q.g / e.mhp) * 78 + q.k / e.nm * 32 + (q.g >= e.hp * .97 ? 45 : 0) + (e.boss ? 10 : 0); if (z > b) b = z; } } return b;
  }
};
const distMap = (gx, gy, mt) => { const d = { [gx + ',' + gy]: 0 }, bk = [[[gx, gy, 0]]]; let ci = 0; const q = { push: e => (bk[e[2]] = bk[e[2]] || []).push(e) }; while (ci < bk.length) { if (!bk[ci] || !bk[ci].length) { ci++; continue; } const [x, y, c] = bk[ci].pop(); if (d[x + ',' + y] < c) continue; for (const [a, b] of D4) { const t = ter(x + a, y + b); if (!t || t.mv[mt] >= 99) continue; const n = c + t.mv[mt], k = (x + a) + ',' + (y + b); if (d[k] === undefined || d[k] > n) { d[k] = n; q.push([x + a, y + b, n]); } } if (B.g_warp) { const i = B.g_warp.findIndex(p => p[0] === x && p[1] === y), w = i >= 0 && B.g_warp[i ^ 1]; if (w && (d[w + ''] === undefined || d[w + ''] > c + 1)) { d[w + ''] = c + 1; q.push([w[0], w[1], c + 1]); } } } return d; };
/* 먹잇감 고르기: 약한 병종, 다친 부대, 치유사, 이미 맞은 부대. 사냥꾼(hunt)은 두 배로 노린다 */
const SOFT = { bow: 9, mage: 11, dance: 11 };
const prey = (u, e, iq) => { if (!iq || e.id && e.id === B.S.win.id) return 0; const h = u.role === 'hunt' ? 2.1 : u.role === 'snipe' ? 1.3 : 1; return iq * h * ((SOFT[e.k] || 0) + (SUPPORT.has(e.cl) ? 8 : 0) + (1 - e.hp / e.mhp) * 13 + (1 - e.n / e.nm) * 6) + (e.hitT === B.turn ? 8 * iq : 0) + tri(u, e) * 7 * iq; };
/* ───── 강화·약화의 값어치 ─────
   강화는 곧 싸울 부대에게만 뜻이 있다. can 은 이번이나 다음 차례에 적을 칠 수 있는 만큼, inc 는 다음 적 차례에 받을 피해(체력에 견준 몫)
   싸움과 먼 부대, 이미 걸려 있는 부대는 0 으로 쳐서 멀리서 헛되이 거는 일이 없게 한다. 값은 공격 한 번의 점수(깎는 체력 × 78)와 같은 자로 잰다 */
const Worth = {
  memo: new Map(), clear() { Worth.memo.clear(); },
  can(t, E) { let b = 0; for (const e of E) { const d = dist(e, t), r = maxR(t), m = mvOf(t); if (d <= m + r) return 1; if (d <= m * 2 + r) b = .4; } return b; },
  inc(t, E) { const k = t.uid + ':' + t.x + ',' + t.y; let v = Worth.memo.get(k); if (v !== undefined) return v; const L = []; for (const e of E) if (!e.buffs.stun && dist(e, t) <= mvOf(e) + maxR(e)) { const q = split(t, dmg(e, t, {}, { d0: -1 }), 0, arcOf(e, t, {}, 'b')); L.push(q.g / t.mhp + q.k / t.nm * .25); } L.sort((a, b) => b - a); v = 0; L.slice(0, 5).forEach((p, i) => v += p * [1, .7, .5, .35, .25][i]); v = Math.min(1.3, v); Worth.memo.set(k, v); return v; },
  /* 이 적이 다음 차례에 우리를 칠 수 있나 */ threat: (t, P) => P.some(m => dist(m, t) <= mvOf(t) + maxR(t)) ? 1 : P.some(m => dist(m, t) <= mvOf(t) * 2 + maxR(t)) ? .4 : 0
};
function stValue(u, t, k, E, M, n = 2) {
  if (t.buffs[k] && !(t.buffs[k] === 1 && n > 2)) return 0; const foe = t.side !== u.side, P = foe ? mates(u) : null;
  if (!foe) { const c = Worth.can(t, E), late = t.acted ? .75 : 1.1, len = Math.min(1.5, .55 + n * .22), p = ['defUp', 'ward', 'thorn', 'regen', 'undying', 'stealth'].includes(k) ? Worth.inc(t, E) : 0, low = t.hp / t.mhp, str = clamp((t.n / t.nm + low) / 1.6, .35, 1.1);
    return { atkUp: 21 * c * late * len * str, focus: 11 * c * late * len * str, defUp: 17 * p * len, ward: 18 * p * len, thorn: 7 * p * len, regen: Math.min(1 - low, .12 * n) * 90 + (low < .9 ? 6 * p : 0), undying: p >= low * .8 ? 34 : p > .5 ? 9 : 0, flow: t.sk.length && t.mp < t.mmp * .6 ? 4 * n * (c || .3) : 0, spd: c === 1 ? 1 : c ? 9 : 3, stealth: 15 * p + (low < .4 && p ? 8 : 0) }[k] || 0; }
  const th = Worth.threat(t, P), pal = P.filter(m => m !== u && !m.acted && dist(m, t) <= mvOf(m) + maxR(m)).length;
  return { mark: 3 + pal * 4, defDn: 4 + pal * 3.6, atkDn: 13 * th, root: th || pal ? 10 : 2, slow: 3 + 4 * th, stun: 8 + 15 * th, conf: 6 + 14 * th, seal: t.sk.length && t.mp > 8 ? 9 * (th || .3) : 0, dull: isMag(t) ? 13 * th : 0, poison: 4 + 9 * t.hp / t.mhp, taunt: 9 * th }[k] ?? 3;
}
/* 회복의 값: 실제로 채워지는 몫만 센다. 다음 차례에 쓰러질 부대를 살려 내면 크게, 넘쳐 버리는 회복은 깎는다 */
const healWorth = (u, t, sk, E, auto) => { const pw = Math.min(1, (u.st.int * .85 + 22) * sk.mul * HEALK * tierPow(u) * (has(u, 'healer') ? 1.3 : 1) / t.mhp), miss = 1 - t.hp / t.mhp, got = Math.min(miss, pw), men = Math.min(t.nm - t.n, t.nm * (sk.troop || .1) + got * t.mhp * .3 / Math.max(1, t.th)) / t.nm; if (got < .05 && men < .12) return { v: 0, got: 0, pw }; const p = Worth.inc(t, E), h = t.hp / t.mhp, save = p >= h && p < h + got * 1.1 ? 26 : 0; return { v: got * 74 * (1 + (1 - h) * .8) + men * 26 + save + (h < .35 ? 12 : 0) + (t.id === G.me && auto ? 7 : 0) + (t.boss && t.side ? 8 : 0), got, pw }; };
/* ───── 물러나 치료하기: 아군이든 적이든, 위임과 자동으로 움직이는 부대가 함께 쓴다 ─────
   크게 다치면 의원·병영·후방으로 빠져 몸을 추스르고, 65%까지 나으면 다시 나선다. 적의 우두머리와 마물은 물러서지 않는다 */
const Heal = {
  /* 물러날 때인가. u.rest 가 켜져 있는 동안은 다 나을 때까지 치료를 먼저 생각한다 */
  need(u, key, wk, iq) {
    const r = u.hp / u.mhp, tr = u.n / u.nm; if (u.boss || u.mon || u.decoy || u.ai === 'g' || key === 'atk' || key === 'hold' || iq < 1) return 0; const w = B.S.win, pal = mates(u).filter(m => m !== u && !m.decoy).length;
    /* 혼자 남았거나, 지켜야 할 목표가 급하면 끝까지 싸운다 */ if (u.side && (pal < 2 || (u.fled || 0) >= 2) || !u.side && (pal < 1 || w.id === u.id)) return u.rest = 0;
    if (u.rest && B.turn - u.restT > 5) return u.rest = 0; /* 너무 오래 숨지 않는다 */ if (u.rest && r >= .65) { u.rest = 0; text(u, '다시 나간다!', '#9affc0'); } else if (!u.rest && (wk || r < .5 && tr < .3)) { u.rest = 1; u.restT = B.turn; if (u.side) u.fled = (u.fled || 0) + 1; } return u.rest ? 1 : 0;
  },
  /* 갈 만한 치료 자리: 병영·온천 같은 회복 지형과 치유할 수 있는 동료 */
  spots(u) { if (Heal.map !== B.map.join('')) { Heal.map = B.map.join(''); Heal.L = []; B.map.forEach((r, y) => [...r].forEach((t, x) => { if (TER[t] && TER[t].heal && TER[t].mv[0] < 99) Heal.L.push({ x, y, h: 1 }); })); } const L = Heal.L.filter(p => { const o = unitAt(p.x, p.y); return !o || o === u; }), D_ = mates(u).filter(m => m !== u && !m.rest && m.mp >= 6 && m.sk.some(s => SK[s] && SK[s].tp === 'heal')); return [...L, ...D_]; },
  /* 치료 자리까지의 걸음. 멀리 돌아가야 하면 0 (그 자리에서 후방으로 빠진다) */
  goal(u) { const L = Heal.spots(u).map(p => ({ p, d: dist(p, u) - (p.h ? 1 : 0), e: Math.min(9, ...foes(u).map(f => dist(f, p))) })).filter(q => q.d <= 12 && q.e >= 3).sort((a, b) => a.d - a.e * .6 - b.d + b.e * .6); return L[0] ? L[0].p : null; }
};
/* ───── 기술을 고루 쓰는 버릇: 자동, 위임, 적이 함께 쓴다 ─────
   u.log = { 기술: [마지막으로 쓴 턴, 쓴 횟수] }. 방금 쓴 기술일수록, 자주 쓴 기술일수록 값이 깎인다. 끝장낼 수 있을 때는 거의 따지지 않는다
   그 위에 지금 형편에 맞는 기술(굳은 적에게 방어 감소, 몰린 적에게 광역, 준비하는 적장에게 끊기 …)에 값을 얹는다 */
const Vary = {
  use(u, k) { const L = u.log = u.log || {}, q = L[k] || [0, 0]; L[k] = [B.turn, q[1] + 1]; u.last = k; },
  /* 되풀이한 만큼 깎을 값. 한 번의 판단 안에서는 같은 값이 나오도록 턴과 부대 번호로 흔든다 */
  tired(u, k, kill) { const q = (u.log || {})[k], n = q ? B.turn - q[0] : 99, w = kill ? .35 : 1; let v = 0; if (q) { v = (u.last === k ? 15 : 0) + (n <= 1 ? 9 : n === 2 ? 5 : n === 3 ? 2 : 0) + Math.min(9, q[1] * 1.8); if (!k) v *= u.sk.length > 2 && u.mp > u.mmp * .4 ? .8 : .15; } else if (k) v = -5; /* 이번 전투에서 처음 쓰는 기술 */ let h = u.uid * 131 + B.turn * 47; for (let i = 0; i < k.length; i++) h = h * 31 + k.charCodeAt(i) | 0; return (v - (h >>> 0) % 100 / 100 * 9) * w; },
  /* 적 하나를 치는 기술의 형편값 */
  fit(u, e, sk, kill, E) {
    if (kill) return 0; let v = 0; const S_ = [sk.st, sk.st2].filter(Boolean), pal = mates(u).filter(m => m !== u && !m.acted && dist(m, e) <= mvOf(m) + maxR(m)).length, hard = e.boss || e.st.def > u.st.atk * .8 || e.buffs.defUp || ter(e.x, e.y).d >= 15;
    for (const [k, , p] of S_) { if (e.buffs[k]) { v -= 5; continue; } if (k === 'defDn' || k === 'mark') v += (hard ? 9 : 2) * Math.min(1.6, .4 + pal * .4) * p; else if (k === 'atkDn') v += (e.st.atk > u.st.def * 1.6 || e.boss ? 8 : 1) * p; else if (k === 'dull' || k === 'seal') v += (isMag(e) ? 9 : -2) * p; else if (k === 'slow' || k === 'root') v += (e.k === 'cav' || dist(u, e) > 2 ? 6 : 0) * p; else if (k === 'poison') v += (e.hp > e.mhp * .7 ? 6 : -3) * p; else if (k === 'stun' || k === 'conf') v += (B.pat && B.pat.u === e.uid ? 26 : 5) * p; }
    if (sk.drain) v += (1 - u.hp / u.mhp) * 22; if (sk.noc) v += inRng(e, dist(u, e)) && u.hp < u.mhp * .6 ? 9 : 2; if (sk.exec) v += e.hp < e.mhp * .5 ? 10 : -9; if (sk.push) v += 'r~'.includes(tch(e.x, e.y)) ? 0 : 1.5; if (sk.hits > 1 && e.buffs.undying) v += 10; if (sk.el && e.el && e.el !== sk.el && B.turn - (e.elT || -9) <= 1) v += 8; return v;
  },
  /* 책략이 얼마 없으면 비싼 기술을 아낀다. 싸움이 끝나 갈 때는 아끼지 않는다 */
  thrift(u, sk, kill, E) { const r = (u.mp - mpOf(u, sk)) / u.mmp; return kill || E.length <= 2 ? 0 : r < .12 ? 7 : r < .3 ? 3 : 0; }
};
/* ───── 약한 부대부터: 자동과 위임으로 움직이는 우리 편이 쓴다 ─────
   우두머리 곁(4칸)에 호위가 있으면 우두머리는 미루고 금방 쓰러질 부대부터 걷어 낸다. 그래야 맞는 수가 줄고 우두머리를 에워쌀 수 있다
   우두머리가 많이 다쳤거나, 큰 기술을 준비하거나, 남은 턴이 빠듯하면 그대로 우두머리를 친다. 값은 적 부대 번호별 덧셈 점수 */
const Cull = {
  plan(u, E) {
    const V = {}, hits = e => { const q = split(e, dmg(u, e, {}, { d0: -1 }), 0, arcOf(u, e, {}, 'b')); return e.hp / Math.max(1, q.g); }, w = B.S.win, rush = ['boss', 'bosses'].includes(w.t) && B.S.limit && B.S.limit - B.turn <= Math.max(4, B.S.limit * .3), sees = E.filter(e => dist(u, e) <= 14);
    for (const e of sees) if (!e.boss) { const h = hits(e); V[e.uid] = h <= 1 ? 8 : h <= 2 ? 6 : h <= 3 ? 3 : 0; }
    for (const b of sees) if (b.boss) { const G_ = E.filter(e => !e.boss && dist(e, b) <= 4); if (!G_.length || rush || b.hp < b.mhp * .4 || B.pat && B.pat.u === b.uid || hits(b) <= 1.2) continue; let easy = 0; for (const e of G_) { const h = hits(e), v = h <= 1 ? 20 : h <= 2 ? 16 : h <= 3.5 ? 9 : 0; if (v) easy++; V[e.uid] = Math.max(V[e.uid] || 0, v); } /* 호위가 우두머리만큼 단단하면 미룰 까닭이 없다 */ if (easy) V[b.uid] = -8 - Math.min(3, easy) * 4; }
    return V;
  },
  /* 다가갈 상대: 조금 돌아가더라도(다섯 칸까지) 치기 좋은 부대로 */
  goal(u, E, V) { const L = [...E].sort((a, b) => dist(u, a) - dist(u, b)), d0 = L[0] ? dist(u, L[0]) : 0; return L.filter(e => dist(u, e) <= d0 + 5).sort((a, b) => dist(u, a) - (V[a.uid] || 0) * .25 - dist(u, b) + (V[b.uid] || 0) * .25)[0]; }
};
/* ───── 보물 줍기: 위임 「목표」가 맨 먼저 하는 일 ─────
   보물(상자, 드러난 흙더미와 별똥별)마다 가장 빨리 닿는 부대 하나를 정한다. 마을·무기고·사당 같은 특수 건물과 사건은 보러 가지 않는다
   맡은 부대는 가까워지는 칸으로만 움직이고, 싸움은 그 칸에서 닿는 적하고만 한다. 제한 턴이 빠듯하면 보물을 버리고 승리 조건으로 간다
   「목표」 부대가 여럿이면 길을 나눈다(Split): 같은 쪽의 보물은 한 부대가 이어서 줍고, 남은 부대는 다른 쪽 보물이나 승리 조건으로 간다 */
const Split = {
  /* 함께 「목표」를 맡은 다른 부대 */ pals: u => B.units.filter(m => m !== u && !m.side && !m.ally && m.hp > 0 && cmdOf_(m) === 'goal'),
  /* u 가 a 로 가는 길과 m 이 b 로 가는 길이 같은 쪽인가: 목적지가 다섯 칸 안이거나, 가까이 선 두 부대의 방향이 37도 안으로 겹칠 때 */
  same(u, a, m, b) { if (dist(a, b) <= 5) return true; const x = a.x - u.x, y = a.y - u.y, p = b.x - m.x, q = b.y - m.y, l = Math.hypot(x, y), k = Math.hypot(p, q); return dist(u, m) <= 8 && l > 3 && k > 3 && (x * p + y * q) / l / k > .8; },
  /* 어디로 가는지 적어 둔다(이번 턴과 지난 턴의 것만 본다) */ mark: (u, o) => { u.gto = { x: o.x, y: o.y, t: B.turn }; },
  /* 이 목적지로 이미 가고 있는 동료의 수 */ busy: (u, o) => Split.pals(u).filter(m => m.gto && B.turn - m.gto.t <= 1 && Split.same(u, o, m, m.gto)).length,
  /* 모두 한곳으로 가야 할 때(적장이 하나뿐일 때 등)는 나란히 서지 않고 길을 벌린다 */ lane: (u, n, g) => dist(n, g) <= 5 ? 0 : Split.pals(u).reduce((v, m) => v + Math.max(0, 5 - dist(m, n)) * .6, 0)
};
/* 쓰러지면 지는 이, 호위받는 이는 보물을 주우러 다니지 않는다 */
const wardOf = u => u.id !== G.me && (['protect', 'escort'].includes(B.S.win.t) && B.S.win.id === u.id || [].concat(B.S.lose || []).includes(u.id));
const Loot = {
  key: '', job: {}, KIND_: ['chest', 'relic', 'star'],
  list: () => (B.evs || []).filter(e => !e.done && !e.hid && Loot.KIND_.includes(e.k)).map(e => ({ x: e.x, y: e.y })),
  plan() {
    const U = B.units.filter(u => !u.side && !u.ally && u.hero && u.hp > 0 && !u.rest && cmdOf_(u) === 'goal' && !wardOf(u)), L = Loot.list(), k = [B.sid, B.t0, B.turn, U.map(u => u.uid + ':' + u.x + ',' + u.y), L.map(o => o.x + ',' + o.y)].join('|'); if (k === Loot.key) return; Loot.key = k; Loot.job = {}; if (!U.length || !L.length) return;
    const P = []; for (const o of L) { const dm = {}; for (const u of U) { const mt = KIND[u.k].mt, m = dm[mt] || (dm[mt] = distMap(o.x, o.y, mt)), c = m[u.x + ',' + u.y]; if (c === undefined) continue; /* 남은 턴: 줍고 나서 승리 조건까지 갈 여유 셋을 남긴다 */ if (B.S.limit && Math.ceil(c / Math.max(1, mvOf(u))) + 3 > B.S.limit - B.turn) continue; /* 맡던 것은 계속 맡는다 */ const mine = u.lt === o.x + ',' + o.y; P.push({ u, o, m, c, v: c - (mine ? u.acted ? 60 : 4 : 0) }); } }
    P.sort((a, b) => a.v - b.v); const got = new Set(); for (const p of P) if (!Loot.job[p.u.uid] && !got.has(p.o) && !Object.values(Loot.job).some(q => Split.same(p.u, p.o, q.u, q.o))) { Loot.job[p.u.uid] = p; got.add(p.o); }
    for (const u of U) { const p = Loot.job[u.uid]; u.lt = p ? p.o.x + ',' + p.o.y : ''; if (p) Split.mark(u, p.o); }
  },
  of(u) { if (u.side || u.ally || !u.hero || cmdOf_(u) !== 'goal') return null; Loot.plan(); return Loot.job[u.uid] || null; }
};
/* 목표 방침: 보물을 맡지 않았고 점령·회수 같은 목표 칸도 없으면 이겨야 할 적장에게 간다. 모두 쓰러뜨리는 전장에서는 동료가 가지 않은 쪽의 적에게 간다 */
const Goal = {
  is: e => { const w = B.S.win; return w.id === e.id && w.t === 'boss' || (w.ids || []).includes(e.id); },
  next(u, E) { const L = ['all', 'kills'].includes(B.S.win.t) ? E : E.filter(Goal.is), v = new Map(L.map(e => [e, dist(u, e) + Split.busy(u, e) * 9])), g = L.sort((a, b) => v.get(a) - v.get(b))[0] || null; if (g) Split.mark(u, g); return g; }
};
/* ───── 목표가 있는 전장: 처치가 승리 조건이 아닐 때 자동·위임(자유, 공격, 목표) 부대가 할 일을 나눈다 ─────
   점령·회수·균열문: 목표마다 맡을 부대를 정해 흩어진다. 지키는 적이 많은 곳에는 여럿이 간다
   거점·인물 지키기, 버티기: 멀리 쫓아 나가지 않고 지킬 곳에 다가오는 적부터 막는다
   호위·도달: 갈 길을 막은 적부터 치우고, 길이 비었으면 조금 앞서 걷는다 */
const Aim = {
  key: '', job: {}, dm: {},
  map(o, mt) { const k = o.x + ',' + o.y + '|' + mt; return Aim.dm[k] || (Aim.dm[k] = distMap(o.x, o.y, mt)); },
  plan() {
    const O = B.obj || [], k = [B.sid, B.t0, B.turn, O.filter(o => o.own).length, B.units.filter(u => u.hp > 0).length].join(); if (k === Aim.key) return; Aim.key = k; Aim.job = {}; Aim.dm = {}; if (!['seize', 'collect', 'gates'].includes(B.S.win.t)) return;
    const L = O.filter(o => !o.own), foe = B.units.filter(u => u.side && u.hp > 0), U = new Set(B.units.filter(u => !u.side && u.hp > 0 && !u.decoy && !u.rest && !Loot.of(u) && ['', 'free', 'atk', 'goal'].includes(cmdOf_(u) || '') && !SUPPORT.has(u.cl) && ![].concat(B.S.lose || []).includes(u.id) && !(u.id === G.me && u.hp < u.mhp * .6))); if (!L.length) return;
    /* 「목표」 부대가 먼저 맡고, 다른 「목표」 부대와 같은 쪽은 미룬다 */ const gl = u => cmdOf_(u) === 'goal', cost = (u, o) => { const c = Aim.map(o, KIND[u.k].mt)[u.x + ',' + u.y] ?? 999; return c >= 999 || !gl(u) ? c : c - 4 + Split.pals(u).filter(m => Aim.job[m.uid] ? Split.same(u, o, m, Aim.job[m.uid]) : Loot.job[m.uid] && Split.same(u, o, m, Loot.job[m.uid].o)).length * 14; }, need = o => 1 + Math.min(2, Math.ceil(foe.filter(e => dist(e, o) <= 4).length / 1.5)); for (let i = 0; i < 3; i++) for (const o of [...L].sort((a, b) => need(a) - need(b))) { if (need(o) <= i) continue; let b = null, bv = 998; for (const u of U) { const v = cost(u, o); if (v < bv) { bv = v; b = u; } } if (b) { U.delete(b); Aim.job[b.uid] = o; if (gl(b)) Split.mark(b, o); } }
  },
  /* 지킬 곳 또는 길을 가는 사람 */ post: () => { const w = B.S.win; return w.t === 'base' ? (B.obj || [])[0] : B.units.find(u => u.hp > 0 && !u.side && u.id === (['protect', 'escort'].includes(w.t) ? w.id : ['survive', 'reach'].includes(w.t) ? B.S.lead || G.me : '')); },
  /* 앞으로 지나갈 길 */ way() { const w = B.S.win, a = Aim.post(), o = w.t === 'escort' ? (B.obj || []).find(q => q.k === 'goal') || w : w; if (!a || o.x === undefined) return []; const m = Aim.map(o, KIND[a.k].mt), P = []; let c = { x: a.x, y: a.y }; for (let i = 0; i < 16; i++) { const n = D4.map(([x, y]) => ({ x: c.x + x, y: c.y + y })).filter(q => m[q.x + ',' + q.y] !== undefined).sort((p, q) => m[p.x + ',' + p.y] - m[q.x + ',' + q.y])[0]; if (!n || m[n.x + ',' + n.y] >= (m[c.x + ',' + c.y] ?? 999)) break; P.push(c = n); } return P; },
  /* 목표를 위협하는 적의 값을 올린다 */
  value(E, V) { const t = B.S.win.t; if (['base', 'protect'].includes(t)) { const a = Aim.post(); if (a) for (const e of E) { const d = dist(e, a); if (d <= 4) V[e.uid] = (V[e.uid] || 0) + (d <= 2 ? 18 : 10); } } if (['escort', 'reach'].includes(t)) { const P = Aim.way(); for (const e of E) { const i = P.findIndex(q => dist(q, e) <= 2); if (i >= 0) V[e.uid] = (V[e.uid] || 0) + (i < 6 ? 14 : 7); } } if (['collect', 'seize', 'gates'].includes(t)) for (const e of E) if ((B.obj || []).some(o => !o.own && dist(o, e) <= 2)) V[e.uid] = (V[e.uid] || 0) + 9; },
  /* 다가갈 곳. 'stay' 는 나가지 말고 그 자리에서 기다린다 */
  goal(u, E) {
    const t = B.S.win.t; if (Aim.job[u.uid]) return Aim.job[u.uid]; const a = Aim.post(); if (!a) return null;
    if (['base', 'protect', 'survive'].includes(t)) { const far = cmdOf_(u) === 'atk' ? 14 : 9, L = E.filter(e => dist(e, a) <= (u === a ? 4 : far)).sort((p, q) => dist(u, p) + dist(a, p) * .7 - dist(u, q) - dist(a, q) * .7); return L[0] || (u !== a && dist(u, a) > 4 ? a : 'stay'); }
    if (['escort', 'reach'].includes(t) && u !== a) { const P = Aim.way(), L = E.filter(e => P.some(q => dist(q, e) <= 2) || dist(e, a) <= 4).sort((p, q) => dist(u, p) + dist(a, p) * .5 - dist(u, q) - dist(a, q) * .5); const q = P[Math.min(5, P.length - 1)]; /* 앞길에 이미 섰는데 호위할 이가 막혀 있으면, 길목을 겨누는 적을 찾아 나선다 */ if (!L[0] && (!q || dist(u, q) <= 3)) { const w = [...E].sort((p, z) => Math.min(...P.map(c => dist(p, c)), dist(p, a)) - Math.min(...P.map(c => dist(z, c)), dist(z, a)))[0]; if (w && dist(w, a) <= 16) return w; } return L[0] || q || null; } return null;
  }
};
/* ───── 적도 전장의 목표를 안다 ─────
   호위·보호: 절반은 우리가 지키는 사람을 노린다. 도달: 주인공이 갈 길목을 막는다. 점령·회수·균열문: 목표 곁의 부대는 우리가 다가올 때까지 비우지 않는다('stay')
   적장 격파: 적장 곁의 호위는 우리가 열 걸음 안에 들 때까지 곁을 지킨다. 그 밖에는 가까운 적 가운데 무르고 다친 쪽으로 간다 */
/* 기다리는 적이 나서는 때. 우리가 다가오지 않아도 이 턴이 되면 움직인다. 버티고 지키는 전장은 몰려오는 것이 싸움이므로 훨씬 이르다
   g 는 자리를 맡은 부대다. 지킬 적장이나 목표가 곁에 남아 있으면 끝까지 지키고, 지킬 것이 없어지면 나선다 */
const Rouse = {
  at: u => (['survive', 'base', 'protect'].includes(B.S.win.t) ? 4 : 7 + Math.round(B.W / 10)) + u.uid % 3,
  near: u => B.units.some(b => b.side && b !== u && b.hp > 0 && b.boss && dist(b, u) <= 6) || (B.obj || []).some(o => dist(o, u) <= 6 && (o.k !== 'seize' || !o.own)) || ['reach', 'escort'].includes(B.S.win.t) && B.S.win.x !== undefined && dist(B.S.win, u) <= 6,
  check(u) {
    /* 서로 노려보기만 하며 여덟 턴 동안 아무도 다치지 않았으면, 자리를 지키던 적장이 먼저 나선다(끝없이 이어지던 전투를 막는다) */
    if (u.side && u.boss && 'dgh'.includes(u.ai) && B.turn >= 20 && B.turn - (B.actT || 0) >= 8) { u.ai = 'a'; u.post = 0; UI.toast(`적장 ${josa(u.name, '이', '가')} 기다리다 못해 앞으로 나선다`); return; }
    if (!u.side || u.boss || B.turn < Rouse.at(u)) return; if (u.ai === 'h' || u.ai === 'd') u.ai = 'a'; else if (u.ai === 'g' && B.turn >= Rouse.at(u) + 2 && !Rouse.near(u)) { u.ai = 'a'; u.post = 0; } }
};
const FoeAim = (u, E) => {
  const w = B.S.win, t = w.t, near = Math.min(99, ...E.map(e => dist(u, e))); if (['protect', 'escort'].includes(t) && u.uid % 2) { const m = E.find(e => e.id === w.id); if (m) return m; }
  const late = B.turn > Rouse.at(u);
  if (t === 'reach' && u.uid % 3) { const P = Aim.way(), h = Aim.post(); if (h && P.length > 6 && dist(u, h) > 6) { const q = P[Math.min(P.length - 1, 7 + u.uid % 3)]; if (dist(u, q) > 1) return q; if (!late) return near > mvOf(u) + maxR(u) + 1 ? 'stay' : null; } }
  if (['seize', 'collect', 'gates'].includes(t) && near > 8) { const o = (B.obj || []).filter(o => !o.own && dist(o, u) <= 5).sort((a, b) => dist(u, a) - dist(u, b))[0]; /* 때가 되면 목표마다 한 부대만 남고 나선다 */ if (o && (!late || !mates(u).some(m => m !== u && (m.uid < u.uid || m.ai === 'g') && dist(m, o) <= 2))) return dist(u, o) > 2 ? o : 'stay'; }
  if (['boss', 'bosses'].includes(t) && !u.boss && near > 10 && !late) { const b = B.units.find(b => b.side && b.hp > 0 && Goal.is(b) && dist(b, u) <= 4); if (b && u.uid % 3) return 'stay'; }
  return [...E].sort((a, b) => dist(u, a) - Math.min(3, prey(u, a, 1) * .09) - dist(u, b) + Math.min(3, prey(u, b, 1) * .09))[0];
};
const taunted = (u, E) => u.buffs.taunt && E.some(e => e.uid === u.tauntBy);
async function aiUnit(u) {
  Worth.clear();
  if (u.buffs.stun) { text(u, '기절…', '#ffe05a'); await sleep(200); return endAct(u); }
  if (u.buffs.conf) { focus(u); await sleep(200); const adj = B.units.filter(v => v !== u && v.hp > 0 && inRng(u, dist(u, v))); if (adj.length) { const t = pick(adj); text(u, '혼란!', '#ff7ad0'); fx('light4', t.x, t.y); hurt(t, dmg(u, t) * .8); fieldFx.hit(t.x, t.y); if (t.hp <= 0) await afterKill(u, t); await sleep(400); } return endAct(u); }
  const E = foes(u).filter(v => !v.buffs.stealth), near = Math.min(99, ...E.map(e => dist(u, e))); if (!E.length && !Gim.goals(u).length && !Loot.of(u)) return endAct(u); if (u.ai === 'f') { await Gim.flee(u); return endAct(u); }
  /* 위임 방식 */ const auto = u.side === 0, key = auto ? cmdOf_(u) || 'free' : '', isMe = u.id === G.me && auto, IQ = auto ? 1.1 : DIFF[G.diff].iq, hero = auto && B.units.find(v => v.id === G.me && v.hp > 0), wk = u.hp < u.mhp * (auto ? .36 : .32), GO = Gim.goals(u), duty = auto && ['free', 'atk', 'goal'].includes(key) ? (Aim.plan(), Aim.job[u.uid]) : null, esc = auto && B.S.win.t === 'escort' && u.id === B.S.win.id, reachGoal = auto && B.S.win.t === 'reach' && isMe;
  const M = auto ? { ...CMD[key] } : { w: 1, h: 1, r: u.boss || u.mon ? 2 * IQ : u.role === 'snipe' ? 20 * IQ : 5 * IQ }, weak = Heal.need(u, key, wk, IQ); if (weak) { M.r = Math.max(M.r, 40); M.w *= .72; } if (isMe) M.r = Math.max(M.r * 1.7, 14); else if (!u.side && B.S.lose && [].concat(B.S.lose).includes(u.id)) M.r = Math.max(M.r * 1.6, 18); /* 쓰러지면 지는 이는 조심한다 */
  /* 싸움이 길어지거나 적이 몇 남지 않으면 아군은 몸을 사리지 않고 끝을 본다 */ const holdW = ['survive', 'base', 'protect'].includes(B.S.win.t), bold = auto && !weak && !holdW ? clamp((B.turn - 12) / 14, 0, 1) * .5 + (E.length <= 3 && mates(u).length >= E.length + 2 ? .4 : 0) : 0; if (bold) M.r *= 1 - bold;
  if (!auto) Rouse.check(u); if (!auto && u.ai === 'h' && (near <= mvOf(u) + maxR(u) + 1 || u.hp < u.mhp || B.turn > 8 + B.W / 4)) { u.ai = 'a'; /* 옆 부대도 함께 깨어난다 */ for (const m of mates(u)) if (m.ai === 'h' && dist(m, u) <= (B.S.lv <= 12 ? 1 : 2)) m.ai = 'a'; }
  const hzM = {}, hz = n => { if (u.side) return 0; const k = n.x + ',' + n.y; return hzM[k] ?? (hzM[k] = (B.pat ? Math.max(0, Pat.risk(u, n)) : 0) + (Gim.hot(n) ? 1 : 0)); }, hot0 = hz(u) > 0,
    /* 지키는 자리: 방어와 사수는 처음 맡긴 자리(내가 옮겼으면 옮긴 자리)를 기준으로 삼는다 */ home = auto && ['def', 'hold'].includes(key) ? u.home = u.home || [u.x, u.y] : null, hd = n => home ? Math.abs(n.x - home[0]) + Math.abs(n.y - home[1]) : 0,
    lim = !auto && u.ai === 'd' && u.hp > u.mhp * .6 ? Math.min(2, mvOf(u)) : !auto && u.ai === 'h' ? 1 : key === 'hold' && !hot0 && !hd(u) ? 0 : mvOf(u), post = u.ai === 'g' && u.hp > u.mhp * .45 && u.post;
  const R = u.moved || !lim ? { [u.x + ',' + u.y]: { c: 0, x: u.x, y: u.y } } : reach(u, lim); let tiles = Object.values(R).filter(n => !n.block && (!post || Math.abs(n.x - post[0]) + Math.abs(n.y - post[1]) <= 3 || n.x === u.x && n.y === u.y));
  /* 방침을 지키는 칸만 남긴다. 예고된 큰 기술을 피할 때는 조금 벗어나도 된다 */ const keepIn = (f, m) => { const d = Math.min(...tiles.map(f)), L = tiles.filter(n => f(n) <= Math.max(m, d)); if (hot0 && !L.some(n => !hz(n))) L.push(...tiles.filter(n => !hz(n) && f(n) <= Math.max(m, d) + 3)); tiles = L; };
  if (key === 'esc' && hero && !isMe) keepIn(n => dist(n, hero), 2); if (key === 'def' && !weak) keepIn(hd, 2); if (key === 'hold') keepIn(hd, 0); if (key === 'sup') { const P_ = mates(u).filter(m => m !== u && !m.decoy); if (P_.length) keepIn(n => Math.min(...P_.map(m => dist(n, m))), 2); }
  /* 위험도: 이 칸에 서면 다음 차례에 얼마나 맞을까 */ const T_ = M.r > .5 ? E.map(e => { const q = split(u, dmg(e, u, {}, { d0: -1 }), 0, arcOf(e, u, {}, 'b')); return { e, r: mvOf(e) + maxR(e), p: q.g / u.mhp + q.k / u.nm * .3 }; }) : [], dz = {}, danger = n => { if (!T_.length) return 0; const k = n.x + ',' + n.y; if (dz[k] !== undefined) return dz[k]; let p = 0; for (const t of T_) if (dist(t.e, n) <= t.r) p += t.p; return dz[k] = M.r * (Math.min(2, p) + (p > u.hp / u.mhp ? .9 : 0)) + ((isMe || auto && u.guest && !u.ally) && p > u.hp / u.mhp * (bold > .6 ? 1.3 : .8) ? 46 * (1 - bold * .7) : 0); /* 주인공은 쓰러질 자리에 서지 않는다 */ };
  /* 쓰러지면 지는 이는 적의 손이 닿지 않는 칸에서만 움직인다. 그런 칸이 없으면 원래대로 고른다 */ const ward = auto && !esc && wardOf(u); if (ward && T_.length) { const t2 = tiles.filter(n => !T_.some(t => dist(t.e, n) <= t.r)); if (t2.length) tiles = t2; }
  /* 보물을 맡은 부대: 보물에 가까워지는 칸만 남긴다. 혼자 가면 쓰러질 자리는 두 턴까지 기다려 보고, 크게 다쳤으면 바로 닿는 것만 줍는다 */
  let loot = u.moved || taunted(u, E) || esc || ward ? null : Loot.of(u), lootOn = 0, loot0 = 0; if (loot) {
    const lm = n => loot.m[n.x + ',' + n.y] ?? 999, l0 = loot0 = lm(u), hit = tiles.filter(n => n.x === loot.o.x && n.y === loot.o.y); if (hit.length) { tiles = hit; lootOn = 1; } else if (weak) loot = null;
    else { const die = n => T_.reduce((p, t) => dist(t.e, n) <= t.r ? p + t.p : p, 0) > u.hp / u.mhp * .9, safe = tiles.filter(n => !die(n)), near_ = L => Math.min(999, ...L.map(lm)); let L = safe; if (near_(L) >= l0) { if (near_(tiles) < l0 && (u.lootW || 0) < 2) { u.lootW = (u.lootW || 0) + 1; loot.wait = 1; } else L = tiles; } const b = near_(L); if (b < l0) { u.lootW = 0; loot.wait = 0; tiles = L.filter(n => lm(n) <= b + 1 && lm(n) < l0); lootOn = 1; } else if (L.length) tiles = L; }
  }
  /* 목적지가 있는 이는 싸우면서도 길을 줄인다. 남은 턴이 빠듯할수록 서두른다 */ const gp = esc ? GO.find(q => q.k === 'goal') || (B.S.win.x !== undefined ? B.S.win : null)   : reachGoal ? B.S.win : duty || null, gm = gp && distMap(gp.x, gp.y, KIND[u.k].mt), g0 = gm ? gm[u.x + ',' + u.y] ?? 60 : 0, gw = gm ? B.S.limit && (B.S.limit - B.turn) * mvOf(u) < g0 * (esc ? 1.3 : duty ? 1.5 : 3) + mvOf(u) ? 11 : esc ? 3 : M.goal ? 4.5 : 2.5 : 0, prog = n => gm ? (g0 - (gm[n.x + ',' + n.y] ?? 60)) * gw * (gw < 9 && danger(n) > 12 ? .3 : 1) : 0;
  /* 호위받는 이는 급하지 않으면 적의 손이 닿지 않는 칸으로만 걷고, 길이 막혔으면 구하러 올 때까지 기다린다 */ const wary = esc && gw < 9; if (wary && T_.length) { const t2 = tiles.filter(n => !T_.some(t => dist(t.e, n) <= t.r)); if (t2.length) tiles = t2; }
  const hurtPal = auto && M.near ? mates(u).filter(m => m !== u).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0] : null;
  /* 버티고 지키는 전장: 지킬 곳에서 네 걸음을 넘게 벗어날수록 값을 깎는다. 단단한 부대는 적 쪽, 무른 부대와 주인공은 안쪽에 선다 */
  const holdP = holdW && auto && ['free', 'atk', 'goal', 'sup'].includes(key) ? Aim.post() : null, tough = ['foot', 'spear', 'siege'].includes(u.k), ring = holdP ? (isMe && holdP !== u ? 2 : tough ? 4 : 3) : 0, keepNear = n => holdP && holdP !== u ? Math.max(0, dist(n, holdP) - ring) * 2.6 : 0;
  /* 상대에게 범위 기술을 쓸 책략이 남아 있으면 한데 뭉치지 않는다. 둘까지는 괜찮다 */ const crowd = u.side && G.diff && E.some(e => e.sk && e.sk.some(k => isWide(SK[k]) && e.mp >= mpOf(e, SK[k]))) ? mates(u).filter(m => m !== u && !m.decoy) : null, spread = n => crowd ? Math.max(0, crowd.filter(m => Math.abs(m.x - n.x) + Math.abs(m.y - n.y) <= 2).length - 1) * 1.7 * Math.min(1.5, IQ) : 0;
  const pos = n => prog(n) - keepNear(n) - spread(n) - danger(n) + ter(n.x, n.y).d * (key === 'def' ? .5 : M.goal ? .1 : auto ? .25 : .34) + Tac.spot(u, n) - (M.goal && ter(n.x, n.y).arm && !B.visited[n.x + ',' + n.y] ? 9 : 0) /* 목표 방침은 건물에 들르려고 돌아가지 않는다 */ + (ter(n.x, n.y).heal ? (M.goal && u.hp > u.mhp * .7 ? 0 : 5) + (weak ? 12 : 0) : 0) - (B.fires[n.x + ',' + n.y] ? 15 : 0) - (hurtPal ? dist(n, hurtPal) * 1.1 : 0) - (u.side && Gim.hot(n) ? 22 : 0) + (u.side || !B.pat ? 0 : Math.max(0, -Pat.risk(u, n)) * 24);
  /* 예고된 큰 기술(적장의 붉은 칸, 표적, 붙거나 떨어져야 하는 기술)과 전장의 붉은 칸: 피할 데가 있으면 피한다. 이번에 때려 끊을 수 있으면(brk) 겁내지 않는다 */ const frail = u.hp < u.mhp * .45, hzp = n => { const h = hz(n); return h ? 18 + h * 48 + (frail ? 50 : 0) : 0; }, haven = u.side || tiles.some(n => !hz(n));
  const CV = u.side ? {} : Cull.plan(u, E), cw = { atk: 1.35, sup: .4, def: .6, hold: .6, goal: .7 }[key] || 1; for (const k in CV) CV[k] *= cw; if (auto) Aim.value(E, CV); if (M.goal) for (const e of E) if (Goal.is(e)) CV[e.uid] = 26; const caster = !u.side && B.pat ? Pat.caster() : null; let best = null; const consider = (sc, o) => { const z = o.brk ? 0 : hzp(o.n); sc -= z; if (!best || sc > best.sc) best = { sc, z, ...o }; }, taunt = u.buffs.taunt && E.find(e => e.uid === u.tauntBy), at = (n, f) => { const x = u.x, y = u.y; u.x = n.x; u.y = n.y; const r = f(); u.x = x; u.y = y; return r; }, sks = u.buffs.seal ? [] : u.sk.filter(s => SK[s] && u.mp >= mpOf(u, SK[s]));
  if (!u.moved) for (const o of GO) for (const n of tiles) if (o.k === 'base' || o.k === 'goal' ? dist(n, o) <= 1 : n.x === o.x && n.y === o.y) consider((auto ? (M.goal ? 90 : 62) : 42) + pos(n) * .4, { n, go: 1 }); if (M.goal && B.evs) for (const e of B.evs) if (!e.done && !e.hid && Loot.KIND_.includes(e.k)) for (const n of tiles) if (n.x === e.x && n.y === e.y) consider(58 + pos(n) * .3, { n, go: 1 });
  if (lootOn) for (const n of tiles) consider(34 + pos(n) * .3 + (loot0 - (loot.m[n.x + ',' + n.y] ?? 999)) * 2, { n, go: 1 });
  /* 맡은 목표가 있으면 싸울 거리가 시원찮을 때 길을 줄인다 */ if (duty && !u.moved) for (const n of tiles) if (gm && (gm[n.x + ',' + n.y] ?? 60) < g0) consider(4 + pos(n), { n, go: 1 }); /* 차지한 곳을 적이 노리면 비우지 않는다 */ if (auto && B.S.win.t === 'seize' && (B.obj || []).some(o => o.own && o.x === u.x && o.y === u.y && E.some(e => dist(e, o) <= 4))) { const t2 = tiles.filter(n => n.x === u.x && n.y === u.y); if (t2.length && !hz(u)) tiles = t2; }
  if (!esc) for (const e of E) {
    if (taunt && e !== taunt) continue; for (const s of ['', ...sks.filter(q => SK[q].tp === 'atk')]) { const sk = s ? SK[s] : {}, r = s ? skRng(u, sk) : undefined, q = split(e, dmg(u, e, sk, { d0: -1, ran: u.k === 'cav' && !u.moved ? clamp(dist(u, e) - 1, 0, mvOf(u)) : 0 }) * (sk.hits || 1) * hitP(u, e, sk) / 100, 0, arcOf(u, e, sk, 'b')), kill = q.g >= e.hp * .97 && !e.buffs.undying;
      let sc = (Math.min(1, q.g / e.mhp) * 78 + q.k / e.nm * 32 + (kill ? 55 : 0) + (e.id === G.me ? 9 : 0) + (u.side && ['protect', 'escort'].includes(B.S.win.t) && B.S.win.id === e.id ? 10 * IQ : 0) + (e.boss ? 14 : 0) + (e.id === 'goblin' ? 25 : 0) + (B.S.win.id === e.id ? 12 : 0) + (u.side ? (B.aim === e.uid ? 16 * IQ : 0) : B.pat && B.pat.u === e.uid ? 16 : 0) + prey(u, e, IQ)) * M.w - (s ? mp0(sk) * (kill ? .3 : .5) + Vary.thrift(u, sk, kill, E) : 0) - Vary.tired(u, s, kill) + (s ? Vary.fit(u, e, sk, kill, E) : 0) + (s && sk.st && !kill ? stValue(u, e, sk.st[0], E, M, sk.st[1]) * sk.st[2] * .6 : 0); if (e.buffs.thorn) sc -= 6; const brk = caster === e && (kill || Pat.prog() + (q.g + Math.min(q.k, e.n) * e.th * .5) / B.pat.need >= 1); if (brk) sc += 24; /* 원거리 방침: 되받아칠 수 없는 거리가 있으면 그 거리에서만 */ const rr = r || atkRng(u), dodge = M.keep && !kill && [1, 2, 3, 4, 5, 6].some(d => d >= rr[0] && d <= rr[1] && !inRng(e, d)); if (sc + (CV[e.uid] || 0) < (best ? best.sc - 46 : -99)) continue;
      for (const n of tiles) { const d = dist(n, e); if (!inRng(u, d, r) || dodge && !sk.noc && inRng(e, d) && !e.buffs.stun) continue; const pm = s ? 1 : partMul(u, d), cq = (!kill || pm < 1) && !sk.noc && inRng(e, d) && !e.buffs.stun ? split(u, dmg(e, u, {}, { d0: d }), 0, arcOf(e, u, {}, whoHits(e, d))) : null, cnt = cq ? (cq.g / u.mhp * 40 + (cq.g >= u.hp * .95 ? 60 : 0)) * (key === 'atk' ? .6 : M.keep ? 2 : 1) + (M.keep && u.st.rng[1] > 1 ? 14 : 0) : 0; consider((pm < 1 && sc > 0 ? sc * pm - (kill ? 20 : 0) : sc) + pos(n) * (kill ? .7 : 1) * (Path.is(u, 'slip') ? .5 : 1) - cnt + (d > 1 ? 4 : 0) + (kill && e.boss ? 0 : CV[e.uid] || 0) + Path.worth(u, e, n, IQ), { n, e, s, brk }); } }
  }
  /* 다친 부대는 의원이나 병영 쪽으로 물러난다. 갈 곳이 없으면 적에게서 멀어져 숨을 고른다 */ if (weak && near <= 12) { const hg = Heal.goal(u), hd = hg && distMap(hg.x, hg.y, KIND[u.k].mt), h0 = hd ? hd[u.x + ',' + u.y] ?? 30 : 0, far = n => Math.min(8, ...E.map(e => dist(e, n))); for (const n of tiles) { const hl = ter(n.x, n.y).heal ? 26 : 0, st = n.x === u.x && n.y === u.y, safe = !T_.some(t => dist(t.e, n) <= t.r); consider(16 + hl + (hd ? (h0 - (hd[n.x + ',' + n.y] ?? 40)) * 2.6 : 0) + far(n) * 2.2 + (safe ? 9 : 0) + (st && safe ? 7 : 0) + pos(n), { n, go: 1, flee: 1 }); } }
  for (const s of sks) { const sk = SK[s]; if (sk.tp === 'atk') continue;
    if (sk.tp === 'act') {
      if (s === 'resurrect' && fallen(u.side).length) { for (const n of tiles) for (const [a, b] of D4) { const X = n.x + a, Y = n.y + b; if (ter(X, Y) && ter(X, Y).mv[0] < 99 && !unitAt(X, Y) && (X !== n.x || Y !== n.y)) consider(84 * M.h + pos(n), { n, s, x: X, y: Y }); } }
      if (s === 'encore' && !u.side) for (const m of mates(u)) { if (!Encore.can(u, m)) continue; const L = tiles.filter(n => dist(n, m) === 1); if (!L.length) continue; const w = Encore.worth(m, E); if (w > 12) for (const n of L) consider((14 + w) * M.h + pos(n), { n, s, x: m.x, y: m.y }); }
      if (sk.act === 'summon' && near <= 7 && !B.units.some(v => v.decoy && v.hp > 0 && v.side === u.side)) { const e = [...E].sort((a, b) => dist(u, a) - dist(u, b))[0], C = [...D4, [2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, b]) => ({ x: u.x + a, y: u.y + b })).filter(p => walkable(p.x, p.y) && !unitAt(p.x, p.y)).sort((a, b) => dist(a, e) - dist(b, e))[0]; if (C) consider(26 * (u.side ? 1 : M.h), { n: { x: u.x, y: u.y }, s, x: C.x, y: C.y }); }
      if (sk.act === 'camp' && near <= 5 && !ter(u.x, u.y).heal && B.map.join('').split('h').length < 9) { const C = D4.map(([a, b]) => ({ x: u.x + a, y: u.y + b })).filter(p => walkable(p.x, p.y) && !unitAt(p.x, p.y) && !'=r+FWKGA'.includes(tch(p.x, p.y)))[0]; if (C) consider(13 * M.h, { n: { x: u.x, y: u.y }, s, x: C.x, y: C.y }); }
      if (sk.act === 'blink' && weak && near <= 3) { let bp = null, bv = -1e9; const br = sk.rng[1]; for (let y = u.y - br; y <= u.y + br; y++) for (let x = u.x - br; x <= u.x + br; x++) if (Math.abs(x - u.x) + Math.abs(y - u.y) <= br && walkable(x, y) && !unitAt(x, y)) { const v = pos({ x, y }); if (v > bv) { bv = v; bp = [x, y]; } } if (bp) consider(30 + bv, { n: { x: u.x, y: u.y }, s, x: bp[0], y: bp[1] }); }
      if (s === 'meditate' && u.mp < u.mmp * .3 && near > 5) consider(12, { n: { x: u.x, y: u.y }, s, x: u.x, y: u.y }); continue;
    }
    const cost = mp0(sk) * (u.mp < u.mmp * .35 ? .7 : .45); for (const n of tiles) at(n, () => {
      const r = skRng(u, sk), fr = friendly(sk), pool = fr ? mates(u) : E, C = r[1] === 0 ? [[n.x, n.y]] : pool.filter(e => { const p = e === u ? n : e; return inRng(u, dist(n, p), r) && !(sk.line && e.x !== n.x && e.y !== n.y); }).map(e => e === u ? [n.x, n.y] : [e.x, e.y]);
      for (const [x, y] of C) { const L = targetsIn(u, sk, x, y); if (!L.length) continue; let v = 0, hit_ = 0, hgot = 0, hpw = 0; for (const t of L) {
        if (sk.tp === 'heal') { const q = healWorth(u, t, sk, E, auto); v += q.v; hgot += q.got; hpw += q.pw; if (q.v) hit_++; if (sk.clean) v += BAD.filter(b => t.buffs[b]).length * 9; if (sk.up) v += stValue(u, t, sk.up[0], E, M, sk.up[1]) * .7; }
        else if (sk.tp === 'buff') { for (const q of [sk.st, sk.st2]) if (q) { const z = stValue(u, t, q[0], E, M, q[1]) * q[2]; v += z; if (z > 3) hit_++; } if (sk.mpg && t !== u) v += t.mp < t.mmp * .4 ? 18 : -6; }
        else if (needOk(sk, t.x, t.y)) { const q = sk.mul ? split(t, dmg(u, t, sk) * wideMul(t, sk, x, y, L.length)) : { g: 0, k: 0 }; v += (Math.min(1, q.g / t.mhp) * 78 + q.k / t.nm * 32 + (q.g >= t.hp * .97 ? 52 : 0) + (t.id === G.me ? 5 : 0) + (q.g ? prey(u, t, IQ) * .5 : 0)) * M.w + (q.g ? (CV[t.uid] || 0) * .45 : 0); for (const z of [sk.st, sk.st2]) if (z) v += stValue(u, t, z[0], E, M, z[1]) * z[2] * .8; if (sk.dispel) v += Object.keys(t.buffs).filter(b => !BAD.includes(b)).length * 9; if (sk.mpd) v += u.mp < u.mmp * .6 ? 10 : 2; if (sk.chain) v += E.filter(e => e !== t && dist(e, t) <= 3).length * 14 * M.w; }
      } /* 넓게 거는 기술은 여럿에게 닿을 때 쓴다: 한 명뿐이면 값을 깎고, 회복이 대부분 넘치면 더 깎는다. 값이 작으면 아예 쓰지 않는다 */
        if (sk.tp === 'heal' || sk.tp === 'buff') { const wide = sk.ar > 0; if (wide && hit_ <= 1 && !(sk.tp === 'heal' && hgot > .3)) v *= .6; if (sk.tp === 'heal' && hpw && hgot / hpw < .3) v *= .55 + hgot / hpw; if (hit_ >= 3) v *= 1.08; if (v < 9 + mp0(sk) * .35) v = 0; }
        if (sk.self) v -= u.hp < u.mhp * .5 ? 40 : 8; if (v > 0 && !fr && sk.tp !== 'buff') { const kl = L.some(t => split(t, sk.mul ? dmg(u, t, sk) * wideMul(t, sk, x, y, L.length) : 0).g >= t.hp); for (const t of L) v += Vary.fit(u, t, { ...sk, st: 0, st2: 0 }, kl, E); if (L.length > 2) v += (L.length - 2) * 5; v -= Vary.thrift(u, sk, kl, E) + Vary.tired(u, s, kl); } else if (v > 0) v -= Math.max(-4, Vary.tired(u, s, 0) * (sk.tp === 'heal' ? .4 : .8)); if (v > 0) consider(v * (fr || sk.tp === 'buff' ? M.h : 1) - cost + pos(n), { n, s, x, y }); }
    });
  }
  const done = async rest => { if ((auto && !u.ally || u.rest) && rest && best !== 1) { restU(u, 1); if (u.rest) { fieldFx.buff(u.x, u.y, '#8affb0'); text(u, '대기', '#b8ffb0'); } } u.ran = 0; return endAct(u); }, minS = key === 'def' || key === 'hold' ? -16 : -8 - Math.min(20, M.r * .4);
  /* 적이 멀리 있는데 기합만 넣으며 서 있지 않는다. 먼저 다가간다 */ if (auto && best && best.s && SK[best.s].tp === 'buff' && !ward && !holdW && key !== 'hold' && key !== 'def' && near > mvOf(u) + maxR(u) + 2) best = null;
  if (best && best.sc + (haven ? 0 : best.z) > minS) { const mv = best.n.x !== u.x || best.n.y !== u.y; if (mv) { if (!auto || !B.fast) focus(best.n); u.ran = await walk(u, pathTo(R, best.n.x, best.n.y)); if (u.trapped) { u.trapped = 0; if (u.hp <= 0) await afterKill(u, u); return endAct(u); } if (u.halted) { u.halted = 0; return; /* 멈춘 자리에서 다시 생각한다 */ } } else focus(u); await sleep(150 / G.opt.spd); if (best.flee && mv) text(u, '물러나 치료', '#ffd0a0'); if (best.go) return done(!mv); Vary.use(u, best.s || ''); if (best.e) { await doAttack(u, best.e, best.s, { ran: u.ran || 0 }); await Path.slipAI(u, n => pos(n) - (B.pat || (B.warn || []).length ? hzp(n) : 0)); } else await doSkill(u, best.s, best.x, best.y); return done(0); }
  /* 칠 상대는 없지만 서 있는 자리가 위험하면 비켜선다. 지키던 자리는 다음 차례에 돌아온다 */ const evade = async () => { if (u.side || u.moved || !hz(u)) return 0; const v = n => hz(n) * 100 + danger(n) * .5 + (Math.abs(n.x - u.x) + Math.abs(n.y - u.y)) * .4 + hd(n) * .6 + (key === 'esc' && hero && !isMe ? dist(n, hero) : 0), b = Object.values(R).filter(n => !n.block).sort((a, c) => v(a) - v(c))[0]; if (!b || hz(b) >= hz(u)) return 0; await walk(u, pathTo(R, b.x, b.y)); u.trapped = u.halted = 0; if (u.hp > 0) text(u, '피한다!', '#8af0ff'); return 1; };
  if (post) { if (u.x !== post[0] || u.y !== post[1]) { const b = [...tiles].sort((a, c) => Math.abs(a.x - post[0]) + Math.abs(a.y - post[1]) - Math.abs(c.x - post[0]) - Math.abs(c.y - post[1]))[0]; if (b && (b.x !== u.x || b.y !== u.y)) await walk(u, pathTo(R, b.x, b.y)); } return done(0); }
  if (!auto && u.ai !== 'a' && u.ai !== 'g') return done(0); if (key === 'hold' || key === 'def' && near <= 7) { if (await evade()) return done(0); if (hd(u) && !u.moved) { const b = Object.values(R).filter(n => !n.block && !hz(n)).sort((a, c) => hd(a) - hd(c))[0]; if (b && hd(b) < hd(u) && (key === 'hold' || hd(u) > 2)) { await walk(u, pathTo(R, b.x, b.y)); u.trapped = u.halted = 0; return done(0); } } return done(1); }
  /* 쓰러지면 지는 이는 맡겨 두어도 앞장서지 않고 뒤에서 기다린다. 목적지가 있는 사람은 간다 */ if (ward) {
    if (await evade()) return done(0); /* 싸움이 멀어지면 혼자 남지 않고, 적의 손이 닿지 않는 칸으로 본대를 따라간다 */ const P_ = mates(u).filter(m => m !== u && !m.decoy && !m.ally); if (!u.moved && !weak && near > 7 && P_.length && B.S.win.t !== 'protect') { const c = P_.sort((a, b) => dist(u, a) - dist(u, b))[Math.min(2, P_.length - 1)], m = distMap(c.x, c.y, KIND[u.k].mt), v = n => m[n.x + ',' + n.y] ?? 99, b = tiles.filter(n => !hz(n) && !T_.some(t => dist(t.e, n) <= t.r)).sort((p, q) => v(p) - v(q))[0]; if (b && v(u) > 3 && v(b) < v(u) - 1) { focus(b); await walk(u, pathTo(R, b.x, b.y)); u.trapped = u.halted = 0; return done(0); } } return done(1);
  }
  if (loot && loot.wait) return done(await evade() ? 0 : 1);
  /* 갈 곳: 위임 방식에 따라 목표가 다르다 */
  const foeTo = u.side && !taunt ? FoeAim(u, E) : null; if (foeTo === 'stay') return done(0); const nearest = u.side ? foeTo || [...E].sort((a, b) => dist(u, a) - dist(u, b))[0] : Cull.goal(u, E, CV), gz = GO.length && (auto ? esc || M.goal || !isMe && ['free', 'atk'].includes(key) || isMe && u.hp > u.mhp * .6 : u.uid % 3) ? duty || (M.goal ? [...GO].sort((a, b) => dist(u, a) + Split.busy(u, a) * 9 - dist(u, b) - Split.busy(u, b) * 9)[0] : [...GO].sort((a, b) => dist(u, a) - dist(u, b))[auto && GO.length > 1 ? u.uid % Math.min(2, GO.length) : 0]) : null;
  /* 전장의 목표에 맞춘 갈 곳 */ const aim_ = auto && ['free', 'atk', 'goal'].includes(key) ? Aim.goal(u, E) : null; if (aim_ === 'stay' && !taunt && !loot && !(M.goal && Goal.next(u, E))) {
    if (await evade()) return done(0); /* 올 적이 없으면 멍하니 서 있지 않고, 지킬 곳 둘레에서 적이 오는 쪽의 좋은 자리로 옮겨 선다 */ const a = Aim.post(); if (a && a !== u && !u.moved && E.length) { const f = [...E].sort((p, q) => dist(p, a) - dist(q, a))[0], sv = n => dist(n, f) + Math.max(0, dist(n, a) - ring) * 5 - ter(n.x, n.y).d * .08 - (ter(n.x, n.y).heal && u.hp < u.mhp ? 4 : 0), b = Object.values(R).filter(n => !n.block && !hz(n)).sort((p, q) => sv(p) - sv(q))[0]; if (b && sv(b) < sv(u) - 1.5) { focus(b); await walk(u, pathTo(R, b.x, b.y)); u.trapped = u.halted = 0; return done(0); } } return done(1);
  }
  let g = taunt || (loot ? loot.o : null) || (key === 'esc' && !isMe ? hero : null) || (key === 'def' ? (near > 7 && hero && !isMe ? hero : null) : null) || (key === 'sup' ? (hurtPal && hurtPal.hp < hurtPal.mhp * .7 ? hurtPal : hero && !isMe ? hero : hurtPal) : null) || (M.goal && !gz ? Goal.next(u, E) : null) || (reachGoal ? null : aim_) || gz || (reachGoal ? { x: B.S.win.x, y: B.S.win.y } : null) || (key === 'def' ? null : nearest); if (!g) return done(await evade() ? 0 : 1); /* 방어 부대가 전선을 따라 옮기면 기준 자리도 따라간다 */ const settle = () => { if (key === 'def') u.home = [u.x, u.y]; };
  const dm = distMap(g.x, g.y, KIND[u.k].mt), pals = mates(u).filter(m => m !== u); let to = null, bs = 1e9; for (const n of wary ? tiles : Object.values(R)) { if (n.block) continue; const d = dm[n.x + ',' + n.y]; if (d === undefined) continue; const alone = auto && near < 12 && !pals.some(m => dist(m, n) <= 4) ? 2.5 : 0, s = d + danger(n) * (isMe ? .2 : auto ? .12 : .05) - ter(n.x, n.y).d * .02 + alone + (u.role === 'snipe' && !auto && !u.boss && d < 3 ? 2 : 0) + (['sup', 'esc'].includes(key) && d < 1 ? 3 : 0) + hz(n) * 12 + (M.keep && E.some(e => dist(e, n) <= 1) ? 4 : 0) + (M.goal ? Split.lane(u, n, g) : 0); if (s < bs) { bs = s; to = n; } }
  if (to && (to.x !== u.x || to.y !== u.y)) { u.still = 0; focus(to); await walk(u, pathTo(R, to.x, to.y)); u.trapped = u.halted = 0; settle(); return done(0); }
  /* 길이 막히거나 겁이 나 두 턴째 서 있으면, 돌아가더라도 다가갈 수 있는 다른 적을 찾아 움직인다 */ if (!u.moved && !weak && !isMe && !holdW && !['sup', 'esc', 'def'].includes(key) && near > 1 && (u.still = (u.still || 0) + 1) > 1) for (const e of [g, ...[...E].sort((a, b) => dist(u, a) - dist(u, b)).slice(0, 4)]) { const m = distMap(e.x, e.y, KIND[u.k].mt), v = n => m[n.x + ',' + n.y] ?? 999, b = Object.values(R).filter(n => !n.block && !hz(n) && v(n) < v(u)).sort((p, q) => v(p) + danger(p) * .03 - v(q) - danger(q) * .03)[0]; if (b) { u.still = 0; focus(b); await walk(u, pathTo(R, b.x, b.y)); u.trapped = u.halted = 0; return done(0); } }
  return done(1);
}
async function autoTurn() { if (B.mode !== 'idle' || B.side) return; Keep.put({ k: 'auto' }); B.mode = 'busy'; sel = null; UI.hud(); await aiPhase(0); if (B.over) return; B.mode = 'idle'; if (B.auto) endTurn(); else { Keep.put(); UI.hud(); } }

/* 위임 부대의 음식: 크게 다치거나 상태이상에 걸리면 가진 음식 가운데 알맞은 것을 스스로 먹는다
   값비싼 것(황제의 만찬, 산삼, 딸기시루)은 아껴 두고, 한 턴에 두 부대까지만. 전투 메뉴에서 끌 수 있다 (G.opt.eat) */
const Eat = (() => {
  const Z = {}, KEEP_ = ['feast', 'ginseng', 'siru', 'scroll', 'seal'];
  Z.on = () => G.opt.eat !== 0; Z.stock = () => Object.keys(G.use).filter(k => USE[k] && G.use[k] > 0 && !KEEP_.includes(k) && !USE[k].key);
  Z.pick = u => {
    const r = u.hp / u.mhp, bad = BAD.filter(b => u.buffs[b] && !['mark', 'slow'].includes(b)).length, L = Z.stock(); let best = null;
    for (const k of L) { const I = USE[k]; let v = 0; if (I.hp) v += Math.min(1 - r, I.hp) * (r < .4 ? 100 : 40); if (I.share) v += mates(u).filter(m => m !== u && dist(m, u) <= I.share && m.hp < m.mhp * .6).length * 14; if (I.clean) v += bad * 22; if (I.mp && u.mp < u.mmp * .15 && u.sk.length) v += Math.min(I.mp, u.mmp - u.mp) * .5; if (I.up) for (const [b] of I.up) v += ['ward', 'defUp', 'regen'].includes(b) && r < .4 ? 7 : 2; v -= I.cost / 60; if (!best || v > best.v) best = { k, v }; }
    return best && best.v >= 24 ? best.k : null;
  };
  Z.use = async (u, k) => { const I = USE[k]; G.use[k]--; B.ate = B.ate && B.ate.t === B.turn ? { t: B.turn, n: B.ate.n + 1 } : { t: B.turn, n: 1 }; focus(u); fieldFx.buff(u.x, u.y, I.mp ? '#7fb8ff' : '#ffc88a'); Snd.sfx(I.q ? 'slurp' : 'crunch', .8); text(u, I.n, '#ffe0b0', 1); if (I.hp) healU(u, u.mhp * I.hp, I.hp); if (I.mp) u.mp = Math.min(u.mmp, u.mp + I.mp); if (I.clean) for (const b of BAD) delete u.buffs[b]; if (I.up) for (const [b, n] of I.up) addSt(u, b, n); if (I.share) for (const m of mates(u)) if (m !== u && dist(m, u) <= I.share) healU(m, m.mhp * I.hp, I.hp); if (typeof Vendors !== 'undefined') Vendors.taste(k); await sleep(420 / G.opt.spd); };
  return Z;
})();
{ const a0 = aiUnit; aiUnit = async u => {
  if (u.side || u.ally || !u.hero || u.acted || u.moved || u.hp <= 0 || u.buffs.stun || u.buffs.conf || !Eat.on() || B.ate && B.ate.t === B.turn && B.ate.n >= 2) return a0(u); const r = u.hp / u.mhp, bad = BAD.some(b => u.buffs[b] && !['mark', 'slow'].includes(b)); if (r > .42 && !(bad && r < .7) && !(u.mp < u.mmp * .15 && u.sk.length > 2)) return a0(u); const E = foes(u).filter(v => !v.buffs.stealth), near = Math.min(99, ...E.map(e => dist(u, e)));
  /* 한 대로 끝낼 수 있는 적이 닿으면 먼저 싸운다. 치유 동료가 바로 곁에 있으면 맡긴다 */ if (near <= mvOf(u) + maxR(u) && E.some(e => dist(u, e) <= mvOf(u) + maxR(u) && split(e, dmg(u, e)).g >= e.hp) && r > .2 || mates(u).some(m => m !== u && !m.acted && dist(m, u) <= 4 && m.mp >= 12 && m.sk.some(s => SK[s] && SK[s].tp === 'heal'))) return a0(u);
  const k = Eat.pick(u); if (!k) return a0(u); if (near <= 6) { const R = reach(u), L = Object.values(R).filter(n => !n.block), sc = n => Math.min(9, ...E.map(e => dist(e, n) - maxR(e) - mvOf(e) * .6)) + (ter(n.x, n.y).heal ? 3 : 0) + ter(n.x, n.y).d * .04 - (n.c || 0) * .02; const b = L.sort((a, c) => sc(c) - sc(a))[0]; if (b && (b.x !== u.x || b.y !== u.y)) { focus(b); await walk(u, pathTo(R, b.x, b.y)); if (u.trapped) { u.trapped = 0; if (u.hp <= 0) await afterKill(u, u); return endAct(u); } u.halted = 0; } }
  await Eat.use(u, k); u.ran = 0; return endAct(u); }; }
