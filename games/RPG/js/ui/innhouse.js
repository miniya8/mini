/* innhouse.js — 주막의 고용과 훈련장
   고용 값 = 능력 등급 × 레벨 × 이미 고용한 사람 수. 첫 사람은 싸고, 부를수록 가파르게 오른다
   등급은 인물의 소질(여섯 능력과 성장률)만으로 매긴다. 레벨이나 장비와는 상관없다 */
'use strict';
const HGR = [['S', '#ff9a5a', 6.5], ['A', '#ffd24a', 3.2], ['B', '#8ad0ff', 1.6], ['C', '#9fe0a8', .9], ['D', '#a8b0c0', .5]];
const Hire = (() => {
  const Z = {}; let RANK = null; const mainOf = C => isMage(CL[C.cl].k) ? 3 : 1;
  /* 소질 점수: 주로 쓰는 공격 능력을 두 배로 치고 성장률을 곱한다 */ Z.score = id => { const C = CH[id], s = C.s, m = mainOf(C); return (s[0] * .34 + s[m] * 2 + s[2] * 1.2 + s[4] * .8 + s[5] * .5 + s[4 - m] * .3) * (.4 + C.gr * .6); };
  const rank = () => RANK || (RANK = (L => { const o = Object.fromEntries(L.map((id, i) => [id, i / L.length])); /* 새 사람은 예전 등급표 사이에 끼워 본다 */ for (const id of COMMON) if (o[id] === undefined) o[id] = L.filter(q => Z.score(q) > Z.score(id)).length / L.length; return o; })([...COMMON0].sort((a, b) => Z.score(b) - Z.score(a)))); Z.gr = id => { const q = rank()[id] ?? .5; return q < .07 ? 0 : q < .24 ? 1 : q < .52 ? 2 : q < .8 ? 3 : 4; };
  Z.lv = () => Math.max(1, Math.min(G.chars[G.me].lv - 1, chapLv())); Z.n = () => G.hires || 0; Z.up = () => Math.pow(1.38, Z.n());
  Z.cost = id => { const f = rank()[id] ?? .5, base = 90 + Z.lv() * 42; return Math.max(50, Math.round(price(base * HGR[Z.gr(id)][2] * (1.12 - f * .24) * Z.up()) / 10) * 10); };
  const memo = {}; Z.pre = id => { const k = id + Z.lv(); return memo[k] || (memo[k] = (() => { const c = newChar(id, Z.lv()); const e = c.pt; c.pt = e; autoAlloc(c); return { c, pw: power(c), s: calc(c) }; })()); };
  const avg = () => { const L = G.order.map(i => power(G.chars[i])); return L.reduce((a, b) => a + b, 0) / L.length; };
  Z.card = id => {
    const C = CH[id], { c, pw, s } = Z.pre(id), K = CL[c.cl], g = HGR[Z.gr(id)], cost = Z.cost(id), no = G.gold < cost || G.town.hired, m = isMage(K.k) ? 'int' : 'atk', d = pw - avg();
    return `<div class="hire" style="--k:${g[1]}"><div class="hh">${pic(id)}<i class="hg">${g[0]}</i><div><b>${C.n}<small>${C.role || ''}</small>${C.nw ? ' <em class="nwt">새 얼굴</em>' : ''}</b><p>${ic(KIND[K.k].ico)}${K.n} <span>Lv.${c.lv}</span> · 병사 ${TR[c.tr.id].n}</p><p class="hp2">전투력 <b>${pw.toLocaleString()}</b> <small class="${d >= 0 ? 'up' : 'dn'}">우리 평균보다 ${d >= 0 ? '+' : ''}${Math.round(d)}</small></p></div></div>
      <div class="hs">${[['체력', s.hp, 420], [m === 'int' ? '지력' : '공격', s[m], 150], ['방어', s.def, 120], ['민첩', s.agi, 110]].map(([n, v]) => `<span>${n}<b>${v}</b></span>`).join('')}<span>이동<b>${s.mov}</b></span><span>사거리<b>${s.rng[0] === s.rng[1] ? s.rng[0] : s.rng.join('~')}</b></span></div>
      <p class="hd">${C.d || ''}</p><p class="hd"><b>${PS[C.ps] ? PS[C.ps][0] : '특기 없음'}</b> ${PS[C.ps] ? PS[C.ps][1] : ''}</p>${ARM_[id] ? `<p class="hd"><b>${ARM_[id].wn}</b> ${WPK[ARM_[id].pk][1]}. 고유기 「${ARM_[id].n}」</p>` : ''}${c.sk.length ? `<p class="hd">스킬 ${c.sk.map(k => SK[k].n).join(', ')}</p>` : ''}<button class="btn sm" data-a="hire:${id}" ${no ? 'disabled' : ''}>${ic('coins')}${cost.toLocaleString()}에 고용</button></div>`;
  };
  Z.panel = () => { const L = hireList().sort((a, b) => Z.gr(a) - Z.gr(b)); return `<div class="sub">떠도는 무장 <small>지금까지 ${Z.n()}명 고용</small></div><p class="note">값은 타고난 소질 등급(S~D)과 레벨로 정해지고, 한 명을 부를 때마다 다음 값이 38%씩 오릅니다. ${G.town.hired ? '오늘은 이미 한 사람과 잔을 나눴습니다.' : '전투 한 번마다 한 사람까지 부를 수 있습니다.'}</p>${L.map(Z.card).join('') || '<p class="note">오늘은 손님이 없습니다.</p>'}`; };
  ACT.hire = async id => { townDay(); const c = Z.cost(id); if (G.gold < c || G.town.hired || G.chars[id]) return; const lv = Z.lv(); await UI.talk([`${id}|${pick(CH[id].cry)} …마침 갈 곳을 찾던 참이오.`, { semini: 'me:smile|밥부터 먹어요. 밥값은 외상… 아니, 오늘은 진짜 제가 쏩니다!', honggu: 'me|계약서 두 장. 여기 서명, 여기 도장.', hadori: 'me|밥 잘 먹어요? 그럼 됐어요.', changgwoni: 'me:shock|진짜 본인이세요?! 사인부터…!' }], 'hill'); G.gold -= c; G.town.hired = 1; G.hires = Z.n() + 1; await UI.joinCard(id, lv); save(); UI.inn(); };
  return Z;
})();
/* ───── 훈련장: 뒤처진 동료를 끌어올리는 곳. 이야기보다 앞서게 하지는 못한다 ───── */
const Dojo = (() => {
  const Z = {}; Z.max = () => tvLv() >= 4 ? 3 : 2; Z.cap = () => Math.max(1, Math.min(G.chars[G.me].lv, chapLv()) - 1); Z.cost = c => price(Math.round((80 + c.lv * 48) / 10) * 10);
  /* 한 번에 얻는 양: 많이 뒤처졌을수록 크다. 한 레벨을 넘지 않는다 */ Z.gain = c => Math.round(xpNeed(c.lv) * clamp(.35 + (Z.cap() - c.lv) * .12, .35, .95));
  UI.dojo = () => { const d = townDay(), left = Z.max() - d.train, cap = Z.cap(), done = d.trd || []; show(topBar('훈련장', 'town') + `<div class="wrap"><p class="note">이야기에 뒤처진 동료가 따라오도록 돕는 곳입니다. Lv.${cap}까지만 훈련할 수 있고, 많이 뒤처졌을수록 빨리 늡니다. 전투 한 번마다 ${Z.max()}명, 한 사람은 한 번씩. <b>남은 횟수 ${Math.max(0, left)}</b></p>${G.order.filter(i => i !== G.me).sort((a, b) => G.chars[a].lv - G.chars[b].lv).map(id => { const c = G.chars[id], z = Z.cost(c), full = c.lv >= cap, dn = done.includes(id), no = full || dn || left <= 0 || G.gold < z; return `<button class="li" data-a="drill:${id}" ${no ? 'disabled' : ''}>${pic(id, 'style="width:52px;height:52px;flex:none"')}<div><b>${CH[id].n}</b><small>Lv.${c.lv} ${CL[c.cl].n} · ${c.exp}/${xpNeed(c.lv)}${full ? '' : ` · 경험치 +${Z.gain(c)}`}</small></div><span class="r">${full ? '충분하다' : dn ? '오늘 끝' : z.toLocaleString()}</span></button>`; }).join('')}</div>`, 'dojo'); };
  ACT.drill = id => { const c = G.chars[id], d = townDay(), z = Z.cost(c); d.trd = d.trd || []; if (c.lv >= Z.cap() || d.train >= Z.max() || d.trd.includes(id) || G.gold < z) return; const n = Z.gain(c), l0 = c.lv; G.gold -= z; d.train++; d.trd.push(id); gainExp(c, n); if (c.tr.lv < Z.cap()) gainTroopExp(c, n); autoAlloc(c); Snd.sfx('heavy1'); Snd.sfx('metal'); UI.toast(`${CH[id].n} 경험치 +${n}${c.lv > l0 ? ` · Lv.${c.lv}` : ''}`); save(); UI.dojo(); };
  return Z;
})();
