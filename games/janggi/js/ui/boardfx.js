/* =========================================================
 * v4.44 장기판 전용 효과 (boards_all.js 팩 5 의 장기판 7종)
 *  - 전부 판 선·기물보다 아래에 그림. 기물 밑에는 부드러운 바탕 그늘을 깔아 어떤 무늬 위에서도 기물이 또렷함
 *  - 판마다 ① 늘 움직이는 배경 효과 ② 기물이 놓일 때 ③ 잡을 때 효과가 다름
 *  - 설정의 '파티클'을 끄면 배경 효과는 쉬고, 가벼운 모드(MJ.LITE)에서는 양을 줄임
 * ========================================================= */
MJ.BoardFX = (function () {
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pk = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let key = '', PS = [], EV = [], T = {}, hotUntil = 0;
  const add = o => { if (PS.length < (MJ.LITE ? 70 : 150)) PS.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, ay: 0, s: 2, life: 1, age: 0, c: '#fff', k: 'glow', a: 1, r: 0, vr: 0 }, o)); };
  const every = (id, sec, t) => { if (t < (T[id] || 0)) return false; const first = !T[id]; T[id] = t + sec * (MJ.LITE ? 1.8 : 1); return !first; };
  const glow = (g, c, x, y, r, a) => { g.globalAlpha = clamp(a, 0, 1); g.drawImage(MJ.glowSprite(c), x - r, y - r, r * 2, r * 2); };
  const line = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };

  function drawP(g, p) {
    const u = p.age / p.life, a = p.a * Math.min(1, u * 8) * (u > 0.55 ? (1 - u) / 0.45 : 1); g.globalAlpha = clamp(a, 0, 1);
    if (p.k === 'glow') { g.globalCompositeOperation = 'lighter'; const r = p.s * 2.4; g.drawImage(MJ.glowSprite(p.c), p.x - r, p.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; return; }
    if (p.k === 'puff') { const r = p.s * (1 + u * 1.6); g.drawImage(MJ.glowSprite(p.c), p.x - r, p.y - r, r * 2, r * 2); return; }
    g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = g.strokeStyle = p.c;
    if (p.k === 'px') { const q = Math.max(2, Math.round(p.s)); g.rotate(-p.r); g.fillRect(-q / 2, -q / 2, q, q); }
    else if (p.k === 'chip') g.fillRect(-p.s, -p.s * 0.5, p.s * 2, p.s);
    else if (p.k === 'spark') { g.lineWidth = Math.max(1, p.s * 0.4); g.rotate(Math.atan2(p.vy, p.vx) - p.r); g.beginPath(); g.moveTo(-p.s * 3, 0); g.lineTo(0, 0); g.stroke(); }
    else if (p.k === 'star') { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, R = i % 2 ? p.s * 0.35 : p.s; i ? g.lineTo(Math.cos(q) * R, Math.sin(q) * R) : g.moveTo(R, 0); } g.closePath(); g.fill(); }
    else if (p.k === 'drop') { g.beginPath(); g.ellipse(0, 0, p.s * 0.6, p.s, 0, 0, 7); g.fill(); }
    g.restore();
  }
  const burst = (x, y, n, v0, v1, f) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(v0, v1); add(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.6, 1.2), r: rnd(0, 6), vr: rnd(-5, 5) }, f(a))); } };
  const ring = (c, o) => EV.push(Object.assign({ k: 'ring', c, t: 0, d: 0.8, r: 1.3 }, o));

  /* ---------- 판별 효과: amb(g, B, t, dt) 늘 · land 놓일 때 · cap 잡을 때 ---------- */
  const FX = {
    /* 회로 기판: 격자 선을 따라 신호가 흐르고, 가운데 데이터 강에 빛줄기가 지나감 */
    circuit: {
      amb(g, B, t) {
        const { X, Y, cell } = B; g.globalCompositeOperation = 'lighter';
        if (!T.sig) T.sig = Array.from({ length: MJ.LITE ? 4 : 9 }, (_, i) => ({ c: Math.floor(rnd(0, 9)), r: Math.floor(rnd(0, 10)), h: i % 2, d: 1, u: Math.random() }));
        T.sig.forEach(s => {
          s.u += B.dt * 1.9; if (s.u >= 1) { s.u = 0; if (s.h) s.c += s.d; else s.r += s.d; s.h = Math.random() < 0.35 ? !s.h : s.h; if (Math.random() < 0.15) s.d *= -1; if (s.h ? (s.c + s.d > 8 || s.c + s.d < 0) : (s.r + s.d > 9 || s.r + s.d < 0)) s.d *= -1; }
          const x0 = X(s.c), y0 = Y(s.r), x1 = X(s.c + (s.h ? s.d : 0)), y1 = Y(s.r + (s.h ? 0 : s.d)), x = x0 + (x1 - x0) * s.u, y = y0 + (y1 - y0) * s.u, col = y < Y(4.5) ? '#ff7a5a' : '#5ab8ff', k = Math.max(0, s.u - 0.45);
          g.globalAlpha = 0.5; g.strokeStyle = col; g.lineWidth = cell * 0.13; g.lineCap = 'round'; line(g, [[x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], [x, y]]); g.stroke(); glow(g, col, x, y, cell * 0.34, 0.95);
        });
        for (let i = 0; i < 5; i++) { const u = ((t * (0.16 + i * 0.03) + i * 0.23) % 1), x = X(-0.5 + u * 9), y = Y(4.2 + i * 0.15), w = cell * (0.9 + i * 0.2); g.globalAlpha = 0.45 * Math.sin(u * Math.PI); g.fillStyle = '#bfe8ff'; g.fillRect(x - w, y, w, Math.max(1, cell * 0.03)); }
        const p = 0.5 + 0.5 * Math.sin(t * 2); glow(g, '#ff3a2a', X(1.6), Y(-0.6), cell * 2, 0.16 + p * 0.14); glow(g, '#ff3a2a', X(6.4), Y(-0.6), cell * 2, 0.16 + p * 0.14); glow(g, '#2a7aff', X(1.6), Y(9.6), cell * 2, 0.3 - p * 0.14); glow(g, '#2a7aff', X(6.4), Y(9.6), cell * 2, 0.3 - p * 0.14);
      },
      land(x, y, B, side) { const c = side === 'han' ? '#ff7a5a' : '#5ab8ff'; EV.push({ k: 'trace', x, y, c, t: 0, d: 0.9 }); },
      cap(x, y, B) { for (let i = 0; i < 3; i++) EV.push({ k: 'trace', x, y, c: pk(['#ffe27a', '#8ff0ff', '#ff8a5a']), t: -i * 0.12, d: 1, big: 1 }); burst(x, y, 16, 100, 260, () => ({ k: 'spark', c: pk(['#fff2a0', '#8ff0ff']), s: B.cell * 0.07, ay: 200 })); },
    },
    /* 하늘 고래 등: 물결 반짝임·등불·떠가는 구름·가끔 고래 물뿜기 */
    'sky-whale': {
      amb(g, B, t) {
        const { X, Y, cell } = B;
        for (let i = 0; i < 4; i++) { const u = ((t * 0.02 + i * 0.27) % 1), x = X(-2 + u * 12), y = Y([0.6, 2.9, 6.4, 8.5][i]); g.globalAlpha = 0.2 * Math.sin(u * Math.PI); for (let q = 0; q < 4; q++) { const r = cell * (0.9 - q * 0.1); g.drawImage(MJ.glowSprite('#ffffff'), x + q * cell * 0.5 - r, y + Math.sin(q * 2) * cell * 0.12 - r * 0.6, r * 2, r * 1.2); } }
        g.strokeStyle = '#eaf8ff'; g.lineWidth = Math.max(1, cell * 0.03); for (let i = 0; i < 6; i++) { g.globalAlpha = 0.28 + 0.2 * Math.sin(t * 2 + i); g.beginPath(); for (let k = 0; k <= 26; k++) { const x = X(-0.5 + k * 9 / 26), y = Y(4.1 + i * 0.16) + Math.sin(k * 0.8 + t * (1.2 + i * 0.15) + i * 2) * cell * 0.05; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
        g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const s = i % 2 ? 8.62 : -0.62; glow(g, '#ffcf6a', X(s), Y(0.6 + Math.floor(i / 2) * 1.55), cell * 0.5, 0.35 + 0.2 * Math.sin(t * 5 + i * 1.9) * Math.sin(t * 2.3 + i)); } g.globalCompositeOperation = 'source-over';
        if (every('gl', 0.25, t)) add({ k: 'star', x: X(rnd(-0.3, 8.3)), y: Y(rnd(4.1, 4.9)), s: cell * rnd(0.05, 0.1), c: '#ffffff', life: 0.9 });
        if (every('spout', 11, t)) { const s = Math.random() < 0.5 ? 0.5 : 7.5; for (let i = 0; i < 26; i++) add({ k: 'drop', x: X(s), y: Y(9.3), vx: rnd(-50, 50), vy: -rnd(200, 360), ay: 330, s: cell * rnd(0.04, 0.08), c: pk(['#eafaff', '#a8e0ff']), life: rnd(1.1, 1.9) }); }
      },
      land(x, y, B) { for (let i = 0; i < 3; i++) ring('#eafaff', { x, y, t: -i * 0.14, r: 1 + i * 0.3, sq: 0.6 }); burst(x, y, 7, 40, 110, () => ({ k: 'drop', c: '#d8f4ff', s: B.cell * 0.05, ay: 160 })); },
      cap(x, y, B) { for (let i = 0; i < 4; i++) ring(i % 2 ? '#ffe2a0' : '#eafaff', { x, y, t: -i * 0.12, r: 1.4 + i * 0.35, sq: 0.6 }); for (let i = 0; i < 24; i++) add({ k: 'drop', x, y, vx: rnd(-110, 110), vy: -rnd(120, 320), ay: 480, s: B.cell * rnd(0.05, 0.09), c: pk(['#ffffff', '#a8e0ff']), life: rnd(0.8, 1.3) }); },
    },
    /* 달 기지: 경고등·가운데 지구빛·유성·떠다니는 달 먼지 */
    'moon-base': {
      amb(g, B, t) {
        const { X, Y, cell } = B; g.globalCompositeOperation = 'lighter'; glow(g, '#6ab8ff', X(4 + Math.sin(t * 0.25) * 2.4), Y(4.5), cell * 2.1, 0.3 + 0.1 * Math.sin(t));
        for (let i = 0; i < 6; i++) { const on = (t * 1.1 + i * 0.5) % 2 < 0.35; if (on) glow(g, i < 3 ? '#ff4a3a' : '#3a9aff', X(i % 2 ? 8.5 : -0.5), Y([0.5, 2, 3.4, 5.8, 7.2, 8.6][i]), cell * 0.5, 0.85); } g.globalCompositeOperation = 'source-over';
        if (every('dust', 0.5, t)) add({ k: 'puff', x: X(rnd(-0.3, 8.3)), y: Y(rnd(0, 9)), vx: rnd(4, 14), vy: -rnd(2, 8), s: cell * rnd(0.04, 0.08), c: '#ffffff', life: rnd(3, 5), a: 0.8 });
        if (every('met', 7, t)) EV.push({ k: 'meteor', x: X(rnd(1, 8)), y: Y(-0.6), x1: X(rnd(-1, 5)), y1: Y(rnd(4, 8)), c: '#bfe4ff', t: 0, d: 0.9 });
      },
      land(x, y, B) { ring('#40506a', { x, y, r: 1.15, sq: 0.6 }); burst(x, y, 10, 25, 70, () => ({ k: 'puff', c: pk(['#ffffff', '#8a94a4']), s: B.cell * 0.12, life: 1.3, a: 0.7 })); },
      cap(x, y, B) { EV.push({ k: 'crater', x, y, c: '#5a6474', t: 0, d: 3.5 }); ring('#ffffff', { x, y, r: 1.9, sq: 0.65 }); burst(x, y, 20, 60, 190, () => ({ k: 'chip', c: pk(['#6a7484', '#9aa4b4', '#4a5464']), s: B.cell * rnd(0.04, 0.08), ay: 70, life: rnd(1, 1.8) })); },
    },
    /* 스케치북: 연필 낙서가 저절로 그려졌다 지워지고 물감이 번짐 */
    sketchbook: {
      amb(g, B, t) {
        const { X, Y, cell } = B;
        if (every('doo', 2.6, t) || !T.d1) { T.d1 = 1; EV.push({ k: 'doodle', x: X(Math.floor(rnd(0, 8)) + 0.5), y: Y(Math.floor(rnd(0, 9)) + 0.5), s: pk(['star', 'cloud', 'plane', 'flower', 'fish', 'heart', 'sun']), c: pk(['#6a6a80', '#c05050', '#4a78c0']), t: 0, d: 6.5 }); }
        if (every('blot', 4.5, t)) { const y = rnd(0, 9); EV.push({ k: 'blot', x: X(rnd(0, 8)), y: Y(y), c: y < 4.5 ? '#ff9a90' : '#8ab8f0', t: 0, d: 6 }); }
      },
      land(x, y, B, side) { EV.push({ k: 'blot', x, y, c: side === 'han' ? '#ff6a5a' : '#4a90e8', t: 0, d: 2.2, big: 1 }); EV.push({ k: 'scrib', x, y, c: '#5a5a70', t: 0, d: 1.2 }); },
      cap(x, y, B) { ['#ff5a4a', '#ffc03a', '#4a90e8', '#6ac06a'].forEach((c, i) => EV.push({ k: 'blot', x: x + rnd(-0.5, 0.5) * B.cell, y: y + rnd(-0.5, 0.5) * B.cell, c, t: -i * 0.08, d: 2.8, big: 1.3 })); burst(x, y, 18, 90, 260, () => ({ k: 'puff', c: pk(['#ff5a4a', '#ffb02a', '#3a80e0', '#4ab05a']), s: B.cell * rnd(0.05, 0.1), ay: 120 })); },
    },
    /* 오락실: 도트 별·주사선·가운데 바다 반짝임·가끔 도트 비행선 */
    arcade: {
      amb(g, B, t) {
        const { X, Y, cell } = B, q = Math.max(2, Math.round(cell * 0.06));
        for (let i = 0; i < 34; i++) { const a = 0.5 + 0.5 * Math.sin(t * (1 + i % 4 * 0.6) + i * 2.3); g.globalAlpha = a * 0.75; g.fillStyle = ['#ffffff', '#ff8af0', '#8ffcff', '#ffe27a'][i % 4]; g.fillRect(Math.round(X(((i * 0.618) % 1) * 9 - 0.5)), Math.round(Y(((i * 0.377) % 1) * 3.9 - 0.4)), q, q); }
        const st = Math.floor(t * 6); for (let i = 0; i < 26; i++) { const r = (i * 73 + st * 31) % 97 / 97; g.globalAlpha = 0.5; g.fillStyle = i % 3 ? '#ff8aff' : '#ffffff'; g.fillRect(Math.round(X(((i * 0.618 + r * 0.07) % 1) * 9 - 0.5)), Math.round(Y(4.08 + (i % 8) * 0.11)), q * (3 + i % 4), q * 0.7); }
        const sy = Y(-0.8) + ((t * 0.13) % 1) * (Y(9.8) - Y(-0.8)), gr = g.createLinearGradient(0, sy - cell * 1.4, 0, sy); gr.addColorStop(0, 'rgba(140,220,255,0)'); gr.addColorStop(1, 'rgba(140,220,255,.16)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(X(-0.5), sy - cell * 1.4, X(8.5) - X(-0.5), cell * 1.4);
        if (every('ship', 9, t) || !T.s1) { T.s1 = 1; EV.push({ k: 'ship', y: Y(pk([1.5, 4.5, 6.5])), dir: pk([1, -1]), c: pk(['#8ffcff', '#ff8af0', '#ffe27a']), t: 0, d: 5.5 }); }
      },
      land(x, y, B, side) { const c = side === 'han' ? '#ff5a7a' : '#5ad0ff'; EV.push({ k: 'pxring', x, y, c, t: 0, d: 0.6 }); },
      cap(x, y, B) { EV.push({ k: 'pxring', x, y, c: '#ffe27a', t: 0, d: 0.7, big: 1 }); EV.push({ k: 'pxring', x, y, c: '#ff8af0', t: -0.12, d: 0.8, big: 1.5 }); burst(x, y, 30, 70, 280, () => ({ k: 'px', c: pk(['#ffe27a', '#ff5a7a', '#8ffcff', '#ffffff']), s: B.cell * rnd(0.07, 0.13) })); EV.push({ k: 'score', x, y, c: '#ffe27a', t: 0, d: 1.3 }); },
    },
    /* 당구대: 천장 조명이 흔들리고, 궤적선이 쿠션에 튕겨 지나가며, 초크 가루가 날림 */
    billiard: {
      amb(g, B, t) {
        const { X, Y, cell } = B; g.globalCompositeOperation = 'lighter'; [[2, 1.6], [4.5, 0], [7, 3]].forEach(([r, p]) => glow(g, '#ffd890', X(4 + Math.sin(t * 0.5 + p) * 0.7), Y(r), cell * 3.1, 0.15 + 0.02 * Math.sin(t * 3 + p)));
        const sh = (t * 0.35) % 1; const gx = X(-0.5 + sh * 9), gw = g.createLinearGradient(gx - cell * 1.4, 0, gx + cell * 1.4, 0); gw.addColorStop(0, 'rgba(200,220,255,0)'); gw.addColorStop(0.5, 'rgba(200,220,255,.35)'); gw.addColorStop(1, 'rgba(200,220,255,0)'); g.globalAlpha = Math.sin(sh * Math.PI); g.fillStyle = gw; g.fillRect(gx - cell * 1.4, Y(4.16), cell * 2.8, Y(4.84) - Y(4.16)); g.globalCompositeOperation = 'source-over';
        if (every('shot', 8, t) || !T.b1) { T.b1 = 1; shot(B, rnd(0, 8), pk([-0.35, 9.35]), 0, 4); }
        if (every('chalk', 0.7, t)) add({ k: 'glow', x: X(rnd(-0.3, 8.3)), y: Y(rnd(0, 9)), vx: rnd(-5, 5), vy: rnd(3, 9), s: cell * rnd(0.03, 0.05), c: pk(['#bcd8ff', '#ffe6a6']), life: rnd(2.5, 4), a: 0.8 });
      },
      land(x, y, B) { ring('#ffe6a6', { x, y, r: 1.15 }); burst(x, y, 9, 30, 90, () => ({ k: 'puff', c: pk(['#6ab0ff', '#bcd8ff']), s: B.cell * 0.08, life: 1 })); },
      cap(x, y, B) { ring('#ffffff', { x, y, r: 1.5 }); ring('#ffe6a6', { x, y, r: 2, t: -0.1 }); shot(B, (x - B.X(0)) / (B.X(1) - B.X(0)), (y - B.Y(0)) / (B.Y(1) - B.Y(0)), 1, 5); burst(x, y, 18, 80, 230, () => ({ k: 'glow', c: pk(['#ffe6a6', '#6ab0ff', '#ffffff']), s: B.cell * rnd(0.04, 0.08) })); },
    },
    /* 화석 발굴 현장: 모래바람이 지나가고, 바닥 화석이 은은히 빛나며, 공룡 발자국이 찍혔다 사라짐 */
    fossil: {
      amb(g, B, t) {
        const { X, Y, cell } = B; g.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * Math.sin(t * 0.9); for (let i = 0; i < 6; i++) glow(g, '#ffb84a', X(4), Y(0.6 + i * 0.75 + (i > 3 ? 1.1 : 0)), cell * 1.1, 0.07 + p * 0.13); g.globalCompositeOperation = 'source-over';
        if (every('sand', 0.16, t)) add({ k: 'spark', x: X(-0.8), y: Y(rnd(-0.5, 9.5)), vx: rnd(90, 190), vy: rnd(8, 30), s: cell * rnd(0.04, 0.08), c: pk(['#fff0c8', '#b88a50', '#e0c090']), life: rnd(1.8, 3), a: 0.7 });
        if (every('feet', 10, t) || !T.f1) { T.f1 = 1; EV.push({ k: 'feet', x: X(rnd(0.5, 3)), y: Y(pk([9, 8.5])), a: -rnd(1.0, 1.35), c: '#5a3618', t: 0, d: 8 }); }
      },
      land(x, y, B) { EV.push({ k: 'cracks', x, y, c: '#6a4420', t: 0, d: 1.6 }); burst(x, y, 10, 25, 80, () => ({ k: 'puff', c: pk(['#fff0d0', '#b08a58']), s: B.cell * 0.11, life: 1.1, a: 0.75 })); },
      cap(x, y, B) { EV.push({ k: 'cracks', x, y, c: '#5a3414', t: 0, d: 3, big: 1 }); burst(x, y, 22, 70, 230, () => ({ k: 'chip', c: pk(['#8a6434', '#c8a468', '#5a3c1c', '#f0e0b8']), s: B.cell * rnd(0.04, 0.09), ay: 330, life: rnd(0.8, 1.4) })); burst(x, y, 8, 20, 60, () => ({ k: 'puff', c: '#e8d0a0', s: B.cell * 0.2, life: 1.5, a: 0.7 })); },
    },
  };
  function shot(B, c, r, big, n) {   // 당구공 궤적: 벽에 튕기는 꺾은선
    let a = rnd(0.5, 1) * pk([1, -1]) * (r > 4.5 ? -1 : 1), dx = Math.cos(a), dy = Math.sin(a) || 0.4; const pts = [[c, r]];
    for (let i = 0; i < n; i++) { const tx = dx > 0 ? (8.4 - c) / dx : (-0.4 - c) / dx, ty = dy > 0 ? (9.4 - r) / dy : (-0.4 - r) / dy, k = Math.max(0.01, Math.min(tx, ty)); c += dx * k; r += dy * k; if (tx < ty) dx = -dx; else dy = -dy; pts.push([c, r]); }
    EV.push({ k: 'shot', pts: pts.map(p => [B.X(p[0]), B.Y(p[1])]), c: big ? '#fff2c8' : '#a8c8ff', t: 0, d: big ? 1.5 : 2.6 });
  }
  const DOO = {   // 한 붓 낙서 (단위 -1~1)
    star: () => Array.from({ length: 6 }, (_, i) => { const a = i * 4 * Math.PI / 5 - 1.57; return [Math.cos(a), Math.sin(a)]; }), heart: () => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; }),
    cloud: () => Array.from({ length: 41 }, (_, i) => { const a = i / 40 * TAU, r = 0.75 + 0.16 * Math.abs(Math.sin(a * 3)); return [Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.7]; }), plane: () => [[-1, 0.1], [1, -0.7], [0.15, 0.8], [-0.15, 0.2], [1, -0.7], [-0.15, 0.2], [-1, 0.1]],
    flower: () => Array.from({ length: 61 }, (_, i) => { const a = i / 60 * TAU, r = 0.55 + 0.4 * Math.cos(a * 5); return [Math.cos(a) * r, Math.sin(a) * r]; }), fish: () => Array.from({ length: 31 }, (_, i) => { const a = i / 30 * TAU; return [Math.cos(a) - 0.45 * Math.pow(Math.sin(a), 2), Math.sin(a) * Math.cos(a) * 0.95]; }),
    sun: () => Array.from({ length: 33 }, (_, i) => { const a = i / 32 * TAU, r = i % 2 ? 0.95 : 0.6; return [Math.cos(a) * r, Math.sin(a) * r]; }),
  };
  const SHIP = ['..#....#..', '...#..#...', '..######..', '.##.##.##.', '##########', '#.######.#', '#.#....#.#', '...##.##..'];
  const DRAW = {
    ring(g, e, u, cell) { g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = e.c; g.lineWidth = cell * 0.09 * (1 - u) + 1; g.beginPath(); g.ellipse(e.x, e.y, cell * (0.4 + u * e.r), cell * (0.4 + u * e.r) * (e.sq || 1), 0, 0, 7); g.stroke(); },
    trace(g, e, u, cell) { const L = cell * (e.big ? 2.4 : 1.5) * Math.min(1, u * 1.7); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - u; g.strokeStyle = e.c; g.lineWidth = cell * 0.07; g.lineJoin = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), k = L * 0.55, b = a + (i % 2 ? 0.785 : -0.785), x1 = e.x + c * k, y1 = e.y + s * k, x2 = x1 + Math.cos(b) * L * 0.45, y2 = y1 + Math.sin(b) * L * 0.45; line(g, [[e.x + c * cell * 0.3, e.y + s * cell * 0.3], [x1, y1], [x2, y2]]); g.stroke(); glow(g, e.c, x2, y2, cell * 0.2, 1 - u); g.globalAlpha = 1 - u; } },
    meteor(g, e, u, cell) { const x = e.x + (e.x1 - e.x) * u, y = e.y + (e.y1 - e.y) * u, k = Math.max(0, u - 0.25), gr = g.createLinearGradient(e.x + (e.x1 - e.x) * k, e.y + (e.y1 - e.y) * k, x, y); gr.addColorStop(0, 'rgba(60,110,190,0)'); gr.addColorStop(1, 'rgba(60,110,190,.9)'); g.globalAlpha = Math.sin(u * Math.PI); g.strokeStyle = gr; g.lineWidth = cell * 0.08; line(g, [[e.x + (e.x1 - e.x) * k, e.y + (e.y1 - e.y) * k], [x, y]]); g.stroke(); glow(g, '#ffffff', x, y, cell * 0.3, Math.sin(u * Math.PI)); },
    crater(g, e, u, cell) { const r = cell * 0.72 * Math.min(1, u * 8); g.globalAlpha = (1 - u) * 0.6; const gr = g.createRadialGradient(e.x, e.y, r * 0.2, e.x, e.y, r); gr.addColorStop(0, '#4a5464'); gr.addColorStop(0.75, '#7a8494'); gr.addColorStop(0.88, '#ffffff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(e.x, e.y, r, r * 0.8, 0, 0, 7); g.fill(); },
    blot(g, e, u, cell) { const k = e.big || 0.9, r = cell * k * (0.5 + 0.6 * Math.sqrt(Math.min(1, u * 2))), a = (e.big ? 0.5 : 0.28) * Math.min(1, u * 6) * (u > 0.4 ? (1 - u) / 0.6 : 1); for (let i = 0; i < 4; i++) glow(g, e.c, e.x + Math.cos(i * 2.2 + e.x) * r * 0.45, e.y + Math.sin(i * 2.2 + e.x) * r * 0.4, r * (0.8 + i * 0.07), a); },
    scrib(g, e, u, cell) { const n = Math.floor(Math.min(1, u * 2) * 40); g.globalAlpha = (u > 0.5 ? (1 - u) * 2 : 1) * 0.75; g.strokeStyle = e.c; g.lineWidth = Math.max(1, cell * 0.025); g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / 40 * TAU * 2.2, r = cell * (0.62 + 0.04 * Math.sin(i * 1.7)); g.lineTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); } g.stroke(); },
    doodle(g, e, u, cell) { const P = e.p || (e.p = DOO[e.s]()), n = clamp(u * 3, 0, 1) * (P.length - 1), m = Math.floor(n), s = cell * 0.27; g.globalAlpha = (u > 0.75 ? (1 - u) * 4 : 1) * 0.62; g.strokeStyle = e.c; g.lineWidth = Math.max(1, cell * 0.028); g.lineJoin = g.lineCap = 'round'; const Q = P.slice(0, m + 1).map(p => [e.x + p[0] * s, e.y + p[1] * s]); if (m < P.length - 1) { const a = P[m], b = P[m + 1], f = n - m; Q.push([e.x + (a[0] + (b[0] - a[0]) * f) * s, e.y + (a[1] + (b[1] - a[1]) * f) * s]); } line(g, Q); g.stroke(); },
    ship(g, e, u, cell, B) { const q = Math.max(1, Math.round(cell * 0.055)), x = Math.round(e.dir > 0 ? B.X(-1.5) + (B.X(9.5) - B.X(-1.5)) * u : B.X(9.5) - (B.X(9.5) - B.X(-1.5)) * u), y = Math.round(e.y + Math.round(Math.sin(u * 20) * 2) * q); g.globalAlpha = 0.6; g.fillStyle = e.c; SHIP.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') g.fillRect(x + (i - 5) * q, y + (j - 4) * q, q, q); })); },
    pxring(g, e, u, cell) { const k = e.big || 0.8, R = cell * (0.45 + u * k), q = Math.max(2, cell * 0.11 * (1 - u * 0.5)); g.globalAlpha = 1 - u; g.fillStyle = e.c; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.fillRect(Math.round((e.x + Math.cos(a) * R) / q) * q - q / 2, Math.round((e.y + Math.sin(a) * R) / q) * q - q / 2, q, q); } },
    score(g, e, u, cell) { g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; g.font = `900 ${Math.round(cell * 0.34)}px "Courier New", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#05021a'; const y = e.y - cell * (0.5 + u * 0.12); g.strokeText('+1000', e.x, y); g.fillStyle = e.c; g.fillText('+1000', e.x, y); },
    shot(g, e, u, cell) { const P = e.pts; if (!e.L) { e.S = []; e.L = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); e.S.push(l); e.L += l; } }
      const h = e.L * (1 - Math.pow(1 - u, 1.6)), tl = Math.max(0, h - cell * 3.2 * (1 - u * 0.6)); let d = 0; g.lineCap = 'round'; g.globalCompositeOperation = 'lighter'; g.strokeStyle = e.c; g.lineWidth = cell * 0.07;
      for (let i = 0; i < e.S.length; i++) { const l = e.S[i], a = Math.max(tl, d), b = Math.min(h, d + l); if (b > a) { const p = k => [P[i][0] + (P[i + 1][0] - P[i][0]) * (k - d) / l, P[i][1] + (P[i + 1][1] - P[i][1]) * (k - d) / l], q = p(b); g.globalAlpha = 0.55 * (1 - u); line(g, [p(a), q]); g.stroke(); if (b === h) glow(g, '#ffffff', q[0], q[1], cell * 0.22, 1 - u); } d += l; } },
    cracks(g, e, u, cell) { const n = e.big ? 9 : 6, L = cell * (e.big ? 1.25 : 0.8) * Math.min(1, u * 6); g.globalAlpha = (1 - u) * 0.75; g.strokeStyle = e.c; g.lineWidth = Math.max(1, cell * 0.035); for (let i = 0; i < n; i++) { const a = i / n * TAU + e.x; let x = e.x + Math.cos(a) * cell * 0.3, y = e.y + Math.sin(a) * cell * 0.3; const Q = [[x, y]]; for (let k = 1; k < 4; k++) { const b = a + Math.sin(i * 7 + k * 3) * 0.6; x += Math.cos(b) * L / 4; y += Math.sin(b) * L / 4; Q.push([x, y]); } line(g, Q); g.stroke(); } },
    feet(g, e, u, cell) { g.fillStyle = e.c; for (let i = 0; i < 9; i++) { const q = u - i * 0.06; if (q < 0) break; const s = i % 2 ? 1 : -1, d = i * cell * 0.85, x = e.x + Math.cos(e.a) * d - Math.sin(e.a) * s * cell * 0.22, y = e.y + Math.sin(e.a) * d + Math.cos(e.a) * s * cell * 0.22, z = cell * 0.2; g.globalAlpha = 0.42 * Math.min(1, q * 20) * clamp(1 - (q - 0.2) / 0.35, 0, 1); g.save(); g.translate(x, y); g.rotate(e.a); g.beginPath(); g.ellipse(-z * 0.3, 0, z * 0.5, z * 0.42, 0, 0, 7); g.fill(); [-0.55, 0, 0.55].forEach(b => { g.save(); g.rotate(b); g.beginPath(); g.ellipse(z * 0.65, 0, z * 0.55, z * 0.16, 0, 0, 7); g.fill(); g.restore(); }); g.restore(); } },
  };

  /* ---------- renderer 선 아래 층에서 매 프레임 ---------- */
  function under(rd, g, dt, nowMs, W, H, cell, S) {
    const bd = S.boardDef || {}, F = FX[bd.id]; if (!F) { if (key) { key = ''; PS = []; EV = []; } return; }
    if (key !== bd.id) { key = bd.id; PS = []; EV = []; T = {}; }
    const p0 = rd.toXY(0), p1 = rd.toXY(89), x0 = Math.min(p0[0], p1[0]), x1 = Math.max(p0[0], p1[0]), y0 = Math.min(p0[1], p1[1]), y1 = Math.max(p0[1], p1[1]);
    const B = { X: c => x0 + (x1 - x0) * c / 8, Y: r => y0 + (y1 - y0) * r / 9, cell, dt }, t = nowMs / 1000, on = MJ.Store.get().settings.particles !== false;
    if (!on) { PS = []; EV = []; }
    g.save();
    if (on) { g.save(); try { F.amb(g, B, t); } catch (e) { console.warn('boardfx', key, e); } g.restore(); }
    for (let i = EV.length - 1; i >= 0; i--) { const e = EV[i]; e.t += dt; if (e.t >= e.d) { EV.splice(i, 1); continue; } if (e.t < 0) continue; g.save(); try { DRAW[e.k](g, e, e.t / e.d, cell, B); } catch (er) { console.warn('boardfx', e.k, er); EV.splice(i, 1); } g.restore(); }
    for (let i = PS.length - 1; i >= 0; i--) { const p = PS[i]; p.age += dt; if (p.age >= p.life) { PS.splice(i, 1); continue; } p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; drawP(g, p); }
    // 기물 밑 바탕 그늘: 무늬·효과와 기물을 떼어 놓아 또렷하게
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = bd.shade || 0.5; const R = cell * 0.82, im = MJ.glowSprite('#05040a');
    if (S.board) for (let i = 0; i < 90; i++) if (S.board[i]) { const [x, y] = rd.toXY(i); g.drawImage(im, x - R, y - R * 0.9, R * 2, R * 2); }
    g.restore();
  }
  /* 기물이 놓이거나(land) 잡는 순간(cap) renderer 가 부름. 이때만 화면을 빠르게 그리고, 늘 나오는 배경 효과는 다른 판처럼 느긋한 화면 속도로 */
  function hit(rd, idx, kind, side, cell) {
    const F = FX[key]; if (!F || MJ.Store.get().settings.particles === false) return;
    const a = rd.toXY(0), b = rd.toXY(89), x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]), [x, y] = rd.toXY(idx);
    hotUntil = performance.now() + (kind === 'cap' ? 1500 : 900);
    try { F[kind](x, y, { X: c => x0 + (x1 - x0) * c / 8, Y: r => y0 + (y1 - y0) * r / 9, cell, dt: 0 }, side); } catch (e) { console.warn('boardfx', kind, e); }
  }
  return { under, hit, has: id => !!FX[id], busy: () => performance.now() < hotUntil, _fire: hit };
})();
