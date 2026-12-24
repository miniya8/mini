/* legacy.js — 회차 특전. 결말을 한 번이라도 보면, 새로 시작할 때 손때 묻은 장비 하나와 기억 몇 가지를 물려받는다
   물려받은 장비는 주인공의 레벨을 따라 천천히 깨어난다(rules 는 data/gear.js 의 legMul). 기억은 PERKS 에 한 줄씩 */
'use strict';
const PERKS = {
  purse: ['두둑한 전대', 'coins', '금 6,000을 갖고 시작한다', () => { G.gold += 6000; }],
  lunch: ['식지 않은 도시락', 'meal', '만두 6, 약초 6, 잔칫상 2를 챙겨 온다', () => { for (const [k, n] of [['bun', 6], ['herb', 6], ['feast', 2]]) G.use[k] = (G.use[k] || 0) + n; }],
  bond: ['낯익은 웃음', 'hearts', '새로 만나는 동료마다 인연 +1.5로 시작한다', () => { for (const i of G.order) if (i !== G.me) G.bond[i] = 1.5; }],
  learn: ['몸이 기억한다', 'swords-emblem', '모든 장수가 얻는 경험치 +15%'],
  again: ['한 번 더의 용기', 'hourglass', '전투마다 되감기를 한 번 더 쓴다(지옥 제외)'],
  pal: ['먼저 온 친구', 'village', '동네 친구 한 명이 처음부터 함께한다', () => { const id = PALS.find(p => !G.chars[p]); if (id) recruit(id, 1); }],
  seal: ['낡은 승급패', 'star-medal', '승급패 4개를 갖고 시작한다', () => { G.use.seal = (G.use.seal || 0) + 4; }]
};
const Legacy = (() => {
  const Z = {}; Z.ends = g => ((g && g.endings) || []).filter(i => ENDS[i] && !ENDS[i].rank.startsWith('조기')); Z.has = k => !!(G && G.leg && G.leg.p.includes(k)); Z.max = g => Math.min(PERKS_N, 2 + Math.floor((Z.ends(g).length - 1) / 2)); const PERKS_N = 5;
  Z.past = g => ({ end: g.lastEnd && !((ENDS[g.lastEnd] || { rank: '조기' }).rank.startsWith('조기')) ? g.lastEnd : Z.ends(g).slice(-1)[0], me: g.me, n: (g.past ? g.past.n : 0) + 1 });
  const worth = i => icost(i) * (1 + i.lv * .12);
  Z.gears = g => g.inv.filter(i => IT[i.id] && !(IT[i.id].u && !IT[i.id].rare)).sort((a, b) => worth(b) - worth(a)).slice(0, 12);
  Z.pick = (old, me) => new Promise(res => {
    const L = Z.gears(old), n = Z.max(old), S = { g: L[0] ? L[0].u : 0, p: [] }, box = document.createElement('div'); box.className = 'lgc'; document.body.append(box);
    const draw = () => { const y = box.scrollTop; box.innerHTML = `<div class="wrap"><h2 class="bh">두 번째 걸음</h2><p class="note">${CH[old.me].n}의 이야기를 끝까지 걸어 본 사람에게 주는 선물입니다. 본 결말 ${Z.ends(old).length}개.</p><div class="sub">손때 묻은 장비 하나</div>${L.length ? `<p class="note">${CH[me].n}의 레벨이 오를수록 천천히 제 힘을 되찾습니다. 팔거나 녹일 수 없습니다.</p><div class="lgg">${L.map(i => `<button class="li gr ${S.g === i.u ? 'on' : ''}" style="--gc:${gcol(i)}" data-g="${i.u}">${ic(IT[i.id].ico)}<div><b>${iname(i)}</b><small>${GRADE[qOf(i)][0]} · ${SN[IT[i.id].s]}</small></div></button>`).join('')}</div>` : '<p class="note">물려줄 만한 장비가 없습니다.</p>'}<div class="sub">남은 기억 ${S.p.length} / ${n}</div><p class="note">결말을 두 개 더 볼 때마다 하나씩, 다섯 개까지 늘어납니다.</p>${Object.keys(PERKS).map(k => `<button class="li ${S.p.includes(k) ? 'on' : ''}" data-p="${k}">${ic(PERKS[k][1])}<div><b>${PERKS[k][0]}</b><small>${PERKS[k][2]}</small></div>${S.p.includes(k) ? '<span class="r">✔</span>' : ''}</button>`).join('')}<div class="act lga"><button class="btn b2" data-k="0">빈손으로</button><button class="btn b3" data-k="1">걷기 시작한다</button></div></div>`; box.scrollTop = y; };
    draw(); box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; Snd.sfx('tap', .4); if (d.g) S.g = S.g === +d.g ? 0 : +d.g; else if (d.p) { const i = S.p.indexOf(d.p); if (i >= 0) S.p.splice(i, 1); else if (S.p.length < n) S.p.push(d.p); else return UI.toast(`기억은 ${n}개까지 고를 수 있습니다`); } else { box.remove(); return res(d.k === '1' ? { g: L.find(i => i.u === S.g), p: S.p, r: old.chars[old.me].lv } : { p: [], r: 0 }); } draw(); };
  });
  Z.apply = (o, past) => { G.past = past; G.leg = { p: [...o.p] }; for (const k of o.p) if (PERKS[k][3]) PERKS[k][3](); if (o.g) { const { u, ...i } = o.g; i.leg = clamp(o.r, 20, 60); i.u = G.uid++; G.inv.push(JSON.parse(JSON.stringify(i))); const c = G.chars[G.me], s = IT[i.id].s, q = s === 'r' ? 'r2' : s; if (canWear(c, i)) c.eq[q] = i.u; } };
  /* 새로 시작: 주인공을 고른 다음 물려받을 것을 정한다 */
  ACT.pickh = async (v, d) => { const old = G || load(), leg = old && Z.ends(old).length ? await Z.pick(old, v) : null, past = leg && Z.past(old); if (old && !G) G = old; Store.guard(null); newGame(+d, v); if (leg) Z.apply(leg, past); save(); scr.innerHTML = ''; await UI.comic(v); G.seen.comic = 1; UI.deploy(curStage()); UI.fight(); };
  /* 이야기의 끝에서 고르는 두 갈래 */
  ACT.ngp = async () => {
    const r = await UI.ask(`<h2>다시, 처음으로</h2><button class="li" data-r="a">${ic('infinity')}<div><b>함께 다시 걷는다</b><small>장수와 장비를 모두 데리고 ${G.round + 1}회차로. 적 레벨 +${G.round * 30}. 동료였던 다른 귀환자는 다시 만나면 그때의 힘 그대로 돌아온다</small></div></button><button class="li" data-r="b">${ic('scroll-unfurled')}<div><b>새 발걸음으로 걷는다</b><small>주인공을 새로 고르고 Lv.1부터. 장비 하나와 기억 ${Z.max(G)}개를 물려받는다</small></div></button><p class="note">어느 쪽이든 한 번 끝을 본 사람만 들을 수 있는 대사와 숨은 결말이 열립니다.</p>`, [['n', '아직', 'b2']]);
    if (r === 'b') { save(); const d = await UI.pickDiff(); return d === undefined || d === null || !/^\d$/.test(d) ? 0 : UI.heroSel(+d); } if (r !== 'a') return;
    G.past = Z.past(G); G.round++; G.susp = G.after = G.flow = null; Object.assign(G, { cleared: [], visited: [], path: [], flags: {}, shard: 0, route: '', node: START[G.me].node }); for (const k in G.seen) if (k.startsWith('hub_')) delete G.seen[k]; syncRivals(); save(); UI.camp();
  };
  { const g0 = gainExp; gainExp = (c, n) => g0(c, n * (Z.has('learn') ? 1.15 : 1)); const r0 = recruit; recruit = (id, lv) => { const had = G.chars[id]; r0(id, lv); if (!had && id !== G.me && Z.has('bond')) G.bond[id] = Math.max(G.bond[id] || 0, 1.5); }; const l0 = Rew.left; Rew.left = () => { const n = l0(); return B && Z.has('again') && REWN[G.diff] ? Math.max(0, REWN[G.diff] + 1 - (B.rew || 0)) : n; }; }
  /* 타이틀: 본 결말의 수 */ { const t0 = UI.title; UI.title = () => { t0(); const g = load(), n = g ? Z.ends(g).length : 0; if (!n) return; const b = scr.querySelector('[data-a=new]'), p = scr.querySelector('.ttl > p'); if (b) b.insertAdjacentHTML('beforeend', '<small style="opacity:.8;margin-left:6px">물려받을 것이 있습니다</small>'); if (p) p.textContent = `본 결말 ${n} / ${Object.keys(ENDS).length}`; }; }
  addEventListener('load', () => { const e0 = UI.ending; UI.ending = async E => { G.lastEnd = E.id; await e0(E); }; const j0 = UI.journey; UI.journey = () => { j0(); if (!G.past) return; const d = document.createElement('div'); d.innerHTML = `<div class="sub">두 번째 걸음</div><p class="note">지난 결말: ${ENDS[G.past.end] ? meT(ENDS[G.past.end].n) : '흐릿한 기억'} · 그때의 이름은 ${CH[G.past.me].n}${G.leg && G.leg.p.length ? `<br>물려받은 기억: ${G.leg.p.map(k => PERKS[k][0]).join(', ')}` : ''}</p>`; const w = scr.querySelector('.wrap'); w.insertBefore(d, w.children[1]); }; });
  return Z;
})();
