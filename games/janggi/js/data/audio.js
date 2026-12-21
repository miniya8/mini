/* =========================================================
 * 배경음(BGM) · 효과음(SFX) 데이터
 * ---------------------------------------------------------
 * [BGM] assets/audio/bgm/ 폴더에 mp3 를 넣으면 끝 — 코드 수정 없음.
 *   · 파일 이름은 bgm1.mp3, bgm2.mp3, bgm3.mp3 … (번호가 중간에 비어도 됨)
 *   · 폴더 목록을 보여주는 서버(로컬 서버 등)에서는 아무 이름이나 인식
 *   · 게임 중 매번 랜덤 셔플(한 바퀴 다 돌 때까지 중복 없음)
 *
 * [효과음] 파일이 없으면 자동으로 합성음(synth)으로 재생됩니다.
 *   찾는 순서:  {key}_{왕voice}  →  {key}_{진영}  →  {key}
 *   예) 항우로 장군을 부르면 'check_hangu' → 'check_cho' → 'check'
 *   그래서 'check_hangu' 하나만 등록하면 항우 전용 장군 음성이 됩니다.
 * ========================================================= */
MJ.AUDIO_CONFIG = {
  /* folder: BGM 폴더, prefix+번호.mp3 탐색(1~max), batch: 한 번에 확인할 개수, gap: 허용하는 빈 번호 */
  bgmAuto: { enabled: true, folder: 'assets/audio/bgm/', prefix: 'bgm', max: 200, batch: 20, gap: 6 },
};

/* 이름을 직접 붙여 등록하고 싶을 때만 사용 (보통은 필요 없음)
MJ.register('bgm', { id: 'battle', name: '결전', src: 'assets/audio/bgm/battle.mp3' });
*/

MJ.register('sfx', [
  { id: 'select', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 0.638, dur: 0.71,  synth: { wave: 'triangle', freq: 880, dur: 0.06, vol: 0.25 } },
  { id: 'move', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 0.05, dur: 0.388,    synth: { wave: 'wood', freq: 220, dur: 0.12, vol: 0.6 } },
  { id: 'capture', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 2.848, dur: 0.95, synth: { wave: 'slash', freq: 600, dur: 0.25, vol: 0.5 } },
  { id: 'check', preload: true,   src: 'assets/audio/sfx/check.mp3',   synth: { wave: 'gong', freq: 150, dur: 1.2, vol: 0.7 } },
  { id: 'invalid', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 3.998, dur: 0.5, synth: { wave: 'square', freq: 140, dur: 0.12, vol: 0.2 } },
  { id: 'win', preload: true,     src: 'assets/audio/sfx/win.mp3',     synth: { wave: 'fanfare', freq: 523, dur: 1.4, vol: 0.5 } },
  { id: 'lose', preload: true,    src: 'assets/audio/sfx/lose.mp3',    synth: { wave: 'sad', freq: 330, dur: 1.4, vol: 0.45 } },
  { id: 'button', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 1.548, dur: 0.199,  synth: { wave: 'sine', freq: 660, dur: 0.05, vol: 0.2 } },
  { id: 'skill', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 4.698, dur: 2.75,   synth: { wave: 'fanfare', freq: 784, dur: 0.9, vol: 0.4 } },
  { id: 'pass', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 7.648, dur: 1.1,    synth: { wave: 'sine', freq: 392, dur: 0.18, vol: 0.3 } },
  /* ---------- 스킨별 효과음 (파일이 있으면 파일, 없으면 아래 합성음) ----------
   * 이름 규칙: {종류}_{스킨id} 또는 {종류}_{스킨id}_{기물}
   *   종류: transform(변신) move(이동) capture(공격 명중) dance(대기 댄스)
   *   원본: tools/make_skin_sfx.py (Mixkit 무료 효과음) · buf:true = 미리 디코딩해서 바로 재생
   *   예) assets/audio/sfx/capture_fighters_C.mp3 → 격투가 포(켄)의 공격음 */
  { id: 'transform', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 8.948, dur: 1.4, synth: { wave: 'chime', freq: 880, dur: 0.4, vol: 0.25 } },
  { id: 'move_mecha', buf: true, src: 'assets/audio/sfx/move_mecha.mp3', synth: { wave: 'servo', freq: 160, dur: 0.3, vol: 0.5 } },
  { id: 'capture_mecha', buf: true, src: 'assets/audio/sfx/capture_mecha.mp3', synth: { wave: 'laser', dur: 0.3, vol: 0.5 } },
  { id: 'move_warlord', buf: true, src: 'assets/audio/sfx/move_warlord.mp3', synth: { wave: 'whoosh', dur: 0.25, vol: 0.35 } },
  { id: 'capture_warlord', buf: true, src: 'assets/audio/sfx/capture_warlord.mp3', synth: { wave: 'metal', dur: 0.35, vol: 0.45 } },
  { id: 'transform_joseon', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_joseon', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 1.65, dur: 0.836 },
  { id: 'capture_joseon', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 2.7, dur: 0.94 },
  { id: 'capture_joseon_C', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 3.85, dur: 1.332 },
  { id: 'capture_joseon_H', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 5.4, dur: 0.94 },
  { id: 'capture_joseon_E', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 6.55, dur: 0.836 },
  { id: 'dance_joseon', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 0.0, dur: 1.437 },   // v4.48 조선 설화 영웅전 승리 춤
  { id: 'transform_clockwork', buf: true, sprite: 'assets/audio/sfx/pack_clockwork.mp3', start: 0.0, dur: 1.45 },   // v4.49 태엽 인형: 오르골·태엽 감는 소리 (코드로 만든 팩)
  { id: 'move_clockwork', buf: true, sprite: 'assets/audio/sfx/pack_clockwork.mp3', start: 1.65, dur: 0.6 },
  { id: 'capture_clockwork', buf: true, sprite: 'assets/audio/sfx/pack_clockwork.mp3', start: 2.45, dur: 0.9 },
  { id: 'capture_clockwork_C', buf: true, sprite: 'assets/audio/sfx/pack_clockwork.mp3', start: 3.55, dur: 1.1 },
  { id: 'capture_clockwork_H', buf: true, sprite: 'assets/audio/sfx/pack_clockwork.mp3', start: 4.85, dur: 0.95 },
  { id: 'capture_clockwork_E', buf: true, sprite: 'assets/audio/sfx/pack_clockwork.mp3', start: 6.0, dur: 0.95 },
  { id: 'dance_clockwork', buf: true, sprite: 'assets/audio/sfx/pack_clockwork.mp3', start: 7.15, dur: 2.35 },
  { id: 'move_joseon_H', buf: true, sprite: 'assets/audio/sfx/pack_joseon.mp3', start: 7.6, dur: 0.94 },
  { id: 'transform_warlord', buf: true, sprite: 'assets/audio/sfx/pack_warlord.mp3', start: 0.0, dur: 1.332 },
  { id: 'transform_mecha', buf: true, sprite: 'assets/audio/sfx/pack_mecha.mp3', start: 0.0, dur: 1.149 },
  { id: 'transform_soccer', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 0.0, dur: 0.94 },
  { id: 'move_soccer', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 1.15, dur: 0.627 },
  { id: 'capture_soccer', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 2.0, dur: 0.836 },
  { id: 'capture_soccer_R', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 3.05, dur: 0.836 },
  { id: 'capture_soccer_C', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 4.099, dur: 0.836 },
  { id: 'capture_soccer_E', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 5.147, dur: 0.836 },
  { id: 'capture_soccer_H', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 6.196, dur: 0.836 },
  { id: 'dance_soccer', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 7.245, dur: 1.228 },
  // 아이돌 스타 · 무협 전설
  { id: 'transform_wuxia', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_wuxia', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_wuxia', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_wuxia', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  { id: 'capture_wuxia_C', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 4.6, dur: 0.94 },
  { id: 'capture_wuxia_E', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 5.75, dur: 1.228 },
  { id: 'capture_wuxia_H', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 7.2, dur: 1.149 },
  { id: 'transform_bleach', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_bleach', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 1.55, dur: 0.549 },
  { id: 'capture_bleach', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 2.3, dur: 0.836 },
  { id: 'dance_bleach', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 3.35, dur: 0.94 },
  { id: 'transform_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 1.55, dur: 0.549 },
  { id: 'capture_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 2.3, dur: 0.836 },
  { id: 'dance_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 3.35, dur: 0.94 },
  { id: 'transform_demon', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_demon', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 1.55, dur: 0.549 },
  { id: 'capture_demon', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 2.3, dur: 0.836 },
  { id: 'dance_demon', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 3.35, dur: 0.94 },
  { id: 'capture_bleach_C', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 4.5, dur: 1.045 },
  { id: 'capture_bleach_E', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 5.75, dur: 1.149 },
  { id: 'capture_bleach_H', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 7.1, dur: 1.045 },
  // 에스파 (아이돌 스타 효과음 재사용)
  // 트랜스포머 (건담 효과음 재사용)
  { id: 'transform_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 0.0, dur: 0.94 },   // v4.23 축구선수: 축구 팩 재사용
  { id: 'move_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 1.15, dur: 0.627 },
  { id: 'capture_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 2.0, dur: 0.836 },
  { id: 'dance_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 7.245, dur: 1.228 },
  { id: 'transform_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 0.0, dur: 1.437 },   // v4.24 KOF 파이터즈: 기 워리어즈 팩 재사용
  { id: 'move_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 3.45, dur: 0.94 },
  { id: 'transform_base2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 0.0, dur: 0.94 },   // v4.24 야구선수: 축구 팩 재사용
  { id: 'move_base2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 1.15, dur: 0.627 },
  { id: 'capture_base2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 2.0, dur: 0.836 },
  { id: 'dance_base2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 7.245, dur: 1.228 },
  { id: 'transform_hero2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },   // v4.25 여성 히어로: 에스파 팩 재사용
  { id: 'move_hero2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_hero2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_hero2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'transform_doll2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },   // v4.25 귀여운 인형들: 먹방 팩 재사용
  { id: 'move_doll2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_doll2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'transform_magical', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },   // v4.47 마법소녀: 아이돌 팩
  { id: 'move_magical', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_magical', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_magical', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'transform_halloween', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 0.0, dur: 1.332 },   // v4.46 핼러윈: 블리치 팩 재사용
  { id: 'move_halloween', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 1.55, dur: 0.549 },
  { id: 'capture_halloween', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 2.3, dur: 0.836 },
  { id: 'dance_halloween', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 3.35, dur: 0.94 },
  { id: 'transform_dragons', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 0.0, dur: 1.437 },   // v4.43 용기사단: 기 워리어즈 팩 재사용
  { id: 'move_dragons', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_dragons', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_dragons', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 3.45, dur: 0.94 },
  { id: 'transform_cards', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },   // v4.43 트럼프 카드: 아이돌 팩 재사용(밝은 소리)
  { id: 'move_cards', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_cards', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_cards', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'transform_beasts', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },   // v4.38 오방신수: 무협 팩
  { id: 'move_beasts', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_beasts', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_beasts', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  { id: 'transform_paladin', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },   // v4.37 성기사단: 무협 팩
  { id: 'move_paladin', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_paladin', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_paladin', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  { id: 'transform_xmas', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },   // v4.37 크리스마스: 아이돌 팩(밝은 소리)
  { id: 'move_xmas', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_xmas', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_xmas', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'transform_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },   // v4.36 12지신 별자리: 무협 팩
  { id: 'move_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  { id: 'transform_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 0.0, dur: 1.228 },   // v4.34 스팀펑크: 건담 팩 재사용
  { id: 'move_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 1.45, dur: 0.731 },
  { id: 'capture_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 2.4, dur: 0.94 },
  { id: 'dance_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 7.6, dur: 0.836 },
  { id: 'transform_dessert', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },   // v4.31 디저트 동물들: 아이돌 팩 재사용 (음높이는 voiceOf 가 다르게)
  { id: 'move_dessert', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_dessert', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_dessert', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'transform_origami', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },   // v4.31 종이접기 전사: 무협 팩 재사용
  { id: 'move_origami', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_origami', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_origami', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  { id: 'dance_doll2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  // 사무라이 (무협 효과음 재사용)
  { id: 'transform_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  // 해군 (모던 효과음 재사용)
  // 스타 테란 (건담 효과음 재사용)
  // 럭셔리 (아이돌 스타 효과음 재사용)
  { id: 'transform_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  // 건담
  { id: 'transform_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 0.0, dur: 1.228 },
  { id: 'move_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 1.45, dur: 0.731 },
  { id: 'capture_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 2.4, dur: 0.94 },
  { id: 'capture_gundam_C', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 3.55, dur: 1.228 },
  { id: 'capture_gundam_E', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 5.0, dur: 1.149 },
  { id: 'capture_gundam_H', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 6.35, dur: 1.045 },
  { id: 'dance_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 7.6, dur: 0.836 },
  // 마법사
  { id: 'dance', buf: true, src: 'assets/audio/sfx/dance.mp3' },
  /* ---------- 큰 연출 (tools/make_sfx.py 로 만든 시네마틱 효과음) ---------- */
  { id: 'mate',     preload: true, src: 'assets/audio/sfx/mate.mp3',     synth: { wave: 'gong', freq: 90, dur: 2.0, vol: 0.8 } },
  { id: 'firework', preload: true, src: 'assets/audio/sfx/firework.mp3', synth: { wave: 'boom', dur: 0.5, vol: 0.4 } },
  { id: 'slam',     preload: true, src: 'assets/audio/sfx/slam.mp3',     synth: { wave: 'boom', dur: 0.6, vol: 0.6 } },
  { id: 'chat', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 10.548, dur: 0.6, synth: { wave: 'triangle', freq: 1320, dur: 0.08, vol: 0.25 } },

  /* 진영/왕 전용 예시 (파일 넣고 주석 해제)
  { id: 'move_han',     src: 'assets/audio/sfx/fire_move.wav' },
  { id: 'move_cho',     src: 'assets/audio/sfx/ice_move.wav' },
  { id: 'check_hangu',  src: 'assets/audio/voice/hangu_check.mp3' },
  */
]);

/* v4.53 공용 소리 묶음 (실제 녹음 효과음을 다듬고 겹쳐 만든 pack_core.mp3 — 버튼·이동·타격 3단계·천둥·전환음) */
MJ.register('sfx', [
  { id: 'open', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 1.948, dur: 0.7 },
  { id: 'hit1', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 11.348, dur: 0.45 },
  { id: 'hit2', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 11.998, dur: 1.5 },
  { id: 'hit3', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 13.698, dur: 2.6 },
  { id: 'thunder', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 16.498, dur: 3.6 },
  { id: 'clash', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 20.298, dur: 1.2 },
  { id: 'whoosh', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 21.698, dur: 1.0 },
  { id: 'swoosh', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 22.898, dur: 0.8 },
  { id: 'ink', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 23.898, dur: 1.1 },
  { id: 'warp', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 25.198, dur: 2.0 },
  { id: 'fire', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 27.398, dur: 1.5 },
  { id: 'frost', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 29.098, dur: 1.236 },
  { id: 'zap', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 30.533, dur: 1.2 },
  { id: 'riser', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 31.933, dur: 1.828 },
  { id: 'march', preload: true, sprite: 'assets/audio/sfx/pack_core.mp3', start: 33.961, dur: 1.59 },
]);

/* v4.53 장기판마다 들리는 환경 소리 (assets/audio/sfx/env_이름.mp3, 이음매 없이 반복) · room: 울림 정도 0~1 · low: 물속처럼 먹먹하게 */
MJ.ENV_SOUND = {
  len: { water: 14, sea: 14, wind: 14, night: 14, lava: 14, snow: 10.878, garden: 14, city: 14, space: 14, cave: 14, desert: 14, machine: 14, fire: 14, rain: 14, breeze: 11.932 },
  boards: {
    wood: ['breeze', 0.25], ocean: ['sea', 0.2], night: ['night', 0.35], sakura: ['garden', 0.2], 'dragon-wood': ['breeze', 0.35], 'sakura-valley': ['water', 0.3],
    'cyber-holo': ['city', 0.5], 'stone-dragon': ['cave', 0.8], 'spring-garden': ['garden', 0.2], steampunk: ['machine', 0.45], 'heaven-palace': ['wind', 0.7], 'moon-sakura': ['night', 0.3],
    'neon-dragon': ['city', 0.5], 'fire-dragon': ['lava', 0.5], 'ocean-palace': ['sea', 0.7, 520], 'fairy-forest': ['night', 0.35], 'dokkaebi-market': ['fire', 0.3], 'royal-court': ['garden', 0.4],
    'heaven-clouds': ['wind', 0.6], 'dragon-sea': ['sea', 0.7, 620], 'ink-scroll': ['water', 0.3], 'lava-forge': ['lava', 0.55], 'snow-glacier': ['snow', 0.5], 'season-spring': ['garden', 0.25],
    'season-summer': ['water', 0.25], 'season-autumn': ['night', 0.3], 'season-winter': ['snow', 0.6], circuit: ['space', 0.45], 'sky-whale': ['wind', 0.45], 'moon-base': ['space', 0.75],
    sketchbook: ['breeze', 0.2], arcade: ['city', 0.35, 1400], billiard: ['fire', 0.35], fossil: ['desert', 0.4],
  },
  theme: { id: 'theme', name: '메뉴 음악 — 달빛 장기판', src: 'assets/audio/sfx/theme_menu.mp3' },
};
