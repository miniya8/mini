/* =========================================================
 * 게임 진행 컨트롤러
 * 모드: 'ai' (컴퓨터), 'local' (한 기기 2인), 'online' (멀티 대전)
 * ========================================================= */
MJ.Game = (function () {
  const R = MJ.Rules;
  const $ = s => document.querySelector(s);
  let rd = null, st = null, timerId = null, bubbleT = {};

  const settings = () => MJ.Store.get().settings;
  const myLoadout = () => MJ.Store.get().loadout;
  /* v4.50 AI 도전 탑: AI 진영은 그 층의 스킨으로 */
  const gameLoadout = setup => (setup && setup.tower && MJ.Tower ? MJ.Tower.loadout(myLoadout(), setup) : myLoadout());
  const lo = () => (st && st.loadout) || myLoadout();
  /* v4.25: 장기판 — 기본은 매 판 랜덤 (꾸미기에서 판을 고르거나 프리셋을 불러오면 그 판) */
  function gameBoardId() {
    if (!st) return myLoadout().board;
    if (!st.boardId) {
      const list = MJ.Registry.list('board').filter(b => !b.hidden);
      st.boardId = MJ.Store.get().settings.boardRandom !== false && list.length ? (nextBoard && list.some(b => b.id === nextBoard) ? nextBoard : list[Math.floor(Math.random() * list.length)].id) : myLoadout().board;
      nextBoard = null;
    }
    return st.boardId;
  }
  /* v4.53.1 다음 판에 나올 장기판을 메뉴·준비 화면에서 미리 뽑아 그림까지 풀어 둠 (대국 시작 순간에 몰리지 않게) */
  let nextBoard = null;
  function prepare() {
    if (nextBoard) return; const list = MJ.Registry.list('board').filter(b => !b.hidden); if (!list.length) return;
    const B = MJ.Store.get().settings.boardRandom !== false ? list[Math.floor(Math.random() * list.length)] : MJ.Registry.get('board', myLoadout().board);
    if (B) { nextBoard = B.id; if (B.image) MJ.Assets.img(B.image); }
  }
  const king = side => MJ.Registry.get('king', lo().kings[side]) || MJ.Registry.first('king');
  const pick = arr => (arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : '');
  const sideName = s => MJ.CONFIG.sides[s].name;

  /* ---- 휴대폰: 진동 / 화면 꺼짐 방지 / 이어하기 저장 ---- */
  function buzz(p) { if (settings().vibrate && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
  let wake = null;
  async function keepAwake(on) {
    try {
      if (on && settings().wakeLock && 'wakeLock' in navigator && !wake) {
        wake = await navigator.wakeLock.request('screen');
        wake.addEventListener('release', () => { wake = null; });
      } else if (!on && wake) { await wake.release(); wake = null; }
    } catch (e) { wake = null; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && st && !st.over && MJ.UI.current() === 'game') keepAwake(true); });
  function saveResume() {
    if (st && st.puzzle) return;   // 묘수풀이는 이어하기에 안 남김
    if (st && st.mode === 'online') { MJ.Lobby && MJ.Lobby.saveSession(); return; }
    if (!st) return;
    const S = MJ.Store.get();
    S.resume = st.over ? null : { setup: Object.assign({}, st.setup, { forms: st.forms }), moves: moveList(), ply: st.ply, at: Date.now() };
    MJ.Store.save();
  }

  function init() {
    rd = new MJ.Renderer($('#gameCanvas'), { particles: true, pad: 0.44, fitMargin: 0.42 }); // 판 여백을 줄여 판·기물을 더 크게
    MJ.__gameRd = rd; // 디버그·확장용
    const cv = $('#gameCanvas');
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect();
      onTap(rd.hit(e.clientX - r.left, e.clientY - r.top));
    });
    MJ.on('screen', n => { if (n === 'menu' || n === 'setup' || n === 'multi') setTimeout(prepare, 600); });
    MJ.on('screen', n => {
      keepAwake(n === 'game' && st && !st.over);
      if (n !== 'game') return;
      rd.setBoardDef(MJ.Registry.get('board', gameBoardId()));
      if (MJ.Env) MJ.Env.setBoard(gameBoardId());
      if (st && st.mode !== 'online') st.loadout = MJ.Dual.dress(gameLoadout(st.setup));
      rd.state.loadout = lo(); hud(); fitGame(); rd.resize();
    });
    MJ.on('resize', () => { fitGame(); rd.resize(true); });
    // 글꼴이 늦게 불러와지거나 화면이 바뀐 뒤에도 다시 맞춤
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitGame(); rd.resize(); });
    MJ.on('screen', n => { if (n === 'game') setTimeout(() => { fitGame(); rd.resize(true); }, 60); });
    // 이미지 장기판은 이미지 비율에 맞춰 판 영역 크기 조정
    MJ.on('board-layout', r => {
      if (r !== rd) return;
      const wrap = $('#gameCanvas').parentElement, a = rd.aspect().toFixed(4);
      if (wrap.dataset.aspect !== a) { wrap.dataset.aspect = a; wrap.style.aspectRatio = a; requestAnimationFrame(() => rd.resize(true)); }
    });
    MJ.on('loadout', () => { if (st && st.mode !== 'online') { st.loadout = MJ.Dual.dress(gameLoadout(st.setup)); rd.state.loadout = lo(); } });
  }

  /* 온라인: 내 진영은 내 꾸미기, 상대 진영은 상대 꾸미기 */
  /* 멀티: 꾸미기는 초/한 따로 저장돼 있어서, 배정된 진영이 꾸미지 않은 쪽이면 기본 장기알만 나왔음
     → 각자 '더 공들여 꾸민 진영'(변신 스킨이 더 많은 쪽)의 기물 스킨을 실제 배정된 진영에 그대로 씀 */
  function bestSide(L, fallback) {
    if (!L || !L.skins) return fallback;
    const score = sd => Object.values(L.skins[sd] || {}).reduce((a, id) => { const k = MJ.Registry.get('skin', id); return a + (k && k.sprite ? 2 : k && id !== 'classic' ? 1 : 0); }, 0);
    const c = score('cho'), h = score('han');
    return c === h ? fallback : (c > h ? 'cho' : 'han');
  }
  function pickFor(L, src, dst, out) {
    out.skins[dst] = Object.assign({}, L.skins[dst] || {}, L.skins[src] || {});
    const kSrc = L.kings && L.kings[src], k = MJ.Registry.get('king', kSrc);
    // 왕은 두 진영 모두 되는 왕일 때만 옮김 (한쪽 전용 왕은 그 진영 그대로)
    out.kings[dst] = (k && (k.side === 'any' || k.side === dst)) ? kSrc : ((L.kings && L.kings[dst]) || kSrc);
  }
  function mergeLoadout(mySide, opp) {
    const me = myLoadout(), o = MJ.other(mySide);
    const out = { board: me.board, kings: {}, skins: {} };
    pickFor(me, bestSide(me, mySide), mySide, out);
    if (opp && opp.skins) pickFor(opp, bestSide(opp, o), o, out);
    else { out.kings[o] = me.kings[o]; out.skins[o] = Object.assign({}, me.skins[o]); }
    if (!out.kings[o]) out.kings[o] = me.kings[o];
    return out;
  }

  /* ---------- 시작 ----------
   * setup: { mode, mySide, diff, myForm, oppForm, time, forms?, oppLoadout?, oppNick?, myNick? }
   * opts : { replay: [moves] }  (재접속 동기화) */
  /* v4.65 시작하기 전에 이 판에 쓸 그림을 모두 펼쳐 둠 (멀티는 lobby.js 가 두 사람 것을 같이 확인한 뒤 부름) */
  let startN = 0;
  function start(setup, opts) {
    const n = ++startN; if (setup.mode === 'online') { MJ.Preload.closeGate(); return begin(setup, opts); }
    let Ls = [], bd = []; try { prepare(); Ls = [gameLoadout(setup)]; bd = [(setup.tower && MJ.Tower && MJ.Tower.boardOf(setup.tower)) || nextBoard]; } catch (e) {}
    if (MJ.UI.current() !== 'game') try { MJ.Assets.settle(Ls[0], bd); } catch (e) { console.warn('settle', e); }   // v4.81 지난 판 그림을 먼저 비우고 새 그림을 받음
    MJ.Preload.gate(Ls, bd, () => { if (n === startN) begin(setup, opts); });
  }
  /* 멀티 준비용: 진영이 아직 안 정해졌으니 두 경우 모두 + 내 화면에 나올 장기판 */
  function prepFor(oppLoadout) { prepare(); return { Ls: [mergeLoadout('cho', oppLoadout), mergeLoadout('han', oppLoadout)], boards: [nextBoard] }; }
  function begin(setup, opts) {
    opts = opts || {};
    if (MJ.Hunsu) MJ.Hunsu.reset();
    if (rd.drop) rd.drop(); if (MJ.BoardFX) MJ.BoardFX.reset();   // v4.81 지난 판의 움직임이 남아 있으면 지움
    MJ.Spectacle.stop(); MJ.SidePanel && MJ.SidePanel.reset(); MJ.Zodiac && MJ.Zodiac.reset(); MJ.SkinFX && MJ.SkinFX.reset(); MJ.ThemeFX && MJ.ThemeFX.reset(); MJ.SkillFX && MJ.SkillFX.reset();
    const forms = Object.keys(MJ.CONFIG.formations);
    const mySide = setup.mode === 'local' ? 'cho' : setup.mySide;
    let F = setup.forms;
    if (!F) {
      const opp = setup.oppForm === 'random' ? forms[Math.floor(Math.random() * forms.length)] : setup.oppForm;
      F = mySide === 'cho' ? { cho: setup.myForm, han: opp } : { cho: opp, han: setup.myForm };
    }
    // v4.50 접장기: 멀티는 방장이 정한 hc 그대로, AI·2인은 준비 화면 선택(hcWho·hcDrop)으로
    let hc = setup.hc || null;
    if (!hc && setup.hcWho && setup.hcWho !== 'none') {
      const side = setup.hcWho === 'me' ? mySide : setup.hcWho === 'opp' ? MJ.other(mySide) : setup.hcWho;
      if (side === 'cho' || side === 'han') hc = { side, drop: setup.hcDrop || 'C' };
    }
    setup = Object.assign({}, setup, { hc });
    if (!(opts.replay && opts.replay.length)) delete setup.woke;   // v4.86.1 새 판은 각성 안 한 상태로
    stopTimer();
    inbox = [];
    st = {
      setup: Object.assign({}, setup), mode: setup.mode, mySide, aiSide: setup.mode === 'ai' || setup.coop ? MJ.other(mySide) : null,
      coop: setup.mode === 'online' && setup.coop ? setup.coop : null, evals: [], late: 0,
      diff: MJ.CONFIG.difficulties[setup.diff] ? setup.diff : 'normal', persona: setup.persona || 'balanced', board: MJ.applyHandicap(R.createBoard(F.cho, F.han), hc), turn: 'cho', history: [], over: false,
      thinking: false, ply: 0, timeLeft: setup.time, forms: F, waitingUndo: false, rematch: {},
      loadout: setup.coop && setup.coop.loadout ? setup.coop.loadout : setup.mode === 'online' ? mergeLoadout(mySide, setup.oppLoadout) : gameLoadout(setup),
      nicks: { [mySide]: setup.myNick || '나', [MJ.other(mySide)]: setup.oppNick || '상대' },
      effects: [], extra: { cho: 0, han: 0 }, skillPly: -1, targeting: null,
    };
    st.rule = (setup.tower && MJ.Tower && MJ.Tower.ruleOf(setup.tower)) || {};   // v4.59 탑 층 특별 규칙
    st.skills = { cho: { eq: skillSet('cho', mySide, setup), used: [] }, han: { eq: skillSet('han', mySide, setup), used: [] } };
    if (setup.tower && MJ.Tower) { const bd = MJ.Tower.boardOf(setup.tower); if (bd) st.boardId = bd; }
    if (st.coop && st.coop.board) st.boardId = st.coop.board;
    (st.rule.extra || []).forEach(([t, i], k) => { if (!st.board[i]) st.board[i] = { s: st.aiSide, t, id: 800 + k, home: i }; });
    if (st.rule.first === 'ai') st.turn = st.aiSide;   // v4.50 탑: 층마다 정해진 판
    if (setup.puzzle && MJ.Puzzle) {   // v4.30 묘수풀이: 문제 판으로 바꿈
      const pz = MJ.Puzzle.byId(setup.puzzle);
      if (pz) { st.board = MJ.Puzzle.board(pz); st.puzzle = { id: pz.id, n: pz.n, demo: !!setup.demo, hinted: false, wrong: 0, t0: Date.now() }; st.mySide = 'cho'; st.aiSide = 'han'; }
    }
    MJ.Dual.begin(st);   // v4.80 평소 ↔ 각성 두 벌 스킨
    puzzleLabels();
    if (MJ.Mood) MJ.Mood.begin(st);
    if (MJ.GFX) MJ.GFX.reset(rd);
    if (MJ.GFX2) MJ.GFX2.reset(rd);
    if (MJ.GFX3) MJ.GFX3.reset(rd);
    if (MJ.GFX4) { MJ.GFX4.load(); MJ.GFX4.reset(rd); MJ.GFX4.prepare(rd); }
    if (MJ.Tween) { const me0 = st; setTimeout(() => { if (st === me0) MJ.Tween.warm(st.loadout); }, 7000); }   // v4.54 시작 연출이 끝난 뒤 조용히 중간 그림 준비
    if (MJ.EdgeFX) MJ.EdgeFX.reset(st.loadout);
    if (MJ.Env) MJ.Env.setBoard(gameBoardId());
    MJ.AI.warm();   // v4.59 생각하는 일꾼 미리 준비
    refreshFx();
    MJ.Assets.pinExtra([]); MJ.Assets.preloadLoadout(st.loadout);
    try { MJ.Assets.settle(st.loadout, [gameBoardId()]); } catch (e) { console.warn('settle', e); }   // v4.81 (재대결·멀티는 여기서 비움)
    { const LL = st.loadout || {}; const ids = [].concat(Object.values((LL.skins || {}).cho || {}), Object.values((LL.skins || {}).han || {})); MJ.Audio.warm(ids.concat(ids.map(MJ.Dual.altOf).filter(Boolean))); }
    Object.assign(rd.state, { dayT: 0, board: st.board, view: mySide, selected: -1, targets: [], lastMove: null, checkIdx: -1, loadout: st.loadout, skillTargets: null, over: false });
    const vsOn = settings().vsIntro !== false && !st.puzzle && !(opts.replay && opts.replay.length) && !!MJ.Scene;
    if (MJ.VS) (vsOn ? MJ.VS.prepare : MJ.VS.warm)(st.loadout);   // v4.72 이번 컷인을 미리 골라 배경 그림을 불러 둠
    if (vsOn) { rd.hold(true); MJ.Scene.skipOnce(); } else rd.hold(false);
    document.querySelectorAll('.pcard').forEach(el => { el.dataset.key = ''; });
    try { rd.setBoardDef(MJ.Registry.get('board', gameBoardId())); } catch (e) {}
    MJ.UI.show('game');
    { const me0 = st; setTimeout(() => { if (st === me0) rd.prebake(() => { if (st === me0) { warmPics(); if (MJ.EdgeFX) MJ.EdgeFX.prepare(st.loadout); } }); }, 260); }   // v4.68 이 판에 나올 동작을 미리 준비

    if (st.puzzle) {
      keepAwake(true);
      const pzN = MJ.PUZZLES.indexOf(MJ.Puzzle.byId(st.puzzle.id)) + 1;
      MJ.UI.banner(st.puzzle.demo ? '정답 보기' : `🧩 문제 ${pzN}`, `초가 먼저 · ${st.puzzle.n}수 안에 외통`, '#ffcf5a');
      setTimeout(() => { if (st && st.puzzle) startTurn(); }, 700);
      return;
    }
    if (opts.replay && opts.replay.length) {
      opts.replay.forEach(mv => applySilent(mv));
      MJ.UI.toast('🔄 대국을 이어서 진행합니다');
    } else if (settings().vsIntro !== false) {
      const me = st;
      keepAwake(true);
      vsIntro(() => {
        if (st !== me) return;
        boardEntrance(() => specialEntrance(() => {
          if (st !== me) return;
          MJ.UI.banner(startTitle(), startSub(F), '#ffcf5a');
          setTimeout(() => say('cho', 'select'), 700);
          startTurn();
        }));
      });
      return;
    } else {
      const me = st;
      keepAwake(true);
      boardEntrance(() => specialEntrance(() => {
        if (st !== me) return;
        MJ.UI.banner(startTitle(), startSub(F), '#ffcf5a');
        setTimeout(() => say('cho', 'select'), 900);
        startTurn();
      }));
      return;
    }
    keepAwake(true);
    startTurn();
  }

  /* v4.50 시작 배너: 탑 층 이름 · 접장기 */
  function startTitle() { return st && st.setup.tower && MJ.Tower ? MJ.Tower.title(st.setup.tower) : '대국 시작!'; }
  function startSub(F) { const h = st && st.rule && st.rule.text ? '📜 ' + st.rule.text : st && st.coop ? '🤝 둘이 번갈아 두는 한 팀' : st && st.setup.hc ? MJ.handicapText(st.setup.hc) : ''; return `초 ${F.cho}  vs  한 ${F.han}` + (h ? `  ·  ${h}` : ''); }
  /* 장기판 등장 연출 (크레인·오빗·휙 팬·돌리 줌·낙하·틸트 중 무작위) */
  function boardEntrance(done) {
    if (settings().boardIntro === false || !rd.boardIntro) return done();
    const me = st;
    if (st.mode === 'online') { rd.boardIntro(null, null); done(); return; }   // 멀티: 상대와 시간이 어긋나지 않게 기다리지 않음
    rd.boardIntro(null, () => { if (st === me) done(); });
  }

  /* 스페셜 왕(미니·홍구)이 있으면 전용 등장 컷인 → 끝나면 대국 시작 */
  function specialEntrance(done) {
    return done();   // v4.25: 미니·홍구 입장 컷신은 사용자 요청으로 뺌 (필살·장군 컷인은 그대로)
    if (!MJ.Special) return done();
    const L = st.loadout || {}, K = s => MJ.Registry.get('king', (L.kings || {})[s]);
    const view = rd.state.view, other = MJ.other(view);
    const list = [{ king: K(other), side: other }, { king: K(view), side: view }];
    if (st.mode === 'online') {   // 멀티: 상대와 시간이 어긋나지 않게 기다리지 않음 — 장기판 연출이 끝난 뒤에 컷인이 나오게만 미룸
      const wait = () => (rd.introActive && rd.introActive() ? setTimeout(wait, 150) : MJ.Special.entrance(list, null));
      wait(); done(); return;
    }
    MJ.Special.entrance(list, done);
  }

  /* 대국 시작 VS 연출: 위(상대)·아래(나) 왕이 미끄러져 들어오고 VS 쾅 — 누르면 건너뜀 */
  function vsIntro(done) {
    const view = rd.state.view, top = MJ.other(view);
    const el = document.createElement('div'); el.className = 'vs-intro';
    const who = side => {
      if (st.mode === 'online') return st.nicks[side] || MJ.CONFIG.sides[side].name;
      if (st.mode === 'ai') return side === st.mySide ? '나' : aiName();
      return MJ.CONFIG.sides[side].name;
    };
    document.body.appendChild(el);
    let AR = false, fin = false; const I = side => { const k = king(side); return { name: k.name, who: who(side), quote: MJ.quote(k, 'select') }; };
    // v4.72 시작 컷인 네 가지(js/ui/vsintro.js). 못 쓰면 그냥 넘어감
    try { MJ.VS.play(el, st.loadout, { left: view, right: top, info: { [view]: I(view), [top]: I(top) } }, { ready: () => rd.holdReady(), clash: () => { if (fin) return; MJ.Audio.play('slam'); buzz(60); }, end: () => finish() }); AR = true; document.body.classList.add('vs-cover'); } catch (e) { console.warn(e); }
    const finish = () => {
      if (fin) return; fin = true; document.body.classList.remove('vs-cover'); rd.hold(false);
      // 판이 두 장 그려진 다음에 걷어 냄 → 걷히는 순간부터 매끄럽게
      requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); done(); }));
    };
    el.addEventListener('click', finish);
    setTimeout(finish, AR ? 7000 : 50);   // AR 은 스스로 끝남 (7초는 안전장치)
  }

  /* 애니메이션 없이 수 적용 (동기화용) */
  function applySilent(mv) {
    if (mv.s) { useSkill(st.turn, mv.s, mv.a, { remote: true, silent: true }); return; }
    const mover = st.turn;
    if (mv.p) { st.history.push({ pass: true, side: st.turn, prevLast: rd.state.lastMove, prevCheck: -1 }); st.turn = MJ.other(st.turn); st.ply++; refreshFx(); }
    else {
      const m = R.legalFrom(st.board, st.turn, mv.f).find(x => x.to === mv.t);
      if (!m) return;
      st.history.push({ m, side: st.turn, t: (st.board[m.from] || {}).t, pid: (st.board[m.from] || {}).id, prevLast: rd.state.lastMove, prevCheck: rd.state.checkIdx });
      R.make(st.board, m); rd.state.lastMove = m;
      advanceTurn(mover);
    }
    MJ.Dual.sync(st, rd);
    rd.state.checkIdx = R.inCheck(st.board, st.turn) ? R.findKing(st.board, st.turn) : -1;
  }
  function moveList() {
    return st ? st.history.map(h => (h.skill ? { s: h.skill, a: h.args } : h.pass ? { p: 1 } : { f: h.m.from, t: h.m.to })) : [];
  }

  /* 수를 둔 뒤 차례 넘기기 (질풍 연속이면 같은 쪽이 한 번 더) */
  function advanceTurn(mover) {
    const opp = MJ.other(mover);
    st.ply++;
    const h = st.history[st.history.length - 1];
    let kept = false;
    if (st.extra[mover]) {
      st.extra[mover] = 0; h.extraUsed = true;
      if (!R.inCheck(st.board, opp)) kept = true;
    }
    st.turn = kept ? mover : opp;
    refreshFx();
    return kept;
  }

  /* ================= 스킬 ================= */
  const SK = () => MJ.CONFIG.skills;
  function skillSet(side, mySide, setup) {
    if (setup.mode === 'online') return [];   // 멀티 대전은 스킬 없이 순수 장기로
    const mine = (myLoadout().skills || []).slice();
    if (setup.mode === 'local') return mine;
    if (setup.mode === 'ai') { const Q = (st && st.rule) || {}; return side === mySide ? (Q.noSkill ? [] : mine) : (Q.skills || SK().aiDefault).slice(); }
    return side === mySide ? mine : ((setup.oppLoadout && setup.oppLoadout.skills) || []).slice();
  }
  function charges(side) {
    const earned = (side === st.aiSide && st.rule && st.rule.ms || SK().milestones).filter(m => st.ply >= m).length;
    return Math.max(0, earned - st.skills[side].used.length);
  }
  function nextMilestone() { return SK().milestones.find(m => st.ply < m); }
  function refreshFx() {
    if (!st) return;
    const live = st.effects.filter(e => st.ply < e.until);
    const freeze = live.filter(e => e.type === 'freeze').map(e => e.id);
    const shield = live.filter(e => e.type === 'shield').map(e => e.id);
    R.setFx(freeze, shield);
    const marks = new Map();
    live.forEach(e => { const m = marks.get(e.id) || {}; m[e.type] = Math.ceil((e.until - st.ply) / 2); marks.set(e.id, m); });
    rd.state.marks = marks;
  }
  function revivedIds() { return new Set(st.history.map(h => (h.skill === 'revive' && h.args ? h.args.pieceId : h.skill === 'rewind' && h.data ? h.data.capId : null)).filter(x => x != null)); }
  function makeCtx(side, entry) {
    const board = st.board, opp = MJ.other(side);
    const ctx = {
      side, opp, board, ply: st.ply, R, st,
      pieceAt: i => board[i],
      cells: (s, f) => board.map((p, i) => (p && p.s === s && (!f || f(p, i)) ? i : -1)).filter(i => i >= 0),
      attacked: i => R.genMoves(board, MJ.other(board[i].s)).some(m => m.to === i),
      anyCapture: () => R.legalMoves(board, side).some(m => m.cap),
      addEffect: (type, idx, plies) => { const e = { type, id: board[idx].id, until: st.ply + plies, side }; st.effects.push(e); entry && entry.effects.push(e); },
      captured: () => {
        const rv = revivedIds();
        return st.history.filter(h => h.m && h.m.cap && h.m.cap.s === side && !rv.has(h.m.cap.id))
          .map(h => ({ piece: h.m.cap })).filter(c => c.piece.home != null && !board[c.piece.home]);
      },
      place: (p, i) => { board[i] = p; },
      remove: i => { board[i] = null; },
      extraMove: on => { st.extra[side] = on ? 1 : 0; },
      fxAt: (t, i, o) => rd.fxAt(t, i, o),
      shake: n => rd.shake(n),
      legalAfter: fn => { const b = board.slice(); fn(b); return !R.inCheck(b, side); },
      effects: () => st.effects.filter(e => st.ply < e.until).map(e => Object.assign({ victim: (board.find(p => p && p.id === e.id) || {}).s }, e, { _ref: e })),
      removeEffects: fn => {
        const live = ctx.effects().filter(fn).map(e => e._ref);
        st.effects = st.effects.filter(e => !live.includes(e));
        return live;
      },
      safeAfter: fn => { const b = board.slice(); fn(b); return !R.inCheck(b, side) && !R.inCheck(b, opp); },   // 내 궁도 안전하고, 스킬만으로 상대 궁을 노리지도 않음
      lastFoe: () => { for (let k = st.history.length - 1; k >= 0; k--) { const h = st.history[k]; if (h.side !== opp || h.pass) return null; if (h.m) return h; } return null; },
      restoreEffects: list => { (list || []).forEach(e => st.effects.push(e)); },
      flash: col => rd.fx('ring', { x: rd.toXY(R.findKing(board, side))[0], y: rd.toXY(R.findKing(board, side))[1], color: col, life: 1, r: rd.cell() * 2 }),
      rallyMoves: () => {
        const f = side === 'cho' ? -9 : 9, out = [], b = board.slice();
        ctx.cells(side, p => p.t === 'P').forEach(i => {
          const t = i + f;
          if (t < 0 || t >= 90 || b[t]) return;
          const save = b[t]; b[t] = b[i]; b[i] = null;
          if (R.inCheck(b, side)) { b[i] = b[t]; b[t] = save; return; }
          out.push([i, t]);
        });
        return out;
      },
      palaceGuards: () => ctx.cells(side, (p, i) => p.t !== 'K' && R.PALACE.has(i) && ((side === 'cho') === (i >= 45))),
    };
    return ctx;
  }
  function skillTargets(side, def) {
    const ctx = makeCtx(side);
    if (def.target === 'empty') return board90().filter(i => !st.board[i] && (!def.filter || def.filter(ctx, i)));
    const who = def.target === 'enemy' ? MJ.other(side) : side;  // own / own2 / ownEmpty 첫 단계 = 내 기물
    return ctx.cells(who, (p, i) => !def.filter || def.filter(ctx, i));
  }
  /* 사용 가능 여부: true 또는 이유 */
  function canUseSkill(side, id) {
    if (!st || st.over) return '대국 중이 아니에요';
    if (st.puzzle) return '묘수풀이에서는 스킬을 쓸 수 없어요';
    const def = MJ.Registry.get('skill', id);
    if (!def) return '없는 스킬';
    const S = st.skills[side];
    if (!S.eq.includes(id)) return '장착하지 않은 스킬';
    if (S.used.includes(id)) return '이미 사용했어요';
    if (SK().mode === 'slot') { const k = S.eq.indexOf(id); if (st.ply < SK().milestones[k]) return `${SK().milestones[k]}수부터 사용 가능`; }
    else if (charges(side) <= 0) { const n = nextMilestone(); return n ? `${n}수에 충전돼요` : '충전이 없어요'; }
    if (st.skillPly === st.ply) return '한 차례에 스킬은 1번만';
    if (st.turn !== side) return '내 차례에만 사용';
    if (rd.busy()) return '연출 중';
    if (def.canUse) { const r = def.canUse(makeCtx(side)); if (r !== true) return r; }
    if (['own', 'enemy', 'own2', 'ownEmpty', 'empty'].includes(def.target) && !skillTargets(side, def).length) return '대상이 없어요';
    return true;
  }
  function useSkill(side, id, args, o) {
    o = o || {};
    const def = MJ.Registry.get('skill', id);
    if (!def) return false;
    const entry = { skill: id, side, args: args || {}, effects: [], prevLast: rd.state.lastMove, prevCheck: rd.state.checkIdx };
    const ctx = makeCtx(side, entry);
    if (def.valid && !def.valid(ctx, entry.args)) { if (!o.silent) MJ.UI.toast('그렇게 쓰면 내 궁이 위험해져요'); return false; }
    entry.data = def.apply(ctx, entry.args);
    st.history.push(entry);
    st.skills[side].used.push(id);
    st.skillPly = st.ply;
    refreshFx();
    rd.state.checkIdx = R.inCheck(st.board, st.turn) ? R.findKing(st.board, st.turn)
      : (R.inCheck(st.board, MJ.other(side)) ? R.findKing(st.board, MJ.other(side)) : -1);
    if (st.mode === 'online' && !o.remote) MJ.Net.send({ t: 'skill', id, a: entry.args, ply: st.ply });
    if (!o.silent) {
      const tt = MJ.SkillFX && MJ.SkillFX.title(lo(), side, id);   // v4.42 스킨별 스킬 이름
      MJ.UI.banner(`${def.icon} ${tt || def.name}`, `${sideName(side)} ${tt ? def.name + ' ' : ''}스킬 발동!`, def.color || MJ.CONFIG.sides[side].color);
      MJ.Audio.sfx('skill', side, king(side).voice);
      rd.shake(6); buzz([30, 30, 60]);
      if (MJ.SkillFX) { try { MJ.SkillFX.cast(rd, entry, lo(), st); } catch (e) { console.warn('skillfx', e); } }   // v4.42 스킨별 스킬 연출
    }
    hud(); saveResume();
    if (!o.silent) rateNow();
    return true;
  }
  function undoSkillEntry(h) {
    const def = MJ.Registry.get('skill', h.skill);
    if (def && def.undo) def.undo(makeCtx(h.side), h.data, h.args);
    st.effects = st.effects.filter(e => !h.effects.includes(e));
    const u = st.skills[h.side].used; const k = u.lastIndexOf(h.skill); if (k >= 0) u.splice(k, 1);
    st.skillPly = -1;
  }

  /* 스킬 버튼 → 대상 선택 */
  function pressSkill(id) {
    if (!st) return;
    const side = st.mode === 'local' ? st.turn : st.mySide;
    if (st.targeting && st.targeting.id === id) { cancelTargeting(); return; }
    if (!controllable()) { MJ.UI.toast('지금은 사용할 수 없어요'); return; }
    const ok = canUseSkill(side, id);
    if (ok !== true) { MJ.UI.toast(ok); MJ.Audio.sfx('invalid'); return; }
    const def = MJ.Registry.get('skill', id);
    clearSel();
    if (def.target === 'none') {
      MJ.UI.confirm(`${def.icon} ${def.name}`, def.desc + '\n\n지금 사용할까요?', () => useSkill(side, id, {}));
      return;
    }
    if (def.target === 'captured') {
      const list = makeCtx(side).captured();
      MJ.UI.modal({
        title: `${def.icon} ${def.name}`, text: '되살릴 기물을 고르세요',
        buttons: list.map(c => ({ label: `${MJ.pieceName(c.piece.s, c.piece.t)} (+${MJ.CONFIG.pieceValues[c.piece.t]})`, cls: 'primary', fn: () => useSkill(side, id, { pieceId: c.piece.id }) }))
          .concat([{ label: '취소' }]),
      });
      return;
    }
    st.targeting = { id, side, picks: [] };
    rd.state.skillTargets = skillTargets(side, def);
    rd.state.skillColor = def.color;
    MJ.UI.toast(def.target === 'empty' ? '빛나는 빈 칸을 누르세요' : def.target === 'enemy' ? '대상 상대 기물을 누르세요' : def.target === 'own2' ? '자리를 바꿀 내 기물 2개를 누르세요'
      : def.target === 'ownEmpty' ? '이동시킬 내 기물을 누르세요' : '대상 내 기물을 누르세요', 2500);
    hud();
  }
  const board90 = () => Array.from({ length: 90 }, (_, k) => k);
  function cancelTargeting() { st.targeting = null; rd.state.skillTargets = null; hud(); }
  function tapTargeting(i) {
    const T = st.targeting, def = MJ.Registry.get('skill', T.id);
    if (!rd.state.skillTargets.includes(i)) { cancelTargeting(); MJ.UI.toast('스킬 사용을 취소했어요'); return; }
    if (def.target === 'ownEmpty') {
      if (!T.picks.length) {
        T.picks.push(i);
        const ctx = makeCtx(T.side);
        rd.state.skillTargets = board90().filter(j => def.filter2(ctx, j, i));
        rd.state.selected = i;
        if (!rd.state.skillTargets.length) { cancelTargeting(); MJ.UI.toast('옮길 수 있는 빈 칸이 없어요'); }
        else MJ.UI.toast('옮길 빈 칸을 누르세요', 2000);
        return;
      }
      const args = { a: T.picks[0], b: i };
      cancelTargeting(); rd.state.selected = -1;
      useSkill(T.side, T.id, args);
      return;
    }
    if (def.target === 'own2') {
      if (T.picks.includes(i)) return;
      T.picks.push(i);
      rd.state.skillTargets = rd.state.skillTargets.filter(x => x !== i);
      rd.state.selected = i;
      if (T.picks.length < 2) return;
      const args = { a: T.picks[0], b: T.picks[1] };
      cancelTargeting(); rd.state.selected = -1;
      useSkill(T.side, T.id, args);
      return;
    }
    cancelTargeting();
    useSkill(T.side, T.id, { idx: i });
  }

  /* AI 스킬 사용 */
  function aiSkill() {
    const side = st.aiSide;
    for (const id of st.skills[side].eq) {
      if (canUseSkill(side, id) !== true) continue;
      const def = MJ.Registry.get('skill', id);
      if (!def.ai) continue;
      const args = def.ai(makeCtx(side));
      if (args && useSkill(side, id, args)) return true;
    }
    return false;
  }

  function controllable() {
    if (st && st.puzzle && st.puzzle.demo) return false;
    if (!st || st.over || st.thinking || rd.busy() || st.waitingUndo) return false;
    return isMyTurn();
  }

  /* ---------- 입력 ---------- */
  function onTap(i) {
    if (st && st.coop && !st.over && i >= 0 && st.turn === st.mySide && !coopMine()) { sendPing(i); return; }   // 한 팀: 친구 차례에 칸을 누르면 '여기!' 표시를 보냄
    if (!controllable()) return;
    if (st.targeting) { tapTargeting(i); return; }
    if (i < 0) return;
    const S = rd.state, p = st.board[i];
    const mv = (S._legal || []).find(m => m.to === i);
    if (S.selected >= 0 && mv) { doMove(mv); return; }
    if (p && p.s === st.turn) {
      if (S.selected === i) { clearSel(); return; }
      S.selected = i;
      const all = R.legalFrom(st.board, st.turn, i), ban = repeatBan().filter(m => m.from === i).map(m => m.to), legal = ban.length ? all.filter(m => !ban.includes(m.to)) : all;
      S.banned = ban;
      S.targets = settings().hints && !(st.rule && st.rule.noHints) ? legal : [];
      S._legal = legal;
      MJ.Audio.spot(panOf(i)); MJ.Audio.sfx('select', p.s);
      if (p.t === 'K' && Math.random() < 0.5) say(p.s, 'select');
      if (!legal.length && !ban.length) MJ.UI.toast('이 기물은 지금 움직일 수 없어요');
      return;
    }
    if (S.selected >= 0 && (S.banned || []).includes(i)) { MJ.Audio.sfx('invalid'); buzz(40); MJ.UI.toast('🔁 같은 판이 세 번째라 이 수는 둘 수 없어요', 2400); return; }
    if (S.selected >= 0) MJ.Audio.sfx('invalid');
    clearSel();
  }
  /* v4.53 판 위 자리 → 소리 좌우 위치 */
  function panOf(i) { try { const a = rd.toXY(0)[0], b = rd.toXY(8)[0], x = rd.toXY(i)[0], w = Math.abs(b - a) || 1; return ((x - Math.min(a, b)) / w * 2 - 1) * 0.6; } catch (e) { return 0; } }
  function clearSel() { rd.state.selected = -1; rd.state.targets = []; rd.state.banned = []; rd.state._legal = null; }

  /* ---------- 수 두기 ---------- */
  function doMove(m, remote) {
    const piece = st.board[m.from];
    const side = st.turn, voice = king(side).voice, me0 = st;
    if (MJ.Hunsu) MJ.Hunsu.stop();
    const skinId = piece.t === 'K' ? null : ((lo().skins[side] || {})[piece.t] || null);
    MJ.Audio.spot(panOf(m.from));
    if (rd.spriteOf(piece)) MJ.Audio.sfx('transform', side, null, skinId, piece.t);
    if (st.mode === 'online' && !remote) MJ.Net.send({ t: 'move', f: m.from, to: m.to, ply: st.ply });
    st.history.push({ m, side, t: piece.t, pid: piece.id, prevLast: rd.state.lastMove, prevCheck: rd.state.checkIdx });
    R.make(st.board, m);
    clearSel();
    rd.state.lastMove = m;
    rd.state.checkIdx = -1;
    stopTimer();
    if (m.cap) flying.add(m.cap.id);
    if (MJ.Mood && !m.cap) MJ.Mood.quiet(side);
    if (MJ.EdgeFX && !m.cap) MJ.EdgeFX.quiet(side);
    // v4.11: 잡으면서 장군이면 필살 연출 (가장 화려한 단계)
    let givesCheck = false, tauntCheck = false;
    { const kI = st.board.findIndex(q => q && q.t === 'K' && q.s !== side), chk = kI >= 0 && R.genMoves(st.board, side).some(x => x.to === kI); if (m.cap) givesCheck = chk; else tauntCheck = chk; }   // v4.48.1 잡지 않고 장군 → 도발 동작
    if (MJ.Mood && m.cap) MJ.Mood.capture({ ply: st.ply + 1, side, piece, cap: m.cap, check: givesCheck });
    rd.animateMove(m, piece, {
      check: givesCheck, taunt: tauntCheck,
      depart: () => {   // v4.43 변신을 마치고 실제로 달려 나갈 때 궤적·발자국이 시작됨 (전에는 변신 중에 먼저 나왔음)
        if (MJ.Zodiac) MJ.Zodiac.move(rd, m, piece, side, lo());
        if (MJ.SkinFX) MJ.SkinFX.move(rd, m, piece, side, lo());
        if (MJ.ThemeFX) MJ.ThemeFX.move(rd, m, piece, side, lo());
        if (MJ.UnitFX) MJ.UnitFX.depart(rd, m, piece, side, lo());
      },
      vanish: () => flyCapture(m.cap, m.to),
      impact: () => {
        MJ.Audio.spot(panOf(m.to));   // v4.53 소리가 그 자리에서 남
        if (MJ.GFX3) MJ.GFX3.capture(rd, m, piece, side, lo(), givesCheck);
        if (MJ.UnitFX) MJ.UnitFX.capture(rd, m, piece, side, lo(), givesCheck);
        if (MJ.EdgeFX) MJ.EdgeFX.capture(rd, m, piece, side, lo(), givesCheck);   // v4.70 테두리 물결·조각·도장·불길
        rd.fxAt('slash', m.to, { color: MJ.CONFIG.sides[side].light });
        rd.fxAt('sparks', m.to, { color: MJ.CONFIG.sides[side].color });
        rd.fxAt('text', m.to, { text: `${MJ.pieceName(m.cap.s, m.cap.t)} 격파!`, color: '#fff36b', size: rd.cell() * 0.42 });
        rd.shake(m.cap.t === 'R' ? 12 : 6);
        if (MJ.Zodiac) MJ.Zodiac.capture(rd, m, piece, side, lo());
        if (MJ.SkinFX) MJ.SkinFX.capture(rd, m, piece, side, lo());
        if (MJ.ThemeFX) MJ.ThemeFX.capture(rd, m, piece, side, lo());   // v4.38 스킨별 잡기 연출   // v4.37 심판의 빛·선물 상자   // v4.36 띠 별자리 + 띠 상성 대사
        buzz(m.cap.t === 'R' ? 70 : 40);
        MJ.Audio.sfx('capture', side, voice, skinId, piece.t);
        if (MJ.Mood) MJ.Mood.hit(givesCheck && m.cap.t !== 'P' ? 3 : MJ.Mood.tierOf(m.cap.t));   // v4.26 타격음 3단계
        if ('RCH'.includes(m.cap.t)) say(side, 'capture');
        MJ.Mascot.react(side === rd.state.view ? 'cheer' : 'shock');
      },
      arrive: () => {
        MJ.Audio.spot(panOf(m.to));
        if (MJ.GFX3) MJ.GFX3.place(rd, m.to, piece, rd.cell());
        if (MJ.GFX4) MJ.GFX4.glint(rd, ...rd.cellXY(m.to), (MJ.CONFIG.sides[piece.s] || {}).aura || '#ffe0a0', rd.cell());
        rd.fxAt('ring', m.to, { color: 'rgba(255,255,255,0.7)', life: 0.4 });
        MJ.Audio.sfx('move', side, voice, skinId, piece.t);
        if (MJ.UnitFX) MJ.UnitFX.land(rd, m, piece, side, lo());
        if (MJ.ThemeFX && MJ.ThemeFX.land) MJ.ThemeFX.land(rd, m, piece, side, lo());   // v4.41 스킨별 도착 연출
      },
      done: () => { if (st === me0) afterMove(side); },   // v4.81 움직이는 도중에 새 판을 시작하면 지난 판의 수가 새 판 차례를 넘겨 버리던 것
    });
    hud();
  }

  /* 상대 왕을 노리는 기물들 */
  function attackers(board, side, kIdx) {
    if (kIdx < 0) return [];
    return [...new Set(R.genMoves(board, side, []).filter(m => m.to === kIdx).map(m => m.from))];
  }

  function afterMove(mover) {
    if (!st || st.over) return;
    if (st.puzzle && mover === st.mySide && puzzleJudge()) return;
    if (advanceTurn(mover)) {
      MJ.UI.banner('⚡ 한 번 더!', `${sideName(mover)} 연속 행동`, '#ffe14d');
      rd.state.checkIdx = -1;
      return startTurn();
    }
    const defender = st.turn;
    const checked = R.inCheck(st.board, defender);
    rd.state.checkIdx = checked ? R.findKing(st.board, defender) : -1;
    const legal = R.legalMoves(st.board, defender);

    if (checked && !legal.length) return end(mover, '왕이 빠져나갈 곳이 없습니다', 'mate');
    { const lh = st.history[st.history.length - 1]; if (MJ.EdgeFX) { if (checked) MJ.EdgeFX.check(); else if (lh && lh.prevCheck >= 0) MJ.EdgeFX.relief(); } }   // v4.70
    if (checked) {
      const k = king(mover), kIdx = R.findKing(st.board, defender), cry = MJ.quote(k, 'check');
      MJ.UI.banner('장군!', `${k.name}: "${cry}"`, MJ.CONFIG.sides[mover].color, 'check');
      MJ.Audio.sfx('check', mover, k.voice);
      if (MJ.Zodiac) MJ.Zodiac.check(rd, mover, lo());
      if (MJ.SkinFX) MJ.SkinFX.check(rd, mover, lo());
      if (MJ.UnitFX) { const lh = st.history[st.history.length - 1]; MJ.UnitFX.check(rd, mover, (lh && lh.t) || 'R', st.board.findIndex(q => q && q.t === 'K' && q.s !== mover), lo()); }
      if (MJ.ThemeFX) MJ.ThemeFX.check(rd, mover, lo());   // v4.38 스킨별 장군 연출   // v4.37 성검 강림·장군 종소리   // v4.36 호랑이 별자리 포효
      if (MJ.Mood) { MJ.Mood.check(mover); if (st.mode === 'local' || defender === st.mySide) rd.slowmo && rd.slowmo(0.4, 0.5); }
      MJ.Spectacle.check(rd, { side: mover, king: kIdx, from: attackers(st.board, mover, kIdx),
        mine: st.mode !== 'local' && defender === st.mySide });
      MJ.Show.cutin({ side: mover, king: k, text: '장군!', quote: cry, fromTop: mover !== rd.state.view });
      MJ.Mascot.react(mover === rd.state.view ? 'hype' : 'scared');
      setTimeout(() => say(defender, 'checked'), 1200);
    }
    repeatNote();   // v4.82
    if (st.ply >= MJ.CONFIG.moveLimit) return endByScore();
    if (!legal.length) {
      MJ.UI.toast(`${MJ.josa(sideName(defender), '은', '는')} 둘 수 있는 수가 없어 한수쉼`);
      if (st.mode !== 'online' || localTurn()) return passTurn(true);
    }
    startTurn();
  }

  /* ---------- v4.30 묘수풀이 ---------- */
  const puzzleLeft = () => st.puzzle.n - st.history.filter(h => h.side === st.mySide && !h.pass && !h.skill).length;
  function puzzleLabels() {
    const on = !!(st && st.puzzle);
    const set = (act, a, b) => { const e = document.querySelector(`#sideSlot [data-act="${act}"] small`); if (e) e.textContent = on ? a : b; };
    set('pass', '힌트', '한수쉼'); set('resign', '정답 보기', '기권');
    const sk = document.querySelector('#sideSlot .sp-skills'); if (sk) sk.style.display = on ? 'none' : '';
    const ev = document.getElementById('evalBar'); if (ev) ev.style.visibility = on ? 'hidden' : '';   // 묘수풀이엔 승률 막대가 의미 없음
  }
  function flashHint(m) { rd.state.selected = m.from; rd.state.targets = [m]; rd.state._legal = [m]; }
  function puzzleHint() {
    if (!isMyTurn() || rd.busy()) return;
    const m = MJ.Puzzle.hint(st.board, puzzleLeft()); if (!m) return;
    st.puzzle.hinted = true;
    flashHint(m); MJ.Audio.sfx('select', 'cho');
    MJ.UI.toast(`💡 빛나는 ${MJ.josa(MJ.pieceName('cho', st.board[m.from].t), '을', '를')} 표시된 칸으로 옮겨 보세요!`, 2600);
  }
  /* 내가 둔 뒤 판정: 외통이면 그대로 진행(end), 정답 수순 밖이면 되돌림 */
  function puzzleJudge() {
    const han = st.mySide === 'cho' ? 'han' : 'cho';
    if (R.inCheck(st.board, han) && !R.legalMoves(st.board, han).length) return false;
    const left = puzzleLeft();
    if (left > 0 && MJ.Puzzle.stillWins(st.board, left)) {
      if (!R.inCheck(st.board, han)) MJ.UI.toast('👍 좋은 수! (장군은 아니지만 외통으로 이어져요)', 2200);
      return false;
    }
    // 오답
    MJ.Audio.sfx('invalid'); buzz(60); st.puzzle.wrong++;
    MJ.UI.banner('오답!', left > 0 ? '이 수로는 외통을 만들 수 없어요' : `${st.puzzle.n}수 안에 외통이 안 됐어요`, '#ff5a5a');
    rd.state.checkIdx = -1; st.ply++; st.turn = han;   // 되돌리기 전까지 아무도 못 두게
    const me = st;
    setTimeout(() => { if (st !== me || st.over) return; popPly(1); }, 1300);
    return true;
  }
  function puzzleEnd(winner, mate) {
    st.over = true; st.winner = winner; rd.state.over = true;
    stopTimer(); clearSel(); hud(); keepAwake(false);
    const pz = MJ.Puzzle.byId(st.puzzle.id), idx = MJ.PUZZLES.indexOf(pz) + 1, demo = st.puzzle.demo, ok = winner === st.mySide && mate;
    let resT = '';
    if (ok && !demo) {
      const r = { w: st.puzzle.wrong, h: st.puzzle.hinted ? 1 : 0, t: Math.round((Date.now() - st.puzzle.t0) / 1000) }, out = MJ.Puzzle.record(pz.id, r);
      resT = `이번 기록: ${MJ.Puzzle.fmt(r)}${out.better ? ' (최고 기록!)' : `\n내 최고: ${MJ.Puzzle.fmt(out.best)}`}`;
      const vs = MJ.Puzzle.versus(pz.id); if (vs) resT += '\n' + vs;
      MJ.Puzzle.menuText();
    }
    if (MJ.Mood) MJ.Mood.end(ok);
    if (ok && MJ.GFX) MJ.GFX.endFx(rd, true);
    const loserKing = R.findKing(st.board, MJ.other(winner));
    MJ.Spectacle.end(rd, { win: ok, mate, winner, loserKing, from: attackers(st.board, winner, loserKing) });
    const me = st;
    setTimeout(() => { if (st !== me) return; MJ.UI.banner(ok ? (demo ? '정답 수순' : '정답!') : '실패', ok ? `${st.puzzle.n}수 외통` : '', '#ffd34d', 'mate'); }, 300);
    setTimeout(() => {
      if (st !== me) return;
      const nx = MJ.Puzzle.next(pz.id), btns = [];
      if (nx) btns.push({ label: `▶ 다음 문제 (${idx + 1})`, cls: 'primary', fn: () => MJ.Puzzle.start(nx.id) });
      btns.push({ label: demo ? '🔄 직접 풀어 보기' : '🔄 다시 풀기', cls: nx ? '' : 'primary', fn: () => MJ.Puzzle.start(pz.id) });
      btns.push({ label: '🧩 문제 목록', fn: () => { MJ.UI.show('menu'); MJ.PuzzleUI.open(); } });
      btns.push({ label: '🏠 로비로', fn: () => MJ.UI.show('menu') });
      MJ.UI.modal({ cls: ok ? 'result win' : 'result lose', title: demo ? `🧩 문제 ${idx} 정답 수순` : ok ? `🧩 문제 ${idx} 정답!` : `문제 ${idx} 실패`,
        text: demo ? '이렇게 두면 외통이에요. 이제 직접 풀어 볼까요?' : ok ? (st.puzzle.hinted ? '힌트를 보고 풀었어요 💡' : `훌륭해요! ${st.puzzle.n}수 외통을 찾았어요`) + (resT ? '\n\n' + resT : '') : '다시 도전해 보세요',
        buttons: btns });
    }, 2400);
  }

  /* v4.26 시간대 · 위기 연출 · 상황별 음악 */
  function moodUpdate() {
    rd.state.dayT = Math.min(1, st.ply / 140);
    if (!MJ.Mood) return;
    const viewer = st.mode === 'local' ? null : st.mySide, checked = rd.state.checkIdx >= 0;
    const cnt = s => st.board.reduce((n, p) => n + (p && p.s === s && p.t !== 'K' ? 1 : 0), 0);
    let lv = 0, mus = 'normal';
    if (checked) {
      const near = R.legalMoves(st.board, st.turn).length <= 2, mine = viewer == null || st.turn === viewer;
      lv = mine ? (near ? 2 : 1) : 0; mus = near ? 'climax' : 'tension';
    }
    if (viewer ? cnt(viewer) <= 3 : (cnt('cho') <= 3 || cnt('han') <= 3)) { lv = Math.max(lv, 1); if (mus === 'normal') mus = 'tension'; }
    MJ.Mood.crisis(lv); MJ.Mood.music(mus);
  }
  function startTurn() {
    { const me = st; if (me && MJ.Dual.turn(me, rd, () => { if (st === me && !me.over) startTurn(); })) { stopTimer(); hud(); return; } }   // v4.80 불리해진 진영의 각성 장면 → 끝나면 다시 여기로
    if (MJ.Hunsu) MJ.Hunsu.turn(st);   // v4.62 다음 수로 넘어가면 훈수 그림을 지움
    hud();
    stopTimer();
    if (!st || st.over) return;
    if (MJ.EdgeFX && st.ply > 0) MJ.EdgeFX.turn(st.turn, rd.state.view);
    if (st.rule && st.rule.within) {   // v4.59 탑: 정해진 수 안에 이겨야 하는 층
      const left = st.rule.within - st.ply;
      if (left <= 0) return end(st.aiSide, `${st.rule.within}수 안에 이기지 못했어요`);
      if (left === 20 || left === 10) MJ.UI.toast(`⏳ ${left}수 안에 끝내야 해요!`, 2600);
    }
    saveResume();
    moodUpdate();
    if (!(aiTurn() && !st.coop) || st.ply === 0) rateNow();
    if (st.mode === 'online' && isMyTurn() && st.ply > 0) buzz(18);
    st.timeLeft = st.setup.time; st.overtime = 0; timeAlarm(false);
    // 시간은 사람 차례마다 셈 (멀티: 상대 차례도 화면 표시용으로 셈 — 시간이 다 돼도 차례를 넘기지 않음)
    const human = !aiTurn();
    if (st.setup.time > 0 && human) {
      let lastSec = Math.ceil(st.timeLeft);
      timerId = setInterval(() => {
        if (rd.busy() || st.waitingUndo || st.over || (MJ.Hunsu && MJ.Hunsu.active())) return;
        if (st.timeLeft > 0) {
          st.timeLeft = Math.max(0, st.timeLeft - 0.25);
          const sec = Math.ceil(st.timeLeft);
          if (sec !== lastSec) { lastSec = sec; if (sec <= 5 && sec > 0 && isMyTurn()) { try { MJ.Audio.sfx('select'); } catch (e) {} } }
          if (st.timeLeft <= 0) timeout();
        } else st.overtime += 0.25;
        hudTimer();
        // v4.50 시간이 얼마 안 남으면 그 진영 기물들이 식은땀 (시간이 지나도 수를 대신 두지 않고 경고만)
        rd.state.nervous = st.overtime > 0 || st.timeLeft <= Math.max(5, st.setup.time * 0.3) ? st.turn : null;
        if (st.overtime > 0 && isMyTurn() && Math.abs(st.overtime % 3) < 0.01) alarmPing();
        if (st.overtime > 14 && Math.abs(st.overtime % 15) < 0.01) overtimeNag();
      }, 250);
    }
    turnPop();
    if (st.puzzle && st.puzzle.demo && st.turn === st.mySide) {   // 정답 보기: 내 쪽도 자동으로 둠
      const me = st;
      setTimeout(() => { if (st !== me || st.over) return; const m = MJ.Puzzle.hint(st.board, puzzleLeft()); if (m) { flashHint(m); setTimeout(() => { if (st === me && !st.over) doMove(R.legalFrom(st.board, 'cho', m.from).find(x => x.to === m.to) || m); }, 700); } }, 600);
    }
    if (aiTurn() && (st.mode === 'ai' || (st.coop && st.coop.me === 0))) aiMove();
    if (st.mode === 'online') setTimeout(pumpInbox, 0);
  }
  function stopTimer() { clearInterval(timerId); timerId = null; timeAlarm(false); if (rd) rd.state.nervous = null; }
  const aiTurn = () => !!(st && st.aiSide && st.turn === st.aiSide);
  /* v4.59 한 팀: 우리 팀이 둔 수(한수쉼 포함)를 세어 번갈아 둠. 0 = 방장, 1 = 친구 */
  const coopWho = () => st.history.filter(h => h.side === st.mySide && (h.m || h.pass)).length % 2;
  const coopMine = () => st.turn === st.mySide && coopWho() === st.coop.me;
  const isMyTurn = () => st && !st.over && (st.mode === 'local' || (st.coop ? coopMine() : st.turn === st.mySide));
  /* 이 기기에서 수를 정하는 차례인가 (한 팀: AI 수는 방장이 계산해 친구에게 보냄) */
  const localTurn = () => (st.coop && aiTurn() ? st.coop.me === 0 : isMyTurn());
  const otherName = () => (!st.coop ? '상대' : aiTurn() ? 'AI' : st.coop.friend || '친구');
  let pingAt = 0;
  function sendPing(i) { if (Date.now() - pingAt < 500) return; pingAt = Date.now(); showPing(i, true); MJ.Net.send({ t: 'ping-at', i }); }
  function showPing(i, mine) {
    if (!(i >= 0 && i < 90)) return;
    rd.fxAt('ring', i, { color: '#ffe14d', life: 1 }); setTimeout(() => rd.fxAt('ring', i, { color: '#ffe14d', life: 1 }), 260);
    rd.fxAt('text', i, { text: mine ? '👉 보냄' : '👉 여기!', color: '#ffe14d', size: rd.cell() * 0.42 });
    MJ.Audio.sfx('select'); if (!mine) buzz(20);
  }

  /* ---------- v4.59 형세: 수마다 몇 수 앞까지 읽은 점수를 남김 (초 쪽 기준) → 전황 게이지·형세 그래프 ---------- */
  function noteEval(ply, choScore) { if (!st) return; st.evals[ply] = choScore; renderEval(); if (MJ.SidePanel && MJ.SidePanel.info) MJ.SidePanel.info(); }
  function rateNow() {
    if (!st || st.over || st.puzzle) return;
    const me = st, ply = st.ply, t = st.turn, n = st.history.length, last = st.history[n - 1];
    if (MJ.AI.info().off) { noteEval(ply, MJ.AI.evaluate(st.board, 'cho')); return; }
    MJ.AI.rate(st.board, t).then(v => { if (st === me && st.history.length >= n && st.history[n - 1] === last && !st.over) noteEval(ply, t === 'cho' ? v : -v); });
  }
  const winP = s => 1 / (1 + Math.exp(-s / 6.5));
  /* 지나온 판들 (되풀이 피하기용). 스킬로 판이 바뀐 곳까지만 거슬러 올라감 */
  function pastKeys() {
    const b = st.board.slice(), out = [MJ.AI.key(b, st.turn)];
    for (let k = st.history.length - 1; k >= 0; k--) { const h = st.history[k]; if (h.skill) break; if (h.m) R.unmake(b, h.m); out.push(MJ.AI.key(b, h.side)); }
    return out;
  }

  /* v4.82 같은 수 반복 막기: 두고 나면 같은 판(같은 차례)이 세 번째가 되는 수는 못 둠. 둘 수 있는 수가 그것뿐이면 허용.
     내가(또는 AI 가) 둘 때만 막고, 멀티로 받은 수는 그대로 받음 → 친구가 예전 버전이어도 판이 어긋나지 않음 */
  let banMemo = null;
  function repeatBan() {
    if (!st || st.puzzle || st.over) return []; const last = st.history[st.history.length - 1];
    if (banMemo && banMemo.st === st && banMemo.n === st.history.length && banMemo.last === last) return banMemo.L;
    const cnt = new Map(); pastKeys().forEach(k => cnt.set(k, (cnt.get(k) || 0) + 1)); let L = [];
    if ([...cnt.values()].some(n => n >= 2)) {
      const all = R.legalMoves(st.board, st.turn), foe = MJ.other(st.turn);
      L = all.filter(m => { if (m.cap) return false; const b = st.board.slice(); R.make(b, m); return (cnt.get(MJ.AI.key(b, foe)) || 0) >= 2; }); if (L.length === all.length) L = [];
    }
    banMemo = { st, n: st.history.length, last, L }; return L;
  }
  /* 같은 판이 두 번째 나오면 미리 알려 줌 */
  function repeatNote() {
    if (st.puzzle) return; const K = pastKeys(); if (K.filter(k => k === K[0]).length === 2) MJ.UI.toast('🔁 같은 판이 두 번째예요 — 세 번째는 둘 수 없어요', 2600);
  }

  /* 시간 초과: 차례를 넘기지 않고 강한 경고만 (수를 둘 때까지 계속) */
  function timeout() {
    st.overtime = 0.001;
    timeAlarm(true);
    if (isMyTurn()) {
      MJ.UI.banner('⏰ 시간 초과!', '어서 수를 두세요!', '#ff3b3b', 'mate');
      alarmPing();
    } else MJ.UI.toast(`⏰ ${st.mode === 'online' ? otherName() : sideName(st.turn)} 시간 초과 — 기다리는 중`, 2500);
    if (st.rule && st.rule.late && isMyTurn()) {   // v4.59 탑: 시간 초과가 쌓이면 패배
      st.late++;
      if (st.late >= st.rule.late) return end(st.aiSide, `시간 초과 ${st.late}번`);
      MJ.UI.toast(`⏰ 시간 초과 ${st.late}번째 — ${st.rule.late}번이면 져요!`, 3200);
    }
  }
  /* v4.50 시간을 넘긴 뒤 15초마다 다시 알림 (수는 대신 두지 않음) */
  function overtimeNag() {
    const sec = Math.round(st.overtime);
    if (isMyTurn()) MJ.UI.toast(`⏰ 시간이 ${sec}초 지났어요 — 어서 두세요!`, 2200);
    else MJ.UI.toast(`⏰ ${st.mode === 'online' ? otherName() : sideName(st.turn)} 시간 ${sec}초 초과`, 2000);
  }
  function alarmPing() {
    try { MJ.Audio.sfx('check'); } catch (e) {}
    buzz([120, 80, 120]);
  }
  function timeAlarm(on) {
    const scr = $('#scr-game'); if (!scr) return;
    let el = scr.querySelector('.time-alarm');
    if (!on) { if (el) el.remove(); scr.classList.remove('overtime'); return; }
    const mine = isMyTurn();
    if (!el) { el = document.createElement('div'); el.className = 'time-alarm'; scr.appendChild(el); }
    el.classList.toggle('opp', !mine);
    el.innerHTML = '';   // v4.22: 판 위를 덮던 경고 문구는 빼고, 시간 칸(+N초)과 화면 테두리로만 알림 (맨 위·아래 줄이 가려지지 않게)
    scr.classList.toggle('overtime', mine);
  }
  /* 차례가 바뀌면 '내 차례' / '상대 차례' 알림 */
  let lastTurnPop = '';
  function turnPop() {
    if (!st || st.over) return;
    const key = st.ply + st.turn; if (key === lastTurnPop) return; lastTurnPop = key;
    const scr = $('#scr-game'); if (!scr) return;
    scr.querySelectorAll('.turn-pop').forEach(e => e.remove());
    const mine = isMyTurn();
    if (st.mode === 'local') { scr.dataset.turn = 'mine'; }
    else scr.dataset.turn = mine ? 'mine' : 'opp';
    if (st.mode === 'local' && st.ply === 0) return;
    const el = document.createElement('div');
    el.className = 'turn-pop ' + (mine ? 'mine' : 'opp');
    el.style.setProperty('--sc', (MJ.CONFIG.sides[st.turn] || {}).aura || '#ffd34d');
    el.textContent = st.mode === 'local' ? `${MJ.CONFIG.sides[st.turn].name} 차례` : mine ? '▶ 내 차례!' : st.coop ? (aiTurn() ? '🤖 AI 차례' : `🤝 ${otherName()} 차례`) : '상대 차례';
    // v4.30 판 위쪽 바깥(위 이름표 쪽)에 띄워 기물을 가리지 않음
    const bw = scr.querySelector('.board-wrap');
    if (bw) { const a = bw.getBoundingClientRect(), b = scr.getBoundingClientRect(); el.style.top = Math.max(4, a.top - b.top) + 'px'; el.classList.add('top'); }
    scr.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  function aiName() {
    if (st.puzzle) return `🧩 ${st.puzzle.n}수 외통 문제`;
    const P = MJ.CONFIG.personas[st.persona];
    return `AI · ${MJ.CONFIG.difficulties[st.diff].name}` + (P && st.persona !== 'balanced' ? ` · ${P.name}` : '');
  }
  function aiMove() {
    st.thinking = true;
    hud();
    if (st.puzzle) {   // 묘수풀이: 한은 가장 오래 버티는 수로 응수
      const me = st;
      setTimeout(() => { if (st !== me || st.over) return; const m = MJ.Puzzle.reply(st.board, puzzleLeft()); st.thinking = false; if (!m) { passTurn(true); return; } doMove(R.legalFrom(st.board, 'han', m.from).find(x => x.to === m.to) || m); }, 550);
      return;
    }
    const me = st, alive = () => st === me && !st.over && st.turn === st.aiSide;
    setTimeout(() => {
      if (!alive()) return;
      const per = MJ.CONFIG.personas[st.persona] || MJ.CONFIG.personas.balanced;
      if (Math.random() < (st.rule && st.rule.skills ? 1 : per.skill * ((st.diff === 'easy' || st.diff === 'novice') ? 0.6 : 1))) {
        if (aiSkill()) { setTimeout(() => { st.thinking = false; if (alive()) aiMove(); }, 1100); return; }
      }
      // v4.59 화면과 따로 도는 일꾼이 생각함 → 그동안에도 배경·캐릭터가 계속 움직임
      const ply = st.ply;
      MJ.AI.ask(st.board, st.aiSide, st.diff, st.persona, { past: pastKeys(), D: st.rule && st.rule.D }).then(res => {
        if (!alive() || st.ply !== ply) return;
        const go = () => {
          if (!alive() || st.ply !== ply) return;
          if (rd.busy()) { setTimeout(go, 120); return; }
          st.thinking = false;
          noteEval(ply, st.aiSide === 'cho' ? res.score : -res.score);
          const m = res.m; if (!m) { passTurn(true); return; }
          const real = R.legalFrom(st.board, st.aiSide, m.from).find(x => x.to === m.to) || R.legalMoves(st.board, st.aiSide)[0];
          if (!real) { passTurn(true); return; }
          doMove(real);
        };
        go();
      });
    }, 260 + Math.random() * 240);
  }

  /* ---------- 한수쉼 / 무르기 / 기권 ---------- */
  function passTurn(auto, remote) {
    if (!auto && !remote && st && st.puzzle) { puzzleHint(); return; }
    if (!auto && !remote) {
      if (!controllable()) return;
      if (R.inCheck(st.board, st.turn)) { MJ.UI.toast('장군 상태에서는 한수쉼을 할 수 없어요'); MJ.Audio.sfx('invalid'); return; }
    }
    if (st.mode === 'online' && !remote) MJ.Net.send({ t: 'pass', ply: st.ply });
    clearSel();
    if (st.targeting) cancelTargeting();
    const ph = { pass: true, side: st.turn, prevLast: rd.state.lastMove, prevCheck: rd.state.checkIdx };
    if (st.extra[st.turn]) { st.extra[st.turn] = 0; ph.extraUsed = true; }
    st.history.push(ph);
    MJ.Audio.sfx('pass');
    if (!auto) MJ.UI.toast(`${sideName(st.turn)} 한수쉼`);
    st.turn = MJ.other(st.turn);
    st.ply++;
    refreshFx();
    startTurn();
  }

  function popPly(n) {
    for (let k = 0; k < n; k++) {
      const h = st.history.pop();
      if (!h) break;
      if (h.skill) undoSkillEntry(h);
      else {
        if (!h.pass) R.unmake(st.board, h.m);
        if (!h.pass && h.m.cap && MJ.GFX3) MJ.GFX3.rewind(rd, h.m.to);
        st.ply--;
        if (h.extraUsed) st.extra[h.side] = 1;
      }
      st.turn = h.side;
      rd.state.lastMove = h.prevLast; rd.state.checkIdx = h.prevCheck;
    }
    refreshFx(); st.evals.length = Math.min(st.evals.length, st.ply + 1);
    if (MJ.Mood) MJ.Mood.rewind(st.ply);
    if (st.targeting) cancelTargeting();
    clearSel();
    MJ.Audio.sfx('pass');
    MJ.UI.toast('↶ 한 수 물렀어요');
    MJ.Dual.sync(st, rd);
    startTurn();
  }

  let undoN = 0;
  function undoAsk() { const me = st, n = ++undoN; MJ.Net.send({ t: 'undo-req', ply: st.ply }); setTimeout(() => { if (st === me && n === undoN && st.waitingUndo) { st.waitingUndo = false; MJ.UI.toast('대답이 없어 그대로 진행해요'); } }, 40000); }
  function coopUndoN() { for (let k = st.history.length - 1, n = 1; k >= 0; k--, n++) if (st.history[k].side === st.mySide) return n; return 0; }
  function undo() {
    if (!st || st.over || st.thinking || rd.busy()) return;
    if (!st.history.length) { MJ.UI.toast('무를 수가 없어요'); return; }
    if (st.coop) {   // 한 팀: 우리 팀이 마지막에 둔 수까지 (AI 응수도 함께) 되돌림 — 친구가 허락해야 함
      const n = coopUndoN();
      if (!n) { MJ.UI.toast('무를 수가 없어요'); return; }
      if (aiTurn()) { MJ.UI.toast('AI가 둔 다음에 무를 수 있어요'); return; }
      if (st.waitingUndo) return;
      st.waitingUndo = true; undoAsk(); MJ.UI.toast(`${st.coop.friend}님에게 무르기를 물어봤어요…`, 3000);
      return;
    }
    if (st.mode === 'online') {
      const last = st.history[st.history.length - 1];
      if (last.side !== st.mySide) { MJ.UI.toast('방금 내가 둔 수만 무를 수 있어요'); return; }
      if (st.waitingUndo) return;
      st.waitingUndo = true;
      undoAsk();
      MJ.UI.toast('상대에게 무르기를 요청했어요…', 3000);
      return;
    }
    if (!st.undoOk && settings().undoConfirm !== false) {
      MJ.UI.confirm('무르기', '방금 둔 수를 무를까요?', () => { st.undoOk = true; undo(); st.undoOk = false; });
      return;
    }
    let n = 1;
    if (st.mode === 'ai') {
      n = 0;
      for (let k = st.history.length - 1; k >= 0; k--) { n++; if (st.history[k].side === st.mySide) break; }
      if (st.history[st.history.length - n].side !== st.mySide) { MJ.UI.toast('무를 수가 없어요'); return; }
    }
    popPly(n);
  }

  function resign() {
    if (!st || st.over) return;
    if (st.puzzle) {
      if (st.puzzle.demo) return;
      MJ.UI.confirm('정답 보기', '처음부터 정답 수순을 보여 줄까요?', () => MJ.Puzzle.start(st.puzzle.id, true));
      return;
    }
    const loser = st.mode === 'local' ? st.turn : st.mySide, me = st;
    MJ.UI.confirm('기권', `${MJ.josa(sideName(loser), '이', '가')} 기권할까요?`, () => {
      if (st !== me || st.over) return;   // v4.86 확인 창을 띄워 둔 사이 끝났거나 새 판이 시작됐으면 무시
      if (st.mode === 'online') { st.gaveUp = true; MJ.Net.send({ t: 'resign', gid: st.setup.gid }); }
      end(MJ.other(loser), st.coop ? '우리 팀 기권' : `${sideName(loser)} 기권`);
    });
  }

  /* ---------- 멀티: 상대 메시지 ---------- */
  /* 상대 수가 내 연출 도중에 도착하면 줄 세웠다가 처리 */
  let inbox = [];
  function pumpInbox() {
    while (inbox.length && st && !st.over && !rd.busy() && !localTurn()) {
      const msg = inbox.shift();
      if (msg.ply != null && msg.ply !== st.ply) { if (msg.ply < st.ply) continue; inbox = []; MJ.Lobby.desync(); return; }   // v4.85 이미 처리한 수는 넘기고, 건너뛴 수가 있으면 판을 맞춤
      if (msg.t === 'move') {
        const m = R.legalFrom(st.board, st.turn, msg.f).find(x => x.to === msg.to);
        if (m) doMove(m, true); else { inbox = []; MJ.Lobby.desync(); }
      } else if (msg.t === 'skill') {
        if (!useSkill(st.turn, msg.id, msg.a, { remote: true })) { inbox = []; MJ.Lobby.desync(); }
      } else passTurn(true, true);
    }
  }
  function remote(msg) {
    if (!st || st.mode !== 'online') return;
    if (/^hs-/.test(msg.t)) { if (MJ.Hunsu) MJ.Hunsu.msg(msg); return; }   // v4.62 훈수
    if (msg.t === 'skill') return;   // 멀티 대전은 스킬 없음
    if (msg.t === 'move' || msg.t === 'pass') { if (!st.over) { inbox.push(msg); pumpInbox(); } return; }
    switch (msg.t) {
      case 'ping-at': if (st.coop) showPing(msg.i); break;
      case 'resign': if (msg.gid && st.setup.gid && msg.gid !== st.setup.gid) break; if (!st.over && st.coop) end(st.aiSide, `${st.coop.friend} 기권`); else if (!st.over) end(st.mySide, `${st.nicks[MJ.other(st.mySide)]} 기권`); break;
      case 'undo-req': {
        if (st.over || (msg.ply != null && msg.ply < st.ply)) { MJ.Net.send({ t: 'undo-no' }); break; }   // 그사이 내가 이미 둠
        const me = st; let done = false; const ans = f => () => { if (done) return; done = true; clearTimeout(to); f(); };
        const no = ans(() => MJ.Net.send({ t: 'undo-no' })), to = setTimeout(() => { if (done) return; MJ.UI.closeIf('무르기 요청'); no(); }, 25000);   // v4.85 대답이 없으면 거절로 (상대가 끝없이 기다리던 것)
        MJ.UI.modal({
          title: '무르기 요청', text: st.coop ? `${st.coop.friend}님이 우리 팀의 마지막 수를 무르자고 해요.` : `${st.nicks[MJ.other(st.mySide)]}님이 한 수 무르기를 요청했어요.`,
          buttons: [
            { label: '허락', cls: 'primary', fn: ans(function go(k) { if (st === me && !st.over && (k | 0) < 40 && (rd.busy() || inbox.length)) { setTimeout(() => go((k | 0) + 1), 250); return; }   // v4.86 상대 수가 움직이는 중이면 끝난 뒤에 무름
              if (st !== me || st.over || (msg.ply != null && msg.ply !== st.ply) || (st.coop && aiTurn())) { MJ.Net.send({ t: 'undo-no' }); return; } MJ.Net.send({ t: 'undo-ok', ply: st.ply }); popPly(st.coop ? coopUndoN() : 1); }) },
            { label: '거절', fn: no },
          ],
        });
        break;
      }
      case 'emote': showEmote(st.coop ? st.mySide : MJ.other(st.mySide), msg.e); break;
      case 'undo-ok': st.waitingUndo = false; if (st.over) break; if (msg.ply != null && msg.ply !== st.ply) { MJ.Lobby.desync(); break; } popPly(st.coop ? coopUndoN() : 1); break;
      case 'undo-no': st.waitingUndo = false; MJ.UI.toast(st.coop ? '친구가 그대로 두자고 해요' : '상대가 무르기를 거절했어요'); break;
    }
  }

  /* ---------- 종료 ---------- */
  function endByScore() {
    const c = R.material(st.board, 'cho'), h = R.material(st.board, 'han');
    end(c > h ? 'cho' : 'han', `${MJ.CONFIG.moveLimit}수 도달 — 점수 판정 (초 ${c} : 한 ${h})`);
  }

  /* 도감 기록: 이번 판에 쓴 스킨·왕·판의 판수/승수 (2인 대전은 양쪽 모두) */
  function recordDex(winner) {
    const S = MJ.Store.get(), D = S.dex = S.dex || { skin: {}, king: {}, board: {} };
    ['skin', 'king', 'board'].forEach(k => { D[k] = D[k] || {}; });
    const add = (kind, id, won) => { if (!id) return; const r = D[kind][id] = D[kind][id] || { p: 0, w: 0 }; r.p++; if (won) r.w++; };
    const sides = st.mode === 'local' ? ['cho', 'han'] : [st.mySide];
    sides.forEach(side => {
      const won = winner === side, Lo = st.mode === 'online' ? MJ.Store.get().loadout : (st.loadout || MJ.Store.get().loadout);
      new Set(Object.values((Lo.skins || {})[side] || {}).map(MJ.Dual.base)).forEach(id => add('skin', id, won));
      add('king', MJ.Dual.base((Lo.kings || {})[side]), won);
    });
    add('board', (st.loadout || MJ.Store.get().loadout).board, st.mode === 'local' ? true : winner === st.mySide);
  }

  function end(winner, reason, kind) {
    const mate = kind === 'mate';
    if (st.over) return;
    if (st.puzzle) return puzzleEnd(winner, mate);
    st.over = true; st.winner = winner; rd.state.over = true;
    if (MJ.Hunsu) MJ.Hunsu.reset();
    stopTimer(); clearSel(); hud();
    saveResume();
    keepAwake(false);   // v4.41.1 주석에 묻혀 있던 것 복구 (대국이 끝나면 화면 꺼짐 방지 해제)
    const wk = king(winner), lk = king(MJ.other(winner));
    const iWon = st.mode === 'local' || winner === st.mySide;
    const S = MJ.Store.get();
    if (st.mode === 'ai') { S.stats.played++; iWon ? S.stats.win++ : S.stats.lose++; }
    if (st.setup.tower && MJ.Tower) MJ.Tower.result(st.setup.tower, iWon);   // v4.50 AI 도전 탑 기록
    if (st.coop) { const m = S.coopStats = S.coopStats || { played: 0, win: 0, lose: 0 }; m.played++; iWon ? m.win++ : m.lose++; }
    else if (st.mode === 'online') {
      const m = S.multiStats; m.played++; iWon ? m.win++ : m.lose++;
      const opp = st.nicks[MJ.other(st.mySide)];
      m.vs[opp] = m.vs[opp] || { win: 0, lose: 0 }; iWon ? m.vs[opp].win++ : m.vs[opp].lose++;
    }
    recordDex(winner);
    MJ.Store.save();
    const me = st;
    const loserKing = R.findKing(st.board, MJ.other(winner));
    // v4.42 외통이면 '마지막 한 수'(카메라 확대·슬로모션·필살기)를 먼저 보여 주고 승리 연출
    const show = () => {
    if (st !== me) return;
    if (MJ.Zodiac) MJ.Zodiac.finale(rd, winner, lo());
    if (MJ.SkinFX) MJ.SkinFX.finale(rd, winner, lo());
    if (MJ.ThemeFX) MJ.ThemeFX.finale(rd, winner, lo());   // v4.38 스킨별 피날레   // v4.37 피날레   // v4.36 별자리 해체 피날레
    if (MJ.Mood) MJ.Mood.end(iWon);
    if (MJ.GFX) MJ.GFX.endFx(rd, iWon);
    MJ.Spectacle.end(rd, { win: iWon, mate, winner, loserKing, from: mate || kind === 'check' ? attackers(st.board, winner, loserKing) : [] });
    if (mate) MJ.Show.cutin({ side: winner, king: wk, text: '외통!', mate: true, quote: MJ.quote(wk, 'win'), fromTop: winner !== rd.state.view });
    MJ.Mascot.react(winner === rd.state.view ? 'win' : 'lose');
    const cereOn = iWon && (MJ.Store.get().loadout.ceremony || 'stage') !== 'none';
    if (cereOn) setTimeout(() => {
      if (st !== me) return;
      MJ.Show.ceremony({ side: winner, king: wk, title: mate ? '외통승리!' : '승리!', quote: MJ.quote(wk, 'win') });
    }, mate ? 3000 : 1000);
    setTimeout(() => {
      if (st !== me) return;
      if (mate) {
        // 외통 승리 전용 연출
        MJ.UI.banner(st.mode === 'local' ? `${MJ.CONFIG.sides[winner].short} 외통승리!` : iWon ? '외통승리!' : '외통패배',
          `${sideName(winner)} · ${reason}`, MJ.CONFIG.sides[winner].aura || MJ.CONFIG.sides[winner].color, 'mate');
      } else {
        MJ.UI.banner(st.mode === 'local' ? `${MJ.CONFIG.sides[winner].name} 승리!` : iWon ? '승리!' : '패배…', reason, MJ.CONFIG.sides[winner].color, 'mate');
      }
      if (iWon) rd.fx('confetti', {});
      say(winner, 'win'); say(MJ.other(winner), 'lose');
    }, mate ? 350 : 250);
    setTimeout(() => {
      if (st !== me) return;
      MJ.Show.stopCeremony();
      const buttons = st.mode === 'online'
        ? [
          { label: '🔄 재대결 신청', cls: 'primary', fn: () => MJ.Lobby.requestRematch() },
          { label: '🏠 로비로', fn: () => MJ.Lobby.leaveToMenu() },
        ]
        : st.setup.tower && MJ.Tower ? MJ.Tower.endButtons(st.setup.tower, iWon, () => MJ.Tower.play(st.setup.tower))   // v4.50 탑: 다음 층·다시 도전
        : [
          { label: '🔄 다시하기', cls: 'primary', fn: () => start(st.setup) },
          { label: '🎨 꾸미고 다시', fn: () => { MJ.UI.show('menu'); MJ.UI.openCustom(); } },
          { label: '🏠 로비로', fn: () => MJ.UI.show('menu') },
        ];
      let node = MJ.UI.presetPicker(() => { if (st.mode === 'online') MJ.Lobby.resendHello(); });
      if (!node) node = document.createElement('div');
      { const G = evalGraph(true); if (G) node.appendChild(G); }   // v4.59 이번 판 형세 그래프
      node.appendChild(skinPickBtn());
      node.appendChild(randomBtn());
      if (st.mode === 'online') {
        buttons[0].keep = true;   // 신청해도 창을 닫지 않고 상대 상태를 계속 보여 줌
        node.insertBefore(rematchBox(), node.firstChild);
      }
      if (MJ.Mood) {   // v4.26 판 하이라이트 + 승리 퍼레이드
        const viewSide = st.mode === 'local' ? winner : st.mySide;
        const hl = MJ.Mood.highlight(winner, viewSide); if (hl) node.insertBefore(hl, node.firstChild);
        const pr = iWon ? MJ.Mood.parade(winner) : null; if (pr) node.insertBefore(pr, node.firstChild);
      }
      const title = st.coop ? (iWon ? '🤝 우리 팀 승리!' : 'AI에게 졌어요') : mate ? (st.mode === 'local' ? `🏆 ${sideName(winner)} 외통승리!` : iWon ? '🏆 외통승리!' : '외통패배')
          : st.mode === 'local' ? `${sideName(winner)} 승리` : iWon ? '🎉 승리!' : '패배';
      MJ.UI.modal({
        cls: iWon ? 'result win' : 'result lose',
        king: wk, side: winner, node, title,
        hero: { win: { king: wk, side: winner }, lose: { king: lk, side: MJ.other(winner) }, title: title.replace(/^[🏆🎉🤝]\s*/u, ''), reason, good: iWon },   // v4.73 두 왕이 크게 나오는 머리 그림
        text: `${wk.name}: "${MJ.quote(wk, 'win')}"\n${lk.name}: "${MJ.quote(lk, 'lose')}"`,
        buttons,
      });
    }, (mate ? 3600 : 2800) + (cereOn ? 2200 : 0));
    };
    if (mate && MJ.SkillFX) {
      const lm = st.history.length ? st.history[st.history.length - 1].m : null, at = attackers(st.board, winner, loserKing);
      const from = lm && at.includes(lm.to) ? lm.to : at.length ? at[0] : lm ? lm.to : -1;
      MJ.SkillFX.finalBlow(rd, { from, king: loserKing, side: winner, board: st.board, L: lo(), voice: wk.voice }, show);
    } else show();
  }

  /* 결과 창: 다음 판 기물 스킨을 가로 스크롤 목록에서 바로 고르기 */
  function skinPickBtn() {
    const wrap = document.createElement('div'); wrap.className = 'skp';
    const b = document.createElement('button'); b.className = 'btn skp-btn'; b.textContent = '🎨 다음 판 기물 스킨 고르기';
    const panel = document.createElement('div'); panel.className = 'skp-panel'; panel.hidden = true;
    wrap.appendChild(b); wrap.appendChild(panel);
    const sides = st.mode === 'local' ? ['cho', 'han'] : [st.mySide || 'cho'];
    let side = sides[0];
    const L = () => MJ.Store.get().loadout;
    const curOf = sd => { const c = {}; MJ.CONFIG.skinnableTypes.forEach(t => { const id = L().skins[sd][t]; c[id] = (c[id] || 0) + 1; }); return Object.keys(c).sort((a, z) => c[z] - c[a])[0]; };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target._draw) { e.target._draw(); } })) : null;
    const cards = [];
    function draw() {
      panel.innerHTML = '';
      if (sides.length > 1) {
        const tabs = document.createElement('div'); tabs.className = 'skp-tabs';
        sides.forEach(sd => {
          const t = document.createElement('button'); t.className = 'skp-tab' + (sd === side ? ' on' : '');
          t.textContent = MJ.CONFIG.sides[sd].name + ' 기물';
          t.style.setProperty('--sc', MJ.CONFIG.sides[sd].aura || MJ.CONFIG.sides[sd].color);
          t.onclick = () => { side = sd; MJ.Audio.sfx('button'); draw(); };
          tabs.appendChild(t);
        });
        panel.appendChild(tabs);
      }
      const row = document.createElement('div'); row.className = 'skp-row';
      const cur = curOf(side);
      const list = MJ.Registry.list('skin', s => !s.types).sort((a, z) => (z.sprite ? 1 : 0) - (a.sprite ? 1 : 0));
      cards.length = 0;
      list.forEach(sk => {
        const c = document.createElement('button'); c.className = 'skp-card' + (sk.id === cur ? ' on' : '');
        const cv = document.createElement('canvas'); cv.width = cv.height = 112;
        const nm = document.createElement('b'); nm.textContent = sk.name;
        c.appendChild(cv); c.appendChild(nm);
        if (sk.sprite) { const tg = document.createElement('i'); tg.textContent = '🎬'; c.appendChild(tg); }
        const piece = { s: side, t: 'H' };
        cv._draw = () => { try { MJ.UI.thumbPiece(cv, piece, sk); } catch (e) {} };
        cards.push(cv);
        if (io) io.observe(cv); else cv._draw();
        c.onclick = () => {
          // 멀티는 어느 진영이 될지 모르니 초·한 둘 다 바꿈
          (st.mode === 'online' ? ['cho', 'han'] : [side]).forEach(sd => MJ.applySkinSide(L(), sd, sk.id));   // v4.31 궁도 그 스킨의 왕으로
          MJ.Store.save(); MJ.emit('loadout');
          try { MJ.Assets.preloadLoadout(L()); } catch (e) {}
          if (st.mode === 'online') MJ.Lobby.resendHello();   // 상대에게도 바뀐 스킨 전달
          row.querySelectorAll('.skp-card').forEach(x => x.classList.remove('on')); c.classList.add('on');
          MJ.Audio.sfx('select');
          const kk = MJ.kingForSkin(sk.id);
          info.textContent = `✨ ${MJ.CONFIG.sides[side].name} 기물: ${sk.name}${kk ? ' · 궁: ' + kk.name : ''} — 다음 판에 적용돼요`;
        };
        row.appendChild(c);
      });
      panel.appendChild(row);
      const info = document.createElement('small'); info.className = 'skp-info';
      info.textContent = '옆으로 밀어서 고르세요 · 궁(왕)도 그 스킨의 왕으로 바뀌어요';
      panel.appendChild(info);
      // 지금 쓰는 스킨이 보이게 스크롤
      setTimeout(() => { const on = row.querySelector('.skp-card.on'); if (on) row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2; }, 30);
    }
    // 시트를 다 불러오면 그 카드만 다시 그림
    MJ.Assets.onLoad(() => { if (!wrap.isConnected || panel.hidden) return; cards.forEach(cv => cv.isConnected && cv._draw && cv._draw()); });
    b.onclick = () => {   // v4.20: 세로 목록 창으로 열어 마지막 스킨까지 다 보이게
      MJ.Audio.sfx('button');
      if (MJ.SkinPick) return MJ.SkinPick.open({ sides, focus: side, okLabel: '완료', bothSides: st.mode === 'online',
        onPick: () => { if (st.mode === 'online') MJ.Lobby.resendHello(); } });
      panel.hidden = !panel.hidden; b.classList.toggle('on', !panel.hidden); if (!panel.hidden) draw(); };
    return wrap;
  }

  /* 결과 창: 다음 판을 기물·왕·장기판·효과 모두 랜덤으로 */
  function randomBtn() {
    const wrap = document.createElement('div'); wrap.className = 'rand-next';
    const b = document.createElement('button'); b.className = 'btn rand-btn'; b.textContent = '🎲 다음 판 모두 랜덤 꾸미기';
    const info = document.createElement('small');
    b.onclick = () => {
      let n = 0;
      const roll = () => {
        MJ.Style.randomLoadout();
        const L0 = MJ.Store.get().loadout, R0 = MJ.Registry;
        const sk = R0.get('skin', L0.skins[st.mySide || 'cho'].R), kg = R0.get('king', L0.kings[st.mySide || 'cho']), bd = R0.get('board', L0.board);
        info.textContent = `${bd ? bd.name : ''} · ${kg ? kg.name : ''} · ${sk ? sk.name : ''}`;
        try { MJ.Audio.sfx('select'); } catch (e) {}
        if (++n < 8) setTimeout(roll, 60 + n * 20);
        else {
          MJ.Store.save();
          if (st.mode === 'online') MJ.Lobby.resendHello();   // 상대에게도 바뀐 꾸미기 전달
          info.textContent = '✨ ' + info.textContent + ' — 다음 판에 적용돼요';
          b.classList.add('done');
        }
      };
      b.classList.remove('done'); roll();
    };
    wrap.appendChild(b); wrap.appendChild(info);
    return wrap;
  }

  /* 멀티 결과 창: 상대가 재대결을 원하는지 / 나갔는지 / 연결이 끊겼는지 실시간 표시 */
  function rematchBox() {
    const box = document.createElement('div'); box.className = 'rm-box';
    const draw = (S) => {
      S = S || MJ.Lobby.rematchState();
      const opp = S.left ? ['left', '🚪', `${S.nick}님이 방을 나갔어요`, '재대결할 수 없어요 · 로비로 돌아가세요']
        : S.lost ? ['lost', '⚠️', `${S.nick}님 연결이 끊겼어요`, '다시 연결되기를 기다리는 중…']
        : S.opp ? ['want', '🔄', `${S.nick}님이 재대결을 원해요!`, S.me ? '곧 다음 판이 시작돼요' : '아래 버튼을 누르면 바로 시작해요']
        : ['wait', '⏳', `${S.nick}님은 아직 고민 중`, '재대결 신청이나 나가기를 기다리는 중'];
      const me = S.me ? '✅ 나는 재대결 신청함' : '';
      box.className = 'rm-box ' + opp[0];
      box.innerHTML = `<div class="rm-ico">${opp[1]}</div><div class="rm-txt"><b>${opp[2]}</b><small>${opp[3]}</small>${me ? `<em>${me}</em>` : ''}</div>`;
      const pb = document.querySelector('#modal .btn.primary');
      if (pb) {
        pb.disabled = !!S.left;
        pb.textContent = S.left ? '🚫 재대결 불가' : S.me ? (S.opp ? '⏳ 시작하는 중…' : '⏳ 신청함 · 기다리는 중') : S.opp ? '✅ 재대결 수락' : '🔄 재대결 신청';
        pb.classList.toggle('pulse', !!S.opp && !S.me);
      }
    };
    const off = MJ.on('rematch-state', draw);
    setTimeout(() => draw(), 0);
    // 창이 닫히면 구독 해제
    const iv = setInterval(() => { if (!box.isConnected) { clearInterval(iv); typeof off === 'function' && off(); } }, 1000);
    return box;
  }

  /* ---------- HUD ---------- */
  function say(side, kind) {
    if (!settings().quotes || !st) return;
    const k = king(side), txt = MJ.quote(k, kind);
    if (!txt) return;
    const card = side === rd.state.view ? $('#cardBottom') : $('#cardTop');
    const b = card.querySelector('.bubble'); if (!b) return;
    b.textContent = txt; b.classList.add('show');
    MJ.SidePanel && MJ.SidePanel.say(side, txt);
    clearTimeout(bubbleT[side]); bubbleT[side] = setTimeout(() => b.classList.remove('show'), 2300);
  }

  /* 전황 게이지: 정적 평가(기물 점수+위치) → 유리할 확률 */
  let evShown = 0.5;
  function renderEval() {
    const bar = $('#evalBar'); if (!bar || !st) return;
    const view = rd.state.view, other = MJ.other(view);
    let e = null; for (let k = Math.min(st.ply, st.evals.length - 1); k >= 0 && k >= st.ply - 2; k--) if (st.evals[k] != null) { e = st.evals[k]; break; }   // v4.59 다음 수들까지 읽은 형세
    const s = e == null ? MJ.AI.evaluate(st.board, view) : view === 'cho' ? e : -e;
    let p = winP(s);
    if (st.over) p = st.winner === view ? 1 : st.winner === other ? 0 : p;
    evShown = evShown * 0.3 + p * 0.7;
    const C = MJ.CONFIG.sides;
    bar.style.setProperty('--cl', C[view].color); bar.style.setProperty('--cr', C[other].color);
    bar.querySelector('.ev-fill').style.width = (evShown * 100).toFixed(1) + '%';
    if (MJ.EdgeFX) MJ.EdgeFX.tide(st.puzzle || st.over ? 0.5 : evShown, view);
    const me = st.mode === 'local' ? C[view].name : st.coop ? '우리 팀' : '나';
    const op = st.mode === 'local' ? C[other].name : (st.mode === 'ai' || st.coop ? 'AI' : st.nicks[other]);
    bar.querySelector('.ev-l').textContent = `${me} ${Math.round(evShown * 100)}%`;
    bar.querySelector('.ev-r').textContent = `${Math.round((1 - evShown) * 100)}% ${op}`;
  }

  /* 채팅 말풍선 (상대 카드 안) */
  function showChat(text) {
    if (!st) return;
    const card = $('#cardTop'), b = card.querySelector('.bubble'); if (!b) return;
    b.textContent = '💬 ' + text; b.classList.add('show');
    clearTimeout(bubbleT.chat); bubbleT.chat = setTimeout(() => b.classList.remove('show'), 3500);
    // 내 진영 쪽(판 아래쪽 가운데)에 크게 잠깐 보여 줌 — 판을 가리지 않게 반투명, 누르면 바로 사라짐
    const scr = $('#scr-game'), bw = scr && scr.querySelector('.board-wrap'); if (!bw) return;
    scr.querySelectorAll('.chat-pop').forEach(e => e.remove());
    const pop = document.createElement('div'); pop.className = 'chat-pop';
    const who = document.createElement('small'); who.textContent = (st.coop ? st.coop.friend : st.nicks[MJ.other(st.mySide)] || '상대') + ' 💬';
    const msg = document.createElement('b'); msg.textContent = text;
    pop.appendChild(who); pop.appendChild(msg);
    const r = bw.getBoundingClientRect(), sr = scr.getBoundingClientRect();
    pop.style.top = (r.top - sr.top + r.height * 0.74) + 'px';
    pop.addEventListener('pointerdown', () => pop.remove());
    scr.appendChild(pop);
    setTimeout(() => pop.classList.add('out'), 3600); setTimeout(() => pop.remove(), 4000);
  }

  function hud() {
    if (!st) return;
    renderEval();
    if (MJ.SidePanel) try { MJ.SidePanel.update(); } catch (e) { console.warn(e); }
    const cb = document.querySelector('[data-act="chat"]'); if (cb) cb.hidden = st.mode !== 'online';
    const hb = document.querySelector('[data-act="hunsu"]'); if (hb) hb.hidden = st.mode !== 'online';   // v4.71 한 팀(협동)에서도 훈수
    const eb = document.querySelector('[data-act="emote"]'); if (eb) eb.hidden = false;   // AI·로컬 대전에서도 이모트 사용
    const view = rd.state.view;
    fillCard($('#cardBottom'), view);
    fillCard($('#cardTop'), MJ.other(view));
    renderSkillBar();
    const undoBtn = document.querySelector('[data-act="undo"]');
    if (undoBtn) undoBtn.disabled = !st.history.length || st.over;
  }
  /* 잡은 기물이 진열대로 빙글 날아가 쌓임 */
  const flying = new Set();
  function flyCapture(cap, idx) {
    if (!cap) return;
    const sel = `.strip .tray .ct[data-id="${cap.id}"]`;
    const fin = () => {
      flying.delete(cap.id);
      const it = document.querySelector(sel);
      if (it) { it.classList.remove('hold', 'new'); void it.offsetWidth; it.classList.add('new'); }
    };
    const it = document.querySelector(sel), cv = document.querySelector('#gameCanvas');
    if (document.hidden || !it || !cv || !it.animate) return fin();
    const cr = cv.getBoundingClientRect(), [x, y] = rd.toXY(idx), tr = it.getBoundingClientRect();
    const sx = cr.left + x, sy = cr.top + y, ex = tr.left + tr.width / 2, ey = tr.top + tr.height / 2;
    const size = Math.max(26, rd.cell() * 0.78), k = tr.width / size, dx = ex - sx, dy = ey - sy;
    const f = document.createElement('i');
    const star = it.classList.contains('zst');   // v4.36 별이 되어 하늘로 떠올랐다가 진열대로
    f.className = 'cap-fly' + (star ? ' zst' : ''); f.innerHTML = it.innerHTML;
    f.setAttribute('style', it.getAttribute('style') + `;width:${size}px;height:${size}px;font-size:${size * 0.55}px;left:${sx - size / 2}px;top:${sy - size / 2}px`);
    document.body.appendChild(f);
    const lift = star ? -Math.min(220, 120 + Math.abs(dy) * 0.3) : -Math.min(70, 30 + Math.abs(dy) * 0.15);
    const a = f.animate([
      { transform: 'translate(0,0) scale(1.15) rotate(0deg)', opacity: 0.2 },
      { transform: 'translate(0,-8px) scale(1.25) rotate(40deg)', opacity: 1, offset: 0.12 },
      { transform: `translate(${dx * 0.5}px,${dy * 0.5 + lift}px) scale(${(1 + k) / 1.7}) rotate(300deg)`, offset: 0.55 },
      { transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(720deg)`, opacity: 1 },
    ], { duration: star ? 1300 : 720, easing: 'cubic-bezier(.4,.0,.4,1)' });
    a.onfinish = () => { f.remove(); fin(); MJ.Audio.sfx('select'); };
    a.oncancel = () => { f.remove(); fin(); };
  }
  /* ---------- 이모트 → js/ui/emotes.js (종류·크기·조롱 이펙트 확장) ---------- */
  function emotePanel() { if (st) MJ.Emotes.panel(); }
  function showEmote(side, e) { if (st) MJ.Emotes.show(side, e); }
  function fillCard(el, side) {
    // 닉네임 카드 대신 얇은 줄: 진영 표식 · 잡은 기물 진열대 · 스킬 · 점수 · 시간
    const S = MJ.CONFIG.sides[side], O = MJ.CONFIG.sides[MJ.other(side)];
    if (el.dataset.key !== side) {
      el.dataset.key = side; el.dataset.ncap = '0';
      el.innerHTML = `<span class="sbadge"></span><div class="tray"></div><span class="skmini"></span>
        <span class="who"></span><b class="pts"></b><span class="tlabel"></span><span class="timer"></span><div class="bubble"></div><i class="tbar"></i>`;
    }
    const sb = el.querySelector('.sbadge');
    sb.textContent = S.short; sb.style.setProperty('--sc', S.aura || S.color);
    // 진열대: 이 진영이 잡은 상대 기물 (상대 진영색 작은 알)
    const rv = revivedIds();
    const capH = st.history.filter(h => h.m && h.side === side && h.m.cap && !rv.has(h.m.cap.id)), caps = capH.map(h => h.m.cap);
    const zst = capH.map(h => !!(MJ.Zodiac && MJ.Zodiac.isZ(lo(), side, h.t)));   // v4.36 12지신 스킨이 잡은 기물은 별로
    const tray = el.querySelector('.tray'), prev = +el.dataset.ncap || 0;
    if (caps.length !== prev || tray.childElementCount !== caps.length || tray.dataset.z !== zst.join()) {
      tray.dataset.z = zst.join();
      const sk = MJ.Registry.get('skin', 'classic');
      tray.innerHTML = caps.map((p, i) => `<i class="ct${zst[i] ? ' zst' : ''}${flying.has(p.id) ? ' hold' : (i >= prev && caps.length > prev ? ' new' : '')}" data-id="${p.id}" style="--c1:${O.token.face[0]};--c2:${O.token.face[1]};--sv:${(MJ.CONFIG.pieceValues[p.t] || 2)}">${zst[i] ? `<span>${MJ.PieceArt.glyphOf(sk, p, null)}</span>` : MJ.PieceArt.glyphOf(sk, p, null)}</i>`).join('');
      el.dataset.ncap = caps.length;
    }
    const SS = st.skills[side];
    el.querySelector('.skmini').innerHTML = SS.eq.map(id => { const d = MJ.Registry.get('skill', id); return d ? `<i class="${SS.used.includes(id) ? 'u' : ''}">${d.icon}</i>` : ''; }).join('');
    el.querySelector('.pts').textContent = R.material(st.board, side);
    el.querySelector('.who').textContent = (st.thinking || (st.coop && aiTurn() && !st.over)) && side === st.aiSide ? '생각 중…' : '';
    if (el.id === 'cardBottom' && (!el.querySelector('.mascot') || el._mk !== king(side).id)) { el._mk = king(side).id; MJ.Mascot.mountGame(side, king(side)); }   // v4.80 각성하면 응원하는 왕도 바뀜
    el.classList.toggle('turn', st.turn === side && !st.over);
    el.classList.toggle('idle', st.turn !== side && !st.over);
    el.style.setProperty('--sc', S.aura || S.color);
    hudTimer();
  }
  /* 스킬 바 (내 스킬 4칸) */
  function skillIcon(def) {
    const p = 'assets/images/skills/' + def.id + '.png';
    return MJ.Assets.img(p) ? `<img src="${p}" alt="">` : `<span class="ico">${def.icon}</span>`;
  }
  function renderSkillBar() {
    const bar = $('#skillBar');
    if (!bar || !st) return;
    const scr0 = $('#scr-game'); if (scr0 && scr0.classList.contains('noskill') !== (st.mode === 'online')) { scr0.classList.toggle('noskill', st.mode === 'online'); setTimeout(() => { fitGame(); rd.resize(); }, 0); }
    if (st.mode === 'online') return;
    const side = st.mode === 'local' ? st.turn : st.mySide;
    const S = st.skills[side];
    const ch = SK().mode === 'charge' ? charges(side) : null;
    const nx = nextMilestone();
    const cg = $('#skCharge'), nxEl = $('#skNext');
    if (cg) { cg.textContent = ch != null ? ch : ''; cg.classList.toggle('on', ch > 0); }
    if (nxEl) nxEl.textContent = nx ? `다음 ${nx}수` : '충전 완료';
    let html = '';
    for (let k = 0; k < SK().slots; k++) {
      const id = S.eq[k], def = id && MJ.Registry.get('skill', id);
      if (!def) { html += '<button class="sk empty" disabled><span class="ico">＋</span><small>빈 칸</small></button>'; continue; }
      const used = S.used.includes(id);
      const ok = canUseSkill(side, id) === true;
      const active = st.targeting && st.targeting.id === id;
      const lock = SK().mode === 'slot' && st.ply < SK().milestones[k] ? `${SK().milestones[k]}수` : '';
      html += `<button class="sk${used ? ' used' : ''}${ok ? ' ready' : ''}${active ? ' active' : ''}" data-skill="${id}" style="--skc:${def.color || '#ffd36b'}">
        ${skillIcon(def)}<small>${used ? '사용함' : lock || def.name}</small></button>`;
    }
    bar.innerHTML = html;
    bar.querySelectorAll('[data-skill]').forEach(b => { b.onclick = () => pressSkill(b.dataset.skill); });
  }

  /* 0.25초마다 불림 → 바뀐 것만 고쳐서 화면 다시 계산을 줄임 */
  const setT = (n, v) => { if (n && n.textContent !== v) n.textContent = v; };
  const setW = (n, v) => { if (n && n.style.width !== v) n.style.width = v; };
  const tog = (n, c, on) => { if (n && n.classList.contains(c) !== !!on) n.classList.toggle(c, !!on); };
  let timerEls = null;
  function hudTimer() {
    if (!st) return;
    const T = st.setup.time;
    if (!timerEls || !timerEls[0].isConnected) timerEls = [...document.querySelectorAll('#scr-game .pcard')];
    timerEls.forEach(el => {
      const t = el.querySelector('.timer'); if (!t) return;
      const side = el.id === 'cardBottom' ? rd.state.view : MJ.other(rd.state.view);
      const tb = el.querySelector('.tbar');
      const mine = st.mode === 'local' ? true : st.coop ? side === st.mySide && coopMine() : side === st.mySide;
      setT(el.querySelector('.tlabel'), st.over ? '' : st.turn === side ? (st.mode === 'local' ? '차례' : mine ? '내 차례' : st.coop ? `${otherName()} 차례` : '상대 차례') : '');
      if (T > 0 && st.turn === side && !st.over && timerId) {
        const ot = st.overtime > 0, low = !ot && st.timeLeft <= Math.max(5, T * 0.3);
        setT(t, ot ? `+${Math.floor(st.overtime)}초` : `${Math.ceil(st.timeLeft)}초`);
        tog(t, 'low', low); tog(t, 'over', ot);
        if (tb) { setW(tb, (ot ? 100 : st.timeLeft / T * 100).toFixed(1) + '%'); tog(tb, 'low', low); tog(tb, 'over', ot); }
      } else { setT(t, ''); tog(t, 'low', false); tog(t, 'over', false); setW(tb, '0%'); }
    });
    const ot = document.querySelector('#scr-game .ta-ot');
    setT(ot, `${Math.floor(st.overtime)}초 지남`);
  }

  function menu() {
    const S = settings();
    MJ.UI.modal({
      title: '☰ 메뉴', text: st ? `${st.ply}수째 · 초 ${st.forms.cho} / 한 ${st.forms.han}` + (st.rule && st.rule.text ? `\n📜 ${st.rule.text}` : '') : '',
      buttons: [
        { label: '▶ 계속하기', cls: 'primary' },
        { label: '📜 수순 기록', fn: () => setTimeout(moveLog, 50) },
        { label: '⏭ 다음 곡', keep: true, fn: () => { MJ.Audio.unlock(); MJ.Audio.next(); MJ.UI.toast('다음 곡'); } },
        { label: S.sfxOn ? '🔇 효과음 끄기' : '🔊 효과음 켜기', fn: () => { S.sfxOn = !S.sfxOn; MJ.Store.save(); } },
        { label: '⚙️ 설정', fn: () => MJ.UI.openSettings() },
        ...(st && st.mode !== 'online' && !st.over ? [{ label: '🏠 로비로 (나중에 이어하기)', fn: () => quitToMenu() }, { label: '🏳 대국 종료', cls: 'danger', fn: () => quitToMenu(true) }]
          : [{ label: '🏠 로비로 (대국 종료)', cls: 'danger', fn: () => quitToMenu() }]),
      ],
    });
  }
  /* v4.59 형세 그래프: 위 = 내가 유리, 아래 = 상대가 유리. 형세가 크게 바뀐 수에 점을 찍음 */
  const viewP = k => { const e = st.evals[k]; return e == null ? null : winP(rd.state.view === 'cho' ? e : -e); };
  function turning() {   // 형세를 가장 크게 바꾼 수들 (최대 4개)
    const out = []; let last = null;
    for (let k = 0; k < st.evals.length; k++) { const p = viewP(k); if (p == null) continue; if (last && Math.abs(p - last.p) >= 0.14 && k - last.k <= 2) out.push({ ply: k, d: p - last.p, p }); last = { p, k }; }
    return out.sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4).sort((a, b) => a.ply - b.ply);
  }
  let egN = 0;
  function evalGraph(small) {
    if (!st) return null; const uq = ++egN;
    const P = []; for (let k = 0; k < st.evals.length; k++) { const p = viewP(k); if (p != null) P.push([k, p]); }
    if (P.length < 4) return null;
    const W = 320, H = small ? 64 : 92, n = Math.max(1, P[P.length - 1][0]), X = k => (4 + k / n * (W - 8)).toFixed(1), Y = p => (4 + (1 - p) * (H - 8)).toFixed(1), C = MJ.CONFIG.sides, v = rd.state.view, me = C[v].aura || C[v].color, op = C[MJ.other(v)].aura || C[MJ.other(v)].color;
    const line = P.map(([k, p], i) => (i ? 'L' : 'M') + X(k) + ' ' + Y(p)).join(''), mid = H / 2, area = `M${X(P[0][0])} ${mid}` + P.map(([k, p]) => 'L' + X(k) + ' ' + Y(p)).join('') + `L${X(P[P.length - 1][0])} ${mid}Z`, T = turning();
    const d = document.createElement('div'); d.className = 'ev-graph' + (small ? ' sm' : '');
    const nm = st.mode === 'local' ? [C[v].name, C[MJ.other(v)].name] : [st.coop ? '우리 팀' : '나', st.mode === 'ai' || st.coop ? 'AI' : '상대'];
    d.innerHTML = `<div class="eg-top"><span style="color:${me}">▲ ${nm[0]} 유리</span><b>형세 그래프</b><span style="color:${op}">▼ ${nm[1]} 유리</span></div>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><clipPath id="egU${uq}"><rect width="${W}" height="${mid}"/></clipPath><clipPath id="egD${uq}"><rect y="${mid}" width="${W}" height="${mid}"/></clipPath></defs>
      <path d="${area}" fill="${me}" opacity=".34" clip-path="url(#egU${uq})"/><path d="${area}" fill="${op}" opacity=".34" clip-path="url(#egD${uq})"/>
      <path d="M4 ${mid}H${W - 4}" stroke="#fff" stroke-opacity=".3" stroke-dasharray="4 4" fill="none" vector-effect="non-scaling-stroke"/><path d="${line}" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
      + T.map(t => `<i class="eg-dot" style="left:calc(8px + (100% - 16px) * ${(X(t.ply) / W).toFixed(3)});--y:${(Y(t.p) / H).toFixed(3)};background:${t.d > 0 ? me : op}"></i>`).join('')
      + (T.length ? `<small>● 형세가 크게 바뀐 수: ${T.map(t => t.ply + '수').join(' · ')}</small>` : '');
    return d;
  }
  /* 수순 기록: 지금까지 둔 수를 순서대로 (행·열은 위에서부터 1~10, 왼쪽부터 1~9) · v4.59 기물 그림·형세 숫자 */
  const logPics = new Map();   // 기물 그림은 한 번만 만들어 둠 (스킨이 바뀌면 새로)
  /* v4.68 옆 칸 수순에 쓰는 작은 기물 그림을 틈틈이 미리 (수를 둔 직후 연출 중에 만들던 것) */
  const picOf = (s2, t) => {
      const sid = t === 'K' ? (lo().kings || {})[s2] : (lo().skins[s2] || {})[t], k = s2 + t + sid; if (logPics.has(k)) return logPics.get(k); let u = '';
      try { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const isK = t === 'K'; MJ.UI.thumbPiece(cv, { s: s2, t }, isK ? null : MJ.Registry.get('skin', (lo().skins[s2] || {})[t]), isK ? king(s2) : null); u = cv.toDataURL(); } catch (e) {}
      const h = `<img alt="" src="${u}">`; if (u && MJ.Assets) { if (logPics.size > 80) logPics.clear(); logPics.set(k, h); } return h;
  };
  function warmPics() {
    const me = st, Q = []; ['P', 'R', 'C', 'H', 'E', 'A', 'K'].forEach(t => ['cho', 'han'].forEach(s => Q.push([s, t])));
    const go = () => { if (st !== me || !Q.length) return; if (!rd.busy() && !document.hidden) { const [s, t] = Q.shift(); picOf(s, t); if (MJ.SidePanel && t !== 'K') MJ.SidePanel.warm({ s, t }); } setTimeout(go, 160); }; go();
  }
  function logRows(limit) {
    if (!st) return { rows: '', ply: 0 };
    const N = (s2, t) => MJ.pieceName(s2, t), pos = i => { const [r, c] = R.rc(i); return `${r + 1}·${c + 1}`; };
    const pic = picOf;
    const big = new Map(turning().map(t => [t.ply, t.d])); let ply = 0;
    const from = limit ? Math.max(0, st.history.length - limit) : 0;
    const rows = st.history.map((h, hi) => {
      const cls = h.side === 'cho' ? 'cho' : 'han', nm = h.side === 'cho' ? '초' : '한';
      if (hi < from) { if (!h.skill) ply++; return ''; }
      if (h.skill) { const d = MJ.Registry.get('skill', h.skill) || {}; return `<li class="${cls} sk"><em>✨</em><b class="ml-${cls}">${nm}</b><span>${d.icon || ''} ${d.name || '스킬'}</span></li>`; }
      ply++; const p = viewP(ply), pc = p == null ? '' : `<u>${Math.round(p * 100)}%</u>`, B = big.get(ply), hot = B ? `<span class="ml-hot">${B > 0 ? '▲' : '▼'} 승부처</span>` : '';
      if (h.pass) return `<li class="${cls}"><em>${ply}</em><b class="ml-${cls}">${nm}</b><span>한수쉼</span>${pc}</li>`;
      const m = h.m, t = h.t || 'P', cap = m.cap ? `<span class="ml-cap">⚔ ${pic(m.cap.s, m.cap.t)}${N(m.cap.s, m.cap.t)}</span>` : '';
      return `<li class="${cls}${B ? ' hot' : ''}"><em>${ply}</em><b class="ml-${cls}">${nm}</b><span>${pic(h.side, t)}${N(h.side, t)} <small>${pos(m.from)}→${pos(m.to)}</small></span>${cap}${hot}${pc}</li>`;
    }).join('');
    return { rows, ply };
  }
  function moveLog() {
    if (!st) return;
    const { rows, ply } = logRows(0);
    const node = document.createElement('div'), G = evalGraph(false); if (G) node.appendChild(G);
    node.insertAdjacentHTML('beforeend', rows ? `<ul class="movelog v2">${rows}</ul>` : '<p>아직 둔 수가 없어요.</p>');
    MJ.UI.modal({ cls: 'mlog', title: '📜 수순 기록', text: `${ply}수 · 자리는 위에서부터 줄, 왼쪽부터 칸 · % 는 ${st.mode === 'local' ? sideName(rd.state.view) : '우리 쪽'}이 이길 확률`, node, buttons: [{ label: '닫기', cls: 'primary' }] });
    setTimeout(() => { const ol = document.querySelector('.movelog'); if (ol) ol.scrollTop = ol.scrollHeight; }, 30);
  }
  function quitToMenu(drop) {   // v4.71 drop: 저장하지 않고 완전히 끝냄
    stopTimer(); keepAwake(false); const S = MJ.Store.get();
    if (st) {
      if (st.mode === 'online' && !st.over) MJ.Net.send({ t: 'resign', gid: st.setup.gid });
      else if (drop) { S.resume = null; MJ.Store.save(); }   // v4.85 여기 S 가 없어서 '로비로·대국 종료'가 안 되던 것
      else if (!st.over) { saveResume(); if (S.resume) { S.resume.asked = 1; MJ.Store.save(); } } // 로비로 나가도 이어하기 가능 (스스로 나온 판은 다음에 다시 묻지 않음)
      st.over = true;
    }
    if (st && st.mode === 'online') MJ.Lobby.leaveToMenu(); else MJ.UI.show('menu');
  }
  /* 화면이 작거나 앱 안 브라우저라 아래가 잘리면 단계적으로 줄임 (판이 너무 작아지지 않게) */
  function fitGame() {
    const scr = $('#scr-game'); if (!scr || !scr.classList.contains('active')) return;
    scr.classList.remove('fit1', 'fit2', 'fit3');
    const lay = scr.querySelector('.game-layout'), bw = scr.querySelector('.board-wrap');
    const wide = document.documentElement.classList.contains('wide');
    // 세로지만 폭이 남는 화면(폴드 펼침 세로 등): 판 옆에 칸을 하나 더 둠
    scr.classList.remove('roomy');
    if (!wide && lay.clientWidth - bw.clientHeight * 0.92 >= 180) scr.classList.add('roomy');
    const bad = () => lay.scrollHeight > lay.clientHeight + 1 || scr.scrollHeight > scr.clientHeight + 1 || (!wide && scr.clientWidth < 640 && bw.clientHeight < bw.clientWidth * 0.95);
    for (const c of ['fit1', 'fit2', 'fit3']) { if (!bad()) break; scr.classList.add(c); }
    // 그래도 넘치면(아주 낮은 화면) 메뉴 줄을 살짝 줄여서라도 화면 안에 넣음
    const dock = scr.querySelector('.dock');
    if (dock) { dock.style.zoom = ''; const over = Math.max(lay.scrollHeight - lay.clientHeight, scr.scrollHeight - scr.clientHeight);
      if (over > 1 && dock.offsetHeight > 40) dock.style.zoom = Math.max(0.6, (dock.offsetHeight - over) / dock.offsetHeight).toFixed(3); }
    // 옆 칸 높이에 따라 보일 칸 고르기
    const gs = scr.querySelector('.gside');
    if (gs) { const h = gs.clientHeight; if (MJ.SidePanel) setTimeout(() => MJ.SidePanel.update(), 0); }
  }
  function setNetLost(v) { if (v && MJ.Hunsu) MJ.Hunsu.reset(); if (st) { st.netLost = v; if (v) st.waitingUndo = false;   // v4.85 무르기·훈수 대답을 기다리다 끊기면 판이 멈춰 있던 것
    document.querySelectorAll('.pcard').forEach(el => { el.dataset.key = ''; }); hud(); } }

  function resume() {
    const R0 = MJ.Store.get().resume;
    if (!R0) return;
    start(R0.setup, { replay: R0.moves });
  }

  return { popPly, evalGraph, logRows, moveLog, fitGame, emotePanel, init, start, prepFor, undo, resume, showChat, pressSkill, useSkill, canUseSkill, pass: () => passTurn(false), resign, menu, remote, moveList, setNetLost,
           state: () => st, stopTimer, rd: () => rd };
})();
