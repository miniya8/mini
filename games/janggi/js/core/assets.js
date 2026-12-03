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
  function bytes(e) { return e.img && e.img.naturalWidth ? e.img.naturalWidth * e.img.naturalHeight * 4 : 0; }
  function trim() {
    let tot = 0; const list = [];
    cache.forEach((e, p) => { if (e.state === 'ok' && isSheet(p)) { tot += bytes(e); if (!pinned.has(p)) list.push([p, e]); } });
    if (tot <= BUDGET) return;
    const now = performance.now();
    list.sort((a, b) => a[1].used - b[1].used);
    for (const [p, e] of list) {
      if (tot <= BUDGET * 0.8) break;
      if (now - e.used < 2500) continue;   // 방금 쓴 건 남김 (다시 불러오기 반복 방지)
      tot -= bytes(e); e.img.onload = e.img.onerror = null; e.img.src = ''; cache.delete(p);
    }
  }
  setInterval(trim, 3000);   // 둘러보기가 끝난 뒤에도 정리
  function pin(paths) { pinned = new Set(paths.filter(Boolean)); }

  function img(path) {
    if (!path) return null;
    let e = cache.get(path);
    if (e) e.used = performance.now();
    if (!e) {
      const im = new Image();
      e = { state: 'loading', img: im, used: performance.now() };
      cache.set(path, e);
      // 큰 시트는 미리 디코딩해 두어 처음 그릴 때 화면이 멈칫하지 않게
      const ok = () => { if (cache.get(path) !== e) return; e.state = 'ok'; if (isSheet(path)) setTimeout(trim, 0); listeners.forEach(fn => fn(path)); };
      im.onload = () => { if (im.decode) im.decode().then(ok, ok); else ok(); };
      im.onerror = () => { e.state = 'missing'; };
      im.src = path;
    }
    return e.state === 'ok' ? e.img : null;
  }
  function status(path) { const e = cache.get(path); return e ? e.state : 'unknown'; }
  function onLoad(fn) { listeners.push(fn); }

  /* 꾸미기 구성에 필요한 스프라이트 시트·장기판 이미지를 미리 불러옴 (첫 변신 때 끊김 방지) */
  function preloadLoadout(L) {
    if (!L) return;
    const keep = [];
    const B = MJ.Registry.get('board', L.board); if (B && B.image) img(B.image);
    ['cho', 'han'].forEach(s => {
      MJ.CONFIG.skinnableTypes.concat('K').forEach(t => {
        const sk = t === 'K' ? MJ.Registry.get('king', L.kings[s]) : MJ.Registry.get('skin', (L.skins[s] || {})[t]);
        const sp = sk && sk.sprite && MJ.spriteFor(sk.sprite, s, t);
        if (sp) { keep.push(sp.sheet); img(sp.sheet); }
      });
    });
    pin(keep.concat([...extraPins]));
  }
  // 대국 중 상대 꾸미기(멀티) 등 추가로 쥐고 있을 시트
  const extraPins = new Set();
  function pinExtra(paths) { extraPins.clear(); (paths || []).forEach(p => p && extraPins.add(p)); pinned = new Set([...pinned, ...extraPins]); }

  function debugInfo() { let n = 0, b = 0; cache.forEach((e, p) => { if (e.state === 'ok' && isSheet(p)) { n++; b += bytes(e); } }); return { sheets: n, mb: Math.round(b / 1e6), budget: BUDGET / 1e6 }; }
  return { img, fill, status, onLoad, preloadLoadout, pinExtra, trim, debugInfo };
})();
