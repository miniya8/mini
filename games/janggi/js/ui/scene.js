/* =========================================================
 * v4.53 장면 연출 (MJ.Scene)
 *  1) 오프닝: 초·한 왕이 양쪽에서 달려와 맞부딪히고 번개와 함께 제목이 쾅 (설정 opening)
 *  2) 살아 있는 메인 메뉴: 지금 고른 왕과 기물이 서로 노려보며 가끔 한 합씩 겨룸 + 배경 입체감 + 불꽃 (설정 menuStage)
 *  3) 대국 시작 VS: 갈라진 화면 가운데 길로 양쪽 스킨 부대가 행진해 와서 충돌
 *  4) 화면 전환: 먹물 붓질 · 빛 갈라짐 · 빛 터짐 (설정 screenFx)
 *  느려지지 않게: 그 화면이 떠 있을 때만 그림(대국 중에는 완전히 멈춤), 휴대폰은 초당 30장·해상도 1.25배, 전환은 CSS 만 사용
 * ========================================================= */
MJ.Scene = (function () {
  const TAU = Math.PI * 2, R = Math.random, set = () => MJ.Store.get().settings, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const $ = s => document.querySelector(s), glow = c => MJ.glowSprite(c), aura = s => (MJ.CONFIG.sides[s] || {}).aura || '#ffd36b';
  const outE = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3);

  /* ---------- 캐릭터 한 명 ---------- */
  function unit(side, t, L) {
    const king = t === 'K' ? MJ.Registry.get('king', (L.kings || {})[side]) : null, skin = t === 'K' ? null : MJ.Registry.get('skin', ((L.skins || {})[side] || {})[t]);
    const src = king || skin, sp = src && src.sprite ? MJ.spriteFor(src.sprite, side, t) : null;
    return { side, t, king, skin, sp, an: 'idle', at: 0, k: king && king.mascotScale ? king.mascotScale : 1, ph: R() * 7 };
  }
  const ready = U => !U.sp || !!MJ.Assets.img(U.sp.sheet);
  function act(U, an, now) { U.an = U.sp && U.sp.anims[an] ? an : 'idle'; U.at = now; return U.an === an ? MJ.animDur(U.sp, an) : 0; }
  /* v4.56 배경과 어울리는 조명: 바깥쪽 테두리에 진영 빛, 위쪽에 달빛, 아래는 살짝 그늘 — 같은 자세는 한 번만 만들어 재사용 */
  const litC = new Map(); let ta = null;
  function lit(U, p, opt, r, side, h) {
    const tn = MJ.Backdrop && MJ.Backdrop.light(), q = Math.min(MJ.LITE ? 1.25 : 1.75, devicePixelRatio || 1), [an, f, fr, nf] = opt.anim, A = U.sp.anims[an], PA = MJ.PieceArt;
    const mid = nf != null && fr >= 0.5 && MJ.Tween && PA.frameOf(A, f) !== PA.frameOf(A, nf) && MJ.Tween.get(U.sp, A.row, PA.frameOf(A, f), PA.frameOf(A, nf)), key = [U.sp.sheet, side, U.t, an, f, mid ? 1 : 0, Math.round(h), opt.flip ? 1 : 0, tn ? Math.round(tn.m[0] * 6) : 0].join('|');
    let c = litC.get(key); if (c) { litC.delete(key); litC.set(key, c); return c; }
    const S = Math.ceil(h * 2.1), W = Math.ceil(S * q), mk = () => { const o = document.createElement('canvas'); o.width = o.height = W; return o; }; c = mk(); const g = c.getContext('2d'), bx = S / 2, by = S * 0.72; g.setTransform(q, 0, 0, q, 0, 0); PA.draw(g, bx, by - 1.32 * r, r, p, Object.assign({}, opt, mid ? {} : { anim: [an, f] }));
    ta = ta || mk(); if (ta.width !== W) ta.width = ta.height = W; const t = ta.getContext('2d'), rim = (col, dx, dy, a) => { t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'copy'; t.drawImage(c, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, W, W); t.globalCompositeOperation = 'destination-out'; t.drawImage(c, dx * q, dy * q); return a; };
    const w = Math.max(1.6, h * 0.016), L = side === 'cho' ? 1 : -1, lays = [[side === 'cho' ? '#35ffd0' : '#ff5a4a', L * w * 1.5, w * 0.3, 0.75], ['#cfe0ff', 0, w, 0.55]], rims = lays.map(l => { rim(l[0], l[1], l[2]); const o = mk(); o.getContext('2d').drawImage(ta, 0, 0); return [o, l[3]]; });
    g.globalCompositeOperation = 'source-atop'; const gd = g.createLinearGradient(0, by - h, 0, by); gd.addColorStop(0, 'rgba(20,26,60,0)'); gd.addColorStop(1, 'rgba(14,10,30,.42)'); g.fillStyle = gd; g.fillRect(0, 0, S, S);
    const sd = g.createLinearGradient(bx - L * h * 0.5, 0, bx + L * h * 0.2, 0); sd.addColorStop(0, side === 'cho' ? 'rgba(40,255,205,.26)' : 'rgba(255,70,50,.26)'); sd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sd; g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = 'lighter'; g.setTransform(1, 0, 0, 1, 0, 0); rims.forEach(([o, a]) => { g.globalAlpha = a; g.drawImage(o, 0, 0); }); c._s = S; c._x = bx; c._y = by;
    litC.set(key, c); if (litC.size > (MJ.LITE ? 44 : 110)) litC.delete(litC.keys().next().value); return c;
  }
  /* (x, y) = 발 자리, h = 키 */
  function draw(g, U, x, y, h, now, o) {
    o = o || {}; const r = h / 2.7 * U.k, p = { s: U.side, t: U.t };
    g.save(); g.globalAlpha = (o.alpha == null ? 1 : o.alpha);
    if (o.floor !== false) { g.save(); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, h * 0.3, h * 0.07, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.55; g.drawImage(glow(aura(U.side)), x - h * 0.5, y - h * 0.14, h, h * 0.28); g.restore(); }
    if (U.sp && MJ.Assets.img(U.sp.sheet)) {
      const A = U.sp.anims; let an = U.an, f = 0, sy = 1, fr = 0, nf = null;
      if (an !== 'idle') { const n = A[an].n, w = Math.max(0, (now - U.at) / 1000 * MJ.animFps(U.sp, an) * (o.rate || 1)), q = Math.floor(w); fr = w - q; if (an === 'move' || o.loop) f = q % n; else if (q >= n) { U.an = an = 'idle'; } else f = q; nf = an === 'move' || o.loop ? (f + 1) % n : Math.min(n - 1, f + 1); }
      if (an === 'idle') { const th = A.bidle && !A.didle ? null : U.sp.thumb; [an, f] = th || U.sp.thumb; nf = null; sy = 1 + 0.018 * Math.sin(now / 420 + U.ph); }
      g.translate(x, y); g.scale(1, sy);
      const opt = { king: U.king, skin: U.skin, anim: nf == null ? [an, f] : [an, f, fr, nf], noBadge: true, aura: false, flip: !!o.flip };
      try { if (o.lit) { const c = lit(U, p, opt, r, U.side, h); g.drawImage(c, -c._x, -c._y, c._s, c._s); } else MJ.PieceArt.draw(g, 0, -1.32 * r, r, p, opt); } catch (e) {}
    } else { const R0 = h * 0.27; try { MJ.PieceArt.draw(g, x, y - R0 * 1.05 - (U.an === 'move' ? Math.abs(Math.sin(now / 110 + U.ph)) * h * 0.08 : 0), R0, p, { king: U.king, skin: U.skin, aura: false, noSprite: true }); } catch (e) {} }
    g.restore();
  }

  /* ---------- 입자·번개 ---------- */
  function spark(P, x, y, n, sp, cols, o) { o = o || {}; for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (R() - 0.5) * 1.6 : R() * TAU, v = sp * (0.3 + R()); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g == null ? sp * 1.4 : o.g, t: 0, life: (o.life || 0.7) * (0.6 + R() * 0.7), s: (o.s || 5) * (0.6 + R() * 0.9), c: cols[i % cols.length] }); } if (P.length > 170) P.splice(0, P.length - 170); }
  function dust(P, x, y, s) { P.push({ dust: 1, x, y, vx: (R() - 0.5) * s, vy: -s * 0.25 * R(), g: 0, t: 0, life: 0.6 + R() * 0.3, s: s * (0.25 + R() * 0.25), c: '' }); }
  let dustImg = null;
  const dustS = () => { if (dustImg) return dustImg; const c = dustImg = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, 'rgba(205,190,170,.6)'); gr.addColorStop(1, 'rgba(180,165,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 48, 48); return c; };
  function parts(g, P, dt) {
    g.save();
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; const u = p.t / p.life; if (u >= 1) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.dust) { const s = p.s * (0.7 + u * 1.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = (1 - u) * 0.7; g.drawImage(dustS(), p.x - s, p.y - s, s * 2, s * 2); }
      else { const s = p.s * (1 - u * 0.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, (1 - u) * 1.8); g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); } }
    g.restore();
  }
  function bolt(x0, y0, x1, y1, amp) { const pt = [[x0, y0]], n = 11; for (let i = 1; i < n; i++) { const u = i / n; pt.push([x0 + (x1 - x0) * u + (R() - 0.5) * amp, y0 + (y1 - y0) * u + (R() - 0.5) * amp * 0.3]); } pt.push([x1, y1]); const br = []; for (let k = 0; k < 3; k++) { const s = pt[2 + Math.floor(R() * 7)], d = R() < 0.5 ? -1 : 1; br.push([s, [s[0] + d * amp * (0.6 + R()), s[1] + amp * (0.5 + R())], [s[0] + d * amp * (1 + R() * 1.2), s[1] + amp * (1.3 + R())]]); } return { pt, br, t: 0 }; }
  function bolts(g, B, dt, w, col) {
    if (!B.length) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round';
    for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; b.t += dt; const u = b.t / 0.42; if (u >= 1) { B.splice(i, 1); continue; } const a = (1 - u) * (Math.floor(b.t * 30) % 3 === 1 ? 0.45 : 1);
      [[w * 5, col, 0.22], [w * 2.2, col, 0.6], [w * 0.8, '#ffffff', 1]].forEach(([lw, c, k]) => { g.globalAlpha = a * k; g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); b.pt.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](p[0], p[1])); b.br.forEach(q => q.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](p[0], p[1]))); g.stroke(); }); }
    g.restore();
  }
  function ring(g, x, y, u, r, col, w) { if (u <= 0 || u >= 1) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = col; g.lineWidth = w * (1 - u) + 1; g.beginPath(); g.ellipse(x, y, r * outE(u), r * outE(u) * 0.42, 0, 0, TAU); g.stroke(); g.restore(); }

  /* ---------- 1)·2) 첫 화면·메뉴 무대 ---------- */
  const stages = []; let tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  function mount(id) {
    const sec = document.getElementById(id); if (!sec) return; const c = document.createElement('canvas'); c.className = 'stage-fx';
    sec.insertBefore(c, sec.querySelector('.menu-inner, .title-inner'));
    stages.push({ id, sec, c, g: c.getContext('2d'), P: [], B: [], W: 0, H: 0, last: 0, key: '', units: null, duel: 0, shots: [], shake: 0 });
  }
  function build(A) {
    const L = MJ.Store.get().loadout, key = JSON.stringify([L.kings, L.skins]); if (A.key === key) return; A.key = key;
    A.kc = unit('cho', 'K', L); A.kh = unit('han', 'K', L); A.units = [];
    if (A.id === 'scr-menu') (MJ.LITE ? ['R'] : ['R', 'H']).forEach(t => ['cho', 'han'].forEach(s => A.units.push(unit(s, t, L))));
  }
  /* 등장 애니메이션 중에도 제자리를 재도록 offset 으로 */
  function boxOf(e, sec) { let x = 0, y = 0; for (let q = e; q && q !== sec; q = q.offsetParent) { x += q.offsetLeft; y += q.offsetTop; } return { left: x, top: y, width: e.offsetWidth, height: e.offsetHeight, bottom: y + e.offsetHeight }; }
  function layout(A) {
    const W = A.sec.clientWidth, H = A.sec.clientHeight; if (!W || !H) return false;
    const d = Math.min(MJ.LITE ? 1.25 : 1.75, devicePixelRatio || 1);
    if (W !== A.W || H !== A.H) { A.W = W; A.H = H; A.c.width = Math.round(W * d); A.c.height = Math.round(H * d); A.g.setTransform(d, 0, 0, d, 0, 0); }
    const wide = W > H * 1.05, r0 = { left: 0, top: 0 };
    // v4.55 배경 그림 속 장기판 위에 서도록: 그림이 화면에 맞춰진 만큼 계산 (f = 그림 높이에서 발이 놓일 자리)
    const duo = A.sec.classList.contains('duo-img'), land = W >= H, onBoard = f => { const iw = land ? 1920 : 1080, ih = land ? 1080 : 1920, bw = W + 40, bh = H + 40, s = Math.max(bw / iw, bh / ih); return -20 + (bh - ih * s) / 2 + f * ih * s; };
    if (A.id === 'scr-title') { A.gy = H * (wide ? 0.8 : 0.755); A.h = wide ? Math.min(H * 0.42, W * 0.26) : Math.min(W * 0.5, H * 0.27); A.xl = W * (wide ? 0.17 : 0.21); A.xr = W - A.xl; if (duo) { A.gy = onBoard(land ? 0.745 : 0.645); if (!land) A.h = Math.min(W * 0.46, H * 0.25); } }
    else {
      const lg = A.sec.querySelector('.logo'), vs = A.sec.querySelector('.vs'), hr = A.sec.querySelector('.mbtn.hero'), a = boxOf(lg, A.sec), b = boxOf(vs, A.sec), q = boxOf(hr, A.sec);
      const top = a.bottom - r0.top, gap = b.top - r0.top - top, side = (W - b.width) / 2;
      A.hero = { x: q.left - r0.left, y: q.top - r0.top, w: q.width };
      A.logo = { x: a.left - r0.left, y: a.top - r0.top, w: a.width, h: a.height };
      if (side > 170) { A.gy = duo && land ? Math.min(H * 0.86, onBoard(0.76)) : H * 0.84; A.h = Math.min(H * 0.42, side * 0.86); A.uy = b.top - 8; A.uh = Math.min(gap * 0.62, 120); A.uw = b.width; A.xl = side * 0.5; A.xr = W - A.xl; A.show = true; }
      else { A.gy = b.top - r0.top - 8; A.h = Math.min(gap * 0.72, W * 0.34); A.xl = b.left - r0.left + A.h * 0.42; A.xr = W - A.xl; A.show = gap > 84; }
      A.small = side > 170;
    }
    return true;
  }
  /* 한 합 겨루기: 한쪽이 공격 → 기운이 날아가 → 상대가 맞고 움찔 */
  function duel(A, now) {
    if (now < A.duel) return; A.duel = now + 4200 + R() * 3200; if (!A.kc.sp || !A.kh.sp || !ready(A.kc) || !ready(A.kh)) return;
    const a = R() < 0.5 ? A.kc : A.kh, b = a === A.kc ? A.kh : A.kc, d = act(a, 'attack', now); if (!d) return;
    A.shots.push({ a, b, t0: now + d * 520, dur: 420, hit: false, c: aura(a.side) });
  }
  function shots(A, g, now) {
    if (!A.shots.length) return; const y = A.gy - A.h * 0.45;
    A.shots = A.shots.filter(s => { const u = (now - s.t0) / s.dur; if (u < 0) return true; const fromL = s.a === A.kc, x0 = (fromL ? A.xl : A.xr) + (fromL ? 1 : -1) * A.h * 0.25, x1 = (fromL ? A.xr : A.xl) - (fromL ? 1 : -1) * A.h * 0.12;
      if (u >= 1) { act(s.b, 'hit', now); spark(A.P, x1, y, MJ.LITE ? 14 : 26, A.h * 1.6, ['#ffffff', s.c, '#ffd36b'], { s: A.h * 0.05 }); A.rg = { x: x1, y, t: now, c: s.c }; A.shake = 5; return false; }
      const x = x0 + (x1 - x0) * u, z = A.h * 0.3; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const q = x - (x1 - x0) * 0.03 * i; g.globalAlpha = 0.9 - i * 0.14; const s2 = z * (1 - i * 0.12); g.drawImage(glow(i ? s.c : '#ffffff'), q - s2, y - s2 * 0.55, s2 * 2, s2 * 1.1); } g.restore(); return true; });
  }
  /* 오프닝 진행 */
  const op = { on: false, t0: 0, hit: false, wait: 0, done: false };
  function opStart() {
    const sec = $('#scr-title'); if (op.done || calm() || set().opening === false || !sec || !sec.classList.contains('active')) { op.done = true; return; }
    op.on = true; op.t0 = 0; op.wait = performance.now(); sec.classList.add('op');
    setTimeout(() => { if (op.on && !op.hit) opHit(null); }, 5200);   // 안전장치: 어떤 일이 있어도 제목은 나타남
  }
  function opHit(A) {
    op.hit = true; const sec = $('#scr-title'); sec.classList.add('op-hit'); setTimeout(() => { sec.classList.remove('op', 'op-hit'); op.on = false; op.done = true; }, 1500);
    MJ.Audio.play('thunder', { vol: 0.7, wet: 0.8 }); MJ.Audio.play('clash', { vol: 0.8 }); MJ.Audio.play('slam', { vol: 0.8, delay: 0.06 });
    if (!A) return; const x = A.W / 2, y = A.gy - A.h * 0.5; A.shake = 16;
    [-0.22, 0, 0.24].forEach(k => A.B.push(bolt(x + k * A.W * 1.4, -20, x + k * 30, y, A.W * 0.16)));
    spark(A.P, x, y, MJ.LITE ? 40 : 80, A.h * 2.6, ['#ffffff', aura('cho'), aura('han'), '#ffd36b'], { s: A.h * 0.055, life: 1 }); A.rg = { x, y: A.gy, t: performance.now(), c: '#ffe9b0', big: 1 };
  }
  function opening(A, g, now, dt) {   // 돌아온 값: 왕들의 자리
    if (!op.t0) { if ((ready(A.kc) && ready(A.kh)) || now - op.wait > 1900) op.t0 = now; else return null; }
    const t = (now - op.t0) / 1000, m = A.W / 2, near = A.h * 0.36, run = 1.0;
    if (t < 0.25) return null;
    if (t < 0.25 + run) {
      const u = (t - 0.25) / run, e = u * (2 - u) * 0.35 + u * 0.65; [A.kc, A.kh].forEach(U => { if (U.an !== 'move') act(U, 'move', now); });
      A.stepT = (A.stepT || 0) - dt; const xl = -A.h * 0.5 + (m - near + A.h * 0.5) * e, xr = A.W - xl; if (A.stepT <= 0) { A.stepT = 0.07; dust(A.P, xl - A.h * 0.1, A.gy, A.h * 0.35); dust(A.P, xr + A.h * 0.1, A.gy, A.h * 0.35); }
      return [xl, xr];
    }
    if (t < 1.62) { if (A.kc.an === 'move') { act(A.kc, 'attack', now); act(A.kh, 'attack', now); } if (t > 1.5 && !op.hit) opHit(A); return [m - near, m + near]; }
    if (!op.hit) opHit(A);
    const e = outE((t - 1.62) / 0.7), xl = m - near + (A.xl - m + near) * e; if (e < 0.9 && R() < 0.5) { dust(A.P, xl, A.gy, A.h * 0.3); dust(A.P, A.W - xl, A.gy, A.h * 0.3); }
    return [xl, A.W - xl];
  }
  function drawStage(A, now) {
    const g = A.g, dt = Math.min(0.06, (now - (A.last || now)) / 1000); A.last = now; build(A);
    if (!A.lt || now - A.lt > (A.id === 'scr-menu' ? 500 : 900)) { A.lt = now; if (!layout(A)) { A.lt = 0; return; } }
    const { W, H } = A, title = A.id === 'scr-title'; if (MJ.Backdrop) MJ.Backdrop.draw(A.sec, W, H, now, tilt);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, A.c.width, A.c.height); g.restore(); g.save();
    if (A.shake > 0) { g.translate((R() - 0.5) * A.shake, (R() - 0.5) * A.shake); A.shake = Math.max(0, A.shake - dt * 38); }
    const px = tilt.x * 9, py = tilt.y * 4;
    let pos = [A.xl, A.xr], stageOn = set().menuStage !== false;
    if (title && op.on && !op.done) { pos = opening(A, g, now, dt); stageOn = true; } else if (stageOn) duel(A, now);
    if (stageOn && pos && (title || A.show)) {
      if (A.units.length) { const n = A.units.length / 2, cx = W / 2;
        A.units.forEach((U, i) => { const j = Math.floor(i / 2), L = U.side === 'cho', hh = A.small ? A.uh : A.h * 0.66, x = A.small ? W / 2 - A.uw * (0.18 + j * 0.2) : A.xl + A.h * (0.52 + j * 0.42); if (!A.small && x + hh * 0.35 > cx) return;
          if (U.an === 'idle' && R() < dt * 0.06) act(U, U.sp && U.sp.anims.dance ? 'dance' : 'attack', now); draw(g, U, (L ? x : W - x) - px * 0.5, A.small ? A.uy : A.gy - A.h * 0.07, hh, now, { flip: !L, lit: true }); }); }
      draw(g, A.kc, pos[0] - px, A.gy + py, A.h, now, { flip: false, lit: true }); draw(g, A.kh, pos[1] - px, A.gy + py, A.h, now, { flip: true, lit: true });
      shots(A, g, now);
    }
    if (A.rg) { const u = (now - A.rg.t) / (A.rg.big ? 900 : 520); if (u >= 1) A.rg = null; else { ring(g, A.rg.x, A.rg.y, u, A.h * (A.rg.big ? 2.4 : 0.8), A.rg.c, A.h * 0.06); if (A.rg.big) ring(g, A.rg.x, A.rg.y, u * 1.35 - 0.2, A.h * 1.7, '#ffffff', A.h * 0.04); } }
    // 제목·큰 버튼 둘레 불티
    A.em = (A.em || 0) - dt; if (A.em <= 0 && set().particles !== false && !(title && op.on)) {
      A.em = MJ.LITE ? 0.14 : 0.07; const q = A.hero, c = R() < 0.5 ? '#ffb04a' : '#ff7a2a';
      if (q) A.P.push({ x: q.x + R() * q.w, y: q.y + 2, vx: (R() - 0.5) * 14, vy: -24 - R() * 34, g: -8, t: 0, life: 0.9 + R() * 0.8, s: 2.5 + R() * 4, c }); else A.P.push({ x: R() * W, y: A.gy + R() * 14, vx: (R() - 0.5) * 16, vy: -30 - R() * 46, g: -6, t: 0, life: 1.4 + R(), s: 2.5 + R() * 4, c });
      if (A.logo && R() < 0.2) A.P.push({ x: A.logo.x + A.logo.w * (0.12 + R() * 0.76), y: A.logo.y + A.logo.h * (0.25 + R() * 0.5), vx: 0, vy: -3, g: 0, t: 0, life: 0.6, s: 5 + R() * 6, c: '#fff3c0' });
    }
    if (title && !op.on && R() < dt * 0.09) A.B.push(bolt(W * (0.1 + R() * 0.8), -10, W * (0.1 + R() * 0.8), H * 0.34, W * 0.1));   // 먼 번개
    parts(g, A.P, dt); bolts(g, A.B, dt, Math.max(1.5, W * 0.004), '#a8c8ff'); g.restore();
  }
  function tick(now) {
    requestAnimationFrame(tick);
    const A = stages.find(q => q.sec.classList.contains('active')); if (!A || document.hidden) return;
    const gap = A.id === 'scr-title' && op.on ? 15 : 31; if (now - A.last < gap) return;
    if (document.body.classList.contains('modal-open') && now - A.last < 120) return;
    tilt.x += (tilt.tx - tilt.x) * 0.08; tilt.y += (tilt.ty - tilt.y) * 0.08;
    const k = tilt.x.toFixed(2) + tilt.y.toFixed(2); if (k !== A.tk) { A.tk = k; A.sec.style.setProperty('--px', (tilt.x * 14).toFixed(1) + 'px'); A.sec.style.setProperty('--py', (tilt.y * 8).toFixed(1) + 'px'); }
    drawStage(A, now);
  }

  /* ---------- 3) 대국 시작 VS: 부대 행진·충돌 ---------- */
  function army(el, left, right, L, cb) {   // left·right = 진영, cb = { ready(), clash(), end() }
    const c = document.createElement('canvas'); c.className = 'vs-army'; el.appendChild(c); const g = c.getContext('2d'), W = innerWidth, H = el.clientHeight || innerHeight, d = Math.min(MJ.LITE ? 1.25 : 1.75, devicePixelRatio || 1);
    c.width = Math.round(W * d); c.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    const ty = MJ.LITE ? ['R', 'H', 'C', 'P'] : ['R', 'H', 'C', 'E', 'A', 'P'], mk = s => ty.map(t => unit(s, t, L)), a = mk(left), b = mk(right), P = [], B = [], h = Math.min(H * 0.2, W * 0.27), CL = 1.5, slope = H * 0.05;
    const lane = x => H / 2 + slope * (1 - 2 * x / W), bh = h * 0.78; let t0 = 0, last = 0, hit = false, sh = 0;
    // 뒤에서 판 준비가 끝나고 화면이 안정될 때까지 기다렸다가 행진 시작 (그동안 두 왕이 미끄러져 들어오는 CSS 애니메이션이 보임)
    const w0 = performance.now(); let good = 0, prev = 0, ended = false;
    (function frame(now) {
      if (!el.isConnected) { c.width = 0; return; } if (el.classList.contains('out')) return; requestAnimationFrame(frame); if (!now) return;
      if (!t0) { good = now - prev < 45 && cb.ready() && a.concat(b).every(ready) ? good + 1 : 0; prev = now; if (good < 3 && now - w0 < 1100) return; t0 = now; el.classList.add('go'); MJ.Audio.play('march', { vol: 0.75, delay: 0.1, wet: 0.5 }); MJ.Audio.play('riser', { vol: 0.35 }); }
      if (!ended && now - t0 >= 3300) { ended = true; cb.end(); } if (MJ.LITE && now - last < 15) return;
      const dt = Math.min(0.06, (now - (last || now)) / 1000), t = (now - t0) / 1000; last = now; g.clearRect(0, 0, W, H); g.save(); if (sh > 0) { g.translate((R() - 0.5) * sh, (R() - 0.5) * sh); sh = Math.max(0, sh - dt * 40); }
      // 가운데 길
      const op = outE((t - 0.15) / 0.35), e = bh * op; g.beginPath(); g.moveTo(-20, lane(0) - e); g.lineTo(W + 20, lane(W) - e); g.lineTo(W + 20, lane(W) + e * 0.72); g.lineTo(-20, lane(0) + e * 0.72); g.closePath();
      const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, MJ.CONFIG.sides[left].dark); gr.addColorStop(0.5, '#0c0716'); gr.addColorStop(1, MJ.CONFIG.sides[right].dark); g.globalAlpha = 0.94; g.fillStyle = gr; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#ffd36b'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-20, lane(0) - e); g.lineTo(W + 20, lane(W) - e); g.moveTo(-20, lane(0) + e * 0.72); g.lineTo(W + 20, lane(W) + e * 0.72); g.stroke();
      g.globalAlpha = 0.16; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, x = ((now * 0.9 + i * 173) % (W * 1.6)) - W * 0.3, xx = s > 0 ? x : W - x, y = lane(xx) - e * 0.85 + (i / 10) * e * 1.5; g.moveTo(xx, y); g.lineTo(xx - s * W * 0.2, y); } g.stroke(); g.globalAlpha = 1;
      if (!hit && t >= CL) { hit = true; sh = 18; cb.clash(); const y = lane(W / 2) - h * 0.3; [-0.3, 0.05, 0.32].forEach(k => B.push(bolt(W * (0.5 + k), -10, W / 2, y, W * 0.14))); spark(P, W / 2, y, MJ.LITE ? 46 : 90, h * 3.4, ['#ffffff', aura(left), aura(right), '#ffd36b'], { s: h * 0.06, life: 1 }); MJ.Audio.play('clash', { vol: 0.9 }); MJ.Audio.play('hit3', { vol: 0.8, wet: 0.8 }); }
      const u = clamp((t - 0.25) / (CL - 0.25), 0, 1), kb = hit ? Math.sin(Math.min(1, (t - CL) / 0.5) * Math.PI) * h * 0.22 : 0;
      for (let row = 0; row < 2; row++) for (let i = a.length - 1; i >= 0; i--) { if (i % 2 !== row) continue; [[a[i], 1], [b[i], -1]].forEach(([U, s]) => {
        const back = h * 0.3 + i * h * 0.44, x0 = (s > 0 ? -h * 0.4 : W + h * 0.4) - s * i * h * 0.5, x1 = W / 2 - s * (back + kb), x = x0 + (x1 - x0) * (u * 0.75 + outE(u) * 0.25), y = lane(x) + h * (row ? 0.3 : 0.12);
        if (!hit && U.an !== 'move' && t > 0.2) act(U, 'move', now - i * 60); if (hit && U.an === 'move') act(U, 'attack', now - i * 40);
        if (!hit && R() < 0.1) dust(P, x, y, h * 0.3); if (hit && t < 2.9 && U.an === 'idle' && R() < 0.02) act(U, 'attack', now);
        draw(g, U, x, y, h, now, { flip: s < 0, rate: 1.35 }); }); }
      if (hit) { const q = (t - CL) / 0.8; ring(g, W / 2, lane(W / 2), q, W * 0.7, '#ffe9b0', h * 0.12); ring(g, W / 2, lane(W / 2), q * 1.3 - 0.2, W * 0.5, '#ffffff', h * 0.07); }
      parts(g, P, dt); bolts(g, B, dt, Math.max(2, W * 0.005), '#bcd4ff'); g.restore();
    })(0);
  }

  /* ---------- 4) 화면 전환 ---------- */
  let brush = '', cur = null, skip = false;
  function brushUrl() {   // 붓 자국 한 줄 (한 번만 그림)
    if (brush) return brush; const c = document.createElement('canvas'); c.width = 200; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#0b0812';
    g.beginPath(); g.moveTo(70, 0); for (let y = 0; y <= 512; y += 16) g.lineTo(46 + Math.sin(y * 0.05) * 14 + R() * 26, y); for (let y = 512; y >= 0; y -= 16) g.lineTo(140 + Math.sin(y * 0.04 + 1) * 14 + R() * 30, y); g.closePath(); g.fill();
    for (let i = 0; i < 90; i++) { const y = R() * 512, w = 20 + R() * 60; g.globalAlpha = 0.25 + R() * 0.6; g.fillRect(R() < 0.5 ? 6 + R() * 40 : 130 + R() * 20, y, w * 0.7, 1 + R() * 3); }
    for (let i = 0; i < 46; i++) { g.globalAlpha = 0.5 + R() * 0.5; g.fillStyle = R() < 0.6 ? '#ffd36b' : '#fff3c0'; g.beginPath(); g.arc(50 + R() * 100, R() * 512, 0.6 + R() * 1.8, 0, TAU); g.fill(); }
    return (brush = c.toDataURL());
  }
  function endTr() { if (!cur) return; clearTimeout(cur.to); cur.old.classList.remove('leaving', 'lv-ink', 'lv-split', 'lv-burst'); cur.ov.remove(); cur = null; }
  function transit(name) {   // screens.js show() 가 화면을 바꾸기 직전에 부름
    try {
      const old = $('.screen.active'), next = document.getElementById('scr-' + name); if (!old || !next || old === next) return; endTr(); old.style.animation = ''; const sk = skip; skip = false; if (sk) return;   // 대국 시작: VS 장면이 바로 덮음
      if (set().screenFx === false || calm() || document.hidden) return;
      const kind = old.id === 'scr-title' ? 'burst' : name === 'game' ? 'split' : 'ink', ov = document.createElement('div'); ov.className = 'tr-ov tr-' + kind; if (kind === 'ink') ov.style.setProperty('--br', `url(${brushUrl()})`);
      ov.innerHTML = '<i></i>'; document.body.appendChild(ov); old.classList.add('leaving', 'lv-' + kind); next.style.animation = 'none'; const dur = { ink: 430, split: 560, burst: 620 }[kind];
      cur = { old, ov, to: setTimeout(endTr, dur) };
      if (kind === 'burst') { MJ.Audio.play('hit2', { vol: 0.5, wet: 0.8 }); MJ.Audio.play('whoosh', { vol: 0.6 }); MJ.Audio.play('skill', { vol: 0.35, delay: 0.1 }); } else if (kind === 'split') MJ.Audio.play('whoosh', { vol: 0.55 }); else MJ.Audio.play('ink', { vol: 0.3, rate: 1.25 });
    } catch (e) {}
  }

  function init() {
    if (MJ.LogoArt) MJ.LogoArt.init();
    mount('scr-title'); mount('scr-menu'); const h = $('.mbtn.hero'); if (h && !h.querySelector('.flame')) h.insertAdjacentHTML('afterbegin', '<i class="flame"></i>');
    addEventListener('pointermove', e => { tilt.tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); tilt.ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); }, { passive: true });
    if (MJ.LITE) addEventListener('deviceorientation', e => { if (e.gamma == null) return; tilt.tx = clamp(e.gamma / 28, -1, 1); tilt.ty = clamp((e.beta - 45) / 32, -1, 1); }, { passive: true });
    MJ.on('loadout', () => stages.forEach(A => { A.key = ''; }));
    MJ.on('resize', () => stages.forEach(A => { A.lt = 0; }));
    MJ.on('screen', () => stages.forEach(A => { A.lt = 0; A.key = ''; A.duel = performance.now() + 1600; }));
    setTimeout(brushUrl, 1500); opStart(); requestAnimationFrame(tick);
  }
  return { skipOnce: () => { skip = true; }, init, transit, army, _op: op, _stages: stages };
})();
