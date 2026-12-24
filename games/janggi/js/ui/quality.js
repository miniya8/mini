/* =========================================================
 * v4.54 화질·부드러움 팩
 *  MJ.Perf  : 자동 화질 조절 — 큰 연출이 느려지면 입자 수와 빛 번짐만 잠깐 줄였다가, 여유가 생기면 되돌림 (기물·판 선·동작은 그대로) 설정 autoQ
 *  MJ.Tween : 동작 중간 그림 — 시트의 칸과 칸 사이 그림을 일꾼(tween_worker.js)이 미리 만들어 두 배로 부드럽게. 설정 tween
 *  MJ.Bloom : 그래픽 카드 빛 번짐 — 이펙트가 '새로 더한 빛'만 골라 영화처럼 번지게 함 (판 선·기물 아래). 설정 bloom
 *  MJ.Token : 장기알 입체감 — 옥·홍옥·금속·옻칠 나무 재질, 두께와 빛 반사를 한 번만 계산해 그려 둠. 설정 tokenMat
 * ========================================================= */
MJ.Perf = (function () {
  let lv = 0, avg = 16, t = 0, hot = false, last = 0, pen = 1;   // pen: 되돌렸다가 또 느려지면 되돌리는 간격을 늘림 (켜졌다 꺼졌다 하지 않게)
  const K = [1, 0.6, 0.35], auto = () => MJ.Store.get().settings.autoQ !== false;
  /* 큰 연출 중일 때만 한 장 걸린 시간을 재서 단계를 정함 (0 그대로 · 1 조금 · 2 많이) */
  function frame(now, gap, hard) {
    if (hard && hot && gap < 250 && gap > 0) {
      avg += (gap - avg) * 0.06; const hi = MJ.LITE ? 25 : 24, top = MJ.LITE ? 36 : 38, lo = MJ.LITE ? 20 : 19;
      if (now - t > (lv ? 2200 * pen : 900)) { const n = avg > top ? 2 : avg > hi ? Math.max(1, lv) : avg < lo ? Math.max(0, lv - 1) : lv; if (n !== lv) { if (n > lv) pen = Math.min(20, pen * 1.7); lv = n; t = now; } }
    }
    hot = hard; last = now;
  }
  const level = () => (auto() ? lv : 0);
  return { frame, level, k: () => K[level()], n: v => (level() ? Math.max(1, Math.round(v * K[level()])) : v), _set: v => { lv = v; t = performance.now() + 1e7; }, _info: () => [lv, Math.round(avg)] };
})();

/* v4.70 그림 묶음의 칸마다 '그림이 있는 자리'를 한 번 재 두고 그 자리만 찍음 (투명한 둘레까지 칠하던 것 → 모습은 같음) */
MJ.Cells = {
  boxes(d, w, cw, ch, cols, rows) {   // d: 픽셀(RGBA), w: 전체 너비 → 칸마다 [x, y, 너비, 높이]
    const out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let x0 = cw, x1 = -1, y0 = ch, y1 = -1;
      for (let y = 0; y < ch; y++) for (let x = 0, k = ((r * ch + y) * w + c * cw) * 4 + 3; x < cw; x++, k += 4) if (d[k] > 1) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) { out.push([0, 0, 1, 1]); continue; } x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); out.push([x0, y0, Math.min(cw, x1 + 2) - x0, Math.min(ch, y1 + 2) - y0]);
    }
    return out;
  },
  scan(im, cw, ch, cols, rows) { const c = document.createElement('canvas'); c.width = cw * cols; c.height = ch * rows; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return this.boxes(g.getImageData(0, 0, c.width, c.height).data, c.width, cw, ch, cols, rows); },
  put(g, im, sx, sy, cw, ch, b, x, y, w, h) { if (!b) { g.drawImage(im, sx, sy, cw, ch, x, y, w, h); return; } const kx = w / cw, ky = h / ch; g.drawImage(im, sx + b[0], sy + b[1], b[2], b[3], x + b[0] * kx, y + b[1] * ky, b[2] * kx, b[3] * ky); },
};

MJ.Tween = (function () {
  const cache = new Map(), wait = new Map(), Q = []; let wk = null, dead = false, run = 0, seq = 0, freeT = 0;
  const on = () => !dead && MJ.Store.get().settings.tween !== false, CAP = () => (MJ.LITE ? 230 : 620);
  function worker() {
    if (wk || dead) return wk;
    try {
      if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) throw 0;
      wk = new Worker('js/ui/tween_worker.js?v=' + MJ.CONFIG.version); wk.onerror = () => { dead = true; wk = null; Q.length = 0; wait.clear(); };
      wk.onmessage = e => { const key = wait.get(e.data.id); wait.delete(e.data.id); run--; if (key) put(key, e.data.im); pump(); };
    } catch (e) { dead = true; }
    return wk;
  }
  function put(j, im) {   // im 이 null 이면 '어색해서 안 만듦'을 기억
    cache.set(j.key, im ? { im, sp: { sheet: j.key, fw: j.sp.fw, fh: j.sp.fh, frameW: j.sp.frameW, frameH: j.sp.frameH, anims: {} } } : null);
    if (cache.size > CAP()) { const k = cache.keys().next().value, o = cache.get(k); cache.delete(k); if (o && o.im.close) setTimeout(() => o.im.close(), 300); }
  }
  const keyOf = (sp, row, a, b) => sp.sheet + '~' + row + '~' + a + '~' + b;
  function pump() {
    if (run >= 1 || !Q.length || !worker()) return;
    const j = Q.shift(); if (cache.has(j.key)) return pump(); const im = MJ.Assets.img(j.sp.sheet); if (!im) { return setTimeout(pump, 400); }
    run++; const { fw, fh } = j.sp, id = ++seq; wait.set(id, j);
    Promise.all([j.a, j.b].map(f => createImageBitmap(im, f * fw, j.row * fh, fw, fh))).then(([a, b]) => { if (!wk) { run--; return; } wk.postMessage({ id, a, b, w: fw, h: fh }, [a, b]); }).catch(() => { wait.delete(id); run--; put(j, null); setTimeout(pump, 50); });
  }
  function ask(sp, row, a, b, first) { const key = keyOf(sp, row, a, b); if (cache.has(key) || Q.some(q => q.key === key)) return; const j = { key, sp, row, a, b }; first ? Q.unshift(j) : Q.push(j); if (Q.length > 420) Q.length = 420; pump(); }
  /* 두 칸 사이 그림 (없으면 null 을 주고 뒤에서 만들기 시작) */
  function get(sp, row, a, b) {
    if (!on() || !Number.isInteger(sp.fw)) return null; const key = keyOf(sp, row, a, b);
    if (cache.has(key)) { const e = cache.get(key); if (e) { cache.delete(key); cache.set(key, e); } return e; }
    ask(sp, row, a, b, true); return null;
  }
  /* 이번 대국에 나올 동작을 미리 만들어 둠 (화면과 따로 도므로 대국은 안 느려짐) */
  function warm(L) {
    if (!on() || !L) return; const seen = new Set();
    (MJ.LITE ? ['move', 'attack', 'ranged'] : ['move', 'attack', 'ranged', 'hit', 'ult', 'dance', 'transform']).forEach(an => ['cho', 'han'].forEach(s => ['R', 'C', 'H', 'E', 'A', 'P', 'K'].forEach(t => {
      const src = t === 'K' ? MJ.Registry.get('king', (L.kings || {})[s]) : MJ.Registry.get('skin', ((L.skins || {})[s] || {})[t]), sp = src && src.sprite && MJ.spriteFor(src.sprite, s, t), A = sp && sp.anims[an]; if (!A || seen.has(sp.sheet + an)) return; seen.add(sp.sheet + an);
      for (let i = 0; i < (an === 'move' || an === 'dance' ? A.n : A.n - 1); i++) { const a = MJ.PieceArt.frameOf(A, i), b = MJ.PieceArt.frameOf(A, (i + 1) % A.n); if (a !== b && !MJ.PieceArt.isTokenFrame(sp, an, a) && !MJ.PieceArt.isTokenFrame(sp, an, b)) ask(sp, A.row, a, b); }
    })));
  }
  /* v4.81 이번 판에 안 나오는 시트의 중간 그림은 놓아 줌 */
  function forget(keep) {
    const out = k => !keep.has(k.slice(0, k.indexOf('~'))); for (let i = Q.length - 1; i >= 0; i--) if (out(Q[i].key)) Q.splice(i, 1);
    [...cache.keys()].forEach(k => { if (!out(k)) return; const o = cache.get(k); cache.delete(k); if (o && o.im.close) setTimeout(() => o.im.close(), 300); });
  }
  return { get, warm, forget, _cache: cache, _info: () => ({ dead, left: Q.length, made: [...cache.values()].filter(Boolean).length, skip: [...cache.values()].filter(v => !v).length }) };
})();

MJ.Bloom = (function () {
  let gl = null, cv = null, dead = false, P = null, T = {}, F = {}, w = 0, h = 0, c1 = null, c2 = null, have = false, skip = 0, reuse = false, madeT = 0, c3 = null;
  const on = () => { const s = MJ.Store.get().settings; return !dead && s.vfx !== false && s.gfx !== 'normal' && s.bloom !== false && MJ.Perf.level() < 2; };
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const HD = 'precision mediump float;varying vec2 v;';
  const FS = {
    // 이펙트가 더한 빛만 (뒤 - 앞), 어두운 것은 버리고 밝은 것은 더 밝게
    cut: HD + 'uniform sampler2D a,b;void main(){vec2 q=vec2(v.x,1.-v.y);vec3 o=texture2D(a,q).rgb;vec3 d=max(texture2D(b,q).rgb-o,0.);d*=1.-.72*smoothstep(.3,.8,dot(o,vec3(.3,.55,.15)));float m=max(d.r,max(d.g,d.b));d*=smoothstep(.10,.5,m);vec3 e=vec3(dot(d,vec3(.33)));gl_FragColor=vec4(min(mix(e,d,1.35)*1.15,1.),1.);}',
    blur: HD + 'uniform sampler2D a;uniform vec2 s;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+s*1.385).rgb+texture2D(a,v-s*1.385).rgb)*.316;c+=(texture2D(a,v+s*3.23).rgb+texture2D(a,v-s*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}',
    // 가까운 빛 + 넓은 빛 + 가로로 길게 번지는 렌즈 빛
    mix: HD + 'uniform sampler2D a,b,c;void main(){vec3 n=texture2D(a,v).rgb,w=texture2D(b,v).rgb,s=texture2D(c,v).rgb;vec3 o=n*.42+w*.85+s*vec3(.34,.42,.6);o=1.-exp(-o*1.25);float m=max(o.r,max(o.g,o.b));gl_FragColor=vec4(o,m);}',
  };
  function init() {
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw 0;
      const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }, vs = sh(gl.VERTEX_SHADER, VS);
      P = {}; Object.keys(FS).forEach(k => { const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS[k])); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; ['a', 'b', 'c', 's'].forEach(n => { u[n] = gl.getUniformLocation(p, n); }); P[k] = { p, u }; });
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; });
      c1 = document.createElement('canvas'); c2 = document.createElement('canvas');
    } catch (e) { dead = true; gl = null; }
  }
  function tex(k, tw, th) { if (!T[k]) T[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T[k]); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1])); if (tw) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); if (!F[k]) F[k] = { f: gl.createFramebuffer() }; F[k].w = tw; F[k].h = th; gl.bindFramebuffer(gl.FRAMEBUFFER, F[k].f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T[k], 0); } }
  function size(W, H) { const d = MJ.LITE ? 5 : 4, a = Math.max(16, Math.round(W / d)), b = Math.max(16, Math.round(H / d)); if (a === w && b === h) return; w = a; h = b; [cv, c1, c2].forEach(c => { c.width = w; c.height = h; }); tex('A'); tex('B'); const q = (x, k) => Math.max(8, x >> k); ['n0', 'n1'].forEach(k => tex(k, q(w, 1), q(h, 1))); ['w0', 'w1'].forEach(k => tex(k, q(w, 2), q(h, 2))); ['s0', 's1'].forEach(k => tex(k, q(w, 2), q(h, 2))); }
  function pass(k, dst, ins, sx, sy) { const { p, u } = P[k]; gl.useProgram(p); if (dst) { gl.bindFramebuffer(gl.FRAMEBUFFER, F[dst].f); gl.viewport(0, 0, F[dst].w, F[dst].h); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); } ins.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[t]); gl.uniform1i(u['abc'[i]], i); }); if (u.s) gl.uniform2f(u.s, sx || 0, sy || 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /* 이펙트를 그리기 직전 모습을 작게 찍어 둠 */
  function before(src) {
    have = false; reuse = false; if (!on() || src.width < 32) return;
    { const n = performance.now(); if (gl && madeT && n - madeT < 70 && ++skip % (MJ.LITE ? 3 : 2)) { have = reuse = true; return; } madeT = n; }   // v4.64 번짐은 두세 장에 한 번만 새로 계산하고 사이에는 방금 것을 다시 얹음 (화면을 읽어 오는 일이 가장 비쌈)
    if (!gl) { init(); if (dead) return; }
    size(src.width, src.height); const g = c1.getContext('2d'); g.globalCompositeOperation = 'copy'; g.imageSmoothingQuality = 'low'; g.drawImage(src, 0, 0, w, h); have = true;
  }
  /* 이펙트를 그린 뒤: 더해진 빛만 번지게 해서 얹음 */
  function after(src, g) {
    if (!have) return; have = false;
    const lay = () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.imageSmoothingQuality = 'low'; g.drawImage(c3 || cv, 0, 0, src.width, src.height); g.restore(); };
    if (reuse) { if (c3) lay(); return; }
    try {
      const q = c2.getContext('2d'); q.globalCompositeOperation = 'copy'; q.imageSmoothingQuality = 'low'; q.drawImage(src, 0, 0, w, h);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.A); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c1); gl.bindTexture(gl.TEXTURE_2D, T.B); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
      const n = F.n0, W2 = F.w0; pass('cut', 'n0', ['A', 'B']); pass('blur', 'n1', ['n0'], 1 / n.w, 0); pass('blur', 'n0', ['n1'], 0, 1 / n.h);
      pass('blur', 'w1', ['n0'], 1.6 / W2.w, 0); pass('blur', 'w0', ['w1'], 0, 1.6 / W2.h); if (!MJ.Perf.level()) { pass('blur', 'w1', ['w0'], 2.8 / W2.w, 0); pass('blur', 'w0', ['w1'], 0, 2.8 / W2.h); }
      pass('blur', 's0', ['n0'], 3.2 / W2.w, 0); pass('blur', 's1', ['s0'], 5.5 / W2.w, 0); pass('mix', null, ['n0', 'w0', 's1']);
if (!c3) c3 = document.createElement('canvas'); if (c3.width !== w || c3.height !== h) { c3.width = w; c3.height = h; } const o = c3.getContext('2d'); o.globalCompositeOperation = 'copy'; o.drawImage(cv, 0, 0); lay();
    } catch (e) { dead = true; }
  }
  return { before, after, on, _info: () => ({ dead, gl: !!gl, w, h }) };
})();

MJ.Token = (function () {
  const mode = () => { const s = MJ.Store.get().settings; return s.vfx === false ? 'off' : s.tokenMat || 'gem'; };
  let nz = null;
  function noise() { if (nz) return nz; const N = 128, a = new Float32Array(N * N); let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; [[8, 0.55], [16, 0.28], [32, 0.17]].forEach(([n, k]) => { const G = Array.from({ length: n * n }, r); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * n, v = y / N * n, i = u | 0, j = v | 0, f = u - i, q = v - j, s = f * f * (3 - 2 * f), t = q * q * (3 - 2 * q), g = (a1, b1) => G[(b1 % n) * n + (a1 % n)]; a[y * N + x] += k * ((g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t); } }); return (nz = a); }
  /* c = 이미 그려 둔 장기알 그림(가운데, 반지름 R 픽셀) → 두께·빗면·재질·반사를 입힌 새 그림. 장기알 종류마다 딱 한 번만 계산 */
  function shade(c, R, side, id) {
    const m = mode(); if (m === 'off' || R < 8) return c;
    const W = c.width, H = c.height, g0 = c.getContext('2d'), im = g0.getImageData(0, 0, W, H), D = im.data, cx = W / 2, cy = H / 2, x0 = Math.max(1, Math.floor(cx - R * 1.35)), x1 = Math.min(W - 2, Math.ceil(cx + R * 1.35)), y0 = Math.max(1, Math.floor(cy - R * 1.35)), y1 = Math.min(H - 2, Math.ceil(cy + R * 1.35));
    const d = new Float32Array(W * H), N = noise(), bw = Math.max(3, R * 0.2); let cnt = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * W + x; if (D[k * 4 + 3] >= 248) { d[k] = 1e4; cnt++; } } if (cnt < R * R * 1.5) return c;
    // 가장자리까지의 거리
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * W + x; if (d[k]) d[k] = Math.min(d[k], d[k - 1] + 1, d[k - W] + 1, d[k - W - 1] + 1.414, d[k - W + 1] + 1.414); }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) { const k = y * W + x; if (d[k]) d[k] = Math.min(d[k], d[k + 1] + 1, d[k + W] + 1, d[k + W + 1] + 1.414, d[k + W - 1] + 1.414); }
    const hgt = new Float32Array(W * H), sd = (id.charCodeAt(0) * 31 + (side === 'cho' ? 7 : 50)) % 97;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * W + x; if (!d[k]) continue; const u = 1 - Math.min(1, d[k] / bw); hgt[k] = bw * 0.8 * Math.sqrt(1 - u * u); }
    const Lx = -0.42, Ly = -0.62, Lz = 0.66, Hx = -0.24, Hy = -0.36, Hz = 0.9, metal = m === 'metal', wood = m === 'wood', out = new ImageData(W, H), O = out.data;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * W + x, q = k * 4; if (!d[k]) continue;
      let nx = -(hgt[k + 1] - hgt[k - 1]) / 2, ny = -(hgt[k + W] - hgt[k - W]) / 2; const edge = Math.min(1, Math.hypot(nx, ny)), ux = (x - cx) / R, uy = (y - cy) / R; nx += ux * 0.1; ny += uy * 0.1; const l = 1 / Math.hypot(nx, ny, 1); nx *= l; ny *= l; const nzv = l;
      const df = (nx * Lx + ny * Ly + nzv * Lz) / Lz, sp = Math.pow(Math.max(0, nx * Hx + ny * Hy + nzv * Hz), metal ? 26 : 46), nt = N[((y * 1.1 + sd * 3) & 127) * 128 + ((x * 1.1 + sd) & 127)] - 0.5;
      let mul = 1 + (df - 1) * (0.35 + 0.5 * edge), add = sp * (metal ? 70 : 120) * (0.12 + edge);
      if (metal) { const br = N[(y & 127) * 128 + ((x >> 4) & 127)] - 0.5, hz = Math.sin(uy * 5.2 + ux * 1.4); mul *= 1 + br * 0.3 * (1 - edge) + hz * 0.09; add += Math.max(0, hz) * 12; }
      else if (wood) { mul *= 1 + nt * 0.1; add += Math.exp(-Math.pow((uy + 0.52 + ux * ux * 0.25) / 0.16, 2)) * 26; }
      else { mul *= 1 + nt * 0.26; const th = Math.max(0, ux * 0.6 + uy * 0.75 - 0.18); add += th * 46 * (1 - edge * 0.4); add += Math.exp(-Math.pow((uy + 0.55 + ux * ux * 0.3) / 0.13, 2)) * (Math.abs(ux) < 0.62 ? 40 : 40 * Math.max(0, 1 - (Math.abs(ux) - 0.62) / 0.2)); }   // 옥: 속으로 비쳐 드는 빛 + 윗면 반사
      const tint = metal || wood ? [1, 0.97, 0.9] : side === 'cho' ? [0.75, 1, 0.92] : [1, 0.82, 0.76]; O[q] = D[q] * mul + add * tint[0]; O[q + 1] = D[q + 1] * mul + add * tint[1]; O[q + 2] = D[q + 2] * mul + add * tint[2]; O[q + 3] = D[q + 3];
    }
    const top = document.createElement('canvas'); top.width = W; top.height = H; top.getContext('2d').putImageData(out, 0, 0);
    // 옆면(두께): 같은 모양을 아래로 조금씩 겹침
    const T0 = MJ.CONFIG.sides[side] || {}, wall = document.createElement('canvas'); wall.width = W; wall.height = H; const wg = wall.getContext('2d'); wg.drawImage(top, 0, 0); wg.globalCompositeOperation = 'source-in';
    const gr = wg.createLinearGradient(cx - R, 0, cx + R, 0), dk = metal ? ['#6a5a3a', '#e8d6a0', '#5a4a2c'] : wood ? ['#3a2210', '#8a5a30', '#2c180a'] : [T0.dark || '#222', T0.color || '#888', T0.dark || '#222']; gr.addColorStop(0, dk[0]); gr.addColorStop(0.35, dk[1]); gr.addColorStop(1, dk[2]); wg.fillStyle = gr; wg.fillRect(0, 0, W, H);
    const r = document.createElement('canvas'); r.width = W; r.height = H; const g = r.getContext('2d'), n = Math.max(2, Math.round(R * 0.13)); g.drawImage(c, 0, 0);
    for (let i = n; i > 0; i--) g.drawImage(wall, 0, i); g.drawImage(top, 0, 0); return r;
  }
  return { shade, mode };
})();
