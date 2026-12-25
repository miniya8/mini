/* map.js — 필드 지형 그리기 (텍스처 + 벡터 소품을 한 장으로 미리 렌더) */
'use strict';
const T = 64;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const THEME = {
  grass: { tex: 'grass', tint: 'rgba(150,170,70,.34)', dark: '#3f6a35', tree: ['#4f8a3f', '#3f7a45', '#6a9a3f'], rock: '#8a8578', road: 'dirt', deco: ['#fff', '#ffd84a', '#ff9fb0'] },
  dry: { tex: 'rainforest_litter', tint: 'rgba(205,165,90,.42)', dark: '#7a6a35', tree: ['#8a8a3a', '#a8803a', '#6f7f3a'], rock: '#9a7a5a', road: 'dirt', deco: ['#ffe8a0', '#d8a04a'] },
  sand: { tex: 'desert_sand', tint: 'rgba(200,150,90,.28)', dark: '#a07a48', tree: ['#7a8a4a', '#8a9a4a'], rock: '#b08860', road: 'dirt', deco: ['#e8d0a0'] },
  snow: { tex: 'snow', tint: 'rgba(196,214,246,.3)', dark: '#7f95b8', tree: ['#4f8478', '#3f7470', '#628f86'], rock: '#8f9bb2', road: 'gravel', deco: ['#ffffff', '#bfe0ff', '#ffb0c0'] },
  dark: { tex: 'dry_grass', tint: 'rgba(50,40,80,.62)', dark: '#2a2038', tree: ['#4a3f5a', '#3a3448', '#5a4a62'], rock: '#6a6078', road: 'gravel', deco: ['#ff9a5a', '#a88ad0'] },
  city: { tex: 'stone', tint: 'rgba(222,214,200,.62)', dark: '#8a8478', tree: ['#5a9a4a', '#6aa84f', '#e0a0b8'], rock: '#8a8a88', road: 'dirt', deco: ['#c8c0b0'] },
  night: { tex: 'stone', tint: 'rgba(60,62,110,.62)', dark: '#30345a', tree: ['#3a6a5a', '#42587a'], rock: '#5a5a78', road: 'gravel', deco: ['#8a90c0'], night: 1 },
  demon: { tex: 'desert_stone', tint: 'rgba(60,10,30,.5)', dark: '#3a1020', tree: ['#5a2a3a', '#702a3a', '#3a2030'], rock: '#5a3444', road: 'gravel', deco: ['#ff6a3a', '#ff3a5a'], night: 1 },
  void: { tex: 'stone', tint: 'rgba(60,40,120,.6)', dark: '#1a1030', tree: ['#7a5ac0'], rock: '#6a5a9a', road: 'stone', deco: ['#c0a0ff'] }
};
function paintMap(M0, th, seed = 7, LM = [], reg = 'old') { // M0: 문자열 배열
  /* 방어 시설 밑바닥은 둘레의 땅을 따라간다 */ const M = M0.map((r, y) => [...r].map((t, x) => { if (!'FWKGAOYQ'.includes(t)) return t; const n = {}; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { let q = (M0[y + b] || '')[x + a]; if (q === 'g' || q === 'h' || q === 'w') q = 'c'; if (q && '.-+pcsj'.includes(q)) n[q] = (n[q] || 0) + ('-+'.includes(q) ? (a && b ? 0 : 1.7) : 1); } return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || (th === 'void' ? 'c' : '.'); }).join(''));
  const H_ = M.length, W_ = M[0].length, S = W_ * H_ > 1000 ? 1 : W_ * H_ > 620 ? 1.15 : W_ * H_ > 400 ? 1.3 : 1.5, cv = document.createElement('canvas'); cv.width = W_ * T * S; cv.height = H_ * T * S;
  const c = cv.getContext('2d'); c.scale(S, S); const R = mulberry(seed * 977 + 13), D = THEME[th] || THEME.grass, W = W_ * T, Hh = H_ * T;
  const at = (x, y) => (M[y] || '')[x], is = (x, y, s) => { const k = at(x, y); return k !== undefined && s.includes(k); };
  const pat = (n, sc = 1) => { const im = IMG['t_' + n]; if (!im || !im.width) return '#888'; const p = c.createPattern(im, 'repeat'); p.setTransform(new DOMMatrix().scale(sc)); return p; };
  const tile = f => { for (let y = 0; y < H_; y++) for (let x = 0; x < W_; x++) f(x, y, at(x, y)); };
  /* 바닥 */
  if (th === 'void') { const g = c.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#120a2a'); g.addColorStop(.5, '#2a1450'); g.addColorStop(1, '#0c1030'); c.fillStyle = g; c.fillRect(0, 0, W, Hh); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${R() * .8})`; c.beginPath(); c.arc(R() * W, R() * Hh, R() * 1.6, 0, TAU); c.fill(); } for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * Hh, r = 90 + R() * 160, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, ['rgba(140,80,255,.28)', 'rgba(60,180,255,.2)', 'rgba(255,90,190,.18)'][i % 3]); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } }
  else {
    c.fillStyle = pat(D.tex, .8); c.fillRect(0, 0, W, Hh); c.fillStyle = D.tint; c.fillRect(0, 0, W, Hh);
    for (let i = 0; i < W_ * H_ * .5; i++) { const x = R() * W, y = R() * Hh, r = 30 + R() * 90, g = c.createRadialGradient(x, y, 0, x, y, r), l = R() > .5; g.addColorStop(0, l ? 'rgba(255,250,190,.16)' : 'rgba(20,30,50,.15)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    Ground.tone(c, W_, H_, W, Hh, th, mulberry(seed * 31 + 7));
  }
  /* 유기적인 덩어리 레이어 */
  function blob(set, fill, o = {}) {
    let any = 0; const m = document.createElement('canvas'); m.width = cv.width; m.height = cv.height; const k = m.getContext('2d'); k.scale(S, S); const join = o.join || set, rr = o.r || .5; k.fillStyle = '#000';
    tile((x, y, t) => {
      if (!set.includes(t)) return; any = 1; const cx = (x + .5) * T, cy = (y + .5) * T, q = mulberry(x * 71 + y * 131 + 5);
      if (o.sq) { k.fillRect(x * T - .5, y * T - .5, T + 1, T + 1); return; }
      k.beginPath(); k.arc(cx, cy, T * rr, 0, TAU); k.fill(); for (let i = 0; i < 7; i++) { const a = q() * TAU, d = T * rr * .55; k.beginPath(); k.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, T * rr * (.48 + q() * .25), 0, TAU); k.fill(); }
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const nx = x + dx, ny = y + dy, out = nx < 0 || ny < 0 || nx >= W_ || ny >= H_; if (out || is(nx, ny, join)) { const w = T * rr * 1.7; k.fillRect(cx + (dx < 0 ? -T * .55 : dx ? 0 : -w / 2), cy + (dy < 0 ? -T * .55 : dy ? 0 : -w / 2), dx ? T * .55 : w, dy ? T * .55 : w); if (dx && !out) for (const e of [1, -1]) if (is(x, y + e, join) && is(nx, y + e, join)) k.fillRect(cx + (dx < 0 ? -T * .55 : 0), cy + (e < 0 ? -T * .55 : 0), T * .56, T * .56); } }
    });
    if (!any) return; const tint = (col, g) => { const z = document.createElement('canvas'); z.width = m.width; z.height = m.height; const e = z.getContext('2d'); e.drawImage(m, 0, 0); e.globalCompositeOperation = 'source-in'; e.scale(S, S); e.fillStyle = col; e.fillRect(0, 0, W, Hh); if (g) { e.globalCompositeOperation = 'source-atop'; e.fillStyle = g; e.fillRect(0, 0, W, Hh); } return z; };
    const put = (z, dx = 0, dy = 0) => c.drawImage(z, dx, dy, W, Hh);
    if (o.edge) { const e = tint(o.edge), n = o.ew || 5; c.globalAlpha = o.ea || 1; for (let i = 0; i < 14; i++) put(e, Math.cos(i * TAU / 14) * n, Math.sin(i * TAU / 14) * n); c.globalAlpha = 1; }
    if (o.edge2) { const e = tint(o.edge2), n = o.ew2 || 2; for (let i = 0; i < 10; i++) put(e, Math.cos(i * TAU / 10) * n, Math.sin(i * TAU / 10) * n); }
    if (o.drop) put(tint(o.dropC || '#1a1030'), 0, o.drop); put(tint(fill, o.tint));
  }
  if (th !== 'void') { if (th !== 'city' && th !== 'night') blob('f', pat(D.tex, .8), { join: 'fm', r: .6, tint: th === 'grass' ? 'rgba(34,64,34,.62)' : dk(D.dark, .1) + '99', edge: dk(D.dark, .25), ew: 7, ea: .1 }); blob('m', pat('stone', .7), { r: .6, tint: D.rock + 'b0', edge: dk(D.rock, .35), ew: 6, ea: .13 }); }
  blob('s', pat('sand', .9), { edge: 'rgba(120,90,50,.10)', ew: 7, ea: .5, tint: th === 'dark' ? 'rgba(60,40,70,.55)' : th === 'demon' ? 'rgba(96,30,44,.62)' : th === 'snow' ? 'rgba(186,204,236,.72)' : th === 'night' ? 'rgba(50,50,100,.5)' : 'rgba(190,140,80,.25)' });
  if (th !== 'void') {
    blob('-', pat(D.road, .7), { join: '-=gvh', r: .34, edge: dk(D.dark, .1), ew: 3, ea: .35, tint: th === 'dark' ? 'rgba(60,45,80,.4)' : 'rgba(235,200,140,.28)' });
    const wt = th === 'demon' ? 'rgba(236,70,8,.74)' : th === 'night' ? 'rgba(20,30,90,.5)' : null;
    blob('p', pat(th === 'snow' ? 'snow' : th === 'demon' ? 'dirt' : 'grass', .8), { join: 'pf', r: .5, tint: th === 'snow' ? 'rgba(170,196,236,.4)' : th === 'night' ? 'rgba(30,40,90,.5)' : th === 'demon' ? 'rgba(70,20,40,.6)' : 'rgba(150,170,70,.3)', edge: th === 'demon' ? '#4a1a2a' : th === 'night' ? '#6a6c8c' : '#cfc6b0', ew: 3 }); if (th === 'city' || th === 'night') blob('f', pat('grass', .8), { join: 'pf', r: .5, tint: th === 'night' ? 'rgba(30,40,90,.5)' : 'rgba(120,150,60,.32)' });
    blob('r~=k', pat('sand', .8), { r: .57, tint: 'rgba(150,110,60,.35)', edge: 'rgba(60,40,20,.25)', ew: 3, ea: .3 });
    blob('r~=k', pat('river_water', 1), { r: .5, edge2: th === 'demon' ? '#ffd060' : '#dff6ff', ew2: 1.8, tint: wt || (th === 'dark' ? 'rgba(40,20,80,.5)' : th === 'snow' ? 'rgba(170,220,250,.5)' : 'rgba(40,150,170,.28)') });
    if (M.some(r => /[r~=k]/.test(r))) Ground.shore(c, M, th, mulberry(seed + 41));
    blob('~k', pat('water', 1.2), { r: .46, join: '~k', tint: wt || (th === 'dark' ? 'rgba(30,10,60,.6)' : th === 'snow' ? 'rgba(60,120,180,.42)' : 'rgba(10,60,120,.5)'), edge: 'rgba(20,90,150,.25)', ew: 6, ea: .4 });
  }
  if (th === 'city' || th === 'night') Forts.paving(c, M, D.night, mulberry(seed + 5)); if (th !== 'void') Forts.hills(c, M, D, pat(D.tex, .8), W, Hh);
  if (th !== 'void') Ground.road(c, M, mulberry(seed + 91), th);
  const crx = th === 'void' ? { drop: 16, dropC: '#3a2468', edge: '#a88aff', ew: 2.5 } : {};
  blob(th === 'void' ? 'cghaR' : 'cgha', pat(th === 'void' ? 'stone_brick' : 'cobble', .6), { sq: 1, tint: th === 'dark' ? 'rgba(60,40,90,.5)' : th === 'void' ? 'rgba(90,60,170,.45)' : 'rgba(200,180,140,.3)', ...crx });
  if (th === 'void') Ground.rune(c, M, mulberry(seed + 77));
  const oh = (x, y) => { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => is(x + a, y + b, 'cw')); return n; };
  if (th !== 'void') tile((x, y, t) => { if (t === 'h' && !oh(x, y)) { c.fillStyle = pat(D.tex, .8); c.fillRect(x * T, y * T, T, T); c.fillStyle = D.tint; c.fillRect(x * T, y * T, T, T); } });
  tile((x, y, t) => { if (t === 'v' && oh(x, y)) { c.fillStyle = pat('cobble', .6); c.fillRect(x * T, y * T, T, T); c.fillStyle = 'rgba(200,180,140,.3)'; c.fillRect(x * T, y * T, T, T); } });
  /* 갑판 */
  tile((x, y, t) => {
    if (t !== 'k' && !(t === 'h' && is(x - 1, y, 'k'))) return; const X = x * T, Y = y * T; c.fillStyle = pat('wood', .5); c.fillRect(X, Y, T, T); c.fillStyle = 'rgba(120,60,20,.15)'; c.fillRect(X, Y, T, T); const dk_ = s => is(x + s[0], y + s[1], 'kh=');
    c.fillStyle = '#4a2a1a'; if (!dk_([0, -1])) c.fillRect(X, Y, T, 7); if (!dk_([-1, 0])) c.fillRect(X, Y, 7, T); if (!dk_([1, 0])) c.fillRect(X + T - 7, Y, 7, T); if (!is(x, y + 1, 'kh')) { c.fillStyle = '#5a3420'; c.fillRect(X, Y + T - 8, T, 26); c.fillStyle = '#3a2014'; c.fillRect(X, Y + T + 10, T, 8); c.fillStyle = '#c8a04a'; c.fillRect(X, Y + T - 8, T, 3); }
  });
  /* 차도: 아스팔트, 중앙선, 횡단보도 */
  { const ro = '+=E', drawR = (x, y) => { const X = x * T, Y = y * T, U = is(x, y - 1, ro), Dn = is(x, y + 1, ro), Lf = is(x - 1, y, ro), Rt = is(x + 1, y, ro); c.fillStyle = th === 'demon' ? '#3a2a34' : D.night ? '#34364a' : '#5a5c66'; c.fillRect(X, Y, T, T); for (let i = 0; i < 14; i++) { c.fillStyle = R() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.10)'; c.fillRect(X + R() * T, Y + R() * T, 3, 2); } c.fillStyle = D.night ? '#8a8ca8' : '#d8d2c4'; if (!U) c.fillRect(X, Y, T, 5); if (!Dn) c.fillRect(X, Y + T - 5, T, 5); if (!Lf) c.fillRect(X, Y, 5, T); if (!Rt) c.fillRect(X + T - 5, Y, 5, T); const v = U && Dn, h = Lf && Rt; c.fillStyle = '#ffcf3a'; if (v && !h && !Lf && !Rt) for (let i = 0; i < 2; i++) c.fillRect(X + T / 2 - 2, Y + 8 + i * 32, 4, 18); if (h && !v && !U && !Dn) for (let i = 0; i < 2; i++) c.fillRect(X + 8 + i * 32, Y + T / 2 - 2, 18, 4); const cross = (X0, Y0, hz) => { c.fillStyle = 'rgba(255,255,255,.82)'; for (let i = 0; i < 5; i++) hz ? c.fillRect(X0 + 7 + i * 11, Y0, 6, 15) : c.fillRect(X0, Y0 + 7 + i * 11, 15, 6); }; if (v && !Lf && !Rt) { const n = (yy) => is(x - 1, yy, ro) || is(x + 1, yy, ro); if (n(y + 1)) cross(X, Y + T - 18, 1); if (n(y - 1)) cross(X, Y + 3, 1); } if (h && !U && !Dn) { const n = xx => is(xx, y - 1, ro) || is(xx, y + 1, ro); if (n(x + 1)) cross(X + T - 18, Y, 0); if (n(x - 1)) cross(X + 3, Y, 0); } }; tile((x, y, t) => { if (t === '+' || t === 'E') drawR(x, y); if (t === 'j') { c.fillStyle = D.night ? '#3c3e54' : '#6c6e78'; c.fillRect(x * T, y * T, T, T); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) c.fillRect(x * T + 2 + i * 29, y * T + 6, 3, T - 12); } }); }
  /* 다리 */
  tile((x, y, t) => {
    if (t !== '=') return; const X = x * T, Y = y * T, hz = (is(x - 1, y, '=-k+') || is(x + 1, y, '=-k+')) && !(is(x, y - 1, '-.=gkf+p') && is(x, y + 1, '-.=gkf+p')); c.save(); c.translate(X + T / 2, Y + T / 2); if (!hz) c.rotate(Math.PI / 2);
    c.fillStyle = 'rgba(10,20,40,.35)'; c.fillRect(-T / 2 - 2, -20, T + 4, 52); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#a8743f' : '#b8854c'; c.fillRect(-T / 2 - 1 + i * (T + 2) / 6, -24, (T + 2) / 6 - 1.4, 48); } c.fillStyle = '#6a4224'; c.fillRect(-T / 2 - 2, -28, T + 4, 7); c.fillRect(-T / 2 - 2, 21, T + 4, 7); c.fillStyle = '#c89a5a'; c.fillRect(-T / 2 - 2, -28, T + 4, 2); c.fillRect(-T / 2 - 2, 21, T + 4, 2); c.restore();
  });
  /* 풀, 꽃, 자갈 */
  if (th !== 'void') tile((x, y, t) => {
    if (!'.fsp'.includes(t) || ((th === 'city' || th === 'night') && t === '.')) return; for (let i = 0; i < 4; i++) { const X = (x + R()) * T, Y = (y + R()) * T; const r = R(); if (r < .5) { c.strokeStyle = R() > .5 ? lt(D.dark, .25) : D.dark; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); for (const d of [-4, 0, 4]) { c.moveTo(X + d * .4, Y); c.quadraticCurveTo(X + d * .6, Y - 5, X + d, Y - 8 - R() * 3); } c.stroke(); } else if (r < .62) { c.fillStyle = D.deco[R() * D.deco.length | 0]; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(X + Math.cos(k * 1.57) * 2.2, Y + Math.sin(k * 1.57) * 2.2, 1.7, 0, TAU); c.fill(); } c.fillStyle = '#e8a030'; c.beginPath(); c.arc(X, Y, 1.4, 0, TAU); c.fill(); } else if (r < .7) { c.fillStyle = dk(D.rock, .3); c.beginPath(); c.ellipse(X, Y + 1, 5, 3.4, 0, 0, TAU); c.fill(); c.fillStyle = D.rock; c.beginPath(); c.ellipse(X, Y, 4.6, 3, 0, 0, TAU); c.fill(); } }
  });
  if (th === 'dark') tile((x, y, t) => { if (t !== 'w' && R() < .1) { c.fillStyle = 'rgba(255,130,60,.35)'; c.beginPath(); c.arc((x + R()) * T, (y + R()) * T, 6, 0, TAU); c.fill(); } });
  Nature.ground(c, M, M0, th, mulberry(seed * 53 + 17), D);
  /* 소품 (y 정렬) */
  Forts.ground(c, M, th); const objs = []; const add = (y, f) => objs.push([y, f]);
  const shadow = (x, y, rx, ry) => { c.fillStyle = 'rgba(15,20,40,.28)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
  let tree = function (x, y, s, col, pine) {
    shadow(x + 3, y + 1, 15 * s, 5 * s); Art.P(c, dk('#7a4f2f', .15), k => k.rect(x - 3 * s, y - 10 * s, 6 * s, 11 * s), { lw: 1.4 });
    if (pine) for (let i = 0; i < 3; i++) { const w = (17 - i * 4) * s, b = y - (8 + i * 11) * s; Art.P(c, Art.cel(c, col, x + w * .5, b - 18 * s, x - w * .7, b), k => { k.moveTo(x - w, b); k.quadraticCurveTo(x, b + 6 * s, x + w, b); k.quadraticCurveTo(x + 4 * s, b - 8 * s, x, b - 20 * s); k.quadraticCurveTo(x - 4 * s, b - 8 * s, x - w, b); }, { lw: 1.4 }); }
    else { const L = [[-9, -16, 10], [9, -16, 10], [0, -27, 13], [-6, -20, 10], [6, -21, 11]]; c.fillStyle = INK; for (const [a, b, r] of L) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s + 1.4, 0, TAU); c.fill(); } for (const [a, b, r] of L) { c.fillStyle = dk(col, .28); c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, TAU); c.fill(); } for (const [a, b, r] of L) { c.fillStyle = col; c.beginPath(); c.arc(x + a * s + 1.6 * s, y + b * s - 2.6 * s, r * s * .78, 0, TAU); c.fill(); } c.fillStyle = lt(col, .28); c.beginPath(); c.arc(x + 5 * s, y - 31 * s, 4.6 * s, 0, TAU); c.fill(); c.beginPath(); c.arc(x + 11 * s, y - 20 * s, 3 * s, 0, TAU); c.fill(); }
  };
  tree = Nature.tree(c, tree, shadow, th, mulberry(seed * 19 + 3));
  const tree0 = tree; if (th === 'snow') tree = (x, y, s, col, pine) => { tree0(x, y, s, col, pine); /* 가지에 쌓인 눈 */ c.fillStyle = '#f6faff'; c.strokeStyle = 'rgba(90,110,150,.45)'; c.lineWidth = 1; if (pine) for (let i = 0; i < 3; i++) { const w = (17 - i * 4) * s, b = y - (8 + i * 11) * s; c.beginPath(); c.moveTo(x, b - 20 * s); c.quadraticCurveTo(x + 4 * s, b - 9 * s, x + w * .72, b - 4 * s); c.quadraticCurveTo(x + w * .3, b - 8 * s, x, b - 6 * s); c.quadraticCurveTo(x - w * .3, b - 9 * s, x - w * .72, b - 4 * s); c.quadraticCurveTo(x - 4 * s, b - 9 * s, x, b - 20 * s); c.fill(); c.stroke(); } else for (const [a, b, r] of [[-9, -19, 8], [9, -19, 8], [0, -31, 11]]) { c.beginPath(); c.ellipse(x + a * s, y + (b - 4) * s, r * s, r * .55 * s, 0, 0, TAU); c.fill(); } };
  function peak(x, y, w, h, col, sn) {
    shadow(x + 6, y + 2, w * .6, 8); const q = R() * .2 - .1; const px = x + w * q; const pts = [x - w * .56, y + 3, x - w * .3, y - h * .5, px - w * .08, y - h * .93, px + w * .05, y - h, px + w * .16, y - h * .82, x + w * .36, y - h * .4, x + w * .56, y + 3];
    Art.P(c, Art.cel(c, col, x + w * .3, y - h, x - w * .45, y), Art.poly(pts), { lw: 1.8 }); Art.P(c, dk(col, .36), Art.poly([px + w * .05, y - h, px - w * .08, y - h * .93, x - w * .3, y - h * .5, x - w * .56, y + 3, x - w * .16, y + 3, px - w * .08, y - h * .42, px + w * .01, y - h * .6]), { line: 0 });
    Art.line(c, dk(col, .55), 1.3, k => { k.moveTo(px + w * .04, y - h * .75); k.lineTo(px + w * .12, y - h * .4); k.lineTo(px + w * .06, y - h * .15); k.moveTo(x + w * .26, y - h * .36); k.lineTo(x + w * .3, y - h * .1); });
    Art.line(c, lt(col, .4), 1.6, k => { k.moveTo(px + w * .08, y - h * .93); k.lineTo(px + w * .18, y - h * .76); k.lineTo(x + w * .36, y - h * .38); });
    { const g = c.createLinearGradient(0, y - h * .3, 0, y + 4); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, dk(D.dark, .05) + '88'); c.save(); c.beginPath(); Art.poly(pts)(c); c.clip(); c.fillStyle = g; c.fillRect(x - w, y - h * .3, w * 2, h * .3 + 6); c.restore(); }
    if (sn) Art.P(c, '#f4f8ff', Art.poly([px + w * .05, y - h, px - w * .08, y - h * .93, px - w * .17, y - h * .74, px - w * .06, y - h * .8, px + w * .02, y - h * .68, px + w * .09, y - h * .8, px + w * .19, y - h * .74, px + w * .16, y - h * .82]), { lw: 1.2 });
  }
  function roof(x, y, w, h, col) { Art.P(c, Art.cel(c, col, x + w * .3, y - h, x - w * .3, y), k => { k.moveTo(x - w * .62, y + 3); k.quadraticCurveTo(x - w * .36, y - 2, x - w * .3, y - h); k.lineTo(x + w * .3, y - h); k.quadraticCurveTo(x + w * .36, y - 2, x + w * .62, y + 3); k.quadraticCurveTo(x, y - 4, x - w * .62, y + 3); }, { lw: 1.6 }); Art.line(c, dk(col, .4), 1.2, k => { for (let i = -2; i <= 2; i++) { k.moveTo(x + i * w * .12, y - h); k.lineTo(x + i * w * .2, y - 1); } }); Art.P(c, lt(col, .25), k => k.roundRect(x - w * .33, y - h - 3, w * .66, 5, 2), { lw: 1.3 }); }
  function house(x, y, s, col) { shadow(x + 3, y + 1, 23 * s, 6 * s); Art.P(c, Art.cel(c, '#f0dfc0', x + 16, y - 22, x - 16, y), k => k.rect(x - 17 * s, y - 20 * s, 34 * s, 21 * s), { lw: 1.5 }); Art.P(c, '#6a3f26', k => k.rect(x - 5 * s, y - 14 * s, 10 * s, 15 * s), { lw: 1.2 }); Art.P(c, '#8a5a34', k => { k.rect(x - 14 * s, y - 14 * s, 6 * s, 6 * s); k.rect(x + 8 * s, y - 14 * s, 6 * s, 6 * s); }, { lw: 1 }); roof(x, y - 18 * s, 40 * s, 15 * s, col); }
  const dec = !!reg, blk = Blocks.group(M0); if (th === 'city' || th === 'night') Blocks.street(c, M0, D.night, mulberry(seed + 63)); const base = c.canvas; tile((x, y, t) => { t = M0[y][x];
    const X = (x + .5) * T, Y = (y + 1) * T;
    if (t === 'f') { const p = th === 'dry' ? R() > .6 : R() > .5; for (const [a, b] of [[-17, -34], [15, -30], [-8, -10], [19, -6]]) { const s = .82 + R() * .3, col = D.tree[R() * D.tree.length | 0], xx = X + a + R() * 6 - 3, yy = Y + b + R() * 4; add(yy, () => tree(xx, yy, s, col, p ? R() > .25 : R() > .85)); } }
    else if (t === 'm') { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => is(x + a, y + b, 'm')).length, big = nb >= 3 && R() < .42, sm = nb <= 1 || (!big && R() < .3), h = big ? 88 + R() * 26 : sm ? 32 + R() * 14 : 50 + R() * 24, w = big ? 112 + R() * 18 : sm ? 50 + R() * 12 : 72 + R() * 18, ox = R() * 30 - 15, oy = R() * 18 - 9, col = [D.rock, dk(D.rock, .07), lt(D.rock, .06), dk(D.rock, .12)][R() * 4 | 0], sn = th === 'dark' || th === 'snow' || (th !== 'sand' && th !== 'demon' && big); add(Y - 7 + oy, () => peak(X + ox, Y - 7 + oy, w, h, col, sn)); if (R() > .5) add(Y - 3, () => peak(X + 20 - R() * 40, Y - 3, 34, 20, dk(D.rock, .08))); if (th === 'grass' && R() > .5) { const xx = X - 24 + R() * 48; add(Y - 2, () => tree(xx, Y - 2, .6, D.tree[1], 1)); } }
    else if (t === 'w') {
      const f = !is(x, y + 1, 'wg'); add(Y - (f ? 1 : 30), () => {
        const top = Y - T - 14; c.fillStyle = pat('stone_brick', .5); c.fillRect(x * T, top, T, T + 14); c.fillStyle = th === 'dark' ? 'rgba(60,40,90,.5)' : 'rgba(170,140,100,.3)'; c.fillRect(x * T, top, T, T + 14);
        if (f) { const g = c.createLinearGradient(0, top + 30, 0, Y); g.addColorStop(0, 'rgba(20,14,40,.12)'); g.addColorStop(1, 'rgba(20,14,40,.55)'); c.fillStyle = g; c.fillRect(x * T, top + 30, T, T - 16); c.fillStyle = INK; c.fillRect(x * T, Y - 2, T, 2); c.fillStyle = 'rgba(15,20,40,.3)'; c.fillRect(x * T, Y, T, 7); c.fillStyle = '#d8c8a8'; c.fillRect(x * T, top + 28, T, 3); }
        for (let i = 0; i < 3; i++) Art.P(c, th === 'dark' ? '#7a7090' : '#b8ab94', k => k.rect(x * T + 3 + i * 21, top - 7, 14, 11), { lw: 1.4 }); if (f && x % 3 === 1) Art.P(c, '#b03030', k => { k.moveTo(X - 8, top + 32); k.lineTo(X + 8, top + 32); k.lineTo(X + 8, Y - 14); k.lineTo(X, Y - 20); k.lineTo(X - 8, Y - 14); }, { lw: 1.3 });
      });
    }
    else if (t === 'g') add(Y - 26, () => { const l = !is(x - 1, y, 'g'), r = !is(x + 1, y, 'g'); Art.P(c, '#7a2a24', k => k.rect(x * T - 1, Y - T - 8, T + 2, 16), { lw: 1.4 }); roof(X, Y - T - 6, T + 8, 20, '#4a5a78'); if (l) Art.P(c, '#a83a30', k => k.rect(x * T, Y - T, 9, T - 6), { lw: 1.4 }); if (r) Art.P(c, '#a83a30', k => k.rect(x * T + T - 9, Y - T, 9, T - 6), { lw: 1.4 }); });
    else if (t === 'x') add(Y - 8, () => { for (let i = 0; i < 5; i++) { const a = x * T + 6 + i * 13; Art.P(c, i % 2 ? '#8a5a34' : '#a06c3f', k => { k.moveTo(a - 5, Y - 6); k.lineTo(a - 5, Y - 42); k.lineTo(a, Y - 52); k.lineTo(a + 5, Y - 42); k.lineTo(a + 5, Y - 6); }, { lw: 1.4 }); } Art.P(c, '#6a4224', k => k.rect(x * T, Y - 30, T, 6), { lw: 1.2 }); });
    else if (blk[x + ',' + y]) { const g = blk[x + ',' + y]; if (g.w) add(Y - 3, () => Blocks.draw(c, reg, x, y, g, R, D.night, th)); }
    else if (t === 'B') { const n = x * 3 + y * 7; add(Y - 3, () => Props.building(c, reg, X, Y, R, D.night, th, n)); }
    else if (t === 'S') { const n = x * 5 + y * 11; add(Y - 3, () => Props.shop(c, reg, X, Y, R, D.night, th, n)); }
    else if (t === 'C') add(Y - 8, () => { shadow(X + 3, Y - 8, 26, 7); Art.P(c, '#f4f6f8', k => k.rect(X - 25, Y - 42, 50, 34), { lw: 1.6 }); Art.P(c, '#1f8a6a', k => k.roundRect(X - 28, Y - 54, 56, 15, 3), { lw: 1.4 }); c.fillStyle = '#ff9a3a'; c.fillRect(X - 27, Y - 42, 54, 3); c.font = '13px "Black Han Sans",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('편의점', X, Y - 42); Art.P(c, '#cfeffc', k => k.rect(X - 21, Y - 35, 25, 26), { lw: 1.2 }); Art.P(c, '#9ad0e8', k => k.rect(X + 7, Y - 35, 14, 26), { lw: 1.2 }); });
    else if (t === 'E') add(Y - 10, () => { shadow(X + 2, Y - 8, 26, 7); Art.P(c, '#3a4054', k => { k.moveTo(X - 22, Y - 8); k.lineTo(X - 22, Y - 34); k.lineTo(X + 22, Y - 34); k.lineTo(X + 22, Y - 8); }, { lw: 1.6 }); for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(200,210,230,${.65 - i * .14})`; c.fillRect(X - 17 + i * 2, Y - 13 - i * 5, 34 - i * 4, 3); } Art.P(c, 'rgba(180,220,240,.75)', k => { k.moveTo(X - 27, Y - 32); k.quadraticCurveTo(X, Y - 54, X + 27, Y - 32); }, { lw: 1.6 }); Art.P(c, '#1f8a4a', k => k.roundRect(X - 22, Y - 66, 44, 16, 3), { lw: 1.4 }); c.font = '13px "Black Han Sans",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('지하철', X, Y - 53.5); });
    else if (t === 'j') { if (R() > .25) { const cl = ['#e8e8ee', '#3a4a6a', '#c83a3a', '#8a8f9a', '#e0b84a'][R() * 5 | 0]; add(Y - 14, () => { c.fillStyle = 'rgba(15,20,40,.3)'; c.fillRect(X - 13, Y - 15, 32, 6); Art.P(c, Art.cel(c, cl, X + 14, Y - 40, X - 14, Y - 12), k => k.roundRect(X - 16, Y - 28, 32, 14, 4), { lw: 1.5 }); Art.P(c, '#9ac8e0', k => { k.moveTo(X - 10, Y - 28); k.lineTo(X - 6, Y - 38); k.lineTo(X + 7, Y - 38); k.lineTo(X + 12, Y - 28); }, { lw: 1.4 }); Art.P(c, '#22202a', Art.el(X - 9, Y - 13, 4, 4)); Art.P(c, '#22202a', Art.el(X + 9, Y - 13, 4, 4)); }); } }
    else if ('OYQ'.includes(t)) add(Y - (t === 'Q' ? 8 : 44), () => Nature.spot(c, t, X, Y, th, R));
    else if ('FWKGA'.includes(t)) add(Y - (t === 'G' ? 40 : 6), () => Forts.draw(c, t, X, Y, th, R));
    else if (t === 'v') add(Y - 8, () => { house(X - 12, Y - 26, .72, '#5a6a8a'); house(X + 12, Y - 12, .86, '#a8503a'); });
    else if (t === 'h') add(Y - 10, () => { shadow(X + 3, Y - 8, 27, 8); const col = th === 'dark' || th === 'void' ? '#7a5ac0' : '#c04a3a'; Art.P(c, Art.cel(c, '#efe2c4', X + 20, Y - 50, X - 20, Y - 8), k => { k.moveTo(X - 26, Y - 9); k.lineTo(X - 20, Y - 30); k.lineTo(X, Y - 48); k.lineTo(X + 20, Y - 30); k.lineTo(X + 26, Y - 9); k.quadraticCurveTo(X, Y - 3, X - 26, Y - 9); }, { lw: 1.7 }); Art.P(c, col, k => { k.moveTo(X - 21, Y - 27); k.lineTo(X, Y - 49); k.lineTo(X + 21, Y - 27); k.lineTo(X + 11, Y - 31); k.lineTo(X, Y - 25); k.lineTo(X - 11, Y - 31); }, { lw: 1.4 }); Art.P(c, '#4a3040', k => { k.moveTo(X - 7, Y - 7); k.lineTo(X, Y - 25); k.lineTo(X + 7, Y - 7); }, { lw: 1.3 }); Art.line(c, INK, 2.4, k => { k.moveTo(X, Y - 48); k.lineTo(X, Y - 66); }); Art.P(c, col, k => { k.moveTo(X, Y - 66); k.lineTo(X + 16, Y - 61); k.lineTo(X, Y - 55); }, { lw: 1.3 }); });
    else if (t === 'a') add(Y - 20, () => { c.save(); c.shadowColor = '#b080ff'; c.shadowBlur = 18; Art.P(c, 'rgba(150,100,255,.35)', Art.el(X, Y - 32, 24, 18)); c.restore(); Art.line(c, '#e8d8ff', 1.6, k => { k.ellipse(X, Y - 32, 17, 12, 0, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; k.moveTo(X, Y - 32); k.lineTo(X + Math.cos(a) * 17, Y - 32 + Math.sin(a) * 12); } }); });
    else if ((t === '.' || t === 's' || t === 'p') && R() < (t === 'p' ? .16 : .05) && th !== 'void') { const xx = X - 20 + R() * 8, yy = Y - 40; add(yy, () => tree(xx, yy, .6, D.tree[0], 0)); }
    /* 지역 소품: 빈 칸 뒤쪽 가장자리에 작게 놓는다. 이동에는 영향이 없다 */
    if (dec && ('.spcj'.includes(t) && R() < (t === 'p' ? .2 : .13) || t === '-' && R() < .05)) { const xx = X + (R() > .5 ? 17 : -17) + R() * 6 - 3, yy = y * T + 21 + R() * 5; add(yy, () => Props.decor(c, t === 'c' && th !== 'void' ? 'fort' : reg, xx, yy, R, D.night, th)); }
    if (dec && t === '+' && !is(x, y - 1, '+=E') && x % 4 === 1) { const yy = y * T + 7; add(yy, () => Props.lamp(c, X - 20, yy, R, D.night)); }
  });
  for (const [k, lx, ly] of LM) add((ly + 1) * T - 2, () => Landmark(c, k, (lx + .5) * T, (ly + 1) * T - 6, D.night));
  objs.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
  Forts.light(c, W, Hh, th);
  return cv;
}
