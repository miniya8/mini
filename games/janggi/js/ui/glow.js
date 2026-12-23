/* =========================================================
 * v4.74 빛 층 · 공격 무대
 *  MJ.Glow.dual(바탕 g, 빛 g, 배율) : 이펙트 코드가 쓰는 g 하나를 두 장으로 나눔
 *     - 'lighter'(빛 더하기)로 그리는 것 → 빛 층(해상도 2/3, 화면에서 판 위에 진짜 빛으로 더해짐)
 *     - 그 밖의 그림(연기·흙먼지·글자) → 예전 이펙트 층
 *     - 'glow'(이 층에서만 쓰는 이름) : 빛 층 안에서는 덮어 그리고 판에는 빛으로 더함 → 결이 있는 그림이 겹쳐도 하얗게 날아가지 않음 (MJ.FxTex.add 가 골라 줌)
 *     → 이펙트 코드는 고칠 것 없음. 빛은 칠하는 넓이가 절반 아래로 줄고, 어두운 판에서 회색으로 탁해지지 않음
 *  finish()  : 빛 번짐 (빛 층을 1/4·1/8·1/16 로 줄였다가 한 번만 되돌려 더함)
 *  light()   : 맞는 순간 판에 퍼지는 빛 + 가로 빛줄기
 *  stage()   : 확대 장면에서 판을 살짝 어둡게, 판 바깥에는 공격하는 스킨의 풍경
 *  모두 판 선·기물 아래 → 기물과 선은 가려지지 않음
 * ========================================================= */
MJ.Glow = (function () {
  const PROPS = ['globalAlpha', 'fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'font', 'textAlign', 'textBaseline', 'letterSpacing', 'shadowColor', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'filter'];
  const BOTH = ['save', 'restore', 'translate', 'rotate', 'scale', 'transform', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo', 'clip', 'setLineDash', 'clearRect'];
  const DRAW = ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'drawImage'], ASK = ['getTransform', 'measureText', 'createLinearGradient', 'createRadialGradient', 'createConicGradient', 'createPattern', 'getLineDash', 'isPointInPath', 'getImageData', 'putImageData', 'createImageData'];
  function Dual(b, l, q) { this.b = b; this.l = l; this.q = q; this.add = false; this.st = []; this.used = false; l.globalCompositeOperation = 'lighter'; }
  const P = Dual.prototype;
  PROPS.forEach(k => Object.defineProperty(P, k, { get() { return this.b[k]; }, set(v) { this.b[k] = v; this.l[k] = v; } }));
  ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY'].forEach(k => Object.defineProperty(P, k, { get() { return this.b[k]; }, set(v) { this.b[k] = v; this.l[k] = v * this.q; } }));
  Object.defineProperty(P, 'canvas', { get() { return this.b.canvas; } });
  Object.defineProperty(P, 'globalCompositeOperation', { get() { return this.add || this.b.globalCompositeOperation; }, set(v) { this.add = v === 'lighter' || v === 'glow' ? v : false; if (this.add) this.l.globalCompositeOperation = v === 'glow' ? 'source-over' : 'lighter'; else this.b.globalCompositeOperation = v; } });
  BOTH.forEach(k => { P[k] = function (...a) { this.b[k](...a); this.l[k](...a); }; });
  P.save = function () { this.st.push(this.add); this.b.save(); this.l.save(); };
  P.restore = function () { if (this.st.length) this.add = this.st.pop(); this.b.restore(); this.l.restore(); };
  P.setTransform = function (a, b, c, d, e, f) { const q = this.q; if (a === undefined) { a = d = 1; b = c = e = f = 0; } else if (typeof a === 'object') ({ a, b, c, d, e, f } = a); this.b.setTransform(a, b, c, d, e, f); this.l.setTransform(a * q, b * q, c * q, d * q, e * q, f * q); };
  P.resetTransform = function () { this.setTransform(1, 0, 0, 1, 0, 0); };
  DRAW.forEach(k => { P[k] = function (...a) { if (this.add) { this.used = true; this.l[k](...a); } else this.b[k](...a); }; });
  ASK.forEach(k => { P[k] = function (...a) { return this.b[k](...a); }; });

  const S$ = () => MJ.Store.get().settings, on = () => S$().glow !== false;
  const Q = () => (MJ.LITE ? 0.667 : 0.75);
  const mk = () => document.createElement('canvas'), B = [];
  function dual(b, l) { return new Dual(b, l, Q()); }
  function size(D, w, h) { const c = D.l.canvas, W = Math.max(1, Math.round(w * D.q)), H = Math.max(1, Math.round(h * D.q)); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; D.l.globalCompositeOperation = 'lighter'; return true; } return false; }
  /* 층 가장자리 네 띠만 녹여서, 판 끝에서 싸울 때 빛이 직선으로 잘리지 않게 */
  let fadeH = null, fadeV = null;
  function soft(g, w, h) {
    if (!fadeH) { const f = (cw, ch) => { const c = mk(); c.width = cw; c.height = ch; const q = c.getContext('2d'), l = q.createLinearGradient(0, 0, cw > 1 ? cw : 0, ch > 1 ? ch : 0); l.addColorStop(0, '#000'); l.addColorStop(0.35, 'rgba(0,0,0,.62)'); l.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = l; q.fillRect(0, 0, cw, ch); return c; }; fadeH = f(48, 1); fadeV = f(1, 48); }
    const b = Math.round(Math.min(w, h) * 0.09); g.save(); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'destination-out';
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fadeH, 0, 0, b, h); g.drawImage(fadeV, 0, 0, w, b); g.setTransform(-1, 0, 0, -1, w, h); g.drawImage(fadeH, 0, 0, b, h); g.drawImage(fadeV, 0, 0, w, b); g.restore();
  }
  /* 이번 장면의 빛을 번지게 (느려지면 건너뜀). 빛이 없으면 층을 숨겨 합치는 일도 없앰 */
  function finish(D) {
    const c = D.l.canvas, v = D.used; D.used = false; if (c._on !== v) { c._on = v; c.style.visibility = v ? '' : 'hidden'; } if (!v) return; soft(D.l, c.width, c.height); if (MJ.Perf.level() > 0) return;
    let s = c; for (let i = 0; i < 3; i++) { const b = B[i] || (B[i] = mk()), w = Math.max(2, c.width >> (i + 2)), h = Math.max(2, c.height >> (i + 2)); if (b.width !== w || b.height !== h) { b.width = w; b.height = h; } const g = b._g || (b._g = b.getContext('2d')); g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.imageSmoothingQuality = 'low'; g.drawImage(s, 0, 0, w, h); s = b; }
    for (let i = 1; i >= 0; i--) { const g = B[i]._g; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.drawImage(B[i + 1], 0, 0, B[i].width, B[i].height); }
    const g = D.l; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.26; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.drawImage(B[0], 0, 0, c.width, c.height); g.restore();
  }

  /* ---------- 맞는 순간의 빛 ---------- */
  const LT = []; let streak = null;
  function streakImg() {   // 가로로 길게 번지는 흰 빛줄기 (한 번만 그림)
    if (streak) return streak; const c = mk(), g = c.getContext('2d'); c.width = 256; c.height = 32; const a = g.createLinearGradient(0, 0, 256, 0); [[0, 0], [0.3, 0.12], [0.5, 1], [0.7, 0.12], [1, 0]].forEach(([p, v]) => a.addColorStop(p, `rgba(255,255,255,${v})`)); g.fillStyle = a; g.fillRect(0, 0, 256, 32);
    const b = g.createLinearGradient(0, 0, 0, 32); [[0, 0], [0.42, 0.16], [0.5, 1], [0.58, 0.16], [1, 0]].forEach(([p, v]) => b.addColorStop(p, `rgba(0,0,0,${v})`)); g.globalCompositeOperation = 'destination-in'; g.fillStyle = b; g.fillRect(0, 0, 256, 32); return (streak = c);
  }
  function light(x, y, r, col, k, life) { if (!on()) return; LT.push({ x, y, r, col, k: k || 1, t: 0, life: life || 0.55 }); if (LT.length > 6) LT.shift(); }
  function draw(g, dt, cell, rz, lim, who) {
    if (!on()) return; g.save(); g.globalCompositeOperation = 'lighter';
    (who || []).forEach(a => { const r = cell * a.r; g.globalAlpha = a.a; g.drawImage(MJ.glowSprite(a.col), a.x - r, a.y - r * 0.6, r * 2, r * 1.2); });
    for (let i = LT.length - 1; i >= 0; i--) {
      const e = LT[i]; e.t += dt; const u = e.t / e.life; if (u >= 1) { LT.splice(i, 1); continue; } const a = Math.pow(1 - u, 1.8) * e.k, r = Math.min(lim, e.r) * (0.55 + 0.45 * Math.min(1, u * 6));   // lim: 층 가장자리에서 빛이 네모나게 끊기지 않게
      g.globalAlpha = Math.min(1, 0.42 * a); g.drawImage(MJ.glowSprite(e.col), e.x - r, e.y - r, r * 2, r * 2);
      g.save(); g.translate(e.x, e.y); g.rotate(-(rz || 0)); const w = r * (1.5 + u * 0.9), h = r * 0.3 * (1 - u); g.globalAlpha = Math.min(1, a); g.drawImage(streakImg(), -w, -h, w * 2, h * 2); g.restore();
    }
    g.restore();
  }
  const busy = () => LT.length > 0;

  /* ---------- 공격 무대: 어두워지는 판 · 판 바깥 풍경 ---------- */
  const sky = new Map();
  function skyOf(id) {   // 스킨 배경 그림을 작게 한 장 (늘여서 쓰면 저절로 부드럽게 흐려짐)
    const n = ((MJ.VS && MJ.VS.BG[id]) || ['fort'])[0]; let c = sky.get(n); if (c) return c; const q = MJ.VS.img(n); if (!q.ok) return null;
    c = mk(); c.width = 260; c.height = 260; const g = c.getContext('2d'), im = q.im, z = Math.max(260 / im.naturalWidth, 260 / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z; g.imageSmoothingQuality = 'high'; g.drawImage(im, (260 - w) / 2, (260 - h) / 2, w, h);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(im, (260 - w) / 2, (260 - h) / 2, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;   // 뒤에서 은은히 비치게 밝힘
    const a = g.createRadialGradient(130, 120, 40, 130, 130, 190); a.addColorStop(0, 'rgba(8,4,16,0)'); a.addColorStop(1, 'rgba(8,4,16,.3)'); g.fillStyle = a; g.fillRect(0, 0, 260, 260); sky.set(n, c); return c;
  }
  function stage(wrap, first, before) {
    const s = document.createElement('canvas'), d = document.createElement('div'); s.className = 'bd-sky'; d.className = 'bd-dim'; s.width = s.height = 260; wrap.insertBefore(s, first); wrap.insertBefore(d, before); let sk = '', dk = -1, on3 = false, tr = '';
    return {
      sky(show, id, rx, rz) { if (show !== on3) { on3 = show; s.classList.toggle('on', show); } if (!show) return; if (sk !== id) { const c = skyOf(id); if (c) { sk = id; const g = s.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(c, 0, 0); } } const t = `translate(${(Math.sin(rz) * -7).toFixed(2)}%,${((0.45 - rx) * 9).toFixed(2)}%) scale(1.02)`; if (t !== tr) { tr = t; s.style.transform = t; } },
      dim(v) { v = Math.round(v * 20) / 20; if (v !== dk) { dk = v; d.style.opacity = v; } },
      el: [s, d],
    };
  }
  /* 판 그림의 밝기 (0~1) : 밝은 판은 더 어둡게 해야 빛이 보임 */
  function luma(src) { try { const c = mk(); c.width = c.height = 8; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, 8, 8); const p = g.getImageData(0, 0, 8, 8).data; let s = 0; for (let i = 0; i < p.length; i += 4) s += p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11; return s / 64 / 255; } catch (e) { return 0.5; } }
  const warm = id => { try { MJ.VS.img(((MJ.VS.BG[id]) || ['fort'])[0]); } catch (e) {} };
  return { on, dual, size, finish, light, draw, busy, stage, luma, warm };
})();
