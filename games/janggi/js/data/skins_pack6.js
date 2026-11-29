/* =========================================================
 * 왕 스킨 팩 6 — 치비(꼬마) 왕 5종 (사용자 제공 시트 가공)
 *  - 초나라 = 원본(초록), 한나라 = 붉은 톤으로 자동 변환 + 장기알 글자 漢
 *  - 시트 가공: tools/sheet_extract/chibi_seg.py → build_chibi.py
 *  - 이름은 name 만 바꾸면 됩니다
 * ========================================================= */
const CHIBI = (id, m) => {
  const han = Object.assign({}, m, { file: id + '_han', tokenFrames: m.tokenFrames });
  return { base: 'assets/images/pieces/chibi/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 10, face: 1, manifest: { cho_K: m, han_K: han } };
};
MJ.register('king', [
  {
    id: 'king-chibi1', side: 'any', name: '홍구', title: '투구 쓴 꼬마 왕', glyph: { cho: '楚', han: '漢' }, emoji: '🪖',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dff8a' },
    sprite: CHIBI('chibi1', {"file":"chibi1_cho","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['내가 왕이다!', '가자~!'], check: ['장군이야!', '꼼짝 마!'],
      capture: ['에잇!', '내 거야!'], checked: ['으앗!', '살려줘~'],
      win: ['이겼다~ 내가 최고!'], lose: ['으앙… 다음엔 이길 거야!'],
    },
    voice: 'king-chibi1',
  },
  {
    id: 'king-chibi2', side: 'any', name: '현조', title: '선글라스 꼬마 왕', glyph: { cho: '楚', han: '漢' }, emoji: '🕶️',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dff8a' },
    sprite: CHIBI('chibi2', {"file":"chibi2_cho","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['내가 왕이다!', '가자~!'], check: ['장군이야!', '꼼짝 마!'],
      capture: ['에잇!', '내 거야!'], checked: ['으앗!', '살려줘~'],
      win: ['이겼다~ 내가 최고!'], lose: ['으앙… 다음엔 이길 거야!'],
    },
    voice: 'king-chibi2',
  },
  {
    id: 'king-chibi3', side: 'any', name: '하돌', title: '정장 입은 꼬마 왕', glyph: { cho: '楚', han: '漢' }, emoji: '👔',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dff8a' },
    sprite: CHIBI('chibi3', {"file":"chibi3_cho","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['내가 왕이다!', '가자~!'], check: ['장군이야!', '꼼짝 마!'],
      capture: ['에잇!', '내 거야!'], checked: ['으앗!', '살려줘~'],
      win: ['이겼다~ 내가 최고!'], lose: ['으앙… 다음엔 이길 거야!'],
    },
    voice: 'king-chibi3',
  },
  {
    id: 'king-chibi4', side: 'any', name: '창궈니', title: '모자 쓴 꼬마 왕', glyph: { cho: '楚', han: '漢' }, emoji: '🧢',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dff8a' },
    sprite: CHIBI('chibi4', {"file":"chibi4_cho","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":5},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['내가 왕이다!', '가자~!'], check: ['장군이야!', '꼼짝 마!'],
      capture: ['에잇!', '내 거야!'], checked: ['으앗!', '살려줘~'],
      win: ['이겼다~ 내가 최고!'], lose: ['으앙… 다음엔 이길 거야!'],
    },
    voice: 'king-chibi4',
  },
  {
    id: 'king-chibi5', side: 'any', name: '미니', title: '망토 두른 꼬마 왕', glyph: { cho: '楚', han: '漢' }, emoji: '🦸',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dff8a' },
    sprite: CHIBI('chibi5', {"file":"chibi5_cho","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['내가 왕이다!', '가자~!'], check: ['장군이야!', '꼼짝 마!'],
      capture: ['에잇!', '내 거야!'], checked: ['으앗!', '살려줘~'],
      win: ['이겼다~ 내가 최고!'], lose: ['으앙… 다음엔 이길 거야!'],
    },
    voice: 'king-chibi5',
  },
]);
