/* balance.js — 스킬의 균형을 한곳에서 맞춘다. 모든 스킬을 정의한 뒤 한 번 실행한다(index.html 에서 unison.js 바로 뒤)
   COST   책략 소모 배율. 본래 값은 s.mp0 에 남는다(연출의 크기, 스킬 추천이 본다)
   POW    위력 배율. 멀리서 쏘는 계략과 범위 기술을 가장 많이, 붙어서 치는 기술은 조금만 낮춘다
   SKCAP  기술 한 방으로 깎을 수 있는 몫(체력 + 병사). 이 선을 넘는 피해는 SKOVER 만 들어간다. 적의 기술도 똑같다 (rules.js 의 dmg)
             wide 는 멀리서 여러 칸에 닿는 기술(계략·화살·포), sweep 은 제 둘레를 휩쓰는 기술, spell 은 한 부대를 치는 계략(지력으로 싸우는 장수의 전용기 포함)
   HITCAP 평범한 공격 한 번의 상한(지력으로 때리면 MAGCAP). 멀쩡한 부대가 한 번에 사라지지 않게 한다 (필살은 넘을 수 있다) */
'use strict';
const COST = 1.5, POW = { far: .85, near: .92, shot: .92, hit: .96 }, SKCAP = { wide: .38, sweep: .46, spell: .46, far: .5, near: .62, hit: .72 }, SKOVER = .22, HITCAP = .66, MAGCAP = .5;
const skReach = s => s.tp === 'mag' || s.tp === 'aoe' ? (s.rng && s.rng[1] > 1 ? 'far' : 'near') : s.rng && s.rng[1] > 1 ? 'shot' : 'hit';
for (const k of Object.keys(SK)) {
  const s = SK[k]; if (s.mp0 !== undefined) continue; s.mp0 = s.mp; s.mp = Math.round(s.mp * COST); if (!s.mul || !['atk', 'mag', 'aoe'].includes(s.tp) || CTRL.has(k)) continue;
  const o = Math.round(s.mul * 100), n = Math.round(s.mul * POW[skReach(s)] * 100); s.mul = n / 100; if (s.exec && s.d.includes(o * 2 + '%')) s.d = s.d.replace(o * 2 + '%', n * 2 + '%'); else if (s.d.includes(o + '%')) s.d = s.d.replace(o + '%', n + '%');
}
/* v26 점검에서 책략에 견준 값이 튀던 기술 [책략(실제 소모), 위력 배율]. 0 은 그대로 둔다 */
/* v38: 일찍 배우는 값싼 기병 기술 둘이 책략에 견주어 다른 기술의 1.6배나 셌다 */ const SKADJ = { charge: [17, 1], c_pass: [15, 1], selfharm: [18, 1], lifelink: [15, 1], u_doctor6: [72, .8], herbs: [12, 1.35], h_needle: [12, 1.25], reinforce: [18, 1.3], recruitcall: [21, 1.5], fieldward: [30, 1.15], thunder: [18, 1.25], fire: [12, 1.05], h_light: [15, 1.15], stardoom: [36, 1.2], confuse: [15, 1], estrange: [15, 1], bait: [9, 1], spyglass: [9, 1],
  t_end: [39, 1.15], u_thief6: [60, 1.15], u_cav4: [33, 1.1], haste: [8, 1], shroud: [20, 1], t_smoke: [12, 1], d_step: [8, 1], oath: [21, 1], charm: [17, 1], chant: [12, 1], wall: [9, 1], own_honggu0s: [11, 1] };
for (const k in SKADJ) { const s = SK[k], [mp, f] = SKADJ[k]; if (!s) continue; s.mp = mp; if (f !== 1 && s.mul) { const o = Math.round(s.mul * 100), n = Math.round(s.mul * f * 100); s.mul = n / 100; s.d = s.d.replace(o + '%', n + '%'); } }
/* 주인공 전용 무공의 위력(js/data/leads.js 의 LEADP.own). 적으로 나온 주인공도 같다 */
for (const k in SK) { const s = SK[k]; if (!s.own || !s.mul) continue; const o = Math.round(s.mul * 100), n = Math.round(s.mul * LEADP.own * 100); s.mul = n / 100; s.d = s.d.replace(o + '%', n + '%'); }
/* 계략은 물리 기술보다 멀리, 여럿에게 닿으므로 책략을 더 쓴다 */
const MAGC = 1.15; for (const k in SK) if (SK[k].tp === 'mag' && SK[k].mp > 0) SK[k].mp = Math.round(SK[k].mp * MAGC);
/* 사거리: 일찍 배우는 기술은 짧게, 깊은 기술일수록 멀리. 1·2단계는 3칸(활과 포는 4칸), 3단계는 4칸(5칸), 4단계는 5칸(6칸) 안팎. 5·6단계 오의는 그대로 둔다 */
const REACH = { 2: 't_star', 3: 'fire bait fire2 water thunder ice poison confuse estrange dispel miasma chainbolt rock seal lullaby jeer barrier cleanse m_spark m_quick m_gale h_light own_honggu1 own_honggu1p own_honggu1s own_honggu0s', 4: 'snipe boulder firearrow thrupin lure blink fire3 thunder2 bagua icegrave chainplot darkveil water2 m_mirror m_rain h_judge b_cross own_honggu2 own_honggu2p own_honggu2s own_honggu3 own_honggu3p own_honggu3s', 5: 'starbow spyglass stardoom firestorm m_phoenix m_four b_wing b_storm e_mortar own_honggu4 own_honggu4p own_honggu4s', 6: 'meteor b_star e_dragon' }, HAN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];
{ const cut = (k, n) => { const s = SK[k]; if (!s || !s.rng || s.rng[1] <= n) return; const o = s.rng[1]; s.rng = [Math.min(s.rng[0], n), n]; if (s.line > n) s.line = n; s.d = s.d.replace(new RegExp('사거리 (\\d~)?' + o), (_, a) => `사거리 ${a || ''}${n}`).replace(new RegExp(`(직선 )?${HAN[o]} 칸`), (_, a) => `${a || ''}${HAN[n]} 칸`); }; for (const n in REACH) for (const k of REACH[n].split(' ')) cut(k, +n); /* 고유기는 Lv.6에 배우는 처음 것만 3칸으로 */ for (const k in SK) if (SK[k].sig === 1) cut(k, 3); }
/* 책략의 그릇: SOFT 를 넘는 몫은 KEEP 만 담긴다. 지력 병과가 매 턴 큰 기술을 쓰고도 남던 것을 막는다. 아군과 적이 같다 */
const MPB = { SOFT: 60, KEEP: .35 }, mpCap = v => Math.round(v <= MPB.SOFT ? v : MPB.SOFT + (v - MPB.SOFT) * MPB.KEEP);
/* 한 방의 상한을 넘은 피해를 눌러 준다. 적장과 이미 다친 부대도 '본래의 몸집'을 기준으로 한다 */
const skSoft = (a, d, sk, v) => { if (!sk || !sk.tp) { const c = (isMag(a) ? MAGCAP : HITCAP) * (d.mhp + d.nm * d.th); return v <= c ? v : c + (v - c) * SKOVER; } if (sk.raw) return v; if (sk.uni) { const [x, y] = sk.at || (sel && sel.sk === 'uni' && sel.tx !== undefined ? [sel.tx, sel.ty] : []); return Unison.soft(d, v * Unison.at(d, x, y)); } if (!sk.mul) return v; const mg = sk.tp === 'mag' || (sk.own || sk.sig) && isMag(a), q = isWide(sk) ? (mg || skReach(sk) === 'far' ? 'wide' : 'sweep') : mg ? 'spell' : skReach(sk), c = (SKCAP[q] || SKCAP.near) * (d.mhp + d.nm * d.th) / (sk.hits || 1); return v <= c ? v : c + (v - c) * SKOVER; };
