/* =========================================================
 * 🎭 스킨 쇼케이스 극장 — 기물 하나를 크게 띄워
 *    변신 → 이동 → 공격 → (상대 피격·쓰러짐) → 원거리 → 피격 → 쓰러짐 → 복귀 를 차례로 재생
 * MJ.Theater.open({ side, type, skin, king })
 * ========================================================= */
MJ.Theater = (function () {
  const st = { side: 'cho', type: 'R', skin: null, king: null, open: false };
  let root, cv, g, W = 0, H = 0, dpr = 1, raf = 0, last = 0, T = 0, steps = [], si = 0, phaseEl, titleEl;
  const L = () => MJ.Store.get().loadout;
  const TYPES = ['K', 'R', 'C', 'H', 'E', 'A', 'P'];
  const $ = s => root.querySelector(s);

  function build() {
    root = document.createElement('div'); root.id = 'theater'; root.className = 'theater';
    root.innerHTML = `<div class="th-box">
      <div class="th-top"><b class="th-title"></b><button class="icon-btn th-x">✕</button></div>
      <div class="th-stagewrap"><canvas class="th-stage"></canvas><div class="th-phase"></div></div>
      <div class="th-row th-types"></div>
      <div class="th-row th-sides"></div>
      <div class="th-row th-skins"><button class="icon-btn th-prev">‹</button><span class="th-name"></span><button class="icon-btn th-next">›</button></div>
      <div class="th-row th-acts"><button class="btn lacq th-replay">▶ 다시 보기</button><button class="btn gold-btn th-equip">이 스킨 장착</button></div>
    </div>`;
    document.body.appendChild(root);
    cv = $('.th-stage'); g = cv.getContext('2d'); phaseEl = $('.th-phase'); titleEl = $('.th-title');
    $('.th-x').onclick = close;
    root.addEventListener('click', e => { if (e.target === root) close(); });
    $('.th-replay').onclick = () => { MJ.Audio.sfx('button'); restart(); };
    $('.th-prev').onclick = () => cycle(-1);
    $('.th-next').onclick = () => cycle(1);
    $('.th-equip').onclick = equip;
  }
  function list() {
    if (st.type === 'K' && st.king) return MJ.Registry.list('king').filter(k => k.sprite);
    return MJ.Registry.list('skin', s => !s.types || s.types.includes(st.type));
  }
  function cycle(d) {
    MJ.Audio.sfx('select');
    const ls = list(); if (!ls.length) return;
    const cur = st.type === 'K' && st.king ? st.king : st.skin;
    let i = ls.findIndex(x => x.id === cur); i = (i + d + ls.length) % ls.length;
    if (st.type === 'K' && st.king) st.king = ls[i].id; else st.skin = ls[i].id;
    renderUi(); restart();
  }
  function equip() {
    const Lo = L();
    if (st.type === 'K' && st.king) { Lo.kings[st.side] = st.king; MJ.UI.toast('👑 ' + MJ.Registry.get('king', st.king).name + ' 장착!'); }
    else {
      const t = st.type === 'K' ? null : st.type;
      if (t) Lo.skins[st.side][t] = st.skin; else MJ.applySkinSide(Lo, st.side, st.skin);
      MJ.UI.toast(`♟️ ${MJ.CONFIG.sides[st.side].name} ${t ? MJ.pieceName(st.side, t) : '전체'} ← ${MJ.Registry.get('skin', st.skin).name}`);
    }
    MJ.Store.save(); MJ.emit('loadout'); MJ.Audio.sfx('select');
  }
  function renderUi() {
    const ty = $('.th-types'); ty.innerHTML = '';
    TYPES.forEach(t => {
      const b = document.createElement('button'); b.className = 'fx-chip' + (t === st.type ? ' on' : ''); b.textContent = MJ.pieceName(st.side, t);
      b.onclick = () => { st.type = t; if (t !== 'K') st.king = null; MJ.Audio.sfx('button'); renderUi(); restart(); };
      ty.appendChild(b);
    });
    const sd = $('.th-sides'); sd.innerHTML = '';
    sd.appendChild(MJ.UI.seg([{ v: 'cho', label: '초나라', cls: 'cho' }, { v: 'han', label: '한나라', cls: 'han' }], st.side, v => { st.side = v; renderUi(); restart(); }));
    const name = st.type === 'K' && st.king ? (MJ.Registry.get('king', st.king) || {}).name : (MJ.Registry.get('skin', st.skin) || {}).name;
    $('.th-name').textContent = name || '-';
    titleEl.textContent = `🎭 쇼케이스 극장 · ${MJ.pieceName(st.side, st.type)}`;
    $('.th-equip').textContent = st.type === 'K' && st.king ? '이 왕 장착' : '이 스킨 장착';
  }

  /* ---------- 무대 ---------- */
  function resize() {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
  }
  function pieceOf(side) { return { s: side, t: st.type, id: 'th-' + side }; }
  function optsOf(side, mine) {
    const skin = MJ.Registry.get('skin', mine ? st.skin : L().skins[side][st.type === 'K' ? 'R' : st.type]) || MJ.Registry.get('skin', 'classic');
    let king = null;
    if (st.type === 'K') king = MJ.Registry.get('king', mine && st.king ? st.king : L().kings[side]);
    return { skin, king };
  }
  function spOf(side, mine) {
    const o = optsOf(side, mine);
    const src = st.type === 'K' ? (o.king && o.king.sprite) || (o.skin.kingSprite) || o.skin.sprite : o.skin.sprite;
    const sp = src ? MJ.spriteFor(src, side, st.type) : null;
    if (sp) MJ.Assets.img(sp.sheet);
    return sp;
  }
  /* v4.80 지금 보는 스킨의 각성 짝 시트 (없으면 null) */
  function dualOf(a) {
    if (!MJ.Dual || !a.sp) return null; const m = /pieces\/([a-z0-9]+)\//.exec(a.sp.sheet), id = m && MJ.Dual.altOf(m[1]), sk = id && MJ.Registry.get('skin', id), sp = sk && MJ.spriteFor(sk.sprite, a.side, st.type); if (sp) MJ.Assets.img(sp.sheet); return sp;
  }
  /* 배우 상태 */
  let A, B, P;
  function restart() {
    const side = st.side, other = MJ.other(side);
    A = { side, mine: true, x: 0.27, anim: null, t0: 0, flip: false, alpha: 1, sp: spOf(side, true) };
    B = { side: other, mine: false, x: 0.76, anim: null, t0: 0, flip: true, alpha: 1, sp: spOf(other, false) };
    P = null;
    const dur = (a, n) => a.sp && a.sp.anims[n] ? MJ.animDur(a.sp, n) : 0.6;
    const play = (a, n, loop) => { a.anim = a.sp && a.sp.anims[n] ? n : null; a.t0 = T; a.loop = !!loop; };
    steps = [];
    const S = (label, d, start, update) => steps.push({ label, d, start, update });
    if (!A.sp) {
      S('이 스킨은 애니메이션이 없어요 — 장기알 모습', 3, () => {});
    } else {
      S('변신', dur(A, 'transform'), () => play(A, 'transform'));
      if (A.sp.anims.dance) S('대기 댄스', dur(A, 'dance') * 2, () => play(A, 'dance', true));
      if (A.sp.anims.taunt) S('도발', dur(A, 'taunt') * 2, () => play(A, 'taunt', true));
      S('이동', 1.3, () => play(A, 'move', true), k => { A.x = 0.27 + (0.56 - 0.27) * k; });
      const at = dur(A, 'attack');
      S('공격', at, () => { play(A, 'attack'); }, k => { if (k > 0.45 && B.anim !== 'hit' && B.sp) { play(B, 'hit'); MJ.Audio.sfx('capture'); } });
      S('상대 쓰러짐', B.sp ? dur(B, 'death') + 0.2 : 0.4, () => { play(A, 'attack'); A.t0 -= at; if (B.sp) play(B, 'death'); else B.alpha = 0; });
      S('제자리로', 0.9, () => { A.flip = true; play(A, 'move', true); B.alpha = 0; }, k => { A.x = 0.56 - (0.56 - 0.27) * k; });
      if (A.sp.anims.ranged) {
        S('원거리 공격 준비', 0.4, () => { A.flip = false; A.anim = null; B.alpha = 1; B.anim = null; });
        const rd = dur(A, 'ranged');
        S('원거리 공격', rd, () => play(A, 'ranged'), k => {
          if (k > 0.55 && !P) P = { x: 0.33, t0: T, proj: !!A.sp.anims.proj };
          if (P) P.x = Math.min(0.74, 0.33 + (T - P.t0) * 1.4);
        });
        S('명중', B.sp ? dur(B, 'hit') : 0.4, () => { P = null; if (B.sp) play(B, 'hit'); MJ.Audio.sfx('capture'); });
        S('상대 쓰러짐', B.sp ? dur(B, 'death') + 0.2 : 0.3, () => { if (B.sp) play(B, 'death'); });
      }
      if (A.sp.anims.ult) S('필살기', dur(A, 'ult'), () => { A.flip = false; B.alpha = 1; B.anim = null; play(A, 'ult'); }, k => { if (k > 0.62 && B.anim !== 'hit' && B.sp) { play(B, 'hit'); MJ.Audio.sfx('capture'); } });
      if (A.sp.anims.awake) {   // v4.43 각성
        S('각성', dur(A, 'awake') + 0.2, () => { A.flip = false; B.alpha = 0; play(A, 'awake'); });
        if (A.sp.anims.bidle) S('각성한 모습', Math.max(1.6, dur(A, 'bidle') * 2), () => play(A, 'bidle', true));
        if (A.sp.anims.batk) S('각성 공격', dur(A, 'batk'), () => play(A, 'batk'));
      }
      S('반격당함', dur(A, 'hit'), () => { B.alpha = 0; play(A, 'hit'); });
      S('쓰러짐', dur(A, 'death') + 0.3, () => play(A, 'death'));
      S('장기알로 복귀', dur(A, 'revert') + 0.6, () => play(A, 'revert'));
      const alt = dualOf(A);   // v4.80 두 벌 스킨: 각성한 모습도 이어서 보여 줌
      if (alt) {
        const D = n => (alt.anims[n] ? MJ.animDur(alt, n) : 0.6), go = (n, lp) => { A.sp = alt; A.dual = true; A.anim = n; A.t0 = T; A.loop = !!lp; };
        S('불리해지면… 유성 각성!', D('awake') + 0.4, () => { A.x = 0.27; A.flip = false; B.alpha = 0; go('awake'); MJ.Audio.play('awaken_meteor', { vol: 0.7 }); });
        S('각성한 모습', D('bidle') * 1.5, () => go('bidle', true));
        S('각성 이동', 1.2, () => go('move', true), k => { A.x = 0.27 + 0.29 * k; });
        S('각성 공격', D('attack'), () => { B.alpha = 1; B.anim = null; go('attack'); }, k => { if (k > 0.45 && B.anim !== 'hit' && B.sp) { play(B, 'hit'); MJ.Audio.sfx('capture'); } });
        S(alt.anims.ult ? '각성 필살기' : '각성 원거리 공격', D(alt.anims.ult ? 'ult' : 'ranged'), () => { B.anim = null; go(alt.anims.ult ? 'ult' : 'ranged'); }, k => { if (k > 0.62 && B.anim !== 'hit' && B.sp) { play(B, 'hit'); MJ.Audio.sfx('capture'); } });
        S('승리 자세', D('dance') * 1.5, () => { B.alpha = 0; go('dance', true); });
        S('힘이 풀려 쓰러짐', D('death') + 0.3, () => go('death'));
      }
    }
    si = 0; T = 0; steps[0].t0 = 0; steps[0].start();
  }
  function step(dt) {
    T += dt;
    let s = steps[si];
    if (!s) return;
    const k = Math.min(1, (T - s.t0) / s.d);
    s.update && s.update(k);
    if (k >= 1) {
      si++;
      if (si >= steps.length) { si = 0; T = 0; restart(); return; }
      s = steps[si]; s.t0 = T; s.start();
    }
    phaseEl.textContent = s.label;
  }
  function drawActor(a) {
    if (a.alpha <= 0) return;
    const R = Math.min(W * 0.12, H * 0.2), x = W * a.x, y = H * 0.62;
    const o = optsOf(a.side, a.mine), piece = pieceOf(a.side);
    let anim = null;
    if (a.sp && a.anim) {
      const An = a.sp.anims[a.anim]; let f = Math.floor((T - a.t0) * MJ.animFps(a.sp, a.anim));
      f = a.loop ? f % An.n : Math.min(An.n - 1, f);
      anim = [a.anim, f];
    }
    // 바닥 그림자
    g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + R * 1.05, R * 1.1, R * 0.25, 0, 0, 7); g.fill(); g.restore();
    MJ.PieceArt.draw(g, x, y, R, piece, { skin: o.skin, king: o.king, sprite: a.dual ? a.sp : null, anim, flip: a.flip, alpha: a.alpha, glowPulse: 0.5 + 0.5 * Math.sin(T * 4), noBadge: true });
  }
  function frame(now) {
    if (!st.open) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!W) resize();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    // 배경: 지금 장기판 그림을 흐리게
    const Bd = MJ.Registry.get('board', L().board), im = Bd && MJ.Assets.img(Bd.image);
    if (im) { g.save(); g.globalAlpha = 0.5; g.drawImage(im, 0, (H - W) / 2, W, W); g.restore(); }
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(10,6,20,.55)'); gr.addColorStop(0.7, 'rgba(10,6,20,.2)'); gr.addColorStop(1, 'rgba(10,6,20,.8)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // 무대 바닥
    const fl = g.createRadialGradient(W / 2, H * 0.78, 10, W / 2, H * 0.78, W * 0.6); fl.addColorStop(0, 'rgba(255,220,140,.25)'); fl.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = fl; g.fillRect(0, H * 0.5, W, H * 0.5);
    step(dt);
    drawActor(B); drawActor(A);
    if (P) {
      const R = Math.min(W * 0.12, H * 0.2), x = W * P.x, y = H * 0.6;
      if (P.proj && A.sp) {
        const An = A.sp.anims.proj, f = Math.floor((T - P.t0) * MJ.animFps(A.sp, 'proj')) % An.n;
        MJ.PieceArt.draw(g, x, y, R, pieceOf(A.side), { skin: optsOf(A.side, true).skin, king: optsOf(A.side, true).king, anim: ['proj', f], aura: false, flip: false });
      } else {
        const c = MJ.CONFIG.sides[A.side].aura; g.save(); g.globalCompositeOperation = 'lighter';
        const og = g.createRadialGradient(x, y, 0, x, y, R * 0.7); og.addColorStop(0, '#fff'); og.addColorStop(0.3, c); og.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = og; g.beginPath(); g.arc(x, y, R * 0.7, 0, 7); g.fill(); g.restore();
      }
    }
  }

  function open(o) {
    o = o || {};
    if (!root) build();
    st.side = o.side || 'cho'; st.type = o.type || 'R';
    st.king = o.king || null; if (st.king) st.type = 'K';
    st.skin = o.skin || L().skins[st.side][st.type === 'K' ? 'R' : st.type];
    st.open = true; root.classList.add('show');
    W = 0; renderUi();
    requestAnimationFrame(() => { resize(); restart(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); });
  }
  function close() { st.open = false; cancelAnimationFrame(raf); if (root) root.classList.remove('show'); MJ.Audio.sfx('button'); }
  window.addEventListener('resize', () => { if (st.open) resize(); });
  return { open, close };
})();
