/* =========================================================
 * v4.43 스킨 전용 연출 2 — 용기사단(dragons) · 트럼프 카드 왕국(cards) · v4.46 핼러윈 몬스터즈(halloween) · v4.47 마법소녀 · v4.48 조선 설화 영웅전 · v4.49 태엽 인형 병정단
 *  themefx.js 의 부품 표(궤적·타격·장군·필살기·문양…)에 두 스킨용 부품을 붙이고, 그림이 큰 연출은 여기서 직접 그림
 *  모든 그림은 renderer '선·기물 아래' 층 → 판 선·기물을 가리지 않음
 *
 *  용기사단
 *   1 용마다 다른 원소: 화염·번개·용암·바람·얼음·수정·보랏빛 불 (궤적·숨결·폭발·착지)
 *   2 용의 그림자: 움직일 때 커다란 용 그림자가 판을 스쳐 지나감
 *   3 용의 숨결: 잡을 때 공격한 쪽에서 원소 숨결이 부채꼴로 뻗음
 *   4 용의 급습: 장군이면 거대한 용이 하늘에서 날아와 상대 궁에 숨결을 뿜고 지나감
 *   5 편대 비행: 이 진영이 세 번째 잡을 때마다 용 세 마리가 편대로 날아감
 *   6 피날레: 일곱 용이 판을 돌고 가운데에서 불기둥이 솟음
 *
 *  트럼프 카드 왕국
 *   1 카드 뽑기: 잡을 때마다 카드가 뒤집히며 한 장 들어와 손패가 펼쳐짐
 *   2 족보: 다섯 장이 모이면 족보(원 페어 ~ 로열 플러시)를 공개하고 세기만큼 화려하게 터짐
 *   3 카드 감옥: 장군이면 카드 여덟 장이 상대 궁을 돌며 조여 옴
 *   4 피날레: 로열 플러시 다섯 장이 한 장씩 뒤집히고 카드 비가 내림
 * ========================================================= */
MJ.SkinFX2 = (function () {
  const F = MJ.ThemeFX._fx, { S, P, burst, say, rnd, pk, HIT } = F, now = F.now;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3), io = u => { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
  const DC = F.P_COL.dragons, SUIT = ['♠', '♥', '♦', '♣'], SCOL = ['#1c2030', '#d81e3a', '#d81e3a', '#1c2030'], SLIT = ['#cfd8ff', '#ff6a84', '#ff7a5a', '#a8f0a0'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  let FX = [], hand = { cho: [], han: [] }, capN = { cho: 0, han: 0 }, hwN = { cho: 0, han: 0 }, mgN = { cho: 0, han: 0 }, jsN = { cho: 0, han: 0 }, cwN = { cho: 0, han: 0 }, spN = { cho: 0, han: 0 }, hbN = { cho: 0, han: 0 }, mtN = { cho: 0, han: 0 }, gen = 0;
  const later = (ms, fn) => { const g0 = gen; setTimeout(() => { if (g0 === gen) { try { fn(); } catch (e) { console.warn('skinfx2', e); } } }, ms); };
  const add = o => { FX.push(Object.assign({ t0: now(), dur: 2 }, o)); if (FX.length > 24) FX.shift(); };
  const K = () => MJ.SkinFX, xy = (rd, i) => rd.toXY(i);
  const midY = rd => (xy(rd, 36)[1] + xy(rd, 45)[1]) / 2;   // 판 가운데 줄과 줄 사이

  /* ---------- 그림 도우미 ---------- */
  const shCache = {};
  function dragon(g, side, t, an, u, x, y, h, flip, a, rot) {   // 용 시트 한 칸 (h: 칸 높이, u: 0~1 또는 초당 프레임용 실수)
    const sk = MJ.Registry.get('skin', 'dragons'), sp = sk && MJ.spriteFor(sk.sprite, side, t), im = sp && MJ.Assets.img(sp.sheet); if (!im) return false;
    const A = sp.anims[an] || sp.anims.move, f = ((Math.floor(u) % A.n) + A.n) % A.n, w = h * sp.frameW / sp.frameH;
    g.save(); g.globalAlpha = clamp(a, 0, 1); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1);
    if (an === 'batk') {   // 크게 그릴 때 숨결이 칸 끝에서 잘린 티가 나지 않게 앞쪽 끝을 부드럽게 지움 (v4.45.2 칸마다 한 번만 만들어 둠)
      const key = 'b|' + sp.sheet + '|' + f; let c = shCache[key];
      if (!c) {
        c = shCache[key] = document.createElement('canvas'); c.width = sp.fw; c.height = sp.fh;
        const q = c.getContext('2d'); q.drawImage(im, f * sp.fw, A.row * sp.fh, sp.fw, sp.fh, 0, 0, sp.fw, sp.fh);
        const gr = q.createLinearGradient(sp.fw * 0.74, 0, sp.fw * 0.94, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = gr; q.fillRect(0, 0, c.width, c.height);
      }
      g.drawImage(c, -w / 2, -h * 0.58, w, h);
    } else MJ.PieceArt.blit(g, im, sp, A.row, f, -w / 2, -h * 0.58, w, h);
    g.restore(); return true;
  }
  function shadowImg() {   // 날개 편 용 그림자 (코드로 그림, 위에서 본 모습)
    if (shCache.d) return shCache.d;
    const c = document.createElement('canvas'); c.width = 260; c.height = 200; const g = c.getContext('2d'); g.translate(130, 100); g.fillStyle = '#0a0612'; if ('filter' in g) g.filter = 'blur(3px)';
    g.beginPath(); g.ellipse(0, 0, 62, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(74, 0, 18, 8, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-55, -5); g.quadraticCurveTo(-100, -3, -124, 8); g.quadraticCurveTo(-98, 6, -55, 6); g.fill();
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(34, 0); g.quadraticCurveTo(30, s * 60, 2, s * 92); g.quadraticCurveTo(-2, s * 62, -22, s * 70); g.quadraticCurveTo(-18, s * 44, -42, s * 46); g.quadraticCurveTo(-26, s * 20, -34, 0); g.closePath(); g.fill(); });
    return (shCache.d = c);
  }
  const cards = {};
  function cardImg(r, s) {   // r=0 → 뒷면
    const key = r + ':' + s; if (cards[key]) return cards[key];
    const c = document.createElement('canvas'); c.width = 100; c.height = 140; const g = c.getContext('2d');
    const rr = (x, y, w, h, q) => { g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath(); };
    const gr = g.createLinearGradient(0, 0, 100, 140);
    if (!r) {
      gr.addColorStop(0, '#9a1a2c'); gr.addColorStop(1, '#4a0a1a'); rr(2, 2, 96, 136, 11); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffd86a'; g.stroke(); g.save(); rr(10, 10, 80, 120, 6); g.lineWidth = 2; g.stroke(); g.clip();
      g.globalAlpha = 0.55; g.lineWidth = 1.5; for (let i = -14; i < 24; i++) { g.beginPath(); g.moveTo(i * 12, 0); g.lineTo(i * 12 + 140, 140); g.moveTo(i * 12, 0); g.lineTo(i * 12 - 140, 140); g.stroke(); } g.restore();
      g.fillStyle = '#ffd86a'; g.beginPath(); g.arc(50, 70, 17, 0, 7); g.fill(); g.fillStyle = '#7a1424'; g.font = '900 24px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♛', 50, 71);
    } else {
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#f2e4c6'); rr(2, 2, 96, 136, 11); g.fillStyle = gr; g.fill(); g.lineWidth = 3; g.strokeStyle = '#c99a3a'; g.stroke();
      g.fillStyle = SCOL[s]; g.textAlign = 'center'; g.textBaseline = 'middle';
      const corner = () => { g.font = '900 30px Georgia, serif'; g.fillText(RK[r], 20, 23); g.font = '24px serif'; g.fillText(SUIT[s] + '\uFE0E', 20, 48); };
      corner(); g.save(); g.translate(100, 140); g.rotate(Math.PI); corner(); g.restore();
      g.font = (r > 10 ? '900 50px Georgia, serif' : '62px serif'); g.fillText(r > 10 ? { 11: 'J', 12: 'Q', 13: 'K' }[r] : SUIT[s] + '\uFE0E', 50, 72);
      if (r > 10) { g.font = '20px serif'; g.fillText(r === 13 ? '♚' : r === 12 ? '♛' : '♞', 50, 38); g.fillText(SUIT[s] + '\uFE0E', 50, 106); }
    }
    return (cards[key] = c);
  }
  function card(g, r, s, x, y, h, rot, sx, a) {
    if (a <= 0) return; const im = cardImg(r, s), w = h * 100 / 140;
    g.save(); g.globalAlpha = clamp(a, 0, 1); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx == null ? 1 : Math.abs(sx) < 0.04 ? 0.04 : Math.abs(sx), 1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }
  const suitP = (x, y, cell, o) => { const s = Math.floor(rnd(0, 4)); return P(Object.assign({ x, y, shape: 'text', txt: SUIT[s] + '\uFE0E', col: SLIT[s], size: cell * 0.08, add: false, rot: rnd(-0.5, 0.5), vr: rnd(-2, 2), life: 1.2 }, o || {})); };

  /* ---------- 부품 붙이기: 용기사단 ---------- */
  const ringS = (x, y, c, cell, r1, o) => S(Object.assign({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * r1, col: c, dur: 0.8, sq: 0.55 }, o || {}));
  const breath = (x, y, c, cell, k, o) => {   // 공격한 쪽에서 뻗는 숨결
    const an = Math.atan2(y - k.fy, x - k.fx), bx = x - Math.cos(an) * cell * 1.5, by = y - Math.sin(an) * cell * 1.5;
    for (let i = 0; i < 5; i++) later(i * 60, () => { for (let q = 0; q < 6; q++) { const a = an + rnd(-0.34, 0.34), v = rnd(220, 420); P(Object.assign({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.2, shape: 'flame', col: c, size: cell * rnd(0.1, 0.17), grow: 1.1, life: rnd(0.5, 0.85) }, o ? o(a) : {})); } });
  };
  Object.assign(F.TRAIL, {
    magma: (x, y, c, cell, k) => { P({ x: x + rnd(-5, 5), y: y + cell * 0.15, vy: -rnd(15, 45), shape: 'flame', col: '#ff5a1a', size: cell * 0.15, life: 0.8, wob: 3 }); if (k % 3 === 0) P({ x, y: y + cell * 0.2, vx: rnd(-60, 60), vy: -rnd(60, 130), ay: 480, shape: 'dot', col: '#ffb04a', size: cell * 0.035, life: 0.7 }); },
    gale: (x, y, c, cell, k) => { P({ x, y: y + rnd(-0.3, 0.3) * cell, vx: rnd(-40, 40), shape: 'spark', col: '#e8fff8', size: cell * 0.07, life: 0.4 }); if (k % 4 === 0) P({ x, y, shape: 'crescent', col: c, size: cell * 0.16, rot: rnd(0, 7), vr: 9, grow: 0.8, life: 0.55 }); },
    crystal: (x, y, c, cell) => { P({ x, y, shape: 'glow', col: c, size: cell * 0.12, life: 0.6 }); if (Math.random() < 0.6) P({ x: x + rnd(-6, 6), y, vx: rnd(-40, 40), vy: -rnd(10, 60), ay: 90, shape: 'diamond', col: pk([c, '#ffffff', '#c8fff0']), size: cell * 0.06, vr: 3, life: 0.9, add: false }); },
    cardTrail: (x, y, c, cell, k) => { if (k % 3 === 0) P({ x, y: y + cell * 0.1, vx: rnd(-15, 15), vy: rnd(-25, 5), shape: 'paper', col: pk(['#fffaf0', '#fffaf0', '#a81e34']), size: cell * 0.075, rot: rnd(0, 7), vr: rnd(-4, 4), life: 1.1, add: false }); if (k % 4 === 1) suitP(x, y, cell, { vy: -rnd(15, 40), size: cell * 0.07, life: 0.9 }); },
  });
  Object.assign(HIT, {
    fireBreath(x, y, c, cell, k) { breath(x, y, c, cell, k); later(220, () => { S({ type: 'flash', x, y, col: '#fff0b0', dur: 0.6, r: 2 }); ringS(x, y, c, cell, 1.9); burst(x, y, 18, { p: { shape: 'flame', col: c, size: cell * 0.12, drag: 2 }, v0: 90, v1: 240, l0: 0.6, l1: 1 }); }); },
    stormBreath(x, y, c, cell, k) { breath(x, y, c, cell, k, () => ({ shape: 'spark', size: cell * 0.08, life: 0.4 })); HIT.lightningChain(x, y, c, cell, k); for (let i = 0; i < 3; i++) S({ type: 'bolt', x: x + rnd(-0.3, 0.3) * cell, y, y0: y - cell * 3, dx: rnd(-1, 1) * cell, col: c, seed: Math.floor(rnd(1, 999)), dur: 0.7, w: 0.08, t0: now() + i * 0.14 }); },
    magmaBurst(x, y, c, cell, k) { S({ type: 'cracks', x, y, col: '#ff7a2a', dur: 1.5 }); S({ type: 'flash', x, y, col: '#ff9a3a', dur: 0.7, r: 2.2 }); burst(x, y, 24, { p: { shape: 'dot', size: cell * 0.06, ay: 620 }, f: () => ({ col: pk(['#ffb04a', '#ff5a1a', '#ffe08a']) }), v0: 180, v1: 420, an0: -Math.PI / 2, spread: 1.1, l0: 0.9, l1: 1.4 }); for (let i = 0; i < 7; i++) P({ x: x + rnd(-0.5, 0.5) * cell, y, vy: -rnd(30, 70), shape: 'smoke', col: '#2a1a14', size: cell * 0.2, grow: 1.5, life: 1.5, add: false, a: 0.5 }); },
    galeBurst(x, y, c, cell) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; P({ x: x + Math.cos(a) * cell * 0.3, y: y + Math.sin(a) * cell * 0.3, vx: -Math.sin(a) * 200 + Math.cos(a) * 90, vy: Math.cos(a) * 200 + Math.sin(a) * 90, drag: 1.4, shape: 'crescent', col: pk([c, '#ffffff']), size: cell * 0.17, rot: a, vr: 7, grow: 0.8, life: rnd(0.7, 1) }); } S({ type: 'slash', x, y, ang: -0.5, col: '#ffffff', dur: 0.6, len: 2.4, w: 0.08, curve: true }); S({ type: 'slash', x, y, ang: 2.4, col: c, dur: 0.7, len: 2.4, w: 0.08, curve: true }); },
    iceSpike(x, y, c, cell) { S({ type: 'flash', x, y, col: c, dur: 0.7, r: 1.8 }); S({ type: 'cracks', x, y, col: '#e0f8ff', dur: 1.2 }); burst(x, y, 20, { p: { shape: 'shard', size: cell * 0.12, ay: 320, drag: 1, add: false, vr: 4 }, f: () => ({ col: pk(['#e8fbff', '#9fe8ff', '#5ac8f0']) }), v0: 130, v1: 320, l0: 0.9, l1: 1.4 }); for (let i = 0; i < 8; i++) P({ x: x + rnd(-0.7, 0.7) * cell, y: y + rnd(-0.4, 0.4) * cell, vy: rnd(5, 20), shape: 'star', col: '#ffffff', size: cell * 0.05, life: 1.4, fadeIn: 0.3 }); },
    crystalNova(x, y, c, cell) { S({ type: 'rays', x, y, col: c, dur: 1.2, R: 2.8, a: 0.5 }); ['#ff9ac0', '#ffe08a', '#a0ffd0', '#9ac8ff', '#d8b8ff'].forEach((q, i) => ringS(x, y, q, cell, 1.4 + i * 0.25, { t0: now() + i * 0.07 })); burst(x, y, 18, { p: { shape: 'diamond', size: cell * 0.1, ay: 260, add: false, vr: 5 }, f: () => ({ col: pk(['#ffffff', c, '#c8fff0', '#ffd0ec']) }), v0: 130, v1: 300, l0: 0.9, l1: 1.4 }); },
    violetFire(x, y, c, cell, k) { breath(x, y, c, cell, k, () => ({ shape: 'glow', size: cell * 0.11 })); later(180, () => { S({ type: 'flash', x, y, col: c, dur: 0.6, r: 1.7 }); burst(x, y, 16, { p: { shape: 'star', size: cell * 0.07, drag: 1.5, vr: 4 }, f: () => ({ col: pk([c, '#ff9aff', '#ffffff']) }), v0: 100, v1: 240, l0: 0.7, l1: 1.1 }); }); },
    cardBurst(x, y, c, cell) { S({ type: 'flash', x, y, col: c, dur: 0.6, r: 1.7 }); ringS(x, y, c, cell, 1.8); add({ type: 'fan', x, y, dur: 1.3, c }); for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), v = rnd(90, 240); suitP(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.6, size: cell * rnd(0.08, 0.13), life: rnd(0.8, 1.3) }); } },
    kingCard(x, y, c, cell, k) { S({ type: 'rays', x, y, col: c, dur: 1.2, R: 2.8, a: 0.45 }); HIT.cardBurst(x, y, c, cell, k); HIT.coinBurst(x, y, c, cell, k); },
    cardSlash(x, y, c, cell, k) { [-0.6, 0.6].forEach((a, i) => S({ type: 'slash', x, y, ang: a, col: i ? '#ffffff' : c, dur: 0.6, len: 2.6, w: 0.12, t0: now() + i * 0.12 })); later(140, () => HIT.cardBurst(x, y, c, cell, k)); },
  });
  Object.assign(F.CHK, {
    dragonDive(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#0a0410', a: 0.32, dur: 2.2 }); add({ type: 'dive', x, y, dur: 2.6, side: mover, dir: x > (B.x0 + B.x1) / 2 ? 1 : -1 }); later(1050, () => { breathDown(x, y, cell); try { rd.shake(12); } catch (e) {} }); },
    cardCage(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#14040a', a: 0.28, dur: 2 }); add({ type: 'cage', x, y, dur: 2.4 }); later(1500, () => { S({ type: 'flash', x, y, col: '#ffe9a0', dur: 0.6, r: 2.2 }); ringS(x, y, '#ffd86a', cell, 2.2); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; suitP(x, y, cell, { vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, drag: 1.5, size: cell * 0.11 }); } try { rd.shake(8); } catch (e) {} }); },
  });
  function breathDown(x, y, cell) {
    for (let i = 0; i < 6; i++) later(i * 60, () => { for (let q = 0; q < 5; q++) P({ x: x + rnd(-0.4, 0.4) * cell, y: y - cell * 1.1, vx: rnd(-60, 60), vy: rnd(120, 300), drag: 1.6, shape: 'flame', col: pk(['#ffb43a', '#ff5a1a']), size: cell * rnd(0.1, 0.18), grow: 1, life: rnd(0.5, 0.8) }); });
    later(200, () => { S({ type: 'flash', x, y, col: '#ffd07a', dur: 0.8, r: 2.4 }); S({ type: 'cracks', x, y, col: '#ff8a3a', dur: 1.2 }); for (let i = 0; i < 3; i++) ringS(x, y, i % 2 ? '#fff0b0' : '#ff8a3a', cell, 1.8 + i * 0.6, { t0: now() + i * 0.12 }); });
  }
  Object.assign(F.ULT, {
    dragonUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#0a0410', a: 0.4, dur: 2 }); S({ type: 'rays', x, y, col: c, dur: 1.8, R: 4.5, a: 0.42 }); add({ type: 'flight', dur: 2.6, side: k.side || 'cho', cols: 1, n: 3, ty: y }); ['#ffb43a', '#4ac8ff', '#ff5a1a', '#9fe8ff', '#b45aff'].forEach((q, i) => later(300 + i * 130, () => { const a = i / 5 * TAU - 1.57, px = x + Math.cos(a) * cell * 1.2, py = y + Math.sin(a) * cell * 1.2; S({ type: 'beam', x: px, y: py, col: q, dur: 0.8, w: 0.28 }); S({ type: 'flash', x: px, y: py, col: q, dur: 0.5, r: 1.2 }); })); later(1000, () => { S({ type: 'beam', x, y, col: '#fff2c0', dur: 0.9, w: 0.7 }); HIT.magmaBurst(x, y, c, cell); }); },
    cardUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#14040a', a: 0.4, dur: 1.9 }); add({ type: 'storm', x, y, dur: 2 }); S({ type: 'rays', x, y, col: c, dur: 1.8, R: 4.2, a: 0.4 }); later(1050, () => { S({ type: 'flash', x, y, col: '#fff0b0', dur: 0.7, r: 2.6 }); for (let i = 0; i < 20; i++) { const a = rnd(0, TAU), v = rnd(160, 380); suitP(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.3, size: cell * rnd(0.1, 0.17), life: rnd(1, 1.5) }); } }); },
  });
  Object.assign(F.AMBS, {
    dragonair: (r, c, cell) => Math.random() < 0.2 ? { x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vx: rnd(5, 14), shape: 'smoke', col: '#ffe8d0', size: cell * rnd(0.25, 0.4), grow: 0.6, life: rnd(4, 6), add: false, a: 0.13 } : { x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(16, 40), shape: 'glow', col: pk(Object.values(DC)), size: cell * rnd(0.03, 0.06), life: rnd(3, 5), a: 0.7, wob: 12, wf: 1.3 },
    cardair: (r, c, cell) => { const s = Math.floor(rnd(0, 4)), o = { x: rnd(r.x0, r.x1), y: r.y0, vy: rnd(12, 24), rot: rnd(-0.6, 0.6), vr: rnd(-0.8, 0.8), life: rnd(5, 8), add: false, wob: 12, wf: 1 }; return Math.random() < 0.35 ? Object.assign(o, { shape: 'paper', col: pk(['#fffaf0', '#a81e34']), size: cell * 0.06, a: 0.6 }) : Object.assign(o, { shape: 'text', txt: SUIT[s] + '\uFE0E', col: SLIT[s], size: cell * rnd(0.05, 0.08), a: 0.6 }); },
  });
  Object.assign(F.SIG, {
    dragonring(g, R, t, c) {   // 일곱 원소 구슬이 박힌 용의 마법진
      g.strokeStyle = c; g.lineWidth = R * 0.028; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.lineWidth = R * 0.016; g.beginPath(); g.arc(0, 0, R * 0.8, 0, 7); g.stroke(); g.rotate(t * 0.18);
      g.beginPath(); for (let i = 0; i <= 7; i++) { const a = (i * 3 % 7) / 7 * TAU; i ? g.lineTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8) : g.moveTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8); } g.stroke();
      Object.values(DC).forEach((q, i) => { const a = i / 7 * TAU; g.fillStyle = q; g.beginPath(); g.arc(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, R * 0.065, 0, 7); g.fill(); });
    },
    suitring(g, R, t, c) {
      g.strokeStyle = c; g.lineWidth = R * 0.028; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.lineWidth = R * 0.014; g.beginPath(); g.arc(0, 0, R * 0.7, 0, 7); g.stroke(); g.rotate(t * 0.15); g.font = `${Math.round(R * 0.26)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU); g.fillStyle = SLIT[i % 4]; g.fillText(SUIT[i % 4] + '\uFE0E', 0, -R * 0.85); g.restore(); } g.rotate(-t * 0.35); g.strokeRect(-R * 0.4, -R * 0.4, R * 0.8, R * 0.8); g.rotate(Math.PI / 4); g.strokeRect(-R * 0.4, -R * 0.4, R * 0.8, R * 0.8);
    },
  });
  Object.assign(F.PAD, {
    dragonEye(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.08; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.fillStyle = c; for (let i = 0; i < 9; i++) { g.save(); g.rotate(i / 9 * TAU); g.beginPath(); g.moveTo(R * 0.9, -R * 0.14); g.quadraticCurveTo(R * 1.12, -R * 0.04, R * 1.2, R * 0.1); g.lineTo(R * 0.9, R * 0.12); g.closePath(); g.fill(); g.restore(); } g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R * 0.68, 0, 7); g.stroke(); },
    suitPad(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.06; g.beginPath(); g.arc(0, 0, R * 0.92, 0, 7); g.stroke(); g.font = `${Math.round(R * 0.42)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i / 4 * TAU + Math.PI / 4); g.fillStyle = i % 2 ? '#ff5a6a' : '#ffffff'; g.fillText(SUIT[i] + '\uFE0E', 0, -R * 0.9); g.restore(); } },
  });
  Object.assign(F.IDLE, {
    breath: (x, y, c, cell) => { for (let i = 0; i < 3; i++) P({ x: x + rnd(4, 12), y: y - cell * 0.05, vx: rnd(15, 40), vy: -rnd(10, 30), shape: 'flame', col: c, size: cell * 0.055, grow: 0.8, life: rnd(0.6, 0.9) }); },
    suits: (x, y, c, cell) => { for (let i = 0; i < 2; i++) suitP(x + rnd(-12, 12), y, cell, { vy: -rnd(18, 36), size: cell * 0.06, life: 1.3, wob: 5 }); },
  });
  Object.assign(F.DEP, {
    wingGust: (x, y, c, cell, an) => { add({ type: 'shadow', x, y, an, dur: 1.4 }); for (let i = 0; i < 8; i++) { const a = an + Math.PI + rnd(-0.9, 0.9); P({ x, y: y + cell * 0.2, vx: Math.cos(a) * rnd(60, 160), vy: Math.sin(a) * rnd(40, 110), drag: 2, shape: 'smoke', col: '#f0e4d0', size: cell * 0.13, grow: 1.5, life: 0.9, add: false, a: 0.45 }); } S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 1.1, col: c, dur: 0.5, sq: 0.4 }); },
    cardLeave: (x, y, c, cell) => { for (let i = 0; i < 7; i++) P({ x, y, vx: rnd(-90, 90), vy: -rnd(40, 130), ay: 160, drag: 1, shape: 'paper', col: pk(['#fffaf0', '#fffaf0', '#a81e34']), size: cell * 0.08, rot: rnd(0, 7), vr: rnd(-5, 5), life: 1.2, add: false }); suitP(x, y, cell, { vy: -50, size: cell * 0.12 }); },
  });
  Object.assign(F.LAND, {
    dragonLand: (x, y, c, cell) => { for (let i = 0; i < 2; i++) S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * (1 + i * 0.4), col: i ? '#ffffff' : c, dur: 0.6, sq: 0.4, t0: now() + i * 0.08 }); burst(x, y + cell * 0.2, 10, { p: { shape: 'glow', col: c, size: cell * 0.06, drag: 2 }, v0: 60, v1: 150, l0: 0.5, l1: 0.8 }); for (let i = 0; i < 5; i++) P({ x: x + rnd(-0.4, 0.4) * cell, y: y + cell * 0.3, vx: rnd(-50, 50), vy: -rnd(5, 20), shape: 'smoke', col: '#c8b090', size: cell * 0.14, grow: 1.3, life: 0.9, add: false, a: 0.5 }); },
    cardLand: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.95, col: c, dur: 0.5, sq: 0.4 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; suitP(x, y, cell, { txt: SUIT[i] + '\uFE0E', col: SLIT[i], vx: Math.cos(a) * 80, vy: Math.sin(a) * 60, drag: 2, size: cell * 0.09, life: 0.9, rot: 0, vr: 0 }); } },
  });
  Object.assign(F.DIE, {
    dragonAsh: (x, y, c, cell) => { for (let i = 0; i < 16; i++) P({ x: x + rnd(-0.4, 0.4) * cell, y: y + rnd(-0.3, 0.3) * cell, vy: -rnd(25, 80), vx: rnd(-15, 25), shape: i % 3 ? 'glow' : 'smoke', col: i % 3 ? c : '#3a2a30', size: cell * rnd(0.05, 0.12), life: rnd(0.9, 1.6), add: !!(i % 3), a: i % 3 ? 1 : 0.4, wob: 6 }); add({ type: 'soul', x, y, c, dur: 1.5 }); },
    cardScatter: (x, y, c, cell) => { for (let i = 0; i < 14; i++) P({ x, y, vx: rnd(-130, 130), vy: -rnd(60, 220), ay: 260, drag: 1.2, shape: 'paper', col: pk(['#fffaf0', '#fffaf0', '#a81e34']), size: cell * 0.09, rot: rnd(0, 7), vr: rnd(-7, 7), life: rnd(1.1, 1.7), add: false, wob: 5 }); },
  });
  F.GFX.cardFan = (x, y, c, cell) => add({ type: 'wall', x, y, dur: 1.6 });

  /* ---------- 부품 붙이기: 핼러윈 몬스터즈 (v4.46) ---------- */
  const HC = { K: '#ff3a4a', R: '#b8ff6a', C: '#b46aff', H: '#ff8a1a', E: '#ffe0a0', A: '#d8e4ff', P: '#ffa030' };
  let batC = null;
  function batImg() {   // 박쥐 한 마리 (코드로 그림, 한 번만)
    if (batC) return batC;
    const c = document.createElement('canvas'); c.width = 112; c.height = 60; const g = c.getContext('2d'); g.translate(56, 30); g.fillStyle = '#140a1c'; g.shadowColor = 'rgba(255,140,60,.95)'; g.shadowBlur = 7;   // 어두운 판에서도 보이게 주황 테두리 빛 (한 번만 그림)
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(s * 18, -20, s * 46, -12); g.quadraticCurveTo(s * 38, -4, s * 40, 6); g.quadraticCurveTo(s * 30, 0, s * 26, 8); g.quadraticCurveTo(s * 18, 2, s * 12, 10); g.quadraticCurveTo(s * 6, 4, 0, 8); g.closePath(); g.fill(); });
    g.beginPath(); g.ellipse(0, 2, 7, 10, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-6, -6); g.lineTo(-4, -14); g.lineTo(-1, -7); g.moveTo(6, -6); g.lineTo(4, -14); g.lineTo(1, -7); g.fill();
    g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(-2.6, 0, 1.6, 0, 7); g.arc(2.6, 0, 1.6, 0, 7); g.fill();
    return (batC = c);
  }
  function bat(g, x, y, w, flap, rot, a) {   // flap: 날갯짓 위상
    if (a <= 0) return; const im = batImg(); g.save(); g.globalAlpha = clamp(a, 0, 1); g.translate(x, y); if (rot) g.rotate(rot); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(flap))); g.drawImage(im, -w * 0.58, -w * 0.31, w * 1.17, w * 0.62); g.restore();
  }
  const batSwarm = (x, y, cell, n, o) => add(Object.assign({ type: 'bats', x, y, n: MJ.LITE ? Math.ceil(n * 0.6) : n, dur: 1.8, seed: Math.floor(rnd(1, 999)) }, o || {}));
  const candy = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'emoji', txt: pk(['🍬', '🍭', '🎃', '🍫']), size: cell * 0.1, rot: rnd(-0.5, 0.5), vr: rnd(-3, 3), add: false, life: 1.2 }, o || {}));
  const ghostP = (x, y, cell, o) => P(Object.assign({ x, y, vy: -rnd(20, 45), shape: 'emoji', txt: '👻', size: cell * 0.1, add: false, a: 0.8, wob: 8, wf: 2, life: 1.6 }, o || {}));
  Object.assign(F.TRAIL, {
    batTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'smoke', col: '#3a0a1a', size: cell * 0.16, grow: 0.8, life: 0.7, a: 0.35 }); if (k % 5 === 0) P({ x, y: y - cell * 0.2, vx: rnd(-50, 50), vy: -rnd(30, 70), shape: 'emoji', txt: '🦇', size: cell * 0.08, add: false, life: 0.9 }); if (k % 2) P({ x, y, shape: 'glow', col: c, size: cell * 0.05, life: 0.5 }); },
    witchSpark: (x, y, c, cell, k) => { P({ x, y, shape: 'star', col: pk([c, '#ff9aff', '#ffffff']), size: cell * 0.05, vr: 4, vy: rnd(-20, 20), life: 0.7 }); if (k % 3 === 0) P({ x, y, shape: 'glow', col: '#8a3aff', size: cell * 0.1, life: 0.6 }); },
    hellfire: (x, y, c, cell) => { P({ x: x + rnd(-6, 6), y: y + cell * 0.1, vy: -rnd(30, 70), shape: 'flame', col: '#ff6a1a', size: cell * 0.12, grow: 0.6, life: 0.6 }); P({ x, y: y + cell * 0.25, shape: 'smoke', col: '#1a0a0a', size: cell * 0.12, grow: 1, life: 0.8, a: 0.3 }); },
    sandTrail: (x, y, c, cell, k) => { P({ x: x + rnd(-6, 6), y: y + cell * 0.2, vx: rnd(-20, 20), vy: -rnd(5, 20), shape: 'dot', col: pk(['#e8c890', '#c8a060']), size: cell * 0.025, ay: 40, life: 0.8, add: false }); if (k % 4 === 0) P({ x, y, shape: 'crescent', col: '#fff0c8', size: cell * 0.14, rot: rnd(0, 7), vr: 6, life: 0.5 }); },
    moonDust: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: '#d8e4ff', size: cell * 0.06, life: 0.6 }); if (k % 3 === 0) TRAIL_DUST(x, y, c, cell); },
    candyTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: c, size: cell * 0.06, life: 0.5 }); if (k % 4 === 0) candy(x, y, cell, { vy: -rnd(20, 50), ay: 120, size: cell * 0.07, life: 0.9 }); },
  });
  const TRAIL_DUST = (x, y, c, cell) => F.TRAIL.dust ? F.TRAIL.dust(x, y, c, cell) : null;
  Object.assign(HIT, {
    bloodMoon(x, y, c, cell, k) { S({ type: 'flash', x, y, col: '#ff3a4a', dur: 0.7, r: 2 }); [-0.7, 0.7].forEach((a, i) => S({ type: 'slash', x, y, ang: a, col: i ? '#ffffff' : '#ff3a4a', dur: 0.6, len: 2.4, w: 0.1, t0: now() + i * 0.1 })); batSwarm(x, y, cell, 10); burst(x, y, 16, { p: { shape: 'drop', size: cell * 0.05, ay: 400, add: false }, f: () => ({ col: pk(['#c0102a', '#ff3a4a']) }), v0: 120, v1: 260, l0: 0.7, l1: 1.1 }); },
    potionBurst(x, y, c, cell) { S({ type: 'flash', x, y, col: c, dur: 0.6, r: 1.8 }); ringS(x, y, '#8a3aff', cell, 1.7); for (let i = 0; i < 10; i++) P({ x: x + rnd(-0.3, 0.3) * cell, y, vy: -rnd(30, 90), shape: 'bubble', col: pk(['#d8a0ff', '#a0ffb0']), size: cell * rnd(0.04, 0.09), wob: 6, life: rnd(0.8, 1.3), add: false }); burst(x, y, 14, { p: { shape: 'star', size: cell * 0.07, vr: 5, drag: 1.5 }, f: () => ({ col: pk([c, '#ff9aff', '#a0ffb0']) }), v0: 90, v1: 220, l0: 0.7, l1: 1.1 }); for (let i = 0; i < 5; i++) P({ x, y, shape: 'smoke', col: '#6a2a9a', size: cell * 0.2, vx: rnd(-40, 40), vy: -rnd(10, 40), grow: 1.4, life: 1.2, a: 0.35, add: false }); },
    hellSlash(x, y, c, cell) { [-0.5, 0.4].forEach((a, i) => S({ type: 'slash', x, y, ang: a, col: i ? '#ffd07a' : '#ff6a1a', dur: 0.6, len: 2.8, w: 0.13, t0: now() + i * 0.12 })); later(150, () => { S({ type: 'flash', x, y, col: '#ff8a1a', dur: 0.6, r: 1.9 }); burst(x, y, 18, { p: { shape: 'flame', col: '#ff6a1a', size: cell * 0.12, drag: 2 }, v0: 80, v1: 220, l0: 0.6, l1: 1 }); }); },
    bandageWrap(x, y, c, cell) { for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 1.3, r1: cell * 0.25, col: i % 2 ? '#fff0c8' : '#e0c890', dur: 0.7, sq: 0.45, t0: now() + i * 0.12 }); later(380, () => { S({ type: 'flash', x, y, col: '#ffe0a0', dur: 0.6, r: 1.6 }); burst(x, y, 16, { p: { shape: 'paper', size: cell * 0.07, ay: 160, add: false, vr: 6 }, f: () => ({ col: pk(['#fff4d8', '#e0c890']) }), v0: 100, v1: 230, l0: 0.8, l1: 1.2 }); }); },
    pumpkinPop(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffa030', dur: 0.6, r: 1.8 }); ringS(x, y, '#ff8a1a', cell, 1.6); for (let i = 0; i < 9; i++) { const a = rnd(0, TAU), v = rnd(110, 250); candy(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, ay: 380, drag: 0.8, life: rnd(0.9, 1.3) }); } burst(x, y, 12, { p: { shape: 'glow', col: '#ffc040', size: cell * 0.06, drag: 2 }, v0: 80, v1: 200, l0: 0.5, l1: 0.8 }); },
  });
  Object.assign(F.CHK, {
    batCage(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#0a0410', a: 0.34, dur: 2.2 }); add({ type: 'moon', x: (B.x0 + B.x1) / 2, y: B.y0 + cell * 0.9, dur: 2.6 }); batSwarm(x, y, cell, 16, { dur: 2.2, ring: true }); later(1300, () => { S({ type: 'flash', x, y, col: '#ff3a4a', dur: 0.6, r: 2.1 }); ringS(x, y, '#ff3a4a', cell, 2.2); try { rd.shake(7); } catch (e) {} }); },
  });
  Object.assign(F.ULT, {
    hallowUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#0a0410', a: 0.4, dur: 2 }); add({ type: 'moon', x, y: y - cell * 2.2, dur: 2.4, big: true }); batSwarm(x, y, cell, 18, { dur: 2.2 }); for (let i = 0; i < 6; i++) later(250 + i * 140, () => ghostP(x + rnd(-1.4, 1.4) * cell, y + rnd(-0.5, 0.8) * cell, cell, { size: cell * 0.16 })); later(1100, () => { S({ type: 'flash', x, y, col: '#ffb040', dur: 0.7, r: 2.6 }); for (let i = 0; i < 3; i++) ringS(x, y, i % 2 ? '#b46aff' : '#ff8a1a', cell, 1.8 + i * 0.6, { t0: now() + i * 0.12 }); for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(140, 320); candy(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, ay: 400, life: 1.3 }); } }); },
  });
  F.FIN.hallowfin = k => { add({ type: 'moon', x: k.cx, y: k.B.y0 + k.cell * 1.4, dur: 6, big: true }); for (let i = 0; i < 4; i++) later(i * 1100, () => batSwarm(k.cx, k.cy, k.cell, 14, { dur: 2.6, fly: true })); k.fw(['#ff8a1a', '#b46aff', '#ffe0a0'], 7); k.rain('emoji', ['#fff'], 36, () => ({ txt: pk(['🎃', '🍬', '🍭', '👻', '🦇']), add: false })); };
  Object.assign(F.AMBS, {
    hauntair: (r, c, cell) => { const q = Math.random(); return q < 0.25 ? { x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vx: rnd(4, 12), shape: 'smoke', col: '#c8b8e8', size: cell * rnd(0.3, 0.5), grow: 0.6, life: rnd(4, 6), add: false, a: 0.1 } : q < 0.33 ? { x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(8, 18), shape: 'emoji', txt: '👻', size: cell * 0.07, life: rnd(4, 6), add: false, a: 0.35, wob: 14, wf: 1 } : { x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(14, 32), shape: 'glow', col: pk(['#ff8a1a', '#b46aff', '#9fff6a']), size: cell * rnd(0.03, 0.05), life: rnd(3, 5), a: 0.7, wob: 12, wf: 1.3 }; },
  });
  Object.assign(F.SIG, {
    moonsigil(g, R, t, c) {   // 초승달 + 오각별 + 박쥐 날개 고리
      g.strokeStyle = c; g.lineWidth = R * 0.028; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.lineWidth = R * 0.016; g.beginPath(); g.arc(0, 0, R * 0.78, 0, 7); g.stroke(); g.rotate(t * 0.12);
      g.beginPath(); for (let i = 0; i <= 5; i++) { const a = (i * 2 % 5) / 5 * TAU - Math.PI / 2; i ? g.lineTo(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78) : g.moveTo(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78); } g.stroke();
      g.fillStyle = c; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.save(); g.translate(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); g.rotate(a); g.beginPath(); g.arc(0, 0, R * 0.07, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(R * 0.03, -R * 0.02, R * 0.06, 0, 7); g.fill(); g.restore(); }
    },
  });
  Object.assign(F.PAD, {
    jackPad(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.07; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.fillStyle = c; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU); g.beginPath(); g.moveTo(-R * 0.08, -R * 0.9); g.lineTo(0, -R * 1.14); g.lineTo(R * 0.08, -R * 0.9); g.closePath(); g.fill(); g.restore(); } g.lineWidth = R * 0.03; g.setLineDash([R * 0.08, R * 0.08]); g.beginPath(); g.arc(0, 0, R * 0.65, 0, 7); g.stroke(); g.setLineDash([]); },
  });
  Object.assign(F.IDLE, {
    ghostly: (x, y, c, cell) => { if (Math.random() < 0.35) ghostP(x + rnd(-10, 10), y - cell * 0.1, cell, { size: cell * 0.07, life: 1.4 }); else for (let i = 0; i < 3; i++) P({ x: x + rnd(-10, 10), y, vy: -rnd(15, 35), shape: 'glow', col: c, size: cell * 0.04, life: 1, wob: 4 }); },
  });
  Object.assign(F.DEP, {
    batLeave: (x, y, c, cell) => { batSwarm(x, y, cell, 5, { dur: 1.1, small: true }); for (let i = 0; i < 5; i++) P({ x, y: y + cell * 0.2, vx: rnd(-50, 50), vy: -rnd(10, 40), shape: 'smoke', col: '#4a2a5a', size: cell * 0.14, grow: 1.4, life: 0.9, add: false, a: 0.4 }); },
  });
  Object.assign(F.LAND, {
    fogLand: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.95, col: c, dur: 0.5, sq: 0.4 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; P({ x, y: y + cell * 0.22, vx: Math.cos(a) * 70, vy: Math.sin(a) * 20, drag: 2, shape: 'smoke', col: '#b8a8d8', size: cell * 0.14, grow: 1.2, life: 0.9, add: false, a: 0.35 }); } },
  });
  Object.assign(F.DIE, {
    ghostRise: (x, y, c, cell) => { ghostP(x, y - cell * 0.1, cell, { size: cell * 0.16, vy: -45, life: 2 }); for (let i = 0; i < 10; i++) P({ x: x + rnd(-0.4, 0.4) * cell, y: y + rnd(-0.2, 0.3) * cell, vy: -rnd(15, 50), shape: i % 2 ? 'glow' : 'smoke', col: i % 2 ? c : '#3a2a4a', size: cell * rnd(0.05, 0.12), life: rnd(0.9, 1.5), add: !!(i % 2), a: i % 2 ? 1 : 0.4, wob: 6 }); },
  });
  F.GUARD.coffinLid = { pat: 'shell', col: '#b46aff', fx: 'batFx', word: '관 뚜껑 방어!' };
  F.GFX.batFx = (x, y, c, cell) => batSwarm(x, y, cell, 8, { dur: 1.5, ring: true });

  /* ---------- 부품 붙이기: 마법소녀 수호대 (v4.47) ---------- */
  const MGC = { K: '#ffd84a', R: '#ff4a5a', C: '#b46aff', H: '#7ad0ff', E: '#e8f0ff', A: '#ffe0ec', P: '#ff8ac8' };
  const RAIN = ['#ff6a8a', '#ffb44a', '#ffe84a', '#7aff9a', '#6ac8ff', '#b46aff'];
  let heartC = null;
  function heartImg() {   // 하트 하나 (흰색, 색은 덧칠) — 한 번만
    if (heartC) return heartC; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 34); g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-34, -2, -18, -30, 0, -12); g.bezierCurveTo(18, -30, 34, -2, 0, 20); g.fill(); return (heartC = c);
  }
  const heartP = (x, y, cell, col, o) => P(Object.assign({ x, y, shape: 'emoji', txt: '♥', col, size: cell * 0.09, add: false, life: 1 }, o || {}));
  const sparkle = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'star', col: pk(RAIN), size: cell * rnd(0.04, 0.08), vr: rnd(-6, 6), life: rnd(0.6, 1.1) }, o || {}));
  const prismBurst = (x, y, cell, n, sp) => burst(x, y, n, { p: { shape: 'star', size: cell * 0.07, vr: 6, drag: 1.6 }, f: () => ({ col: pk(RAIN) }), v0: 90 * (sp || 1), v1: 240 * (sp || 1), l0: 0.7, l1: 1.2 });
  Object.assign(F.TRAIL, {
    ribbonTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: c, size: cell * 0.08, life: 0.5 }); if (k % 2) P({ x, y, shape: 'diamond', col: pk([c, '#ffffff', '#ffb0c0']), size: cell * 0.05, vr: 5, vy: rnd(-25, 25), life: 0.7 }); },
    heartTrail: (x, y, c, cell, k) => { if (k % 3 === 0) heartP(x, y, cell, pk([c, '#ff5a8a', '#ffd0e0']), { vy: -rnd(20, 50), size: cell * 0.08, life: 0.9 }); else sparkle(x, y, cell, { life: 0.6 }); },
    moonTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: '#cfe0ff', size: cell * 0.07, life: 0.6 }); if (k % 4 === 0) P({ x, y, shape: 'crescent', col: '#ffffff', size: cell * 0.12, rot: rnd(0, 7), vr: 3, life: 0.8 }); },
    rainbowTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: RAIN[k % 6], size: cell * 0.07, life: 0.7 }); if (k % 3 === 0) sparkle(x, y, cell); },
  });
  Object.assign(HIT, {
    crimsonSlash(x, y, c, cell) { [-0.6, 0.6, 0].forEach((a, i) => S({ type: 'slash', x, y, ang: a, col: i === 2 ? '#ffffff' : '#ff4a5a', dur: 0.6, len: 2.6, w: 0.11, t0: now() + i * 0.09 })); later(260, () => { S({ type: 'flash', x, y, col: '#ff6a7a', dur: 0.6, r: 1.9 }); burst(x, y, 14, { p: { shape: 'diamond', size: cell * 0.07, vr: 6, drag: 1.6 }, f: () => ({ col: pk(['#ff3a4a', '#ffb0b8', '#ffffff']) }), v0: 120, v1: 260, l0: 0.6, l1: 1 }); }); },
    amethystBurst(x, y, c, cell) { S({ type: 'flash', x, y, col: '#c08aff', dur: 0.6, r: 2 }); ringS(x, y, '#b46aff', cell, 1.8); burst(x, y, 16, { p: { shape: 'shard', size: cell * 0.1, vr: 4, drag: 1.4 }, f: () => ({ col: pk(['#b46aff', '#e0c0ff', '#ffffff']) }), v0: 110, v1: 260, l0: 0.7, l1: 1.1 }); prismBurst(x, y, cell, 8); },
    moonSlash(x, y, c, cell) { S({ type: 'slash', x, y, ang: -0.3, col: '#e8f0ff', dur: 0.7, len: 3, w: 0.16 }); later(200, () => { S({ type: 'flash', x, y, col: '#ffffff', dur: 0.6, r: 1.8 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; P({ x, y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, drag: 2, shape: 'crescent', col: '#ffffff', size: cell * 0.14, rot: a, vr: 4, life: 0.9 }); } prismBurst(x, y, cell, 6); }); },
    heartPop(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ff8ac8', dur: 0.6, r: 1.8 }); ringS(x, y, '#ff5a9a', cell, 1.6); for (let i = 0; i < 10; i++) { const a = rnd(0, TAU), v = rnd(100, 230); heartP(x, y, cell, pk(['#ff5a8a', '#ff9ac8', '#ffffff']), { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, drag: 1.2, size: cell * rnd(0.08, 0.14), life: rnd(0.9, 1.3) }); } prismBurst(x, y, cell, 8); },
    prismHit(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffffff', dur: 0.6, r: 2 }); for (let i = 0; i < 3; i++) ringS(x, y, RAIN[i * 2], cell, 1.2 + i * 0.45, { t0: now() + i * 0.08 }); prismBurst(x, y, cell, 18, 1.2); },
  });
  Object.assign(F.CHK, {
    starPrism(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#14082a', a: 0.28, dur: 2 }); add({ type: 'mcircle', x, y, dur: 2.2, cell }); for (let i = 0; i < 6; i++) later(i * 120, () => sparkle(x + rnd(-1.2, 1.2) * cell, y + rnd(-1, 1) * cell, cell, { size: cell * 0.1 })); later(1200, () => { S({ type: 'flash', x, y, col: '#ffffff', dur: 0.6, r: 2.2 }); prismBurst(x, y, cell, 20, 1.3); try { rd.shake(5); } catch (e) {} }); },
  });
  Object.assign(F.ULT, {
    magicalUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#14082a', a: 0.32, dur: 2 }); add({ type: 'mcircle', x, y, dur: 2.2, cell, big: true }); add({ type: 'prism', x, y, dur: 1.8, t0: now() + 0.5 }); later(900, () => { S({ type: 'flash', x, y, col: '#ffffff', dur: 0.7, r: 2.6 }); for (let i = 0; i < 4; i++) ringS(x, y, RAIN[i], cell, 1.6 + i * 0.5, { t0: now() + i * 0.1 }); prismBurst(x, y, cell, 26, 1.5); for (let i = 0; i < 8; i++) { const a = rnd(0, TAU), v = rnd(140, 300); heartP(x, y, cell, pk(RAIN), { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.4, size: cell * 0.12, life: 1.3 }); } }); },
  });
  F.FIN.magicalfin = k => { add({ type: 'prism', x: k.cx, y: k.cy, dur: 2.4, wide: true }); k.fw(RAIN, 8); k.rain('star', RAIN, 46); later(900, () => k.rain('emoji', ['#ff8ac8'], 18, () => ({ txt: '♥', add: false, col: pk(['#ff5a8a', '#ffb0d0', '#ffffff']) }))); };
  Object.assign(F.AMBS, {
    sparkleAir: (r, c, cell) => Math.random() < 0.15 ? { x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(10, 22), shape: 'emoji', txt: '♥', col: pk(['#ff9ac8', '#ffd0e0']), size: cell * 0.06, life: rnd(4, 6), add: false, a: 0.45, wob: 12, wf: 1 } : { x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(4, 12), shape: 'star', col: pk(RAIN), size: cell * rnd(0.025, 0.05), vr: rnd(-2, 2), life: rnd(2.5, 4), a: 0.75, tw: 1 },
  });
  Object.assign(F.SIG, {
    magicCircle(g, R, t, c) {   // 마법진: 두 겹 원 + 회전하는 육망성 + 별점
      g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.lineWidth = R * 0.015; g.beginPath(); g.arc(0, 0, R * 0.84, 0, 7); g.stroke();
      g.save(); g.rotate(t * 0.2); for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = i / 3 * TAU + k * Math.PI / 3 - Math.PI / 2; i ? g.lineTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8) : g.moveTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8); } g.stroke(); } g.restore();
      g.fillStyle = c; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - t * 0.1; g.beginPath(); g.arc(Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, R * (i % 3 ? 0.02 : 0.04), 0, 7); g.fill(); }
    },
  });
  Object.assign(F.PAD, {
    starPad(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.06; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.fillStyle = c; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i / 5 * TAU); g.beginPath(); for (let j = 0; j <= 10; j++) { const a = j / 10 * TAU - Math.PI / 2, r = j % 2 ? R * 0.05 : R * 0.13; j ? g.lineTo(Math.cos(a) * r, -R * 0.9 + Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, -R * 0.9 + Math.sin(a) * r); } g.fill(); g.restore(); } },
  });
  Object.assign(F.IDLE, { twinkle: (x, y, c, cell) => { for (let i = 0; i < 4; i++) sparkle(x + rnd(-12, 12), y - rnd(0, cell * 0.3), cell, { vy: -rnd(10, 30), size: cell * 0.05 }); if (Math.random() < 0.3) heartP(x, y - cell * 0.2, cell, c, { vy: -30, size: cell * 0.07 }); } });
  Object.assign(F.DEP, { ribbonLeave: (x, y, c, cell) => { ringS(x, y + cell * 0.15, c, cell, 0.9, { sq: 0.4 }); for (let i = 0; i < 8; i++) sparkle(x, y, cell, { vx: rnd(-80, 80), vy: -rnd(30, 100), drag: 1.5 }); } });
  Object.assign(F.LAND, { starLand: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.95, col: c, dur: 0.5, sq: 0.4 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; sparkle(x, y + cell * 0.2, cell, { vx: Math.cos(a) * 90, vy: Math.sin(a) * 30, drag: 2 }); } } });
  Object.assign(F.DIE, { starDust: (x, y, c, cell) => { for (let i = 0; i < 14; i++) sparkle(x + rnd(-0.4, 0.4) * cell, y + rnd(-0.3, 0.3) * cell, cell, { vy: -rnd(20, 70), life: rnd(1, 1.6), size: cell * rnd(0.04, 0.09) }); heartP(x, y - cell * 0.1, cell, '#ffd0e0', { vy: -40, size: cell * 0.14, life: 1.5 }); } });
  F.GUARD.prismBarrier = { pat: 'stars', col: '#ff9ac8', fx: 'prismFx', word: '프리즘 배리어!' };
  F.GFX.prismFx = (x, y, c, cell) => { prismBurst(x, y, cell, 12); ringS(x, y, '#ffffff', cell, 1.3); };
  Object.assign(MJ.ThemeFX.THEMES, {
    magical: { col: ['#ff8ac8', '#ffd84a'], amb: 'sparkleAir', sigil: 'magicCircle',
      trail: { K: 'electric', R: 'ribbonTrail', C: 'sparkle', H: 'feathers', E: 'moonTrail', A: 'rainbowTrail', P: 'heartTrail' },
      hit: { K: 'lightningChain', R: 'crimsonSlash', C: 'amethystBurst', H: 'featherBurst', E: 'moonSlash', A: 'prismHit', P: 'heartPop' }, chk: 'starPrism', fin: 'magicalfin', ult: 'magicalUlt',
      words: { cap: ['매지컬 펀치!', '반짝반짝!', '사랑의 힘!'], chk: ['정의의 이름으로!', '마법진 전개!'], win: ['우리 마법은 무적이야!'], ult: ['프리즘 하모니!', '매지컬 피날레!'], combo: ['연속 마법!'] } },
  });
  F.P_COL.magical = MGC;
  MJ.ThemeFX.EXTRA.magical = { pad: 'starPad', pc: null, dep: 'ribbonLeave', land: { all: 'starLand' }, die: 'starDust', guard: 'prismBarrier', idle: 'twinkle' };

  /* ---------- 부품 붙이기: 조선 설화 영웅전 (v4.48) ---------- */
  const JSC = { K: '#ffd84a', R: '#e0a060', C: '#ff6a2a', H: '#ffb02a', E: '#ff7a9a', A: '#7ad0ff', P: '#4ac0ff' };
  const OB = ['#3a7aff', '#ff3a2a', '#ffd42a', '#ffffff', '#6a6aa8'];   // 오방색 청·적·황·백·흑 (흑은 판에서 보이게 남보라)
  const wisp = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'flame', col: pk(['#4ac0ff', '#9ae0ff', '#2a7aff']), size: cell * rnd(0.06, 0.1), vy: -rnd(20, 50), grow: 0.5, life: rnd(0.7, 1.1) }, o || {}));   // 도깨비불
  const coinP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'coin', col: '#ffd84a', size: cell * rnd(0.06, 0.09), vr: rnd(-8, 8), ay: 420, add: false, life: rnd(0.9, 1.3) }, o || {}));
  const cloudP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'smoke', col: pk(['#fff4c8', '#ffe08a', '#ffffff']), size: cell * rnd(0.1, 0.16), grow: 0.8, vx: rnd(-20, 20), vy: -rnd(5, 20), life: rnd(0.8, 1.2), a: 0.7 }, o || {}));
  const obangBurst = (x, y, cell, n, sp) => burst(x, y, n, { p: { shape: 'petal', size: cell * 0.08, vr: 5, drag: 1.5 }, f: () => ({ col: pk(OB) }), v0: 90 * (sp || 1), v1: 230 * (sp || 1), l0: 0.8, l1: 1.3 });
  Object.assign(F.TRAIL, {
    wispTrail: (x, y, c, cell, k) => { if (k % 2 === 0) wisp(x, y, cell, { size: cell * 0.07, vy: -rnd(10, 30) }); else P({ x, y, shape: 'glow', col: '#4ac0ff', size: cell * 0.07, life: 0.5 }); },
    obangTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: OB[k % 5], size: cell * 0.07, life: 0.6 }); if (k % 2) P({ x, y, shape: 'paper', col: OB[(k >> 1) % 5], size: cell * 0.06, vr: 6, vy: rnd(-30, 30), vx: rnd(-20, 20), life: 0.9 }); },
    tigerWind: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: '#9ad8ff', size: cell * 0.06, life: 0.45 }); if (k % 3 === 0) P({ x, y, shape: 'crescent', col: '#e8f6ff', size: cell * 0.1, rot: rnd(0, 7), vr: 8, life: 0.6 }); },
    gunSmoke: (x, y, c, cell, k) => { if (k % 2) P({ x, y, shape: 'smoke', col: '#b8a890', size: cell * 0.09, grow: 1, vy: -15, life: 0.9, add: false, a: 0.5 }); else P({ x, y, shape: 'spark', col: pk(['#ff8a2a', '#ffd04a']), size: cell * 0.05, vx: rnd(-40, 40), vy: rnd(-40, 20), life: 0.5 }); },
    sunTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: '#ffb02a', size: cell * 0.08, life: 0.6 }); if (k % 3 === 0) P({ x, y, shape: 'feather', col: pk(['#ffd84a', '#ff8a2a']), size: cell * 0.09, vr: 3, vy: rnd(10, 40), life: 0.9 }); },
  });
  Object.assign(HIT, {
    heavenSlash(x, y, c, cell) { S({ type: 'slash', x, y, ang: -0.4, col: '#fff4c8', dur: 0.7, len: 3, w: 0.16 }); later(200, () => { S({ type: 'flash', x, y, col: '#ffe08a', dur: 0.6, r: 2 }); S({ type: 'rays', x, y, col: '#ffd84a', dur: 0.8, R: 1.8 }); for (let i = 0; i < 6; i++) cloudP(x + rnd(-0.5, 0.5) * cell, y + rnd(-0.2, 0.3) * cell, cell); obangBurst(x, y, cell, 8); }); },
    bearQuake(x, y, c, cell) { S({ type: 'cracks', x, y, col: '#e0c090', dur: 1.6, n: 7 }); ringS(x, y, '#e0a060', cell, 1.9, { sq: 0.45 }); later(120, () => ringS(x, y, '#fff0d0', cell, 1.3, { sq: 0.45 })); burst(x, y, 14, { p: { shape: 'shard', size: cell * 0.08, vr: 5, ay: 380, add: false }, f: () => ({ col: pk(['#8a6a4a', '#c0a070', '#5a4030']) }), v0: 120, v1: 260, l0: 0.7, l1: 1.1, an0: -Math.PI / 2, spread: 1.2 }); },
    cannonFire(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ff8a2a', dur: 0.6, r: 2.1 }); ringS(x, y, '#ff5a1a', cell, 1.8); burst(x, y, 16, { p: { shape: 'flame', size: cell * 0.1, grow: 0.6, drag: 1.8 }, f: () => ({ col: pk(['#ff5a1a', '#ffb02a', '#ffe08a']) }), v0: 100, v1: 240, l0: 0.5, l1: 0.9 }); later(250, () => { for (let i = 0; i < 5; i++) P({ x: x + rnd(-0.4, 0.4) * cell, y, shape: 'smoke', col: '#9a8a78', size: cell * 0.16, grow: 1.2, vy: -rnd(20, 50), add: false, a: 0.45, life: 1.4 }); }); },
    sunArrow(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffd84a', dur: 0.6, r: 2 }); S({ type: 'rays', x, y, col: '#ffb02a', dur: 0.9, R: 2 }); burst(x, y, 12, { p: { shape: 'feather', size: cell * 0.1, vr: 4, drag: 1.4 }, f: () => ({ col: pk(['#ffd84a', '#ff8a2a', '#fff4c8']) }), v0: 90, v1: 220, l0: 0.8, l1: 1.3 }); },
    obangRings(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffffff', dur: 0.6, r: 1.9 }); for (let i = 0; i < 5; i++) ringS(x, y, OB[i], cell, 1 + i * 0.35, { t0: now() + i * 0.07 }); obangBurst(x, y, cell, 14, 1.1); },
    tigerClaw(x, y, c, cell) { [-0.25, 0, 0.25].forEach((o, i) => S({ type: 'slash', x: x + o * cell, y: y + o * cell * 0.3, ang: 1.1, col: i === 1 ? '#ffffff' : '#7ad0ff', dur: 0.55, len: 2.2, w: 0.09, t0: now() + i * 0.06 })); later(220, () => { S({ type: 'flash', x, y, col: '#bfe8ff', dur: 0.5, r: 1.7 }); burst(x, y, 12, { p: { shape: 'shard', size: cell * 0.07, vr: 6, drag: 1.6 }, f: () => ({ col: pk(['#7ad0ff', '#e8f6ff', '#ffffff']) }), v0: 120, v1: 250, l0: 0.5, l1: 0.9 }); }); },
    goblinGold(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffe08a', dur: 0.5, r: 1.7 }); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + rnd(-1.1, 1.1), v = rnd(140, 280); coinP(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } for (let i = 0; i < 6; i++) wisp(x + rnd(-0.5, 0.5) * cell, y + rnd(-0.2, 0.3) * cell, cell); say(x, y - cell * 0.6, '뚝딱!', '#ffe08a', 0.4); },
  });
  Object.assign(F.CHK, {
    taegeukChk(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#0a0a1a', a: 0.28, dur: 2 }); add({ type: 'taegeuk', x, y, dur: 2.2, cell }); later(1150, () => { S({ type: 'flash', x, y, col: '#ffffff', dur: 0.6, r: 2.2 }); for (let i = 0; i < 5; i++) ringS(x, y, OB[i], cell, 1.2 + i * 0.4, { t0: now() + i * 0.06 }); obangBurst(x, y, cell, 18, 1.3); try { rd.shake(5); } catch (e) {} }); },
  });
  Object.assign(F.ULT, {
    joseonUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#0a0a1a', a: 0.32, dur: 2 }); add({ type: 'taegeuk', x, y, dur: 2.2, cell, big: true }); add({ type: 'obang', x, y, dur: 1.9, t0: now() + 0.45 }); later(900, () => { S({ type: 'flash', x, y, col: '#fff4c8', dur: 0.7, r: 2.6 }); S({ type: 'rays', x, y, col: '#ffd84a', dur: 1, R: 2.6 }); for (let i = 0; i < 5; i++) ringS(x, y, OB[i], cell, 1.6 + i * 0.45, { t0: now() + i * 0.1 }); obangBurst(x, y, cell, 24, 1.5); for (let i = 0; i < 8; i++) cloudP(x + rnd(-1, 1) * cell, y + rnd(-0.4, 0.5) * cell, cell, { size: cell * 0.2 }); }); },
  });
  F.FIN.joseonfin = k => { add({ type: 'obang', x: k.cx, y: k.cy, dur: 2.6, wide: true }); add({ type: 'taegeuk', x: k.cx, y: k.cy, dur: 2.6, cell: k.cell, big: true }); k.fw(OB.slice(0, 4), 8); k.rain('paper', OB, 44); later(900, () => k.rain('petal', ['#ffc0d0', '#ffffff', '#ffd84a'], 30)); };
  Object.assign(F.AMBS, {
    plumAir: (r, c, cell) => Math.random() < 0.2 ? { x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(8, 18), shape: 'flame', col: pk(['#4ac0ff', '#9ae0ff']), size: cell * rnd(0.04, 0.06), life: rnd(3, 5), a: 0.5, wob: 10, wf: 1.2 } : { x: rnd(r.x0, r.x1), y: r.y0, vy: rnd(8, 16), vx: rnd(-6, 6), shape: 'petal', col: pk(['#ffc0d0', '#ffffff', '#ffe08a']), size: cell * rnd(0.03, 0.05), vr: rnd(-2, 2), life: rnd(4, 6), a: 0.75, add: false, wob: 14, wf: 0.8 },
  });
  Object.assign(F.SIG, {
    taegeukSig(g, R, t, c) {   // 태극 + 둘레 사괘
      g.save(); g.rotate(t * 0.15); g.globalAlpha *= 0.85;
      g.fillStyle = '#e8302a'; g.beginPath(); g.arc(0, 0, R * 0.55, Math.PI, 0); g.arc(R * 0.275, 0, R * 0.275, 0, Math.PI, true); g.arc(-R * 0.275, 0, R * 0.275, 0, Math.PI); g.fill();
      g.fillStyle = '#2a5aff'; g.beginPath(); g.arc(0, 0, R * 0.55, 0, Math.PI); g.arc(-R * 0.275, 0, R * 0.275, Math.PI, 0, true); g.arc(R * 0.275, 0, R * 0.275, Math.PI, 0); g.fill(); g.restore();
      g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
      g.fillStyle = c; for (let q = 0; q < 4; q++) { g.save(); g.rotate(q * Math.PI / 2 + Math.PI / 4); for (let b = 0; b < 3; b++) { const y0 = -R * (0.72 + b * 0.08), gap = (q + b) % 2 ? R * 0.04 : 0; g.fillRect(-R * 0.13, y0, R * 0.13 - gap / 2, R * 0.045); g.fillRect(gap / 2, y0, R * 0.13 - gap / 2, R * 0.045); } g.restore(); }
    },
  });
  Object.assign(F.PAD, {
    dancheongPad(g, R, c) { g.lineWidth = R * 0.07; for (let i = 0; i < 5; i++) { g.strokeStyle = OB[i]; g.beginPath(); g.arc(0, 0, R * 0.9, i / 5 * TAU - Math.PI / 2, (i + 1) / 5 * TAU - Math.PI / 2 - 0.08); g.stroke(); } g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.beginPath(); g.arc(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, R * 0.07, 0, 7); g.fill(); } },
  });
  Object.assign(F.IDLE, { wispIdle: (x, y, c, cell) => { for (let i = 0; i < 2; i++) wisp(x + rnd(-14, 14), y - rnd(0, cell * 0.25), cell, { size: cell * 0.05, vy: -rnd(15, 35) }); if (Math.random() < 0.4) P({ x: x + rnd(-10, 10), y: y - cell * 0.2, shape: 'petal', col: pk(['#ffc0d0', '#ffffff']), size: cell * 0.04, vy: -20, vr: 2, add: false, life: 1.2 }); } });
  Object.assign(F.DEP, { cloudLeave: (x, y, c, cell) => { for (let i = 0; i < 6; i++) cloudP(x + rnd(-0.3, 0.3) * cell, y + cell * 0.15, cell, { vx: rnd(-50, 50), size: cell * 0.12 }); } });
  Object.assign(F.LAND, { cloudLand: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.95, col: c, dur: 0.5, sq: 0.4 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cloudP(x + Math.cos(a) * cell * 0.3, y + cell * 0.2, cell, { vx: Math.cos(a) * 60, vy: -10, size: cell * 0.1 }); } } });
  Object.assign(F.DIE, { soulPetals: (x, y, c, cell) => { for (let i = 0; i < 12; i++) P({ x: x + rnd(-0.4, 0.4) * cell, y: y + rnd(-0.3, 0.3) * cell, shape: 'petal', col: pk(['#ffc0d0', '#ffffff', '#ffe08a']), size: cell * rnd(0.05, 0.08), vy: -rnd(20, 60), vx: rnd(-20, 20), vr: rnd(-3, 3), add: false, wob: 10, life: rnd(1.2, 1.8) }); for (let i = 0; i < 3; i++) wisp(x, y - cell * 0.1, cell, { vy: -rnd(40, 70), life: 1.4 }); } });
  F.GUARD.taegeukShield = { pat: 'hex', col: '#ffd84a', fx: 'taegeukFx', word: '태극 방패!' };
  F.GFX.taegeukFx = (x, y, c, cell) => { add({ type: 'taegeuk', x, y, dur: 1.4, cell, small: true }); obangBurst(x, y, cell, 10); };
  Object.assign(MJ.ThemeFX.THEMES, {
    joseon: { col: ['#ffd84a', '#3a7aff'], amb: 'plumAir', sigil: 'taegeukSig',
      trail: { K: 'goldcloud', R: 'hoofdust', C: 'gunSmoke', H: 'sunTrail', E: 'obangTrail', A: 'tigerWind', P: 'wispTrail' },
      hit: { K: 'heavenSlash', R: 'bearQuake', C: 'cannonFire', H: 'sunArrow', E: 'obangRings', A: 'tigerClaw', P: 'goblinGold' }, chk: 'taegeukChk', fin: 'joseonfin', ult: 'joseonUlt',
      words: { cap: ['얍!', '이 몸이 나가신다!', '금 나와라 뚝딱!'], chk: ['천제의 이름으로!', '태극 결계!'], win: ['설화는 영원하리라!'], ult: ['오방신장 강림!', '천지개벽!'], combo: ['연속 일격!'] } },
  });
  F.P_COL.joseon = JSC;
  MJ.ThemeFX.EXTRA.joseon = { pad: 'dancheongPad', pc: null, dep: 'cloudLeave', land: { all: 'cloudLand' }, die: 'soulPetals', guard: 'taegeukShield', idle: 'wispIdle' };

  /* ---------- 부품 붙이기: 태엽 인형 병정단 (v4.49) ---------- */
  const CWC = { K: '#ffd86a', R: '#ff6a5a', C: '#ffd08a', H: '#c08aff', E: '#ff9ab8', A: '#e8c070', P: '#ffb04a' };
  const BRS = ['#ffd86a', '#e0b060', '#b8862e', '#fff0c0'];   // 황동·금빛
  const CONF = ['#ff5a6a', '#ffd86a', '#8a6aff', '#5ad0ff', '#ffffff'];
  const noteP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'note', txt: pk(['♪', '♫', '♩']), col: pk(['#ffe8a0', '#ffffff', '#ffc0d0']), size: cell * rnd(0.06, 0.09), vy: -rnd(30, 60), vx: rnd(-20, 20), wob: 10, add: false, life: rnd(0.9, 1.3) }, o || {}));
  const gearP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'gear', col: pk(BRS), size: cell * rnd(0.06, 0.11), vr: rnd(-8, 8), add: false, life: rnd(0.9, 1.3) }, o || {}));
  const gearBurst = (x, y, cell, n, sp) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rnd(-1.4, 1.4), v = rnd(110, 260) * (sp || 1); gearP(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 520 }); } };
  const confetti = (x, y, cell, n) => burst(x, y, n, { p: { shape: 'paper', size: cell * 0.07, vr: 8, ay: 260, add: false }, f: () => ({ col: pk(CONF) }), v0: 120, v1: 280, l0: 0.9, l1: 1.4, an0: -Math.PI / 2, spread: 1.3 });
  Object.assign(F.TRAIL, {
    noteTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: c, size: cell * 0.07, life: 0.5 }); if (k % 3 === 0) noteP(x, y, cell, { life: 0.8 }); },
    marchTrail: (x, y, c, cell, k) => { if (k % 2) P({ x, y: y + cell * 0.25, shape: 'spark', col: pk(['#ffd86a', '#ffffff']), size: cell * 0.05, vx: rnd(-50, 50), vy: -rnd(20, 60), life: 0.4 }); else P({ x, y, shape: 'glow', col: '#ff6a5a', size: cell * 0.06, life: 0.45 }); },
    confettiTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'paper', col: CONF[k % 5], size: cell * 0.05, vr: 7, vx: rnd(-30, 30), vy: rnd(-30, 10), ay: 120, add: false, life: 0.9 }); },
    gearTrail: (x, y, c, cell, k) => { if (k % 2 === 0) gearP(x, y, cell, { size: cell * 0.06, vy: rnd(-20, 20), life: 0.7 }); else P({ x, y, shape: 'glow', col: '#ffb04a', size: cell * 0.06, life: 0.45 }); },
    shieldTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: '#e8c070', size: cell * 0.07, life: 0.5 }); if (k % 4 === 0) S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.1, r1: cell * 0.4, col: '#e8c070', dur: 0.4, sq: 0.4 }); },
  });
  Object.assign(HIT, {
    batonChime(x, y, c, cell) { S({ type: 'flash', x, y, col: '#fff0c0', dur: 0.6, r: 1.9 }); for (let i = 0; i < 3; i++) ringS(x, y, i % 2 ? '#ffffff' : '#ffd86a', cell, 1.1 + i * 0.4, { t0: now() + i * 0.09 }); for (let i = 0; i < 8; i++) noteP(x + rnd(-0.4, 0.4) * cell, y + rnd(-0.2, 0.2) * cell, cell, { vy: -rnd(60, 110), size: cell * 0.1 }); gearBurst(x, y, cell, 5); },
    nutCrack(x, y, c, cell) { [0.7, -0.7].forEach((a, i) => S({ type: 'slash', x, y, ang: a, col: i ? '#ffffff' : '#ff6a5a', dur: 0.55, len: 2.4, w: 0.12, t0: now() + i * 0.07 })); later(200, () => { S({ type: 'flash', x, y, col: '#ffd0a0', dur: 0.5, r: 1.7 }); burst(x, y, 12, { p: { shape: 'shard', size: cell * 0.09, vr: 6, ay: 420, add: false }, f: () => ({ col: pk(['#8a5a2a', '#b07a40', '#5a3818']) }), v0: 120, v1: 260, l0: 0.7, l1: 1.1 }); say(x, y - cell * 0.6, '빠직!', '#ffd0a0', 0.36); }); },
    musketVolley(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffe0a0', dur: 0.5, r: 1.8 }); burst(x, y, 14, { p: { shape: 'spark', size: cell * 0.07, drag: 1.8 }, f: () => ({ col: pk(['#ffd08a', '#ffffff', '#ffb04a']) }), v0: 150, v1: 320, l0: 0.4, l1: 0.7 }); later(160, () => { for (let i = 0; i < 6; i++) P({ x: x + rnd(-0.4, 0.4) * cell, y: y + rnd(-0.2, 0.2) * cell, shape: 'smoke', col: '#c8c0b0', size: cell * 0.15, grow: 1.1, vy: -rnd(15, 40), add: false, a: 0.45, life: 1.3 }); gearBurst(x, y, cell, 4, 0.8); }); },
    jackBox(x, y, c, cell) { S({ type: 'flash', x, y, col: '#e0c0ff', dur: 0.5, r: 1.7 }); confetti(x, y, cell, 22); for (let i = 0; i < 5; i++) P({ x, y, shape: 'star', col: pk(CONF), size: cell * 0.09, vx: rnd(-120, 120), vy: -rnd(160, 280), ay: 380, vr: 8, life: 1.1 }); say(x, y - cell * 0.7, '뾰잉!', '#e0c0ff', 0.4); },
    pirouette(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffd0e0', dur: 0.5, r: 1.7 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P({ x: x + Math.cos(a) * cell * 0.3, y: y + Math.sin(a) * cell * 0.2, vx: Math.cos(a + 1.3) * 160, vy: Math.sin(a + 1.3) * 110, drag: 1.4, shape: 'petal', col: pk(['#ff9ab8', '#ffd0e0', '#ffffff']), size: cell * 0.08, vr: 6, add: false, life: 1.2 }); } ringS(x, y, '#ff9ab8', cell, 1.5); for (let i = 0; i < 4; i++) noteP(x, y, cell, { vx: rnd(-80, 80) }); },
    shieldBash(x, y, c, cell, k) { for (let i = 0; i < 3; i++) ringS(x, y, i ? '#e8c070' : '#ffffff', cell, 1 + i * 0.4, { t0: now() + i * 0.08, sq: 0.8 }); burst(x, y, 14, { p: { shape: 'spark', size: cell * 0.06, drag: 1.6 }, f: () => ({ col: pk(['#ffffff', '#ffe0a0']) }), v0: 160, v1: 300, l0: 0.35, l1: 0.6 }); try { k && k.rd && k.rd.shake(5); } catch (e) {} say(x, y - cell * 0.6, '쾅!', '#ffe0a0', 0.36); },
    windupPop(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffd890', dur: 0.5, r: 1.6 }); gearBurst(x, y, cell, 10, 1.1); add({ type: 'windkey', x, y: y - cell * 0.3, dur: 1.1, cell, small: true }); say(x, y - cell * 0.75, '끼릭!', '#ffd890', 0.34); },
    midnightChime(x, y, c, cell) { add({ type: 'clock', x, y, dur: 1.5, cell, small: true }); later(500, () => { S({ type: 'flash', x, y, col: '#fff0c0', dur: 0.6, r: 2 }); for (let i = 0; i < 3; i++) ringS(x, y, '#ffd86a', cell, 1.2 + i * 0.45, { t0: now() + i * 0.12 }); gearBurst(x, y, cell, 8); }); },
  });
  Object.assign(F.CHK, {
    clockChk(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#140a02', a: 0.26, dur: 2 }); add({ type: 'clock', x, y, dur: 2.2, cell, strike: true }); add({ type: 'windkey', x, y: y - cell * 1.15, dur: 2, cell }); later(1250, () => { S({ type: 'flash', x, y, col: '#fff0c0', dur: 0.6, r: 2.2 }); for (let i = 0; i < 4; i++) ringS(x, y, i % 2 ? '#ffffff' : '#ffd86a', cell, 1.2 + i * 0.4, { t0: now() + i * 0.08 }); gearBurst(x, y, cell, 10, 1.2); try { rd.shake(5); } catch (e) {} }); },
  });
  Object.assign(F.ULT, {
    clockworkUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#140a02', a: 0.3, dur: 2 }); add({ type: 'clock', x, y, dur: 2.3, cell, big: true, strike: true }); later(950, () => { S({ type: 'flash', x, y, col: '#fff4d8', dur: 0.7, r: 2.6 }); S({ type: 'rays', x, y, col: '#ffd86a', dur: 1, R: 2.6 }); for (let i = 0; i < 4; i++) ringS(x, y, BRS[i], cell, 1.6 + i * 0.45, { t0: now() + i * 0.1 }); gearBurst(x, y, cell, 18, 1.4); for (let i = 0; i < 8; i++) noteP(x + rnd(-1, 1) * cell, y, cell, { vy: -rnd(80, 150), size: cell * 0.12 }); }); },
  });
  F.FIN.clockworkfin = k => { add({ type: 'clock', x: k.cx, y: k.cy, dur: 3, cell: k.cell, big: true, strike: true }); k.fw(BRS, 8); k.rain('gear', BRS, 34); later(800, () => k.rain('note', ['#ffe8a0', '#ffffff', '#ffc0d0'], 26, () => ({ txt: pk(['♪', '♫']), add: false }))); later(1400, () => k.rain('paper', CONF, 30)); };
  Object.assign(F.AMBS, {
    musicAir: (r, c, cell) => Math.random() < 0.3 ? { x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(8, 16), shape: 'note', txt: pk(['♪', '♫']), col: pk(['#ffe8a0', '#ffd0e0']), size: cell * rnd(0.04, 0.06), life: rnd(3.5, 5), add: false, a: 0.5, wob: 12, wf: 1 } : { x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: rnd(-6, 6), shape: 'gear', col: pk(BRS), size: cell * rnd(0.03, 0.05), vr: rnd(-1.5, 1.5), life: rnd(3, 5), a: 0.5, add: false },
  });
  Object.assign(F.SIG, {
    clockSig(g, R, t, c) {   // 시계 문자판: 눈금 12개(숫자 없음) + 도는 바늘 두 개 + 바깥 톱니
      g.strokeStyle = c; g.lineWidth = R * 0.035; g.beginPath(); g.arc(0, 0, R * 0.86, 0, 7); g.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 3 ? 0.08 : 0.16; g.lineWidth = R * (i % 3 ? 0.02 : 0.04); g.beginPath(); g.moveTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8); g.lineTo(Math.cos(a) * R * (0.8 - l), Math.sin(a) * R * (0.8 - l)); g.stroke(); }
      g.lineCap = 'round'; g.lineWidth = R * 0.045; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t * 0.15 - 1.57) * R * 0.38, Math.sin(t * 0.15 - 1.57) * R * 0.38); g.stroke();
      g.lineWidth = R * 0.025; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t * 0.9 - 1.57) * R * 0.6, Math.sin(t * 0.9 - 1.57) * R * 0.6); g.stroke();
      g.save(); g.rotate(-t * 0.1); g.lineWidth = R * 0.03; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, r = R * (i % 4 < 2 ? 1 : 0.94); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); g.restore();
    },
  });
  Object.assign(F.PAD, {
    musicPad(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.06; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.lineWidth = R * 0.025; g.beginPath(); g.arc(0, 0, R * 0.78, 0, 7); g.stroke(); g.fillStyle = c; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.fillRect(Math.cos(a) * R * 0.9 - R * 0.035, Math.sin(a) * R * 0.9 - R * 0.035, R * 0.07, R * 0.07); } },
  });
  Object.assign(F.IDLE, { tickIdle: (x, y, c, cell) => { if (Math.random() < 0.55) noteP(x + rnd(-12, 12), y - cell * 0.25, cell, { size: cell * 0.06, vy: -rnd(20, 40) }); else gearP(x + rnd(-12, 12), y - cell * 0.1, cell, { size: cell * 0.05, vy: -rnd(20, 40), vr: 4 }); } });
  Object.assign(F.DEP, { windLeave: (x, y, c, cell) => { add({ type: 'windkey', x, y: y - cell * 0.35, dur: 0.8, cell, small: true }); for (let i = 0; i < 4; i++) gearP(x, y + cell * 0.1, cell, { vx: rnd(-70, 70), vy: -rnd(40, 90), ay: 300, size: cell * 0.06 }); } });
  Object.assign(F.LAND, { chimeLand: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.95, col: c, dur: 0.5, sq: 0.4 }); for (let i = 0; i < 3; i++) noteP(x + rnd(-0.3, 0.3) * cell, y, cell, { size: cell * 0.07 }); } });
  Object.assign(F.DIE, { unwound: (x, y, c, cell) => { gearBurst(x, y, cell, 9, 0.9); for (let i = 0; i < 3; i++) P({ x, y, shape: 'spark', col: '#e0b060', size: cell * 0.08, vx: rnd(-90, 90), vy: -rnd(80, 160), ay: 360, life: 0.9 }); add({ type: 'windkey', x, y: y - cell * 0.2, dur: 1.2, cell, small: true, stop: true }); say(x, y - cell * 0.55, '끼이익…', '#e8d8b0', 0.3); } });
  F.GUARD.brassWall = { pat: 'bell', col: '#ffd86a', fx: 'brassFx', word: '태엽 방벽!' };
  F.GFX.brassFx = (x, y, c, cell) => { add({ type: 'clock', x, y, dur: 1.4, cell, small: true }); gearBurst(x, y, cell, 6, 0.8); };
  Object.assign(MJ.ThemeFX.THEMES, {
    clockwork: { col: ['#ffd86a', '#ff9ab8'], amb: 'musicAir', sigil: 'clockSig',
      trail: { K: 'noteTrail', R: 'marchTrail', C: 'gunSmoke', H: 'confettiTrail', E: 'ribbonTrail', A: 'shieldTrail', P: 'gearTrail' },
      hit: { K: 'batonChime', R: 'nutCrack', C: 'musketVolley', H: 'jackBox', E: 'pirouette', A: 'shieldBash', P: 'windupPop' }, chk: 'clockChk', fin: 'clockworkfin', ult: 'clockworkUlt',
      words: { cap: ['박자를 놓쳤군!', '끼릭끼릭!', '태엽 한 바퀴!'], chk: ['똑딱똑딱, 장군!', '자정이 다가온다!'], win: ['오르골은 멈추지 않는다!'], ult: ['자정의 종소리!', '영원의 왈츠!'], combo: ['연속 박자!'] } },
  });
  F.P_COL.clockwork = CWC;
  MJ.ThemeFX.EXTRA.clockwork = { pad: 'musicPad', pc: null, dep: 'windLeave', land: { all: 'chimeLand' }, die: 'unwound', guard: 'brassWall', idle: 'tickIdle' };
  /* ---------- 부품 붙이기: 물총 여름 축제 (v4.65) ---------- */
  const SPC = { K: '#6ad4ff', R: '#4ab8ff', C: '#ff8ac0', H: '#5ac8ff', E: '#e4d8ff', A: '#5ad8ff', P: '#8ae0ff' };
  const AQ = ['#4ab8ff', '#8ae0ff', '#c8f2ff', '#ffffff'], BAL = ['#ff7ab0', '#ffa83a', '#5ab8ff', '#ffe05a'];
  const dropP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'drop', col: pk(AQ), size: cell * rnd(0.04, 0.08), ay: 460, add: false, life: rnd(0.6, 1) }, o || {}));
  const bubP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'bubble', col: pk(['#e8f8ff', '#ffe0f4', '#d8f0ff']), size: cell * rnd(0.05, 0.11), vy: -rnd(25, 60), vx: rnd(-18, 18), wob: 12, wf: 2, life: rnd(1, 1.7) }, o || {}));
  const splashUp = (x, y, cell, n, sp) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rnd(-1.15, 1.15), v = rnd(130, 300) * (sp || 1); dropP(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } };
  const rip = (x, y, cell, n, r1) => { for (let i = 0; i < n; i++) ringS(x, y + cell * 0.18, i % 2 ? '#ffffff' : '#7ad8ff', cell, (r1 || 1) + i * 0.4, { t0: now() + i * 0.11, sq: 0.4 }); };
  const wet = (x, y, cell, t, an, o) => add(Object.assign({ type: 'wet', x, y, t, an, cell, dur: 1, s: 3 }, o || {}));   // 시트에 있는 물보라 그림을 크게 (파도·물기둥·소용돌이·비눗방울)
  Object.assign(F.TRAIL, {
    waterTrail: (x, y, c, cell, k) => { dropP(x, y, cell, { vx: rnd(-40, 40), vy: -rnd(10, 70), size: cell * 0.05, life: 0.6 }); if (k % 2) P({ x, y, shape: 'glow', col: c, size: cell * 0.07, life: 0.45 }); },
    foamTrail: (x, y, c, cell, k) => { P({ x, y: y + cell * 0.22, shape: 'dot', col: pk(['#ffffff', '#d8f4ff']), size: cell * rnd(0.03, 0.06), vx: rnd(-40, 40), vy: -rnd(10, 40), ay: 120, add: false, a: 0.8, life: 0.7 }); if (k % 3 === 0) { dropP(x, y, cell, { vy: -rnd(80, 150) }); S({ type: 'ring', x, y: y + cell * 0.25, r0: cell * 0.1, r1: cell * 0.5, col: '#8ae0ff', dur: 0.5, sq: 0.35 }); } },
    balloonTrail: (x, y, c, cell, k) => { if (k % 3 === 0) P({ x, y, shape: 'dot', col: BAL[(k / 3 | 0) % 4], size: cell * 0.06, vy: -rnd(20, 60), ay: 160, add: false, life: 0.8 }); else dropP(x, y, cell, { size: cell * 0.04, life: 0.5 }); },
    bubbleTrail: (x, y, c, cell, k) => { if (k % 2) bubP(x + rnd(-6, 6), y, cell); else sparkle(x, y, cell, { life: 0.5 }); },
    duckTrail: (x, y, c, cell, k) => { if (k % 3 === 0) S({ type: 'ring', x, y: y + cell * 0.22, r0: cell * 0.08, r1: cell * 0.36, col: '#ffe05a', dur: 0.5, sq: 0.4 }); dropP(x, y, cell, { size: cell * 0.045, vy: -rnd(30, 80), life: 0.5 }); },
  });
  Object.assign(HIT, {
    tidalCrash(x, y, c, cell) { wet(x, y, cell, 'K', 'boom2', { s: 3.6, dur: 1 }); later(330, () => { S({ type: 'flash', x, y, col: '#d8f6ff', dur: 0.5, r: 2 }); rip(x, y, cell, 3, 1.3); splashUp(x, y, cell, 20, 1.2); }); say(x, y - cell * 0.75, '철썩!', '#c8f2ff', 0.42); },
    geyserHit(x, y, c, cell, k) { rip(x, y, cell, 3, 1.1); wet(x, y - cell * 0.55, cell, 'R', 'boom2', { s: 3.4, dur: 0.95 }); splashUp(x, y, cell, 18, 1.35); try { k && k.rd && k.rd.shake(5); } catch (e) {} say(x, y - cell * 0.75, '콰앙!', '#bfeaff', 0.42); },
    balloonPop(x, y, c, cell) { BAL.slice(0, 3).forEach((col, i) => later(i * 130, () => { const X = x + (i - 1) * cell * 0.34, Y = y - (i % 2) * cell * 0.2; S({ type: 'flash', x: X, y: Y, col, dur: 0.4, r: 1.1 }); burst(X, Y, 7, { p: { shape: 'paper', size: cell * 0.06, vr: 9, ay: 300, add: false }, f: () => ({ col }), v0: 110, v1: 230, l0: 0.6, l1: 0.9 }); splashUp(X, Y, cell, 8); })); wet(x, y, cell, 'C', 'boom2', { s: 2.9, dur: 0.9, t0: now() + 0.15 }); say(x, y - cell * 0.75, '팡팡팡!', '#ffc0dc', 0.4); },
    whirlHit(x, y, c, cell) { wet(x, y, cell, 'H', 'boom2', { s: 3.3, dur: 1.1, spin: 5, flat: 0.62 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; dropP(x + Math.cos(a) * cell * 0.5, y + Math.sin(a) * cell * 0.3, cell, { vx: -Math.sin(a) * 190, vy: Math.cos(a) * 110 - 60, ay: 160, life: 0.9 }); } rip(x, y, cell, 2, 1.4); say(x, y - cell * 0.75, '휘리릭!', '#c8f2ff', 0.38); },
    bubblePop(x, y, c, cell) { wet(x, y, cell, 'E', 'boom2', { s: 3, dur: 0.95 }); for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(50, 140); bubP(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, drag: 1.4 }); } prismBurst(x, y, cell, 8, 0.8); say(x, y - cell * 0.75, '뽀글뽀글', '#f0e4ff', 0.36); },
    rapidSplash(x, y, c, cell) { for (let i = 0; i < 5; i++) later(i * 75, () => { const X = x + rnd(-0.35, 0.35) * cell, Y = y + rnd(-0.3, 0.3) * cell; S({ type: 'slash', x: X, y: Y, ang: rnd(-0.3, 0.3), col: i % 2 ? '#ffffff' : '#6ad4ff', dur: 0.35, len: 1.6, w: 0.07 }); splashUp(X, Y, cell, 4); }); later(330, () => { wet(x, y, cell, 'A', 'boom2', { s: 2.9, dur: 0.85 }); rip(x, y, cell, 2, 1.2); }); },
    duckSplash(x, y, c, cell) { wet(x, y, cell, 'P', 'boom2', { s: 2.6, dur: 0.9 }); rip(x, y, cell, 3, 0.9); splashUp(x, y, cell, 12); for (let i = 0; i < 4; i++) P({ x, y, shape: 'emoji', txt: '🐤', size: cell * 0.12, vx: rnd(-110, 110), vy: -rnd(150, 240), ay: 420, vr: rnd(-4, 4), add: false, life: 1.1 }); say(x, y - cell * 0.75, '꽥꽥!', '#ffe88a', 0.4); },
  });
  Object.assign(F.CHK, {
    bubbleJail(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#04182e', a: 0.2, dur: 2 }); wet(x, y, cell, 'H', 'boom2', { s: 3.8, dur: 2.1, spin: 3.4, flat: 0.55, hold: 3, a: 0.6 }); add({ type: 'jail', x, y, cell, dur: 2.2 }); for (let i = 0; i < 10; i++) later(i * 110, () => bubP(x + rnd(-1.1, 1.1) * cell, y + rnd(-0.2, 0.7) * cell, cell)); later(1350, () => { S({ type: 'flash', x, y, col: '#e8faff', dur: 0.5, r: 2 }); splashUp(x, y, cell, 22, 1.2); rip(x, y, cell, 3, 1.4); try { rd.shake(5); } catch (e) {} }); },
  });
  Object.assign(F.ULT, {
    splashUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#04182e', a: 0.24, dur: 2 }); add({ type: 'bow', x, y: y + cell * 0.6, cell, dur: 2.3, r: 2.6 }); wet(x - cell * 1.2, y, cell, 'K', 'boom2', { s: 4.6, dur: 1.4, a: 0.9 }); later(260, () => wet(x + cell * 1.2, y, cell, 'K', 'boom2', { s: 4.6, dur: 1.4, flip: true, a: 0.9 })); [-1, 1].forEach((d, i) => later(650 + i * 120, () => wet(x + d * cell * 0.9, y - cell * 0.5, cell, 'R', 'boom2', { s: 3.6, dur: 1 }))); later(850, () => { S({ type: 'flash', x, y, col: '#e8faff', dur: 0.6, r: 2.6 }); rip(x, y, cell, 4, 1.5); splashUp(x, y, cell, 30, 1.6); prismBurst(x, y, cell, 14, 1.3); }); },
  });
  F.FIN.splashfin = k => { add({ type: 'surf', cell: k.cell, dur: 3.4, dir: 1 }); add({ type: 'bow', x: k.cx, y: k.cy + k.cell, cell: k.cell, dur: 5, r: 4 }); k.fw(['#6ad4ff', '#ffe08a', '#ff8ac0', '#ffffff'], 8); k.rain('drop', AQ, 40, () => ({ add: false })); later(900, () => { for (let i = 0; i < 26; i++) later(i * 70, () => bubP(rnd(k.B.x0, k.B.x1), k.B.y1, k.cell, { vy: -rnd(70, 150), size: k.cell * rnd(0.08, 0.18), life: 2.6 })); }); later(1400, () => k.rain('emoji', ['#ffffff'], 16, () => ({ txt: pk(['🏖️', '🍉', '🐤', '🐬', '🍦']), add: false }))); };
  Object.assign(F.AMBS, {
    poolAir: (r, c, cell) => Math.random() < 0.45 ? { x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(9, 20), shape: 'bubble', col: '#d8f4ff', size: cell * rnd(0.03, 0.07), life: rnd(3.5, 5.5), a: 0.5, wob: 10, wf: 1.2 } : { x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: rnd(-5, 5), shape: 'star', col: pk(['#c8f2ff', '#ffffff', '#ffe9a0']), size: cell * rnd(0.02, 0.04), life: rnd(1.6, 3), a: 0.7, tw: 1 },
  });
  Object.assign(F.SIG, {
    poolSig(g, R, t, c) {   // 물결 고리 세 겹 + 비치볼 무늬
      for (let k = 0; k < 3; k++) { const r0 = R * (1 - k * 0.2); g.lineWidth = R * (0.035 - k * 0.008); g.strokeStyle = c; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = r0 + Math.sin(a * 8 + t * (k % 2 ? -1.2 : 1.2)) * R * 0.025; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
      g.save(); g.rotate(t * 0.25); g.lineWidth = R * 0.025; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.5) * R * 0.25, Math.sin(a + 0.5) * R * 0.25, Math.cos(a) * R * 0.42, Math.sin(a) * R * 0.42); g.stroke(); } g.beginPath(); g.arc(0, 0, R * 0.42, 0, 7); g.stroke(); g.restore();
    },
  });
  Object.assign(F.PAD, {   // 받침: 줄무늬 튜브
    tubePad(g, R, c) { for (let i = 0; i < 12; i++) { g.strokeStyle = i % 2 ? '#ffffff' : c; g.lineWidth = R * 0.2; g.beginPath(); g.arc(0, 0, R * 0.86, i / 12 * TAU, (i + 1.02) / 12 * TAU); g.stroke(); } },
  });
  Object.assign(F.IDLE, { dripIdle: (x, y, c, cell) => { if (Math.random() < 0.5) bubP(x + rnd(-10, 10), y - cell * 0.1, cell, { size: cell * 0.05, a: 0.8 }); else dropP(x + rnd(-10, 10), y - cell * 0.2, cell, { size: cell * 0.035, vy: -rnd(30, 60), ay: 260 }); } });
  Object.assign(F.DEP, { rippleLeave: (x, y, c, cell) => { rip(x, y, cell, 2, 0.7); splashUp(x, y + cell * 0.15, cell, 7, 0.7); } });
  Object.assign(F.LAND, { splashLand: (x, y, c, cell) => { rip(x, y, cell, 2, 0.85); splashUp(x, y + cell * 0.2, cell, 9, 0.75); } });
  Object.assign(F.DIE, { washedOut: (x, y, c, cell) => { rip(x, y, cell, 2, 0.8); for (let i = 0; i < 10; i++) later(i * 70, () => bubP(x + rnd(-0.35, 0.35) * cell, y, cell, { vy: -rnd(50, 100) })); say(x, y - cell * 0.55, '꼬르륵…', '#c8ecff', 0.32); } });
  F.GUARD.parasol = { pat: 'water', col: '#6ad4ff', fx: 'parasolFx', word: '파라솔 방어!' };
  F.GFX.parasolFx = (x, y, c, cell) => { add({ type: 'umb', x, y: y - cell * 0.5, cell, dur: 1.5 }); splashUp(x, y - cell * 0.5, cell, 10, 0.9); };
  Object.assign(MJ.ThemeFX.THEMES, {
    splash: { col: ['#6ad4ff', '#ffe08a'], amb: 'poolAir', sigil: 'poolSig',
      trail: { K: 'waterTrail', R: 'waterTrail', C: 'balloonTrail', H: 'foamTrail', E: 'bubbleTrail', A: 'waterTrail', P: 'duckTrail' },
      hit: { K: 'tidalCrash', R: 'geyserHit', C: 'balloonPop', H: 'whirlHit', E: 'bubblePop', A: 'rapidSplash', P: 'duckSplash' }, chk: 'bubbleJail', fin: 'splashfin', ult: 'splashUlt',
      words: { cap: ['첨벙!', '명중! 흠뻑 젖었지?', '시원하지?'], chk: ['물벼락 간다, 장군!', '비눗방울 감옥!'], win: ['올여름의 주인공은 우리!'], ult: ['슈퍼 스플래시!', '무지개 대파도!'], combo: ['연속 물총!'] } },
  });
  F.P_COL.splash = SPC;
  MJ.ThemeFX.EXTRA.splash = { pad: 'tubePad', pc: null, dep: 'rippleLeave', land: { all: 'splashLand' }, die: 'washedOut', guard: 'parasol', idle: 'dripIdle' };
  /* ---------- 부품 붙이기: 한복 선녀단 (v4.69) ----------
     시트 이펙트(봉황·쌍검·음파 꽃·학 소용돌이·구름 용·모란·초롱 폭죽)를 크게 + 오방색 비단·꽃잎·깃털.
     세 번째 잡기마다 보름달 아래 일곱 선녀가 손잡고 도는 '강강술래' */
  const HBC = { K: '#ffb43a', R: '#ff6a5a', C: '#b88aff', H: '#7ad8ff', E: '#ffe6a8', A: '#ff9ab8', P: '#ffa84a' };
  const SAEK = ['#e8384a', '#ffc83a', '#ffffff', '#3a6ae8', '#ff8ab0'], BLOS = ['#ff9ab8', '#ffc8d8', '#ff7a98', '#fff0f4'];
  const hbx = (x, y, cell, t, an, o) => wet(x, y, cell, t, an, Object.assign({ sk: 'hanbok' }, o || {}));
  const blosP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'petal', col: pk(BLOS), size: cell * rnd(0.05, 0.09), vx: rnd(-40, 40), vy: -rnd(20, 70), ay: 60, wob: 16, vr: rnd(-3, 3), add: false, life: rnd(0.9, 1.6) }, o || {}));
  const plumeP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'feather', col: pk(['#ffffff', '#d8f4ff', '#eaf6ff']), size: cell * rnd(0.08, 0.14), vx: rnd(-30, 30), vy: -rnd(10, 50), ay: 40, wob: 18, vr: rnd(-2, 2), add: false, life: rnd(1, 1.7) }, o || {}));
  const scatter = (mk, x, y, cell, n, v0, v1, up) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(v0, v1); mk(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), drag: 1.3 }); } };
  const beat = (rd, n) => { try { rd && rd.shake(n); } catch (e) {} };
  Object.assign(F.TRAIL, {
    phoenixTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'flame', col: pk(['#ffb43a', '#ff7a2a']), size: cell * rnd(0.07, 0.12), vy: -rnd(20, 60), life: 0.55 }); if (k % 3 === 0) plumeP(x, y, cell, { col: pk(['#ffd86a', '#ffb43a']) }); },
    silkTrail: (x, y, c, cell, k) => { P({ x, y: y + Math.sin(k * 0.9) * cell * 0.16, shape: 'glow', col: SAEK[k % 5], size: cell * 0.085, life: 0.6 }); if (k % 4 === 0) blosP(x, y, cell); },
    stringTrail: (x, y, c, cell, k) => { if (k % 2) P({ x: x + rnd(-6, 6), y, shape: 'note', txt: pk(['♪', '♫']), col: pk(['#d8b8ff', '#b88aff', '#ffffff']), size: cell * rnd(0.09, 0.13), vy: -rnd(30, 60), wob: 12, life: 0.9 }); else P({ x, y, shape: 'glow', col: c, size: cell * 0.06, life: 0.4 }); },
    plumeTrail: (x, y, c, cell, k) => { if (k % 2) plumeP(x, y, cell); else P({ x, y, shape: 'glow', col: '#c8f0ff', size: cell * 0.07, life: 0.5 }); },
    moonTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: k % 2 ? '#fff0c0' : '#a8c0ff', size: cell * 0.08, vy: -rnd(5, 25), life: 0.7 }); },
    blossomTrail: (x, y, c, cell, k) => { blosP(x, y, cell); if (k % 2) blosP(x, y, cell, { size: cell * 0.045 }); },
    lanternTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: pk(['#ffb43a', '#ff8a5a', '#8ab0ff']), size: cell * rnd(0.05, 0.09), vy: -rnd(20, 50), wob: 10, life: 0.8 }); },
  });
  Object.assign(HIT, {
    phoenixSlash(x, y, c, cell, k) { hbx(x, y, cell, 'K', 'boom2', { s: 3.7, dur: 1.15 }); later(140, () => hbx(x, y, cell, 'K', 'boom3', { s: 2.4, dur: 0.8 })); S({ type: 'flash', x, y, col: '#ffe0a0', dur: 0.5, r: 1.9 }); for (let i = 0; i < 12; i++) plumeP(x, y, cell, { col: pk(['#ffd86a', '#ff9a3a', '#ff6a3a']), vx: rnd(-170, 170), vy: -rnd(60, 220), ay: 170 }); beat(k && k.rd, 5); say(x, y - cell * 0.75, '봉황무!', '#ffe0a0', 0.44); },
    twinBlade(x, y, c, cell, k) { [[-0.75, '#ffffff'], [0.75, '#ff8a6a'], [0.05, '#ffe0c0']].forEach(([ang, col], i) => later(i * 110, () => S({ type: 'slash', x, y, ang, col, dur: 0.4, len: 2, w: 0.1 }))); later(230, () => { hbx(x, y, cell, 'R', 'boom2', { s: 3.2, dur: 0.85 }); beat(k && k.rd, 4); }); later(120, () => hbx(x, y, cell, 'R', 'boom3', { s: 2.6, dur: 0.75, spin: 3 })); scatter(blosP, x, y, cell, 9, 80, 190, 30); say(x, y - cell * 0.75, '휘잉— 챙!', '#ffd8c8', 0.4); },
    stringWave(x, y, c, cell) { for (let i = 0; i < 4; i++) ringS(x, y, i % 2 ? '#ffffff' : '#b88aff', cell, 0.8 + i * 0.42, { t0: now() + i * 0.1 }); later(160, () => hbx(x, y, cell, 'C', 'boom2', { s: 3, dur: 1 })); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; P({ x, y, shape: 'note', txt: pk(['♪', '♫', '♬']), col: pk(['#e0c8ff', '#b88aff', '#ffffff']), size: cell * 0.15, vx: Math.cos(a) * 130, vy: Math.sin(a) * 100, drag: 1.2, life: 1.2 }); } say(x, y - cell * 0.75, '둥— 당!', '#e0c8ff', 0.4); },
    craneWind(x, y, c, cell) { hbx(x, y, cell, 'H', 'boom2', { s: 3.4, dur: 1.2, spin: 2.6, flat: 0.66 }); later(120, () => hbx(x, y, cell, 'H', 'boom', { s: 2.5, dur: 0.8 })); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; plumeP(x + Math.cos(a) * cell * 0.4, y + Math.sin(a) * cell * 0.25, cell, { vx: -Math.sin(a) * 170, vy: Math.cos(a) * 100 - 50, drag: 0.8 }); } say(x, y - cell * 0.75, '훨훨!', '#d8f4ff', 0.4); },
    moonJar(x, y, c, cell, k) { S({ type: 'flash', x, y, col: '#fff4d0', dur: 0.6, r: 2.1 }); hbx(x, y, cell, 'E', 'boom', { s: 2.8, dur: 0.85 }); later(260, () => { hbx(x, y - cell * 0.45, cell, 'E', 'boom2', { s: 3.5, dur: 1.15 }); beat(k && k.rd, 5); }); burst(x, y, 12, { p: { shape: 'shard', size: cell * 0.08, vr: 8, ay: 320, add: false }, f: () => ({ col: pk(['#ffffff', '#f4eee0', '#d8e0f0']) }), v0: 120, v1: 250, l0: 0.6, l1: 1 }); say(x, y - cell * 0.75, '쨍그랑!', '#fff4d0', 0.42); },
    peonyBloom(x, y, c, cell) { hbx(x, y, cell, 'A', 'boom', { s: 2.6, dur: 0.6 }); later(200, () => { hbx(x, y, cell, 'A', 'boom2', { s: 3.3, dur: 1.1, spin: 0.5 }); S({ type: 'flash', x, y, col: '#ffd0dc', dur: 0.5, r: 1.8 }); }); scatter(blosP, x, y, cell, 20, 70, 210, 20); say(x, y - cell * 0.75, '촤르륵!', '#ffd0dc', 0.4); },
    lanternPop(x, y, c, cell) { hbx(x, y, cell, 'P', 'boom2', { s: 2.9, dur: 1 }); SAEK.slice(0, 4).forEach((col, i) => later(120 + i * 90, () => burst(x + rnd(-0.6, 0.6) * cell, y + rnd(-0.6, 0.2) * cell, 7, { p: { shape: 'spark', size: cell * 0.06, ay: 130 }, f: () => ({ col }), v0: 90, v1: 170, l0: 0.45, l1: 0.8 }))); say(x, y - cell * 0.75, '팡! 히히!', '#ffe0a0', 0.38); },
  });
  Object.assign(F.CHK, {
    silkKnot(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#1a0410', a: 0.2, dur: 2.2 }); add({ type: 'knot', x, y, cell, dur: 2.3 }); for (let i = 0; i < 12; i++) later(i * 90, () => blosP(x + rnd(-1.2, 1.2) * cell, y + rnd(-0.9, 0.3) * cell, cell)); later(1250, () => { hbx(x, y - cell * 0.2, cell, 'K', 'boom2', { s: 4, dur: 1.1, a: 0.85 }); S({ type: 'flash', x, y, col: '#ffe0a0', dur: 0.5, r: 2 }); ringS(x, y, '#ffb43a', cell, 1.9); beat(rd, 5); }); },
  });
  Object.assign(F.ULT, {
    hanbokUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#1a0410', a: 0.24, dur: 2 }); S({ type: 'rays', x, y, col: '#ffd08a', dur: 1.8, R: 3, a: 0.32 }); add({ type: 'silk', x, y, cell, dur: 2 }); [-1, 1].forEach((d, i) => later(200 + i * 180, () => hbx(x + d * cell * 1.1, y - cell * 0.1, cell, 'K', 'trail', { s: 3.6, dur: 0.9, flip: d < 0 }))); later(620, () => { hbx(x, y - cell * 0.35, cell, 'K', 'boom2', { s: 5.2, dur: 1.4 }); S({ type: 'flash', x, y, col: '#ffe8b0', dur: 0.6, r: 2.6 }); scatter(blosP, x, y, cell, 26, 120, 300, 40); for (let i = 0; i < 3; i++) ringS(x, y, SAEK[i], cell, 1.6 + i * 0.6, { t0: now() + i * 0.12 }); beat(k && k.rd, 6); }); },
  });
  F.FIN.hanbokfin = k => { const y = k.cy; add({ type: 'moon', x: k.cx, y: y - k.cell * 0.2, dur: 6, big: true }); add({ type: 'gang', x: k.cx, y, cell: k.cell, dur: 6, R: 2.7 }); k.rain('petal', BLOS, 60, () => ({ wob: 18, add: false })); k.fw(['#ffc83a', '#e8384a', '#8ab0ff', '#ffffff'], 7); for (let i = 0; i < 14; i++) later(i * 230, () => add({ type: 'lamp', x: rnd(k.B.x0, k.B.x1), y: k.B.y1, cell: k.cell, dur: 4.4, h: (k.B.y1 - k.B.y0) * rnd(0.7, 1.1), col: SAEK[i % 2 ? 0 : 3], w: rnd(-20, 20) })); };
  Object.assign(F.AMBS, {
    blossomAir: (r, c, cell) => Math.random() < 0.6 ? { x: rnd(r.x0, r.x1), y: r.y0, vx: rnd(4, 14), vy: rnd(12, 24), shape: 'petal', col: pk(BLOS), size: cell * rnd(0.03, 0.055), life: rnd(4, 6), a: 0.6, wob: 14, wf: 1.1, vr: rnd(-1, 1) } : { x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(4, 10), shape: 'glow', col: pk(['#ffd08a', '#ffb8c8', '#c8d8ff']), size: cell * rnd(0.03, 0.05), life: rnd(2.5, 4), a: 0.5, tw: 1 },
  });
  Object.assign(F.SIG, {
    lotusSig(g, R, t, c) {   // 연꽃 문양: 두 겹 꽃잎 + 구름무늬 고리
      g.strokeStyle = c; for (let k = 0; k < 2; k++) { const n = 8, r0 = R * (k ? 0.3 : 0.44), r1 = R * (k ? 0.6 : 0.9); g.save(); g.rotate(t * (k ? -0.18 : 0.14) + k * Math.PI / n); g.lineWidth = R * (k ? 0.02 : 0.03); g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, w = Math.PI / n * 0.92; g.moveTo(Math.cos(a - w) * r0, Math.sin(a - w) * r0); g.quadraticCurveTo(Math.cos(a - w * 0.8) * r1 * 0.86, Math.sin(a - w * 0.8) * r1 * 0.86, Math.cos(a) * r1, Math.sin(a) * r1); g.quadraticCurveTo(Math.cos(a + w * 0.8) * r1 * 0.86, Math.sin(a + w * 0.8) * r1 * 0.86, Math.cos(a + w) * r0, Math.sin(a + w) * r0); } g.stroke(); g.restore(); }
      g.lineWidth = R * 0.025; g.beginPath(); g.arc(0, 0, R * 0.2, 0, 7); g.moveTo(R, 0); g.arc(0, 0, R, 0, 7); g.stroke();
    },
  });
  Object.assign(F.PAD, {   // 받침: 색동 고리
    saekdongPad(g, R, c) { for (let i = 0; i < 15; i++) { g.strokeStyle = SAEK[i % 5]; g.lineWidth = R * 0.15; g.beginPath(); g.arc(0, 0, R * 0.88, i / 15 * TAU, (i + 1.03) / 15 * TAU); g.stroke(); } g.strokeStyle = c; g.lineWidth = R * 0.04; g.beginPath(); g.arc(0, 0, R * 0.98, 0, 7); g.stroke(); },
  });
  Object.assign(F.IDLE, { blossomIdle: (x, y, c, cell) => { if (Math.random() < 0.65) blosP(x + rnd(-10, 10), y - cell * 0.15, cell, { size: cell * 0.04, vy: -rnd(15, 35) }); else P({ x: x + rnd(-8, 8), y: y - cell * 0.1, shape: 'glow', col: c, size: cell * 0.05, vy: -rnd(15, 30), life: 1 }); } });
  Object.assign(F.DEP, { silkLeave: (x, y, c, cell) => { const t = Object.keys(HBC).find(k => HBC[k] === c); if (t && !'HCE'.includes(t)) hbx(x, y, cell, t, 'trail', { s: 2.1, dur: 0.65, a: 0.85 }); ringS(x, y + cell * 0.2, c, cell, 0.75, { sq: 0.4 }); for (let i = 0; i < 5; i++) blosP(x, y + cell * 0.15, cell); } });
  Object.assign(F.LAND, { blossomLand: (x, y, c, cell) => { ringS(x, y + cell * 0.22, c, cell, 0.85, { sq: 0.4 }); ringS(x, y + cell * 0.22, '#ffffff', cell, 0.6, { sq: 0.4, t0: now() + 0.08 }); for (let i = 0; i < 8; i++) blosP(x, y + cell * 0.2, cell, { vx: rnd(-110, 110), vy: -rnd(20, 90) }); } });
  Object.assign(F.DIE, { heavenward: (x, y, c, cell) => { S({ type: 'rays', x, y, col: '#fff0d0', dur: 1.2, R: 1.5, a: 0.3 }); for (let i = 0; i < 12; i++) later(i * 65, () => (i % 3 ? blosP : plumeP)(x + rnd(-0.35, 0.35) * cell, y, cell, { vy: -rnd(70, 130), ay: 0 })); say(x, y - cell * 0.55, '하늘로…', '#ffe0ea', 0.32); } });
  F.GUARD.silkscreen = { pat: 'fan', col: '#ffb43a', fx: 'silkFx', word: '열두 폭 병풍!' };
  F.GFX.silkFx = (x, y, c, cell) => { add({ type: 'silk', x, y, cell, dur: 1.5, small: true }); for (let i = 0; i < 10; i++) blosP(x + rnd(-0.7, 0.7) * cell, y, cell); };
  Object.assign(MJ.ThemeFX.THEMES, {
    hanbok: { col: ['#ffb43a', '#ff9ab8'], amb: 'blossomAir', sigil: 'lotusSig',
      trail: { K: 'phoenixTrail', R: 'silkTrail', C: 'stringTrail', H: 'plumeTrail', E: 'moonTrail', A: 'blossomTrail', P: 'lanternTrail' },
      hit: { K: 'phoenixSlash', R: 'twinBlade', C: 'stringWave', H: 'craneWind', E: 'moonJar', A: 'peonyBloom', P: 'lanternPop' }, chk: 'silkKnot', fin: 'hanbokfin', ult: 'hanbokUlt',
      words: { cap: ['꽃잎처럼 지거라!', '얼쑤!', '고운 춤사위!'], chk: ['오색 매듭, 장군!', '봉황이 내려온다!'], win: ['달빛 아래, 우리의 춤!'], ult: ['봉황의 춤!', '천상의 군무!'], combo: ['얼씨구!'] } },
  });
  F.P_COL.hanbok = HBC;
  MJ.ThemeFX.EXTRA.hanbok = { pad: 'saekdongPad', pc: null, dep: 'silkLeave', land: { all: 'blossomLand' }, die: 'heavenward', guard: 'silkscreen', idle: 'blossomIdle' };
  /* ---------- 부품 붙이기: 유성 각성 이웃들 (v4.80) ----------
     평소(meteor): 밀가루·나무 상자·폭죽·편지·종이비행기·가위·창 — 소박한 이웃의 물건
     각성(meteorw): 유성창 불꽃·용암·분홍 유성포·번개 편지·별잉크·붉은 재단·뇌전 — 시트의 큰 이펙트 + 떨어지는 유성
     평소 ↔ 각성은 dual.js 가 판 점수로 정하고, 바뀌는 장면의 그림·소리는 아래 dual() */
  const MTC = { K: '#ffe0b0', R: '#d8a060', C: '#ffa03a', H: '#f0e0b8', E: '#e8c890', A: '#dce6f4', P: '#9cc8f0' }, MWC = { K: '#ff9a2a', R: '#ff5a2a', C: '#ff5ad8', H: '#5ac8ff', E: '#8a7aff', A: '#ff3a4a', P: '#4ab8ff' }, STARC = ['#ffd86a', '#ffb43a', '#fff4d0', '#ff8a3a'];
  const mtx = (x, y, cell, t, an, o) => wet(x, y, cell, t, an, Object.assign({ sk: 'meteor' }, o || {})), mwx = (x, y, cell, t, an, o) => wet(x, y, cell, t, an, Object.assign({ sk: 'meteorw' }, o || {}));
  const emberP = (x, y, cell, c, o) => P(Object.assign({ x, y, shape: 'glow', col: c || pk(STARC), size: cell * rnd(0.04, 0.08), vx: rnd(-40, 40), vy: -rnd(20, 80), life: rnd(0.6, 1.1) }, o || {}));
  const slipP = (x, y, cell, o) => P(Object.assign({ x, y, shape: 'paper', col: pk(['#fffaf0', '#f0e4c8', '#ffffff']), size: cell * rnd(0.06, 0.1), vx: rnd(-60, 60), vy: -rnd(30, 90), ay: 110, wob: 14, vr: rnd(-3, 3), add: false, life: rnd(0.9, 1.5) }, o || {}));
  const chipP = (x, y, cell, c, o) => P(Object.assign({ x, y, shape: 'chip', col: pk(c), size: cell * rnd(0.05, 0.09), vx: rnd(-150, 150), vy: -rnd(60, 190), ay: 380, vr: rnd(-8, 8), add: false, life: rnd(0.6, 1) }, o || {}));
  const zapP = (x, y, cell, c) => { for (let i = 0; i < 7; i++) { const a = rnd(0, TAU), v = rnd(120, 240); P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, shape: 'spark', col: i % 2 ? '#ffffff' : c, size: cell * 0.06, life: rnd(0.25, 0.5) }); } };
  const starfall = (x, y, cell, c, o) => add(Object.assign({ type: 'fallstar', x, y, c, cell, dur: 0.95, z: 1 }, o || {}));
  Object.assign(F.TRAIL, {
    flourTrail: (x, y, c, cell, k) => { P({ x, y: y + cell * 0.15, shape: 'dot', col: pk(['#ffffff', '#fff4e0']), size: cell * rnd(0.03, 0.06), vx: rnd(-20, 20), vy: -rnd(10, 40), add: false, a: 0.7, life: 0.7 }); },
    crateTrail: (x, y, c, cell, k) => { P({ x, y: y + cell * 0.24, shape: 'smoke', col: '#c8b090', size: cell * 0.1, vy: -rnd(8, 24), add: false, a: 0.4, life: 0.6 }); if (k % 4 === 0) chipP(x, y + cell * 0.2, cell, ['#b08048', '#8a5c30'], { vx: rnd(-40, 40), vy: -rnd(40, 90), life: 0.5 }); },
    fuseTrail: (x, y, c, cell, k) => { emberP(x, y, cell, pk(['#ffb43a', '#fff0b0', '#ff7a3a'])); },
    mailTrail: (x, y, c, cell, k) => { if (k % 2) slipP(x, y, cell, { size: cell * 0.055 }); },
    pageTrail: (x, y, c, cell, k) => { if (k % 2) slipP(x, y, cell, { size: cell * 0.07, vy: -rnd(10, 40), ay: 50 }); },
    threadTrail: (x, y, c, cell, k) => { P({ x, y: y + Math.sin(k * 0.8) * cell * 0.15, shape: 'glow', col: k % 2 ? '#ff6a7a' : '#ffffff', size: cell * 0.05, life: 0.6 }); },
    spearTrail: (x, y, c, cell, k) => { P({ x, y: y + cell * 0.22, shape: 'smoke', col: '#c8c0b0', size: cell * 0.08, add: false, a: 0.35, life: 0.5 }); if (k % 3 === 0) P({ x, y, shape: 'spark', col: '#d8ecff', size: cell * 0.05, vx: rnd(-60, 60), vy: -40, life: 0.3 }); },
    cometTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'flame', col: pk(['#ff9a2a', '#ffd86a']), size: cell * rnd(0.09, 0.14), vy: -rnd(20, 60), life: 0.6 }); if (k % 2) emberP(x, y, cell); },
    magmaTrail: (x, y, c, cell, k) => { P({ x, y: y + cell * 0.15, shape: 'flame', col: '#ff5a2a', size: cell * rnd(0.09, 0.13), vy: -rnd(20, 50), life: 0.5 }); if (k % 3 === 0) chipP(x, y + cell * 0.2, cell, ['#4a3430', '#2e2220'], { vx: rnd(-50, 50), vy: -rnd(60, 130), life: 0.55 }); },
    novaTrail: (x, y, c, cell, k) => { P({ x, y, shape: k % 3 ? 'glow' : 'star', col: pk(['#ff5ad8', '#ffb0f0', '#c86aff']), size: cell * rnd(0.05, 0.09), vy: -rnd(10, 50), life: 0.7 }); },
    boltTrail: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: c, size: cell * 0.09, life: 0.4 }); if (k % 2) P({ x, y, vx: rnd(-130, 130), vy: rnd(-90, 60), drag: 3, shape: 'spark', col: '#ffffff', size: cell * 0.05, life: 0.28 }); },
    inkstarTrail: (x, y, c, cell, k) => { P({ x: x + rnd(-5, 5), y, shape: 'dot', col: pk(['#2a2470', '#4a3ab0', '#1a1648']), size: cell * rnd(0.04, 0.08), add: false, a: 0.75, vy: -rnd(5, 25), life: 0.8 }); if (k % 2) P({ x, y, shape: 'glow', col: pk(['#a89aff', '#ffffff']), size: cell * 0.05, life: 0.7, tw: 1 }); },
    redthreadTrail: (x, y, c, cell, k) => { for (let q = -1; q < 2; q += 2) P({ x, y: y + Math.sin(k * 0.7) * q * cell * 0.2, shape: 'glow', col: '#ff3a4a', size: cell * 0.065, life: 0.55 }); },
  });
  Object.assign(HIT, {
    flourPop(x, y, c, cell, k) { mtx(x, y, cell, 'K', 'boom', { s: 2.9, dur: 0.9 }); for (let i = 0; i < 12; i++) P({ x, y, shape: 'dot', col: '#fff8ea', size: cell * rnd(0.03, 0.07), vx: rnd(-150, 150), vy: -rnd(20, 150), ay: 160, add: false, a: 0.85, life: rnd(0.6, 1.1) }); say(x, y - cell * 0.75, '철퍽!', '#fff0d8', 0.34); },
    crateSmash(x, y, c, cell, k) { mtx(x, y, cell, 'R', 'boom', { s: 3, dur: 0.9 }); for (let i = 0; i < 12; i++) chipP(x, y, cell, ['#c8965a', '#a06c38', '#7a4c24']); ringS(x, y + cell * 0.2, '#e8c8a0', cell, 1.2, { sq: 0.4 }); beat(k && k.rd, 5); say(x, y - cell * 0.75, '우지끈!', '#f0d0a0', 0.42); },
    rocketPop(x, y, c, cell, k) { mtx(x, y, cell, 'C', 'boom', { s: 3.1, dur: 1 }); later(150, () => burst(x + cell * 0.5, y - cell * 0.4, 9, { p: { shape: 'spark', size: cell * 0.06, ay: 120 }, f: () => ({ col: pk(['#ffb43a', '#fff0b0', '#ff7a3a']) }), v0: 90, v1: 190, l0: 0.4, l1: 0.8 })); say(x, y - cell * 0.75, '펑! 명중~!', '#ffd890', 0.4); },
    mailStorm(x, y, c, cell) { mtx(x, y, cell, 'H', 'boom', { s: 2.9, dur: 0.95 }); for (let i = 0; i < 12; i++) slipP(x, y, cell, { vx: rnd(-170, 170), vy: -rnd(40, 180) }); say(x, y - cell * 0.75, '속달이요!', '#fff0d0', 0.4); },
    pageBurst(x, y, c, cell) { mtx(x, y, cell, 'E', 'boom', { s: 2.9, dur: 0.95 }); for (let i = 0; i < 9; i++) slipP(x, y, cell, { size: cell * 0.1, vx: rnd(-140, 140), vy: -rnd(30, 150) }); say(x, y - cell * 0.75, '정숙하시오!', '#f4e4c0', 0.38); },
    scissorSnip(x, y, c, cell) { [[-0.6], [0.6]].forEach(([a], i) => later(i * 90, () => S({ type: 'slash', x, y, ang: a, col: '#ffffff', dur: 0.35, len: 1.7, w: 0.08 }))); mtx(x, y, cell, 'A', 'boom', { s: 2.5, dur: 0.7 }); later(120, () => mtx(x, y, cell, 'A', 'boom3', { s: 2.4, dur: 0.7 })); say(x, y - cell * 0.75, '싹둑!', '#e8f0ff', 0.42); },
    spearThrust(x, y, c, cell, k) { mtx(x, y, cell, 'P', 'boom', { s: 2.5, dur: 0.75 }); later(80, () => mtx(x, y, cell, 'P', 'boom3', { s: 2.4, dur: 0.7 })); say(x, y - cell * 0.75, '이야압!', '#d8ecff', 0.4); },
    cometSpear(x, y, c, cell, k) { starfall(x, y, cell, '#ffb43a', { dur: 0.42 }); later(260, () => { mwx(x, y, cell, 'K', 'boom', { s: 3.9, dur: 1.1 }); S({ type: 'flash', x, y, col: '#ffe0a0', dur: 0.5, r: 2.1 }); beat(k && k.rd, 7); for (let i = 0; i < 12; i++) chipP(x, y, cell, ['#ffb43a', '#6a3a1a', '#ff7a2a']); }); mwx(x, y, cell, 'K', 'boom3', { s: 3.2, dur: 0.7 }); later(380, () => ringS(x, y, '#ffb43a', cell, 1.9)); say(x, y - cell * 0.75, '유성창 낙하!', '#ffe0a0', 0.44); },
    magmaFist(x, y, c, cell, k) { mwx(x, y, cell, 'R', 'boom3', { s: 3, dur: 0.7 }); later(160, () => { mwx(x, y - cell * 0.3, cell, 'R', 'boom', { s: 3.8, dur: 1.15 }); beat(k && k.rd, 8); S({ type: 'flash', x, y, col: '#ffb070', dur: 0.45, r: 1.9 }); for (let i = 0; i < 14; i++) chipP(x, y, cell, ['#3a2a28', '#ff6a2a', '#5a3a30']); }); say(x, y - cell * 0.75, '용암 강타!', '#ffc090', 0.44); },
    novaBlast(x, y, c, cell, k) { mwx(x, y, cell, 'C', 'boom', { s: 3.8, dur: 1.1 }); [[-0.9, -0.5], [0.85, -0.35], [0.1, -0.95]].forEach(([a, b], i) => later(140 + i * 110, () => { mwx(x + a * cell, y + b * cell, cell, 'C', 'boom', { s: 2, dur: 0.8 }); })); S({ type: 'flash', x, y, col: '#ffc0f4', dur: 0.45, r: 2 }); beat(k && k.rd, 5); say(x, y - cell * 0.75, '삼연 유성포!', '#ffd0f6', 0.42); },
    thunderMail(x, y, c, cell, k) { S({ type: 'beam', x, y, col: '#9ae0ff', dur: 0.5, w: 0.5 }); mwx(x, y, cell, 'H', 'boom', { s: 3.6, dur: 0.95 }); zapP(x, y, cell, c); later(180, () => zapP(x, y, cell, c)); ringS(x, y, '#aee6ff', cell, 1.6); beat(k && k.rd, 5); say(x, y - cell * 0.75, '번개 속달!', '#d0f0ff', 0.42); },
    inkGalaxy(x, y, c, cell, k) { S({ type: 'shade', col: '#0a0620', a: 0.22, dur: 1.3 }); mwx(x, y, cell, 'E', 'boom', { s: 3.9, dur: 1.25, spin: 2.2 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; P({ x: x + Math.cos(a) * cell, y: y + Math.sin(a) * cell * 0.7, vx: -Math.sin(a) * 120 - Math.cos(a) * 60, vy: Math.cos(a) * 90 - Math.sin(a) * 40, shape: i % 2 ? 'glow' : 'star', col: pk(['#a89aff', '#ffffff', '#6a8aff']), size: cell * 0.07, life: 0.9 }); } say(x, y - cell * 0.75, '별잉크 소용돌이!', '#d8d0ff', 0.42); },
    redCut(x, y, c, cell, k) { [[-0.78, '#ff5a6a'], [0.78, '#ff5a6a'], [0, '#ffffff']].forEach(([a, col], i) => later(i * 100, () => S({ type: 'slash', x, y, ang: a, col, dur: 0.4, len: 2.3, w: 0.11 }))); later(220, () => { mwx(x, y, cell, 'A', 'boom', { s: 3.6, dur: 0.95 }); beat(k && k.rd, 5); }); later(90, () => mwx(x, y, cell, 'A', 'boom3', { s: 3, dur: 0.75 })); say(x, y - cell * 0.75, '붉은 재단!', '#ffc0c8', 0.44); },
    stormAxe(x, y, c, cell, k) { mwx(x, y, cell, 'P', 'boom3', { s: 3, dur: 0.7 }); later(130, () => { mwx(x, y, cell, 'P', 'boom', { s: 3.4, dur: 0.95 }); zapP(x, y, cell, c); beat(k && k.rd, 5); }); say(x, y - cell * 0.75, '뇌전 도끼!', '#c8ecff', 0.42); },
  });
  Object.assign(F.CHK, {
    neighborCall(x, y, c, cell, B, mover, rd) { for (let i = 0; i < 3; i++) ringS(x, y, i % 2 ? '#ffffff' : '#ffd890', cell, 1.1 + i * 0.4, { t0: now() + i * 0.16 }); ['K', 'C', 'H', 'E'].forEach((t, i) => later(200 + i * 130, () => { const a = i / 4 * TAU + 0.7; mtx(x + Math.cos(a) * cell * 1.1, y + Math.sin(a) * cell * 0.75, cell, t, 'boom', { s: 1.8, dur: 0.7 }); })); },
    starLock(x, y, c, cell, B, mover, rd) { S({ type: 'shade', col: '#0a0414', a: 0.26, dur: 2.2 }); add({ type: 'orbit', x, y, cell, dur: 2.2 }); starfall(x, y, cell, '#ffb43a', { dur: 0.8, z: 1.9, t0: now() + 0.35 }); later(1000, () => { mwx(x, y, cell, 'K', 'boom', { s: 4.6, dur: 1.2, a: 0.9 }); S({ type: 'flash', x, y, col: '#ffe0a0', dur: 0.5, r: 2.4 }); ringS(x, y, '#ffb43a', cell, 2.2); beat(rd, 7); }); },
  });
  Object.assign(F.ULT, {
    neighborUlt(x, y, c, cell, k) { S({ type: 'rays', x, y, col: '#ffe0a0', dur: 1.6, R: 2.6, a: 0.32 }); 'KRCHEAP'.split('').forEach((t, i) => later(i * 95, () => { const a = i / 7 * TAU - Math.PI / 2; mtx(x + Math.cos(a) * cell * 0.9, y + Math.sin(a) * cell * 0.65, cell, t, 'boom', { s: 2.3, dur: 0.8 }); })); later(700, () => { ringS(x, y, '#ffd890', cell, 1.8); beat(k && k.rd, 5); }); },
    starfallUlt(x, y, c, cell, k) { S({ type: 'shade', col: '#0a0414', a: 0.3, dur: 2.2 }); add({ type: 'orbit', x, y, cell, dur: 2 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, d = i ? 1.2 : 0; later(i * 90, () => starfall(x + Math.cos(a) * cell * d, y + Math.sin(a) * cell * d * 0.7, cell, Object.values(MWC)[i], { dur: 0.6 })); } later(820, () => { mwx(x, y, cell, 'K', 'boom', { s: 5.4, dur: 1.4 }); mwx(x, y - cell * 0.2, cell, 'R', 'boom', { s: 4, dur: 1.2 }); S({ type: 'flash', x, y, col: '#fff0c8', dur: 0.6, r: 2.8 }); for (let i = 0; i < 3; i++) ringS(x, y, STARC[i], cell, 1.7 + i * 0.6, { t0: now() + i * 0.12 }); for (let i = 0; i < 18; i++) emberP(x, y, cell, null, { vx: rnd(-240, 240), vy: -rnd(40, 260), ay: 160 }); beat(k && k.rd, 8); }); },
  });
  F.FIN.neighborfin = k => { add({ type: 'lineup', x: k.cx, y: k.cy, cell: k.cell, dur: 6 }); S({ type: 'rays', x: k.cx, y: k.cy, col: '#ffe0a0', dur: 5, R: 6.5, a: 0.3 }); k.fw(['#ffb43a', '#ff7a3a', '#fff0b0', '#ff8ac8'], 7); k.rain('paper', ['#fffaf0', '#ffe0b0', '#b8d8ff'], 46); };
  F.FIN.starfin = k => { add({ type: 'lineup', x: k.cx, y: k.cy, cell: k.cell, dur: 6 }); S({ type: 'rays', x: k.cx, y: k.cy, col: '#ffb43a', dur: 5, R: 7, a: 0.36 }); for (let i = 0; i < 22; i++) later(i * 210, () => starfall(rnd(k.B.x0, k.B.x1), rnd(k.B.y0, k.B.y1), k.cell, pk(Object.values(MWC)), { dur: 0.9 })); k.fw(Object.values(MWC), 8); };
  Object.assign(F.AMBS, {
    villageAir: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(4, 12), shape: 'glow', col: pk(['#ffd890', '#ffe8c0', '#ffb870']), size: cell * rnd(0.025, 0.045), life: rnd(2.5, 4), a: 0.45, tw: 1 }),
    starAir: (r, c, cell) => Math.random() < 0.35 ? { x: rnd(r.x0, r.x1), y: r.y0, vx: -rnd(50, 90), vy: rnd(70, 120), shape: 'spark', col: pk(STARC), size: cell * 0.045, life: rnd(1.2, 2), a: 0.7 } : { x: rnd(r.x0, r.x1), y: r.y1, vx: rnd(-6, 6), vy: -rnd(16, 34), shape: 'glow', col: pk(['#ff9a3a', '#ffd86a', '#ff6a4a']), size: cell * rnd(0.03, 0.055), life: rnd(2, 3.4), a: 0.65, tw: 1 },
  });
  Object.assign(F.SIG, {
    hearthSig(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R * 0.95, 0, 7); g.moveTo(R * 0.62, 0); g.arc(0, 0, R * 0.62, 0, 7); g.stroke(); g.save(); g.rotate(t * 0.12); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.beginPath(); g.arc(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78, R * 0.075, 0, 7); g.stroke(); } g.restore(); },
    cometSig(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.save(); g.rotate(t * 0.3); g.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 3 / 7 * TAU; i ? g.lineTo(Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92) : g.moveTo(Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92); } g.stroke(); g.restore(); Object.values(MWC).forEach((col, i) => { const a = i / 7 * TAU - t * 0.5; g.fillStyle = col; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, R * 0.07, 0, 7); g.fill(); }); },
  });
  Object.assign(F.PAD, {
    hearthPad(g, R, c) { g.strokeStyle = '#e8c890'; g.lineWidth = R * 0.09; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = R * 0.05; g.setLineDash([R * 0.16, R * 0.12]); g.beginPath(); g.arc(0, 0, R * 0.74, 0, 7); g.stroke(); g.setLineDash([]); },
    cometPad(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.08; g.beginPath(); g.arc(0, 0, R * 0.92, 0, 7); g.stroke(); g.lineWidth = R * 0.05; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.moveTo(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62); g.lineTo(Math.cos(a + 0.16) * R * 1.08, Math.sin(a + 0.16) * R * 1.08); } g.stroke(); },
  });
  Object.assign(F.IDLE, { hearthIdle: (x, y, c, cell) => P({ x: x + rnd(-8, 8), y: y - cell * 0.1, shape: 'glow', col: '#ffe0a8', size: cell * 0.045, vy: -rnd(12, 26), life: 1 }), cometIdle: (x, y, c, cell) => { emberP(x + rnd(-10, 10), y, cell, c); if (Math.random() < 0.4) emberP(x + rnd(-12, 12), y, cell); } });
  Object.assign(F.DEP, { hearthLeave: (x, y, c, cell) => { ringS(x, y + cell * 0.2, c, cell, 0.7, { sq: 0.4 }); }, cometLeave: (x, y, c, cell) => { const t = Object.keys(MWC).find(k => MWC[k] === c); if (t && !'CHE'.includes(t)) mwx(x, y, cell, t, 'trail', { s: 2.2, dur: 0.6, a: 0.85 }); ringS(x, y + cell * 0.2, c, cell, 0.95, { sq: 0.4 }); for (let i = 0; i < 6; i++) emberP(x, y + cell * 0.15, cell, i % 2 ? c : null); } });
  Object.assign(F.LAND, { hearthLand: (x, y, c, cell) => { ringS(x, y + cell * 0.22, c, cell, 0.8, { sq: 0.4 }); for (let i = 0; i < 5; i++) P({ x, y: y + cell * 0.22, shape: 'smoke', col: '#d8c8a8', size: cell * 0.09, vx: rnd(-70, 70), vy: -rnd(5, 25), add: false, a: 0.35, life: 0.6 }); }, cometLand: (x, y, c, cell) => { ringS(x, y + cell * 0.22, c, cell, 1.05, { sq: 0.4 }); ringS(x, y + cell * 0.22, '#ffffff', cell, 0.7, { sq: 0.4, t0: now() + 0.08 }); for (let i = 0; i < 9; i++) emberP(x, y + cell * 0.2, cell, i % 2 ? c : null, { vx: rnd(-130, 130), vy: -rnd(20, 110), ay: 120 }); } });
  Object.assign(F.DIE, { goodbyeDie: (x, y, c, cell) => { for (let i = 0; i < 6; i++) later(i * 70, () => slipP(x + rnd(-0.3, 0.3) * cell, y, cell)); say(x, y - cell * 0.55, '뒷일을 부탁해…', '#ffe8c8', 0.3); }, starout: (x, y, c, cell) => { S({ type: 'beam', x, y, col: c, dur: 1, w: 0.45 }); for (let i = 0; i < 12; i++) later(i * 50, () => emberP(x + rnd(-0.35, 0.35) * cell, y, cell, i % 2 ? c : null, { vy: -rnd(90, 190), life: 1.2 })); say(x, y - cell * 0.55, '유성의 힘이… 꺼진다', '#ffd8a0', 0.3); } });
  F.GUARD.neighborWall = { pat: 'plates', col: '#ffd890', fx: 'hearthFx', word: '이웃끼리 똘똘!' }; F.GUARD.meteorWall = { pat: 'stars', col: '#ffb43a', fx: 'cometFx', word: '유성 방벽!' };
  F.GFX.hearthFx = (x, y, c, cell) => { for (let i = 0; i < 8; i++) emberP(x + rnd(-0.7, 0.7) * cell, y, cell, '#ffe0a8'); }; F.GFX.cometFx = (x, y, c, cell) => { add({ type: 'orbit', x, y, cell, dur: 1.5 }); for (let i = 0; i < 12; i++) emberP(x + rnd(-0.8, 0.8) * cell, y, cell); };
  Object.assign(MJ.ThemeFX.THEMES, {
    meteor: { col: ['#ffd890', '#9cc8f0'], amb: 'villageAir', sigil: 'hearthSig',
      trail: { K: 'flourTrail', R: 'crateTrail', C: 'fuseTrail', H: 'mailTrail', E: 'pageTrail', A: 'threadTrail', P: 'spearTrail' },
      hit: { K: 'flourPop', R: 'crateSmash', C: 'rocketPop', H: 'mailStorm', E: 'pageBurst', A: 'scissorSnip', P: 'spearThrust' }, chk: 'neighborCall', fin: 'neighborfin', ult: 'neighborUlt',
      words: { cap: ['우리 동네를 얕봤지?', '이웃의 힘이다!', '장사 방해하지 마!'], chk: ['거기 서시오, 장군!', '동네 사람 다 모였다!'], win: ['오늘 국수는 공짜다!'], ult: ['다 같이 덤벼!', '이웃 총출동!'], combo: ['손발이 척척!'] } },
    meteorw: { col: ['#ff9a2a', '#5ac8ff'], amb: 'starAir', sigil: 'cometSig',
      trail: { K: 'cometTrail', R: 'magmaTrail', C: 'novaTrail', H: 'boltTrail', E: 'inkstarTrail', A: 'redthreadTrail', P: 'boltTrail' },
      hit: { K: 'cometSpear', R: 'magmaFist', C: 'novaBlast', H: 'thunderMail', E: 'inkGalaxy', A: 'redCut', P: 'stormAxe' }, chk: 'starLock', fin: 'starfin', ult: 'starfallUlt',
      words: { cap: ['아직 끝나지 않았다!', '유성이 타오른다!', '이제부터 시작이야!'], chk: ['유성이 너를 겨눴다!', '별이 떨어진다, 장군!'], win: ['우리 동네는 우리가 지킨다!'], ult: ['유성우 강림!', '일곱 별의 일격!'], combo: ['멈추지 않는 유성!'] } },
  });
  F.P_COL.meteor = MTC; F.P_COL.meteorw = MWC;
  MJ.ThemeFX.EXTRA.meteor = { pad: 'hearthPad', pc: null, dep: 'hearthLeave', land: { all: 'hearthLand' }, die: 'goodbyeDie', guard: 'neighborWall', idle: 'hearthIdle' };
  MJ.ThemeFX.EXTRA.meteorw = { pad: 'cometPad', pc: null, dep: 'cometLeave', land: { all: 'cometLand' }, die: 'starout', guard: 'meteorWall', idle: 'cometIdle' };
  /* 평소 ↔ 각성이 바뀌는 장면 (renderer.massWake 가 부름) */
  function dual(rd, side, up, idx, ki, hit) {
    const st = rd.state, cell = rd.cell(), B = K().box(rd), cx = (B.x0 + B.x1) / 2, cy = midY(rd), T = i => (st.board[i] || {}).t, snd = (id, v) => { try { MJ.Audio.play(id, { vol: v }); } catch (e) {} };
    if (up && !hit) {   // 하늘이 어두워지고 기물마다 유성이 떨어짐
      S({ type: 'shade', col: '#08040f', a: 0.42, dur: 3 }); snd('fall_meteor', 0.8);
      idx.forEach((i, n) => { const [x, y] = xy(rd, i), king = i === ki; starfall(x, y, cell, MWC[T(i)], { dur: king ? 0.85 : 0.7, z: king ? 2.4 : 1, t0: now() + (king ? 0 : 0.1 + (n % 8) * 0.05) }); });
    } else if (up) {   // 맞는 순간 (꾸미기는 이미 각성 스킨)
      snd('awaken_meteor', 0.9); const kk = MJ.Registry.get('king', (st.loadout.kings || {})[side]), q = (kk && MJ.quotesOf(kk, 'select')) || [];
      idx.forEach((i, n) => later(n * 45, () => { const [x, y] = xy(rd, i), t = T(i); if (!t) return; mwx(x, y, cell, t, 'boom', { s: i === ki ? 4.4 : 2.5, dur: 0.95 }); ringS(x, y, MWC[t], cell, i === ki ? 2.4 : 1.2); for (let q = 0; q < (MJ.LITE ? 4 : 7); q++) emberP(x, y, cell, q % 2 ? MWC[t] : null, { vx: rnd(-120, 120), vy: -rnd(60, 220) }); }));
      if (ki >= 0) { const [x, y] = xy(rd, ki); S({ type: 'rays', x, y, col: '#ffb43a', dur: 2, R: 3.4, a: 0.42 }); S({ type: 'flash', x, y, col: '#ffe8b0', dur: 0.7, r: 3 }); add({ type: 'orbit', x, y, cell, dur: 2.2 }); }
      S({ type: 'words', x: cx, y: cy, text: '유성 각성!', col: '#ffe08a', col2: '#ff6a2a', k: 0.72, dur: 2 });
      if (kk && MJ.UI && MJ.UI.banner) MJ.UI.banner('☄️ 유성 각성!', `${kk.name}: "${q[0] || '아직 끝나지 않았다!'}"`, '#ff9a2a');
    } else {
      snd('calm_meteor', 0.7); say(cx, cy, '한숨 돌렸다 — 평소 모습으로', '#fff0d8', 0.42, 0.5);
      idx.forEach((i, n) => later(n * 45, () => { const [x, y] = xy(rd, i); ringS(x, y, '#ffe8c0', cell, 1, { sq: 0.5 }); for (let q = 0; q < 5; q++) emberP(x + rnd(-0.3, 0.3) * cell, y, cell, '#ffe0a8', { vy: -rnd(50, 120) }); }));
    }
  }
  Object.assign(MJ.ThemeFX.THEMES, {
    halloween: { col: ['#ff8a1a', '#b46aff'], amb: 'hauntair', sigil: 'moonsigil',
      trail: { K: 'batTrail', R: 'electric', C: 'witchSpark', H: 'hellfire', E: 'sandTrail', A: 'moonDust', P: 'candyTrail' },
      hit: { K: 'bloodMoon', R: 'lightningChain', C: 'potionBurst', H: 'hellSlash', E: 'bandageWrap', A: 'claws', P: 'pumpkinPop' }, chk: 'batCage', fin: 'hallowfin', ult: 'hallowUlt',
      words: { cap: ['트릭 오어 트릿!', '깜짝이야!', '으스스!'], chk: ['박쥐 떼 습격!', '피의 계약!'], win: ['핼러윈의 밤은 우리 것!'], ult: ['백귀야행!', '보름달의 저주!'], combo: ['연속 장난!'] } },
  });
  F.P_COL.halloween = HC;
  MJ.ThemeFX.EXTRA.halloween = { pad: 'jackPad', pc: null, dep: 'batLeave', land: { all: 'fogLand' }, die: 'ghostRise', guard: 'coffinLid', idle: 'ghostly' };
  F.FIN.dragonfin = k => { add({ type: 'dragons7', x: k.cx, y: k.cy, dur: 6.2, side: 'cho' }); S({ type: 'rays', x: k.cx, y: k.cy, col: '#ffb43a', dur: 5, R: 7, a: 0.38 }); k.fw(Object.values(DC), 10); for (let i = 0; i < 40; i++) later(i * 90, () => { for (let q = 0; q < 2; q++) P({ x: k.cx + rnd(-0.35, 0.35) * k.cell, y: k.cy + k.cell * 0.6, vx: rnd(-40, 40), vy: -rnd(180, 420), drag: 0.8, shape: 'flame', col: pk(['#ffb43a', '#ff5a1a']), size: k.cell * rnd(0.14, 0.24), grow: 1, life: rnd(0.8, 1.3) }); }); };
  F.FIN.cardfin = k => { add({ type: 'royal', x: k.cx, dur: 6.2 }); S({ type: 'rays', x: k.cx, y: k.cy, col: '#ffe9a0', dur: 5, R: 7, a: 0.36 }); k.fw(['#ffd86a', '#ff4a5a', '#ffffff'], 7); k.rain('paper', ['#fffaf0', '#a81e34'], 40); k.rain('text', ['#ffffff'], 40, () => { const s = Math.floor(rnd(0, 4)); return { txt: SUIT[s] + '\uFE0E', col: SLIT[s] }; }); };

  /* ---------- 카드 손패와 족보 ---------- */
  function draw1(seed, h) {   // 두 사람 화면이 같도록 수순으로 정해짐. 족보가 재미있게 나오도록 가진 패와 어울리는 카드가 자주 나옴
    let s = (Math.abs(seed) * 48271 + 11) % 2147483647; const r = n => { s = (s * 16807) % 2147483647; return s % n; };
    for (let i = 0; i < 40; i++) {
      let rk = 1 + r(13), su = r(4); const z = r(100);
      if (h.length && i < 20) { const b = h[r(h.length)]; const k = (h[0][0] * 7 + h[0][1] * 3) % 5, top = h.reduce((p, q) => q[0] > p[0] ? q : p); if (k === 0) { if (z < 92) su = h[0][1]; } else if (k === 1) { if (z < 92) rk = top[0] >= 13 ? Math.max(1, Math.min(...h.map(q => q[0])) - 1) : top[0] + 1; } else if (z < 44) rk = b[0]; }   // 첫 장에 따라 무늬 모으기·순서 모으기·같은 숫자 모으기
      if (!h.some(q => q[0] === rk && q[1] === su)) return [rk, su];
    }
    return [1, 0];
  }
  function rankHand(h) {
    const c = {}; h.forEach(q => { c[q[0]] = (c[q[0]] || 0) + 1; }); const v = Object.values(c).sort((a, b) => b - a), fl = h.every(q => q[1] === h[0][1]);
    const r = [...new Set(h.map(q => q[0]))].sort((a, b) => a - b), hi = r.length === 5 && r.join() === '1,10,11,12,13', st = hi || (r.length === 5 && r[4] - r[0] === 4);
    return fl && hi ? ['로열 플러시', 9] : fl && st ? ['스트레이트 플러시', 8] : v[0] === 4 ? ['포 카드', 7] : v[0] === 3 && v[1] === 2 ? ['풀 하우스', 6] : fl ? ['플러시', 5] : st ? ['스트레이트', 4] : v[0] === 3 ? ['트리플', 3] : v[0] === 2 && v[1] === 2 ? ['투 페어', 2] : v[0] === 2 ? ['원 페어', 1] : ['하이 카드', 0];
  }

  /* ---------- 사건 ---------- */
  function capture(rd, m, piece, side, L, sk) {
    const [x, y] = xy(rd, m.to), B = K().box(rd), cell = rd.cell();
    if (sk === 'dragons') {
      capN[side]++;
      if (capN[side] % 3 === 0) later(1500, () => { add({ type: 'flight', dur: 3.2, side, n: 3, ty: midY(rd) }); say((B.x0 + B.x1) / 2, midY(rd), '용기사단 편대 비행!', '#ffb43a', 0.44, 0.5); });
    }
    if (sk === 'magical') {   // v4.47 잡을 때마다 무지개 별 · 세 번째 잡기마다 합동 마법 '프리즘 하모니'
      mgN[side]++;
      later(420, () => { prismBurst(x, y, cell, 10); heartP(x, y - cell * 0.3, cell, '#ff8ac8', { vy: -60, size: cell * 0.16, life: 1.2 }); });
      if (mgN[side] % 3 === 0) later(1300, () => { const cx = (B.x0 + B.x1) / 2, cy = midY(rd); add({ type: 'prism', x: cx, y: cy, dur: 2.4, wide: true }); add({ type: 'mcircle', x: cx, y: cy, dur: 2.4, cell, big: true }); say(cx, cy, '프리즘 하모니!', '#ffe0f0', 0.5, 0.5); });
    }
    if (sk === 'joseon') {   // v4.48 잡을 때마다 도깨비불·금화 · 세 번째 잡기마다 '오방신장 강림'
      jsN[side]++;
      later(420, () => { for (let i = 0; i < 6; i++) wisp(x + rnd(-0.4, 0.4) * cell, y + rnd(-0.2, 0.2) * cell, cell); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + rnd(-1, 1), v = rnd(120, 220); coinP(x, y, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } });
      if (jsN[side] % 3 === 0) later(1300, () => { const cx = (B.x0 + B.x1) / 2, cy = midY(rd); add({ type: 'obang', x: cx, y: cy, dur: 2.4, wide: true }); add({ type: 'taegeuk', x: cx, y: cy, dur: 2.4, cell, big: true }); say(cx, cy, '오방신장 강림!', '#fff0c0', 0.5, 0.5); });
    }
    if (sk === 'clockwork') {   // v4.49 잡을 때마다 톱니·음표가 튀고 · 세 번째 잡기마다 '자정의 종소리' (판 가운데 큰 시계가 12시를 치며 종이 울림)
      cwN[side]++;
      later(420, () => { gearBurst(x, y, cell, 7); for (let i = 0; i < 4; i++) noteP(x + rnd(-0.3, 0.3) * cell, y, cell, { vy: -rnd(60, 110) }); });
      if (cwN[side] % 3 === 0) later(1300, () => { const cx = (B.x0 + B.x1) / 2, cy = midY(rd); add({ type: 'clock', x: cx, y: cy, dur: 2.8, cell, big: true, strike: true }); say(cx, cy, '자정의 종소리!', '#fff0c0', 0.5, 0.5); later(1200, () => { try { MJ.Audio.play('dance_clockwork', { vol: 0.5 }); } catch (e) {} for (let i = 0; i < 3; i++) ringS(cx, cy, '#ffd86a', cell, 2 + i * 0.6, { t0: now() + i * 0.25 }); }); });
    }
    if (sk === 'splash') {   // v4.65 잡을 때마다 물방울·비눗방울 · 세 번째 잡기마다 '슈퍼 스플래시' (큰 파도가 판을 쓸고 가고 무지개가 뜸)
      spN[side]++;
      later(420, () => { splashUp(x, y, cell, 8); for (let i = 0; i < 5; i++) bubP(x + rnd(-0.4, 0.4) * cell, y, cell); });
      if (spN[side] % 3 === 0) later(1300, () => { const cx = (B.x0 + B.x1) / 2, cy = midY(rd); add({ type: 'bow', x: cx, y: cy + cell * 0.9, cell, dur: 3, r: 3.6 }); add({ type: 'surf', cell, dur: 2.4, dir: side === 'han' ? -1 : 1 }); say(cx, cy, '슈퍼 스플래시!', '#e8faff', 0.5, 0.5); try { MJ.Audio.play('rainbow_splash', { vol: 0.6 }); } catch (e) {} });
    }
    if (sk === 'hanbok') {   // v4.69 잡을 때마다 꽃잎·풍등 · 세 번째 잡기마다 보름달 아래 '강강술래'
      hbN[side]++;
      later(420, () => { for (let i = 0; i < 9; i++) blosP(x + rnd(-0.4, 0.4) * cell, y, cell); add({ type: 'lamp', x, y, cell, dur: 2.6, h: cell * 2.4, col: SAEK[side === 'han' ? 0 : 3], w: rnd(-14, 14) }); });
      if (hbN[side] % 3 === 0) later(1300, () => { const cx = (B.x0 + B.x1) / 2, cy = midY(rd); add({ type: 'moon', x: cx, y: cy - cell * 0.4, dur: 3.6, big: true }); add({ type: 'gang', x: cx, y: cy, cell, dur: 3.6 }); say(cx, cy, '보름달 강강술래!', '#fff0d0', 0.5, 0.5); try { MJ.Audio.play('moon_hanbok', { vol: 0.65 }); } catch (e) {} });
    }
    if (sk === 'meteor' || sk === 'meteorw') {   // v4.80 평소: 세 번째 잡기마다 이웃들의 응원 · 각성: 세 번째 잡기마다 판 전체에 유성우
      const w = sk === 'meteorw'; mtN[side]++; later(420, () => { for (let i = 0; i < 8; i++) emberP(x + rnd(-0.4, 0.4) * cell, y, cell, w ? (i % 2 ? MWC[piece.t] : null) : '#ffe0a8'); });
      if (mtN[side] % 3 === 0) later(1300, () => { const cx = (B.x0 + B.x1) / 2, cy = midY(rd); say(cx, cy, w ? '유성우!' : '이웃들의 응원!', w ? '#ffe08a' : '#fff0d0', 0.5, 0.5);
        if (w) { S({ type: 'shade', col: '#08040f', a: 0.25, dur: 2.2 }); try { MJ.Audio.play('shower_meteor', { vol: 0.65 }); } catch (e) {} for (let i = 0; i < 14; i++) later(i * 110, () => { const X = rnd(B.x0, B.x1), Y = rnd(B.y0, B.y1), t = 'KRCHEAP'[i % 7]; starfall(X, Y, cell, MWC[t], { dur: 0.75, z: rnd(0.8, 1.5) }); later(460, () => ringS(X, Y, MWC[t], cell, 0.9)); }); }
        else { try { MJ.Audio.play('dance_meteor', { vol: 0.5 }); } catch (e) {} 'KRCHEAP'.split('').forEach((t, i) => later(i * 110, () => mtx(cx + (i - 3) * cell * 0.95, cy - Math.sin(i / 6 * Math.PI) * cell * 0.4, cell, t, 'boom', { s: 1.9, dur: 0.85 }))); } });
    }
    if (sk === 'halloween') {   // v4.46 잡을 때마다 박쥐 떼 · 세 번째 잡기마다 보름달
      hwN[side]++;
      later(450, () => batSwarm(x, y, cell, 7, { dur: 1.4 }));
      if (hwN[side] % 3 === 0) later(1400, () => { add({ type: 'moon', x: (B.x0 + B.x1) / 2, y: B.y0 + cell * 1.1, dur: 3.4, big: true }); batSwarm((B.x0 + B.x1) / 2, midY(rd), cell, 14, { dur: 3, fly: true, dir: side === 'han' ? -1 : 1 }); say((B.x0 + B.x1) / 2, midY(rd), '보름달이 떴다!', '#ffe0a0', 0.5, 0.5); });
    }
    if (sk === 'cards') {
      const st = MJ.Game.state(), h = hand[side]; if (h.length >= 5) h.length = 0;
      const nc = draw1((st ? st.history.length : 1) * 97 + m.from * 31 + m.to * 7 + 5, h); h.push(nc);
      const copy = h.slice();
      later(700, () => {
        add({ type: 'hand', cards: copy, x0: x, y0: y, dur: copy.length === 5 ? 4.6 : 2.6, full: copy.length === 5 });
        if (copy.length === 5) {
          const [nm, lv] = rankHand(copy), cx = (B.x0 + B.x1) / 2, cy = midY(rd);
          later(1500, () => {
            S({ type: 'words', x: cx, y: cy, text: `${nm}!`, col: lv >= 6 ? '#ffe14a' : '#ffd86a', col2: '#ff7a3a', k: 0.62 + lv * 0.035, dur: 2.6 });
            S({ type: 'rays', x: cx, y: cy, col: '#ffd86a', dur: 2.4, R: 2.5 + lv * 0.5, a: 0.25 + lv * 0.03 }); S({ type: 'flash', x: cx, y: cy, col: '#fff0b0', dur: 0.7, r: 2 + lv * 0.3 });
            for (let i = 0; i < 10 + lv * 6; i++) { const a = rnd(0, TAU), v = rnd(120, 260 + lv * 30); suitP(cx, cy, cell, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.2, size: cell * rnd(0.08, 0.14), life: rnd(1, 1.8) }); }
            if (lv >= 3) HIT.coinBurst(cx, cy, '#ffd86a', cell, { fx: cx, fy: cy, B, rd });
            if (lv >= 5) { try { rd.shake(6 + lv); } catch (e) {} MJ.Audio.play('slam', { vol: 0.5 }); }
          });
          hand[side] = [];
        }
      });
    }
  }
  function wake(rd, piece, idx, sk, col) {
    const [x, y] = xy(rd, idx), cell = rd.cell();
    if (sk === 'dragons') { S({ type: 'rays', x, y, col, dur: 1.8, R: 3.4, a: 0.45 }); for (let i = 0; i < 4; i++) ringS(x, y, i % 2 ? '#ffffff' : col, cell, 1.6 + i * 0.6, { t0: now() + 0.35 + i * 0.16 }); add({ type: 'soul', x, y, c: col, dur: 2, big: true }); }
    if (sk === 'splash') { add({ type: 'bow', x, y: y + cell * 0.3, cell, dur: 1.9, r: 1.5 }); S({ type: 'rays', x, y, col, dur: 1.6, R: 2.4, a: 0.36 }); rip(x, y, cell, 3, 1.1); splashUp(x, y, cell, 14, 1.2); for (let i = 0; i < 6; i++) bubP(x + rnd(-0.5, 0.5) * cell, y, cell); }   // 무지개 각성
    if (sk === 'hanbok') { add({ type: 'silk', x, y, cell, dur: 1.9 }); S({ type: 'rays', x, y, col, dur: 1.6, R: 2.5, a: 0.38 }); S({ type: 'flash', x, y, col: '#fff0d8', dur: 0.6, r: 2 }); ringS(x, y, col, cell, 1.6); ringS(x, y, '#ffffff', cell, 1.2, { t0: now() + 0.15 }); for (let i = 0; i < 16; i++) blosP(x, y, cell, { vx: rnd(-150, 150), vy: -rnd(60, 200), ay: 130 }); }   // 오색 날개옷 각성
    if (sk === 'clockwork') { add({ type: 'clock', x, y, dur: 1.8, cell, strike: true }); S({ type: 'rays', x, y, col, dur: 1.6, R: 2.6, a: 0.42 }); gearBurst(x, y, cell, 12, 1.2); }   // 태엽 심장 폭주
    if (sk === 'cards') { add({ type: 'storm', x, y, dur: 1.8, small: true }); S({ type: 'rays', x, y, col, dur: 1.6, R: 2.6, a: 0.4 }); }
  }
  const check = () => {}, finale = () => {};   // 장군·피날레는 themefx 부품(CHK·FIN)으로 나옴

  /* ---------- 그리기 ---------- */
  const ROY = [[10, 1], [11, 1], [12, 1], [13, 1], [1, 1]];
  const DRAW = {
    shadow(g, f, e, u, cell) { const d = cell * (5.5 * u - 1), im = shadowImg(), w = cell * 2.6, fl = 0.75 + 0.25 * Math.sin(e * 11); g.save(); g.globalAlpha = Math.sin(u * Math.PI) * 0.3; g.translate(f.x + Math.cos(f.an) * d, f.y + Math.sin(f.an) * d + cell * 0.3); g.rotate(f.an); g.scale(1, fl); g.drawImage(im, -w / 2, -w * 0.38, w, w * 0.77); g.restore(); },
    soul(g, f, e, u, cell) {   // 용의 혼이 나선으로 솟아오름
      g.save(); g.globalCompositeOperation = 'lighter'; const n = f.big ? 26 : 16, R = cell * (f.big ? 0.95 : 0.5), H = cell * (f.big ? 2.6 : 1.8);
      for (let i = 0; i < n; i++) { const q = u * 1.35 - i * 0.016; if (q < 0 || q > 1) continue; const a = q * 11, z = cell * (f.big ? 0.2 : 0.13) * (1 - i / n * 0.8); g.globalAlpha = (1 - q) * (1 - i / n) * 0.9; g.drawImage(MJ.glowSprite(i ? f.c : '#ffffff'), f.x + Math.cos(a) * R * (1 - q * 0.5) - z, f.y + Math.sin(a) * R * 0.35 - q * H - z, z * 2, z * 2); } g.restore();
    },
    dive(g, f, e, u, cell, B) {   // 큰 용이 날아와 궁 위에서 숨결을 뿜고 지나감
      const d = f.dir, side = -d, fromX = side > 0 ? B.x0 - cell * 4 : B.x1 + cell * 4, px = f.x - side * cell * 1.5, py = f.y - cell * 1.1, h = cell * 4.6; let x, y, an = 'bidle', fr = e * 8, a = 1, rot = 0;
      if (e < 0.85) { const q = ease(e / 0.85); x = fromX + (px - fromX) * q; y = B.y0 - cell * 2 + (py - B.y0 + cell * 2) * q; rot = side * 0.18 * (1 - q); } else if (e < 1.9) { x = px; y = py + Math.sin(e * 5) * cell * 0.1; an = 'batk'; fr = (e - 0.85) / 1.05 * 7.99; } else { const q = (e - 1.9) / 0.7; x = px + side * cell * 7 * q * q; y = py - cell * 4 * q * q; a = 1 - q; rot = -side * 0.25 * q; }
      const im = shadowImg(); g.save(); g.globalAlpha = 0.28 * a; g.drawImage(im, x - h * 0.45, f.y + cell * 0.5 - h * 0.1, h * 0.9, h * 0.3); g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * a; g.drawImage(MJ.glowSprite('#ff9a3a'), x - h * 0.6, y - h * 0.6, h * 1.2, h * 1.2); g.restore();
      dragon(g, f.side, 'K', an, fr, x, y, h, side < 0, 0.92 * a, rot);
    },
    flight(g, f, e, u, cell, B) {
      const dir = f.side === 'han' ? -1 : 1, x = (dir > 0 ? B.x0 - cell * 4 : B.x1 + cell * 4) + dir * (B.x1 - B.x0 + cell * 9) * u, a = Math.sin(clamp(u, 0, 1) * Math.PI) * 1.4;
      ['R', 'H', 'E'].forEach((t, i) => { const bx = x - dir * (i ? cell * 1.7 : 0), by = f.ty - cell * 0.4 + (i === 1 ? -1 : i === 2 ? 1 : 0) * cell * 1.5 + Math.sin(e * 4 + i) * cell * 0.15; dragon(g, f.side, t, 'bidle', e * 8 + i, bx, by, cell * 2.6, dir < 0, Math.min(0.88, a)); if (Math.random() < 0.5) P({ x: bx - dir * cell, y: by, vx: -dir * 40, shape: 'glow', col: DC[t], size: cell * 0.1, life: 0.8 }); });
    },
    dragons7(g, f, e, u, cell) {
      const a = u > 0.86 ? (1 - u) / 0.14 : clamp(e / 0.7, 0, 1), R = cell * (2 + ease(e / 2) * 1.1);
      const L = 'KRCHEAP'.split('').map((t, i) => { const q = i / 7 * TAU + e * 0.9; return { t, i, x: f.x + Math.cos(q) * R, y: f.y + Math.sin(q) * R * 1.05, flip: Math.sin(q) > 0 }; }).sort((p, q) => p.y - q.y);
      L.forEach(o => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.4; g.drawImage(MJ.glowSprite(DC[o.t]), o.x - cell * 1.2, o.y - cell * 1.2, cell * 2.4, cell * 2.4); g.restore(); dragon(g, f.side, o.t, 'bidle', e * 7 + o.i, o.x, o.y, cell * 2.3, o.flip, a * 0.95); });
    },
    fan(g, f, e, u, cell) { const n = 7; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42 + u * 0.3, d = cell * 1.55 * ease(u * 1.8); card(g, i % 2 ? 0 : 1 + (i * 5) % 13, i % 4, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.9, cell * 0.62, a + Math.PI / 2 + u, Math.cos(u * 8 + i), 1 - Math.max(0, u - 0.55) / 0.45); } },
    cage(g, f, e, u, cell) { const q = io((e - 0.5) / 1), R = cell * (2.6 - q * 1.5), a = u > 0.75 ? (1 - u) / 0.25 : clamp(e / 0.3, 0, 1); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + e * (2.2 + q * 2.4); card(g, e > 1.5 ? 1 : 0, i % 4, f.x + Math.cos(an) * R, f.y + Math.sin(an) * R * 0.8, cell * 0.85, an + Math.PI / 2, e > 1.35 && e < 1.65 ? Math.cos((e - 1.35) / 0.3 * Math.PI) : 1, a); } },
    storm(g, f, e, u, cell) { const n = f.small ? 14 : 26, a = u > 0.7 ? (1 - u) / 0.3 : clamp(e / 0.2, 0, 1); for (let i = 0; i < n; i++) { const q = i / n, an = q * TAU * 3 + e * (6 - q * 2), R = cell * ((f.small ? 0.4 : 0.5) + q * (f.small ? 1.1 : 2.2)) * (0.6 + 0.5 * Math.sin(u * Math.PI)); card(g, i % 3 ? 0 : 1 + (i * 7) % 13, i % 4, f.x + Math.cos(an) * R, f.y + Math.sin(an) * R * 0.75 + (f.small ? -u * cell * 0.5 : 0), cell * 0.5, an, Math.cos(e * 7 + i), a * 0.95); } },
    wall(g, f, e, u, cell) { const a = u > 0.7 ? (1 - u) / 0.3 : 1; for (let i = 0; i < 7; i++) { const q = ease(clamp(e / 0.5 - i * 0.07, 0, 1)), an = -Math.PI / 2 + (i - 3) * 0.36; card(g, 1, i % 4, f.x + Math.cos(an) * cell * 1.15 * q, f.y + Math.sin(an) * cell * 1.15 * q + cell * 0.1, cell * 0.72, an + Math.PI / 2, 1, a * q * 0.95); } },
    hand(g, f, e, u, cell, B, rd) {   // 판 가운데 줄 사이에 손패가 부채로 펼쳐짐
      const n = f.cards.length, cx = (B.x0 + B.x1) / 2, cy = midY(rd), a = u > 0.85 ? (1 - u) / 0.15 : clamp(e / 0.25, 0, 1), h = cell * (f.full ? 1.5 : 1.15), open = f.full ? clamp((e - 1) / 0.5, 0, 1) : 1;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.4; g.drawImage(MJ.glowSprite('#ffd86a'), cx - cell * 2.6, cy - cell * 1.1, cell * 5.2, cell * 2.2); g.restore();
      f.cards.forEach(([r, s], i) => { const o = i - (n - 1) / 2; let x = cx + o * h * (0.5 + 0.3 * open), y = cy + o * o * cell * 0.04, rot = o * 0.09, sx = 1, z = h;
        if (i === n - 1) { const q = io(e / 0.75); x = f.x0 + (x - f.x0) * q; y = f.y0 + (y - f.y0) * q - Math.sin(q * Math.PI) * cell * 0.8; sx = Math.cos((1 - q) * Math.PI * 2.999); z = h * (0.6 + 0.4 * q); rot += (1 - q) * 5; if (sx < 0) r = 0; }
        if (f.full && e > 1.4) y -= Math.abs(Math.sin((e - 1.4) * 5 - i * 0.5)) * cell * 0.14 * clamp(2.6 - e + 1, 0, 1);
        card(g, r, s, x, y, z, rot, sx, a); });
    },
    royal(g, f, e, u, cell, B, rd) { const a = u > 0.88 ? (1 - u) / 0.12 : 1, cy = midY(rd) - cell * 1.5; ROY.forEach(([r, s], i) => { const q = ease((e - i * 0.22) / 0.6), t = clamp((e - 1 - i * 0.22) / 0.4, 0, 1), o = i - 2, sx = Math.cos((1 - t) * Math.PI); card(g, sx < 0 ? 0 : r, s, f.x + o * cell * 1.25 * q, B.y1 + cell * 2 + (cy + o * o * cell * 0.09 - B.y1 - cell * 2) * q + Math.sin(e * 3 + i) * cell * 0.06, cell * 1.85, o * 0.1, sx, a); }); },
  };
  /* v4.46 핼러윈 그림: 박쥐 떼 · 보름달 */
  let moonC = null;
  function moonImg() {
    if (moonC) return moonC; const c = document.createElement('canvas'); c.width = c.height = MJ.LITE ? 184 : 256; const g = c.getContext('2d'); g.translate(c.width / 2, c.width / 2);
    const halo = g.createRadialGradient(0, 0, 50, 0, 0, MJ.LITE ? 92 : 128); halo.addColorStop(0, 'rgba(255,230,170,.55)'); halo.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = halo; g.fillRect(-128, -128, 256, 256);
    const body = g.createRadialGradient(-18, -18, 6, 0, 0, 62); body.addColorStop(0, '#fffbe8'); body.addColorStop(0.7, '#ffe6a8'); body.addColorStop(1, '#f2c070'); g.fillStyle = body; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill();
    g.fillStyle = 'rgba(200,150,80,.35)'; [[-20, -10, 12], [18, 14, 9], [8, -26, 6], [-6, 26, 7], [28, -6, 5]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    return (moonC = c);
  }
  Object.assign(DRAW, {   // v4.65 물총 여름 축제: 시트 물보라 크게 · 무지개 · 판을 쓸고 가는 파도 · 비눗방울 감옥 · 파라솔
    wet(g, f, e, u, cell) { const sk = MJ.Registry.get('skin', f.sk || 'splash'), sp = sk && MJ.spriteFor(sk.sprite, 'cho', f.t), im = sp && MJ.Assets.img(sp.sheet), A = sp && sp.anims[f.an]; if (!im || !A) return;
      const n = A.n, i = f.hold ? Math.min(f.hold, u * n * 2 | 0) : Math.min(n - 1, u * n | 0), h = cell * f.s, w = h * sp.frameW / sp.frameH, a = (f.a || 0.95) * (u > 0.72 ? (1 - u) / 0.28 : clamp(e / 0.08, 0, 1));
      g.save(); g.globalAlpha = a; g.translate(f.x, f.y); g.scale(f.flip ? -1 : 1, f.flat || 1); if (f.spin) g.rotate(e * f.spin); MJ.PieceArt.blit(g, im, sp, A.row, MJ.PieceArt.frameOf(A, i), -w / 2, -h / 2, w, h); g.restore(); },
    bow(g, f, e, u, cell) { const a = u > 0.75 ? (1 - u) / 0.25 : clamp(e / 0.3, 0, 1), q = ease(e / 0.9), R = cell * f.r; g.save(); g.globalAlpha = a * 0.5; g.lineWidth = cell * 0.13 * f.r / 2.6; for (let i = 0; i < 6; i++) { g.strokeStyle = RAIN[i]; g.beginPath(); g.arc(f.x, f.y, R - i * g.lineWidth * 0.95, Math.PI, Math.PI * (1 + q)); g.stroke(); } g.restore(); },
    surf(g, f, e, u, cell, B, rd) { const W = B.x1 - B.x0 + cell * 7, x = f.dir > 0 ? B.x0 - cell * 3.5 + W * u : B.x1 + cell * 3.5 - W * u, cy = midY(rd); for (let k = 0; k < 3; k++) { const y = cy + (k - 1) * cell * 1.5, X = x - f.dir * k * cell * 0.7; DRAW.wet(g, { t: 'K', an: 'boom2', x: X, y: y + Math.sin(e * 5 + k) * cell * 0.1, s: 4.2, hold: 2, flip: f.dir < 0, a: 0.72 }, 1, 0.5, cell); if (Math.random() < 0.5) dropP(X + rnd(-1, 1) * cell, y - cell * 0.6, cell, { vx: f.dir * rnd(40, 140), vy: -rnd(80, 180) }); } },
    jail(g, f, e, u, cell) { const pop = e > 1.35, a = pop ? clamp(1 - (e - 1.35) / 0.2, 0, 1) : clamp(e / 0.25, 0, 1), R = cell * (0.95 + 0.05 * Math.sin(e * 6)) * (0.4 + 0.6 * ease(e / 0.6)) * (pop ? 1 + (e - 1.35) * 1.6 : 1); if (a <= 0) return;
      g.save(); g.translate(f.x, f.y - cell * 0.1); g.globalAlpha = a; const gr = g.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(0.7, 'rgba(180,230,255,.06)'); gr.addColorStop(1, 'rgba(255,200,240,.5)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
      g.lineWidth = cell * 0.035; ['#8ae0ff', '#ffb0dc', '#ffe9a0'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(0, 0, R - i * cell * 0.02, e * 2 + i * 2.1, e * 2 + i * 2.1 + 2.1); g.stroke(); }); g.strokeStyle = '#ffffff'; g.lineWidth = cell * 0.06; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R * 0.76, -2.5, -1.9); g.stroke(); g.restore(); },
    umb(g, f, e, u, cell) { const a = u > 0.75 ? (1 - u) / 0.25 : 1, R = cell * 0.85 * ease(e / 0.25); g.save(); g.translate(f.x, f.y); g.globalAlpha = a * 0.8; g.rotate(Math.sin(e * 9) * 0.05); const n = 6; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff6a7a'; const x0 = -R + i * R * 2 / n, x1 = x0 + R * 2 / n; g.beginPath(); g.moveTo(0, -R * 0.62); g.quadraticCurveTo(x0 * 0.8, -R * 0.5, x0, 0); g.quadraticCurveTo((x0 + x1) / 2, R * 0.12, x1, 0); g.quadraticCurveTo(x1 * 0.8, -R * 0.5, 0, -R * 0.62); g.fill(); } g.restore(); },
  });
  Object.assign(DRAW, {   // v4.80 유성 각성 이웃들: 떨어지는 유성 · 일곱 별 고리 · 일곱 이웃 줄 서기
    fallstar(g, f, e, u, cell) { const q = Math.min(1, u / 0.62), z = f.z || 1, L = cell * (4.2 + z * 1.6), dx = L * 0.55 * (1 - q * q), dy = -L * (1 - q * q), x = f.x + dx, y = f.y + dy, a = u < 0.62 ? clamp(e / 0.08, 0, 1) : 1 - (u - 0.62) / 0.38; g.save(); g.globalCompositeOperation = 'lighter';
      if (q < 1) { const n = 9, w = cell * 0.3 * z; for (let i = n - 1; i >= 0; i--) { const k = i / n, s = w * (1 - k * 0.8); g.globalAlpha = a * (1 - k) * 0.85; g.drawImage(MJ.glowSprite(i ? f.c : '#ffffff'), x + cell * 0.55 * k * 1.9 * z * 0.6 - s, y - cell * k * 1.9 * z * 0.6 - s, s * 2, s * 2); } }
      else { const w = cell * (0.8 + (u - 0.62) * 2.2) * z; g.globalAlpha = a * 0.8; g.drawImage(MJ.glowSprite(f.c), f.x - w, f.y - w * 0.6, w * 2, w * 1.2); } g.restore(); if (q < 1 && Math.random() < 0.5) emberP(x, y, cell, f.c, { vy: rnd(-20, 30), life: 0.5 }); },
    orbit(g, f, e, u, cell) { const a = u > 0.78 ? (1 - u) / 0.22 : clamp(e / 0.25, 0, 1), R = cell * (2 - 0.75 * ease(e / 0.9)), C = Object.values(MWC); g.save(); g.translate(f.x, f.y); g.scale(1, 0.62); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.7; g.strokeStyle = '#ffd86a'; g.lineWidth = cell * 0.035; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.beginPath(); for (let i = 0; i <= 7; i++) { const q = i * 3 / 7 * TAU + e * 1.6; i ? g.lineTo(Math.cos(q) * R, Math.sin(q) * R) : g.moveTo(Math.cos(q) * R, Math.sin(q) * R); } g.stroke();
      C.forEach((c, i) => { const q = i / 7 * TAU + e * 1.6, z = cell * 0.26; g.globalAlpha = a; g.drawImage(MJ.glowSprite(c), Math.cos(q) * R - z, Math.sin(q) * R - z, z * 2, z * 2); }); g.restore(); },
    lineup(g, f, e, u, cell, B) {   // 일곱 이웃이 한 줄로 서서 춤추다가 한 명씩 각성한 모습으로 바뀜
      const a = u > 0.88 ? (1 - u) / 0.12 : clamp(e / 0.5, 0, 1), h = cell * 2.5, w = h * 1.2, W = Math.min(B.x1 - B.x0 + cell * 0.4, cell * 8), sA = MJ.Registry.get('skin', 'meteor'), sB = MJ.Registry.get('skin', 'meteorw');
      'PAERKCH'.split('').forEach((t, i) => { const k = (i - 3) / 3, x = f.x + k * W * 0.44, y = f.y + cell * 2.1 + Math.abs(k) * cell * 0.25, tm = 1.6 + Math.abs(i - 3) * 0.28, up = e > tm, sp = MJ.spriteFor((up ? sB : sA).sprite, 'cho', t), im = sp && MJ.Assets.img(sp.sheet), A = sp && sp.anims.dance; if (!im || !A) return;
        const hop = Math.abs(Math.sin(e * 4 + i)) * cell * 0.08; g.save(); g.globalAlpha = a * 0.95; g.translate(x, y - hop); if (k > 0) g.scale(-1, 1); MJ.PieceArt.blit(g, im, sp, A.row, MJ.PieceArt.frameOf(A, (e * 5.5 | 0) % A.n), -w / 2, -h * 0.62, w, h); g.restore();
        const q = e - tm; if (q > 0 && q < 0.5) { const z = cell * (0.6 + q * 2.4); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (1 - q * 2); g.drawImage(MJ.glowSprite(MWC[t]), x - z, y - z, z * 2, z * 2); g.restore(); } }); },
  });
  Object.assign(DRAW, {   // v4.69 한복 선녀단: 오방색 매듭 · 비단 회오리 · 강강술래 · 풍등
    knot(g, f, e, u, cell) { const q = ease(e / 0.9), a = u > 0.78 ? (1 - u) / 0.22 : clamp(e / 0.2, 0, 1), R = cell * (1.9 - 0.95 * q); g.save(); g.translate(f.x, f.y); g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const a0 = i / 5 * TAU + e * (2.6 - 1.2 * q); g.globalAlpha = a * 0.85; g.strokeStyle = SAEK[i]; g.lineWidth = cell * 0.085; g.beginPath(); for (let k = 0; k <= 14; k++) { const w = k / 14, an = a0 + w * 1.9, r = R * (1 + 0.16 * Math.sin(w * 9 + e * 5 + i)); const X = Math.cos(an) * r, Y = Math.sin(an) * r * 0.78; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
      g.restore(); },
    silk(g, f, e, u, cell) { const a = u > 0.7 ? (1 - u) / 0.3 : clamp(e / 0.15, 0, 1), n = f.small ? 4 : 5, H = cell * (f.small ? 1.3 : 2.4), R = cell * (f.small ? 0.75 : 1.15); g.save(); g.translate(f.x, f.y + cell * 0.35); g.lineCap = 'round';
      for (let i = 0; i < n; i++) { g.strokeStyle = SAEK[i]; g.globalAlpha = a * 0.75; g.lineWidth = cell * (f.small ? 0.06 : 0.09); g.beginPath(); for (let k = 0; k <= 22; k++) { const w = k / 22 * ease(e / 0.7), an = w * 7 + i / n * TAU + e * 3.4, r = R * (0.35 + 0.65 * w); const X = Math.cos(an) * r, Y = -w * H + Math.sin(an) * r * 0.32; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
      g.restore(); },
    gang(g, f, e, u, cell) {   // 일곱 선녀가 둥글게 돌며 춤 (뒤쪽부터 그려 앞사람이 앞에 보이게)
      const sk = MJ.Registry.get('skin', 'hanbok'), a = u > 0.86 ? (1 - u) / 0.14 : clamp(e / 0.5, 0, 1), R = cell * (f.R || 2.3) * (0.55 + 0.45 * ease(e / 0.9)), h = cell * 2.5, w = h * 1.2;
      const L = 'KAHRECP'.split('').map((t, i) => { const q = i / 7 * TAU + e * 0.95; return { t, x: f.x + Math.cos(q) * R, y: f.y + Math.sin(q) * R * 0.5, flip: Math.sin(q) > 0, hop: Math.abs(Math.sin(e * 4.4 + i * 0.9)) * cell * 0.1 }; });
      g.save(); g.globalAlpha = a * 0.55; g.lineWidth = cell * 0.05; g.beginPath(); L.forEach((o, i) => { const p = L[(i + 1) % 7]; g.moveTo(o.x, o.y); g.quadraticCurveTo((o.x + p.x) / 2, (o.y + p.y) / 2 + cell * 0.28, p.x, p.y); }); g.strokeStyle = '#ffd08a'; g.stroke();
      L.sort((p, q) => p.y - q.y).forEach(o => { const sp = MJ.spriteFor(sk.sprite, 'cho', o.t), im = sp && MJ.Assets.img(sp.sheet), A = sp && sp.anims.dance; if (!im || !A) return; g.save(); g.globalAlpha = a * 0.92; g.translate(o.x, o.y - o.hop); if (o.flip) g.scale(-1, 1); MJ.PieceArt.blit(g, im, sp, A.row, MJ.PieceArt.frameOf(A, (e * 5 | 0) % A.n), -w / 2, -h * 0.62, w, h); g.restore(); });
      g.restore(); if (Math.random() < 0.35) blosP(f.x + rnd(-R, R), f.y + rnd(-R, R) * 0.5, cell); },
    lamp(g, f, e, u, cell) { const y = f.y - f.h * u, x = f.x + Math.sin(e * 1.3) * 10 + f.w * u, z = cell * 0.2, a = Math.min(1, u * 6, (1 - u) * 4); g.save(); g.globalAlpha = a * 0.7; g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite('#ffa84a'), x - z * 2.4, y - z * 2.4, z * 4.8, z * 4.8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * 0.95; g.fillStyle = f.col; g.fillRect(x - z * 0.55, y - z * 0.7, z * 1.1, z * 0.7); g.fillStyle = f.col === SAEK[0] ? SAEK[3] : SAEK[0]; g.fillRect(x - z * 0.55, y, z * 1.1, z * 0.7); g.fillStyle = '#ffe8b0'; g.fillRect(x - z * 0.25, y - z * 0.35, z * 0.5, z * 0.7); g.restore(); },
  });
  Object.assign(DRAW, {   // v4.49 태엽 인형: 큰 시계 문자판(판 선이 비치게 옅게) · 태엽 열쇠
    clock(g, f, e, u, cell) { const a = u > 0.75 ? (1 - u) / 0.25 : clamp(e / 0.3, 0, 1), R = cell * (f.big ? 1.9 : f.small ? 0.75 : 1.25) * (0.6 + 0.4 * ease(e / 0.5));
      const hm = f.strike ? Math.min(1, ease(e / (f.dur * 0.55))) : e * 0.3;   // strike: 바늘이 빙글 돌다 12시에서 멈춤
      g.save(); g.translate(f.x, f.y); g.scale(1, 0.6); g.globalAlpha = a * 0.3; g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.95; g.strokeStyle = '#ffd86a'; g.lineWidth = cell * 0.06; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
      g.lineWidth = cell * 0.025; g.beginPath(); for (let i = 0; i <= 72; i++) { const q = i / 72 * TAU + e * 0.6, r = R * (i % 3 ? 1.1 : 1.16); i ? g.lineTo(Math.cos(q) * r, Math.sin(q) * r) : g.moveTo(Math.cos(q) * r, Math.sin(q) * r); } g.stroke();
      for (let i = 0; i < 12; i++) { const q = i / 12 * TAU, l = i % 3 ? 0.1 : 0.2; g.lineWidth = cell * (i % 3 ? 0.025 : 0.05); g.beginPath(); g.moveTo(Math.cos(q) * R * 0.88, Math.sin(q) * R * 0.88); g.lineTo(Math.cos(q) * R * (0.88 - l), Math.sin(q) * R * (0.88 - l)); g.stroke(); }
      const hA = -Math.PI / 2 + (1 - hm) * TAU * 1.5, mA = -Math.PI / 2 + (1 - hm) * TAU * 6; g.lineCap = 'round'; g.strokeStyle = '#fff4d8';
      g.lineWidth = cell * 0.07; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(hA) * R * 0.5, Math.sin(hA) * R * 0.5); g.stroke();
      g.lineWidth = cell * 0.04; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(mA) * R * 0.78, Math.sin(mA) * R * 0.78); g.stroke();
      if (f.strike && hm >= 1) { const q = (e - f.dur * 0.55) * 2.2; for (let i = 0; i < 3; i++) { const z = (q - i * 0.3) % 1; if (z > 0) { g.globalAlpha = a * (1 - z) * 0.8; g.lineWidth = cell * 0.04; g.beginPath(); g.arc(0, 0, R * (1 + z * 0.8), 0, 7); g.stroke(); } } }
      g.restore(); },
    windkey(g, f, e, u, cell) { const a = u > 0.7 ? (1 - u) / 0.3 : clamp(e / 0.2, 0, 1), s = cell * (f.small ? 0.28 : 0.5), rot = f.stop ? (1 - ease(u)) * 9 : e * 7;
      g.save(); g.translate(f.x, f.y); g.globalAlpha = a; g.scale(Math.cos(rot), 1); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#e0b060'; g.strokeStyle = '#fff0c0'; g.lineWidth = s * 0.08;
      for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * s * 0.62, -s * 0.2, s * 0.5, s * 0.38, 0, 0, 7); g.arc(d * s * 0.62, -s * 0.2, s * 0.16, 0, 7, true); g.fill(); g.stroke(); }
      g.fillRect(-s * 0.1, -s * 0.2, s * 0.2, s * 1.1); g.strokeRect(-s * 0.1, -s * 0.2, s * 0.2, s * 1.1); g.restore(); },
  });
  Object.assign(DRAW, {   // v4.48 조선 설화: 태극 · 오방색 빛기둥
    taegeuk(g, f, e, u, cell) { const a = u > 0.75 ? (1 - u) / 0.25 : clamp(e / 0.3, 0, 1), R = cell * (f.big ? 1.7 : f.small ? 0.8 : 1.2) * (0.6 + 0.4 * ease(e / 0.5));
      g.save(); g.translate(f.x, f.y); g.scale(1, 0.55); g.globalAlpha = a * 0.36; g.rotate(e * 2.4);   // 판 선이 비치도록 옅게
      g.fillStyle = '#e8302a'; g.beginPath(); g.arc(0, 0, R, Math.PI, 0); g.arc(R / 2, 0, R / 2, 0, Math.PI, true); g.arc(-R / 2, 0, R / 2, 0, Math.PI); g.fill();
      g.fillStyle = '#2a5aff'; g.beginPath(); g.arc(0, 0, R, 0, Math.PI); g.arc(-R / 2, 0, R / 2, Math.PI, 0, true); g.arc(R / 2, 0, R / 2, Math.PI, 0); g.fill();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.lineWidth = cell * 0.05; g.strokeStyle = '#ffd84a'; g.beginPath(); g.arc(0, 0, R * 1.08, 0, 7); g.stroke();
      for (let i = 0; i < 5; i++) { const q = i / 5 * TAU - e * 3; g.fillStyle = OB[i]; g.beginPath(); g.arc(Math.cos(q) * R * 1.3, Math.sin(q) * R * 1.3, cell * 0.09, 0, 7); g.fill(); }
      g.restore(); },
    obang(g, f, e, u, cell, B) { const a = u > 0.7 ? (1 - u) / 0.3 : clamp(e / 0.25, 0, 1), w = cell * (f.wide ? 0.45 : 0.28), sp = f.wide ? cell * 1.5 : cell * 0.7, top = B.y0 - cell;
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const x = f.x + (i - 2) * sp + Math.sin(e * 2 + i) * cell * 0.1, h = (f.y - top) * ease(e / 0.6 - i * 0.05);
        if (h <= 0) continue; g.globalAlpha = a * 0.5; const gr = g.createLinearGradient(0, f.y, 0, f.y - h); gr.addColorStop(0, OB[i]); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - w / 2, f.y - h, w, h); }
      g.globalAlpha = a; g.drawImage(MJ.glowSprite('#fff4c8'), f.x - cell, f.y - cell * 0.6, cell * 2, cell * 1.2); g.restore(); },
  });
  Object.assign(DRAW, {   // v4.47 마법소녀: 마법진 · 무지개 빛기둥
    mcircle(g, f, e, u, cell) { const a = u > 0.75 ? (1 - u) / 0.25 : clamp(e / 0.3, 0, 1), R = cell * (f.big ? 2.2 : 1.5) * (0.6 + 0.4 * ease(e / 0.5));
      g.save(); g.translate(f.x, f.y); g.scale(1, 0.5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.lineWidth = cell * 0.04;
      for (let k = 0; k < 2; k++) { g.save(); g.rotate((k ? -1 : 1) * e * 1.2); g.strokeStyle = RAIN[(k * 3 + Math.floor(e * 6)) % 6]; g.beginPath(); g.arc(0, 0, R * (k ? 0.72 : 1), 0, 7); g.stroke();
        g.beginPath(); for (let i = 0; i <= 5; i++) { const q = (i * 2 % 5) / 5 * TAU - Math.PI / 2; i ? g.lineTo(Math.cos(q) * R * 0.7, Math.sin(q) * R * 0.7) : g.moveTo(Math.cos(q) * R * 0.7, Math.sin(q) * R * 0.7); } if (!k) g.stroke(); g.restore(); }
      g.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + e * 0.8; g.beginPath(); g.arc(Math.cos(q) * R * 0.86, Math.sin(q) * R * 0.86, cell * 0.035, 0, 7); g.fill(); }
      g.restore(); },
    prism(g, f, e, u, cell, B) { const a = u > 0.7 ? (1 - u) / 0.3 : clamp(e / 0.25, 0, 1), w = cell * (f.wide ? 0.5 : 0.3);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) { const ang = f.wide ? -Math.PI / 2 + (i - 2.5) * 0.28 + Math.sin(e * 1.5) * 0.1 : -Math.PI / 2 + (i - 2.5) * 0.12, L = Math.hypot(B.x1 - B.x0, B.y1 - B.y0);
        g.save(); g.translate(f.x, f.y); g.rotate(ang); g.globalAlpha = a * 0.55; const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, RAIN[i]); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(0, -w * 0.15); g.lineTo(L, -w); g.lineTo(L, w); g.lineTo(0, w * 0.15); g.fill(); g.restore(); }
      g.globalAlpha = a; g.drawImage(MJ.glowSprite('#ffffff'), f.x - cell, f.y - cell, cell * 2, cell * 2); g.restore(); },
  });
  Object.assign(DRAW, {
    moon(g, f, e, u, cell) { const a = u > 0.8 ? (1 - u) / 0.2 : clamp(e / 0.6, 0, 1), R = cell * (f.big ? 2 : 1.4) * (0.8 + 0.2 * ease(e / 0.8)), y = f.y + (1 - ease(e / 0.9)) * cell * 1.2;
      g.save(); g.globalAlpha = a * 0.9; g.imageSmoothingQuality = 'low'; const z = MJ.LITE ? 1.5 : 2.1; g.drawImage(moonImg(), f.x - R * z, y - R * z, R * z * 2, R * z * 2); g.restore();   // 휴대폰은 달무리를 좁게
      for (let i = 0; i < 3; i++) { const q = (e * 0.35 + i / 3) % 1; bat(g, f.x - R * 1.6 + q * R * 3.2, y - R * 0.2 + Math.sin(q * 6 + i) * R * 0.3, cell * 0.4, e * 14 + i, 0, a * Math.sin(q * Math.PI)); } },
    bats(g, f, e, u, cell, B) { let s = f.seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, a = u > 0.75 ? (1 - u) / 0.25 : 1;
      for (let i = 0; i < f.n; i++) { const an = r() * TAU, sp = 0.6 + r() * 0.8, w = cell * (f.small ? 0.3 : 0.4 + r() * 0.22), ph = r() * 7; let x, y;
        if (f.ring) { const R = cell * (1.1 + 0.25 * Math.sin(e * 3 + i)); x = f.x + Math.cos(an + e * 3.4) * R; y = f.y + Math.sin(an + e * 3.4) * R * 0.6 - cell * 0.2; }
        else if (f.fly) { const d = f.dir || 1, q = clamp(e / f.dur * sp * 1.3, 0, 1.4); x = (d > 0 ? B.x0 - cell : B.x1 + cell) + d * (B.x1 - B.x0 + cell * 2) * q; y = f.y + (r() - 0.5) * cell * 4 + Math.sin(e * 3 + ph) * cell * 0.3; }
        else { const d = ease(e / f.dur * 1.2) * cell * (2 + r() * 2.5) * sp; x = f.x + Math.cos(an) * d; y = f.y + Math.sin(an) * d * 0.7 - d * 0.4; }
        bat(g, x, y, w, e * 16 + ph, 0, a * 0.95); } },
  });
  function under(rd, g, dt, W, H, cell) {
    if (!FX.length) return; const t = now(), B = K().box(rd);
    FX = FX.filter(f => t < f.t0 + f.dur);
    FX.forEach(f => { const e = t - f.t0; if (e < 0) return; try { DRAW[f.type](g, f, e, clamp(e / f.dur, 0, 1), cell, B, rd); } catch (er) { console.warn('skinfx2', f.type, er); f.dur = 0; } });
  }
  function reset() { gen++; FX = []; hand = { cho: [], han: [] }; capN = { cho: 0, han: 0 }; hwN = { cho: 0, han: 0 }; mgN = { cho: 0, han: 0 }; jsN = { cho: 0, han: 0 }; cwN = { cho: 0, han: 0 }; spN = { cho: 0, han: 0 }; hbN = { cho: 0, han: 0 }; mtN = { cho: 0, han: 0 }; }
  return { cage: (x, y) => add({ type: 'cage', x, y, dur: 2.2 }), dual, capture, wake, check, finale, under, reset, busy: () => FX.length > 0, _rank: rankHand, _draw: draw1, _card: cardImg };
})();
