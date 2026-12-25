/* after.js — 이긴 뒤: 재료, 전리품 상자 고르기, 마을 세금, 식사 효과 */
'use strict';
const After = {
  /* 승리 화면에 함께 보일 재료. 바로 지급하고 표시할 글을 돌려준다 */
  spoils(S, first, tw, pz) { const st = pz.n || 0, ore = Math.round((1 + S.lv / 9 + st * .7) * (first ? 1.6 : 1)) + (S.raid ? 5 : 0), soul = tw ? (tw % 3 === 0 && tw > G.tower ? 1 : 0) : first ? 1 + (S.raid ? 2 : 0) + (S.en.some(e => CH[e[0]] && CH[e[0]].boss) ? 1 : 0) + (pz.neu >= 3 ? 1 : 0) : chance(20) ? 1 : 0; addMat('ore', ore); if (soul) addMat('soul', soul); const tax = Town2.tax(); if (tax) G.gold += tax; return `<span>${ic('stone-block')}강화석 ×${ore}</span>${soul ? `<span class="so">${ic('flame')}영웅혼 ×${soul}</span>` : ''}${tax ? `<span>${ic('village')}마을 세금 ${tax.toLocaleString()}</span>` : ''}`; },
  /* 상자 셋의 내용은 미리 정해 적어 둔다. 껐다 켜도 바뀌지 않는다 */
  roll(S, first, tw) { if (!first || tw || S.quest && !S.comp && (S.rk ?? 1) < 2) return 0; const lv = Math.max(1, S.lv), one = k => k === 'gear' ? { k, g: rollGear(lv, S.raid ? 'raid' : 'hunt') } : k === 'soul' ? { k, n: 1 + (Math.random() < .35 ? 1 : 0) } : k === 'ore' ? { k, n: 4 + Math.round(lv / 4) } : k === 'gold' ? { k, n: Math.round((220 + lv * 95) * (1 + Math.random() * .7) / 10) * 10 } : { k: 'use', id: pick(['ginseng', 'soju', 'power', 'iron', 'wind', 'smoke', 'scroll']), n: 2 }; const P = ['gear', pick(['soul', 'ore']), pick(['gold', 'use'])]; P.sort(() => Math.random() - .5); return P.map(one); },
  name(o) { return o.k === 'gear' ? `<b style="color:${GRADE[o.g.q][1]}">${GRADE[o.g.q][0]} ${iname(o.g)}</b>` : o.k === 'gold' ? `<b>금 ${o.n.toLocaleString()}</b>` : o.k === 'use' ? `<b>${USE[o.id].n} ×${o.n}</b>` : `<b>${MAT[o.k].n} ×${o.n}</b>`; },
  icon: o => o.k === 'gear' ? IT[o.g.id].ico : o.k === 'gold' ? 'coins' : o.k === 'use' ? USE[o.id].ico : MAT[o.k].ico,
  async open() {
    const A = G.after, L = A && A.box; if (!L) return; const r = +await UI.ask(`<h2>전리품 상자</h2><p class="note">적이 두고 간 상자 셋 가운데 하나만 가져갈 수 있습니다.</p><div class="bxs">${L.map((_, i) => `<button data-r="${i}" style="--d:${i * .12}s">${ic('locked-chest')}<b>${['왼쪽', '가운데', '오른쪽'][i]}</b></button>`).join('')}</div>`, []); const o = L[r]; A.box = 0;
    if (o.k === 'gear') gainGear(o.g); else if (o.k === 'gold') G.gold += o.n; else if (o.k === 'use') G.use[o.id] = (G.use[o.id] || 0) + o.n; else addMat(o.k, o.n); save(); Snd.sfx('gem'); Snd.sfx('coin', .5);
    await UI.ask(`<h2>상자를 열었다</h2><div class="bxs open">${L.map((q, i) => `<div class="${i === r ? 'on' : ''}">${ic(After.icon(q))}${After.name(q)}<small>${i === r ? '획득!' : '놓친 물건'}</small></div>`).join('')}</div>`, [['y', '챙긴다']]);
  }
};
{ const a0 = afterWin; afterWin = async () => { if (G.after && G.after.box) { document.body.className = 'menuing'; scr.innerHTML = ''; await After.open(); } return a0(); }; }
/* 식사: 주막에서 고른 한 상은 다음 전투 한 번에 힘이 된다 */
const MEAL = { gukbap: { n: '소머리국밥', ico: 'noodles', c: 160, d: '다음 전투: 모두 체력 +10%', f: u => { const n = Math.round(u.mhp * .1); u.mhp += n; u.hp += n; } }, maeun: { n: '대청호 매운탕', ico: 'fish-corpse', c: 220, d: '다음 전투: 첫 3턴 공격이 오른다', f: u => { u.buffs.atkUp = 3; } }, samgye: { n: '인삼 삼계탕', ico: 'meal', c: 240, d: '다음 전투: 첫 4턴 동안 매턴 회복', f: u => { u.buffs.regen = 4; } }, pajeon: { n: '파전과 막걸리', ico: 'beer-stein', c: 180, d: '다음 전투: 책략 +25%', f: u => { const n = Math.round(u.mmp * .25); u.mmp += n; u.mp += n; } }, soboro: { n: '튀김 소보로 한 상자', ico: 'bread', c: 200, d: '다음 전투: 첫 3턴 방어가 오른다', f: u => { u.buffs.defUp = 3; } } };
{ const s0 = startBattle; startBattle = (S, picks, resume, plan) => { s0(S, picks, resume, plan); const m = !resume && G.meal && MEAL[G.meal]; if (!m) return; for (const u of B.units) if (u.hero) m.f(u); B.meal = G.meal; G.meal = 0; UI.hud(); setTimeout(() => UI.toast(`${m.n}의 힘! ${m.d.replace('다음 전투: ', '')}`), 700); }; }
