/* =========================================================
 * v4.26 분위기 연출 — 시간대 · 위기 · 상황별 음악 · 타격음 3단계 · 판 하이라이트
 *  1) 시간대: 수가 진행될수록 낮 → 노을 → 밤 (renderer 가 MJ.Mood.tod(state) 로 판 배경에만 칠함)
 *  2) 위기: 장군·외통 직전·기물이 적을 때 화면 가장자리가 심장 박동처럼 붉게 뜀 (판 가운데는 가리지 않음)
 *  3) 음악: 평소 → 긴장(장군) → 절정(외통 직전) → 승리 팡파르 / 패배 — 합성음 층을 배경음 위에 얹음
 *  4) 타격음: 졸 잡기 가볍게 · 마·상·포·사 묵직하게 · 차 잡기 폭발 + 낮은 울림
 *  5) 기록: 잡은 기물·장군·연속 잡기 → 결과 창 '이 판의 하이라이트'와 MVP 기물
 * 설정: settings.dayCycle · settings.crisisFx · settings.moodMusic 를 false 로 하면 끔
 * ========================================================= */
MJ.Mood = (function () {
  const S = () => MJ.Store.get().settings;
  const VAL = { R: 13, C: 7, H: 5, E: 3, A: 3, P: 2, K: 0 };

  /* ---------------- 1) 시간대 ---------------- */
  const DAY = [255, 255, 255], DUSK = [255, 168, 110], NIGHT = [88, 104, 190];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  let todKey = '', todVal = null;
  function tod(st) {
    if (st.dayT == null || S().dayCycle === false) return null;
    const t = Math.max(Math.round(st.dayT * 40) / 40, MJ.Festa ? MJ.Festa.baseT() : 0);   // v4.42 실제 시간이 노을·밤이면 그 빛깔부터 시작
    if (t < 0.3) return null;
    const key = String(t); if (key === todKey) return todVal;
    let c, a, night = 0, glow = 0;
    if (t < 0.55) { const k = (t - 0.3) / 0.25; c = mix(DAY, DUSK, k); a = 0.3 * k; glow = 0.55 * k; }
    else if (t < 0.75) { const k = (t - 0.55) / 0.2; c = mix(DUSK, NIGHT, k); a = 0.3 + 0.08 * k; night = k; glow = 0.55 * (1 - k) + 0.4 * k; }
    else { c = NIGHT; a = 0.38; night = 1; glow = 0.4; }
    todKey = key; todVal = { col: `rgb(${c[0]},${c[1]},${c[2]})`, a, night, glow };
    return todVal;
  }
  const phaseName = t => t < 0.3 ? '낮' : t < 0.55 ? '노을' : '밤';

  /* ---------------- 2) 위기 연출 ---------------- */
  let edge = null, crisisLv = 0;
  function crisis(lv) {
    if (S().crisisFx === false) lv = 0;
    if (lv === crisisLv) return;
    const up = lv > crisisLv; crisisLv = lv;
    if (!edge) { edge = document.createElement('div'); edge.className = 'crisis-edge'; document.body.appendChild(edge); }
    edge.className = 'crisis-edge' + (lv ? ' lv' + lv : '');
    if (up && lv) heartbeat(lv === 2 ? 4 : 2, lv === 2 ? 0.45 : 0.6);
  }

  /* ---------------- 3) 합성 음악 층 ---------------- */
  function au() { return MJ.Audio.ctxOut && MJ.Audio.ctxOut(); }
  const musicOn = () => S().moodMusic !== false && (S().bgmOn || S().sfxOn);
  const mVol = () => (S().bgmOn ? S().bgmVol : S().sfxVol * 0.6);
  let layer = null, mode = 'normal', sched = 0, nextBeat = 0, step = 0;
  function kick(c, out, t, v) {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.22);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.32);
  }
  function heartbeat(n, gap) {
    const A = au(); if (!A || !S().sfxOn) return;
    const t0 = A.c.currentTime + 0.05, v = 0.9 * S().sfxVol;
    for (let i = 0; i < n; i++) { kick(A.c, A.out, t0 + i * gap * 2, v); kick(A.c, A.out, t0 + i * gap * 2 + gap * 0.42, v * 0.6); }
  }
  function startLayer() {
    const A = au(); if (!A || layer) return;
    const c = A.c, out = c.createGain(); out.gain.value = 0.0001; out.connect(A.out);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.connect(out);
    if (MJ.Gukak && MJ.Gukak.ready()) {   // v4.57 국악 장단 + 아쟁 저음
      const g1 = c.createGain(), dg = c.createGain(); g1.gain.value = 0; dg.gain.value = 0.34; dg.connect(out); const d = MJ.Gukak.drone(dg, 1);
      layer = { c, out, oscs: d ? [d] : [], hi: g1, lg: c.createGain(), gk: true, dg }; MJ.Gukak.begin(c.currentTime, mode === 'climax'); clearInterval(sched); sched = setInterval(tick, 100); return;
    }
    const oscs = [55, 55.6, 82.4].map((f, i) => { const o = c.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); return o; });
    // 절정용 떨리는 현악 느낌 (평소엔 0)
    const hi = c.createGain(); hi.gain.value = 0; hi.connect(out);
    const tr = [220, 261.6, 329.6].map(f => { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(hi); o.start(); return o; });
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 9; lg.gain.value = 0.5; lfo.connect(lg); lg.connect(hi.gain); lfo.start();
    layer = { c, out, oscs: oscs.concat(tr, [lfo]), hi, lg };
    nextBeat = c.currentTime + 0.1; step = 0;
    clearInterval(sched); sched = setInterval(tick, 100);
  }
  function stopLayer(fade) {
    clearInterval(sched); sched = 0;
    const L = layer; layer = null; if (!L) return;
    const t = L.c.currentTime; L.out.gain.cancelScheduledValues(t); L.out.gain.setValueAtTime(Math.max(0.0001, L.out.gain.value), t); L.out.gain.exponentialRampToValueAtTime(0.0001, t + (fade || 1.2));
    setTimeout(() => { L.oscs.forEach(o => { try { o.stop(); } catch (e) {} }); try { L.out.disconnect(); } catch (e) {} }, ((fade || 1.2) + 0.2) * 1000);
  }
  function tick() {
    const st = MJ.Game.state();
    const scr = document.getElementById('scr-game');
    if (!layer || !st || st.over || !musicOn() || (scr && !scr.classList.contains('active'))) { setMode('normal'); return; }
    const c = layer.c, gap = mode === 'climax' ? 0.42 : 0.78;
    if (layer.gk) { MJ.Gukak.tick(c, layer.out, mode === 'climax', 1); return; }
    while (nextBeat < c.currentTime + 0.25) {
      const v = mVol() * (mode === 'climax' ? 0.75 : 0.55);
      kick(c, layer.out, nextBeat, Math.max(0.001, v));
      if (step % 2 === 0) kick(c, layer.out, nextBeat + gap * 0.4, Math.max(0.001, v * 0.55));
      nextBeat += gap; step++;
    }
  }
  function duckBgm(k) { MJ.Audio.moodVol(k); }
  function setMode(m) {
    if (!musicOn() && (m === 'tension' || m === 'climax')) m = 'normal';
    if (m === mode && (m !== 'normal' || !layer)) return;
    mode = m;
    if (m === 'tension' || m === 'climax') {
      startLayer(); if (!layer) return;
      const t = layer.c.currentTime, v = mVol() * (layer.gk ? (m === 'climax' ? 0.62 : 0.5) : m === 'climax' ? 0.5 : 0.35); if (layer.dg) layer.dg.gain.setTargetAtTime(m === 'climax' ? 0.5 : 0.34, t, 0.5); MJ.Audio.muffle(m === 'climax' ? 0.8 : 0.4);
      layer.out.gain.cancelScheduledValues(t); layer.out.gain.setValueAtTime(Math.max(0.0001, layer.out.gain.value), t); layer.out.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 1.2);
      layer.hi.gain.setTargetAtTime(m === 'climax' ? 0.09 : 0, t, 0.4); layer.lg.gain.setTargetAtTime(m === 'climax' ? 0.08 : 0, t, 0.4);
      duckBgm(m === 'climax' ? 0.35 : 0.55);
    } else { stopLayer(); duckBgm(1); MJ.Audio.muffle(0); }
  }
  /* 승리 팡파르 · 패배 음 */
  function fanfare(win) {
    setMode('normal');
    const A = au(); if (!A || !musicOn()) return;
    const c = A.c, t0 = c.currentTime + 0.1, v = mVol() * 0.5;
    MJ.Audio.duck && MJ.Audio.duck(4);
    if (MJ.Audio.ready('gk_nori_win')) { MJ.Audio.raw(win ? 'gk_nori_win' : 'gk_nori_lose', { when: t0 + 0.2, vol: v * 3 }); return; }   // v4.57 가야금·북 가락
    const note = (f, t, d, type, vol) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(A.out); o.start(t); o.stop(t + d + 0.05); };
    if (win) {
      const seq = [[523.3, 0, 0.16], [523.3, 0.18, 0.12], [523.3, 0.32, 0.12], [659.3, 0.46, 0.3], [587.3, 0.8, 0.16], [659.3, 0.98, 0.16], [784, 1.16, 0.9]];
      seq.forEach(([f, d, l]) => { note(f, t0 + d, l, 'square', v * 0.35); note(f / 2, t0 + d, l, 'triangle', v * 0.5); });
      [523.3, 659.3, 784, 1046.5].forEach(f => note(f, t0 + 1.16, 1.4, 'triangle', v * 0.3));
      kick(c, A.out, t0 + 1.16, v * 1.2);
    } else {
      [[392, 0, 0.5], [370, 0.5, 0.5], [349.2, 1.0, 0.5], [329.6, 1.5, 1.2]].forEach(([f, d, l]) => { note(f, t0 + d, l, 'triangle', v * 0.4); note(f / 2, t0 + d, l, 'sine', v * 0.4); });
    }
  }

  /* ---------------- 4) 타격음 3단계 ---------------- */
  let nbuf = null;
  function noiseBuf(c) { if (nbuf) return nbuf; const n = c.sampleRate * 1.5; nbuf = c.createBuffer(1, n, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nbuf; }
  function hit(tier, delay) {
    const A = au(); if (!A || !S().sfxOn) return;
    const c = A.c, t = c.currentTime + (delay || 0), V = S().sfxVol;
    if (tier >= 2) MJ.Audio.dip(tier === 3 ? 0.35 : 0.6, tier === 3 ? 0.45 : 0.15, tier === 3 ? 1.1 : 0.6);   // v4.54 타격 순간 음악을 살짝 누름
    if (MJ.Audio.ready('hit' + tier)) {   // v4.53 실제 녹음 타격음: 1 툭 · 2 북+잔해 · 3 폭발+무너지는 소리 + 아래 깔리는 저음
      MJ.Audio.play('hit' + tier, { vol: [0, 0.75, 0.9, 1][tier], rate: 0.94 + Math.random() * 0.12, delay: delay || 0, wet: [0, 0.4, 0.8, 1][tier] });
      const any = (k, n, vol, dl, wet) => MJ.Audio.play(k + Math.floor(Math.random() * n), { vol, rate: 0.92 + Math.random() * 0.16, delay: (delay || 0) + dl, wet });   // v4.57 매번 다른 조합으로 겹침
      any('gk_crk', 4, [0, 0.35, 0.5, 0.7][tier], 0, 0.5); if (tier > 1) { any('gk_sub', 3, tier === 3 ? 0.95 : 0.7, 0, 0); any('gk_deb', 3, tier === 3 ? 0.5 : 0.28, 0.09 + Math.random() * 0.07, 0.8); }
      if (tier === 3) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(72, t); o.frequency.exponentialRampToValueAtTime(24, t + 1.1); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55 * V, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); o.connect(g); g.connect(A.out); o.start(t); o.stop(t + 1.25); }
      return;
    }
    const burst = (dur, type, freq, vol) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuf(c); f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(A.out); s.start(t); s.stop(t + dur + 0.05); };
    const boom = (f0, f1, dur, vol) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(A.out); o.start(t); o.stop(t + dur + 0.05); };
    if (tier === 1) { burst(0.09, 'highpass', 2200, 0.35 * V); boom(320, 140, 0.08, 0.25 * V); }
    else if (tier === 2) { burst(0.28, 'lowpass', 1100, 0.55 * V); boom(170, 55, 0.3, 0.6 * V); }
    else { burst(1.3, 'lowpass', 650, 0.75 * V); boom(90, 28, 1.1, 0.9 * V); boom(60, 22, 1.6, 0.5 * V); burst(0.12, 'highpass', 1800, 0.5 * V); }
  }
  const tierOf = t => t === 'R' ? 3 : t === 'P' ? 1 : 2;

  /* ---------------- 5) 대국 기록 ---------------- */
  let rec = null;
  function begin(st) { rec = { caps: [], checks: { cho: 0, han: 0 }, streak: { side: null, n: 0 }, best: { cho: 0, han: 0 } }; crisis(0); setMode('normal'); }
  function capture(o) {   // {ply, side, piece, cap, check}
    if (!rec) return;
    rec.caps.push({ ply: o.ply, side: o.side, id: o.piece.id, t: o.piece.t, ct: o.cap.t, check: !!o.check, v: VAL[o.cap.t] || 1 });
    const s = rec.streak; if (s.side === o.side) s.n++; else { s.side = o.side; s.n = 1; }
    rec.best[o.side] = Math.max(rec.best[o.side], s.n);
  }
  function rewind(ply) { if (rec) { rec.caps = rec.caps.filter(c => c.ply <= ply); rec.streak = { side: null, n: 0 }; } }   // 무르기
  function quiet(side) { if (rec && rec.streak.side === side) rec.streak = { side: null, n: 0 }; }
  function check(side) { if (rec) rec.checks[side]++; }

  /* 결과 창용 하이라이트 + 승리 퍼레이드 */
  function thumb(piece, size) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const L = MJ.Store.get().loadout, st = MJ.Game.state();
    const lo = (st && st.loadout) || L;
    const sk = piece.t === 'K' ? null : MJ.Registry.get('skin', lo.skins && lo.skins[piece.s] && lo.skins[piece.s][piece.t]);
    const king = MJ.Registry.get('king', lo.kings && lo.kings[piece.s]);
    const sp = sk && sk.sprite ? MJ.spriteFor(sk.sprite, piece.s, piece.t) : null;
    const g = c.getContext('2d');
    try {
      if (sp && MJ.Assets.img(sp.sheet)) MJ.PieceArt.draw(g, size / 2, size * 0.53, size * 0.21, piece, { skin: sk, anim: sp.thumb, noBadge: true });
      else MJ.PieceArt.draw(g, size / 2, size / 2, size * 0.36, piece, { skin: sk, king, aura: false });
    } catch (e) {}
    return c;
  }
  function highlight(winner, viewSide) {
    if (!rec) return null;
    const st = MJ.Game.state(); if (!st) return null;
    const nm = (s, t) => MJ.pieceName(s, t);
    const box = document.createElement('div'); box.className = 'hl-box';
    const head = document.createElement('div'); head.className = 'hl-h'; head.textContent = '✨ 이 판의 하이라이트'; box.appendChild(head);
    // 최고의 순간
    let best = null; rec.caps.forEach(c => { const sc = c.v + (c.check ? 4 : 0); if (!best || sc >= best.sc) best = Object.assign({ sc }, c); });
    const row = document.createElement('div'); row.className = 'hl-best';
    if (best) {
      const opp = MJ.other(best.side);
      row.innerHTML = `<b>🔥 최고의 순간</b><span>${best.ply}수째 · ${MJ.CONFIG.sides[best.side].short} ${MJ.josa(nm(best.side, best.t), '이', '가')} ${nm(opp, best.ct)} 격파${best.check ? ' + 장군!' : '!'}</span>`;
    } else row.innerHTML = '<b>🛡️ 조용한 승부</b><span>잡힌 기물 없이 끝났어요</span>';
    box.appendChild(row);
    // MVP: 보는 쪽(혼자 두기면 이긴 쪽) 기물 중 가장 큰 공
    const side = viewSide || winner, tally = new Map();
    rec.caps.filter(c => c.side === side).forEach(c => { const e = tally.get(c.id) || { t: c.t, v: 0, n: 0 }; e.v += c.v; e.n++; tally.set(c.id, e); });
    let mvp = null; tally.forEach((e, id) => { if (!mvp || e.v > mvp.v) mvp = Object.assign({ id }, e); });
    if (mvp) {
      const m = document.createElement('div'); m.className = 'hl-mvp';
      m.appendChild(thumb({ s: side, t: mvp.t, id: mvp.id }, 96));
      const tx = document.createElement('div'); tx.innerHTML = `<b>🏅 MVP · ${nm(side, mvp.t)}</b><span>${mvp.n}개 격파 · ${mvp.v}점</span>`; m.appendChild(tx);
      box.appendChild(m);
    }
    // 수치
    const cnt = s => rec.caps.filter(c => c.side === s).length;
    const stats = document.createElement('div'); stats.className = 'hl-stats';
    const cell = (k, v) => `<div><small>${k}</small><b>${v}</b></div>`;
    stats.innerHTML = cell('총 수', st.ply) + cell('잡은 기물', `${cnt('cho')} : ${cnt('han')}`) + cell('장군', `${rec.checks.cho} : ${rec.checks.han}`)
      + cell('최대 연속 잡기', `${rec.best.cho} : ${rec.best.han}`) + cell('끝난 시간', phaseName(Math.min(1, st.ply / 140)));
    box.appendChild(stats);
    const note = document.createElement('div'); note.className = 'hl-note'; note.textContent = '왼쪽 숫자 초 · 오른쪽 숫자 한'; box.appendChild(note);
    return box;
  }
  function parade(side) {
    const st = MJ.Game.state(); if (!st) return null;
    const alive = new Set(); st.board.forEach(p => { if (p && p.s === side) alive.add(p.t); });
    const order = ['R', 'C', 'H', 'K', 'E', 'A', 'P'].filter(t => alive.has(t));
    if (!order.length) return null;
    const row = document.createElement('div'); row.className = 'parade';
    order.forEach((t, i) => { const d = document.createElement('div'); d.className = 'pr-it'; d.style.animationDelay = (i * 0.12) + 's, ' + (0.9 + i * 0.12) + 's'; d.appendChild(thumb({ s: side, t, id: 'pr' + t }, 84)); row.appendChild(d); });
    return row;
  }

  /* 게임 끝 */
  function end(win) { crisis(0); fanfare(win); }
  function stop() { crisis(0); setMode('normal'); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setMode('normal'); });

  return { tod, crisis, music: setMode, hit, tierOf, begin, capture, quiet, rewind, check, highlight, parade, end, stop, heartbeat, VAL };
})();
