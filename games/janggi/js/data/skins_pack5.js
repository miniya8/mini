/* =========================================================
 * 기물 스킨 팩 5 — 중세 기사단 · 주식 트레이더 (사용자 제공 시트 가공)
 *  - 시트 가공: tools/sheet_extract/darkbg.py + dark_seg.py → build_dark.py
 *  - 중세 기사단: 포(공성 대포)·마(기마 석궁)·상(공성 코끼리 발리스타) 원거리
 *  - 주식 트레이더: 포(로켓포)·마(데이트레이더 석궁)·상(가치투자 망원경) 원거리
 * ========================================================= */
MJ.SPRITE_MEDIEVAL = { base: 'assets/images/pieces/medieval/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.SPRITE_STOCK = { base: 'assets/images/pieces/stock/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}}} };

MJ.register('skin', [
  {
    id: 'medieval', projStyle: { H: 'arrow' }, name: '중세 기사단', desc: '보병·창기병·공성 대포·기마 석궁·전투 코끼리·근위 기사·군주로 변신', tags: ['판타지', '중세'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_MEDIEVAL,
  },
  {
    id: 'stock', projStyle: { C: 'rocket', E: 'coin', H: 'coin' }, name: '주식 트레이더', desc: '개미·황소 기관·데이트레이더 말·가치투자 코끼리·로켓포 트레이더·리스크 관리자·CEO 펀드매니저', tags: ['코믹', '현대'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_STOCK,
  },
]);

const SPR1 = (base, m) => ({ base, frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1, manifest: { cho_K: m, han_K: m } });
MJ.register('king', [
  {
    id: 'medieval-king', side: 'any', name: '중세 군주', title: '황금검의 왕', glyph: { cho: '楚', han: '漢' }, emoji: '👑',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dff8a' },
    sprite: SPR1('assets/images/pieces/medieval/', {"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['왕국을 위하여!', '검을 들어라!'], check: ['장군이다!', '무릎을 꿇어라!'],
      capture: ['왕의 검을 받아라!', '물러서라!'], checked: ['감히 왕을!', '근위대는 어디 있느냐!'],
      win: ['왕국의 승리다!'], lose: ['왕관이… 떨어졌군…'],
    },
    voice: 'medieval-king',
  },
  {
    id: 'ceo-king', side: 'any', name: 'CEO 펀드매니저', title: '시장의 지배자', glyph: { cho: '楚', han: '漢' }, emoji: '📈',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#4dff9a' },
    sprite: SPR1('assets/images/pieces/stock/', {"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['오늘도 상한가!', '매수 시작!'], check: ['장군! 손절할 시간이야', '풀매수 들어간다!'],
      capture: ['청산!', '물타기 실패했군?'], checked: ['하락장인가…', '리스크 관리 들어가!'],
      win: ['수익률 +999%!'], lose: ['-99%… 상장폐지…'],
    },
    voice: 'ceo-king',
  },
]);
