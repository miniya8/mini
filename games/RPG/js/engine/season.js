/* season.js — 대전의 사계절. 이야기가 흐르면 계절이 바뀐다: 서막 봄, 2막 앞 여름, 2막 뒤 가을, 3막 겨울, 결말 뒤 다시 봄
   나무와 땅의 빛깔, 흩날리는 것, 날씨가 나오는 비율, 하루의 길이, 작은 효과가 함께 바뀐다. 효과는 적에게도 같다 */
'use strict';
const SEASON = {
  spring: { n: '봄', ico: 'flower-emblem', col: '#ffb8d0', d: '벚꽃이 피었다', fx: '모든 부대가 매턴 책략 +1', say: '목척교 아래 벚꽃이 물 위로 떨어진다. 골목마다 문이 하나둘 열린다.' }, summer: { n: '여름', ico: 'sun', col: '#8ae07a', d: '장마와 매미', fx: '비가 자주 온다. 해가 길어 밤이 늦게 온다', say: '갑천 물이 불었다. 비가 그치면 매미가 울고, 매미가 그치면 비가 온다.' },
  autumn: { n: '가을', ico: 'wheat', col: '#ffb04a', d: '은행잎이 쌓인다', fx: '전투에서 얻는 금 +10%. 바람이 잦다', say: '만년동 은행나무가 한꺼번에 노래졌다. 빗자루 소리에 아침이 온다.' }, winter: { n: '겨울', ico: 'snowflake-1', col: '#bfe0ff', d: '첫눈이 내렸다', fx: '비 대신 눈이 온다. 해가 짧아 밤이 일찍 온다', say: '계룡산 머리가 하얗다. 연탄불 곁으로 세 나라 사람이 모여 앉는다.' }
};
const Season = (() => {
  const Z = {}, OUT = ['grass', 'city', 'dry', 'night'];
  Z.k = () => { if (!G || !G.node) return 'spring'; if (G.node === 'END' || ENDS[G.node]) return 'spring'; const a = act(G); if (a === 1) return 'spring'; if (a === 3) return 'winter'; return HUB[G.node] ? hubDone(HUB.act2) < HUB.act2.need / 2 ? 'summer' : 'autumn' : G.cleared.some(i => ACT2.includes(i)) ? 'autumn' : 'summer'; };
  Z.on = th => OUT.includes(th); Z.len = () => ({ summer: 8, winter: 4 }[Z.k()] || 6);
  /* 나무: 계절에 어울리는 종류로 바꾼다 */ Z.trees = th => !Z.on(th) ? null : { spring: ['cherry', 'cherry', '', 'willow', 'birch'], summer: ['', '', 'willow', 'birch', ''], autumn: ['maple', 'ginkgo', 'maple', 'ginkgo', ''], winter: ['bare', 'bare', '', 'bare'] }[Z.k()];
  Z.leaf = (c, th) => { if (!Z.on(th)) return c; const k = Z.k(); return k === 'autumn' ? mix(c, '#d88a2a', .62) : k === 'winter' ? mix(c, '#7a9a98', .5) : k === 'summer' ? mix(c, '#2f8a3a', .25) : mix(c, '#8ac85a', .25); };
  Z.wx = (L, th) => { if (!Z.on(th)) return L; const k = Z.k(); return k === 'summer' ? [...L, 'rain', 'rain'] : k === 'winter' ? L.map(q => q === 'rain' ? 'snow' : q).concat('snow') : k === 'autumn' ? [...L, 'wind'] : L; };
  Z.petal = d => ({ spring: d > .5 ? '#ffc4d6' : '#fff0f4', summer: d > .5 ? '#a8e07a' : '#d8f0a0', autumn: d > .6 ? '#f0b83a' : d > .3 ? '#e0702a' : '#c8402a', winter: '#ffffff' }[Z.k()]);
  /* 땅: 다 그린 지도 위에 계절의 빛과 떨어진 잎, 눈을 얹는다 */
  { const p0 = paintMap; paintMap = (M, th, seed, LM, reg) => {
    const cv_ = p0(M, th, seed, LM, reg); if (!G || !Z.on(th)) return cv_; const k = Z.k(), W = M[0].length, H = M.length, s = cv_.width / (W * T), c = cv_.getContext('2d'), R = mulberry((seed || 7) * 3 + 11); c.save(); c.setTransform(s, 0, 0, s, 0, 0); c.globalCompositeOperation = 'soft-light'; c.fillStyle = { spring: 'rgba(255,214,226,.22)', summer: 'rgba(90,190,90,.2)', autumn: 'rgba(240,150,40,.34)', winter: 'rgba(214,232,255,.62)' }[k]; c.fillRect(0, 0, W * T, H * T); c.globalCompositeOperation = 'source-over';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = M[y][x]; if (!'.pfs-+j'.includes(t)) continue; const X = x * T, Y = y * T, road = '-+j'.includes(t);
      if (k === 'winter') { const soft_ = (a, b, r, o) => { const g = c.createRadialGradient(a, b, 1, a, b, r); g.addColorStop(0, `rgba(244,249,255,${o})`); g.addColorStop(.55, `rgba(238,245,255,${o * .7})`); g.addColorStop(1, 'rgba(238,245,255,0)'); c.fillStyle = g; c.fillRect(a - r, b - r, r * 2, r * 2); }; soft_(X + T / 2, Y + T / 2, T * .92, road ? .13 : t === 'f' ? .08 : .4); if (!road && t !== 'f') for (let i = 0; i < 3; i++) soft_(X + R() * T, Y + R() * T, 10 + R() * 14, .3); }
      else { const n = k === 'autumn' ? (t === 'p' || t === 'f' ? 9 : 4) : k === 'spring' ? (t === 'p' || t === 'f' ? 6 : 2) : 0; for (let i = 0; i < n; i++) { c.fillStyle = Z.petal(R()); c.globalAlpha = .55 + R() * .4; c.save(); c.translate(X + R() * T, Y + R() * T); c.rotate(R() * 6.3); c.beginPath(); c.ellipse(0, 0, k === 'autumn' ? 3 : 2.2, 1.5, 0, 0, TAU); c.fill(); c.restore(); } c.globalAlpha = 1; } }
    c.restore(); return cv_; }; }
  /* 작은 효과: 봄 책략, 가을 금 */
  { const p0 = phaseStart; phaseStart = async side => { await p0(side); if (B && Z.k() === 'spring') for (const u of B.units) if (u.side === side && u.hp > 0) u.mp = Math.min(u.mmp, u.mp + 1); }; const g0 = goldMul; goldMul = lv => g0(lv) * (G && Z.k() === 'autumn' ? 1.1 : 1); }
  /* 계절이 바뀌면 본진에서 한 번 알리고, 작은 잔치를 연다 */
  const FEST = {
    spring: ['꽃놀이', '돗자리를 깔고 도시락을 편다', ['꽃잎을 맞으며 함께 먹는다', '모두의 인연 +0.4', g => bondAll(g, .4)], ['꽃잎 띄운 술을 담근다', '매실주 3', g => { g.use.wine = (g.use.wine || 0) + 3; }]], summer: ['냇가 천렵', '바지를 걷고 갑천에 들어간다', ['매운탕을 끓인다', '황제의 만찬 1', g => { g.use.feast = (g.use.feast || 0) + 1; }], ['물놀이로 더위를 잊는다', '모두의 능력 포인트 +1', g => ptAll(g, 1)]],
    autumn: ['추수 잔치', '볏단 사이로 북소리가 돈다', ['일손을 돕고 품삯을 받는다', '금', g => { g.gold += 300 + chapLv() * 60; }], ['말들에게 새 당근을 먹인다', '당근 6', g => { g.carrot = (g.carrot || 0) + 6; }]], winter: ['연탄 나르기', '언덕길에 사람들이 한 줄로 선다', ['끝까지 함께 나른다', '의 +1, 인연 +0.2', g => { eu(g); bondAll(g, .2); }], ['군고구마를 굽는다', '만두 4, 산삼 1', g => { g.use.bun = (g.use.bun || 0) + 4; g.use.ginseng = (g.use.ginseng || 0) + 1; }]]
  };
  Z.due = () => G && townOpen() && !(G.seas || []).includes(Z.k() + G.round);
  ACT.fest = async () => { const k = Z.k(), S = SEASON[k], F = FEST[k]; if (!Z.due()) return; const r = await UI.ask(`<div class="ssn" style="--k:${S.col}">${ic(S.ico)}<h2>${S.n} — ${F[0]}</h2><p>${S.say}</p><p>${F[1]}.</p><p class="note">${S.n} 동안: ${S.fx}</p></div>`, [['0', `${F[2][0]} (${F[2][1]})`], ['1', `${F[3][0]} (${F[3][1]})`]]); const q = F[2 + +r]; if (!q) return; G.seas = [...(G.seas || []), k + G.round]; q[2](G); Snd.sfx('gem'); save(); UI.toast(`${F[0]} — ${q[1]}`); UI.camp(); };
  Z.tag = () => { const S = SEASON[Z.k()]; return `<span class="stg" style="--k:${S.col}">${ic(S.ico)}<b>${S.n}</b>${S.d}</span>`; };
  { const c0 = UI.camp; UI.camp = () => { c0(); const b = scr.querySelector('.btn.go'); if (b && townOpen()) b.insertAdjacentHTML('afterend', Z.due() ? `<button class="li fest" style="--k:${SEASON[Z.k()].col}" data-a="fest">${ic(SEASON[Z.k()].ico)}<div><b>${SEASON[Z.k()].n}이 왔다 — ${FEST[Z.k()][0]}</b><small>${SEASON[Z.k()].fx}</small></div><span class="r">가 보기</span></button>` : Z.tag()); }; }
  return Z;
})();
