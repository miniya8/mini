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
  { id: 'transform_idol', buf: true, src: 'assets/audio/sfx/transform_idol.mp3' },
  { id: 'move_idol', buf: true, src: 'assets/audio/sfx/move_idol.mp3' },
  { id: 'capture_idol', buf: true, src: 'assets/audio/sfx/capture_idol.mp3' },
  { id: 'dance_idol', buf: true, src: 'assets/audio/sfx/dance_idol.mp3' },
  { id: 'transform_kof', buf: true, src: 'assets/audio/sfx/transform_kof.mp3' },
  { id: 'move_kof', buf: true, src: 'assets/audio/sfx/move_kof.mp3' },
  { id: 'capture_kof', buf: true, src: 'assets/audio/sfx/capture_kof.mp3' },
  { id: 'capture_kof_C', buf: true, src: 'assets/audio/sfx/capture_kof_C.mp3' },
  { id: 'capture_kof_H', buf: true, src: 'assets/audio/sfx/capture_kof_H.mp3' },
  { id: 'capture_kof_E', buf: true, src: 'assets/audio/sfx/capture_kof_E.mp3' },
  { id: 'transform_fighters', buf: true, src: 'assets/audio/sfx/transform_fighters.mp3', synth: { wave: 'chime', freq: 660, dur: 0.4, vol: 0.25 } },
  { id: 'move_fighters', buf: true, src: 'assets/audio/sfx/move_fighters.mp3', synth: { wave: 'whoosh', dur: 0.22, vol: 0.4 } },
  { id: 'capture_fighters', buf: true, src: 'assets/audio/sfx/capture_fighters.mp3', synth: { wave: 'punch', freq: 170, vol: 0.7 } },
  { id: 'capture_fighters_C', buf: true, src: 'assets/audio/sfx/capture_fighters_C.mp3', synth: { wave: 'zap', freq: 900, dur: 0.45, vol: 0.5 } },
  { id: 'transform_saiyans', buf: true, src: 'assets/audio/sfx/transform_saiyans.mp3', synth: { wave: 'zap', freq: 300, dur: 0.5, vol: 0.35 } },
  { id: 'move_saiyans', buf: true, src: 'assets/audio/sfx/move_saiyans.mp3', synth: { wave: 'whoosh', dur: 0.3, vol: 0.45 } },
  { id: 'capture_saiyans', buf: true, src: 'assets/audio/sfx/capture_saiyans.mp3', synth: { wave: 'zap', freq: 1400, dur: 0.45, vol: 0.55 } },
  { id: 'transform_pirates', buf: true, src: 'assets/audio/sfx/transform_pirates.mp3' },
  { id: 'move_pirates', buf: true, src: 'assets/audio/sfx/move_pirates.mp3', synth: { wave: 'creak', dur: 0.3, vol: 0.4 } },
  { id: 'capture_pirates', buf: true, src: 'assets/audio/sfx/capture_pirates.mp3', synth: { wave: 'punch', freq: 140, vol: 0.7 } },
  { id: 'capture_pirates_C', buf: true, src: 'assets/audio/sfx/capture_pirates_C.mp3', synth: { wave: 'boom', dur: 0.5, vol: 0.6 } },
  { id: 'capture_pirates_R', buf: true, src: 'assets/audio/sfx/capture_pirates_R.mp3', synth: { wave: 'metal', dur: 0.35, vol: 0.45 } },
  { id: 'transform_medieval', buf: true, src: 'assets/audio/sfx/transform_medieval.mp3' },
  { id: 'move_medieval', buf: true, src: 'assets/audio/sfx/move_medieval.mp3' },
  { id: 'capture_medieval', buf: true, src: 'assets/audio/sfx/capture_medieval.mp3' },
  { id: 'capture_medieval_C', buf: true, src: 'assets/audio/sfx/capture_medieval_C.mp3' },
  { id: 'capture_medieval_H', buf: true, src: 'assets/audio/sfx/capture_medieval_H.mp3' },
  { id: 'transform_stock', buf: true, src: 'assets/audio/sfx/transform_stock.mp3' },
  { id: 'move_stock', buf: true, src: 'assets/audio/sfx/move_stock.mp3' },
  { id: 'capture_stock', buf: true, src: 'assets/audio/sfx/capture_stock.mp3' },
  { id: 'capture_stock_C', buf: true, src: 'assets/audio/sfx/capture_stock_C.mp3' },
  { id: 'transform_fantasy', buf: true, src: 'assets/audio/sfx/transform_fantasy.mp3' },
  { id: 'move_fantasy', buf: true, src: 'assets/audio/sfx/move_fantasy.mp3' },
  { id: 'capture_fantasy', buf: true, src: 'assets/audio/sfx/capture_fantasy.mp3' },
  { id: 'capture_fantasy_C', buf: true, src: 'assets/audio/sfx/capture_fantasy_C.mp3' },
  { id: 'move_mecha', buf: true, src: 'assets/audio/sfx/move_mecha.mp3', synth: { wave: 'servo', freq: 160, dur: 0.3, vol: 0.5 } },
  { id: 'capture_mecha', buf: true, src: 'assets/audio/sfx/capture_mecha.mp3', synth: { wave: 'laser', dur: 0.3, vol: 0.5 } },
  { id: 'move_warlord', buf: true, src: 'assets/audio/sfx/move_warlord.mp3', synth: { wave: 'whoosh', dur: 0.25, vol: 0.35 } },
  { id: 'capture_warlord', buf: true, src: 'assets/audio/sfx/capture_warlord.mp3', synth: { wave: 'metal', dur: 0.35, vol: 0.45 } },
  { id: 'transform_modern', buf: true, src: 'assets/audio/sfx/transform_modern.mp3' },
  { id: 'move_modern', buf: true, src: 'assets/audio/sfx/move_modern.mp3' },
  { id: 'capture_modern', buf: true, src: 'assets/audio/sfx/capture_modern.mp3' },
  { id: 'capture_modern_C', buf: true, src: 'assets/audio/sfx/capture_modern_C.mp3' },
  { id: 'capture_modern_E', buf: true, src: 'assets/audio/sfx/capture_modern_E.mp3' },
  { id: 'capture_modern_H', buf: true, src: 'assets/audio/sfx/capture_modern_H.mp3' },
  { id: 'move_modern_H', buf: true, src: 'assets/audio/sfx/move_modern_H.mp3' },
  { id: 'transform_joseon', buf: true, src: 'assets/audio/sfx/transform_joseon.mp3' },
  { id: 'move_joseon', buf: true, src: 'assets/audio/sfx/move_joseon.mp3' },
  { id: 'capture_joseon', buf: true, src: 'assets/audio/sfx/capture_joseon.mp3' },
  { id: 'capture_joseon_C', buf: true, src: 'assets/audio/sfx/capture_joseon_C.mp3' },
  { id: 'capture_joseon_H', buf: true, src: 'assets/audio/sfx/capture_joseon_H.mp3' },
  { id: 'capture_joseon_E', buf: true, src: 'assets/audio/sfx/capture_joseon_E.mp3' },
  { id: 'move_joseon_H', buf: true, src: 'assets/audio/sfx/move_joseon_H.mp3' },
  { id: 'transform_warlord', buf: true, src: 'assets/audio/sfx/transform_warlord.mp3' },
  { id: 'transform_mecha', buf: true, src: 'assets/audio/sfx/transform_mecha.mp3' },
  { id: 'transform_soccer', buf: true, src: 'assets/audio/sfx/transform_soccer.mp3' },
  { id: 'move_soccer', buf: true, src: 'assets/audio/sfx/move_soccer.mp3' },
  { id: 'capture_soccer', buf: true, src: 'assets/audio/sfx/capture_soccer.mp3' },
  { id: 'capture_soccer_R', buf: true, src: 'assets/audio/sfx/capture_soccer_R.mp3' },
  { id: 'capture_soccer_C', buf: true, src: 'assets/audio/sfx/capture_soccer_C.mp3' },
  { id: 'capture_soccer_E', buf: true, src: 'assets/audio/sfx/capture_soccer_E.mp3' },
  { id: 'capture_soccer_H', buf: true, src: 'assets/audio/sfx/capture_soccer_H.mp3' },
  { id: 'dance_soccer', buf: true, src: 'assets/audio/sfx/dance_soccer.mp3' },
  // 아이돌 스타 · 무협 전설
  { id: 'transform_idolstar', buf: true, src: 'assets/audio/sfx/transform_idolstar.mp3' },
  { id: 'move_idolstar', buf: true, src: 'assets/audio/sfx/move_idolstar.mp3' },
  { id: 'capture_idolstar', buf: true, src: 'assets/audio/sfx/capture_idolstar.mp3' },
  { id: 'dance_idolstar', buf: true, src: 'assets/audio/sfx/dance_idolstar.mp3' },
  { id: 'capture_idolstar_C', buf: true, src: 'assets/audio/sfx/capture_idolstar_C.mp3' },
  { id: 'capture_idolstar_E', buf: true, src: 'assets/audio/sfx/capture_idolstar_E.mp3' },
  { id: 'capture_idolstar_H', buf: true, src: 'assets/audio/sfx/capture_idolstar_H.mp3' },
  { id: 'transform_wuxia', buf: true, src: 'assets/audio/sfx/transform_wuxia.mp3' },
  { id: 'move_wuxia', buf: true, src: 'assets/audio/sfx/move_wuxia.mp3' },
  { id: 'capture_wuxia', buf: true, src: 'assets/audio/sfx/capture_wuxia.mp3' },
  { id: 'dance_wuxia', buf: true, src: 'assets/audio/sfx/dance_wuxia.mp3' },
  { id: 'capture_wuxia_C', buf: true, src: 'assets/audio/sfx/capture_wuxia_C.mp3' },
  { id: 'capture_wuxia_E', buf: true, src: 'assets/audio/sfx/capture_wuxia_E.mp3' },
  { id: 'capture_wuxia_H', buf: true, src: 'assets/audio/sfx/capture_wuxia_H.mp3' },
  { id: 'transform_bleach', buf: true, src: 'assets/audio/sfx/transform_bleach.mp3' },
  { id: 'move_bleach', buf: true, src: 'assets/audio/sfx/move_bleach.mp3' },
  { id: 'capture_bleach', buf: true, src: 'assets/audio/sfx/capture_bleach.mp3' },
  { id: 'dance_bleach', buf: true, src: 'assets/audio/sfx/dance_bleach.mp3' },
  { id: 'capture_bleach_C', buf: true, src: 'assets/audio/sfx/capture_bleach_C.mp3' },
  { id: 'capture_bleach_E', buf: true, src: 'assets/audio/sfx/capture_bleach_E.mp3' },
  { id: 'capture_bleach_H', buf: true, src: 'assets/audio/sfx/capture_bleach_H.mp3' },
  { id: 'transform_yokai', buf: true, src: 'assets/audio/sfx/transform_yokai.mp3' },
  { id: 'move_yokai', buf: true, src: 'assets/audio/sfx/move_yokai.mp3' },
  { id: 'capture_yokai', buf: true, src: 'assets/audio/sfx/capture_yokai.mp3' },
  { id: 'dance_yokai', buf: true, src: 'assets/audio/sfx/dance_yokai.mp3' },
  { id: 'capture_yokai_C', buf: true, src: 'assets/audio/sfx/capture_yokai_C.mp3' },
  { id: 'capture_yokai_E', buf: true, src: 'assets/audio/sfx/capture_yokai_E.mp3' },
  { id: 'capture_yokai_H', buf: true, src: 'assets/audio/sfx/capture_yokai_H.mp3' },
  { id: 'transform_kiwarriors', buf: true, src: 'assets/audio/sfx/transform_kiwarriors.mp3' },
  { id: 'move_kiwarriors', buf: true, src: 'assets/audio/sfx/move_kiwarriors.mp3' },
  { id: 'capture_kiwarriors', buf: true, src: 'assets/audio/sfx/capture_kiwarriors.mp3' },
  { id: 'dance_kiwarriors', buf: true, src: 'assets/audio/sfx/dance_kiwarriors.mp3' },
  { id: 'capture_kiwarriors_C', buf: true, src: 'assets/audio/sfx/capture_kiwarriors_C.mp3' },
  { id: 'capture_kiwarriors_E', buf: true, src: 'assets/audio/sfx/capture_kiwarriors_E.mp3' },
  { id: 'capture_kiwarriors_H', buf: true, src: 'assets/audio/sfx/capture_kiwarriors_H.mp3' },
  // 건담
  { id: 'transform_gundam', buf: true, src: 'assets/audio/sfx/transform_gundam.mp3' },
  { id: 'move_gundam', buf: true, src: 'assets/audio/sfx/move_gundam.mp3' },
  { id: 'capture_gundam', buf: true, src: 'assets/audio/sfx/capture_gundam.mp3' },
  { id: 'capture_gundam_C', buf: true, src: 'assets/audio/sfx/capture_gundam_C.mp3' },
  { id: 'capture_gundam_E', buf: true, src: 'assets/audio/sfx/capture_gundam_E.mp3' },
  { id: 'capture_gundam_H', buf: true, src: 'assets/audio/sfx/capture_gundam_H.mp3' },
  { id: 'dance_gundam', buf: true, src: 'assets/audio/sfx/dance_gundam.mp3' },
  // 마법사
  { id: 'transform_wizard', buf: true, src: 'assets/audio/sfx/transform_wizard.mp3' },
  { id: 'move_wizard', buf: true, src: 'assets/audio/sfx/move_wizard.mp3' },
  { id: 'capture_wizard', buf: true, src: 'assets/audio/sfx/capture_wizard.mp3' },
  { id: 'capture_wizard_C', buf: true, src: 'assets/audio/sfx/capture_wizard_C.mp3' },
  { id: 'capture_wizard_H', buf: true, src: 'assets/audio/sfx/capture_wizard_H.mp3' },
  { id: 'capture_wizard_E', buf: true, src: 'assets/audio/sfx/capture_wizard_E.mp3' },
  { id: 'dance_wizard', buf: true, src: 'assets/audio/sfx/dance_wizard.mp3' },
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
