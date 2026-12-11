/* =========================================================
 * 이모트 (v4.2) — 종류 대폭 확장 · 크기 3~4배 · 조롱/농락 이펙트
 *  - 탭: 조롱 · 던지기 · 도발 · 반응 · 문구
 *  - 던지기: 내 궁 → 상대 궁으로 날아가 '철퍼덕' (토마토·계란·똥·슬리퍼…)
 *  - 모든 이펙트는 잠깐(약 2.5초) 보였다 사라지고, 화면 터치를 막지 않음
 *  - 멀티: { t:'emote', e:id } 로 보냄 (예전 8종 이모지는 id 그대로 → 옛 버전과도 호환)
 * ========================================================= */
MJ.Emotes = (function () {
  /* fx: 이펙트 종류 · s: 효과음 · say: 큰 글씨 한마디(선택) */
  const CATS = [
    { id: 'mock', name: '😜 조롱', list: [
      { id: '🤣', fx: 'laugh', say: 'ㅋㅋㅋㅋㅋ' }, { id: '😂', fx: 'laugh' }, { id: '🤡', fx: 'circus', say: '광대 등장~' },
      { id: '😜', fx: 'wiggle', say: '메롱~' }, { id: '🤪', fx: 'spin', say: '약오르지?' }, { id: '🫵', fx: 'point', say: '너 말이야 너!' },
      { id: '🥱', fx: 'zzz', say: '하아암~' }, { id: '😴', fx: 'zzz', say: '자는 중…' }, { id: '🐌', fx: 'slow', say: '느림보~' },
      { id: '🐢', fx: 'slow', say: '거북이 수' }, { id: '🐔', fx: 'feather', say: '겁쟁이 꼬꼬' }, { id: '🍼', fx: 'rain', say: '응애~ 아기냐' },
      { id: '👶', fx: 'wiggle', say: '응애응애' }, { id: '🗑️', fx: 'drop', say: '쓰레기 수' }, { id: '🙈', fx: 'wiggle', say: '못 보겠다' },
      { id: '🦆', fx: 'rain', say: '꽥꽥!' }, { id: '🐒', fx: 'spin', say: '원숭이도 그건 안 둠' }, { id: '🫠', fx: 'melt', say: '녹는 중~' },
      { id: '🧂', fx: 'rain', say: '짜다 짜' }, { id: '🤏', fx: 'shrink', say: '실력 요만큼' }, { id: '🪦', fx: 'skull', say: 'R.I.P.' },
      { id: '💀', fx: 'skull', say: '사망각' }, { id: '🎪', fx: 'circus', say: '서커스 개장!' }, { id: '🐷', fx: 'rain', say: '꿀꿀 실수 맛집' },
    ] },
    { id: 'throw', name: '🎯 던지기', list: [
      { id: '🍅', fx: 'throw', splat: '#e8321f', say: '토마토 받아라!' }, { id: '🥚', fx: 'throw', splat: '#ffd34d', say: '계란 투척!' },
      { id: '💩', fx: 'throw', splat: '#7a4a1c', say: '똥이나 먹어라~' }, { id: '🩴', fx: 'throw', splat: '#3aa0ff', say: '슬리퍼 싸대기!' },
      { id: '🔨', fx: 'throw', splat: '#ffcf33', say: '뿅망치 뿅!', bonk: true }, { id: '🧦', fx: 'throw', splat: '#9b9b9b', say: '냄새 양말 발사' },
      { id: '🍌', fx: 'throw', splat: '#ffe14a', say: '바나나 밟아라' }, { id: '💣', fx: 'throw', splat: '#ff7a1f', say: '펑!', boom: true },
      { id: '🥧', fx: 'throw', splat: '#fff3d6', say: '파이 얼굴 박치기' }, { id: '🐟', fx: 'throw', splat: '#7fd6ff', say: '생선 따귀!' },
      { id: '🧨', fx: 'throw', splat: '#ff3b3b', say: '폭죽 선물~', boom: true }, { id: '💋', fx: 'throw', splat: '#ff4d9a', say: '쪽~ 위로해 줄게' },
      { id: '❄️', fx: 'throw', splat: '#bfefff', say: '얼어붙어라!' }, { id: '⚡', fx: 'throw', splat: '#fff36b', say: '찌릿찌릿', boom: true },
      { id: '🪨', fx: 'throw', splat: '#8a8a8a', say: '돌 맞아라' }, { id: '🧻', fx: 'throw', splat: '#ffffff', say: '휴지 줄까? 울겠네' },
    ] },
    { id: 'taunt', name: '😎 도발', list: [
      { id: '😎', fx: 'shine', say: '이게 실력이지' }, { id: '😏', fx: 'shine', say: '훗…' }, { id: '💪', fx: 'pump', say: '힘의 차이!' },
      { id: '🔥', fx: 'fire', say: '불타오른다!' }, { id: '👑', fx: 'crown', say: '왕은 나야' }, { id: '🏆', fx: 'crown', say: '우승 예약' },
      { id: '🦁', fx: 'roar', say: '어흥!!' }, { id: '🐉', fx: 'roar', say: '용의 분노!' }, { id: '🗡️', fx: 'slash', say: '베어 주마' },
      { id: '🎯', fx: 'point', say: '다음 목표는 너' }, { id: '🤫', fx: 'shine', say: '쉿, 이미 끝났어' }, { id: '👋', fx: 'bye', say: '바이바이~' },
      { id: '✌️', fx: 'pump', say: '이지~' }, { id: '🕺', fx: 'dance', say: '승리의 춤' }, { id: '💃', fx: 'dance', say: '룰루랄라~' },
      { id: '🚀', fx: 'rocket', say: '레벨 차이 발사' }, { id: '🧠', fx: 'shine', say: '두뇌 풀가동' }, { id: '⏰', fx: 'shake', say: '시간 끌지 마~' },
    ] },
    { id: 'react', name: '😱 반응', list: [
      { id: '😱', fx: 'shake' }, { id: '😭', fx: 'tears' }, { id: '😡', fx: 'fire' }, { id: '🤯', fx: 'boom' },
      { id: '😳', fx: 'pop' }, { id: '🥶', fx: 'freeze' }, { id: '🥵', fx: 'fire' }, { id: '🙏', fx: 'shine' },
      { id: '👍', fx: 'pop' }, { id: '👏', fx: 'confetti' }, { id: '🤔', fx: 'pop' }, { id: '😤', fx: 'shake' },
      { id: '🫡', fx: 'pop' }, { id: '❤️', fx: 'hearts' }, { id: '💔', fx: 'tears' }, { id: '🎉', fx: 'confetti' },
    ] },
    { id: 'manner', name: '🤝 매너', list: [   // v4.26 이모트 추가
      { id: '🥳', fx: 'confetti', say: '축하해요!' }, { id: '🤩', fx: 'shine', say: '멋져요!' }, { id: '🙌', fx: 'pump', say: '좋았어!' },
      { id: '🤝', fx: 'pop', say: '좋은 승부!' }, { id: '🍀', fx: 'rain', say: '행운을 빌어요' }, { id: '☕', fx: 'zzz', say: '차 한잔 하며 천천히' },
      { id: '😬', fx: 'shake', say: '아슬아슬…' }, { id: '🫢', fx: 'pop', say: '어머나!' }, { id: '👀', fx: 'wiggle', say: '지켜보고 있다' },
      { id: '🙇', fx: 'pop', say: '한 수 배웁니다' }, { id: '💯', fx: 'shine', say: '완벽한 수!' }, { id: '🌟', fx: 'confetti', say: '오늘의 명수!' },
      { id: '🫶', fx: 'hearts', say: '즐거운 대국 감사해요' }, { id: '🤗', fx: 'hearts', say: '괜찮아요~' }, { id: '😇', fx: 'shine', say: '착하게 둘게요' }, { id: '🎵', fx: 'dance', say: '룰루~' },
    ] },
    { id: 'text', name: '💬 문구', list: [
      'ㅋㅋㅋㅋㅋㅋㅋ', '그걸 왜 둬?', '실화냐?', '졸 하나에 울겠네~', '장군 받아라~', '이 판 내가 가져감', '벌써 끝?', 'GG 칠래?',
      '생각은 하고 둔 거지?', '응 아니야~', '어? 그거 내 거', '지금 떨고 있니?', '한 수만 물러 줄까?', 'AI가 대신 둬 줄까?', '멍~ 때리는 중?',
      '느려서 잠들 뻔', '이게 바로 실력 차이', '울면 지는 거야', '궁 도망가는 중~', '포 맛 좀 봐라', '궁 털릴 준비 됐지?', '장기 처음 해 봐?',
      '훈수 좀 둘까?', '눈 감고 둬도 이김', '오늘 운세: 패배', '잘 뒀다 인정', '살려 주세요 ㅠㅠ', '한 판 더!',
    ].map((t, i) => ({ id: 'tx' + i, text: t, fx: i >= 25 ? 'pop' : (i % 3 === 0 ? 'laugh' : i % 3 === 1 ? 'shake' : 'wiggle') })) },
  ];
  /* v4.28 대량 추가: 더 얄밉고 열받게 하는 이모트 (새 이펙트: stampede 떼 지어 달리기 · stamp 도장 쾅 · crack 화면 깨짐
   *  · flood 눈물 홍수 · photo 박제 사진 · meter 측정기 · gas 방귀 구름 · spotlight 조명 저격 · clap 느린 박수) */
  const T = (t, i) => ({ id: 'tz' + i, text: t, fx: i % 4 === 0 ? 'laugh' : i % 4 === 1 ? 'shake' : i % 4 === 2 ? 'wiggle' : 'stamp' });
  CATS.push(
    { id: 'taunt2', name: '😈 도발+', hidden: true, list: [
      { id: '🥇', fx: 'crown', say: '금메달은 내 거' }, { id: '🦾', fx: 'pump', say: '팔 근육 보여?' }, { id: '😈', fx: 'fire', say: '악마 모드 ON' },
      { id: '🦅', fx: 'roar', say: '독수리처럼 내리꽂는다' }, { id: '🎮', fx: 'shine', say: '이거 튜토리얼이지?' }, { id: '🥷', fx: 'slash', say: '닌자처럼 썰어 줌' },
      { id: '🕶️', fx: 'shine', say: '선글라스 끼고 둬도 이김' }, { id: '🐐', fx: 'crown', say: '최강은 나야' }, { id: '🧊', fx: 'freeze', say: '차갑게 끝내 주지' },
      { id: '🎤', fx: 'stamp', stamp: '퇴장!', say: '마이크 내려놓는다' }, { id: '🏹', fx: 'slash', say: '조준 완료' }, { id: '💸', fx: 'rain', say: '돈 주고 배워 와' },
      { id: '🪄', fx: 'shine', say: '마법처럼 끝내 줌' }, { id: '🏎️', fx: 'stampede', say: '실력 차이 질주~' }, { id: '🛸', fx: 'spotlight', say: '외계인급 수 들어간다' },
    ] },
    { id: 'mock2', name: '🤡 조롱+', hidden: true, list: [
      { id: '🤭', fx: 'laugh', say: '풉ㅋㅋ' }, { id: '😹', fx: 'laugh', say: '고양이도 웃겠다' }, { id: '🙃', fx: 'spin', say: '거꾸로 둬도 이김' },
      { id: '🐣', fx: 'rain', say: '삐약삐약 초보' }, { id: '🍭', fx: 'wiggle', say: '사탕 줄게 울지 마' }, { id: '🧸', fx: 'pop', say: '곰인형이랑 둬~' },
      { id: '📉', fx: 'drop', say: '실력 하락 중' }, { id: '🐓', fx: 'stampede', say: '닭들도 비웃는다' }, { id: '🐧', fx: 'stampede', say: '펭귄 행진~ 느림보 따라와' },
      { id: '🐑', fx: 'stampede', say: '양떼가 더 잘 둠' }, { id: '🦗', fx: 'stampede', say: '귀뚜라미 소리만 찌르르…' }, { id: '📸', fx: 'photo', say: '박제 완료 📸' },
      { id: '👏', fx: 'clap', say: '짝… 짝… 대단하네~' }, { id: '💨', fx: 'gas', say: '방귀보다 약한 수' }, { id: '🫥', fx: 'shrink', say: '존재감 0' },
      { id: '🥴', fx: 'spin', say: '어질어질~ 수 꼬였지?' }, { id: '🎭', fx: 'wiggle', say: '연기 그만해 ㅋ' }, { id: '🦥', fx: 'slow', say: '나무늘보도 너보다 빠름' },
    ] },
    { id: 'snipe', name: '🎯 저격', hidden: true, list: [
      { id: '🪧', fx: 'stamp', stamp: '하수 인증', say: '인증 완료~' }, { id: '🏷️', fx: 'stamp', stamp: '반값 세일', say: '실력 반값 할인 중' },
      { id: '📛', fx: 'stamp', stamp: '초보', say: '이름표 달아 줄게' }, { id: '🗳️', fx: 'stamp', stamp: '만장일치 패배', say: '투표 결과 나왔다' },
      { id: '🧾', fx: 'stamp', stamp: '계산 끝', say: '영수증 받아 가' }, { id: '📢', fx: 'spotlight', say: '다들 이 수 좀 봐!' }, { id: '🔦', fx: 'spotlight', say: '여기 하수 있어요~' },
      { id: '🧠', fx: 'meter', meter: '두뇌 회전 측정 중…', res: '결과: 꺼져 있음', say: '뇌 켜고 둬' }, { id: '🧮', fx: 'meter', meter: '승률 계산 중…', res: '0.01%', say: '계산 끝 ㅋ' },
      { id: '📏', fx: 'meter', meter: '실력 측정 중…', res: '측정 불가 (너무 작음)', say: '자가 모자라네' }, { id: '🔍', fx: 'meter', meter: '좋은 수 찾는 중…', res: '0개 발견', say: '돋보기로도 안 보임' },
      { id: '🌡️', fx: 'meter', meter: '멘탈 온도 측정…', res: '끓는 중', say: '열받지? ㅋ' }, { id: '🎯', fx: 'point', say: '다음 목표는 너' }, { id: '📷', fx: 'photo', say: '이 장면 평생 소장' },
    ] },
    { id: 'cry', name: '😭 울음', hidden: true, list: [
      { id: '🥺', fx: 'tears', say: '한 번만 봐줘…' }, { id: '😿', fx: 'tears', say: '냥… 슬프다' }, { id: '😢', fx: 'tears', say: '흑흑' },
      { id: '💧', fx: 'flood', say: '눈물바다' }, { id: '🌊', fx: 'flood', say: '울음 홍수 경보!' }, { id: '😩', fx: 'tears', say: '왜 나만…' },
      { id: '🫗', fx: 'flood', say: '멘탈 쏟아짐' }, { id: '🥲', fx: 'tears', say: '웃는 게 웃는 게 아냐' }, { id: '🍜', fx: 'rain', say: '라면 먹고 울래' },
      { id: '🧯', fx: 'shake', say: '멘탈 소화기 어디?' }, { id: '🏳️', fx: 'drop', say: '항복할까…' }, { id: '☔', fx: 'flood', say: '마음에 비가 내려' },
    ] },
    { id: 'rage', name: '😡 분노', hidden: true, list: [
      { id: '🤬', fx: 'fire', say: '삐— 검열됨' }, { id: '💢', fx: 'shake', say: '열받네?' }, { id: '🌋', fx: 'boom', say: '폭발 직전!' },
      { id: '👊', fx: 'crack', say: '화면 깨부순다!' }, { id: '🪓', fx: 'crack', say: '도끼로 쾅!' }, { id: '🥊', fx: 'crack', say: '한 방 먹어라' },
      { id: '🦖', fx: 'roar', say: '크아앙!!' }, { id: '🐂', fx: 'stampede', say: '황소 돌진!' }, { id: '🚨', fx: 'spotlight', say: '하수 경보 발령' },
      { id: '⛈️', fx: 'boom', say: '천둥 벼락!' }, { id: '🪤', fx: 'stamp', stamp: '함정 걸림', say: '걸렸지?' }, { id: '🔨', fx: 'crack', say: '뿅망치 연타!' },
    ] },
    { id: 'text2', name: '💬 문구+', hidden: true, list: [
      '진짜 그게 최선?', '손이 떨리나 봐', '물 좀 마시고 와', '차라리 동전 던져', '오늘 컨디션 안 좋지?', '이건 녹화해야 돼', '친구한테 자랑해야지',
      '눈 뜨고 둔 거 맞지?', '아 귀엽다 ㅋㅋ', '장기 학원 다녀와', '그 수 저작권 등록해', '도망가도 소용없어', '내 기물이 하품한다', '다음 판은 봐줄게~',
    ].map(T) },
  );
  const BY = new Map(); CATS.forEach(c => c.list.forEach(e => { if (!BY.has(e.id)) { e.cat = c.id; BY.set(e.id, e); } }));
  /* v4.28 묶음: 하나 고르면 그 안에서 랜덤 실행 (같은 것 연속 금지) */
  const ids = (...cs) => [...new Set(cs.flatMap(c => (CATS.find(x => x.id === c) || { list: [] }).list.map(e => e.id)))].filter(id => BY.has(id));
  const GROUPS = [
    { id: 'g-taunt', name: '도발', ic: '😎', pool: ids('taunt', 'taunt2') },
    { id: 'g-mock', name: '조롱', ic: '🤣', pool: ids('mock', 'mock2') },
    { id: 'g-snipe', name: '저격', ic: '🎯', pool: ids('snipe') },
    { id: 'g-throw', name: '던지기', ic: '🍅', pool: ids('throw') },
    { id: 'g-rage', name: '분노', ic: '😡', pool: ids('rage').concat(['😡', '😤', '🥵', '🤯']).filter(id => BY.has(id)) },
    { id: 'g-cry', name: '울음', ic: '😭', pool: ids('cry').concat(['😭', '💔', '🥶']).filter(id => BY.has(id)) },
    { id: 'g-react', name: '반응', ic: '😱', pool: ids('react') },
    { id: 'g-text', name: '말로 긁기', ic: '💬', pool: ids('text', 'text2') },
    { id: 'g-manner', name: '매너', ic: '🤝', pool: ids('manner') },
  ];
  GROUPS.push({ id: 'g-any', name: '아무거나', ic: '🎲', pool: GROUPS.filter(g => g.id !== 'g-manner').flatMap(g => g.pool) });
  const lastPick = {};
  function pickFrom(g) { const P = g.pool; if (!P.length) return null; let id; for (let k = 0; k < 4; k++) { id = P[Math.floor(Math.random() * P.length)]; if (id !== lastPick[g.id]) break; } lastPick[g.id] = id; return id; }
  const SFX = { laugh: 'dance', circus: 'dance', throw: 'move', boom: 'slam', fire: 'skill', crown: 'win', skull: 'lose', tears: 'pass', roar: 'slam',
    slash: 'capture', shake: 'check', freeze: 'skill', confetti: 'firework', rocket: 'skill', dance: 'dance', hearts: 'select',
    stampede: 'move', stamp: 'slam', crack: 'slam', flood: 'pass', photo: 'select', meter: 'skill', gas: 'pass', spotlight: 'check', clap: 'button' };

  let layer = null, cool = 0, tab = 'mock';
  const rnd = (a, b) => a + Math.random() * (b - a);
  function L() {
    if (layer && layer.isConnected) return layer;
    layer = document.createElement('div'); layer.className = 'emo-layer'; document.body.appendChild(layer); return layer;
  }
  function span(cls, txt, x, y, extra) {
    const d = document.createElement('span'); d.className = cls; if (txt != null) d.textContent = txt;
    d.style.left = x + 'px'; d.style.top = y + 'px'; if (extra) d.setAttribute('style', d.getAttribute('style') + ';' + extra);
    L().appendChild(d); return d;
  }
  const kill = (d, ms) => setTimeout(() => d.remove(), ms);
  const anim = (d, kf, o) => d.animate ? d.animate(kf, o) : null;

  /* 궁 위치(화면 좌표) */
  function kingXY(side) {
    const st = MJ.Game.state(), rd = MJ.Game.rd(), cv = document.querySelector('#gameCanvas');
    if (!st || !rd || !cv) return null;
    const k = MJ.Rules.findKing(st.board, side); if (k < 0) return null;
    const r = cv.getBoundingClientRect(), [x, y] = rd.toXY(k);
    return { x: r.left + x, y: r.top + y, cell: rd.cell() };
  }
  function clampXY(x, y, m) {
    const W = innerWidth, H = innerHeight;
    return [Math.max(m, Math.min(W - m, x)), Math.max(m, Math.min(H - m, y))];
  }

  /* ---------- 패널 ---------- */
  /* v4.28 묶음 패널: 도발·조롱·저격… 하나 누르면 그 묶음에서 랜덤 */
  function panel() {
    const scr = document.querySelector('#scr-game'); if (!scr) return;
    let p = scr.querySelector('.emote-panel');
    if (p) { p.remove(); return; }
    p = document.createElement('div'); p.className = 'emote-panel v3';
    const head = document.createElement('div'); head.className = 'emo-h'; head.innerHTML = '<b>이모트</b><small>묶음을 누르면 그 안에서 랜덤으로 날아가요</small>';
    const grid = document.createElement('div'); grid.className = 'emo-groups';
    GROUPS.forEach(G => {
      const b = document.createElement('button'); b.className = 'emo-gb ' + G.id; b.innerHTML = `<i>${G.ic}</i><b>${G.name}</b><small>${G.pool.length}종</small>`;
      b.onclick = () => {
        const now = performance.now(); if (now < cool) { b.classList.add('wait'); setTimeout(() => b.classList.remove('wait'), 300); return; }
        cool = now + 1600; const id = pickFrom(G); if (!id) return;
        b.classList.add('fire'); setTimeout(() => b.classList.remove('fire'), 350);
        send(id); setTimeout(() => p.remove(), 200);
      };
      grid.appendChild(b);
    });
    const more = document.createElement('button'); more.className = 'emo-more'; more.textContent = '📋 목록에서 직접 고르기';
    more.onclick = () => { p.remove(); listPanel(); };
    p.appendChild(head); p.appendChild(grid); p.appendChild(more);
    scr.appendChild(p);
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  function listPanel() {
    const scr = document.querySelector('#scr-game'); if (!scr) return;
    let p = scr.querySelector('.emote-panel');
    if (p) { p.remove(); return; }
    p = document.createElement('div'); p.className = 'emote-panel v2';
    const tabs = document.createElement('div'); tabs.className = 'emo-tabs';
    const grid = document.createElement('div'); grid.className = 'emo-grid';
    const fill = () => {
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.id === tab));
      grid.innerHTML = ''; const C = CATS.find(c => c.id === tab) || CATS[0];
      grid.classList.toggle('text', C.id === 'text');
      C.list.forEach(e => {
        const b = document.createElement('button'); b.className = 'emo-b';
        b.textContent = e.text || e.id; if (e.say) b.title = e.say;
        b.onclick = () => {
          const now = performance.now(); if (now < cool) { b.classList.add('wait'); setTimeout(() => b.classList.remove('wait'), 300); return; }
          cool = now + 1600;
          send(e.id); p.remove();
        };
        grid.appendChild(b);
      });
    };
    CATS.forEach(c => { const b = document.createElement('button'); b.dataset.id = c.id; b.textContent = c.name; b.onclick = () => { tab = c.id; MJ.Audio.sfx('button'); fill(); }; tabs.appendChild(b); });
    p.appendChild(tabs); p.appendChild(grid); fill();
    scr.appendChild(p);
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  function send(id) {
    const st = MJ.Game.state(); if (!st) return;
    const me = st.mode === 'local' ? st.turn : (st.mySide || 'cho');
    if (st.mode === 'online') MJ.Net.send({ t: 'emote', e: id });
    show(me, id);
    // AI 대전: AI도 가끔 받아침
    if (st.mode === 'ai' && Math.random() < 0.55) {
      const G = GROUPS[Math.floor(Math.random() * 4)];
      setTimeout(() => { const s2 = MJ.Game.state(); if (s2 && !s2.over) show(MJ.other(me), pickFrom(G)); }, rnd(1400, 2300));
    }
  }

  /* ---------- 보여 주기 ---------- */
  function show(side, id) {
    const e = BY.get(id); if (!e) return false;
    const me = kingXY(side), opp = kingXY(MJ.other(side));
    if (!me) return false;
    const rd = MJ.Game.rd(), mine = side === rd.state.view;
    const big = Math.max(120, Math.min(190, innerWidth * 0.36));   // 예전 46px → 약 3.5배
    // 내 궁 쪽 → 판 가운데 쪽으로 조금 끌어올려 크게
    let [x, y] = clampXY(me.x, me.y + (mine ? -me.cell * 1.6 : me.cell * 1.6), big * 0.6);
    try { MJ.Audio.sfx(SFX[e.fx] || 'chat'); } catch (er) {}
    if (e.text && e.fx === 'stamp' && opp) { stampAt(opp, e.text, big); }
    else if (e.text) textSticker(x, y, e.text, mine, e.fx);
    else if (e.fx === 'throw' && opp) {   // v4.31 한 발로 끝내지 않고 3연타 (마지막은 크게)
      throwIt(e, me, opp, big, 0.8, true);
      setTimeout(() => throwIt(e, me, opp, big, 0.9, true), 330);
      setTimeout(() => throwIt(Object.assign({}, e, { boom: e.boom || true }), me, opp, big, 1.35, false), 760);
    }
    else if (NEW[e.fx]) { main(e, x, y, big, mine, null); NEW[e.fx](e, x, y, big, mine, opp || me); }
    else main(e, x, y, big, mine, opp);
    if (e.say && e.fx !== 'throw') setTimeout(() => sayLine(x, y + big * 0.62, e.say, mine), 120);
    try { encore(e, x, y, big, mine, opp); } catch (er) {}   // v4.31 2단·3단 연출
    if (mine && MJ.Mascot) try { MJ.Mascot.react('emote', e.text ? '😂' : id); } catch (er) {}
    return true;
  }

  /* 큰 이모지 본체 + 이펙트 */
  function main(e, x, y, big, mine, opp) {
    const d = span('emo-big', e.id, x, y, `font-size:${big}px`);
    d.classList.add('fx-' + e.fx);
    kill(d, 4400);
    const ring = span('emo-ring', null, x, y, `width:${big * 1.5}px;height:${big * 1.5}px`); kill(ring, 900);
    const n = { laugh: 14, rain: 16, confetti: 26, hearts: 12, tears: 14, fire: 14, feather: 12, zzz: 6, circus: 20, crown: 16, shine: 12, skull: 8, freeze: 14, boom: 22, roar: 10, dance: 10 }[e.fx] || 8;
    const G = {
      laugh: () => ['ㅋ', 'ㅋ', 'ㅋ', '😂', '🤣'][Math.floor(Math.random() * 5)],
      rain: () => e.id, confetti: () => ['🎉', '✨', '🎊', '⭐'][Math.floor(Math.random() * 4)], hearts: () => '❤️', tears: () => '💧',
      fire: () => '🔥', feather: () => '🪶', zzz: () => 'Z', circus: () => ['🎈', '🎪', '🤹', '🎉', '🤡'][Math.floor(Math.random() * 5)],
      crown: () => ['✨', '⭐', '💰'][Math.floor(Math.random() * 3)], shine: () => '✨', skull: () => ['💀', '👻'][Math.floor(Math.random() * 2)],
      freeze: () => '❄️', boom: () => ['💥', '🔥', '✨'][Math.floor(Math.random() * 3)], roar: () => '💢', dance: () => ['🎵', '🎶'][Math.floor(Math.random() * 2)],
    }[e.fx] || (() => '✨');
    const n2 = MJ.LITE ? n : Math.round(n * 1.6);   // v4.31 더 많이
    for (let i = 0; i < n2; i++) setTimeout(() => particle(e.fx, G(), x, y, big), i * (e.fx === 'zzz' ? 160 : 35) + (i >= n ? 900 : 0));
    if (['shake', 'boom', 'roar', 'skull', 'fire', 'crack'].includes(e.fx)) shakeScreen(e.fx === 'boom' || e.fx === 'roar' ? 18 : 11);
    if (['boom', 'crown', 'shine', 'freeze', 'skull'].includes(e.fx)) flash(e.fx === 'skull' ? 'rgba(0,0,0,.45)' : e.fx === 'freeze' ? 'rgba(160,230,255,.35)' : e.fx === 'crown' ? 'rgba(255,215,80,.35)' : 'rgba(255,255,255,.45)');
    if (['point', 'slash', 'rocket', 'roar'].includes(e.fx) && opp) aimAt(e, x, y, opp, big);
  }
  function particle(fx, ch, x, y, big) {
    const sz = fx === 'laugh' ? rnd(28, 54) : fx === 'zzz' ? rnd(30, 50) : rnd(22, 44);
    const p = span('emo-pt' + (fx === 'laugh' ? ' ko' : ''), ch, x, y, `font-size:${sz}px`);
    let kf;
    if (fx === 'rain' || fx === 'tears' || fx === 'feather') {
      const sx = rnd(-innerWidth * 0.45, innerWidth * 0.45), sy = -y - 60;
      kf = [{ transform: `translate(${sx}px,${sy}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${sx + rnd(-40, 40)}px,${innerHeight - y + 40}px) rotate(${rnd(-200, 200)}deg)`, opacity: 0.9 }];
      anim(p, kf, { duration: rnd(1300, 2100), easing: 'cubic-bezier(.4,0,.8,1)' }); kill(p, 2200); return;
    }
    if (fx === 'fire') { kf = [{ transform: `translate(${rnd(-big * 0.6, big * 0.6)}px,${big * 0.3}px) scale(.6)`, opacity: 1 }, { transform: `translate(${rnd(-big * 0.7, big * 0.7)}px,${-big * rnd(0.8, 1.6)}px) scale(1.3)`, opacity: 0 }]; anim(p, kf, { duration: 1100, easing: 'ease-out' }); kill(p, 1150); return; }
    if (fx === 'zzz') { kf = [{ transform: `translate(${big * 0.3}px,${-big * 0.3}px) scale(.5)`, opacity: 0 }, { transform: `translate(${big * 0.8}px,${-big * 1.2}px) scale(1.4) rotate(-20deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${big * 1.1}px,${-big * 1.6}px) scale(1.6)`, opacity: 0 }]; anim(p, kf, { duration: 1500 }); kill(p, 1550); return; }
    const a = rnd(0, Math.PI * 2), dist = big * rnd(0.8, 1.9);
    kf = [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(1.2) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(${Math.cos(a) * dist * 1.15}px,${Math.sin(a) * dist * 1.15 + 40}px) scale(1)`, opacity: 0 }];
    anim(p, kf, { duration: rnd(900, 1500), easing: 'cubic-bezier(.2,.8,.3,1)' }); kill(p, 1550);
  }
  /* 상대 궁을 가리키거나(🫵) 날아가 때림(🗡️🚀🦁) */
  function aimAt(e, x, y, opp, big) {
    const dx = opp.x - x, dy = opp.y - y, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const ch = e.fx === 'point' ? '👉' : e.fx === 'slash' ? '⚔️' : e.fx === 'rocket' ? '🚀' : '💢';
    const p = span('emo-pt', ch, x, y, `font-size:${big * 0.55}px`);
    const rot = e.fx === 'rocket' ? ang + 45 : e.fx === 'point' ? ang : 0;
    anim(p, [{ transform: `translate(0,0) rotate(${rot}deg) scale(.6)`, opacity: 0 }, { transform: `translate(${dx * 0.85}px,${dy * 0.85}px) rotate(${rot}deg) scale(1.1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 0.8}px,${dy * 0.8}px) rotate(${rot}deg) scale(1.25)`, opacity: 1, offset: 0.75 }, { transform: `translate(${dx * 0.85}px,${dy * 0.85}px) rotate(${rot}deg) scale(1.1)`, opacity: 0 }],
    { duration: 1500, easing: 'ease-out' });
    kill(p, 1550);
    setTimeout(() => { burstAt(opp.x, opp.y, e.fx === 'point' ? '😵' : '💥', big * 0.7); if (e.fx !== 'point') shakeScreen(10); }, 800);
  }
  /* 던지기: 포물선으로 날아가 상대 궁에 철퍼덕 */
  function throwIt(e, me, opp, big, k, quiet) {
    k = k || 1;
    const [sx, sy] = clampXY(me.x, me.y, 40);
    const dx = opp.x - sx, dy = opp.y - sy, lift = -Math.max(140, Math.abs(dy) * 0.45);
    const p = span('emo-pt throw', e.id, sx, sy, `font-size:${big * 0.62 * k}px`);
    const T = 820;
    anim(p, [
      { transform: 'translate(0,0) rotate(0deg) scale(.7)' },
      { transform: `translate(${dx * 0.5}px,${dy * 0.5 + lift}px) rotate(540deg) scale(1.35)`, offset: 0.5 },
      { transform: `translate(${dx}px,${dy}px) rotate(1080deg) scale(1)` },
    ], { duration: T, easing: 'cubic-bezier(.35,0,.65,1)' });
    setTimeout(() => {
      p.remove();
      try { MJ.Audio.sfx(e.boom ? 'slam' : 'capture'); } catch (er) {}
      splat(opp.x + (quiet ? rnd(-20, 20) : 0), opp.y + (quiet ? rnd(-16, 16) : 0), e.splat || '#fff', big * k, e.id);
      if (e.boom) { burstAt(opp.x, opp.y, '💥', big * 1.1); flash('rgba(255,200,120,.5)'); }
      if (e.bonk) burstAt(opp.x, opp.y - big * 0.4, '💫', big * 0.6);
      shakeScreen(e.boom ? 16 : 9);
      const [tx, ty] = clampXY(opp.x, opp.y + (opp.y < innerHeight / 2 ? big * 0.75 : -big * 0.75), 90);
      if (e.say && !quiet) sayLine(tx, ty, e.say, false, true);
      if (!quiet) { dizzy(opp, big); comic(opp.x, opp.y - big * 0.55, pick(['철퍼덕!!', '명중!!', '정통으로!', '퍽퍽퍽!']), big, '#ff3b3b'); }
    }, T);
  }
  function splat(x, y, col, big, ch) {
    const s = span('emo-splat', null, x, y, `--c:${col};width:${big * 1.35}px;height:${big * 1.35}px`); kill(s, 4000);
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, Math.PI * 2), r = big * rnd(0.5, 1.1);
      const dpl = span('emo-drop', null, x, y, `--c:${col};width:${rnd(10, 22)}px;height:${rnd(10, 22)}px`);
      anim(dpl, [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 60}px) scale(.8)`, opacity: 0 }], { duration: 1800, easing: 'ease-out' });
      kill(dpl, 1850);
    }
    const stuck = span('emo-pt', ch, x, y, `font-size:${big * 0.55}px`);
    anim(stuck, [{ transform: 'scale(1.6,0.5)', opacity: 1 }, { transform: 'scale(1.1,0.9) translateY(10px)', opacity: 1, offset: 0.5 }, { transform: 'scale(1,1) translateY(40px)', opacity: 0 }], { duration: 1900, easing: 'ease-in' });
    kill(stuck, 1950);
  }
  function burstAt(x, y, ch, sz) {
    const b = span('emo-pt', ch, x, y, `font-size:${sz}px`);
    anim(b, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 1, offset: 0.4 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 700, easing: 'ease-out' });
    kill(b, 750);
  }
  function textSticker(x, y, text, mine, fx) {
    const d = span('emo-txt' + (mine ? ' me' : ' opp'), text, x, y);
    d.classList.add('fx-' + fx);
    kill(d, 4400);
    if (fx === 'laugh') for (let i = 0; i < 12; i++) setTimeout(() => particle('laugh', 'ㅋ', x, y, 120), i * 40);
    if (fx === 'shake') shakeScreen(7);
  }
  function sayLine(x, y, text, mine, hit) {
    const [cx, cy] = clampXY(x, y, 80);
    const d = span('emo-say' + (hit ? ' hit' : '') + (mine ? ' me' : ''), text, cx, cy); kill(d, 3700);
  }
  function flash(col) { const f = span('emo-flash', null, 0, 0, `background:${col}`); kill(f, 500); }
  function shakeScreen(px) {
    const el = document.querySelector('#scr-game .board-wrap'); if (!el || !el.animate) return;
    const k = []; for (let i = 0; i < 8; i++) k.push({ transform: `translate(${rnd(-px, px)}px,${rnd(-px, px)}px)` }); k.push({ transform: 'translate(0,0)' });
    el.animate(k, { duration: 420, easing: 'linear' });
  }


  /* ---------- v4.31 더 길고 강렬하게: 만화 효과음 글자 · 집중선 · 상대 궁 직격 · 어질어질 별 ---------- */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const WORDS = {
    laugh: ['ㅋㅋㅋ폭발!', '빵 터짐!', '배꼽 실종!'], circus: ['짜잔~!', '서커스 개장!'], wiggle: ['메~롱!', '약오르지~'], spin: ['빙글빙글~', '어지럽지?'],
    point: ['너!!', '딱 걸렸어!'], zzz: ['쿨쿨…', '드르렁~'], slow: ['느릿느릿…'], feather: ['꼬꼬댁!'], rain: ['쏴아아~', '우수수!'], drop: ['툭!', '쿵…'],
    melt: ['스르륵…'], shrink: ['쪼그라듦!'], skull: ['꽥!', '사망!'], shine: ['반짝!', '번쩍!'], pump: ['우쭐!', '근육 쾅!'], fire: ['활활!!', '불타올라!'],
    crown: ['왕 등극!', '무릎 꿇어라!'], roar: ['크아앙!!', '어흥!!'], slash: ['서걱!!', '베었다!'], bye: ['안녕~ 잘 가~'], dance: ['룰루~♪', '신난다!'],
    rocket: ['슈우웅!!', '발사!!'], shake: ['덜덜덜!', '부들부들!'], tears: ['흑흑…', '엉엉!'], boom: ['콰쾅!!', '대폭발!!'], pop: ['뿅!', '앗!'],
    freeze: ['꽁꽁!', '얼음!'], confetti: ['축하축하!', '빵빠레!'], hearts: ['두근!', '사랑해~'], stampede: ['두두두두!!', '우르르!'], stamp: ['쾅!!', '찍혔다!'],
    crack: ['와장창!!', '빠직!!'], flood: ['풍덩!!', '첨벙!'], photo: ['찰칵!', '박제!'], meter: ['삐빅!', '측정 완료!'], gas: ['뿌웅~', '부왁!'],
    spotlight: ['주목!!', '여기 봐!'], clap: ['짝… 짝…', '대~단해~'],
  };
  const BONK = new Set(['mock', 'mock2', 'taunt', 'taunt2', 'snipe', 'rage', 'text', 'text2']);
  function comic(x, y, text, big, col) {   // 만화 효과음 글자 (기울어져 튀어나왔다 사라짐)
    const [cx, cy] = clampXY(x, y, 70);
    const d = span('emo-comic', text, cx, cy, `font-size:${Math.max(30, big * 0.34)}px;--cc:${col || '#ffe14a'};rotate:${rnd(-14, 14)}deg`);
    kill(d, 1500);
  }
  function burstLines(x, y, big, col) {   // 이모지 뒤 만화 집중선 (짧게, 반투명)
    if (MJ.LITE) return;
    const d = span('emo-burst', null, x, y, `width:${big * 2.6}px;height:${big * 2.6}px;--bc:${col || 'rgba(255,255,255,.55)'}`); kill(d, 900);
  }
  function dizzy(opp, big) {   // 상대 궁 위에 빙글빙글 도는 별 (궁 위쪽에 띄워 기물을 가리지 않음)
    if (!opp) return;
    const cy = opp.y - (opp.cell || 40) * 0.95;
    ['💫', '⭐', '✨', '💫'].forEach((ch, i) => {
      const d = span('emo-pt emo-orbit', ch, opp.x, cy, `font-size:${Math.max(18, big * 0.17)}px;--r:${(opp.cell || 40) * 0.55}px;animation-delay:${-i * 0.22}s`);
      kill(d, 2600);
    });
  }
  function bonk(e, x, y, opp, big, mine) {   // 이모지 분신이 상대 궁으로 날아가 '퍽!'
    const ch = e.text ? '💢' : e.id;
    const dx = opp.x - x, dy = opp.y - y;
    const p = span('emo-pt', ch, x, y, `font-size:${big * 0.6}px`);
    anim(p, [{ transform: 'translate(0,0) scale(.8) rotate(0deg)', opacity: 0 }, { transform: 'translate(0,-20px) scale(1.25) rotate(-15deg)', opacity: 1, offset: 0.25 },
      { transform: `translate(${dx}px,${dy}px) scale(1.05) rotate(20deg)`, opacity: 1, offset: 0.62 },
      { transform: `translate(${dx * 0.92}px,${dy * 0.92 - 50}px) scale(.9) rotate(-200deg)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.5,0,.6,1)' });
    kill(p, 1150);
    setTimeout(() => {
      try { MJ.Audio.sfx('slam'); } catch (er) {}
      burstAt(opp.x, opp.y, '💥', big * 0.8); shakeScreen(14); flash('rgba(255,255,255,.28)');
      comic(opp.x, opp.y - big * 0.6, pick(['퍽!!', '빡!!', '뿅!!', '딱!!', '쾅!!']), big, '#ff5a5a');
      dizzy(opp, big);
      const [tx, ty] = clampXY(opp.x, opp.y + (opp.y < innerHeight / 2 ? big * 0.8 : -big * 0.8), 80);
      setTimeout(() => sayLine(tx, ty, pick(['아야!', '으악!', '억!', '눈앞이 핑글~', '반칙이야!']), !mine, true), 250);
    }, 680);
  }
  function encore(e, x, y, big, mine, opp) {
    const fx = e.fx;
    // 1단: 시작과 함께 집중선 + 효과음 글자
    burstLines(x, y, big, mine ? 'rgba(255,220,120,.5)' : 'rgba(150,200,255,.5)');
    if (fx !== 'throw') setTimeout(() => comic(x + rnd(-big * 0.5, big * 0.5), y - big * 0.75, pick(WORDS[fx] || ['뿅!', '두둥!']), big), 180);
    if (fx === 'throw') return;   // 던지기는 3연타로 따로 처리
    // 2단: 조롱·도발·저격·분노는 상대 궁 직격 / 그 밖은 한 번 더 크게 튀어나옴
    if (opp && BONK.has(e.cat)) setTimeout(() => bonk(e, x, y, opp, big, mine), 1500);
    else if (!e.text) setTimeout(() => { const d = span('emo-pt emo-again', e.id, x, y, `font-size:${big * 0.9}px`); kill(d, 1300); burstLines(x, y, big * 1.2); comic(x, y + big * 0.7, pick(WORDS[fx] || ['한 번 더!']), big * 0.9, '#9fe0ff'); }, 1700);
    // 3단: 마무리 웃음 폭풍 (조롱 계열)
    if (BONK.has(e.cat) && !MJ.LITE) setTimeout(() => { for (let i = 0; i < 10; i++) setTimeout(() => particle('laugh', pick(['ㅋ', 'ㅋ', '😂', '🤣', 'ㅎ']), x, y, big), i * 45); }, 2900);
  }

  /* ---------- v4.28 새 이펙트 ---------- */
  function stampAt(opp, text, big) {
    const d = span('emo-stamp', text, opp.x, opp.y, `font-size:${Math.max(26, big * 0.26)}px`);
    anim(d, [{ transform: 'scale(3.2) rotate(-28deg)', opacity: 0 }, { transform: 'scale(.92) rotate(-12deg)', opacity: 1, offset: 0.22 }, { transform: 'scale(1) rotate(-12deg)', opacity: 1, offset: 0.85 }, { transform: 'scale(1.05) rotate(-12deg)', opacity: 0 }], { duration: 2400, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
    kill(d, 2450);
    setTimeout(() => { shakeScreen(10); try { MJ.Audio.sfx('slam'); } catch (er) {} for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28), r = big * rnd(0.3, 0.7); const dp = span('emo-drop', null, opp.x, opp.y, `--c:#e0142a;width:${rnd(6, 14)}px;height:${rnd(6, 14)}px`);
      anim(dp, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`, opacity: 0 }], { duration: 700, easing: 'ease-out' }); kill(dp, 720); } }, 500);
  }
  const NEW = {
    stampede(e, x, y, big) {   // 화면을 가로질러 떼 지어 달림
      const dir = Math.random() < 0.5 ? 1 : -1, n = MJ.LITE ? 6 : 10, W = innerWidth;
      for (let i = 0; i < n; i++) setTimeout(() => {
        const yy = innerHeight * rnd(0.2, 0.8), sz = rnd(big * 0.28, big * 0.45), d = span('emo-pt', e.id, dir > 0 ? -60 : W + 60, yy, `font-size:${sz}px`);
        if (dir < 0) d.style.scale = '-1 1';
        anim(d, [{ transform: 'translate(0,0)' }, { transform: `translate(${dir * (W + 120) * 0.5}px,-${sz * 0.4}px)`, offset: 0.5 }, { transform: `translate(${dir * (W + 120)}px,0)` }], { duration: rnd(1300, 1900), easing: 'linear' });
        anim(d, [{ translate: '-50% -50%' }, { translate: '-50% -80%' }], { duration: 180, iterations: 10, direction: 'alternate' });
        kill(d, 2000);
      }, i * 110);
    },
    stamp(e, x, y, big, mine, opp) { stampAt(opp, e.stamp || e.say || '쾅', big); },
    crack(e, x, y, big, mine, opp) {   // 화면 유리 깨짐 (잠깐)
      setTimeout(() => {
        const s = 220, d = span('emo-crack', null, opp.x, opp.y, `width:${s * 2}px;height:${s * 2}px`);
        let path = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd(-0.2, 0.2); let px = s, py = s; path += `M${s} ${s}`; for (let j = 1; j <= 4; j++) { px = s + Math.cos(a + rnd(-0.25, 0.25)) * s * j / 4; py = s + Math.sin(a + rnd(-0.25, 0.25)) * s * j / 4; path += ` L${px.toFixed(0)} ${py.toFixed(0)}`; } }
        for (let r = 1; r <= 2; r++) { path += ` M${s + s * 0.3 * r} ${s}`; for (let i = 1; i <= 9; i++) { const a = i / 9 * 6.28; path += ` L${(s + Math.cos(a) * s * 0.3 * r).toFixed(0)} ${(s + Math.sin(a) * s * 0.3 * r).toFixed(0)}`; } }
        d.innerHTML = `<svg viewBox="0 0 ${s * 2} ${s * 2}"><path d="${path}" /></svg>`;
        anim(d, [{ opacity: 1, transform: 'scale(.85)' }, { opacity: 1, transform: 'scale(1)', offset: 0.1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
        kill(d, 1750); flash('rgba(255,255,255,.55)'); shakeScreen(18); burstAt(opp.x, opp.y, '💥', big * 0.8);
        try { MJ.Audio.sfx('slam'); } catch (er) {}
      }, 450);
    },
    flood(e) {   // 아래에서 눈물 물이 차오름
      const d = span('emo-flood', null, 0, 0); kill(d, 2600);
      for (let i = 0; i < (MJ.LITE ? 8 : 14); i++) setTimeout(() => particle('tears', '💧', innerWidth * rnd(0.1, 0.9), innerHeight * 0.3, 120), i * 80);
    },
    photo(e, x, y, big, mine, opp) {   // 찰칵! 상대 궁을 사진 틀에 박제
      setTimeout(() => {
        flash('rgba(255,255,255,.85)'); try { MJ.Audio.sfx('select'); } catch (er) {}
        const w = Math.max(120, big * 0.95), d = span('emo-photo', null, opp.x, opp.y, `width:${w}px;height:${w * 1.15}px`);
        d.innerHTML = '<i></i><b>박제 완료</b>';
        anim(d, [{ transform: 'scale(1.6) rotate(0deg)', opacity: 0 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1, offset: 0.18 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1, offset: 0.85 }, { transform: 'scale(.9) rotate(-10deg) translateY(30px)', opacity: 0 }], { duration: 2600, easing: 'ease-out', fill: 'forwards' });
        kill(d, 2650);
      }, 350);
    },
    meter(e, x, y, big, mine, opp) {   // 측정기: 막대가 차오르다 결과 발표
      const [cx, cy] = clampXY(opp.x, opp.y + (opp.y < innerHeight / 2 ? big * 0.7 : -big * 0.7), 120);
      const d = span('emo-meter', null, cx, cy); d.innerHTML = `<small>${e.meter || '측정 중…'}</small><span><i></i></span><b></b>`;
      const bar = d.querySelector('i'), res = d.querySelector('b');
      anim(bar, [{ width: '0%' }, { width: '92%', offset: 0.6 }, { width: '3%' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(() => { res.textContent = e.res || '결과: 0'; d.classList.add('done'); shakeScreen(6); try { MJ.Audio.sfx('lose'); } catch (er) {} }, 1500);
      anim(d, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 3300, fill: 'forwards' });
      kill(d, 3350);
    },
    gas(e, x, y, big, mine, opp) {   // 방귀 구름이 상대 궁을 덮침
      for (let i = 0; i < (MJ.LITE ? 6 : 10); i++) setTimeout(() => {
        const c = span('emo-gas', null, opp.x + rnd(-big * 0.5, big * 0.5), opp.y + rnd(-big * 0.3, big * 0.3), `width:${rnd(big * 0.5, big * 0.9)}px;height:${rnd(big * 0.4, big * 0.7)}px`);
        anim(c, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.85, offset: 0.3 }, { transform: 'scale(1.4) translateY(-30px)', opacity: 0 }], { duration: 1800, easing: 'ease-out' }); kill(c, 1850);
      }, i * 90);
      setTimeout(() => burstAt(opp.x, opp.y - big * 0.4, '🤢', big * 0.6), 500);
    },
    spotlight(e, x, y, big, mine, opp) {   // 화면을 어둡게 하고 상대 궁만 조명
      const d = span('emo-spot', null, 0, 0, `--x:${opp.x}px;--y:${opp.y}px;--r:${Math.max(70, big * 0.6)}px`);
      anim(d, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1900, fill: 'forwards' }); kill(d, 1950);
      setTimeout(() => burstAt(opp.x, opp.y - big * 0.55, '👇', big * 0.55), 250);
    },
    clap(e, x, y, big) {   // 느린 박수
      for (let i = 0; i < 5; i++) setTimeout(() => { burstAt(x + rnd(-big * 0.6, big * 0.6), y + rnd(-big * 0.5, big * 0.2), '👏', big * 0.45); try { MJ.Audio.sfx('button'); } catch (er) {} }, 300 + i * 380);
    },
  };

  return { panel, listPanel, show, send, has: id => BY.has(id), list: () => CATS, groups: () => GROUPS };
})();
