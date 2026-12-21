/* v4.54 동작 중간 그림 계산 (화면과 따로 도는 일꾼 — 게임을 멈추게 하지 않음)
 * 두 칸 A·B 사이의 움직임(어디가 어디로 갔는지)을 작은 그림에서 구한 뒤, 둘을 절반씩 밀어 가운데 그림을 만듦.
 * 두 그림이 너무 달라 어색해질 때는 만들지 않음(null) → 게임은 원래 칸을 그대로 씀. 겹쳐 비치는 잔상이 생기지 않게 어긋난 곳은 한쪽 그림만 씀. */
function mjMid(A, B, w, h) {
  const s = Math.max(1, Math.round(Math.max(w, h) / 72)), lw = Math.floor(w / s), lh = Math.floor(h / s), CH = 3;
  // 작은 그림 3장(밝기·투명도·색조)
  const small = D => { const o = []; for (let c = 0; c < CH; c++) o.push(new Float32Array(lw * lh)); for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { let r = 0, g = 0, b = 0, a = 0; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const k = ((y * s + j) * w + x * s + i) * 4, q = D[k + 3] / 255; a += q; r += D[k] * q; g += D[k + 1] * q; b += D[k + 2] * q; } const n = s * s * 255, p = y * lw + x; a /= s * s; o[0][p] = (0.35 * r + 0.5 * g + 0.15 * b) / n; o[1][p] = a * 0.7; o[2][p] = (r - b) / n * 0.6; } return o; };
  const half = (P, W, H) => { const W2 = W >> 1, H2 = H >> 1; return P.map(S => { const o = new Float32Array(W2 * H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) o[y * W2 + x] = (S[2 * y * W + 2 * x] + S[2 * y * W + 2 * x + 1] + S[(2 * y + 1) * W + 2 * x] + S[(2 * y + 1) * W + 2 * x + 1]) / 4; return o; }); };
  const blur = (P, W, H) => P.map(S => { const t = new Float32Array(W * H), o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) t[y * W + x] = (S[y * W + Math.max(0, x - 1)] + 2 * S[y * W + x] + S[y * W + Math.min(W - 1, x + 1)]) / 4; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[y * W + x] = (t[Math.max(0, y - 1) * W + x] + 2 * t[y * W + x] + t[Math.min(H - 1, y + 1) * W + x]) / 4; return o; });
  const at = (S, W, H, x, y) => { x = x < 0 ? 0 : x > W - 1.001 ? W - 1.001 : x; y = y < 0 ? 0 : y > H - 1.001 ? H - 1.001 : y; const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, k = yi * W + xi; return (S[k] * (1 - fx) + S[k + 1] * fx) * (1 - fy) + (S[k + W] * (1 - fx) + S[k + W + 1] * fx) * fy; };
  const pa = [[small(A), lw, lh]], pb = [small(B)];
  while (Math.min(pa[pa.length - 1][1], pa[pa.length - 1][2]) > 18) { const [P, W, H] = pa[pa.length - 1]; pa.push([half(P, W, H), W >> 1, H >> 1]); pb.push(half(pb[pb.length - 1], W, H)); }
  let U = null, V = null, pw = 0, ph = 0;
  for (let l = pa.length - 1; l >= 0; l--) {
    const [P0, W, H] = pa[l], PA = blur(P0, W, H), PB = blur(pb[l], W, H), n = W * H, u = new Float32Array(n), v = new Float32Array(n);
    if (U) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { u[y * W + x] = 2 * at(U, pw, ph, x / 2, y / 2); v[y * W + x] = 2 * at(V, pw, ph, x / 2, y / 2); }
    const J11 = new Float32Array(n), J12 = new Float32Array(n), J22 = new Float32Array(n), J1 = new Float32Array(n), J2 = new Float32Array(n), al = 0.006;
    for (let it = 0; it < (l ? 7 : 5); it++) {
      const wa = PA.map(() => new Float32Array(n)), wb = PA.map(() => new Float32Array(n));
      for (let c = 0; c < CH; c++) for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) { wa[c][k] = at(PA[c], W, H, x - u[k] / 2, y - v[k] / 2); wb[c][k] = at(PB[c], W, H, x + u[k] / 2, y + v[k] / 2); }
      J11.fill(0); J12.fill(0); J22.fill(0); J1.fill(0); J2.fill(0);
      for (let c = 0; c < CH; c++) for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) { const xl = x ? k - 1 : k, xr = x < W - 1 ? k + 1 : k, yu = y ? k - W : k, yd = y < H - 1 ? k + W : k, a = wa[c], b = wb[c], ix = (a[xr] - a[xl] + b[xr] - b[xl]) / 4, iy = (a[yd] - a[yu] + b[yd] - b[yu]) / 4, d = b[k] - a[k], r = 1 / Math.sqrt(d * d + 0.0025) * 0.05; J11[k] += r * ix * ix; J12[k] += r * ix * iy; J22[k] += r * iy * iy; J1[k] += r * ix * (d - ix * u[k] - iy * v[k]); J2[k] += r * iy * (d - ix * u[k] - iy * v[k]); }
      for (let q = 0; q < 16; q++) for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) { const xl = x ? k - 1 : k, xr = x < W - 1 ? k + 1 : k, yu = y ? k - W : k, yd = y < H - 1 ? k + W : k, mu = (u[xl] + u[xr] + u[yu] + u[yd]) / 4, mv = (v[xl] + v[xr] + v[yu] + v[yd]) / 4, a = J11[k] + al, b = J12[k], d = J22[k] + al, e = al * mu - J1[k], f = al * mv - J2[k], D = a * d - b * b; u[k] += 1.5 * ((d * e - b * f) / D - u[k]); v[k] += 1.5 * ((a * f - b * e) / D - v[k]); }
    }
    U = u; V = v; pw = W; ph = H;
  }
  // 원래 크기에서 절반씩 밀어 합침 (투명도를 곱한 색으로)
  const out = new Uint8ClampedArray(w * h * 4), pick = (D, x, y, o) => { x = x < 0 ? 0 : x > w - 1.001 ? w - 1.001 : x; y = y < 0 ? 0 : y > h - 1.001 ? h - 1.001 : y; const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, k = (yi * w + xi) * 4; o[0] = o[1] = o[2] = o[3] = 0; for (let j = 0; j < 4; j++) { const q = k + (j & 1) * 4 + (j >> 1) * w * 4, m = ((j & 1) ? fx : 1 - fx) * ((j >> 1) ? fy : 1 - fy), a = D[q + 3] * m; o[0] += D[q] * a; o[1] += D[q + 1] * a; o[2] += D[q + 2] * a; o[3] += a; } };
  const a4 = [0, 0, 0, 0], b4 = [0, 0, 0, 0]; let bad = 0, tot = 0, move = 0;
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) {
    const lx = (x + 0.5) / s - 0.5, ly = (y + 0.5) / s - 0.5, u = at(U, lw, lh, lx, ly) * s / 2, v = at(V, lw, lh, lx, ly) * s / 2; pick(A, x - u, y - v, a4); pick(B, x + u, y + v, b4);
    const am = Math.max(a4[3], b4[3]); if (am < 6) continue; tot++; move += Math.abs(u) + Math.abs(v);
    const d = (Math.abs(a4[0] - b4[0]) + Math.abs(a4[1] - b4[1]) + Math.abs(a4[2] - b4[2])) / 65025 + Math.abs(a4[3] - b4[3]) / 170; if (d > 0.55) bad++;
    let m = d < 0.3 ? 0.5 : d > 0.7 ? 0 : 0.5 * (0.7 - d) / 0.4;   // 어긋난 곳은 A 만
    const al = a4[3] * (1 - m) + b4[3] * m; if (al < 1) continue; out[k] = (a4[0] * (1 - m) + b4[0] * m) / al; out[k + 1] = (a4[1] * (1 - m) + b4[1] * m) / al; out[k + 2] = (a4[2] * (1 - m) + b4[2] * m) / al; out[k + 3] = al;
  }
  mjMid.last = [bad / Math.max(1, tot), move / Math.max(1, tot)];
  return !tot || bad / tot > (w <= 170 ? 0.165 : mjMid.limit) ? null : out;
}
mjMid.limit = 0.12;   // 작은 시트(140칸)는 점무늬가 거칠어 조금 넉넉하게
if (typeof module !== 'undefined') module.exports = mjMid;
else self.onmessage = e => {
  const { id, a, b, w, h } = e.data;
  try {
    const px = im => { const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); im.close && im.close(); return g.getImageData(0, 0, w, h).data; };
    const o = mjMid(px(a), px(b), w, h); if (!o) { self.postMessage({ id, im: null }); return; }
    createImageBitmap(new ImageData(o, w, h)).then(im => self.postMessage({ id, im }, [im]), () => self.postMessage({ id, im: null }));
  } catch (err) { self.postMessage({ id, im: null, err: String(err) }); }
};
