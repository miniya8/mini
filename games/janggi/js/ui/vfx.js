/* =========================================================
 * v4.25 스펙타클 그래픽 팩 — 판 위 연출을 영화처럼
 *  - 모든 그림은 "판 선·기물 아래" 층에 그림 → 게임 화면(선·기물)을 절대 가리지 않음
 *  - 미리 그려 둔 작은 그림(스프라이트)만 찍어서 가볍게, 입자 수 상한, 휴대폰(MJ.LITE)은 절반
 *  내용
 *   1) 타격(impact): 이중 충격파 · 바닥 그을음·금 간 자국(몇 초 뒤 사라짐) · 튀는 파편(중력·튕김)
 *                    · 떠오르는 불씨 · 큰 타격엔 가로 렌즈 플레어와 별빛
 *   2) 착지 물결: 기물이 놓인 칸에 빛 물결
 *   3) 판 분위기: 가끔 판을 가로지르는 빛줄기(갓 레이) · 떠다니는 빛 먼지
 *  사용: renderer 가 MJ.VFX.impact(...) 를 부르고, 매 프레임 MJ.VFX.under(rd, g, dt, now, W, H, cell, S) 로 그림
 * ========================================================= */
MJ.VFX = (function () {
  const R = Math.random;
  const lite = () => !!MJ.LITE;
  const on = () => MJ.Store.get().settings.vfx !== false;
  const states = new WeakMap();
  const st = rd => { let s = states.get(rd); if (!s) { s = { decals: [], debris: [], embers: [], waves: [], flares: [], ripples: [], motes: [], sk: [], streaks: [], hot: [], pills: [], ray: { next: 4 + R() * 6, t: -1 }, lastKey: '' }; states.set(rd, s); } return s; };
  let cur = null;   // impact 를 부른 렌더러 (MJ.__gameRd 우선)

  /* ---------- 스프라이트 ---------- */
  const cache = new Map();
  function spr(key, size, draw) {
    let c = cache.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); cache.set(key, c); return c;
  }
  const glow = col => spr('g' + col, 64, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.18, col); gr.addColorStop(0.5, col + '55'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
  const scorch = n => spr('sc' + n, 160, (g, s) => {   // 그을음 + 금 간 자국 (변형 4가지)
    const c = s / 2, gr = g.createRadialGradient(c, c, 0, c, c, c);
    gr.addColorStop(0, 'rgba(20,10,4,.55)'); gr.addColorStop(0.45, 'rgba(30,16,6,.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    let seed = n * 977 + 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.strokeStyle = 'rgba(15,8,2,.75)'; g.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      let a = rnd() * Math.PI * 2, x = c, y = c, len = s * (0.18 + rnd() * 0.25);
      g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 4; j++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; g.lineTo(x, y); g.lineWidth *= 0.8; }
      g.stroke();
    }
    g.globalCompositeOperation = 'lighter'; const g2 = g.createRadialGradient(c, c, 0, c, c, s * 0.16);
    g2.addColorStop(0, 'rgba(255,170,60,.55)'); g2.addColorStop(1, 'rgba(255,120,0,0)'); g.fillStyle = g2; g.fillRect(0, 0, s, s);
  });
  const hotCrack = n => spr('hc' + n, 160, (g, s) => {   // v4.27 용암처럼 빛나는 금 (그을음과 같은 모양)
    const c = s / 2; let seed = n * 977 + 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.lineCap = 'round'; g.shadowColor = '#ff7a10'; g.shadowBlur = MJ.LITE ? 0 : 8;
    for (let k = 0; k < 7; k++) { let a = rnd() * Math.PI * 2, x = c, y = c, len = s * (0.18 + rnd() * 0.25); g.lineWidth = 2.2; g.strokeStyle = '#ffb040'; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 4; j++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; g.lineTo(x, y); } g.stroke(); g.strokeStyle = '#fff2b0'; g.lineWidth = 0.8; g.stroke(); }
  });
  const chunk = n => spr('ch' + n, 24, (g, s) => {   // 나무·돌 파편
    const cols = [['#c89a5a', '#7a5228'], ['#a0a0a8', '#5a5a64'], ['#e2bd88', '#8a5a28']][n % 3];
    g.translate(s / 2, s / 2); g.beginPath();
    const k = 5 + (n % 3); for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, r = s * (0.28 + ((n * 7 + i * 3) % 5) / 30); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); const gr = g.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.stroke();
  });
  const streak = col => spr('st' + col, 128, (g, s) => {   // 가로 렌즈 플레어
    const gr = g.createLinearGradient(0, 0, s, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.globalAlpha = 0.9; g.fillRect(0, s / 2 - 2, s, 4);
    const g2 = g.createLinearGradient(0, 0, s, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.5, col); g2.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = g2; g.globalAlpha = 0.5; g.fillRect(0, s / 2 - 9, s, 18);
  });
  const star4 = col => (MJ.FxTex && MJ.FxTex.get('star', col)) || spr('s4' + col, 96, (g, s) => {
    g.translate(s / 2, s / 2); g.fillStyle = col; g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) { g.save(); g.rotate(k * Math.PI / 4); g.globalAlpha = k ? 0.5 : 1; g.beginPath(); g.moveTo(0, -s / 2); g.lineTo(s * 0.06, 0); g.lineTo(0, s / 2); g.lineTo(-s * 0.06, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(0, s * 0.06); g.lineTo(s / 2, 0); g.lineTo(0, -s * 0.06); g.closePath(); g.fill(); g.restore(); }
    g.drawImage(glow(col), -s / 4, -s / 4, s / 2, s / 2);
  });

  const rune = col => spr('rn' + col, 192, (g, s) => {   // 룬 고리 (선택한 기물 발밑)
    const c = s / 2; g.translate(c, c); g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = 3; g.globalAlpha = 0.9; g.beginPath(); g.arc(0, 0, c * 0.92, 0, 7); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, c * 0.74, 0, 7); g.stroke();
    g.font = `bold ${Math.round(s * 0.085)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const T = '楚漢車包馬象士卒兵將帥砲'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillText(T[i], 0, -c * 0.83); g.restore(); }
    g.globalAlpha = 0.6; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.lineTo(Math.cos(a) * c * 0.72, Math.sin(a) * c * 0.72); } g.closePath(); g.stroke();
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; g.lineTo(Math.cos(a) * c * 0.72, Math.sin(a) * c * 0.72); } g.closePath(); g.stroke();
  });
  const pillar = col => spr('pl' + col, 64, (g, s) => { const gr = g.createLinearGradient(0, 0, s, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s);
    g.globalCompositeOperation = 'destination-in'; const g2 = g.createLinearGradient(0, 0, 0, s); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, '#000'); g.fillStyle = g2; g.fillRect(0, 0, s, s); });

  /* ---------- 타격 ---------- */
  function impact(x, y, col, tier, cell, rd) {
    if (!on()) return;
    rd = rd || cur; if (!rd) return;
    const S = st(rd), L = lite() ? 0.5 : 1;
    S.waves.push({ x, y, t: 0, life: 0.5, r0: cell * 0.2, r1: cell * (1.1 + tier * 0.35), col, w: cell * 0.09 });
    S.waves.push({ x, y, t: -0.08, life: 0.6, r0: cell * 0.1, r1: cell * (0.8 + tier * 0.3), col, w: cell * 0.06 });
    if (tier >= 2 && !(MJ.Ground && !MJ.Ground.rocky())) { const dn = Math.floor(R() * 4), ds = cell * (0.9 + tier * 0.25), dr = R() * 6.3; S.decals.push({ x, y: y + cell * 0.12, t: 0, life: 6 + tier, n: dn, s: ds, rot: dr });
      if (MJ.Store.get().settings.gfx !== 'normal') S.hot.push({ x, y: y + cell * 0.12, t: 0, life: tier >= 3 ? 3.2 : 1.8, n: dn, s: ds, rot: dr }); }
    if (S.hot.length > 4) S.hot.shift();
    // v4.27 불똥 줄기: 속도 방향으로 늘어난 빛줄 (L 적용)
    const ns = Math.round((10 + tier * 10) * L * MJ.Perf.k());
    for (let i = 0; i < ns; i++) { const a = R() * Math.PI * 2, v = cell * (4 + R() * 6) * (0.7 + tier * 0.15); S.streaks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - cell * 1.5, t: 0, life: 0.3 + R() * 0.35, col: R() < 0.4 ? '#ffffff' : (R() < 0.5 ? col : '#ffd070') }); }
    if (S.streaks.length > 140) S.streaks.splice(0, S.streaks.length - 140);
    // v4.27 큰 타격: 하늘로 솟는 빛기둥
    if (tier >= 2 && !(MJ.UnitFX && MJ.UnitFX.rise(rd, x, y + cell * 0.35, cell * (tier >= 3 ? 2.3 : 1.7), col, null, tier >= 3 ? 1 : 0.75, 0.85))) S.pills.push({ x, y, t: 0, life: tier >= 3 ? 0.9 : 0.6, col, w: cell * (tier >= 3 ? 1.6 : 1.1) });
    if (S.decals.length > 8) S.decals.shift();
    const nd = Math.round((6 + tier * 6) * L * MJ.Perf.k());
    for (let i = 0; i < nd; i++) {
      const a = -Math.PI / 2 + (R() - 0.5) * 2.4, v = cell * (2.2 + R() * 3.2) * (0.8 + tier * 0.2);
      S.debris.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: cell * 11, floor: y + cell * (0.25 + R() * 0.25), t: 0, life: 0.9 + R() * 0.6, n: Math.floor(R() * 9), s: cell * (0.09 + R() * 0.1), rot: R() * 6, vr: (R() - 0.5) * 14, b: 0 });
    }
    if (S.debris.length > 80) S.debris.splice(0, S.debris.length - 80);
    const ne = Math.round((8 + tier * 8) * L * MJ.Perf.k());
    for (let i = 0; i < ne; i++) S.embers.push({ x: x + (R() - 0.5) * cell * 0.8, y: y + (R() - 0.5) * cell * 0.4, vx: (R() - 0.5) * cell * 0.8, vy: -cell * (0.6 + R() * 1.4), t: 0, life: 0.9 + R() * 1.1, s: cell * (0.12 + R() * 0.14), col: R() < 0.5 ? col : '#ffb347', ph: R() * 6 });
    if (S.embers.length > 120) S.embers.splice(0, S.embers.length - 120);
    if (tier >= 3 || (tier >= 2 && R() < 0.5)) S.flares.push({ x, y, t: 0, life: 0.55, col, w: cell * (5 + tier), s: cell * (1.2 + tier * 0.3) });
  }

  /* ---------- v4.26 초기 스킨 업그레이드: 스킨마다 다른 타격 연출 ----------
   * fire 불꽃 · magic 마법진·별 · beam 광선 육각 · slash 초승달 베기 · petal 꽃잎 · thunder 번개
   * ghost 도깨비불 · acid 산성 방울 · coin 금화 · ki 기 폭발 · talisman 부적 */
  const petal = col => spr('pt' + col, 32, (g, s) => { g.translate(s / 2, s / 2); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, s * 0.42, s * 0.2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-s * 0.1, -s * 0.04, s * 0.2, s * 0.07, 0, 0, 7); g.fill(); });
  const coin = () => spr('coin', 32, (g, s) => { g.translate(s / 2, s / 2); const gr = g.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, '#c88a10'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s * 0.42, 0, 7); g.fill(); g.strokeStyle = '#8a5a00'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#8a5a00'; g.font = `bold ${s * 0.45}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 1); });
  const paper = () => spr('tal', 40, (g, s) => { g.fillStyle = '#ffe9a0'; g.fillRect(s * 0.3, 0, s * 0.4, s); g.fillStyle = '#c41010'; g.font = `bold ${s * 0.28}px serif`; g.textAlign = 'center'; g.fillText('卒', s / 2, s * 0.4); g.fillRect(s * 0.36, s * 0.6, s * 0.28, s * 0.05); g.fillRect(s * 0.36, s * 0.75, s * 0.28, s * 0.05); });
  function skinHit(x, y, style, col, tier, cell, rd) {
    if (!on() || !style) return;
    rd = rd || cur; if (!rd) return;
    const S = st(rd), L = lite() ? 0.5 : 1, n = Math.round((10 + tier * 8) * L), A = S.sk;
    const P = o => A.push(Object.assign({ x, y, t: 0, life: 0.8, style, col }, o));
    if (style === 'magic' || style === 'beam' || style === 'ki') P({ k: 'ring', life: 0.7, r: cell * (0.9 + tier * 0.3) });
    if (style === 'slash') for (let i = 0; i < 1 + tier; i++) P({ k: 'arc', t: -i * 0.07, life: 0.4, rot: R() * 6.3, r: cell * (0.6 + R() * 0.4) });
    if (style === 'thunder') for (let i = 0; i < 1 + tier; i++) P({ k: 'bolt', t: -i * 0.09, life: 0.32, seed: R() * 1000, ox: (R() - 0.5) * cell * 0.6 });
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, v = cell * (1 + R() * 2.4) * (0.8 + tier * 0.2);
      if (style === 'fire') P({ k: 'g', vx: Math.cos(a) * v * 0.5, vy: -cell * (1 + R() * 2), s: cell * (0.2 + R() * 0.25), col: R() < 0.5 ? '#ffb030' : col, life: 0.6 + R() * 0.5 });
      else if (style === 'ghost') P({ k: 'g', vx: Math.cos(a) * v * 0.3, vy: -cell * (0.5 + R()), s: cell * (0.18 + R() * 0.2), wob: 1, life: 1 + R() * 0.6 });
      else if (style === 'petal') P({ k: 'img', img: petal(R() < 0.5 ? col : '#ffd0e8'), vx: Math.cos(a) * v * 0.7, vy: Math.sin(a) * v * 0.7 - cell, gy: cell * 2, s: cell * 0.22, rot: R() * 6, vr: (R() - 0.5) * 10, life: 1.1 + R() * 0.5 });
      else if (style === 'coin') P({ k: 'img', img: coin(), vx: Math.cos(a) * v * 0.6, vy: -cell * (2 + R() * 2), gy: cell * 9, floor: y + cell * 0.3, s: cell * 0.16, rot: 0, vr: 0, flip: 1, life: 1 + R() * 0.4 });
      else if (style === 'talisman') { if (i % 3) continue; P({ k: 'img', img: paper(), vx: Math.cos(a) * v * 0.5, vy: Math.sin(a) * v * 0.5 - cell * 0.6, gy: cell, s: cell * 0.3, rot: R() * 6, vr: (R() - 0.5) * 6, life: 1.2 }); }
      else if (style === 'acid') P({ k: 'g', vx: Math.cos(a) * v * 0.7, vy: -cell * (1.5 + R() * 2), gy: cell * 8, floor: y + cell * 0.3, s: cell * (0.1 + R() * 0.12), life: 0.9 });
      else if (style === 'magic') P({ k: 'star', vx: Math.cos(a) * v * 0.5, vy: Math.sin(a) * v * 0.5 - cell * 0.4, s: cell * (0.25 + R() * 0.25), life: 0.8 + R() * 0.4 });
      else P({ k: 'g', vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: cell * (0.1 + R() * 0.12), life: 0.4 + R() * 0.3, drag: 1 });
    }
    if (A.length > 160) A.splice(0, A.length - 160);
  }
  function drawSk(g, A, dt, now, cell) {
    for (let i = A.length - 1; i >= 0; i--) {
      const p = A[i]; p.t += dt; if (p.t >= p.life) { A.splice(i, 1); continue; } if (p.t < 0) continue;
      const u = p.t / p.life;
      if (p.vx != null) { if (p.gy) p.vy += p.gy * dt; if (p.drag) { p.vx *= 0.9; p.vy *= 0.9; } p.x += (p.vx + (p.wob ? Math.sin(now / 150 + i) * cell * 0.6 : 0)) * dt; p.y += p.vy * dt; if (p.floor && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.4; p.vx *= 0.6; } if (p.vr) p.rot += p.vr * dt; }
      g.globalAlpha = (1 - u) * 0.95;
      if (p.k === 'g') { const s = p.s * (p.style === 'fire' ? 1 + u : 1 - u * 0.4); g.drawImage(glow(p.col), p.x - s, p.y - s, s * 2, s * 2); }
      else if (p.k === 'star') { const s = p.s * (1 - u * 0.5); g.save(); g.translate(p.x, p.y); g.rotate(now / 300); g.drawImage(star4(p.col), -s / 2, -s / 2, s, s); g.restore(); }
      else if (p.k === 'img' && p.style === 'petal' && MJ.GFX5 && MJ.GFX5.ready()) { g.globalCompositeOperation = 'source-over'; MJ.GFX5.bit(g, 'petal', p.x, p.y, p.s * 0.9, p.rot || 0, p.t * 1.3 + (p.s % 1), p.col); g.globalCompositeOperation = 'lighter'; }
      else if (p.k === 'img') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot || 0); const sx = p.flip ? Math.cos(now / 80 + i) : 1; g.scale(sx, 1); g.drawImage(p.img, -p.s, -p.s, p.s * 2, p.s * 2); g.restore(); }
      else if (p.k === 'ring') { const e = 1 - Math.pow(1 - u, 3); g.save(); g.translate(p.x, p.y); g.scale(1, p.style === 'magic' ? 0.45 : 1); g.rotate(now / 500);
        if (p.style === 'magic') { const r = p.r * (0.5 + e); g.drawImage(rune(p.col), -r, -r, r * 2, r * 2); }
        else if (MJ.GFX5 && MJ.GFX5.ring(g, 0, 0, p.r * Math.max(0.15, e), u, p.col, 1, 0.9)) { /* v4.75 */ }
        else { g.strokeStyle = p.col; g.lineWidth = cell * 0.08 * (1 - u) + 1; g.beginPath(); const k = p.style === 'beam' ? 6 : 16; for (let j = 0; j <= k; j++) { const a = j / k * Math.PI * 2, rr = p.r * e * (p.style === 'ki' && j % 2 ? 0.7 : 1); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); }
        g.restore(); }
      else if (p.k === 'arc' && MJ.GFX5 && MJ.GFX5.slash(g, p.x, p.y, p.rot, p.r * 1.25, u, p.col, (p.rot * 10) | 0)) { g.globalCompositeOperation = 'lighter'; }
      else if (p.k === 'arc') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.strokeStyle = p.col; g.lineCap = 'round'; g.lineWidth = cell * 0.14 * (1 - u); g.beginPath(); g.arc(0, 0, p.r * (0.8 + u * 0.4), -1.2 + u * 1.5, 0.4 + u * 1.5); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth *= 0.4; g.stroke(); g.restore(); }
      else if (p.k === 'bolt' && MJ.GFX5 && MJ.GFX5.bolt(g, p.x + p.ox, p.y - cell * 3.2, p.x, p.y, cell * 1.1, p.seed + ((p.t * 20) | 0), p.col, 1 - u)) { MJ.GFX5.ground(g, p.x, p.y + cell * 0.2, cell * 0.7, p.seed | 0, p.col, 1 - u); }
      else if (p.k === 'bolt') { let sd = p.seed; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; g.strokeStyle = p.col; g.lineWidth = cell * 0.1 * (1 - u) + 1; g.beginPath(); let x = p.x + p.ox, y = p.y - cell * 3.2; g.moveTo(x, y); while (y < p.y) { y += cell * 0.4; x += (rnd() - 0.5) * cell * 0.6; g.lineTo(x, Math.min(y, p.y)); } g.stroke(); g.strokeStyle = '#fff'; g.lineWidth *= 0.4; g.stroke(); }
    }
  }

  /* ---------- 매 프레임 (선·기물 아래) ---------- */
  function under(rd, g, dt, now, W, H, cell, Sb) {
    cur = rd;
    if (!on()) return;
    const S = st(rd);
    // 착지 물결: 직전 수가 바뀌면
    const lm = Sb && Sb.lastMove, key = lm ? lm.from + '>' + lm.to + ':' + (Sb.moveNo || 0) : '';
    if (key && key !== S.lastKey && rd.cellXY) { S.lastKey = key; const p = rd.cellXY(lm.to); if (p) S.ripples.push({ x: p[0], y: p[1] + cell * 0.32, t: 0, life: 0.9, col: (MJ.CONFIG.sides[(Sb.board[lm.to] || {}).s] || {}).aura || '#ffe7a8' }); }
    else if (!key) S.lastKey = '';
    g.save();
    // 그을음 자국
    S.decals = S.decals.filter(d => (d.t += dt) < d.life);
    S.decals.forEach(d => { const a = d.t < 0.15 ? d.t / 0.15 : Math.min(1, (d.life - d.t) / 1.5); g.globalAlpha = a * 0.85; if (MJ.GFX5 && MJ.GFX5.crack(g, d.x, d.y, d.s * 1.55, d.n, d.rot, a * 0.62, 0, '')) return;   /* v4.58 */ g.save(); g.translate(d.x, d.y); g.rotate(d.rot); g.scale(1, 0.62); g.drawImage(scorch(d.n), -d.s / 2, -d.s / 2, d.s, d.s); g.restore(); });
    g.globalCompositeOperation = 'lighter';
    // 선택한 기물: 발밑 룬 고리(천천히 회전) + 위로 솟는 빛기둥
    if (Sb && Sb.selected >= 0 && Sb.board[Sb.selected] && rd.cellXY) {
      const p = Sb.board[Sb.selected], [x, y] = rd.cellXY(Sb.selected), col = (MJ.CONFIG.sides[p.s] || {}).aura || '#ffe7a8', k = 0.5 + 0.5 * Math.sin(now / 260);
      g.globalAlpha = 0.55 + k * 0.25; g.save(); g.translate(x, y + cell * 0.36); g.scale(1, 0.4); g.rotate(now / 1600); const rs = cell * 1.25; g.drawImage(rune(col), -rs / 2, -rs / 2, rs, rs); g.restore();
      g.globalAlpha = 0.28 + k * 0.12; const pw = cell * 0.9, ph = cell * 2.2; g.drawImage(pillar(col), x - pw / 2, y + cell * 0.36 - ph, pw, ph);
    }
    // 착지 물결
    S.ripples = S.ripples.filter(r => (r.t += dt) < r.life);
    S.ripples.forEach(r => { const u = r.t / r.life; g.globalAlpha = (1 - u) * 0.6; g.strokeStyle = r.col; g.lineWidth = cell * 0.05 * (1 - u) + 1;
      for (let k = 0; k < 2; k++) { const uu = Math.max(0, u - k * 0.18); g.beginPath(); g.ellipse(r.x, r.y, cell * (0.3 + uu * 0.9), cell * (0.1 + uu * 0.3), 0, 0, 7); g.stroke(); } });
    // 충격파
    S.waves = S.waves.filter(w => (w.t += dt) < w.life);
    S.waves.forEach(w => { if (w.t < 0) return; const u = w.t / w.life, e = 1 - Math.pow(1 - u, 3); if (MJ.GFX5 && MJ.GFX5.ring(g, w.x, w.y, w.r0 + (w.r1 - w.r0) * e, u, w.col, 1, 0.55)) return; g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = w.col; g.lineWidth = w.w * (1 - u) + 1; g.beginPath(); g.arc(w.x, w.y, w.r0 + (w.r1 - w.r0) * e, 0, 7); g.stroke(); });
    // 불씨
    S.embers = S.embers.filter(e => (e.t += dt) < e.life);
    S.embers.forEach(e => { e.x += (e.vx + Math.sin(now / 200 + e.ph) * cell * 0.3) * dt; e.y += e.vy * dt; e.vy *= 0.985; const u = e.t / e.life; g.globalAlpha = (1 - u) * (0.6 + 0.4 * Math.sin(now / 60 + e.ph)); const s = e.s * (1 - u * 0.5); g.drawImage(glow(e.col), e.x - s, e.y - s, s * 2, s * 2); });
    if (S.sk.length) drawSk(g, S.sk, dt, now, cell);   // v4.26 스킨 타격
    // v4.27 빛나는 금 · 불똥 줄기 · 빛기둥
    S.hot = S.hot.filter(d => (d.t += dt) < d.life);
    S.hot.forEach(d => { const u = d.t / d.life; g.globalAlpha = (1 - u) * (0.75 + 0.25 * Math.sin(now / 90 + d.n)); if (MJ.GFX5 && MJ.GFX5.crack(g, d.x, d.y, d.s * 1.55, d.n, d.rot, 0, g.globalAlpha, '#ffa040')) return; g.save(); g.translate(d.x, d.y); g.rotate(d.rot); g.scale(1, 0.62); g.drawImage(hotCrack(d.n), -d.s / 2, -d.s / 2, d.s, d.s); g.restore(); });
    S.streaks = S.streaks.filter(p => (p.t += dt) < p.life);
    if (S.streaks.length) { g.lineCap = 'round'; S.streaks.forEach(p => { p.vy += cell * 6 * dt; p.vx *= 0.93; p.vy *= 0.93; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.t / p.life, k = 0.045;
      g.globalAlpha = 1 - u; g.strokeStyle = p.col; g.lineWidth = Math.max(1, cell * 0.035 * (1 - u)); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * k, p.y - p.vy * k); g.stroke(); }); }
    S.pills = S.pills.filter(p => (p.t += dt) < p.life);
    S.pills.forEach(p => { const u = p.t / p.life, a = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85, w = p.w * (1 - u * 0.6), h = cell * 6; g.globalAlpha = a * 0.42; g.drawImage(pillar(p.col), p.x - w / 2, p.y - h + cell * 0.3, w, h); g.globalAlpha = a * 0.2; g.drawImage(pillar('#ffffff'), p.x - w / 6, p.y - h + cell * 0.3, w / 3, h); });
    // 렌즈 플레어
    S.flares = S.flares.filter(f => (f.t += dt) < f.life);
    S.flares.forEach(f => { const u = f.t / f.life, a = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85; g.globalAlpha = a; const w = f.w * (0.6 + u * 0.6); g.drawImage(streak(f.col), f.x - w / 2, f.y - cell * 0.5, w, cell); const s = f.s * (1.5 + u * 0.7); g.drawImage((MJ.FxTex && MJ.FxTex.get('flare', f.col)) || star4(f.col), f.x - s / 2, f.y - s / 2, s, s); });
    // 판 분위기: 빛줄기 · 빛 먼지
    if (MJ.Store.get().settings.particles) {
      const ray = S.ray; ray.next -= dt;
      if (ray.t < 0 && ray.next <= 0) { ray.t = 0; ray.dir = R() < 0.5 ? 1 : -1; ray.col = R() < 0.5 ? '#fff4d0' : '#d0e8ff'; }
      if (ray.t >= 0) {
        ray.t += dt; const u = ray.t / 3.2;
        if (u >= 1) { ray.t = -1; ray.next = 10 + R() * 12; }
        else {
          const x = ray.dir > 0 ? -W * 0.3 + u * W * 1.6 : W * 1.3 - u * W * 1.6, wB = W * 0.22;
          g.globalAlpha = Math.sin(u * Math.PI) * 0.13; g.save(); g.translate(x, H / 2); g.rotate(0.35 * ray.dir);
          const gr = g.createLinearGradient(-wB / 2, 0, wB / 2, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, ray.col); gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr; g.fillRect(-wB / 2, -H, wB, H * 2); g.restore();
        }
      }
      const NM = lite() ? 8 : 16;
      while (S.motes.length < NM) S.motes.push({ x: R() * W, y: R() * H, vx: (R() - 0.5) * 6, vy: -3 - R() * 6, s: 1.5 + R() * 2.5, ph: R() * 6 });
      S.motes.forEach(m => { m.x += m.vx * dt; m.y += m.vy * dt; if (m.y < -10) { m.y = H + 10; m.x = R() * W; } if (m.x < -10) m.x = W + 10; if (m.x > W + 10) m.x = -10;
        g.globalAlpha = 0.25 + 0.25 * Math.sin(now / 700 + m.ph); const s = m.s * 3; g.drawImage(glow('#ffe7b0'), m.x - s, m.y - s, s * 2, s * 2); });
    }
    g.restore();
    // 파편 (일반 합성)
    S.debris = S.debris.filter(d => (d.t += dt) < d.life);
    if (S.debris.length) {
      g.save();
      S.debris.forEach(d => {
        d.vy += d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt;
        if (d.y > d.floor && d.vy > 0) { d.y = d.floor; d.vy *= -0.35; d.vx *= 0.6; d.vr *= 0.5; d.b++; }
        const u = d.t / d.life; g.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1;
        if (MJ.GFX5 && MJ.GFX5.bit(g, 'stone', d.x, d.y, d.s * 0.95, d.rot * 0.5, d.rot * 0.16, ['#d8b480', '#b4b4b4', '#fcd8a0'][d.n % 3])) return; g.save(); g.translate(d.x, d.y); g.rotate(d.rot); g.drawImage(chunk(d.n), -d.s, -d.s, d.s * 2, d.s * 2); g.restore();
      });
      g.restore();
    }
  }
  function busy(rd) { const S = states.get(rd); return !!S && (S.debris.length || S.embers.length || S.waves.length || S.flares.length || S.ripples.length || S.sk.length || S.streaks.length || S.hot.length || S.pills.length); }
  return { impact, under, busy, skinHit };
})();
