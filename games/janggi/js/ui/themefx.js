/* =========================================================
 * v4.38 스킨 테마 연출 엔진 (MJ.ThemeFX) — v4.39 기물별 연출·궁성 문양·선택 연출·필살기·연속 잡기 추가 — 모든 기물 스킨에 컨셉에 맞는 연출
 *  스킨마다 6가지를 골라 조합: amb(내 진영 쪽 판 분위기) · trail(이동 궤적) · hit(잡을 때)
 *    · chk(장군) · fin(승부 피날레) · words(대사)
 *  값이 { K:…, R:… } 처럼 기물별이면 기물마다 다르게 (예: 오방신수 — 청룡은 번개, 주작은 불꽃)
 *  모든 그림은 renderer 의 '선·기물 아래' 층 → 판 선·기물은 절대 가리지 않음
 *  (12지신 별자리 · 성기사단 · 크리스마스는 전용 연출이 따로 있어 여기서는 빠짐)
 * ========================================================= */
MJ.ThemeFX = (function () {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pk = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now() / 1000;
  const easeOut = u => 1 - Math.pow(1 - u, 3);

  /* ---------- 스킨별 테마 ---------- */
  const TH = {
    warlord: { col: ['#ff7a2a', '#ffd36a'], amb: 'embers', sigil: 'banner',
      trail: { K: 'goldcloud', R: 'fireDash', C: 'smokeTrail', H: 'hoofdust', E: 'dust', A: 'sparkle', P: 'dust' },
      hit: { K: 'whirl', R: 'pierce', C: 'missiles', H: 'pierce', E: 'quake', A: 'slashX', P: 'slashX' }, chk: 'arrows', fin: 'fireworks', ult: 'arrowStorm',
      words: { cap: ['베어라!', '일기토!', '적장 격파!'], chk: ['화살 비!', '전군 돌격!'], win: ['천하통일!'], ult: ['만인적!', '천하무쌍!'], combo: ['기세를 몰아라!', '파죽지세!'] } },
    classic: { col: ['#c8955a', '#ffe0b0'], amb: null, sigil: 'woodring',
      trail: { all: 'woodchips', H: 'dust', C: 'rings' }, hit: { all: 'ring', R: 'quake', C: 'starburst' }, chk: 'pillar', fin: 'confetti', ult: 'generic',
      words: { cap: ['딱!', '잡았다!'], chk: ['장군!'], win: ['승리!'], ult: ['한 수 위!'], combo: ['연속 잡기!'] } },
    gundam: { col: ['#4ad8ff', '#ffffff'], amb: 'hud', sigil: 'hexsigil',
      trail: { K: 'thruster', R: 'thruster', C: 'electric', H: 'thruster', E: 'rings', A: 'electric', P: 'thruster' },
      hit: { K: 'beamBurst', R: 'laser', C: 'missiles', H: 'pierce', E: 'beamBurst', A: 'lightningChain', P: 'laser' }, chk: 'reticle', fin: 'fireworks', ult: 'saberX',
      words: { cap: ['격추!', '빔 명중!', '목표 제거!'], chk: ['록온!', '경고! 경고!'], win: ['임무 완료!'], ult: ['빔 사벨!', '풀 버스트!'], combo: ['연속 격추!', '에이스!'] } },
    wuxia: { col: ['#6fffd0', '#ffffff'], amb: 'peach', sigil: 'taiji',
      trail: { K: 'ink', R: 'petals', C: 'ink', H: 'wind', E: 'ink', A: 'petals', P: 'wind' },
      hit: { K: 'whirl', R: 'inkSplash', C: 'shuriken', H: 'pierce', E: 'inkSplash', A: 'whirl', P: 'slashX' }, chk: 'swords', fin: 'inkfin', ult: 'swordRain',
      words: { cap: ['일격필살!', '검기!', '추풍낙엽!'], chk: ['만검귀종!', '검진 발동!'], win: ['천하제일!'], ult: ['만검귀종!', '검우!'], combo: ['연환검!', '쾌검!'] } },
    bleach: { col: ['#7fd0ff', '#1a1a3a'], amb: 'reiatsu', sigil: 'reiring',
      trail: { K: 'petals', R: 'reiatsu', C: 'electric', H: 'shadow', E: 'ice', A: 'reiatsu', P: 'shadow' },
      hit: { K: 'petalsBurst', R: 'crescent', C: 'lightningChain', H: 'crescent', E: 'iceShards', A: 'whirl', P: 'slashX' }, chk: 'pressure', fin: 'petalstorm', ult: 'getsuga',
      words: { cap: ['월아천충!', '베었다.', '참백도!'], chk: ['영압 해방!', '만해!'], win: ['끝났다.'], ult: ['월아천충!!', '천본앵경엄!'], combo: ['순보!', '연속 베기!'] } },
    greek: { col: ['#fff07a', '#ffffff'], amb: 'olympus', sigil: 'laurel',
      trail: { K: 'goldcloud', R: 'laurel', C: 'electric', H: 'feathers', E: 'laurel', A: 'sparkle', P: 'laurel' },
      hit: { K: 'thunder', R: 'pierce', C: 'thunder', H: 'featherBurst', E: 'quake', A: 'holyCross', P: 'slashX' }, chk: 'thunderStorm', fin: 'olympus', ult: 'zeus',
      words: { cap: ['신벌!', '번개 일격!'], chk: ['제우스의 분노!', '올림포스의 심판!'], win: ['신들의 승리!'], ult: ['신들의 황혼!', '천둥의 왕!'], combo: ['신탁의 연격!'] } },
    mukbang: { col: ['#ff9a5a', '#ffe0a0'], amb: 'steam', sigil: 'plate',
      trail: { K: 'sparkle', R: 'steam', C: 'food', H: 'food', E: 'bubbles', A: 'steam', P: 'food' },
      hit: { K: 'chomp', R: 'chomp', C: 'confettiPop', H: 'chomp', E: 'bubbles', A: 'stamp', P: 'chomp' }, chk: 'spotfood', fin: 'foodrain', ult: 'feast',
      words: { cap: ['냠냠!', '한입 컷!', '꿀꺽!'], chk: ['먹방 시작!', '배고프다!'], win: ['잘 먹었습니다!'], ult: ['대식가 모드!', '싹쓸이 먹방!'], combo: ['한 그릇 더!', '리필!'] } },
    demon: { col: ['#4ab8ff', '#ff4a4a'], amb: 'wisteria', sigil: 'wisteriaRing',
      trail: { K: 'flame', R: 'wave', C: 'electric', H: 'wind', E: 'wave', A: 'petals', P: 'wave' },
      hit: { K: 'phoenix', R: 'waveSlash', C: 'lightningChain', H: 'whirl', E: 'waveSlash', A: 'petalsBurst', P: 'slashX' }, chk: 'moon', fin: 'wisteria', ult: 'hinokami',
      words: { cap: ['물의 호흡!', '일도양단!', '불의 호흡!'], chk: ['전집중!', '히노카미 카구라!'], win: ['혈귀 퇴치!'], ult: ['히노카미 카구라!', '벽력일섬!'], combo: ['전집중 상중!', '연속 호흡!'] } },
    jujutsu: { col: ['#a35aff', '#ff3a5a'], amb: 'cursed', sigil: 'domainMark',
      trail: { K: 'rings', R: 'cursed', C: 'electric', H: 'shadow', E: 'cursed', A: 'shadow', P: 'cursed' },
      hit: { K: 'blackflash', R: 'blackflash', C: 'lightningChain', H: 'slashX', E: 'smokeBomb', A: 'whirl', P: 'impact' }, chk: 'domain', fin: 'domainfin', ult: 'hollowPurple',
      words: { cap: ['흑섬!', '주력 폭발!'], chk: ['영역 전개!', '무량공처!'], win: ['영역 승리.'], ult: ['허식 무라사키!', '흑섬 연타!'], combo: ['연속 흑섬!'] } },
    soccer2: { col: ['#ffffff', '#3adf6a'], amb: 'stadium', sigil: 'centercircle',
      trail: { K: 'sparkle', R: 'ball', C: 'rings', H: 'speed', E: 'ball', A: 'chalk', P: 'chalk' },
      hit: { K: 'goal', R: 'goal', C: 'starburst', H: 'goal', E: 'confettiPop', A: 'stamp', P: 'goal' }, chk: 'redcard', fin: 'confetti', ult: 'stadiumWave',
      words: { cap: ['골!!', '슈우웃!', '골인!'], chk: ['옐로카드!', '페널티킥!'], win: ['우승!'], ult: ['환상의 발리슛!', '해트트릭!'], combo: ['멀티골!', '해트트릭!'] } },
    kof2: { col: ['#ff7a2a', '#6a8aff'], amb: 'fightsparks', sigil: 'versus',
      trail: { K: 'fireDash', R: 'flame', C: 'electric', H: 'shadow', E: 'flame', A: 'electric', P: 'shadow' },
      hit: { K: 'comboHit', R: 'phoenix', C: 'lightningChain', H: 'comboHit', E: 'quake', A: 'comboHit', P: 'comboHit' }, chk: 'superFlash', fin: 'fireworks', ult: 'superCombo',
      words: { cap: ['히트!', '콤보!', '카운터!'], chk: ['초필살기!', '맥스 모드!'], win: ['승리!'], ult: ['초필살기!!', '맥스 콤보!'], combo: ['연속기!', '퍼펙트!'] } },
    base2: { col: ['#ffffff', '#e03a3a'], amb: 'stadium', sigil: 'diamond',
      trail: { K: 'sparkle', R: 'chalk', C: 'rings', H: 'speed', E: 'chalk', A: 'chalk', P: 'chalk' },
      hit: { K: 'homerun', R: 'homerun', C: 'starburst', H: 'homerun', E: 'quake', A: 'stamp', P: 'homerun' }, chk: 'strikezone', fin: 'confetti', ult: 'grandslam',
      words: { cap: ['홈런!', '장외 홈런!', '안타!'], chk: ['스트라이크!', '삼진 아웃 각!'], win: ['끝내기 승리!'], ult: ['만루 홈런!', '장외 대형 홈런!'], combo: ['연속 안타!', '백투백!'] } },
    hero2: { col: ['#ff5ab0', '#ffd86a'], amb: 'stars', sigil: 'emblem',
      trail: { K: 'rainbow', R: 'speed', C: 'electric', H: 'rainbow', E: 'stars', A: 'sparkle', P: 'stars' },
      hit: { K: 'comicPow', R: 'impact', C: 'laser', H: 'comicPow', E: 'starburst', A: 'heartBurst', P: 'comicPow' }, chk: 'heroLanding', fin: 'rays', ult: 'heroBeam',
      words: { cap: ['쾅!', '펑!', '정의의 한 방!'], chk: ['히어로 등장!', '여기까지다!'], win: ['정의는 승리한다!'], ult: ['정의의 필살 광선!'], combo: ['팀 콤보!'] } },
    doll2: { col: ['#ff8ac8', '#fff0f8'], amb: 'hearts', sigil: 'heartRing',
      trail: { K: 'hearts', R: 'bubbles', C: 'stars', H: 'hearts', E: 'sparkle', A: 'bubbles', P: 'hearts' },
      hit: { K: 'heartBurst', R: 'bubbles', C: 'starburst', H: 'heartBurst', E: 'confettiPop', A: 'bubbles', P: 'heartBurst' }, chk: 'ribbon', fin: 'heartrain', ult: 'hugStorm',
      words: { cap: ['뿅!', '꼬옥~', '데려갈게!'], chk: ['리본으로 꽁꽁!', '안아 줄게~'], win: ['인형들의 승리~'], ult: ['사랑의 대폭발~'], combo: ['또 데려갈게~'] } },
    dessert: { col: ['#ff9ac8', '#fff4d0'], amb: 'sprinkles', sigil: 'cakeplate',
      trail: { K: 'sparkle', R: 'candy', C: 'bubbles', H: 'candy', E: 'candy', A: 'sparkle', P: 'candy' },
      hit: { K: 'cream', R: 'cream', C: 'confettiPop', H: 'candyPop', E: 'cream', A: 'bubbles', P: 'candyPop' }, chk: 'donut', fin: 'sweetsrain', ult: 'sugarRush',
      words: { cap: ['달콤!', '한입에 쏙!', '말랑!'], chk: ['슈가 러시!', '달콤한 함정!'], win: ['디저트 타임!'], ult: ['초대형 케이크!'], combo: ['한 입 더!'] } },
    origami: { col: ['#ff6a6a', '#6ab8ff'], amb: 'paper', sigil: 'paperflower',
      trail: { K: 'sparkle', R: 'paper', C: 'paper', H: 'feathers', E: 'paper', A: 'paper', P: 'paper' },
      hit: { K: 'paperBurst', R: 'shuriken', C: 'paperBurst', H: 'craneBurst', E: 'paperBurst', A: 'shuriken', P: 'paperBurst' }, chk: 'cranes', fin: 'paperrain', ult: 'thousandCranes',
      words: { cap: ['접었다!', '종이 칼날!', '사각!'], chk: ['종이학 습격!', '천 마리 학!'], win: ['완벽한 접기!'], ult: ['천 마리 종이학!'], combo: ['연속 접기!'] } },
    steampunk: { col: ['#ffb040', '#c08a3a'], amb: 'gears', sigil: 'gearring',
      trail: { K: 'steam', R: 'steam', C: 'smokeTrail', H: 'sparks', E: 'steam', A: 'electric', P: 'steam' },
      hit: { K: 'steamBlast', R: 'steamBlast', C: 'explosion', H: 'gearsBurst', E: 'steamBlast', A: 'lightningChain', P: 'gearsBurst' }, chk: 'gearlock', fin: 'fireworks', ult: 'boiler',
      words: { cap: ['치익!', '증기 폭발!', '철컥!'], chk: ['톱니 고정!', '압력 최대!'], win: ['증기 시대 만세!'], ult: ['보일러 과열!'], combo: ['풀 스로틀!'] } },
    beasts: { col: ['#ffd86a', '#6ad0ff'], amb: 'five', sigil: 'fivecircle',
      trail: { K: 'goldcloud', R: 'lightning', C: 'flame', H: 'thunderhoof', E: 'water', A: 'flame', P: 'wind' },
      hit: { K: 'dragonCoil', R: 'bolt', C: 'phoenix', H: 'bolt', E: 'geyser', A: 'roarWave', P: 'claws' }, chk: 'pentagram', fin: 'fivebeasts', ult: 'beastsUlt',
      words: { cap: ['신수의 일격!', '천벌!'], chk: ['오방진 발동!', '사신수 강림!'], win: ['오방신수가 지켜 냈다!'], ult: ['오방 합격!', '신수 강림!'], combo: ['신수 연격!'] } },
    dragons: { col: ['#ffb43a', '#ff5a1a'], amb: 'dragonair', sigil: 'dragonring',
      trail: { K: 'flame', R: 'lightning', C: 'magma', H: 'gale', E: 'ice', A: 'crystal', P: 'flame' },
      hit: { K: 'fireBreath', R: 'stormBreath', C: 'magmaBurst', H: 'galeBurst', E: 'iceSpike', A: 'crystalNova', P: 'violetFire' }, chk: 'dragonDive', fin: 'dragonfin', ult: 'dragonUlt',
      words: { cap: ['용의 숨결!', '크아앙!', '불살라라!'], chk: ['용이 덮친다!', '하늘에서 장군!'], win: ['용의 시대가 열렸다!'], ult: ['용의 대강림!', '일곱 용의 분노!'], combo: ['연속 브레스!'] } },
    cards: { col: ['#ffd86a', '#ff4a5a'], amb: 'cardair', sigil: 'suitring',
      trail: { all: 'cardTrail' },
      hit: { all: 'cardBurst', K: 'kingCard', R: 'cardSlash' }, chk: 'cardCage', fin: 'cardfin', ult: 'cardUlt',
      words: { cap: ['패를 받아라!', '한 장 추가!', '내가 땄다!'], chk: ['올인!', '에이스 공개!'], win: ['로열 플러시!'], ult: ['카드 폭풍!', '조커 등장!'], combo: ['연속 승부!'] } },
  };
  // 기물별 테마 색 (오방신수: 황룡=금 · 청룡=푸름 · 주작=붉음 · 기린=노랑 · 현무=물빛 · 해태=주황 · 백호=흰빛)
  const BEAST_COL = { K: '#ffd86a', R: '#5ab8ff', C: '#ff6a2a', H: '#ffe14a', E: '#3ad0d0', A: '#ff9a3a', P: '#eef6ff' };

  /* ---------- 상태 ---------- */
  let selKey = '';
  let PS = [], SH = [], TR = [], AMB = { cho: [], han: [] }, ambT = { cho: 0, han: 0 }, lastT = 0;
  const L0 = () => { const st = MJ.Game.state && MJ.Game.state(); return (st && st.loadout) || MJ.Store.get().loadout; };
  function skinOf(L, side, t) {
    L = L || L0(); if (!L) return null;
    if (t === 'K') { const k = MJ.Registry.get('king', (L.kings || {})[side]); if (k && k.skin) return k.skin; const b = k && /-king$/.test(k.id) ? k.id.slice(0, -5) : null; if (b && (TH[b] || XT[b])) return b; }   // v4.42 skin 표시가 없던 왕 13명도 자기 스킨 연출을 씀
    return ((L.skins || {})[side] || {})[t] || null;
  }
  function themeOf(L, side, t) { const id = skinOf(L, side, t); return id && TH[id] ? { id, T: TH[id] } : null; }
  function sideTheme(L, side) {   // 진영 분위기는 그 진영 궁(없으면 차)의 스킨으로
    for (const t of ['K', 'R', 'C', 'H', 'E', 'A', 'P']) { const th = themeOf(L, side, t); if (th) return th; }
    return null;
  }
  const by = (v, t) => (v && typeof v === 'object') ? (v[t] || v.all) : v;
  const FINX = {};
  const PIECE_COL = { beasts: BEAST_COL,   // v4.43 기물마다 색이 다른 스킨
    dragons: { K: '#ffb43a', R: '#4ac8ff', C: '#ff5a1a', H: '#b8f4e4', E: '#9fe8ff', A: '#d8b8ff', P: '#b45aff' },
    cards: { K: '#ffd86a', R: '#9fb4ff', C: '#8adf7a', H: '#ff6a5a', E: '#ff8ab8', A: '#ff5a6a', P: '#ffe08a' } };
  const colOf = (th, t) => (PIECE_COL[th.id] || {})[t] || th.T.col[0];
  const lite = () => !!MJ.LITE;

  /* ---------- 입자 ---------- */
  function P(o) {
    if (PS.length > (lite() ? 220 : 480)) return null;
    const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, ay: 0, drag: 0, life: 1, age: 0, size: 4, grow: 0, rot: 0, vr: 0, col: '#fff', shape: 'glow', a: 1, add: true, wob: 0, wf: 3, ph: Math.random() * 7, fadeIn: 0.08 }, o);
    PS.push(p); return p;
  }
  function stepP(arr, dt) {
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i]; p.age += dt; if (p.age >= p.life) { arr.splice(i, 1); continue; }
      p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
  }
  function star5(g, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); }
  function heart(g, r) { g.beginPath(); g.moveTo(0, r * 0.35); g.bezierCurveTo(r * 1.1, -r * 0.4, r * 0.45, -r * 1.1, 0, -r * 0.45); g.bezierCurveTo(-r * 0.45, -r * 1.1, -r * 1.1, -r * 0.4, 0, r * 0.35); g.closePath(); }
  function gear(g, r, n) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r * 0.78 : r; const a2 = a + Math.PI / (n * 2); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); g.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr); } g.closePath(); }
  function crane(g, r) { g.beginPath(); g.moveTo(-r, 0); g.lineTo(0, -r * 0.15); g.lineTo(r * 0.3, -r * 0.9); g.lineTo(r * 0.2, -r * 0.05); g.lineTo(r, -r * 0.35); g.lineTo(r * 0.35, r * 0.25); g.lineTo(-r * 0.2, r * 0.25); g.closePath(); }
  const glyphs = new Map();
  function glyphImg(shape, txt, col) {
    const key = shape + '|' + txt + '|' + col; let c = glyphs.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d');
    q.font = `${shape === 'text' ? '900 ' : ''}64px ${shape === 'emoji' ? 'sans-serif' : '"Jua", sans-serif'}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(txt, 48, 50);
    if (shape === 'text' && document.fonts && !document.fonts.check('64px Jua')) return c;   // 글꼴이 아직이면 저장하지 않음
    glyphs.set(key, c); if (glyphs.size > 120) glyphs.delete(glyphs.keys().next().value); return c;
  }
  const BIT = { petal: 'petal', leaf: 'leaf', feather: 'feather', shard: 'glass' };
  function drawP(g, p) {
    const u = p.age / p.life, fi = p.fadeIn > 0 ? clamp(u / p.fadeIn, 0, 1) : 1;
    const a = p.a * fi * (u > 0.6 ? (1 - u) / 0.4 : 1); if (a <= 0.01) return;
    const s = p.size * (1 + p.grow * u), x = p.x + (p.wob ? Math.sin(p.age * p.wf + p.ph) * p.wob : 0), y = p.y;
    g.globalAlpha = a; g.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
    const b5 = s > 1.6 && MJ.GFX5 && BIT[p.shape]; if (b5 && MJ.GFX5.ready()) { g.globalCompositeOperation = 'source-over'; MJ.GFX5.bit(g, b5, x, y, s * (b5 === 'glass' ? 1.1 : 1.15), p.rot, p.ph + p.age * 0.9, p.col); return; }   // v4.58 결과 음영이 있는 조각
    switch (p.shape) {
      case 'glow': { const z = s * 2; g.drawImage(MJ.glowSprite(p.col), x - z, y - z, z * 2, z * 2); break; }
      case 'flame': { const c = u < 0.3 ? '#fff2a0' : u < 0.6 ? p.col : '#a02a10', z = s * 2; if (MJ.GFX4 && s > 3 && MJ.GFX4.ready() && (g.globalCompositeOperation = 'source-over') && MJ.GFX4.drawFlame(g, p.col, p.ph / 7, p.age * 1000, x, y + s, s * 1.5 * (1 - u * 0.45))) break; g.drawImage(MJ.glowSprite(c), x - z, y - z, z * 2, z * 2); break; }   // v4.57 진짜 불꽃·연기 그림
      case 'smoke': { const z = s * 2; g.globalCompositeOperation = 'source-over'; if (MJ.GFX4 && s > 2 && p.col[0] === '#' && MJ.GFX4.drawSmoke(g, p.col, p.ph * 10, 0.15 + u * 0.8, x, y, z * 0.8)) break; g.drawImage(MJ.glowSprite(p.col), x - z, y - z, z * 2, z * 2); break; }
      case 'spark': { const sp = Math.hypot(p.vx, p.vy) || 1, L = s * 3; g.strokeStyle = p.col; g.lineWidth = Math.max(1, s * 0.35); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - p.vx / sp * L, y - p.vy / sp * L); g.stroke(); break; }
      case 'dot': g.fillStyle = p.col; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); break;
      case 'ring': g.strokeStyle = p.col; g.lineWidth = Math.max(1, s * 0.15); g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke(); break;
      case 'bubble': g.strokeStyle = p.col; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * 0.35, y - s * 0.35, s * 0.22, 0, 7); g.fill(); break;
      default: {
        g.save(); g.translate(x, y); g.rotate(p.rot);
        switch (p.shape) {
          case 'petal': { g.fillStyle = p.col; g.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.age * 2 + p.ph))); g.beginPath(); g.ellipse(0, 0, s, s * 0.55, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-s * 0.3, -s * 0.1, s * 0.35, s * 0.18, 0, 0, 7); g.fill(); break; }
          case 'leaf': { g.fillStyle = p.col; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.7, s, 0); g.quadraticCurveTo(0, s * 0.7, -s, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); break; }
          case 'heart': { g.fillStyle = p.col; heart(g, s); g.fill(); break; }
          case 'star': { g.fillStyle = p.col; star5(g, s); g.fill(); break; }
          case 'coin': { const w = Math.abs(Math.cos(p.age * 6 + p.ph)); g.scale(Math.max(0.12, w), 1); g.fillStyle = '#e8a820'; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 0, s * 0.78, 0, 7); g.fill(); g.strokeStyle = '#b87810'; g.lineWidth = 1; g.strokeRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6); break; }
          case 'square': { g.scale(Math.max(0.15, Math.abs(Math.cos(p.age * 4 + p.ph))), 1); g.fillStyle = p.col; g.fillRect(-s, -s * 0.6, s * 2, s * 1.2); break; }
          case 'paper': { g.scale(Math.max(0.2, Math.abs(Math.cos(p.age * 2 + p.ph))), 1); g.fillStyle = p.col; g.fillRect(-s, -s, s * 2, s * 2); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.stroke(); break; }
          case 'note': case 'emoji': case 'text': { const im = glyphImg(p.shape, p.txt || '♪', p.col), z = s * 2.2 / 64; g.drawImage(im, -im.width * z / 2, -im.height * z / 2, im.width * z, im.height * z); break; }   // v4.46 글자·그림 글자는 한 번 그려 두고 찍음 (매번 글자를 그리면 느림)
          case 'shard': { g.fillStyle = p.col; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.6, s * 0.7); g.lineTo(-s * 0.5, s * 0.4); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.stroke(); break; }
          case 'drop': { g.fillStyle = p.col; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.8, s * 0.2, 0, s * 0.8); g.quadraticCurveTo(-s * 0.8, s * 0.2, 0, -s); g.fill(); break; }
          case 'gear': { g.strokeStyle = p.col; g.lineWidth = Math.max(1, s * 0.14); gear(g, s, 8); g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.3, 0, 7); g.stroke(); break; }
          case 'feather': { g.fillStyle = p.col; g.beginPath(); g.ellipse(0, 0, s, s * 0.3, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-s * 1.2, 0); g.lineTo(s, 0); g.stroke(); break; }
          case 'sprinkle': { g.fillStyle = p.col; g.beginPath(); g.ellipse(0, 0, s, s * 0.32, 0, 0, 7); g.fill(); break; }
          case 'diamond': { g.fillStyle = p.col; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.7, 0); g.lineTo(0, s); g.lineTo(-s * 0.7, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.25, -s * 0.1); g.lineTo(-s * 0.2, 0); g.closePath(); g.fill(); break; }
          case 'crane': { g.fillStyle = p.col; crane(g, s); g.fill(); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; g.stroke(); break; }
          case 'crescent': { g.strokeStyle = p.col; g.lineWidth = Math.max(2, s * 0.25); g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, s, -1.1, 1.1); g.stroke(); break; }
          case 'ball': { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(an) * s * 0.42, Math.sin(an) * s * 0.42); } g.fill(); g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, s, 0, 7); g.stroke(); break; }
          case 'baseball': { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.strokeStyle = '#d02020'; g.lineWidth = Math.max(1, s * 0.12); g.beginPath(); g.arc(-s * 1.3, 0, s * 0.95, -0.7, 0.7); g.stroke(); g.beginPath(); g.arc(s * 1.3, 0, s * 0.95, Math.PI - 0.7, Math.PI + 0.7); g.stroke(); break; }
          case 'chip': { g.fillStyle = p.col; g.fillRect(-s, -s * 0.4, s * 2, s * 0.8); break; }
        }
        g.restore();
      }
    }
  }

  /* ---------- 큰 모양 연출 ---------- */
  function S(o) { const s = Object.assign({ t0: now(), dur: 1 }, o); SH.push(s); return s; }
  function bolt(g, x0, y0, x1, y1, seed, w, col, br) {
    if (w >= 1.2 && MJ.GFX5 && MJ.GFX5.bolt(g, x0, y0, x1, y1, w * 11, seed, col, g.globalAlpha)) return;   // v4.58
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const pts = [[x0, y0]], n = 9; for (let i = 1; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + (r() - 0.5) * w * 6, y0 + (y1 - y0) * t + (r() - 0.5) * w * 2]); } pts.push([x1, y1]);
    g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.35; g.stroke();
    if (br) for (let k = 2; k < n - 1; k += 3) { const [bx, by2] = pts[k]; g.lineWidth = w * 0.4; g.strokeStyle = col; g.beginPath(); g.moveTo(bx, by2); g.lineTo(bx + (r() - 0.5) * w * 14, by2 + r() * w * 8); g.stroke(); }
  }
  function wordImg(s, cell) {   // v4.46.1 큰 대사 글자는 한 번만 그려 둠 (테두리·색 그러데이션 그대로)
    const px = Math.round(cell * (s.k || 0.62)), font = `900 ${px}px "Black Han Sans", "Jua", sans-serif`;
    if (s._c && s._px === px) return s._c;
    if (document.fonts && !document.fonts.check(`900 ${px}px "Black Han Sans"`)) return null;
    const q = MJ.LITE ? 2 : 3, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = font;
    const lw = cell * 0.14, w = Math.ceil(x.measureText(s.text).width + lw * 2 + 6), h = Math.ceil(px * 1.5 + lw * 2);
    c.width = w * q; c.height = h * q; x.scale(q, q); x.translate(w / 2, h / 2);
    x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = s.stroke || '#1a0a20'; x.strokeText(s.text, 0, 0);
    const gr = x.createLinearGradient(0, -cell * 0.3, 0, cell * 0.3); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, s.col); gr.addColorStop(1, s.col2 || s.col);
    x.fillStyle = gr; x.fillText(s.text, 0, 0); s._c = c; s._px = px; s._w = w; s._h = h; return c;
  }
  function words(g, s, e, cell) {
    const k = e < 0.18 ? easeOut(e / 0.18) * 1.25 : e < 0.3 ? 1.25 - (e - 0.18) / 0.12 * 0.25 : 1;
    const a = e > s.dur - 0.35 ? (s.dur - e) / 0.35 : 1;
    g.save(); g.globalAlpha = clamp(a, 0, 1); g.translate(s.x, s.y - (e > s.dur - 0.35 ? (0.35 - (s.dur - e)) * cell : 0)); g.rotate(s.rot || 0); g.scale(k, k);
    const wi = wordImg(s, cell); if (wi) { g.drawImage(wi, -s._w / 2, -s._h / 2, s._w, s._h); g.restore(); return; }
    g.font = `900 ${Math.round(cell * (s.k || 0.62))}px "Black Han Sans", "Jua", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = cell * 0.14; g.strokeStyle = s.stroke || '#1a0a20'; g.strokeText(s.text, 0, 0);
    const gr = g.createLinearGradient(0, -cell * 0.3, 0, cell * 0.3); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, s.col); gr.addColorStop(1, s.col2 || s.col);
    g.fillStyle = gr; g.fillText(s.text, 0, 0); g.restore();
  }
  const SHP = {
    words,
    ring(g, s, e, cell) { const u = e / s.dur, r = s.r0 + (s.r1 - s.r0) * easeOut(u); if (MJ.GFX5 && MJ.GFX5.ring(g, s.x, s.y, r, u, s.col, s.sq || 1, s.a || 1)) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - u) * (s.a || 1); g.strokeStyle = s.col; g.lineWidth = (s.w || cell * 0.08) * (1 - u) + 1; g.beginPath(); g.ellipse(s.x, s.y, r, r * (s.sq || 1), 0, 0, 7); g.stroke(); g.restore(); },
    flash(g, s, e, cell) { const u = e / s.dur, z = cell * (s.r || 1.6) * (0.6 + u * 0.8); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - u) * (s.a || 1) * 0.45; g.drawImage(MJ.glowSprite(s.col), s.x - z, s.y - z, z * 2, z * 2); g.restore(); },
    shade(g, s, e, cell, B) { const u = e / s.dur, a = (u < 0.15 ? u / 0.15 : u > 0.75 ? (1 - u) / 0.25 : 1) * (s.a || 0.45); g.save(); g.globalAlpha = a; g.fillStyle = s.col || '#05030c'; g.fillRect(B.x0 - cell * 3, B.y0 - cell * 3, B.x1 - B.x0 + cell * 6, B.y1 - B.y0 + cell * 6); g.restore(); },
    beam(g, s, e, cell, B) { const u = e / s.dur, a = Math.sin(clamp(u, 0, 1) * Math.PI), w = cell * (s.w || 0.6) * (0.4 + a * 0.6); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.85;
      const gr = g.createLinearGradient(0, B.y0 - cell * 2, 0, s.y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, s.col); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(s.x - w / 2, B.y0 - cell * 2, w, s.y - B.y0 + cell * 2); g.restore(); },
    bolt(g, s, e, cell, B) { const u = e / s.dur; if (Math.floor(e * 24) % 3 === 2 && u > 0.2) return; if (MJ.GFX5 && MJ.GFX5.ready() && (s.w || 0.12) >= 0.05) MJ.GFX5.ground(g, s.x, s.y + cell * 0.15, cell * 0.75, s.seed % 97 + Math.floor(e * 12), s.col, 1 - u); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - u; bolt(g, s.x + (s.dx || 0), s.y0 != null ? s.y0 : B.y0 - cell * 2, s.x, s.y, s.seed + Math.floor(e * 12), cell * (s.w || 0.12), s.col, true); g.restore(); },
    slash(g, s, e, cell) { const u = e / s.dur, d = clamp(u / 0.25, 0, 1); if (MJ.GFX5 && MJ.GFX5.ready()) { const L5 = cell * (s.len || 1.6), v5 = s._v == null ? (s._v = (Math.random() * 4) | 0) : s._v; if (s.curve) MJ.GFX5.slash(g, s.x - Math.sin(s.ang) * L5 * 0.6, s.y + Math.cos(s.ang) * L5 * 0.6, s.ang, L5 * 0.95, u, s.col, v5); else MJ.GFX5.slash(g, s.x - Math.sin(s.ang) * L5 * 0.1, s.y + Math.cos(s.ang) * L5 * 0.1, s.ang, L5 * 0.56, u, s.col, v5, 0.34); return; }   /* v4.58 검기 그림 */ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = u < 0.25 ? 1 : 1 - (u - 0.25) / 0.75; g.translate(s.x, s.y); g.rotate(s.ang); const L = cell * (s.len || 1.6);
      g.strokeStyle = s.col; g.lineCap = 'round'; g.lineWidth = cell * (s.w || 0.12) * (1 - u * 0.6); g.beginPath();
      if (s.curve) g.arc(0, L * 0.6, L * 0.85, -Math.PI / 2 - 0.9, -Math.PI / 2 - 0.9 + 1.8 * d); else { g.moveTo(-L / 2, 0); g.lineTo(-L / 2 + L * d, 0); } g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth *= 0.35; g.stroke(); g.restore(); },
    reticle(g, s, e, cell) { const u = e / s.dur, lock = clamp(e / 0.6, 0, 1), r = cell * (2.4 - 1.5 * easeOut(lock)), a = u > 0.8 ? (1 - u) / 0.2 : 1, blink = lock >= 1 && Math.floor(e * 8) % 2;
      g.save(); g.globalAlpha = a; g.translate(s.x, s.y); g.rotate((1 - lock) * 2); g.strokeStyle = blink ? '#ffffff' : s.col; g.lineWidth = Math.max(2, cell * 0.05);
      g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(r * 0.55, 0); g.lineTo(r * 1.25, 0); g.stroke(); }
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(r * 0.8, -r * 0.8); g.lineTo(r * 0.8, -r * 0.55); g.moveTo(r * 0.8, -r * 0.8); g.lineTo(r * 0.55, -r * 0.8); g.stroke(); } g.restore(); },
    domain(g, s, e, cell, B) { const u = e / s.dur, grow = easeOut(clamp(e / 0.7, 0, 1)), a = u > 0.8 ? (1 - u) / 0.2 : 1, R = cell * 3.2 * grow;
      g.save(); g.globalAlpha = a * 0.6; const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, R); gr.addColorStop(0, 'rgba(20,0,40,.2)'); gr.addColorStop(0.75, 'rgba(40,0,70,.85)'); gr.addColorStop(1, 'rgba(160,60,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, R, 0, 7); g.fill();
      g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.strokeStyle = s.col; g.lineWidth = cell * 0.05; g.beginPath(); g.arc(s.x, s.y, R, 0, 7); g.stroke();
      g.translate(s.x, s.y); g.rotate(e * 0.6); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(R * 0.86, 0); g.lineTo(R * 0.96, cell * 0.08); g.lineTo(R * 0.96, -cell * 0.08); g.closePath(); g.fillStyle = s.col; g.fill(); }
      g.rotate(-e * 1.2); g.beginPath(); g.arc(0, 0, R * 0.7, 0, 7); g.setLineDash([cell * 0.15, cell * 0.12]); g.stroke(); g.restore(); },
    card(g, s, e, cell) { const u = e / s.dur, flip = Math.cos(clamp(e / 0.45, 0, 1) * Math.PI * 3), a = u > 0.8 ? (1 - u) / 0.2 : 1; g.save(); g.globalAlpha = a; g.translate(s.x, s.y - cell * 1.3 - Math.sin(clamp(e / 0.45, 0, 1) * Math.PI) * cell * 0.5); g.rotate(-0.15); g.scale(Math.max(0.08, Math.abs(flip)), 1);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-cell * 0.36 + 4, -cell * 0.5 + 4, cell * 0.72, cell * 1.0); g.fillStyle = s.col; g.fillRect(-cell * 0.36, -cell * 0.5, cell * 0.72, cell * 1.0); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(-cell * 0.36, -cell * 0.5, cell * 0.72, cell * 1.0); g.restore(); },
    zone(g, s, e, cell) { const u = e / s.dur, a = u > 0.8 ? (1 - u) / 0.2 : clamp(e / 0.2, 0, 1), k = 1 + (1 - easeOut(clamp(e / 0.4, 0, 1))) * 0.8; g.save(); g.globalAlpha = a; g.translate(s.x, s.y); g.scale(k, k);
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, cell * 0.05); g.strokeRect(-cell * 0.75, -cell * 0.9, cell * 1.5, cell * 1.8); g.setLineDash([cell * 0.1, cell * 0.08]); g.lineWidth = 1.5;
      for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(-cell * 0.75 + cell * 0.5 * i, -cell * 0.9); g.lineTo(-cell * 0.75 + cell * 0.5 * i, cell * 0.9); g.stroke(); g.beginPath(); g.moveTo(-cell * 0.75, -cell * 0.9 + cell * 0.6 * i); g.lineTo(cell * 0.75, -cell * 0.9 + cell * 0.6 * i); g.stroke(); } g.restore(); },
    net(g, s, e, cell) { const u = e / s.dur, a = u > 0.7 ? (1 - u) / 0.3 : 1, W = cell * 2.2, H = cell * 1.4; g.save(); g.globalAlpha = a * 0.85; g.translate(s.x, s.y); g.strokeStyle = '#ffffff'; g.lineWidth = 1.2;
      const bulge = (x, y) => { const d = Math.hypot(x, y) / (W * 0.6); return Math.sin(e * 14 - d * 6) * Math.exp(-e * 2.5) * cell * 0.12 * (1 - Math.min(1, d)); };
      for (let i = 0; i <= 10; i++) { const x = -W / 2 + W * i / 10; g.beginPath(); for (let j = 0; j <= 8; j++) { const y = -H / 2 + H * j / 8; const b = bulge(x, y); j ? g.lineTo(x, y + b) : g.moveTo(x, y + b); } g.stroke(); }
      for (let j = 0; j <= 8; j++) { const y = -H / 2 + H * j / 8; g.beginPath(); for (let i = 0; i <= 10; i++) { const x = -W / 2 + W * i / 10; const b = bulge(x, y); i ? g.lineTo(x + b, y) : g.moveTo(x + b, y); } g.stroke(); } g.restore(); },
    gears(g, s, e, cell) { const u = e / s.dur, a = u > 0.8 ? (1 - u) / 0.2 : clamp(e / 0.3, 0, 1), close = easeOut(clamp(e / 0.6, 0, 1)); g.save(); g.globalAlpha = a; g.strokeStyle = '#d0a050'; g.fillStyle = 'rgba(120,80,30,.35)'; g.lineWidth = Math.max(2, cell * 0.06);
      for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + Math.PI / 4, d = cell * (2.2 - close * 1.25); g.save(); g.translate(s.x + Math.cos(an) * d, s.y + Math.sin(an) * d); g.rotate(e * (i % 2 ? 2 : -2)); gear(g, cell * 0.5, 9); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, cell * 0.14, 0, 7); g.stroke(); g.restore(); } g.restore(); },
    rose(g, s, e, cell) { const u = e / s.dur, a = u > 0.8 ? (1 - u) / 0.2 : 1, R = cell * 1.9 * easeOut(clamp(e / 0.6, 0, 1)), C = ['#ff4a6a', '#4a8aff', '#ffd24a', '#4adf8a', '#b06aff', '#ff9a3a'];
      g.save(); g.translate(s.x, s.y); g.rotate(e * 0.3); g.globalAlpha = a * 0.5;
      for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = a0 + Math.PI / 6; g.fillStyle = C[i % C.length]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a0, a1); g.closePath(); g.fill(); }
      g.globalAlpha = a; g.strokeStyle = '#1a1020'; g.lineWidth = Math.max(2, cell * 0.06); for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); g.stroke(); }
      [1, 0.66, 0.33].forEach(k => { g.beginPath(); g.arc(0, 0, R * k, 0, 7); g.stroke(); }); g.restore(); },
    orbit(g, s, e, cell) {   // 대상 둘레를 도는 것들 (검·종이학·리본·도넛·오방 구슬)
      const u = e / s.dur, a = u > 0.8 ? (1 - u) / 0.2 : clamp(e / 0.25, 0, 1), conv = s.conv ? easeOut(clamp((e - s.dur * 0.55) / (s.dur * 0.3), 0, 1)) : 0;
      g.save(); g.globalAlpha = a; const n = s.n || 8;
      for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + e * (s.spd || 2), R = cell * (s.R || 1.3) * (1 - conv * 0.85), x = s.x + Math.cos(an) * R, y = s.y + Math.sin(an) * R * (s.sq || 0.7);
        g.save(); g.translate(x, y);
        if (s.kind === 'sword') { g.rotate(Math.atan2(s.y - y, s.x - x)); g.globalCompositeOperation = 'lighter'; g.strokeStyle = s.col; g.lineWidth = cell * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(-cell * 0.35, 0); g.lineTo(cell * 0.3, 0); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = cell * 0.025; g.stroke(); g.fillStyle = s.col; g.fillRect(-cell * 0.38, -cell * 0.1, cell * 0.05, cell * 0.2); }
        else if (s.kind === 'crane') { g.rotate(an + Math.PI / 2); g.fillStyle = ['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a'][i % 4]; crane(g, cell * 0.28); g.fill(); }
        else if (s.kind === 'orb') { const c = s.cols[i % s.cols.length], z = cell * 0.4; g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite(c), -z, -z, z * 2, z * 2); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, cell * 0.07, 0, 7); g.fill(); }
        else if (s.kind === 'donut') { g.rotate(e * 3); g.fillStyle = '#d88a4a'; g.beginPath(); g.arc(0, 0, cell * 0.2, 0, 7); g.fill(); g.fillStyle = ['#ff8ac8', '#7ad0ff', '#fff4c0'][i % 3]; g.beginPath(); g.arc(0, 0, cell * 0.17, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, cell * 0.07, 0, 7); g.fill(); }
        else if (s.kind === 'heart') { g.fillStyle = s.col; heart(g, cell * 0.18); g.fill(); }
        g.restore(); }
      if (s.kind === 'orb' && s.pent) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.8; g.strokeStyle = '#ffe9a0'; g.lineWidth = Math.max(1.5, cell * 0.04); g.beginPath();
        for (let k = 0; k <= 5; k++) { const i = (k * 2) % 5, an = i / 5 * Math.PI * 2 + e * (s.spd || 2), R = cell * (s.R || 1.3) * (1 - conv * 0.85); const x = s.x + Math.cos(an) * R, y = s.y + Math.sin(an) * R * (s.sq || 0.7); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      g.restore(); },
    ribbon(g, s, e, cell) { const u = e / s.dur, a = u > 0.8 ? (1 - u) / 0.2 : 1, d = clamp(e / 0.8, 0, 1); g.save(); g.globalAlpha = a; g.strokeStyle = '#ff6aaa'; g.lineWidth = cell * 0.12; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i <= 60 * d; i++) { const t = i / 60, an = t * Math.PI * 6, r = cell * (1.2 - t * 0.55); const x = s.x + Math.cos(an) * r, y = s.y + Math.sin(an) * r * 0.45 + (t - 0.5) * cell * 0.9; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      if (d >= 1) { g.fillStyle = '#ff6aaa'; g.translate(s.x, s.y - cell * 0.75); const k = 1 + 0.08 * Math.sin(e * 8); g.scale(k, k); g.beginPath(); g.ellipse(-cell * 0.25, 0, cell * 0.25, cell * 0.14, -0.4, 0, 7); g.ellipse(cell * 0.25, 0, cell * 0.25, cell * 0.14, 0.4, 0, 7); g.fill(); g.fillStyle = '#ff3a8a'; g.beginPath(); g.arc(0, 0, cell * 0.08, 0, 7); g.fill(); } g.restore(); },
    moon(g, s, e, cell) { const u = e / s.dur, a = (u > 0.8 ? (1 - u) / 0.2 : clamp(e / 0.4, 0, 1)), R = cell * 1.5; g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite(s.col), s.x - R * 2, s.y - R * 2, R * 4, R * 4);
      g.globalCompositeOperation = 'source-over'; const gr = g.createRadialGradient(s.x - R * 0.3, s.y - R * 0.3, R * 0.1, s.x, s.y, R); gr.addColorStop(0, '#fff0e0'); gr.addColorStop(0.5, s.col); gr.addColorStop(1, 'rgba(80,0,0,.9)'); g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, R, 0, 7); g.fill(); g.restore(); },
    spot(g, s, e, cell, B) { const u = e / s.dur, a = (u > 0.8 ? (1 - u) / 0.2 : clamp(e / 0.25, 0, 1)) * (s.a || 0.55), top = B.y0 - cell * 2, sx = s.x + (s.from || 0) * cell * 3 * (1 - easeOut(clamp(e / 0.5, 0, 1)));
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const gr = g.createLinearGradient(0, top, 0, s.y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, s.col); g.fillStyle = gr;
      g.beginPath(); g.moveTo(sx - cell * 0.15, top); g.lineTo(sx + cell * 0.15, top); g.lineTo(s.x + cell * 0.9, s.y); g.lineTo(s.x - cell * 0.9, s.y); g.closePath(); g.fill(); g.globalAlpha = a * 1.2; g.fillStyle = s.col; g.beginPath(); g.ellipse(s.x, s.y + cell * 0.3, cell * 0.9, cell * 0.28, 0, 0, 7); g.fill(); g.restore(); },
    rays(g, s, e, cell) { const u = e / s.dur, a = (u > 0.75 ? (1 - u) / 0.25 : clamp(e / 0.3, 0, 1)) * (s.a || 0.4), R = cell * (s.R || 3.5); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(s.x, s.y); g.rotate(e * 0.4); g.fillStyle = s.col;
      for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * 0.06); g.lineTo(R, R * 0.06); g.closePath(); g.fill(); } g.restore(); },
    beamH(g, s, e, cell) { const u = e / s.dur, grow = clamp(e / 0.35, 0, 1), a = u > 0.7 ? (1 - u) / 0.3 : 1, w = cell * 0.5 * (1 + 0.15 * Math.sin(e * 40)); const x1 = s.x0 + (s.x1 - s.x0) * grow, y1 = s.y0 + (s.y1 - s.y0) * grow;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.lineCap = 'round'; g.strokeStyle = s.col; g.lineWidth = w * 1.6; g.globalAlpha = a * 0.4; g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(x1, y1); g.stroke();
      g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = w * 0.4; g.stroke();
      const z = cell * 1.1; g.drawImage(MJ.glowSprite(s.col), s.x0 - z, s.y0 - z, z * 2, z * 2); if (grow >= 1) g.drawImage(MJ.glowSprite('#ffffff'), s.x1 - z, s.y1 - z, z * 2, z * 2); g.restore(); },
    comic(g, s, e, cell) { const u = e / s.dur, k = e < 0.15 ? easeOut(e / 0.15) * 1.2 : 1, a = u > 0.75 ? (1 - u) / 0.25 : 1, R = cell * 1.05;
      g.save(); g.globalAlpha = a; g.translate(s.x, s.y); g.scale(k, k); g.rotate(-0.12); g.fillStyle = s.col; g.strokeStyle = '#1a0a20'; g.lineWidth = Math.max(2, cell * 0.06); g.beginPath();
      for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2, rr = i % 2 ? R * 0.62 : R * (0.95 + ((i * 7) % 5) * 0.04); i ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore(); },
    cracks(g, s, e, cell) { if (MJ.Ground && !MJ.Ground.rocky()) return; const u = e / s.dur, a = u > 0.6 ? (1 - u) / 0.4 : 1, d = clamp(e / 0.15, 0, 1); if (MJ.GFX5 && MJ.GFX5.crack(g, s.x, s.y + cell * 0.1, cell * 3.1 * (0.5 + 0.5 * d), s.seed || 7, (s.seed || 7) % 6, a * 0.95, a * Math.max(0, 1 - u * 1.3), s.col || '#ffb060')) return;   /* v4.58 깊이 있는 균열 */ g.save(); g.globalAlpha = a; g.strokeStyle = s.col || 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; let sd = s.seed || 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 9; i++) { let x = s.x, y = s.y, an = i / 9 * Math.PI * 2 + r() * 0.4; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { an += (r() - 0.5) * 0.7; const L = cell * (0.25 + r() * 0.3) * d; x += Math.cos(an) * L; y += Math.sin(an) * L * 0.6; g.lineTo(x, y); } g.stroke(); } g.restore(); },
    sword(g, s, e, cell, B) { const fall = clamp(e / 0.4, 0, 1), y = B.y0 - cell * 3 + (s.y - B.y0 + cell * 3) * fall * fall, a = e > s.dur - 0.4 ? (s.dur - e) / 0.4 : 1, L = cell * 1.3; g.save(); g.globalAlpha = a; g.translate(s.x, y); g.rotate(s.ang || 0);
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = s.col; g.lineWidth = cell * 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = cell * 0.04; g.stroke(); g.fillStyle = s.col; g.fillRect(-cell * 0.22, -L, cell * 0.44, cell * 0.07); g.restore(); },
    hexgrid(g, s, e, cell) { const u = e / s.dur, a = (u > 0.6 ? (1 - u) / 0.4 : 1) * 0.7, R = cell * 2.4 * easeOut(clamp(e / 0.4, 0, 1)), h = cell * 0.3; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = s.col; g.lineWidth = 1.2;
      for (let q = -6; q <= 6; q++) for (let r = -6; r <= 6; r++) { const x = s.x + (q + r * 0.5) * h * 1.73, y = s.y + r * h * 1.5, d = Math.hypot(x - s.x, y - s.y); if (d > R) continue; g.globalAlpha = a * (1 - d / (R + 1)) * (0.5 + 0.5 * Math.sin(e * 10 - d / cell * 3));
        g.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2 + Math.PI / 6; g.lineTo(x + Math.cos(an) * h, y + Math.sin(an) * h); } g.closePath(); g.stroke(); } g.restore(); },
  };

  /* ---------- 공통 도우미 ---------- */
  const XY = (rd, i) => rd.toXY(i);
  function box(rd) { const a = rd.toXY(0), b = rd.toXY(89); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; }
  function burst(x, y, n, o) { if (MJ.Perf) n = MJ.Perf.n(n); for (let i = 0; i < n; i++) { const an = (o.an0 != null ? o.an0 + rnd(-o.spread, o.spread) : rnd(0, Math.PI * 2)), sp = rnd(o.v0 || 40, o.v1 || 160); P(Object.assign({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, rot: rnd(0, 7), vr: rnd(-6, 6), life: rnd(o.l0 || 0.6, o.l1 || 1.2) }, o.p || {}, typeof o.f === 'function' ? o.f(i) : {})); } }
  function say(x, y, text, col, k, delay) { S({ type: 'words', x, y, text, col, col2: col, k: k || 0.62, dur: 1.5, t0: now() + (delay || 0), rot: rnd(-0.12, 0.12) }); }
  const C5 = ['#5ab8ff', '#ffffff', '#ff5a3a', '#2a2a4a', '#ffd86a'];

  /* ---------- 잡을 때 ---------- */
  const HIT = {
    ring(x, y, c, cell) { S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 1.6, col: c, dur: 0.7 }); burst(x, y, 12, { p: { shape: 'chip', col: '#c8955a', size: cell * 0.06, ay: 400, add: false } }); },
    slashX(x, y, c, cell) { S({ type: 'slash', x, y, ang: 0.7, col: c, dur: 0.6, len: 2 }); S({ type: 'slash', x, y, ang: -0.7, col: c, dur: 0.6, len: 2, t0: now() + 0.12 }); S({ type: 'flash', x, y, col: c, dur: 0.5 }); burst(x, y, 18, { p: { shape: 'spark', col: '#ffd36a', size: cell * 0.06, drag: 3 }, v0: 120, v1: 320 }); },
    beamBurst(x, y, c, cell) { S({ type: 'flash', x, y, col: c, dur: 0.6, r: 2 }); S({ type: 'hexgrid', x, y, col: c, dur: 1 }); for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 0.2, r1: cell * (1.4 + i * 0.6), col: c, dur: 0.8, t0: now() + i * 0.1 }); burst(x, y, 24, { p: { shape: 'spark', col: '#bff4ff', size: cell * 0.07, drag: 2 }, v0: 200, v1: 420 }); },
    inkSplash(x, y, c, cell) { burst(x, y, 16, { p: { shape: 'smoke', col: '#0a1a18', size: cell * 0.25, grow: 1.2, drag: 3, add: false }, v0: 40, v1: 140, l0: 0.8, l1: 1.4 }); S({ type: 'slash', x, y, ang: -0.4, col: c, dur: 0.7, len: 2.4, curve: true }); burst(x, y, 10, { p: { shape: 'petal', col: '#ffb0c8', size: cell * 0.09, ay: 60, drag: 1, add: false, wob: 8 }, v0: 60, v1: 160, l0: 1.2, l1: 2 }); },
    crescent(x, y, c, cell) { S({ type: 'slash', x, y, ang: -0.6, col: '#bfe8ff', dur: 0.8, len: 2.6, w: 0.2, curve: true }); S({ type: 'shade', col: '#000010', a: 0.25, dur: 0.6 }); burst(x, y, 20, { p: { shape: 'flame', col: '#4ab0ff', size: cell * 0.12, vy: -40, drag: 2 }, v0: 60, v1: 200 }); },
    kiBlast(x, y, c, cell) { for (let i = 0; i < 4; i++) S({ type: 'ring', x, y, r0: cell * 0.2, r1: cell * (1.2 + i * 0.7), col: i % 2 ? '#ffffff' : c, dur: 0.9, t0: now() + i * 0.08, w: cell * 0.14 }); S({ type: 'flash', x, y, col: c, dur: 0.8, r: 2.4 }); burst(x, y, 16, { p: { shape: 'chip', col: '#8a7a5a', size: cell * 0.08, ay: 600, add: false }, v0: 150, v1: 350, an0: -Math.PI / 2, spread: 1.2 }); },
    coinBurst(x, y, c, cell) { burst(x, y, 20, { p: { shape: 'coin', size: cell * 0.12, ay: 700, add: false }, v0: 200, v1: 380, an0: -Math.PI / 2, spread: 0.9, l0: 1, l1: 1.4 }); burst(x, y, 6, { p: { shape: 'diamond', col: '#bff4ff', size: cell * 0.12, ay: 500, add: false }, v0: 180, v1: 300, an0: -Math.PI / 2, spread: 0.7 }); S({ type: 'flash', x, y, col: c, dur: 0.6 }); },
    psiStorm(x, y, c, cell) { for (let i = 0; i < 5; i++) S({ type: 'bolt', x: x + rnd(-0.6, 0.6) * cell, y: y + rnd(-0.4, 0.4) * cell, y0: y - cell * 1.2, dx: rnd(-0.5, 0.5) * cell, col: c, seed: Math.floor(rnd(1, 999)), dur: 0.8, w: 0.06, t0: now() + i * 0.07 }); S({ type: 'hexgrid', x, y, col: c, dur: 1 }); S({ type: 'flash', x, y, col: '#7a5aff', dur: 0.9, r: 2 }); },
    thunder(x, y, c, cell) { S({ type: 'bolt', x, y, col: c, seed: Math.floor(rnd(1, 999)), dur: 0.7, w: 0.16 }); S({ type: 'flash', x, y, col: '#ffffff', dur: 0.4, r: 2.4 }); S({ type: 'shade', col: '#000010', a: 0.3, dur: 0.5 }); burst(x, y, 14, { p: { shape: 'leaf', col: '#9ad06a', size: cell * 0.1, ay: 120, drag: 1.5, add: false, wob: 6 }, v0: 80, v1: 200, l0: 1.2, l1: 1.8 }); },
    chomp(x, y, c, cell) { const FOOD = ['🍗', '🍜', '🍕', '🍔', '🍙', '🥟', '🌭']; burst(x, y, 10, { p: { shape: 'emoji', size: cell * 0.16, ay: 500, add: false }, f: () => ({ txt: pk(FOOD) }), v0: 150, v1: 320, an0: -Math.PI / 2, spread: 1, l0: 1, l1: 1.5 }); S({ type: 'comic', x, y, col: '#ffcf4a', dur: 0.9 }); },
    waveSlash(x, y, c, cell) { S({ type: 'slash', x, y, ang: -0.3, col: '#5ab8ff', dur: 0.9, len: 2.8, w: 0.18, curve: true }); S({ type: 'slash', x, y, ang: 2.6, col: '#bfe8ff', dur: 0.9, len: 2.2, w: 0.1, curve: true, t0: now() + 0.1 }); burst(x, y, 22, { p: { shape: 'drop', col: '#7ad0ff', size: cell * 0.07, ay: 500, drag: 0.5 }, v0: 120, v1: 300, an0: -Math.PI / 2, spread: 1.4 }); },
    blackflash(x, y, c, cell) { S({ type: 'shade', col: '#000000', a: 0.5, dur: 0.35 }); for (let i = 0; i < 4; i++) S({ type: 'bolt', x: x + Math.cos(i * 1.6) * cell * 0.9, y: y + Math.sin(i * 1.6) * cell * 0.6, y0: y, dx: -Math.cos(i * 1.6) * cell * 0.9, col: i % 2 ? '#ff2a4a' : '#1a0010', seed: i * 77 + 5, dur: 0.6, w: 0.1 });
      S({ type: 'flash', x, y, col: '#ff2a4a', dur: 0.5, r: 1.8 }); S({ type: 'cracks', x, y, col: '#ff4a6a', dur: 0.9 }); },
    impact(x, y, c, cell) { S({ type: 'comic', x, y, col: '#ffe14a', dur: 0.7 }); S({ type: 'cracks', x, y, dur: 1.2, seed: Math.floor(rnd(1, 99)) }); for (let i = 0; i < 2; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 2.6, col: '#ffffff', dur: 0.6, t0: now() + i * 0.1, sq: 0.45 }); burst(x, y, 14, { p: { shape: 'chip', col: '#9a8a7a', size: cell * 0.07, ay: 700, add: false }, v0: 180, v1: 380, an0: -Math.PI / 2, spread: 1.2 }); },
    goal(x, y, c, cell) { S({ type: 'net', x, y, dur: 1.6 }); burst(x, y, 1, { p: { shape: 'ball', size: cell * 0.2, vx: 0, vy: 0, add: false, life: 0.7, grow: -0.4 } }); burst(x, y, 20, { p: { shape: 'square', size: cell * 0.06, ay: 300, drag: 1, add: false }, f: () => ({ col: pk(['#3adf6a', '#ffffff', '#ffd24a']) }), v0: 120, v1: 260, an0: -Math.PI / 2, spread: 1.4, l0: 1.2, l1: 1.8 }); },
    comboHit(x, y, c, cell) { const n = 3 + Math.floor(rnd(0, 3)); for (let i = 0; i < n; i++) { S({ type: 'flash', x: x + rnd(-0.4, 0.4) * cell, y: y + rnd(-0.4, 0.4) * cell, col: i % 2 ? '#6a8aff' : '#ff7a2a', dur: 0.35, r: 1.1, t0: now() + i * 0.1 }); }
      S({ type: 'words', x: x + cell * 1.2, y: y - cell * 0.9, text: `${n} 히트!`, col: '#ffe14a', col2: '#ff6a2a', k: 0.48, dur: 1.2, t0: now() + n * 0.1, rot: -0.1 }); burst(x, y, 18, { p: { shape: 'spark', col: '#ffd06a', size: cell * 0.06, drag: 3 }, v0: 200, v1: 400 }); },
    homerun(x, y, c, cell) { P({ x, y, vx: rnd(-60, 60), vy: -cell * 9, ay: cell * 10, shape: 'baseball', size: cell * 0.16, life: 1.6, add: false, vr: 12 }); for (let i = 0; i < 12; i++) P({ x, y, vx: rnd(-30, 30), vy: -cell * rnd(5, 8), ay: cell * 8, shape: 'glow', col: '#fff6c0', size: cell * 0.08, life: 1 }); S({ type: 'ring', x, y, r0: cell * 0.2, r1: cell * 1.5, col: '#ffffff', dur: 0.5 }); },
    comicPow(x, y, c, cell) { S({ type: 'comic', x, y, col: pk(['#ff5ab0', '#ffe14a', '#5ad0ff']), dur: 1 }); burst(x, y, 16, { p: { shape: 'star', col: '#ffe14a', size: cell * 0.09, drag: 2, add: false }, v0: 120, v1: 280 }); },
    heartBurst(x, y, c, cell) { burst(x, y, 18, { p: { shape: 'heart', size: cell * 0.11, ay: -30, drag: 1.5, add: false, wob: 6 }, f: () => ({ col: pk(['#ff5a9a', '#ff9ad0', '#ffd0e8', '#ff3a7a']) }), v0: 80, v1: 220, l0: 1, l1: 1.6 }); S({ type: 'ring', x, y, r0: cell * 0.2, r1: cell * 1.5, col: c, dur: 0.7 }); },
    cream(x, y, c, cell) { burst(x, y, 14, { p: { shape: 'smoke', col: '#fff4f0', size: cell * 0.2, grow: 0.6, drag: 4, add: false }, v0: 60, v1: 160, l0: 0.8, l1: 1.2 }); burst(x, y, 24, { p: { shape: 'sprinkle', size: cell * 0.06, ay: 500, add: false }, f: () => ({ col: pk(['#ff5a9a', '#5ad0ff', '#ffe14a', '#7adf6a', '#ffffff']) }), v0: 150, v1: 320, an0: -Math.PI / 2, spread: 1.3 }); P({ x, y: y - cell * 0.2, vy: -200, ay: 600, shape: 'dot', col: '#e0203a', size: cell * 0.1, life: 1, add: false }); },
    paperBurst(x, y, c, cell) { burst(x, y, 22, { p: { shape: 'paper', size: cell * 0.08, ay: 160, drag: 1.4, add: false, wob: 5 }, f: () => ({ col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a', '#ffffff']) }), v0: 100, v1: 260, l0: 1.2, l1: 1.9 }); S({ type: 'slash', x, y, ang: 0.6, col: '#ffffff', dur: 0.5, len: 1.8, w: 0.05 }); },
    explosion(x, y, c, cell) { S({ type: 'flash', x, y, col: '#ffb040', dur: 0.6, r: 2.4 }); S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 2.4, col: '#ffd890', dur: 0.5, sq: 0.5 }); burst(x, y, 14, { p: { shape: 'flame', col: '#ff6a20', size: cell * 0.18, drag: 3, grow: 0.5 }, v0: 60, v1: 200 }); burst(x, y, 12, { p: { shape: 'smoke', col: '#3a3a34', size: cell * 0.22, grow: 1.4, vy: -30, drag: 2, add: false }, v0: 20, v1: 80, l0: 1.2, l1: 2 }); burst(x, y, 14, { p: { shape: 'chip', col: '#4a4a40', size: cell * 0.05, ay: 700, add: false }, v0: 200, v1: 420, an0: -Math.PI / 2, spread: 1.3 }); },
    shatter(x, y, c, cell) { const C = ['#ff4a6a', '#4a8aff', '#ffd24a', '#4adf8a', '#b06aff']; burst(x, y, 26, { p: { shape: 'shard', size: cell * 0.1, ay: 600, add: false }, f: () => ({ col: pk(C) }), v0: 150, v1: 340, l0: 0.9, l1: 1.4 }); S({ type: 'flash', x, y, col: '#ffffff', dur: 0.5 }); S({ type: 'cracks', x, y, col: '#ffffff', dur: 0.8 }); },
    steamBlast(x, y, c, cell) { burst(x, y, 16, { p: { shape: 'smoke', col: '#e8e8e0', size: cell * 0.2, grow: 1.5, vy: -50, drag: 2.5, add: false, a: 0.8 }, v0: 60, v1: 200, l0: 1, l1: 1.6 }); burst(x, y, 6, { p: { shape: 'gear', col: '#d0a050', size: cell * 0.12, ay: 500, add: false }, v0: 150, v1: 300, an0: -Math.PI / 2, spread: 1.1, l0: 1, l1: 1.4 }); S({ type: 'flash', x, y, col: c, dur: 0.4 }); },
    // 오방신수
    dragonCoil(x, y, c, cell) { S({ type: 'rays', x, y, col: '#ffd86a', dur: 1.2, R: 2.6, a: 0.45 }); for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 0.4, r1: cell * (1.6 + i * 0.5), col: '#ffd86a', dur: 1, t0: now() + i * 0.12, sq: 0.55 }); burst(x, y, 14, { p: { shape: 'smoke', col: '#fff0c0', size: cell * 0.18, grow: 1, drag: 2, add: false, a: 0.7 }, v0: 40, v1: 120 }); },
    bolt(x, y, c, cell) { S({ type: 'bolt', x, y, col: c, seed: Math.floor(rnd(1, 999)), dur: 0.7, w: 0.15 }); S({ type: 'bolt', x: x + cell * 0.5, y, col: c, seed: Math.floor(rnd(1, 999)), dur: 0.6, w: 0.08, t0: now() + 0.12 }); S({ type: 'flash', x, y, col: c, dur: 0.5, r: 2 }); burst(x, y, 14, { p: { shape: 'spark', col: c, size: cell * 0.06, drag: 3 }, v0: 150, v1: 350 }); },
    phoenix(x, y, c, cell) { burst(x, y, 22, { p: { shape: 'flame', col: '#ff5a1a', size: cell * 0.16, vy: -60, drag: 2 }, v0: 80, v1: 240 }); burst(x, y, 12, { p: { shape: 'feather', col: '#ff8a3a', size: cell * 0.14, ay: 80, drag: 1.5, add: false, wob: 8 }, v0: 60, v1: 160, l0: 1.2, l1: 1.8 }); S({ type: 'flash', x, y, col: '#ff6a2a', dur: 0.7, r: 2.2 }); },
    geyser(x, y, c, cell) { for (let i = 0; i < 26; i++) P({ x: x + rnd(-0.25, 0.25) * cell, y, vx: rnd(-50, 50), vy: -rnd(cell * 4, cell * 7), ay: cell * 9, shape: 'drop', col: pk(['#3ad0d0', '#7af0f0', '#ffffff']), size: cell * 0.07, life: 1.1, add: false }); S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 1.8, col: '#7af0f0', dur: 0.9, sq: 0.4 }); },
    roarWave(x, y, c, cell) { for (let i = 0; i < 4; i++) S({ type: 'ring', x, y, r0: cell * 0.4, r1: cell * (1.4 + i * 0.5), col: i % 2 ? '#ffd86a' : '#ff6a2a', dur: 0.8, t0: now() + i * 0.09, w: cell * 0.12 }); burst(x, y, 16, { p: { shape: 'flame', col: '#ff8a3a', size: cell * 0.14, drag: 3 }, v0: 120, v1: 260 }); },
    claws(x, y, c, cell) { for (let i = -1; i <= 1; i++) S({ type: 'slash', x: x + i * cell * 0.28, y: y + i * cell * 0.1, ang: 1.15, col: '#eef6ff', dur: 0.6, len: 1.9, w: 0.09, t0: now() + (i + 1) * 0.05 }); S({ type: 'flash', x, y, col: '#dfefff', dur: 0.5 }); burst(x, y, 16, { p: { shape: 'spark', col: '#ffffff', size: cell * 0.05, drag: 3 }, v0: 150, v1: 320 }); },
  };

  /* ---------- 장군 ---------- */
  const CHK = {
    pillar(x, y, c, cell) { S({ type: 'beam', x, y, col: c, dur: 1.4 }); for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 2, col: c, dur: 1, t0: now() + i * 0.2, sq: 0.45 }); },
    arrows(x, y, c, cell) { for (let i = 0; i < 14; i++) S({ type: 'sword', x: x + rnd(-1.4, 1.4) * cell, y: y + rnd(-0.6, 0.8) * cell, ang: rnd(-0.25, 0.25), col: '#ffcf7a', dur: 1.6, t0: now() + i * 0.05 }); S({ type: 'shade', a: 0.3, dur: 1.4 }); },
    reticle(x, y, c, cell) { S({ type: 'reticle', x, y, col: '#ff3a3a', dur: 2 }); S({ type: 'shade', col: '#200000', a: 0.25, dur: 1.6 }); },
    swords(x, y, c, cell) { S({ type: 'orbit', kind: 'sword', x, y, col: c, n: 10, R: 1.7, spd: 3, conv: true, dur: 2 }); S({ type: 'flash', x, y, col: c, dur: 0.5, r: 2, t0: now() + 1.6 }); },
    pressure(x, y, c, cell) { S({ type: 'shade', col: '#000010', a: 0.5, dur: 1.8 }); for (let i = 0; i < 5; i++) S({ type: 'ring', x, y, r0: cell * 0.5, r1: cell * 3.5, col: '#5ab8ff', dur: 1.2, t0: now() + i * 0.22, w: cell * 0.1 }); },
    chargeBeam(x, y, c, cell, B, mover, rd) { const from = rd.state.view === mover ? B.y1 + cell * 0.6 : B.y0 - cell * 0.6; S({ type: 'beamH', x0: (B.x0 + B.x1) / 2 + rnd(-1, 1) * cell * 2, y0: from, x1: x, y1: y, col: c, dur: 1.4 }); S({ type: 'flash', x, y, col: c, dur: 0.8, r: 2.4, t0: now() + 0.35 }); },
    goldspot(x, y, c, cell) { S({ type: 'spot', x, y, col: '#ffd86a', dur: 1.8, from: 1 }); S({ type: 'rays', x, y, col: '#ffe9a0', dur: 1.8, R: 3 }); for (let i = 0; i < 16; i++) P({ x: x + rnd(-1.5, 1.5) * cell, y: y - cell * 2.5, vy: rnd(80, 160), ay: 300, shape: 'coin', size: cell * 0.1, life: 1.4, add: false }); },
    warpIn(x, y, c, cell) { S({ type: 'hexgrid', x, y, col: c, dur: 1.6 }); S({ type: 'beam', x, y, col: c, dur: 1.2, w: 1 }); for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 1.8, r1: cell * 0.3, col: '#ffd86a', dur: 0.7, t0: now() + i * 0.15, sq: 0.5 }); },
    thunderStorm(x, y, c, cell) { S({ type: 'shade', a: 0.45, dur: 1.8 }); for (let i = 0; i < 5; i++) S({ type: 'bolt', x: x + (i === 0 ? 0 : rnd(-2, 2) * cell), y: y + (i === 0 ? 0 : rnd(-1, 1) * cell), col: c, seed: Math.floor(rnd(1, 999)), dur: 0.6, w: i ? 0.08 : 0.18, t0: now() + i * 0.22 }); },
    spotfood(x, y, c, cell) { S({ type: 'spot', x, y, col: '#ffcf8a', dur: 1.8, from: -1 }); const F = ['🍗', '🍜', '🍕', '🍔', '🍰']; for (let i = 0; i < 8; i++) P({ x: x + rnd(-1.4, 1.4) * cell, y: y - cell * 2.5, vy: rnd(60, 140), ay: 300, shape: 'emoji', txt: pk(F), size: cell * 0.17, life: 1.5, add: false, vr: rnd(-3, 3) }); },
    moon(x, y, c, cell, B) { S({ type: 'shade', col: '#100008', a: 0.45, dur: 2 }); S({ type: 'moon', x: (B.x0 + B.x1) / 2, y: B.y0 + (B.y1 - B.y0) * 0.22, col: '#ff3a3a', dur: 2 }); S({ type: 'slash', x, y, ang: -0.5, col: '#5ab8ff', dur: 0.9, len: 2.6, w: 0.16, curve: true, t0: now() + 0.8 }); },
    domain(x, y, c, cell) { S({ type: 'domain', x, y, col: c, dur: 2.4 }); },
    shockwave(x, y, c, cell) { for (let i = 0; i < 4; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 3.4, col: i % 2 ? c : '#ffffff', dur: 1, t0: now() + i * 0.12, sq: 0.5, w: cell * 0.12 }); S({ type: 'cracks', x, y, dur: 1.6 }); },
    redcard(x, y, c, cell) { S({ type: 'card', x: x - cell * 0.5, y, col: '#ffd400', dur: 1.8 }); S({ type: 'card', x: x + cell * 0.5, y, col: '#e02020', dur: 1.8, t0: now() + 0.35 }); },
    superFlash(x, y, c, cell) { S({ type: 'shade', col: '#000000', a: 0.6, dur: 1.2 }); S({ type: 'rays', x, y, col: '#ffcf6a', dur: 1.2, R: 4, a: 0.5 }); S({ type: 'flash', x, y, col: '#ff7a2a', dur: 1, r: 2.4 }); },
    strikezone(x, y, c, cell) { S({ type: 'zone', x, y, dur: 1.8 }); P({ x: x - cell * 3, y: y - cell * 0.5, vx: cell * 7, vy: cell * 0.6, shape: 'baseball', size: cell * 0.14, life: 0.45, add: false, vr: 20 }); },
    heroLanding(x, y, c, cell) { S({ type: 'beam', x, y, col: c, dur: 0.8, w: 0.4 }); S({ type: 'cracks', x, y, dur: 1.5, t0: now() + 0.25 }); for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 2.8, col: i ? '#ffd86a' : c, dur: 0.8, t0: now() + 0.25 + i * 0.1, sq: 0.45 }); },
    ribbon(x, y, c, cell) { S({ type: 'ribbon', x, y, dur: 2 }); S({ type: 'orbit', kind: 'heart', x, y, col: '#ff8ac8', n: 6, R: 1.5, dur: 2 }); },
    donut(x, y, c, cell) { S({ type: 'orbit', kind: 'donut', x, y, n: 7, R: 1.4, spd: 2.5, dur: 2 }); burst(x, y, 20, { p: { shape: 'sprinkle', size: cell * 0.06, ay: 300, add: false }, f: () => ({ col: pk(['#ff5a9a', '#5ad0ff', '#ffe14a', '#7adf6a']) }), v0: 80, v1: 220, l0: 1, l1: 1.6 }); },
    cranes(x, y, c, cell) { S({ type: 'orbit', kind: 'crane', x, y, n: 9, R: 1.6, spd: 2.4, conv: true, dur: 2 }); },
    gearlock(x, y, c, cell) { S({ type: 'gears', x, y, dur: 2 }); burst(x, y, 10, { p: { shape: 'smoke', col: '#e8e8e0', size: cell * 0.18, grow: 1.2, vy: -40, drag: 2, add: false, a: 0.7 }, v0: 30, v1: 100, l0: 1.2, l1: 1.8 }); },
    rose(x, y, c, cell) { S({ type: 'rose', x, y, dur: 2 }); S({ type: 'beam', x, y, col: '#fff0c0', dur: 1.6, w: 0.9 }); },
    spotlight(x, y, c, cell) { S({ type: 'shade', a: 0.35, dur: 1.8 }); S({ type: 'spot', x, y, col: '#ff8ac8', dur: 1.8, from: -1 }); S({ type: 'spot', x, y, col: '#8ae8ff', dur: 1.8, from: 1, t0: now() + 0.1 }); for (let i = 0; i < 10; i++) P({ x: x + rnd(-1, 1) * cell, y: y + rnd(-0.5, 0.5) * cell, vy: -rnd(30, 70), shape: 'note', txt: pk(['♪', '♫', '♬']), col: pk(['#ff8ac8', '#8ae8ff', '#fff']), size: cell * 0.13, life: 1.6, add: false, wob: 8 }); },
    pentagram(x, y, c, cell) { S({ type: 'orbit', kind: 'orb', pent: true, x, y, cols: C5, n: 5, R: 1.6, spd: 1.2, conv: false, dur: 2.2 }); S({ type: 'shade', col: '#05030c', a: 0.35, dur: 2 }); S({ type: 'flash', x, y, col: '#ffe9a0', dur: 0.6, r: 2.2, t0: now() + 1.5 }); },
  };

  /* ---------- 이동 궤적 (머리 위치마다 입자) ---------- */
  const TRAIL = {
    dust: (x, y, c, cell) => P({ x, y: y + cell * 0.3, vx: rnd(-20, 20), vy: -rnd(10, 30), shape: 'smoke', col: '#a08a6a', size: cell * 0.14, grow: 1.4, life: 0.9, add: false, a: 0.5 }),
    woodchips: (x, y, c, cell) => P({ x, y, vx: rnd(-60, 60), vy: -rnd(40, 120), ay: 400, shape: 'chip', col: '#c8955a', size: cell * 0.04, life: 0.6, add: false }),
    thruster: (x, y, c, cell) => { P({ x, y, vx: rnd(-15, 15), vy: rnd(-15, 15), shape: 'flame', col: '#4ad8ff', size: cell * 0.16, grow: -0.5, life: 0.45 }); P({ x, y, shape: 'glow', col: '#ffffff', size: cell * 0.06, life: 0.25 }); },
    ink: (x, y, c, cell) => P({ x: x + rnd(-4, 4), y: y + rnd(-4, 4), shape: 'smoke', col: '#0a1a18', size: cell * rnd(0.1, 0.18), grow: 0.8, life: 1.4, add: false, a: 0.55 }),
    reiatsu: (x, y, c, cell) => P({ x: x + rnd(-6, 6), y, vy: -rnd(30, 70), shape: 'flame', col: '#4ab0ff', size: cell * 0.12, life: 0.8, wob: 4 }),
    ki: (x, y, c, cell) => { P({ x: x + rnd(-8, 8), y: y + rnd(-8, 8), vy: -rnd(40, 90), shape: 'spark', col: c, size: cell * 0.06, life: 0.5 }); P({ x, y, shape: 'glow', col: c, size: cell * 0.12, life: 0.4 }); },
    coins: (x, y, c, cell) => P({ x, y, vx: rnd(-40, 40), vy: -rnd(60, 140), ay: 500, shape: 'coin', size: cell * 0.08, life: 0.9, add: false }),
    warp: (x, y, c, cell) => { P({ x, y, shape: 'glow', col: c, size: cell * 0.12, life: 0.6 }); if (Math.random() < 0.4) P({ x: x + rnd(-10, 10), y: y + rnd(-10, 10), shape: 'ring', col: c, size: cell * 0.12, grow: 1.5, life: 0.5 }); },
    laurel: (x, y, c, cell) => P({ x, y, vx: rnd(-30, 30), vy: rnd(-10, 30), ay: 30, shape: 'leaf', col: pk(['#8ac04a', '#d0c060', '#ffe07a']), size: cell * 0.08, rot: rnd(0, 7), vr: rnd(-3, 3), life: 1.3, add: false, wob: 5 }),
    food: (x, y, c, cell) => { if (Math.random() < 0.35) P({ x, y, vx: rnd(-30, 30), vy: -rnd(30, 80), ay: 200, shape: 'emoji', txt: pk(['✨', '🍗', '🍜', '🍙']), size: cell * 0.1, life: 0.9, add: false }); },
    wave: (x, y, c, cell) => { P({ x, y, shape: 'glow', col: '#5ab8ff', size: cell * 0.14, life: 0.7 }); P({ x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: rnd(-30, 30), vy: rnd(-30, 30), shape: 'drop', col: '#bfe8ff', size: cell * 0.05, life: 0.6, add: false, rot: rnd(0, 7) }); },
    cursed: (x, y, c, cell) => P({ x: x + rnd(-6, 6), y, vy: -rnd(15, 40), shape: 'smoke', col: pk(['#4a1a7a', '#2a0a3a']), size: cell * 0.15, grow: 1, life: 1.2, add: false, a: 0.6, wob: 6 }),
    speed: (x, y, c, cell) => P({ x, y: y + rnd(-cell * 0.3, cell * 0.3), vx: rnd(-10, 10), shape: 'glow', col: '#ffffff', size: cell * 0.07, life: 0.35 }),
    ball: (x, y, c, cell, k) => { if (k % 4 === 0) P({ x, y: y + cell * 0.25, shape: 'ring', col: '#ffffff', size: cell * 0.1, grow: 1.4, life: 0.5, sq: 0.4 }); P({ x, y, shape: 'dot', col: 'rgba(255,255,255,.6)', size: cell * 0.03, life: 1.5, add: false }); },
    fireDash: (x, y, c, cell) => { P({ x, y, vy: -rnd(20, 60), shape: 'flame', col: pk(['#ff7a2a', '#6a8aff']), size: cell * 0.14, life: 0.6, wob: 4 }); },
    chalk: (x, y, c, cell, k) => { if (k % 2 === 0) P({ x, y, shape: 'dot', col: '#ffffff', size: cell * 0.04, life: 2.2, add: false, a: 0.85 }); },
    rainbow: (x, y, c, cell, k) => P({ x, y, shape: 'glow', col: ['#ff5a5a', '#ffb43a', '#ffe14a', '#5adf6a', '#5ab8ff', '#a06aff'][k % 6], size: cell * 0.13, life: 0.9 }),
    hearts: (x, y, c, cell) => { if (Math.random() < 0.5) P({ x: x + rnd(-6, 6), y, vy: -rnd(20, 50), shape: 'heart', col: pk(['#ff7ab8', '#ffb0d8', '#ff4a8a']), size: cell * 0.08, life: 1.1, add: false, wob: 5 }); },
    candy: (x, y, c, cell) => P({ x, y, vx: rnd(-40, 40), vy: -rnd(30, 90), ay: 300, shape: 'sprinkle', col: pk(['#ff5a9a', '#5ad0ff', '#ffe14a', '#7adf6a', '#ffffff']), size: cell * 0.05, rot: rnd(0, 7), vr: rnd(-8, 8), life: 0.9, add: false }),
    paper: (x, y, c, cell) => { if (Math.random() < 0.6) P({ x, y, vx: rnd(-30, 30), vy: rnd(-20, 20), ay: 50, shape: 'paper', col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a', '#ffffff']), size: cell * 0.06, rot: rnd(0, 7), vr: rnd(-3, 3), life: 1.3, add: false, wob: 5 }); },
    tracks: (x, y, c, cell, k, an) => { if (k % 2) return; [-1, 1].forEach(sd => { const ox = Math.cos(an + Math.PI / 2) * cell * 0.18 * sd, oy = Math.sin(an + Math.PI / 2) * cell * 0.18 * sd; P({ x: x + ox, y: y + oy, shape: 'chip', col: 'rgba(40,36,30,.7)', size: cell * 0.06, rot: an + Math.PI / 2, life: 2.4, add: false }); }); },
    prism: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: ['#ff4a6a', '#ffd24a', '#4adf8a', '#4a8aff', '#b06aff'][k % 5], size: cell * 0.14, life: 0.8 }); if (Math.random() < 0.3) P({ x, y, vx: rnd(-50, 50), vy: rnd(-50, 50), shape: 'shard', col: pk(['#ff4a6a', '#4a8aff', '#ffd24a']), size: cell * 0.05, rot: rnd(0, 7), vr: 5, life: 0.7, add: false }); },
    steam: (x, y, c, cell) => P({ x: x + rnd(-5, 5), y, vy: -rnd(20, 50), shape: 'smoke', col: '#f0f0e8', size: cell * 0.12, grow: 1.6, life: 1, add: false, a: 0.6 }),
    notes: (x, y, c, cell) => { if (Math.random() < 0.45) P({ x, y, vy: -rnd(30, 60), shape: 'note', txt: pk(['♪', '♫', '♬']), col: pk(['#ff8ac8', '#8ae8ff', '#ffe14a']), size: cell * 0.1, life: 1.2, add: false, wob: 6 }); },
    goldcloud: (x, y, c, cell) => { P({ x, y, shape: 'glow', col: '#ffd86a', size: cell * 0.14, life: 0.7 }); P({ x: x + rnd(-6, 6), y: y + cell * 0.2, vx: rnd(-15, 15), shape: 'smoke', col: '#fff2c8', size: cell * 0.14, grow: 1, life: 1, add: false, a: 0.6 }); },
    lightning: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: '#5ab8ff', size: cell * 0.12, life: 0.5 }); if (k % 3 === 0) P({ x, y, vx: rnd(-120, 120), vy: rnd(-120, 120), shape: 'spark', col: '#bfe8ff', size: cell * 0.07, life: 0.25, drag: 4 }); },
    flame: (x, y, c, cell) => P({ x: x + rnd(-5, 5), y, vy: -rnd(30, 70), shape: 'flame', col: c, size: cell * 0.13, life: 0.6, wob: 3 }),
    thunderhoof: (x, y, c, cell, k) => { if (k % 3 === 0) { P({ x, y: y + cell * 0.25, shape: 'ring', col: '#ffe14a', size: cell * 0.12, grow: 1.2, life: 0.4 }); for (let i = 0; i < 3; i++) P({ x, y: y + cell * 0.25, vx: rnd(-140, 140), vy: -rnd(40, 140), shape: 'spark', col: '#fff6a0', size: cell * 0.05, life: 0.3, drag: 4 }); } },
    water: (x, y, c, cell, k) => { if (k % 3 === 0) P({ x, y: y + cell * 0.2, shape: 'ring', col: '#7af0f0', size: cell * 0.1, grow: 2, life: 0.8, sq: 0.4 }); P({ x, y, shape: 'glow', col: '#3ad0d0', size: cell * 0.1, life: 0.5 }); },
    wind: (x, y, c, cell) => P({ x, y: y + rnd(-cell * 0.3, cell * 0.3), vx: rnd(-20, 20), shape: 'spark', col: '#eef6ff', size: cell * 0.06, life: 0.35, vy: rnd(-5, 5) }),
  };

  /* ---------- 진영 분위기 (그 진영 쪽 판 절반에만) ---------- */
  function half(rd, side, cell) {
    const rows = side === 'han' ? [0, 4] : [5, 9], a = rd.toXY(rows[0] * 9), b = rd.toXY(rows[1] * 9 + 8);
    return { x0: Math.min(a[0], b[0]) - cell * 0.4, x1: Math.max(a[0], b[0]) + cell * 0.4, y0: Math.min(a[1], b[1]) - cell * 0.4, y1: Math.max(a[1], b[1]) + cell * 0.4 };
  }
  const AMBS = {   // r: 영역, c: 색 → 입자 하나
    embers: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(20, 45), vx: rnd(-8, 8), shape: 'glow', col: pk(['#ff7a2a', '#ffb040', '#ffd36a']), size: cell * rnd(0.03, 0.06), life: rnd(3, 5), wob: 10, wf: 1.5 }),
    peach: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y0, vy: rnd(14, 28), vx: rnd(-6, 10), shape: 'petal', col: pk(['#ffb0c8', '#ffd0e0', '#ff90b0']), size: cell * rnd(0.05, 0.08), rot: rnd(0, 7), vr: rnd(-1.5, 1.5), life: rnd(5, 8), add: false, a: 0.8, wob: 14, wf: 1 }),
    reiatsu: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(10, 25), shape: 'flame', col: '#4ab0ff', size: cell * rnd(0.05, 0.09), life: rnd(1.5, 2.5), wob: 5, a: 0.55 }),
    ki: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(40, 80), shape: 'spark', col: c, size: cell * rnd(0.03, 0.06), life: rnd(0.8, 1.4), a: 0.55 }),
    sparkle: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), shape: pk(['star', 'diamond', 'glow']), col: pk(['#ffe27a', '#fff6d0', '#ffd86a']), size: cell * rnd(0.03, 0.06), grow: 0.5, life: rnd(1, 2), a: 0.7 }),
    psi: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vx: rnd(-8, 8), vy: rnd(-8, 8), shape: 'glow', col: pk(['#5ad0ff', '#8ae0ff', '#ffd86a']), size: cell * rnd(0.03, 0.06), life: rnd(2, 3.5), a: 0.6 }),
    olympus: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(4, 10), shape: 'glow', col: pk(['#fff07a', '#ffffff', '#ffe0a0']), size: cell * rnd(0.03, 0.05), life: rnd(2.5, 4), a: 0.6, wob: 6, wf: 1 }),
    steam: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(12, 24), shape: 'smoke', col: '#ffffff', size: cell * rnd(0.12, 0.2), grow: 1.2, life: rnd(3, 4.5), add: false, a: 0.18, wob: 10, wf: 1 }),
    wisteria: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y0, vy: rnd(12, 24), vx: rnd(-6, 6), shape: 'petal', col: pk(['#b08aff', '#d0b0ff', '#9a6aff']), size: cell * rnd(0.045, 0.07), rot: rnd(0, 7), vr: rnd(-1.5, 1.5), life: rnd(5, 8), add: false, a: 0.75, wob: 12, wf: 1 }),
    cursed: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(5, 12), shape: 'smoke', col: pk(['#4a1a7a', '#2a0a3a', '#6a2aa0']), size: cell * rnd(0.12, 0.2), grow: 0.8, life: rnd(2.5, 4), add: false, a: 0.3, wob: 8, wf: 1 }),
    stadium: null, hud: null, gears: null, stained: null,   // 그림으로 그림
    stars: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), shape: 'star', col: pk(['#ffd86a', '#ff8ac8', '#ffffff']), size: cell * rnd(0.03, 0.05), vr: rnd(-1, 1), grow: 0.6, life: rnd(1, 2), a: 0.7 }),
    hearts: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(10, 22), shape: 'heart', col: pk(['#ff8ac8', '#ffb0d8', '#ff6aa8']), size: cell * rnd(0.04, 0.07), life: rnd(4, 6), add: false, a: 0.55, wob: 10, wf: 1.2 }),
    sprinkles: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y0, vy: rnd(18, 34), shape: 'sprinkle', col: pk(['#ff5a9a', '#5ad0ff', '#ffe14a', '#7adf6a', '#ffffff']), size: cell * 0.04, rot: rnd(0, 7), vr: rnd(-2, 2), life: rnd(4, 6), add: false, a: 0.75, wob: 6, wf: 1.5 }),
    paper: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y0, vy: rnd(10, 20), shape: Math.random() < 0.25 ? 'crane' : 'paper', col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a', '#ffffff']), size: cell * rnd(0.04, 0.07), rot: rnd(0, 7), vr: rnd(-1, 1), life: rnd(5, 8), add: false, a: 0.7, wob: 14, wf: 0.8 }),
    dust: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vx: rnd(6, 14), shape: 'smoke', col: '#8a8270', size: cell * rnd(0.15, 0.25), grow: 0.8, life: rnd(3, 5), add: false, a: 0.18 }),
    notes: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(12, 24), shape: 'note', txt: pk(['♪', '♫', '♬']), col: pk(['#ff8ac8', '#8ae8ff', '#ffe14a']), size: cell * rnd(0.06, 0.09), life: rnd(3, 5), add: false, a: 0.6, wob: 10, wf: 1.2 }),
    fightsparks: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: r.y1, vy: -rnd(30, 60), vx: rnd(-10, 10), shape: 'glow', col: pk(['#ff7a2a', '#6a8aff', '#ffd06a']), size: cell * rnd(0.03, 0.05), life: rnd(1.5, 3), wob: 8 }),
    five: (r, c, cell) => ({ x: rnd(r.x0, r.x1), y: rnd(r.y0, r.y1), vy: -rnd(4, 12), shape: 'glow', col: pk(C5.filter(x => x !== '#2a2a4a').concat(['#3ad0d0'])), size: cell * rnd(0.03, 0.055), life: rnd(2.5, 4), a: 0.65, wob: 6, wf: 1 }),
  };
  function drawAmbShape(g, type, r, t, cell, c) {
    if (type === 'stadium') {   // 경기장 조명 두 줄기가 천천히 훑음
      g.save(); g.globalCompositeOperation = 'lighter';
      [0, 1].forEach(i => { const sx = i ? r.x1 + cell : r.x0 - cell, ang = Math.sin(t * 0.5 + i * 2) * 0.35 + (i ? -0.5 : 0.5); g.save(); g.translate(sx, r.y0 - cell); g.rotate(ang); const L = (r.y1 - r.y0) * 1.6;
        const gr = g.createLinearGradient(0, 0, 0, L); gr.addColorStop(0, 'rgba(255,255,240,.22)'); gr.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-cell * 0.15, 0); g.lineTo(cell * 0.15, 0); g.lineTo(cell * 1.3, L); g.lineTo(-cell * 1.3, L); g.closePath(); g.fill(); g.restore(); });
      g.restore();
    } else if (type === 'hud') {   // 홀로그램 훑기 선 + 모서리 표시
      const y = r.y0 + ((t * 0.25) % 1) * (r.y1 - r.y0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; const gr = g.createLinearGradient(0, y - cell * 0.4, 0, y); gr.addColorStop(0, 'rgba(74,216,255,0)'); gr.addColorStop(1, 'rgba(74,216,255,.7)');
      g.fillStyle = gr; g.fillRect(r.x0, y - cell * 0.4, r.x1 - r.x0, cell * 0.4); g.globalAlpha = 0.55; g.strokeStyle = '#4ad8ff'; g.lineWidth = 2; const k = cell * 0.4;
      [[r.x0, r.y0, 1, 1], [r.x1, r.y0, -1, 1], [r.x0, r.y1, 1, -1], [r.x1, r.y1, -1, -1]].forEach(([x, yy, sx, sy]) => { g.beginPath(); g.moveTo(x, yy + sy * k); g.lineTo(x, yy); g.lineTo(x + sx * k, yy); g.stroke(); }); g.restore();
    } else if (type === 'gears') {   // 바깥 모서리에서 천천히 도는 톱니
      g.save(); g.globalAlpha = 0.28; g.strokeStyle = '#c08a3a'; g.lineWidth = Math.max(2, cell * 0.06);
      [[r.x0, r.y0, 1], [r.x1, r.y1, -1]].forEach(([x, y, d], i) => { g.save(); g.translate(x, y); g.rotate(t * 0.3 * d); gear(g, cell * 0.8, 10); g.stroke(); g.beginPath(); g.arc(0, 0, cell * 0.25, 0, 7); g.stroke(); g.restore(); g.save(); g.translate(x + d * cell * 1.15, y + d * cell * 0.3); g.rotate(-t * 0.6 * d + 0.2); gear(g, cell * 0.42, 8); g.stroke(); g.restore(); });
      g.restore();
    } else if (type === 'stained') {   // 색유리 빛줄기
      g.save(); g.globalCompositeOperation = 'lighter'; const C = ['rgba(255,80,110,.1)', 'rgba(80,140,255,.1)', 'rgba(255,210,80,.1)', 'rgba(80,220,140,.09)'];
      for (let i = 0; i < 4; i++) { const x = r.x0 + (r.x1 - r.x0) * (0.15 + i * 0.24) + Math.sin(t * 0.3 + i) * cell * 0.4; g.fillStyle = C[i]; g.beginPath(); g.moveTo(x - cell * 0.3, r.y0 - cell); g.lineTo(x + cell * 0.3, r.y0 - cell); g.lineTo(x + cell * 1.3, r.y1); g.lineTo(x + cell * 0.2, r.y1); g.closePath(); g.fill(); }
      g.restore();
    }
  }


  /* =========================================================
   * v4.39 연출 확장 — 기물별로 다른 잡기·궤적 · 궁성 문양 · 선택 연출 · 필살기 · 연속 잡기
   * ========================================================= */
  // ---- 잡기 연출 추가 (ctx: fx·fy = 잡은 기물이 온 곳) ----
  Object.assign(HIT, {
    whirl(x, y, c, cell) { for (let i = 0; i < 3; i++) S({ type: 'slash', x, y, ang: i * 2.1, col: i % 2 ? '#ffffff' : c, dur: 0.7, len: 1.9, w: 0.1, curve: true, t0: now() + i * 0.07 }); burst(x, y, 14, { p: { shape: 'spark', col: c, size: cell * 0.05, drag: 3 }, v0: 150, v1: 300 }); },
    pierce(x, y, c, cell, k) { const an = Math.atan2(y - k.fy, x - k.fx); S({ type: 'slash', x: x + Math.cos(an) * cell * 0.3, y: y + Math.sin(an) * cell * 0.3, ang: an, col: c, dur: 0.5, len: 2.8, w: 0.1 }); S({ type: 'ring', x, y, r0: cell * 0.2, r1: cell * 1.2, col: '#ffffff', dur: 0.45 });
      burst(x, y, 16, { p: { shape: 'spark', col: c, size: cell * 0.06, drag: 3 }, an0: an, spread: 0.45, v0: 200, v1: 420 }); },
    missiles(x, y, c, cell, k) { for (let i = 0; i < 5; i++) { const sx = x + rnd(-2.4, 2.4) * cell, sy = k.B.y0 - cell * rnd(0.5, 1.5), d = 0.18 + i * 0.09;
      for (let j = 0; j < 10; j++) P({ x: sx + (x - sx) * j / 10 + rnd(-3, 3), y: sy + (y - sy) * j / 10, shape: 'smoke', col: '#d8d8d0', size: cell * 0.06, grow: 1, life: 0.6 + j * 0.02, add: false, a: 0.5, fadeIn: 0.5 });
      S({ type: 'flash', x: x + rnd(-0.4, 0.4) * cell, y: y + rnd(-0.3, 0.3) * cell, col: c, dur: 0.4, r: 1, t0: now() + d }); } burst(x, y, 12, { p: { shape: 'chip', col: '#5a5a50', size: cell * 0.05, ay: 600, add: false }, v0: 150, v1: 320, an0: -Math.PI / 2, spread: 1.3 }); },
    laser(x, y, c, cell, k) { const an = Math.atan2(y - k.fy, x - k.fx), L = cell * 9; S({ type: 'beamH', x0: x - Math.cos(an) * L, y0: y - Math.sin(an) * L, x1: x + Math.cos(an) * cell * 0.5, y1: y + Math.sin(an) * cell * 0.5, col: c, dur: 0.7 }); S({ type: 'flash', x, y, col: c, dur: 0.6, r: 1.8, t0: now() + 0.2 }); },
    quake(x, y, c, cell) { S({ type: 'cracks', x, y, col: 'rgba(60,40,20,.85)', dur: 1.4, seed: Math.floor(rnd(1, 99)) }); for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * (1.6 + i * 0.5), col: '#e0c090', dur: 0.7, t0: now() + i * 0.1, sq: 0.4 });
      burst(x, y, 18, { p: { shape: 'chip', col: '#8a6a4a', size: cell * 0.07, ay: 800, add: false }, v0: 150, v1: 340, an0: -Math.PI / 2, spread: 1.1 }); burst(x, y, 8, { p: { shape: 'smoke', col: '#a08a6a', size: cell * 0.2, grow: 1.2, drag: 2, add: false, a: 0.5 }, v0: 30, v1: 90 }); },
    starburst(x, y, c, cell) { S({ type: 'flash', x, y, col: c, dur: 0.6, r: 1.8 }); burst(x, y, 20, { p: { shape: 'star', size: cell * 0.09, drag: 2.5, add: false, vr: 6 }, f: () => ({ col: pk([c, '#ffe14a', '#ffffff']) }), v0: 120, v1: 300 }); },
    iceShards(x, y, c, cell) { burst(x, y, 22, { p: { shape: 'shard', size: cell * 0.09, ay: 300, add: false }, f: () => ({ col: pk(['#bfefff', '#ffffff', '#8ad8ff']) }), v0: 140, v1: 300 }); S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 1.5, col: '#bfefff', dur: 0.8 }); S({ type: 'flash', x, y, col: '#bfefff', dur: 0.5 }); },
    confettiPop(x, y, c, cell) { burst(x, y, 30, { p: { shape: 'square', size: cell * 0.05, ay: 350, drag: 1, add: false }, f: () => ({ col: pk(['#ff5a5a', '#ffd24a', '#5adf6a', '#5ab8ff', '#ff8ac8']) }), v0: 150, v1: 320, an0: -Math.PI / 2, spread: 1.2, l0: 1.2, l1: 1.8 }); S({ type: 'flash', x, y, col: '#ffffff', dur: 0.4 }); },
    shuriken(x, y, c, cell) { for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd(0, 1), d = cell * 3; P({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d / 0.35, vy: -Math.sin(a) * d / 0.35, shape: 'star', col: pk([c, '#e0e8f0']), size: cell * 0.14, vr: 25, life: 0.35, add: false }); }
      setTimeout(() => HIT.slashX(x, y, c, cell), 330); },
    stamp(x, y, c, cell, k) { S({ type: 'ring', x, y, r0: cell * 1.6, r1: cell * 0.5, col: c, dur: 0.35, w: cell * 0.1 }); S({ type: 'words', x, y, text: pk(k.T.words.cap || ['쾅!']), col: c, col2: '#ff5a3a', k: 0.5, dur: 1.1, rot: -0.2, t0: now() + 0.25 }); S({ type: 'cracks', x, y, dur: 0.8, t0: now() + 0.25 }); },
    bubbles(x, y, c, cell) { burst(x, y, 18, { p: { shape: 'bubble', col: pk([c, '#bfe8ff', '#ffffff']), size: cell * 0.09, vy: -40, drag: 1.5, wob: 6, add: false }, v0: 50, v1: 160, l0: 1, l1: 1.6 }); S({ type: 'ring', x, y, r0: cell * 0.2, r1: cell * 1.3, col: '#ffffff', dur: 0.6 }); },
    notesBurst(x, y, c, cell) { burst(x, y, 16, { p: { shape: 'note', size: cell * 0.13, vy: -60, drag: 1.5, add: false, wob: 6 }, f: () => ({ txt: pk(['♪', '♫', '♬', '♩']), col: pk(['#ff8ac8', '#8ae8ff', '#ffe14a', '#ffffff']) }), v0: 80, v1: 220, l0: 1.1, l1: 1.6 }); for (let i = 0; i < 3; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * (1.2 + i * 0.4), col: ['#ff8ac8', '#8ae8ff', '#ffe14a'][i], dur: 0.7, t0: now() + i * 0.1 }); },
    featherBurst(x, y, c, cell) { burst(x, y, 18, { p: { shape: 'feather', col: pk(['#ffffff', '#fff6d0', c]), size: cell * 0.13, ay: 60, drag: 1.5, add: false, wob: 10, vr: 2 }, v0: 80, v1: 200, l0: 1.4, l1: 2 }); S({ type: 'flash', x, y, col: '#fff6c0', dur: 0.6, r: 1.8 }); },
    smokeBomb(x, y, c, cell) { burst(x, y, 16, { p: { shape: 'smoke', col: pk(['#2a1a3a', '#4a2a6a', '#1a0a2a']), size: cell * 0.25, grow: 1.4, drag: 3, add: false, a: 0.7 }, v0: 40, v1: 140, l0: 1.1, l1: 1.6 }); S({ type: 'flash', x, y, col: c, dur: 0.4 }); },
    lightningChain(x, y, c, cell, k) { for (let i = 0; i < 4; i++) { const a = rnd(0, Math.PI * 2), d = cell * rnd(1.2, 2.2); S({ type: 'bolt', x, y, y0: y + Math.sin(a) * d, dx: Math.cos(a) * d, col: c, seed: Math.floor(rnd(1, 999)), dur: 0.55, w: 0.07, t0: now() + i * 0.06 }); }
      S({ type: 'flash', x, y, col: c, dur: 0.5, r: 1.6 }); burst(x, y, 12, { p: { shape: 'spark', col: '#ffffff', size: cell * 0.05, drag: 4 }, v0: 200, v1: 380 }); },
    petalsBurst(x, y, c, cell) { burst(x, y, 30, { p: { shape: 'petal', size: cell * 0.08, ay: 40, drag: 1.2, add: false, wob: 10, vr: 3 }, f: () => ({ col: pk(['#ff9ac0', '#ffd0e0', '#ff7aa8', '#ffffff']) }), v0: 100, v1: 260, l0: 1.4, l1: 2 }); HIT.whirl(x, y, '#ffb0c8', cell); },
    goldFlash(x, y, c, cell) { S({ type: 'rays', x, y, col: '#ffe9a0', dur: 1, R: 2.4, a: 0.5 }); HIT.coinBurst(x, y, c, cell); },
    holyCross(x, y, c, cell) { S({ type: 'beam', x, y, col: '#fff6d0', dur: 0.9, w: 0.5 }); S({ type: 'slash', x, y: y - cell * 0.2, ang: Math.PI / 2, col: '#fff6d0', dur: 0.8, len: 2.2, w: 0.14 }); S({ type: 'slash', x, y: y - cell * 0.5, ang: 0, col: '#fff6d0', dur: 0.8, len: 1.4, w: 0.14, t0: now() + 0.1 }); S({ type: 'flash', x, y, col: c, dur: 0.6, r: 2 }); },
    gearsBurst(x, y, c, cell) { burst(x, y, 10, { p: { shape: 'gear', col: pk(['#d0a050', '#b07a30', '#e8c070']), size: cell * 0.13, ay: 600, add: false, vr: 8 }, v0: 160, v1: 320, an0: -Math.PI / 2, spread: 1.2, l0: 1, l1: 1.4 }); burst(x, y, 8, { p: { shape: 'smoke', col: '#f0f0e8', size: cell * 0.15, grow: 1.3, drag: 2.5, add: false, a: 0.6 }, v0: 40, v1: 100 }); },
    diamondBurst(x, y, c, cell) { burst(x, y, 16, { p: { shape: 'diamond', size: cell * 0.11, ay: 400, add: false, vr: 5 }, f: () => ({ col: pk(['#bff4ff', '#ffffff', '#ffb0e0']) }), v0: 150, v1: 300, an0: -Math.PI / 2, spread: 1 }); S({ type: 'flash', x, y, col: '#bff4ff', dur: 0.6, r: 2 }); },
    candyPop(x, y, c, cell) { burst(x, y, 12, { p: { shape: 'emoji', size: cell * 0.13, ay: 500, add: false, vr: 5 }, f: () => ({ txt: pk(['🍬', '🍭', '🍩', '🧁', '🍪']) }), v0: 150, v1: 300, an0: -Math.PI / 2, spread: 1.1, l0: 1, l1: 1.4 }); HIT.cream(x, y, c, cell); },
    craneBurst(x, y, c, cell) { burst(x, y, 10, { p: { shape: 'crane', size: cell * 0.16, vy: -80, drag: 1.2, add: false }, f: () => ({ col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a']), rot: rnd(-0.4, 0.4) }), v0: 100, v1: 220, an0: -Math.PI / 2, spread: 1.2, l0: 1.3, l1: 1.9 }); },
    tracer(x, y, c, cell, k) { for (let i = 0; i < 5; i++) { const an = Math.atan2(y - k.fy, x - k.fx) + rnd(-0.08, 0.08), L = cell * 4; S({ type: 'slash', x: x - Math.cos(an) * L * 0.4, y: y - Math.sin(an) * L * 0.4, ang: an, col: '#ffd070', dur: 0.25, len: 1.2, w: 0.04, t0: now() + i * 0.07 }); }
      setTimeout(() => burst(x, y, 10, { p: { shape: 'spark', col: '#ffe0a0', size: cell * 0.05, drag: 4 }, v0: 150, v1: 300 }), 300); },
  });
  HIT.sparks = HIT.starburst;
  // ---- 궤적 추가 ----
  Object.assign(TRAIL, {
    shadow: (x, y, c, cell) => P({ x, y, shape: 'smoke', col: '#1a1428', size: cell * 0.22, grow: -0.3, life: 0.5, add: false, a: 0.45 }),
    sparkle: (x, y, c, cell) => { if (Math.random() < 0.6) P({ x: x + rnd(-8, 8), y: y + rnd(-8, 8), shape: pk(['star', 'diamond']), col: pk([c, '#ffffff', '#ffe27a']), size: cell * 0.05, grow: 0.5, vr: 3, life: 0.8, add: false }); },
    bubbles: (x, y, c, cell) => { if (Math.random() < 0.5) P({ x: x + rnd(-6, 6), y, vy: -rnd(20, 50), shape: 'bubble', col: pk([c, '#bfe8ff']), size: cell * rnd(0.04, 0.08), life: 1.2, add: false, wob: 5 }); },
    feathers: (x, y, c, cell) => { if (Math.random() < 0.5) P({ x, y, vx: rnd(-30, 30), vy: rnd(-10, 20), ay: 30, shape: 'feather', col: pk(['#ffffff', '#fff6d0']), size: cell * 0.09, rot: rnd(0, 7), vr: rnd(-2, 2), life: 1.5, add: false, wob: 8 }); },
    petals: (x, y, c, cell) => { if (Math.random() < 0.7) P({ x, y, vx: rnd(-30, 30), vy: rnd(-10, 30), ay: 25, shape: 'petal', col: pk(['#ff9ac0', '#ffd0e0', '#ffffff']), size: cell * 0.06, rot: rnd(0, 7), vr: rnd(-3, 3), life: 1.5, add: false, wob: 8 }); },
    ice: (x, y, c, cell) => { P({ x, y, shape: 'glow', col: '#bfefff', size: cell * 0.1, life: 0.6 }); if (Math.random() < 0.4) P({ x, y, vx: rnd(-40, 40), vy: rnd(-40, 40), shape: 'shard', col: '#e0f8ff', size: cell * 0.04, rot: rnd(0, 7), life: 0.7, add: false }); },
    smokeTrail: (x, y, c, cell) => P({ x: x + rnd(-4, 4), y: y + rnd(-4, 4), shape: 'smoke', col: '#c8c8c0', size: cell * 0.09, grow: 1.8, life: 1.1, add: false, a: 0.55 }),
    stars: (x, y, c, cell) => { if (Math.random() < 0.6) P({ x: x + rnd(-8, 8), y: y + rnd(-8, 8), vy: rnd(-20, 20), shape: 'star', col: pk(['#ffd86a', '#ff8ac8', '#ffffff', c]), size: cell * 0.06, vr: 4, life: 0.9, add: false }); },
    rings: (x, y, c, cell, k) => { if (k % 3 === 0) P({ x, y, shape: 'ring', col: c, size: cell * 0.12, grow: 2, life: 0.6 }); },
    electric: (x, y, c, cell, k) => { P({ x, y, shape: 'glow', col: c, size: cell * 0.08, life: 0.35 }); if (k % 2 === 0) { const a = rnd(0, 7); P({ x, y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, shape: 'spark', col: '#ffffff', size: cell * 0.05, life: 0.18, drag: 6 }); } },
    diamonds: (x, y, c, cell) => { if (Math.random() < 0.5) P({ x, y, vx: rnd(-30, 30), vy: -rnd(20, 80), ay: 200, shape: 'diamond', col: pk(['#bff4ff', '#ffffff', '#ffb0e0']), size: cell * 0.06, life: 0.9, add: false }); },
    hoofdust: (x, y, c, cell, k) => { TRAIL.dust(x, y, c, cell); if (k % 4 === 0) P({ x, y: y + cell * 0.3, shape: 'ring', col: 'rgba(180,150,110,.8)', size: cell * 0.08, grow: 1.5, life: 0.5, add: false }); },
    sparks: (x, y, c, cell) => P({ x, y, vx: rnd(-80, 80), vy: -rnd(40, 140), ay: 400, shape: 'spark', col: pk(['#ffd06a', '#ffb040']), size: cell * 0.04, life: 0.5 }),
  });
  // ---- 장군 추가: (모두 위에 있음) ----

  /* ---- 궁성 문양 (그 진영 궁성 바닥, 천천히 돌며 은은하게) ---- */
  function poly(g, n, r, rot) { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (rot || 0); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
  const SIG = {
    banner(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.rotate(t * 0.2); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(R * 0.35, 0); g.lineTo(R * 0.92, 0); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(R * 0.92, 0); g.lineTo(R * 0.8, -R * 0.08); g.lineTo(R * 0.8, R * 0.08); g.fill(); } g.beginPath(); g.arc(0, 0, R * 0.35, 0, 7); g.stroke(); },
    woodring(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.02; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(0, 0, R * k / 3, 0, 7); g.stroke(); } },
    hexsigil(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.025; poly(g, 6, R, t * 0.2); g.stroke(); poly(g, 6, R * 0.7, -t * 0.3 + 0.5); g.stroke(); g.setLineDash([R * 0.08, R * 0.06]); g.beginPath(); g.arc(0, 0, R * 0.86, 0, 7); g.stroke(); g.setLineDash([]); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * 0.2; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.7); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); } },
    taiji(g, R, t, c) { g.rotate(t * 0.3); const r = R * 0.7; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2); g.fill();
      g.fillStyle = 'rgba(10,30,26,.6)'; g.beginPath(); g.arc(0, 0, r, Math.PI / 2, -Math.PI / 2); g.arc(0, -r / 2, r / 2, -Math.PI / 2, Math.PI / 2, true); g.arc(0, r / 2, r / 2, -Math.PI / 2, Math.PI / 2); g.fill();
      g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = c; g.fillRect(R * 0.8, -R * 0.03, R * 0.12, R * 0.06); } },
    reiring(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.03; for (let k = 0; k < 3; k++) { g.save(); g.rotate(t * (0.3 + k * 0.2) * (k % 2 ? -1 : 1)); g.setLineDash([R * (0.3 - k * 0.07), R * 0.12]); g.beginPath(); g.arc(0, 0, R * (1 - k * 0.22), 0, 7); g.stroke(); g.restore(); } g.setLineDash([]); },
    kiring(g, R, t, c) { for (let k = 0; k < 3; k++) { const w = (t * 0.6 + k / 3) % 1; g.globalAlpha *= 1; g.strokeStyle = c; g.lineWidth = R * 0.04 * (1 - w); g.beginPath(); g.arc(0, 0, R * (0.3 + w * 0.7), 0, 7); g.stroke(); } g.rotate(t); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(R * 0.2, 0); g.lineTo(R * 0.45, 0); g.stroke(); } },
    goldcrest(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.save(); g.scale(1, 1.25); g.rotate(Math.PI / 4); g.strokeRect(-R * 0.45, -R * 0.45, R * 0.9, R * 0.9); g.restore(); g.rotate(t * 0.15); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = c; g.beginPath(); g.arc(R * 0.88, 0, R * 0.025, 0, 7); g.fill(); } },
    pylon(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.03; g.save(); g.scale(0.6, 1); poly(g, 4, R * 0.8, Math.PI / 4 + 0.785); g.stroke(); g.restore(); g.rotate(t * 0.25); g.beginPath(); g.ellipse(0, 0, R, R * 0.35, 0, 0, 7); g.stroke(); g.rotate(1.2); g.beginPath(); g.ellipse(0, 0, R, R * 0.35, 0, 0, 7); g.stroke(); },
    laurel(g, R, t, c) { g.fillStyle = c; for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + s * (0.3 + i * 0.29); g.save(); g.translate(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85); g.rotate(a + s * 0.9); g.beginPath(); g.ellipse(0, 0, R * 0.14, R * 0.055, 0, 0, 7); g.fill(); g.restore(); } },
    plate(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.04; g.beginPath(); g.arc(0, 0, R * 0.85, 0, 7); g.stroke(); g.lineWidth = R * 0.02; g.beginPath(); g.arc(0, 0, R * 0.6, 0, 7); g.stroke(); g.rotate(-0.5); g.lineWidth = R * 0.05; g.beginPath(); g.moveTo(-R * 0.1, -R * 1.1); g.lineTo(-R * 0.05, R * 0.2); g.moveTo(R * 0.1, -R * 1.1); g.lineTo(R * 0.05, R * 0.2); g.stroke(); },
    wisteriaRing(g, R, t, c) { g.rotate(t * 0.1); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; for (let j = 0; j < 4; j++) { g.fillStyle = j % 2 ? '#c0a0ff' : '#9a6aff'; g.beginPath(); g.arc(Math.cos(a) * R * (0.95 - j * 0.09), Math.sin(a) * R * (0.95 - j * 0.09), R * (0.06 - j * 0.01), 0, 7); g.fill(); } } },
    domainMark(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.rotate(-t * 0.25); for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(R * 0.55, 0); g.lineTo(R, R * 0.12); g.lineTo(R, -R * 0.12); g.closePath(); g.stroke(); } g.beginPath(); g.arc(0, 0, R * 0.3, 0, 7); g.stroke(); },
    centercircle(g, R, t, c) { g.strokeStyle = '#ffffff'; g.lineWidth = R * 0.04; g.beginPath(); g.arc(0, 0, R * 0.85, 0, 7); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, R * 0.07, 0, 7); g.fill(); g.beginPath(); g.moveTo(-R, 0); g.lineTo(R, 0); g.stroke(); },
    diamond(g, R, t, c) { g.strokeStyle = '#ffffff'; g.lineWidth = R * 0.04; g.save(); g.rotate(Math.PI / 4); g.strokeRect(-R * 0.55, -R * 0.55, R * 1.1, R * 1.1); g.restore(); g.fillStyle = '#ffffff'; [[0, -R * 0.78], [R * 0.78, 0], [0, R * 0.78], [-R * 0.78, 0]].forEach(([x, y]) => g.fillRect(x - R * 0.06, y - R * 0.06, R * 0.12, R * 0.12)); },
    versus(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.04; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.rotate(t * 0.5); for (let i = 0; i < 2; i++) { g.rotate(Math.PI); g.beginPath(); g.arc(0, 0, R * 0.75, 0, Math.PI * 0.6); g.strokeStyle = i ? '#6a8aff' : '#ff7a2a'; g.stroke(); } },
    emblem(g, R, t, c) { g.fillStyle = c; g.globalAlpha *= 0.6; star5(g, R * 0.75); g.fill(); g.globalAlpha /= 0.6; g.strokeStyle = '#ffd86a'; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); },
    heartRing(g, R, t, c) { g.rotate(t * 0.2); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i / 10 * Math.PI * 2); g.translate(R * 0.85, 0); g.rotate(Math.PI / 2); g.fillStyle = c; heart(g, R * 0.1); g.fill(); g.restore(); } },
    cakeplate(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.04; g.beginPath(); g.arc(0, 0, R * 0.85, 0, 7); g.stroke(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85, R * 0.08, a - 1.4, a + 1.4); g.stroke(); } },
    paperflower(g, R, t, c) { g.rotate(t * 0.15); const C = ['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a']; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = C[i % 4]; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * 0.9, -R * 0.2); g.lineTo(R * 0.9, R * 0.2); g.closePath(); g.fill(); } },
    radar(g, R, t, c) { g.strokeStyle = '#7adf6a'; g.lineWidth = R * 0.02; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(0, 0, R * k / 3, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-R, 0); g.lineTo(R, 0); g.moveTo(0, -R); g.lineTo(0, R); g.stroke();
      const a = t * 1.5; const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, 'rgba(122,223,106,.6)'); gr.addColorStop(1, 'rgba(122,223,106,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a - 0.6, a); g.closePath(); g.fill(); },
    rosewin(g, R, t, c) { const C = ['#ff4a6a', '#4a8aff', '#ffd24a', '#4adf8a', '#b06aff', '#ff9a3a']; g.rotate(t * 0.08); for (let i = 0; i < 12; i++) { g.fillStyle = C[i % 6]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, i / 12 * Math.PI * 2, (i + 1) / 12 * Math.PI * 2); g.closePath(); g.fill(); } g.strokeStyle = '#1a1020'; g.lineWidth = R * 0.04; [1, 0.6].forEach(k => { g.beginPath(); g.arc(0, 0, R * k, 0, 7); g.stroke(); }); },
    gearring(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.04; g.save(); g.rotate(t * 0.3); gear(g, R, 14); g.stroke(); g.restore(); g.save(); g.rotate(-t * 0.6); gear(g, R * 0.45, 9); g.stroke(); g.restore(); },
    stage(g, R, t, c) { g.strokeStyle = c; g.lineWidth = R * 0.04; g.beginPath(); g.ellipse(0, 0, R, R * 0.55, 0, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, on = 0.5 + 0.5 * Math.sin(t * 4 + i); g.fillStyle = ['#ff8ac8', '#8ae8ff', '#ffe14a'][i % 3]; g.globalAlpha *= 0.4 + on * 0.6; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R * 0.55, R * 0.06, 0, 7); g.fill(); g.globalAlpha /= 0.4 + on * 0.6; } },
    fivecircle(g, R, t, c) { g.strokeStyle = '#ffd86a'; g.lineWidth = R * 0.025; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.rotate(t * 0.15); const C = ['#5ab8ff', '#ffffff', '#ff5a3a', '#3ad0d0', '#ffd86a']; g.beginPath(); for (let k = 0; k <= 5; k++) { const i = (k * 2) % 5, a = i / 5 * Math.PI * 2 - Math.PI / 2; k ? g.lineTo(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85) : g.moveTo(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85); } g.stroke();
      C.forEach((cc, i) => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; g.fillStyle = cc; g.beginPath(); g.arc(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85, R * 0.1, 0, 7); g.fill(); }); },
  };
  function drawSigil(g, type, x, y, R, t, c, a) { const f = SIG[type]; if (!f) return; g.save(); g.translate(x, y); g.scale(1, 0.62); g.globalAlpha = a; g.lineCap = 'round'; try { f(g, R, t, c); } catch (e) {} g.restore(); }

  /* ---- 필살기 (큰 기물을 잡거나, 잡으면서 장군일 때) ---- */
  function bigWords(k, text, col, col2) { const B = k.B; S({ type: 'words', x: (B.x0 + B.x1) / 2, y: (k.rd.toXY(36)[1] + k.rd.toXY(45)[1]) / 2, text, col, col2: col2 || col, k: 0.95, dur: 1.9, rot: -0.06, t0: now() + 0.35 }); }
  const ULT = {
    generic(x, y, c, cell, k) { S({ type: 'shade', a: 0.4, dur: 1.4 }); S({ type: 'rays', x, y, col: c, dur: 1.4, R: 4, a: 0.45 }); for (let i = 0; i < 4; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 3, col: i % 2 ? '#fff' : c, dur: 0.9, t0: now() + i * 0.12, sq: 0.6 }); },
    arrowStorm(x, y, c, cell, k) { ULT.generic(x, y, c, cell, k); for (let i = 0; i < 26; i++) S({ type: 'sword', x: x + rnd(-2.2, 2.2) * cell, y: y + rnd(-1.2, 1.2) * cell, ang: rnd(-0.3, 0.3), col: '#ffcf7a', dur: 1.4, t0: now() + i * 0.03 }); burst(x, y, 20, { p: { shape: 'flame', col: '#ff6a20', size: cell * 0.15, vy: -50, drag: 2 }, v0: 60, v1: 200 }); },
    saberX(x, y, c, cell, k) { S({ type: 'shade', col: '#000814', a: 0.55, dur: 1.4 }); S({ type: 'slash', x, y, ang: 0.75, col: '#ff4a8a', dur: 0.9, len: 4.5, w: 0.2 }); S({ type: 'slash', x, y, ang: -0.75, col: '#4ad8ff', dur: 0.9, len: 4.5, w: 0.2, t0: now() + 0.18 }); S({ type: 'hexgrid', x, y, col: c, dur: 1.4 }); S({ type: 'flash', x, y, col: '#ffffff', dur: 0.7, r: 3, t0: now() + 0.35 }); },
    swordRain(x, y, c, cell, k) { S({ type: 'shade', col: '#02100c', a: 0.45, dur: 1.6 }); for (let i = 0; i < 30; i++) S({ type: 'sword', x: x + rnd(-3, 3) * cell, y: y + rnd(-2, 2) * cell, ang: rnd(-0.15, 0.15), col: pk([c, '#ffffff']), dur: 1.5, t0: now() + i * 0.025 }); burst(x, y, 24, { p: { shape: 'petal', col: '#ffb0c8', size: cell * 0.08, ay: 40, drag: 1, add: false, wob: 10 }, v0: 100, v1: 260, l0: 1.6, l1: 2.2 }); },
    getsuga(x, y, c, cell, k) { S({ type: 'shade', col: '#000000', a: 0.6, dur: 1.4 }); const an = Math.atan2(y - k.fy, x - k.fx); S({ type: 'slash', x, y, ang: an + Math.PI / 2, col: '#1a1a3a', dur: 1.1, len: 5, w: 0.5, curve: true }); S({ type: 'slash', x, y, ang: an + Math.PI / 2, col: '#7fd0ff', dur: 1.1, len: 5, w: 0.22, curve: true, t0: now() + 0.05 }); burst(x, y, 30, { p: { shape: 'flame', col: '#4ab0ff', size: cell * 0.14, drag: 2 }, v0: 120, v1: 320 }); },
    kamehame(x, y, c, cell, k) { const from = k.rd.state.view === k.side ? k.B.y1 + cell : k.B.y0 - cell; S({ type: 'beamH', x0: x, y0: from, x1: x, y1: y, col: '#6ad0ff', dur: 1.6 }); S({ type: 'beamH', x0: x, y0: from, x1: x, y1: y, col: c, dur: 1.6, t0: now() + 0.05 }); S({ type: 'shade', a: 0.4, dur: 1.6 }); setTimeout(() => HIT.quake(x, y, c, cell), 500); },
    moneyFall(x, y, c, cell, k) { S({ type: 'rays', x, y, col: '#ffe9a0', dur: 1.8, R: 4, a: 0.5 }); for (let i = 0; i < 50; i++) P({ x: x + rnd(-2.5, 2.5) * cell, y: k.B.y0 - cell * rnd(0, 2), vy: rnd(100, 220), ay: 400, shape: pk(['coin', 'coin', 'diamond']), col: '#bff4ff', size: cell * 0.12, vr: rnd(-4, 4), life: 1.8, add: false }); },
    psiNova(x, y, c, cell, k) { S({ type: 'shade', col: '#000820', a: 0.5, dur: 1.6 }); for (let i = 0; i < 8; i++) S({ type: 'bolt', x: x + rnd(-1.5, 1.5) * cell, y: y + rnd(-1, 1) * cell, y0: y - cell * 2, dx: rnd(-1, 1) * cell, col: pk([c, '#b08aff']), seed: Math.floor(rnd(1, 999)), dur: 1, w: 0.08, t0: now() + i * 0.08 }); S({ type: 'hexgrid', x, y, col: c, dur: 1.6 }); S({ type: 'beam', x, y, col: '#ffd86a', dur: 1.2, w: 1.2, t0: now() + 0.6 }); },
    zeus(x, y, c, cell, k) { S({ type: 'shade', a: 0.55, dur: 1.8 }); for (let i = 0; i < 7; i++) S({ type: 'bolt', x: i ? x + rnd(-2.5, 2.5) * cell : x, y: i ? y + rnd(-1.5, 1.5) * cell : y, col: c, seed: Math.floor(rnd(1, 999)), dur: 0.7, w: i ? 0.1 : 0.24, t0: now() + i * 0.14 }); S({ type: 'flash', x, y, col: '#ffffff', dur: 0.5, r: 3.5, t0: now() + 0.9 }); },
    feast(x, y, c, cell, k) { S({ type: 'spot', x, y, col: '#ffcf8a', dur: 1.8, from: 1 }); for (let i = 0; i < 30; i++) P({ x: x + rnd(-2.5, 2.5) * cell, y: k.B.y0 - cell * rnd(0, 2), vy: rnd(80, 180), ay: 350, shape: 'emoji', txt: pk(['🍗', '🍜', '🍕', '🍔', '🍰', '🍣', '🥩', '🌮']), size: cell * 0.2, vr: rnd(-3, 3), life: 1.8, add: false }); S({ type: 'comic', x, y, col: '#ffcf4a', dur: 1.2, t0: now() + 0.5 }); },
    hinokami(x, y, c, cell, k) { S({ type: 'shade', col: '#100000', a: 0.5, dur: 1.6 }); for (let i = 0; i < 3; i++) S({ type: 'slash', x, y, ang: i * 2.1, col: i === 1 ? '#ffd86a' : '#ff5a1a', dur: 1, len: 3, w: 0.2, curve: true, t0: now() + i * 0.1 }); burst(x, y, 36, { p: { shape: 'flame', col: '#ff6a1a', size: cell * 0.16, drag: 2 }, v0: 100, v1: 300 }); S({ type: 'moon', x: (k.B.x0 + k.B.x1) / 2, y: k.B.y0 + (k.B.y1 - k.B.y0) * 0.2, col: '#ff6a1a', dur: 1.6 }); },
    hollowPurple(x, y, c, cell, k) { S({ type: 'shade', col: '#000000', a: 0.6, dur: 1.8 }); const ox = x + cell * 1.6, oy = y - cell * 0.4; S({ type: 'flash', x: ox - cell * 0.5, y: oy, col: '#ff2a4a', dur: 0.7, r: 1.2 }); S({ type: 'flash', x: ox + cell * 0.5, y: oy, col: '#2a6aff', dur: 0.7, r: 1.2 });
      S({ type: 'beamH', x0: ox, y0: oy, x1: x - (ox - x) * 2, y1: y - (oy - y) * 2, col: '#a35aff', dur: 1.2, t0: now() + 0.6 }); S({ type: 'flash', x, y, col: '#a35aff', dur: 0.8, r: 3, t0: now() + 0.8 }); },
    seriousPunch(x, y, c, cell, k) { S({ type: 'shade', a: 0.3, dur: 1.4 }); S({ type: 'comic', x, y, col: '#ffe14a', dur: 1.2 }); for (let i = 0; i < 5; i++) S({ type: 'ring', x, y, r0: cell * 0.3, r1: cell * 5, col: '#ffffff', dur: 1, t0: now() + i * 0.1, sq: 0.5, w: cell * 0.16 }); S({ type: 'cracks', x, y, dur: 2, seed: 11 }); S({ type: 'cracks', x, y, dur: 2, seed: 47 }); },
    stadiumWave(x, y, c, cell, k) { S({ type: 'net', x, y, dur: 1.6 }); S({ type: 'spot', x, y, col: '#ffffff', dur: 1.8, from: -1 }); S({ type: 'spot', x, y, col: '#3adf6a', dur: 1.8, from: 1 }); for (let i = 0; i < 50; i++) P({ x: rnd(k.B.x0, k.B.x1), y: k.B.y0 - cell, vy: rnd(80, 180), shape: 'square', col: pk(['#3adf6a', '#ffffff', '#ffd24a']), size: cell * 0.06, vr: 4, life: 2, add: false, wob: 8 }); },
    superCombo(x, y, c, cell, k) { S({ type: 'shade', col: '#000000', a: 0.65, dur: 1.6 }); for (let i = 0; i < 6; i++) setTimeout(() => HIT.comboHit(x + rnd(-0.3, 0.3) * cell, y + rnd(-0.3, 0.3) * cell, c, cell), i * 140); S({ type: 'rays', x, y, col: '#ffcf6a', dur: 1.6, R: 4.5, a: 0.5 }); },
    grandslam(x, y, c, cell, k) { for (let i = 0; i < 4; i++) setTimeout(() => HIT.homerun(x + rnd(-0.5, 0.5) * cell, y, c, cell), i * 200); setTimeout(() => { for (let i = 0; i < 5; i++) { const fx = rnd(k.B.x0, k.B.x1), fy = rnd(k.B.y0, (k.B.y0 + k.B.y1) / 2); burst(fx, fy, 20, { p: { shape: 'glow', size: cell * 0.06, ay: 90, drag: 1.4 }, f: () => ({ col: pk(['#ff5a5a', '#ffffff', '#ffd24a']) }), v0: 100, v1: 240 }); } }, 900); },
    heroBeam(x, y, c, cell, k) { S({ type: 'beam', x, y, col: c, dur: 1.4, w: 1.4 }); S({ type: 'rays', x, y, col: '#ffd86a', dur: 1.4, R: 4, a: 0.5 }); S({ type: 'comic', x, y, col: c, dur: 1, t0: now() + 0.4 }); burst(x, y, 24, { p: { shape: 'star', size: cell * 0.1, drag: 2, add: false, vr: 5 }, f: () => ({ col: pk(['#ff5ab0', '#ffd86a', '#ffffff']) }), v0: 150, v1: 320 }); },
    hugStorm(x, y, c, cell, k) { S({ type: 'orbit', kind: 'heart', x, y, col: '#ff5a9a', n: 12, R: 2, spd: 3, conv: true, dur: 1.8 }); for (let i = 0; i < 40; i++) P({ x: rnd(k.B.x0, k.B.x1), y: k.B.y1, vy: -rnd(80, 200), shape: 'heart', col: pk(['#ff8ac8', '#ffb0d8', '#ff5a9a']), size: cell * rnd(0.08, 0.14), life: 2, add: false, wob: 10 }); },
    sugarRush(x, y, c, cell, k) { S({ type: 'orbit', kind: 'donut', x, y, n: 10, R: 2.2, spd: 4, conv: true, dur: 1.8 }); for (let i = 0; i < 30; i++) P({ x: x + rnd(-2.5, 2.5) * cell, y: k.B.y0 - cell, vy: rnd(100, 200), ay: 300, shape: 'emoji', txt: pk(['🍰', '🍩', '🍬', '🍭', '🧁', '🍪', '🍫']), size: cell * 0.18, vr: 3, life: 1.8, add: false }); },
    thousandCranes(x, y, c, cell, k) { S({ type: 'orbit', kind: 'crane', x, y, n: 16, R: 2.6, spd: 3, conv: true, dur: 2 }); for (let i = 0; i < 30; i++) P({ x: k.B.x0 - cell + rnd(0, 1) * cell, y: rnd(k.B.y0, k.B.y1), vx: rnd(200, 360), vy: rnd(-30, 30), shape: 'crane', col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a']), size: cell * 0.16, life: 1.8, add: false }); },
    airstrike(x, y, c, cell, k) { S({ type: 'reticle', x, y, col: '#ff3a3a', dur: 1.2 }); for (let i = 0; i < 6; i++) setTimeout(() => HIT.explosion(x + rnd(-1.5, 1.5) * cell, y + rnd(-1, 1) * cell, c, cell), 500 + i * 120); S({ type: 'shade', col: '#200800', a: 0.4, dur: 1.8 }); },
    cathedral(x, y, c, cell, k) { S({ type: 'rose', x, y, dur: 1.8 }); for (let i = -2; i <= 2; i++) S({ type: 'beam', x: x + i * cell * 0.9, y, col: ['#ff4a6a', '#4a8aff', '#ffd24a', '#4adf8a', '#b06aff'][i + 2], dur: 1.6, w: 0.5, t0: now() + Math.abs(i) * 0.1 }); },
    boiler(x, y, c, cell, k) { S({ type: 'gears', x, y, dur: 1.8 }); for (let i = 0; i < 4; i++) setTimeout(() => HIT.steamBlast(x + rnd(-1, 1) * cell, y + rnd(-0.6, 0.6) * cell, c, cell), i * 200); S({ type: 'flash', x, y, col: '#ff8a3a', dur: 0.6, r: 3, t0: now() + 1 }); },
    concertUlt(x, y, c, cell, k) { S({ type: 'shade', a: 0.45, dur: 1.8 }); [-1, 0, 1].forEach((f, i) => S({ type: 'spot', x: x + f * cell * 0.4, y, col: ['#ff8ac8', '#ffe14a', '#8ae8ff'][i], dur: 1.8, from: f || 0.5, t0: now() + i * 0.1 })); HIT.notesBurst(x, y, c, cell); HIT.heartBurst(x, y, c, cell); },
    beastsUlt(x, y, c, cell, k) { S({ type: 'orbit', kind: 'orb', pent: true, x, y, cols: ['#5ab8ff', '#ffffff', '#ff5a3a', '#3ad0d0', '#ffd86a'], n: 5, R: 2, spd: 3, conv: true, dur: 1.8 }); S({ type: 'shade', col: '#05030c', a: 0.4, dur: 1.8 }); setTimeout(() => { HIT.dragonCoil(x, y, c, cell); HIT.bolt(x, y, '#5ab8ff', cell); HIT.phoenix(x, y, c, cell); }, 1100); },
  };

  /* =========================================================
   * v4.41 기물 컨셉 강화 — 모든 스킨(12지신·성기사단·크리스마스 포함)
   *  ① 받침 문양: 기물 발밑에 스킨 컨셉 받침(건담 착륙 패드·먹방 접시·야구 홈플레이트·눈더미 …)
   *  ② 출발·도착: 떠날 때와 내려앉을 때 컨셉 연출(분사 착지·먹물 방울·슬라이딩·젤리 출렁 …)
   *  ③ 쓰러짐: 잡힌 기물은 '잡힌 쪽' 스킨답게 사라짐(고철·먹물 번짐·영자 흩어짐·솜 터짐·녹아내림 …)
   *  ④ 장군 막기: 장군을 받은 쪽 궁 둘레에 그 스킨의 방어막(육각 실드·금종조·이지스·스노글로브 …)
   *  ⑤ 대기 숨결: 가만히 있는 기물도 가끔 컨셉 입자를 내뿜음(증기·꽃잎·음표 대신 하트 …)
   *  전부 선·기물 아래 층에 그림
   * ========================================================= */
  const XT = {
    warlord:   { pad: 'banner',     pc: '#ff8a3a', dep: 'dust',         land: { all: 'warStep', H: 'hoof' },              die: 'fallenWarrior', guard: 'shieldWall',   idle: 'embers' },
    classic:   { pad: null,         pc: '#c8955a', dep: 'dust',         land: { all: 'woodTap' },                         die: 'woodSplit',     guard: 'plain',        idle: null },
    gundam:    { pad: 'hexPad',     pc: '#4ad8ff', dep: 'boost',        land: { all: 'thrusterLand' },                    die: 'scrap',         guard: 'hex',          idle: 'vent' },
    wuxia:     { pad: 'inkRipple',  pc: '#6fffd0', dep: 'afterimage',   land: { all: 'inkDrop', H: 'hoof' },              die: 'inkFade',       guard: 'bell',         idle: 'peach' },
    bleach:    { pad: 'reiFlame',   pc: '#7fd0ff', dep: 'flashStep',    land: { all: 'soulStep' },                        die: 'reishi',        guard: 'kido',         idle: 'reiatsu' },
    greek:     { pad: 'laurelPad',  pc: '#fff07a', dep: 'goldLeave',    land: { all: 'goldStep', H: 'wingLand' },         die: 'goldAscend',    guard: 'aegis',        idle: 'olympus' },
    mukbang:   { pad: 'plate',      pc: '#ffe0a0', dep: 'steamPuff',    land: { all: 'plateClink' },                      die: 'emptyBowl',     guard: 'cloche',       idle: 'steam' },
    demon:     { pad: 'wisteria',   pc: '#b08aff', dep: 'afterimage',   land: { all: 'waterStep', K: 'fireStep', C: 'thunderStep' }, die: 'ash', guard: 'waterDome', idle: 'wisteria' },
    jujutsu:   { pad: 'cursedSwirl', pc: '#a35aff', dep: 'cursedLeave', land: { all: 'cursedStep' },                      die: 'talismanBurn',  guard: 'simpleDomain', idle: 'cursed' },
    soccer2:   { pad: 'grass',      pc: '#3adf6a', dep: 'dust',         land: { all: 'chalkRing', H: 'slide' },           die: 'redCardOut',    guard: 'keeper',       idle: 'chalk' },
    kof2:      { pad: 'fight',      pc: '#ff7a2a', dep: 'afterimage',   land: { all: 'fightStomp' },                      die: 'ko',            guard: 'guardFlash',   idle: 'fightspark' },
    base2:     { pad: 'homePlate',  pc: '#ffffff', dep: 'dust',         land: { all: 'chalkRing', P: 'slide', H: 'slide' }, die: 'out',         guard: 'mitt',         idle: 'chalk' },
    hero2:     { pad: 'starSpot',   pc: '#ff5ab0', dep: 'boostPink',    land: { all: 'heroLand' },                        die: 'starKO',        guard: 'forceField',   idle: 'stars' },
    doll2:     { pad: 'cushion',    pc: '#ff8ac8', dep: 'heartLeave',   land: { all: 'boing' },                           die: 'stuffing',      guard: 'pillow',       idle: 'hearts' },
    dessert:   { pad: 'doily',      pc: '#ffb0d0', dep: 'sprinkleLeave', land: { all: 'jellyBounce' },                    die: 'melt',          guard: 'jelly',        idle: 'sprinkles' },
    origami:   { pad: 'paperSq',    pc: '#ff6a6a', dep: 'paperLeave',   land: { all: 'paperFold' },                       die: 'unfold',        guard: 'fan',          idle: 'paper' },
    steampunk: { pad: 'gearPad',    pc: '#d0a050', dep: 'steamPuff',    land: { all: 'steamHiss' },                       die: 'boilerBurst',   guard: 'ironPlates',   idle: 'steam' },
    beasts:    { pad: 'element',    pc: null,      dep: 'elementLeave', land: { all: 'elementLand' },                     die: 'spiritReturn',  guard: 'turtleShell',  idle: 'element' },
    dragons:   { pad: 'dragonEye',  pc: null,      dep: 'wingGust',     land: { all: 'dragonLand' },                      die: 'dragonAsh',     guard: 'dragonWing',   idle: 'breath' },
    cards:     { pad: 'suitPad',    pc: null,      dep: 'cardLeave',    land: { all: 'cardLand' },                        die: 'cardScatter',   guard: 'cardWall',     idle: 'suits' },
    zodiac:    { pad: 'constel',    pc: '#bfe0ff', dep: 'stardust',     land: { all: 'starTwinkle' },                     die: null,            guard: 'starDome',     idle: 'twinkle' },
    paladin:   { pad: 'holy',       pc: '#ffe08a', dep: 'featherLeave', land: { all: 'holyStep' },                        die: 'featherAscend', guard: 'holyShield',   idle: 'holy' },
    xmas:      { pad: 'snow',       pc: '#ffffff', dep: 'snowKick',     land: { all: 'snowPuff' },                        die: 'giftPoof',      guard: 'snowGlobe',    idle: 'snow' },
  };
  function xtOf(L, side, t) {
    const id = skinOf(L, side, t), X = id && XT[id]; if (!X) return null;
    let c = PIECE_COL[id] ? (PIECE_COL[id][t] || '#ffd86a') : (X.pc || (TH[id] && TH[id].col[0]) || '#ffffff');
    if (id === 'paladin' && MJ.SkinFX && MJ.SkinFX.isFallen && MJ.SkinFX.isFallen(side)) c = '#b07aff';
    return { id, X, c };
  }
  const smoke = (x, y, col, cell, o) => P(Object.assign({ x, y, shape: 'smoke', col, size: cell * 0.14, grow: 1.4, life: 0.9, add: false, a: 0.5, drag: 2 }, o || {}));

  /* ---- ① 받침 문양 (평면에 그려 캐시 → 납작하게 눌러 발밑에) ---- */
  const PAD = {
    banner(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.07; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.save(); g.rotate(a); g.fillStyle = i % 2 ? '#ffd36a' : c; g.beginPath(); g.moveTo(R * 0.92, -R * 0.1); g.quadraticCurveTo(R * 1.15, 0, R * 0.92, R * 0.1); g.fill(); g.restore(); } },
    hexPad(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.07; poly(g, 6, R * 0.92, Math.PI / 6); g.stroke(); g.lineWidth = R * 0.035; poly(g, 6, R * 0.62, Math.PI / 6); g.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.fillStyle = i % 2 ? '#ffffff' : c; g.beginPath(); g.arc(Math.cos(a) * R * 0.77, Math.sin(a) * R * 0.77, R * 0.06, 0, 7); g.fill(); } },
    inkRipple(g, R, c) { g.strokeStyle = 'rgba(10,30,26,.9)'; for (let k = 0; k < 3; k++) { g.lineWidth = R * (0.1 - k * 0.025); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = R * (0.95 - k * 0.24) * (1 + Math.sin(a * 5 + k) * 0.04); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } g.fillStyle = c; g.beginPath(); g.arc(R * 0.7, -R * 0.4, R * 0.08, 0, 7); g.fill(); },
    reiFlame(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.06; g.setLineDash([R * 0.35, R * 0.15]); g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.setLineDash([]); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.save(); g.rotate(a); g.fillStyle = 'rgba(160,220,255,.9)'; g.beginPath(); g.moveTo(R * 0.85, -R * 0.06); g.quadraticCurveTo(R * 1.12, 0, R * 0.85, R * 0.06); g.fill(); g.restore(); } },
    laurelPad(g, R, c) { g.fillStyle = c; for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + s * (0.35 + i * 0.32); g.save(); g.translate(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86); g.rotate(a + s * 0.9); g.beginPath(); g.ellipse(0, 0, R * 0.16, R * 0.06, 0, 0, 7); g.fill(); g.restore(); } g.strokeStyle = c; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R * 0.62, 0, 7); g.stroke(); },
    plate(g, R, c) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(0, 0, R * 0.95, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = R * 0.08; g.beginPath(); g.arc(0, 0, R * 0.88, 0, 7); g.stroke(); g.strokeStyle = 'rgba(200,170,120,.7)'; g.lineWidth = R * 0.03; g.beginPath(); g.arc(0, 0, R * 0.6, 0, 7); g.stroke(); },
    wisteria(g, R, c) { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; for (let j = 0; j < 2; j++) { g.fillStyle = j ? '#d0b0ff' : c; g.beginPath(); g.arc(Math.cos(a) * R * (0.9 - j * 0.14), Math.sin(a) * R * (0.9 - j * 0.14), R * (0.09 - j * 0.02), 0, 7); g.fill(); } } },
    cursedSwirl(g, R, c) { g.strokeStyle = c; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.lineWidth = R * 0.07; g.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, a = k * 2.1 + u * 3.2, r = R * (0.25 + u * 0.7); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } g.fillStyle = '#ff3a5a'; g.beginPath(); g.arc(0, 0, R * 0.1, 0, 7); g.fill(); },
    grass(g, R, c) { g.fillStyle = 'rgba(58,180,90,.75)'; g.beginPath(); g.arc(0, 0, R * 0.95, 0, 7); g.fill(); g.fillStyle = 'rgba(90,220,120,.6)'; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 0.95, 0, Math.PI / 4); g.closePath(); g.fill(); g.restore(); } g.strokeStyle = '#ffffff'; g.lineWidth = R * 0.06; g.beginPath(); g.arc(0, 0, R * 0.7, 0, 7); g.stroke(); },
    fight(g, R, c) { g.lineWidth = R * 0.12; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, R * 0.86, 0, Math.PI); g.stroke(); g.strokeStyle = '#6a8aff'; g.beginPath(); g.arc(0, 0, R * 0.86, Math.PI, Math.PI * 2); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = R * 0.04; g.beginPath(); g.moveTo(-R * 0.86, 0); g.lineTo(R * 0.86, 0); g.stroke(); },
    homePlate(g, R, c) { g.fillStyle = 'rgba(170,110,60,.75)'; g.beginPath(); g.arc(0, 0, R * 0.95, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-R * 0.45, -R * 0.35); g.lineTo(R * 0.45, -R * 0.35); g.lineTo(R * 0.45, R * 0.1); g.lineTo(0, R * 0.5); g.lineTo(-R * 0.45, R * 0.1); g.closePath(); g.fill(); },
    starSpot(g, R, c) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, 'rgba(255,240,250,.7)'); gr.addColorStop(1, 'rgba(255,90,176,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = R * 0.07; star5(g, R * 0.85); g.stroke(); },
    cushion(g, R, c) { g.fillStyle = 'rgba(255,170,215,.85)'; heart(g, R * 1.05); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = R * 0.05; g.setLineDash([R * 0.1, R * 0.08]); heart(g, R * 0.85); g.stroke(); g.setLineDash([]); },
    doily(g, R, c) { g.fillStyle = 'rgba(255,248,235,.9)'; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = R * (0.88 + 0.08 * Math.cos(a * 16)); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.fillStyle = c; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.7, R * 0.05, 0, 7); g.fill(); } },
    paperSq(g, R, c) { const C = ['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a']; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.fillStyle = C[i]; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * 0.9, 0); g.lineTo(R * 0.64, R * 0.64); g.closePath(); g.fill(); g.restore(); } g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; poly(g, 4, R * 0.9, 0); g.stroke(); },
    crosshair(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.05; g.beginPath(); g.arc(0, 0, R * 0.85, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.45, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(R * 0.55, 0); g.lineTo(R * 1.02, 0); g.stroke(); g.restore(); } for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * Math.PI * 2); g.beginPath(); g.moveTo(R * 0.85, 0); g.lineTo(R * 0.93, 0); g.stroke(); g.restore(); } },
    gearPad(g, R, c) { g.fillStyle = 'rgba(176,122,48,.55)'; gear(g, R * 0.95, 12); g.fill(); g.strokeStyle = c; g.lineWidth = R * 0.06; gear(g, R * 0.95, 12); g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.35, 0, 7); g.stroke(); },
    element(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.07; g.beginPath(); g.arc(0, 0, R * 0.88, 0, 7); g.stroke(); g.lineWidth = R * 0.03; g.beginPath(); for (let k = 0; k <= 5; k++) { const a = (k * 2) % 5 / 5 * Math.PI * 2 - Math.PI / 2; k ? g.lineTo(Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.75) : g.moveTo(Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.75); } g.stroke(); C5.forEach((cc, i) => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; g.fillStyle = cc === '#2a2a4a' ? '#3ad0d0' : cc; g.beginPath(); g.arc(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, R * 0.09, 0, 7); g.fill(); }); },
    constel(g, R, c) { const pts = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + (i % 2) * 0.2; pts.push([Math.cos(a) * R * (0.7 + (i % 3) * 0.1), Math.sin(a) * R * (0.7 + (i % 3) * 0.1)]); } g.strokeStyle = 'rgba(191,224,255,.7)'; g.lineWidth = R * 0.025; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke(); pts.forEach((p, i) => { g.fillStyle = i % 3 ? c : '#ffffff'; g.save(); g.translate(p[0], p[1]); star5(g, R * (i % 3 ? 0.07 : 0.11)); g.fill(); g.restore(); }); },
    holy(g, R, c) { g.strokeStyle = c; g.lineWidth = R * 0.06; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 7); g.stroke(); g.lineWidth = R * 0.025; g.beginPath(); g.arc(0, 0, R * 0.72, 0, 7); g.stroke(); g.fillStyle = c; g.fillRect(-R * 0.06, -R * 0.55, R * 0.12, R * 1.1); g.fillRect(-R * 0.35, -R * 0.2, R * 0.7, R * 0.12); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * R * 0.81, Math.sin(a) * R * 0.81, R * 0.035, 0, 7); g.fill(); } },
    snow(g, R, c) { g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = R * (0.86 + 0.08 * Math.sin(a * 7)); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.fillStyle = 'rgba(190,232,255,.8)'; g.beginPath(); g.arc(-R * 0.3, -R * 0.2, R * 0.25, 0, 7); g.fill(); g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(R * 0.55, R * 0.3, R * 0.07, 0, 7); g.fill(); g.fillStyle = '#2a9a4a'; g.beginPath(); g.ellipse(R * 0.45, R * 0.36, R * 0.09, R * 0.04, 0.4, 0, 7); g.fill(); },
  };
  const PAD_SPIN = { banner: 0.15, hexPad: 0.25, reiFlame: 0.5, cursedSwirl: -0.6, fight: 0.3, crosshair: 0.2, gearPad: 0.4, element: 0.2, constel: 0.12, holy: 0.1, wisteria: 0.08, paperSq: 0.1, starSpot: 0.25, laurelPad: 0.06 };
  const padCache = {};
  function padImg(style, c, R) {
    const key = style + c + R; if (padCache[key]) return padCache[key];
    const cv = document.createElement('canvas'), z = Math.ceil(R * 2.5); cv.width = cv.height = z; const g = cv.getContext('2d'); g.translate(z / 2, z / 2); g.lineCap = 'round'; g.lineJoin = 'round';
    try { PAD[style](g, R, c); } catch (e) {}
    if (Object.keys(padCache).length > 160) for (const k in padCache) delete padCache[k];
    return (padCache[key] = cv);
  }
  let gen = 0;   // 판 번호 (늦게 나오는 연출이 다음 판에 끼어들지 않게)
  const padPos = {};   // 기물 id → 자리·나타난 때 (옮기면 새 자리에서 스며 나옴)
  function drawPads(rd, g, L, S0, t, cell) {
    const R = Math.round(cell * 0.5), seen = {}; if (!(R >= 2)) return;   // v4.41.1 판 크기가 아직 0일 때
    for (let i = 0; i < 90; i++) {
      const p = S0.board[i]; if (!p) continue; const xo = xtOf(L, p.s, p.t); if (!xo || !xo.X.pad) continue;
      const key = p.id != null ? p.id : p.s + p.t + i; seen[key] = 1;
      let rec = padPos[key]; if (!rec || rec.i !== i) rec = padPos[key] = { i, t0: rec ? t + 0.45 : t - 1 };
      const fade = clamp((t - rec.t0) / 0.35, 0, 1); if (fade <= 0) continue;
      const [x, y] = rd.toXY(i), img = padImg(xo.X.pad, xo.c, R), z = img.width, spin = PAD_SPIN[xo.X.pad] || 0, pulse = 1 + Math.sin(t * 2.2 + i) * 0.03;
      g.save(); g.translate(x, y + cell * 0.3); g.scale(pulse, 0.42 * pulse); g.rotate(t * spin + i); g.globalAlpha = 0.6 * fade; g.drawImage(img, -z / 2, -z / 2); g.restore();
    }
    for (const k in padPos) if (!seen[k]) delete padPos[k];
  }

  /* ---- ⑤ 대기 숨결 (가만히 있는 기물이 가끔 내뿜는 입자) ---- */
  const IDLE = {
    embers: (x, y, c, cell) => { for (let i = 0; i < 3; i++) P({ x: x + rnd(-10, 10), y: y + cell * 0.1, vy: -rnd(20, 50), vx: rnd(-10, 10), shape: 'glow', col: pk([c, '#ffd36a']), size: cell * 0.035, life: rnd(1, 1.6), wob: 4 }); },
    vent: (x, y, c, cell) => { [-1, 1].forEach(s => smoke(x + s * cell * 0.25, y, '#e8f4ff', cell, { vx: s * 40, vy: -10, size: cell * 0.07, life: 0.8, a: 0.45 })); P({ x, y: y - cell * 0.1, shape: 'glow', col: c, size: cell * 0.12, life: 0.4 }); },
    peach: (x, y, c, cell) => { for (let i = 0; i < 2; i++) P({ x: x + rnd(-14, 14), y: y - cell * 0.4, vy: rnd(15, 30), vx: rnd(-10, 10), shape: 'petal', col: pk(['#ffb0c8', '#ffd0e0']), size: cell * 0.05, rot: rnd(0, 7), vr: 2, life: 1.6, add: false, wob: 8, wf: 2 }); },
    reiatsu: (x, y, c, cell) => { for (let i = 0; i < 4; i++) P({ x: x + rnd(-14, 14), y: y + cell * 0.15, vy: -rnd(40, 80), shape: 'flame', col: '#4ab0ff', size: cell * 0.06, life: 0.6 }); },
    olympus: (x, y, c, cell) => { P({ x, y: y - cell * 0.1, shape: 'ring', col: '#fff6c0', size: cell * 0.2, grow: 1.4, life: 0.7 }); for (let i = 0; i < 3; i++) P({ x: x + rnd(-12, 12), y: y + rnd(-10, 10), vy: -20, shape: 'star', col: '#fff07a', size: cell * 0.035, vr: 3, life: 0.9, add: false }); },
    steam: (x, y, c, cell) => { for (let i = 0; i < 3; i++) smoke(x + rnd(-8, 8), y - cell * 0.2, '#ffffff', cell, { vy: -rnd(20, 40), size: cell * 0.06, grow: 2, life: 1.4, a: 0.35, wob: 5, wf: 2, fadeIn: 0.3 }); },
    wisteria: (x, y, c, cell) => { for (let i = 0; i < 2; i++) P({ x: x + rnd(-14, 14), y: y - cell * 0.4, vy: rnd(15, 25), shape: 'petal', col: pk(['#b08aff', '#d0b0ff']), size: cell * 0.045, rot: rnd(0, 7), vr: 2, life: 1.6, add: false, wob: 8, wf: 2 }); },
    cursed: (x, y, c, cell) => { for (let i = 0; i < 3; i++) smoke(x + rnd(-10, 10), y + cell * 0.1, pk(['#4a1a7a', '#2a0a3a']), cell, { vy: -rnd(10, 25), size: cell * 0.1, life: 1.2, a: 0.4 }); },
    chalk: (x, y, c, cell) => { P({ x, y: y + cell * 0.22, shape: 'ring', col: '#ffffff', size: cell * 0.15, grow: 1.5, life: 0.6, add: false, a: 0.6 }); },
    fightspark: (x, y, c, cell) => { for (let i = 0; i < 4; i++) P({ x: x + rnd(-10, 10), y: y + cell * 0.1, vy: -rnd(50, 90), vx: rnd(-20, 20), shape: 'spark', col: pk(['#ff7a2a', '#6a8aff']), size: cell * 0.035, life: 0.5 }); },
    stars: (x, y, c, cell) => { for (let i = 0; i < 3; i++) P({ x: x + rnd(-16, 16), y: y + rnd(-16, 10), shape: 'star', col: pk(['#ffd86a', '#ff8ac8', '#ffffff']), size: cell * 0.04, grow: 0.5, vr: 3, life: 0.8, add: false }); },
    hearts: (x, y, c, cell) => { P({ x: x + rnd(-8, 8), y: y - cell * 0.2, vy: -30, shape: 'heart', col: pk(['#ff8ac8', '#ff5a9a']), size: cell * 0.06, life: 1.2, add: false, wob: 5, wf: 3 }); },
    sprinkles: (x, y, c, cell) => { burst(x, y - cell * 0.2, 5, { p: { shape: 'sprinkle', size: cell * 0.035, ay: 300, add: false }, f: () => ({ col: pk(['#ff5a9a', '#5ad0ff', '#ffe14a', '#7adf6a']) }), v0: 40, v1: 90, an0: -Math.PI / 2, spread: 1, l0: 0.6, l1: 0.9 }); },
    paper: (x, y, c, cell) => { P({ x, y: y - cell * 0.3, vy: 25, vx: rnd(-15, 15), shape: Math.random() < 0.4 ? 'crane' : 'paper', col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a']), size: cell * 0.05, rot: rnd(0, 7), vr: 1.5, life: 1.4, add: false, wob: 8, wf: 2 }); },
    radio: (x, y, c, cell) => { for (let i = 0; i < 2; i++) P({ x, y: y - cell * 0.1, shape: 'ring', col: '#7adf6a', size: cell * 0.12, grow: 2.5, life: 0.7, a: 0.6, fadeIn: i * 0.3 }); },
    element: (x, y, c, cell) => { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; P({ x: x + Math.cos(a) * cell * 0.3, y: y + Math.sin(a) * cell * 0.15 + cell * 0.1, vx: -Math.cos(a) * 30, vy: -30, shape: 'glow', col: c, size: cell * 0.05, life: 0.8 }); } },
    twinkle: (x, y, c, cell) => { for (let i = 0; i < 2; i++) P({ x: x + rnd(-18, 18), y: y + rnd(-20, 5), shape: 'star', col: pk(['#ffffff', '#bfe0ff', '#ffe9a0']), size: cell * 0.045, grow: -0.5, vr: 2, life: 0.9, add: true }); },
    holy: (x, y, c, cell) => { P({ x, y: y - cell * 0.1, shape: 'glow', col: c, size: cell * 0.2, life: 0.8, fadeIn: 0.4, a: 0.6 }); if (Math.random() < 0.5) P({ x: x + rnd(-10, 10), y: y - cell * 0.4, vy: 15, shape: 'feather', col: '#ffffff', size: cell * 0.06, rot: rnd(0, 7), vr: 1, life: 1.4, add: false, wob: 6, wf: 2 }); },
    snow: (x, y, c, cell) => { for (let i = 0; i < 4; i++) P({ x: x + rnd(-18, 18), y: y - cell * 0.4, vy: rnd(15, 30), shape: 'dot', col: '#ffffff', size: cell * 0.022, life: 1.4, add: false, a: 0.85, wob: 6, wf: 2 }); },
  };
  let idleT = 0;
  function idleTick(rd, L, S0, dt, cell) {
    idleT += dt; if (idleT < (lite() ? 2.8 : 1.4)) return; idleT = 0;
    const cand = []; for (let i = 0; i < 90; i++) { const p = S0.board[i]; if (!p || i === S0.selected) continue; const xo = xtOf(L, p.s, p.t); if (xo && xo.X.idle && IDLE[xo.X.idle]) cand.push([i, xo]); }
    if (!cand.length) return; const [i, xo] = pk(cand), [x, y] = rd.toXY(i); try { IDLE[xo.X.idle](x, y, xo.c, cell); } catch (e) {}
  }

  /* ---- ② 출발 (떠난 자리) ---- */
  const DEP = {
    dust: (x, y, c, cell, an) => { for (let i = 0; i < 6; i++) smoke(x + rnd(-8, 8), y + cell * 0.25, '#b0a080', cell, { vx: -Math.cos(an) * rnd(30, 70) + rnd(-20, 20), vy: -rnd(5, 25), size: cell * 0.09, a: 0.45 }); },
    boost: (x, y, c, cell, an) => { S({ type: 'flash', x, y, col: c, dur: 0.35, r: 1 }); for (let i = 0; i < 10; i++) P({ x, y: y + cell * 0.1, vx: -Math.cos(an) * rnd(120, 240) + rnd(-30, 30), vy: -Math.sin(an) * rnd(120, 240) + rnd(-30, 30), shape: 'flame', col: '#4ad8ff', size: cell * 0.07, drag: 3, life: 0.4 }); P({ x, y: y + cell * 0.2, shape: 'ring', col: c, size: cell * 0.2, grow: 2, life: 0.45 }); },
    boostPink: (x, y, c, cell, an) => { DEP.boost(x, y, '#ff5ab0', cell, an); for (let i = 0; i < 5; i++) P({ x, y, vx: -Math.cos(an) * rnd(60, 140), vy: -Math.sin(an) * rnd(60, 140), shape: 'star', col: pk(['#ffd86a', '#ff8ac8']), size: cell * 0.05, vr: 6, life: 0.6, add: false }); },
    afterimage: (x, y, c, cell) => { for (let i = 0; i < 3; i++) P({ x: x + rnd(-4, 4), y: y - cell * 0.1, shape: 'glow', col: c, size: cell * (0.28 - i * 0.06), life: 0.5 + i * 0.1, a: 0.55 }); for (let i = 0; i < 6; i++) P({ x, y, vx: rnd(-90, 90), vy: rnd(-60, 30), shape: 'spark', col: '#ffffff', size: cell * 0.03, drag: 4, life: 0.35 }); },
    flashStep: (x, y, c, cell) => { P({ x, y: y + cell * 0.2, shape: 'ring', col: c, size: cell * 0.25, grow: 1.6, life: 0.35 }); for (let i = 0; i < 4; i++) P({ x: x + rnd(-10, 10), y: y + cell * 0.2, vy: -rnd(30, 60), shape: 'flame', col: '#4ab0ff', size: cell * 0.05, life: 0.4 }); },
    goldLeave: (x, y, c, cell) => { P({ x, y, shape: 'glow', col: '#fff07a', size: cell * 0.3, life: 0.5 }); for (let i = 0; i < 5; i++) P({ x: x + rnd(-10, 10), y, vx: rnd(-30, 30), vy: -rnd(10, 40), shape: 'leaf', col: pk(['#d0c060', '#ffe07a']), size: cell * 0.05, rot: rnd(0, 7), vr: 3, life: 1, add: false }); },
    steamPuff: (x, y, c, cell) => { for (let i = 0; i < 5; i++) smoke(x + rnd(-10, 10), y + cell * 0.1, '#f4f4ec', cell, { vy: -rnd(20, 50), vx: rnd(-25, 25), size: cell * 0.09, a: 0.5, life: 1.1 }); },
    cursedLeave: (x, y, c, cell) => { for (let i = 0; i < 6; i++) smoke(x + rnd(-10, 10), y, pk(['#4a1a7a', '#2a0a3a']), cell, { vy: -rnd(10, 30), size: cell * 0.12, a: 0.55 }); P({ x, y, shape: 'glow', col: '#ff3a5a', size: cell * 0.15, life: 0.3 }); },
    heartLeave: (x, y, c, cell) => { burst(x, y, 5, { p: { shape: 'heart', col: c, size: cell * 0.06, add: false, drag: 2 }, v0: 40, v1: 90, l0: 0.6, l1: 0.9 }); },
    sprinkleLeave: (x, y, c, cell) => { IDLE.sprinkles(x, y + cell * 0.2, c, cell); },
    paperLeave: (x, y, c, cell) => { burst(x, y, 6, { p: { shape: 'paper', size: cell * 0.04, ay: 120, add: false }, f: () => ({ col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a']) }), v0: 50, v1: 110, l0: 0.7, l1: 1 }); },
    elementLeave: (x, y, c, cell) => { P({ x, y: y + cell * 0.2, shape: 'ring', col: c, size: cell * 0.2, grow: 2, life: 0.5 }); IDLE.element(x, y, c, cell); },
    stardust: (x, y, c, cell) => { for (let i = 0; i < 6; i++) P({ x: x + rnd(-10, 10), y: y + rnd(-10, 10), shape: 'star', col: pk(['#ffffff', '#bfe0ff']), size: cell * 0.04, vr: 3, grow: -0.6, life: 0.8 }); },
    featherLeave: (x, y, c, cell) => { for (let i = 0; i < 3; i++) P({ x: x + rnd(-8, 8), y, vx: rnd(-30, 30), vy: -rnd(10, 30), ay: 20, shape: 'feather', col: c === '#b07aff' ? '#6a4a8a' : '#ffffff', size: cell * 0.07, rot: rnd(0, 7), vr: 2, life: 1.2, add: false, wob: 6 }); },
    snowKick: (x, y, c, cell, an) => { for (let i = 0; i < 10; i++) P({ x, y: y + cell * 0.2, vx: -Math.cos(an) * rnd(30, 90) + rnd(-30, 30), vy: -rnd(40, 110), ay: 260, shape: 'dot', col: '#ffffff', size: cell * 0.025, life: 0.8, add: false }); },
  };

  /* ---- ② 도착 (내려앉은 자리, 잡지 않은 수) ---- */
  const LAND = {
    warStep: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.8, col: c, dur: 0.45, sq: 0.45 }); IDLE.embers(x, y, c, cell); DEP.dust(x, y, c, cell, rnd(0, 7)); },
    hoof: (x, y, c, cell) => { for (let i = 0; i < 2; i++) S({ type: 'ring', x, y: y + cell * 0.22, r0: cell * 0.15, r1: cell * 0.7, col: '#e0c090', dur: 0.4, sq: 0.4, t0: now() + i * 0.12 }); for (let i = 0; i < 8; i++) smoke(x + rnd(-14, 14), y + cell * 0.25, '#b0a080', cell, { vx: rnd(-50, 50), vy: -rnd(5, 20), size: cell * 0.08, a: 0.4 }); },
    woodTap: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.15, r0: cell * 0.2, r1: cell * 0.6, col: '#ffe0b0', dur: 0.35, sq: 0.5 }); burst(x, y + cell * 0.2, 5, { p: { shape: 'chip', col: '#c8955a', size: cell * 0.03, ay: 500, add: false }, v0: 60, v1: 120, an0: -Math.PI / 2, spread: 1.2, l0: 0.4, l1: 0.6 }); },
    thrusterLand: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.9, col: c, dur: 0.5, sq: 0.4 }); S({ type: 'flash', x, y: y + cell * 0.15, col: c, dur: 0.4, r: 0.9 }); [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) smoke(x + s * cell * 0.2, y + cell * 0.25, '#e8f4ff', cell, { vx: s * rnd(60, 120), vy: -rnd(0, 15), size: cell * 0.08, a: 0.5, life: 0.7 }); }); },
    inkDrop: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.18, r0: cell * 0.1, r1: cell * 0.75, col: 'rgba(10,30,26,.9)', dur: 0.7, sq: 0.45, w: cell * 0.06 }); for (let i = 0; i < 6; i++) { const a = rnd(0, 7); P({ x: x + Math.cos(a) * cell * 0.35, y: y + cell * 0.18 + Math.sin(a) * cell * 0.15, shape: 'smoke', col: '#0a1a18', size: cell * 0.05, grow: 0.6, life: 0.9, add: false, a: 0.6 }); } },
    soulStep: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.3, r1: cell * 0.9, col: c, dur: 0.4, sq: 0.4 }); IDLE.reiatsu(x, y, c, cell); },
    goldStep: (x, y, c, cell) => { S({ type: 'flash', x, y, col: '#fff6c0', dur: 0.45, r: 0.9 }); IDLE.olympus(x, y, c, cell); },
    wingLand: (x, y, c, cell) => { for (let i = 0; i < 6; i++) P({ x: x + rnd(-12, 12), y: y - cell * 0.2, vx: rnd(-60, 60), vy: rnd(-20, 10), ay: 30, shape: 'feather', col: '#ffffff', size: cell * 0.07, rot: rnd(0, 7), vr: 2, life: 1.1, add: false, wob: 6 }); LAND.goldStep(x, y, c, cell); },
    plateClink: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.3, r1: cell * 0.7, col: '#ffffff', dur: 0.35, sq: 0.45 }); IDLE.steam(x, y, c, cell); if (Math.random() < 0.5) P({ x, y: y - cell * 0.35, vy: -50, ay: 120, shape: 'emoji', txt: pk(['🥢', '🍚', '🧂', '✨']), size: cell * 0.08, life: 0.8, add: false }); },
    waterStep: (x, y, c, cell) => { for (let i = 0; i < 2; i++) S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.15, r1: cell * 0.8, col: '#5ab8ff', dur: 0.6, sq: 0.4, t0: now() + i * 0.15 }); burst(x, y + cell * 0.15, 8, { p: { shape: 'drop', col: '#8ad0ff', size: cell * 0.035, ay: 400, add: false }, v0: 60, v1: 130, an0: -Math.PI / 2, spread: 1, l0: 0.5, l1: 0.8 }); },
    fireStep: (x, y, c, cell) => { for (let i = 0; i < 8; i++) P({ x: x + rnd(-16, 16), y: y + cell * 0.2, vy: -rnd(40, 90), shape: 'flame', col: '#ff5a1a', size: cell * 0.07, life: 0.6 }); S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.8, col: '#ff8a3a', dur: 0.45, sq: 0.4 }); },
    thunderStep: (x, y, c, cell) => { S({ type: 'bolt', x, y, y0: y - cell * 1.2, col: '#ffe14a', seed: Math.floor(rnd(1, 999)), dur: 0.3, w: 0.05 }); S({ type: 'flash', x, y, col: '#ffe14a', dur: 0.3, r: 0.8 }); },
    cursedStep: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.9, r1: cell * 0.2, col: c, dur: 0.5, sq: 0.4 }); IDLE.cursed(x, y, c, cell); },
    chalkRing: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.22, r0: cell * 0.2, r1: cell * 0.7, col: '#ffffff', dur: 0.5, sq: 0.4 }); for (let i = 0; i < 6; i++) P({ x: x + rnd(-14, 14), y: y + cell * 0.25, vx: rnd(-40, 40), vy: -rnd(10, 40), ay: 150, shape: 'dot', col: '#ffffff', size: cell * 0.02, life: 0.6, add: false }); },
    slide: (x, y, c, cell, an) => { for (let i = 0; i < 12; i++) smoke(x - Math.cos(an) * cell * rnd(0, 0.5), y + cell * 0.25, '#c09060', cell, { vx: -Math.cos(an) * rnd(40, 100) + rnd(-20, 20), vy: -rnd(10, 40), size: cell * 0.08, a: 0.5, life: 0.8 }); },
    fightStomp: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.9, col: c, dur: 0.4, sq: 0.4 }); S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.7, col: '#6a8aff', dur: 0.4, sq: 0.4, t0: now() + 0.08 }); IDLE.fightspark(x, y, c, cell); },
    heroLand: (x, y, c, cell) => { S({ type: 'cracks', x, y: y + cell * 0.2, dur: 0.6, seed: Math.floor(rnd(1, 99)), col: 'rgba(255,255,255,.7)' }); S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell, col: c, dur: 0.45, sq: 0.4 }); IDLE.stars(x, y, c, cell); },
    boing: (x, y, c, cell) => { for (let i = 0; i < 3; i++) S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.25, r1: cell * (0.5 + i * 0.15), col: c, dur: 0.3, sq: 0.4, t0: now() + i * 0.1 }); burst(x, y, 4, { p: { shape: 'heart', col: c, size: cell * 0.05, add: false, ay: -20, drag: 2 }, v0: 50, v1: 90, an0: -Math.PI / 2, spread: 1, l0: 0.7, l1: 1 }); },
    jellyBounce: (x, y, c, cell) => { for (let i = 0; i < 3; i++) S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.6, r1: cell * (0.35 + (i % 2) * 0.3), col: pk(['#ff9ac8', '#ffe14a', '#8ae8ff']), dur: 0.35, sq: 0.45, t0: now() + i * 0.1 }); IDLE.sprinkles(x, y, c, cell); },
    paperFold: (x, y, c, cell) => { burst(x, y + cell * 0.1, 6, { p: { shape: 'paper', size: cell * 0.045, ay: 60, add: false }, f: () => ({ col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a']) }), v0: 50, v1: 120, l0: 0.8, l1: 1.1 }); S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.7, col: '#ffffff', dur: 0.35, sq: 0.4 }); },
    milDust: (x, y, c, cell) => { LAND.hoof(x, y, c, cell); },
    stomp: (x, y, c, cell) => { S({ type: 'cracks', x, y: y + cell * 0.2, dur: 0.8, seed: Math.floor(rnd(1, 99)), col: 'rgba(60,40,20,.7)' }); for (let i = 0; i < 2; i++) S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.3, r1: cell * 1.1, col: '#c0b090', dur: 0.5, sq: 0.4, t0: now() + i * 0.1 }); burst(x, y + cell * 0.2, 10, { p: { shape: 'chip', col: '#6a5a40', size: cell * 0.035, ay: 700, add: false }, v0: 80, v1: 170, an0: -Math.PI / 2, spread: 1.2, l0: 0.5, l1: 0.8 }); },
    steamHiss: (x, y, c, cell) => { [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) smoke(x + s * cell * 0.2, y + cell * 0.2, '#f4f4ec', cell, { vx: s * rnd(50, 110), vy: -rnd(10, 40), size: cell * 0.08, a: 0.5 }); }); burst(x, y, 4, { p: { shape: 'spark', col: '#ffb040', size: cell * 0.03, ay: 300 }, v0: 60, v1: 130, an0: -Math.PI / 2, spread: 1, l0: 0.3, l1: 0.5 }); },
    elementLand: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.9, col: c, dur: 0.5, sq: 0.4 }); S({ type: 'flash', x, y, col: c, dur: 0.4, r: 0.9 }); IDLE.element(x, y, c, cell); },
    starTwinkle: (x, y, c, cell) => { S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.7, col: c, dur: 0.5, sq: 0.4 }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; P({ x: x + Math.cos(a) * cell * 0.4, y: y + Math.sin(a) * cell * 0.2 + cell * 0.1, shape: 'star', col: pk(['#ffffff', '#bfe0ff', '#ffe9a0']), size: cell * 0.05, grow: -0.6, vr: 3, life: 0.7 }); } },
    holyStep: (x, y, c, cell) => { S({ type: 'beam', x, y, col: c === '#b07aff' ? '#9a5aff' : '#fff6d0', dur: 0.5, w: 0.35 }); S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.8, col: c, dur: 0.45, sq: 0.4 }); },
    snowPuff: (x, y, c, cell) => { for (let i = 0; i < 6; i++) smoke(x + rnd(-14, 14), y + cell * 0.25, '#ffffff', cell, { vx: rnd(-50, 50), vy: -rnd(5, 25), size: cell * 0.08, a: 0.7 }); IDLE.snow(x, y + cell * 0.3, c, cell); },
  };

  /* ---- ③ 쓰러짐 (잡힌 쪽 스킨) ---- */
  const DIE = {
    fallenWarrior: (x, y, c, cell) => { burst(x, y, 8, { p: { shape: 'chip', col: '#8a7a6a', size: cell * 0.05, ay: 600, add: false, vr: 8 }, v0: 100, v1: 220, an0: -Math.PI / 2, spread: 1, l0: 0.7, l1: 1 }); for (let i = 0; i < 6; i++) smoke(x + rnd(-14, 14), y + cell * 0.2, '#a09080', cell, { vy: -rnd(10, 30), size: cell * 0.12, a: 0.45, life: 1.2 }); IDLE.embers(x, y, '#ff8a3a', cell); },
    woodSplit: (x, y, c, cell) => { burst(x, y, 10, { p: { shape: 'chip', col: '#c8955a', size: cell * 0.05, ay: 700, add: false, vr: 8 }, v0: 120, v1: 240, an0: -Math.PI / 2, spread: 1.2, l0: 0.6, l1: 0.9 }); },
    scrap: (x, y, c, cell) => { burst(x, y, 12, { p: { shape: 'chip', size: cell * 0.045, ay: 700, add: false, vr: 10 }, f: () => ({ col: pk(['#b0b8c0', '#e0e8f0', '#5a6a7a']) }), v0: 120, v1: 260, an0: -Math.PI / 2, spread: 1.2, l0: 0.7, l1: 1.1 }); for (let i = 0; i < 6; i++) smoke(x + rnd(-10, 10), y, '#3a3a40', cell, { vy: -rnd(20, 50), size: cell * 0.1, grow: 2, a: 0.5, life: 1.4 }); burst(x, y, 6, { p: { shape: 'spark', col: '#4ad8ff', size: cell * 0.04, drag: 4 }, v0: 150, v1: 280, l0: 0.3, l1: 0.5 }); },
    inkFade: (x, y, c, cell) => { for (let i = 0; i < 12; i++) smoke(x + rnd(-14, 14), y + rnd(-16, 10), '#0a1a18', cell, { vy: -rnd(10, 40), vx: rnd(-20, 20), size: cell * 0.1, grow: 1.6, a: 0.5, life: rnd(1.2, 1.8), fadeIn: 0.2 }); S({ type: 'ring', x, y: y + cell * 0.2, r0: cell * 0.2, r1: cell * 0.9, col: 'rgba(10,30,26,.8)', dur: 1, sq: 0.45 }); },
    reishi: (x, y, c, cell) => { for (let i = 0; i < 18; i++) P({ x: x + rnd(-14, 14), y: y + rnd(-16, 14), vy: -rnd(30, 70), vx: rnd(-15, 15), shape: 'square', col: pk(['#bfe8ff', '#7fd0ff', '#ffffff']), size: cell * 0.022, life: rnd(1, 1.6), add: true, wob: 6, wf: 2, fadeIn: 0.15 }); },
    goldAscend: (x, y, c, cell) => { S({ type: 'beam', x, y, col: '#fff6c0', dur: 0.9, w: 0.4 }); for (let i = 0; i < 14; i++) P({ x: x + rnd(-12, 12), y: y + rnd(-10, 14), vy: -rnd(40, 90), shape: 'glow', col: pk(['#fff07a', '#ffffff']), size: cell * 0.035, life: rnd(1, 1.5) }); },
    emptyBowl: (x, y, c, cell) => { P({ x, y: y - cell * 0.2, vy: -60, ay: 160, shape: 'emoji', txt: pk(['🍽️', '🥣', '🍜']), size: cell * 0.13, vr: 2, life: 1.1, add: false }); IDLE.steam(x, y, c, cell); for (let i = 0; i < 3; i++) P({ x: x + rnd(-14, 14), y: y - cell * 0.3, vy: -40, shape: 'text', txt: '…', col: '#ffffff', size: cell * 0.06, life: 0.9, add: false, fadeIn: 0.2 + i * 0.1 }); },
    ash: (x, y, c, cell) => { for (let i = 0; i < 20; i++) P({ x: x + rnd(-14, 14), y: y + rnd(-18, 12), vx: rnd(10, 50), vy: -rnd(10, 40), shape: 'square', col: pk(['#3a2a2a', '#6a4a3a', '#ff7a3a']), size: cell * 0.02, rot: rnd(0, 7), vr: 4, life: rnd(1.2, 1.8), add: false, wob: 5 }); },
    talismanBurn: (x, y, c, cell) => { for (let i = 0; i < 3; i++) P({ x: x + rnd(-12, 12), y: y - cell * 0.2, vy: -rnd(20, 50), vx: rnd(-20, 20), shape: 'paper', col: '#f0e0a0', size: cell * 0.06, rot: rnd(-0.5, 0.5), vr: 2, life: 1, add: false }); for (let i = 0; i < 8; i++) P({ x: x + rnd(-12, 12), y: y + rnd(-10, 10), vy: -rnd(30, 70), shape: 'flame', col: '#a35aff', size: cell * 0.06, life: 0.7 }); },
    redCardOut: (x, y, c, cell) => { P({ x: x + cell * 0.3, y: y - cell * 0.35, vy: -30, shape: 'square', col: '#e02a2a', size: cell * 0.09, rot: 0.2, life: 1.1, add: false }); P({ x: x - cell * 0.2, y: y - cell * 0.3, vy: -30, shape: 'emoji', txt: '📣', size: cell * 0.08, life: 1, add: false }); DEP.dust(x, y, c, cell, 0); },
    ko: (x, y, c, cell) => { S({ type: 'flash', x, y, col: '#ff7a2a', dur: 0.4, r: 1.2 }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; P({ x: x + Math.cos(a) * cell * 0.3, y: y - cell * 0.35 + Math.sin(a) * cell * 0.1, vx: -Math.sin(a) * 40, vy: Math.cos(a) * 15, shape: 'star', col: '#ffe14a', size: cell * 0.05, vr: 4, life: 1.1, add: false }); } },
    out: (x, y, c, cell) => { P({ x, y: y - cell * 0.1, vx: rnd(-60, 60), vy: -cell * 4, ay: cell * 9, shape: 'baseball', size: cell * 0.07, vr: 10, life: 0.9, add: false }); LAND.slide(x, y, c, cell, rnd(0, 7)); },
    starKO: (x, y, c, cell) => { burst(x, y, 14, { p: { shape: 'star', size: cell * 0.06, add: false, vr: 5, drag: 2 }, f: () => ({ col: pk(['#ff5ab0', '#ffd86a', '#5ad0ff']) }), v0: 80, v1: 200, l0: 0.8, l1: 1.2 }); P({ x, y, vx: 120, vy: -200, shape: 'glow', col: '#ffffff', size: cell * 0.1, life: 0.6 }); },
    stuffing: (x, y, c, cell) => { for (let i = 0; i < 10; i++) smoke(x + rnd(-10, 10), y + rnd(-10, 10), '#ffffff', cell, { vx: rnd(-70, 70), vy: rnd(-80, 0), ay: 80, size: cell * 0.07, grow: 0.8, a: 0.85, life: 1.1 }); burst(x, y, 3, { p: { shape: 'dot', col: '#5a3a2a', size: cell * 0.03, ay: 500, add: false }, v0: 80, v1: 150, an0: -Math.PI / 2, spread: 1, l0: 0.8, l1: 1 }); },
    melt: (x, y, c, cell) => { for (let i = 0; i < 10; i++) P({ x: x + rnd(-16, 16), y: y + rnd(-6, 10), vy: rnd(10, 40), ay: 60, shape: 'drop', col: pk(['#ff9ac8', '#fff0d8', '#c08a5a']), size: cell * 0.04, life: 1.2, add: false }); S({ type: 'ring', x, y: y + cell * 0.25, r0: cell * 0.2, r1: cell * 0.6, col: '#ffd0e0', dur: 1, sq: 0.35 }); },
    unfold: (x, y, c, cell) => { for (let i = 0; i < 8; i++) P({ x, y, vx: rnd(-90, 90), vy: rnd(-90, 20), ay: 60, drag: 1.5, shape: 'paper', col: pk(['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a', '#ffffff']), size: cell * 0.07, rot: rnd(0, 7), vr: rnd(-4, 4), life: 1.3, add: false, wob: 6 }); },
    wreck: (x, y, c, cell) => { for (let i = 0; i < 8; i++) smoke(x + rnd(-8, 8), y - i * cell * 0.08, '#2a2a28', cell, { vy: -rnd(30, 60), size: cell * 0.1, grow: 2.2, a: 0.5, life: 1.6, fadeIn: i * 0.05 }); burst(x, y, 6, { p: { shape: 'flame', col: '#ff8a2a', size: cell * 0.05, vy: -30 }, v0: 20, v1: 60, l0: 0.5, l1: 0.8 }); },
    boilerBurst: (x, y, c, cell) => { LAND.steamHiss(x, y, c, cell); burst(x, y, 6, { p: { shape: 'gear', col: pk(['#d0a050', '#b07a30']), size: cell * 0.06, ay: 600, add: false, vr: 8 }, v0: 120, v1: 240, an0: -Math.PI / 2, spread: 1.1, l0: 0.8, l1: 1.1 }); },
    spiritReturn: (x, y, c, cell) => { S({ type: 'beam', x, y, col: c, dur: 1, w: 0.3 }); for (let i = 0; i < 10; i++) P({ x: x + rnd(-10, 10), y: y + rnd(-10, 10), vy: -rnd(50, 110), shape: 'glow', col: c, size: cell * 0.05, life: rnd(0.8, 1.3) }); },
    featherAscend: (x, y, c, cell) => { for (let i = 0; i < 10; i++) P({ x: x + rnd(-14, 14), y: y + rnd(-10, 10), vx: rnd(-30, 30), vy: -rnd(20, 60), shape: 'feather', col: c === '#b07aff' ? '#4a2a6a' : '#ffffff', size: cell * 0.07, rot: rnd(0, 7), vr: 2, life: rnd(1.2, 1.7), add: false, wob: 8 }); S({ type: 'beam', x, y, col: c === '#b07aff' ? '#7a3aff' : '#fff6d0', dur: 0.8, w: 0.3 }); },
    giftPoof: (x, y, c, cell) => { for (let i = 0; i < 8; i++) smoke(x + rnd(-10, 10), y + rnd(-10, 10), '#ffffff', cell, { vx: rnd(-60, 60), vy: rnd(-60, 10), size: cell * 0.08, a: 0.8 }); P({ x, y: y - cell * 0.2, vy: -50, ay: 100, shape: 'emoji', txt: pk(['🎀', '🎁', '🔔', '🧦']), size: cell * 0.1, vr: 2, life: 1.1, add: false }); },
  };

  /* ---- ④ 장군 막기 (장군 받은 쪽 궁 둘레 방어막, 선·기물 아래) ---- */
  SHP.dome = function (g, s, e, cell) {
    const u = e / s.dur, grow = easeOut(clamp(e / 0.3, 0, 1)), a = (u > 0.7 ? (1 - u) / 0.3 : 1) * (s.a || 0.75), R = cell * 0.95 * (s.R || 1) * grow, hit = e > 0.45 && e < 0.62;
    g.save(); g.translate(s.x, s.y); g.globalAlpha = a; g.globalCompositeOperation = s.add === false ? 'source-over' : 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    const c = s.col, lw = Math.max(1.5, cell * 0.045);
    if (hit) { g.globalAlpha = a; g.drawImage(MJ.glowSprite(c), -R * 1.2, -R * 1.2, R * 2.4, R * 2.4); }
    g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw;
    switch (s.pat) {
      case 'hex': { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); const h = cell * 0.2; g.lineWidth = 1; for (let q = -5; q <= 5; q++) for (let r = -5; r <= 5; r++) { const x = (q + r * 0.5) * h * 1.73, y = r * h * 1.5; g.globalAlpha = a * (0.25 + 0.35 * Math.sin(e * 8 - Math.hypot(x, y) / cell * 4)); g.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2 + Math.PI / 6; g.lineTo(x + Math.cos(an) * h, y + Math.sin(an) * h); } g.closePath(); g.stroke(); } g.restore(); break; }
      case 'shell': { g.lineWidth = lw * 1.4; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.lineWidth = lw; poly(g, 6, R * 0.42, 0); g.stroke(); for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(an) * R * 0.42, Math.sin(an) * R * 0.42); g.lineTo(Math.cos(an) * R, Math.sin(an) * R); g.stroke(); } break; }
      case 'ring': { for (let k = 0; k < 3; k++) { g.globalAlpha = a * (1 - k * 0.25); g.beginPath(); g.arc(0, 0, R * (1 - k * 0.15) * (1 + Math.sin(e * 6 + k) * 0.02), 0, 7); g.stroke(); } break; }
      case 'bell': { const H = R * 1.05; g.lineWidth = lw * 1.3; g.beginPath(); g.moveTo(-R * 0.95, H * 0.55); g.quadraticCurveTo(-R * 0.75, H * 0.35, -R * 0.62, -H * 0.25); g.quadraticCurveTo(-R * 0.5, -H * 0.85, 0, -H * 0.88); g.quadraticCurveTo(R * 0.5, -H * 0.85, R * 0.62, -H * 0.25); g.quadraticCurveTo(R * 0.75, H * 0.35, R * 0.95, H * 0.55); g.closePath(); g.stroke(); g.globalAlpha = a * 0.18; g.fill(); g.globalAlpha = a; g.beginPath(); g.arc(0, -H * 0.95, R * 0.1, 0, 7); g.stroke(); for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(-R * 0.72, H * (0.1 + k * 0.2)); g.lineTo(R * 0.72, H * (0.1 + k * 0.2)); g.stroke(); } break; }
      case 'shield': { const W = R * 0.95; g.lineWidth = lw * 1.4; g.beginPath(); g.moveTo(0, -R); g.lineTo(W, -R * 0.7); g.quadraticCurveTo(W, R * 0.5, 0, R * 1.05); g.quadraticCurveTo(-W, R * 0.5, -W, -R * 0.7); g.closePath(); g.stroke(); g.globalAlpha = a * 0.15; g.fill(); g.globalAlpha = a; if (s.emb === 'cross') { g.fillRect(-R * 0.07, -R * 0.6, R * 0.14, R * 1.2); g.fillRect(-R * 0.4, -R * 0.25, R * 0.8, R * 0.14); } else if (s.emb === 'gorgon') { g.beginPath(); g.arc(0, 0, R * 0.3, 0, 7); g.stroke(); for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(an) * R * 0.3, Math.sin(an) * R * 0.3); g.quadraticCurveTo(Math.cos(an + 0.4) * R * 0.5, Math.sin(an + 0.4) * R * 0.5, Math.cos(an) * R * 0.6, Math.sin(an) * R * 0.6); g.stroke(); } } else { g.beginPath(); g.moveTo(0, -R * 0.7); g.lineTo(0, R * 0.7); g.stroke(); } break; }
      case 'wall': { for (let k = -2; k <= 2; k++) { const an = -Math.PI / 2 + k * 0.5, x = Math.cos(an) * R, y = Math.sin(an) * R * 0.75; g.save(); g.translate(x, y); g.rotate(an + Math.PI / 2); g.globalAlpha = a * 0.3; g.fillRect(-R * 0.22, -R * 0.3, R * 0.44, R * 0.6); g.globalAlpha = a; g.strokeRect(-R * 0.22, -R * 0.3, R * 0.44, R * 0.6); g.restore(); } break; }
      case 'stars': { g.beginPath(); g.arc(0, 0, R, 0, 7); g.globalAlpha = a * 0.5; g.stroke(); g.globalAlpha = a; for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2 + e * 1.5; g.save(); g.translate(Math.cos(an) * R, Math.sin(an) * R); star5(g, cell * 0.07); g.fill(); g.restore(); } break; }
      case 'hearts': { for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2 + e * 1.2; g.save(); g.translate(Math.cos(an) * R, Math.sin(an) * R); heart(g, cell * 0.09 * (1 + Math.sin(e * 6 + k) * 0.15)); g.fill(); g.restore(); } break; }
      case 'globe': { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.globalAlpha = a * 0.12; g.fill(); g.globalAlpha = a; g.fillStyle = '#ffffff'; for (let k = 0; k < 16; k++) { const sx = Math.sin(k * 12.9) * R * 0.8, sy = ((k * 37 + e * 60) % (R * 1.6)) - R * 0.8; if (Math.hypot(sx, sy) < R * 0.9) { g.beginPath(); g.arc(sx, sy, cell * 0.022, 0, 7); g.fill(); } } g.fillStyle = '#c0392b'; g.fillRect(-R * 0.6, R * 0.85, R * 1.2, R * 0.2); break; }
      case 'bags': { g.globalCompositeOperation = 'source-over'; for (let row = 0; row < 2; row++) for (let k = -2; k <= 2; k++) { if (row && Math.abs(k) > 1) continue; const an = -Math.PI / 2 + k * 0.42, x = Math.cos(an) * R + (row ? 0 : 0), y = Math.sin(an) * R * 0.8 - row * cell * 0.14; g.fillStyle = '#b8a878'; g.strokeStyle = '#6a5a3a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, cell * 0.17, cell * 0.08, 0, 0, 7); g.fill(); g.stroke(); } break; }
      case 'plates': { for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2 + e * 0.6; g.save(); g.rotate(an); g.globalAlpha = a * 0.3; g.fillRect(R * 0.8, -R * 0.2, R * 0.2, R * 0.4); g.globalAlpha = a; g.strokeRect(R * 0.8, -R * 0.2, R * 0.2, R * 0.4); g.beginPath(); g.arc(R * 0.9, -R * 0.12, 1.5, 0, 7); g.arc(R * 0.9, R * 0.12, 1.5, 0, 7); g.fill(); g.restore(); } break; }
      case 'cloche': { g.lineWidth = lw * 1.3; g.beginPath(); g.ellipse(0, R * 0.55, R, R * 0.18, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-R * 0.9, R * 0.5); g.quadraticCurveTo(-R * 0.9, -R * 0.75, 0, -R * 0.78); g.quadraticCurveTo(R * 0.9, -R * 0.75, R * 0.9, R * 0.5); g.stroke(); g.globalAlpha = a * 0.15; g.fill(); g.globalAlpha = a; g.beginPath(); g.arc(0, -R * 0.88, R * 0.1, 0, 7); g.fill(); break; }
      case 'fan': { const C = ['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a']; g.globalCompositeOperation = 'source-over'; for (let k = 0; k < 9; k++) { const an = -Math.PI + 0.15 + k / 8 * (Math.PI - 0.3) * grow; g.fillStyle = C[k % 4]; g.globalAlpha = a * 0.65; g.beginPath(); g.moveTo(0, R * 0.25); g.lineTo(Math.cos(an) * R * 1.05, Math.sin(an) * R * 0.9 + R * 0.25); g.lineTo(Math.cos(an + 0.33) * R * 1.05, Math.sin(an + 0.33) * R * 0.9 + R * 0.25); g.closePath(); g.fill(); } break; }
      case 'swirl': { for (let k = 0; k < 4; k++) { g.save(); g.rotate(e * 2 + k * Math.PI / 2); g.beginPath(); g.arc(0, 0, R * (0.7 + k * 0.08), 0, 1.6); g.stroke(); g.restore(); } g.globalAlpha = a * 0.35; g.setLineDash([cell * 0.1, cell * 0.08]); g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.setLineDash([]); break; }
      case 'square': { g.save(); g.rotate(e * 0.5); g.lineWidth = lw * 1.2; g.strokeRect(-R * 0.85, -R * 0.85, R * 1.7, R * 1.7); g.restore(); g.beginPath(); g.arc(0, 0, R * 0.95, 0, 7); g.globalAlpha = a * 0.4; g.stroke(); break; }
      case 'jelly': { const w = 1 + Math.sin(e * 14) * 0.06 * (1 - u); g.scale(w, 2 - w); g.beginPath(); g.arc(0, 0, R, 0, 7); g.globalAlpha = a * 0.22; g.fill(); g.globalAlpha = a; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-R * 0.4, -R * 0.45, R * 0.18, R * 0.08, -0.6, 0, 7); g.fill(); break; }
      case 'water': { for (let k = 0; k < 3; k++) { g.save(); g.rotate(e * (1.5 + k * 0.5) * (k % 2 ? -1 : 1)); g.beginPath(); for (let i = 0; i <= 48; i++) { const an = i / 48 * Math.PI * 2, r = R * (0.85 + k * 0.08) * (1 + Math.sin(an * 6 + e * 5) * 0.04); i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.stroke(); g.restore(); } break; }
      default: { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); }
    }
    g.restore();
  };
  // 방어막 종류: pat 모양 · col 색 · fx 곁들임 · word 대사(가운데 강 아래쪽, 작게)
  const GUARD = {
    dragonWing:   { pat: 'shell', col: '#ffb43a', fx: 'embers', word: '용의 날개!' },
    cardWall:     { pat: 'square', col: '#ffd86a', fx: 'cardFan', word: '카드 장벽!' },
    plain:        { pat: 'ring', col: '#ffe0b0' },
    shieldWall:   { pat: 'wall', col: '#ffb040', fx: 'embers', word: '방패진!' },
    hex:          { pat: 'hex', col: '#4ad8ff', fx: 'sparkBlue', word: 'I 필드 전개!' },
    bell:         { pat: 'bell', col: '#ffd86a', fx: 'goldDust', word: '금종조!' },
    kido:         { pat: 'square', col: '#7fd0ff', fx: 'reiatsu', word: '박도 81 단공!' },
    aegis:        { pat: 'shield', emb: 'gorgon', col: '#fff07a', fx: 'goldDust', word: '이지스의 방패!' },
    cloche:       { pat: 'cloche', col: '#e8e8f0', fx: 'steam', word: '뚜껑 닫아!' },
    waterDome:    { pat: 'water', col: '#5ab8ff', fx: 'drops', word: '물의 호흡 제11형, 잔잔한 물결!' },
    simpleDomain: { pat: 'swirl', col: '#a35aff', fx: 'cursed', word: '간이 영역!' },
    keeper:       { pat: 'ring', col: '#ffffff', fx: 'gloves', word: '슈퍼 세이브!' },
    guardFlash:   { pat: 'hex', col: '#6a8aff', fx: 'guardText', word: '가드!' },
    mitt:         { pat: 'ring', col: '#e03a3a', fx: 'mitt', word: '세이프!' },
    forceField:   { pat: 'stars', col: '#ff5ab0', fx: 'stars', word: '배리어!' },
    pillow:       { pat: 'hearts', col: '#ff8ac8', fx: 'hearts', word: '폭신 방어~' },
    jelly:        { pat: 'jelly', col: '#ff9ac8', fx: 'sprinkles', word: '말랑 젤리 방패!', add: false },
    fan:          { pat: 'fan', col: '#ffd24a', fx: 'paper', word: '종이 병풍!', add: false },
    sandbag:      { pat: 'bags', col: '#b8a878', fx: 'smokeScreen', word: '연막탄 투척!', add: false },
    ironPlates:   { pat: 'plates', col: '#d0a050', fx: 'steam', word: '철판 장갑!' },
    turtleShell:  { pat: 'shell', col: '#3ad0d0', fx: 'drops', word: '현무 갑주!' },
    starDome:     { pat: 'stars', col: '#bfe0ff', fx: 'twinkle', word: '별자리 결계!' },
    holyShield:   { pat: 'shield', emb: 'cross', col: '#ffe08a', fx: 'feathers', word: '성스러운 방패!' },
    snowGlobe:    { pat: 'globe', col: '#bfe8ff', fx: 'snow', word: '스노글로브!' },
  };
  const GFX = {
    embers: (x, y, c, cell) => { for (let i = 0; i < 3; i++) setTimeout(() => IDLE.embers(x, y, c, cell), i * 150); },
    sparkBlue: (x, y, c, cell) => setTimeout(() => burst(x, y, 14, { p: { shape: 'spark', col: '#bff4ff', size: cell * 0.04, drag: 4 }, v0: 120, v1: 260, l0: 0.3, l1: 0.5 }), 450),
    goldDust: (x, y, c, cell) => { for (let i = 0; i < 14; i++) P({ x: x + rnd(-1, 1) * cell, y: y + rnd(-0.8, 0.8) * cell, vy: -rnd(10, 30), shape: 'glow', col: c, size: cell * 0.035, life: rnd(1, 1.5), fadeIn: 0.3 }); },
    reiatsu: (x, y, c, cell) => { for (let i = 0; i < 3; i++) setTimeout(() => IDLE.reiatsu(x, y, c, cell), i * 160); },
    steam: (x, y, c, cell) => { for (let i = 0; i < 3; i++) setTimeout(() => IDLE.steam(x, y, c, cell), i * 180); },
    drops: (x, y, c, cell) => setTimeout(() => burst(x, y, 14, { p: { shape: 'drop', col: '#8ad0ff', size: cell * 0.035, ay: 300, add: false }, v0: 80, v1: 160, l0: 0.6, l1: 0.9 }), 450),
    cursed: (x, y, c, cell) => { for (let i = 0; i < 3; i++) setTimeout(() => IDLE.cursed(x, y, c, cell), i * 160); },
    gloves: (x, y, c, cell) => { [-1, 1].forEach(s => P({ x: x + s * cell * 0.7, y: y - cell * 0.2, vx: -s * 40, shape: 'emoji', txt: '🧤', size: cell * 0.12, rot: s * 0.3, life: 1.1, add: false })); },
    guardText: (x, y, c, cell) => setTimeout(() => burst(x, y, 12, { p: { shape: 'spark', col: '#ffffff', size: cell * 0.04, drag: 4 }, v0: 150, v1: 280, l0: 0.3, l1: 0.5 }), 450),
    mitt: (x, y, c, cell) => { P({ x: x - cell * 0.6, y: y - cell * 0.2, shape: 'emoji', txt: '🥎', size: cell * 0.12, life: 1.1, add: false }); P({ x: x + cell * 1.6, y: y - cell * 0.5, vx: -cell * 3, vy: cell * 0.6, shape: 'baseball', size: cell * 0.06, vr: 10, life: 0.4, add: false }); },
    stars: (x, y, c, cell) => { for (let i = 0; i < 3; i++) setTimeout(() => IDLE.stars(x, y, c, cell), i * 150); },
    hearts: (x, y, c, cell) => { for (let i = 0; i < 4; i++) setTimeout(() => IDLE.hearts(x + rnd(-20, 20), y, c, cell), i * 120); },
    sprinkles: (x, y, c, cell) => { for (let i = 0; i < 3; i++) setTimeout(() => IDLE.sprinkles(x, y, c, cell), i * 150); },
    paper: (x, y, c, cell) => { for (let i = 0; i < 4; i++) setTimeout(() => IDLE.paper(x + rnd(-20, 20), y, c, cell), i * 120); },
    smokeScreen: (x, y, c, cell) => { for (let i = 0; i < 12; i++) smoke(x + rnd(-1, 1) * cell, y + rnd(-0.6, 0.6) * cell, pk(['#c8c8c0', '#a0a098']), cell, { vx: rnd(-20, 20), vy: -rnd(5, 15), size: cell * 0.16, grow: 1.5, a: 0.45, life: 1.8, fadeIn: 0.2 }); },
    twinkle: (x, y, c, cell) => { for (let i = 0; i < 4; i++) setTimeout(() => IDLE.twinkle(x, y, c, cell), i * 120); },
    feathers: (x, y, c, cell) => { for (let i = 0; i < 3; i++) setTimeout(() => IDLE.holy(x + rnd(-20, 20), y, c, cell), i * 150); },
    snow: (x, y, c, cell) => { for (let i = 0; i < 4; i++) setTimeout(() => IDLE.snow(x, y, c, cell), i * 150); },
  };
  function guard(rd, defender, L) {
    const st = MJ.Game.state(), k = MJ.Rules.findKing(st.board, defender); if (k < 0) return;
    const xo = xtOf(L, defender, 'K'); if (!xo || !xo.X.guard) return; const G = GUARD[xo.X.guard]; if (!G) return;
    const [x, y] = XY(rd, k), cell = rd.cell(), B = box(rd), col = xo.id === 'paladin' && xo.c === '#b07aff' ? '#b07aff' : G.col, g0 = gen;
    setTimeout(() => {
      const s1 = MJ.Game.state(); if (g0 !== gen || !s1 || MJ.Rules.findKing(s1.board, defender) !== k) return;   // 판이 바뀌었거나 궁이 벌써 피했으면 생략
      S({ type: 'dome', x, y: y + cell * 0.05, pat: G.pat, emb: G.emb, col, dur: 1.7, add: G.add });
      try { G.fx && GFX[G.fx] && GFX[G.fx](x, y, col, cell); } catch (e) {}
      if (G.word) { const cy = (B.y0 + B.y1) / 2; say(clamp(x, B.x0 + cell * 2, B.x1 - cell * 2), y + (y > cy ? -1 : 1) * cell * 1.5, G.word, col, 0.36, 0.2); }   // 궁 앞 줄과 줄 사이
    }, 750);
  }

  /* ---------- 사건 ---------- */
  function pathPts(rd, m, t) {
    const [r0, c0] = MJ.Rules.rc(m.from), [r1, c1] = MJ.Rules.rc(m.to), pts = [[r0, c0]];
    if ((t === 'H' || t === 'E') && Math.abs(r1 - r0) !== Math.abs(c1 - c0)) pts.push(Math.abs(r1 - r0) > Math.abs(c1 - c0) ? [r0 + Math.sign(r1 - r0), c0] : [r0, c0 + Math.sign(c1 - c0)]);
    pts.push([r1, c1]); return pts.map(([r, c]) => rd.toXY(r * 9 + c));
  }
  function move(rd, m, piece, side, L) {
    try { const xo = xtOf(L, side, piece.t); if (xo && DEP[xo.X.dep]) { const [x, y] = XY(rd, m.from), [tx, ty] = XY(rd, m.to); DEP[xo.X.dep](x, y, xo.c, rd.cell(), Math.atan2(ty - y, tx - x)); } } catch (e) {}   // v4.41 출발
    const th = themeOf(L, side, piece.t); if (!th) return;
    const type = by(th.T.trail, piece.t); if (!TRAIL[type]) return;
    TR.push({ t0: now(), dur: 0.55, pts: pathPts(rd, m, piece.t), type, col: colOf(th, piece.t), k: 0 });
  }
  function land(rd, m, piece, side, L) {   // v4.41 도착 (잡지 않은 수)
    const xo = xtOf(L, side, piece.t); if (!xo) return; const type = by(xo.X.land, piece.t); if (!LAND[type]) return;
    const [x, y] = XY(rd, m.to), [fx, fy] = XY(rd, m.from); try { LAND[type](x, y, xo.c, rd.cell(), Math.atan2(y - fy, x - fx)); } catch (e) {}
  }
  function capture(rd, m, piece, side, L) {
    try { const vo = m.cap && xtOf(L, m.cap.s, m.cap.t); if (vo && DIE[vo.X.die]) { const [x, y] = XY(rd, m.to), cell = rd.cell(), g0 = gen; setTimeout(() => { if (g0 !== gen) return; try { DIE[vo.X.die](x, y, vo.c, cell); } catch (e) {} }, 420); } } catch (e) {}   // v4.41 잡힌 쪽 스킨답게 쓰러짐
    const th = themeOf(L, side, piece.t); if (!th) return;
    const type = by(th.T.hit, piece.t), [x, y] = XY(rd, m.to), [fx, fy] = XY(rd, m.from), cell = rd.cell(), c = colOf(th, piece.t), B = box(rd);
    const k = { fx, fy, B, rd, T: th.T, side }, st = MJ.Game.state(), W = th.T.words || {};
    let chk = false; try { chk = MJ.Rules.inCheck(st.board, MJ.other(side)); } catch (e) {}
    const big = 'RCH'.includes(m.cap.t) || chk;   // v4.39 큰 기물을 잡거나 잡으면서 장군 → 스킨 필살기
    setTimeout(() => { try { (HIT[type] || HIT.ring)(x, y, c, cell, k); if (big) (ULT[th.T.ult] || ULT.generic)(x, y, c, cell, k); } catch (e) {} }, 200);
    const yy = y + (y > (B.y0 + B.y1) / 2 ? -1 : 1) * cell * 0.5;   // 줄과 줄 사이(기물이 없는 곳)
    if (big && W.ult) bigWords(k, pk(W.ult), c, th.T.col[1]);
    else if (W.cap) say(clamp(x, B.x0 + cell * 1.4, B.x1 - cell * 1.4), yy, pk(W.cap), c, 0.4, 0.45);
    let n = 0; for (let i = st.history.length - 1; i >= 0; i--) { const h = st.history[i]; if (h.side !== side || h.skill) continue; if (h.m && h.m.cap) n++; else break; }
    if (n >= 2 && W.combo) S({ type: 'words', x: clamp(x, B.x0 + cell * 1.5, B.x1 - cell * 1.5), y: y + (y > (B.y0 + B.y1) / 2 ? -1 : 1) * cell * 1.5, text: `${pk(W.combo)} ×${n}`, col: '#ffe14a', col2: c, k: 0.42, dur: 1.6, rot: 0.08, t0: now() + 0.9 });
  }
  function check(rd, mover, L) {
    try { guard(rd, MJ.other(mover), L); } catch (e) {}   // v4.41 장군 받은 쪽 방어막
    const st = MJ.Game.state(), k = MJ.Rules.findKing(st.board, MJ.other(mover)); if (k < 0) return;
    const th = sideTheme(L, mover); if (!th) return;
    const type = by(th.T.chk, 'K'), [x, y] = XY(rd, k), cell = rd.cell(), B = box(rd), c = th.T.col[0];
    try { (CHK[type] || CHK.pillar)(x, y, c, cell, B, mover, rd); } catch (e) {}
    const w = th.T.words && th.T.words.chk; if (w) say((B.x0 + B.x1) / 2, (rd.toXY(36)[1] + rd.toXY(45)[1]) / 2, pk(w), c, 0.62, 0.25);   // 가운데 강(기물이 없는 곳)
  }
  function finale(rd, winner, L) {
    const th = sideTheme(L, winner); if (!th) return;
    const B = box(rd), cell = rd.cell(), cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, c = th.T.col[0], f = th.T.fin, t0 = now();
    const fw = (cols, n) => { for (let i = 0; i < n; i++) setTimeout(() => { const x = rnd(B.x0, B.x1), y = rnd(B.y0, cy); S({ type: 'flash', x, y, col: pk(cols), dur: 0.6, r: 1.4 }); burst(x, y, 26, { p: { shape: 'glow', size: cell * 0.06, ay: 90, drag: 1.4 }, f: () => ({ col: pk(cols) }), v0: 120, v1: 260, l0: 1, l1: 1.6 }); }, i * 380); };
    const rain = (shape, cols, n, extra) => { for (let i = 0; i < n; i++) setTimeout(() => P(Object.assign({ x: rnd(B.x0, B.x1), y: B.y0 - cell, vy: rnd(80, 160), vx: rnd(-20, 20), ay: 40, shape, col: pk(cols), size: cell * rnd(0.07, 0.12), rot: rnd(0, 7), vr: rnd(-3, 3), life: 4, add: false, wob: 10, wf: 1.5 }, typeof extra === 'function' ? extra() : extra || {})), i * 70); };
    const words = th.T.words && th.T.words.win; if (words) S({ type: 'words', x: cx, y: (rd.toXY(36)[1] + rd.toXY(45)[1]) / 2, text: pk(words), col: c, col2: th.T.col[1], k: 0.85, dur: 4, t0: t0 + 0.6 });
    if (FINX[f]) { FINX[f]({ rd, B, cell, cx, cy, c, fw, rain }); return; }   // v4.43 다른 파일에서 붙인 피날레
    switch (f) {
      case 'fireworks': fw([c, th.T.col[1], '#ffffff', '#ffd86a'], 9); break;
      case 'confetti': rain('square', ['#ff5a5a', '#ffd24a', '#5adf6a', '#5ab8ff', '#ffffff'], 60); S({ type: 'rays', x: cx, y: cy, col: '#fff2c0', dur: 4, R: 5, a: 0.3 }); break;
      case 'goldrain': rain('coin', ['#ffd86a'], 50); rain('diamond', ['#bff4ff', '#ffffff'], 14); S({ type: 'rays', x: cx, y: cy, col: '#ffe9a0', dur: 4, R: 5, a: 0.35 }); break;
      case 'inkfin': for (let i = 0; i < 6; i++) setTimeout(() => burst(rnd(B.x0, B.x1), rnd(B.y0, B.y1), 10, { p: { shape: 'smoke', col: '#0a1a18', size: cell * 0.18, grow: 1.2, drag: 3, add: false, a: 0.28 }, v0: 20, v1: 80, l0: 1.6, l1: 2.4 }), i * 300); rain('petal', ['#ffb0c8', '#ffd0e0'], 40); break;
      case 'petalstorm': rain('petal', ['#ff9ac0', '#ffd0e0', '#ff7aa8'], 90, () => ({ vx: rnd(60, 160), wob: 20 })); S({ type: 'shade', a: 0.3, dur: 4 }); break;
      case 'kiaura': for (let i = 0; i < 6; i++) S({ type: 'ring', x: cx, y: cy, r0: cell * 0.5, r1: cell * 5, col: c, dur: 1.4, t0: t0 + i * 0.45, w: cell * 0.12 }); for (let i = 0; i < 60; i++) setTimeout(() => P({ x: rnd(B.x0, B.x1), y: B.y1, vy: -rnd(150, 300), shape: 'spark', col: c, size: cell * 0.07, life: 1.4 }), i * 50); break;
      case 'olympus': S({ type: 'rays', x: cx, y: B.y0, col: '#fff6c0', dur: 4.5, R: 7, a: 0.4 }); rain('leaf', ['#8ac04a', '#d0c060', '#ffe07a'], 50); for (let i = 0; i < 4; i++) S({ type: 'bolt', x: rnd(B.x0, B.x1), y: rnd(cy, B.y1), col: '#fff07a', seed: i * 37 + 3, dur: 0.6, w: 0.12, t0: t0 + 0.4 + i * 0.6 }); break;
      case 'foodrain': rain('emoji', ['#fff'], 40, () => ({ txt: pk(['🍗', '🍜', '🍕', '🍔', '🍰', '🍩', '🍙']) })); S({ type: 'rays', x: cx, y: cy, col: '#ffcf8a', dur: 4, R: 5, a: 0.3 }); break;
      case 'wisteria': rain('petal', ['#b08aff', '#d0b0ff', '#9a6aff'], 80); S({ type: 'moon', x: cx, y: B.y0 + (B.y1 - B.y0) * 0.2, col: '#ffe0b0', dur: 4.5 }); break;
      case 'domainfin': S({ type: 'domain', x: cx, y: cy, col: c, dur: 4 }); break;
      case 'rays': S({ type: 'rays', x: cx, y: cy, col: c, dur: 4.5, R: 7, a: 0.4 }); fw([c, '#ffffff'], 5); break;
      case 'heartrain': rain('heart', ['#ff8ac8', '#ffb0d8', '#ff5a9a'], 60); S({ type: 'rays', x: cx, y: cy, col: '#ffd0e8', dur: 4, R: 5, a: 0.3 }); break;
      case 'sweetsrain': rain('emoji', ['#fff'], 40, () => ({ txt: pk(['🍰', '🍩', '🍬', '🍭', '🧁', '🍪']) })); rain('sprinkle', ['#ff5a9a', '#5ad0ff', '#ffe14a', '#7adf6a'], 50); break;
      case 'paperrain': rain('paper', ['#ff6a6a', '#6ab8ff', '#ffd24a', '#6adf8a', '#ffffff'], 50); rain('crane', ['#ff6a6a', '#6ab8ff', '#ffd24a'], 20, { add: false }); break;
      case 'flares': for (let i = 0; i < 5; i++) setTimeout(() => { const x = rnd(B.x0, B.x1); for (let k = 0; k < 30; k++) setTimeout(() => P({ x: x + rnd(-4, 4), y: B.y1 - k * cell * 0.25, vy: -20, shape: 'smoke', col: '#d0d0c0', size: cell * 0.12, grow: 1.5, life: 2.5, add: false, a: 0.4 }), k * 30); S({ type: 'flash', x, y: cy - cell * 2, col: pk(['#ff5a3a', '#5adf6a', '#ffd24a']), dur: 2.5, r: 1.2, t0: now() + 0.9 }); }, i * 450); break;
      case 'stainedfin': S({ type: 'rose', x: cx, y: cy, dur: 4.5 }); rain('shard', ['#ff4a6a', '#4a8aff', '#ffd24a', '#4adf8a', '#b06aff'], 40); break;
      case 'concert': S({ type: 'spot', x: cx - cell * 1.5, y: cy, col: '#ff8ac8', dur: 4.5, from: -1 }); S({ type: 'spot', x: cx + cell * 1.5, y: cy, col: '#8ae8ff', dur: 4.5, from: 1 }); rain('note', ['#ff8ac8', '#8ae8ff', '#ffe14a'], 40, () => ({ txt: pk(['♪', '♫', '♬']) })); break;
      case 'fivebeasts': S({ type: 'orbit', kind: 'orb', pent: true, x: cx, y: cy, cols: C5, n: 5, R: 3, spd: 0.8, dur: 4.5 }); S({ type: 'rays', x: cx, y: cy, col: '#ffe9a0', dur: 4.5, R: 6, a: 0.35 }); fw(['#5ab8ff', '#ff5a3a', '#ffd86a', '#ffffff', '#3ad0d0'], 6); break;
      default: fw([c, '#ffffff'], 6);
    }
  }

  /* ---------- 그리기 (renderer 선·기물 아래 층) ---------- */
  /* part(v4.45): 'amb' 늘 나오는 은은한 것만 · 'act' 움직임·잡기 연출만 · 없으면 둘 다 */
  let ambLast = 0;
  function under(rd, g, dt, nowMs, W, H, cell, S0, part) {
    const L = S0.loadout || L0(), t = now();
    if (part !== 'act') underAmb(rd, g, L, S0, t, cell);
    if (part !== 'amb') underAct(rd, g, L, S0, t, cell);
  }
  function underAmb(rd, g, L, S0, t, cell) {
    const dt2 = Math.min(0.12, ambLast ? t - ambLast : 0.016); ambLast = t;
    const parts = MJ.Store.get().settings.particles !== false;
    try { drawPads(rd, g, L, S0, t, cell); if (parts) idleTick(rd, L, S0, dt2, cell); } catch (e) {}   // v4.41 받침 문양 · 대기 숨결
    // v4.39 궁성 문양 (그 진영 궁성 바닥)
    ['cho', 'han'].forEach(side => { const th = sideTheme(L, side); if (!th || !th.T.sigil) return; const [x, y] = rd.toXY(side === 'han' ? 13 : 76); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22; const z = cell * 1.7; g.drawImage(MJ.glowSprite(th.T.col[0]), x - z, y - z * 0.62, z * 2, z * 1.24); g.restore(); drawSigil(g, th.T.sigil, x, y, cell * 1.3, t, th.T.col[0], 0.42 + 0.08 * Math.sin(t * 1.5)); });
    // 진영 분위기
    ['cho', 'han'].forEach(side => {
      const th = sideTheme(L, side), arr = AMB[side];
      if (!th || !th.T.amb || !parts) { arr.length = 0; return; }
      const r = half(rd, side, cell), type = th.T.amb, gen = AMBS[type];
      if (gen) { const rate = lite() ? 3 : 7, cap = lite() ? 16 : 34; ambT[side] += dt2 * rate; while (ambT[side] > 1) { ambT[side]--; if (arr.length < cap) { const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, ay: 0, drag: 0, age: 0, grow: 0, rot: 0, vr: 0, a: 1, add: true, wob: 0, wf: 3, ph: Math.random() * 7, fadeIn: 0.15 }, gen(r, th.T.col[0], cell)); arr.push(p); } } }
      else drawAmbShape(g, type, r, t, cell, th.T.col[0]);
      stepP(arr, dt2); g.save(); arr.forEach(p => drawP(g, p)); g.restore();
    });
  }
  function underAct(rd, g, L, S0, t, cell) {
    const dt2 = Math.min(S0.over && lite() ? 0.16 : 0.05, lastT ? t - lastT : 0.016); lastT = t;
    // v4.39 선택 연출: 고른 기물 밑에 그 스킨 문양 + 고른 순간 그 기물 궤적이 둘레에서 터짐
    const sel = S0.selected, sp = sel >= 0 ? S0.board[sel] : null, sth = sp ? themeOf(L, sp.s, sp.t) : null;
    if (sth) {
      const [x, y] = rd.toXY(sel); drawSigil(g, sth.T.sigil, x, y, cell * 0.62, t * 2, colOf(sth, sp.t), 0.6);
      if (selKey !== sel + ':' + sp.id) { selKey = sel + ':' + sp.id; const tf = TRAIL[by(sth.T.trail, sp.t)];
        if (tf) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; try { tf(x + Math.cos(a) * cell * 0.5, y + Math.sin(a) * cell * 0.3, colOf(sth, sp.t), cell, i, a); } catch (e) {} }
        P({ x, y, shape: 'ring', col: colOf(sth, sp.t), size: cell * 0.3, grow: 1.6, life: 0.5 }); }
    } else selKey = '';
    // 이동 궤적
    for (let i = TR.length - 1; i >= 0; i--) {
      const tr = TR[i], u = (t - tr.t0) / tr.dur; if (u >= 1) { TR.splice(i, 1); continue; } if (u < 0) continue;
      const P0 = tr.pts; let tot = 0; const seg = []; for (let k = 1; k < P0.length; k++) { const l = Math.hypot(P0[k][0] - P0[k - 1][0], P0[k][1] - P0[k - 1][1]); seg.push(l); tot += l; }
      const steps = 2; for (let s2 = 0; s2 < steps; s2++) { let d = (u - s2 * 0.02) * tot, si = 0; while (si < seg.length - 1 && d > seg[si]) { d -= seg[si]; si++; }
        const kk = seg[si] ? clamp(d / seg[si], 0, 1) : 0, x = P0[si][0] + (P0[si + 1][0] - P0[si][0]) * kk, y = P0[si][1] + (P0[si + 1][1] - P0[si][1]) * kk, an = Math.atan2(P0[si + 1][1] - P0[si][1], P0[si + 1][0] - P0[si][0]);
        try { TRAIL[tr.type](x, y, tr.col, cell, tr.k++, an); } catch (e) {} }
    }
    // 모양 연출
    const B = box(rd);
    for (let i = SH.length - 1; i >= 0; i--) if (t - SH[i].t0 > SH[i].dur) SH.splice(i, 1);
    const ord = s => s.type === 'shade' ? 0 : s.type === 'words' ? 2 : 1;   // v4.42 어두운 배경 → 모양 → 글자 순서 (글자가 배경에 덮이던 것 수정)
    for (let o = 0; o < 3; o++) for (const s of SH) { const e = t - s.t0; if (e < 0 || ord(s) !== o) continue; try { SHP[s.type](g, s, e, cell, B); } catch (er) {} }
    // 입자
    stepP(PS, dt2); g.save(); PS.forEach(p => drawP(g, p)); g.restore();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  const busy = () => PS.length > 0 || SH.length > 0 || TR.length > 0 || selKey !== '';
  function reset() { PS = []; SH = []; TR = []; AMB = { cho: [], han: [] }; gen++; for (const k in padPos) delete padPos[k]; }   // v4.41.1 새 판에서 받침이 바로 보이게 + 지난 판의 늦은 연출 취소
  function hasTheme(L) { return !!(sideTheme(L, 'cho') || sideTheme(L, 'han')); }
  const busyHard = () => SH.length > 0 || TR.length > 0 || PS.length > 14;   // v4.45 부드럽게(60장) 그려야 하는 큰 연출
  return { move, land, capture, check, finale, under, busy, busyHard, reset, hasTheme, skinOf, THEMES: TH, EXTRA: XT, _fx: { drawP, TRAIL, AMBS, SIG, P_COL: PIECE_COL, FIN: FINX, DEP, LAND, DIE, IDLE, GFX, GUARD, SHP, PAD, HIT, ULT, CHK, S, P, burst, say, box, now, rnd, pk, by, skinOf, xtOf, BEAST_COL } };
})();
