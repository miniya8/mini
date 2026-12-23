/* =========================================================
 * v4.73 큰 그림 조각 (MJ.HeroArt)
 *  - king(왕, 진영)  : 왕이 서 있는 큰 그림 <canvas> (assets/images/kings/hd/…_s.webp, 없으면 초상화)
 *  - versus(o)       : 두 왕이 스킨 배경 앞에 마주 선 판 — 대국 준비 화면
 *  - result(o)       : 이긴 왕을 크게, 진 왕을 뒤에 흐리게 — 결과 창
 *  - floor(btn, 스킨): AI 도전 탑 층마다 그 스킨의 배경과 왕
 *  한 번만 그리는 그림이라 계속 그리는 것이 없음. 배경은 vsintro.js 의 BG 표를 같이 씀
 * ========================================================= */
MJ.HeroArt = (function () {
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  function king(k, side, flip) {
    const c = el('canvas', 'ha-king'), S = MJ.kingHD(k, side), g = c.getContext('2d');
    if (!S) { c.width = c.height = 240; c.classList.add('plain'); try { MJ.PieceArt.portrait(g, 240, 240, k, side); } catch (e) {} return c; }
    c.width = S.fw; c.height = S.fh; const im = new Image();
    im.onload = () => {   // 칸 안의 빈 둘레를 잘라 발끝이 바닥에 닿게 (한 번만 잼)
      const w = 80, h = Math.round(80 * S.fh / S.fw), t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, w, h); const D = q.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 <= x0) return; const z = S.fw / w, sx = Math.max(0, (x0 - 1) * z), sy = Math.max(0, (y0 - 1) * z), sw = Math.min(S.fw - sx, (x1 - x0 + 3) * z), sh = Math.min(S.fh - sy, (y1 - y0 + 3) * z);
      c.width = Math.round(sw); c.height = Math.round(sh); if (!!flip !== (S.face < 0)) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); c.classList.add('on');
    };
    im.onerror = () => { c.width = c.height = 240; c.classList.add('plain', 'on'); try { MJ.PieceArt.portrait(g, 240, 240, k, side); } catch (e) {} }; MJ.Preload.src(im, S.one); return c;
  }
  const kingOf = (L, s) => MJ.Registry.get('king', (L.kings || {})[s]) || MJ.Registry.first('king');
  const skinName = (L, s) => { const n = {}; Object.values((L.skins || {})[s] || {}).forEach(v => { n[v] = (n[v] || 0) + 1; }); const id = Object.keys(n).sort((a, b) => n[b] - n[a])[0], K = MJ.Registry.get('skin', id); return K ? K.name + (Object.keys(n).length > 1 ? ' 외' : '') : ''; };

  /* o: { L, left, right, who: { cho, han }, board(글), onBoard } */
  function versus(o) {
    const w = el('div', 'ha-vs');
    [[o.left, 'l'], [o.right, 'r']].forEach(([s, cls]) => {
      const S = MJ.CONFIG.sides[s], k = kingOf(o.L, s), p = el('div', 'ha-side ' + cls); p.style.setProperty('--c', S.aura || S.color); p.style.setProperty('--cd', S.dark);
      if (MJ.VS) MJ.VS.backdrop(p, k, 'ha-bg'); p.appendChild(king(k, s, cls === 'r')); const t = el('div', 'ha-name', '<small></small><b></b><i></i>'); t.children[0].textContent = `${S.name} · ${o.who[s]}`; t.children[1].textContent = k.name; t.children[2].textContent = skinName(o.L, s); p.appendChild(t); w.appendChild(p);
    });
    w.appendChild(el('div', 'ha-mark', 'VS'));
    if (o.board) { const b = el('button', 'ha-board', ''); b.type = 'button'; b.textContent = '🗺️ ' + o.board; b.onclick = o.onBoard; w.appendChild(b); }
    return w;
  }
  /* o: { win: {king, side}, lose: {king, side}, title, reason, good(내가 이겼는지) } */
  function result(o) {
    const w = el('div', 'ha-res' + (o.good ? ' good' : ' bad')), S = MJ.CONFIG.sides[o.win.side]; w.style.setProperty('--c', S.aura || S.color);
    if (MJ.VS) MJ.VS.backdrop(w, o.win.king, 'ha-bg'); w.appendChild(el('div', 'ha-rays')); const l = king(o.lose.king, o.lose.side, true); l.classList.add('lose'); w.appendChild(l); const k = king(o.win.king, o.win.side, false); k.classList.add('win'); w.appendChild(k);
    const t = el('div', 'ha-title', '<b></b><span></span>'); t.children[0].textContent = o.title; t.children[1].textContent = o.reason; w.appendChild(t); return w;
  }
  function floor(b, skinId) {
    const id = MJ.kingForSkin ? MJ.kingForSkin(skinId) : null, k = id && (id.id ? id : MJ.Registry.get('king', id)); if (!k) return; b.classList.add('art');
    if (MJ.VS) { const d = el('div', 'ha-bg on'); d.innerHTML = `<img alt="" loading="lazy" decoding="async" src="assets/images/ui/vs/${MJ.VS.bgOfKing(k)}.webp">`; b.insertBefore(d, b.firstChild); }
    const S = MJ.kingHD(k, 'han'); if (S) { const i = el('img', 'ha-fk'); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.src = S.one; if (!(S.face < 0)) i.style.transform = 'scaleX(-1)'; b.appendChild(i); }
  }
  return { king, versus, result, floor };
})();
