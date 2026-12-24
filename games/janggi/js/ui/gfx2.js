/* =========================================================
 * v4.52 그래픽 향상 팩 2 (MJ.GFX2) — 모두 "판 선·기물 아래" 층에 그림 (게임 화면·판 선을 가리지 않음)
 *  1) 강 물결·물빛: 가운데 강 띠에 판마다 다른 물빛 (물·용암·별빛·네온·얼음·먹물·꽃잎·낙엽·안개빛)
 *  2) 날씨: 대국 중 가끔 비(판 위 파문·젖은 빛)·눈(교차점에 소복이 쌓였다 녹음)·안개가 지나감 (설정 weatherFx 로 끔)
 *  3) 색감: 판 그림을 만들 때 한 번만 — 색 대비·채도를 살짝 올리고 가장자리를 은은하게 어둡게(비네팅)
 *  4) 확대 장면 배경 흐림: 필살기 확대 때 싸우는 두 기물 둘레만 또렷하고 나머지 판은 영화처럼 흐려짐 (작게 줄인 그림이라 가벼움)
 *  5) 장군 이펙트: 장군을 건 기물의 스킨 컨셉대로 (불길·잉크·리본·음표·톱니·카드·별자리·성광·사슬·꽃잎·공 궤적·번개)
 *     + 장군 순간 화면 색 대비를 잠깐 올림
 * ========================================================= */
MJ.GFX2 = (function () {
  const TAU = Math.PI * 2, R = Math.random;
  const set = () => MJ.Store.get().settings;
  const on = () => set().vfx !== false;
  const LT = () => (MJ.LITE ? 0.6 : 1);
  const states = new WeakMap();
  const st = rd => { let s = states.get(rd); if (!s) { s = { wx: null, wxNext: 0, snow: null, flakes: [], drops: [], rip: [], fog: [], bits: [], key: '', chkKey: '' }; states.set(rd, s); } return s; };
  const cache = new Map();
  function spr(key, size, draw) { let c = cache.get(key); if (c) return c; c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); cache.set(key, c); return c; }
  const glow = col => MJ.glowSprite ? MJ.glowSprite(col) : spr('g' + col, 64, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const softW = () => spr('fogw', 128, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(235,240,250,.9)'); gr.addColorStop(0.5, 'rgba(225,232,245,.4)'); gr.addColorStop(1, 'rgba(220,230,245,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const mound = () => spr('mound', 96, (g, s) => {   // 소복한 눈 더미: 또렷한 흰 둔덕 + 위쪽 반짝임 + 아래 푸른 그늘
    g.fillStyle = 'rgba(150,175,215,.55)'; g.beginPath(); g.ellipse(s / 2, s * 0.66, s * 0.46, s * 0.16, 0, 0, TAU); g.fill();
    const gr = g.createLinearGradient(0, s * 0.35, 0, s * 0.68); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#dfe9fb'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(s * 0.06, s * 0.64); g.bezierCurveTo(s * 0.14, s * 0.42, s * 0.3, s * 0.36, s * 0.42, s * 0.44); g.bezierCurveTo(s * 0.52, s * 0.3, s * 0.74, s * 0.34, s * 0.8, s * 0.48); g.bezierCurveTo(s * 0.9, s * 0.48, s * 0.95, s * 0.58, s * 0.94, s * 0.64); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(s * (0.25 + i * 0.12), s * (0.47 - (i % 2) * 0.05), s * 0.012, 0, TAU); g.fill(); } });
  const starS = () => spr('st4', 32, (g, s) => { g.translate(s / 2, s / 2); g.fillStyle = '#fff'; for (let k = 0; k < 2; k++) { g.rotate(Math.PI / 4 * k); g.globalAlpha = k ? 0.5 : 1; g.beginPath(); g.moveTo(0, -s / 2); g.lineTo(s * 0.06, 0); g.lineTo(0, s / 2); g.lineTo(-s * 0.06, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(0, s * 0.06); g.lineTo(s / 2, 0); g.lineTo(0, -s * 0.06); g.closePath(); g.fill(); } });
  const hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

  /* ---------- 1) 강 물결 ---------- */
  const RIVER = { 'fire-dragon': 'lava', 'lava-forge': 'lava', night: 'star', 'moon-base': 'star', 'heaven-palace': 'star', 'heaven-clouds': 'cloud', 'sky-whale': 'cloud',
    'cyber-holo': 'neon', 'neon-dragon': 'neon', circuit: 'neon', arcade: 'neon', 'snow-glacier': 'ice', 'season-winter': 'ice', 'ink-scroll': 'ink', sketchbook: 'ink',
    sakura: 'petal', 'sakura-valley': 'petal', 'moon-sakura': 'petal', 'season-spring': 'petal', 'spring-garden': 'petal', 'fairy-forest': 'petal', 'season-autumn': 'leaf', autumn: 'leaf',
    steampunk: 'mist', billiard: 'mist', fossil: 'mist', 'royal-court': 'mist', 'dokkaebi-market': 'lantern' };
  function band(rd) {
    const a = rd.cellXY(36), b = rd.cellXY(45), c = rd.cellXY(44);
    return { x0: a[0], x1: c[0], y0: a[1], y1: b[1], cy: (a[1] + b[1]) / 2, h: b[1] - a[1] };
  }
  /* v4.78 진짜 물빛 무늬: 16장을 이어 섞으며 천천히 흘림 (작은 띠 한 장에 그린 뒤 한 번만 얹음) */
  let caus = null, cAsk = false, cst = null;
  function caustic(g, x0, cy, w, h, cell, t, sp, a) {
    if (!cAsk) { cAsk = true; const im = new Image(); im.onload = () => { caus = im; }; MJ.Preload.src(im, 'assets/images/ui/fx_river.webp?v=478'); } if (!caus) return false;
    const W = Math.min(720, Math.round(w)), k = W / w, HH = Math.max(8, Math.round(h * k)); if (!cst) cst = document.createElement('canvas'); if (cst.width !== W || cst.height !== HH) { cst.width = W; cst.height = HH; }
    const q = cst.getContext('2d'), z = cell * 1.45 * k, zy = z * 0.6, f = t * 5 * sp, i0 = Math.floor(f), u = f - i0, off = (t * sp * cell * 0.22 * k) % z; q.globalCompositeOperation = 'copy'; q.fillStyle = 'rgba(0,0,0,0)'; q.fillRect(0, 0, W, HH); q.globalCompositeOperation = 'lighter';
    [[i0 & 15, 1 - u], [(i0 + 1) & 15, u]].forEach(([n, al]) => { if (al < 0.03) return; q.globalAlpha = al; for (let y = (HH / 2 - zy) % zy - zy; y < HH; y += zy) for (let x = off - z; x < W; x += z) q.drawImage(caus, (n & 7) * 160 + 0.5, (n >> 3) * 160 + 0.5, 159, 159, x, y, z + 0.6, zy + 0.6); });
    q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, 0, 0, HH); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.3, '#000'); m.addColorStop(0.7, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, W, HH); const m2 = q.createLinearGradient(0, 0, W, 0); m2.addColorStop(0, 'rgba(0,0,0,0)'); m2.addColorStop(0.06, '#000'); m2.addColorStop(0.94, '#000'); m2.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m2; q.fillRect(0, 0, W, HH);
    g.globalAlpha = a; g.drawImage(cst, x0, cy - h / 2, w, h); return true;
  }
  const DRY = new Set(['wood', 'dragon-wood', 'season-autumn', 'stone-dragon']);   // 나무·돌판은 물빛을 아주 옅게
  const lum = rd => { const v = rd.luma && rd.luma(); return v == null ? 0.5 : v; };
  function river(rd, g, now, cell, S) {
    const B = S.boardDef || {}, ty = RIVER[B.id] || 'water', K = band(rd), t = now / 1000;
    if (!(K.h > 4)) return;
    const S0 = st(rd), w = K.x1 - K.x0 + cell * 0.6, x0 = K.x0 - cell * 0.3, cy = K.cy, hh = K.h * 0.42;
    g.save(); g.globalCompositeOperation = ty === 'ink' ? 'source-over' : 'lighter'; g.lineCap = 'round';
    const waves = (cols, a, sp, amp, n) => {
      for (let i = 0; i < n; i++) {
        const yy = cy + (i / (n - 1) - 0.5) * hh * 1.05, ph = t * sp * (i % 2 ? -1 : 1) + i * 1.7, c0 = cols[i % cols.length], lg = g.createLinearGradient(x0, 0, x0 + w, 0);   // v4.79 물결이 판 선처럼 보이지 않게: 가운데로 모으고 양 끝을 녹임
        lg.addColorStop(0, c0 + '00'); lg.addColorStop(0.18, c0); lg.addColorStop(0.82, c0); lg.addColorStop(1, c0 + '00');
        g.strokeStyle = lg; g.globalAlpha = a * (0.55 + 0.45 * Math.sin(t * 0.9 + i)); g.lineWidth = Math.max(1, cell * 0.035);
        g.beginPath();
        for (let k = 0; k <= 24; k++) { const u = k / 24, x = x0 + w * u, y = yy + Math.sin(u * 9 + ph) * amp * cell + Math.sin(u * 23 - ph * 1.3) * amp * 0.35 * cell; k ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
    };
    const glints = (col, n, a, z) => { const ss = starS(); for (let i = 0; i < n; i++) { const k = 0.5 + 0.5 * Math.sin(t * (1.3 + hash(i, 3)) * 2 + i * 2.1); if (k < 0.55) continue; const x = x0 + w * (((hash(i, 1) + t * 0.02 * (hash(i, 7) - 0.5)) % 1 + 1) % 1), y = cy + (hash(i, 2) - 0.5) * hh * 1.7, s = cell * z * k; g.globalAlpha = a * (k - 0.5) * 2; g.drawImage(col ? glow(col) : ss, x - s / 2, y - s / 2, s, s); if (!col) { g.globalAlpha *= 0.6; g.drawImage(glow('#cfe8ff'), x - s, y - s, s * 2, s * 2); } } };
    const drift = (shape, cols, n, sp) => { for (let i = 0; i < n; i++) { const u = ((hash(i, 5) + t * sp * (0.6 + hash(i, 6) * 0.8)) % 1), x = x0 + w * u, y = cy + (hash(i, 8) - 0.5) * hh * 1.4 + Math.sin(t * 1.5 + i) * cell * 0.05, rot = t * (hash(i, 9) - 0.5) * 2;
      g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.55 * Math.sin(u * Math.PI); g.fillStyle = cols[i % cols.length]; g.beginPath();
      if (shape === 'petal') { g.ellipse(0, 0, cell * 0.07, cell * 0.04, 0, 0, TAU); } else { g.moveTo(0, -cell * 0.08); g.lineTo(cell * 0.05, 0); g.lineTo(0, cell * 0.08); g.lineTo(-cell * 0.05, 0); g.closePath(); }
      g.fill(); g.restore(); } };
    // 물빛 띠 (아주 옅게) — 판 선은 이 위에 그려짐
    const tint = { water: 'rgba(120,200,255,', lava: 'rgba(255,110,30,', star: 'rgba(140,150,255,', cloud: 'rgba(255,255,255,', neon: 'rgba(80,220,255,', ice: 'rgba(200,235,255,', ink: 'rgba(20,20,30,', petal: 'rgba(255,170,200,', leaf: 'rgba(255,150,60,', mist: 'rgba(255,240,210,', lantern: 'rgba(255,170,80,' }[ty] || 'rgba(120,200,255,';
    const gr = g.createLinearGradient(0, cy - hh * 1.2, 0, cy + hh * 1.2);
    gr.addColorStop(0, tint + '0)'); gr.addColorStop(0.5, tint + (ty === 'ink' ? '0.08)' : '0.16)')); gr.addColorStop(1, tint + '0)');
    g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 0.7); g.fillStyle = gr; g.fillRect(x0, cy - hh * 1.2, w, hh * 2.4);
    if (ty === 'water' || ty === 'petal' || ty === 'leaf') { if (!caustic(g, x0, cy, w, K.h * 0.96, cell, t, 1, DRY.has(B.id) ? 0.11 : 0.36 - 0.2 * lum(rd))) waves(['#bfe8ff', '#ffffff', '#8fd0ff'], 0.22, 0.9, 0.05, 4); glints(null, 14, 0.75, 0.22); if (ty === 'petal') drift('petal', ['#ffc0d6', '#ffe0ea', '#ff9ec0'], 7, 0.035); if (ty === 'leaf') drift('leaf', ['#ff8a3a', '#ffb04a', '#e0602a'], 6, 0.03); }
    else if (ty === 'lava') { waves(['#ff7a2a', '#ffb04a', '#ff4a1a'], 0.3, 0.5, 0.06, 4); for (let i = 0; i < 6; i++) { const k = 0.5 + 0.5 * Math.sin(t * 1.2 + i * 1.9), x = x0 + w * hash(i, 11), s = cell * (0.7 + k * 0.5); g.globalAlpha = 0.22 * k; g.drawImage(glow('#ff6a1a'), x - s / 2, cy - s / 2, s, s); }
      for (let i = 0; i < 8; i++) { const u = (t * 0.35 + hash(i, 12)) % 1, x = x0 + w * hash(i, 13) + Math.sin(t * 2 + i) * cell * 0.1, y = cy + hh - u * hh * 2.4, s = cell * 0.09; g.globalAlpha = Math.sin(u * Math.PI) * 0.9; g.drawImage(glow('#ffb04a'), x - s, y - s, s * 2, s * 2); } }
    else if (ty === 'star' || ty === 'cloud') { if (ty === 'cloud') { for (let i = 0; i < 5; i++) { const x = x0 + ((hash(i, 14) + t * 0.012) % 1) * w, s = cell * 1.6; g.globalAlpha = 0.13; g.drawImage(softW(), x - s / 2, cy - s * 0.28, s, s * 0.56); } }
      waves(['#c8c8ff', '#ffffff'], 0.12, 0.4, 0.07, 3); glints(null, 22, 0.9, 0.2); const u = (t * 0.18) % 1; if (u < 0.25) { const p = u / 0.25, x = x0 + w * p, s = cell * 0.25; g.globalAlpha = Math.sin(p * Math.PI) * 0.8; g.drawImage(glow('#ffffff'), x - s, cy - hh * 0.6 + p * hh * 0.5 - s, s * 2, s * 2); } }
    else if (ty === 'neon') { waves(['#40e0ff', '#ff4ad8'], 0.2, 1.4, 0.05, 3); const u = (t * 0.32) % 1, x = x0 + w * u; g.globalAlpha = 0.4; g.drawImage(MJ.glowSprite('#78f0ff'), x - cell * 1.6, cy - hh * 1.1, cell * 2.4, hh * 2.2);
      for (let i = 0; i < 10; i++) { const p = (t * (0.25 + hash(i, 15) * 0.3) + hash(i, 16)) % 1, s = cell * 0.12; g.globalAlpha = 0.7; g.drawImage(glow(i % 2 ? '#ff4ad8' : '#40e0ff'), x0 + w * p - s / 2, cy + (hash(i, 17) - 0.5) * hh * 1.5 - s / 2, s, s); } }
    else if (ty === 'ice') { if (!caustic(g, x0, cy, w, K.h * 0.96, cell, t, 0.45, 0.24 - 0.14 * lum(rd))) waves(['#e8f6ff', '#bfe4ff'], 0.14, 0.25, 0.02, 3); glints(null, 18, 1, 0.24); const u = (t * 0.12) % 1, x = x0 + w * u; g.globalAlpha = 0.3; g.drawImage(MJ.glowSprite('#e8f6ff'), x - cell * 1.5, cy - hh * 1.1, cell * 3, hh * 2.2);   /* v4.58 네모난 빛 → 부드러운 빛 */ }
    else if (ty === 'ink') { for (let i = 0; i < 3; i++) { const p = (t * 0.16 + i / 3) % 1, x = x0 + w * hash(i + Math.floor(t * 0.16 + i / 3), 18), r = cell * (0.15 + p * 0.9); g.globalAlpha = 0.16 * (1 - p); g.strokeStyle = '#141420'; g.lineWidth = cell * 0.03; g.beginPath(); g.ellipse(x, cy, r, r * 0.35, 0, 0, TAU); g.stroke(); } }
    else if (ty === 'mist' || ty === 'lantern') { for (let i = 0; i < 4; i++) { const x = x0 + ((hash(i, 19) + t * 0.015 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * w, s = cell * 1.3; g.globalAlpha = 0.09; g.drawImage(softW(), x - s / 2, cy - s * 0.25, s, s * 0.5); }
      if (ty === 'lantern') { for (let i = 0; i < 7; i++) { const x = x0 + w * (i + 0.5) / 7, k = 0.6 + 0.4 * Math.sin(t * 2.2 + i * 1.3), s = cell * 0.55 * k; g.globalAlpha = 0.28 * k; g.drawImage(glow('#ffa040'), x - s / 2, cy + Math.sin(t + i) * cell * 0.05 - s / 4, s, s / 2); } } else glints('#ffe8b0', 8, 0.5, 0.16); }
    g.restore();
  }

  /* ---------- 2) 날씨 ---------- */
  const WX_BY = { 'snow-glacier': 'snow', 'season-winter': 'snow', 'fire-dragon': 'fog', 'lava-forge': 'fog', 'moon-base': null, 'cyber-holo': 'rain', 'neon-dragon': 'rain', circuit: null, arcade: null, billiard: null };
  function weather(rd, g, dt, now, W, H, cell, S) {
    const S0 = st(rd), t = now / 1000, B = S.boardDef || {};
    if (!S0.wxNext) S0.wxNext = t + 30 + R() * 40;
    if (!S0.wx && t > S0.wxNext && !S.over && S.board) {
      let ty = WX_BY[B.id]; if (ty === null) { S0.wxNext = t + 9999; }
      else { if (!ty) ty = ['rain', 'rain', 'snow', 'fog'][Math.floor(R() * 4)]; S0.wx = { ty, t0: t, dur: ty === 'snow' ? 34 : ty === 'rain' ? 26 : 24 }; if (MJ.Env) MJ.Env.weather(ty); S0.wxNext = t + 80 + R() * 70; if (ty === 'snow') S0.snow = { t0: t, pts: null, melt: 0 }; }
    }
    const wx = S0.wx; let k = 0;
    if (wx) { const e = t - wx.t0; k = Math.min(1, e / 4, (wx.dur - e) / 5); if (e > wx.dur) { S0.wx = null; if (MJ.Env) MJ.Env.weather(null); k = 0; if (S0.snow) S0.snow.melt = t; } }
    // 눈 쌓임 (교차점마다 소복이 → 그친 뒤 천천히 녹음) — 판 선·기물이 그 위에 그려짐
    if (S0.snow) {
      const sn = S0.snow; if (!sn.pts) { sn.pts = []; for (let i = 0; i < 90; i++) if (hash(i, 21) < 0.5) sn.pts.push(i); }
      const grow = Math.min(1, (t - sn.t0) / 25), melt = sn.melt ? Math.max(0, 1 - (t - sn.melt) / 10) : 1, a = grow * melt;
      if (a <= 0.01 && sn.melt) S0.snow = null;
      else { const m = mound(); g.save(); sn.pts.forEach(i => { const [x, y] = rd.cellXY(i), s = cell * (0.42 + hash(i, 22) * 0.3) * (0.45 + 0.55 * a), dx = (hash(i, 23) < 0.5 ? -1 : 1) * cell * (0.22 + hash(i, 24) * 0.12); g.globalAlpha = 0.95 * Math.min(1, a * 1.4); g.drawImage(m, x + dx - s / 2, y + cell * 0.12 - s * 0.6, s, s); }); g.restore(); }
    }
    if (!wx || k <= 0) { S0.drops.length = 0; S0.flakes.length = 0; S0.fog.length = 0; return; }
    g.save();
    if (wx.ty === 'rain') {
      g.globalAlpha = 0.12 * k; g.fillStyle = '#0a1830'; g.globalCompositeOperation = 'multiply'; g.fillRect(-W, -H, W * 3, H * 3); g.globalCompositeOperation = 'source-over';   // 젖은 판: 살짝 어둡고 푸르게
      const n = Math.round(70 * LT() * k); while (S0.drops.length < n) S0.drops.push({ x: R() * W * 1.2, y: -R() * H, v: H * (1.4 + R() * 0.6) });
      g.globalAlpha = 0.85 * k; g.strokeStyle = 'rgba(210,230,255,.7)'; g.lineWidth = Math.max(1.2, cell * 0.022); g.beginPath();
      S0.drops.forEach(d => { d.y += d.v * dt; d.x -= d.v * dt * 0.18; if (d.y > H) { if (R() < 0.35) S0.rip.push({ x: d.x, y: H * (0.08 + R() * 0.84), t: 0 }); d.y = -R() * H * 0.3; d.x = R() * W * 1.2; } g.moveTo(d.x, d.y); g.lineTo(d.x + cell * 0.07, d.y - cell * 0.38); });
      g.stroke();
      if (S0.rip.length < 26 * k && R() < 0.5) S0.rip.push({ x: R() * W, y: R() * H, t: 0 });
      g.strokeStyle = 'rgba(210,235,255,.7)'; g.lineWidth = Math.max(1, cell * 0.02);
      S0.rip = S0.rip.filter(r => { r.t += dt; const u = r.t / 0.9; if (u >= 1) return false; g.globalAlpha = (1 - u) * 0.6 * k; g.beginPath(); g.ellipse(r.x, r.y, cell * 0.08 + u * cell * 0.4, (cell * 0.08 + u * cell * 0.4) * 0.38, 0, 0, TAU); g.stroke(); return true; });
    } else if (wx.ty === 'snow') {
      const n = Math.round(60 * LT() * k); while (S0.flakes.length < n) S0.flakes.push({ x: R() * W, y: -R() * H, v: cell * (0.5 + R() * 0.6), s: cell * (0.04 + R() * 0.05), ph: R() * 9 });
      const gw = glow('#ffffff');
      S0.flakes.forEach(f => { f.y += f.v * dt; f.x += Math.sin(t * 1.2 + f.ph) * cell * 0.25 * dt; if (f.y > H) { f.y = -10; f.x = R() * W; } g.globalAlpha = 0.85 * k; g.drawImage(gw, f.x - f.s * 1.5, f.y - f.s * 1.5, f.s * 3, f.s * 3); });
    } else if (wx.ty === 'fog') {
      if (!S0.fog.length) for (let i = 0; i < 7; i++) S0.fog.push({ x: R() * W, y: H * (0.1 + R() * 0.8), s: cell * (3 + R() * 2.5), v: cell * (0.12 + R() * 0.15) * (R() < 0.5 ? -1 : 1) });
      const fw = softW(); S0.fog.forEach(f => { f.x += f.v * dt; if (f.x < -f.s) f.x = W + f.s / 2; if (f.x > W + f.s) f.x = -f.s / 2; g.globalAlpha = 0.16 * k; g.drawImage(fw, f.x - f.s / 2, f.y - f.s * 0.3, f.s, f.s * 0.6); });
    }
    g.restore();
  }
  function amb(rd, g, dt, now, W, H, cell, S) {
    if (!on() || !S || !S.board) return;
    try { river(rd, g, now, cell, S); } catch (e) {}
    if (set().weatherFx !== false && rd.canvas && rd.canvas.id === 'gameCanvas') { try { weather(rd, g, Math.min(0.2, dt), now, W, H, cell, S); } catch (e) {} }
  }

  /* ---------- 3) 색감 (판 그림을 만들 때 한 번) ---------- */
  function grade(b, W, H, B) {
    if (set().vfx === false) return;
    b.save();
    b.globalCompositeOperation = 'soft-light'; b.globalAlpha = 0.22; b.fillStyle = '#808080';
    const cg = b.createLinearGradient(0, 0, 0, H); cg.addColorStop(0, '#9a9aa6'); cg.addColorStop(0.5, '#8a8478'); cg.addColorStop(1, '#6a6870');   // 위는 살짝 밝게, 아래는 깊게 → 입체감
    b.fillStyle = cg; b.fillRect(0, 0, W, H);
    b.globalCompositeOperation = 'saturation'; b.globalAlpha = 0.08; b.fillStyle = 'hsl(30,100%,50%)'; b.fillRect(0, 0, W, H);   // 채도 조금 ↑
    b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1;
    const r0 = Math.min(W, H) * 0.55, r1 = Math.hypot(W, H) * 0.62, vg = b.createRadialGradient(W / 2, H / 2, r0, W / 2, H / 2, r1);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.26)'); b.fillStyle = vg; b.fillRect(0, 0, W, H);
    b.restore();
  }

  /* ---------- 4) 확대 장면 배경 흐림 ---------- */
  let dS1 = null, dS2 = null, dS3 = null, dKey = null;
  function dof(g, src, ver, cx, cy, amt, W, H, cell) {
    if (!src || amt < 0.04 || !on()) return;
    const w1 = Math.max(8, Math.round(W / 4)), h1 = Math.max(8, Math.round(H / 4)), w2 = Math.max(4, Math.round(W / 10)), h2 = Math.max(4, Math.round(H / 10));
    if (!dS1) { dS1 = document.createElement('canvas'); dS2 = document.createElement('canvas'); dS3 = document.createElement('canvas'); }
    if (dKey !== ver || dS2.width !== w2 || dS2.height !== h2) {
      dKey = ver; dS1.width = w1; dS1.height = h1; dS2.width = w2; dS2.height = h2;
      const a = dS1.getContext('2d'); a.imageSmoothingEnabled = true; a.imageSmoothingQuality = 'high'; a.drawImage(src, 0, 0, w1, h1);
      const b = dS2.getContext('2d'); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high'; b.drawImage(dS1, 0, 0, w2, h2);
    }
    dS3.width = w2; dS3.height = h2; const c = dS3.getContext('2d'); c.drawImage(dS2, 0, 0);
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.2 * amt; c.drawImage(dS2, 0, 0); c.globalAlpha = 1;   // v4.57 흐린 곳 살짝 어둡게: 작은 그림에서 미리 섞음 (화면 전체를 두 번 칠하던 것 → 한 번)
    const sx = w2 / W, sy = h2 / H, X = cx * sx, Y = cy * sy, r0 = cell * 1.5 * sx, r1 = cell * 3.4 * sx;
    c.globalCompositeOperation = 'destination-out'; const gr = c.createRadialGradient(X, Y, r0, X, Y, r1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(X, Y); c.scale(1, 0.8); c.translate(-X, -Y); c.fillStyle = gr; c.fillRect(0, 0, w2, h2 / 0.8 + h2); c.restore();
    g.save(); g.globalAlpha = Math.min(0.92, amt); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(dS3, 0, 0, W, H); g.restore();
  }

  /* ---------- 5) 장군 이펙트: 스킨 컨셉대로 ---------- */
  const STYLE = { warlord: 'flame', dragons: 'flame', demon: 'flame', mukbang: 'flame', halloween: 'ghost', kof2: 'flame',
    wuxia: 'ink', origami: 'paper', jujutsu: 'chain', bleach: 'chain', paladin: 'holy', greek: 'holy', beasts: 'petal', joseon: 'petal', hanbok: 'petal', meteor: 'paper', meteorw: 'stars', zodiac: 'stars',
    magical: 'ribbon', hero2: 'ribbon', doll2: 'ribbon', dessert: 'ribbon', clockwork: 'notes', splash: 'ribbon', steampunk: 'gears', cards: 'cards', soccer2: 'ball', base2: 'ball', xmas: 'ribbon', gundam: 'bolt', classic: 'bolt' };
  function skinOfPiece(S, idx) {
    const p = S.board[idx]; if (!p) return null;
    try { return MJ.ThemeFX && MJ.ThemeFX.skinOf ? MJ.ThemeFX.skinOf(S.loadout, p.s, p.t) : null; } catch (e) { return null; }
  }
  function colsOf(id, p, side) {
    const T = MJ.ThemeFX && MJ.ThemeFX.THEMES[id], PC = MJ.ThemeFX && MJ.ThemeFX._fx.P_COL[id];
    const c1 = (PC && PC[p.t]) || (T && T.col && T.col[0]) || (MJ.CONFIG.sides[side] || {}).aura || '#ff4040', c2 = (T && T.col && T.col[1]) || '#ffffff';
    return [c1, c2];
  }
  function glyph(g, ch, x, y, s, col, rot) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.font = `900 ${s}px "Jua", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(ch, 0, 0); g.restore(); }
  function beam(g, style, ax, ay, kx, ky, c1, c2, now, cell, bi) {
    const dx = kx - ax, dy = ky - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, t = now / 1000, ang = Math.atan2(dy, dx);
    const P = u => [ax + dx * u, ay + dy * u];
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    const wavy = (amp, fq, sp, w, col, a) => { g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = a; g.beginPath(); for (let i = 0; i <= 28; i++) { const u = i / 28, e = Math.sin(u * Math.PI), o = Math.sin(u * fq - t * sp + bi) * amp * e, [x, y] = P(u); i ? g.lineTo(x + nx * o, y + ny * o) : g.moveTo(x, y); } g.stroke(); };
    const flow = (n, sp, fn) => { for (let k = 0; k < n; k++) { const u = (t * sp + k / n + bi * 0.13) % 1; fn(u, k); } };
    // 모든 스타일 공통: 길을 따라 컨셉 색 기운이 은은하게 번짐 (화려함 ↑)
    { const n = Math.max(4, Math.round(len / (cell * 0.32))), gi = glow(c1); for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = P(u), k = 0.5 + 0.5 * Math.sin(t * 4 - u * 9 + bi), s = cell * (0.42 + 0.2 * k) * (0.55 + 0.45 * Math.sin(u * Math.PI)); g.globalAlpha = 0.22 + 0.16 * k; g.drawImage(gi, x - s, y - s, s * 2, s * 2); } }
    switch (style) {
      case 'flame':
        wavy(cell * 0.12, 9, 7, cell * 0.22, c1, 0.35); wavy(cell * 0.07, 13, 10, cell * 0.1, '#ffd080', 0.6); wavy(cell * 0.03, 17, 12, cell * 0.035, '#ffffff', 0.7);
        flow(10, 0.9, (u, k) => { const [x, y] = P(u), o = Math.sin(u * 20 + k) * cell * 0.15, s = cell * (0.22 + 0.15 * Math.sin(t * 9 + k)) * Math.sin(u * Math.PI); g.globalAlpha = 0.8; g.drawImage(glow(k % 2 ? c1 : '#ffb040'), x + nx * o - s, y + ny * o - s - cell * 0.1 * u, s * 2, s * 2); });
        break;
      case 'ink':
        g.globalCompositeOperation = 'source-over';
        for (let j = 0; j < 3; j++) wavy(cell * 0.07, 5 + j, 2, cell * (0.26 - j * 0.07), j ? 'rgba(30,30,40,.55)' : 'rgba(10,10,20,.4)', 0.9);
        g.globalCompositeOperation = 'lighter'; wavy(cell * 0.04, 6, 3, cell * 0.03, c1, 0.8);
        flow(5, 0.5, (u, k) => { const [x, y] = P(u), s = cell * 0.12; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.6 * Math.sin(u * Math.PI); g.fillStyle = '#101018'; g.beginPath(); g.arc(x + nx * Math.sin(k * 3) * cell * 0.22, y + ny * Math.sin(k * 3) * cell * 0.22, s * (0.7 + 0.5 * Math.sin(k)), 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * Math.sin(u * Math.PI); g.drawImage(glow(c1), x - s * 2, y - s * 2, s * 4, s * 4); });
        break;
      case 'paper':
        wavy(cell * 0.06, 6, 3, cell * 0.04, c1, 0.6);
        flow(7, 0.45, (u, k) => { const [x, y] = P(u), s = cell * 0.16; g.save(); g.translate(x + nx * Math.sin(u * 12 + k) * cell * 0.18, y + ny * Math.sin(u * 12 + k) * cell * 0.18); g.rotate(t * 3 + k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.9 * Math.sin(u * Math.PI); g.fillStyle = k % 2 ? c1 : c2; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.8, s * 0.6); g.lineTo(-s * 0.8, s * 0.6); g.closePath(); g.fill(); g.restore(); });
        break;
      case 'chain':
        g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < Math.floor(len / (cell * 0.22)); i++) { const u = (i + 0.5) / Math.floor(len / (cell * 0.22)), [x, y] = P(u), sh = Math.sin(t * 14 + i) * cell * 0.02; g.save(); g.translate(x + nx * sh, y + ny * sh); g.rotate(ang + (i % 2 ? Math.PI / 2 * 0.0 : 0)); g.strokeStyle = i % 2 ? c1 : '#d8d0f0'; g.globalAlpha = 0.85; g.lineWidth = cell * 0.04; g.beginPath(); g.ellipse(0, 0, cell * 0.13, i % 2 ? cell * 0.035 : cell * 0.07, 0, 0, TAU); g.stroke(); g.restore(); }
        g.globalCompositeOperation = 'lighter'; flow(3, 0.7, u => { const [x, y] = P(u), s = cell * 0.3; g.globalAlpha = 0.7 * Math.sin(u * Math.PI); g.drawImage(glow(c1), x - s, y - s, s * 2, s * 2); });
        break;
      case 'holy': {
        const w = cell * (0.28 + 0.06 * Math.sin(t * 5)), lg = g.createLinearGradient(ax + nx * w, ay + ny * w, ax - nx * w, ay - ny * w);
        lg.addColorStop(0, 'rgba(255,240,180,0)'); lg.addColorStop(0.5, 'rgba(255,250,220,.55)'); lg.addColorStop(1, 'rgba(255,240,180,0)');
        g.fillStyle = lg; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(ax + nx * w * 0.4, ay + ny * w * 0.4); g.lineTo(kx + nx * w, ky + ny * w); g.lineTo(kx - nx * w, ky - ny * w); g.lineTo(ax - nx * w * 0.4, ay - ny * w * 0.4); g.closePath(); g.fill();
        wavy(0, 1, 0, cell * 0.04, '#ffffff', 0.85);
        flow(6, 0.4, (u, k) => { const [x, y] = P(u), s = cell * 0.14; g.save(); g.translate(x + nx * Math.sin(k * 2.3) * cell * 0.25, y + ny * Math.sin(k * 2.3) * cell * 0.25 - Math.sin(u * Math.PI) * cell * 0.1); g.rotate(Math.sin(t * 3 + k) * 0.6); g.globalAlpha = 0.85 * Math.sin(u * Math.PI); g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(0, 0, s * 0.35, s, 0, 0, TAU); g.fill(); g.restore(); });
        break; }
      case 'petal':
        wavy(cell * 0.1, 7, 4, cell * 0.06, c1, 0.6); wavy(cell * 0.1, 7, 4 + 1, cell * 0.06, c2, 0.4);
        flow(9, 0.5, (u, k) => { const [x, y] = P(u), o = Math.sin(u * 14 + k * 1.7) * cell * 0.25, s = cell * 0.08; g.save(); g.translate(x + nx * o, y + ny * o); g.rotate(t * 4 + k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.9 * Math.sin(u * Math.PI); g.fillStyle = ['#ff6a8a', '#ffd86a', '#ffffff', '#6ab8ff', '#ff9ab8'][k % 5]; g.beginPath(); g.ellipse(0, 0, s * 1.3, s * 0.7, 0, 0, TAU); g.fill(); g.restore(); });
        break;
      case 'stars': {
        const n = Math.max(3, Math.round(len / (cell * 0.7)));
        g.strokeStyle = c1; g.globalAlpha = 0.45; g.lineWidth = cell * 0.025; g.setLineDash([cell * 0.08, cell * 0.12]); g.lineDashOffset = -t * cell * 0.8; g.beginPath(); g.moveTo(ax, ay); g.lineTo(kx, ky); g.stroke(); g.setLineDash([]);
        for (let i = 0; i <= n; i++) { const [x, y] = P(i / n), k = 0.5 + 0.5 * Math.sin(t * 5 + i), s = cell * (0.18 + 0.14 * k); g.globalAlpha = 0.6 + 0.4 * k; g.drawImage(starS(), x - s / 2, y - s / 2, s, s); g.drawImage(glow(c1), x - s, y - s, s * 2, s * 2); }
        break; }
      case 'ribbon':
        for (let j = 0; j < 2; j++) wavy(cell * 0.18, 6, 5 + j * 2, cell * 0.07, j ? c2 : c1, 0.65);
        flow(5, 0.55, (u, k) => { const [x, y] = P(u); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95 * Math.sin(u * Math.PI); glyph(g, k % 2 ? '♥' : '★', x + nx * Math.sin(u * 10 + k) * cell * 0.2, y + ny * Math.sin(u * 10 + k) * cell * 0.2, cell * 0.24, k % 2 ? '#ff6aa8' : '#ffe27a', t * 2 + k); });
        break;
      case 'notes':
        for (let j = -2; j <= 2; j++) { g.strokeStyle = '#ffe8a0'; g.globalAlpha = 0.28; g.lineWidth = Math.max(1, cell * 0.012); g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, e = Math.sin(u * Math.PI), o = (j * cell * 0.055 + Math.sin(u * 6 - t * 3) * cell * 0.08) * e, [x, y] = P(u); i ? g.lineTo(x + nx * o, y + ny * o) : g.moveTo(x, y); } g.stroke(); }
        flow(6, 0.5, (u, k) => { const [x, y] = P(u), o = Math.sin(u * 6 - t * 3) * cell * 0.08 * Math.sin(u * Math.PI); g.globalAlpha = 0.8 * Math.sin(u * Math.PI); const gs = cell * 0.36; g.drawImage(glow(c1), x + nx * o - gs, y + ny * o - gs, gs * 2, gs * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.sin(u * Math.PI); glyph(g, ['♪', '♫', '♩'][k % 3], x + nx * o, y + ny * o - cell * 0.05, cell * 0.44, k % 2 ? '#ffd86a' : '#ffffff', Math.sin(t * 4 + k) * 0.3); g.globalCompositeOperation = 'lighter'; });
        break;
      case 'gears':
        wavy(0, 1, 0, cell * 0.05, '#c08a3a', 0.6);
        flow(5, 0.35, (u, k) => { const [x, y] = P(u), r = cell * 0.22; g.save(); g.translate(x, y); g.rotate(t * (k % 2 ? 4 : -4)); g.globalAlpha = 0.6 * Math.sin(u * Math.PI); g.drawImage(glow('#ffb040'), -r * 1.8, -r * 1.8, r * 3.6, r * 3.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95 * Math.sin(u * Math.PI); g.strokeStyle = '#ffc060'; g.lineWidth = cell * 0.05; g.beginPath(); for (let i = 0; i <= 32; i++) { const q = i / 32 * TAU, rr = r * (i % 4 < 2 ? 1 : 0.78); i ? g.lineTo(Math.cos(q) * rr, Math.sin(q) * rr) : g.moveTo(rr, 0); } g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.stroke(); g.restore(); });
        break;
      case 'cards':
        flow(5, 0.4, (u, k) => { const [x, y] = P(u), s = cell * 0.36; g.save(); g.translate(x + nx * Math.sin(u * 8 + k) * cell * 0.12, y + ny * Math.sin(u * 8 + k) * cell * 0.12); g.rotate(ang + Math.sin(t * 3 + k) * 0.5); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95 * Math.sin(u * Math.PI); g.fillStyle = '#fffaf0'; g.fillRect(-s * 0.35, -s * 0.5, s * 0.7, s); g.strokeStyle = '#c8a050'; g.lineWidth = cell * 0.015; g.strokeRect(-s * 0.35, -s * 0.5, s * 0.7, s); glyph(g, ['♠', '♥', '♦', '♣'][k % 4], 0, 0, s * 0.5, k % 4 === 1 || k % 4 === 2 ? '#d81e3a' : '#1c2030'); g.restore(); });
        wavy(cell * 0.04, 8, 3, cell * 0.03, c1, 0.6);
        break;
      case 'ball': {
        g.strokeStyle = '#ffffff'; g.globalAlpha = 0.55; g.lineWidth = cell * 0.03; g.setLineDash([cell * 0.05, cell * 0.1]); g.lineDashOffset = -t * cell; g.beginPath();
        for (let i = 0; i <= 20; i++) { const u = i / 20, [x, y] = P(u), h = Math.sin(u * Math.PI) * cell * 0.6; i ? g.lineTo(x, y - h) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
        for (let q = 1; q <= 6; q++) { const uu = ((t * 0.6 + bi * 0.3) % 1) - q * 0.025; if (uu > 0) { const [qx, qy] = P(uu), qh = Math.sin(uu * Math.PI) * cell * 0.6, qs = cell * 0.22 * (1 - q / 7); g.globalAlpha = 0.5 * (1 - q / 7); g.drawImage(glow(c1), qx - qs, qy - qh - qs, qs * 2, qs * 2); } }
        const u = (t * 0.6 + bi * 0.3) % 1, [x, y] = P(u), h = Math.sin(u * Math.PI) * cell * 0.6, s = cell * 0.3; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y - h, s * 0.5, 0, TAU); g.fill(); g.strokeStyle = '#333'; g.lineWidth = cell * 0.015; g.stroke(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(glow(c1), x - s, y - h - s, s * 2, s * 2);
        break; }
      case 'ghost':
        wavy(cell * 0.14, 6, 3, cell * 0.12, '#a060ff', 0.4); wavy(cell * 0.08, 9, 5, cell * 0.05, '#ff9a3a', 0.6);
        flow(4, 0.35, (u, k) => { const [x, y] = P(u), s = cell * 0.3, o = Math.sin(u * 9 + k) * cell * 0.2; g.globalAlpha = 0.7 * Math.sin(u * Math.PI); g.drawImage(glow('#c8a0ff'), x + nx * o - s, y + ny * o - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; glyph(g, k % 2 ? '🦇' : '👻', x + nx * o, y + ny * o, cell * 0.28, '#fff'); g.globalCompositeOperation = 'lighter'; });
        break;
      default: {   // bolt: 예전 전류
        g.globalAlpha = 0.55 + 0.25 * Math.sin(now / 70 + bi); g.strokeStyle = c1; g.lineWidth = cell * 0.09;
        g.beginPath(); g.moveTo(ax, ay); const sd = Math.floor(now / 60) + bi * 7;
        for (let i = 1; i < 9; i++) { const u = i / 9, j = (hash(sd, i) - 0.5) * cell * 0.44; g.lineTo(ax + dx * u + nx * j, ay + dy * u + ny * j); }
        g.lineTo(kx, ky); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = cell * 0.03; g.stroke();
        flow(3, 1.4, u => { const [x, y] = P(u), z = cell * 0.28; g.globalAlpha = Math.sin(u * Math.PI); g.drawImage(glow(c1), x - z, y - z, z * 2, z * 2); });
      }
    }
    // 궁 쪽 끝: 컨셉 색 고리
    const k = (t * 1.4 + bi * 0.3) % 1; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - k) * 0.6; g.strokeStyle = c1; g.lineWidth = cell * 0.04; g.beginPath(); g.ellipse(kx, ky + cell * 0.3, cell * (0.3 + k * 0.5), cell * (0.1 + k * 0.17), 0, 0, TAU); g.stroke();
    g.restore();
  }
  /* gfx.js 가 부름: 장군을 건 기물마다 그 스킨 컨셉 선 */
  function checkBeams(rd, g, S, beams, kx, ky, now, cell) {
    const S0 = st(rd), key = S.checkIdx + '|' + beams.join(',');
    if (key !== S0.chkKey) { S0.chkKey = key; pulse(rd); }
    beams.forEach((a, bi) => {
      const p = S.board[a]; if (!p) return;
      const id = skinOfPiece(S, a), [c1, c2] = colsOf(id, p, p.s), [ax, ay] = rd.cellXY(a);
      beam(g, STYLE[id] || 'bolt', ax, ay, kx, ky, c1, c2, now, cell, bi);
    });
  }
  /* 장군 순간 색 대비 ↑ (아주 짧게, 판 그림만 — CSS 필터) */
  function pulse(rd) {
    return;   // v4.67 화면 전체 색 필터 뺌
    const cv = rd.canvas;
    if (cv.style.filter && cv.style.filter.indexOf('grayscale') >= 0) return;
    cv.style.filter = 'saturate(1.35) contrast(1.12) brightness(1.04)';
    setTimeout(() => { if (cv.style.filter.indexOf('saturate(1.35)') >= 0) cv.style.filter = ''; }, 420);
  }
  function reset(rd) { const S0 = st(rd); S0.wx = null; if (MJ.Env && rd.canvas && rd.canvas.id === 'gameCanvas') MJ.Env.weather(null); S0.snow = null; S0.wxNext = 0; S0.drops.length = 0; S0.flakes.length = 0; S0.rip.length = 0; S0.fog.length = 0; }
  function busy(rd) { const S0 = states.get(rd); return !!(S0 && (S0.wx || S0.snow)); }
  function force(rd, ty) { const S0 = st(rd), t = performance.now() / 1000; S0.wx = { ty, t0: t - 5, dur: 30 }; if (ty === 'snow') S0.snow = { t0: t - 20, pts: null, melt: 0 }; }   // 시험용
  return { amb, grade, dof, checkBeams, reset, busy, STYLE, _force: force, _beam: beam };
})();
