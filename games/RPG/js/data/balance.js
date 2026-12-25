/* balance.js — 스킬의 균형을 한곳에서 맞춘다. 모든 스킬을 정의한 뒤 한 번 실행한다(index.html 에서 unison.js 바로 뒤)
   COST   책략 소모 배율. 본래 값은 s.mp0 에 남는다(연출의 크기, 스킬 추천이 본다)
   POW    위력 배율. 멀리서 쏘는 계략과 범위 기술을 가장 많이, 붙어서 치는 기술은 조금만 낮춘다
   SKCAP  기술 한 방으로 깎을 수 있는 몫(체력 + 병사). 이 선을 넘는 피해는 SKOVER 만 들어간다. 적의 기술도 똑같다 (rules.js 의 dmg)
   HITCAP 평범한 공격 한 번의 상한. 멀쩡한 부대가 한 번에 사라지지 않게 한다 (필살은 넘을 수 있다) */
'use strict';
const COST = 1.5, POW = { far: .85, near: .92, shot: .92, hit: .96 }, SKCAP = { far: .5, near: .62, hit: .72 }, SKOVER = .22, HITCAP = .66;
const skReach = s => s.tp === 'mag' || s.tp === 'aoe' ? (s.rng && s.rng[1] > 1 ? 'far' : 'near') : s.rng && s.rng[1] > 1 ? 'shot' : 'hit';
for (const k of Object.keys(SK)) {
  const s = SK[k]; if (s.mp0 !== undefined) continue; s.mp0 = s.mp; s.mp = Math.round(s.mp * COST); if (!s.mul || !['atk', 'mag', 'aoe'].includes(s.tp) || CTRL.has(k)) continue;
  const o = Math.round(s.mul * 100), n = Math.round(s.mul * POW[skReach(s)] * 100); s.mul = n / 100; if (s.exec && s.d.includes(o * 2 + '%')) s.d = s.d.replace(o * 2 + '%', n * 2 + '%'); else if (s.d.includes(o + '%')) s.d = s.d.replace(o + '%', n + '%');
}
/* v26 점검에서 책략에 견준 값이 튀던 기술 [책략(실제 소모), 위력 배율]. 0 은 그대로 둔다 */
const SKADJ = { selfharm: [18, 1], lifelink: [15, 1], u_doctor6: [72, .8], herbs: [12, 1.35], h_needle: [12, 1.25], reinforce: [18, 1.3], recruitcall: [21, 1.5], fieldward: [30, 1.15], thunder: [18, 1.25], fire: [12, 1.12], h_light: [15, 1.15], stardoom: [36, 1.2], confuse: [15, 1], estrange: [15, 1], bait: [9, 1], spyglass: [9, 1],
  t_end: [39, 1.15], u_thief6: [60, 1.15], u_cav4: [33, 1.1], haste: [8, 1], shroud: [20, 1], t_smoke: [12, 1], d_step: [8, 1], oath: [21, 1], charm: [17, 1], chant: [12, 1], wall: [9, 1], own_honggu0s: [11, 1] };
for (const k in SKADJ) { const s = SK[k], [mp, f] = SKADJ[k]; if (!s) continue; s.mp = mp; if (f !== 1 && s.mul) { const o = Math.round(s.mul * 100), n = Math.round(s.mul * f * 100); s.mul = n / 100; s.d = s.d.replace(o + '%', n + '%'); } }
/* 책략의 그릇: SOFT 를 넘는 몫은 KEEP 만 담긴다. 지력 병과가 매 턴 큰 기술을 쓰고도 남던 것을 막는다. 아군과 적이 같다 */
const MPB = { SOFT: 90, KEEP: .45 }, mpCap = v => Math.round(v <= MPB.SOFT ? v : MPB.SOFT + (v - MPB.SOFT) * MPB.KEEP);
/* 한 방의 상한을 넘은 피해를 눌러 준다. 적장과 이미 다친 부대도 '본래의 몸집'을 기준으로 한다 */
const skSoft = (a, d, sk, v) => { if (!sk || !sk.tp) { const c = HITCAP * (d.mhp + d.nm * d.th); return v <= c ? v : c + (v - c) * SKOVER; } if (sk.raw) return v; if (sk.uni) { const [x, y] = sk.at || (sel && sel.sk === 'uni' && sel.tx !== undefined ? [sel.tx, sel.ty] : []); return Unison.soft(d, v * Unison.at(d, x, y)); } if (!sk.mul) return v; const q = skReach(sk), c = (SKCAP[q] || SKCAP.near) * (d.mhp + d.nm * d.th) / (sk.hits || 1); return v <= c ? v : c + (v - c) * SKOVER; };
