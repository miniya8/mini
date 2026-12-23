/* =========================================================
 * v4.50 AI 도전 탑 — 1층부터 20층까지 올라가는 (v4.59 11~20층은 층마다 특별 규칙) 혼자 하기 모드
 *  - 층마다 AI 스킨(왕 포함)·장기판·난이도·성격이 정해져 있음, 아래층은 AI가 기물을 접어 줌
 *  - 나는 언제나 초나라(먼저 둠), 내 꾸미기 그대로
 *  - 기록: Store.tower.cleared[층] = 처음 깬 시각, tries[층] = 도전 횟수
 *  - rule: text(보여 줄 말) · skills·ms(AI 스킬과 충전되는 수) · extra([기물, 칸]…AI 기물 추가) · first:'ai'(AI가 먼저) · late(시간 초과 몇 번이면 패배) · time(한 수 초) · noHints(이동 칸 표시 없음) · noSkill(내 스킬 없음) · within(몇 수 안에 이기기) · D(난이도 덮어쓰기)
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
    { name: '기동병기 격납고',  skin: 'gundam',    board: 'circuit',         diff: 'normal',   persona: 'aggressive', hc: null, line: '모든 스킬, 빠르게 충전 중이다.', rule: { text: 'AI가 스킬을 빨리 충전해요', skills: ['firebomb', 'freeze', 'shield', 'haste'], ms: [12, 30, 48, 66] } },
    { name: '올림포스 신전',   skin: 'greek',     board: 'stone-dragon',    diff: 'normal',   persona: 'checker',    hc: null, line: '신들은 기다려 주지 않는다.', rule: { text: '한 수 20초 · 시간 초과 3번이면 패배', time: 20, late: 3 } },
    { name: '먹방 대회장',     skin: 'mukbang',   board: 'arcade',          diff: 'normal',   persona: 'hunter',     hc: null, line: '우리 편은 곱빼기야!', rule: { text: 'AI 병이 둘 더 있어요', extra: [['P', 28], ['P', 34]] } },
    { name: '챔피언 결승전',   skin: 'soccer2',   board: 'season-summer',   diff: 'hard',     persona: 'pawnstorm',  hc: null, line: '킥오프는 우리가 한다!', rule: { text: 'AI가 먼저 둬요', first: 'ai' } },
    { name: '저주받은 결계',   skin: 'jujutsu',   board: 'lava-forge',      diff: 'hard',     persona: 'trickster',  hc: null, line: '내 영역에 들어온 걸 환영한다.', boss: true, rule: { text: 'AI 전용 스킬 4종 · 빠른 충전', skills: ['rewind', 'recruit', 'gust', 'promote'], ms: [14, 32, 50, 68] } },
    { name: '9회말 야구장',    skin: 'base2',     board: 'season-spring',   diff: 'hard',     persona: 'balanced',   hc: null, line: '사인은 안 알려 주지!', rule: { text: '이동할 수 있는 칸이 안 보여요', noHints: true } },
    { name: '귀신 사냥꾼의 숲', skin: 'demon',     board: 'moon-sakura',     diff: 'hard',     persona: 'defensive',  hc: null, line: '해가 뜨기 전까지만 버티면 된다.', rule: { text: '120수 안에 이겨야 해요', within: 120 } },
    { name: '눈 내리는 성탄 마을', skin: 'xmas',   board: 'snow-glacier',    diff: 'hard',     persona: 'hunter',     hc: null, line: '선물로 마를 하나 더 받았지!', rule: { text: 'AI 마가 하나 더 · 한 수 30초, 초과 3번이면 패배', extra: [['H', 22]], time: 30, late: 3 } },
    { name: '멈추지 않는 시계탑', skin: 'clockwork', board: 'steampunk',     diff: 'master',   persona: 'balanced',   hc: null, line: '태엽은 나만 감을 수 있다.', rule: { text: '내 스킬은 못 쓰고 AI가 먼저 둬요', noSkill: true, first: 'ai' } },
    { name: '별자리의 왕좌',   skin: 'zodiac',    board: 'sky-whale',       diff: 'master',   persona: 'aggressive', hc: null, line: '별들이 너의 마지막 수를 지켜본다.', boss: true, rule: { text: 'AI가 더 오래 생각하고 스킬도 빨리 써요', skills: ['rewind', 'firebomb', 'shield', 'recruit'], ms: [20, 44, 68, 92], D: { timeMs: 4500, depth: 40 } } },
  ];
  const store = () => MJ.Store.get();
  const rec = () => { const S = store(); S.tower = S.tower || {}; S.tower.cleared = S.tower.cleared || {}; S.tower.tries = S.tower.tries || {}; return S.tower; };
  const floor = n => FLOORS[n - 1] || null;
  const unlocked = n => n === 1 || !!rec().cleared[n - 1];
  const skinName = id => { const k = MJ.Registry.get('skin', id); return k ? k.name : '?'; };

  function title(n) { const f = floor(n); return f ? `🗼 ${n}층 · ${f.name}` : '대국 시작!'; }
  function boardOf(n) { const f = floor(n); return f && MJ.Registry.get('board', f.board) ? f.board : null; }
  const ruleOf = n => (floor(n) || {}).rule || null;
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
      myForm: last.myForm || '마상마상', oppForm: 'random', time: (f.rule && f.rule.time) || last.time || 0,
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
        + (f.rule ? `<em class="tw-rule">📜 ${f.rule.text}</em>` : '')
        + `<i>${ok ? '“' + f.line + '”' : '🔒 아래층을 깨면 열려요'}</i></span>`
        + `<span class="tw-s">${cl ? '✅' : ok ? '▶' : '🔒'}${T.tries[n] ? `<small>${T.tries[n]}번</small>` : ''}</span>`;
      if (MJ.HeroArt) MJ.HeroArt.floor(b, f.skin);   // v4.73 층마다 그 스킨의 배경과 왕
      if (ok) b.onclick = () => play(n);
      node.appendChild(b);
    }
    if (!next) for (let n = 1; n <= FLOORS.length; n++) if (unlocked(n) && !T.cleared[n]) { next = n; break; }
    MJ.UI.modal({
      cls: 'tower', title: '🗼 AI 도전 탑',
      text: `1층부터 차례로 올라가요. 층마다 다른 스킨·성격의 AI가 기다리고, 11층부터는 특별 규칙이 붙어요. 나는 초나라(먼저 둠) · 깬 층 ${done} / ${FLOORS.length}`,
      node,
      buttons: [next ? { label: `▶ ${next}층 도전`, cls: 'primary', fn: () => play(next) } : { label: '🏆 모든 층 정복!', cls: 'primary' }, { label: '닫기' }],
    });
    setTimeout(() => { const el = node.querySelector('.tw-floor:not(.lock):not(.ok)') || node.querySelector('.tw-floor.ok'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60);
  }

  return { FLOORS, open, play, result, endButtons, loadout, boardOf, ruleOf, title };
})();
