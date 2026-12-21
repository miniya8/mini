/* =========================================================
 * 효과 꾸미기 팩 — 선택 효과 · 잡기 효과 · 착지 효과 · 이동 칸 표시 · 판 분위기/이동 궤적 추가분
 *  성능 원칙
 *   - 그림자 흐림(shadowBlur) 안 씀 → 작은 그림(스프라이트)을 색별로 한 번만 그려 두고 찍기
 *   - 입자 수 상한, 짧은 수명, save/restore 대신 setTransform
 *   - 기물·판 선 아래 층에만 그림 (게임 화면 가리지 않음)
 *  새 효과: 아래 목록에 { id, name, icon } 추가 + 해당 switch 에 그리기 한 줄
 * ========================================================= */
MJ.FxPack = (function () {
  /* ---------- 스프라이트 (색·모양별 32px 그림 1장) ---------- */
  const sprCache = new Map();
  function spr(kind, color) {
    const key = kind + '|' + color;
    let c = sprCache.get(key);
    if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'); g.translate(16, 16); g.fillStyle = color; g.strokeStyle = color;
    const star = (n, r1, r2) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    switch (kind) {
      case 'glow': { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(0.2, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-16, -16, 32, 32); break; }
      case 'star': star(5, 14, 6); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); break;
      case 'twinkle': star(4, 15, 3.5); break;
      case 'petal': g.beginPath(); g.ellipse(0, 0, 9, 14, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-2, -4, 3, 6, 0, 0, 7); g.fill(); break;
      case 'heart': g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-20, -2, -8, -16, 0, -6); g.bezierCurveTo(8, -16, 20, -2, 0, 12); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(-6, -5, 3, 0, 7); g.fill(); break;
      case 'coin': g.fillStyle = '#a86a00'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.fillStyle = color; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill();
        g.strokeStyle = '#a86a00'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-7, -9, 4, 6); break;
      case 'note': g.font = '900 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♪', 0, 1); break;
      case 'shard': g.beginPath(); g.moveTo(0, -15); g.lineTo(6, 2); g.lineTo(0, 15); g.lineTo(-5, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(0, -13); g.lineTo(3, 0); g.lineTo(0, 4); g.fill(); break;
      case 'pixel': g.fillRect(-10, -10, 20, 20); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-10, -10, 20, 5); break;
      case 'ink': g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 9 + (i % 3) * 3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); break;
      case 'leaf': g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(12, 0, 0, 14); g.quadraticCurveTo(-12, 0, 0, -14); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 12); g.stroke(); break;
      case 'flake': g.lineWidth = 2.6; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -13); g.moveTo(0, -8); g.lineTo(4, -11); g.moveTo(0, -8); g.lineTo(-4, -11); g.stroke(); } break;
      case 'flame': { const gr = g.createRadialGradient(0, 4, 0, 0, 4, 15); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(0.35, color); gr.addColorStop(1, 'rgba(255,40,0,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(0, -15); g.quadraticCurveTo(13, 2, 0, 15); g.quadraticCurveTo(-13, 2, 0, -15); g.fill(); break; }
      case 'butterfly': [-1, 1].forEach(k => { g.beginPath(); g.ellipse(k * 7, -4, 7, 9, k * 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(k * 5, 7, 4, 6, -k * 0.4, 0, 7); g.fill(); });
        g.fillStyle = '#2a1a12'; g.fillRect(-1.5, -9, 3, 18); break;
      case 'seed': g.lineWidth = 1.2; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); g.stroke(); } g.beginPath(); g.arc(0, 0, 2.5, 0, 7); g.fill(); break;
      case 'ring': g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.stroke(); break;
      default: g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
    }
    sprCache.set(key, c);
    if (sprCache.size > 220) sprCache.delete(sprCache.keys().next().value);
    return c;
  }

  /* ---------- 범용 입자 효과 'fxp' ----------
   * e.ps: [{x,y,vx,vy,s,c,k,rot,vr,g,drag,life0,fade}] — 화면 좌표계(renderer 의 g 변환 그대로) */
  const R = (a, b) => a + Math.random() * (b - a);
  MJ.Effects.types.fxp = {
    init(e) { e.life = e.life || 1; },
    update(e, dt) {
      e.ps.forEach(p => {
        p.vx *= p.drag || 0.94; p.vy = p.vy * (p.drag || 0.94) + (p.g || 0) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt;
        if (p.pull) { p.vx += (e.x - p.x) * p.pull * dt; p.vy += (e.y - p.y) * p.pull * dt; }
      });
    },
    draw(g, e) {
      const k = e.t / e.life, M = g.getTransform();
      const op = g.globalCompositeOperation;
      if (e.add) g.globalCompositeOperation = 'lighter';
      for (const p of e.ps) {
        const life = p.life0 || 1, u = Math.min(1, e.t / (e.life * life));
        if (u >= 1) continue;
        const a = p.fade === 'in' ? Math.sin(u * Math.PI) : 1 - u * u;
        g.globalAlpha = a;
        const S = p.s * (p.grow ? 1 + u * p.grow : 1), im = spr(p.k, p.c);
        const cs = Math.cos(p.rot || 0), sn = Math.sin(p.rot || 0);
        g.setTransform(M.a * cs + M.c * sn, M.b * cs + M.d * sn, -M.a * sn + M.c * cs, -M.b * sn + M.d * cs, M.a * p.x + M.c * p.y + M.e, M.b * p.x + M.d * p.y + M.f);
        g.drawImage(im, -S / 2, -S / 2, S, S);
      }
      g.setTransform(M); g.globalAlpha = 1; g.globalCompositeOperation = op;
      void k;
    },
  };
  /* 퍼지는 고리: style solid · dash · rune · double */
  MJ.Effects.types.fxring = {
    init(e) { e.life = e.life || 0.6; },
    draw(g, e) {
      const u = e.t / e.life, r = e.r0 + (e.r1 - e.r0) * (1 - Math.pow(1 - u, 3));
      g.save(); g.globalAlpha = (1 - u) * (e.a || 1); g.strokeStyle = e.color; g.lineWidth = (e.w || 3) * (1 - u * 0.6);
      g.translate(e.x, e.y); g.rotate(u * (e.spin || 0));
      if (e.style === 'dash') g.setLineDash([r * 0.3, r * 0.15]);
      g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
      if (e.style === 'double') { g.beginPath(); g.arc(0, 0, r * 0.72, 0, 7); g.stroke(); }
      if (e.style === 'rune') {
        g.setLineDash([]); g.lineWidth *= 0.6;
        g.beginPath(); g.arc(0, 0, r * 0.78, 0, 7); g.stroke();
        g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI * 2 / 6 * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); } g.closePath(); g.stroke();
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = e.color; g.fillRect(Math.cos(a) * r * 0.89 - 1.5, Math.sin(a) * r * 0.89 - 1.5, 3, 3); }
      }
      g.restore();
    },
  };
  /* 번개 줄기 */
  MJ.Effects.types.fxbolt = {
    init(e) { e.life = e.life || 0.4; e.paths = Array.from({ length: e.n || 5 }, () => { const a = Math.random() * 7, L = e.r * R(1.2, 2.2), pts = [[0, 0]]; for (let i = 1; i <= 6; i++) pts.push([Math.cos(a) * L * i / 6 + R(-1, 1) * e.r * 0.25, Math.sin(a) * L * i / 6 + R(-1, 1) * e.r * 0.25]); return pts; }); },
    draw(g, e) {
      const u = e.t / e.life; if (Math.random() < 0.3) return;   // 깜빡임
      g.save(); g.translate(e.x, e.y); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      [[e.color, 6, 0.35], ['#ffffff', 2, 1]].forEach(([c, w, a]) => {
        g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a * (1 - u);
        e.paths.forEach(P => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); });
      });
      g.restore();
    },
  };
  /* 빛기둥 */
  MJ.Effects.types.fxpillar = {
    init(e) { e.life = e.life || 0.7; },
    draw(g, e) {
      const u = e.t / e.life, w = e.r * (0.9 + Math.sin(u * Math.PI) * 0.5) * (1 - u * 0.5), h = e.r * 5;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.min(1, u * 1.4) * Math.PI) * 0.9;
      const gr = g.createLinearGradient(e.x - w, 0, e.x + w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, e.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(e.x - w, e.y - h, w * 2, h + e.r * 0.4);
      g.fillStyle = '#ffffff'; g.globalAlpha *= 0.7; g.fillRect(e.x - w * 0.12, e.y - h, w * 0.24, h);
      g.restore();
    },
  };
  /* 블랙홀 소용돌이 */
  MJ.Effects.types.fxvortex = {
    init(e) { e.life = e.life || 0.9; },
    draw(g, e) {
      const u = e.t / e.life, r = e.r * (u < 0.7 ? 0.4 + u : 1.1 - (u - 0.7) * 3.5);
      if (r <= 0) return;
      g.save(); g.translate(e.x, e.y); g.rotate(u * 9);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(0.55, 'rgba(40,0,70,.7)'); gr.addColorStop(1, 'rgba(160,80,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      g.strokeStyle = '#c79bff'; g.lineWidth = 2; g.globalAlpha = 0.8;
      for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); g.beginPath(); g.arc(r * 0.3, 0, r * 0.62, -1.2, 0.6); g.stroke(); }
      g.restore();
    },
  };

  function burst(rd, x, y, o) {
    const ps = Array.from({ length: MJ.Perf ? MJ.Perf.n(o.n) : o.n }, () => {
      const a = o.ang != null ? o.ang + R(-o.spread, o.spread) : Math.random() * Math.PI * 2, v = R(o.v0, o.v1);
      return { x: x + R(-1, 1) * (o.jit || 0), y: y + R(-1, 1) * (o.jit || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: R(o.s0, o.s1), c: o.cols[(Math.random() * o.cols.length) | 0],
        k: Array.isArray(o.k) ? o.k[(Math.random() * o.k.length) | 0] : o.k, rot: Math.random() * 7, vr: R(-1, 1) * (o.vr || 0), g: o.g || 0, drag: o.drag, life0: R(o.l0 || 0.7, 1), fade: o.fade, grow: o.grow, pull: o.pull };
    });
    rd.fx('fxp', { x, y, ps, life: o.life || 0.9, add: o.add });
  }

  /* ---------- 💥 잡기 효과 ---------- */
  const CAPTURE = [
    { id: 'basic', name: '기본 충격', icon: '💥' },
    { id: 'firework', name: '폭죽', icon: '🎆' },
    { id: 'thunder', name: '번개 충격', icon: '⚡' },
    { id: 'petals', name: '꽃잎 폭발', icon: '🌸' },
    { id: 'ink', name: '먹물 튀김', icon: '🖌️' },
    { id: 'starburst', name: '별 폭발', icon: '🌟' },
    { id: 'shatter', name: '얼음 산산조각', icon: '🧊' },
    { id: 'pillar', name: '빛기둥', icon: '🔆' },
    { id: 'coins', name: '금화 쏟아짐', icon: '💰' },
    { id: 'hearts', name: '하트 팡', icon: '💖' },
    { id: 'pixel', name: '픽셀 폭발', icon: '👾' },
    { id: 'blackhole', name: '블랙홀', icon: '🕳️' },
    { id: 'flame', name: '불꽃 폭발', icon: '🔥' },
    { id: 'leaves', name: '나뭇잎 회오리', icon: '🍃' },
  ];
  // 반환 true → 기본 충격(renderer.fxImpact)을 대신함
  function impact(rd, id, x, y, side, cell) {
    const col = (MJ.CONFIG.sides[side] || {}).aura || '#ffffff', r = cell * 0.5;
    switch (id) {
      case 'firework':
        ['#ff5a7a', '#ffd34d', '#6bd4ff', '#b06bff'].forEach((c, i) => setTimeout(() => burst(rd, x + R(-1, 1) * r * 0.6, y + R(-1, 1) * r * 0.6, { n: 18, v0: r * 3, v1: r * 6, s0: r * 0.18, s1: r * 0.32, cols: [c, '#ffffff'], k: 'glow', g: r * 3, add: true, life: 0.9 }), i * 90));
        rd.fx('fxring', { x, y, r0: r * 0.3, r1: r * 2.4, color: '#fff3b0', w: 3, life: 0.5 }); return true;
      case 'thunder':
        rd.fx('fxbolt', { x, y, r, color: '#7fd6ff', n: 6, life: 0.45 }); rd.fx('fxring', { x, y, r0: r * 0.2, r1: r * 2, color: '#bfeaff', w: 4, life: 0.4 });
        burst(rd, x, y, { n: 16, v0: r * 3, v1: r * 7, s0: r * 0.12, s1: r * 0.24, cols: ['#ffffff', '#9fe8ff'], k: 'twinkle', add: true, life: 0.5 }); return true;
      case 'petals':
        burst(rd, x, y, { n: 26, v0: r * 2, v1: r * 6, s0: r * 0.3, s1: r * 0.5, cols: ['#ffc2d6', '#ff8fb5', '#fff0f5'], k: 'petal', vr: 6, g: r * 1.5, drag: 0.93, life: 1.2 });
        rd.fx('fxring', { x, y, r0: r * 0.3, r1: r * 1.8, color: '#ffc2d6', w: 3, life: 0.5 }); return true;
      case 'ink':
        burst(rd, x, y, { n: 14, v0: r * 2, v1: r * 5, s0: r * 0.3, s1: r * 0.7, cols: ['#15110f', '#2c2420'], k: 'ink', drag: 0.85, life: 0.9, grow: 0.6 });
        burst(rd, x, y, { n: 3, v0: 0, v1: r * 0.4, s0: r * 1.2, s1: r * 1.8, cols: ['#1a1412'], k: 'ink', drag: 0.8, life: 0.7, grow: 0.3 }); return true;
      case 'starburst':
        burst(rd, x, y, { n: 22, v0: r * 3, v1: r * 8, s0: r * 0.25, s1: r * 0.45, cols: ['#fff3b0', '#ffd34d', col], k: 'star', vr: 5, add: true, life: 0.8 });
        rd.fx('fxring', { x, y, r0: r * 0.3, r1: r * 2.6, color: '#ffe680', style: 'double', w: 3, life: 0.6 }); return true;
      case 'shatter':
        burst(rd, x, y, { n: 20, v0: r * 3, v1: r * 7, s0: r * 0.3, s1: r * 0.6, cols: ['#d8f4ff', '#8fd6ff', '#ffffff'], k: 'shard', vr: 9, g: r * 6, life: 0.9 });
        burst(rd, x, y, { n: 10, v0: r, v1: r * 3, s0: r * 0.2, s1: r * 0.35, cols: ['#ffffff'], k: 'flake', vr: 3, life: 0.9, fade: 'in' }); return true;
      case 'pillar':
        rd.fx('fxpillar', { x, y, r, color: col, life: 0.75 });
        burst(rd, x, y, { n: 18, ang: -Math.PI / 2, spread: 0.5, v0: r * 3, v1: r * 7, s0: r * 0.12, s1: r * 0.24, cols: ['#ffffff', col], k: 'glow', add: true, life: 0.8 }); return true;
      case 'coins':
        burst(rd, x, y, { n: 18, ang: -Math.PI / 2, spread: 1.1, v0: r * 4, v1: r * 8, s0: r * 0.35, s1: r * 0.5, cols: ['#ffd34d', '#ffe580'], k: 'coin', vr: 8, g: r * 18, drag: 0.98, life: 1.1 });
        burst(rd, x, y, { n: 8, v0: r, v1: r * 3, s0: r * 0.2, s1: r * 0.3, cols: ['#fff3b0'], k: 'twinkle', add: true, life: 0.6 }); return true;
      case 'hearts':
        burst(rd, x, y, { n: 16, v0: r * 2, v1: r * 5, s0: r * 0.35, s1: r * 0.6, cols: ['#ff5a9a', '#ff8fc0', '#ffd0e6'], k: 'heart', vr: 2, g: -r * 2, life: 1.1 });
        rd.fx('fxring', { x, y, r0: r * 0.2, r1: r * 1.8, color: '#ff8fc0', w: 4, life: 0.45 }); return true;
      case 'pixel':
        burst(rd, x, y, { n: 30, v0: r * 2, v1: r * 7, s0: r * 0.14, s1: r * 0.3, cols: ['#3dff8c', '#ffd34d', '#ff5a7a', '#6bd4ff', '#ffffff'], k: 'pixel', g: r * 10, drag: 0.96, life: 0.9 }); return true;
      case 'blackhole':
        rd.fx('fxvortex', { x, y, r: r * 1.6, life: 0.9 });
        burst(rd, x, y, { n: 22, v0: r * 0.5, v1: r * 1.5, jit: r * 2.2, s0: r * 0.12, s1: r * 0.22, cols: ['#c79bff', '#ffffff', '#7a3dff'], k: 'glow', pull: 14, drag: 0.9, add: true, life: 0.9 }); return true;
      case 'flame':
        burst(rd, x, y, { n: 24, v0: r * 2, v1: r * 6, s0: r * 0.4, s1: r * 0.8, cols: ['#ff7a1a', '#ffd23a', '#ff4a1a'], k: 'flame', g: -r * 6, drag: 0.9, add: true, life: 0.8 });
        rd.fx('fxring', { x, y, r0: r * 0.3, r1: r * 2, color: '#ffb347', w: 4, life: 0.45 }); return true;
      case 'leaves':
        burst(rd, x, y, { n: 20, v0: r * 2, v1: r * 5, s0: r * 0.35, s1: r * 0.55, cols: ['#5fd35a', '#2f9a3a', '#b8e06b'], k: 'leaf', vr: 8, drag: 0.95, life: 1.1 });
        rd.fx('fxring', { x, y, r0: r * 0.4, r1: r * 1.8, color: '#9fe07a', style: 'dash', spin: 4, w: 3, life: 0.6 }); return true;
    }
    return false;
  }

  /* ---------- 👣 착지 효과 ---------- */
  const LAND = [
    { id: 'dust', name: '흙먼지', icon: '💨' },
    { id: 'none', name: '없음', icon: '⛔' },
    { id: 'ripple', name: '물결', icon: '💧' },
    { id: 'petal', name: '꽃잎', icon: '🌸' },
    { id: 'stardust', name: '별가루', icon: '✨' },
    { id: 'rune', name: '마법진', icon: '🔮' },
    { id: 'ember', name: '불씨', icon: '🔥' },
    { id: 'frost', name: '서리', icon: '❄️' },
    { id: 'notes', name: '음표', icon: '🎵' },
    { id: 'shock', name: '충격파', icon: '🌀' },
    { id: 'leaf', name: '나뭇잎', icon: '🍃' },
  ];
  // 반환 true → 기본 흙먼지 대신
  function land(rd, id, x, y, side, cell) {
    const col = (MJ.CONFIG.sides[side] || {}).aura || '#ffffff', r = cell * 0.5;
    switch (id) {
      case 'none': return true;
      case 'ripple': rd.fx('fxring', { x, y, r0: r * 0.3, r1: r * 1.5, color: '#bfeaff', w: 2, life: 0.6 }); rd.fx('fxring', { x, y, r0: r * 0.1, r1: r * 1.1, color: '#8fd6ff', w: 2, life: 0.75 }); return true;
      case 'petal': burst(rd, x, y, { n: 8, ang: -Math.PI / 2, spread: 1.3, v0: r, v1: r * 2.5, s0: r * 0.25, s1: r * 0.4, cols: ['#ffc2d6', '#fff0f5'], k: 'petal', vr: 5, g: r * 2, life: 1 }); return true;
      case 'stardust': burst(rd, x, y, { n: 10, v0: r, v1: r * 3, s0: r * 0.15, s1: r * 0.3, cols: ['#fff3b0', '#ffffff', col], k: 'twinkle', vr: 3, add: true, life: 0.7 }); return true;
      case 'rune': rd.fx('fxring', { x, y, r0: r * 1.2, r1: r * 1.4, color: col, style: 'rune', spin: 2, w: 2.5, life: 0.8, a: 0.9 }); return true;
      case 'ember': burst(rd, x, y, { n: 10, ang: -Math.PI / 2, spread: 0.9, v0: r, v1: r * 3, s0: r * 0.2, s1: r * 0.35, cols: ['#ff9a3c', '#ffd23a'], k: 'flame', g: -r * 2, add: true, life: 0.7 }); return true;
      case 'frost': burst(rd, x, y, { n: 7, v0: r * 0.5, v1: r * 2, s0: r * 0.25, s1: r * 0.4, cols: ['#ffffff', '#d8f4ff'], k: 'flake', vr: 2, life: 0.9, fade: 'in' }); rd.fx('fxring', { x, y, r0: r * 0.4, r1: r * 1.2, color: '#d8f4ff', w: 2, life: 0.5 }); return true;
      case 'notes': burst(rd, x, y, { n: 4, ang: -Math.PI / 2, spread: 0.8, v0: r, v1: r * 2, s0: r * 0.45, s1: r * 0.6, cols: ['#ff8fd5', '#8fd0ff', '#ffe680'], k: 'note', g: -r, life: 1, fade: 'in' }); return true;
      case 'shock': rd.fx('fxring', { x, y, r0: r * 0.4, r1: r * 1.8, color: '#ffffff', w: 4, life: 0.35 }); rd.fx('fxring', { x, y, r0: r * 0.2, r1: r * 1.3, color: col, w: 3, life: 0.45 }); return true;
      case 'leaf': burst(rd, x, y, { n: 7, v0: r, v1: r * 2.5, s0: r * 0.3, s1: r * 0.45, cols: ['#5fd35a', '#b8e06b'], k: 'leaf', vr: 6, g: r * 2, life: 1 }); return true;
    }
    return false;
  }

  /* ---------- 🎯 선택 효과 (고른 기물 둘레) ---------- */
  const SELECT = [
    { id: 'gold', name: '황금 고리', icon: '💫' },
    { id: 'magic', name: '마법진', icon: '🔮' },
    { id: 'neon', name: '네온 사각', icon: '🟪' },
    { id: 'flame', name: '불꽃 고리', icon: '🔥' },
    { id: 'petal', name: '꽃잎 원', icon: '🌸' },
    { id: 'radar', name: '레이더', icon: '📡' },
    { id: 'constellation', name: '별자리', icon: '✨' },
    { id: 'ice', name: '얼음 결정', icon: '❄️' },
    { id: 'thunder', name: '번개 고리', icon: '⚡' },
    { id: 'heart', name: '하트 고동', icon: '💗' },
    { id: 'sun', name: '태양 광선', icon: '☀️' },
    { id: 'bubble', name: '물방울', icon: '🫧' },
  ];
  // 반환 true → 기본(황금 고리) 대신 그림
  function drawSelect(g, id, x, y, rr, cell, now, col) {
    if (!id || id === 'gold') return false;
    const t = now / 1000, k = 0.5 + 0.5 * Math.sin(t * 5);
    g.save(); g.translate(x, y);
    const dots = (n, r, s, kind, c, rot) => { const im = spr(kind, c); for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; g.drawImage(im, Math.cos(a) * r - s / 2, Math.sin(a) * r - s / 2, s, s); } };
    switch (id) {
      case 'magic':
        g.strokeStyle = '#c79bff'; g.lineWidth = Math.max(1.5, cell * 0.035); g.globalAlpha = 0.9;
        g.rotate(t * 0.8); g.beginPath(); g.arc(0, 0, rr, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, rr * 0.86, 0, 7); g.stroke();
        g.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * Math.PI * 4 / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * rr * 0.86, Math.sin(a) * rr * 0.86); } g.stroke();
        g.rotate(-t * 1.6); dots(8, rr * 0.93, cell * 0.12, 'twinkle', '#f3e8ff', 0); break;
      case 'neon': {
        const s = rr * 0.92 * (1 + k * 0.05); g.rotate(Math.PI / 4 * Math.sin(t));
        g.strokeStyle = '#ff4fd8'; g.lineWidth = cell * 0.11; g.globalAlpha = 0.25; g.strokeRect(-s, -s, s * 2, s * 2);
        g.lineWidth = cell * 0.035; g.globalAlpha = 1; g.strokeRect(-s, -s, s * 2, s * 2);
        g.strokeStyle = '#4ffcff'; g.strokeRect(-s * 0.82, -s * 0.82, s * 1.64, s * 1.64); break; }
      case 'flame': g.rotate(t * 2.5); dots(10, rr, cell * (0.26 + k * 0.06), 'flame', '#ff8a2a', 0); g.globalAlpha = 0.5; dots(10, rr * 0.88, cell * 0.16, 'glow', '#ffd23a', 0.3); break;
      case 'petal': g.rotate(t * 0.7); { const im = spr('petal', '#ffb3cf'); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.translate(rr, 0); g.rotate(Math.PI / 2 + Math.sin(t * 3 + i) * 0.3); g.drawImage(im, -cell * 0.1, -cell * 0.14, cell * 0.2, cell * 0.28); g.restore(); } } break;
      case 'radar': {
        g.strokeStyle = '#3dff8c'; g.globalAlpha = 0.7; g.lineWidth = Math.max(1, cell * 0.025);
        [1, 0.66].forEach(q => { g.beginPath(); g.arc(0, 0, rr * q, 0, 7); g.stroke(); });
        g.beginPath(); g.moveTo(-rr, 0); g.lineTo(rr, 0); g.moveTo(0, -rr); g.lineTo(0, rr); g.stroke();
        g.rotate(t * 3); const gr = g.createLinearGradient(0, 0, rr, 0); gr.addColorStop(0, 'rgba(61,255,140,.6)'); gr.addColorStop(1, 'rgba(61,255,140,0)');
        g.fillStyle = gr; g.globalAlpha = 1; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, rr, -0.7, 0); g.closePath(); g.fill(); break; }
      case 'constellation': {
        g.rotate(t * 0.4); const P = Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047) * rr * (i % 2 ? 0.95 : 1.1), Math.sin(i * 1.047) * rr * (i % 2 ? 0.95 : 1.1)]);
        g.strokeStyle = 'rgba(200,220,255,.6)'; g.lineWidth = 1; g.beginPath(); P.concat([P[0]]).forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke();
        P.forEach(([a, b], i) => { const s = cell * (0.14 + 0.06 * Math.sin(t * 4 + i)); g.drawImage(spr('twinkle', '#e8f0ff'), a - s / 2, b - s / 2, s, s); }); break; }
      case 'ice': g.rotate(-t * 0.6); dots(6, rr, cell * 0.24, 'flake', '#d8f4ff', 0); g.strokeStyle = 'rgba(190,235,255,.7)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3; g.lineTo(Math.cos(a) * rr * 0.9, Math.sin(a) * rr * 0.9); } g.stroke(); break;
      case 'thunder': {
        g.strokeStyle = '#9fe8ff'; g.lineWidth = Math.max(1.5, cell * 0.04); g.globalCompositeOperation = 'lighter';
        g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, q = rr * (1 + (Math.random() - 0.5) * 0.12); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke();
        g.globalAlpha = 0.5; dots(4, rr, cell * 0.3, 'glow', '#7fd6ff', t * 4); break; }
      case 'heart': { const s = cell * (0.22 + k * 0.08); dots(6, rr * (1 + k * 0.06), s, 'heart', '#ff6aa8', t * 0.8); break; }
      case 'sun': {
        g.rotate(t * 0.6); g.fillStyle = '#ffd34d'; g.globalAlpha = 0.85;
        for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(rr * 0.85, -cell * 0.035); g.lineTo(rr * (1.15 + k * 0.1), 0); g.lineTo(rr * 0.85, cell * 0.035); g.fill(); }
        g.strokeStyle = '#fff3b0'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, rr * 0.85, 0, 7); g.stroke(); break; }
      case 'bubble': { for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.9, q = rr * (0.95 + 0.1 * Math.sin(t * 2 + i)), s = cell * (0.12 + (i % 3) * 0.05); g.drawImage(spr('ring', '#bfeaff'), Math.cos(a) * q - s / 2, Math.sin(a) * q - s / 2 - ((t * 20 + i * 9) % 12), s, s); } break; }
    }
    g.restore();
    return true;
  }

  /* ---------- 📍 이동 칸 표시 (빈 칸) ---------- */
  const MARK = [
    { id: 'orb', name: '빛 구슬', icon: '🔵' },
    { id: 'diamond', name: '마름모', icon: '🔷' },
    { id: 'foot', name: '발자국', icon: '🐾' },
    { id: 'flower', name: '꽃', icon: '🌼' },
    { id: 'arrow', name: '화살표', icon: '🔻' },
    { id: 'star', name: '별', icon: '⭐' },
    { id: 'rune', name: '룬', icon: '🔯' },
    { id: 'pulse', name: '물결 원', icon: '⭕' },
    { id: 'heart', name: '하트', icon: '💗' },
    { id: 'coin', name: '동전', icon: '🪙' },
  ];
  // g 는 이미 칸 중심으로 옮겨지고 크기·투명도 적용됨. 반환 true → 기본 구슬 대신
  function drawMark(g, id, cell, now, d, col) {
    if (!id || id === 'orb') return false;
    const t = now / 1000, k = 0.5 + 0.5 * Math.sin(t * 4.5 + d), u = cell * 0.2;
    switch (id) {
      case 'diamond': g.rotate(Math.PI / 4); g.fillStyle = col; g.globalAlpha *= 0.85; g.fillRect(-u * 0.6, -u * 0.6, u * 1.2, u * 1.2);
        g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.strokeRect(-u * (0.85 + k * 0.2), -u * (0.85 + k * 0.2), u * (1.7 + k * 0.4), u * (1.7 + k * 0.4)); break;
      case 'foot': { g.fillStyle = col; g.globalAlpha *= 0.9; g.translate(0, -k * u * 0.25);
        g.beginPath(); g.ellipse(0, u * 0.25, u * 0.55, u * 0.45, 0, 0, 7); g.fill();
        [[-0.55, -0.45], [-0.2, -0.75], [0.2, -0.75], [0.55, -0.45]].forEach(([a, b]) => { g.beginPath(); g.arc(a * u, b * u, u * 0.2, 0, 7); g.fill(); }); break; }
      case 'flower': { g.rotate(t * 0.8 + d); const im = spr('petal', col); for (let i = 0; i < 5; i++) { g.rotate(Math.PI * 2 / 5); g.drawImage(im, -u * 0.3, -u * 1.1, u * 0.6, u * 0.85); } g.fillStyle = '#ffe680'; g.beginPath(); g.arc(0, 0, u * 0.3, 0, 7); g.fill(); break; }
      case 'arrow': g.translate(0, -u * 0.4 - k * u * 0.5); g.fillStyle = col; g.beginPath(); g.moveTo(-u * 0.6, -u * 0.4); g.lineTo(u * 0.6, -u * 0.4); g.lineTo(0, u * 0.5); g.closePath(); g.fill();
        g.globalAlpha *= 0.5; g.beginPath(); g.ellipse(0, u * 1.3 + k * u * 0.5, u * 0.5, u * 0.18, 0, 0, 7); g.fill(); break;
      case 'star': { g.rotate(t + d); const s = u * (1.4 + k * 0.5); g.drawImage(spr('star', '#ffe680'), -s / 2, -s / 2, s, s); break; }
      case 'rune': g.rotate(t * 1.2 + d); g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, u, 0, 7); g.stroke();
        g.beginPath(); for (let i = 0; i <= 3; i++) { const a = i * Math.PI * 2 / 3 - Math.PI / 2; g.lineTo(Math.cos(a) * u, Math.sin(a) * u); } g.stroke();
        g.rotate(Math.PI); g.beginPath(); for (let i = 0; i <= 3; i++) { const a = i * Math.PI * 2 / 3 - Math.PI / 2; g.lineTo(Math.cos(a) * u, Math.sin(a) * u); } g.stroke(); break;
      case 'pulse': g.strokeStyle = col; g.lineWidth = 2; [0, 0.5].forEach(o => { const q = (t * 0.9 + o + d * 0.1) % 1; g.globalAlpha = (1 - q) * 0.9; g.beginPath(); g.arc(0, 0, u * (0.3 + q * 1.3), 0, 7); g.stroke(); });
        g.globalAlpha = 0.9; g.fillStyle = col; g.beginPath(); g.arc(0, 0, u * 0.25, 0, 7); g.fill(); break;
      case 'heart': { const s = u * (1.3 + k * 0.4); g.drawImage(spr('heart', '#ff6aa8'), -s / 2, -s / 2, s, s); break; }
      case 'coin': { g.scale(Math.cos(t * 3 + d), 1); const s = u * 1.4; g.drawImage(spr('coin', '#ffd34d'), -s / 2, -s / 2, s, s); break; }
      default: return false;
    }
    return true;
  }

  /* ---------- 🌦️ 판 분위기 추가 (지형 입자 종류) ---------- */
  const TP = MJ.Terrain && MJ.Terrain.particles;
  if (TP) {
    const drift = (p, dt, w, h) => { p.t += dt; p.x += (p.vx + Math.sin(p.t * 1.3) * 12) * dt; p.y += p.vy * dt; if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; } if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; } if (p.x < -12) p.x = w + 10; if (p.x > w + 12) p.x = -10; };
    const sp0 = (p, w, h, r, vy) => { p.x = r() * w; p.y = r() * h; p.t = r() * 10; p.vx = (r() - 0.5) * 16; p.vy = vy(r); p.s = 0; };
    const one = (kind, size, rot) => (g, p, c) => { const s = size * p.s0, im = spr(kind, c); g.globalAlpha = p.a || 0.85;
      if (rot) { g.save(); g.translate(p.x, p.y); g.rotate(rot(p)); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); } else g.drawImage(im, p.x - s / 2, p.y - s / 2, s, s); };
    TP.butterfly = { spawn(p, w, h, r) { sp0(p, w, h, r, r => (r() - 0.5) * 14); p.s0 = 0.8 + r() * 0.6; p.a = 0.9; }, update: drift,
      draw(g, p, c) { const s = 14 * p.s0, f = 0.35 + 0.65 * Math.abs(Math.sin(p.t * 9)); g.globalAlpha = 0.9; g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.t) * 0.4); g.scale(f, 1); g.drawImage(spr('butterfly', c), -s / 2, -s / 2, s, s); g.restore(); } };
    TP.dandelion = { spawn(p, w, h, r) { sp0(p, w, h, r, r => -(6 + r() * 10)); p.s0 = 0.6 + r() * 0.6; p.a = 0.75; }, update: drift, draw: one('seed', 16, p => p.t * 0.5) };
    TP.hearts = { spawn(p, w, h, r) { sp0(p, w, h, r, r => -(10 + r() * 18)); p.s0 = 0.5 + r() * 0.6; p.a = 0.7; }, update: drift, draw: one('heart', 14, p => Math.sin(p.t) * 0.3) };
    TP.notes = { spawn(p, w, h, r) { sp0(p, w, h, r, r => -(8 + r() * 14)); p.s0 = 0.6 + r() * 0.5; p.a = 0.75; }, update: drift, draw: one('note', 16, p => Math.sin(p.t * 1.5) * 0.35) };
    TP.coinrain = { spawn(p, w, h, r) { sp0(p, w, h, r, r => 30 + r() * 40); p.s0 = 0.5 + r() * 0.4; p.a = 0.9; }, update: drift,
      draw(g, p, c) { const s = 13 * p.s0; g.globalAlpha = 0.9; g.save(); g.translate(p.x, p.y); g.scale(Math.cos(p.t * 4), 1); g.drawImage(spr('coin', c), -s / 2, -s / 2, s, s); g.restore(); } };
    TP.galaxy = { spawn(p, w, h, r) { sp0(p, w, h, r, r => -(2 + r() * 4)); p.s0 = 0.4 + r() * 0.9; p.hue = r(); }, update: drift,
      draw(g, p) { const a = Math.abs(Math.sin(p.t * 1.4)); g.globalAlpha = 0.25 + 0.75 * a; const s = 12 * p.s0 * (0.6 + a * 0.6); g.drawImage(spr('twinkle', p.hue < 0.33 ? '#9fd0ff' : p.hue < 0.66 ? '#e0b8ff' : '#ffffff'), p.x - s / 2, p.y - s / 2, s, s); } };
    TP.snowflake = { spawn(p, w, h, r) { sp0(p, w, h, r, r => 14 + r() * 22); p.s0 = 0.5 + r() * 0.7; p.a = 0.85; }, update: drift, draw: one('flake', 14, p => p.t * 0.6) };
    TP.leaves = { spawn(p, w, h, r) { sp0(p, w, h, r, r => 18 + r() * 25); p.s0 = 0.6 + r() * 0.5; p.a = 0.9; }, update: drift, draw: one('leaf', 15, p => p.t * 1.6) };
  }
  const WEATHER_ADD = [
    { id: 'butterfly', name: '나비', icon: '🦋', p: { type: 'butterfly', count: 10, color: '#ffb3e6' } },
    { id: 'dandelion', name: '민들레 홀씨', icon: '🌾', p: { type: 'dandelion', count: 16, color: '#ffffff' } },
    { id: 'hearts', name: '하트', icon: '💕', p: { type: 'hearts', count: 16, color: '#ff8fc0' } },
    { id: 'notes', name: '음표', icon: '🎶', p: { type: 'notes', count: 14, color: '#c9a7ff' } },
    { id: 'coinrain', name: '동전비', icon: '🪙', p: { type: 'coinrain', count: 16, color: '#ffd34d' } },
    { id: 'galaxy', name: '은하수', icon: '🌌', p: { type: 'galaxy', count: 50 } },
    { id: 'snowflake', name: '눈꽃', icon: '❄️', p: { type: 'snowflake', count: 26, color: '#e8f6ff' } },
    { id: 'greenleaf', name: '초록 잎', icon: '🍃', p: { type: 'leaves', count: 18, color: '#7ed36a' } },
  ];

  /* ---------- ✨ 이동 궤적 추가 ---------- */
  const TRAIL_ADD = [
    { id: 'hearts', name: '하트', icon: '💗' },
    { id: 'notes', name: '음표', icon: '🎵' },
    { id: 'coins', name: '동전', icon: '🪙' },
    { id: 'ink', name: '먹물', icon: '🖌️' },
    { id: 'frost', name: '서리', icon: '❄️' },
    { id: 'leaves', name: '나뭇잎', icon: '🍃' },
    { id: 'pixel', name: '픽셀', icon: '👾' },
    { id: 'comet', name: '혜성', icon: '☄️' },
  ];
  // style.js 의 trailEmit 에서 모르는 종류일 때 불림: push(o) 로 입자 추가 (k:'spr' 로 그림)
  function trail(push, type, r, side) {
    const col = (MJ.CONFIG.sides[side] || {}).aura || '#fff';
    const P = (kind, c, o) => push(Object.assign({ k: 'spr', kind, c, life: R(0.5, 0.9), s: r * R(0.25, 0.4), vx: R(-15, 15), vy: R(-20, 10), rot: Math.random() * 7, vr: R(-3, 3) }, o));
    switch (type) {
      case 'hearts': if (Math.random() < 0.6) P('heart', Math.random() < 0.5 ? '#ff6aa8' : '#ffb3d1', { vy: R(-40, -15) }); break;
      case 'notes': if (Math.random() < 0.5) P('note', ['#ff8fd5', '#8fd0ff', '#ffe680'][(Math.random() * 3) | 0], { vy: R(-45, -20), vr: 0, rot: R(-0.3, 0.3) }); break;
      case 'coins': if (Math.random() < 0.6) P('coin', '#ffd34d', { vy: R(-30, 10), s: r * 0.3 }); break;
      case 'ink': P('ink', '#1a1412', { life: R(0.6, 1), s: r * R(0.3, 0.55), vx: 0, vy: 0, add: false }); break;
      case 'frost': P('flake', '#e8f6ff', { s: r * R(0.2, 0.35) }); break;
      case 'leaves': if (Math.random() < 0.7) P('leaf', Math.random() < 0.5 ? '#5fd35a' : '#b8e06b', { vy: R(0, 30), vr: R(-6, 6) }); break;
      case 'pixel': for (let i = 0; i < 2; i++) P('pixel', ['#3dff8c', '#ff5a7a', '#6bd4ff', '#ffd34d'][(Math.random() * 4) | 0], { s: r * R(0.12, 0.2), vy: R(10, 50), vr: 0, rot: 0, life: R(0.3, 0.6) }); break;
      case 'comet': P('glow', col, { s: r * 0.9, life: 0.45, vx: 0, vy: 0 }); if (Math.random() < 0.5) P('twinkle', '#ffffff', { s: r * 0.25, life: 0.6 }); break;
      default: return false;
    }
    return true;
  }
  function trailDraw(g, p, k) {   // style.js trailStep 의 k:'spr'
    const s = p.s * (0.5 + k * 0.5), im = spr(p.kind, p.c);
    if (p.add === false) g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(p.x, p.y); g.rotate((p.rot || 0) + (p.vr || 0) * p.t); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore();
    g.globalCompositeOperation = 'lighter';
  }

  if (MJ.Style) { MJ.Style.WEATHER.push(...WEATHER_ADD); MJ.Style.TRAILS.push(...TRAIL_ADD); }

  return { CAPTURE, LAND, SELECT, MARK, WEATHER_ADD, TRAIL_ADD, impact, land, drawSelect, drawMark, trail, trailDraw, spr };
})();
