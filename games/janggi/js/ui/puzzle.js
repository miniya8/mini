/* =========================================================
 * v4.30 묘수풀이 — 초(아래)로 N수 안에 외통 시키기
 *  MJ.Puzzle : 판 만들기 · 정답 검사 · 한의 응수(가장 오래 버티는 수) · 힌트
 *  MJ.PuzzleUI : 문제 목록 창(단계별, 푼 문제 ✅, 작은 판 미리보기)
 *  대국 화면은 game.js 를 그대로 씀(mode 'ai' + st.puzzle): 한수쉼 → 힌트, 기권 → 정답 보기
 * ========================================================= */
MJ.Puzzle = (function () {
  const R = MJ.Rules;
  let uid = 9000;
  function board(p) {
    const b = new Array(90).fill(null);
    p.b.split(' ').forEach(t => { const i = +t.slice(2); b[i] = { s: t[0] === 'c' ? 'cho' : 'han', t: t[1], id: uid++, home: i }; });
    return b;
  }
  const byId = id => MJ.PUZZLES.find(p => p.id === id);
  /* 초 차례: n수 안에 강제 외통이 되는 첫 수 (매 수 장군만 살핌) */
  function wins(b, n, firstOnly) {
    const out = [];
    for (const m of R.legalMoves(b, 'cho')) {
      R.make(b, m);
      let ok = false;
      if (R.inCheck(b, 'han')) {
        const rep = R.legalMoves(b, 'han');
        if (!rep.length) ok = true;
        else if (n > 1) { ok = true; for (const r of rep) { R.make(b, r); const w = wins(b, n - 1, true).length > 0; R.unmake(b, r); if (!w) { ok = false; break; } } }
      }
      R.unmake(b, m);
      if (ok) { out.push(m); if (firstOnly) return out; }
    }
    return out;
  }
  /* 방금 초가 둔 뒤(한 차례), 남은 left 수 안에 여전히 강제 외통인가? (방금 수는 장군이 아니어도 됨) */
  function stillWins(b, left) {
    const rep = R.legalMoves(b, 'han');
    if (!rep.length) return R.inCheck(b, 'han');
    if (left <= 0) return false;
    for (const r of rep) { R.make(b, r); const w = wins(b, left, true).length > 0; R.unmake(b, r); if (!w) return false; }
    return true;
  }
  /* 한의 응수: 외통까지 가장 오래 버티는 수 (같으면 무작위) */
  function reply(b, left) {
    const rep = R.legalMoves(b, 'han'); if (!rep.length) return null;
    let best = [], bestK = -1;
    for (const r of rep) {
      R.make(b, r);
      let k = left + 1; for (let j = 1; j <= left; j++) if (wins(b, j, true).length) { k = j; break; }
      R.unmake(b, r);
      if (k > bestK) { bestK = k; best = [r]; } else if (k === bestK) best.push(r);
    }
    return best[Math.floor(Math.random() * best.length)];
  }
  /* 힌트·정답 보기: 지금 초가 둘 정답 수 */
  function hint(b, left) { for (let j = 1; j <= Math.max(1, left); j++) { const w = wins(b, j, true); if (w.length) return w[0]; } return null; }
  function next(id) { const i = MJ.PUZZLES.findIndex(p => p.id === id); return MJ.PUZZLES[i + 1] || null; }
  function rec() { const S = MJ.Store.get(); const P = S.puzzles = S.puzzles || {}; P.solved = P.solved || {}; P.hinted = P.hinted || {}; P.best = P.best || {}; return P; }
  /* 기록 비교: 힌트 안 본 쪽 → 덜 틀린 쪽 → 빨리 푼 쪽이 이김. a가 더 좋으면 음수 */
  const cmp = (a, b) => (a.h - b.h) || (a.w - b.w) || (a.t - b.t);
  function record(id, r) {
    const P = rec(), old = P.best[id], better = !old || cmp(r, old) < 0;
    P.solved[id] = true; if (better) P.best[id] = r;
    if (P.best[id].h) P.hinted[id] = true; else delete P.hinted[id];
    MJ.Store.save(); share();
    return { better, best: P.best[id] };
  }
  const fmtT = t => t >= 60 ? `${Math.floor(t / 60)}분 ${t % 60}초` : `${t}초`;
  const fmt = r => r ? `${r.h ? '💡힌트 · ' : ''}오답 ${r.w}번 · ${fmtT(r.t)}` : '';
  /* 친구 기록: 멀티 방에 연결되면 서로 자동으로 주고받음 (서버 없음) */
  function recMsg() { const P = rec(); return { t: 'pzrec', nick: (MJ.Store.get().profile || {}).nick || '친구', best: P.best }; }
  function share() { try { if (MJ.Net && MJ.Net.connected()) MJ.Net.send(recMsg()); } catch (e) {} }
  function receive(d) {
    if (!d || typeof d.best !== 'object') return;
    const P = rec(), best = {};
    Object.keys(d.best).slice(0, 300).forEach(k => { const r = d.best[k]; if (r && byId(k)) best[k] = { w: +r.w || 0, h: r.h ? 1 : 0, t: Math.max(0, Math.round(+r.t || 0)) }; });
    P.friend = { nick: String(d.nick || '친구').slice(0, 12), best, at: Date.now() };
    MJ.Store.save(); menuText();
  }
  function versus(id) {   // 이 문제의 나 vs 친구
    const P = rec(), me = P.best[id], fr = P.friend && P.friend.best[id];
    if (!P.friend) return null;
    const nick = P.friend.nick;
    if (!fr) return `${nick}님은 아직 안 풀었어요`;
    if (!me) return `${nick}님 기록: ${fmt(fr)}`;
    const c = cmp(me, fr);
    return `${nick}님 기록: ${fmt(fr)} → ${c < 0 ? '내가 이겼어요! 🏆' : c > 0 ? `${nick}님이 앞서요 😤` : '무승부!'}`;
  }
  /* 오늘의 문제: 날짜로 정해져서 친구와 같은 문제 */
  function daily() {
    const d = new Date(), key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    let h = key; h = (h ^ (h >>> 7)) * 2654435761 >>> 0; h ^= h >>> 13;
    return { p: MJ.PUZZLES[(h >>> 0) % MJ.PUZZLES.length], /* v4.31: 음수가 되는 날 문제를 못 찾던 오류 */ label: `${d.getMonth() + 1}월 ${d.getDate()}일` };
  }
  function menuText() {
    const el = document.querySelector('[data-act="puzzle"] small'); if (!el || !MJ.PUZZLES) return;
    const D = daily(), P = rec(), n = Object.keys(P.solved).length;
    el.textContent = `오늘의 문제 ${MJ.PUZZLES.indexOf(D.p) + 1}${P.solved[D.p.id] ? ' ✅' : ''} · 푼 문제 ${n}/${MJ.PUZZLES.length}`;
  }
  document.addEventListener('DOMContentLoaded', () => setTimeout(menuText, 500));
  function start(id, demo) {
    const p = byId(id); if (!p) return;
    MJ.Game.start({ mode: 'ai', mySide: 'cho', diff: 'normal', persona: 'balanced', myForm: '마상마상', oppForm: '마상마상', time: 0, puzzle: id, demo: !!demo });
  }
  return { board, byId, wins, stillWins, reply, hint, next, rec, start, record, recMsg, receive, share, versus, daily, menuText, fmt };
})();

MJ.PuzzleUI = (function () {
  const LV = [{ n: 1, name: '1수 외통', sub: '입문 · 한 수로 끝내기' }, { n: 2, name: '2수 외통', sub: '중급 · 장군 두 번' }, { n: 3, name: '3수 외통', sub: '고급 · 장군 세 번' }, { n: 4, name: '4수 외통', sub: '최고급 · 장군 네 번' }];
  function mini(p, solved) {
    const c = document.createElement('canvas'), W = 54, H = 60; c.width = W * 2; c.height = H * 2; c.style.width = W + 'px'; c.style.height = H + 'px';
    const g = c.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#e9c98a'; g.fillRect(0, 0, W, H);
    const gx = c0 => 3 + c0 * (W - 6) / 8, gy = r => 3 + r * (H - 6) / 9;
    g.strokeStyle = 'rgba(80,50,20,.55)'; g.lineWidth = 0.6;
    for (let r = 0; r < 10; r++) { g.beginPath(); g.moveTo(gx(0), gy(r)); g.lineTo(gx(8), gy(r)); g.stroke(); }
    for (let c0 = 0; c0 < 9; c0++) { g.beginPath(); g.moveTo(gx(c0), gy(0)); g.lineTo(gx(c0), gy(9)); g.stroke(); }
    p.b.split(' ').forEach(t => { const i = +t.slice(2), r = Math.floor(i / 9), c0 = i % 9, cho = t[0] === 'c', k = t[1] === 'K';
      g.fillStyle = cho ? '#1fa463' : '#d8323c'; g.beginPath(); g.arc(gx(c0), gy(r), k ? 3.4 : 2.6, 0, 7); g.fill();
      if (k) { g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); } });
    if (solved) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H); }
    return c;
  }
  function open() {
    const rec = MJ.Puzzle.rec(), done = Object.keys(rec.solved).length;
    const node = document.createElement('div'); node.className = 'pz-list';
    const D = MJ.Puzzle.daily(), fr = rec.friend;
    const day = document.createElement('button'); day.className = 'pz-daily' + (rec.solved[D.p.id] ? ' ok' : '');
    day.appendChild(mini(D.p, false));
    const dt = document.createElement('div'); dt.innerHTML = `<small>📅 ${D.label} 오늘의 문제</small><b>문제 ${MJ.PUZZLES.indexOf(D.p) + 1} · ${D.p.n}수 외통</b><span>${rec.solved[D.p.id] ? '✅ ' + MJ.Puzzle.fmt(rec.best[D.p.id]) : '아직 안 풀었어요'}</span>` + (MJ.Puzzle.versus(D.p.id) ? `<em>${MJ.Puzzle.versus(D.p.id)}</em>` : '');
    day.appendChild(dt); day.onclick = () => { MJ.UI.closeModal(); MJ.Puzzle.start(D.p.id); };
    node.appendChild(day);
    if (fr) {
      const mine = Object.keys(rec.best).length, theirs = Object.keys(fr.best).length;
      let w = 0, l = 0; Object.keys(rec.best).forEach(k => { const a = rec.best[k], b = fr.best[k]; if (!b) return; const c = (a.h - b.h) || (a.w - b.w) || (a.t - b.t); if (c < 0) w++; else if (c > 0) l++; });
      const vs = document.createElement('div'); vs.className = 'pz-vs'; vs.innerHTML = `<b>👥 나 ${mine}문제 · ${fr.nick} ${theirs}문제</b><span>같은 문제 기록 대결 ${w}승 ${l}패</span>`;
      node.appendChild(vs);
    } else { const hint = document.createElement('div'); hint.className = 'pz-vs off'; hint.textContent = '👥 친구와 멀티 방에 연결되면 묘수풀이 기록을 서로 주고받아 비교해요'; node.appendChild(hint); }
    LV.forEach(L => {
      const list = MJ.PUZZLES.filter(p => p.n === L.n); if (!list.length) return;
      const solvedN = list.filter(p => rec.solved[p.id]).length;
      const h = document.createElement('div'); h.className = 'pz-h'; h.innerHTML = `<b>${L.name}</b><small>${L.sub}</small><span>${solvedN} / ${list.length}</span>`;
      const grid = document.createElement('div'); grid.className = 'pz-grid';
      list.forEach(p => {
        const b = document.createElement('button'); b.className = 'pz-card' + (rec.solved[p.id] ? ' ok' : '');
        b.appendChild(mini(p, rec.solved[p.id]));
        const lab = document.createElement('span'); lab.textContent = (rec.solved[p.id] ? (rec.hinted[p.id] ? '💡 ' : '✅ ') : '') + '문제 ' + (MJ.PUZZLES.indexOf(p) + 1); b.appendChild(lab);
        if (fr && fr.best[p.id]) { const f = document.createElement('i'); f.className = 'pz-fr'; const a = rec.best[p.id], c = a ? ((a.h - fr.best[p.id].h) || (a.w - fr.best[p.id].w) || (a.t - fr.best[p.id].t)) : 1; f.textContent = c < 0 ? '🏆' : c > 0 ? '👤' : '🤝'; f.title = '친구 기록'; b.appendChild(f); }
        b.onclick = () => { MJ.UI.closeModal(); MJ.Puzzle.start(p.id); };
        grid.appendChild(b);
      });
      node.appendChild(h); node.appendChild(grid);
    });
    // 아직 안 푼 첫 문제로 바로 가기
    const firstUn = MJ.PUZZLES.find(p => !rec.solved[p.id]);
    MJ.UI.modal({
      cls: 'puzzles', title: '🧩 묘수풀이',
      text: `초(아래)로 먼저 두어 정해진 수 안에 한의 궁을 외통으로 잡으세요. 푼 문제 ${done} / ${MJ.PUZZLES.length}`,
      node,
      buttons: [firstUn ? { label: `▶ 이어서 풀기 (문제 ${MJ.PUZZLES.indexOf(firstUn) + 1})`, cls: 'primary', fn: () => MJ.Puzzle.start(firstUn.id) } : { label: '🎉 모두 풀었어요!', cls: 'primary' }, { label: '닫기' }],
    });
  }
  return { open };
})();
