/* =========================================================
 * 기물 스킨 팩 12 — 무협 전설 (v4.32 케이팝 스타즈 삭제) (사용자 제공 시트 가공)
 *  - 가공: tools/sheet_extract/idolwx_seg.py → build_idolwx.py
 *  - 무협 전설: 궁 천하무림맹주 · 차 도왕 · 포 암기 고수 · 마 창기병 · 상 철장 무승 · 사 매화 검녀 · 졸 개방 꼬마
 *  - 대기 줄 = 쉬는 동안 가끔 나오는 대기 동작(기공 운기)
 *  - 원거리: 무협 포(암기)·상(장풍)·마(용 창기)
 * ========================================================= */
MJ.SPRITE_WUXIA = { base: 'assets/images/pieces/wuxia/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":9},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":9},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.register('skin', [
  {
    id: 'wuxia', name: '무협 전설', desc: '도왕·암기 고수·창기병·철장 무승·매화 검녀·개방 꼬마 — 암기·장풍·용 창기를 쓰는 강호의 고수들', tags: ['동양', '멋짐'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_WUXIA,
  },
]);
const KSP = (S) => ({ base: S.base, frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1, manifest: { cho_K: S.manifest.cho_K, han_K: S.manifest.han_K } });
MJ.register('king', [
  {
    id: 'wuxia-king', side: 'any', name: '무림맹주', title: '천하를 다스리는 무림의 지존', glyph: { cho: '楚', han: '漢' }, emoji: '🗡️',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ffe7a8' },
    sprite: KSP(MJ.SPRITE_WUXIA),
    quotes: {
      select: ['강호의 도리를 보여 주마.', '검은 마음을 따른다.'], check: ['천검귀일, 장군이다.', '피할 곳은 없다.'],
      capture: ['일검에 끝내 주지.', '하수로구나.'], checked: ['흠, 제법이군.', '내공이 흐트러졌군…'],
      win: ['천하는 하나로 돌아간다.'], lose: ['강호는 넓구나… 졌다.'],
    },
  },
]);
