/* v4.33 장기판 묶음 (boards.js + boards_pack2~4.js 를 한 파일로) */

// ===== boards.js =====
/* =========================================================
 * 장기판(지형) 데이터
 * ---------------------------------------------------------
 *  texture  : 코드로 그리는 바닥 무늬
 *             'wood' | 'grass' | 'snow' | 'sand' | 'lava' | 'water'
 *             'night' | 'sakura' | 'ink' | 'stone'
 *             (새 무늬는 js/ui/terrain.js 의 MJ.Terrain.textures 에 함수 추가)
 *  colors   : bg [위,아래] 배경, plate 판 덮개색, line 선색, palace 궁성선색, mark 점 표시색
 *  deco     : 판 바깥 여백에 흩뿌릴 이모지 장식
 *  particles: { type:'snow'|'petal'|'ember'|'firefly'|'bubble'|'star'|'sand'|'leaf', count, color }
 *  image    : 배경 이미지 경로 (있으면 texture 대신 사용, 없으면 무시)
 *  bgm      : 이 판을 고르면 우선 재생할 BGM id (선택)
 * ========================================================= */
/* ---------------------------------------------------------
 * 이미지 장기판: image + grid(이미지 속 첫/마지막 줄의 픽셀 좌표)
 *  grid: { x0, y0, x1, y1 } = 왼쪽 세로줄 x, 위 가로줄 y, 오른쪽 세로줄 x, 아래 가로줄 y
 *  기물은 이 격자 교차점에 정확히 놓입니다. (같은 템플릿이면 값 재사용)
 * --------------------------------------------------------- */
MJ.BOARD_GRID_928 = { w: 928, h: 1152, x0: 125, y0: 148, x1: 803, y1: 1030 };

MJ.register('board', [
  {
    id: 'wood', name: '기본 원목판', desc: '할아버지 댁 마루의 그 장기판',
    texture: 'wood',
    colors: { bg: ['#e7c48a', '#c99a5a'], plate: 'rgba(255,240,210,0.10)', line: '#3b2412', palace: '#3b2412', mark: '#3b2412' },
    deco: [], particles: { type: 'none' },
    image: 'assets/images/boards/wood.png',
  },
  {
    id: 'ocean', name: '푸른 바다', desc: '물 위에 떠 있는 수상 장기판',
    texture: 'water',
    colors: { bg: ['#4fc3f7', '#0b5f9e'], plate: 'rgba(220,245,255,0.18)', line: '#06263f', palace: '#ffffff', mark: '#06263f' },
    deco: ['🐬', '🐚', '🐠', '⛵', '🐙'], particles: { type: 'bubble', count: 30, color: '#dff6ff' },
    image: 'assets/images/boards/ocean.png',
  },
  {
    id: 'night', name: '별빛 밤하늘', desc: '은하수 아래 고요한 한 판',
    texture: 'night',
    colors: { bg: ['#1b2350', '#05060f'], plate: 'rgba(120,140,255,0.08)', line: '#c9d3ff', palace: '#ffd86b', mark: '#c9d3ff' },
    deco: ['🌙', '⭐', '✨', '🪐'], particles: { type: 'star', count: 60, color: '#ffffff' },
    image: 'assets/images/boards/night.png',
  },
  {
    id: 'sakura', name: '벚꽃 정원', desc: '꽃잎이 흩날리는 봄날',
    texture: 'sakura',
    colors: { bg: ['#ffe3ec', '#f5b3c8'], plate: 'rgba(255,255,255,0.25)', line: '#6b2a43', palace: '#b8325f', mark: '#6b2a43' },
    deco: ['🌸', '🌷', '🦋', '🍡'], particles: { type: 'petal', count: 40, color: '#ffb7cd' },
    image: 'assets/images/boards/sakura.png',
  },
]);

// ===== boards_pack2.js =====
/* =========================================================
 * 장기판 팩 2 — 정사각 이미지 장기판 12종
 * grid.xs = 세로줄 9개의 x 좌표, grid.ys = 가로줄 10개의 y 좌표 (이미지 픽셀)
 * 그림마다 격자 간격이 조금씩 달라서 줄마다 위치를 따로 적어 둠
 * v4.7: 그림에 그려진 격자가 규칙과 안 맞는 판이 많아서(세로줄 7·11개, 궁성 빠짐 등) 그림 속 선을 지우고
 *       ownLines: true 로 선·궁성·포졸 자리를 게임이 직접 그림
 * ========================================================= */
MJ.register('board', [
  {
    id: 'dragon-wood', name: '용문 원목판', desc: '황동 장식과 용 문양이 새겨진 원목판',
    image: 'assets/images/boards/dragon-wood.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [81, 127, 172, 217, 264, 311, 355, 398, 440], ys: [50, 95, 140, 186, 231, 276, 321, 366, 412, 457] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#2a1405', palace: '#2a1405', mark: '#2a1405' },
    particles: { type: 'none', count: 0, color: '#f3e0b0' },
  },
  {
    id: 'sakura-valley', name: '벚꽃 계곡', desc: '폭포와 누각이 보이는 봄 계곡',
    image: 'assets/images/boards/sakura-valley.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [64, 111, 157, 204, 253, 302, 349, 395, 441], ys: [50, 95, 141, 187, 232, 277, 322, 369, 415, 461] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#f2f2f8', palace: '#f2f2f8', mark: '#f2f2f8' },
    particles: { type: 'petal', count: 30, color: '#ffc2d6' },
  },
  {
    id: 'cyber-holo', name: '사이버 홀로그램', desc: '푸른 빛 격자의 미래 전술판',
    image: 'assets/images/boards/cyber-holo.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [56, 103, 154, 204, 255, 304, 353, 401, 447], ys: [55, 96, 139, 183, 228, 272, 316, 360, 407, 455] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#62ecf9', palace: '#62ecf9', mark: '#62ecf9' },
    particles: { type: 'star', count: 30, color: '#7fe7ff' },
  },
  {
    id: 'stone-dragon', name: '석조 쌍룡판', desc: '두 마리 용이 지키는 돌판',
    image: 'assets/images/boards/stone-dragon.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [89, 133, 176, 219, 263, 308, 349, 392, 432], ys: [53, 96, 138, 183, 226, 268, 311, 354, 397, 441] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#1e1410', palace: '#1e1410', mark: '#1e1410' },
    particles: { type: 'none', count: 0, color: '#ffffff' },
  },
  {
    id: 'spring-garden', name: '봄 정원', desc: '정자와 연못이 있는 꽃 정원',
    image: 'assets/images/boards/spring-garden.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [70, 117, 161, 207, 253, 300, 345, 390, 436], ys: [52, 95, 138, 181, 224, 267, 309, 352, 396, 441] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#282f0c', palace: '#282f0c', mark: '#282f0c' },
    particles: { type: 'petal', count: 26, color: '#ffb7cd' },
  },
  {
    id: 'steampunk', name: '스팀펑크 공방', desc: '톱니바퀴와 증기 장치의 금속판',
    image: 'assets/images/boards/steampunk.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [79, 125, 169, 214, 259, 305, 351, 396, 441], ys: [51, 94, 137, 181, 225, 269, 312, 355, 398, 441] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#eec459', palace: '#eec459', mark: '#eec459' },
    particles: { type: 'ember', count: 18, color: '#ffb347' },
  },
  {
    id: 'heaven-palace', name: '천상궁', desc: '구름 위 황금 용의 궁전',
    image: 'assets/images/boards/heaven-palace.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [65, 115, 163, 213, 262, 311, 360, 407, 455], ys: [59, 104, 148, 194, 239, 282, 326, 368, 414, 459] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#f3c55a', palace: '#f3c55a', mark: '#f3c55a' },
    particles: { type: 'star', count: 40, color: '#fff3b0' },
  },
  {
    id: 'moon-sakura', name: '달밤 벚꽃', desc: '보름달 아래 등불과 벚꽃',
    image: 'assets/images/boards/moon-sakura.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [58, 106, 154, 203, 253, 302, 351, 400, 447], ys: [58, 104, 148, 194, 238, 281, 325, 367, 412, 454] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#efd3e9', palace: '#efd3e9', mark: '#efd3e9' },
    particles: { type: 'petal', count: 36, color: '#ffb7e0' },
  },
  {
    id: 'neon-dragon', name: '네온 용봉', desc: '네온 용과 봉황의 도시',
    image: 'assets/images/boards/neon-dragon.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [50, 101, 151, 202, 254, 305, 355, 405, 456], ys: [58, 103, 148, 194, 238, 281, 325, 367, 410, 455] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#c8f5fd', palace: '#c8f5fd', mark: '#c8f5fd' },
    particles: { type: 'star', count: 40, color: '#c9a6ff' },
  },
  {
    id: 'fire-dragon', name: '화룡 성채', desc: '불타는 성과 황금 화룡',
    image: 'assets/images/boards/fire-dragon.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [65, 114, 162, 212, 261, 310, 359, 408, 457], ys: [45, 89, 134, 180, 227, 274, 321, 369, 415, 462] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#fbe464', palace: '#fbe464', mark: '#fbe464' },
    particles: { type: 'ember', count: 50, color: '#ff8a2a' },
  },
  {
    id: 'ocean-palace', name: '해저 궁전', desc: '돌고래와 산호의 바닷속',
    image: 'assets/images/boards/ocean-palace.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [58, 106, 154, 203, 253, 302, 351, 400, 449], ys: [46, 90, 134, 180, 227, 274, 321, 368, 415, 461] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#dee0d4', palace: '#dee0d4', mark: '#dee0d4' },
    particles: { type: 'bubble', count: 30, color: '#dff6ff' },
  },
  {
    id: 'fairy-forest', name: '요정의 숲', desc: '폭포와 성이 보이는 마법의 숲',
    image: 'assets/images/boards/fairy-forest.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [51, 101, 152, 203, 254, 304, 355, 405, 455], ys: [46, 90, 135, 181, 227, 274, 321, 369, 415, 462] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#f8ed95', palace: '#f8ed95', mark: '#f8ed95' },
    particles: { type: 'firefly', count: 22, color: '#ffe48a' },
  },
]);

// ===== boards_pack3.js =====
/* =========================================================
 * 장기판 팩 3 — 액자형 그림 장기판 7종 (가운데가 빈 그림에 격자를 직접 그려 넣음)
 *  - 만들기: tools/make_frame_boards.py (원본 tools/board_src/) → 격자 좌표는 아래 grid.xs / ys
 *  - fitMargin 을 1.25 이하로 둬서 기물이 작아지지 않게 (바깥 장식은 일부만 보임)
 * ========================================================= */
MJ.register('board', [
  {
    id: 'dokkaebi-market', name: '도깨비 야시장', desc: '푸른 도깨비불과 등롱이 걸린 밤 장터',
    image: 'assets/images/boards/dokkaebi-market.webp', fitMargin: 1.25,
    grid: { w: 832, h: 1248, xs: [158.1, 222.8, 287.6, 352.3, 417.0, 481.7, 546.4, 611.2, 675.9], ys: [277.3, 353.7, 430.1, 506.4, 582.8, 659.2, 735.6, 811.9, 888.3, 964.7] },
    colors: { bg: ['#181c2e', '#0d0f19'], plate: 'rgba(0,0,0,0)', line: '#ecd28c', palace: '#ecd28c', mark: '#ecd28c' },
    particles: { type: 'firefly', count: 22, color: '#8fb3ff' },
  },
  {
    id: 'royal-court', name: '궁궐 마당', desc: '해태 석상과 석등이 지키는 돌바닥 궁궐',
    image: 'assets/images/boards/royal-court.webp', fitMargin: 1.25,
    grid: { w: 832, h: 1248, xs: [139.1, 208.6, 278.0, 347.5, 417.0, 486.5, 556.0, 625.4, 694.9], ys: [290.8, 365.1, 439.4, 513.6, 587.9, 662.1, 736.4, 810.6, 884.9, 959.2] },
    colors: { bg: ['#aba69d', '#5e5b56'], plate: 'rgba(0,0,0,0)', line: '#462e1c', palace: '#462e1c', mark: '#462e1c' },
    particles: { type: 'none', count: 0, color: '#ffffff' },
  },
  {
    id: 'heaven-clouds', name: '선계 구름판', desc: '학이 나는 오색 구름 위 선계',
    image: 'assets/images/boards/heaven-clouds.webp', fitMargin: 1.25,
    grid: { w: 832, h: 1248, xs: [158.0, 222.5, 287.0, 351.5, 416.0, 480.5, 545.0, 609.5, 674.0], ys: [282.5, 358.6, 434.7, 510.8, 586.9, 663.1, 739.2, 815.3, 891.4, 967.5] },
    colors: { bg: ['#f5eee2', '#86827c'], plate: 'rgba(0,0,0,0)', line: '#78542c', palace: '#78542c', mark: '#78542c' },
    particles: { type: 'star', count: 26, color: '#fff3c4' },
  },
  {
    id: 'dragon-sea', name: '용궁 산호판', desc: '황금 용과 산호가 둘러싼 바닷속 용궁',
    image: 'assets/images/boards/dragon-sea.webp', fitMargin: 1.25,
    grid: { w: 832, h: 1248, xs: [185.8, 243.6, 301.4, 359.2, 417.0, 474.8, 532.6, 590.4, 648.2], ys: [318.1, 386.3, 454.5, 522.7, 590.9, 659.1, 727.3, 795.5, 863.7, 931.9] },
    colors: { bg: ['#a8baa6', '#5c665b'], plate: 'rgba(0,0,0,0)', line: '#184a54', palace: '#184a54', mark: '#184a54' },
    particles: { type: 'bubble', count: 24, color: '#e8fffb' },
  },
  {
    id: 'ink-scroll', name: '수묵 산수판', desc: '폭포와 소나무가 그려진 산수화 두루마리',
    image: 'assets/images/boards/ink-scroll.webp', fitMargin: 1.25,
    grid: { w: 832, h: 1248, xs: [116.4, 191.3, 266.2, 341.1, 416.0, 490.9, 565.8, 640.7, 715.6], ys: [227.3, 315.7, 404.1, 492.4, 580.8, 669.2, 757.6, 845.9, 934.3, 1022.7] },
    colors: { bg: ['#b1a694', '#615b51'], plate: 'rgba(0,0,0,0)', line: '#241e1a', palace: '#241e1a', mark: '#241e1a' },
    particles: { type: 'none', count: 0, color: '#ffffff' },
  },
  {
    id: 'lava-forge', name: '용암 대장간', desc: '모루와 사슬, 갈라진 용암의 대장간',
    image: 'assets/images/boards/lava-forge.webp', fitMargin: 1.25,
    grid: { w: 832, h: 1248, xs: [135.5, 205.6, 275.7, 345.9, 416.0, 486.1, 556.3, 626.4, 696.5], ys: [252.6, 335.4, 418.1, 500.9, 583.6, 666.4, 749.1, 831.9, 914.6, 997.4] },
    colors: { bg: ['#282523', '#161413'], plate: 'rgba(0,0,0,0)', line: '#ff9646', palace: '#ff9646', mark: '#ff9646' },
    particles: { type: 'ember', count: 26, color: '#ff8a3a' },
  },
  {
    id: 'snow-glacier', name: '설원 빙판', desc: '오로라 아래 얼어붙은 빙하 호수',
    image: 'assets/images/boards/snow-glacier.webp', fitMargin: 1.25,
    grid: { w: 832, h: 1248, xs: [139.1, 208.6, 278.0, 347.5, 417.0, 486.5, 556.0, 625.4, 694.9], ys: [297.1, 379.0, 461.0, 543.0, 625.0, 707.0, 789.0, 871.0, 953.0, 1034.9] },
    colors: { bg: ['#b9ccdf', '#65707a'], plate: 'rgba(0,0,0,0)', line: '#2c567c', palace: '#2c567c', mark: '#2c567c' },
    particles: { type: 'snow', count: 40, color: '#ffffff' },
  },
]);

// ===== boards_pack4.js =====
/* =========================================================
 * 장기판 팩 4 — 사계절 장기판 4종 (봄·여름·가을·겨울)
 *  - 그림 속 격자(칸 수·궁성이 규칙과 안 맞음)를 지우고 ownLines: true 로 선·궁성·포졸 자리를 게임이 직접 그림
 *  - 계절 환경 효과: particles.mix 로 여러 알갱이를 섞어 뿌림 (휴대폰은 MJ.LITE 로 60%만)
 * ========================================================= */
MJ.register('board', [
  {
    id: 'season-spring', name: '봄 · 벚꽃 정자', desc: '단청 기둥 사이로 벚꽃잎이 흩날리는 봄 정원',
    image: 'assets/images/boards/season-spring.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [115.0, 190.0, 265.0, 340.0, 415.0, 490.0, 565.0, 640.0, 715.0], ys: [285.4, 378.4, 471.4, 564.4, 657.4, 750.5, 843.5, 936.5, 1029.5, 1122.5] },
    colors: { bg: ['#f3dbe3', '#b8869a'], plate: 'rgba(0,0,0,0)', line: '#5a2e22', palace: '#5a2e22', mark: '#5a2e22' },
    particles: { count: 44, mix: [
      { type: 'petal', color: '#ffb8cf', w: 5 }, { type: 'petal', color: '#ffe0ea', w: 3, size: 0.8 },
      { type: 'twinkle', color: '#fff0f6', w: 1 } ] },
  },
  {
    id: 'season-summer', name: '여름 · 연꽃 호수', desc: '햇살이 반짝이는 물 위의 연꽃과 해바라기',
    image: 'assets/images/boards/season-summer.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [154.7, 230.7, 306.6, 382.6, 458.6, 534.5, 610.5, 686.5, 762.5], ys: [193.7, 292.1, 390.4, 488.8, 587.2, 685.5, 783.9, 882.3, 980.6, 1079.0] },
    colors: { bg: ['#bfe9f2', '#5aa6c4'], plate: 'rgba(0,0,0,0)', line: '#173868', palace: '#173868', mark: '#173868' },
    particles: { count: 34, mix: [
      { type: 'twinkle', color: '#fff7c4', w: 4 }, { type: 'bubble', color: '#ffffff', w: 3 },
      { type: 'firefly', color: '#c8ffb0', w: 1 } ] },
  },
  {
    id: 'season-autumn', name: '가을 · 단풍 달밤', desc: '보름달 아래 단풍과 은행잎이 떨어지는 원목판',
    image: 'assets/images/boards/season-autumn.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [86.5, 168.8, 251.1, 333.4, 415.7, 498.0, 580.3, 662.6, 744.9], ys: [230.8, 322.8, 414.8, 506.8, 598.8, 690.8, 782.8, 874.8, 966.8, 1058.9] },
    colors: { bg: ['#4a2a1a', '#1a0e08'], plate: 'rgba(0,0,0,0)', line: '#3a1c0a', palace: '#3a1c0a', mark: '#3a1c0a' },
    particles: { count: 36, mix: [
      { type: 'maple', color: '#e8452a', w: 4 }, { type: 'maple', color: '#ff8a3a', w: 2, size: 0.85 },
      { type: 'leaf', color: '#f4c63c', w: 3 }, { type: 'ember', color: '#ffd27a', w: 1 } ] },
  },
  {
    id: 'season-winter', name: '겨울 · 얼음 궁궐', desc: '오로라 아래 고드름이 맺힌 얼음 궁궐',
    image: 'assets/images/boards/season-winter.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [111.8, 187.8, 263.7, 339.7, 415.7, 491.6, 567.6, 643.6, 719.6], ys: [248.3, 331.4, 414.6, 497.7, 580.8, 663.9, 747.1, 830.2, 913.3, 996.5] },
    colors: { bg: ['#2a3a6a', '#0a1028'], plate: 'rgba(0,0,0,0)', line: '#1a2858', palace: '#1a2858', mark: '#1a2858' },
    particles: { count: 70, mix: [
      { type: 'snow', color: '#ffffff', w: 6 }, { type: 'snow', color: '#e6f4ff', w: 2, size: 1.8 },
      { type: 'twinkle', color: '#bfe6ff', w: 1 } ] },
  },
]);
