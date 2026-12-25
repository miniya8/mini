/* art.js — SD 장수 리그 (벡터 드로잉). 원점 = 발 중앙, 오른쪽을 바라봄, 키 약 95 */
'use strict';
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, easeOut = t => 1 - (1 - t) ** 3;
const _mixc = {};
function mix(a, b, t) {
  const k = a + b + t; if (_mixc[k]) return _mixc[k];
  const h = s => { s = s.slice(1); if (s.length === 3) s = [...s].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(s.substr(i, 2), 16)); };
  const A = h(a), B = h(b); return _mixc[k] = '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join('');
}
const dk = (c, t = .35) => mix(c, '#1a1030', t), lt = (c, t = .3) => mix(c, '#ffffff', t);
const INK = '#241a2c';

const Art = (() => {
  let c, LW = 1.5;
  /* 몸의 비례: UP 은 다리가 길어진 만큼, HS 는 머리 크기. 흉상(sd)은 예전 비례 그대로 */
  let UP = 0, SW = 0;
  /* 셀 셰이딩 채색: 밝은면/기본/그늘 */
  const _cel = {}, _ink = {}, CS = [0, .16, .38, .54, .72, .9, 1];
  function cel(col, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
const T = _cel[col] || (_cel[col] = [lt(col, .36), lt(col, .17), lt(col, .03), dk(col, .04), dk(col, .2), dk(col, .37), dk(col, .24)]);
    for (let i = 0; i < 7; i++) g.addColorStop(CS[i], T[i]); g.b = col; return g; /* 끝의 살짝 밝은 띠는 땅에서 되비친 빛 */
  }
  /* 외곽선은 검은 먹 대신 그 자리 빛깔을 깊게 가라앉힌 색으로. 그림이 한결 부드러워진다 */
  const inkOf = f => { const b = f && f.b || f; return _ink[b] || (typeof b !== 'string' ? INK : _ink[b] = typeof b === 'string' && b[0] === '#' && (b.length === 7 || b.length === 4) ? mix(b, '#1c1226', .76) : INK); };
  function P(fill, fn, o = {}) {
    c.beginPath(); fn(c); if (o.close !== 0) c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (o.line !== 0) { c.lineWidth = o.lw || LW; c.strokeStyle = o.ink || inkOf(fill); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  }
  const el = (x, y, rx, ry, r = 0) => k => k.ellipse(x, y, rx, ry, r, 0, TAU);
  const poly = a => k => { k.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) k.lineTo(a[i], a[i + 1]); };
  /* 부드러운 곡선: [x,y] 시작 후 [cx,cy,x,y]... */
  const Q = (x, y, ...a) => k => { k.moveTo(x, y); for (let i = 0; i < a.length; i += 4) k.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]); };
  function line(col, w, fn) { c.beginPath(); fn(c); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }

  /* ---------- 무기: 손잡이 원점, 위(-y) 방향 ---------- */
  const steel = () => { const g = c.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#f8fcff'); g.addColorStop(.5, '#cfdbe8'); g.addColorStop(.52, '#8fa2b8'); g.addColorStop(1, '#6d7f98'); g.b = '#7f93ab'; return g; };
  function pole(len, col = '#7a3b22', back = 22) { P(col, k => k.rect(-1.6, -len, 3.2, len + back), { lw: 1.3 }); }
  const W = {
    sword(l) { P(steel(), Q(-3.4, -5, -4, -30, -2.6, -40, -1, -46, 1.5, -49, 4, -42, 3.4, -30, 3.8, -18, 3.4, -5)); line('#ffffffcc', 1, k => { k.moveTo(-1, -8); k.lineTo(-.6, -40); }); P('#e2b13c', k => k.roundRect(-8, -6, 16, 4, 2)); P('#5b2333', k => k.rect(-2, -2, 4, 11)); P('#e2b13c', el(0, 10, 2.6, 2.6)); },
    hero(l, t) { c.save(); c.shadowColor = '#59d8ff'; c.shadowBlur = 14; const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#f2feff'); g.addColorStop(.5, '#8be9ff'); g.addColorStop(.52, '#2f9fe0'); g.addColorStop(1, '#1c5fb8'); P(g, poly([-5, -7, -6, -38, 0, -58, 6, -38, 5, -7])); c.restore(); line('#fff', 1.4, k => { k.moveTo(0, -10); k.lineTo(0, -48); }); P('#f4c64a', Q(-12, -10, -6, -3, 0, -5, 6, -3, 12, -10, 8, 1, 0, 0, -8, 1, -12, -10)); P('#7ff0ff', el(0, -4, 2.6, 2.6)); P('#23284f', k => k.rect(-2, 0, 4, 12)); P('#f4c64a', el(0, 13, 3, 3)); },
    dual(l) { W.sword(l); },
    spear(l) { pole(44, '#8a4a25', 26); P('#d8332f', Q(-4, -44, -6, -38, -3, -33, 0, -36, 3, -33, 6, -38, 4, -44)); P(steel(), poly([-3, -44, -4.6, -52, 0, -66, 4.6, -52, 3, -44])); },
    snake(l) { pole(46, '#3a2b3d', 26); P(steel(), k => { k.moveTo(-3, -46); k.bezierCurveTo(-9, -52, 1, -56, -5, -62); k.bezierCurveTo(-7, -68, -1, -70, 0, -76); k.bezierCurveTo(6, -70, 1, -66, 5, -60); k.bezierCurveTo(8, -54, 0, -52, 3, -46); }); },
    hwando(l) { P(steel(), Q(-2.6, -6, -5, -30, 3, -50, 9, -58, 6, -34, 3.4, -6)); line('#ffffffaa', 1.1, k => { k.moveTo(1, -10); k.quadraticCurveTo(0, -34, 6, -52); }); P('#e2b13c', k => k.roundRect(-6, -7, 13, 4, 2)); P('#2a2430', k => k.rect(-1.9, -3, 4, 12)); P('#e2b13c', el(0, 13, 5, 5)); P('#1a1420', el(0, 13, 2.4, 2.4), { line: 0 }); P('#d8332f', Q(0, 17, -5, 24, -2, 32, 2, 24, 0, 17), { lw: 1 }); },
    glaive(l) { pole(40, '#264a36', 28); P(steel(), Q(-3, -40, -6, -54, 2, -70, 16, -66, 14, -52, 12, -44, 4, -40)); P('#e2b13c', el(0, -40, 4.5, 3.4)); P('#d8332f', Q(-3, -38, -9, -34, -8, -27, -4, -30, -2, -34)); line('#2e8b57', 1.4, k => { k.moveTo(1, -46); k.quadraticCurveTo(3, -58, 10, -60); }); },
    halberd(l) { pole(46, '#5a1f28', 28); P(steel(), poly([-3, -46, -4, -56, 0, -72, 4, -56, 3, -46])); P(steel(), Q(4, -58, 16, -62, 17, -50, 16, -40, 4, -44, 9, -51, 4, -58)); P('#e2b13c', el(0, -45, 4, 3)); P('#d8332f', Q(-3, -44, -9, -40, -8, -31, -4, -35, -1, -40)); },
    axe(l) { pole(36, '#6b4326', 20); P(steel(), Q(2, -40, 14, -46, 18, -34, 18, -22, 2, -26)); P(steel(), poly([-2, -36, -10, -34, -2, -30])); },
    hammer(l) { pole(30, '#6b4326', 18); P(cel('#8d97a8', 12, -46, -12, -28), k => k.roundRect(-13, -46, 26, 18, 4)); P('#e2b13c', k => k.rect(-13, -40, 26, 5), { lw: 1 }); },
    bow(l, t, p) { const d = p || 0; line(INK, 6, k => { k.moveTo(-3, -31); k.quadraticCurveTo(15, -16, 5, 0); k.quadraticCurveTo(15, 16, -3, 31); }); line('#b8612d', 3.4, k => { k.moveTo(-3, -31); k.quadraticCurveTo(15, -16, 5, 0); k.quadraticCurveTo(15, 16, -3, 31); }); line('#f3ead6', 1, k => { k.moveTo(-3, -31); k.lineTo(-3 - d * 16, 0); k.lineTo(-3, 31); }); if (d > .1) { line(INK, 2.6, k => { k.moveTo(-3 - d * 16, 0); k.lineTo(20, 0); }); P('#dfe8f2', poly([20, -3.4, 28, 0, 20, 3.4]), { lw: 1 }); } },
    fan(l) { for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * .24); P(i % 2 ? '#ffffff' : '#e8f1f5', Q(-2, -8, -6, -22, 0, -31, 6, -22, 2, -8), { lw: 1.1 }); P('#4a5a78', el(0, -26, 1.6, 3), { line: 0 }); c.restore(); } P('#2b6f77', k => k.roundRect(-2, -10, 4, 18, 2)); },
    staff(l, t) { pole(40, '#6b3f7a', 24); P('#e2b13c', Q(-8, -48, -10, -38, 0, -38, 10, -38, 8, -48, 5, -42, 0, -42, -5, -42, -8, -48)); c.save(); c.shadowColor = '#ffd1f4'; c.shadowBlur = 10; P('#ff9fdd', el(0, -50, 5.5, 5.5)); c.restore(); P('#fff', el(-1.6, -52, 1.6, 1.6), { line: 0 }); },
    ribbon(l, t = 0) { P('#e2b13c', k => k.roundRect(-1.6, -14, 3.2, 20, 1.6)); const f = k => { k.moveTo(0, -14); k.bezierCurveTo(16, -30 + Math.sin(t * 5) * 5, -12, -40, 8, -52 + Math.cos(t * 4) * 4); k.bezierCurveTo(22, -58, 26, -46, 30, -54 + Math.sin(t * 6) * 5); }; line(INK, 7, f); line('#ff7fb5', 4.4, f); line('#ffd0e4', 1.2, f); },
    drum(l) { P('#8a4a25', k => k.rect(-1.5, -20, 3, 26)); P(cel('#d9433b', -9, -34, 9, -18), el(0, -25, 9, 7)); P('#fff2d8', el(3, -25, 5, 6)); },
    dagger(l) { P(steel(), Q(-2.6, -5, -4, -16, 1, -26, 4, -14, 2.6, -5)); P('#444c63', k => k.roundRect(-5, -6, 10, 3, 1)); P('#8a2f3c', k => k.rect(-1.6, -3, 3.2, 9)); },
    book(l) { P('#3d63b8', k => k.roundRect(-9, -16, 18, 22, 2)); P('#fffaf0', k => k.roundRect(-6, -14, 14, 18, 1), { lw: 1 }); line('#8894ad', 1, k => { for (let i = 0; i < 4; i++) { k.moveTo(-3, -10 + i * 4); k.lineTo(5, -10 + i * 4); } }); },
    pan(l) { P('#6b4326', k => k.roundRect(-2, -14, 4, 20, 2)); P(cel('#4b5160', 12, -40, -12, -16), el(0, -27, 13, 13)); P('#6d7484', el(0, -27, 9, 9), { lw: 1 }); },
    none() { }
  };

  /* ---------- 말 ---------- */
  function horse(col, t, act, arm) {
    const run = act === 'run' || act === 'atk', s = run ? t * 12 : 0, m = dk(col, .55);
    /* 다리는 무릎에서 꺾인다. kn: 접히는 정도, h: 뒷다리(반대로 접힘) */
    const leg = (x, y, i, back, h) => { const a = run ? Math.sin(s + i) * .8 : Math.sin(i) * .06, kn = run ? Math.max(0, Math.cos(s + i + (h ? .5 : 0))) * (h ? -.95 : 1.15) : 0, f = back ? dk(col, .3) : col; c.save(); c.translate(x, y); c.rotate(a); c.save(); c.translate(.2, 11); c.rotate(kn); P(f, Q(-3.6, -2, -3.4, 5, -3.4, 12, 0, 14, 3.8, 12, 3.4, 5, 3.8, -2)); P('#2b2233', Q(-3.8, 10.5, 0, 9.4, 4, 10.5, 6, 15.4, 5, 15.6, 0, 16, -4.4, 15.4)); c.restore(); P(f, Q(-6, -5, -6.6, 4, -4, 12, 0, 14.4, 4.2, 12, 6.8, 4, 6, -5)); c.restore(); };
    P(m, k => { k.moveTo(-31, -40); k.bezierCurveTo(-48, -44 - (run ? 8 : 0), -50, -22, -44 - (run ? 8 : 0), -10 - (run ? 12 : 0)); k.bezierCurveTo(-40, -16, -37, -22, -30, -30); });
    leg(-19, -25, 2.4, 1, 1); leg(20, -25, .6, 1);
    P(cel(col, 10, -50, -8, -16), k => { k.moveTo(-32, -38); k.bezierCurveTo(-30, -51, -6, -46, 6, -46); k.bezierCurveTo(18, -48, 26, -54, 30, -66); k.bezierCurveTo(36, -76, 46, -72, 50, -64); k.lineTo(61, -53); k.bezierCurveTo(64, -46, 57, -42, 51, -46); k.bezierCurveTo(44, -48, 42, -48, 40, -44); k.bezierCurveTo(36, -28, 28, -20, 18, -19); k.bezierCurveTo(4, -16, -14, -17, -22, -20); k.bezierCurveTo(-32, -23, -34, -30, -32, -38); });
    P(m, k => { k.moveTo(40, -75); k.bezierCurveTo(28, -80, 20, -62, 13, -48); k.bezierCurveTo(20, -52, 25, -50, 26, -48); k.bezierCurveTo(30, -56, 31, -62, 40, -66); });
    P(col, poly([38, -72, 39, -82, 45, -72])); P('#1c1422', el(48, -60, 2.4, 3.2), { line: 0 }); P('#fff', el(48.7, -61.2, .9, .9), { line: 0 }); P(INK, el(58, -50, 1.1, 1.5), { line: 0 });
    line('#c8342e', 2.2, k => { k.moveTo(42, -70); k.quadraticCurveTo(46, -56, 52, -46); k.moveTo(47, -53); k.quadraticCurveTo(30, -44, 10, -44); });
    if (arm) { P(cel(arm, 20, -48, -6, -20), Q(-28, -44, -8, -50, 14, -46, 18, -34, 10, -22, -6, -16, -24, -21, -32, -32, -28, -44)); line('#f0c654', 1.6, k => { k.moveTo(-26, -24); k.quadraticCurveTo(-6, -19, 9, -25); }); P('#f0c654', el(35, -55, 3, 3)); }
    leg(-24, -25, 0, 0, 1); leg(14, -25, 3.3);
  }

  /* ---------- 머리 ---------- */
  const bangs = { // 이마선 (오른쪽→왼쪽)
    spiky: [24, -62, 19, -72, 17, -61, 11, -72, 7, -60, 1, -71, -4, -58, -9, -66, -14, -54],
    side: [24, -60, 21, -70, 12, -74, 8, -66, -1, -62, -8, -58, -13, -52],
    full: [23, -62, 20, -66, 16, -62, 11, -65, 7, -61, 2, -65, -3, -60, -8, -63, -13, -52],
    part: [24, -58, 22, -68, 14, -76, 8, -80, 6, -72, 0, -64, -8, -58, -13, -48],
    slick: [22, -72, 14, -77, 4, -76, -6, -70, -12, -60, -14, -52],
    curl: [23, -61, 18, -60, 15, -66, 10, -60, 6, -66, 0, -59, -5, -65, -10, -57, -14, -52]
  };
  function backHair(h, t) {
    if (!h) return; const col = h.c, sw = Math.sin(t * 2.2) * 2.2, g = cel(col, 0, -90, -20, -30), s = h.back;
    if (s === 'long') P(g, Q(12, -84, -26, -96, -29, -66, -34 + sw, -44, -31 + sw, -20, -24 + sw, -14, -18 + sw, -20, -12 + sw, -12, -6, -20, 6, -50, 12, -84));
    else if (s === 'wave') P(g, Q(12, -84, -26, -96, -30, -68, -26, -58, -33, -50 + sw, -28, -40, -36, -30 + sw, -28, -14, -18, -22, -12, -12, -5, -24, 6, -50, 12, -84));
    else if (s === 'pony') { P(g, Q(-14, -84, -40 + sw, -92, -41 + sw, -64, -44 + sw * 2, -42, -34 + sw * 2, -28, -33 + sw, -46, -25, -56, -18, -66, -12, -72)); P(h.tie || '#e8485a', el(-17, -80, 4.4, 5.4, .5)); }
    else if (s === 'twin') { for (const [x, d] of [[-21, -1], [21, 1]]) { P(g, Q(x, -80, x + d * 18 + sw, -80, x + d * 15 + sw, -54, x + d * 18 + sw * 1.6, -36, x + d * 6 + sw, -28, x + d * 4, -44, x - d * 3, -56, x - d * 4, -70, x, -80)); P(h.tie || '#e8485a', el(x, -78, 4.4, 4.4)); } }
    else if (s === 'bob') P(g, Q(12, -86, -26, -96, -28, -64, -31, -48, -22, -41, -8, -38, 4, -44, 10, -60, 12, -86));
    else if (s === 'braid') { for (let i = 0; i < 5; i++) P(cel(col, 0, -60 + i * 9, -28, -48 + i * 9), el(-22 - i * 1.4 + sw * i * .3, -58 + i * 9, 7 - i * .7, 6)); P(h.tie || '#e8485a', el(-29 + sw * 1.4, -15, 3.4, 3.4)); }
    else if (s === 'short') P(g, Q(8, -86, -24, -94, -26, -68, -30, -56, -23, -50, -20, -44, -14, -46, 0, -56, 8, -86));
  }
  function capHair(h) {
    const b = bangs[h.front] || bangs.spiky, g = cel(h.c, 10, -94, -20, -50);
    P(g, k => {
      k.moveTo(-14, -52); k.quadraticCurveTo(-26, -54, -25, -68); k.quadraticCurveTo(-24, -90, 1, -91);
      if (h.front === 'spiky') { k.lineTo(3, -96); k.lineTo(8, -90); k.lineTo(14, -93); k.lineTo(15, -87); }
      k.quadraticCurveTo(24, -86, 26, -70); k.lineTo(b[0], b[1]); for (let i = 2; i < b.length; i += 2) { const mx = (b[i - 2] + b[i]) / 2, my = (b[i - 1] + b[i + 1]) / 2; k.quadraticCurveTo(b[i - 2] + (b[i] - b[i - 2]) * .2, my, b[i], b[i + 1]); }
    });
    c.save(); c.globalAlpha = .5; line(lt(h.c, .55), 2.4, k => { k.moveTo(-14, -76); k.quadraticCurveTo(-4, -86, 12, -83); }); c.globalAlpha = .34; line(lt(h.c, .75), 1.2, k => { k.moveTo(-18, -70); k.quadraticCurveTo(-8, -81, 6, -79); }); line(dk(h.c, .45), 1.1, k => { k.moveTo(-20, -64); k.quadraticCurveTo(-19, -78, -8, -87); k.moveTo(-15, -60); k.quadraticCurveTo(-14, -74, -2, -88); k.moveTo(18, -72); k.quadraticCurveTo(17, -82, 9, -89); }); c.restore();
    if (h.streak) P(h.streak, Q(9, -89, 16, -80, 11, -70, 8, -78, 4, -88), { lw: 1 });
    if (h.front !== 'slick' && h.side !== 0) P(g, Q(-13, -62, -17, -50, -11, -40, -8, -48, -7, -60));
    if (h.bun) { P(g, el(h.bun === 2 ? -14 : -4, -94, 8, 7.4)); if (h.bun === 2) P(g, el(12, -94, 8, 7.4)); P(h.tie || '#e2b13c', el(h.bun === 2 ? -13 : -4, -88, 6, 2.4), { lw: 1.2 }); if (h.bun === 2) P(h.tie || '#e2b13c', el(11, -88, 6, 2.4), { lw: 1.2 }); }
    if (h.pin) { P(h.pin, el(-15, -78, 3, 3)); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; P(lt(h.pin, .4), el(-15 + Math.cos(a) * 4.6, -78 + Math.sin(a) * 4.6, 2.7, 2.7), { lw: .9 }); } P('#ffe27a', el(-15, -78, 2, 2), { lw: .8 }); }
  }
  function hat(L, t) {
    const H = L.hat; if (!H) return; const col = H.c || '#8b96a8', col2 = H.c2 || '#e2b13c', sw = Math.sin(t * 3) * 2;
    const S = {
      helm() {
        if (H.plume !== 0) P(cel(H.plume || '#d8332f', -4, -118, -22, -92), Q(0, -98, 4, -114, -10, -116, -26 + sw, -118, -34 + sw, -98, -22, -106, -12, -100, -8, -96, 0, -98));
        P(cel(col, 14, -100, -16, -66), Q(-26, -70, -27, -97, 1, -98, 28, -96, 27, -73, 16, -78, 3, -77, -10, -76, -14, -64, -15, -52, -21, -47, -29, -54, -26, -70));
        P(col2, Q(-27, -72, -10, -83, 4, -82, 20, -82, 28, -73, 27, -70, 27, -69, 18, -76, 3, -76, -12, -76, -26, -66)); P('#d23a35', el(13, -82, 3.4, 3.4), { lw: 1.2 }); P(col2, el(0, -98, 4, 3.4));
        line('#ffffff66', 1.8, k => { k.moveTo(-14, -84); k.quadraticCurveTo(-6, -92, 6, -92); }); if (L.orn) { line(col2, 1.5, k => { k.moveTo(1, -96); k.quadraticCurveTo(5, -90, 6, -83); k.moveTo(-9, -94); k.quadraticCurveTo(-13, -88, -13, -82); }); if (L.orn >= 2) { P(cel(col2, 14, -112, 6, -94), Q(9, -86, 6, -98, 12, -106, 13, -97, 19, -103, 20, -92, 17, -84), { lw: 1.2 }); P(L.gem || '#d23a35', el(13.5, -87, 2.4, 2.6), { lw: 1 }); } }
      },
      horn() { S.helm(); P('#f2e6c4', Q(16, -88, 28, -92, 26, -108, 36, -94, 26, -80)); P('#f2e6c4', Q(-16, -90, -30, -92, -28, -108, -38, -92, -24, -80)); },
      phoenix() { // 여포류 꿩깃 관
        for (const d of [0, 1]) { const f = k => { k.moveTo(-2 + d * 9, -94); k.bezierCurveTo(-8 + d * 8, -128, -40 + sw + d * 8, -132, -58 + sw * 2 + d * 10, -112 + d * 6); }; line(INK, 6.4, f); line('#d9573b', 4, f); c.save(); c.setLineDash([3, 6]); line('#ffe6a8', 2.4, f); c.restore(); }
        P(cel(col2, 14, -100, -10, -78), poly([-14, -80, -12, -96, -5, -88, 2, -102, 9, -88, 17, -95, 18, -78])); P('#d23a35', el(3, -87, 3.4, 3.8));
      },
      crown() { P(cel(col2, 14, -100, -10, -78), poly([-13, -82, -13, -95, -6, -89, 2, -100, 10, -89, 17, -94, 17, -80])); P('#d23a35', el(2, -87, 3, 3)); if (L.orn) { for (const [x, y] of [[-13, -96], [2, -101.6], [17, -95]]) P(L.gem || '#7ae0ff', el(x, y, 2.2, 2.2), { lw: 1 }); line(lt(col2, .6), 1, k => { k.moveTo(-11, -83.4); k.lineTo(15, -82); }); } },
      topknot() { P(cel(L.hair ? L.hair.c : '#2a2230', 0, -108, -10, -92), el(-4, -97, 8.5, 8)); P(cel(col2, 6, -100, -12, -86), k => k.roundRect(-13, -94, 18, 8, 3)); line(INK, 4, k => { k.moveTo(-19, -92); k.lineTo(12, -89); }); line('#fff2b8', 2, k => { k.moveTo(-19, -92); k.lineTo(12, -89); }); },
      band() { P(cel(col, 10, -86, -20, -68), Q(-26, -72, -10, -83, 4, -82, 20, -82, 27, -73, 27, -70, 26, -67, 18, -75, 3, -75, -12, -75, -26, -64)); P(col, Q(-24, -68, -36, -70 + sw, -42, -58 + sw * 2, -34, -62, -30, -56, -28, -62, -22, -64)); },
      turban() { P(cel(col, 12, -100, -18, -68), Q(-27, -68, -31, -96, -2, -99, 28, -99, 28, -72, 16, -79, 3, -77, -12, -76, -27, -62)); line(dk(col, .4), 1.6, k => { k.moveTo(-22, -84); k.quadraticCurveTo(0, -92, 24, -78); k.moveTo(-14, -94); k.quadraticCurveTo(6, -92, 26, -84); }); P(col, Q(-25, -72, -38, -74 + sw, -43, -58 + sw * 2, -33, -62, -25, -62)); },
      guan() { P(cel(col, 12, -120, -14, -80), Q(-19, -80, -20, -110, -10, -114, 4, -118, 17, -112, 20, -100, 21, -78, 4, -86, -19, -80)); line(col2, 2, k => { k.moveTo(-8, -84); k.lineTo(-7, -112); k.moveTo(3, -84); k.lineTo(3, -114); k.moveTo(13, -82); k.lineTo(12, -112); }); P(col2, Q(-20, -82, 2, -92, 22, -80, 22, -78, 21, -75, 2, -86, -20, -76)); P(col, Q(-19, -86, -34, -84 + sw, -36, -64 + sw, -28, -68, -22, -76)); },
      cap() { P(cel(col, 12, -100, -18, -70), Q(-26, -72, -28, -97, 0, -98, 27, -97, 26, -76, 10, -82, 0, -80, -12, -78, -26, -72)); P(dk(col, .25), Q(-24, -76, -40, -76, -42, -68, -32, -66, -20, -70)); P(col2, el(6, -88, 5, 5)); },
      phones() { line(INK, 8, k => k.ellipse(0, -66, 27, 27, 0, Math.PI * 1.02, Math.PI * 1.86)); line(col, 5, k => k.ellipse(0, -66, 27, 27, 0, Math.PI * 1.02, Math.PI * 1.86)); P(cel(col2, -12, -72, -26, -54), k => k.roundRect(-27, -70, 13, 18, 5)); },
      straw() { P(cel('#d9b25f', 20, -100, -20, -70), Q(-40, -72, -14, -90, 0, -106, 14, -90, 42, -72, 20, -66, 0, -68, -22, -66, -40, -72)); line('#a8803c', 1.2, k => { k.moveTo(-26, -76); k.quadraticCurveTo(0, -86, 28, -76); k.moveTo(-14, -88); k.quadraticCurveTo(0, -94, 14, -88); }); },
      hood() { P(cel(col, 12, -104, -20, -56), Q(-24, -44, -36, -78, -16, -96, 4, -110, 22, -92, 30, -82, 26, -68, 18, -84, 4, -83, -14, -80, -15, -44)); },
      ribbon() { P(cel(col, -4, -100, -20, -80), Q(-8, -90, -30, -108, -30, -86, -20, -78, -8, -88)); P(cel(col, 10, -100, -6, -80), Q(-8, -90, 8, -110, 12, -92, 4, -82, -8, -88)); P(lt(col, .3), el(-8, -89, 4, 4)); },
      demon() { for (const d of [-1, 1]) { const x = d < 0 ? -17 : 19; P(cel(col, x + 10, -120, x - 10, -80), k => { k.moveTo(x - 7, -80); k.bezierCurveTo(x + d * 14, -88, x + d * 26, -104, x + d * 12, -124); k.bezierCurveTo(x + d * 14, -108, x + d * 2, -98, x + 6 * -d, -88); }); line(col2, 1.6, k => { k.moveTo(x + d * 6, -90); k.lineTo(x + d * 11, -95); k.moveTo(x + d * 10, -98); k.lineTo(x + d * 16, -102); }); } if (H.gem) P(H.gem, Q(4, -92, -2, -84, 4, -76, 10, -84, 4, -92), { lw: 1.3 }); },
      dcrown() { S.demon(); P(cel(col2, 14, -100, -10, -78), poly([-15, -80, -18, -99, -8, -89, 2, -108, 11, -89, 21, -98, 19, -78])); P('#ff2a4a', el(3, -86, 3.6, 4)); },
      /* 조우관: 검은 고깔에 새 깃 두 개 */
      jou() { for (const d of [0, 1]) { const f = Q(-10 + d * 14, -92, -26 + d * 34 + sw, -112, -20 + d * 32 + sw, -134, -12 + d * 26 + sw, -126, -4 + d * 12, -108, -4 + d * 12, -92); P(cel(col2, 0, -132, 0, -92), f, { lw: 1.4 }); line(dk(col2, .3), 1, k => { k.moveTo(-7 + d * 14, -94); k.quadraticCurveTo(-18 + d * 32 + sw, -112, -17 + d * 30 + sw, -128); }); } P(cel(col, 12, -108, -14, -80), Q(-18, -80, -14, -98, -2, -108, 10, -106, 18, -96, 21, -78, 4, -86, -18, -80)); P(col2, Q(-19, -81, 2, -92, 22, -80, 22, -76, 2, -87, -19, -76), { lw: 1.3 }); line('#c8283a', 2, k => { k.moveTo(-17, -78); k.quadraticCurveTo(-24, -62, -20, -48); }); },
      /* 고구려 투구: 볼가리개와 뿔 장식, 말총 술 */
      gogu() { P(cel(H.plume || '#d8483a', 4, -126, -16, -100), Q(0, -100, 8, -116, 0, -128, -20 + sw, -128, -34 + sw, -106, -20, -112, -8, -106, 0, -100)); P(cel(col, 14, -102, -16, -66), Q(-26, -66, -28, -94, 0, -104, 29, -94, 28, -70, 18, -79, 3, -80, -12, -78, -15, -50, -22, -46, -29, -54, -26, -66)); for (const x of [-16, -4, 8, 18]) line(dk(col, .4), 1.2, k => { k.moveTo(x, -80); k.quadraticCurveTo(x * .6, -94, 1, -102); }); for (const d of [-1, 1]) P(cel(col2, 1 + d * 24, -116, 1, -92), k => { k.moveTo(1 + d * 5, -88); k.quadraticCurveTo(1 + d * 22, -94, 1 + d * 21, -114); k.quadraticCurveTo(1 + d * 11, -102, 1 + d * 2, -97); }, { lw: 1.4 }); P(col2, Q(-27, -73, -10, -84, 4, -84, 20, -83, 28, -74, 27, -68, 18, -77, 3, -78, -12, -77, -26, -66), { lw: 1.3 }); P('#d23a35', el(3, -89, 3.4, 3.4), { lw: 1.1 }); },
      /* 고구려 금동관: 불꽃 맞새김 */
      goguk() { for (const [x, h, w] of [[-13, 22, 6], [-4, 30, 7], [5, 36, 8], [14, 28, 7]]) P(cel(col2, x + 5, -86 - h, x - 5, -84), k => { k.moveTo(x - w * .7, -82); k.bezierCurveTo(x - w, -90, x - w * .2, -86 - h * .6, x + 1, -84 - h); k.bezierCurveTo(x + w * .3, -86 - h * .5, x + w, -92, x + w * .7, -82); }, { lw: 1.3 }); P(cel(col, 14, -92, -14, -78), Q(-20, -78, 2, -91, 23, -79, 23, -73, 2, -85, -20, -72)); for (const x of [-12, 3, 16]) P(x === 3 ? '#d23a35' : '#5ac8a0', el(x, -81 + Math.abs(x - 3) * .3, 2.6, 2.6), { lw: 1 }); line(col, 2, k => { k.moveTo(-18, -76); k.quadraticCurveTo(-25, -62, -21, -46); }); },
      /* 백제 금제 관식: 인동무늬 불꽃 두 갈래 */
      baekg() { P(cel('#1f1a26', 12, -112, -14, -80), Q(-18, -80, -16, -102, 0, -112, 16, -104, 21, -78, 4, -87, -18, -80)); for (const d of [-1, 1]) { P(cel(col2, 2 + d * 18, -130, 2, -92), k => { k.moveTo(2 + d * 4, -88); k.bezierCurveTo(2 + d * 24, -92, 2 + d * 26, -108, 2 + d * 12, -118); k.bezierCurveTo(2 + d * 18, -120, 2 + d * 20, -128, 2 + d * 12, -136 + sw); k.bezierCurveTo(2 + d * 4, -124, 2 + d * 6, -114, 2 + d * 3, -106); }, { lw: 1.3 }); line(dk(col2, .3), 1.1, k => { k.moveTo(2 + d * 6, -92); k.quadraticCurveTo(2 + d * 17, -104, 2 + d * 9, -124); }); P(col, el(2 + d * 15, -104, 2.6, 2.6), { lw: 1 }); } P(col, Q(-19, -81, 2, -92, 22, -80, 22, -75, 2, -86, -19, -75), { lw: 1.3 }); },
      /* 신라 금관: 나뭇가지 세움장식과 곡옥 */
      geum() { for (const x of [-12, 3, 17]) { const h = x === 3 ? 44 : 35; line(INK, 5.4, k => { k.moveTo(x, -80); k.lineTo(x, -80 - h); for (const y of [12, 23]) { k.moveTo(x - 7, -82 - h + y); k.lineTo(x - 7, -74 - h + y); k.lineTo(x + 7, -74 - h + y); k.lineTo(x + 7, -82 - h + y); } }); line(col, 3, k => { k.moveTo(x, -80); k.lineTo(x, -80 - h); for (const y of [12, 23]) { k.moveTo(x - 7, -82 - h + y); k.lineTo(x - 7, -74 - h + y); k.lineTo(x + 7, -74 - h + y); k.lineTo(x + 7, -82 - h + y); } }); for (const [a, b] of [[0, 0], [-7, 12], [7, 12], [0, 20]]) P(col2, el(x + a, -81 - h + b, 2.2, 2.6), { lw: .9 }); } P(cel(col, 14, -92, -14, -78), Q(-20, -78, 2, -91, 23, -79, 23, -72, 2, -84, -20, -71)); for (const x of [-10, 3, 15]) P(col2, el(x, -80 + Math.abs(x - 3) * .28, 2.2, 2.2), { lw: 1 }); for (const x of [-19, 22]) { line(col, 1.8, k => { k.moveTo(x, -75); k.lineTo(x + (x < 0 ? -2 : 1), -50 + sw); }); P(col2, el(x + (x < 0 ? -2 : 1), -48 + sw, 2.8, 4), { lw: 1 }); } },
      /* 꽃과 떨잠 */
      flower() { P(cel(L.hair ? L.hair.c : '#2a2230', 0, -112, -12, -92), el(-3, -98, 12, 9)); for (const [x, y, r] of [[-13, -90, 5], [9, -96, 4.4], [-3, -104, 4]]) { for (let i = 0; i < 5; i++) P(col2, el(x + Math.cos(i * 1.257) * r, y + Math.sin(i * 1.257) * r, r * .62, r * .62), { lw: .9 }); P(col, el(x, y, r * .5, r * .5), { lw: .8 }); } line(col, 1.6, k => { k.moveTo(-14, -86); k.lineTo(-19 + sw, -68); k.moveTo(-10, -86); k.lineTo(-13 + sw, -70); }); P(col2, el(-19 + sw, -66, 2, 3), { lw: .8 }); },
      ears() { P(cel(col, -8, -110, -22, -84), Q(-22, -82, -26, -106, -20, -110, -6, -102, -6, -90)); P(cel(col, 18, -110, 2, -84), Q(6, -90, 8, -106, 16, -110, 24, -100, 22, -82)); P('#ff9fb8', poly([-18, -88, -18, -102, -10, -92]), { line: 0 }); P('#ff9fb8', poly([11, -92, 15, -102, 19, -88]), { line: 0 }); }
    }; S[H.s] && S[H.s]();
  }
  function face(L, ex, t) {
    const sk = L.skin || '#ffdcbf', f = L.f, ec = L.eye || '#5a3520';
    P(cel(sk, 22, -96, -26, -36), k => { k.moveTo(-14, -72); k.bezierCurveTo(-14, -92, 25, -94, 25, -68); k.bezierCurveTo(L.fat ? 30 : 26, -56, L.fat ? 27 : 23, L.fat ? -44 : -49, 12, L.fat ? -39 : -43); k.bezierCurveTo(4, L.fat ? -39 : -41, -6, -44, -11, -51); k.bezierCurveTo(-14, -56, -14, -62, -14, -72); });
    P(cel(sk, -8, -66, -16, -52), el(-13, -59, 4, 5)); line(dk(sk, .35), 1, k => k.arc(-13, -59, 2, 1.8, 4.6));
    if (L.blush !== 0) { c.save(); c.globalAlpha = f ? .5 : .28; P('#ff7d7d', el(-1.5, -52, 4.6, 2.5), { line: 0 }); P('#ff7d7d', el(19.5, -52, 3.4, 2.4), { line: 0 }); c.restore(); }
    const blink = ex === 'close' || (ex !== 'shock' && (t * .37 + (L.seed || 0)) % 1 > .965);
    for (const [x, w] of [[3.4, 1], [17, .82]]) {
      const y = -59.5;
      if (ex === 'smile' || blink) line(INK, 2, k => { if (ex === 'smile') { k.moveTo(x - 4 * w, y + 1.5); k.quadraticCurveTo(x, y - 4.5, x + 4 * w, y + 1.5); } else { k.moveTo(x - 4 * w, y); k.quadraticCurveTo(x, y + 3, x + 4 * w, y); } });
      else {
        const h = ex === 'shock' ? 7.4 : ex === 'angry' ? 5 : f ? 6.8 : L.small ? 3.6 : 5.8, ww = (ex === 'shock' ? 4.6 : f ? 4.7 : 4.1) * w;
        c.save(); c.beginPath(); c.ellipse(x, y, ww, h, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip();
        const g = c.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, dk(ec, .65)); g.addColorStop(.5, ec); g.addColorStop(1, lt(ec, .45));
        const ir = ex === 'shock' ? .5 : .84; c.beginPath(); c.ellipse(x + .8 * w, y + .4, ww * ir, h * (ir + .06), 0, 0, TAU); c.fillStyle = g; c.fill();
        c.beginPath(); c.ellipse(x + .8 * w, y + .4, ww * .36, h * .42, 0, 0, TAU); c.fillStyle = dk(ec, .85); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + 2 * w, y - h * .42, 1.5 * w, 1.9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - 1.1 * w, y + h * .5, .8, .9, 0, 0, TAU); c.fill(); c.restore();
        line(INK, f ? 2.3 : 2, k => { k.moveTo(x - ww - (f ? 1.4 : .2), y - h * (f ? .32 : .45)); k.quadraticCurveTo(x - .4, y - h * 1.24, x + ww + .3, y - h * .4); });
        if (f) line(INK, 1.2, k => { k.moveTo(x - ww - 1, y - h * .4); k.lineTo(x - ww - 3, y - h * .8); });
      }
      const by = -70 - (f ? 1 : 0), s = x < 10 ? 1 : -1, d = ex === 'angry' ? 2.6 : ex === 'sad' ? -2.4 : ex === 'shock' ? -.6 : L.fierce ? 1.8 : 0, u = ex === 'shock' ? -3 : 0;
      line(L.brow || (L.hair ? dk(L.hair.c, .4) : INK), L.brw || (f ? 1.5 : 2.6), k => { k.moveTo(x - 4.4 * w, by + u - d * s * .7); k.quadraticCurveTo(x, by + u - 1.7, x + 4.2 * w, by + u + d * s * .7); });
    }
    line(dk(sk, .35), 1, k => { k.moveTo(12, -54); k.lineTo(13.2, -53.2); });
    const mx = 11, my = L.beard ? -48.6 : -48;
    if (ex === 'smile' || ex === 'smug') { if (ex === 'smile') { P('#a8322f', Q(mx - 4, my - 1, mx, my - 1.6, mx + 4, my - 1, mx + 2, my + 5, mx, my + 4.6, mx - 3, my + 4, mx - 4, my - 1), { lw: 1.3 }); } else line(INK, 1.5, k => { k.moveTo(mx - 3, my); k.quadraticCurveTo(mx + 1, my + 2, mx + 4.4, my - 2); }); }
    else if (ex === 'angry') P('#8e2424', k => k.roundRect(mx - 4, my - 1.4, 8, 4.2, 1.6), { lw: 1.3 });
    else if (ex === 'shock') P('#8e2424', el(mx, my + .8, 2.4, 3.4), { lw: 1.2 });
    else if (ex === 'sad') line(INK, 1.4, k => { k.moveTo(mx - 3, my + 1.4); k.quadraticCurveTo(mx, my - 1.4, mx + 3, my + 1.4); });
    else line(INK, 1.4, k => { k.moveTo(mx - 2.6, my - .4); k.quadraticCurveTo(mx, my + 1.4, mx + 2.8, my - .6); });
    if (L.lip) P(L.lip, el(mx, my + .4, 2.2, 1.2), { line: 0 });
    if (L.mark) P(L.mark, Q(10.5, -76, 7.4, -72, 10.5, -68, 13.6, -72, 10.5, -76), { line: 0 });
    if (L.scar) line('#b5473c', 1.4, k => { k.moveTo(-2, -66); k.lineTo(4, -50); });
    if (L.glass) { for (const [x, w] of [[3.4, 7], [18, 5.6]]) { c.save(); c.globalAlpha = .25; P('#bfe8ff', el(x, -59, w, 6.4), { line: 0 }); c.restore(); line(L.glass, 1.7, k => k.ellipse(x, -59, w, 6.6, 0, 0, TAU)); } line(L.glass, 1.7, k => { k.moveTo(10.2, -60); k.lineTo(12.6, -60); k.moveTo(-3.6, -60); k.lineTo(-12, -61); }); }
    if (L.patch) { P('#1f1a26', el(3.4, -59, 6, 6.4)); line('#1f1a26', 2, k => { k.moveTo(-14, -66); k.lineTo(22, -76); }); }
    if (L.ear) { P(L.ear, el(-13.4, -52.6, 1.8, 2.8), { lw: .9 }); }
    if (L.freck) for (const [x, y] of [[-2, -54], [1, -52], [20, -54]]) P('#c07a50', el(x, y, .8, .8), { line: 0 });
  }
  function beard(L) {
    const b = L.beard; if (!b) return; const col = L.beardC || (L.hair ? L.hair.c : '#2a2230');
    if (b === 'long') { P(cel(col, 14, -50, -4, -14), Q(-3, -47, 6, -44, 11, -45, 17, -44, 23, -50, 24, -34, 15, -22, 12, -10, 10, -6, 6, -16, 3, -24, -3, -34, -3, -47)); line(dk(col, .5), 1, k => { k.moveTo(8, -40); k.lineTo(9, -14); k.moveTo(15, -40); k.lineTo(12, -18); }); }
    else if (b === 'bushy') P(cel(col, 14, -56, -10, -34), k => { const p = [-12, -58, -14, -48, -9, -46, -10, -39, -3, -40, 0, -33, 6, -37, 11, -31, 15, -37, 21, -35, 21, -42, 26, -46, 24, -54, 17, -45.6, 11, -45, 4, -45.6, -3, -49]; poly(p)(k); });
    else if (b === 'goat') P(cel(col, 14, -46, 6, -30), Q(7, -45, 11, -43, 16, -45, 16, -34, 11, -27, 7, -34, 7, -45));
    if (b !== 'bushy') line(col, 2.4, k => { k.moveTo(3, -48); k.quadraticCurveTo(8, -52.5, 11, -51); k.quadraticCurveTo(15, -52.5, 20, -48); });
    if (b === 'bushy') line(INK, 1.5, k => { k.moveTo(7, -46); k.quadraticCurveTo(11, -44.6, 15, -46.4); });
  }

  /* ---------- 몸통 ---------- */
  function torso(L) {
    const a = L.arm || {}, c1 = a.c || '#5a6b8c', c2 = a.c2 || '#e2b13c', w = L.fat ? 9 : L.f ? -1.6 : 0, s = a.s || 'lam';
    const body = k => { k.moveTo(-11 - w, -44); k.quadraticCurveTo(0, -48, 11 + w, -44); k.quadraticCurveTo(14 + w * 1.6, -32, 12 + w, -20); k.lineTo(-13 - w, -20); k.quadraticCurveTo(-14 - w * 1.6, -32, -11 - w, -44); };
    if (s === 'robe' || s === 'dress') {
      const u = UP, sv = SW; P(cel(c1, 14, -30, -16, -4 + u), Q(-12 - w, -24, -18 - w, -10, -20 - w - sv, -2 + u, 0, 3 + u, 19 + w - sv, -2 + u, 17 + w, -12, 12 + w, -24)); { c.save(); c.globalAlpha = .4; line(dk(c1, .55), 1.3, k => { for (const [a, b] of [[-7, -11], [-1, -2], [10, 13]]) { k.moveTo(a, -19); k.quadraticCurveTo((a + b) / 2, -8, b - sv, u - 2); } }); c.restore(); } if (s === 'dress') { P(lt(c1, .35), Q(-20 - w - sv, -4 + u, 0, 4 + u, 19 + w - sv, -4 + u, 19 + w - sv, -1 + u, 20 + w - sv, u, 0, 5 + u, -21 - w - sv, u), { lw: 1.2 }); P(c2, Q(-2, -22, 2, -10, 0, -2, 6, -2, 8, -3, 8, -12, 6, -22), { lw: 1.2 }); } else line(c2, 1.8, k => { k.moveTo(4, -22); k.lineTo(6, 0); });
      P(cel(c1, 12, -46, -12, -22), body); P(a.c3 || '#fff', Q(-1, -46, 4, -38, 7, -32, 10, -38, 11, -45, 6, -47, -1, -46), { lw: 1.2 }); line(c2, 2.6, k => { k.moveTo(-3, -46); k.quadraticCurveTo(2, -38, 8, -30); k.moveTo(12, -44); k.quadraticCurveTo(10, -36, 6, -31); });
      P(c2, k => k.roundRect(-13 - w, -26, 26 + w * 2, 5.4, 2)); P(lt(c2, .5), el(7, -23.4, 2.6, 2.8), { lw: 1 });
    } else if (s === 'hoodie') {
      P(cel(a.c3 || '#2c3350', 12, -24, -12, -12), k => k.roundRect(-12 - w, -24, 25 + w * 2, 10, 4)); P(cel(c1, 12, -46, -12, -20), body); P(dk(c1, .2), Q(-10, -46, 0, -37, 13, -45, 14, -40, 4, -35, -8, -36, -10, -46), { lw: 1.3 }); line('#fff', 1.2, k => { k.moveTo(4, -39); k.lineTo(4, -32); k.moveTo(8, -39); k.lineTo(8.6, -33); }); P(c2, k => k.roundRect(-5, -30, 14, 8, 3), { lw: 1.1 });
    } else { // 갑옷
      const sv = SW; P(cel(a.c3 || dk(c1, .35), 14, -24, -14, -6), Q(-13 - w, -24, -18 - w, -12, -17 - w - sv, -8, 0, -4, 16 + w - sv, -8, 17 + w, -14, 12 + w, -24)); line(c2, 1.6, k => { k.moveTo(-16 - w - sv, -10); k.quadraticCurveTo(0, -6, 15.4 + w - sv, -10); }); if (UP) for (const [x, q] of [[-8.5 - w * .6, .06], [8.5 + w * .6, -.06], [.4, 0]]) { c.save(); c.translate(x, -20); c.rotate(q + sv * .02); P(cel(dk(c1, .12), 6, 0, -6, 15), Q(-5.4, 0, -6.4, 8, -5.6, 14.4, 0, 16.4, 5.6, 14.4, 6.4, 8, 5.4, 0), { lw: 1.3 }); line(c2, 1.2, k => { k.moveTo(-5.2, 12.4); k.quadraticCurveTo(0, 14.2, 5.2, 12.4); }); c.save(); c.globalAlpha = .45; line(dk(c1, .6), .9, k => { k.moveTo(-5.6, 5); k.lineTo(5.6, 5); k.moveTo(-5.8, 9); k.lineTo(5.8, 9); }); c.restore(); c.restore(); }
      c.save(); c.globalAlpha = .5; line(dk(c1, .6), 1, k => { for (let i = -2; i < 3; i++) { k.moveTo(i * 6, -21); k.lineTo(i * 7, -8); } }); c.restore();
      P(cel(c1, 13, -46, -12, -20), body);
      c.save(); c.beginPath(); body(c); c.clip();
      if (s === 'lam') { line(dk(c1, .45), 1, k => { for (let y = -42; y < -20; y += 5) for (let x = -18; x < 18; x += 6) { const o = ((y + 42) / 5 % 2) * 3; k.moveTo(x + o, y); k.quadraticCurveTo(x + 3 + o, y + 4.6, x + 6 + o, y); } }); }
      else { P(lt(c1, .22), Q(1, -44, 14, -44, 13, -34, 8, -28, 1, -31, 1, -44), { lw: 1.2 }); P(lt(c1, .12), Q(-1, -44, -14, -44, -12, -34, -8, -28, -1, -31, -1, -44), { lw: 1.2 }); }
      c.restore(); if (s === 'plate') { P(c2, el(4, -38, 3.6, 3.6), { lw: 1.2 }); }
      P(cel('#6a3a2a', 10, -26, -10, -20), k => k.roundRect(-13.6 - w, -25, 27 + w * 2, 5.6, 2)); P(c2, k => k.roundRect(1, -26, 8, 7.4, 2), { lw: 1.2 });
      if (L.scarf) P(cel(L.scarf, 8, -50, -10, -38), Q(-12, -46, 0, -52, 13, -46, 14, -41, 10, -39, 0, -42, -10, -39, -14, -41, -12, -46));
    }
  }
  const pad = (x, y, L) => { const a = L.arm || {}; if (a.pad === 0 || ['robe', 'dress', 'hoodie'].includes(a.s)) return; const col = a.p || a.c || '#5a6b8c'; P(cel(col, x + 6, y - 7, x - 6, y + 6), Q(x - 8, y + 3, x - 9, y - 8, x, y - 8, x + 9, y - 8, x + 8, y + 3, x, y + 8, x - 8, y + 3)); line(a.c2 || '#e2b13c', 1.6, k => { k.moveTo(x - 7, y + 2.6); k.quadraticCurveTo(x, y + 6.6, x + 7, y + 2.6); }); const o = L.orn || 0, g = a.c2 || '#e2b13c'; if (!o) return;
    /* 장식 단계: 겹어깨 → 금장식 → 뿔 달린 어깨 */
    const d = x < 0 ? -1 : 1; if (o >= 3) P(cel(g, x + 6, y - 18, x - 6, y - 4), k => { k.moveTo(x - 4 * d, y - 7); k.quadraticCurveTo(x + 4 * d, y - 13, x + 11 * d, y - 17); k.quadraticCurveTo(x + 9 * d, y - 9, x + 7 * d, y - 3); }, { lw: 1.2 });
    P(cel(lt(col, .16), x + 6, y - 8, x - 6, y + 2), Q(x - 6.6, y - 1.6, x - 7, y - 9.6, x, y - 9.6, x + 7, y - 9.6, x + 6.6, y - 1.6, x, y + 1.8, x - 6.6, y - 1.6), { lw: 1.2 }); line(g, 1.3, k => { k.moveTo(x - 5.6, y - 1.8); k.quadraticCurveTo(x, y + 1, x + 5.6, y - 1.8); });
    P(o >= 2 ? L.gem || '#e8404a' : g, el(x, y - 4.8, 2, 2), { lw: .9 }); if (o >= 2) { c.fillStyle = '#ffffffcc'; c.beginPath(); c.arc(x - .6, y - 5.5, .6, 0, TAU); c.fill(); } };
  /* 가슴의 문장 */
  const EMB = {
    leaf: (x, y) => { for (const r of [-.9, 0, .9]) { c.save(); c.translate(x, y + 2); c.rotate(r); c.beginPath(); c.ellipse(0, -3, 1.2, 2.8, 0, 0, TAU); c.fill(); c.restore(); } },
    claw: (x, y) => { for (const r of [-2, 0, 2]) { c.beginPath(); c.moveTo(x + r - .8, y - 3); c.lineTo(x + r + 1, y - 2.4); c.lineTo(x + r - .4, y + 3.2); c.fill(); } },
    wave: (x, y) => { for (const r of [-1.6, 1]) { c.beginPath(); c.moveTo(x - 3.4, y + r); c.quadraticCurveTo(x - 1.7, y + r - 2.4, x, y + r); c.quadraticCurveTo(x + 1.7, y + r + 2.4, x + 3.4, y + r); c.lineWidth = 1.2; c.strokeStyle = c.fillStyle; c.stroke(); } },
    sun: (x, y) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(x + Math.cos(a - .24) * 2, y + Math.sin(a - .24) * 2); c.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); c.lineTo(x + Math.cos(a + .24) * 2, y + Math.sin(a + .24) * 2); c.fill(); } c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); },
    lotus: (x, y) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; c.beginPath(); c.ellipse(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.7, 1.2, a, 0, TAU); c.fill(); } },
    star: (x, y) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 1.6 : 3.9; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); },
    gem: (x, y) => { c.beginPath(); c.moveTo(x, y - 3.6); c.lineTo(x + 2.8, y); c.lineTo(x, y + 3.6); c.lineTo(x - 2.8, y); c.fill(); },
    cloud: (x, y) => { for (const [a, b, r] of [[-1.8, .6, 1.7], [1.8, .6, 1.7], [0, -.9, 2.1]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, TAU); c.fill(); } },
    taeguk: (x, y) => { for (const [col, a] of [['#d8343c', Math.PI], ['#2a56b8', 0]]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 3.2, a, a + Math.PI); c.fill(); } c.fillStyle = '#d8343c'; c.beginPath(); c.arc(x - 1.6, y, 1.6, 0, TAU); c.fill(); c.fillStyle = '#2a56b8'; c.beginPath(); c.arc(x + 1.6, y, 1.6, 0, TAU); c.fill(); }
  };
  /* 몸통 위 장식: 허리 갑옷판, 허리끈 자락, 문장, 털 깃, 옷자락 무늬 */
  function finery(L, t) {
    const o = L.orn || 0, a = L.arm || {}, g = a.c2 || '#e2b13c', c1 = a.c || '#5a6b8c', w = L.fat ? 9 : L.f ? -1.6 : 0, cloth = ['robe', 'dress'].includes(a.s), sw = Math.sin((t || 0) * 2.6) * 1.4;
    if (cloth && o) { /* 옷자락 금무늬 */ line(g, 1.5, k => { k.moveTo(-18.6 - w, -6); k.quadraticCurveTo(0, -.6, 18 + w, -6); }); c.fillStyle = g; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * (7 + w * .3), -7.6 + (2 - Math.abs(i)) * 1.5, 1.25, 0, TAU); c.fill(); } if (o >= 2) line(lt(g, .45), .9, k => { k.moveTo(-17.6 - w, -11); k.quadraticCurveTo(0, -6, 17 + w, -11); }); }
    if (!cloth && a.s !== 'hoodie' && o) for (const [x, q] of [[-10 - w * .8, .16], [0, 0], [10 + w * .8, -.16]]) { c.save(); c.translate(x, -20); c.rotate(q); P(cel(lt(c1, .1), 5, 0, -5, 12), k => { k.moveTo(-4.8, 0); k.lineTo(4.8, 0); k.lineTo(5.2, 9); k.lineTo(0, 13); k.lineTo(-5.2, 9); }, { lw: 1.2 }); line(g, 1.2, k => { k.moveTo(-4.2, 8); k.lineTo(0, 11); k.lineTo(4.2, 8); }); if (o >= 2) { c.fillStyle = g; c.beginPath(); c.arc(0, 4.6, 1.3, 0, TAU); c.fill(); } c.restore(); }
    if (L.sash) { P(cel(L.sash, -4, -22, -14, -2), Q(-8 - w * .5, -23, -13 - w * .5 + sw, -14, -12 - w * .5 + sw * 1.6, -4, -9 + sw, -6, -6 + sw * 1.6, -3, -6, -14, -4 - w * .5, -23), { lw: 1.2 }); line(lt(L.sash, .5), 1, k => { k.moveTo(-11.4 - w * .5 + sw * 1.5, -7); k.lineTo(-6.6 + sw * 1.5, -6); }); P(L.sash, el(-6 - w * .5, -23, 3.2, 2.7), { lw: 1.1 }); }
    if (o >= 2 && !cloth && a.s !== 'hoodie') { c.save(); c.globalAlpha = .75; line(g, 1.1, k => { k.moveTo(-9 - w, -43); k.quadraticCurveTo(-4, -34, 1, -31); k.moveTo(14 + w, -42); k.quadraticCurveTo(11, -34, 6, -31); }); c.restore(); }
    if (L.emb && EMB[L.emb] && a.s !== 'hoodie') { const x = cloth ? -7 : 4, y = cloth ? -33.5 : -37.6; P(o >= 2 ? g : dk(c1, .32), el(x, y, 5, 5), { lw: 1.1 }); c.fillStyle = o >= 2 ? dk(c1, .5) : lt(g, .35); EMB[L.emb](x, y); }
    if (L.fur) { const f = [[-12 - w, -43], [-8 - w * .6, -46], [-3, -47.6], [3, -47], [9, -46], [14 + w * .8, -43]]; c.fillStyle = INK; for (const [x, y] of f) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); } c.fillStyle = L.fur; for (const [x, y] of f) { c.beginPath(); c.arc(x, y, 3.9, 0, TAU); c.fill(); } c.fillStyle = lt(L.fur, .6); for (const [x, y] of f) { c.beginPath(); c.arc(x + .8, y - 1.3, 1.7, 0, TAU); c.fill(); } }
  }
  function arm(L, x, y, a, len, back) { // a: 0=아래
    const A = L.arm || {}, rb = ['robe', 'dress'].includes(A.s), col = A.sl || (rb || A.s === 'hoodie' ? A.c : dk(A.c || '#5a6b8c', .15)), sk = L.skin || '#ffdcbf';
    c.save(); c.translate(x, y); c.rotate(a); if (back) c.filter = 'none';
const cl = back ? dk(col, .25) : col, ex = UP ? -4.4 : -.6, ey = len * .52;
    if (rb) P(cel(cl, 5, 0, -5, 12), Q(-4.8, -1, -8.6 + ex * .5, ey, -8, len - 1, 0, len + 3, 8, len - 1, 6 + ex * .5, ey, 4.8, -1));
    else { /* 위팔과 아래팔이 팔꿈치에서 굽는다 */ const pth = k => { k.moveTo(0, 1); k.quadraticCurveTo(ex * 1.5, ey, 0, len - 1.4); }; line(INK, 10.2, pth); line(cl, 7.2, pth); c.save(); c.globalAlpha = .55; c.translate(1.6, 0); line(lt(cl, .28), 1.7, k => { k.moveTo(0, 1); k.quadraticCurveTo(ex * 1.5, ey, 0, len - 4); }); c.translate(-3.6, 0); line(dk(cl, .4), 1.6, k => { k.moveTo(0, 2); k.quadraticCurveTo(ex * 1.5, ey, 0, len - 4); }); c.restore(); if (A.s !== 'hoodie') P(cel(A.c2 || '#e2b13c', 5, len - 7, -5, len), k => k.roundRect(-4.8, len - 7, 9.6, 5.6, 2), { lw: 1.2 }); }
    P(sk, el(0, len + 1.6, 4, 4)); c.restore(); return [x - Math.sin(a) * (len + 1), y + Math.cos(a) * (len + 1)];
  }
  function leg(L, x, a, back, kn = 0) {
    const A = L.arm || {}, col = L.pants || dk(A.c || '#445', .45), bt = L.boot || '#3a2c38'; c.save();
    if (!UP) { c.translate(x, -19); c.rotate(a); P(back ? dk(col, .3) : col, k => k.roundRect(-4.6, -3, 9.2, 15, 4)); P(cel(bt, 6, 8, -5, 19), Q(-5, 8, 0, 6.5, 5, 8, 5, 13, 9.4, 15, 10, 19, 8, 19, 0, 20, -5, 19, -6, 13, -5, 8)); c.restore(); return; }
    /* 허벅지 → 무릎 → 정강이와 장화 */ const f = back ? dk(col, .3) : col, b = back ? dk(bt, .25) : bt, T1 = 7 + UP * .72, T2 = 19 + UP - T1; c.translate(x, -19 - UP); c.rotate(a); c.save(); c.translate(0, T1); c.rotate(kn); P(f, k => k.roundRect(-4.2, -4, 8.4, T2 - 3, 4)); P(cel(b, 6, 2, -5, T2), Q(-4.9, 1.5, 0, 0, 5, 1.5, 4.6, T2 - 7, 9, T2 - 5, 10.4, T2 - 1.6, 9.4, T2, 1, T2 + .8, -4.8, T2, -5.4, T2 - 7, -4.9, 1.5)); line(dk(b, .5), 1.1, k => { k.moveTo(-4.6, 4.4); k.quadraticCurveTo(0, 3.2, 4.8, 4.4); }); c.restore(); P(cel(f, 5, -4, -5, T1), k => k.roundRect(-5, -4, 10, T1 + 6, 4.8)); if (L.orn) { line(A.c2 || '#e2b13c', 1.5, k => { k.moveTo(-4.6, T1 + 5); k.quadraticCurveTo(0, T1 + 3.6, 4.6, T1 + 5); }); } if (A.s === 'plate' || A.s === 'lam') P(cel(A.c2 || '#cdb46a', 4, T1 - 4, -4, T1 + 4), el(1, T1 + .5, 3.6, 3.9), { lw: 1.1 }); c.restore();
  }
  const lum = h => (parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5, 7), 16) * .11) / 255;
  function wings(L, t) { if (!L.wing) return; const f = Math.sin(t * 3) * .08; for (const d of [1, -1]) { c.save(); c.translate(-4, -38); c.rotate(-.1 + f * d); c.scale(d * (d < 0 ? 1 : .8), 1); if (lum(L.wing) > .52) { for (const [r, n, q] of [[0, 6, 1], [.16, 5, .7], [.3, 4, .45]]) for (let i = 0; i < n; i++) { const a = -1.12 + i * .29 + r, z = (62 - i * 6) * q; c.save(); c.translate(3, 0); c.rotate(a); P(r ? lt(L.wing, r) : L.wing, k => { k.moveTo(0, -4); k.quadraticCurveTo(z * .6, -9, z, 0); k.quadraticCurveTo(z * .6, 7, 0, 4); }, 1.3); c.restore(); } c.restore(); continue; } P(cel(L.wing, 40, -50, 0, 10), k => { k.moveTo(2, 2); k.quadraticCurveTo(18, -40, 52, -46); k.quadraticCurveTo(46, -30, 56, -14); k.quadraticCurveTo(42, -16, 40, 4); k.quadraticCurveTo(28, -6, 20, 14); k.quadraticCurveTo(12, 6, 2, 8); }); line(dk(L.wing, .4), 1.4, k => { k.moveTo(6, 0); k.lineTo(52, -46); k.moveTo(8, 0); k.lineTo(55, -15); k.moveTo(8, 2); k.lineTo(40, 3); }); c.restore(); } }
  function cape(L, t, run) { wings(L, t); if (!L.cape) return; const s = Math.sin(t * 4) * 3, r = run ? 16 : 0; P(cel(L.cape, 0, -46, -26, -6), Q(-6, -46, -18 - r * .6, -34, -22 - r + s, -10 - r * .6, -14 - r + s, -4 - r * .5, -6 - r * .4, -5, 4, -20, 6, -46)); line(lt(L.cape, .3), 1.4, k => { k.moveTo(-10, -40); k.quadraticCurveTo(-16 - r * .5, -24, -16 - r + s, -9 - r * .4); }); if (L.orn) { const g = (L.arm || {}).c2 || '#e2b13c'; line(g, L.orn >= 2 ? 2.2 : 1.5, k => { k.moveTo(-20.6 - r + s, -12 - r * .6); k.quadraticCurveTo(-13 - r + s, -6.4 - r * .5, -7 - r * .4, -7); }); if (L.orn >= 2) { line(g, 1.1, k => { k.moveTo(-7, -45); k.quadraticCurveTo(-17 - r * .6, -34, -20.6 - r + s, -13 - r * .6); }); c.fillStyle = g; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-17.4 - r * .9 + s + i * 4, -14 - r * .5 + i * 1.6, 1.1, 0, TAU); c.fill(); } } } }

  /* ---------- 조립 ---------- */
  const WLEN = { sword: 47, dual: 47, hero: 57, hwando: 57, spear: 65, snake: 74, glaive: 68, halberd: 70, axe: 44, hammer: 44, dagger: 26, pan: 38, staff: 52 }, POLE = new Set(['spear', 'snake', 'glaive', 'halberd', 'staff', 'axe', 'hammer']), STAB = new Set(['spear', 'snake', 'staff']);
  /* 휘두르기의 한순간: 몸을 틀어 힘을 모으고(예비) → 한 발 내디디며 터뜨리고 → 끝까지 따라간 뒤 자세를 되찾는다 */
  /* v 휘두르는 결: 0 내려베기 · 1 올려베기 · 2 크게 디디며 가로베기 · 3 한 바퀴 돌아 내려치기. 창과 지팡이는 0·2 에서 찌른다 */
  function swingAt(p, w, v = 0) {
    if (v === 1) { const k = p < .4 ? ease(p / .4) : 1, s = p < .4 ? 0 : p < .57 ? ease((p - .4) / .17) : 1, f = p < .57 ? 0 : p < .74 ? easeOut((p - .57) / .17) : 1, r = p > .76 ? ease((p - .76) / .24) : 0, u = 1 - r; return { aF: lerp(lerp(lerp(.2, .95, k), -2.55, s) - f * .25, .7, r), wr: lerp(lerp(lerp(-.6, -2.35, k), -5.85, s) - f * .35, -6.88, r), lean: lerp(.24 * k, -.16 - f * .04, s) * u, dx: lerp(-5 * k, 11, s) * u, lF: lerp(-.16, -.7 * s - .1 * k, u), lB: lerp(.2, .62 * s + .1 * k, u), kF: lerp(.2, .75 * k - .4 * s, u), kB: lerp(.25, .6 * k - .35 * s, u), aB: lerp(.5, .9 * k + .5 * s, u) }; }
    if (v === 2 && !STAB.has(w)) { const k = p < .44 ? ease(p / .44) : 1, s = p < .44 ? 0 : p < .6 ? ease((p - .44) / .16) : 1, f = p < .6 ? 0 : p < .76 ? easeOut((p - .6) / .16) : 1, r = p > .78 ? ease((p - .78) / .22) : 0, u = 1 - r; return { aF: lerp(lerp(lerp(.2, -2.15, k), -1.25, s) + f * .15, .7, r), wr: lerp(lerp(lerp(-.4, -1.75, k), 1.7, s) + f * .3, -.5, r), lean: lerp(-.24 * k, .34 + f * .04, s) * u, dx: lerp(-9 * k, 18, s) * u, lF: lerp(-.16, -.86 * s + .16 * k, u), lB: lerp(.2, .82 * s - .18 * k, u), kF: lerp(.2, .2 + .7 * s, u), kB: lerp(.25, .6 * k - .5 * s, u), aB: lerp(.5, -.8 * k + 1.9 * s, u) }; }
    if (STAB.has(w) && v !== 3) { const k = p < .4 ? -ease(p / .4) : p < .56 ? lerp(-1, 1.12, ease((p - .4) / .16)) : p < .7 ? lerp(1.12, 1, (p - .56) / .14) : lerp(1, 0, ease((p - .7) / .3)); return { lean: .17 * k, dx: k * 9, aF: -1.35 + k * -.16, wr: 1.5, lF: k > 0 ? -.55 * k : .18 * k, lB: k > 0 ? .55 * k : -.2 * k, kF: k > 0 ? .5 * k : .3, kB: k > 0 ? .1 : .45, aB: .6 + k * .5 }; }
    const k = p < .42 ? ease(p / .42) : 1, s = p < .42 ? 0 : p < .58 ? ease((p - .42) / .16) : 1, f = p < .58 ? 0 : p < .74 ? easeOut((p - .58) / .16) : 1, r = p > .76 ? ease((p - .76) / .24) : 0, u = 1 - r;
    return { aF: lerp(lerp(lerp(.2, -3.15, k), -.72, s) + f * .3, .7, r), wr: lerp(lerp(lerp(-.4, -.55, k), 1.8, s) + f * .42, -.5, r), lean: lerp(-.17 * k, .26 + f * .05, s) * u, dx: lerp(-4 * k, 10, s) * u, lF: lerp(-.16, -.62 * s + .1 * k, u), lB: lerp(.2, .6 * s - .12 * k, u), kF: lerp(.2, .22 + .45 * s, u), kB: lerp(.25, .42 * k - .3 * s, u), aB: lerp(.5, -.5 * k + 1.5 * s, u) };
  }
  /* 무기가 지나간 자리에 남는 빛 */
  function smear(w, p, col, v = 0, ws = 1, w_len = 0) {
    const len = (w_len || WLEN[w]) * ws; if (!len || p < .45 || p > .8) return; const fade = p < .6 ? 1 : clamp((.8 - p) / .2, 0, 1); c.save(); c.globalCompositeOperation = 'lighter';
    if (STAB.has(w) && v !== 1 && v !== 3) { const y = -40 + Math.cos(-1.5) * 15, x1 = 14 + len; const g = c.createLinearGradient(x1 - 74, 0, x1, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${.75 * fade})`); c.fillStyle = g; c.beginPath(); c.moveTo(x1 - 74, y - 1); c.lineTo(x1 - 16, y - 5.5); c.lineTo(x1 + 6, y); c.lineTo(x1 - 16, y + 5.5); c.closePath(); c.fill(); }
    else { const N = 26, a0 = Math.max(.42, p - .13), O = []; for (let i = 0; i <= N; i++) { const q = swingAt(lerp(a0, Math.min(p, .66), i / N), w, v), hx = -9 - Math.sin(q.aF) * 15, hy = -40 + Math.cos(q.aF) * 15; O.push([hx, hy, Math.sin(q.wr) * len, -Math.cos(q.wr) * len]); }
      /* 겹친 띠 셋: 넓고 옅은 바람, 색 띠, 날 끝의 흰 선 */ for (const [r0, r1, col_, al] of [[.58, 1.03, col, .2], [.78, 1.05, col, .32], [.93, 1.06, '#ffffff', .8]]) { c.fillStyle = col_; for (let k = 0; k < 4; k++) { const n0 = Math.floor(N * k / 5); c.globalAlpha = al * fade * .42; c.beginPath(); for (let i = n0; i <= N; i++) { const [x, y, u, v] = O[i]; i > n0 ? c.lineTo(x + u * r1, y + v * r1) : c.moveTo(x + u * r1, y + v * r1); } for (let i = N; i >= n0; i--) { const [x, y, u, v] = O[i], r = lerp(r1, r0, (i - n0) / (N - n0)); c.lineTo(x + u * r, y + v * r); } c.closePath(); c.fill(); } } }
    c.restore();
  }
  function draw(ctx, L, pose = {}) {
    c = ctx; if (L.beast) { LW = pose.lw || 1.7; Beast.draw(ctx, L, pose); return; } const act = pose.act || 'idle', t = pose.t || 0, p = pose.p || 0, w = L.wp || 'sword', M = L.mount && !pose.foot; LW = pose.lw || 1.5; const sv_ = pose.v || 0, ws = pose.sd || L.troop ? 1 : L.ws || 1.2; UP = pose.sd ? 0 : M ? 3 : L.troop ? 11 : 9; SW = 0; let ex = pose.ex || L.ex || '';
    let bob = 0, lean = 0, aF = -.5, aB = .5, wr = .35, lF = -.1, lB = .1, kF = .1, kB = .12, dx = 0, dy = 0, draw_ = 0, rot = 0, tilt = 0; const pole_ = POLE.has(w);
    if (act === 'idle') { const b = Math.sin(t * 3); bob = b; SW = Math.sin(t * 3 - .8) * .8; aF = (pole_ ? .95 : .7) + b * .05; wr = pole_ ? -.3 : -.62; lF = -.17; lB = .2; kF = .16 + b * .03; kB = .2 + b * .03; aB = .5 + b * .05; if (w === 'bow') { aF = .8; wr = -.15; } if (w === 'fan') { aF = -1; wr = 1.05; } if (w === 'ribbon' || w === 'book') { aF = -1.15; wr = 1; } if (w === 'pan' || w === 'dagger') wr = -.5; if (pose.guard) { const e = Math.sin(t * 3 - .9); aF = -.95 + b * .1; wr = (STAB.has(w) ? 1.15 : pole_ ? 1.02 : .86) + e * .1; if (['fan', 'book', 'ribbon', 'drum', 'bow'].includes(w)) { aF = (w === 'bow' ? -.55 : -.45) + b * .1; wr = w === 'bow' ? .62 : .95; } lean = .1 + b * .035; lF = -.36 + e * .05; lB = .4 - e * .03; kF = .46 + b * .12; kB = .34 + b * .1; aB = .6 + e * .14; bob = b * 1.9 + 1.4; tilt = -.03 * e; ex = ex || 'angry'; } }
    else if (act === 'run' || act === 'charge') { const s = t * 12, S = Math.sin(s), C = Math.cos(s), q = act === 'charge'; bob = -Math.abs(Math.sin(s + .5)) * 4.4 + 1.4; lean = q ? .27 : .2; lF = S * .92; lB = -S * .92; kF = .2 + Math.max(0, C) * 1.25; kB = .2 + Math.max(0, -C) * 1.25; SW = 3 + Math.sin(s * 2) * 1.4; tilt = -.1; aF = -1 + S * .24; aB = S * 1.05; wr = pole_ ? 1.05 : .9; if (q) { ex = ex || 'angry'; if (STAB.has(w)) { aF = -1.25 + S * .06; wr = 1.42; } else if (w === 'bow') { aF = -.9; wr = .2; } else { aF = -2.75 + S * .1; wr = .5 + S * .06; } } }
    else if (act === 'atk') {
      if (w === 'bow') { draw_ = p < .55 ? clamp(p / .45, 0, 1) : 0; const k = p > .55 ? clamp((1 - p) / .45, 0, 1) : 0; aF = -1.55; wr = 0; lean = -.07 + k * .1; lF = -.34; lB = .36; kF = .2; kB = .16; aB = -1.2 + draw_ * .5; tilt = .05; }
      else ({ lean, dx, aF, wr, lF, lB, kF, kB, aB } = swingAt(p, w, sv_)); SW = -dx * .35;
      ex = pose.ex || 'angry';
    }
    else if (act === 'cast') { const k = Math.sin(clamp(p, 0, 1) * Math.PI); aF = lerp(-.7, -2.5, k); wr = lerp(.4, .5 + Math.sin(t * 14) * .14, k); aB = lerp(.5, -2.2, k); bob = -k * 4; SW = Math.sin(t * 9) * 2.4 * k; tilt = -.08 * k; }
    else if (act === 'hit') { /* 맞는 순간 확 꺾였다가 천천히 버틴다. v 1 은 배를 맞아 앞으로 꺾인다 */ const q = pose.p === undefined ? .2 : clamp(pose.p, 0, 1), k = q < .16 ? easeOut(q / .16) : 1 - ease((q - .16) / .84) * .86; ex = 'shock';
      if (sv_ === 1) { lean = .42 * k; dx = -9 * k; aF = lerp(.4, -.9, k); aB = lerp(.5, -.8, k); wr = lerp(.1, 1.3, k); lF = -.2 - .3 * k; lB = .2 + .25 * k; kF = .3 + .6 * k; kB = .3 + .5 * k; bob = 6 * k; tilt = .3 * k; } else { lean = -.46 * k; dx = -10 * k; aF = lerp(.4, 1.25, k); aB = lerp(.6, 1.9, k); wr = lerp(-.2, -1.25, k); lF = -.2 - .42 * k; lB = .12; kF = .2; kB = .3 + .4 * k; bob = 2 * k; tilt = -.32 * k; } SW = 4 * k; }
    else if (act === 'down') { rot = -1.45 * ease(clamp(p * 1.6, 0, 1)); ex = 'close'; aF = .6; aB = 1; wr = -1; dy = -4; kF = .5; kB = .3; }
    else if (act === 'win') { bob = -Math.abs(Math.sin(t * 6)) * 5; aF = -2.9; wr = .1; aB = .7; ex = 'smile'; }
    /* 앞 자세에서 다음 자세로 이어 붙인다 (장수처럼 매 순간 새로 그리는 그림만) */
    if (pose.mem) { const m = pose.mem, id = act + (pose.k || '') + (pose.guard ? 'g' : ''), now = pose.now; let q = [bob, lean, aF, aB, wr, lF, lB, kF, kB, dx, dy, tilt, SW]; if (m.id !== id) { m.fr = m.v; m.id = id; m.t0 = now; if (m.fr) m.fr[4] += Math.round((wr - m.fr[4]) / TAU) * TAU; } const D_ = act === 'hit' ? .03 : act === 'atk' ? .05 : .12, k = m.fr && now >= m.t0 ? clamp((now - m.t0) / D_, 0, 1) : 1; if (k < 1) q = q.map((v, i) => lerp(m.fr[i], v, ease(k))); m.v = q; [bob, lean, aF, aB, wr, lF, lB, kF, kB, dx, dy, tilt, SW] = q; }
    c.save(); c.translate(dx, dy); if (act === 'atk' && sv_ === 3 && !M && p > .1 && p < .46) { const z = Math.cos((p - .1) / .36 * TAU); c.scale(Math.abs(z) < .16 ? .16 * Math.sign(z || 1) : z, 1); } if (rot) { c.translate(-10 * p, 0); c.rotate(rot); }
    const fast = act === 'run' || act === 'charge' || act === 'atk'; if (M) { c.save(); c.scale(.92, .92); if (act === 'atk' && p > .3 && p < .7) { c.translate(-30, 0); c.rotate(-.1 * Math.sin((p - .3) / .4 * Math.PI)); c.translate(30, 0); } horse(L.mount, t + (L.seed || 0), act === 'charge' ? 'run' : act, L.barding); c.restore(); const hb = fast ? Math.sin(t * 12) * 2.4 : Math.sin(t * 3) * .7; c.translate(-6, -28 + hb); }
    const sc = L.sc || 1; if (sc !== 1) c.scale(sc, sc);
    c.translate(0, bob * .4); const run = act === 'run' || act === 'charge';
    c.save(); c.translate(0, -20 - UP); c.rotate(lean); c.translate(0, 20 + bob * .6); if (L.rk > 2 && Regalia.on) Regalia.back(c, L, t, act); cape(L, t, run); if (!L.hat || !['helm', 'horn', 'gogu'].includes(L.hat.s) || L.hair && L.hair.back !== 'short') { const k = headK(L); c.translate(5, -44); c.scale(k, k); c.translate(-5, 44); backHair(L.hair, t); } c.restore();
    if (!M) { leg(L, -5.5, lB, 1, kB); leg(L, 5.5, lF, 0, kF); }
    c.translate(0, -20 - UP); c.rotate(lean); c.translate(0, 20 + bob * .6);
    if (M) { c.save(); c.translate(3, 2 + UP); leg(L, 2, -.35, 0, .5); c.restore(); }
    const hb = arm(L, 9, -40, aB, 14, 1);
    if (w === 'dual') { c.save(); c.translate(hb[0], hb[1]); c.rotate(act === 'atk' ? wr - .8 : 1.1); if (ws !== 1) c.scale(ws, ws); (W[L.wa] || W.sword)(L, t, 0); c.restore(); }
    if (L.shield) { c.save(); c.translate(hb[0] + 4, hb[1] - 2); if (pose.guard) { c.translate(6, -8); c.scale(1.12, 1.12); } P(cel(L.shield, 9, -14, -9, 12), k => k.roundRect(-10, -16, 21, 31, 7)); line(lt(L.shield, .4), 1.3, k => k.roundRect(-7, -13, 15, 25, 5)); P(cel('#e2b13c', 4, -4, -4, 4), el(.6, 0, 4.6, 4.6)); P('#fff6d0', el(-.6, -1.4, 1.3, 1.3), { line: 0 }); c.restore(); }
    torso(L); finery(L, t); pad(12, -42, L);
    c.save(); c.translate(5, -46); c.rotate(-lean * .6 + tilt + (act === 'idle' ? Math.sin(t * 1.5) * .02 : 0)); c.translate(-5, 46); const hs = (L.hs || 1) * headK(L); if (hs !== 1) { c.translate(5, -44); c.scale(hs, hs); c.translate(-5, 44); }
    face(L, ex, t); beard(L); if (L.hair && L.hair.front) capHair(L.hair); hat(L, t); if (L.sweat || ex === 'sweat') P('#9be0ff', Q(-18, -84, -23, -76, -18, -74, -13, -76, -18, -84), { lw: 1.1 }); c.restore();
    const sx = -9, sy = -40; // 앞쪽 팔
    const hx = sx - Math.sin(aF) * 15, hy = sy + Math.cos(aF) * 15; if (act === 'atk') { smear(w, p, L.sm || L.aura || '#bfe4ff', sv_, ws, WLEN[L.wa]); if (L.rk >= 4 && !L.troop) { c.save(); c.translate(0, -5); c.scale(1.09, 1.09); c.globalAlpha = .5; smear(w, p - .05, L.arm && L.arm.c2 || '#ffe08a', sv_, ws, WLEN[L.wa]); c.restore(); } }
    c.save(); c.translate(hx, hy); c.rotate(wr); if ((L.rk > 2 || L.wg) && Regalia.on) Regalia.weapon(c, L, w, t, WLEN[L.wa] || WLEN[w] || 40); if (w === 'fan') c.scale(.8, .8); if (ws !== 1) c.scale(ws, ws); (W[L.wa] || W[w] || W.sword)(L, t, draw_); if (L.ag && Art.relic) Art.relic(c, L, t, WLEN[L.wa] || WLEN[w] || 40, w); c.restore();
    arm(L, sx, sy, aF, 14, 0); pad(-10, -42, L); if (L.rk > 1 && Regalia.on) Regalia.front(c, L, t, act);
    c.restore(); UP = SW = 0;
  }
  /* 키 큰 비례에서는 머리를 조금 줄인다. 병사는 장수보다 한 번 더 줄여 어른의 몸으로 */
  const headK = L => UP ? L.troop ? .8 : .87 : 1;
  /* 빛 입히기: 위에서 드는 햇빛, 발치의 그늘, 가장자리의 밝은 테. x 는 이미 그림이 그려진 170x170 칸 */
  function light(x, W0, H0, warm = '255,240,205', cool = '24,18,64') { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; let g = x.createLinearGradient(0, H0 * .3, 0, H0 * .9); g.addColorStop(0, `rgba(${warm},.13)`); g.addColorStop(.45, `rgba(${cool},0)`); g.addColorStop(1, `rgba(${cool},.36)`); x.fillStyle = g; x.fillRect(0, 0, W0, H0); g = x.createLinearGradient(0, 0, W0, H0 * .25); g.addColorStop(.25, `rgba(${cool},.16)`); g.addColorStop(.55, `rgba(${warm},0)`); g.addColorStop(.8, `rgba(${warm},.16)`); x.fillStyle = g; x.fillRect(0, 0, W0, H0); /* 하늘빛이 위쪽 가장자리에 가늘게 걸린다 */ if (rim.width !== W0 || rim.height !== H0) { rim.width = W0; rim.height = H0; } const r = rim.getContext('2d'), o = Math.max(1.5, H0 * .009); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'copy'; r.drawImage(x.canvas, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = `rgb(${warm})`; r.fillRect(0, 0, W0, H0); r.globalCompositeOperation = 'destination-out'; r.drawImage(x.canvas, 0, o); r.drawImage(x.canvas, o * .5, o * .9); x.globalAlpha = .42; x.drawImage(rim, 0, 0); x.restore(); }
  const rim = document.createElement('canvas');
  function portrait(ctx, L, x, y, h, ex, t = 0, flip) { // 가슴 위 흉상. (x,y)=하단 중앙
    if (L.beast) { ctx.save(); const q = h / (['dragon', 'serpent', 'treant', 'golem', 'griffin'].includes(L.beast) ? 108 : 74); ctx.translate(x, y - h * .06); ctx.scale(flip ? -q : q, q); ctx.translate(-8, 0); Beast.draw(ctx, { ...L, sc: 1 }, { act: 'idle', t }); ctx.restore(); return; } ctx.save(); ctx.translate(x, y); const s = h / 88; ctx.scale(flip ? -s : s, s); ctx.translate(-3, 28);
    draw(ctx, { ...L, sc: 1 }, { act: 'idle', t, ex, foot: 1, sd: 1, lw: 1.35 }); ctx.restore();
  }
  const cache = {};
  /* 병사/지도용 프레임 캐시 */
  function frame(key, L, pose, S = 2) {
    const k = key + '|' + pose.act + '|' + (pose.f | 0) + '|' + S; if (cache[k]) return cache[k]; /* 키가 큰 이의 왕관과 뿔이 그림 칸 위로 잘리지 않게 한다 */ { const mx = L.hat && L.hat.s === 'dcrown' ? .98 : 1.24; if ((L.sc || 1) > mx) L = { ...L, sc: mx }; }
    const W0 = 170, H0 = 170, cv = document.createElement('canvas'); cv.width = W0 * S; cv.height = H0 * S; const x = cv.getContext('2d'); x.scale(S, S); x.translate(80, 150); draw(x, L, pose); if (S > 1) light(x, cv.width, cv.height, Art.warm, Art.cool); return cache[k] = cv;
  }
  function blit(ctx, key, L, pose, x, y, s, flip, S = 2) { const f = frame(key, L, pose, S); ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.drawImage(f, -80, -150, 170, 170); ctx.restore(); }
  const clear = () => { for (const k in cache) delete cache[k]; };
  /* 그림이 너무 많이 쌓이면 비운다 (휴대전화 메모리) */ const trim = n => { if (Object.keys(cache).length > n) clear(); };
  return { /* 무기만 그린다 */ icon(ctx, w, t = 0, L = {}) { c = ctx; LW = 1.5; (W[w] || W.sword)(L, t, 0); }, W, WLEN, POLE, STAB, raw: { P, cel, line, steel, pole, el, Q, poly, get c() { return c; } }, trim, draw, light, portrait, frame, blit, clear, cel(ctx, ...a) { c = ctx; return cel(...a); }, P(ctx, ...a) { c = ctx; LW = 1.7; P(...a); }, el, Q, poly, line(ctx, ...a) { c = ctx; line(...a); } };
})();
