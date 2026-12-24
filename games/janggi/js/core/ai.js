/* =========================================================
 * v4.59 장기 AI — 새 두뇌
 *  - ENGINE(): 화면과 따로 도는 일꾼(Worker)에서 계산 → 생각하는 동안에도 화면이 안 멈춤
 *    (일꾼을 못 쓰는 곳에서는 같은 코드를 짧은 시간만 바로 돌림)
 *  - 읽는 법: 반복 심화 + 알파베타(PVS) · 읽은 판 기억(치환표) · 잡는 수만 끝까지 더 읽기 · 한 수 쉬어 보기 가지치기 · 가망 없는 수 얕게 읽기
 *  - 같은 판이 되풀이되는 수는 피함 (history 로 지나온 판을 받음)
 *  - 난이도 수치는 config.js difficulties, 성격은 personas
 *  쓰는 법: MJ.AI.ask(board, side, diff, persona, { past }) → Promise<{ m, score, depth }>  ·  MJ.AI.rate(board, turn) → Promise<점수(turn 쪽)>  ·  MJ.AI.think(...) 바로 계산(시험용)
 * ========================================================= */
if (typeof importScripts === 'function') self.MJ = {};   // 이 파일이 일꾼(Worker)으로도 쓰임
MJ.AI = (function () {
  function ENGINE() {
    'use strict';
    const V = [0, 0, 1300, 700, 500, 300, 300, 200], KING = 100000, MATE = 90000, TY = 'KRCHEAP';   // 1궁 2차 3포 4마 5상 6사 7졸
    const PAL = new Uint8Array(90); [3, 4, 5, 12, 13, 14, 21, 22, 23].forEach(i => { PAL[i] = 1; PAL[i + 63] = 2; });
    const DG = { 3: [13], 5: [13], 21: [13], 23: [13], 13: [3, 5, 21, 23], 66: [76], 68: [76], 84: [76], 86: [76], 76: [66, 68, 84, 86] };
    /* 미리 계산: 네 방향 줄 · 궁 안 걸음 · 마·상 길 · 졸 걸음 · 궁 대각선 */
    const RAY = [], STEP = [], HO = [], EL = [], PW = [[], []], DL = [];
    for (let i = 0; i < 90; i++) {
      const r = (i / 9) | 0, c = i % 9, ok = (y, x) => y >= 0 && y < 10 && x >= 0 && x < 9, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      RAY[i] = D.map(([y, x]) => { const o = []; for (let k = 1; ok(r + y * k, c + x * k); k++) o.push((r + y * k) * 9 + c + x * k); return o; });
      const st = []; if (PAL[i]) { D.forEach(([y, x]) => { if (ok(r + y, c + x)) { const j = (r + y) * 9 + c + x; if (PAL[j] === PAL[i]) st.push(j); } }); (DG[i] || []).forEach(j => st.push(j)); } STEP[i] = st;
      const h = [], e = []; D.forEach(([y, x]) => { if (!ok(r + y, c + x)) return; const leg = (r + y) * 9 + c + x; [-1, 1].forEach(s => { const y1 = y ? r + 2 * y : r + s, x1 = y ? c + s : c + 2 * x; if (!ok(y1, x1)) return; const m = y1 * 9 + x1; h.push(leg, m); const y2 = y ? y1 + y : y1 + s, x2 = y ? x1 + s : x1 + x; if (ok(y2, x2)) e.push(leg, m, y2 * 9 + x2); }); }); HO[i] = h; EL[i] = e;
      [-1, 1].forEach((f, s) => { const o = []; [[f, 0], [0, -1], [0, 1]].forEach(([y, x]) => { if (ok(r + y, c + x)) o.push((r + y) * 9 + c + x); }); (DG[i] || []).forEach(j => { if (((j / 9) | 0) === r + f) o.push(j); }); PW[s][i] = o; });
      DL[i] = []; [[3, 13, 23], [5, 13, 21], [66, 76, 86], [68, 76, 84]].forEach(l => { const k = l.indexOf(i); if (k === 0) DL[i].push([l[1], l[2]]); if (k === 2) DL[i].push([l[1], l[0]]); if (k === 1) { DL[i].push([l[0]]); DL[i].push([l[2]]); } });
    }
    /* 자리 점수 (초 기준, 한은 뒤집음) */
    const PST = []; for (let t = 0; t < 8; t++) { PST[t] = [new Int16Array(90), new Int16Array(90)]; }
    for (let i = 0; i < 90; i++) {
      const r = (i / 9) | 0, c = i % 9, adv = 9 - r, cen = 4 - Math.abs(c - 4), pal = r <= 2 && c >= 3 && c <= 5; let v = [0, 0, 0, 0, 0, 0, 0, 0];
      v[1] = i === 85 ? 26 : i === 76 ? 8 : r === 9 ? 18 : 0; v[6] = r === 9 ? 6 : r === 8 ? 10 : 2; if (i === 75 || i === 77 || i === 84 || i === 86) v[6] += 5;
      v[7] = [0, 0, 0, 0, 14, 26, 44, 60, 52, 8][adv] + cen * 4 + (pal && adv < 9 ? 26 : 0); v[4] = cen * 7 + [-14, -6, 4, 12, 18, 26, 30, 26, 16, 0][adv]; v[5] = cen * 5 + [-12, 0, 8, 12, 12, 14, 8, 4, 0, -4][adv];
      v[3] = cen * 5 + [8, 8, 14, 4, 2, 0, 0, 6, 10, 10][adv] + (c === 4 ? 14 : 0); v[2] = [0, 6, 4, 6, 10, 14, 20, 26, 28, 24][adv] + cen * 2;
      for (let t = 1; t < 8; t++) { PST[t][0][i] = v[t]; PST[t][1][89 - i] = v[t]; }
    }
    let sd = 20261222; const rnd = () => { sd ^= sd << 13; sd ^= sd >>> 17; sd ^= sd << 5; return sd | 0; };
    const Z1 = new Int32Array(90 * 16), Z2 = new Int32Array(90 * 16); for (let i = 0; i < 1440; i++) { Z1[i] = rnd(); Z2[i] = rnd(); } const S1 = rnd(), S2 = rnd();
    /* 판: B[칸] = 기물 번호(0 빈칸) · T 종류 · S 진영(0 초, 1 한) */
    const B = new Uint8Array(90), T = new Uint8Array(64), S = new Uint8Array(64), POS = new Int16Array(64), FZ = new Uint8Array(64), SH = new Uint8Array(64); let NP = 0, h1 = 0, h2 = 0, side = 0, mat = 0, big = [0, 0];
    const BIT = 17, TN = 1 << BIT, TK = new Int32Array(TN), TV = new Int32Array(TN), TM = new Int16Array(TN), TD = new Int8Array(TN), TF = new Uint8Array(TN); let P = PST;
    const HIS = new Int32Array(2 * 8100), KIL = new Int32Array(256), MV = Array.from({ length: 128 }, () => new Int32Array(160)), SC = Array.from({ length: 128 }, () => new Int32Array(160)), REP = new Map(), LINE = [];
    let nodes = 0, stop = 0, dead = false; const now = () => performance.now();

    function gen(ply, caps) {   // 의사 합법수: from*90+to. 돌려주는 값 = 개수
      const M = MV[ply]; let n = 0; const s = side;
      for (let p = 1; p <= NP; p++) {
        const i = POS[p]; if (i < 0 || S[p] !== s || FZ[p]) continue; const t = T[p], f = i * 90;
        const put = j => { const q = B[j]; if (q) { if (S[q] === s || SH[q]) return; } else if (caps) return; M[n++] = f + j; };
        if (t === 1 || t === 6) { const L = STEP[i]; for (let k = 0; k < L.length; k++) put(L[k]); }
        else if (t === 7) { const L = PW[s][i]; for (let k = 0; k < L.length; k++) put(L[k]); }
        else if (t === 4) { const L = HO[i]; for (let k = 0; k < L.length; k += 2) if (!B[L[k]]) put(L[k + 1]); }
        else if (t === 5) { const L = EL[i]; for (let k = 0; k < L.length; k += 3) if (!B[L[k]] && !B[L[k + 1]]) put(L[k + 2]); }
        else if (t === 2) { for (let d = 0; d < 4; d++) { const L = RAY[i][d]; for (let k = 0; k < L.length; k++) { put(L[k]); if (B[L[k]]) break; } } const D = DL[i]; for (let d = 0; d < D.length; d++) for (let k = 0; k < D[d].length; k++) { put(D[d][k]); if (B[D[d][k]]) break; } }
        else {
          for (let d = 0; d < 4; d++) { const L = RAY[i][d]; let k = 0; while (k < L.length && !B[L[k]]) k++; if (k >= L.length || T[B[L[k]]] === 3) continue; for (k++; k < L.length; k++) { const q = B[L[k]]; if (!q) { if (!caps) M[n++] = f + L[k]; } else { if (T[q] !== 3) put(L[k]); break; } } }
          const D = DL[i]; for (let d = 0; d < D.length; d++) if (D[d].length === 2) { const m = B[D[d][0]], q = B[D[d][1]]; if (m && T[m] !== 3 && !(q && T[q] === 3)) put(D[d][1]); }
        }
      }
      return n;
    }
    /* s 진영 궁이 잡힐 수 있나 (궁 자리에서 거꾸로 봄) */
    function hit(i, by) {
      for (let d = 0; d < 4; d++) { const L = RAY[i][d]; let sc = 0; for (let k = 0; k < L.length; k++) { const q = B[L[k]]; if (!q) continue; if (!sc) { if (S[q] === by && !FZ[q] && T[q] === 2) return true; if (T[q] === 3) break; sc = 1; } else { if (T[q] === 3 && S[q] === by && !FZ[q]) return true; break; } } }
      const A = DL[i]; for (let d = 0; d < A.length; d++) { const a = B[A[d][0]]; if (a) { if (T[a] === 2 && S[a] === by && !FZ[a]) return true; } if (A[d].length === 2) { const b = B[A[d][1]]; if (b && S[b] === by && !FZ[b]) { if (!a && T[b] === 2) return true; if (a && T[a] !== 3 && T[b] === 3) return true; } } }
      for (let p = 1; p <= NP; p++) { const j = POS[p]; if (j < 0 || S[p] !== by || FZ[p]) continue; const t = T[p];
        if (t === 4) { const L = HO[j]; for (let k = 0; k < L.length; k += 2) if (L[k + 1] === i && !B[L[k]]) return true; } else if (t === 5) { const L = EL[j]; for (let k = 0; k < L.length; k += 3) if (L[k + 2] === i && !B[L[k]] && !B[L[k + 1]]) return true; } else if (t === 7) { if (PW[by][j].includes(i)) return true; } else if ((t === 1 || t === 6) && STEP[j].includes(i)) return true; }
      return false;
    }
    const kpos = [0, 0]; const checked = s => POS[kpos[s]] < 0 || hit(POS[kpos[s]], 1 - s);
    const key = p => (T[p] | S[p] << 3);
    function make(m) {
      const a = (m / 90) | 0, b = m % 90, p = B[a], q = B[b], s = side, t = T[p], sg = s ? -1 : 1;
      h1 ^= Z1[a * 16 + key(p)] ^ Z1[b * 16 + key(p)] ^ S1; h2 ^= Z2[a * 16 + key(p)] ^ Z2[b * 16 + key(p)] ^ S2; mat += sg * (P[t][s][b] - P[t][s][a]);
      if (q) { h1 ^= Z1[b * 16 + key(q)]; h2 ^= Z2[b * 16 + key(q)]; mat += sg * (V[T[q]] + P[T[q]][1 - s][b]); POS[q] = -1; big[1 - s] -= T[q] > 1 && T[q] < 6 ? 1 : 0; }
      B[b] = p; B[a] = 0; POS[p] = b; side = 1 - s; return q;
    }
    function undo(m, q) {
      const a = (m / 90) | 0, b = m % 90, p = B[b], s = 1 - side, t = T[p], sg = s ? -1 : 1; side = s;
      h1 ^= Z1[a * 16 + key(p)] ^ Z1[b * 16 + key(p)] ^ S1; h2 ^= Z2[a * 16 + key(p)] ^ Z2[b * 16 + key(p)] ^ S2; mat -= sg * (P[t][s][b] - P[t][s][a]);
      B[a] = p; POS[p] = a; B[b] = q; if (q) { h1 ^= Z1[b * 16 + key(q)]; h2 ^= Z2[b * 16 + key(q)]; mat -= sg * (V[T[q]] + P[T[q]][1 - s][b]); POS[q] = b; big[1 - s] += T[q] > 1 && T[q] < 6 ? 1 : 0; }
    }
    let HAN = 150;
    /* 판 점수(둘 쪽 기준): 기물값 + 자리 + 차 길 + 사 지킴 + 이웃 졸 */
    function evalu() {
      let v = mat - HAN, g = [0, 0], pw = [0, 0];
      for (let p = 1; p <= NP; p++) {
        const i = POS[p]; if (i < 0) continue; const t = T[p], s = S[p]; let x = 0;
        if (t === 2) { let n = 0; for (let d = 0; d < 4; d++) { const L = RAY[i][d]; for (let k = 0; k < L.length && !B[L[k]]; k++) n++; } x = n * 3 - 18; const k = POS[kpos[1 - s]]; if (k >= 0 && (k % 9 === i % 9 || ((k / 9) | 0) === ((i / 9) | 0))) x += 14; }
        else if (t === 4) { const L = HO[i]; let n = 0; for (let k = 0; k < L.length; k += 2) if (!B[L[k]]) n++; x = n * 4 - 16; }
        else if (t === 5) { const L = EL[i]; let n = 0; for (let k = 0; k < L.length; k += 3) if (!B[L[k]] && !B[L[k + 1]]) n++; x = n * 4 - 10; }
        else if (t === 6) g[s]++;
        else if (t === 7) { const c = i % 9; if (c < 8) { const q = B[i + 1]; if (q && T[q] === 7 && S[q] === s) x = 12; } }
        v += s ? -x : x;
      }
      for (let s = 0; s < 2; s++) { const x = -big[1 - s] * [22, 9, 0][g[s]]; v += s ? -x : x; }
      return side ? -v : v;
    }
    const tick = () => { if ((++nodes & 1023) === 0 && now() > stop) { dead = true; } return dead; };
    function pick(M, C, n, k) { let b = k; for (let j = k + 1; j < n; j++) if (C[j] > C[b]) b = j; if (b !== k) { let x = M[k]; M[k] = M[b]; M[b] = x; x = C[k]; C[k] = C[b]; C[b] = x; } return M[k]; }
    function quiet(a, b, ply, d) {
      if (tick()) return 0; let best = evalu(); if (best >= b || ply > 110) return best; if (best > a) a = best; const st = best;
      const n = gen(ply, true), M = MV[ply], C = SC[ply]; for (let k = 0; k < n; k++) { const q = B[M[k] % 90]; C[k] = (T[q] === 1 ? 1e6 : V[T[q]] * 16) - V[T[B[(M[k] / 90) | 0]]]; }
      for (let k = 0; k < n; k++) { const m = pick(M, C, n, k), t = T[B[m % 90]]; if (t === 1) return KING - ply; if (d <= 0 || st + V[t] + 120 < a) continue;
        const from = T[B[(m / 90) | 0]]; if (V[from] > V[t] + 60 && d < 5) { const q0 = make(m), bad = hit(m % 90, side); undo(m, q0); if (bad) continue; }   // 큰 기물로 지켜진 작은 기물 잡기는 건너뜀
        const q = make(m), v = -quiet(-b, -a, ply + 1, d - 1); undo(m, q); if (dead) return 0; if (v > best) { best = v; if (v > a) { a = v; if (a >= b) break; } } }
      return best;
    }
    function search(d, a, b, ply, nul) {
      if (tick()) return 0; if (ply > 100) return evalu();
      const s = side, inC = checked(s); if (POS[kpos[s]] < 0) return -KING + ply; if (inC && ply < 40) d++;
      if (ply) { let c = 0; for (let k = LINE.length - 2; k >= 0; k -= 2) if (LINE[k] === h1) { c = 1; break; } if (c || (REP.get(h1) || 0) > 1) return inC ? -30 : -45; }   // 되풀이는 살짝 손해로 봄
      if (d <= 0) return quiet(a, b, ply, 6);
      const ix = h1 & (TN - 1), a0 = a; let tm = 0; if (TK[ix] === h2 && TF[ix]) { tm = TM[ix]; if (ply && TD[ix] >= d) { let v = TV[ix]; if (v > MATE) v -= ply; else if (v < -MATE) v += ply; const f = TF[ix]; if (f === 1 || (f === 2 && v >= b) || (f === 3 && v <= a)) return v; } }
      const pv = b - a > 1; let ev = 0;
      if (!pv && !inC) {
        ev = evalu(); if (d <= 3 && ev - 130 * d >= b && Math.abs(b) < MATE) return ev;
        if (nul && d >= 3 && ev >= b && big[s] > 0) { side = 1 - s; h1 ^= S1; h2 ^= S2; LINE.push(0); const v = -search(d - 3 - (d > 6 ? 1 : 0), -b, -b + 1, ply + 1, false); LINE.pop(); side = s; h1 ^= S1; h2 ^= S2; if (dead) return 0; if (v >= b && v < MATE) return v; }
      }
      const n = gen(ply, false), M = MV[ply], C = SC[ply], H = s * 8100, k1 = KIL[ply * 2], k2 = KIL[ply * 2 + 1]; for (let k = 0; k < n; k++) { const m = M[k], q = B[m % 90]; C[k] = q ? (T[q] === 1 ? 1e9 : 1e7 + V[T[q]] * 16 - V[T[B[(m / 90) | 0]]]) : m === k1 ? 9e6 : m === k2 ? 8.9e6 : HIS[H + m]; if (m === tm) C[k] += 5e8; }
      let best = -KING * 2, bm = 0, cnt = 0; LINE.push(h1);
      for (let k = 0; k < n; k++) {
        const m = pick(M, C, n, k), q0 = B[m % 90]; if (q0 && T[q0] === 1) { best = KING - ply; bm = m; break; }
        const q = make(m); if (checked(s)) { undo(m, q); continue; } cnt++;
        if (!pv && !inC && !q && d <= 3 && cnt > 6 + d * d * 3 && best > -MATE && !checked(1 - s)) { undo(m, q); continue; }
        let v; if (cnt === 1) v = -search(d - 1, -b, -a, ply + 1, true);
        else { let r = 0; if (d >= 3 && cnt > 3 && !q && !inC) { r = cnt > 12 ? 2 : 1; if (d > 6 && cnt > 8) r++; if (checked(1 - s)) r = 0; } v = -search(d - 1 - r, -a - 1, -a, ply + 1, true); if (r && v > a && !dead) v = -search(d - 1, -a - 1, -a, ply + 1, true); if (v > a && v < b && !dead) v = -search(d - 1, -b, -a, ply + 1, true); }
        undo(m, q); if (dead) { LINE.pop(); return 0; }
        if (v > best) { best = v; bm = m; if (v > a) { a = v; if (a >= b) { if (!q) { if (k1 !== m) { KIL[ply * 2 + 1] = k1; KIL[ply * 2] = m; } HIS[H + m] = Math.min(8e6, HIS[H + m] + d * d * 8); } break; } } }
      }
      LINE.pop(); if (!cnt && best < 0) { if (inC) return -KING + ply; return evalu() - 60; }   // 둘 수가 없으면 한수쉼 (장기 규칙)
      let w = best; if (w > MATE) w += ply; else if (w < -MATE) w -= ply; if (TK[ix] !== h2 || d >= TD[ix] - 2) { TK[ix] = h2; TV[ix] = w; TM[ix] = bm; TD[ix] = d; TF[ix] = best >= b ? 2 : best > a0 ? 1 : 3; }
      return best;
    }
    function setup(o) {   // o.b = 90글자(초 대문자, 한 소문자, 빈칸 .) · fz/sh = 얼음·보호 칸 목록
      B.fill(0); POS.fill(-1); FZ.fill(0); SH.fill(0); NP = 0; h1 = h2 = mat = 0; big = [0, 0]; HAN = Math.round((o.han == null ? 1.5 : o.han) * 100); side = o.side; P = PST; if (o.per) P = persona(o.b, o.per);
      kpos[0] = kpos[1] = 63; POS[63] = -1; for (let i = 0; i < 90; i++) { const c = o.b[i]; if (c === '.') continue; const s = c === c.toUpperCase() ? 0 : 1, t = TY.indexOf(c.toUpperCase()) + 1, p = ++NP; T[p] = t; S[p] = s; B[i] = p; POS[p] = i; if (t === 1) kpos[s] = p; if (o.fz && o.fz.includes(i)) FZ[p] = 1; if (o.sh && o.sh.includes(i)) SH[p] = 1; h1 ^= Z1[i * 16 + key(p)]; h2 ^= Z2[i * 16 + key(p)]; mat += (s ? -1 : 1) * (V[t] + P[t][s][i]); if (t > 1 && t < 6) big[s]++; }
      if (side) { h1 ^= S1; h2 ^= S2; }
    }
    function persona(b, X) {   // 성격: 시작 판의 두 궁 위치를 기준으로 자리 점수에 더함
      const Q = PST.map(a => [a[0].slice(), a[1].slice()]), K = [b.indexOf('K'), b.indexOf('k')], me = X.side;
      for (let t = 2; t < 8; t++) for (let i = 0; i < 90; i++) { const s = me, r = (i / 9) | 0, c = i % 9, ek = K[1 - s], mk = K[s], adv = s ? r : 9 - r; let v = 0;
        if (X.attack && ek >= 0 && t !== 5 && t !== 6) v += X.attack * Math.max(0, 10 - Math.abs(r - ((ek / 9) | 0)) - Math.abs(c - ek % 9)); if (X.trick && (t === 3 || t === 4)) v += X.trick * ((adv >= 3 && adv <= 7 ? 2 : 0) + (4 - Math.abs(c - 4)) * 0.5); if (X.pawn && t === 7) v += X.pawn * Math.max(0, adv - 3);
        if (X.guard && mk >= 0 && t !== 2 && t !== 7) { const d = Math.max(Math.abs(r - ((mk / 9) | 0)), Math.abs(c - mk % 9)); if (d <= 2) v += X.guard * (3 - d); } Q[t][s][i] += Math.round(v * 100); }
      return Q;
    }
    const sig = (b, s) => { let x = s ? S1 : 0; for (let i = 0; i < 90; i++) { const c = b[i]; if (c !== '.') x ^= Z1[i * 16 + (TY.indexOf(c.toUpperCase()) + 1 | (c === c.toUpperCase() ? 0 : 8))]; } return x; };
    /* 한 수 고르기. o.full = 모든 첫 수의 점수가 필요할 때(실수·흔들기용) */
    function think(o) {
      setup(o); const t0 = now(); stop = t0 + o.ms; dead = false; nodes = 0; KIL.fill(0); for (let i = 0; i < HIS.length; i++) HIS[i] >>= 3; if (o.per || o.fresh) TF.fill(0); REP.clear(); (o.past || []).forEach(x => { const k = sig(x.slice(1), +x[0]); REP.set(k, (REP.get(k) || 0) + 1); }); LINE.length = 0;
      const s = side, n = gen(0, false), L = []; for (let k = 0; k < n; k++) { const m = MV[0][k], cp = T[B[m % 90]], q = make(m); const ok = POS[kpos[1 - s]] < 0 || !checked(s), chk = checked(1 - s), rep = REP.get(h1) || 0; undo(m, q); if (!ok) continue; L.push({ m, s: 0, no: rep >= 2 && !cp, b: (o.per ? (o.per.hunt && cp ? o.per.hunt * V[cp] : 0) + (o.per.check && chk ? o.per.check * 100 : 0) : 0) - rep * (chk ? 60 : 90) }); }
      if (L.some(x => x.no) && L.some(x => !x.no)) for (let k = L.length - 1; k >= 0; k--) if (L[k].no) L.splice(k, 1);   // v4.82 같은 판이 세 번째가 되는 수는 못 둠
      let D = 0; if (!L.length) return { m: -1, s: 0, d: 0, all: [] };
      for (let d = 1; d <= o.depth; d++) {
        let a = -KING * 2; const R = [];
        for (let k = 0; k < L.length; k++) {
          const it = L[k], q = make(it.m); let v; LINE.push(0); if (q && T[q] === 1) v = KING; else if (o.full || !k) v = -search(d - 1, -KING * 2, KING * 2, 1, true); else { v = -search(d - 1, -(a - it.b) - 1, -(a - it.b), 1, true); if (!dead && v + it.b > a) v = -search(d - 1, -KING * 2, -(a - it.b), 1, true); } LINE.pop(); undo(it.m, q); if (dead) break;
          v += it.b; R.push({ m: it.m, s: v, b: it.b }); if (v > a) a = v;
        }
        if (dead) { if (R.length && !o.full) { const top = R.reduce((x, y) => (y.s > x.s ? y : x)); if (top.m !== L[0].m && R.length > 1) { const i = L.findIndex(x => x.m === top.m); L.splice(i, 1); L.unshift(top); } } break; }
        R.sort((x, y) => y.s - x.s); for (let k = 0; k < R.length; k++) L[k] = R[k]; D = d; if (Math.abs(L[0].s) > MATE || L.length === 1 && d >= 4) break; if (now() - t0 > o.ms * 0.55) break;
      }
      /* v4.84 초반 다양하게: 가장 좋은 수와 점수 차가 o.vary(1점 = 100) 안쪽인 수를 같은 깊이로 다시 확인해 그중에서 무작위로. 확인 못 한 수는 안 씀 → 실력은 그대로 */
      if (o.vary && !o.full && D >= 4 && L.length > 1 && Math.abs(L[0].s) < 300) {
        stop = now() + o.ms * 0.4; dead = false; const best = L[0], T = best.s - o.vary, ok = [best], C = L.slice(1); for (let i = C.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, x = C[i]; C[i] = C[j]; C[j] = x; }
        for (const it of C) { if (ok.length > 4) break; const q = make(it.m); LINE.push(0); const w = T - it.b, v = -search(D - 1, -w, -w + 1, 1, true); LINE.pop(); undo(it.m, q); if (dead) break; if (v >= w) ok.push({ m: it.m, s: best.s }); }
        const p = ok[Math.random() * ok.length | 0]; return { m: p.m, s: best.s, d: D, n: nodes, all: null, alt: ok.length };
      }
      return { m: L[0].m, s: L[0].s, d: D, n: nodes, all: o.full ? L.map(x => [x.m, x.s]) : null };
    }
    return { think, _perft(o, d) { setup(o); const go = k => { if (!k) return 1; const n = gen(k, false), s = side; let c = 0; for (let j = 0; j < n; j++) { const m = MV[k][j]; if (T[B[m % 90]] === 1) continue; const q = make(m); if (!checked(s)) c += go(k - 1); undo(m, q); } return c; }; return go(d); } };
  }

  /* ---------- 바깥쪽: 판을 글자로 바꿔 넘기고 결과를 수로 되돌림 ---------- */
  const enc = b => { let s = ''; for (let i = 0; i < 90; i++) { const p = b[i]; s += p ? (p.s === 'cho' ? p.t : p.t.toLowerCase()) : '.'; } return s; };
  const key = (b, side) => (side === 'han' ? '1' : '0') + enc(b);
  function pack(board, side, D, per, past) {
    const fx = MJ.Rules.fx, at = set => { const o = []; if (set && set.size) for (let i = 0; i < 90; i++) if (board[i] && set.has(board[i].id)) o.push(i); return o; };
    const P = MJ.CONFIG.personas[per], X = P && (P.attack || P.guard || P.check || P.hunt || P.trick || P.pawn) ? { side: side === 'han' ? 1 : 0, attack: P.attack || 0, guard: P.guard || 0, check: P.check || 0, hunt: P.hunt || 0, trick: P.trick || 0, pawn: P.pawn || 0 } : null;
    return { b: enc(board), side: side === 'han' ? 1 : 0, ms: D.timeMs, depth: D.depth, full: !!(D.jitter || D.blunder || D.gift), per: X, past: past || [], vary: !(D.jitter || D.blunder || D.gift) && past && past.length && past.length <= 8 ? 6 : 0, fz: at(fx.frozen), sh: at(fx.shield), han: MJ.CONFIG.hanBonus };
  }
  const V0 = { K: 100, R: 13, C: 7, H: 5, E: 3, A: 3, P: 2 };
  /* 난이도별 흔들기·실수 (예전과 같은 규칙) */
  function choose(res, board, D, diff) {
    if (!res || res.m < 0) return null; const mv = m => ({ from: (m / 90) | 0, to: m % 90, cap: board[m % 90] || null }); if (!res.all) return mv(res.m);
    let L = res.all.map(([m, s]) => ({ m: mv(m), s: s / 100 })); const safe = it => it.s > -500;
    if (D.gift && Math.random() < D.gift) { const soft = L.filter(it => !it.m.cap && safe(it)); if (soft.length) L = soft; }
    L.forEach(it => { it.s += (Math.random() - 0.5) * D.jitter; }); L.sort((a, b) => b.s - a.s);
    if (D.blunder > 0 && Math.random() < D.blunder && L.length > 1) { const pool = L.slice(1, Math.min(L.length, /^(easy|novice|practice)$/.test(diff) ? 8 : 3)).filter(safe); if (pool.length) return pool[(Math.random() * pool.length) | 0].m; }
    return L[0].m;
  }
  let local = null, wk = null, off = false, seq = 0, opening = null; const wait = new Map(); const eng = () => local || (local = ENGINE());
  function serve(scope) { const E = ENGINE(); scope.onmessage = e => { let r = null; try { r = e.data.o ? E.think(e.data.o) : { ok: 1 }; } catch (x) { r = { err: String(x) }; } scope.postMessage({ id: e.data.id, r }); }; }
  if (typeof importScripts === 'function') { serve(self); return {}; }
  /* 일꾼 만들기: 이 파일로 → 안 되면 글자로 만든 코드로 → 그것도 안 되면 화면 쪽에서 짧게 계산. 대답이 오는지 먼저 확인함 */
  const ME = document.currentScript && document.currentScript.src;
  function tryWorker(make) {
    return new Promise(res => {
      let w = null, done = false; const fin = ok => { if (done) return; done = true; clearTimeout(t); if (!ok && w) { try { w.terminate(); } catch (e) {} } res(ok ? w : null); }, t = setTimeout(() => fin(false), 4000);
      try { w = make(); w.onmessage = () => fin(true); w.onerror = e => { e.preventDefault && e.preventDefault(); fin(false); }; w.postMessage({ id: 0 }); } catch (e) { fin(false); }
    });
  }
  function worker() {
    if (wk || off) return Promise.resolve(wk);
    return opening || (opening = (async () => {
      let w = null; if (ME && location.protocol.startsWith('http')) w = await tryWorker(() => new Worker(ME));
      if (!w) w = await tryWorker(() => new Worker(URL.createObjectURL(new Blob(['const ENGINE=' + ENGINE.toString() + ';(' + serve.toString() + ')(self)'], { type: 'text/javascript' }))));
      opening = null; if (!w) { off = true; return null; }
      w.onmessage = e => { const f = wait.get(e.data.id); wait.delete(e.data.id); if (f) f(e.data.r); };
      w.onerror = () => { off = true; wk = null; const L = [...wait.values()]; wait.clear(); L.forEach(f => f({ err: 'worker' })); };
      return wk = w;
    })());
  }
  async function run(o) {
    const w = await worker(), soft = () => new Promise(res => setTimeout(() => res(eng().think(Object.assign({}, o, { ms: Math.min(o.ms, 600) }))), 30));   // 일꾼이 없으면 짧게
    if (!w) return soft();
    return new Promise(res => { const id = ++seq; const to = setTimeout(() => { if (wait.delete(id)) { off = true; try { wk && wk.terminate(); } catch (e) {} wk = null; soft().then(res); } }, o.ms + 9000); wait.set(id, r => { clearTimeout(to); r && r.err ? soft().then(res) : res(r); }); w.postMessage({ id, o }); });
  }
  const DF = d => MJ.CONFIG.difficulties[d] || MJ.CONFIG.difficulties.normal;
  function ask(board, side, diff, persona, x) { const D = Object.assign({}, DF(diff), (x && x.D) || {}), b = board.slice(); return run(pack(b, side, D, persona, x && x.past)).then(r => ({ m: choose(r, b, D, diff), score: r.s / 100, depth: r.d, nodes: r.n })); }
  /* 형세: 둘 쪽(turn) 기준 점수. 0.2초쯤 읽고 답함 */
  function rate(board, turn, ms) { return run(pack(board, turn, { timeMs: ms || 180, depth: 12 }, null, [])).then(r => (r.d ? r.s / 100 : 0)); }
  function think(board, side, diff, persona, past) { const D = DF(diff); return choose(eng().think(pack(board, side, D, persona, past)), board, D, diff); }
  /* 바로 어림한 형세 (읽지 않음) */
  function evaluate(b, side) { let s = 0; for (let i = 0; i < 90; i++) { const p = b[i]; if (p) s += (p.s === side ? 1 : -1) * V0[p.t]; } return s + (side === 'han' ? 1 : -1) * MJ.CONFIG.hanBonus; }
  return { ask, rate, think, evaluate, key, _eng: eng, _enc: enc, _pack: pack, warm: worker, info: () => ({ worker: !!wk, off }) };
})();
