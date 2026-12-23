/* 31-forts.js — 전장마다 방어 시설을 놓는다: 보루 F, 망루 W, 바리케이드 K, 고지 R, 참호 G, 무기고 A (효과는 terrain.js)
   적의 요충지는 두텁게, 가운데에는 먼저 차지할 자리, 지키는 전장의 아군 쪽에는 방어선을 둔다. 모두 지나갈 수 있는 칸이라 길을 막지 않는다 */
'use strict';
function fortify(S) {
  if (S.forted || S.nofort) return S; S.forted = 1; const g = S.map.map(r => [...r]), H = g.length, W = g[0].length, R = mulberry(S.id.length * 131 + S.id.charCodeAt(S.id.length - 1) * 17 + W * H), town = ['city', 'night', 'demon'].includes(S.th), w = S.win, key = new Set(), P = (x, y) => x + ',' + y;
  const no = p => p && key.add(P(p[0], p[1])); S.al.slice(0, S.max + 2).forEach(no); (w.pts || []).forEach(no); no(w.at); if (w.x !== undefined) no([w.x, w.y]); for (const q of S.gim || []) { for (const L of [q.pts, q.tiles, Array.isArray(q.at) ? q.at : 0]) if (L) L.forEach(no); if (q.row) q.row.forEach(y => { for (let x = 0; x < W; x++) no([x, y]); }); if (q.col) q.col.forEach(x => { for (let y = 0; y < H; y++) no([x, y]); }); }
  const s0 = S.al[0], D = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), reach = reachSet(S), free = (x, y, set) => g[y] && g[y][x] && set.includes(g[y][x]) && !key.has(P(x, y)) && reach.has(P(x, y)), put = (x, y, t) => { g[y][x] = t; key.add(P(x, y)); };
  const find = (c, r0, r1, set, ok) => { const L = []; for (let y = c[1] - r1; y <= c[1] + r1; y++) for (let x = c[0] - r1; x <= c[0] + r1; x++) { const d = D([x, y], c); if (d >= r0 && d <= r1 && free(x, y, set) && (!ok || ok(x, y))) L.push([x, y]); } return L; }, near = (L, p) => L.sort((a, b) => D(a, p) - D(b, p));
  const OPEN = '.spjcf', ROAD = '.spjcf-+', foe = S.en.length ? [S.en.reduce((s, e) => s + e[2], 0) / S.en.length | 0, S.en.reduce((s, e) => s + e[3], 0) / S.en.length | 0] : [W >> 1, H >> 1], keep = ['survive', 'base', 'protect'].includes(w.t);
  /* 1. 요충지: 적장과 목표 둘레의 보루, 그 앞의 바리케이드 */
  const boss = S.en.filter(e => CH[e[0]] && !CH[e[0]].mon || e[1] >= 1).map(e => [e[2], e[3]]), goals = keep ? [] : [...(w.pts || []), ...(w.x !== undefined ? [[w.x, w.y]] : [])], AN = [...boss, ...goals].filter((p, i, a) => a.findIndex(q => D(p, q) < 4) === i).slice(0, 4);
  for (const p of AN) { const f = near(find(p, 1, 3, OPEN, (x, y) => !g.some((r, b) => r.some((t, a) => t === 'F' && D([a, b], [x, y]) < 4))), s0)[0]; if (f) put(...f, 'F'); const L = near(find(p, 2, 4, ROAD, (x, y) => D([x, y], s0) < D(p, s0) && D([x, y], s0) > 6), s0), a = L[0]; if (a) { put(...a, 'K'); for (const b of near(find(a, 1, 2, ROAD), p).slice(0, 2)) put(...b, R() < .6 ? 'K' : 'G'); } }
  /* 2. 가운데의 다툼거리: 고지 무리와 망루 */
  const mid = [(s0[0] + foe[0]) >> 1, (s0[1] + foe[1]) >> 1], n = Math.max(2, Math.round(W * H / 170)), used = []; for (let i = 0; i < n; i++) { const L = find(mid, i ? 2 : 0, 7 + i * 2, OPEN, (x, y) => D([x, y], s0) > 4 && used.every(u => D(u, [x, y]) > 4)); if (!L.length) break; const c = L[R() * L.length | 0]; used.push(c); if (!town && S.th !== 'void' && i % 2 === 0) { put(...c, 'R'); for (const b of near(find(c, 1, 2, '.sf'), c).slice(0, 2 + (R() * 3 | 0))) put(...b, 'R'); } else put(...c, i % 3 === 2 ? 'F' : 'W'); }
  /* 3. 아군 쪽 방어선 */
  { const c = w.at || s0, L = near(find(c, 2, 5, ROAD), foe); for (const b of L.slice(0, keep ? 5 : 2)) put(...b, keep ? 'KKGFW'[key.size % 5] : 'KG'[key.size % 2]); }
  /* 4. 무기고 하나 */
  if (W * H > 230) { const L = find(mid, 4, 14, OPEN, (x, y) => D([x, y], s0) > 6); if (L.length) put(...L[R() * L.length | 0], 'A'); }
  S.map = g.map(r => r.join('')); 
  /* 5. 시설 가까이의 적은 그 자리에 들어가 지킨다 */
  const at = new Set(S.en.map(e => P(e[2], e[3]))); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ('FWG'.includes(g[y][x]) && !at.has(P(x, y)) && D([x, y], s0) > 7) { const e = S.en.filter(e => !boss.some(b => b[0] === e[2] && b[1] === e[3]) && !'FWG'.includes(g[e[3]][e[2]]) && (g[y][x] === 'W' ? ['B', 'M', 'E'] : ['F', 'P', 'B', 'E']).includes(e[0]) && e[4] !== 'a' && D([e[2], e[3]], [x, y]) <= 5)[0]; if (e) { at.delete(P(e[2], e[3])); e[2] = x; e[3] = y; e[4] = 'd'; at.add(P(x, y)); } }
  return S;
}
for (const S of ST_) fortify(S);
{ const t0 = towerStage; towerStage = f => fortify(t0(f)); if (typeof huntStage === 'function') { const h0 = huntStage; huntStage = id => { const S = h0(id); return S && fortify(S); }; } }
