/* =========================================================
 * 넓은 화면(폴드 펼침·가로) 대국 옆 칸
 *  - 👑 양쪽 왕 초상 크게 + 대사 말풍선 (애니 왕은 대기 동작)
 *  - 🎬 방금 움직인 기물 클로즈업 (이동/공격 → 대기 동작 반복)
 *  - ⚔️ 잡은 기물 진열대 (기물 그림 그대로, 점수 합계)
 *  - 🌫️ 장기판 그림을 흐리게 번진 배경 (#scr-game .gbg)
 *  보일 때만 그림(넓은 화면이 아니면 아무것도 안 함)
 * ========================================================= */
MJ.SidePanel = (function () {
  const PTS = { K: 0, R: 13, C: 7, H: 5, E: 3, A: 3, P: 2 };
  let root = null, raf = 0, last = { key: '', t0: 0, seq: null }, capKey = '', kingKey = '', bubbleT = {};
  const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; };
  const G = () => MJ.Game.state(), RD = () => MJ.Game.rd();
  const shown = () => root && root.offsetParent !== null && root.clientHeight > 60;

  function ensure() {
    if (root) return root;
    const lay = document.querySelector('#scr-game .game-layout'); if (!lay) return null;
    root = el('aside', 'gside');
    root.innerHTML = `
      <div class="gs-king opp"><canvas width="160" height="160"></canvas><div class="gs-kt"><b></b><small></small></div><div class="gs-bub"></div></div>
      <div class="gs-close"><div class="gs-h">🎬 방금 움직인 기물 · 전체 동작</div><div class="gs-cv"><canvas width="300" height="250"></canvas><span class="gs-mo"></span></div><div class="gs-cl"></div></div>
      <div class="gs-caps"><div class="gs-h">⚔️ 잡은 기물</div><div class="gs-row me"><span class="lbl"></span><div class="pcs"></div><b class="sc"></b></div><div class="gs-row opp"><span class="lbl"></span><div class="pcs"></div><b class="sc"></b></div></div>
      <div class="gs-king me"><canvas width="160" height="160"></canvas><div class="gs-kt"><b></b><small></small></div><div class="gs-bub"></div></div>`;
    lay.insertBefore(root, lay.querySelector('.pcard.bottom'));
    const scr = document.querySelector('#scr-game');
    if (!scr.querySelector('.gbg')) scr.insertBefore(el('div', 'gbg'), scr.firstChild);
    return root;
  }

  /* 장기판 그림 흐린 배경 */
  function background() {
    const st = G(); if (!st) return;
    const bg = document.querySelector('#scr-game .gbg'); if (!bg) return;
    const B = RD().state.boardDef || MJ.Registry.get('board', st.loadout ? st.loadout.board : MJ.Store.get().loadout.board);
    if (!B) return;
    const key = B.id;
    if (bg.dataset.key === key) return;
    bg.dataset.key = key;
    const c = B.colors || {}, bgc = c.bg || ['#2a1c10', '#0d0905'];
    bg.style.setProperty('--gimg', B.image ? `url("${new URL(B.image, location.href).href}")` :   /* 변수 속 상대 경로는 css 폴더 기준으로 풀려서 절대 주소로 */ `linear-gradient(${bgc[0]}, ${bgc[1]})`);
    bg.style.setProperty('--gtint', (c.line || '#ffd38a'));
  }

  /* 왕 카드 */
  function kingCard(kind, side) {
    const box = root.querySelector('.gs-king.' + kind); if (!box) return;
    const st = G(), k = MJ.Registry.get('king', (st.loadout || MJ.Store.get().loadout).kings[side]) || MJ.Registry.first('king');
    box.dataset.side = side; box._king = k;
    box.style.setProperty('--sc', MJ.CONFIG.sides[side].aura || MJ.CONFIG.sides[side].color);
    const nick = st.mode === 'online' && st.nicks ? (kind === 'me' ? '나' : st.nicks[side] || '상대') : MJ.CONFIG.sides[side].name;
    box.querySelector('b').textContent = k.name;
    box.querySelector('small').textContent = `${nick} · ${k.title || ''}`;
    box.classList.toggle('special', !!k.special);
    drawKing(box, null);
  }
  function drawKing(box, fr) {
    const k = box._king; if (!k) return;
    const c = box.querySelector('canvas');
    try { MJ.PieceArt.portrait(c.getContext('2d'), c.width, c.height, k, box.dataset.side, fr || undefined); } catch (e) {}
  }

  /* 방금 움직인 기물 */
  function closeup(force) {
    const st = G(), lm = RD().state.lastMove, box = root.querySelector('.gs-close');
    const p = lm && st.board[lm.to];
    const key = p ? `${p.id}|${lm.from}|${lm.to}|${st.ply}` : 'none';
    if (key === last.key && !force) return;
    last.key = key;
    const lab = box.querySelector('.gs-cl'), c = box.querySelector('canvas'), g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    if (!p) { lab.textContent = '아직 움직인 기물이 없어요'; last.sp = null; box.classList.add('empty'); motionTag(''); return; }
    box.classList.remove('empty');
    const L = st.loadout || MJ.Store.get().loadout;
    const skin = MJ.Registry.get('skin', (L.skins[p.s] || {})[p.t]) || MJ.Registry.get('skin', 'classic');
    const king = p.t === 'K' ? MJ.Registry.get('king', L.kings[p.s]) : null;
    let sp = null;
    if (p.t === 'K' && king && king.sprite) sp = MJ.spriteFor(king.sprite, p.s, 'K');
    else if (skin.sprite) sp = MJ.spriteFor(skin.sprite, p.s, p.t);
    last.fk = ''; last.p = p; last.skin = skin; last.king = king; last.sp = sp; last.t0 = performance.now() / 1000;
    const A = sp && sp.anims;
    // 방금 한 동작(이동/공격) 먼저 → 그다음 변신·이동·공격·원거리·피격·승리 춤·쓰러짐·복귀까지 전체 동작을 차례로 반복
    if (A) {
      const first = [[lm.cap ? (A.ranged && lm.ranged ? 'ranged' : 'attack') : 'move', 1]];
      const tour = [['transform', 1], ['move', 2], ['attack', 1], ['ranged', 1], ['hit', 1], ['dance', 2], ['death', 1], ['revert', 1]];
      last.seq = first.concat(tour).filter(x => A[x[0]]).map(([a, k]) => [a, A[a].n * k / sp.fps + 0.25, A[a].n]);
      last.loopFrom = 1;
    } else last.seq = null;
    const cap = lm.cap ? ` · ${MJ.pieceName(lm.cap.s, lm.cap.t)} 잡음!` : '';
    lab.innerHTML = `<b style="color:${MJ.CONFIG.sides[p.s].aura || MJ.CONFIG.sides[p.s].color}">${MJ.CONFIG.sides[p.s].name}</b> ${MJ.pieceName(p.s, p.t)} · ${skin.name}${cap}`;
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    drawClose(null);
  }
  const MOTION_KO = { transform: '✨ 변신', move: '👣 이동', attack: '⚔️ 공격', ranged: '🏹 원거리', hit: '💥 피격', dance: '🎉 승리 춤', death: '💀 쓰러짐', revert: '🔄 장기알로' };
  function motionTag(an) {
    const t = root.querySelector('.gs-mo'); if (!t) return;
    const txt = MOTION_KO[an] || ''; if (t.textContent === txt) return;
    t.textContent = txt; t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
  }
  function drawClose(fr) {
    const c = root.querySelector('.gs-close canvas'), g = c.getContext('2d'), p = last.p; if (!p) return;
    g.clearRect(0, 0, c.width, c.height);
    if (last.sp && MJ.Assets.img(last.sp.sheet)) {
      // 변신 캐릭터가 칸 밖으로 잘리지 않게 (unitScale 반영)
      const us = MJ.CONFIG.unitScale || 1;
      MJ.PieceArt.draw(g, c.width / 2, c.height * 0.5, c.height * 0.24 / us, p, { skin: last.skin, king: last.king, anim: fr || ['move', 0], noBadge: true });
    } else {
      MJ.PieceArt.draw(g, c.width / 2, c.height / 2, c.height * 0.3, p, { skin: last.skin, king: last.king, aura: true, glowPulse: 0.6 });
    }
  }

  /* 잡은 기물 진열대 */
  const capCache = new Map();
  function capCanvas(p) {
    const st = G(), L = st.loadout || MJ.Store.get().loadout;
    const skin = MJ.Registry.get('skin', (L.skins[p.s] || {})[p.t]) || MJ.Registry.get('skin', 'classic');
    const key = p.s + p.t + skin.id;
    let src = capCache.get(key);
    if (!src) {
      src = document.createElement('canvas'); src.width = src.height = 96;
      try { MJ.PieceArt.draw(src.getContext('2d'), 48, 48, 34, p, { skin, aura: false }); } catch (e) {}
      if (capCache.size > 60) capCache.clear();
      capCache.set(key, src);
    }
    const c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').drawImage(src, 0, 0);
    c.title = MJ.pieceName(p.s, p.t);
    return c;
  }
  function caps() {
    const st = G(), view = RD().state.view, other = MJ.other(view);
    const got = s => st.history.filter(h => h.m && h.side === s && h.m.cap).map(h => h.m.cap);
    const mine = got(view), theirs = got(other);
    const key = view + mine.map(p => p.id).join(',') + '|' + theirs.map(p => p.id).join(',');
    if (key === capKey) return;
    const grew = key.length > capKey.length && capKey.startsWith(view);
    capKey = key;
    const C = MJ.CONFIG.sides;
    [['me', view, mine], ['opp', other, theirs]].forEach(([kind, side, list]) => {
      const row = root.querySelector('.gs-row.' + kind);
      row.style.setProperty('--sc', C[side].aura || C[side].color);
      row.querySelector('.lbl').textContent = st.mode === 'online' ? (kind === 'me' ? '나' : '상대') : C[side].name;
      const pcs = row.querySelector('.pcs'); pcs.innerHTML = '';
      list.slice().sort((a, b) => PTS[b.t] - PTS[a.t]).forEach(p => pcs.appendChild(capCanvas(p)));
      if (!list.length) pcs.appendChild(el('span', 'none', '아직 없음'));
      row.querySelector('.sc').textContent = '+' + list.reduce((a, p) => a + (PTS[p.t] || 0), 0);
    });
    if (grew) { const r = root.querySelector('.gs-caps'); r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); }
  }

  /* 애니메이션: 클로즈업 + 왕 대기 동작 (보일 때만, 초당 약 12장) */
  let lastDraw = 0;
  function tick(now) {
    raf = 0;
    if (!shown() || !G()) return;
    // v4.12: 초당 약 10장, 판에서 연출 중일 때는 쉬어서 판 움직임을 먼저 부드럽게
    const rd0 = RD(), busy = rd0 && rd0.busy && rd0.busy();
    if (now - lastDraw > (busy ? 400 : 100)) {
      lastDraw = now; const t = now / 1000;
      if (last.seq && last.sp) {
        let e = t - last.t0, fr = null;
        const S = last.seq, first = S[0][1], loop = S.slice(1).reduce((a, x) => a + x[1], 0);
        if (e >= first && loop > 0) e = first + ((e - first) % loop);   // 처음 동작 뒤로는 전체 동작을 계속 반복
        for (const [an, d, n] of S) { if (e < d) { const i = Math.floor(e * last.sp.fps); fr = [an, i >= Math.round((d - 0.25) * last.sp.fps) ? n - 1 : i % n]; break; } e -= d; }
        const f2 = fr || [S[0][0], 0], k2 = f2.join(':');
        if (k2 !== last.fk) { last.fk = k2; drawClose(f2); motionTag(f2[0]); }   // 같은 장면이면 다시 안 그림
      }
      root.querySelectorAll('.gs-king').forEach(box => {
        const k = box._king; if (!k || !k.sprite || k.portrait) return;
        const sp = MJ.spriteFor(k.sprite, box.dataset.side, 'K'); if (!sp || !sp.anims.dance) return;
        const f = Math.floor(t * sp.fps * 0.8) % sp.anims.dance.n;
        if (box._f !== f) { box._f = f; drawKing(box, ['dance', f]); }
      });
    }
    raf = requestAnimationFrame(tick);
  }

  function update() {
    const st = G(); if (!st) return;
    if (!ensure()) return;
    background();
    if (!shown()) { cancelAnimationFrame(raf); raf = 0; return; }
    const view = RD().state.view, kk = view + '|' + JSON.stringify((st.loadout || {}).kings || {});
    if (kk !== kingKey) { kingKey = kk; kingCard('me', view); kingCard('opp', MJ.other(view)); }
    closeup(); caps();
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function say(side, txt) {
    if (!root || !txt) return;
    const box = [...root.querySelectorAll('.gs-king')].find(b => b.dataset.side === side); if (!box) return;
    const b = box.querySelector('.gs-bub'); b.textContent = txt; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    box.classList.remove('talk'); void box.offsetWidth; box.classList.add('talk');
    clearTimeout(bubbleT[side]); bubbleT[side] = setTimeout(() => { b.classList.remove('show'); box.classList.remove('talk'); }, 2600);
  }
  function reset() { last = { key: '', t0: 0, seq: null }; capKey = ''; kingKey = ''; }

  return { update, say, reset };
})();
