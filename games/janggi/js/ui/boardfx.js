/* =========================================================
 * v4.44 장기판 전용 효과 (팩 5 의 7종은 늘 움직이는 효과까지, v4.83 부터 나머지 28종도 놓을 때·잡을 때 반응: R28 표)
 *  - 새 장기판은 R28 에 [놓을 때, 잡을 때] 한 줄
 *  - 전부 판 선·기물보다 아래에 그림. 기물 밑에는 부드러운 바탕 그늘을 깔아 어떤 무늬 위에서도 기물이 또렷함
 *  - 판마다 ① 늘 움직이는 배경 효과 ② 기물이 놓일 때 ③ 잡을 때 효과가 다름
 *  - 설정의 '파티클'을 끄면 배경 효과는 쉬고, 가벼운 모드(MJ.LITE)에서는 양을 줄임
 * ========================================================= */
MJ.BoardFX = (function () {
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pk = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let key = '', PS = [], EV = [], T = {}, HP = [], HE = [], few = 1, hotUntil = 0;   // HP·HE = 놓기·잡기 효과(이펙트 층에 짧게), PS·EV = 늘 움직이는 배경 효과
  const add = o => { if (PS.length < (MJ.LITE ? 70 : 150)) PS.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, ay: 0, s: 2, life: 1, age: 0, c: '#fff', k: 'glow', a: 1, r: 0, vr: 0 }, o)); };
  const every = (id, sec, t) => { if (t < (T[id] || 0)) return false; const first = !T[id]; T[id] = t + sec * (MJ.LITE ? 1.8 : 1); return !first; };
  const glow = (g, c, x, y, r, a) => { g.globalAlpha = clamp(a, 0, 1); g.drawImage(MJ.glowSprite(c), x - r, y - r, r * 2, r * 2); };
  const line = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };

  function drawP(g, p) {
    const u = p.age / p.life, a = p.a * Math.min(1, u * 8) * (u > 0.55 ? (1 - u) / 0.45 : 1); g.globalAlpha = clamp(a, 0, 1);
    if (p.k === 'glow') { g.globalCompositeOperation = 'lighter'; const r = p.s * 2.4; g.drawImage(MJ.glowSprite(p.c), p.x - r, p.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; return; }
    if (p.k === 'puff') { const r = p.s * (1 + u * 1.6); g.drawImage(MJ.glowSprite(p.c), p.x - r, p.y - r, r * 2, r * 2); return; }
    if (p.k === 'bit') { if (!(MJ.GFX5 && MJ.GFX5.bit(g, p.b, p.x, p.y, p.s, p.r, (p.age * 1.3 + p.s) % 1, p.c))) { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 0.8, p.s * 0.45, p.r, 0, 7); g.fill(); } return; }
    if (p.k === 'bub') { g.strokeStyle = p.c; g.lineWidth = Math.max(1, p.s * 0.22); g.beginPath(); g.arc(p.x + Math.sin(p.age * 5 + p.r) * p.s, p.y, p.s, 0, 7); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(p.x + Math.sin(p.age * 5 + p.r) * p.s - p.s * 0.35, p.y - p.s * 0.35, p.s * 0.22, 0, 7); g.fill(); return; }
    if (p.k === 'flake') { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.strokeStyle = p.c; g.lineWidth = Math.max(1, p.s * 0.2); g.beginPath(); for (let i = 0; i < 6; i++) { const q = i * TAU / 6, c = Math.cos(q), s = Math.sin(q), z = p.s; g.moveTo(0, 0); g.lineTo(c * z, s * z); g.moveTo(c * z * 0.6, s * z * 0.6); g.lineTo(Math.cos(q + 0.5) * z * 0.9, Math.sin(q + 0.5) * z * 0.9); } g.stroke(); g.restore(); return; }
    g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = g.strokeStyle = p.c;
    if (p.k === 'px') { const q = Math.max(2, Math.round(p.s)); g.rotate(-p.r); g.fillRect(-q / 2, -q / 2, q, q); }
    else if (p.k === 'chip') g.fillRect(-p.s, -p.s * 0.5, p.s * 2, p.s);
    else if (p.k === 'spark') { g.lineWidth = Math.max(1, p.s * 0.4); g.rotate(Math.atan2(p.vy, p.vx) - p.r); g.beginPath(); g.moveTo(-p.s * 3, 0); g.lineTo(0, 0); g.stroke(); }
    else if (p.k === 'star') { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, R = i % 2 ? p.s * 0.35 : p.s; i ? g.lineTo(Math.cos(q) * R, Math.sin(q) * R) : g.moveTo(R, 0); } g.closePath(); g.fill(); }
    else if (p.k === 'drop') { g.beginPath(); g.ellipse(0, 0, p.s * 0.6, p.s, 0, 0, 7); g.fill(); }
    g.restore();
  }
  const burst = (x, y, n, v0, v1, f) => { n = Math.max(3, Math.round(n * few)); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(v0, v1); add(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.6, 1.2), r: rnd(0, 6), vr: rnd(-5, 5) }, f(a))); } };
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

  /* ---------- v4.83 나머지 28종: 놓을 때(land)·잡을 때(cap)만 짧게 반응 (늘 움직이는 효과는 없음 → 평소에는 부담 0) ---------- */
  const P = {   // 조각 묶음 (x, y, 칸 크기, 개수, 색들)
    bits: (b, x, y, z, n, C, v) => burst(x, y, n, 50 * (v || 1), 190 * (v || 1), () => ({ k: 'bit', b, c: pk(C), s: z * rnd(0.14, 0.22), ay: 70, life: rnd(0.9, 1.5) })),
    chips: (x, y, z, n, C) => burst(x, y, n, 60, 210, () => ({ k: 'chip', c: pk(C), s: z * rnd(0.03, 0.07), ay: 330, life: rnd(0.6, 1) })),
    puffs: (x, y, z, n, C, up) => burst(x, y, n, 25, 90, () => ({ k: 'puff', c: pk(C), s: z * rnd(0.12, 0.2), ay: up ? -90 : 0, life: rnd(0.8, 1.3), a: 0.7 })),
    drops: (x, y, z, n, C) => { for (let i = 0; i < n * few; i++) add({ k: 'drop', x, y, vx: rnd(-110, 110), vy: -rnd(110, 300), ay: 520, s: z * rnd(0.04, 0.08), c: pk(C), life: rnd(0.7, 1.1) }); },
    stars: (x, y, z, n, C) => burst(x, y, n, 50, 200, () => ({ k: 'star', c: pk(C), s: z * rnd(0.06, 0.13), life: rnd(0.6, 1.1) })),
    glows: (x, y, z, n, C, up) => burst(x, y, n, 25, 110, () => ({ k: 'glow', c: pk(C), s: z * rnd(0.05, 0.1), ay: up ? -130 : 0, life: rnd(0.8, 1.4) })),
    sparks: (x, y, z, n, C) => burst(x, y, n, 110, 300, () => ({ k: 'spark', c: pk(C), s: z * rnd(0.05, 0.08), ay: 260, life: rnd(0.5, 0.9) })),
    bubs: (x, y, z, n, C) => { for (let i = 0; i < n * few; i++) add({ k: 'bub', x: x + rnd(-0.5, 0.5) * z, y: y + rnd(-0.1, 0.4) * z, vy: -rnd(40, 130), s: z * rnd(0.04, 0.1), r: rnd(0, 6), c: pk(C), life: rnd(0.9, 1.6) }); },
    flakes: (x, y, z, n, C) => burst(x, y, n, 40, 170, () => ({ k: 'flake', c: pk(C), s: z * rnd(0.08, 0.15), ay: 50, life: rnd(0.9, 1.5) })),
    rings: (x, y, n, C, r, sq) => { for (let i = 0; i < n; i++) ring(C[i % C.length], { x, y, t: -i * 0.11, r: r + i * 0.3, sq: sq || 1 }); },
    ev: (k, x, y, c, d, o) => EV.push(Object.assign({ k, x, y, c, t: 0, d }, o)),
  };
  const PINK = ['#ffb4d0', '#ff8ab8', '#ffe0ec'], MAPLE = ['#e8452a', '#ff8a3a', '#f4c63c'], SEA = ['#ffffff', '#bfeaff', '#7ad0ff'], GOLD = ['#ffd86a', '#fff2c0', '#ffb83a'], EMB = ['#ffd86a', '#ff8a2a', '#ff4a1a'];
  const R28 = {   // 판: [놓을 때, 잡을 때]  (x, y, z = 칸 크기, s = 진영)
    wood: [(x, y, z) => { P.rings(x, y, 2, ['#8a5a2a', '#c8925a'], 0.8); P.chips(x, y, z, 7, ['#e8c48a', '#8a5a2a']); }, (x, y, z) => { P.rings(x, y, 4, ['#7a4a1e', '#c8925a'], 1); P.chips(x, y, z, 22, ['#e8c48a', '#8a5a2a', '#c8925a']); }],
    ocean: [(x, y, z) => { P.rings(x, y, 2, SEA, 1, 0.6); P.drops(x, y, z, 6, SEA); }, (x, y, z) => { P.rings(x, y, 4, SEA, 1.3, 0.6); P.drops(x, y, z, 24, SEA); }],
    night: [(x, y, z) => P.stars(x, y, z, 9, ['#ffffff', '#ffe9a0', '#a8c8ff']), (x, y, z, s, B) => { P.stars(x, y, z, 20, ['#ffffff', '#ffe9a0', '#a8c8ff']); for (let i = 0; i < 3; i++) P.ev('meteor', x + (2.6 + i * 0.7) * z, y - (3.4 - i * 0.5) * z, '#cfe0ff', 0.7, { x1: x + (i - 1) * 0.5 * z, y1: y + (i - 1) * 0.4 * z, t: -i * 0.12 }); }],
    sakura: [(x, y, z) => P.bits('petal', x, y, z, 9, PINK), (x, y, z) => { P.ev('spiral', x, y, '#ff9ac4', 1.1); P.bits('petal', x, y, z, 26, PINK, 1.2); }],
    'dragon-wood': [(x, y, z) => { P.ev('lobes', x, y, '#e0a83a', 0.8, { n: 6 }); P.chips(x, y, z, 6, ['#e8c48a', '#8a5a2a']); }, (x, y, z) => { P.ev('spiral', x, y, '#ffc84a', 1.3, { big: 1 }); P.glows(x, y, z, 16, GOLD); P.chips(x, y, z, 12, ['#e8c48a', '#8a5a2a']); }],
    'sakura-valley': [(x, y, z) => { P.rings(x, y, 2, SEA, 0.9, 0.6); P.bits('petal', x, y, z, 6, PINK); }, (x, y, z) => { P.rings(x, y, 3, SEA, 1.3, 0.6); P.drops(x, y, z, 14, SEA); P.bits('petal', x, y, z, 18, PINK, 1.2); }],
    'cyber-holo': [(x, y, z, s) => P.ev('hex', x, y, s === 'han' ? '#ff5a9a' : '#4ae8ff', 0.8), (x, y, z) => { P.ev('hex', x, y, '#4ae8ff', 1.1, { big: 1 }); P.ev('trace', x, y, '#ff5ae0', 0.9, { big: 1, t: -0.1 }); burst(x, y, 18, 70, 250, () => ({ k: 'px', c: pk(['#4ae8ff', '#ff5ae0', '#ffffff']), s: z * rnd(0.05, 0.1) })); }],
    'stone-dragon': [(x, y, z) => { P.ev('cracks', x, y, '#5a564e', 0.9); P.puffs(x, y, z, 6, ['#d8d4cc', '#a8a296']); }, (x, y, z) => { P.ev('cracks', x, y, '#4a463e', 1.7, { big: 1 }); P.ev('spiral', x, y, '#4ad0b0', 1.1); P.ev('spiral', x, y, '#ff6a5a', 1.1, { a0: Math.PI }); P.chips(x, y, z, 22, ['#d8d4cc', '#8a857c', '#b8b2a6']); }],
    'spring-garden': [(x, y, z) => { P.bits('leaf', x, y, z, 5, ['#8ad06a', '#b8e88a']); P.bits('petal', x, y, z, 4, ['#ffe27a', '#ffffff']); }, (x, y, z) => { P.ev('lobes', x, y, '#ffd24a', 1.1, { n: 5, big: 1 }); P.bits('petal', x, y, z, 16, ['#ffe27a', '#ffffff', '#ffb0d0'], 1.2); P.bits('leaf', x, y, z, 10, ['#8ad06a', '#b8e88a'], 1.2); }],
    steampunk: [(x, y, z) => { P.puffs(x, y, z, 7, ['#f4ece0', '#cfc4b4'], 1); }, (x, y, z) => { P.puffs(x, y, z, 14, ['#f4ece0', '#cfc4b4'], 1); P.sparks(x, y, z, 18, ['#ffd86a', '#ff9a3a']); P.ev('cog', x, y, '#d89a3a', 1.2); }],
    'heaven-palace': [(x, y, z) => { P.rings(x, y, 2, GOLD, 0.9); P.glows(x, y, z, 6, GOLD, 1); }, (x, y, z) => { P.ev('pillar', x, y, '#ffe08a', 1.1); P.rings(x, y, 3, GOLD, 1.4); P.bits('feather', x, y, z, 14, ['#ffffff', '#fff2c8'], 1.1); }],
    'moon-sakura': [(x, y, z) => { P.ev('moon', x, y, '#cfe0ff', 0.9); P.bits('petal', x, y, z, 5, PINK); }, (x, y, z) => { P.ev('moon', x, y, '#e4ecff', 1.5, { big: 1 }); P.bits('petal', x, y, z, 22, PINK, 1.2); }],
    'neon-dragon': [(x, y, z, s) => P.rings(x, y, 2, s === 'han' ? ['#ff4a8a', '#ffb04a'] : ['#4ae8ff', '#a06aff'], 0.9), (x, y, z) => { P.ev('spiral', x, y, '#4ae8ff', 1.1, { big: 1 }); P.ev('spiral', x, y, '#ff4ac0', 1.1, { big: 1, a0: Math.PI }); P.sparks(x, y, z, 18, ['#4ae8ff', '#ff4ac0', '#ffffff']); }],
    'fire-dragon': [(x, y, z) => P.glows(x, y, z, 9, EMB, 1), (x, y, z) => { P.ev('spiral', x, y, '#ff6a2a', 1.2, { big: 1 }); P.glows(x, y, z, 22, EMB, 1); P.ev('cracks', x, y, '#ff7a2a', 1.4, { big: 1 }); }],
    'ocean-palace': [(x, y, z) => P.bubs(x, y, z, 8, ['#d8f6ff', '#9ae4ff']), (x, y, z) => { P.bubs(x, y, z, 26, ['#ffffff', '#d8f6ff', '#9ae4ff']); P.rings(x, y, 3, SEA, 1.4); }],
    'fairy-forest': [(x, y, z) => P.glows(x, y, z, 9, ['#d8ff8a', '#8affc8', '#fff2a0'], 1), (x, y, z) => { P.ev('orbit', x, y, '#c8ff8a', 1.4, { n: 9 }); P.glows(x, y, z, 14, ['#d8ff8a', '#8affc8', '#fff2a0'], 1); P.bits('leaf', x, y, z, 8, ['#6ac06a', '#a8e08a']); }],
    'dokkaebi-market': [(x, y, z) => { for (let i = 0; i < 3; i++) P.ev('wisp', x, y, '#5ab4ff', 0.9, { a: i * 2.1 }); }, (x, y, z) => { for (let i = 0; i < 6; i++) P.ev('wisp', x, y, i % 2 ? '#5ab4ff' : '#7affc8', 1.4, { a: i * 1.047, big: 1 }); P.chips(x, y, z, 14, GOLD); }],
    'royal-court': [(x, y, z, s) => { P.ev('lobes', x, y, s === 'han' ? '#e0503a' : '#2aa88a', 0.8, { n: 8 }); P.puffs(x, y, z, 4, ['#e8dcc4', '#c8b898']); }, (x, y, z) => { P.ev('lobes', x, y, '#e0503a', 1.2, { n: 8, big: 1 }); P.ev('lobes', x, y, '#2aa88a', 1.2, { n: 8, big: 0.7, t: -0.12 }); P.ev('lobes', x, y, '#f0b83a', 1.2, { n: 8, big: 0.4, t: -0.24 }); P.puffs(x, y, z, 10, ['#e8dcc4', '#c8b898']); }],
    'heaven-clouds': [(x, y, z) => P.puffs(x, y, z, 9, ['#ffffff', '#f0e8ff']), (x, y, z) => { P.puffs(x, y, z, 20, ['#ffffff', '#f0e8ff', '#ffe8f0']); P.rings(x, y, 2, ['#ffffff', '#ffe08a'], 1.5, 0.7); P.bits('feather', x, y, z, 10, ['#ffffff', '#fff2e0']); }],
    'dragon-sea': [(x, y, z) => { P.bubs(x, y, z, 6, ['#d8f6ff', '#ffc8d0']); P.rings(x, y, 1, ['#8ae8e0'], 1); }, (x, y, z) => { P.ev('spiral', x, y, '#6ae0e8', 1.3, { big: 1 }); P.bubs(x, y, z, 20, ['#ffffff', '#d8f6ff', '#ffc8d0']); }],
    'ink-scroll': [(x, y, z) => P.ev('blot', x, y, '#1a1a24', 1.2, { big: 0.7 }), (x, y, z) => { P.ev('blot', x, y, '#14141c', 1.8, { big: 1.4 }); for (let i = 0; i < 5; i++) P.ev('blot', x + rnd(-0.9, 0.9) * z, y + rnd(-0.8, 0.8) * z, '#1a1a24', 1.5, { big: 0.4, t: -i * 0.05 }); P.chips(x, y, z, 16, ['#14141c', '#3a3a48']); }],
    'lava-forge': [(x, y, z) => P.sparks(x, y, z, 10, EMB), (x, y, z) => { P.ev('cracks', x, y, '#ff7a1a', 1.5, { big: 1 }); P.sparks(x, y, z, 32, EMB); P.puffs(x, y, z, 6, ['#6a4a3a', '#3a2a24'], 1); }],
    'snow-glacier': [(x, y, z) => { P.puffs(x, y, z, 5, ['#ffffff', '#dff0ff']); P.flakes(x, y, z, 5, ['#ffffff', '#8ac8f0']); }, (x, y, z) => { P.ev('cracks', x, y, '#5aa8e0', 1.6, { big: 1 }); P.flakes(x, y, z, 18, ['#ffffff', '#8ac8f0', '#5aa8e0']); P.puffs(x, y, z, 10, ['#ffffff', '#dff0ff']); }],
    'season-spring': [(x, y, z) => { P.rings(x, y, 1, ['#ffb4d0'], 1); P.bits('petal', x, y, z, 7, PINK); }, (x, y, z) => { P.ev('lobes', x, y, '#ff8ab8', 1.1, { n: 5, big: 1 }); P.bits('petal', x, y, z, 24, PINK, 1.2); }],
    'season-summer': [(x, y, z) => { P.rings(x, y, 2, SEA, 1, 0.6); P.bits('petal', x, y, z, 3, ['#ffd0e8']); }, (x, y, z) => { P.ev('lobes', x, y, '#ff9ad0', 1.2, { n: 8, big: 1 }); P.rings(x, y, 3, SEA, 1.4, 0.6); P.drops(x, y, z, 18, SEA); }],
    'season-autumn': [(x, y, z) => { P.ev('moon', x, y, '#ffe6a0', 0.9); P.bits('leaf', x, y, z, 6, MAPLE); }, (x, y, z) => { P.ev('moon', x, y, '#ffe6a0', 1.5, { big: 1 }); P.bits('leaf', x, y, z, 24, MAPLE, 1.2); }],
    'season-winter': [(x, y, z) => P.flakes(x, y, z, 9, ['#ffffff', '#bfe6ff']), (x, y, z) => { P.ev('orbit', x, y, '#bfe6ff', 1.3, { n: 6 }); P.flakes(x, y, z, 24, ['#ffffff', '#bfe6ff', '#8ac8f0']); }],
    autumn: [(x, y, z) => { P.bits('leaf', x, y, z, 7, MAPLE); P.puffs(x, y, z, 3, ['#ecd4a8', '#c8a878']); }, (x, y, z) => { P.ev('spiral', x, y, '#ff8a3a', 1.1); P.bits('leaf', x, y, z, 26, MAPLE, 1.3); P.puffs(x, y, z, 6, ['#ecd4a8', '#c8a878']); }],
  };
  Object.entries(R28).forEach(([id, [a, b]]) => { FX[id] = { land: (x, y, B, s) => a(x, y, B.cell, s, B), cap: (x, y, B, s) => b(x, y, B.cell, s, B) }; });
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
    /* v4.83 */
    spiral(g, e, u, cell) { const R = cell * (e.big ? 1.9 : 1.35), n = 26, h = Math.min(1, u * 1.7), a0 = (e.a0 || 0) + u * 2.4; g.globalCompositeOperation = 'lighter'; g.strokeStyle = e.c; g.lineCap = 'round'; for (let i = 1; i < n; i++) { const p = i / n; if (p > h) break; const q = (i - 1) / n, f = a0 + p * 5.4, f0 = a0 + q * 5.4; g.globalAlpha = (1 - u) * p * 0.9; g.lineWidth = cell * 0.11 * p + 1; g.beginPath(); g.moveTo(e.x + Math.cos(f0) * R * q, e.y + Math.sin(f0) * R * q * 0.8); g.lineTo(e.x + Math.cos(f) * R * p, e.y + Math.sin(f) * R * p * 0.8); g.stroke(); } const f = a0 + h * 5.4; glow(g, e.c, e.x + Math.cos(f) * R * h, e.y + Math.sin(f) * R * h * 0.8, cell * 0.3, 1 - u); },
    lobes(g, e, u, cell) { const n = e.n || 8, R = cell * (e.big ? 0.8 + e.big * 0.7 : 0.8) * (0.55 + 0.45 * Math.sqrt(Math.min(1, u * 2.4))), a = u > 0.45 ? (1 - u) / 0.55 : Math.min(1, u * 9); g.translate(e.x, e.y); g.rotate(u * 0.5); g.globalAlpha = a * 0.85; g.strokeStyle = e.c; g.lineWidth = Math.max(1.2, cell * 0.06); g.beginPath(); for (let i = 0; i <= n * 8; i++) { const f = i / (n * 8) * TAU, r = R * (0.84 + 0.16 * Math.abs(Math.cos(f * n / 2))); i ? g.lineTo(Math.cos(f) * r, Math.sin(f) * r) : g.moveTo(r, 0); } g.stroke(); g.globalAlpha = a * 0.16; g.fillStyle = e.c; g.fill(); },
    hex(g, e, u, cell) { const L = e.big ? [[0, 0], [1, 0], [-1, 0], [0.5, 0.87], [-0.5, 0.87], [0.5, -0.87], [-0.5, -0.87]] : [[0, 0]], z = cell * (e.big ? 0.62 : 0.78); g.strokeStyle = g.fillStyle = e.c; g.lineWidth = Math.max(1, cell * 0.045); L.forEach(([a, b], i) => { const v = clamp(u * 1.5 - (i ? 0.16 : 0), 0, 1), q = Math.sin(v * Math.PI); if (q <= 0) return; g.beginPath(); for (let k = 0; k < 6; k++) { const f = k * TAU / 6 + Math.PI / 6; g.lineTo(e.x + a * z * 1.74 + Math.cos(f) * z * 0.94, e.y + b * z * 1.74 + Math.sin(f) * z * 0.94); } g.closePath(); g.globalAlpha = q * 0.9; g.stroke(); g.globalAlpha = q * 0.16; g.fill(); }); },
    pillar(g, e, u, cell) { const w = cell * 0.55 * (1 - u * 0.6), h = cell * 3.2, gr = g.createLinearGradient(0, e.y - h, 0, e.y); gr.addColorStop(0, 'rgba(255,240,190,0)'); gr.addColorStop(1, e.c); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.5; g.fillStyle = gr; g.fillRect(e.x - w, e.y - h, w * 2, h); g.fillRect(e.x - w * 0.45, e.y - h, w * 0.9, h); glow(g, e.c, e.x, e.y, cell * 1.3, (1 - u) * 0.6); },
    moon(g, e, u, cell) { const r = cell * (e.big ? 1.25 : 0.85), a = Math.sin(Math.min(1, u * 1.1) * Math.PI); glow(g, e.c, e.x, e.y, r * 1.6, a * 0.5); g.globalAlpha = a * 0.55; g.strokeStyle = e.c; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.lineWidth = r * 0.24 * Math.sin((i + 1) / 10 * Math.PI) + 1; const f = 2 + i * 0.27 + u * 0.5; g.beginPath(); g.arc(e.x, e.y, r, f, f + 0.3); g.stroke(); } },
    orbit(g, e, u, cell) { const n = e.n || 8, R = cell * (0.7 + 0.8 * Math.sqrt(u)), a = u > 0.5 ? (1 - u) * 2 : Math.min(1, u * 8); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const f = i / n * TAU + u * 2.6; glow(g, e.c, e.x + Math.cos(f) * R, e.y + Math.sin(f) * R * 0.75, cell * 0.24, a * (0.7 + 0.3 * Math.sin(u * 20 + i * 2))); } },
    wisp(g, e, u, cell) { const R = cell * (e.big ? 1.45 : 0.9) * Math.min(1, u * 2.2), f = e.a + u * 3.6, x = e.x + Math.cos(f) * R, y = e.y + Math.sin(f) * R * 0.7 - u * u * cell * 0.7, a = u > 0.6 ? (1 - u) / 0.4 : Math.min(1, u * 6); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) glow(g, i ? e.c : '#ffffff', x - Math.cos(f + 1.57) * i * cell * 0.13, y - Math.sin(f + 1.57) * i * cell * 0.09 - i * cell * 0.04, cell * (0.3 - i * 0.05), a * (1 - i * 0.2)); },
    cog(g, e, u, cell) { const R = cell * 1.05 * (0.6 + 0.4 * Math.min(1, u * 3)), n = 10; g.translate(e.x, e.y); g.rotate(u * 2.2); g.globalAlpha = (u > 0.5 ? (1 - u) * 2 : Math.min(1, u * 8)) * 0.8; g.strokeStyle = e.c; g.lineJoin = 'round'; g.lineWidth = Math.max(1.5, cell * 0.08); g.beginPath(); for (let i = 0; i < n * 4; i++) { const f = (i + 0.5) / (n * 4) * TAU, r = i % 4 < 2 ? R : R * 0.82; g.lineTo(Math.cos(f) * r, Math.sin(f) * r); } g.closePath(); g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.5, 0, 7); g.stroke(); },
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

  function step(g, E, Q, dt, cell, B) {
    for (let i = E.length - 1; i >= 0; i--) { const e = E[i]; e.t += dt; if (e.t >= e.d) { E.splice(i, 1); continue; } if (e.t < 0) continue; g.save(); try { DRAW[e.k](g, e, e.t / e.d, cell, B); } catch (er) { console.warn('boardfx', e.k, er); E.splice(i, 1); } g.restore(); }
    for (let i = Q.length - 1; i >= 0; i--) { const p = Q[i]; p.age += dt; if (p.age >= p.life) { Q.splice(i, 1); continue; } p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; drawP(g, p); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  const frameOf = (rd, cell, dt) => { const a = rd.toXY(0), b = rd.toXY(89), x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); return { X: c => x0 + (x1 - x0) * c / 8, Y: r => y0 + (y1 - y0) * r / 9, cell, dt }; };
  /* v4.83 놓기·잡기 효과는 이펙트 층(선·기물 아래)에. 판 전체 그림을 다시 칠하지 않음 */
  function act(rd, g, dt, cell) { if (!HE.length && !HP.length) return; if (owner !== rd) return; g.save(); step(g, HE, HP, Math.min(dt, 0.06), cell, frameOf(rd, cell, dt)); g.restore(); }
  let owner = null;
  const reset = () => { HE.length = HP.length = 0; };
  /* ---------- renderer 선 아래 층에서 매 프레임 ---------- */
  function under(rd, g, dt, nowMs, W, H, cell, S) {
    const bd = S.boardDef || {}, F = FX[bd.id]; if (!F || !F.amb) { if (key) { key = ''; PS = []; EV = []; } return; }
    if (key !== bd.id) { key = bd.id; PS = []; EV = []; T = {}; }
    const p0 = rd.toXY(0), p1 = rd.toXY(89), x0 = Math.min(p0[0], p1[0]), x1 = Math.max(p0[0], p1[0]), y0 = Math.min(p0[1], p1[1]), y1 = Math.max(p0[1], p1[1]);
    const B = { X: c => x0 + (x1 - x0) * c / 8, Y: r => y0 + (y1 - y0) * r / 9, cell, dt }, t = nowMs / 1000, on = MJ.Store.get().settings.particles !== false;
    if (!on) { PS = []; EV = []; }
    g.save();
    if (on) { g.save(); try { F.amb(g, B, t); } catch (e) { console.warn('boardfx', key, e); } g.restore(); }
    step(g, EV, PS, dt, cell, B);
    // 기물 밑 바탕 그늘: 무늬·효과와 기물을 떼어 놓아 또렷하게
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = bd.shade || 0.5; const R = cell * 0.82, im = MJ.glowSprite('#05040a');
    if (S.board) for (let i = 0; i < 90; i++) if (S.board[i]) { const [x, y] = rd.toXY(i); g.drawImage(im, x - R, y - R * 0.9, R * 2, R * 2); }
    g.restore();
  }
  /* 기물이 놓이거나(land) 잡는 순간(cap) renderer 가 부름. 이때만 화면을 빠르게 그리고, 늘 나오는 배경 효과는 다른 판처럼 느긋한 화면 속도로 */
  function hit(rd, idx, kind, side, cell) {
    const id = ((rd.state || {}).boardDef || {}).id, F = FX[id]; if (!F || !F[kind] || MJ.Store.get().settings.boardReact === false) return;
    const [x, y] = rd.toXY(idx); if (owner !== rd) { reset(); owner = rd; }
    hotUntil = performance.now() + 2600; const E0 = EV, P0 = PS; EV = HE; PS = HP; few = MJ.LITE ? 0.65 : 1;   // 이 동안 만드는 것은 놓기·잡기 묶음으로
    try { F[kind](x, y, frameOf(rd, cell, 0), side); } catch (e) { console.warn('boardfx', kind, e); } finally { EV = E0; PS = P0; few = 1; }
    HE.forEach(e => { if (e.d > 1.9) e.d = 1.9; }); if (HE.length > 24) HE.splice(0, HE.length - 24);   // 오래 남아 화면을 붙잡지 않게
  }
  return { under, act, hit, reset, has: id => !!FX[id], busy: () => (HE.length > 0 || HP.length > 0) && performance.now() < hotUntil, _fire: hit, FX };
})();
