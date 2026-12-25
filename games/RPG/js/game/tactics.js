/* tactics.js — 병종 고유 특성, 포위, 방어 시설, 적장의 격노. 피해 공식(rules.js)이 여기 값을 곱한다
   병종의 몫은 장수 65% + 병사 35%. 같은 병종으로 맞추면 특성이 온전히 살아난다. 장수의 전직 단계마다 특성이 8%씩 강해진다 */
'use strict';
const KTRAIT = {
  foot: { n: '방진', ico: 'shield-echoes', d: '붙어 선 아군 하나마다 받는 피해 -7%, 주는 피해 +14% (최대 셋). 보루·성문에서 방어가 더 오르고, 시설 안의 적에게 피해 +15%', w: '혼자 떨어지면 평범하다' },
  spear: { n: '창벽', ico: 'spears', d: '기병과 달려든 적(3칸 이상)에게 받는 피해 -28%, 반격 피해 +40%. 긴 창으로 주는 피해 +65%', w: '활과 계략에 약하다' },
  cav: { n: '돌격', ico: 'cavalry', d: '이동한 칸마다 피해 +7% (최대 +35%). 평지와 길에서 길게 달려가 칠 때 가장 강하다', w: '두 칸도 달리지 못하면 피해 -13%. 3칸 이상 달려가 친 뒤에는 다음 차례까지 받는 피해 +6%. 숲·산·참호·바리케이드의 적에게 피해 -18%, 험한 지형의 방어를 절반만 받는다' },
  bow: { n: '선제 사격', ico: 'archer', d: '엄폐물 없는 적에게 피해 +10%. 활 든 병사들의 화살은 앞줄 병사를 넘어가 적 장수에게 더 많이 꽂힌다. 망루와 고지에서 더 강하다. 옆에 아군이 있으면 받는 피해 -18%', w: '바로 옆의 적을 쏘면 피해 -25%' },
  mage: { n: '영창', ico: 'spell-book', d: '움직이지 않고 쓴 계략 피해 +12%. 지형 방어를 절반 무시한다', w: '근접 공격에 받는 피해 +12%' },
  thief: { n: '기습', ico: 'hood', d: '민첩이 높을수록 피해가 커진다. 적의 옆에 다른 아군이 있으면 피해 +26%, 필살 +10%. 치고 빠지므로 되받아치는 피해 -35%. 추격이 쉽게, 더 세게 나온다. 견제를 무시하고 지나가며 지형 회피가 1.5배', w: '맞으며 버티는 싸움에는 약하다' },
  dance: { n: '사기', ico: 'lotus', d: '2칸 안의 아군 피해 +10%, 받는 피해 -7%, 매턴 책략 +1. 아군이 곁에 있으면 무희의 공격도 +25%', w: '직접 공격은 약하다' },
  siege: { n: '공성', ico: 'catapult', d: '방어 시설과 지형의 방어를 70% 무시하고, 그 안의 적에게 피해 +25%. 두 칸 안에서 움직였으면 피해 +15%. 옆에 아군이 있으면 받는 피해 -18%', w: '3칸 이상 움직인 뒤 공격하면 피해 -20%' }
};
const Tac = {
  /* 병종의 몫 0 ~ 1.4 */
  w(u, k) { return ((u.k === k ? .65 : 0) + (u.n > 0 && TR[u.tr].k === k ? .35 : 0)) * (1 + .08 * ((CL[u.cl] || { t: 1 }).t - 1)); },
  /* d 의 옆에 붙은 side 쪽 부대 수 (x 제외) */
  near(d, side, x) { let n = 0; for (const m of B.units) if (m !== x && m !== d && m.hp > 0 && m.side === side && !m.buffs.stun && dist(m, d) === 1) n++; return n; },
  /* 포위: 공격자 말고도 붙은 적이 있으면 1곳 8%, 2곳 15%, 3곳 22%. 요새 안에서는 통하지 않는다 */
  flank(a, d) { if (ter(d.x, d.y).fort) return 0; return [0, .08, .15, .22][Math.min(3, Tac.near(d, a.side, a))]; },
  def(a, d, t, mag) {
    let v = t.d; if (v <= 0) return v; const far = dist(a, d) > 1; if (far && t.cover) v += t.cover; if (t.fort) v *= 1 + .2 * (Tac.w(d, 'foot') + Tac.w(d, 'spear')); if (t.mv[1] > 1) v *= 1 - .5 * Math.min(1, Tac.w(d, 'cav'));
    v *= (1 - .7 * Math.min(1, Tac.w(a, 'siege'))) * Path.tpen(a); return Math.min(58, mag ? v * .5 : v);
  },
  kind(a, d, sk, o, mag) {
    const D = dist(a, d), ta = ter(a.x, a.y) || TER['.'], td = ter(d.x, d.y) || TER['.'], ran = o.ran || 0, w = Tac.w; let m = 1, k;
    if (k = w(a, 'foot')) m *= (1 + .54 * k) * (td.d >= 20 ? 1 + .15 * k : 1) * (1 + .14 * k * Math.min(3, Tac.near(a, a.side, d))); if (k = w(d, 'foot')) m *= 1 - .07 * k * Math.min(3, Tac.near(d, d.side, a));
    if ((k = w(d, 'spear')) && !mag && (a.k === 'cav' || ran >= 3) && D === 1) m *= 1 - .28 * k; if ((k = w(a, 'spear')) && !mag) m *= 1 + .65 * k; if ((k = w(a, 'spear')) && o.counter && (d.k === 'cav' || a.wall === B.turn)) m *= 1 + .4 * k;
    if (k = w(a, 'cav')) { if (td.mv[1] > 1) m *= 1 - .18 * k; else if (!mag && D > 1) m *= 1 - .1 * k; /* 멀리서 쏠 때는 돌격이 아니다 */ else if (!mag) m *= 1 + Math.min(.35, .07 * ran) * k - (ran < 2 && !o.counter ? .13 : .04) * k; } if (d.k === 'cav' && d.loose && d.loose >= B.turn - (d.side ? 1 : 0)) m *= 1.06; if (o.counter && D === 1 && (k = w(d, 'thief'))) m *= 1 - .35 * Math.min(1, k);
    if (k = w(a, 'bow')) m *= D === 1 ? 1 - .25 * k : td.d <= 5 ? 1 + .1 * k : 1;
    if ((k = w(a, 'mage')) && mag && !ran && !o.counter) m *= 1 + .12 * k; if ((k = w(d, 'mage')) && !mag && D === 1) m *= 1 + .12 * k;
    if ((k = w(a, 'siege'))) { if (td.d >= 15) m *= 1 + .25 * k; m *= ran >= 3 ? 1 - .2 * k : o.counter ? 1 : 1 + .15 * k; }
    if ((k = Math.max(w(d, 'bow'), w(d, 'siege'))) && Tac.near(d, d.side, a)) m *= 1 - .18 * Math.min(1.2, k); if (k = w(a, 'dance')) m *= 1 + .3 * k; if ((k = w(a, 'dance')) && Tac.near(a, a.side, d)) m *= 1 + .25 * k;
    if (ta.high && D > 1) m *= 1 + ta.high;
    if (!o.counter) { const f = Tac.flank(a, d); m *= 1 + f; if (f && (k = w(a, 'thief'))) m *= 1 + .26 * k; }
    for (const u of B.units) if (u.k === 'dance' && u.hp > 0) { if (u !== a && u.side === a.side && dist(u, a) <= 2) { m *= 1.1; break; } } for (const u of B.units) if (u.k === 'dance' && u.hp > 0 && u !== d && u.side === d.side && dist(u, d) <= 2) { m *= .93; break; }
    return m;
  },
  /* 자리의 값어치: 병종마다 좋아하는 자리가 다르다 */
  spot(u, n) { const t = ter(n.x, n.y); let v = 0; if (t.high && u.st.rng[1] > 1) v += t.high * 40; if (t.arm && !B.visited[n.x + ',' + n.y]) v += 9; if (u.k === 'cav' && t.mv[1] > 1) v -= t.d * .15; if (u.k === 'foot') v += Math.min(3, B.units.filter(m => m !== u && m.hp > 0 && m.side === u.side && dist(m, n) === 1).length) * 1.2; if ((u.k === 'bow' || u.k === 'siege' || u.k === 'dance') && B.units.some(m => m !== u && m.hp > 0 && m.side === u.side && dist(m, n) === 1)) v += 2.5; if (u.k === 'bow' || u.k === 'mage') v -= B.units.filter(m => m.hp > 0 && m.side !== u.side && dist(m, n) === 1).length * 4; return v; },
  /* 차례가 시작될 때: 무희의 사기, 다친 적장의 격노 */
  phase(side) {
    for (const u of B.units) { if (u.side !== side || u.hp <= 0) continue; if (B.units.some(m => m.k === 'dance' && m.hp > 0 && m.side === side && m !== u && dist(m, u) <= 2)) u.mp = Math.min(u.mmp, u.mp + 1);
      if (side && u.boss && !u.rage && u.hp < u.mhp * .5 && G.diff) { u.rage = 1; for (const b of BAD) delete u.buffs[b]; u.buffs.atkUp = 4; u.buffs.defUp = 3; u.mp = Math.min(u.mmp, u.mp + Math.round(u.mmp * .5)); text(u, '격노!', '#ff5a3a', 1); fieldFx.buff(u.x, u.y, '#ff4a2a'); for (const m of mates(u)) if (m !== u && dist(m, u) <= 3) m.buffs.atkUp = 2; UI.toast(`적장 ${u.name} — 격노! 공격과 방어가 오른다`); Snd.sfx('roar', .6); } }
  }
};
/* 지켜야 하는 사람은 첫 두 턴 동안 보호막과 방어 태세로 버틴다: 손쓸 틈 없이 끝나는 전투를 막는다 */
addEventListener('load', () => { const s0 = startBattle; startBattle = (S, p, r, q) => { s0(S, p, r, q); if (r || !B.S.lose) return; for (const u of B.units) if (!u.side && [].concat(B.S.lose).includes(u.id)) { u.buffs.ward = Math.max(u.buffs.ward || 0, 3); u.buffs.defUp = Math.max(u.buffs.defUp || 0, 3); } }; });
