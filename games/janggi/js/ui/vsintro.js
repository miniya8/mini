/* =========================================================
 * v4.72 대국 시작 컷인 (MJ.VS)
 *  war  전장   : 노을 진 성문 앞, 깃발·불화살·두 군대의 돌격과 충돌
 *  fight 격투  : 경기장, 두 왕을 번갈아 크게 비추고 기운을 끌어올려 맞부딪힘 · 체력 막대
 *  ink  수묵화 : 붓질이 지나가며 조선 산수화가 드러나고 두 왕이 먹에서 색으로 살아남
 *  skin 스킨   : 고른 스킨에 어울리는 배경 둘이 비스듬히 맞닿고, 기운이 가운데서 밀고 당김
 *  배경 그림은 DOM(그래픽 장치가 확대·이동), 캐릭터·입자만 캔버스에 그림. 길이 4.6초, 누르면 건너뜀
 *  새 스킨을 넣으면 BG 표에 한 줄 [배경, 흩날림] (없으면 fort)
 *  그림 출처(모두 CC0·공개): Poly Haven 360 사진, 클리블랜드 미술관 <사계산수도>(조선), NASA 성운
 * ========================================================= */
MJ.VS = (function () {
  const TAU = Math.PI * 2, R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), outE = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3), io = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const H$ = () => MJ.Scene._h, aura = s => (MJ.CONFIG.sides[s] || {}).aura || '#ffd36b';
  const BG = {
    warlord: ['fort', 'ember'], gundam: ['space', 'star'], wuxia: ['mist', 'leaf'], bleach: ['night', 'star'], greek: ['greek', 'gold'], mukbang: ['neon', 'confetti'], demon: ['night', 'ember'], jujutsu: ['night', 'spirit'],
    soccer2: ['stadium', 'confetti'], base2: ['stadium', 'confetti'], kof2: ['neon', 'ember'], hero2: ['neon', 'star'], doll2: ['dream', 'heart'], dessert: ['dream', 'confetti'], origami: ['dream', 'petal'], steampunk: ['gear', 'ember'],
    zodiac: ['space', 'star'], paladin: ['church', 'gold'], xmas: ['snow', 'snow'], beasts: ['mist', 'gold'], dragons: ['lava', 'ember'], cards: ['casino', 'confetti'], halloween: ['night', 'bat'], magical: ['space', 'heart'],
    joseon: ['palace', 'petal'], clockwork: ['gear', 'gold'], splash: ['sea', 'bubble'], hanbok: ['palace', 'petal'], meteor: ['space', 'ember'], meteorw: ['space', 'ember'],
  };
  const STY = ['war', 'fight', 'ink', 'skin'], NAME = { auto: '번갈아 나오기', war: '전장', fight: '격투 게임', ink: '수묵화', skin: '스킨 배경' };
  const skinOf = (L, s) => { const c = {}; Object.entries((L.skins || {})[s] || {}).forEach(([, v]) => { c[v] = (c[v] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; };
  const bgOf = (L, s) => BG[skinOf(L, s)] || ['fort', 'ember'];
  const imgs = new Map();
  function img(n) { let o = imgs.get(n); if (o) return o; const im = new Image(); o = { im, ok: false, p: null }; o.p = new Promise(r => { im.onload = () => { o.ok = true; r(); }; im.onerror = () => { imgs.delete(n); r(); }; }); MJ.Preload.src(im, `assets/images/ui/vs/${n}.webp`); imgs.set(n, o); return o; }
  let last = '', next = null;
  function choose(L, w) { w = w || MJ.Store.get().loadout.intro; if (STY.includes(w)) return w; const q = STY.filter(s => s !== last); return q[(R() * q.length) | 0]; }
  function need(st, L) { return st === 'war' ? ['fort'] : st === 'fight' ? ['arena'] : st === 'ink' ? ['ink'] : [bgOf(L, 'cho')[0], bgOf(L, 'han')[0]]; }
  /* 대국이 시작되기 전에 미리 고르고 그림을 불러 둠 */
  function prepare(L) { try { const s = choose(L); next = { s, L }; need(s, L).forEach(img); warm(L); } catch (e) {} }

  /* ---------- 미리 그려 두는 조각 ---------- */
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  function flag(side, h) {   // 깃발 천
    const w = h * 0.72, c = mk(w * 1.5, h * 1.5), g = c.getContext('2d'), S = MJ.CONFIG.sides[side]; g.scale(1.5, 1.5);
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, S.color); gr.addColorStop(1, S.dark); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffd36b'; g.lineWidth = h * 0.035; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9); g.fillStyle = '#ffe9b0'; g.font = `900 ${h * 0.52}px "Noto Serif KR", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(side === 'cho' ? '楚' : '漢', w / 2, h * 0.52);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(w, h * (i / 9)); g.lineTo(w - h * (0.03 + R() * 0.09), h * ((i + 0.5) / 9)); g.lineTo(w, h * ((i + 1) / 9)); g.fill(); }
    c._w = w; c._h = h; return c;
  }
  function drawFlag(g, F, x, y, h, now, dir, ph) {   // 세로로 잘라 물결치게
    g.strokeStyle = '#3a2412'; g.lineWidth = h * 0.05; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * 2.1); g.stroke(); g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(x, y - h * 2.13, h * 0.055, 0, TAU); g.fill();
    const N = 12, sw = F.width / N, dw = F._w / N; let px = x;
    for (let i = 0; i < N; i++) { const u = i / N, dy = Math.sin(now / 210 + ph - u * 5) * h * 0.09 * u, wd = dw * (0.92 - 0.1 * Math.cos(now / 210 + ph - u * 5)), n = dir > 0 ? i : N - 1 - i; g.drawImage(F, n * sw, 0, sw, F.height, dir > 0 ? px : px - wd, y - h * 2.05 + dy, wd + 0.6, h); px += dir * wd; }
  }
  function blot(r, col) { const c = mk(r * 2.6, r * 2.6), g = c.getContext('2d'), m = r * 1.3; g.fillStyle = col; g.beginPath(); const f = [R() * 7, R() * 7, R() * 7, R() * 7]; for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, q = r * (0.74 + 0.1 * Math.sin(a * 3 + f[0]) + 0.06 * Math.sin(a * 7 + f[1]) + 0.045 * Math.sin(a * 16 + f[2]) + 0.03 * Math.max(0, Math.sin(a * 29 + f[3]))); g[i ? 'lineTo' : 'moveTo'](m + Math.cos(a) * q, m + Math.sin(a) * q); } g.fill(); for (let i = 0; i < 26; i++) { const a = R() * TAU, d = r * (0.85 + R() * 0.42); g.globalAlpha = 0.5 + R() * 0.5; g.beginPath(); g.arc(m + Math.cos(a) * d, m + Math.sin(a) * d, r * (0.012 + R() * 0.05), 0, TAU); g.fill(); } return c; }
  /* 왕 한 자세를 큰 그림 한 장으로 (mono = 먹색) */
  function still(U, h, now, mono, flip, q) {
    const s = h * 2, c = mk(s * q, s * q), g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingQuality = 'high'; H$().draw(g, U, s / 2, s * 0.8, h, now, { flip, floor: false });
    if (mono) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; const k = mk(c.width, c.height); k.getContext('2d').drawImage(c, 0, 0); g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8a8078'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(k, 0, 0); }
    c._s = s; return c;
  }

  /* ---------- 흩날림 (스킨마다 다름) ---------- */
  const COL = { petal: ['#ffc2d8', '#ff9fc2'], leaf: ['#b8d47a', '#e2b45c'], ember: ['#ffb04a', '#ff6a2a'], star: ['#ffffff', '#a8d4ff'], gold: ['#ffe9a8', '#ffd36b'], snow: ['#ffffff', '#dcecff'], spirit: ['#8a7bff', '#5fd8ff'], heart: ['#ff8fc0', '#ffd0ea'], confetti: ['#ff5f7a', '#ffd34d', '#5fd8ff', '#8dff9a'], bubble: ['#d8f6ff', '#9fe6ff'], bat: ['#1a0f26', '#2b1638'] };
  function drift(g, D, dt, now, glow) {
    g.save();
    D.forEach(p => {
      p.t += dt; const up = p.k === 'ember' || p.k === 'bubble' || p.k === 'spirit' || p.k === 'heart' || p.k === 'gold';
      p.x += (p.vx + Math.sin(now / 600 + p.ph) * 16) * dt; p.y += (up ? -p.v : p.k === 'star' ? p.v * 0.15 : p.v) * dt; if (p.y > p.y1) p.y = p.y0; if (p.y < p.y0) p.y = p.y1; if (p.x < p.x0) p.x = p.x1; if (p.x > p.x1) p.x = p.x0;
      const s = p.s, a = 0.55 + 0.45 * Math.sin(now / 260 + p.ph * 3); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, p.t * 2) * 0.9; g.fillStyle = p.c;
      if (p.k === 'petal' || p.k === 'leaf') { g.save(); g.translate(p.x, p.y); g.rotate(now / 500 + p.ph); g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(now / 380 + p.ph))); g.beginPath(); g.ellipse(0, 0, s, s * 0.6, 0, 0, TAU); g.fill(); g.restore(); }
      else if (p.k === 'confetti') { g.save(); g.translate(p.x, p.y); g.rotate(now / 260 + p.ph); g.fillRect(-s * 0.7, -s * 0.35 * Math.abs(Math.sin(now / 170 + p.ph)), s * 1.4, s * 0.8 * Math.abs(Math.sin(now / 170 + p.ph)) + 0.6); g.restore(); }
      else if (p.k === 'bubble') { g.strokeStyle = p.c; g.lineWidth = 1.4; g.beginPath(); g.arc(p.x, p.y, s, 0, TAU); g.stroke(); g.globalAlpha *= 0.8; g.beginPath(); g.arc(p.x - s * 0.35, p.y - s * 0.35, s * 0.2, 0, TAU); g.fill(); }
      else if (p.k === 'bat') { const f = Math.sin(now / 80 + p.ph) * 0.6, z = s * 2.1; g.beginPath(); g.moveTo(p.x, p.y + z * 0.25); g.quadraticCurveTo(p.x - z * 0.5, p.y - z * f, p.x - z, p.y - z * f * 0.6); g.quadraticCurveTo(p.x - z * 0.45, p.y - z * f * 0.2 - z * 0.05, p.x, p.y - z * 0.18); g.quadraticCurveTo(p.x + z * 0.45, p.y - z * f * 0.2 - z * 0.05, p.x + z, p.y - z * f * 0.6); g.quadraticCurveTo(p.x + z * 0.5, p.y - z * f, p.x, p.y + z * 0.25); g.fill(); }
      else if (p.k === 'heart') { g.save(); g.translate(p.x, p.y); g.scale(s / 10, s / 10); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-14, -2, -6, -12, 0, -4); g.bezierCurveTo(6, -12, 14, -2, 0, 8); g.fill(); g.restore(); }
      else { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; const z = s * 1.7; g.drawImage(glow(p.c), p.x - z, p.y - z, z * 2, z * 2); }
    });
    g.restore();
  }
  function driftOf(k, n, x0, y0, x1, y1) { const c = COL[k] || COL.gold; return Array.from({ length: n }, (_, i) => ({ k, x0, y0, x1, y1, x: mix(x0, x1, R()), y: mix(y0, y1, R()), vx: (R() - 0.3) * 40, v: 26 + R() * 60, s: 3.5 + R() * 4.5, c: c[i % c.length], ph: R() * 7, t: -R() * 0.5 })); }

  /* ---------- 시작 ----------
     o = { left, right (진영), info: { cho: {name, who, quote}, han: … } }, cb = { ready(), clash(), end() } */
  function play(el, L, o, cb) {
    const h = H$(), st = o.style ? choose(L, o.style) : next && next.L === L ? next.s : choose(L), T = 4.6, CL = 2.1; next = null; last = st;
    const W = innerWidth, H = el.clientHeight || innerHeight, wide = W > H * 1.05, d = Math.min(MJ.LITE ? 1.25 : 1.75, devicePixelRatio || 1), nd = need(st, L);
    el.classList.add('v3', 'k-' + st); MJ.hdForce = (navigator.deviceMemory || 4) >= 6;   // 컷인은 캐릭터가 크게 나와 폰에서도 고화질로
     el.style.setProperty('--ca', aura(o.left)); el.style.setProperty('--cb', aura(o.right));
    const plate = (s, cls) => { const I = o.info[s], p = document.createElement('div'); p.className = 'vplate ' + cls; p.style.setProperty('--c', aura(s)); p.style.setProperty('--cd', MJ.CONFIG.sides[s].dark); p.innerHTML = '<small></small><b></b><u><i></i></u><q></q>'; p.children[0].textContent = `${MJ.CONFIG.sides[s].name} · ${I.who}`; p.children[1].textContent = I.name; p.children[3].textContent = I.quote; return p; };
    el.innerHTML = (st === 'skin' ? '<div class="vb a"><i></i></div><div class="vb b"><i></i></div>' : '<div class="vb"><i></i></div>') + (st === 'ink' ? '<canvas class="vcov"></canvas>' : st === 'fight' ? '<div class="vray"></div>' : st === 'war' ? '<div class="vfog"></div><div class="vfog two"></div>' : '') + '<canvas class="vcv"></canvas>';
    el.appendChild(plate(o.left, 'a')); el.appendChild(plate(o.right, 'b'));
    el.insertAdjacentHTML('beforeend', `<div class="vmark">${st === 'ink' ? '대결' : '<b>VS</b>'}</div>${st === 'ink' ? '<div class="vseal">결투</div>' : ''}<div class="vfl"></div><div class="skip">눌러서 건너뛰기</div>`);
    const vb = [...el.querySelectorAll('.vb i')], order = st === 'skin' ? [bgOf(L, o.left)[0], bgOf(L, o.right)[0]] : nd; order.forEach((n, i) => { const q = img(n), put = () => { if (q.ok && vb[i]) { vb[i].style.backgroundImage = `url("${q.im.src}")`; vb[i].classList.add('on'); } }; q.ok ? put() : q.p.then(put); });
    const c = el.querySelector('.vcv'), g = c.getContext('2d'); c.width = Math.round(W * d); c.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    const KL = h.unit(o.left, 'K', L), KR = h.unit(o.right, 'K', L), ty = MJ.LITE ? ['R', 'H', 'C', 'P'] : ['R', 'H', 'C', 'E', 'A', 'P'], a = st === 'war' || st === 'skin' ? ty.map(t => h.unit(o.left, t, L)) : [], b = st === 'war' || st === 'skin' ? ty.map(t => h.unit(o.right, t, L)) : [], all = [KL, KR, ...a, ...b];
    const X = { g, W, H, wide, L, o, KL, KR, a, b, P: [], B: [], el, h, CL, T, d, sh: 0, hit: false, flags: null, D: [], A: [], S: {} };
    SC[st].init && SC[st].init(X); const w0 = performance.now(); let t0 = 0, lastT = 0, good = 0, prev = 0, ended = false; const cue = SC[st].cue.slice();
    (function frame(now) {
      if (!el.isConnected || el.classList.contains('out')) { MJ.hdForce = false; if (!el.isConnected) c.width = 0; else setTimeout(() => { c.width = 0; }, 500); return; } requestAnimationFrame(frame); if (!now) return;
      if (!t0) { good = now - prev < 45 && cb.ready() && all.every(h.ready) && [KL, KR].every(U => { const q = MJ.kingHD(U.king, U.side); return !q || MJ.Assets.img(q.sheet); }) && order.every(n => img(n).ok) ? good + 1 : 0; prev = now; if (good < 3 && now - w0 < 1700) return; t0 = now; el.classList.add('go'); }
      const t = (now - t0) / 1000; if (!ended && t >= T) { ended = true; cb.end(); }
      if (MJ.LITE && now - lastT < 15) return; const dt = Math.min(0.06, (now - (lastT || now)) / 1000); lastT = now;
      while (cue.length && t >= cue[0][0]) { const q = cue.shift(); try { MJ.Audio.play(q[1], q[2] || {}); } catch (e) {} }
      g.clearRect(0, 0, W, H); g.save(); if (X.sh > 0) { g.translate((R() - 0.5) * X.sh, (R() - 0.5) * X.sh); X.sh = Math.max(0, X.sh - dt * 40); }
      if (!X.hit && t >= CL) { X.hit = true; X.sh = 20; el.classList.add('hit'); cb.clash(); SC[st].hit(X, now); }
      SC[st].draw(X, t, dt, now); h.parts(g, X.P, dt); h.bolts(g, X.B, dt, Math.max(2, W * 0.005), '#cfe0ff'); g.restore();
    })(0);
    return st;
  }

  /* ---------- 장면 ---------- */
  const boom = (X, x, y, s, n) => { const { h, W, P, B, o } = X; h.spark(P, x, y, n || (MJ.LITE ? 50 : 95), s, ['#ffffff', aura(o.left), aura(o.right), '#ffd36b'], { s: s * 0.018, life: 1 }); [-0.32, 0.04, 0.34].forEach(k => B.push(h.bolt(W * (0.5 + k), -10, x, y, W * 0.14))); X.boomT = 0; X.bx = x; X.by = y; };
  const rings = (X, t, r) => { const q = (t - X.CL) / 0.9; X.h.ring(X.g, X.bx, X.by, q, r, '#ffe9b0', r * 0.05); X.h.ring(X.g, X.bx, X.by, q * 1.35 - 0.2, r * 0.75, '#ffffff', r * 0.03); };
  function fireBoom(X, now) { const im = MJ.GFX4 && MJ.GFX4.drawSmoke; if (!im || !MJ.GFX4.ready()) return; const u = (now - X.boomAt) / 1100; if (u < 0 || u >= 1) return; X.g.save(); X.g.globalAlpha = 0.8 * (1 - u); try { for (let i = -1; i < 2; i++) MJ.GFX4.drawSmoke(X.g, '#d8b98a', i & 1, clamp(u + i * 0.06, 0, 0.99), X.bx + i * X.W * 0.14, X.by, X.W * 0.13); } catch (e) {} X.g.restore(); }
  const flames = (X, col, x, y, s, now, n) => { if (!MJ.GFX4 || !MJ.GFX4.drawFlame) return; const g = X.g; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { try { MJ.GFX4.drawFlame(g, col, i * 0.31, now, x + (i - (n - 1) / 2) * s * 0.5, y + Math.abs(i - (n - 1) / 2) * s * 0.08, s); } catch (e) {} } g.restore(); };

  const SC = {
    war: {
      cue: [[0.02, 'warhorn', { vol: 0.75 }], [0.05, 'warcall', { vol: 0.6 }], [0.3, 'march', { vol: 0.5, wet: 0.5 }], [0.95, 'arrows', { vol: 0.6 }], [1.12, 'arrows', { vol: 0.5, rate: 1.15 }], [1.3, 'fire', { vol: 0.4 }], [1.35, 'arrows', { vol: 0.5, rate: 0.9 }]],
      init(X) {
        const { W, H } = X; X.gy = H * (X.wide ? 0.88 : 0.84); X.uh = Math.min(H * 0.2, W * 0.26); X.kh = Math.min(H * 0.36, W * 0.44); X.fh = Math.min(H * 0.13, W * 0.17); X.flags = [flag(X.o.left, X.fh), flag(X.o.right, X.fh)];
        X.D = driftOf('ember', MJ.LITE ? 22 : 44, 0, H * 0.25, W, H); for (let i = 0; i < (MJ.LITE ? 16 : 30); i++) { const s = i % 2 ? 1 : -1; X.A.push({ s, t: 0.95 + R() * 0.75, d: 0.72 + R() * 0.2, x0: s > 0 ? -20 : W + 20, x1: W / 2 + s * W * (0.05 + R() * 0.4), h: H * (0.32 + R() * 0.2), y: X.gy - X.uh * (0.05 + R() * 0.3) }); }
      },
      hit(X, now) { const y = X.gy - X.uh * 0.45; boom(X, X.W / 2, y, X.uh * 3.4); X.boomAt = now; ['clash', 'bigboom', 'thunder'].forEach((k, i) => MJ.Audio.play(k, { vol: [0.9, 0.9, 0.4][i], wet: 0.7 })); },
      draw(X, t, dt, now) {
        const { g, W, H, h, CL, gy, uh, kh, fh } = X;
        // 뒤편: 깃발과 왕
        const inn = outE((t - 0.1) / 0.8);
        [[0, 1, X.KL], [1, -1, X.KR]].forEach(([i, s, K]) => {
          const e = s > 0 ? 0 : W; for (let k = 0; k < 3; k++) drawFlag(g, X.flags[i], e + s * (W * (0.05 + k * 0.145) - (1 - inn) * W * 0.5), gy - uh * (0.55 - k * 0.07), fh * (1 - k * 0.1), now, s, k * 1.7 + i);
          const kx = e + s * (W * 0.23 - (1 - outE((t - 0.25) / 0.7)) * W * 0.6); if (t > 1 && !K._w) { K._w = 1; h.act(K, 'attack', now); } if (X.hit && t > 3 && K._w < 2) { K._w = 2; h.act(K, 'dance', now); } h.draw(g, K, kx, gy - uh * 0.42, kh, now, { flip: s < 0, lit: true, rate: 1.1 });
        });
        // 불화살
        g.lineCap = 'round'; X.A.forEach(q => { const u = (t - q.t) / q.d; if (u <= 0 || u >= 1) return; const f = v => [mix(q.x0, q.x1, v), mix(gy - uh * 1.1, q.y, v) - Math.sin(v * Math.PI) * q.h], [x, y] = f(u), [x2, y2] = f(Math.max(0, u - 0.045)); g.strokeStyle = '#2a1a0e'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x, y); g.stroke(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,150,50,.5)'; g.lineWidth = 5; const [x3, y3] = f(Math.max(0, u - 0.1)); g.beginPath(); g.moveTo(x3, y3); g.lineTo(x, y); g.stroke(); const z = uh * 0.13; g.drawImage(MJ.glowSprite('#ffa03a'), x - z, y - z, z * 2, z * 2); g.globalCompositeOperation = 'source-over'; });
        // 두 군대
        const u = clamp((t - 0.35) / (CL - 0.35), 0, 1), kb = X.hit ? Math.sin(Math.min(1, (t - CL) / 0.55) * Math.PI) * uh * 0.3 : 0, run = u * 0.55 + Math.pow(u, 3) * 0.45;
        for (let row = 0; row < 2; row++) for (let i = X.a.length - 1; i >= 0; i--) { if (i % 2 !== row) continue; [[X.a[i], 1], [X.b[i], -1]].forEach(([U, s]) => {
          const x0 = (s > 0 ? -uh * 0.5 : W + uh * 0.5) - s * i * uh * 0.5, x1 = W / 2 - s * (uh * 0.32 + i * uh * 0.46 + kb), x = mix(x0, x1, run), y = gy + uh * (row ? 0.34 : 0.12);
          if (!X.hit && U.an !== 'move' && t > 0.3) h.act(U, 'move', now - i * 60); if (X.hit && U.an === 'move') h.act(U, i % 3 === 2 ? 'dance' : 'attack', now - i * 40); if (X.hit && t < 4.2 && U.an === 'idle' && R() < 0.03) h.act(U, 'attack', now);
          if (!X.hit && R() < 0.16) h.dust(X.P, x - s * uh * 0.2, y, uh * 0.36); h.draw(g, U, x, y, uh, now, { flip: s < 0, rate: 1.4 }); }); }
        if (X.hit) { rings(X, t, W * 0.75); fireBoom(X, now); } drift(g, X.D, dt, now, MJ.glowSprite);
      },
    },
    fight: {
      cue: [[0.02, 'deepwh', { vol: 0.7 }], [0.12, 'hit1', { vol: 0.5, wet: 0.6 }], [0.68, 'deepwh', { vol: 0.65, rate: 1.12 }], [0.82, 'hit1', { vol: 0.5, wet: 0.6 }], [1.35, 'riser', { vol: 0.4, rate: 1.4 }]],
      init(X) { const { W, H } = X; X.kh = Math.min(H * (X.wide ? 0.66 : 0.46), W * 0.62); X.gy = H * (X.wide ? 0.95 : 0.86); X.D = driftOf('confetti', MJ.LITE ? 26 : 50, 0, 0, W, H); },
      hit(X, now) { boom(X, X.W / 2, X.gy - X.kh * 0.5, X.kh * 1.9, MJ.LITE ? 70 : 130); X.boomAt = now; ['clash', 'bigboom', 'slam', 'fire'].forEach((k, i) => MJ.Audio.play(k, { vol: [0.95, 0.85, 0.7, 0.5][i], wet: 0.7, delay: i === 3 ? 0.15 : 0 })); },
      draw(X, t, dt, now) {
        const { g, W, H, h, CL, kh, gy } = X;
        // 화면: 왼쪽 왕 확대 → 오른쪽 왕 확대 → 둘 다
        const xl = W * 0.27, xr = W * 0.73, u1 = io((t - 0.58) / 0.22), u2 = io((t - 1.25) / 0.3), z = mix(1.75, 1, u2), fx = mix(mix(xl, xr, u1), W / 2, u2), fy = mix(gy - kh * 0.62, H / 2, u2);
        g.save(); g.translate(W / 2, mix(H * 0.5, H / 2, u2)); g.scale(z, z); g.translate(-fx, -fy);
        const lun = io((t - 1.72) / (CL - 1.72)), bk = X.hit ? outE((t - CL) / 0.4) : 0, go = (lun - bk) * W * 0.14;
        [[X.KL, xl, 1, aura(X.o.left), 0.05], [X.KR, xr, -1, aura(X.o.right), 0.7]].forEach(([K, x, s, col, ts]) => {
          const inn = outE((t - ts) / 0.35), xx = x + s * go - s * (1 - inn) * W * 0.9; if (inn <= 0) return;
          const pw = clamp((t - ts) / 1.2, 0, 1); flames(X, col, xx, gy + kh * 0.05, kh * (0.5 + 0.25 * pw), now, 3); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * pw; g.drawImage(MJ.glowSprite(col), xx - kh * 0.75, gy - kh * 1.25, kh * 1.5, kh * 1.6); g.restore();
          if (t > ts + 0.25 && !K._w) { K._w = 1; h.act(K, 'dance', now); } if (t > 1.72 && K._w < 2) { K._w = 2; h.act(K, 'attack', now); } if (t > 3 && K._w < 3) { K._w = 3; h.act(K, K.sp && K.sp.anims.taunt ? 'taunt' : 'dance', now); }
          h.draw(g, K, xx, gy, kh, now, { flip: s < 0, lit: true, rate: K._w === 2 ? 1.6 : 1 });
          if (R() < 0.25) X.P.push({ x: W / 2 + (xx + (R() - 0.5) * kh * 0.6 - fx) * z, y: H * 0.5 + (gy - fy) * z, vx: (R() - 0.5) * 30, vy: -120 - R() * 160, g: -30, t: 0, life: 0.8, s: 4 + R() * 5, c: col });
        });
        g.restore();
        if (t < 1.4) { g.save(); g.globalAlpha = 0.5 * (1 - u2); g.strokeStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const y = ((i * 61.7) % 100) / 100 * H, x = ((now * 2.4 + i * 211) % (W * 1.7)) - W * 0.35, r = t < 0.7 ? x : W - x; g.moveTo(r, y); g.lineTo(r + (t < 0.7 ? -1 : 1) * W * 0.28, y); } g.lineWidth = 2; g.stroke(); g.restore(); }
        if (X.hit) { rings(X, t, W * 0.8); fireBoom(X, now); flames(X, '', W / 2, H * 0.5 + W * 0.1, Math.min(W * 0.3, H * 0.26), now, 5); drift(g, X.D, dt, now, MJ.glowSprite); }
      },
    },
    ink: {
      cue: [[0.02, 'ink', { vol: 0.8 }], [0.3, 'ink', { vol: 0.6, rate: 1.2 }], [0.6, 'ink', { vol: 0.6, rate: 0.9 }], [1.05, 'whoosh', { vol: 0.35, rate: 0.8 }], [1.4, 'riser', { vol: 0.25 }]],
      init(X) {
        const { W, H, d, el } = X, c = el.querySelector('.vcov'), q = 1; c.width = Math.round(W * q); c.height = Math.round(H * q); X.cov = c.getContext('2d'); X.cov.setTransform(q, 0, 0, q, 0, 0); X.cov.fillStyle = '#efe2c8'; X.cov.fillRect(0, 0, W, H);
        X.kh = Math.min(H * (X.wide ? 0.58 : 0.4), W * 0.54); X.gy = H * (X.wide ? 0.93 : 0.83); X.bl = [blot(X.kh * 0.55, '#17120f'), blot(X.kh * 0.4, '#1f1815'), blot(X.kh * 0.24, '#17120f')]; X.S.done = 0; X.ink = [];
      },
      hit(X) { const { W, H, kh, gy } = X; X.bx = W / 2; X.by = gy - kh * 0.55; for (let i = 0; i < 26; i++) { const a = R() * TAU, v = kh * (0.8 + R() * 2.2); X.ink.push({ x: X.bx, y: X.by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: kh * (0.01 + R() * 0.035), t: 0 }); } ['ink', 'slam', 'hit3'].forEach((k, i) => MJ.Audio.play(k, { vol: [0.9, 0.7, 0.6][i], wet: 0.6 })); },
      draw(X, t, dt, now) {
        const { g, W, H, h, CL, kh, gy, cov } = X;
        // 붓질 다섯 번: 덮은 종이를 지워 산수화가 드러남 (지운 자리는 그대로 남아 매번 새로 그리지 않음)
        const N = 5; if (X.S.done < N) { cov.globalCompositeOperation = 'destination-out'; for (let i = 0; i < N; i++) { const u0 = X.S['s' + i] || 0, u1 = io((t - 0.05 - i * 0.16) / 0.42); if (u1 <= u0) continue; const th = H / N * 1.25, dir = i % 2 ? -1 : 1, n = Math.ceil((u1 - u0) * 60); for (let k = 0; k < n; k++) { const v = mix(u0, u1, (k + 1) / n), x = dir > 0 ? v * W * 1.15 - W * 0.07 : W * 1.07 - v * W * 1.15, y = H * ((i + 0.5) / N) + (v - 0.5) * H * 0.07 * dir + Math.sin(v * 5 + i) * H * 0.012; for (let q = 0; q < 9; q++) { const yy = y + (q / 8 - 0.5) * th * (0.96 + R() * 0.1), r = th * (0.07 + R() * 0.05); cov.globalAlpha = 0.8; cov.beginPath(); cov.ellipse(x + (R() - 0.5) * th * 0.25, yy, r * 1.6, r, 0, 0, TAU); cov.fill(); } } X.S['s' + i] = u1; if (u1 >= 1) X.S.done++; } if (X.S.done >= N) X.el.querySelector('.vcov').style.opacity = 0; }
        [[X.KL, W * 0.26, 1, 0.75], [X.KR, W * 0.74, -1, 0.95]].forEach(([K, x, s, ts], i) => {
          const e = outE((t - ts) / 0.35); if (e <= 0) return; const q = X.bl[i]; g.save(); g.globalAlpha = 0.85 * (1 - 0.55 * io((t - ts - 0.4) / 0.6)); g.translate(x, gy - kh * 0.45); g.rotate(i * 1.3); g.scale(e, e); g.drawImage(q, -kh * 0.8, -kh * 0.8, kh * 1.6, kh * 1.6); g.restore();
          if (!K._m && h.ready(K)) { K._m = still(K, kh, now, true, s < 0, X.d * 1.2); }
          const col = io((t - ts - 0.45) / 0.55), xx = x + (X.hit ? s * Math.sin(Math.min(1, (t - CL) / 0.4) * Math.PI) * W * 0.05 : 0); if (col < 1 && K._m) { g.globalAlpha = Math.min(1, e * 1.3) * (1 - col * 0.9); g.drawImage(K._m, xx - K._m._s / 2, gy - K._m._s * 0.8, K._m._s, K._m._s); g.globalAlpha = 1; }
          if (col > 0) { if (t > CL - 0.45 && !K._w) { K._w = 1; h.act(K, 'attack', now); } if (t > 3.1 && K._w < 2) { K._w = 2; h.act(K, 'dance', now); } h.draw(g, K, xx, gy, kh, now, { flip: s < 0, alpha: col, floor: false }); }
        });
        if (X.hit) { const e = outE((t - CL) / 0.25), z = kh * 0.9 * e; g.save(); g.globalAlpha = 0.9; g.translate(W / 2, H * (X.wide ? 0.33 : 0.285)); const zz = Math.min(W * 0.36, z * 0.8); g.drawImage(X.bl[1], -zz, -zz * 0.55, zz * 2, zz * 1.1); g.restore(); g.fillStyle = '#17120f'; X.ink.forEach(p => { p.t += dt; const k = Math.max(0, 1 - p.t * 2.6); p.x += p.vx * dt * k; p.y += p.vy * dt * k; g.globalAlpha = clamp(3 - p.t * 1.4, 0, 0.9); g.beginPath(); g.ellipse(p.x, p.y, p.s * (1 + k), p.s, Math.atan2(p.vy, p.vx), 0, TAU); g.fill(); }); g.globalAlpha = 1; }
      },
    },
    skin: {
      cue: [[0.02, 'deepwh', { vol: 0.6 }], [0.3, 'march', { vol: 0.5, wet: 0.4 }], [0.9, 'riser', { vol: 0.4 }], [1.75, 'skill', { vol: 0.5 }]],
      init(X) {
        const { W, H, wide } = X; X.seam = x => wide ? 0 : H * (0.56 - 0.12 * x / W);
        X.kh = Math.min(H * (wide ? 0.6 : 0.34), W * (wide ? 0.34 : 0.5)); X.uh = X.kh * 0.56; const n = MJ.LITE ? 20 : 38;
        X.D = wide ? driftOf(bgOf(X.L, X.o.left)[1], n, 0, 0, W * 0.5, H).concat(driftOf(bgOf(X.L, X.o.right)[1], n, W * 0.5, 0, W, H)) : driftOf(bgOf(X.L, X.o.left)[1], n, 0, H * 0.54, W, H).concat(driftOf(bgOf(X.L, X.o.right)[1], n, 0, 0, W, H * 0.46));
        X.pl = wide ? { k: [[W * 0.2, H * 0.9], [W * 0.8, H * 0.9]], u: (s, i) => [W / 2 - s * (W * 0.13 + (i % 3) * W * 0.05 + (i > 2 ? W * 0.2 : 0)), H * (0.97 - (i % 2) * 0.05)] } : { k: [[W * 0.24, H * 0.93], [W * 0.76, H * 0.435]], u: (s, i) => (s > 0 ? [W * (0.5 + i * (0.46 / X.a.length)), H * (0.955 - (i % 2) * 0.03)] : [W * (0.5 - i * (0.46 / X.b.length)), H * (0.47 - (i % 2) * 0.03)]) };
      },
      hit(X, now) { const { W, H } = X; boom(X, W / 2, H * 0.5, X.kh * 1.9); X.boomAt = now; ['clash', 'thunder', 'bigboom'].forEach((k, i) => MJ.Audio.play(k, { vol: [0.8, 0.7, 0.7][i], wet: 0.8 })); },
      draw(X, t, dt, now) {
        const { g, W, H, h, CL, kh, uh, wide } = X; drift(g, X.D, dt, now, MJ.glowSprite);
        // 가운데 기운: 두 색이 맞닿아 밀고 당김
        const p0 = wide ? [W * 0.56, -20] : [-20, H * 0.56], p1 = wide ? [W * 0.44, H + 20] : [W + 20, H * 0.44], op = outE(t / 0.4), push = X.hit ? Math.sin((t - CL) * 9) * 9 * Math.max(0, 1 - (t - CL) / 1.6) : 0;
        g.save(); g.globalCompositeOperation = 'lighter'; [[aura(X.o.left), wide ? -6 : 6, 34, 0.16], [aura(X.o.right), wide ? 6 : -6, 34, 0.16], [aura(X.o.left), wide ? -3 : 3, 7, 0.7], [aura(X.o.right), wide ? 3 : -3, 7, 0.7], ['#ffffff', 0, 2.5, 0.9]].forEach(([c, off, lw, al]) => { g.strokeStyle = c; g.globalAlpha = al * op; g.lineWidth = lw * (1 + 0.25 * Math.sin(now / 60)); g.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16, w = (Math.sin(now / 70 + i * 1.9) + Math.sin(now / 43 + i * 3.1)) * 3 + off + push, x = mix(p0[0], p1[0], u) + (wide ? w : 0), y = mix(p0[1], p1[1], u) + (wide ? 0 : w); g[i ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); }); g.restore();
        [[X.KL, X.a, 1, 0], [X.KR, X.b, -1, 1]].forEach(([K, A, s, i]) => {
          const [kx, ky] = X.pl.k[i], inn = outE((t - 0.15 - i * 0.15) / 0.6), x = kx - s * (1 - inn) * W * 0.6;
          A.forEach((U, j) => { const e = outE((t - 0.45 - j * 0.13 - i * 0.07) / 0.3); if (e <= 0) return; const [ux, uy] = X.pl.u(s, j); if (!U._w) { U._w = 1; h.act(U, 'dance', now); for (let q = 0; q < 3; q++) h.dust(X.P, ux, uy, uh * 0.5); } if (X.hit && U._w < 2) { U._w = 2; h.act(U, 'attack', now - j * 50); } h.draw(g, U, ux, uy - Math.sin(e * Math.PI) * uh * 0.35, uh * (0.6 + 0.4 * e), now, { flip: s < 0, alpha: e }); });
          if (t > CL - 0.5 && !K._w) { K._w = 1; h.act(K, 'attack', now); } if (t > 3.2 && K._w < 2) { K._w = 2; h.act(K, 'dance', now); } h.draw(g, K, x, ky, kh, now, { flip: s < 0, lit: true, rate: 1.1 });
          // 왕이 쏜 기운이 가운데서 부딪힘
          const bu = clamp((t - CL + 0.3) / 0.3, 0, 1), fd = 1 - clamp((t - CL - 1) / 0.4, 0, 1); if (bu > 0 && fd > 0) { const x0 = x + s * kh * 0.2, y0 = ky - kh * 0.5, x1 = mix(x0, W / 2 + (wide ? push * 2 : 0), bu), y1 = mix(y0, H / 2 + (wide ? 0 : push * 2), bu), c = aura(K.side); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; [[c, kh * 0.13, 0.35], [c, kh * 0.075, 0.7], ['#ffffff', kh * 0.03, 1]].forEach(([q, lw, al]) => { g.strokeStyle = q; g.globalAlpha = al * fd; g.lineWidth = lw * (1 + 0.2 * Math.sin(now / 35)); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }); g.restore(); }
        });
        if (X.hit) { rings(X, t, W * 0.7); const f = 1 - clamp((t - CL - 1) / 0.4, 0, 1); if (f > 0) { const z = kh * (0.5 + 0.06 * Math.sin(now / 30)) * f; g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite('#ffffff'), W / 2 - z, H / 2 - z, z * 2, z * 2); g.restore(); if (R() < 0.5) h.spark(X.P, W / 2, H / 2, 3, kh * 1.4, ['#ffffff', aura(X.o.left), aura(X.o.right)], { s: kh * 0.025 }); } }
      },
    },
  };

  /* v4.73 다른 큰 장면(장군·외통 컷인, 승리 무대, 결과 창)에서도 스킨 배경을 씀 */
  const bgOfKing = k => (BG[(k && (k.skin || String(k.id || '').replace(/-king$/, ''))) || ''] || ['fort'])[0];
  function backdrop(el, k, cls) { const d = document.createElement('div'); d.className = cls; el.insertBefore(d, el.firstChild); const q = img(bgOfKing(k)), put = () => { if (q.ok) { d.style.backgroundImage = `url("${q.im.src}")`; d.classList.add('on'); } }; q.ok ? put() : q.p.then(put); return d; }
  /* 대국이 시작되면 두 왕의 큰 시트와 배경을 조용히 불러 둠 */
  function warm(L) { ['cho', 'han'].forEach(s => { const k = MJ.Registry.get('king', (L.kings || {})[s]), h = MJ.kingHD(k, s); if (h) MJ.Assets.img(h.sheet); if (k) img(bgOfKing(k)); }); }

  /* 꾸미기에서 미리보기 */
  function preview(style, L) {
    const el = document.createElement('div'); el.className = 'vs-intro'; document.body.appendChild(el); const LL = L, k = s => MJ.Registry.get('king', (L.kings || {})[s]) || MJ.Registry.first('king'), I = s => { const q = MJ.quotesOf(k(s), 'select'); return { name: k(s).name, who: s === 'cho' ? '나' : '상대', quote: q[(R() * q.length) | 0] }; };
    MJ.Assets.preloadLoadout && MJ.Assets.preloadLoadout(LL); let f = false; const fin = () => { if (f) return; f = true; el.classList.add('out'); setTimeout(() => el.remove(), 450); };
    play(el, LL, { style: STY.includes(style) ? style : 'auto', left: 'cho', right: 'han', info: { cho: I('cho'), han: I('han') } }, { ready: () => true, clash: () => {}, end: fin }); el.addEventListener('click', fin); setTimeout(fin, 7000);
  }
  return { play, prepare, warm, backdrop, bgOfKing, img, preview, NAME, STY, BG };
})();
