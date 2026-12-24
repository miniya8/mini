/* skfix.js — 공격 스킬의 최저 위력. 책략을 쓰는 기술은 어떤 것도 일반 공격보다 약하지 않다
   한 부대를 치는 기술은 130%부터, 여러 부대를 치는 기술은 120%부터. 책략을 많이 쓸수록 바닥도 높아진다
   적을 묶거나 홀리는 것이 본래 목적인 기술(CTRL)은 100%에 효과가 붙는다. 바뀐 숫자는 설명에도 그대로 반영된다 */
'use strict';
const CTRL = new Set(['poison', 'lure', 'confuse', 'estrange', 'seal', 'miasma', 'dispel', 'absorb', 'chainplot', 'darkveil']);
for (const k in SK) {
  const s = SK[k]; if (!s.mul || !['atk', 'mag', 'aoe'].includes(s.tp)) continue; const h = s.hits || 1, wide = s.tp === 'aoe' || (s.ar || 0) > 0 || s.chain, hard = [s.st, s.st2].some(q => q && ['conf', 'stun'].includes(q[0]) && q[2] >= .5);
  const low = CTRL.has(k) ? 1 : (wide ? 1.2 + Math.max(0, s.mp - 12) * .012 : 1.3 + Math.max(0, s.mp - 7) * .02) - (hard ? .1 : 0); if (s.mul * h >= low - .005) continue;
  const o = Math.round(s.mul * 100), n = Math.ceil(low / h * 20) * 5; s.mul = n / 100; s.d = s.d.includes(o + '%') ? s.d.replace(o + '%', n + '%') : `${s.d}. ${n}%`; if (CTRL.has(k)) s.mp += 2;
}
