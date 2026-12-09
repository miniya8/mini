/* =========================================================
 * 기물 스킨 팩 8 — 조선병사 (사용자 제공 시트 가공) · 현대군인은 v4.22에서 삭제
 *  - 시트 가공: tools/sheet_extract/army_seg.py → build_army.py
 *    (배경이 군복과 비슷해서 칸마다 '가장자리와 이어진 배경만' 지우는 방식)
 *  - 조선병사: 포 화포 · 마 기마 궁술 · 상 돌팔매·활
 * ========================================================= */
MJ.SPRITE_JOSEON = { base: 'assets/images/pieces/joseon/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":7},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":7},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}}} };

MJ.register('skin', [
  {
    id: 'joseon', name: '조선병사', desc: '창병·검객 호위무사·기마 궁수·화포수·방패 선봉 — 조선의 군대', tags: ['전통', '조선'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_JOSEON,
  },
]);

const SPR8 = (base, m) => ({ base, frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1, manifest: { cho_K: m.cho_K, han_K: m.han_K } });
MJ.register('king', [
  {
    id: 'joseon-king', side: 'any', name: '조선 대장군', title: '용검의 대장군', glyph: { cho: '楚', han: '漢' }, emoji: '🐉',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#9dff7a' },
    sprite: SPR8('assets/images/pieces/joseon/', MJ.SPRITE_JOSEON.manifest),
    quotes: {
      select: ['진을 펼쳐라!', '북을 울려라'], check: ['장군이오! 물러설 곳 없다', '용검을 받아라!'],
      capture: ['적장을 베었다!', '한 놈 쓰러뜨렸다'], checked: ['대장군을 지켜라!', '진이 무너진다!'],
      win: ['이 싸움, 우리가 이겼노라!'], lose: ['분하구나… 물러나라…'],
    },
  },
]);
