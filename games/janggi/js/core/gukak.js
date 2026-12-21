/* =========================================================
 * v4.57 국악 전투 음악 + 발소리 (MJ.Gukak · MJ.Step)
 *  - 장군: 아쟁 저음 위에 굿거리 → 자진모리 / 외통 직전: 휘모리 + 꽹과리 + 징
 *  - 소리는 pack_gukak.mp3 한 묶음. 아직 안 불러왔으면 false 를 돌려 예전 합성음이 대신 나옴 (mood.js)
 * ========================================================= */
MJ.Gukak = (function () {
  const A = () => MJ.Audio, ready = () => A().ready('gk_buk1') && A().ready('gk_drone');
  /* 장단: [박 수, 한 박(초), { 박: [소리, 크기] ... }] */
  const JD = {
    gut: { n: 12, d: 0.17, p: { 0: [['deong', 0.9], ['buk1', 0.8]], 2: [['gideok', 0.4]], 6: [['kung', 0.8], ['buk2', 0.45]], 8: [['deok', 0.3]], 9: [['deok', 0.42]], 10: [['deok', 0.28]], 11: [['deok', 0.34]] } },
    jajin: { n: 12, d: 0.135, p: { 0: [['deong', 1], ['buk1', 0.95]], 3: [['kung', 0.6]], 5: [['deok', 0.3]], 6: [['deong', 0.8], ['buk2', 0.6]], 8: [['deok', 0.5]], 9: [['kung', 0.75], ['bukrim', 0.3]], 10: [['deok', 0.45]], 11: [['gideok', 0.25]] } },
    hwi: { n: 8, d: 0.155, p: { 0: [['deong', 1], ['buk1', 1], ['kk1', 0.32]], 1: [['kk2', 0.16]], 2: [['deok', 0.55], ['kk2', 0.24]], 3: [['deok', 0.42], ['kk2', 0.2]], 4: [['kung', 0.95], ['buk2', 0.8], ['kk1', 0.26]], 5: [['deok', 0.55], ['kk2', 0.2]], 6: [['kung', 0.7], ['kk2', 0.26]], 7: [['deok', 0.6], ['bukrim', 0.35]] } },
  };
  let step = 0, cyc = 0, at = 0, name = '';
  const hum = () => (Math.random() - 0.5) * 0.012, dyn = v => v * (0.86 + Math.random() * 0.24);
  function begin(t, climax) { step = 0; cyc = 0; at = t + 0.12; name = climax ? 'hwi' : 'gut'; }
  /* mood.js 가 0.1초마다 부름: 0.3초 앞까지 미리 예약 */
  function tick(c, out, climax, vol) {
    if (climax && name !== 'hwi') { name = 'hwi'; step = 0; cyc = 0; A().raw('gk_roll', { out, when: at, vol: vol * 0.7 }); at += 1.35; }
    else if (!climax && name === 'hwi') { name = 'jajin'; step = 0; }
    if (at < c.currentTime) at = c.currentTime + 0.05;   // 화면이 멈췄다 돌아왔을 때 몰아서 치지 않게
    while (at < c.currentTime + 0.3) {
      const J = JD[name], hits = J.p[step];
      if (hits) hits.forEach(([k, v]) => A().raw('gk_' + k, { out, when: Math.max(c.currentTime, at + hum()), vol: dyn(v) * vol, rate: 0.985 + Math.random() * 0.03 }));
      if (step === 0 && (name === 'hwi' ? cyc % 4 === 0 : cyc % 6 === 0)) A().raw('gk_jing', { out, when: at, vol: vol * (name === 'hwi' ? 0.42 : 0.3) });
      at += J.d; if (++step >= J.n) { step = 0; cyc++; if (name === 'gut' && cyc >= 2) name = 'jajin'; }
    }
  }
  /* 아쟁 저음을 이음매 없이 반복. 멈출 때 쓸 src 를 돌려줌 */
  function drone(out, vol) { return A().raw('gk_drone', { out, vol, loop: [0.1, 6.1] }); }
  return { ready, begin, tick, drone };
})();

MJ.Step = (function () {
  const MAT = { wood: 'wood', paper: 'soft', petal: 'soft', leaf: 'soft', cloud: 'soft', snow: 'snow', water: 'water', lava: 'stone', stone: 'stone', neon: 'metal', metal: 'metal' };
  const W = { K: [0.94, 1], R: [0.82, 1.15], C: [0.9, 1.05], H: [1.12, 0.95], E: [0.76, 1.25], A: [1, 0.85], P: [1.16, 0.7] };   // 기물 무게: [음높이, 크기]
  const on = () => { const s = MJ.Store.get().settings; return s.sfxOn && s.stepSound !== false; };
  let last = -1, t0 = 0;
  const pick = n => { let k = Math.floor(Math.random() * n); if (k === last) k = (k + 1) % n; last = k; return k; };
  const mat = rd => MAT[MJ.GFX3 ? MJ.GFX3.matOf(rd) : 'wood'] || 'wood';
  function walk(rd, piece, pan) {
    if (!on()) return; const now = performance.now(); if (now - t0 < 70) return; t0 = now;
    const w = W[piece.t] || W.A, k = 'gk_st_' + mat(rd), v = 0.28 * w[1] * (0.85 + Math.random() * 0.3), r = w[0] * (0.96 + Math.random() * 0.08);
    MJ.Audio.play(k + pick(4), { vol: v, rate: r, pan, wet: 0.35 });
    if (piece.t === 'H') MJ.Audio.play(k + pick(4), { vol: v * 0.7, rate: r * 1.08, pan, wet: 0.35, delay: 0.075 });   // 말발굽은 따각
  }
  function land(rd, piece, pan, big) { if (!on()) return; const w = W[piece.t] || W.A; MJ.Audio.play('gk_ld_' + mat(rd) + Math.floor(Math.random() * 2), { vol: (big ? 0.8 : 0.42) * w[1], rate: w[0] * (0.96 + Math.random() * 0.08), pan, wet: 0.5 }); }
  return { walk, land };
})();
