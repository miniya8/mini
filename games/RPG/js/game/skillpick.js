/* skillpick.js — 어울리는 스킬 여덟 개 고르기
   손대지 않은 장수는 전직하거나 무예를 익힐 때마다 저절로 갈아 끼운다. 한 번이라도 직접 고르면(c.sm = 1) 그대로 둔다
   값어치 = 위력 × 닿는 범위 + 딸린 효과, 책략이 많이 들수록 깎는다. 한 갈래로 몰리지 않게 단일·범위·보조·치유의 몫을 둔다 */
'use strict';
const Pick8 = {
  val(c, k) {
    const q = SK[k], K = CL[c.cl], mg = isMage(K.k); if (!q) return -1; const eff = o => o ? .16 * o[2] * ({ stun: 2, conf: 1.7, root: 1.2, slow: .7, mark: 1.2, ward: 1.3, atkUp: 1.3 }[o[0]] || 1) : 0; let v = 0;
    if (q.mul) { const st = q.tp === 'heal' ? (mg ? 1.35 : .6) : q.tp === 'mag' ? (mg ? 1.12 : .8) : mg ? .62 : 1.08, ar = q.line && q.tp === 'aoe' ? 1 + q.line * .16 : [1, 1.55, 2.05, 2.4][q.ar || 0]; v = q.mul * (q.hits || 1) * st * (q.tp === 'atk' ? 1 : q.rng && q.rng[1] === 0 && !mg ? 1 + (ar - 1) * .75 : ar) + (q.noc ? .14 : 0) + (q.crit || 0) * .006 + (q.drain || 0) * .5 + (q.exec ? .3 : 0) + (q.run || 0) * 3; if (q.rng && q.tp === 'atk' && K.rng[1] === 1 && q.rng[1] > 1) v += .12; }
    else if (q.tp === 'buff') v = .75 * ([1, 1.4, 1.75, 2][q.ar || 0]); else v = ['encore', 'resurrect'].includes(k) ? 2 : .8; v += eff(q.st) + eff(q.st2); if (q.clean) v += .2; if (q.troop) v += q.troop * .6; if (q.need) v *= .55; if (q.self) v *= .8; return v / (1 + mp0(q) / 52);
  },
  kind: q => q.tp === 'atk' ? 'one' : q.tp === 'heal' ? 'heal' : q.mul ? 'many' : 'aid',
  best(c) {
    const L = c.known.filter(k => SK[k]).map(k => ({ k, v: Pick8.val(c, k), t: Pick8.kind(SK[k]) })).sort((a, b) => b.v - a.v), sup = SUPPORT.has(c.cl), mg = isMage(CL[c.cl].k), cap = sup ? { heal: 3, many: 2, aid: 2, one: 1 } : mg ? { many: 4, one: 1, aid: 2, heal: 1 } : { one: 4, many: 2, aid: 1, heal: 1 }, o = [];
    for (const q of L) if (o.length < 8 && cap[q.t] > 0) { cap[q.t]--; o.push(q); } for (const q of L) if (o.length < 8 && !o.includes(q)) o.push(q);
    /* 책략이 바닥나도 쓸 싼 기술 하나는 남긴다 */ if (o.length === 8 && !o.some(q => SK[q.k].mul && mp0(SK[q.k]) <= 11)) { const s = L.find(q => SK[q.k].mul && mp0(SK[q.k]) <= 11); if (s) o[7] = s; } return o.map(q => q.k);
  },
  put(c) { const b = Pick8.best(c), n = b.filter(k => !c.sk.includes(k)).length; c.sk = b; return n; }, auto(c) { if (!c.sm && c.known.length > 8) Pick8.put(c); }
};
{ const e0 = enterClass, l0 = learnLine; enterClass = (c, k) => { e0(c, k); Pick8.auto(c); }; learnLine = c => { const nw = l0(c); if (nw.length) Pick8.auto(c); return nw; }; }
Object.assign(ACT, {
  skbest() { const c = G.chars[uCur], n = Pick8.put(c); c.sm = 0; save(); Snd.sfx('gem', .6); UI.toast(n ? `스킬 ${n}개를 바꿔 끼웠습니다` : '이미 가장 어울리는 스킬입니다'); UI.unit(uCur); },
  skall() { let n = 0; for (const id of G.order) { const c = G.chars[id]; c.sm = 0; n += Pick8.put(c); } save(); Snd.sfx('gem', .6); UI.toast(n ? `모두 ${n}개의 스킬을 바꿔 끼웠습니다` : '모두 어울리는 스킬을 끼고 있습니다'); UI.roster(); }
});
