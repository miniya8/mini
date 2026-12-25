/* siting.js — 마을·편의점·무기고·병영·샘 같은 특수 건물의 자리 살피기
   바로 아래 칸에 높은 건물이 서면 그림이 가려 들어갈 수 없는 곳처럼 보이고, 산이나 벽에 갇히면 정말 닿을 수 없다
   그런 건물은 가장 가까운 트인 칸과 자리를 맞바꾼다. 보물 상자와 떠돌이의 자리는 gimmick.js 의 Gim.spots 가 고른다 */
'use strict';
const Site = (() => {
  const Z = {}, SPEC = 'vChaAOQFWR', WALL = 'BLSw', FREE = '.pscj', FAR = 5;
  /* 그 전장에서 물건을 피해야 하는 칸: 출발 자리, 적, 손님, 목표 */
  const kept = S => { const K = new Set(), add = (x, y) => K.add(x + ',' + y), w = S.win || {}; for (const p of S.al || []) add(p[0], p[1]); for (const L of [S.en, S.guest, Array.isArray(S.army) ? S.army : [], ...(S.rein || []).map(r => r.en)]) for (const e of L || []) add(e[2], e[3]); for (const p of w.pts || []) add(...p); if (w.at) add(...w.at); if (w.x !== undefined) add(w.x, w.y); for (const g of S.gim || []) for (const p of g.pts || g.tiles || (Array.isArray(g.at) ? g.at : [])) add(p[0], p[1]); return K; };
  /* 걸어서 닿는 칸. mt 0 보병, 1 기병 */
  const flood = (S, g, mt) => { const at = (x, y) => TER[(g[y] || [])[x]], ok = (x, y) => { const t = at(x, y); return t && t.mv[mt] < (mt ? 9 : 99); }, W = (S.gim || []).filter(q => q.k === 'warp').flatMap(q => q.pts || []), q = [[...S.al[0]], ...W.map(p => [...p])], seen = new Set(q.map(p => p[0] + ',' + p[1])); for (let i = 0; i < q.length; i++) for (const [a, b] of D4) { const x = q[i][0] + a, y = q[i][1] + b, k = x + ',' + y; if (ok(x, y) && !seen.has(k)) { seen.add(k); q.push([x, y]); } } return seen; };
  Z.bad = (S, g = S.map) => { const F = flood(S, g, 0), C = flood(S, g, 1), L = []; for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) { const t = g[y][x]; if (!SPEC.includes(t)) continue; const k = x + ',' + y; if (!F.has(k) || t !== 'W' && !C.has(k) || WALL.includes((g[y + 1] || [])[x] || ' ')) L.push([x, y]); } return L; };
  Z.fix = S => {
    if (!S || !S.map || !S.al || !S.al[0]) return S; const g = S.map.map(r => [...r]), L = Z.bad(S, g); if (!L.length) return S; const K = kept(S), C = flood(S, g, 1), H = g.length, W = g[0].length; let n = 0;
    for (const [x, y] of L) { const t = g[y][x]; let best = null, bv = 99; for (let b = Math.max(1, y - FAR); b <= Math.min(H - 2, y + FAR); b++) for (let a = Math.max(1, x - FAR); a <= Math.min(W - 2, x + FAR); a++) { const d = Math.abs(a - x) + Math.abs(b - y), k = a + ',' + b; if (!d || d > FAR || !FREE.includes(g[b][a]) || !C.has(k) || K.has(k) || WALL.includes(g[b + 1][a])) continue; const open = D4.filter(([p, q]) => { const z = TER[(g[b + q] || [])[a + p]]; return z && z.mv[1] < 9; }).length; if (open < 3) continue; const v = d - open * .3; if (v < bv) { bv = v; best = [a, b]; } } if (best) { const [a, b] = best; g[y][x] = g[b][a]; g[b][a] = t; n++; } }
    if (n) S.map = g.map(r => r.join('')); return S;
  };
  /* ───── 부대가 서도 되는 칸 ─────
     출발 자리에서 그 병종이 걸어서 닿고(기병은 산과 망루에 못 오른다), 산·강·상가·벽 위가 아니며, 바로 아래의 높은 건물에 가려지지 않는 곳. mt 1 은 기병 */
  Z.kind = k => { const c = CH[k] ? CH[k].cl : LETTER[k] || k; return CL[c] ? KIND[CL[c].k].mt : 0; };
  Z.stand = (S, mt = 0) => { const g = S.map, F = flood(S, g, mt), O = new Set(); for (const k of F) { const [x, y] = k.split(',').map(Number), t = g[y][x]; if ('BLSmr~wx'.includes(t) || mt === 1 && TER[t].mv[1] > 5 || 'BLw'.includes((g[y + 1] || [])[x] || ' ')) continue; O.add(k); } return O; };
  /* 적, 손님, 동맹, 증원, 우리 출발 자리를 모두 살펴 어긋난 것을 가장 가까운 좋은 칸으로 옮긴다 */
  Z.settle = S => {
    if (!S || !S.map || !S.al || !S.al[0] || S.trial) return S; const A = [Z.stand(S, 0), Z.stand(S, 1)], K = kept({ ...S, en: [], guest: [], army: [], rein: [], al: [] }), used = new Set(), n0 = Math.min(S.al.length, (S.max || 6) + 2);
    const near = (x, y, O, R) => { for (let r = 0; r <= R; r++) for (let b = -r; b <= r; b++) for (let a = -(r - Math.abs(b)); a <= r - Math.abs(b); a += Math.max(1, 2 * (r - Math.abs(b)))) { const k = (x + a) + ',' + (y + b); if (O.has(k) && !used.has(k) && !K.has(k)) return [x + a, y + b]; } return null; };
    /* 출발 자리는 기병도 설 수 있어야 한다 */ S.al = S.al.map((p, i) => { const k = p[0] + ',' + p[1], q = A[1].has(k) && !used.has(k) ? p : near(p[0], p[1], A[1], 9) || p; used.add(q + ''); return q; });
    const fit = L => L.map(e => { const O = A[Z.kind(e[0]) === 1 ? 1 : 0], k = e[2] + ',' + e[3], q = O.has(k) && !used.has(k) ? [e[2], e[3]] : near(e[2], e[3], O, 16); if (!q) { used.add(k); return e; } used.add(q + ''); if (q[0] === e[2] && q[1] === e[3]) return e; const o = [...e]; o[2] = q[0]; o[3] = q[1]; return o; });
    if (S.guest) S.guest = fit(S.guest); if (Array.isArray(S.army)) S.army = fit(S.army); S.en = fit(S.en); if (S.rein) S.rein = S.rein.map(r => ({ ...r, en: fit(r.en) })); return S;
  };
  for (const id in STG) Z.settle(Z.fix(STG[id]));
  { const own = S => S && S !== STG[S.id] && !S.trial && S.map ? Z.settle(Z.fix({ ...S })) : S; const s0 = stageOf; stageOf = id => own(s0(id)); const t0 = towerStage; towerStage = f => own(t0(f)); }
  return Z;
})();
