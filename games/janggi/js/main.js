/* =========================================================
 * 부팅 + 버튼 연결
 * 버튼에 data-act="이름" 을 달고 아래 ACTIONS 에 함수 추가하면 동작합니다.
 * ========================================================= */
(function () {
  const ACTIONS = {
    'enter': () => { MJ.Audio.unlock(); if (MJ.Store.get().settings.fullscreen) MJ.fullscreen(true); MJ.UI.show('menu'); },
    'resume': () => MJ.Game.resume(),
    'resume-end': () => MJ.UI.modal({ title: '🏳 대국 종료', text: '저장된 대국을 지울까요? 다시 이어서 둘 수 없어요.', buttons: [{ label: '종료하기', cls: 'danger', fn: () => dropResume() }, { label: '취소' }] }),
    'multi': () => MJ.Lobby.open(),
    'puzzle': () => MJ.PuzzleUI.open(),
    'tower': () => MJ.Tower.open(),   // v4.50 AI 도전 탑
    'multi-back': () => MJ.Lobby.back(),
    'help': () => MJ.UI.help(),
    'chat': () => MJ.Chat.toggle(),
    'emote': () => MJ.Game.emotePanel(),
    'nick': () => MJ.UI.editNick(),
    'setup-ai': () => MJ.UI.openSetup('ai'),
    'setup-local': () => MJ.UI.openSetup('local'),
    'custom': () => MJ.UI.openCustom(),
    'settings': () => MJ.UI.openSettings(),
    'back': () => MJ.UI.back(),
    'custom-reset': () => MJ.UI.confirm('꾸미기 초기화', '장기판·왕·기물 스킨을 기본으로 되돌릴까요?', MJ.UI.resetCustom),
    'start': () => {   // v4.20: 대국 시작 전에 기물 스킨 고르기 창 (설정에서 끌 수 있음)
      MJ.Store.save();
      const S0 = MJ.Store.get(), setup = S0.lastSetup;
      if (S0.settings.skinPickStart === false || !MJ.SkinPick) return MJ.Game.start(setup);
      const mine = setup.mode === 'local' ? 'cho' : (setup.mySide || 'cho');
      MJ.SkinPick.open({ sides: ['cho', 'han'], focus: mine, okLabel: '⚔️ 이대로 대국 시작', cancel: true, onDone: () => MJ.Game.start(setup) });
    },
    'undo': () => MJ.Game.undo(),
    'hunsu': () => MJ.Hunsu.press(),
    'pass': () => MJ.Game.pass(),
    'resign': () => MJ.Game.resign(),
    'game-menu': () => MJ.Game.menu(),
    'custom-random': () => MJ.UI.randomCustom(),
    'dex': () => MJ.UI.openDex(),
  };
  MJ.ACTIONS = ACTIONS; // 외부 팩에서 MJ.ACTIONS.myAction = fn 으로 확장 가능

  /* 전체화면 (안드로이드 크롬 등 지원 브라우저만) */
  MJ.fullscreen = function (on) {
    const d = document, el = d.documentElement;
    try {
      if (on && !d.fullscreenElement && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      if (!on && d.fullscreenElement && d.exitFullscreen) d.exitFullscreen().catch(() => {});
    } catch (e) {}
  };

  function boot() {
    MJ.Store.load();
    MJ.Style.applyTeamColors();
    MJ.Icons.mount(document);
    MJ.UI.init();
    MJ.Game.init();
    MJ.Chat.init();
    MJ.Spectacle.init();
    MJ.Audio.bind(); MJ.Env.bind();   // v4.53 메뉴 음악·환경 소리
    if (MJ.Ambient) MJ.Ambient.init();
    if (MJ.Bgs) MJ.Bgs.init();   // v4.65 화면별 배경 그림
    if (MJ.Scene) MJ.Scene.init();   // v4.53 오프닝·살아 있는 메뉴
    MJ.Audio.preload();
    MJ.Preload.init();   // v4.65 그림 한 번에 받기 버튼 · 받다 멈춘 것 이어서

    document.addEventListener('click', e => {
      let b = e.target.closest('[data-act]');
      if (b && b.dataset.act === 'resume' && e.clientX) { const p = document.elementFromPoint(e.clientX, e.clientY), q = p && p.closest('.nt-end'); if (q) b = q; }   // 살짝 밀려 눌려도 '종료'는 종료로
      if (!b) return;
      const fn = ACTIONS[b.dataset.act];
      if (fn) { MJ.Audio.sfx('button'); fn(); }
    });
    // 첫 터치에 오디오 시작 (모바일 정책)
    const unlock = () => { MJ.Audio.unlock(); window.removeEventListener('pointerdown', unlock); };
    window.addEventListener('pointerdown', unlock);

    let rt = null;
    // 실제 보이는 높이를 CSS 에 알려 줌 (카카오톡·네이버 등 앱 안 브라우저는 100vh/100dvh 가 화면보다 커서 아래가 잘림)
    // 아래 여백: 설정값(자동이면 카카오톡 안에서만 도구 막대 높이만큼) — 카카오톡은 보이는 높이를 실제보다 크게 알려 줄 때가 있음
    // 화면에 실제로 보이는 높이: 고정 위치 막대(위0~아래0)의 높이가 가장 정확 (화면을 돌린 직후 innerHeight 가 늦게 바뀌는 앱 안 브라우저 대비)
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;bottom:0;width:1px;pointer-events:none;visibility:hidden;z-index:-1';
    document.body.appendChild(probe);
    const setH = () => {
      const vv = window.visualViewport, ih = window.innerHeight || document.documentElement.clientHeight;
      const typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      let h = ih;
      if (probe.offsetHeight > 200) h = Math.min(h, probe.offsetHeight);
      if (vv && vv.height > 200 && vv.height < h && !typing) h = vv.height;   // 글자 입력 중(키보드)엔 줄이지 않음
      const w = (vv && vv.width) || window.innerWidth;
      const land = w > h * 1.05;
      document.documentElement.classList.toggle('wide', land);                 // 가로(폴드 펼친 화면 가로 포함): 판 왼쪽 · 메뉴 오른쪽
      document.documentElement.classList.toggle('short', land && h < 520);      // 가로로 눕혀 높이가 낮은 화면: 더 촘촘하게
      const bi = (MJ.Store.get().settings || {}).bottomInset;
      const kb = (bi === undefined || bi === 'auto') ? (window.MJ_IN_KAKAO ? (land ? 40 : 56) : 0) : (+bi || 0);
      h = Math.round(h - kb);
      if (h > 160) document.documentElement.style.setProperty('--app-h', h + 'px');
    };
    MJ.fitHeight = () => { setH(); MJ.emit('resize'); };
    setH(); [300, 1000, 2500].forEach(t => setTimeout(() => { setH(); MJ.emit('resize'); }, t));
    const onResize = () => { setH(); clearTimeout(rt); rt = setTimeout(() => MJ.emit('resize'), 120); };
    // 화면 회전: 앱 안 브라우저는 크기가 몇 번에 걸쳐 바뀌므로 여러 번 다시 잼
    const onRotate = () => [80, 250, 500, 900, 1500, 2500].forEach(t => setTimeout(() => { setH(); MJ.emit('resize'); }, t));
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onRotate);
    if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', onRotate);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onResize);
    // 휴대폰: 길게 누르기 메뉴 / 핀치 확대 막기
    document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
    document.addEventListener('gesturestart', e => e.preventDefault());
    // (더블탭 확대는 CSS touch-action: manipulation 으로 막음)
    // 링크로 들어오면 바로 멀티 참가 (?room=CODE)
    // 카카오톡 안에서도 그대로 방에 들어감 (기본 브라우저로 넘기면 게임 주소가 열리지 않아서 넘기지 않음)
    const linked = MJ.Invite && MJ.Invite.checkLink();
    // 꺼졌던 멀티 대국 이어하기 → 없으면 v4.50 AI·2인·탑 대국 이어하기 창
    if (!linked) setTimeout(() => { if (MJ.Lobby && MJ.Lobby.offerRejoin()) return; offerResume(); }, 900);
    if (window.MJ_IN_KAKAO) kakaoTip();
    // 안드로이드 뒤로가기 대신 화면 내 뒤로
    document.addEventListener('visibilitychange', () => { if (document.hidden) MJ.Audio.pauseBgm(); else if (MJ.Audio.isUnlocked()) MJ.Audio.resumeBgm(); });

    MJ.Audio.autoScan();
    MJ.Assets.preloadLoadout(MJ.Store.get().loadout);
    MJ.on('loadout', () => MJ.Assets.preloadLoadout(MJ.Store.get().loadout));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { MJ.emit('resize'); MJ.UI.refreshMenu(); });
  }

  /* v4.50 앱을 다시 열면 하던 판을 바로 이어서 할지 물어봄 (메뉴 위쪽 '이어하기'도 그대로 있음) */
  /* v4.71 하던 대국을 끝냄: 저장된 판을 지워 다시 묻지 않음 */
  function dropResume() { MJ.Store.get().resume = null; MJ.Store.save(); MJ.UI.refreshMenu(); MJ.UI.toast('하던 대국을 끝냈어요'); }
  function offerResume() {
    const R0 = MJ.Store.get().resume;
    if (!R0 || !R0.setup || R0.asked || document.body.classList.contains('modal-open')) return;
    R0.asked = 1; MJ.Store.save();   // v4.71 같은 대국은 한 번만 물어봄 (그 뒤에는 메뉴 위 '이어하기' 줄에서)
    const mins = Math.max(1, Math.round((Date.now() - (R0.at || Date.now())) / 60000));
    const ago = mins < 60 ? `${mins}분 전` : mins < 1440 ? `${Math.round(mins / 60)}시간 전` : `${Math.round(mins / 1440)}일 전`;
    const what = R0.setup.tower ? `AI 도전 탑 ${R0.setup.tower}층` : R0.setup.mode === 'ai' ? 'AI 대전' : '2인 대전';
    MJ.UI.modal({
      title: '▶ 하던 대국이 있어요',
      text: `${what} · ${R0.ply || 0}수째 (${ago}). 이어서 둘까요?`,
      buttons: [
        { label: '▶ 이어서 두기', cls: 'primary', fn: () => { MJ.Audio.unlock(); MJ.Game.resume(); } },
        { label: '🏳 종료하기 (기록 지움)', cls: 'danger', fn: () => dropResume() },
        { label: '나중에', fn: () => {} },
      ],
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* 카카오톡 안 첫 실행 때 한 번만: 화면이 그래도 잘리면 설정에서 아래 여백을 늘리라고 알려 줌 */
function kakaoTip() {
  try { if (localStorage.getItem('mj-kakao-tip')) return; localStorage.setItem('mj-kakao-tip', '1'); } catch (e) { return; }
  setTimeout(() => MJ.UI && MJ.UI.toast && MJ.UI.toast('카카오톡 화면에 맞췄어요 · 아래가 잘리면 설정 → 📏 화면 아래 여백'), 2500);
}

/* v4.74 앱 저장소(sw.js) 켜기: 다음부터 인터넷을 기다리지 않고 바로 켜짐 */
(function () {
  if (!('serviceWorker' in navigator) || window.top !== window || !(location.protocol === 'https:' || /[?&]sw=1/.test(location.search))) return;
  window.addEventListener('load', () => setTimeout(() => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then(r => {
      const L = [...document.querySelectorAll('script[src*="?v="],link[rel=stylesheet][href*="?v="]')].map(n => n.src || n.href).filter(u => u.startsWith(location.origin)).concat(new URL('js/ui/tween_worker.js?v=' + MJ.CONFIG.version, location.href).href);
      if (r.active) r.active.postMessage({ keep: L });
    }).catch(() => {});
  }, 2500));
})();
