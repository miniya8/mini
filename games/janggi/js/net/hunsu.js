/* =========================================================
 * v4.62 훈수 (멀티 대전)
 *  - 상대가 둔 직후 '훈수'를 누르면 상대에게 물어봄 → 수락하면 방금 둔 상대 수가 물려지고, 훈수 두는 쪽이 판 위에 그림을 그림
 *  - 도구: 길(교차점에 착 붙는 화살표) · 펜 · 동그라미 · 엑스 · 스티커 / 색 4가지 / 하나 지우기 · 모두 지우기 · 끝
 *  - 상대가 다시 두면 그림이 사라지고 끝남. 좌표는 판 기준(열·행)이라 뒤집힌 화면에서도 같은 자리에 보임
 *  - v4.71 한 팀(협동): 친구 차례에 누르면 묻지 않고 바로 그려 줌(물리기 없음), 내 차례에 누르면 친구에게 훈수를 부탁함
 *  - 메시지: hs-go {ply} · hs-ask · hs-req {ply} · hs-ok {ply} · hs-no {why} · hs-d {op:'set'|'del'|'clear', o} · hs-end
 * ========================================================= */
MJ.Hunsu = (function () {
  const COL = ['#ff3b4e', '#ffd21f', '#28e07a', '#3aa0ff'], STK = ['❗', '❓', '👍', '💀', '🔥', '🤦'];
  const TOOLS = [['p', '➡️', '길'], ['f', '✏️', '펜'], ['o', '⭕', '동그라미'], ['x', '❌', '엑스'], ['s', '❗', '스티커']];
  let S = null, ask = 0, cv = null, bar = null, tag = null, raf = 0;
  const G = () => MJ.Game.state(), rd = () => MJ.Game.rd(), send = m => MJ.Net.send(m), sfx = k => { try { MJ.Audio.sfx(k); } catch (e) {} };
  const nick = () => { const s = G(); if (s && s.coop) return s.coop.friend || '친구'; return (s && s.nicks && s.nicks[MJ.other(s.mySide)]) || '상대'; };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), idx = (r, c) => r * 9 + c;
  const lastBy = who => { const s = G(), h = s && s.history[s.history.length - 1]; return !!h && h.side === who; };

  /* 판 좌표(열 u, 행 v) ↔ 화면 */
  const X = u => { const c = cl(Math.floor(u), 0, 7), a = rd().toXY(idx(0, c))[0], b = rd().toXY(idx(0, c + 1))[0]; return a + (b - a) * (u - c); };
  const Y = v => { const r = cl(Math.floor(v), 0, 8), a = rd().toXY(idx(r, 0))[1], b = rd().toXY(idx(r + 1, 0))[1]; return a + (b - a) * (v - r); };
  function inv(px, py) {
    const f = (n, at, p) => { const up = at(n) > at(0); let k = 0; for (let i = 0; i < n; i++) if (up ? p >= at(i) : p <= at(i)) k = i; return k + (p - at(k)) / (at(k + 1) - at(k)); };
    return [cl(f(8, i => rd().toXY(idx(0, i))[0], px), -0.45, 8.45), cl(f(9, i => rd().toXY(idx(i, 0))[1], py), -0.45, 9.45)];
  }
  const r2 = v => Math.round(v * 100) / 100;

  /* 한 팀: 우리 팀 차례 중 누구 차례인지 */
  const teamTurn = s => (s.over || s.turn !== s.mySide ? '' : s.history.filter(h => h.side === s.mySide && (h.m || h.pass)).length % 2 === s.coop.me ? 'me' : 'friend');
  const newer = (min) => { const v = String((MJ.Lobby.oppVer && MJ.Lobby.oppVer()) || '0').split('.').map(Number); return v[0] > 4 || (v[0] === 4 && v[1] >= min); };
  let asked = 0;
  function pressCoop(s) {
    if (S) { if (S.role === 'draw') finish(); else { send({ t: 'hs-end' }); stop(); MJ.UI.toast('훈수를 그만 받아요'); } return; }
    if (s.over || s.netLost) return;
    if (!newer(71)) { MJ.UI.toast(`${nick()}님 게임이 예전 버전이라 훈수를 쓸 수 없어요. 새로고침해 달라고 해 주세요`, 4000); return; }
    const w = teamTurn(s);
    if (!w) { MJ.UI.toast('AI가 두는 중이에요. 친구 차례에 눌러 주세요'); return; }
    if (rd().busy()) { MJ.UI.toast('잠깐만요, 움직임이 끝난 뒤에 눌러 주세요'); return; }
    if (w === 'me') { if (Date.now() - asked < 8000) { MJ.UI.toast('방금 부탁했어요. 조금만 기다려 주세요'); return; } asked = Date.now(); send({ t: 'hs-ask', ply: s.ply }); MJ.UI.toast(`${nick()}님에게 훈수를 부탁했어요`, 2600); sfx('select'); return; }
    send({ t: 'hs-go', ply: s.ply }); begin('draw');
  }
  /* ---------- 요청 ---------- */
  function press() {
    const s = G(); if (!s || s.mode !== 'online') { MJ.UI.toast('훈수는 멀티 대전에서 쓸 수 있어요'); return; }
    if (s.coop) { pressCoop(s); return; }
    if (S) { if (S.role === 'draw') finish(); else { send({ t: 'hs-end' }); stop(); MJ.UI.toast('훈수를 그만 받아요'); } return; }
    if (s.over || s.netLost) return;
    if (ask) { MJ.UI.toast('상대의 대답을 기다리는 중이에요…'); return; }
    const v = String((MJ.Lobby.oppVer && MJ.Lobby.oppVer()) || '0').split('.').map(Number);
    if (!(v[0] > 4 || (v[0] === 4 && v[1] >= 62))) { MJ.UI.toast(`${nick()}님 게임이 예전 버전이라 훈수를 쓸 수 없어요. 새로고침해 달라고 해 주세요`, 4000); return; }
    if (s.turn !== s.mySide || !lastBy(MJ.other(s.mySide))) { MJ.UI.toast('상대가 방금 둔 수에만 훈수를 둘 수 있어요'); return; }
    if (s.waitingUndo || s.thinking || rd().busy()) { MJ.UI.toast('잠깐만요, 움직임이 끝난 뒤에 눌러 주세요'); return; }
    const at = ask = Date.now(); s.waitingUndo = true; setTimeout(() => { if (ask === at) { ask = 0; s.waitingUndo = false; MJ.UI.toast('대답이 없어 그대로 진행해요'); } }, 40000); send({ t: 'hs-req', ply: s.ply }); MJ.UI.toast(`${nick()}님에게 훈수를 둬도 되는지 물어봤어요…`, 3500); sfx('select');
  }
  function gotReq(d) {
    const s = G(), no = why => send({ t: 'hs-no', why });
    if (!s || s.over || s.coop || S || d.ply !== s.ply || !lastBy(s.mySide)) return no('지금은 훈수를 둘 수 없어요');
    let done = false; const ans = f => () => { if (done) return; done = true; clearTimeout(to); f(); };
    const deny = ans(() => { no(''); }), to = setTimeout(() => { if (done) return; MJ.UI.closeIf('훈수 요청'); deny(); }, 25000);   // 대답이 없으면 거절로
    sfx('check');
    MJ.UI.modal({ title: '🧓 훈수 요청', text: `${nick()}님이 훈수를 두고 싶대요.\n수락하면 방금 둔 수가 물려지고, 상대가 판에 그림으로 길을 알려 줘요.`,
      buttons: [{ label: '수락', cls: 'primary', fn: ans(() => {
        const q = G(); if (q !== s || q.over || d.ply !== q.ply || !lastBy(q.mySide)) return no('이미 다음 수로 넘어갔어요');
        q.waitingUndo = false; send({ t: 'hs-ok', ply: q.ply }); MJ.Game.popPly(1); begin('see');
      }) }, { label: '거절', fn: deny }] });
  }
  function msg(d) {
    const s = G(); if (!s) return;
    if (d.t === 'hs-go') { if (s.coop && d.ply === s.ply && teamTurn(s) === 'me') begin('see'); else send({ t: 'hs-end' }); }
    else if (d.t === 'hs-ask') { if (s.coop && d.ply === s.ply && teamTurn(s) === 'friend') { sfx('check'); MJ.UI.toast(`🧓 ${nick()}님이 훈수를 부탁했어요! 아래 ‘훈수’를 눌러 그려 주세요`, 4500); const b = document.querySelector('[data-act="hunsu"]'); if (b) { b.classList.add('hs-call'); setTimeout(() => b.classList.remove('hs-call'), 6000); } } }
    else if (d.t === 'hs-req') gotReq(d);
    else if (d.t === 'hs-no') { if (ask) { ask = 0; s.waitingUndo = false; MJ.UI.toast(d.why || `${nick()}님이 훈수를 거절했어요 😤`, 3000); sfx('invalid'); } }
    else if (d.t === 'hs-ok') { ask = 0; s.waitingUndo = false; if (d.ply === s.ply && lastBy(MJ.other(s.mySide))) { MJ.Game.popPly(1); begin('draw'); } }
    else if (d.t === 'hs-end') { if (S) { const r = S.role; stop(); MJ.UI.toast(r === 'draw' ? `${nick()}님이 훈수를 그만 받아요` : '훈수가 끝났어요. 이제 두세요!', 2600); } }
    else if (d.t === 'hs-d' && S && S.role === 'see') {
      if (d.op === 'clear') S.obj = []; else if (d.op === 'del') S.obj = S.obj.filter(o => o.id !== d.id);
      else if (d.o && typeof d.o === 'object') { const o = clean(d.o); if (!o) return; const i = S.obj.findIndex(q => q.id === o.id); if (i >= 0) { o.t0 = S.obj[i].t0; S.obj[i] = o; } else { o.t0 = performance.now(); S.obj.push(o); sfx('select'); if (S.obj.length > 80) S.obj.shift(); } }
    }
  }
  /* 받은 그림 값 정리 */
  function clean(o) {
    const n = (v, a, b) => (Number.isFinite(+v) ? cl(+v, a, b) : 0);
    if (!TOOLS.some(t => t[0] === o.k)) return null;
    return { id: n(o.id, 0, 1e9), k: o.k, c: n(o.c, 0, 3) | 0, e: n(o.e, 0, STK.length - 1) | 0, p: (Array.isArray(o.p) ? o.p : []).slice(0, 400).map(q => [n(q && q[0], -1, 9), n(q && q[1], -1, 10)]) };
  }

  /* ---------- 시작 · 끝 ---------- */
  function begin(role) {
    stop(); const s = G(), wrap = document.querySelector('#scr-game .board-wrap'); if (!wrap) return;
    S = { role, st: s, ply: s.ply, obj: [], tool: 'p', c: 0, e: 0, n: 1, cur: null };
    cv = document.createElement('canvas'); cv.className = 'hs-cv ' + role; wrap.appendChild(cv);
    tag = document.createElement('div'); tag.className = 'hs-tag ' + role; tag.textContent = role === 'draw' ? '🧓 훈수 두는 중' : `🧓 ${nick()}님의 훈수`; wrap.appendChild(tag);
    if (role === 'draw') { makeBar(); bind(); MJ.UI.toast('판에 손가락으로 길을 그려 주세요!', 2800); }
    else MJ.UI.toast(s.coop ? '친구가 판에 길을 그려 줘요. 두면 그림이 사라져요' : '훈수를 보고 다시 두세요. 두면 그림이 사라져요', 3200);
    sfx('skill'); document.getElementById('scr-game').classList.add(role === 'draw' ? 'hs-draw' : 'hs-see'); loop();
  }
  function stop() {
    if (ask && !S) return;
    S = null; cancelAnimationFrame(raf); raf = 0; [cv, bar, tag].forEach(e => e && e.remove()); cv = bar = tag = null;
    const g = document.getElementById('scr-game'); if (g) g.classList.remove('hs-draw', 'hs-see');
  }
  function reset() { ask = 0; stop(); }
  function finish() { send({ t: 'hs-end' }); stop(); MJ.UI.toast(`훈수를 마쳤어요. ${nick()}님이 둘 차례예요`); }
  /* game.js 가 차례가 바뀔 때마다 부름 */
  function turn(s) { if (S && (s !== S.st || s.over || s.ply !== S.ply)) stop(); if (ask && Date.now() - ask > 300 && s && (s.over || s.turn !== s.mySide)) { ask = 0; s.waitingUndo = false; } }

  /* ---------- 도구 막대 (판 아래 버튼 줄 자리) ---------- */
  function makeBar() {
    bar = document.createElement('div'); bar.className = 'hs-bar';
    const add = (cls, html, fn, name) => { const b = document.createElement('button'); b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', name); b.onclick = () => { sfx('button'); fn(b); paintBar(); }; bar.appendChild(b); return b; };
    TOOLS.forEach(([k, i, n]) => { const b = add('hs-t', `<i>${i}</i><small>${n}</small>`, () => { if (k === 's' && S.tool === 's') S.e = (S.e + 1) % STK.length; S.tool = k; }, n); b.dataset.k = k; });
    COL.forEach((c, i) => { const b = add('hs-c', '', () => { S.c = i; }, '색 ' + (i + 1)); b.style.background = c; b.dataset.c = i; });
    add('hs-t', '<i>↩️</i><small>하나 지움</small>', () => { const o = S.obj.pop(); if (o) send({ t: 'hs-d', op: 'del', id: o.id }); }, '하나 지우기');
    add('hs-t', '<i>🧹</i><small>다 지움</small>', () => { S.obj = []; send({ t: 'hs-d', op: 'clear' }); }, '모두 지우기');
    add('hs-t end', '<i>✅</i><small>끝</small>', () => finish(), '훈수 끝내기');
    const at = document.querySelector('#scr-game .sp-actions'); at.parentNode.insertBefore(bar, at); paintBar();
  }
  function paintBar() { if (!bar || !S) return; bar.querySelectorAll('[data-k]').forEach(b => { b.classList.toggle('on', b.dataset.k === S.tool); if (b.dataset.k === 's') b.querySelector('i').textContent = STK[S.e]; }); bar.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', +b.dataset.c === S.c)); }

  /* ---------- 그리기 입력 ---------- */
  function bind() {
    const at = e => { const r = cv.getBoundingClientRect(); return inv((e.clientX - r.left) * cv.clientWidth / r.width, (e.clientY - r.top) * cv.clientHeight / r.height); };
    const snap = p => [cl(Math.round(p[0]), 0, 8), cl(Math.round(p[1]), 0, 9)];
    let sentAt = 0, tm = 0;
    const push = now => { clearTimeout(tm); const o = S && S.cur; if (!o) return; const go = () => { sentAt = Date.now(); send({ t: 'hs-d', op: 'set', o: { id: o.id, k: o.k, c: o.c, e: o.e, p: o.p.map(q => [r2(q[0]), r2(q[1])]) } }); }; if (now || Date.now() - sentAt > 70) go(); else tm = setTimeout(() => S && S.cur && go(), 70); };
    cv.addEventListener('pointerdown', e => {
      if (!S || S.cur) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      const p = at(e), o = { id: Date.now() % 1e9 * 1, k: S.tool, c: S.c, e: S.e, p: [S.tool === 'f' || S.tool === 's' ? p : snap(p)], t0: performance.now() }; S.cur = o; S.pid = e.pointerId; S.tip = p; S.obj.push(o); if (S.obj.length > 80) S.obj.shift(); push(true);
    });
    cv.addEventListener('pointermove', e => {
      if (!S || !S.cur || e.pointerId !== S.pid) return; const p = at(e), o = S.cur, l = o.p[o.p.length - 1]; S.tip = p;
      if (o.k === 'p') { const q = snap(p); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.36 && (q[0] !== l[0] || q[1] !== l[1])) { const b = o.p[o.p.length - 2]; if (b && b[0] === q[0] && b[1] === q[1]) o.p.pop(); else o.p.push(q); merge(o.p); sfx('select'); push(); } }
      else if (o.k === 'f') { if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.08 && o.p.length < 380) { o.p.push(p); push(); } }
      else { o.p[0] = o.k === 's' ? p : snap(p); push(); }
    });
    const up = e => {
      if (!S || !S.cur || e.pointerId !== S.pid) return; const o = S.cur;
      if (o.k === 'p' && o.p.length < 2) o.k = 'o';   // 콕 찍기만 하면 동그라미
      push(true); S.cur = null; sfx('move');
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  /* 한 방향으로 곧게 이어진 점은 하나로 합침 */
  function merge(p) { while (p.length > 2) { const [a, b, c] = p.slice(-3), d1 = [b[0] - a[0], b[1] - a[1]], d2 = [c[0] - b[0], c[1] - b[1]]; if (d1[0] * d2[1] === d1[1] * d2[0] && d1[0] * d2[0] + d1[1] * d2[1] > 0) p.splice(-2, 1); else break; } }

  /* ---------- 화면에 그림 ---------- */
  function loop() {
    if (!S || !cv || !cv.isConnected) return; const s = G();
    if (s !== S.st || s.over || s.ply !== S.ply) { stop(); return; }
    paint(performance.now()); raf = requestAnimationFrame(loop);
  }
  function paint(now) {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!w) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const g = cv.getContext('2d'), z = rd().cell(); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
    S.obj.forEach(o => {
      const col = COL[o.c], P = o.p.map(q => [X(q[0]), Y(q[1])]), a = Math.min(1, (now - o.t0) / 220), pop = a < 1 ? 0.5 + a * 0.5 + Math.sin(a * Math.PI) * 0.35 : 1; if (!P.length) return;
      g.save();
      if (o.k === 'p' || o.k === 'f') {
        const live = o === S.cur, L = P.slice(); if (live && o.k === 'p') L.push([X(S.tip[0]), Y(S.tip[1])]);
        if (L.length < 2) { g.fillStyle = col; g.beginPath(); g.arc(L[0][0], L[0][1], z * 0.12, 0, 7); g.fill(); g.restore(); return; }
        const line = () => { g.beginPath(); if (o.k === 'f' && L.length > 2) { g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length - 1; i++) g.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); g.lineTo(L[L.length - 1][0], L[L.length - 1][1]); } else L.forEach(q => g.lineTo(q[0], q[1])); };
        const wd = z * (o.k === 'p' ? 0.13 : 0.1);
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = wd + 4; line(); g.stroke(); g.strokeStyle = col; g.lineWidth = wd; g.shadowColor = col; g.shadowBlur = 9; line(); g.stroke(); g.shadowBlur = 0;
        if (o.k === 'p') {
          g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = wd * 0.4; g.setLineDash([z * 0.12, z * 0.34]); g.lineDashOffset = -now * z * 0.0011; line(); g.stroke(); g.setLineDash([]);   // 길을 따라 흐르는 빛
          const e = L[L.length - 1], b = L[L.length - 2], an = Math.atan2(e[1] - b[1], e[0] - b[0]), r = z * 0.3; g.translate(e[0], e[1]); g.rotate(an); g.beginPath(); g.moveTo(r * 0.75, 0); g.lineTo(-r * 0.6, -r * 0.75); g.lineTo(-r * 0.2, 0); g.lineTo(-r * 0.6, r * 0.75); g.closePath(); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.6)'; g.stroke(); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke();
          g.setTransform(d, 0, 0, d, 0, 0); g.beginPath(); g.arc(P[0][0], P[0][1], z * (0.47 + Math.sin(now * 0.006) * 0.03), 0, 7); g.lineWidth = 3; g.strokeStyle = col; g.stroke();
        }
      } else {
        g.translate(P[0][0], P[0][1]); const beat = pop * (1 + Math.sin(now * 0.007) * 0.05); g.scale(beat, beat); const r = z * 0.47;
        if (o.k === 's') { g.font = `${z * 0.8}px "Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillText(STK[o.e], 0, 0); }
        else { const sh = () => { g.beginPath(); if (o.k === 'o') g.arc(0, 0, r, 0, 7); else { const q = r * 0.72; g.moveTo(-q, -q); g.lineTo(q, q); g.moveTo(q, -q); g.lineTo(-q, q); } }; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = z * 0.12 + 4; sh(); g.stroke(); g.strokeStyle = col; g.lineWidth = z * 0.12; g.shadowColor = col; g.shadowBlur = 10; sh(); g.stroke(); }
      }
      g.restore();
    });
  }

  return { press, msg, stop, reset, turn, active: () => !!S || !!ask, session: () => S };
})();
