/* =========================================================
 * 선공 정하기 미니게임 (멀티 대전, 매 판 자동)
 *  - 장기알 던지기 / 타이밍 멈추기 / 가위바위보 중 하나가 랜덤으로 나옴
 *  - 방장이 결과를 정해서 양쪽에 보냄(속임수·어긋남 방지), 이긴 사람이 진영을 고름
 *  - 메시지: { t:'fs', k:'begin'|'call'|'toss'|'stop'|'timing'|'hand'|'rps'|'pick'|'skip', ... }
 * ========================================================= */
MJ.FirstMove = (function () {
  const GAMES = {
    toss: { name: '장기알 던지기', icon: '🪙' },
    timing: { name: '타이밍 멈추기', icon: '🎯' },
    rps: { name: '가위바위보', icon: '✊' },
  };
  const HANDS = { r: { e: '✊', n: '바위' }, s: { e: '✌️', n: '가위' }, p: { e: '✋', n: '보' } };
  const BEATS = { r: 's', s: 'p', p: 'r' };
  let S = null, root = null, timers = [], raf = 0;

  const send = m => MJ.Net.send(Object.assign({ t: 'fs' }, m));
  const role = () => MJ.Net.role();
  const later = (ms, f) => { const id = setTimeout(f, ms); timers.push(id); return id; };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; };
  const sfx = k => { try { MJ.Audio.sfx(k); } catch (e) {} };
  const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; };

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
    t.appendChild(el('span', 'fm-st', kind === 'me' ? '' : ''));
    d.appendChild(t);
    return d;
  }
  function build(game) {
    close(true);
    MJ.UI.closeModal && MJ.UI.closeModal();
    root = el('div', 'fm');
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
    void root.offsetWidth; root.classList.add('in');
  }
  const $ = s => root && root.querySelector(s);
  function msg(t, cls) { const m = $('.fm-msg'); if (m) { m.className = 'fm-msg' + (cls ? ' ' + cls : ''); m.textContent = t; } }
  function status(kind, t) { const s = $(`.fm-p.${kind} .fm-st`); if (s) s.textContent = t; }
  function act(nodes) { const a = $('.fm-act'); if (!a) return; a.innerHTML = ''; (nodes || []).forEach(n => a.appendChild(n)); }
  function btn(label, cls, fn) { const b = el('button', 'fm-btn ' + (cls || ''), label); b.onclick = () => { sfx('button'); fn(b); }; return b; }
  function countdown(sec, onEnd) {
    let n = sec; const c = el('div', 'fm-count', n);
    const tick = () => { n--; if (!root) return; if (n <= 0) { c.textContent = ''; onEnd(); return; } c.textContent = n; if (n <= 3) sfx('select'); later(1000, tick); };
    later(1000, tick);
    return c;
  }

  /* ---------- 시작 ---------- */
  function hostBegin(o) {
    const keys = Object.keys(GAMES);
    const game = (o && o.game) || keys[Math.floor(Math.random() * keys.length)];
    S = { role: 'host', game, round: (o && o.round) || 1, onDecide: (o && o.onDecide) || (S && S.onDecide), vals: {} };
    send({ k: 'begin', game, round: S.round });
    run();
  }
  function guestBegin(d) {
    S = { role: 'guest', game: d.game, round: d.round || 1, vals: {} };
    run();
  }
  function run() {
    clearAll();
    build(S.game);
    sfx('slam');
    ({ toss: tossUI, timing: timingUI, rps: rpsUI })[S.game]();
  }

  /* ---------- 장기알 던지기: 참가자가 앞뒤를 부르고 방장이 던짐 ---------- */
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
    const turns = 6 + Math.floor(Math.random() * 3), end = turns * 360 + (face === 'han' ? 180 : 0);
    sfx('transform');
    coin.animate([
      { transform: 'translateY(0) rotateX(0deg) scale(1)' },
      { transform: `translateY(-190px) rotateX(${end * 0.55}deg) scale(1.15)`, offset: 0.45 },
      { transform: `translateY(0) rotateX(${end - 25}deg) scale(1)`, offset: 0.86 },
      { transform: `translateY(-14px) rotateX(${end - 8}deg) scale(1)`, offset: 0.93 },
      { transform: `translateY(0) rotateX(${end}deg) scale(1)` },
    ], { duration: 1900, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    if (sh) sh.animate([{ transform: 'scale(1)', opacity: .55 }, { transform: 'scale(.45)', opacity: .2, offset: .45 }, { transform: 'scale(1)', opacity: .55 }], { duration: 1900, fill: 'forwards' });
    later(1900, () => {
      sfx('slam'); root && root.classList.add('fm-shake'); later(400, () => root && root.classList.remove('fm-shake'));
      msg(`${face === 'cho' ? '楚' : '漢'}가 나왔어요!`, face);
      later(900, () => result(winner));
    });
  }

  /* ---------- 타이밍 멈추기: 가운데에 더 가깝게 멈춘 사람이 이김 ---------- */
  function timingUI() {
    const st = $('.fm-stage');
    const g = el('div', 'fm-gauge');
    g.appendChild(el('div', 'zone'));
    g.appendChild(el('div', 'mark opp'));
    const nd = el('div', 'needle'); g.appendChild(nd);
    st.appendChild(g);
    st.appendChild(el('div', 'fm-gtip', '빛나는 가운데에 최대한 가깝게!'));
    msg('바늘이 가운데에 올 때 멈춰요!');
    status('opp', '도전 중…');
    const t0 = performance.now(), ph = Math.random() * Math.PI * 2;
    let p = 0, stopped = false;
    const loop = now => {
      if (!root || stopped) return;
      const t = (now - t0) / 1000, w = 2.6 + t * 0.35;   // 점점 빨라짐
      p = Math.sin(ph + w * t * 1.15);
      nd.style.left = (50 + p * 48) + '%';
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const stop = () => {
      if (stopped) return; stopped = true; cancelAnimationFrame(raf);
      const v = Math.round(Math.abs(p) * 1000) / 1000;
      nd.classList.add('stopped'); sfx(v < 0.08 ? 'skill' : 'select');
      act([]);
      msg(`중심에서 ${Math.round(v * 100)}% 떨어졌어요 · 상대를 기다리는 중…`);
      S.vals[S.role] = v;
      if (S.role === 'guest') send({ k: 'stop', v }); else hostTiming();
    };
    const big = btn('멈춰!', 'stop big', stop);
    act([big]);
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
    status('opp', `중심에서 ${Math.round(theirs * 100)}%`);
    status('me', `중심에서 ${Math.round(mine * 100)}%`);
    if (!winner) { msg('완전 똑같아요! 한 번 더!', 'tie'); if (S.role === 'host') later(1600, () => hostBegin({ game: 'timing', round: S.round + 1 })); return; }
    later(500, () => result(winner));
  }

  /* ---------- 가위바위보 ---------- */
  function rpsUI() {
    const st = $('.fm-stage');
    const arena = el('div', 'fm-rps');
    arena.appendChild(el('div', 'hand opp', '❔')); arena.appendChild(el('div', 'vs', 'VS')); arena.appendChild(el('div', 'hand me', '❔'));
    st.appendChild(arena);
    msg('무엇을 낼까요?');
    status('opp', '고르는 중…');
    let chosen = false;
    const choose = h => {
      if (chosen) return; chosen = true;
      act([]);
      const me = $('.fm-rps .hand.me'); if (me) { me.textContent = HANDS[h].e; me.classList.add('ready'); }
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
    const steps = ['가위!', '바위!', '보!'];
    steps.forEach((t, i) => later(i * 420, () => { msg(t, 'chant'); sfx('select'); [me, op].forEach(x => x && x.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)' }, { transform: 'translateY(0)' }], { duration: 300 })); }));
    later(1300, () => {
      if (me) me.textContent = HANDS[mine].e; if (op) op.textContent = HANDS[theirs].e;
      [me, op].forEach(x => x && x.classList.add('reveal'));
      sfx('slam'); root && root.classList.add('fm-shake'); later(350, () => root && root.classList.remove('fm-shake'));
      if (!winner) { msg('비겼어요! 한 번 더!', 'tie'); if (S.role === 'host') later(1500, () => hostBegin({ game: 'rps', round: S.round + 1 })); return; }
      const iWon = winner === S.role;
      (iWon ? me : op).classList.add('win'); (iWon ? op : me).classList.add('lose');
      later(700, () => result(winner));
    });
  }

  /* ---------- 결과 → 이긴 사람이 진영 고르기 ---------- */
  function result(winner) {
    if (!root) return;
    const iWon = winner === S.role;
    S.winner = winner;
    root.classList.add(iWon ? 'won' : 'lost');
    sfx(iWon ? 'firework' : 'pass');
    status(iWon ? 'me' : 'opp', '🏆 승리!');
    if (iWon) {
      msg('🎉 이겼어요! 진영을 고르세요', 'win');
      const C = MJ.CONFIG.sides;
      const pick = side => { act([]); msg(`${C[side].name}를 골랐어요!`, 'win'); choose(side); };
      const cd = countdown(10, () => pick('cho'));
      act([btn(`${C.cho.name}<small>먼저 둠 · 선공</small>`, 'side cho', () => pick('cho')), btn(`${C.han.name}<small>나중에 둠 · 후공</small>`, 'side han', () => pick('han')), cd]);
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
      else if (d.k === 'pick' && S.winner === 'guest') { msg(`상대가 ${MJ.CONFIG.sides[d.side === 'han' ? 'han' : 'cho'].name}를 골랐어요!`); finish(d.side === 'han' ? 'cho' : 'han'); }
      else if (d.k === 'skip') hostSkip();
    } else {
      if (d.k === 'toss') tossAnim(d.call, d.face, d.winner);
      else if (d.k === 'timing') timingReveal(d.host, d.guest, d.winner);
      else if (d.k === 'rps') rpsReveal(d.host, d.guest, d.winner);
    }
  }

  function close(keepState) {
    clearAll();
    if (root) { const r = root; root = null; r.classList.remove('in'); setTimeout(() => r.remove(), 250); }
    if (!keepState) S = null;
  }

  return { host: hostBegin, msg: onMsg, close, active: () => !!root, GAMES };
})();
