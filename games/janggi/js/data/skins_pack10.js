/* =========================================================
 * 기물 스킨 팩 10 — 마법사 (사용자 제공 시트 가공)
 *  - 시트 가공: tools/sheet_extract/wizard_seg.py → build_wizard.py (army_seg 방식)
 *  - 궁: 시간과 별의 대마법사 · 차: 골렘 전투 마법사 · 포: 화염 마녀 · 마: 폭풍 기마 마법사
 *    상: 얼음 마녀 · 사: 성스러운 빛의 수호자 · 졸: 꼬마 견습 마법사
 *  - IDLE 줄 = 대기 동작(dance): 쉬는 동안 가끔 주문을 외우거나 빛을 모음
 *  - 포·상·마는 원거리 마법(불덩이·얼음 결정·번개)을 날림
 * ========================================================= */
MJ.SPRITE_WIZARD = { base: 'assets/images/pieces/wizard/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":8}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":8}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":3},"revert":{"row":5,"n":3},"dance":{"row":6,"n":9}},"tokenFrames":{"transform":[0],"revert":[2]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":3},"revert":{"row":5,"n":3},"dance":{"row":6,"n":9}},"tokenFrames":{"transform":[0],"revert":[2]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.register('skin', [
  {
    id: 'wizard', name: '마법사', desc: '골렘·화염·폭풍·얼음·빛의 마법사와 꼬마 견습생 — 불덩이·얼음·번개 마법을 날려요', tags: ['판타지', '귀여움'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_WIZARD,
  },
]);

MJ.register('king', [
  {
    id: 'wizard-king', side: 'any', name: '대마법사', title: '시간과 별의 대마법사', glyph: { cho: '楚', han: '漢' }, emoji: '🧙',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#c79bff' },
    sprite: { base: 'assets/images/pieces/wizard/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
      manifest: { cho_K: MJ.SPRITE_WIZARD.manifest.cho_K, han_K: MJ.SPRITE_WIZARD.manifest.han_K } },
    quotes: {
      select: ['별들이 길을 알려 주는구나.', '시간은 내 편이다.'], check: ['장군! 별이 떨어진다!', '시간이 멈췄다, 장군!'],
      capture: ['운명이 정해졌다.', '별빛에 사라져라!'], checked: ['흠… 시간을 되돌려야겠군.', '이 정도 주문쯤이야!'],
      win: ['모든 것은 별이 예언한 대로다.'], lose: ['시간이… 부족했구나…'],
    },
  },
]);
