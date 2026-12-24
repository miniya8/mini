/* 00-mapgen.js — 짧은 명령으로 전장을 만든다. 칸이 막히면 자동으로 가까운 빈칸에 배치된다
   크기 "16x14" 다음에 명령을 띄어 쓴다 (좌표는 0부터, 뒤에 쓴 명령이 덮어쓴다)
   rv7 rh6 rv7:2-9  세로/가로 길(강 위는 다리)      wv11-12 wh7  강       dv/dh 깊은 물
   A/S/F/P/M/J/Z/X/K/c x,y,w,h  아파트/상가/숲/공원/산/주차장/황무지/목책/갑판/성안
   Cx,y 편의점  Ex,y 지하철역  Hx,y 병영  Vx,y 마을  Tx,y 제단  Qx,y,w,h[,n|s]  성(문 방향)
   Lhanbit,x,y  상징물
   적 문자열: F보병 P창병 C기병 B궁병 M책사 H의원 T경보 D무희 E공병 + x,y + a/h/d, !정예 */
'use strict';
function buildMap(o) {
  const [size, ...cmd] = o.map.split(' '), [W, H] = size.split('x').map(Number), city = ['city', 'night', 'demon'].includes(o.th), g = Array.from({ length: H }, () => Array(W).fill(o.th === 'void' ? 'c' : '.')), lm = [], R = mulberry(o.id.length * 97 + o.id.charCodeAt(o.id.length - 1) * 31 + o.id.charCodeAt(0));
  const set = (x, y, t) => { if (g[y] && g[y][x] !== undefined) g[y][x] = t; }, rect = (a, t) => { const [x, y, w = 1, h = 1] = a; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, t); }, road = (x, y) => { const t = (g[y] || [])[x]; if (t === undefined) return; set(x, y, 'r~='.includes(t) ? '=' : t === 'w' ? 'g' : city && !'mf'.includes(t) ? '+' : '-'); };
  for (const q of cmd) {
    if (!q) continue; const k = q[0], n = q.slice(1); if (k === 'r' || k === 'w' || k === 'd') { const v = q[1] === 'v', [a, b] = q.slice(2).split(':'), [p0, p1] = a.split('-').map(Number), [s0, s1] = b ? b.split('-').map(Number) : [0, 99]; for (let p = p0; p <= (p1 ?? p0); p++) for (let s = s0; s <= Math.min(s1, (v ? H : W) - 1); s++) { const x = v ? p : s, y = v ? s : p; k === 'r' ? road(x, y) : set(x, y, k === 'w' ? 'r' : '~'); } continue; }
    if (k === 'L') { const [nm, x, y] = n.split(','); lm.push([nm, +x, +y]); set(+x, +y, 'L'); if (!['pavil', 'hanbit', 'indep', 'throne'].includes(nm)) { set(+x - 1, +y, 'L'); set(+x + 1, +y, 'L'); } continue; }
    const a = n.split(',').map((v, i) => i === 4 ? v : +v); if (k === 'Q') { const [x, y, w, h, s = 's'] = a; rect([x, y, w, h], 'w'); rect([x + 1, y + 1, w - 2, h - 2], 'c'); const m = x + (w >> 1); if (s === 's' || s === 'b') { set(m, y + h - 1, 'g'); set(m - 1, y + h - 1, 'g'); } if (s === 'n' || s === 'b') { set(m, y, 'g'); set(m - 1, y, 'g'); } continue; }
    const t = { A: 'B', S: 'S', F: 'f', P: 'p', M: 'm', J: 'j', Z: 's', X: 'x', K: 'k', c: 'c', C: 'C', E: 'E', H: 'h', V: 'v', T: 'a', D: '~', '.': '.' }[k]; if (!t) throw Error('지도 명령 ' + q); if (k === 'F' && a[2] * a[3] > 3) { const [x, y, w, h] = a; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (R() < .8) set(x + i, y + j, 'f'); } else rect(a, t);
  }
  const map = g.map(r => r.join('')), ok = (x, y) => g[y] && g[y][x] && TER[g[y][x]].mv[0] < 99, near = (x, y, f) => { for (let r = 0; r < 30; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) === r && f(x + i, y + j)) return [x + i, y + j]; return [x, y]; };
  const s0 = near(...o.sp, ok), seen = new Set([s0 + '']), q = [s0], al = []; while (q.length) { const [x, y] = q.shift(); if (al.length < 12) al.push([x, y]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ok(x + i, y + j) && !seen.has((x + i) + ',' + (y + j))) { seen.add((x + i) + ',' + (y + j)); q.push([x + i, y + j]); } }
  /* 소용돌이로만 갈 수 있는 섬도 전장에 넣는다 */ for (const G_ of o.gim || []) if (G_.k === 'warp') for (const p of G_.pts) if (ok(...p) && !seen.has(p + '')) { seen.add(p + ''); const z = [p]; while (z.length) { const [x, y] = z.shift(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ok(x + i, y + j) && !seen.has((x + i) + ',' + (y + j))) { seen.add((x + i) + ',' + (y + j)); z.push([x + i, y + j]); } } }
  const used = new Set(al.slice(0, 10).map(String)), put = (x, y) => { const p = near(x, y, (a, b) => seen.has(a + ',' + b) && !used.has(a + ',' + b)); used.add(p + ''); return p; };
  const parse = L => { if (typeof L === 'string') L = [L]; const out = []; for (const e of L) { if (typeof e !== 'string') { out.push(e); continue; } for (const w of e.split(' ')) { const m = w.match(/^([A-Z])(\d+),(\d+)([ahd]?)(!?)$/); if (!m) throw Error('적 표기 ' + w); out.push([m[1], m[5] ? 1 : 0, +m[2], +m[3], m[4] || 'h']); } } return out; };
  const en = parse(o.en).map(e => { const [x, y] = put(e[2], e[3]); return [e[0], e[1], x, y, ...e.slice(4)]; }), guest = (o.guest || []).map(e => { const [x, y] = put(e[2], e[3]); return [e[0], e[1], x, y, ...e.slice(4)]; }), rein = (o.rein || []).map(r => ({ ...r, en: parse(r.en) })); if (o.win.t === 'reach') { const [x, y] = near(o.win.x, o.win.y, (a, b) => seen.has(a + ',' + b)); o.win.x = x; o.win.y = y; }
  return { map, lm, al, en, guest, rein, reach: seen.size / (W * H) };
}
/* 병종 글자 → 레벨에 맞는 병과 */
const LETTER = { F: 'foot', P: 'spear', C: 'cav', B: 'bow', M: 'strat', H: 'doctor', T: 'thief', D: 'dancer', E: 'engineer' }, FOETLV = [0, 1, 10, 19, 27, 34];
function autoClass(ch, lv, seed) { const ln = LETTER[ch]; if (!ln) return ch; let t = 1; for (let i = 2; i <= 5; i++) if (lv >= FOETLV[i]) t = i; if (seed % 3 === 0 && t > 1) t--; const L = Object.keys(CL).filter(k => CL[k].t === t && lineOf(k) === ln && !CL[k].hero); return L[seed % L.length]; }
