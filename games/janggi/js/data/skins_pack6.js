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
    id: 'king-chibi1', side: 'any', name: '홍구', title: '👑 비취 투구 대장군', glyph: { cho: '楚', han: '漢' }, emoji: '🪖',
    special: { theme: 'jade' },
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#7dff8a' },
    // 새 시트: 열대 휴가 왕 (tools/sheet_extract/hongu_seg.py → build_hongu.py)
    sprite: Object.assign(CHIBI('hongu', {"file":"hongu_cho","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":4},"attack":{"row":2,"n":5},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":4},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[3]}}), { fps: 9 }),
    quotes: {
      select: ['비취 투구 홍구, 출전이다!', '내 창끝을 막을 자 누구냐!', '대장군 홍구 납시오!'],
      check: ['장군이다! 비취의 일격!', '꼼짝 마라, 홍구가 왔다!', '도망칠 곳은 없다!'],
      capture: ['비취 베기!', '한 칼에 끝!', '이것이 대장군의 힘!'],
      checked: ['큭… 투구는 아직 멀쩡하다!', '이 정도로는 안 쓰러져!'],
      win: ['대장군 홍구의 완승이다!', '비취 투구는 지지 않는다!'],
      lose: ['다음 출전엔 반드시 이긴다…!'],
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
    id: 'king-chibi5', side: 'any', name: '미니', title: '👑 전설의 망토 대왕', glyph: { cho: '楚', han: '漢' }, emoji: '🦸',
    special: { theme: 'hero' },
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ffd34d' },
    sprite: CHIBI('chibi5', {"file":"chibi5_cho","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ['전설의 망토 대왕, 미니 등장!', '망토가 휘날린다~ 가자!', '미니가 왔으니 걱정 마!'],
      check: ['장군! 미니 황금검이다!', '망토 펄럭~ 꼼짝 마!', '왕관의 이름으로 장군!'],
      capture: ['황금 베기!', '미니 펀치~!', '이건 내 거야!'],
      checked: ['앗! 망토 잡지 마!', '대왕은 안 쓰러져!'],
      win: ['전설은 계속된다~ 미니 승리!', '황금 왕관은 내 거야!'],
      lose: ['으앙… 다음엔 전설이 될 거야!'],
    },
    voice: 'king-chibi5',
  },
]);
