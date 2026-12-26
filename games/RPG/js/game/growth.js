/* growth.js — 경험치, 숙련, 장수·병사 전직 조건 */
'use strict';
const mastNeed = k => 8 + CL[k].t * 5 + (CL[k].hard ? 4 : 0), trNeed = k => 7 + TR[k].t * 4 + (TR[k].hard ? 3 : 0);
const lineOf = k => { while (CL[k].pr.length) k = CL[k].pr[0]; return k; }, trLine = k => { while (TR[k].pr.length) k = TR[k].pr[0]; return k; };
const LINES = ['drift', 'foot', 'spear', 'cav', 'bow', 'strat', 'doctor', 'thief', 'dancer', 'engineer'], TRLINES = ['militia', 'pikeman', 'rider', 'hunter', 'acolyte', 'thug', 'porters', 'fans'];
const mastered = (c, k) => (c.mast[k] || 0) >= mastNeed(k);
const isHero = id => HEROES.includes(id);
/* 걸을 수 있는 계열: 일반 인물은 타고난 계열 하나, 주인공은 첫 전직에서 고른 계열 */
const linesFor = c => { const l = lineOf(c.cl); return l === 'returnee' ? LINES : [l]; };
/* 조건 목록 [설명, 충족 여부]. 단계가 높고 어려운 길일수록 조건이 늘어난다. tick = 늦게 합류한 주인공의 숙련 면제권 */
function classReq(c, k) {
  const K = CL[k], R = [], need = TLV[K.t] + (K.hard && K.t < 6 ? 2 : 0), first = K.t === 1; R.push([`장수 Lv.${need}`, c.lv >= need]); if (first) { R.push(['이세계의 귀환자', c.cl === 'returnee']); return { R, cost: 0, seal: 0 }; }
  R.push([K.pr.map(p => CL[p].n).join(' 또는 ') + ' 경험', K.pr.some(p => c.hist.includes(p))]); const free = c.tick > 0 && K.t < 6;
  if (K.t >= 3 && !free) R.push(['앞선 병과 숙련', K.pr.some(p => mastered(c, p))]); if (K.t === 6) R.push(['네 주인공만의 길', isHero(c.id)]);
  if (K.hard && K.t >= 3 && !free) SUPPORT.has(k) ? R.push([`치유·보조 ${K.t * 8}회 (${c.heals || 0})`, (c.heals || 0) >= K.t * 8]) : R.push([`격파 ${K.t * 6 - 6}부대 (${c.kills || 0})`, (c.kills || 0) >= K.t * 6 - 6]);
  const seal = free ? 0 : K.t === 6 ? 3 : K.t === 5 ? 2 : K.t === 4 && K.hard ? 1 : 0; if (seal) R.push([`승급패 ${seal}개 (${G.use.seal || 0})`, (G.use.seal || 0) >= seal]);
  const cost = free ? 0 : Math.round(TCOST[K.t] * (K.hard ? 1.4 : 1) * (G.me === 'changgwoni' ? 1.25 : 1)); if (cost) R.push([`금 ${cost.toLocaleString()}`, G.gold >= cost]); return { R, cost, seal };
}
function classOpt(c, k) { if (CL[k].hero && !isHero(c.id)) return { ok: 0, R: [['주인공 전용', 0]], cost: 0 }; if (k === 'returnee' && c.cl !== k) return { ok: 0, seen: 1, R: [['돌아갈 수 없는 첫걸음', 0]], cost: 0 }; if (c.cl !== 'returnee' && lineOf(k) !== lineOf(c.cl)) return { ok: 0, R: [['직업은 바꿀 수 없다. 같은 계열의 갈래만 고를 수 있다', 0]], cost: 0 }; if (k === c.cl) return { ok: 0, cur: 1, R: [], cost: 0 }; if (c.hist.includes(k)) return { ok: 1, seen: 1, R: [['이미 거친 병과라 무료', 1]], cost: 0, seal: 0 }; const q = classReq(c, k); return { ...q, ok: q.R.every(r => r[1]) ? 1 : 0 }; }
function promote(c, k) { const o = classOpt(c, k); if (!o.ok) return 0; G.gold -= o.cost; if (o.seal) G.use.seal -= o.seal; if (c.tick > 0 && !o.seen) c.tick--; enterClass(c, k); /* 새 병과가 쥘 수 없는 무기는 벗고, 남는 것 가운데 맞는 무기를 든다 */ { const t = refit(c); if (t && typeof UI !== 'undefined' && UI.toast) setTimeout(() => UI.toast(`${CH[c.id].n}: ${t}`), 900); } return 1; }
/* 병사 전직 */
function troopReq(c, k) {
  const K = TR[k], t = c.tr, own = trLine(k) === trLine(t.id), R = [], need = Math.max(TRLV[K.t] + (K.hard ? 2 : 0), own ? 1 : 4); R.push([`병사 Lv.${need}`, t.lv >= need]); if (K.t > 1) R.push([K.pr.map(p => TR[p].n).join(' 또는 ') + ' 경험', K.pr.some(p => t.hist.includes(p))]); if (K.t >= 3) R.push(['앞선 병과 숙련', K.pr.some(p => (t.mast[p] || 0) >= trNeed(p))]); if (K.hard && K.t >= 3) R.push([`적병 ${K.t * 15 - 15}명 격파 (${t.kills || 0})`, (t.kills || 0) >= K.t * 15 - 15]);
  const seal = K.t >= 5 ? 1 : 0; if (seal) R.push([`승급패 1개 (${G.use.seal || 0})`, (G.use.seal || 0) >= 1]); const cost = Math.round(TRCOST[K.t] * (own ? 1 : 1.5) * (K.hard ? 1.4 : 1)); R.push([`금 ${cost.toLocaleString()}`, G.gold >= cost]); return { R, cost, seal };
}
function troopOpt(c, k) { if (k === c.tr.id) return { ok: 0, cur: 1, R: [], cost: 0 }; if (c.tr.hist.includes(k)) return { ok: 1, seen: 1, R: [['이미 거친 병과라 무료', 1]], cost: 0, seal: 0 }; const q = troopReq(c, k); return { ...q, ok: q.R.every(r => r[1]) ? 1 : 0 }; }
function promoteTroop(c, k) { const o = troopOpt(c, k); if (!o.ok) return 0; G.gold -= o.cost; if (o.seal) G.use.seal -= o.seal; c.tr.id = k; if (!c.tr.hist.includes(k)) c.tr.hist.push(k); return 1; }
const canUpG = c => Object.keys(CL).some(k => (c.cl === 'returnee' ? CL[k].t === 1 : CL[k].pr.includes(c.cl)) && !c.hist.includes(k) && classOpt(c, k).ok), canUpT = c => Object.keys(TR).some(k => TR[k].pr.includes(c.tr.id) && !c.tr.hist.includes(k) && troopOpt(c, k).ok), canUp = c => canUpG(c) || canUpT(c);
/* 이 병과에서 갈 수 있는 최종 병과들 */
const finals = (tbl, k) => { const o = new Set(), f = q => { const n = Object.keys(tbl).filter(x => tbl[x].pr.includes(q) && tbl[x].t < 6); n.length ? n.forEach(f) : o.add(q); }; f(k); return [...o].map(x => tbl[x].n); };
/* 경험치 */
/* 다음 레벨까지 필요한 양: Lv.5부터 조금씩 늘어난다 */
const xpNeed = lv => 100 + Math.max(0, lv - 4) * 6;
/* 이 싸움에서 실제로 쌓이는 배율. 화면의 숫자, 예상 창, 적립이 모두 이것 하나를 쓴다
   기준은 전장 레벨이되 이야기보다 한 레벨 넘게 앞서지 않는다. 앞서더라도 다섯 레벨까지는 레벨마다 5%씩만 줄고, 그보다 더 앞서면 10%씩 준다. 아무리 앞서도 1/4은 받는다 */
const xpBase = () => { const r = (G.round - 1) * 30, S = B.S; return r + (S.tower ? Math.min(S.lv, chapLv() + (G.node === 'END' ? 99 : 3)) : Math.min(S.lv, chapLv() + 1)); };
const xpGap = (lv, base = xpBase()) => { const g = base - lv; return (B && B.S.quest && !B.S.comp ? Errand.xp() * (B.S.ch ? 1.5 : 1) : B && B.S.cw > 1 ? 1 / B.S.cw : 1) * (g > 0 ? 1 + Math.min(g, 8) * .25 : Math.max(.25, 1 + Math.max(g, -5) * .05 + Math.min(0, g + 5) * .1)); };
/* 주인공이 받는 경험치의 덤. v37 에서 1.6 → 1.4 */ let xpMe = c => c.id === G.me ? 1.4 : 1;
function gainExp(c, n) { let up = 0; c.exp += Math.round(n); while (c.exp >= xpNeed(c.lv) && c.lv < 99) { c.exp -= xpNeed(c.lv); c.lv++; c.pt += 3; up++; } if (c.lv >= 99) c.exp = 0; if (up) autoAlloc(c); c.fresh = up ? learnLine(c) : []; return up; }
function gainTroopExp(c, n) { const t = c.tr; let up = 0; t.exp += Math.round(n); while (t.exp >= xpNeed(t.lv) && t.lv < 99) { t.exp -= xpNeed(t.lv); t.lv++; up++; } return up; }
