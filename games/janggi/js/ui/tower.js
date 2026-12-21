/* =========================================================
 * v4.50 AI 도전 탑 — 1층부터 10층까지 올라가는 혼자 하기 모드
 *  - 층마다 AI 스킨(왕 포함)·장기판·난이도·성격이 정해져 있음, 아래층은 AI가 기물을 접어 줌
 *  - 나는 언제나 초나라(먼저 둠), 내 꾸미기 그대로
 *  - 기록: Store.tower.cleared[층] = 처음 깬 시각, tries[층] = 도전 횟수
 *  - 층을 바꾸고 싶으면 FLOORS 표만 고치면 됨 (없는 스킨·판은 내 꾸미기로 대신)
 * ========================================================= */
MJ.Tower = (function () {
  const FLOORS = [
    { name: '인형의 정원',     skin: 'doll2',     board: 'spring-garden',   diff: 'practice', persona: 'balanced',   hc: 'R',  line: '살살 해 줄게요~' },
    { name: '달콤한 디저트 가게', skin: 'dessert', board: 'sakura',          diff: 'novice',   persona: 'balanced',   hc: 'H',  line: '한 입만 먹어 볼까?' },
    { name: '종이접기 공방',   skin: 'origami',   board: 'sketchbook',      diff: 'easy',     persona: 'pawnstorm',  hc: null, line: '졸을 줄지어 밀고 갑니다!' },
    { name: '핼러윈 저택',     skin: 'halloween', board: 'dokkaebi-market', diff: 'easy',     persona: 'hunter',     hc: null, line: '잡을 수 있으면 다 잡아 버릴 테다!' },
    { name: '증기 기관실',     skin: 'steampunk', board: 'steampunk',       diff: 'normal',   persona: 'defensive',  hc: null, line: '궁은 철벽이다. 실수를 기다리지.' },
    { name: '카드 왕국 연회장', skin: 'cards',     board: 'billiard',        diff: 'normal',   persona: 'trickster',  hc: null, line: '마·포로 속임수를 보여 주지.' },
    { name: '조선 설화 마을',   skin: 'joseon',    board: 'royal-court',     diff: 'normal',   persona: 'aggressive', hc: null, line: '거침없이 쳐들어가겠소!' },
    { name: '성기사의 성당',   skin: 'paladin',   board: 'heaven-palace',   diff: 'hard',     persona: 'defensive',  hc: null, line: '빛의 방패는 뚫리지 않는다.' },
    { name: '용들의 둥지',     skin: 'dragons',   board: 'fire-dragon',     diff: 'hard',     persona: 'checker',    hc: null, line: '장군! 또 장군! 숨 돌릴 틈은 없다.' },
    { name: '신수의 천궁',     skin: 'beasts',    board: 'heaven-clouds',   diff: 'master',   persona: 'aggressive', hc: null, line: '여기까지 온 자는 처음이로구나. 덤벼라!', boss: true },
  ];
  const store = () => MJ.Store.get();
  const rec = () => { const S = store(); S.tower = S.tower || {}; S.tower.cleared = S.tower.cleared || {}; S.tower.tries = S.tower.tries || {}; return S.tower; };
  const floor = n => FLOORS[n - 1] || null;
  const unlocked = n => n === 1 || !!rec().cleared[n - 1];
  const skinName = id => { const k = MJ.Registry.get('skin', id); return k ? k.name : '?'; };

  function title(n) { const f = floor(n); return f ? `🗼 ${n}층 · ${f.name}` : '대국 시작!'; }
  function boardOf(n) { const f = floor(n); return f && MJ.Registry.get('board', f.board) ? f.board : null; }
  /* AI 진영만 그 층 스킨으로 바꾼 꾸미기 (내 꾸미기는 건드리지 않음) */
  function loadout(base, setup) {
    const L = JSON.parse(JSON.stringify(base)), f = floor(setup.tower);
    const sk = f && MJ.Registry.get('skin', f.skin);
    if (sk && !sk.hidden) MJ.applySkinSide(L, MJ.other(setup.mySide || 'cho'), f.skin);
    return L;
  }

  function play(n) {
    const f = floor(n); if (!f || !unlocked(n)) return;
    const S = store(), last = S.lastSetup || {};
    const T = rec(); T.tries[n] = (T.tries[n] || 0) + 1; MJ.Store.save();
    MJ.UI.closeModal && MJ.UI.closeModal();
    MJ.Game.start({
      mode: 'ai', mySide: 'cho', diff: f.diff, persona: f.persona,
      myForm: last.myForm || '마상마상', oppForm: 'random', time: last.time || 0,
      tower: n, hcWho: f.hc ? 'opp' : 'none', hcDrop: f.hc || 'C',
    });
  }

  /* 판이 끝났을 때 game.js 가 부름 → 결과 창 버튼 */
  function result(n, win) {
    const T = rec();
    const first = win && !T.cleared[n];
    if (win && !T.cleared[n]) T.cleared[n] = Date.now();
    MJ.Store.save();
    if (first) setTimeout(() => MJ.UI.toast(n === FLOORS.length ? '🏆 AI 도전 탑 정복! 모든 층을 깼어요!' : `🗼 ${n}층 돌파! ${n + 1}층이 열렸어요`, 3200), 4200);
  }
  function endButtons(n, win, retry) {
    const out = [];
    if (win && n < FLOORS.length) out.push({ label: `⬆️ ${n + 1}층 도전`, cls: 'primary', fn: () => play(n + 1) });
    out.push({ label: win ? '🔄 이 층 다시' : '🔄 다시 도전', cls: win && n < FLOORS.length ? '' : 'primary', fn: retry });
    out.push({ label: '🗼 탑 목록', fn: () => { MJ.UI.show('menu'); open(); } });
    out.push({ label: '🏠 로비로', fn: () => MJ.UI.show('menu') });
    return out;
  }

  function open() {
    const T = rec(), done = Object.keys(T.cleared).filter(k => T.cleared[k]).length;
    const D = MJ.CONFIG.difficulties, P = MJ.CONFIG.personas;
    const node = document.createElement('div'); node.className = 'tw-list';
    let next = 0;
    for (let n = FLOORS.length; n >= 1; n--) {
      const f = FLOORS[n - 1], ok = unlocked(n), cl = !!T.cleared[n];
      if (ok && !cl && !next) next = n;
      const b = document.createElement('button');
      b.className = 'tw-floor' + (cl ? ' ok' : '') + (ok ? '' : ' lock') + (f.boss ? ' boss' : '');
      const hc = f.hc ? ` · AI가 ${(MJ.CONFIG.handicaps.find(h => h.v === f.hc) || {}).label} 접어 줌` : '';
      b.innerHTML = `<span class="tw-n">${n}<small>층</small></span>`
        + `<span class="tw-t"><b>${f.boss ? '👑 ' : ''}${f.name}</b>`
        + `<small>${skinName(f.skin)} · ${(D[f.diff] || {}).name || f.diff} · ${(P[f.persona] || {}).icon || ''} ${(P[f.persona] || {}).name || ''}${hc}</small>`
        + `<i>${ok ? '“' + f.line + '”' : '🔒 아래층을 깨면 열려요'}</i></span>`
        + `<span class="tw-s">${cl ? '✅' : ok ? '▶' : '🔒'}${T.tries[n] ? `<small>${T.tries[n]}번</small>` : ''}</span>`;
      if (ok) b.onclick = () => play(n);
      node.appendChild(b);
    }
    if (!next) for (let n = 1; n <= FLOORS.length; n++) if (unlocked(n) && !T.cleared[n]) { next = n; break; }
    MJ.UI.modal({
      cls: 'tower', title: '🗼 AI 도전 탑',
      text: `1층부터 차례로 올라가요. 층마다 다른 스킨·성격의 AI가 기다려요. 나는 초나라(먼저 둠) · 깬 층 ${done} / ${FLOORS.length}`,
      node,
      buttons: [next ? { label: `▶ ${next}층 도전`, cls: 'primary', fn: () => play(next) } : { label: '🏆 모든 층 정복!', cls: 'primary' }, { label: '닫기' }],
    });
    setTimeout(() => { const el = node.querySelector('.tw-floor:not(.lock):not(.ok)') || node.querySelector('.tw-floor.ok'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60);
  }

  return { FLOORS, open, play, result, endButtons, loadout, boardOf, title };
})();
