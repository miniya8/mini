/* =========================================================
 * 보는 재미 · 나만의 꾸미기 — 판 분위기(날씨), 이동 궤적, 승리 연출,
 * 장기알 디자인, 진영 색
 *  - 목록에 항목을 추가하면 꾸미기 › ✨ 효과 탭에 자동으로 나타남
 *  - 이 설정들은 "보는 사람" 기준 (멀티에서도 내 화면에만 적용)
 * ========================================================= */
MJ.Style = (function () {
  /* ---------- 판 분위기(날씨) : MJ.Terrain.particles 의 종류 사용 ---------- */
  const WEATHER = [
    { id: 'auto', name: '판 기본', icon: '🗺️' },
    { id: 'none', name: '없음', icon: '⛔' },
    { id: 'sakura', name: '벚꽃', icon: '🌸', p: { type: 'petal', count: 34, color: '#ffc2d6' } },
    { id: 'snow', name: '눈', icon: '❄️', p: { type: 'snow', count: 70, color: '#ffffff' } },
    { id: 'firefly', name: '반딧불', icon: '✨', p: { type: 'firefly', count: 28, color: '#d4ff6a' } },
    { id: 'ember', name: '불씨', icon: '🔥', p: { type: 'ember', count: 40, color: '#ff9a3c' } },
    { id: 'rain', name: '비', icon: '🌧️', p: { type: 'rain', count: 80, color: '#a9c8ff' } },
    { id: 'stars', name: '별빛', icon: '🌟', p: { type: 'twinkle', count: 40, color: '#fff3b0' } },
    { id: 'leaf', name: '단풍', icon: '🍁', p: { type: 'maple', count: 22, color: '#ff8a3a' } },
    { id: 'bubble', name: '물방울', icon: '🫧', p: { type: 'bubble', count: 28, color: '#bfe9ff' } },
    { id: 'gold', name: '금가루', icon: '💛', p: { type: 'twinkle', count: 50, color: '#ffd34d' } },
  ];
  /* ---------- 이동 궤적 ---------- */
  const TRAILS = [
    { id: 'none', name: '없음', icon: '⛔' },
    { id: 'team', name: '진영 빛', icon: '💠' },
    { id: 'stars', name: '별가루', icon: '⭐' },
    { id: 'fire', name: '불꽃', icon: '🔥' },
    { id: 'sakura', name: '벚꽃', icon: '🌸' },
    { id: 'lightning', name: '번개', icon: '⚡' },
    { id: 'water', name: '물보라', icon: '💧' },
    { id: 'rainbow', name: '무지개', icon: '🌈' },
  ];
  /* ---------- 승리 연출 ---------- */
  const VICTORY = [
    { id: 'fireworks', name: '폭죽', icon: '🎆' },
    { id: 'sakura', name: '벚꽃비', icon: '🌸' },
    { id: 'gold', name: '금화 소나기', icon: '💰' },
    { id: 'meteor', name: '별똥별', icon: '🌠' },
  ];
  /* ---------- 장기알 디자인 ---------- */
  const SHAPES = [
    { id: 'skin', name: '스킨 기본' }, { id: 'octagon', name: '팔각' }, { id: 'circle', name: '원' },
    { id: 'shield', name: '방패' }, { id: 'rounded', name: '둥근 사각' }, { id: 'hex', name: '육각' },
  ];
  const RIMS = [
    { id: 'team', name: '진영색' }, { id: 'gold', name: '금' }, { id: 'silver', name: '은' },
    { id: 'jade', name: '옥' }, { id: 'wood', name: '나무' }, { id: 'neon', name: '네온' },
  ];
  const GLYPHS = [{ id: 'skin', name: '스킨 기본' }, { id: 'hanja', name: '한자' }, { id: 'hangul', name: '한글' }];
  /* ---------- 진영 색 견본 ---------- */
  const SWATCH = {
    cho: ['#1cffc8', '#2f9bff', '#3dff6e', '#b07cff', '#ffd23a', '#ffffff'],
    han: ['#ff2d45', '#ff8a1c', '#ff4fd8', '#ffd23a', '#9b5cff', '#ffffff'],
  };
  const DEF_COL = { cho: '#1cffc8', han: '#ff2d45' };

  const L = () => MJ.Store.get().loadout;
  let ver = 1;
  const bump = () => { ver++; MJ.emit && MJ.emit('style'); };

  function design() { const t = L().token || {}; return { shape: t.shape || 'skin', rim: t.rim || 'team', glyph: t.glyph || 'skin' }; }
  function custom() { const d = design(); return d.shape !== 'skin' || d.rim !== 'team' || d.glyph !== 'skin'; }

  /* ---------- 색 계산 ---------- */
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function mix(h, k, to) { const a = hex2rgb(h), b = to === 'w' ? [255, 255, 255] : [0, 0, 0]; return rgb2hex(...a.map((v, i) => v + (b[i] - v) * k)); }
  /* 진영 색 적용: 장기알 몸통·테두리·오라·배지 전부 이 색에서 계산 */
  function applyTeamColors() {
    const tc = (MJ.Store.get().settings.teamColors) || {};
    ['cho', 'han'].forEach(s => {
      const c = tc[s] || DEF_COL[s], S = MJ.CONFIG.sides[s];
      if (!S._orig) S._orig = JSON.parse(JSON.stringify({ color: S.color, dark: S.dark, light: S.light, aura: S.aura, token: S.token }));
      if (!tc[s]) { Object.assign(S, JSON.parse(JSON.stringify(S._orig))); return; }
      S.aura = c; S.color = mix(c, 0.25, 'b'); S.dark = mix(c, 0.65, 'b'); S.light = mix(c, 0.75, 'w');
      const white = hex2rgb(c).reduce((a, b) => a + b) > 640;
      S.token = { face: [mix(c, 0.25, 'w'), mix(c, 0.55, 'b')], rim: mix(c, 0.85, 'b'), inner: mix(c, 0.8, 'w'),
        glyph: white ? '#222' : '#ffffff', stroke: white ? '#fff' : mix(c, 0.88, 'b') };
    });
    bump();
  }

  /* ---------- 테두리 재질 ---------- */
  function rimPaint(g, r, side) {
    const m = design().rim;
    if (m === 'team') return null;
    const gr = g.createLinearGradient(-r, -r, r, r);
    const stops = {
      gold: ['#fff3b0', '#f2c14e', '#b07a1c', '#ffe08a', '#8a5a10'],
      silver: ['#ffffff', '#cfd6e0', '#7d8794', '#eef2f6', '#5b6470'],
      jade: ['#d8fff0', '#5fdcae', '#13805c', '#aef5d8', '#0c5a40'],
      wood: ['#e7b77a', '#a8682f', '#6b3d18', '#c98a4a', '#4a2a10'],
      neon: null,
    }[m];
    if (!stops) return { neon: true, color: MJ.CONFIG.sides[side].aura };
    stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
    return { paint: gr, width: 0.12 };
  }

  /* ---------- 이동 궤적 입자 ---------- */
  function trailEmit(list, type, x, y, r, side, px, py) {
    if (!type || type === 'none' || list.length > 260) return;
    const rnd = (a, b) => a + Math.random() * (b - a), C = MJ.CONFIG.sides[side] || {};
    const push = (o) => list.push(Object.assign({ x: x + rnd(-r, r) * 0.35, y: y + rnd(-r, r) * 0.35 + r * 0.4, t: 0, life: 0.6, vx: 0, vy: 0, s: r * 0.12 }, o));
    switch (type) {
      case 'team': push({ k: 'glow', c: C.aura || '#fff', life: 0.45, s: r * 0.35 }); break;
      case 'stars': for (let i = 0; i < 2; i++) push({ k: 'star', c: Math.random() < 0.7 ? '#ffe680' : '#ffffff', life: rnd(0.4, 0.8), vy: rnd(-20, 10), s: r * rnd(0.08, 0.16) }); break;
      case 'fire': for (let i = 0; i < 2; i++) push({ k: 'fire', c: Math.random() < 0.5 ? '#ff7a1a' : '#ffd23a', life: rnd(0.35, 0.6), vy: rnd(-60, -25), vx: rnd(-10, 10), s: r * rnd(0.14, 0.26) }); break;
      case 'sakura': push({ k: 'petal', c: Math.random() < 0.6 ? '#ffc2d6' : '#ffe3ee', life: rnd(0.8, 1.3), vy: rnd(5, 30), vx: rnd(-25, 25), a: Math.random() * 6, s: r * rnd(0.12, 0.2) }); break;
      case 'lightning': if (px != null) list.push({ k: 'bolt', x, y, px, py, t: 0, life: 0.25, c: '#9fe8ff' }); push({ k: 'star', c: '#d8f6ff', life: 0.3, s: r * 0.1, vx: rnd(-60, 60), vy: rnd(-60, 60) }); break;
      case 'water': push({ k: 'drop', c: '#8fd6ff', life: rnd(0.4, 0.7), vx: rnd(-40, 40), vy: rnd(-50, -10), s: r * rnd(0.07, 0.13) }); if (Math.random() < 0.3) push({ k: 'ring', c: '#bfeaff', life: 0.5, s: r * 0.2 }); break;
      case 'rainbow': push({ k: 'glow', c: `hsl(${(performance.now() / 4) % 360},100%,65%)`, life: 0.6, s: r * 0.26 }); break;
      default: if (MJ.FxPack) MJ.FxPack.trail(push, type, r, side);
    }
  }
  function trailStep(list, g, dt) {
    if (!list.length) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; p.t += dt;
      if (p.t >= p.life) { list.splice(i, 1); continue; }
      const k = 1 - p.t / p.life;
      p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'drop') p.vy += 160 * dt;
      g.globalAlpha = k; g.fillStyle = p.c; g.strokeStyle = p.c;
      switch (p.k) {
        case 'glow': { const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); gr.addColorStop(0, p.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); break; }
        case 'star': { const s = p.s * (0.6 + k * 0.6); g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, rr = j % 2 ? s * 0.35 : s; g.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr); } g.closePath(); g.fill(); break; }
        case 'fire': { const s = p.s * (0.4 + k * 0.6); const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, s); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.4, p.c); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, s, 0, 7); g.fill(); break; }
        case 'petal': { g.globalCompositeOperation = 'source-over'; g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.t * 4); g.beginPath(); g.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7); g.fill(); g.restore(); g.globalCompositeOperation = 'lighter'; break; }
        case 'bolt': { g.lineWidth = 2.5; g.beginPath(); g.moveTo(p.px, p.py); const mx = (p.x + p.px) / 2 + (Math.random() - 0.5) * 14, my = (p.y + p.py) / 2 + (Math.random() - 0.5) * 14; g.lineTo(mx, my); g.lineTo(p.x, p.y); g.stroke(); break; }
        case 'drop': g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); break;
        case 'ring': g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, p.s * (2 - k), 0, 7); g.stroke(); break;
        case 'spr': MJ.FxPack.trailDraw(g, p, k); break;
      }
    }
    g.restore();
  }

  /* 판 분위기: 보드 정의 대신 쓸 파티클 정의 */
  function particlesFor(boardDef) {
    const w = (L() && L().weather) || 'auto';
    if (w === 'auto') { const fp = MJ.Festa && MJ.Festa.boardParticles(); return fp ? Object.assign({}, boardDef, { particles: fp }) : boardDef; }   // v4.42 명절이면 명절 입자
    const W = WEATHER.find(x => x.id === w);
    return Object.assign({}, boardDef, { particles: W && W.p ? W.p : { type: 'none', count: 0 } });
  }

  /* 랜덤 꾸미기 */
  function randomLoadout() {
    const pick = a => a[(Math.random() * a.length) | 0];
    const Lo = L(), Rg = MJ.Registry;
    Lo.board = pick(Rg.list('board')).id;
    const kings = Rg.list('king'); Lo.kings.cho = pick(kings).id; Lo.kings.han = pick(kings).id;
    const skins = Rg.list('skin', s => !s.types);
    const mixAll = Math.random() < 0.35;
    ['cho', 'han'].forEach(s => { const one = pick(skins).id; MJ.CONFIG.skinnableTypes.forEach(t => { Lo.skins[s][t] = mixAll ? pick(skins).id : one; }); });
    // v4.31 궁은 고른 기물 스킨(차 기준)의 왕으로 맞춤 (짝 왕이 없는 스킨이면 랜덤 왕 그대로)
    ['cho', 'han'].forEach(s => { const k = MJ.kingForSkin && MJ.kingForSkin(Lo.skins[s].R); if (k) Lo.kings[s] = k.id; });
    Lo.weather = pick(WEATHER).id; Lo.trail = pick(TRAILS.slice(1)).id; Lo.victory = pick(VICTORY).id;
    if (MJ.FxPack) { const F = MJ.FxPack; Lo.select = pick(F.SELECT).id; Lo.capture = pick(F.CAPTURE).id; Lo.land = pick(F.LAND.filter(x => x.id !== 'none')).id; Lo.mark = pick(F.MARK).id; }
    return Lo;
  }

  /* 왕 대사: 직접 쓴 대사가 있으면 그것을 사용 */
  const QKEYS = [['select', '선택할 때'], ['check', '장군 부를 때'], ['capture', '기물 잡을 때'], ['checked', '장군 당할 때'], ['win', '이겼을 때'], ['lose', '졌을 때']];
  MJ.quotesOf = function (k, key) {
    const c = (MJ.Store.get().customQuotes || {})[k.id];
    if (c && c[key] && c[key].length) return c[key];
    return (k.quotes && k.quotes[key]) || [''];
  };

  return { QKEYS, WEATHER, TRAILS, VICTORY, SHAPES, RIMS, GLYPHS, SWATCH, DEF_COL, design, custom, rimPaint, applyTeamColors,
    trailEmit, trailStep, particlesFor, randomLoadout, ver: () => ver, bump };
})();
