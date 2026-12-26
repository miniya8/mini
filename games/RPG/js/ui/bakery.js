/* bakery.js — 특별 상인: 대전의 빵집 「성심당」 빵수레
   전투 네 번마다 한 번 마을과 본진에 들르고, 가끔 전장 한가운데에도 나타난다.
   빵은 전투에서 먹는 도구(USE), 한 상은 다음 전투의 시작 효과(G.feast), 비법은 영구 강화
   가게 이름을 바꾸려면 아래 BAKERY.n 한 곳만 고치면 된다 */
'use strict';
const BAKERY = { n: '성심당', who: 'baker', every: 4, first: 2 };
Object.assign(USE, {
  soboro: { n: '튀김소보로', d: '체력 30% 회복, 공격 상승 3턴', cost: 190, ico: 'bread', hp: .3, up: [['atkUp', 3]], bread: 1, q: '겉은 바삭, 속은 팥. 대전에 왔으면 이것부터' },
  buchu: { n: '판타롱 부추빵', d: '체력 30% 회복, 방어 상승 3턴, 상태이상 해제', cost: 190, ico: 'bread', hp: .3, clean: 1, up: [['defUp', 3]], bread: 1, q: '부추와 달걀이 꽉. 한 끼로도 든든하다' },
  baguette: { n: '명란바게트', d: '필살 +25%와 이동 +2, 3턴', cost: 240, ico: 'bread', up: [['focus', 3], ['spd', 3]], bread: 1, q: '짭조름한 한 입에 발끝까지 힘이 돈다' },
  meari: { n: '보문산 메아리', d: '책략 35 회복, 3턴 동안 매턴 책략 +3', cost: 240, ico: 'bread', mp: 35, up: [['flow', 3]], bread: 1, q: '겹겹이 뜯어 먹다 보면 머리가 맑아진다' },
  siru: { n: '딸기시루', d: '체력과 병사 모두 회복, 보호막과 재생 3턴', cost: 620, ico: 'bread', hp: 1, up: [['ward', 3], ['regen', 3]], bread: 1, q: '들어 올리는 데 두 손이 필요한 케이크' }
});
const FEAST = {
  gang: { n: '소보로 한 판', d: '다음 전투 시작부터 모두 공격 상승 3턴', ico: 'crossed-swords', up: [['atkUp', 3]], cost: .9 },
  bang: { n: '시루 한 상', d: '다음 전투 시작부터 모두 보호막 3턴', ico: 'shield', up: [['ward', 3]], cost: 1 },
  gil: { n: '도시락 꾸러미', d: '다음 전투 시작부터 모두 이동 +2 두 턴, 매턴 책략 +3 네 턴', ico: 'walking-boot', up: [['spd', 2], ['flow', 4]], cost: .8 }
};
const Bakery = (() => {
  const Z = {}, S = () => { const d = townDay(); return d.bk = d.bk || { n: { soboro: 3, buchu: 3, baguette: 2, meari: 2, siru: 1 }, yeast: 1, butter: 1 }; };
  Z.open = () => !!G && G.stat.battle >= BAKERY.first && G.stat.battle % BAKERY.every === BAKERY.first % BAKERY.every;
  Z.next = () => { const m = (BAKERY.first - G.stat.battle % BAKERY.every + BAKERY.every) % BAKERY.every; return m || BAKERY.every; };
  const base = () => 260 + Math.max(1, chapLv()) * 55, fee = k => price(Math.round(base() * FEAST[k].cost * foodUp('feast') / 10) * 10), yc = () => price(900 + (G.yeast || 0) * 700), bc = i => price(Math.round(upCost(i) * 1.6 / 10) * 10);
  /* 빵수레 그림 */
  Z.paint = (x, w, h, t) => {
    const F = (col, f) => { x.fillStyle = col; x.beginPath(); f(x); x.fill(); }, L = (col, lw, f) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); f(x); x.stroke(); }, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffcf8a'); g.addColorStop(.55, '#f4a566'); g.addColorStop(.56, '#b88a62'); g.addColorStop(1, '#8a6446'); x.fillStyle = g; x.fillRect(0, 0, w, h); const k = h / 200, cx_ = w * .56, y = h * .88;
    /* 뒤편 은행동 거리 */ for (let i = 0; i < 9; i++) { const a = i * w / 8 - 20, b = (46 + (i * 37 % 50)) * k; F(i % 2 ? 'rgba(150,90,80,.35)' : 'rgba(170,110,90,.35)', q => q.rect(a, h * .56 - b, w / 8 - 4, b)); for (let v = 0; v < 6; v++) F('rgba(255,235,170,.5)', q => q.rect(a + 6 + v % 3 * 12, h * .56 - b + 9 + (v / 3 | 0) * 14, 6, 7)); }
    x.save(); x.translate(cx_, y); x.scale(k, k); F('rgba(40,20,20,.3)', q => q.ellipse(0, 4, 118, 11, 0, 0, TAU));
    for (const a of [-70, 70]) { F('#3a2418', q => q.arc(a, -12, 17, 0, TAU)); F('#c8904a', q => q.arc(a, -12, 13, 0, TAU)); L('#6a4224', 3, q => { for (let i = 0; i < 4; i++) { const r = i * TAU / 8 + t * .2; q.moveTo(a - Math.cos(r) * 13, -12 - Math.sin(r) * 13); q.lineTo(a + Math.cos(r) * 13, -12 + Math.sin(r) * 13); } }); F('#e8c07a', q => q.arc(a, -12, 4, 0, TAU)); }
    F('#2a1a18', q => q.roundRect(-104, -76, 208, 58, 7)); F('#a8482f', q => q.roundRect(-101, -73, 202, 52, 5)); F('#c8603f', q => q.roundRect(-101, -73, 202, 18, 5)); F('#fff2d8', q => q.roundRect(-44, -50, 88, 24, 5)); x.fillStyle = '#8a2a1a'; x.font = '18px "Black Han Sans",sans-serif'; x.textAlign = 'center'; x.fillText(BAKERY.n, 0, -31.5);
    F('#3a2418', q => { q.rect(-100, -150, 6, 78); q.rect(94, -150, 6, 78); }); /* 진열대 두 층 */ for (const s of [-84, -112]) { F('#7a4a28', q => q.rect(-94, s, 188, 6)); F('#b87a44', q => q.rect(-94, s, 188, 2)); }
    const bun = (a, b, r, c0, c1) => { F('#5a2e14', q => q.ellipse(a, b, r + 1.4, r * .72 + 1.4, 0, 0, TAU)); F(c0, q => q.ellipse(a, b, r, r * .72, 0, 0, TAU)); F(c1, q => q.ellipse(a - r * .15, b - r * .25, r * .6, r * .32, 0, 0, TAU)); }; for (let i = 0; i < 8; i++) { const a = -80 + i * 14; bun(a, -90, 8, '#c8782a', '#f0b45a'); for (let v = 0; v < 5; v++) F('#f8d08a', q => q.arc(a - 4 + v * 2, -93 + v % 2 * 3, 1.3, 0, TAU)); } for (let i = 0; i < 4; i++) { const a = 42 + i * 14; x.save(); x.translate(a, -92); x.rotate(-.5); F('#5a2e14', q => q.roundRect(-14, -5, 28, 9, 5)); F('#d89a4a', q => q.roundRect(-13, -4, 26, 7, 4)); L('#fbe0a8', 1.4, q => { for (const v of [-8, -2, 4]) { q.moveTo(v, -3); q.lineTo(v + 3, 2); } }); x.restore(); }
    for (let i = 0; i < 6; i++) { const a = -80 + i * 17; bun(a, -119, 9, '#d8a04a', '#f8dc9a'); L('#5a9a3a', 1.6, q => { q.moveTo(a - 5, -120); q.lineTo(a - 1, -118); q.moveTo(a + 1, -121); q.lineTo(a + 4, -118); }); } /* 딸기시루 */ F('#5a2e14', q => q.rect(36, -141, 48, 30)); for (let r = 0; r < 3; r++) { F(r % 2 ? '#fff4ec' : '#6a3420', q => q.rect(38, -121 - r * 8, 44, 8)); for (let i = 0; i < 5; i++) F('#e8304a', q => q.arc(42 + i * 9, -117 - r * 8, 3, 0, TAU)); } for (let i = 0; i < 4; i++) { F('#e8304a', q => { q.moveTo(42 + i * 11, -149); q.quadraticCurveTo(50 + i * 11, -146, 46 + i * 11, -139); q.quadraticCurveTo(38 + i * 11, -146, 42 + i * 11, -149); }); F('#4a9a3a', q => q.arc(44 + i * 11, -149, 2, 0, TAU)); }
    /* 줄무늬 차양과 알전구 */ for (let i = 0; i < 11; i++) { const a = -114 + i * 20.7; F(i % 2 ? '#fff6e8' : '#c8352a', q => { q.moveTo(a + 8 - i * 1.4, -178); q.lineTo(a + 27 - i * 1.5, -178); q.lineTo(a + 20.7, -152); q.arc(a + 10.35, -152, 10.35, 0, Math.PI); }); } L('#5a1a14', 2, q => { q.moveTo(-108, -178); q.lineTo(108, -178); }); for (let i = 0; i < 9; i++) { const a = -96 + i * 24, on = .6 + Math.sin(t * 4 + i * 1.7) * .4; x.globalAlpha = on; F('#fff0a0', q => q.arc(a, -138 + Math.sin(i * 1.3) * 3, 3, 0, TAU)); x.globalAlpha = 1; }
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { const p = (t * .5 + i * .2) % 1, a = -70 + i * 32; x.globalAlpha = Math.sin(p * Math.PI) * .7; x.beginPath(); x.moveTo(a, -98 - p * 26); x.quadraticCurveTo(a + 8, -108 - p * 26, a, -118 - p * 26); x.stroke(); } x.globalAlpha = 1; x.restore();
    drawSD(x, heroLook('baker'), w * .56 - 128 * k, y + 4 * k, 1.5 * k, { act: 'idle', t, foot: 1 }); drawSD(x, heroLook(G.me), Math.min(w - 26 * k, cx_ + 140 * k), y + 10 * k, 1.35 * k, { act: 'idle', t: t + 1, foot: 1, ex: 'smile' }, 1);
  };
  const say = () => pick([`“${BAKERY.n} 빵수레 왔습니다! 식기 전에 드세요.”`, '“오늘 새벽 네 시에 구웠어요. 아직 따뜻할 겁니다.”', '“대전까지 와서 빈손으로 가면 섭섭하지요.”', '“싸우려면 먹어야죠. 덤으로 하나 더 넣었어요.”']); let line = '';
  UI.bakery = (stay) => {
    if (!Z.open()) return UI.toast(`빵수레는 ${Z.next()}번 더 싸우고 나면 옵니다`); if (!stay) { line = say(); Snd.sfx('shopbell', .8); } const s = S(), wp = G.inv.filter(i => IT[i.id].s === 'w' && wearing(i) && i.lv < 10);
    const row = (a, ic_, n, d, r, dis, cls = '') => `<button class="li ${cls}" data-a="${a}" ${dis ? 'disabled' : ''}>${ic(ic_)}<div><b>${n}</b><small>${d}</small></div><span class="r">${r}</span></button>`;
    reshow(topBar(`${BAKERY.n} 빵수레`) + `<div class="bkv"><canvas></canvas></div><div class="wrap"><p class="note" style="color:#ffe0b0">${line}</p><div class="sub">전투에서 먹는 빵 <small>한 번 들를 때마다 정해진 개수</small></div><p class="note">${foodNote('bite')}</p>${Object.keys(s.n).map(k => { const I = USE[k], c = biteCost(k); return row('bkb:' + k, 'bread', `${I.n} <span style="color:var(--mut)">보유 ${G.use[k] || 0}</span>`, `${I.d}<br><i style="opacity:.75">${I.q}</i>`, s.n[k] ? `${c.toLocaleString()}<br><small>${s.n[k]}개 남음</small>` : '다 팔림', !s.n[k] || G.gold < c); }).join('')}
    <div class="sub">다 같이 한 상 <small>${G.feast ? `차려 둠: ${FEAST[G.feast].n}` : '다음 전투의 시작 효과'}</small></div><p class="note">${foodNote('feast')}</p>${Object.keys(FEAST).map(k => row('bkf:' + k, FEAST[k].ico, FEAST[k].n, FEAST[k].d, G.feast === k ? '준비됨' : fee(k).toLocaleString(), G.feast || G.gold < fee(k), G.feast === k ? 'on' : '')).join('')}
    <div class="sub">빵집의 비법 <small>영구 강화</small></div>${row('bky', 'health-increase', '1956년의 발효종', '고른 한 사람의 수련치 +3. 들를 때마다 한 번, 살수록 비싸진다', s.yeast ? yc().toLocaleString() : '다음에 또', !s.yeast || G.gold < yc())}${row('bkw', 'anvil', '버터 먹인 숫돌', '차고 있는 무기 하나를 실패 없이 강화 +1 (+10까지)', s.butter ? (wp.length ? '고르기' : '대상 없음') : '다음에 또', !s.butter || !wp.length)}</div>`, 'bakery'); live(scr.querySelector('.bkv canvas'), Z.paint);
  };
  const pay = c => { if (G.gold < c) { UI.toast('금이 부족합니다'); return 0; } G.gold -= c; Snd.sfx('coin'); return 1; }, again = () => { save(); UI.bakery(1); };
  const choose = (h, L, f) => new Promise(r => { UI.modal(h + L.map(([v, t]) => t.replace('<button', `<button data-r="${v}"`)).join('') + '<div class="act"><button class="btn b2" data-r="">그만두기</button></div>'); modalEl.onclick = e => { const b = e.target.closest('[data-r]'); if (b && !b.disabled) { UI.close(); r(b.dataset.r); } }; });
  Object.assign(ACT, {
    bakery: () => UI.bakery(), bkb(k) { const s = S(); if (!s.n[k] || !pay(biteCost(k))) return; s.n[k]--; G.use[k] = (G.use[k] || 0) + 1; UI.toast(`${USE[k].n} 하나를 담았습니다`); again(); },
    bkf(k) { if (G.feast || !pay(fee(k))) return; G.feast = k; Snd.sfx('crunch', .9); UI.toast(`${FEAST[k].n}! 다음 전투에서 효과가 나타납니다`); again(); },
    async bky() { const s = S(), c = yc(); if (!s.yeast) return; const id = await choose(`<h2>누구에게 줄까요?</h2><p class="note">수련치 3을 얻습니다. 금 ${c.toLocaleString()}</p>`, G.order.map(i => [i, `<button class="li">${pic(i)}<div><b>${CH[i].n}</b><small>Lv.${G.chars[i].lv} ${CL[G.chars[i].cl].n}</small></div></button>`])); if (!id || !pay(c)) return UI.bakery(1); G.chars[id].pt += 3; G.yeast = (G.yeast || 0) + 1; s.yeast = 0; Snd.sfx('crunch', .9); Snd.sfx('gem'); UI.toast(`${CH[id].n} — 수련치 +3`); again(); },
    async bkw() { const s = S(); if (!s.butter) return; const L = G.inv.filter(i => IT[i.id].s === 'w' && wearing(i) && i.lv < 10), u = await choose('<h2>어느 무기를 갈까요?</h2>', L.map(i => [i.u, itemRow(i, G.gold < bc(i) ? 'disabled' : '', bc(i).toLocaleString())])), i = u && inv(+u); if (!i || !pay(bc(i))) return UI.bakery(1); i.lv++; s.butter = 0; Snd.sfx('metal'); Snd.sfx('gem'); UI.toast(`${iname(i)} — 강화 성공!`); again(); }
  });
  /* 전장에서 만난 빵수레: 하나를 골라 받는다 */
  Z.field = async (u, auto) => { Snd.sfx('shopbell', .9); const L = ['soboro', 'buchu', 'baguette', 'meari'].sort(() => Math.random() - .5).slice(0, 3); let k = L[0]; if (!auto) k = await UI.ask(`<h2>${ic('bread')} 길 잃은 빵수레</h2><p>“${BAKERY.n}에서 배달 가던 길인데 싸움이 나 버렸네요. 하나 골라 드세요. 돈은 안 받아요!”</p><p>${L.map(q => `<b>${USE[q].n}</b> — ${USE[q].d}`).join('<br>')}</p>`, L.map(q => [q, USE[q].n, 'b2'])); G.use[k] = (G.use[k] || 0) + 1; for (const m of mates(u)) if (dist(m, u) <= 2) healU(m, m.mhp * .2, .15); Snd.sfx('crunch', .9); UI.toast(`${USE[k].n} 획득. 둘레의 부대도 한 입씩 먹고 기운을 차렸다`); };
  /* 차려 둔 한 상은 다음 전투를 시작할 때 쓰인다 */
  const sb = startBattle; startBattle = (st, picks, resume, plan) => { sb(st, picks, resume, plan); if (resume || !G.feast || !FEAST[G.feast]) return; const f = FEAST[G.feast]; for (const u of B.units) if (!u.side) for (const [k, n] of f.up) u.buffs[k] = Math.max(u.buffs[k] || 0, n); G.feast = 0; setTimeout(() => { if (B && !B.fast) { Snd.sfx('crunch', .8); UI.toast(`${f.n} 덕분에 모두 든든하다!`); } }, 2200); };
  /* 본진과 마을에 자리를 낸다 */
  const card = () => Z.open() ? `<button class="li on bkc" style="margin-top:10px" data-a="bakery">${ic('bread')}<div><b>${BAKERY.n} 빵수레가 왔어요</b><small>먹으면 힘이 나는 빵, 다음 전투를 위한 한 상, 영구 강화 비법. 이번 전투 전까지만</small></div></button>` : '';
  const c0 = UI.camp; UI.camp = (...a) => { const r = c0(...a), e = scr.querySelector('.menu'); if (e) e.insertAdjacentHTML('afterend', card()); hydrate(scr); return r; };
  const t0 = UI.town; UI.town = (...a) => { const r = t0(...a), e = scr.querySelector('.town'); if (e && Z.open()) e.insertAdjacentHTML('afterend', `<div style="padding:0 12px">${card()}</div>`); return r; };
  return Z;
})();
