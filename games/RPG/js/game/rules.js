/* rules.js — 전투 규칙: 이동 범위, 피해, 명중, 스킬 범위 */
'use strict';
/* ---------- 이동 ---------- */
const mvOf = u => Math.max(1, u.st.mov + (u.buffs.spd ? 2 : 0) - (u.buffs.slow ? 2 : 0) - (typeof Stance !== 'undefined' && Stance.of(u) === 'wall' ? 1 : 0)) * (u.buffs.root ? 0 : 1);
function reach(u, mv = mvOf(u)) {
  const mt = KIND[u.k].mt, best = { [u.x + ',' + u.y]: { c: 0, x: u.x, y: u.y } }, q = [best[u.x + ',' + u.y]], zoc = {}; if (!has(u, 'terrain') && u.k !== 'thief') for (const f of foes(u)) for (const [a, b] of D4) zoc[(f.x + a) + ',' + (f.y + b)] = 1;
  while (q.length) { q.sort((a, b) => a.c - b.c); const n = q.shift(); if (n.done) continue; n.done = 1; if (zoc[n.x + ',' + n.y] && n.c > 0) continue; for (const [a, b] of D4) { const x = n.x + a, y = n.y + b, t = ter(x, y); if (!t) continue; let m = t.mv[mt]; if (m >= 99) continue; if (has(u, 'terrain')) m = 1; const c = n.c + m; if (c > mv) continue; const o = unitAt(x, y); if (o && o.side !== u.side && !o.buffs.stealth) continue; const k = x + ',' + y; if (!best[k] || best[k].c > c) { best[k] = { c, x, y, from: n }; q.push(best[k]); } } }
  for (const k in best) { const o = unitAt(best[k].x, best[k].y); if (o && o !== u) best[k].block = 1; } return best;
}
const pathTo = (R, x, y) => { const p = []; let n = R[x + ',' + y]; while (n && n.from) { p.unshift([n.x, n.y]); n = n.from; } return p; };
/* ---------- 피해 공식 ---------- */
const isMag = u => ['mage', 'dance'].includes(u.k) && u.st.int > u.st.atk;
const kindTri = (a, d) => KIND[a].beats.includes(d) ? 1 : KIND[d].beats.includes(a) ? -1 : 0;
/* 상성: 장수끼리 절반 + 병사끼리 절반 → -1 ~ 1 */
const tri = (a, d) => clamp((kindTri(a.k, d.k) + (a.n > 0 && d.n > 0 ? kindTri(TR[a.tr].k, TR[d.tr].k) : 0) + (has(a, 'anticav') && (d.k === 'cav' || TR[d.tr].k === 'cav') ? 1 : 0)) / 2, -1, 1);
/* 병사가 줄면 공격력도 준다 */
/* who: 'g' 장수만, 't' 병사만 손이 닿을 때. 닿는 쪽의 힘만 실린다 */
const troopMul = (u, who) => { const r = u.n / u.nm; if (who === 'g') return has(u, 'drillmaster') ? .76 : .62; /* 병사만 닿을 때: 활·술법·포 병사는 그 거리가 제자리라 힘이 더 실린다 */ if (who === 't') return (has(u, 'drillmaster') ? .52 : TRUP.solo) * (['bow', 'mage', 'siege', 'dance'].includes((TR[u.tr] || {}).k) ? 1.24 : 1) * r * (1 + (u.ta - 1) * r); /* 기술은 장수의 것이라 병사가 보태는 몫이 작다 */ if (who === 's') return (has(u, 'drillmaster') ? .7 + .3 * r : .52 + .48 * r) * (1 + (u.ta - 1) * r); return (has(u, 'drillmaster') ? .7 + .44 * r : .52 + TRUP.both * r) * (1 + (u.ta - 1) * r); };
/* 피해 v 를 병사(k명)와 장수(g)로 나눈다. 병사가 많을수록 장수를 더 많이 감싼다 */
function split(u, v, roll, arc = 0) { if (roll) v = Path.absorb(u, v); const s = u.n > 0 ? (BAL.share0 + BAL.share1 * u.n / u.nm) * (1 - arc) : 0; let k = v * s / u.th; if (roll) k = Math.floor(k) + (Math.random() < k % 1 ? 1 : 0); const g = k >= u.n ? Math.max(v * (1 - s), v - u.n * u.th) : v * (1 - s); return { k: Math.min(k, u.n), g: Math.max(1, Math.round(g)) }; }
function elMul(sk, x, y) { const t = tch(x, y), T_ = TER[t] || {}; let m = 1; if (sk.el === 'fire') m *= (T_.flam ? 1.45 : 1) * (B.wx === 'wind' ? 1.15 : B.wx === 'snow' ? .75 : B.wx === 'rain' ? .75 : 1); if (sk.el === 'thunder') m *= B.wx === 'rain' ? 1.5 : 1; if (sk.el === 'water') m *= B.wx === 'rain' ? 1.2 : 1; if (sk.el === 'wind') m *= B.wx === 'wind' ? 1.4 : 1; return m; }
const cmdOf = u => u.side ? 2 + (u.lv > 20) : 4 + (CL[u.cl].t >= 4);
const inCmd = u => !(!u.side && !u.ally && (B.auto && !B.man || cmdOf_(u))) && B.units.some(c => c !== u && c.hp > 0 && c.side === u.side && (c.id === G.me || (c.side && c.boss)) && dist(c, u) <= cmdOf(c));
const nearWet = u => [[0, 0], ...D4].some(([x, y]) => (ter(u.x + x, u.y + y) || {}).wet);
/* 활·계략·포 부대가 바로 앞의 적을 되받아 쏠 때: 원래 무기를 쓰되 힘이 덜 실린다. 장수 65% + 병사 35% */
/* ───── 장수와 병사의 사거리는 따로다 ─────
   장수는 병과의 사거리(u.st.rng), 병사는 병사 병과의 사거리(trRng). 둘 가운데 하나라도 닿으면 공격할 수 있고, 닿는 쪽만 싸운다
   기술은 장수의 것이므로 장수의 사거리만 따른다. 마물 무리는 우두머리와 같다 */
const TRNG = { bow: [0, 2, 2, 3, 4, 4], mage: [0, 2, 2, 2, 3, 3], dance: [0, 2, 2, 2, 2, 2], siege: [0, 2, 2, 3, 3, 4] };
const trRngOf = id => { const t = TR[id]; return [1, TRNG[t.k] ? TRNG[t.k][t.t] : 1]; }, trRng = u => u.mon ? u.st.rng : menArch(u) ? [1, Math.min(2, u.st.rng[1])] /* 활 든 기마·유격 병사 */ : trRngOf(u.tr);
/* 지력으로 때리는 공격과 기술에 곱하는 값: 이야기 초반(Lv.9 앞), 그 뒤, 여러 칸에 닿는 기술에 한 번 더, 책략을 쓰지 않는 평범한 공격에 한 번 더 */
const MAGP = { early: .87, late: .8, wide: .92, basic: .84 };
const hitG = (u, d) => d >= u.st.rng[0] && d <= u.st.rng[1], hitT = (u, d, n = u.n) => { if (!(n > 0)) return false; const r = trRng(u); return d >= r[0] && d <= r[1]; };
/* 이 거리에서 누가 닿나: 'b' 둘 다, 'g' 장수만, 't' 병사만. 아무도 닿지 않는 거리는 따지지 않는다('b') */
const whoHits = (u, d, n = u.n) => { if (!(n > 0)) return 'b'; const g = hitG(u, d), t = hitT(u, d, n); return g === t ? 'b' : g ? 'g' : 't'; };
/* 장수와 병사를 합친 사거리 [가장 가까운 칸, 가장 먼 칸] */
const atkRng = u => { if (!(u.n > 0)) return u.st.rng; const r = trRng(u); return [Math.min(r[0], u.st.rng[0]), Math.max(r[1], u.st.rng[1])]; }, maxR = u => atkRng(u)[1], minR = u => atkRng(u)[0];
/* 곡사: 활 든 병사들의 화살은 앞줄 병사의 머리 위로 넘어가 장수에게 꽂힌다. 병사가 대신 맞아 주는 몫이 그만큼 준다(멀리서 ARC.far, 바로 앞에서 ARC.near)
   장수도 함께 쏘거나 칠 때는 병사들이 낸 힘의 몫만큼만. 기술은 장수의 것이라 해당하지 않는다. 적의 활 병사도 같다 */
const ARC = { far: .45, near: .2 }, bowMenOf = u => u.n > 0 && !u.mon && !!TR[u.tr] && (TR[u.tr].k === 'bow' || menArch(u)), arcOf = (a, d, sk = {}, who = whoHits(a, dist(a, d))) => sk.tp || who === 'g' || !bowMenOf(a) ? 0 : (dist(a, d) > 1 ? ARC.far : ARC.near) * (who === 't' ? 1 : clamp(1 - troopMul(a, 'g') / troopMul(a), 0, 1));
const partMul = (u, d) => { const w = whoHits(u, d); return w === 'b' ? 1 : troopMul(u, w) / troopMul(u); };
const FAR_K = ['bow', 'mage', 'siege'], pointBlank = u => (FAR_K.includes(u.k) ? .65 : 0) + (u.n > 0 && FAR_K.includes(TR[u.tr].k) ? .35 : 0);
/* 장수가 병사들 사이를 지나며 싸운다. SWEEP = 한 번에 휩쓰는 병사의 몫, CHIP = 그 사이 병사들에게 베이는 정도
   기병은 꿰뚫고 지나가 가장 많이 쓰러뜨리고, 경보는 뛰어넘어 가장 적게 다친다. 활은 머리 위로 넘어간다 */
const SWEEP = { cav: .11, spear: .09, foot: .08, siege: .09, dance: .07, mage: .06, thief: .03, bow: .02 }, CHIP = { cav: .13, foot: .155, spear: .105, dance: .1, thief: .055 };
const sweepOf = (a, d, n = d.n) => n > 0 ? Math.min(n, SWEEP[a.k] * TRUP.sweep * d.nm * (.35 + .65 * n / d.nm) * (dist(a, d) > 1 ? .5 : 1)) : 0;
const chipOf = (a, d, n = d.n) => n > 0 && dist(a, d) === 1 && CHIP[a.k] && !a.mon ? Math.min(a.mhp * .085, dmg(d, a, {}, { counter: 1 }) * CHIP[a.k] * n / d.nm) : 0;
/* 이번 차례를 시작한 자리(q0)에서 얼마나 움직였나. 기술은 이 거리로 「움직이지 않고」「달려와서」를 가린다 */
const ranOf = u => u.q0 ? Math.abs(u.x - u.q0[0]) + Math.abs(u.y - u.q0[1]) : 0;
function dmg(a, d, sk = {}, o = {}) {
  if (o.ran === undefined && sk.tp && sk.tp !== 'atk') o = { ...o, ran: ranOf(a) };
  const mag = sk.tp === 'mag' || ((!sk.tp || sk.own || sk.sig) && isMag(a)), t = ter(d.x, d.y), hs = !sk.tp && menArch(a) && dist(a, d) > 1 ? .8 : 1; /* 달리며 쏘는 화살은 가볍다 */ const ip = sk.tp === 'mag' && !isMag(a) ? Math.max(a.st.int, a.st.atk * .92) : a.st.int; /* 무력으로 싸우는 병과가 계략을 쓰면 무력도 실린다 */ let v = mag ? ip * 1.45 - mdfV(d) : Math.max(a.st.atk, a.st.int * .8) * 1.5 - d.st.def * .95; if (has(a, 'pierce')) v += d.st.def * .16; if (a.k === 'thief' && !mag) v += a.st.agi * .35; /* 경보: 날랜 만큼 급소를 깊이 찌른다 */ v += Path.pen(a, d); v = Math.max(v, (mag ? ip : a.st.atk) * .18);
  v *= sk.mul === undefined ? 1 : sk.mul; v *= 1 + tri(a, d) * .3; if (!mag && has(a, 'power')) v *= 1.16; if (mag && has(a, 'trick')) v *= 1.2; if (sk.el) v *= elMul(sk, d.x, d.y); if (sk.run) v *= 1 + sk.run * (o.ran || 0); if (has(a, 'charger')) v *= 1 + .03 * (o.ran || 0); if (sk.exec) v *= 1 + (1 - d.hp / d.mhp); if ((mag || dist(a, d) > 1) && has(d, 'shieldwall')) v *= .78; { const q = o.n0 === undefined ? a : { ...a, n: Math.max(a.n, o.n0) }; v *= troopMul(q, sk.tp ? 's' : whoHits(a, o.d0 ?? dist(a, d), q.n)); } v *= hs; if (a.extra) v *= .75; if (a.n > 0 && d.n <= 0) v *= 1.16; if (o.counter && dist(a, d) === 1) v *= 1 - .28 * pointBlank(a); if (sk.duel) v *= clamp(1 + (a.st.atk - d.st.atk) / 160, .8, 1.7);
  v *= 1 - Tac.def(a, d, t, mag) / 100; v *= Tac.kind(a, d, sk, o, mag) * Path.mul(a, d, sk, o, mag); if (sk.mul) v *= tierPow(a); if (a.buffs.atkUp) v *= 1.3; if (a.buffs.atkDn) v *= .75; if (d.buffs.defUp) v *= .74; if (d.buffs.defDn) v *= 1.28; if (d.buffs.ward) v *= .7; if (d.buffs.mark) v *= 1.2; if (mag && a.buffs.dull) v *= .75;
  /* 인물 특기 */ if (has(a, 'conquer')) v *= 1 + Math.min(.3, (a.kills || 0) * .06); if (has(a, 'laststand')) v *= 1 + .35 * (1 - a.hp / a.mhp); if (has(d, 'fortress') && t.d >= 10) v *= .8; if (has(a, 'salsu') && nearWet(d)) v *= 1.25; if (has(a, 'hwarang') && d.lv > a.lv) v *= 1.18; if (has(a, 'unite')) v *= 1 + .04 * Math.min(6, B.units.filter(m => m !== a && m.hp > 0 && m.side === a.side && dist(m, a) <= 2).length); if (has(a, 'tide') && nearWet(a)) v *= 1.15; if (has(d, 'tide') && nearWet(d)) v *= .9; if (has(d, 'devotion') && B.units.some(m => m !== d && m.hp > 0 && m.side === d.side && (m.id === G.me || m.boss) && dist(m, d) <= 2)) v *= .82; if (a.buffs.stealth) v *= 1.6; if (has(d, 'tough')) v *= .9; if (has(a, 'ruler')) v *= 1.12; if (has(d, 'ruler')) v *= .88;
  for (const m of B.units) { if (m.hp <= 0) continue; if (m !== a && m.side === a.side && has(m, 'leader') && dist(m, a) === 1) v *= 1.1; if (m !== d && m.side === d.side && has(m, 'cover') && dist(m, d) === 1) v *= .85; }
  const F = G.form; if (!a.side) { if (F === 'fish' && !mag) v *= 1.08; if (F === 'crane' && (mag || a.st.rng[1] > 1)) v *= 1.12; const bd = G.bond[a.id] || 0; if (bd && mates(a).some(m => m.id === G.me && m !== a && dist(m, a) <= 2)) v *= 1 + Math.min(bd, 10) * (G.me === 'semini' ? .02 : .013); } else { if (F === 'round') v *= .92; if (F === 'bagua' && mag) v *= .85; }
  /* 주인공 특기 */ if (!a.side && a.id === G.me) { if (G.me === 'honggu' && (mag || dist(a, d) > 1)) v *= 1.06; if (G.me === 'hadori' && !mag) v *= LEADP.hadori[0]; } if (!d.side && d.id === G.me && G.me === 'hadori') v *= LEADP.hadori[1];
  /* 지휘 범위: 주인공 4칸 안의 아군은 공격 +14%, 피해 -12%(LEADP.cmd). 자동 전투와 위임 중에는 붙지 않는다 (적은 이름난 대장 곁에서) */ if (inCmd(a)) v *= a.side ? 1.08 : LEADP.cmd[0]; if (inCmd(d)) v *= d.side ? .94 : LEADP.cmd[1];
  if (mag) v *= (B.S.lv < 9 ? MAGP.early : MAGP.late) * (sk.ar || sk.line || sk.chain ? MAGP.wide : sk.tp ? 1 : MAGP.basic); if (a.side && !d.side) v *= clamp(1 - (B.S.lv - 12) * BAL.soft, BAL.softMin, 1);
  v *= Arm.mul(a, d, sk, mag);
  if (o.counter) v *= has(a, 'counter') ? 1.04 : .8; if (o.assist) v *= .45; if (o.soft) v *= o.soft; v = skSoft(a, d, sk, v); return Math.max(1, v);
}
/* ───── 범위 기술 ─────
   여럿에게 닿을수록 힘이 나뉜다. 그래도 합치면 많이 맞힐수록 이득이다(하나 1, 둘 1.86, 셋 2.52, 다섯 3.5배)
   n 닿은 수에 따른 한 부대의 몫, edge 두 칸 떨어진 가장자리, again 같은 차례에 다른 범위 기술을 이미 맞아 흩어진 부대가 받는 몫. 아군과 적이 같다 */
const WIDE = { n: [1, 1, .93, .84, .76, .7, .65], edge: .85, again: [1, .78, .62, .5] }, isWide = sk => !!(sk && sk.mul && !sk.uni && (sk.tp === 'mag' || sk.tp === 'aoe') && ((sk.ar || 0) > 0 || sk.line || sk.chain));
const phNo = () => B.turn * 2 + (B.side ? 1 : 0), scatN = d => d.wh && d.wh[0] === phNo() ? d.wh[1] : 0, scatter = d => { d.wh = [phNo(), scatN(d) + 1]; };
const wideMul = (d, sk, x, y, n) => !isWide(sk) ? 1 : WIDE.n[Math.min(6, sk.chain ? 1 : n)] * (!sk.line && Math.abs(d.x - x) + Math.abs(d.y - y) >= 2 ? WIDE.edge : 1) * WIDE.again[Math.min(3, scatN(d))];
function hitP(a, d, sk = {}) { if (sk.tp === 'mag') return 97; let h = 96 + (a.st.agi - d.st.agi) * .35 - ter(d.x, d.y).av * (d.k === 'thief' ? 1.5 : 1) + (ter(a.x, a.y).high && dist(a, d) > 1 ? 8 : 0) - (has(d, 'evade') ? 15 : 0) - (!d.side && G.form === 'bagua' ? 10 : 0) - (B.wx === 'rain' && a.k === 'bow' ? 12 : 0) - (B.wx === 'snow' ? 4 : 0) - (B.wx === 'fog' && dist(a, d) > 1 ? 10 : 0); h += Path.hit(a) - Path.eva(d) + Arm.hit(a, d); if (d.buffs.stun) h = 100; return clamp(h, 35, 100); }
function critP(a, d, sk = {}) { return clamp(5 + (a.k === 'thief' && Tac.flank(a, d) ? 10 : 0) + (a.st.luk - d.st.luk * .4) * .35 + (has(a, 'crit') ? 15 : 0) + (sk.crit || 0) + (a.buffs.stealth ? 25 : 0) + (a.buffs.focus ? 25 : 0) + Path.crit(a) + Arm.crit(a), 1, 75); }
const inRng = (u, d, r) => r ? d >= r[0] && d <= r[1] : hitG(u, d) || hitT(u, d);
const skRng = (u, s) => s.rng || (s.tp === 'atk' ? u.st.rng : [1, 1]);
const mpOf = (u, s) => Math.ceil(s.mp * (u.id === G.me && G.me === 'hadori' ? 1.1 : 1) * (has(u, 'save') ? .7 : 1));
/* 턴마다 돌아오는 책략: 1 + 최대 책략의 2% + 특성(기 순환 3) + 지력 몫. 지력 몫은 √(지력 - (40 + 레벨×4))×.2, 많아야 4
   다 더해도 가장 싼 스킬 값의 CAP(40%)을 넘지 않는다. 기운·자비의 덕 같은 도움(bonus)까지 더하면 TOP(65%)까지. 그래서 스킬을 쓰면 책략은 반드시 준다 */
const MPR = { K: .2, FROM: 40, LV: 4, MAX: 4, CAP: .4, TOP: .65 }, mpLow = u => { const C = u.sk.filter(k => SK[k] && SK[k].mp > 0).map(k => mpOf(u, SK[k])); return C.length ? Math.min(...C) : 99; };
const mpReg = u => { const top = Math.max(2, Math.floor(mpLow(u) * MPR.CAP)), base = Math.min(top, 1 + Math.round(u.mmp * .02) + (has(u, 'mpr') ? 3 : 0) + (!u.side && G.form === 'star' ? 2 : 0)), int = Math.max(0, Math.min(MPR.MAX, Math.round(MPR.K * Math.sqrt(Math.max(0, u.st.int - MPR.FROM - MPR.LV * u.lv))), top - base)); return { base, int, all: base + int }; };
const mpTurn = (u, bonus = 0) => { const a = mpReg(u).all; return bonus ? Math.max(a, Math.min(a + bonus, Math.floor(mpLow(u) * MPR.TOP))) : a; };
const canCounter = (a, d, sk) => !(sk && sk.noc) && !d.buffs.stun && !d.buffs.conf && inRng(d, dist(a, d)) && !a.buffs.stealth;
const needOk = (sk, x, y) => { if (sk.el === 'fire' && B.wx === 'rain' && !sk.own && !sk.allwx) return 0; if (!sk.need) return 1; const w = sk.need === 'wet' ? k => TER[k] && TER[k].wet : k => k === 'm'; if (w(tch(x, y))) return 1; return D4.some(([a, b]) => tch(x + a, y + b) && w(tch(x + a, y + b))); };
function areaOf(u, sk, x, y) { const o = []; if (sk.line && sk.tp === 'aoe') { const dx = Math.sign(x - u.x), dy = dx ? 0 : Math.sign(y - u.y); for (let i = 1; i <= sk.line; i++) o.push([u.x + dx * i, u.y + dy * i]); return o.filter(([a, b]) => ter(a, b)); } const r = sk.ar || 0; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.abs(a) + Math.abs(b) <= r && ter(x + a, y + b)) o.push([x + a, y + b]); return o; }
const friendly = sk => sk.tp === 'heal' || (sk.tp === 'buff' && !sk.foe);
function targetsIn(u, sk, x, y) { return areaOf(u, sk, x, y).map(([a, b]) => unitAt(a, b)).filter(v => v && (friendly(sk) ? v.side === u.side : v.side !== u.side) && !(v.buffs.stealth && v.side !== u.side)); }
function castTiles(u, sk, x0 = u.x, y0 = u.y) { const r = skRng(u, sk), o = []; for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) { const d = Math.abs(x - x0) + Math.abs(y - y0); if (d < r[0] || d > r[1]) continue; if (sk.line && sk.tp === 'aoe' && x !== x0 && y !== y0) continue; if (!sk.tp || sk.tp === 'atk') { } o.push([x, y]); } return o; }

