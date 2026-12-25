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
/* 한 방의 상한을 넘은 피해를 눌러 준다. 적장과 이미 다친 부대도 '본래의 몸집'을 기준으로 한다 */
const skSoft = (a, d, sk, v) => { if (!sk || !sk.tp) { const c = HITCAP * (d.mhp + d.nm * d.th); return v <= c ? v : c + (v - c) * SKOVER; } if (sk.raw) return v; if (sk.uni) { const [x, y] = sk.at || (sel && sel.sk === 'uni' && sel.tx !== undefined ? [sel.tx, sel.ty] : []); return Unison.soft(d, v * Unison.at(d, x, y)); } if (!sk.mul) return v; const q = skReach(sk), c = (SKCAP[q] || SKCAP.near) * (d.mhp + d.nm * d.th) / (sk.hits || 1); return v <= c ? v : c + (v - c) * SKOVER; };
