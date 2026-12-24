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
    image: 'assets/images/boards/wood.webp',
  },
  {
    id: 'ocean', name: '푸른 바다', desc: '물 위에 떠 있는 수상 장기판',
    texture: 'water',
    colors: { bg: ['#4fc3f7', '#0b5f9e'], plate: 'rgba(220,245,255,0.18)', line: '#06263f', palace: '#ffffff', mark: '#06263f' },
    deco: [], particles: { type: 'bubble', count: 30, color: '#dff6ff' },
    image: 'assets/images/boards/ocean.webp',
  },
  {
    id: 'night', name: '별빛 밤하늘', desc: '은하수 아래 고요한 한 판',
    texture: 'night',
    colors: { bg: ['#1b2350', '#05060f'], plate: 'rgba(120,140,255,0.08)', line: '#c9d3ff', palace: '#ffd86b', mark: '#c9d3ff' },
    deco: [], particles: { type: 'star', count: 60, color: '#ffffff' },
    image: 'assets/images/boards/night.webp',
  },
  {
    id: 'sakura', name: '벚꽃 정원', desc: '꽃잎이 흩날리는 봄날',
    texture: 'sakura',
    colors: { bg: ['#ffe3ec', '#f5b3c8'], plate: 'rgba(255,255,255,0.25)', line: '#6b2a43', palace: '#b8325f', mark: '#6b2a43' },
    deco: [], particles: { type: 'petal', count: 40, color: '#ffb7cd' },
    image: 'assets/images/boards/sakura.webp',
  },
]);

// ===== boards_pack2.js =====
/* =========================================================
 * 장기판 팩 2 — 정사각 이미지 장기판 12종
 * grid.xs = 세로줄 9개의 x 좌표, grid.ys = 가로줄 10개의 y 좌표 (이미지 픽셀)
 * 그림마다 격자 간격이 조금씩 달라서 줄마다 위치를 따로 적어 둠
 * v4.7: 그림에 그려진 격자가 규칙과 안 맞는 판이 많아서(세로줄 7·11개, 궁성 빠짐 등) 그림 속 선을 지우고
 *       ownLines: true 로 선·궁성·포졸 자리를 게임이 직접 그림
 * v4.79: 그림에 남아 있던 옛 격자 흔적을 지우고(tools/board_clean_v479.py) 줄 간격을 똑같이 맞춤, halo 로 선을 또렷하게
 * ========================================================= */
MJ.register('board', [
  {
    id: 'dragon-wood', name: '용문 원목판', desc: '황동 장식과 용 문양이 새겨진 원목판',
    image: 'assets/images/boards/dragon-wood.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [81.0, 125.9, 170.8, 215.6, 260.5, 305.4, 350.2, 395.1, 440.0], ys: [50.0, 95.2, 140.4, 185.7, 230.9, 276.1, 321.3, 366.6, 411.8, 457.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#2a1405', palace: '#2a1405', mark: '#2a1405', halo: '#ffe9bd' },
    particles: { type: 'none', count: 0, color: '#f3e0b0' },
  },
  {
    id: 'sakura-valley', name: '벚꽃 계곡', desc: '폭포와 누각이 보이는 봄 계곡',
    image: 'assets/images/boards/sakura-valley.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [64.0, 111.1, 158.2, 205.4, 252.5, 299.6, 346.8, 393.9, 441.0], ys: [50.0, 95.7, 141.3, 187.0, 232.7, 278.3, 324.0, 369.7, 415.3, 461.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#22304f', palace: '#22304f', mark: '#22304f', halo: '#ffffff' },
    particles: { type: 'petal', count: 30, color: '#ffc2d6' },
  },
  {
    id: 'cyber-holo', name: '사이버 홀로그램', desc: '푸른 빛 격자의 미래 전술판',
    image: 'assets/images/boards/cyber-holo.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [56.0, 104.9, 153.8, 202.6, 251.5, 300.4, 349.2, 398.1, 447.0], ys: [55.0, 99.4, 143.9, 188.3, 232.8, 277.2, 321.7, 366.1, 410.6, 455.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#62ecf9', palace: '#62ecf9', mark: '#62ecf9', halo: '#02101f' },
    particles: { type: 'star', count: 30, color: '#7fe7ff' },
  },
  {
    id: 'stone-dragon', name: '석조 쌍룡판', desc: '두 마리 용이 지키는 돌판',
    image: 'assets/images/boards/stone-dragon.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [89.0, 131.9, 174.8, 217.6, 260.5, 303.4, 346.2, 389.1, 432.0], ys: [53.0, 96.1, 139.2, 182.3, 225.4, 268.6, 311.7, 354.8, 397.9, 441.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#1e1410', palace: '#1e1410', mark: '#1e1410', halo: '#f4efe6' },
    particles: { type: 'none', count: 0, color: '#ffffff' },
  },
  {
    id: 'spring-garden', name: '봄 정원', desc: '정자와 연못이 있는 꽃 정원',
    image: 'assets/images/boards/spring-garden.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [70.0, 115.8, 161.5, 207.2, 253.0, 298.8, 344.5, 390.2, 436.0], ys: [52.0, 95.2, 138.4, 181.7, 224.9, 268.1, 311.3, 354.6, 397.8, 441.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#282f0c', palace: '#282f0c', mark: '#282f0c', halo: '#f4ffd0' },
    particles: { type: 'petal', count: 26, color: '#ffb7cd' },
  },
  {
    id: 'steampunk', name: '스팀펑크 공방', desc: '톱니바퀴와 증기 장치의 금속판',
    image: 'assets/images/boards/steampunk.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [79.0, 124.2, 169.5, 214.8, 260.0, 305.2, 350.5, 395.8, 441.0], ys: [51.0, 94.3, 137.7, 181.0, 224.3, 267.7, 311.0, 354.3, 397.7, 441.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#eec459', palace: '#eec459', mark: '#eec459', halo: '#140d04' },
    particles: { type: 'ember', count: 18, color: '#ffb347' },
  },
  {
    id: 'heaven-palace', name: '천상궁', desc: '구름 위 황금 용의 궁전',
    image: 'assets/images/boards/heaven-palace.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [65.0, 113.8, 162.5, 211.2, 260.0, 308.8, 357.5, 406.2, 455.0], ys: [59.0, 103.4, 147.9, 192.3, 236.8, 281.2, 325.7, 370.1, 414.6, 459.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#ffdc7a', palace: '#ffdc7a', mark: '#ffdc7a', halo: '#3a1c08' },
    particles: { type: 'star', count: 40, color: '#fff3b0' },
  },
  {
    id: 'moon-sakura', name: '달밤 벚꽃', desc: '보름달 아래 등불과 벚꽃',
    image: 'assets/images/boards/moon-sakura.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [58.0, 106.6, 155.2, 203.9, 252.5, 301.1, 349.8, 398.4, 447.0], ys: [58.0, 102.0, 146.0, 190.0, 234.0, 278.0, 322.0, 366.0, 410.0, 454.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#efd3e9', palace: '#efd3e9', mark: '#efd3e9', halo: '#140a30' },
    particles: { type: 'petal', count: 36, color: '#ffb7e0' },
  },
  {
    id: 'neon-dragon', name: '네온 용봉', desc: '네온 용과 봉황의 도시',
    image: 'assets/images/boards/neon-dragon.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [50.0, 100.8, 151.5, 202.2, 253.0, 303.8, 354.5, 405.2, 456.0], ys: [58.0, 102.1, 146.2, 190.3, 234.4, 278.6, 322.7, 366.8, 410.9, 455.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#c8f5fd', palace: '#c8f5fd', mark: '#c8f5fd', halo: '#050822' },
    particles: { type: 'star', count: 40, color: '#c9a6ff' },
  },
  {
    id: 'fire-dragon', name: '화룡 성채', desc: '불타는 성과 황금 화룡',
    image: 'assets/images/boards/fire-dragon.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [65.0, 114.0, 163.0, 212.0, 261.0, 310.0, 359.0, 408.0, 457.0], ys: [45.0, 91.3, 137.7, 184.0, 230.3, 276.7, 323.0, 369.3, 415.7, 462.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#fbe464', palace: '#fbe464', mark: '#fbe464', halo: '#260404' },
    particles: { type: 'ember', count: 50, color: '#ff8a2a' },
  },
  {
    id: 'ocean-palace', name: '해저 궁전', desc: '돌고래와 산호의 바닷속',
    image: 'assets/images/boards/ocean-palace.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 506, h: 509, xs: [58.0, 106.9, 155.8, 204.6, 253.5, 302.4, 351.2, 400.1, 449.0], ys: [46.0, 92.1, 138.2, 184.3, 230.4, 276.6, 322.7, 368.8, 414.9, 461.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#dee0d4', palace: '#dee0d4', mark: '#dee0d4', halo: '#04243c' },
    particles: { type: 'bubble', count: 30, color: '#dff6ff' },
  },
  {
    id: 'fairy-forest', name: '요정의 숲', desc: '폭포와 성이 보이는 마법의 숲',
    image: 'assets/images/boards/fairy-forest.webp', fitMargin: 0.75, ownLines: true,
    grid: { w: 509, h: 509, xs: [51.0, 101.5, 152.0, 202.5, 253.0, 303.5, 354.0, 404.5, 455.0], ys: [46.0, 92.2, 138.4, 184.7, 230.9, 277.1, 323.3, 369.6, 415.8, 462.0] },
    colors: { bg: ['#1b1626', '#0d0a14'], plate: 'rgba(0,0,0,0)', line: '#f8ed95', palace: '#f8ed95', mark: '#f8ed95', halo: '#141030' },
    particles: { type: 'firefly', count: 22, color: '#ffe48a' },
  },
]);

// ===== boards_pack3.js =====
/* =========================================================
 * 장기판 팩 3 — 액자형 그림 장기판 7종 (가운데가 빈 그림에 격자를 직접 그려 넣음)
 *  - 만들기: tools/make_frame_boards.py (원본 tools/board_src/) → 격자 좌표는 아래 grid.xs / ys
 *  - v4.79: 선이 구워진 그림 대신 선 없는 원본을 쓰고 ownLines 로 게임이 선을 그림 (바깥 겹테두리가 줄 하나 더 있는 것처럼 보이던 것 고침)
 *  - fitMargin 을 1.25 이하로 둬서 기물이 작아지지 않게 (바깥 장식은 일부만 보임)
 * ========================================================= */
MJ.register('board', [
  {
    id: 'dokkaebi-market', name: '도깨비 야시장', desc: '푸른 도깨비불과 등롱이 걸린 밤 장터',
    image: 'assets/images/boards/dokkaebi-market.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [158.1, 222.8, 287.6, 352.3, 417.0, 481.7, 546.4, 611.2, 675.9], ys: [277.3, 353.7, 430.1, 506.4, 582.8, 659.2, 735.6, 811.9, 888.3, 964.7] },
    colors: { bg: ['#181c2e', '#0d0f19'], plate: 'rgba(0,0,0,0)', line: '#ecd28c', palace: '#ecd28c', mark: '#ecd28c', halo: '#04060f' },
    particles: { type: 'firefly', count: 22, color: '#8fb3ff' },
  },
  {
    id: 'royal-court', name: '궁궐 마당', desc: '해태 석상과 석등이 지키는 돌바닥 궁궐',
    image: 'assets/images/boards/royal-court.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [139.1, 208.6, 278.0, 347.5, 417.0, 486.5, 556.0, 625.4, 694.9], ys: [290.8, 365.1, 439.4, 513.6, 587.9, 662.1, 736.4, 810.6, 884.9, 959.2] },
    colors: { bg: ['#aba69d', '#5e5b56'], plate: 'rgba(0,0,0,0)', line: '#462e1c', palace: '#462e1c', mark: '#462e1c', halo: '#f6f1e8' },
    particles: { type: 'none', count: 0, color: '#ffffff' },
  },
  {
    id: 'heaven-clouds', name: '선계 구름판', desc: '학이 나는 오색 구름 위 선계',
    image: 'assets/images/boards/heaven-clouds.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [158.0, 222.5, 287.0, 351.5, 416.0, 480.5, 545.0, 609.5, 674.0], ys: [282.5, 358.6, 434.7, 510.8, 586.9, 663.1, 739.2, 815.3, 891.4, 967.5] },
    colors: { bg: ['#f5eee2', '#86827c'], plate: 'rgba(0,0,0,0)', line: '#78542c', palace: '#78542c', mark: '#78542c', halo: '#fffaf0' },
    particles: { type: 'star', count: 26, color: '#fff3c4' },
  },
  {
    id: 'dragon-sea', name: '용궁 산호판', desc: '황금 용과 산호가 둘러싼 바닷속 용궁',
    image: 'assets/images/boards/dragon-sea.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [185.8, 243.6, 301.4, 359.2, 417.0, 474.8, 532.6, 590.4, 648.2], ys: [318.1, 386.3, 454.5, 522.7, 590.9, 659.1, 727.3, 795.5, 863.7, 931.9] },
    colors: { bg: ['#a8baa6', '#5c665b'], plate: 'rgba(0,0,0,0)', line: '#184a54', palace: '#184a54', mark: '#184a54', halo: '#e4fff8' },
    particles: { type: 'bubble', count: 24, color: '#e8fffb' },
  },
  {
    id: 'ink-scroll', name: '수묵 산수판', desc: '폭포와 소나무가 그려진 산수화 두루마리',
    image: 'assets/images/boards/ink-scroll.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [116.4, 191.3, 266.2, 341.1, 416.0, 490.9, 565.8, 640.7, 715.6], ys: [227.3, 315.7, 404.1, 492.4, 580.8, 669.2, 757.6, 845.9, 934.3, 1022.7] },
    colors: { bg: ['#b1a694', '#615b51'], plate: 'rgba(0,0,0,0)', line: '#241e1a', palace: '#241e1a', mark: '#241e1a', halo: '#fbf3e0' },
    particles: { type: 'none', count: 0, color: '#ffffff' },
  },
  {
    id: 'lava-forge', name: '용암 대장간', desc: '모루와 사슬, 갈라진 용암의 대장간',
    image: 'assets/images/boards/lava-forge.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [135.5, 205.6, 275.7, 345.9, 416.0, 486.1, 556.3, 626.4, 696.5], ys: [252.6, 335.4, 418.1, 500.9, 583.6, 666.4, 749.1, 831.9, 914.6, 997.4] },
    colors: { bg: ['#282523', '#161413'], plate: 'rgba(0,0,0,0)', line: '#ff9646', palace: '#ff9646', mark: '#ff9646', halo: '#120602' },
    particles: { type: 'ember', count: 26, color: '#ff8a3a' },
  },
  {
    id: 'snow-glacier', name: '설원 빙판', desc: '오로라 아래 얼어붙은 빙하 호수',
    image: 'assets/images/boards/snow-glacier.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [139.1, 208.6, 278.0, 347.5, 417.0, 486.5, 556.0, 625.4, 694.9], ys: [297.1, 379.0, 461.0, 543.0, 625.0, 707.0, 789.0, 871.0, 953.0, 1034.9] },
    colors: { bg: ['#b9ccdf', '#65707a'], plate: 'rgba(0,0,0,0)', line: '#2c567c', palace: '#2c567c', mark: '#2c567c', halo: '#f4fbff' },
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
    grid: { w: 832, h: 1248, xs: [112.0, 188.0, 264.0, 340.0, 416.0, 492.0, 568.0, 644.0, 720.0], ys: [193.7, 292.1, 390.4, 488.8, 587.2, 685.5, 783.9, 882.3, 980.6, 1079.0] },
    colors: { bg: ['#bfe9f2', '#5aa6c4'], plate: 'rgba(0,0,0,0)', line: '#173868', palace: '#173868', mark: '#173868' },
    particles: { count: 34, mix: [
      { type: 'twinkle', color: '#fff7c4', w: 4 }, { type: 'bubble', color: '#ffffff', w: 3 },
      { type: 'firefly', color: '#c8ffb0', w: 1 } ] },
  },
  {
    id: 'season-autumn', name: '가을 · 단풍 달밤', desc: '보름달 아래 단풍과 은행잎이 떨어지는 원목판',
    image: 'assets/images/boards/season-autumn.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [120.0, 194.0, 268.0, 342.0, 416.0, 490.0, 564.0, 638.0, 712.0], ys: [284.0, 364.7, 445.3, 526.0, 606.7, 687.3, 768.0, 848.7, 929.3, 1010.0] },
    colors: { bg: ['#4a2a1a', '#1a0e08'], plate: 'rgba(0,0,0,0)', line: '#3a1c0a', palace: '#3a1c0a', mark: '#3a1c0a' },
    particles: { count: 36, mix: [
      { type: 'maple', color: '#e8452a', w: 4 }, { type: 'maple', color: '#ff8a3a', w: 2, size: 0.85 },
      { type: 'leaf', color: '#f4c63c', w: 3 }, { type: 'ember', color: '#ffd27a', w: 1 } ] },
  },
  {
    id: 'season-winter', name: '겨울 · 얼음 궁궐', desc: '오로라 아래 고드름이 맺힌 얼음 궁궐',
    image: 'assets/images/boards/season-winter.webp', fitMargin: 1.25, ownLines: true,
    grid: { w: 832, h: 1248, xs: [140.0, 209.0, 278.0, 347.0, 416.0, 485.0, 554.0, 623.0, 692.0], ys: [270.0, 348.3, 426.7, 505.0, 583.3, 661.7, 740.0, 818.3, 896.7, 975.0] },
    colors: { bg: ['#2a3a6a', '#0a1028'], plate: 'rgba(0,0,0,0)', line: '#1a2858', palace: '#1a2858', mark: '#1a2858' },
    particles: { count: 70, mix: [
      { type: 'snow', color: '#ffffff', w: 6 }, { type: 'snow', color: '#e6f4ff', w: 2, size: 1.8 },
      { type: 'twinkle', color: '#bfe6ff', w: 1 } ] },
  },
]);

// ===== boards_pack5.js =====
/* =========================================================
 * 장기판 팩 5 — 사용자가 만든 장기판 7종 (v4.44)
 *  - 선·궁성·포졸 자리는 ownLines 로 게임이 그림. halo = 선 둘레 테두리(밝은 판은 흰색, 어두운 판은 검정) → 강 띠·무늬 위에서도 선이 또렷함
 *  - showFrame: 테두리 그림이 살짝 보이도록 격자 바깥 여백을 조금 넓힘 / shade: 기물 밑 바탕 그늘 세기
 *  - 움직이는 효과는 js/ui/boardfx.js
 * ========================================================= */
MJ.register('board', [
  {
    id: 'circuit', name: '회로 기판', desc: '전기 신호가 선을 따라 흐르는 초정밀 회로판',
    image: 'assets/images/boards/circuit.webp', fitMargin: 1.25, showFrame: 0.56, calmK: 0.3, ownLines: true, shade: 0.5,
    grid: { w: 832, h: 1248, xs: [95.0, 175.5, 256.0, 336.5, 417.0, 497.5, 578.0, 658.5, 739.0], ys: [131.2, 242.8, 354.2, 465.8, 577.2, 688.8, 800.2, 911.8, 1023.2, 1134.8] },
    colors: { bg: ['#1a2438', '#05080f'], plate: 'rgba(0,0,0,0)', line: '#a8f0ff', palace: '#a8f0ff', mark: '#a8f0ff', halo: '#02060f', glow: '#3ab0ff' },
    particles: { count: 8, mix: [{ type: 'twinkle', color: '#8ff0ff', w: 1 }] },
  },
  {
    id: 'sky-whale', name: '하늘 고래 마을', desc: '구름 위를 나는 고래 등의 작은 마을과 강',
    image: 'assets/images/boards/sky-whale.webp', fitMargin: 1.25, showFrame: 0.56, calmK: 0.3, ownLines: true, shade: 0.45,
    grid: { w: 832, h: 1248, xs: [102.0, 180.5, 259.0, 337.5, 416.0, 494.5, 573.0, 651.5, 730.0], ys: [215.5, 306.5, 397.5, 488.5, 579.5, 670.5, 761.5, 852.5, 943.5, 1034.5] },
    colors: { bg: ['#e0a0a8', '#5a78a8'], plate: 'rgba(0,0,0,0)', line: '#fffbe8', palace: '#fffbe8', mark: '#fffbe8', halo: '#0c1c34' },
    particles: { count: 16, mix: [{ type: 'twinkle', color: '#fff6d8', w: 2 }, { type: 'firefly', color: '#ffd27a', w: 1 }] },
  },
  {
    id: 'moon-base', name: '달 기지', desc: '지구빛이 비치는 협곡을 사이에 둔 달 탐사 기지',
    image: 'assets/images/boards/moon-base.webp', fitMargin: 1.25, showFrame: 0.56, calmK: 0.3, ownLines: true, shade: 0.5,
    grid: { w: 832, h: 1248, xs: [92, 173, 254, 335, 416, 497, 578, 659, 740], ys: [141.0, 251.0, 361.0, 471.0, 581.0, 691.0, 801.0, 911.0, 1021.0, 1131.0] },
    colors: { bg: ['#0a0c12', '#05060a'], plate: 'rgba(0,0,0,0)', line: '#0e1c33', palace: '#0e1c33', mark: '#0e1c33', halo: '#ffffff' },
    particles: { count: 8, mix: [{ type: 'twinkle', color: '#ffffff', w: 1 }] },
  },
  {
    id: 'sketchbook', name: '화가의 스케치북', desc: '연필 낙서가 저절로 그려지는 수채화 종이',
    image: 'assets/images/boards/sketchbook.webp', fitMargin: 1.25, showFrame: 0.56, calmK: 0.3, ownLines: true, shade: 0.42,
    grid: { w: 832, h: 1248, xs: [108.5, 187.0, 265.5, 344.0, 422.5, 501.0, 579.5, 658.0, 736.5], ys: [182.5, 287.5, 392.5, 497.5, 602.5, 707.5, 812.5, 917.5, 1022.5, 1127.5] },
    colors: { bg: ['#4a2e1c', '#2a180e'], plate: 'rgba(0,0,0,0)', line: '#24253a', palace: '#24253a', mark: '#24253a', halo: '#ffffff' },
    particles: { count: 4, mix: [{ type: 'twinkle', color: '#ffffff', w: 1 }] },
  },
  {
    id: 'arcade', name: '추억의 오락실', desc: '네온 불빛이 켜진 도트 바다 오락기',
    image: 'assets/images/boards/arcade.webp', fitMargin: 1.25, showFrame: 0.56, calmK: 0.3, ownLines: true, shade: 0.5,
    grid: { w: 832, h: 1248, xs: [88, 170, 252, 334, 416, 498, 580, 662, 744], ys: [198.2, 294.4, 390.8, 487.1, 583.4, 679.6, 776.0, 872.2, 968.5, 1064.8] },
    colors: { bg: ['#1a1030', '#05040c'], plate: 'rgba(0,0,0,0)', line: '#8ffcff', palace: '#8ffcff', mark: '#8ffcff', halo: '#05021a', glow: '#2ad8ff' },
    particles: { count: 10, mix: [{ type: 'firefly', color: '#ff8af0', w: 1 }] },
  },
  {
    id: 'billiard', name: '심야 당구장', desc: '조명 아래 남색 천을 깐 고급 당구대',
    image: 'assets/images/boards/billiard.webp', fitMargin: 1.25, showFrame: 0.56, calmK: 0.3, ownLines: true, shade: 0.5,
    grid: { w: 832, h: 1248, xs: [94.5, 175.0, 255.5, 336.0, 416.5, 497.0, 577.5, 658.0, 738.5], ys: [141.0, 251.0, 361.0, 471.0, 581.0, 691.0, 801.0, 911.0, 1021.0, 1131.0] },
    colors: { bg: ['#3a1210', '#0a0608'], plate: 'rgba(0,0,0,0)', line: '#ffe6a6', palace: '#ffe6a6', mark: '#ffe6a6', halo: '#02050f' },
    particles: { count: 8, mix: [{ type: 'twinkle', color: '#ffe6a6', w: 1 }] },
  },
  {
    id: 'fossil', name: '화석 발굴 현장', desc: '모래바람 속 잠든 공룡의 뼈를 찾는 발굴터',
    image: 'assets/images/boards/fossil.webp', fitMargin: 1.25, showFrame: 0.56, calmK: 0.3, ownLines: true, shade: 0.45,
    grid: { w: 832, h: 1248, xs: [120, 196, 272, 348, 424, 500, 576, 652, 728], ys: [224.5, 319.5, 414.5, 509.5, 604.5, 699.5, 794.5, 889.5, 984.5, 1079.5] },
    colors: { bg: ['#b89468', '#4a4a50'], plate: 'rgba(0,0,0,0)', line: '#3a1c08', palace: '#3a1c08', mark: '#3a1c08', halo: '#fff3d8' },
    particles: { count: 6, mix: [{ type: 'twinkle', color: '#fff0c8', w: 1 }] },
  },
]);
