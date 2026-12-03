/* =========================================================
 * 선공 정하기 미니게임 (멀티 대전, 매 판 자동)  v2
 *  - 6가지 중 하나가 룰렛으로 뽑힘:
 *    🪙 장기알 던지기 · 🎯 타이밍 멈추기 · ✊ 가위바위보
 *    🎴 기물 카드 뽑기 · 🎲 주사위 대결 · ⚡ 반응 속도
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
  };
  const HANDS = { r: { e: '✊', n: '바위' }, s: { e: '✌️', n: '가위' }, p: { e: '✋', n: '보' } };
  const BEATS = { r: 's', s: 'p', p: 'r' };
  const CARDS = { K: { g: '宮', n: '궁', v: 7 }, R: { g: '車', n: '차', v: 6 }, C: { g: '包', n: '포', v: 5 }, H: { g: '馬', n: '마', v: 4 }, E: { g: '象', n: '상', v: 3 }, A: { g: '士', n: '사', v: 2 }, P: { g: '卒', n: '졸', v: 1 } };
  const ROULETTE_MS = 1700;
  let S = null, root = null, timers = [], raf = 0;

  const send = m => MJ.Net.send(Object.assign({ t: 'fs' }, m));
  const role = () => MJ.Net.role();
  const later = (ms, f) => { const id = setTimeout(f, ms); timers.push(id); return id; };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; };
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
    return d;
  }
  function build(game) {
    close(true);
    MJ.UI.closeModal && MJ.UI.closeModal();
    root = el('div', 'fm g-' + game);
    root.appendChild(el('div', 'fm-rays'));
    const top = el('div', 'fm-top');
    top.appendChild(el('span', 'fm-title', '⚔️ 선공 정하기'));
    top.appendChild(el('span', 'fm-game', `${GAMES[game].icon} ${GAMES[game].name}` + (S.round > 1 ? ` · ${S.round}판` : '')));
    const skip = el('button', 'fm-skip', '건너뛰기');
    skip.onclick = () => { sfx('button'); if (role() === 'host') hostSkip(); else { send({ k: 'skip' }); msg('건너뛰기를 요청했어요…'); } };
    top.appendChild(skip);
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
  const $ = s => root && root.querySelector(s);
  function msg(t, cls) { const m = $('.fm-msg'); if (m) { m.className = 'fm-msg' + (cls ? ' ' + cls : ''); m.textContent = t; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); } }
  function status(kind, t) { const s = $(`.fm-p.${kind} .fm-st`); if (s) s.textContent = t; }
  function act(nodes) { const a = $('.fm-act'); if (!a) return; a.innerHTML = ''; (nodes || []).forEach(n => a.appendChild(n)); }
  function btn(label, cls, fn) { const b = el('button', 'fm-btn ' + (cls || ''), label); b.onclick = () => { sfx('button'); buzz(15); fn(b); }; return b; }
  function countdown(sec, onEnd) {
    let n = sec; const c = el('div', 'fm-count', n);
    const tick = () => { n--; if (!root) return; if (n <= 0) { c.textContent = ''; onEnd(); return; } c.textContent = n; if (n <= 3) { sfx('select'); c.classList.remove('hot'); void c.offsetWidth; c.classList.add('hot'); } later(1000, tick); };
    later(1000, tick);
    return c;
  }
  /* 가운데 크게 찍히는 글자 (판정·결과) */
  function stamp(text, cls) {
    if (!root) return;
    const s = el('div', 'fm-stamp ' + (cls || ''), text); root.appendChild(s);
    later(1300, () => s.remove());
  }

  /* ---------- 시작 ---------- */
  function hostBegin(o) {
    const keys = Object.keys(GAMES);
    const prev = S && S.game;
    let game = (o && o.game) || keys[Math.floor(Math.random() * keys.length)];
    if (!(o && o.game) && game === prev && Math.random() < 0.7) game = keys[(keys.indexOf(game) + 1 + Math.floor(Math.random() * (keys.length - 1))) % keys.length];   // 같은 게임 연속은 덜 나오게
    const round = (o && o.round) || 1;
    const extra = {};
    if (game === 'react') extra.d = Math.round(rnd(1400, 3600));
    S = { role: 'host', game, round, onDecide: (o && o.onDecide) || (S && S.onDecide), vals: {}, extra };
    if (game === 'card') { const deck = shuffle(Object.keys(CARDS)); S.hands = { host: deck.slice(0, 3), guest: deck.slice(3, 6) }; }
    send({ k: 'begin', game, round, extra });
    run();
  }
  function guestBegin(d) {
    S = { role: 'guest', game: d.game, round: d.round || 1, vals: {}, extra: d.extra || {} };
    run();
  }
  function run() {
    clearAll();
    build(S.game);
    const ui = { toss: tossUI, timing: timingUI, rps: rpsUI, card: cardUI, dice: diceUI, react: reactUI }[S.game];
    if (S.round > 1) { sfx('slam'); stamp('한 번 더!', 'tie'); later(700, ui); }
    else roulette(S.game, ui);
  }

  /* 룰렛: 6가지 게임 아이콘이 돌다가 이번 게임에 멈춤 (양쪽 같은 시간) */
  function roulette(game, done) {
    const keys = Object.keys(GAMES), st = $('.fm-stage');
    const wrap = el('div', 'fm-roul'), strip = el('div', 'fm-rstrip');
    const order = [];
    for (let k = 0; k < 4; k++) keys.forEach(x => order.push(x));
    order.push(...keys.slice(0, keys.indexOf(game) + 1));
    order.push(...keys);   // 끝에 여유
    order.forEach(x => strip.appendChild(el('div', 'fm-ritem', `<i>${GAMES[x].icon}</i><span>${GAMES[x].name}</span>`)));
    wrap.appendChild(strip); wrap.appendChild(el('div', 'fm-rsel'));
    st.appendChild(wrap);
    msg('이번 선공 게임은…?');
    const target = 4 * keys.length + keys.indexOf(game);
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
    if (!winner) { msg('완전 똑같아요! 한 번 더!', 'tie'); if (S.role === 'host') later(1600, () => hostBegin({ game: 'timing', round: S.round + 1 })); return; }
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
      if (!winner) { msg('비겼어요! 한 번 더!', 'tie'); stamp('무승부', 'tie'); if (S.role === 'host') later(1500, () => hostBegin({ game: 'rps', round: S.round + 1 })); return; }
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
    diceShow(who, a, b, both, winner);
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
        if (!winner) { msg('같은 점수! 한 번 더!', 'tie'); stamp('무승부', 'tie'); if (S.role === 'host') later(1500, () => hostBegin({ game: 'dice', round: S.round + 1 })); return; }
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
    if (!winner) { msg('승부가 안 났어요! 한 번 더!', 'tie'); if (S.role === 'host') later(1600, () => hostBegin({ game: 'react', round: S.round + 1 })); return; }
    msg(`나 ${fmt(mine)} · 상대 ${fmt(theirs)}`, winner === S.role ? 'win' : 'lose');
    later(800, () => result(winner));
  }

  function shake() { if (!root) return; root.classList.remove('fm-shake'); void root.offsetWidth; root.classList.add('fm-shake'); later(400, () => root && root.classList.remove('fm-shake')); }

  /* ---------- 결과 → 이긴 사람이 진영 고르기 ---------- */
  function result(winner) {
    if (!root) return;
    const iWon = winner === S.role;
    S.winner = winner;
    root.classList.add(iWon ? 'won' : 'lost');
    sfx(iWon ? 'firework' : 'pass'); buzz(iWon ? [40, 60, 40] : 60);
    status(iWon ? 'me' : 'opp', '🏆 승리!');
    FX.confetti(iWon);
    if (iWon) FX.burst($('.fm-p.me'), GOLD, 50, { speed: 10, up: 2 });
    stamp(iWon ? '🏆 이겼다!' : '아깝다…', iWon ? 'win big' : 'bad big');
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
    if (role() === 'host') {
      if (d.k === 'call' && S.game === 'toss') hostToss(d.face === 'han' ? 'han' : 'cho');
      else if (d.k === 'stop' && S.game === 'timing') { S.vals.guest = +d.v || 0; status('opp', '멈췄어요!'); hostTiming(); }
      else if (d.k === 'hand' && S.game === 'rps' && HANDS[d.h]) { S.vals.guest = d.h; status('opp', '냈어요!'); hostRps(); }
      else if (d.k === 'cpick' && S.game === 'card') { S.vals.guest = Math.max(0, Math.min(2, d.i | 0)); status('opp', '골랐어요!'); const O = $('.fm-cards.opp'); if (O) O.children[S.vals.guest].classList.add('picked'); hostCard(); }
      else if (d.k === 'roll' && S.game === 'dice') hostRoll('guest');
      else if (d.k === 'rt' && S.game === 'react') { S.vals.guest = Math.max(0, +d.v || 3000); status('opp', '눌렀어요!'); hostReact(); }
      else if (d.k === 'pick' && S.winner === 'guest') { msg(`상대가 ${MJ.CONFIG.sides[d.side === 'han' ? 'han' : 'cho'].name}를 골랐어요!`); finish(d.side === 'han' ? 'cho' : 'han'); }
      else if (d.k === 'skip') hostSkip();
    } else {
      if (d.k === 'toss') tossAnim(d.call, d.face, d.winner);
      else if (d.k === 'timing') timingReveal(d.host, d.guest, d.winner);
      else if (d.k === 'rps') rpsReveal(d.host, d.guest, d.winner);
      else if (d.k === 'card') cardReveal(d.hh, d.gh, d.hi, d.gi, d.winner);
      else if (d.k === 'dice') diceShow(d.who, d.a, d.b, !!d.done, d.winner);
      else if (d.k === 'react') reactReveal(d.host, d.guest, d.winner);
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

  return { host: hostBegin, msg: onMsg, close, active: () => !!root, GAMES };
})();
