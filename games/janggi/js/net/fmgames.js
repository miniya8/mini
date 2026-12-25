/* =========================================================
 * v4.62 선공 미니게임 묶음 — 53종 (firstmove.js 가 불러 씀)
 *  - 두 사람이 같은 씨앗값(seed)으로 같은 문제를 풀고, 점수 s 가 높은 쪽(같으면 빠른 쪽)이 이김
 *  - 게임 하나 = D(id, 그림, 이름, 설명, 시작 함수, { limit 초, bg 배경 })
 *    시작 함수 안에서 c.draw(그리기) · c.onDown/onMove/onUp(누르기) · c.btns(아래 버튼) · c.end(점수, 글) 를 씀
 *  - 화면은 340 x 300 좌표로 그리면 기기에 맞춰 커짐
 * ========================================================= */
MJ.FMPack = (function () {
  const W = 340, H = 300, G = {}, TAU = Math.PI * 2;
  const D = (id, icon, name, tip, play, o) => { G[id] = Object.assign({ icon, name, tip, play, limit: 15, bg: 'room' }, o || {}); };
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const F = (s, w) => `${w || 900} ${s}px "Jua","Black Han Sans",sans-serif`;

  /* ---------- 배경 (한 번 그려 두고 씀) ---------- */
  const BG = {
    room: ['#3a2a55', '#171028'], wood: ['#8a5a30', '#4a2c14'], sky: ['#6cc4ff', '#dff4ff'], night: ['#101a48', '#3a2a6a'], grass: ['#8fd86a', '#3f9a45'], sea: ['#2a8fd0', '#0a3560'],
    snow: ['#bfe6ff', '#f4fbff'], fire: ['#7a2010', '#240806'], neon: ['#2a0a4a', '#0a0418'], sun: ['#ffb060', '#ff6a70'], cave: ['#3a4a5a', '#12181f'], paper: ['#fff6de', '#ecd7a8'],
  };
  function scene(kind) {
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); g.scale(2, 2);
    const [a, b] = BG[kind] || BG.room, l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, W, H);
    const r = rng(kind.length * 99 + kind.charCodeAt(0));
    if (kind === 'sky' || kind === 'sun' || kind === 'snow') {
      for (let i = 0; i < 6; i++) { const x = r() * W, y = 20 + r() * 90, s = 14 + r() * 16; g.fillStyle = 'rgba(255,255,255,.55)'; [[0, 0, 1], [-1, .3, .7], [1, .3, .75], [.4, -.4, .7]].forEach(([p, q, k]) => { g.beginPath(); g.arc(x + p * s, y + q * s, s * k, 0, TAU); g.fill(); }); }
      ['rgba(60,110,160,.25)', 'rgba(50,100,130,.35)'].forEach((col, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, 190 + k * 24 - Math.abs(Math.sin(x * 0.013 + k * 2)) * 60); g.lineTo(W, H); g.fill(); });
    }
    if (kind === 'night' || kind === 'neon' || kind === 'room') for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.1 + r() * .5})`; g.beginPath(); g.arc(r() * W, r() * H * (kind === 'night' ? .75 : 1), r() * 1.3, 0, TAU); g.fill(); }
    if (kind === 'night') { g.fillStyle = '#ffeeb8'; g.shadowColor = '#ffe9a0'; g.shadowBlur = 26; g.beginPath(); g.arc(280, 52, 22, 0, TAU); g.fill(); g.shadowBlur = 0; }
    if (kind === 'wood') { g.strokeStyle = 'rgba(40,20,5,.28)'; for (let y = 6; y < H; y += 9 + r() * 8) { g.beginPath(); for (let x = 0; x <= W; x += 14) g.lineTo(x, y + Math.sin(x * .02 + y) * 3); g.stroke(); } }
    if (kind === 'neon') { g.strokeStyle = 'rgba(190,80,255,.3)'; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(W / 2 + (i - 6) * 20, 170); g.lineTo(W / 2 + (i - 6) * 90, H); g.stroke(); } for (let i = 0; i < 8; i++) { const y = 170 + i * i * 2.4; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
    if (kind === 'sea') for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 6, 0, TAU); g.stroke(); }
    if (kind === 'grass') for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)'; g.fillRect(0, i * 30, W, 30); }
    if (kind === 'cave') for (let i = 0; i < 16; i++) { const x = r() * W, h = 14 + r() * 40; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(x - 10, 0); g.lineTo(x + 10, 0); g.lineTo(x, h); g.fill(); }
    if (kind === 'paper') for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,80,20,${r() * .07})`; g.fillRect(r() * W, r() * H, 1 + r() * 5, 1); }
    const v = g.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 240); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    return c;
  }

  /* ---------- 그리기 도우미 ---------- */
  function helpers(g) {
    const h = {
      box(x, y, w, k, r, col, line) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, k, r) : g.rect(x, y, w, k); if (col) { g.fillStyle = col; g.fill(); } if (line) { g.strokeStyle = line; g.stroke(); } },
      dot(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); },
      line(x, y, a, b, col, w) { g.strokeStyle = col; g.lineWidth = w || 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); },
      txt(s, x, y, z, col, al, edge) { g.font = F(z); g.textAlign = al || 'center'; g.textBaseline = 'middle'; if (edge !== 0) { g.lineWidth = Math.max(2, z * .16); g.strokeStyle = edge || 'rgba(20,8,30,.75)'; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col || '#fff'; g.fillText(s, x, y); },
      em(s, x, y, z, rot, sx) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx) g.scale(sx, 1); g.font = `${z}px "Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 0, z * .04); g.restore(); },
      shadow(x, y, r) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, y, r, r * .3, 0, 0, TAU); g.fill(); },
      /* 팔각 장기알 */
      tok(x, y, r, ch, side, rot, plain) {
        g.save(); g.translate(x, y); if (rot) g.rotate(rot);
        const oct = k => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) * TAU / 8; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); };
        if (!plain) { g.save(); g.translate(0, r * .16); oct(r); g.fillStyle = 'rgba(60,30,8,.9)'; g.fill(); g.restore(); }
        oct(r); const l = g.createLinearGradient(0, -r, 0, r); l.addColorStop(0, '#fff0cc'); l.addColorStop(1, '#d9a862'); g.fillStyle = l; g.fill();
        const col = side === 'han' ? '#d0202c' : side === 'cho' ? '#0b8a5c' : side || '#5a3410'; g.lineWidth = Math.max(1.5, r * .1); g.strokeStyle = col; oct(r * .84); g.stroke();
        g.font = `900 ${r * 1.05}px "Noto Serif KR",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(ch, 0, r * .05); g.restore();
      },
      bar(x, y, w, k, v, a, b) { h.box(x, y, w, k, k / 2, 'rgba(0,0,0,.45)'); const l = g.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, a || '#6dffcf'); l.addColorStop(1, b || '#ffd34d'); g.fillStyle = l; if (v > .02) h.box(x + 2, y + 2, (w - 4) * cl(v, 0, 1), k - 4, k / 2, l); },
    };
    return h;
  }

  /* ---------- 실행기 ---------- */
  function run(id, seed, A, done) {
    const def = G[id], st = A.stage, R = rng(seed | 0 || 7);
    const wrap = document.createElement('div'); wrap.className = 'fm-cv';
    const cv = document.createElement('canvas'), dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)), wpx = Math.min(420, (st.clientWidth || 340) - 8, Math.max(240, (st.clientHeight || 330) - 6) * W / H);
    st.classList.add('cv');
    const fit = () => { const w = Math.max(150, Math.min(420, st.clientWidth - 8, (st.clientHeight - 6) * W / H)); wrap.style.width = w + 'px'; wrap.style.height = w * H / W + 'px'; };   // v4.63 버튼이 늘어 자리가 줄면 그림판도 따라 줄어듦 (작은 폰에서 겹치던 것)
    const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; cv.width = Math.round(wpx * dpr); cv.height = Math.round(wpx * H / W * dpr);
    wrap.appendChild(cv); st.appendChild(wrap); fit(); if (ro) ro.observe(st);
    const g = cv.getContext('2d'), k = cv.width / W, bg = scene(def.bg), hh = helpers(g);
    let t0 = 0, raf = 0, last = 0, live = true, over = false, parts = [], pops = [], shk = 0, hold = 0;
    const c = Object.assign({
      g, W, H, R, t: 0, score: null, hud: '', held: false, px: W / 2, py: H / 2, on: false,
      ri: n => Math.floor(R() * n), rr: (a, b) => a + R() * (b - a), pick: a => a[Math.floor(R() * a.length)],
      shuf(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      after(ms, f) { A.later(ms, () => { if (live) f(); }); },
      sfx: A.sfx, msg: A.msg,
      pop(x, y, s, col, z) { pops.push({ x, y, s, col: col || '#ffe36b', z: z || 22, t: 0 }); },
      burst(x, y, cols, n, sp) { cols = cols || ['#fff3b0', '#ffd34d', '#ff9a4d', '#fff']; for (let i = 0; i < (n || 16); i++) { const a = Math.random() * TAU, v = (.3 + Math.random()) * (sp || 150); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: 2 + Math.random() * 4, c: cols[i % cols.length], t: .5 + Math.random() * .5, m: 1 }); } },
      shake(n) { shk = Math.max(shk, n || 6); },
      good(x, y, s) { A.sfx('select'); A.buzz(15); if (x != null) { c.burst(x, y, null, 14); c.pop(x, y - 14, s || '좋아!', '#b6ffe0'); } },
      great(x, y, s) { A.sfx('skill'); A.buzz(35); c.burst(x, y, null, 30, 220); c.pop(x, y - 16, s || '완벽!', '#ffe36b', 28); c.shake(4); },
      bad(x, y, s) { A.sfx('pass'); A.buzz(60); c.shake(8); if (x != null) c.pop(x, y - 14, s || '앗!', '#ff8a8a'); },
      btns(list, fn, cls) { A.act(list.map((s, i) => A.btn(s, cls || 'big sm', () => { if (live && !over) fn(i); }))); },
      noBtns() { A.act([]); },
      end(s, lb, ms) {
        if (over) return; over = true; s = parseFloat(s) || 0; if (c.t >= def.limit) ms = def.limit * 1000;   // 둘 다 시간이 다 된 것은 같은 시간으로
        c.noBtns(); const v = { s: Math.round(s * 100) / 100, t: Math.round(ms != null ? ms : t0 ? performance.now() - t0 : 0), lb: String(lb == null ? Math.round(s) + '점' : lb).slice(0, 24) };
        A.later(650, () => { live = false; cancelAnimationFrame(raf); done(v); });
      },
      isOver: () => over,
    }, hh);
    const pos = e => { const r = cv.getBoundingClientRect(); c.px = (e.clientX - r.left) / r.width * W; c.py = (e.clientY - r.top) / r.height * H; };
    cv.addEventListener('contextmenu', e => e.preventDefault());   // 꾹 누르는 게임에서 메뉴가 뜨지 않게
    cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); pos(e); c.held = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (c.on && !over && c.onDown) c.onDown(c.px, c.py); });
    cv.addEventListener('pointermove', e => { pos(e); if (c.on && !over && c.onMove) c.onMove(c.px, c.py); });
    const up = e => { if (!c.held) return; c.held = false; pos(e); if (c.on && !over && c.onUp) c.onUp(c.px, c.py); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    def.play(c);
    const frame = now => {
      if (!live || !cv.isConnected) return; const dt = Math.min(.04, last ? (now - last) / 1000 : .016); last = now; if (c.on && !over) c.t += dt;
      g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.drawImage(bg, 0, 0, W, H); g.save();
      if (shk > .3) { g.translate((Math.random() - .5) * shk, (Math.random() - .5) * shk); shk *= .86; }
      try { c.draw(c.on && !over ? dt : 0, now / 1000); } catch (e) { console.warn('fm ' + id, e); c.end(0, '오류'); }
      parts = parts.filter(p => (p.t -= dt) > 0); g.globalCompositeOperation = 'lighter';
      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; g.globalAlpha = Math.min(1, p.t * 2.4); hh.dot(p.x, p.y, p.r * Math.min(1, p.t * 2), p.c); });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      pops = pops.filter(p => (p.t += dt) < 1); pops.forEach(p => { g.globalAlpha = p.t > .7 ? (1 - p.t) / .3 : 1; hh.txt(p.s, cl(p.x, 44, W - 44), Math.max(20, p.y - p.t * 34), p.z * (p.t < .12 ? .6 + p.t * 5 : 1), p.col); }); g.globalAlpha = 1;
      g.restore();
      if (c.hud) { g.font = F(14); const w = g.measureText(c.hud).width + 18; hh.box(8, 8, w, 22, 11, 'rgba(0,0,0,.5)'); hh.txt(c.hud, 17, 20, 14, '#ffe9b0', 'left', 0); }
      if (c.score != null) { const s = String(c.score); g.font = F(18); const w = g.measureText(s).width + 22; hh.box(W - w - 8, 7, w, 25, 12, 'rgba(0,0,0,.5)'); hh.txt(s, W - 19, 20, 18, '#ffd34d', 'right', 0); }
      if (c.on) { const v = 1 - c.t / def.limit; hh.box(0, H - 5, W, 5, 0, 'rgba(0,0,0,.4)'); g.fillStyle = v < .25 ? '#ff5a5a' : '#6dffcf'; g.fillRect(0, H - 5, W * cl(v, 0, 1), 5); }
      if (c.on && !over && c.t >= def.limit) { if (c.timeout) c.timeout(); c.end(c.score || 0); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    A.ready(wrap, () => { if (!live) return; c.on = true; t0 = performance.now();   // v4.86 걸린 시간은 실제 시계로 (느린 폰이 짧게 재지던 것)
      if (c.start) c.start(); }, def.quick);
    hold = setTimeout(() => { if (live && !over) { c.end(c.score || 0, '시간 초과'); } }, (def.limit + 14) * 1000);
    return { stop() { live = false; if (ro) ro.disconnect(); clearTimeout(hold); cancelAnimationFrame(raf); }, c };
  }

  /* 문제 풀이 공통: n 문제, make(k) → { draw, ch 보기, a 정답 번호 } */
  function quiz(c, n, make, cls) {
    let k = -1, q = null, ok = 0, lock = false; c.score = 0;
    const next = () => { k++; if (k >= n) { c.noBtns(); c.end(ok, `${ok}/${n} · ${c.t.toFixed(1)}초`); return; } q = make(k); lock = false; c.hud = `${k + 1} / ${n}`; if (q.ch) { if (q.wait) { c.noBtns(); c.after(q.wait, () => c.btns(q.ch, ans, cls)); } else c.btns(q.ch, ans, cls); } };
    const ans = i => { if (lock || c.isOver()) return; lock = true; const y = i === q.a; if (y) { ok++; c.score = ok; c.good(W / 2, 60, '정답!'); } else c.bad(W / 2, 60, '땡!'); c.after(y ? 260 : 620, next); };
    c.answer = ans; c.start = next; c.q = () => q; c.locked = () => lock;
    c.draw = (dt, now) => { if (q) q.draw(dt, now, lock); };
  }
  const near = (c, a, wrong, n) => { const s = [a], P = c.shuf(wrong); for (const w of P) if (s.length < n && !s.includes(w)) s.push(w); const o = c.shuf(s); return { ch: o.map(String), a: o.indexOf(a) }; };

  /* =================== 타이밍 · 힘 조절 =================== */
  D('jump', '🐰', '졸 뜀뛰기', '화면을 눌러 장애물을 뛰어넘어요', c => {
    const ob = []; let x = 430; for (let i = 0; i < 40; i++) { ob.push({ x, k: c.ri(3), hit: 0 }); const v = Math.sqrt(205 * 205 + 26 * Math.max(0, x)); x += v * 0.72 + 62 + c.rr(0, 120); }   // 그때 속도로 뛰어 내려앉고도 다시 뛸 틈이 남게
    let s = 0, y = 0, v = 0, n = 0, sq = 0; c.score = 0;
    c.onDown = () => { if (y <= 0) { v = 520; c.sfx('button'); } };
    c.draw = (dt, now) => {
      s += (205 + c.t * 13) * dt; v -= 1500 * dt; y = Math.max(0, y + v * dt); if (y === 0 && v < 0) { if (v < -200) sq = 1; v = 0; } sq = Math.max(0, sq - dt * 6);
      c.box(0, 238, W, 62, 0, '#7a5a34'); c.g.fillStyle = '#6cc45a'; c.g.fillRect(0, 236, W, 9); for (let i = 0; i < 12; i++) { const gx = ((i * 40 - s) % 480 + 480) % 480 - 40; c.box(gx, 254 + i % 3 * 14, 18, 5, 2, 'rgba(0,0,0,.18)'); }
      ob.forEach(o => { const ox = o.x - s; if (ox < -40 || ox > 380) return; c.shadow(ox, 238, 16); c.em(['🌵', '🪨', '🔥'][o.k], ox, 220, 36); if (!o.hit && ox < 50) { o.hit = 1; n++; c.score = n; c.sfx('select'); c.pop(70, 150, '+1'); } if (!o.hit && Math.abs(ox - 76) < 21 && y < 30) { o.hit = 1; c.bad(76, 200, '꽈당!'); c.end(n, n + '개'); } });
      c.shadow(76, 239, 20 - y * .06); c.g.save(); c.g.translate(76, 218 - y); c.g.scale(1 + sq * .2, 1 - sq * .2); c.tok(0, 0, 21, '卒', 'cho', y > 0 ? now * 7 : Math.sin(now * 16) * .12); c.g.restore();
      if (n >= 18) c.end(n, '완주!');
    };
  }, { limit: 22, bg: 'sky' });

  D('stack', '🏯', '성벽 쌓기', '움직이는 돌을 딱 맞춰 떨어뜨려요', c => {
    const L = [{ x: 170, w: 120 }], ph = c.rr(0, 6); let cur = 170, n = 0, cut = null, cam = 0, per = 0; c.score = 0;
    c.onDown = () => {
      const a = L[L.length - 1], l = Math.max(a.x - a.w / 2, cur - a.w / 2), r = Math.min(a.x + a.w / 2, cur + a.w / 2), w = r - l, y = 150;
      if (w <= 4) { c.bad(cur, y, '와르르!'); c.end(c.score, `${n}층 ${c.score}점`); return; }
      if (a.w - w < 5) { L.push({ x: a.x, w: a.w }); per++; c.great(a.x, y, '딱!'); c.score += 30; } else { L.push({ x: (l + r) / 2, w }); cut = { x: cur + (cur > a.x ? w / 2 : -w / 2), w: a.w - w, y: 0, v: 0 }; c.good(cur, y, Math.round(w / a.w * 100) + '%'); c.score += Math.round(w / a.w * 20); }
      n++; c.shake(3); if (n >= 10) c.end(c.score + 20, `완성! ${c.score}점`);
    };
    c.draw = (dt, now) => {
      const a = L[L.length - 1]; cam += ((L.length - 1) * 24 - cam) * .15; cur = 170 + Math.sin(ph + c.t * (1.9 + n * .17)) * 118;
      const blk = (x, y, w, i) => { const l = c.g.createLinearGradient(0, y, 0, y + 24); l.addColorStop(0, `hsl(${28 + i * 14},55%,68%)`); l.addColorStop(1, `hsl(${28 + i * 14},50%,42%)`); c.box(x - w / 2, y, w, 23, 4, l, 'rgba(0,0,0,.35)'); c.box(x - w / 2 + 3, y + 3, Math.max(0, w - 6), 4, 2, 'rgba(255,255,255,.35)'); };
      c.box(0, 262 + cam * .0 + 0, W, 40, 0, '#5a7a3a'); L.forEach((b, i) => { const y = 238 - i * 24 + Math.max(0, cam - 72); if (y < 300) blk(b.x, y, b.w, i); });
      const top = 238 - L.length * 24 + Math.max(0, cam - 72); if (!c.isOver()) { blk(cur, top - 6, a.w, L.length); c.line(cur, 0, cur, top - 8, 'rgba(255,255,255,.35)', 1.5); }
      if (cut) { cut.v += 700 * dt; cut.y += cut.v * dt; c.box(cut.x - cut.w / 2, top + 24 + cut.y, cut.w, 22, 3, 'rgba(230,180,120,.8)'); }
    };
  }, { limit: 22, bg: 'sun' });

  D('fish', '🎣', '한강 낚시', '물고기가 지나갈 때 낚싯줄을 내려요', c => {
    const K = [['🐟', 10, 30], ['🐠', 20, 26], ['🐡', 30, 24], ['🦑', 40, 26], ['👢', -10, 26]], fs = []; for (let i = 0; i < 9; i++) { const k = K[i % 5]; fs.push({ k, y: 118 + (i % 5) * 34 + c.rr(-6, 6), x: c.rr(0, 460), v: (50 + (i % 5) * 26 + c.rr(0, 20)) * (c.ri(2) ? 1 : -1) }); }
    let st = 0, y = 62, got = null, left = 5; c.score = 0;
    c.onDown = () => { if (st === 0 && left > 0) { st = 1; left--; c.sfx('move'); } };
    c.draw = (dt, now) => {
      c.box(0, 0, W, 76, 0, '#a8e0ff'); c.g.fillStyle = 'rgba(255,255,255,.7)'; for (let x = 0; x < W; x += 24) { c.g.beginPath(); c.g.arc(x + (now * 14 % 24), 76, 12, Math.PI, 0); c.g.stroke(); }
      c.em('🛶', 170, 62 + Math.sin(now * 2) * 2, 58); c.tok(170, 40 + Math.sin(now * 2) * 2, 14, '士', 'cho');
      if (st === 1) { y += 330 * dt; fs.forEach(f => { if (!got && Math.abs(f.x - 60 - 170) < 18 && Math.abs(f.y - y) < 14) { got = f; st = 2; } }); if (y > 280) st = 2; }
      if (st === 2) { y -= 380 * dt; if (y <= 66) { if (got) { c.score += got.k[1]; got.k[1] > 0 ? c.good(170, 90, '+' + got.k[1]) : c.bad(170, 90, got.k[1]); got.x = got.v > 0 ? 0 : 460; } got = null; st = 0; y = 62; if (!left) c.end(c.score); } }
      c.line(170, 58, 170, y, '#fff', 1.5); c.em('🪝', 170, y + 6, 18);
      fs.forEach(f => { if (f === got) { c.em(f.k[0], 170, y + 20, f.k[2] + 6, 1.4); return; } f.x += f.v * dt; if (f.x > 470) f.x = -10; if (f.x < -10) f.x = 470; c.em(f.k[0], f.x - 60, f.y + Math.sin(now * 3 + f.y) * 3, f.k[2] + 6, 0, f.v > 0 ? -1 : 1); });
      c.hud = '🪝 ×' + left;
    };
    c.timeout = () => {};
  }, { limit: 20, bg: 'sea' });

  D('hammer', '🔨', '힘자랑 망치', '힘이 꼭대기일 때 내리쳐요 (3번)', c => {
    let n = 0, p = 0, sw = 0, puck = 0, tg = 0, ph = c.rr(0, 6); c.score = 0;
    c.onDown = () => { if (sw > 0 || n >= 3) return; n++; sw = 1; const v = Math.round(p * 100); tg = p; c.after(180, () => { c.score += v; c.shake(6 + p * 8); v > 95 ? c.great(200, 70, '딩동댕!') : c.good(200, 200 - p * 130, v + ''); c.sfx('slam'); }); c.after(1000, () => { sw = 0; tg = 0; if (n >= 3) c.end(c.score); }); };
    c.draw = dt => {
      p = Math.pow(Math.abs(Math.sin(ph + c.t * (2.1 + n * .5))), 1.5); puck += (tg - puck) * (tg ? .16 : .08);
      c.box(186, 34, 28, 220, 8, '#5a2a18', '#ffd34d'); for (let i = 0; i < 10; i++) c.box(190, 40 + i * 21, 20, 17, 3, `hsl(${i * 13},80%,${puck > 1 - (i + 1) / 10 ? 60 : 26}%)`); c.em('🔔', 200, 26, 34, sw && tg > .95 ? Math.sin(c.t * 40) * .4 : 0); c.dot(200, 246 - puck * 206, 9, '#fff');
      c.box(160, 252, 80, 14, 6, '#a33'); c.shadow(90, 262, 34); c.tok(84, 226, 26, '包', 'han'); c.em('🔨', 118 + (sw ? 26 : 0), 200 + (sw ? 40 : 0), 60, sw ? 1.1 : -.3);
      c.box(284, 40, 26, 210, 12, 'rgba(0,0,0,.45)'); const l = c.g.createLinearGradient(0, 250, 0, 40); l.addColorStop(0, '#4d9bff'); l.addColorStop(.7, '#ffd34d'); l.addColorStop(1, '#ff4d4d'); c.box(287, 246 - p * 202, 20, p * 202, 9, l); c.txt('힘', 297, 266, 14); c.hud = `${Math.min(3, n + 1)} / 3`;
    };
  }, { limit: 14, bg: 'night' });

  D('golf', '⛳', '한 방 퍼팅', '길게 누를수록 세게! 구멍에 붙여요', c => {
    let k = 0, p = 0, ch = false, x = 40, v = 0, roll = false, hole = 0, slope = 0, wait = false; c.score = 0; const set = () => { x = 40; v = 0; p = 0; roll = false; wait = false; hole = c.rr(170, 305); slope = c.rr(-24, 24); }; set();
    c.onDown = () => { if (!roll && !wait) { ch = true; p = 0; } }; c.onUp = () => { if (ch) { ch = false; roll = true; v = 60 + p * 330; c.sfx('button'); } };
    c.draw = (dt, now) => {
      if (ch) { p += dt * .8; if (p > 1) { p = 1; } }
      if (roll) { x += v * dt; v -= (105 + slope) * dt; if (v <= 0 || x > 350) { const d = Math.abs(x - hole), s = d < 7 ? 120 : Math.max(0, Math.round(100 - d)); roll = false; wait = true; c.score += s; s >= 100 ? c.great(hole, 150, '홀인원!') : s ? c.good(cl(x, 0, 330), 160, s + '점') : c.bad(300, 160, '0점'); v = -1; ch = false; const kk = ++k; c.after(900, () => { if (kk >= 3) c.end(c.score); else set(); }); x = d < 7 ? hole : x; } }
      c.g.save(); c.g.translate(0, 190); c.g.rotate(-slope * .0025); c.box(-20, 0, 400, 140, 0, '#58b84a'); c.box(-20, 0, 400, 7, 0, '#8ae06a'); c.g.fillStyle = '#12300c'; c.g.beginPath(); c.g.ellipse(hole, 5, 10, 4, 0, 0, TAU); c.g.fill(); c.line(hole, 4, hole, -76, '#fff', 2.5); c.g.fillStyle = '#ff4d5e'; c.g.beginPath(); c.g.moveTo(hole, -76); c.g.lineTo(hole + 32 + Math.sin(now * 5) * 3, -64); c.g.lineTo(hole, -50); c.g.fill();
      c.dot(x, -4, 7, '#fff'); c.dot(x - 2, -6, 2.5, '#fff'); if (!roll && v === 0) c.em('🏌️', x - 6, -34, 56); c.g.restore();
      c.bar(40, 262, 260, 18, p, '#6dffcf', '#ff4d5e'); c.txt(ch ? '떼면 쳐요!' : '꾹 누르세요', 170, 271, 13); c.hud = `${Math.min(3, k + 1)} / 3 · ${slope > 6 ? '오르막' : slope < -6 ? '내리막' : '평지'}`;
    };
  }, { limit: 20, bg: 'sky' });

  D('bowl', '🎳', '장기알 볼링', '화살표가 맞을 때 굴려요 (2번)', c => {
    const P = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) P.push({ x: 170 + (i - r / 2) * 30, y: 92 - r * 20, d: 0, dx: 0, dy: 0 });
    let a = 0, b = null, n = 0, ph = c.rr(0, 6); c.score = 0;
    const fall = (i, dx, dy) => { const p = P[i]; if (p.d) return; p.d = .01; p.dx = dx; p.dy = dy; P.forEach((q, j) => { if (!q.d) { const ex = q.x - p.x, ey = q.y - p.y, l = Math.hypot(ex, ey); if (l < 40 && (ex * dx + ey * dy) / l > .6) c.after(90, () => fall(j, ex / l, ey / l)); } }); };
    c.onDown = () => { if (!b && n < 2) { n++; b = { x: 170, y: 262, vx: Math.sin(a) * 330, vy: -Math.cos(a) * 330 }; c.sfx('move'); } };
    c.draw = dt => {
      if (!b) a = Math.sin(ph + c.t * (2.2 + n * .7)) * .36;
      const g = c.g; g.fillStyle = '#3a2412'; g.fillRect(60, 0, 220, H); const l = g.createLinearGradient(80, 0, 260, 0); l.addColorStop(0, '#c98a4a'); l.addColorStop(.5, '#f0c080'); l.addColorStop(1, '#c98a4a'); g.fillStyle = l; g.fillRect(80, 0, 180, H); for (let i = 1; i < 9; i++) c.line(80 + i * 20, 0, 80 + i * 20, H, 'rgba(90,40,10,.25)', 1);
      if (b) { b.x += b.vx * dt; b.y += b.vy * dt; P.forEach((p, i) => { const d = Math.hypot(p.x - b.x, p.y - b.y); if (!p.d && d < 24) { fall(i, (p.x - b.x) / d, (p.y - b.y) / d); c.sfx('capture'); c.shake(4); b.vx *= .97; } }); if (b.y < -30) { b = null; const s = P.filter(p => p.d).length; c.score = s; c.pop(170, 150, s === 10 ? (n === 1 ? '스트라이크!!' : '스페어!') : s + '개', '#ffe36b', 30); if (s === 10 || n >= 2) c.end(s === 10 && n === 1 ? 15 : s, s === 10 && n === 1 ? '스트라이크' : s + '핀'); } }
      P.forEach(p => { if (p.d) { p.d += dt; if (p.d > .8) return; g.globalAlpha = 1 - p.d; c.em('🎳', 0, 0, 0); c.tok(p.x + p.dx * p.d * 60, p.y + p.dy * p.d * 60, 11, '漢', 'han', p.d * 9); g.globalAlpha = 1; } else { c.shadow(p.x, p.y + 11, 9); c.tok(p.x, p.y, 11, '漢', 'han'); } });
      if (!b) { g.save(); g.translate(170, 262); g.rotate(a); for (let i = 0; i < 5; i++) { g.globalAlpha = 1 - i * .17; g.fillStyle = '#6dffcf'; g.beginPath(); g.moveTo(-8, -34 - i * 18); g.lineTo(0, -44 - i * 18); g.lineTo(8, -34 - i * 18); g.lineTo(0, -39 - i * 18); g.fill(); } g.restore(); g.globalAlpha = 1; }
      c.tok(b ? b.x : 170, b ? b.y : 262, 20, '車', 'cho', b ? b.y * .06 : 0); c.hud = `${Math.min(2, n + (b ? 0 : 1))} / 2`;
    };
  }, { limit: 14 });

  D('hoop', '🏀', '자유투 네 방', '막대가 초록 칸일 때 던져요', c => {
    let n = 0, p = 0, b = null, z = c.rr(.55, .85), ph = c.rr(0, 6); c.score = 0;
    c.onDown = () => { if (b || n >= 4) return; n++; const d = Math.abs(p - z), s = d < .035 ? 3 : d < .1 ? 2 : 0; b = { t: 0, s, d: p - z }; c.sfx('button'); };
    c.draw = dt => {
      p = .5 + .5 * Math.sin(ph + c.t * (2.4 + n * .45)); const g = c.g;
      c.box(0, 246, W, 60, 0, '#c07a3a'); c.box(286, 60, 10, 190, 3, '#889'); c.box(262, 46, 10, 74, 3, '#fff', '#c33'); c.line(222, 104, 262, 104, '#ff5a2a', 5); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(224 + i * 9, 106); g.lineTo(230 + i * 6, 134); g.stroke(); }
      c.shadow(66, 250, 26); c.tok(66, 224, 24, '馬', 'cho');
      if (b) { b.t += dt * 1.25; const t = b.t, ex = 242 + (b.s ? 0 : b.d * 130 + (b.d > 0 ? 18 : -18)), x = lerp(76, ex, t), y = lerp(196, 104, t) - Math.sin(Math.min(1, t) * Math.PI) * 130 + (t > 1 ? (t - 1) * 240 : 0); c.em('🏀', t > 1 ? (b.s ? 242 : ex + (t - 1) * 60) : x, y, 30, t * 9); if (t > 1 && !b.k) { b.k = 1; b.s === 3 ? c.great(242, 90, '스위시!') : b.s ? c.good(242, 90, '골인!') : c.bad(242, 80, '노골'); c.score += b.s; } if (t > 1.5) { b = null; z = c.rr(.45, .9); if (n >= 4) c.end(c.score); } } else c.em('🏀', 82, 196, 30);
      c.box(30, 262, 280, 18, 9, 'rgba(0,0,0,.5)'); c.box(30 + 280 * (z - .1), 263, 56, 16, 7, 'rgba(110,255,190,.4)'); c.box(30 + 280 * (z - .035), 263, 19.6, 16, 5, '#3ddc84'); c.box(27 + 280 * p, 258, 6, 26, 3, '#fff'); c.hud = `🏀 ×${4 - n}`;
    };
  }, { limit: 16, bg: 'sun' });

  D('curl', '🥌', '얼음 컬링', '꾹 눌러 힘을 모으고 과녁에 멈춰요', c => {
    let k = 0, p = 0, ch = 0, y = 262, v = 0, go = false, tg = c.rr(60, 130); const S = []; c.score = 0;
    c.onDown = () => { if (!go && k < 3) { ch = 1; p = 0; } }; c.onUp = () => { if (ch) { ch = 0; go = true; v = 70 + p * 280; c.sfx('move'); } };
    c.draw = (dt, now) => {
      if (ch) p = Math.min(1, p + dt * .75); c.box(70, 0, 200, H, 0, 'rgba(225,245,255,.9)'); [[62, '#4d9bff'], [42, '#fff'], [24, '#ff5a5a'], [9, '#fff']].forEach(([r, q]) => c.dot(170, tg, r, q));
      S.forEach(s => c.em('🥌', 170, s, 32));
      if (go) { y -= v * dt; v -= 95 * dt; if (Math.random() < .5) c.g.globalAlpha = 1; c.em('🧹', 150 + Math.sin(now * 30) * 8, y - 30, 26, Math.sin(now * 30) * .3); if (v <= 0 || y < -10) { const d = Math.abs(y - tg), s = Math.max(0, Math.round(100 - d * 1.35)); go = false; S.push(y); c.score += s; s > 90 ? c.great(170, y, '정중앙!') : s ? c.good(170, y, s + '점') : c.bad(170, 60, '0점'); if (++k >= 3) c.end(c.score); y = 262; } }
      if (k < 3 || go) { c.shadow(170, y + 12, 18); c.em('🥌', 170, y, 34); }
      c.bar(290, 60, 0, 0, 0); c.box(292, 60, 20, 180, 10, 'rgba(0,0,0,.45)'); c.box(294, 238 - p * 176, 16, p * 176, 8, '#ff7a5a'); c.hud = `${Math.min(3, k + 1)} / 3`;
    };
  }, { limit: 22, bg: 'snow' });

  D('cliff', '🚗', '절벽 브레이크', '절벽 끝에 가장 가깝게 멈춰요', c => {
    let k = 0, x = 20, v = 0, br = false, fall = 0, best = 0, pw = c.rr(120, 200), wait = false; c.score = 0;
    c.onDown = () => { if (!wait && !br && x > 40) { br = true; c.sfx('check'); } };
    const fin = s => { wait = true; best = Math.max(best, s); c.score = best; s > 92 ? c.great(270, 130, '소름!') : s ? c.good(cl(x, 30, 300), 140, s + '점') : c.bad(300, 160, '으아아!'); c.after(1000, () => { if (++k >= 2) c.end(best); else { x = 20; v = 0; br = false; fall = 0; wait = false; pw = c.rr(130, 230); } }); };
    c.draw = (dt, now) => {
      if (!wait) { if (br) v -= 240 * dt; else v += pw * dt; v = Math.max(0, v); x += v * dt; if (x > 272) { fall += dt; if (fall > .5) fin(0); } else if (br && v === 0) fin(Math.round(100 - (272 - x) * .55)); }
      const g = c.g; g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(0, 196); g.lineTo(286, 196); g.lineTo(272, 230); g.lineTo(280, 300); g.lineTo(0, 300); g.fill(); c.box(0, 190, 288, 10, 3, '#6cc45a'); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) c.em('🌊', 300 + i * 18, 288 + Math.sin(now * 3 + i) * 3, 26);
      c.line(272, 190, 272, 150, '#ff5a5a', 2); c.txt('끝', 272, 142, 13, '#ff8a8a'); if (br && v > 0) for (let i = 0; i < 3; i++) c.dot(x - 26 - Math.random() * 20, 188 - Math.random() * 8, 5, 'rgba(255,255,255,.5)');
      c.em('🚗', x + (fall ? fall * 40 : 0), 178 + fall * fall * 500, 44, fall * 2, -1); c.hud = `${Math.min(2, k + 1)} / 2 (좋은 쪽)`;
    };
  }, { limit: 18, bg: 'sun' });

  D('half', '🍕', '정확히 반으로', '모양이 딱 반으로 나뉠 때 멈춰요', c => {
    let k = 0, sh = null, x = 0, ph = 0, stop = 0, L = 0; c.score = 0;
    const mk = () => { const n = 9, a = c.rr(0, 6), r = []; for (let i = 0; i < n; i++) r.push(c.rr(46, 108)); const p = r.map((q, i) => [170 + Math.cos(a + i / n * TAU) * q, 150 + Math.sin(a + i / n * TAU) * q]); const col = []; let tot = 0; for (let X = 50; X < 290; X++) { const ys = []; p.forEach((A, i) => { const B = p[(i + 1) % n]; if ((A[0] <= X) !== (B[0] <= X)) ys.push(A[1] + (X - A[0]) / (B[0] - A[0]) * (B[1] - A[1])); }); ys.sort((u, w) => u - w); let s = 0; for (let j = 0; j + 1 < ys.length; j += 2) s += ys[j + 1] - ys[j]; tot += s; col.push(tot); } sh = { p, col, tot, h: c.ri(360) }; ph = c.rr(0, 6); stop = 0; }; mk();
    c.onDown = () => { if (stop) return; const f = sh.col[cl(Math.round(x) - 50, 0, 239)] / sh.tot * 100, e = Math.abs(f - 50), s = Math.max(0, Math.round(100 - e * 6)); stop = f; c.score += s; e < 1.2 ? c.great(170, 70, '칼같다!') : e < 6 ? c.good(170, 70, s + '점') : c.bad(170, 70, s + '점'); c.after(1100, () => { if (++k >= 3) c.end(c.score); else mk(); }); };
    c.draw = () => {
      if (!stop) x = 170 + Math.sin(ph + c.t * (1.5 + k * .35)) * 116; const g = c.g, path = () => { g.beginPath(); sh.p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); };
      g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; path(); g.fillStyle = `hsl(${sh.h},75%,62%)`; g.fill(); g.restore(); g.save(); g.beginPath(); g.rect(x, 0, W, H); g.clip(); path(); g.fillStyle = `hsl(${(sh.h + 40) % 360},75%,48%)`; g.fill(); g.restore(); path(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
      c.line(x, 26, x, 278, stop ? '#ffd34d' : '#fff', 3); c.em('🔪', x, 26, 26); if (stop) { c.txt(stop.toFixed(1) + '%', 60, 262, 20); c.txt((100 - stop).toFixed(1) + '%', 280, 262, 20); } c.hud = `${Math.min(3, k + 1)} / 3`;
    };
  }, { limit: 18 });

  D('angle', '📐', '각도 감각', '눈금 없는 바늘을 목표 각도에 멈춰요', c => {
    let k = 0, tg = 0, a = 0, st = null, sp = 0; c.score = 0; const mk = () => { tg = 15 + c.ri(66) * 5; sp = c.rr(95, 150); st = null; a = 0; }; mk();
    c.onDown = () => { if (st != null) return; st = a % 360; const e = Math.abs((st - tg + 540) % 360 - 180), s = Math.max(0, Math.round(100 - e * 2.5)); c.score += s; e < 2.5 ? c.great(170, 90, '각도기!') : c.good(170, 90, `${Math.round(st)}도 · ${s}점`); c.after(1100, () => { if (++k >= 3) c.end(c.score); else mk(); }); };
    c.draw = dt => {
      if (st == null) a += sp * dt; const g = c.g; c.dot(170, 160, 104, 'rgba(0,0,0,.35)'); g.strokeStyle = '#ffd34d'; g.lineWidth = 3; g.beginPath(); g.arc(170, 160, 104, 0, TAU); g.stroke(); c.line(170, 160, 268, 160, 'rgba(255,255,255,.6)', 3); c.txt('0도', 290, 160, 13);
      const q = -(a % 360) * Math.PI / 180; g.fillStyle = 'rgba(110,255,207,.25)'; g.beginPath(); g.moveTo(170, 160); g.arc(170, 160, 60, 0, q, true); g.fill(); c.line(170, 160, 170 + Math.cos(q) * 96, 160 + Math.sin(q) * 96, '#6dffcf', 6); if (st != null) { const w = -tg * Math.PI / 180; c.line(170, 160, 170 + Math.cos(w) * 96, 160 + Math.sin(w) * 96, '#ff6b6b', 3); } c.dot(170, 160, 8, '#fff');
      c.txt(`${tg}도에 멈춰요`, 170, 36, 26, '#ffe36b'); c.hud = `${Math.min(3, k + 1)}/3`;
    };
  }, { limit: 20 });

  D('ruler', '📏', '길이 눈썰미', '본 길이만큼 꾹 눌러 똑같이 늘려요', c => {
    let k = 0, tg = 0, l = 0, ph = 0, show = 0; c.score = 0; const mk = () => { tg = c.rr(70, 270); l = 0; ph = 0; show = 1.2; }; mk();
    c.onDown = () => { if (ph === 1) ph = 2; }; c.onUp = () => { if (ph === 2) { ph = 3; const e = Math.abs(l - tg), s = Math.max(0, Math.round(100 - e * 1.6)); c.score += s; e < 5 ? c.great(170, 120, '똑같다!') : c.good(170, 120, s + '점'); c.after(1100, () => { if (++k >= 3) c.end(c.score); else mk(); }); } };
    c.draw = dt => {
      if (ph === 0 && c.on) { show -= dt; if (show <= 0) ph = 1; } if (ph === 2) l = Math.min(300, l + 135 * dt);
      const bar = (y, w, a, b) => { const q = c.g.createLinearGradient(30, 0, 30 + w, 0); q.addColorStop(0, a); q.addColorStop(1, b); c.box(30, y, Math.max(2, w), 30, 8, q, '#fff'); };
      if (ph === 0 || ph === 3) bar(80, tg, '#ff8a4d', '#ffd34d'); else { c.box(30, 80, 280, 30, 8, 'rgba(0,0,0,.25)'); c.txt('?', 170, 95, 24); } bar(180, l, '#4dc3ff', '#6dffcf'); c.txt(ph === 0 ? '길이를 외우세요!' : ph === 1 ? '꾹 눌러 늘리기' : ph === 2 ? '같다 싶으면 떼요' : `차이 ${Math.round(Math.abs(l - tg))}`, 170, 246, 20, '#ffe9b0'); c.hud = `${Math.min(3, k + 1)} / 3`;
    };
  }, { limit: 22, bg: 'wood' });

  D('pour', '🍺', '찰랑 따르기', '꾹 눌러 빨간 선까지 따라요 (넘치면 0점)', c => {
    let k = 0, f = 0, v = 0, tg = 0, dn = false, arm = false; c.score = 0; const mk = () => { f = 0; v = 0; tg = c.rr(.6, .94); dn = false; arm = false; }; mk(); c.onDown = () => { arm = !dn; };
    const fin = () => { dn = true; const e = Math.abs(f - tg), s = f > 1 ? 0 : Math.max(0, Math.round(100 - e * 260)); c.score += s; s > 92 ? c.great(170, 90, '장인 정신!') : s ? c.good(170, 90, s + '점') : c.bad(170, 90, f > 1 ? '넘쳤다!' : '0점'); c.after(1000, () => { if (++k >= 3) c.end(c.score); else mk(); }); };
    c.onUp = () => { if (!dn && f > .02) fin(); };
    c.draw = (dt, now) => {
      const p = c.held && arm && !dn && c.on; if (p) { v = Math.min(.75, v + dt * .55); f += v * dt; if (f > 1.03) fin(); } else v *= .8; const g = c.g; c.box(0, 262, W, 40, 0, '#6a4020');
      g.save(); g.beginPath(); g.roundRect ? g.roundRect(110, 90, 120, 172, 14) : g.rect(110, 90, 120, 172); g.clip(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(110, 90, 120, 172); const y = 262 - Math.min(1.02, f) * 164, l = g.createLinearGradient(0, y, 0, 262); l.addColorStop(0, '#ffd86a'); l.addColorStop(1, '#e08a1a'); g.fillStyle = l; g.fillRect(110, y, 120, 180); g.fillStyle = '#fff8e8'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(114 + i * 16, y + Math.sin(now * 5 + i) * 2, 10, 0, TAU); if (f > .03) g.fill(); } for (let i = 0; i < 10; i++) c.dot(120 + i * 11, 258 - ((now * 40 + i * 37) % 160) * Math.min(1, f), 1.8, 'rgba(255,255,255,.6)'); g.restore();
      g.lineWidth = 5; c.box(110, 90, 120, 172, 14, null, 'rgba(255,255,255,.85)'); g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(232, 176, 32, -1.3, 1.3); g.stroke(); const ty = 262 - tg * 164; c.line(100, ty, 240, ty, '#ff3b4d', 3); c.txt('◀', 252, ty, 16, '#ff6b7a');
      if (p) { g.fillStyle = '#ffc94a'; g.fillRect(166, 40, 5 + v * 9, y - 40); } c.em('🍾', 188, 44, 60, p ? -1.9 : -1); c.hud = `${Math.min(3, k + 1)} / 3`;
    };
  }, { limit: 20, bg: 'wood' });

  D('grill', '🥩', '삼겹살 굽기', '황금빛일 때 눌러서 접시로!', c => {
    const M = []; for (let i = 0; i < 6; i++) M.push({ x: 75 + i % 3 * 95, y: 110 + Math.floor(i / 3) * 90, d: -c.rr(0, 1.1), v: c.rr(.24, .46), out: 0 }); c.score = 0; let n = 0;
    c.onDown = (x, y) => { const m = M.find(q => !q.out && Math.abs(q.x - x) < 44 && Math.abs(q.y - y) < 40); if (!m || m.d < 0) return; m.out = 1; n++; const e = Math.abs(m.d - 1), s = m.d > 1.4 ? 0 : Math.max(0, Math.round(100 - e * 170)); c.score += s; s > 90 ? c.great(m.x, m.y, '완벽해!') : s > 30 ? c.good(m.x, m.y, s + '점') : c.bad(m.x, m.y, m.d < 1 ? '덜 익음' : '탔다!'); if (n >= 6) c.end(c.score); };
    c.timeout = () => {};
    c.draw = (dt, now) => {
      const g = c.g; c.box(20, 50, 300, 210, 22, '#2a2a30', '#777'); for (let i = 0; i < 14; i++) c.line(34 + i * 21, 58, 34 + i * 21, 252, 'rgba(255,110,40,.35)', 3); for (let i = 0; i < 9; i++) { g.globalAlpha = .5; c.em('🔥', 40 + i * 33, 250 + Math.sin(now * 8 + i) * 3, 22); } g.globalAlpha = 1;
      M.forEach(m => { if (m.out) { g.globalAlpha = .25; } else if (c.on) m.d += m.v * dt; const d = cl(m.d, 0, 2), hue = lerp(350, 385, Math.min(1, d)) % 360, li = d < 1 ? lerp(74, 52, d) : lerp(52, 10, Math.min(1, (d - 1) * 1.7)); g.save(); g.translate(m.x, m.y); c.shadow(0, 20, 36); c.box(-38, -22, 76, 44, 16, `hsl(${hue},${d > 1.4 ? 20 : 68}%,${li}%)`, 'rgba(0,0,0,.35)'); [[-9, .5], [7, .4]].forEach(([y, a]) => c.box(-34, y, 68, 7, 4, `rgba(255,240,220,${d > 1.2 ? .12 : a})`)); if (Math.abs(d - 1) < .1 && !m.out) { g.lineWidth = 3; c.box(-41, -25, 82, 50, 18, null, '#ffe36b'); } g.restore(); if (!m.out && m.d > 0) for (let i = 0; i < 2; i++) { g.globalAlpha = .3; c.dot(m.x - 14 + i * 26, m.y - 26 - ((now * 30 + i * 20) % 34), 5, '#fff'); } g.globalAlpha = 1; });
      c.hud = '🍽️ ' + n + ' / 6';
    };
  }, { limit: 16, bg: 'fire' });

  D('bridge', '🪜', '다리 놓기', '꾹 눌러 다리를 늘려 건너가요', c => {
    const P = [{ x: 0, w: 70 }]; for (let i = 0; i < 14; i++) { const a = P[i]; P.push({ x: a.x + a.w + c.rr(34, 120), w: c.rr(26, 60) - i }); }
    let i = 0, l = 0, st = 0, a = 0, px = 50, cam = 0, y = 0; c.score = 0;
    c.onDown = () => { if (st === 0) { st = 1; l = 0; a = 0; } }; c.onUp = () => { if (st === 1) { st = 2; c.sfx('move'); } };
    c.draw = (dt, now) => {
      const A = P[i], B = P[i + 1], base = A.x + A.w; if (st === 1) l = Math.min(260, l + 190 * dt); if (st === 2) { a += dt * 5; if (a >= Math.PI / 2) { a = Math.PI / 2; st = 3; c.sfx('slam'); c.ok = base + l >= B.x && base + l <= B.x + B.w; if (c.ok && Math.abs(base + l - B.x - B.w / 2) < 6) { c.score += 1; c.great(200, 120, '정중앙 +1'); } } }
      if (st === 3) { const to = c.ok ? B.x + B.w - 20 : base + l + 8; px = Math.min(to, px + 230 * dt); if (px >= to) { if (c.ok) { i++; c.score++; c.good(px - cam, 140, '+1'); st = 0; l = 0; if (i >= 12) c.end(c.score, i + '칸'); } else { st = 4; c.bad(px - cam, 150, '풍덩!'); } } } if (st === 4) { y += 500 * dt; if (y > 160) c.end(c.score); }
      cam += (P[i].x - 20 - cam) * .12; const g = c.g; P.forEach((p, j) => { const x = p.x - cam; if (x > W || x + p.w < 0) return; c.box(x, 200, p.w, 110, 4, '#4a3a6a'); c.box(x, 200, p.w, 9, 3, '#b18cff'); c.box(x + p.w / 2 - 4, 200, 8, 5, 2, '#ffd34d'); });
      g.save(); g.translate(base - cam, 200); g.rotate(st >= 2 ? a - Math.PI / 2 : -Math.PI / 2); c.box(0, -3, l, 6, 3, '#e0a050', '#5a3010'); g.restore(); c.tok(px - cam, 181 + y, 18, '象', 'cho', st === 3 ? now * 9 : 0); c.hud = i + '칸';
    };
  }, { limit: 24, bg: 'night' });

  D('lock', '🔐', '금고 따기', '바늘이 노란 칸에 오면 눌러요', c => {
    let a = 0, d = 1, z = c.rr(1, 3), n = 0; c.score = 0; const w = () => Math.max(.2, .36 - n * .012);
    c.onDown = () => { const e = Math.abs(((a - z) % TAU + TAU + Math.PI) % TAU - Math.PI); if (e < w()) { n++; c.score = n; c.good(170 + Math.cos(z) * 90, 150 + Math.sin(z) * 90, '찰칵'); d = -d; z = a + d * c.rr(1.1, 3.6); if (n >= 16) c.end(n, '금고 활짝!'); } else { c.bad(170, 150, '삐—'); c.end(n, n + '번'); } };
    c.draw = (dt, now) => {
      a += d * (2 + n * .11) * dt; const past = ((a - z) * d % TAU + TAU) % TAU; if (c.on && !c.isOver() && past > w() + .1 && past < w() + .5 && c.seen === n) { c.bad(170, 150, '지나쳤다'); c.end(n, n + '번'); } if (((z - a) * d % TAU + TAU) % TAU < 1) c.seen = n;
      const g = c.g; c.box(40, 22, 260, 256, 26, '#4a5568', '#99a'); c.dot(170, 150, 112, '#2a3242'); g.lineWidth = 26; g.strokeStyle = '#161c28'; g.beginPath(); g.arc(170, 150, 90, 0, TAU); g.stroke(); g.strokeStyle = '#ffd34d'; g.shadowColor = '#ffd34d'; g.shadowBlur = 14; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.arc(170, 150, 90, z - w() + .1, z + w() - .1); g.stroke(); g.shadowBlur = 0;
      c.line(170 + Math.cos(a) * 74, 150 + Math.sin(a) * 74, 170 + Math.cos(a) * 106, 150 + Math.sin(a) * 106, '#ff5a5a', 6); c.dot(170, 150, 52, '#5a6880'); c.txt(String(n), 170, 150, 44);
    };
  }, { limit: 40, bg: 'cave' });

  D('knife', '🗡️', '통나무 칼 꽂기', '이미 꽂힌 칼을 피해서 던져요', c => {
    const K = [c.rr(0, 6)]; K.push(K[0] + c.rr(1.5, 3)); let a = 0, n = 0, f = null; const sp = c.rr(1.5, 2.2), sg = c.ri(2) ? 1 : -1; c.score = 0;
    c.onDown = () => { if (!f && n < 12) { f = 268; c.sfx('move'); } };
    c.draw = dt => {
      a += sg * (sp + Math.sin(c.t * 1.3) * 1.1) * dt; const g = c.g; if (f) { f -= 1100 * dt; if (f <= 176) { const h = (Math.PI / 2 - a) % TAU; if (K.some(k => Math.abs(((k - h) % TAU + TAU + Math.PI) % TAU - Math.PI) < .21)) { c.bad(170, 200, '챙!'); f = 200; c.end(n, n + '개'); } else { K.push(h); n++; c.score = n; f = null; c.good(170, 186, ''); c.shake(3); if (n >= 12) c.end(n + 1, '전부 꽂음!'); } } }
      g.save(); g.translate(170, 112); g.rotate(a); K.forEach(k => { g.save(); g.rotate(k); c.box(58, -4, 34, 8, 3, '#dfe6ee', '#789'); c.box(90, -6, 26, 12, 4, '#8a4a20'); g.restore(); }); c.dot(0, 0, 66, '#6a3a18'); [56, 42, 28, 14].forEach((r, i) => c.dot(0, 0, r, i % 2 ? '#c98a4a' : '#e0a868')); c.tok(0, 0, 18, '漢', 'han'); g.restore();
      const y = f || 268; c.box(166, y - 20, 8, 34, 3, '#dfe6ee', '#789'); c.box(164, y + 12, 12, 24, 4, '#8a4a20'); c.hud = `🗡️ ×${12 - n}`;
    };
  }, { limit: 24, bg: 'cave' });

  D('fit', '🧩', '구멍 맞추기', '도는 조각이 구멍에 맞을 때 눌러요', c => {
    const S = [[3, 1], [4, 1], [5, .45], [4, .5], [6, 1], [3, .5]]; let k = 0, q = null, a = 0, st = 0; c.score = 0; const mk = () => { q = { s: S[c.ri(6)], r: c.rr(0, 6), v: c.rr(1.3, 2.1) * (c.ri(2) ? 1 : -1), h: c.ri(360) }; a = c.rr(0, 6); st = 0; }; mk();
    const sh = (r, col, ln) => { const g = c.g, n = q.s[0] * (q.s[1] < 1 ? 2 : 1); g.beginPath(); for (let i = 0; i < n; i++) { const z = q.s[1] < 1 && i % 2 ? r * q.s[1] : r, t = i / n * TAU; g.lineTo(Math.cos(t) * z, Math.sin(t) * z); } g.closePath(); g.fillStyle = col; g.fill(); if (ln) { g.lineWidth = 3; g.strokeStyle = ln; g.stroke(); } };
    c.onDown = () => { if (st) return; st = .01; const m = TAU / q.s[0], e = Math.abs(((a - q.r) % m + m * 1.5) % m - m / 2) / (m / 2), s = Math.round(100 - e * 130); c.score += Math.max(0, s); e < .06 ? c.great(170, 110, '쏙!') : s > 30 ? c.good(170, 110, s + '점') : c.bad(170, 110, '안 맞아!'); c.after(950, () => { if (++k >= 4) c.end(c.score); else mk(); }); };
    c.draw = dt => { const g = c.g; if (!st) a += q.v * (1 + k * .15) * dt; else st = Math.min(1, st + dt * 5); c.box(70, 50, 200, 200, 20, '#8a5a30', '#5a3010'); g.save(); g.translate(170, 150); g.rotate(q.r); sh(70, '#1a1008', '#5a3010'); g.restore(); g.save(); g.translate(170, 150); g.rotate(a); g.globalAlpha = st ? 1 : .8; const z = lerp(1.25, 1, st); g.scale(z, z); sh(68, `hsl(${q.h},80%,62%)`, '#fff'); g.restore(); g.globalAlpha = 1; c.hud = `${Math.min(4, k + 1)} / 4`; };
  }, { limit: 18, bg: 'wood' });

  D('cannon', '💥', '대포 쏘기', '눌러서 각도, 또 눌러서 힘을 정해요', c => {
    let k = 0, st = 0, a = .7, p = .5, b = null, tx = 0, wd = 0, t0 = 0; c.score = 0; const mk = () => { tx = c.rr(190, 318); wd = c.rr(-28, 28); st = 0; t0 = c.rr(0, 6); }; mk();
    c.onDown = () => { if (st === 0) { st = 1; c.sfx('button'); } else if (st === 1) { st = 2; const v = 150 + p * 190; b = { x: 44, y: 226, vx: Math.cos(a) * v, vy: -Math.sin(a) * v }; c.sfx('slam'); c.shake(6); c.burst(60, 214, null, 12); } };
    c.draw = (dt, now) => {
      if (st === 0) a = .75 + Math.sin(t0 + c.t * 2.1) * .6; if (st === 1) p = .5 + Math.sin(t0 + c.t * 3) * .5; const g = c.g; c.box(0, 244, W, 60, 0, '#5a7a3a');
      c.em('🏯', tx, 222, 50); c.line(tx, 250, tx, 260, '#ff5a5a', 3);
      if (b && st === 2) { b.vx += wd * dt; b.vy += 230 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.dot(b.x, b.y, 8, '#222'); c.dot(b.x - 2, b.y - 3, 2.5, '#aaa'); if (b.y > 242 || Math.hypot(b.x - tx, b.y - 224) < 20) { const d = Math.abs(b.x - tx), s = Math.max(0, Math.round(110 - d * 1.5)); c.score += s; c.burst(b.x, 236, null, 26, 200); c.sfx('slam'); c.shake(12); s > 85 ? c.pop(tx, 180, '명중! ' + s, '#ffe36b', 28) : c.pop(cl(b.x, 40, 300), 200, s + '점'); st = 3; b = null; c.after(900, () => { if (++k >= 3) c.end(c.score); else mk(); }); } }
      g.save(); g.translate(36, 228); g.rotate(-a); c.box(-8, -11, 48, 22, 9, '#444c58', '#222'); g.restore(); c.dot(34, 236, 15, '#7a4a20'); c.dot(34, 236, 5, '#caa'); if (st < 2) for (let i = 1; i < 6; i++) c.dot(36 + Math.cos(a) * (40 + i * 16), 228 - Math.sin(a) * (40 + i * 16), 2.6, 'rgba(255,255,255,.8)');
      c.bar(60, 268, 220, 16, st ? p : 0, '#6dffcf', '#ff4d5e'); c.txt(st === 0 ? '각도!' : st === 1 ? '힘!' : '', 170, 276, 13); c.hud = `${Math.min(3, k + 1)}/3 · 바람 ${wd > 8 ? '→' : wd < -8 ? '←' : '없음'}`;
    };
  }, { limit: 24, bg: 'sky' });

  D('slot', '🎰', '장기 슬롯머신', '세 칸을 차례로 멈춰 같은 그림을 모아요', c => {
    const Y = ['車', '包', '馬', '象', '楚'], V = { 車: 60, 包: 50, 馬: 40, 象: 30, 楚: 100 }, R3 = [0, 1, 2].map(() => c.shuf(Y)), P = [0, 1, 2].map(() => c.rr(0, 5)), sp = [4.2, 5, 5.8]; let n = 0, k = 0; const S = [0, 0, 0]; c.score = 0;
    c.onDown = () => { if (n >= 3) return; S[n] = 1; P[n] = Math.round(P[n]); n++; c.sfx('button'); c.shake(2); if (n === 3) { const v = R3.map((r, i) => r[P[i] % 5]); const m = v.filter(x => x === v[0]).length, two = v[0] === v[1] || v[1] === v[2] || v[0] === v[2]; let s = m === 3 ? V[v[0]] * 3 : two ? V[v[1] === v[0] || v[1] === v[2] ? v[1] : v[0]] : 5; c.score += s; m === 3 ? c.great(170, 90, '잭팟!!') : two ? c.good(170, 90, '+' + s) : c.bad(170, 90, '+5'); c.after(1200, () => { if (++k >= 2) c.end(c.score); else { n = 0; S.fill(0); } }); } };
    c.draw = dt => {
      const g = c.g; c.box(36, 40, 268, 220, 24, '#b3202e', '#ffd34d'); c.box(52, 76, 236, 140, 12, '#1a0a10'); for (let i = 0; i < 12; i++) c.dot(52 + i * 21.5, 58, 5, (Math.floor(c.t * 6) + i) % 3 ? '#8a5a10' : '#ffe36b');
      [0, 1, 2].forEach(i => { if (!S[i] && c.on) P[i] = P[i] + sp[i] * (1 + k * .2) * dt; const x = 60 + i * 76; g.save(); g.beginPath(); g.rect(x, 82, 68, 128); g.clip(); g.fillStyle = '#fff6e0'; g.fillRect(x, 82, 68, 128); for (let j = -1; j < 4; j++) { const q = Math.floor(P[i]) + j, ch = R3[i][((q % 5) + 5) % 5]; c.tok(x + 34, 146 + (q - P[i]) * 58, 25, ch, ch === '楚' ? 'cho' : 'han'); } const l = g.createLinearGradient(0, 82, 0, 210); l.addColorStop(0, 'rgba(0,0,0,.6)'); l.addColorStop(.3, 'rgba(0,0,0,0)'); l.addColorStop(.7, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = l; g.fillRect(x, 82, 68, 128); g.restore(); });
      g.lineWidth = 3; c.box(54, 116, 232, 60, 10, null, '#ffd34d'); c.txt('눌러서 멈춰!', 170, 238, 17, '#ffe9b0'); c.hud = `${Math.min(2, k + 1)} / 2`;
    };
  }, { limit: 22, bg: 'neon' });

  D('wheel', '🎡', '행운의 돌림판', '눌러서 멈추면 스르르… 어디에 설까?', c => {
    const V = c.shuf([10, 100, 20, 60, 30, 80, 40, 5]), C = ['#ff6b6b', '#ffd34d', '#6dd5a0', '#4dc3ff', '#b18cff', '#ff9a4d', '#ff8ac8', '#8a93a8']; let a = c.rr(0, 6), v = 6, st = 0, k = 0, pk = -1; c.score = 0;
    c.onDown = () => { if (!st) { st = 1; c.sfx('button'); } };
    c.draw = dt => {
      if (st === 1) { v -= 2.3 * dt; if (v <= 0) { v = 0; st = 2; const i = Math.floor((((-Math.PI / 2 - a) % TAU + TAU) % TAU) / (TAU / 8)), s = V[i]; c.score += s; s >= 80 ? c.great(170, 60, '+' + s) : c.good(170, 60, '+' + s); c.after(1000, () => { if (++k >= 2) c.end(c.score); else { v = 7; st = 0; } }); } } a += v * dt; const z = Math.floor(a / (TAU / 8)); if (z !== pk && c.on) { pk = z; if (v > 0) c.sfx('select'); }
      const g = c.g; c.box(150, 230, 40, 70, 4, '#6a4020'); g.save(); g.translate(170, 158); g.rotate(a); c.dot(0, 0, 118, '#5a3010'); V.forEach((s, i) => { g.fillStyle = C[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 110, i * TAU / 8, (i + 1) * TAU / 8); g.fill(); g.save(); g.rotate((i + .5) * TAU / 8); c.txt(String(s), 76, 0, 24); g.restore(); c.dot(Math.cos(i * TAU / 8) * 113, Math.sin(i * TAU / 8) * 113, 4, '#fff3b0'); }); g.restore(); c.tok(170, 158, 24, '運', 'han'); g.fillStyle = '#fff'; g.strokeStyle = '#c33'; g.lineWidth = 3; g.beginPath(); g.moveTo(156, 30); g.lineTo(184, 30); g.lineTo(170, 58); g.closePath(); g.fill(); g.stroke(); c.hud = `${Math.min(2, k + 1)} / 2`;
    };
  }, { limit: 22, bg: 'neon' });

  /* =================== 끌고 피하고 받기 =================== */
  D('alkkagi', '⚫', '알까기', '내 알을 뒤로 당겼다 놓아 쳐내요 (3번)', c => {
    const P = []; [90, 143, 197, 250].forEach((x, i) => { P.push({ x, y: 226 + (i % 2) * 14, s: 0, r: 17, vx: 0, vy: 0 }); }); [80, 125, 170, 215, 260].forEach(x => P.push({ x: x + c.rr(-10, 10), y: c.rr(56, 120), s: 1, r: 17, vx: 0, vy: 0 }));
    let sel = null, n = 0, mv = false; c.score = 0;
    c.onDown = (x, y) => { if (!mv && n < 3) sel = P.filter(p => !p.s && !p.o).find(p => Math.hypot(p.x - x, p.y - y) < 28) || null; };
    c.onUp = (x, y) => { if (!sel) return; const dx = sel.x - x, dy = sel.y - y, l = Math.min(90, Math.hypot(dx, dy)); if (l > 8) { const q = Math.hypot(dx, dy); sel.vx = dx / q * l * 7.4; sel.vy = dy / q * l * 7.4; mv = true; n++; c.sfx('button'); } sel = null; };
    c.draw = dt => {
      const g = c.g; c.box(38, 28, 264, 246, 8, '#e0b070', '#6a3a14'); for (let i = 0; i < 9; i++) { c.line(54 + i * 29, 42, 54 + i * 29, 262, 'rgba(90,50,10,.45)', 1); if (i < 8) c.line(54, 42 + i * 31.4, 286, 42 + i * 31.4, 'rgba(90,50,10,.45)', 1); }
      for (let s = 0; s < 2; s++) { const h = dt / 2; P.forEach(p => { if (p.o) return; p.x += p.vx * h; p.y += p.vy * h; const f = Math.max(0, 1 - 1.7 * h), sp = Math.hypot(p.vx, p.vy); p.vx *= f; p.vy *= f; if (sp < 7) p.vx = p.vy = 0; if (p.x < 34 || p.x > 306 || p.y < 24 || p.y > 278) { p.o = .01; if (p.s) { c.score += 10; c.good(cl(p.x, 40, 300), cl(p.y, 50, 260), '+10'); } else { c.score -= 5; c.bad(cl(p.x, 40, 300), cl(p.y, 50, 260), '-5'); } } }); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.o || b.o) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d > 0 && d < 34) { const nx = dx / d, ny = dy / d, o = (34 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v > 0) { a.vx -= v * nx * .95; a.vy -= v * ny * .95; b.vx += v * nx * .95; b.vy += v * ny * .95; if (v > 40) { c.sfx('select'); c.burst((a.x + b.x) / 2, (a.y + b.y) / 2, ['#fff'], 5, 70); } } } } }
      P.forEach(p => { if (p.o) { p.o += dt; if (p.o < .4) { g.globalAlpha = 1 - p.o * 2.5; c.tok(p.x, p.y, 17 * (1 - p.o), p.s ? '漢' : '楚', p.s ? 'han' : 'cho'); g.globalAlpha = 1; } return; } c.shadow(p.x, p.y + 15, 15); c.tok(p.x, p.y, 17, p.s ? '漢' : '楚', p.s ? 'han' : 'cho'); });
      if (sel && c.held) { const dx = sel.x - c.px, dy = sel.y - c.py, l = Math.min(90, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); c.line(sel.x, sel.y, c.px, c.py, 'rgba(255,80,80,.6)', 3); g.save(); g.translate(sel.x, sel.y); g.rotate(a); const l2 = l * 1.2; c.line(20, 0, 20 + l2, 0, '#fff36b', 5); g.fillStyle = '#fff36b'; g.beginPath(); g.moveTo(32 + l2, 0); g.lineTo(18 + l2, -9); g.lineTo(18 + l2, 9); g.fill(); g.restore(); }
      if (mv && P.every(p => p.o || (!p.vx && !p.vy))) { mv = false; if (n >= 3 || P.every(p => !p.s || p.o)) c.end(c.score); } c.hud = `👉 ×${3 - n}`;
    };
  }, { limit: 24, bg: 'wood' });

  D('slice', '🍉', '과일 베기', '손가락으로 쓱! 폭탄은 피해요', c => {
    const F2 = []; for (let i = 0; i < 26; i++) { const b = c.R() < .18; F2.push({ t: .2 + i * .36 + c.rr(0, .2), x: c.rr(50, 290), vx: c.rr(-45, 45), vy: -c.rr(370, 450), e: b ? '💣' : c.pick(['🍉', '🍊', '🍎', '🍑', '🍍', '🥝']), b, y: 320 }); } let tr = [], lx = 0, ly = 0; c.score = 0;
    c.onDown = (x, y) => { lx = x; ly = y; tr = []; }; c.onMove = (x, y) => { if (!c.held) return; tr.push([x, y, c.t]); F2.forEach(f => { if (f.c || c.t < f.t || f.y > 310) return; const dx = x - lx, dy = y - ly, l = dx * dx + dy * dy, u = l ? cl(((f.x - lx) * dx + (f.y - ly) * dy) / l, 0, 1) : 0; if (Math.hypot(lx + dx * u - f.x, ly + dy * u - f.y) < 24 && l > 2) { f.c = .01; f.a = Math.atan2(dy, dx); if (f.b) { c.score = Math.max(0, c.score - 3); c.bad(f.x, f.y, '-3'); c.shake(14); c.burst(f.x, f.y, ['#555', '#ff7a1f'], 30, 220); } else { c.score++; c.sfx('capture'); c.burst(f.x, f.y, ['#ff5a5a', '#ffd34d', '#8aff6a'], 14, 160); } } }); lx = x; ly = y; };
    c.draw = dt => {
      const g = c.g; F2.forEach(f => { if (c.t < f.t || (f.y > 330 && f.vy > 0)) return; f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.c && !f.b) { f.c += dt; [-1, 1].forEach(s => { g.save(); g.translate(f.x + Math.sin(f.a) * s * f.c * -70, f.y + Math.cos(f.a) * s * f.c * 70); g.rotate(f.a + s * f.c * 2); g.beginPath(); g.rect(-40, s > 0 ? 0 : -40, 80, 40); g.clip(); g.rotate(-f.a); c.em(f.e, 0, 0, 44); g.restore(); }); } else if (!f.c) c.em(f.e, f.x, f.y, 44, f.x * .05 + c.t); });
      tr = tr.filter(p => c.t - p[2] < .14); for (let i = 1; i < tr.length; i++) c.line(tr[i - 1][0], tr[i - 1][1], tr[i][0], tr[i][1], `rgba(255,255,255,${i / tr.length})`, 2 + i / tr.length * 6);
      if (c.t > 10.8) c.end(c.score, c.score + '개');
    };
  }, { limit: 12, bg: 'wood' });

  D('catch', '🧺', '장기알 받기', '바구니를 움직여 받아요 · 폭탄 조심', c => {
    const F2 = []; for (let i = 0; i < 30; i++) { const r = c.R(); F2.push({ t: i * .38 + .1, x: c.rr(28, 312), v: c.rr(120, 175) + i * 3.4, k: r < .2 ? 2 : r < .3 ? 1 : 0, g: c.pick('車包馬象士卒'.split('')) }); } let bx = 170, ti = 0; c.score = 0;
    c.draw = (dt, now) => {
      const o = bx; bx += (cl(c.px, 30, 310) - bx) * .35; ti += ((bx - o) * .06 - ti) * .2; c.box(0, 272, W, 30, 0, '#5a7a3a');
      F2.forEach(f => { if (f.d || c.t < f.t) return; const y = -20 + (c.t - f.t) * f.v; if (y > 236 && y < 262 && Math.abs(f.x - bx) < 38) { f.d = 1; if (f.k === 2) { c.score = Math.max(0, c.score - 3); c.bad(bx, 220, '-3'); } else { const s = f.k ? 5 : 1; c.score += s; f.k ? c.great(bx, 220, '+5') : c.good(bx, 226, '+1'); } return; } if (y > 310) { f.d = 1; return; } f.k === 2 ? c.em('💣', f.x, y, 34, Math.sin(now * 8) * .2) : f.k ? (c.dot(f.x, y, 24, 'rgba(255,220,80,.35)'), c.tok(f.x, y, 17, '楚', 'cho', now * 2)) : c.tok(f.x, y, 15, f.g, 'han', now * 2 + f.x); });
      c.shadow(bx, 276, 34); c.em('🧺', bx, 254, 62, ti); if (c.t > 13 && F2.every(f => f.d) || c.t > 14.6) c.end(c.score);
    };
  }, { limit: 15, bg: 'sky' });

  D('dodge', '🏹', '화살 피하기', '손가락으로 끌어 끝까지 살아남아요', c => {
    const A2 = []; let x = 170, y = 160, nx = .2; c.score = 0;
    c.draw = (dt, now) => {
      const mx = cl(c.px, 16, 324), my = cl(c.py, 40, 280), d = Math.hypot(mx - x, my - y), sp = 330 * dt; if (d > 1) { x += (mx - x) * Math.min(1, sp / d); y += (my - y) * Math.min(1, sp / d); }
      nx -= dt; if (nx <= 0 && c.on) { nx = Math.max(.13, .5 - c.t * .024); const e = c.ri(4), p = c.R(), sx = e === 0 ? -10 : e === 1 ? 350 : p * W, sy = e === 2 ? -10 : e === 3 ? 310 : p * H, a = Math.atan2(y + c.rr(-50, 50) - sy, x + c.rr(-50, 50) - sx), v = 120 + c.t * 8; A2.push({ x: sx, y: sy, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
      A2.forEach(a => { a.x += a.vx * dt; a.y += a.vy * dt; const g = c.g; g.save(); g.translate(a.x, a.y); g.rotate(a.a); c.line(-16, 0, 8, 0, '#e0b070', 3); g.fillStyle = '#e8eef4'; g.beginPath(); g.moveTo(15, 0); g.lineTo(5, -5); g.lineTo(5, 5); g.fill(); c.line(-16, 0, -21, -4, '#ff5a5a', 2); c.line(-16, 0, -21, 4, '#ff5a5a', 2); g.restore(); if (!c.isOver() && c.on && Math.hypot(a.x + Math.cos(a.a) * 9 - x, a.y + Math.sin(a.a) * 9 - y) < 14) { c.bad(x, y, '맞았다!'); c.burst(x, y, ['#ff5a5a', '#fff'], 30); c.end(c.t, c.t.toFixed(1) + '초'); } });
      if (c.held) { c.g.strokeStyle = 'rgba(255,255,255,.3)'; c.g.beginPath(); c.g.arc(mx, my, 24, 0, TAU); c.g.stroke(); } c.tok(x, y, 16, '卒', 'cho', Math.sin(now * 14) * .15); c.score = c.t.toFixed(1); if (c.t >= 17.5) c.end(20, '끝까지 생존!');
    };
    c.timeout = () => c.end(20, '끝까지 생존!');
  }, { limit: 18, bg: 'grass' });

  D('mole', '🐹', '두더지 장군', '漢만 콕! 楚는 우리 편이에요', c => {
    const M = []; let t = .2; for (let i = 0; i < 30 && t < 10.5; i++) { let h; do { h = c.ri(9); } while (M.slice(-4).some(q => q.h === h)); M.push({ h, t, d: Math.max(.6, 1.05 - i * .018), f: c.R() < .24 }); t += Math.max(.25, .5 - i * .009); } c.score = 0; const X = i => 72 + i % 3 * 98, Y = i => 104 + Math.floor(i / 3) * 74;
    c.onDown = (x, y) => { const m = M.find(q => !q.k && c.t > q.t && c.t < q.t + q.d && Math.abs(X(q.h) - x) < 40 && Math.abs(Y(q.h) - 10 - y) < 38); if (!m) return; m.k = c.t; if (m.f) { c.score -= 2; c.bad(X(m.h), Y(m.h) - 20, '-2 우리 편!'); } else { c.score++; c.sfx('capture'); c.good(X(m.h), Y(m.h) - 20, '퍽!'); c.shake(4); } };
    c.draw = () => {
      const g = c.g; for (let i = 0; i < 9; i++) { g.fillStyle = '#4a2c14'; g.beginPath(); g.ellipse(X(i), Y(i) + 12, 38, 13, 0, 0, TAU); g.fill(); g.fillStyle = '#1e1006'; g.beginPath(); g.ellipse(X(i), Y(i) + 11, 31, 9, 0, 0, TAU); g.fill(); }
      M.forEach(m => { const u = c.t - m.t; if (u < 0 || u > m.d || (m.k && c.t - m.k > .22)) return; const up = Math.min(1, u * 7, (m.d - u) * 7) * (m.k ? 1 - (c.t - m.k) * 4 : 1), x = X(m.h), y = Y(m.h); g.save(); g.beginPath(); g.rect(x - 40, y - 70, 80, 84); g.clip(); c.tok(x, y + 36 - up * 44, 25, m.f ? '楚' : '漢', m.f ? 'cho' : 'han'); g.restore(); if (m.k) c.em('🔨', x + 22, y - 34, 40, .5); });
      if (c.t > 11.5) c.end(c.score, c.score + '마리');
    };
  }, { limit: 12, bg: 'grass' });

  D('reel', '🐋', '월척 끌기', '꾹 누르면 위로! 물고기를 칸 안에 가둬요', c => {
    const q = [c.rr(.7, 1.1), c.rr(1.6, 2.4), c.rr(0, 6), c.rr(0, 6)]; let y = 200, v = 0, inn = 0, pr = .3; c.score = 0;
    c.draw = (dt, now) => {
      if (c.on) { v += (c.held ? -520 : 420) * dt; v *= .985; y += v * dt; if (y > 226) { y = 226; v = -v * .3; } if (y < 74) { y = 74; v = 0; } }
      const f = 150 + Math.sin(c.t * q[0] + q[2]) * 46 + Math.sin(c.t * q[1] + q[3]) * 36, ok = Math.abs(f - y) < 34; if (c.on) { if (ok) inn += dt; pr = cl(pr + (ok ? .16 : -.12) * dt, 0, 1); }
      const g = c.g; c.box(150, 34, 46, 230, 12, 'rgba(0,20,50,.6)', '#7fd6ff'); const l = g.createLinearGradient(0, y - 34, 0, y + 34); l.addColorStop(0, ok ? '#9dffb0' : '#5ad88a'); l.addColorStop(1, ok ? '#3ddc84' : '#2a9a5a'); c.box(154, y - 34, 38, 68, 9, l); c.em('🐋', 173, f, 32, Math.sin(now * 9) * .2);
      c.em('🎣', 80, 120, 80); if (ok) c.line(110, 90, 160, f, '#fff', 1.5); c.score = Math.round(inn / 10 * 100) + '%'; c.box(224, 70, 20, 170, 10, 'rgba(0,0,0,.45)'); c.box(226, 238 - pr * 166, 16, pr * 166, 8, '#ffd34d'); c.txt(c.held ? '올라가요 ▲' : '내려가요 ▼', 286, 150, 13);
      if (c.t > 10) { const s = Math.round(inn * 10); s > 70 ? c.great(170, 80, '월척이다!') : 0; c.end(s, s + '%'); }
    };
  }, { limit: 11, bg: 'sea' });

  D('pong', '🏓', '벽치기', '막대를 움직여 공을 떨어뜨리지 마요', c => {
    let x = 170, bx = 170, by = 90, a = c.rr(.6, 1.1) * (c.ri(2) ? 1 : -1), v = 170, vx = Math.sin(a) * v, vy = Math.cos(a) * v, n = 0; const tr = []; c.score = 0;
    c.draw = dt => {
      x += (cl(c.px, 40, 300) - x) * .5; bx += vx * dt; by += vy * dt; if (bx < 16 || bx > 324) { vx = -vx; bx = cl(bx, 16, 324); c.sfx('select'); } if (by < 44) { vy = Math.abs(vy); c.sfx('select'); c.burst(bx, 40, ['#7fd6ff'], 6, 80); }
      const pw = Math.max(25, 38 - n * .8); if (by > 246 && by < 262 && vy > 0 && Math.abs(bx - x) < pw + 9) { n++; c.score = n; v *= 1.075; const t = cl((bx - x) / pw, -1, 1) * 1; vx = Math.sin(t) * v; vy = -Math.cos(t) * v; c.good(bx, 240, ''); } if (by > 310) { c.bad(cl(bx, 40, 300), 270, '놓쳤다!'); c.end(n, n + '번'); }
      tr.push([bx, by]); if (tr.length > 9) tr.shift(); c.box(6, 30, 6, 262, 3, '#7a5aff'); c.box(328, 30, 6, 262, 3, '#7a5aff'); c.box(6, 30, 328, 6, 3, '#7a5aff'); tr.forEach((p, i) => c.dot(p[0], p[1], i, `rgba(110,255,207,${i / 20})`)); c.dot(bx, by, 9, '#fff'); c.box(x - pw, 254, pw * 2, 11, 6, '#6dffcf', '#fff'); if (n >= 25) c.end(n, '벽치기 신!');
    };
  }, { limit: 32, bg: 'neon' });

  D('flap', '🐉', '용 날기', '콕콕 눌러 구름문을 통과해요', c => {
    const P = []; for (let i = 0; i < 20; i++) P.push({ x: 300 + i * 158, y: c.rr(90, 205), g: Math.max(42, 58 - i) }); let y = 150, v = 0, s = 0, n = 0; c.score = 0;
    c.onDown = () => { v = -235; c.sfx('button'); };
    c.draw = (dt, now) => {
      if (c.on) { v += 720 * dt; y += v * dt; s += (118 + n * 3) * dt; } P.forEach(p => { const x = p.x - s; if (x < -40 || x > 380) return; const l = c.g.createLinearGradient(x - 20, 0, x + 20, 0); l.addColorStop(0, '#d9502e'); l.addColorStop(.5, '#ff9a6a'); l.addColorStop(1, '#a8321c'); c.box(x - 20, -10, 40, p.y - p.g + 10, 6, l, '#5a1408'); c.box(x - 20, p.y + p.g, 40, 320, 6, l, '#5a1408'); c.box(x - 25, p.y - p.g - 14, 50, 14, 4, '#ffd34d'); c.box(x - 25, p.y + p.g, 50, 14, 4, '#ffd34d'); if (!p.d && x < 60) { p.d = 1; n++; c.score = n; c.sfx('select'); c.pop(80, y - 20, '+1'); } if (Math.abs(x - 80) < 32 && Math.abs(y - p.y) > p.g - 12 && c.on && !c.isOver()) { c.bad(80, y, '쿵!'); c.end(n, n + '개'); } });
      if ((y > 290 || y < 4) && !c.isOver()) { c.bad(80, cl(y, 30, 270), '으악!'); c.end(n, n + '개'); } c.em('🐉', 80, y, 48, cl(v * .0015, -.4, .6), -1); if (n >= 15) c.end(n, '용의 비행!');
    };
  }, { limit: 30, bg: 'sun' });

  D('cross', '🚦', '졸 길 건너기', '눌러서 한 칸 앞으로! 수레를 피해요', c => {
    const L = []; for (let i = 0; i < 5; i++) L.push({ v: c.rr(70, 130) * (i % 2 ? 1 : -1) * (1 + i * .1), g: c.rr(120, 165), o: c.rr(0, 160) }); let r = 0, py = 262, n = 0, safe = 0; c.score = 0; const Y = i => 262 - i * 38;
    c.onDown = () => { if (safe > 0) return; r++; c.sfx('button'); if (r > 5) { n += 1; c.score = n * 6; c.great(170, 50, '통과!'); r = 0; safe = .5; } else c.score = n * 6 + r; };
    c.draw = (dt, now) => {
      safe -= dt; py += (Y(r) - py) * .35; c.box(0, 246, W, 40, 0, '#7ac65a'); c.box(0, 34, W, 34, 0, '#7ac65a'); L.forEach((l, i) => { const y = Y(i + 1); c.box(0, y - 18, W, 36, 0, i % 2 ? '#3e4450' : '#363b46'); for (let x = 0; x < W; x += 40) c.box(x, y + 17, 20, 2, 1, 'rgba(255,255,255,.5)'); for (let k = 0; k < 4; k++) { const sp = l.g * 4, x = (((l.o + k * l.g + l.v * c.t) % sp) + sp) % sp - 60; c.shadow(x, y + 12, 18); c.tok(x, y, 16, '車', 'han', l.v * c.t * .03); if (r === i + 1 && Math.abs(x - 170) < 27 && Math.abs(py - y) < 14 && c.on && !c.isOver() && safe < 0) { c.bad(170, y, '치였다!'); c.burst(170, y); r = 0; safe = .6; c.score = Math.max(0, n * 6 - 1); } } });
      c.shadow(170, py + 13, 14); c.tok(170, py, 15, '卒', 'cho', Math.sin(now * 12) * .1); c.hud = `${n}번 통과`;
    };
  }, { limit: 16, bg: 'grass' });

  D('circle', '⭕', '완벽한 동그라미', '한 번에 동그라미를 그려요 (2번)', c => {
    let P = [], k = 0, best = 0, fit = null; c.score = 0;
    c.onDown = (x, y) => { if (fit) return; P = [[x, y]]; }; c.onMove = (x, y) => { if (c.held && P.length && !fit) { const l = P[P.length - 1]; if (Math.hypot(l[0] - x, l[1] - y) > 3) P.push([x, y]); } };
    c.onUp = () => { if (fit || P.length < 14) { P = fit ? P : []; return; } const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length, rs = P.map(p => Math.hypot(p[0] - cx, p[1] - cy)), m = rs.reduce((a, b) => a + b, 0) / rs.length, sd = Math.sqrt(rs.reduce((a, r) => a + (r - m) ** 2, 0) / rs.length) / m, gap = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) / m; let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const cov = cl(len / (TAU * m), 0, 1); let s = Math.round(cl((100 - sd * 330 - Math.max(0, gap - .1) * 25) * cov * (m < 34 ? m / 34 : 1), 0, 100)); fit = { cx, cy, m }; best = Math.max(best, s); c.score = best; s >= 92 ? c.great(170, 60, s + '점!!') : c.good(170, 60, s + '점'); c.after(1100, () => { if (++k >= 2) c.end(best); else { P = []; fit = null; } }); };
    c.timeout = () => {};
    c.draw = () => { const g = c.g; if (!P.length) { g.setLineDash([6, 8]); g.strokeStyle = 'rgba(120,80,20,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(170, 156, 84, 0, TAU); g.stroke(); g.setLineDash([]); c.txt('여기에 동그라미!', 170, 156, 20, '#8a5a20', 'center', 0); } if (fit) { g.strokeStyle = 'rgba(255,90,90,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(fit.cx, fit.cy, fit.m, 0, TAU); g.stroke(); } g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#2a1a10'; g.lineWidth = 9; g.beginPath(); P.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); if (c.held && P.length) c.em('🖌️', c.px + 14, c.py - 16, 38); c.hud = `${Math.min(2, k + 1)} / 2 (좋은 쪽)`; };
  }, { limit: 16, bg: 'paper' });

  D('scratch', '🎟️', '복권 긁기', '아홉 칸 중 세 칸만 긁어요', c => {
    const V = c.shuf([5, 5, 10, 10, 20, 20, 50, 70, 100]), S = V.map(() => 0); let n = 0, cur = -1; c.score = 0; const X = i => 84 + i % 3 * 86, Y = i => 90 + Math.floor(i / 3) * 70; const hit = (x, y) => [0, 1, 2, 3, 4, 5, 6, 7, 8].find(i => Math.abs(X(i) - x) < 38 && Math.abs(Y(i) - y) < 30);
    const rub = (x, y, a) => { const i = hit(x, y); if (i == null || S[i] >= 1) return; if (cur >= 0 && cur !== i && S[cur] < 1) return; if (n >= 3 && S[i] === 0) return; if (S[i] === 0) { n++; cur = i; } S[i] = Math.min(1, S[i] + a); if (Math.random() < .5) c.burst(x, y, ['#c8ccd4', '#eee'], 2, 60); if (S[i] >= 1) { cur = -1; c.score += V[i]; V[i] >= 50 ? c.great(X(i), Y(i), '+' + V[i]) : c.good(X(i), Y(i), '+' + V[i]); if (S.filter(s => s >= 1).length >= 3) { c.after(300, () => S.forEach((s, j) => { if (s < 1) S[j] = 2; })); c.after(900, () => c.end(c.score)); } } };
    c.onDown = (x, y) => rub(x, y, .25); c.onMove = (x, y) => { if (c.held) rub(x, y, .09); };
    c.draw = () => { c.box(28, 38, 284, 236, 18, '#ffcf4d', '#a8641a'); c.txt('★ 선공 복권 ★', 170, 50, 15, '#8a1c1c', 'center', 0); V.forEach((v, i) => { const x = X(i), y = Y(i); c.box(x - 36, y - 27, 72, 54, 10, '#fffbe8', '#c98a2a'); c.g.globalAlpha = S[i] === 2 ? .35 : 1; c.txt(String(v), x, y, 26, v >= 50 ? '#d0202c' : '#5a3410', 'center', 0); c.g.globalAlpha = 1; if (S[i] < 1) { c.g.globalAlpha = 1 - S[i] * .75; const l = c.g.createLinearGradient(x - 36, y - 27, x + 36, y + 27); l.addColorStop(0, '#aab2c0'); l.addColorStop(.5, '#e8ecf2'); l.addColorStop(1, '#9aa2b2'); c.box(x - 36, y - 27, 72, 54, 10, l); c.txt('?', x, y, 26, '#fff'); c.g.globalAlpha = 1; } }); c.hud = `🪙 ×${3 - n}`; };
  }, { limit: 18, bg: 'neon' });

  /* =================== 박자 =================== */
  D('rhythm', '🥁', '장단 맞추기', '덩은 왼쪽, 덕은 오른쪽! 박자에 맞춰요', c => {
    const N = []; let t = 1.3; const bt = c.rr(.4, .48); const pat = c.pick(['0.110.10', '0.010.11', '01.10.01', '0..10.11']); for (let r = 0; r < 3; r++) for (const q of pat) { if (q !== '.') N.push({ t, k: +q }); t += bt * (r === 2 ? .88 : 1); } const E = t + .6; let cb = 0; c.score = 0; const fl = [0, 0];
    const hit = k => { fl[k] = 1; c.sfx(k ? 'button' : 'slam'); const n = N.find(q => !q.h && q.k === k && Math.abs(q.t - c.t) < .2); if (!n) { cb = 0; return; } n.h = 1; const e = Math.abs(n.t - c.t), s = e < .06 ? 3 : e < .12 ? 2 : 1; cb++; c.score += s; c.pop(170, 90, s === 3 ? '얼쑤!' : s === 2 ? '좋다!' : '음…', s === 3 ? '#ffe36b' : '#b6ffe0', 26); if (s === 3) c.burst(70, 150, null, 12); };
    c.onDown = x => hit(x < 170 ? 0 : 1); c.start = () => c.btns(['🔴 덩', '🔵 덕'], hit, 'big');
    c.draw = dt => { const g = c.g; fl[0] *= .85; fl[1] *= .85; c.box(0, 112, W, 76, 0, 'rgba(0,0,0,.45)'); g.lineWidth = 4; g.strokeStyle = '#fff'; g.beginPath(); g.arc(70, 150, 27, 0, TAU); g.stroke(); c.dot(70, 150, 25, `rgba(255,120,120,${fl[0] * .6})`); c.dot(70, 150, 25, `rgba(120,170,255,${fl[1] * .6})`); N.forEach(n => { if (n.h) return; const x = 70 + (n.t - c.t) * 210; if (x < -20) { n.h = 2; cb = 0; return; } if (x > 380) return; c.dot(x, 150, 21, '#fff'); c.dot(x, 150, 18, n.k ? '#3a8bff' : '#ff4d4d'); c.txt(n.k ? '덕' : '덩', x, 150, 16); }); c.em('🪘', 170, 236, 90, (fl[1] - fl[0]) * .12); if (cb > 2) c.txt(cb + '연속', 170, 60, 20, '#ff9ad5'); if (c.t > E) c.end(c.score); };
  }, { limit: 16, bg: 'fire' });

  D('flags', '🚩', '청기 백기', '말한 대로만 깃발을 움직여요', c => {
    const A2 = ['청기 올려', '청기 내려', '백기 올려', '백기 내려'], Q = []; const s = [0, 0]; for (let i = 0; i < 9; i++) { const w = c.ri(2), up = 1 - s[w]; s[w] = up; const a = w * 2 + (up ? 0 : 1), nm = ['청기', '백기'], v = u => (u ? '올려' : '내려'); let o = 1 - w; Q.push({ a, tx: c.R() < .5 && i > 1 ? `${nm[o]} ${s[o] ? '내리지' : '올리지'} 말고 ${nm[w]} ${v(up)}!` : `${nm[w]} ${v(up)}!`, w, up }); }
    let k = 0, ok = 0, t0 = 0; const f = [0, 0], fv = [0, 0]; c.score = 0;
    const step = i => { if (k >= Q.length) return; const q = Q[k]; if (i === q.a) { ok++; c.score = ok; c.good(170, 80, '척!'); } else c.bad(170, 80, i < 0 ? '늦었다!' : '틀렸다!'); f[q.w] = q.up; k++; t0 = c.t; if (k >= Q.length) c.end(ok, `${ok}/9 · ${c.t.toFixed(1)}초`); };
    c.start = () => { t0 = c.t; c.btns(A2, step, 'big sm'); };
    c.draw = (dt, now) => { const q = Q[Math.min(k, 8)], T = Math.max(1.5, 2.6 - k * .12); if (c.on && !c.isOver() && c.t - t0 > T) step(-1); c.shadow(170, 266, 44); c.tok(170, 226, 38, '士', 'cho'); [0, 1].forEach(i => { fv[i] += (f[i] - fv[i]) * .25; const s2 = i ? 1 : -1, a = lerp(.7, -1.15, fv[i]), x = 170 + s2 * 36, y = 218; c.g.save(); c.g.translate(x, y); c.g.scale(s2, 1); c.g.rotate(a); c.line(0, 0, 70, 0, '#e0b070', 5); c.g.fillStyle = i ? '#fff' : '#3a7bff'; c.g.beginPath(); c.g.moveTo(34, -2); c.g.lineTo(76, -2); c.g.lineTo(72 + Math.sin(now * 6) * 3, -34); c.g.lineTo(34, -30); c.g.fill(); c.g.restore(); }); if (c.on && k < 9) { c.box(14, 66, 312, 48, 16, 'rgba(255,255,255,.94)'); c.txt(q.tx, 170, 90, q.tx.length > 13 ? 20 : 27, q.w ? '#444' : '#2a5ae0', 'center', 0); c.box(24, 116, 292 * cl(1 - (c.t - t0) / T, 0, 1), 5, 2, '#ff6b6b'); } c.hud = `${Math.min(9, k + 1)} / 9`; };
  }, { limit: 26, bg: 'grass' });

  /* =================== 눈썰미 · 머리 =================== */
  D('hue', '🌈', '다른 색 찾기', '혼자 색이 다른 칸을 눌러요', c => {
    let k = -1, q = null; c.score = 0; const mk = () => { k++; if (k >= 7) return c.end(k, c.t.toFixed(1) + '초'); const n = [2, 3, 3, 4, 4, 5, 5][k], h = c.ri(360), d = Math.max(5, 19 - k * 2.2); q = { n, at: c.ri(n * n), h, l: 55, d: c.ri(2) ? d : -d }; c.hud = `${k + 1} / 7`; }; let pen = 0; c.start = mk;
    c.onDown = (x, y) => { if (!q) return; const s = 220 / q.n, a = Math.floor((x - 60) / s), b = Math.floor((y - 46) / s); if (a < 0 || b < 0 || a >= q.n || b >= q.n) return; if (b * q.n + a === q.at) { c.score++; c.good(x, y, '여기!'); mk(); } else { c.bad(x, y, '+1초'); c.t += 1; } };
    c.timeout = () => c.end(c.score, c.score + '개');
    c.draw = () => { c.box(50, 36, 240, 240, 18, 'rgba(0,0,0,.4)'); if (!q) return; const s = 220 / q.n; for (let i = 0; i < q.n * q.n; i++) c.box(60 + i % q.n * s + 3, 46 + Math.floor(i / q.n) * s + 3, s - 6, s - 6, 9, `hsl(${q.h},72%,${q.l + (i === q.at ? q.d : 0)}%)`); };
  }, { limit: 22 });

  D('order', '🔢', '차례로 누르기', '1부터 12까지 빠르게!', c => {
    const N = c.shuf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); let n = 1; c.score = 0; const X = i => 58 + i % 4 * 75, Y = i => 84 + Math.floor(i / 4) * 78, j = N.map(() => [c.rr(-10, 10), c.rr(-10, 10), c.rr(-.3, .3)]);
    c.onDown = (x, y) => { let i = -1, bd = 36; N.forEach((v, q) => { const d = Math.hypot(X(q) + j[q][0] - x, Y(q) + j[q][1] - y); if (v >= n && d < bd) { bd = d; i = q; } }); if (i < 0) return; if (N[i] === n) { n++; c.score = n - 1; c.good(x, y, ''); if (n > 12) c.end(12, c.t.toFixed(2) + '초'); } else { c.bad(x, y, '+1초'); c.t += 1; } }; c.timeout = () => c.end(n - 1, n - 1 + '개');
    c.draw = () => { N.forEach((v, i) => { const x = X(i) + j[i][0], y = Y(i) + j[i][1]; c.g.globalAlpha = v < n ? .18 : 1; c.tok(x, y, 29, String(v), v % 2 ? 'cho' : 'han', j[i][2]); c.g.globalAlpha = 1; }); c.hud = n <= 12 ? '다음 ' + n : '끝!'; };
  }, { limit: 22, bg: 'wood' });

  D('ladder', '🪜', '사다리 타기', '보물로 이어지는 줄을 골라요', c => {
    let k = 0, q = null; c.score = 0; const X = i => 50 + i * 60; const mk = () => { const r = []; for (let y = 0; y < 9; y++) { const a = c.ri(4); r.push({ y: 74 + y * 18, a }); } const go = i => { const p = [[X(i), 56]]; r.forEach(z => { if (z.a === i || z.a === i - 1) { p.push([X(i), z.y]); i = z.a === i ? i + 1 : i - 1; p.push([X(i), z.y]); } }); p.push([X(i), 248]); return { p, e: i }; }; const w = c.ri(5); q = { r, go, w, s: -1, u: 0 }; c.hud = `${k + 1} / 2`; }; mk();
    c.onDown = x => { if (q.s >= 0) return; const i = cl(Math.round((x - 50) / 60), 0, 4); q.s = i; q.path = q.go(i); q.tt = c.t; c.sfx('button'); };
    c.draw = dt => { for (let i = 0; i < 5; i++) { c.line(X(i), 56, X(i), 248, '#e0b070', 6); c.tok(X(i), 44, 17, '卒車馬象包'[i], q.s === i ? 'han' : 'cho'); i === q.w ? c.em('💰', X(i), 266, 32) : c.em('💨', X(i), 266, 22); } q.r.forEach(z => c.line(X(z.a), z.y, X(z.a + 1), z.y, '#e0b070', 6)); if (q.s >= 0) { q.u += dt * 420; let l = q.u; const P = q.path.p; let x = P[0][0], y = P[0][1]; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), u = Math.min(1, l / d); x = lerp(P[i - 1][0], P[i][0], u); y = lerp(P[i - 1][1], P[i][1], u); c.line(P[i - 1][0], P[i - 1][1], x, y, '#ff5a5a', 6); l -= d; if (l <= 0) break; } c.dot(x, y, 9, '#fff'); if (l > 0 && !q.f) { q.f = 1; const ok = q.path.e === q.w; if (ok) { c.score++; c.great(x, 230, '보물!'); } else c.bad(x, 230, '꽝!'); c.after(800, () => { if (++k >= 2) c.end(c.score, `${c.score}/2 · ${c.t.toFixed(1)}초`); else mk(); }); } } };
  }, { limit: 24, bg: 'cave' });

  D('dirs', '🧭', '반대로 가!', '파랑은 그대로, 빨강은 반대 방향!', c => {
    const A2 = ['⬆️', '⬇️', '⬅️', '➡️'], O = [1, 0, 3, 2], R2 = [-Math.PI / 2, Math.PI / 2, Math.PI, 0]; quiz(c, 9, () => { const d = c.ri(4), r = c.ri(2); return { ch: A2, a: r ? O[d] : d, draw: (dt, now) => { const g = c.g; c.dot(170, 156, 88, r ? 'rgba(255,70,80,.3)' : 'rgba(70,140,255,.3)'); g.save(); g.translate(170, 156); g.rotate(R2[d]); const s = 1 + Math.sin(now * 9) * .05; g.scale(s, s); g.fillStyle = r ? '#ff4d5e' : '#4d9bff'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(70, 0); g.lineTo(6, -58); g.lineTo(6, -24); g.lineTo(-62, -24); g.lineTo(-62, 24); g.lineTo(6, 24); g.lineTo(6, 58); g.closePath(); g.fill(); g.stroke(); g.restore(); c.txt(r ? '반대로!' : '그대로!', 170, 268, 22, r ? '#ff9aa5' : '#9fc8ff'); } }; }, 'big');
  }, { limit: 22 });

  D('shadow', '👤', '그림자 주인', '그림자의 주인을 찾아요', c => {
    const E = ['🐘', '🐎', '🐉', '🏯', '⚔️', '🛡️', '🏹', '🐢', '🦅', '🐅', '🐓', '🚩', '👑', '🔔', '🍶', '🐇', '🐒', '🦌']; quiz(c, 5, () => { const s = c.shuf(E).slice(0, 4), a = c.ri(4), o = document.createElement('canvas'); o.width = o.height = 320; const g = o.getContext('2d'); g.font = '230px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s[a], 160, 170); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0614'; g.fillRect(0, 0, 320, 320); return { ch: s, a, draw: (dt, now, lk) => { c.dot(170, 150, 108, 'rgba(255,230,170,.85)'); c.g.save(); c.g.translate(170, 150); c.g.rotate(Math.sin(now * 2) * .1); lk ? c.em(s[a], 0, 0, 120) : c.g.drawImage(o, -84, -88, 168, 168); c.g.restore(); } }; }, 'emo');
  }, { limit: 20, bg: 'night' });

  D('change', '💰', '엽전 계산', '모두 얼마일까요?', c => {
    quiz(c, 4, k => { const T = [[500, '#d8dde6', 25], [100, '#c8ccd4', 22], [50, '#e0b050', 20], [10, '#c87a3a', 17]], C = []; let sum = 0; for (let i = 0; i < 5 + k; i++) { const t = T[c.ri(4)]; C.push({ t, x: 60 + i % 5 * 55 + c.rr(-8, 8), y: 100 + Math.floor(i / 5) * 74 + c.rr(-10, 14) }); sum += t[0]; } const q = near(c, sum, [sum + 50, sum - 50, sum + 100, sum - 100, sum + 10, sum - 10].filter(v => v > 0), 3); return Object.assign(q, { draw: () => { C.forEach(o => { c.shadow(o.x, o.y + o.t[2] * .9, o.t[2]); c.dot(o.x, o.y, o.t[2] + 2, 'rgba(0,0,0,.4)'); c.dot(o.x, o.y, o.t[2], o.t[1]); c.g.lineWidth = 2; c.g.strokeStyle = 'rgba(255,255,255,.6)'; c.g.beginPath(); c.g.arc(o.x, o.y, o.t[2] - 4, 0, TAU); c.g.stroke(); c.txt(String(o.t[0]), o.x, o.y, 15, '#3a2410', 'center', 0); }); c.txt('모두 얼마?', 170, 262, 22, '#ffe9b0'); } }); }, 'big');
  }, { limit: 28, bg: 'wood' });

  D('clock', '🕰️', '시계 읽기', '몇 시 몇 분일까요?', c => {
    quiz(c, 4, () => { const h = 1 + c.ri(12), m = c.ri(12) * 5, f = (a, b) => `${a}시 ${b ? b + '분' : '정각'}`; const q = near(c, f(h, m), [f(h % 12 + 1, m), f((h + 10) % 12 + 1, m), f(h, (m + 30) % 60), f(m / 5 || 12, h % 12 * 5), f(h, (m + 10) % 60)], 4); return Object.assign(q, { draw: () => { c.dot(170, 150, 112, '#6a3a18'); c.dot(170, 150, 102, '#fffaf0'); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r = i % 5 ? 96 : 90; c.line(170 + Math.cos(a) * r, 150 + Math.sin(a) * r, 170 + Math.cos(a) * 99, 150 + Math.sin(a) * 99, '#5a3410', i % 5 ? 1 : 4); } [12, 3, 6, 9].forEach((n, i) => c.txt(String(n), 170 + [0, 76, 0, -76][i], 150 + [-76, 0, 76, 0][i], 20, '#5a3410', 'center', 0)); const ha = ((h % 12) + m / 60) / 12 * TAU - Math.PI / 2, ma = m / 60 * TAU - Math.PI / 2; c.line(170, 150, 170 + Math.cos(ha) * 50, 150 + Math.sin(ha) * 50, '#2a1a10', 8); c.line(170, 150, 170 + Math.cos(ma) * 80, 150 + Math.sin(ma) * 80, '#c0202c', 5); c.dot(170, 150, 7, '#2a1a10'); } }); }, 'big sm');
  }, { limit: 26 });

  D('mirror', '🪞', '뒤집힌 글자', '거울처럼 뒤집힌 글자 하나를 찾아요', c => {
    let k = -1, q = null; c.score = 0; const mk = () => { k++; if (k >= 5) return c.end(5, c.t.toFixed(1) + '초'); const as = c.shuf('包馬象將漢砲'.split('')), at = c.ri(6), o = c.shuf('車包馬兵卒象將漢楚砲'.split('').filter(v => v !== as[0])).slice(0, 5); o.splice(at, 0, as[0]); q = { ch: o, at }; c.hud = `${k + 1} / 5`; }; c.start = mk; const X = i => 70 + i % 3 * 100, Y = i => 112 + Math.floor(i / 3) * 104;
    c.onDown = (x, y) => { if (!q) return; const i = [0, 1, 2, 3, 4, 5].find(j => Math.abs(X(j) - x) < 46 && Math.abs(Y(j) - y) < 48); if (i == null) return; if (i === q.at) { c.score++; c.good(x, y, '찾았다!'); mk(); } else { c.bad(x, y, '+1.5초'); c.t += 1.5; } }; c.timeout = () => c.end(c.score, c.score + '개');
    c.draw = () => { if (q) q.ch.forEach((h, i) => { c.g.save(); c.g.translate(X(i), Y(i)); if (i === q.at) c.g.scale(-1, 1); c.tok(0, 0, 41, h, i % 2 ? 'han' : 'cho', 0); c.g.restore(); }); };
  }, { limit: 24 });

  D('gone', '🫥', '사라진 하나', '무엇이 사라졌을까요?', c => {
    const E = ['🍎', '🍌', '🍇', '🍓', '🍑', '🍋', '🥕', '🌽', '🍄', '🧀', '🍩', '🍪', '🎲', '⚽', '🎈', '🔑', '🧦', '☂️']; quiz(c, 3, k => { const n = 6 + k, s = c.shuf(E).slice(0, n), g = c.ri(n), left = c.shuf(s.filter((_, i) => i !== g)), q = near(c, s[g], left, 4); let u = 0; const P = i => [70 + i % 4 * 67, 110 + Math.floor(i / 4) * 76]; return Object.assign(q, { wait: 2700, draw: dt => { u += dt; const a = u < 1.9 ? s : left; if (u > 1.9 && u < 2.4) { c.box(26, 60, 288, 190, 16, '#7a1c2a', '#ffd34d'); c.txt('짠!', 170, 155, 44, '#ffe36b'); return; } a.forEach((e, i) => { const [x, y] = P(i); c.shadow(x, y + 22, 20); c.em(e, x, y, 46); }); c.txt(u < 1.9 ? '잘 봐 두세요!' : '무엇이 사라졌나요?', 170, 264, 20, '#ffe9b0'); } }); }, 'emo');
  }, { limit: 30, bg: 'wood' });

  D('moves', '♞', '행마 퀴즈', '이 기물이 갈 수 있는 자리를 눌러요', c => {
    const K = { 車: [[0, -2], [0, 3], [3, 0], [-2, 0], [-3, 0], [0, -3]], 馬: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], 象: [[2, 3], [3, 2], [-2, 3], [-3, 2], [2, -3], [3, -2], [-2, -3], [-3, -2]], 卒: [[0, -1], [1, 0], [-1, 0]] }; let k = -1, q = null, pt = null; c.score = 0; const S = 33, P = v => [170 + v[0] * S, 152 + v[1] * S];
    const mk = () => { k++; if (k >= 6) { q = null; return c.end(c.score, `${c.score}/6 · ${c.t.toFixed(1)}초`); } const g = c.pick(Object.keys(K)), ok = c.pick(K[g]), all = Object.values(K).flat().concat([[1, 1], [2, 2], [-1, 1], [0, 1], [-2, -2]]), bad = c.shuf(all.filter(v => !K[g].some(o => o[0] === v[0] && o[1] === v[1]) && !(g === '車' && (!v[0] || !v[1])))), u = [ok]; for (const b of bad) if (u.length < 4 && !u.some(o => o[0] === b[0] && o[1] === b[1])) u.push(b); q = { g, ok, u: c.shuf(u) }; pt = null; c.hud = `${k + 1} / 6`; }; c.start = mk;
    c.onDown = (x, y) => { if (!q || pt) return; const v = q.u.find(o => Math.hypot(P(o)[0] - x, P(o)[1] - y) < 21); if (!v) return; pt = v; if (v === q.ok) { c.score++; c.good(x, y, '정답!'); } else c.bad(x, y, '땡!'); c.after(v === q.ok ? 350 : 800, mk); };
    c.draw = (dt, now) => { c.box(56, 38, 228, 228, 10, '#e8bd80', '#6a3a14'); for (let i = -3; i <= 3; i++) { c.line(170 + i * S, 53, 170 + i * S, 251, 'rgba(80,40,10,.7)', 1.5); c.line(71, 152 + i * S, 269, 152 + i * S, 'rgba(80,40,10,.7)', 1.5); } if (!q) return; q.u.forEach(v => { const [x, y] = P(v), r = 13 + Math.sin(now * 5) * 1.5; c.dot(x, y, r, pt && v === q.ok ? '#3ddc84' : pt === v ? '#ff5a5a' : 'rgba(40,120,255,.75)'); c.dot(x, y, r - 5, 'rgba(255,255,255,.8)'); }); if (pt === q.ok) c.tok(...P(q.ok), 17, q.g, 'cho'); else c.tok(170, 152, 18, q.g, 'cho'); };
  }, { limit: 24, bg: 'wood' });

  D('bigger', '🐘', '어느 쪽이 커?', '계산해서 더 큰 쪽을 눌러요', c => {
    let k = -1, q = null; c.score = 0; const ex = l => { const o = c.ri(3), a = 2 + c.ri(8), b = 2 + c.ri(8); return o === 0 ? [`${a + l} + ${b + l}`, a + b + l * 2] : o === 1 ? [`${a} × ${b}`, a * b] : [`${20 + a + l} − ${b}`, 20 + a + l - b]; };
    const mk = () => { k++; if (k >= 7) { q = null; return c.end(c.score, `${c.score}/7 · ${c.t.toFixed(1)}초`); } let a, b; do { a = ex(k * 2); b = ex(k * 2); } while (a[1] === b[1]); q = { a, b, s: 0 }; c.hud = `${k + 1} / 7`; }; c.start = mk;
    c.onDown = x => { if (!q || q.s) return; const l = x < 170; q.s = l ? 1 : 2; if ((q.a[1] > q.b[1]) === l) { c.score++; c.good(l ? 90 : 250, 100, '정답!'); c.after(280, mk); } else { c.bad(l ? 90 : 250, 100, '땡!'); c.after(700, mk); } };
    c.draw = () => { if (q) [[q.a, 88, 1, '#ff7a5a', '#c0302a'], [q.b, 252, 2, '#4dc3ff', '#1a62b8']].forEach(([e, x, i, a, b]) => { const l = c.g.createLinearGradient(0, 80, 0, 230); l.addColorStop(0, a); l.addColorStop(1, b); c.box(x - 72, 80 - (q.s === i ? 6 : 0), 144, 150, 22, l, '#fff'); c.txt(e[0], x, 146, 28); if (q.s) c.txt('= ' + e[1], x, 196, 24, '#ffe36b'); }); c.tok(170, 155, 22, 'VS', '#5a3410'); };
  }, { limit: 24 });

  D('weigh', '⚖️', '누가 제일 무거워?', '저울을 보고 가장 무거운 것을 골라요', c => {
    const E = ['🐘', '🐷', '🐔', '🍉', '🧱', '🎁', '🐢', '🐟', '🪨', '🎃']; quiz(c, 4, k => { const n = k < 2 ? 3 : 4, s = c.shuf(E).slice(0, n), P = []; for (let i = 0; i < n - 1; i++) P.push(c.ri(2) ? [i, i + 1, 1] : [i + 1, i, -1]); const pr = c.shuf(P), ch = c.shuf(s); return { ch, a: ch.indexOf(s[0]), draw: (dt, now) => { pr.forEach((p, i) => { const x = n === 3 ? 92 + i * 156 : 62 + i * 108, z = n === 3 ? 1 : .72, a = p[2] * .3 + Math.sin(now * 2 + i) * .02; c.g.save(); c.g.translate(x, 150); c.g.scale(z, z); c.g.fillStyle = '#8a5a30'; c.g.beginPath(); c.g.moveTo(0, 0); c.g.lineTo(-24, 66); c.g.lineTo(24, 66); c.g.fill(); c.g.rotate(-a); c.box(-66, -5, 132, 10, 5, '#ffd34d', '#8a5a10'); c.em(s[p[0]], -46, -30, 44, a); c.em(s[p[1]], 46, -30, 44, a); c.g.restore(); }); c.txt('제일 무거운 건?', 170, 256, 21, '#ffe9b0'); } }; }, 'emo');
  }, { limit: 30 });

  D('crowd', '🐾', '몇 마리 지나갔나', '달려가는 말의 수를 세요', c => {
    quiz(c, 2, k => { const n = 7 + c.ri(8) + k * 3, L = [], m = c.ri(4) + 2; for (let i = 0; i < n + m; i++) L.push({ t: c.rr(0, 2.7), y: c.rr(80, 238), v: c.rr(190, 290), h: i < n }); let u = 0; const q = near(c, n, [n - 1, n + 1, n - 2, n + 2], 4); return Object.assign(q, { wait: 4300, draw: (dt, now) => { u += dt; c.box(0, 62, W, 196, 0, 'rgba(180,130,70,.5)'); L.forEach(o => { const x = -30 + (u - o.t) * o.v; if (x > -30 && x < 380) { c.shadow(x, o.y + 16, 14); c.em(o.h ? '🐎' : '🐖', x, o.y + Math.sin(now * 20 + o.y) * 4, 34, 0, -1); } }); c.txt(u < 4.2 ? '🐎 만 세세요!' : '🐎 는 몇 마리?', 170, 40, 22, '#ffe9b0'); } }); }, 'big');
  }, { limit: 22, bg: 'grass' });

  /* =================== 말 · 상식 =================== */
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', cho = w => [...w].map(q => CHO[Math.floor((q.charCodeAt(0) - 44032) / 588)] || q).join('');
  D('chosung', '🔤', '초성 퀴즈', '초성에 맞는 낱말을 골라요', c => {
    const Wd = '장기판 떡볶이 삼겹살 한라산 제주도 불고기 비빔밥 고양이 강아지 호랑이 무지개 해바라기 자전거 비행기 냉장고 세탁기 텔레비전 도서관 놀이터 편의점 김치찌개 된장찌개 짜장면 탕수육 소방차 경찰서 우체국 바나나 수박씨 복숭아 다람쥐 거북이 코끼리 두루미 까마귀 번데기 붕어빵 호떡집 찜질방 노래방'.split(' '); quiz(c, 5, () => { const w = c.pick(Wd), o = c.shuf(Wd.filter(v => v.length === w.length && cho(v) !== cho(w))).slice(0, 3), ch = c.shuf([w, ...o]); return { ch, a: ch.indexOf(w), draw: () => { const s = [...cho(w)], z = Math.min(64, 270 / s.length); s.forEach((v, i) => { const x = 170 + (i - (s.length - 1) / 2) * (z + 8); c.box(x - z / 2, 150 - z / 2, z, z, 12, '#fff8e4', '#c98a2a'); c.txt(v, x, 152, z * .66, '#a0281c', 'center', 0); }); } }; }, 'big sm');
  }, { limit: 26, bg: 'paper' });

  D('ox', '🙆', 'OX 상식', '맞으면 O, 틀리면 X!', c => {
    const Q = [['문어의 심장은 3개다', 1], ['바나나는 나무가 아니라 풀에서 열린다', 1], ['낙타 혹에는 물이 들어 있다', 0], ['펭귄은 북극에 산다', 0], ['거미는 곤충이다', 0], ['달에서는 소리가 들리지 않는다', 1], ['토마토의 고향은 이탈리아다', 0], ['꿀은 아주 오래 두어도 잘 상하지 않는다', 1], ['장기판의 교차점은 90개다', 1], ['장기에서 한 편의 졸은 6개다', 0], ['장기의 포는 포를 넘을 수 있다', 0], ['장기에서 궁은 궁성 밖으로 못 나간다', 1], ['기린의 목뼈 수는 사람과 같다', 1], ['물고기는 눈을 감고 잔다', 0], ['번개가 천둥보다 먼저 보인다', 1], ['한라산은 백두산보다 높다', 0], ['돌고래는 물고기다', 0], ['개미도 잠을 잔다', 1], ['사람의 피는 원래 파란색이다', 0], ['딸기는 씨처럼 보이는 알갱이가 겉에 있다', 1], ['1년은 정확히 365일이다', 0], ['북극곰의 피부는 검은색이다', 1], ['해파리는 뇌가 없다', 1], ['세종대왕은 고려의 왕이다', 0], ['코끼리는 뛰어오르지 못한다', 1], ['금성이 태양에서 가장 가까운 행성이다', 0], ['초나라 장수 항우의 상대는 유방이다', 1], ['두부는 콩으로 만든다', 1], ['박쥐는 새다', 0], ['다이아몬드는 탄소로 되어 있다', 1]]; const P = c.shuf(Q); quiz(c, 5, k => ({ ch: ['⭕ 맞다', '❌ 아니다'], a: P[k][1] ? 0 : 1, draw: (dt, now, lk) => { c.box(22, 66, 296, 132, 22, 'rgba(255,255,255,.95)', '#ffd34d'); const w = P[k][0].split(' '), L = ['']; w.forEach(v => { if ((L[L.length - 1] + v).length > 13) L.push(''); L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + v; }); L.forEach((s, i) => c.txt(s, 170, 132 + (i - (L.length - 1) / 2) * 30, 22, '#3a2410', 'center', 0)); if (lk) c.txt(P[k][1] ? '⭕' : '❌', 170, 240, 54); } }), 'big');
  }, { limit: 30 });

  D('proverb', '📜', '속담 완성', '속담의 뒷부분을 골라요', c => {
    const Q = [['가는 말이 고와야', '오는 말이 곱다'], ['소 잃고', '외양간 고친다'], ['낮말은 새가 듣고', '밤말은 쥐가 듣는다'], ['백지장도', '맞들면 낫다'], ['원숭이도', '나무에서 떨어진다'], ['고래 싸움에', '새우 등 터진다'], ['등잔 밑이', '어둡다'], ['호랑이도', '제 말 하면 온다'], ['빈 수레가', '요란하다'], ['티끌 모아', '태산'], ['하늘이 무너져도', '솟아날 구멍은 있다'], ['세 살 버릇', '여든까지 간다'], ['우물에 가서', '숭늉 찾는다'], ['배보다', '배꼽이 더 크다'], ['돌다리도', '두들겨 보고 건너라'], ['누워서', '침 뱉기'], ['벼는 익을수록', '고개를 숙인다'], ['꿩 먹고', '알 먹는다'], ['될성부른 나무는', '떡잎부터 알아본다'], ['윗물이 맑아야', '아랫물이 맑다'], ['사공이 많으면', '배가 산으로 간다'], ['말 한마디로', '천 냥 빚을 갚는다']]; const P = c.shuf(Q); quiz(c, 4, k => { const q = near(c, P[k][1], c.shuf(Q.filter(x => x !== P[k])).map(x => x[1]), 3); return Object.assign(q, { draw: () => { c.box(20, 80, 300, 116, 14, '#fffaf0', '#a8641a'); c.box(12, 74, 12, 128, 6, '#8a4a1a'); c.box(316, 74, 12, 128, 6, '#8a4a1a'); c.txt(P[k][0], 170, 124, 26, '#3a2410', 'center', 0); c.txt('…?', 170, 166, 26, '#c0302a', 'center', 0); } }); }, 'long');
  }, { limit: 28, bg: 'paper' });

  /* =================== 운 · 배짱 =================== */
  D('cham', '👉', '참참참', '상대가 볼 쪽을 맞혀요 (5번)', c => {
    let k = 0, f = 0, p = 0, st = 0, tg = 0; c.score = 0; const go = i => { if (st) return; st = 1; const d = i ? 1 : -1, a = c.ri(2) ? 1 : -1; c.noBtns(); c.sfx('select'); c.pop(170, 60, '참…', '#fff', 30); c.after(330, () => { c.sfx('select'); c.pop(170, 60, '참…', '#fff', 30); }); c.after(700, () => { tg = a; p = d; if (a === d) { c.score++; c.great(170, 80, '걸렸다!'); } else c.bad(170, 80, '피했다~'); }); c.after(1450, () => { tg = 0; p = 0; st = 0; if (++k >= 5) c.end(c.score, c.score + '번 맞힘'); else c.btns(['⬅️ 왼쪽', '오른쪽 ➡️'], go, 'big'); }); };
    c.start = () => c.btns(['⬅️ 왼쪽', '오른쪽 ➡️'], go, 'big'); c.draw = (dt, now) => { f += (tg - f) * .3; c.shadow(170, 246, 60); c.g.save(); c.g.translate(170 + f * 30, 160); c.g.transform(1 - Math.abs(f) * .28, f * .1, 0, 1, 0, 0); c.tok(0, 0, 74, '漢', 'han', Math.sin(now * 3) * .04); c.dot(-24 + f * 16, -44, 9, '#fff'); c.dot(24 + f * 16, -44, 9, '#fff'); c.dot(-24 + f * 22, -44, 4.5, '#111'); c.dot(24 + f * 22, -44, 4.5, '#111'); c.g.restore(); if (p) c.em(p > 0 ? '👉' : '👈', 170 + p * 118, 160, 64); c.hud = `${Math.min(5, k + 1)} / 5`; };
  }, { limit: 24, bg: 'sun' });

  D('wires', '✂️', '폭탄 해체', '하나만 진짜! 언제 멈출지도 실력', c => {
    const C2 = ['#ff4d4d', '#ffd34d', '#3ddc84', '#4d9bff', '#b18cff', '#ff8ac8'], bad = c.ri(6), cut = [], V = [10, 20, 30, 45, 65]; c.score = 0; const X = i => 60 + i * 44; let boom = 0;
    c.onDown = (x, y) => { const i = cl(Math.round((x - 60) / 44), 0, 5); if (cut.includes(i) || y < 70 || boom) return; if (i === bad) { boom = .01; c.score = 0; c.sfx('slam'); c.shake(26); c.burst(170, 150, null, 60, 320); c.pop(170, 120, '콰광!!', '#ff6b3b', 44); c.end(0, '펑!'); return; } cut.push(i); c.score += V[cut.length - 1]; c.good(X(i), 160, '+' + V[cut.length - 1]); if (cut.length >= 5) c.end(c.score + 50, '완전 해체!'); };
    c.start = () => c.btns(['✋ 여기서 멈추기'], () => { if (cut.length) c.end(c.score); else c.pop(170, 100, '하나는 잘라야죠!'); }, 'big'); c.draw = (dt, now) => { c.box(30, 200, 280, 76, 14, '#3a3f4a', '#111'); c.box(110, 214, 120, 44, 8, '#1a0508'); const r = Math.max(0, 25 - c.t); c.txt(`0:${String(Math.ceil(r)).padStart(2, '0')}`, 170, 237, 30, '#ff3b3b'); c.dot(60, 236, 9, now % 1 < .5 ? '#ff3b3b' : '#5a1010'); c.dot(280, 236, 9, now % 1 < .5 ? '#5a1010' : '#ff3b3b'); C2.forEach((q, i) => { const g = c.g; g.strokeStyle = q; g.lineWidth = 8; g.lineCap = 'round'; if (cut.includes(i)) { g.beginPath(); g.moveTo(X(i), 60); g.quadraticCurveTo(X(i) - 6, 100, X(i) - 10, 116); g.stroke(); g.beginPath(); g.moveTo(X(i), 204); g.quadraticCurveTo(X(i) + 5, 180, X(i) + 10, 158); g.stroke(); } else { g.beginPath(); g.moveTo(X(i), 60); g.bezierCurveTo(X(i) - 14, 110, X(i) + 14, 150, X(i), 204); g.stroke(); } }); c.box(30, 46, 280, 20, 8, '#555c6a'); if (!cut.length) c.txt('자를 줄을 눌러요', 170, 134, 18); };
  }, { limit: 25, bg: 'cave' });

  D('mine', '🧨', '지뢰밭 건너기', '한 줄에 하나 숨은 지뢰를 피해 올라가요', c => {
    const M = [0, 1, 2, 3, 4, 5].map(() => c.ri(3)); let r = 0, py = 268, px = 170, sel = [], st = 0; c.score = 0; const X = i => 86 + i * 84, Y = i => 234 - i * 38;
    c.onDown = (x, y) => { if (st || r >= 6) return; const i = cl(Math.round((x - 86) / 84), 0, 2); if (Math.abs(y - Y(r)) > 34) return; st = 1; sel[r] = i; c.sfx('button'); c.after(260, () => { if (M[r] === i) { c.sfx('slam'); c.shake(18); c.burst(X(i), Y(r), null, 40, 260); c.pop(X(i), Y(r) - 20, '콰광!', '#ff6b3b', 32); c.end(r, r + '칸'); } else { c.score = ++r; c.good(X(i), Y(r - 1), '휴~'); st = 0; if (r >= 6) c.end(7, '무사 통과!'); } }); };
    c.draw = (dt, now) => { const tx = r === 0 && sel[0] == null ? 170 : X(sel[st ? r : r - 1] ?? 1), ty = st ? Y(r) : r ? Y(r - 1) : 268; px += (tx - px) * .25; py += (ty - py) * .25; c.em('🏁', 170, 22, 26); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const on = i === r && !st, dn = i < r; c.box(X(j) - 37, Y(i) - 16, 74, 32, 9, on ? `rgba(255,220,110,${.7 + Math.sin(now * 6) * .2})` : dn ? (M[i] === j ? '#8a2a20' : '#4a9a4a') : '#6a7a4a', 'rgba(0,0,0,.4)'); if (dn && M[i] === j) c.em('💣', X(j), Y(i), 22); } c.tok(px, py - 4, 16, '卒', 'cho'); };
  }, { limit: 22, bg: 'grass' });

  return { G, run, D, quiz, cl, lerp };
})();
