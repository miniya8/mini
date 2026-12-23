/* =========================================================
 * v4.72 공격 카메라 곁들임 (MJ.CamFX) — 모두 DOM 요소의 transform·opacity 만 움직임(판을 다시 그리지 않음)
 *  bars   위아래 검은 띠 · panels 만화 칸(공격자·상대 얼굴) · crack 맞은 자리에서 화면이 갈라짐 · word 큰 글자
 *  만화 칸과 갈라짐은 1초 안에 사라짐
 * ========================================================= */
MJ.CamFX = (function () {
  const R = Math.random, aura = s => (MJ.CONFIG.sides[s] || {}).aura || '#fff';
  let bt = null, bb = null, bf = null, bk = -1, fk = -1;
  function bars(w, k, f) {
    if (k < 0.02) k = 0; k = Math.round(k * 100) / 100; f = f > 0.01 ? Math.round(f * 50) / 50 : 0; if (k === bk && f === fk) return;
    if (!bt || bt.parentElement !== w) { const mk = c => { const d = document.createElement('div'); d.className = c; w.appendChild(d); return d; }; bf = mk('cflash'); bt = mk('cbar t'); bb = mk('cbar b'); bk = fk = -1; }
    if (k !== bk) { bk = k; bt.style.transform = bb.style.transform = `scaleY(${k})`; bt.style.visibility = bb.style.visibility = k ? '' : 'hidden'; } if (f !== fk) { fk = f; bf.style.opacity = f; bf.style.visibility = f ? '' : 'hidden'; }
  }

  /* 얼굴 자리: 서 있는 자세의 맨 위에서 처음으로 넓어지는 곳(무기 끝은 가늘어서 걸러짐). 시트마다 한 번만 잼 */
  const HD = new Map(); let hc = null;
  function head(sp, im, A, fr, box) {
    if (box) return [box[0], box[1]]; const key = sp.sheet + A.row + '|' + fr; let v = HD.get(key); if (v) return v; const z = sp.fw / sp.frameW, w = 96, h = Math.round(96 * sp.frameH / sp.frameW), q = sp.frameW / w; if (!hc) hc = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); hc.canvas.width = w; hc.canvas.height = h; hc.drawImage(im, fr * sp.frameW * z, A.row * sp.frameH * z, sp.frameW * z, sp.frameH * z, 0, 0, w, h);
    const D = hc.getImageData(0, 0, w, h).data; v = [sp.frameW / 2, sp.frameH * 0.3]; const need = Math.max(5, w * 0.075), run = y => { let best = 0, bx = 0, n = 0; for (let x = 0; x <= w; x++) { if (x < w && D[(y * w + x) * 4 + 3] > 130) n++; else { if (n > best) { best = n; bx = x - n / 2; } n = 0; } } return [best, bx]; };
    for (let y = 0; y < h * 0.7; y++) { const a = run(y); if (a[0] < need) continue; const b = run(Math.min(h - 1, y + 3)), c = run(Math.min(h - 1, y + 6)); if (b[0] < need * 1.15 || c[0] < need * 1.2) continue; v = [c[1] * q, (y + 7) * q]; break; }
    HD.set(key, v); return v;
  }
  /* 만화 칸: 위 칸 = 공격자, 아래 칸 = 상대. 얼굴 둘레를 크게 */
  function face(c, [p, sp, skin, king], flip, an) {
    const W = c.width, H = c.height, g = c.getContext('2d'), S = MJ.CONFIG.sides[p.s], col = aura(p.s); const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, S.dark); gr.addColorStop(0.5, S.color); gr.addColorStop(1, S.dark); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const cx = W * (flip ? 0.7 : 0.3); g.save(); g.translate(cx, H * 0.5); g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + R() * 0.1, r0 = H * (0.75 + R() * 0.3); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a - 0.022) * W, Math.sin(a - 0.022) * W); g.lineTo(Math.cos(a + 0.022) * W, Math.sin(a + 0.022) * W); g.fill(); } g.restore();
    const im = sp && MJ.Assets.img(sp.sheet);
    try {
      if (im) { const [an, f] = sp.thumb, A = sp.anims[an], fr = MJ.PieceArt.frameOf(A, f), z = sp.fw / sp.frameW, [hx, hy] = head(sp, im, A, fr, p.t === 'K' && king && king.headBox), b = sp.frameH * 0.35, sx = (fr * sp.frameW) * z, k = H / b, dw = sp.frameW * k, dh = sp.frameH * k; g.save(); g.imageSmoothingQuality = 'high'; g.translate(cx, H * 0.5); if (flip) g.scale(-1, 1); g.drawImage(im, sx, A.row * sp.frameH * z, sp.frameW * z, sp.frameH * z, -hx * k, -(hy + b * 0.1) * k, dw, dh); g.restore(); }
      else MJ.PieceArt.draw(g, cx, H * 0.5, H * 0.4, p, { skin, king, aura: false, noSprite: true });
    } catch (e) {}
    g.font = `400 ${H * 0.3}px "Black Han Sans", sans-serif`; g.textAlign = flip ? 'left' : 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = H * 0.06; g.strokeStyle = 'rgba(0,0,0,.8)'; g.fillStyle = '#fff'; const nm = MJ.pieceName(p.s, p.t), tx = W * (flip ? 0.1 : 0.9); g.strokeText(nm, tx, H * 0.56); g.fillText(nm, tx, H * 0.56);
    g.strokeStyle = '#fff'; g.lineWidth = H * 0.035; g.globalAlpha = 0.9; g.strokeStyle = col;
  }
  function panels(w, A, V, sec) {
    if (!w) return; const W = w.clientWidth, H = w.clientHeight, d = Math.min(MJ.LITE ? 1.25 : 1.5, devicePixelRatio || 1), ms = Math.max(520, Math.min(1000, sec * 1000 + 60));
    [[A, 0], [V, 1]].forEach(([X, i]) => {
      const e = document.createElement('div'), c = document.createElement('canvas'); e.className = 'cpan'; e.style[i ? 'bottom' : 'top'] = '0'; e.style.clipPath = i ? 'polygon(0 24%, 100% 0, 100% 100%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 76%, 0 100%)'; c.width = Math.round(W * 1.08 * d); c.height = Math.round(H * 0.27 * d); face(c, X, !!i, i ? 'hit' : 'attack');
      const g = c.getContext('2d'), H2 = c.height; g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 7 * d; g.beginPath(); if (i) { g.moveTo(0, H2 * 0.25); g.lineTo(c.width, 0); } else { g.moveTo(0, H2); g.lineTo(c.width, H2 * 0.76); } g.stroke();
      e.appendChild(c); w.appendChild(e); const s = i ? 1 : -1, an = e.animate([{ transform: `translateX(${s * 110}%)`, easing: 'cubic-bezier(.1,.9,.3,1)' }, { transform: 'translateX(0)', offset: 0.24 }, { transform: `translateX(${-s * 1.6}%)`, offset: 0.78, easing: 'cubic-bezier(.6,0,.9,.4)' }, { transform: `translateX(${-s * 112}%)` }], { duration: ms, delay: i * 90, fill: 'both' }); const rm = () => { e.remove(); c.width = 0; }; an.onfinish = rm; setTimeout(rm, ms + 400);
    });
    try { MJ.Audio.play('whoosh', { vol: 0.45, rate: 1.25 }); } catch (e) {}
  }

  /* 화면 갈라짐: 모양은 세 가지를 한 번만 그려 두고 돌려 씀. 가운데(기물 자리)는 비워 둠 */
  const CR = []; function crackImg() {
    if (CR.length < 3) { const c = document.createElement('canvas'), Z = 512, g = c.getContext('2d'); c.width = c.height = Z; g.translate(Z / 2, Z / 2); g.lineCap = 'round'; const ray = []; for (let i = 0; i < 13; i++) { let a = i / 13 * 6.283 + R() * 0.32, r = 44; const pt = [[Math.cos(a) * r, Math.sin(a) * r]]; while (r < 236) { r += 24 + R() * 34; a += (R() - 0.5) * 0.2; pt.push([Math.cos(a) * r, Math.sin(a) * r]); } ray.push(pt); }
      const seg = (p, q, w, al) => { g.globalAlpha = al * 0.55; g.strokeStyle = '#05020a'; g.lineWidth = w + 2.4; g.beginPath(); g.moveTo(p[0] + 1.5, p[1] + 1.5); g.lineTo(q[0] + 1.5, q[1] + 1.5); g.stroke(); g.globalAlpha = al; g.strokeStyle = '#ffffff'; g.lineWidth = w; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); };
      ray.forEach((pt, k) => { pt.forEach((p, i) => { if (i) seg(pt[i - 1], p, 3.4 * (1 - i / pt.length) + 0.7, 1 - i / pt.length * 0.7); const o = ray[(k + 1) % 13][i]; if (o && i && i < 5 && R() < 0.62) seg(p, o, 1.1, 0.6 - i * 0.09); }); }); CR.push(c); return c; }
    return CR[(R() * 3) | 0];
  }
  function crack(w, x, y, s, img) {   // v4.76 img: 컨셉에 맞게 화면에 튀는 것 (없으면 유리 금)
    if (!w) return; const m = img || crackImg(), c = document.createElement('canvas'); c.className = 'ccrack'; c.width = c.height = 512; c.getContext('2d').drawImage(m, 0, 0); Object.assign(c.style, { left: x - s / 2 + 'px', top: y - s / 2 + 'px', width: s + 'px', height: s + 'px' }); w.appendChild(c); const a0 = R() * 360;
    c.animate([{ transform: `rotate(${a0}deg) scale(.2)`, opacity: 1, easing: 'cubic-bezier(.1,.9,.2,1)' }, { transform: `rotate(${a0}deg) scale(1)`, opacity: 0.9, offset: 0.14 }, { transform: `rotate(${a0}deg) scale(1.02)`, opacity: 0.75, offset: 0.55 }, { transform: `rotate(${a0}deg) scale(1.1)`, opacity: 0 }], { duration: 850, fill: 'both' }); setTimeout(() => { c.remove(); c.width = 0; }, 880);
  }
  function word(w, txt) {
    if (!w) return; const e = document.createElement('div'); e.className = 'cword'; e.textContent = txt; w.appendChild(e);
    e.animate([{ transform: 'translate(-50%,-50%) scale(3) rotate(-10deg)', opacity: 0, easing: 'cubic-bezier(.2,1.5,.4,1)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-4deg)', opacity: 1, offset: 0.16 }, { transform: 'translate(-50%,-50%) scale(1.06) rotate(-4deg)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%,-90%) scale(1.1) rotate(-4deg)', opacity: 0 }], { duration: 1500, fill: 'both' }); setTimeout(() => e.remove(), 1520);
    try { MJ.Audio.play('thunder', { vol: 0.4 }); } catch (x) {}
  }
  function tag(w, txt, big) {   // v4.74 '치명타!' '필살!' — 왼쪽 위 모서리에 비스듬히 미끄러져 들어옴
    if (!w) return; const o = w.querySelector('.ctag'); if (o) o.remove(); const e = document.createElement('div'); e.className = 'ctag' + (big ? ' big' : ''); e.innerHTML = '<b></b>'; e.firstChild.textContent = txt; w.appendChild(e);
    e.animate([{ transform: 'translateX(-110%) rotate(-6deg)', easing: 'cubic-bezier(.1,1.2,.3,1)' }, { transform: 'translateX(0) rotate(-6deg)', offset: 0.18 }, { transform: 'translateX(2%) rotate(-6deg)', opacity: 1, offset: 0.78 }, { transform: 'translateX(14%) rotate(-6deg)', opacity: 0 }], { duration: 1250, fill: 'both' }); setTimeout(() => e.remove(), 1270);
  }
  return { bars, panels, crack, word, tag };
})();
