/* fx.js — 파티클·이펙트 엔진. 필드와 부대 전투가 함께 쓴다 */
'use strict';
/* 흰색 입자를 색으로 물들여 저장 */
const _tint = {};
function tinted(n, col) {
  const k = n + col; if (_tint[k]) return _tint[k]; const im = IMG['p_' + n]; if (!im || !im.width) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .45; x.drawImage(im, 0, 0); return _tint[k] = c;
}
function drawFx(c, n, k, x, y, s, flip) { const im = IMG['f_' + n], m = FXM[n]; if (!im || !m || im.naturalWidth === 0 || k < 0 || k >= 1) return; const f = Math.min(m[0] - 1, k * m[0] | 0), S = m[1]; c.save(); if (n !== 'smoke' && n !== 'nature') c.globalCompositeOperation = 'lighter'; c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(im, f * S, 0, S, S, -s / 2, -s / 2, s, s); c.restore(); }
class Vfx {
  constructor() { this.t = 0; this.L = []; }
  /* 단일 입자. s→s1 크기, r+vr 회전, ay 세로 눌림, vx/vy/g 이동, hold 불투명 유지 비율 */
  spr(n, x, y, o = {}) { this.L.push({ k: 's', n, x, y, s: 80, r: 0, d: .4, col: '#ffffff', a: 1, add: 1, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 프레임 애니메이션 (원래 색) */
  anim(n, x, y, s, o = {}) { this.L.push({ k: 'a', n, x, y, s, d: .5, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 무기 궤적 (sl1~5, 6프레임, 색 지정) */
  slash(i, x, y, s, o = {}) { this.L.push({ k: 'l', n: 'sl' + i, x, y, s, r: 0, d: .26, col: '#ffffff', at: this.t + (o.delay || 0), ...o }); return this; }
  /* 불똥 */
  burst(x, y, n, o = {}) { for (let i = 0; i < n; i++) { const a = o.dir !== undefined ? o.dir + (Math.random() - .5) * (o.spread || 1.4) : Math.random() * TAU, v = (o.v || 220) * (.35 + Math.random()); this.L.push({ k: 'd', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 420, d: (o.d || .4) * (.5 + Math.random() * .8), r: (o.r || 3) * (.5 + Math.random()), col: Array.isArray(o.col) ? o.col[Math.random() * o.col.length | 0] : o.col || '#ffe08a', at: this.t + (o.delay || 0) * Math.random(), tail: o.tail ?? 1, soft: o.soft }); } return this; }
  /* 땅의 충격파 */
  ring(x, y, s, col = '#ffffff', o = {}) { return this.spr('circle_02', x, y, { s: s * .15, s1: s, ay: .36, col, d: .45, ...o }); }
  crack(x, y, s, col = '#3a2a24', o = {}) { return this.spr('scorch_01', x, y, { s, s1: s * 1.05, ay: .4, col, add: 0, d: 1.6, hold: .6, a: .75, ...o }); }
  bolt(x0, y0, x1, y1, col = '#9fe8ff', o = {}) { const P = [[x0, y0]]; const n = 9; for (let i = 1; i < n; i++) P.push([lerp(x0, x1, i / n) + rnd(-18, 18) * (o.w || 1), lerp(y0, y1, i / n)]); P.push([x1, y1]); this.L.push({ k: 'b', P, col, d: .28, w: 1, at: this.t + (o.delay || 0), ...o }); return this; }
  step(dt) { this.t += dt; if (this.L.length) this.L = this.L.filter(p => this.t < p.at + p.d); }
  clear() { this.L.length = 0; }
  draw(c, back) {
    for (const p of this.L) {
      const t = this.t - p.at; if (t < 0 || !!p.back !== !!back) continue; const k = t / p.d;
      if (p.k === 'a') { drawFx(c, p.n, k, p.x, p.y, p.s, p.f); continue; }
      c.save(); if (p.add !== 0) c.globalCompositeOperation = 'lighter';
      if (p.k === 'd') { const x = p.x + p.vx * t, y = p.y + p.vy * t + p.g * t * t * .5; c.globalAlpha = 1 - k; if (p.soft) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = (1 - k) * .5; c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r * (1 + k * 2), 0, TAU); c.fill(); } else if (p.tail) { c.strokeStyle = p.col; c.lineWidth = p.r * (1 - k * .6); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - p.vx * .035, y - (p.vy + p.g * t) * .035); c.stroke(); } else { c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r * (1 - k), 0, TAU); c.fill(); } c.restore(); continue; }
      if (p.k === 'b') { c.globalAlpha = 1 - k; c.lineJoin = 'round'; for (const [w, col] of [[11 * p.w, p.col], [3.5 * p.w, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w * (1 - k * .5); if (w > 5) c.globalAlpha = (1 - k) * .5; else c.globalAlpha = 1 - k; c.beginPath(); p.P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } c.restore(); continue; }
      const im = tinted(p.n, p.col); if (!im) { c.restore(); continue; } const e = easeOut(k), s = p.s1 !== undefined ? lerp(p.s, p.s1, e) : p.s; const h = p.hold ?? .35; c.globalAlpha = p.a === undefined ? 1 : p.a; if (k > h) c.globalAlpha *= 1 - (k - h) / (1 - h); if (p.fadeIn && k < p.fadeIn) c.globalAlpha *= k / p.fadeIn;
      c.translate(p.x + (p.vx || 0) * t, p.y + (p.vy || 0) * t + (p.g || 0) * t * t * .5); if (p.ay) c.scale(1, p.ay); if (p.f) c.scale(-1, 1); c.rotate(p.r + (p.vr || 0) * t); if (p.sx) c.scale(p.sx, 1);
      if (p.k === 'l') { c.globalAlpha = 1; const f = Math.min(5, k * 6 | 0), S = 224; c.drawImage(im, f * S, 0, S, S, -s / 2, -s / 2, s, s); } else { const w = s, hh = s * im.height / im.width; c.drawImage(im, -w / 2, -hh / 2, w, hh); } c.restore();
    }
  }
}
