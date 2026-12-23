/* =========================================================
 * v4.75 낱장 질감 (MJ.FxTex) — fx_tex.webp (Kenney 입자 묶음, CC0) 를 색마다 한 번만 물들여 두고 찍음
 *  별빛·번쩍임·불똥 꼬리·먼지 뭉치·전기처럼 코드로 그리던 단순한 모양을 진짜 질감으로 바꿈 (그리는 횟수는 그대로)
 *  get(이름, 색) → 그림, 아직 못 받았으면 null (그때는 예전 방식으로 그림)
 * ========================================================= */
MJ.FxTex = (function () {
  const N = 128, AT = { star: 0, flare: 1, trace: 2, puff: 3, arc0: 4, arc1: 5, scorch: 6, twirl: 7, flame: 8, spark: 9, light: 10, smoke: 11 }; let atlas = null, asked = false, src = null; const cache = new Map();
  function load() { if (asked) return; asked = true; const im = new Image(); im.onload = () => { atlas = im; }; MJ.Preload.src(im, 'assets/images/ui/fx_tex.webp?v=477'); }
  const key = c => { const m = /^#([0-9a-f]{3,8})/i.exec(c || ''); if (m) { const h = m[1].length < 6 ? m[1].slice(0, 3).replace(/./g, '$&$&') : m[1].slice(0, 6), n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; } const q = /(\d+)\D+(\d+)\D+(\d+)/.exec(c || ''); return q ? [+q[1], +q[2], +q[3]] : [255, 215, 130]; };
  const cols = new Map();
  function rgb(c) { let v = cols.get(c); if (!v) { v = key(c).map(x => Math.min(255, Math.round(x / 36) * 36)); v.k = v.join(); if (cols.size > 200) cols.clear(); cols.set(c, v); } return v; }
  function get(name, col) {
    if (!atlas) { load(); return null; } const q = rgb(col), k = name + q.k; let c = cache.get(k); if (c) { cache.delete(k); cache.set(k, c); return c; }
    if (!src) { const s = document.createElement('canvas'); s.width = 512; s.height = 384; src = s.getContext('2d', { willReadFrequently: true }); src.drawImage(atlas, 0, 0); }
    const i = AT[name], im = src.getImageData((i % 4) * N, ((i / 4) | 0) * N, N, N), d = im.data, solid = name === 'puff' || name === 'smoke';
    for (let p = 0; p < d.length; p += 4) { if (!d[p + 3]) continue; const v = d[p] / 255; for (let j = 0; j < 3; j++) d[p + j] = solid ? q[j] * (0.35 + v * 0.75) : v < 0.55 ? q[j] * (0.6 + v * 0.72) : q[j] + (255 - q[j]) * (v - 0.55) / 0.45; }
    c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(im, 0, 0); if (cache.size > 130) cache.delete(cache.keys().next().value); cache.set(k, c); if (MJ.Warm) MJ.Warm.note('x', name, col); return c;
  }
  MJ.Warm.reg('x', (n, c) => (get(n, c) ? true : null));
  /* 앞뒤 두 점을 잇는 불똥 꼬리 한 줄 (trace 는 세로 그림) */
  function streak(g, im, x0, y0, x1, y1, w) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l < 0.6) return; const c = dy / l, s = -dx / l; g.save(); g.transform(c, s, -s, c, (x0 + x1) / 2, (y0 + y1) / 2); g.drawImage(im, 40, 0, 48, 128, -w / 2, -l * 0.62, w, l * 1.24); g.restore(); }
  /* 빛으로 더할지: 빛 층이 있는 대국 판에서만 (다른 판은 예전처럼 덮어 그림) */
  const add = g => (g.l ? 'glow' : 'source-over');
  return { load, get, streak, add };
})();
