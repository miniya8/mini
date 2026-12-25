/* effects.js — 싸울 때 한 부대가 받고 있는 효과를 모은다: 선 자리(지형), 높은 곳, 포위, 지휘, 진형, 인연, 하늘, 걸린 상태
   Eff.of(내 부대, 맞선 부대, 기술) → [{ t 글, g 1 유리 · 0 불리 · 2 그저 알림 }]. 숫자는 모두 피해 계산(rules.js, tactics.js)과 같은 함수에서 얻는다
   예상 창(battle-hud.js 의 forecast)과 부대 전투 장면(duel.js 의 hud)이 함께 쓴다 */
'use strict';
const Eff = (() => {
  const Z = {}, pc = v => (v > 0 ? '+' : '-') + Math.round(Math.abs(v)) + '%';
  Z.land = (v, o) => { const t = ter(v.x, v.y); if (!t) return null; const df = Math.round(Tac.def(o, v, t, isMag(o))), av = Math.round((t.av || 0) * (v.k === 'thief' ? 1.5 : 1)), L = []; if (df) L.push('방어 ' + pc(df)); if (av) L.push('회피 ' + pc(av)); return { t: L.length ? `${t.n} ${L.join(' ')}` : `${t.n} 효과 없음`, g: !L.length ? 2 : df + av > 0 ? 1 : 0 }; };
  Z.of = (v, o, sk) => {
    if (!B || !v || !o) return []; const R = [], add = (t, g) => R.push({ t, g }), t = ter(v.x, v.y), far = dist(v, o) > 1, l = Z.land(v, o); if (l) R.push(l);
    if (t && t.high && far) add(`높은 곳에서 공격 +${Math.round(t.high * 100)}%`, 1);
    const f = Tac.flank(v, o); if (f) add(`포위해서 공격 +${Math.round(f * 100)}%`, 1); if (ter(o.x, o.y).fort && Tac.near(o, v.side, v)) add('요새라 포위 안 됨', 0);
    if (inCmd(v)) add(v.side ? '대장 지휘 공격 +8% 피해 -6%' : '지휘 공격 +18% 피해 -15%', 1);
    /* 장면이 나올 때는 셈이 이미 끝나 있으므로 싸우기 전의 병사 수(show)로 본다 */ const n0 = [v.n, o.n], n1 = [(v.show || v).n, (o.show || o).n]; if (n1[0] > 0 && n1[1] > 0) { [v.n, o.n] = n1; const m = Stance.mul(v, o, sk || {}, {}); [v.n, o.n] = n0; if (Math.abs(m - 1) > .015) add(`진형 공격 ${pc((m - 1) * 100)}`, m > 1 ? 1 : 0); }
    if (!v.side && G.bond && G.bond[v.id] && mates(v).some(m => m.id === G.me && m !== v && dist(m, v) <= 2)) add(`인연 공격 +${Math.round(Math.min(G.bond[v.id], 10) * (G.me === 'semini' ? 2 : 1.3))}%`, 1);
    if (B.units.some(u => u.k === 'dance' && u.hp > 0 && u !== v && u.side === v.side && dist(u, v) <= 2)) add('무희의 응원 +10%', 1);
    if (sk && sk.el) { const m = elMul(sk, o.x, o.y); if (Math.abs(m - 1) > .02) add(`${EL_[sk.el] || '속성'} 위력 ${pc((m - 1) * 100)}`, m > 1 ? 1 : 0); }
    for (const [q, g] of Sky.why(v, o)) add(q, g);
    const b = v.buffs; if (b.atkUp) add('공격 상승 +30%', 1); if (b.atkDn) add('공격 약화 -25%', 0); if (b.defUp) add('방어 상승 피해 -26%', 1); if (b.defDn) add('방어 약화 피해 +28%', 0); if (b.ward) add('보호막 피해 -30%', 1); if (b.mark) add('표식 피해 +20%', 0); if (b.stealth) add('매복 공격 +60%', 1); if (b.dull && isMag(v)) add('둔화 계략 -25%', 0);
    return R;
  };
  const EL_ = { fire: '불', thunder: '번개', water: '물', wind: '바람' }, cl = g => g === 1 ? 'up' : g ? '' : 'dn';
  Z.html = (u, t, sk) => { const col = (v, o, s) => `<div>${Z.of(v, o, s).map(e => `<span class="${cl(e.g)}">${e.t}</span>`).join('')}</div>`; return `<div class="efs">${col(u, t, sk)}${col(t, u)}</div>`; };
  return Z;
})();
