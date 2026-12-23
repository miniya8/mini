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
  /* ── 타격 표현 ── */
  /* 날이 지나간 자리: 양 끝이 뾰족한 빛의 선. r 각도, l 길이, w 굵기 */
  cut(x, y, r, l, w, col = '#ffffff', o = {}) { this.L.push({ k: 'c', x, y, r, l, w, col, d: .32, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 튀어 오르는 파편: 땅(gy)에 닿으면 한 번 튄다 */
  shard(x, y, n, o = {}) { for (let i = 0; i < n; i++) { const a = (o.dir ?? -Math.PI / 2) + (Math.random() - .5) * (o.spread ?? 2.4), v = (o.v || 320) * (.35 + Math.random() * .9), z = (o.s || 7) * (.45 + Math.random()); this.L.push({ k: 'h', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 900, gy: o.gy, z, q: [Math.random(), Math.random(), Math.random()], vr: rnd(-13, 13), d: (o.d || .8) * (.6 + Math.random() * .6), col: Array.isArray(o.col) ? o.col[Math.random() * o.col.length | 0] : o.col || '#6a5648', glow: o.glow, at: this.t + (o.delay || 0) }); } return this; }
  /* 공기가 밀려나는 충격파 */
  shock(x, y, s, col = '#ffffff', o = {}) { this.L.push({ k: 'w', x, y, s, col, d: .4, ay: 1, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 사방으로 뻗는 빛살 */
  rays(x, y, s, col = '#fff2c0', o = {}) { this.L.push({ k: 'r', x, y, s, col, d: .4, n: 11, r: Math.random() * 6, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 천천히 떠오르는 불티 */
  ember(x, y, n, col = '#ffb45a', o = {}) { for (let i = 0; i < n; i++) this.L.push({ k: 'e', x: x + rnd(-1, 1) * (o.w || 60), y: y + rnd(-.3, .3) * (o.w || 60), vx: rnd(-20, 20), vy: -rnd(40, 130) * (o.up || 1), r: rnd(1.2, 3.4) * (o.r || 1), ph: Math.random() * 6, col, d: rnd(.7, 1.7) * (o.d || 1), at: this.t + (o.delay || 0) + Math.random() * .25 }); return this; }
  /* ── 타격 표현 ── */
  /* 날이 지나간 자리: 양 끝이 뾰족한 빛의 선. r 각도, l 길이, w 굵기 */
  cut(x, y, r, l, w, col = '#ffffff', o = {}) { this.L.push({ k: 'c', x, y, r, l, w, col, d: .32, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 튀어 오르는 파편: 땅(gy)에 닿으면 한 번 튄다 */
  shard(x, y, n, o = {}) { for (let i = 0; i < n; i++) { const a = (o.dir ?? -Math.PI / 2) + (Math.random() - .5) * (o.spread ?? 2.4), v = (o.v || 320) * (.35 + Math.random() * .9), z = (o.s || 7) * (.45 + Math.random()); this.L.push({ k: 'h', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 900, gy: o.gy, z, q: [Math.random(), Math.random(), Math.random()], vr: rnd(-13, 13), d: (o.d || .8) * (.6 + Math.random() * .6), col: Array.isArray(o.col) ? o.col[Math.random() * o.col.length | 0] : o.col || '#6a5648', glow: o.glow, at: this.t + (o.delay || 0) }); } return this; }
  /* 공기가 밀려나는 충격파 */
  shock(x, y, s, col = '#ffffff', o = {}) { this.L.push({ k: 'w', x, y, s, col, d: .4, ay: 1, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 사방으로 뻗는 빛살 */
  rays(x, y, s, col = '#fff2c0', o = {}) { this.L.push({ k: 'r', x, y, s, col, d: .4, n: 11, r: Math.random() * 6, at: this.t + (o.delay || 0), ...o }); return this; }
  /* 천천히 떠오르는 불티 */
  ember(x, y, n, col = '#ffb45a', o = {}) { for (let i = 0; i < n; i++) this.L.push({ k: 'e', x: x + rnd(-1, 1) * (o.w || 60), y: y + rnd(-.3, .3) * (o.w || 60), vx: rnd(-20, 20), vy: -rnd(40, 130) * (o.up || 1), r: rnd(1.2, 3.4) * (o.r || 1), ph: Math.random() * 6, col, d: rnd(.7, 1.7) * (o.d || 1), at: this.t + (o.delay || 0) + Math.random() * .25 }); return this; }
  step(dt) { this.t += dt; if (this.L.length) this.L = this.L.filter(p => this.t < p.at + p.d); }
  clear() { this.L.length = 0; }
  draw(c, back) {
    for (const p of this.L) {
      const t = this.t - p.at; if (t < 0 || !!p.back !== !!back) continue; const k = t / p.d;
      if (p.k === 'a') { drawFx(c, p.n, k, p.x, p.y, p.s, p.f); continue; }
      c.save(); if (p.add !== 0) c.globalCompositeOperation = 'lighter';
      if (p.k === 'd') { const x = p.x + p.vx * t, y = p.y + p.vy * t + p.g * t * t * .5; c.globalAlpha = 1 - k; if (p.soft) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = (1 - k) * .5; c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r * (1 + k * 2), 0, TAU); c.fill(); } else if (p.tail) { c.strokeStyle = p.col; c.lineWidth = p.r * (1 - k * .6); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - p.vx * .035, y - (p.vy + p.g * t) * .035); c.stroke(); } else { c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r * (1 - k), 0, TAU); c.fill(); } c.restore(); continue; }
      if (p.k === 'c') { const e = easeOut(Math.min(1, k * 3.2)), l = p.l * e, w = p.w * (1 - k) ** 1.4; c.translate(p.x, p.y); c.rotate(p.r); for (const [q, col, al] of [[2.8, p.col, .3], [1.5, p.col, .7], [.7, '#ffffff', 1]]) { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, -w * q, l / 2, 0); c.quadraticCurveTo(0, w * q, -l / 2, 0); c.fill(); } c.restore(); continue; }
      if (p.k === 'h') { let y = p.y + p.vy * t + p.g * t * t * .5, x = p.x + p.vx * t, a = p.vr * t; if (p.gy !== undefined && y > p.gy) { p.hit = p.hit || t; const u = t - p.hit, h = Math.max(0, 90 * u - 420 * u * u); x = p.x + p.vx * p.hit + p.vx * .3 * Math.min(u, .3); y = p.gy - h; a = p.vr * p.hit + (h ? u * 6 : 1); } c.globalCompositeOperation = p.glow ? 'lighter' : 'source-over'; c.globalAlpha = Math.min(1, (1 - k) * 2.4); c.translate(x, y); c.rotate(a); c.fillStyle = p.col; c.beginPath(); c.moveTo(-p.z, -p.z * p.q[0] * .7); c.lineTo(p.z * .4, -p.z * (.4 + p.q[1] * .5)); c.lineTo(p.z, p.z * p.q[2] * .5); c.lineTo(-p.z * .3, p.z * .6); c.closePath(); c.fill(); if (!p.glow) { c.fillStyle = 'rgba(255,240,210,.28)'; c.beginPath(); c.moveTo(-p.z, -p.z * p.q[0] * .7); c.lineTo(p.z * .4, -p.z * (.4 + p.q[1] * .5)); c.lineTo(0, 0); c.fill(); } c.restore(); continue; }
      if (p.k === 'w') { const e = easeOut(k), R = p.s * (.12 + .88 * e) / 2, th = p.s * .13 * (1 - k); c.translate(p.x, p.y); c.scale(1, p.ay); const g = c.createRadialGradient(0, 0, Math.max(0, R - th * 2.4), 0, 0, R + th * .3); g.addColorStop(0, p.col + '00'); g.addColorStop(.72, p.col + '66'); g.addColorStop(.93, '#ffffff'); g.addColorStop(1, p.col + '00'); c.globalAlpha = (1 - k) * (p.a ?? .8); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R + th * .3, 0, TAU); c.fill(); c.restore(); continue; }
      if (p.k === 'r') { const e = easeOut(k); c.translate(p.x, p.y); c.rotate(p.r + k * .25); for (let i = 0; i < p.n; i++) { const a = i * TAU / p.n + (i * 37 % 10) * .05, l = p.s * (.35 + (i * 53 % 10) * .065) * e, w = p.s * .035 * (1 - k); c.save(); c.rotate(a); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, p.col); g.addColorStop(1, p.col + '00'); c.fillStyle = g; c.globalAlpha = (1 - k) * .85; c.beginPath(); c.moveTo(0, 0); c.lineTo(l, -w); c.lineTo(l, w); c.fill(); c.restore(); } c.restore(); continue; }
      if (p.k === 'e') { const x = p.x + p.vx * t + Math.sin(t * 4 + p.ph) * 9, y = p.y + p.vy * t, f = .6 + .4 * Math.sin(t * 17 + p.ph * 3); c.globalAlpha = Math.sin(Math.min(1, k * 1.02) * Math.PI) * f; c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r * 2.4, 0, TAU); c.globalAlpha *= .35; c.fill(); c.globalAlpha /= .35; c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(x, y, p.r * .8, 0, TAU); c.fill(); c.restore(); continue; }
      if (p.k === 'c') { const e = easeOut(Math.min(1, k * 3.2)), l = p.l * e, w = p.w * (1 - k) ** 1.4; c.translate(p.x, p.y); c.rotate(p.r); for (const [q, col, al] of [[2.8, p.col, .3], [1.5, p.col, .7], [.7, '#ffffff', 1]]) { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, -w * q, l / 2, 0); c.quadraticCurveTo(0, w * q, -l / 2, 0); c.fill(); } c.restore(); continue; }
      if (p.k === 'h') { let y = p.y + p.vy * t + p.g * t * t * .5, x = p.x + p.vx * t, a = p.vr * t; if (p.gy !== undefined && y > p.gy) { p.hit = p.hit || t; const u = t - p.hit, h = Math.max(0, 90 * u - 420 * u * u); x = p.x + p.vx * p.hit + p.vx * .3 * Math.min(u, .3); y = p.gy - h; a = p.vr * p.hit + (h ? u * 6 : 1); } c.globalCompositeOperation = p.glow ? 'lighter' : 'source-over'; c.globalAlpha = Math.min(1, (1 - k) * 2.4); c.translate(x, y); c.rotate(a); c.fillStyle = p.col; c.beginPath(); c.moveTo(-p.z, -p.z * p.q[0] * .7); c.lineTo(p.z * .4, -p.z * (.4 + p.q[1] * .5)); c.lineTo(p.z, p.z * p.q[2] * .5); c.lineTo(-p.z * .3, p.z * .6); c.closePath(); c.fill(); if (!p.glow) { c.fillStyle = 'rgba(255,240,210,.28)'; c.beginPath(); c.moveTo(-p.z, -p.z * p.q[0] * .7); c.lineTo(p.z * .4, -p.z * (.4 + p.q[1] * .5)); c.lineTo(0, 0); c.fill(); } c.restore(); continue; }
      if (p.k === 'w') { const e = easeOut(k), R = p.s * (.12 + .88 * e) / 2, th = p.s * .13 * (1 - k); c.translate(p.x, p.y); c.scale(1, p.ay); const g = c.createRadialGradient(0, 0, Math.max(0, R - th * 2.4), 0, 0, R + th * .3); g.addColorStop(0, p.col + '00'); g.addColorStop(.72, p.col + '66'); g.addColorStop(.93, '#ffffff'); g.addColorStop(1, p.col + '00'); c.globalAlpha = (1 - k) * (p.a ?? .8); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R + th * .3, 0, TAU); c.fill(); c.restore(); continue; }
      if (p.k === 'r') { const e = easeOut(k); c.translate(p.x, p.y); c.rotate(p.r + k * .25); for (let i = 0; i < p.n; i++) { const a = i * TAU / p.n + (i * 37 % 10) * .05, l = p.s * (.35 + (i * 53 % 10) * .065) * e, w = p.s * .035 * (1 - k); c.save(); c.rotate(a); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, p.col); g.addColorStop(1, p.col + '00'); c.fillStyle = g; c.globalAlpha = (1 - k) * .85; c.beginPath(); c.moveTo(0, 0); c.lineTo(l, -w); c.lineTo(l, w); c.fill(); c.restore(); } c.restore(); continue; }
      if (p.k === 'e') { const x = p.x + p.vx * t + Math.sin(t * 4 + p.ph) * 9, y = p.y + p.vy * t, f = .6 + .4 * Math.sin(t * 17 + p.ph * 3); c.globalAlpha = Math.sin(Math.min(1, k * 1.02) * Math.PI) * f; c.fillStyle = p.col; c.beginPath(); c.arc(x, y, p.r * 2.4, 0, TAU); c.globalAlpha *= .35; c.fill(); c.globalAlpha /= .35; c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(x, y, p.r * .8, 0, TAU); c.fill(); c.restore(); continue; }
      if (p.k === 'b') { c.globalAlpha = 1 - k; c.lineJoin = 'round'; for (const [w, col] of [[11 * p.w, p.col], [3.5 * p.w, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w * (1 - k * .5); if (w > 5) c.globalAlpha = (1 - k) * .5; else c.globalAlpha = 1 - k; c.beginPath(); p.P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } c.restore(); continue; }
      const im = tinted(p.n, p.col); if (!im) { c.restore(); continue; } const e = easeOut(k), s = p.s1 !== undefined ? lerp(p.s, p.s1, e) : p.s; const h = p.hold ?? .35; c.globalAlpha = p.a === undefined ? 1 : p.a; if (k > h) c.globalAlpha *= 1 - (k - h) / (1 - h); if (p.fadeIn && k < p.fadeIn) c.globalAlpha *= k / p.fadeIn;
      c.translate(p.x + (p.vx || 0) * t, p.y + (p.vy || 0) * t + (p.g || 0) * t * t * .5); if (p.ay) c.scale(1, p.ay); if (p.f) c.scale(-1, 1); c.rotate(p.r + (p.vr || 0) * t); if (p.sx) c.scale(p.sx, 1);
      if (p.k === 'l') { c.globalAlpha = 1; const f = Math.min(5, k * 6 | 0), S = 224; c.drawImage(im, f * S, 0, S, S, -s / 2, -s / 2, s, s); } else { const w = s, hh = s * im.height / im.width; c.drawImage(im, -w / 2, -hh / 2, w, hh); } c.restore();
    }
  }
}

/* 화면 전체에 덧그리는 연출. f(c, k 0~1, W, H). 부대 전투와 필드가 함께 쓴다 */
const Scr = {
  L: [], add(d, f, delay = 0) { const sp = (G ? G.opt.spd : 1) * (typeof Duel !== 'undefined' && Duel.on && Duel.fast ? 3 : 1); Scr.L.push({ at: performance.now() + delay * 1000 / sp, d: d * 1000 / sp, f }); }, clear() { Scr.L.length = 0; },
  draw(c, W, H) { const n = performance.now(); for (let i = Scr.L.length - 1; i >= 0; i--) if (n >= Scr.L[i].at + Scr.L[i].d) Scr.L.splice(i, 1); for (const q of Scr.L) if (n >= q.at) { c.save(); q.f(c, (n - q.at) / q.d, W, H); c.restore(); } },
  /* 가장자리를 물들이는 기운 */
  tint(col, a = .5, d = .7) { Scr.add(d, (c, k, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.hypot(W, H) * .56), q = Math.sin(Math.min(1, k * 1.15) * Math.PI) * a; g.addColorStop(0, col + '00'); g.addColorStop(1, col + Math.round(clamp(q, 0, 1) * 255).toString(16).padStart(2, '0')); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); }); },
  /* 화면을 가르는 한 줄기: 선이 그어지고, 두 동강 난 화면이 어긋났다 돌아온다 */
  split(ang = -.35, d = .7, col = '#ffffff') { Scr.add(d, (c, k, W, H) => { const L = Math.hypot(W, H), cv_ = c.canvas, off = k < .22 ? 0 : Math.sin(Math.min(1, (k - .22) / .6) * Math.PI) * Math.min(W, H) * .045; if (off > .5) { const t = c.getTransform(); c.save(); c.translate(W / 2, H / 2); c.rotate(ang); c.beginPath(); c.rect(-L, 0, L * 2, L); c.clip(); c.translate(off, 0); c.rotate(-ang); c.translate(-W / 2, -H / 2); c.drawImage(cv_, 0, 0, cv_.width, cv_.height, 0, 0, cv_.width / t.a, cv_.height / t.d); c.restore(); } c.translate(W / 2, H / 2); c.rotate(ang); const l = L * easeOut(Math.min(1, k * 7)), w = (k < .22 ? 5 : 11 * (1 - k)); for (const [q, cl, al] of [[4, col, .25], [2, col, .5], [.8, '#ffffff', 1]]) { c.globalAlpha = al * (1 - k * k); c.fillStyle = cl; c.beginPath(); c.moveTo(-L / 2, 0); c.quadraticCurveTo(0, -w * q, -L / 2 + l, 0); c.quadraticCurveTo(0, w * q, -L / 2, 0); c.fill(); } }); }
};
