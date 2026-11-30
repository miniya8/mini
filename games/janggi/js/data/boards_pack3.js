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
