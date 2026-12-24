/* stance.js — 병사 진형. 부대마다 병사들이 서는 모양을 고른다. 장수 화면, 배치 화면, 전투 중(턴마다 한 번)에 바꿀 수 있다
   쐐기 > 학익 > 방패벽 > 쐐기 로 물고 물린다. 병사가 줄어들면 효과도 함께 줄어든다. 적도 쓴다
   (부대 전체에 거는 '진법' FORM 과는 다른 것) */
'use strict';
const STN = {
  '': { n: '기본 대형', ico: 'three-friends', col: '#9aa4b8', d: '고르게 선다. 강점도 약점도 없다' },
  wedge: { n: '쐐기진', ico: 'striking-arrows', col: '#ff8a5a', d: '돌격. 주는 피해 +10%, 두 칸 넘게 달려가 치면 +16%. 대신 받는 피해 +8%', beat: 'wing' },
  wall: { n: '방패벽', ico: 'shield-echoes', col: '#6ab8ff', d: '버티기. 받는 피해 -14%. 대신 주는 피해 -9%, 이동 -1', beat: 'wedge' },
  wing: { n: '학익진', ico: 'feathered-wing', col: '#ffd24a', d: '감싸기. 주는 피해 +4%, 옆에 다른 아군이 붙은 적에게는 +15%', beat: 'wall' },
  loose: { n: '산개진', ico: 'star-formation', col: '#8af0b0', d: '흩어지기. 화살·계략·범위 기술 피해 -18%. 대신 붙어 싸울 때 받는 피해 +7%' }
};
const Stance = (() => {
  const Z = {}, ST_E = { cav: 'wedge', foot: 'wall', spear: 'wall', thief: 'wing', dance: 'loose', bow: 'loose', mage: 'loose', siege: 'wall' };
  Z.of = u => u.mon || u.decoy || !(u.n > 0) ? '' : u.fm !== undefined ? u.fm : u.hero && G.chars[u.id] && G.chars[u.id].fm !== undefined ? G.chars[u.id].fm : u.side ? '' : Z.best(u.k);
  /* 따로 고르지 않은 부대는 병종에 맞는 추천 진형으로 선다 */ Z.cur = c => c.fm === undefined ? Z.best(CL[c.cl].k) : c.fm;
  Z.set = (u, k) => { u.fm = k; if (u.hero && G.chars[u.id]) G.chars[u.id].fm = k; };
  Z.best = k => ({ cav: 'wedge', foot: 'wall', spear: 'wall', thief: 'wing', bow: 'loose', mage: 'loose', dance: 'loose', siege: 'wall' }[k] || '');
  /* 적의 진형: Lv.6부터, 병종과 자리에 따라. 부대의 진형은 정보창과 이름표에 보인다 */
  Z.foe = u => { if (!u.side || u.mon || u.decoy || u.fm !== undefined || u.lv < 6 || !G.diff) return; const h = (u.uid * 7 + u.x * 3 + u.y * 5) % 10; u.fm = h < 5 ? ST_E[u.k] || '' : h < 7 ? ['wedge', 'wing', 'wall'][h % 3] : ''; };
  const w = u => clamp(u.n / u.nm * 1.35, 0, 1);
  /* 진형 상성: 1 유리, -1 불리 */ Z.rps = (a, d) => { const p = Z.of(a), q = Z.of(d); return !p || !q ? 0 : STN[p].beat === q ? 1 : STN[q].beat === p ? -1 : 0; };
  Z.mul = (a, d, sk = {}, o = {}) => {
    const p = Z.of(a), q = Z.of(d); if (!p && !q) return 1; let m = 1; const far = dist(a, d) > 1 || sk.tp === 'mag' || sk.tp === 'aoe', wa = w(a), wd = w(d);
    if (p === 'wedge') m *= 1 + ((o.ran || 0) >= 2 ? .16 : .1) * wa; else if (p === 'wall') m *= 1 - .09 * wa; else if (p === 'wing') m *= 1 + (Tac.near(d, a.side, a) ? .15 : .04) * wa;
    if (q === 'wedge') m *= 1 + .08 * wd; else if (q === 'wall') m *= 1 - .14 * wd; else if (q === 'loose') m *= far ? 1 - .18 * wd : 1 + .07 * wd;
    const r = Z.rps(a, d); if (r && !far) m *= 1 + .09 * r * Math.min(wa, wd); return m;
  };
  /* 병사가 서는 자리의 밀림. row 0~4, col 0~3. +는 적에게서 멀어지는 쪽 */
  Z.off = (k, row, col, i) => { const e = Math.abs(row - 2); return k === 'wedge' ? [e * 30 - 26 + col * 4, 0] : k === 'wing' ? [34 - e * 32, (row - 2) * 7] : k === 'wall' ? [-col * 17 - 8, 0] : k === 'loose' ? [col * 16 + (i * 53 % 31 - 15), (i * 37 % 19 - 9)] : [0, 0]; };
  Z.chip = u => { const k = Z.of(u); return k ? `<i class="cmt" style="--k:${STN[k].col}">${STN[k].n}</i>` : ''; };
  const grid = (cur, attr) => `<div class="stk">${Object.keys(STN).map(k => `<button class="${cur === k ? 'on' : ''}" style="--k:${STN[k].col}" ${attr(k)}>${ic(STN[k].ico)}${STN[k].n.replace(' 대형', '')}</button>`).join('')}</div>`; Z.grid = grid;
  const legend = `<p class="note">쐐기진 › 학익진 › 방패벽 › 쐐기진 순으로 강합니다(맞붙을 때 ±9%). 산개진은 화살과 계략에 강합니다. 병사가 줄면 효과도 줄어듭니다.</p>`; Z.legend = legend;
  /* 모든 부대의 진형 고르기 */
  Z.all = () => new Promise(res => { const L = B ? B.units.filter(u => !u.side && !u.ally && u.hp > 0 && u.hero) : []; const free = u => Place.on || u.fmT !== B.turn, draw = () => { UI.modal(`<h2>병사 진형</h2>${legend}<div class="sub">적의 진형</div><p class="note">${(E => Object.keys(STN).filter(k => k && E[k]).map(k => `<b style="color:${STN[k].col}">${STN[k].n}</b> ${E[k]}부대`).join(' · ') || '진형을 갖춘 적이 없습니다')(B.units.filter(u => u.side && u.hp > 0).reduce((o, u) => { const k = Z.of(u); o[k] = (o[k] || 0) + 1; return o; }, {}))}</p>${L.map(u => `<div class="str">${pic(u.id)}<div><b>${u.name}<small>${KIND[TR[u.tr].k].n} ${u.n}명${free(u) ? '' : ' · 이번 턴은 바꿨음'}</small></b>${grid(Z.of(u), k => `data-c="${u.uid}:${k}" ${free(u) ? '' : 'disabled'}`)}</div></div>`).join('')}<div class="act"><button class="btn b2 sm" data-c="best">추천대로</button><button class="btn b2 sm" data-c="none">모두 기본</button><button class="btn sm" data-c="x">확인</button></div>`); hydrate(modalEl); modalEl.onclick = e => { const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; const v = b.dataset.c; if (v === 'x') { UI.close(); save(); UI.hud(); return res(); } const put = (u, k) => { if (!free(u) || Z.of(u) === k) return; Z.set(u, k); if (!Place.on) u.fmT = B.turn; }; if (v === 'best' || v === 'none') L.forEach(u => put(u, v === 'none' ? '' : Z.best(TR[u.tr].k))); else { const [i, k] = v.split(':'); put(L.find(u => u.uid == i), k); } Snd.sfx('march', .7); draw(); }; }; draw(); });
  ACT.stance = async () => { UI.close(); await Z.all(); if (Place.on) Keep.put({ k: 'place' }); };
  ACT.ufm = k => { G.chars[uCur].fm = k === 'none' ? '' : k; Snd.sfx('march', .7); save(); UI.unit(uCur); };
  return Z;
})();
{ const d0 = dmg; dmg = (a, d, sk, o) => d0(a, d, sk, o) * Stance.mul(a, d, sk, o);
  const s0 = startBattle; startBattle = (S, p, r, q) => { s0(S, p, r, q); for (const u of B.units) Stance.foe(u); };
  const p0 = playerPhase; playerPhase = f => { for (const u of B.units) Stance.foe(u); return p0(f); }; }
