/* =========================================================
 * v4.63 기물별 고유 이펙트 (MJ.UnitFX) + 장기판 둘레 소품 (MJ.EnvProps)
 *  UnitFX: fx_pack6.webp (밝기+투명도 그림, 한 줄 = 이펙트 하나, 8칸) 를 스킨 색으로 물들여 한 장씩 찍음 → 그림 한 장 = 그리기 한 번이라 가벼움
 *    차 돌파 충격파(cone)+바퀴 불길 · 포 불꽃 개화(bloom)+먼지 · 마 회오리(vortex)+세 겹 발차기(claw) · 상 땅 가시(quake)+발자국
 *    사 육각 방패(hex) · 졸 창 세 자루(lance) · 궁 금빛 만다라(royal)+비단길
 *  모두 판 선·기물 아래(themefx 자리)에 그림. 색은 themefx P_COL → 스킨 색 → 진영 색
 * ========================================================= */
MJ.UnitFX = (function () {
  const C = MJ.LITE && (navigator.deviceMemory || 4) < 8 ? 128 : 192, SRC = 192, ROW = { cone: 0, bloom: 1, claw: 2, quake: 3, hex: 4, lance: 5, royal: 6, skirt: 7, vortex: 8, ember: 28 / 3, hit: 31 / 3, pillar: 34 / 3, warp: 37 / 3, burst: 40 / 3 }, STRIP = { fire: 0, silk: 1, wind: 2 };
  let atlas = null, asked = false; const tints = new Map(), CAP = MJ.LITE && (navigator.deviceMemory || 4) < 8 ? 24 : 60, states = new WeakMap();
  const on = () => { const s = MJ.Store.get().settings; return s.vfx !== false && s.unitFx !== false; };
  const st = rd => { let s = states.get(rd); if (!s) { s = { fx: [], tr: [] }; states.set(rd, s); } return s; };
  function load() { if (asked) return; asked = true; const im = new Image(); im.onload = () => { atlas = im; }; MJ.Preload.src(im, 'assets/images/ui/fx_pack6.webp?v=475'); MJ.FxTex.load(); }
  const rgbs = new Map();
  function rgb(c) {
    let v = rgbs.get(c); if (v) return v; let a; if (c && c[0] === '#') { const h = c.length < 7 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1, 7), n = parseInt(h, 16); a = [n >> 16 & 255, n >> 8 & 255, n & 255]; } else { const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(c || ''); a = m ? [+m[1], +m[2], +m[3]] : [255, 210, 130]; }
    const M = Math.max(a[0], a[1], a[2], 1), k = M < 200 ? 200 / M : 1;   // 너무 어두운 색은 밝혀서 (어두운 이펙트는 때처럼 보임)
    v = a.map(x => Math.min(255, Math.round(x * k / 32) * 32)); v.key = v.join(); if (rgbs.size > 200) rgbs.clear(); rgbs.set(c, v); return v;
  }
  const bxs = new Map(), boxOf = k => { let b = bxs.get(k); if (!b) { const G = grays.get(k); if (!G) return []; b = MJ.Cells.boxes(G.data, G.width, C, C, 8, 1); bxs.set(k, b); } return b; };   // v4.70
  const grays = new Map();   // v4.68 회색 원본 픽셀은 한 번만 읽음 (gfx5.js 와 같은 이유)
  function tint(name, col) {
    if (!atlas) return null; const q = rgb(col), key = name + q.key; let c = tints.get(key); if (c) { tints.delete(key); tints.set(key, c); return c; }
    const sp = name in STRIP, w = sp ? 512 : C * 8, h = sp ? 64 : C; const mk = o => { const c1 = document.createElement('canvas'); c1.width = w; c1.height = h; return [c1, c1.getContext('2d', o)]; };
    let G = grays.get(name); if (!G) { const [, q1] = mk({ willReadFrequently: true }); q1.imageSmoothingQuality = 'high'; if (sp) q1.drawImage(atlas, STRIP[name] * 512, SRC * 9, 512, 64, 0, 0, w, h); else q1.drawImage(atlas, 0, Math.round(ROW[name] * SRC), SRC * 8, SRC, 0, 0, w, h); G = q1.getImageData(0, 0, w, h); grays.set(name, G); }
    let g; [c, g] = mk(); const im = new ImageData(new Uint8ClampedArray(G.data), w, h), d = im.data, L = new Uint8Array(768); for (let i = 0; i < 256; i++) { const v = i / 255; for (let k = 0; k < 3; k++) L[i * 3 + k] = v < 0.5 ? q[k] * (0.58 + v * 0.84) : q[k] + (255 - q[k]) * (v - 0.5) * 1.5; }
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const v = d[i] * 3; d[i] = L[v]; d[i + 1] = L[v + 1]; d[i + 2] = L[v + 2]; }
    g.putImageData(im, 0, 0); tints.set(key, c); if (MJ.Warm) MJ.Warm.note('u', name, col || ''); if (tints.size > CAP) tints.delete(tints.keys().next().value); return c;
  }
  function colOf(L, side, t) {
    const T = MJ.ThemeFX, id = T && T.skinOf ? T.skinOf(L, side, t) : null, P = T && T._fx && T._fx.P_COL, th = T && T.THEMES && T.THEMES[id], sk = id && MJ.Registry.get('skin', id), pg = sk && sk.projGlow;
    return (P && P[id] && P[id][t]) || (th && th.col && th.col[0]) || (pg && (typeof pg === 'string' ? pg : pg[t])) || (MJ.CONFIG.sides[side] || {}).aura || '#ffd86a';
  }
  MJ.Warm.reg('u', (n, c) => (tint(n, c) ? true : null));
  const add = (rd, k, x, y, r, o) => { const S = st(rd); S.fx.push(Object.assign({ k, x, y, r, t: 0, life: 0.62, sq: 1, a: 1, ang: 0, col: '#ffd86a' }, o)); if (S.fx.length > 16) S.fx.shift(); };

  /* 출발: 떠난 자리 */
  function depart(rd, m, piece, side, L) {
    if (!on()) return; load(); const c = rd.cell(), [x, y0] = rd.toXY(m.from), y = y0 + c * 0.28, col = colOf(L, side, piece.t), t = piece.t, S = st(rd); S.col = col; S.tr = []; S.type = t;
    if (t === 'C') { add(rd, 'bloom', x, y, c * 0.75, { sq: 0.6, col, life: 0.45 }); add(rd, 'skirt', x, y, c * 1.15, { sq: 0.5, col: '#d8c4a4', a: 0.7, life: 0.7 }); }
    else if (t === 'H') add(rd, 'vortex', x, y, c * 1.05, { sq: 0.55, col, life: 0.6 });
    else if (t === 'E') add(rd, 'skirt', x, y, c * 1.0, { sq: 0.5, col: '#d8c4a4', a: 0.75, life: 0.7 });
    else if (t === 'R') add(rd, 'skirt', x, y, c * 0.95, { sq: 0.5, col, a: 0.6, life: 0.55 });
    else if (t === 'K') add(rd, 'royal', x, y, c * 0.95, { sq: 0.6, col: '#ffd45a', a: 0.8, life: 0.7 });
  }
  const spark = (rd, x, y, r, col, k, life) => { if (MJ.Glow && rd.canvas && rd.canvas.id === 'gameCanvas') MJ.Glow.light(x, y, r, col, k, life); };   // v4.74 놓는 자리·장군 받은 궁에 퍼지는 빛
  /* 도착 (잡지 않은 수) */
  function land(rd, m, piece, side, L) {
    if (!on()) return; const c = rd.cell(), [x, y0] = rd.toXY(m.to), [fx, fy] = rd.toXY(m.from), y = y0 + c * 0.26, col = colOf(L, side, piece.t), an = Math.atan2(y0 - fy, x - fx), t = piece.t; spark(rd, x, y0, c * 1.5, col, 0.5, 0.42);
    if (t === 'R') add(rd, 'cone', x - Math.cos(an) * c * 0.1, y0 - Math.sin(an) * c * 0.1, c * 1.25, { ang: an, col, life: 0.5 });
    else if (t === 'C') { add(rd, 'skirt', x, y, c * 1.35, { sq: 0.5, col: '#e2cda8', a: 0.8, life: 0.75 }); add(rd, 'bloom', x, y, c * 0.95, { sq: 0.6, col, life: 0.5 }); }
    else if (t === 'H') add(rd, 'vortex', x, y, c * 1.2, { sq: 0.55, col, flip: 1 });
    else if (t === 'E') { add(rd, 'quake', x, y, c * 1.25, { sq: 0.62, col, life: 0.7 }); add(rd, 'skirt', x, y, c * 1.3, { sq: 0.5, col: '#e2cda8', a: 0.65, life: 0.8, t: -0.05 }); }
    else if (t === 'A') add(rd, 'hex', x, y0 + c * 0.05, c * 1.02, { sq: 0.86, col, life: 0.85, a: 0.85 });
    else if (t === 'P') { add(rd, 'lance', x, y0, c * 1.05, { ang: an, col, life: 0.42 }); add(rd, 'skirt', x, y, c * 0.8, { sq: 0.5, col: '#e2cda8', a: 0.6, life: 0.6 }); }
    else if (t === 'K') add(rd, 'royal', x, y0 + c * 0.1, c * 1.45, { sq: 0.8, col: '#ffd45a', life: 1.05 });
  }
  /* 잡는 순간: 기물마다 다른 결정타 (큰 기물을 잡으면 더 크게) */
  function capture(rd, m, piece, side, L, check) {
    if (!on()) return; load(); const c = rd.cell(), [x, y] = rd.toXY(m.to), [fx, fy] = rd.toXY(m.from), col = colOf(L, side, piece.t), an = Math.atan2(y - fy, x - fx), t = piece.t, k = c * ({ R: 1.25, C: 1.2, H: 1.12, E: 1.05, A: 1.05, P: 0.92, K: 1.4 }[m.cap.t] || 1) * (check ? 1.12 : 1), hot = '#ffd9a0';
    if (t !== 'C') add(rd, 'hit', x, y, k * 1.7, { col: '#fff0c0', life: 0.42, ang: an });   // v4.75 맞는 순간 사방으로 튀는 빛줄
    if (t === 'R') { add(rd, 'cone', x, y, k * 2.1, { ang: an, col, life: 0.6 }); add(rd, 'cone', x + Math.cos(an) * k * 0.5, y + Math.sin(an) * k * 0.5, k * 1.35, { ang: an, col: hot, life: 0.5, t: -0.09 }); add(rd, 'skirt', x, y + c * 0.25, k * 1.4, { sq: 0.5, col: '#e2cda8', a: 0.6, life: 0.8 }); }
    else if (t === 'C') { add(rd, 'bloom', x, y, k * 1.75, { col, life: 0.75 }); add(rd, 'burst', x, y, k * 1.5, { col: hot, life: 0.6, t: -0.05, ang: 0.6 }); add(rd, 'skirt', x, y + c * 0.25, k * 2.0, { sq: 0.52, col: '#d8c4a4', a: 0.7, life: 0.95, t: -0.06 }); }
    else if (t === 'H') { add(rd, 'claw', x, y, k * 1.5, { col, life: 0.5, ang: an }); add(rd, 'claw', x, y, k * 1.25, { col: '#ffffff', life: 0.48, t: -0.16, ang: an + 2.4, flip: 1 }); add(rd, 'vortex', x, y + c * 0.15, k * 1.35, { sq: 0.6, col, a: 0.8, t: -0.1, life: 0.7 }); }
    else if (t === 'E') { add(rd, 'quake', x, y + c * 0.2, k * 1.7, { sq: 0.66, col, life: 0.85 }); add(rd, 'quake', x, y + c * 0.2, k * 1.0, { sq: 0.66, col: hot, life: 0.6, t: -0.1, ang: 0.5 }); add(rd, 'skirt', x, y + c * 0.25, k * 1.9, { sq: 0.52, col: '#d8c4a4', a: 0.75, life: 1 }); }
    else if (t === 'A') { add(rd, 'hex', x, y, k * 1.4, { sq: 0.92, col, life: 0.85 }); add(rd, 'ember', x, y, k * 1.35, { col, life: 0.75, t: -0.18, ang: an }); add(rd, 'claw', x, y, k * 1.1, { col: '#ffffff', life: 0.42, ang: an, t: -0.05 }); }
    else if (t === 'P') { [-0.42, 0, 0.42].forEach((d, i) => add(rd, 'lance', x - Math.cos(an + d) * c * 0.15, y - Math.sin(an + d) * c * 0.15, k * 1.45, { ang: an + d, col: i === 1 ? '#fff3c8' : col, life: 0.44, t: -[0.09, 0, 0.18][i] })); add(rd, 'vortex', x, y + c * 0.15, k * 0.95, { sq: 0.6, col, a: 0.7, t: -0.12 }); }
    else if (t === 'K') { add(rd, 'royal', x, y, k * 1.9, { col: '#ffd45a', life: 1.15 }); add(rd, 'burst', x, y, k * 1.5, { col: '#ffe6a0', life: 0.6 }); add(rd, 'cone', x, y, k * 1.6, { ang: an, col: '#ffd45a', life: 0.55, t: -0.08 }); }
  }
  /* v4.75 솟는 기운 (밑동이 x, y). 기계 스킨은 빛줄기 */
  const TECH = new Set(['gundam', 'steampunk', 'clockwork', 'hero2']);
  function rise(rd, x, y, r, col, id, life, a) { if (!on() || !atlas) return false; add(rd, TECH.has(id) ? 'warp' : 'pillar', x, y - r * 0.86, r, { col, life: life || 0.9, a: a || 1 }); return true; }
  /* 장군: 상대 궁 둘레를 부른 기물의 이펙트가 조여 옴 */
  const CHK = { R: 'vortex', C: 'bloom', H: 'claw', E: 'quake', A: 'hex', P: 'hex', K: 'royal' };
  function check(rd, side, t, kingIdx, L) { if (!on() || kingIdx < 0) return; const c = rd.cell(), [x, y] = rd.toXY(kingIdx), col = colOf(L, side, t); spark(rd, x, y, c * 3, col, 0.9, 0.7); add(rd, CHK[t] || 'vortex', x, y + c * 0.1, c * 1.45, { sq: 0.8, col, life: 0.8, t: -0.15 }); const T = MJ.ThemeFX; rise(rd, x, y + c * 0.35, c * 1.7, col, T && T.skinOf ? T.skinOf(L, side, t) : null, 1.1); }

  /* 움직이는 기물이 지나온 길 (renderer 가 매 프레임 부름) */
  function follow(rd, a, cell, now) {
    if (!atlas || !on()) return; const S = st(rd); if (!a.piece || S.type !== a.piece.t) return; const T = S.tr, l = T[T.length - 1]; if (l && Math.hypot(a.x - l[0], a.y - l[1]) > cell * 2.2) T.length = 0;
    if (!l || Math.hypot(a.x - l[0], a.y - l[1]) > cell * 0.16) { T.push([a.x, a.y + cell * 0.26, now]); if (T.length > 26) T.shift(); S.walk = (S.walk || 0) + 1; if (S.type === 'E' && S.walk % 4 === 0) add(rd, 'skirt', a.x, a.y + cell * 0.32, cell * 0.55, { sq: 0.5, col: '#d8c4a4', a: 0.6, life: 0.5 }); }
  }
  const TR = { R: ['fire', 1.0, 1], C: ['fire', 0.55, 0.65], H: ['wind', 1.15, 0.9], E: ['fire', 0.6, 0.35], A: ['wind', 0.75, 0.6], P: ['wind', 0.6, 0.6], K: ['silk', 0.95, 0.85] };
  function trail(S, g, cell, now) {
    const T = S.tr; while (T.length && now - T[0][2] > 520) T.shift(); if (T.length < 3) return; const q = TR[S.type]; if (!q) return; const im = tint(q[0], S.type === 'K' ? '#e8384a' : S.col); if (!im) return;
    const n = T.length - 1, w = cell * q[1], idle = now - T[n][2]; g.globalAlpha = q[2] * Math.max(0, 1 - idle / 480);
    for (let i = 0; i < n; i++) { const a = T[i], b = T[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue; const s0 = i / n * 512, sw = 512 / n; g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); g.drawImage(im, s0, 0, sw, 64, -0.4, -w / 2, L + 0.8, w); g.restore(); }
  }
  function under(rd, g, dt, now, cell) {
    const S = states.get(rd); if (!S || !(S.fx.length || S.tr.length)) return; g.save(); const LT = MJ.FxTex.add(g); g.globalCompositeOperation = LT; if (S.tr.length) trail(S, g, cell, now);
    let j = 0; for (let i = 0; i < S.fx.length; i++) {
      const p = S.fx[i]; p.t += dt; if (p.t >= p.life) continue; S.fx[j++] = p; if (p.t < 0 || !atlas) continue; const im = tint(p.k, p.col); if (!im) continue;
      const f = p.t / p.life * 8, k = Math.min(7, f | 0), fr = f - k, z = p.r; g.save(); g.translate(p.x, p.y); g.scale(1, p.sq); g.rotate(p.ang); if (p.flip) g.scale(1, -1); g.globalCompositeOperation = p.k === 'skirt' ? 'source-over' : LT;   // v4.75 먼지만 덮고 나머지는 빛으로
      g.globalAlpha = p.a * (k < 7 && !MJ.Perf.level() ? 1 - fr * 0.5 : 1); const bx = boxOf(p.k); MJ.Cells.put(g, im, k * C, 0, C, C, bx[k], -z, -z, z * 2, z * 2);
      if (k < 7 && !MJ.Perf.level()) { g.globalAlpha = p.a * fr; MJ.Cells.put(g, im, (k + 1) * C, 0, C, C, bx[k + 1], -z, -z, z * 2, z * 2); }   // 칸 사이를 섞어 부드럽게
      g.restore();
    } S.fx.length = j; g.restore();
  }
  /* 대국 시작 뒤 한가할 때 두 진영 색을 미리 물들임 */
  const USE = { R: ['cone', 'fire'], C: ['bloom', 'fire'], H: ['claw', 'vortex', 'wind'], E: ['quake'], A: ['hex', 'ember'], P: ['lance', 'wind'], K: [] };
  function prepare(rd) {
    if (!on()) return; load(); const L = (rd.state || {}).loadout, jobs = [['skirt', '#d8c4a4'], ['skirt', '#e2cda8'], ['hit', '#fff0c0'], ['burst', '#ffd9a0']], has = new Set(); ['P', 'R', 'C', 'H', 'E', 'A'].forEach(t => ['cho', 'han'].forEach(s => USE[t].forEach(n => { const c = colOf(L, s, t), k = n + rgb(c).key; if (!has.has(k) && jobs.length < CAP - 2) { has.add(k); jobs.push([n, c]); } })));
    jobs.forEach(q => MJ.Warm.push(() => (tint(q[0], q[1]) ? true : null)));
  }
  const busy = (rd, glow) => { const S = states.get(rd); return !!(S && (S.fx.length > (glow ? 2 : 0) || (!glow && S.tr.length))); };   // glow: 번짐은 큰 결정타 때만
  function reset(rd) { const S = states.get(rd); if (S) { S.fx.length = 0; S.tr = []; } }
  const forget = () => { while (tints.size > 16) tints.delete(tints.keys().next().value); };   // v4.81 스킨이 바뀌면 최근 16장만 남김
  return { colOf, rise, tint, forget, boxOf, load, depart, land, capture, check, follow, under, prepare, busy, reset, _add: add, _info: () => ({ atlas: !!atlas, tints: tints.size }) };
})();

/* 장기판 둘레 소품: 입체로 계산해 둔 그림(env_props.webp, 30종)을 판 바깥 빈 곳에 '배경 그림을 만들 때 한 번만' 그려 넣음.
   매번 그리는 것은 등불·김·반짝임 몇 개뿐 (배경 효과 층에서 초당 약 20번) → 대국 속도에 거의 영향 없음 */
MJ.EnvProps = (function () {
  const N = 320, W0 = 6; let im = null, asked = false; const posOf = new WeakMap();
  const P = { cup: 0, lantern: 1, pine: 2, rock: 3, candle: 4, incense: 5, drum: 6, ink: 7, crystal: 8, snowpine: 9, lotus: 10, chest: 11, gear: 12, holo: 13, mush: 14, bamboo: 15, blossom: 16, maple: 17, lamp: 18, lava: 19, coral: 20, dish: 21, balls: 22, ammon: 23, books: 24, jars: 25, pencils: 26, stick: 27, cloud: 28, fire: 29 };
  /* 판마다: 왼쪽 위 · 오른쪽 위 · 왼쪽 아래 · 오른쪽 아래 · (자리가 넓으면) 가운데 위 · 가운데 아래 · 옆 */
  const SET = {
    wood: 'cup ink candle books jars drum lamp', ocean: 'coral rock chest lotus rock coral rock', night: 'crystal lamp lantern pine rock crystal pine', sakura: 'blossom lantern lotus blossom lamp rock bamboo', 'dragon-wood': 'incense candle drum books lamp jars ink',
    'sakura-valley': 'blossom rock lotus blossom lantern bamboo rock', 'cyber-holo': 'holo gear crystal holo stick holo crystal', 'stone-dragon': 'lantern fire rock lantern incense rock fire', 'spring-garden': 'blossom mush lotus bamboo rock blossom mush', steampunk: 'gear candle gear cup chest gear lamp',
    'heaven-palace': 'cloud lamp incense cloud crystal cloud lamp', 'moon-sakura': 'blossom lamp lantern blossom rock lotus bamboo', 'neon-dragon': 'holo fire stick holo crystal lamp holo', 'fire-dragon': 'fire lava lava fire chest lava fire', 'ocean-palace': 'coral crystal chest coral rock lotus coral',
    'fairy-forest': 'mush crystal pine mush lotus mush pine', 'dokkaebi-market': 'lamp jars drum lamp fire chest lamp', 'royal-court': 'lantern pine drum incense lamp rock pine', 'heaven-clouds': 'cloud cloud incense cloud crystal cloud lamp', 'dragon-sea': 'coral chest crystal coral lotus rock coral',
    'ink-scroll': 'ink bamboo pine books rock ink bamboo', 'lava-forge': 'lava fire gear lava chest fire lava', 'snow-glacier': 'snowpine rock crystal snowpine snowpine crystal snowpine', 'season-spring': 'blossom lamp lotus blossom mush rock bamboo', 'season-summer': 'lotus bamboo rock lotus pine lotus bamboo',
    autumn: 'maple rock jars maple lantern rock maple', 'season-autumn': 'maple lantern jars maple lamp rock maple', 'season-winter': 'snowpine lantern crystal snowpine lamp snowpine snowpine', circuit: 'holo gear stick holo crystal gear holo', 'sky-whale': 'cloud lamp pine cloud chest cloud pine', 'moon-base': 'dish rock crystal dish holo rock rock',
    sketchbook: 'pencils cup books pencils ink pencils books', arcade: 'stick holo balls stick lamp cup stick', billiard: 'balls cup candle balls books cup lamp', fossil: 'ammon rock books ammon fire rock lantern',
  };
  const on = () => MJ.Store.get().settings.envProps !== false;
  function load() { if (asked) return; asked = true; const i = new Image(); i.onload = () => { im = i; try { const r = MJ.Game.rd(); if (r) r.invalidate(); } catch (e) {} }; MJ.Preload.src(i, 'assets/images/ui/env_props.webp?v=477'); }
  /* renderer buildBg 가 부름. box = 격자 바깥 네 줄의 위치 */
  function bake(rd, b, W, H, cell, id) {
    posOf.delete(rd); if (!on()) return; load(); if (!im) return;
    const a = rd.toXY(0), z = rd.toXY(89), x0 = Math.min(a[0], z[0]), x1 = Math.max(a[0], z[0]), y0 = Math.min(a[1], z[1]), y1 = Math.max(a[1], z[1]), L = (SET[id] || SET.wood).split(' ').map(n => P[n]), out = [], gap = cell * 0.62;
    const T = y0 - gap, B = H - y1 - gap, S = x0 - gap, rnd = MJ.Terrain.seeded(id.length * 131 + id.charCodeAt(0));
    const put = (k, x, y, s) => out.push({ k, x, y: y, s }), size = (t, m) => Math.min(cell * m, Math.max(cell * 1.35, t * 1.3));
    const band = (t, cy, c, side) => {   // 위·아래 띠
      if (t < cell * 0.45) return; const s = size(t, 2.7), n = W > cell * 13 ? 2 : 1, y = cy + (side < 0 ? -1 : 1) * Math.max(0, s * 0.42 - t * 0.5);
      for (let i = 0; i < n; i++) { const e = s * 0.42 + i * s * 1.25; put(L[c[0]], e, y + (rnd() - 0.5) * t * 0.1, s * (1 - i * 0.18)); put(L[c[1]], W - e, y + (rnd() - 0.5) * t * 0.1, s * (0.95 - i * 0.18)); if (i === 0 && t > cell * 1.25) put(L[c[2]], W * (side < 0 ? 0.5 : 0.47), y, s * 0.72); }
    };
    if (S > cell * 0.7) {   // 옆이 넓은 화면: 양옆에 세로로
      const s = size(S, 3.1), n = Math.max(2, Math.min(4, Math.floor(H / (s * 1.35)))); for (let i = 0; i < n; i++) { const y = H * (i + 0.5) / n, dx = S * 0.5 - s * 0.06; put(L[(i * 2) % 7], dx, y, s * (0.9 + rnd() * 0.14)); put(L[(i * 2 + 1) % 7], W - dx, y + s * 0.12, s * (0.9 + rnd() * 0.14)); }
    } else { band(T, T * 0.5, [0, 1, 4], -1); band(B, H - B * 0.5, [2, 3, 5], 1); }
    b.save(); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high';
    out.sort((p, q) => p.y - q.y).forEach(p => { b.drawImage(im, (p.k % W0) * N, ((p.k / W0) | 0) * N, N, N, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }); b.restore(); posOf.set(rd, out);
  }
  /* 살아 있는 부분만 조금 */
  const LIVE = { 1: ['#ffb84a', 0, 0.02, 0.3], 4: ['#ffc060', 0.03, -0.3, 0.42], 18: ['#ff9a3a', 0, 0.1, 0.34], 29: ['#ff9030', 0, 0.06, 0.6], 19: ['#ff5a10', 0, 0.04, 0.45], 13: ['#38e0ff', 0, -0.05, 0.42], 8: ['#7ad0ff', 0, -0.05, 0.36] };
  function amb(rd, g, now, cell) {
    const A = posOf.get(rd); if (!A || !A.length || MJ.Perf.level() > 1) return; const t = now / 1000; g.save();
    for (let i = 0; i < A.length; i++) {
      const p = A[i], q = LIVE[p.k], s = p.s;
      if (q) { const fl = p.k === 4 || p.k === 29 || p.k === 1 ? 0.72 + 0.16 * Math.sin(t * 9 + i * 2) + 0.12 * Math.sin(t * 23 + i) : 0.7 + 0.3 * Math.sin(t * 1.7 + i * 1.3), r = s * q[3] * (0.92 + fl * 0.1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.42 * fl; g.drawImage(MJ.glowSprite(q[0]), p.x + q[1] * s - r, p.y + q[2] * s - r, r * 2, r * 2); }
      if (p.k === 29) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95; for (let j = 0; j < 3; j++) MJ.GFX4.drawFlame(g, null, j * 0.31, now, p.x + [-0.09, 0.09, 0][j] * s, p.y + [0.09, 0.09, 0.13][j] * s, s * [0.11, 0.1, 0.15][j]); }   // v4.77 돌화덕에 진짜 불
      if (p.k === 0 || p.k === 5) { g.globalCompositeOperation = 'source-over'; for (let j = 0; j < 3; j++) { const u = (t * 0.32 + j / 3 + i * 0.21) % 1, r = s * (0.05 + u * 0.09); g.globalAlpha = Math.sin(u * Math.PI) * 0.3; g.drawImage(MJ.glowSprite('#ffffff'), p.x - s * 0.02 + Math.sin(u * 5 + j * 2) * s * 0.035 - r, p.y - s * (p.k ? 0.22 : 0.1) - u * s * 0.32 - r, r * 2, r * 2); } }
      else if (p.k === 8 || p.k === 11 || p.k === 10) { const u = (t * 0.45 + i * 0.37) % 1, a = Math.sin(Math.min(1, u * 2.2) * Math.PI); if (a > 0.05) { const h = Math.floor(t * 0.45 + i * 0.37) * 2.4, x = p.x + Math.cos(h) * s * 0.16, y = p.y + Math.sin(h) * s * 0.13, l = s * 0.09 * a; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, s * 0.012); g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + l, y); g.moveTo(x, y - l); g.lineTo(x, y + l); g.stroke(); } }
    } g.restore();
  }
  return { bake, amb, load, SET, P, has: () => !!im };
})();
