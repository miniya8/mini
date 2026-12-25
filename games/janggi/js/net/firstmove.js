/* =========================================================
 * 선공 정하기 미니게임 (멀티 대전, 매 판 자동)  v3
 *  - v4.62: 3판 2선승 (라운드마다 다른 게임, 먼저 2승 한 사람이 진영을 고름) · fmgames.js 의 53종을 더해 모두 72종
 *  - v4.86: 룰렛 세 개가 돌아 1·2·3게임을 미리 정함(plan). 짧고 쉬운 90종(EASY)에서 뽑음, 비기면 그 자리만 다른 게임으로 · fmquick.js 64종 추가
 *  - 예전 19가지:
 *    🪙 장기알 던지기 · 🎯 타이밍 멈추기 · ✊ 가위바위보
 *    🎴 기물 카드 뽑기 · 🎲 주사위 대결 · ⚡ 반응 속도
 *    🥢 장기알 컵 섞기 · 🧠 순서 기억하기 · 🏹 활쏘기 (v4.22, 줄다리기는 v4.23에서 뺌)
 *    ⏱️ 초시계 · 🎈 풍선 · 🧮 암산 · 🎨 색깔 · 🔍 다른 글자 · 🃏 하이로우 · ⚖️ 많은 쪽 · 🧩 짝 맞추기 · 🎁 보물 상자 · 🏁 기물 경주 (v4.25, 모두 한두 번 톡 — 연타 없음)
 *  - 방장이 결과를 정해서 양쪽에 보냄(속임수·어긋남 방지), 이긴 사람이 진영을 고름
 *  - 메시지: { t:'fs', k:'begin'|'call'|'toss'|'stop'|'timing'|'hand'|'rps'|'cpick'|'card'|'roll'|'dice'|'rt'|'react'|'pick'|'skip', ... }
 * ========================================================= */
MJ.FirstMove = (function () {
  const GAMES = {
    toss: { name: '장기알 던지기', icon: '🪙', tip: '楚·漢 중 나올 면을 맞혀요' },
    timing: { name: '타이밍 멈추기', icon: '🎯', tip: '바늘을 가운데에 멈춰요' },
    rps: { name: '가위바위보', icon: '✊', tip: '이기는 손을 내요' },
    card: { name: '기물 카드 뽑기', icon: '🎴', tip: '높은 기물 카드를 뽑아요' },
    dice: { name: '주사위 대결', icon: '🎲', tip: '두 주사위 합이 큰 쪽이 이겨요' },
    react: { name: '반응 속도', icon: '⚡', tip: '초록불이 켜지면 바로 눌러요' },
    shell: { name: '장기알 컵 섞기', icon: '🥢', tip: '楚 장기알이 든 컵을 따라가요' },
    memory: { name: '순서 기억하기', icon: '🧠', tip: '빛난 기물 순서대로 눌러요' },
    archery: { name: '활쏘기', icon: '🏹', tip: '움직이는 조준점으로 과녁 한가운데를 노려요' },
    stopwatch: { name: '초시계 멈추기', icon: '⏱️', tip: '숨겨진 시계를 딱 목표 시간에 멈춰요' },
    balloon: { name: '풍선 불기', icon: '🎈', tip: '터지기 직전에 멈출수록 큰 점수!' },
    math: { name: '번개 암산', icon: '🧮', tip: '셈 3문제를 빠르고 정확하게' },
    stroop: { name: '색깔 헷갈리기', icon: '🎨', tip: '글자 뜻 말고 글자 색을 골라요' },
    odd: { name: '다른 글자 찾기', icon: '🔍', tip: '혼자 다른 글자를 가장 빨리 콕!' },
    highlow: { name: '하이 로우', icon: '🃏', tip: '다음 카드가 높을지 낮을지 맞혀요' },
    count: { name: '많은 쪽 고르기', icon: '⚖️', tip: '잠깐 보인 장기알이 더 많은 쪽은?' },
    pairs: { name: '짝 맞추기', icon: '🧩', tip: '같은 기물 두 장을 찾아 뒤집어요' },
    chest: { name: '보물 상자', icon: '🎁', tip: '상자 5개 중 하나를 골라 보물을 열어요' },
    race: { name: '기물 경주', icon: '🏁', tip: '이길 것 같은 기물을 응원해요' },
  };
  /* v4.62 새 게임 묶음 */
  const PACK = (MJ.FMPack && MJ.FMPack.G) || {}, OLD = Object.keys(GAMES), NEED = 2;
  Object.keys(PACK).forEach(k => { GAMES[k] = { name: PACK[k].name, icon: PACK[k].icon, tip: PACK[k].tip }; });
  let playing = null;   // 지금 돌고 있는 새 게임
  const stopPack = () => { if (playing) { playing.stop(); playing = null; } };
  const HANDS = { r: { e: '✊', n: '바위' }, s: { e: '✌️', n: '가위' }, p: { e: '✋', n: '보' } };
  const BEATS = { r: 's', s: 'p', p: 'r' };
  const CARDS = { K: { g: '宮', n: '궁', v: 7 }, R: { g: '車', n: '차', v: 6 }, C: { g: '包', n: '포', v: 5 }, H: { g: '馬', n: '마', v: 4 }, E: { g: '象', n: '상', v: 3 }, A: { g: '士', n: '사', v: 2 }, P: { g: '卒', n: '졸', v: 1 } };
  const ROULETTE_MS = 1700;
  let S = null, root = null, timers = [], raf = 0;

  /* v4.86 룰렛에 나오는 게임: 한 손 콕 게임 전부 + 예전 게임 중 짧고 쉬운 것. 나머지(길거나 어려운 46종)는 상대가 옛 버전일 때만 나옴.
   다시 넣고 싶은 게임은 아래 목록에 이름만 더하면 됨 */
  const EASY = ((MJ.FMPack && MJ.FMPack.QUICK) || []).concat(['toss', 'timing', 'rps', 'card', 'dice', 'react', 'archery', 'stopwatch', 'balloon', 'odd', 'count', 'chest', 'race', 'highlow',
    'hammer', 'hoop', 'bowl', 'wheel', 'mole', 'slice', 'circle', 'scratch', 'cham', 'hue', 'cliff', 'half']).filter(k => GAMES[k]);
  const Q0 = k => !!(PACK[k] && PACK[k].quick), CLASSIC = Object.keys(GAMES).filter(k => !Q0(k));   // CLASSIC: 4.62~4.85 도 아는 72종
  let seq = 0;   // v4.85 몇 번째 게임인지: 상대가 늦게 보낸 답이 다음 게임의 답으로 들어가지 않게
  const send = m => MJ.Net.send(Object.assign({ t: 'fs', n: S && S.n }, m));
  const role = () => MJ.Net.role();
  const later = (ms, f) => { const id = setTimeout(f, ms); timers.push(id); return id; };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; stopPack(); };
  const sfx = k => { try { MJ.Audio.sfx(k); } catch (e) {} };
  const buzz = ms => { try { if (MJ.Store.get().settings.vibrate && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- 이펙트: 파티클 캔버스 (필요할 때만 돎) ---------- */
  const FX = (function () {
    let cv = null, g = null, ps = [], rings = [], loopId = 0, W = 0, H = 0, dpr = 1;
    function attach(host) {
      cv = el('canvas', 'fm-fx'); host.appendChild(cv); size();
    }
    function size() {
      if (!cv) return; dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth || window.innerWidth; H = cv.clientHeight || window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function at(node) {   // 화면 요소 가운데 좌표 (캔버스 기준)
      if (!node || !cv) return [W / 2, H / 2];
      const a = node.getBoundingClientRect(), b = cv.getBoundingClientRect();
      return [a.left + a.width / 2 - b.left, a.top + a.height / 2 - b.top];
    }
    function run() { if (!loopId) loopId = requestAnimationFrame(tick); }
    function tick() {
      loopId = 0; if (!g) return;
      g.clearRect(0, 0, W, H);
      ps = ps.filter(p => p.life > 0);
      rings = rings.filter(r => r.t < 1);
      g.globalCompositeOperation = 'lighter';
      rings.forEach(r => {
        r.t += 0.03; g.globalAlpha = (1 - r.t) * 0.9; g.strokeStyle = r.c; g.lineWidth = 6 * (1 - r.t) + 1;
        g.beginPath(); g.arc(r.x, r.y, r.r0 + r.r1 * easeOut(r.t), 0, 7); g.stroke();
      });
      ps.forEach(p => {
        p.life -= p.decay; p.x += p.vx; p.y += p.vy; p.vy += p.gr; p.vx *= p.dr; p.vy *= p.dr; p.rot += p.vr;
        g.globalAlpha = Math.max(0, Math.min(1, p.life)); g.fillStyle = p.c;
        if (p.kind === 'paper') {
          g.globalCompositeOperation = 'source-over';
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(Math.cos(p.rot * 1.7), 1); g.fillRect(-p.s, -p.s * 0.55, p.s * 2, p.s * 1.1); g.restore();
          g.globalCompositeOperation = 'lighter';
        } else if (p.kind === 'star') {
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath();
          for (let i = 0; i < 8; i++) { const r = i % 2 ? p.s * 0.4 : p.s; g.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); }
          g.fill(); g.restore();
        } else { g.beginPath(); g.arc(p.x, p.y, p.s * Math.max(0.2, p.life), 0, 7); g.fill(); }
      });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (ps.length || rings.length) run();
    }
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    function burst(node, cols, n, opt) {
      const o = opt || {}, [x, y] = Array.isArray(node) ? node : at(node);
      for (let i = 0; i < (n || 26); i++) {
        const a = Math.random() * Math.PI * 2, sp = rnd(2, o.speed || 8);
        ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), gr: o.gr != null ? o.gr : 0.12, dr: 0.96, s: rnd(2, o.size || 5), life: 1, decay: rnd(0.014, 0.03),
          c: cols[i % cols.length], rot: rnd(0, 6), vr: rnd(-0.3, 0.3), kind: o.kind || (Math.random() < 0.25 ? 'star' : 'dot') });
      }
      run();
    }
    function ring(node, c, big) { const [x, y] = Array.isArray(node) ? node : at(node); rings.push({ x, y, c, t: 0, r0: 10, r1: big ? 160 : 90 }); run(); }
    function confetti(win) {
      const cols = win ? ['#ffd34d', '#ff6b9a', '#6dffcf', '#7fb8ff', '#fff3b0', '#c08bff'] : ['#8a8a99', '#6d6d7a'];
      for (let i = 0; i < (win ? 120 : 30); i++) {
        ps.push({ x: rnd(0, W), y: rnd(-60, -10), vx: rnd(-1.5, 1.5), vy: rnd(2, 6), gr: 0.06, dr: 0.995, s: rnd(4, 8), life: 1.6, decay: rnd(0.006, 0.012),
          c: cols[i % cols.length], rot: rnd(0, 6), vr: rnd(-0.25, 0.25), kind: 'paper' });
      }
      run();
    }
    function clear() { ps = []; rings = []; if (g) g.clearRect(0, 0, W, H); cancelAnimationFrame(loopId); loopId = 0; cv = null; g = null; }
    return { attach, size, burst, ring, confetti, clear, at };
  })();
  const GOLD = ['#fff3b0', '#ffd34d', '#ffb347', '#fff'];

  /* ---------- 화면 ---------- */
  function peer(kind) {
    const P = (MJ.Lobby && MJ.Lobby.peerInfo && MJ.Lobby.peerInfo()) || {};
    return P[kind] || { nick: kind === 'me' ? '나' : '상대', king: null };
  }
  function playerBox(kind) {
    const p = peer(kind), d = el('div', 'fm-p ' + kind);
    const c = document.createElement('canvas'); c.width = c.height = 96;
    if (p.king) try { MJ.PieceArt.portrait(c.getContext('2d'), 96, 96, p.king, 'cho'); } catch (e) {}
    d.appendChild(c);
    const t = el('div', 'fm-pt'); t.appendChild(el('b', null, '')); t.lastChild.textContent = p.nick + (kind === 'me' ? ' (나)' : '');
    t.appendChild(el('span', 'fm-st', ''));
    d.appendChild(t);
    if (S && S.bo) {   // 이긴 판 수 (별 두 개)
      const w = S.wins[kind === 'me' ? S.role : S.role === 'host' ? 'guest' : 'host'], p2 = el('div', 'fm-pips');
      for (let i = 0; i < NEED; i++) p2.appendChild(el('i', i < w ? 'on' : '', '★')); d.appendChild(p2);
    }
    return d;
  }
  function build(game) {
    close(true);
    MJ.UI.closeModal && MJ.UI.closeModal();
    root = el('div', 'fm g-' + game);
    root.appendChild(el('div', 'fm-rays'));
    const top = el('div', 'fm-top');
    top.appendChild(el('span', 'fm-title', S.bo && !S.plan ? `⚔️ 선공 정하기 <em>${S.set}판째</em>` : '⚔️ 선공 정하기'));
    if (!S.plan) top.appendChild(el('span', 'fm-game', `${GAMES[game].icon} ${GAMES[game].name}` + (S.round > 1 || S.tie ? ' · 재경기' : '')));
    const skip = el('button', 'fm-skip', '건너뛰기');
    skip.onclick = () => { sfx('button'); if (role() === 'host') hostSkip(); else { send({ k: 'skip' }); msg('건너뛰기를 요청했어요…'); } };
    top.appendChild(skip);
    if (S.plan && !S.fresh) top.appendChild(planBar());
    root.appendChild(top);
    root.appendChild(playerBox('opp'));
    root.appendChild(el('div', 'fm-stage'));
    root.appendChild(el('div', 'fm-msg'));
    root.appendChild(el('div', 'fm-act'));
    root.appendChild(playerBox('me'));
    document.body.appendChild(root);
    FX.attach(root);
    void root.offsetWidth; root.classList.add('in');
  }
  /* v4.86 맨 위 '1게임 · 2게임 · 3게임' 줄: 이긴 판은 초록 O, 진 판은 빨간 X, 지금 하는 판은 금빛 */
  function planBar() {
    const d = el('div', 'fm-plan');
    S.plan.forEach((k, i) => { const w = S.res[i], c = w ? (w === S.role ? 'win' : 'lose') : i === S.set - 1 ? 'now' : ''; d.appendChild(el('div', c, `<small>${i + 1}게임${w ? (w === S.role ? ' ⭕' : ' ❌') : ''}</small><b><i>${GAMES[k].icon}</i>${GAMES[k].name}</b>`)); });
    return d;
  }
  const $ = s => root && root.querySelector(s);
  function msg(t, cls) { const m = $('.fm-msg'); if (m) { m.className = 'fm-msg' + (cls ? ' ' + cls : ''); m.textContent = t; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); } }
  function status(kind, t) { const s = $(`.fm-p.${kind} .fm-st`); if (s) s.textContent = t; }
  function act(nodes) { const a = $('.fm-act'); if (!a) return; a.innerHTML = ''; (nodes || []).forEach(n => a.appendChild(n)); }
  function btn(label, cls, fn) { const b = el('button', 'fm-btn ' + (cls || ''), label); const go = () => { if (b.disabled) return; sfx('button'); buzz(15); fn(b); };
    let pd = false; b.oncontextmenu = e => e.preventDefault();   // v4.63 손을 뗄 때가 아니라 닿는 순간 눌리게 (멈추기·장단 게임이 늦게 눌리던 것)
    b.onpointerdown = e => { if (e.button) return; pd = true; go(); }; b.onclick = () => { if (pd) { pd = false; return; } go(); }; return b; }
  function countdown(sec, onEnd) {
    let n = sec; const c = el('div', 'fm-count', n);
    const tick = () => { n--; if (!root) return; if (n <= 0) { c.textContent = ''; onEnd(); return; } c.textContent = n; if (n <= 3) { sfx('select'); c.classList.remove('hot'); void c.offsetWidth; c.classList.add('hot'); } later(1000, tick); };
    later(1000, tick);
    return c;
  }
  /* v4.63 오래 답이 없으면 지금까지 한 것으로 냄 (상대가 끝없이 기다리던 것) */
  const limit = (sec, fn) => { const c = el('div', 'fm-lim'); c.style.setProperty('--s', sec + 's'); const st = $('.fm-stage'); if (st) st.appendChild(c); later(sec * 1000, fn); };
  /* 가운데 크게 찍히는 글자 (판정·결과) */
  function stamp(text, cls) {
    if (!root) return;
    const s = el('div', 'fm-stamp ' + (cls || ''), text); root.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }

  /* ---------- 시작 ---------- */
  const recent = [];
  /* 게임마다 필요한 문제·운을 미리 정함 (방장) */
  function mkExtra(game) {
    const extra = PACK[game] ? { seed: 1 + Math.floor(Math.random() * 2e9) } : {};
    if (game === 'react') extra.d = Math.round(rnd(1400, 3600));
    if (game === 'shell') {   // 공이 든 컵, 섞는 순서(자리 두 개씩), 점점 빨라짐
      extra.ball = Math.floor(Math.random() * 3); extra.sw = [];
      const n = 8 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) { const a = Math.floor(Math.random() * 3); extra.sw.push([a, (a + 1 + Math.floor(Math.random() * 2)) % 3]); }
    }
    if (game === 'memory') { extra.seq = []; for (let i = 0; i < 6; i++) { let v; do { v = Math.floor(Math.random() * 4); } while (i && v === extra.seq[i - 1] && Math.random() < 0.7); extra.seq.push(v); } }
    if (game === 'archery') extra.ph = [rnd(0, 6), rnd(0, 6), rnd(1.6, 2.2), rnd(2.3, 2.9)];
    const ri = n => Math.floor(Math.random() * n);
    if (game === 'stopwatch') extra.goal = 2000 + ri(16) * 100;
    if (game === 'balloon') { extra.pop = rnd(0.62, 0.97); extra.sp = rnd(0.16, 0.22); }
    if (game === 'math') extra.q = [0, 1, 2].map(k => { const op = ri(3), a = op === 2 ? 2 + ri(8) : 5 + ri(40), b = op === 2 ? 2 + ri(8) : 2 + ri(op === 1 ? Math.min(a - 1, 30) : 40); const ans = op === 0 ? a + b : op === 1 ? a - b : a * b; const w = [ans + (1 + ri(3)), ans - (1 + ri(3)) || ans + 10]; return { a, b, op, ans, ch: [ans, w[0], w[1]].sort(() => Math.random() - 0.5) }; });
    if (game === 'stroop') extra.q = [0, 1, 2, 3].map(() => { const w = ri(4); let c; do { c = ri(4); } while (c === w); return { w, c, ord: [0, 1, 2, 3].sort(() => Math.random() - 0.5) }; });
    if (game === 'odd') { const P = [['車', '東'], ['馬', '鳥'], ['象', '豫'], ['包', '句'], ['士', '土'], ['兵', '丘'], ['卒', '率']][ri(7)]; extra.g = P; extra.at = ri(20); }
    if (game === 'highlow') { extra.cards = []; for (let i = 0; i < 6; i++) { let v; do { v = 1 + ri(13); } while (i && v === extra.cards[i - 1]); extra.cards.push(v); } }
    if (game === 'count') extra.q = [0, 1, 2].map(k => { const a = 5 + ri(8 + k * 3); let b; do { b = a + (ri(2) ? 1 : -1) * (1 + ri(3 - Math.min(2, k))); } while (b < 3); return [a, b]; });
    if (game === 'pairs') extra.d = ['車', '車', '馬', '馬', '象', '象', '包', '包'].sort(() => Math.random() - 0.5);
    if (game === 'chest') extra.v = [10, 30, 50, 80, 100].sort(() => Math.random() - 0.5);
    if (game === 'race') { extra.sp = [0, 1, 2, 3].map(() => [rnd(0.8, 1.2), rnd(0.7, 1.3), rnd(0.7, 1.3)]); }
    return extra;
  }
  function hostBegin(o) {
    o = o || {};
    const keep = (o.next || o.redo) && S, last = S && S.game;
    const old = o.old != null ? !!o.old : !!(S && S.old);     // old: 상대가 4.62 전이면 예전 게임 한 판으로
    const easy = !old && (o.easy != null ? !!o.easy : !!(S && S.easy));   // easy: 둘 다 4.86 이상 → 세 게임을 미리 정함
    const wins = keep ? S.wins : { host: 0, guest: 0 }, used = keep ? S.used : [], res = keep ? S.res : [];
    const set = o.next && S ? S.set + 1 : o.redo && S ? S.set : 1;
    const draw = () => {
      const all = old ? OLD : easy ? EASY : CLASSIC; let pool = all.filter(k => !used.includes(k) && !recent.includes(k)); if (!pool.length) pool = all.filter(k => k !== last && !used.includes(k)); if (!pool.length) pool = all.filter(k => k !== last);
      const k = pool[Math.floor(Math.random() * pool.length)]; used.push(k); recent.push(k); if (recent.length > 30) recent.shift(); return k;   // 요즘 나온 게임은 당분간 안 나오게
    };
    let plan = keep ? S.plan : null, game = o.game;
    if (easy && !plan) plan = [draw(), draw(), draw()];
    if (plan && game) plan[set - 1] = game; else if (plan && o.redo) plan[set - 1] = draw();
    game = plan ? plan[set - 1] : game || draw();
    const extra = mkExtra(game), round = 1, fresh = !!plan && !keep, tie = !!(o.redo && keep);
    S = { role: 'host', game, round, onDecide: o.onDecide || (S && S.onDecide), vals: {}, extra, wins, used, set, old, easy, plan, res, fresh, bo: !old, tie, n: ++seq };
    if (game === 'card') { const deck = shuffle(Object.keys(CARDS)); S.hands = { host: deck.slice(0, 3), guest: deck.slice(3, 6) }; }
    send({ k: 'begin', game, round, extra, wins, set, bo: old ? 0 : 1, tie: tie ? 1 : 0, plan, res, fresh: fresh ? 1 : 0 });
    run();
  }
  function guestBegin(d) {
    if (!GAMES[d.game]) { MJ.UI.toast('새 게임이 있어요! 새로고침하면 같이 할 수 있어요', 4000); return; }
    const w = d.wins || {};
    S = { role: 'guest', game: d.game, round: d.round || 1, vals: {}, extra: d.extra || {}, wins: { host: w.host | 0, guest: w.guest | 0 }, set: d.set | 0 || 1, bo: !!d.bo, tie: !!d.tie, n: d.n,
      plan: Array.isArray(d.plan) && d.plan.length === 3 && d.plan.every(k => GAMES[k]) ? d.plan : null, res: Array.isArray(d.res) ? d.res.slice(0, 3) : [], fresh: !!d.fresh };
    run();
  }
  /* v4.85 비기면 같은 게임을 되풀이하지 않고 다른 게임을 새로 뽑음 (판 수·이긴 수는 그대로) */
  function tieNext(ms) { msg('비겼어요! 다른 게임으로 다시 해요', 'tie'); stamp('무승부', 'tie'); if (S.role === 'host') later(ms || 1500, () => hostBegin({ redo: true })); }
  /* v4.85 방장이 냈는데 상대 답이 끝내 안 오면 이번 판은 방장 승리 (끝없이 기다리던 것) */
  function waitGuest(sec) {
    if (S.lateT || S.done || S.role !== 'host') return; S.lateT = 1; const me = S;
    later(sec * 1000, () => { if (S !== me || S.done) return; S.done = true; msg('상대의 답이 없어요', 'win'); send({ k: 'late' }); result('host'); });
  }
  function run() {
    clearAll();
    build(S.game);
    const ui = { toss: tossUI, timing: timingUI, rps: rpsUI, card: cardUI, dice: diceUI, react: reactUI, shell: shellUI, memory: memoryUI, archery: archeryUI, stopwatch: swUI, balloon: balloonUI, math: mathUI, stroop: stroopUI, odd: oddUI, highlow: hlUI, count: countUI, pairs: pairsUI, chest: chestUI, race: raceUI }[S.game] || packUI;
    if (S.plan && S.fresh) triple(() => intro(ui));
    else if (S.plan && !S.tie) intro(ui);
    else roulette(S.game, ui);
  }

  /* v4.62 새 게임: 같은 씨앗값으로 각자 풀고 점수를 냄 */
  function packUI() {
    msg(GAMES[S.game].tip); status('opp', '플레이 중…'); status('me', '');
    playing = MJ.FMPack.run(S.game, S.extra.seed, { stage: $('.fm-stage'), act, btn, later, msg, sfx, buzz, ready }, v => { msg('끝! 상대를 기다리는 중…'); status('me', v.lb); submit(v); });
  }

  /* v4.86 룰렛 세 개가 함께 돌다가 1게임 → 2게임 → 3게임 차례로 멈춤 */
  const REEL = [1500, 2150, 2800];
  function triple(done) {
    const box = el('div', 'fm-tri'), names = EASY.length ? EASY : Object.keys(GAMES); msg('🎰 3판 2선승! 오늘의 세 게임은…?');
    const R = S.plan.map((k, i) => {
      const n = 16 + i * 7, o = shuffle(names.filter(x => x !== k)).slice(0, n); while (o.length < n) o.push(names[o.length % names.length]); o.push(k, names[(i * 5 + 3) % names.length]);
      const col = el('div', 'fm-reel', `<small>${i + 1}게임</small>`), win = el('div', 'fm-rwin'), st = el('div', 'fm-rs2'); o.forEach(x => st.appendChild(el('div', null, `<i>${GAMES[x].icon}</i><span>${GAMES[x].name}</span>`)));
      win.appendChild(st); col.appendChild(win); box.appendChild(col); return { col, st, n };
    });
    $('.fm-stage').appendChild(box);
    const h = R[0].st.children[0].offsetHeight || 104;
    R.forEach((r, i) => {
      r.st.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-r.n * h}px)` }], { duration: REEL[i], easing: 'cubic-bezier(.15,.55,.25,1)', fill: 'forwards' });
      later(REEL[i], () => { r.col.classList.add('done'); sfx('slam'); buzz(25); FX.burst(r.col, GOLD, 18, { speed: 6 }); FX.ring(r.col, '#ffd34d'); });
    });
    for (let t = 90; t < REEL[2] - 250; t += 110 + t * .03) later(t, () => sfx('select'));
    later(REEL[2] + 150, () => msg('먼저 두 번 이기면 진영을 골라요!', 'win'));
    later(REEL[2] + 1300, () => { if (!root) return; box.remove(); $('.fm-top').appendChild(planBar()); done(); });
  }
  /* 게임 시작 전 안내 카드: 몇 번째 게임인지 · 이름 · 하는 법 */
  function intro(done) {
    const G = GAMES[S.game], d = el('div', 'fm-intro', `<small>${S.set}게임</small><i>${G.icon}</i><b>${G.name}</b><span>${G.tip}</span>`);
    $('.fm-stage').appendChild(d); msg(S.set === 3 ? '마지막 게임! 이기면 진영을 골라요' : `${S.set}게임 시작!`); sfx('slam'); buzz(20); FX.ring(d, '#ffd34d', true);
    later(1500, () => { if (!root) return; d.remove(); done(); });
  }

  /* 룰렛: 6가지 게임 아이콘이 돌다가 이번 게임에 멈춤 (양쪽 같은 시간) */
  function roulette(game, done) {
    const st = $('.fm-stage');
    const wrap = el('div', 'fm-roul'), strip = el('div', 'fm-rstrip');
    const mix = shuffle((S.plan ? EASY : CLASSIC).filter(k => k !== game)), order = mix.slice(0, 34); order.push(game, ...mix.slice(34, 38));   // 72종을 다 늘어놓지 않고 섞어서 35칸만
    order.forEach(x => strip.appendChild(el('div', 'fm-ritem', `<i>${GAMES[x].icon}</i><span>${GAMES[x].name}</span>`)));
    wrap.appendChild(strip); wrap.appendChild(el('div', 'fm-rsel'));
    st.appendChild(wrap);
    msg(S.tie ? '🤝 비겼으니 다른 게임으로! 이번에는…?' : S.bo ? `3판 2선승! ${S.set}판째 게임은…?` : '이번 선공 게임은…?');
    const target = 34;
    const itemH = 64;
    const anim = strip.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-target * itemH}px)` }],
      { duration: ROULETTE_MS, easing: 'cubic-bezier(.12,.6,.18,1)', fill: 'forwards' });
    let last = -1; const t0 = performance.now();
    const tickSnd = () => {   // 칸 넘어갈 때마다 딸깍
      if (!root || !wrap.isConnected) return;
      const k = Math.floor(((performance.now() - t0) / ROULETTE_MS) * 10);
      const m = strip.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      const idx = Math.round((w.top - m.top) / itemH);
      if (idx !== last) { last = idx; if (k < 9) sfx('select'); }
      if (performance.now() - t0 < ROULETTE_MS) raf = requestAnimationFrame(tickSnd);
    };
    raf = requestAnimationFrame(tickSnd);
    later(ROULETTE_MS, () => {
      wrap.classList.add('done'); sfx('slam'); buzz(30);
      FX.burst(wrap, GOLD, 30, { speed: 7 }); FX.ring(wrap, '#ffd34d', true);
      msg(`${GAMES[game].icon} ${GAMES[game].name}! · ${GAMES[game].tip}`, 'win');
      later(750, () => { if (!root) return; wrap.remove(); done(); });
    });
  }

  /* ---------- 🪙 장기알 던지기: 참가자가 앞뒤를 부르고 방장이 던짐 ---------- */
  function coinNode() {
    const C = MJ.CONFIG.sides;
    const w = el('div', 'fm-coinwrap'), c = el('div', 'fm-coin');
    c.appendChild(el('div', 'face cho', '楚')); c.appendChild(el('div', 'face han', '漢'));
    c.querySelector('.cho').style.setProperty('--gc', C.cho.color); c.querySelector('.han').style.setProperty('--gc', C.han.color);
    w.appendChild(c); w.appendChild(el('div', 'fm-coinshadow'));
    return w;
  }
  function tossUI() {
    $('.fm-stage').appendChild(coinNode());
    $('.fm-coin').classList.add('idle');
    if (S.role === 'guest') {
      msg('어느 면이 나올까요? 맞히면 내가 이겨요!');
      const pick = f => { if (S.called) return; S.called = f; send({ k: 'call', face: f }); act([]); msg(`${f === 'cho' ? '楚' : '漢'}를 불렀어요! 방장이 던지는 중…`); };
      const cd = countdown(7, () => pick(Math.random() < 0.5 ? 'cho' : 'han'));
      act([btn('楚 면', 'cho', () => pick('cho')), btn('漢 면', 'han', () => pick('han')), cd]);
      status('opp', '던질 준비 중');
    } else {
      msg('상대가 楚 / 漢 중 하나를 부르는 중…');
      status('opp', '고르는 중…');
      later(9500, () => { if (!S.tossed) hostToss(Math.random() < 0.5 ? 'cho' : 'han'); });
    }
  }
  function hostToss(call) {
    if (S.tossed) return; S.tossed = true;
    const face = Math.random() < 0.5 ? 'cho' : 'han';
    const winner = call === face ? 'guest' : 'host';
    send({ k: 'toss', call, face, winner });
    tossAnim(call, face, winner);
  }
  function tossAnim(call, face, winner) {
    act([]);
    const who = S.role === 'guest' ? '내가' : '상대가';
    msg(`${who} ${call === 'cho' ? '楚' : '漢'}를 불렀어요 · 던집니다!`);
    status('opp', '');
    const coin = $('.fm-coin'), sh = $('.fm-coinshadow');
    if (!coin) return;
    coin.classList.remove('idle');
    const turns = 6 + Math.floor(Math.random() * 3), end = turns * 360 + (face === 'han' ? 180 : 0);
    sfx('transform');
    FX.burst(coin, ['#fff3b0', '#ffd34d'], 14, { speed: 5, up: 3 });
    coin.animate([
      { transform: 'translateY(0) rotateX(0deg) scale(1)' },
      { transform: `translateY(-200px) rotateX(${end * 0.55}deg) scale(1.2)`, offset: 0.45 },
      { transform: `translateY(0) rotateX(${end - 25}deg) scale(1)`, offset: 0.86 },
      { transform: `translateY(-16px) rotateX(${end - 8}deg) scale(1)`, offset: 0.93 },
      { transform: `translateY(0) rotateX(${end}deg) scale(1)` },
    ], { duration: 1900, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    if (sh) sh.animate([{ transform: 'scale(1)', opacity: .55 }, { transform: 'scale(.4)', opacity: .2, offset: .45 }, { transform: 'scale(1)', opacity: .55 }], { duration: 1900, fill: 'forwards' });
    later(1640, () => { sfx('select'); buzz(20); });
    later(1900, () => {
      sfx('slam'); buzz(40); shake();
      const col = face === 'cho' ? ['#6dffcf', '#b8ffe9', '#fff'] : ['#ff7b8a', '#ffc4cc', '#fff'];
      FX.burst(coin, col, 40, { speed: 9 }); FX.ring(coin, col[0], true);
      coin.classList.add('land', face);
      msg(`${face === 'cho' ? '楚' : '漢'}가 나왔어요!`, face);
      stamp(call === face ? '적중!' : '빗나감!', call === face ? 'good' : 'bad');
      later(1000, () => result(winner));
    });
  }

  /* ---------- 🎯 타이밍 멈추기: 가운데에 더 가깝게 멈춘 사람이 이김 ---------- */
  const grade = v => (v < 0.03 ? ['완벽!', 'perfect'] : v < 0.1 ? ['훌륭해요!', 'great'] : v < 0.25 ? ['좋아요', 'good'] : ['아쉬워요', 'miss']);
  function timingUI() {
    const st = $('.fm-stage');
    const g = el('div', 'fm-gauge');
    g.appendChild(el('div', 'band b1')); g.appendChild(el('div', 'band b2'));
    g.appendChild(el('div', 'zone'));
    g.appendChild(el('div', 'mark opp'));
    const ghost = el('div', 'ghost'); g.appendChild(ghost);
    const nd = el('div', 'needle'); g.appendChild(nd);
    st.appendChild(g);
    st.appendChild(el('div', 'fm-gtip', '빛나는 가운데에 최대한 가깝게! · 화면 아무 데나 눌러도 멈춰요'));
    msg('바늘이 가운데에 올 때 멈춰요!');
    status('opp', '도전 중…');
    const t0 = performance.now(), ph = Math.random() * Math.PI * 2;
    let p = 0, stopped = false, gp = 0;
    const loop = now => {
      if (!root || stopped) return;
      const t = (now - t0) / 1000, w = 2.6 + t * 0.4;   // 점점 빨라짐
      p = Math.sin(ph + w * t * 1.15);
      nd.style.left = (50 + p * 48) + '%';
      gp += (p - gp) * 0.35; ghost.style.left = (50 + gp * 48) + '%';   // 잔상
      g.classList.toggle('near', Math.abs(p) < 0.08);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const stop = () => {
      if (stopped) return; stopped = true; cancelAnimationFrame(raf);
      const v = Math.round(Math.abs(p) * 1000) / 1000;
      nd.classList.add('stopped'); ghost.style.opacity = 0;
      const [gt, gc] = grade(v);
      sfx(v < 0.1 ? 'skill' : 'select'); buzz(v < 0.1 ? 50 : 20);
      stamp(gt, gc);
      if (v < 0.1) { FX.burst(nd, gc === 'perfect' ? ['#fff', '#b6ffd9', '#6dffcf'] : GOLD, gc === 'perfect' ? 46 : 26, { speed: 8 }); FX.ring(nd, '#b6ffd9', gc === 'perfect'); }
      act([]);
      msg(`중심에서 ${Math.round(v * 100)}% · 상대를 기다리는 중…`);
      S.vals[S.role] = v;
      if (S.role === 'guest') send({ k: 'stop', v }); else hostTiming();
    };
    act([btn('멈춰!', 'stop big', stop)]);
    st.onclick = stop;
    later(8000, stop);
  }
  function hostTiming() {
    const V = S.vals;
    if (V.host != null && V.guest == null) waitGuest(25);
    if (V.host == null || V.guest == null || S.done) return;
    S.done = true;
    const tie = Math.abs(V.host - V.guest) < 0.004;
    const winner = tie ? null : (V.host < V.guest ? 'host' : 'guest');
    send({ k: 'timing', host: V.host, guest: V.guest, winner });
    timingReveal(V.host, V.guest, winner);
  }
  function timingReveal(h, g, winner) {
    const mine = S.role === 'host' ? h : g, theirs = S.role === 'host' ? g : h;
    const om = $('.fm-gauge .mark.opp'), nd = $('.fm-gauge .needle');
    if (om) { om.style.left = (50 + theirs * 48 * (Math.random() < 0.5 ? -1 : 1)) + '%'; om.classList.add('show'); }
    if (nd) nd.classList.add('stopped');
    status('opp', `중심에서 ${Math.round(theirs * 100)}% · ${grade(theirs)[0]}`);
    status('me', `중심에서 ${Math.round(mine * 100)}% · ${grade(mine)[0]}`);
    if (!winner) { tieNext(1600); return; }
    later(600, () => result(winner));
  }

  /* ---------- ✊ 가위바위보 ---------- */
  function rpsUI() {
    const st = $('.fm-stage');
    const arena = el('div', 'fm-rps');
    arena.appendChild(el('div', 'hand opp', '✊')); arena.appendChild(el('div', 'vs', 'VS')); arena.appendChild(el('div', 'hand me', '✊'));
    st.appendChild(arena);
    arena.querySelectorAll('.hand').forEach(h => h.classList.add('wait'));
    msg('무엇을 낼까요?');
    status('opp', '고르는 중…');
    let chosen = false;
    const choose = h => {
      if (chosen) return; chosen = true;
      act([]);
      const me = $('.fm-rps .hand.me'); if (me) { me.classList.add('ready'); me.dataset.h = h; }
      msg(`${HANDS[h].n}를 냈어요 · 상대를 기다리는 중…`);
      S.vals[S.role] = h;
      if (S.role === 'guest') send({ k: 'hand', h }); else hostRps();
    };
    const cd = countdown(6, () => choose('rps'[Math.floor(Math.random() * 3)]));
    act(Object.entries(HANDS).map(([k, H]) => btn(`<i>${H.e}</i>${H.n}`, 'hand', () => choose(k))).concat([cd]));
  }
  function hostRps() {
    const V = S.vals;
    if (V.host && !V.guest) waitGuest(25);
    if (!V.host || !V.guest || S.done) return;
    S.done = true;
    const winner = V.host === V.guest ? null : (BEATS[V.host] === V.guest ? 'host' : 'guest');
    send({ k: 'rps', host: V.host, guest: V.guest, winner });
    rpsReveal(V.host, V.guest, winner);
  }
  function rpsReveal(h, g, winner) {
    act([]);
    const mine = S.role === 'host' ? h : g, theirs = S.role === 'host' ? g : h;
    const me = $('.fm-rps .hand.me'), op = $('.fm-rps .hand.opp');
    status('opp', '');
    [me, op].forEach(x => x && (x.textContent = '✊', x.classList.remove('wait')));
    ['가위!', '바위!', '보!'].forEach((t, i) => later(i * 420, () => {
      msg(t, 'chant'); sfx('select'); buzz(12);
      if (me) me.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-26px) rotate(-12deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 320 });
      if (op) op.animate([{ transform: 'rotate(180deg) translateY(0)' }, { transform: 'rotate(180deg) translateY(-26px) rotate(-12deg)' }, { transform: 'rotate(180deg) translateY(0)' }], { duration: 320 });
    }));
    later(1300, () => {
      if (me) me.textContent = HANDS[mine].e; if (op) op.textContent = HANDS[theirs].e;
      [me, op].forEach(x => x && x.classList.add('reveal'));
      sfx('slam'); buzz(40); shake();
      FX.ring($('.fm-rps .vs'), '#ffe3a3', true);
      if (!winner) { tieNext(1500); return; }
      const iWon = winner === S.role, W = iWon ? me : op;
      W.classList.add('win'); (iWon ? op : me).classList.add('lose');
      FX.burst(W, GOLD, 36, { speed: 9 });
      later(700, () => result(winner));
    });
  }

  /* ---------- 🎴 기물 카드 뽑기: 뒤집힌 카드 3장 중 1장 → 높은 기물이 이김 (궁>차>포>마>상>사>졸) ---------- */
  function cardNode(t, i) {
    const c = el('div', 'fm-card');
    c.style.setProperty('--i', i);
    const inner = el('div', 'in');
    inner.appendChild(el('div', 'back', '<b>?</b>'));
    inner.appendChild(el('div', 'front', t ? `<b>${CARDS[t].g}</b><span>${CARDS[t].n}</span><em>${'★'.repeat(CARDS[t].v)}</em>` : ''));
    c.appendChild(inner);
    return c;
  }
  function setFront(c, t) { const f = c.querySelector('.front'); f.innerHTML = `<b>${CARDS[t].g}</b><span>${CARDS[t].n}</span><em>${'★'.repeat(CARDS[t].v)}</em>`; c.dataset.t = t; }
  function cardUI() {
    const st = $('.fm-stage');
    const opp = el('div', 'fm-cards opp'), mine = el('div', 'fm-cards me');
    for (let i = 0; i < 3; i++) { opp.appendChild(cardNode(null, i)); mine.appendChild(cardNode(null, i)); }
    st.appendChild(opp); st.appendChild(el('div', 'fm-cardvs', '궁 &gt; 차 &gt; 포 &gt; 마 &gt; 상 &gt; 사 &gt; 졸')); st.appendChild(mine);
    sfx('transform');
    msg('내 카드 3장 중 하나를 골라요!');
    status('opp', '고르는 중…');
    let chosen = false;
    const choose = i => {
      if (chosen) return; chosen = true;
      const c = mine.children[i]; c.classList.add('picked'); mine.classList.add('lock');
      FX.ring(c, '#ffd34d'); act([]);
      msg('골랐어요 · 상대를 기다리는 중…');
      S.vals[S.role] = i;
      if (S.role === 'guest') send({ k: 'cpick', i }); else hostCard();
    };
    [...mine.children].forEach((c, i) => { c.onclick = () => { sfx('button'); buzz(15); choose(i); }; });
    act([countdown(8, () => choose(Math.floor(Math.random() * 3)))]);
  }
  function hostCard() {
    const V = S.vals;
    if (V.host != null && V.guest == null) waitGuest(25);
    if (V.host == null || V.guest == null || S.done) return;
    S.done = true;
    const hc = S.hands.host[V.host], gc = S.hands.guest[V.guest];
    const winner = CARDS[hc].v > CARDS[gc].v ? 'host' : 'guest';
    send({ k: 'card', hh: S.hands.host, gh: S.hands.guest, hi: V.host, gi: V.guest, winner });
    cardReveal(S.hands.host, S.hands.guest, V.host, V.guest, winner);
  }
  function cardReveal(hh, gh, hi, gi, winner) {
    act([]); status('opp', '');
    const host = S.role === 'host';
    const myH = host ? hh : gh, opH = host ? gh : hh, myI = host ? hi : gi, opI = host ? gi : hi;
    const M = $('.fm-cards.me'), O = $('.fm-cards.opp'); if (!M || !O) return;
    O.children[opI].classList.add('picked');
    [...M.children].forEach((c, i) => setFront(c, myH[i])); [...O.children].forEach((c, i) => setFront(c, opH[i]));
    msg('하나, 둘…', 'chant');
    // 고른 카드 먼저 뒤집고, 나머지는 살짝 늦게
    later(500, () => { O.children[opI].classList.add('flip'); sfx('select'); });
    later(1000, () => { M.children[myI].classList.add('flip'); sfx('slam'); buzz(30); shake(); });
    later(1500, () => {
      [...M.children, ...O.children].forEach(c => c.classList.add('flip'));
      const iWon = winner === S.role, Wc = (iWon ? M : O).children[iWon ? myI : opI];
      Wc.classList.add('win'); (iWon ? O : M).children[iWon ? opI : myI].classList.add('lose');
      FX.burst(Wc, GOLD, 40, { speed: 9 }); FX.ring(Wc, '#ffd34d', true);
      msg(`${CARDS[myH[myI]].n} 대 ${CARDS[opH[opI]].n}!`, iWon ? 'win' : 'lose');
      stamp(iWon ? '승리!' : '패배', iWon ? 'good' : 'bad');
      later(900, () => result(winner));
    });
  }

  /* ---------- 🎲 주사위 대결: 각자 굴림(방장이 눈을 정함) → 합이 큰 쪽, 더블이면 +3 ---------- */
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dieNode(n) { const d = el('div', 'fm-die'); setDie(d, n); return d; }
  function setDie(d, n) { d.innerHTML = ''; for (let i = 0; i < 9; i++) d.appendChild(el('i', PIPS[n].includes(i) ? 'on' : '')); d.dataset.n = n; }
  function diceUI() {
    const st = $('.fm-stage');
    const row = who => { const r = el('div', 'fm-dice ' + who); r.appendChild(dieNode(1 + Math.floor(Math.random() * 6))); r.appendChild(dieNode(1 + Math.floor(Math.random() * 6))); r.appendChild(el('div', 'sum', '?')); return r; };
    st.appendChild(row('opp')); st.appendChild(el('div', 'fm-cardvs', '두 눈의 합이 큰 쪽 승리 · 같은 눈 두 개(더블)는 +3'));
    st.appendChild(row('me'));
    msg('주사위를 굴려요!');
    status('opp', '굴릴 준비 중…');
    let rolled = false;
    const roll = () => {
      if (rolled) return; rolled = true; act([]);
      msg('데구르르…');
      if (S.role === 'guest') send({ k: 'roll' }); else hostRoll('host');
      shakeDice($('.fm-dice.me'), 9999);   // 결과가 올 때까지 흔듦
    };
    act([btn('🎲 굴리기!', 'stop big', roll), countdown(7, roll)]);
  }
  let diceSpin = {};
  function shakeDice(rowEl, ms) {
    if (!rowEl) return;
    const key = rowEl.classList.contains('me') ? 'me' : 'opp';
    clearInterval(diceSpin[key]);
    rowEl.classList.add('rolling');
    diceSpin[key] = setInterval(() => { rowEl.querySelectorAll('.fm-die').forEach(d => setDie(d, 1 + Math.floor(Math.random() * 6))); }, 70);
    if (ms < 9999) setTimeout(() => clearInterval(diceSpin[key]), ms);
  }
  function hostRoll(who) {
    if (S.vals[who]) return;
    const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
    S.vals[who] = [a, b];
    const both = S.vals.host && S.vals.guest;
    let winner;
    if (both) {
      const sc = v => v[0] + v[1] + (v[0] === v[1] ? 3 : 0), H = sc(S.vals.host), G = sc(S.vals.guest);
      winner = H === G ? null : (H > G ? 'host' : 'guest');
      S.done = true;
    }
    send({ k: 'dice', who, a, b, done: both ? 1 : 0, winner });
    diceShow(who, a, b, both, winner); if (!both && who === 'host') waitGuest(25);
  }
  function diceShow(who, a, b, done, winner) {
    const mine = who === S.role, R = $(`.fm-dice.${mine ? 'me' : 'opp'}`); if (!R) return;
    if (!mine) { shakeDice(R, 9999); status('opp', '굴리는 중…'); }
    later(mine ? 650 : 900, () => {
      clearInterval(diceSpin[mine ? 'me' : 'opp']); R.classList.remove('rolling');
      const ds = R.querySelectorAll('.fm-die'); setDie(ds[0], a); setDie(ds[1], b);
      ds.forEach(d => { d.classList.remove('land'); void d.offsetWidth; d.classList.add('land'); });
      const dbl = a === b, sc = a + b + (dbl ? 3 : 0);
      R.querySelector('.sum').textContent = sc; R.querySelector('.sum').classList.add('show');
      sfx('slam'); buzz(30);
      FX.burst(R, dbl ? GOLD : ['#fff', '#cfd8ff'], dbl ? 36 : 14, { speed: dbl ? 9 : 5 });
      if (dbl) { stamp('더블! +3', 'good'); R.classList.add('dbl'); }
      if (mine) msg(`${sc}점!${dbl ? ' (더블 보너스)' : ''} · ${done ? '' : '상대를 기다리는 중…'}`);
      else status('opp', `${sc}점`);
      if (done) later(dbl ? 1100 : 700, () => {
        if (!winner) { tieNext(1500); return; }
        const iWon = winner === S.role; const Wr = $(`.fm-dice.${iWon ? 'me' : 'opp'}`);
        Wr.classList.add('win'); FX.ring(Wr, '#ffd34d', true);
        later(500, () => result(winner));
      });
    });
  }

  /* ---------- ⚡ 반응 속도: 빨간불 → 초록불 켜지면 누름. 너무 빨리 누르면 실격 ---------- */
  function reactUI() {
    const st = $('.fm-stage');
    const pad = el('div', 'fm-react wait', '<b>기다려요…</b><small>초록불이 켜지면 바로 누르세요</small>');
    st.appendChild(pad);
    msg('준비… 아직 누르면 안 돼요!');
    status('opp', '집중하는 중…');
    let goAt = 0, done = false;
    const finish = v => {
      if (done) return; done = true;
      S.vals[S.role] = v;
      if (v >= 9000) { pad.className = 'fm-react foul'; pad.innerHTML = '<b>부정 출발!</b><small>너무 빨리 눌렀어요</small>'; stamp('실격', 'bad'); sfx('pass'); buzz(80); }
      else {
        pad.className = 'fm-react hit'; pad.innerHTML = `<b>${v}ms</b><small>${v < 250 ? '번개 같아요!' : v < 350 ? '빨라요!' : '좋아요'}</small>`;
        sfx(v < 300 ? 'skill' : 'select'); buzz(30);
        FX.burst(pad, v < 300 ? ['#fff', '#9fffd2', '#6dffcf'] : GOLD, v < 300 ? 40 : 22, { speed: 8 }); FX.ring(pad, '#6dffcf', v < 300);
        if (v < 250) stamp('번개!', 'perfect');
      }
      act([]); msg('상대를 기다리는 중…');
      if (S.role === 'guest') send({ k: 'rt', v }); else hostReact();
    };
    const tap = () => { if (done) return; if (!goAt) finish(9999); else finish(Math.round(performance.now() - goAt)); };
    pad.onpointerdown = e => { e.preventDefault(); tap(); };
    act([]);
    later(S.extra.d || 2200, () => {
      if (done || !root) return;
      pad.className = 'fm-react go'; pad.innerHTML = '<b>지금!</b><small>누르세요!</small>';
      goAt = performance.now(); sfx('slam'); buzz(20);
      FX.ring(pad, '#6dffcf', true);
    });
    later((S.extra.d || 2200) + 3000, () => { if (!done) finish(3000); });
  }
  function hostReact() {
    const V = S.vals;
    if (V.host != null && V.guest == null) waitGuest(25);
    if (V.host == null || V.guest == null || S.done) return;
    S.done = true;
    const bothFoul = V.host >= 9000 && V.guest >= 9000, tie = V.host === V.guest;
    const winner = bothFoul || tie ? null : (V.host < V.guest ? 'host' : 'guest');
    send({ k: 'react', host: V.host, guest: V.guest, winner });
    reactReveal(V.host, V.guest, winner);
  }
  function reactReveal(h, g, winner) {
    const mine = S.role === 'host' ? h : g, theirs = S.role === 'host' ? g : h;
    const fmt = v => (v >= 9000 ? '부정 출발' : v >= 3000 ? '시간 초과' : v + 'ms');
    status('opp', fmt(theirs)); status('me', fmt(mine));
    if (!winner) { tieNext(1600); return; }
    msg(`나 ${fmt(mine)} · 상대 ${fmt(theirs)}`, winner === S.role ? 'win' : 'lose');
    later(800, () => result(winner));
  }


  /* ---------- v4.22 공통: 점수 비교 (방장이 판정) ---------- */
  // better(a,b): a가 이기면 1, 지면 -1, 같으면 0
  const BETTER = {
    shell: (a, b) => (a.ok !== b.ok ? (a.ok ? 1 : -1) : !a.ok ? 0 : Math.sign(b.t - a.t)),
    memory: (a, b) => (a.n !== b.n ? Math.sign(a.n - b.n) : Math.sign(b.t - a.t)),
    archery: (a, b) => (a.s !== b.s ? Math.sign(a.s - b.s) : Math.sign(b.d - a.d)),
    stopwatch: (a, b) => Math.sign(Math.abs(b.t - S.extra.goal) - Math.abs(a.t - S.extra.goal)),
    balloon: (a, b) => Math.sign(a.s - b.s),
    math: (a, b) => (a.n !== b.n ? Math.sign(a.n - b.n) : Math.sign(b.t - a.t)),
    stroop: (a, b) => (a.n !== b.n ? Math.sign(a.n - b.n) : Math.sign(b.t - a.t)),
    odd: (a, b) => (a.ok !== b.ok ? (a.ok ? 1 : -1) : !a.ok ? 0 : Math.sign(b.t - a.t)),
    highlow: (a, b) => Math.sign(a.n - b.n),
    count: (a, b) => (a.n !== b.n ? Math.sign(a.n - b.n) : Math.sign(b.t - a.t)),
    pairs: (a, b) => (a.n !== b.n ? Math.sign(a.n - b.n) : Math.sign(b.t - a.t)),
    chest: (a, b) => Math.sign(S.extra.v[a.c] - S.extra.v[b.c]),
    race: (a, b) => Math.sign(raceRank(b.c) - raceRank(a.c)),
  };
  Object.keys(PACK).forEach(k => { BETTER[k] = (a, b) => (+a.s || 0) - (+b.s || 0) || (Math.abs(a.t - b.t) < 30 ? 0 : b.t - a.t); });   // 점수가 같으면 빠른 쪽
  function submit(v) {
    if (S.done) return;
    S.vals[S.role] = v;
    if (S.role === 'guest') send({ k: 'sc', v }); else hostScore();
  }
  function hostScore() {
    const V = S.vals;
    if (S.done) return;
    if (V.host != null && V.guest == null) waitGuest(PACK[S.game] ? PACK[S.game].limit + 16 : 30);
    if (V.host == null || V.guest == null) return;
    S.done = true;
    const c = BETTER[S.game](V.host, V.guest), winner = c > 0 ? 'host' : c < 0 ? 'guest' : null;
    send({ k: 'scr', host: V.host, guest: V.guest, winner });
    scoreReveal(V.host, V.guest, winner);
  }
  function scoreReveal(h, g, winner) {
    const mine = S.role === 'host' ? h : g, theirs = S.role === 'host' ? g : h;
    const R = { shell: shellReveal, memory: memoryReveal, archery: archeryReveal, chest: chestReveal, race: raceReveal, stopwatch: swReveal, balloon: () => 300 }[S.game];
    const fmt = { shell: v => (v.ok ? `정답 · ${(v.t / 1000).toFixed(2)}초` : '틀림'),
      memory: v => `${v.n}/6개 · ${(v.t / 1000).toFixed(1)}초`, archery: v => `${v.s}점`,
      stopwatch: v => `${(v.t / 1000).toFixed(2)}초`, balloon: v => (v.s < 0 ? '펑! 터짐' : `${v.s}점`),
      math: v => `${v.n}/3 · ${(v.t / 1000).toFixed(1)}초`, stroop: v => `${v.n}/4 · ${(v.t / 1000).toFixed(1)}초`,
      odd: v => (v.ok ? `${(v.t / 1000).toFixed(2)}초` : '틀림'), highlow: v => `${v.n}/5 맞힘`, count: v => `${v.n}/3 · ${(v.t / 1000).toFixed(1)}초`,
      pairs: v => `${v.n}쌍 · ${(v.t / 1000).toFixed(1)}초`, chest: v => `${S.extra.v[v.c]}점 상자`, race: v => `${['車', '馬', '象', '包'][v.c]} ${raceRank(v.c)}등` }[S.game] || (v => String(v.lb || v.s));
    status('opp', fmt(theirs)); status('me', fmt(mine));
    act([]);
    const delay = R ? R(mine, theirs, winner) || 0 : 0;
    later(delay, () => {
      if (!winner) { tieNext(1500); return; }
      const eq = PACK[S.game] && mine.s === theirs.s;
      msg(eq ? `둘 다 ${fmt(mine)}! 더 빠른 쪽이 승리` : `나 ${fmt(mine)} · 상대 ${fmt(theirs)}`, winner === S.role ? 'win' : 'lose');
      later(1200, () => result(winner));
    });
  }
  /* 3·2·1 시작 신호 */
  function ready(st, go, quick) {
    if (quick) {   // 짧은 게임은 준비 → 시작! 만
      const b = el('div', 'fm-ready', '준비'); st.appendChild(b); sfx('select');
      later(750, () => { b.textContent = '시작!'; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop', 'go'); sfx('slam'); buzz(30); later(400, () => b.remove()); go(); }); return;
    }
    const big = el('div', 'fm-ready', '3'); st.appendChild(big);
    [3, 2, 1].forEach((n, i) => later(i * 650, () => { big.textContent = n; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); sfx('select'); }));
    later(1950, () => { big.textContent = '시작!'; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop', 'go'); sfx('slam'); buzz(30); later(500, () => big.remove()); go(); });
  }

  /* ---------- 🥢 장기알 컵 섞기: 섞인 컵 중 楚 장기알이 든 컵 고르기 ---------- */
  function shellUI() {
    const st = $('.fm-stage'), E = S.extra;
    const tb = el('div', 'fm-shell');
    const slotX = i => (18 + i * 32) + '%';
    const cups = [0, 1, 2].map(i => { const c = el('div', 'cup', '<i></i>'); c.style.left = slotX(i); tb.appendChild(c); return c; });
    const ball = el('div', 'ball', '楚'); tb.appendChild(ball);
    st.appendChild(tb);
    const slot = [0, 1, 2];   // slot[cup] = 자리
    ball.style.left = slotX(E.ball);
    msg('楚 장기알이 어느 컵에 들어가는지 잘 보세요!');
    status('opp', '지켜보는 중…');
    cups[E.ball].classList.add('lift');
    later(1300, () => {
      cups[E.ball].classList.remove('lift'); sfx('select');
      later(350, () => { ball.style.opacity = 0; });
      let t = 700;
      E.sw.forEach(([a, b], k) => {
        const dur = Math.max(230, 560 - k * 38);
        later(t, () => {
          const ca = slot.indexOf(a), cb = slot.indexOf(b);
          [[ca, a, b, -1], [cb, b, a, 1]].forEach(([c, from, to, up]) => {
            const mid = (18 + (from + to) * 16) + '%';
            cups[c].animate([{ left: slotX(from), transform: 'translateY(0)' }, { left: mid, transform: `translateY(${up * 26}px) scale(${up < 0 ? 1.06 : 0.95})` }, { left: slotX(to), transform: 'translateY(0)' }], { duration: dur, easing: 'ease-in-out' });
            cups[c].style.left = slotX(to); cups[c].style.zIndex = up < 0 ? 3 : 1;
          });
          slot[ca] = b; slot[cb] = a; sfx('button');
        });
        t += dur + 40;
      });
      later(t + 150, () => {
        msg('어느 컵일까요? 눌러서 고르세요!');
        const t0 = performance.now(); let done = false;
        const pick = c => {
          if (done) return; done = true;
          cups[c].classList.add('picked'); FX.ring(cups[c], '#ffd34d'); sfx('select'); buzz(20);
          S.myCup = c; act([]); msg('골랐어요 · 상대를 기다리는 중…');
          submit({ ok: c === E.ball ? 1 : 0, t: Math.round(performance.now() - t0) });
        };
        cups.forEach((c, i) => { c.onclick = () => pick(i); });
        act([countdown(6, () => pick(Math.floor(Math.random() * 3)))]);
      });
    });
  }
  function shellReveal(mine) {
    const cups = root && root.querySelectorAll('.fm-shell .cup'), ball = $('.fm-shell .ball'); if (!cups) return 0;
    const E = S.extra, slot = cups[E.ball].style.left;
    ball.style.left = slot; ball.style.opacity = 1;
    cups.forEach(c => c.classList.add('lift'));
    sfx('slam'); buzz(30);
    FX.burst(ball, ['#6dffcf', '#fff'], 30, { speed: 8 }); FX.ring(ball, '#6dffcf', true);
    stamp(mine.ok ? '찾았다!' : '아이고!', mine.ok ? 'good' : 'bad');
    return 900;
  }

  /* ---------- 🧠 순서 기억하기: 빛난 기물 6개를 순서대로 ---------- */
  const MEM = [{ g: '車', c: '#ff6b6b' }, { g: '包', c: '#ffd34d' }, { g: '馬', c: '#6dffcf' }, { g: '象', c: '#7fb8ff' }];
  function memoryUI() {
    const st = $('.fm-stage'), seq = S.extra.seq;
    const grid = el('div', 'fm-mem');
    const pads = MEM.map((m, i) => { const p = el('div', 'pad', `<b>${m.g}</b>`); p.style.setProperty('--c', m.c); grid.appendChild(p); return p; });
    const dots = el('div', 'fm-memdots'); seq.forEach(() => dots.appendChild(el('i')));
    st.appendChild(grid); st.appendChild(dots);
    msg('빛나는 순서를 기억하세요!');
    status('opp', '외우는 중…');
    const flash = (i, ms) => { pads[i].classList.add('on'); sfx('select'); later(ms, () => pads[i].classList.remove('on')); };
    let t = 700;
    seq.forEach((v, k) => { later(t, () => flash(v, 430)); t += 620; });
    later(t + 200, () => {
      msg('이제 같은 순서로 눌러요!'); grid.classList.add('input');
      const t0 = performance.now(); let n = 0, done = false;
      const end = ok => {
        if (done) return; done = true; grid.classList.remove('input'); act([]);
        const tt = Math.round(performance.now() - t0);
        stamp(ok ? '완벽!' : `${n}개 성공`, ok ? 'perfect' : n >= 4 ? 'good' : 'bad');
        msg('상대를 기다리는 중…');
        submit({ n, t: tt });
      };
      pads.forEach((p, i) => p.onpointerdown = e => {
        e.preventDefault(); if (done) return;
        p.classList.add('on'); setTimeout(() => p.classList.remove('on'), 160);
        if (i === seq[n]) { dots.children[n].className = 'ok'; n++; sfx('button'); buzz(10); if (n === seq.length) { FX.burst(grid, GOLD, 30, { speed: 8 }); end(true); } }
        else { dots.children[n].className = 'bad'; p.classList.add('wrong'); sfx('pass'); buzz(80); shake(); end(false); }
      });
      act([countdown(12, () => end(false))]);
    });
  }
  function memoryReveal() { return 300; }

  /* ---------- 🏹 활쏘기: 흔들리는 조준점, 화살 3발 합계 ---------- */
  function archeryUI() {
    const st = $('.fm-stage'), ph = S.extra.ph;
    const tg = el('div', 'fm-arch');
    tg.innerHTML = '<div class="tgt"><i></i><i></i><i></i><i></i><i></i></div><div class="aim"></div>';
    const info = el('div', 'fm-archinfo', '<span>🏹 ×3</span><b>0점</b>');
    st.appendChild(tg); st.appendChild(info);
    const aim = tg.querySelector('.aim');
    msg('조준점이 가운데 올 때 쏘세요! (화살 3발)');
    status('opp', '조준 중…');
    let shots = 0, score = 0, dist = 0, x = 0, y = 0, busy = false;
    const t0 = performance.now();
    const loop = now => {
      if (!root || shots >= 3) return;
      const t = (now - t0) / 1000, sp = 1 + shots * 0.25;
      x = Math.sin(ph[0] + t * ph[2] * sp) * 0.78; y = Math.sin(ph[1] + t * ph[3] * sp) * 0.78;
      aim.style.left = (50 + x * 50) + '%'; aim.style.top = (50 + y * 50) + '%';
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const shoot = () => {
      if (busy || shots >= 3) return; busy = true;
      const d = Math.hypot(x, y), pts = Math.max(0, 10 - Math.floor(d * 10));
      shots++; score += pts; dist += d;
      const ar = el('div', 'arrow'); ar.style.left = (50 + x * 50) + '%'; ar.style.top = (50 + y * 50) + '%'; tg.appendChild(ar);
      sfx(pts >= 9 ? 'skill' : 'slam'); buzz(pts >= 9 ? 50 : 20);
      FX.burst(ar, pts >= 9 ? GOLD : ['#fff', '#cfd8ff'], pts >= 9 ? 30 : 10, { speed: pts >= 9 ? 8 : 4 });
      stamp(pts === 10 ? '명중! 10점' : pts + '점', pts >= 9 ? 'perfect' : pts >= 6 ? 'good' : 'bad');
      info.innerHTML = `<span>🏹 ×${3 - shots}</span><b>${score}점</b>`;
      later(380, () => { busy = false; });
      if (shots >= 3) { cancelAnimationFrame(raf); act([]); aim.style.opacity = 0; msg(`합계 ${score}점 · 상대를 기다리는 중…`); submit({ s: score, d: Math.round(dist * 1000) }); }
    };
    tg.onpointerdown = e => { e.preventDefault(); shoot(); };
    act([btn('🏹 쏘기!', 'stop big', shoot)]);
    later(4500, () => { if (shots < 1) shoot(); }); later(8000, () => { if (shots < 2) shoot(); }); later(11500, () => { while (shots < 3) { busy = false; shoot(); } });
  }
  function archeryReveal() { return 300; }


  /* =================== v4.25 새 미니게임 10종 (톡 한두 번, 연타 없음) =================== */
  const pickN = (arr, n) => arr[Math.floor(Math.random() * n)];
  function once(fn) { let d = false; return (...a) => { if (d) return; d = true; fn(...a); }; }

  /* ⏱️ 초시계 멈추기 — 1초 뒤 숫자가 사라짐, 목표 시간에 딱 멈추기 */
  function swUI() {
    const st = $('.fm-stage'), goal = S.extra.goal;
    const box = el('div', 'fm-sw', `<div class="goal">목표 <b>${(goal / 1000).toFixed(1)}</b>초</div><div class="dial"><i class="hand"></i><b class="num">0.00</b></div>`);
    st.appendChild(box); msg('시작! 마음속으로 세다가 목표 시간에 멈춰요'); status('opp', '세는 중…');
    const num = box.querySelector('.num'), hand = box.querySelector('.hand');
    let t0 = 0, raf2 = 0, run = true;
    const loop = now => { if (!run || !root) return; const t = now - t0; hand.style.transform = `rotate(${t / 1000 * 360 / 5}deg)`; num.textContent = t < 1000 ? (t / 1000).toFixed(2) : '?.??'; if (t >= 1000) num.classList.add('hide'); raf2 = requestAnimationFrame(loop); };
    const stop = once(() => {
      run = false; cancelAnimationFrame(raf2); const t = Math.round(performance.now() - t0), d = Math.abs(t - goal);
      num.classList.remove('hide'); num.textContent = (t / 1000).toFixed(2); box.classList.add(d < 120 ? 'great' : 'done');
      stamp(d < 50 ? '완벽!' : d < 200 ? '아깝다!' : d < 500 ? '좋아요' : '흐음…', d < 50 ? 'perfect' : d < 200 ? 'good' : 'bad');
      sfx(d < 120 ? 'skill' : 'slam'); buzz(40); if (d < 120) FX.burst(box, GOLD, 26, { speed: 7 });
      act([]); msg('상대를 기다리는 중…'); submit({ t });
    });
    ready(st, () => { t0 = performance.now(); raf2 = requestAnimationFrame(loop); act([btn('⏹️ 멈춰!', 'stop big', stop)]); later(goal + 3500, stop); });
  }
  function swReveal(mine) { const n = $('.fm-sw .goal'); if (n) n.innerHTML += ` · 차이 ${(Math.abs(mine.t - S.extra.goal) / 1000).toFixed(2)}초`; return 400; }

  /* 🎈 풍선 불기 — 점점 커지는 풍선, 터지기 전에 멈추면 크기만큼 점수 */
  function balloonUI() {
    const st = $('.fm-stage'), E = S.extra;
    const box = el('div', 'fm-bal', '<div class="b"><i></i></div><div class="str"></div><div class="lvl"><b>0</b>점</div>');
    st.appendChild(box); msg('풍선이 커져요! 터지기 전에 멈추세요'); status('opp', '부는 중…');
    const B = box.querySelector('.b'), L = box.querySelector('.lvl b');
    let v = 0, run = false, last = 0;
    const loop = now => {
      if (!run || !root) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      v += E.sp * dt * (1 + v * 0.8);
      B.style.transform = `scale(${0.35 + v * 1.1})`; B.style.filter = `hue-rotate(${-v * 40}deg)`; L.textContent = Math.round(v * 100);
      if (v > 0.5) box.classList.add('tense');
      if (v >= E.pop) { run = false; box.classList.add('pop'); sfx('slam'); shake(); buzz(120); FX.burst(B, ['#ff6b6b', '#fff', '#ffd34d'], 40, { speed: 10 }); stamp('펑!', 'bad'); act([]); msg('앗, 터졌어요! 상대를 기다리는 중…'); submit({ s: -1 }); return; }
      requestAnimationFrame(loop);
    };
    const stop = once(() => { if (!run) return; run = false; const sc = Math.round(v * 100); stamp(sc >= 85 ? '아슬아슬!' : sc + '점', sc >= 85 ? 'perfect' : 'good'); sfx('select'); act([]); msg(`${sc}점에서 멈췄어요 · 상대를 기다리는 중…`); submit({ s: sc }); });
    ready(st, () => { run = true; last = performance.now(); requestAnimationFrame(loop); act([btn('✋ 그만!', 'stop big', stop)]); });
  }

  /* 🧮 번개 암산 — 3문제, 보기 3개 */
  function mathUI() {
    const st = $('.fm-stage'), Q = S.extra.q, OPS = ['+', '−', '×'];
    const box = el('div', 'fm-quiz'); st.appendChild(box); status('opp', '푸는 중…');
    let k = 0, n = 0, t0 = 0;
    const show = () => {
      if (k > Q.length) return; if (k === Q.length) { k++; const t = Math.round(performance.now() - t0); act([]); stamp(n === 3 ? '천재!' : `${n}/3`, n === 3 ? 'perfect' : n ? 'good' : 'bad'); msg('상대를 기다리는 중…'); submit({ n, t }); return; }
      const q = Q[k]; box.innerHTML = `<div class="qn">${k + 1} / 3</div><div class="qq">${q.a} ${OPS[q.op]} ${q.b} = ?</div>`;
      act(q.ch.map(c => btn(String(c), 'big', () => { if (c === q.ans) { n++; sfx('select'); FX.ring(box, '#6dffcf'); } else { sfx('pass'); buzz(60); box.classList.add('shk'); setTimeout(() => box.classList.remove('shk'), 300); } k++; show(); })));
    };
    msg('셈을 풀어요! 정확하게, 빠르게');
    ready(st, () => { t0 = performance.now(); show(); limit(25, () => { if (k < Q.length) { k = Q.length; show(); } }); });
  }

  /* 🎨 색깔 헷갈리기 — 글자 뜻이 아니라 글자 색 고르기, 4문제 */
  const COLS = [['빨강', '#ff4d5e'], ['파랑', '#4d9bff'], ['초록', '#3ddc84'], ['노랑', '#ffd34d']];
  function stroopUI() {
    const st = $('.fm-stage'), Q = S.extra.q;
    const box = el('div', 'fm-quiz stroop'); st.appendChild(box); status('opp', '고르는 중…');
    let k = 0, n = 0, t0 = 0;
    const show = () => {
      if (k > Q.length) return; if (k === Q.length) { k++; const t = Math.round(performance.now() - t0); act([]); stamp(n === 4 ? '완벽!' : `${n}/4`, n === 4 ? 'perfect' : n >= 2 ? 'good' : 'bad'); msg('상대를 기다리는 중…'); submit({ n, t }); return; }
      const q = Q[k]; box.innerHTML = `<div class="qn">${k + 1} / 4 · 글자 <u>색</u>을 골라요</div><div class="qq" style="color:${COLS[q.c][1]}">${COLS[q.w][0]}</div>`;
      act(q.ord.map(i => { const b = btn(COLS[i][0], 'big col', () => { if (i === q.c) { n++; sfx('select'); } else { sfx('pass'); buzz(60); } k++; show(); }); b.style.background = COLS[i][1]; b.style.color = '#111'; return b; }));
    };
    msg('헷갈리지 마세요! 뜻 말고 색!');
    ready(st, () => { t0 = performance.now(); show(); limit(20, () => { if (k < Q.length) { k = Q.length; show(); } }); });
  }

  /* 🔍 다른 글자 찾기 — 20칸 중 하나만 다른 글자 */
  function oddUI() {
    const st = $('.fm-stage'), E = S.extra;
    const grid = el('div', 'fm-odd'); st.appendChild(grid); status('opp', '찾는 중…');
    for (let i = 0; i < 20; i++) grid.appendChild(el('button', 'o', i === E.at ? E.g[1] : E.g[0]));
    grid.classList.add('hidden'); msg('하나만 다른 글자를 콕!');
    ready(st, () => {
      grid.classList.remove('hidden'); const t0 = performance.now();
      const fin = once((ok, b) => { const t = Math.round(performance.now() - t0); b && b.classList.add(ok ? 'ok' : 'bad'); grid.children[E.at].classList.add('ok'); sfx(ok ? 'skill' : 'pass'); buzz(ok ? 30 : 90); stamp(ok ? `${(t / 1000).toFixed(2)}초!` : '땡!', ok ? 'perfect' : 'bad'); act([]); msg('상대를 기다리는 중…'); submit({ ok: ok ? 1 : 0, t }); });
      [...grid.children].forEach((b, i) => { b.onclick = () => fin(i === E.at, b); });
      act([countdown(8, () => fin(false))]);
    });
  }

  /* 🃏 하이 로우 — 다음 카드가 높을까 낮을까, 5번 */
  function hlUI() {
    const st = $('.fm-stage'), C = S.extra.cards, NM = v => ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][v];
    const box = el('div', 'fm-hl', '<div class="cardv cur"></div><div class="arrow">→</div><div class="cardv nxt">?</div><div class="sc">0 / 5</div>');
    st.appendChild(box); status('opp', '고르는 중…');
    const cur = box.querySelector('.cur'), nxt = box.querySelector('.nxt'), sc = box.querySelector('.sc');
    let k = 0, n = 0;
    const show = () => {
      if (k > 5) return; cur.textContent = NM(C[k]); nxt.textContent = '?'; nxt.className = 'cardv nxt';
      if (k === 5) { k++; act([]); stamp(n >= 4 ? '족집게!' : `${n}/5`, n >= 4 ? 'perfect' : n >= 2 ? 'good' : 'bad'); msg('상대를 기다리는 중…'); submit({ n }); return; }
      const go = hi => { act([]); const v = C[k + 1], ok = hi ? v > C[k] : v < C[k]; nxt.textContent = NM(v); nxt.classList.add('flip', ok ? 'ok' : 'bad'); if (ok) { n++; sfx('select'); } else { sfx('pass'); buzz(50); } sc.textContent = `${n} / 5`; k++; later(650, show); };
      act([btn('⬆️ 높다', 'big', () => go(true)), btn('⬇️ 낮다', 'big', () => go(false))]);
    };
    msg('A가 가장 낮고 K가 가장 높아요');
    ready(st, () => { show(); limit(25, () => { if (k < 5) { k = 5; show(); } }); });
  }

  /* ⚖️ 많은 쪽 고르기 — 장기알 무더기 두 개를 0.9초만 보여 줌, 3번 */
  function countUI() {
    const st = $('.fm-stage'), Q = S.extra.q;
    const box = el('div', 'fm-cnt', '<div class="pile l"></div><div class="vs">VS</div><div class="pile r"></div>'); st.appendChild(box); status('opp', '세는 중…');
    const Lp = box.querySelector('.l'), Rp = box.querySelector('.r');
    let k = 0, n = 0, t0 = 0;
    const fill = (pile, m, side) => { pile.innerHTML = ''; for (let i = 0; i < m; i++) { const d = el('i', side, side === 'cho' ? '楚' : '漢'); d.style.left = (8 + Math.random() * 74) + '%'; d.style.top = (8 + Math.random() * 74) + '%'; pile.appendChild(d); } };
    const round = () => {
      if (k > 3) return; if (k === 3) { k++; const t = Math.round(performance.now() - t0); act([]); stamp(n === 3 ? '매의 눈!' : `${n}/3`, n === 3 ? 'perfect' : n ? 'good' : 'bad'); msg('상대를 기다리는 중…'); submit({ n, t }); return; }
      const [a, b] = Q[k]; fill(Lp, a, 'cho'); fill(Rp, b, 'han'); box.classList.remove('cover'); sfx('button');
      later(900, () => { box.classList.add('cover'); msg('어느 쪽이 더 많았나요?');
        act([btn('⬅️ 왼쪽', 'big', () => ans(a > b)), btn('오른쪽 ➡️', 'big', () => ans(b > a))]); });
      const ans = ok => { act([]); if (ok) { n++; sfx('select'); FX.ring(box, '#6dffcf'); } else { sfx('pass'); buzz(60); } k++; later(350, round); };
    };
    msg('잠깐만 보여 줘요! 집중!');
    ready(st, () => { t0 = performance.now(); round(); limit(22, () => { if (k < 3) { k = 3; round(); } }); });
  }

  /* 🧩 짝 맞추기 — 1.5초 보여 주고 뒤집음, 같은 그림 두 장씩 */
  function pairsUI() {
    const st = $('.fm-stage'), D = S.extra.d;
    const grid = el('div', 'fm-pairs'); st.appendChild(grid); status('opp', '기억하는 중…');
    D.forEach(g => grid.appendChild(el('button', 'pc open', `<b>${g}</b>`)));
    msg('그림 자리를 외워요!');
    let n = 0, open = null, busy = true, t0 = 0, miss = 0;
    const fin = once(() => { const t = Math.round(performance.now() - t0); act([]); stamp(n === 4 ? '완벽한 기억!' : `${n}쌍`, n === 4 ? 'perfect' : 'good'); msg('상대를 기다리는 중…'); submit({ n, t: t + miss * 800 }); });
    later(1700, () => {
      [...grid.children].forEach(c => c.classList.remove('open')); busy = false; t0 = performance.now(); msg('같은 기물 두 장을 찾아요');
      [...grid.children].forEach((c, i) => c.onclick = () => {
        if (busy || c.classList.contains('open')) return; c.classList.add('open'); sfx('button');
        if (open == null) { open = i; return; }
        const j = open; open = null;
        if (D[i] === D[j]) { n++; grid.children[i].classList.add('done'); grid.children[j].classList.add('done'); sfx('select'); FX.burst(c, GOLD, 10, { speed: 5 }); if (n === 4) fin(); }
        else { busy = true; miss++; buzz(40); later(550, () => { grid.children[i].classList.remove('open'); grid.children[j].classList.remove('open'); busy = false; }); }
      });
      act([countdown(15, fin)]);
    });
  }

  /* 🎁 보물 상자 — 5개 중 하나 고르기 (운) */
  function chestUI() {
    const st = $('.fm-stage');
    const row = el('div', 'fm-chest'); st.appendChild(row); status('opp', '고르는 중…');
    for (let i = 0; i < 5; i++) row.appendChild(el('button', 'c', '<i class="lid"></i><i class="box"></i><b></b>'));
    msg('보물이 가장 큰 상자는 어디일까요?');
    const pick = once(i => { row.children[i].classList.add('mine'); sfx('select'); buzz(20); act([]); msg('골랐어요! 상대를 기다리는 중…'); S.myChest = i; submit({ c: i }); });
    [...row.children].forEach((c, i) => c.onclick = () => pick(i));
    act([countdown(7, () => pick(Math.floor(Math.random() * 5)))]);
  }
  function chestReveal(mine, theirs) {
    const row = $('.fm-chest'); if (!row) return 0; const V = S.extra.v;
    [...row.children].forEach((c, i) => later(i * 160, () => { c.classList.add('open'); c.querySelector('b').textContent = V[i]; if (V[i] === 100) FX.burst(c, GOLD, 24, { speed: 7 }); sfx('button'); }));
    if (theirs) later(900, () => row.children[theirs.c] && row.children[theirs.c].classList.add('theirs'));
    return 1300;
  }

  /* 🏁 기물 경주 — 응원할 기물 고르기 → 경주 (속도는 방장이 정함) */
  const RACERS = ['車', '馬', '象', '包'];
  function raceTime(i) { const [a, b, c] = S.extra.sp[i]; return 3 / (a * 0.4 + b * 0.3 + c * 0.3); }
  function raceRank(i) { const t = raceTime(i); return 1 + [0, 1, 2, 3].filter(j => raceTime(j) < t).length; }
  function raceUI() {
    const st = $('.fm-stage');
    const tr = el('div', 'fm-race'); st.appendChild(tr); status('opp', '고르는 중…');
    RACERS.forEach((g, i) => tr.appendChild(el('div', 'lane', `<span class="run">${g}</span><i class="fin"></i>`)));
    msg('1등 할 것 같은 기물을 응원해요!');
    const pick = once(i => { tr.children[i].classList.add('mine'); sfx('select'); act([]); msg(`${RACERS[i]} 응원! 상대를 기다리는 중…`); submit({ c: i }); });
    act(RACERS.map((g, i) => btn(g, 'big', () => pick(i))).concat([countdown(7, () => pick(Math.floor(Math.random() * 4)))]));
  }
  function raceReveal(mine, theirs) {
    const tr = $('.fm-race'); if (!tr) return 0;
    if (theirs) tr.children[theirs.c].classList.add('theirs');
    sfx('slam'); const t0 = performance.now(), T = [0, 1, 2, 3].map(raceTime), Tm = Math.max(...T);
    const me = S, loop = now => {
      if (!root || S !== me || !tr.isConnected) return; const e = (now - t0) / 1000 * 1.25;
      [0, 1, 2, 3].forEach(i => { const [a, b, c] = S.extra.sp[i]; const u = Math.min(1, e / T[i]); const wob = Math.sin(e * 9 + i) * 2 * (u < 1 ? 1 : 0) + (u < 0.4 ? (a - 1) : u < 0.7 ? (b - 1) : (c - 1)) * 6; tr.children[i].querySelector('.run').style.left = `calc(${u * 86}% + ${wob}px)`; if (u >= 1 && !tr.children[i].dataset.done) { tr.children[i].dataset.done = 1; tr.children[i].querySelector('.fin').textContent = raceRank(i) + '등'; if (raceRank(i) === 1) { FX.burst(tr.children[i], GOLD, 24, { speed: 7 }); sfx('skill'); } } });
      if (e < Tm + 0.1) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return Math.round(Tm / 1.25 * 1000) + 500;
  }

  function shake() { if (!root) return; root.classList.remove('fm-shake'); void root.offsetWidth; root.classList.add('fm-shake'); later(400, () => root && root.classList.remove('fm-shake')); }

  /* ---------- 결과 → 이긴 사람이 진영 고르기 ---------- */
  function result(winner) {
    if (!root) return;
    const iWon = winner === S.role;
    if (S.bo) {
      S.wins[winner]++; if (S.plan) { S.res[S.set - 1] = winner; const b = $('.fm-plan'); if (b) b.replaceWith(planBar()); }
      const P = root.querySelectorAll(`.fm-p.${iWon ? 'me' : 'opp'} .fm-pips i`)[S.wins[winner] - 1];
      if (P) { P.classList.add('on', 'new'); FX.burst(P, GOLD, 24, { speed: 6 }); FX.ring(P, '#ffd34d'); }
      if (S.wins[winner] < NEED) {   // 아직 승부가 안 남 → 점수를 보여 주고 다음 게임
        const me = S.wins[S.role], op = S.wins[S.role === 'host' ? 'guest' : 'host'];
        sfx(iWon ? 'skill' : 'pass'); buzz(iWon ? 40 : 60); status(iWon ? 'me' : 'opp', '이번 판 승리!');
        const st = $('.fm-stage'); st.innerHTML = '';
        st.appendChild(el('div', 'fm-score' + (iWon ? ' win' : ''), `<small>${iWon ? '이번 판 승리!' : '이번 판 패배'}</small><b>${me}<i>:</i>${op}</b><span>${me === op ? '마지막 한 판! 이기면 진영을 골라요' : iWon ? '한 번만 더 이기면 진영을 골라요' : '다음 판을 이기면 동점이에요'}</span>`));
        msg(S.plan ? `다음은 ${S.set + 1}게임 ${GAMES[S.plan[S.set]].icon} ${GAMES[S.plan[S.set]].name}!` : `${S.set + 1}판째로 넘어가요…`); act([]);
        if (S.role === 'host') later(S.plan ? 2000 : 2600, () => hostBegin({ next: true }));
        return;
      }
    }
    S.winner = winner;
    root.classList.add(iWon ? 'won' : 'lost');
    sfx(iWon ? 'firework' : 'pass'); buzz(iWon ? [40, 60, 40] : 60);
    status(iWon ? 'me' : 'opp', '🏆 승리!');
    FX.confetti(iWon);
    if (iWon) FX.burst($('.fm-p.me'), GOLD, 50, { speed: 10, up: 2 });
    stamp(S.bo ? (iWon ? `🏆 ${S.wins[S.role]} : ${S.wins[S.role === 'host' ? 'guest' : 'host']} 승리!` : '아깝다…') : iWon ? '🏆 이겼다!' : '아깝다…', iWon ? 'win big' : 'bad big');
    if (iWon) {
      msg('🎉 이겼어요! 진영을 고르세요', 'win');
      const C = MJ.CONFIG.sides;
      const pick = side => { act([]); msg(`${C[side].name}를 골랐어요!`, 'win'); choose(side); };
      const cd = countdown(10, () => pick('cho'));
      later(500, () => act([btn(`${C.cho.name}<small>먼저 둠 · 선공</small>`, 'side cho', () => pick('cho')), btn(`${C.han.name}<small>나중에 둠 · 후공</small>`, 'side han', () => pick('han')), cd]));
    } else {
      msg('상대가 이겼어요 · 진영을 고르는 중…', 'lose');
      if (S.role === 'host') later(14000, () => { if (!S.finished) finish('han'); }); // 상대가 응답 없으면 상대가 초(선공)
    }
  }
  function choose(side) {
    if (S.role === 'host') later(600, () => finish(side));
    else send({ k: 'pick', side });
  }
  function finish(hostSide) {
    if (!S || S.finished) return;
    S.finished = true;
    const f = S.onDecide;
    later(500, () => { if (f) f(hostSide); });
  }
  function hostSkip() {
    if (!S || S.finished) return;
    msg('건너뛰었어요 · 진영을 랜덤으로 정해요');
    finish(Math.random() < 0.5 ? 'cho' : 'han');
  }

  /* ---------- 메시지 ---------- */
  function onMsg(d) {
    if (d.k === 'begin') { if (role() === 'guest') guestBegin(d); return; }
    if (!S) return;
    if (d.n != null && S.n != null && d.n !== S.n && d.k !== 'skip') return;   // v4.85 지난 게임의 늦은 답
    if (role() === 'host') {
      if (d.k === 'call' && S.game === 'toss') hostToss(d.face === 'han' ? 'han' : 'cho');
      else if (d.k === 'stop' && S.game === 'timing') { S.vals.guest = +d.v || 0; status('opp', '멈췄어요!'); hostTiming(); }
      else if (d.k === 'hand' && S.game === 'rps' && HANDS[d.h]) { S.vals.guest = d.h; status('opp', '냈어요!'); hostRps(); }
      else if (d.k === 'cpick' && S.game === 'card') { S.vals.guest = Math.max(0, Math.min(2, d.i | 0)); status('opp', '골랐어요!'); const O = $('.fm-cards.opp'); if (O) O.children[S.vals.guest].classList.add('picked'); hostCard(); }
      else if (d.k === 'roll' && S.game === 'dice') hostRoll('guest');
      else if (d.k === 'rt' && S.game === 'react') { S.vals.guest = Math.max(0, +d.v || 3000); status('opp', '눌렀어요!'); hostReact(); }
      else if (d.k === 'pick' && S.winner === 'guest') { msg(`상대가 ${MJ.CONFIG.sides[d.side === 'han' ? 'han' : 'cho'].name}를 골랐어요!`); finish(d.side === 'han' ? 'cho' : 'han'); }
      else if (d.k === 'skip') hostSkip();
      else if (d.k === 'sc' && BETTER[S.game]) { S.vals.guest = d.v; status('opp', '끝났어요!'); hostScore(); }
    } else {
      if (d.k === 'toss') tossAnim(d.call, d.face, d.winner);
      else if (d.k === 'timing') timingReveal(d.host, d.guest, d.winner);
      else if (d.k === 'rps') rpsReveal(d.host, d.guest, d.winner);
      else if (d.k === 'card') cardReveal(d.hh, d.gh, d.hi, d.gi, d.winner);
      else if (d.k === 'dice') diceShow(d.who, d.a, d.b, !!d.done, d.winner);
      else if (d.k === 'react') reactReveal(d.host, d.guest, d.winner);
      else if (d.k === 'late') { S.done = true; clearAll(); act([]); msg('시간이 지나 이번 판은 졌어요', 'lose'); result('host'); }
      else if (d.k === 'scr') scoreReveal(d.host, d.guest, d.winner);
    }
  }

  function close(keepState) {
    clearAll();
    Object.values(diceSpin).forEach(clearInterval); diceSpin = {};
    FX.clear();
    if (root) { const r = root; root = null; r.classList.remove('in'); setTimeout(() => r.remove(), 250); }
    if (!keepState) S = null;
  }
  window.addEventListener('resize', () => { if (root) FX.size(); });

  return { EASY, host: hostBegin, msg: onMsg, close, active: () => !!root, GAMES };
})();
