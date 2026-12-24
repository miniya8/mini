/* =========================================================
 * 장기알 그리기 — 이미지가 있으면 이미지, 없으면 코드로 그림
 * MJ.PieceArt.draw(ctx, x, y, radius, piece, opts)
 *   piece : {s, t}
 *   opts  : { skin, king, selected, alpha, glowPulse }
 * ========================================================= */
MJ.PieceArt = (function () {
  function shapePath(g, shape, r) {
    g.beginPath();
    switch (shape) {
      case 'circle': g.arc(0, 0, r, 0, Math.PI * 2); break;
      case 'square': g.rect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76); break;
      case 'rounded': roundRect(g, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.35); break;
      case 'hex': poly(g, 6, r, Math.PI / 6); break;
      case 'shield':
        g.moveTo(-r * 0.85, -r * 0.8); g.lineTo(r * 0.85, -r * 0.8); g.lineTo(r * 0.85, r * 0.1);
        g.quadraticCurveTo(r * 0.7, r * 0.75, 0, r); g.quadraticCurveTo(-r * 0.7, r * 0.75, -r * 0.85, r * 0.1);
        g.closePath(); break;
      default: poly(g, 8, r, Math.PI / 8);
    }
  }
  function poly(g, n, r, rot) {
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2;
      i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
  }
  function roundRect(g, x, y, w, h, r) {
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  /* ---------- 진영 오라 (한/초 구분) ----------
   * mode 'token' : 장기알 주위 진영색 링 + 은은한 빛
   * mode 'unit'  : 변신한 유닛 발밑 타원 빛  */
  /* v4.12: 오라를 미리 그린 그림으로 찍기 (매 프레임 흐림 그림자 계산을 없앰) — 밝기 5단계 */
  const auraCache = new Map();
  function aura(g, r, side, mode, pulse) {
    const lv = Math.round((pulse == null ? 0.5 : pulse) * 4), rr = Math.max(4, Math.round(r));
    const key = side + mode + rr + '|' + lv + '|' + (MJ.Style ? MJ.Style.ver() : 0) + (MJ.CONFIG.sides[side].aura || '');
    let c = auraCache.get(key);
    const S = rr * 4.4, Q = 2;
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = Math.ceil(S * Q);
      const x = c.getContext('2d'); x.scale(Q, Q); x.translate(S / 2, S / 2);
      auraRaw(x, rr, side, mode, lv / 4);
      auraCache.set(key, c);
      if (auraCache.size > 160) auraCache.delete(auraCache.keys().next().value);
    }
    const k = r / rr;
    if (mode === 'unit') {   // v4.70 발밑 빛은 납작한 타원뿐 → 그 둘레만 찍음 (빈 자리까지 칠하던 것의 6분의 1)
      const x0 = Math.max(0, Math.floor((S / 2 - rr * 1.36) * Q)), x1 = Math.min(c.width, Math.ceil((S / 2 + rr * 1.36) * Q)), y0 = Math.floor((S / 2 + rr * 0.48) * Q), y1 = Math.min(c.height, Math.ceil((S / 2 + rr * 1.42) * Q));
      g.drawImage(c, x0, y0, x1 - x0, y1 - y0, (x0 / Q - S / 2) * k, (y0 / Q - S / 2) * k, (x1 - x0) / Q * k, (y1 - y0) / Q * k); return;
    }
    g.drawImage(c, -S / 2 * k, -S / 2 * k, S * k, S * k);
  }
  function auraRaw(g, r, side, mode, pulse) {
    const A = MJ.CONFIG.aura, c = MJ.CONFIG.sides[side].aura || MJ.CONFIG.sides[side].color;
    const k = (A.strength || 1) * (0.75 + 0.25 * (pulse == null ? 0.5 : pulse));
    g.save();
    if (mode === 'token' && A.ring) {
      const gr = g.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.35);
      gr.addColorStop(0, hexA(c, 0.55 * k)); gr.addColorStop(1, hexA(c, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 1.35, 0, Math.PI * 2); g.fill();
      g.strokeStyle = hexA(c, 0.95); g.lineWidth = Math.max(2, r * 0.13);
      g.shadowColor = c; g.shadowBlur = r * 0.6 * k;
      g.beginPath(); g.arc(0, 0, r * 1.06, 0, Math.PI * 2); g.stroke();
    } else if (mode === 'unit' && A.ground) {
      g.translate(0, r * 0.95);
      g.scale(1, 0.32);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.25);
      gr.addColorStop(0, hexA(c, 0.85 * k)); gr.addColorStop(0.6, hexA(c, 0.35 * k)); gr.addColorStop(1, hexA(c, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 1.25, 0, Math.PI * 2); g.fill();
      g.strokeStyle = hexA(c, 0.9); g.lineWidth = Math.max(2, r * 0.09);
      g.beginPath(); g.arc(0, 0, r * 1.0, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  }
  /* 진영 표식 (작은 방패 + 초/한) */
  /* v4.12: 진영 표식도 미리 그려 두고 찍기 */
  const badgeCache = new Map();
  /* v4.61 진영 표시가 얼굴을 가리지 않게: 시트마다 대기 자세의 머리 높이를 한 번 재서 그 위에 둠 */
  const headY = new Map();
  function badgeY(sheet, sp, r, k) {
    let t = headY.get(sp.sheet);
    if (t === undefined) {
      t = null;
      try {
        const A = sp.anims.dance || sp.anims.move, w = 60, h = 50, c = document.createElement('canvas'); c.width = w; c.height = h;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(sheet, frameOf(A, 0) * sp.fw, A.row * sp.fh, sp.fw, sp.fh, 0, 0, w, h);
        const d = x.getImageData(0, 0, w, h).data;
        for (let y = 0; y < h && t === null; y++) { let n = 0; for (let i = 20; i < 40; i++) if (d[(y * w + i) * 4 + 3] > 120) n++; if (n >= 4) t = y / h; }   // 가운데(머리)만 봄 → 치켜든 무기는 빼고
      } catch (e) { t = null; }
      headY.set(sp.sheet, t);
    }
    if (t === null) return -r * 1.55;
    const top = (t - 0.5) * sp.frameH * k;
    return Math.max(-r * 2.75, Math.min(-r * 1.55, top - r * 0.5));   // 너무 멀리 뜨지 않게
  }
  function badge(g, x, y, br, side) {
    const bb = Math.max(4, Math.round(br)), key = side + bb + '|' + (MJ.Style ? MJ.Style.ver() : 0) + (MJ.CONFIG.sides[side].aura || ''), S = bb * 4, Q = 2;
    let c = badgeCache.get(key);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = Math.ceil(S * Q);
      const cx = c.getContext('2d'); cx.scale(Q, Q);
      badgeRaw(cx, S / 2, S / 2, bb, side);
      badgeCache.set(key, c);
      if (badgeCache.size > 40) badgeCache.delete(badgeCache.keys().next().value);
    }
    const k = br / bb;
    g.drawImage(c, x - S / 2 * k, y - S / 2 * k, S * k, S * k);
  }
  function badgeRaw(g, x, y, br, side) {
    const C = MJ.CONFIG.sides[side], T = C.token;
    g.save(); g.translate(x, y);
    g.shadowColor = C.aura; g.shadowBlur = br * 0.9;
    g.beginPath(); g.moveTo(0, br * 1.25); g.lineTo(-br * 0.95, br * 0.2); g.lineTo(-br * 0.95, -br); g.lineTo(br * 0.95, -br); g.lineTo(br * 0.95, br * 0.2); g.closePath();
    const gr = g.createLinearGradient(0, -br, 0, br); gr.addColorStop(0, T.face[0]); gr.addColorStop(1, T.face[1]);
    g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
    g.lineWidth = Math.max(1, br * 0.16); g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.font = `900 ${br * 1.15}px "Black Han Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(C.short, 0, -br * 0.05);
    g.restore();
  }
  function hexA(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/./g, x => x + x) : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
  }

  /* 왕 정의를 스킨 형태로 변환 */
  function kingAsSkin(king) {
    return { badge,
      shape: king.shape || 'octagon', face: king.colors.face, rim: king.colors.rim, rimWidth: 0.1, inner: true,
      glyphColor: king.colors.glyph, glow: king.colors.aura, font: '"Noto Serif KR", serif',
      image: king.piece, glyphs: null, isKing: true, sprite: king.sprite || null, id: king.id,
    };
  }

  function glyphOf(skin, piece, king) {
    if (skin.glyphForce) return (MJ.CONFIG.glyphSets[skin.glyphForce] || MJ.CONFIG.glyphSets.hanja)[piece.s][piece.t];
    if (piece.t === 'K' && king) return typeof king.glyph === 'object' ? (king.glyph[piece.s] || '王') : king.glyph;
    if (skin.glyphs && skin.glyphs[piece.s] && skin.glyphs[piece.s][piece.t]) return skin.glyphs[piece.s][piece.t];
    const set = MJ.CONFIG.glyphSets[skin.glyphSet || 'hanja'] || MJ.CONFIG.glyphSets.hanja;
    return set[piece.s][piece.t];
  }

  /* 스프라이트 프레임 + 진영색 외곽선 + 빛을 한 번만 그려 두고 재사용 (시트 원본 크기 기준) */
  const baked = new Map();
  // 시트 한 칸 그리기 (휴대폰은 오려 둔 그림으로)
  function blit(g, sheet, sp, row, f, x, y, w, h) {
    if (MJ.LITE) { const e = bakedFrame(sheet, sp, row, f, '', 0, 0, true, false), kx = w / sp.frameW, ky = h / sp.frameH; g.drawImage(e.c, x + (e.x - e.pad) * kx, y + (e.y - e.pad) * ky, (e.w + e.pad * 2) * kx, (e.h + e.pad * 2) * ky); }   // v4.69 탄환·폭발과 같은 그림을 함께 씀
    else g.drawImage(sheet, f * sp.fw, row * sp.fh, sp.fw, sp.fh, x, y, w, h);
  }
  // 빛 번짐: 휴대폰은 shadowBlur(아주 느림) 대신 작게 줄인 실루엣을 키워서 번지게 함
  let tiny = null;
  function softGlow(x, sheet, sp, row, f, pad, color, bS, q) {
    const d = Math.max(3, Math.min(10, bS * q * 0.55)), w = Math.max(2, Math.round(sp.fw / d)), h = Math.max(2, Math.round(sp.fh / d));
    tiny = tiny || document.createElement('canvas'); tiny.width = w + 4; tiny.height = h + 4;
    const t = tiny.getContext('2d'); t.clearRect(0, 0, w + 4, h + 4); t.globalCompositeOperation = 'source-over';
    t.drawImage(sheet, f * sp.fw, row * sp.fh, sp.fw, sp.fh, 2, 2, w, h);
    t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, w + 4, h + 4);
    const sx = sp.frameW / w, sy = sp.frameH / h, gw = (w + 4) * sx, gh = (h + 4) * sy;
    x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'low'; x.globalAlpha = 0.85;
    x.drawImage(tiny, pad - 2 * sx, pad - 2 * sy, gw, gh); x.globalAlpha = 0.5; x.drawImage(tiny, pad - 2 * sx - bS * 0.25, pad - 2 * sy - bS * 0.25, gw + bS * 0.5, gh + bS * 0.5);
    x.restore();
  }
  // 다음 칸들을 쉬는 틈에 미리 구워 둠 (공격 동작 중간에 처음 보는 칸을 굽느라 멈칫하지 않게)
  const warmQ = []; let warmOn = false;
  function warm() {
    const t0 = performance.now();
    while (warmQ.length && performance.now() - t0 < 4) { const a = warmQ.shift(); try { bakedFrame.apply(null, a); } catch (e) {} }
    if (warmQ.length) setTimeout(warm, 30); else warmOn = false;
  }
  /* v4.60 기물 고화질: PC·큰 화면에서는 시트 칸(240x200)을 1.3배 넘게 키워 그려 흐릿했음
     → 칸을 2배로 부드럽게 키우며(3차 보간) 윤곽만 또렷하게 한 그림을 한 번 만들어 구워 둠. WebGL 이 없거나 느린 기기면 예전 방식 */
  const HD = (() => {
    let gl = null, cv = null, prog = null, bad = false, src = null, uS, uA;
    const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const FS = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform float k;vec4 w(float x){float a=x*x,b=a*x;return vec4(-.5*b+a-.5*x,1.5*b-2.5*a+1.,-1.5*b+2.*a+.5*x,.5*b-.5*a);}'
      + 'vec4 T(vec2 c){return texture2D(t,(c+.5)/s);}void main(){vec2 p=v*s-.5,f=fract(p),b=floor(p);vec4 X=w(f.x),Y=w(f.y),o=vec4(0.),lo=vec4(1.),hi=vec4(0.),m=vec4(0.),G=vec4(0.);float gw=0.,l4=1.,h4=0.;'
      + 'for(int j=0;j<4;j++){float yy=j==0?Y.x:j==1?Y.y:j==2?Y.z:Y.w;for(int i=0;i<4;i++){float xx=i==0?X.x:i==1?X.y:i==2?X.z:X.w;vec4 q=T(b+vec2(float(i)-1.,float(j)-1.));o+=q*xx*yy;m+=q*.0625;vec2 dd=vec2(float(i)-1.,float(j)-1.)-f;float ww=exp(-dot(dd,dd)*.85);G+=q*ww;gw+=ww;l4=min(l4,q.a);h4=max(h4,q.a);if(i>0&&i<3&&j>0&&j<3){lo=min(lo,q);hi=max(hi,q);}}}'
      + 'vec4 r=o+(o-m)*k;vec4 e=(hi-lo)*.14;r=clamp(r,max(lo-e,0.),min(hi+e,1.));G/=gw;float ed=smoothstep(.45,.85,h4-l4),a=mix(r.a,max(smoothstep(.2,.8,G.a),smoothstep(.9,1.,r.a)*.35),ed);vec3 c1=r.rgb/max(r.a,.02),c2=G.rgb/max(G.a,.02);r.rgb=mix(c2,c1,smoothstep(.35,.8,r.a))*a;gl_FragColor=vec4(min(r.rgb,vec3(a)),a);}';
    function init() {
      try {
        cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) { bad = true; return; }
        const sh = (ty, tx) => { const o = gl.createShader(ty); gl.shaderSource(o, tx); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(lc); gl.vertexAttribPointer(lc, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); uS = gl.getUniformLocation(prog, 's'); uA = gl.getUniformLocation(prog, 'k'); src = document.createElement('canvas');
        cv.addEventListener('webglcontextlost', () => { bad = true; });
      } catch (e) { bad = true; console.warn('hd', e); }
    }
    return {
      on(scale) { if (bad || (MJ.LITE && !MJ.hdForce) || scale < 1.2) return false; const S = MJ.Store.get().settings; return S.pieceHD !== false && S.gfx !== 'normal'; },
      up(sheet, sx, sy, w, h) {
        if (!gl && !bad) init(); if (bad) return null;
        try {
          if (src.width !== w || src.height !== h) { src.width = w; src.height = h; } const x = src.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(sheet, sx, sy, w, h, 0, 0, w, h);
          if (cv.width !== w * 2 || cv.height !== h * 2) { cv.width = w * 2; cv.height = h * 2; } gl.viewport(0, 0, w * 2, h * 2);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.uniform2f(uS, w, h); gl.uniform1f(uA, 0.55); gl.drawArrays(gl.TRIANGLES, 0, 3); return bad ? null : cv;
        } catch (e) { bad = true; return null; }
      },
    };
  })();
  let hdN = 0;
  /* v4.68 시트마다 칸별 '그림이 있는 자리'를 한 번 재 둠 → 구운 그림에서 투명한 둘레를 잘라 메모리·칠하는 넓이를 줄임 (보이는 모습은 같음) */
  const boxes = new Map(), U = 10;   // 단위 10 (시트를 0.8배로 들고 있어도 픽셀이 딱 맞는 단위)
  function scan(sheet, sp) {
    let B = boxes.get(sp.sheet); if (B !== undefined) return B; B = null;
    try {
      const cw = 30, ch = 25, nc = Math.round(sheet.width / sp.fw), nr = Math.round(sheet.height / sp.fh), c = document.createElement('canvas'); c.width = nc * cw; c.height = nr * ch;
      const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'medium'; x.drawImage(sheet, 0, 0, nc * sp.fw, nr * sp.fh, 0, 0, c.width, c.height);
      const d = x.getImageData(0, 0, c.width, c.height).data, dn = v => Math.floor(v / U) * U, upp = v => Math.ceil(v / U) * U; B = [];
      for (let r = 0; r < nr; r++) for (let f = 0; f < nc; f++) {
        let x0 = cw, x1 = -1, y0 = ch, y1 = -1;
        for (let y = 0; y < ch; y++) for (let i = 0, k = ((r * ch + y) * c.width + f * cw) * 4 + 3; i < cw; i++, k += 4) if (d[k]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) { B.push([0, 0, U, U]); continue; }
        const l = Math.max(0, dn((x0 - 1) * sp.frameW / cw)), t = Math.max(0, dn((y0 - 1) * sp.frameH / ch)); B.push([l, t, Math.min(sp.frameW, upp((x1 + 2) * sp.frameW / cw)) - l, Math.min(sp.frameH, upp((y1 + 2) * sp.frameH / ch)) - t]);
      }
      B.nc = nc;
    } catch (e) { B = null; }
    boxes.set(sp.sheet, B); return B;
  }
  const BIGMEM = (navigator.deviceMemory || 4) >= 8, BAKE_CAP = MJ.LITE ? (BIGMEM ? 220e6 : 60e6) : 320e6; let bakeB = 0;   // 메모리가 넉넉한 폰(폴드7 등)은 한 판에 쓰는 동작을 모두 쥐고 있음
  function drop(k0) { const o = baked.get(k0); if (!o) return; if (o.hd) hdN--; bakeB -= o.b; baked.delete(k0); }
  /* v4.81 이번 판에 안 나오는 시트의 구운 칸은 놓아 줌 */
  function forget(keep) { warmQ.length = 0; [...baked.keys()].forEach(k => { if (!keep.has(k.slice(0, k.indexOf('|')))) drop(k); }); [...boxes.keys()].forEach(k => { if (!keep.has(k)) boxes.delete(k); }); }
  function bakedFrame(sheet, sp, row, f, color, dS, bS, noWarm, hd) {
    dS = Math.round(dS * 2) / 2; bS = Math.round(bS); if (!dS && !bS) color = '';   // 외곽선·빛이 없으면 진영 색과 상관없음 → 두 진영이 한 장을 같이 씀
    const key = sp.sheet + '|' + row + '|' + f + '|' + color + '|' + dS + '|' + bS + (hd ? '|H' : '');
    let e = baked.get(key);
    if (e) { baked.delete(key); baked.set(key, e); return e; }   // 최근 사용으로 갱신
    if (MJ.LITE && !noWarm) {   // 같은 줄의 나머지 칸 예약
      const A = Object.values(sp.anims).find(a => a.row === row && (a.map ? a.map.includes(f) : f < a.n)), n = A ? A.n : 0, i0 = A && A.map ? A.map.indexOf(f) : f;
      for (let i = 1; i < n && warmQ.length < 40; i++) warmQ.push([sheet, sp, row, frameOf(A, (i0 + i) % n), color, dS, bS, true]);
      if (!warmOn && warmQ.length) { warmOn = true; setTimeout(warm, 40); }
    }
    const pad = Math.ceil((dS + bS * 1.6 + 2) / 5) * 5, up = hd ? HD.up(sheet, f * sp.fw, row * sp.fh, sp.fw, sp.fh) : null, q = sp.fw / sp.frameW * (up ? 2 : 1), BX = up ? null : boxes.get(sp.sheet), bx = (BX && BX[row * BX.nc + f]) || [0, 0, sp.frameW, sp.frameH], z = sp.fw / sp.frameW, W = bx[2] + pad * 2, H = bx[3] + pad * 2;   // v4.45 시트를 줄여 들고 있으면 구운 그림도 같은 배율 (번짐·메모리 줄임)
    const c = document.createElement('canvas'); c.width = Math.round(W * q); c.height = Math.round(H * q);
    const x = c.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0);
    const one = () => (up ? x.drawImage(up, pad, pad, sp.frameW, sp.frameH) : x.drawImage(sheet, f * sp.fw + bx[0] * z, row * sp.fh + bx[1] * z, bx[2] * z, bx[3] * z, pad, pad, bx[2], bx[3]));
    if (dS > 0) {
      x.shadowColor = color; x.shadowBlur = 0;
      const dg = dS * 0.71; for (const [ox, oy] of up ? [[dS, 0], [dg, dg], [0, dS], [-dg, dg], [-dS, 0], [-dg, -dg], [0, -dS], [dg, -dg]] : [[dS, 0], [-dS, 0], [0, dS], [0, -dS]]) { x.shadowOffsetX = ox * q; x.shadowOffsetY = oy * q; one(); }
      x.shadowOffsetX = 0; x.shadowOffsetY = 0;
    }
    if (bS > 0 && MJ.LITE) { x.shadowColor = 'transparent'; x.save(); x.translate(-bx[0], -bx[1]); softGlow(x, sheet, sp, row, f, pad, color, bS, q); x.restore(); }
    else if (bS > 0) { x.shadowColor = color; x.shadowBlur = bS * q; }
    one();
    e = { c, pad, hd: !!up, x: bx[0], y: bx[1], w: bx[2], h: bx[3], b: c.width * c.height * 4 }; bakeB += e.b;
    baked.set(key, e); if (up) hdN++;
    while ((bakeB > BAKE_CAP && baked.size > 60) || hdN > 150) drop(baked.keys().next().value);   // 고화질 그림은 4배 커서 150장까지만   // 휴대폰 메모리 (한 장 ≈ 0.25MB)
    return e;
  }

  /* v4.41.1 실제로 그릴 칸 (map: 잘린 칸을 옆 칸으로 바꿈) · 장기알 칸인지 */
  function frameOf(A, fi) { const f = Math.max(0, Math.min(A.n - 1, fi | 0)); return A.map ? A.map[f] : f; }
  function isTokenFrame(sp, an, f) { const TF = sp.tokenFrames || { transform: [0], revert: [2, 3, 4, 5] }; return !!(TF[an] && TF[an].includes(f)); }
  /* v4.52 장기알 재질 무늬: 회색 기준 결 그림 (soft-light 로 얹어 색은 그대로, 결만 보임) — 한 번만 만듦 */
  let grainC = null;
  const FX2 = () => { const s = MJ.Store && MJ.Store.get().settings; return !s || s.vfx !== false; };
  function grainTex() {
    if (grainC) return grainC;
    const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const ph = []; for (let i = 0; i < 6; i++) ph.push(rnd() * 6.28);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N - 0.35, v = y / N - 0.6, rr = Math.hypot(u * 1.0, v * 2.2) * 26 + Math.sin(x * 0.09 + ph[0]) * 1.6 + Math.sin(y * 0.05 + ph[1]) * 2.2;
      const ring = 0.5 + 0.5 * Math.sin(rr), fine = 0.5 + 0.5 * Math.sin(x * 0.9 + Math.sin(y * 0.13 + ph[2]) * 3), n = rnd();
      const val = 128 + (ring - 0.5) * 46 + (fine - 0.5) * 14 + (n - 0.5) * 18;
      const k = (y * N + x) * 4; d[k] = d[k + 1] = d[k + 2] = Math.max(0, Math.min(255, val)); d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); grainC = c; return c;
  }
  const put = (g, fc, dw, dh, k) => g.drawImage(fc.c, -dw / 2 + (fc.x - fc.pad) * k, -dh / 2 + (fc.y - fc.pad) * k, (fc.w + fc.pad * 2) * k, (fc.h + fc.pad * 2) * k);
  const NOBODY = ['transform', 'revert', 'death', 'proj', 'proj2'];
  /* 외곽선 굵기·빛 크기 (그릴 때와 미리 구울 때가 꼭 같아야 해서 한 곳에서 계산) */
  function edge(r, k, body, isToken, au, sel) {
    return [body && (MJ.CONFIG.team || {}).unitOutline ? Math.max(1.5, r * 0.07) / k : 0, sel ? r * 0.7 / k : au && MJ.CONFIG.aura.outline ? r * (isToken ? 0.25 : 0.45) / k : 0];
  }
  /* v4.68 변신 첫 칸·복귀 끝 칸의 장기알: 매 장면 번짐 그림자로 새로 그리던 것 → 한 번 그려 두고 찍음 */
  const toks = new Map();
  function tokenPic(g, x, y, r, piece, o, king) {
    if (!o.anim || o.selected || o.glowPulse == null || (king && king.special)) return false;
    const rr = Math.round(r * 2) / 2, id = s => (s ? s.id : ''), key = [piece.s, piece.t, id(o.skin), id(king), rr, o.aura === false ? 0 : 1, MJ.Style ? MJ.Style.ver() : 0].join('|');
    let c = toks.get(key); const S = rr * 5, Q = 2;
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = Math.ceil(S * Q); const t = c.getContext('2d'); t.scale(Q, Q);
      draw(t, S / 2, S / 2, rr, piece, { skin: o.skin, king: o.king, tokenSkin: o.tokenSkin, anim: o.anim, aura: o.aura, glowPulse: 0.5, noSprite: true });
      toks.set(key, c); if (toks.size > 48) toks.delete(toks.keys().next().value);
    }
    g.save(); g.translate(x, y); if (o.alpha != null) g.globalAlpha = o.alpha; if (o.rotate) g.rotate(o.rotate); if (o.scale) g.scale(o.scale, o.scale);
    if ((o.sx && o.sx !== 1) || (o.sy && o.sy !== 1)) { g.translate(0, r * 0.95); g.scale(o.sx || 1, o.sy || 1); g.translate(0, -r * 0.95); }
    const z = S * r / rr; g.drawImage(c, -z / 2, -z / 2, z, z); g.restore(); return true;
  }
  /* v4.68 한 판에 나올 동작을 시작 연출 동안 모두 미리 구워 둠.
     list = [{ skin, king, piece, r }] · idle() 이 true 일 때만 조금씩 (한 번에 4ms) → 대국 중에는 구워 둔 그림을 찍기만 함 */
  const FIRST = ['transform', 'move', 'revert', 'attack', 'ranged', 'ult', 'hit', 'death', 'proj', 'proj2', 'boom', 'boom2', 'boom3', 'trail'], LATER = ['awake', 'batk', 'bidle', 'datk', 'calm'];   // 춤·도발처럼 가끔 나오는 것은 그때 (메모리 절약)
  let preN = 0; const preInfo = { left: 0, made: 0 };
  function prebake(list, idle, end) {
    const me = ++preN, jobs = [], seen = new Set(), au = MJ.Store.get().settings.aura !== false; preInfo.left = preInfo.made = 0;
    const its = list.map(it => { const king = it.piece.t === 'K' ? it.king : null, sk = king ? kingAsSkin(king) : it.skin, sp = sk && sk.sprite ? MJ.spriteFor(sk.sprite, it.piece.s, it.piece.t) : null; return sp ? Object.assign({ sp }, it) : null; }).filter(Boolean);
    const add = (it, names) => names.forEach(an => {
      const { sp, r, piece } = it, A = sp.anims[an]; if (!A) return; const S = MJ.CONFIG.sides[piece.s], sc = S.aura || S.color, fly = /^(proj|boom|trail)/.test(an);
      for (let i = 0; i < A.n; i++) {
        const f = frameOf(A, i), tk = isTokenFrame(sp, an, f); if (tk && sp.tokenCode) continue;
        const k = (r * 2 * 1.04) / sp.tokenDiam * (tk ? 1 : (MJ.CONFIG.unitScale || 1)), a = au && !fly, [dS, bS] = edge(r, k, !tk && !NOBODY.includes(an) && a, tk, a), z0 = !Math.round(dS * 2) && !Math.round(bS), key = [sp.sheet, A.row, f, z0 ? '' : sc, Math.round(dS * 2), Math.round(bS)].join('|');
        if (!seen.has(key)) { seen.add(key); jobs.push(() => { const sh = MJ.Assets.img(sp.sheet); if (sh && bakeB < BAKE_CAP * 0.88) { bakedFrame(sh, sp, A.row, f, sc, dS, bS, true, false); preInfo.made++; } }); }
        if (an === 'hit') jobs.push(() => { const sh = MJ.Assets.img(sp.sheet); if (sh) bakedFrame(sh, sp, A.row, f, '', 0, 0, true, false); });   // 맞는 순간 번쩍임에 쓰는 칸
      }
    });
    its.forEach(it => { jobs.push(() => { const sh = MJ.Assets.img(it.sp.sheet); if (sh) { scan(sh, it.sp); const sp = it.sp, k = (it.r * 2 * 1.04) / sp.tokenDiam * (MJ.CONFIG.unitScale || 1); badgeY(sh, sp, it.r, k); } });
      jobs.push(() => {   // 발밑 빛 5단계 · 머리 위 표식 · 변신 첫 칸 장기알
        const t = document.createElement('canvas').getContext('2d'), { r, piece } = it; if (au) { for (let i = 0; i < 5; i++) aura(t, r, piece.s, 'unit', i / 4); badge(t, 0, 0, Math.max(7, r * 0.55), piece.s); }
        const king = piece.t === 'K' ? it.king : null, an = it.sp.tokenCode && Object.keys(it.sp.anims).find(n => isTokenFrame(it.sp, n, frameOf(it.sp.anims[n], 0))); if (an) tokenPic(t, 0, 0, r, piece, { skin: it.skin, king: it.king, tokenSkin: it.tokenSkin, anim: [an, 0], aura: au, glowPulse: 0.5 }, king);
      }); add(it, FIRST); });
    its.forEach(it => (it.sp.preFlat || []).forEach(an => { const sp = it.sp, A = sp.anims[an]; if (A) for (let i = 0; i < A.n; i++) jobs.push(() => { const sh = MJ.Assets.img(sp.sheet); if (sh) bakedFrame(sh, sp, A.row, frameOf(A, i), '', 0, 0, true, false); }); }));   // 강강술래처럼 연출이 직접 쓰는 동작
    its.forEach(it => add(it, LATER));
    const step = () => {
      if (me !== preN) return; if (document.hidden || (idle && !idle())) return void setTimeout(step, 120);
      const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 4) { try { jobs.shift()(); } catch (e) {} } preInfo.left = jobs.length;
      if (jobs.length) setTimeout(step, 12); else if (end) end();
    };
    step();
  }
  /* v4.80 각성한 진영의 장기알: 바탕색은 그대로 두고 테두리 쪽에서 안으로 유성 빛 금이 감 (글자는 안 가림) */
  function cracks(g, r, shape, col, seed) {
    let s = (seed * 7919 + 13) % 2147483647; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; g.save(); shapePath(g, shape, r); g.clip(); g.lineCap = g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R() * 0.4; let q = a; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); for (let k = 1; k <= 3; k++) { q += (R() - 0.5) * 0.42; const d = r * (1 - k * (0.1 + R() * 0.035)); g.lineTo(Math.cos(q) * d, Math.sin(q) * d); if (k === 1 && R() < 0.6) { const w = q + (R() - 0.5) * 0.7; g.lineTo(Math.cos(w) * r * 0.8, Math.sin(w) * r * 0.8); g.moveTo(Math.cos(q) * d, Math.sin(q) * d); } } }
    g.shadowColor = '#ff7a1a'; g.shadowBlur = r * 0.1; g.strokeStyle = '#5a1e06'; g.lineWidth = Math.max(1.6, r * 0.1); g.stroke(); g.shadowBlur = 0; g.strokeStyle = col; g.lineWidth = Math.max(1.1, r * 0.06); g.stroke(); g.shadowBlur = 0; g.strokeStyle = '#fff6d8'; g.lineWidth = Math.max(0.6, r * 0.022); g.stroke();
    g.restore(); g.save(); g.shadowColor = col; g.shadowBlur = r * 0.16; g.strokeStyle = col; g.lineWidth = Math.max(1.2, r * 0.055); shapePath(g, shape, r * 0.97); g.stroke(); g.restore();
  }
  function draw(g, x, y, r, piece, o) {
    o = o || {};
    if (!(r > 1)) return;
    const king = piece.t === 'K' ? o.king : null;
    let skin = king ? kingAsSkin(king) : (o.skin || MJ.Registry.get('skin', 'classic'));
    // 장기알 상태(대기) → 진영 대표 스킨으로 통일
    if (!o.anim && o.tokenSkin) {
      const ts = o.tokenSkin;
      if (ts.codeToken) skin = Object.assign({}, ts, { sprite: null, image: null }); // 코드로 그린 통일 장기알
      else if (piece.t === 'K') skin = Object.assign({}, ts, { sprite: ts.kingSprite || null, image: null, isKing: true });
      else skin = ts;
    }
    if (o.noSprite) skin = Object.assign({}, skin, { sprite: null, image: null });   // v4.33 장기알 프레임 → 코드 장기알
    const side = piece.s;
    const col = c => MJ.resolveColor(c, side);
    // 장기알 디자인을 직접 꾸몄으면: 모든 스킨의 대기 장기알을 그 디자인으로 그림
    const DS = MJ.Style && !o.anim && !o.noDesign ? MJ.Style.design() : null;
    if (DS && MJ.Style.custom()) {
      if (skin.sprite || skin.image) skin = Object.assign({}, skin, { sprite: null, image: null });
      if (DS.shape !== 'skin') skin = Object.assign({}, skin, { shape: DS.shape });
      if (DS.glyph !== 'skin') skin = Object.assign({}, skin, { glyphForce: DS.glyph });
    }

    g.save();
    g.translate(x, y);
    if (king && king.special && o.aura !== false && MJ.Special) MJ.Special.ring(g, r, king);
    if (o.alpha != null) g.globalAlpha = o.alpha;
    if (o.rotate) g.rotate(o.rotate);
    if (o.scale) g.scale(o.scale, o.scale);
    if ((o.sx && o.sx !== 1) || (o.sy && o.sy !== 1)) { g.translate(0, r * 0.95); g.scale(o.sx || 1, o.sy || 1); g.translate(0, -r * 0.95); } // 발밑 기준 눌림/늘어남

    // 스프라이트(애니메이션 시트) 우선
    const sp = o.sprite || (skin.sprite ? MJ.spriteFor(skin.sprite, side, piece.t) : null);
    if (sp) {
      const sheet = MJ.Assets.img(sp.sheet);
      if (sheet) {
        let [an, fi] = o.anim || sp.idle;
        if (o.anim && MJ.SkinFX) { const m2 = MJ.SkinFX.mapAnim(piece, skin.id, an, sp); if (m2 && sp.anims[m2]) { const n1 = (sp.anims[an] || {}).n || 1, n2 = sp.anims[m2].n; fi = /^(attack|ranged|ult)$/.test(an) && n1 !== n2 ? Math.min(n2 - 1, Math.floor((fi | 0) * n2 / n1)) : (fi | 0) % n2; an = m2; } }   // v4.37 성기사 타락 모습 등
        const A = sp.anims[an] || sp.anims.transform;
        const f = frameOf(A, fi);
        const isToken = isTokenFrame(sp, an, f);
        if (isToken && sp.tokenCode) { g.restore(); if (tokenPic(g, x, y, r, piece, o, king)) return; return draw(g, x, y, r, piece, Object.assign({}, o, { noSprite: true })); }   // v4.33 초·한 공용 시트
        // 변신한 캐릭터는 unitScale 만큼 크게 (장기알 프레임은 원래 크기 → 대기 장기알과 자연스럽게 이어짐)
        const k = (r * 2 * (o.tokenFit || 1.04)) / sp.tokenDiam * (isToken ? 1 : (MJ.CONFIG.unitScale || 1));
        const dw = sp.frameW * k, dh = sp.frameH * k;
        if (o.aura !== false) aura(g, r, side, isToken ? 'token' : 'unit', o.glowPulse);
        if (!isToken && !!o.flip !== (sp.face < 0)) g.scale(-1, 1); // 시트가 왼쪽을 보면(face:-1) 반대로, 장기알 상태는 뒤집지 않음
        const T = MJ.CONFIG.team || {}, sc = MJ.CONFIG.sides[side].aura || MJ.CONFIG.sides[side].color;
        const body = !isToken && !['transform', 'revert', 'death', 'proj', 'proj2'].includes(an); // 몸이 보이는 프레임만
        // 빠른 길: 외곽선·빛을 미리 구운 프레임 한 장만 그림 (그림자 그리기를 매 프레임 5번씩 하던 것이 랙의 원인)
        if (!o.selected || MJ.LITE) {   // v4.45.2 휴대폰은 고른 기물도 구운 그림(금빛 테두리)으로
          if (o.raw && o.aura === false) { g.drawImage(sheet, f * sp.fw, A.row * sp.fh, sp.fw, sp.fh, -dw / 2, -dh / 2, dw, dh); g.restore(); return; }   // v4.68 픽셀을 읽을 그림: 그래픽 장치를 거치지 않고 시트에서 바로
          const [dS, bS] = edge(r, k, body && o.aura !== false, isToken, o.aura !== false, o.selected);
          // v4.54 다음 칸 쪽으로 절반 넘게 갔으면 미리 만들어 둔 중간 그림을 씀
          const nf0 = o.anim && o.anim[2] != null && o.anim[3] != null && an === o.anim[0] ? frameOf(A, o.anim[3]) : -1;
          const tw = nf0 >= 0 && nf0 !== f && !isToken && !isTokenFrame(sp, an, nf0) && MJ.Tween ? MJ.Tween.get(sp, A.row, f, nf0) : null;
          const tf = g.getTransform ? g.getTransform() : null, hd = !!tf && HD.on(k * Math.hypot(tf.a, tf.b) * (sp.frameW / sp.fw));
          const fc = tw && o.anim[2] >= 0.5 ? bakedFrame(tw.im, tw.sp, 0, 0, o.selected ? '#fff36b' : sc, dS, bS, true, hd) : bakedFrame(sheet, sp, A.row, f, o.selected ? '#fff36b' : sc, dS, bS, false, hd);
          const half = tw && o.anim[2] >= 0.5, fl4 = !!o.flip !== (sp.face < 0);
          if (o.sil && MJ.GFX4) { if (body) g.drawImage(MJ.GFX4.sil(half ? tw.im : sheet, half ? tw.sp : sp, half ? 0 : A.row, half ? 0 : f, o.sil), -dw / 2, -dh / 2, dw, dh); g.restore(); return; }   // v4.58 진영 색 잔상
          if (body && o.cast && MJ.GFX4) MJ.GFX4.cast(g, half ? tw.im : sheet, half ? tw.sp : sp, half ? 0 : A.row, half ? 0 : f, dw, dh, r, fl4, o.cast, o.rotate);   // v4.57 실루엣 그림자
          put(g, fc, dw, dh, k);
          // v4.52 동작 칸 보간: 다음 칸을 진행 정도만큼 겹쳐 그림 (renderer 가 작은 움직임에만 넘겨 줌)
          const fr = o.anim && o.anim[2], nf = o.anim && o.anim[3];
          if (!tw && o.anim && o.anim[4] && fr > 0.04 && nf != null && an === o.anim[0]) { const f2 = frameOf(A, nf); if (f2 !== f && !isTokenFrame(sp, an, f2)) { const fc2 = bakedFrame(sheet, sp, A.row, f2, o.selected ? '#fff36b' : sc, dS, bS, false, hd), a0 = g.globalAlpha; g.globalAlpha = a0 * fr; put(g, fc2, dw, dh, k); g.globalAlpha = a0; } }
          if (body && o.lit && MJ.GFX4) MJ.GFX4.lit(g, half ? tw.im : sheet, half ? tw.sp : sp, half ? 0 : A.row, half ? 0 : f, dw, dh, fl4, o.lit);   // v4.57 폭발·시간대 빛
          if (o.flash > 0) { // 맞는 순간 하얗게 번쩍 (v4.12: 빠른 길에서도 처리)
            g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, o.flash);
            blit(g, sheet, sp, A.row, f, -dw / 2, -dh / 2, dw, dh);
            blit(g, sheet, sp, A.row, f, -dw / 2, -dh / 2, dw, dh);
            g.restore();
          }
          if (body && o.aura !== false && T.unitBadge && !o.noBadge) {
            if (!!o.flip !== (sp.face < 0)) g.scale(-1, 1);
            badge(g, 0, badgeY(sheet, sp, r, k), Math.max(7, r * 0.55), side);
          }
          g.restore();
          return;
        }
        if (body && o.aura !== false && T.unitOutline) {
          const d = Math.max(1.5, r * 0.07);
          g.shadowColor = sc; g.shadowBlur = 0;
          for (const [ox, oy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
            g.shadowOffsetX = ox; g.shadowOffsetY = oy;
            blit(g, sheet, sp, A.row, f, -dw / 2, -dh / 2, dw, dh);
          }
          g.shadowOffsetX = 0; g.shadowOffsetY = 0;
        }
        if (o.selected) { g.shadowColor = '#fff36b'; g.shadowBlur = r * 0.7; }
        else if (o.aura !== false && MJ.CONFIG.aura.outline) {
          g.shadowColor = sc;
          g.shadowBlur = r * (isToken ? 0.25 : 0.45);
        }
        if (o.selected && MJ.LITE) g.shadowBlur = r * 0.35;   // 고른 기물 빛 (휴대폰은 약하게)
        blit(g, sheet, sp, A.row, f, -dw / 2, -dh / 2, dw, dh);
        if (o.flash > 0) { // 맞는 순간 하얗게 번쩍
          g.save(); g.shadowBlur = 0; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, o.flash);
          blit(g, sheet, sp, A.row, f, -dw / 2, -dh / 2, dw, dh);
          blit(g, sheet, sp, A.row, f, -dw / 2, -dh / 2, dw, dh);
          g.restore();
        }
        if (body && o.aura !== false && T.unitBadge && !o.noBadge) {
          // 머리 위 진영 표식
          g.shadowBlur = 0;
          if (!!o.flip !== (sp.face < 0)) g.scale(-1, 1);
          badge(g, 0, badgeY(sheet, sp, r, k), Math.max(7, r * 0.55), side);
        }
        if (o.selected && !MJ.LITE) { g.shadowBlur = r * 0.4; g.drawImage(sheet, f * sp.fw, A.row * sp.fh, sp.fw, sp.fh, -dw / 2, -dh / 2, dw, dh); }
        g.restore();
        return;
      }
    }
    // 이미지 우선
    const path = MJ.Assets.fill(skin.image, { side, type: piece.t, id: skin.id || (o.skin ? o.skin.id : '') });
    const im = MJ.Assets.img(path);

    // 선택 / 오라
    if (o.selected || (king && o.aura !== false)) {
      const pulse = o.glowPulse != null ? o.glowPulse : 0.5;
      g.save();
      g.shadowColor = o.selected ? '#fff36b' : col(skin.glow || '#fff');
      g.shadowBlur = r * (o.selected ? 0.9 : 0.5 + pulse * 0.4);
      g.fillStyle = 'rgba(0,0,0,0.01)';
      shapePath(g, skin.shape, r * 1.02); g.fill();
      g.restore();
    }

    if (im) {
      if (o.aura !== false) aura(g, r, side, 'token', o.glowPulse);
      const s = r * 2 * (skin.imageScale || 1.15);
      g.drawImage(im, -s / 2, -s / 2, s, s);
      if (o.selected) { g.strokeStyle = '#fff36b'; g.lineWidth = r * 0.12; shapePath(g, 'circle', r * 1.05); g.stroke(); }
      g.restore();
      return;
    }

    // 진영 오라
    if (o.aura !== false) aura(g, r, side, 'token', o.glowPulse);

    // 진영색 장기알 (초=청록, 한=진홍) — 한눈에 구분
    const TT = (MJ.CONFIG.team || {}).teamTokens && !skin.keepColors ? MJ.CONFIG.sides[side].token : null;
    if (TT) skin = Object.assign({}, skin, { face: TT.face, rim: TT.rim, glyphColor: TT.glyph, glow: null, glyphStroke: TT.stroke, innerColor: TT.inner });

    // 바닥 그림자 (번진 타원)
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = r * 0.35;
    g.beginPath(); g.ellipse(r * 0.05, r * 0.98, r * 0.95, r * 0.3, 0, 0, 7); g.fill();
    g.restore();
    // 옆면 (장기알 두께) — 입체감
    g.save();
    const th = r * 0.16;
    for (let i = 3; i >= 1; i--) {
      g.save(); g.translate(0, th * i / 3);
      g.fillStyle = i === 3 ? 'rgba(0,0,0,0.55)' : col(skin.rim);
      shapePath(g, skin.shape, r); g.fill(); g.restore();
    }
    g.translate(0, th * 0.5);
    const sg = g.createLinearGradient(-r, 0, r, 0);
    sg.addColorStop(0, 'rgba(0,0,0,0.35)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.12)'); sg.addColorStop(1, 'rgba(0,0,0,0.45)');
    g.fillStyle = sg; shapePath(g, skin.shape, r); g.fill();
    g.restore();

    // 빛
    if (skin.glow) { g.shadowColor = col(skin.glow); g.shadowBlur = r * 0.45; }

    // 몸체
    const gr = g.createLinearGradient(0, -r, 0, r);
    gr.addColorStop(0, col(skin.face[0])); gr.addColorStop(1, col(skin.face[1]));
    g.fillStyle = gr;
    shapePath(g, skin.shape, r); g.fill();
    g.shadowBlur = 0;
    // v4.52 재질: 은은한 나뭇결·옥 무늬 (기물마다 결 방향이 다름)
    if (!skin.pixel && FX2()) { g.save(); shapePath(g, skin.shape, r); g.clip(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha *= 0.6; g.rotate(((piece.id || 0) * 0.83) % 6.28); g.drawImage(grainTex(), -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); g.restore(); }

    // 테두리 (재질: 금·은·옥·나무·네온 선택 가능)
    const RP = DS ? MJ.Style.rimPaint(g, r, side) : null;
    g.lineWidth = r * (RP && RP.width ? RP.width : (skin.rimWidth || 0.07));
    g.strokeStyle = RP ? (RP.paint || RP.color) : col(skin.rim);
    if (RP && RP.neon) { g.lineWidth = r * 0.1; g.shadowColor = RP.color; g.shadowBlur = r * 0.6; }
    if (skin.pixel) g.lineJoin = 'miter';
    shapePath(g, skin.shape, r - g.lineWidth / 2); g.stroke();
    if (!skin.pixel && !(RP && RP.neon) && FX2()) {   // v4.52 테두리 빗면: 왼쪽 위는 빛, 오른쪽 아래는 그늘
      g.save(); g.shadowBlur = 0; const bv = g.createLinearGradient(-r, -r, r, r); bv.addColorStop(0, 'rgba(255,255,255,.6)'); bv.addColorStop(0.45, 'rgba(255,255,255,0)'); bv.addColorStop(1, 'rgba(0,0,0,.35)');
      g.strokeStyle = bv; g.lineWidth = Math.max(1, r * 0.035); shapePath(g, skin.shape, r - r * 0.03); g.stroke(); g.restore(); }
    if (RP && RP.neon) { g.lineWidth = r * 0.035; g.strokeStyle = '#ffffff'; shapePath(g, skin.shape, r - r * 0.05); g.stroke(); g.shadowBlur = 0; }

    // 안쪽 링
    if (skin.inner) {
      g.lineWidth = Math.max(1, r * 0.035);
      if (skin.innerColor) g.strokeStyle = skin.innerColor;
      g.globalAlpha *= 0.55;
      shapePath(g, skin.shape, r * 0.8); g.stroke();
      g.globalAlpha = o.alpha != null ? o.alpha : 1;
    }

    // 하이라이트
    g.save();
    shapePath(g, skin.shape, r); g.clip();
    const hl = g.createLinearGradient(0, -r, 0, 0);
    hl.addColorStop(0, 'rgba(255,255,255,0.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = hl; g.fillRect(-r, -r, r * 2, r);
    // 반짝이는 광택 (왼쪽 위)
    const sp2 = g.createRadialGradient(-r * 0.38, -r * 0.45, 0, -r * 0.38, -r * 0.45, r * 0.55);
    sp2.addColorStop(0, 'rgba(255,255,255,0.55)'); sp2.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sp2; g.beginPath(); g.ellipse(-r * 0.38, -r * 0.45, r * 0.55, r * 0.32, -0.5, 0, 7); g.fill();
    // 아래쪽 어둡게
    const dk = g.createLinearGradient(0, r * 0.2, 0, r);
    dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(0,0,0,0.25)');
    g.fillStyle = dk; g.fillRect(-r, 0, r * 2, r);
    g.restore();

    // 낙관 / 진영 점
    if (skin.seal || skin.sideDot) {
      g.fillStyle = MJ.CONFIG.sides[side].color;
      if (skin.seal) g.fillRect(r * 0.38, r * 0.38, r * 0.3, r * 0.3);
      else { g.beginPath(); g.arc(0, r * 0.68, r * 0.12, 0, 7); g.fill(); }
    }

    // 글자
    const ch = glyphOf(skin, piece, king);
    const fs = r * (piece.t === 'K' ? 1.05 : 1.0) * (skin.glyphScale || 1);
    g.font = `900 ${fs}px ${skin.font || 'serif'}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = col(skin.glyphColor || 'side');
    if (skin.glow && !skin.isKing) { g.shadowColor = col(skin.glow); g.shadowBlur = r * 0.2; }
    if (!skin.pixel && FX2()) { g.save(); g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.32)'; g.fillText(ch, 0, r * 0.095); g.fillStyle = 'rgba(255,255,255,.38)'; g.fillText(ch, 0, r * 0.03); g.restore(); }   // v4.52 새긴 글자 (아래 그늘·위 빛)
    if (skin.glyphStroke) { g.lineJoin = 'round'; g.lineWidth = r * 0.16; g.strokeStyle = skin.glyphStroke; g.strokeText(ch, 0, r * 0.06); }
    g.fillText(ch, 0, r * 0.06);
    if (o.flash > 0) { g.save(); g.globalAlpha = Math.min(1, o.flash) * 0.8; g.fillStyle = '#fff'; shapePath(g, skin.shape, r); g.fill(); g.restore(); }
    if (piece.t === 'K' ? king && king.crackTok : (o.skin && o.skin.crackTok)) cracks(g, r, skin.shape, (o.skin && o.skin.crackTok) || king.crackTok, piece.id || 3);   // v4.80 각성한 장기알: 유성 빛 금
    if (TT && piece.t === 'K') { // 궁: 금테
      g.lineWidth = Math.max(1.5, r * 0.07); g.strokeStyle = '#ffd76a'; g.shadowColor = '#ffd76a'; g.shadowBlur = r * 0.3;
      shapePath(g, skin.shape, r * 0.9); g.stroke();
    }
    g.restore();
  }

  /* 초상 카드 (이미지 없으면 큰 글자 + 이모지) */
  /* v4.61 왕 그림을 아직 불러오는 중이면 장기알 모양이 그대로 남던 것 → 그림이 도착하면 그 카드만 다시 그림 */
  const waitP = new Set(); let waitOn = false;
  function redrawP() {
    for (const o of [...waitP]) {
      if (o.g.canvas._want !== o) { waitP.delete(o); continue; }
      if (MJ.Assets.img(o.path)) { waitP.delete(o); o.g.canvas._want = null; if (o.g.canvas.isConnected) portrait(o.g, o.w, o.h, o.king, o.side, o.anim); }
      else if (++o.n > 400) waitP.delete(o);
    }
  }
  function portrait(g, w, h, king, side, anim) {
    if (g.canvas) g.canvas._want = null;
    g.clearRect(0, 0, w, h);
    const im = MJ.Assets.img(MJ.Assets.fill(king.portrait, { side }));
    if (im) { g.drawImage(im, 0, 0, w, h); return; }
    const c = MJ.CONFIG.sides[side];
    const sp = king.sprite ? MJ.spriteFor(king.sprite, side, 'K') : null;
    const hdS = !anim && MJ.kingHD(king, side), one = hdS && MJ.Assets.img(hdS.one);
    if (one) {   // v4.73 서 있는 큰 그림 한 장(약 25KB)으로 또렷하게
      const z = hdS.fw / hdS.frameW, gr0 = g.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h / 2, w * 0.75); gr0.addColorStop(0, c.light); gr0.addColorStop(1, c.dark); g.fillStyle = gr0; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
      if (king.headBox) { const [bx, by, bs] = king.headBox; g.drawImage(one, (bx - bs / 2) * z, (by - bs / 2) * z, bs * z, bs * z, 0, 0, w, h); return; }
      const k = (w * 1.05) / (hdS.frameW === 240 ? 150 : hdS.frameH), dw = hdS.frameW * k, dh = hdS.frameH * k; g.drawImage(one, (w - dw) / 2, (h - dh) / 2 + h * 0.04, dw, dh); return;
    }
    if (hdS && g.canvas && MJ.Assets.onLoad) { const tf = g.getTransform ? g.getTransform() : null; if (!tf || (tf.e === 0 && tf.f === 0)) { const o = { g, w, h, king, side, anim, path: hdS.one, n: 0 }; g.canvas._want = o; waitP.add(o); if (!waitOn) { waitOn = true; MJ.Assets.onLoad(redrawP); } } }
    const sheet = sp && MJ.Assets.img(sp.sheet);
    if (sheet) {
      const gr0 = g.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h / 2, w * 0.75);
      gr0.addColorStop(0, c.light); gr0.addColorStop(1, c.dark);
      g.fillStyle = gr0; g.fillRect(0, 0, w, h);
      const [an, fi] = anim || sp.thumb;
      const A = sp.anims[an];
      if (!anim && king.headBox) {   // v4.43 용에 탄 왕처럼 얼굴이 작은 시트: 얼굴 둘레만 크게 [가운데 x, 가운데 y, 한 변]
        const [bx, by, bs] = king.headBox, z = sp.fw / sp.frameW;
        g.drawImage(sheet, (frameOf(A, fi) * sp.frameW + bx - bs / 2) * z, (A.row * sp.frameH + by - bs / 2) * z, bs * z, bs * z, 0, 0, w, h);
        return;
      }
      const k = (w * 1.05) / (sp.frameW === 240 ? 150 : sp.frameH); // 240x200 시트도 예전(200x150)과 같은 크기로
      const dw = sp.frameW * k, dh = sp.frameH * k;
      blit(g, sheet, sp, A.row, frameOf(A, fi), (w - dw) / 2, (h - dh) / 2 + h * 0.04, dw, dh);
      return;
    }
    if (sp && !hdS && g.canvas && MJ.Assets.onLoad) {
      const tf = g.getTransform ? g.getTransform() : null;
      if (!tf || (tf.e === 0 && tf.f === 0)) { const o = { g, w, h, king, side, anim, path: sp.sheet, n: 0 }; g.canvas._want = o; waitP.add(o); if (!waitOn) { waitOn = true; MJ.Assets.onLoad(redrawP); } }
    }
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, king.colors.face[0]); gr.addColorStop(1, c.color);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.15)';
    g.beginPath(); g.arc(w * 0.5, h * 0.55, w * 0.42, 0, 7); g.fill();
    g.font = `${w * 0.36}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(king.emoji || '', w * 0.78, h * 0.22);
    g.font = `900 ${w * 0.5}px "Noto Serif KR", serif`;
    g.fillStyle = king.colors.glyph; g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 6;
    g.fillText(typeof king.glyph === 'object' ? king.glyph[side] : king.glyph, w * 0.5, h * 0.58);
    g.shadowBlur = 0;
  }

  return { prebake, forget, _pre: () => Object.assign({ n: baked.size, mb: Math.round(bakeB / 1e6) }, preInfo), frameOf, isTokenFrame, draw, portrait, shapePath, glyphOf, aura, badge, blit };
})();
