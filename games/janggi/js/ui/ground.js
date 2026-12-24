/* =========================================================
 * v4.76 바닥 여운 (MJ.Ground) — 잡은 자리에 그 기물의 컨셉이 잠시 남음 (모두 똑같이 갈라지던 것 대신)
 *  물웅덩이 · 타는 불 · 흐르는 전류 · 서리 · 회오리 · 꽃잎 · 먹물 · 저주 · 빛 문양 · 별자리 · 비눗방울 · 소스 …
 *  MAP: 스킨 → 궁 차 포 마 상 사 졸 순서로 '종류' 또는 '종류:색'. 새 스킨은 한 줄 추가 (없으면 이펙트 속성에서 고름)
 *  KIND: 종류 하나 = 그리는 함수 하나. e.age(초)만 보고 그리므로 알갱이를 들고 있지 않음 → 가벼움
 *  그리는 곳: 큰 연출 중에는 이펙트 층, 평소에는 판 배경 층(1초에 12번쯤)에 얹음. 모두 판 선·기물 아래
 *  갈라짐은 땅을 울리는 기물(quake)과 녹은 바닥(molten)에만 나옴
 * ========================================================= */
MJ.Ground = (function () {
  const TAU = Math.PI * 2, ORDER = 'KRCHEAP', on = () => { const s = MJ.Store.get().settings; return s.vfx !== false && s.after !== false; };
  const MAP = {
    warlord: 'fire quake fire dust quake dust wind', gundam: 'molten quake molten bolt:#ff7ad0 fire bolt:#6ad8ff molten:#5ac8ff', wuxia: 'holy:#ffd45a ink poison wind quake petal ink',
    bleach: 'curse:#7a5aff curse:#5a7aff ghost:#5ab4ff bolt:#ffe25a holy:#8ad8ff ice curse:#7a5aff', greek: 'bolt:#ffe25a water fire holy:#ffc83a holy:#ffe9a0 wind quake',
    mukbang: 'sauce:#d8321e sauce:#e09a2a steam cola sauce:#e07a2a cream:#ffe6ee sauce:#7a3a24', demon: 'curse:#8a6aff fire fire water petal ice wind', jujutsu: 'holy:#ffd45a curse:#4a8aff curse:#ff4a5a bolt:#9ad8ff ink curse:#a05aff talisman',
    soccer2: 'star:#ffd45a turf fire wind turf turf turf', kof2: 'fire curse:#a05aff bolt water ice petal fire', base2: 'bolt:#ffe25a dust wind bolt:#ffe25a holy:#ffd45a dust dust', hero2: 'star:#ff9ae0 bolt:#ff5ae0 ice bolt:#ffe25a holy:#ffd45a bolt:#8ad8ff heart',
    doll2: 'heart cotton ice cotton bubble cotton:#ffe9a8 cotton:#fff0b8', dessert: 'cream:#ffb4d0 sauce:#5a3018 sauce:#e8a030 cotton:#ffc0e0 bubble sauce:#d88a1e cream:#fff0c0', origami: 'paper:#ffd45a paper paper paper fire paper paper',
    steampunk: 'fire steam fire steam steam molten gear', zodiac: 'star:#7ae0c0 star:#ffb45a star:#ffd45a star:#ff9a7a star:#ffa030 star:#9ad0ff star:#d0b0ff', paladin: 'holy:#ffe08a holy:#ffd45a quake holy:#a8e0ff fire:#ffb42a holy:#ffe9a0 holy:#ffe9a0',
    xmas: 'gift dust:#c88a4a ice ice gift star:#ffd45a gift', beasts: 'holy:#ffc83a bolt:#5ae0b0 fire bolt:#ffe25a water fire wind', dragons: 'fire bolt:#6ab4ff molten wind ice holy:#ffb0f0 ghost:#b06aff', cards: 'card card card card heart heart card',
    halloween: 'curse:#ff3a4a bolt:#8aff6a poison ghost:#5affa0 dust:#d8c89a curse:#8a7aff fire', magical: 'bolt:#ffe25a fire:#ff5a8a star:#c08aff wind star:#ffe08a holy:#ffd0f0 heart', joseon: 'holy:#ffd45a quake fire fire:#ffb42a petal quake ghost:#5ab4ff',
    clockwork: 'gear gear fire gift star:#ffb0e0 gear gear', splash: 'water water water water bubble water water', hanbok: 'fire petal petal:#c8a0ff wind water petal fire',
    meteor: 'cream:#fff4e0 dust fire paper paper star:#dce6f4 dust', meteorw: 'molten quake star:#ff5ad8 bolt:#5ac8ff ink fire:#ff3a4a bolt:#4ab8ff',
  };
  const DEF = { fire: 'fire', bolt: 'bolt', water: 'water', ice: 'ice', wind: 'wind', petal: 'petal' };
  const SND = { fire: 'fire', ghost: 'fire', molten: 'fire', bolt: 'zap', ice: 'frost', water: 'gk_ld_water0', bubble: 'gk_ld_water1', cola: 'gk_ld_water1', ink: 'ink', sauce: 'gk_ld_water1', cream: 'gk_ld_soft0', cotton: 'gk_ld_soft1', curse: 'warp', quake: 'glass' };
  let last = null;
  function pick(id, t) { const L = id && MAP[id], q = L ? L.split(' ')[ORDER.indexOf(t)] : DEF[MJ.GFX5 ? MJ.GFX5.elOf(id, t) : ''] || 'dust', [k, c] = (q || 'dust').split(':'); return { k, c }; }
  const rocky = () => !on() || last === 'quake' || last === 'molten';

  /* ---------- 바탕 그림 ---------- */
  const N = 256, CELL = { pool: [0, 1], goo: [2, 3], ink: [4, 5], burn: [6, 7], frost: [8, 9], dirt: [10, 10], vein: [11, 11] };
  let atlas = null, asked = false, src = null, pics = null; const PIC = { 'card♠': 0, 'card♥': 1, 'card♦': 2, 'card♣': 3, turf: 4, turf1: 5 }; const tex = new Map();
  function load() { if (asked) return; asked = true; const im = new Image(); im.onload = () => { atlas = im; }; MJ.Preload.src(im, 'assets/images/ui/fx_ground.webp?v=476'); const i2 = new Image(); i2.onload = () => { pics = i2; ['♠', '♥', '♦', '♣'].forEach(k => sm.delete('card' + k)); sm.delete('turf'); sm.delete('turf1'); }; MJ.Preload.src(i2, 'assets/images/ui/fx_items.webp?v=478'); MJ.FxTex.load(); }
  const hex = c => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function base(name, v, col) {
    if (!atlas) { load(); return null; } const i = CELL[name][v & 1], k = i + col; let c = tex.get(k); if (c) { tex.delete(k); tex.set(k, c); return c; }
    if (!src) { const s = document.createElement('canvas'); s.width = 1024; s.height = 768; src = s.getContext('2d', { willReadFrequently: true }); src.drawImage(atlas, 0, 0); }
    const im = src.getImageData((i % 4) * N, ((i / 4) | 0) * N, N, N), d = im.data, q = hex(col); for (let p = 0; p < d.length; p += 4) if (d[p + 3]) { const w = d[p] / 255; for (let j = 0; j < 3; j++) d[p + j] = w < 0.5 ? q[j] * (0.35 + 1.3 * w) : q[j] + (255 - q[j]) * (w - 0.5) * 2; }
    c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(im, 0, 0); if (tex.size > 32) tex.delete(tex.keys().next().value); tex.set(k, c); MJ.Warm.note('g', name, v & 1, col); return c;
  }
  MJ.Warm.reg('g', (n, v, c) => (base(n, +v, c) ? true : null));
  /* 작은 소품: 한 번만 그려 둠 */
  const sm = new Map();
  function item(name, col) {
    const k = name + col; let c = sm.get(k); if (c) return c; c = document.createElement('canvas'); if (pics && k in PIC) { c.width = c.height = 96; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(pics, PIC[k] * 128, 0, 128, 128, 0, 0, 96, 96); sm.set(k, c); return c; }   // v4.78 진짜 카드·풀 그림
    c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.lineJoin = 'round'; if (sm.size > 60) sm.clear(); sm.set(k, c);
    const sh = f => { g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 2; f(); g.restore(); };
    if (name === 'bubble') { const r = g.createRadialGradient(-7, -8, 3, 0, 0, 27); r.addColorStop(0, 'rgba(255,255,255,.28)'); r.addColorStop(0.62, 'rgba(190,235,255,.10)'); r.addColorStop(0.86, 'rgba(255,170,240,.38)'); r.addColorStop(0.95, 'rgba(140,240,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 27, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(-10, -13, 7, 3.6, -0.7, 0, TAU); g.fill(); g.beginPath(); g.arc(11, 12, 2.4, 0, TAU); g.fill(); }
    else if (name === 'gear') sh(() => { const r = g.createLinearGradient(-22, -22, 22, 22); r.addColorStop(0, '#ffe9ac'); r.addColorStop(0.5, '#c8902e'); r.addColorStop(1, '#6a4312'); g.fillStyle = r; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, R = i % 5 < 2 ? 26 : 20; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); g.moveTo(8, 0); g.arc(0, 0, 8, 0, TAU, true); g.fill('evenodd'); g.strokeStyle = 'rgba(70,40,8,.7)'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = 'rgba(255,240,190,.6)'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.stroke(); });
    else if (name === 'heart') sh(() => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-32, -2, -20, -26, 0, -10); g.bezierCurveTo(20, -26, 32, -2, 0, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-10, -8, 5, 3, -0.7, 0, TAU); g.fill(); });
    else if (name === 'card') sh(() => { const s = col, red = s === '♥' || s === '♦'; g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect ? g.roundRect(-17, -25, 34, 50, 4) : g.rect(-17, -25, 34, 50); g.fill(); g.strokeStyle = '#c8a24a'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = red ? '#d8182a' : '#16141e'; g.font = '28px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 2); });
    else if (name === 'talisman') sh(() => { g.fillStyle = '#ffe28a'; g.fillRect(-11, -27, 22, 54); g.strokeStyle = '#c41a10'; g.lineWidth = 2; g.strokeRect(-8, -24, 16, 48); g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 20); g.moveTo(-5, -14); g.lineTo(5, -10); g.lineTo(-5, -3); g.lineTo(5, 3); g.lineTo(-5, 10); g.lineTo(4, 16); g.stroke(); });
    else if (name === 'paper') sh(() => { g.fillStyle = col; g.beginPath(); g.moveTo(-22, 8); g.lineTo(4, -22); g.lineTo(22, 12); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-22, 8); g.lineTo(4, -22); g.lineTo(2, 10); g.closePath(); g.fill(); });
    else if (name === 'strip') sh(() => { g.fillStyle = col; g.fillRect(-15, -7, 30, 14); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-15, -7, 30, 5); });
    else if (name === 'turf') { for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (i / 21 - 0.5) * 2.3, l = 16 + (i * 7 % 11); g.strokeStyle = ['#2f7a2a', '#4aa83a', '#7ad054'][i % 3]; g.lineWidth = 3; g.beginPath(); g.moveTo((i - 11) * 1.3, 16); g.quadraticCurveTo((i - 11) * 1.6, 2, Math.cos(a) * l * 1.2, 14 + Math.sin(a) * l * 1.5); g.stroke(); } g.fillStyle = '#5a3a20'; g.beginPath(); g.ellipse(0, 19, 20, 6, 0, 0, TAU); g.fill(); }
    return c;
  }

  /* ---------- 그리기 도우미 ---------- */
  const H = (s, i) => { const v = Math.sin(s * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };   // 자리마다 늘 같은 난수
  const SQ = 0.68, cl = (v, a, b) => Math.max(a, Math.min(b, v)), out = u => 1 - Math.pow(1 - cl(u, 0, 1), 3);
  const LT = g => MJ.FxTex.add(g), few = n => (MJ.Perf.level() ? Math.ceil(n * 0.55) : n);
  function flat(g, im, e, z, a, rot, op) { if (!im || a <= 0.01) return; g.save(); g.globalCompositeOperation = op || 'source-over'; g.globalAlpha = Math.min(1, a); g.translate(e.x, e.y); g.scale(1, SQ); g.rotate(e.rot + (rot || 0)); g.drawImage(im, -z, -z, z * 2, z * 2); g.restore(); }
  const spot = (e, i, r, off) => { const a = H(e.s, i + (off || 0)) * TAU, d = r * Math.sqrt(0.08 + 0.92 * H(e.s, i + 31 + (off || 0))); return [e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * SQ]; };
  const spr = (g, im, x, y, s, a, rot, op) => { if (!im || a <= 0.01) return; g.save(); g.globalCompositeOperation = op || 'source-over'; g.globalAlpha = Math.min(1, a); g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); };
  const glow = (g, x, y, r, col, a) => { if (a <= 0.01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(MJ.glowSprite(col), x - r, y - r * SQ, r * 2, r * 2 * SQ); g.restore(); };
  let br = 0.5;   // 판 밝기: 밝은 판일수록 빛 나는 여운 밑에 그늘을 깔아 줌
  const shade = (g, e, z, col, a) => flat(g, base('burn', e.v, col), e, z * 1.12 * pop(e), e.a * a * cl(0.25 + (br - 0.3) * 1.5, 0.15, 1));
  function lick(g, e, z, col, now, a) {   // 바닥에 번져 타는 불 (위에서 본 모습 두 장을 번갈아 섞음)
    const im = MJ.UnitFX && MJ.UnitFX.tint('bloom', col); if (!im || a <= 0.02) return; const C = im.height, q = now / 210 + e.s, k = q - Math.floor(q), f = Math.floor(q) & 1, r = z * 1.05 * pop(e); [[3 + f, 1 - k], [4 - f, k]].forEach(([i, w], j) => { g.save(); g.globalCompositeOperation = LT(g); g.globalAlpha = a * w; g.translate(e.x, e.y); g.scale(1, SQ); g.rotate(e.rot + (Math.floor(q) + j) * 2.4); g.drawImage(im, i * C, 0, C, C, -r, -r, r * 2, r * 2); g.restore(); });
  }
  function flames(g, e, z, n, col, now) {   // 자리마다 다른 때에 꺼지는 불길
    const P = []; for (let i = 0; i < few(n); i++) { const p = spot(e, i, z * 0.7), end = 0.5 + 0.45 * H(e.s, i + 60), k = Math.min(1, e.age * 5) * cl((end - e.u) / 0.14, 0, 1); if (k > 0.03) P.push([p[0], p[1], k * z * (0.16 + 0.15 * H(e.s, i + 90)), i]); }
    P.sort((a, b) => a[1] - b[1]); g.save(); g.globalCompositeOperation = LT(g); P.forEach(p => { g.globalAlpha = 0.95; MJ.GFX4.drawFlame(g, col, H(e.s, p[3] + 5), now, p[0], p[1], p[2]); }); g.restore();
  }
  function rise(g, e, z, n, col, now, sp, name) {   // 천천히 떠오르는 빛 알갱이
    for (let i = 0; i < few(n); i++) { const u = (e.age * (sp || 0.45) + H(e.s, i + 7)) % 1, p = spot(e, i, z * 0.75, 11), a = Math.sin(u * Math.PI) * e.a, s = z * (0.05 + 0.05 * H(e.s, i + 3)) * (name ? 2.4 : 1.6); spr(g, name ? MJ.FxTex.get(name, col) : MJ.glowSprite(col), p[0] + Math.sin(u * 5 + i) * z * 0.08, p[1] - u * z * 0.95, s, a * 0.95, 0, 'lighter'); }
  }
  function smokeUp(g, e, z, n, col, a) { g.save(); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < few(n); i++) { const u = (e.age * 0.34 + H(e.s, i + 17)) % 1, p = spot(e, i, z * 0.5, 23); g.globalAlpha = a * e.a * Math.sin(u * Math.PI); MJ.GFX4.drawSmoke(g, col, i, 0.25 + u * 0.6, p[0] + Math.sin(i + u * 3) * z * 0.12, p[1] - u * z * 1.05, z * (0.24 + u * 0.34)); } g.restore(); }
  function scatter(g, e, z, n, f) {   // 위에서 흩뿌려져 바닥에 내려앉는 조각
    for (let i = 0; i < few(n); i++) { const p = spot(e, i, z, 41), d = 0.25 + 0.5 * H(e.s, i + 77), k = out(e.age / d), hop = Math.sin(Math.min(1, e.age / d) * Math.PI) * z * (0.5 + 0.5 * H(e.s, i + 13)), fall = cl((e.u - 0.62 - 0.3 * H(e.s, i + 19)) / 0.09, 0, 1); if (fall >= 1) continue; f(e.x + (p[0] - e.x) * k, e.y + (p[1] - e.y) * k - hop, i, 1 - fall, H(e.s, i + 23) * TAU + (1 - k) * 5); }
  }
  const pop = e => out(e.age / 0.32) * 0.55 + 0.45;

  /* ---------- 종류마다 그리는 법 ---------- */
  const KIND = {
    fire(g, e, z, now) { const c = e.c || '#ff8a2a'; flat(g, base('burn', e.v, '#2a1a12'), e, z * 1.05 * pop(e), e.a * 0.8); const h = cl(1 - e.u / 0.8, 0, 1); glow(g, e.x, e.y, z * 1.25, c, h * (0.42 + 0.1 * Math.sin(now / 90 + e.s))); lick(g, e, z, c, now, h * 0.85); flames(g, e, z, e.big ? 9 : 6, c, now); if (e.u > 0.3) smokeUp(g, e, z, 3, '#5a4c44', 0.5); rise(g, e, z, 5, c, now, 0.8); },
    ghost(g, e, z, now) { const c = e.c || '#5ab4ff'; glow(g, e.x, e.y, z * 1.3, c, e.a * (0.4 + 0.12 * Math.sin(now / 130))); flat(g, base('ink', e.v, '#141a30'), e, z * 0.85 * pop(e), e.a * 0.45); lick(g, e, z, c, now, cl(1 - e.u / 0.8, 0, 1) * 0.7); flames(g, e, z, e.big ? 7 : 5, c, now); rise(g, e, z, 6, c, now, 0.5); },
    molten(g, e, z, now) { const c = e.c || '#ff6a1a', heat = cl(1 - e.u / 0.85, 0, 1); flat(g, base('burn', e.v, '#1c1412'), e, z * pop(e), e.a * 0.9); flat(g, base('vein', 0, c), e, z * 0.95 * pop(e), heat * (0.85 + 0.15 * Math.sin(now / 140)), 0, LT(g)); glow(g, e.x, e.y, z * 1.1, c, heat * 0.55); if (!e.c) flames(g, e, z * 0.8, 3, c, now); smokeUp(g, e, z, 3, '#6a5c54', 0.55); },
    bolt(g, e, z, now) { const c = e.c || '#7ad0ff', k = cl(1 - e.u, 0, 1), f = (now / 70) | 0; shade(g, e, z, '#14102a', 1); glow(g, e.x, e.y, z * 1.1, c, k * (0.3 + 0.25 * H(f, 3)));
      for (let i = 0; i < (e.big ? 4 : 3); i++) { const q = f + i * 17; if (H(q, i) > 0.35 + 0.55 * k) continue; const a = spot(e, (q % 23) + i, z * 0.95, 51), b = spot(e, (q % 19) + i + 5, z * 0.95, 67); MJ.GFX5.bolt(g, a[0], a[1], b[0], b[1], z * 0.42, q, c, 0.65 + 0.35 * k); }   // 바닥을 기어다니는 전류
      if (H(f, 9) < 0.5 * k + 0.12) { const p = spot(e, f % 13, z * 0.5, 83); spr(g, MJ.FxTex.get(f & 1 ? 'arc0' : 'arc1', c), p[0], p[1], z * 0.6, 0.9, f, LT(g)); }
      for (let i = 0; i < few(4); i++) if (H(f + i * 7, 5) < 0.4) { const p = spot(e, (f + i * 3) % 29, z, 97); spr(g, MJ.FxTex.get('star', c), p[0], p[1], z * 0.16, k, 0, 'lighter'); } },
    water(g, e, z, now) { const c = e.c || '#3aa4f0', r = z * 1.05 * pop(e) * (1 - 0.35 * cl((e.u - 0.72) / 0.28, 0, 1)); flat(g, base('pool', e.v, c), e, r, e.a * 0.92);
      for (let i = 0; i < 2; i++) { const u = (e.age * 0.55 + i * 0.5) % 1, p = spot(e, i + ((e.age * 0.55 + i * 0.5) | 0) * 2, z * 0.4, 5); g.save(); g.globalAlpha = (1 - u) * 0.5 * e.a; g.strokeStyle = '#eafaff'; g.lineWidth = Math.max(1, z * 0.03 * (1 - u)); g.beginPath(); g.ellipse(p[0], p[1], z * 0.45 * u + 1, z * 0.45 * u * SQ + 1, 0, 0, TAU); g.stroke(); g.restore(); }   // 잔물결
      for (let i = 0; i < 3; i++) { const t = Math.sin(now / 420 + i * 2.1 + e.s); if (t > 0.35) { const p = spot(e, i, z * 0.6, 29); spr(g, MJ.FxTex.get('star', '#ffffff'), p[0], p[1], z * 0.17, (t - 0.35) * e.a, 0, 'lighter'); } } },
    ice(g, e, z, now) { const melt = cl((e.u - 0.55) / 0.45, 0, 1); if (melt > 0) flat(g, base('pool', e.v, '#9ad8f8'), e, z * 0.85, melt * e.a * 0.8); shade(g, e, z, '#2a6aa8', 0.6 * (1 - melt)); flat(g, base('frost', e.v, '#a8dcff'), e, z * 1.12 * pop(e), (1 - melt * 0.9) * 0.95); scatter(g, e, z * 0.75, 9, (x, y, i, a, r) => { g.save(); g.globalAlpha = a; MJ.GFX5.bit(g, 'glass', x, y, z * (0.1 + 0.08 * H(e.s, i)), r, H(e.s, i + 2), i % 2 ? '#d8f4ff' : '#90d8fc'); g.restore(); });
      smokeUp(g, e, z, 3, '#e8f6ff', 0.5); for (let i = 0; i < 4; i++) { const t = Math.sin(now / 260 + i * 1.7); if (t > 0.5) { const p = spot(e, i, z * 0.8, 9); spr(g, MJ.FxTex.get('star', '#ffffff'), p[0], p[1], z * 0.16, (t - 0.5) * 2 * e.a, 0, 'lighter'); } } },
    wind(g, e, z, now) { const c = e.c || '#c8f0e4', U = MJ.UnitFX, im = U && U.tint('vortex', c), k = e.a * cl(1.1 - e.u, 0, 1); shade(g, e, z * 0.95, '#1c4a50', 0.5 * k); if (im) { const C = im.height; [[1, 3, 0.5, 260], [0.62, 4, 0.6, -190]].forEach(([s, f, a, w]) => { const r = z * s * pop(e); g.save(); g.globalCompositeOperation = LT(g); g.globalAlpha = a * k; g.translate(e.x, e.y - (1 - s) * z * 0.5); g.scale(1, 0.5); g.rotate(now / Math.abs(w)); g.drawImage(im, f * C, 0, C, C, -r, -r, r * 2, r * 2); g.restore(); }); }
      for (let i = 0; i < few(7); i++) { const t = e.age * (1.6 + H(e.s, i)) + i, r = z * (0.35 + 0.5 * H(e.s, i + 4)), h = z * (0.1 + 0.7 * ((e.age * 0.4 + H(e.s, i + 8)) % 1)); g.save(); g.globalAlpha = k; MJ.GFX5.bit(g, i % 2 ? 'leaf' : 'feather', e.x + Math.cos(t) * r, e.y + Math.sin(t) * r * 0.45 - h, z * 0.12, t * 1.4, t * 0.5 % 1, i % 2 ? '#b4d890' : '#f4fcf8'); g.restore(); } },
    petal(g, e, z, now) { const C = e.c ? [e.c, '#fcd8fc', e.c] : ['#ffb4d8', '#ff90b4', '#ffe4ee']; glow(g, e.x, e.y, z * 1.1, C[0], e.a * 0.2); scatter(g, e, z * 1.05, e.big ? 22 : 15, (x, y, i, a, r) => { g.save(); g.globalAlpha = a; MJ.GFX5.bit(g, 'petal', x, y, z * (0.12 + 0.05 * H(e.s, i)), r, H(e.s, i + 6), C[i % 3]); g.restore(); });
      for (let i = 0; i < few(5); i++) { const u = (e.age * 0.3 + H(e.s, i + 50)) % 1, p = spot(e, i, z, 71); g.save(); g.globalAlpha = Math.sin(u * Math.PI) * e.a; MJ.GFX5.bit(g, 'petal', p[0] + Math.sin(u * 7 + i) * z * 0.25, p[1] - (1 - u) * z * 1.2, z * 0.12, u * 5 + i, (u * 2) % 1, C[i % 3]); g.restore(); } },
    ink(g, e, z) { const s = out(e.age / 0.7); flat(g, base('ink', e.v, '#12121e'), e, z * 1.1 * (0.5 + 0.5 * s), e.a * 0.92); flat(g, base('ink', e.v + 1, '#1a1a2c'), e, z * 0.75 * (0.4 + 0.6 * out(e.age / 1.6)), e.a * 0.7, 2.1); smokeUp(g, e, z, 3, '#2a2a3a', 0.45); },
    curse(g, e, z, now) { const c = e.c || '#a05aff', U = MJ.UnitFX, im = U && U.tint('ember', c); flat(g, base('ink', e.v, '#160a22'), e, z * 1.0 * pop(e), e.a * 0.75); glow(g, e.x, e.y, z * 1.15, c, e.a * (0.3 + 0.12 * Math.sin(now / 200)));
      if (im) { const C = im.height, f = 2.5 + 1.4 * Math.sin(now / 620), a = f | 0, r = z * 0.95; [[a, 1 - (f - a)], [a + 1, f - a]].forEach(([i, w]) => { g.save(); g.globalCompositeOperation = LT(g); g.globalAlpha = w * 0.8 * e.a; g.translate(e.x, e.y); g.scale(1, SQ); g.rotate(e.rot + now / 2600); g.drawImage(im, i * C, 0, C, C, -r, -r, r * 2, r * 2); g.restore(); }); } rise(g, e, z, 6, c, now, 0.42, 'flame'); },
    holy(g, e, z, now) { const c = e.c || '#ffd86a', U = MJ.UnitFX, im = U && U.tint('royal', c), r = z * 1.1 * pop(e); shade(g, e, z, '#241a3a', 0.85); glow(g, e.x, e.y, z * 1.3, c, e.a * 0.26); if (im) { const C = im.height; g.save(); g.globalCompositeOperation = LT(g); g.globalAlpha = e.a * (0.62 + 0.2 * Math.sin(now / 380)); g.translate(e.x, e.y); g.scale(1, SQ); g.rotate(now / 2400); g.drawImage(im, 4 * C, 0, C, C, -r, -r, r * 2, r * 2); g.restore(); } rise(g, e, z, 9, c, now, 0.4); rise(g, e, z, 3, '#ffffff', now, 0.33, 'star'); },
    star(g, e, z, now) { const c = e.c || '#ffd86a', n = 7, P = []; shade(g, e, z * 1.08, '#0c1038', 1); flat(g, base('burn', e.v + 1, '#141a4a'), e, z * 1.05 * pop(e), e.a * 0.5); glow(g, e.x, e.y, z * 1.1, c, e.a * 0.12); for (let i = 0; i < n; i++) P.push(spot(e, i, z, 3)); P.sort((a, b) => Math.atan2(a[1] - e.y, a[0] - e.x) - Math.atan2(b[1] - e.y, b[0] - e.x)); const k = out(e.age / 1.1); g.save(); g.globalCompositeOperation = LT(g); g.globalAlpha = e.a * 0.55; g.strokeStyle = c; g.lineWidth = Math.max(1, z * 0.022); g.beginPath(); P.forEach((p, i) => { if (i / n <= k) g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); g.restore();
      P.forEach((p, i) => { if (i / n > k) return; spr(g, MJ.FxTex.get(i % 3 ? 'star' : 'spark', c), p[0], p[1], z * (0.2 + 0.06 * Math.sin(now / 230 + i * 2)), e.a, 0, 'lighter'); }); rise(g, e, z, 5, '#ffffff', now, 0.35, 'star'); },
    bubble(g, e, z, now) { flat(g, base('pool', e.v, '#a8dcf8'), e, z * 0.8 * pop(e), e.a * 0.6); for (let i = 0; i < few(e.big ? 10 : 7); i++) { const life = 1.6 + 1.8 * H(e.s, i + 2), t = e.age + H(e.s, i) * life, u = (t % life) / life, p = spot(e, i + ((t / life) | 0) * 7, z * 0.8, 13), s = z * (0.1 + 0.15 * H(e.s, i + 5)) * Math.min(1, u * 5); if (u > 0.94) { g.save(); g.globalAlpha = e.a * (1 - u) * 14; g.strokeStyle = '#e8faff'; g.lineWidth = 1.5; g.beginPath(); g.arc(p[0], p[1] - u * z * 0.9, s * 1.35, 0, TAU); g.stroke(); g.restore(); continue; } spr(g, item('bubble', ''), p[0] + Math.sin(now / 500 + i) * z * 0.06, p[1] - u * z * 0.9, s, e.a, 0); } },
    sauce(g, e, z, now) { const c = e.c || '#d8321e'; flat(g, base('goo', e.v, c), e, z * 0.98 * pop(e), e.a); smokeUp(g, e, z, 3, '#ffffff', 0.4); },
    cream(g, e, z, now) { flat(g, base('goo', e.v + 1, e.c || '#ffe6ee'), e, z * 0.98 * pop(e), e.a); scatter(g, e, z * 0.7, 9, (x, y, i, a, r) => spr(g, item('strip', ['#ff5a8a', '#5ac8ff', '#ffd84a', '#7ae08a'][i % 4]), x, y, z * 0.09, a, r)); },
    cola(g, e, z, now) { flat(g, base('goo', e.v, '#7a4a2a'), e, z * 0.98 * pop(e), e.a); scatter(g, e, z * 0.75, 9, (x, y, i, a) => { g.save(); g.globalAlpha = a; g.fillStyle = '#1e120c'; g.beginPath(); g.arc(x, y, z * 0.085, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - z * 0.028, y - z * 0.03, z * 0.022, 0, TAU); g.fill(); g.restore(); }); },
    poison(g, e, z, now) { const c = e.c || '#6ad83a'; flat(g, base('goo', e.v, c), e, z * pop(e), e.a * 0.92); glow(g, e.x, e.y, z * 1.1, c, e.a * 0.28); for (let i = 0; i < few(6); i++) { const t = e.age * (0.7 + 0.5 * H(e.s, i)) + H(e.s, i + 9), u = t % 1, p = spot(e, i + (t | 0) * 5, z * 0.55, 19); g.save(); g.globalAlpha = e.a * (u < 0.85 ? 0.85 : (1 - u) * 5); g.fillStyle = 'rgba(220,255,170,.45)'; g.strokeStyle = '#e8ffc8'; g.lineWidth = 1.3; g.beginPath(); g.arc(p[0], p[1], z * 0.09 * u + 1, 0, TAU); g.fill(); g.stroke(); g.restore(); } smokeUp(g, e, z, 3, '#8ad060', 0.5); },
    steam(g, e, z, now) { flat(g, base('pool', e.v, '#a8c4d0'), e, z * 0.75 * pop(e), e.a * 0.65); smokeUp(g, e, z * 1.1, 6, '#f4f6f8', 0.8); },
    dust(g, e, z) { flat(g, base('dirt', 0, e.c || '#b08a5a'), e, z * pop(e), e.a * 0.9); smokeUp(g, e, z, 4, e.c || '#d8c4a4', 0.6 * cl(1.2 - e.u * 1.6, 0, 1)); },
    turf(g, e, z) { flat(g, base('dirt', 0, '#6a4a2a'), e, z * 0.9 * pop(e), e.a * 0.9); scatter(g, e, z * 0.95, 8, (x, y, i, a, r) => spr(g, item('turf', i & 1 ? '1' : ''), x, y, z * (0.2 + 0.08 * H(e.s, i)), a, (H(e.s, i + 4) - 0.5) * 1.2)); },
    quake(g, e, z, now) { MJ.GFX5.crack(g, e.x, e.y, z * 2.5 * pop(e), e.v, e.rot, e.a * 0.85, cl(1 - e.age / 2.2, 0, 1), e.c || '#ffb060'); flat(g, base('dirt', 0, '#8a7458'), e, z * 0.85 * pop(e), e.a * 0.75); smokeUp(g, e, z, 4, '#c8b8a0', 0.6 * cl(1.1 - e.u * 1.8, 0, 1)); },
    gear(g, e, z, now) { flat(g, base('burn', e.v, '#2a2018'), e, z * 0.8 * pop(e), e.a * 0.6); scatter(g, e, z * 0.85, 8, (x, y, i, a, r) => spr(g, item('gear', ''), x, y, z * (0.13 + 0.12 * H(e.s, i)), a, r + (i % 2 ? 1 : -1) * now / 900)); rise(g, e, z, 4, '#ffd070', now, 0.9); smokeUp(g, e, z, 2, '#f0ece4', 0.5); },
    heart(g, e, z, now) { const c = e.c || '#ff5a8a'; glow(g, e.x, e.y, z * 1.2, c, e.a * 0.3); scatter(g, e, z * 0.95, 8, (x, y, i, a, r) => spr(g, item('heart', i % 2 ? c : '#ffa0c4'), x, y, z * (0.13 + 0.06 * H(e.s, i)), a, (H(e.s, i) - 0.5) * 1.2)); for (let i = 0; i < few(5); i++) { const u = (e.age * 0.4 + H(e.s, i + 30)) % 1, p = spot(e, i, z * 0.7, 61); spr(g, item('heart', c), p[0] + Math.sin(u * 6 + i) * z * 0.1, p[1] - u * z * 1.1, z * 0.12, Math.sin(u * Math.PI) * e.a, Math.sin(u * 6) * 0.3); } },
    cotton(g, e, z, now) { const c = e.c || '#ffffff'; scatter(g, e, z * 0.85, 12, (x, y, i, a, r) => { spr(g, MJ.FxTex.get('smoke', c), x, y, z * (0.24 + 0.14 * H(e.s, i)), a, r); }); for (let i = 0; i < few(4); i++) { const u = (e.age * 0.25 + H(e.s, i + 30)) % 1, p = spot(e, i, z, 61); spr(g, MJ.FxTex.get('puff', c), p[0] + Math.sin(u * 5 + i) * z * 0.2, p[1] - (1 - u) * z, z * 0.12, Math.sin(u * Math.PI) * e.a, u * 3); } },
    paper(g, e, z, now) { const C = e.c ? [e.c, '#fff0c0'] : ['#ff6a6a', '#5ab4ff', '#ffd24a', '#6adf8a', '#ffffff', '#c890ff']; scatter(g, e, z, 13, (x, y, i, a, r) => spr(g, item('paper', C[i % C.length]), x, y, z * (0.13 + 0.07 * H(e.s, i)), a, r)); },
    gift(g, e, z, now) { const C = ['#ff3a4a', '#2ac85a', '#ffd24a', '#ffffff', '#ff8ad0', '#5ac8ff']; scatter(g, e, z * 1.05, 18, (x, y, i, a, r) => spr(g, i % 5 === 0 ? MJ.FxTex.get('star', '#ffe08a') : item('strip', C[i % 6]), x, y, z * (i % 5 === 0 ? 0.24 : 0.11), a, r, i % 5 === 0 ? LT(g) : null)); rise(g, e, z, 4, '#ffe9a8', now, 0.4, 'star'); },
    card(g, e, z, now) { glow(g, e.x, e.y, z * 1.1, '#ffd45a', e.a * 0.2); scatter(g, e, z * 0.85, 7, (x, y, i, a, r) => spr(g, item('card', ['♠', '♥', '♣', '♦'][i % 4]), x, y, z * 0.28, a, r)); },
    talisman(g, e, z, now) { glow(g, e.x, e.y, z, '#ffb42a', e.a * 0.3); scatter(g, e, z * 0.8, 6, (x, y, i, a, r) => { spr(g, item('talisman', ''), x, y, z * 0.27, a, r); if (e.u > 0.35 + i * 0.07) { g.save(); g.globalCompositeOperation = LT(g); g.globalAlpha = a; MJ.GFX4.drawFlame(g, '#5a8aff', i / 6, now, x, y, z * 0.16); g.restore(); } }); },
  };

  /* ---------- 자리 관리 ---------- */
  const st = new WeakMap(); let seq = 1;
  function capture(rd, m, piece, side, L, check) {
    if (!on() || !rd || !rd.cellXY) return; load(); const T = MJ.ThemeFX, id = T && T.skinOf ? T.skinOf(L, side, piece.t) : null, q = pick(id, piece.t), big = 'RCHK'.includes(piece.t) || m.cap.t === 'R' || !!check; let S = st.get(rd); if (!S) st.set(rd, S = []);
    for (let i = S.length - 1; i >= 0; i--) if (S[i].i === m.to) S.splice(i, 1); S.push({ i: m.to, k: q.k, c: q.c, t: performance.now() + 60, life: big ? 6500 : 5000, hold: 0, big, s: (seq = (seq * 7 + m.to + 3) % 997), v: (m.from + m.to) & 3, rot: ((m.from * 37 + m.to * 11) % 63) / 10, z: big ? 1.5 : 1.15 }); if (S.length > 5) S.shift();
    const snd = SND[q.k]; if (snd) try { MJ.Audio.play(snd, { vol: q.k === 'curse' ? 0.22 : 0.4, delay: 0.12, rate: 0.92 + Math.random() * 0.16 }); } catch (e) {}
  }
  function draw(rd, g, now, cell) {
    const S = st.get(rd); if (!S || !S.length) return; if (!on()) { S.length = 0; return; } const L0 = rd.luma ? rd.luma() : 0.5; br = L0;
    const d = Math.min(300, Math.max(0, now - (S.at || now))); S.at = now; if (rd.big) S.forEach(e => { if (e.hold < 6000 && now > e.t + 700) e.hold += d; });   // 공격 연출이 도는 동안은 식지 않음 → 끝난 뒤부터 잠시 남음
    for (let j = S.length - 1; j >= 0; j--) if (now - S[j].t - (S[j].hold || 0) >= S[j].life) S.splice(j, 1);
    S.forEach(e => { e.age = (now - e.t) / 1000; if (e.age < 0) return; e.u = Math.max(0, now - e.t - (e.hold || 0)) / e.life; e.a = Math.min(1, e.age / 0.15) * cl((1 - e.u) / 0.22, 0, 1); const p = rd.cellXY(e.i); e.x = p[0]; e.y = p[1] + cell * 0.12; g.save(); try { (KIND[e.k] || KIND.dust)(g, e, cell * e.z, now); } catch (x) {} g.restore(); });
  }
  const mark = piece => { const sk = piece && piece.id; last = sk ? pick(sk, piece.t).k : null; return last; };   // 이번 공격의 종류를 알림 (갈라짐을 그릴지 정하는 데 씀)
  function reset(rd) { st.delete(rd); }

  /* ---------- 큰 공격 때 화면에 튀는 것 (유리 금 대신) ---------- */
  const LS = new Map();
  function lens(k, col) {   // 512 그림, 가운데는 비워 둠. null = 아무것도 안 튐, undefined = 예전 유리 금
    if (k === 'quake' || k === 'molten') return undefined; const T = MJ.FxTex, F = { water: 'drop', bubble: 'drop', cola: 'drop', steam: 'drop', ice: 'ice', fire: 'ember', ghost: 'ember', bolt: 'arc', holy: 'star', star: 'star', heart: 'heart', petal: 'petal', wind: 'petal', ink: 'ink', curse: 'ink', poison: 'goo', sauce: 'goo', cream: 'goo', paper: 'bits', gift: 'bits', card: 'card', talisman: 'card', gear: 'gear', cotton: 'puff', dust: 'dirt', turf: 'dirt' }[k]; if (!F) return null;
    const c0 = col || { ghost: '#5ab4ff', fire: '#ff9a3a', bolt: '#7ad0ff', holy: '#ffd86a', star: '#ffd86a', heart: '#ff5a8a', ink: '#12121e', curse: '#2a1040', poison: '#6ad83a', sauce: '#d8321e', cream: '#ffe6ee', cola: '#7a4a2a' }[k] || '#ffffff', key = F + c0; let c = LS.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); const R = Math.random, ring = (n, a, b, f) => { for (let i = 0; i < n; i++) { const w = (i + R() * 0.8) / n * TAU, r = a + (b - a) * R(); f(Math.cos(w) * r, Math.sin(w) * r, w, i); } }, im = (I, x, y, s, a, r) => { if (!I) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(r || 0); g.drawImage(I, -s, -s, s * 2, s * 2); g.restore(); };
    if (F !== 'drop' && !T.get('star', '#ffffff')) return null; if ((F === 'ink' || F === 'goo' || F === 'ice' || F === 'dirt') && !atlas) return null;
    if (F === 'drop') ring(34, 95, 235, (x, y) => { const s = 5 + R() * R() * 24, r = g.createRadialGradient(x - s * 0.3, y - s * 0.35, s * 0.1, x, y, s); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.25, 'rgba(210,240,255,.35)'); r.addColorStop(0.8, 'rgba(120,190,240,.3)'); r.addColorStop(1, 'rgba(235,250,255,.75)'); g.fillStyle = r; g.beginPath(); g.ellipse(x, y, s * 0.9, s, 0, 0, TAU); g.fill(); });
    else if (F === 'ice') ring(7, 150, 200, (x, y, w, i) => im(base('frost', i, '#c8ecff'), x, y, 70 + R() * 40, 0.9, w));
    else if (F === 'ember') { ring(30, 90, 235, (x, y, w) => im(T.get('trace', c0), x, y, 14 + R() * 22, 0.95, w + Math.PI / 2)); ring(18, 100, 235, (x, y) => im(T.get('star', c0), x, y, 8 + R() * 12, 0.9)); }
    else if (F === 'arc') ring(9, 120, 180, (x, y, w, i) => im(T.get(i & 1 ? 'arc0' : 'arc1', c0), x, y, 60 + R() * 34, 0.95, w));
    else if (F === 'star') ring(20, 95, 230, (x, y, w, i) => im(T.get(i % 3 ? 'star' : 'spark', c0), x, y, 14 + R() * 28, 0.95));
    else if (F === 'heart') ring(16, 100, 230, (x, y) => im(item('heart', R() < 0.5 ? c0 : '#ffa0c4'), x, y, 12 + R() * 16, 0.95, R() - 0.5));
    else if (F === 'petal') ring(24, 95, 235, (x, y, w, i) => MJ.GFX5.bit(g, k === 'wind' ? (i % 2 ? 'leaf' : 'feather') : 'petal', x, y, 13 + R() * 12, R() * 6, R(), k === 'wind' ? (i % 2 ? '#b4d890' : '#f4fcf8') : i % 2 ? '#ffb4d8' : '#ffe4ee'));
    else if (F === 'ink') ring(8, 130, 205, (x, y, w, i) => im(base('ink', i, c0), x, y, 30 + R() * 44, 0.85, w));
    else if (F === 'goo') ring(9, 125, 210, (x, y, w, i) => im(base('goo', i, c0), x, y, 22 + R() * 36, 0.96, w));
    else if (F === 'dirt') ring(8, 130, 205, (x, y, w) => im(base('dirt', 0, k === 'turf' ? '#5a8a3a' : '#b08a5a'), x, y, 34 + R() * 36, 0.9, w));
    else if (F === 'card') ring(10, 120, 215, (x, y, w, i) => im(k === 'card' ? item('card', ['♠', '♥', '♣', '♦'][i % 4]) : item('talisman', ''), x, y, 26 + R() * 14, 0.97, R() * 6));
    else if (F === 'gear') ring(13, 105, 225, (x, y) => im(item('gear', ''), x, y, 14 + R() * 24, 0.96, R() * 6));
    else if (F === 'puff') ring(16, 110, 215, (x, y) => im(T.get('smoke', c0), x, y, 24 + R() * 26, 0.95, R() * 6));
    else ring(26, 95, 235, (x, y, w, i) => im(item(k === 'paper' ? 'paper' : 'strip', ['#ff6a6a', '#5ab4ff', '#ffd24a', '#6adf8a', '#ffffff'][i % 5]), x, y, 12 + R() * 12, 0.96, R() * 6));
    if (LS.size > 7) LS.delete(LS.keys().next().value); LS.set(key, c); return c;
  }
  const colOf = (id, t) => pick(id, t).c;
  return { capture, draw, reset, mark, rocky, pick, lens, colOf, load, KIND, MAP, _put: (rd, i, k, c) => { let S = st.get(rd); if (!S) st.set(rd, S = []); S.push({ i, k, c, t: performance.now(), life: 8500, big: true, s: i * 13 + 5, v: i & 3, rot: i, z: 1.32 }); } };
})();
