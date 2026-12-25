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
/* 장수별 손질: 같은 병종의 다른 장수들과 견주어(다섯 전장 모의 전투) 활약이 튀는 이만 주는 피해를 조금 고친다. 적으로 나와도 같다 */
const ADJ = {}; for (const [m, L] of [[0.92, "jutae gyebaek iseonggye isabu suro"], [0.95, "gongmyeong gwakga yeongae seohui gangyu gahu jumong gwanggaeto gimchunchu ganggamchan"], [1.07, "gwanpyeong hahuyeon gwakhoe jingung madeung jeonpung anhak gwanchang munmu muryeok jangyeongsil hanyeoul gimsimin hwangjin nadaeyong nami wiyeon maryang wangpyeong hwangwolyeong sunuk bangdeok manchong yukson sogyo noryuk wonso wideok ureuk yunchorong gangnoeul"], [1.12, "ugeum munbing jangchunhwa igak jangsu_k seodanbi baekseolhwa hyeonjo sangba jangpo mijuk join baekgu daejini"]]) for (const id of L.split(' ')) ADJ[id] = m;
const Arm = {
  /* 애병은 세 단계로 자란다. 아군은 함께 싸운 횟수(c.wx), 적과 우군은 레벨을 따른다 */
  NEED: [0, 40, 130], MULT: [1, 1.35, 1.75], NAME: ['', '길든', '깨어난'], st: c => { const x = c && c.wx || 0; return x >= Arm.NEED[2] ? 2 : x >= Arm.NEED[1] ? 1 : 0; }, of: u => !u.id || u.mon ? 0 : u.hero && G.chars[u.id] ? Arm.st(G.chars[u.id]) : u.lv >= 28 ? 2 : u.lv >= 15 ? 1 : 0, k: u => Arm.MULT[Arm.of(u)],
  mul(a, d, sk, mag) {
    let m = ADJ[a.id] || 1; const p = armPk(a), q = armPk(d), k = p ? Arm.k(a) : 1; if (sk.desp) m *= 1 + .4 * (1 - a.hp / a.mhp);
    if (p === 'reap' && d.n > 0) m *= 1 + .07 * k; else if (p === 'pierce' && (d.buffs.defUp || d.buffs.ward || ter(d.x, d.y).d >= 10)) m *= 1 + .09 * k; else if (p === 'heavy' && d.hp > d.mhp * .5) m *= 1 + .07 * k; else if (p === 'hunt' && d.hp <= d.mhp * .5) m *= 1 + .09 * k; else if (p === 'sage' && mag) m *= 1 + .07 * k; else if (p === 'duel' && (d.boss || d.id && !d.mon)) m *= 1 + .07 * k; else if (p === 'far' && dist(a, d) >= 2) m *= 1 + .06 * k;
    if (q === 'guard') m *= 1 - .05 * Arm.k(d); { let b = 0; for (const u of B.units) if (u !== a && u.hp > 0 && u.side === a.side && armPk(u) === 'lead' && dist(u, a) <= 2) b = Math.max(b, Arm.k(u)); if (b) m *= 1 + .04 * b; } return m;
  },
  hit: (a, d) => (armPk(a) === 'swift' ? 5 * Arm.k(a) : 0) - (armPk(d) === 'swift' ? 5 * Arm.k(d) : 0), crit: a => armPk(a) === 'keen' ? 7 * Arm.k(a) : 0, heal: a => armPk(a) === 'mercy' ? 1 + .1 * Arm.k(a) : 1,
  /* 전투가 끝나면: 함께 나선 것 3, 쓰러뜨린 부대마다 1(많아야 5). 단계가 오르면 이름을 돌려준다 */
  grow(id, n) { const c = G.chars[id]; if (!c || !ARM_[id]) return 0; const a = Arm.st(c); c.wx = (c.wx || 0) + n; const b = Arm.st(c); return b > a ? b : 0; }
};
const Aide = {
  pool: null, of(fac) { if (!Aide.pool) { Aide.pool = {}; for (const id of COMMON) { const f = CH[id].fac || KOF[CH[id].role]; if (f) (Aide.pool[f] = Aide.pool[f] || []).push(id); } } return Aide.pool[fac] || []; },
  /* 한 전장에 많아야 셋. 병종이 같은 부대를 맡고, 이미 나온 사람이나 우리 편은 빼놓는다 */
  set() {
    const S = B.S; if (S.tower && S.lv < 4 || S.lv < 4 || S.trial) return; const R = mulberry((S.id || '').length * 71 + S.lv * 13 + (G.stat.battle || 0) * 7), here = new Set(B.units.map(u => u.id).filter(Boolean)), n = [0, 0];
    for (const u of [...B.units].sort(() => R() - .5)) { const s = u.side ? 1 : 0; if (u.id || u.hero || u.mon || u.big || u.boss || u.decoy || n[s] >= (s ? 3 : 2)) continue; const L = Aide.of(u.fac).filter(i => !here.has(i) && !G.chars[i] && !(G.away && G.away[i]) && CL[CH[i].cl].k === u.k); if (!L.length || R() < .35) continue; const id = L[R() * L.length | 0]; here.add(id); n[s]++; u.id = id; u.name = CH[id].n; u.aide = 1; u.sk = [...u.sk.filter(k => !SK[k].fam).slice(-6), ...sigSk(id, u.lv)]; }
  }
};
/* 기운의 색이 따로 없는 장수는 제 갑옷의 장식색을 쓴다 */
addEventListener('load', () => { for (const id in ARM_) if (!AURA[id] && LOOK[id]) AURA[id] = LOOK[id].aura || (LOOK[id].arm ? lt(LOOK[id].arm.c2 || LOOK[id].arm.c, .12) : '#ffe08a'); const s0 = startBattle; startBattle = (S, p, r, q) => { s0(S, p, r, q); if (!r) { Aide.set(); if (UI.hud) UI.hud(); } }; });
