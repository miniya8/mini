/* =========================================================
 * 멀티 대전 로비 (방 만들기 / 코드로 참가 / 대기실 / 재대결 / 재접속)
 * ========================================================= */
MJ.Lobby = (function () {
  const $ = s => document.querySelector(s);
  const store = () => MJ.Store.get();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let view = 'home';          // home | connecting | host | guest
  let opp = null;             // {nick, loadout, form}
  let roomInfo = null;        // 게스트가 받은 방 설정
  let lastHostSide = null, rematch = { me: false, opp: false }, rejoinT = null, inGame = false, oppLeft = false, oppLost = false;
  const rmEmit = () => MJ.emit && MJ.emit('rematch-state', rematchState());
  function rematchState() { return { me: rematch.me, opp: rematch.opp, left: oppLeft, lost: oppLost, nick: opp ? opp.nick : (lastOppNick || '상대') }; }
  let lastOppNick = '', between = false;   // between: 재대결 준비 중(스킨 고르기·선공 정하기) — 이때 끊기면 다시 이어졌을 때 준비를 처음부터
  const gameOver = () => { const s = MJ.Game.state(); return !!(s && s.over); };

  function myHello() {
    return { t: 'hello', nick: store().profile.nick, loadout: store().loadout, form: store().room.form, ver: MJ.CONFIG.version };
  }

  /* ---------- 네트워크 이벤트 ---------- */
  MJ.Net.on('open', () => { MJ.Net.send(myHello()); if (MJ.Net.role() === 'host') sendRoom(); if (MJ.Puzzle) setTimeout(() => MJ.Puzzle.share(), 600); });
  MJ.Net.on('error', msg => { if (view === 'connecting') { view = 'home'; render(); } MJ.UI.toast(msg, 3500); });
  /* v4.86 닉네임에 < > & 가 있으면 화면이 깨지던 것 */
  const cleanNick = v => String(v || '').replace(/[<>&"]/g, '').trim().slice(0, 12) || '상대';
  /* v4.86 상대가 나갔을 때 준비 창(스킨 고르기·선공 정하기·대기 표시)을 모두 닫음 */
  function closePrep() {
    clearTimeout(pickT); between = false; hideWait(); MJ.Preload.closeGate(); if (MJ.FirstMove.active()) MJ.FirstMove.close();
    if (MJ.SkinPick && MJ.SkinPick.isOpen() && (!inGame || gameOver())) MJ.SkinPick.close();
  }
  MJ.Net.on('lost', () => {
    if (oppLeft && inGame) { closePrep(); return; }   // v4.86 스스로 나간 상대를 '재접속 중'으로 계속 기다리던 것
    if (MJ.FirstMove.active()) { MJ.FirstMove.close(); MJ.UI.toast('⚠️ 상대 연결이 끊겨 선공 정하기를 멈췄어요', 3500); }
    clearTimeout(pickT); if (!inGame) between = false;
    if (MJ.SkinPick && MJ.SkinPick.isOpen() && (!inGame || gameOver())) MJ.SkinPick.close();
    hideWait(); MJ.Preload.closeGate();
    oppLost = true; rmEmit();
    if (inGame) {
      MJ.Game.setNetLost(true);
      MJ.UI.toast('⚠️ 상대 연결이 끊겼어요. 재접속을 기다립니다…', 4000);
      if (MJ.Net.role() === 'guest') scheduleRejoin(); else scheduleRehost();
      netBar(true);
    } else if (view === 'host') { opp = null; render(); MJ.UI.toast('상대가 나갔어요'); }
    else if (view === 'guest') { scheduleRejoin(); render(); }
  });
  MJ.Net.on('alive', () => {
    clearTimeout(rejoinT); netBar(false);
    oppLost = false; rmEmit();
    if (inGame && MJ.Net.role() === 'host') { if (between) setTimeout(() => { if (between && opp && MJ.Net.connected()) hostStart(); }, 1200); else setTimeout(() => { if (inGame) sendSync(); }, 300); }   // v4.26 다시 연결되면 판을 바로 맞춤
    if (inGame) setTimeout(() => {   // v4.85 끊긴 사이에 한 기권·재대결 신청을 다시 알림
      const s = MJ.Game.state(); if (!s || !inGame || !MJ.Net.connected()) return;
      if (s.over && s.gaveUp && !between) MJ.Net.send({ t: 'resign', gid: ((MJ.Game.state() || {}).setup || {}).gid }); if (rematch.me && !between) MJ.Net.send({ t: 'rematch' });
    }, 900);
    if (inGame) { MJ.Game.setNetLost(false); MJ.UI.toast('✅ 상대와 다시 연결됐어요'); }
    render();
  });
  MJ.Net.on('msg', d => {
    switch (d.t) {
      case 'hello':
        if (oppLeft && inGame && gameOver() && MJ.Net.role() === 'host') { inGame = false; opp = null; view = 'host'; MJ.UI.closeModal(); MJ.UI.show('multi'); }   // v4.86 나갔던 상대가 다시 들어오면 끝난 판 대신 대기실에서 다시 시작
        if (!opp && MJ.Net.role() === 'host' && !inGame) {
          joinedFlash = true;
          MJ.UI.toast(`🎉 ${cleanNick(d.nick)}님이 들어왔어요!`, 2600);
          try { MJ.Audio.sfx('chat'); } catch (e) {}
          if (store().settings.vibrate && navigator.vibrate) try { navigator.vibrate([40, 40, 80]); } catch (e) {}
        }
        { const wasNew = !opp && !inGame; opp = { nick: cleanNick(d.nick), loadout: d.loadout, form: d.form, ver: d.ver }; lastOppNick = opp.nick; oppLeft = false; if (wasNew) { awayJoined(); MJ.Preload.quiet(opp.loadout); } }
        if (MJ.Net.role() === 'host' && inGame && !between) sendSync();
        render();
        break;
      case 'full':   // v4.85 이미 두 사람이 이어진 방
        clearTimeout(rejoinT); clearSession(); MJ.Net.leave(); opp = null; roomInfo = null; inGame = false; view = 'home'; netBar(false); { const b = document.getElementById('netBar'); if (b) b.remove(); }
        MJ.UI.show('multi'); render(); MJ.UI.toast('이미 두 사람이 들어간 방이에요', 3500); break;
      case 'loadout': if (opp) { opp.loadout = d.loadout; MJ.Preload.quiet(d.loadout); } break;
      case 'prep': guestPrep(d); break;   // v4.65 대국 전 그림 준비
      case 'prepst': MJ.Preload.oppProgress(d.p); break;
      case 'guest-form': if (opp) { opp.form = d.form; render(); } break;
      case 'room': roomInfo = d; render(); break;
      case 'start': rematch = { me: false, opp: false }; oppLeft = false; startGame(d.setup); break;
      case 'sync': {
        // v4.26 재접속 때: 판이 같으면 그대로 이어 두고, 한쪽이 몇 수 더 뒀으면 그 수만 주고받음 (판을 처음부터 다시 그리지 않음)
        const st0 = MJ.Game.state(), gid = (d.setup || {}).gid, same = !!st0 && !!gid && (st0.setup || {}).gid === gid;   // v4.85 같은 판인지 번호로 확인 (끝난 판끼리도 맞춤)
        const mine = inGame && st0 && (same || (!gid && !st0.over)) ? MJ.Game.moveList() : null, J = JSON.stringify, theirs = d.moves || [];
        const onlyMoves = a => a.every(x => x.f != null);
        if (mine && st0.over && st0.gaveUp) { MJ.Net.send({ t: 'resign', gid: ((MJ.Game.state() || {}).setup || {}).gid }); break; }
        if (mine && J(mine) === J(theirs)) { MJ.Game.setNetLost(false); break; }
        if (mine && mine.length > theirs.length && J(mine.slice(0, theirs.length)) === J(theirs) && onlyMoves(mine.slice(theirs.length))) {
          mine.slice(theirs.length).forEach((x, i) => MJ.Net.send({ t: 'move', f: x.f, to: x.t, ply: theirs.length + i })); MJ.Game.setNetLost(false); break;
        }
        if (mine && !st0.over && theirs.length > mine.length && J(theirs.slice(0, mine.length)) === J(mine) && onlyMoves(theirs.slice(mine.length))) {
          theirs.slice(mine.length).forEach(x => MJ.Game.remote({ t: 'move', f: x.f, to: x.t })); MJ.Game.setNetLost(false); break;
        }
        rematch = { me: false, opp: false }; oppLeft = false; startGame(d.setup, d.moves); break;
      }
      case 'chat': MJ.Chat.receive(d); break;
      case 'pzrec': if (MJ.Puzzle) MJ.Puzzle.receive(d); break;   // v4.30 친구 묘수풀이 기록
      case 'fs': hideWait(); MJ.Preload.closeGate(); MJ.FirstMove.msg(d); break;
      case 'skpick': pillOff(); if (MJ.Net.role() === 'guest') { oppPick = 'picking'; openPick(() => { MJ.Net.send({ t: 'loadout', loadout: store().loadout }); MJ.Net.send({ t: 'skready' }); }); } break;
      case 'skready': oppPick = 'ready'; showOppPick(); if (MJ.Net.role() === 'host') { pickReady.opp = true; hostPickGo(); } break;
      case 'skstate': oppPick = d.s; showOppPick(); break;
      case 'skcur': oppSkin = { id: d.id, active: !!d.active }; applyBlock(); break;   // v4.47 상대가 고른 스킨
      case 'sync-req': if (MJ.Net.role() === 'host') sendSync(); break;
      case 'rematch':
        rematch.opp = true; rmEmit();
        MJ.UI.toast(`🔄 ${opp ? opp.nick : '상대'}님이 재대결을 원해요!`, 3000);
        try { MJ.Audio.sfx('chat'); } catch (e) {}
        tryRematch();
        break;
      case 'bye': {
        closePrep();
        const st0 = MJ.Game.state(), resultOpen = inGame && st0 && st0.over;
        oppLeft = true; rematch.opp = false; rmEmit(); clearSession();
        MJ.UI.toast(`🚪 ${opp ? opp.nick : '상대'}님이 방을 나갔어요`, 3000);
        if (resultOpen) { opp = null; break; }   // 결과 창에서 '나갔어요'를 보여 주고, 로비로는 직접 누르게
        if (MJ.Net.role() === 'guest') { leave(); MJ.UI.show('menu'); }
        else { opp = null; inGame = false; render(); }
        break;
      }
      default: MJ.Game.remote(d);
    }
  });

  /* ---------- 재접속 이어하기: 앱이 꺼지거나 새로고침돼도 같은 방에서 판을 이어감 ---------- */
  const SKEY = 'mj-online-session', SESSION_MS = 30 * 60 * 1000;
  function saveSession() {
    const st = MJ.Game.state();
    if (!st || st.mode !== 'online' || !MJ.Net.code()) return;
    if (st.over) { clearSession(); return; }
    try { localStorage.setItem(SKEY, JSON.stringify({ code: MJ.Net.code(), role: MJ.Net.role(), setup: st.setup, moves: MJ.Game.moveList(), opp, at: Date.now() })); } catch (e) {}
  }
  function clearSession() { try { localStorage.removeItem(SKEY); } catch (e) {} }
  function loadSession() {
    try { const s = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (s && Date.now() - s.at < SESSION_MS && s.code && s.setup) return s; } catch (e) {}
    clearSession(); return null;
  }
  /* 게임을 켰을 때 이어갈 멀티 대국이 있으면 물어봄 */
  function offerRejoin() {
    const s = loadSession(); if (!s) return false;
    const mins = Math.max(1, Math.round((Date.now() - s.at) / 60000));
    MJ.UI.modal({
      title: '🔌 진행 중이던 멀티 대국',
      text: `방 ${s.code} · ${(s.opp && s.opp.nick) || '상대'}님과 ${s.moves.length}수째 (${mins}분 전). 이어서 둘까요?`,
      buttons: [
        { label: '▶ 이어서 두기', cls: 'primary', fn: () => rejoin(s) },
        { label: '그만두기', fn: () => clearSession() },
      ],
    });
    return true;
  }
  async function rejoin(s) {
    opp = s.opp || { nick: '상대' }; lastOppNick = opp.nick; inGame = true; view = s.role === 'host' ? 'host' : 'guest';
    startGame(s.setup, s.moves);       // 내 기기에 저장된 판으로 먼저 보여 주고
    MJ.Game.setNetLost(true);
    MJ.UI.toast(s.role === 'host' ? `🔌 방 ${s.code}를 다시 열고 상대를 기다려요…` : `🔌 방 ${s.code}에 다시 들어가는 중…`, 4000);
    try {
      if (s.role === 'host') await MJ.Net.host(s.code);   // 상대가 들어오면 'hello' → 방장이 판을 맞춰 보냄
      else await MJ.Net.join(s.code);                     // 들어가면 방장이 판을 맞춰 보냄(sync)
    } catch (e) {
      if (s.role !== 'host') scheduleRejoin(); else { MJ.UI.toast('방을 다시 열지 못했어요. 다시 시도할게요…', 4000); scheduleRehost(); }
    }
  }

  /* v4.26 재접속: 처음엔 빠르게(1.5초) 다시 시도하고 점점 간격을 늘림. 방장은 방이 사라졌으면 같은 코드로 다시 엶 */
  let tries = 0;
  function scheduleRejoin(now) {
    clearTimeout(rejoinT);
    const code = MJ.Net.code();
    if (!code) return;
    rejoinT = setTimeout(() => {
      if (MJ.Net.connected()) { tries = 0; return; }
      tries++; netBar(true);
      MJ.Net.join(code).then(() => { tries = 0; }).catch(() => scheduleRejoin());
    }, now ? 200 : Math.min(8000, 1500 + tries * 1200));
  }
  function scheduleRehost() {
    clearTimeout(rejoinT);
    const code = MJ.Net.code();
    if (!code) return;
    rejoinT = setTimeout(() => {
      if (MJ.Net.connected()) { tries = 0; return; }
      tries++; netBar(true);
      if (MJ.Net.peerDead()) MJ.Net.host(code).catch(() => {}).then(() => scheduleRehost());
      else scheduleRehost();
    }, Math.min(8000, 2000 + tries * 1000));
  }
  MJ.Net.on('poke', () => { if (!inGame || MJ.Net.connected()) return; if (MJ.Net.role() === 'guest') scheduleRejoin(true); else scheduleRehost(); });
  /* 끊김 표시줄: 판 위 맨 위쪽에 얇게 (판을 가리지 않음) */
  let barT = 0, lostAt = 0;
  function netBar(on) {
    let b = document.getElementById('netBar');
    if (!on) { clearInterval(barT); lostAt = 0; tries = 0; if (b) { b.classList.add('ok'); b.firstChild.textContent = '✅ 다시 연결됐어요'; setTimeout(() => b && b.remove(), 1600); } return; }
    if (!b) { b = document.createElement('div'); b.id = 'netBar'; b.className = 'net-bar'; b.innerHTML = '<span></span><button>지금 다시 연결</button>'; document.body.appendChild(b);
      b.querySelector('button').onclick = () => { tries = 0; if (MJ.Net.role() === 'guest') scheduleRejoin(true); else { MJ.Net.poke(); scheduleRehost(); } }; }
    b.classList.remove('ok');
    if (!lostAt) lostAt = Date.now();
    const upd = () => { const sec = Math.round((Date.now() - lostAt) / 1000); b.firstChild.textContent = `📡 재접속 중… ${sec}초${tries ? ` · ${tries}번째 시도` : ''}`; };
    upd(); clearInterval(barT); barT = setInterval(() => { if (!document.getElementById('netBar') || !inGame) { clearInterval(barT); const x = document.getElementById('netBar'); x && x.remove(); return; } upd(); }, 1000);
  }

  /* ---------- 방장 ---------- */
  function resolveHostSide() {
    const s = store().room.side;
    return s === 'random' ? (Math.random() < 0.5 ? 'cho' : 'han') : s;
  }
  function sendRoom() {
    const R = store().room;
    MJ.Net.send({ t: 'room', side: R.side, time: R.time, form: R.form, hcWho: R.hcWho || 'none', hcDrop: R.hcDrop || 'C', nick: store().profile.nick, kind: R.kind || 'vs', coopDiff: R.coopDiff || 'hard', coopPer: R.coopPer || 'balanced' });
  }
  /* 매 판 시작 전 선공 정하기 미니게임 → 이긴 사람이 고른 진영으로 시작 */
  function hostStart() {
    if (!opp) { MJ.UI.toast('상대가 아직 들어오지 않았어요'); return; }
    if (store().room.kind === 'coop') { between = inGame; launchCoop(); return; }   // v4.59 한 팀은 선공 정하기 없이 바로 시작
    between = true;
    // v4.22: 대국마다 먼저 두 사람 모두 기물 스킨 고르기 → 둘 다 준비되면 선공 정하기
    pickReady = { me: false, opp: false, go: false }; oppPick = 'picking';
    MJ.Net.send({ t: 'skpick' });
    openPick(() => { pickReady.me = true; MJ.Net.send({ t: 'loadout', loadout: store().loadout }); hostPickGo(); });
    clearTimeout(pickT); pickT = setTimeout(() => { pickReady.opp = true; hostPickGo(); }, 45000);   // 상대가 응답 없으면 그냥 시작
  }
  let pickReady = { me: false, opp: false, go: false }, pickT = 0;
  function hostPickGo() {
    if (!pickReady.me || pickReady.go) return;
    if (!pickReady.opp) return;   // 대기 표시는 showWait 가 띄움
    pickReady.go = true; clearTimeout(pickT); hideWait();
    if (!opp || !MJ.Net.connected()) return;
    hostPrep(MJ.Game.prepFor(opp.loadout), null, () => MJ.FirstMove.host({ old: !verOk(62), easy: verOk(86), onDecide: side => { if (opp && MJ.Net.connected()) launch(side); } }));
  }
  /* v4.65 두 사람 모두 그림이 준비되면 next (상대가 예전 버전이면 내 것만 기다림) */
  function hostPrep(P, extra, next) {
    const can = verOk(65); if (can) MJ.Net.send(Object.assign({ t: 'prep' }, extra));
    MJ.Preload.online({ Ls: P.Ls, boards: P.boards, me: store().profile.nick || '나', opp: oppName(), oppReady: !can, send: p => { if (can) MJ.Net.send({ t: 'prepst', p }); }, ready: () => { if (opp && MJ.Net.connected()) next(); } });
  }
  function guestPrep(d) {
    if (MJ.Net.role() !== 'guest' || !opp) return;
    hideWait(); if (MJ.SkinPick) MJ.SkinPick.close();
    const P = d.lo ? { Ls: [d.lo], boards: [d.board] } : MJ.Game.prepFor(opp.loadout);
    MJ.Preload.online({ Ls: P.Ls, boards: P.boards, me: store().profile.nick || '나', opp: oppName(), send: p => MJ.Net.send({ t: 'prepst', p }) });
  }
  /* 기물 스킨 고르기 창 (설정에서 끄면 바로 준비 완료) */
  /* v4.25: 상대가 꾸미는 중인지 표시 — 고르기 창 위쪽 줄 + 내가 먼저 끝냈을 땐 화면 가운데 대기 표시 */
  let oppPick = '', waitEl = null;
  /* v4.47 같은 스킨 막기: 고르는 동안 서로 지금 스킨을 알려 주고, 상대가 쓰는 스킨은 고를 수 없게 함
     둘이 같으면: 직접 고른 쪽이 우선, 둘 다 직접 골랐거나 둘 다 그대로면 참가자가 다른 스킨으로 바꿈 */
  let oppSkin = null, myActive = false;
  const mainSkin = lo => { const c = {}; MJ.CONFIG.skinnableTypes.forEach(t => { const id = lo && lo.skins && lo.skins.cho && lo.skins.cho[t]; if (id) c[id] = (c[id] || 0) + 1; }); return Object.keys(c).sort((a, z) => c[z] - c[a])[0]; };
  function sendCur() { MJ.Net.send({ t: 'skcur', id: mainSkin(store().loadout), active: myActive }); }
  function applyBlock() {
    if (!oppSkin) return;
    if (MJ.SkinPick && MJ.SkinPick.setBlocked) MJ.SkinPick.setBlocked(oppSkin.id, oppName());
    const mine = mainSkin(store().loadout);
    if (mine !== oppSkin.id) return;
    const yieldMe = oppSkin.active && !myActive ? true : !oppSkin.active && myActive ? false : MJ.Net.role() === 'guest';
    if (!yieldMe) return;
    const all = MJ.Registry.list('skin', s => !s.types && !s.hidden && s.sprite && s.id !== oppSkin.id); if (!all.length) return;
    const sk = all[(Math.random() * all.length) | 0], L = store().loadout;
    ['cho', 'han'].forEach(sd => MJ.applySkinSide(L, sd, sk.id)); MJ.Store.save(); MJ.emit && MJ.emit('loadout');
    if (MJ.SkinPick && MJ.SkinPick.isOpen()) MJ.SkinPick.refresh();
    MJ.UI.toast(`${oppName()}님이 고른 스킨이라 '${sk.name}'(으)로 바꿨어요`, 2600);
    sendCur();
  }
  const oppName = () => (opp ? opp.nick : '상대');
  function oppPickHtml() {
    return oppPick === 'ready' ? `<span class="ok">✅ ${oppName()}님 준비 완료</span>`
      : `<span class="busy"><i></i><i></i><i></i> 🎨 ${oppName()}님이 꾸미는 중…</span>`;
  }
  function showOppPick() {
    if (MJ.SkinPick && MJ.SkinPick.isOpen()) MJ.SkinPick.setStatus(oppPickHtml());
    if (oppPick === 'ready') hideWait();
  }
  function showWait() {
    if (oppPick === 'ready' || waitEl) return;
    waitEl = document.createElement('div'); waitEl.className = 'opp-wait';
    waitEl.innerHTML = `<div class="ow-card"><div class="ow-brush">🎨</div><b>${oppName()}님이 꾸미는 중이에요</b><small>기물 스킨을 고르면 바로 선공 정하기가 시작돼요</small><div class="ow-dots"><i></i><i></i><i></i></div></div>`;
    document.body.appendChild(waitEl);
  }
  function hideWait() { if (waitEl) { const w = waitEl; waitEl = null; w.classList.add('out'); setTimeout(() => w.remove(), 300); } }
  function openPick(done0) {
    const done = () => { MJ.Net.send({ t: 'skstate', s: 'ready' }); done0(); showWait(); };
    MJ.Net.send({ t: 'skstate', s: 'picking' });
    myActive = false; sendCur();
    if (store().settings.skinPickStart === false || !MJ.SkinPick) { applyBlock(); done(); return; }
    MJ.UI.closeModal && MJ.UI.closeModal();
    MJ.SkinPick.open({ sides: ['cho', 'han'], focus: 'cho', bothSides: true, okLabel: '✅ 준비 완료', timer: 40,
      note: '진영은 선공 정하기로 정해져요 · 고른 스킨이 내 기물에 쓰여요 · 상대가 고른 스킨은 고를 수 없어요', status: oppPickHtml(),
      blocked: oppSkin && oppSkin.id, blockedBy: oppName(), onPick: () => { myActive = true; sendCur(); }, onDone: () => { applyBlock(); done(); } });
    applyBlock();
  }
  const newGid = () => 1 + Math.floor(Math.random() * 2e9);
  function launch(hostSide) {
    const R = store().room;
    lastHostSide = hostSide;
    const gSide = MJ.other(hostSide);
    const forms = { [hostSide]: R.form, [gSide]: opp.form || '마상마상' };
    const base = { mode: 'online', forms, time: R.time, gid: newGid() };
    if (R.hcWho === 'host' || R.hcWho === 'guest') base.hc = { side: R.hcWho === 'host' ? hostSide : gSide, drop: R.hcDrop || 'C' };   // v4.50 접장기
    const mine = Object.assign({}, base, { mySide: hostSide, myNick: store().profile.nick, oppNick: opp.nick, oppLoadout: opp.loadout });
    const theirs = Object.assign({}, base, { mySide: gSide, myNick: opp.nick, oppNick: store().profile.nick, oppLoadout: store().loadout });
    MJ.Net.send({ t: 'start', setup: theirs });
    rematch = { me: false, opp: false };
    startGame(mine);
  }
  /* 상대 게임 버전이 4.n 이상인지 */
  function verOk(n) { const v = String((opp && opp.ver) || '0').split('.').map(Number); return v[0] > 4 || (v[0] === 4 && v[1] >= n); }
  /* v4.59 한 팀: 둘 다 초나라. 방장이 1·3·5번째, 친구가 2·4·6번째 수를 둠. 한나라는 AI (방장 기기가 계산) */
  function launchCoop() {
    const v = String(opp.ver || '0').split('.').map(Number);
    if (!(v[0] > 4 || (v[0] === 4 && v[1] >= 59))) { MJ.UI.toast(`${opp.nick}님 게임이 예전 버전이에요. 새로고침한 뒤 다시 들어와 달라고 해 주세요`, 4500); return; }
    const R = store().room, me = store().profile.nick || '방장', A = store().loadout, B = opp.loadout || A, all = MJ.Registry.list('skin', k => !k.types && !k.hidden && k.sprite);
    const L = JSON.parse(JSON.stringify(A)), used = new Set(Object.values(A.skins.cho).concat(Object.values((B.skins || {}).cho || {}))), free = all.filter(k => !used.has(k.id)), sk = (free.length ? free : all)[(Math.random() * (free.length || all.length)) | 0];
    ['C', 'E', 'A', 'P'].forEach(t => { const id = B.skins && B.skins.cho && B.skins.cho[t]; if (id && MJ.Registry.get('skin', id)) L.skins.cho[t] = id; });   // 차·마·궁은 방장, 포·상·사·졸은 친구 스킨
    if (sk) MJ.applySkinSide(L, 'han', sk.id);
    const forms = Object.keys(MJ.CONFIG.formations), bl = MJ.Registry.list('board').filter(b => !b.hidden), board = store().settings.boardRandom !== false && bl.length ? bl[(Math.random() * bl.length) | 0].id : A.board;
    const diff = R.coopDiff || 'hard', persona = R.coopPer || 'balanced', ai = `AI · ${MJ.CONFIG.difficulties[diff].name}`;
    const mk = (n, a, f) => ({ mode: 'online', mySide: 'cho', forms: { cho: R.form, han: forms[(Math.random() * forms.length) | 0] }, time: R.time, diff, persona, myNick: `${a}·${f}`, oppNick: ai, coop: { me: n, friend: f, board, loadout: L } });
    const mine = mk(0, me, opp.nick), theirs = mk(1, opp.nick, me); theirs.forms = mine.forms; mine.gid = theirs.gid = newGid();
    hostPrep({ Ls: [L], boards: [board] }, { lo: L, board }, () => { MJ.Net.send({ t: 'start', setup: theirs }); rematch = { me: false, opp: false }; startGame(mine); });
  }
  function sendSync() {
    const st = MJ.Game.state();
    if (!st || !opp) return;
    const theirs = st.coop ? Object.assign({}, st.setup, { myNick: `${opp.nick}·${store().profile.nick}`, coop: Object.assign({}, st.setup.coop, { me: 1 - st.setup.coop.me, friend: store().profile.nick || '방장' }) }) : Object.assign({}, st.setup, {
      mySide: MJ.other(st.mySide), myNick: opp.nick, oppNick: store().profile.nick, oppLoadout: store().loadout,
    });
    MJ.Net.send({ t: 'sync', setup: theirs, moves: MJ.Game.moveList() });
  }

  function startGame(setup, moves) {
    inGame = true; between = false;
    if (MJ.SkinPick) MJ.SkinPick.close();
    hideWait();
    MJ.FirstMove.close();
    MJ.UI.closeModal();
    MJ.Game.start(setup, { replay: moves });
    setTimeout(saveSession, 0);
  }

  function requestRematch() {
    if (oppLeft) { MJ.UI.toast('상대가 나가서 재대결할 수 없어요'); return; }
    rematch.me = true; rmEmit();
    MJ.Net.send({ t: 'rematch' });
    if (!rematch.opp) MJ.UI.toast('재대결을 신청했어요. 상대를 기다리는 중…', 3000);
    tryRematch();
  }
  function tryRematch() {
    if (rematch.me && rematch.opp && !between && MJ.Net.role() === 'host') hostStart();
  }
  function desync() { if (MJ.Net.role() === 'host') sendSync(); else MJ.Net.send({ t: 'sync-req' }); }

  function leave() {
    clearTimeout(rejoinT); clearSession(); pillOff(); inGame = false; closePrep();
    MJ.Net.send({ t: 'bye' });
    setTimeout(() => MJ.Net.leave(), 150);
    opp = null; roomInfo = null; inGame = false; between = false; view = 'home'; oppLeft = false; oppLost = false; rematch = { me: false, opp: false };
    MJ.Chat.reset();
  }
  function leaveToMenu() { MJ.Game.stopTimer(); leave(); MJ.UI.show('menu'); }

  /* ---------- 화면 ---------- */
  function open() {
    if (awayUntil) { awayUntil = 0; clearInterval(pillT); const pp = document.getElementById('roomPill'); if (pp) pp.remove(); MJ.UI.closeModal(); }
    MJ.UI.show('multi');
    if (!MJ.Net.role()) view = 'home';
    inGame = false;
    render();
    MJ.Net.loadLib().catch(e => MJ.UI.toast(e.message, 4000));
  }

  const KK_SVG = '<svg class="kk" viewBox="0 0 26 24"><path fill="#191919" d="M13 1C6.4 1 1 5.2 1 10.4c0 3.3 2.2 6.2 5.6 7.9l-1.2 4.4c-.1.4.3.7.7.5l5.2-3.5c.6.1 1.1.1 1.7.1 6.6 0 12-4.2 12-9.4S19.6 1 13 1z"/></svg>';
  let autoShareFailed = false, joinedFlash = false;

  /* 방 만들기 (+ 바로 카톡 초대) */
  async function createRoom(then) {
    view = 'connecting'; render();
    try {
      await MJ.Net.host(); view = 'host'; opp = null; autoShareFailed = false; render();
      if (then === 'kakao') {
        const ok = await MJ.Invite.share(MJ.Net.code(), { auto: true });
        if (!ok) { autoShareFailed = true; render(); MJ.UI.toast('👇 카카오톡 버튼을 눌러 초대를 보내세요', 3000); }
      } else if (then === 'copy') MJ.Invite.copy(MJ.Net.code());
    } catch (e) { view = 'home'; render(); }
  }
  async function joinRoom(code) {
    code = MJ.Invite.parseCode(code);
    if (!code) { MJ.UI.toast('코드 숫자 4자리를 입력하세요'); return; }
    view = 'connecting'; render();
    try { await MJ.Net.join(code); view = 'guest'; render(); MJ.UI.toast('✅ 방에 들어왔어요!'); }
    catch (e) {
      view = 'home'; render(); MJ.UI.toast(e.message || '방에 참가하지 못했어요', 3500);
      const ci = document.querySelector('.code-boxes input'); if (ci) { ci.value = code; ci.dispatchEvent(new Event('input')); }
    }
  }

  function kingOf(loadout, side) {
    const id = loadout && loadout.kings && loadout.kings[side];
    return MJ.Registry.get('king', id) || MJ.Registry.first('king');
  }

  function render() {
    const body = $('#multiBody');
    if (!body || MJ.UI.current() !== 'multi') return;
    body.innerHTML = '';
    const P = store().profile, R = store().room;
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const label = (t, to) => (to || body).appendChild(el('div', 'label', t));
    const forms = Object.keys(MJ.CONFIG.formations).map(f => ({ v: f, label: f }));
    const busy = view === 'connecting';
    const m = store().multiStats;

    if (view === 'home' || view === 'connecting') {
      /* 내 이름 */
      const me = el('div', 'lb-me');
      me.appendChild(el('span', 'avatar', '🙂'));
      const nick = el('input'); nick.value = P.nick; nick.maxLength = 12; nick.placeholder = '닉네임';
      nick.onchange = () => { P.nick = nick.value.replace(/[<>&"]/g, '').trim().slice(0, 12) || P.nick; nick.value = P.nick; MJ.Store.save(); };
      me.appendChild(nick);
      me.appendChild(el('small', '', `${m.win}승 ${m.lose}패 ✎`));
      body.appendChild(me);

      /* 초대하기 */
      const c1 = el('div', 'lb-card');
      c1.appendChild(el('h3', '', '⚔️ 친구와 1:1 대결'));
      c1.appendChild(el('p', '', '버튼 한 번이면 방이 만들어지고 카카오톡이 열려요.<br>친구가 링크를 누르면 바로 이 방으로 들어와요.'));
      c1.appendChild(el('div', 'lb-step', '<span>① 카톡 보내기</span><span>② 친구 입장</span><span>③ 대국 시작</span>'));
      const kk = el('button', 'btn kakao', busy ? '⏳ 방 만드는 중…' : KK_SVG + '<span>카카오톡으로 초대</span>');
      kk.disabled = busy; kk.onclick = () => createRoom('kakao');
      c1.appendChild(kk);
      const row = el('div', 'sub-row');
      const b1 = el('button', 'btn lacq', '🏠 방만 만들기'); b1.disabled = busy; b1.onclick = () => createRoom();
      const b2 = el('button', 'btn lacq', '🔗 초대 메시지 복사'); b2.disabled = busy; b2.onclick = () => createRoom('copy');
      row.appendChild(b1); row.appendChild(b2); c1.appendChild(row);
      body.appendChild(c1);

      /* v4.71 한 팀으로 AI와 (협동전) */
      const cc = el('div', 'lb-card coop'), room = k => { R.kind = k; MJ.Store.save(); };
      cc.appendChild(el('h3', '', '🤝 협동전 · 친구와 한 팀'));
      cc.appendChild(el('p', '', '서로 다른 폰으로 <b>나 한 번 → AI → 친구 한 번 → AI</b> 순서로 둬요.<br>친구 차례에는 <b>훈수</b>로 판에 길을 그려 주거나, 칸을 눌러 “여기!”를 보낼 수 있어요.'));
      const cr = el('div', 'sub-row');
      const k1 = el('button', 'btn kakao', busy ? '⏳ 방 만드는 중…' : KK_SVG + '<span>카톡으로 초대</span>'); k1.disabled = busy; k1.onclick = () => { room('coop'); createRoom('kakao'); };
      const k2 = el('button', 'btn lacq', '🤝 협동 방 만들기'); k2.disabled = busy; k2.onclick = () => { room('coop'); createRoom(); };
      cr.appendChild(k1); cr.appendChild(k2); cc.appendChild(cr); body.appendChild(cc);
      [kk, b1, b2].forEach(b => { const f = b.onclick; b.onclick = () => { room('vs'); f(); }; });

      body.appendChild(el('div', 'lb-or', '초대를 받았나요?'));

      /* 코드로 참가 */
      const c2 = el('div', 'lb-card');
      c2.appendChild(el('h3', '', '🚪 코드로 참가'));
      c2.appendChild(el('p', '', '카톡 메시지를 통째로 붙여넣어도 코드를 알아서 찾아요.'));
      const boxes = el('div', 'code-boxes');
      const N = MJ.NET_CONFIG.codeLen, cells = [];
      boxes.style.gridTemplateColumns = 'repeat(' + N + ', 1fr)';
      boxes.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
      for (let i = 0; i < N; i++) { const c = el('div', 'cb'); cells.push(c); boxes.appendChild(c); }
      const inp = el('input'); inp.maxLength = 200; inp.autocomplete = 'off'; inp.inputMode = /^[0-9]+$/.test(MJ.NET_CONFIG.codeChars) ? 'numeric' : 'text'; inp.setAttribute('pattern', '[0-9]*');
      const paint = () => {
        const v = inp.value;
        cells.forEach((c, i) => { c.textContent = v[i] || ''; c.classList.toggle('fill', !!v[i]); c.classList.toggle('cur', i === Math.min(v.length, N - 1) && document.activeElement === inp); });
      };
      inp.oninput = () => {
        const raw = inp.value;
        const found = raw.length > N ? MJ.Invite.parseCode(raw) : null;
        inp.value = found || [...raw].filter(ch => MJ.NET_CONFIG.codeChars.includes(ch)).join('').slice(0, N);
        paint();
        if (inp.value.length === N && found) joinRoom(inp.value); // 메시지 붙여넣기 → 바로 참가
      };
      inp.onfocus = paint; inp.onblur = paint;
      inp.onkeydown = e => { if (e.key === 'Enter') joinRoom(inp.value); };
      boxes.appendChild(inp); c2.appendChild(boxes); paint();
      const jr = el('div', 'join-row');
      const pst = el('button', 'btn lacq', '📋 붙여넣기'); pst.disabled = busy;
      pst.onclick = async () => {
        try {
          const t = await navigator.clipboard.readText();
          const code = MJ.Invite.parseCode(t);
          if (!code) { MJ.UI.toast('복사한 내용에서 코드를 못 찾았어요'); return; }
          inp.value = code; paint(); joinRoom(code);
        } catch (e) { inp.focus(); MJ.UI.toast('칸을 길게 눌러 붙여넣기 하세요'); }
      };
      const go = el('button', 'btn gold-btn', busy ? '⏳ 연결 중…' : '참가하기'); go.disabled = busy;
      go.onclick = () => joinRoom(inp.value);
      jr.appendChild(pst); jr.appendChild(go); c2.appendChild(jr);
      body.appendChild(c2);

      const vs = Object.entries(m.vs).slice(-4).map(([n, r]) => `${esc(n)} ${r.win}승 ${r.lose}패`).join(' · ');
      body.appendChild(el('div', 'lb-stats', `멀티 전적 ${m.played}판 ${m.win}승 ${m.lose}패${vs ? '<br>' + vs : ''}<br>💡 서로의 왕·기물 스킨이 상대 화면에도 보여요`));
      return;
    }

    /* ---------- 대기실 ---------- */
    const code = MJ.Net.code() || '';
    const tk = el('div', 'ticket');
    tk.appendChild(el('div', 'tl', 'ROOM CODE · 방 코드'));
    const dg = el('div', 'digits', code.split('').map(c => `<span>${esc(c)}</span>`).join(''));
    dg.onclick = async () => { try { await navigator.clipboard.writeText(code); MJ.UI.toast('코드를 복사했어요'); } catch (e) {} };
    tk.appendChild(dg);
    tk.appendChild(el('div', 'tap', '코드를 누르면 복사돼요'));
    if (!opp) tk.appendChild(el('div', 'wait', (view === 'host' ? '친구를 기다리는 중' : (MJ.Net.connected() ? '방장 정보를 받는 중' : '연결 중')) + ' <span class="dots"><i></i><i></i><i></i></span>'));
    body.appendChild(tk);

    if (view === 'host' && !opp) {
      const kk = el('button', 'btn kakao' + (autoShareFailed ? ' pulse' : ''), KK_SVG + '<span>카카오톡으로 초대 보내기</span>');
      kk.style.marginTop = '12px';
      kk.onclick = () => { autoShareFailed = false; kk.classList.remove('pulse'); MJ.Invite.share(code); };
      body.appendChild(kk);
      const row = el('div', 'sub-row');
      const cp = el('button', 'btn lacq', '🔗 메시지 복사'); cp.onclick = () => MJ.Invite.copy(code);
      const ot = el('button', 'btn lacq', '📤 다른 앱 공유'); ot.onclick = () => MJ.Invite.shareOther(code);
      row.appendChild(cp); row.appendChild(ot); body.appendChild(row);
    }

    /* 선수 */
    const mySide = view === 'host' ? (R.side === 'han' ? 'han' : 'cho')
      : (roomInfo && roomInfo.side !== 'random' ? MJ.other(roomInfo.side) : 'han');
    const vsBox = el('div', 'room-vs');
    vsBox.appendChild(playerChip(P.nick + ' (나)', view === 'host' ? '👑 방장' : '참가자', true, false, kingOf(store().loadout, mySide), mySide));
    vsBox.appendChild(el('div', 'vs-mark small', 'VS'));
    const oSide = MJ.other(mySide);
    const oc = opp
      ? playerChip(opp.nick, view === 'host' ? '참가자' : '👑 방장', MJ.Net.connected(), false, kingOf(opp.loadout, oSide), oSide)
      : playerChip('대기 중…', '초대를 보내 주세요', false, true);
    if (opp && joinedFlash) { oc.classList.add('joined'); joinedFlash = false; }
    vsBox.appendChild(oc);
    body.appendChild(vsBox);

    const sec = el('div', 'lb-sec');
    const coop = (view === 'host' ? R.kind : roomInfo && roomInfo.kind) === 'coop';
    if (coop) { const vm = vsBox.querySelector('.vs-mark'); if (vm) vm.textContent = '🤝'; }
    const coopNote = () => el('div', 'coop-note', '🤝 <b>둘이 한 편</b>이 되어 AI와 겨뤄요. 우리 팀은 초나라이고 <b>방장 → 친구 → 방장</b> 순서로 한 수씩 번갈아 둬요.<br>👉 친구 차례에 판을 누르면 그 자리에 “여기!” 표시가 뜨고, <b>훈수</b>를 누르면 길을 그려 줄 수 있어요.');
    if (view === 'host') { label('무엇을 할까요?', sec); sec.appendChild(MJ.UI.seg([{ v: 'vs', label: '⚔️ 서로 대결' }, { v: 'coop', label: '🤝 한 팀으로 AI와' }], R.kind || 'vs', v => { R.kind = v; MJ.Store.save(); sendRoom(); render(); })); }
    if (view === 'host' && coop) {
      sec.appendChild(coopNote());
      const D = MJ.CONFIG.difficulties, P = MJ.CONFIG.personas;
      label('AI 난이도', sec); const ds = MJ.UI.seg(Object.entries(D).filter(([k]) => k !== 'practice').map(([k, d]) => ({ v: k, label: d.name })), R.coopDiff || 'hard', v => { R.coopDiff = v; MJ.Store.save(); sendRoom(); }); ds.classList.add('wrap'); sec.appendChild(ds);
      label('AI 성격', sec); const ps = MJ.UI.seg(Object.entries(P).map(([k, d]) => ({ v: k, label: d.icon + ' ' + d.name })), R.coopPer || 'balanced', v => { R.coopPer = v; MJ.Store.save(); sendRoom(); }); ps.classList.add('wrap'); sec.appendChild(ps);
      label('우리 팀 차림', sec); sec.appendChild(MJ.UI.seg(forms, R.form, v => { R.form = v; MJ.Store.save(); sendRoom(); }));
      label('한 수 제한시간', sec); sec.appendChild(MJ.UI.seg(MJ.CONFIG.timeLimits.map(t => ({ v: t, label: MJ.timeLabel(t) })), R.time, v => { R.time = v; MJ.Store.save(); sendRoom(); }));
      body.appendChild(sec);
      const go = el('button', 'btn primary big', opp ? '🤝 같이 시작' : '⏳ 친구가 들어오면 시작할 수 있어요'); go.disabled = !opp; go.onclick = () => hostStart(); body.appendChild(go);
    } else if (view === 'host') {
      label('진영', sec);
      sec.appendChild(el('div', 'hint-line fm-note', '⚔️ 대국마다 <b>선공 정하기</b> 미니게임(장기알 던지기·가위바위보·풍선·보물 상자·기물 경주 등 짧고 쉬운 90가지, 3판 2선승)에서 이긴 사람이 진영을 골라요'));
      label('내 차림', sec);
      sec.appendChild(MJ.UI.seg(forms, R.form, v => { R.form = v; MJ.Store.save(); sendRoom(); }));
      label('한 수 제한시간', sec);
      sec.appendChild(MJ.UI.seg(MJ.CONFIG.timeLimits.map(t => ({ v: t, label: MJ.timeLabel(t) })), R.time, v => { R.time = v; MJ.Store.save(); sendRoom(); }));
      // v4.50 접장기 (방장이 정함)
      label('접장기 (실력 차 맞추기)', sec);
      const hcBox = el('div');
      const drawHc = () => {
        hcBox.innerHTML = '';
        if ((R.hcWho || 'none') === 'none') return;
        hcBox.appendChild(el('div', 'label', '빼고 시작할 기물'));
        const ds = MJ.UI.seg(MJ.CONFIG.handicaps, R.hcDrop || 'C', v => { R.hcDrop = v; MJ.Store.save(); sendRoom(); });
        ds.classList.add('wrap'); hcBox.appendChild(ds);
      };
      sec.appendChild(MJ.UI.seg([{ v: 'none', label: '없음' }, { v: 'host', label: '내가 접기' }, { v: 'guest', label: '친구가 접기' }], R.hcWho || 'none',
        v => { R.hcWho = v; MJ.Store.save(); sendRoom(); drawHc(); }));
      sec.appendChild(hcBox); drawHc();
      if (opp) sec.appendChild(el('div', 'hint-line', `상대 차림: ${esc(opp.form || '마상마상')}`));
      body.appendChild(sec);
      const go = el('button', 'btn primary big', opp ? '⚔️ 대국 시작' : '⏳ 친구가 들어오면 시작할 수 있어요');
      go.disabled = !opp;
      go.onclick = () => hostStart(false);
      body.appendChild(go);
    } else {
      if (roomInfo && coop) { sec.appendChild(coopNote()); const D = MJ.CONFIG.difficulties[roomInfo.coopDiff] || {}, P = MJ.CONFIG.personas[roomInfo.coopPer] || {}; sec.appendChild(el('div', 'hint-line', `AI: ${D.name || ''} · ${P.name || ''} · 제한시간: ${MJ.timeLabel(roomInfo.time)}`)); }
      else if (roomInfo) {
        sec.appendChild(el('div', 'hint-line', `진영: 선공 정하기 미니게임으로 · 제한시간: ${MJ.timeLabel(roomInfo.time)}`
          + (roomInfo.hcWho === 'host' || roomInfo.hcWho === 'guest' ? ` · 접장기: ${roomInfo.hcWho === 'host' ? '방장' : '내'}가 ${((MJ.CONFIG.handicaps || []).find(h => h.v === roomInfo.hcDrop) || {}).label || ''} 빼고 시작` : '')));
      }
      if (!coop) { label('내 차림', sec);
      sec.appendChild(MJ.UI.seg(forms, R.form, v => { R.form = v; MJ.Store.save(); MJ.Net.send({ t: 'guest-form', form: v }); })); }
      body.appendChild(sec);
      body.appendChild(el('div', 'status-line', MJ.Net.connected() ? '⏳ 방장이 대국을 시작하기를 기다리는 중…' : '🔄 연결 중…'));
    }
    const out = el('button', 'btn ghost', '🚪 방 나가기');
    out.onclick = () => { leave(); render(); };
    body.appendChild(out);
  }

  function playerChip(name, sub, on, waiting, king, side) {
    const d = document.createElement('div');
    d.className = 'pchip' + (on ? ' on' : '') + (waiting ? ' waiting' : '');
    if (king) {
      const c = document.createElement('canvas'); c.width = 112; c.height = 112;
      try { MJ.PieceArt.portrait(c.getContext('2d'), 112, 112, king, side); } catch (e) {}
      c.style.boxShadow = `0 0 0 2px ${side === 'cho' ? '#1cffc8' : '#ff2d45'}`;
      d.appendChild(c);
    } else d.insertAdjacentHTML('beforeend', '<div class="ph">❔</div>');
    d.insertAdjacentHTML('beforeend', `<b>${esc(name)}</b><small>${esc(sub)}</small>`);
    return d;
  }

  /* 초대 링크로 들어온 경우: 바로 참가 */
  async function autoJoin(code) {
    MJ.UI.show('menu');
    MJ.UI.show('multi');
    inGame = false; view = 'connecting'; render();
    try {
      await MJ.Net.join(code);
      view = 'guest'; render();
      MJ.UI.toast('방에 참가했어요! 방장이 시작하면 대국이 시작돼요', 3000);
    } catch (e) {
      view = 'home'; render();
      const ci = document.querySelector('.code-boxes input'); if (ci) { ci.value = code; ci.dispatchEvent(new Event('input')); }
      MJ.UI.toast(e.message || '방에 참가하지 못했어요', 3500);
    }
  }

  function peerInfo() {
    const kg = (lo) => { try { return MJ.Registry.get('king', (lo && lo.kings && lo.kings.cho)) || MJ.Registry.get('king', store().loadout.kings.cho); } catch (e) { return null; } };
    return { me: { nick: store().profile.nick || '나', king: kg(store().loadout) }, opp: { nick: (opp && opp.nick) || '상대', king: kg(opp && opp.loadout) } };
  }
  function resendHello() { if (MJ.Net.connected()) MJ.Net.send({ t: 'loadout', loadout: store().loadout }); }
  /* ---------- v4.28 방 대기 중 다른 화면 쓰기 ----------
   * 방을 만들거나 들어간 뒤 뒤로 나가도 방을 15분 동안 유지 → 꾸미기·AI 대전 등 다른 걸 하다가
   * 상대가 들어오면 알림 창으로 바로 돌아감. 화면 위 '방 대기 중' 알약에서 돌아가기·닫기 */
  const KEEP_MIN = 15;
  let awayUntil = 0, pillT = 0;
  const curScreen = () => { const a = document.querySelector('.screen.active'); return a ? a.id.replace('scr-', '') : ''; };
  const isAway = () => awayUntil && curScreen() !== 'multi';
  function keepRoom() {
    awayUntil = Date.now() + KEEP_MIN * 60000;
    MJ.UI.toast(`🏠 방 ${MJ.josa(MJ.Net.code(), '을', '를')} ${KEEP_MIN}분 동안 열어 둘게요. 상대가 오면 알려 드려요!`, 3500);
    pillOn();
  }
  function pillOn() {
    let p = document.getElementById('roomPill');
    if (!p) { p = document.createElement('div'); p.id = 'roomPill'; p.className = 'room-pill';
      p.innerHTML = '<span></span><button class="rp-go">돌아가기</button><button class="rp-x">닫기</button>'; document.body.appendChild(p);
      p.querySelector('.rp-go').onclick = () => open();
      p.querySelector('.rp-x').onclick = () => MJ.UI.confirm('방 닫기', '기다리던 방을 닫을까요?', () => { leave(); MJ.UI.toast('방을 닫았어요'); }); }
    clearInterval(pillT);
    const tick = () => {
      if (!awayUntil || !MJ.Net.role() || inGame) return pillOff();
      const left = awayUntil - Date.now();
      if (left <= 0) { leave(); MJ.UI.toast('⏰ 대기 시간이 끝나 방을 닫았어요', 3500); return; }
      const scr = curScreen(); p.hidden = scr === 'multi' || (scr === 'game' && MJ.Game.state() && MJ.Game.state().mode === 'online');
      const m = Math.floor(left / 60000), sec = Math.floor(left / 1000) % 60;
      p.classList.toggle('joined', !!opp);
      p.firstChild.textContent = opp ? `🎉 ${opp.nick}님 입장! 방 ${MJ.Net.code()}` : `🏠 방 ${MJ.Net.code()} 대기 중 · ${m}:${String(sec).padStart(2, '0')}`;
    };
    tick(); pillT = setInterval(tick, 1000);
  }
  function pillOff() { awayUntil = 0; clearInterval(pillT); const p = document.getElementById('roomPill'); if (p) p.remove(); }
  function awayJoined() {
    if (!isAway()) return;
    awayUntil = Math.max(awayUntil, Date.now() + 5 * 60000);   // 상대가 기다리는 동안 5분 더
    try { MJ.Audio.sfx('win'); } catch (e) {}
    if (store().settings.vibrate && navigator.vibrate) try { navigator.vibrate([80, 60, 80, 60, 160]); } catch (e) {}
    MJ.UI.modal({
      title: '🎉 상대가 방에 들어왔어요!',
      text: `${opp.nick}님이 방 ${MJ.Net.code()}에서 기다리고 있어요. 지금 대국하러 갈까요?`,
      buttons: [
        { label: '⚔️ 지금 가기', cls: 'primary', fn: () => open() },
        { label: '⏳ 잠깐만 기다려 달라고 하기', fn: () => { MJ.Net.send({ t: 'chat', text: '잠시만요! 곧 갈게요 🙏' }); MJ.UI.toast('상대에게 "곧 갈게요"를 보냈어요'); } },
      ],
    });
  }

  return { saveSession, clearSession, offerRejoin, open, render, autoJoin, resendHello, requestRematch, rematchState, leaveToMenu, desync, peerInfo, oppVer: () => (opp ? opp.ver : ''), back: () => { if (MJ.Net.role() && !inGame && (view === 'host' || view === 'guest')) { keepRoom(); MJ.UI.back(); return; } if (MJ.Net.role()) leave(); MJ.UI.back(); } };
})();
