/* place.js — 직접 배치. 전장은 비어 있는 채로 시작하고, 아래 장수 카드를 골라 푸른 칸에 하나씩 세운다
   전장에 선 부대는 B.units, 아직 세우지 않은 부대는 B.pool 에 있다(중간에 꺼도 이어진다). 출전 한도는 B.S.max
   꼭 나가야 하는 사람(필수)을 모두 세워야 전투를 시작할 수 있다. 추천 배치는 근접은 앞, 활·계략은 뒤에 세운다 */
'use strict';
{
  const P = Place, run0 = Place.run, bench0 = Place.bench; let pre = {};
  const FARS = ['bow', 'mage', 'dance', 'siege'], pool = () => B.pool || [], placed = id => P.out().find(u => u.id === id), stored = id => pool().find(u => u.id === id);
  /* 카드에 보일 부대: 전장에 있거나, 기다리거나, 아직 부르지 않은 장수 */ const look = id => placed(id) || stored(id) || pre[id] || (pre[id] = (n => { const u = heroUnit(id, -9, -9); B.uid = n; return u; })(B.uid));
  P.ids = () => { const S = B.S, a = [...P.out(), ...pool()].map(u => u.id), rest = S.trial || S.raidx ? [] : bench0().filter(i => !a.includes(i)); const must = [...a, ...rest].filter(P.must); return [...new Set([...must, ...a, ...rest])]; };
  P.bench = () => bench0().filter(i => !stored(i));
  P.run = S => { pre = {}; if (!B.pooled) { B.pooled = 1; const H = B.units.filter(u => u.hero && !u.side); B.pool = H; B.units = B.units.filter(u => !H.includes(u)); } B.pool = B.pool || []; const r = run0(S), res = P.res; P.sel = null; P.pick = P.next(); P.res = () => { B.pool = []; pre = {}; G.last = P.out().map(u => u.id); res(); }; UI.hud(); return r; };
  P.next = () => { const L = P.ids().filter(i => !placed(i)); return P.out().length >= B.S.max ? '' : L.find(P.must) || pool().map(u => u.id).find(i => L.includes(i)) || ''; };
  const free = () => P.tiles.filter(([x, y]) => walkable(x, y) && !unitAt(x, y));
  /* 세우기: 새로 부른 장수는 모두가 받은 힘(식사, 군자금)을 함께 받는다 */
  const put = (id, x, y) => { let u = placed(id); if (!u) { u = stored(id); if (u) B.pool = pool().filter(v => v !== u); else { const L = [...P.out(), ...pool()], both = L.length ? Object.keys(L[0].buffs).filter(k => !BAD.includes(k) && L.every(v => v.buffs[k])) : []; u = heroUnit(id, x, y); for (const k of both) u.buffs[k] = Math.min(...L.map(v => v.buffs[k])); if (B.meal && MEAL[B.meal]) MEAL[B.meal].f(u); if (!u.fm && Stance.cur) try { u.fm = Stance.cur(G.chars[id]); } catch (e) { } } B.units.push(u); B.lv0[id] = G.chars[id].lv; } u.x = u.px = x; u.y = u.py = y; u.p0 = [x, y]; u.home = 0; const f = B.units.filter(v => v.side && v.hp > 0); if (f.length) u.flip = f.reduce((s, v) => s + v.x, 0) / f.length < x; return u; };
  const lift = u => { B.units = B.units.filter(v => v !== u); B.pool = [u, ...pool().filter(v => v !== u)]; delete B.lv0[u.id]; };
  const done = () => { Keep.put({ k: 'place' }); Snd.sfx('tap', .5); UI.hud(); };
  const full = () => UI.toast(`이번 전투는 최대 ${B.S.max}부대입니다. 먼저 한 부대를 내려 주세요`);
  P.tap = (x, y) => {
    const u = unitAt(x, y), mine = u && !u.side && u.hero, blue = P.tiles.some(t => t[0] === x && t[1] === y); if (u && !mine) { sel = { u, R: reach(u), mode: 'info' }; return UI.hud(); } if (sel) sel = null; const id = P.pick, me = id && placed(id);
    if (!id) { if (mine) { P.pick = u.id; Snd.pluck(u.uid % 6, .25); } else if (blue) UI.toast('아래에서 세울 장수를 먼저 고르세요'); return UI.hud(); }
    if (mine) { if (u.id === id) { P.pick = ''; return UI.hud(); } if (me) { const [a, b] = [me.x, me.y]; put(id, u.x, u.y); put(u.id, a, b); P.pick = ''; return done(); } if (P.must(u.id)) { P.pick = u.id; return UI.hud(); } lift(u); put(id, x, y); P.pick = P.next(); return done(); }
    if (!blue) { P.pick = me ? '' : id; if (!me) UI.toast('푸른 칸에만 세울 수 있습니다'); return UI.hud(); } if (!me && P.out().length >= B.S.max) return full(); put(id, x, y); P.pick = me ? '' : P.next(); done();
  };
  /* 추천 배치: 고른 순서대로 한도까지. 적에게 가까운 칸부터 근접 부대 */
  const auto = () => { const f = B.units.filter(u => u.side && u.hp > 0), cx = f.reduce((s, u) => s + u.x, 0) / (f.length || 1), cy = f.reduce((s, u) => s + u.y, 0) / (f.length || 1); const want = [...P.out().map(u => u.id), ...P.ids().filter(i => !placed(i)).sort((a, b) => P.must(b) - P.must(a) || !!stored(b) - !!stored(a) || look(b).lv - look(a).lv)].slice(0, B.S.max); for (const u of P.out()) lift(u); const T_ = free().sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy)).slice(0, want.length); want.sort((a, b) => FARS.includes(look(a).k) - FARS.includes(look(b).k) || look(b).st.def - look(a).st.def).forEach((id, i) => { if (T_[i]) put(id, ...T_[i]); }); P.pick = ''; done(); };
  P.act = (a, v) => {
    if (a === 'plcx') { P.pick = P.pick === v ? '' : v; const u = placed(v); if (u) focus(u); Snd.sfx('tap', .4); UI.hud(); return 1; } if (a === 'plcauto') { auto(); return 1; } if (a === 'plcclr') { for (const u of P.out()) lift(u); P.pick = P.next(); done(); return 1; }
    if (a === 'plcout') { const u = placed(v); if (u) { lift(u); P.pick = v; done(); } return 1; } if (a === 'plcinf') { const u = placed(v); if (u) UI.unitInfo(u); return 1; }
    if (a === 'plcgo') { const miss = P.ids().filter(i => P.must(i) && !placed(i)); if (miss.length) { P.pick = miss[0]; UI.toast(`${josa(CH[miss[0]].n, '을', '를')} 꼭 세워야 합니다`); UI.hud(); return 1; } const n = Math.min(B.S.max, P.ids().length, P.tiles.length) - P.out().length; (async () => { if (n > 0 && await UI.ask(`<h2>아직 ${n}부대를 더 세울 수 있습니다</h2><p>지금 ${P.out().length}부대로 전투를 시작할까요?</p>`, [['n', '더 세운다', 'b2'], ['y', '시작한다']]) !== 'y') return; sel = null; P.res(); })(); return 1; } return 0;
  };
  /* 옛 이름으로 부르는 곳이 있어 남겨 둔다 */ P.swap = id => P.act('plcx', id);
  const stat = (n, v, k = '') => `<span class="${k}"><small>${n}</small><b>${v}</b></span>`;
  const detail = id => { const u = look(id), c = G.chars[id], on = placed(id), K = KTRAIT[u.k], pt = pathTxt(u.cl), T_ = TR[u.tr], w = Object.keys(KIND).filter(q => KIND[q].beats.includes(u.k)); return `<div class="pld">${pic(id)}<div class="pi"><b><em>Lv.${u.lv}</em>${u.name}${P.must(id) ? '<i class="mu">필수</i>' : ''}${on ? '<i class="on">배치됨</i>' : ''}</b><small>${CL[u.cl].n} · ${KIND[u.k].n} · ${T_.n} Lv.${u.tlv}</small></div>${on ? `<div class="pb"><button class="btn b2 sm" data-h="plcinf:${id}">상세</button><button class="btn b2 sm" data-h="plcout:${id}" ${P.must(id) && P.out().length === 1 ? '' : ''}>내리기</button></div>` : ''}</div>
    <div class="pst">${stat('체력', Math.round(u.mhp))}${stat('공격', u.st.atk)}${stat('방어', u.st.def)}${stat('마방', mdfV(u))}${stat('지력', u.st.int)}${stat('민첩', u.st.agi)}${stat('이동', u.st.mov)}${stat('사거리', rngT(u, 1))}${stat('병사', u.nm + '명')}</div><p class="ptx"><b>${K.n}${pt ? ' · ' + pt.n : ''}</b> 강함 ${KIND[u.k].beats.map(q => KIND[q].n).join('·')} <span>약함 ${w.map(q => KIND[q].n).join('·')}</span></p>`; };
  P.bar = () => {
    const L = P.ids(), n = P.out().length, mx = B.S.max, id = P.pick; return `<div class="plc plz ${P.fold ? 'fold' : ''}"><div class="plh"><b>부대 배치</b><div class="pct"><span>${Array.from({ length: Math.min(mx, 16) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><em class="${n >= mx ? 'mx' : ''}">출전 ${n} / ${mx}</em></div><button class="ib" data-h="plcfold" aria-label="${P.fold ? '펴기' : '접기'}">${P.fold ? '▴' : '▾'}</button></div>
    ${P.fold ? '' : id ? detail(id) : `<p class="plt">${n ? '장수를 고르면 능력을 보고 자리를 옮길 수 있습니다. 전장의 부대를 눌러도 됩니다' : '아래에서 장수를 고르고 전장의 푸른 칸을 누르세요'}</p>`}
    <div class="plr plv">${L.map(i => { const u = look(i), on = placed(i); return `<button class="${on ? 'in' : ''} ${id === i ? 'pk' : ''} ${!on && n >= mx ? 'full' : ''}" data-h="plcx:${i}">${pic(i)}<em>Lv.${u.lv}</em><u>${ic(KIND[u.k].ico)}</u><b>${u.name}</b><small>${CL[u.cl].n}</small>${on ? '<i class="ok">✓</i>' : P.must(i) ? '<i class="mu">필수</i>' : ''}</button>`; }).join('')}</div>
    <div class="plb"><button class="btn b2" data-h="plcauto">추천 배치</button><button class="btn b2" data-h="plcclr" ${n ? '' : 'disabled'}>모두 내리기</button><button class="btn b2" data-h="stn" ${n ? '' : 'disabled'}>진형</button><button class="btn b3" data-h="plcgo" ${n ? '' : 'disabled'}>${ic('crossed-swords')}전투 시작</button></div></div>`;
  };
  /* 푸른 칸: 고른 장수가 있으면 빈칸이 또렷하게 숨 쉰다 */
  P.draw = (c, t) => { if (!P.on) return; const p = .5 + Math.sin(t * 4) * .5, me = P.pick && placed(P.pick); for (const [x, y] of P.tiles) { const u = unitAt(x, y); hl(c, x, y, u ? 'rgba(80,170,255,.16)' : `rgba(80,170,255,${P.pick ? .26 + p * .2 : .24})`, u ? 'rgba(190,225,255,.4)' : 'rgba(200,232,255,.95)'); if (!u && P.pick) { c.save(); c.strokeStyle = `rgba(255,255,255,${.35 + p * .5})`; c.lineWidth = 3; c.lineCap = 'round'; const X = (x + .5) * T, Y = (y + .5) * T, r = 8; c.beginPath(); c.moveTo(X - r, Y); c.lineTo(X + r, Y); c.moveTo(X, Y - r); c.lineTo(X, Y + r); c.stroke(); c.restore(); } } if (me) hl(c, me.x, me.y, `rgba(255,225,90,${.35 + p * .3})`, '#fff3b0'); };
}
