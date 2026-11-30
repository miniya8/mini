/* =========================================================
 * 기물 스킨 팩 7 — 케이팝 아이돌 · 격투가 (사용자 제공 시트 가공)
 *  - 시트 가공: tools/sheet_extract/idol_seg.py → build_idol.py
 *  - 아이돌: 대기 중 5~10초마다 장기알이 변신해 댄스를 춤 (시트의 dance 줄)
 *  - 격투가: 포(대포)·마(기공탄)·상(지면 충격파) 원거리
 * ========================================================= */
MJ.SPRITE_IDOL = { base: 'assets/images/pieces/idol/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":5},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":5},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1},"dance":{"row":8,"n":11}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1},"dance":{"row":8,"n":11}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":2},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"dance":{"row":7,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":2},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"dance":{"row":7,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.SPRITE_KOF = { base: 'assets/images/pieces/kof/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":4},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":4},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}}} };

MJ.register('skin', [
  {
    id: 'idol', projStyle: { H: 'heart' }, name: '케이팝 아이돌', desc: '세일러·리본·사이버·스테이지 아이돌로 변신 — 쉬는 동안 가끔 댄스 공연', tags: ['귀여움', '현대'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_IDOL,
  },
  {
    id: 'kof', name: 'KOF', desc: '도복 격투가·돌진 권투가·기공 무술가·대포 파이터로 변신', tags: ['액션', '격투'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_KOF,
  },
]);

const SPR7 = (base, m) => ({ base, frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1, manifest: { cho_K: m.cho_K, han_K: m.han_K } });
MJ.register('king', [
  {
    id: 'idol-king', side: 'any', name: '아이돌 리더', title: '무대의 여왕', glyph: { cho: '楚', han: '漢' }, emoji: '🎤',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ffe36b' },
    sprite: SPR7('assets/images/pieces/idol/', MJ.SPRITE_IDOL.manifest),
    quotes: {
      select: ['무대 시작!', '모두 나를 봐!'], check: ['장군! 앵콜은 없어', '센터는 나야!'],
      capture: ['무대에서 내려가!', '팬서비스 끝!'], checked: ['어머, 위험해!', '매니저 어딨어?!'],
      win: ['우승 트로피는 내 거야!'], lose: ['오늘 무대는… 여기까지…'],
    },
  },
  {
    id: 'kof-king', side: 'any', name: 'KOF 왕', title: '용의 기공 대사부', glyph: { cho: '楚', han: '漢' }, emoji: '🐉',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#5dff7a' },
    sprite: SPR7('assets/images/pieces/kof/', MJ.SPRITE_KOF.manifest),
    quotes: {
      select: ['기를 모아라!', '한 수 겨뤄 보자'], check: ['장군! 피할 곳은 없다', '용의 기운을 받아라!'],
      capture: ['한 방이면 충분하다', '수련이 부족하군'], checked: ['제법이구나!', '이 정도로는 안 쓰러진다'],
      win: ['K.O.! 내 승리다'], lose: ['내가… 졌다…'],
    },
  },
]);
