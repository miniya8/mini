/* 33-nature.js — 전장에 자연 지형을 놓는다: 옹달샘 O, 꽃밭 Y, 서낭당 Q (효과는 terrain.js). 안개 끼는 전장도 여기서 정한다
   모두 걸어 지나갈 수 있는 칸이고, 출발 자리·적의 자리·목표·장치 칸은 건드리지 않는다 */
'use strict';
function wildify(S) {
  if (S.wild || S.nofort || S.th === 'void' || !S.map) return S; S.wild = 1; const g = S.map.map(r => [...r]), H = g.length, W = g[0].length, key = new Set(), no = p => p && key.add(p[0] + ',' + p[1]), w = S.win; let h = 7; for (const q of S.id) h = h * 33 + q.charCodeAt(0) >>> 0; const R = mulberry(h);
  S.al.forEach(no); S.en.forEach(e => no([e[2], e[3]])); for (const L of [S.guest, S.army]) if (Array.isArray(L)) L.forEach(e => no([e[2], e[3]])); (w.pts || []).forEach(no); no(w.at); if (w.x !== undefined) no([w.x, w.y]);
  for (const q of S.gim || []) { for (const L of [q.pts, q.tiles, Array.isArray(q.at) ? q.at : 0]) if (Array.isArray(L)) L.forEach(no); if (q.row) q.row.forEach(y => { for (let x = 0; x < W; x++) no([x, y]); }); if (q.col) q.col.forEach(x => { for (let y = 0; y < H; y++) no([x, y]); }); }
  const reach = reachSet(S), L = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ('.p'.includes(g[y][x]) && !key.has(x + ',' + y) && reach.has(x + ',' + y)) L.push([x, y]); if (L.length < 12) return S;
  const used = [], put = t => { for (let i = 0; i < 40; i++) { const p = L[R() * L.length | 0]; if (used.some(u => Math.abs(u[0] - p[0]) + Math.abs(u[1] - p[1]) < 5) || g[p[1]][p[0]] === t) continue; used.push(p); g[p[1]][p[0]] = t; return p; } return 0; };
  if (S.th !== 'demon') put('O'); if (W * H > 200 || S.th === 'demon') put('Q');
  if (!['demon', 'snow', 'dark'].includes(S.th)) for (let n = Math.max(1, Math.round(W * H / 210)); n--;) { const p = put('Y'); if (p) for (const [a, b] of D4) { const x = p[0] + a, y = p[1] + b; if (L.some(q => q[0] === x && q[1] === y) && '.p'.includes(g[y][x]) && R() < .55) g[y][x] = 'Y'; } }
  S.map = g.map(r => r.join('')); return S;
}
for (const i of ['a_arb', 'c4a', 'k_muryeong', 'al3', 'k_gaya', 'q_letter', 'b_soje', 'h2b']) if (STG[i]) STG[i].wx = 'fog';
for (const S of ST_) wildify(S);
{ const t0 = towerStage; towerStage = f => wildify(t0(f)); if (typeof huntStage === 'function') { const h0 = huntStage; huntStage = id => { const S = h0(id); return S && wildify(S); }; } }
