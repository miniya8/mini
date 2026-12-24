/* =========================================================
 * 장기판 렌더러 (캔버스)
 *  - 지형 배경 캐시 → 하이라이트 → 기물 → 애니메이션 → 이펙트 → 파티클
 *  - 게임 화면과 꾸미기 미리보기에서 함께 사용
 * ========================================================= */
MJ.Renderer = function (canvas, opt) {
  opt = opt || {};
  let g = canvas.getContext('2d');   // v4.12: 서 있는 기물 묶음 그림을 만들 때 잠깐 다른 붓으로 바꿔 씀
  const R = MJ.Rules;
  const self = this;
  let W = 0, H = 0, dpr = 1, hd = 1, cell = 40, cx = 40, cy = 40, ox = 0, oy = 0, imgRect = null, gxs = null, gys = null;
  let bgCache = null, bgDirty = true, parts = [], fxList = [], actors = [], scripts = [], clock = 0, trail = [];
  let cam = null, slow = null, tgtRef = null, tgtT = 0; // 잡기 카메라 · 슬로모션 · 이동칸 등장 시각
  const hiddenIdx = new Set();
  let last = performance.now(), shake = 0, running = true;

  /* 외부에서 채우는 상태 */
  this.state = {
    board: new Array(90).fill(null),
    view: 'cho',            // 아래쪽에 보일 진영
    boardDef: MJ.Registry.first('board'),
    loadout: null,          // {skins:{cho:{R:'id'}}, kings:{cho:'id'}}
    selected: -1, targets: [], lastMove: null, checkIdx: -1,
  };

  /* 좌표 변환 */
  function toXY(i) {
    let [r, c] = R.rc(i);
    if (self.state.view === 'han') { r = 9 - r; c = 8 - c; }
    if (gxs) return [gxs[c], gys[r]];
    return [ox + c * cx, oy + r * cy];
  }
  this.toXY = toXY;
  this.hit = function (px, py) {
    let c, r;
    if (gxs) {
      c = gxs.reduce((b, v, k) => (Math.abs(v - px) < Math.abs(gxs[b] - px) ? k : b), 0);
      r = gys.reduce((b, v, k) => (Math.abs(v - py) < Math.abs(gys[b] - py) ? k : b), 0);
      if (Math.hypot((px - gxs[c]) / cx, (py - gys[r]) / cy) > 0.72) return -1;
    } else {
      c = Math.round((px - ox) / cx); r = Math.round((py - oy) / cy);
      if (!R.inB(r, c)) return -1;
      if (Math.hypot((px - (ox + c * cx)) / cx, (py - (oy + r * cy)) / cy) > 0.72) return -1;
    }
    if (self.state.view === 'han') { r = 9 - r; c = 8 - c; }
    return R.idx(r, c);
  };
  this.cell = () => cell;
  /* v4.71 보이는지 확인: 대국 판은 화면 표시(active)만 봄 (offsetParent 는 볼 때마다 화면 배치를 다시 계산시킴) */
  const onScreen = () => { const q = canvas.closest('.screen'); if (q && !q.classList.contains('active')) return false; return q && canvas.id === 'gameCanvas' ? true : !!canvas.offsetParent; };

  let resDrop = 0, resT = 0; try { resDrop = Math.min(2, +localStorage.getItem('mj_res468') || 0); localStorage.removeItem('mj_res'); } catch (e) {}
  this.resize = function (soft) {   // v4.68 soft: 크기가 그대로면 아무것도 안 함 (주소창이 들락거릴 때마다 판·장기알을 전부 다시 만들던 것)
    // 변환(연출 중 확대·회전) 전의 실제 크기로 재야 판이 찌그러지지 않음
    const rect = { width: canvas.clientWidth, height: canvas.clientHeight };
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, opt.maxDpr || (MJ.LITE ? 1.5 : 1.75)); if (canvas.id === 'gameCanvas') dpr = Math.max(Math.min(1, dpr), dpr - 0.25 * (MJ.Store.get().settings.autoQ === false ? 0 : resDrop));   // v4.64 느린 기기에서는 스스로 한두 단계 낮춤   // v4.12: 휴대폰은 1.5배까지
    // v4.71 가만히 있는 것(판 선·서 있는 기물)은 바뀔 때만 그리므로 더 선명하게, 매 장면 다시 그리는 층은 그대로
    hd = canvas.id === 'gameCanvas' ? Math.max(dpr, Math.min(window.devicePixelRatio || 1, (MJ.LITE ? ((navigator.deviceMemory || 4) >= 6 ? 2.25 : 1.75) : 2) - 0.35 * (MJ.Store.get().settings.autoQ === false ? 0 : resDrop))) : dpr;
    if (soft && W === rect.width && H === rect.height && canvas.width === Math.round(W * dpr) && canvas.height === Math.round(H * dpr)) return;
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    layout();
    bgDirty = true; self._clearCaches && self._clearCaches();
    if (opt.particles !== false) parts = MJ.Terrain.makeParticles(effDef(), W, H);
  };
  /* 판 분위기(날씨) 설정을 반영한 보드 정의 */
  function effDef() { return MJ.Style ? MJ.Style.particlesFor(self.state.boardDef) : self.state.boardDef; }
  this.refreshParticles = () => { if (opt.particles !== false) parts = MJ.Terrain.makeParticles(effDef(), W, H); };

  /* 판 배치: 이미지 장기판이면 이미지 속 격자에 맞춤, 아니면 코드 판 */
  function boardImage() {
    const B = self.state.boardDef;
    return B && B.grid && B.image ? MJ.Assets.img(B.image) : null;
  }
  function layout() {
    const B = self.state.boardDef, im = boardImage();
    if (im) {
      const G = gridOf(B), k = im.width / (G.w || im.width);
      // 격자 + 여백(칸의 0.6배)이 화면에 꽉 차게 — 바깥 성벽 장식은 일부 잘릴 수 있음
      const m = B.fitMargin != null ? Math.min(B.fitMargin, opt.fitMargin != null ? Math.max(opt.fitMargin, B.showFrame || 0) : 9) : (opt.fitMargin != null ? opt.fitMargin : 0.6);
      const gw = (G.x1 - G.x0) * k, gh = (G.y1 - G.y0) * k;
      const s = Math.min(W / (gw + gw / 8 * m * 2), H / (gh + gh / 9 * m * 2));
      cx = gw / 8 * s; cy = gh / 9 * s;
      ox = (W - gw * s) / 2; oy = (H - gh * s) / 2;
      imgRect = { x: ox - G.x0 * k * s, y: oy - G.y0 * k * s, w: im.width * s, h: im.height * s };
      gxs = G.xs ? G.xs.map(v => imgRect.x + v * k * s) : null;
      gys = G.ys ? G.ys.map(v => imgRect.y + v * k * s) : null;
      cell = Math.min(cx, cy);
    } else {
      imgRect = null; gxs = gys = null;
      const pad = opt.pad != null ? opt.pad : (opt.compact ? 0.62 : 0.7);
      cell = Math.min(W / (8 + pad * 2), H / (9 + pad * 2));
      cx = cy = cell;
      ox = (W - cell * 8) / 2; oy = (H - cell * 9) / 2;
    }
  }
  /* grid 에 xs/ys(줄별 좌표)가 있으면 첫/마지막 줄로 x0..y1 계산 */
  function gridOf(B) {
    const G = B.grid;
    if (G.xs) return Object.assign({}, G, { x0: G.xs[0], x1: G.xs[8], y0: G.ys[0], y1: G.ys[9] });
    return G;
  }
  /* 판 영역의 권장 가로:세로 비율 (화면 배치용) */
  this.aspect = function () {
    const B = self.state.boardDef, im = boardImage();
    if (B && B.grid) {
      const G = gridOf(B), m = B.fitMargin != null ? Math.min(B.fitMargin, opt.fitMargin != null ? Math.max(opt.fitMargin, B.showFrame || 0) : 9) : (opt.fitMargin != null ? opt.fitMargin : 0.6);
      const gw = G.x1 - G.x0, gh = G.y1 - G.y0;
      return (gw + gw / 8 * m * 2) / (gh + gh / 9 * m * 2);
    }
    const pad = opt.pad != null ? opt.pad : 0.7;
    return (8 + pad * 2) / (9 + pad * 2);
  };

  this.setBoardDef = function (def) {
    self.state.boardDef = def; bgDirty = true; layout();
    parts = opt.particles === false ? [] : MJ.Terrain.makeParticles(effDef(), W, H);
  };
  this.invalidate = () => { bgDirty = true; };
  /* 잡는 순간 카메라: 살짝 확대 + 슬로모션 */
  this.camHit = function (x, y, big) {
    if (MJ.Store.get().settings.camera === false) return;
    const t = performance.now();
    cam = { x, y, t0: t, dur: big ? 0.9 : 0.6, z: big ? 0.12 : 0.07 };
    slow = { t0: t, dur: big ? 0.6 : 0.38, k: 0.3 };
  };
  MJ.Assets.onLoad(path => { const B = self.state.boardDef; if (typeof path !== 'string' || !/pieces\//.test(path) || (B && B.image && path.indexOf(B.image) >= 0)) bgDirty = true; });   // v4.64 기물 그림이 올 때마다 판 배경을 통째로 다시 만들던 것 막음

  /* ---------- 배경(지형 + 판) ---------- */
  /* 판 선만 따로 그린 그림 — 이펙트·파티클 위에 다시 덧그려서 선이 항상 보이게 */
  let linesCache = null;
  function haloStroke(b, C, w1, col, w2) {   // 지금 경로를 테두리 → (번지는 빛) → 선 순서로 그림
    b.save(); b.globalAlpha = 0.8; b.strokeStyle = C.halo; b.lineWidth = Math.max(3, w1);
    if (C.glow) { b.shadowColor = C.glow; b.shadowBlur = w1 * 3 * hd; }
    b.stroke(); b.restore();
    b.save(); b.globalAlpha = 1; b.strokeStyle = col; b.lineWidth = Math.max(1.2, w2); b.stroke(); b.restore();
  }
  function buildLines() {
    const B = self.state.boardDef, C = B.colors || {};
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(W * hd)); c.height = Math.max(1, Math.round(H * hd));
    const b = c.getContext('2d'); b.scale(hd, hd);
    const P = (r, cc) => (gxs ? [gxs[cc], gys[r]] : [ox + cc * cell, oy + r * cell]);
    const own = !!B.ownLines;   // v4.7: 그림 속 격자를 지운 판 → 선·궁성·포졸 자리를 전부 코드가 또렷하게 그림
    const isImg = !!(gxs || (imgRect && B.grid)) && !own;
    b.strokeStyle = C.line || '#000'; b.lineCap = 'round';
    b.lineWidth = Math.max(1, cell * (isImg ? 0.022 : 0.03));
    b.beginPath();
    for (let r = 0; r < 10; r++) { const [x0, y0] = P(r, 0), [x1, y1] = P(r, 8); b.moveTo(x0, y0); b.lineTo(x1, y1); }
    for (let cc = 0; cc < 9; cc++) { const [x0, y0] = P(0, cc), [x1, y1] = P(9, cc); b.moveTo(x0, y0); b.lineTo(x1, y1); }
    const halo = own && C.halo;   // v4.44 이중 선: 테두리(halo) + 진한 선 → 어떤 무늬 위에서도 또렷함
    if (halo) { haloStroke(b, C, cell * 0.095, C.line, cell * 0.042); }
    else if (own) { b.globalAlpha = 0.55; b.strokeStyle = C.lineShadow || 'rgba(0,0,0,.85)'; b.lineWidth = Math.max(2, cell * 0.06); b.stroke(); b.strokeStyle = C.line || '#000'; b.lineWidth = Math.max(1, cell * 0.03); }
    b.globalAlpha = isImg ? 0.6 : 1;
    if (!halo) b.stroke();
    if (own) {   // 포·졸 자리 표시
      const marks = [[2, 1], [2, 7], [7, 1], [7, 7], [3, 0], [3, 2], [3, 4], [3, 6], [3, 8], [6, 0], [6, 2], [6, 4], [6, 6], [6, 8]];
      const mm = cell * 0.12, gap = cell * 0.06;
      b.beginPath();
      marks.forEach(([r, c2]) => {
        const [x, y] = P(r, c2);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
          if ((c2 === 0 && sx < 0) || (c2 === 8 && sx > 0)) return;
          b.moveTo(x + sx * gap, y + sy * (gap + mm)); b.lineTo(x + sx * gap, y + sy * gap); b.lineTo(x + sx * (gap + mm), y + sy * gap);
        });
      });
      if (halo) haloStroke(b, C, cell * 0.08, C.mark || C.line, cell * 0.035);
      else { b.globalAlpha = 0.5; b.strokeStyle = 'rgba(0,0,0,.85)'; b.lineWidth = Math.max(2, cell * 0.05); b.stroke(); }
      b.globalAlpha = 1; b.strokeStyle = C.mark || C.line || '#000'; b.lineWidth = Math.max(1, cell * (halo ? 0.035 : 0.025)); b.stroke();
    }
    // 궁성 대각선: 어떤 판에서도 또렷하게 (그림 위에서도 어두운 테두리 + 진한 선)
    b.beginPath();
    [[0, 2], [7, 9]].forEach(([r0, r1]) => {
      let [a, bb] = [P(r0, 3), P(r1, 5)]; b.moveTo(a[0], a[1]); b.lineTo(bb[0], bb[1]);
      [a, bb] = [P(r0, 5), P(r1, 3)]; b.moveTo(a[0], a[1]); b.lineTo(bb[0], bb[1]);
    });
    const pw = Math.max(1, cell * (isImg ? 0.03 : 0.04));
    if (isImg) { b.globalAlpha = 0.45; b.strokeStyle = '#000'; b.lineWidth = pw + 2.5; b.stroke(); }
    if (halo) haloStroke(b, C, cell * 0.095, C.palace || C.line, pw);
    b.globalAlpha = isImg ? 0.95 : 1;
    b.strokeStyle = C.palace || C.line || '#000'; b.lineWidth = pw;
    b.stroke();
    linesCache = c;
  }


  /* 화려한 판: 장기알이 놓이는 칸 영역만 살짝 차분하게(어둡게·흐리게) — 그림이 복잡할수록 더 */
  const busyMemo = new Map(); let calm = 0;
  function busyOf(B, im, rx, ry, rw, rh, dx, dy, dw, dh) {
    const key = B.id + '|' + (im ? im.src : B.texture);
    if (busyMemo.has(key)) return busyMemo.get(key);
    let v = 0, avg = [0, 0, 0];
    try {
      const w = 48, h = 54, c = document.createElement('canvas'); c.width = w; c.height = h;
      const t = c.getContext('2d', { willReadFrequently: true });
      if (im) {   // 판 영역에 해당하는 그림 부분만 작게 줄여서
        const sx = (rx - dx) / dw * im.width, sy = (ry - dy) / dh * im.height;
        t.drawImage(im, sx, sy, rw / dw * im.width, rh / dh * im.height, 0, 0, w, h);
      } else t.drawImage(bgSrc, rx * ad(), ry * ad(), rw * ad(), rh * ad(), 0, 0, w, h);
      const d = t.getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) { const r = d[i * 4], g2 = d[i * 4 + 1], b2 = d[i * 4 + 2]; L[i] = (0.3 * r + 0.59 * g2 + 0.11 * b2) / 255; avg[0] += r; avg[1] += g2; avg[2] += b2; }
      let e = 0, sat = 0;
      for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const i = y * w + x; e += Math.abs(L[i] - L[i + 1]) + Math.abs(L[i] - L[i + w]); }
      for (let i = 0; i < w * h; i++) { const r = d[i * 4], g2 = d[i * 4 + 1], b2 = d[i * 4 + 2]; sat += (Math.max(r, g2, b2) - Math.min(r, g2, b2)) / 255; }
      v = e / (w * h) + 0.25 * Math.max(0, sat / (w * h) - 0.35);
      avg = avg.map(x => Math.round(x / (w * h)));
    } catch (err) { v = 0; }
    const r = { v, avg }; busyMemo.set(key, r); return r;
  }
  let bgSrc = null; const ad = () => (LAY ? hd : dpr), aw = () => (LAY ? Math.max(1, Math.round(W * hd)) : canvas.width), ah = () => (LAY ? Math.max(1, Math.round(H * hd)) : canvas.height);   // v4.73 판 배경 층의 해상도: 대국 판은 선·기물과 같게 또렷하게
  function veil(b, B, im, rx, ry, rw, rh, dx, dy, dw, dh) {
    const mode = MJ.Store.get().settings.boardCalm || 'auto';
    calm = 0;
    if (mode === 'off') return;
    bgSrc = b.canvas;
    const { v, avg } = busyOf(B, im, rx, ry, rw, rh, dx, dy, dw, dh);
    let a = Math.max(0, Math.min(0.36, (v - 0.05) * 2.8));
    if (B.calmK != null) a *= B.calmK;   // v4.44 선·기물을 따로 또렷하게 한 판은 원래 색을 살림
    if (mode === 'strong') a = Math.min(0.5, a + 0.18);
    calm = a;
    if (a < 0.02) return;
    const dark = avg.map(x => Math.round(x * 0.45));
    b.save();
    const off = 20000, soft = cell * 0.45;
    b.shadowOffsetX = off * ad(); b.shadowBlur = soft * ad();   // v4.73 그림자 거리는 화면 배율을 안 따라가서, 폰에서는 이 정리가 빗나가 안 보이던 것
    // 1) 색 빼기(덜 알록달록하게)  2) 판 평균색의 어두운 톤으로 살짝 덮기
    b.globalCompositeOperation = 'saturation'; b.shadowColor = `rgba(128,128,128,${Math.min(0.75, a * 1.9)})`;
    b.fillRect(rx - off, ry, rw, rh);
    b.globalCompositeOperation = 'source-over'; b.shadowColor = `rgba(${dark[0]},${dark[1]},${dark[2]},${a})`;
    b.fillRect(rx - off, ry, rw, rh);
    b.restore();
  }

  function buildBg() {
    buildLines();
    const B = self.state.boardDef;
    const c = document.createElement('canvas');
    c.width = aw(); c.height = ah();
    const b = c.getContext('2d');
    b.scale(ad(), ad()); b.imageSmoothingQuality = 'high';
    const im = MJ.Assets.img(B.image);
    if (im && B.grid && imgRect) {
      // 이미지 장기판: 여백은 배경색, 이미지는 통째로 (격자는 이미지에 그려져 있음)
      const gr = b.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, B.colors.bg[0]); gr.addColorStop(1, B.colors.bg[1]);
      b.fillStyle = gr; b.fillRect(0, 0, W, H);
      // 판 바깥 여백: 같은 그림을 흐리게 번져서 채움 (작게 줄였다 키우면 흐려짐 — 모든 브라우저에서 가벼움)
      if (imgRect.w < W - 8 || imgRect.h < H - 8) {
        try {
          const t = document.createElement('canvas'); t.width = 24; t.height = Math.max(8, Math.round(24 * im.height / im.width));
          t.getContext('2d').drawImage(im, 0, 0, t.width, t.height);
          const s = Math.max(W / t.width, H / t.height);
          b.save(); b.imageSmoothingEnabled = true; b.globalAlpha = 0.55;
          b.drawImage(t, (W - t.width * s) / 2, (H - t.height * s) / 2, t.width * s, t.height * s);
          b.globalAlpha = 0.45; b.fillStyle = '#05040a'; b.fillRect(0, 0, W, H); b.restore();
        } catch (e) {}
      }
      b.drawImage(im, imgRect.x, imgRect.y, imgRect.w, imgRect.h);
      if (gxs && gys) { const p2 = cell * 0.5, x0 = Math.min(...gxs) - p2, y0 = Math.min(...gys) - p2; veil(b, B, im, x0, y0, Math.max(...gxs) + p2 - x0, Math.max(...gys) + p2 - y0, imgRect.x, imgRect.y, imgRect.w, imgRect.h); }
      else veil(b, B, im, imgRect.x, imgRect.y, imgRect.w, imgRect.h, imgRect.x, imgRect.y, imgRect.w, imgRect.h);
      decorate(b, imgRect.x, imgRect.y, imgRect.w, imgRect.h, true);
      if (canvas.id === 'gameCanvas' && MJ.EnvProps) MJ.EnvProps.bake(self, b, W, H, cell, B.id);   // v4.63 판 둘레 소품 (배경을 만들 때 한 번만)
      if (MJ.GFX2) MJ.GFX2.grade(b, W, H, B);   // v4.52 색감 (한 번만)
      bgCache = c; bgDirty = false; bgGen++;
      return;
    }
    if (im) {
      const s = Math.max(W / im.width, H / im.height), p2 = cell * 0.5;
      const dx = (W - im.width * s) / 2, dy = (H - im.height * s) / 2;
      b.drawImage(im, dx, dy, im.width * s, im.height * s);
      if (!(B.colors && B.colors.plate && !/rgba\([^)]*,\s*0(\.0+)?\)/.test(B.colors.plate))) veil(b, B, im, ox - p2, oy - p2, cell * 8 + p2 * 2, cell * 9 + p2 * 2, dx, dy, im.width * s, im.height * s);
      else calm = 0;
    } else {
      calm = 0;
      const fn = MJ.Terrain.textures[B.texture] || MJ.Terrain.textures.wood;
      fn(b, W, H, MJ.Terrain.seeded(B.id.length * 9973 + 7), B);
    }
    // 장식 이모지 (여백)
    if (B.deco && B.deco.length) {
      const rnd = MJ.Terrain.seeded(42 + B.id.length);
      b.globalAlpha = 0.85;
      const n = 14;
      for (let k = 0; k < n; k++) {
        const ch = B.deco[Math.floor(rnd() * B.deco.length)];
        const sz = cell * (0.35 + rnd() * 0.25);
        let x, y;
        const edge = k % 4;
        if (edge === 0) { x = rnd() * W; y = rnd() * Math.max(oy - cell * 0.4, sz); }
        else if (edge === 1) { x = rnd() * W; y = H - rnd() * Math.max(oy - cell * 0.4, sz); }
        else if (edge === 2) { x = rnd() * Math.max(ox - cell * 0.4, sz); y = rnd() * H; }
        else { x = W - rnd() * Math.max(ox - cell * 0.4, sz); y = rnd() * H; }
        b.font = `${sz}px serif`; b.textAlign = 'center'; b.textBaseline = 'middle';
        b.fillText(ch, x, y);
      }
      b.globalAlpha = 1;
    }
    // 판 덮개
    const C = B.colors;
    const pad = cell * 0.42;
    b.fillStyle = C.plate || 'rgba(0,0,0,0)';
    b.fillRect(ox - pad, oy - pad, cell * 8 + pad * 2, cell * 9 + pad * 2);
    b.strokeStyle = C.line; b.lineWidth = Math.max(2, cell * 0.06);
    b.strokeRect(ox - pad, oy - pad, cell * 8 + pad * 2, cell * 9 + pad * 2);
    // 격자
    b.lineWidth = Math.max(1, cell * 0.03);
    b.beginPath();
    for (let r = 0; r < 10; r++) { b.moveTo(ox, oy + r * cell); b.lineTo(ox + 8 * cell, oy + r * cell); }
    for (let c2 = 0; c2 < 9; c2++) { b.moveTo(ox + c2 * cell, oy); b.lineTo(ox + c2 * cell, oy + 9 * cell); }
    b.stroke();
    // 궁성 대각선
    b.strokeStyle = C.palace || C.line; b.lineWidth = Math.max(1.5, cell * 0.04);
    b.beginPath();
    [[0, 2], [7, 9]].forEach(([r0, r1]) => {
      b.moveTo(ox + 3 * cell, oy + r0 * cell); b.lineTo(ox + 5 * cell, oy + r1 * cell);
      b.moveTo(ox + 5 * cell, oy + r0 * cell); b.lineTo(ox + 3 * cell, oy + r1 * cell);
    });
    b.stroke();
    // 포/졸 자리 표시
    b.strokeStyle = C.mark || C.line; b.lineWidth = Math.max(1, cell * 0.025);
    const marks = [[2, 1], [2, 7], [7, 1], [7, 7], [3, 0], [3, 2], [3, 4], [3, 6], [3, 8], [6, 0], [6, 2], [6, 4], [6, 6], [6, 8]];
    const m = cell * 0.12, gap = cell * 0.06;
    marks.forEach(([r, c2]) => {
      const x = ox + c2 * cell, y = oy + r * cell;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
        if ((c2 === 0 && sx < 0) || (c2 === 8 && sx > 0)) return;
        b.beginPath(); b.moveTo(x + sx * gap, y + sy * (gap + m)); b.lineTo(x + sx * gap, y + sy * gap); b.lineTo(x + sx * (gap + m), y + sy * gap); b.stroke();
      });
    });
    decorate(b, ox - pad, oy - pad, cell * 8 + pad * 2, cell * 9 + pad * 2, false);
    if (canvas.id === 'gameCanvas' && MJ.EnvProps) MJ.EnvProps.bake(self, b, W, H, cell, B.id);
    if (MJ.GFX2) MJ.GFX2.grade(b, W, H, B);   // v4.52 색감 (한 번만)
    bgCache = c; bgDirty = false; bgGen++;
  }

  /* 판 테두리(금장식) + 조명(가운데 밝고 가장자리 어둡게) — 설정에서 끌 수 있음 */
  function decorate(b, x, y, w, h, isImg) {
    const st = MJ.Store.get().settings;
    if (st.boardFrame === false || opt.compact && opt.noFrame) return;
    // 조명
    const cx = x + w / 2, cy = y + h / 2, R = Math.hypot(w, h) * 0.62;
    const lg = b.createRadialGradient(cx, cy, R * 0.25, cx, cy, R);
    lg.addColorStop(0, 'rgba(255,240,200,0)'); lg.addColorStop(0.7, 'rgba(0,0,0,0.08)'); lg.addColorStop(1, 'rgba(0,0,0,0.42)');
    b.fillStyle = lg; b.fillRect(0, 0, W, H);
    b.save(); b.globalCompositeOperation = 'soft-light';
    const sg = b.createRadialGradient(cx, cy - h * 0.1, 0, cx, cy, R * 0.7);
    sg.addColorStop(0, 'rgba(255,230,170,0.45)'); sg.addColorStop(1, 'rgba(255,230,170,0)');
    b.fillStyle = sg; b.fillRect(x, y, w, h); b.restore();
    // 금장식 테두리
    const t = Math.max(3, cell * 0.09), gx = x - t * 0.5, gy = y - t * 0.5, gw = w + t, gh = h + t;
    const gold = b.createLinearGradient(gx, gy, gx + gw, gy + gh);
    ['#fff3b0', '#d9a53a', '#8a5a10', '#ffe08a', '#a8701c', '#fff3b0'].forEach((c2, i, a) => gold.addColorStop(i / (a.length - 1), c2));
    b.save();
    b.shadowColor = 'rgba(0,0,0,.6)'; b.shadowBlur = cell * 0.3;
    b.strokeStyle = gold; b.lineWidth = t; b.strokeRect(gx, gy, gw, gh);
    b.shadowBlur = 0;
    b.strokeStyle = 'rgba(60,30,0,.7)'; b.lineWidth = Math.max(1, t * 0.18);
    b.strokeRect(gx + t * 0.5, gy + t * 0.5, gw - t, gh - t);
    b.strokeStyle = 'rgba(255,245,200,.7)'; b.lineWidth = Math.max(1, t * 0.12);
    b.strokeRect(gx - t * 0.5, gy - t * 0.5, gw + t, gh + t);
    // 모서리 장식
    const k = t * 2.2;
    [[gx, gy], [gx + gw, gy], [gx, gy + gh], [gx + gw, gy + gh]].forEach(([px, py]) => {
      b.save(); b.translate(px, py); b.rotate(Math.PI / 4);
      b.fillStyle = gold; b.fillRect(-k / 2, -k / 2, k, k);
      b.strokeStyle = 'rgba(60,30,0,.8)'; b.lineWidth = Math.max(1, t * 0.2); b.strokeRect(-k / 2, -k / 2, k, k);
      b.fillStyle = '#c0392b'; b.beginPath(); b.arc(0, 0, k * 0.22, 0, 7); b.fill();
      b.restore();
    });
    b.restore();
  }

  function skinFor(p) {
    const L = self.state.loadout;
    const id = L && L.skins[p.s] && L.skins[p.s][p.t];
    return MJ.Registry.get('skin', id) || MJ.Registry.get('skin', 'classic');
  }
  function kingFor(side) {
    const L = self.state.loadout;
    return MJ.Registry.get('king', L && L.kings[side]) || MJ.Registry.first('king');
  }
  this.kingFor = kingFor;
  function radius(p) { return cell * 0.5 * MJ.CONFIG.pieceScale[p.t]; }

  /* 진영 대표 스킨: 가장 많이 쓴 스킨 (같으면 차의 스킨) → 장기알 상태 색 통일 */
  function mainSkin(side) {
    const L = self.state.loadout, sk = L && L.skins && L.skins[side];
    if (!sk) return MJ.Registry.get('skin', 'classic');
    const cnt = {};
    Object.values(sk).forEach(id => { cnt[id] = (cnt[id] || 0) + 1; });
    let best = sk.R, bn = cnt[sk.R] || 0;
    Object.keys(cnt).forEach(id => { if (cnt[id] > bn) { best = id; bn = cnt[id]; } });
    return MJ.Registry.get('skin', best) || MJ.Registry.get('skin', 'classic');
  }
  this.mainSkin = mainSkin;
  /* ---------- 성능: 대기 상태 장기알·오라를 미리 그려 둔 그림으로 재사용 ---------- */
  const pcache = new Map(), acache = new Map();
  self._clearCaches = () => { pcache.clear(); acache.clear(); };
  // 새로 불러온 그림이 이 판에 쓰이는 것일 때만 기물 캐시를 비움 (다른 화면 그림 로드 때마다 전부 다시 그리던 끊김 방지)
  MJ.Assets.onLoad(path => {
    if (!path || !/pieces\/|kings?\/|portrait/.test(path)) { if (!path) pcache.clear(); return; }
    const L = self.state.loadout; if (!L) { pcache.clear(); return; }
    const used = ['cho', 'han'].some(s => MJ.CONFIG.skinnableTypes.concat('K').some(t => {
      const sk = t === 'K' ? MJ.Registry.get('king', L.kings[s]) : MJ.Registry.get('skin', (L.skins[s] || {})[t]);
      if (!sk) return false;
      const sp = sk.sprite && MJ.spriteFor(sk.sprite, s, t);
      return (sp && sp.sheet === path) || (sk.portrait && MJ.Assets.fill(sk.portrait, { side: s }) === path) || (sk.image && path.indexOf(sk.image.split('{')[0]) === 0);
    }));
    if (used) pcache.clear();
  });
  let msMemo = null, msKey = '';
  function mainSkinFast(side) {
    const L = self.state.loadout, key = L ? JSON.stringify(L.skins) : '';
    if (key !== msKey) { msKey = key; msMemo = { cho: mainSkin('cho'), han: mainSkin('han') }; pcache.clear(); }
    return msMemo[side];
  }
  function auraImg(side, R) {
    const key = side + '|' + Math.round(R * hd) + '|' + (MJ.Style ? MJ.Style.ver() : 0);
    let c = acache.get(key);
    if (!c) {
      const S2 = R * 3.2; c = document.createElement('canvas');
      c.width = c.height = Math.ceil(S2 * hd);
      const cg = c.getContext('2d'); cg.setTransform(hd, 0, 0, hd, 0, 0); cg.translate(S2 / 2, S2 / 2);
      MJ.PieceArt.aura(cg, R, side, 'token', 1);
      acache.set(key, c);
      if (acache.size > 40) acache.delete(acache.keys().next().value);
    }
    return c;
  }
  function idleImg(p, R) {
    if (!(R > 1) || !(hd > 0)) return null;
    const sk = skinFor(p), ms = mainSkinFast(p.s), kg = p.t === 'K' ? kingFor(p.s) : null;
    // 대기 모습이 아직 안 불러온 시트에 의존하면 캐시하지 않음
    let need = null;
    if (!ms.codeToken && !(MJ.Style && MJ.Style.custom())) {
      if (p.t === 'K') need = ms.kingSprite ? MJ.spriteFor(ms.kingSprite, p.s, 'K') : null;
      else need = ms.sprite ? MJ.spriteFor(ms.sprite, p.s, p.t) : null;
    }
    if (need && !MJ.Assets.img(need.sheet)) return null;
    const key = [p.s, p.t, sk.id, ms.id, kg ? kg.id : '', Math.round(R * hd), MJ.Style ? MJ.Style.ver() : 0, MJ.Token ? MJ.Token.mode() : ''].join('|');
    let c = pcache.get(key);
    if (!c) {
      const S2 = R * 5; c = document.createElement('canvas');
      c.width = c.height = Math.ceil(S2 * hd);
      const cg = c.getContext('2d'); cg.setTransform(hd, 0, 0, hd, 0, 0); cg.imageSmoothingQuality = 'high';
      MJ.PieceArt.draw(cg, S2 / 2, S2 / 2, R, p, { skin: sk, king: kg, tokenSkin: ms, aura: false, glowPulse: 0.5 });
      if (MJ.Token) { try { c = MJ.Token.shade(c, R * hd, p.s, p.t); } catch (e) {} }   // v4.54 재질·두께·빛 반사
      pcache.set(key, c);
      if (pcache.size > 120) pcache.delete(pcache.keys().next().value);
    }
    return c;
  }
  const backs = new Map();   // v4.78 크기마다 한 장 (한 크기만 기억해서 기물을 그릴 때마다 다시 만들던 것)
  function backImg(R) {
    const key = Math.round(R * hd); let backC = backs.get(key); if (backC) return backC;
    const S2 = R * 3; backC = document.createElement('canvas'); if (backs.size > 12) backs.clear(); backs.set(key, backC);
    backC.width = backC.height = Math.ceil(S2 * hd);
    const t = backC.getContext('2d'); t.setTransform(hd, 0, 0, hd, 0, 0);
    const gr = t.createRadialGradient(S2 / 2, S2 / 2, R * 0.6, S2 / 2, S2 / 2, R * 1.5);
    gr.addColorStop(0, 'rgba(10,8,16,0.9)'); gr.addColorStop(0.55, 'rgba(10,8,16,0.5)'); gr.addColorStop(1, 'rgba(10,8,16,0)');
    t.fillStyle = gr; t.fillRect(0, 0, S2, S2);
    return backC;
  }
  function drawIdle(p, x, y, pulse, ctx, noAura) {
    const g0 = g; if (ctx) g = ctx;
    try { return drawIdle0(p, x, y, pulse, noAura); } finally { g = g0; }
  }
  function drawIdle0(p, x, y, pulse, noAura) {
    const R = radius(p), img = idleImg(p, R);
    if (!img) return false;
    if (!noAura && MJ.Store.get().settings.aura !== false) {
      const a = auraImg(p.s, R), S2 = R * 3.2;
      g.globalAlpha = 0.7 + 0.3 * pulse; g.drawImage(a, x - S2 / 2, y - S2 / 2, S2, S2); g.globalAlpha = 1;
    }
    const S2 = R * 5;
    if (p.t === 'K' && MJ.Special) { const kg = kingFor(p.s); if (kg && kg.special) { g.save(); g.translate(x, y); MJ.Special.ring(g, R, kg); g.restore(); } }
    // 화려한 판에서는 알 뒤에 은은한 어두운 받침 (글자·진영이 또렷하게)
    if (calm > 0.04 || MJ.Store.get().settings.pieceBack) {
      const k2 = Math.max(calm * 1.4, MJ.Store.get().settings.pieceBack ? 0.35 : 0);
      const bg2 = backImg(R);
      g.globalAlpha = Math.min(0.7, k2); g.drawImage(bg2, x - R * 1.5, y - R * 1.5, R * 3, R * 3); g.globalAlpha = 1;
    }
    // 바닥 그림자 (모든 장기알 공통)
    g.save(); g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(x + R * 0.05, y + R * 1.0, R * 0.9, R * 0.26, 0, 0, 7); g.fill(); g.restore();
    g.drawImage(img, x - S2 / 2, y - S2 / 2, S2, S2);
    return true;
  }

  /* v4.68 이 판에 나올 기물 동작을 미리 구움: 시작 연출 동안과 큰 연출이 없을 때만 조금씩 */
  this.prebake = function (end) {
    if (!MJ.LITE || !(cell > 8) || !self.state.loadout) return; const list = [], seen = new Set();
    ['R', 'P', 'C', 'H', 'E', 'A', 'K'].forEach(t => ['cho', 'han'].forEach(s => { const p = self.state.board.find(q => q && q.s === s && q.t === t); if (p && !seen.has(s + t)) { seen.add(s + t); list.push({ piece: { s, t }, r: radius(p), skin: skinFor(p), tokenSkin: mainSkinFast(s), king: t === 'K' ? kingFor(s) : null }); } }));
    if (MJ.Dual) list.slice().forEach(q => { const s = q.piece.s, k = q.king && MJ.Registry.get('king', MJ.Dual.altOf(q.king.id)), a = q.piece.t === 'K' ? k : MJ.Registry.get('skin', MJ.Dual.altOf(q.skin.id)), ts = MJ.Registry.get('skin', MJ.Dual.altOf(q.tokenSkin.id)); if (a) list.push({ piece: q.piece, r: q.r, skin: q.piece.t === 'K' ? q.skin : a, tokenSkin: ts || q.tokenSkin, king: k || null }); });   // v4.80 각성 모습도 미리
    MJ.PieceArt.prebake(list, () => held || !(self.big || intro), end);
  };
  function drawPiece(p, x, y, extra) {
    if (extra && !extra.anim && !extra.selected && extra.alpha == null && !extra.scale && !extra.rotate && !extra.noCache && !extra.sx && !extra.flash) {
      if (drawIdle(p, x, y, 0.5 + 0.5 * Math.sin(performance.now() / 400))) return;
    }
    if (extra && extra.selected && !extra.anim) {   // v4.54 고른 장기알도 같은 재질로 (금빛 + 진영 빛)
      const R0 = radius(p), im = idleImg(p, R0);
      if (im) {
        const pu = 0.5 + 0.5 * Math.sin(performance.now() / 260), z = R0 * (2.1 + pu * 0.12), S2 = R0 * 5; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 + pu * 0.25; g.drawImage(MJ.glowSprite('#ffe14d'), x - z, y - z, z * 2, z * 2); g.restore();
        if (MJ.Store.get().settings.aura !== false) { const a = auraImg(p.s, R0), s3 = R0 * 3.2; g.drawImage(a, x - s3 / 2, y - s3 / 2, s3, s3); } g.drawImage(im, x - S2 / 2, y - S2 / 2, S2, S2); return;
      }
    }
    // v4.53.1 판 등장·들썩임: 미리 그려 둔 장기알을 크기·투명도만 바꿔 찍음 (기물마다 번짐을 새로 그리던 것 → 모습은 같고 훨씬 가벼움)
    if (extra && !extra.anim && !extra.selected) {
      const R0 = radius(p), im = idleImg(p, R0);
      if (im) {
        const S2 = R0 * 5, k = extra.scale || 1; g.save(); g.translate(x, y); if (extra.rotate) g.rotate(extra.rotate); g.scale(k * (extra.sx || 1), k * (extra.sy || 1));
        g.globalAlpha *= extra.alpha == null ? 1 : extra.alpha; g.drawImage(im, -S2 / 2, -S2 / 2, S2, S2);
        if (extra.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= Math.min(1, extra.flash); g.drawImage(im, -S2 / 2, -S2 / 2, S2, S2); }
        g.restore(); return;
      }
    }
    MJ.PieceArt.draw(g, x, y, radius(p), p, Object.assign({
      skin: skinFor(p), king: p.t === 'K' ? kingFor(p.s) : null, tokenSkin: mainSkinFast(p.s),
      glowPulse: 0.5 + 0.5 * Math.sin(performance.now() / 400),
      aura: MJ.Store.get().settings.aura !== false,
    }, extra || {}));
  }

  /* 직전 이동 경로: 마·상은 꺾이는 길, 나머지는 직선 */
  function movePath(m, t) {
    const [r0, c0] = R.rc(m.from), [r1, c1] = R.rc(m.to);
    const dr = r1 - r0, dc = c1 - c0, sr = Math.sign(dr), sc = Math.sign(dc);
    const pts = [[r0, c0]];
    if (t === 'H' && Math.abs(dr) + Math.abs(dc) === 3) {
      pts.push(Math.abs(dr) === 2 ? [r0 + sr, c0] : [r0, c0 + sc]);
    } else if (t === 'E' && Math.abs(dr) + Math.abs(dc) === 5) {
      if (Math.abs(dr) === 3) { pts.push([r0 + sr, c0], [r0 + 2 * sr, c0 + sc]); }
      else { pts.push([r0, c0 + sc], [r0 + sr, c0 + 2 * sc]); }
    }
    pts.push([r1, c1]);
    return pts.map(([r, c]) => toXY(R.idx(r, c)));
  }
  function drawLastPath(m, piece, now) {
    const pts = movePath(m, piece.t);
    const col = (MJ.CONFIG.sides[piece.s] || {}).aura || '#fff';
    const end = pts[pts.length - 1], prev = pts[pts.length - 2];
    const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
    const stopR = cell * 0.48;
    const tip = [end[0] - Math.cos(ang) * stopR, end[1] - Math.sin(ang) * stopR];
    const line = pts.slice(0, -1).concat([tip]);
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    // 바깥 빛
    g.strokeStyle = col; g.globalAlpha = 0.22; g.lineWidth = cell * 0.34;   // 번짐(shadowBlur)은 휴대폰에서 매 프레임 비싸서 굵은 반투명 선으로 대신
    g.beginPath(); line.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.globalAlpha = 0.4; g.lineWidth = cell * 0.2;
    g.beginPath(); line.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    // 흐르는 점선
    g.globalAlpha = 0.95; g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, cell * 0.07);
    g.setLineDash([cell * 0.16, cell * 0.12]); g.lineDashOffset = -(now / 25) % (cell * 0.28);
    g.beginPath(); line.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.setLineDash([]);
    // 꺾이는 지점
    g.fillStyle = col;
    pts.slice(1, -1).forEach(([x, y]) => { g.beginPath(); g.arc(x, y, cell * 0.09, 0, 7); g.fill(); });
    // 출발 자리 (발자국)
    const [fx, fy] = pts[0];
    g.strokeStyle = col; g.lineWidth = Math.max(2, cell * 0.06); g.setLineDash([cell * 0.1, cell * 0.07]);
    g.beginPath(); g.arc(fx, fy, cell * 0.34, 0, 7); g.stroke(); g.setLineDash([]);
    g.globalAlpha = 0.25; g.fillStyle = col; g.beginPath(); g.arc(fx, fy, cell * 0.34, 0, 7); g.fill();
    // 화살촉
    g.globalAlpha = 1; g.fillStyle = '#fff'; g.strokeStyle = col; g.lineWidth = Math.max(1.5, cell * 0.04);
    const ah = cell * 0.22;
    g.beginPath(); g.moveTo(tip[0], tip[1]);
    g.lineTo(tip[0] - Math.cos(ang - 0.5) * ah, tip[1] - Math.sin(ang - 0.5) * ah);
    g.lineTo(tip[0] - Math.cos(ang + 0.5) * ah, tip[1] - Math.sin(ang + 0.5) * ah);
    g.closePath(); g.fill(); g.stroke();
    // 도착 자리 바닥 빛
    g.globalAlpha = 0.3; g.fillStyle = col;
    g.beginPath(); g.arc(end[0], end[1], cell * 0.55, 0, 7); g.fill();
    g.restore();
  }

  /* 스킬 상태 표시: shield(파란 보호막) / freeze(얼음) + 남은 턴 */
  function drawNervous(S, now) {
    g.save();
    for (let i = 0; i < 90; i++) {
      const p = S.board[i]; if (!p || p.s !== S.nervous || hiddenIdx.has(i)) continue;
      const [x, y] = toXY(i), R = radius(p), ph = (now / 900 + i * 0.37) % 1;
      // 머리 옆 땀방울 두 개가 흘러내리며 옅어짐
      for (let k = 0; k < 2; k++) {
        const u = (ph + k * 0.5) % 1, dx = (k ? -1 : 1) * R * 0.58, dy = -R * 0.95 + u * R * 0.6, s2 = R * 0.24 * (1 - u * 0.25);
        g.globalAlpha = u < 0.12 ? u / 0.12 : Math.min(1, 1.35 - u * 1.2);
        g.fillStyle = '#8fd8ff'; g.strokeStyle = '#1d5f8a'; g.lineWidth = Math.max(1, R * 0.035);
        g.beginPath(); g.moveTo(x + dx, y + dy - s2 * 1.6);
        g.quadraticCurveTo(x + dx + s2, y + dy, x + dx, y + dy + s2);
        g.quadraticCurveTo(x + dx - s2, y + dy, x + dx, y + dy - s2 * 1.6);
        g.fill(); g.stroke();
      }
      if (p.t === 'K') {   // 궁 머리 위 '!!' 대신 두근거리는 땀 표시
        const k = 0.5 + 0.5 * Math.sin(now / 140);
        g.globalAlpha = 0.85; g.fillStyle = '#ffd84a'; g.strokeStyle = '#7a3b00'; g.lineWidth = Math.max(1, R * 0.05);
        const bx = x + R * 0.75, by = y - R * 1.45, br = R * (0.2 + k * 0.05);
        g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#7a3b00'; g.fillRect(bx - br * 0.14, by - br * 0.6, br * 0.28, br * 0.75); g.beginPath(); g.arc(bx, by + br * 0.45, br * 0.15, 0, 7); g.fill();
      }
    }
    g.restore();
  }
  function drawMarks(m, x, y, rr, now) {
    g.save();
    if (m.shield) {
      const k = 0.5 + 0.5 * Math.sin(now / 300);
      const gr = g.createRadialGradient(x, y, rr * 0.6, x, y, rr * 1.35);
      gr.addColorStop(0, 'rgba(80,180,255,0)'); gr.addColorStop(1, `rgba(80,180,255,${0.35 + k * 0.2})`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr * 1.35, 0, 7); g.fill();
      g.strokeStyle = 'rgba(160,220,255,0.9)'; g.lineWidth = Math.max(1.5, rr * 0.08);
      g.beginPath(); g.arc(x, y, rr * 1.3, 0, 7); g.stroke();
    }
    if (m.freeze) {
      g.fillStyle = 'rgba(190,240,255,0.38)'; g.beginPath(); g.arc(x, y, rr * 1.05, 0, 7); g.fill();
      g.strokeStyle = 'rgba(230,250,255,0.95)'; g.lineWidth = Math.max(1.5, rr * 0.07);
      for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3; g.beginPath(); g.moveTo(x + Math.cos(t) * rr * 0.9, y + Math.sin(t) * rr * 0.9); g.lineTo(x + Math.cos(t) * rr * 1.2, y + Math.sin(t) * rr * 1.2); g.stroke(); }
    }
    // 뱃지
    const icons = (m.shield ? '🛡' : '') + (m.freeze ? '❄' : '');
    const turns = Math.max(m.shield || 0, m.freeze || 0);
    const bx = x + rr * 0.85, by = y - rr * 0.85, br = Math.max(7, rr * 0.38);
    g.fillStyle = 'rgba(10,20,40,0.85)'; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
    g.font = `${br * 1.1}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.fillText(Array.from(icons)[0] || '', bx, by + 1);
    g.font = `800 ${br * 0.8}px sans-serif`; g.fillStyle = '#ffe14d'; g.fillText(turns, bx + br * 0.9, by + br * 0.8);
    g.restore();
  }

  /* ---------- 공개 API ---------- */
  function spriteOf(p) {
    const sk = p.t === 'K' ? kingFor(p.s) : skinFor(p);
    const sp = sk && sk.sprite ? MJ.spriteFor(sk.sprite, p.s, p.t) : null;
    if (!sp) return null;
    return MJ.Assets.img(sp.sheet) ? sp : null;
  }
  this.spriteOf = spriteOf;

  /* 배우(애니메이션 중인 기물) */
  function actor(piece, idx) {
    const [x, y] = toXY(idx);
    const a = { piece, x, y, sp: spriteOf(piece), anim: null, t0: 0, loop: false, flip: false, alpha: 1, hop: 0, scale: 1, tw: null };
    actors.push(a);
    return a;
  }
  function play(a, name, loop) {
    if (!a.sp) { a.anim = null; return 0; }
    a.anim = name; a.t0 = clock; a.loop = !!loop; a.stride = null; a.walkD = 0;
    return MJ.animDur(a.sp, name) / speed();
  }
  function tween(a, x, y, dur, hop) { tweenPath(a, [[a.x, a.y], [x, y]], dur, hop, null); }
  /* 여러 점을 잇는 길을 따라 이동 (마·상 꺾이는 행마)
   * v4.51 걷는 중(move 동작)이면 'walk': 천천히 출발 → 일정한 속도 → 천천히 멈춤(사다리꼴 속도), 걸음 칸은 실제로 간 거리에 맞춰 넘김(발 미끄러짐 없음) */
  const WALK_A = 0.22;   // 출발·멈춤에 쓰는 시간 비율
  function walkEase(u) { const v = 1 / (1 - WALK_A); return u < WALK_A ? v * u * u / (2 * WALK_A) : u < 1 - WALK_A ? v * (u - WALK_A / 2) : 1 - v * (1 - u) * (1 - u) / (2 * WALK_A); }
  function tweenPath(a, pts, dur, hop, ease) {
    const walk = !ease && a.sp && a.anim === 'move' && dur > 0;
    a.tw = { pts, t0: clock, dur, hop: hop || 0, ease: ease || (walk ? 'walk' : 'io') };
    if (walk) { const L = pathLen(pts); if (L > 1) { a.walkD = a.walkD || 0; a.stride = (L / dur) / (1 - WALK_A) / Math.max(1, MJ.animFps(a.sp, 'move') * speed()); } }
  }
  function along(pts, e) {
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
    let d = e * L;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, d / seg[i]) : 1; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
      d -= seg[i];
    }
    return pts[pts.length - 1];
  }
  function pathLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
  /* 길 끝을 stop 만큼 줄임 (상대 앞에서 멈추기) */
  function trimEnd(pts, stop) {
    if (!stop) return pts;
    const a = pts[pts.length - 2], b = pts[pts.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.max(0, (l - stop) / l);
    return pts.slice(0, -1).concat([[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]]);
  }
  /* ---------- v4.52 잡힌 기물 산산조각 · 기물 무게감 · 장기알 광택 ---------- */
  let shards = [], sheen = null, sheenNext = 0;
  const bounce = new Map();
  function shatter(a) {   // 쓰러진 모습을 조각내 흩뿌림 → true 면 원래 그림은 바로 사라짐
    if (!a || !a.piece || MJ.Store.get().settings.vfx === false || document.hidden) return false;
    try {
      const R0 = radius(a.piece), SZ = Math.ceil(R0 * 4.6), pd = Math.min(2, dpr), up = R0 * 0.4;
      const c = document.createElement('canvas'); c.width = c.height = Math.ceil(SZ * pd);
      const cg = c.getContext('2d', { willReadFrequently: true }), keep = g; g = cg; g.setTransform(pd, 0, 0, pd, 0, 0);   // v4.68 바로 픽셀을 읽을 그림이라 그래픽 장치를 거치지 않음 (잡는 순간 멈칫하던 것)
      try { drawPiece(a.piece, SZ / 2, SZ / 2 + up, { anim: frameOf(a), flip: a.flip, aura: false, noBadge: true, raw: true }); } finally { g = keep; }
      { const sk = skinFor(a.piece); if (canvas.id === 'gameCanvas' && MJ.GFX5 && MJ.GFX5.dissolve(self, c, a.x, a.y - up, SZ, sk && sk.id, a.piece.t)) { self.fx('dust', { x: a.x, y: a.y + R0 * 0.8, n: 6 }); return true; } }   // v4.58 스킨에 맞게 재·꽃잎·빛으로 흩어짐
      let data = null; try { data = cg.getImageData(0, 0, c.width, c.height).data; } catch (e) {}
      const N = MJ.LITE ? 4 : 5, cs = SZ / N, ox0 = a.x - SZ / 2, oy0 = a.y - SZ / 2 - up, out = [];
      const solid = (px, py) => { if (!data) return true; const X = Math.min(c.width - 1, Math.max(0, Math.round(px * pd))), Y = Math.min(c.height - 1, Math.max(0, Math.round(py * pd))); return data[(Y * c.width + X) * 4 + 3] > 40; };
      for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) for (let h = 0; h < 2; h++) {
        const x0 = gx * cs, y0 = gy * cs, flipD = (gx + gy) % 2, tri = flipD ? (h ? [[x0, y0], [x0 + cs, y0], [x0 + cs, y0 + cs]] : [[x0, y0], [x0, y0 + cs], [x0 + cs, y0 + cs]]) : (h ? [[x0, y0], [x0 + cs, y0], [x0, y0 + cs]] : [[x0 + cs, y0], [x0 + cs, y0 + cs], [x0, y0 + cs]]);
        const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        if (!solid(mx, my) && !solid((tri[0][0] + mx) / 2, (tri[0][1] + my) / 2)) continue;
        const sc = document.createElement('canvas'), W2 = Math.ceil(cs * pd); sc.width = sc.height = W2; const sg = sc.getContext('2d');
        sg.beginPath(); tri.forEach((q, j) => { const X = (q[0] - x0) * pd, Y = (q[1] - y0) * pd; j ? sg.lineTo(X, Y) : sg.moveTo(X, Y); }); sg.closePath(); sg.clip();
        sg.drawImage(c, -x0 * pd, -y0 * pd);
        const wx = ox0 + x0 + cs / 2, wy = oy0 + y0 + cs / 2, ang = Math.atan2(wy - a.y, wx - a.x) + (Math.random() - 0.5) * 0.8, v = cell * (1.6 + Math.random() * 2.4);
        out.push({ img: sc, s: cs, x: wx, y: wy, vx: Math.cos(ang) * v + (a.kb ? a.kb.dx * cell * 1.5 : 0), vy: Math.sin(ang) * v * 0.7 - cell * (1.5 + Math.random() * 1.6), vr: (Math.random() - 0.5) * 12, rot: 0, t: 0, life: 0.85 + Math.random() * 0.35, fy: a.y + R0 * (0.6 + Math.random() * 0.5), b: 0 });
      }
      if (!out.length) return false;
      shards.push(...out);
      if (shards.length > 140) shards.splice(0, shards.length - 140);
      self.fx('dust', { x: a.x, y: a.y + R0 * 0.8, n: 9 });
      const gl = (MJ.CONFIG.sides[a.piece.s] || {}).aura || '#fff'; self.fx('ring', { x: a.x, y: a.y, color: gl });
      return true;
    } catch (e) { return false; }
  }
  function drawShards(dt) {
    if (!shards.length) return;
    const gv = cell * 9;
    shards = shards.filter(s => {
      s.t += dt; if (s.t >= s.life) return false;
      s.vy += gv * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
      if (s.y > s.fy && s.vy > 0 && s.b < 2) { s.y = s.fy; s.vy *= -0.32; s.vx *= 0.6; s.vr *= 0.5; s.b++; }   // 바닥에 톡 튀고 멈춤
      const u = s.t / s.life, z = s.s * (1 - u * 0.35);
      g.save(); g.globalAlpha = u < 0.65 ? 1 : (1 - u) / 0.35; g.translate(s.x, s.y); g.rotate(s.rot); g.drawImage(s.img, -z / 2, -z / 2, z, z); g.restore();
      return true;
    });
  }
  function quake(x, y, strength) {   // 큰 기물이 내려앉으면 둘레 기물이 살짝 들썩
    if (MJ.Store.get().settings.vfx === false) return;
    const S = self.state, t = performance.now();
    for (let i = 0; i < 90; i++) {
      const p = S.board[i]; if (!p || hiddenIdx.has(i)) continue;
      const [px, py] = toXY(i), d = Math.hypot(px - x, py - y) / cell;
      if (d < 0.5 || d > 1.75) continue;
      bounce.set(i, { t0: t + d * 45, h: cell * 0.14 * strength * (1.75 - d) / 1.25 });
    }
    self.fx('ring', { x, y: y + cell * 0.3, color: '#ffffff' });
  }
  function bounceOff(i, now) {
    const b = bounce.get(i); if (!b) return null;
    const u = (now - b.t0) / 320; if (u >= 1) { bounce.delete(i); return null; } if (u < 0) return { h: 0, sx: 1, sy: 1 };
    const h = Math.sin(u * Math.PI) * b.h, land = u > 0.8 ? Math.sin((u - 0.8) / 0.2 * Math.PI) : 0;
    return { h, sx: 1 + land * 0.08, sy: 1 - land * 0.1 };
  }
  function drawSheen(S, now, inLayer) {   // 장기알 위로 광택이 가끔 스르륵 지나감 (기물 그림 위에 빛만 살짝)
    if (MJ.Store.get().settings.vfx === false || !inLayer || !inLayer.size) { sheen = null; return; }
    if (!sheen && now > sheenNext) {
      const list = [...inLayer].filter(i => S.board[i] && i !== S.selected); if (!list.length) return;
      sheen = { i: list[Math.floor(Math.random() * list.length)], t0: now }; sheenNext = now + 1600 + Math.random() * 1800;
    }
    if (!sheen) return;
    const u = (now - sheen.t0) / 650, p = S.board[sheen.i];
    if (u >= 1 || !p || !inLayer.has(sheen.i)) { sheen = null; return; }
    const [x, y] = toXY(sheen.i), r = radius(p) * 0.98, bx = x - r * 1.6 + u * r * 3.2;
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.globalCompositeOperation = 'lighter';
    const lg = g.createLinearGradient(bx - r * 0.45, y - r, bx + r * 0.45, y + r); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,.42)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalAlpha = Math.sin(u * Math.PI); g.fillStyle = lg; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  /* 연출 도구: 웅크림·착지 눌림, 밀려남+번쩍, 타격 정지 */
  function squash(a, type, dur) { a.sq = { type, t0: clock, dur }; }
  function knock(a, dx, dy) { const l = Math.hypot(dx, dy) || 1; a.kb = { dx: dx / l, dy: dy / l, t0: clock, dur: 0.32 }; a.flashT = clock; }
  let freezeUntil = 0;
  function hitstop(ms) { if (MJ.Store.get().settings.camera === false) return; freezeUntil = performance.now() + ms; }
  const SMOOTH = { transform: 1, revert: 1, awake: 1, bidle: 1, didle: 1 };
  function frameOf(a) {
    if (!a.sp || !a.anim) return null;
    const A = a.sp.anims[a.anim];
    const raw = a.anim === 'move' && a.stride ? a.walkD / a.stride : (clock - a.t0) * MJ.animFps(a.sp, a.anim) * speed();   // v4.51 걸음 칸 = 간 거리
    let f = Math.floor(raw);
    f = a.loop ? f % A.n : Math.min(A.n - 1, f);
    {   // v4.54 모든 동작: 칸과 칸 사이에 중간 그림(MJ.Tween). 아직 없으면 작은 움직임(SMOOTH)만 다음 칸을 살짝 겹침 (v4.52)
      const nx = a.loop ? (f + 1) % A.n : Math.min(A.n - 1, f + 1);
      if (nx !== f) return [a.anim, f, raw - Math.floor(raw), nx, !!SMOOTH[a.anim] && MJ.Store.get().settings.vfx !== false];
    }
    return [a.anim, f];
  }
  /* ---------- 대기 댄스: 시트에 dance 줄이 있는 기물은 쉬는 동안 5~10초마다 변신해 춤을 춤 ---------- */
  const dancers = new Map(), nextDance = new Map(); let lastDanceSfx = -99, lastDanceStart = -99;
  function danceTick(S, nowMs) {
    const t = nowMs / 1000;
    if (scripts.length || actors.length || S.over || MJ.Store.get().settings.idleDance === false) { dancers.clear(); return; }
    for (const [i, d] of dancers) {
      const p = S.board[i];
      if (!p || p.id !== d.id || t >= d.end || i === S.selected) { dancers.delete(i); if (p && p.id === d.id) nextDance.set(p.id, t + (d.spk ? 12 + Math.random() * 10 : 20 + Math.random() * 20)); }
    }
    for (let i = 0; i < 90; i++) {
      const p = S.board[i];
      if (!p || dancers.has(i) || hiddenIdx.has(i)) continue;
      const sp = spriteOf(p);
      const spk = specialK(p);
      if (!sp || (!sp.anims.dance && !spk)) continue;
      const nt = nextDance.get(p.id);
      if (nt == null) { nextDance.set(p.id, t + (spk ? 5 + Math.random() * 10 : 6 + Math.random() * 30)); continue; } // 처음엔 넓게 흩어서 시작
      if (t < nt || i === S.selected || dancers.size >= (MJ.LITE ? 1 : 3)) continue;
      if (t - lastDanceStart < 3.5) { nextDance.set(p.id, t + 2 + Math.random() * 4); continue; }   // 춤 시작 사이 간격
      lastDanceStart = t;
      const v = speed(), A = sp.anims, D = n => MJ.animDur(sp, n) / v;
      const seq = spk && (!A.dance || Math.random() < 0.8) ? MJ.Special.routine(sp, v)
        : (mid => [{ an: 'transform', dur: D('transform') }, { an: mid, dur: 2 * D(mid), loop: true }, { an: 'revert', dur: D('revert') }])(A.crisis && MJ.Dual && canvas.id === 'gameCanvas' && MJ.Dual.worried(p.s) ? 'crisis' : A.taunt && Math.random() < 0.4 ? 'taunt' : 'dance');   // v4.48.1 도발 동작이 있으면 가끔 도발
      dancers.set(i, { id: p.id, sp, t0: t, seq, spk, end: t + seq.reduce((a, b) => a + b.dur, 0) });
      if (t - lastDanceSfx > 6 && canvas.id === 'gameCanvas' && onScreen()) {
        lastDanceSfx = t;
        const sid = p.t === 'K' ? ((kingFor(p.s) || {}).id || '').replace(/-king$/, '') : skinFor(p).id;
        MJ.Audio.sfx('dance', p.s, null, sid, null, { vol: 0.55, delay: D('transform') });
      }
    }
  }
  this.danceCount = () => dancers.size;
  // 반환: { anim:[이름, 프레임], mo: 몸짓, u: 이 구간 진행(0~1), k: 구간 시작 여부 }
  function danceFrame(d, nowMs) {
    let el = nowMs / 1000 - d.t0;
    for (let j = 0; j < d.seq.length; j++) {
      const q = d.seq[j];
      if (el < q.dur) {
        const n = d.sp.anims[q.an].n;
        let f, fr = 0;
        if (q.hold != null) f = q.hold;
        else { const rw = el * MJ.animFps(d.sp, q.an) * speed(); fr = rw - Math.floor(rw); f = Math.floor(rw) + (q.from || 0); f = q.loop ? f % n : Math.min(n - 1, f); }
        if (q.fx && d.fxDone !== j) { d.fxDone = j; d.fxNow = q.fx; } else d.fxNow = null;
        const f1 = Math.max(0, Math.min(n - 1, f)); return { anim: q.hold != null ? [q.an, f1] : [q.an, f1, fr, q.loop ? (f1 + 1) % n : Math.min(n - 1, f1 + 1)], mo: q.mo, u: el / q.dur, el };
      }
      el -= q.dur;
    }
    return null;
  }
  const specialK = p => p && p.t === 'K' && MJ.Special && MJ.Special.of(kingFor(p.s));
  /* 몸짓: 제자리 춤·포즈에 붙는 뛰기·회전·흔들기 (프레임 그림은 그대로, 위치·크기만 바뀜) */
  function motion(mo, u, el, r) {
    const o = { ox: 0, oy: 0, sx: 1, sy: 1, rot: 0, flipX: false, scale: 1 };
    if (!mo) return o;
    if (mo.includes('hop')) o.oy -= Math.abs(Math.sin(u * Math.PI * 2)) * r * 0.32;
    if (mo.includes('high')) o.oy -= Math.sin(u * Math.PI) * r * 0.7;
    if (mo.includes('bounce')) { const b = Math.abs(Math.sin(u * Math.PI * 3)); o.oy -= b * r * 0.28; if (b < 0.25) { o.sx = 1.08; o.sy = 0.9; } }
    if (mo.includes('spin')) { const c = Math.cos(u * Math.PI * 4); o.sx = (c < 0 ? -1 : 1) * Math.max(0.12, Math.abs(c)); }
    if (mo.includes('flip')) { o.rot = u * Math.PI * 2; o.oy -= Math.sin(u * Math.PI) * r * 1.0; }
    if (mo.includes('shake')) { o.ox = Math.sin(el * 70) * r * 0.06 * u; o.scale = 1 + 0.14 * u; }
    if (mo.includes('look')) o.flipX = Math.floor(u * 4) % 2 === 1;
    if (mo.includes('swing')) o.flipX = true;
    if (mo.includes('breath')) { o.sy = 1 + Math.sin(u * Math.PI * 2) * 0.05; o.sx = 1 - Math.sin(u * Math.PI * 2) * 0.03; }
    return o;
  }
  const speed = () => (MJ.Store.get().settings.animSpeed || 1) * 0.82; // 기물 속도 약간 느리게
  function defaultFlip(piece) { return piece.s !== self.state.view; } // 위쪽 진영은 왼쪽을 봄

  /* 스크립트(제너레이터) 실행기: yield 초 */
  function run(gen) {
    scripts.push({ it: gen, wait: 0 });
    if (document.hidden || !onScreen()) flush(); // 화면이 안 보이면 연출 생략
  }
  /* 진행 중인 연출을 즉시 끝냄 (백그라운드 전환 등) */
  function flush() {
    let guard = 0;
    while (scripts.length && guard++ < 1000) {
      const s = scripts[0];
      const r = s.it.next();
      if (r.done) scripts.shift();
    }
    actors.length = 0; hiddenIdx.clear();
    cine = null; lb = 0; sl = 0; flashA = 0; cutin = null; reset3();
  }
  this.flush = flush;
  /* v4.81 새 판: 남은 연출을 뒷일 없이 버림 */
  this.drop = () => { if (!scripts.length && !actors.length) return; scripts.length = actors.length = 0; hiddenIdx.clear(); cine = null; lb = sl = flashA = 0; cutin = null; reset3(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  /* ---------- v4.11 시네마틱 전투 연출 도구 ----------
   * cine: 공격자·목표 쪽으로 천천히 확대(줌) · lb: 위아래 검은 띠 · sl: 집중선 · flashA: 흰 번쩍임 · cutin: 필살기 컷인 */
  let cine = null, lb = 0, sl = 0, flashA = 0, cutin = null;
  const camOK = () => MJ.Store.get().settings.camera !== false;
  const auraOf = s => (MJ.CONFIG.sides[s] || {}).aura || '#ffffff';
  function cineOn(x, y, z, o) {
    if (!camOK()) return; o = o || {};
    // v4.22: 확대해도 공격자·목표(머리 위 여유 포함)가 화면 밖·검은 띠 밑으로 나가지 않게 확대 중심을 옮기고, 모자라면 덜 확대
    const pts = o.pts || [[x, y]], lbH = H * 0.045 * (o.lb || 0);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const bx0 = Math.min(...xs) - cell * 0.8, bx1 = Math.max(...xs) + cell * 0.8;
    const by0 = Math.min(...ys) - cell * 1.35, by1 = Math.max(...ys) + cell * 0.75;
    const mt = lbH + cell * 0.15, mb = lbH + cell * 0.15, mx = cell * 0.1;
    const fit = (a0, a1, lo, hi) => (hi - lo) / Math.max(1, a1 - a0);
    z = Math.max(1, Math.min(z, fit(bx0, bx1, mx, W - mx), fit(by0, by1, mt, H - mb)));
    const solve = (c, a0, a1, lo, hi) => {   // 화면 = p·z − c·(z−1) 이 [lo, hi] 안에 들게 하는 확대 중심 c
      if (z <= 1.0001) return c;
      const cmin = (a1 * z - hi) / (z - 1), cmax = (a0 * z - lo) / (z - 1);
      return cmin > cmax ? (cmin + cmax) / 2 : Math.max(cmin, Math.min(cmax, c));
    };
    x = solve(x, bx0, bx1, mx, W - mx); y = solve(y, by0, by1, mt, H - mb);
    // v4.25 공격 카메라 변형: 확대(기본)·더치 앵글·휙 팬·풀백→푸시·오빗·슬로 푸시 중 무작위 (같은 수가 연달아 안 나오게)
    const fresh = !cine || cine.done;
    if (fresh) {
      const ST = ['zoom', 'dutch', 'whip', 'pull', 'orbit', 'push', 'dutch', 'whip'];
      let st0; do { st0 = ST[Math.floor(Math.random() * ST.length)]; } while (st0 === lastCam && Math.random() < 0.8);
      lastCam = st0; camStyle = st0;
    }
    if (!cine) cine = { x, y, z: 1, rz: 0 };
    if (fresh && camStyle === 'whip' && pts.length > 1) { cine.x = pts[0][0]; cine.y = pts[0][1]; }
    Object.assign(cine, { tx: x, ty: y, tz: z, lb: o.lb || 0, sl: o.sl || 0, done: false, fast: camStyle === 'whip',
      trz: camStyle === 'dutch' ? (Math.random() < 0.5 ? -1 : 1) * (0.05 + Math.random() * 0.04) : 0, orbit: camStyle === 'orbit', slowK: camStyle === 'push' ? 2.4 : 0 });
    if (fresh && camStyle === 'pull') { const zz = z; cine.tz = 0.94; setTimeout(() => { if (cine && !cine.done) cine.tz = zz; }, 260); }
    if (fresh && camStyle === 'push') cine.tz = Math.min(z + 0.05, z * 1.05);
  }
  let camStyle = 'zoom', lastCam = '';
  /* v4.25 임팩트 프레임: 큰 타격 순간 화면 색을 아주 짧게 비틀기 (만화 같은 번쩍) */
  let ifT = 0;
  function impactFrame(strong) {
    if (canvas.id === 'gameCanvas') return;   // v4.67 화면 전체 색 필터는 폰에서 무거워 대국에서는 안 씀
    if (MJ.Store.get().settings.camera === false) return;
    const now = performance.now(); if (now - ifT < 400) return; ifT = now;
    const V = ['contrast(1.25) saturate(1.45)', 'contrast(1.35) saturate(1.3) brightness(.86)', 'grayscale(.75) contrast(1.4) brightness(.92)', 'sepia(.35) saturate(1.8) contrast(1.2)'];   // v4.58 하얗게 날아가지 않게
    canvas.style.filter = strong ? V[Math.floor(Math.random() * V.length)] : V[0];
    setTimeout(() => { canvas.style.filter = ''; }, strong ? 75 : 60);
  }
  this.impactFrame = impactFrame;
  this.cellXY = i => toXY(i);
  this.radiusOf = p => radius(p); this.hiddenIdx = hiddenIdx; this.canvas = canvas;
  let ghostT = 0, ghostK = 1;   // v4.27 큰 타격 이중상
  this.ghost = (ms, k) => { if (canvas.id !== 'gameCanvas' && MJ.Store.get().settings.camera !== false && MJ.Store.get().settings.gfx !== 'normal') { ghostT = performance.now() + (ms || 180); ghostK = k || 1; } };
  function cineOff() { if (cine) Object.assign(cine, { tz: 1, lb: 0, sl: 0, done: true }); if (V3) Object.assign(V3, { trx: 0, trz: 0, follow: null, done: true, k: 9 }); wind = null; }
  /* ---------- v4.72 공격 카메라 ----------
   * 판 전체를 눕히고(rx) 돌리는(rz) 것은 층(DOM 캔버스)의 CSS transform 만 바꿈 → 다시 그리는 것이 없음. 움직이는 캐릭터만 거꾸로 돌려 세워 그림(stand)
   * 시점: low 낮은 시점 · top 하늘에서 · side 옆에서 · chase 바짝 추격 · (flat 예전 평면 시점들). bullet = 맞는 순간 시간이 멈춘 채 한 바퀴
   * SH = 이번 공격의 계획 { kind, bullet, ... } — 기물마다 어울리는 시점이 더 자주 나옴(LIKE) */
  let V3 = null, SH = null, wind = null, lastKind = '', v3s = '', v3on = false;
  const cam3OK = () => LAY && camOK() && MJ.Store.get().settings.cam3d !== false && !intro;
  const LIKE = { R: ['chase', 'chase', 'side', 'low'], C: ['top', 'top', 'chase', 'low'], H: ['low', 'low', 'chase', 'side'], E: ['side', 'low', 'low', 'top'], A: ['side', 'chase', 'low'], P: ['low', 'chase', 'side'], K: ['low', 'top', 'side'] };
  function plan(piece, tier, m, V) {   // 이번 공격을 어떻게 찍을지
    SH = null; if (!V || !cam3OK()) return;
    const gs = MJ.Game && MJ.Game.state && MJ.Game.state(), val = t => ((MJ.CONFIG.pieceValues || {})[t] || 0), up = val(m.cap.t) - val(piece.t) >= 5 && m.cap.t !== 'P'; let n = 1;
    if (gs) for (let i = gs.history.length - 1; i >= 0; i--) { const h = gs.history[i]; if (h.side !== piece.s || h.skill) continue; if (i === gs.history.length - 1 && h.m && h.m.to === m.to && h.m.from === m.from) continue; if (h.m && h.m.cap) n++; else break; }
    if (!self._shot && tier === 1 && !up && n < 2 && Math.random() < 0.35) return;   // 졸 잡기는 가끔 예전처럼 담백하게
    const Q = (LIKE[piece.t] || ['low', 'side']).filter(k => k !== lastKind), flat = !self._shot && tier >= 2 && Math.random() < 0.12; if (flat) return;
    const kind = Q[(Math.random() * Q.length) | 0]; lastKind = kind;
    SH = { kind, up, n, tier, t: piece.t, bullet: up || n >= 3 || (tier === 3 && Math.random() < 0.6) || (tier === 2 && Math.random() < 0.22), panels: tier >= 2 && (up || tier === 3 || n >= 2 || Math.random() < 0.4), dir: Math.random() < 0.5 ? 1 : -1, skin: (skinFor(piece) || {}).id };
    if (self._shot) Object.assign(SH, self._shot);   // 시험용
  }
  function aim(px, py, z, ay) {   // 판의 (px, py) 가 화면 가운데(조금 아래)에 오게 하는 확대 중심
    z = Math.max(1.06, z); const c = (p, S, q) => (p * z - S * q) / (z - 1), lim = V3 && V3.spin ? 0.3 : 0.1;
    Object.assign(cine, { tz: z, tx: Math.max(-W * lim, Math.min(W * (1 + lim), c(px, W, 0.5))), ty: Math.max(-H * lim, Math.min(H * (1 + lim), c(py, H, ay || 0.56))) });
  }
  function shot(stage, A, tx, ty) {
    if (!SH || !cam3OK()) return; const k = SH.kind, big = SH.tier >= 2;
    if (!cine) cine = { x: W / 2, y: H / 2, z: 1, rz: 0, tx: W / 2, ty: H / 2, lb: 0, sl: 0 };
    if (!V3) V3 = { rx: 0, rz: 0, trx: 0, trz: 0, k: 5 }; Object.assign(cine, { done: false, trz: 0, orbit: false, slowK: 0, fast: stage !== 'open' }); V3.done = false; V3.k = stage === 'open' ? 4 : 7;
    const dx = tx - A.x, dy = ty - A.y, s = SH.dir, z0 = big ? 1 : 0.86, mid = [(A.x + tx) / 2, (A.y + ty) / 2], D = Math.hypot(dx, dy);
    // 옆에서: 공격자→상대가 화면에서 되도록 가로로 놓이게 돌림 (너무 많이는 안 돌림)
    let ang = Math.atan2(dy, dx); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI; const turn = Math.max(-0.75, Math.min(0.75, -ang * 0.62));
    const fitZ = Math.min(1.55, Math.max(1.12, Math.min(W, H) / (D + cell * 3.2)));
    V3.follow = null;
    if (k === 'low') { V3.trx = 0.8; V3.trz = 0.1 * s; if (stage === 'open') aim(A.x, A.y, 1.35 * z0); else if (stage === 'go') { aim(mid[0], mid[1], fitZ); V3.follow = A; V3.fz = 1.45 * z0; } else aim(mid[0], mid[1], 1.95 * z0, 0.6); }
    else if (k === 'top') { V3.trx = stage === 'hit' ? 0.5 : 0; V3.trz = stage === 'open' ? 0.2 * s : stage === 'go' ? -0.12 * s : 0; if (stage === 'open') { cine.tz = 1; cine.tx = W / 2; cine.ty = H / 2; } else if (stage === 'go') { aim(mid[0], mid[1], fitZ); } else { aim(tx, ty, 2 * z0); V3.k = 12; } }
    else if (k === 'side') { V3.trx = 0.9; V3.trz = turn; aim(mid[0], mid[1], stage === 'hit' ? 1.7 * z0 : fitZ, 0.6); }
    else { V3.trx = stage === 'open' ? 0.5 : 0.66; V3.trz = stage === 'open' ? 0 : turn * 0.45; if (stage === 'hit') aim((A.x + tx * 2) / 3, (A.y + ty * 2) / 3, 1.85 * z0); else { aim(A.x, A.y, 1.6 * z0); if (stage === 'go') { V3.follow = A; V3.fz = 1.7 * z0; } } }
    wind = stage === 'go' && D > cell * 1.6 ? { a: Math.atan2(dy, dx), t: performance.now() } : null;
  }
  const chase = P => { if (V3 && SH) { V3.follow = P; V3.fz = SH.kind === 'chase' ? 1.75 : Math.max(1.3, cine ? cine.tz : 1.3); V3.k = 8; wind = { a: P.rot || 0, t: performance.now() }; } };
  /* 막타 뒤: 멈춘 시간 회전 · 갈라짐 · 만화 글자 */
  function shotHit(x, y, piece, tier) {
    if (!SH || !cam3OK()) return; if (V3) V3.follow = null; wind = null;
    const F = MJ.CamFX, p = project(x, y), col = auraOf(piece.s); kick = { t0: performance.now(), a: Math.random() * 6.28, p: tier >= 3 ? 15 : tier === 2 ? 10 : 5 };
    if (F) { if (tier >= 2 && !(MJ.Ground && !MJ.Ground.rocky())) try { MJ.Audio.play('glass', { vol: tier === 3 ? 0.4 : 0.26, rate: 1 + Math.random() * 0.15 }); } catch (e) {} if (tier >= 2) { const G = MJ.Ground, q = G && G.pick((skinFor(piece) || {}).id, piece.t), im = q ? G.lens(q.k, q.c) : undefined; if (im !== null) F.crack(canvas.parentElement, p[0], p[1], cell * (tier === 3 ? 7.5 : 5), im); } if (SH.up) F.word(canvas.parentElement, '대이변!'); else if (SH.n >= 3) F.word(canvas.parentElement, SH.n + '연속 격파!'); }
    signature(x, y, piece, col, tier);
    if (SH.bullet && V3) { V3.spin = { t0: performance.now(), dur: SH.up ? 1050 : 850, from: V3.rz, dir: SH.dir }; V3.trx = 0.92; V3.k = 9; aim(x, y, 1.85); cine.fast = true; slowmo(0.05, SH.up ? 1.05 : 0.85); try { MJ.Audio.play('whoosh', { vol: 0.5, rate: 0.6 }); MJ.Audio.play('heart', { vol: 0.75 }); MJ.Audio.play('warp', { vol: 0.25, rate: 0.7 }); } catch (e) {} }
  }
  /* 기물마다 다른 마무리 (판 선·기물 아래 이펙트 층에 그림) */
  function signature(x, y, piece, col, tier) {
    const c = cell, f = (t, o) => self.fx(t, o), later = (ms, fn) => setTimeout(() => { if (scripts.length) fn(); }, ms); if (tier < 2 && piece.t !== 'P') return;
    if (piece.t === 'R') { const a = SH && SH.a || 0; for (let i = 1; i < 4; i++) later(i * 55, () => { f('sparks', { x: x + Math.cos(a) * c * 0.7 * i, y: y + Math.sin(a) * c * 0.7 * i, color: '#ffd36b', n: 9 }); f('dust', { x: x + Math.cos(a) * c * 0.7 * i, y: y + Math.sin(a) * c * 0.7 * i, n: 7 }); }); f('slash', { x, y, color: '#ffffff' }); }          // 차: 그대로 밀고 나가는 돌진
    else if (piece.t === 'C') [[-0.9, -0.5], [0.95, -0.2], [0.1, 0.95]].forEach(([u, v], i) => later(90 + i * 85, () => { const X = x + u * c, Y = y + v * c; if (MJ.GFX4) MJ.GFX4.impact(self, X, Y, col, 1, c * 0.8, (skinFor(piece) || {}).id, false, 'C'); f('ring', { x: X, y: Y, color: '#ffb04a', life: 0.35 }); shake = Math.max(shake, 7); try { MJ.Audio.play('slam', { vol: 0.35, rate: 0.9 + i * 0.12 }); } catch (e) {} }));   // 포: 이어지는 포격
    else if (piece.t === 'H') [0, 1, 2, 3].forEach(i => later(i * 60, () => { f('shock', { x: x + (i % 2 ? 0.45 : -0.45) * c, y: y + (i > 1 ? 0.35 : -0.35) * c, color: '#ffe9b0', life: 0.3, max: 0.9 }); }));   // 마: 네 발굽 내려찍기
    else if (piece.t === 'E') { [0, 130, 260].forEach((ms, i) => later(ms, () => { f('shock', { x, y, color: i ? col : '#ffe2b0', life: 0.45, max: 2.2 + i * 0.7 }); shake = Math.max(shake, 12 - i * 2); })); quake(x, y, 1.3); }     // 상: 세 번 울리는 땅
    else if (piece.t === 'A') [0, 70, 140].forEach((ms, i) => later(ms, () => f('slash', { x: x + (i - 1) * c * 0.2, y: y + (i % 2 ? 0.15 : -0.15) * c, color: i === 1 ? '#ffffff' : col })));   // 사: 눈 깜짝할 새 세 번 베기
    else if (piece.t === 'P') f('burst', { x, y, n: 16, speed: 5, life: 0.5, colors: ['#ffe066', '#ffffff', col] });
    else { f('ring', { x, y, color: '#ffd36b', life: 0.7 }); f('burst', { x, y, n: 26, speed: 6, life: 0.8, colors: ['#ffd36b', '#fff3b0'] }); }   // 궁: 금빛 위엄
  }
  const PERS = () => Math.max(W, H) * 1.7;
  function project(x, y) {   // 판 좌표 → 화면 좌표 (확대·눕히기·돌리기 모두)
    if (cine) { const c = Math.cos(cine.rz || 0), s = Math.sin(cine.rz || 0), u = (x - cine.x) * cine.z, v = (y - cine.y) * cine.z; x = cine.x + u * c - v * s; y = cine.y + u * s + v * c; }
    if (!V3) return [x, y]; const u = x - W / 2, v = y - H / 2, c = Math.cos(V3.rz), s = Math.sin(V3.rz), a = u * c - v * s, b = u * s + v * c, k = PERS() / (PERS() - b * Math.sin(V3.rx)); return [W / 2 + a * k, H / 2 + b * Math.cos(V3.rx) * k];
  }
  let kick = null;
  function step3(rdt, now) {   // 매 장면 카메라 값만 계산
    if (V3) {
      const e = 1 - Math.exp(-rdt * V3.k), f = V3.follow; V3.rx += (V3.trx - V3.rx) * e;
      if (V3.spin) { const u = (now - V3.spin.t0) / V3.spin.dur; if (u >= 1) { V3.rz = V3.trz; V3.spin = null; if (!V3.done) V3.trx = 0.45; V3.k = 4; } else { const q = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; V3.rz = V3.spin.from + (V3.trz - V3.spin.from) * u + V3.spin.dir * Math.PI * 2 * q; } } else V3.rz += (V3.trz - V3.rz) * e;
      if (f && cine && !cine.done) aim(f.x, f.y - (f.hop || 0) * 0.5, V3.fz || 1.5);
      if (V3.done && !V3.spin && Math.abs(V3.rx) < 0.004 && Math.abs(V3.rz) < 0.003) V3 = null;
    }
    let s = ''; if (V3) s = `translate(${W / 2}px,${H / 2}px) perspective(${PERS().toFixed(0)}px) rotateX(${V3.rx.toFixed(4)}rad) rotateZ(${V3.rz.toFixed(4)}rad) translate(${-W / 2}px,${-H / 2}px) `;
    if (kick) { const u = (now - kick.t0) / 420; if (u >= 1) kick = null; else { const q = kick.p * Math.pow(1 - u, 2) * Math.cos(u * 26); s = `translate(${(Math.cos(kick.a) * q).toFixed(1)}px,${(Math.sin(kick.a) * q).toFixed(1)}px) ` + s; } }   // 무게 있는 흔들림: 한 방향으로 튕겼다가 잦아듦
    if (s !== v3s) { v3s = s; camS = null; [fxC, glowC, actC, canvas].forEach(c => { c.style.transformOrigin = '0 0'; c.style.transform = s; }); const w = canvas.parentElement; if (v3on !== !!V3) { v3on = !!V3; w.classList.toggle('cam3', v3on); } }
    if (MJ.CamFX) MJ.CamFX.bars(canvas.parentElement, lb, V3 ? flashA : 0);
  }
  function reset3() { V3 = SH = wind = kick = null; if (!LAY || !lineC) return; if (v3s || v3on) { v3s = ''; v3on = false; camS = null; [fxC, glowC, actC, canvas].forEach(c => { c.style.transform = ''; }); canvas.parentElement.classList.remove('cam3'); } if (MJ.CamFX) MJ.CamFX.bars(canvas.parentElement, 0); }
  function flash(a) { flashA = Math.max(flashA, (camOK() ? 1 : 0.4) * Math.min(0.24, a * 0.42)); }   // v4.58 화면 번쩍임을 절반 아래로
  function slowmo(k, dur) { if (camOK()) slow = { t0: performance.now(), dur, k }; }
  this.slowmo = (k, dur) => slowmo(k, dur);
  function cutIn(piece, sp) {
    if (!camOK() || !sp) return 0;
    cutin = { t0: performance.now(), dur: 950, piece, anim: ['transform', sp.anims.transform.n - 1] };
    try { MJ.Audio.play('skill', { vol: 0.8 }); } catch (e) {}
    return 0.85;
  }
  /* 연타 중간 타격: 상대도 매번 피격 프레임 + 밀림 + 연타 글자 */
  function comboHit(V, i, ux, uy, pal) {
    const x = V.x, y = V.y;
    if (V.sp) play(V, 'hit');
    knock(V, ux, uy);
    self.fx('slash', { x, y, color: pal[0] });
    self.fx('sparks', { x, y, color: pal[1], n: 14 });
    if (SH && cam3OK() && MJ.CamFX) { if (i > 1) MJ.CamFX.tag(canvas.parentElement, i + '연타!'); }
    else self.fx('text', { x: x + cell * 0.3, y: y - cell * 0.55, text: i + '연타!', color: '#ffe066', size: cell * (0.36 + i * 0.06), life: 0.65 });
    hitstop(45); shake = Math.max(shake, 4 + i * 1.5); flash(0.1);
    try { MJ.Audio.play('slam', { vol: 0.28, rate: 1.25 + i * 0.12 }); } catch (e) {}
  }
  /* v4.20 원거리 명중: 시트의 폭발(boom) 줄을 맞은 자리에서 한 번 재생 */
  function boomAt(piece, sp, x, y, big, alt) {
    if (!sp || !sp.anims || !sp.anims.boom) {
      const sk = skinFor(piece); if (!big && sk && sk.upg && MJ.VFX && MJ.VFX.skinHit) MJ.VFX.skinHit(x, y, sk.upg.fx, (sk.projGlow && (sk.projGlow[piece.t] || sk.projGlow.all)) || auraOf(piece.s), 1, cell, self);
      return;
    }
    const B = actor(piece, 0); B.x = x; B.y = y; B.sp = sp; B.proj = true; B.rot = 0; B.pscale = big ? 1.45 : 1.05;
    const d = play(B, alt && sp.anims[alt] ? alt : big && sp.anims.boom2 ? 'boom2' : 'boom'); B.until = clock + d + 0.05;   // v4.48.1 alt: 근접 타격2(boom3)
    const sk = skinFor(piece), c = (sk && sk.projGlow && (sk.projGlow[piece.t] || sk.projGlow.all)) || auraOf(piece.s);
    self.fx('ring', { x, y, color: c, life: big ? 0.55 : 0.35 });
  }
  /* v4.74 글자가 기물에 가려 잘리지 않게, 맞은 자리 둘레에서 가장 빈 곳을 고름 */
  function freeSpot(x, y) {
    const B = self.state.board, C = B.map((p, i) => (p && !hiddenIdx.has(i) ? self.toXY(i) : null)).filter(Boolean).concat(actors.filter(a => a.piece && !a.proj).map(a => [a.x, a.y - cell * 0.35]));
    let best = null, bs = 1e9; [[0, -1.25], [0, -1.6], [0, 1.15], [1.5, -0.7], [-1.5, -0.7], [1.55, 0.35], [-1.55, 0.35], [1.4, 1], [-1.4, 1], [0, -2.1], [0, 1.7], [1.9, -1.3], [-1.9, -1.3]].forEach(([u, v], n) => {
      const X = x + u * cell, Y = y + v * cell; if (X < cell * 1.1 || X > W - cell * 1.1 || Y < cell * 0.6 || Y > H - cell * 0.6) return; let s = n * 0.05;
      C.forEach(([a, b]) => { const ox = 1.4 - Math.abs(a - X) / cell, oy = 0.72 - Math.abs(b - Y) / cell; if (ox > 0 && oy > 0) s += Math.min(1, ox) * oy * 2; }); if (s < bs) { bs = s; best = { x: X, y: Y }; } });
    return best || { x, y: y - cell };
  }
  /* 막타: 단계가 높을수록 슬로모션·흔들림·번쩍임이 큼 */
  function finisher(V, ux, uy, tier, pal, piece, cb) {
    const x = V.x, y = V.y;
    self.camHit(x, y, tier >= 2);
    fxImpact(x, y, piece.s, piece);
    { const sk = skinFor(piece); if (sk && sk.upg && MJ.VFX && MJ.VFX.skinHit) MJ.VFX.skinHit(x, y, sk.upg.fx, (sk.projGlow && (sk.projGlow[piece.t] || sk.projGlow.all)) || auraOf(piece.s), tier, cell, self); }
    if (tier >= 2) {
      slowmo(0.22, tier === 3 ? 0.9 : 0.6); flash(tier === 3 ? 0.55 : 0.32);
      self.fx('burst', { x, y, n: 30, speed: 7, life: 0.6, colors: [pal[0], pal[1], '#ffffff'] });
      self.fx('ring', { x, y, color: pal[0], life: 0.5 });
      if (SH && cam3OK() && MJ.CamFX) { if (!SH.up && SH.n < 3) MJ.CamFX.tag(canvas.parentElement, tier === 3 ? '필살!' : '치명타!', tier === 3); }   // v4.74 확대 장면에서는 화면 모서리에 (기물·빛에 묻히지 않게)
      else self.fx('text', { ...freeSpot(x, y), text: tier === 3 ? '필살!' : '치명타!', color: tier === 3 ? '#ff6a4a' : '#ffd34d', size: cell * (tier === 3 ? 0.78 : 0.6), life: 1.1 });
    }
    if (LAY) MJ.Glow.light(x, y, cell * (tier === 3 ? 4.6 : tier === 2 ? 3.6 : 2.5), pal[0] || auraOf(piece.s), tier === 3 ? 1.15 : tier === 2 ? 1 : 0.8, tier === 3 ? 0.75 : 0.55);
    hitstop(tier === 3 ? 170 : tier === 2 ? 120 : 75);
    shake = Math.max(shake, tier === 3 ? 18 : tier === 2 ? 11 : 6);
    knock(V, ux, uy);
    cb.impact && cb.impact();
    shotHit(x, y, piece, tier);
  }
  function chargeUp(A, piece, sec, big) { if (!MJ.GFX5 || canvas.id !== 'gameCanvas') return; const sk = skinFor(piece); MJ.GFX5.charge(self, A, sec, (sk && sk.projGlow && (sk.projGlow[piece.t] || sk.projGlow.all)) || auraOf(piece.s), big); }
  function shoot(A, piece, sp, tx, ty, fly, hop, alt) {
    const P = actor(piece, 0); P.x = A.x; P.y = A.y - radius(piece) * 0.2; P.sp = sp; P.proj = true; P.anim = alt && sp.anims.proj2 ? 'proj2' : 'proj'; P.t0 = clock; P.loop = true;   // v4.48.1 alt: 특수 발사체(proj2)
    if (!sp.anims.proj) { P.orb = (skinFor(piece).projStyle || {})[piece.t] || true; P.proj = false; }
    P.rot = Math.atan2(ty - P.y, tx - P.x); P.scale = 1;
    const sk = skinFor(piece);
    if (sk && sk.projGlow) { P.glow = sk.projGlow[piece.t] || sk.projGlow.all || auraOf(piece.s); P.pscale = sk.projScale || 1;
      self.fx('ring', { x: P.x, y: P.y, color: P.glow, life: 0.35 }); }
    tween(P, tx, ty, fly, hop || 0);
    return P;
  }

  /* 수 연출 (v4.11 시네마틱)
   * 잡지 않는 수: 변신 → 이동 → 장기알 복귀 (전과 같음)
   * 잡는 수: 변신 → (필살 컷인) → 돌진(잔상) → 연타 → 띄우기·밀어내기 → 특수기 → 막타 슬로모션 → 쓰러짐 → 승리 포즈 → 장기알 복귀
   * 단계: 1 졸 잡기(짧게 약 1초) · 2 마·상·포·사 잡기(약 2초) · 3 차 잡기·잡으며 장군(컷인·필살기, 약 3~4초) */
  this.animateMove = function (m, piece, cb) {
    cb = typeof cb === 'function' ? { done: cb } : Object.assign({}, cb);
    ['arrive', 'impact'].forEach(k => { const f = cb[k]; cb[k] = () => { if (MJ.BoardFX) MJ.BoardFX.hit(self, m.to, k === 'impact' ? 'cap' : 'land', piece.s, cell); f && f(); }; });   // v4.44.1 장기판 효과는 실제 도착·타격 순간에
    if (canvas.id === 'gameCanvas') { const sk = skinFor(piece); MJ.Warm.by(sk && sk.id); }
    hiddenIdx.add(m.to);
    run((function* () {
      const A = actor(piece, m.from);
      const V = m.cap ? actor(m.cap, m.to) : null;
      const [fx, fy] = toXY(m.from), [tx, ty] = toXY(m.to);
      const dx = tx - fx, dy = ty - fy, dist = Math.hypot(dx, dy);
      A.flip = Math.abs(dx) > 1 ? dx < 0 : defaultFlip(piece);
      if (V) V.flip = !A.flip;
      const sp = A.sp, spd = speed();
      const tier = !V ? 0 : (m.cap.t === 'R' || cb.check) ? 3 : m.cap.t === 'P' ? 1 : 2;
      const vari = Math.floor(Math.random() * 3);   // 공격 변형 3가지: 연타 수·이펙트 색·띄우기 방식
      const pal = [[auraOf(piece.s), '#ffffff'], ['#ffd34d', '#fff3b0'], ['#7fe8ff', '#e8fbff']][vari];
      const closeup = sp && (sp.anims.ranged || sp.anims.ult) ? 1 : 0;   // v4.43 필살기를 이어 쓰는 시트는 연타를 한 번 줄여 동작을 제 속도로 보여 줌
      const hits = tier <= 1 ? 1 : tier === 2 ? 2 - closeup + (vari === 2 ? 1 : 0) : 3 - closeup + (vari === 1 ? 1 : 0);
      const mx = (fx + tx) / 2, my = (fy + ty) / 2;
      plan(piece, tier, m, V); if (SH) SH.a = Math.atan2(dy, dx);
      if (tier >= 2) cineOn(mx, my, tier === 3 ? 1.2 : 1.1, { sl: tier === 3 ? 0.7 : 0, lb: tier === 3 ? 1 : 0, pts: [[fx, fy], [tx, ty]] });
      shot('open', A, tx, ty);
      if (SH && SH.panels && MJ.CamFX) MJ.CamFX.panels(canvas.parentElement, [piece, spriteOf(piece), skinFor(piece), kingFor(piece.s)], [m.cap, V.sp, skinFor(m.cap), kingFor(m.cap.s)], sp ? MJ.animDur(sp, 'transform') / spd : 0.6);   // 변신하는 동안 만화 칸 (시간을 더 쓰지 않음)
      if (sp) yield play(A, 'transform');
      const upg = skinFor(piece) && skinFor(piece).upg;   // v4.26 초기 스킨 업그레이드: 원거리 그림이 없으면 공격 동작 + 빛 탄환
      const fbRanged = !!(V && sp && !sp.anims.ranged && upg && upg.ranged && upg.ranged.includes(piece.t) && sp.anims.attack && dist >= cell * 1.9);
      const canRanged = V && sp && (sp.anims.ranged || fbRanged) && dist >= cell * 1.9;
      let rest = 0;
      if (!canRanged && cb.depart) cb.depart();   // 달려 나갈 때 궤적 시작 (원거리는 쏘고 나서 걸어갈 때)
      if (canRanged) {
        A.flip = dx < -1 ? true : dx > 1 ? false : defaultFlip(piece);
        if (tier >= 2) cineOn(mx, my, tier === 3 ? 1.26 : 1.14, { sl: tier === 3 ? 0.8 : 0.25, lb: tier === 3 ? 1 : 0, pts: [[fx, fy], [tx, ty]] });
        shot('open', A, tx, ty);
        const tot = play(A, fbRanged ? 'attack' : 'ranged');
        if (tier >= 2) chargeUp(A, piece, tot * 0.7, tier === 3);   // v4.58 기 모으기
        yield tot * 0.7;
        for (let i = 0; i < hits; i++) {
          const lastHit = i === hits - 1;
          const fly = Math.max(0.16, dist / (cell * (lastHit ? 12 : 17))) / spd;
          const P = shoot(A, piece, sp, V.x, V.y, fly, lastHit ? 0 : cell * 0.25 * (i % 2 ? 1 : -1), lastHit && tier === 3);
          if (lastHit || i === 0) chase(P); if (SH && SH.kind === 'top' && lastHit) shot('hit', A, tx, ty);
          yield fly;
          remove(P);
          boomAt(piece, sp, V.x, V.y, lastHit);
          if (lastHit) finisher(V, dx, dy, tier, pal, piece, cb);
          else { comboHit(V, i + 1, dx, dy, pal); yield 0.08 / spd; }
        }
      } else {
        // 이동: 행마대로 (마·상은 꺾여 뛰고, 포는 사이 기물을 뛰어넘음) — 잡는 수면 상대 앞에서 멈춤
        const stop = V && sp ? Math.min(cell * 0.8, dist * 0.6) : 0;
        const pts = trimEnd(movePath(m, piece.t), stop);
        const L = pathLen(pts);
        const t = piece.t;
        const jumpy = t === 'H' || t === 'E' || t === 'C';
        let hopH = t === 'C' ? cell * 1.05 : (t === 'H' || t === 'E') ? cell * 0.55 : (sp ? 0 : cell * 0.22);   // v4.51 걷는 기물은 한 번 크게 뜨지 않고 걸음마다 들썩(bob)
        A.ghost = L >= cell * 2.4 || t === 'R' || !!V;   // 잡으러 갈 때는 항상 잔상 돌진
        const SPK = sp && specialK(piece) ? ['jump', 'dash', 'step'][Math.floor(Math.random() * 3)] : null;
        if (SPK === 'jump') { hopH = cell * 0.5; }
        if (SPK === 'dash') { A.ghost = true; }
        if (SPK === 'step') { hopH = cell * 0.16; }
        squash(A, 'crouch', 0.14 / spd); yield 0.11 / spd;
        let travel = Math.max(0.24, L / (cell * (sp ? (jumpy ? 4.6 : 5.8) : 9))) / spd;
        if (V && tier >= 2) travel *= 0.8;               // 돌진은 조금 더 빠르게
        if (SPK === 'jump') travel *= 1.6;
        if (SPK === 'dash') travel *= 0.8;
        if (sp) play(A, 'move', true); else A.scale = 1.08;
        A.bob = sp && !jumpy && !SPK ? cell * 0.035 : 0; A.autoFace = true; if (V) shot('go', A, tx, ty);
        tweenPath(A, pts, travel, hopH);
        if (SPK === 'jump') { A.twirl = { t0: clock, dur: travel }; self.fx('ring', { x: A.x, y: A.y, color: (MJ.Special.of(kingFor(piece.s)) || {}).main }); }
        yield travel;
        A.scale = 1; A.ghost = false; A.autoFace = false; A.bob = 0;
        squash(A, 'land', 0.22 / spd); if (canvas.id === 'gameCanvas' && MJ.Step) MJ.Step.land(self, piece, (A.x / W - 0.5) * 1.1, jumpy || SPK === 'jump' || t === 'R');   // v4.57 재질별 착지음
        if (!V && (t === 'R' || t === 'C' || SPK === 'jump')) quake(A.x, A.y, t === 'C' || SPK === 'jump' ? 1.15 : 0.85);   // v4.52 기물 무게감
        if (!(MJ.FxPack && MJ.FxPack.land(self, myFx('land'), A.x, A.y + radius(piece) * 0.6, piece.s, cell))) self.fx('dust', { x: A.x, y: A.y + radius(piece) * 0.9, n: jumpy ? 12 : 7 });
        if (jumpy && hopH > cell * 0.5) shake = Math.max(shake, 5);
        if (Math.abs(tx - A.x) > 1) A.flip = tx < A.x;
        if (V) {
          if (tier >= 2) cineOn((A.x + tx) / 2, (A.y + ty) / 2, tier === 3 ? 1.34 : 1.2, { sl: tier === 3 ? 0.8 : 0.2, lb: tier === 3 ? 1 : 0, pts: [[A.x, A.y], [tx, ty]] });
          shot('hit', A, tx, ty);
          const ux = tx - A.x, uy = ty - A.y, ul = Math.hypot(ux, uy) || 1;
          if (sp) {
            let total = play(A, 'attack');
            let hitAt = (sp.impact / sp.anims.attack.n) * total;
            // 근접 연타: 공격 동작을 타격 순간까지 되풀이하며 매번 상대가 맞음
            let wait = hitAt;
            const quick = () => { total = play(A, 'attack'); A.t0 -= hitAt * 0.5; wait = hitAt * 0.5; };  // 이어치기는 준비 동작을 줄여 빠르게
            for (let i = 0; i < hits - 1; i++) {
              yield wait;
              comboHit(V, i + 1, ux, uy, pal);
              if (sp.anims.boom3) boomAt(piece, sp, V.x, V.y, false, 'boom3');
              if (vari === 2 && i % 2 === 0) { squash(A, 'crouch', 0.12 / spd); tween(A, A.x, A.y, 0.16 / spd, cell * 0.25); } // 변형: 짧게 뛰어 이어치기
              yield 0.05 / spd;
              quick();
            }
            if (tier >= 2) {
              // 상대 띄우기·밀어내기
              yield wait;
              comboHit(V, hits, ux, uy, pal);
              if (sp.anims.boom3) boomAt(piece, sp, V.x, V.y, false, 'boom3');
              const push = cell * (vari === 1 ? 0.45 : 0.3);
              tween(V, V.x + ux / ul * push, V.y + uy / ul * push, 0.34 / spd, cell * (vari === 0 ? 0.6 : 0.35));
              if (V.sp) play(V, 'hit');
              yield 0.18 / spd;
              // 특수기 이어 붙이기: 원거리 동작이 있으면 가까이서 한 발, 없으면 한 번 더 크게 베기
              if (sp.anims.ranged) {
                A.flip = V.x < A.x;
                const rt = play(A, 'ranged');
                chargeUp(A, piece, rt * 0.6, tier === 3);
                yield rt * 0.65;
                const fly = 0.14 / spd, P = shoot(A, piece, sp, V.x + ux / ul * push * 0.4, V.y + uy / ul * push * 0.4, fly, 0);
                yield fly; remove(P);
                boomAt(piece, sp, V.x, V.y, true);
                finisher(V, ux, uy, tier, pal, piece, cb);
                rest = rt * 0.35;
              } else if (sp.anims.ult) {   // v4.43 필살기 줄이 있는 시트: 가까이서 필살기 → 큰 폭발
                const rt = play(A, 'ult');
                chargeUp(A, piece, rt * 0.55, tier === 3);
                yield rt * 0.62;
                boomAt(piece, sp, V.x, V.y, true);
                finisher(V, ux, uy, tier, pal, piece, cb);
                rest = rt * 0.38;
              } else {
                quick();
                chargeUp(A, piece, wait * 0.9, tier === 3);
                tween(A, A.x + ux / ul * cell * 0.15, A.y + uy / ul * cell * 0.15, wait, 0);
                yield wait;
                finisher(V, ux, uy, tier, pal, piece, cb);
                rest = total - hitAt;
              }
            } else {
              yield hitAt;
              finisher(V, ux, uy, tier, pal, piece, cb);
              rest = total - hitAt;
            }
          } else {
            finisher(V, ux, uy, Math.min(tier, 2), pal, piece, cb);
          }
        }
      }
      if (V) {
        if (V.sp) {
          const h = play(V, 'hit');
          yield Math.max(h * 0.6, rest);
          const d = play(V, 'death');
          if (sp && !canRanged && A.anim === 'attack') play(A, 'attack'), (A.t0 -= (sp.anims.attack.n - 0.5) / (MJ.animFps(sp, 'attack') * spd)); // 마지막 자세 유지
          yield d + 0.15 / spd;
        } else {
          yield Math.max(0.2 / spd, rest);
        }
        V.fade = { t0: clock, dur: shatter(V) ? 0.04 : 0.3 / spd };   // v4.52 산산조각
        cb.vanish && cb.vanish();
        yield 0.2 / spd;
        // v4.43 처음 잡은 기물의 각성: 포효·카드 회오리 동작을 한 번 끝까지 보여 줌
        const woke = !!(MJ.SkinFX && MJ.SkinFX.wake(self, piece, canRanged ? m.from : m.to));
        if (woke && sp && sp.anims.awake) {
          A.flip = defaultFlip(piece);
          yield play(A, 'awake') + 0.1 / spd;
        }
        // 승리 포즈 (중간 이상)
        else if (sp && tier >= 2 && sp.anims.dance) {
          A.flip = defaultFlip(piece);
          const one = play(A, 'dance', true);
          self.fx('sparks', { x: A.x, y: A.y - radius(piece) * 0.4, color: pal[0], n: tier === 3 ? 26 : 14 });
          yield Math.min(one, (tier === 3 ? 1.5 : 1.0) / spd);
        }
        cineOff();
        if (sp) { const back = (canRanged ? Math.max(0.22, dist / (cell * 7)) : 0.2) / spd; play(A, 'move', true); if (canRanged && cb.depart) cb.depart(); tween(A, tx, ty, back, 0); yield back; }
        else { tween(A, tx, ty, 0.12, 0); yield 0.12; }
        remove(V);
      } else {
        cb.arrive && cb.arrive();
      }
      cineOff();
      if (sp && specialK(piece)) {
        const n = sp.anims.transform.n;
        A.anim = 'transform'; A.loop = false; A.t0 = clock - (n - 0.5) / (MJ.animFps(sp, 'transform') * spd);
        A.flip = defaultFlip(piece);
        self.fx('sparks', { x: A.x, y: A.y - radius(piece) * 0.4, color: (MJ.Special.of(kingFor(piece.s)) || {}).main, n: V ? 24 : 12 });
        const pose = (V ? 0.55 : 0.38) / spd;
        tween(A, A.x, A.y, pose, cell * (V ? 0.3 : 0.18)); yield pose;
        squash(A, 'land', 0.16 / spd); yield 0.1 / spd;
      }
      if (sp && !V && cb.taunt && sp.anims.taunt) { A.flip = defaultFlip(piece); yield Math.min(1.4 / spd, play(A, 'taunt')); }   // v4.48.1 장군 부른 기물이 도발
      if (sp) yield play(A, 'revert');
      remove(A);
      hiddenIdx.delete(m.to);
      cb.done && cb.done();
    })());
  };
  /* v4.42 마지막 한 수: 이긴 기물(from)이 궁(ki)을 침 — 카메라 확대 · 슬로모션 · 궁 쓰러짐. cb.impact · cb.done */
  this.finalStrike = function (from, ki, cb) {
    const p = self.state.board[from], k = self.state.board[ki];
    if (!p || !k) { cb.done && cb.done(); return; }
    hiddenIdx.add(from); hiddenIdx.add(ki);
    run((function* () {
      const A = actor(p, from), V = actor(k, ki), sp = A.sp, spd = speed(), [ax, ay] = toXY(from), [kx, ky] = toXY(ki);
      const dx = kx - ax, dy = ky - ay, dist = Math.hypot(dx, dy) || 1, ux = dx / dist, uy = dy / dist;
      A.flip = Math.abs(dx) > 1 ? dx < 0 : defaultFlip(p); V.flip = !A.flip;
      SH = cam3OK() ? { kind: 'low', tier: 3, n: 1, t: p.t, bullet: true, dir: Math.random() < 0.5 ? 1 : -1, a: Math.atan2(dy, dx), skin: (skinFor(p) || {}).id } : null;
      cineOn((ax + kx) / 2, (ay + ky) / 2, 1.3, { lb: 1, sl: 0.5, pts: [[ax, ay], [kx, ky]] });
      shot('open', A, kx, ky);
      if (V.sp) play(V, 'transform');
      yield Math.max(0.45, sp ? play(A, 'transform') : 0);
      self.fx('ring', { x: ax, y: ay, color: auraOf(p.s), life: 0.6 });
      const near = () => { cineOn(kx, ky, 1.9, { lb: 1, sl: 1, pts: [[kx, ky]] }); shot('hit', A, kx, ky); };
      if (sp && sp.anims.ranged && dist >= cell * 1.9) {
        const tot = play(A, 'ranged'); yield tot * 0.7;
        near(); slowmo(0.3, 1.1);
        const fly = Math.max(0.28, dist / (cell * 11)) / spd, P = shoot(A, p, sp, kx, ky, fly, 0);
        yield fly; remove(P); boomAt(p, sp, kx, ky, true);
      } else {
        squash(A, 'crouch', 0.16 / spd); yield 0.14 / spd;
        const stop = Math.min(cell * 0.8, dist * 0.6), run1 = Math.max(0.22, (dist - stop) / (cell * 9)) / spd;
        if (sp) play(A, 'move', true);
        A.ghost = true; tween(A, kx - ux * stop, ky - uy * stop, run1, cell * 0.2); near(); yield run1; A.ghost = false;
        if (sp) { const ul = !!sp.anims.ult, tot = play(A, ul ? 'ult' : 'attack'), hitAt = (ul ? 0.62 : sp.impact / sp.anims.attack.n) * tot; yield hitAt * 0.6; slowmo(0.22, 1.1); yield hitAt * 0.4; if (ul) boomAt(p, sp, kx, ky, true); }
        else { slowmo(0.3, 0.8); tween(A, kx - ux * cell * 0.35, ky - uy * cell * 0.35, 0.14, cell * 0.3); yield 0.14; }
      }
      fxImpact(kx, ky, p.s, p); hitstop(200); shake = Math.max(shake, 20); flash(0.6); slowmo(0.3, 1);
      knock(V, dx, dy);
      cb.impact && cb.impact(); shotHit(kx, ky, p, 3);
      if (V.sp) { yield Math.max(0.35, play(V, 'hit')); yield play(V, 'death') + 0.35 / spd; } else yield 0.9;
      V.fade = { t0: clock, dur: shatter(V) ? 0.04 : 0.3 };   // v4.52 산산조각
      if (sp && sp.anims.dance) { A.flip = defaultFlip(p); yield Math.min(1.5, play(A, 'dance', true)); } else yield 0.3;
      cineOff();
      if (Math.abs(A.x - ax) + Math.abs(A.y - ay) > 2) { if (sp) play(A, 'move', true); tween(A, ax, ay, 0.28 / spd, 0); yield 0.28 / spd; }
      if (sp) yield play(A, 'revert');
      remove(A); remove(V); hiddenIdx.delete(from); hiddenIdx.delete(ki);
      cb.done && cb.done();
    })());
  };
  /* v4.80 한 진영이 한꺼번에 각성(up)하거나 평소 모습으로 돌아옴. swap() 이 꾸미기를 바꿔 끼우는 순간 → 뒤에 만든 배우는 새 스킨으로 나옴 */
  this.massWake = function (side, test, up, swap, done) {
    const B = self.state.board, ki = B.findIndex(p => p && p.s === side && p.t === 'K'), [kx, ky] = toXY(ki < 0 ? 40 : ki);
    const L = []; for (let i = 0; i < 90; i++) if (B[i] && test(B[i])) { const [x, y] = toXY(i); L.push({ i, p: B[i], d: Math.hypot(x - kx, y - ky) }); } L.sort((a, b) => a.d - b.d);
    run((function* () {
      const spd = speed(), FXD = canvas.id === 'gameCanvas' && MJ.SkinFX2 && MJ.SkinFX2.dual, T = [];
      if (self.state.checkIdx >= 0) yield 1.1;   // 장군 배너가 먼저 보이게
      if (FXD) FXD(self, side, up, L.map(q => q.i), ki);
      if (up) {
        cineOn(toXY(40)[0], (toXY(40)[1] + ky) / 2, 1.05, { sl: 0.4, lb: 0, pts: L.map(q => toXY(q.i)) }); yield 0.85 / spd;
        swap(); if (FXD) FXD(self, side, up, L.map(q => q.i), ki, true); shake = Math.max(shake, 16); flash(0.5);
      }
      const mid = up ? 'awake' : 'calm'; let last = 0;
      for (const q of L) { q.A = actor(q.p, q.i); hiddenIdx.add(q.i); q.A.flip = defaultFlip(q.p); last = q.A.sp && q.A.sp.anims[mid] ? play(q.A, mid) : 0.4; if (up) { squash(q.A, 'land', 0.22 / spd); } yield 0.045 / spd; }
      yield last * (up ? 1.05 : 0.95);
      if (!up) swap();
      cineOff();
      for (const q of L) { if (q.A.sp && q.A.sp.anims.revert) last = play(q.A, 'revert'); T.push(q); yield 0.03 / spd; }
      yield last;
      T.forEach(q => { remove(q.A); hiddenIdx.delete(q.i); });
      done && done();
    })());
  };
  /* 제자리 시연 (꾸미기 미리보기용) */
  this.demo = function (idx) {
    const p = self.state.board[idx];
    if (!p || hiddenIdx.has(idx)) return;
    hiddenIdx.add(idx);
    run((function* () {
      const A = actor(p, idx);
      A.flip = defaultFlip(p);
      if (A.sp) {
        yield play(A, 'transform');
        play(A, 'move', true); yield 0.7;
        yield play(A, 'attack');
        yield play(A, 'revert');
      } else { A.scale = 1.25; yield 0.4; }
      remove(A); hiddenIdx.delete(idx);
    })());
  };
  function remove(a) { const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); }
  /* 타격 순간 섬광 + 파편 */
  const myFx = k => { const L0 = MJ.Store.get().loadout || {}; return L0[k]; };   // 효과 꾸미기는 내 화면 설정
  function fxImpact(x, y, side, piece) {
    if (MJ.Ground) { const k0 = piece && skinFor(piece); MJ.Ground.mark(k0 ? { id: k0.id, t: piece.t } : null); }   // v4.76 이번 공격의 컨셉
    if (cine && !cine.done) impactFrame(lb > 0.3);
    const tierI = cine && !cine.done ? (lb > 0.3 ? 3 : 2) : 1, colI = (MJ.CONFIG.sides[side] || {}).aura || '#fff';
    if (MJ.VFX) MJ.VFX.impact(x, y, colI, tierI, cell, self);
    if (MJ.GFX) MJ.GFX.light(self, x, y, colI, tierI, cell);
    if (MJ.GFX3) MJ.GFX3.impact(self, x, y, colI, tierI, cell);   // v4.53 비치는 빛·충격파 일그러짐
    if (MJ.GFX4) { const sk = piece && skinFor(piece), sp = piece && spriteOf(piece), gc = sk && sk.projGlow && (sk.projGlow[piece.t] || sk.projGlow.all); MJ.GFX4.impact(self, x, y, gc || colI, tierI, cell, sk && sk.id, !!(sp && sp.anims && sp.anims.boom), piece && piece.t); }   // v4.57 폭발·연기·빛
    if (tierI >= 3) self.ghost(200, 1);
    if (MJ.FxPack && MJ.FxPack.impact(self, myFx('capture'), x, y, side, cell)) { self.fx('shock', { x, y, color: '#ffffff', life: 0.25, max: 1.2 }); return; }
    const c = (MJ.CONFIG.sides[side] || {}).aura || '#fff';
    self.fx('shock', { x, y, color: '#ffffff', life: 0.35, max: 1.8 });
    self.fx('burst', { x, y, n: 26, speed: 6, life: 0.55, colors: ['#ffffff', '#ffe680', c] });
  }
  /* 발사체 그림이 없는 시트용: 진영색 빛 구슬 */
  /* 시트에 발사체 칸이 없을 때 코드로 그리는 발사체: arrow 화살 · bullet 총알 · heart 하트 · coin 동전 · rocket 로켓 */
  function drawProjStyle(a, st) {
    const c = (MJ.CONFIG.sides[a.piece.s] || {}).aura || '#fff', u = cell * 0.24;
    g.save(); g.translate(a.x, a.y); g.rotate(a.rot || 0);
    if (st === 'arrow') {
      g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = u * 0.5; g.beginPath(); g.moveTo(-u * 4, 0); g.lineTo(-u * 1.2, 0); g.stroke();
      g.strokeStyle = '#6b4a2a'; g.lineWidth = u * 0.16; g.beginPath(); g.moveTo(-u * 1.6, 0); g.lineTo(u * 1.2, 0); g.stroke();
      g.fillStyle = '#d9dde3'; g.beginPath(); g.moveTo(u * 1.7, 0); g.lineTo(u * 1.1, -u * 0.32); g.lineTo(u * 1.1, u * 0.32); g.closePath(); g.fill();
      g.fillStyle = '#e8e2d2'; [-1, 1].forEach(k => { g.beginPath(); g.moveTo(-u * 1.6, 0); g.lineTo(-u * 1.95, k * u * 0.38); g.lineTo(-u * 1.2, k * u * 0.12); g.closePath(); g.fill(); });
    } else if (st === 'bullet') {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const ox = -i * u * 1.4, oy = (i - 1) * u * 0.28;
        const gr = g.createLinearGradient(ox - u * 2.4, 0, ox + u * 0.5, 0); gr.addColorStop(0, 'rgba(255,200,80,0)'); gr.addColorStop(1, '#fff4c2');
        g.strokeStyle = gr; g.lineWidth = u * 0.22; g.lineCap = 'round'; g.beginPath(); g.moveTo(ox - u * 2.4, oy); g.lineTo(ox + u * 0.5, oy); g.stroke();
      }
      { const z = u * 1.3; g.drawImage(MJ.glowSprite('#ffb030'), u * 0.5 - z, -z, z * 2, z * 2); } g.fillStyle = '#fff'; g.beginPath(); g.arc(u * 0.5, 0, u * 0.22, 0, 7); g.fill();
    } else if (st === 'heart') {
      g.rotate(-(a.rot || 0)); const k = 1 + 0.12 * Math.sin(clock * 30);
      g.scale(k, k); { const z = u * 2; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(MJ.glowSprite('#ff6fae'), -z, -z, z * 2, z * 2); g.restore(); } g.fillStyle = '#ff5f9e';
      g.beginPath(); g.moveTo(0, u * 0.9); g.bezierCurveTo(-u * 1.5, -u * 0.1, -u * 0.6, -u * 1.2, 0, -u * 0.45); g.bezierCurveTo(u * 0.6, -u * 1.2, u * 1.5, -u * 0.1, 0, u * 0.9); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-u * 0.45, -u * 0.35, u * 0.22, u * 0.14, -0.6, 0, 7); g.fill();
    } else if (st === 'coin') {
      g.rotate(-(a.rot || 0)); const w = Math.abs(Math.cos(clock * 18));
      g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,210,80,.25)'; g.beginPath(); g.arc(0, 0, u * 1.3, 0, 7); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#b8860b'; g.beginPath(); g.ellipse(0, 0, u * 0.75 * Math.max(0.18, w), u * 0.75, 0, 0, 7); g.fill();
      g.fillStyle = '#ffd34d'; g.beginPath(); g.ellipse(0, 0, u * 0.6 * Math.max(0.12, w), u * 0.6, 0, 0, 7); g.fill();
      if (w > 0.5) { g.fillStyle = '#9a6a00'; g.font = `900 ${u * 0.8}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('₩', 0, u * 0.04); }
    } else if (st === 'rocket') {
      g.globalCompositeOperation = 'lighter';
      const fl = g.createLinearGradient(-u * 3, 0, -u * 0.8, 0); fl.addColorStop(0, 'rgba(255,80,20,0)'); fl.addColorStop(1, '#ffd27a');
      g.fillStyle = fl; g.beginPath(); g.moveTo(-u * 0.8, -u * 0.3); g.lineTo(-u * (2.6 + Math.random() * 0.6), 0); g.lineTo(-u * 0.8, u * 0.3); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#d8dde4'; g.beginPath(); g.moveTo(u * 1.3, 0); g.quadraticCurveTo(u * 0.9, -u * 0.36, u * 0.4, -u * 0.32); g.lineTo(-u * 0.8, -u * 0.32); g.lineTo(-u * 0.8, u * 0.32); g.lineTo(u * 0.4, u * 0.32); g.quadraticCurveTo(u * 0.9, u * 0.36, u * 1.3, 0); g.fill();
      g.fillStyle = '#e0384e'; g.beginPath(); g.moveTo(u * 1.3, 0); g.quadraticCurveTo(u * 1.0, -u * 0.3, u * 0.75, -u * 0.32); g.lineTo(u * 0.75, u * 0.32); g.quadraticCurveTo(u * 1.0, u * 0.3, u * 1.3, 0); g.fill();
      g.fillStyle = c; [-1, 1].forEach(k => { g.beginPath(); g.moveTo(-u * 0.4, k * u * 0.3); g.lineTo(-u * 0.95, k * u * 0.7); g.lineTo(-u * 0.8, k * u * 0.3); g.fill(); });
    }
    g.restore();
  }
  function drawOrb(a) {
    if (typeof a.orb === 'string') return drawProjStyle(a, a.orb);
    const c = (MJ.CONFIG.sides[a.piece.s] || {}).aura || '#fff', R0 = cell * 0.22;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(a.x, a.y, 0, a.x, a.y, R0 * 2.2);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(a.x, a.y, R0 * 2.2, 0, 7); g.fill();
    g.restore();
  }
  this.fx = function (type, o) {
    if (type === 'dust' && MJ.GFX4 && MJ.GFX4.puff(self, o.x, o.y, cell, o.n || 8)) return;   // v4.57 진짜 같은 먼지
    const e = MJ.Effects.create(type, Object.assign({ r: cell * 0.5, w: W, h: H }, o));
    if (e) fxList.push(e);
  };
  this.fxAt = function (type, idx, o) { const [x, y] = toXY(idx); self.fx(type, Object.assign({ x, y }, o)); };
  this.shake = function (s) { shake = Math.max(shake, s || 10); };
  this.stop = () => { running = false; };
  this.busy = () => scripts.length > 0;

  /* ---------- 대국 시작: 장기판 등장 연출 (여러 촬영 기법) ----------
   * 카메라(캔버스 전체)는 CSS 3D 변환으로 움직여 가볍게, 장기알은 한 알씩 떨어져 '착착' 놓임
   * style: crane(크레인 다운) · orbit(회전 오빗) · whip(휙 팬) · dolly(돌리 줌·초점 이동) · drop(낙하 쾅) · tilt(틸트 스윙) */
  const INTRO = {
    crane: { name: '크레인 다운', dur: 950, ease: 'cubic-bezier(.2,.8,.25,1)',
      kf: [{ transform: 'perspective(900px) translateY(-18%) rotateX(62deg) scale(.55)', filter: 'brightness(.5)' }, { transform: 'perspective(900px) translateY(0) rotateX(0) scale(1)', filter: 'brightness(1)' }],
      order: (r, c) => r * 0.09 + Math.abs(c - 4) * 0.02 },
    orbit: { name: '회전 오빗', dur: 1100, ease: 'cubic-bezier(.25,.9,.3,1)',
      kf: [{ transform: 'perspective(900px) rotateX(48deg) rotateZ(-160deg) scale(.45)', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'perspective(900px) rotateX(0) rotateZ(0) scale(1)', opacity: 1 }],
      order: (r, c) => (Math.atan2(r - 4.5, c - 4) + Math.PI) / (Math.PI * 2) * 0.9 },
    whip: { name: '휙 팬', dur: 700, ease: 'cubic-bezier(.3,1.35,.45,1)',
      kf: [{ transform: 'translateX(115%) skewX(-18deg)', filter: 'blur(10px)' }, { transform: 'translateX(-4%) skewX(4deg)', filter: 'blur(2px)', offset: 0.7 }, { transform: 'translateX(0) skewX(0)', filter: 'blur(0)' }],
      order: (r, c) => (8 - c) * 0.07 + r * 0.012 },
    dolly: { name: '돌리 줌', dur: 1150, ease: 'cubic-bezier(.2,.7,.2,1)',
      kf: [{ transform: 'scale(2.6)', filter: 'blur(12px) brightness(1.4)' }, { transform: 'scale(.94)', filter: 'blur(0) brightness(1)', offset: 0.8 }, { transform: 'scale(1)', filter: 'blur(0)' }],
      order: (r, c) => Math.hypot(r - 4.5, c - 4) * 0.11 },
    drop: { name: '낙하 쾅', dur: 800, ease: 'cubic-bezier(.55,0,.75,.2)',
      kf: [{ transform: 'perspective(900px) translateY(-110%) rotateX(-28deg) scale(1.2)' }, { transform: 'perspective(900px) translateY(0) rotateX(0) scale(1)' }],
      bounce: true, order: (r, c) => Math.abs(r - 4.5) * 0.1 + Math.abs(c - 4) * 0.015 },
    tilt: { name: '틸트 스윙', dur: 1000, ease: 'cubic-bezier(.3,1.3,.4,1)',
      kf: [{ transform: 'perspective(800px) rotateY(75deg) scale(.7)', filter: 'brightness(.4)' }, { transform: 'perspective(800px) rotateY(0) scale(1)', filter: 'brightness(1)' }],
      order: (r, c) => c * 0.06 + (r % 2) * 0.03 },
    /* v4.25 촬영 기법 추가 — 카메라 움직임 + 장기알 등장 방식(entry)을 함께 바꿔 매번 다른 오프닝 */
    vertigo: { name: '버티고 줌', dur: 1300, ease: 'cubic-bezier(.45,0,.2,1)', entry: 'warp',
      kf: [{ transform: 'perspective(500px) translateZ(-260px) scale(1.9)', filter: 'blur(3px) saturate(1.6)' }, { transform: 'perspective(1400px) translateZ(60px) scale(.9)', offset: 0.6 }, { transform: 'perspective(900px) translateZ(0) scale(1)', filter: 'blur(0) saturate(1)' }],
      order: (r, c) => Math.hypot(r - 4.5, c - 4) * 0.08 },
    dutch: { name: '더치 앵글', dur: 1000, ease: 'cubic-bezier(.3,1.25,.4,1)', entry: 'slide',
      kf: [{ transform: 'rotate(-17deg) scale(1.35) translateX(-8%)', filter: 'contrast(1.4) brightness(.7)' }, { transform: 'rotate(4deg) scale(.97)', offset: 0.7 }, { transform: 'rotate(0) scale(1)', filter: 'contrast(1) brightness(1)' }],
      order: (r, c) => c * 0.07 },
    barrel: { name: '배럴 롤', dur: 1200, ease: 'cubic-bezier(.2,.8,.2,1)', entry: 'spiral',
      kf: [{ transform: 'rotate(-360deg) scale(.15)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'rotate(10deg) scale(1.05)', offset: 0.8 }, { transform: 'rotate(0) scale(1)', opacity: 1 }],
      order: (r, c) => ((Math.atan2(r - 4.5, c - 4) + Math.PI) / (Math.PI * 2)) * 0.7 + Math.hypot(r - 4.5, c - 4) * 0.03 },
    flip: { name: '플립 리빌', dur: 1000, ease: 'cubic-bezier(.3,1.2,.4,1)', entry: 'rise',
      kf: [{ transform: 'perspective(900px) rotateX(-180deg) scale(.8)', filter: 'brightness(.2)' }, { transform: 'perspective(900px) rotateX(10deg) scale(1)', offset: 0.75 }, { transform: 'perspective(900px) rotateX(0)', filter: 'brightness(1)' }],
      order: (r, c) => (9 - r) * 0.08 },
    heli: { name: '헬리캠 부감', dur: 1500, ease: 'cubic-bezier(.25,.7,.25,1)', entry: 'rain',
      kf: [{ transform: 'perspective(800px) rotateX(70deg) rotateZ(95deg) translateY(-30%) scale(.5)', filter: 'brightness(.6) blur(2px)' }, { transform: 'perspective(800px) rotateX(25deg) rotateZ(20deg) scale(.85)', offset: 0.6 }, { transform: 'perspective(800px) rotateX(0) rotateZ(0) scale(1)', filter: 'brightness(1) blur(0)' }],
      order: () => Math.random() * 0.6 },
    track: { name: '트래킹 숏', dur: 1100, ease: 'cubic-bezier(.25,.8,.3,1)', entry: 'zip',
      kf: [{ transform: 'perspective(900px) translateX(-70%) rotateY(28deg) scale(.9)', filter: 'blur(4px)' }, { transform: 'perspective(900px) translateX(0) rotateY(0) scale(1)', filter: 'blur(0)' }],
      order: (r, c) => c * 0.06 + r * 0.01 },
    pedestal: { name: '페데스탈 업', dur: 1050, ease: 'cubic-bezier(.2,.85,.3,1)', entry: 'rise',
      kf: [{ transform: 'perspective(700px) translateY(55%) rotateX(-35deg) scale(1.1)', filter: 'brightness(.5)' }, { transform: 'perspective(700px) translateY(0) rotateX(0) scale(1)', filter: 'brightness(1)' }],
      order: (r, c) => (9 - r) * 0.07 + Math.abs(c - 4) * 0.02 },
    crash: { name: '크래시 줌', dur: 600, ease: 'cubic-bezier(.6,0,.3,1.4)', entry: 'warp', flash: true,
      kf: [{ transform: 'scale(.05)', filter: 'brightness(3)' }, { transform: 'scale(1.12)', filter: 'brightness(1.4)', offset: 0.7 }, { transform: 'scale(1)', filter: 'brightness(1)' }],
      order: (r, c) => Math.hypot(r - 4.5, c - 4) * 0.05 },
    iris: { name: '아이리스 인', dur: 1100, ease: 'cubic-bezier(.4,0,.2,1)', entry: 'warp',
      kf: [{ clipPath: 'circle(0% at 50% 50%)', transform: 'scale(1.15)' }, { clipPath: 'circle(75% at 50% 50%)', transform: 'scale(1)' }],
      order: (r, c) => Math.hypot(r - 4.5, c - 4) * 0.09 },
    shutter: { name: '셔터 컷', dur: 900, ease: 'cubic-bezier(.7,0,.2,1)', entry: 'drop',
      kf: [{ clipPath: 'inset(50% 0 50% 0)', filter: 'brightness(2)' }, { clipPath: 'inset(0 0 0 0)', filter: 'brightness(1)' }],
      order: (r, c) => Math.abs(r - 4.5) * 0.09 },
    blinds: { name: '블라인드 와이프', dur: 950, ease: 'cubic-bezier(.5,0,.3,1)', entry: 'slide',
      kf: [{ clipPath: 'inset(0 100% 0 0)', filter: 'sepia(1) brightness(.6)' }, { clipPath: 'inset(0 0 0 0)', filter: 'sepia(0) brightness(1)' }],
      order: (r, c) => c * 0.08 },
    glitch: { name: '글리치 컷', dur: 800, ease: 'steps(8, end)', entry: 'warp',
      kf: [{ transform: 'translate(-6%,2%) skewX(12deg)', filter: 'hue-rotate(90deg) saturate(3)', opacity: 0.3 }, { transform: 'translate(5%,-3%) skewX(-8deg)', filter: 'hue-rotate(-60deg) saturate(2)', opacity: 0.8, offset: 0.4 }, { transform: 'translate(-2%,1%)', filter: 'invert(.2)', offset: 0.7 }, { transform: 'none', filter: 'none', opacity: 1 }],
      order: () => Math.random() * 0.5 },
    handheld: { name: '핸드헬드', dur: 1300, ease: 'ease-out', entry: 'drop',
      kf: [{ transform: 'translate(3%,-4%) rotate(-3deg) scale(1.15)', filter: 'blur(2px)' }, { transform: 'translate(-2%,2%) rotate(2deg) scale(1.08)', offset: 0.3 }, { transform: 'translate(1.5%,-1%) rotate(-1deg) scale(1.03)', offset: 0.6 }, { transform: 'none', filter: 'blur(0)' }],
      order: (r, c) => r * 0.05 + c * 0.02 },
    spin3d: { name: '360 스핀', dur: 1300, ease: 'cubic-bezier(.3,.9,.3,1)', entry: 'spiral',
      kf: [{ transform: 'perspective(900px) rotateY(-360deg) scale(.6)', filter: 'brightness(.5)' }, { transform: 'perspective(900px) rotateY(0) scale(1)', filter: 'brightness(1)' }],
      order: (r, c) => Math.abs(c - 4) * 0.08 + r * 0.01 },
    rack: { name: '랙 포커스', dur: 1200, ease: 'cubic-bezier(.4,0,.2,1)', entry: 'rise',
      kf: [{ filter: 'blur(16px) brightness(1.3)', transform: 'scale(1.06)' }, { filter: 'blur(0) brightness(1)', transform: 'scale(1)' }],
      order: (r, c) => Math.hypot(r - 4.5, c - 4) * 0.1 },
    pushin: { name: '스테디캠 푸시인', dur: 1400, ease: 'cubic-bezier(.25,.6,.25,1)', entry: 'zip',
      kf: [{ transform: 'perspective(900px) translateZ(-420px) rotateX(18deg)', filter: 'brightness(.4) saturate(.5)' }, { transform: 'perspective(900px) translateZ(0) rotateX(0)', filter: 'brightness(1) saturate(1)' }],
      order: (r, c) => (r < 5 ? r : 9 - r) * 0.1 + Math.abs(c - 4) * 0.02 },
  };
  let intro = null, introTick = 0;
  const SEASON_GLOW = { 'season-spring': { t: 'C', c: '#ff9fd0' }, 'season-summer': { t: 'R', c: '#5ad8ff' }, 'season-autumn': { t: 'H', c: '#ffa040' }, 'season-winter': { t: 'E', c: '#bfe8ff' }, circuit: { t: 'R', c: '#4ad8ff' }, 'sky-whale': { t: 'E', c: '#ffd890' }, 'moon-base': { t: 'C', c: '#8ac8ff' }, sketchbook: { t: 'P', c: '#ffb0a0' }, arcade: { t: 'H', c: '#ff8af0' }, billiard: { t: 'C', c: '#ffe6a6' }, fossil: { t: 'A', c: '#ffc46a' } };
  this.introStyles = Object.keys(INTRO).map(k => ({ id: k, name: INTRO[k].name }));
  const host0 = () => canvas.parentElement;
  let lastIntro = '';
  this.boardIntro = function (style, done) {
    const keys = Object.keys(INTRO);
    if (!INTRO[style]) { do { style = keys[Math.floor(Math.random() * keys.length)]; } while (style === lastIntro && keys.length > 1); }
    lastIntro = style;
    const I = INTRO[style], now = performance.now();
    const pieceStart = I.dur * 0.82;                       // 판이 거의 놓일 즈음 장기알이 떨어지기 시작
    let maxD = 0; const delay = new Map();
    self.state.board.forEach((p, i) => { if (!p) return; const [r, c] = R.rc(i); const d = I.order(r, c) * 1000; delay.set(i, d); maxD = Math.max(maxD, d); });
    intro = { t0: now, pieceT0: now + pieceStart, delay, landed: new Set(), end: now + pieceStart + maxD + 380, entry: I.entry || (['drop', 'rise', 'warp', 'rain'])[Math.floor(Math.random() * 4)] };
    if (I.flash && host0()) { const f = document.createElement('div'); f.className = 'intro-flash'; host0().appendChild(f); setTimeout(() => f.remove(), 700); }
    let anim = null;
    try { anim = canvas.animate(I.kf, { duration: I.dur, easing: I.ease, fill: 'none' }); } catch (e) {}
    // 영화 같은 위아래 검은 띠 + 기법 이름
    const host = canvas.parentElement, bars = document.createElement('div');
    bars.className = 'cine-bars'; bars.innerHTML = `<i></i><i></i><span>🎬 ${I.name}</span><em class="cine-rec">● REC</em>`;
    if (host) host.appendChild(bars);
    const land = () => {
      if (!intro) return;
      shake = Math.max(shake, I.bounce ? 16 : 9);
      self.fx('ring', { x: W / 2, y: H / 2, r: Math.min(W, H) * 0.35, color: '#ffe7a8', life: 0.7 });
      [[0.08, 0.06], [0.92, 0.06], [0.08, 0.94], [0.92, 0.94], [0.5, 0.97], [0.5, 0.03]].forEach(([u, v]) => self.fx('dust', { x: W * u, y: H * v, n: 10 }));
      try { MJ.Audio.play('slam', { vol: 0.75, rate: I.bounce ? 0.8 : 1 }); } catch (e) {}
    };
    const tLand = setTimeout(land, I.dur);
    let fin = false;
    const finish = (skip) => {
      if (fin) return; fin = true;
      clearTimeout(tLand); clearTimeout(tEnd);
      if (skip && anim) try { anim.finish(); } catch (e) {}
      intro = null; bars.classList.add('out'); setTimeout(() => bars.remove(), 400);
      canvas.removeEventListener('pointerdown', onSkip);
      done && done();
    };
    const onSkip = () => finish(true);
    canvas.addEventListener('pointerdown', onSkip);
    bars.addEventListener('pointerdown', onSkip);
    const tEnd = setTimeout(() => finish(false), intro.end - now + 60);
    return I.name;
  };
  this.introActive = () => !!intro;
  /* 효과 꾸미기 미리보기 */
  this.previewImpact = function (idx) { const [x, y] = toXY(idx), p = self.state.board[idx]; fxImpact(x, y, p ? MJ.other(p.s) : 'cho'); shake = Math.max(shake, 6); };
  this.previewSelect = function (idx, ms) {
    const p = self.state.board[idx]; if (!p) return;
    self.state.selected = idx; self.state.targets = R.legalFrom(self.state.board, p.s, idx);
    clearTimeout(self._selT); self._selT = setTimeout(() => { self.state.selected = -1; self.state.targets = []; }, ms || 2600);
  };

  /* ---------- v4.12 서 있는 기물 묶음 그림 ---------- */
  let auraInside = false, layerC = null, layerKey = '', layerSet = new Set();
  let ljObj = null, ljT = 0, ljStr = '';
  function standLayer(S) {
    const L = self.state.loadout, st = MJ.Store.get().settings;
    const tN = performance.now();   // v4.25 최적화: 꾸미기 문자열은 매 프레임 만들지 않고 0.5초마다만
    if (L !== ljObj || tN - ljT > 500) { ljObj = L; ljT = tN; ljStr = L ? JSON.stringify(L) : ''; }
    let key = [W, H, hd, cell, ox, oy, calm.toFixed(2), S.selected, st.pieceBack ? 1 : 0, st.tokenMat || '', MJ.Style ? MJ.Style.ver() : 0, ljStr].join(',') + '#';
    for (let i = 0; i < 90; i++) { const p = S.board[i]; key += p && !hiddenIdx.has(i) && !dancers.has(i) && !bounce.has(i) ? p.id + p.s + p.t + ',' : '.'; }
    if (key === layerKey) return layerSet;
    layerKey = key;
    if (!layerC) layerC = document.createElement('canvas');
    const lw = Math.max(1, Math.round(W * hd)), lh = Math.max(1, Math.round(H * hd)); if (layerC.width !== lw || layerC.height !== lh) { layerC.width = lw; layerC.height = lh; }
    const lg = layerC.getContext('2d');
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, layerC.width, layerC.height); lg.setTransform(hd, 0, 0, hd, 0, 0);
    lg.imageSmoothingEnabled = true; lg.imageSmoothingQuality = 'high';
    // v4.45 발밑 진영 빛도 한 장으로 묶음 (기물마다 매번 찍던 것)
    layerSet = new Set();
    const pick = [];
    for (let i = 0; i < 90; i++) {
      const p = S.board[i];
      if (!p || hiddenIdx.has(i) || dancers.has(i) || bounce.has(i) || i === S.selected) continue;
      if (p.t === 'K' && MJ.Special) { const kg = kingFor(p.s); if (kg && kg.special) continue; }   // 움직이는 왕 고리는 따로 그림
      pick.push(i);
    }
    // v4.45.2 휴대폰: 발밑 빛을 기물 층에 같이 구움 (화면 전체 크기 그림 한 장 줄임, 빛 깜빡임은 없음)
    const inside = MJ.Store.get().settings.aura !== false;   // v4.64 PC 도 (화면 전체 크기 그림 한 장 줄임)
    if (inside) { lg.globalAlpha = 0.85; pick.forEach(i => { const p = S.board[i], [x, y] = toXY(i), R = radius(p), S2 = R * 3.2, im = auraImg(p.s, R); if (im.width && im.height) lg.drawImage(im, x - S2 / 2, y - S2 / 2, S2, S2); }); lg.globalAlpha = 1; }
    auraInside = inside;
    pick.forEach(i => {
      const p = S.board[i], [x, y] = toXY(i);
      if (drawIdle(p, x, y, 1, lg, true)) { layerSet.add(i); }
    });
    return layerSet;
  }
  MJ.Assets.onLoad(() => { layerKey = ''; });

  /* ---------- 프레임 ---------- */
  let lastDraw = 0, seen = false, seenT = 0;
  /* v4.45 은은한 배경 효과 층 (휴대폰): 파티클·판 효과·명절 장식·스킨 바닥 효과를 따로 그려 두고 1초에 20번만 새로 그림.
     기물이 움직이는 동안에는 이 한 장만 깔아서, 연출이 부드럽게 나오게 함 */
  let ambC = null, ambT = 0, ambDt = 0;
  let rafT = 0, rafG = 16, workA = 9, slow120 = 0;   // v4.74 화면 갱신 간격 · 한 장면 처리 시간 → 120Hz 화면에서 단순 이동만 더 촘촘히
  const pace = { hot: 0, avg: 16, lv: 0, t: 0 };   // 실제 화면 속도를 보고 배경 효과를 더 느긋하게 (연출 자체는 그대로)
  function ambient(tg, dt, now, S) {
    if (MJ.Store.get().settings.particles) { tg.save(); tg.globalAlpha = 0.75; MJ.Terrain.updateDraw(tg, effDef(), parts, dt, W, H); tg.restore(); }
    if (MJ.EnvProps && !intro && canvas.id === 'gameCanvas') MJ.EnvProps.amb(self, tg, now, cell);
    if (MJ.BoardFX) MJ.BoardFX.under(self, tg, dt, now, W, H, cell, S);
    if (MJ.Festa && S.dayT != null) { try { MJ.Festa.under(self, tg, W, H, cell); } catch (e) {} }
    if (MJ.ThemeFX) MJ.ThemeFX.under(self, tg, dt, now, W, H, cell, S, 'amb');
    if (MJ.GFX3 && !intro) MJ.GFX3.amb(self, tg, now, cell);   // v4.53 타격 자국
    if (MJ.GFX2 && !intro) MJ.GFX2.amb(self, tg, dt, now, W, H, cell, S);   // v4.52 강 물결·날씨 (선·기물 아래)
  }
  /* v4.46.1 판 그림 + 시간대 빛 + 그림자 층은 바뀔 때만 한 장으로 다시 만듦 (배경 효과를 새로 그릴 때마다 전체 화면을 칠하던 것) */
  let bgGen = 0, baseC = null, baseKey = '';
  function baseLayer(S) {
    const tod = MJ.Mood && !intro ? MJ.Mood.tod(S) : null;
    let key = bgGen + '|' + aw() + 'x' + ah() + '|' + (tod ? tod.col + tod.a + tod.glow + tod.night : '') + '|' + MJ.Store.get().settings.gfx + MJ.Store.get().settings.vfx + (MJ.Style ? MJ.Style.ver() : 0) + '|';
    const shd = !LAY && MJ.GFX && MJ.GFX.ground;   // v4.67 판에 드리운 그림자 층은 대국에서 뺌 (기물이 움직일 때마다 판을 다시 칠하던 것)
    if (shd && S.board) for (let i = 0; i < 90; i++) { const p = S.board[i]; key += p && !hiddenIdx.has(i) ? p.s[0] : '.'; }
    if (!baseC) baseC = document.createElement('canvas');
    if (key !== baseKey || baseC.width !== aw() || baseC.height !== ah()) {
      baseKey = key; baseC.width = aw(); baseC.height = ah();
      const b = baseC.getContext('2d'); b.setTransform(ad(), 0, 0, ad(), 0, 0); b.imageSmoothingQuality = 'high';
      backdrop(b, S); if (shd) MJ.GFX.ground(self, b, W, H, cell, S);
    }
    return baseC;
  }
  function backdrop(g, S) {
    g.drawImage(bgCache, 0, 0, W, H);
    // v4.26 대국 중 시간대 변화: 수가 진행될수록 낮 → 노을 → 밤 (판 배경에만 칠함 — 선·기물은 그 위에 그려져 가려지지 않음)
    const tod = MJ.Mood && !intro ? MJ.Mood.tod(S) : null;
    if (tod) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = tod.col; g.globalAlpha = tod.a; g.fillRect(-W * 0.3, -H * 0.3, W * 1.6, H * 1.6);
      if (tod.glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = tod.glow; const gr = g.createLinearGradient(0, tod.night ? 0 : H, 0, tod.night ? H * 0.4 : H * 0.45); gr.addColorStop(0, tod.night ? 'rgba(120,150,255,.35)' : 'rgba(255,140,60,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-W * 0.3, -H * 0.3, W * 1.6, H * 1.6); }
      g.restore(); }
  }
  /* v4.45.2 화면 전체 크기 층을 그릴 때: 휴대폰은 보간을 '낮게' (확대·회전 연출 중 '높게'는 아주 느림, 1:1 로 그릴 땐 차이 없음) */
  function full(c, crop) {
    if (crop && c.width === canvas.width) {   // v4.64 선·기물 층은 판 자리만 (위아래 빈 띠를 칠하지 않게)
      const a = toXY(0), z = toXY(89), m = cell * 1.5, x0 = Math.max(0, Math.floor((Math.min(a[0], z[0]) - m) * dpr)), y0 = Math.max(0, Math.floor((Math.min(a[1], z[1]) - m) * dpr)), x1 = Math.min(c.width, Math.ceil((Math.max(a[0], z[0]) + m) * dpr)), y1 = Math.min(c.height, Math.ceil((Math.max(a[1], z[1]) + m) * dpr));
      g.imageSmoothingQuality = 'low'; g.drawImage(c, x0, y0, x1 - x0, y1 - y0, x0 / dpr, y0 / dpr, (x1 - x0) / dpr, (y1 - y0) / dpr); g.imageSmoothingQuality = MJ.LITE ? 'medium' : 'high'; return;
    }
    if (!MJ.LITE) { if (cine || cam) { g.imageSmoothingQuality = 'medium'; g.drawImage(c, 0, 0, W, H); g.imageSmoothingQuality = 'high'; } else g.drawImage(c, 0, 0, W, H); return; }   // v4.57 확대·회전 중에만 보간을 가볍게
    g.imageSmoothingQuality = 'low'; g.drawImage(c, 0, 0, W, H); g.imageSmoothingQuality = 'medium';
  }
  function ambientLayer(dt, now, S, hard) {
    ambDt += dt;
    const gap = hard ? (MJ.LITE ? [100, 150, 240] : [80, 120, 200])[pace.lv] : 46;
    const gap2 = cine || cam ? Math.max(gap, 220) : gap;   // v4.45.2 확대 연출 중에는 배경 효과를 더 느긋하게 (시선은 기물에)
    if (now - ambT >= gap2 || !ambC || ambC.width !== aw() || ambC.height !== ah()) paintAmb(now, S, false);
    full(ambC);
  }
  /* v4.53.1 VS 장면이 판을 완전히 덮는 동안: 판을 몇 장 그려 준비만 해 두고 쉼 (안 보이는 판을 계속 그리느라 시작이 끊기던 것) */
  let held = false, heldN = 0;
  this.calm = () => held || !(self.big || intro);   // v4.78 미리 준비하기 좋은 때
  this.hold = v => { held = !!v; heldN = 0; };
  this.holdReady = () => heldN >= 3 && !bgDirty;
  function seasonGlow(S, now) {
    // v4.25 장기판 연동 빛: 봄 판=포, 여름=차, 가을=마, 겨울=상이 은은하게 빛나고 궁은 모든 판에서 빛남 (기물 아래)
    if (!intro && MJ.Store.get().settings.seasonGlow !== false) {
      const sg = SEASON_GLOW[(S.boardDef || {}).id];
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 90; i++) {
        const p = S.board[i]; if (!p || hiddenIdx.has(i)) continue;
        const col = p.t === 'K' ? '#ffd86a' : (sg && sg.t === p.t ? sg.c : null); if (!col) continue;
        const [x, y] = toXY(i), R = radius(p), k = 0.5 + 0.5 * Math.sin(now / 520 + i * 0.7), S2 = R * (3.3 + k * 0.5);
        g.globalAlpha = (p.t === 'K' ? 0.32 : 0.42) + k * 0.22; g.drawImage(MJ.glowSprite(col), x - S2 / 2, y - S2 / 2, S2, S2);
        g.globalAlpha = 0.35 + k * 0.25; g.strokeStyle = col; g.lineWidth = Math.max(1.2, R * 0.06);
        g.beginPath(); g.ellipse(x, y + R * 0.95, R * (1.0 + k * 0.15), R * (0.3 + k * 0.05), 0, 0, 7); g.stroke();
      }
      g.restore();
    }
  }
  function drawCheckWarn(S, now) {
    // 장군 경고
    if (S.checkIdx >= 0) {
      const [x, y] = toXY(S.checkIdx);
      const k = 0.5 + 0.5 * Math.sin(now / 120);
      g.save(); g.fillStyle = `rgba(255,30,30,${0.25 + k * 0.3})`;
      g.beginPath(); g.arc(x, y, cell * (0.55 + k * 0.1), 0, 7); g.fill();
      // 회전하는 경고 고리 + 안쪽을 가리키는 화살표
      { const z = cell * 1.7; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 + k * 0.3; g.drawImage(MJ.glowSprite('#ff2020'), x - z, y - z, z * 2, z * 2);
        for (let q = 0; q < 2; q++) { const u = ((now / 900) + q * 0.5) % 1; g.globalAlpha = (1 - u) * 0.7; g.strokeStyle = '#ff5050'; g.lineWidth = cell * 0.05 * (1 - u) + 1; g.beginPath(); g.arc(x, y, cell * (0.6 + u * 1.1), 0, 7); g.stroke(); }
        g.restore(); }   // v4.28 번짐(shadowBlur) 대신 미리 그린 빛 + 퍼지는 경고 고리
      g.translate(x, y); g.strokeStyle = `rgba(255,70,70,${0.7 + k * 0.3})`;
      g.lineWidth = Math.max(2, cell * 0.05); g.setLineDash([cell * 0.16, cell * 0.1]);
      g.rotate(now / 700); g.beginPath(); g.arc(0, 0, cell * 0.74, 0, 7); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#ff4040';
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2); const d = cell * (0.98 + k * 0.08), w = cell * 0.13;
        g.beginPath(); g.moveTo(d - w * 1.4, 0); g.lineTo(d, -w); g.lineTo(d, w); g.closePath(); g.fill();
      }
      g.restore();
    }

  }
  /* 서 있는 기물 · 고른 기물 · 갈 수 있는 칸 (맨 위). still = 묶음 그림은 아래 층 캔버스에 이미 있으므로 움직이는 것만 */
  function standing(S, now, still) {
    // 서 있는 기물 (항상 맨 위)
    danceTick(S, now);
    // v4.12: 가만히 서 있는 기물은 한 장으로 묶어 두고, 판이 바뀔 때만 다시 그림
    const inLayer = intro ? null : standLayer(S);
    if (!still) seasonGlow(S, now);
    if (inLayer && inLayer.size) {
      if (!still) full(layerC, 1);
      if (!LAY && !intro && !S.over) drawSheen(S, now, inLayer);   // v4.52 장기알 광택
    }
    for (let i = 0; i < 90; i++) {
      const p = S.board[i];
      if (!p || hiddenIdx.has(i)) continue;
      const [x, y] = toXY(i);
      if (inLayer && inLayer.has(i)) { if (S.marks && S.marks.has(p.id)) drawMarks(S.marks.get(p.id), x, y, radius(p), now); continue; }
      if (intro) {   // 등장 연출: 위에서 떨어져 톡 튀며 놓임
        const u = (now - intro.pieceT0 - (intro.delay.get(i) || 0)) / 300;
        if (u < 0) continue;
        if (u < 1) {
          const R0 = radius(p), e = u < 0.7 ? Math.pow(u / 0.7, 2) : 1, b = u >= 0.7 ? Math.sin((u - 0.7) / 0.3 * Math.PI) : 0;
          const en = intro.entry || 'drop', eo = 1 - Math.pow(1 - Math.min(1, u / 0.8), 3);
          g.save(); g.globalAlpha = 0.3 * e; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + R0 * 0.98, R0 * 0.9 * e, R0 * 0.26 * e, 0, 0, 7); g.fill(); g.restore();
          const squash = { sx: u >= 0.7 && u < 0.85 ? 1.12 : 1, sy: u >= 0.7 && u < 0.85 ? 0.88 : 1 };
          if (en === 'rise') {          // 땅에서 빛과 함께 솟아오름
            g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - u) * 0.8; const gs = R0 * 3; g.drawImage(MJ.glowSprite(auraOf(p.s)), x - gs / 2, y - gs / 2 + R0 * 0.6, gs, gs); g.restore();
            drawPiece(p, x, y + (1 - eo) * cell * 0.9, Object.assign({ alpha: Math.min(1, u * 2.5), scale: 0.6 + eo * 0.4 }, squash));
          } else if (en === 'slide') {  // 옆에서 미끄러져 들어옴
            const dir = (i % 2 ? 1 : -1); drawPiece(p, x + dir * (1 - eo) * W * 0.6, y, { alpha: Math.min(1, u * 3), scale: 1 + (1 - eo) * 0.2 });
          } else if (en === 'spiral') { // 가운데에서 소용돌이치며 제자리로
            const a = (1 - eo) * 5, rr = (1 - eo) * Math.hypot(W, H) * 0.35, cx2 = W / 2 + Math.cos(a + i) * rr, cy2 = H / 2 + Math.sin(a + i) * rr;
            drawPiece(p, x + (cx2 - x) * (1 - eo), y + (cy2 - y) * (1 - eo), { alpha: Math.min(1, u * 3), scale: 0.4 + eo * 0.6, rotate: (1 - eo) * 6 });
          } else if (en === 'warp') {   // 빛 고리와 함께 순간이동
            if (u < 0.5) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - u * 2; g.strokeStyle = auraOf(p.s); g.lineWidth = R0 * 0.18; g.beginPath(); g.arc(x, y, R0 * (0.3 + u * 3), 0, 7); g.stroke(); g.restore(); }
            const k2 = u < 0.35 ? 0 : Math.min(1, (u - 0.35) / 0.4); if (k2 > 0) drawPiece(p, x, y, { alpha: k2, scale: 1.5 - k2 * 0.5 + Math.sin(k2 * Math.PI) * 0.15, flash: 1 - k2 });
          } else if (en === 'rain') {   // 빠르게 비처럼 쏟아짐 (꼬리)
            const ly = (1 - e) * H * 0.9;
            g.save(); g.globalAlpha = 0.35 * (1 - e); g.strokeStyle = auraOf(p.s); g.lineWidth = R0 * 0.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - ly - R0 * 3); g.lineTo(x, y - ly); g.stroke(); g.restore();
            drawPiece(p, x, y - ly + b * cell * 0.1, Object.assign({ alpha: Math.min(1, u * 4) }, squash));
          } else if (en === 'zip') {    // 뒤에서 앞으로 날아와 착지 (원근)
            drawPiece(p, x + (W / 2 - x) * (1 - eo) * 0.7, y + (H * 0.15 - y) * (1 - eo) * 0.7, { alpha: Math.min(1, u * 3), scale: 0.3 + eo * 0.7 });
          } else {
            const lift = (1 - e) * cell * 2.2 + b * cell * 0.12, sc = 1 + (1 - e) * 0.5;
            drawPiece(p, x, y - lift, Object.assign({ alpha: Math.min(1, u * 3), scale: sc }, squash));
          }
          continue;
        }
        if (!intro.landed.has(i)) {
          intro.landed.add(i);
          if (intro.landed.size % 3 === 1) self.fx('dust', { x, y: y + radius(p) * 0.9, n: 5 });
          if (now - introTick > 70) { introTick = now; try { MJ.Audio.play('move', { vol: 0.25, rate: 0.9 + Math.random() * 0.4 }); } catch (e) {} }
        }
      }
      const dn = dancers.get(i), df = dn && danceFrame(dn, now);
      if (df) {
        const R0 = radius(p), M = motion(df.mo, df.u, df.el, R0);
        const hk = Math.max(0.45, 1 + M.oy / (R0 * 2));
        g.save(); g.globalAlpha = 0.34 * hk; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + M.ox, y + R0 * 0.98, R0 * 0.9 * hk, R0 * 0.26 * hk, 0, 0, 7); g.fill(); g.restore();
        if (dn.fxNow) {
          const col = (MJ.Special.of(kingFor(p.s)) || {}).main || '#ffd36b';
          if (dn.fxNow === 'sparks') self.fx('sparks', { x, y: y - R0 * 0.4, color: col, n: 16 });
          if (dn.fxNow === 'ring') self.fx('ring', { x, y, color: col });
          if (dn.fxNow === 'dust') self.fx('dust', { x, y: y + R0 * 0.9, n: 8 });
        }
        drawPiece(p, x + M.ox, y + M.oy, { anim: df.anim, flip: defaultFlip(p) !== M.flipX, sx: M.sx, sy: M.sy, rotate: M.rot || undefined, scale: M.scale !== 1 ? M.scale : undefined, ...(!LAY && MJ.GFX4 ? MJ.GFX4.look(self, S, x + M.ox, y, -M.oy, cell, now) : null) });
      } else { const bo = bounce.size ? bounceOff(i, now) : null; if (bo) drawPiece(p, x, y - bo.h, { selected: i === S.selected, sx: bo.sx, sy: bo.sy, noCache: true }); else drawPiece(p, x, y - (i === S.selected && MJ.GFX3 && !intro ? MJ.GFX3.lift(self, i, now, cell) : 0), { selected: i === S.selected }); }
      if (S.marks && S.marks.has(p.id)) drawMarks(S.marks.get(p.id), x, y, radius(p), now);
    }

    if (!LAY && MJ.GFX3 && !intro) MJ.GFX3.rim(self, g, now, cell, S);   // v4.53 폭발 빛이 장기알 테두리에 비침
    // v4.50 초읽기: 시간이 얼마 안 남은 진영 기물들이 식은땀을 흘리고 머리 위가 두근두근
    if (S.nervous && !S.over && !intro) drawNervous(S, now);
    // 스킬 대상 선택 표시
    if (S.skillTargets && S.skillTargets.length) {
      const k = 0.5 + 0.5 * Math.sin(now / 160);
      g.save();
      g.strokeStyle = S.skillColor || '#c38bff';
      g.lineWidth = Math.max(2, cell * 0.07);
      const gs = MJ.glowSprite(S.skillColor || '#c38bff');
      S.skillTargets.forEach(i => { const [x, y] = toXY(i), z = cell * 0.95; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + k * 0.2; g.drawImage(gs, x - z, y - z, z * 2, z * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, cell * (0.5 + k * 0.08), 0, 7); g.stroke(); });
      g.restore();
    }

    // 고른 기물: 회전하는 금빛 고리
    if (S.selected >= 0 && S.board[S.selected] && MJ.FxPack && MJ.FxPack.drawSelect(g, myFx('select'), ...toXY(S.selected), radius(S.board[S.selected]) * 1.32, cell, now, (MJ.CONFIG.sides[S.board[S.selected].s] || {}).aura)) { /* 꾸민 선택 효과 */ }
    else if (S.selected >= 0 && S.board[S.selected]) {
      const [x, y] = toXY(S.selected), rr = radius(S.board[S.selected]) * 1.32, k = 0.5 + 0.5 * Math.sin(now / 180);
      { const z = rr * 1.5; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + k * 0.2; g.drawImage(MJ.glowSprite('#ffd34d'), x - z, y - z, z * 2, z * 2); g.restore(); }
      g.save(); g.translate(x, y);
      g.strokeStyle = `rgba(255,220,90,${0.75 + k * 0.25})`;
      g.lineWidth = Math.max(2, cell * 0.05); g.setLineDash([cell * 0.2, cell * 0.08]); g.rotate(now / 600);
      g.beginPath(); g.arc(0, 0, rr, 0, 7); g.stroke(); g.setLineDash([]);
      g.rotate(-now / 300); g.fillStyle = '#fff3b0';
      for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); g.beginPath(); g.arc(rr, 0, cell * 0.045, 0, 7); g.fill(); }
      g.restore();
    }

    // 이동 가능 칸: 차례로 톡 나타나는 빛 구슬 / 잡을 수 있는 기물은 회전 조준선
    if (S.selected >= 0 && S.banned && S.banned.length) {   // v4.82 같은 수 반복이라 못 두는 칸: 빨간 X
      g.save(); g.lineCap = 'round'; S.banned.forEach(i => { const [x, y] = toXY(i), r = cell * 0.17; [['rgba(20,0,0,.75)', 0.15], ['#ff4a4a', 0.085]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = cell * w; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); }); }); g.restore();
    }
    if (S.targets && S.targets.length) {
      if (tgtRef !== S.targets) { tgtRef = S.targets; tgtT = now; }
      const side = S.selected >= 0 && S.board[S.selected] ? S.board[S.selected].s : 'cho';
      const col = (MJ.CONFIG.sides[side] || {}).aura || '#3cffb0';
      const [sx0, sy0] = S.selected >= 0 ? toXY(S.selected) : [0, 0];
      S.targets.forEach(m => {
        const [x, y] = toXY(m.to);
        const d = Math.hypot(x - sx0, y - sy0) / cell, appear = Math.min(1, Math.max(0, (now - tgtT - d * 35) / 160));
        if (appear <= 0) return;
        const pop = appear < 1 ? 1 + Math.sin(appear * Math.PI) * 0.35 : 1, k = 0.5 + 0.5 * Math.sin(now / 220 + d);
        g.save(); g.translate(x, y); g.scale(pop, pop); g.globalAlpha = appear;
        if (m.cap) {
          g.rotate(now / 900);
          { const z = cell * 0.9; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + k * 0.25; g.drawImage(MJ.glowSprite('#ff3030'), -z, -z, z * 2, z * 2); g.restore(); }
          g.strokeStyle = `rgba(255,70,70,${0.8 + k * 0.2})`; g.lineWidth = Math.max(2, cell * 0.06);
          const R2 = cell * (0.5 + k * 0.04), L2 = cell * 0.16;
          for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(R2, -L2); g.lineTo(R2, -R2 * 0.0 - 0); g.stroke(); g.beginPath(); g.arc(0, 0, R2, -0.35, 0.35); g.stroke(); }
          g.lineWidth = Math.max(1, cell * 0.025); g.beginPath(); g.arc(0, 0, cell * 0.36, 0, 7); g.stroke();
        } else if (MJ.FxPack && MJ.FxPack.drawMark(g, myFx('mark'), cell, now, d, col)) { /* 꾸민 이동 칸 표시 */
        } else {
          const R1 = cell * (0.13 + k * 0.025), z = R1 * 2.6;
          g.drawImage(MJ.glowSprite(col), -z, -z, z * 2, z * 2);   // v4.28 미리 그린 빛 구슬 (매 프레임 그라데이션 안 만듦)
          g.save(); g.rotate(now / 700 + d); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; const q = R1 * 1.5; g.beginPath(); g.moveTo(0, -q); g.lineTo(q, 0); g.lineTo(0, q); g.lineTo(-q, 0); g.closePath(); g.stroke(); g.restore();
          g.strokeStyle = col; g.globalAlpha *= 0.6; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, cell * (0.3 + k * 0.04), 0, 7); g.stroke();
        }
        g.restore();
      });
    } else tgtRef = null;
  }

  /* ---------- v4.64 층 나누기: 큰 연출이 없을 때는 화면을 통째로 다시 칠하지 않음 ----------
     맨 아래 ambC(판+은은한 효과, 1초에 12~15번만) → lineC(판 선+서 있는 기물, 바뀔 때만) → 원래 캔버스(고른 기물·춤추는 기물만)
     세 장은 화면에 겹쳐 놓기만 하고 합치는 일은 그래픽 장치가 함. 연출이 시작되면 원래 캔버스가 예전처럼 전부 그려서 위를 덮음 */
  /* v4.67 연출 중에도 층을 그대로 씀: 판(ambC) → 이펙트(fxC) → 판 선(lineC) → 움직이는 기물(actC) → 서 있는 기물(layerC) → 원래 캔버스(고른 기물·표시·컷인)
     매 장면 다시 그리는 것은 fxC·actC·원래 캔버스의 '움직이는 것'뿐. 확대·회전·흔들림은 가만히 있는 세 층을 CSS transform 으로 옮김(그래픽 장치가 처리)
     → 새 연출을 넣을 때 화면 전체 크기 그림을 g 에 찍지 말 것. 흐림(dof)·번짐(Bloom)·일렁임(warp)·굴곡(relief)·이중상은 이 구조에서 쓰지 않음 */
  let lineC = null, lineKey = '', calmNow = false, topT = 0, topClean = false, fxC = null, actC = null, fxG = null, actG = null, ambK = '', camS = '', glowC = null, DU = null, ST = null, lumK = -1, lum = 0.5;
  const G0 = g, still3 = () => [ambC, lineC, layerC];
  function setCam(M) {
    let s = ''; if (M && !(M.a === dpr && M.d === dpr && !M.b && !M.c && !M.e && !M.f)) s = `matrix(${[M.a, M.b, M.c, M.d, M.e, M.f].map(v => (v / dpr).toFixed(5)).join(',')})`;
    s = v3s + s; if (s !== camS) { camS = s; still3().forEach(c => { c.style.transform = s; }); }
  }
  function wipe(q, M) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, canvas.width, canvas.height); if (M) q.setTransform(M); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = MJ.LITE ? 'low' : 'medium'; }
  function paintLines() {
    const lw = Math.max(1, Math.round(W * hd)), lh = Math.max(1, Math.round(H * hd)), k = bgGen + '|' + lw + 'x' + lh; if (k === lineKey) return; lineKey = k;
    lineC.width = lw; lineC.height = lh; if (linesCache) lineC.getContext('2d').drawImage(linesCache, 0, 0, lineC.width, lineC.height);
  }
  /* 연출 중 한 장면 준비: 이펙트·기물 층을 비우고 카메라를 맞춤. 판 층은 기물이 떠나거나 도착할 때만 다시 그림 */
  function layered(now, dt, S) {
    glowPick(); moving(true); step3(dt, now); stageStep(); const M = g.getTransform(); [fxC, actC].forEach(c => { if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; } }); wipe(fxG, M); wipe(actG, M); setCam(M); paintLines();
    ambDt += dt; const k = [...hiddenIdx].join() + '|' + bgGen;
    if (k !== ambK || now - ambT >= (scripts.length || cine ? 1e9 : 220) || ambC.width !== aw() || ambC.height !== ah()) { ambK = k; paintAmb(now, S, 'glow'); }
  }
  /* v4.71 평소에는 비어 있는 두 층(이펙트·움직이는 기물)을 화면 합치기에서 뺌 */
  let mvOn = true; const moving = v => { if (mvOn !== v) { mvOn = v; fxC.style.display = actC.style.display = glowC.style.display = v ? '' : 'none'; } };
  const LAY = canvas.id === 'gameCanvas';
  /* v4.74 빛 층(glowC)을 쓸지 매 연출마다 정함. 끄면 예전처럼 이펙트 층 한 장 */
  let fxPlain = null, fxDual = null;
  function glowPick() {
    if (MJ.Glow.on()) { if (!fxDual) fxDual = MJ.Glow.dual(fxPlain, glowC.getContext('2d')); DU = fxDual; fxG = DU; if (MJ.Glow.size(DU, canvas.width, canvas.height)) lineKey = ''; }
    else if (DU) { DU = null; fxG = fxPlain; glowC.style.visibility = 'hidden'; glowC._on = false; }
  }
  /* 확대 장면: 판을 살짝 어둡게(밝은 판일수록 더), 판 바깥엔 공격하는 스킨의 풍경 */
  this.luma = () => { if (lumK !== bgGen && bgCache) { lumK = bgGen; lum = MJ.Glow.luma(bgCache); } return lum; };   // 판 그림의 밝기 0~1
  function stageStep() {
    if (!ST) return; const act = MJ.Glow.on() && !!(cine && !cine.done);
    self.luma();
    const dv = act ? 0.42 + lum * 0.24 : 0; ST.dim(dv); if (glowC) { const m = lum * (1 - dv * 0.6) < 0.4 ? 'plus-lighter' : 'normal'; if (glowC._m !== m) { glowC._m = m; glowC.style.mixBlendMode = m; } }
    ST.sky(MJ.Glow.on() && !!V3 && Math.abs(V3.rx) > 0.02, SH && SH.skin, V3 ? V3.rx : 0, V3 ? V3.rz : 0);
  }
  function mountLayers() {
    if (lineC && lineC.isConnected) return true; const par = canvas.parentElement; if (!par) return false; const mk = c => { c = c || document.createElement('canvas'); c.className = 'bd-lay'; return c; };
    ambC = mk(ambC); fxC = mk(fxC); lineC = mk(lineC); actC = mk(actC); layerC = mk(layerC); fxG = fxC.getContext('2d'); actG = actC.getContext('2d');
    if (!glowC) { glowC = mk(glowC); glowC.classList.add('bd-glow'); }
    [ambC, fxC, glowC, lineC, actC, layerC].forEach(c => par.insertBefore(c, canvas)); if (ST) ST.el.forEach(e => e.remove()); ST = MJ.Glow.stage(par, ambC, fxC); fxPlain = fxG; fxDual = null; lineKey = ''; layerKey = ''; ambT = -1e9; return true;
  }
  const hidden = v => { if (LAY && lineC) { const q = v ? 'hidden' : ''; if (ambC.style.visibility !== q) [ambC, fxC, lineC, actC, layerC].forEach(c => { c.style.visibility = q; }); } };
  function calmFrame(now, S) {
    const real = Math.min(0.25, (now - last) / 1000); last = now; clock += Math.min(0.05, real);
    if (bgDirty || !bgCache) { ambT = -1e9; layout(); buildBg(); lineKey = ''; MJ.emit && MJ.emit('board-layout', self); }
    if (!calmNow) { calmNow = true; ambT = -1e9; topT = 0; hidden(false); wipe(fxG); wipe(actG); reset3(); setCam(null); moving(false); if (ST) { ST.dim(0); ST.sky(false); } }
    ambDt += real;
    const lv = pace.lv, gap = S.checkIdx >= 0 ? 60 : MJ.Store.get().settings.particles === false ? 150 : MJ.LITE ? [80, 120, 180][lv] : [64, 90, 140][lv];
    if (now - ambT >= gap || ambC.width !== aw() || ambC.height !== ah()) paintAmb(now, S, true);
    danceTick(S, now);
    standLayer(S); paintLines();
    const hot = S.selected >= 0 || (S.targets && S.targets.length) || (S.skillTargets && S.skillTargets.length), tg = hot ? (MJ.LITE ? 30 : 15) : dancers.size ? (MJ.LITE ? 40 : 30) : MJ.LITE ? 66 : 48;
    if (now - topT < tg) return; topT = now;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = MJ.LITE ? 'medium' : 'high'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (MJ.GFX4) MJ.GFX4.frameStart(self);
    standing(S, now, true);
  }
  /* 판 + 은은한 효과 한 장. calm 이면 평소 화면에 바로 그리던 선 아래 효과(받침 무늬·길 표시·장군 표시)까지 */
  function paintAmb(now, S, still) {
    if (!ambC) ambC = document.createElement('canvas'); if (ambC.width !== aw() || ambC.height !== ah()) { ambC.width = aw(); ambC.height = ah(); }
    const ag = ambC.getContext('2d', LAY ? { alpha: false } : undefined), d = Math.min(0.2, ambDt); ambT = now; ambDt = 0;
    ag.setTransform(1, 0, 0, 1, 0, 0); ag.globalAlpha = 1; ag.globalCompositeOperation = 'source-over'; ag.imageSmoothingQuality = 'low'; ag.drawImage(baseLayer(S), 0, 0); ag.setTransform(ad(), 0, 0, ad(), 0, 0);
    ambient(ag, d, now, S); if (!LAY && MJ.GFX && MJ.GFX.sky) MJ.GFX.sky(self, ag, d, now, W, H, cell, S);
    if (!still) return;
    const keep = g; g = ag;
    try {
      if (still === 'glow') { seasonGlow(S, now); return; }
      if (MJ.Ground) MJ.Ground.draw(self, g, now, cell); if (S.lastMove && S.board[S.lastMove.to]) drawLastPath(S.lastMove, S.board[S.lastMove.to], now); drawCheckWarn(S, now);
      if (MJ.GFX) MJ.GFX.under(self, g, d, now, W, H, cell, S); if (MJ.GFX3) MJ.GFX3.under(self, g, d, now, W, H, cell, S); if (MJ.VFX) MJ.VFX.under(self, g, d, now, W, H, cell, S);
      if (MJ.Zodiac) MJ.Zodiac.under(self, g, d, now, W, H, cell, S); if (MJ.SkinFX) MJ.SkinFX.under(self, g, d, now, W, H, cell, S); if (MJ.ThemeFX) MJ.ThemeFX.under(self, g, d, now, W, H, cell, S, 'act');
      seasonGlow(S, now);
    } finally { g = keep; }
  }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame); g = G0; if (LAY) { const q = now - rafT; rafT = now; if (q > 0 && q < 60) rafG += (q - rafG) * 0.08; }
    if (now - seenT > (seen ? 400 : 120)) { seenT = now; seen = onScreen(); }   // v4.46.1 안 보이는 판(미리보기 등)도 매 프레임 확인하지 않게   // v4.45 화면 배치 계산을 매번 시키지 않게 0.4초마다만 확인
    if (!seen) { last = now; return; } // 화면에 안 보이면 쉼
    if (held) { if (heldN >= 3 && !bgDirty && bgCache) { last = now; return; } heldN++; }
    // 성능: 연출이 없을 땐 프레임 수를 낮춰 배터리 절약 (파티클 있으면 30fps, 없으면 20fps)
    const S0 = self.state;
    const active = intro || dancers.size > 0 || shards.length > 0 || bounce.size > 0 || (MJ.BoardFX && MJ.BoardFX.busy()) || (MJ.VFX && MJ.VFX.busy(self)) || (MJ.GFX3 && MJ.GFX3.busy(self)) || (MJ.GFX4 && MJ.GFX4.busy(self)) || (MJ.GFX && MJ.GFX.busy(self)) || (MJ.Zodiac && MJ.Zodiac.busy()) || (MJ.SkinFX && MJ.SkinFX.busy()) || (MJ.ThemeFX && MJ.ThemeFX.busy()) || now < ghostT || scripts.length || fxList.length || trail.length || cam || slow || cine || cutin || flashA > 0 || (S0.selected >= 0) || shake > 0 || (S0.skillTargets && S0.skillTargets.length) || S0.checkIdx >= 0 || bgDirty;
    const parts0 = MJ.Store.get().settings.particles && parts.length;
    if (LAY && !held && mountLayers()) {   // v4.64
      const big = !!(intro || shards.length || bounce.size || scripts.length || actors.length || fxList.length || trail.length || cam || slow || cine || V3 || kick || cutin || flashA > 0 || shake > 0 || lb > 0.02 || sl > 0.02 || MJ.Glow.busy() || now < ghostT || now < freezeUntil || (MJ.BoardFX && MJ.BoardFX.busy()) || (MJ.VFX && MJ.VFX.busy(self)) || (MJ.GFX3 && MJ.GFX3.busy(self)) || (MJ.GFX4 && MJ.GFX4.busy(self)) || (MJ.GFX && MJ.GFX.busy(self)) || (MJ.Zodiac && MJ.Zodiac.busy()) || (MJ.SkinFX && MJ.SkinFX.busy()) || (MJ.ThemeFX && MJ.ThemeFX.busyHard()));
      self.big = big; if (!big) { MJ.Perf.frame(now, now - lastDraw, false); pace.lv = MJ.Perf.level(); lastDraw = now; calmFrame(now, S0); return; }
      if (calmNow) { calmNow = false; ambT = -1e9; last = Math.max(last, now - 40); }
      hidden(!!intro);
    }
    // v4.45 휴대폰: 큰 연출은 초당 60장까지(120Hz 화면에서 두 배로 일하던 것 막음), 기물 선택·장군 표시·잔잔한 효과만 있을 땐 30장
    const hard = !MJ.LITE || !!(intro || shards.length || bounce.size || scripts.length || fxList.length || trail.length || cam || slow || cine || V3 || kick || cutin || flashA > 0 || shake > 0 || bgDirty || now < ghostT || (MJ.BoardFX && MJ.BoardFX.busy()) || (MJ.VFX && MJ.VFX.busy(self)) || (MJ.GFX3 && MJ.GFX3.busy(self)) || (MJ.GFX4 && MJ.GFX4.busy(self)) || (MJ.GFX && MJ.GFX.busy(self) && S0.checkIdx < 0) || (MJ.Zodiac && MJ.Zodiac.busy()) || (MJ.SkinFX && MJ.SkinFX.busy()) || (MJ.ThemeFX && MJ.ThemeFX.busyHard()));
    const calmPC = !MJ.LITE && !(intro || shards.length || bounce.size || scripts.length || fxList.length || trail.length || cam || slow || cine || V3 || kick || cutin || flashA > 0 || shake > 0 || bgDirty);   // v4.57 PC: 큰 연출이 아니면 초당 약 70장까지만 (144Hz 모니터에서 두 배로 일하던 것)
    const fast = LAY && MJ.LITE && hard && !cine && !V3 && !intro && rafG < 10 && workA < 4 && slow120 < 40 && pace.lv === 0;
    if (fast && actors.length) { if (now - lastDraw > 13 && now - lastDraw < 100) slow120 += 2; else if (slow120 > 0) slow120 -= 0.25; }   // 못 따라가면 그 판은 초당 60장으로
    const minGap = active ? (!MJ.LITE ? (calmPC ? 15 : 13) : hard ? (fast ? 6 : 13) : 30) : (parts0 ? (MJ.LITE ? 46 : 32) : 48);
    // v4.45.1 대국이 끝나고 승리 무대·결과 창이 판을 덮고 있으면 판은 아주 느긋하게 (겹쳐 그리느라 느려지던 것)
    const back = MJ.LITE && S0.over && canvas.id === 'gameCanvas' && ((MJ.Show && MJ.Show.covering()) || document.body.classList.contains('modal-open'));
    if (now - lastDraw < (back ? 150 : minGap)) return;
    if (canvas.id === 'gameCanvas') { MJ.Perf.frame(now, now - lastDraw, !back && !held && (MJ.LITE ? hard : !!(active && (scripts.length || fxList.length || cine)))); pace.lv = MJ.Perf.level();   // v4.54 자동 화질 조절 (휴대폰·PC 모두)
      if (pace.lv === 2) { if (!resT) resT = now; else if (now - resT > 5000 && resDrop < 2 && dpr > 1.05 && !intro) { resDrop++; resT = 0; try { localStorage.setItem('mj_res468', resDrop); } catch (e) {} self.resize(); } } else resT = 0; }
    lastDraw = now; const wk0 = performance.now(); if (LAY) queueMicrotask(() => { workA += (performance.now() - wk0 - workA) * 0.1; });
    let dt = Math.min(back ? 0.16 : MJ.LITE ? 0.085 : 0.05, (now - last) / 1000); last = now;   // v4.45.2 휴대폰: 화면이 잠깐 느려져도 연출이 늘어지지 않게
    const rdt = dt;   // 실제 시간 (멈춤·슬로모션과 상관없이 카메라가 부드럽게 움직이도록)
    if (now < freezeUntil) dt = 0;
    if (slow) { const u = (now - slow.t0) / 1000; if (u > slow.dur) slow = null; else dt *= slow.k + (1 - slow.k) * Math.pow(u / slow.dur, 2); }
    if (bgDirty || !bgCache) { ambT = -1e9; layout(); buildBg(); MJ.emit && MJ.emit('board-layout', self); }
    const S = self.state;

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    let sx = 0, sy = 0;
    if (shake > 0) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake = Math.max(0, shake - dt * 40); }
    g.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = MJ.LITE ? 'medium' : 'high';
    if (cam) {
      const u = (now - cam.t0) / 1000 / cam.dur;
      if (u >= 1) cam = null;
      else { const z = 1 + cam.z * Math.sin(Math.PI * Math.min(1, u * 1.3)) ; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
    }
    if (cine) {   // v4.11 시네마틱 카메라: 공격 지점으로 천천히 확대 → 끝나면 원래대로
      const k = 1 - Math.exp(-rdt * (cine.fast ? 11 : cine.slowK || 6)), kp = 1 - Math.exp(-rdt * (cine.fast ? 14 : 6));
      cine.z += (cine.tz - cine.z) * k; cine.x += (cine.tx - cine.x) * kp; cine.y += (cine.ty - cine.y) * kp;
      const wantR = cine.done ? 0 : (cine.trz || 0) + (cine.orbit ? 0.045 * Math.sin(now / 380) : 0);
      cine.rz = (cine.rz || 0) + (wantR - (cine.rz || 0)) * (1 - Math.exp(-rdt * 5));
      lb += (cine.lb - lb) * k; sl += (cine.sl - sl) * k;
      if (cine.done && Math.abs(cine.z - 1) < 0.004 && Math.abs(cine.rz) < 0.002 && lb < 0.02 && sl < 0.02) { cine = null; lb = 0; sl = 0; }
      else { g.translate(cine.x, cine.y); if (cine.rz) g.rotate(cine.rz); g.scale(cine.z, cine.z); g.translate(-cine.x, -cine.y); }
    }
    // v4.57 휴대폰: 가만히 있을 때는 배경 효과를 화면에 바로 그림 (중간 그림 한 장을 거치지 않아 칠하는 양이 1/4 줄어듦). 연출이 시작되면 다시 한 장으로 모아 둠
    const ly = LAY && !intro && !!lineC;
    if (ly) layered(now, rdt, S);
    else if (active || LAY) { ambK = ''; ambientLayer(dt, now, S, hard); }
    else if (MJ.LITE) { g.drawImage(baseLayer(S), 0, 0, W, H); ambient(g, Math.min(0.2, dt + ambDt), now, S); ambDt = 0; ambT = -1e9; }
    else g.drawImage(baseLayer(S), 0, 0, W, H);
    if (!LAY && MJ.GFX3 && MJ.GFX3.warping(self) && !intro) MJ.GFX3.warp(self, g, ambC || baseLayer(S), now, W, H);   // v4.53 충격파: 판 그림만 일렁임
    if (MJ.GFX4 && canvas.id === 'gameCanvas') { MJ.GFX4.frameStart(self); }   // v4.57 빛에 반응하는 판 굴곡
    if (ly) g = fxG;
    if (!LAY && cine && MJ.GFX2 && !intro) {   // v4.52 필살기 확대: 싸우는 두 기물 둘레만 또렷하게, 나머지 판은 흐리게 (판 선·기물은 이 위에 또렷이 그려짐)
      const amt = Math.max(0, Math.min(1, (cine.z - 1) / 0.12)) * (cine.done ? Math.max(0, Math.min(1, (cine.z - 1) / 0.06)) : 1);
      if (amt > 0.04) { const src = ambC || baseLayer(S); MJ.GFX2.dof(g, src, ambC ? 'a' + ambT : 'b' + baseKey, cine.tx != null ? cine.tx : cine.x, cine.ty != null ? cine.ty : cine.y, amt, W, H, cell); }
    }   // v4.45.1 휴대폰: 판 그림·시간대 빛·그림자·배경 효과를 한 장으로 (전체 화면 그림을 여러 겹 겹치지 않게)

    // 직전 수 경로 표시 (기물이 실제로 지나간 길)
    if (!scripts.length && S.lastMove && S.board[S.lastMove.to]) drawLastPath(S.lastMove, S.board[S.lastMove.to], now);

    drawCheckWarn(S, now);

    // 이동 중인 기물의 도착칸은 정지 그림에서 제외
    clock += dt;
    for (let k = scripts.length - 1; k >= 0; k--) {
      const s = scripts[k];
      s.wait -= dt;
      while (s.wait <= 0) {
        const r = s.it.next();
        if (r.done) { scripts.splice(k, 1); break; }
        s.wait += r.value || 0;
      }
    }
    // ── 그리는 순서: 이펙트·파티클(아래) → 판 선 → 움직이는 기물 → 서 있는 기물 → 선택 표시(맨 위)
    //    → 기물과 판 선은 어떤 연출에도 가려지지 않음 (게임 플레이 우선)
    if (!MJ.LITE && !(active || LAY)) ambient(g, dt, now, S);   // 파티클 · v4.44 장기판 전용 효과 · v4.42 명절 장식 · 스킨 바닥 효과
    const blm = !LAY && MJ.Bloom && canvas.id === 'gameCanvas' && !intro && !!((MJ.GFX4 && MJ.GFX4.busy(self, 1)) || fxList.length || flashA > 0.01 || (MJ.GFX && MJ.GFX.busy(self) && S.checkIdx < 0) || (MJ.VFX && MJ.VFX.busy(self)) || (MJ.SkinFX && MJ.SkinFX.busy()) || (MJ.ThemeFX && MJ.ThemeFX.busyHard()));
    if (blm) MJ.Bloom.before(canvas);   // v4.54 이 뒤로 더해지는 빛만 번짐
    if (MJ.BoardFX) MJ.BoardFX.act(self, g, dt, cell);   // v4.83 장기판이 반응
    if (MJ.Ground) MJ.Ground.draw(self, g, now, cell);   // v4.76 바닥 여운 (다른 이펙트보다 아래)
    MJ.Effects.step(fxList, g, dt);
    if (MJ.GFX) MJ.GFX.under(self, g, dt, now, W, H, cell, S);   // v4.27 극한 그래픽 (광원·그림자·하늘·장군선·불꽃놀이)
    if (MJ.GFX3) MJ.GFX3.under(self, g, dt, now, W, H, cell, S);   // v4.53 고르기·놓기 연출
    if (MJ.GFX4) MJ.GFX4.under(self, g, dt, now, cell);   // v4.57 폭발·연기·불꽃
    if (MJ.VFX) MJ.VFX.under(self, g, dt, now, W, H, cell, S);   // v4.25 스펙타클 연출 (선·기물 아래)
    if (MJ.Zodiac) MJ.Zodiac.under(self, g, dt, now, W, H, cell, S);
    if (MJ.SkinFX) MJ.SkinFX.under(self, g, dt, now, W, H, cell, S);
    if (MJ.ThemeFX) MJ.ThemeFX.under(self, g, dt, now, W, H, cell, S, 'act');   // v4.38 모든 스킨 테마 연출 (선·기물 아래)   // v4.37 성기사단·크리스마스 연출 (선·기물 아래)   // v4.36 12지신 별자리 스킨 연출 (선·기물 아래)
    if (MJ.UnitFX) MJ.UnitFX.under(self, g, dt, now, cell);   // v4.63 기물별 고유 이펙트
    if (MJ.Style) MJ.Style.trailStep(trail, g, dt);  // 이동 궤적 (기물·선 아래)
    if (ly && DU) MJ.Glow.draw(g, rdt, cell, V3 ? V3.rz : 0, Math.min(W, H) * 0.46 / (cine ? cine.z : 1), cine && !cine.done ? actors.filter(a => a.piece && !a.fade).slice(0, 4).map(a => (a.proj ? { x: a.x, y: a.y, r: 1.25, a: 0.5, col: auraOf(a.piece.s) } : { x: a.x, y: a.y + cell * 0.3, r: 1.35, a: 0.34, col: auraOf(a.piece.s) })) : null);   // v4.74 싸우는 기물 둘레의 빛
    if (blm) MJ.Bloom.after(canvas, g);
    // v4.11 집중선·흰 번쩍임: 판 선과 기물 아래에 그려서 기물·선은 가리지 않음
    if (sl > 0.02 || flashA > 0.01 || wind) {
      g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sl > 0.02 && !wind) drawSpeedLines(sl, now); if (wind) drawWind(now);
      if (flashA > 0.01 && !V3) { g.fillStyle = `rgba(255,255,255,${Math.min(0.7, flashA)})`; g.fillRect(0, 0, W, H); }
      g.restore();
    }
    flashA = Math.max(0, flashA - rdt * 2.4);
    if (fxList.length && MJ.Effects.texts) MJ.Effects.texts(fxList, g, V3);   // v4.58 '치명타!' 같은 글자는 빛 위에
    if (ly && DU) MJ.Glow.finish(DU);
    if (ly) g = actG; else if (linesCache) full(linesCache, 1);

    if (MJ.GFX5) MJ.GFX5.over(self, g, dt, cell);   // v4.58 흩어지는 기물 (이긴 기물보다 아래)
    // 애니메이션 중인 기물 (아래쪽에 있는 것부터)
    for (let i = actors.length - 1; i >= 0; i--) if (actors[i].until && clock > actors[i].until) actors.splice(i, 1);   // 다 터진 폭발 지우기
    actors.slice().sort((a, b) => a.y - b.y).forEach(a => {
      let hop = 0;
      if (a.tw) {
        const u = Math.min(1, (clock - a.tw.t0) / a.tw.dur);
        const e = a.tw.ease === 'out' ? 1 - Math.pow(1 - u, 3) : a.tw.ease === 'walk' ? walkEase(u) : (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
        const [px, py] = along(a.tw.pts, e), mvx = px - a.x, mvd = Math.hypot(mvx, py - a.y); a.x = px; a.y = py;
        hop = Math.sin(u * Math.PI) * a.tw.hop;
        if (a.tw.ease === 'walk') {
          if (a.stride) { a.walkD = (a.walkD || 0) + mvd; if (a.anim === 'move' && canvas.id === 'gameCanvas' && MJ.Step) { const q = Math.floor(a.walkD / (a.stride * (a.sp.anims.move ? a.sp.anims.move.n : 6) / 2) + 0.5); if (q !== a.stepN) { a.stepN = q; if (q > 0 && !(a.tw.hop > cell * 0.3)) MJ.Step.walk(self, a.piece, (a.x / W - 0.5) * 1.1); } } }   // v4.57 걸음에 맞춘 발소리
          if (a.bob && a.stride && a.anim === 'move') hop += Math.abs(Math.sin(Math.PI * a.walkD / (a.stride * (a.sp.anims.move ? a.sp.anims.move.n : 6) / 2))) * a.bob;   // 걸음마다 살짝 들썩
          if (a.autoFace && dt > 0 && Math.abs(mvx) > cell * 0.3 * dt) a.flip = mvx < 0;   // 실제로 가는 쪽을 봄 (마·상 꺾이는 곳에서 제때 돌아섬)
        }
        a.hop = hop;
        if (u >= 1) { a.tw = null; a.hop = 0; }
        if (MJ.Style) { const tt = MJ.Store.get().loadout.trail; if (tt && tt !== 'none') MJ.Style.trailEmit(trail, tt, a.x, a.y - hop, cell * 0.5, a.piece.s, a.lx, a.ly); }
        a.lx = a.x; a.ly = a.y - hop;
        if (a.ghost) { (a.hist = a.hist || []).push([a.x, a.y - hop]); if (a.hist.length > 7) a.hist.shift(); }
      } else if (a.hist && a.hist.length) a.hist.shift();
      let alpha = 1;
      if (a.fade) alpha = Math.max(0, 1 - (clock - a.fade.t0) / a.fade.dur);
      // 밀려남
      let ox = 0, oy = 0;
      if (a.kb) { const u = (clock - a.kb.t0) / a.kb.dur; if (u >= 1) a.kb = null; else { const amp = cell * 0.22 * Math.sin(Math.min(1, u * 2.2) * Math.PI) * (1 - u); ox = a.kb.dx * amp; oy = a.kb.dy * amp; } }
      // 웅크림·늘어남·착지 눌림
      let sx = 1, sy = 1;
      if (a.sq) {
        const u = (clock - a.sq.t0) / a.sq.dur;
        if (u >= 1) a.sq = null;
        else if (a.sq.type === 'crouch') { const k = Math.sin(u * Math.PI); sx = 1 + 0.12 * k; sy = 1 - 0.16 * k; }
        else if (a.sq.type === 'land') { const k = Math.sin(u * Math.PI) * (1 - u * 0.4); sx = 1 + 0.16 * k; sy = 1 - 0.2 * k; }
      } else if (a.tw && a.tw.hop > cell * 0.2) { const u = Math.min(1, (clock - a.tw.t0) / a.tw.dur); const k = Math.cos(u * Math.PI); sx = 1 - 0.06 * Math.abs(k); sy = 1 + 0.1 * Math.abs(k); }
      const fl = a.flashT != null ? Math.max(0, 1 - (clock - a.flashT) / 0.22) : 0;
      const st3 = ly && V3 && !a.proj && !a.orb; if (st3) { const R9 = radius(a.piece) * 0.95, qx = a.x + ox, qy = a.y + oy + R9; g.save(); g.translate(qx, qy); g.rotate(-V3.rz); g.scale(1, Math.min(1.55, 1 / Math.max(0.5, Math.cos(V3.rx)))); g.translate(-qx, -qy); }   // v4.72 누운 판 위에 똑바로 선 캐릭터
      if (a.orb) drawOrb(a);
      else if (a.proj) {
        const Lf = (a.anim === 'proj' || a.anim === 'proj2') && Math.cos(a.rot || 0) < -0.01;
        if (a.glow) {   // v4.20 발사체 빛 꼬리: 미리 그린 빛 그림을 지나온 자리에 몇 장 찍음 (가벼움)
          const S = radius(a.piece) * 3.2 * (a.pscale || 1), tr = a.trail || (a.trail = []);
          if (!(MJ.GFX5 && MJ.GFX5.ready())) { tr.push([a.x, a.y]); if (tr.length > 7) tr.shift(); }
          const gi = MJ.glowSprite(a.glow); if (MJ.GFX4) MJ.GFX4.point(self, a.x, a.y, a.glow, 0.7, cell * 2.4);   // v4.57 탄환 빛이 판·캐릭터를 비춤
          if (MJ.GFX5 && MJ.GFX5.ready()) { const sk5 = skinFor(a.piece); if (a.trail === tr && !a.t5) { a.t5 = 1; tr.length = 0; } MJ.GFX5.tail(self, g, a, cell, now, sk5 && sk5.id, S); }   // v4.58 속성별 꼬리
          else { g.save(); g.globalCompositeOperation = 'lighter';
          tr.forEach((q, i) => { const k = (i + 1) / tr.length; g.globalAlpha = 0.55 * k; const s2 = S * (0.45 + 0.55 * k); g.drawImage(gi, q[0] - s2 / 2, q[1] - s2 / 2, s2, s2); });
          g.restore(); }
        }
        drawPiece(a.piece, a.x, a.y, { anim: frameOf(a), rotate: Lf ? a.rot - Math.PI : a.rot, aura: false, alpha: a.palpha == null ? 1 : a.palpha, flip: Lf, scale: a.pscale });
      }
      else {
        const R0 = radius(a.piece);
        // 바닥 그림자: 높이 뛸수록 작고 옅게
        const hk = Math.max(0.35, 1 - hop / (cell * 1.4));
        g.save(); g.globalAlpha = 0.34 * hk * alpha; g.fillStyle = '#000';
        g.beginPath(); g.ellipse(a.x + ox, a.y + oy + R0 * 0.98, R0 * 0.95 * hk, R0 * 0.28 * hk, 0, 0, 7); g.fill(); g.restore();
        if (MJ.UnitFX && a.hist && a.hist.length) MJ.UnitFX.follow(self, a, cell, now);
        // 잔상
        if (LAY) { if (a.hist && a.hist.length > 2 && MJ.GFX5 && MJ.GFX5.ready()) MJ.GFX5.wind(g, a.hist, a.x, a.y - hop, cell, auraOf(a.piece.s)); }   // v4.67 겹쳐 그리던 잔상은 빼고 바람 선만
        else if (a.hist && a.hist.length > 2 && a.sp && MJ.GFX5 && MJ.GFX5.ready()) {   // v4.58 진영 색 잔상 + 바람 가르는 선
          const ac = auraOf(a.piece.s); MJ.GFX5.wind(g, a.hist, a.x, a.y - hop, cell, ac); a.hist.forEach((h, i) => { if (i % 2 || Math.hypot(h[0] - a.x, h[1] - a.y + hop) < cell * 0.12) return; drawPiece(a.piece, h[0], h[1], { anim: frameOf(a), flip: a.flip, alpha: alpha * 0.085 * (i + 1), aura: false, noBadge: true, sil: ac }); });
        } else if (a.hist && a.hist.length > 2) a.hist.forEach((h, i) => { if (i % 2) return; drawPiece(a.piece, h[0], h[1], { anim: frameOf(a), flip: a.flip, alpha: alpha * 0.07 * (i + 1), aura: false, noBadge: true }); });
        if (a.twirl) { const u = (clock - a.twirl.t0) / a.twirl.dur; if (u >= 1) a.twirl = null; else { const c = Math.cos(u * Math.PI * 2); sx *= (c < 0 ? -1 : 1) * Math.max(0.15, Math.abs(c)); } }
        drawPiece(a.piece, a.x + ox, a.y - hop + oy, Object.assign({ anim: frameOf(a), flip: a.flip, alpha, scale: a.scale, sx, sy, flash: fl }, !LAY && MJ.GFX4 && MJ.GFX4.look(self, S, a.x + ox, a.y + oy, hop, cell, now)));   // v4.57 실루엣 그림자·조명
        if (st3) g.restore();
      }
    });

    if (bounce.size) for (const [bi, b] of bounce) if (now - b.t0 > 420) bounce.delete(bi);   // 자리를 떠난 기물의 들썩임 표시 정리
    drawShards(dt);   // v4.52 산산조각 (판 선 위, 서 있는 기물 아래)
    if (ly) g = G0;
    standing(S, now, ly);
    if (!LAY && now < ghostT && canvas.width > 2 && canvas.height > 2) {   // v4.27 이중상: 화면을 좌우로 살짝 겹쳐 그려 충격감 (짧게, 기물·선을 가리지 않음)
      const k = (ghostT - now) / 200, off = Math.round(cell * 0.09 * k * ghostK * dpr) + 1;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 * Math.min(1, k);
      g.drawImage(canvas, off, 0); g.drawImage(canvas, -off, 0); g.restore();
    }
    // v4.11 위아래 검은 띠(필살기 때만, 확대된 화면 가장자리) · 필살기 컷인
    if (lb > 0.02 || cutin) {
      g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (lb > 0.02 && !LAY) { const bh = H * 0.045 * lb; g.fillStyle = 'rgba(0,0,0,.9)'; g.fillRect(0, 0, W, bh); g.fillRect(0, H - bh, W, bh); }
      if (cutin) drawCutIn(now);
      g.restore();
    }
  }
  /* v4.72 달리는 반대쪽으로 스치는 바람 줄기 (굵기 세 묶음, 한 번에 그림) */
  function drawWind(now) {
    const L = Math.hypot(W, H), k = Math.min(1, (now - wind.t) / 160); g.save(); g.translate(W / 2, H / 2); g.rotate(wind.a); g.lineCap = 'round'; g.strokeStyle = '#ffffff';
    for (let b = 0; b < 3; b++) { g.globalAlpha = [0.2, 0.32, 0.5][b] * k; g.lineWidth = [5, 2.6, 1.4][b]; g.beginPath(); for (let i = b; i < 30; i += 3) { const y = (((i * 73.13) % 97) / 97 - 0.5) * L, sp = 2.2 + ((i * 37) % 11) / 6, x = L * 0.6 - ((now * sp + i * 331) % (L * 1.3)), len = L * (0.12 + ((i * 17) % 7) / 45); if (Math.abs(y) < cell * 0.7) continue; g.moveTo(x, y); g.lineTo(x + len, y); } g.stroke(); }
    g.restore();
  }
  /* 집중선: 확대 중심에서 바깥으로 뻗는 흰 선 (화면 가장자리 쪽만) */
  function drawSpeedLines(k, now) {
    const c0x = cine ? cine.x : W / 2, c0y = cine ? cine.y : H / 2, R0 = Math.min(W, H) * 0.38, R1 = Math.hypot(W, H);
    g.save(); g.globalAlpha = 0.5 * k; g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    const seed = Math.floor(now / 50); g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < 46; i += MJ.LITE ? 2 : 1) {
      const r = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453, f = r - Math.floor(r);
      const a = (i / 46) * Math.PI * 2 + f * 0.12, r0 = R0 * (0.85 + f * 0.5);
      g.moveTo(c0x + Math.cos(a) * r0, c0y + Math.sin(a) * r0); g.lineTo(c0x + Math.cos(a) * R1, c0y + Math.sin(a) * R1);
    }
    g.stroke();   // v4.67 선을 모아 한 번에
    g.restore();
  }
  /* 필살기 컷인: 기준 포즈를 크게, 사선 띠 위로 화면을 가로지름 */
  function drawCutIn(now) {
    const c = cutin, u = (now - c.t0) / c.dur;
    if (u >= 1) { cutin = null; return; }
    const p = c.piece, col = auraOf(p.s), ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
    const inn = ease(u / 0.2), out = u > 0.8 ? ease((u - 0.8) / 0.2) : 0;
    const bh = Math.min(H * 0.36, W * 0.6), h2 = bh / 2 * inn * (1 - out);
    g.translate(W / 2, H / 2); g.rotate(-0.12); g.translate(-W / 2, -H / 2);
    const y0 = H / 2 - h2, y1 = H / 2 + h2;
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, 'rgba(10,8,20,.92)'); gr.addColorStop(0.5, col); gr.addColorStop(1, 'rgba(10,8,20,.92)');
    g.fillStyle = gr; g.fillRect(-W, y0, W * 3, y1 - y0);
    g.save(); g.beginPath(); g.rect(-W, y0, W * 3, y1 - y0); g.clip();
    g.globalAlpha = 0.35; g.strokeStyle = '#ffffff';
    for (let i = 0; i < 14; i++) { const yy = y0 + (i + 0.5) / 14 * (y1 - y0), off = ((now / 2.2 + i * 97) % (W * 1.5)); g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(W * 1.2 - off, yy); g.lineTo(W * 1.2 - off + W * 0.25, yy); g.stroke(); }
    g.globalAlpha = 1;
    const px = W * 0.3 - (1 - inn) * W * 0.7 + out * W * 1.3;
    const sc = bh * 0.95 / (radius(p) * 4.4);
    drawPiece(p, px, H / 2 + bh * 0.08, { anim: c.anim, scale: sc, flip: false, aura: false, noCache: true });
    const tx = W * 0.7 + (1 - inn) * W * 0.5 - out * W * 1.2, fs = bh * 0.24;
    g.font = `900 ${fs}px "Black Han Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = fs * 0.14; g.strokeStyle = 'rgba(0,0,0,.75)'; g.fillStyle = '#fff3b0';
    g.strokeText('필살기!', tx, H / 2 - fs * 0.35); g.fillText('필살기!', tx, H / 2 - fs * 0.35);
    const nm = MJ.pieceName ? MJ.pieceName(p.s, p.t) : '';
    if (nm) { g.font = `900 ${fs * 0.5}px "Black Han Sans", sans-serif`; g.lineWidth = fs * 0.08; g.fillStyle = '#ffffff'; g.strokeText(nm, tx, H / 2 + fs * 0.55); g.fillText(nm, tx, H / 2 + fs * 0.55); }
    g.restore();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-W, y0); g.lineTo(W * 2, y0); g.moveTo(-W, y1); g.lineTo(W * 2, y1); g.stroke();
  }
  requestAnimationFrame(frame);
};
