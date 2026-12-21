/* =========================================================
 * v4.56 살아 있는 배경 (MJ.Backdrop) · 제목 글자 (MJ.LogoArt)
 *  배경: 메인 그림 한 장을 그래픽 카드로 그리면서 깃발 펄럭임 · 골짜기 안개 · 달빛 줄기 · 시간대 색(새벽·아침·낮·노을·밤)을 한 번에 처리
 *        첫 화면·메뉴가 떠 있을 때만 초당 30장. 그래픽 카드를 못 쓰면 예전처럼 그림만 보임. 설정 liveBg
 *  제목: 글자 모양에서 빗면·두께·반사를 한 번만 계산해 금(제목)·분홍 옥(미니) 질감으로 만듦
 * ========================================================= */
MJ.Backdrop = (function () {
  const ART = {   // 그림 위 자리 (0~1): 달, 깃발 두 개 [왼, 위, 오른, 아래], 안개 높이, 지평선
    wide: { src: 'assets/images/ui/main_wide.webp', iw: 1920, ih: 1080, moon: [0.245, 0.115], fa: [0.082, 0.20, 0.19, 0.55], fb: [0.828, 0.20, 0.96, 0.52], fog: 0.5, hor: 0.47 },
    tall: { src: 'assets/images/ui/main_tall.webp', iw: 1080, ih: 1920, moon: [0.757, 0.103], fa: [0.055, 0.262, 0.25, 0.475], fb: [0.83, 0.29, 1.0, 0.495], fog: 0.455, hor: 0.4 },
  };
  /* 시간대: 곱하는 색 · 하늘 위쪽 빛 · 지평선 빛 · 안개 세기 */
  const TIME = {
    night: { m: [1.06, 1.06, 1.1], t: [0, 0, 0.02], h: [0, 0.01, 0.03], f: 0.8 }, dawn: { m: [1.18, 1.08, 1.2], t: [0.08, 0.1, 0.25], h: [0.46, 0.24, 0.26], f: 1.25 },
    morning: { m: [1.5, 1.42, 1.32], t: [0.16, 0.28, 0.42], h: [0.6, 0.47, 0.32], f: 0.9 }, day: { m: [1.7, 1.75, 1.8], t: [0.18, 0.36, 0.56], h: [0.44, 0.54, 0.6], f: 0.55 },
    dusk: { m: [1.3, 1.05, 1.0], t: [0.16, 0.06, 0.22], h: [0.68, 0.27, 0.1], f: 0.9 },
  };
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D im,nz;uniform vec2 R,O,S,moon;uniform vec4 fa,fb;uniform float T,fog,hor,fk;uniform vec3 M,U,H;
float n(vec2 p){return texture2D(nz,p).r;}
float box(vec2 q,vec4 b){vec2 e=vec2(.028,.03);vec2 a=smoothstep(b.xy-e*.2,b.xy+e,q)*(1.-smoothstep(b.zw-e*.3,b.zw+e*.6,q));return a.x*a.y;}
void main(){vec2 q=(v*R-O)/S;float ar=S.x/S.y;
 // 깃발: 위(가로대)는 고정, 아래로 갈수록 크게 펄럭임
 float A=box(q,fa),B=box(q,fb),ka=clamp((q.y-fa.y)/(fa.w-fa.y),0.,1.),kb=clamp((q.y-fb.y)/(fb.w-fb.y),0.,1.);
 float wa=sin(T*1.9-q.y*34.+q.x*22.)+.5*sin(T*3.1-q.y*61.),wb=sin(T*2.1-q.y*31.-q.x*24.+1.7)+.5*sin(T*3.4-q.y*57.);
 vec2 d=vec2(A*ka*wa+B*kb*wb,(A*ka*wa+B*kb*wb)*.35)*vec2(.0062/ar*1.2,.0045);
 vec3 c=texture2D(im,clamp(q+d,.001,.999)).rgb;c*=1.+.16*(A*ka*wa+B*kb*wb);
 float l=dot(c,vec3(.3,.55,.15)),open=smoothstep(.012,.085,l);
 // 시간대 색: 어두운 실루엣은 남기고 하늘·안개만 물듦
 c*=M;float up=1.-smoothstep(hor*.2,hor*1.15,q.y),ho=exp(-pow((q.y-hor)/(hor*.42),2.));vec3 g=(U*up+H*ho)*open;c=1.-(1.-min(c,1.))*(1.-g);
 // 달빛 줄기: 달에서 아래로 퍼지는 빛이 천천히 일렁임
 vec2 r=(q-moon)*vec2(ar,1.);float a=atan(r.x,r.y),di=length(r),ray=n(vec2(a*.55+.5,T*.012))*n(vec2(a*1.3-T*.006,.37));
 float night=1.-clamp((M.x-1.)*1.2,0.,.85);c+=vec3(.55,.68,.95)*ray*smoothstep(1.35,.0,abs(a))*smoothstep(.95,.05,di)*smoothstep(.05,.14,di)*.62*night;
 c+=vec3(.6,.7,.95)*exp(-di*9.)*(.10+.05*sin(T*.7))*night;
 // 안개: 두 겹이 다른 빠르기로 흐름 (왼쪽 청록 · 오른쪽 붉은 기운)
 float f=n(q*vec2(ar*.9,1.7)+vec2(T*.0085,0.))*.6+n(q*vec2(ar*2.,3.6)+vec2(-T*.014,T*.004))*.4;f=smoothstep(.36,.8,f);
 float band=exp(-pow((q.y-fog)/.085,2.))+.38*exp(-pow((q.y-.86)/.1,2.));vec3 fc=mix(vec3(.30,.62,.66),vec3(.66,.34,.36),smoothstep(.2,.85,q.x))*.8+H*.35+U*.25;
 c=mix(c,fc,clamp(f*band*.42*fk,0.,.6));gl_FragColor=vec4(c,1.);}`;
  let gl = null, cv = null, dead = false, u = {}, tx = {}, cur = null, last = 0, host = null, tone = null, t0 = performance.now();
  const on = () => !dead && MJ.Store.get().settings.liveBg !== false;
  function init() {
    try {
      cv = document.createElement('canvas'); cv.className = 'live-bg'; gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false }); if (!gl) throw 0;
      const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw 0; gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      ['im', 'nz', 'R', 'O', 'S', 'moon', 'fa', 'fb', 'T', 'fog', 'hor', 'fk', 'M', 'U', 'H'].forEach(k => { u[k] = gl.getUniformLocation(p, k); });
      // 이어 붙여도 티 나지 않는 구름 무늬 128x128
      const N = 128, d = new Uint8Array(N * N), G = {}; let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const oct = [[4, 0.5], [8, 0.27], [16, 0.15], [32, 0.08]]; oct.forEach(([n]) => { G[n] = Array.from({ length: n * n }, rnd); });
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; oct.forEach(([n, k]) => { const X = x / N * n, Y = y / N * n, i = X | 0, j = Y | 0, f = X - i, g = Y - j, a1 = f * f * (3 - 2 * f), b1 = g * g * (3 - 2 * g), q = (p1, q1) => G[n][(q1 % n) * n + p1 % n]; s += k * ((q(i, j) * (1 - a1) + q(i + 1, j) * a1) * (1 - b1) + (q(i, j + 1) * (1 - a1) + q(i + 1, j + 1) * a1) * b1); }); d[y * N + x] = Math.max(0, Math.min(255, (s - 0.5) * 1.5 * 255 + 128)); }
      gl.activeTexture(gl.TEXTURE1); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, N, N, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, d); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]].forEach(e => gl.texParameteri(gl.TEXTURE_2D, e[0], e[1])); gl.uniform1i(u.nz, 1); gl.uniform1i(u.im, 0);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); off(); dead = true; });
    } catch (e) { dead = true; gl = null; }
  }
  function off() { if (host) host.classList.remove('gl-bg'); if (cv && cv.parentNode) cv.remove(); host = null; }
  function load(k) {
    if (tx[k]) return tx[k]; const o = tx[k] = { ok: false, tex: null }, im = new Image();
    im.onload = () => { const go = b => { if (!gl) return; o.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(e => gl.texParameteri(gl.TEXTURE_2D, e[0], e[1])); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, b); o.ok = true; cur = null; } catch (e) { dead = true; off(); } if (b.close) b.close(); }; window.createImageBitmap ? createImageBitmap(im).then(go, () => go(im)) : go(im); };
    im.onerror = () => { dead = true; off(); }; im.src = ART[k].src; return o;
  }
  /* scene.js 가 무대를 그릴 때마다 부름 */
  function draw(sec, W, H, now, tilt) {
    if (!sec.classList.contains('duo-img')) return; if (!on()) { if (host) off(); return; } if (now - last < 30) return; if (!gl) { init(); if (dead) return; }
    const k = W >= H ? 'wide' : 'tall', I = ART[k], X = load(k); if (!X.ok) return; last = now;
    if (host !== sec) { off(); host = sec; sec.insertBefore(cv, sec.firstChild); sec.classList.add('gl-bg'); }
    const d = Math.min(MJ.LITE ? 1.35 : 1.6, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); if (cur !== k) { cur = k; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, X.tex); }
    const T = (now - t0) / 1000, s = Math.max((W + 40) / I.iw, (H + 40) / I.ih) * (1.012 - 0.012 * Math.cos(T * 0.12)), sw = I.iw * s, sh = I.ih * s, shift = sec.id === 'scr-menu' && k === 'tall' ? -H * 0.06 : 0;
    gl.uniform2f(u.R, W, H); gl.uniform2f(u.S, sw, sh); gl.uniform2f(u.O, (W - sw) / 2 + tilt.x * 12, (H - sh) / 2 + shift + tilt.y * 7); gl.uniform2f(u.moon, I.moon[0], I.moon[1]); gl.uniform4f(u.fa, ...I.fa); gl.uniform4f(u.fb, ...I.fb); gl.uniform1f(u.T, T % 5000); gl.uniform1f(u.fog, I.fog); gl.uniform1f(u.hor, I.hor);
    const n = MJ.Festa && MJ.Festa.now(), G = TIME[n && n.time.id] || TIME.night; if (!tone) tone = JSON.parse(JSON.stringify(G)); ['m', 't', 'h'].forEach(q => { for (let i = 0; i < 3; i++) tone[q][i] += (G[q][i] - tone[q][i]) * 0.04; }); tone.f += (G.f - tone.f) * 0.04;
    gl.uniform3f(u.M, ...tone.m); gl.uniform3f(u.U, ...tone.t); gl.uniform3f(u.H, ...tone.h); gl.uniform1f(u.fk, tone.f); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { draw, active: sec => host === sec, light: () => tone, _info: () => ({ dead, on: !!host }) };
})();

MJ.LogoArt = (function () {
  const GOLD = { c: [[255, 250, 220], [255, 214, 110], [214, 138, 34], [255, 226, 150]], rim: '#4a1f06', wall: ['#5a2c08', '#a8641a'] }, ROSE = { c: [[255, 240, 246], [255, 158, 196], [226, 74, 130], [255, 196, 220]], rim: '#4a0a26', wall: ['#5e1034', '#b03a6e'] };
  function build(h) {
    const ow = h.offsetWidth, oh = h.offsetHeight; if (!ow || !oh) return; const cs = getComputedStyle(h), fs = parseFloat(cs.fontSize), key = ow + 'x' + oh + '|' + fs; if (h._art === key) return;
    const font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; if (document.fonts && !document.fonts.check(font, '미니의')) return;
    const hr = h.getBoundingClientRect(), z = hr.width / ow || 1, q = clampQ((devicePixelRatio || 1) * 1.25), pad = Math.ceil(fs * 0.22), W = Math.ceil((ow + pad * 2) * q), H = Math.ceil((oh + pad * 2) * q), ch = [];
    const mg = document.createElement('canvas').getContext('2d'); mg.font = font; const mt = mg.measureText('미'), as = mt.fontBoundingBoxAscent || fs * 0.88, de = mt.fontBoundingBoxDescent || fs * 0.2;
    const walk = (nd, mini) => nd.childNodes.forEach(e => { if (e.nodeType === 3) { for (let i = 0; i < e.length; i++) { if (!e.data[i].trim()) continue; const r = document.createRange(); r.setStart(e, i); r.setEnd(e, i + 1); const b = r.getBoundingClientRect(); ch.push({ s: e.data[i], x: (b.left - hr.left) / z + pad, y: (b.top - hr.top) / z + pad + (b.height / z) * as / (as + de), m: mini }); } } else if (e.nodeType === 1 && e.tagName !== 'CANVAS') walk(e, mini || e.classList.contains('mini')); }); walk(h, false); if (!ch.length) return;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.scale(q, q); g.font = font; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; return [c, g]; };
    const [out, og] = mk(), t = Math.max(2, fs * 0.075), n = Math.ceil(t * q);
    [[GOLD, false], [ROSE, true]].forEach(([M, mini]) => {
      const L = ch.filter(c => c.m === mini); if (!L.length) return; const [mc, m] = mk(); m.fillStyle = '#fff'; L.forEach(c => m.fillText(c.s, c.x, c.y));
      // 테두리 + 두께
      const [ec, e] = mk(); e.strokeStyle = M.rim; e.lineWidth = fs * 0.13; L.forEach(c => e.strokeText(c.s, c.x, c.y)); const [wc, w] = mk(); w.fillStyle = M.wall[0]; w.strokeStyle = M.wall[0]; w.lineWidth = fs * 0.05; L.forEach(c => { w.fillText(c.s, c.x, c.y); w.strokeText(c.s, c.x, c.y); }); w.globalCompositeOperation = 'source-atop'; const wg = w.createLinearGradient(0, 0, ow, 0); wg.addColorStop(0, M.wall[0]); wg.addColorStop(0.5, M.wall[1]); wg.addColorStop(1, M.wall[0]); w.fillStyle = wg; w.fillRect(0, 0, ow + pad * 2, oh + pad * 2);
      og.save(); og.setTransform(1, 0, 0, 1, 0, 0); for (let i = n; i >= 0; i--) og.drawImage(ec, 0, i); for (let i = n; i > 0; i--) og.drawImage(wc, 0, i * 0.8);
      // 글자 윗면: 가장자리 거리 → 빗면 → 빛
      const im = m.getImageData(0, 0, W, H), D = im.data, d = new Float32Array(W * H), bw = fs * q * 0.062; for (let k = 0; k < W * H; k++) d[k] = D[k * 4 + 3] > 127 ? 1e4 : 0;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (d[k]) d[k] = Math.min(d[k], d[k - 1] + 1, d[k - W] + 1, d[k - W - 1] + 1.414, d[k - W + 1] + 1.414); } for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const k = y * W + x; if (d[k]) d[k] = Math.min(d[k], d[k + 1] + 1, d[k + W] + 1, d[k + W + 1] + 1.414, d[k + W - 1] + 1.414); }
      const hf = k => { const v = 1 - Math.min(1, d[k] / bw); return bw * 0.9 * Math.sqrt(Math.max(0, 1 - v * v)); }, ys = [...new Set(L.map(c => Math.round(c.y)))];
      for (let y = 2; y < H - 2; y++) { const ly = ys.reduce((a, b) => (Math.abs(b - fs * 0.36 - y / q) < Math.abs(a - fs * 0.36 - y / q) ? b : a)), v = Math.max(0, Math.min(0.999, (y / q - (ly - fs * 0.8)) / (fs * 0.92))) * 3, i = v | 0, f = v - i, C = [0, 1, 2].map(j => M.c[i][j] * (1 - f) + M.c[i + 1][j] * f);
        for (let x = 2; x < W - 2; x++) { const k = y * W + x, a = k * 4; if (!D[a + 3]) continue; const nx = -(hf(k + 2) - hf(k - 2) + hf(k + 1) - hf(k - 1)) / 6, ny = -(hf(k + 2 * W) - hf(k - 2 * W) + hf(k + W) - hf(k - W)) / 6, l = 1 / Math.hypot(nx, ny, 1), df = (nx * -0.45 + ny * -0.62 + 0.64) * l / 0.64, sp = Math.pow(Math.max(0, (nx * -0.25 + ny * -0.36 + 0.9) * l), 30), eg = Math.min(1, Math.hypot(nx, ny)), br = Math.sin(x / q * 0.09 + y / q * 0.05) * 0.04, mu = 1 + (df - 1) * 0.62 + br, ad = sp * eg * 170; D[a] = C[0] * mu + ad; D[a + 1] = C[1] * mu + ad; D[a + 2] = C[2] * mu + ad * 0.9; } }
      m.putImageData(im, 0, 0); og.drawImage(mc, 0, 0); og.restore();
    });
    const old = h.querySelector('canvas.logo-art'); if (old) old.remove(); out.className = 'logo-art'; out.style.cssText = `left:${-pad}px;top:${-pad}px;width:${W / q}px;height:${H / q}px`; h.appendChild(out); h.classList.add('art'); h._art = key;
  }
  const clampQ = v => Math.max(2, Math.min(3, v));
  function all() { document.querySelectorAll('.logo h1').forEach(h => { try { build(h); } catch (e) {} }); }
  function init() { const go = () => setTimeout(all, 60); (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go); [900, 2500, 6000].forEach(t => setTimeout(all, t)); MJ.on('screen', n => { if (n === 'menu' || n === 'title') setTimeout(all, 700); }); MJ.on('resize', () => setTimeout(all, 200)); }
  return { init, all };
})();
