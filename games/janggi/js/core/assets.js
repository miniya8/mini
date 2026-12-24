/* =========================================================
 * 이미지 에셋 로더
 * - MJ.Assets.img(path) : 로드 완료면 Image, 아니면 null (로드 시작)
 * - 파일이 없으면 기억해 두고 다시 시도하지 않음 → 텍스트 그림으로 대체
 * - 이미지가 새로 로드되면 onLoad 콜백으로 화면 갱신
 * ========================================================= */
MJ.Assets = (function () {
  const cache = new Map(); // path -> {state:'loading'|'ok'|'missing', img}
  const listeners = [];

  function fill(pattern, vars) {
    if (!pattern) return null;
    return pattern.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
  }

  /* 메모리 관리: 기물 애니 시트는 한 장이 풀리면 10~19MB 라서, 꾸미기·도감을 둘러보면 휴대폰 메모리가 가득 차 느려지거나 꺼짐
     → 지금 꾸미기에 쓰는 시트는 꼭 쥐고, 나머지는 오래 안 쓴 것부터 놓아 줌 (다시 필요하면 다시 불러옴) */
  const isSheet = p => /\/pieces\//.test(p);
  const BUDGET = (navigator.deviceMemory && navigator.deviceMemory <= 4) || /Android|iPhone|iPad/i.test(navigator.userAgent) ? 260e6 : 700e6;
  let pinned = new Set();
  function bytes(e) { const w = e.img && (e.img.naturalWidth || e.img.width); return w ? w * (e.img.naturalHeight || e.img.height) * 4 : 0; }
  function release(e) {
    const im = e.img; if (!im) return;
    if (im.close) im.close();                         // ImageBitmap
    else if (im.getContext) { im.width = im.height = 0; }   // 캔버스
    else { im.onload = im.onerror = null; im.src = ''; }
  }
  function trim() {
    let tot = 0; const list = [];
    cache.forEach((e, p) => { if (e.state === 'ok' && isSheet(p)) { tot += bytes(e); if (!pinned.has(p)) list.push([p, e]); } });
    if (tot <= BUDGET) return;
    const now = performance.now();
    list.sort((a, b) => a[1].used - b[1].used);
    for (const [p, e] of list) {
      if (tot <= BUDGET * 0.8) break;
      if (now - e.used < 2500) continue;   // 방금 쓴 건 남김 (다시 불러오기 반복 방지)
      tot -= bytes(e); release(e); cache.delete(p);
    }
  }
  setInterval(trim, 3000);   // 둘러보기가 끝난 뒤에도 정리
  function pin(paths) { pinned = new Set(paths.filter(Boolean)); }

  /* v4.45 휴대폰용 시트: 화면 처리와 따로(백그라운드) 풀어 크기를 맞춘 그림만 남김. 한꺼번에 풀면 메모리가 치솟아 두 장씩만 */
  let liteRun = 0; const liteQ = [];
  function liteNext() { while (liteRun < 2 && liteQ.length) { liteRun++; liteQ.shift()(() => { liteRun--; liteNext(); }); } }
  function loadLite(path, e) {
    const src = path.slice(0, -5), k = MJ.LITE_SHEET || 1;
    liteQ.push(free => {
      if (cache.get(path) !== e) { free(); return; }
      const im = new Image();
      const done = out => { free(); if (cache.get(path) !== e) { if (out.close) out.close(); return; } e.img = out; e.state = 'ok'; setTimeout(trim, 0); listeners.forEach(fn => fn(path)); };
      im.onerror = () => { free(); e.state = 'missing'; };
      im.onload = () => {
        const o = k === 1 ? undefined : { resizeWidth: Math.round(im.naturalWidth * k), resizeHeight: Math.round(im.naturalHeight * k), resizeQuality: 'high' };
        const mk = x => (o ? createImageBitmap(x, o) : createImageBitmap(x));
        const viaCanvas = () => { const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); return c; };
        MJ.Preload.get(src).catch(() => fetch(src, { cache: 'force-cache' }).then(r => { if (!r.ok) throw 0; return r.blob(); })).then(mk).catch(() => mk(im)).catch(viaCanvas).then(out => { im.onload = im.onerror = null; im.src = ''; done(out); });
      };
      MJ.Preload.src(im, src);   // v4.65 저장해 둔 그림이 있으면 그것부터
    });
    liteNext();
  }

  function img(path) {
    if (!path) return null;
    let e = cache.get(path);
    if (e) e.used = performance.now();
    if (!e && /#lite$/.test(path)) { e = { state: 'loading', img: null, used: performance.now() }; cache.set(path, e); loadLite(path, e); }
    if (!e && /#half$/.test(path)) {
      /* 절반 시트: 원본을 불러와 가로세로 절반으로 줄인 그림만 남김 (원본은 바로 놓아 줌) */
      const src = path.slice(0, -5), im = new Image();
      e = { state: 'loading', img: null, used: performance.now() };
      cache.set(path, e);
      const done = out => { if (cache.get(path) !== e) { if (out && out.close) out.close(); return; } e.img = out; e.state = 'ok'; setTimeout(trim, 0); listeners.forEach(fn => fn(path)); };
      const viaCanvas = () => {
        const c = document.createElement('canvas'); c.width = Math.max(1, im.naturalWidth >> 1); c.height = Math.max(1, im.naturalHeight >> 1);
        const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(im, 0, 0, c.width, c.height); im.src = ''; done(c);
      };
      im.onload = () => {
        im.onload = im.onerror = null;   // v4.45 비울 때 나는 오류 신호로 '없는 그림' 처리되지 않게
        if (window.createImageBitmap) {
          createImageBitmap(im, { resizeWidth: Math.max(1, im.naturalWidth >> 1), resizeHeight: Math.max(1, im.naturalHeight >> 1), resizeQuality: 'high' })
            .then(b => { im.src = ''; done(b); }, viaCanvas);
        } else viaCanvas();
      };
      im.onerror = () => { e.state = 'missing'; };
      MJ.Preload.src(im, src);
    }
    if (!e) {
      const im = new Image();
      e = { state: 'loading', img: im, used: performance.now() };
      cache.set(path, e);
      // 큰 시트는 미리 디코딩해 두어 처음 그릴 때 화면이 멈칫하지 않게
      const ok = () => { if (cache.get(path) !== e) return; e.state = 'ok'; if (isSheet(path)) setTimeout(trim, 0); listeners.forEach(fn => fn(path)); };
      im.onload = () => { if (im.decode) im.decode().then(ok, ok); else ok(); };
      im.onerror = () => { e.state = 'missing'; };
      MJ.Preload.src(im, path);
    }
    return e.state === 'ok' ? e.img : null;
  }
  function status(path) { const e = cache.get(path); return e ? e.state : 'unknown'; }
  function onLoad(fn) { listeners.push(fn); }

  function forget(path) { const e = cache.get(path); if (e && e.state === 'missing') cache.delete(path); }   // v4.65 못 받았던 그림을 다시 시도
  /* v4.65 꾸미기 구성에 필요한 기물 시트 경로 목록 */
  function sheetsOf(L, both) {
    const out = [];
    ['cho', 'han'].forEach(s => MJ.CONFIG.skinnableTypes.concat('K').forEach(t => {
      const sk = t === 'K' ? MJ.Registry.get('king', (L.kings || {})[s]) : MJ.Registry.get('skin', ((L.skins || {})[s] || {})[t]);
      const sp = sk && sk.sprite && MJ.spriteFor(sk.sprite, s, t); if (sp) out.push(sp.sheet);
    }));
    if (MJ.Dual && !both && (MJ.Dual.uses(L, 'cho') || MJ.Dual.uses(L, 'han'))) sheetsOf(MJ.Dual.full(L, true), true).concat(sheetsOf(MJ.Dual.full(L, false), true)).forEach(p => { if (!out.includes(p)) out.push(p); });   // v4.80 각성 스킨 시트까지
    return out;
  }
  /* 꾸미기 구성에 필요한 스프라이트 시트·장기판 이미지를 미리 불러옴 (첫 변신 때 끊김 방지) */
  function preloadLoadout(L) {
    if (!L) return;
    const keep = sheetsOf(L);
    const B = MJ.Registry.get('board', L.board); if (B && B.image) img(B.image);
    keep.forEach(p => img(p));
    pin(keep.concat([...extraPins]));
  }
  /* v4.81 새 판을 시작할 때: 이번 판에 안 쓰는 큰 그림(기물 시트·왕 큰 그림·장기판)을 놓아 줌.
     왕 큰 그림은 한 장이 20MB 라, 스킨을 바꿔 가며 여러 판 두면 폰 메모리가 가득 차 느려지거나 꺼지던 것 */
  function settle(L, boards) {
    if (!L) return null; const keep = new Set(sheetsOf(L).concat([...extraPins])), now = performance.now(), full = MJ.Dual && (MJ.Dual.uses(L, 'cho') || MJ.Dual.uses(L, 'han')) ? [L, MJ.Dual.full(L, true), MJ.Dual.full(L, false)] : [L];
    full.forEach(q => ['cho', 'han'].forEach(s => { const h = MJ.kingHD && MJ.kingHD(MJ.Registry.get('king', (q.kings || {})[s]), s); if (h) { keep.add(h.sheet); keep.add(h.one); } }));
    (boards || []).concat(L.board).forEach(id => { const B = MJ.Registry.get('board', id); if (B && B.image) keep.add(B.image); });
    let n = 0; cache.forEach((e, p) => {
      if (e.state !== 'ok' || keep.has(p) || now - e.used < 1500 || !/\/(pieces|kings|boards)\//.test(p)) return;
      if (isSheet(p)) release(e); cache.delete(p); n++;   // 왕·장기판 그림은 화면에 남아 있을 수 있어 연결만 끊음 → 안 쓰이면 브라우저가 비움
    });
    [MJ.PieceArt, MJ.Tween].forEach(m => { if (m && m.forget) m.forget(keep); });
    if (n) [MJ.GFX5, MJ.UnitFX].forEach(m => { if (m && m.forget) m.forget(); }); return n;
  }
  // 대국 중 상대 꾸미기(멀티) 등 추가로 쥐고 있을 시트
  const extraPins = new Set();
  function pinExtra(paths) { extraPins.clear(); (paths || []).forEach(p => p && extraPins.add(p)); pinned = new Set([...pinned, ...extraPins]); }

  function debugInfo() { let n = 0, b = 0; cache.forEach((e, p) => { if (e.state === 'ok' && isSheet(p)) { n++; b += bytes(e); } }); return { sheets: n, mb: Math.round(b / 1e6), budget: BUDGET / 1e6 }; }
  return { img, fill, status, forget, settle, sheetsOf, onLoad, preloadLoadout, pinExtra, trim, debugInfo };
})();
