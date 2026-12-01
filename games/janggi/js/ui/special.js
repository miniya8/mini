/* =========================================================
 * 스페셜 왕 — 미니 · 홍구 전용 연출
 *  - 전용 필살 컷인: 등장(대국 시작) · 장군 · 외통 · 꾸미기에서 고를 때
 *  - 승리 세리머니에 전용 빛줄기·입자
 *  - 판 위 왕 장기알 밑에 회전하는 금빛 왕관 고리
 *  - 꾸미기 카드에 '👑 스페셜' 금테
 *  왕 데이터에 special: { theme, ... } 를 넣으면 다른 왕도 스페셜이 됨
 * ========================================================= */
MJ.Special = (function () {
  const THEMES = {
    // 미니: 망토 휘날리는 전설의 꼬마 대왕 — 황금·진홍·별빛
    hero: { main: '#ffd34d', sub: '#ff3b55', deep: '#3a0614', glow: '#fff2b0', bg: ['#5b0c22', '#16020a'], particle: 'star',
      label: '전설의 망토 대왕', slash: ['#fff6c8', '#ffcf3a', '#ff3b55'] },
    // 홍구: 비취 투구의 꼬마 대장군 — 비취·금·불꽃
    jade: { main: '#5dffb0', sub: '#ffd34d', deep: '#04261a', glow: '#d9ffe9', bg: ['#0b4a32', '#02140d'], particle: 'flame',
      label: '비취 투구 대장군', slash: ['#eafff4', '#5dffb0', '#ffd34d'] },
  };
  const of = k => (k && k.special && THEMES[k.special.theme]) ? Object.assign({}, THEMES[k.special.theme], k.special) : null;
  const div = (c, h) => { const d = document.createElement('div'); d.className = c; if (h != null) d.innerHTML = h; return d; };
  const kingSprite = (k, side) => k.sprite ? MJ.spriteFor(k.sprite, side, 'K') : null;
  let busyUntil = 0;

  /* ---------- 전용 필살 컷인 ---------- */
  // o: { king, side, text, quote, mate, entrance }
  function cutin(o) {
    const T = of(o.king); if (!T) return 0;
    const now = performance.now(); if (now < busyUntil) return 0;
    const dur = o.mate ? 2600 : o.entrance ? 2300 : 1900;
    busyUntil = now + dur;
    const k = o.king, sp = kingSprite(k, o.side);
    const el = div('spc th-' + k.special.theme + (o.mate ? ' mate' : ''));
    el.style.setProperty('--m', T.main); el.style.setProperty('--s', T.sub); el.style.setProperty('--d', T.deep);
    el.style.setProperty('--g', T.glow); el.style.setProperty('--b1', T.bg[0]); el.style.setProperty('--b2', T.bg[1]);
    const fx = document.createElement('canvas'); fx.className = 'spc-fx'; el.appendChild(fx);
    el.appendChild(div('spc-band'));
    const ch = document.createElement('canvas'); ch.className = 'spc-char'; ch.width = ch.height = 520; el.appendChild(ch);
    const name = div('spc-name');
    name.innerHTML = `<small>👑 스페셜 왕 · ${T.label}</small><b></b><em></em><q></q>`;
    name.querySelector('b').textContent = k.name;
    name.querySelector('em').textContent = o.text || '등장!';
    name.querySelector('q').textContent = o.quote ? `"${o.quote}"` : '';
    el.appendChild(name);
    el.appendChild(div('spc-flash'));
    document.body.appendChild(el);

    const W = fx.width = Math.round(innerWidth * Math.min(2, devicePixelRatio || 1));
    const H = fx.height = Math.round(innerHeight * Math.min(2, devicePixelRatio || 1));
    const g = fx.getContext('2d'), cg = ch.getContext('2d');
    const parts = Array.from({ length: 46 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 0.4 + Math.random(), s: 0.5 + Math.random(), a: Math.random() * 6.3 }));
    // 캐릭터 동작 순서: 변신 → 공격 → (외통이면 원거리) → 공격 마지막 동작에서 멈춤
    const seq = sp ? [['transform', sp.anims.transform.n], ['attack', sp.anims.attack.n]].concat(o.mate && sp.anims.ranged ? [['ranged', sp.anims.ranged.n]] : []) : [];
    const t0 = performance.now(); let alive = true;
    try { MJ.Audio.play('slam', { vol: 0.8, rate: 0.75 }); } catch (e) {}
    if (o.entrance) setTimeout(() => { try { alive && MJ.Audio.play('firework', { vol: 0.45 }); } catch (e) {} }, 380);
    function frame(nowMs) {
      if (!alive || !el.isConnected) return;
      const t = (nowMs - t0) / 1000;
      // 배경: 방사형 속도선 + 입자
      g.clearRect(0, 0, W, H);
      const cx = W * 0.5, cy = H * 0.44;
      g.save(); g.translate(cx, cy); g.rotate(t * 0.25);
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2, w = (i % 3 ? 0.012 : 0.028);
        g.fillStyle = i % 2 ? T.main + '30' : T.sub + '22';
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, Math.hypot(W, H), a - w, a + w); g.closePath(); g.fill();
      }
      g.restore();
      parts.forEach(p => {
        p.y -= p.v * 4 * (T.particle === 'flame' ? 1.4 : 0.8); p.x += Math.sin(t * 2 + p.a) * 1.2;
        if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
        const sz = (T.particle === 'flame' ? 7 : 6) * p.s * (W / 400);
        g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 6 + p.a);
        if (T.particle === 'star') star(g, p.x, p.y, sz, t * 2 + p.a, p.a > 3 ? T.main : T.glow);
        else flame(g, p.x, p.y, sz, p.a > 3 ? T.main : T.sub);
      });
      g.globalAlpha = 1;
      // 칼빛 두 줄 (0.35초에 번쩍)
      const sl = Math.max(0, Math.min(1, (t - 0.3) / 0.25));
      if (sl > 0 && t < 1.4) {
        g.save(); g.globalAlpha = Math.max(0, 1 - (t - 0.55) / 0.85); g.lineCap = 'round';
        [[-1, 0.1], [1, -0.05]].forEach(([dir, off], j) => {
          const grd = g.createLinearGradient(0, 0, W, H); T.slash.forEach((c2, q) => grd.addColorStop(q / 2, c2));
          g.strokeStyle = grd; g.lineWidth = W * (0.03 - j * 0.01); g.shadowColor = T.main; g.shadowBlur = 30;
          g.beginPath(); const y1 = H * (0.25 + off), y2 = H * (0.65 + off);
          g.moveTo(dir < 0 ? 0 : W, y1); g.lineTo(dir < 0 ? W * sl : W - W * sl, y1 + (y2 - y1) * sl); g.stroke();
        });
        g.restore();
      }
      // 캐릭터
      cg.clearRect(0, 0, 520, 520);
      if (sp && MJ.Assets.img(sp.sheet)) {
        const sheet = MJ.Assets.img(sp.sheet), fps = 9;
        let e = Math.floor(t * fps), an = seq[seq.length - 1][0], f = seq[seq.length - 1][1] - 1;
        for (const [a, n] of seq) { if (e < n) { an = a; f = e; break; } e -= n; }
        const A = sp.anims[an];
        const kk = 520 / sp.tokenDiam * 0.36, dw = sp.frameW * kk, dh = sp.frameH * kk;
        cg.save(); cg.imageSmoothingQuality = 'high';
        cg.translate(260, 280);
        if (sp.face < 0) cg.scale(-1, 1);
        cg.shadowColor = T.main; cg.shadowBlur = 34;
        cg.drawImage(sheet, f * sp.frameW, A.row * sp.frameH, sp.frameW, sp.frameH, -dw / 2, -dh / 2, dw, dh);
        cg.shadowColor = T.glow; cg.shadowBlur = 8;
        cg.drawImage(sheet, f * sp.frameW, A.row * sp.frameH, sp.frameW, sp.frameH, -dw / 2, -dh / 2, dw, dh);
        cg.restore();
      } else {
        try { MJ.PieceArt.portrait(cg, 520, 520, k, o.side); } catch (e) {}
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    let gone = false;
    const end = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => { alive = false; el.remove(); o.onEnd && o.onEnd(); }, 320); busyUntil = performance.now() + 330; };
    el.addEventListener('click', end);
    setTimeout(end, dur - 320);
    try { navigator.vibrate && navigator.vibrate(o.mate ? [60, 40, 120] : 60); } catch (e) {}
    return dur;
  }
  function star(g, x, y, r, rot, c) {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = r;
    g.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.38 : r; const a = i * Math.PI / 4; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.restore();
  }
  function flame(g, x, y, r, c) {
    g.save(); g.translate(x, y); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = r * 1.5;
    g.beginPath(); g.moveTo(0, -r * 1.6); g.quadraticCurveTo(r, -r * 0.2, 0, r); g.quadraticCurveTo(-r, -r * 0.2, 0, -r * 1.6); g.fill(); g.restore();
  }

  /* ---------- 대국 시작 등장 컷인 (양쪽 중 스페셜 왕이 있으면) ---------- */
  // kings: [{king, side}], done: 모두 끝나면 불림 (눌러서 건너뛰면 바로 다음으로)
  function entrance(kings, done) {
    const list = kings.filter(x => of(x.king));
    if (!list.length || MJ.Store.get().settings.cutin === false) { done && done(); return false; }
    let i = 0;
    const next = () => {
      if (i >= list.length) { done && done(); return; }
      const x = list[i++]; busyUntil = 0;
      const d = cutin({ king: x.king, side: x.side, text: '등장!', quote: pick(MJ.quotesOf(x.king, 'select')), entrance: true, onEnd: () => setTimeout(next, 120) });
      if (!d) next();
    };
    next();
    return true;
  }
  const pick = a => (a && a.length ? a[Math.floor(Math.random() * a.length)] : '');

  /* ---------- 승리 세리머니 꾸미기 ---------- */
  function decorateCeremony(el, k) {
    const T = of(k); if (!T) return;
    el.classList.add('spc-cere', 'th-' + k.special.theme);
    el.style.setProperty('--m', T.main); el.style.setProperty('--s', T.sub); el.style.setProperty('--g', T.glow);
    el.insertBefore(div('spc-rays'), el.firstChild);
    const st = el.querySelector('.cere-stage');
    if (st) st.insertAdjacentHTML('afterbegin', `<div class="spc-badge">👑 스페셜 왕 · ${T.label}</div>`);
  }

  /* ---------- 판 위: 왕 장기알 밑 금빛 왕관 고리 (줄·기물을 가리지 않게 장기알 가장자리에만) ---------- */
  function ring(g, r, k) {
    const T = of(k); if (!T) return;
    const t = performance.now() / 1000;
    g.save();
    g.rotate(t * 0.8);
    g.lineWidth = Math.max(1.5, r * 0.09);
    g.setLineDash([r * 0.32, r * 0.18]);
    g.strokeStyle = T.main; g.shadowColor = T.main; g.shadowBlur = r * 0.5;
    g.globalAlpha = 0.75 + 0.25 * Math.sin(t * 3);
    g.beginPath(); g.arc(0, 0, r * 1.12, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]); g.rotate(-t * 1.6); g.fillStyle = T.glow;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; star(g, Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, r * 0.16, t, T.sub); }
    g.restore();
  }

  return { of, cutin, entrance, decorateCeremony, ring, isBusy: () => performance.now() < busyUntil };
})();
