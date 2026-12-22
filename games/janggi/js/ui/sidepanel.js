/* =========================================================
 * 넓은 화면(폴드 펼침·가로) 대국 옆 칸
 *  - 👑 양쪽 왕 초상 크게 + 대사 말풍선 (애니 왕은 대기 동작)
 *  - 🎬 방금 움직인 기물 무대 (v4.35: 장기판 그림 배경·카메라 확대·흔들림, 잡으면 두 기물 결투 장면 + KO·점수·대사)
 *  - 🎯 노리는 기물 · ⚠️ 위험한 기물 ('도와줘!') · 🔥 연속 잡기 배너 · 👑 이번 판 MVP
 *  - ⚔️ 잡은 기물 진열대 (기물 그림 그대로, 점수 합계)
 *  - 🌫️ 장기판 그림을 흐리게 번진 배경 (#scr-game .gbg)
 *  보일 때만 그림(넓은 화면이 아니면 아무것도 안 함)
 * ========================================================= */
MJ.SidePanel = (function () {
  const PTS = { K: 0, R: 13, C: 7, H: 5, E: 3, A: 3, P: 2 };
  let root = null, raf = 0, last = { key: '', t0: 0, seq: null }, capKey = '', kingKey = '', bubbleT = {};
  const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; };
  const G = () => MJ.Game.state(), RD = () => MJ.Game.rd();
  /* v4.71 칸 크기는 바뀔 때만 알림으로 받아 둠: 수를 둘 때마다 화면 배치를 억지로 다시 계산시키던 것을 없앰 */
  let RW = 0, RH = 0; const shown = () => RW > 0 && RH > 60;

  function ensure() {
    if (root) return root;
    const lay = document.querySelector('#scr-game .game-layout'); if (!lay) return null;
    root = el('aside', 'gside');
    root.innerHTML = `
      <div class="gs-king opp"><canvas width="160" height="160"></canvas><div class="gs-kt"><b></b><small></small></div><div class="gs-bub"></div></div>
      <div class="gs-mvp none"><span class="mv-cr">👑</span><span class="mv-pc"></span><div class="mv-t"></div><span class="mv-b">MVP</span></div>
      <div class="gs-close"><div class="gs-h">📈 형세와 수순</div><div class="gs-cv"><canvas width="300" height="250"></canvas><span class="gs-mo"></span><div class="gs-fx"></div></div><div class="gs-cl"></div>
        <div class="gs-info"><div class="gi-g"></div><div class="gi-h"><b>최근 수순</b><button type="button">전체 보기</button></div><ul class="movelog v2 gi-log"></ul></div>
        <div class="gs-thr"><div class="tg"><span class="lbl">🎯 노림</span><div class="pcs"></div></div><div class="dg"><span class="lbl"></span><div class="pcs"></div></div></div></div>
      <div class="gs-caps"><div class="gs-h">⚔️ 잡은 기물</div><div class="gs-row me"><span class="lbl"></span><div class="pcs"></div><b class="sc"></b></div><div class="gs-row opp"><span class="lbl"></span><div class="pcs"></div><b class="sc"></b></div></div>
      <div class="gs-king me"><canvas width="160" height="160"></canvas><div class="gs-kt"><b></b><small></small></div><div class="gs-bub"></div></div>`;
    new ResizeObserver(() => { const w = root.clientWidth, h = root.clientHeight; if (w === RW && h === RH) return; RW = w; RH = h; run(); }).observe(root);
    root.querySelector('.gi-h button').onclick = () => MJ.Game.moveLog();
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

  /* ---------- v4.60 가벼운 옆 칸(기본): 형세 그래프 + 최근 수순. 한 수 둘 때와 형세가 나왔을 때만 다시 만듦 (쉴 새 없이 그리는 것 없음) ---------- */
  const stageOn = () => MJ.Store.get().settings.sidePanel === 'stage';
  let infoT = 0;
  function info() { clearTimeout(infoT); infoT = setTimeout(drawInfo, 60); }
  function drawInfo() {
    if (!root || stageOn() || !shown()) return; const st = G(); if (!st) return;
    const box = root.querySelector('.gi-g'), ul = root.querySelector('.gi-log'), g = MJ.Game.evalGraph(true);
    box.innerHTML = ''; box.appendChild(g || el('p', 'gi-none', '몇 수 두면 형세 그래프가 나와요'));
    const { rows } = MJ.Game.logRows(16); ul.innerHTML = rows || '<li><span>아직 둔 수가 없어요</span></li>'; fit();
  }

  /* v4.71 칸 높이에 맞춰 덜 중요한 것부터 접음 (t1 왕 카드 작게 → t2 그래프 낮게 → t3 왕 카드 숨김 → t4 잡은 기물 숨김 → t5 수순 숨김 → t6 노림수 숨김).
     수순은 온전히 들어가는 줄만 남겨 반쯤 잘린 줄이 없게 함 */
  const TS = ['t1', 't2', 't3', 't4', 't5', 't6'], ROW = 28; let fitKey = '', logH = 0;   // ROW: style.css 의 .gi-log li 높이
  function fit(force) {
    if (!root || !shown()) return; const st = stageOn(), box = root.querySelector('.gs-close'), inf = root.querySelector('.gs-info'), ul = root.querySelector('.gi-log');
    const k = [RW, RH, st, root.querySelector('.gs-mvp').classList.contains('none'), !!root.querySelector('.ev-graph'), !!root.querySelector('.ev-graph small')].join();
    if (k !== fitKey || force) {
      fitKey = k; root.classList.remove(...TS);
      const bad = () => root.scrollHeight > root.clientHeight + 1 || box.scrollHeight > box.clientHeight + 1 || (!st && (inf.scrollHeight > inf.clientHeight + 1 || (!root.classList.contains('t5') && ul.clientHeight < 58)));
      for (const c of TS) { if (!bad()) break; root.classList.add(c); }
      logH = ul.clientHeight;
    }
    if (st || root.classList.contains('t5')) return;
    const li = ul.children, n = Math.max(1, Math.floor((logH + 1) / ROW));
    for (let i = 0; i < li.length; i++) li[i].hidden = i < li.length - n;
  }

  /* 방금 움직인 기물 */
  /* ---------- v4.35 무대 클로즈업: 결투 장면 · 무대 배경 · 카메라 ---------- */
  const fps0 = 11;
  const BIG = { R: 1, C: 1, H: 1 };
  const LINE_A = { R: ['길을 비켜라!', '정면 돌파!'], C: ['넘어서 한 방!', '포격 명중!'], H: ['날아올라 일격!', '말발굽 맛 좀 봐라!'],
    E: ['육중한 한 방!', '밀어붙인다!'], A: ['궁은 내가 지킨다!', '가까이 오지 마!'], P: ['한 걸음씩 전진!', '작다고 얕보지 마!'], K: ['왕이 직접 나섰다!', '내가 상대해 주마!'] };
  const LINE_PAIR = { RC: '포 따위!', CR: '한 방이면 충분해!', HR: '대어 낚았다!', PR: '졸이 차를 잡았다!?', PC: '작은 고추가 맵다!', PH: '작은 고추가 맵다!',
    EC: '코끼리 발 맛 좀 봐라!', RR: '차는 하나면 충분해!', CC: '포끼리 한판!', AR: '궁성 침입 금지!', KR: '왕의 일격!' };
  const CRY = ['으악!', '이럴 수가!', '억울해…!', '다음엔 안 져!', '아직 할 말이…!'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const val = t => (MJ.CONFIG.pieceValues || PTS)[t] || 0;

  function skinOf(p) {
    const L = G().loadout || MJ.Store.get().loadout;
    const skin = MJ.Registry.get('skin', (L.skins[p.s] || {})[p.t]) || MJ.Registry.get('skin', 'classic');
    const king = p.t === 'K' ? MJ.Registry.get('king', L.kings[p.s]) : null;
    let sp = null;
    if (p.t === 'K' && king && king.sprite) sp = MJ.spriteFor(king.sprite, p.s, 'K');
    else if (skin.sprite) sp = MJ.spriteFor(skin.sprite, p.s, p.t);
    return { p, skin, king, sp, A: sp && sp.anims, fps: (sp && sp.fps) || fps0 };
  }
  const dur = (U, an, k) => (U.A && U.A[an] ? MJ.animDur(U.sp, an) * (k || 1) : 0);
  const frameAt = (U, an, e, hold) => { const n = U.A[an].n, w = e * MJ.animFps(U.sp, an), i = Math.floor(w), f = hold && i >= n ? n - 1 : i % n; return [an, f, hold && i >= n ? 0 : w - i, hold ? Math.min(n - 1, f + 1) : (f + 1) % n]; };

  function closeup(force) {
    const st = G(), lm = RD().state.lastMove, box = root.querySelector('.gs-close');
    const p = lm && st.board[lm.to];
    const key = p ? `${p.id}|${lm.from}|${lm.to}|${st.ply}` : 'none';
    if (key === last.key && !force) return;
    last.key = key;
    const lab = box.querySelector('.gs-cl');
    clearFx();
    threats(p, lm);
    if (!stageOn()) { last.U = null; info(); return; }
    if (!p) { lab.textContent = '아직 움직인 기물이 없어요'; last.U = null; box.classList.add('empty'); motionTag(''); drawStage(0); return; }
    box.classList.remove('empty');
    const U = skinOf(p);
    last.U = U; last.fk = ''; last.t0 = performance.now() / 1000; last.fired = {}; last.loopN = 0;
    last.bg = stageBg();
    const [r0, c0] = MJ.Rules.rc(lm.from), [r1, c1] = MJ.Rules.rc(lm.to);
    const dist = Math.hypot(r1 - r0, c1 - c0);
    if (lm.cap) {
      const V = skinOf(lm.cap);
      const ranged = dist >= 1.9 && U.A && U.A.ranged;
      last.mode = 'duel'; last.V = V; last.ranged = !!ranged;
      const tA = 0.5, dAtk = ranged ? dur(U, 'ranged') || 0.9 : dur(U, 'attack') || 0.8;
      const tImp = ranged ? tA + dAtk * 0.55 + 0.32 : tA + dAtk * 0.6;
      const dHit = Math.max(0.35, dur(V, 'hit')), dDie = dur(V, 'death') || 0.7;
      last.T = { tA, dAtk, tImp, dHit, tD: tImp + dHit + dDie, tEnd: tImp + dHit + dDie + 2.4 };
      const pair = LINE_PAIR[p.t + lm.cap.t];
      const upset = val(lm.cap.t) - val(p.t) >= 6;
      last.lines = { a: (upset ? '대이변! ' : '') + (pair || pick(LINE_A[p.t] || ['받아라!'])), v: pick(CRY) };
      last.pts = PTS[lm.cap.t] || 0;
      // 연속 잡기
      let n = 0;
      for (let i = st.history.length - 1; i >= 0; i--) { const h = st.history[i]; if (h.side !== p.s || h.skill) continue; if (h.m && h.m.cap) n++; else break; }
      last.combo = n;
    } else {
      last.mode = 'run'; last.V = null; last.combo = 0;
      const tour = [['dance', 2], ['attack', 1], ['dance', 1], ['ranged', 1], ['dance', 1], ['hit', 1]];
      last.seq = U.A ? tour.filter(x => U.A[x[0]]).map(([an, k]) => [an, dur(U, an, k) + 0.2]) : null;
    }
    const cap = lm.cap ? ` · ${MJ.pieceName(lm.cap.s, lm.cap.t)} 잡음!` : '';
    lab.innerHTML = `<b style="color:${MJ.CONFIG.sides[p.s].aura || MJ.CONFIG.sides[p.s].color}">${MJ.CONFIG.sides[p.s].name}</b> ${MJ.pieceName(p.s, p.t)} · ${U.skin.name}${cap}`;
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    if (last.combo >= 2) fx('combo', last.combo === 2 ? '더블!' : last.combo === 3 ? '트리플!' : last.combo === 4 ? '쿼드라!' : `${last.combo}연속!!`);
    drawStage(0);
  }
  const MOTION_KO = { transform: '✨ 변신', move: '👣 이동', attack: '⚔️ 공격', ranged: '🏹 원거리', hit: '💥 피격', dance: '🎉 승리 춤', death: '💀 쓰러짐', revert: '🔄 장기알로', duel: '⚔️ 결투', run: '💨 출격' };
  function motionTag(an) {
    const t = root.querySelector('.gs-mo'); if (!t) return;
    const txt = MOTION_KO[an] || ''; if (t.textContent === txt) return;
    t.textContent = txt; t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
  }

  /* 화면 위 글자 (KO · 점수 · 연속 · 말풍선) */
  function fx(cls, txt) {
    const box = root.querySelector('.gs-fx'); if (!box) return;
    const d = el('div', 'gfx ' + cls, txt); box.appendChild(d);
    setTimeout(() => d.remove(), cls === 'combo' ? 2400 : 1700);
  }
  function clearFx() { const box = root && root.querySelector('.gs-fx'); if (box) box.innerHTML = ''; }

  /* 무대 배경: 지금 장기판 그림 */
  function stageBg() {
    const st = G(); const B = RD().state.boardDef || MJ.Registry.get('board', st.loadout ? st.loadout.board : MJ.Store.get().loadout.board);
    const c = (B && B.colors) || {};
    return { img: B && B.image, bg: c.bg || ['#2a1c10', '#0d0905'], line: c.line || '#ffd38a' };
  }
  function drawBg(g, W, H, scroll) {
    const bg = last.bg || { bg: ['#2a1c10', '#0d0905'], line: '#ffd38a' };
    const im = bg.img && MJ.Assets.img(bg.img);
    const x0 = -W * 0.3, w = W * 1.6;
    if (im) {
      const s = Math.max(w / im.width, H * 1.3 / im.height), iw = im.width * s, ih = im.height * s;
      let ox = -((scroll * W) % iw); if (ox > 0) ox -= iw;
      for (let x = x0 + ox; x < x0 + w; x += iw) g.drawImage(im, x, (H - ih) / 2, iw, ih);
    } else {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg.bg[0]); gr.addColorStop(1, bg.bg[1]);
      g.fillStyle = gr; g.fillRect(x0, -H * 0.2, w, H * 1.4);
    }
    // 위는 어둡게, 바닥 띠
    const sh = g.createLinearGradient(0, 0, 0, H);
    sh.addColorStop(0, 'rgba(8,4,14,.78)'); sh.addColorStop(0.55, 'rgba(8,4,14,.35)'); sh.addColorStop(0.72, 'rgba(8,4,14,.55)'); sh.addColorStop(1, 'rgba(8,4,14,.9)');
    g.fillStyle = sh; g.fillRect(x0, -H * 0.2, w, H * 1.4);
    g.save(); g.globalAlpha = 0.35; g.strokeStyle = bg.line; g.lineWidth = 1;
    const fy = H * 0.8;
    g.beginPath(); g.moveTo(x0, fy); g.lineTo(x0 + w, fy); g.stroke();
    for (let i = -8; i <= 8; i++) { const x = W / 2 + i * 34 - ((scroll * W * 1.6) % 34); g.beginPath(); g.moveTo(x, fy); g.lineTo(W / 2 + (x - W / 2) * 1.8, H * 1.1); g.stroke(); }
    g.restore();
  }
  function speedLines(g, W, H, a, dir) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = Math.min(1, a) * 0.55; g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const y = ((i * 37 + Math.floor(performance.now() / 60) * 13) % (H * 0.9)) + H * 0.05, L = 20 + (i * 29) % 50, x = ((i * 71 + performance.now() / 4) % (W + 80)) - 40;
      g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * dir, y); g.stroke();
    }
    g.restore();
  }
  function shadow(g, x, fy, w) {
    g.save(); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, fy, w, w * 0.22, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  function unit(g, U, x, y, r, anim, o) {
    const us = MJ.CONFIG.unitScale || 1;
    const k = (r * 2 * 1.04) / ((U.sp && U.sp.tokenDiam) || 72) * us;
    shadow(g, x, U.sp ? y + 68 * k : y + r * 0.9, r * (U.sp ? 1.0 : 0.9));
    o = Object.assign({ skin: U.skin, king: U.king, noBadge: true }, o || {});
    if (U.sp && MJ.Assets.img(U.sp.sheet) && anim) o.anim = anim;
    else { o.aura = o.aura != null ? o.aura : true; o.glowPulse = 0.6; }
    MJ.PieceArt.draw(g, x, y, r, U.p, o);
  }
  function bolt(g, U, x, y, r, e) {   // 탄환 그림이 없을 때: 진영 색 빛 덩어리
    const c = (U.skin.projGlow && (U.skin.projGlow[U.p.t] || U.skin.projGlow.all)) || MJ.CONFIG.sides[U.p.s].aura || '#ffd34d';
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * (0.9 + 0.2 * Math.sin(e * 30)), 0, Math.PI * 2); g.fill(); g.restore();
  }

  function drawStage(t) {
    const c = root.querySelector('.gs-close canvas'), g = c.getContext('2d');
    if (c.clientWidth > 40 && c.clientHeight > 40) {   // 칸 모양에 맞춰 무대를 가로로 넓힘 (높이 250 기준)
      const w2 = Math.max(220, Math.min(520, Math.round(250 * c.clientWidth / c.clientHeight)));
      if (c.width !== w2 || c.height !== 250) { c.width = w2; c.height = 250; }
    }
    const W = c.width, H = c.height;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    const U = last.U;
    if (!U) { drawBg(g, W, H, t * 0.02); return; }
    const us = MJ.CONFIG.unitScale || 1;
    let zoom = 1, fx0 = W / 2, sx = 0, sy = 0, scroll = t * 0.02, lines = 0, dir = 1;
    const draws = [];
    if (last.mode === 'duel') {
      const T = last.T, V = last.V, e = t % T.tEnd;   // 결투 장면을 계속 반복
      const loop = Math.floor(t / T.tEnd); if (loop !== last.loopN) { last.loopN = loop; last.fired = {}; }
      const r = H * 0.2 / us, y = H * 0.5;
      let ax = W * 0.28, an = null, vAn = null, vAlpha = 1, vFlash = 0, vx = W * 0.72, tag = 'duel';
      const UA = U.A, VA = V.A;
      if (e < T.tA) { an = UA && UA.dance ? frameAt(U, 'dance', e) : null; vAn = VA && VA.dance ? frameAt(V, 'dance', e) : null; zoom = 1 + 0.08 * (e / T.tA); }
      else if (e < T.tA + T.dAtk) {
        const k = e - T.tA; tag = last.ranged ? 'ranged' : 'attack';
        an = UA ? frameAt(U, last.ranged ? 'ranged' : (UA.attack ? 'attack' : 'move'), k, true) : null;
        if (!last.ranged) { const q = Math.min(1, k / (T.dAtk * 0.45)); ax = W * (0.28 + 0.2 * q * (2 - q)); lines = 1 - k / T.dAtk; }
        vAn = e < T.tImp ? (VA && VA.dance ? frameAt(V, 'dance', e) : null) : null;
        zoom = 1.08 + 0.06 * Math.min(1, k / T.dAtk);
        if (!last.fired.a && last.loopN === 0) { last.fired.a = 1; fx('say a', last.lines.a); }
      } else { an = UA && UA.dance ? frameAt(U, 'dance', e - T.tA - T.dAtk) : null; ax = last.ranged ? W * 0.28 : W * 0.46; }
      // 피격 · 쓰러짐
      if (e >= T.tImp) {
        const k = e - T.tImp;
        if (k < T.dHit) { vAn = VA && VA.hit ? frameAt(V, 'hit', k, true) : (VA && VA.dance ? ['dance', 0] : null); vFlash = Math.max(0, 1 - k / 0.25); vx = W * 0.72 + Math.sin(k * 60) * 4; tag = 'hit'; }
        else if (e < T.tD) { const kd = k - T.dHit; vAn = VA && VA.death ? frameAt(V, 'death', kd, true) : null; if (!VA || !VA.death) vAlpha = Math.max(0, 1 - kd / 0.7); tag = 'death'; }
        else { vAlpha = 0; tag = 'dance'; }
        if (k < 0.4) { const a = (1 - k / 0.4) * 7; sx = (Math.random() - 0.5) * a; sy = (Math.random() - 0.5) * a; }
        zoom = e < T.tD ? 1.16 - 0.1 * Math.min(1, k / (T.tD - T.tImp)) : 1.04;
        fx0 = W * 0.6;
        if (!last.fired.imp) { last.fired.imp = 1; if (last.loopN === 0) fx('say v', last.lines.v); }
        if (k >= T.dHit && !last.fired.ko) { last.fired.ko = 1; fx('ko', 'KO!'); if (last.pts) fx('pts', '+' + last.pts); }
      }
      motionTag(tag);
      draws.push(() => { if (vAlpha > 0) unit(g, V, vx, y, r, vAn, { flip: true, alpha: vAlpha, flash: vFlash }); });
      draws.push(() => unit(g, U, ax, y, r, an, {}));
      // 탄환
      if (last.ranged && e >= T.tA + T.dAtk * 0.55 && e < T.tImp) {
        const q = (e - (T.tA + T.dAtk * 0.55)) / (T.tImp - (T.tA + T.dAtk * 0.55)), px = W * (0.34 + 0.34 * q), py = y - r * 0.2;
        draws.push(() => { if (UA && UA.proj && MJ.Assets.img(U.sp.sheet)) MJ.PieceArt.draw(g, px, py, r * 0.8, U.p, { skin: U.skin, king: U.king, anim: frameAt(U, 'proj', e), noBadge: true, aura: false }); else bolt(g, U, px, py, r * 0.35, e); });
        lines = 0.6;
      }
      // 폭발
      if (e >= T.tImp && e < T.tImp + 0.6) {
        const k = e - T.tImp;
        draws.push(() => { if (UA && UA.boom && MJ.Assets.img(U.sp.sheet)) MJ.PieceArt.draw(g, W * 0.72, y, r * 0.9, U.p, { skin: U.skin, king: U.king, anim: frameAt(U, 'boom', k, true), noBadge: true, aura: false }); else bolt(g, U, W * 0.72, y, r * (0.4 + k * 1.4), e); });
      }
    } else {
      const r = H * 0.23 / us, y = H * 0.48, A = U.A, run = 1.1;
      let x = W / 2, an = null, tag = 'run';
      if (t < run) {
        const q = t / run; x = W * (-0.2 + 0.7 * (1 - Math.pow(1 - q, 2.2)));
        an = A ? (A.move ? frameAt(U, 'move', t) : A.dance ? frameAt(U, 'dance', t) : null) : null;
        scroll = t * 0.6; lines = 1 - q; zoom = 1.06;
      } else if (last.seq && last.seq.length) {
        const S = last.seq, tot = S.reduce((a, s) => a + s[1], 0); let e = (t - run) % tot;
        scroll = run * 0.6 + (t - run) * 0.02;
        for (const [a, d] of S) {
          if (e < d) {
            an = frameAt(U, a, e, true); tag = a;
            if (a === 'attack' || a === 'ranged') { const k = e / d; zoom = 1 + 0.12 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2); lines = 0.7 * (1 - k); if (k > 0.45 && k < 0.6) { sx = (Math.random() - 0.5) * 4; } }
            if (a === 'ranged' && A.proj && e > d * 0.5) { const q = (e - d * 0.5) / (d * 0.5); const px = W * (0.6 + 0.6 * q); draws.push(() => MJ.PieceArt.draw(g, px, y - r * 0.2, r * 0.8, U.p, { skin: U.skin, king: U.king, anim: frameAt(U, 'proj', e), noBadge: true, aura: false })); }
            break;
          }
          e -= d;
        }
      } else { scroll = run * 0.6 + (t - run) * 0.02; zoom = 1 + 0.03 * Math.sin(t * 2); }
      motionTag(tag);
      draws.unshift(() => unit(g, U, x, y + (U.sp ? 0 : Math.abs(Math.sin(t * 5)) * -6), r, an, {}));
    }
    g.translate(fx0 + sx, H / 2 + sy); g.scale(zoom, zoom); g.translate(-fx0, -H / 2);   // 초점(fx0) 기준 확대 + 흔들림
    drawBg(g, W, H, scroll);
    speedLines(g, W, H, lines, dir);
    draws.forEach(f => f());
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* 노림수 · 위험한 기물 */
  function threats(p, lm) {
    const box = root.querySelector('.gs-thr'); if (!box) return;
    const st = G(), R = MJ.Rules;
    const tg = box.querySelector('.tg .pcs'), dg = box.querySelector('.dg .pcs');
    tg.innerHTML = ''; dg.innerHTML = '';
    let nT = 0, nD = 0;
    if (p && !st.over) {
      try {
        const seen = new Set();
        R.legalFrom(st.board, p.s, lm.to).filter(m => m.cap).sort((a, b) => val(b.cap.t) - val(a.cap.t)).forEach(m => {
          if (seen.has(m.to) || nT >= 4) return; seen.add(m.to); nT++;
          const w = el('span', 'tgt' + (m.cap.t === 'K' ? ' king' : '')); w.appendChild(capCanvas(m.cap)); tg.appendChild(w);
        });
      } catch (e) {}
    }
    if (!st.over) {
      try {
        const side = st.turn, foe = MJ.other(side), hit = new Map();
        R.legalMoves(st.board, foe).forEach(m => { if (m.cap && m.cap.s === side && m.cap.t !== 'K' && !hit.has(m.to)) hit.set(m.to, m.cap); });
        [...hit.values()].sort((a, b) => val(b.t) - val(a.t)).slice(0, 4).forEach((q, i) => {
          const w = el('span', 'dng'); w.style.setProperty('--d', (i * 0.13) + 's'); w.appendChild(capCanvas(q));
          dg.appendChild(w); nD++;
        });
        box.querySelector('.dg .lbl').innerHTML = `⚠️ <b style="color:${MJ.CONFIG.sides[side].aura || MJ.CONFIG.sides[side].color}">${side === 'cho' ? '초' : '한'}</b> 위험`;
      } catch (e) {}
    }
    if (!nT) tg.appendChild(el('span', 'none', '없음')); if (!nD) dg.appendChild(el('span', 'none', '없음'));   // 줄이 생겼다 없어졌다 하며 칸이 출렁이지 않게 늘 두 줄
  }

  /* MVP: 이번 판에서 가장 많이 잡은 기물 */
  let mvpKey = '';
  function mvp() {
    const box = root.querySelector('.gs-mvp'); if (!box) return;
    const st = G(), cnt = new Map();
    st.history.forEach(h => { if (h.m && h.m.cap && h.pid != null) { const o = cnt.get(h.pid) || { n: 0, s: h.side, t: h.t }; o.n++; cnt.set(h.pid, o); } });
    let best = null, bid = null;
    cnt.forEach((o, id) => { if (o.n >= 2 && (!best || o.n > best.n || (o.n === best.n && val(o.t) > val(best.t)))) { best = o; bid = id; } });
    const alive = bid != null && st.board.some(q => q && q.id === bid);
    const key = best ? `${bid}|${best.n}|${alive}` : '';
    if (key === mvpKey) return;
    const grew = best && mvpKey && !mvpKey.startsWith(bid + '|') || (best && !mvpKey);
    mvpKey = key;
    box.classList.toggle('none', !best);
    if (!best) return;
    const piece = { s: best.s, t: best.t, id: bid };
    const cv = box.querySelector('.mv-pc'); cv.innerHTML = ''; cv.appendChild(capCanvas(piece));
    const sc = MJ.CONFIG.sides[best.s].aura || MJ.CONFIG.sides[best.s].color;
    box.querySelector('.mv-t').innerHTML = `<b style="color:${sc}">${MJ.CONFIG.sides[best.s].name}</b> ${MJ.pieceName(best.s, best.t)} · <em>${best.n}마리</em> 잡음${alive ? '' : ' <small>(전사)</small>'}`;
    box.classList.toggle('dead', !alive);
    if (grew) { box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); }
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
      const w = Math.max(60, RW - 98), n = list.length; pcs.style.setProperty('--ov', n > 1 ? Math.min(0, (w - 28) / (n - 1) - 28).toFixed(1) + 'px' : '0px');   // 많이 잡아도 한 줄: 넘치면 겹쳐 놓음
      row.querySelector('.sc').textContent = '+' + list.reduce((a, p) => a + (PTS[p.t] || 0), 0);
    });
    if (grew) { const r = root.querySelector('.gs-caps'); r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); }
  }

  /* 애니메이션: 무대 + 왕 대기 동작 (보일 때만) */
  let lastDraw = 0;
  function tick(now) {
    raf = 0;
    if (!shown() || !G() || !stageOn()) return;
    // 판에서 연출 중일 때는 쉬어서 판 움직임을 먼저 부드럽게 (v4.35 무대는 초당 약 20장)
    const rd0 = RD(), busy = rd0 && rd0.busy && rd0.busy();
    if (now - lastDraw > (busy ? 400 : 50)) {
      lastDraw = now; const t = now / 1000;
      if (last.U) drawStage(t - last.t0);
      if (Math.floor(t * 10) % 2 === 0) root.querySelectorAll('.gs-king').forEach(box => {
        const k = box._king; if (!k || !k.sprite || k.portrait) return;
        const sp = MJ.spriteFor(k.sprite, box.dataset.side, 'K'); if (!sp || !sp.anims.dance) return;
        const f = Math.floor(t * MJ.animFps(sp, 'dance') * 0.9) % sp.anims.dance.n;
        if (box._f !== f) { box._f = f; drawKing(box, ['dance', f]); }
      });
    }
    raf = requestAnimationFrame(tick);
  }

  /* v4.71 기물이 움직이는 동안에는 미뤘다가 끝나면 한 번만 고침 (움직임을 먼저 부드럽게) */
  let upT = 0, upN = 0;
  function update() {
    if (!G() || !ensure()) return; if (stageOn() || !last.key) { run(); return; }
    if (upT) return; upN = 0; const go = () => { upT = 0; if (G() && RD().busy() && ++upN < 40) { upT = setTimeout(go, 120); return; } run(); }; upT = setTimeout(go, 30);
  }
  function run() {
    const st = G(); if (!st) return;
    if (!ensure()) return;
    background();
    if (!shown()) { cancelAnimationFrame(raf); raf = 0; return; }
    if (root.classList.contains('stage') !== stageOn()) { root.classList.toggle('stage', stageOn()); last.key = ''; root.querySelector('.gs-close .gs-h').textContent = stageOn() ? '🎬 방금 움직인 기물 · 무대' : '📈 형세와 수순'; }
    const view = RD().state.view, kk = view + '|' + JSON.stringify((st.loadout || {}).kings || {});
    if (kk !== kingKey) { kingKey = kk; kingCard('me', view); kingCard('opp', MJ.other(view)); }
    closeup(); caps(); mvp(); fit();
    if (!stageOn()) { cancelAnimationFrame(raf); raf = 0; return; }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function say(side, txt) {
    if (!root || !txt) return;
    const box = [...root.querySelectorAll('.gs-king')].find(b => b.dataset.side === side); if (!box) return;
    const b = box.querySelector('.gs-bub'); b.textContent = txt; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    box.classList.remove('talk'); void box.offsetWidth; box.classList.add('talk');
    clearTimeout(bubbleT[side]); bubbleT[side] = setTimeout(() => { b.classList.remove('show'); box.classList.remove('talk'); }, 2600);
  }
  function reset() { last = { key: '', t0: 0, seq: null }; capKey = ''; kingKey = ''; mvpKey = ''; }

  return { info, update, say, reset, warm: p => { try { capCanvas(p); } catch (e) {} } };
})();
