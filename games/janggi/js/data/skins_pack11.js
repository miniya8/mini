/* =========================================================
 * 기물 스킨 팩 11 — 건담 (메카 군단, 사용자 제공 시트 가공)
 *  - 가공: tools/sheet_extract/gundam_seg.py → build_gundam.py
 *  - 궁: 황제 지휘 건담 · 차: 중돌격 드릴 랜서 · 포: 포격 캐논 · 마: 쾌속 저격 건담
 *    상: 요새 미사일 · 사: 수호 방패 · 졸: 꼬마 보병 메카
 *  - 포·상·마는 원거리(포탄·미사일·빔)를 날림, 대기 줄은 쉬는 동안 가끔 나오는 대기 동작
 * ========================================================= */
MJ.SPRITE_GUNDAM = { base: 'assets/images/pieces/gundam/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":8},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":8},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.register('skin', [
  {
    id: 'gundam', name: '건담', desc: '드릴 랜서·포격 캐논·저격 빔·미사일 요새·방패 수호기 — 빔과 미사일을 쏘는 메카 군단', tags: ['메카', '멋짐'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_GUNDAM,
  },
]);
MJ.register('king', [
  {
    id: 'gundam-king', side: 'any', name: '황제 건담', title: '메카 군단 총지휘관', glyph: { cho: '楚', han: '漢' }, emoji: '🤖',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ffcf3a' },
    sprite: { base: 'assets/images/pieces/gundam/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
      manifest: { cho_K: MJ.SPRITE_GUNDAM.manifest.cho_K, han_K: MJ.SPRITE_GUNDAM.manifest.han_K } },
    quotes: {
      select: ['전 기체, 출격 준비!', '황제 건담, 기동한다!'], check: ['장군! 전 화력 집중!', '조준 완료, 장군이다!'],
      capture: ['목표 격파!', '빔 세이버, 일섬!'], checked: ['장갑 손상… 아직 움직인다!', '방어 진형!'],
      win: ['작전 성공. 전 기체 귀환하라.'], lose: ['기체 대파… 퇴각한다…'],
    },
  },
]);
