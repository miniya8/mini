/* learn.js — 레벨이 오르며 익히는 무예, 애병의 결, 이름난 부장
   learnLine: 계열 무예(js/data/skills3.js 의 LINESK)를 지금 단계와 레벨에 맞춰 익힌다. 빈 칸이 있으면 바로 끼운다
   Arm.mul: 애병의 결(js/data/arms.js 의 WPK)이 피해에 주는 배율. 아군과 적이 똑같이 쓴다
   Aide: 이름 없는 적 부대 몇을 그 나라의 장수가 이끈다. 능력치는 그대로이고 모습·고유기·대사만 달라진다 */
'use strict';
function learnLine(c) { const nw = lineSk(c.cl, c.lv).filter(k => !c.known.includes(k)); for (const k of nw) { c.known.push(k); if (c.sk.length < 8) c.sk.push(k); } return nw; }
/* 레벨이 a 에서 b 로 오르며 새로 얻은 것: 주인공 무공 + 고유기 + 계열 무예 */
const freshSk = (id, a, b, line) => [...ownNew(id, a, b), ...sigSk(id, b).filter(k => !sigSk(id, a).includes(k)), ...line];
const newSk = (id, a, b) => { const c = G.chars[id], o = lineSk(c.cl, a); return freshSk(id, a, b, lineSk(c.cl, b).filter(k => !o.includes(k))); };
/* 전투에 나선 부대의 기술 목록 */
const kitOf = (id, c) => [...ownSk(id, c.lv), ...sigSk(id, c.lv), ...c.sk];
const Arm = {
  mul(a, d, sk, mag) {
    let m = 1; const p = armPk(a), q = armPk(d); if (sk.desp) m *= 1 + .4 * (1 - a.hp / a.mhp);
    if (p === 'reap' && d.n > 0) m *= 1.07; else if (p === 'pierce' && (d.buffs.defUp || d.buffs.ward || ter(d.x, d.y).d >= 10)) m *= 1.09; else if (p === 'heavy' && d.hp > d.mhp * .5) m *= 1.07; else if (p === 'hunt' && d.hp <= d.mhp * .5) m *= 1.09; else if (p === 'sage' && mag) m *= 1.07; else if (p === 'duel' && (d.boss || d.id && !d.mon)) m *= 1.07; else if (p === 'far' && dist(a, d) >= 2) m *= 1.06;
    if (q === 'guard') m *= .95; if (B.units.some(u => u !== a && u.hp > 0 && u.side === a.side && armPk(u) === 'lead' && dist(u, a) <= 2)) m *= 1.04; return m;
  },
  hit: (a, d) => (armPk(a) === 'swift' ? 5 : 0) - (armPk(d) === 'swift' ? 5 : 0), crit: a => armPk(a) === 'keen' ? 7 : 0, heal: a => armPk(a) === 'mercy' ? 1.1 : 1
};
const Aide = {
  pool: null, of(fac) { if (!Aide.pool) { Aide.pool = {}; for (const id of COMMON) { const f = CH[id].fac || KOF[CH[id].role]; if (f) (Aide.pool[f] = Aide.pool[f] || []).push(id); } } return Aide.pool[fac] || []; },
  /* 한 전장에 많아야 셋. 병종이 같은 부대를 맡고, 이미 나온 사람이나 우리 편은 빼놓는다 */
  set() {
    const S = B.S; if (S.tower && S.lv < 4 || S.lv < 4 || S.trial) return; const R = mulberry((S.id || '').length * 71 + S.lv * 13 + (G.stat.battle || 0) * 7), here = new Set(B.units.map(u => u.id).filter(Boolean)), n = [0, 0];
    for (const u of [...B.units].sort(() => R() - .5)) { const s = u.side ? 1 : 0; if (u.id || u.hero || u.mon || u.big || u.boss || u.decoy || n[s] >= (s ? 3 : 2)) continue; const L = Aide.of(u.fac).filter(i => !here.has(i) && !G.chars[i] && !(G.away && G.away[i]) && CL[CH[i].cl].k === u.k); if (!L.length || R() < .35) continue; const id = L[R() * L.length | 0]; here.add(id); n[s]++; u.id = id; u.name = CH[id].n; u.aide = 1; u.sk = [...u.sk.filter(k => !SK[k].line).slice(-6), ...sigSk(id, u.lv)]; }
  }
};
/* 기운의 색이 따로 없는 장수는 제 갑옷의 장식색을 쓴다 */
addEventListener('load', () => { for (const id in ARM_) if (!AURA[id] && LOOK[id]) AURA[id] = LOOK[id].aura || (LOOK[id].arm ? lt(LOOK[id].arm.c2 || LOOK[id].arm.c, .12) : '#ffe08a'); const s0 = startBattle; startBattle = (S, p, r, q) => { s0(S, p, r, q); if (!r) { Aide.set(); if (UI.hud) UI.hud(); } }; });
