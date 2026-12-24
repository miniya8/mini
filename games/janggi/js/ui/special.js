/* =========================================================
 * 스페셜 왕 — 미니 · 홍구 전용 연출
 *  - 전용 필살 컷인: 등장(대국 시작) · 장군 · 외통 · 꾸미기에서 고를 때
 *  - 승리 세리머니에 전용 빛줄기·입자
 *  - 판 위 왕 장기알 밑에 회전하는 금빛 왕관 고리
 *  - 꾸미기 카드에 '👑 스페셜' 금테
 *  왕 데이터에 special: { theme, ... } 를 넣으면 다른 왕도 스페셜이 됨
 * ========================================================= */
MJ.Special = (function () {
  // bgFx: rays(방사형) · speed(만화 속도선) · grid(전술 화면) · spot(무대 조명) · ink(먹물 붓질)
  // particle: star · flame · bolt · coin · note · heart · ball · gear · feather · leaf · petal · bubble · ink · spark
  const THEMES = {
    // ── 스페셜 왕 ──
    // 미니: 만화 속 히어로 — 망토·별·무지개, 만화 효과음 글자, 말풍선
    hero: { main: '#ffd34d', sub: '#ff3b55', deep: '#1b0a3a', glow: '#fff6c8', bg: ['#2d5bff', '#12064a'], particle: 'star', bgFx: 'comic',
      label: '전설의 망토 히어로', slash: ['#ffffff', '#ffd34d', '#ff3b55'], enter: 'hero', font: 'comic', sfx: ['slam', 'firework'],
      motion: ['transform', 'move', 'attack'], fps: 10, words: ['슈웅!', '번쩍!', '쾅!'], text: { check: '히어로 장군!', mate: '정의의 승리!' } },
    // 홍구: 무협 장수 — 한지 위 먹물 붓질, 비취 검기, 붉은 낙관 도장
    jade: { main: '#1fbf7a', sub: '#c41e2a', deep: '#0d0a06', glow: '#e9fff4', bg: ['#efe2c4', '#c9b48a'], particle: 'leaf', bgFx: 'paper',
      label: '비취 검의 무협 대장군', slash: ['#0f0c08', '#1fbf7a', '#9fffd2'], enter: 'wuxia', font: 'brush', sfx: ['transform_joseon', 'slam'],
      motion: ['transform', 'attack'], fps: 7, seal: true, text: { check: '비취검 장군!', mate: '천하제일검!' } },
  };
  // 다른 왕들: 특색·개성에 맞춘 전용 컷인
  const KING_THEME = {
    'warlord-king':    { main: '#ffcc4d', sub: '#e0182d', deep: '#2a0306', glow: '#ffe7a8', bg: ['#4a0a0c', '#120203'], particle: 'flame', bgFx: 'rays', label: '천하를 호령하는 군주', text: { check: '호령!', mate: '천하통일!' }, enter: 'drop', font: 'metal', sfx: ['transform_warlord'] },
    'hero-goku':       { main: '#ffe14a', sub: '#3aa0ff', deep: '#2b1600', glow: '#fffbd0', bg: ['#5a3a00', '#140a00'], particle: 'bolt', bgFx: 'rays', label: '초사이어인 전사', text: { check: '에네르기파!', mate: '한계 돌파!' }, enter: 'power', font: 'metal', sfx: ['slam'] },
    'king-chibi2':     { main: '#c56bff', sub: '#3dfff0', deep: '#14052a', glow: '#f2e1ff', bg: ['#2e0d55', '#08021a'], particle: 'star', bgFx: 'spot', label: '선글라스 꼬마 왕', text: { check: '쿨하게 장군~', mate: '역시 내가 짱!' }, enter: 'spot', font: 'cute', sfx: ['dance_idol'] },
    'king-chibi3':     { main: '#ffd34d', sub: '#4d7bff', deep: '#060f24', glow: '#fff4c8', bg: ['#14284e', '#03070f'], particle: 'coin', bgFx: 'grid', label: '정장 입은 꼬마 왕', text: { check: '결재 장군!', mate: '계약 성사!' }, enter: 'holo', font: 'led', sfx: ['firework', 'slam'] },
    'king-chibi4':     { main: '#ff9a3d', sub: '#2be0c8', deep: '#261003', glow: '#ffe8cc', bg: ['#55280a', '#140802'], particle: 'star', bgFx: 'speed', label: '모자 쓴 꼬마 왕', text: { check: '모자 돌려~ 장군!', mate: '홈런이다!' }, enter: 'pop', font: 'fight', sfx: ['move_soccer'] },
    'wuxia-king':      { main: '#ffe7a8', sub: '#6bd4ff', deep: '#0a0d14', glow: '#ffffff', bg: ['#1c2638', '#05070c'], particle: 'spark', bgFx: 'ink', label: '천하 무림의 지존', text: { check: '천검귀일!', mate: '천하통일!' }, enter: 'wuxia', font: 'brush', sfx: ['transform_wuxia'], motion: ['transform', 'attack'] },
    'bleach-king':     { main: '#ff7a3a', sub: '#2b2b2b', deep: '#0a0606', glow: '#ffe2c4', bg: ['#3a1208', '#050303'], particle: 'flame', bgFx: 'speed', label: '호정의 총대장', text: { check: '해방, 장군!', mate: '만상일체!' }, enter: 'power', font: 'brush', sfx: ['transform_bleach'], motion: ['transform', 'attack'] },
    'greek-king':      { main: '#ffd84a', sub: '#5ab8ff', deep: '#0a1430', glow: '#fff6d0', bg: ['#1a2a5a', '#050a1a'], particle: 'spark', bgFx: 'speed', label: '천둥의 제우스', text: { check: '천벌이다, 장군!', mate: '올림포스의 승리다!' }, enter: 'power', font: 'metal', sfx: ['transform_greek', 'slam'], motion: ['transform', 'ranged'] },
    'mukbang-king':    { main: '#ff5a2a', sub: '#ffd84a', deep: '#2a0606', glow: '#fff0d0', bg: ['#5a1010', '#1a0404'], particle: 'spark', bgFx: 'speed', label: '떡볶이 대왕', text: { check: '매운맛 장군이다!', mate: '오늘 방송 대성공!' }, enter: 'power', font: 'metal', sfx: ['transform_mukbang', 'slam'], motion: ['transform', 'ranged'] },
    'demon-king':      { main: '#b88aff', sub: '#e8e8ff', deep: '#0a0614', glow: '#f2eaff', bg: ['#24143a', '#06040c'], particle: 'spark', bgFx: 'speed', label: '달빛 검사', text: { check: '달의 호흡, 장군!', mate: '오늘 밤의 싸움은 끝났다!' }, enter: 'power', font: 'brush', sfx: ['transform_demon', 'slam'], motion: ['transform', 'ranged'] },
    'jujutsu-king':    { main: '#ffd36a', sub: '#7a3cff', deep: '#0a0614', glow: '#fff4d0', bg: ['#2a1a40', '#06040c'], particle: 'spark', bgFx: 'speed', label: '황금 연꽃 승려', text: { check: '영역 전개, 장군!', mate: '저주가 걷혔다!' }, enter: 'power', font: 'brush', sfx: ['transform_jujutsu', 'slam'], motion: ['transform', 'ranged'] },
    'soccer2-king':    { main: '#c9a8ff', sub: '#ffd34a', deep: '#0a0820', glow: '#f4ecff', bg: ['#2a1a5a', '#06040e'], particle: 'spark', bgFx: 'speed', label: '은하 에이스', text: { check: '은하 슛, 장군!', mate: '우승이다!' }, enter: 'power', font: 'metal', sfx: ['transform_soccer2', 'slam'], motion: ['transform', 'ranged'] },
    'kof2-king':       { main: '#ff7a2a', sub: '#ffd34a', deep: '#1a0604', glow: '#fff0d0', bg: ['#4a1006', '#0a0302'], particle: 'spark', bgFx: 'speed', label: '불꽃 코트 격투가', text: { check: '화염권, 장군!', mate: 'K.O.!' }, enter: 'power', font: 'metal', sfx: ['transform_kof2', 'slam'], motion: ['transform', 'ranged'] },
    'base2-king':      { main: '#ffd34a', sub: '#fff3b0', deep: '#1a1204', glow: '#fffbe6', bg: ['#4a3606', '#0a0702'], particle: 'spark', bgFx: 'speed', label: '번개 4번 타자', text: { check: '홈런 스윙, 장군!', mate: '게임 셋!' }, enter: 'power', font: 'metal', sfx: ['transform_base2', 'slam'], motion: ['transform', 'ranged'] },
    'hero2-king':      { main: '#c9a8ff', sub: '#fff3b0', deep: '#0a0620', glow: '#f4ecff', bg: ['#2a1a5a', '#06040e'], particle: 'star', bgFx: 'rays', label: '은하 마법 공주', text: { check: '갤럭시 스파크, 장군!', mate: '은하의 승리!' }, enter: 'power', font: 'metal', sfx: ['transform_hero2', 'slam'], motion: ['transform', 'ranged'] },
    'doll2-king':      { main: '#ff9fc8', sub: '#fff3b0', deep: '#2a0a1a', glow: '#fff0f6', bg: ['#5a1a3a', '#12040c'], particle: 'star', bgFx: 'rays', label: '왕관 토끼 공주', text: { check: '하트 뿅, 장군!', mate: '인형 나라 만세!' }, enter: 'power', font: 'metal', sfx: ['transform_doll2', 'slam'], motion: ['transform', 'ranged'] },
    'dessert-king':    { main: '#ffb0d8', sub: '#fff3b0', deep: '#2a0a1a', glow: '#fff0f6', bg: ['#5a1a3a', '#12040c'], particle: 'star', bgFx: 'rays', label: '마카롱 대왕', text: { check: '생크림 폭탄, 장군!', mate: '디저트 파티다!' }, enter: 'power', font: 'metal', sfx: ['transform_dessert', 'slam'], motion: ['transform', 'ranged'] },
    'origami-king':    { main: '#ffd36a', sub: '#ff4a4a', deep: '#1a0604', glow: '#fff3d0', bg: ['#5a0a10', '#120204'], particle: 'petal', bgFx: 'rays', label: '황금 부채 여왕', text: { check: '종이학 폭풍, 장군!', mate: '황금 종이의 승리!' }, enter: 'power', font: 'metal', sfx: ['transform_origami', 'slam'], motion: ['transform', 'ranged'] },
    'steampunk-king': { main: '#ffb040', sub: '#c08a3a', deep: '#140a04', glow: '#ffe0a0', bg: ['#3a2410', '#0a0604'], particle: 'spark', bgFx: 'rays', label: '증기 해적 선장', text: { check: '포격 개시, 장군!', mate: '이 하늘은 내 거다!' }, enter: 'power', font: 'metal', sfx: ['transform_steampunk', 'slam'], motion: ['transform', 'ranged'] },
    'zodiac-king': { main: '#b9a0ff', sub: '#ffe08a', deep: '#04061a', glow: '#e8e0ff', bg: ['#141a4a', '#02030c'], particle: 'star', bgFx: 'rays', label: '별자리 청룡', text: { check: '어흥! 호랑이 별이 노린다!', mate: '오늘 밤하늘의 주인은 나다!' }, enter: 'power', font: 'metal', sfx: ['transform_zodiac', 'slam'], motion: ['transform', 'ranged'] },
    'paladin-king': { main: '#ffd86a', sub: '#fff6c8', deep: '#1a1206', glow: '#fff2c0', bg: ['#4a3a14', '#0a0804'], particle: 'star', bgFx: 'rays', label: '성검왕', text: { check: '성검이 너를 심판한다!', mate: '빛이 승리했다!' }, enter: 'power', font: 'metal', sfx: ['transform_paladin', 'slam'], motion: ['transform', 'ranged'] },
    'xmas-king': { main: '#ff4a5a', sub: '#4dd47a', deep: '#1a0406', glow: '#fff0e0', bg: ['#5a1018', '#0c0204'], particle: 'star', bgFx: 'rays', label: '산타 왕', text: { check: '딸랑딸랑! 장군이요~', mate: '메리 크리스마스! 내가 이겼다!' }, enter: 'power', font: 'metal', sfx: ['transform_xmas', 'slam'], motion: ['transform', 'ranged'] },
    'joseon-king': { main: '#ffd84a', sub: '#3a7aff', deep: '#1a0a06', glow: '#fff4d0', bg: ['#6a1a14', '#140604'], particle: 'star', bgFx: 'rays', label: '조선 설화 영웅전 우두머리', text: { check: '천제의 칼, 장군!', mate: '오방신장 강림!' }, enter: 'power', font: 'brush', sfx: ['transform_joseon', 'slam'], motion: ['transform', 'ult'] },
    'meteor-king': { main: '#ffd890', sub: '#9cc8f0', deep: '#1a1208', glow: '#fff4dc', bg: ['#5a4426', '#0e0a06'], particle: 'star', bgFx: 'rays', label: '국숫집 주인', text: { check: '거기 서시오, 장군!', mate: '오늘 국수는 공짜다!' }, enter: 'power', font: 'brush', sfx: ['transform_meteor', 'slam'], motion: ['transform', 'ult'] },
    'meteorw-king': { main: '#ff9a2a', sub: '#ff5a2a', deep: '#1a0602', glow: '#ffe8b0', bg: ['#6a2408', '#0a0301'], particle: 'flame', bgFx: 'rays', label: '유성창의 수호자', text: { check: '유성이 너를 겨눴다!', mate: '우리 동네는 내가 지킨다!' }, enter: 'power', font: 'metal', sfx: ['awaken_meteor', 'slam'], motion: ['awake', 'ult'] },
    'hanbok-king': { main: '#ffb43a', sub: '#ff9ab8', deep: '#1e060c', glow: '#fff0dc', bg: ['#8a1a34', '#16040a'], particle: 'star', bgFx: 'rays', label: '한복 선녀단의 하늘 여왕', text: { check: '봉황의 날갯짓, 장군!', mate: '보름달 강강술래!' }, enter: 'power', font: 'brush', sfx: ['transform_hanbok', 'slam'], motion: ['transform', 'ult'] },
    'splash-king': { main: '#6ad4ff', sub: '#ffe08a', deep: '#04182a', glow: '#e8faff', bg: ['#1a78b8', '#04182e'], particle: 'star', bgFx: 'rays', label: '물총 여름 축제의 여왕', text: { check: '물벼락 간다, 장군!', mate: '슈퍼 스플래시!' }, enter: 'power', font: 'cute', sfx: ['transform_splash', 'slam'], motion: ['transform', 'ranged'] },
    'clockwork-king': { main: '#ffd86a', sub: '#ff9ab8', deep: '#1e0e04', glow: '#fff4d8', bg: ['#5a3414', '#120802'], particle: 'star', bgFx: 'rays', label: '태엽 인형 병정단 지휘관', text: { check: '똑딱똑딱, 장군!', mate: '자정의 종소리!' }, enter: 'power', font: 'serif', sfx: ['transform_clockwork', 'slam'], motion: ['transform', 'ult'] },
    'magical-king': { main: '#ffd84a', sub: '#ff8ac8', deep: '#2a0a20', glow: '#fff4d0', bg: ['#6a2a6a', '#14041a'], particle: 'star', bgFx: 'rays', label: '마법소녀 수호대 리더', text: { check: '정의의 번개, 장군!', mate: '매지컬 피날레!' }, enter: 'power', font: 'cute', sfx: ['transform_magical', 'slam'], motion: ['transform', 'ranged'] },
    'halloween-king': { main: '#ff8a1a', sub: '#b46aff', deep: '#0a0410', glow: '#ffe0c0', bg: ['#3a1450', '#06020a'], particle: 'flame', bgFx: 'rays', label: '영원한 밤의 흡혈귀 백작', text: { check: '피의 계약이다!', mate: '영원한 밤에 잠들어라!' }, enter: 'power', font: 'serif', sfx: ['transform_halloween', 'slam'], motion: ['transform', 'attack', 'ranged'] },
    'dragons-king': { main: '#ffb43a', sub: '#ff5a1a', deep: '#1a0602', glow: '#fff0c0', bg: ['#5a2408', '#0a0301'], particle: 'flame', bgFx: 'rays', label: '황금 화염룡의 왕', text: { check: '용의 숨결을 받아라!', mate: '용의 시대가 열렸다!' }, enter: 'power', font: 'metal', sfx: ['transform_dragons', 'slam'], motion: ['transform', 'awake', 'batk'] },
    'cards-king': { main: '#ffd86a', sub: '#ff4a5a', deep: '#1a0408', glow: '#fff6dc', bg: ['#4a0c1a', '#0a0204'], particle: 'star', bgFx: 'rays', label: '카드 왕', text: { check: '올인이다, 장군!', mate: '로열 플러시!' }, enter: 'spin', font: 'metal', sfx: ['transform_cards', 'slam'], motion: ['transform', 'awake', 'ult'] },
    'beasts-king': { main: '#ffd86a', sub: '#5ab8ff', deep: '#140c02', glow: '#fff2c0', bg: ['#4a3410', '#080502'], particle: 'star', bgFx: 'rays', label: '황룡 황제', text: { check: '오방진 발동!', mate: '오방신수가 지켜 냈다!' }, enter: 'power', font: 'metal', sfx: ['transform_beasts', 'slam'], motion: ['transform', 'ranged'] },
    'gundam-king':     { main: '#ffcf3a', sub: '#ff3b3b', deep: '#1a0a02', glow: '#fff3c4', bg: ['#3a1206', '#0a0301'], particle: 'spark', bgFx: 'grid', label: '메카 군단 총지휘관', text: { check: '전 화력 집중!', mate: '작전 완료!' }, enter: 'drop', font: 'metal', sfx: ['transform_gundam'] },
  };
  // 스페셜(👑) 여부 — 미니·홍구 전용 연출(등장 컷인·고리·금테·추가 동작)
  const ofMemo = new WeakMap();
  const of = k => {
    if (!(k && k.special && THEMES[k.special.theme])) return null;
    let v = ofMemo.get(k); if (!v) { v = Object.assign({}, THEMES[k.special.theme], k.special); ofMemo.set(k, v); }
    return v;
  };
  // 컷인 스타일 — 모든 왕 (테마가 없으면 진영색으로)
  function styleOf(k, side) {
    if (!k) return null;
    const sp = of(k); if (sp) return sp;
    const t = KING_THEME[k.id] || KING_THEME[(k.id || '').replace(/-han$|-cho$/, '')] || k.theme;   // 팩 파일에서 king.theme 으로 직접 넣어도 됨
    if (t) return Object.assign({ slash: [t.glow, t.main, t.sub] }, t);
    const S = MJ.CONFIG.sides[side] || {}, c = S.aura || S.color || '#ffd34d';
    return { main: c, sub: '#ffd34d', deep: '#05050a', glow: '#ffffff', bg: [S.dark || '#202030', '#05050a'], particle: 'star', bgFx: 'rays', label: k.title || '', slash: ['#ffffff', c, '#ffd34d'] };
  }
  const div = (c, h) => { const d = document.createElement('div'); d.className = c; if (h != null) d.innerHTML = h; return d; };
  const kingSprite = (k, side) => k.sprite ? MJ.spriteFor(k.sprite, side, 'K') : null;
  let busyUntil = 0, coverUntil = 0;   // coverUntil(v4.45.1): 전체 컷인이 화면을 다 덮고 있는 때

  /* ---------- 전용 필살 컷인 ---------- */
  // o: { king, side, text, quote, mate, entrance }
  function cutin(o) {
    const SP = of(o.king), T = styleOf(o.king, o.side); if (!T) return 0;
    const now = performance.now(); if (now < busyUntil) return 0;
    const dur = SP ? (o.mate ? 3700 : o.entrance ? 3000 : 2400) : (o.mate ? 3400 : o.entrance ? 2800 : 2200);
    const tx = T.text || {};
    if (o.text === '장군!' && tx.check) o = Object.assign({}, o, { text: tx.check, sub: '장군!' });
    if (o.text === '외통!' && tx.mate) o = Object.assign({}, o, { text: tx.mate, sub: '외통!' });
    busyUntil = now + dur; coverUntil = now + dur - 330;
    const k = o.king, sp = kingSprite(k, o.side), sp0 = sp;
    const el = div('spc bg-' + T.bgFx + ' enter-' + (T.enter || 'zoom') + ' font-' + (T.font || 'metal') + (SP ? ' th-' + k.special.theme : ' normal') + (o.mate ? ' mate' : ''));
    el.style.setProperty('--m', T.main); el.style.setProperty('--s', T.sub); el.style.setProperty('--d', T.deep);
    el.style.setProperty('--g', T.glow); el.style.setProperty('--b1', T.bg[0]); el.style.setProperty('--b2', T.bg[1]);
    if (MJ.VS && T.bgFx !== 'paper' && T.bgFx !== 'comic') MJ.VS.backdrop(el, k, 'spc-bg');   // v4.73 스킨에 어울리는 배경 그림
    const fx = document.createElement('canvas'); fx.className = 'spc-fx'; el.appendChild(fx);
    el.appendChild(div('spc-band'));
    const ch = document.createElement('canvas'); ch.className = 'spc-char'; const CZ = 820; ch.width = ch.height = CZ; el.appendChild(ch);
    const name = div('spc-name');
    name.innerHTML = `<small>${SP ? '👑 스페셜 왕 · ' : ''}${T.label}</small><b></b><em></em><i></i><q></q>`;
    name.querySelector('i').textContent = o.sub || '';
    name.querySelector('b').textContent = k.name;
    name.querySelector('b').style.fontSize = `min(${SP ? 110 : 84}px, ${Math.round(88 / Math.max(2, k.name.length) * 1.05)}vw)`;
    name.querySelector('em').textContent = o.text || '등장!';
    name.querySelector('q').textContent = o.quote ? `"${o.quote}"` : '';
    el.appendChild(name);
    // 미니: 만화 효과음 글자 / 홍구: 붉은 낙관 도장
    (T.words || []).forEach((w, i) => { const d = div('spc-ono o' + i); d.textContent = w; el.appendChild(d); });
    if (T.seal) { const d = div('spc-seal'); d.textContent = k.name; el.appendChild(d); }
    el.appendChild(div('spc-flash'));
    document.body.appendChild(el);

    const W = fx.width = Math.round(innerWidth * Math.min(MJ.LITE ? 1 : 1.25, devicePixelRatio || 1));
    const H = fx.height = Math.round(innerHeight * Math.min(MJ.LITE ? 1 : 1.25, devicePixelRatio || 1));
    const g = fx.getContext('2d'), cg = ch.getContext('2d');
    const parts = Array.from({ length: 46 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 0.4 + Math.random(), s: 0.5 + Math.random(), a: Math.random() * 6.3 }));
    // 캐릭터 동작 순서: 변신 → 공격 → (외통이면 원거리) → 공격 마지막 동작에서 멈춤
    // 캐릭터 동작: 왕마다 다른 순서 (외통이면 원거리 추가)
    const mot = (T.motion || ['transform', 'attack']).concat(o.mate && !(T.motion || []).includes('ranged') ? ['ranged'] : []);
    const seq = sp ? mot.filter(a => sp.anims[a]).map(a => [a, a === 'dance' ? Math.min(12, sp.anims[a].n * 2) : sp.anims[a].n]) : [];
    const t0 = performance.now(); let alive = true, lastKey = '', lastF = 0;
    // 소리: 왕마다 다른 효과음
    const S0 = T.sfx || ['slam'];
    const play = (id, o2) => { try { MJ.Audio.play(id, o2); } catch (e) {} };
    play(S0[0], { vol: 0.85 });
    if (T.seal) setTimeout(() => alive && play('slam', { vol: 0.9, rate: 0.55 }), 950);          // 낙관 '쿵'
    else if (S0[1]) setTimeout(() => alive && play(S0[1], { vol: 0.5 }), 380);
    if (o.mate || o.entrance) setTimeout(() => alive && !T.seal && play('slam', { vol: 0.6, rate: 0.8 }), 300);
    function frame(nowMs) {
      if (!alive || !el.isConnected) return;
      if (MJ.LITE && nowMs - lastF < 30) { requestAnimationFrame(frame); return; } lastF = nowMs;   // v4.45.1 휴대폰은 초당 30장
      const t = Math.max(0, (nowMs - t0) / 1000);
      // 배경: 방사형 속도선 + 입자
      g.clearRect(0, 0, W, H);
      bgDraw(g, T, t, W, H, parts);
      parts.forEach(p => {
        const up = ['flame', 'bubble', 'note', 'spark', 'bolt'].includes(T.particle);
        p.y += (up ? -1 : 1) * p.v * (MJ.LITE ? 5.5 : 3.2); p.x += Math.sin(t * 2 + p.a) * 1.2;
        if (p.y < -30) { p.y = H + 30; p.x = Math.random() * W; }
        if (p.y > H + 30) { p.y = -30; p.x = Math.random() * W; }
        g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 6 + p.a);
        particle(g, T.particle, p.x, p.y, 6.5 * p.s * (W / 400), t * 2 + p.a, p.a > 3 ? T.main : T.sub, T);
      });
      g.globalAlpha = 1;
      // 칼빛 두 줄 (0.35초에 번쩍)
      const sl = Math.max(0, Math.min(1, (t - 0.3) / 0.25));
      if (sl > 0 && t < 1.4) {
        g.save(); g.globalAlpha = Math.max(0, 1 - (t - 0.55) / 0.85); g.lineCap = 'round';
        [[-1, 0.1], [1, -0.05]].forEach(([dir, off], j) => {
          const grd = g.createLinearGradient(0, 0, W, H); T.slash.forEach((c2, q) => grd.addColorStop(q / 2, c2));
          g.strokeStyle = grd; g.lineWidth = W * (0.03 - j * 0.01);
          g.beginPath(); const y1 = H * (0.25 + off), y2 = H * (0.65 + off);
          g.moveTo(dir < 0 ? 0 : W, y1); g.lineTo(dir < 0 ? W * sl : W - W * sl, y1 + (y2 - y1) * sl); g.stroke();
        });
        g.restore();
      }
      // 캐릭터
      if (sp0 && MJ.Assets.img(sp0.sheet)) {
        let sp = sp0, sheet = MJ.Assets.img(sp.sheet), e = t, an = 'transform', f = sp.anims.transform.n - 1;   // 끝나면 포즈로 멈춤
        for (const [a, n] of seq) { const q = MJ.animFps(sp, a) * 1.1; if (e < n / q) { an = a; f = Math.floor(e * q) % sp.anims[a].n; break; } e -= n / q; }   // v4.43 동작별 속도
        if (an + f === lastKey) { requestAnimationFrame(frame); return; }   // 같은 그림이면 다시 그리지 않음
        lastKey = an + f; cg.clearRect(0, 0, CZ, CZ); { const h = MJ.hdPick(k, o.side, sp0, an); if (h !== sp0) { sp = h; sheet = MJ.Assets.img(h.sheet); } else if (an === 'transform' && f === sp0.anims.transform.n - 1) { const h2 = MJ.hdPick(k, o.side, sp0, 'still'); if (h2 !== sp0) { sp = h2; sheet = MJ.Assets.img(h2.sheet); an = 'still'; f = 0; } } }   // v4.73 큰 시트
        const A = sp.anims[an];
        const kk = 520 / sp.tokenDiam * 0.36, dw = sp.frameW * kk, dh = sp.frameH * kk;
        cg.save(); cg.imageSmoothingQuality = 'high'; cg.scale(CZ / 520, CZ / 520);
        cg.translate(260, 280);
        if (sp.tokenCode && MJ.PieceArt.isTokenFrame(sp, an, f)) {   // v4.41.1 초·한 공용 시트의 장기알 칸은 진영 색 코드 장기알로
          MJ.PieceArt.draw(cg, 0, 0, sp.tokenDiam * kk / 2, { s: o.side, t: 'K' }, { king: k, noSprite: true, aura: false });
          cg.restore(); requestAnimationFrame(frame); return;
        }
        f = MJ.PieceArt.frameOf(A, f);
        if (sp.face < 0) cg.scale(-1, 1);
        cg.shadowColor = T.bgFx === 'paper' ? 'rgba(10,8,4,.55)' : T.main; cg.shadowBlur = MJ.LITE ? 0 : T.bgFx === 'paper' ? 18 : 34;
        if (MJ.LITE) { cg.save(); cg.globalCompositeOperation = 'lighter'; cg.globalAlpha = 0.55; cg.drawImage(MJ.glowSprite(T.bgFx === 'paper' ? '#3a2a14' : T.main), -dw * 0.55, -dh * 0.6, dw * 1.1, dh * 1.2); cg.restore(); }   // v4.45.2 휴대폰: 번짐 대신 빛 그림
        MJ.PieceArt.blit(cg, sheet, sp, A.row, f, -dw / 2, -dh / 2, dw, dh);
        cg.shadowColor = T.glow; cg.shadowBlur = MJ.LITE ? 0 : 8;
        if (!MJ.LITE) cg.drawImage(sheet, f * sp.fw, A.row * sp.fh, sp.fw, sp.fh, -dw / 2, -dh / 2, dw, dh);
        cg.restore();
      } else if (lastKey !== 'p') {
        lastKey = 'p'; try { MJ.PieceArt.portrait(cg, CZ, CZ, k, o.side); } catch (e) {}
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    let gone = false;
    // v4.45.1 휴대폰: 컷인이 화면을 다 덮으면 뒤의 대국 화면은 잠시 그리지 않음 (끝나기 직전에 되돌림)
    const uncover = () => document.body.classList.remove('spc-cover');
    if (MJ.LITE) { setTimeout(() => { if (!gone && el.isConnected) document.body.classList.add('spc-cover'); }, 500); setTimeout(uncover, dur); }
    const end = () => { if (gone) return; gone = true; coverUntil = 0; uncover(); el.classList.add('out'); setTimeout(() => { alive = false; el.remove(); o.onEnd && o.onEnd(); }, 320); busyUntil = performance.now() + 330; };
    el.addEventListener('click', end);
    setTimeout(end, dur - 320);
    try { navigator.vibrate && navigator.vibrate(o.mate ? [60, 40, 120] : 60); } catch (e) {}
    return dur;
  }
  function bgDraw(g, T, t, W, H) {
    const cx = W * 0.5, cy = H * 0.44, D = Math.hypot(W, H);
    g.save();
    if (T.bgFx === 'speed') {          // 만화 속도선: 옆으로 쏟아지는 줄
      for (let i = 0; i < 60; i++) {
        const y = ((i * 97.3) % H), len = W * (0.25 + ((i * 13) % 10) / 14), x = (W * 1.4 - ((t * W * (1.6 + (i % 5) * 0.3) + i * 211) % (W * 2.2)));
        g.fillStyle = i % 3 ? T.main + '28' : T.sub + '40'; g.fillRect(x, y, len, 2 + (i % 4) * 2);
      }
    } else if (T.bgFx === 'grid') {    // 전술 화면: 원근 격자 + 레이더
      g.strokeStyle = T.main + '30'; g.lineWidth = 2;
      const hz = H * 0.62;
      for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(cx + i * W * 0.04, hz); g.lineTo(cx + i * W * 0.25, H); g.stroke(); }
      for (let j = 0; j < 12; j++) { const y = hz + Math.pow(((j + t * 1.5) % 12) / 12, 2) * (H - hz); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.translate(cx, cy); g.strokeStyle = T.main + '50';
      [0.22, 0.34, 0.46].forEach(r => { g.beginPath(); g.arc(0, 0, W * r, 0, 7); g.stroke(); });
      g.rotate(t * 2.2); const gr = g.createLinearGradient(0, 0, W * 0.46, 0); gr.addColorStop(0, T.main + '90'); gr.addColorStop(1, T.main + '00');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, W * 0.46, -0.5, 0); g.closePath(); g.fill();
    } else if (T.bgFx === 'spot') {    // 무대 조명: 좌우로 흔들리는 빛기둥
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const bx = W * (i + 0.5) / 5, a = Math.sin(t * 1.6 + i * 1.3) * 0.45;
        g.save(); g.translate(bx, -20); g.rotate(a);
        const gr = g.createLinearGradient(0, 0, 0, H * 1.1); gr.addColorStop(0, (i % 2 ? T.main : T.sub) + '70'); gr.addColorStop(1, '#0000');
        g.fillStyle = gr; g.beginPath(); g.moveTo(-W * 0.03, 0); g.lineTo(W * 0.03, 0); g.lineTo(W * 0.16, H * 1.1); g.lineTo(-W * 0.16, H * 1.1); g.fill(); g.restore();
      }
    } else if (T.bgFx === 'comic') {   // 만화책: 노랑·파랑 폭발 광선 + 망점 + 칸 테두리
      g.translate(cx, cy); g.rotate(t * 0.15);
      for (let i = 0; i < 28; i++) { g.fillStyle = i % 2 ? '#ffd34d' : '#3a6bff'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, D, i / 28 * Math.PI * 2, (i + 1) / 28 * Math.PI * 2); g.fill(); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(halftone(W, H), 0, 0);
      g.strokeStyle = '#0d0a1a'; g.lineWidth = W * 0.018;
      g.beginPath(); g.moveTo(0, H * 0.16); g.lineTo(W, H * 0.08); g.moveTo(0, H * 0.9); g.lineTo(W, H * 0.82); g.stroke();
    } else if (T.bgFx === 'paper') {   // 한지 위 수묵: 먼 산 + 붓이 한 번 지나감
      g.drawImage(inkHills(W, H), 0, 0);
      const u = Math.min(1, t / 0.55);
      if (u > 0) {
        g.save(); g.globalAlpha = 0.85; g.fillStyle = '#0f0c08';
        for (let i = 0; i < 40 * u; i++) {
          const q = i / 40, x = W * (-0.05 + q * 1.1), y = H * (0.62 - q * 0.3) + Math.sin(q * 9) * H * 0.012, r = W * (0.07 - q * 0.03) * (0.8 + 0.2 * Math.sin(i * 3.7));
          g.beginPath(); g.ellipse(x, y, r * 1.4, r * 0.5, -0.45, 0, 7); g.fill();
        }
        g.restore();
      }
   // 시간 마법: 겹겹이 도는 시계 고리와 눈금
      g.translate(cx, cy); g.strokeStyle = T.sub + '70'; g.fillStyle = T.sub + '90';
      [[0.44, 0.35, 12], [0.32, -0.6, 24], [0.2, 1.1, 60]].forEach(([rr, sp, n]) => {
        g.save(); g.rotate(t * sp); g.lineWidth = W * 0.006;
        g.beginPath(); g.arc(0, 0, W * rr, 0, 7); g.stroke();
        for (let i = 0; i < n; i++) { g.rotate(Math.PI * 2 / n); g.fillRect(W * rr - W * 0.012, -W * 0.003, W * (i % (n / 12 | 1) ? 0.012 : 0.03), W * 0.006); }
        g.restore();
      });
      g.save(); g.rotate(t * 3); g.strokeStyle = T.main; g.lineWidth = W * 0.01; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -W * 0.38); g.stroke(); g.restore();
      g.save(); g.rotate(t * 0.5); g.lineWidth = W * 0.014; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -W * 0.26); g.stroke(); g.restore();
    } else if (T.bgFx === 'ink') {     // 먹물 붓질 (한 번 번지며 퍼짐)
      const u = Math.max(0.01, Math.min(1, t / 0.6));
      g.fillStyle = T.main + '26';
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + 0.3, r = D * 0.5 * u * (0.5 + (i % 3) * 0.2);
        g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.ellipse(r * 0.5, 0, r * 0.55, W * 0.03 * (1 + i % 3), 0, 0, 7); g.fill(); g.restore();
      }
      g.strokeStyle = T.sub + '55'; g.lineWidth = W * 0.012; g.beginPath(); g.arc(cx, cy, W * 0.42 * u, -2.6, -2.6 + 5.6 * u); g.stroke();
    } else {                            // 방사형 빛줄기
      g.translate(cx, cy); g.rotate(t * 0.25);
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2, w = (i % 3 ? 0.012 : 0.028);
        g.fillStyle = i % 2 ? T.main + '30' : T.sub + '22';
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, D, a - w, a + w); g.closePath(); g.fill();
      }
    }
    g.restore();
  }
  const bgCache = {};
  function halftone(W, H) {
    const key = 'h' + W + 'x' + H; if (bgCache[key]) return bgCache[key];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = 'rgba(13,10,26,.35)'; const st = Math.max(10, W / 34);
    for (let yy = 0; yy < H; yy += st) for (let xx = (yy / st) % 2 ? st / 2 : 0; xx < W; xx += st) {
      const d = Math.hypot(xx - W / 2, yy - H * 0.44) / Math.hypot(W, H) * 2, r = st * 0.42 * Math.min(1, d * 1.3);
      if (r > 0.6) { x.beginPath(); x.arc(xx, yy, r, 0, 7); x.fill(); }
    }
    return (bgCache[key] = c);
  }
  function inkHills(W, H) {
    const key = 'i' + W + 'x' + H; if (bgCache[key]) return bgCache[key];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    [[0.5, 0.18, 'rgba(40,34,26,.16)'], [0.62, 0.14, 'rgba(30,26,20,.24)'], [0.76, 0.12, 'rgba(20,16,12,.32)']].forEach(([base, amp, col], j) => {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
      for (let i = 0; i <= 60; i++) { const q = i / 60; x.lineTo(W * q, H * (base - amp * Math.abs(Math.sin(q * (3 + j) + j)) * (0.6 + 0.4 * Math.sin(q * 13 + j)))); }
      x.lineTo(W, H); x.fill();
    });
    x.fillStyle = 'rgba(196,30,42,.85)'; x.beginPath(); x.arc(W * 0.8, H * 0.14, W * 0.07, 0, 7); x.fill();   // 붉은 해
    return (bgCache[key] = c);
  }
  function particle(g, type, x, y, r, rot, c, T) {
    g.save(); g.translate(x, y);
    switch (type) {
      case 'star': g.restore(); return star(g, x, y, r, rot, c === T.main ? T.main : T.glow);
      case 'flame': g.restore(); return flame(g, x, y, r, c);
      case 'bolt': g.strokeStyle = T.glow; g.shadowColor = c; g.shadowBlur = MJ.LITE ? 0 : r * 2; g.lineWidth = r * 0.35; g.beginPath();
        g.moveTo(0, -r * 2); g.lineTo(-r * 0.6, -r * 0.2); g.lineTo(r * 0.5, 0); g.lineTo(-r * 0.3, r * 2); g.stroke(); break;
      case 'coin': g.scale(Math.cos(rot * 1.5), 1); g.fillStyle = '#ffd34d'; g.strokeStyle = '#a86a00'; g.lineWidth = r * 0.2;
        g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.55, 0, 7); g.stroke(); break;
      case 'note': g.fillStyle = c; g.shadowColor = c; g.shadowBlur = MJ.LITE ? 0 : r; g.font = `900 ${r * 3}px sans-serif`; g.textAlign = 'center'; g.fillText(rot % 2 > 1 ? '♪' : '♫', 0, r); break;
      case 'heart': g.fillStyle = c; g.beginPath(); g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.6, -r * 1.4, 0, -r * 0.5); g.bezierCurveTo(r * 0.6, -r * 1.4, r * 1.6, -r * 0.2, 0, r * 0.9); g.fill(); break;
      case 'ball': g.rotate(rot); g.fillStyle = '#fff'; g.strokeStyle = '#222'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(0, 0, r * 1.1, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#222'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.lineTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); } g.fill(); break;
      case 'gear': g.rotate(rot); g.fillStyle = c; g.beginPath();
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r : r * 1.35; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill();
        g.fillStyle = T.deep; g.beginPath(); g.arc(0, 0, r * 0.4, 0, 7); g.fill(); break;
      case 'feather': g.rotate(rot * 0.5 + 0.6); g.fillStyle = '#0d0a14'; g.strokeStyle = c; g.lineWidth = r * 0.12;
        g.beginPath(); g.ellipse(0, 0, r * 0.5, r * 1.7, 0, 0, 7); g.fill(); g.stroke(); break;
      case 'leaf': g.rotate(rot); g.fillStyle = c === T.main ? '#5fd35a' : '#2f9a3a'; g.beginPath(); g.ellipse(0, 0, r * 0.55, r * 1.3, 0, 0, 7); g.fill(); break;
      case 'petal': g.rotate(rot); g.fillStyle = c === T.main ? '#ff9ab8' : '#ffd0dd'; g.beginPath(); g.ellipse(0, 0, r * 0.7, r * 1.05, 0, 0, 7); g.fill(); break;
      case 'bubble': g.strokeStyle = T.glow; g.lineWidth = r * 0.15; g.globalAlpha *= 0.8; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
        g.fillStyle = T.glow; g.beginPath(); g.arc(-r * 0.35, -r * 0.35, r * 0.2, 0, 7); g.fill(); break;
      case 'spark': g.rotate(rot); g.fillStyle = T.glow; g.shadowColor = c; g.shadowBlur = MJ.LITE ? 0 : r * 1.5;
        g.beginPath(); g.moveTo(0, -r * 1.8); g.lineTo(r * 0.3, 0); g.lineTo(0, r * 1.8); g.lineTo(-r * 0.3, 0); g.fill(); break;
      default: g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * 0.6, 0, 7); g.fill();
    }
    g.restore();
  }
  function star(g, x, y, r, rot, c) {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = MJ.LITE ? 0 : r;
    g.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.38 : r; const a = i * Math.PI / 4; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.restore();
  }
  function flame(g, x, y, r, c) {
    g.save(); g.translate(x, y); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = MJ.LITE ? 0 : r * 1.5;
    g.beginPath(); g.moveTo(0, -r * 1.6); g.quadraticCurveTo(r, -r * 0.2, 0, r); g.quadraticCurveTo(-r, -r * 0.2, 0, -r * 1.6); g.fill(); g.restore();
  }

  /* ---------- 장군: 위쪽 띠 배너 (판·기물을 가리지 않음, 1.5초) ----------
   * 상대 정보 줄 자리에 왕 그림·이름·외침이 왕의 개성대로 지나감 */
  let bannerBusy = 0;
  function banner(o) {
    const T = styleOf(o.king, o.side); if (!T) return 0;
    const now = performance.now(); if (now < bannerBusy) return 0;
    bannerBusy = now + 1500;
    const SP = of(o.king), k = o.king, sp = kingSprite(k, o.side), tx = T.text || {};
    const shout = o.mate ? (tx.mate || o.text) : (tx.check || o.text || '장군!');
    const host = document.querySelector('#scr-game.active') || document.body;
    host.querySelectorAll('.spb').forEach(e => e.remove());
    const el = div('spb bg-' + T.bgFx + ' enter-' + (T.enter || 'zoom') + ' font-' + (T.font || 'metal') + (SP ? ' sp th-' + k.special.theme : ''));
    el.style.setProperty('--m', T.main); el.style.setProperty('--s', T.sub); el.style.setProperty('--d', T.deep);
    el.style.setProperty('--g', T.glow); el.style.setProperty('--b1', T.bg[0]); el.style.setProperty('--b2', T.bg[1]);
    const c = document.createElement('canvas'); c.className = 'spb-char'; c.width = c.height = 160; el.appendChild(c);
    const tx2 = div('spb-txt'); tx2.innerHTML = '<small></small><b></b><em></em>';
    tx2.querySelector('small').textContent = (SP ? '👑 ' : '') + T.label;
    tx2.querySelector('b').textContent = k.name; tx2.querySelector('em').textContent = shout;
    el.appendChild(tx2);
    if (T.words) { const d = div('spb-ono'); d.textContent = T.words[2] || '쾅!'; el.appendChild(d); }
    if (T.seal) { const d = div('spb-seal'); d.textContent = k.name; el.appendChild(d); }
    host.appendChild(el);
    const S0 = T.sfx || ['slam'];
    try { MJ.Audio.play(S0[0], { vol: 0.55 }); } catch (e) {}
    if (T.seal) setTimeout(() => { try { MJ.Audio.play('slam', { vol: 0.6, rate: 0.55 }); } catch (e) {} }, 520);
    // 작은 캐릭터: 공격 동작 한 번
    const g = c.getContext('2d'), t0 = performance.now(); let last = '';
    const anim = sp && (sp.anims.attack ? 'attack' : 'transform');
    (function tick(n) {
      if (!el.isConnected) return;
      if (sp && MJ.Assets.img(sp.sheet)) {
        const A = sp.anims[anim], f = Math.min(A.n - 1, Math.floor((n - t0) / 1000 * MJ.animFps(sp, anim)));
        if (last !== f) {
          last = f; g.clearRect(0, 0, 160, 160);
          const kk = 160 / sp.tokenDiam * 0.4, dw = sp.frameW * kk, dh = sp.frameH * kk;
          g.save(); g.translate(80, 90); if (sp.face < 0) g.scale(-1, 1);
          g.drawImage(MJ.Assets.img(sp.sheet), MJ.PieceArt.frameOf(A, f) * sp.fw, A.row * sp.fh, sp.fw, sp.fh, -dw / 2, -dh / 2, dw, dh); g.restore();
        }
      } else if (last !== 'p') { last = 'p'; try { MJ.PieceArt.portrait(g, 160, 160, k, o.side); } catch (e) {} }
      requestAnimationFrame(tick);
    })(t0);
    setTimeout(() => el.classList.add('out'), 1200);
    setTimeout(() => el.remove(), 1550);
    try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
    return 1500;
  }

  /* ---------- 대국 시작 등장 컷인 (양쪽 중 스페셜 왕이 있으면) ---------- */
  // kings: [{king, side}], done: 모두 끝나면 불림 (눌러서 건너뛰면 바로 다음으로)
  function entrance(kings, done) {
    const list = kings.filter(x => of(x.king));
    if (!list.length || MJ.Store.get().settings.cutin === false) { done && done(); return false; }
    let i = 0;
    const next = () => {
      if (i >= list.length) { done && done(); return; }
      const x = list[i++]; busyUntil = 0;
      const d = cutin({ king: x.king, side: x.side, text: '등장!', quote: pick(MJ.quotesOf(x.king, 'select')), entrance: true, onEnd: () => setTimeout(next, 120) });
      if (!d) next();
    };
    next();
    return true;
  }
  const pick = a => (a && a.length ? a[Math.floor(Math.random() * a.length)] : '');

  /* ---------- 승리 세리머니 꾸미기 ---------- */
  function decorateCeremony(el, k) {
    const T = of(k); if (!T) return;
    el.classList.add('spc-cere', 'th-' + k.special.theme);
    el.style.setProperty('--m', T.main); el.style.setProperty('--s', T.sub); el.style.setProperty('--g', T.glow);
    el.insertBefore(div('spc-rays'), el.firstChild);
    const st = el.querySelector('.cere-stage');
    if (st) st.insertAdjacentHTML('afterbegin', `<div class="spc-badge">👑 스페셜 왕 · ${T.label}</div>`);
  }

  /* ---------- 스페셜 왕 제자리 동작 (쉬는 동안 가끔) ----------
   * 시트에 있는 변신·이동·공격·원거리 프레임을 그대로 쓰고, 뛰기·회전·흔들기 몸짓만 더함
   * 항목: { an: 동작, dur: 초, loop, hold: 고정 프레임, from: 시작 프레임, mo: 몸짓, fx: 시작할 때 효과 } */
  const ROUTINES = {
    '황금 검무': (A, D, T, R, P) => [T, { an: 'attack', dur: D('attack'), mo: 'hop', fx: 'sparks' }, { an: 'attack', dur: D('attack'), mo: 'hop swing', fx: 'sparks' }, P(0.45, 'bounce'), R],
    '망토 회전': (A, D, T, R, P) => [T, { an: 'move', dur: 1.3, loop: true, mo: 'spin hop', fx: 'ring' }, P(0.6, 'bounce', 'sparks'), R],
    '승리 포즈': (A, D, T, R, P) => [T, P(1.4, 'bounce', 'sparks'), R],
    '기합 모으기': (A, D, T, R, P) => A.ranged ? [T, { an: 'ranged', dur: 1.0, hold: 1, mo: 'shake', fx: 'ring' }, { an: 'ranged', dur: (A.ranged.n - 2) / A.ranged.n * D('ranged'), from: 2, fx: 'sparks' }, P(0.5, 'breath'), R] : null,
    '두리번두리번': (A, D, T, R, P) => [T, { an: 'move', dur: 1.5, hold: 0, mo: 'look breath' }, P(0.5, 'high', 'sparks'), R],
    '공중제비': (A, D, T, R, P) => [T, { an: 'move', dur: 0.4, hold: 1, mo: 'breath' }, { an: 'move', dur: 0.75, hold: 2, mo: 'flip', fx: 'dust' }, P(0.55, 'bounce', 'sparks'), R],
    '총총 산책': (A, D, T, R, P) => [T, { an: 'move', dur: 1.6, loop: true, mo: 'hop look' }, P(0.4, 'breath'), R],
  };
  let lastRoutine = '';
  function routine(sp, f) {
    const A = sp.anims, D = n => MJ.animDur(sp, n) / f, T = { an: 'transform', dur: D('transform') }, R = { an: 'revert', dur: D('revert') };
    const P = (dur, mo, fx) => ({ an: 'transform', dur, hold: A.transform.n - 1, mo, fx });   // 변신 마지막 = 왕관 쓴 포즈
    const names = Object.keys(ROUTINES).filter(n => n !== lastRoutine);
    for (let tries = 0; tries < 10; tries++) {
      const n = names[Math.floor(Math.random() * names.length)], q = ROUTINES[n](A, D, T, R, P);
      if (q) { lastRoutine = n; return q; }
    }
    return [T, P(1.2, 'bounce'), R];
  }

  /* ---------- 판 위: 왕 장기알 밑 금빛 왕관 고리 (줄·기물을 가리지 않게 장기알 가장자리에만) ---------- */
  function ring(g, r, k) {
    const T = of(k); if (!T) return;
    const t = performance.now() / 1000;
    g.save();
    g.rotate(t * 0.8);
    g.globalAlpha = 0.28; g.strokeStyle = T.main; g.lineWidth = Math.max(3, r * 0.26);      // 번짐 대신 굵은 반투명 테
    g.beginPath(); g.arc(0, 0, r * 1.12, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 0.8 + 0.2 * Math.sin(t * 3);
    g.lineWidth = Math.max(1.5, r * 0.09); g.setLineDash([r * 0.32, r * 0.18]);
    g.beginPath(); g.arc(0, 0, r * 1.12, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]); g.rotate(-t * 1.6); g.fillStyle = T.sub;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, x = Math.cos(a) * r * 1.12, y = Math.sin(a) * r * 1.12, rr = r * 0.16;
      g.beginPath(); for (let j = 0; j < 8; j++) { const b = j * Math.PI / 4 + t, q = j % 2 ? rr * 0.38 : rr; g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } g.fill();
    }
    g.restore();
  }

  return { of, styleOf, routine, ROUTINES, cutin, banner, entrance, decorateCeremony, ring, isBusy: () => performance.now() < busyUntil, covering: () => performance.now() < coverUntil };
})();
