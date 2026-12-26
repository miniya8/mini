/* units.js — 전투 유닛 만들기(장수 + 병사), 외형 결정 */
'use strict';
const cv = $('#cv'), cx = cv.getContext('2d'); let DPR = 1, VW = 0, VH = 0;
function resize() { DPR = Math.min(window.devicePixelRatio || 1, 2.5); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; if (B) { fitCam(); } }
let B = null; // 전투 상태
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const ter = (x, y) => TER[(B.map[y] || '')[x]], tch = (x, y) => (B.map[y] || '')[x], unitAt = (x, y) => B.units.find(u => u.hp > 0 && u.x === x && u.y === y);
const has = (u, p) => u.ps.includes(p), foes = u => B.units.filter(v => v.hp > 0 && v.side !== u.side), mates = u => B.units.filter(v => v.hp > 0 && v.side === u.side);
/* n = 살아 있는 병사 수(= 병력), nm = 정원, th = 병사 1명의 맷집, ta = 병사 공격 배율, tr = 병사 병과 */
function mkUnit(o) { const s = o.st; return { uid: B.uid++, buffs: {}, acted: 0, moved: 0, extra: 0, assists: 0, dmg: 0, kills: 0, ...o, mhp: s.hp, hp: s.hp, mmp: s.mp, mp: s.mp, n: s.nm, nm: s.nm, th: s.th, ta: s.ta, px: o.x, py: o.y, flip: o.side === 1 }; }
function heroUnit(id, x, y) { const c = G.chars[id]; learnLine(c); const s = calc(c), k = CL[c.cl].k; return mkUnit({ id, name: CH[id].n, side: 0, cl: c.cl, tr: c.tr.id, k, lv: c.lv, tlv: c.tr.lv, st: s, x, y, ps: passives(c), sk: kitOf(id, c), hero: 1 }); }
/* 이름 있는 장수도 레벨에 맞는 단계로: 너무 이르면 앞선 병과, 늦으면 윗병과로 싸운다 */
function npcClass(id, cl, lv) { let k = cl; if (CH[id].mon) return k; if (CL[k].hero && !CH[id].boss) k = 'foot'; if (CH[id].boss && CL[k].hero) return k; while (CL[k].t > 1 && lv < FOETLV[CL[k].t] - 5) k = CL[k].pr[0]; for (;;) { const up = Object.keys(CL).filter(x => CL[x].pr.includes(k) && !CL[x].hero && CL[x].t < 6); if (!up.length || lv < FOETLV[CL[k].t + 1]) break; k = up[id.length % up.length]; } return k; }
/* 적·원군의 병사 병과: 레벨에 맞는 단계에서 고른다 */
function npcTroop(k, lv, seed, elite) { let t = 1; for (let i = 2; i <= 5; i++) if (lv >= TRLV[i] + 2) t = i; const L = Object.keys(TR).filter(x => TR[x].k === k && TR[x].t === t && (elite || !TR[x].hard)); return L[seed % L.length] || TR_BASE[k]; }
function npcUnit(e, side, S) {
  const [key0, dl, x, y, ai, nm] = e, lv = Math.max(1, S.lv + dl + (side ? (G.round - 1) * 30 + (B && B.adj || 0) : 0)), key = autoClass(key0, lv, x * 3 + y * 5), C = CH[key], cl = C ? npcClass(key, C.cl, lv) : key, K = CL[cl], hard = side ? (G.diff > 1 ? 1 + (DIFF[G.diff].st - 1) * (1 - clamp((lv - 20) / 10, 0, 1) * .35) : DIFF[G.diff].st) /* 어려움과 지옥의 덤은 후반에 조금 누그러진다 */ * BAL.all * allOf(lv) * byLv(BAL.v30, lv) * storyUp(S, S.lv) * (S.tune || 1) : 1;
  const mg = isMage(K.k), mon0 = C && C.mon, s = baseStats(C ? C.s : [104, mg ? 16 : 30, 26, mg ? 32 : 14, 24, 8], C ? C.gr : .96, cl, lv); if (C && !mon0) graded(s, key, lv); const w = 2 + lv * .75; s[mg ? 'int' : 'atk'] += Math.round(w); s.def += Math.round(lv * .55); if (C && C.eq && C.eq.w) { const b = IT[C.eq.w].b; for (const q in b) if (q !== 'mov' && q !== 'mp') s[q] += Math.round(b[q] * .6); }
  const late = side ? Math.max(0, lv - 7) : 0, gearUp = side ? clamp((lv - 2) / 12, 0, 1) * (lv > 28 ? .45 : 1) : 0; /* 아군이 장비를 갖추는 만큼 적도 단단해진다 */ for (const q of ['hp', 'atk', 'def', 'int']) s[q] = Math.round(s[q] * hard * (1 + (side ? clamp((lv - 9) / 7, 0, 1) * (lv > 30 ? .4 : 1) * (q === 'hp' ? BAL.midHp : BAL.midAtk) : 0)) * (1 + late * (q === 'hp' ? BAL.lvHp * (C && C.boss ? .6 : 1) : q === 'def' ? BAL.lvAtk * .6 : BAL.lvAtk))); s.mov = K.mov; s.rng = K.rng; s.mp = mpCap(24 + s.int * .5 + lv);
  /* 적의 기본 힘: 아군이 전직으로 강해지는 때에 맞춰 오르내린다(BAL.curve). 함께 싸우는 우군은 그 절반 */ const rp = foeCurve(lv) * (side ? 1 : .5) + (side && ['kills', 'base', 'gates', 'survive', 'protect', 'all'].includes(S.win.t) ? .22 : 0); s.hp = Math.round(s.hp * (1 + BAL.upHp * rp)); for (const q of ['atk', 'int']) s[q] = Math.round(s[q] * (1 + BAL.upAtk * rp)); s.def = Math.round(s.def * (1 + BAL.upDef * rp));
  const boss = side && C && (C.boss || S.win.id === key || dl >= 1), mon = C && C.mon, tr = npcTroop(K.k, lv, x + y * 3, boss || (C && !mon)), t = troopStats(tr, lv); Object.assign(s, t); /* 이름 없는 부대도 이끄는 이에 따라 조금씩 다르다 */ if (!mon) leadOn(s, C ? leadOf(C.s, graded(baseStats(C.s, C.gr, cl, lv), key, lv), cl, lv) : [1, 1].map((_, i) => leadLv(lv, LEAD.mob) * [1 + ((x * 7 + y * 11) % 9 - 4) * .015, 1 + ((x * 5 + y * 3) % 9 - 4) * .02][i])); if (mon) { s.nm = Math.max(4, Math.round(s.nm * C.pack)); s.th /= Math.sqrt(C.pack); } s.th *= (1 + BAL.upHp * rp) * hard * (side ? BAL.foeTroop : 1) * (1 + late * BAL.lvTr);
  const ps = C && C.ps ? [C.ps] : []; if (K.t > 1) ps.push(K.ps); ps.push(...trPs(tr)); let sk = []; const add = k => { for (const p of CL[k].pr.slice(0, 1)) add(p); for (const q of CL[k].sk) if (!sk.includes(q)) sk.push(q); }; add(cl); if (side && !boss) sk = sk.filter(q => SK[q] && !SK[q].ult); /* 오의는 적장만 쓴다 */ { const ln = lineSk(cl, lv).slice(-2); sk = [...sk.slice(-6), ...ln]; } if (C && !mon) sk.push(...sigSk(key, lv, 1)); if (HEROES.includes(key)) sk.push(...ownSk(key, lv).slice(-2)); /* 맞서 싸울 때의 주인공도 동네 무공을 쓴다 */
  s.hp *= 1 + gearUp * .34; s.th *= 1 + gearUp * .3; for (const q of ['atk', 'int', 'def']) s[q] = Math.round(s[q] * (1 + gearUp * .12)); if (boss) { s.hp = Math.round(s.hp * (C.boss ? BAL.bossHp : BAL.namedHp) * (1 + clamp((lv - 16) / 14, 0, 1) * .3)); s.th *= 1.3; } else if (side) s.hp = Math.round(s.hp * (BAL.foeHp + Math.min(.4, lv * .015)));
  /* 뒤로 갈수록 적의 몸집만 불어나 한 부대를 열 번 넘게 쳐야 하던 것을 줄이고, 그 몫은 공격으로 옮긴다(BAL.slim, BAL.bite) */ if (side) { const f = byLv(BAL.slim, lv), g = byLv(BAL.bite, lv); s.hp = Math.max(1, Math.round(s.hp * f)); s.th *= f; for (const q of ['atk', 'int']) s[q] = Math.round(s[q] * g); }
  s.mdf = Math.round(mdfOf(s.int, s.def, K.k) * (1 + gearUp * .1));
  return mkUnit({ id: C ? key : '', mon: mon ? 1 : 0, ally: side ? 0 : e[7] ? 1 : 0, role: C && !mon ? '' : roleOf(mon ? key : '', K.k), name: nm || (C ? C.n : (side ? GEN[facOf(S, key)] : GEN[e[6]] || '의용') + ' ' + K.n), side, cl, tr, k: K.k, lv, tlv: lv, st: s, x, y, ps: [...new Set(ps)], sk, ai: ai || 'a', boss: boss ? 1 : 0, big: nm ? 1 : 0, guest: side ? 0 : 1, fac: side ? e[6] || (C && C.fac) || S.fac : e[6] || S.gfac || 'shu' });
}
/* 적의 싸움 버릇: hunt 약한 부대 사냥 · snipe 멀리서 저격 · guard 자리 지킴 · mend 치유 · 그 밖은 정면 승부 */
const roleOf = (id, k) => ({ wolf: 'hunt', warhound: 'hunt', bat: 'hunt', imp: 'hunt', tigerb: 'hunt', griffin: 'hunt', golem: 'guard', treant: 'guard' }[id] || { thief: 'hunt', cav: 'hunt', bow: 'snipe', mage: 'snipe', spear: 'guard' }[k] || '');
const facOf = (S, k) => S.fac, facName = f => ({ demon: '마왕군이', yellow: '황건적이', dong: '동탁군이', wei: '위군이', shu: '촉군이', wu: '오군이', yuan: '원소군이', bandit: '약탈자들이', qun: '군웅들이', magic: '환영들이' }[f] || '적군이');
/* 난이도 조정용 숫자 모음 */
const DIFF = [
  { n: '쉬움', st: .8, iq: .5, loot: 1, gold: 1, luck: 0, d: '이야기 위주. 적이 무르고 실수도 한다' },
  { n: '보통', st: 1, iq: 1.15, loot: 1, gold: 1, luck: 0, d: '지형과 병종 특성, 적장의 큰 기술을 읽어야 이긴다' },
  { n: '어려움', st: 1.1, iq: 1.5, loot: 1.25, gold: 1.25, luck: .07, d: '전직, 장비, 계략을 모두 갖춰야 한다' },
  { n: '지옥', st: 1.21, iq: 1.8, loot: 1.5, gold: 1.5, luck: .14, d: '한 번의 실수가 패배로 이어진다. 주인공의 구사일생도 없다' }];
const BAL = { all: 1.05, foeHp: 1, foeTroop: 1, bossHp: 3.2, namedHp: 3, midHp: .16, midAtk: .11, lvHp: .055, lvAtk: .003, lvTr: .026, share0: .34, share1: .42, upHp: .42, upAtk: .28, upDef: .14, soft: .012, softMin: .64,
  curve: [[1, -.3], [3, .1], [5, .7], [8, 1.3], [11, 1.05], [14, .72], [17, .7], [20, .92], [24, 1.15], [30, 1.52], [36, 1.74]] };
/* 자동 전투만으로는 이기기 어렵게: 적의 힘을 레벨에 따라 더한다. 직접 지휘(rules.js 의 inCmd)로 메우는 몫이다 */ BAL.hard = [[1, 1.01], [4, 1.04], [8, 1.1], [12, 1.12], [18, 1.11], [22, 1.07], [29, 1.03], [36, 1.03]];
/* 본편 전장의 적에게만 더하는 힘(v37). 의뢰, 토벌, 무한전장, 전직 시험, 파견 습격에는 붙지 않는다 */ BAL.story = [[1, 1.02], [5, 1.05], [10, 1.09], [18, 1.15], [22, 1.25], [28, 1.4], [34, 1.5], [45, 1.5]]; /* v38: 자동 전투로도 늘 이기던 막바지는 올리고, 유난히 가파르던 Lv.10 언저리는 조금 낮췄다 */ const storyUp = (S, lv) => S.quest || S.tower || S.trial || S.comp || S.hunt || S.raidx || /^disp_/.test(S.id) ? 1 : byLv(BAL.story, lv);
/* 등급과 장수의 이끄는 힘이 커진 만큼(v30) 적도 함께 올린다 */ BAL.v30 = [[1, 1], [6, 1], [9, 1.075], [23, 1.09], [29, 1.01], [45, 1.01]];
BAL.slim = [[1, 1], [6, .9], [12, .8], [20, .72], [30, .66], [45, .56]]; BAL.bite = [[1, 1.04], [6, 1.08], [12, 1.1], [20, 1.12], [30, 1.13], [45, 1.15]];
const byLv = (C, lv) => { for (let i = 1; i < C.length; i++) if (lv <= C[i][0]) { const [a, p] = C[i - 1], [b, q] = C[i]; return p + (q - p) * clamp((lv - a) / (b - a), 0, 1); } return C[C.length - 1][1]; };
const allOf = lv => { const C = BAL.hard; for (let i = 1; i < C.length; i++) if (lv <= C[i][0]) { const [a, p] = C[i - 1], [b, q] = C[i]; return p + (q - p) * clamp((lv - a) / (b - a), 0, 1); } return C[C.length - 1][1]; };
const foeCurve = lv => { const C = BAL.curve; for (let i = 1; i < C.length; i++) if (lv <= C[i][0]) { const [a, p] = C[i - 1], [b, q] = C[i]; return p + (q - p) * clamp((lv - a) / (b - a), 0, 1); } return C[C.length - 1][1]; };
const FX = [], FT = []; // 필드 이펙트, 떠오르는 글자
const lookKey = u => u.form2 ? u.form2 : u.id ? u.id + (u.hero ? gearKey(u.id) : '') : u.k + (u.fac || 'ally') + u.tr + (isArch(u) ? 'bow' : ''), LK = {}, lookOf = u => { const k = lookKey(u); return LK[k] || (LK[k] = u.form2 ? Regalia.named(LOOK[u.form2], u.cl) : u.mon ? LOOK[u.id] : u.id && LOOK[u.id] ? adaptLook(u) : { ...(isArch(u) ? bowMen : q => q)(troopLook(u.tr && TR[u.tr].k === u.k ? u.tr : TR_BASE[u.k], u.fac || 'ally')), sc: 1.06, cape: u.fac ? FAC[u.fac][0] : '#335' }); };
/* 전직하면 모습이 달라진다 → data/classlooks.js */
function adaptLook(u) { return u.hero || HEROES.includes(u.id) && G && u.id !== G.me ? dressUp(u.id, u.cl) : Regalia.named(LOOK[u.id], u.cl); }
