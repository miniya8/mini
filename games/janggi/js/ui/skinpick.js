/* =========================================================
 * v4.20 기물 스킨 고르기 창 (대국 시작 전 · 결과 창에서 다음 판용)
 *  - 세로 격자 목록이라 마지막 스킨까지 위아래로 밀어 끝까지 볼 수 있음 (아래쪽 여백·안전 영역 포함)
 *  - MJ.SkinPick.open({ sides:['cho','han'], focus:'cho', okLabel:'대국 시작', onDone(){} , cancel:true })
 * ========================================================= */
/* v4.31 스킨에 짝지어진 왕: '<스킨id>-king' 또는 skin 필드가 같은 왕 (지운 왕은 제외) */
MJ.kingForSkin = function (id) {
  const R = MJ.Registry, ok = k => k && !k.hidden;
  const k = R.get('king', id + '-king'); if (ok(k)) return k;
  return R.list('king', x => x.skin === id && !x.hidden)[0] || null;
};
/* 진영 기물을 한 스킨으로 바꾸고, 그 스킨의 왕이 있으면 궁도 같이 바꿈 */
MJ.applySkinSide = function (L, sd, id) {
  MJ.CONFIG.skinnableTypes.forEach(t => { L.skins[sd][t] = id; });
  const k = MJ.kingForSkin(id); if (k) L.kings[sd] = k.id;
  return k;
};
MJ.SkinPick = (function () {
  let box = null;
  const L = () => MJ.Store.get().loadout;
  const curOf = sd => { const c = {}; MJ.CONFIG.skinnableTypes.forEach(t => { const id = L().skins[sd][t]; c[id] = (c[id] || 0) + 1; }); return Object.keys(c).sort((a, z) => c[z] - c[a])[0]; };
  let blocked = null, blockedBy = '', redraw = null;
  function close() { if (box) { box.remove(); box = null; } redraw = null; }
  /* v4.47 멀티: 상대가 고른 스킨은 막음 */
  function setBlocked(id, by) { blocked = id || null; blockedBy = by || '상대'; if (redraw) redraw(); }
  function refresh() { if (redraw) redraw(); }
  const isOpen = () => !!box;
  /* v4.25 멀티: 상대 상태(꾸미는 중 / 준비 완료) 표시 바꾸기 */
  function setStatus(html) { const n = box && box.querySelector('.skpk-opp'); if (n) n.innerHTML = html; }
  function open(o) {
    o = o || {}; close(); blocked = o.blocked || null; blockedBy = o.blockedBy || '상대';
    const sides = o.sides || ['cho', 'han'];
    let side = o.focus && sides.includes(o.focus) ? o.focus : sides[0];
    box = document.createElement('div'); box.className = 'skpk';
    box.innerHTML = '<div class="skpk-win"><div class="skpk-head"><b>♟️ 기물 스킨 고르기</b><small>카드를 누르면 그 진영 기물과 궁(왕)이 그 스킨으로 바뀌어요</small></div>'
      + '<div class="skpk-tabs"></div><div class="skpk-grid"></div><div class="skpk-foot"></div></div>';
    document.body.appendChild(box);
    const tabs = box.querySelector('.skpk-tabs'), grid = box.querySelector('.skpk-grid'), foot = box.querySelector('.skpk-foot');
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target._draw) { e.target._draw(); io.unobserve(e.target); } }), { root: grid, rootMargin: '200px 0px' }) : null;
    const cvs = [];
    function drawTabs() {
      tabs.innerHTML = '';
      tabs.style.display = sides.length > 1 ? '' : 'none';
      sides.forEach(sd => {
        const t = document.createElement('button'); t.className = 'skpk-tab' + (sd === side ? ' on' : '');
        const sk = MJ.Registry.get('skin', curOf(sd));
        const kg = MJ.Registry.get('king', L().kings[sd]);
        t.innerHTML = `<b>${MJ.CONFIG.sides[sd].name}</b><small>${sk ? sk.name : '-'}${kg ? ' · 👑 ' + kg.name : ''}</small>`;
        t.style.setProperty('--sc', MJ.CONFIG.sides[sd].aura || MJ.CONFIG.sides[sd].color);
        t.onclick = () => { if (side === sd) return; side = sd; MJ.Audio.sfx('button'); drawTabs(); drawGrid(); };
        tabs.appendChild(t);
      });
    }
    function drawGrid() {
      grid.innerHTML = ''; cvs.length = 0;
      const cur = curOf(side);
      const list = MJ.Registry.list('skin', s => !s.types && !s.hidden).sort((a, z) => (z.sprite ? 1 : 0) - (a.sprite ? 1 : 0));
      list.forEach(sk => {
        const blk = sk.id === blocked;
        const c = document.createElement('button'); c.className = 'skpk-card' + (sk.id === cur ? ' on' : '') + (blk ? ' blk' : '');
        const cv = document.createElement('canvas'); cv.width = cv.height = 120;
        const nm = document.createElement('b'); nm.textContent = sk.name;
        c.appendChild(cv); c.appendChild(nm);
        if (sk.sprite) { const tg = document.createElement('i'); tg.textContent = '🎬'; c.appendChild(tg); }
        if (blk) { const bl = document.createElement('em'); bl.className = 'skpk-blk'; bl.textContent = blockedBy + ' 선택'; c.appendChild(bl); }
        const piece = { s: side, t: 'H' };
        cv._draw = () => { try { MJ.UI.thumbPiece(cv, piece, sk); } catch (e) {} };
        cvs.push(cv); if (io) io.observe(cv); else cv._draw();
        c.onclick = () => {
          if (sk.id === blocked) { MJ.Audio.sfx('button'); MJ.UI.toast(`${blockedBy}님이 고른 스킨이에요. 다른 스킨을 골라 주세요`, 2200); return; }
          (o.bothSides ? ['cho', 'han'] : [side]).forEach(sd => MJ.applySkinSide(L(), sd, sk.id));
          MJ.Store.save(); MJ.emit && MJ.emit('loadout');
          try { MJ.Assets.preloadLoadout(L()); } catch (e) {}
          grid.querySelectorAll('.skpk-card').forEach(x => x.classList.remove('on')); c.classList.add('on');
          MJ.Audio.sfx('select'); drawTabs();
          o.onPick && o.onPick(sk, side);
        };
        grid.appendChild(c);
      });
      // 지금 쓰는 스킨이 보이게
      setTimeout(() => { const on = grid.querySelector('.skpk-card.on'); if (on) grid.scrollTop = on.offsetTop - grid.clientHeight / 2 + on.clientHeight / 2; }, 30);
    }
    // 시트가 오면 보이는 카드만 다시 그림
    MJ.Assets.onLoad(() => { if (!box || !grid.isConnected) return; const r = grid.getBoundingClientRect();
      cvs.forEach(cv => { const q = cv.getBoundingClientRect(); if (q.bottom > r.top - 200 && q.top < r.bottom + 200) cv._draw(); }); });
    const rnd = document.createElement('button'); rnd.className = 'btn skpk-rnd'; rnd.textContent = '🎲 랜덤';
    rnd.onclick = () => { const all = MJ.Registry.list('skin', s => !s.types && !s.hidden && s.sprite && s.id !== blocked); const sk = all[(Math.random() * all.length) | 0];
      (o.bothSides ? ['cho', 'han'] : [side]).forEach(sd => MJ.applySkinSide(L(), sd, sk.id)); MJ.Store.save(); MJ.emit && MJ.emit('loadout'); MJ.Audio.sfx('select'); drawTabs(); drawGrid(); o.onPick && o.onPick(sk, side); };
    foot.appendChild(rnd);
    if (o.cancel) { const cb = document.createElement('button'); cb.className = 'btn skpk-no'; cb.textContent = '취소'; cb.onclick = () => { MJ.Audio.sfx('button'); close(); o.onCancel && o.onCancel(); }; foot.appendChild(cb); }
    const ok = document.createElement('button'); ok.className = 'btn primary skpk-ok'; ok.textContent = o.okLabel || '완료';
    let tmr = 0;
    ok.onclick = () => { clearInterval(tmr); MJ.Audio.sfx('button'); close(); o.onDone && o.onDone(); };
    foot.appendChild(ok);
    if (o.note) { const n = document.createElement('small'); n.className = 'skpk-note'; n.textContent = o.note; box.querySelector('.skpk-head').appendChild(n); }
    if (o.status) { const n = document.createElement('div'); n.className = 'skpk-opp'; n.innerHTML = o.status; box.querySelector('.skpk-head').appendChild(n); }
    if (o.timer) {   // v4.22: 멀티 대전 — 정해진 시간이 지나면 자동으로 준비 완료
      let left = o.timer; const lab = ok.textContent;
      const upd = () => { ok.textContent = `${lab} (${left})`; };
      upd(); tmr = setInterval(() => { if (!box) { clearInterval(tmr); return; } left--; if (left <= 0) ok.onclick(); else upd(); }, 1000);
    }
    redraw = () => { if (box) { drawTabs(); drawGrid(); } };
    drawTabs(); drawGrid();
  }
  return { open, close, isOpen, setStatus, setBlocked, refresh };
})();
