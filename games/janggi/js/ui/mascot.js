/* =========================================================
 * 응원 마스코트 — 아래쪽 줄(내 진영) 위에 앉아 상황마다 반응
 *  종류: king(꼬마 왕 = 내가 고른 왕) · rabbit · cat · panda · token(장기알 요정)
 *  반응: cheer(잡음) shock(잡힘) hype(장군 부름) scared(장군 당함) win lose emote
 *  판(기물·선)은 가리지 않도록 줄 위 빈 자리에만 그림
 * ========================================================= */
MJ.Mascot = (function () {
  const TYPES = [
    { id: 'none', name: '없음', icon: '🚫' },
    { id: 'king', name: '꼬마 왕', icon: '👑' },
    { id: 'rabbit', name: '토끼', icon: '🐰' },
    { id: 'cat', name: '고양이', icon: '🐱' },
    { id: 'panda', name: '판다', icon: '🐼' },
    { id: 'token', name: '장기알 요정', icon: '🧚' },
  ];
  const LINES = {
    cheer: ['잘했어!', '최고야!', '좋아좋아!', '한 마리 잡았다!'],
    shock: ['안 돼~!', '으앗!', '괜찮아, 다시!', '아까워…'],
    hype: ['장군이다!', '몰아붙여!', '조금만 더!'],
    scared: ['위험해!', '왕을 지켜!', '피해야 해!'],
    win: ['이겼다!!', '우리가 최고!', '만세!'],
    lose: ['다음엔 이길 거야…', '힝…', '한 판 더!'],
    hello: ['힘내!', '같이 이기자!', '시작이다!'],
  };
  const TAU = Math.PI * 2;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* 하나의 마스코트 = 캔버스 + 말풍선 */
  function create(host, opts) {
    const wrap = document.createElement('div'); wrap.className = 'mascot' + (opts && opts.cls ? ' ' + opts.cls : '');
    const c = document.createElement('canvas'); c.width = c.height = 120;
    const bub = document.createElement('div'); bub.className = 'mascot-bub';
    wrap.appendChild(c); wrap.appendChild(bub); host.appendChild(wrap);
    const g = c.getContext('2d');
    const M = { type: 'none', side: 'cho', king: null, mood: 'idle', t0: performance.now(), until: 0, alive: true, bubT: 0 };
    function set(type, side, king) {
      M.type = type || 'none'; M.side = side || M.side; M.king = king || null;
      wrap.style.display = M.type === 'none' ? 'none' : '';
    }
    function react(kind, text) {
      if (M.type === 'none') return;
      M.mood = kind; M.t0 = performance.now(); M.until = M.t0 + (kind === 'win' || kind === 'lose' ? 999999 : 1800);
      const s = text || pick(LINES[kind] || LINES.hello);
      bub.textContent = s; bub.classList.remove('on'); void bub.offsetWidth; bub.classList.add('on');
      clearTimeout(M.bubT); M.bubT = setTimeout(() => bub.classList.remove('on'), kind === 'win' || kind === 'lose' ? 4000 : 1700);
    }
    function frame(now) {
      if (!M.alive) return;
      if (!wrap.isConnected) { M.alive = false; return; }
      if (now - (M.visT || 0) > (M.vis ? 2500 : 400)) { M.visT = now; M.vis = !!wrap.offsetParent; }   // v4.45.2 화면 배치 확인은 0.4초마다만
      if (M.type !== 'none' && M.vis && now - (M.lastDraw || 0) > 32) {   // 마스코트는 30fps면 충분
        M.lastDraw = now;
        if (now > M.until && M.mood !== 'idle') M.mood = 'idle';
        draw(g, M, (now - M.t0) / 1000, now / 1000);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { el: wrap, set, react, destroy: () => { M.alive = false; wrap.remove(); }, state: M };
  }

  /* ---------- 그리기 ---------- */
  function draw(g, M, t, T) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 120);
    // 몸짓: 대기 통통 · 환호 점프 · 놀람 움찔 · 겁 떨림 · 승리 빙글 · 패배 축
    let dy = Math.sin(T * 3) * 2, dx = 0, rot = 0, sq = 1;
    const m = M.mood;
    if (m === 'cheer' || m === 'hype' || m === 'win') { const h = Math.abs(Math.sin(t * (m === 'win' ? 7 : 9))); dy = -h * 16; sq = 1 + (1 - h) * 0.08; if (m === 'win') rot = Math.sin(t * 3.5) * 0.25; }
    else if (m === 'shock') { dy = t < 0.15 ? -t * 60 : -9 + Math.min(9, (t - 0.15) * 40); }
    else if (m === 'scared') { dx = Math.sin(t * 60) * 2.5; }
    else if (m === 'lose') { dy = 6; rot = -0.12; }
    else if (m === 'emote') { dy = -Math.abs(Math.sin(t * 8)) * 8; }
    // 그림자
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(60, 112, 26 - Math.min(10, -dy * 0.4), 6, 0, 0, TAU); g.fill();
    g.save(); g.translate(60 + dx, 112 + dy); g.rotate(rot); g.scale(2 - sq, sq);
    const face = m === 'cheer' || m === 'hype' || m === 'win' ? 'happy' : m === 'shock' || m === 'scared' ? 'shock' : m === 'lose' ? 'cry' : m === 'emote' ? 'happy' : (Math.floor(T * 0.4) % 7 === 0 && (T % 2.5) < 0.18 ? 'blink' : 'idle');
    if (M.type === 'king' && kingSprite(M)) drawKing(g, M, t, T);
    else if (M.type === 'rabbit') drawAnimal(g, 'rabbit', face, T);
    else if (M.type === 'cat') drawAnimal(g, 'cat', face, T);
    else if (M.type === 'panda') drawAnimal(g, 'panda', face, T);
    else drawToken(g, M, face, T);
    g.restore();
    // 효과: 환호 별, 겁 땀방울
    if (m === 'cheer' || m === 'win' || m === 'hype') stars(g, t);
    if (m === 'scared' || m === 'shock') { g.fillStyle = '#9fe3ff'; g.beginPath(); const y = 30 + (t * 30) % 20; g.moveTo(92, y); g.quadraticCurveTo(98, y + 10, 92, y + 12); g.quadraticCurveTo(86, y + 10, 92, y); g.fill(); }
  }
  function stars(g, t) {
    for (let i = 0; i < 4; i++) {
      const a = t * 3 + i * TAU / 4, x = 60 + Math.cos(a) * 44, y = 40 + Math.sin(a) * 16;
      g.save(); g.translate(x, y); g.rotate(t * 4); g.fillStyle = i % 2 ? '#ffe36b' : '#fff';
      g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.2 : 5.5, b = k * Math.PI / 5; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.fill(); g.restore();
    }
  }
  function kingSprite(M) { const k = M.king; return k && k.sprite ? MJ.spriteFor(k.sprite, M.side, 'K') : null; }
  function drawKing(g, M, t, T) {
    const sp = kingSprite(M);
    if (!MJ.Assets.img(sp.sheet)) return drawToken(g, M, 'idle', T);
    const A = sp.anims, m = M.mood;
    let an = 'move', f = 0;
    if (m === 'cheer' || m === 'hype') { an = 'attack'; f = Math.min(A.attack.n - 1, Math.floor(t * MJ.animFps(sp, an))); }
    else if (m === 'win') { an = A.dance ? 'dance' : 'attack'; f = Math.floor(t * MJ.animFps(sp, an)) % A[an].n; }
    else if (m === 'shock' || m === 'scared') { an = 'hit'; f = Math.floor(t * MJ.animFps(sp, an)) % A.hit.n; }
    else if (m === 'lose') { an = 'death'; f = Math.min(A.death.n - 2, Math.floor(t * MJ.animFps(sp, an))); }
    else if (m === 'emote') { an = A.dance ? 'dance' : 'move'; f = Math.floor(t * MJ.animFps(sp, an)) % A[an].n; }
    else { an = 'move'; f = Math.floor(T * 4) % A.move.n; }
    const r = 31 * (M.king.mascotScale || 1), k = 2 * r * 1.04 / 66;
    MJ.PieceArt.draw(g, 0, -51 * k, r, { s: M.side, t: 'K' }, { king: M.king, anim: [an, f], noBadge: true, aura: false, flip: false });
  }
  function eyes(g, face, x1, x2, y, col) {
    g.fillStyle = col || '#2a1a14'; g.strokeStyle = col || '#2a1a14'; g.lineWidth = 2.6; g.lineCap = 'round';
    if (face === 'happy') { [x1, x2].forEach(x => { g.beginPath(); g.arc(x, y + 2, 4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }); }
    else if (face === 'blink') { [x1, x2].forEach(x => { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.stroke(); }); }
    else if (face === 'shock') { [x1, x2].forEach(x => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill(); g.fillStyle = col || '#2a1a14'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }); }
    else if (face === 'cry') { [x1, x2].forEach(x => { g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x + 4, y + 1); g.stroke(); g.fillStyle = '#7fd4ff'; g.beginPath(); g.ellipse(x, y + 8, 2.2, 4, 0, 0, TAU); g.fill(); }); }
    else { [x1, x2].forEach(x => { g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 1.2, y - 1.3, 1.2, 0, TAU); g.fill(); g.fillStyle = col || '#2a1a14'; }); }
  }
  function mouth(g, face, x, y) {
    g.strokeStyle = '#5a2a1e'; g.fillStyle = '#c9455a'; g.lineWidth = 2.2; g.lineCap = 'round';
    if (face === 'happy') { g.beginPath(); g.arc(x, y - 1, 5, 0.1 * Math.PI, 0.9 * Math.PI); g.fill(); }
    else if (face === 'shock') { g.beginPath(); g.ellipse(x, y + 1, 3.5, 4.5, 0, 0, TAU); g.fill(); }
    else if (face === 'cry') { g.beginPath(); g.arc(x, y + 5, 4, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else { g.beginPath(); g.moveTo(x - 3, y); g.quadraticCurveTo(x, y + 3, x + 3, y); g.stroke(); }
  }
  function blush(g, x1, x2, y) { g.fillStyle = 'rgba(255,120,150,.45)'; [x1, x2].forEach(x => { g.beginPath(); g.ellipse(x, y, 5, 3, 0, 0, TAU); g.fill(); }); }
  function drawAnimal(g, kind, face, T) {
    const C = { rabbit: ['#ffffff', '#f2e6ea', '#ffb3c6'], cat: ['#ffc074', '#f09a3e', '#ffd9d0'], panda: ['#ffffff', '#ecebe6', '#2b2b2b'] }[kind];
    g.lineWidth = 2.4; g.strokeStyle = 'rgba(60,40,30,.55)';
    // 몸
    g.fillStyle = C[1]; g.beginPath(); g.ellipse(0, -14, 20, 16, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = kind === 'panda' ? C[2] : C[1];
    [[-14, -4], [14, -4]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 7, 5, 0, 0, TAU); g.fill(); g.stroke(); });
    // 귀
    if (kind === 'rabbit') {
      const w = Math.sin(T * 2) * 0.12;
      [[-9, -1], [9, 1]].forEach(([x, s]) => { g.save(); g.translate(x, -62); g.rotate(w * s + s * 0.12); g.fillStyle = C[0]; g.beginPath(); g.ellipse(0, -14, 7, 18, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = C[2]; g.beginPath(); g.ellipse(0, -14, 3.5, 13, 0, 0, TAU); g.fill(); g.restore(); });
    } else if (kind === 'cat') {
      [[-15, -1], [15, 1]].forEach(([x, s]) => { g.fillStyle = C[1]; g.beginPath(); g.moveTo(x - 10 * s, -64); g.lineTo(x + 2 * s, -86); g.lineTo(x + 10 * s, -60); g.closePath(); g.fill(); g.stroke(); g.fillStyle = C[2]; g.beginPath(); g.moveTo(x - 5 * s, -66); g.lineTo(x + 1 * s, -80); g.lineTo(x + 6 * s, -63); g.fill(); });
    } else {
      g.fillStyle = C[2]; [[-17], [17]].forEach(([x]) => { g.beginPath(); g.arc(x, -76, 8, 0, TAU); g.fill(); });
    }
    // 머리
    g.fillStyle = C[0]; g.beginPath(); g.ellipse(0, -52, 25, 22, 0, 0, TAU); g.fill(); g.stroke();
    if (kind === 'cat') { g.fillStyle = C[1]; g.beginPath(); g.ellipse(0, -70, 8, 4, 0, 0, TAU); g.fill(); }
    if (kind === 'panda') { g.fillStyle = C[2]; [[-10, 1], [10, -1]].forEach(([x, s]) => { g.save(); g.translate(x, -54); g.rotate(0.5 * s); g.beginPath(); g.ellipse(0, 0, 6.5, 8.5, 0, 0, TAU); g.fill(); g.restore(); }); }
    eyes(g, face, -10, 10, -54, kind === 'panda' ? '#fff' : null);
    if (kind === 'panda' && (face === 'idle' || face === 'blink')) { /* 흰 눈동자 위 점 */ }
    g.fillStyle = kind === 'cat' ? '#ff8c9a' : '#ff9ab0'; g.beginPath(); g.ellipse(0, -46, 2.6, 2, 0, 0, TAU); g.fill();
    mouth(g, face, 0, -41);
    blush(g, -16, 16, -45);
    if (kind === 'cat') { g.strokeStyle = 'rgba(80,50,30,.6)'; g.lineWidth = 1.2; [[-1], [1]].forEach(([s]) => { for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(s * 14, -45 + i * 3); g.lineTo(s * 26, -47 + i * 5); g.stroke(); } }); }
  }
  function drawToken(g, M, face, T) {
    const S = MJ.CONFIG.sides[M.side], tk = S.token || {}, face2 = tk.face || ['#ffe9bd', '#d39b55'];
    // 작은 팔·다리
    g.strokeStyle = '#7a4a1c'; g.lineWidth = 4; g.lineCap = 'round';
    const w = Math.sin(T * 6) * 0.4;
    g.beginPath(); g.moveTo(-26, -34); g.lineTo(-38, -46 + w * 10); g.moveTo(26, -34); g.lineTo(38, -46 - w * 10); g.stroke();
    g.beginPath(); g.moveTo(-9, -6); g.lineTo(-10, 0); g.moveTo(9, -6); g.lineTo(10, 0); g.stroke();
    // 장기알 몸 (두께 + 앞면)
    g.fillStyle = '#8a5524'; g.beginPath(); g.ellipse(0, -30, 30, 26, 0, 0, TAU); g.fill();
    const gr = g.createRadialGradient(-8, -46, 4, 0, -36, 32); gr.addColorStop(0, face2[0]); gr.addColorStop(1, face2[1]);
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, -36, 30, 26, 0, 0, TAU); g.fill();
    g.strokeStyle = S.aura || S.color; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -36, 26, 22, 0, 0, TAU); g.stroke();
    // 왕이면 글자 대신 작은 왕관
    g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(-10, -62); g.lineTo(-10, -70); g.lineTo(-5, -65); g.lineTo(0, -72); g.lineTo(5, -65); g.lineTo(10, -70); g.lineTo(10, -62); g.closePath(); g.fill();
    eyes(g, face, -10, 10, -40);
    mouth(g, face, 0, -30);
    blush(g, -17, 17, -32);
  }

  /* ---------- 대국 화면 연결 ---------- */
  let gm = null;
  function mountGame(side, king) {
    const type = (MJ.Store.get().loadout.mascot) || 'king';
    const host = document.querySelector('#cardBottom');
    if (!host) return;
    if (!gm || !gm.el.isConnected || gm.el.parentNode !== host) { if (gm) gm.destroy(); gm = create(host, { cls: 'in-strip' }); }
    gm.set(type, side, king);
    host.classList.toggle('has-mascot', type !== 'none');
    if (type !== 'none') setTimeout(() => gm && gm.react('hello'), 600);
  }
  function react(kind, text) { if (gm) gm.react(kind, text); }

  return { TYPES, create, mountGame, react };
})();
