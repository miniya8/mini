/* =========================================================
 * v4.58 이펙트 품질 팩 (MJ.GFX5)
 *  그림 묶음 fx_pack5.webp (밝기+투명도만 든 회색 그림) 을 색표(어두운 색 → 색 → 흰색)로 물들여 씀
 *  1) 검기 slash · 충격파 ring · 번개 bolt(+바닥 전기 ground) · 갈라진 땅 crack · 날리는 조각 bit(꽃잎·깃털·낙엽·돌·유리)
 *  2) 물 터짐·얼음 결정 (impact), 속성은 EL 표(스킨 → 기물)
 *  3) 기 모으기 charge · 탄환 꼬리 tail(속성별) · 잔상 바람선 wind · 잡힌 기물이 흩어짐 dissolve
 *  모두 판 선·기물 아래에 그림. 그림이 아직 안 왔으면 false 를 돌려 예전 방식으로 그림
 *  새 스킨: EL 에 한 줄 (안 넣으면 빛 속성), 흩어지는 모양은 VANISH (GFX2.STYLE 이름 → 모양)
 * ========================================================= */
MJ.GFX5 = (function () {
  const R = Math.random, TAU = Math.PI * 2, set = () => MJ.Store.get().settings, on = () => set().vfx !== false;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const states = new WeakMap(), st = rd => { let s = states.get(rd); if (!s) { s = { fx: [], bits: [], ch: [] }; states.set(rd, s); } return s; };
  const pn = v => MJ.Perf.n(Math.round(v * (MJ.LITE ? 0.6 : 1)));

  /* ---------- 그림 묶음: [x, y, 칸 너비, 칸 높이, 칸 수, 줄 수] ---------- */
  const AT = { slash0: [0, 0, 192, 192, 8, 1], slash1: [0, 192, 192, 192, 8, 1], ring: [0, 384, 192, 192, 8, 1], deep: [0, 576, 192, 192, 4, 1], hot: [768, 576, 192, 192, 4, 1], water: [0, 768, 128, 160, 8, 2], ice: [0, 1088, 160, 160, 8, 1], bolt: [0, 1248, 256, 64, 6, 1],
    petal: [1024, 768, 64, 64, 8, 1], feather: [1024, 832, 64, 64, 8, 1], leaf: [1024, 896, 64, 64, 8, 1], stone: [1024, 960, 64, 64, 8, 1], glass: [1024, 1024, 64, 64, 8, 1] };
  let atlas = null, asked = false; const tints = new Map(), CAP = MJ.LITE && (navigator.deviceMemory || 4) < 8 ? 30 : 64;
  function load() { if (asked) return; asked = true; const im = new Image(); im.onload = () => { atlas = im; }; MJ.Preload.src(im, 'assets/images/ui/fx_pack5.webp?v=477'); }
  const cols = new Map();
  function rgb(c) {   // 비슷한 색은 묶음 (색마다 새 그림을 만들지 않게)
    let v = cols.get(c); if (v) return v; let a; if (c && c[0] === '#') { const h = c.length < 7 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1, 7), n = parseInt(h, 16); a = [n >> 16 & 255, n >> 8 & 255, n & 255]; } else { const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(c || ''); a = m ? [+m[1], +m[2], +m[3]] : [255, 220, 150]; }
    v = a.map(x => Math.min(255, Math.round(x / 36) * 36)); v.key = v.join(); if (cols.size > 200) cols.clear(); cols.set(c, v); return v;
  }
  /* v4.68 회색 원본 픽셀을 한 번만 읽어 둠 (색마다 그래픽 장치에서 되읽느라 이펙트 첫 장면이 멈칫하던 것) */
  const grays = new Map();
  function gray(name, w, h) {
    let d = grays.get(name); if (d) return d; const a = AT[name], c = mk(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(atlas, a[0], a[1], w, h, 0, 0, w, h); d = g.getImageData(0, 0, w, h); grays.set(name, d); return d;
  }
  /* v4.70 색은 지금 쓰는 칸만 입힘 (여덟 칸을 한꺼번에 입히느라 이펙트 첫 장면이 멈칫하던 것) · 칸마다 그림 있는 자리만 찍음 */
  const boxes = new Map();
  function boxOf(name) { let b = boxes.get(name); if (!b) { const a = AT[name], w = a[2] * a[4], h = a[3] * a[5]; b = MJ.Cells.boxes(gray(name, w, h).data, w, a[2], a[3], a[4], a[5]); boxes.set(name, b); } return b; }
  function tint(name, col, only) {
    if (!atlas) return null; const C = name === 'deep' ? null : rgb(col), key = name + (C ? C.key : ''), a = AT[name], w = a[2] * a[4], h = a[3] * a[5], n = a[4] * a[5]; let e = tints.get(key);
    if (e) { tints.delete(key); tints.set(key, e); }
    else {
      const L = new Uint8Array(768), stone = name === 'stone';
      for (let i = 0; i < 256; i++) { const v = i / 255; for (let k = 0; k < 3; k++) { const q = C ? C[k] : [255, 236, 205][k]; L[i * 3 + k] = !C ? (v < 0.3 ? [26, 15, 9][k] * (0.6 + v * 2) : q * v) : stone ? Math.min(255, q * (0.25 + v * 1.05)) : v < 0.5 ? q * (0.22 + v * 1.56) : q + (255 - q) * (v - 0.5) * 2; } }
      const c = mk(w, h); e = { c, g: c.getContext('2d'), L, done: new Uint8Array(n) }; tints.set(key, e); if (MJ.Warm) MJ.Warm.note('v', name, col || ''); if (tints.size > CAP) tints.delete(tints.keys().next().value);
    }
    const S = gray(name, w, h).data, B = boxOf(name);
    for (let f = only == null ? 0 : only, end = only == null ? n : only + 1; f < end; f++) {
      if (e.done[f]) continue; e.done[f] = 1; const b = B[f], X = (f % a[4]) * a[2] + b[0], Y = ((f / a[4]) | 0) * a[3] + b[1], im = new ImageData(b[2], b[3]), d = im.data;
      for (let y = 0, i = 0; y < b[3]; y++) for (let x = 0, k = ((Y + y) * w + X) * 4; x < b[2]; x++, k += 4, i += 4) { const al = S[k + 3]; if (!al) continue; const v = S[k] * 3; d[i] = e.L[v]; d[i + 1] = e.L[v + 1]; d[i + 2] = e.L[v + 2]; d[i + 3] = al; }
      e.g.putImageData(im, X, Y);
    }
    return e.c;
  }
  const job = (n, c) => { let i = 0, k = AT[n][4] * AT[n][5]; return () => (atlas ? (tint(n, c, i), ++i < k ? 'more' : true) : null); };   // 한 번에 한 칸씩
  { const J = new Map(); MJ.Warm.reg('v', (n, c) => { if (!AT[n]) return true; const k = n + c; let j = J.get(k); if (!j) J.set(k, j = job(n, c)); const r = j(); if (r === true) J.delete(k); return r; }); }
  const cellOf = (name, col, f) => { const a = AT[name]; f = Math.max(0, Math.min(a[4] * a[5] - 1, f | 0)); const c = tint(name, col, f); return c ? [c, (f % a[4]) * a[2], ((f / a[4]) | 0) * a[3], a[2], a[3], boxOf(name)[f]] : null; };
  const ready = () => !!atlas && on();

  /* ---------- 1) 하나씩 찍는 그림. 성공하면 true ---------- */
  /* 검기: 초승달 바깥쪽이 -y. r 반지름, u 0~1, sq 납작한 정도 */
  function slash(g, x, y, ang, r, u, col, v, sq) {
    if (!ready() || u < 0 || u >= 1) return false; const q = cellOf('slash' + (v & 1), col, u * 8); const z = r / 0.93; g.save(); g.translate(x, y); g.rotate(ang); g.scale(v & 2 ? -1 : 1, sq || 1); g.globalCompositeOperation = MJ.FxTex.add(g); g.globalAlpha = 1; MJ.Cells.put(g, ...q, -z, -z, z * 2, z * 2); g.restore(); return true;
  }
  function ring(g, x, y, r, u, col, sq, a) {
    if (!ready() || r < 7 || u >= 1) return false; const q = cellOf('ring', col, u * 8), z = r / 0.9; g.save(); g.globalCompositeOperation = MJ.FxTex.add(g); g.globalAlpha = Math.min(1, (a == null ? 1 : a) * Math.min(1, (1 - u) * 2.4)); g.translate(x, y); g.scale(1, sq || 1); g.rotate((x * 7 + y * 3) % 6.28); MJ.Cells.put(g, ...q, -z, -z, z * 2, z * 2); g.restore(); return true;
  }
  /* 번개: 길면 두 토막으로 이어 그림. th 줄기 전체 두께 */
  function bolt(g, x0, y0, x1, y1, th, seed, col, a) {
    if (!ready()) return false; const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return true; const n = L > th * 7 ? 2 : 1, an = Math.atan2(y1 - y0, x1 - x0); seed = Math.abs(seed | 0);
    g.save(); g.globalCompositeOperation = MJ.FxTex.add(g); g.globalAlpha = a == null ? 1 : a; g.translate(x0, y0); g.rotate(an); let bx = 0, by = 0; const jy = n > 1 ? ((seed * 37 % 11) - 5) / 5 * th * 0.28 : 0;
    for (let i = 0; i < n; i++) { const ex = L * (i + 1) / n, ey = i === n - 1 ? 0 : jy, q = cellOf('bolt', col, (seed + i * 5) % 6), l = Math.hypot(ex - bx, ey - by); g.save(); g.translate(bx, by); g.rotate(Math.atan2(ey - by, ex - bx)); if ((seed + i) & 2) g.scale(1, -1); MJ.Cells.put(g, ...q, 0, -th / 2, l, th); g.restore(); bx = ex; by = ey; }
    g.restore(); return true;
  }
  function ground(g, x, y, r, seed, col, a) { if (!ready()) return false; const tx = MJ.FxTex.get(seed & 1 ? 'arc0' : 'arc1', col); if (tx) { const z = r * 1.15; g.save(); g.globalCompositeOperation = MJ.FxTex.add(g); g.globalAlpha = a == null ? 1 : Math.min(1, a); g.translate(x, y); g.scale(1, 0.62); g.rotate((seed * 2.4) % 6.28); g.drawImage(tx, -z, -z, z * 2, z * 2); g.restore(); return true; } for (let i = 0; i < 4; i++) { const an = i / 4 * TAU + (seed * 1.7 + i * 0.9) % 1.3, l = r * (0.7 + ((seed * 13 + i * 29) % 10) / 18); bolt(g, x, y, x + Math.cos(an) * l, y + Math.sin(an) * l * 0.5, r * 0.42, seed + i * 3, col, a); } return true; }
  function crack(g, x, y, s, v, rot, a, hot, col) {
    if (!ready()) return false; g.save(); g.translate(x, y); g.scale(1, 0.66); g.rotate(rot || 0); g.globalCompositeOperation = 'source-over'; if (a > 0) { g.globalAlpha = Math.min(1, a); MJ.Cells.put(g, ...cellOf('deep', '', v & 3), -s / 2, -s / 2, s, s); }
    if (hot > 0.02) { g.globalAlpha = Math.min(1, hot); MJ.Cells.put(g, ...cellOf('hot', col, v & 3), -s / 2, -s / 2, s, s); } g.restore(); return true;
  }
  /* 날리는 조각 한 장: ph 뒤집힌 정도(1 = 한 바퀴) */
  function bit(g, kind, x, y, s, rot, ph, col) { if (!ready()) return false; const q = cellOf(kind, col, (((ph * 8) | 0) % 8 + 8) % 8), z = s * 1.35, c = Math.cos(rot), n = Math.sin(rot); g.save(); g.transform(c, n, -n, c, x, y); MJ.Cells.put(g, ...q, -z, -z, z * 2, z * 2); g.restore(); return true; }

  /* ---------- 2) 속성 ---------- */
  const EL = { dragons: { K: 'fire', R: 'bolt', C: 'fire', H: 'wind', E: 'ice' }, beasts: { R: 'bolt', C: 'fire', H: 'bolt', E: 'water', A: 'fire', P: 'wind' }, demon: { R: 'fire', C: 'fire', H: 'water', E: 'petal' }, greek: { K: 'bolt', R: 'water', C: 'fire' },
    kof2: { K: 'fire', C: 'bolt', H: 'water', E: 'ice', A: 'petal', P: 'fire' }, hero2: { C: 'ice', H: 'bolt', A: 'bolt' }, doll2: { C: 'ice', E: 'water' }, dessert: { E: 'water' }, xmas: { C: 'ice', H: 'ice' }, bleach: { H: 'bolt' }, base2: { K: 'bolt', H: 'bolt' }, soccer2: { C: 'fire', H: 'wind' },
    halloween: { R: 'bolt', H: 'fire' }, magical: { K: 'bolt' }, joseon: { C: 'fire', E: 'petal', P: 'fire' }, hanbok: { K: 'fire', R: 'petal', C: 'petal', H: 'wind', A: 'petal', P: 'fire' }, meteor: { C: 'fire' }, meteorw: { K: 'fire', R: 'fire', H: 'bolt', P: 'bolt' }, warlord: { C: 'fire' }, mukbang: { C: 'fire' }, gundam: { C: 'fire', E: 'fire' }, steampunk: { C: 'fire', H: 'fire' }, wuxia: { E: 'petal' }, clockwork: { C: 'fire' }, splash: { K: 'water', R: 'water', C: 'water', H: 'water', E: 'water', A: 'water', P: 'water' } };
  const elOf = (id, t) => (EL[id] || {})[t] || 'light';
  const push = (S, o) => { S.fx.push(Object.assign({ t: 0, life: 1 }, o)); if (S.fx.length > 14) S.fx.shift(); };
  const toss = (S, kind, n, x, y, cell, col, v, up) => { for (let i = 0, m = pn(n); i < m; i++) { const a = R() * TAU, q = cell * v * (0.4 + R() * 0.8); S.bits.push({ k: kind, x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.6 - cell * up * (0.4 + R()), g: kind === 'glass' || kind === 'stone' ? 9 : 1.1, dr: kind === 'glass' || kind === 'stone' ? 0.3 : 1.7, t: 0, life: kind === 'glass' || kind === 'stone' ? 0.7 + R() * 0.4 : 1.2 + R() * 0.8, s: cell * (0.08 + R() * 0.09), rot: R() * 6, vr: (R() - 0.5) * 7, ph: R(), vp: 0.7 + R() * 1.6, col: Array.isArray(col) ? col[i % col.length] : col, fl: y + cell * (0.3 + R() * 0.3) }); } if (S.bits.length > 120) S.bits.splice(0, S.bits.length - 120); };
  function impact(rd, x, y, col, tier, cell, id, t) {
    if (!on()) return; load(); const S = st(rd), el = elOf(id, t);
    if (tier >= 2) push(S, { k: 'ring', x, y: y + cell * 0.25, r0: cell * 0.3, r1: cell * (1.5 + tier * 0.55), sq: 0.5, col: el === 'fire' ? '#ffd8a8' : col, life: 0.6 });
    if (el === 'water') { push(S, { k: 'water', x, y, s: cell * (1.5 + tier * 0.75), col: '#48a8f0', life: 0.95 }); if (tier > 1) { push(S, { k: 'water', x: x - cell * 0.7, y: y + cell * 0.2, s: cell * (0.8 + tier * 0.3), col: '#6cc0fc', life: 0.8, t: -0.12 }); push(S, { k: 'water', x: x + cell * 0.7, y: y + cell * 0.25, s: cell * (0.8 + tier * 0.3), col: '#6cc0fc', life: 0.8, t: -0.18 }); } push(S, { k: 'ring', x, y: y + cell * 0.35, r0: cell * 0.2, r1: cell * (1 + tier * 0.5), sq: 0.36, col: '#90d8fc', life: 0.9, t: -0.12 }); }
    else if (el === 'ice') { push(S, { k: 'ice', x, y, s: cell * (1.3 + tier * 0.65), col: '#90d8fc', life: 0.9 + tier * 0.25 }); toss(S, 'glass', 8 + tier * 6, x, y, cell, ['#b4e6ff', '#d8f4ff', '#90d8fc'], 3 + tier, 2.2); }
    else if (el === 'bolt') push(S, { k: 'arc', x, y: y + cell * 0.2, r: cell * (0.8 + tier * 0.4), col, life: 0.35 + tier * 0.12 });
    else if (el === 'petal') toss(S, 'petal', 8 + tier * 8, x, y, cell, ['#ffb4d8', '#ff90b4', '#ffd8e8'], 2.2 + tier * 0.5, 1.4);
    else if (el === 'wind') { for (let i = 0; i < 1 + tier; i++) push(S, { k: 'cut', x, y, r: cell * (0.7 + i * 0.28), ang: R() * TAU, v: i, col, life: 0.34, t: -i * 0.07 }); }
  }
  /* 물·얼음이면 불 폭발 대신 위 그림만 나오게 gfx4 가 물어봄 */
  const wet = (id, t) => { const e = elOf(id, t); return ready() && (e === 'water' || e === 'ice'); };

  /* ---------- 3) 기 모으기 ---------- */
  function charge(rd, actor, sec, col, big) { if (!on() || !(sec > 0.12)) return; const S = st(rd); if (S.ch.length > 1) S.ch.shift(); S.ch.push({ a: actor, t: 0, dur: Math.min(1.3, sec), col, big, seed: R() * 100 }); }
  function drawCharge(g, q, cell) {
    const u = q.t / q.dur, x = q.a.x, y = q.a.y, k = Math.min(1, u * 4), n = pn(q.big ? 22 : 13), R0 = cell * (q.big ? 2.6 : 1.8), gi = MJ.glowSprite(q.col);
    ring(g, x, y + cell * 0.35, R0 * (1 - u * 0.78), 0.25 + 0.3 * (1 - u), q.col, 0.42, k * 0.75);
    g.save(); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {   // 바깥에서 휘어 들어오는 빛줄
      const h = (i * 0.618 + q.seed) % 1, p = (h + q.t * (1.5 + u * 1.6)) % 1, a = i / n * TAU + h * 2 + p * 1.5, r = R0 * (1 - p) * (0.75 + h * 0.4) + cell * 0.12, a2 = a - 0.16, r2 = r + cell * 0.34 * (0.5 + p), al = Math.sin(Math.min(1, p * 1.15) * Math.PI) * k; if (al <= 0.02) continue;
      g.globalAlpha = al * 0.85; g.strokeStyle = i % 3 ? q.col : '#ffffff'; g.lineWidth = Math.max(1.2, cell * 0.05 * (0.6 + p)); g.beginPath(); g.moveTo(x + Math.cos(a2) * r2, y + Math.sin(a2) * r2 * 0.72); g.quadraticCurveTo(x + Math.cos(a - 0.07) * (r + r2) / 2, y + Math.sin(a - 0.07) * (r + r2) * 0.36, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72); g.stroke();
    }
    g.globalCompositeOperation = 'lighter'; const z = cell * (0.5 + u * (q.big ? 1.0 : 0.7)); g.globalAlpha = 0.3 + 0.3 * u; g.drawImage(gi, x - z, y - z, z * 2, z * 2); g.restore();
  }

  /* ---------- 4) 탄환 꼬리 ---------- */
  function ribbon(g, T, w, col, a) {   // 지나온 길을 따라 끝이 가늘어지는 띠
    const n = T.length; if (n < 2) return; const up = [], dn = []; for (let i = 0; i < n; i++) { const p = T[Math.max(0, i - 1)], q = T[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, k = w * Math.pow(i / (n - 1), 0.8) / 2; up.push([T[i][0] - dy / l * k, T[i][1] + dx / l * k]); dn.push([T[i][0] + dy / l * k, T[i][1] - dx / l * k]); }
    g.globalAlpha = a; g.fillStyle = col; g.beginPath(); up.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = n - 1; i >= 0; i--) g.lineTo(dn[i][0], dn[i][1]); g.closePath(); g.fill();
  }
  function tail(rd, g, a, cell, now, id, size) {
    if (!ready()) return false; const S = st(rd), T = a.trail || (a.trail = []), el = elOf(id, a.piece.t), last = T[T.length - 1]; if (!last || Math.hypot(a.x - last[0], a.y - last[1]) > cell * 0.1) { T.push([a.x, a.y]); if (T.length > 9) T.shift(); } const col = a.glow, w = size * 0.52, P = T.concat([[a.x, a.y]]), tail0 = P[0];
    g.save(); g.globalCompositeOperation = 'lighter'; ribbon(g, P, w, col, 0.32); ribbon(g, P.slice(-7), w * 0.55, col, 0.5); ribbon(g, P.slice(-5), w * 0.24, '#ffffff', 0.7);
    const z = size * 0.6; g.globalAlpha = 0.6; g.drawImage(MJ.glowSprite(col), a.x - z, a.y - z, z * 2, z * 2); g.restore();
    if (el === 'bolt') { const f = (now / 45) | 0; bolt(g, tail0[0], tail0[1], a.x, a.y, w * 1.9, f, col, 0.95); bolt(g, P[P.length >> 1][0], P[P.length >> 1][1], a.x, a.y, w * 1.5, f + 3, '#ffffff', 0.7); }
    if (now - (a.tlT || 0) > (MJ.LITE ? 46 : 26)) {   // 속성 알갱이를 길에 뿌림
      a.tlT = now; const jx = (R() - 0.5) * w * 0.6, jy = (R() - 0.5) * w * 0.6;
      if (el === 'fire') S.bits.push({ k: 'fire', x: a.x + jx, y: a.y + jy, vx: 0, vy: -cell * 0.5, g: 0, dr: 1, t: 0, life: 0.34 + R() * 0.16, s: cell * (0.17 + R() * 0.1), rot: 0, vr: 0, ph: R(), vp: 0, col }, { k: 'smoke', x: a.x - jx, y: a.y, vx: 0, vy: -cell * 0.6, g: 0, dr: 1, t: -0.12, life: 0.7, s: cell * 0.2, rot: 0, vr: 0, ph: R(), vp: 0, col: '#6a5a50' });
      else if (el === 'ice' || el === 'petal' || el === 'wind') S.bits.push({ k: el === 'ice' ? 'glass' : el === 'petal' ? 'petal' : 'feather', x: a.x + jx, y: a.y + jy, vx: (R() - 0.5) * cell, vy: (R() - 0.7) * cell, g: 1.6, dr: 1.4, t: 0, life: 0.55 + R() * 0.3, s: cell * (0.07 + R() * 0.06), rot: R() * 6, vr: (R() - 0.5) * 9, ph: R(), vp: 1.6, col: el === 'ice' ? '#c8f0ff' : el === 'petal' ? '#ffb4d8' : '#eef8f4' });
      else if (el === 'water') S.bits.push({ k: 'drop', x: a.x + jx, y: a.y + jy, vx: (R() - 0.5) * cell * 1.6, vy: -cell * R(), g: 7, dr: 0.5, t: 0, life: 0.45, s: cell * (0.05 + R() * 0.05), rot: 0, vr: 0, ph: 0, vp: 0, col: '#90d8fc' });
      else S.bits.push({ k: 'mote', x: a.x + jx, y: a.y + jy, vx: (R() - 0.5) * cell * 0.8, vy: (R() - 0.5) * cell * 0.8, g: 0, dr: 1.5, t: 0, life: 0.4 + R() * 0.25, s: cell * (0.07 + R() * 0.06), rot: 0, vr: 0, ph: 0, vp: 0, col });
    } return true;
  }
  /* 돌진할 때 몸 뒤로 가르는 바람선 */
  function wind(g, H, x, y, cell, col) {
    if (!ready() || H.length < 3) return; const a = H[0], d = Math.hypot(x - a[0], y - a[1]); if (d < cell * 0.45) return; const P = H.concat([[x, y]]), k = Math.min(1, d / (cell * 1.4));
    g.save(); g.globalCompositeOperation = 'lighter'; [[-0.62, 0.05, '#ffffff', 0.42], [-0.28, 0.13, col, 0.3], [0.02, 0.05, '#ffffff', 0.34], [0.34, 0.1, col, 0.3], [0.6, 0.04, '#ffffff', 0.4]].forEach(([o, w, c, al], i) => { const Q = P.slice(i % 2 ? 1 : 0).map(p => [p[0], p[1] + o * cell * 0.55]); ribbon(g, Q, cell * w, c, al * k); }); g.restore();
  }

  /* ---------- 5) 잡힌 기물이 가장자리부터 흩어짐 ---------- */
  const VANISH = { flame: ['ash', '#ff9a40'], ghost: ['mote', '#b8ff90'], ink: ['ink', '#20242c'], chain: ['ash', '#b464ff'], holy: ['feather', '#ffe8a0'], petal: ['petal', '#ff9ec4'], stars: ['mote', '#ffe48a'], ribbon: ['mote', '#ff9ed8'] };
  function dissolve(rd, c, x, y, size, id, t, fy) {   // c 쓰러진 모습(정사각 그림). 되면 true → 조각내기를 대신함
    if (!ready() || MJ.Perf.level() > 1) return false; const V = VANISH[MJ.GFX2 && MJ.GFX2.STYLE[id]]; if (!V || elOf(id, t) === 'ice') return false;
    const n = MJ.LITE ? 96 : 132, w = mk(n, n), g = w.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'medium'; g.drawImage(c, 0, 0, n, n); const im = g.getImageData(0, 0, n, n), src = new Uint8ClampedArray(im.data), th = new Float32Array(n * n), N = 13, G = Array.from({ length: (N + 1) * (N + 1) }, R); let cnt = 0, x0 = n, x1 = 0, y0 = n, y1 = 0;
    for (let i = 0; i < n * n; i++) if (src[i * 4 + 3] > 40) { cnt++; const X = i % n, Y = (i / n) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } if (cnt < 60) return false;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 1, ry = (y1 - y0) / 2 + 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * N, v = j / n * N, a = u | 0, b = v | 0, fu = u - a, fv = v - b, q = (G[b * (N + 1) + a] * (1 - fu) + G[b * (N + 1) + a + 1] * fu) * (1 - fv) + (G[(b + 1) * (N + 1) + a] * (1 - fu) + G[(b + 1) * (N + 1) + a + 1] * fu) * fv; th[j * n + i] = q * 0.45 + R() * 0.1 + 0.45 * (1 - Math.min(1, Math.hypot((i - cx) / rx, (j - cy) / ry))); }
    const S = st(rd); S.dis = S.dis || []; if (S.dis.length > 2) S.dis.shift(); S.dis.push({ w, g, im, src, th, n, x, y, size, t: 0, life: 0.7, k: V[0], col: V[1], rgb: rgb(V[1]), fy, last: 0 }); return true;
  }
  function over(rd, g, dt, cell) {   // 판 선 위 · 서 있는 기물 아래 (예전 조각 층)
    const S = states.get(rd); if (!S || !S.dis || !S.dis.length) return; S.dis = S.dis.filter(q => (q.t += dt) < q.life);
    for (const q of S.dis) {
      const cut = Math.pow(q.t / q.life, 0.9) * 1.02, d = q.im.data, s = q.src, T = q.th, E = 0.075, [r, gg, b] = q.rgb, ink = q.k === 'ink'; let spawn = pn(q.k === 'mote' || q.k === 'ash' ? 5 : 3); const rim = [];
      for (let i = 0, k = 0; i < T.length; i++, k += 4) { const a = s[k + 3]; if (!a) continue; const e = T[i] - cut; if (e <= 0) { if (e > -0.03 && R() < 0.05) rim.push(i); d[k + 3] = 0; } else if (e < E) { const m = 1 - e / E, hot = ink ? 0 : m * m; d[k] = s[k] + (r - s[k]) * m + (255 - r) * hot * 0.7; d[k + 1] = s[k + 1] + (gg - s[k + 1]) * m + (255 - gg) * hot * 0.6; d[k + 2] = s[k + 2] + (b - s[k + 2]) * m + (255 - b) * hot * 0.4; d[k + 3] = a; } else { d[k] = s[k]; d[k + 1] = s[k + 1]; d[k + 2] = s[k + 2]; d[k + 3] = a; } }
      q.g.putImageData(q.im, 0, 0); g.drawImage(q.w, q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
      while (spawn-- > 0 && rim.length) { const i = rim[(R() * rim.length) | 0], X = q.x - q.size / 2 + (i % q.n) / q.n * q.size, Y = q.y - q.size / 2 + ((i / q.n) | 0) / q.n * q.size, leafy = q.k === 'petal' || q.k === 'feather'; S.bits.push({ k: q.k === 'ash' ? (R() < 0.4 ? 'mote' : 'ash') : ink ? 'smoke' : q.k, x: X, y: Y, vx: cell * (0.3 + R() * 1.1), vy: -cell * (0.5 + R() * 1.3), g: leafy ? 0.5 : -0.5, dr: 0.8, t: 0, life: (leafy ? 1.1 : 0.7) + R() * 0.6, s: cell * (leafy ? 0.08 + R() * 0.07 : ink ? 0.16 : 0.05 + R() * 0.06), rot: R() * 6, vr: (R() - 0.5) * 6, ph: R(), vp: 0.8 + R(), col: q.k === 'ash' && R() < 0.5 ? '#48403c' : q.col, wob: 1 }); }
    }
  }

  /* ---------- 매 프레임 (선·기물 아래) ---------- */
  function under(rd, g, dt, now, cell) {
    const S = states.get(rd); if (!S || !(S.fx.length || S.bits.length || S.ch.length)) return; g.save();
    for (let i = S.ch.length - 1; i >= 0; i--) { const q = S.ch[i]; q.t += dt; if (q.t >= q.dur) { S.ch.splice(i, 1); push(S, { k: 'ring', x: q.a.x, y: q.a.y + cell * 0.3, r0: cell * 0.2, r1: cell * (q.big ? 1.5 : 1), sq: 0.42, col: q.col, life: 0.32 }); } else drawCharge(g, q, cell); }
    let j = 0; for (let i = 0; i < S.fx.length; i++) {
      const p = S.fx[i]; p.t += dt; if (p.t >= p.life) continue; S.fx[j++] = p; if (p.t < 0 || !atlas) continue; const u = p.t / p.life;
      if (p.k === 'ring') ring(g, p.x, p.y, p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - u, 3)), u, p.col, p.sq, 0.9);
      else if (p.k === 'cut') slash(g, p.x, p.y, p.ang, p.r, u, p.col, p.v);
      else if (p.k === 'arc') { const f = (p.t * 22) | 0; if (f % 4 !== 3) ground(g, p.x, p.y, p.r * (0.7 + u * 0.5), f, p.col, 1 - u * u); }
      else if (p.k === 'water') { const q = cellOf('water', p.col, u * 16), h = p.s * 1.25; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; MJ.Cells.put(g, ...q, p.x - p.s / 2, p.y + cell * 0.42 - h * 0.86, p.s, h); }
      else if (p.k === 'ice') { const q = cellOf('ice', p.col, Math.min(7, u * 26)), brk = Math.max(0, (u - 0.72) / 0.28); if (brk > 0 && !p.br) { p.br = 1; toss(S, 'glass', 16, p.x, p.y, cell, ['#d8f4ff', '#90d8fc'], 2.4, 2); } g.globalAlpha = 1 - brk; g.globalCompositeOperation = 'source-over'; MJ.Cells.put(g, ...q, p.x - p.s / 2, p.y + cell * 0.45 - p.s * 0.93 + brk * cell * 0.2, p.s, p.s); }
    } S.fx.length = j;
    j = 0; for (let i = 0; i < S.bits.length; i++) {
      const p = S.bits[i]; p.t += dt; if (p.t >= p.life) continue; S.bits[j++] = p; if (p.t < 0) continue; const q = 1 - Math.min(1, p.dr * dt); p.vx *= q; p.vy = p.vy * q + p.g * cell * dt; p.x += (p.vx + (p.wob ? Math.sin(now / 160 + p.rot * 3) * cell * 0.4 : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.fl && p.y > p.fl && p.vy > 0) { p.y = p.fl; p.vy *= -0.3; p.vx *= 0.6; p.vr *= 0.4; }
      const u = p.t / p.life; g.globalAlpha = Math.min(1, (1 - u) * 2.4); g.globalCompositeOperation = 'source-over';
      if (AT[p.k]) bit(g, p.k, p.x, p.y, p.s, p.rot, p.ph + p.t * p.vp, p.col);
      else if (p.k === 'fire') MJ.GFX4.drawFlame(g, p.col, p.ph, now, p.x, p.y, p.s * (1 - u * 0.5));
      else if (p.k === 'smoke') { g.globalAlpha *= 0.5; MJ.GFX4.drawSmoke(g, p.col, p.ph * 10, 0.1 + u * 0.8, p.x, p.y, p.s * (1 + u)); }
      else if (p.k === 'ash') { g.fillStyle = p.col; const z = p.s * 0.8, c = Math.cos(p.rot), n = Math.sin(p.rot); g.beginPath(); g.moveTo(p.x + c * z, p.y + n * z); g.lineTo(p.x - n * z * 0.5, p.y + c * z * 0.5); g.lineTo(p.x - c * z, p.y - n * z); g.fill(); }
      else { const z = p.s * (p.k === 'drop' ? 1 : 2.2 * (1 - u * 0.5)); if (p.k === 'mote') g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite(p.col), p.x - z, p.y - z, z * 2, z * 2); if (p.k === 'drop') { g.fillStyle = '#eafaff'; g.fillRect(p.x - z * 0.25, p.y - z * 0.25, z * 0.5, z * 0.5); } }
    } S.bits.length = j; g.restore();
  }
  /* 대국 시작 뒤 한가할 때: 두 진영이 쓸 색을 미리 물들임 */
  function prepare(rd) {
    load(); const jobs = [], L = (rd.state || {}).loadout || MJ.Store.get().loadout || {}, add = (n, c) => jobs.push(job(n, c)); add('deep', ''); add('hot', '#ffa040'); add('ring', '#ffffff'); add('stone', '#d8b480');
    ['cho', 'han'].forEach(s => { const au = (MJ.CONFIG.sides[s] || {}).aura; ['slash0', 'slash1', 'ring', 'bolt'].forEach(n => add(n, au)); const sk = (L.skins || {})[s] || {}; Object.keys(sk).forEach(t => { const e = elOf(sk[t], t); if (e === 'water') { add('water', '#48a8f0'); add('water', '#6cc0fc'); } if (e === 'ice') { add('ice', '#90d8fc'); add('glass', '#b4e6ff'); } }); });
    if (MJ.UnitFX && MJ.UnitFX.colOf) ['cho', 'han'].forEach(s => ['R', 'C', 'H', 'E', 'A', 'P', 'K'].forEach(t => { try { add('ring', MJ.UnitFX.colOf(L, s, t)); } catch (e) {} }));   // v4.68 기물마다 쓰는 색도 미리
    jobs.forEach(MJ.Warm.push);
  }
  const busy = rd => { const S = states.get(rd); return !!(S && (S.fx.length || S.bits.length || S.ch.length || (S.dis && S.dis.length))); };
  function reset(rd) { const S = states.get(rd); if (S) { S.fx.length = S.bits.length = S.ch.length = 0; S.dis = []; } }
  /* v4.81 스킨이 바뀌면 지난 판에 물들인 그림은 최근 16장만 남김 */
  const forget = () => { while (tints.size > 16) tints.delete(tints.keys().next().value); };
  return { load, ready, prepare, forget, slash, ring, bolt, ground, crack, bit, impact, wet, elOf, charge, tail, wind, dissolve, over, under, busy, reset, _info: () => ({ atlas: !!atlas, tints: tints.size }) };
})();
