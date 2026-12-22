/* =========================================================
 * 메인·첫 화면 배경 분위기 — 반딧불·벚꽃잎·별똥별이 끊김 없이 계속 흐름
 *  - 배경 그림(움직이는 webp)은 그대로 두고 위에 가벼운 입자만 얹음
 *  - 30fps, 화면이 보일 때만 그림, 그림자 흐림 없이 빛 그림 찍기
 * ========================================================= */
MJ.Ambient = (function () {
  const list = [];
  function mount(sec) {
    if (!sec || sec.querySelector('.amb-fx')) return;
    const c = document.createElement('canvas'); c.className = 'amb-fx';
    const inner = sec.querySelector('.menu-inner, .title-inner');
    sec.insertBefore(c, inner || null);
    const A = { sec, c, g: c.getContext('2d'), ps: [], last: 0, W: 0, H: 0, shoot: null, nextShoot: 4 };
    list.push(A);
  }
  function resize(A) {
    const d = Math.min(1.5, devicePixelRatio || 1), w = A.sec.clientWidth, h = A.sec.clientHeight;
    if (!w || !h || (w === A.W && h === A.H)) return;
    A.W = w; A.H = h; A.c.width = Math.round(w * d); A.c.height = Math.round(h * d); A.g.setTransform(d, 0, 0, d, 0, 0);
    const R = Math.random;
    A.ps = [];
    for (let i = 0; i < 24; i++) A.ps.push({ k: 'fly', x: R() * w, y: h * (0.25 + R() * 0.75), t: R() * 10, s: 5 + R() * 7, sp: 0.4 + R() * 0.8 });
    for (let i = 0; i < 12; i++) A.ps.push({ k: 'petal', x: R() * w, y: R() * h, t: R() * 10, s: 9 + R() * 7, vy: 14 + R() * 22, vx: 6 + R() * 14 });
  }
  function frame(now) {
    requestAnimationFrame(frame);
    for (const A of list) {
      if (!A.sec.classList.contains('active') || MJ.Store.get().settings.particles === false) continue;
      if (now - A.last < 33) continue;
      if (now - (A.visT || 0) > 400) { A.visT = now; A.vis = A.sec.classList.contains('screen') ? A.sec.classList.contains('active') : !!A.sec.offsetParent; if (A.vis) resize(A); } if (!A.vis) continue;   // v4.45.2 · v4.51 크기 확인도 0.4초마다만
      const dt = Math.min(0.05, (now - (A.last || now)) / 1000); A.last = now;
      if (!A.W) resize(A);
      const g = A.g, W = A.W, H = A.H;
      g.clearRect(0, 0, W, H);
      const fe = MJ.Festa ? MJ.Festa.ambient(A, g, W, H, dt) : false;   // v4.42 날짜·시간 테마
      const glow = MJ.glowSprite && MJ.glowSprite('#e6ff7a'), petal = MJ.FxPack && MJ.FxPack.spr('petal', '#ffc2d6');
      g.globalCompositeOperation = 'lighter';
      for (const p of A.ps) {
        p.t += dt;
        if (p.k === 'fly') {
          p.x += Math.cos(p.t * p.sp) * 0.5; p.y += Math.sin(p.t * p.sp * 1.3) * 0.4;
          g.globalAlpha = (fe ? fe.fly : 1) * (0.25 + 0.75 * Math.abs(Math.sin(p.t * 1.7)));
          if (glow) g.drawImage(glow, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
        }
      }
      g.globalCompositeOperation = 'source-over';
      for (const p of A.ps) {
        if (fe || p.k !== 'petal' || !petal) continue;
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.t * 1.5) * 18) * dt;
        if (p.y > H + 20 || p.x > W + 20) { p.y = -20; p.x = Math.random() * W * 0.8 - W * 0.1; }
        g.globalAlpha = 0.85; g.save(); g.translate(p.x, p.y); g.rotate(p.t * 1.4); g.scale(1, 0.6 + 0.4 * Math.sin(p.t * 3)); g.drawImage(petal, -p.s / 2, -p.s / 2, p.s, p.s); g.restore();
      }
      // 가끔 별똥별
      A.nextShoot -= dt;
      if (A.nextShoot <= 0 && !A.shoot) { A.shoot = { x: W * (0.2 + Math.random() * 0.7), y: H * (0.04 + Math.random() * 0.2), t: 0 }; A.nextShoot = 6 + Math.random() * 8; }
      if (A.shoot) {
        const S = A.shoot; S.t += dt; const u = S.t / 0.9;
        if (u >= 1) A.shoot = null;
        else {
          const x = S.x - u * W * 0.35, y = S.y + u * W * 0.18, gr = g.createLinearGradient(x, y, x + 70, y - 36);
          gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.globalAlpha = Math.sin(u * Math.PI); g.strokeStyle = gr; g.lineWidth = 2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y - 36); g.stroke();
        }
      }
      g.globalAlpha = 1;
    }
  }
  function init() { mount(document.getElementById('scr-title')); mount(document.getElementById('scr-menu')); requestAnimationFrame(frame); }
  return { init };
})();
