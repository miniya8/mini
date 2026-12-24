/* atmos.js — 전장의 공기: 빛, 색감, 떠다니는 입자, 물빛, 밤의 불빛, 번개. 필드와 부대 전투가 함께 쓴다 */
'use strict';
const Atmos = (() => {
  const N = Array.from({ length: 70 }, (_, i) => [Math.random(), Math.random(), Math.random(), i]), A = {}; let glow = {}, zap = 0, next = 0;
  /* 색 → 부드러운 빛 덩어리 */
  const orb = col => { if (glow[col]) return glow[col]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(.35, col.slice(0, 7) + '66'); g.addColorStop(1, col.slice(0, 7) + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return glow[col] = c; };
  const LIT = { C: '#7affc8', E: '#8ad0ff', S: '#ffc06a', L: '#ffe0a0', h: '#ff9a4a', B: '#ffd890', a: '#c08aff', g: '#ffb060', v: '#ffc070' };
  /* 필드: 칸 위의 빛 */
  A.field = (c, t) => {
    const th = B.S.th, nt = th === 'night' || Sky.now() === 'night' || th === 'demon' || th === 'void' || (B.S.gim || []).some(g => g.k === 'dark'); c.save(); c.globalCompositeOperation = 'lighter';
    const x0 = Math.max(0, Math.floor(-cam.x / cam.z / T)), x1 = Math.min(B.W - 1, Math.ceil((VW - cam.x) / cam.z / T)), y0 = Math.max(0, Math.floor(-cam.y / cam.z / T)), y1 = Math.min(B.H - 1, Math.ceil((VH - cam.y) / cam.z / T));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = B.map[y][x]; if (nt && LIT[k] && (k !== 'B' || (x * 7 + y * 3) % 3 === 0)) { const s = T * (k === 'B' ? 2 : 2.8), f = .3 + Math.sin(t * 2 + x * 3 + y) * .05; c.globalAlpha = f; c.drawImage(orb(th === 'demon' ? '#ff5a3a' : LIT[k]), (x + .5) * T - s / 2, (y + .5) * T - s / 2, s, s); } if ('r~'.includes(k)) { const q = Math.sin(t * 1.3 + x * 1.7 + y * 2.3); if (q > .55) { c.globalAlpha = (q - .55) * 1.1; c.fillStyle = th === 'demon' ? '#ffb070' : '#ffffff'; const X = (x + .25 + (x * 5 + y * 3) % 5 * .12) * T, Y = (y + .3 + (x * 3 + y * 7) % 4 * .13) * T; c.beginPath(); c.ellipse(X, Y, 7 * q, 1.5, 0, 0, TAU); c.fill(); } } }
    c.restore();
    /* 햇살과 구름 그림자 */
    if (['grass', 'city', 'dry', 'sand', 'snow'].includes(th) && B.wx === 'sun') { c.save(); c.globalCompositeOperation = 'lighter'; const W = B.W * T, H = B.H * T; for (let i = 0; i < 4; i++) { const X = ((i * .29 + t * .006) % 1.2 - .1) * W; const g = c.createLinearGradient(X, 0, X + 150, 40); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(.5, `rgba(255,240,190,${.1 + Math.sin(t * .5 + i * 2) * .04})`); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X, 0); c.lineTo(X + 130, 0); c.lineTo(X - H * .35 + 130, H); c.lineTo(X - H * .35, H); c.fill(); } c.restore(); }
  };
  /* 화면 전체: 입자와 색감 */
  A.screen = (c, th, wx, t, W, H, duel) => {
    const P = (n, f) => { for (let i = 0; i < n; i++) f(...N[i]); };
    if (th === 'demon') { c.save(); c.globalCompositeOperation = 'lighter'; P(30, (a, b, d) => { const y = (1 - (b + t * (.05 + d * .09)) % 1) * H, x = (a * W + Math.sin(t * 1.3 + d * 9) * 30 + W) % W; c.globalAlpha = .35 + d * .5; c.drawImage(orb(d > .5 ? '#ff8a3a' : '#ff3a4a'), x - 6 - d * 6, y - 6 - d * 6, 12 + d * 12, 12 + d * 12); }); c.restore(); }
    else if ((th === 'night' || B && !duel && th !== 'snow' && Sky.now() === 'night') && wx !== 'rain') { c.save(); c.globalCompositeOperation = 'lighter'; P(16, (a, b, d) => { const x = (a * W + Math.sin(t * .5 + d * 20) * 60 + W) % W, y = b * H + Math.cos(t * .7 + d * 12) * 40; c.globalAlpha = Math.max(0, Math.sin(t * 1.7 + d * 30)) * .8; c.drawImage(orb('#d8ff7a'), x - 8, y - 8, 16, 16); }); c.restore(); }
    else if (th === 'void') { c.save(); c.globalCompositeOperation = 'lighter'; P(26, (a, b, d) => { const y = (1 - (b + t * (.02 + d * .04)) % 1) * H, x = a * W; c.globalAlpha = .25 + d * .4; c.drawImage(orb(d > .5 ? '#a86aff' : '#5ac8ff'), x - 5, y - 5, 10 + d * 9, 10 + d * 9); }); c.restore(); }
    else if (['grass', 'city'].includes(th) && ['sun', 'cloud'].includes(wx)) P(12, (a, b, d) => { const k = (b + t * (.03 + d * .03)) % 1, x = (a * W + t * 14 * (1 + d) + Math.sin(t + d * 9) * 26) % (W + 40) - 20, y = k * H; c.save(); c.translate(x, y); c.rotate(t * (1 + d) + d * 9); c.globalAlpha = .75; c.fillStyle = Season.petal(d); c.beginPath(); c.ellipse(0, 0, Season.k() === 'winter' ? 2.6 : 4.2, 2.3, 0, 0, TAU); c.fill(); c.restore(); });
    else if (th === 'dry' || th === 'sand') P(18, (a, b, d) => { c.fillStyle = `rgba(255,225,160,${.2 + d * .3})`; c.beginPath(); c.arc((a * W + t * (30 + d * 50)) % W, (b * H + Math.sin(t + d * 8) * 12), .8 + d * 1.8, 0, TAU); c.fill(); });
    if (wx === 'rain') { c.strokeStyle = 'rgba(220,238,255,.5)'; c.lineWidth = 1; P(26, (a, b, d) => { const k = (t * 1.8 + d * 7) % 1, x = (a * 977 + Math.floor(t * 1.8 + d * 7) * 137) % W, y = H * (duel ? .55 : .1) + (b * 773 + Math.floor(t * 1.8 + d * 7) * 91) % (H * (duel ? .4 : .85)); c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(x, y, 2 + k * 9, 1 + k * 3.4, 0, 0, TAU); c.stroke(); }); c.globalAlpha = 1; if (t > next) { if (next) { zap = 1; Snd.sfx('thunder', .35); } next = t + 9 + Math.random() * 14; } if (zap > .02) { c.fillStyle = `rgba(220,230,255,${zap * .4})`; c.fillRect(0, 0, W, H); zap *= .86; } }
    if (wx === 'cloud' || (th === 'grass' && wx === 'rain')) { const g = c.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, 'rgba(210,220,235,0)'); g.addColorStop(1, 'rgba(210,220,235,.13)'); c.fillStyle = g; c.fillRect(0, H * .6, W, H * .4); }
    /* 색감 */
    const q = { city: ['255,236,205', .09, '70,80,150', .12], grass: ['255,240,180', .1, '40,80,90', .12], night: ['120,150,255', .07, '14,16,60', .3], demon: ['255,90,50', .1, '50,0,30', .3], dry: ['255,200,120', .12, '90,50,40', .16], sand: ['255,210,140', .12, '100,60,40', .16], snow: ['235,245,255', .12, '60,90,150', .16], dark: ['190,120,255', .06, '20,10,50', .28], void: ['150,110,255', .08, '10,4,40', .28] }[th]; if (q) { c.save(); c.globalCompositeOperation = 'soft-light'; let g = c.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, `rgba(${q[0]},${q[1] * 4})`); g.addColorStop(1, `rgba(${q[2]},${q[3] * 2})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  };
  return A;
})();
