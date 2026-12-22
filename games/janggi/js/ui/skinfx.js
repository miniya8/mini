/* =========================================================
 * v4.37 스킨 전용 연출 — 성기사단(paladin) · 크리스마스 선물단(xmas)
 *  (12지신 별자리는 zodiac.js) · 모든 그림은 renderer '선·기물 아래' 층 → 판 선·기물을 가리지 않음
 *
 *  성기사단
 *   1 성역 결계: 성기사단 진영 궁성 바닥에 천천히 도는 금빛 마법진 (타락하면 보랏빛)
 *   2 빛 기둥: 움직인 칸에 하늘에서 빛 기둥 + 깃털 (타락하면 보랏빛 연기)
 *   3 심판의 빛: 잡을 때 위에서 빛줄기가 내리꽂히고 십자 섬광
 *   4 성검 강림: 장군이면 거대한 빛의 검이 하늘에서 떨어져 상대 궁 옆에 꽂힘
 *   5 타락과 정화: 기물 점수가 8점 이상 뒤지면 진영 전체가 어둠에 물들어 공격·대기 동작이 '타락한 모습'(넷째 시트)으로 바뀌고,
 *     4점 차 안으로 따라잡으면 빛으로 정화됨
 *   6 피날레: 이기면 천상의 빛줄기 + 깃털 비 / 지면 어둠이 차오르며 마법진이 부서짐
 *
 *  크리스마스 선물단
 *   1 눈 내리는 판 + 판 테두리를 따라 반짝이는 트리 전구
 *   2 눈 발자국: 지나간 길에 발자국 (썰매는 썰매 자국) 이 남았다가 녹음
 *   3 선물 상자: 잡으면 그 자리에서 선물 상자가 뚜껑을 날리며 터지고 랜덤 선물 획득
 *   4 장군 종소리: 상대 궁 위에서 커다란 금종이 흔들리며 소리 물결
 *   5 산타 썰매 비행: 이 진영이 여섯 수마다 / 큰 기물을 잡으면 하늘 위로 썰매가 별가루를 뿌리며 지나감
 *   6 승리 춤: 대기·승리 춤이 선물 열기 춤(넷째 시트)
 *   7 피날레: 불꽃놀이 + 선물 비 + '메리 크리스마스!'
 * ========================================================= */
MJ.SkinFX = (function () {
  const BEAST = { K: ['황룡', '#ffd86a'], R: ['청룡', '#5ab8ff'], C: ['주작', '#ff6a2a'], H: ['기린', '#ffe14a'], E: ['현무', '#3ad0d0'], A: ['해태', '#ff9a3a'], P: ['백호', '#eef6ff'] };
  // v4.43 각성하면 바뀌는 동작 (시트에 그 줄이 없으면 원래 동작)
  const WAKE = { beasts: { attack: 'batk', ranged: 'batk', dance: 'bidle', move: 'bidle' }, dragons: { attack: 'batk', ranged: 'batk', dance: 'bidle', move: 'bidle' }, magical: { attack: 'batk', dance: 'bidle', move: 'bidle' }, joseon: { attack: 'batk', ranged: 'batk', dance: 'bidle', move: 'bidle', proj: 'proj2' }, clockwork: { attack: 'batk', ranged: 'batk', dance: 'bidle', move: 'bidle' }, splash: { attack: 'batk', ranged: 'batk', dance: 'bidle', move: 'bidle', proj: 'proj2' }, hanbok: { attack: 'batk', ranged: 'batk', ult: 'batk', dance: 'bidle', move: 'bidle', proj: 'proj2' }, cards: { attack: 'ult', dance: 'bidle' } };
  const WNAME = { beasts: BEAST,
    dragons: { K: ['황금 화염룡', '#ffb43a'], R: ['번개룡', '#4ac8ff'], C: ['용암룡', '#ff5a1a'], H: ['바람룡', '#b8f4e4'], E: ['얼음룡', '#9fe8ff'], A: ['수정룡', '#d8b8ff'], P: ['꼬마 보라룡', '#b45aff'] },
    hanbok: { K: ['봉황 날개옷 여왕', '#ffb43a'], R: ['불꽃 쌍검 무희', '#ff7a3a'], C: ['별빛 거문고 악사', '#b88aff'], H: ['황금 학 선녀', '#ffd86a'], E: ['만월의 용 도사', '#8aa8ff'], A: ['모란꽃 무희', '#ff8a9a'], P: ['보름달 초롱 아이', '#ffa84a'] },
    splash: { K: ['무지개 여름 여왕', '#6ad4ff'], R: ['황금 물대포 대장', '#ffc04a'], C: ['무지개 새총 소녀', '#ff8ac0'], H: ['황금 돌고래 기수', '#5ac8ff'], E: ['비눗방울 요정 여왕', '#d8c8ff'], A: ['불꽃 안전요원', '#ff6a5a'], P: ['오리 대왕 꼬마', '#ffd84a'] },
    clockwork: { K: ['태엽 심장 지휘관', '#ffd86a'], R: ['강철 호두까기', '#ff6a5a'], C: ['오르골 총사', '#ffd08a'], H: ['깜짝 상자 광대', '#c08aff'], E: ['황금 날개 발레리나', '#ff9ab8'], A: ['황동 수호 병정', '#e8c070'], P: ['꼬마 태엽 용사', '#ffb04a'] },
    joseon: { K: ['천제 해모수', '#ffd84a'], R: ['웅녀의 장사', '#e0a060'], C: ['해치 화포수', '#ff6a2a'], H: ['삼족오 기수', '#ffb02a'], E: ['바리공주', '#ff7a9a'], A: ['백호 여무사', '#7ad0ff'], P: ['도깨비 대장', '#4ac0ff'] },
    magical: { K: ['황금 번개 소녀', '#ffd84a'], R: ['진홍 검 소녀', '#ff4a5a'], C: ['자수정 포격 소녀', '#b46aff'], H: ['페가수스 기사', '#7ad0ff'], E: ['초승달 소녀', '#e8f0ff'], A: ['수호 천사', '#ffe0ec'], P: ['하트 망치 소녀', '#ff8ac8'] },
    cards: { K: ['킹', '#ffd86a'], R: ['스페이드 에이스', '#9fb4ff'], C: ['클로버 에이스', '#8adf7a'], H: ['다이아 에이스', '#ff6a5a'], E: ['하트 에이스', '#ff8ab8'], A: ['하트 퀸', '#ff5a6a'], P: ['잭', '#ffe08a'] } };
  const pend = new Map();
  let awake = new Set();
  let FX = [], fallen = { cho: false, han: false }, lastPly = -1, flakes = null, flKey = '', moveN = { cho: 0, han: 0 };
  const now = () => performance.now() / 1000;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const L0 = () => { const st = MJ.Game.state && MJ.Game.state(); return (st && st.loadout) || MJ.Store.get().loadout; };
  function skinOf(L, side, t) {
    L = L || L0(); if (!L) return null;
    if (t === 'K') { const k = MJ.Registry.get('king', (L.kings || {})[side]); if (k && k.skin) return k.skin; }
    return ((L.skins || {})[side] || {})[t] || null;
  }
  const has = (L, side, id) => 'KRCHEAP'.split('').some(t => skinOf(L, side, t) === id);
  function box(rd) { const a = rd.toXY(0), b = rd.toXY(89); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; }
  const palaceIdx = side => side === 'han' ? 13 : 76;   // 궁성 가운데 (보드 기준 한=위 1행, 초=아래 8행)
  function say(rd, idx, text, color, k) { try { rd.fxAt('text', idx, { text, color, size: rd.cell() * (k || 0.36) }); } catch (e) {} }

  /* ---------- 성기사 타락 판정 ---------- */
  function checkFallen(rd, L) {
    const st = MJ.Game.state && MJ.Game.state(); if (!st) return; const key = st.history.length + ':' + st.board.reduce((a, q) => a + (q ? 1 : 0), 0); if (key === lastPly) return; lastPly = key;
    ['cho', 'han'].forEach(side => {
      if (!has(L, side, 'paladin')) { fallen[side] = false; return; }
      const d = MJ.Rules.material(st.board, MJ.other(side)) - MJ.Rules.material(st.board, side);
      const was = fallen[side];
      if (!was && d >= 8) fallen[side] = true; else if (was && d < 4) fallen[side] = false;
      if (was !== fallen[side] && st.history.length > 0) {
        FX.push({ type: 'corrupt', t0: now(), dur: 2.2, side, dark: fallen[side] });
        const k = MJ.Rules.findKing(st.board, side);
        if (k >= 0) say(rd, k, fallen[side] ? '어둠에 물들었다…' : '빛으로 정화!', fallen[side] ? '#c9a2ff' : '#fff2b0', 0.4);
      }
    });
  }
  function mapAnim(piece, skinId, an) {
    if (WAKE[skinId]) return awake.has(piece.id) ? (WAKE[skinId][an] || null) : null;   // v4.38 신수 각성 · v4.43 용의 각성 · 카드 각성
    if (skinId !== 'paladin' || !fallen[piece.s]) return null;
    return { attack: 'datk', ranged: 'datk', dance: 'didle', move: 'didle' }[an] || null;
  }

  /* ---------- 사건 ---------- */
  function move(rd, m, piece, side, L) {
    const sk = skinOf(L, side, piece.t);
    checkFallen(rd, L);
    if (sk === 'paladin') FX.push({ type: 'pillar', t0: now() + 0.35, dur: 1.4, idx: m.to, dark: fallen[side] });
    if (sk === 'xmas') {
      const [r0, c0] = MJ.Rules.rc(m.from), [r1, c1] = MJ.Rules.rc(m.to);
      const pts = [[r0, c0]]; if ((piece.t === 'H' || piece.t === 'E') && Math.abs(r1 - r0) !== Math.abs(c1 - c0)) pts.push(Math.abs(r1 - r0) > Math.abs(c1 - c0) ? [r0 + Math.sign(r1 - r0), c0] : [r0, c0 + Math.sign(c1 - c0)]);
      pts.push([r1, c1]);
      FX.push({ type: 'steps', t0: now(), dur: 4, pts: pts.map(([r, c]) => r * 9 + c), sleigh: piece.t === 'H' });
    }
    if (has(L, side, 'xmas')) { moveN[side]++; if (moveN[side] % 6 === 0) FX.push({ type: 'sleigh', t0: now() + 0.4, dur: 3.2, dir: Math.random() < 0.5 ? 1 : -1 }); }
  }
  const GIFTS = ['양말 한 짝', '왕사탕', '장난감 기차', '털장갑', '생강 쿠키', '눈사람 인형', '빨간 목도리', '트리 장식', '선물 꾸러미', '코코아 한 잔'];
  function capture(rd, m, piece, side, L) {
    const sk = skinOf(L, side, piece.t);
    checkFallen(rd, L);
    if (sk === 'paladin') {
      const dk = fallen[side];
      FX.push({ type: 'judge', t0: now(), dur: 1.5, idx: m.to, dark: dk });
      setTimeout(() => say(rd, m.to, dk ? '어둠의 일격!' : '심판!', dk ? '#c9a2ff' : '#fff2b0', 0.44), 420);
    }
    if (WAKE[sk] && !awake.has(piece.id)) pend.set(piece.id, sk);   // 처음 잡은 기물은 각성 → 상대가 쓰러진 뒤 wake() 가 각성 동작과 함께 시작
    if (MJ.SkinFX2) MJ.SkinFX2.capture(rd, m, piece, side, L, sk);
    if (sk === 'xmas') {
      FX.push({ type: 'gift', t0: now() + 0.15, dur: 1.9, idx: m.to, seed: Math.random() * 99 });
      setTimeout(() => say(rd, m.to, `🎁 ${GIFTS[Math.floor(Math.random() * GIFTS.length)]} 획득!`, '#ffe27a', 0.34), 650);
      if ('RCH'.includes(m.cap.t)) FX.push({ type: 'sleigh', t0: now() + 0.9, dur: 3.2, dir: side === rd.state.view ? 1 : -1 });
    }
  }
  /* v4.43 상대가 쓰러진 다음 renderer 가 부름: 이번에 처음 각성하면 true → 각성 동작(awake 줄)을 보여 줌 */
  function wake(rd, piece, idx) {
    const sk = pend.get(piece.id); if (!sk) return false;
    pend.delete(piece.id); awake.add(piece.id);
    const [nm, col] = WNAME[sk][piece.t] || ['기물', '#ffd86a'];
    FX.push({ type: 'awake', t0: now(), dur: 2, idx, col });
    say(rd, idx, `${nm} 각성!`, col, 0.46); try { rd.shake(8); } catch (e) {}
    if (MJ.SkinFX2) MJ.SkinFX2.wake(rd, piece, idx, sk, col);
    return true;
  }
  function check(rd, mover, L) {
    if (MJ.SkinFX2) MJ.SkinFX2.check(rd, mover, L);
    const st = MJ.Game.state(); const k = MJ.Rules.findKing(st.board, MJ.other(mover)); if (k < 0) return;
    if (has(L, mover, 'paladin')) { FX.push({ type: 'sword', t0: now(), dur: 2.6, idx: k, dark: fallen[mover] }); setTimeout(() => { try { rd.shake(12); } catch (e) {} say(rd, k, fallen[mover] ? '마검 강림!' : '성검 강림!', fallen[mover] ? '#c9a2ff' : '#fff2b0', 0.42); }, 560); }
    if (has(L, mover, 'xmas')) { FX.push({ type: 'bell', t0: now(), dur: 2.4, idx: k }); setTimeout(() => say(rd, k, '딸랑딸랑! 장군이요~', '#ffe27a', 0.36), 300); }
  }
  function finale(rd, winner, L) {
    if (MJ.SkinFX2) MJ.SkinFX2.finale(rd, winner, L);
    const loser = MJ.other(winner);
    if (has(L, winner, 'paladin') || has(L, loser, 'paladin')) FX.push({ type: 'pfin', t0: now(), dur: 6.5, win: has(L, winner, 'paladin') ? winner : null, lose: has(L, loser, 'paladin') ? loser : null });
    if (has(L, winner, 'xmas') || has(L, loser, 'xmas')) FX.push({ type: 'xfin', t0: now(), dur: 6.5, win: winner, wx: has(L, winner, 'xmas') });
  }

  /* ---------- 그리기 도우미 ---------- */
  function sanctum(g, x, y, R, t, dark, a) {
    const col = dark ? '#b98aff' : '#ffd86a';
    g.save(); g.translate(x, y); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = Math.max(1, R * 0.025);
    g.globalCompositeOperation = 'lighter';
    g.drawImage(MJ.glowSprite(col), -R * 1.4, -R * 1.4, R * 2.8, R * 2.8);
    g.globalCompositeOperation = 'source-over';
    g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.86, 0, 7); g.stroke();
    g.rotate(t * 0.25 * (dark ? -1 : 1));
    for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.beginPath(); g.moveTo(R * 0.88, 0); g.lineTo(R * (i % 2 ? 0.95 : 0.99), 0); g.stroke(); }
    g.rotate(-t * 0.5 * (dark ? -1 : 1));
    for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const an = i / 3 * Math.PI * 2 + k * Math.PI / 3 - Math.PI / 2; const px = Math.cos(an) * R * 0.8, py = Math.sin(an) * R * 0.8; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
    g.restore();
  }
  function sword(g, x, y, s, a, dark) {   // 칼끝이 (x,y)
    g.save(); g.translate(x, y); g.globalAlpha = a;
    const c1 = dark ? '#d6b8ff' : '#fffbe6', c2 = dark ? '#7a3cff' : '#ffc94a';
    g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite(c2), -s * 0.7, -s * 2.2, s * 1.4, s * 2.4); g.globalCompositeOperation = 'source-over';
    const gr = g.createLinearGradient(-s * 0.08, 0, s * 0.08, 0); gr.addColorStop(0, c2); gr.addColorStop(0.5, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.09, -s * 0.25); g.lineTo(s * 0.09, -s * 1.5); g.lineTo(-s * 0.09, -s * 1.5); g.lineTo(-s * 0.09, -s * 0.25); g.closePath(); g.fill();
    g.fillStyle = dark ? '#3a1a6a' : '#c08a1a'; g.fillRect(-s * 0.32, -s * 1.58, s * 0.64, s * 0.09);
    g.fillStyle = dark ? '#5a2a9a' : '#8a5a10'; g.fillRect(-s * 0.05, -s * 1.9, s * 0.1, s * 0.32);
    g.fillStyle = c2; g.beginPath(); g.arc(0, -s * 1.95, s * 0.08, 0, 7); g.fill();
    g.restore();
  }
  function bell(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.globalCompositeOperation = 'lighter'; g.drawImage(MJ.glowSprite('#ffd86a'), -s * 1.3, -s * 0.6, s * 2.6, s * 2.6); g.globalCompositeOperation = 'source-over';
    const gr = g.createLinearGradient(-s * 0.6, 0, s * 0.6, 0); gr.addColorStop(0, '#a8700a'); gr.addColorStop(0.45, '#ffe48a'); gr.addColorStop(1, '#b07810');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-s * 0.18, s * 0.1); g.quadraticCurveTo(-s * 0.5, s * 0.25, -s * 0.55, s * 0.95); g.lineTo(s * 0.55, s * 0.95); g.quadraticCurveTo(s * 0.5, s * 0.25, s * 0.18, s * 0.1); g.closePath(); g.fill();
    g.fillStyle = '#c22030'; g.beginPath(); g.ellipse(0, s * 0.05, s * 0.28, s * 0.12, 0, 0, 7); g.fill();
    g.fillStyle = '#7a4a06'; g.beginPath(); g.arc(0, s * 1.02, s * 0.1, 0, 7); g.fill();
    g.restore();
  }
  function giftBox(g, x, y, s, lid) {
    g.save(); g.translate(x, y);
    g.fillStyle = '#d0243a'; g.fillRect(-s / 2, -s / 2, s, s * 0.9); g.fillStyle = '#ffd24a'; g.fillRect(-s * 0.08, -s / 2, s * 0.16, s * 0.9);
    g.save(); g.translate(lid * s * 0.3, -s / 2 - lid * s * 1.2); g.rotate(lid * 0.9);
    g.fillStyle = '#e8384c'; g.fillRect(-s * 0.56, -s * 0.18, s * 1.12, s * 0.2); g.fillStyle = '#ffd24a'; g.fillRect(-s * 0.08, -s * 0.18, s * 0.16, s * 0.2);
    g.beginPath(); g.ellipse(-s * 0.16, -s * 0.24, s * 0.16, s * 0.09, -0.5, 0, 7); g.ellipse(s * 0.16, -s * 0.24, s * 0.16, s * 0.09, 0.5, 0, 7); g.fill();
    g.restore(); g.restore();
  }

  /* ---------- 그리기 (renderer 선·기물 아래 층) ---------- */
  function under(rd, g, dt, nowMs, W, H, cell, S) {
    const L = S.loadout || L0(), t = now();
    const zp = { cho: has(L, 'cho', 'paladin'), han: has(L, 'han', 'paladin') }, zx = has(L, 'cho', 'xmas') || has(L, 'han', 'xmas');
    if (MJ.SkinFX2) MJ.SkinFX2.under(rd, g, dt, W, H, cell, S);
    if (!zp.cho && !zp.han && !zx && !FX.length) return;
    if (zp.cho || zp.han) checkFallen(rd, L);
    const B = box(rd), parts = MJ.Store.get().settings.particles !== false;
    // 성역 결계
    ['cho', 'han'].forEach(side => { if (!zp[side]) return; const [x, y] = rd.toXY(palaceIdx(side)); sanctum(g, x, y, cell * 1.3, t, fallen[side], 0.32 + 0.1 * Math.sin(t * 2)); });
    // 눈 + 트리 전구
    if (zx && parts) {
      const k = [W | 0, H | 0].join(','); if (k !== flKey || !flakes) { flKey = k; flakes = []; for (let i = 0; i < (MJ.LITE ? 36 : 70); i++) flakes.push({ x: Math.random(), y: Math.random(), r: rnd(0.6, 2.2), sp: rnd(0.025, 0.07), sw: rnd(0.5, 2), ph: rnd(0, 7) }); }
      g.save(); g.fillStyle = '#fff';
      flakes.forEach(f => { const y = ((f.y + t * f.sp) % 1.05) * H, x = f.x * W + Math.sin(t * f.sw + f.ph) * 10; g.globalAlpha = 0.45 + 0.35 * Math.sin(t + f.ph); g.beginPath(); g.arc(x, y, f.r * (cell / 40), 0, 7); g.fill(); });
      const m = cell * 0.3, bx0 = B.x0 - m, bx1 = B.x1 + m, by0 = B.y0 - m, by1 = B.y1 + m, per = 2 * (bx1 - bx0 + by1 - by0), n = Math.round(per / (cell * 0.55));
      const C = ['#ff3b4e', '#ffd24a', '#4dd47a', '#4db8ff', '#ff8ad0'];
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        let d = i / n * per, x, y; const w = bx1 - bx0, h = by1 - by0;
        if (d < w) { x = bx0 + d; y = by0; } else if ((d -= w) < h) { x = bx1; y = by0 + d; } else if ((d -= h) < w) { x = bx1 - d; y = by1; } else { d -= w; x = bx0; y = by1 - d; }
        const on = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); const z = cell * 0.16 * (0.7 + on * 0.6);
        g.globalAlpha = 0.25 + on * 0.55; g.drawImage(MJ.glowSprite(C[i % C.length]), x - z, y - z, z * 2, z * 2);
      }
      g.restore();
    }
    FX = FX.filter(f => t < f.t0 + f.dur);
    FX.forEach(f => {
      const e = t - f.t0, u = e / f.dur; if (e < 0) return;
      if (f.type === 'awake') {   // 신수 각성: 원소 빛 기둥 + 소용돌이 고리
        const [x, y] = rd.toXY(f.idx), a = Math.sin(clamp(u, 0, 1) * Math.PI);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.8;
        const gr = g.createLinearGradient(0, B.y0 - cell * 2, 0, y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, f.col); g.fillStyle = gr; g.fillRect(x - cell * 0.5 * a, B.y0 - cell * 2, cell * a, y - B.y0 + cell * 2);
        for (let q = 0; q < 3; q++) { const w = ((e * 1.2) + q / 3) % 1; g.globalAlpha = a * (1 - w); g.strokeStyle = f.col; g.lineWidth = cell * 0.06; g.beginPath(); g.ellipse(x, y + cell * 0.3 - w * cell * 1.6, cell * (1.1 - w * 0.6), cell * (0.35 - w * 0.2), 0, 0, 7); g.stroke(); }
        const z = cell * 1.6; g.globalAlpha = a; g.drawImage(MJ.glowSprite(f.col), x - z, y - z, z * 2, z * 2); g.restore();
      } else if (f.type === 'pillar') {
        const [x, y] = rd.toXY(f.idx), a = Math.sin(Math.min(1, u) * Math.PI), col = f.dark ? '#a46bff' : '#fff0b0';
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.7;
        const gr = g.createLinearGradient(0, B.y0 - cell, 0, y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, col);
        g.fillStyle = gr; g.fillRect(x - cell * 0.28 * a, B.y0 - cell, cell * 0.56 * a, y - B.y0 + cell);
        g.globalAlpha = a; const z = cell * 1.1; g.drawImage(MJ.glowSprite(col), x - z, y - z * 0.5, z * 2, z);
        for (let i = 0; i < 6; i++) { const px = x + Math.sin(i * 2.1 + e * 2) * cell * 0.5, py = y - cell * (1.2 - e * 0.8) + i * cell * 0.18; g.globalAlpha = a * 0.8; g.fillStyle = f.dark ? '#8a5ad0' : '#ffffff'; g.beginPath(); g.ellipse(px, py, cell * 0.08, cell * 0.035, Math.sin(e * 3 + i), 0, 7); g.fill(); }
        g.restore();
      } else if (f.type === 'judge') {
        const [x, y] = rd.toXY(f.idx), col = f.dark ? '#9a5aff' : '#fff6c8';
        g.save(); g.globalCompositeOperation = 'lighter';
        const a = u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8, w = cell * (0.8 + u * 0.6);
        g.globalAlpha = a * 0.85; const gr = g.createLinearGradient(0, B.y0 - cell * 2, 0, y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.6, col); gr.addColorStop(1, '#ffffff');
        g.fillStyle = gr; g.beginPath(); g.moveTo(x - w * 0.15, B.y0 - cell * 2); g.lineTo(x + w * 0.15, B.y0 - cell * 2); g.lineTo(x + w * 0.5, y); g.lineTo(x - w * 0.5, y); g.closePath(); g.fill();
        const L2 = cell * (1.4 + u * 1.2); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = cell * 0.08 * a + 1;
        g.beginPath(); g.moveTo(x - L2, y); g.lineTo(x + L2, y); g.moveTo(x, y - L2); g.lineTo(x, y + L2); g.stroke();
        g.globalAlpha = a * 0.7; g.beginPath(); g.arc(x, y, cell * (0.4 + u * 1.6), 0, 7); g.stroke();
        g.restore();
      } else if (f.type === 'sword') {
        const [kx, ky] = rd.toXY(f.idx), sx = kx + cell * 1.0 * (kx > (B.x0 + B.x1) / 2 ? -1 : 1), s = cell * 1.6;
        const fall = clamp(e / 0.55, 0, 1), ty = ky + cell * 0.45, y = B.y0 - s * 2 + (ty - B.y0 + s * 2) * fall * fall;
        const a = u > 0.8 ? (1 - u) / 0.2 : 1;
        if (fall >= 1) {   // 꽂힌 뒤 충격파·금
          const k = e - 0.55; g.save(); g.globalCompositeOperation = 'lighter';
          for (let q = 0; q < 3; q++) { const w = clamp(k / 0.8 - q * 0.15, 0, 1); if (w <= 0 || w >= 1) continue; g.globalAlpha = (1 - w) * a; g.strokeStyle = f.dark ? '#b98aff' : '#ffe08a'; g.lineWidth = cell * 0.07 * (1 - w) + 1; g.beginPath(); g.ellipse(sx, ty, cell * (0.3 + w * 2.2), cell * (0.12 + w * 0.8), 0, 0, 7); g.stroke(); }
          g.globalAlpha = a * 0.8; g.strokeStyle = f.dark ? '#8a5ad0' : '#fff2b0'; g.lineWidth = 1.5;
          for (let i = 0; i < 7; i++) { const an = i / 7 * Math.PI * 2; g.beginPath(); g.moveTo(sx, ty); g.lineTo(sx + Math.cos(an) * cell * 0.9, ty + Math.sin(an) * cell * 0.35); g.stroke(); }
          g.restore();
        }
        sword(g, sx, y, s, a, f.dark);
      } else if (f.type === 'corrupt') {
        const st = MJ.Game.state(); const col = f.dark ? '#7a3cff' : '#fff2b0';
        g.save(); g.globalCompositeOperation = f.dark ? 'source-over' : 'lighter';
        st.board.forEach((p, i) => { if (!p || p.s !== f.side) return; const [x, y] = rd.toXY(i), a = Math.sin(clamp(u, 0, 1) * Math.PI), z = cell * (0.6 + u * 0.9);
          g.globalAlpha = a * (f.dark ? 0.55 : 0.8); g.drawImage(MJ.glowSprite(col), x - z, y - z, z * 2, z * 2); });
        g.restore();
      } else if (f.type === 'pfin') {
        const a = u > 0.85 ? (1 - u) / 0.15 : clamp(e / 0.6, 0, 1);
        if (f.win) {
          const [x, y] = rd.toXY(palaceIdx(f.win));
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.35; g.fillStyle = '#fff2c0';
          g.translate(x, B.y0 - cell * 2); for (let i = -4; i <= 4; i++) { const an = i * 0.09 + Math.sin(e * 0.8 + i) * 0.02; g.save(); g.rotate(an); g.fillRect(-cell * 0.12, 0, cell * 0.24, (B.y1 - B.y0) * 1.4); g.restore(); }
          g.restore();
          sanctum(g, x, y, cell * (1.3 + clamp(e / 1.5, 0, 1) * 0.9), t * 2, false, a * 0.8);
          g.save(); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const px = B.x0 + ((i * 0.37) % 1) * (B.x1 - B.x0), py = B.y0 + ((e * 0.12 + i * 0.13) % 1) * (B.y1 - B.y0); g.globalAlpha = a * 0.8; g.beginPath(); g.ellipse(px + Math.sin(e * 2 + i) * cell * 0.3, py, cell * 0.1, cell * 0.04, Math.sin(e * 3 + i), 0, 7); g.fill(); } g.restore();
        }
        if (f.lose) {
          const [x, y] = rd.toXY(palaceIdx(f.lose)), up = f.lose === rd.state.view ? -1 : 1;
          g.save(); const gr = g.createLinearGradient(0, up < 0 ? B.y1 + cell : B.y0 - cell, 0, (B.y0 + B.y1) / 2); gr.addColorStop(0, 'rgba(30,0,50,.75)'); gr.addColorStop(1, 'rgba(30,0,50,0)');
          g.globalAlpha = a * clamp(e / 2, 0, 1); g.fillStyle = gr; g.fillRect(B.x0 - cell, B.y0 - cell * 2, B.x1 - B.x0 + cell * 2, B.y1 - B.y0 + cell * 4); g.restore();
          const brk = clamp((e - 0.8) / 2.5, 0, 1);
          g.save(); g.globalAlpha = a * (1 - brk); g.translate(x, y + brk * cell); g.rotate(brk * 0.6); g.setLineDash([cell * 0.2, cell * 0.15 * (1 + brk * 5)]); g.translate(-x, -y); sanctum(g, x, y, cell * 1.3, t, true, 0.7); g.restore();
        }
      } else if (f.type === 'steps') {
        const P = f.pts.map(i => rd.toXY(i)); let tot = 0; const seg = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); tot += l; }
        const n = Math.max(2, Math.round(tot / (cell * 0.32)));
        g.save(); g.fillStyle = 'rgba(235,245,255,.95)'; g.strokeStyle = 'rgba(235,245,255,.9)';
        for (let i = 0; i < n; i++) {
          const q = i / n; if (q > e / 0.6) break;
          let d = q * tot, si = 0; while (si < seg.length - 1 && d > seg[si]) { d -= seg[si]; si++; }
          const k = seg[si] ? d / seg[si] : 0, x = P[si][0] + (P[si + 1][0] - P[si][0]) * k, y = P[si][1] + (P[si + 1][1] - P[si][1]) * k, an = Math.atan2(P[si + 1][1] - P[si][1], P[si + 1][0] - P[si][0]);
          const fade = 1 - clamp((e - q * 0.6) / (f.dur - 0.6), 0, 1); g.globalAlpha = fade * 0.75;
          g.save(); g.translate(x, y); g.rotate(an);
          if (f.sleigh) { g.lineWidth = 2; g.beginPath(); g.moveTo(-cell * 0.17, -cell * 0.14); g.lineTo(cell * 0.17, -cell * 0.14); g.moveTo(-cell * 0.17, cell * 0.14); g.lineTo(cell * 0.17, cell * 0.14); g.stroke(); }
          else { const sd = i % 2 ? 1 : -1; g.beginPath(); g.ellipse(0, sd * cell * 0.09, cell * 0.075, cell * 0.045, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cell * 0.085, sd * cell * 0.09, cell * 0.035, cell * 0.035, 0, 0, 7); g.fill(); }
          g.restore();
        }
        g.restore();
      } else if (f.type === 'gift') {
        const [x, y] = rd.toXY(f.idx), s = cell * 0.7, lid = clamp((e - 0.25) / 0.5, 0, 1), a = u > 0.75 ? (1 - u) / 0.25 : 1;
        g.save(); g.globalAlpha = a; giftBox(g, x, y + cell * 0.15 - (e < 0.25 ? Math.sin(e / 0.25 * Math.PI) * cell * 0.15 : 0), s * clamp(e / 0.15, 0, 1), lid); g.restore();
        if (lid > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const z = cell * (0.8 + lid * 1.2); g.globalAlpha = a * (1 - lid * 0.5); g.drawImage(MJ.glowSprite('#ffe27a'), x - z, y - z * 1.2, z * 2, z * 2); g.restore();
          const C = ['#ff3b4e', '#ffd24a', '#4dd47a', '#4db8ff', '#ffffff'];
          g.save(); for (let i = 0; i < 22; i++) { const an = -Math.PI / 2 + (((i * 0.618 + f.seed) % 1) - 0.5) * 2.4, v = cell * (2 + (i % 5) * 0.5), k = e - 0.25, px = x + Math.cos(an) * v * k, py = y + Math.sin(an) * v * k + 4 * cell * k * k;
            g.globalAlpha = a; g.fillStyle = C[i % 5]; g.save(); g.translate(px, py); g.rotate(k * 9 + i); g.fillRect(-cell * 0.05, -cell * 0.08, cell * 0.1, cell * 0.16); g.restore(); } g.restore(); }
      } else if (f.type === 'bell') {
        const [x, y] = rd.toXY(f.idx), s = cell * 0.8, a = u > 0.8 ? (1 - u) / 0.2 : clamp(e / 0.2, 0, 1), by = y - cell * 1.25;
        const rot = Math.sin(e * 9) * 0.45 * (1 - u * 0.6);
        g.save(); g.globalAlpha = a; bell(g, x, by - s * 0.5, s, rot); g.restore();
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffe08a';
        for (let q = 0; q < 4; q++) { const w = ((e * 1.6) - q * 0.25) % 1; if (w < 0) continue; g.globalAlpha = a * (1 - w) * 0.9; g.lineWidth = cell * 0.05 * (1 - w) + 1;
          g.beginPath(); g.arc(x, by, cell * (0.6 + w * 1.6), Math.PI * 0.15, Math.PI * 0.85, true); g.stroke(); g.beginPath(); g.arc(x, by, cell * (0.6 + w * 1.6), Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
        g.restore();
      } else if (f.type === 'sleigh') {
        const yy = B.y0 + (B.y1 - B.y0) * 0.12 + Math.sin(e * 3) * cell * 0.3, x0 = f.dir > 0 ? B.x0 - cell * 3 : B.x1 + cell * 3, x = x0 + f.dir * (B.x1 - B.x0 + cell * 6) * u;
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 1; i < 16; i++) { const px = x - f.dir * i * cell * 0.28, py = yy + Math.sin((e - i * 0.05) * 3) * cell * 0.3 + cell * 0.15; g.globalAlpha = (1 - i / 16) * 0.8; const z = cell * 0.18 * (1 - i / 20); g.drawImage(MJ.glowSprite(i % 2 ? '#ffe27a' : '#ffffff'), px - z, py - z, z * 2, z * 2); }
        g.restore();
        g.save(); g.translate(x, yy); if (f.dir > 0) g.scale(-1, 1);   // 그림 글자는 왼쪽을 봄 → 오른쪽으로 갈 때 뒤집음 (사슴이 앞장)
        g.globalAlpha = 0.95; g.font = `${Math.round(cell * 0.6)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('🛷', cell * 0.3, 0); g.fillText('🦌', -cell * 0.35, -cell * 0.05); g.fillText('🦌', -cell * 0.95, -cell * 0.1); g.restore();
      } else if (f.type === 'xfin') {
        const a = u > 0.85 ? (1 - u) / 0.15 : 1, C = ['#ff3b4e', '#ffd24a', '#4dd47a', '#4db8ff', '#ff8ad0', '#ffffff'];
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let b = 0; b < 6; b++) { const ph = (e * 0.7 + b * 0.31) % 1.4; if (ph > 1) continue; const bx = B.x0 + ((b * 0.37 + 0.1) % 1) * (B.x1 - B.x0), byy = B.y0 + ((b * 0.23 + 0.1) % 0.6) * (B.y1 - B.y0), col = C[b % C.length];
          for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2, r = cell * 1.8 * Math.sqrt(ph); const z = cell * 0.12 * (1 - ph * 0.6); g.globalAlpha = a * (1 - ph); g.drawImage(MJ.glowSprite(col), bx + Math.cos(an) * r - z, byy + Math.sin(an) * r + ph * ph * cell * 0.8 - z, z * 2, z * 2); } }
        g.restore();
        g.save(); for (let i = 0; i < 12; i++) { const px = B.x0 + ((i * 0.41 + 0.05) % 1) * (B.x1 - B.x0), py = B.y0 - cell + ((e * 0.18 + i * 0.17) % 1) * (B.y1 - B.y0 + cell * 2); g.globalAlpha = a; giftBox(g, px, py, cell * 0.4, 0); } g.restore();
        if (e > 0.8) { g.save(); g.globalAlpha = a * clamp((e - 0.8) / 0.4, 0, 1); g.translate((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2); const sc = 1 + 0.05 * Math.sin(e * 5); g.scale(sc, sc);
          g.font = `900 ${Math.round(cell * 0.75)}px "Noto Serif KR", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = cell * 0.1; g.strokeStyle = '#7a0a16'; g.strokeText('메리 크리스마스!', 0, 0);
          const gr = g.createLinearGradient(0, -cell * 0.4, 0, cell * 0.4); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(1, '#ffc93a'); g.fillStyle = gr; g.fillText('메리 크리스마스!', 0, 0); g.restore(); }
      }
    });
  }
  const busy = () => FX.length > 0 || !!(MJ.SkinFX2 && MJ.SkinFX2.busy());
  function reset() { awake = new Set(); pend.clear(); if (MJ.SkinFX2) MJ.SkinFX2.reset(); FX = []; fallen = { cho: false, han: false }; lastPly = ''; moveN = { cho: 0, han: 0 }; }
  return { wake, isAwake: id => awake.has(id), skinOf, has, box, move, capture, check, finale, under, busy, reset, mapAnim, isFallen: s => fallen[s] };
})();
