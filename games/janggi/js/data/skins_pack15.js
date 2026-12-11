/* =========================================================
 * 기물 스킨 팩 15 — 에스파 (사용자 제공 시트 가공)
 *  - 가공: 칸 자동 분할 → 크로마키 제거 → 240x200 칸·장기알 중심 맞춤 → 장기알 크기 통일(72px)
 *  - 초 궁은 '楚', 한 졸은 '兵' 으로 장기알 글자를 바꾼 시트를 따로 둠
 * ========================================================= */
MJ.SPRITE_AESPA = { base: 'assets/images/pieces/aespa/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":9},"attack":{"row":2,"n":15},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"dance":{"row":7,"n":8}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":9},"attack":{"row":2,"n":15},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":9},"dance":{"row":7,"n":8}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":9},"attack":{"row":2,"n":15},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":7}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":9},"attack":{"row":2,"n":15},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":7}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":7},"attack":{"row":2,"n":16},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":7},"attack":{"row":2,"n":16},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":16},"hit":{"row":3,"n":6},"death":{"row":4,"n":7},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":16},"hit":{"row":3,"n":6},"death":{"row":4,"n":7},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":8},"attack":{"row":2,"n":16},"hit":{"row":3,"n":6},"death":{"row":4,"n":4},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":7}},"tokenFrames":{"transform":[0],"revert":[2]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":8},"attack":{"row":2,"n":16},"hit":{"row":3,"n":6},"death":{"row":4,"n":4},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":7}},"tokenFrames":{"transform":[0],"revert":[2]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":16},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":16},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":16},"hit":{"row":3,"n":2},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[2]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":16},"hit":{"row":3,"n":2},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[2]}}} };
MJ.register('skin', [
  {
    id: 'aespa', name: '에스파', desc: '두 세계의 여왕·크롬 걸크러시·글리치 해커·마그넷 하트·드림 버블·아바타 나이트·파스텔 루키 — 무대 위에서 변신하는 아이돌들', tags: ['귀여움', '아이돌'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_AESPA,
  },
]);
MJ.register('king', [
  {
    id: 'aespa-king', side: 'any', name: '두 세계의 여왕', title: '현실과 가상을 잇는 무대의 주인', glyph: { cho: '楚', han: '漢' }, emoji: '👑',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ff9ad8' },
    sprite: { base: MJ.SPRITE_AESPA.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_AESPA.manifest.cho_K, han_K: MJ.SPRITE_AESPA.manifest.han_K } },
    quotes: {
      select: ['무대 위로, 시작할게!', '두 세계가 하나로!'], check: ['센터는 내 거야, 장군!', '하트 빔 발사!'],
      capture: ['앵콜은 없어~', '완벽한 퍼포먼스!'], checked: ['어머, 박자 놓쳤다!', '아직 엔딩 아니야!'],
      win: ['오늘 무대도 대성공!'], lose: ['다음 무대에선… 꼭!'],
    },
  },
]);
