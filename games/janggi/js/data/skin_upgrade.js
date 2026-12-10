/* =========================================================
 * v4.26 초기 스킨 업그레이드 — 예전 스킨에도 새 연출을 입힘
 *  fx: 타격 연출 (fire 불꽃 · magic 마법진 · beam 광선 · slash 베기 · petal 꽃잎 · thunder 번개
 *      ghost 도깨비불 · acid 산성 · coin 금화 · ki 기 폭발 · talisman 부적)
 *  glow: 발사체 빛 꼬리 색 (이미 있는 스킨은 그대로 둠)
 *  ranged: 원거리 그림이 없는 기물도 2칸 이상 떨어진 상대는 공격 동작 + 빛 탄환으로 공격
 *  shot: 탄환 모양 (arrow 화살 · bullet 총알 · heart 하트 · coin 동전 · rocket 로켓, 없으면 빛 구슬)
 * ========================================================= */
(function () {
  const U = {
    warlord:      { fx: 'fire',     glow: '#ff7a2a', ranged: 'C',   shot: { C: 'arrow' } },
    wizard:       { fx: 'magic',    glow: '#b77bff', ranged: 'CEA' },
    gundam:       { fx: 'beam',     glow: '#5ad8ff', ranged: 'CR',  shot: { R: 'bullet' } },
    idolstar:     { fx: 'petal',    glow: '#ff7ad9', ranged: 'C',   shot: { C: 'heart' } },
    wuxia:        { fx: 'slash',    glow: '#9fffd0', ranged: 'C' },
    bleach:       { fx: 'slash',    glow: '#8fd0ff', ranged: 'C' },
    yokai:        { fx: 'ghost',    glow: '#7affc8', ranged: 'C' },
    kiwarriors:   { fx: 'ki',       glow: '#ffd84a', ranged: 'CR' },
    aespa:        { fx: 'petal',    glow: '#c48bff', ranged: 'C',   shot: { C: 'heart' } },
    transformers: { fx: 'beam',     glow: '#ffb03a', ranged: 'CR',  shot: { C: 'rocket', R: 'bullet' } },
    samurai:      { fx: 'slash',    glow: '#ff4a4a', ranged: 'C',   shot: { C: 'arrow' } },
    terran:       { fx: 'fire',     glow: '#ffcf5a', ranged: 'CRP', shot: { C: 'rocket', R: 'bullet', P: 'bullet' } },
    luxury:       { fx: 'coin',     glow: '#ffd86a', ranged: 'C',   shot: { C: 'coin' } },
    protoss:      { fx: 'beam',     glow: '#6ad0ff', ranged: 'CR' },
    zerg:         { fx: 'acid',     glow: '#a6ff4a', ranged: 'C' },
    greek:        { fx: 'thunder',  glow: '#fff07a' },
    mukbang:      { fx: 'coin',     glow: '#ff9a5a', ranged: 'C',   shot: { C: 'coin' } },
    exorcist:     { fx: 'talisman', glow: '#ff5a5a' },
    demon:        { fx: 'fire',     glow: '#5ab8ff', ranged: 'C' },
    jujutsu:      { fx: 'ki' },
  };
  Object.keys(U).forEach(id => {
    const s = MJ.Registry.get('skin', id); if (!s) return;
    const u = U[id];
    s.upg = { fx: u.fx, ranged: u.ranged || '' };
    if (u.glow && !s.projGlow) s.projGlow = { all: u.glow };
    if (u.shot) s.projStyle = Object.assign({}, u.shot, s.projStyle || {});
  });
})();
