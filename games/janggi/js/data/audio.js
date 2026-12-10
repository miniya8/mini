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
  { id: 'select',  src: 'assets/audio/sfx/select.mp3',  synth: { wave: 'triangle', freq: 880, dur: 0.06, vol: 0.25 } },
  { id: 'move',    src: 'assets/audio/sfx/move.mp3',    synth: { wave: 'wood', freq: 220, dur: 0.12, vol: 0.6 } },
  { id: 'capture', src: 'assets/audio/sfx/capture.mp3', synth: { wave: 'slash', freq: 600, dur: 0.25, vol: 0.5 } },
  { id: 'check', preload: true,   src: 'assets/audio/sfx/check.mp3',   synth: { wave: 'gong', freq: 150, dur: 1.2, vol: 0.7 } },
  { id: 'invalid', src: 'assets/audio/sfx/invalid.mp3', synth: { wave: 'square', freq: 140, dur: 0.12, vol: 0.2 } },
  { id: 'win', preload: true,     src: 'assets/audio/sfx/win.mp3',     synth: { wave: 'fanfare', freq: 523, dur: 1.4, vol: 0.5 } },
  { id: 'lose', preload: true,    src: 'assets/audio/sfx/lose.mp3',    synth: { wave: 'sad', freq: 330, dur: 1.4, vol: 0.45 } },
  { id: 'button',  src: 'assets/audio/sfx/button.mp3',  synth: { wave: 'sine', freq: 660, dur: 0.05, vol: 0.2 } },
  { id: 'skill',   src: 'assets/audio/sfx/skill.mp3',   synth: { wave: 'fanfare', freq: 784, dur: 0.9, vol: 0.4 } },
  { id: 'pass',    src: 'assets/audio/sfx/pass.mp3',    synth: { wave: 'sine', freq: 392, dur: 0.18, vol: 0.3 } },
  /* ---------- 스킨별 효과음 (파일이 있으면 파일, 없으면 아래 합성음) ----------
   * 이름 규칙: {종류}_{스킨id} 또는 {종류}_{스킨id}_{기물}
   *   종류: transform(변신) move(이동) capture(공격 명중) dance(대기 댄스)
   *   원본: tools/make_skin_sfx.py (Mixkit 무료 효과음) · buf:true = 미리 디코딩해서 바로 재생
   *   예) assets/audio/sfx/capture_fighters_C.mp3 → 격투가 포(켄)의 공격음 */
  { id: 'transform', src: 'assets/audio/sfx/transform.mp3', synth: { wave: 'chime', freq: 880, dur: 0.4, vol: 0.25 } },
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
  { id: 'transform_idolstar', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_idolstar', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_idolstar', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_idolstar', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'capture_idolstar_C', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 6.2, dur: 1.228 },
  { id: 'capture_idolstar_E', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 7.65, dur: 1.045 },
  { id: 'capture_idolstar_H', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 8.9, dur: 1.045 },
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
  { id: 'transform_yokai', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_yokai', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 1.65, dur: 0.731 },
  { id: 'capture_yokai', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 2.6, dur: 0.94 },
  { id: 'dance_yokai', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 3.75, dur: 1.228 },
  { id: 'capture_yokai_C', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 5.2, dur: 1.228 },
  { id: 'capture_yokai_E', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 6.65, dur: 1.149 },
  { id: 'capture_yokai_H', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 8.0, dur: 1.045 },
  { id: 'transform_zerg', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_zerg', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 1.65, dur: 0.731 },
  { id: 'capture_zerg', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 2.6, dur: 0.94 },
  { id: 'dance_zerg', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 3.75, dur: 1.228 },
  { id: 'transform_exorcist', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_exorcist', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 1.65, dur: 0.731 },
  { id: 'capture_exorcist', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 2.6, dur: 0.94 },
  { id: 'dance_exorcist', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 3.75, dur: 1.228 },
  { id: 'capture_zerg_C', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 5.2, dur: 1.228 },
  { id: 'capture_zerg_E', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 6.65, dur: 1.149 },
  { id: 'capture_zerg_H', buf: true, sprite: 'assets/audio/sfx/pack_yokai.mp3', start: 8.0, dur: 1.045 },
  { id: 'transform_kiwarriors', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_kiwarriors', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_kiwarriors', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_kiwarriors', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 3.45, dur: 0.94 },
  { id: 'capture_kiwarriors_C', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 4.6, dur: 1.071 },
  { id: 'capture_kiwarriors_E', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 5.873, dur: 1.149 },
  { id: 'capture_kiwarriors_H', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 7.223, dur: 1.045 },
  // 에스파 (아이돌 스타 효과음 재사용)
  { id: 'transform_aespa', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_aespa', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_aespa', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_aespa', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'capture_aespa_C', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 6.2, dur: 1.228 },
  { id: 'capture_aespa_E', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 7.65, dur: 1.045 },
  { id: 'capture_aespa_H', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 8.9, dur: 1.045 },
  // 트랜스포머 (건담 효과음 재사용)
  { id: 'transform_transformers', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 0.0, dur: 1.228 },
  { id: 'move_transformers', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 1.45, dur: 0.731 },
  { id: 'capture_transformers', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 2.4, dur: 0.94 },
  { id: 'capture_transformers_C', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 3.55, dur: 1.228 },
  { id: 'capture_transformers_E', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 5.0, dur: 1.149 },
  { id: 'capture_transformers_H', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 6.35, dur: 1.045 },
  { id: 'dance_transformers', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 7.6, dur: 0.836 },
  { id: 'transform_chojin', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 0.0, dur: 1.437 },   // v4.21 초인: 기 워리어즈 팩 재사용
  { id: 'move_chojin', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_chojin', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_chojin', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 3.45, dur: 0.94 },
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
  { id: 'dance_doll2', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'capture_chojin_C', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 4.6, dur: 1.071 },
  { id: 'capture_chojin_E', buf: true, sprite: 'assets/audio/sfx/pack_kiwarriors.mp3', start: 5.873, dur: 1.149 },
  // 사무라이 (무협 효과음 재사용)
  { id: 'transform_samurai', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_samurai', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_samurai', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_samurai', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  { id: 'transform_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 0.0, dur: 1.437 },
  { id: 'move_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 1.65, dur: 0.549 },
  { id: 'capture_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 2.4, dur: 0.836 },
  { id: 'dance_greek', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 3.45, dur: 0.94 },
  { id: 'capture_samurai_C', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 4.6, dur: 0.94 },
  { id: 'capture_samurai_E', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 5.75, dur: 1.228 },
  { id: 'capture_samurai_H', buf: true, sprite: 'assets/audio/sfx/pack_wuxia.mp3', start: 7.2, dur: 1.149 },
  // 해군 (모던 효과음 재사용)
  // 스타 테란 (건담 효과음 재사용)
  { id: 'transform_terran', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 0.0, dur: 1.228 },
  { id: 'move_terran', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 1.45, dur: 0.731 },
  { id: 'capture_terran', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 2.4, dur: 0.94 },
  { id: 'capture_terran_C', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 3.55, dur: 1.228 },
  { id: 'capture_terran_E', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 5.0, dur: 1.149 },
  { id: 'capture_terran_H', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 6.35, dur: 1.045 },
  { id: 'dance_terran', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 7.6, dur: 0.836 },
  // 럭셔리 (아이돌 스타 효과음 재사용)
  { id: 'transform_luxury', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_luxury', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_luxury', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_luxury', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'transform_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_mukbang', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'capture_luxury_C', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 6.2, dur: 1.228 },
  { id: 'capture_luxury_E', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 7.65, dur: 1.045 },
  { id: 'capture_luxury_H', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 8.9, dur: 1.045 },
  { id: 'transform_protoss', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_protoss', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_protoss', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 2.5, dur: 1.045 },
  { id: 'dance_protoss', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 3.75, dur: 2.247 },
  { id: 'capture_protoss_C', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 6.2, dur: 1.228 },
  { id: 'capture_protoss_E', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 7.65, dur: 1.045 },
  { id: 'capture_protoss_H', buf: true, sprite: 'assets/audio/sfx/pack_idolstar.mp3', start: 8.9, dur: 1.045 },
  // 건담
  { id: 'transform_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 0.0, dur: 1.228 },
  { id: 'move_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 1.45, dur: 0.731 },
  { id: 'capture_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 2.4, dur: 0.94 },
  { id: 'capture_gundam_C', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 3.55, dur: 1.228 },
  { id: 'capture_gundam_E', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 5.0, dur: 1.149 },
  { id: 'capture_gundam_H', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 6.35, dur: 1.045 },
  { id: 'dance_gundam', buf: true, sprite: 'assets/audio/sfx/pack_gundam.mp3', start: 7.6, dur: 0.836 },
  // 마법사
  { id: 'transform_wizard', buf: true, sprite: 'assets/audio/sfx/pack_wizard.mp3', start: 0.0, dur: 1.332 },
  { id: 'move_wizard', buf: true, sprite: 'assets/audio/sfx/pack_wizard.mp3', start: 1.55, dur: 0.731 },
  { id: 'capture_wizard', buf: true, sprite: 'assets/audio/sfx/pack_wizard.mp3', start: 2.5, dur: 0.94 },
  { id: 'capture_wizard_C', buf: true, sprite: 'assets/audio/sfx/pack_wizard.mp3', start: 3.65, dur: 1.332 },
  { id: 'capture_wizard_H', buf: true, sprite: 'assets/audio/sfx/pack_wizard.mp3', start: 5.2, dur: 1.149 },
  { id: 'capture_wizard_E', buf: true, sprite: 'assets/audio/sfx/pack_wizard.mp3', start: 6.55, dur: 1.149 },
  { id: 'dance_wizard', buf: true, sprite: 'assets/audio/sfx/pack_wizard.mp3', start: 7.9, dur: 1.228 },
  { id: 'dance', buf: true, src: 'assets/audio/sfx/dance.mp3' },
  /* ---------- 큰 연출 (tools/make_sfx.py 로 만든 시네마틱 효과음) ---------- */
  { id: 'mate',     preload: true, src: 'assets/audio/sfx/mate.mp3',     synth: { wave: 'gong', freq: 90, dur: 2.0, vol: 0.8 } },
  { id: 'firework', preload: true, src: 'assets/audio/sfx/firework.mp3', synth: { wave: 'boom', dur: 0.5, vol: 0.4 } },
  { id: 'slam',     preload: true, src: 'assets/audio/sfx/slam.mp3',     synth: { wave: 'boom', dur: 0.6, vol: 0.6 } },
  { id: 'chat', src: 'assets/audio/sfx/chat.mp3', synth: { wave: 'triangle', freq: 1320, dur: 0.08, vol: 0.25 } },

  /* 진영/왕 전용 예시 (파일 넣고 주석 해제)
  { id: 'move_han',     src: 'assets/audio/sfx/fire_move.wav' },
  { id: 'move_cho',     src: 'assets/audio/sfx/ice_move.wav' },
  { id: 'check_hangu',  src: 'assets/audio/voice/hangu_check.mp3' },
  */
]);
