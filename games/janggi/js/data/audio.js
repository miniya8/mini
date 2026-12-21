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
  { id: 'capture_bleach_C', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 4.5, dur: 1.045 },
  { id: 'capture_bleach_E', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 5.75, dur: 1.149 },
  { id: 'capture_bleach_H', buf: true, sprite: 'assets/audio/sfx/pack_bleach.mp3', start: 7.1, dur: 1.045 },
  // 에스파 (아이돌 스타 효과음 재사용)
  // 트랜스포머 (건담 효과음 재사용)
  { id: 'transform_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 0.0, dur: 0.94 },   // v4.23 축구선수: 축구 팩 재사용
  { id: 'move_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 1.15, dur: 0.627 },
  { id: 'capture_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 2.0, dur: 0.836 },
  { id: 'dance_soccer2', buf: true, sprite: 'assets/audio/sfx/pack_soccer.mp3', start: 7.245, dur: 1.228 },
  // 사무라이 (무협 효과음 재사용)
  // 해군 (모던 효과음 재사용)
  // 스타 테란 (건담 효과음 재사용)
  // 럭셔리 (아이돌 스타 효과음 재사용)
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


/* v4.54 스킨별 전용 효과음 (Mixkit 녹음을 스킨 분위기에 맞게 겹쳐 만든 묶음 — 예전에는 다른 스킨 소리를 음높이만 바꿔 같이 썼음) */
MJ.register('sfx', [
  { id: 'transform_base2', buf: true, sprite: 'assets/audio/sfx/pack_base2.mp3', start: 0.050, dur: 1.300 },
  { id: 'move_base2', buf: true, sprite: 'assets/audio/sfx/pack_base2.mp3', start: 1.550, dur: 0.450 },
  { id: 'capture_base2', buf: true, sprite: 'assets/audio/sfx/pack_base2.mp3', start: 2.200, dur: 0.400 },
  { id: 'capture_base2_C', buf: true, sprite: 'assets/audio/sfx/pack_base2.mp3', start: 2.800, dur: 1.600 },
  { id: 'capture_base2_H', buf: true, sprite: 'assets/audio/sfx/pack_base2.mp3', start: 4.600, dur: 0.500 },
  { id: 'capture_base2_E', buf: true, sprite: 'assets/audio/sfx/pack_base2.mp3', start: 5.300, dur: 1.250 },
  { id: 'dance_base2', buf: true, sprite: 'assets/audio/sfx/pack_base2.mp3', start: 6.750, dur: 2.000 },
  { id: 'transform_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_jujutsu.mp3', start: 0.050, dur: 1.400 },
  { id: 'move_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_jujutsu.mp3', start: 1.650, dur: 0.600 },
  { id: 'capture_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_jujutsu.mp3', start: 2.450, dur: 0.830 },
  { id: 'capture_jujutsu_C', buf: true, sprite: 'assets/audio/sfx/pack_jujutsu.mp3', start: 3.480, dur: 1.650 },
  { id: 'capture_jujutsu_H', buf: true, sprite: 'assets/audio/sfx/pack_jujutsu.mp3', start: 5.330, dur: 0.700 },
  { id: 'capture_jujutsu_E', buf: true, sprite: 'assets/audio/sfx/pack_jujutsu.mp3', start: 6.230, dur: 1.220 },
  { id: 'dance_jujutsu', buf: true, sprite: 'assets/audio/sfx/pack_jujutsu.mp3', start: 7.650, dur: 2.200 },
  { id: 'transform_demon', buf: true, sprite: 'assets/audio/sfx/pack_demon.mp3', start: 0.050, dur: 1.400 },
  { id: 'move_demon', buf: true, sprite: 'assets/audio/sfx/pack_demon.mp3', start: 1.650, dur: 0.400 },
  { id: 'capture_demon', buf: true, sprite: 'assets/audio/sfx/pack_demon.mp3', start: 2.250, dur: 0.800 },
  { id: 'capture_demon_C', buf: true, sprite: 'assets/audio/sfx/pack_demon.mp3', start: 3.250, dur: 1.350 },
  { id: 'capture_demon_H', buf: true, sprite: 'assets/audio/sfx/pack_demon.mp3', start: 4.800, dur: 0.950 },
  { id: 'capture_demon_E', buf: true, sprite: 'assets/audio/sfx/pack_demon.mp3', start: 5.950, dur: 1.000 },
  { id: 'dance_demon', buf: true, sprite: 'assets/audio/sfx/pack_demon.mp3', start: 7.150, dur: 2.300 },
  { id: 'transform_halloween', buf: true, sprite: 'assets/audio/sfx/pack_halloween.mp3', start: 0.050, dur: 1.300 },
  { id: 'move_halloween', buf: true, sprite: 'assets/audio/sfx/pack_halloween.mp3', start: 1.550, dur: 0.500 },
  { id: 'capture_halloween', buf: true, sprite: 'assets/audio/sfx/pack_halloween.mp3', start: 2.250, dur: 0.850 },
  { id: 'capture_halloween_C', buf: true, sprite: 'assets/audio/sfx/pack_halloween.mp3', start: 3.300, dur: 1.650 },
  { id: 'capture_halloween_H', buf: true, sprite: 'assets/audio/sfx/pack_halloween.mp3', start: 5.150, dur: 1.200 },
  { id: 'capture_halloween_E', buf: true, sprite: 'assets/audio/sfx/pack_halloween.mp3', start: 6.550, dur: 1.000 },
  { id: 'dance_halloween', buf: true, sprite: 'assets/audio/sfx/pack_halloween.mp3', start: 7.750, dur: 2.200 },
  { id: 'transform_beasts', buf: true, sprite: 'assets/audio/sfx/pack_beasts.mp3', start: 0.050, dur: 1.500 },
  { id: 'move_beasts', buf: true, sprite: 'assets/audio/sfx/pack_beasts.mp3', start: 1.750, dur: 0.600 },
  { id: 'capture_beasts', buf: true, sprite: 'assets/audio/sfx/pack_beasts.mp3', start: 2.550, dur: 0.800 },
  { id: 'capture_beasts_C', buf: true, sprite: 'assets/audio/sfx/pack_beasts.mp3', start: 3.550, dur: 1.300 },
  { id: 'capture_beasts_H', buf: true, sprite: 'assets/audio/sfx/pack_beasts.mp3', start: 5.050, dur: 1.200 },
  { id: 'capture_beasts_E', buf: true, sprite: 'assets/audio/sfx/pack_beasts.mp3', start: 6.450, dur: 1.100 },
  { id: 'dance_beasts', buf: true, sprite: 'assets/audio/sfx/pack_beasts.mp3', start: 7.750, dur: 2.300 },
  { id: 'transform_paladin', buf: true, sprite: 'assets/audio/sfx/pack_paladin.mp3', start: 0.050, dur: 1.600 },
  { id: 'move_paladin', buf: true, sprite: 'assets/audio/sfx/pack_paladin.mp3', start: 1.850, dur: 1.000 },
  { id: 'capture_paladin', buf: true, sprite: 'assets/audio/sfx/pack_paladin.mp3', start: 3.050, dur: 1.030 },
  { id: 'capture_paladin_C', buf: true, sprite: 'assets/audio/sfx/pack_paladin.mp3', start: 4.280, dur: 1.300 },
  { id: 'capture_paladin_H', buf: true, sprite: 'assets/audio/sfx/pack_paladin.mp3', start: 5.780, dur: 1.000 },
  { id: 'capture_paladin_E', buf: true, sprite: 'assets/audio/sfx/pack_paladin.mp3', start: 6.980, dur: 1.100 },
  { id: 'dance_paladin', buf: true, sprite: 'assets/audio/sfx/pack_paladin.mp3', start: 8.280, dur: 2.400 },
  { id: 'transform_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_zodiac.mp3', start: 0.050, dur: 1.500 },
  { id: 'move_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_zodiac.mp3', start: 1.750, dur: 0.600 },
  { id: 'capture_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_zodiac.mp3', start: 2.550, dur: 0.900 },
  { id: 'capture_zodiac_C', buf: true, sprite: 'assets/audio/sfx/pack_zodiac.mp3', start: 3.650, dur: 1.500 },
  { id: 'capture_zodiac_H', buf: true, sprite: 'assets/audio/sfx/pack_zodiac.mp3', start: 5.350, dur: 0.900 },
  { id: 'capture_zodiac_E', buf: true, sprite: 'assets/audio/sfx/pack_zodiac.mp3', start: 6.450, dur: 1.000 },
  { id: 'dance_zodiac', buf: true, sprite: 'assets/audio/sfx/pack_zodiac.mp3', start: 7.650, dur: 2.400 },
  { id: 'transform_origami', buf: true, sprite: 'assets/audio/sfx/pack_origami.mp3', start: 0.050, dur: 1.600 },
  { id: 'move_origami', buf: true, sprite: 'assets/audio/sfx/pack_origami.mp3', start: 1.850, dur: 0.450 },
  { id: 'capture_origami', buf: true, sprite: 'assets/audio/sfx/pack_origami.mp3', start: 2.500, dur: 0.650 },
  { id: 'capture_origami_C', buf: true, sprite: 'assets/audio/sfx/pack_origami.mp3', start: 3.350, dur: 1.100 },
  { id: 'capture_origami_H', buf: true, sprite: 'assets/audio/sfx/pack_origami.mp3', start: 4.650, dur: 0.669 },
  { id: 'capture_origami_E', buf: true, sprite: 'assets/audio/sfx/pack_origami.mp3', start: 5.519, dur: 1.200 },
  { id: 'dance_origami', buf: true, sprite: 'assets/audio/sfx/pack_origami.mp3', start: 6.919, dur: 2.100 },
  { id: 'transform_greek', buf: true, sprite: 'assets/audio/sfx/pack_greek.mp3', start: 0.050, dur: 1.500 },
  { id: 'move_greek', buf: true, sprite: 'assets/audio/sfx/pack_greek.mp3', start: 1.750, dur: 1.000 },
  { id: 'capture_greek', buf: true, sprite: 'assets/audio/sfx/pack_greek.mp3', start: 2.950, dur: 1.050 },
  { id: 'capture_greek_C', buf: true, sprite: 'assets/audio/sfx/pack_greek.mp3', start: 4.200, dur: 1.600 },
  { id: 'capture_greek_H', buf: true, sprite: 'assets/audio/sfx/pack_greek.mp3', start: 6.000, dur: 0.850 },
  { id: 'capture_greek_E', buf: true, sprite: 'assets/audio/sfx/pack_greek.mp3', start: 7.050, dur: 1.000 },
  { id: 'dance_greek', buf: true, sprite: 'assets/audio/sfx/pack_greek.mp3', start: 8.250, dur: 2.500 },
  { id: 'transform_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kof2.mp3', start: 0.050, dur: 1.500 },
  { id: 'move_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kof2.mp3', start: 1.750, dur: 0.400 },
  { id: 'capture_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kof2.mp3', start: 2.350, dur: 0.800 },
  { id: 'capture_kof2_C', buf: true, sprite: 'assets/audio/sfx/pack_kof2.mp3', start: 3.350, dur: 1.400 },
  { id: 'capture_kof2_H', buf: true, sprite: 'assets/audio/sfx/pack_kof2.mp3', start: 4.950, dur: 0.900 },
  { id: 'capture_kof2_E', buf: true, sprite: 'assets/audio/sfx/pack_kof2.mp3', start: 6.050, dur: 1.100 },
  { id: 'dance_kof2', buf: true, sprite: 'assets/audio/sfx/pack_kof2.mp3', start: 7.350, dur: 1.900 },
  { id: 'transform_dragons', buf: true, sprite: 'assets/audio/sfx/pack_dragons.mp3', start: 0.050, dur: 1.600 },
  { id: 'move_dragons', buf: true, sprite: 'assets/audio/sfx/pack_dragons.mp3', start: 1.850, dur: 0.700 },
  { id: 'capture_dragons', buf: true, sprite: 'assets/audio/sfx/pack_dragons.mp3', start: 2.750, dur: 0.950 },
  { id: 'capture_dragons_C', buf: true, sprite: 'assets/audio/sfx/pack_dragons.mp3', start: 3.900, dur: 1.500 },
  { id: 'capture_dragons_H', buf: true, sprite: 'assets/audio/sfx/pack_dragons.mp3', start: 5.600, dur: 1.100 },
  { id: 'capture_dragons_E', buf: true, sprite: 'assets/audio/sfx/pack_dragons.mp3', start: 6.900, dur: 1.100 },
  { id: 'dance_dragons', buf: true, sprite: 'assets/audio/sfx/pack_dragons.mp3', start: 8.200, dur: 2.400 },
  { id: 'transform_hero2', buf: true, sprite: 'assets/audio/sfx/pack_hero2.mp3', start: 0.050, dur: 1.300 },
  { id: 'move_hero2', buf: true, sprite: 'assets/audio/sfx/pack_hero2.mp3', start: 1.550, dur: 0.500 },
  { id: 'capture_hero2', buf: true, sprite: 'assets/audio/sfx/pack_hero2.mp3', start: 2.250, dur: 0.600 },
  { id: 'capture_hero2_C', buf: true, sprite: 'assets/audio/sfx/pack_hero2.mp3', start: 3.050, dur: 1.500 },
  { id: 'capture_hero2_H', buf: true, sprite: 'assets/audio/sfx/pack_hero2.mp3', start: 4.750, dur: 1.000 },
  { id: 'capture_hero2_E', buf: true, sprite: 'assets/audio/sfx/pack_hero2.mp3', start: 5.950, dur: 1.100 },
  { id: 'dance_hero2', buf: true, sprite: 'assets/audio/sfx/pack_hero2.mp3', start: 7.250, dur: 2.400 },
  { id: 'transform_doll2', buf: true, sprite: 'assets/audio/sfx/pack_doll2.mp3', start: 0.050, dur: 1.300 },
  { id: 'move_doll2', buf: true, sprite: 'assets/audio/sfx/pack_doll2.mp3', start: 1.550, dur: 0.450 },
  { id: 'capture_doll2', buf: true, sprite: 'assets/audio/sfx/pack_doll2.mp3', start: 2.200, dur: 0.800 },
  { id: 'capture_doll2_C', buf: true, sprite: 'assets/audio/sfx/pack_doll2.mp3', start: 3.200, dur: 1.200 },
  { id: 'capture_doll2_H', buf: true, sprite: 'assets/audio/sfx/pack_doll2.mp3', start: 4.600, dur: 0.550 },
  { id: 'capture_doll2_E', buf: true, sprite: 'assets/audio/sfx/pack_doll2.mp3', start: 5.350, dur: 0.900 },
  { id: 'dance_doll2', buf: true, sprite: 'assets/audio/sfx/pack_doll2.mp3', start: 6.450, dur: 2.100 },
  { id: 'transform_magical', buf: true, sprite: 'assets/audio/sfx/pack_magical.mp3', start: 0.050, dur: 1.500 },
  { id: 'move_magical', buf: true, sprite: 'assets/audio/sfx/pack_magical.mp3', start: 1.750, dur: 0.600 },
  { id: 'capture_magical', buf: true, sprite: 'assets/audio/sfx/pack_magical.mp3', start: 2.550, dur: 0.950 },
  { id: 'capture_magical_C', buf: true, sprite: 'assets/audio/sfx/pack_magical.mp3', start: 3.700, dur: 1.500 },
  { id: 'capture_magical_H', buf: true, sprite: 'assets/audio/sfx/pack_magical.mp3', start: 5.400, dur: 1.100 },
  { id: 'capture_magical_E', buf: true, sprite: 'assets/audio/sfx/pack_magical.mp3', start: 6.700, dur: 1.200 },
  { id: 'dance_magical', buf: true, sprite: 'assets/audio/sfx/pack_magical.mp3', start: 8.100, dur: 2.100 },
  { id: 'transform_cards', buf: true, sprite: 'assets/audio/sfx/pack_cards.mp3', start: 0.050, dur: 1.300 },
  { id: 'move_cards', buf: true, sprite: 'assets/audio/sfx/pack_cards.mp3', start: 1.550, dur: 0.350 },
  { id: 'capture_cards', buf: true, sprite: 'assets/audio/sfx/pack_cards.mp3', start: 2.100, dur: 0.950 },
  { id: 'capture_cards_C', buf: true, sprite: 'assets/audio/sfx/pack_cards.mp3', start: 3.250, dur: 1.500 },
  { id: 'capture_cards_H', buf: true, sprite: 'assets/audio/sfx/pack_cards.mp3', start: 4.950, dur: 1.200 },
  { id: 'capture_cards_E', buf: true, sprite: 'assets/audio/sfx/pack_cards.mp3', start: 6.350, dur: 1.100 },
  { id: 'dance_cards', buf: true, sprite: 'assets/audio/sfx/pack_cards.mp3', start: 7.650, dur: 1.900 },
  { id: 'transform_xmas', buf: true, sprite: 'assets/audio/sfx/pack_xmas.mp3', start: 0.050, dur: 1.300 },
  { id: 'move_xmas', buf: true, sprite: 'assets/audio/sfx/pack_xmas.mp3', start: 1.550, dur: 0.500 },
  { id: 'capture_xmas', buf: true, sprite: 'assets/audio/sfx/pack_xmas.mp3', start: 2.250, dur: 0.850 },
  { id: 'capture_xmas_C', buf: true, sprite: 'assets/audio/sfx/pack_xmas.mp3', start: 3.300, dur: 1.450 },
  { id: 'capture_xmas_H', buf: true, sprite: 'assets/audio/sfx/pack_xmas.mp3', start: 4.950, dur: 1.100 },
  { id: 'capture_xmas_E', buf: true, sprite: 'assets/audio/sfx/pack_xmas.mp3', start: 6.250, dur: 1.250 },
  { id: 'dance_xmas', buf: true, sprite: 'assets/audio/sfx/pack_xmas.mp3', start: 7.700, dur: 2.100 },
  { id: 'transform_dessert', buf: true, sprite: 'assets/audio/sfx/pack_dessert.mp3', start: 0.050, dur: 1.300 },
  { id: 'move_dessert', buf: true, sprite: 'assets/audio/sfx/pack_dessert.mp3', start: 1.550, dur: 0.324 },
  { id: 'capture_dessert', buf: true, sprite: 'assets/audio/sfx/pack_dessert.mp3', start: 2.074, dur: 0.800 },
  { id: 'capture_dessert_C', buf: true, sprite: 'assets/audio/sfx/pack_dessert.mp3', start: 3.074, dur: 0.900 },
  { id: 'capture_dessert_H', buf: true, sprite: 'assets/audio/sfx/pack_dessert.mp3', start: 4.174, dur: 1.200 },
  { id: 'capture_dessert_E', buf: true, sprite: 'assets/audio/sfx/pack_dessert.mp3', start: 5.574, dur: 1.085 },
  { id: 'dance_dessert', buf: true, sprite: 'assets/audio/sfx/pack_dessert.mp3', start: 6.859, dur: 2.300 },
  { id: 'transform_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_mukbang.mp3', start: 0.050, dur: 1.050 },
  { id: 'move_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_mukbang.mp3', start: 1.300, dur: 0.350 },
  { id: 'capture_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_mukbang.mp3', start: 1.850, dur: 0.580 },
  { id: 'capture_mukbang_C', buf: true, sprite: 'assets/audio/sfx/pack_mukbang.mp3', start: 2.630, dur: 0.950 },
  { id: 'capture_mukbang_H', buf: true, sprite: 'assets/audio/sfx/pack_mukbang.mp3', start: 3.780, dur: 1.600 },
  { id: 'capture_mukbang_E', buf: true, sprite: 'assets/audio/sfx/pack_mukbang.mp3', start: 5.580, dur: 1.343 },
  { id: 'dance_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_mukbang.mp3', start: 7.123, dur: 1.900 },
  { id: 'transform_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_steampunk.mp3', start: 0.050, dur: 1.400 },
  { id: 'move_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_steampunk.mp3', start: 1.650, dur: 0.550 },
  { id: 'capture_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_steampunk.mp3', start: 2.400, dur: 0.800 },
  { id: 'capture_steampunk_C', buf: true, sprite: 'assets/audio/sfx/pack_steampunk.mp3', start: 3.400, dur: 1.300 },
  { id: 'capture_steampunk_H', buf: true, sprite: 'assets/audio/sfx/pack_steampunk.mp3', start: 4.900, dur: 1.200 },
  { id: 'capture_steampunk_E', buf: true, sprite: 'assets/audio/sfx/pack_steampunk.mp3', start: 6.300, dur: 1.000 },
  { id: 'dance_steampunk', buf: true, sprite: 'assets/audio/sfx/pack_steampunk.mp3', start: 7.500, dur: 1.700 },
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

/* v4.54 곡마다 다른 음량 맞춤: 이름: [배율, 길이(초)] — 체감 음량을 재서 정함. 파일을 다른 곡으로 바꾸면(길이가 다르면) 자동으로 무시됨 */
MJ.BGM_GAIN = { bgm1: [0.52, 122.7], bgm2: [0.58, 220.2], bgm3: [0.55, 243.9], bgm4: [0.50, 263.6], bgm5: [0.34, 218.8], bgm6: [0.56, 387.0], bgm7: [1.66, 181.2], bgm8: [1.15, 307.5], bgm9: [1.64, 232.4], bgm10: [1.17, 209.7], bgm11: [1.46, 973.5], bgm12: [1.19, 515.2], theme: [1.1, 66.4] };
MJ.register('sfx', Object.assign({}, MJ.Registry.get('sfx', 'capture_soccer_R'), { id: 'capture_soccer2_R' }));
MJ.register('sfx', Object.assign({}, MJ.Registry.get('sfx', 'capture_soccer_C'), { id: 'capture_soccer2_C' }));
MJ.register('sfx', Object.assign({}, MJ.Registry.get('sfx', 'capture_soccer_E'), { id: 'capture_soccer2_E' }));
MJ.register('sfx', Object.assign({}, MJ.Registry.get('sfx', 'capture_soccer_H'), { id: 'capture_soccer2_H' }));

/* v4.57 국악 타악·가락, 발소리(재질 6종), 타격 겹침 소리 — 모두 계산으로 합성한 묶음 */
MJ.register('sfx', (G => [
  { id: 'gk_buk1', preload: true, sprite: G, start: 0.050, dur: 1.100 },
  { id: 'gk_buk2', preload: true, sprite: G, start: 1.200, dur: 1.100 },
  { id: 'gk_bukrim', preload: true, sprite: G, start: 2.350, dur: 0.160 },
  { id: 'gk_kung', preload: true, sprite: G, start: 2.560, dur: 0.600 },
  { id: 'gk_deok', preload: true, sprite: G, start: 3.210, dur: 0.250 },
  { id: 'gk_gideok', preload: true, sprite: G, start: 3.510, dur: 0.335 },
  { id: 'gk_deong', preload: true, sprite: G, start: 3.895, dur: 0.600 },
  { id: 'gk_jing', preload: true, sprite: G, start: 4.545, dur: 4.600 },
  { id: 'gk_kk1', preload: true, sprite: G, start: 9.195, dur: 0.900 },
  { id: 'gk_kk2', preload: true, sprite: G, start: 10.145, dur: 0.220 },
  { id: 'gk_roll', preload: true, sprite: G, start: 10.415, dur: 2.938 },
  { id: 'gk_drone', preload: true, sprite: G, start: 13.402, dur: 6.400 },
  { id: 'gk_nori_win', preload: true, sprite: G, start: 19.852, dur: 6.400 },
  { id: 'gk_nori_lose', preload: true, sprite: G, start: 26.302, dur: 6.400 },
  { id: 'gk_st_wood0', preload: true, sprite: G, start: 32.752, dur: 0.220 },
  { id: 'gk_st_wood1', preload: true, sprite: G, start: 33.022, dur: 0.220 },
  { id: 'gk_st_wood2', preload: true, sprite: G, start: 33.292, dur: 0.220 },
  { id: 'gk_st_wood3', preload: true, sprite: G, start: 33.562, dur: 0.220 },
  { id: 'gk_ld_wood0', preload: true, sprite: G, start: 33.832, dur: 0.550 },
  { id: 'gk_ld_wood1', preload: true, sprite: G, start: 34.432, dur: 0.550 },
  { id: 'gk_st_stone0', preload: true, sprite: G, start: 35.032, dur: 0.220 },
  { id: 'gk_st_stone1', preload: true, sprite: G, start: 35.302, dur: 0.220 },
  { id: 'gk_st_stone2', preload: true, sprite: G, start: 35.572, dur: 0.220 },
  { id: 'gk_st_stone3', preload: true, sprite: G, start: 35.842, dur: 0.220 },
  { id: 'gk_ld_stone0', preload: true, sprite: G, start: 36.112, dur: 0.550 },
  { id: 'gk_ld_stone1', preload: true, sprite: G, start: 36.712, dur: 0.550 },
  { id: 'gk_st_metal0', preload: true, sprite: G, start: 37.312, dur: 0.320 },
  { id: 'gk_st_metal1', preload: true, sprite: G, start: 37.682, dur: 0.320 },
  { id: 'gk_st_metal2', preload: true, sprite: G, start: 38.052, dur: 0.320 },
  { id: 'gk_st_metal3', preload: true, sprite: G, start: 38.422, dur: 0.320 },
  { id: 'gk_ld_metal0', preload: true, sprite: G, start: 38.792, dur: 0.550 },
  { id: 'gk_ld_metal1', preload: true, sprite: G, start: 39.392, dur: 0.550 },
  { id: 'gk_st_snow0', preload: true, sprite: G, start: 39.992, dur: 0.260 },
  { id: 'gk_st_snow1', preload: true, sprite: G, start: 40.302, dur: 0.260 },
  { id: 'gk_st_snow2', preload: true, sprite: G, start: 40.612, dur: 0.260 },
  { id: 'gk_st_snow3', preload: true, sprite: G, start: 40.922, dur: 0.260 },
  { id: 'gk_ld_snow0', preload: true, sprite: G, start: 41.232, dur: 0.550 },
  { id: 'gk_ld_snow1', preload: true, sprite: G, start: 41.832, dur: 0.550 },
  { id: 'gk_st_water0', preload: true, sprite: G, start: 42.432, dur: 0.340 },
  { id: 'gk_st_water1', preload: true, sprite: G, start: 42.822, dur: 0.340 },
  { id: 'gk_st_water2', preload: true, sprite: G, start: 43.212, dur: 0.340 },
  { id: 'gk_st_water3', preload: true, sprite: G, start: 43.602, dur: 0.340 },
  { id: 'gk_ld_water0', preload: true, sprite: G, start: 43.992, dur: 0.550 },
  { id: 'gk_ld_water1', preload: true, sprite: G, start: 44.592, dur: 0.550 },
  { id: 'gk_st_soft0', preload: true, sprite: G, start: 45.192, dur: 0.220 },
  { id: 'gk_st_soft1', preload: true, sprite: G, start: 45.462, dur: 0.220 },
  { id: 'gk_st_soft2', preload: true, sprite: G, start: 45.732, dur: 0.220 },
  { id: 'gk_st_soft3', preload: true, sprite: G, start: 46.002, dur: 0.220 },
  { id: 'gk_ld_soft0', preload: true, sprite: G, start: 46.272, dur: 0.550 },
  { id: 'gk_ld_soft1', preload: true, sprite: G, start: 46.872, dur: 0.550 },
  { id: 'gk_sub0', preload: true, sprite: G, start: 47.472, dur: 1.100 },
  { id: 'gk_sub1', preload: true, sprite: G, start: 48.622, dur: 1.100 },
  { id: 'gk_sub2', preload: true, sprite: G, start: 49.772, dur: 1.100 },
  { id: 'gk_crk0', preload: true, sprite: G, start: 50.922, dur: 0.350 },
  { id: 'gk_crk1', preload: true, sprite: G, start: 51.322, dur: 0.350 },
  { id: 'gk_crk2', preload: true, sprite: G, start: 51.722, dur: 0.350 },
  { id: 'gk_crk3', preload: true, sprite: G, start: 52.122, dur: 0.350 },
  { id: 'gk_deb0', preload: true, sprite: G, start: 52.522, dur: 1.100 },
  { id: 'gk_deb1', preload: true, sprite: G, start: 53.672, dur: 1.100 },
  { id: 'gk_deb2', preload: true, sprite: G, start: 54.822, dur: 1.100 },
])('assets/audio/sfx/pack_gukak.mp3'));
/* v4.57 장기판마다 울리는 공간: room 나무 방 · open 야외 · hall 궁궐·신전 · cave 동굴 · metal 기계실·도시 · deep 물속 · void 우주 */
MJ.ENV_SOUND.space = {
  wood: 'room', 'dragon-wood': 'room', sketchbook: 'room', arcade: 'room', billiard: 'room', 'ink-scroll': 'room', ocean: 'open', night: 'open', sakura: 'open', 'sakura-valley': 'open', 'spring-garden': 'open',
  'moon-sakura': 'open', 'fairy-forest': 'open', 'dokkaebi-market': 'open', 'season-spring': 'open', 'season-summer': 'open', 'season-autumn': 'open', 'season-winter': 'open', fossil: 'open', 'snow-glacier': 'open', 'sky-whale': 'open',
  'royal-court': 'hall', 'heaven-palace': 'hall', 'heaven-clouds': 'hall', 'stone-dragon': 'cave', 'fire-dragon': 'cave', 'lava-forge': 'cave', 'cyber-holo': 'metal', 'neon-dragon': 'metal', steampunk: 'metal', circuit: 'metal',
  'ocean-palace': 'deep', 'dragon-sea': 'deep', 'moon-base': 'void',
};
