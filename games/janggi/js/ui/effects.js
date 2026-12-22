/* =========================================================
 * 이펙트 — 베기, 불꽃, 링, 떠오르는 글자, 꽃가루
 * 새 이펙트: MJ.Effects.types.myFx = { init(e), update(e,dt), draw(g,e) }
 *           사용: renderer.fx('myFx', {x, y, ...})
 * ========================================================= */
MJ.Effects = (function () {
  const SB = v => (MJ.LITE ? 0 : v);   // v4.28 휴대폰은 번짐(shadowBlur) 생략 — 매 프레임 가장 비싼 그리기
  const types = {
    slash: {
      init(e) { e.life = 0.45; e.ang = Math.random() * Math.PI; },
      draw(g, e) {
        const k = e.t / e.life, len = e.r * 2.6;
        if (MJ.GFX5 && MJ.GFX5.ready()) { if (e.v == null) e.v = (Math.random() * 4) | 0; MJ.GFX5.slash(g, e.x, e.y, e.ang, e.r * 2.1, k, e.color || '#ffffff', e.v); MJ.GFX5.slash(g, e.x, e.y, e.ang + 2.4, e.r * 1.6, k * 1.25 - 0.2, '#ffffff', e.v + 1, 0.55); return; }   // v4.58 초승달 검기
        g.save(); g.translate(e.x, e.y); g.rotate(e.ang);
        g.globalAlpha = 1 - k; g.strokeStyle = e.color || '#fff'; g.shadowColor = e.color || '#fff'; g.shadowBlur = SB(18);
        [-0.25, 0, 0.25].forEach((o, i) => {
          g.lineWidth = (3 - i * 0.6) * (1 - k) + 1;
          g.beginPath(); g.moveTo(-len * Math.min(1, k * 3), o * e.r); g.lineTo(len * Math.min(1, k * 3), o * e.r + e.r * 0.2); g.stroke();
        });
        g.restore();
      },
    },
    sparks: {
      init(e) {
        e.life = 0.7;
        e.ps = Array.from({ length: e.n || 22 }, () => {
          const a = Math.random() * Math.PI * 2, v = (0.6 + Math.random()) * e.r * 4;
          return { x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 1 + Math.random() * 3 };
        });
      },
      update(e, dt) { e.ps.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.93; p.vy = p.vy * 0.93 + 60 * dt; }); },
      draw(g, e) {
        g.save(); g.translate(e.x, e.y); g.globalAlpha = 1 - e.t / e.life;
        const im = MJ.glowSprite ? MJ.glowSprite(e.color || '#ffd36b') : null;   // 그림자 흐림 대신 빛 그림
        const st = MJ.FxTex && MJ.FxTex.get('star', e.color || '#ffd36b'); if (st) g.globalCompositeOperation = MJ.FxTex.add(g);
        if (im) e.ps.forEach((p, i) => { const S = p.s * (st && i % 3 === 0 ? 12 : 6); g.drawImage(st && i % 3 === 0 ? st : im, p.x - S / 2, p.y - S / 2, S, S); });
        else { g.fillStyle = e.color || '#ffd36b'; e.ps.forEach(p => { g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); }); }
        g.restore();
      },
    },
    ring: {
      init(e) { e.life = e.life || 0.6; },
      draw(g, e) {
        const k = e.t / e.life;
        if (MJ.GFX5 && MJ.GFX5.ring(g, e.x, e.y, e.r * (0.6 + k * 1.6), k, e.color || '#ffffff')) return;   // v4.58
        g.save(); g.globalAlpha = 1 - k; g.strokeStyle = e.color || '#fff'; g.lineWidth = 4 * (1 - k) + 1;
        g.beginPath(); g.arc(e.x, e.y, e.r * (0.6 + k * 1.6), 0, 7); g.stroke(); g.restore();
      },
    },
    text: {
      init(e) { e.life = e.life || 1.1; },
      draw(g, e) {
        const k = e.t / e.life;
        g.save(); g.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        const y = e.y - k * 40, sz = e.size || 22, font = `900 ${sz}px "Black Han Sans", sans-serif`;
        // v4.46.1 글자는 처음 한 번만 그려 두고 찍음 (모양 같음, 매 프레임 테두리 글자를 그리던 것)
        if (!e._c && (!document.fonts || document.fonts.check(font))) {
          const q = MJ.LITE ? 2 : 3, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = font; const w = Math.ceil(x.measureText(e.text).width) + 10;
          c.width = w * q; c.height = Math.ceil(sz * 1.6) * q; x.scale(q, q); x.font = font; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,0.6)'; x.fillStyle = e.color || '#fff';
          x.strokeText(e.text, w / 2, sz * 1.15); x.fillText(e.text, w / 2, sz * 1.15); e._c = c; e._w = w;
        }
        if (e._c) g.drawImage(e._c, e.x - e._w / 2, y - sz * 1.15, e._w, e._c.height / (MJ.LITE ? 2 : 3));
        else { g.font = font; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.fillStyle = e.color || '#fff'; g.strokeText(e.text, e.x, y); g.fillText(e.text, e.x, y); }
        g.restore();
      },
    },

    /* 착지 먼지 */
    dust: {
      init(e) {
        e.life = 0.6;
        e.ps = Array.from({ length: e.n || 8 }, (_, i) => {
          const a = Math.PI + (i / ((e.n || 8) - 1)) * Math.PI + (Math.random() - 0.5) * 0.3, v = e.r * (1.2 + Math.random() * 1.4);
          return { x: e.x, y: e.y, vx: -Math.cos(a) * v, vy: Math.sin(a) * v * 0.35 - e.r * 0.3, s: e.r * (0.12 + Math.random() * 0.12) };
        });
      },
      update(e, dt) { e.ps.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9; p.s *= 1 + dt * 1.6; }); },
      draw(g, e) {
        const k = e.t / e.life;
        const pf = MJ.FxTex && MJ.FxTex.get('puff', '#d8c4a4'); if (pf) { g.save(); g.globalAlpha = 0.7 * (1 - k); e.ps.forEach(p => { const z = p.s * 2.1; g.drawImage(pf, p.x - z, p.y - z, z * 2, z * 2); }); g.restore(); return; }   // v4.75 동그라미 대신 먼지 뭉치
        g.save(); g.fillStyle = 'rgba(210,190,160,1)';
        e.ps.forEach(p => { g.globalAlpha = 0.45 * (1 - k); g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); });
        g.restore();
      },
    },
    /* ===== 장군·외통 연출 (판 위 · 기물 아래 층) ===== */
    // 번개 줄기: x,y → x2,y2
    bolt: {
      init(e) { e.life = e.life || 0.8; e.seed = 0; e.pts = null; e.delay = e.delay || 0; },
      update(e) {
        const k = Math.floor((e.t) / 0.045);
        if (k !== e.seed || !e.pts) { e.seed = k; e.pts = jag(e.x, e.y, e.x2, e.y2, 7, e.r * 0.55); e.br = branch(e.pts, e.r); }
      },
      draw(g, e) {
        if (e.t < e.delay) return;
        const k = (e.t - e.delay) / (e.life - e.delay), a = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
        if (MJ.GFX5 && MJ.GFX5.ready()) { const f = ((e.t * 20) | 0) + ((e.x * 7) | 0), c5 = e.color || '#7fd8ff'; MJ.GFX5.bolt(g, e.x, e.y, e.x2, e.y2, e.r * 2.4, f, c5, a); if (k < 0.6) MJ.GFX5.bolt(g, e.x, e.y, e.x2, e.y2, e.r * 1.7, f + 4, '#ffffff', a * 0.55); MJ.GFX5.ground(g, e.x2, e.y2 + e.r * 0.4, e.r * 1.5, f, c5, a); return; }   // v4.58 굵기가 살아 있는 번개
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
        const c = e.color || '#7fd8ff';
        const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
        g.globalAlpha = a * 0.45; g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = SB(26); g.lineWidth = e.r * 0.38; path(e.pts);
        g.globalAlpha = a * 0.9; g.lineWidth = e.r * 0.14; path(e.pts); e.br.forEach(b => { g.lineWidth = e.r * 0.07; path(b); });
        g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.shadowBlur = SB(8); g.lineWidth = Math.max(1.5, e.r * 0.06); path(e.pts);
        g.restore();
      },
    },
    // 충격파: 두꺼운 링 + 안쪽 섬광
    shock: {
      init(e) { e.life = e.life || 0.7; e.delay = e.delay || 0; e.max = e.max || 3.2; },
      draw(g, e) {
        if (e.t < e.delay) return;
        const k = Math.min(1, (e.t - e.delay) / (e.life - e.delay)), ease = 1 - Math.pow(1 - k, 3);
        const R = e.r * (0.3 + ease * e.max), c = e.color || '#ff3b3b';
        g.save(); g.globalCompositeOperation = 'lighter';
        if (k < 0.35) {
          if (MJ.glowSprite) { g.save(); g.globalAlpha = 0.16 * (1 - k / 0.35); g.drawImage(MJ.glowSprite(c), e.x - R, e.y - R, R * 2, R * 2); g.restore(); } else {
          const gr = g.createRadialGradient(e.x, e.y, 0, e.x, e.y, R);
          gr.addColorStop(0, `rgba(255,255,255,${0.24 * (1 - k / 0.35)})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(e.x, e.y, R, 0, 7); g.fill(); }
        }
        if (MJ.GFX5 && MJ.GFX5.ring(g, e.x, e.y, R, k, c)) { g.restore(); return; }   // v4.58 두께 있는 공기 파동
        g.globalAlpha = 1 - k; g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = SB(20);
        g.lineWidth = e.r * 0.42 * (1 - k) + 1; g.beginPath(); g.arc(e.x, e.y, R, 0, 7); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, e.r * 0.08 * (1 - k)); g.beginPath(); g.arc(e.x, e.y, R * 0.96, 0, 7); g.stroke();
        g.restore();
      },
    },
    // 불꽃 파편 (꼬리 있는 섬광 입자)
    burst: {
      init(e) {
        e.life = e.life || 1.1;
        const cols = e.colors || ['#fff4b0', '#ffb347', '#ff4d4d', '#ffffff'];
        e.ps = Array.from({ length: e.n || 60 }, () => {
          const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random() * 1.2) * e.r * (e.speed || 9);
          return { x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: cols[(Math.random() * cols.length) | 0], w: 1 + Math.random() * 2.5 };
        });
      },
      update(e, dt) { e.ps.forEach(p => { p.px = p.x; p.py = p.y; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy = p.vy * 0.9 + e.r * 3 * dt; }); },
      draw(g, e) {
        const k = e.t / e.life;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; g.lineCap = 'round';
        if (MJ.FxTex && MJ.FxTex.get('trace', '#ffffff')) { e.ps.forEach(p => MJ.FxTex.streak(g, p.im || (p.im = MJ.FxTex.get('trace', p.c)), p.px - (p.x - p.px) * 2.4, p.py - (p.y - p.py) * 2.4, p.x, p.y, p.w * 3.4)); g.restore(); return; }   // v4.75 끝이 가늘어지는 불똥 꼬리
        e.ps.forEach(p => { g.strokeStyle = p.c; g.lineWidth = p.w; g.beginPath(); g.moveTo(p.px - (p.x - p.px) * 2, p.py - (p.y - p.py) * 2); g.lineTo(p.x, p.y); g.stroke(); });
        g.restore();
      },
    },
    // 왕 주위 마법진 (장군 순간)
    sigil: {
      init(e) { e.life = e.life || 1.2; },
      draw(g, e) {
        const k = e.t / e.life, a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8, R = e.r * (1.5 - 0.3 * k), c = e.color || '#ff3b3b';
        { const U = MJ.UnitFX, im = U && U.tint('royal', c); if (im) { const C = im.height, z = R * 1.12; g.save(); g.translate(e.x, e.y); g.scale(1, 0.82); g.rotate(e.t * 1.6); g.globalCompositeOperation = MJ.FxTex.add(g); g.globalAlpha = a; g.drawImage(im, C * (k < 0.12 ? 2 : k < 0.6 ? 3 : 4), 0, C, C, -z, -z, z * 2, z * 2); g.restore(); return; } }   // v4.75 직선으로 긋던 마법진 → 그려 둔 만다라
        g.save(); g.translate(e.x, e.y); g.rotate(e.t * 2.2); g.globalCompositeOperation = 'lighter';
        g.globalAlpha = a; g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = SB(16); g.lineWidth = 2.5;
        g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
        g.setLineDash([e.r * 0.25, e.r * 0.15]); g.beginPath(); g.arc(0, 0, R * 0.82, 0, 7); g.stroke(); g.setLineDash([]);
        for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(t) * R, Math.sin(t) * R); g.lineTo(Math.cos(t + 2.09) * R, Math.sin(t + 2.09) * R); g.stroke(); }
        g.restore();
      },
    },
    confetti: {
      init(e) {
        e.life = 3.2;
        const cols = ['#ff5a5f', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#ffffff'];
        e.ps = Array.from({ length: 140 }, () => ({
          x: Math.random() * e.w, y: -Math.random() * e.h * 0.5, vy: 80 + Math.random() * 160,
          vx: (Math.random() - 0.5) * 60, a: Math.random() * 6, va: (Math.random() - 0.5) * 10,
          c: cols[Math.floor(Math.random() * cols.length)], s: 4 + Math.random() * 5,
        }));
      },
      update(e, dt) { e.ps.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; }); },
      draw(g, e) {
        g.save(); g.globalAlpha = Math.min(1, (e.life - e.t) * 2);
        e.ps.forEach(p => { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
        g.restore();
      },
    },
  };

  /* 지그재그 번개 경로 */
  function jag(x1, y1, x2, y2, depth, amp) {
    let pts = [[x1, y1], [x2, y2]];
    for (let d = 0; d < 5; d++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2, my = (ay + by) / 2;
        const nx = -(by - ay), ny = bx - ax, L = Math.hypot(nx, ny) || 1, o = (Math.random() - 0.5) * amp / (d + 1) * 2;
        out.push([mx + nx / L * o, my + ny / L * o], pts[i]);
      }
      pts = out;
    }
    return pts;
  }
  function branch(pts, r) {
    const out = [];
    for (let k = 0; k < 3; k++) {
      const i = 3 + ((Math.random() * (pts.length - 6)) | 0), [x, y] = pts[i], a = Math.random() * Math.PI * 2, L = r * (0.6 + Math.random());
      out.push(jag(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, 3, r * 0.3).slice(0, 12));
    }
    return out;
  }

  function create(type, opts) {
    const T = types[type]; if (!T) return null;
    const e = Object.assign({ type, t: 0, life: 1 }, opts); if (MJ.Perf && MJ.Perf.level() && type !== 'text') e.n = MJ.Perf.n(e.n || ({ sparks: 22, burst: 26, dust: 10 })[type] || 0) || undefined;
    T.init && T.init(e);
    return e;
  }
  function step(list, g, dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i], T = types[e.type];
      e.t += dt;
      if (e.t >= e.life) { list.splice(i, 1); continue; }
      T.update && T.update(e, dt);
      if (e.type !== 'text') T.draw(g, e);   // v4.58 글자는 texts() 가 빛 위에 따로 그림
    }
  }
  function texts(list, g, v) {   // v4.72 v = 눕힌 판: 글자는 똑바로 세워 보임
    for (const e of list) if (e.type === 'text') { if (!v) { types.text.draw(g, e); continue; } g.save(); g.translate(e.x, e.y); g.rotate(-v.rz); g.scale(1, Math.min(1.55, 1 / Math.max(0.5, Math.cos(v.rx)))); g.translate(-e.x, -e.y); types.text.draw(g, e); g.restore(); }
  }
  return { types, create, step, texts };
})();
