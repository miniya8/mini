/* =========================================================
 * 연출 쇼 — 필살기 컷인(장군·외통) · 입장 연출 · 승리 세리머니
 *  스타일: thunder(번개·불꽃) · sakura(벚꽃) · stage(무대 조명) · ink(수묵화)
 *  꾸미기 '효과' 탭에서 고름: loadout.intro / loadout.ceremony
 * ========================================================= */
MJ.Show = (function () {
  const STYLES = [
    { id: 'thunder', name: '번개·불꽃', icon: '⚡' },
    { id: 'sakura', name: '벚꽃', icon: '🌸' },
    { id: 'stage', name: '무대 조명', icon: '🎤' },
    { id: 'ink', name: '수묵화', icon: '🖌️' },
  ];
  const INTROS = [{ id: 'classic', name: '기본', icon: '🆚' }].concat(STYLES);
  const CEREMONIES = [{ id: 'none', name: '없음', icon: '🚫' }].concat(STYLES);
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  const sfx = (k, o) => { try { MJ.Audio.play(k, o); } catch (e) {} };
  const div = (cls, html) => { const d = document.createElement('div'); d.className = cls; if (html != null) d.innerHTML = html; return d; };
  const kingSprite = (k, side) => (k && k.sprite ? MJ.spriteFor(k.sprite, side, 'K') : null);

  /* ---------- 화면 가득 캔버스 이펙트 (스타일별 입자) ---------- */
  function fxCanvas(host, style, mode) {
    const c = document.createElement('canvas'); c.className = 'show-fx';
    host.appendChild(c);
    const LT = !!MJ.LITE, dpr = LT ? 1 : Math.min(2, window.devicePixelRatio || 1);   // v4.45.1 휴대폰: 번지는 빛 위주라 1배로 충분
    let W = 0, H = 0;
    const size = () => { const r = mode === 'intro' && host.parentNode === document.body ? { width: innerWidth, height: innerHeight } : host.getBoundingClientRect(); W = r.width || innerWidth; H = r.height || innerHeight; c.width = W * dpr; c.height = H * dpr; };
    size();
    const g = c.getContext('2d');
    const P = [], t0 = performance.now();
    let bolts = [], alive = true, last = t0;
    const petal = () => ({ k: 'petal', x: rand(-0.1, 1.1) * W, y: rand(-0.3, 0) * H, vx: rand(20, 70), vy: rand(40, 110), r: rand(5, 10), a: rand(0, TAU), va: rand(-3, 3), w: rand(0, TAU), c: ['#ffb7d0', '#ffd3e3', '#ff8fb8', '#fff0f5'][Math.random() * 4 | 0] });
    const ember = () => ({ k: 'ember', x: rand(0.1, 0.9) * W, y: H + 10, vx: rand(-20, 20), vy: -rand(60, 200), r: rand(1.5, 3.5), life: rand(1, 2.4), t: 0, c: ['#ffd34d', '#ff8c3a', '#ff4d2a'][Math.random() * 3 | 0] });
    const spark = () => ({ k: 'spark', x: rand(0, W), y: rand(0, H * 0.8), r: rand(1, 3), life: rand(0.4, 1.2), t: 0, c: ['#ffffff', '#ffe3ff', '#bff3ff', '#fff3a0'][Math.random() * 4 | 0] });
    const blot = (x, y, R, at) => ({ k: 'blot', x, y, R, at, seed: Math.random() * 1000 });
    if (style === 'sakura') for (let i = 0; i < (mode === 'cere' ? 70 : 90); i++) { const p = petal(); p.y = rand(-0.2, 1) * H; P.push(p); }
    if (style === 'ink') {
      if (mode === 'intro') { P.push(blot(W * 0.25, H * 0.3, W * 0.5, 0.05), blot(W * 0.78, H * 0.72, W * 0.55, 0.2), blot(W * 0.5, H * 0.5, W * 0.32, 0.45)); }
      else { P.push(blot(W * 0.5, H * 0.42, Math.min(W, H) * 0.42, 0.1), blot(W * 0.3, H * 0.55, W * 0.18, 0.35), blot(W * 0.72, H * 0.32, W * 0.14, 0.5)); }
    }
    function bolt(x0, y0, x1, y1) {
      const pts = [[x0, y0]], n = 12;
      for (let i = 1; i < n; i++) { const u = i / n; pts.push([x0 + (x1 - x0) * u + rand(-1, 1) * W * 0.06, y0 + (y1 - y0) * u + rand(-1, 1) * 10]); }
      pts.push([x1, y1]);
      bolts.push({ pts, t: 0, life: 0.35 });
    }
    function step(now) {
      if (!alive) return;
      if (!c.isConnected) { alive = false; return; }
      if (LT && now - last < 13) { requestAnimationFrame(step); return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (style === 'thunder') {
        if (Math.random() < dt * 40) P.push(ember());
        if ((t > 0.3 && t - dt <= 0.3) || (t > 0.85 && t - dt <= 0.85) || (mode === 'cere' && Math.random() < dt * 0.9)) {
          const x = rand(0.15, 0.85) * W; bolt(x, -10, x + rand(-0.15, 0.15) * W, rand(0.45, 0.75) * H); sfx('slam', { vol: 0.25, rate: 1.6 });
        }
        if (mode === 'cere') { // 왕 뒤의 불기둥
          const gr = g.createRadialGradient(W / 2, H * 0.5, 10, W / 2, H * 0.5, H * 0.45);
          const k = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3);
          gr.addColorStop(0, `rgba(255,200,80,${0.55 * k})`); gr.addColorStop(0.45, `rgba(255,90,30,${0.35 * k})`); gr.addColorStop(1, 'rgba(120,0,0,0)');
          g.fillStyle = gr; g.fillRect(0, 0, W, H);
          if (Math.random() < dt * 60) { const e = ember(); e.x = W / 2 + rand(-60, 60); e.y = H * 0.75; e.vy *= 1.6; P.push(e); }
        }
      } else if (style === 'sakura') {
        if (mode === 'cere') { const gr = g.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, H * 0.5); gr.addColorStop(0, 'rgba(255,190,220,.45)'); gr.addColorStop(1, 'rgba(255,190,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
        if (P.length < 120 && Math.random() < dt * 25) P.push(petal());
      } else if (style === 'stage') {
        // 위에서 내려오는 두 줄기 조명
        const sw = Math.sin(t * 1.3) * 0.22;
        [[0.12, 1], [0.88, -1]].forEach(([sx, d]) => {
          const tx = (0.5 + d * sw * (mode === 'cere' ? 0.25 : 1)) * W, ty = (mode === 'cere' ? 0.62 : 0.55) * H;
          const gr = g.createLinearGradient(sx * W, 0, tx, ty);
          gr.addColorStop(0, 'rgba(255,250,220,.55)'); gr.addColorStop(1, 'rgba(255,250,220,0.06)');
          g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr;
          g.beginPath(); g.moveTo(sx * W - 14, -10); g.lineTo(sx * W + 14, -10); g.lineTo(tx + W * 0.2, ty); g.lineTo(tx - W * 0.2, ty); g.closePath(); g.fill();
          g.globalAlpha = 0.35; g.beginPath(); g.ellipse(tx, ty, W * 0.2, 18, 0, 0, TAU); g.fill(); g.restore();
        });
        if (Math.random() < dt * 30) P.push(spark());
        if (mode === 'cere') { // 응원봉 물결
          const n = 13;
          for (let i = 0; i < n; i++) {
            const x = (i + 0.5) / n * W, a = Math.sin(t * 4 + i * 0.7) * 0.5, col = ['#ff5fa2', '#5fd8ff', '#ffe35f', '#b07bff'][i % 4];
            g.save(); g.translate(x, H + 6); g.rotate(a); if (LT) { g.globalAlpha = 0.6; g.drawImage(MJ.glowSprite(col), -24, -84, 48, 74); g.globalAlpha = 1; } else { g.shadowColor = col; g.shadowBlur = 16; } g.fillStyle = col;
            g.fillRect(-4, -70, 8, 46); g.fillStyle = '#333'; g.fillRect(-4, -24, 8, 26); g.restore();
          }
        }
      }
      // 입자
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        if (p.k === 'petal') {
          p.w += dt * 2; p.x += (p.vx + Math.sin(p.w) * 30) * dt; p.y += p.vy * dt; p.a += p.va * dt;
          if (p.y > H + 20) { if (style === 'sakura') { p.y = -20; p.x = rand(-0.1, 1) * W; } else P.splice(i, 1); continue; }
          g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, 0.55 + 0.45 * Math.sin(p.w * 2)); g.fillStyle = p.c;
          g.beginPath(); g.moveTo(0, -p.r); g.quadraticCurveTo(p.r, -p.r * 0.2, 0, p.r); g.quadraticCurveTo(-p.r, -p.r * 0.2, 0, -p.r); g.fill(); g.restore();
        } else if (p.k === 'ember' || p.k === 'spark') {
          p.t += dt; if (p.t > p.life) { P.splice(i, 1); continue; }
          if (p.k === 'ember') { p.x += p.vx * dt; p.y += p.vy * dt; }
          const a = p.k === 'spark' ? Math.sin(p.t / p.life * Math.PI) : 1 - p.t / p.life;
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = p.c; if (LT) { const z = p.r * 5 + 4; g.drawImage(MJ.glowSprite(p.c), p.x - z, p.y - z, z * 2, z * 2); } else { g.shadowColor = p.c; g.shadowBlur = 10; }
          if (p.k === 'spark') { g.translate(p.x, p.y); g.rotate(t); g.fillRect(-p.r * 3, -p.r * 0.4, p.r * 6, p.r * 0.8); g.fillRect(-p.r * 0.4, -p.r * 3, p.r * 0.8, p.r * 6); }
          else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
          g.restore();
        } else if (p.k === 'blot') {
          const u = Math.max(0, Math.min(1, (t - p.at) / 0.55)); if (!u) continue;
          const e = 1 - Math.pow(1 - u, 3);
          g.save(); g.fillStyle = 'rgba(16,12,10,.86)';
          for (let j = 0; j < 26; j++) {
            const ang = j / 26 * TAU + p.seed, rr = p.R * e * (0.55 + 0.45 * Math.abs(Math.sin(p.seed + j * 1.7)));
            g.beginPath(); g.arc(p.x + Math.cos(ang) * rr * 0.55, p.y + Math.sin(ang) * rr * 0.55, rr * 0.5, 0, TAU); g.fill();
          }
          for (let j = 0; j < 10; j++) { // 튄 먹물
            const ang = p.seed * 3 + j * 2.3, d = p.R * e * (1 + (j % 3) * 0.25);
            g.beginPath(); g.arc(p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d, 3 + (j % 4) * 3 * e, 0, TAU); g.fill();
          }
          g.restore();
        }
      }
      // 번개
      bolts = bolts.filter(b => (b.t += dt) < b.life);
      bolts.forEach(b => {
        const a = 1 - b.t / b.life;
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(200,230,255,${a})`; g.shadowColor = '#9fd8ff'; g.shadowBlur = LT ? 0 : 24; g.lineWidth = 5; g.lineJoin = 'round';
        g.beginPath(); b.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
        g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 2; g.stroke();
        g.fillStyle = `rgba(200,230,255,${a * 0.18})`; g.fillRect(0, 0, W, H); g.restore();
      });
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    return { stop: () => { alive = false; c.remove(); } };
  }

  /* ---------- 입장 연출: 기존 VS 화면에 스타일 입히기 ---------- */
  function decorateIntro(el, style) {
    if (!style || style === 'classic') return;
    el.classList.add('st-' + style);
    fxCanvas(el, style, 'intro');
    if (style === 'ink') el.insertAdjacentHTML('beforeend', '<div class="ink-seal">대국</div>');
    if (style === 'stage') sfx('firework', { vol: 0.25, rate: 1.3 });
  }

  /* ---------- 필살기 컷인: 장군·외통 ---------- */
  let cutBusy = 0;
  function cutin(o) {
    if (MJ.Store.get().settings.cutin === false) return;
    if (performance.now() < cutBusy) return;
    // 장군은 위쪽 띠 배너(판을 가리지 않음), 외통(승리)만 화면 전체 컷인
    if (MJ.Special && !o.mate && !o.full) { MJ.Special.banner(o); return; }
    if (MJ.Special && MJ.Special.styleOf(o.king, o.side)) { const d = MJ.Special.cutin(o); if (d) cutBusy = performance.now() + d; return; }
    const big = !!o.mate, dur = big ? 1500 : 1150;
    cutBusy = performance.now() + dur;
    const S = MJ.CONFIG.sides[o.side], col = S.aura || S.color;
    const el = div('cutin' + (big ? ' big' : '') + (o.fromTop ? ' rev' : ''));
    el.style.setProperty('--cc', col); el.style.setProperty('--cd', S.dark || S.color);
    const band = div('band'); band.appendChild(div('lines'));
    const c = document.createElement('canvas'); c.width = c.height = 300;
    const k = o.king, sp = kingSprite(k, o.side);
    try {
      const anim = sp ? ['attack', Math.max(1, Math.round(sp.anims.attack.n * 0.55))] : null;
      MJ.PieceArt.portrait(c.getContext('2d'), 300, 300, k, o.side, anim);
    } catch (e) {}
    band.appendChild(c);
    const tx = div('ctext', `<b>${o.text}</b><small></small>`);
    tx.querySelector('small').textContent = `${k.name}${o.quote ? ` · "${o.quote}"` : ''}`;
    band.appendChild(tx);
    el.appendChild(band);
    document.body.appendChild(el);
    sfx('slam', { vol: 0.7, rate: big ? 0.8 : 1.1 });
    setTimeout(() => el.classList.add('out'), dur - 260);
    setTimeout(() => el.remove(), dur);
  }

  /* ---------- 승리 세리머니 ---------- */
  let cere = null;
  function ceremony(o) {
    const style = o.style || MJ.Store.get().loadout.ceremony || 'thunder';
    if (style === 'none') return 0;
    stopCeremony();
    const S = MJ.CONFIG.sides[o.side], col = S.aura || S.color, k = o.king;
    const el = div('cere st-' + style);
    el.style.setProperty('--cc', col);
    const fx = fxCanvas(el, style, 'cere');
    const stage = div('cere-stage');
    const c = document.createElement('canvas'); c.width = c.height = 340; c.className = 'cere-char';
    stage.appendChild(c);
    const tt = div('cere-text', `<b>${o.title || '승리!'}</b><span></span><q></q>`);
    tt.querySelector('span').textContent = `${S.name} · ${k.name}`;
    tt.querySelector('q').textContent = o.quote || '';
    stage.appendChild(tt);
    el.appendChild(stage);
    if (style === 'ink') el.appendChild(div('ink-seal big', '승리'));
    el.addEventListener('click', stopCeremony);
    if (MJ.Special) MJ.Special.decorateCeremony(el, k);
    document.body.appendChild(el);
    // 캐릭터: 시트가 있으면 변신 → (댄스 또는 공격·이동) 반복, 없으면 초상이 통통
    const g = c.getContext('2d'), sp = kingSprite(k, o.side), t0 = performance.now();
    const seq = sp ? (sp.anims.dance ? [['dance', 99]] : [['attack', 1], ['move', 2], ['attack', 1], ['hit', 0]].filter(x => x[1])) : null;
    let alive = true, lastD = 0;
    function draw(now) {
      if (!alive || !el.isConnected) return;
      if (MJ.LITE && now - lastD < 30) { requestAnimationFrame(draw); return; } lastD = now;   // 캐릭터 동작은 초당 30장이면 충분
      const t = (now - t0) / 1000;
      g.clearRect(0, 0, 340, 340);
      if (sp && MJ.Assets.img(sp.sheet)) {
        let an, f; const tr = MJ.animDur(sp, 'transform');
        if (t < tr) { an = 'transform'; f = Math.floor(t * MJ.animFps(sp, an)); }
        else {
          let e = t - tr; const L = seq.map(([a, n]) => MJ.animDur(sp, a) * Math.min(n, 3)), tot = L.reduce((a, b) => a + b, 0);
          e %= tot; let i = 0; while (e >= L[i]) { e -= L[i]; i++; }
          an = seq[i][0]; f = Math.floor(e * MJ.animFps(sp, an)) % sp.anims[an].n;
        }
        const r = 70, bob = an === 'dance' ? 0 : Math.abs(Math.sin(t * 3)) * -6;
        MJ.PieceArt.draw(g, 170, 340 - 22 - 51 * (2 * r * 1.04 / 66) + bob, r, { s: o.side, t: 'K' }, { king: k, anim: [an, f], noBadge: true, glowPulse: 0.5 + 0.5 * Math.sin(t * 4) });
      } else {
        const s = 1 + Math.abs(Math.sin(t * 3.2)) * 0.06;
        g.save(); g.translate(170, 170); g.scale(s, s); g.beginPath(); g.arc(0, 0, 130, 0, TAU); g.clip();
        g.translate(-130, -130); MJ.PieceArt.portrait(g, 260, 260, k, o.side); g.restore();
        g.save(); g.strokeStyle = col; g.lineWidth = 6; g.shadowColor = col; g.shadowBlur = MJ.LITE ? 0 : 20; g.beginPath(); g.arc(170, 170, 130 * s, 0, TAU); g.stroke(); g.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    if (style === 'ink') setTimeout(() => sfx('slam', { vol: 0.9, rate: 0.9 }), 900);
    if (style === 'stage') sfx('firework', { vol: 0.4 });
    cere = { el, stop: () => { alive = false; fx.stop(); el.classList.add('out'); setTimeout(() => el.remove(), 350); } };
    return 1;
  }
  function stopCeremony() { if (cere) { cere.stop(); cere = null; } }

  /* 꾸미기 미리보기 */
  function preview(kind, style) {
    const L = MJ.Store.get().loadout, side = 'cho', k = MJ.Registry.get('king', L.kings[side]) || MJ.Registry.first('king');
    if (kind === 'cutin') {   // 장군 띠 배너 → 이어서 외통 전체 컷인
      cutin({ side, king: k, text: '장군!', quote: (MJ.quotesOf(k, 'check') || [''])[0] });
      setTimeout(() => cutin({ side, king: k, text: '외통!', mate: true, quote: (MJ.quotesOf(k, 'win') || [''])[0] }), 1700);
    }
    else if (kind === 'ceremony') { if (ceremony({ side, king: k, style, quote: (MJ.quotesOf(k, 'win') || [''])[0] })) setTimeout(stopCeremony, 3800); }
    else if (kind === 'intro') {
      const el = div('vs-intro preview');
      const half = (s, cls) => {
        const kk = MJ.Registry.get('king', L.kings[s]) || k, SS = MJ.CONFIG.sides[s];
        const h = div('half ' + cls); h.style.setProperty(cls === 'top' ? '--c2' : '--c1', SS.color); h.style.setProperty('--ring', SS.aura || SS.color);
        const c = document.createElement('canvas'); c.width = c.height = 320;
        try { MJ.PieceArt.portrait(c.getContext('2d'), 320, 320, kk, s); } catch (e) {}
        const w = div('who', `<small>${SS.name}</small><b></b><q></q>`); w.querySelector('b').textContent = kk.name;
        h.appendChild(c); h.appendChild(w); return h;
      };
      el.appendChild(half('han', 'top')); el.appendChild(half('cho', 'bot'));
      el.insertAdjacentHTML('beforeend', '<div class="vs-big">VS</div><div class="vs-flash"></div>');
      document.body.appendChild(el);
      decorateIntro(el, style);
      setTimeout(() => sfx('slam'), 420);
      const fin = () => { el.classList.add('out'); setTimeout(() => el.remove(), 450); };
      el.addEventListener('click', fin); setTimeout(fin, 2300);
    }
  }

  return { INTROS, CEREMONIES, decorateIntro, cutin, ceremony, stopCeremony, preview, covering: () => !!cere || !!(MJ.Special && MJ.Special.covering()) };
})();
