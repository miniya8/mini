/* =========================================================
 * 기물 스킨 팩 9 — 축구대표 (사용자 제공 시트 가공)
 *  - 시트 가공: tools/sheet_extract/soccer_seg.py → build_soccer.py (army_seg 방식)
 *  - IDLE 줄 = 대기 동작(dance): 공 트래핑·응원·스트레칭이 쉬는 동안 가끔 나옴
 *  - 차(스트라이커)는 근접 줄의 공 칸을 떼어 '슛'(원거리)으로, 포·상·마도 공을 차서 날림
 * ========================================================= */
MJ.SPRITE_SOCCER = { base: 'assets/images/pieces/soccer/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":11},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":11},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[5]}}} };

MJ.register('skin', [
  {
    id: 'soccer', name: '축구대표', desc: '스트라이커·프리킥 키커·윙어·수비수·골키퍼·유망주 — 공을 차서 상대를 쓰러뜨려요', tags: ['스포츠', '귀여움'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_SOCCER,
  },
]);

MJ.register('king', [
  {
    id: 'soccer-king', side: 'any', name: '축구 감독', title: '대표팀 사령탑', glyph: { cho: '楚', han: '漢' }, emoji: '⚽',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dffb0' },
    sprite: { base: 'assets/images/pieces/soccer/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
      manifest: { cho_K: MJ.SPRITE_SOCCER.manifest.cho_K, han_K: MJ.SPRITE_SOCCER.manifest.han_K } },
    quotes: {
      select: ['전술대로 간다!', '자, 압박해!'], check: ['장군! 골문 앞이다!', '마무리해!'],
      capture: ['나이스 플레이!', '바로 그거야!'], checked: ['수비! 수비!', '라인 내려!'],
      win: ['우승이다! 모두 수고했어!'], lose: ['다음 경기는… 이긴다…'],
    },
  },
]);
