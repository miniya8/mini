/* =========================================================
 * v4.42 날짜·시간 테마 — 메인 화면과 판 분위기가 오늘 날짜와 지금 시간에 맞게 자동으로 바뀜
 *  - 명절·기념일: 크리스마스 · 새해 · 설날 · 정월대보름 · 밸런타인 · 화이트데이 · 어린이날 · 단오 · 칠석 · 추석 · 한글날 · 핼러윈 · 빼빼로데이
 *    (설날·추석 등 음력 날짜는 기기의 한국 음력 달력으로 계산 → 해마다 고칠 필요 없음)
 *  - 평소에는 계절(봄·여름·가을·겨울) 분위기 + 시간대(새벽·아침·낮·노을·밤) 빛깔
 *  - 꾸미기 › 효과 탭에서 끄거나 원하는 테마로 고정 (settings.festa · settings.festaTime)
 *  - 판에서는 선·기물 아래 층에만 그림. 판 분위기(날씨)를 직접 고른 사람은 그 설정이 우선
 * 테마 추가: LIST 에 한 줄
 * ========================================================= */
MJ.Festa = (function () {
  const S = () => MJ.Store.get().settings;
  /* when(월, 일, 음력월, 음력일) · deco 윗줄 장식 · fall 메인 화면에 흩날리는 것 · board 판 위 입자 · tint 메인 화면 빛깔 */
  const LIST = [
    { id: 'xmas', name: '크리스마스', icon: '🎄', when: (m, d) => m === 12 && d >= 15 && d <= 26, deco: 'bulbs', cols: ['#ff4a5a', '#4ddf7a', '#ffd84a', '#5ab8ff'], fall: { k: 'snow', n: 46, emo: ['🎁', '❄️', '🔔'], en: 5 }, board: { type: 'snow', count: 60, color: '#ffffff' }, tint: 'rgba(160,20,40,.10)', msg: '메리 크리스마스! 오늘은 눈 내리는 장기판이에요' },
    { id: 'newyear', name: '새해', icon: '🎊', when: (m, d) => (m === 12 && d >= 30) || (m === 1 && d <= 3), deco: 'bulbs', cols: ['#ffd84a', '#ffffff', '#ffb040'], fall: { k: 'confetti', n: 30, emo: ['🎊', '✨'], en: 5 }, board: { type: 'twinkle', count: 46, color: '#ffd34d' }, tint: 'rgba(255,190,60,.10)', msg: '새해 복 많이 받으세요! 새해 첫 판 어때요?' },
    { id: 'seollal', name: '설날', icon: '🏮', lunar: 1, when: (m, d, lm, ld, n) => (lm === 1 && ld <= 3) || (n && n[0] === 1 && n[1] === 1), deco: 'lanterns', cols: ['#e0303a', '#2a6ae0'], fall: { k: 'petal', n: 18, col: '#ffc2d6', emo: ['🪁', '🧧', '🎍'], en: 5 }, board: { type: 'twinkle', count: 44, color: '#ffd34d' }, tint: 'rgba(200,40,40,.10)', msg: '즐거운 설날! 세배하고 장기 한 판 두세요' },
    { id: 'boreum', name: '정월대보름', icon: '🌕', lunar: 1, when: (m, d, lm, ld) => lm === 1 && ld >= 14 && ld <= 15, deco: 'moon', cols: ['#ffe9a0'], fall: { k: 'ember', n: 20, emo: ['🥜', '🌰'], en: 4 }, board: { type: 'ember', count: 30, color: '#ffb040' }, tint: 'rgba(20,30,90,.22)', msg: '정월대보름! 보름달 보며 소원을 빌어 보세요' },
    { id: 'valentine', name: '밸런타인데이', icon: '💝', when: (m, d) => m === 2 && d >= 13 && d <= 14, deco: 'hearts', cols: ['#ff5a9a', '#ffb0d0', '#ff3a5a'], fall: { k: 'heart', n: 22, emo: ['🍫', '💝'], en: 5 }, board: { type: 'petal', count: 28, color: '#ff8ab8' }, tint: 'rgba(255,80,140,.12)', msg: '달콤한 밸런타인데이! 초콜릿 걸고 한 판?' },
    { id: 'white', name: '화이트데이', icon: '🍬', when: (m, d) => m === 3 && d >= 13 && d <= 14, deco: 'hearts', cols: ['#ffffff', '#bfe0ff', '#ffd0e8'], fall: { k: 'heart', n: 18, emo: ['🍬', '🍭'], en: 6 }, board: { type: 'twinkle', count: 36, color: '#ffffff' }, tint: 'rgba(200,220,255,.12)', msg: '화이트데이! 사탕 하나 드시고 두세요' },
    { id: 'kids', name: '어린이날', icon: '🎈', when: (m, d) => m === 5 && d >= 4 && d <= 5, deco: 'flags', cols: ['#ff5a5a', '#ffd84a', '#5adf7a', '#5ab8ff', '#c08aff'], fall: { k: 'confetti', n: 22, emo: ['🎈', '🪁', '🍭'], en: 7, up: 1 }, board: { type: 'bubble', count: 24, color: '#ffe0f0' }, tint: 'rgba(120,200,255,.10)', msg: '어린이날! 오늘은 무르기도 너그럽게' },
    { id: 'dano', name: '단오', icon: '🌿', lunar: 1, when: (m, d, lm, ld) => lm === 5 && ld === 5, deco: 'flags', cols: ['#3aa05a', '#ffd84a', '#e04a4a', '#3a6ae0'], fall: { k: 'petal', n: 22, col: '#b8f0a0', emo: ['🪭', '🌿'], en: 4 }, board: { type: 'leaf', count: 22, color: '#9ad06a' }, tint: 'rgba(40,140,70,.12)', msg: '단오예요! 부채 하나 들고 시원하게 한 판' },
    { id: 'chilseok', name: '칠석', icon: '🌌', lunar: 1, when: (m, d, lm, ld) => lm === 7 && ld === 7, deco: 'moon', cols: ['#bfe0ff'], fall: { k: 'star', n: 26, emo: ['🐦‍⬛', '✨'], en: 5 }, board: { type: 'star', count: 40, color: '#dfeaff' }, tint: 'rgba(30,30,100,.25)', msg: '칠석! 견우와 직녀도 오늘은 만난대요' },
    { id: 'chuseok', name: '추석', icon: '🌕', lunar: 1, when: (m, d, lm, ld) => lm === 8 && ld >= 14 && ld <= 16, deco: 'moon', lanterns: 1, cols: ['#ffe08a', '#e0703a'], fall: { k: 'maple', n: 18, emo: ['🌾', '🍡', '🐇'], en: 5 }, board: { type: 'maple', count: 20, color: '#ff8a3a' }, tint: 'rgba(150,80,20,.16)', msg: '풍성한 한가위! 송편 먹고 장기 한 판 두세요' },
    { id: 'hangul', name: '한글날', icon: '📜', when: (m, d) => m === 10 && d === 9, deco: 'flags', cols: ['#ffffff', '#e0c890', '#3a6ae0'], fall: { k: 'hangul', n: 26 }, board: { type: 'twinkle', count: 30, color: '#fff3d0' }, tint: 'rgba(120,90,40,.14)', msg: '한글날이에요! ㄱㄴㄷㄹ 글자가 내려와요' },
    { id: 'halloween', name: '핼러윈', icon: '🎃', when: (m, d) => m === 10 && d >= 25, deco: 'bats', cols: ['#ff8a2a', '#8a4aff'], fall: { k: 'ember', n: 24, emo: ['🎃', '👻', '🦇', '🍬'], en: 7 }, board: { type: 'ember', count: 34, color: '#ff8a2a' }, tint: 'rgba(60,10,90,.28)', msg: '핼러윈이에요! 과자를 안 주면 장군이다!' },
    { id: 'pepero', name: '빼빼로데이', icon: '🥢', when: (m, d) => m === 11 && d >= 10 && d <= 11, deco: 'hearts', cols: ['#ff5a7a', '#8a4a2a', '#ffd0a0'], fall: { k: 'stick', n: 20, emo: ['💌'], en: 3 }, board: { type: 'petal', count: 22, color: '#ffb0c0' }, tint: 'rgba(160,60,40,.12)', msg: '빼빼로데이! 진 사람이 빼빼로 사기?' },
  ];
  const SEASON = {
    spring: { id: 'spring', name: '봄', icon: '🌸', season: 1, fall: { k: 'petal', n: 14, col: '#ffc2d6' }, msg: '벚꽃 날리는 봄날, 장기 두기 좋은 날이에요' },
    summer: { id: 'summer', name: '여름', icon: '🌻', season: 1, fall: { k: 'bubble', n: 16 }, msg: '시원한 여름날, 수박 먹으며 한 판 어때요?' },
    autumn: { id: 'autumn', name: '가을', icon: '🍁', season: 1, fall: { k: 'maple', n: 14 }, msg: '단풍 드는 가을, 천천히 한 수 두어 보세요' },
    winter: { id: 'winter', name: '겨울', icon: '❄️', season: 1, fall: { k: 'snow', n: 30 }, msg: '눈 내리는 겨울, 따뜻한 방에서 장기 한 판!' },
  };
  const TIME = {
    dawn: { id: 'dawn', name: '새벽', icon: '🌅', top: 'rgba(40,40,100,.34)', bot: 'rgba(255,150,130,.20)', fly: 0.5, star: 0.4, base: 0 },
    morning: { id: 'morning', name: '아침', icon: '☀️', top: 'rgba(255,225,160,.14)', bot: 'rgba(255,255,255,0)', fly: 0, star: 0, base: 0 },
    day: { id: 'day', name: '낮', icon: '🌤️', top: 'rgba(160,215,255,.10)', bot: 'rgba(255,255,255,0)', fly: 0, star: 0, base: 0 },
    dusk: { id: 'dusk', name: '노을', icon: '🌇', top: 'rgba(120,40,90,.26)', bot: 'rgba(255,130,50,.26)', fly: 0.5, star: 0.1, base: 0.5 },
    night: { id: 'night', name: '밤', icon: '🌙', top: 'rgba(8,12,50,.46)', bot: 'rgba(16,16,56,.26)', fly: 1, star: 1, base: 0.8 },
  };
  let dangi = null;
  function lunar(dt) {
    try { dangi = dangi || new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric' }); if (!/dangi/.test(dangi.resolvedOptions().calendar)) return [0, 0];
      const o = {}; dangi.formatToParts(dt).forEach(p => { o[p.type] = p.value; }); if (/bis/i.test(o.month)) return [0, 0];   // 윤달은 명절 아님
      return [+o.month || 0, +o.day || 0]; } catch (e) { return [0, 0]; }
  }
  function pickFor(dt) {
    const m = dt.getMonth() + 1, d = dt.getDate(), [lm, ld] = lunar(dt), next = lunar(new Date(dt.getFullYear(), dt.getMonth(), d + 1, 12));
    return LIST.find(t => t.lunar && t.when(m, d, lm, ld, next)) || LIST.find(t => !t.lunar && t.when(m, d)) || SEASON[m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'];
  }
  const timeFor = h => TIME[h < 4 ? 'night' : h < 7 ? 'dawn' : h < 11 ? 'morning' : h < 17 ? 'day' : h < 20 ? 'dusk' : 'night'];
  let key = '', cur = null;
  /* 지금 테마: { theme, time } · 꺼져 있으면 null */
  function now() {
    const s = S(), v = s.festa || 'auto'; if (v === 'off') return null;
    const d = new Date(), k = v + '|' + (s.festaTime || 'auto') + '|' + d.toDateString() + d.getHours();
    if (k !== key) { key = k; cur = { theme: v === 'auto' ? pickFor(d) : LIST.find(t => t.id === v) || SEASON[v] || pickFor(d), time: TIME[s.festaTime] || timeFor(d.getHours()) }; }
    return cur;
  }
  const greet = () => { const n = now(); return n ? `${n.theme.icon} ${n.theme.msg}` : '💡 꾸미기에서 기물 스킨과 장기판을 바꿔 보세요!'; };
  /* 판 위 입자: 명절일 때만, 판 분위기가 '판 기본'일 때만 */
  const boardParticles = () => { const n = now(); return n && n.theme.board ? n.theme.board : null; };
  const baseT = () => { const n = now(); return n ? n.time.base : 0; };

  /* ---------- 그림 도우미 ---------- */
  const R = (a, b) => a + Math.random() * (b - a), pk = a => a[(Math.random() * a.length) | 0], spr = new Map();
  function sprite(kind, col) {   // 작은 그림을 미리 그려 두고 찍기
    const k = kind + '|' + (col || ''); let c = spr.get(k); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (kind === 'emo') { g.font = '44px sans-serif'; g.fillText(col, 0, 3); }
    else if (kind === 'hangul') { g.font = '900 42px "Nanum Brush Script","Noto Serif KR",serif'; g.fillStyle = 'rgba(30,20,10,.55)'; g.fillText(col, 2, 4); g.fillStyle = '#fff6dc'; g.fillText(col, 0, 2); }
    else if (kind === 'snow') { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 28); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill(); }
    else if (kind === 'ember') { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 28); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.35, col || '#ff9a3a'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill(); }
    else if (kind === 'heart') { g.fillStyle = col; g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-34, -4, -18, -28, 0, -10); g.bezierCurveTo(18, -28, 34, -4, 0, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-10, -9, 5, 3.5, -0.6, 0, 7); g.fill(); }
    else if (kind === 'star') { g.fillStyle = col || '#eaf2ff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 26; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
    else if (kind === 'bubble') { g.strokeStyle = 'rgba(210,240,255,.9)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.stroke(); g.fillStyle = 'rgba(200,235,255,.14)'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-9, -10, 5, 3.5, -0.7, 0, 7); g.fill(); }
    else if (kind === 'maple') { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : [28, 25, 18, 18, 25][i / 2]; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 30); g.stroke(); }
    else if (kind === 'stick') { g.rotate(0.5); g.fillStyle = '#e8b878'; g.fillRect(-3, -28, 6, 56); g.fillStyle = col; g.beginPath(); g.roundRect ? g.roundRect(-4.5, -29, 9, 42, 4) : g.rect(-4.5, -29, 9, 42); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) g.fillRect(-3, -24 + i * 8, 4, 2); }
    else { g.fillStyle = col; g.fillRect(-14, -8, 28, 16); }
    spr.set(k, c); return c;
  }
  const JAMO = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ', 'ㅏ', 'ㅓ', 'ㅗ', 'ㅜ'];
  function imgFor(F, th) {
    switch (F.k) { case 'confetti': return sprite('conf', pk(th.cols)); case 'heart': return sprite('heart', pk(th.cols)); case 'hangul': return sprite('hangul', pk(JAMO)); case 'maple': return sprite('maple', pk(['#ff8a3a', '#e0503a', '#ffc04a'])); case 'stick': return sprite('stick', pk(['#5a2a1a', '#ff8ab0', '#3a1a10']));
      case 'petal': return (MJ.FxPack && MJ.FxPack.spr('petal', F.col || '#ffc2d6')) || sprite('heart', F.col); default: return sprite(F.k); }
  }

  /* ---------- 메인·첫 화면 (ambient.js 가 매 프레임 부름) ---------- */
  function ambient(A, g, W, H, dt) {
    const n = now(); if (!n) return false;
    const th = n.theme, tm = n.time, F = th.fall, id = th.id + W + 'x' + H;
    if (A.festaId !== id) { A.festaId = id; A.fs = []; const k = MJ.LITE ? 0.7 : 1;
      for (let i = 0; i < F.n * k; i++) A.fs.push({ im: imgFor(F, th), x: R(0, W), y: R(0, H), s: ({ snow: R(4, 11), ember: R(5, 12), star: R(6, 14), hangul: R(18, 32), confetti: R(8, 14), bubble: R(10, 26) })[F.k] || R(12, 22), vy: ({ snow: R(22, 48), ember: -R(16, 40), star: R(-3, 3), bubble: -R(14, 30) })[F.k] || R(18, 40), r: R(0, 7), vr: ['snow', 'ember', 'star', 'bubble'].includes(F.k) ? 0 : R(-1.6, 1.6), ph: R(0, 7), tw: F.k === 'star' || F.k === 'ember' });
      for (let i = 0; i < (F.en || 0); i++) A.fs.push({ im: sprite('emo', F.emo[i % F.emo.length]), x: R(0, W), y: R(0, H), s: R(20, 32), vy: F.up ? -R(14, 28) : R(14, 30), r: 0, vr: 0, sw: 1, ph: R(0, 7) });
      A.st = Array.from({ length: 40 }, () => [R(0, W), R(0, H * 0.55), R(0.5, 1.5), R(0, 7)]); }
    A.ft = (A.ft || 0) + dt; const t = A.ft;
    // 시간대 빛깔 + 테마 빛깔
    const duo = A.sec.classList.contains('duo-img');   // v4.55 새 배경은 이미 달밤 그림 → 시간대 빛깔은 옅게, 달은 겹쳐 그리지 않음
    g.save(); g.globalAlpha = duo ? (MJ.Backdrop && MJ.Backdrop.active(A.sec) ? 0 : 0.28) : 1; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, tm.top); gr.addColorStop(1, tm.bot); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (th.tint) { g.fillStyle = th.tint; g.fillRect(0, 0, W, H); }
    if (tm.star) { g.fillStyle = '#ffffff'; A.st.forEach(s => { g.globalAlpha = tm.star * (0.35 + 0.5 * Math.abs(Math.sin(t * 0.9 + s[3]))); g.fillRect(s[0], s[1], s[2], s[2]); }); }
    if (A.ly == null || A.lyW !== W + H || performance.now() - A.lyT > 700) { A.lyT = performance.now(); const lg = A.sec.querySelector('.logo'); let y = 0; for (let e = lg; e && e !== A.sec; e = e.offsetParent) y += e.offsetTop; A.lyW = W + H; A.ly = lg && lg.offsetHeight ? y + lg.offsetHeight + 6 : H * 0.2; }   // 장식은 제목 바로 아래
    if (!duo && (th.deco === 'moon' || tm.id === 'night')) moon(g, W * 0.82, A.ly + Math.min(W, H) * 0.2, Math.min(W, H) * (th.deco === 'moon' ? 0.13 : 0.06), th.deco === 'moon', t);
    for (const p of A.fs) {
      p.y += p.vy * dt; p.r += p.vr * dt; const x = p.x + Math.sin(t * 0.9 + p.ph) * 14;
      if (p.y > H + 34) { p.y = -34; p.x = R(0, W); } else if (p.y < -36) { p.y = H + 30; p.x = R(0, W); }
      g.globalAlpha = p.tw ? 0.35 + 0.6 * Math.abs(Math.sin(t * 1.6 + p.ph)) : 0.9; g.save(); g.translate(x, p.y); g.rotate(p.sw ? Math.sin(t * 1.3 + p.ph) * 0.3 : p.r); g.drawImage(p.im, -p.s / 2, -p.s / 2, p.s, p.s); g.restore();
    }
    g.globalAlpha = 1; deco(g, th, 0, A.ly, W, Math.max(18, Math.min(30, W * 0.05)), t, 1);
    g.restore(); return { fly: tm.fly };
  }
  function moon(g, x, y, r, full, t) {
    g.save(); g.globalAlpha = 0.5 + 0.08 * Math.sin(t); const z = r * 3.2; if (MJ.glowSprite) { g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite('#ffe9b0'), x - z, y - z, z * 2, z * 2); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95;
    if (full) { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, '#ffdc80'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(200,150,60,.22)'; [[-0.3, -0.1, 0.22], [0.25, 0.2, 0.28], [0.1, -0.45, 0.14]].forEach(c => { g.beginPath(); g.arc(x + c[0] * r, y + c[1] * r, c[2] * r, 0, 7); g.fill(); }); }
    else { g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(x, y, r, 0.3 * Math.PI, 1.7 * Math.PI); g.arc(x + r * 0.75, y, r * 0.825, -1.77, 1.77, true); g.closePath(); g.fill(); }
    g.restore();
  }
  /* 윗줄 장식: 줄에 매달린 전구·청사초롱·하트·깃발·박쥐 */
  function deco(g, th, x0, y0, W, z, t, a) {
    const kind = th.lanterns ? 'lanterns' : th.deco; if (!kind || kind === 'moon') return;
    const n = Math.max(2, Math.round(W / (z * 7))), span = W / n, sag = z * 0.9, per = kind === 'lanterns' ? 1 : kind === 'bats' ? 1 : 5;
    g.save(); g.globalAlpha = a;
    if (kind !== 'bats') { g.strokeStyle = kind === 'bulbs' ? 'rgba(20,50,30,.9)' : 'rgba(70,40,30,.8)'; g.lineWidth = Math.max(1, z * 0.07); g.beginPath(); for (let i = 0; i < n; i++) { g.moveTo(x0 + i * span, y0); g.quadraticCurveTo(x0 + (i + 0.5) * span, y0 + sag * 2, x0 + (i + 1) * span, y0); } g.stroke(); }
    for (let i = 0; i < n; i++) for (let j = 0; j < per; j++) {
      const u = (j + 0.5) / per, x = x0 + (i + u) * span, y = y0 + 4 * u * (1 - u) * sag, k = i * per + j, c = th.cols[k % th.cols.length], sw = Math.sin(t * 1.4 + k) * 0.1;
      g.save(); g.translate(x, y); g.rotate(sw);
      if (kind === 'bulbs') { const on = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.4 + k * 1.7)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * on; if (MJ.glowSprite) g.drawImage(MJ.glowSprite(c), -z * 0.8, -z * 0.5, z * 1.6, z * 1.6); g.restore(); g.fillStyle = '#3a4a3a'; g.fillRect(-z * 0.08, 0, z * 0.16, z * 0.12); g.fillStyle = c; g.beginPath(); g.ellipse(0, z * 0.3, z * 0.15, z * 0.21, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-z * 0.05, z * 0.23, z * 0.04, 0, 7); g.fill(); }
      else if (kind === 'lanterns') { const h = z * 1.5, w = z * 0.95; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (0.55 + 0.15 * Math.sin(t * 3 + k)); if (MJ.glowSprite) g.drawImage(MJ.glowSprite('#ffb060'), -z * 1.5, -z * 0.5, z * 3, z * 3); g.restore(); g.strokeStyle = '#5a3018'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, z * 0.25); g.stroke(); const c1 = th.cols[0], c2 = th.cols[1] || '#2a6ae0'; g.fillStyle = c1; g.beginPath(); g.ellipse(0, z * 0.25 + h / 2, w / 2, h / 2, 0, Math.PI, 0); g.fill(); g.fillStyle = c2; g.beginPath(); g.ellipse(0, z * 0.25 + h / 2, w / 2, h / 2, 0, 0, Math.PI); g.fill(); g.fillStyle = '#ffd84a'; g.fillRect(-w * 0.3, z * 0.2, w * 0.6, z * 0.1); g.fillRect(-w * 0.3, z * 0.22 + h, w * 0.6, z * 0.1); g.strokeStyle = '#e0303a'; g.beginPath(); for (let q = -1; q <= 1; q++) { g.moveTo(q * z * 0.1, z * 0.3 + h); g.lineTo(q * z * 0.12, z * 0.75 + h); } g.stroke(); }
      else if (kind === 'hearts') g.drawImage(sprite('heart', c), -z * 0.3, 0, z * 0.6, z * 0.6);
      else if (kind === 'flags') { g.fillStyle = c; g.beginPath(); g.moveTo(-z * 0.32, 0); g.lineTo(z * 0.32, 0); g.lineTo(0, z * 0.7); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(-z * 0.32, 0); g.lineTo(0, 0); g.lineTo(0, z * 0.7); g.closePath(); g.fill(); }
      else if (kind === 'bats') { const fl = Math.sin(t * 9 + k * 2) * 0.35; g.translate(Math.sin(t * 0.7 + k) * span * 0.25, z * (0.8 + 0.5 * Math.sin(t + k * 2))); g.fillStyle = '#1a0a26'; g.strokeStyle = 'rgba(180,120,255,.5)'; g.lineWidth = 1; [-1, 1].forEach(s => { g.save(); g.scale(s, 1); g.rotate(-fl); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(z * 0.35, -z * 0.5, z * 0.85, -z * 0.15); g.quadraticCurveTo(z * 0.62, -z * 0.02, z * 0.55, z * 0.15); g.quadraticCurveTo(z * 0.38, 0, z * 0.26, z * 0.18); g.quadraticCurveTo(z * 0.12, z * 0.06, 0, z * 0.2); g.fill(); g.stroke(); g.restore(); }); g.beginPath(); g.arc(0, -z * 0.02, z * 0.13, 0, 7); g.fill(); }
      g.restore();
    }
    g.restore();
  }
  /* ---------- 판 (renderer 선·기물 아래 층): 명절일 때 판 위쪽 테두리에 장식 ---------- */
  function under(rd, g, W, H, cell) {
    const n = now(); if (!n || !n.theme.deco || S().particles === false) return;
    const L = rd.state.loadout; if (n.theme.id === 'xmas' && L && L.skins && ['cho', 'han'].some(s => Object.values(L.skins[s] || {}).includes('xmas'))) return;   // 크리스마스 스킨은 자체 전구가 있음
    const a = rd.toXY(0), b = rd.toXY(89), x0 = Math.min(a[0], b[0]) - cell * 0.5, x1 = Math.max(a[0], b[0]) + cell * 0.5, y0 = Math.min(a[1], b[1]) - cell * 0.62, t = performance.now() / 1000;
    if (n.theme.deco === 'moon') moon(g, (x0 + x1) / 2 + cell * 2.6, (Math.min(a[1], b[1]) + Math.max(a[1], b[1])) / 2, cell * 0.36, true, t);
    deco(g, n.theme, x0, Math.max(1, y0), x1 - x0, cell * 0.34, t, 0.85);
  }
  function refresh() { key = ''; MJ.emit && MJ.emit('festa'); }
  return { now, greet, boardParticles, baseT, ambient, under, refresh, pickFor, LIST, SEASON, TIME };
})();
