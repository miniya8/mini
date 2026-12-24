/* =========================================================
 * v4.33 기물 스킨 팩 묶음 — 웹 파일 수를 줄이려고 skins_packNN.js 를 한 파일로 합침 (순서 그대로)
 *  새 스킨은 이 파일 끝에 "// ===== skins_packNN.js =====" 구역으로 덧붙이면 됨
 * ========================================================= */

// ===== skins_pack4.js =====
/* =========================================================
 * 기물 스킨 팩 4 — 영웅 왕 (판타지 기사단은 v4.8에서 삭제) (사용자 제공 시트를 가공)
 *  - 판타지 기사단: 포(마법사)·상(엘프 궁수)·마(페가수스 기사)는 원거리 공격
 *  - 영웅 왕: 왕 꾸미기에서 선택 → 궁이 그 캐릭터로 변신
 * 시트 가공: tools/sheet_extract/fantasy_seg.py, kings_seg.py → build_fantasy.py, build_kings.py
 * ========================================================= */
/* v4.8: 판타지 기사단 스킨은 품질 정리로 삭제 — 영웅 왕(오공)만 남김 */

const HERO = (file, m) => ({ base: 'assets/images/pieces/kingpack/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1, manifest: { cho_K: m, han_K: m } });
MJ.register('king', [
  {
    id: 'hero-goku', side: 'any', name: '오공', title: '초사이어인 전사', glyph: { cho: '楚', han: '漢' }, emoji: '🐉',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ffd23a' },
    sprite: HERO('goku', {"file":"goku","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":5},"attack":{"row":2,"n":6},"hit":{"row":3,"n":5},"death":{"row":4,"n":4},"revert":{"row":5,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}}),
    quotes: {
      select: ["기를 모은다!", "간다!"], check: ['장군이다!', '에너지파 간다!'],
      capture: ["에너지파 간다!", "더 강한 놈 없어?"], checked: ["꽤 하는데!", "이제 시작이야!"],
      win: ['내가 이겼다!'], lose: ['다음엔 꼭 이긴다…'],
    },
    voice: 'hero-goku',
  },
]);

// ===== skins_pack6.js =====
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

// ===== skins_pack11.js =====
/* =========================================================
 * 기물 스킨 팩 11 — 건담 (메카 군단, 사용자 제공 시트 가공)
 *  - 가공: tools/sheet_extract/gundam_seg.py → build_gundam.py
 *  - 궁: 황제 지휘 건담 · 차: 중돌격 드릴 랜서 · 포: 포격 캐논 · 마: 쾌속 저격 건담
 *    상: 요새 미사일 · 사: 수호 방패 · 졸: 꼬마 보병 메카
 *  - 포·상·마는 원거리(포탄·미사일·빔)를 날림, 대기 줄은 쉬는 동안 가끔 나오는 대기 동작
 * ========================================================= */
MJ.SPRITE_GUNDAM = { base: 'assets/images/pieces/gundam/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 12, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":9}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":9}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":8},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":8},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}}} };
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

// ===== skins_pack12.js =====
/* =========================================================
 * 기물 스킨 팩 12 — 무협 전설 (v4.32 케이팝 스타즈 삭제) (사용자 제공 시트 가공)
 *  - 가공: tools/sheet_extract/idolwx_seg.py → build_idolwx.py
 *  - 무협 전설: 궁 천하무림맹주 · 차 도왕 · 포 암기 고수 · 마 창기병 · 상 철장 무승 · 사 매화 검녀 · 졸 개방 꼬마
 *  - 대기 줄 = 쉬는 동안 가끔 나오는 대기 동작(기공 운기)
 *  - 원거리: 무협 포(암기)·상(장풍)·마(용 창기)
 * ========================================================= */
MJ.SPRITE_WUXIA = { base: 'assets/images/pieces/wuxia/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":7},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":9},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":9},"attack":{"row":2,"n":8},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":5},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[2,3]}}} };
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

// ===== skins_pack13.js =====
/* =========================================================
 * 기물 스킨 팩 13 — 블리치(사신 군단) (사용자 제공 시트 가공)
 *  - 가공: tools/sheet_extract/bleachyokai_seg.py → build_bleachyokai.py
 *  - 블리치: 궁 총대장 사신 · 차 대검 사신 · 포 귀도술사 · 마 번개 검사 · 상 백의 궁수 · 사 방패 부관 · 졸 신참 사신
 *  - 원거리: 블리치 포(귀도)·마(번개 참격)·상(영자 화살) 
 * ========================================================= */
MJ.SPRITE_BLEACH = { base: 'assets/images/pieces/bleach/', frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":3},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":5},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":5},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":9},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":9},"attack":{"row":2,"n":9},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":9}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2]}},"han_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":2},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":3},"ranged":{"row":6,"n":9},"proj":{"row":7,"n":1},"dance":{"row":8,"n":10}},"tokenFrames":{"transform":[0],"revert":[2]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":10},"attack":{"row":2,"n":10},"hit":{"row":3,"n":6},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":10}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.register('skin', [
  {
    id: 'bleach', name: '블리치', desc: '대검 사신·귀도술사·번개 검사·백의 궁수·방패 부관·신참 사신 — 참백도와 귀도로 싸우는 사신 군단', tags: ['멋짐', '애니'],
    shape: 'octagon', face: ['#f6dfae', '#c8955a'], rim: '#6b4220', rimWidth: 0.08, inner: true,
    glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
    sprite: MJ.SPRITE_BLEACH,
  },
]);
const KSP13 = (S) => ({ base: S.base, frameW: 240, frameH: 200, tokenDiam: 66, fps: 11, face: 1, manifest: { cho_K: S.manifest.cho_K, han_K: S.manifest.han_K } });
MJ.register('king', [
  {
    id: 'bleach-king', side: 'any', name: '총대장 사신', title: '호정을 이끄는 사신의 우두머리', glyph: { cho: '楚', han: '漢' }, emoji: '⚔️',
    colors: { face: ['#f6dfae', '#c8955a'], rim: '#6b4220', glyph: '#3a2410', aura: '#ff7a3a' },
    sprite: KSP13(MJ.SPRITE_BLEACH),
    quotes: {
      select: ['만상일체, 모두 재가 되어라.', '호정의 이름으로 나선다.'], check: ['해방! 장군이다.', '도망칠 곳은 없다.'],
      capture: ['한 칼이면 충분하다.', '혼백까지 베어 주마.'], checked: ['흠… 제법이군.', '영압이 흔들렸나.'],
      win: ['이것이 사신의 힘이다.'], lose: ['오늘은… 네 칼이 더 빨랐군.'],
    },
  },
]);

// ===== skins_pack22.js =====
/* =========================================================
 * 기물 스킨 팩 22 — 그리스 신화 (사용자 제공 시트 18장 가공)
 *  궁: 제우스 · 차: 포세이돈 · 포: 헤파이스토스 · 마: 아폴론 · 상: 아테나 · 사: 헤르메스 · 졸: 스파르타 전사
 *  - 시트의 장기알이 빈 나무판이라 초(녹색)·한(붉은색) 글자를 새겨 넣음, 빨간 구분선은 지움
 *  - 원거리: 궁(번개), 차(물의 구슬), 포(용암 포탄), 마(태양 화살), 상(올빼미 영혼)
 * ========================================================= */
MJ.SPRITE_GREEK = { base: 'assets/images/pieces/greek/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":9},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":9},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":5},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":6},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":6},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":3},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":3},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":1},"dance":{"row":8,"n":4}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":9},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":9},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}}} };
MJ.register('skin', [{
  id: 'greek', name: '그리스 신화', desc: '제우스·포세이돈·헤파이스토스·아폴론·아테나·헤르메스·스파르타 전사 — 올림포스 신들이 장기알을 깨고 내려오는 신화 군단', tags: ['멋짐', '신화'],
  shape: 'octagon', face: ['#ecc893', '#b07b45'], rim: '#5e3c1c', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  sprite: MJ.SPRITE_GREEK,
}]);
MJ.register('king', [{
  id: 'greek-king', side: 'any', name: '천둥의 제우스', title: '올림포스 꼭대기에서 번개를 내리는 신들의 왕', glyph: { cho: '楚', han: '漢' }, emoji: '⚡',
  colors: { face: ['#ecc893', '#b07b45'], rim: '#5e3c1c', glyph: '#1a2a5a', aura: '#ffd84a' },
  sprite: { base: MJ.SPRITE_GREEK.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_GREEK.manifest.cho_K, han_K: MJ.SPRITE_GREEK.manifest.han_K } },
  quotes: {
    select: ['올림포스의 이름으로!', '번개는 내 손 안에 있다.'], check: ['천벌이다, 장군!', '하늘이 너를 내려다본다!'],
    capture: ['신에게 맞서지 마라.', '번개 한 줄기면 충분하다.'], checked: ['감히 신의 왕을 노리느냐!', '아테나, 방패를!'],
    win: ['올림포스는 무너지지 않는다!'], lose: ['…신들의 황혼인가.'],
  },
}]);

// ===== skins_pack23.js =====
/* =========================================================
 * 기물 스킨 팩 23 — 먹방 유튜버 (사용자 제공 시트 18장 가공)
 *  궁: 떡볶이 대왕 · 차: 치킨 근육맨 · 포: 만두 바주카 셰프 · 마: 버블티 배달 라이더
 *  상: 라멘 먹보 · 사: 딸기 케이크 파티시에 · 졸: 붕어빵 꼬마
 *  - 시트의 장기알이 빈 나무판이라 초(녹색)·한(붉은색) 글자를 새겨 넣음, 빨간 구분선은 지움
 *  - 원거리: 궁(떡볶이 떡), 포(만두탄), 마(타피오카 펄), 상(국물 구슬)
 * ========================================================= */
MJ.SPRITE_MUKBANG = { base: 'assets/images/pieces/mukbang/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":5},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":5},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":2},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":2},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":5},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":5},"attack":{"row":2,"n":7},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":6},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":6},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":5},"hit":{"row":3,"n":2},"death":{"row":4,"n":2},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":4},"attack":{"row":2,"n":5},"hit":{"row":3,"n":2},"death":{"row":4,"n":2},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":7},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":7},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}}} };
MJ.register('skin', [{
  id: 'mukbang', name: '먹방 유튜버', desc: '떡볶이 대왕·치킨 근육맨·만두 바주카·버블티 라이더·라멘 먹보·케이크 파티시에·붕어빵 꼬마 — 셀카봉 들고 맛있게 싸우는 먹방 군단', tags: ['귀여움', '웃김'],
  shape: 'octagon', face: ['#e6c08c', '#b07c48'], rim: '#5e3c1c', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  sprite: MJ.SPRITE_MUKBANG,
}]);
MJ.register('king', [{
  id: 'mukbang-king', side: 'any', name: '떡볶이 대왕', title: '황금 국자로 떡볶이 비를 내리는 먹방계의 왕', glyph: { cho: '楚', han: '漢' }, emoji: '🌶️',
  colors: { face: ['#e6c08c', '#b07c48'], rim: '#5e3c1c', glyph: '#6a1010', aura: '#ff5a2a' },
  sprite: { base: MJ.SPRITE_MUKBANG.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_MUKBANG.manifest.cho_K, han_K: MJ.SPRITE_MUKBANG.manifest.han_K } },
  quotes: {
    select: ['오늘의 메뉴는 너다!', '구독과 좋아요 부탁해~'], check: ['매운맛 장군이다!', '떡볶이 한 판 받아라!'],
    capture: ['잘 먹겠습니다!', '음~ 이 맛이야!'], checked: ['앗, 맵다 매워!', '물! 물 좀 줘!'],
    win: ['오늘 방송은 대성공!'], lose: ['…다음 먹방에서 만나요.'],
  },
}]);

// ===== skins_pack25.js =====
/* =========================================================
 * 기물 스킨 팩 25 — 귀멸의 칼날 (사용자 제공 시트 21장 가공)
 *  궁: 달빛 검사 · 차: 붉은 검의 무사 · 포: 화승총 검사 · 마: 백마 탄 물의 검사
 *  상: 벚꽃 검사 · 사: 학 부채 검사 · 졸: 참새 동반 견습 검사
 *  - 시트에 '되돌아가기' 줄이 없어 변신 동작을 거꾸로 돌려 장기알 복귀를 채움
 *  - 졸 변신 시트 첫 칸은 장기알과 캐릭터가 겹쳐 있어 사 시트의 장기알을 빌려 씀
 *  - 시트의 장기알이 빈 나무판이라 초(녹색)·한(붉은색) 글자를 새겨 넣음
 *  - 원거리: 궁(초승달 참격), 마(물의 호흡), 상(벚꽃 참격), 포(화염탄)
 * ========================================================= */
MJ.SPRITE_DEMON = { base: 'assets/images/pieces/demon/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":7},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":3},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":10},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}}} };
MJ.register('skin', [{
  id: 'demon', name: '귀멸의 칼날', desc: '달빛 검사·붉은 검 무사·화승총 검사·물의 검사·벚꽃 검사·부채 검사·견습 검사 — 호흡의 검기로 싸우는 검사 부대', tags: ['멋짐', '애니'],
  shape: 'octagon', face: ['#e2bd88', '#a8763f'], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  sprite: MJ.SPRITE_DEMON,
}]);
MJ.register('king', [{
  id: 'demon-king', side: 'any', name: '달빛 검사', title: '초승달 검기로 밤을 가르는 은발의 검사', glyph: { cho: '楚', han: '漢' }, emoji: '🌙',
  colors: { face: ['#e2bd88', '#a8763f'], rim: '#5a3818', glyph: '#2a1440', aura: '#b88aff' },
  sprite: { base: MJ.SPRITE_DEMON.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_DEMON.manifest.cho_K, han_K: MJ.SPRITE_DEMON.manifest.han_K } },
  quotes: {
    select: ['호흡을 가다듬어라.', '달이 뜨면 검이 깨어난다.'], check: ['달의 호흡, 장군!', '이 검기는 피할 수 없다!'],
    capture: ['베었다.', '한 호흡이면 충분하다.'], checked: ['호흡이 흐트러진다!', '검을 세워라!'],
    win: ['오늘 밤의 싸움은 끝났다.'], lose: ['…다음 달이 뜰 때까지.'],
  },
}]);

// ===== skins_pack27.js =====
/* =========================================================
 * 기물 스킨 팩 27 — 주술회전 (사용자 제공 시트 21장 가공)
 *  궁: 황금 연꽃 승려 · 차: 은발 권사 · 포: 저주 궁수 · 마: 백호 기수
 *  상: 먹물 붓 술사 · 사: 우산 검사 · 졸: 부적 소년
 *  - 장기알 그림이 없는 시트는 궁 시트의 부적 장기알을 빌려 씀, 'Meta AI' 표시는 지움
 *  - v4.20: 발사체는 여러 장면이 이어지는 움직이는 그림 + 빛 꼬리, 맞으면 시트의 폭발 장면(boom)을 재생
 * ========================================================= */
MJ.SPRITE_JUJUTSU = { base: 'assets/images/pieces/jujutsu/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":8},"attack":{"row":2,"n":16},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":8},"attack":{"row":2,"n":16},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":14},"hit":{"row":3,"n":4},"death":{"row":4,"n":7},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":3},"dance":{"row":8,"n":7},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":14},"hit":{"row":3,"n":4},"death":{"row":4,"n":7},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":3},"dance":{"row":8,"n":7},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":16},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":7}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":16},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":7}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":5},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":3},"death":{"row":4,"n":4},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":5},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":8},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":14},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":14},"hit":{"row":3,"n":3},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}}} };
MJ.register('skin', [{
  id: 'jujutsu', name: '주술회전', desc: '황금 승려·은발 권사·궁수·백호 기수·먹물 술사·우산 검사·부적 소년 — 장기알 부적이 타오르며 깨어나는 주술사 부대', tags: ["멋짐", "애니"],
  shape: 'octagon', face: ['#e2bd88', '#a8763f'], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ffd36a", "R": "#ff3a4a", "C": "#ff3060", "H": "#b07aff", "E": "#8a8aa0", "A": "#ff4aa8", "P": "#9ad0ff"}, projScale: 1.15,
  sprite: MJ.SPRITE_JUJUTSU,
}]);
MJ.register('king', [{
  id: 'jujutsu-king', side: 'any', name: '황금 연꽃 승려', title: '황금 연꽃 영역을 펼치는 주술사들의 큰스님', glyph: { cho: '楚', han: '漢' }, emoji: '🪷',
  colors: { face: ['#e2bd88', '#a8763f'], rim: '#5a3818', glyph: '#1a1a30', aura: '#ffd36a' },
  sprite: { base: MJ.SPRITE_JUJUTSU.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_JUJUTSU.manifest.cho_K, han_K: MJ.SPRITE_JUJUTSU.manifest.han_K } },
  quotes: {
    select: ['결계를 펼친다.', '저주는 내가 거둔다.'], check: ['영역 전개, 장군!', '황금 연꽃이 너를 감싼다!'],
    capture: ['제령 완료.', '저주는 남기지 않는다.'], checked: ['결계가 깨진다!', '술식을 다시 짜라!'],
    win: ['이 땅의 저주가 걷혔다.'], lose: ['…술식이 다했구나.'],
  },
}]);

// ===== skins_pack30.js =====
/* =========================================================
 * 기물 스킨 팩 30 — 축구선수 (사용자 제공 시트 21장 가공, v4.23)
 *  궁: 은하 에이스 · 차: 철벽 심판 · 포: 불꽃 대포 슈터 · 마: 질풍 윙어
 *  상: 늑대 골키퍼 · 사: 붉은 미드필더 · 졸: 꼬마 공격수
 *  - 시트 1=대기(볼 리프팅)·드리블·공격 / 2=원거리 슛·발사체·폭발 / 3=장기알 변신·피격·쓰러짐
 *  - 'Meta AI' 표시는 지움, 칸 선은 옅은 선을 찾아 나눔, 상·사 장기알은 납작해서 궁 시트 장기알을 빌림
 * ========================================================= */
MJ.SPRITE_SOCCER2 = { base: 'assets/images/pieces/soccer2/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":7},"attack":{"row":2,"n":9},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":7},"dance":{"row":6,"n":7}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":7},"attack":{"row":2,"n":9},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":7},"dance":{"row":6,"n":7}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":4},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":4},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":9},"move":{"row":1,"n":6},"attack":{"row":2,"n":5},"hit":{"row":3,"n":2},"death":{"row":4,"n":4},"revert":{"row":5,"n":9},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[8]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":9},"move":{"row":1,"n":6},"attack":{"row":2,"n":5},"hit":{"row":3,"n":2},"death":{"row":4,"n":4},"revert":{"row":5,"n":9},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[8]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":8},"dance":{"row":8,"n":6},"boom":{"row":9,"n":7}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":8},"dance":{"row":8,"n":6},"boom":{"row":9,"n":7}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":3},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":7}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":3},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":7}},"tokenFrames":{"transform":[0],"revert":[6]}}} };
MJ.register('skin', [{
  id: 'soccer2', name: '축구선수', desc: '은하 에이스·철벽 심판·불꽃 대포 슈터·질풍 윙어·늑대 골키퍼·붉은 미드필더·꼬마 공격수 — 장기알이 깨지며 등장해 필살 슛을 날리는 축구팀', tags: ["멋짐", "스포츠"],
  shape: 'octagon', face: ['#e2bd88', '#a8763f'], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#c9a8ff", "C": "#ff7a2a", "H": "#6ad8ff", "E": "#5ab8ff", "A": "#ff3a4a", "P": "#ffb040"}, projScale: 1.15,
  sprite: MJ.SPRITE_SOCCER2,
}]);
MJ.register('king', [{
  id: 'soccer2-king', side: 'any', name: '은하 에이스', title: '별빛 슛으로 경기를 끝내는 축구팀 주장', glyph: { cho: '楚', han: '漢' }, emoji: '⚽',
  colors: { face: ['#e2bd88', '#a8763f'], rim: '#5a3818', glyph: '#1a1a30', aura: '#c9a8ff' },
  sprite: { base: MJ.SPRITE_SOCCER2.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_SOCCER2.manifest.cho_K, han_K: MJ.SPRITE_SOCCER2.manifest.han_K } },
  quotes: {
    select: ['킥오프!', '공은 나에게!'], check: ['은하 슛, 장군!', '골문이 열렸다!'],
    capture: ['골인!', '완벽한 슛!'], checked: ['수비 라인 정비!', '골키퍼, 막아!'],
    win: ['우승이다!'], lose: ['…경기 종료.'],
  },
}]);

// ===== skins_pack31.js =====
/* =========================================================
 * 기물 스킨 팩 31 — KOF 파이터즈 (사용자 제공 시트 21장 가공, v4.24)
 *  궁: 불꽃 코트 격투가 · 차: 보라 기공 장사 · 포: 번개 여전사 · 마: 물결 권법가 · 상: 얼음 닌자 · 사: 꽃잎 권법가 · 졸: 화염 가라테
 *  - 시트 1=대기·이동·공격 / 2=원거리·발사체·폭발 / 3=장기알 변신·피격·쓰러짐 · Meta AI 표시 지움 · 상·졸 장기알은 궁 시트에서 빌림
 * ========================================================= */
MJ.SPRITE_KOF2 = { base: 'assets/images/pieces/kof2/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":14},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":5},"dance":{"row":8,"n":7},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":7},"attack":{"row":2,"n":14},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":5},"dance":{"row":8,"n":7},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":5},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":5},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":7},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":7},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":15},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":8},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":3},"attack":{"row":2,"n":15},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":8},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":8},"attack":{"row":2,"n":8},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":8},"boom":{"row":9,"n":2}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":8},"attack":{"row":2,"n":8},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":5},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":8},"boom":{"row":9,"n":2}},"tokenFrames":{"transform":[0],"revert":[4]}}} };
MJ.register('skin', [{
  id: 'kof2', name: 'KOF 파이터즈', desc: '불꽃 코트 격투가·보라 기공 장사·번개 여전사·물결 권법가·얼음 닌자·꽃잎 권법가·화염 가라테 — 장기알이 깨지며 등장하는 격투 게임 팀', tags: ["멋짐", "격투"],
  shape: 'octagon', face: ['#e2bd88', '#a8763f'], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ff7a2a", "C": "#6ae8ff", "H": "#4ab8ff", "E": "#b08aff", "A": "#ff8ad0", "P": "#ffa02a"}, projScale: 1.15,
  sprite: MJ.SPRITE_KOF2,
}]);
MJ.register('king', [{
  id: 'kof2-king', side: 'any', name: '불꽃 코트 격투가', title: '붉은 화염을 두른 격투 대회의 우승자', glyph: { cho: '楚', han: '漢' }, emoji: '🔥',
  colors: { face: ['#e2bd88', '#a8763f'], rim: '#5a3818', glyph: '#1a1a30', aura: '#ff7a2a' },
  sprite: { base: MJ.SPRITE_KOF2.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_KOF2.manifest.cho_K, han_K: MJ.SPRITE_KOF2.manifest.han_K } },
  quotes: {"select": ["승부다!", "불꽃을 보여 주지!"], "check": ["화염권, 장군!", "끝이다!"], "capture": ["K.O.!", "한 방이다!"], "checked": ["아직이다!", "가드를 올려라!"], "win": ["완벽한 승리!"], "lose": ["…다음 대회에서 보자."]},
}]);

// ===== skins_pack32.js =====
/* =========================================================
 * 기물 스킨 팩 32 — 야구선수 (사용자 제공 시트 21장 가공, v4.24)
 *  궁: 번개 4번 타자 · 차: 강타자 · 포: 마구 투수 · 마: 번개 주자 · 상: 은발 타자 · 사: 황금 글러브 · 졸: 신인 타자
 *  - 시트 1=대기·이동·공격 / 2=원거리·발사체·폭발 / 3=장기알 변신·피격·쓰러짐
 *  - 번개 주자는 변신 시트가 없어(원거리 시트 2장) 장기알은 궁 시트에서 빌리고, 맞기·쓰러짐은 슬라이딩 칸으로 대신함
 * ========================================================= */
MJ.SPRITE_BASE2 = { base: 'assets/images/pieces/base2/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":4},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":3},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":4},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":4},"revert":{"row":5,"n":4},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[3]}}} };
MJ.register('skin', [{
  id: 'base2', name: '야구선수', desc: '번개 4번 타자·강타자·마구 투수·번개 주자·은발 타자·황금 글러브·신인 타자 — 장기알 야구공이 깨지며 등장하는 야구팀', tags: ["멋짐", "스포츠"],
  shape: 'octagon', face: ['#e2bd88', '#a8763f'], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ffd34a", "C": "#c08aff", "H": "#ffe14a", "E": "#c9a8ff", "A": "#ffd34a", "P": "#ffb040"}, projScale: 1.15,
  sprite: MJ.SPRITE_BASE2,
}]);
MJ.register('king', [{
  id: 'base2-king', side: 'any', name: '번개 4번 타자', title: '황금 번개 스윙으로 경기를 끝내는 주장', glyph: { cho: '楚', han: '漢' }, emoji: '⚾',
  colors: { face: ['#e2bd88', '#a8763f'], rim: '#5a3818', glyph: '#1a1a30', aura: '#ffd34a' },
  sprite: { base: MJ.SPRITE_BASE2.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_BASE2.manifest.cho_K, han_K: MJ.SPRITE_BASE2.manifest.han_K } },
  quotes: {"select": ["플레이 볼!", "내 타석이다!"], "check": ["홈런 스윙, 장군!", "풀카운트다!"], "capture": ["홈런!", "아웃!"], "checked": ["타임!", "수비 위치로!"], "win": ["우승이다!"], "lose": ["…게임 셋."]},
}]);

// ===== skins_pack33.js =====
/* =========================================================
 * 기물 스킨 팩 33 — 여성 히어로 (사용자 제공 시트 21장 가공, v4.25)
 *  궁: 은하 마법 공주 · 차: 네온 라이더 · 포: 얼음 궁수 · 마: 번개 디바 · 상: 황금 우산 귀부인 · 사: 천둥 망치 발키리 · 졸: 고양이 후드 소녀
 *  - Meta AI 표시 지움 · 칸마다 그려진 갈색 원판 지움 · 받침대가 그려진 칸은 아래쪽을 잘라 냄 · 장기알 없는 시트는 궁 시트 장기알을 빌림
 * ========================================================= */
MJ.SPRITE_HERO2 = { base: 'assets/images/pieces/hero2/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":6},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":4},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":5},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":4},"revert":{"row":5,"n":5},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[4]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":7},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":2},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":2},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}}} };
MJ.register('skin', [{
  id: 'hero2', name: '여성 히어로', desc: '은하 마법 공주·네온 라이더·얼음 궁수·번개 디바·황금 우산 귀부인·천둥 망치 발키리·고양이 후드 소녀 — 장기알이 깨지며 변신하는 여성 히어로 팀', tags: ["멋짐", "히어로"],
  shape: 'octagon', face: ['#e2bd88', '#a8763f'], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#c9a8ff", "C": "#8ae8ff", "H": "#ffe14a", "E": "#ffd34a", "A": "#6ac8ff", "P": "#ff8ad0"}, projScale: 1.15,
  sprite: MJ.SPRITE_HERO2,
}]);
MJ.register('king', [{
  id: 'hero2-king', side: 'any', name: '은하 마법 공주', title: '별의 지팡이로 은하를 부르는 히어로 팀의 리더', glyph: { cho: '楚', han: '漢' }, emoji: '🌌',
  colors: { face: ['#e2bd88', '#a8763f'], rim: '#5a3818', glyph: '#1a1a30', aura: '#c9a8ff' },
  sprite: { base: MJ.SPRITE_HERO2.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_HERO2.manifest.cho_K, han_K: MJ.SPRITE_HERO2.manifest.han_K } },
  quotes: {"select": ["별빛이여, 나에게!", "은하의 이름으로!"], "check": ["갤럭시 스파크, 장군!", "별이 떨어진다!"], "capture": ["반짝, 격파!", "별빛 일격!"], "checked": ["방어 결계!", "아직 빛은 꺼지지 않았어!"], "win": ["은하의 승리야!"], "lose": ["…별이 진다."]},
}]);

// ===== skins_pack34.js =====
/* =========================================================
 * 기물 스킨 팩 34 — 귀여운 인형들 (사용자 제공 시트 21장 가공, v4.25)
 *  궁: 왕관 토끼 공주 · 차: 트럭 코뿔소 · 포: 대포 펭귄 · 마: 흔들목마 기사 · 상: 비눗방울 코끼리 · 사: 방패 거북 · 졸: 병아리 병사
 *  - 1248x832 고른 6x4 칸 · 장기알 → 선물 상자 → 인형 등장 변신
 * ========================================================= */
MJ.SPRITE_DOLL2 = { base: 'assets/images/pieces/doll2/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"dance":{"row":6,"n":6}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":3}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":6},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[5]}}} };
MJ.register('skin', [{
  id: 'doll2', name: '귀여운 인형들', desc: '왕관 토끼 공주·트럭 코뿔소·대포 펭귄·흔들목마 기사·비눗방울 코끼리·방패 거북·병아리 병사 — 선물 상자에서 튀어나오는 봉제 인형 군단', tags: ["귀여움", "인형"],
  shape: 'octagon', face: ['#e2bd88', '#a8763f'], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ff9fc8", "C": "#9fe0ff", "H": "#c8f0ff", "E": "#bfe8ff", "A": "#ffd34a", "P": "#ffe14a"}, projScale: 1.15,
  sprite: MJ.SPRITE_DOLL2,
}]);
MJ.register('king', [{
  id: 'doll2-king', side: 'any', name: '왕관 토끼 공주', title: '하트 지팡이를 든 인형 나라의 공주', glyph: { cho: '楚', han: '漢' }, emoji: '🐰',
  colors: { face: ['#e2bd88', '#a8763f'], rim: '#5a3818', glyph: '#1a1a30', aura: '#ff9fc8' },
  sprite: { base: MJ.SPRITE_DOLL2.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_DOLL2.manifest.cho_K, han_K: MJ.SPRITE_DOLL2.manifest.han_K } },
  quotes: {"select": ["인형 나라 출동!", "폭신폭신 가자~"], "check": ["하트 뿅, 장군!", "꼼짝 마, 말랑말랑!"], "capture": ["뿅!", "데굴데굴 승리~"], "checked": ["으앙, 도와줘!", "방석 방어!"], "win": ["인형 나라 만세!"], "lose": ["…솜이 빠졌어."]},
}]);

// ===== skins_pack35.js =====
/* =========================================================
 * 기물 스킨 팩 35 — 디저트 동물들 (사용자 제공 시트 21장 가공, v4.31)
 *  궁: 마카롱 대왕 · 차: 스쿠터 토끼 쿠키 · 포: 권투 푸딩 · 마: 솜사탕 양 · 상: 비눗방울 코끼리 · 사: 와플 거북 · 졸: 병아리
 *  - 1248x832 고른 6x4 칸 · 장기알 → 유리 뚜껑(클로슈) → 디저트 동물 변신
 *  - 장기알 첫·끝 프레임은 코드 장기알과 같은 정면 팔각 나무알 (codeToken)
 * ========================================================= */
MJ.SPRITE_DESSERT = { base: 'assets/images/pieces/dessert/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'dessert', name: '디저트 동물들', desc: '마카롱 대왕·스쿠터 토끼 쿠키·권투 푸딩·솜사탕 양·비눗방울 코끼리·와플 거북·병아리 — 유리 뚜껑 아래에서 깨어나는 달콤한 디저트 군단', tags: ["귀여움", "디저트"],
  shape: 'octagon', face: ["#e8c48e", "#b07a44"], rim: '#5a3818', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ffb0d8", "R": "#ffd27a", "C": "#ffb14a", "H": "#ffc6ee", "E": "#9fe0ff", "A": "#ffd34a", "P": "#ffe14a"}, projScale: 1.15,
  sprite: MJ.SPRITE_DESSERT,
}]);
MJ.register('king', [{
  id: 'dessert-king', side: 'any', skin: 'dessert', name: '마카롱 대왕', title: '별 지팡이를 든 디저트 나라의 임금', glyph: { cho: '楚', han: '漢' }, emoji: '🧁',
  colors: { face: ["#e8c48e", "#b07a44"], rim: '#5a3818', glyph: '#1a1a30', aura: '#ffb0d8' },
  sprite: { base: MJ.SPRITE_DESSERT.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_DESSERT.manifest.cho_K, han_K: MJ.SPRITE_DESSERT.manifest.han_K } },
  quotes: {"select": ["달콤하게 시작해 볼까?", "디저트 군단, 출동!"], "check": ["생크림 폭탄, 장군!", "케이크 한 조각 받아라!"], "capture": ["냠!", "맛있게 먹었다~"], "checked": ["앗, 녹는다!", "마카롱 방어!"], "win": ["디저트 파티다!"], "lose": ["…크림이 다 녹았어."]},
}]);

// ===== skins_pack36.js =====
/* =========================================================
 * 기물 스킨 팩 36 — 종이접기 전사 (사용자 제공 시트 21장 가공, v4.31)
 *  궁: 황금 부채 여왕 · 차: 망치 전사 · 포: 종이 대포 소녀 · 마: 종이비행기 궁수 · 상: 풍등 무녀 · 사: 별 방패 기사 · 졸: 종이 소년
 *  - 1920x1280 · Meta AI 표시 지움 · 장기알 → 색종이 → 빛 실루엣 → 종이 전사 변신
 *  - 장기알 첫·끝 프레임은 코드 장기알과 같은 정면 팔각 나무알 (codeToken)
 * ========================================================= */
MJ.SPRITE_ORIGAMI = { base: 'assets/images/pieces/origami/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":7,"map":[0,0,2,3,3,5,6]},"attack":{"row":2,"n":16},"hit":{"row":3,"n":2},"death":{"row":4,"n":4},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":3},"dance":{"row":8,"n":8},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_K":{"file":"han_K","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":7},"attack":{"row":2,"n":16},"hit":{"row":3,"n":2},"death":{"row":4,"n":4},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":3},"dance":{"row":8,"n":8},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":9},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":5},"revert":{"row":5,"n":9},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[8]}},"han_R":{"file":"han_R","anims":{"transform":{"row":0,"n":9},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":5},"revert":{"row":5,"n":9},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[8]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":9},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":1},"death":{"row":4,"n":5},"revert":{"row":5,"n":9},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[8]}},"han_C":{"file":"han_C","anims":{"transform":{"row":0,"n":9},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":1},"death":{"row":4,"n":5},"revert":{"row":5,"n":9},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[8]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":1},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":3},"dance":{"row":8,"n":5},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_H":{"file":"han_H","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":1},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":3},"dance":{"row":8,"n":5},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_E":{"file":"han_E","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":1},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":2},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[6]}},"han_A":{"file":"han_A","anims":{"transform":{"row":0,"n":7},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":2},"death":{"row":4,"n":5},"revert":{"row":5,"n":7},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":2},"dance":{"row":8,"n":6},"boom":{"row":9,"n":4}},"tokenFrames":{"transform":[0],"revert":[6]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":8},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":1},"death":{"row":4,"n":4},"revert":{"row":5,"n":8},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[7]}},"han_P":{"file":"han_P","anims":{"transform":{"row":0,"n":8},"move":{"row":1,"n":6},"attack":{"row":2,"n":6},"hit":{"row":3,"n":1},"death":{"row":4,"n":4},"revert":{"row":5,"n":8},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[7]}}} };
MJ.register('skin', [{
  id: 'origami', name: '종이접기 전사', desc: '황금 부채 여왕·망치 전사·종이 대포 소녀·종이비행기 궁수·풍등 무녀·별 방패 기사·종이 소년 — 색종이를 접어 깨어나는 종이 군단', tags: ["애니", "종이접기"],
  shape: 'octagon', face: ["#e6cfa0", "#a7814e"], rim: '#4a3018', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ffd36a", "R": "#8f9bff", "C": "#ff7a5a", "H": "#bfe4ff", "E": "#ffc6ee", "A": "#d8ccff", "P": "#ffd59a"}, projScale: 1.15,
  sprite: MJ.SPRITE_ORIGAMI,
}]);
MJ.register('king', [{
  id: 'origami-king', side: 'any', skin: 'origami', name: '황금 부채 여왕', title: '종이학을 부리는 붉은 종이 나라의 여왕', glyph: { cho: '楚', han: '漢' }, emoji: '🪭',
  colors: { face: ["#e6cfa0", "#a7814e"], rim: '#4a3018', glyph: '#1a1a30', aura: '#ffd36a' },
  sprite: { base: MJ.SPRITE_ORIGAMI.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_ORIGAMI.manifest.cho_K, han_K: MJ.SPRITE_ORIGAMI.manifest.han_K } },
  quotes: {"select": ["접어서 펼쳐라!", "종이 군단, 출격!"], "check": ["종이학 폭풍, 장군!", "부채 한 번에 끝!"], "capture": ["착착 접어 줄게!", "구겨 버렸다!"], "checked": ["종이가 찢어질라!", "부채 방어!"], "win": ["황금 종이의 승리!"], "lose": ["…구겨져 버렸어."]},
}]);

// ===== skins_pack39.js =====
/* =========================================================
 * 기물 스킨 팩 39 — 스팀펑크 모험가들 (사용자 제공 시트 21장 가공, v4.34)
 *  궁: 증기 해적 선장 · 차: 증기 중장갑병 · 포: 정비공 폭탄수 · 마: 황동 기마병 · 상: 증기 코끼리 포수 · 사: 탑햇 저격수 · 졸: 새총 소년
 *  - 장기알 → 톱니 → 태엽 인형 → 인물 변신 · 졸 원거리 둘째 줄은 잘려 있어 공격 자세로 대신
 *  - 초·한 공용 시트 7장 (MJ.SHARED_SIDES) · 장기알 프레임은 코드 장기알
 * ========================================================= */
MJ.SPRITE_STEAMPUNK = { base: 'assets/images/pieces/steampunk/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'steampunk', name: '스팀펑크 모험가들', desc: '해적 선장·증기 중장갑병·정비공 폭탄수·황동 기마병·증기 코끼리 포수·탑햇 저격수·새총 소년 — 톱니바퀴 장기알에서 태엽 인형을 거쳐 깨어나는 증기 시대 모험가들', tags: ["모험", "스팀펑크"],
  shape: 'octagon', face: ["#e2c48a", "#9a6a32"], rim: '#4a2c10', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ffb040", "R": "#ffd27a", "C": "#ff9a3a", "H": "#ffd27a", "E": "#ffc060", "A": "#ffe08a", "P": "#ffb060"}, projScale: 1.15,
  sprite: MJ.SPRITE_STEAMPUNK,
}]);
MJ.register('king', [{
  id: 'steampunk-king', side: 'any', skin: 'steampunk', name: '증기 해적 선장', title: '하늘 비행선을 부리는 황동의 여선장', glyph: { cho: '楚', han: '漢' }, emoji: '⚙️',
  colors: { face: ["#e2c48a", "#9a6a32"], rim: '#4a2c10', glyph: '#1a1a30', aura: '#ffb040' },
  sprite: { base: MJ.SPRITE_STEAMPUNK.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_STEAMPUNK.manifest.cho_K } },
  quotes: {"select": ["닻을 올려라!", "증기 압력 최대!"], "check": ["포격 개시, 장군!", "비행선이 널 노린다!"], "capture": ["전리품 확보!", "톱니 하나 빠졌군."], "checked": ["보일러가 새고 있어!", "방어 태세!"], "win": ["이 하늘은 내 거다!"], "lose": ["…증기가 다 빠졌어."]},
}]);

// ===== skins_pack41.js =====
/* =========================================================
 * 기물 스킨 팩 41 — 12지신 별자리 (사용자 제공 시트 21장 가공, v4.36)
 *  궁: 용 · 차: 소 · 포: 원숭이 · 마: 말 · 상: 호랑이 · 사: 개 · 졸: 쥐
 *  - 장기알 → 별빛 장기알 → 은하 → 별자리 점 → 별자리 동물 변신
 *  - 원숭이 원거리: 색이 바뀐 칸·거꾸로 뒤집힌 칸 제외 · 쥐 원거리: 누운 칸 제외 · 소 원거리는 대기 크기에 맞춤
 *  - 전용 연출은 js/ui/zodiac.js (별자리 그리기 · 호랑이 포효 · 별가루 꼬리 · 별 진열대 · 띠 상성 대사 · 밤하늘 · 피날레)
 * ========================================================= */
MJ.SPRITE_ZODIAC = { base: 'assets/images/pieces/zodiac/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":8},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":4},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":11},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'zodiac', name: '12지신 별자리', desc: '용·소·원숭이·말·호랑이·개·쥐 — 밤하늘 별자리에서 깨어나는 열두 띠 동물들. 잡으면 띠 별자리가 하늘에 그려지고, 장군이면 호랑이 별자리가 포효해요', tags: ["동물","별자리"],
  shape: 'octagon', face: ["#2a3270", "#0c1030"], rim: '#c9a85a', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#b9a0ff", "R": "#ff6a5a", "C": "#ffb040", "H": "#7fe0ff", "E": "#ffd060", "A": "#e8f4ff", "P": "#ffa0c8"}, projScale: 1.15,
  sprite: MJ.SPRITE_ZODIAC,
}]);
MJ.register('king', [{
  id: 'zodiac-king', side: 'any', skin: 'zodiac', name: '별자리 청룡', title: '열두 띠를 거느리는 밤하늘의 용', glyph: { cho: '楚', han: '漢' }, emoji: '🐉',
  colors: { face: ["#2a3270", "#0c1030"], rim: '#c9a85a', glyph: '#fff2c0', aura: '#b9a0ff' },
  sprite: { base: MJ.SPRITE_ZODIAC.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_ZODIAC.manifest.cho_K } },
  quotes: {"select": ["하늘의 별자리가 깨어난다!", "열두 띠의 이름으로!"], "check": ["어흥! 호랑이 별이 노린다!", "별빛 장군이다!"], "capture": ["네 별은 이제 내 하늘에!", "별 하나 접수!"], "checked": ["별자리가 흔들린다…!", "구름아 가려 다오!"], "win": ["오늘 밤하늘의 주인은 나다!"], "lose": ["…내 별자리가 흩어지는구나."]},
}]);

// ===== skins_pack42.js =====
/* =========================================================
 * 기물 스킨 팩 42 — 성기사단 (사용자 제공 시트 28장 가공, v4.37)
 *  궁: 성검왕 · 차: 방패 기사 · 포: 철퇴 수도사 · 마: 페가수스 기사 · 상: 태양 현자 · 사: 발키리 · 졸: 견습 기사
 *  - 넷째 시트(빛→어둠)는 fall·didle·datk 줄로 넣음 → 타락하면 공격·대기·이동이 어둠 모습 (skinfx.js mapAnim)
 *  - 전용 연출은 js/ui/skinfx.js
 * ========================================================= */
MJ.SPRITE_PALADIN = { base: 'assets/images/pieces/paladin/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6},"fall":{"row":10,"n":6},"didle":{"row":11,"n":6},"datk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6},"fall":{"row":10,"n":6},"didle":{"row":11,"n":6},"datk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6},"fall":{"row":10,"n":6},"didle":{"row":11,"n":6},"datk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6},"fall":{"row":10,"n":6},"didle":{"row":11,"n":6},"datk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6},"fall":{"row":10,"n":6},"didle":{"row":11,"n":6},"datk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6},"fall":{"row":10,"n":6},"didle":{"row":11,"n":6},"datk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":6},"fall":{"row":10,"n":6},"didle":{"row":11,"n":6},"datk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'paladin', name: '성기사단', desc: '성검왕·방패 기사·철퇴 수도사·페가수스 기사·태양 현자·발키리·견습 기사 — 빛의 기사단. 크게 뒤지면 어둠에 물들어 타락한 모습으로 싸우고, 따라잡으면 정화돼요', tags: ["판타지", "기사"],
  shape: 'octagon', face: ["#f3e2b0", "#b88a3a"], rim: '#6a4a10', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#fff0a0", "R": "#ffe08a", "C": "#ffb040", "H": "#fff6c8", "E": "#ffcf5a", "A": "#fff0a0", "P": "#ffe08a"}, projScale: 1.15,
  sprite: MJ.SPRITE_PALADIN,
}]);
MJ.register('king', [{
  id: 'paladin-king', side: 'any', skin: 'paladin', name: '성검왕', title: '빛의 기사단을 이끄는 후광의 왕', glyph: { cho: '楚', han: '漢' }, emoji: '⚔️',
  colors: { face: ["#f3e2b0", "#b88a3a"], rim: '#6a4a10', glyph: '#2a1a08', aura: '#ffd86a' },
  sprite: { base: MJ.SPRITE_PALADIN.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_PALADIN.manifest.cho_K } },
  quotes: {"select": ["빛이 함께하기를!", "기사단, 진군하라!"], "check": ["성검이 너를 심판한다!", "장군이다, 무릎 꿇어라!"], "capture": ["심판은 끝났다.", "빛 앞에 쓰러져라!"], "checked": ["성역이 흔들린다…!", "방패를 들어라!"], "win": ["빛이 승리했다!"], "lose": ["…어둠이 나를 삼키는구나."]},
}]);

// ===== skins_pack43.js =====
/* =========================================================
 * 기물 스킨 팩 43 — 크리스마스 선물단 (사용자 제공 시트 28장 가공, v4.37)
 *  궁: 산타 왕 · 차: 진저브레드 기사 · 포: 눈 거인 · 마: 썰매 소녀 · 상: 선물 배달부 · 사: 종지기 기사 · 졸: 꼬마 요정
 *  - 넷째 시트(선물 열기·춤): 대기·승리 춤 = 선물 열기 + 춤, gift 줄 따로 넣음
 *  - 산타·진저브레드·종지기·꼬마 요정은 탄환 그림이 빛 고리 → 선물 상자를 탄환으로
 *  - 전용 연출은 js/ui/skinfx.js
 * ========================================================= */
MJ.SPRITE_XMAS = { base: 'assets/images/pieces/xmas/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":1},"dance":{"row":8,"n":12},"boom":{"row":9,"n":8},"gift":{"row":10,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":1},"dance":{"row":8,"n":12},"boom":{"row":9,"n":8},"gift":{"row":10,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":12},"boom":{"row":9,"n":5},"gift":{"row":10,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":12},"boom":{"row":9,"n":5},"gift":{"row":10,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":12},"boom":{"row":9,"n":5},"gift":{"row":10,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":1},"dance":{"row":8,"n":12},"boom":{"row":9,"n":8},"gift":{"row":10,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":1},"dance":{"row":8,"n":12},"boom":{"row":9,"n":8},"gift":{"row":10,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'xmas', name: '크리스마스 선물단', desc: '산타 왕·진저브레드 기사·눈 거인·썰매 소녀·선물 배달부·종지기 기사·꼬마 요정 — 선물 상자에서 튀어나오는 크리스마스 친구들. 잡으면 선물이 터지고 장군이면 종이 울려요', tags: ["귀여움", "크리스마스"],
  shape: 'octagon', face: ["#f4e6d0", "#b8323a"], rim: '#7a1a20', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ffe27a", "R": "#ffb08a", "C": "#cfefff", "H": "#ff8ab0", "E": "#ffd24a", "A": "#ffe27a", "P": "#ffe27a"}, projScale: 1.15,
  sprite: MJ.SPRITE_XMAS,
}]);
MJ.register('king', [{
  id: 'xmas-king', side: 'any', skin: 'xmas', name: '산타 왕', title: '선물 썰매를 부리는 눈의 나라 왕', glyph: { cho: '楚', han: '漢' }, emoji: '🎅',
  colors: { face: ["#f4e6d0", "#b8323a"], rim: '#7a1a20', glyph: '#2a1a08', aura: '#ff6a6a' },
  sprite: { base: MJ.SPRITE_XMAS.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_XMAS.manifest.cho_K } },
  quotes: {"select": ["호호호! 선물 배달 시작!", "모두 줄 서세요~"], "check": ["딸랑딸랑! 장군이요~", "착한 아이는 피하겠지?"], "capture": ["선물 하나 접수!", "호호호, 포장 완료!"], "checked": ["썰매가 흔들려!", "루돌프, 도와줘!"], "win": ["메리 크리스마스! 내가 이겼다!"], "lose": ["…올해 선물은 너에게 양보하마."]},
}]);

// ===== skins_pack44.js =====
/* =========================================================
 * 기물 스킨 팩 44 — 오방신수 수호 장수 (사용자 제공 시트 28장 가공, v4.38)
 *  궁: 황룡 황제 · 차: 청룡 장수 · 포: 주작 소녀 · 마: 기린 기병 · 상: 현무 도사 · 사: 해태 방패병 · 졸: 백호 소년
 *  - 넷째 시트(사람 → 신수) → awake·bidle·batk 줄. 처음 상대를 잡은 기물은 신수로 각성해 그 판 동안 신수 모습으로 싸움 (skinfx.js)
 *  - 기린 각성 줄 가운데 두 칸(배경째 그린 그림)은 뺌, 폭발 마지막 흐린 칸은 뺌
 *  - 테마 연출은 themefx.js 'beasts' (기물마다 원소가 다른 궤적·잡기 연출, 오방진 장군, 오방 피날레)
 * ========================================================= */
MJ.SPRITE_BEASTS = { base: 'assets/images/pieces/beasts/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":4},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":12},"hit":{"row":3,"n":4},"death":{"row":4,"n":6},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":5},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":12}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'beasts', name: '오방신수 수호 장수', desc: '황룡 황제·청룡 장수·주작 소녀·기린 기병·현무 도사·해태 방패병·백호 소년 — 처음 상대를 잡으면 신수로 각성해 용·불새·호랑이·거북으로 싸워요', tags: ["동양","신수"],
  shape: 'octagon', face: ["#f0dca0", "#a8782a"], rim: '#5a3a10', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K": "#ffd86a", "R": "#5ab8ff", "C": "#ff6a2a", "H": "#ffe14a", "E": "#3ad0d0", "A": "#ff9a3a", "P": "#eef6ff"}, projScale: 1.15,
  sprite: MJ.SPRITE_BEASTS,
}]);
MJ.register('king', [{
  id: 'beasts-king', side: 'any', skin: 'beasts', name: '황룡 황제', title: '오방의 가운데를 다스리는 금빛 황제', glyph: { cho: '楚', han: '漢' }, emoji: '🐲',
  colors: { face: ["#f0dca0", "#a8782a"], rim: '#5a3a10', glyph: '#2a1a08', aura: '#ffd86a' },
  sprite: { base: MJ.SPRITE_BEASTS.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_BEASTS.manifest.cho_K } },
  quotes: {"select": ["오방의 신수여, 깨어나라!", "사방을 지켜라!"], "check": ["오방진 발동!", "황룡이 너를 굽어본다!"], "capture": ["신수의 일격이다!", "천벌을 받아라!"], "checked": ["오방진이 흔들린다…!", "청룡, 백호, 막아라!"], "win": ["오방신수가 지켜 냈다!"], "lose": ["…신수들이 잠드는구나."]},
}]);

// ===== skins_pack45.js =====
/* =========================================================
 * 기물 스킨 팩 45 — 용기사단 (사용자 제공 시트 28장 가공, v4.43)
 *  궁: 황금 화염룡의 왕 · 차: 번개룡 창기사 · 포: 용암룡 포격수 · 마: 바람룡 기수 · 상: 얼음룡 노마법사 · 사: 수정룡 성녀 · 졸: 꼬마 보라룡 석궁병
 *  - 넷째 시트 → awake(포효 6)·bidle(비행 4)·batk(브레스 8). 처음 상대를 잡으면 용이 포효하며 각성해 그 판 동안 날며 브레스로 싸움
 *  - 전용 연출은 js/ui/skinfx2.js
 * ========================================================= */
MJ.SPRITE_DRAGONS = { base: 'assets/images/pieces/dragons/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":6},"bidle":{"row":12,"n":4},"batk":{"row":13,"n":8}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":6},"bidle":{"row":12,"n":4},"batk":{"row":13,"n":8}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":6},"bidle":{"row":12,"n":4},"batk":{"row":13,"n":8}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":6},"bidle":{"row":12,"n":4},"batk":{"row":13,"n":8}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":6},"bidle":{"row":12,"n":4},"batk":{"row":13,"n":8}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":6},"bidle":{"row":12,"n":4},"batk":{"row":13,"n":8}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":6},"bidle":{"row":12,"n":4},"batk":{"row":13,"n":8}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'dragons', name: '용기사단', desc: '화염룡 왕·번개룡 창기사·용암룡 포격수·바람룡 기수·얼음룡 마법사·수정룡 성녀·꼬마 보라룡 — 처음 상대를 잡으면 용이 각성해 날아다니며 브레스를 뿜고, 장군이면 거대한 용이 판 위를 덮쳐요', tags: ["판타지","용"],
  shape: 'octagon', face: ["#e8d2a0","#8a4a1c"], rim: '#3a1a08', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ffb43a","R":"#4ac8ff","C":"#ff5a1a","H":"#b8f4e4","E":"#9fe8ff","A":"#d8b8ff","P":"#b45aff"}, projScale: 1.15,
  sprite: MJ.SPRITE_DRAGONS,
}]);
MJ.register('king', [{
  id: 'dragons-king', side: 'any', skin: 'dragons', headBox: [138, 74, 112], mascotScale: 0.66, name: '황금 화염룡의 왕', title: '일곱 용을 거느린 불꽃의 왕', glyph: { cho: '楚', han: '漢' }, emoji: '🐉',
  colors: { face: ["#e8d2a0","#8a4a1c"], rim: '#3a1a08', glyph: '#2a1a08', aura: '#ffb43a' },
  sprite: { base: MJ.SPRITE_DRAGONS.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_DRAGONS.manifest.cho_K } },
  quotes: {"select":["용들이여, 날개를 펴라!","하늘은 우리의 것이다!"],"check":["용의 숨결을 받아라!","장군이다, 잿더미가 되어라!"],"capture":["용의 먹이가 되었군.","불꽃 속으로 사라져라!"],"checked":["용의 둥지가 위험하다…!","날개로 막아라!"],"win":["용의 시대가 열렸다!"],"lose":["…불꽃이 꺼지는구나."]},
}]);

// ===== skins_pack46.js =====
/* =========================================================
 * 기물 스킨 팩 46 — 트럼프 카드 왕국 (사용자 제공 시트 28장 가공, v4.43)
 *  궁: 카드 왕 · 차: 스페이드 흑기사 · 포: 클로버 포수 · 마: 다이아 기마대 · 상: 하트 주교 · 사: 하트 방패기사 · 졸: 잭 시종
 *  - 넷째 시트 → dance(카드 부채)·awake(카드 회오리)·bidle(카드 뿌리기). 궁·차·사·졸은 원거리 대신 ult(필살기) 줄
 *  - 포의 공격 시트는 다른 인물이라 변신·원거리 시트로 이동·공격 동작을 다시 짬
 *  - 전용 연출(잡을 때마다 카드 한 장 → 다섯 장이면 족보)은 js/ui/skinfx2.js
 * ========================================================= */
MJ.SPRITE_CARDS = { base: 'assets/images/pieces/cards/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":11},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":11},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":8},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":11},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":11},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":11},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":11},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'cards', name: '트럼프 카드 왕국', desc: '카드 왕·스페이드 흑기사·클로버 포수·다이아 기마대·하트 주교·하트 방패기사·잭 시종 — 상대를 잡을 때마다 카드를 한 장씩 뽑고, 다섯 장이 모이면 족보가 터져요', tags: ["카드","마술"],
  shape: 'octagon', face: ["#fff8e6","#d9b46a"], rim: '#7a1420', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ffd86a","R":"#9fb4ff","C":"#8adf7a","H":"#ff6a5a","E":"#ff8ab8","A":"#ff5a6a","P":"#ffe08a"}, projScale: 1.15,
  sprite: MJ.SPRITE_CARDS,
}]);
MJ.register('king', [{
  id: 'cards-king', side: 'any', skin: 'cards', headBox: [124, 76, 100], name: '카드 왕', title: '네 무늬를 다스리는 왕국의 주인', glyph: { cho: '楚', han: '漢' }, emoji: '🃏',
  colors: { face: ["#fff8e6","#d9b46a"], rim: '#7a1420', glyph: '#2a1a08', aura: '#ffd86a' },
  sprite: { base: MJ.SPRITE_CARDS.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_CARDS.manifest.cho_K } },
  quotes: {"select":["패를 돌려라!","왕의 패를 보여 주지."],"check":["에이스를 꺼내 들었다!","올인이다, 장군!"],"capture":["한 장 가져가마.","이번 판은 내가 딴다!"],"checked":["이런, 패가 읽혔나…!","조커는 어디 있느냐!"],"win":["로열 플러시! 내가 이겼다!"],"lose":["…이번 판은 접겠네."]},
}]);

// ===== skins_pack47.js =====
/* =========================================================
 * 기물 스킨 팩 47 — 핼러윈 몬스터즈 (사용자 제공 시트 21장 가공, v4.46)
 *  궁: 흡혈귀 백작 · 차: 프랑켄슈타인 · 포: 꼬마 마녀 · 마: 목 없는 기사 · 상: 미라 · 사: 꼬마 늑대인간 · 졸: 호박 소녀
 *  - 시트 3장(A 대기·이동·공격 / B 원거리·탄환·폭발 / T 변신·피격·쓰러짐) → 칸 시트 한 장
 *  - 전용 연출(박쥐 떼·보름달·유령)은 js/ui/skinfx2.js 끝의 핼러윈 구역
 * ========================================================= */
MJ.SPRITE_HALLOWEEN = { base: 'assets/images/pieces/halloween/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":6},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'halloween', name: '핼러윈 몬스터즈', desc: '흡혈귀 백작·프랑켄슈타인·꼬마 마녀·목 없는 기사·미라·꼬마 늑대인간·호박 소녀 — 잡을 때마다 박쥐가 날고, 세 번째 잡기마다 보름달이 떠올라요', tags: ["핼러윈","몬스터"],
  shape: 'octagon', face: ["#3a2a4a","#140c1e"], rim: '#ff8a1a', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ff3a4a","R":"#b8ff6a","C":"#b46aff","H":"#ff8a1a","E":"#ffe0a0","A":"#d8e4ff","P":"#ffa030"}, projScale: 1.15,
  sprite: MJ.SPRITE_HALLOWEEN,
}]);
MJ.register('king', [{
  id: 'halloween-king', side: 'any', skin: 'halloween', headBox: [116, 64, 58], name: '흡혈귀 백작', title: '영원한 밤을 다스리는 핼러윈의 주인', glyph: { cho: '楚', han: '漢' }, emoji: '🧛',
  colors: { face: ["#3a2a4a","#140c1e"], rim: '#ff8a1a', glyph: '#ffd9a0', aura: '#ff3a4a' },
  sprite: { base: MJ.SPRITE_HALLOWEEN.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_HALLOWEEN.manifest.cho_K } },
  quotes: {"select":["밤은 이제부터다.","내 가족들이여, 깨어나라!"],"check":["피의 계약이다, 장군!","도망칠 곳은 없다."],"capture":["맛있는 피로군.","관 속에서 쉬어라."],"checked":["햇빛인가…?! 막아라!","박쥐들아, 나를 지켜라!"],"win":["핼러윈의 밤은 영원하다!"],"lose":["…새벽이 오는구나."]},
}]);

// ===== skins_pack48.js =====
/* =========================================================
 * 기물 스킨 팩 48 — 마법소녀 수호대 (사용자 제공 시트 28장 가공, v4.47)
 *  궁: 황금 번개 소녀 · 차: 진홍 검 소녀 · 포: 자수정 포격 소녀 · 마: 페가수스 기사 · 상: 초승달 소녀 · 사: 수호 천사 · 졸: 하트 망치 소녀
 *  - 시트 4장(A 대기·이동·공격 / B 원거리·탄환·폭발 / T 변신·피격·쓰러짐 / F 각성(날개)) → 칸 시트 한 장
 *  - 처음 상대를 잡은 기물은 날개 달린 각성 모습 (skinfx.js WAKE), 전용 연출은 skinfx2.js 마법소녀 구역
 * ========================================================= */
MJ.SPRITE_MAGICAL = { base: 'assets/images/pieces/magical/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":10},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":3},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"awake":{"row":10,"n":6},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'magical', name: '마법소녀 수호대', desc: '번개·검·자수정 포·페가수스·초승달·천사·하트 망치 — 처음 잡으면 날개 달린 각성 모습, 세 번째 잡기마다 합동 마법 프리즘 하모니', tags: ["마법소녀","판타지"],
  shape: 'octagon', face: ["#fff0f8","#f0c8e0"], rim: '#ff8ac8', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ffd84a","R":"#ff4a5a","C":"#b46aff","H":"#7ad0ff","E":"#e8f0ff","A":"#ffe0ec","P":"#ff8ac8"}, projScale: 1.15,
  sprite: MJ.SPRITE_MAGICAL,
}]);
MJ.register('king', [{
  id: 'magical-king', side: 'any', skin: 'magical', headBox: [118, 62, 56], name: '황금 번개 소녀', title: '마법소녀 수호대의 리더', glyph: { cho: '楚', han: '漢' }, emoji: '⚡',
  colors: { face: ["#fff0f8","#f0c8e0"], rim: '#ffd84a', glyph: '#b0306a', aura: '#ffd84a' },
  sprite: { base: MJ.SPRITE_MAGICAL.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_MAGICAL.manifest.cho_K } },
  quotes: {"select":["마법소녀 수호대, 출동!","모두 나만 믿어!"],"check":["정의의 번개, 장군!","도망칠 수 없어!"],"capture":["반짝반짝 승리!","사랑의 힘이야!"],"checked":["꺄! 배리어 전개!","아직 안 끝났어!"],"win":["우리 마법은 무적이야!"],"lose":["…다음엔 꼭 이길 거야."]},
}]);

// ===== skins_pack49.js =====
/* =========================================================
 * 기물 스킨 팩 49 — 조선 설화 영웅전 (사용자 제공 시트 35장 가공, v4.48)
 *  궁: 천제 검객 해모수 · 차: 곰 장사 · 포: 해치 화포 여포수 · 마: 삼족오 기수 · 상: 바리공주 무녀 · 사: 호랑이 여무사 · 졸: 꼬마 도깨비
 *  - 기물마다 시트 5장(A 대기·이동·공격 / B 필살기·피격·쓰러짐 / C 변신 / D 신화 각성 / E 이펙트) → 칸 시트 한 장
 *  - 궁·차·사·졸은 근접 필살기(ult), 포·마·상은 원거리. 처음 잡으면 신화 각성 모습 (skinfx.js WAKE), 전용 연출은 skinfx2.js 조선 설화 구역
 * ========================================================= */
MJ.SPRITE_JOSEON = { base: 'assets/images/pieces/joseon/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":6},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":12},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5},"taunt":{"row":13,"n":5},"boom3":{"row":14,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":6},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":12},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5},"taunt":{"row":13,"n":5},"boom3":{"row":14,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":12},"bidle":{"row":12,"n":6},"batk":{"row":13,"n":5},"taunt":{"row":14,"n":5},"proj2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":12},"bidle":{"row":12,"n":6},"batk":{"row":13,"n":5},"taunt":{"row":14,"n":5},"proj2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"proj":{"row":7,"n":4},"dance":{"row":8,"n":6},"boom":{"row":9,"n":5},"boom2":{"row":10,"n":5},"awake":{"row":11,"n":12},"bidle":{"row":12,"n":6},"batk":{"row":13,"n":5},"taunt":{"row":14,"n":5},"proj2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":6},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":12},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5},"taunt":{"row":13,"n":5},"boom3":{"row":14,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"dance":{"row":6,"n":6},"boom":{"row":7,"n":5},"ult":{"row":8,"n":12},"boom2":{"row":9,"n":5},"awake":{"row":10,"n":12},"bidle":{"row":11,"n":6},"batk":{"row":12,"n":5},"taunt":{"row":13,"n":5},"boom3":{"row":14,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'joseon', name: '조선 설화 영웅전', desc: '해모수·곰 장사·해치 화포·삼족오·바리공주·호랑이·도깨비 — 처음 잡으면 신화 각성, 세 번째 잡기마다 오방신장 강림', tags: ["설화","한국","판타지"],
  shape: 'octagon', face: ["#fff6e0","#ecd8b0"], rim: '#c8302a', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ffd84a","R":"#e0a060","C":"#ff6a2a","H":"#ffb02a","E":"#ff7a9a","A":"#7ad0ff","P":"#4ac0ff"}, projScale: 1.15,
  sprite: MJ.SPRITE_JOSEON,
}]);
MJ.register('king', [{
  id: 'joseon-king', side: 'any', skin: 'joseon', headBox: [122, 66, 54], name: '천제 검객 해모수', title: '조선 설화 영웅전의 우두머리', glyph: { cho: '楚', han: '漢' }, emoji: '☀️',
  colors: { face: ["#fff6e0","#ecd8b0"], rim: '#ffd84a', glyph: '#8a1a14', aura: '#ffd84a' },
  sprite: { base: MJ.SPRITE_JOSEON.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_JOSEON.manifest.cho_K } },
  quotes: {"select":["하늘의 뜻을 받들어 나아가리라!","영웅들이여, 모여라!"],"check":["천제의 칼이다, 장군!","하늘이 너를 지켜보고 있다!"],"capture":["이 몸의 검을 받아라!","설화가 되어라!"],"checked":["흥, 이 정도로는!","태극 결계를 펼쳐라!"],"win":["설화는 영원하리라!"],"lose":["…다시 하늘로 돌아가겠다."]},
}]);

/* =========================================================
 * 기물 스킨 팩 50 — 태엽 인형 병정단 (사용자 제공 시트 35장 가공 + 이펙트는 코드로 그림, v4.49)
 *  궁: 태엽 지휘관 · 차: 호두까기 근위병 · 포: 오르골 머스킷 총사 · 마: 깜짝 상자 광대 · 상: 오르골 발레리나 · 사: 황동 방패 병정 · 졸: 꼬마 태엽 인형
 *  - 기물마다 시트 5장(T 오르골 변신·승리 포즈 / D 태엽 심장 폭주 / B 피격·쓰러짐 / X 공격 / A 대기·이동) → 칸 시트 한 장
 *  - 원본에 이펙트 시트가 없어서 탄환·착탄·필살 폭발(boom·boom2·boom3·proj)은 genfx_cw.py 로 기물마다 다르게 그림
 *    (지휘봉 음표·시계 문자판 / X자 베기·호두 껍데기 / 황동 탄환·포연 / 저글링 공·깜짝 상자 색종이 / 초승달 검기·리본 / 방패 충격파·미늘창 / 용수철·태엽 열쇠)
 *  - 궁·차·사·졸 근접 필살기(ult), 포·마·상 원거리. 처음 잡으면 태엽 심장 폭주(황금 날개) 모습 (skinfx.js WAKE), 전용 연출은 skinfx2.js 태엽 인형 구역
 * ========================================================= */
MJ.SPRITE_CLOCKWORK = { base: 'assets/images/pieces/clockwork/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5},"ult":{"row":7,"n":11},"awake":{"row":8,"n":6},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":11},"taunt":{"row":11,"n":5},"boom3":{"row":12,"n":5},"boom2":{"row":13,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5},"ult":{"row":7,"n":11},"awake":{"row":8,"n":6},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":11},"taunt":{"row":11,"n":5},"boom3":{"row":12,"n":5},"boom2":{"row":13,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5},"ranged":{"row":7,"n":12},"awake":{"row":8,"n":6},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":11},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":4},"boom":{"row":13,"n":5},"boom2":{"row":14,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5},"ranged":{"row":7,"n":12},"awake":{"row":8,"n":6},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":11},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":4},"boom":{"row":13,"n":5},"boom2":{"row":14,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5},"ranged":{"row":7,"n":12},"awake":{"row":8,"n":6},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":11},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":4},"boom":{"row":13,"n":5},"boom2":{"row":14,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5},"ult":{"row":7,"n":11},"awake":{"row":8,"n":6},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":11},"taunt":{"row":11,"n":5},"boom3":{"row":12,"n":5},"boom2":{"row":13,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":6},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":4},"death":{"row":4,"n":5},"revert":{"row":5,"n":6},"dance":{"row":6,"n":5},"ult":{"row":7,"n":11},"awake":{"row":8,"n":6},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":11},"taunt":{"row":11,"n":5},"boom3":{"row":12,"n":5},"boom2":{"row":13,"n":5}},"tokenFrames":{"transform":[0],"revert":[5]}}} };
MJ.register('skin', [{
  id: 'clockwork', name: '태엽 인형 병정단', desc: '지휘관·호두까기·머스킷 총사·광대·발레리나·방패 병정·꼬마 태엽 인형 — 오르골 상자에서 깨어나고, 처음 잡으면 태엽 심장 폭주, 세 번째 잡기마다 자정의 종소리', tags: ["인형","오르골","귀여움"],
  shape: 'octagon', face: ["#fff8ea","#ecd6ae"], rim: '#b8862e', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ffd86a","R":"#ff6a5a","C":"#ffd08a","H":"#c08aff","E":"#ff9ab8","A":"#e8c070","P":"#ffb04a"}, projScale: 1.1,
  sprite: MJ.SPRITE_CLOCKWORK,
}]);
MJ.register('king', [{
  id: 'clockwork-king', side: 'any', skin: 'clockwork', headBox: [122, 68, 54], name: '태엽 지휘관', title: '태엽 인형 병정단의 지휘관', glyph: { cho: '楚', han: '漢' }, emoji: '🕰️',
  colors: { face: ["#fff8ea","#ecd6ae"], rim: '#ffd86a', glyph: '#6a3a10', aura: '#ffd86a' },
  sprite: { base: MJ.SPRITE_CLOCKWORK.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_CLOCKWORK.manifest.cho_K } },
  quotes: {"select":["태엽을 감아라, 행진 시작!","박자에 맞춰 앞으로!"],"check":["똑딱똑딱, 장군!","자정의 종이 울린다!"],"capture":["박자를 놓쳤군!","태엽이 다 풀렸구나!"],"checked":["끼릭, 아직 멈추지 않았다!","방벽을 세워라!"],"win":["오르골은 멈추지 않는다!"],"lose":["…태엽이… 다 풀렸다."]},
}]);


// ===== skins_pack51.js =====
/* =========================================================
 * 물총 여름 축제 (v4.65) — 사용자 제공 시트 35장 (기물마다 A 기본 · B 기술 · C 변신·춤 · D 무지개 각성 · E 물보라 이펙트)
 *  궁: 여름 여왕 · 차: 물대포 구조대장 · 포: 물풍선 새총 소녀 · 마: 돌고래 기수 · 상: 비눗방울 요정 · 사: 쌍권총 안전요원 · 졸: 꼬마 오리 튜브
 *  - 전원 원거리(ranged·proj·boom), 큰 공격은 proj2·boom2. 처음 잡으면 무지개 각성(skinfx.js WAKE), 전용 연출은 skinfx2.js 물총 구역
 *  - 고친 흠: 오리 피격 때만 생기던 모자·뒤로 나가던 물줄기, 돌고래 달릴 때 커지던 것, 구조대장 총이 사라지던 칸, 칸 끝 실선, 칙칙한 물보라
 * ========================================================= */
MJ.SPRITE_SPLASH = { base: 'assets/images/pieces/splash/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1,
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"dance":{"row":7,"n":6},"awake":{"row":8,"n":12},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":5},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":6},"boom":{"row":13,"n":5},"proj2":{"row":14,"n":6},"boom2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"dance":{"row":7,"n":6},"awake":{"row":8,"n":12},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":5},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":6},"boom":{"row":13,"n":5},"proj2":{"row":14,"n":6},"boom2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"dance":{"row":7,"n":6},"awake":{"row":8,"n":12},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":5},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":5},"boom":{"row":13,"n":5},"proj2":{"row":14,"n":6},"boom2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":11},"dance":{"row":7,"n":6},"awake":{"row":8,"n":12},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":5},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":6},"boom":{"row":13,"n":5},"proj2":{"row":14,"n":6},"boom2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":11},"dance":{"row":7,"n":6},"awake":{"row":8,"n":12},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":5},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":4},"boom":{"row":13,"n":5},"proj2":{"row":14,"n":6},"boom2":{"row":15,"n":4}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":12},"dance":{"row":7,"n":6},"awake":{"row":8,"n":12},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":5},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":6},"boom":{"row":13,"n":5},"proj2":{"row":14,"n":6},"boom2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":3,"n":5},"death":{"row":4,"n":5},"revert":{"row":5,"n":12},"ranged":{"row":6,"n":10},"dance":{"row":7,"n":6},"awake":{"row":8,"n":12},"bidle":{"row":9,"n":6},"batk":{"row":10,"n":5},"taunt":{"row":11,"n":5},"proj":{"row":12,"n":5},"boom":{"row":13,"n":5},"proj2":{"row":14,"n":6},"boom2":{"row":15,"n":5}},"tokenFrames":{"transform":[0],"revert":[11]}}} };
MJ.register('skin', [{
  id: 'splash', name: '물총 여름 축제', desc: '여름 여왕·물대포 구조대장·물풍선 새총·돌고래 기수·비눗방울 요정·쌍권총 안전요원·꼬마 오리 — 전원 원거리! 처음 잡으면 무지개 각성, 세 번째 잡기마다 슈퍼 스플래시', tags: ["여름","물놀이","귀여움"],
  shape: 'octagon', face: ["#f4fcff","#bfe9f8"], rim: '#2a9ad8', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#6ad4ff","R":"#4ab8ff","C":"#ff8ac0","H":"#5ac8ff","E":"#e4d8ff","A":"#5ad8ff","P":"#8ae0ff"}, projScale: 1.15,
  sprite: MJ.SPRITE_SPLASH,
}]);
MJ.register('king', [{
  id: 'splash-king', side: 'any', skin: 'splash', headBox: [122, 70, 54], name: '여름 여왕', title: '물총 여름 축제의 여왕', glyph: { cho: '楚', han: '漢' }, emoji: '🌊',
  colors: { face: ["#f4fcff","#bfe9f8"], rim: '#ffd86a', glyph: '#0a5a8a', aura: '#6ad4ff' },
  sprite: { base: MJ.SPRITE_SPLASH.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_SPLASH.manifest.cho_K } },
  quotes: {"select":["물총 장전 완료!","여름 축제, 시작이야!"],"check":["흠뻑 젖을 준비 됐지? 장군!","큰 파도가 간다!"],"capture":["첨벙! 시원하지?","명중! 물벼락이야!"],"checked":["앗, 차가워!","파라솔 펴!"],"win":["올여름의 주인공은 우리!"],"lose":["…다 젖어 버렸네."]},
}]);

// ===== skins_pack52.js =====
/* =========================================================
 * 한복 선녀단 (v4.69) — 사용자 제공 시트 35장 (기물마다 A 기본 · B 기술 · C 변신·춤 · D 오색 날개옷 각성 · E 이펙트)
 *  궁: 하늘 여왕(봉황 월도) · 차: 쌍검 무희 · 포: 거문고 악사 · 마: 학 탄 선녀 · 상: 달항아리 도사 · 사: 부채춤 무희 · 졸: 청사초롱 꼬마
 *  - 궁·차·사·졸 근접 필살기(ult·boom·boom2·boom3·trail), 포·마·상 원거리(ranged·proj·boom·proj2·boom2). 전용 연출은 skinfx2.js 한복 구역
 *  - 시트는 6칸 이하 줄을 둘씩 나란히 담음 → anims 의 map 이 실제 칸 번호 (도구 tools/run_hb_v469.py)
 *  - 고친 흠: 청사초롱이 사라지던 졸 달리기, 인물 없는 마 공격 칸, 잘린 포 도발, 올리브색으로 칙칙하던 금빛 번짐
 * ========================================================= */
MJ.SPRITE_HANBOK = { base: 'assets/images/pieces/hanbok/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, preFlat: ['dance'],
  manifest: {"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":6},"batk":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":7,"n":5},"boom":{"row":7,"n":5,"map":[6,7,8,9,10]},"boom3":{"row":8,"n":5},"boom2":{"row":8,"n":5,"map":[6,7,8,9,10]},"trail":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":6},"batk":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":7,"n":5},"boom":{"row":7,"n":5,"map":[6,7,8,9,10]},"boom3":{"row":8,"n":5},"boom2":{"row":8,"n":5,"map":[6,7,8,9,10]},"trail":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"ranged":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":6},"batk":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":7,"n":5},"proj":{"row":7,"n":6,"map":[6,7,8,9,10,11]},"boom":{"row":8,"n":5},"proj2":{"row":8,"n":6,"map":[6,7,8,9,10,11]},"boom2":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"ranged":{"row":4,"n":11},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":6},"batk":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":7,"n":5},"proj":{"row":7,"n":6,"map":[6,7,8,9,10,11]},"boom":{"row":8,"n":5},"proj2":{"row":8,"n":6,"map":[6,7,8,9,10,11]},"boom2":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"ranged":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":6},"batk":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":7,"n":5},"proj":{"row":7,"n":4,"map":[6,7,8,9]},"boom":{"row":8,"n":5},"proj2":{"row":8,"n":4,"map":[6,7,8,9]},"boom2":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":6},"batk":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":7,"n":5},"boom":{"row":7,"n":5,"map":[6,7,8,9,10]},"boom3":{"row":8,"n":5},"boom2":{"row":8,"n":5,"map":[6,7,8,9,10]},"trail":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":6},"batk":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":7,"n":5},"boom":{"row":7,"n":5,"map":[6,7,8,9,10]},"boom3":{"row":8,"n":5},"boom2":{"row":8,"n":5,"map":[6,7,8,9,10]},"trail":{"row":9,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}}} };
MJ.register('skin', [{
  id: 'hanbok', name: '한복 선녀단', desc: '봉황 월도 여왕·쌍검 무희·거문고 악사·학 탄 선녀·달항아리 도사·부채춤 무희·청사초롱 꼬마 — 처음 잡으면 오색 날개옷 각성, 세 번째 잡기마다 보름달 강강술래', tags: ["한복","전통","아름다움"],
  shape: 'octagon', face: ["#fff8ee","#f2dcc4"], rim: '#c8384a', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ffb43a","R":"#ff6a5a","C":"#b88aff","H":"#7ad8ff","E":"#ffe6a8","A":"#ff9ab8","P":"#ffa84a"}, projScale: 1.2,
  sprite: MJ.SPRITE_HANBOK,
}]);
MJ.register('king', [{
  id: 'hanbok-king', side: 'any', skin: 'hanbok', headBox: [120, 66, 50], name: '하늘 여왕', title: '봉황 월도를 든 한복 선녀단의 여왕', glyph: { cho: '楚', han: '漢' }, emoji: '🪷',
  colors: { face: ["#fff8ee","#f2dcc4"], rim: '#ffb43a', glyph: '#8a1a2a', aura: '#ffb43a' },
  sprite: { base: MJ.SPRITE_HANBOK.base, preFlat: ['dance'], frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_HANBOK.manifest.cho_K } },
  quotes: {"select":["선녀들이여, 춤사위를 펼쳐라.","하늘의 뜻대로 나아가리라."],"check":["봉황이 너를 찾았다, 장군!","오색 매듭에 묶였구나!"],"capture":["꽃잎처럼 지거라.","월도의 춤, 보았느냐?"],"checked":["병풍을 둘러라!","흐트러지지 마라!"],"win":["달빛 아래, 우리의 춤이 이겼다."],"lose":["…날개옷을 두고 가야 하는가."]},
}]);

// ===== skins_pack53.js =====
/* =========================================================
 * 유성 각성 이웃들 (v4.80) — 사용자 제공 시트 49장 (기물마다 A 기본 · B 기술 · C 변신·쇼 · D 위기+각성 · E 각성 기본 · F 각성 기술 · G 이펙트)
 *  한 기물에 스킨 두 벌: meteor(평소) ↔ meteorw(각성, 목록에는 숨김). 언제 바뀌는지는 js/ui/dual.js, 연출은 skinfx2.js 유성 구역
 *  궁: 국숫집 주인 → 유성창의 수호자 · 차: 짐꾼 → 용암 주먹 · 포: 폭죽 장인 → 분홍 유성포 · 마: 우편 기수 → 번개 우편 · 상: 노사서 → 별잉크 대마도사 · 사: 재단사 → 붉은 가위검 · 졸: 창 든 청년 → 뇌전 도끼 기사
 *  - 시트 도구 tools/run_mt_v480.py (옆 칸으로 뻗은 무기까지 가져옴, 초록에 물든 빛을 원래 색으로)
 * ========================================================= */
MJ.SPRITE_METEOR = { base: 'assets/images/pieces/meteor/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, preFlat: [],
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"taunt":{"row":5,"n":5},"crisis":{"row":5,"n":5,"map":[6,7,8,9,10]},"boom":{"row":6,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5},"boom3":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"taunt":{"row":5,"n":5},"crisis":{"row":5,"n":5,"map":[6,7,8,9,10]},"boom":{"row":6,"n":5},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5},"boom3":{"row":6,"n":5}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"ranged":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"taunt":{"row":5,"n":5},"crisis":{"row":5,"n":5,"map":[6,7,8,9,10]},"proj":{"row":6,"n":5},"boom":{"row":6,"n":5,"map":[6,7,8,9,10]},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"ranged":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"taunt":{"row":5,"n":5},"crisis":{"row":5,"n":5,"map":[6,7,8,9,10]},"proj":{"row":6,"n":5},"boom":{"row":6,"n":5,"map":[6,7,8,9,10]},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":9},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"ranged":{"row":4,"n":12},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":5,"n":5},"crisis":{"row":5,"n":5,"map":[6,7,8,9,10]},"proj":{"row":6,"n":5},"boom":{"row":6,"n":5,"map":[6,7,8,9,10]},"revert":{"row":0,"n":9,"map":[8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"taunt":{"row":5,"n":5},"crisis":{"row":5,"n":5,"map":[6,7,8,9,10]},"boom":{"row":6,"n":5},"boom3":{"row":6,"n":5,"map":[6,7,8,9,10]},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":12},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":5},"ult":{"row":4,"n":12},"dance":{"row":3,"n":6,"map":[6,7,8,9,10,11]},"taunt":{"row":5,"n":5},"crisis":{"row":5,"n":5,"map":[6,7,8,9,10]},"boom":{"row":6,"n":5},"boom3":{"row":6,"n":5,"map":[6,7,8,9,10]},"revert":{"row":0,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}}} };
MJ.register('skin', [{
  id: 'meteor', name: '유성 각성 이웃들', desc: '국숫집 주인·짐꾼·폭죽 장인·우편 기수·노사서·재단사·창 든 청년 — 평범한 이웃들이 불리해지면 하늘에서 유성이 떨어지고, 진영 전체가 다른 모습으로 각성해요', tags: ["유성","각성","이야기"],
  shape: 'octagon', face: ["#fff4dc","#e8cfa0"], rim: '#c88a3a', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ffe0b0","R":"#d8a060","C":"#ffa03a","H":"#f0e0b8","E":"#e8c890","A":"#dce6f4","P":"#9cc8f0"}, projScale: 1.2,
  sprite: MJ.SPRITE_METEOR,
}]);
MJ.register('king', [{
  id: 'meteor-king', side: 'any', skin: 'meteor', headBox: [120, 64, 50], name: '국숫집 주인', title: '평범한 동네의 국숫집 주인 — 하지만 유성이 그를 고른다', glyph: { cho: '楚', han: '漢' }, emoji: '🍜',
  colors: { face: ["#fff4dc","#e8cfa0"], rim: '#c88a3a', glyph: '#5a2a10', aura: '#c88a3a' },
  sprite: { base: MJ.SPRITE_METEOR.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_METEOR.manifest.cho_K } },
  quotes: {"select":["손님, 오늘은 장기 한 판이오?","밀대 하나면 충분하지."],"check":["거기 서시오, 장군!","동네 사람 다 모였다!"],"capture":["장사 방해하지 마시오.","반죽 맛 좀 봤지?"],"checked":["이거 곤란한데…","다들 모여 보시오!"],"win":["오늘 국수는 공짜다!"],"lose":["…가게 문을 닫아야겠군."]},
}]);
MJ.SPRITE_METEORW = { base: 'assets/images/pieces/meteorw/', frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, preFlat: [],
  manifest: {"cho_K":{"file":"cho_K","anims":{"transform":{"row":0,"n":10},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":6},"ult":{"row":4,"n":12},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":5},"boom3":{"row":6,"n":5,"map":[6,7,8,9,10]},"boom":{"row":7,"n":5},"trail":{"row":7,"n":5,"map":[6,7,8,9,10]},"revert":{"row":0,"n":10,"map":[9,8,7,6,5,4,3,2,1,0]},"calm":{"row":5,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":7,"n":5},"taunt":{"row":3,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_R":{"file":"cho_R","anims":{"transform":{"row":0,"n":10},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":6},"ult":{"row":4,"n":12},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":5},"boom3":{"row":6,"n":5,"map":[6,7,8,9,10]},"boom":{"row":7,"n":5},"trail":{"row":7,"n":5,"map":[6,7,8,9,10]},"revert":{"row":0,"n":10,"map":[9,8,7,6,5,4,3,2,1,0]},"calm":{"row":5,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":7,"n":5},"taunt":{"row":3,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_C":{"file":"cho_C","anims":{"transform":{"row":0,"n":10},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":6},"ranged":{"row":4,"n":12},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":5},"proj":{"row":6,"n":5,"map":[6,7,8,9,10]},"boom":{"row":7,"n":5},"revert":{"row":0,"n":10,"map":[9,8,7,6,5,4,3,2,1,0]},"calm":{"row":5,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":7,"n":5},"proj2":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":3,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_H":{"file":"cho_H","anims":{"transform":{"row":0,"n":10},"move":{"row":1,"n":6},"attack":{"row":2,"n":10},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":6},"ranged":{"row":4,"n":12},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":5},"proj":{"row":6,"n":5,"map":[6,7,8,9,10]},"boom":{"row":7,"n":5},"revert":{"row":0,"n":10,"map":[9,8,7,6,5,4,3,2,1,0]},"calm":{"row":5,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":7,"n":5},"proj2":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":3,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_E":{"file":"cho_E","anims":{"transform":{"row":0,"n":10},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":6},"ranged":{"row":4,"n":11},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":5},"proj":{"row":6,"n":5,"map":[6,7,8,9,10]},"boom":{"row":7,"n":5},"revert":{"row":0,"n":10,"map":[9,8,7,6,5,4,3,2,1,0]},"calm":{"row":5,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":7,"n":5},"proj2":{"row":6,"n":5,"map":[6,7,8,9,10]},"taunt":{"row":3,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_A":{"file":"cho_A","anims":{"transform":{"row":0,"n":10},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":6},"ult":{"row":4,"n":12},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":5},"boom":{"row":6,"n":5,"map":[6,7,8,9,10]},"boom3":{"row":7,"n":5},"revert":{"row":0,"n":10,"map":[9,8,7,6,5,4,3,2,1,0]},"calm":{"row":5,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5,"map":[6,7,8,9,10]},"trail":{"row":7,"n":5},"taunt":{"row":3,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}},"cho_P":{"file":"cho_P","anims":{"transform":{"row":0,"n":10},"move":{"row":1,"n":6},"attack":{"row":2,"n":11},"hit":{"row":1,"n":4,"map":[6,7,8,9]},"death":{"row":3,"n":6},"ult":{"row":4,"n":12},"dance":{"row":3,"n":5,"map":[6,7,8,9,10]},"awake":{"row":5,"n":12},"bidle":{"row":6,"n":5},"boom":{"row":6,"n":5,"map":[6,7,8,9,10]},"boom3":{"row":7,"n":5},"revert":{"row":0,"n":10,"map":[9,8,7,6,5,4,3,2,1,0]},"calm":{"row":5,"n":12,"map":[11,10,9,8,7,6,5,4,3,2,1,0]},"boom2":{"row":6,"n":5,"map":[6,7,8,9,10]},"trail":{"row":7,"n":5},"taunt":{"row":3,"n":5,"map":[6,7,8,9,10]}},"tokenFrames":{"transform":[0],"revert":[0]}}} };
MJ.register('skin', [{
  id: 'meteorw', name: '유성 각성 이웃들 · 각성', desc: '유성의 힘을 얻은 이웃들 (불리할 때 저절로 바뀜)', tags: ["유성","각성","이야기"], hidden: true, crackTok: '#ffb43a',
  shape: 'octagon', face: ["#4a3a34","#1e1612"], rim: '#ff9a2a', rimWidth: 0.08, inner: true,
  glyphSet: 'hanja', glyphColor: 'side', font: '"Noto Serif KR", serif', codeToken: true,
  projGlow: {"K":"#ff9a2a","R":"#ff5a2a","C":"#ff5ad8","H":"#5ac8ff","E":"#8a7aff","A":"#ff3a4a","P":"#4ab8ff"}, projScale: 1.2,
  sprite: MJ.SPRITE_METEORW,
}]);
MJ.register('king', [{
  id: 'meteorw-king', side: 'any', skin: 'meteorw', headBox: [120, 64, 50], name: '유성창의 수호자', title: '유성의 창을 든 국숫집 주인', glyph: { cho: '楚', han: '漢' }, emoji: '☄️', hidden: true, crackTok: '#ffb43a',
  colors: { face: ["#4a3a34","#1e1612"], rim: '#ff9a2a', glyph: '#5a2a10', aura: '#ff9a2a' },
  sprite: { base: MJ.SPRITE_METEORW.base, frameW: 240, frameH: 200, tokenDiam: 72, fps: 11, face: 1, manifest: { cho_K: MJ.SPRITE_METEORW.manifest.cho_K } },
  quotes: {"select":["아직 끝나지 않았다. 유성이여, 내 창에 깃들어라!","이제부터가 진짜다."],"check":["유성이 너를 겨눴다, 장군!","별이 떨어진다!"],"capture":["이웃을 건드린 대가다.","타올라라!"],"checked":["이 정도로는 꺼지지 않는다!","유성 방벽!"],"win":["우리 동네는 우리가 지킨다."],"lose":["…별이 지는구나."]},
}]);
