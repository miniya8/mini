/* =========================================================
 * 미니의 커스텀 장기 - 전역 설정
 * 색상, 이름, 글자, 점수, 포진 등 게임 전반의 기본값.
 * 여기 값을 바꾸면 게임 전체에 반영됩니다.
 * ========================================================= */
window.MJ = window.MJ || {};

MJ.CONFIG = {
  title: '미니의 커스텀 장기',
  subtitle: 'MINI CUSTOM JANGGI',
  version: '4.84.0',

  /* 에셋 폴더 (이미지/소리 경로의 기준) */
  assetBase: 'assets/',

  /* 진영 색상 — 'side', 'sideDark', 'sideLight' 토큰이 이 값으로 바뀝니다 */
  sides: {
    cho: { name: '초나라', short: '초', color: '#11a08c', dark: '#06574c', light: '#c4f3ea', aura: '#1cffc8',
            token: { face: ['#46e6c4', '#0a6a5a'], rim: '#04302a', inner: '#c8fff2', glyph: '#ffffff', stroke: '#03231e' } },
    han: { name: '한나라', short: '한', color: '#d8343a', dark: '#7c1216', light: '#ffd4d0', aura: '#ff2d45',
            token: { face: ['#ff6f6f', '#9c0f1c'], rim: '#3b0509', inner: '#ffd6d2', glyph: '#ffffff', stroke: '#2a0306' } },
  },

  pieceTypes: ['K', 'R', 'C', 'H', 'E', 'A', 'P'],
  /* 꾸미기에서 스킨을 바꿀 수 있는 기물 (K=왕은 '왕' 탭에서 따로 고름) */
  skinnableTypes: ['R', 'C', 'H', 'E', 'A', 'P'],
  pieceNames: { K: '궁', R: '차', C: '포', H: '마', E: '상', A: '사', P: '졸' },
  pieceNamesBySide: { cho: { P: '졸' }, han: { P: '병' } },

  /* 점수(덤 포함 계가용) */
  pieceValues: { K: 0, R: 13, C: 7, H: 5, E: 3, A: 3, P: 2 },
  hanBonus: 1.5,

  /* 기물 크기 비율 (칸 크기 대비) */
  pieceScale: { K: 0.88, R: 0.77, C: 0.77, H: 0.77, E: 0.77, A: 0.65, P: 0.65 },
  /* 변신한 캐릭터(움직임·공격 연출)만 더 크게 보이게 하는 배율 — 장기알 상태 크기는 그대로 */
  unitScale: 1.22,

  /* 글자 세트 — 스킨의 glyphSet 으로 선택. 새 세트도 자유롭게 추가 */
  glyphSets: {
    hanja: {
      cho: { K: '楚', R: '車', C: '包', H: '馬', E: '象', A: '士', P: '卒' },
      han: { K: '漢', R: '車', C: '包', H: '馬', E: '象', A: '士', P: '兵' },
    },
    hangul: {
      cho: { K: '초', R: '차', C: '포', H: '마', E: '상', A: '사', P: '졸' },
      han: { K: '한', R: '차', C: '포', H: '마', E: '상', A: '사', P: '병' },
    },
    emoji: {
      cho: { K: '👑', R: '🛞', C: '💥', H: '🐎', E: '🐘', A: '🛡️', P: '⚔️' },
      han: { K: '👑', R: '🛞', C: '💥', H: '🐎', E: '🐘', A: '🛡️', P: '🗡️' },
    },
    animal: {
      cho: { K: '🐯', R: '🐻', C: '🦔', H: '🐴', E: '🐘', A: '🐼', P: '🐣' },
      han: { K: '🦁', R: '🐗', C: '🐡', H: '🦓', E: '🦛', A: '🐨', P: '🐥' },
    },
  },

  /* 포진(차림) — 자기 진영에서 바라본 왼쪽부터 2,3,7,8번째 줄 */
  formations: {
    '마상마상': ['H', 'E', 'H', 'E'],
    '상마상마': ['E', 'H', 'E', 'H'],
    '마상상마': ['H', 'E', 'E', 'H'],
    '상마마상': ['E', 'H', 'H', 'E'],
  },

  difficulties: {
    practice: { name: '연습', depth: 1, timeMs: 150, blunder: 0.85, jitter: 4.0, gift: 0.6, desc: '처음 배우는 분용 · AI가 일부러 많이 봐줘요' },
    novice: { name: '입문', depth: 1, timeMs: 200,  blunder: 0.65, jitter: 3.0 },
    easy:   { name: '초보', depth: 1, timeMs: 300,  blunder: 0.40, jitter: 2.0 },
    normal: { name: '중수', depth: 3, timeMs: 700,  blunder: 0.10, jitter: 0.6 },
    hard:   { name: '고수', depth: 7, timeMs: 1500, blunder: 0.00, jitter: 0.0 },
    master: { name: '달인', depth: 40, timeMs: 3000, blunder: 0.00, jitter: 0.0 },
  },
  /* AI 성격: 평가에 더하는 가중치 (attack: 적 왕 쪽으로 밀고 들어감, guard: 궁 주변을 지킴, skill: 스킬 쓰는 빈도) */
  personas: {
    balanced:   { name: '균형형', icon: '⚖️', attack: 0,    guard: 0,    skill: 0.6, desc: '공격과 수비를 고르게' },
    aggressive: { name: '공격형', icon: '🔥', attack: 0.06, guard: -0.02, skill: 0.95, desc: '적 왕을 향해 거침없이 돌진' },
    defensive:  { name: '수비형', icon: '🛡️', attack: -0.01, guard: 0.18, skill: 0.35, desc: '궁을 단단히 지키며 실수를 기다림' },
    checker:    { name: '장군광', icon: '📣', attack: 0.03, guard: 0, check: 0.9, skill: 0.7, desc: '틈만 나면 장군을 부름' },
    hunter:     { name: '사냥꾼', icon: '🏹', attack: 0.02, guard: 0, hunt: 0.12, skill: 0.6, desc: '잡을 수 있는 기물은 놓치지 않음' },
    trickster:  { name: '기교형', icon: '🐎', attack: 0.01, guard: 0.03, trick: 0.12, skill: 0.5, desc: '마·포를 앞세운 변칙 운영' },
    pawnstorm:  { name: '졸 돌격', icon: '🐜', attack: 0.02, guard: 0, pawn: 0.18, skill: 0.5, desc: '졸(병)을 줄지어 밀고 올라옴' },
  },

  /* 이 수(양쪽 합)를 넘으면 점수로 승패 판정 */
  moveLimit: 200,
  timeLimits: [0, 30, 60, 120, 180],
  /* v4.50 접장기: 접어 주는 쪽이 빼고 시작하는 기물 */
  handicaps: [
    { v: 'E', label: '상 하나' }, { v: 'H', label: '마 하나' }, { v: 'C', label: '포 하나' },
    { v: 'R', label: '차 하나' }, { v: 'RC', label: '차·포 하나씩' },
  ],

  /* 스킬: 장착 4개, 전체 수가 milestones 에 도달할 때마다 1회 충전
   * mode 'charge' = 충전된 횟수만큼 장착 스킬 중 아무거나 / 'slot' = n번째 칸은 n번째 충전 수부터 */
  skills: { slots: 4, milestones: [30, 60, 90, 120], mode: 'charge',
            aiDefault: ['shield', 'freeze', 'revive', 'haste'], playerDefault: ['shield', 'freeze', 'revive', 'haste'] },

  /* 진영 구분 오라: ring(장기알 테두리 링) · ground(발밑 빛) · outline(변신 시 외곽 빛) */
  aura: { ring: true, ground: true, outline: true, strength: 1 },
  /* 진영 구분 강화
   * teamTokens : 코드로 그리는 장기알을 진영색(초=옥빛 청록, 한=진홍)으로 칠함
   * unitOutline: 변신한 캐릭터 둘레에 진영색 외곽선
   * unitBadge  : 변신한 캐릭터 머리 위에 '초'/'한' 표식 */
  team: { teamTokens: true, unitOutline: true, unitBadge: true },
};

/* 진영 색 토큰 해석: 'side' → 실제 색 */
MJ.resolveColor = function (c, side) {
  const s = MJ.CONFIG.sides[side] || MJ.CONFIG.sides.cho;
  if (c === 'side') return s.color;
  if (c === 'sideDark') return s.dark;
  if (c === 'sideLight') return s.light;
  return c;
};
MJ.pieceName = function (side, t) {
  const o = MJ.CONFIG.pieceNamesBySide[side];
  return (o && o[t]) || MJ.CONFIG.pieceNames[t];
};
MJ.other = s => (s === 'cho' ? 'han' : 'cho');

/* 스프라이트 해석: 스킨의 sprite 정의 + 진영/기물 → 실제 시트 정보 (결과 캐시)
 *  - 일반: sprite.sheet 패턴('{side}_{type}') 사용
 *  - manifest 방식: sprite.manifest['cho_R'] = { file, anims, tokenFrames } (기물마다 프레임 수가 다른 시트)
 *    없는 조합은 null → 코드 그림으로 표시 */
/* 휴대폰은 가로세로 절반 크기 시트를 씀 → 메모리 1/4. 설정 '기물 그림 품질'(auto/high/light)
   v4.4: 절반 시트 파일(X_s.webp)을 따로 두지 않고, 원본을 불러와 게임이 직접 절반으로 줄임 (경로 끝 '#half') */
MJ.smallSheets = function () {
  // v4.5: 기본은 고화질 (예전 '자동'도 고화질로 봄). '가볍게'를 직접 고를 때만 절반 시트
  const q = (MJ.Store && MJ.Store.get && (MJ.Store.get().settings || {}).sheetQuality) || 'high';
  return q === 'light';
};
/* v4.33 초·한 시트 합치기: 이 폴더의 스킨은 한(han) 쪽도 초(cho) 시트를 같이 씀.
   두 진영 그림은 같고 장기알 글자 색만 달라서, 장기알 프레임(변신 첫 장·복귀 끝 장)은 코드 장기알로 그림 (pieceart.js) */
MJ.SHARED_SIDES = new Set(['base2', 'demon', 'dessert', 'doll2', 'greek', 'hero2', 'jujutsu', 'kof2', 'mukbang', 'origami', 'soccer2',
  'bleach', 'gundam', 'wuxia', 'steampunk', 'zodiac', 'paladin', 'xmas', 'beasts', 'dragons', 'cards', 'halloween', 'magical', 'joseon', 'clockwork', 'splash', 'hanbok', 'meteor', 'meteorw'].map(n => 'assets/images/pieces/' + n + '/'));
/* v4.43 동작마다 감상하기 좋은 속도 (초당 칸 수, '보통' 빠르기 기준)
 *  - 변신·필살기·포효·춤은 천천히, 달리기·탄환은 경쾌하게. 칸 수가 적거나 많은 시트도 전체 시간이 비슷하도록 최소·최대 초를 둠
 *  - 게임 판·극장·옆 확대 창·꾸미기 미리보기·컷인이 모두 이 표를 씀. 설정의 느리게/보통/빠르게는 여기에 곱해짐 */
MJ.ANIM_RATE = {   // [초당 칸, 최소 초, 최대 초]
  // transform·revert(변신·복귀)는 v4.44.1 에서 예전 속도(시트의 fps 그대로)로 되돌림
  attack: [8.6, 0.95, 1.5], ranged: [8, 1.1, 1.6], ult: [7.5, 1.3, 1.8],
  hit: [8, 0.42, 0.8], death: [6.6, 0.8, 1.3], dance: [6.2, 0, 2.2], awake: [4.6, 1.2, 1.8], gift: [6.5, 1.2, 2.0],
  move: [9.5, 0, 0], proj: [11, 0, 0], boom: [9, 0.45, 0.95], boom2: [7.5, 0.6, 1.0], boom3: [9, 0.45, 0.95], proj2: [11, 0, 0], taunt: [6.2, 0.8, 1.6], calm: [11, 0.8, 1.1], crisis: [4.4, 1, 1.4], bidle: [6, 0, 0], didle: [6, 0, 0], batk: [7.2, 0.95, 1.6], datk: [8, 0.95, 1.5],
};
MJ.animFps = function (sp, an) {
  const A = sp && sp.anims && sp.anims[an]; if (!A) return 9;
  if (an === 'transform' || an === 'revert') return (sp.fps || 11) * 1.12;   // v4.71 변신·복귀를 아주 살짝 빠르게
  const R = MJ.ANIM_RATE[an] || [8.5, 0, 0], t = A.n / R[0];
  return A.n / (R[2] ? Math.min(R[2], Math.max(R[1], t)) : t);
};
MJ.animDur = (sp, an) => (sp && sp.anims && sp.anims[an] ? sp.anims[an].n / MJ.animFps(sp, an) : 0);
/* v4.69 이 스킨들의 복귀 그림은 변신을 거꾸로 한 것과 같음(픽셀로 확인) → 변신 줄을 거꾸로 읽어, 같은 그림을 두 번 준비하지 않음 */
MJ.REV_SAME = new Set(['dessert', 'origami', 'steampunk', 'zodiac', 'paladin', 'xmas', 'beasts', 'dragons', 'cards', 'halloween', 'magical', 'joseon', 'clockwork', 'splash'].map(n => 'assets/images/pieces/' + n + '/'));
MJ.spriteFor = (function () {
  let cache = new WeakMap(), small = null;
  return function (sp, side, type) {
    if (!sp) return null;
    if (small === null) small = MJ.smallSheets();
    if (sp === 'reset') { cache = new WeakMap(); small = null; return null; }
    if (!sp) return null;
    let m = cache.get(sp);
    if (!m) { m = new Map(); cache.set(sp, m); }
    const key = side + '_' + type;
    if (m.has(key)) return m.get(key);
    let r = null;
    if (sp.manifest) {
      const shared = MJ.SHARED_SIDES.has(sp.base);
      const e = (shared && side === 'han' && sp.manifest['cho_' + type]) || sp.manifest[key] || (shared && sp.manifest['cho_' + type]);
      if (e) {
        r = Object.assign({}, sp, e, { sheet: sp.base + e.file + '.webp' });
        if (!e.thumb) r.thumb = ['transform', e.anims.transform.n - 1];
        if (!e.idle) r.idle = ['revert', e.anims.revert.n - 1];
        if (e.impact == null) r.impact = Math.max(1, Math.round(e.anims.attack.n * 0.55));
        if (shared) r.tokenCode = true;
        if (MJ.REV_SAME.has(sp.base) && e.anims.revert.n === e.anims.transform.n && !e.anims.transform.map) { const n = e.anims.transform.n; r.anims = Object.assign({}, e.anims, { revert: { row: e.anims.transform.row, n, map: Array.from({ length: n }, (_, i) => n - 1 - i) } }); r.tokenFrames = Object.assign({}, e.tokenFrames, { revert: [0] }); }
      }
    } else {
      r = Object.assign({}, sp, { sheet: MJ.Assets ? MJ.Assets.fill(sp.sheet, { side, type }) : sp.sheet.replace('{side}', side).replace('{type}', type) });
    }
    if (r) {   // 시트에서 잘라 올 칸 크기 (작은 시트면 절반) — 화면에 그리는 크기는 frameW/H 그대로
      const k = MJ.LITE_SHEET || 0;
      if (small && MJ.SMALL_SHEETS && MJ.SMALL_SHEETS.has(r.sheet)) { r.sheet = r.sheet + '#half'; r.fw = r.frameW * (r.px || 1) / 2; r.fh = r.frameH * (r.px || 1) / 2; }
      else if (k && Number.isInteger(r.frameW * k) && Number.isInteger(r.frameH * k)) { r.sheet = r.sheet + '#lite'; r.fw = r.frameW * k * (r.px || 1); r.fh = r.frameH * k * (r.px || 1); }   // v4.45 휴대폰: 판에서 보이는 크기에 맞춘 시트
      else { r.fw = r.frameW * (r.px || 1); r.fh = r.frameH * (r.px || 1); }   // px: 시트 그림이 칸 크기의 몇 배인지 (삼국 무장 2)
    }
    m.set(key, r);
    return r;
  };
})();

/* v4.12 휴대폰(터치 화면) 가벼운 모드: 해상도 1.5배 제한 · 대기 춤 1개씩 */
MJ.LITE = (function () {
  try { return matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent); } catch (e) { return false; }
})();
/* v4.45 휴대폰 기물 시트 배율: 좁은 화면에서는 기물이 시트의 80% 이하 크기로 그려지므로 0.8배로 줄여 듦 (메모리 64%).
   펼친 폴드·태블릿처럼 넓은 화면은 원래 크기. 어느 쪽이든 미리 풀어 둔 그림(ImageBitmap)으로 쥐고 있어, 대국 중 다시 풀다가 멈칫하지 않음 (assets.js) */
/* v4.73 왕 큰 그림: 컷인·승리 무대·결과·준비 화면처럼 왕이 크게 나오는 곳은 2배로 키운 시트(js/data/king_hd.js)를 씀.
   MJ.kingHD(왕, 진영) = 큰 시트 정의(없으면 null) · MJ.hdPick(왕, 진영, 원래 시트, 동작) = 지금 쓸 수 있으면 큰 것, 아니면 원래 것 */
MJ.kingHD = (function () {
  const memo = new Map();
  return (k, side) => {
    if (!k || !k.sprite || !MJ.KING_HD) return null; const key = k.id + side; if (memo.has(key)) return memo.get(key);
    const sp = MJ.spriteFor(k.sprite, side, 'K'); let r = null;
    if (sp) { const nm = sp.sheet.replace('assets/images/', '').replace(/\.webp.*$/, '').replace(/\//g, '_'), M = MJ.KING_HD[nm]; if (M) { const an = {}; M.r.forEach(([a, n], i) => { an[a] = Object.assign({}, sp.anims[a] || {}, { row: i, n }); delete an[a].map; }); r = Object.assign({}, sp, { sheet: `assets/images/kings/hd/${nm}.webp`, one: `assets/images/kings/hd/${nm}_s.webp`, fw: M.w, fh: M.h, anims: an, thumb: ['still', 0], idle: ['still', 0], tokenFrames: {}, tokenCode: false, preFlat: null }); } }
    memo.set(key, r); return r;
  };
})();
MJ.hdPick = (k, side, sp, an) => { const h = MJ.kingHD(k, side); return h && h.anims[an] && MJ.Assets.img(h.sheet) ? h : sp; };
MJ.LITE_SHEET = !window.createImageBitmap ? 0 : !MJ.LITE ? 1 : Math.min(screen.width || innerWidth, screen.height || innerHeight) < 560 ? 0.8 : 1;

/* v4.29 조사 붙이기: MJ.josa('차', '이', '가') → '차가', MJ.josa('궁', '을', '를') → '궁을' (받침 따라 자동) */
MJ.josa = function (w, a, b) {
  w = String(w == null ? '' : w); const c = w.charCodeAt(w.length - 1);
  let has = false;
  if (c >= 0xAC00 && c <= 0xD7A3) has = (c - 0xAC00) % 28 !== 0;
  else if (/[0-9]$/.test(w)) has = '0136781'.includes(w.slice(-1));
  if (a === '으로' && c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 === 8) has = false;   // ㄹ 받침 + 로
  return w + (has ? a : b);
};
/* v4.50 제한시간 글자: 30초 · 1분 · 2분 · 3분 */
MJ.timeLabel = t => (!t ? '없음' : t < 60 ? t + '초' : (t % 60 ? (t / 60).toFixed(1) : t / 60) + '분');
/* v4.50 접장기: 그 진영 시점 왼쪽 날개부터 기물을 뺌 (hc = { side, drop: 'E'|'H'|'C'|'R'|'RC' }) */
MJ.applyHandicap = function (b, hc) {
  if (!hc || !hc.side || !hc.drop || hc.drop === 'none') return b;
  hc.drop.split('').forEach(t => {
    let best = -1, bk = 99;
    for (let i = 0; i < 90; i++) {
      const p = b[i]; if (!p || p.s !== hc.side || p.t !== t) continue;
      const c = i % 9, k = hc.side === 'cho' ? c : 8 - c;
      if (k < bk) { bk = k; best = i; }
    }
    if (best >= 0) b[best] = null;
  });
  return b;
};
MJ.handicapText = function (hc) {
  if (!hc || !hc.side || !hc.drop) return '';
  const it = (MJ.CONFIG.handicaps || []).find(h => h.v === hc.drop);
  return `${MJ.CONFIG.sides[hc.side].name} ${it ? it.label : hc.drop} 접기`;
};
