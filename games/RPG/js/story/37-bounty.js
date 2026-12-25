/* 37-bounty.js — 의뢰의 보수. 등급마다 정해진 몫(값어치)은 지키고, 무엇으로 주는지는 의뢰마다 새로 정한다
   같은 부탁이라도 붙을 때마다 갈래(WAY), 물건, 두둑한 정도가 다르다. 게시판에 붙어 있는 동안과 껐다 켠 뒤에는 바뀌지 않는다(의뢰 번호와 G.qsd 로 정한다)
   갈래를 더하려면 WAY 에 한 줄, 물건을 더하려면 POOL 에 한 줄 */
'use strict';
const Bounty = (() => {
  const Z = {};
  /* 갈래: 이름, 아이콘, 빛깔, 붙는 몫, 낮은 등급 한계, 물건마다 뽑힐 몫 */
  const WAY = [
    { n: '고른 보수', ico: 'swap-bag', c: '#c9cbd6', w: 20, rk: 0, p: { gear: 3, ore: 3, soul: 2, food: 3, pill: 2, book: 2, train: 1, feed: 1, gold: 1 } },
    { n: '금화 자루', ico: 'coins', c: '#ffd84a', w: 12, rk: 0, p: { gold: 9, food: 2, ore: 1, gear: 1 } },
    { n: '무구 상자', ico: 'breastplate', c: '#6cb8ff', w: 16, rk: 1, p: { gear: 12, ore: 2, pill: 1 } },
    { n: '대장간의 답례', ico: 'stone-block', c: '#b8c4d8', w: 12, rk: 0, p: { ore: 11, gear: 2, pill: 1 } },
    { n: '약재 꾸러미', ico: 'herbs-bundle', c: '#7fe08f', w: 11, rk: 0, p: { food: 7, pill: 7, feed: 1 } },
    { n: '동네 잔칫상', ico: 'meal', c: '#ffb06a', w: 8, rk: 0, p: { food: 12, feed: 3, gold: 2 } },
    { n: '수련의 비결', ico: 'tied-scroll', c: '#9ae0d8', w: 10, rk: 1, p: { train: 6, book: 8, pill: 2 } },
    { n: '마구간의 선물', ico: 'horseshoe', c: '#d8b07a', w: 6, rk: 0, p: { feed: 10, food: 2, gear: 1 } },
    { n: '영웅의 넋', ico: 'flame', c: '#c890ff', w: 9, rk: 2, p: { soul: 12, ore: 2, book: 1 } },
    { n: '감춰 둔 보물', ico: 'locked-chest', c: '#ff9d52', w: 7, rk: 3, p: { rare: 12, gear: 3, soul: 2, book: 1 } }
  ];
  /* 물건: 부류, 이름표, 하나의 값어치, 한 번에 뽑을 수, 낮은 등급, 높은 등급, 한 의뢰의 한도 */
  const use = (g, k, n, lo = 0, hi = 6, cap = 6) => ({ g, k, n, lo, hi, cap, v: () => USE[k].cost });
  const POOL = [use('food', 'bun', 2, 0, 3), use('food', 'herb', 2, 0, 3), use('food', 'wine', 2, 0, 4), use('food', 'ginseng', 1, 1), use('food', 'soju', 1, 1), use('food', 'feast', 1, 1),
    use('pill', 'power', 1), use('pill', 'iron', 1), use('pill', 'wind', 1), use('pill', 'smoke', 1, 1), use('book', 'scroll', 1, 1, 6, 4), use('book', 'seal', 1, 2, 6, 3),
    { g: 'ore', k: 'ore', n: 3, lo: 0, hi: 6, cap: 60, v: lv => 52 + lv * 5.6 }, { g: 'soul', k: 'soul', n: 1, lo: 2, hi: 6, cap: 6, v: lv => 700 + lv * 90 },
    { g: 'feed', k: 'carrot', n: 3, lo: 0, hi: 6, cap: 15, v: () => 45 }, { g: 'train', k: 'pt', n: 1, lo: 1, hi: 6, cap: 3, v: lv => 260 + lv * 55 }, { g: 'gold', k: 'gold', n: 1, lo: 0, hi: 6, cap: 9, v: lv => 90 + lv * 26 }];
  /* 등급마다 나올 수 있는 장비의 최소 등급 [낮은 쪽, 높은 쪽]과 얻는 곳 */
  const GQ = [[0, 1], [0, 1], [1, 2], [1, 3], [2, 3], [3, 4], [3, 4]], SRC = ['drop', 'hunt', 'hunt', 'hunt', 'hunt', 'raid', 'raid'], SURE = [0, 0, 0, 0, 3, 3, 4];
  const gv = (q, lv) => (54 + Math.pow(lv, 1.55) * 26) * [.5, .8, 1.4, 2.4, 4, 6][q], worth = (b, lv) => Object.entries(b.items || {}).reduce((s, [k, n]) => s + (USE[k] ? USE[k].cost * n : 0), 0) + (b.gear || []).reduce((s, g) => s + (g[0] === 'id' ? 0 : gv(g[1], lv)), 0) + (b.ore || 0) * (52 + lv * 5.6) + (b.soul || 0) * (700 + lv * 90);
  const seed = id => { if (!G.qsd) G.qsd = 1 + (Math.random() * 1e9 | 0); let h = G.qsd ^ (G.round || 1) * 7919; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h; };
  const draw = (R, L) => { let q = R() * L.reduce((s, e) => s + e[1], 0); for (const e of L) if ((q -= e[1]) < 0) return e[0]; return L[L.length - 1][0]; };
  /* base 의 값어치만큼을 새로 나눈다. 두둑함은 0.85~1.25배, 열에 하나는 1.7배 */
  Z.mix = (base, rk, lv, id, o = {}) => {
    const R = mulberry(seed(id)), W = draw(R, WAY.filter(w => rk >= w.rk).map(w => [w, w.w])), big = R() < .1, V0 = worth(base, lv), out = { items: {}, gear: [], ore: 0, soul: 0, carrot: 0, pt: 0, gold: 0, way: W, big: big ? 1 : 0 }, got = {}, kinds = new Set(); let V = V0 * (big ? 1.7 : .85 + R() * .4) - 0;
    const slot = () => R() < .45 ? draw(R, [['w', 3], ['a', 3], ['h', 2], ['r', 4]]) : '', gear = q => { const s = slot(); out.gear.push([SRC[rk], q, ...(s ? [s] : [])]); V -= gv(q, lv); };
    /* 영웅 등급부터는 등급에 걸맞은 장비 하나를 꼭 준다 */ const sure = o.sure ?? SURE[rk]; if (sure) gear(sure);
    if (W.p.rare) { const L = Object.values(IT).filter(I => I.rare && I.rare < 90 && I.rare <= lv + 2 && I.rare >= lv - 14); if (L.length) { const I = L[R() * L.length | 0]; out.gear.push(['id', I.id]); V -= Math.min(V * .7, (I.price || 3000) * .8); } }
    for (let i = 0; i < 40 && V > 0; i++) {
      const c = Object.entries(W.p).filter(([g]) => g === 'gear' ? out.gear.length < (rk > 3 ? 4 : 3) && V >= gv(GQ[rk][0], lv) * .8 : POOL.some(q => q.g === g && ok(q))); if (!c.length) break; /* 첫 물건은 갈래에 어울리는 것으로 */ const main = i ? null : c.find(e => e[1] === Math.max(...Object.values(W.p)) && e[1] > 3), g = main ? main[0] : draw(R, c);
      if (g === 'gear') { let q = GQ[rk][0] + (R() * (GQ[rk][1] - GQ[rk][0] + 1) | 0); while (q > GQ[rk][0] && gv(q, lv) > V * 1.15) q--; gear(q); continue; }
      const q = draw(R, POOL.filter(q => q.g === g && ok(q)).map(q => [q, 1])), n = Math.min(q.n, q.cap - (got[q.k] || 0)); got[q.k] = (got[q.k] || 0) + n; kinds.add(q.k); V -= q.v(lv) * n;
    }
    function ok(q) { return rk >= q.lo && rk <= q.hi && (got[q.k] || 0) < q.cap && (kinds.has(q.k) || kinds.size < 5) && V >= q.v(lv) * q.n * .7; }
    if (got.gold) { out.gold = got.gold * (90 + lv * 26); delete got.gold; } /* 나누고 남은 자투리는 금으로 */ if (V > 0) out.gold += Math.min(V * .5, (170 + lv * 52) * RKGOLD[rk] * .6); out.gold = Math.round(out.gold / 10) * 10;
    for (const k in got) if (USE[k]) out.items[k] = got[k]; else out[k] = got[k]; return out;
  };
  const GN = { w: '무기', a: '갑옷', h: '투구', r: '장신구' }, QN = ['', '고급 이상 ', '희귀 이상 ', '영웅 이상 ', '유물 이상 ', '전설 이상 '];
  Z.text = (S, feed = 0) => { const b = S.bt || {}, T_ = {}, car = (b.carrot || 0) + feed; for (const [k, q, s] of S.gear || []) { const t = k === 'id' ? `「${IT[q].n}」` : QN[q] + (GN[s] || '장비'); T_[t] = (T_[t] || 0) + 1; } return [...Object.entries(T_).map(([t, n]) => t[0] === '「' ? t : `${t} ${n}`), ...Object.entries(S.items || {}).map(([k, v]) => USE[k] ? `${USE[k].n} ${v}` : IT[k] ? IT[k].n : ''), b.ore ? `강화석 ${b.ore}` : '', b.soul ? `영웅혼 ${b.soul}` : '', b.pt ? `출전한 모두 수련치 ${b.pt}` : '', car ? `당근 ${car}` : ''].filter(Boolean).join(', '); };
  Z.tag = S => S.bt ? `<small class="bty" style="--k:${S.bt.way.c}">${ic(S.bt.way.ico)}${S.bt.way.n}${S.bt.big ? '<b>두둑한 보수</b>' : ''}</small>` : '';
  /* 재료와 수련치를 건넨다. 소모품, 장비, 금은 승리 화면이 준다 */
  Z.pay = b => { if (!b) return; const T_ = []; if (b.ore) { addMat('ore', b.ore); T_.push(`강화석 ${b.ore}`); } if (b.soul) { addMat('soul', b.soul); T_.push(`영웅혼 ${b.soul}`); } if (b.carrot) { G.carrot = (G.carrot || 0) + b.carrot; T_.push(`당근 ${b.carrot}`); } if (b.pt) { for (const i of G.last || []) if (G.chars[i]) { G.chars[i].pt += b.pt; autoAlloc(G.chars[i]); } T_.push(`출전한 모두 수련치 ${b.pt}`); } if (T_.length) { UI.toast(`의뢰 보수: ${T_.join(', ')}`); Snd.sfx('gem', .7); } };
  const dress = (S, b) => { const g0 = S.gain; S.bt = b; S.gold += b.gold; S.gain = g => { if (g0) g0(g); Z.pay(b); }; return S; };
  /* 토벌과 현상 수배: 본래의 몫에 재료 조금을 더해 새로 나눈다 */
  Z.hunt = (S, rk) => { S = { ...S }; const b = Z.mix({ items: S.items, gear: S.gear, ore: [2, 4, 6, 9][rk] }, rk, S.lv, S.id, { sure: S.raid ? 3 : 0 }); S.items = b.items; S.gear = b.gear; dress(S, b); S.rw = Z.text(S); return S; };
  /* 사연이 있는 의뢰: 약속한 물건은 그대로 두고 등급의 몫만 새로 정한다 */
  Z.story = (S, rk) => { const b = Z.mix({ items: [{ bun: 2 }, { wine: 2 }, { feast: 1 }, { ginseng: 2 }][rk], gear: [[], [], [['hunt', 1]], [['hunt', 2]]][rk], ore: [1, 2, 4, 6][rk] }, rk, S.lv, S.id), own = S.rw; const items = { ...(S.items || {}) }; for (const k in b.items) items[k] = (items[k] || 0) + b.items[k]; const extra = Z.text({ items: b.items, gear: b.gear, bt: b }); S.items = items; S.gear = [...(S.gear || []), ...b.gear]; dress(S, b); S.rw = [own, extra].filter(Boolean).join(', '); return S; };
  Z.WAY = WAY; Z.worth = worth; return Z;
})();
