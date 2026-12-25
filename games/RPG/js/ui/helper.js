/* helper.js — 편의: 전직 표시와 전직 안내, 본진의 「지금 할 일」, 출진 전 군자금(보급), 추천 편성, 켜고 끄는 단추 */
'use strict';
/* ───── 전직 표시: 노랑은 장수, 파랑은 병사 ───── */
const upTag = id => { const c = G.chars[id], g = canUpG(c), t = canUpT(c); return g || t ? `<span class="prt">${g ? '<i class="g">장수 전직</i>' : ''}${t ? '<i class="t">병사 전직</i>' : ''}</span>` : ''; };
const nextWays = (c, g) => { const tbl = g ? CL : TR, now = g ? c.cl : c.tr.id, hist = g ? c.hist : c.tr.hist, opt = g ? classOpt : troopOpt; return Object.keys(tbl).filter(k => !hist.includes(k) && (g && now === 'returnee' ? tbl[k].t === 1 : tbl[k].pr.includes(now)) && !(g && (tbl[k].hero || tbl[k].t === 6) && !isHero(c.id))).map(k => ({ k, o: opt(c, k), K: tbl[k] })); };
const promoPanel = (c, g) => {
  const L = nextWays(c, g), ok = L.filter(q => q.o.ok); if (!L.length) return `<div class="prp end">${ic('trophy')}<div><b>${g ? '장수' : '병사'}의 마지막 병과입니다</b></div></div>`;
  if (ok.length) return `<div class="prp ok"><b class="h">${ic(g ? 'swords-emblem' : 'flying-flag')}지금 ${g ? '장수를' : '병사를'} 전직할 수 있습니다</b>${ok.slice(0, 6).map(q => `<button data-a="cls:${q.k}"><b>${q.K.n}</b><small>${'★'.repeat(q.K.diff)}</small><span>${q.o.cost ? `금 ${q.o.cost.toLocaleString()}` : '무료'}${q.o.seal ? ` · 승급패 ${q.o.seal}` : ''}</span></button>`).join('')}${ok.length > 6 ? `<small class="mr">아래에서 ${ok.length - 6}가지 더</small>` : ''}</div>`;
  const miss = q => q.o.R.filter(r => !r[1]), n = L.sort((a, b) => miss(a).length - miss(b).length)[0]; return `<div class="prp"><b class="h">${ic('hourglass')}다음 전직까지 — ${n.K.n}</b><ul class="req">${n.o.R.map(r => `<li class="${r[1] ? 'ok' : ''}">${r[0]}</li>`).join('')}</ul></div>`;
};

/* ───── 장수 목록 ───── */
UI.roster = () => {
  const O = G.order, up = O.filter(id => canUp(G.chars[id])), F_ = [['all', '모두'], ...Object.keys(KIND).map(k => [k, KIND[k].n])]; if (rosF === 'up' && !up.length) rosF = 'all';
  const L = O.filter(id => rosF === 'all' || (rosF === 'up' ? up.includes(id) : CL[G.chars[id].cl].k === rosF)).sort((a, b) => (a === G.me ? -1 : b === G.me ? 1 : 0) || (rosS === 'up' ? up.includes(b) - up.includes(a) || G.chars[b].lv - G.chars[a].lv : rosS === 'lv' ? G.chars[b].lv - G.chars[a].lv : rosS === 'gr' ? Grade.rank(a) - Grade.rank(b) || G.chars[b].lv - G.chars[a].lv : rosS === 'pw' ? power(G.chars[b]) - power(G.chars[a]) : (CH[a].role || '').localeCompare(CH[b].role || '')));
  reshow(topBar(`장수 ${O.length}`) + `<div class="wrap"><div class="fil"><button class="upf ${rosF === 'up' ? 'on' : ''}" data-a="rosf:up" ${up.length ? '' : 'disabled'}>전직 가능 <b>${up.length}</b></button>${F_.map(([k, n]) => `<button class="${rosF === k ? 'on' : ''}" data-a="rosf:${k}">${k === 'all' ? '' : ic(KIND[k].ico)}${n}</button>`).join('')}</div><div class="fil">${[['lv', '레벨순'], ['up', '전직 가능 먼저'], ['pw', '전투력순'], ['gr', '등급순'], ['kd', '나라별']].map(([k, n]) => `<button class="${rosS === k ? 'on' : ''}" data-a="ross:${k}">${n}</button>`).join('')}<button data-a="cmdrec">${ic('team-idea')}위임 추천대로</button><button data-a="skall">${ic('scroll-unfurled')}스킬 추천대로</button></div><div class="ros">${L.map(id => { const c = G.chars[id], m = c.cmd, K = CL[c.cl]; return `<button class="uc ${up.includes(id) ? 'cgo' : ''}" data-a="${up.includes(id) ? 'unitup' : 'unit'}:${id}">${pic(id)}${upTag(id)}${Dispatch.away(id) ? '<span class="awy">파견 중</span>' : ''}${c.pt > 0 ? `<span class="ptb">+${c.pt}</span>` : ''}${m ? `<span class="cmt2" style="--k:${CMD[m].col}">${ic(CMD[m].ico)}</span>` : ''}<b>${Grade.tag(id)}${CH[id].n}</b><small class="k">${ic(KIND[K.k].ico)}Lv.${c.lv} ${K.n}</small><small class="k t">${ic(KIND[TR[c.tr.id].k].ico)}${TR[c.tr.id].n}</small></button>`; }).join('') || '<p class="note">해당하는 장수가 없습니다.</p>'}</div></div>`, 'roster');
};
Object.assign(ACT, { unitup(id) { uiPage = ''; uWho = canUpG(G.chars[id]) ? 'g' : 't'; UI.unit(id, 'cl'); }, rosup() { rosF = 'up'; UI.roster(); }, ptall() { let n = 0; for (const id of G.order) { n += G.chars[id].pt; autoAlloc(G.chars[id]); } save(); Snd.sfx('gem'); UI.toast(`능력 포인트 ${n}을 모두 나눠 주었습니다`); UI.camp(); }, eqall() { let n = 0; for (const id of G.order) n += autoGear(G.chars[id]); save(); Snd.sfx('metal'); UI.toast(n ? `장비 ${n}개를 더 좋은 것으로 바꿨습니다` : '이미 가장 좋은 장비입니다'); UI.camp(); } });

/* ───── 본진: 지금 할 일 ───── */
const Todo = () => {
  const O = G.order, up = O.filter(i => canUp(G.chars[i])).length, pt = O.reduce((a, i) => a + G.chars[i].pt, 0), T_ = []; const eq = G.inv.filter(i => !wearing(i)).filter(i => { for (const id of O) { const c = G.chars[id]; if (!canWear(c, i)) continue; const k = CL[c.cl].k; for (const [q, , s] of SLOTS) if (s === IT[i.id].s) { const cur = inv(c.eq[q]); if (!cur || gscore(i, k) > gscore(cur, k) + .5) return 1; } } return 0; }).length;
  { const n = typeof Dispatch === 'object' ? Dispatch.ready().length : 0; if (n) T_.push(['disp', 'treasure-map', '파견 보고 듣기', n + '건', 'g']); } if (typeof Comp === 'object') { const n = Comp.open().length; if (n) T_.push(['complist', 'open-chest', '동료의 이야기', n + '명', 'g']); } if (up) T_.push(['rosup', 'swords-emblem', '전직하기', up + '명', 'g']); if (pt) T_.push(['ptall', 'star-medal', '능력 포인트 나누기', '+' + pt]); if (eq) T_.push(['eqall', 'knapsack', '더 좋은 장비 입히기', eq + '개']); if (bondN()) T_.push(['bond', 'hearts', '인연 이야기', bondN() + '명']);
  if (townOpen()) { const r = plots().filter(ripe).length, n = tvLv(); if (r) T_.push(['farm', 'wheat', '텃밭 거두기', r + '칸']); if (n < TVMAX && G.gold >= TVCOST[n]) T_.push(['hall', 'temple-gate', '마을 가꾸기', '가능']); }
  return T_.length ? `<div class="todo"><div class="sub">지금 할 일</div><div class="tds">${T_.map(([a, i, n, v, c]) => `<button class="${c || ''}" data-a="${a}">${ic(i)}<b>${n}</b><em>${v}</em></button>`).join('')}</div></div>` : '';
};
for (const [k, f] of [['farm', () => UI.farm()], ['hall', () => UI.hall()]]) if (!ACT[k]) ACT[k] = f;
{ const c0 = UI.camp; UI.camp = () => { c0(); const b = scr.querySelector('.btn.go'); if (b) b.insertAdjacentHTML('afterend', Todo()); }; }

/* ───── 군자금: 출진 전에 금으로 준비를 산다. 둘까지 고르고, 그 전투에만 쓰인다 ───── */
const Supply = (() => {
  const Z = { pick: [] }, near = S => (S.al || []).slice(S.max, S.max + 6);
  Z.L = {
    rice: ['군량 수레', 'wheat', '모두 3턴 동안 매턴 체력 회복', 240, 22, B => PLAN.buff('regen')(B)], drum: ['전고와 깃발', 'flying-flag', '모두 3턴 동안 공격 상승', 300, 30, B => PLAN.buff('atkUp')(B)],
    wood: ['목책과 방패', 'shield', '모두 3턴 동안 방어 상승', 280, 27, B => PLAN.buff('defUp')(B)], powder: ['화약 단지', 'flame', '모든 적 부대의 병사 2명 감소', 360, 38, B => PLAN.weaken(2)(B)],
    scout: ['척후대', 'spyglass', '적 세 부대가 첫 턴에 움직이지 못한다', 420, 42, B => PLAN.sleep(3)(B)], merc: ['의용병 고용', 'team-idea', '스스로 싸우는 동맹군 두 부대', 500, 62, 0]
  };
  Z.cost = (k, S) => { const q = Z.L[k]; return price(Math.round((q[3] + (S.lv || 1) * q[4]) / 10) * 10); }; Z.sum = S => Z.pick.reduce((a, k) => a + Z.cost(k, S), 0);
  Z.can = S => !S.trial && (mainWins() >= 2 || G.round > 1);
  Z.panel = S => Z.can(S) ? `<div class="sub">군자금 <small>${Z.pick.length}/2${Z.pick.length ? ` · 금 ${Z.sum(S).toLocaleString()}` : ''}</small></div><p class="note">이번 전투에만 쓰는 준비입니다. 고른 값은 출진할 때 냅니다.</p><div class="spy">${Object.keys(Z.L).filter(k => k !== 'merc' || near(S).length > 1).map(k => { const q = Z.L[k], c = Z.cost(k, S), on = Z.pick.includes(k); return `<button class="${on ? 'on' : ''}" data-a="sup:${k}" ${!on && (Z.pick.length > 1 || G.gold < Z.sum(S) + c) ? 'disabled' : ''}>${ic(q[1])}<b>${q[0]}</b><small>${q[2]}</small><em>${c.toLocaleString()}</em></button>`; }).join('')}</div>` : '';
  ACT.sup = k => { const i = Z.pick.indexOf(k); if (i >= 0) Z.pick.splice(i, 1); else if (Z.pick.length < 2) Z.pick.push(k); Snd.sfx('coin', .4); UI.depShow(); };
  { const f0 = UI.fight; UI.fight = async (...a) => { Z.go = dep && dep.S && Z.can(dep.S) ? { id: dep.S.id, k: Z.pick.filter(k => Z.L[k]) } : 0; Z.pick = []; return f0(...a); }; }
  { const s0 = startBattle; startBattle = (S, p, r, plan) => { const g = !r && Z.go && Z.go.id === S.id ? Z.go : 0; if (!r) Z.go = 0; if (!g || !g.k.length) return s0(S, p, r, plan); const c = g.k.reduce((a, k) => a + Z.cost(k, S), 0); if (G.gold < c) return s0(S, p, r, plan); G.gold -= c; G.spent = (G.spent || 0) + c; if (g.k.includes('merc')) { const [a, b] = near(S); S = { ...S, army: [...(S.army || []), ['F', 0, ...a, undefined, undefined, 'ally'], ['B', 0, ...b, undefined, undefined, 'ally']] }; } s0(S, p, r, plan); for (const k of g.k) if (Z.L[k][5]) Z.L[k][5](B); UI.toast(`군자금 ${c.toLocaleString()} — ${g.k.map(k => Z.L[k][0]).join(', ')}`); }; }
  return Z;
})();
/* 추천 편성: 전투력이 높은 순으로 담되, 치유 하나와 원거리 둘은 챙긴다 */
ACT.deprec = () => { const S = dep.S, O = G.order.filter(i => i !== G.me).sort((a, b) => power(G.chars[b]) - power(G.chars[a])), P = [G.me], put = (f, n) => { for (const i of O) { if (n <= 0 || P.length >= S.max) return; if (!P.includes(i) && f(G.chars[i])) { P.push(i); n--; } } }; if (S.max >= 5) { put(c => lineOf(c.cl) === 'doctor', 1); put(c => ['bow', 'mage', 'siege'].includes(CL[c.cl].k) && lineOf(c.cl) !== 'doctor', 2); put(c => ['foot', 'spear'].includes(CL[c.cl].k), 2); } put(() => 1, 99); dep.p = P; Snd.sfx('tap', .4); UI.toast('전투력과 병종을 고려해 편성했습니다'); UI.depShow(); };

/* ───── 소리 크기 ───── */
const volRow = () => ['bv', 'sv'].map((k, i) => `<div class="opt vol"><span>${['음악 크기', '효과음 크기'][i]}</span><input type="range" min="0" max="100" step="5" value="${G.opt[k] ?? 70}" data-vol="${k}" aria-label="${['음악 크기', '효과음 크기'][i]}"><b>${G.opt[k] ?? 70}</b></div>`).join('');
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.vol; if (!k || !G) return; G.opt[k] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; Snd.refresh(); }); document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.vol; if (!k || !G) return; if (k === 'sv') Snd.sfx('clash1'); save(); });
/* ───── 켜짐·꺼짐 단추를 한눈에 ───── */
{ const paint = () => document.querySelectorAll('.opt .btn').forEach(b => { const t = b.textContent.trim(); if (t === '켜짐' || t === '꺼짐') { b.classList.add('swt'); b.classList.toggle('off', t === '꺼짐'); } }), m0 = UI.modal; UI.modal = h => { const i = h.indexOf('data-o="sfx"'); if (i > 0 && G) { const j = h.indexOf('</div>', i) + 6; h = h.slice(0, j) + volRow() + h.slice(j); } m0(h); paint(); }; document.addEventListener('click', () => setTimeout(paint, 0)); }

/* 전투가 끝난 뒤 남아 있던 메뉴를 눌러도 탈이 없게 */
for (const k of ['stance', 'relay', 'eatopt', 'bossopt', 'quitb']) if (ACT[k]) { const f = ACT[k]; ACT[k] = (...a) => k === 'quitb' || k === 'stance' ? B && f(...a) : f(...a); }
