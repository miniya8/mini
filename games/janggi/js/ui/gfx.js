/* =========================================================
 * v4.27 극한 그래픽 팩 (MJ.GFX) — 모두 "판 선·기물 아래" 층에 그림 (게임 화면을 가리지 않음)
 *  1) 광원: 타격 지점이 주변 판을 크게 밝힘 (빛 웅덩이)
 *  2) 그림자: 시간대에 따라 기물 그림자 방향·길이가 바뀜 (낮 짧게 · 노을 길게 · 밤 달빛)
 *  3) 하늘 꾸밈: 노을 아지랑이 · 밤 별 반짝임 · 반딧불
 *  4) 차례 파동: 수를 두면 도착칸에서 판 전체로 빛 물결이 퍼짐
 *  5) 장군 에너지선: 장군을 건 기물들 → 궁으로 흐르는 전류 + 빛 알갱이
 *  6) 승리 불꽃놀이 · 패배 잿빛 (판 그림만 살짝 흐리게)
 *  7) 큰 타격 이중상(잔상) — renderer 가 프레임 끝에 잠깐 그림
 *  설정 settings.gfx: 'ultra'(기본) / 'normal'(가볍게: 2·3·5의 일부만)
 *  휴대폰(MJ.LITE)은 알갱이 수 절반
 * ========================================================= */
MJ.GFX = (function () {
  const R = Math.random, TAU = Math.PI * 2;
  const set = () => MJ.Store.get().settings;
  const on = () => set().vfx !== false;
  const ultra = () => set().gfx !== 'normal';
  const L = () => (MJ.LITE ? 0.5 : 1);
  const states = new WeakMap();
  const st = rd => { let s = states.get(rd); if (!s) { s = { lights: [], pulses: [], fw: [], fwSpark: [], stars: null, flies: [], haze: [], key: '', beamKey: '', beams: [], fwUntil: 0, fwNext: 0 }; states.set(rd, s); } return s; };

  const cache = new Map();
  function spr(key, size, draw) { let c = cache.get(key); if (c) return c; c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); cache.set(key, c); return c; }
  const glow = col => MJ.glowSprite ? MJ.glowSprite(col) : spr('g' + col, 64, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.2, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const soft = col => spr('sf' + col, 128, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, col); gr.addColorStop(0.4, col.replace(/[\d.]+\)$/, '0.35)')); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const shadow = () => spr('shd', 64, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const starSpr = () => spr('star', 32, (g, s) => { g.translate(s / 2, s / 2); g.fillStyle = '#fff'; g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) { g.rotate(k * Math.PI / 4); g.globalAlpha = k ? 0.45 : 1; g.beginPath(); g.moveTo(0, -s / 2); g.lineTo(s * 0.05, 0); g.lineTo(0, s / 2); g.lineTo(-s * 0.05, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(0, s * 0.05); g.lineTo(s / 2, 0); g.lineTo(0, -s * 0.05); g.closePath(); g.fill(); } });

  /* ---------- 1) 광원 ---------- */
  function light(rd, x, y, col, tier, cell) {
    if (!on() || !rd) return;
    const S = st(rd); S.lights.push({ x, y, col, t: 0, life: 0.35 + tier * 0.18, r: cell * (2.2 + tier * 1.3), a: 0.35 + tier * 0.15 });
    if (S.lights.length > 6) S.lights.shift();
  }
  /* ---------- 6) 승리 불꽃놀이 · 패배 잿빛 ---------- */
  function fireworks(rd, sec) { if (!on() || !rd) return; const S = st(rd); S.fwUntil = performance.now() + (sec || 5) * 1000; S.fwNext = 0; }
  function endFx(rd, win) {
    const cv = rd && rd.canvas; if (!cv) return;
    if (win) { fireworks(rd, 6); return; }
    return;   // v4.67 잿빛은 css(body.fx-defeat .board-wrap::after) 한 겹으로
    cv.style.transition = 'filter 1.6s'; cv.style.filter = 'grayscale(.65) brightness(.82)';
    setTimeout(() => { if (cv.style.filter.indexOf('grayscale') >= 0) cv.style.filter = ''; setTimeout(() => { cv.style.transition = ''; }, 1700); }, 4200);
  }
  function reset(rd) { const S = states.get(rd); if (S) { S.lights.length = 0; S.pulses.length = 0; S.fw.length = 0; S.fwSpark.length = 0; S.fwUntil = 0; } if (rd && rd.canvas && rd.canvas.style.filter.indexOf('grayscale') >= 0) rd.canvas.style.filter = ''; }

  function buildLayer(rd, Sb, W, H, cell, tod, U, c) {
    const dpr = Math.min(2, (rd.canvas && rd.canvas.width / W) || 1);
    if (!c) c = document.createElement('canvas');
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const night = tod ? tod.night : 0, dusk = tod && !night ? Math.min(1, tod.a / 0.3) : 0, hid = rd.hiddenIdx;
    if (U) {
      const ang = night ? 1.9 : 0.35 + dusk * 0.25, len = night ? 0.35 : 0.45 + dusk * 1.1, al = night ? 0.35 : 0.42 + dusk * 0.15;
      const ox = Math.cos(ang) * cell * len * 0.5, oy = Math.sin(ang) * cell * len * 0.18, sh = shadow();
      g.globalAlpha = al;
      for (let i = 0; i < 90; i++) { const p = Sb.board[i]; if (!p || (hid && hid.has(i))) continue;
        const [x, y] = rd.cellXY(i), r = rd.radiusOf ? rd.radiusOf(p) : cell * 0.4, w = r * (2 + len * 1.6), h = r * 0.62;
        g.drawImage(sh, x + ox + r * len * 0.4 - w / 2, y + r * 0.85 + oy - h / 2, w, h); }
    }
    if (night > 0.05) {   // 밤: 기물 발밑 진영색 빛
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 90; i++) { const p = Sb.board[i]; if (!p || (hid && hid.has(i))) continue;
        const [x, y] = rd.cellXY(i), R = rd.radiusOf ? rd.radiusOf(p) : cell * 0.4, S2 = R * 3.4, col = (MJ.CONFIG.sides[p.s] || {}).aura || '#fff';
        g.globalAlpha = night * 0.5; g.drawImage(glow(col), x - S2 / 2, y - S2 / 2 + R * 0.2, S2, S2); }
    }
    return c;
  }

  function ground(rd, g, W, H, cell, Sb) {
    if (!on() || !rd.cellXY || W < 2 || H < 2) return;
    const S = st(rd), U = ultra(), tod = MJ.Mood && Sb.dayT != null ? MJ.Mood.tod(Sb) : null, inGame = Sb.dayT != null;
    // 2) 그림자 + 밤 발밑 빛 — 판이 바뀔 때만 다시 그려 한 장으로 찍음 (v4.29 최적화)
    if (inGame && Sb.board && (U || (tod && tod.night > 0.05))) {
      const hid = rd.hiddenIdx; let occ = '';
      for (let i = 0; i < 90; i++) { const p = Sb.board[i]; occ += p && !(hid && hid.has(i)) ? p.s[0] : '.'; }
      const tk = occ + '|' + (tod ? tod.col + tod.a : '') + '|' + W + 'x' + H + '|' + U;
      if (tk !== S.layKey || !S.lay) { S.layKey = tk; S.lay = buildLayer(rd, Sb, W, H, cell, tod, U, S.lay); }
      if (S.lay && S.lay.width && S.lay.height) g.drawImage(S.lay, 0, 0, W, H);
    }
  }
  /* v4.64 하늘 꾸밈은 화면을 크게 칠해서, 판과 함께 1초에 12~15번만 그리는 층으로 옮김 */
  function sky(rd, g, dt, now, W, H, cell, Sb) {
    if (!on() || !rd.cellXY || W < 2 || H < 2) return; const S = st(rd), U = ultra(), tod = MJ.Mood && Sb.dayT != null ? MJ.Mood.tod(Sb) : null;
    g.save(); g.globalCompositeOperation = 'lighter';
    // 3) 하늘 꾸밈
    if (U && tod && set().particles !== false) {
      if (tod.night > 0.05) {
        if (!S.stars) { S.stars = []; const n = Math.round(46 * L()); for (let i = 0; i < n; i++) S.stars.push({ x: R(), y: R(), s: 0.6 + R() * 1.4, ph: R() * TAU, sp: 0.6 + R() * 2 }); }
        const ss = starSpr();
        S.stars.forEach(s => { const k = 0.5 + 0.5 * Math.sin(now / 1000 * s.sp + s.ph); g.globalAlpha = tod.night * (0.15 + k * 0.55); const z = cell * 0.16 * s.s * (0.6 + k * 0.6); g.drawImage(ss, s.x * W - z / 2, s.y * H - z / 2, z, z); });
        const nf = Math.round(10 * L());
        while (S.flies.length < nf) S.flies.push({ x: R() * W, y: R() * H, vx: 0, vy: 0, ph: R() * TAU, t: R() * 5 });
        S.flies.forEach(f => { f.t += dt; f.vx += Math.sin(now / 900 + f.ph) * cell * 0.6 * dt; f.vy += Math.cos(now / 1100 + f.ph * 1.3) * cell * 0.6 * dt; f.vx *= 0.97; f.vy *= 0.97; f.x += f.vx * dt; f.y += f.vy * dt;
          if (f.x < -20) f.x = W + 20; if (f.x > W + 20) f.x = -20; if (f.y < -20) f.y = H + 20; if (f.y > H + 20) f.y = -20;
          const k = Math.max(0, Math.sin(now / 600 + f.ph)); g.globalAlpha = tod.night * k * 0.9; const z = cell * (0.22 + k * 0.12); g.drawImage(glow('#d8ff70'), f.x - z, f.y - z, z * 2, z * 2); });
      } else if (tod.glow > 0.05) {   // 노을 아지랑이: 따뜻한 빛 덩어리가 천천히 흐름
        while (S.haze.length < 4) S.haze.push({ x: R() * W, y: H * (0.2 + R() * 0.7), r: cell * (3 + R() * 3), v: cell * (0.1 + R() * 0.2), ph: R() * TAU });
        const z = 1 / 14, hc = S.hz || (S.hz = document.createElement('canvas')), hw = Math.max(8, Math.round(W * z)), hh = Math.max(8, Math.round(H * z)); if (hc.width !== hw || hc.height !== hh) { hc.width = hw; hc.height = hh; }   // v4.64 부드러운 빛이라 아주 작게 그려 한 번만 키워 얹음
        const q = hc.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, hw, hh); q.globalCompositeOperation = 'lighter';
        S.haze.forEach(h => { h.x += h.v * dt; if (h.x - h.r > W) h.x = -h.r; q.globalAlpha = tod.glow * (0.22 + 0.1 * Math.sin(now / 1500 + h.ph)); q.drawImage(soft('rgba(255,150,80,1)'), (h.x - h.r) * z, (h.y - h.r) * z, h.r * 2 * z, h.r * 2 * z); });
        g.globalAlpha = 1; g.imageSmoothingQuality = 'low'; g.drawImage(hc, 0, 0, W, H);
      }
    }
    g.restore();
  }
  /* ---------- 매 프레임 ---------- */
  function under(rd, g, dt, now, W, H, cell, Sb) {
    if (!on() || !rd.cellXY || W < 2 || H < 2) return;   // 화면이 접혀 크기가 0일 때는 그리지 않음
    const S = st(rd), U = ultra(), tod = MJ.Mood && Sb.dayT != null ? MJ.Mood.tod(Sb) : null, inGame = Sb.dayT != null;
    // v4.57 PC 도 그림자 층을 판 그림과 한 장으로 합쳐 그림 (renderer baseLayer) · 휴대폰은 renderer 가 배경 층에 한꺼번에 그림 (v4.45.1)
    g.save(); g.globalCompositeOperation = 'lighter';
    // 4) 차례 파동
    const lm = Sb.lastMove, key = lm && Sb.board[lm.to] ? lm.from + '>' + lm.to + ':' + (Sb.board[lm.to].id || '') : '';
    if (key !== S.key) { S.key = key; if (key && inGame) { const [x, y] = rd.cellXY(lm.to), mover = Sb.board[lm.to].s, nx = MJ.other ? MJ.other(mover) : mover; S.pulses.push({ x, y, t: 0, life: 1.25, col: (MJ.CONFIG.sides[nx] || {}).aura || '#fff', R: Math.hypot(W, H) }); } }
    S.pulses = S.pulses.filter(p => (p.t += dt) < p.life);
    S.pulses.forEach(p => { const u = p.t / p.life, r = p.R * (1 - Math.pow(1 - u, 2)); g.globalAlpha = (1 - u) * (1 - u) * 0.2; g.strokeStyle = p.col; g.lineWidth = cell * (0.16 - u * 0.1);   // v4.30 더 가늘고 옅게 (판을 덮지 않게)
      g.beginPath(); g.arc(p.x, p.y, Math.max(1, r), 0, TAU); g.stroke(); });
    // 1) 광원
    S.lights = S.lights.filter(l => (l.t += dt) < l.life);
    if (!(rd.canvas && rd.canvas.id === 'gameCanvas')) S.lights.forEach(l => { const u = l.t / l.life, a = u < 0.12 ? u / 0.12 : 1 - (u - 0.12) / 0.88; g.globalAlpha = l.a * a * 0.5; const r = l.r * (0.8 + u * 0.4); g.drawImage(glow(l.col), l.x - r, l.y - r, r * 2, r * 2); });
    // 5) 장군 에너지선
    if (Sb.checkIdx >= 0 && Sb.board[Sb.checkIdx] && MJ.Rules) {
      const kp = Sb.board[Sb.checkIdx], bk = Sb.checkIdx + '|' + key;
      if (bk !== S.beamKey) { S.beamKey = bk; try { const att = MJ.other(kp.s); S.beams = [...new Set(MJ.Rules.genMoves(Sb.board, att, []).filter(m => m.to === Sb.checkIdx).map(m => m.from))]; } catch (e) { S.beams = []; } }
      const [kx, ky] = rd.cellXY(Sb.checkIdx), col = (MJ.CONFIG.sides[MJ.other(kp.s)] || {}).aura || '#ff4040';
      if (MJ.GFX2) MJ.GFX2.checkBeams(rd, g, Sb, S.beams, kx, ky, now, cell);   // v4.52 장군을 건 기물의 스킨 컨셉대로 (불길·음표·리본·카드…)
      else S.beams.forEach((a, bi) => {
        const [ax, ay] = rd.cellXY(a), dx = kx - ax, dy = ky - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
        // 떨리는 전류 선
        g.globalAlpha = 0.55 + 0.25 * Math.sin(now / 70 + bi); g.strokeStyle = col; g.lineWidth = cell * 0.09; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ax, ay); const segs = 9, sd = Math.floor(now / 60) + bi * 7;
        for (let i = 1; i < segs; i++) { const u = i / segs, j = (Math.sin(sd * 12.9898 + i * 78.233) * 43758.5453 % 1) * cell * 0.22; g.lineTo(ax + dx * u + nx * j, ay + dy * u + ny * j); }
        g.lineTo(kx, ky); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = cell * 0.03; g.stroke();
        // 흐르는 빛 알갱이
        for (let k = 0; k < 3; k++) { const u = ((now / 700 + k / 3 + bi * 0.17) % 1), z = cell * 0.28; g.globalAlpha = Math.sin(u * Math.PI); g.drawImage(glow(col), ax + dx * u - z, ay + dy * u - z, z * 2, z * 2); }
      });
    }
    // 6) 불꽃놀이
    if (S.fwUntil && now < S.fwUntil && now > S.fwNext) {
      S.fwNext = now + (260 + R() * 380) * (MJ.LITE ? 1.8 : 1);
      const cols = ['#ffd34d', '#ff5a7a', '#5ad8ff', '#9dff6a', '#d07aff', '#ffffff'];
      S.fw.push({ x: W * (0.15 + R() * 0.7), y: H + 10, ty: H * (0.12 + R() * 0.45), t: 0, col: cols[Math.floor(R() * cols.length)] });
    }
    S.fw = S.fw.filter(f => {
      f.t += dt; const u = Math.min(1, f.t / 0.9), y = H + 10 + (f.ty - H - 10) * (1 - Math.pow(1 - u, 2));
      g.globalAlpha = 0.9; const z = cell * 0.18; g.drawImage(glow(f.col), f.x - z, y - z, z * 2, z * 2);
      g.globalAlpha = 0.35; g.strokeStyle = f.col; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x, y); g.lineTo(f.x, y + cell * 0.8); g.stroke();
      if (u >= 1) { const n = Math.round(46 * L()); for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * 0.1, v = cell * (2.2 + R() * 1.6); S.fwSpark.push({ x: f.x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.1 + R() * 0.6, col: R() < 0.2 ? '#ffffff' : f.col }); }
        S.lights.push({ x: f.x, y, col: f.col, t: 0, life: 0.6, r: cell * 4, a: 0.4 }); return false; }
      return true;
    });
    if (S.fwSpark.length > 400) S.fwSpark.splice(0, S.fwSpark.length - 400);
    S.fwSpark = S.fwSpark.filter(p => (p.t += dt) < p.life);
    S.fwSpark.forEach(p => { p.vy += cell * 2.2 * dt; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.t / p.life;
      g.globalAlpha = (1 - u) * (0.6 + 0.4 * Math.sin(now / 40 + p.x)); const z = cell * 0.1 * (1 - u * 0.5); g.drawImage(glow(p.col), p.x - z, p.y - z, z * 2, z * 2); });
    g.restore();
  }
  function busy(rd) { const S = states.get(rd); if (!S) return false; return !!(S.lights.length || S.pulses.length || S.fw.length || S.fwSpark.length || (S.fwUntil && performance.now() < S.fwUntil)); }
  return { under, sky, ground, busy, light, fireworks, endFx, reset };
})();
