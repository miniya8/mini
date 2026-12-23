/* =========================================================
 * v4.57 그래픽 향상 팩 4 (MJ.GFX4)
 *  1) 진짜 같은 폭발·연기·불꽃: 부피 계산으로 미리 구운 그림(fx_boom·fx_smoke·fx_flame)을 넘기며 찍음
 *  2) 캐릭터 모양 그림자: 지금 동작 칸의 실루엣을 바닥에 눕힘. 방향·길이는 시간대(낮·노을·밤)를 따름
 *  3) 캐릭터 조명: 폭발·탄환 빛이 빛 쪽 가장자리와 몸에 비침 + 노을·밤 색
 *  4) 빛에 반응하는 장기판: 판 그림에서 굴곡을 뽑아 두고, 빛이 있을 때만 WebGL 작은 한 장으로 비춤
 *  모두 판 선·기물 아래(4·1) 또는 캐릭터 자신(2·3)에만 그림. 빛·연기가 없으면 아무것도 그리지 않음
 *  설정: vfx(전체) · gfx(가볍게면 2·3·4 일부 끔) · unitShadow · unitLight · relief
 * ========================================================= */
MJ.GFX4 = (function () {
  const R = Math.random, TAU = Math.PI * 2;
  const set = () => MJ.Store.get().settings, on = () => set().vfx !== false, ultra = () => set().gfx !== 'normal';
  const states = new WeakMap();
  const st = rd => { let s = states.get(rd); if (!s) { s = { booms: [], puffs: [], fl: [], lights: [], pts: [] }; states.set(rd, s); } return s; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const lru = (m, n) => { if (m.size > n) m.delete(m.keys().next().value); };

  /* ---------- 구운 그림 ---------- */
  const A = { boom: { src: 'fx_boom', w: 160, h: 160, cols: 8, n: 32, im: null }, smoke: { src: 'fx_smoke', w: 112, h: 112, cols: 8, n: 32, im: null }, flame: { src: 'fx_flame', w: 128, h: 192, cols: 8, n: 16, im: null } };
  let asked = false;
  function load() {
    if (asked) return; asked = true;
    Object.values(A).forEach(a => { const im = new Image(); im.onload = () => { if (!window.createImageBitmap) { a.im = im; return; } if (a.src !== 'fx_flame') setTimeout(() => { try { a.bb = MJ.Cells.scan(im, a.w, a.h, a.cols, 8); } catch (e) {} }, a.src === 'fx_boom' ? 900 : 500);   // v4.70
      createImageBitmap(im).then(b => { a.im = b; }, () => { a.im = im; }); }; MJ.Preload.src(im, 'assets/images/ui/' + a.src + '.webp?v=477'); });
  }
  /* 색 입힌 연기: 12칸 띠로 만들어 둠 (색·모양마다 한 번) */
  const SN = 12, SP = 80, smokes = new Map();
  function smoke(col, v) {
    if (!A.smoke.im) return null; const key = col + v; let c = smokes.get(key); if (c) { smokes.delete(key); smokes.set(key, c); return c; }
    c = mk(SN * SP, SP); const g = c.getContext('2d'); g.imageSmoothingQuality = 'medium';
    const src = i => { const f = 3 + Math.round(i * 25 / (SN - 1)); return [(f % 8) * 112, ((f >> 3) + v * 4) * 112, 112, 112, i * SP, 0, SP, SP]; };
    for (let i = 0; i < SN; i++) g.drawImage(A.smoke.im, ...src(i));
    g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, SP); g.globalCompositeOperation = 'destination-in';
    const m = mk(SN * SP, SP), q = m.getContext('2d'); for (let i = 0; i < SN; i++) q.drawImage(A.smoke.im, ...src(i)); g.drawImage(m, 0, 0);
    smokes.set(key, c); lru(smokes, 40); if (MJ.Warm) MJ.Warm.note('s', col, v); return c;
  }
  const smB = [];   // 원본 칸(112)에서 잰 자리를 띠의 칸(80)에 맞춤
  function smBox(f, v) { const i = f + v * SN; if (smB[i]) return smB[i]; const b = A.smoke.bb && A.smoke.bb[3 + Math.round(f * 25 / (SN - 1)) + v * 32]; if (!b) return null; const q = SP / 112, x = Math.max(0, Math.floor(b[0] * q) - 1), y = Math.max(0, Math.floor(b[1] * q) - 1); return (smB[i] = [x, y, Math.min(SP, Math.ceil((b[0] + b[2]) * q) + 1) - x, Math.min(SP, Math.ceil((b[1] + b[3]) * q) + 1) - y]); }
  /* 연기 한 덩이 찍기 (다른 연출 파일도 씀): u 0~1, z 반지름 */
  function drawSmoke(g, col, v, u, x, y, z) { const c = smoke(col, v & 1); if (!c) return false; const f = Math.min(SN - 1, Math.max(0, (u * SN) | 0)); z *= 1.5; MJ.Cells.put(g, c, f * SP, 0, SP, SP, smBox(f, v & 1), x - z, y - z, z * 2, z * 2); return true; }
  /* 비슷한 색은 하나로 묶음 (12색) → 색 입힌 그림을 몇 장만 들고 있음 */
  const hues = new Map();
  function hue(c) { let v = hues.get(c); if (v) return v; const n = parseInt(c.slice(1, 7), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, M = Math.max(r, g, b), d = M - Math.min(r, g, b); let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; v = d < 0.12 ? 'hsl(210,25%,60%)' : `hsl(${Math.round(h * 2) * 30},85%,55%)`; hues.set(c, v); return v; }
  const tints = new Map();
  const keep = { fx_boom: MJ.LITE && (navigator.deviceMemory || 4) < 8 ? 3 : 5, fx_flame: 9 };   // 폭발과 불꽃을 따로 셈 (v4.76 여운이 생긴 뒤 자리가 모자라 대국 내내 지웠다 다시 만들던 것)
  function tinted(a, col, row) {   // 불이 아닌 스킨: 폭발을 그 스킨 색으로. v4.78 지금 쓰는 한 줄만 물들임 (한 장면에 화면 7장 넓이를 칠하던 것 → 1장 아래)
    if (!col || !a.im) return a.im; col = hue(col); const key = a.src + col; let e = tints.get(key); if (e) { tints.delete(key); tints.set(key, e); }
    else { e = mk(a.w * a.cols, a.h * a.n * (a.src === 'fx_boom' ? 2 : 1) / a.cols); e.a = a; e.ok = []; tints.set(key, e); let n = 0, old = null; tints.forEach((v, k) => { if (v.a === a) { n++; if (old === null) old = k; } }); if (n > keep[a.src]) tints.delete(old); }
    if (!e.ok[row]) { e.ok[row] = 1; const g = e.getContext('2d'), w = e.width, y = row * a.h; g.save(); g.beginPath(); g.rect(0, y, w, a.h); g.clip(); const im = () => g.drawImage(a.im, 0, y, w, a.h, 0, y, w, a.h); im(); g.globalCompositeOperation = 'color'; g.fillStyle = col; g.fillRect(0, y, w, a.h); g.globalCompositeOperation = 'destination-in'; im(); g.restore(); }
    return e;
  }
  /* 대국 시작 뒤 한가할 때 미리 준비: 첫 폭발에서 멈칫하지 않게 */
  function prepare(rd) {
    { const L0 = (rd.state || {}).loadout || MJ.Store.get().loadout || {}; MJ.Warm.begin(L0, () => rd.calm()); } if (MJ.GFX5) MJ.GFX5.prepare(rd); if (MJ.UnitFX) MJ.UnitFX.prepare(rd);
    const jobs = [], sc = mk(4, 4).getContext('2d'), d = dustOf(rd);
    [d, '#5a4c44', '#8a8a98'].forEach(c => [0, 1].forEach(v => jobs.push(() => smoke(c, v)))); [A.boom, A.flame].forEach(a => jobs.push(() => a.im && sc.drawImage(a.im, 0, 0, 4, 4)));
    jobs.forEach(j => MJ.Warm.push(() => (A.smoke.im && A.boom.im && A.flame.im ? (j(), true) : null)));
  }
  MJ.Warm.reg('s', (c, v) => (smoke(c, +v) ? true : null));
  const warm = c => { const n = parseInt(c.slice(1, 7), 16), r = n >> 16, b = n & 255, g = (n >> 8) & 255; return r > 200 && b < 110 && g < 215; };
  function drawFlame(g, col, ph, now, x, y, s) { const im = A.flame.im; if (!im) return false; const t = col && col[0] === '#' && !warm(col) ? null : im, f = ((now / 55 + ph * 16) | 0) & 15; g.drawImage(t || tinted(A.flame, col, f >> 3), (f & 7) * 128, (f >> 3) * 192, 128, 192, x - s * 1.15, y - s * 2.1, s * 2.3, s * 3); return true; }

  /* ---------- 1) 타격 → 폭발·연기 ---------- */
  const FIRE = new Set([undefined, 'flame', 'gears', 'ball', 'cards', 'notes']);
  const DUST = { wood: '#d8b888', stone: '#cfcac0', snow: '#ffffff', lava: '#8a6a5a', neon: '#b8c8e8', water: '#e4f6ff', cloud: '#fff6ea', paper: '#efe8da', petal: '#ffe4ea', leaf: '#e0b88a', metal: '#cbb89a' };
  const dustOf = rd => DUST[MJ.GFX3 ? MJ.GFX3.matOf(rd) : 'wood'] || DUST.wood;
  function impact(rd, x, y, col, tier, cell, skinId, own, pt) {
    if (!on()) return; load(); const S = st(rd), sty = MJ.GFX2 && MJ.GFX2.STYLE[skinId], fire = FIRE.has(sty), n = v => MJ.Perf.n(Math.round(v * (MJ.LITE ? 0.6 : 1)));
    const lc = fire ? '#ffa040' : col; S.lights.push({ x, y, col: lc, t: performance.now(), life: 420 + tier * 170, k: 0.55 + tier * 0.2, r: cell * (2.2 + tier * 1.1) }); if (S.lights.length > 4) S.lights.shift();
    const wet = MJ.GFX5 && MJ.GFX5.wet(skinId, pt); if (MJ.GFX5) MJ.GFX5.impact(rd, x, y, col, tier, cell, skinId, pt);   // v4.58 속성별 터짐 (물·얼음은 불 폭발 대신)
    if (!wet) S.booms.push({ x, y: y - cell * 0.1, t: 0, life: 0.6 + tier * 0.2, s: cell * [0, 1.5, 2.6, 3.9][tier] * (own ? 0.85 : 1), v: R() < 0.5 ? 0 : 1, fl: R() < 0.5 ? -1 : 1, col: fire ? '' : col }); if (S.booms.length > 5) S.booms.shift();
    if (tier < 2) return;
    const d = dustOf(rd); for (let i = 0, m = n(8 + tier * 2); i < m; i++) { const a = i / m * TAU + R() * 0.4, v = cell * (2.6 + tier * 0.9) * (0.8 + R() * 0.4); S.puffs.push({ x, y: y + cell * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.42, dr: 3.2, t: -0.03, life: 0.8 + R() * 0.4, s: cell * (0.34 + R() * 0.2), gr: 1.1, a: 0.5, c: d, v: i & 1 }); }
    if (wet) return;
    for (let i = 0, m = n(tier === 3 ? 6 : 3); i < m; i++) S.puffs.push({ x: x + (R() - 0.5) * cell * 0.9, y: y - cell * 0.2, vx: (R() - 0.5) * cell * 0.5, vy: -cell * (0.5 + R() * 0.7), dr: 0.7, t: -0.22 - R() * 0.35, life: 1.4 + R() * 0.9, s: cell * (0.5 + R() * 0.35), gr: 1.1, a: 0.42, c: fire ? '#5a4c44' : '#8a8a98', v: i & 1 });
    if (tier === 3) for (let i = 0, m = n(5); i < m; i++) S.fl.push({ x: x + (R() - 0.5) * cell * 1.7, y: y + cell * (0.15 + R() * 0.35), t: -0.1 - R() * 0.2, life: 0.8 + R() * 0.7, s: cell * (0.16 + R() * 0.16), ph: R(), col: fire ? '' : col });
    if (S.puffs.length > 46) S.puffs.splice(0, S.puffs.length - 46);
  }
  function puff(rd, x, y, cell, n) {   // 발밑 먼지 (착지)
    if (!on() || !A.smoke.im) return false; const S = st(rd), c = dustOf(rd); n = Math.min(6, Math.round(n * 0.55));
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; S.puffs.push({ x: x + s * cell * 0.15, y, vx: s * cell * (0.8 + R() * 1.3), vy: -cell * R() * 0.35, dr: 3, t: 0, life: 0.5 + R() * 0.25, s: cell * (0.17 + R() * 0.1), gr: 1.2, a: 0.55, c, v: i & 1 }); } return true;
  }
  function under(rd, g, dt, now, cell) {
    if (MJ.GFX5) MJ.GFX5.under(rd, g, dt, now, cell);
    const S = states.get(rd); if (!S || !(S.booms.length || S.puffs.length || S.fl.length)) return; g.save();
    const list = (k, fn) => { const L = S[k]; let j = 0; for (let i = 0; i < L.length; i++) { const p = L[i]; p.t += dt; if (p.t >= p.life) continue; L[j++] = p; if (p.t > 0) fn(p, p.t / p.life); } L.length = j; };
    list('puffs', (p, u) => { const q = 1 - Math.min(1, p.dr * dt); p.vx *= q; p.vy *= q; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = p.a * Math.min(1, u * 8) * (u > 0.5 ? (1 - u) * 2 : 1); drawSmoke(g, p.c, p.v, u * 0.8, p.x, p.y, p.s * (1 + p.gr * u)); });
    if (A.boom.im) list('booms', (p, u) => { const f = Math.min(31, (Math.pow(u, 0.85) * 32) | 0), z = p.s * (0.85 + 0.3 * u), im = tinted(A.boom, p.col, (f >> 3) + p.v * 4); g.globalAlpha = 1; g.save(); g.translate(p.x, p.y - p.s * 0.12 * u); g.scale(p.fl, 1); MJ.Cells.put(g, im, (f & 7) * 160, ((f >> 3) + p.v * 4) * 160, 160, 160, A.boom.bb && A.boom.bb[f + p.v * 32], -z / 2, -z / 2, z, z); g.restore(); });
    list('fl', (p, u) => { g.globalAlpha = Math.min(1, u * 6, (1 - u) * 2.5); drawFlame(g, p.col, p.ph, now, p.x, p.y, p.s * (1 - u * 0.4)); });
    g.restore();
  }

  /* ---------- 2)·3) 실루엣 ---------- */
  const masks = new Map(), rims = new Map(), cols = new Map(), MH = 100;
  function mask(sheet, sp, row, f) {
    const key = sp.sheet + '|' + row + '|' + f; let c = masks.get(key); if (c) return c;
    const q = MH / sp.fh; c = mk(sp.fw * q, MH); c.key = key; const g = c.getContext('2d'); g.imageSmoothingQuality = 'medium'; g.drawImage(sheet, f * sp.fw, row * sp.fh, sp.fw, sp.fh, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    masks.set(key, c); lru(masks, MJ.LITE ? 140 : 260); return c;
  }
  function paint(m, col) { const key = m.key + col; let c = cols.get(key); if (c) return c; c = mk(m.width, m.height); const g = c.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); cols.set(key, c); lru(cols, 90); return c; }
  function rim(m, d, col) {   // 빛 쪽 가장자리만 (방향 8개)
    const key = m.key + d + col; let c = rims.get(key); if (c) return c; c = mk(m.width, m.height); const g = c.getContext('2d'), a = d * Math.PI / 4, x = -Math.cos(a), y = -Math.sin(a); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(m, x * 2.2, y * 2.2); g.globalAlpha = 0.55; g.drawImage(m, x * 4.2, y * 4.2);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); rims.set(key, c); lru(rims, 110); return c;
  }
  /* 해·달 방향: 머리 끝이 떨어지는 자리(키 1 기준) */
  let sunK = null, sunV = null;
  function sun(Sb) {
    const t = MJ.Mood && Sb && Sb.dayT != null ? MJ.Mood.tod(Sb) : null; if (sunV && t === sunK) return sunV; sunK = t;
    const n = t ? t.night : 0, d = t ? Math.min(1, t.a / 0.3) * (1 - n) : 0;
    sunV = { vx: (0.42 + 0.75 * d) * (1 - n) - 0.34 * n, vy: 0.24 - 0.06 * d, a: 0.34 + 0.06 * d - 0.04 * n, col: t && t.a > 0.06 ? t.col : '', ta: t ? t.a * 0.62 : 0, rimC: n > 0.5 ? '#a8c4ff' : '#ffb870', rim: t ? Math.min(0.75, t.a * 1.9) : 0, dir: n > 0.5 ? 7 : 5 }; return sunV;
  }
  const shadowOn = () => on() && ultra() && set().unitShadow !== false, lightOn = () => on() && ultra() && set().unitLight !== false;
  /* 이 캐릭터에 줄 정보 (renderer 가 부름). hop 뜬 높이 */
  function look(rd, Sb, x, y, hop, cell, now) {
    const o = {}, s = sun(Sb); if (shadowOn()) o.cast = { vx: s.vx, vy: s.vy, a: s.a, hop }; if (!lightOn()) return o; const S = states.get(rd); let L = null;
    if (S) { const hit = (l, k) => { const dx = l.x - x, dy = l.y - y - cell * 0.3, d = Math.hypot(dx, dy); if (d > l.r) return; k *= 1 - d / l.r; if (k > 0.05) (L = L || []).push({ col: l.col, k, d: d < cell * 0.35 ? 6 : Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7 }); };
      for (const l of S.lights) { const u = (now - l.t) / l.life; if (u < 1) hit(l, (u < 0.08 ? u / 0.08 : 1 - (u - 0.08) / 0.92) * l.k); } for (const l of S.pts) hit(l, l.k); }
    if (L || s.col) o.lit = { L, s }; return o;
  }
  /* pieceart 가 몸을 그리기 직전·직후에 부름 (좌표는 기물 가운데, 뒤집힘 fl 은 이미 적용된 상태) */
  function cast(g, sheet, sp, row, f, dw, dh, r, fl, o, rot) {
    if (rot) return; const m = mask(sheet, sp, row, f), ft = r * 0.95 + (o.hop || 0), vx = fl ? -o.vx : o.vx, k = Math.max(0.3, 1 - (o.hop || 0) / (r * 4));
    g.save(); g.globalAlpha *= o.a * k; g.transform(1, 0, -vx, -o.vy, ft * vx, ft + ft * o.vy); g.drawImage(m, -dw / 2, -dh / 2 + (o.hop || 0), dw, dh); g.restore();
  }
  function lit(g, sheet, sp, row, f, dw, dh, fl, o) {
    const m = mask(sheet, sp, row, f), a0 = g.globalAlpha, dir = d => (fl ? (12 - d) & 7 : d), put = (c, a, op) => { g.globalCompositeOperation = op; g.globalAlpha = a0 * Math.min(1, a); g.drawImage(c, -dw / 2, -dh / 2, dw, dh); };
    if (o.s.col) { put(paint(m, o.s.col), o.s.ta, 'multiply'); put(rim(m, dir(o.s.dir), o.s.rimC), o.s.rim, 'lighter'); }
    if (o.L) o.L.forEach(l => { put(paint(m, l.col), l.k * 0.5, 'overlay'); put(rim(m, dir(l.d), l.col), l.k * 1.3, 'lighter'); });
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = a0;
  }
  const point = (rd, x, y, col, k, r) => { if (!on()) return; const P = st(rd).pts; if (P.length < 4) P.push({ x, y, col, k, r }); };   // 날아가는 탄환처럼 한 장짜리 빛
  const frameStart = rd => { const S = states.get(rd); if (S) { S.prev = S.pts; S.pts = []; } };
  const glint = (rd, x, y, col, cell) => { if (!lightOn()) return; const S = st(rd); S.lights.push({ x, y: y - cell * 0.3, col, t: performance.now(), life: 480, k: 0.42, r: cell * 2.2 }); if (S.lights.length > 4) S.lights.shift(); };   // 기물을 놓는 순간

  /* ---------- 4) 빛에 반응하는 장기판 ---------- */
  const Rl = { gl: null, cv: null, dead: false, gen: -1, ready: -1, w: 0, h: 0, u: null };
  function initGL() {
    try {
      const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw 0;
      const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 v;uniform sampler2D n;uniform float asp;uniform vec4 P[4];uniform vec3 C[4];
        void main(){vec4 t=texture2D(n,v);vec3 N=normalize(vec3((t.xy-.5)*4.2,1.));vec3 o=vec3(0.);
        for(int i=0;i<4;i++){float k=P[i].w;if(k>0.){vec3 d=vec3(P[i].x-v.x,(P[i].y-v.y)*asp,.07);float l=length(d);vec3 L=d/l;float at=max(0.,1.-length(d.xy)/P[i].z);at*=at;
          float f=max(0.,dot(N,L))-L.z*.72;vec3 H=normalize(L+vec3(0.,0.,1.));float s=pow(max(0.,dot(N,H)),26.)*smoothstep(.04,.3,length(N.xy));
          o+=C[i]*k*at*(max(f,0.)*(.35+t.z)*1.5+s*(.35+t.z)*1.1);}}
        o=1.-exp(-o*1.5);gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}`));
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      Rl.u = { asp: gl.getUniformLocation(p, 'asp'), P: gl.getUniformLocation(p, 'P'), C: gl.getUniformLocation(p, 'C') }; gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); Rl.dead = true; }); Rl.cv = cv; Rl.gl = gl;
    } catch (e) { Rl.dead = true; }
  }
  /* 판 그림이 바뀔 때 한 번: 밝기 = 높이로 보고 굴곡(기울기)을 계산 */
  function build(src, W, H, gen) {
    if (Rl.dead || !src.width) return; if (!Rl.gl) { initGL(); if (Rl.dead) return; }
    const w = Math.min(MJ.LITE ? 340 : 480, Math.round(W)), h = Math.round(w * H / W), c = mk(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'medium'; g.drawImage(src, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), o = new Uint8Array(w * h * 4); for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = d[j] * 0.3 + d[j + 1] * 0.55 + d[j + 2] * 0.15;
    const cl = v => (v < 0 ? 0 : v > 255 ? 255 : v);
    for (let y = 0; y < h; y++) { const u = y ? w : 0, b = y < h - 1 ? w : 0; for (let x = 0; x < w; x++) { const i = y * w + x, l = x ? 1 : 0, r = x < w - 1 ? 1 : 0, k = i * 4; o[k] = cl(128 - (L[i + r] - L[i - l]) * 1.5); o[k + 1] = cl(128 - (L[i + b] - L[i - u]) * 1.5); o[k + 2] = L[i]; o[k + 3] = 255; } }
    Rl.cv.width = w; Rl.cv.height = h; const gl = Rl.gl; gl.viewport(0, 0, w, h); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.uniform1f(Rl.u.asp, h / w); Rl.ready = gen;
  }
  const PA = new Float32Array(16), CA = new Float32Array(12), rgb = new Map();
  const toRGB = c => { let v = rgb.get(c); if (!v) { const n = parseInt((c[0] === '#' ? c : '#ffd080').slice(1, 7), 16); v = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; rgb.set(c, v); } return v; };
  function relief(rd, g, src, gen, now, W, H) {
    if (!on() || !ultra() || set().relief === false || Rl.dead) return;
    if (Rl.gen !== gen) { Rl.gen = gen; const go = () => { if (Rl.gen === gen) { try { build(src, W, H, gen); } catch (e) { Rl.dead = true; } } }; window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 700); return; }   // 쉬는 틈에 준비
    const S = states.get(rd); if (!S || Rl.ready !== gen || MJ.Perf.level() > 1) return; const pv = S.prev || [];
    if (S.lights.length) S.lights = S.lights.filter(l => now - l.t < l.life); if (!S.lights.length && !pv.length) return;
    PA.fill(0); let n = 0; const add = (l, k) => { if (n > 3) return; const c = toRGB(l.col); PA.set([l.x / W, l.y / H, l.r * 1.35 / W, k], n * 4); CA.set(c, n * 3); n++; };
    for (const l of S.lights) { const u = (now - l.t) / l.life; add(l, (u < 0.08 ? u / 0.08 : Math.pow(1 - (u - 0.08) / 0.92, 1.4)) * l.k * 1.5); } for (const l of pv) add(l, l.k);
    const gl = Rl.gl; gl.uniform4fv(Rl.u.P, PA); gl.uniform3fv(Rl.u.C, CA); gl.drawArrays(gl.TRIANGLES, 0, 3);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.imageSmoothingQuality = 'low'; g.drawImage(Rl.cv, 0, 0, W, H); g.restore();
  }

  const busy = (rd, glow) => { const S = states.get(rd); if (glow) return (MJ.UnitFX && MJ.UnitFX.busy(rd, 1)) || !!(S && (S.booms.length || S.lights.length)); return (MJ.GFX5 && MJ.GFX5.busy(rd)) || (MJ.UnitFX && MJ.UnitFX.busy(rd, glow)) || !!(S && (S.booms.length || S.puffs.length || S.fl.length || S.lights.length)); };
  const sil = (sheet, sp, row, f, col) => paint(mask(sheet, sp, row, f), col);   // v4.58 한 색 실루엣 (잔상)
  function reset(rd) { if (MJ.GFX5) MJ.GFX5.reset(rd); if (MJ.UnitFX) MJ.UnitFX.reset(rd); const S = states.get(rd); if (S) { S.booms.length = S.puffs.length = S.fl.length = S.lights.length = S.pts.length = 0; S.prev = null; } }
  return { load, prepare, sil, impact, puff, under, look, cast, lit, point, glint, frameStart, relief, busy, reset, drawSmoke, drawFlame, ready: () => !!(A.boom.im && A.smoke.im && A.flame.im), _info: () => ({ relief: Rl.ready, dead: Rl.dead, masks: masks.size, rims: rims.size, cols: cols.size }) };
})();
