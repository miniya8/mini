/* =========================================================
 * v4.36 12지신 별자리 스킨 전용 연출 (스킨 id 'zodiac')
 *  1 잡을 때 위쪽 밤하늘에 잡은 기물의 띠 별자리가 별을 하나씩 이으며 그려졌다가 반짝이며 사라짐
 *  2 장군 → 판이 살짝 어두워지고 거대한 호랑이 별자리가 나타나 포효
 *  3 움직인 자리에 별가루 꼬리
 *  4 잡힌 기물 → 별이 되어 진열대로 (game.js fillCard / flyCapture 에서 처리, 여기서는 isZ 만 제공)
 *  5 띠 상성 대사 (12지신 경주 전설·충) + 금빛 보너스 연출
 *  6 이 스킨을 쓰면 판 배경에 은은한 밤하늘 별빛
 *  7 승부가 나면 진 쪽 궁의 별자리가 끊어져 흩어지고, 이긴 쪽 별자리가 크게 빛남 + 별똥별 비
 *  모든 그림은 renderer 의 '선·기물 아래' 층(under)에 그려서 판 선과 기물은 절대 가리지 않음
 * ========================================================= */
MJ.Zodiac = (function () {
  const ANIMAL = { K: 'dragon', R: 'ox', C: 'monkey', H: 'horse', E: 'tiger', A: 'dog', P: 'rat' };
  const NAME = { dragon: '용', ox: '소', monkey: '원숭이', horse: '말', tiger: '호랑이', dog: '개', rat: '쥐' };
  const ORDER = { rat: 1, ox: 2, tiger: 3, dragon: 5, horse: 7, monkey: 9, dog: 11 };   // 12지신 경주 순서
  // 별자리 모양 (가로 -1~1, 세로 -1~1, 오른쪽을 봄) · 별 순서대로 이어 그림
  const CONST = {
    rat: { p: [[0.9, 0.1], [0.6, -0.1], [0.55, -0.38], [0.1, -0.3], [-0.4, -0.15], [-0.7, 0.1], [-0.98, 0.0], [0.1, 0.15], [0.4, 0.32], [-0.3, 0.32]],
      e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [1, 7], [7, 4], [7, 8], [4, 9]], big: [1, 4] },
    ox: { p: [[0.72, -0.78], [0.75, -0.35], [0.98, -0.62], [0.98, -0.12], [0.4, -0.45], [-0.2, -0.48], [-0.7, -0.4], [-0.92, 0.05], [-0.62, 0.6], [-0.1, 0.1], [0.4, 0.6], [0.45, 0.05]],
      e: [[0, 1], [2, 1], [1, 3], [1, 4], [4, 5], [5, 6], [6, 7], [6, 8], [6, 9], [9, 11], [11, 4], [11, 10]], big: [1, 5] },
    tiger: { p: [[0.68, -0.62], [0.75, -0.35], [0.98, -0.15], [0.35, -0.3], [-0.2, -0.36], [-0.6, -0.25], [-0.85, -0.55], [-0.95, -0.88], [-0.65, 0.55], [-0.1, 0.05], [0.42, 0.55], [0.45, 0.0]],
      e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [5, 8], [5, 9], [9, 11], [11, 3], [11, 10]], big: [1, 4] },
    horse: { p: [[0.62, -0.92], [0.66, -0.68], [0.98, -0.42], [0.4, -0.25], [-0.25, -0.2], [-0.6, -0.15], [-0.95, 0.2], [-0.55, 0.4], [-0.65, 0.85], [0.35, 0.4], [0.5, 0.85], [-0.05, 0.15]],
      e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [3, 9], [9, 10], [3, 11], [11, 5]], big: [1, 4] },
    monkey: { p: [[0.0, -0.7], [-0.25, -0.78], [0.25, -0.78], [0.0, -0.4], [-0.6, -0.2], [0.65, -0.55], [0.0, 0.2], [-0.35, 0.78], [0.35, 0.78], [-0.5, 0.35], [-0.82, 0.0], [-0.66, -0.28]],
      e: [[1, 0], [0, 2], [0, 3], [3, 4], [3, 5], [3, 6], [6, 7], [6, 8], [6, 9], [9, 10], [10, 11]], big: [0, 6] },
    dog: { p: [[0.65, -0.85], [0.72, -0.55], [1.0, -0.45], [0.45, -0.3], [-0.3, -0.3], [-0.6, -0.55], [-0.75, -0.82], [-0.45, 0.6], [-0.1, 0.1], [0.45, 0.6], [0.45, 0.0]],
      e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [4, 7], [4, 8], [8, 10], [10, 3], [10, 9]], big: [1, 4] },
    dragon: { p: [[0.85, -0.95], [0.75, -0.7], [1.0, -0.58], [0.45, -0.55], [0.2, -0.2], [0.45, 0.15], [0.1, 0.45], [-0.35, 0.3], [-0.55, -0.1], [-0.85, -0.3], [0.62, -0.12], [-0.2, 0.75], [-1.0, -0.6]],
      e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 12], [4, 10], [6, 11]], big: [1, 6] },
  };
  // 띠 상성 대사 (공격 띠 + 잡힌 띠)
  const PAIR = {
    rat_ox: '등에 타고 결승선!', ox_rat: '이번엔 등에 안 태워 준다!',
    rat_horse: '자오충! 정반대 띠의 충돌!', horse_rat: '자오충! 정반대 띠의 충돌!',
    tiger_monkey: '인신충! 호랑이와 원숭이의 충돌!', monkey_tiger: '인신충! 원숭이가 호랑이를 꺾었다!',
    dragon_dog: '진술충! 용과 개의 충돌!', dog_dragon: '진술충! 개가 용을 물었다!',
    dog_monkey: '견원지간! 오늘 끝장이다!', monkey_dog: '견원지간! 오늘 끝장이다!',
    dragon_tiger: '용호상박! 용이 이겼다!', tiger_dragon: '용호상박! 호랑이가 이겼다!',
    tiger_ox: '셋째가 둘째를 따라잡았다!', ox_tiger: '둘째 자리는 못 내준다!',
    dragon_rat: '비 내리느라 늦었을 뿐이야!', rat_dragon: '하늘의 용도 첫째는 못 이겨!',
    horse_dragon: '말발굽이 구름을 밟았다!', monkey_rat: '꾀로는 원숭이가 한 수 위!',
  };

  let FX = [], stars = null, starKey = '', zOn = false, zKey = '';
  const now = () => performance.now() / 1000;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const L0 = () => { const st = MJ.Game.state && MJ.Game.state(); return (st && st.loadout) || MJ.Store.get().loadout; };

  function isZ(L, side, t) {
    L = L || L0(); if (!L) return false;
    if (t === 'K') { const k = MJ.Registry.get('king', (L.kings || {})[side]); if (k && k.skin === 'zodiac') return true; }
    return ((L.skins || {})[side] || {})[t] === 'zodiac';
  }
  const anyZ = (L, side) => 'KRCHEAP'.split('').some(t => isZ(L, side, t));
  function on(L) {   // 어느 한쪽이라도 이 스킨을 쓰면 밤하늘
    const k = JSON.stringify([(L || {}).skins, (L || {}).kings]);
    if (k !== zKey) { zKey = k; zOn = anyZ(L, 'cho') || anyZ(L, 'han'); }
    return zOn;
  }

  /* ---------- 판 크기 ---------- */
  function box(rd) {
    const a = rd.toXY(0), b = rd.toXY(89);
    return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) };
  }

  /* ---------- 별자리 그리기 ---------- */
  function drawConst(g, name, cx, cy, s, o) {
    const C = CONST[name]; if (!C) return;
    const N = C.p.length, rev = (o.rev == null ? 1 : o.rev) * (N + 1), brk = o.brk || 0, al = o.alpha == null ? 1 : o.alpha;
    const fl = o.flip ? -1 : 1, col = o.col || '#cfe2ff', gl = MJ.glowSprite(col);
    const P = C.p.map(([x, y], i) => {
      let px = cx + x * s * fl, py = cy + y * s;
      if (brk > 0) { const a = (i * 2.399 + (o.seed || 0)) % (Math.PI * 2), d = Math.pow(brk, 1.2) * s * (0.5 + (i % 3) * 0.25); px += Math.cos(a) * d; py += Math.sin(a) * d + brk * brk * s * 0.9; }
      return [px, py];
    });
    g.save();
    // 선
    g.lineCap = 'round';
    C.e.forEach(([a, b], k) => {
      const lp = clamp(rev - Math.max(a, b), 0, 1); if (lp <= 0) return;
      let la = al * (0.8 + 0.2 * (o.glow || 0));
      if (brk > 0) { la *= clamp(1 - brk * 2.2, 0, 1) * (Math.sin(o.t * 40 + k) > -0.3 ? 1 : 0.2); if (la <= 0.01) return; }
      const [x0, y0] = P[a], [x1, y1] = P[b];
      g.globalAlpha = la; g.strokeStyle = col; g.lineWidth = Math.max(1.5, s * 0.03) * (1 + (o.glow || 0));
      if (brk > 0) g.setLineDash([s * 0.08, s * 0.06 * (1 + brk * 4)]); else g.setLineDash([]);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * lp, y0 + (y1 - y0) * lp); g.stroke();
    });
    g.setLineDash([]);
    // 별
    g.globalCompositeOperation = 'lighter';
    P.forEach(([x, y], i) => {
      const ap = clamp(rev - i, 0, 1); if (ap <= 0) return;
      const pop = ap < 1 ? 1 + Math.sin(ap * Math.PI) * 0.8 : 1;
      const tw = 0.75 + 0.25 * Math.sin((o.t || 0) * 6 + i * 1.7);
      const big = C.big.includes(i) ? 1.6 : 1;
      const r = s * 0.085 * big * pop * (1 + (o.glow || 0) * 0.6);
      g.globalAlpha = al * ap * tw * (1 - brk);
      g.drawImage(gl, x - r * 2, y - r * 2, r * 4, r * 4);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill();
      // 반짝 십자
      g.strokeStyle = '#fff'; g.lineWidth = 1; g.globalAlpha *= 0.8;
      g.beginPath(); g.moveTo(x - r * 1.3, y); g.lineTo(x + r * 1.3, y); g.moveTo(x, y - r * 1.3); g.lineTo(x, y + r * 1.3); g.stroke();
    });
    g.restore();
  }

  function night(g, x, y, rx, ry, a) {
    if (a <= 0) return;
    g.save(); g.translate(x, y); g.scale(rx, ry);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(6,8,30,1)'); gr.addColorStop(0.6, 'rgba(8,10,36,.75)'); gr.addColorStop(1, 'rgba(8,10,36,0)');
    g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  }

  /* ---------- 6 밤하늘 별빛 (칸 안쪽에만, 선 아래) ---------- */
  function starfield(rd, W, H, cell) {
    const k = [W | 0, H | 0, cell | 0].join(',');
    if (k === starKey && stars) return stars;
    starKey = k; stars = [];
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) {
      const a = rd.toXY(r * 9 + c), b = rd.toXY((r + 1) * 9 + c + 1);
      const n = 1 + (rnd() < 0.4 ? 1 : 0);
      for (let q = 0; q < n; q++) stars.push({ x: a[0] + (b[0] - a[0]) * (0.22 + rnd() * 0.56), y: a[1] + (b[1] - a[1]) * (0.22 + rnd() * 0.56), r: cell * (0.03 + rnd() * 0.05), ph: rnd() * 7, sp: 0.6 + rnd() * 1.6, c: rnd() < 0.25 ? '#ffe6a8' : rnd() < 0.5 ? '#bcd4ff' : '#ffffff' });
    }
    return stars;
  }

  /* ---------- 사건 ---------- */
  function move(rd, m, piece, side, L) {
    if (!isZ(L, side, piece.t)) return;
    const [r0, c0] = MJ.Rules.rc(m.from), [r1, c1] = MJ.Rules.rc(m.to), dr = r1 - r0, dc = c1 - c0;
    const path = [[r0, c0]];
    if ((piece.t === 'H' || piece.t === 'E') && Math.abs(dr) !== Math.abs(dc)) {   // 마·상: 한 칸 곧게 → 대각선
      if (Math.abs(dr) > Math.abs(dc)) path.push([r0 + Math.sign(dr), c0]); else path.push([r0, c0 + Math.sign(dc)]);
    }
    path.push([r1, c1]);
    const pts = path.map(([r, c]) => rd.toXY(r * 9 + c));
    const parts = []; let s = (m.from * 31 + m.to * 7) % 997 + 1;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let L1 = 0; for (let i = 1; i < pts.length; i++) L1 += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.min(70, 14 + Math.round(L1 / 6));
    for (let i = 0; i < n; i++) parts.push({ f: i / (n - 1), jx: (rnd() - 0.5), jy: (rnd() - 0.5), r: 0.6 + rnd() * 0.9, ph: rnd() * 7 });
    FX.push({ type: 'trail', t0: now(), dur: 2.8, head: 0.55, pts, parts, col: MJ.CONFIG.sides[side].light || '#cfe2ff' });
  }

  function capture(rd, m, piece, side, L) {
    if (!isZ(L, side, piece.t) || !m.cap) return;
    const a = ANIMAL[piece.t], v = ANIMAL[m.cap.t];
    let line = PAIR[a + '_' + v], gold = !!line;
    if (!line) line = a === v ? '같은 띠끼리 한판!' : ORDER[a] < ORDER[v] ? `${NAME[a]}띠가 경주에서도 앞섰지!` : '경주 순위는 뒤져도 장기는 이긴다!';
    if (a === v) gold = true;
    FX.push({ type: 'const', t0: now(), dur: 3.4, animal: a, side, gold, flip: side !== rd.state.view });
    if (gold) FX.push({ type: 'burst', t0: now() + 0.3, dur: 1.4, idx: m.to });
    setTimeout(() => { try { rd.fxAt('text', m.to, { text: (gold ? '✨ ' : '') + line, color: gold ? '#ffe27a' : '#cfe2ff', size: rd.cell() * (gold ? 0.4 : 0.32) }); } catch (e) {} }, 520);
  }

  function check(rd, mover, L) {
    if (!anyZ(L, mover)) return;
    FX = FX.filter(f => f.type !== 'roar');
    FX.push({ type: 'roar', t0: now(), dur: 2.6, side: mover, flip: mover !== rd.state.view });
    setTimeout(() => { try { rd.shake(14); } catch (e) {} }, 650);
  }

  function finale(rd, winner, L) {
    const loser = MJ.other(winner), zw = anyZ(L, winner), zl = anyZ(L, loser);
    if (!zw && !zl) return;
    const wa = isZ(L, winner, 'K') ? 'dragon' : zw ? ANIMAL[['K', 'R', 'C', 'H', 'E', 'A', 'P'].find(t => isZ(L, winner, t))] : null;
    const la = isZ(L, loser, 'K') ? 'dragon' : zl ? ANIMAL[['K', 'R', 'C', 'H', 'E', 'A', 'P'].find(t => isZ(L, loser, t))] : null;
    FX.push({ type: 'finale', t0: now(), dur: 7, wa, la, wBottom: winner === rd.state.view, wside: winner, lside: loser });
    setTimeout(() => { try { rd.shake(10); } catch (e) {} }, 900);
  }

  /* ---------- 그리기 (renderer 선·기물 아래 층) ---------- */
  function under(rd, g, dt, nowMs, W, H, cell, S) {
    const L = S.loadout || L0();
    const t = now();
    const zon = on(L);
    if (!zon && !FX.length) return;
    const B = box(rd), mx = (B.x0 + B.x1) / 2;
    if (zon && MJ.Store.get().settings.particles !== false) {
      g.save();
      g.globalAlpha = 0.22; g.fillStyle = '#0a0f30'; g.fillRect(-W * 0.3, -H * 0.3, W * 1.6, H * 1.6);   // 은은한 밤 색
      g.globalCompositeOperation = 'lighter';
      starfield(rd, W, H, cell).forEach(s => {
        const k = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph);
        g.globalAlpha = 0.08 + k * 0.4; const z = s.r * (1.1 + k * 0.9);   // 은은하게: 작고 옅게
        g.drawImage(MJ.glowSprite(s.c), s.x - z, s.y - z, z * 2, z * 2);
      });
      g.restore();
    }
    FX = FX.filter(f => t < f.t0 + f.dur);
    FX.forEach(f => {
      const u = (t - f.t0) / f.dur; if (u < 0) return;
      const e = t - f.t0;
      if (f.type === 'trail') {
        const head = clamp(e / f.head, 0, 1), P = f.pts;
        const segL = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); segL.push(l); tot += l; }
        const at = q => { let d = q * tot; for (let i = 0; i < segL.length; i++) { if (d <= segL[i] || i === segL.length - 1) { const k = segL[i] ? d / segL[i] : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } d -= segL[i]; } return P[P.length - 1]; };
        g.save(); g.globalCompositeOperation = 'lighter';
        const gl = MJ.glowSprite(f.col);
        f.parts.forEach(p => {
          if (p.f > head) return;
          const age = e - p.f * f.head, life = f.dur - p.f * f.head, k = 1 - clamp(age / life, 0, 1);
          const [x, y] = at(p.f), z = cell * 0.09 * p.r * (0.5 + k);
          g.globalAlpha = k * (0.55 + 0.45 * Math.sin(t * 9 + p.ph));
          g.drawImage(gl, x + p.jx * cell * 0.3 - z, y + p.jy * cell * 0.3 + age * cell * 0.12 - z, z * 2, z * 2);
        });
        if (head < 1) { const [hx, hy] = at(head), z = cell * 0.45; g.globalAlpha = 0.9; g.drawImage(MJ.glowSprite('#ffffff'), hx - z, hy - z, z * 2, z * 2); }
        g.restore();
      } else if (f.type === 'const') {
        const sky = B.y0 + (B.y1 - B.y0) * 0.24, s = Math.min(cell * 2.6, (B.x1 - B.x0) * 0.36);
        const rev = clamp(e / 1.3, 0, 1), fade = u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1;
        night(g, mx, sky, s * 1.5, s * 1.15, 0.7 * fade * clamp(e / 0.3, 0, 1));   // 밝은 판에서도 보이게 별자리 뒤만 밤하늘
        g.save(); g.globalCompositeOperation = 'lighter';
        const z = s * 2.6; g.globalAlpha = 0.25 * fade; g.drawImage(MJ.glowSprite(f.gold ? '#ffcc55' : '#6f8dff'), mx - z, sky - z * 0.6, z * 2, z * 1.2);
        g.restore();
        drawConst(g, f.animal, mx, sky, s, { rev, alpha: fade, col: f.gold ? '#ffe08a' : '#cfe2ff', glow: u > 0.4 && u < 0.75 ? 0.5 + 0.5 * Math.sin(e * 10) : 0, t, flip: f.flip });
        // 띠 이름
        if (rev >= 1) { g.save(); g.globalAlpha = fade * 0.85; g.fillStyle = f.gold ? '#ffe08a' : '#dfe8ff'; g.font = `800 ${Math.round(cell * 0.3)}px "Noto Serif KR", serif`; g.textAlign = 'center';
          g.fillText(NAME[f.animal] + ' 자리', mx, sky + s * 1.25); g.restore(); }
      } else if (f.type === 'burst') {
        const [x, y] = rd.toXY(f.idx);
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 3; q++) { const w = clamp(u * 1.4 - q * 0.18, 0, 1); if (w <= 0 || w >= 1) continue; g.globalAlpha = (1 - w) * 0.9; g.strokeStyle = '#ffd86a'; g.lineWidth = cell * 0.06 * (1 - w) + 1; g.beginPath(); g.arc(x, y, cell * (0.3 + w * 1.8), 0, 7); g.stroke(); }
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.3, d = cell * (0.4 + u * 2.2), z = cell * 0.18 * (1 - u); g.globalAlpha = 1 - u; g.drawImage(MJ.glowSprite('#ffe27a'), x + Math.cos(a) * d - z, y + Math.sin(a) * d - z, z * 2, z * 2); }
        g.restore();
      } else if (f.type === 'roar') {
        const inA = clamp(e / 0.35, 0, 1), outA = u > 0.8 ? 1 - (u - 0.8) / 0.2 : 1, dark = inA * outA;
        g.save(); g.globalAlpha = 0.55 * dark; g.fillStyle = '#02030c'; g.fillRect(-W * 0.3, -H * 0.3, W * 1.6, H * 1.6); g.restore();
        const cy = (B.y0 + B.y1) / 2, s = Math.min(B.x1 - B.x0, B.y1 - B.y0) * 0.42;
        const roarT = 0.75, roared = e >= roarT, pulse = roared ? Math.max(0, 1 - (e - roarT) / 0.6) : 0;
        g.save(); g.globalCompositeOperation = 'lighter';
        const z = s * 2.2; g.globalAlpha = 0.35 * dark + pulse * 0.3; g.drawImage(MJ.glowSprite('#ff9a2e'), mx - z, cy - z, z * 2, z * 2);
        g.restore();
        drawConst(g, 'tiger', mx, cy, s * (1 + pulse * 0.08), { rev: clamp(e / 0.7, 0, 1), alpha: outA, col: '#ffc46b', glow: pulse, t, flip: f.flip });
        if (roared) {
          const mxp = mx + 0.98 * s * (f.flip ? -1 : 1), myp = cy - 0.15 * s;   // 입
          g.save(); g.globalCompositeOperation = 'lighter';
          for (let q = 0; q < 4; q++) { const w = clamp((e - roarT) / 0.9 - q * 0.16, 0, 1); if (w <= 0 || w >= 1) continue; g.globalAlpha = (1 - w) * 0.8 * outA; g.strokeStyle = '#ffd27a'; g.lineWidth = s * 0.03 * (1 - w) + 1;
            g.beginPath(); g.arc(mxp, myp, s * (0.15 + w * 1.4), f.flip ? Math.PI * 0.65 : -Math.PI * 0.35, f.flip ? Math.PI * 1.35 : Math.PI * 0.35); g.stroke(); }
          g.restore();
          const k = clamp((e - roarT) / 0.25, 0, 1);
          g.save(); g.globalAlpha = outA; g.translate(mx, B.y0 + (B.y1 - B.y0) * 0.16); g.scale(0.6 + k * 0.4 + pulse * 0.15, 0.6 + k * 0.4 + pulse * 0.15);
          g.font = `900 ${Math.round(cell * 0.9)}px "Noto Serif KR", serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineWidth = cell * 0.08; g.strokeStyle = '#3a1400'; g.strokeText('어흥!', 0, 0); g.fillStyle = '#ffcf5a'; g.fillText('어흥!', 0, 0); g.restore();
        }
      } else if (f.type === 'finale') {
        const H0 = B.y1 - B.y0, s = Math.min(B.x1 - B.x0, H0) * 0.3;
        const wy = B.y0 + H0 * (f.wBottom ? 0.73 : 0.27), ly = B.y0 + H0 * (f.wBottom ? 0.27 : 0.73);
        // 별똥별 비
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
          const ph = (e * 0.7 + i * 0.37) % 1.6; if (ph > 1) continue;
          const sx = B.x0 + ((i * 0.31) % 1) * (B.x1 - B.x0) * 1.2, sy = B.y0 - cell + ph * H0 * 0.7, L2 = cell * 1.4;
          const gr = g.createLinearGradient(sx, sy, sx - L2 * 0.7, sy - L2 * 0.7); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.globalAlpha = (1 - ph) * (u > 0.85 ? (1 - u) / 0.15 : 1); g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + ph * cell * 2, sy); g.lineTo(sx + ph * cell * 2 - L2 * 0.7, sy - L2 * 0.7); g.stroke();
        }
        g.restore();
        const fade = u > 0.85 ? (1 - u) / 0.15 : 1;
        night(g, mx, (B.y0 + B.y1) / 2, (B.x1 - B.x0) * 0.75, H0 * 0.6, 0.6 * fade * clamp(e / 0.5, 0, 1));
        if (f.la) {   // 진 쪽: 선이 끊기며 흩어짐
          const brk = clamp((e - 0.9) / 2.4, 0, 1);
          drawConst(g, f.la, mx, ly, s, { rev: clamp(e / 0.6, 0, 1), alpha: fade, col: '#9aa6c8', brk, t, seed: 3, flip: !f.wBottom ? false : true });
        }
        if (f.wa) {   // 이긴 쪽: 크게 빛남
          const grow = clamp((e - 0.6) / 1.2, 0, 1), sc = s * (1 + grow * 0.35);
          g.save(); g.globalCompositeOperation = 'lighter';
          const z = sc * 2.4; g.globalAlpha = (0.25 + 0.25 * grow + 0.12 * Math.sin(e * 5)) * fade; g.drawImage(MJ.glowSprite('#ffd86a'), mx - z, wy - z, z * 2, z * 2);
          // 빛줄기
          g.translate(mx, wy); g.rotate(e * 0.3); g.globalAlpha = 0.18 * grow * fade; g.fillStyle = '#fff2c0';
          for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(sc * 2.2, -sc * 0.12); g.lineTo(sc * 2.2, sc * 0.12); g.closePath(); g.fill(); }
          g.restore();
          drawConst(g, f.wa, mx, wy, sc, { rev: clamp((e - 0.3) / 1.0, 0, 1), alpha: fade, col: '#ffe08a', glow: 0.4 + 0.4 * grow + 0.2 * Math.sin(e * 6), t, flip: !f.wBottom });
          if (grow >= 1) { g.save(); g.globalAlpha = fade; g.fillStyle = '#ffe08a'; g.font = `900 ${Math.round(cell * 0.42)}px "Noto Serif KR", serif`; g.textAlign = 'center';
            g.fillText(`${MJ.CONFIG.sides[f.wside].name} ${NAME[f.wa]} 자리, 하늘을 밝히다!`, mx, wy + sc * 1.3); g.restore(); }
        }
      }
    });
  }

  const busy = () => FX.length > 0;
  function reset() { FX = []; }
  return { isZ, anyZ, move, capture, check, finale, under, busy, reset, ANIMAL, NAME };
})();
