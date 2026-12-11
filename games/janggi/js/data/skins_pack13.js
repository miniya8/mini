/* =========================================================
 * 기물 스킨 팩 13 — 블리치(사신 군단) (사용자 제공 시트 가공)
 *  - 가공: tools/sheet_extract/bleachyokai_seg.py → build_bleachyokai.py
 *  - 블리치: 궁 총대장 사신 · 차 대검 사신 · 포 귀도술사 · 마 번개 검사 · 상 백의 궁수 · 사 방패 부관 · 졸 신참 사신
 *  - 원거리: 블리치 포(귀도)·마(번개 참격)·상(영자 화살) 
 * ========================================================= */
MJ.SPRITE_BLEACH = { base: 'assets/images/pieces/bleach/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":5},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":5},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":9},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":9},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.register('skin', [
  {
    id: 'bleach', name: '블리치', desc: '대검 사신·귀도술사·번개 검사·백의 궁수·방패 부관·신참 사신 — 참백도와 귀도로 싸우는 사신 군단', tags: ['멋짐', '애니'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_BLEACH,
  },
]);
const KSP13 = (S) => ({ base: S.base, frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1, manifest: { cho_K: S.manifest.cho_K, han_K: S.manifest.han_K } });
MJ.register('king', [
  {
    id: 'bleach-king', side: 'any', name: '총대장 사신', title: '호정을 이끄는 사신의 우두머리', glyph: { cho: '楚', han: '漢' }, emoji: '⚔️',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ff7a3a' },
    sprite: KSP13(MJ.SPRITE_BLEACH),
    quotes: {
      select: ['만상일체, 모두 재가 되어라.', '호정의 이름으로 나선다.'], check: ['해방! 장군이다.', '도망칠 곳은 없다.'],
      capture: ['한 칼이면 충분하다.', '혼백까지 베어 주마.'], checked: ['흠… 제법이군.', '영압이 흔들렸나.'],
      win: ['이것이 사신의 힘이다.'], lose: ['오늘은… 네 칼이 더 빨랐군.'],
    },
  },
]);
