/* =========================================================
 * 한나라 왕 시트 연결 · 빠진 기물 시트 연결 (v2.9)
 *  예전 왕들은 한나라도 초나라 시트(楚 장기알)를 같이 썼음 →
 *  tools/sheet_extract/hanlib.py 로 만든 빨강 + 漢 시트로 바꿔 연결
 *  파일 이름: 스킨 폴더는 han_K.webp, kingpack 은 {이름}_han.webp
 * ========================================================= */
(function () {
  const HAS = { 'fighters/': 1, 'pirates/': 1, 'saiyans/': 1, 'fantasy/': 1, 'medieval/': 1, 'stock/': 1, 'kingpack/': 1 };
  const fix = d => {
    const sp = d && d.sprite, M = sp && sp.manifest;
    if (!M || !M.cho_K || !M.han_K || M.cho_K.file !== M.han_K.file) return;
    const dir = (sp.base || '').split('pieces/')[1];
    if (!HAS[dir]) return;
    M.han_K = Object.assign({}, M.cho_K, { file: M.cho_K.file === 'cho_K' ? 'han_K' : M.cho_K.file + '_han' });
  };
  MJ.Registry.list('skin').forEach(fix);
  // 스트리트파이터 스킨: 사(士) 시트가 없어서 차(춘리) 시트를 보라색 + 士 장기알로 바꿔 만든 cho_A 연결
  const sf = MJ.Registry.get('skin', 'fighters'), SM = sf && sf.sprite && sf.sprite.manifest;
  if (SM && SM.cho_R && !SM.cho_A) { SM.cho_A = Object.assign({}, SM.cho_R, { file: 'cho_A' }); SM.han_A = SM.cho_A; }
  MJ.Registry.list('king').forEach(fix);
})();
