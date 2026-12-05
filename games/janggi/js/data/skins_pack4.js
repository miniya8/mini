/* =========================================================
 * 기물 스킨 팩 4 — 영웅 왕 (판타지 기사단은 v4.8에서 삭제) (사용자 제공 시트를 가공)
 *  - 판타지 기사단: 포(마법사)·상(엘프 궁수)·마(페가수스 기사)는 원거리 공격
 *  - 영웅 왕: 왕 꾸미기에서 선택 → 궁이 그 캐릭터로 변신
 * 시트 가공: tools/sheet_extract/fantasy_seg.py, kings_seg.py → build_fantasy.py, build_kings.py
 * ========================================================= */
/* v4.8: 판타지 기사단 스킨은 품질 정리로 삭제 — 영웅 왕(오공)만 남김 */

const HERO = (file, m) => ({ base: 'assets/images/pieces/kingpack/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1, manifest: { cho_K: m, han_K: m } });
MJ.register('king', [
  {
    id: 'hero-goku', side: 'any', name: '오공', title: '초사이어인 전사', glyph: { cho: '楚', han: '漢' }, emoji: '🐉',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ffd23a' },
    sprite: HERO('goku', {"file":"goku","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ["기를 모은다!", "간다!"], check: ['장군이다!', '에너지파 간다!'],
      capture: ["에너지파 간다!", "더 강한 놈 없어?"], checked: ["꽤 하는데!", "이제 시작이야!"],
      win: ['내가 이겼다!'], lose: ['다음엔 꼭 이긴다…'],
    },
    voice: 'hero-goku',
  },
]);
