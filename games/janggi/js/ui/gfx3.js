/* =========================================================
 * v4.53 그래픽 향상 팩 3 (MJ.GFX3)
 *  1) 타격 자국: 큰 공격 자리에 스킨 컨셉대로 자국이 남았다가 서서히 사라짐 (그을음·얼음·먹물·금·번개·빛 문양·꽃잎·톱니)
 *  2) 기물에 비치는 빛: 폭발·번개 색이 둘레 장기알의 그쪽 테두리에 비치고, 반대쪽으로 그림자가 길게 늘어남
 *  3) 충격파 일그러짐: 큰 타격 때 판 그림만 물결처럼 일렁임 (판 선·기물은 그 위에 또렷이)
 *  4) 고르기·놓기: 고르면 살짝 떠오르며 빛 알갱이, 갈 수 있는 칸이 물결처럼 차례로 켜짐, 놓으면 판 재질 파편
 *  느려지지 않게: 자국은 한 번 그려 둔 그림만 찍고(최대 8개) 휴대폰은 초당 20번 층에 얹음, 일그러짐은 0.5초·작은 조각만,
 *  비치는 빛은 0.45초만, 아무 일도 없으면 아무것도 그리지 않음. 설정: vfx(전체)·gfx(가볍게면 일그러짐 끔)
 * ========================================================= */
MJ.GFX3 = (function () {
  const TAU = Math.PI * 2, R = Math.random, set = () => MJ.Store.get().settings, on = () => set().vfx !== false;
  const states = new WeakMap();
  const st = rd => { let s = states.get(rd); if (!s) { s = { scars: [], lights: [], warp: null, bits: [], sel: -1, selT: 0, tg: null, tgT: 0, sparkT: 0 }; states.set(rd, s); } return s; };
  const cache = new Map();
  function spr(key, w, draw) { let c = cache.get(key); if (c) return c; if (cache.size > 90) cache.delete(cache.keys().next().value); c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'); g.translate(w / 2, w / 2); draw(g, w / 2); cache.set(key, c); return c; }
  const rng = seed => { let a = seed * 9301 + 49297; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; };
  const glow = c => MJ.glowSprite(c);

  /* ---------- 1) 타격 자국 ---------- */
  const BY = { flame: 'scorch', ink: 'ink', paper: 'crack', chain: 'curse', holy: 'rune', petal: 'petal', stars: 'rune', ribbon: 'rune', notes: 'rune', gears: 'scorch', cards: 'petal', ball: 'crack', ghost: 'curse', bolt: 'bolt' };
  const BEAST = { R: 'bolt', C: 'scorch', H: 'bolt', E: 'frost', A: 'scorch', P: 'crack', K: 'rune' }, DRAGON = { K: 'scorch', R: 'bolt', C: 'scorch', H: 'crack', E: 'frost', A: 'rune', P: 'curse' };
  const NM = 3;   // 모양 가짓수
  function jag(g, r, n, rnd, w) {   // 가운데에서 뻗는 금
    for (let i = 0; i < n; i++) {
      let a = i / n * TAU + rnd() * 0.5, x = Math.cos(a) * r * 0.08, y = Math.sin(a) * r * 0.08; const L = r * (0.55 + rnd() * 0.4), k = 5;
      for (let j = 0; j < k; j++) {
        a += (rnd() - 0.5) * 0.9; const nx = x + Math.cos(a) * L / k, ny = y + Math.sin(a) * L / k;
        g.lineWidth = w * (1 - j / k) + 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        if (j === 2 && rnd() < 0.8) { const b = a + (rnd() < 0.5 ? 1 : -1) * 0.8; g.lineWidth = w * 0.4; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(b) * L * 0.28, ny + Math.sin(b) * L * 0.28); g.stroke(); }
        x = nx; y = ny;
      }
    }
  }
  function scarImg(kind, v, col) {
    return spr('scar' + kind + v + (kind === 'rune' || kind === 'curse' || kind === 'bolt' ? col : ''), 220, (g, r) => {
      const q = rng(v * 17 + kind.length * 5 + 3), blot = (n, rr, c) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = q() * TAU, d = q() * rr; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * (0.05 + q() * 0.13), 0, TAU); g.fill(); } };
      const rad = (c0, c1, rr) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, rr); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.fill(); };
      g.lineCap = 'round';
      if (kind === 'scorch') {
        rad('rgba(14,8,6,.85)', 'rgba(40,22,12,.45)', r * 0.85);    // v4.58 굵은 방사선 대신 그을음만 (균열은 drawScars 가 얹음)
      } else if (kind === 'crack') {
        rad('rgba(20,14,10,.5)', 'rgba(30,20,14,.18)', r * 0.55); g.strokeStyle = 'rgba(255,240,215,.35)'; g.save(); g.translate(1.6, 1.8); jag(g, r, 7, rng(v * 17 + 28), 4.5); g.restore(); g.strokeStyle = 'rgba(18,10,6,.85)'; jag(g, r, 7, rng(v * 17 + 28), 4.5);
      } else if (kind === 'frost') {
        rad('rgba(225,246,255,.7)', 'rgba(150,210,255,.3)', r * 0.9);
        for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU + q() * 0.2); const L = r * (0.6 + q() * 0.32); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); for (let j = 1; j < 5; j++) { const x = L * j / 5, b = L * 0.2 * (1 - j / 6); g.moveTo(x, 0); g.lineTo(x + b, b); g.moveTo(x, 0); g.lineTo(x + b, -b); } g.stroke(); g.restore(); }
      } else if (kind === 'ink') {
        blot(16, r * 0.4, 'rgba(10,10,18,.8)'); blot(20, r * 0.82, 'rgba(14,14,24,.45)'); g.fillStyle = 'rgba(8,8,16,.8)';
        for (let i = 0; i < 12; i++) { const a = q() * TAU, d = r * (0.55 + q() * 0.4); g.save(); g.rotate(a); g.beginPath(); g.ellipse(d, 0, r * 0.09 * q() + 4, 2.5, 0, 0, TAU); g.fill(); g.restore(); }
      } else if (kind === 'bolt') {
        rad('rgba(18,14,26,.6)', 'rgba(24,20,40,.25)', r * 0.55); g.strokeStyle = col; g.globalAlpha = 0.35; jag(g, r, 8, rng(v + 40), 9); g.globalAlpha = 0.95; g.strokeStyle = '#1a1424'; jag(g, r, 8, rng(v + 40), 3.6); g.strokeStyle = col; g.globalAlpha = 0.9; jag(g, r, 8, rng(v + 40), 1.4);
      } else if (kind === 'curse') {
        rad('rgba(24,6,34,.7)', 'rgba(50,14,70,.32)', r * 0.8); g.strokeStyle = col; g.globalAlpha = 0.7;
        for (let i = 0; i < 9; i++) { g.save(); g.rotate(i / 9 * TAU); g.lineWidth = 3; g.beginPath(); g.moveTo(r * 0.2, 0); g.bezierCurveTo(r * 0.45, -r * 0.25, r * 0.6, r * 0.25, r * (0.75 + q() * 0.2), 0); g.stroke(); g.restore(); }
      } else if (kind === 'petal') {
        for (let i = 0; i < 26; i++) { const a = q() * TAU, d = r * Math.sqrt(q()) * 0.92; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(q() * TAU); g.globalAlpha = 0.55 + q() * 0.4; g.fillStyle = ['#ff9ec0', '#ffd0e0', '#ff7a9a', '#fff0f4'][i % 4]; g.beginPath(); g.ellipse(0, 0, 10, 5.5, 0, 0, TAU); g.fill(); g.restore(); }
      } else {   // rune: 빛 문양
        g.strokeStyle = col; g.globalAlpha = 0.9; g.lineWidth = 3; [0.92, 0.8, 0.4].forEach(k => { g.beginPath(); g.arc(0, 0, r * k, 0, TAU); g.stroke(); }); g.lineWidth = 2; const n = 5 + v, k = v === 1 ? 3 : 2;
        g.beginPath(); for (let i = 0; i <= n; i++) { const a = i * k / n * TAU - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); } g.stroke();
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.stroke(); }
      }
    });
  }
  const EMBER = { scorch: '#ff7a2a', bolt: null, rune: null, curse: '#b060ff', frost: '#bfeaff' };
  /* 잡은 순간 (game.js impact): 자국 + 자국 소리 */
  function capture(rd, m, piece, side, L, check) {
    if (MJ.Ground) { MJ.Ground.capture(rd, m, piece, side, L, check); return; }   // v4.76 자국은 컨셉별 여운(ground.js)이 맡음
    if (!on() || set().scars === false) return;
    const id = MJ.ThemeFX && MJ.ThemeFX.skinOf ? MJ.ThemeFX.skinOf(L, side, piece.t) : null, big = 'RCHK'.includes(piece.t) || m.cap.t === 'R' || check;
    if (!big && m.cap.t === 'P') return;
    const kind = id === 'beasts' ? BEAST[piece.t] : id === 'dragons' ? DRAGON[piece.t] : BY[((MJ.GFX2 && MJ.GFX2.STYLE) || {})[id]] || 'crack';
    const S = st(rd); S.scars = S.scars.filter(q => q.i !== m.to);
    S.scars.push({ i: m.to, kind, v: Math.floor(((m.from * 7 + m.to * 13) % 97) / 97 * NM), col: (MJ.CONFIG.sides[side] || {}).aura || '#ffd36b', t: performance.now(), life: big ? 38000 : 22000, z: big ? 2.5 : 1.7, rot: (m.from * 37 + m.to * 11) % 7 });
    if (S.scars.length > 8) S.scars.shift();
    const snd = { scorch: 'fire', bolt: 'zap', frost: 'frost' }[kind]; if (snd) MJ.Audio.play(snd, { vol: 0.4, delay: 0.12, rate: 0.92 + R() * 0.16 });
  }
  function drawScars(rd, g, now, cell) {
    const S = st(rd); if (!S.scars.length) return;
    S.scars = S.scars.filter(q => now - q.t < q.life);
    S.scars.forEach(q => {
      if ((q.kind === 'crack' || q.kind === 'scorch') && MJ.GFX5 && MJ.GFX5.ready()) { if (q.kind === 'scorch') { const [x6, y6] = rd.cellXY(q.i), z6 = cell * q.z * 0.9; g.save(); g.translate(x6, y6); g.scale(1, 0.7); g.globalAlpha = Math.min(1, (1 - (now - q.t) / q.life) * 2.2) * 0.55; g.drawImage(scarImg(q.kind, q.v, q.col), -z6 / 2, -z6 / 2, z6, z6); g.restore(); } const u5 = (now - q.t) / q.life, [x5, y5] = rd.cellXY(q.i); MJ.GFX5.crack(g, x5, y5, cell * q.z * 1.15 * Math.min(1, 0.6 + (now - q.t) / 300), q.v, q.rot, Math.min(1, (1 - u5) * 2.2) * 0.6, Math.max(0, 1 - (now - q.t) / 2600), q.kind === 'scorch' ? '#ff8a30' : q.col); return; }   // v4.58
      const u = (now - q.t) / q.life, [x, y] = rd.cellXY(q.i), im = scarImg(q.kind, q.v, q.col), z = cell * q.z * Math.min(1, 0.6 + (now - q.t) / 300), a = Math.min(1, (1 - u) * 2.2);
      g.save(); g.translate(x, y); g.scale(1, 0.92); g.rotate(q.rot); g.globalAlpha = a * (q.kind === 'rune' ? 0.5 + 0.25 * Math.sin(now / 500) : 0.72);
      if (q.kind === 'rune') { g.globalCompositeOperation = 'lighter'; g.rotate(now / 9000); }
      g.drawImage(im, -z / 2, -z / 2, z, z); g.restore();
      const heat = Math.max(0, 1 - (now - q.t) / (q.kind === 'scorch' ? 9000 : 4500)), ec = EMBER[q.kind] === undefined ? null : EMBER[q.kind] || q.col;   // 식어 가는 잔불
      if (heat > 0 && ec) { const k = heat * (0.4 + 0.2 * Math.sin(now / 170 + q.rot)), s = cell * q.z * 0.42; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.drawImage(glow(ec), x - s, y - s, s * 2, s * 2); g.restore(); }
    });
  }
  /* 은은한 층 (휴대폰은 초당 20번만 불림): 자국은 강 물결 위, 판 선 아래 */
  function amb(rd, g, now, cell) { if (on()) drawScars(rd, g, now, cell); }

  /* ---------- 2)·3) 타격 순간 (renderer fxImpact) ---------- */
  function impact(rd, x, y, col, tier, cell) {
    if (!on()) return;
    const S = st(rd), now = performance.now();
    if (!(rd.canvas && rd.canvas.id === 'gameCanvas')) S.lights.push({ x, y, col, t: now, life: 300 + tier * 90, r: cell * (1.9 + tier * 0.8), a: 0.55 + tier * 0.15 }); if (S.lights.length > 3) S.lights.shift();
    if (tier >= 2 && set().gfx !== 'normal' && set().camera !== false) { if (tier >= 3) MJ.Audio.play('warp', { vol: 0.35, wet: 0.8 }); }
  }
  /* 판 그림을 고리 조각으로 나눠 안팎으로 밀어 그림 (src = 이미 그려 둔 판 한 장) */
  function warp(rd, g, src, now, W, H) {
    const S = states.get(rd), q = S && S.warp; if (!q || !src || !src.width) return;
    const u = (now - q.t) / q.life; if (u >= 1 || u < 0) { S.warp = null; return; }
    const n = MJ.LITE ? 3 : 6, front = q.r * (1 - Math.pow(1 - u, 2)), band = q.r * 0.34, k = src.width / W, amp = 0.11 * q.a * (1 - u);
    g.save(); if (MJ.LITE) g.imageSmoothingQuality = 'low';
    for (let i = 0; i < n; i++) {
      const p = (i + 0.5) / n, r0 = Math.max(0, front - band + 2 * band * i / n), r1 = front - band + 2 * band * (i + 1) / n; if (r1 <= 2) continue;
      const s = 1 + amp * Math.sin(p * TAU) * 1.0, sr = r1 / s + 2;   // 앞은 부풀고 뒤는 오므라듦
      const sx = Math.max(0, q.x - sr), sy = Math.max(0, q.y - sr), ex = Math.min(W, q.x + sr), ey = Math.min(H, q.y + sr); if (ex <= sx || ey <= sy) continue;
      g.save(); g.beginPath(); g.arc(q.x, q.y, r1, 0, TAU); g.arc(q.x, q.y, r0, 0, TAU, true); g.clip();
      g.drawImage(src, sx * k, sy * k, (ex - sx) * k, (ey - sy) * k, q.x + (sx - q.x) * s, q.y + (sy - q.y) * s, (ex - sx) * s, (ey - sy) * s); g.restore();
    }
    g.globalAlpha = (1 - u) * 0.5 * q.a; g.lineWidth = band * 0.22; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(q.x, q.y, Math.max(1, front - band * 0.2), 0, TAU); g.stroke();
    g.globalAlpha *= 0.7; g.strokeStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.arc(q.x, q.y, Math.max(1, front + band * 0.25), 0, TAU); g.stroke(); g.restore();
  }

  /* ---------- 4) 고르기·놓기 ---------- */
  const MAT = { stone: ['#d8d4cc', '#8a857c', '#b8b2a6'], wood: ['#e8c48a', '#8a5a2a', '#c8925a'], snow: ['#ffffff', '#dff0ff', '#b8dcff'], lava: ['#ffb04a', '#ff5a1a', '#5a2a1a'], neon: ['#60f0ff', '#ff5ae0', '#ffffff'], water: ['#e8faff', '#8fdcff', '#ffffff'], cloud: ['#ffffff', '#f0e8ff', '#ffe9b0'], paper: ['#fffaf0', '#c8bfae', '#3a3a44'], petal: ['#ffc2d6', '#ff8fb0', '#fff0f5'], leaf: ['#ff9a4a', '#e05a2a', '#ffcf6a'], metal: ['#ffd890', '#c08a3a', '#8a8f98'] };
  const MAT_BY = { ocean: 'water', night: 'cloud', sakura: 'petal', 'sakura-valley': 'petal', 'cyber-holo': 'neon', 'stone-dragon': 'stone', 'spring-garden': 'petal', steampunk: 'metal', 'heaven-palace': 'cloud', 'moon-sakura': 'petal', 'neon-dragon': 'neon', 'fire-dragon': 'lava', 'ocean-palace': 'water', 'fairy-forest': 'petal', 'royal-court': 'stone', 'heaven-clouds': 'cloud', 'dragon-sea': 'water', 'ink-scroll': 'paper', 'lava-forge': 'lava', 'snow-glacier': 'snow', 'season-spring': 'petal', 'season-summer': 'water', 'season-autumn': 'leaf', autumn: 'leaf', 'season-winter': 'snow', circuit: 'neon', 'sky-whale': 'cloud', 'moon-base': 'stone', sketchbook: 'paper', arcade: 'neon', fossil: 'stone' };
  const matOf = rd => MAT_BY[((rd && rd.state && rd.state.boardDef) || {}).id] || 'wood';   // v4.57 판 재질 (먼지 색·발소리)
  function place(rd, idx, piece, cell) {
    if (!on() || !rd.cellXY) return; const S = st(rd), [x, y] = rd.cellXY(idx), B = rd.state.boardDef || {}, cols = MAT[MAT_BY[B.id] || 'wood'], n = Math.round((piece.t === 'R' || piece.t === 'C' ? 20 : 13) * (MJ.LITE ? 0.6 : 1));
    for (let i = 0; i < n; i++) { const a = R() * TAU, v = cell * (1.4 + R() * 2.4); S.bits.push({ k: 'chip', x: x + Math.cos(a) * cell * 0.3, y: y + cell * 0.22 + Math.sin(a) * cell * 0.12, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.45, h: 0, vh: cell * (1.6 + R() * 2.6), s: cell * (0.03 + R() * 0.055), r: R() * 7, vr: (R() - 0.5) * 16, col: cols[i % cols.length], t: 0, life: 0.55 + R() * 0.35 }); }
    S.bits.push({ k: 'ring', x, y: y + cell * 0.2, t: 0, life: 0.42, col: cols[0], s: cell });
    if (S.bits.length > 90) S.bits.splice(0, S.bits.length - 90);
  }
  const ELAS = u => u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 9);
  /* 고른 기물이 떠 있는 높이(px) */
  function lift(rd, i, now, cell) {
    if (!on()) return 0; const S = st(rd); if (S.sel !== i) { S.sel = i; S.selT = now; for (let k = 0; k < (MJ.LITE ? 7 : 12); k++) mote(rd, S, i, cell, true); }
    return cell * (0.15 * ELAS((now - S.selT) / 420) + 0.018 * Math.sin(now / 300));
  }
  function mote(rd, S, i, cell, first) {
    const p = rd.state.board[i]; if (!p) return; const [x, y] = rd.cellXY(i), a = R() * TAU, d = cell * (0.34 + R() * 0.2);
    S.bits.push({ k: 'mote', x: x + Math.cos(a) * d, y: y + cell * 0.25 + Math.sin(a) * d * 0.5, vy: -cell * (0.5 + R() * 0.8), s: cell * (0.06 + R() * 0.07), col: R() < 0.35 ? '#fff0b0' : (MJ.CONFIG.sides[p.s] || {}).aura || '#ffd36b', t: first ? -R() * 0.15 : 0, life: 0.7 + R() * 0.5 });
  }
  /* 매 프레임: 이펙트 층 (판 선·기물 아래) */
  function under(rd, g, dt, now, W, H, cell, Sb) {
    const S = states.get(rd); if (!on() || !rd.cellXY) return;
    if (!S) { if (Sb.selected >= 0) st(rd); return; }
    if (Sb.selected < 0) S.sel = -1;
    // 떠 있는 기물의 그림자 + 솟는 빛 알갱이
    if (Sb.selected >= 0 && Sb.board[Sb.selected]) {
      const [x, y] = rd.cellXY(Sb.selected), r = cell * 0.44; g.save(); g.globalAlpha = 0.42; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + r * 0.95, r * 0.86, r * 0.3, 0, 0, TAU); g.fill(); g.restore();
      S.sparkT -= dt; if (S.sparkT <= 0) { S.sparkT = MJ.LITE ? 0.16 : 0.08; mote(rd, S, Sb.selected, cell); }
      // 갈 수 있는 칸이 가까운 곳부터 물결처럼 켜짐: 칸 바닥 빛 + 그 순간 번쩍 고리 + 퍼지는 물결
      const T = Sb.targets;
      if (T && T.length) {
        if (S.tg !== T) { S.tg = T; S.tgT = now; }
        const e = now - S.tgT, col = (MJ.CONFIG.sides[Sb.board[Sb.selected].s] || {}).aura || '#3cffb0', gi = glow(col), gr = glow('#ff4040'); g.save(); g.globalCompositeOperation = 'lighter';
        if (e < 900) { const u = e / 900; g.globalAlpha = (1 - u) * 0.4; g.strokeStyle = col; g.lineWidth = cell * 0.14 * (1 - u) + 1; g.beginPath(); g.arc(x, y, cell * (0.4 + u * 7), 0, TAU); g.stroke(); }
        for (const m of T) {
          const [tx, ty] = rd.cellXY(m.to), d = Math.hypot(tx - x, ty - y) / cell, k = (e - d * 35) / 260; if (k <= 0) continue;
          const s = cell * 0.62; g.globalAlpha = Math.min(1, k) * (0.26 + 0.12 * Math.sin(now / 260 - d * 1.1)); g.drawImage(m.cap ? gr : gi, tx - s, ty - s * 0.8, s * 2, s * 1.6);
          if (k < 1.6) { const u = k / 1.6; g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = m.cap ? '#ff7a7a' : '#ffffff'; g.lineWidth = cell * 0.05 * (1 - u) + 0.6; g.beginPath(); g.arc(tx, ty, cell * (0.12 + u * 0.42), 0, TAU); g.stroke(); }
        }
        g.restore();
      } else S.tg = null;
    } else S.tg = null;
    // 비치는 빛의 반대쪽 그림자
    if (S.lights.length) {
      S.lights = S.lights.filter(l => now - l.t < l.life);
      if (Sb.board && S.lights.length) { const l = S.lights[S.lights.length - 1], k = 1 - (now - l.t) / l.life, hid = rd.hiddenIdx; g.save(); g.strokeStyle = '#000'; g.lineCap = 'round';
        near(rd, Sb, l, cell, hid, (x, y, dx, dy, f) => { const r = cell * 0.36; g.globalAlpha = 0.3 * k * f; g.lineWidth = r * 1.5; g.beginPath(); g.moveTo(x + dx * r * 0.4, y + dy * r * 0.4); g.lineTo(x + dx * r * (1 + f * 1.8), y + dy * r * (1 + f * 1.8)); g.stroke(); }); g.restore(); }
    }
    if (!S.bits.length) return;
    g.save();
    S.bits = S.bits.filter(b => {
      b.t += dt; if (b.t < 0) return true; const u = b.t / b.life; if (u >= 1) return false;
      if (b.k === 'chip') { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.95; b.vy *= 0.95; b.vh -= cell * 11 * dt; b.h += b.vh * dt; if (b.h < 0) { b.h = 0; b.vh *= -0.4; } b.r += b.vr * dt; g.globalAlpha = Math.min(1, (1 - u) * 2.5); g.fillStyle = b.col; g.save(); g.translate(b.x, b.y - b.h); g.rotate(b.r); g.fillRect(-b.s, -b.s * 0.6, b.s * 2, b.s * 1.2); g.restore(); }
      else if (b.k === 'ring') { g.globalAlpha = (1 - u) * 0.7; g.strokeStyle = b.col; g.lineWidth = b.s * 0.1 * (1 - u) + 0.8; g.beginPath(); g.ellipse(b.x, b.y, b.s * (0.35 + u * 0.75), b.s * (0.16 + u * 0.36), 0, 0, TAU); g.stroke(); }
      else { b.y += b.vy * dt; const s = b.s * (1 - u * 0.5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(u * Math.PI) * 0.95; g.drawImage(glow(b.col), b.x - s, b.y - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; }
      return true;
    });
    g.restore();
  }
  function near(rd, Sb, l, cell, hid, fn) {
    for (let i = 0; i < 90; i++) { const p = Sb.board[i]; if (!p || (hid && hid.has(i))) continue; const [x, y] = rd.cellXY(i), dx = x - l.x, dy = y - l.y, d = Math.hypot(dx, dy); if (d > l.r || d < cell * 0.3) continue; fn(x, y, dx / d, dy / d, 1 - d / l.r, p); }
  }
  /* 서 있는 기물 위: 장기알 테두리에만 얇게 (글자·그림은 가리지 않음) */
  function rim(rd, g, now, cell, Sb) {
    const S = states.get(rd); if (!S || !S.lights.length || !Sb.board) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    S.lights.forEach(l => { const e = (now - l.t) / l.life; if (e >= 1) return; const k = (e < 0.1 ? e / 0.1 : 1 - (e - 0.1) / 0.9) * l.a;
      near(rd, Sb, l, cell, rd.hiddenIdx, (x, y, dx, dy, f, p) => { const r = (rd.radiusOf ? rd.radiusOf(p) : cell * 0.4) * 0.97, a = Math.atan2(-dy, -dx), w = 0.5 + f * 0.55; g.globalAlpha = Math.min(1, k * (0.35 + f)); g.strokeStyle = l.col; g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r, a - w, a + w); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = r * 0.055; g.beginPath(); g.arc(x, y, r, a - w * 0.7, a + w * 0.7); g.stroke(); }); });
    g.restore();
  }
  function busy(rd) { const S = states.get(rd); return !!(S && (S.lights.length || S.warp || S.bits.length)); }
  function reset(rd) { if (MJ.Ground) MJ.Ground.reset(rd); const S = states.get(rd); if (S) { S.scars.length = S.lights.length = S.bits.length = 0; S.warp = null; S.sel = -1; S.tg = null; } }
  function rewind(rd, i) { const S = states.get(rd); if (S) S.scars = S.scars.filter(q => q.i !== i); }
  return { matOf, capture, impact, amb, under, rim, warp, lift, place, busy, reset, rewind, warping: rd => { const S = states.get(rd); return !!(S && S.warp); }, _st: st, _scar: scarImg };
})();
