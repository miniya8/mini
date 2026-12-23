/* tower.js — 무한전장: 층마다 지도와 적을 새로 만든다 */
'use strict';
/* 무한전장 생성 */
function towerStage(f) {
  const R = mulberry(f * 7919 + 3), th = ['grass', 'dry', 'sand', 'dark', 'void'][(f - 1) % 5], W_ = 12 + (R() * 4 | 0), H_ = 13; let g; const boss = f % 5 === 0;
  for (let tr = 0; tr < 40; tr++) {
    g = Array.from({ length: H_ }, () => Array(W_).fill(th === 'void' ? 'c' : '.')); const put = (t, n, s) => { for (let i = 0; i < n; i++) { let x = R() * W_ | 0, y = 2 + (R() * (H_ - 5) | 0); for (let j = 0; j < s; j++) { if (g[y] && g[y][x]) g[y][x] = t; x += R() * 3 - 1 | 0; y += R() * 3 - 1 | 0; y = clamp(y, 1, H_ - 4); x = clamp(x, 0, W_ - 1); } } };
    if (th === 'void') { put('~', 4, 6); put('a', 2, 1); } else { put('f', 4, 6); put('m', 2, 5); put('s', 1, 6); if (R() > .4) { const y = 6 + (R() * 2 | 0); for (let x = 0; x < W_; x++) g[y][x] = 'r'; g[y][2 + (R() * 3 | 0)] = '='; g[y][W_ - 3 - (R() * 2 | 0)] = '='; } put('h', 2, 1); put('v', 2, 1); }
    const S = new Set(['0,0']); const sx = W_ >> 1; const q = [[sx, H_ - 1]], seen = new Set([sx + ',' + (H_ - 1)]); while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = (g[y + b] || [])[x + a]; if (t && TER[t].mv[0] < 99 && !seen.has((x + a) + ',' + (y + b))) { seen.add((x + a) + ',' + (y + b)); q.push([x + a, y + b]); } } }
    let ok = 1; for (let y = 0; y < H_; y++) for (let x = 0; x < W_; x++) if (TER[g[y][x]].mv[0] < 99 && !seen.has(x + ',' + y)) ok = 0; if (ok) break;
  }
  const lv = 6 + Math.floor(f * 1.5), t = clamp(1 + Math.floor(lv / 8), 1, 5), pool = Object.keys(CL).filter(k => !CL[k].hero && (CL[k].t === t || (t > 1 && CL[k].t === t - 1))), en = [], used = new Set(), n = Math.min(12, 6 + (f >> 2));
  for (let i = 0; i < n; i++) { let x, y, z = 0; do { x = R() * W_ | 0; y = R() * 6 | 0; } while ((TER[g[y][x]].mv[0] >= 99 || used.has(x + ',' + y)) && z++ < 90); if (z >= 90) continue; used.add(x + ',' + y); en.push([pool[R() * pool.length | 0], 0, x, y, i % 3 ? 'h' : 'a']); }
  const B = ['janggak', 'hwaung', 'yeopo', 'dongtak', 'anryang', 'munchu', 'jangsusa', 'jwaja', 'jojo', 'jangnyo', 'juyu', 'gwanu', 'jangbi', 'jaun']; if (boss && en[0]) { en[0][0] = B[(f / 5 - 1) % B.length]; en[0][1] = 2; en[0][4] = 'a'; }
  const al = []; for (let y = H_ - 3; y < H_; y++) for (let x = (W_ >> 1) - 3; x < (W_ >> 1) + 3; x++) if (TER[g[y][x]].mv[0] < 99) al.push([x, y]);
  return { id: 't' + f, tower: f, n: f, t: '무한전장 ' + f + '층', place: boss ? '수문장의 방' : '시간의 틈', th, wx: pick(['sun', 'cloud', 'rain', 'wind']), bg: ['hill', 'swamp', 'desert', 'snow', 'snow'][(f - 1) % 5], lv, fac: ['bandit', 'yellow', 'yuan', 'dong', 'magic'][(f - 1) % 5], max: 8, map: g.map(r => r.join('')), al, en, win: { t: 'all' }, gold: 400 + f * 120, items: Object.fromEntries([[pick(['bun', 'wine', 'feast', 'scroll']), 1], ...(boss ? [[pick(['a4', 'a6', 'w5', 'w7', 'w9', 'w11', 'w15', 'r2', 'r3', 'r6']), 1]] : [])]), pre: [], post: [] };
}
