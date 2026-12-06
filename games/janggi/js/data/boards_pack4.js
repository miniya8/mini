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
