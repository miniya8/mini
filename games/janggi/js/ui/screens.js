/* =========================================================
 * 화면 UI — 메뉴 / 꾸미기 / 대국 준비 / 설정 + 공용 위젯
 * ========================================================= */

/* 간단한 이벤트 버스 */
(function () {
  const h = {};
  MJ.on = (ev, fn) => { (h[ev] = h[ev] || []).push(fn); return () => { h[ev] = (h[ev] || []).filter(f => f !== fn); }; };
  MJ.emit = (ev, ...a) => { (h[ev] || []).forEach(fn => fn(...a)); };
})();

MJ.UI = (function () {
  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const store = () => MJ.Store.get();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = () => store().loadout;
  let history = ['title'];

  /* ---------------- 공용 ---------------- */
  function show(name, push = true) {
    if (MJ.Spectacle && arguments[0] !== 'game') MJ.Spectacle.stop();
    if (MJ.Scene) MJ.Scene.transit(name);   // v4.53 화면 전환
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'scr-' + name));
    if (name !== 'game' && MJ.Mood) MJ.Mood.stop();
    if (push && history[history.length - 1] !== name) history.push(name);
    requestAnimationFrame(() => MJ.emit('screen', name));
  }
  function back() {
    history.pop();
    const prev = history[history.length - 1] || 'menu';
    show(prev, false);
  }
  function current() { return history[history.length - 1]; }

  let toastT = null;
  function toast(msg, ms) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 1800);
  }
  function banner(txt, sub, glow, kind) {
    const b = $('#banner');
    b.classList.toggle('mate', kind === 'mate');
    b.classList.toggle('check', kind === 'check');
    b.classList.toggle('ingame', current() === 'game' && kind !== 'mate'); // 대국 중엔 위쪽에 작게 → 판을 가리지 않음
    b.querySelector('.txt').textContent = txt;
    b.querySelector('.sub').textContent = sub || '';
    b.querySelector('.sub').style.display = sub ? '' : 'none';
    b.style.setProperty('--glow', glow || '#ff3b3b');
    b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
  }
  function modal(o) {
    const m = $('#modal'), box = m.querySelector('.box');
    box.innerHTML = '';
    box.className = 'box' + (o.cls ? ' ' + o.cls : ''); if (MJ.Bgs) MJ.Bgs.modal(m, o.cls);
    if (o.hero && MJ.HeroArt) box.appendChild(MJ.HeroArt.result(o.hero)); else if (o.king) { const c = el('canvas'); c.width = 180; c.height = 180; MJ.PieceArt.portrait(c.getContext('2d'), 180, 180, o.king, o.side); box.appendChild(c); }
    if (o.title && !o.hero) box.appendChild(el('h3', null, o.title));
    if (o.text) { const p = el('p'); p.textContent = o.text; box.appendChild(p); }
    if (o.html) box.appendChild(el('div', 'help', o.html));
    if (o.node) box.appendChild(o.node);
    const btns = el('div', 'btns');
    (o.buttons || [{ label: '확인' }]).forEach(b => {
      const x = el('button', 'btn ' + (b.cls || ''), b.label);
      x.onclick = () => { MJ.Audio.sfx('button'); if (!b.keep) closeModal(); b.fn && b.fn(); };
      btns.appendChild(x);
    });
    box.appendChild(btns);
    m.classList.add('show'); document.body.classList.add('modal-open');
  }
  function closeModal() { $('#modal').classList.remove('show'); document.body.classList.remove('modal-open'); }
  /* v4.86 지금 떠 있는 창이 그 제목일 때만 닫음 (늦게 온 자동 닫기가 다른 창을 닫지 않게) */
  function closeIf(t) { const h = $('#modal.show .box h3'); if (h && h.textContent.includes(t)) closeModal(); }
  function confirm(title, text, yes) {
    modal({ title, text, buttons: [{ label: '예', cls: 'primary', fn: yes }, { label: '아니요' }] });
  }

  /* 저장된 꾸미기(프리셋) 바로 고르기 — 대국 준비 화면·대국 종료 창에서 사용
   * onPick(k): 적용 후 불림. 저장된 프리셋이 없으면 null 반환 */
  function presetPicker(onPick) {
    const list = store().presets.map((P, k) => P ? { P, k } : null).filter(Boolean);
    if (!list.length) return null;
    const same = P => JSON.stringify(P.loadout) === JSON.stringify(L());
    const box = el('div', 'pp');
    box.appendChild(el('div', 'pp-h', '💾 저장된 꾸미기로'));
    const row = el('div', 'pp-row');
    list.forEach(({ P, k }) => {
      const kn = s => { const kk = MJ.Registry.get('king', P.loadout.kings && P.loadout.kings[s]); return kk ? kk.name : ''; };
      const sk = MJ.Registry.get('skin', P.loadout.skins && (P.loadout.skins.cho && P.loadout.skins.cho.R || P.loadout.skins.R));
      const b = el('button', 'pp-chip' + (same(P) ? ' on' : ''), `<b>${esc(P.name)}</b><small>${esc(kn('cho'))} · ${esc(kn('han'))}${sk ? ' · ' + esc(sk.name) : ''}</small>`);
      b.onclick = () => {
        if (!MJ.Store.loadPreset(k)) return;
        MJ.emit('loadout'); MJ.Assets.preloadLoadout(L());
        row.querySelectorAll('.pp-chip').forEach(x => x.classList.remove('on')); b.classList.add('on');
        MJ.Audio.sfx('button'); toast(`'${P.name}' 적용!`);
        onPick && onPick(k);
      };
      row.appendChild(b);
    });
    box.appendChild(row);
    return box;
  }

  /* 선택 버튼 묶음 */
  function seg(opts, value, onChange) {
    const s = el('div', 'seg');
    opts.forEach(o => {
      const b = el('button', (o.cls || '') + (o.v === value ? ' on' : ''), o.label);
      b.onclick = () => { s.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); MJ.Audio.sfx('button'); onChange(o.v); };
      s.appendChild(b);
    });
    return s;
  }
  function toggle(on, fn) {
    const t = el('button', 'toggle' + (on ? ' on' : ''));
    t.onclick = () => { t.classList.toggle('on'); fn(t.classList.contains('on')); };
    return t;
  }
  function slider(v, fn) {
    const r = el('input'); r.type = 'range'; r.min = 0; r.max = 1; r.step = 0.01; r.value = v;
    r.oninput = () => fn(parseFloat(r.value)); return r;
  }

  /* 썸네일 그리기 */
  function thumbBoard(c, B) {
    const g = c.getContext('2d'), w = c.width, h = c.height;
    const im = MJ.Assets.img(B.image);
    if (im) g.drawImage(im, 0, 0, w, h);
    else (MJ.Terrain.textures[B.texture] || MJ.Terrain.textures.wood)(g, w, h, MJ.Terrain.seeded(7), B);
    g.strokeStyle = B.colors.line; g.lineWidth = 1.5;
    const cs = w / 5.2;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cs * 0.6, cs * 0.6 + i * cs); g.lineTo(w - cs * 0.6, cs * 0.6 + i * cs); g.stroke();
      g.beginPath(); g.moveTo(cs * 0.6 + i * cs, cs * 0.6); g.lineTo(cs * 0.6 + i * cs, h - cs * 0.6); g.stroke(); }
    if (B.deco && B.deco[0]) { g.font = `${w * 0.3}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(B.deco[0], w * 0.75, h * 0.75); }
  }
  /* 카드 썸네일은 한 번 그린 걸 작게 보관 → 시트를 메모리에서 놓아도 다시 안 불러옴 (꾸미기 화면 버벅임·메모리 폭증 방지) */
  const thumbMemo = new Map(), cardPics = new Map(), PieceTemp = (g, c, piece, skin) => MJ.PieceArt.draw(g, c.width / 2, c.height / 2, c.width * 0.38, piece, { skin, aura: false, noSprite: true });
  function cardPic(id) {   // 없는 스킨(그림을 아직 안 만든 새 스킨)은 null → 예전처럼 시트에서 그림
    const p = `assets/images/thumbs/${id}.webp`; if (!(MJ.FILELIST || {})[p]) return null; let T = cardPics.get(id); if (T) return T.bad ? null : T;
    T = { im: new Image(), ok: false, bad: false, want: [] }; cardPics.set(id, T); const end = () => { const w = T.want; T.want = []; w.forEach(q => { try { q[1](); } catch (e) { console.warn('thumb', e); } }); };
    T.im.onload = () => { T.ok = true; end(); }; T.im.onerror = () => { T.bad = true; end(); }; MJ.Preload.src(T.im, p); return T;
  }
  function thumbPiece(c, piece, skin, king, anim) {
    const g = c.getContext('2d');
    const sp = skin && skin.sprite ? MJ.spriteFor(skin.sprite, piece.s, piece.t) : null;
    const tk = !anim && skin ? [skin.id, piece.s, piece.t, king ? king.id : '', c.width, c.height, MJ.Style ? MJ.Style.ver() : 0].join('|') : null;
    if (tk && thumbMemo.has(tk)) { g.clearRect(0, 0, c.width, c.height); g.drawImage(thumbMemo.get(tk), 0, 0); return; }
    g.clearRect(0, 0, c.width, c.height);
    const done = () => {
      if (!tk) return;
      const m = document.createElement('canvas'); m.width = c.width; m.height = c.height; m.getContext('2d').drawImage(c, 0, 0);
      thumbMemo.set(tk, m); if (thumbMemo.size > 220) thumbMemo.delete(thumbMemo.keys().next().value);
    };
    /* v4.81 스킨마다 미리 만들어 둔 카드 그림(assets/images/thumbs, tools/thumbs_v481.py) → 큰 시트(한 장 10~19MB)를 안 풀고 바로 나옴 */
    if (sp && !anim && !king) {
      const T = cardPic(skin.id);
      if (T && T.ok) { const q = T.im.naturalWidth / 7; g.imageSmoothingQuality = 'high'; g.drawImage(T.im, 'KRCHEAP'.indexOf(piece.t) * q, piece.s === 'han' ? q : 0, q, q, 0, 0, c.width, c.height); done(); return; }
      if (T && !(MJ.Assets.status(sp.sheet) === 'ok')) { PieceTemp(g, c, piece, skin); if (!T.want.some(w => w[0] === c)) T.want.push([c, () => { if (!c._live || !c._live.last) thumbPiece(c, piece, skin); }]); return; }
    }
    // v4.47 휴대폰: 스킨 카드 그림을 기기에 저장해 두고 다시 씀 → 고르기 창을 열 때마다 스킨마다 큰 시트(수십 MB)를 풀지 않음
    const pk = tk && sp && MJ.LITE ? 'mjthumb|' + MJ.CONFIG.version + '|' + tk : null;
    if (pk && !thumbMemo.has(tk)) {
      let url = null; try { url = localStorage.getItem(pk); } catch (e) {}
      if (url) {
        const im = new Image(); im.onload = () => { const m = document.createElement('canvas'); m.width = c.width; m.height = c.height; m.getContext('2d').drawImage(im, 0, 0, c.width, c.height); thumbMemo.set(tk, m); g.clearRect(0, 0, c.width, c.height); g.drawImage(m, 0, 0); }; im.src = url;
        MJ.PieceArt.draw(g, c.width / 2, c.height / 2, c.width * 0.38, piece, { skin, king, aura: false, noSprite: true }); return;
      }
    }
    if (sp && !MJ.Assets.img(sp.sheet)) { MJ.PieceArt.draw(g, c.width / 2, c.height / 2, c.width * 0.38, piece, { skin, king, aura: false }); return; }   // 시트 오는 중: 임시 그림(보관 안 함)
    if (sp && MJ.Assets.img(sp.sheet)) {
      // 변신한 모습으로 크게 (칸 크기와 상관없이 캐릭터 키 기준)
      const r = c.width * 0.21;
      MJ.PieceArt.draw(g, c.width / 2, c.height / 2 + c.height * 0.03, r, piece, { skin, anim: anim || sp.thumb, noBadge: true });
      done();
      if (pk) try {   // 저장 (오래된 버전 것은 지움)
        for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('mjthumb|') && !k.startsWith('mjthumb|' + MJ.CONFIG.version + '|')) localStorage.removeItem(k); }
        localStorage.setItem(pk, c.toDataURL('image/webp', 0.86));
      } catch (e) {}
      return;
    }
    MJ.PieceArt.draw(g, c.width / 2, c.height / 2, c.width * 0.38, piece, { skin, king, aura: false });
    if (!skin || !skin.image || MJ.Assets.status(MJ.Assets.fill(skin.image, { side: piece.s, type: piece.t, id: skin.id })) !== 'loading') done();
  }
  function portraitInto(c, king, side, anim) { MJ.PieceArt.portrait(c.getContext('2d'), c.width, c.height, king, side, anim); }

  /* ---------- 움직이는 카드 미리보기: 화면에 보이는 카드만 (댄스) → 이동 → 공격 → 원거리 순으로 반복 ---------- */
  const live = new Set(); let liveRaf = 0;
  const liveIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { e.target._vis = e.isIntersecting; })) : null;
  function liveSeq(sp) {
    const A = sp.anims, q = [];
    if (A.dance) q.push(['dance', 2]);
    q.push(['move', 2], ['attack', 1]);
    if (A.ranged) q.push(['ranged', 1]); else if (A.ult) q.push(['ult', 1]);
    if (A.awake) q.push(['awake', 1]);   // v4.43 각성 동작도 미리보기
    return q.map(([an, k]) => [an, MJ.animDur(sp, an) * k, A[an].n]);
  }
  function liveCard(c, draw, sp) {
    if (!sp || store().settings.livePreview === false || c._on === false) return;
    c._live = { draw, sp, seq: liveSeq(sp), t0: performance.now() / 1000 - Math.random() * 3, last: '' };
    c._vis = !liveIO; if (liveIO) liveIO.observe(c);
    live.add(c);
    if (!liveRaf) liveRaf = requestAnimationFrame(liveTick);
  }
  function liveTick(now) {
    liveRaf = 0;
    const t = now / 1000;
    for (const c of live) {
      if (!c.isConnected) { live.delete(c); if (liveIO) liveIO.unobserve(c); continue; }
      if (!c._vis) continue;
      const L0 = c._live; if (!MJ.Assets.img(L0.sp.sheet)) continue;
      const tot = L0.seq.reduce((a, b) => a + b[1], 0) + 0.6;
      let e = (t - L0.t0) % tot, fr = null;
      for (const [an, d, n] of L0.seq) { if (e < d) { fr = [an, Math.floor(e * MJ.animFps(L0.sp, an)) % n]; break; } e -= d; }
      if (!fr) fr = ['move', 0];
      const key = fr.join(':');
      if (key === L0.last) continue;
      L0.last = key; L0.draw(fr);
    }
    if (live.size) liveRaf = requestAnimationFrame(liveTick);
  }

  /* ================= 메뉴 ================= */
  let menuRd = null;
  function initMenu() {
    menuRd = new MJ.Renderer($('#menuCanvas'), { particles: true, compact: true });
    menuRd.state.loadout = L();
    menuRd.state.board = MJ.Rules.createBoard('마상마상', '상마상마');
    refreshMenu();
  }
  function refreshMenu() {
    menuRd.state.loadout = L();
    menuRd.setBoardDef(MJ.Registry.get('board', L().board));
    menuRd.resize();
    ['cho', 'han'].forEach(s => {
      const k = MJ.Registry.get('king', L().kings[s]);
      const id = s === 'cho' ? 'Cho' : 'Han';
      portraitInto($('#menuKing' + id), k, s);
      $("#menuKing" + id + "Name").textContent = k.name;
    });
    const st = store().stats, ms = store().multiStats;
    $('#menuNick').textContent = store().profile.nick;
    const nt = $('#menuNotice'), rs = store().resume;
    if (rs) {
      nt.className = 'notice resume'; nt.dataset.act = 'resume';
      const nx = `▶ 이어하기 — ${rs.setup.tower ? `AI 도전 탑 ${rs.setup.tower}층` : rs.setup.mode === 'ai' ? 'AI 대전' : '2인 대전'} ${rs.ply}수째`;
      if (nt.dataset.k !== nx || !nt.querySelector('.nt-end')) {   // 같은 내용이면 다시 만들지 않음 (누르는 사이에 단추가 바뀌면 '이어하기'가 눌림)
        nt.dataset.k = nx; nt.textContent = nx;
        const x = document.createElement('button'); x.type = 'button'; x.className = 'nt-end'; x.dataset.act = 'resume-end'; x.textContent = '종료'; nt.appendChild(x);
      }
    } else {
      nt.className = 'notice'; delete nt.dataset.act;
      nt.textContent = MJ.Festa ? MJ.Festa.greet() : '';
    }
    $('#menuStats').textContent = `멀티 ${ms.win}승 ${ms.lose}패 · AI ${st.win}승 ${st.lose}패`;
    titleRd && titleRd.setBoardDef(MJ.Registry.get('board', L().board));
    if (titleRd) titleRd.state.loadout = L();
  }
  MJ.on('bgm', t => { const n = $('#menuNow'); if (n) n.textContent = '🎵 ' + t.name; });
  MJ.on('bgm-list', list => { const n = $('#menuNow'); if (n && !list.length && !MJ.Audio.current()) n.textContent = ''; });

  /* 이미지 슬롯: data-slot="경로(확장자 없이)" → webp/png/jpg 중 있는 파일을 배경으로 */
  function slots() {
    document.querySelectorAll('[data-slot],[data-slot-logo]').forEach(node => {
      if (node.dataset.duo && !node._duo) {   // v4.55 가로·세로 그림 한 쌍: 지금 화면 방향의 그림만 불러옴 (돌리면 그때 다른 쪽)
        node._duo = true; const [w, t] = node.dataset.duo.split('|'), abs = p => `url("${new URL(p, location.href).href}")`, im = new Image();
        im.onload = () => { node.style.setProperty('--im-wide', abs(w)); node.style.setProperty('--im-tall', abs(t)); node.classList.add('has-img', 'wide-img', 'duo-img'); MJ.emit('resize'); };
        im.onerror = () => slotOf(node); im.src = innerWidth >= innerHeight ? w : t; return;
      }
      slotOf(node);
    });
  }
  function slotOf(node) {
    {
      // "a|b" → a 가 없으면 b 사용 (예: title_bg 가 없으면 main_bg)
      const bases = (node.dataset.slot || node.dataset.slotLogo).split('|');
      const exts = ['webp', 'png', 'jpg', 'gif'];
      const list = [];
      bases.forEach(b => exts.forEach(e => list.push(b + '.' + e)));
      const tryN = i => {
        if (i >= list.length) return;
        const im = new Image();
        im.onload = () => {
          node.classList.add('has-img');
          node.style.setProperty('--slot-img', `url("${new URL(list[i], location.href).href}")`);
          // 가로로 넓은 그림(예: 16:9)은 세로 화면에서 잘리지 않게: 흐린 배경 + 전체 그림
          if (node.dataset.slot && im.width > im.height * 1.05) {
            node.classList.add('wide-img');
            node.style.setProperty('--slot-ar', (im.width / im.height).toFixed(3));
          } else node.style.backgroundImage = `url("${list[i]}")`;
        };
        im.onerror = () => tryN(i + 1);
        im.src = list[i];
      };
      tryN(0);
    }
  }

  /* ================= 타이틀 ================= */
  let titleRd = null;
  function initTitle() {
    titleRd = new MJ.Renderer($('#titleCanvas'), { particles: true, compact: true });
    titleRd.state.loadout = L();
    titleRd.state.board = MJ.Rules.createBoard('상마상마', '마상마상');
    titleRd.setBoardDef(MJ.Registry.get('board', L().board));
    $('#titleVer').textContent = `v${MJ.CONFIG.version}`;
    // 타이틀에서 기물들이 가끔 변신 시연
    setInterval(() => {
      if (current() !== 'title') return;
      const B = titleRd.state.board, idxs = B.map((p, i) => (p ? i : -1)).filter(i => i >= 0);
      titleRd.demo(idxs[Math.floor(Math.random() * idxs.length)]);
    }, 1800);
  }

  function help() {
    modal({
      title: '📖 장기 규칙',
      html: `<b>목표</b> 상대 궁(왕)을 외통수로 몰면 승리. 초나라가 먼저 둡니다.<br>
        <b>궁·사</b> 궁성(X자 안) 안에서 선을 따라 한 칸.<br>
        <b>차</b> 직선으로 원하는 만큼. 궁성 대각선도 가능.<br>
        <b>포</b> 기물 하나를 뛰어넘어 이동·공격. 포끼리는 넘거나 잡을 수 없음.<br>
        <b>마</b> 직선 1칸 + 대각 1칸 (가는 길이 막히면 못 감).<br>
        <b>상</b> 직선 1칸 + 대각 2칸 (가는 길이 막히면 못 감).<br>
        <b>졸·병</b> 앞이나 옆으로 1칸. 상대 궁성 안에서는 대각선 앞으로도.<br>
        <b>장군</b> 왕이 공격받는 상태 — 반드시 피해야 합니다.<br>
        <b>한수쉼</b> 장군이 아닐 때 차례를 넘길 수 있습니다.<br>
        <b>반복 금지</b> 같은 판이 세 번 나오게 하는 수는 둘 수 없음 (빨간 X).<br>
        <b>점수</b> 차13 포7 마5 상3 사3 졸2, 한나라 덤 1.5 — ${MJ.CONFIG.moveLimit}수가 넘으면 점수로 판정.`,
      buttons: [{ label: '확인', cls: 'primary' }],
    });
  }
  function editNick() {
    const P = store().profile;
    const box = document.createElement('div');
    modal({
      title: '닉네임', text: '멀티 대전에서 상대에게 보이는 이름이에요 (최대 12자)',
      buttons: [{ label: '저장', cls: 'primary', fn: () => {
        const v = (document.getElementById('nickIn').value || '').replace(/[<>&"]/g, '').trim().slice(0, 12);
        if (v) { P.nick = v; MJ.Store.save(); refreshMenu(); toast('닉네임을 바꿨어요'); }
      } }, { label: '취소' }],
    });
    const inp = el('input', 'text-in'); inp.id = 'nickIn'; inp.value = P.nick; inp.maxLength = 12; inp.style.marginBottom = '12px';
    const mb = $('#modal .box'); mb.insertBefore(inp, mb.querySelector('.btns'));
    void box;
  }

  /* ================= 꾸미기 ================= */
  const C = { tab: 'board', side: 'cho', type: 'ALL' };
  let prevRd = null;
  function initCustom() {
    prevRd = new MJ.Renderer($('#previewCanvas'), { particles: true, compact: true });
    prevRd.state.loadout = L();
    prevRd.state.board = MJ.Rules.createBoard('마상마상', '마상마상');
    $('#customTabs').querySelectorAll('button').forEach(b => {
      b.onclick = () => { C.tab = b.dataset.tab; $('#customTabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); MJ.Audio.sfx('button'); renderCustom(); };
    });
  }
  function openCustom() {
    show('custom');
    prevRd.state.loadout = L();
    prevRd.setBoardDef(MJ.Registry.get('board', L().board));
    renderCustom();
  }
  function saveLoadout() { MJ.Store.save(); MJ.emit('loadout'); }


  /* 꾸미기 목록 묶음·검색·즐겨찾기 (스킨·왕·장기판 탭) */
  function favs(kind) { const S = store().settings; S.favs = S.favs || {}; S.favs[kind] = S.favs[kind] || []; return S.favs[kind]; }
  function starOn(cardEl, kind, id) {
    const F = favs(kind), b = el('span', 'fav-star' + (F.includes(id) ? ' on' : ''), F.includes(id) ? '★' : '☆');
    b.onclick = e => {
      e.stopPropagation(); const k = F.indexOf(id);
      if (k >= 0) F.splice(k, 1); else F.push(id);
      MJ.Store.save(); MJ.Audio.sfx('button');
      b.classList.toggle('on', F.includes(id)); b.textContent = F.includes(id) ? '★' : '☆';
    };
    cardEl.appendChild(b); return cardEl;
  }
  function filterBar(sub, kind, items, groups) {
    C.grp = C.grp || {}; C.q = C.q || {};
    const cur = C.grp[kind] || 'all', bar = el('div', 'cfilter');
    const chips = el('div', 'chips');
    [['all', '전체'], ['fav', '⭐ 즐겨찾기']].concat(groups).forEach(([v, n]) => {
      const b = el('button', v === cur ? 'on' : '', n);
      b.onclick = () => { C.grp[kind] = v; MJ.Audio.sfx('button'); renderCustom(); };
      chips.appendChild(b);
    });
    const q = el('input', 'csearch'); q.type = 'search'; q.placeholder = '🔍 이름으로 찾기'; q.value = C.q[kind] || '';
    let qt = null;
    q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => { C.q[kind] = q.value.trim(); renderCustom(); const n = document.querySelector('.csearch'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    bar.appendChild(q); bar.appendChild(chips); sub.appendChild(bar);
    const F = favs(kind), word = (C.q[kind] || '').toLowerCase();
    const g = groups.find(x => x[0] === cur);
    return items.filter(x => (cur === 'all' || (cur === 'fav' ? F.includes(x.id) : g && g[2](x)))
      && (!word || (x.name + ' ' + (x.desc || x.title || '')).toLowerCase().includes(word)))
      .sort((a, b) => (F.includes(b.id) ? 1 : 0) - (F.includes(a.id) ? 1 : 0));
  }

  function renderCustom() {
    const sub = $('#customSub'), grid = $('#customGrid');
    sub.innerHTML = ''; grid.innerHTML = '';
    grid.style.display = 'grid';
    prevRd.state.view = (C.tab === 'king' || C.tab === 'skin') ? C.side : 'cho';
    prevRd.resize();

    if (C.tab === 'king' || C.tab === 'skin') {
      sub.appendChild(seg([{ v: 'cho', label: '초나라', cls: 'cho' }, { v: 'han', label: '한나라', cls: 'han' }], C.side, v => { C.side = v; renderCustom(); }));
    }
    if (C.tab === 'skin') {
      const chips = el('div', 'chips');
      [['ALL', '전체 적용']].concat(MJ.CONFIG.skinnableTypes.map(t => [t, MJ.pieceName(C.side, t)])).forEach(([v, n]) => {
        const b = el('button', v === C.type ? 'on' : '', n);
        b.onclick = () => { C.type = v; MJ.Audio.sfx('button'); renderCustom(); };
        chips.appendChild(b);
      });
      sub.appendChild(chips);
      const tb = el('button', 'btn small gold-btn', '🎭 쇼케이스 극장에서 크게 보기');
      tb.onclick = () => MJ.Theater.open({ side: C.side, type: C.type === 'ALL' ? 'R' : C.type });
      sub.appendChild(tb);
    }

    if (C.tab === 'skill') { renderSkillTab(sub, grid); return; }
    if (C.tab === 'fx') { grid.style.display = 'block'; renderFxTab(sub, grid); return; }
    if (C.tab === 'preset') { grid.style.display = 'block'; renderPresetTab(sub, grid); return; }

    if (C.tab === 'board') {
      const boards = filterBar(sub, 'board', MJ.Registry.list('board'), [['img', '🖼️ 그림 판', B => !!B.image], ['plain', '🪵 기본 판', B => !B.image]]);
      // v4.25: 기본은 '매 판 랜덤' — 장기판을 직접 고르거나 프리셋을 불러오면 그 판으로 고정
      const rnd = MJ.Store.get().settings.boardRandom !== false;
      grid.appendChild(card('🎲 매 판 랜덤', '대국마다 장기판이 무작위로 바뀌어요 (기본)', rnd, c => {
        const g2 = c.getContext('2d'), w = c.width, h = c.height, gr = g2.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, '#3a2a6a'); gr.addColorStop(0.5, '#a0508a'); gr.addColorStop(1, '#e0a040'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h);
        g2.font = `${Math.round(h * 0.5)}px sans-serif`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('🎲', w / 2, h / 2);
      }, () => { MJ.Store.get().settings.boardRandom = true; MJ.Store.save(); MJ.Audio.sfx('select'); renderCustom(); toast('🎲 대국마다 장기판이 랜덤으로 나와요'); }, true));
      boards.forEach(B => {
        grid.appendChild(starOn(MJ.Admin.mark(card(B.name, B.desc, !rnd && B.id === L().board, c => thumbBoard(c, B), () => {
          L().board = B.id; MJ.Store.get().settings.boardRandom = false; prevRd.setBoardDef(B); saveLoadout(); renderCustom();
        }, MJ.Assets.status(B.image) === 'ok'), 'board', B.id), 'board', B.id));
      });
      if (!boards.length) grid.appendChild(el('div', 'hint-line', '조건에 맞는 장기판이 없어요'));
      const B = MJ.Registry.get('board', L().board);
      hint(`🖼️ 배경 이미지 경로: ${B.image || '(없음)'}`, B.image);
    }

    if (C.tab === 'king') {
      /* 기물 스킨과 세트인 왕은 세트 이름 표시 (같은 그림 폴더 · 같은 이름 · king.set) */
      const skinsAll = MJ.Registry.list('skin');
      const baseOf = x => x && x.sprite && x.sprite.base;
      const setName = k => {
        if (k.set) { const s = MJ.Registry.get('skin', k.set); return s ? s.name : k.set; }
        const kb = baseOf(k), stem = k.id.replace(/-king$/, '');
        const s = skinsAll.find(s => !s.hidden && ((kb && baseOf(s) === kb) || s.id === stem || s.id === stem + 's'));
        return s ? s.name : '';
      };
      const qb = el('button', 'btn small gold-btn', '✍️ 이 왕의 대사 직접 쓰기');
      qb.onclick = () => editQuotes(MJ.Registry.get('king', L().kings[C.side]));
      sub.appendChild(qb);
      const ks = filterBar(sub, 'king', MJ.Registry.list('king').sort((a, b) => score(b) - score(a)),
        [['special', '🌟 스페셜', k => !!k.special], ['set', '🎴 세트 왕', k => !!setName(k)], ['solo', '👑 단독 왕', k => !setName(k)]]);
      function score(k) { return (k.special ? 5 : 0) + (k.side === C.side ? 2 : k.side === 'any' ? 1 : 0); }
      ks.forEach(k => {
        const tag = setName(k) || (k.side === C.side ? '추천' : '');
        grid.appendChild(MJ.Admin.mark(card(`${k.name}`, k.title, L().kings[C.side] === k.id, c => { portraitInto(c, k, C.side); liveCard(c, fr => portraitInto(c, k, C.side, fr), k.sprite && !k.portrait ? MJ.spriteFor(k.sprite, C.side, 'K') : null); }, () => {
          L().kings[C.side] = k.id; saveLoadout(); renderCustom();
          setTimeout(() => prevRd.demo(MJ.Rules.findKing(prevRd.state.board, C.side)), 80);
          if (k.special && MJ.Special) MJ.Special.cutin({ king: k, side: C.side, text: '등장!', quote: (MJ.quotesOf(k, 'select') || [''])[0], entrance: true });
          toast(`${k.emoji || ''} ${k.name}: "${(MJ.quotesOf(k, 'select') || [''])[0]}"`);
        }, MJ.Assets.status(k.portrait) === 'ok', tag), 'king', k.id));
        starOn(grid.lastChild, 'king', k.id);
        if (k.special) grid.lastChild.classList.add('special');
      });
      const k = MJ.Registry.get('king', L().kings[C.side]);
      const kp = MJ.Assets.fill(k.portrait, { side: C.side });
      const kspr = k.sprite ? MJ.spriteFor(k.sprite, C.side, 'K') : null;
      hint(kspr ? `🤖 애니메이션 시트: ${kspr.sheet} · 초상: ${kp}`
        : `🖼️ 초상: ${kp || '-'}  ·  장기알: ${k.piece || '-'}`, kspr ? kspr.sheet : kp);
    }

    if (C.tab === 'skin') {
      const t = C.type;
      const all = MJ.Registry.list('skin', s => (t === 'ALL' ? !s.types : (!s.types || s.types.includes(t))));
      const tagSet = [...new Set(all.flatMap(s => s.tags || []))];
      const list = filterBar(sub, 'skin', all, [['anim', '🎬 애니 스킨', s => !!s.sprite]].concat(tagSet.map(tg => [tg, tg, s => (s.tags || []).includes(tg)])));
      const showType = t === 'ALL' ? 'H' : t;
      list.forEach(s => {
        const on = t === 'ALL'
          ? MJ.CONFIG.skinnableTypes.every(x => L().skins[C.side][x] === s.id)
          : L().skins[C.side][t] === s.id;
        const spr = s.sprite ? MJ.spriteFor(s.sprite, C.side, showType) : null;
        const path = spr ? spr.sheet : MJ.Assets.fill(s.image, { side: C.side, type: showType, id: s.id });
        grid.appendChild(MJ.Admin.mark(card(s.name, s.desc, on, c => { thumbPiece(c, { s: C.side, t: showType }, s); liveCard(c, fr => thumbPiece(c, { s: C.side, t: showType }, s, null, fr), spr); }, () => {
          if (t === 'ALL') { const kk = MJ.applySkinSide(L(), C.side, s.id); if (kk) toast('👑 궁도 ' + kk.name + ' 로 바꿨어요'); }   // v4.61 궁도 그 스킨의 왕으로
          else L().skins[C.side][t] = s.id;
          saveLoadout(); renderCustom();
          // 미리보기 판에서 해당 기물 변신 시연
          const B = prevRd.state.board;
          const idx = B.findIndex(p => p && p.s === C.side && p.t === showType);
          setTimeout(() => prevRd.demo(idx), 80);
        }, MJ.Assets.status(path) === 'ok', s.sprite ? '🎬 애니' : ''), 'skin', s.id));
        starOn(grid.lastChild, 'skin', s.id);
      });
      const curId = L().skins[C.side][t === 'ALL' ? 'R' : t];
      const cur = MJ.Registry.get('skin', curId);
      const cspr = cur && cur.sprite && t !== 'ALL' ? MJ.spriteFor(cur.sprite, C.side, t) : null;
      const pat = cur && cur.sprite ? (cspr ? cspr.sheet : (cur.sprite.sheet || (cur.sprite.base + '{side}_{type}.webp'))) : cur && cur.image;
      const p = MJ.Assets.fill(pat, { side: C.side, type: t === 'ALL' ? '{type}' : t, id: curId });
      hint(`${cur && cur.sprite ? '🎬 애니메이션 시트' : '🖼️ 기물 이미지'} 경로: ${p || '(없음)'}  — type: R C H E A P · 카드를 누르면 미리보기에서 시연`, null);
    }
  }


  /* ---------- ✨ 효과 탭: 판 분위기 · 이동 궤적 · 승리 연출 · 장기알 디자인 · 진영 색 ---------- */
  function renderFxTab(sub, box) {
    const ST = MJ.Style, Lo = L();
    sub.appendChild(el('div', 'hint-line', '여기 설정은 내 화면에만 적용돼요 (멀티 상대 화면은 상대 설정).'));
    const sec = (title, desc) => { const d = el('div', 'fx-sec'); d.appendChild(el('div', 'fx-h', `<b>${title}</b>${desc ? `<small>${desc}</small>` : ''}`)); box.appendChild(d); return d; };
    const chips = (list, cur, fn) => {
      const w = el('div', 'fx-chips');
      list.forEach(o => {
        const b = el('button', 'fx-chip' + (o.id === cur ? ' on' : ''), `${o.icon ? `<i>${o.icon}</i>` : ''}<span>${o.name}</span>`);
        b.onclick = () => { w.querySelectorAll('.fx-chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); MJ.Audio.sfx('select'); fn(o.id); };
        w.appendChild(b);
      });
      return w;
    };
    // 판 분위기
    sec('🌦️ 판 분위기', '판 위에 흩날리는 효과 (기물·선 아래)').appendChild(chips(ST.WEATHER, Lo.weather, v => { Lo.weather = v; saveLoadout(); prevRd.refreshParticles(); }));
    // v4.42 날짜·시간 테마
    if (MJ.Festa) {
      const SS = store().settings, Fe = MJ.Festa, put = (k, v) => { SS[k] = v; MJ.Store.save(); Fe.refresh(); prevRd.refreshParticles(); refreshMenu(); };
      const fs = sec('🎉 날짜·시간 테마', '메인 화면과 판이 오늘 날짜·지금 시간에 맞게 바뀌어요 · 자동을 추천해요');
      fs.appendChild(chips([{ id: 'auto', name: '자동', icon: '📅' }, { id: 'off', name: '끄기', icon: '⛔' }].concat(Fe.LIST, Object.values(Fe.SEASON)), SS.festa || 'auto', v => put('festa', v)));
      fs.appendChild(el('div', 'fx-sub', '시간대'));
      fs.appendChild(chips([{ id: 'auto', name: '자동', icon: '🕒' }].concat(Object.values(Fe.TIME)), SS.festaTime || 'auto', v => put('festaTime', v)));
    }
    // 이동 궤적
    const demoMove = () => {
      const B = prevRd.state.board, from = B.findIndex(p => p && p.s === 'cho' && p.t === 'R');
      if (from >= 0) prevRd.animateMove({ from, to: from - 18 }, B[from], {});
    };
    sec('✨ 이동 궤적', '기물이 지나간 자리 효과').appendChild(chips(ST.TRAILS, Lo.trail, v => { Lo.trail = v; saveLoadout(); demoMove(); }));
    // 선택 · 이동 칸 · 잡기 · 착지 효과 (v3.6)
    const FX = MJ.FxPack, B0 = () => prevRd.state.board;
    const pickIdx = t => B0().findIndex(p => p && p.s === 'cho' && p.t === t);
    sec('🎯 선택 효과', '기물을 골랐을 때 둘레 효과 · 누르면 미리보기').appendChild(chips(FX.SELECT, Lo.select || 'gold', v => { Lo.select = v; saveLoadout(); prevRd.previewSelect(pickIdx('C') >= 0 ? pickIdx('C') : pickIdx('R')); }));
    sec('📍 이동 칸 표시', '갈 수 있는 칸에 나타나는 표시').appendChild(chips(FX.MARK, Lo.mark || 'orb', v => { Lo.mark = v; saveLoadout(); prevRd.previewSelect(pickIdx('H') >= 0 ? pickIdx('H') : pickIdx('R')); }));
    sec('💥 잡기 효과', '상대 기물을 잡는 순간 터지는 효과').appendChild(chips(FX.CAPTURE, Lo.capture || 'basic', v => {
      Lo.capture = v; saveLoadout();
      const t = B0().findIndex(p => p && p.s === 'han' && p.t === 'P'); prevRd.previewImpact(t >= 0 ? t : 40);
    }));
    sec('👣 착지 효과', '기물이 움직여 내려앉을 때').appendChild(chips(FX.LAND, Lo.land || 'dust', v => { Lo.land = v; saveLoadout(); demoMove(); }));
    // 승리 연출
    const vs = sec('🏆 승리 연출', '이겼을 때 화면 전체 연출');
    vs.appendChild(chips(ST.VICTORY, Lo.victory, v => { Lo.victory = v; saveLoadout(); MJ.Spectacle.previewVictory(v); }));
    const pv = el('button', 'btn small lacq', '▶ 미리보기'); pv.onclick = () => MJ.Spectacle.previewVictory(Lo.victory); vs.appendChild(pv);
    // 입장 연출 · 승리 세리머니 · 컷인 · 마스코트
    sec('🆚 입장 연출', '대국 시작 VS 화면 스타일 · 누르면 미리보기').appendChild(chips(MJ.Show.INTROS, Lo.intro, v => { Lo.intro = v; saveLoadout(); MJ.Show.preview('intro', v); }));
    const cer = sec('👑 승리 세리머니', '이기면 내 왕이 크게 나와 포즈·댄스 · 누르면 미리보기');
    cer.appendChild(chips(MJ.Show.CEREMONIES, Lo.ceremony, v => { Lo.ceremony = v; saveLoadout(); MJ.Show.preview('ceremony', v); }));
    const cut = sec('⚡ 장군 컷인', '장군·외통 순간 화면을 가르며 왕이 등장 (설정에서 끌 수 있어요)');
    const cbt = el('button', 'btn small lacq', '▶ 미리보기'); cbt.onclick = () => MJ.Show.preview('cutin'); cut.appendChild(cbt);
    const ms = sec('🐾 응원 마스코트', '대국 중 내 쪽 줄 위에서 응원해요 · 마스코트를 눌러 보세요');
    const mrow = el('div', 'mascot-pick'), mk = MJ.Registry.get('king', Lo.kings.cho);
    const mm = MJ.Mascot.create(mrow, { cls: 'preview' });
    mm.set(Lo.mascot, 'cho', mk);
    mm.el.onclick = () => mm.react(['cheer', 'shock', 'hype', 'scared', 'emote'][Math.floor(Math.random() * 5)]);
    ms.appendChild(chips(MJ.Mascot.TYPES, Lo.mascot, v => { Lo.mascot = v; saveLoadout(); mm.set(v, 'cho', mk); mm.react('hello'); }));
    ms.appendChild(mrow);
    // 장기알 디자인
    const ds = sec('🎴 장기알 디자인', '바꾸면 모든 스킨의 장기알(대기 상태)이 이 디자인으로 그려져요');
    const T = Lo.token;
    const upd = () => { saveLoadout(); ST.bump(); prevRd.invalidate(); };
    ds.appendChild(el('div', 'fx-sub', '모양'));
    ds.appendChild(seg(ST.SHAPES.map(o => ({ v: o.id, label: o.name })), T.shape, v => { T.shape = v; upd(); }));
    ds.appendChild(el('div', 'fx-sub', '테두리 재질'));
    ds.appendChild(seg(ST.RIMS.map(o => ({ v: o.id, label: o.name })), T.rim, v => { T.rim = v; upd(); }));
    ds.appendChild(el('div', 'fx-sub', '글자'));
    ds.appendChild(seg(ST.GLYPHS.map(o => ({ v: o.id, label: o.name })), T.glyph, v => { T.glyph = v; upd(); }));
    // 진영 색
    const cs = sec('🎨 진영 색', '장기알·오라·표식 색을 바꿔요');
    const TC = store().settings.teamColors = store().settings.teamColors || {};
    ['cho', 'han'].forEach(side => {
      const row = el('div', 'fx-colors');
      row.appendChild(el('b', 'fx-cname', MJ.CONFIG.sides[side].name));
      const cur = TC[side] || ST.DEF_COL[side];
      const apply = c => { if (c) TC[side] = c; else delete TC[side]; MJ.Store.save(); ST.applyTeamColors(); prevRd.invalidate(); renderCustom(); };
      ST.SWATCH[side].forEach(c => { const b = el('button', 'sw' + (c.toLowerCase() === cur.toLowerCase() ? ' on' : '')); b.style.background = c; b.onclick = () => apply(c); row.appendChild(b); });
      const inp = el('input'); inp.type = 'color'; inp.value = cur; inp.className = 'sw-in'; inp.onchange = () => apply(inp.value); row.appendChild(inp);
      const rs = el('button', 'btn small ghost', '기본'); rs.onclick = () => apply(null); row.appendChild(rs);
      cs.appendChild(row);
    });
  }

  /* ---------- 왕 대사 직접 쓰기 ---------- */
  function editQuotes(k) {
    if (!k) return;
    const CQ = store().customQuotes = store().customQuotes || {};
    const cur = CQ[k.id] || {};
    const wrap = el('div', 'qedit');
    MJ.Style.QKEYS.forEach(([key, label]) => {
      wrap.appendChild(el('div', 'fx-sub', label + ' <small>(한 줄에 하나, 여러 줄이면 무작위)</small>'));
      const ta = el('textarea', 'text-in'); ta.rows = 2; ta.dataset.k = key; ta.maxLength = 200;
      ta.placeholder = (k.quotes[key] || []).join('\n');
      ta.value = (cur[key] || []).join('\n');
      wrap.appendChild(ta);
    });
    modal({
      title: `✍️ ${k.name} 대사`, text: '비워 두면 원래 대사를 써요.', node: wrap,
      buttons: [{ label: '저장', cls: 'primary', fn: () => {
        const o = {};
        wrap.querySelectorAll('textarea').forEach(ta => { const v = ta.value.split('\n').map(x => x.trim().slice(0, 40)).filter(Boolean); if (v.length) o[ta.dataset.k] = v; });
        if (Object.keys(o).length) CQ[k.id] = o; else delete CQ[k.id];
        MJ.Store.save(); toast(`${k.name}: "${MJ.quotesOf(k, 'select')[0]}"`);
      } }, { label: '취소' }],
    });
  }

  /* ---------- 🎲 랜덤 뽑기 ---------- */
  let rolling = false;
  function randomCustom() {
    if (rolling) return; rolling = true;
    let n = 0;
    const tick = () => {
      MJ.Style.randomLoadout(); prevRd.state.loadout = L(); prevRd.setBoardDef(MJ.Registry.get('board', L().board)); MJ.Audio.sfx('select');
      if (++n < 9) setTimeout(tick, 70 + n * 18);
      else {
        rolling = false; saveLoadout(); renderCustom();
        const kc = MJ.Registry.get('king', L().kings.cho), kh = MJ.Registry.get('king', L().kings.han);
        toast(`🎲 ${MJ.Registry.get('board', L().board).name} · ${kc.name} vs ${kh.name} — 마음에 들면 💾 저장 탭에서 프리셋으로!`, 3200);
        const B = prevRd.state.board; setTimeout(() => prevRd.demo(B.findIndex(p => p && p.s === 'cho' && p.t === 'R')), 200);
      }
    };
    tick();
  }

  /* ================= 📖 스킨 도감 ================= */
  const DX = { tab: 'skin' };
  function openDex() { show('dex'); renderDex(); }
  function renderDex() {
    const body = $('#dexBody'); body.innerHTML = '';
    const D = store().dex || { skin: {}, king: {}, board: {} };
    const tabs = el('div', 'tabs');
    [['skin', '♟️ 기물 스킨'], ['king', '👑 왕'], ['board', '🗺️ 장기판']].forEach(([v, n]) => {
      const b = el('button', v === DX.tab ? 'on' : '', n); b.onclick = () => { DX.tab = v; MJ.Audio.sfx('button'); renderDex(); }; tabs.appendChild(b);
    });
    body.appendChild(tabs);
    const list = MJ.Registry.list(DX.tab, x => DX.tab !== 'skin' || !x.types);
    const rec = D[DX.tab] || {};
    const used = list.filter(x => rec[x.id] && rec[x.id].p).length;
    body.appendChild(el('div', 'dex-sum', `모은 ${DX.tab === 'skin' ? '스킨' : DX.tab === 'king' ? '왕' : '장기판'} <b>${list.length}</b>종 · 써 본 것 <b>${used}</b>종`));
    const grid = el('div', 'grid dex-grid');
    list.forEach(x => {
      const r = rec[x.id] || { p: 0, w: 0 };
      const rate = r.p ? Math.round(r.w / r.p * 100) + '%' : '-';
      const d = el('button', 'card dex-card' + (r.p ? '' : ' new'));
      const c = el('canvas'); c.width = 128; c.height = 128;
      if (DX.tab === 'skin') thumbPiece(c, { s: 'cho', t: 'H' }, x);
      else if (DX.tab === 'king') portraitInto(c, x, 'cho');
      else thumbBoard(c, x);
      d.appendChild(c); d.appendChild(el('b', null, x.name));
      d.appendChild(el('small', null, r.p ? `${r.p}판 · 승률 ${rate}` : '아직 안 써 봤어요'));
      if (r.p && r.w / r.p >= 0.6 && r.p >= 3) d.appendChild(el('span', 'badge', '🔥 에이스'));
      d.onclick = () => {
        MJ.Audio.sfx('select');
        if (DX.tab === 'skin') MJ.Theater.open({ side: 'cho', type: 'H', skin: x.id });
        else if (DX.tab === 'king') MJ.Theater.open({ side: 'cho', type: 'K', king: x.id });
        else confirm('장기판', `'${x.name}' 판으로 바꿀까요?`, () => { L().board = x.id; saveLoadout(); toast(`🗺️ ${x.name}`); });
      };
      grid.appendChild(d);
    });
    body.appendChild(grid);
  }

  /* ---------- 프리셋 탭: 꾸미기 5개 저장 ---------- */
  function presetSummary(L) {
    const B = MJ.Registry.get('board', L.board), kc = MJ.Registry.get('king', L.kings.cho), kh = MJ.Registry.get('king', L.kings.han);
    const main = s => { const c = {}; Object.values(L.skins[s] || {}).forEach(id => { c[id] = (c[id] || 0) + 1; });
      const id = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; const sk = MJ.Registry.get('skin', id); return sk ? sk.name : '-'; };
    const sk = (L.skills || []).map(id => (MJ.Registry.get('skill', id) || {}).icon || '').join('');
    return `🗺 ${B ? B.name : '-'}<br>👑 초 ${kc ? kc.name : '-'} · 한 ${kh ? kh.name : '-'}<br>♟ 초 ${main('cho')} · 한 ${main('han')}<br>⚡ ${sk || '없음'}`;
  }
  function renderPresetTab(sub, box) {
    sub.appendChild(el('div', 'hint-line', `지금 꾸민 장기판·왕·기물·스킬을 최대 ${MJ.Store.PRESETS}개까지 저장해 두고 한 번에 불러올 수 있어요.`));
    const P = store().presets;
    P.forEach((pr, k) => {
      const row = el('div', 'preset' + (pr ? '' : ' empty'));
      const c = el('canvas'); c.width = 128; c.height = 128;
      if (pr) { const B = MJ.Registry.get('board', pr.loadout.board); if (B) thumbBoard(c, B); }
      row.appendChild(c);
      const info = el('div', 'pi');
      if (pr) {
        info.innerHTML = `<b></b><small>${presetSummary(pr.loadout)}</small>`;
        info.querySelector('b').textContent = `${k + 1}. ${pr.name}`;
      } else info.innerHTML = `<b>${k + 1}. 빈 칸</b><small>현재 꾸미기를 저장할 수 있어요</small>`;
      row.appendChild(info);
      const btns = el('div', 'pb');
      const mk = (label, cls, fn) => { const b = el('button', 'btn ' + cls, label); b.onclick = () => { MJ.Audio.sfx('button'); fn(); }; btns.appendChild(b); };
      if (pr) {
        mk('불러오기', 'primary', () => {
          MJ.Store.loadPreset(k); MJ.Store.get().settings.boardRandom = false; saveLoadout();   // 프리셋을 고르면 그 장기판으로
          prevRd.setBoardDef(MJ.Registry.get('board', L().board)); renderCustom(); toast(`'${pr.name}' 불러왔어요`);
        });
        mk('덮어쓰기', '', () => confirm('덮어쓰기', `'${pr.name}'에 지금 꾸미기를 저장할까요?`, () => { MJ.Store.savePreset(k); renderCustom(); toast('저장했어요'); }));
        mk('이름', '', () => askName(pr.name, v => { MJ.Store.renamePreset(k, v); renderCustom(); }));
        mk('삭제', 'danger', () => confirm('삭제', `'${pr.name}'${MJ.josa(pr.name, '을', '를').slice(pr.name.length)} 지울까요?`, () => { MJ.Store.deletePreset(k); renderCustom(); }));
      } else {
        mk('💾 현재 꾸미기 저장', 'primary', () => askName(`프리셋 ${k + 1}`, v => { MJ.Store.savePreset(k, v); renderCustom(); toast('저장했어요'); }));
      }
      row.appendChild(btns);
      box.appendChild(row);
    });
    $('#assetHint').textContent = '💾 프리셋은 이 기기에 저장돼요';
  }
  function askName(def, done) {
    modal({ title: '이름', text: '프리셋 이름을 정해 주세요 (최대 12자)',
      buttons: [{ label: '확인', cls: 'primary', fn: () => { const v = (document.getElementById('presetName').value || '').trim().slice(0, 12); if (v) done(v); } }, { label: '취소' }] });
    const inp = el('input', 'text-in'); inp.id = 'presetName'; inp.value = def; inp.maxLength = 12; inp.style.marginBottom = '12px';
    const mb = $('#modal .box'); mb.insertBefore(inp, mb.querySelector('.btns'));
  }

  /* ---------- 스킬 탭: 4칸 장착 ---------- */
  function drawSkillIcon(c, def) {
    const g = c.getContext('2d'), w = c.width;
    g.clearRect(0, 0, w, w);
    const im = MJ.Assets.img('assets/images/skills/' + def.id + '.png');
    if (im) { g.drawImage(im, 0, 0, w, w); return; }
    const gr = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2);
    gr.addColorStop(0, def.color || '#ffd36b'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.font = `${w * 0.55}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(def.icon, w / 2, w / 2 + w * 0.03);
  }
  function renderSkillTab(sub, grid) {
    const SC = MJ.CONFIG.skills, eq = L().skills;
    if (C.slot == null) C.slot = Math.min(eq.length, SC.slots - 1);
    const box = el('div', 'skill-slots');
    for (let k = 0; k < SC.slots; k++) {
      const def = eq[k] && MJ.Registry.get('skill', eq[k]);
      const label = SC.mode === 'slot' ? `${SC.milestones[k]}수부터` : `${k + 1}번 칸`;
      const d = el('button', 'skill-slot' + (def ? ' filled' : '') + (C.slot === k ? ' sel' : ''),
        def ? `<span class="ico">${def.icon}</span><b>${def.name}</b><small>${label}</small>` : `<span class="ico">＋</span><b>비어 있음</b><small>${label}</small>`);
      d.onclick = () => {
        MJ.Audio.sfx('button');
        if (C.slot === k && def) { eq.splice(k, 1); saveLoadout(); toast(`${def.name} 장착 해제`); }
        C.slot = Math.min(k, eq.length);
        renderCustom();
      };
      box.appendChild(d);
    }
    sub.appendChild(box);
    MJ.Registry.list('skill').forEach(def => {
      const pos = eq.indexOf(def.id);
      grid.appendChild(card(`${def.icon} ${def.name}`, def.desc, pos >= 0, c => drawSkillIcon(c, def), () => {
        if (pos >= 0) { eq.splice(pos, 1); C.slot = Math.min(C.slot, eq.length); }
        else if (C.slot < eq.length) eq[C.slot] = def.id;
        else if (eq.length < SC.slots) eq.push(def.id);
        else { toast('먼저 바꿀 칸을 고르세요'); return; }
        C.slot = Math.min(eq.length, SC.slots - 1);
        saveLoadout(); renderCustom();
      }, false, pos >= 0 ? `장착 ${pos + 1}` : ''));
    });
    $('#assetHint').textContent = SC.mode === 'slot'
      ? `⚡ ${SC.milestones.join('·')}수부터 각 칸 스킬 사용 가능 · 아이콘 이미지: assets/images/skills/{id}.png`
      : `⚡ 전체 ${SC.milestones.join('·')}수마다 1회 충전 → 장착한 스킬 중 골라 사용 (각 1번) · 아이콘: assets/images/skills/{id}.png`;
  }

  function hint(text, path) {
    const st = path ? MJ.Assets.status(path) : null;
    $('#assetHint').textContent = text + (st === 'ok' ? '  ✅ 적용 중' : st ? '  ⬜ 파일 없음 → 코드 그림 표시 중' : '');
  }

  function card(name, desc, on, draw, onClick, hasImg, tag) {
    const d = el('button', 'card' + (on ? ' on' : ''));
    const c = el('canvas'); c.width = 128; c.height = 128;
    c._on = !!on;   // 움직이는 미리보기는 고른 카드만 (전부 움직이면 랙)
    draw(c);
    d.appendChild(c);
    d.appendChild(el('b', null, name));
    if (desc) d.appendChild(el('small', null, desc));
    if (hasImg) d.appendChild(el('span', 'badge img', 'IMG'));
    else if (tag) d.appendChild(el('span', 'badge', tag));
    d.onclick = () => { MJ.Audio.sfx('select'); onClick(); };
    return d;
  }

  /* ================= 대국 준비 ================= */
  function openSetup(mode) {
    const S = store().lastSetup;
    if (mode) S.mode = mode;
    show('setup');
    renderSetup();
  }
  function renderSetup() {
    const S = store().lastSetup, body = $('#setupBody');
    body.innerHTML = '';
    $('#setupTitle').textContent = S.mode === 'ai' ? '🤖 AI 대전 준비' : '👥 2인 대전 준비';
    const kn = s => MJ.Registry.get('king', L().kings[s]).name;
    const forms = Object.keys(MJ.CONFIG.formations).map(f => ({ v: f, label: f }));
    /* v4.73 한 항목 = 한 칸(.st). 넓은 화면에서는 두 줄로, full 은 한 줄을 다 씀 */
    const add = (label, node, full) => { const c = el('div', 'st' + (full ? ' full' : '')); c.appendChild(el('div', 'label', label)); c.appendChild(node); body.appendChild(c); return c; };
    const mu = el('div', 'st full'), drawMu = () => {
      mu.innerHTML = ''; if (!MJ.HeroArt) return; const me = S.mode === 'ai' ? S.mySide || 'cho' : 'cho', op = MJ.other(me), B = MJ.Registry.get('board', L().board);
      mu.appendChild(MJ.HeroArt.versus({ L: L(), left: me, right: op, who: S.mode === 'ai' ? { [me]: '나', [op]: 'AI ' + ((MJ.CONFIG.difficulties[S.diff] || {}).name || '') } : { cho: '아래쪽', han: '위쪽' }, board: B ? B.name : '매 판 랜덤', onBoard: () => { MJ.Audio.sfx('button'); openCustom(); } }));
    };
    body.appendChild(mu); drawMu();

    const pp = presetPicker(() => renderSetup());
    if (pp) { pp.classList.add('st', 'full'); body.appendChild(pp); }
    add('대전 방식', seg([{ v: 'ai', label: '🤖 AI 대전' }, { v: 'local', label: '👥 한 기기 2인' }], S.mode, v => { S.mode = v; renderSetup(); }), S.mode !== 'ai');
    if (S.mode === 'ai') {
      add('내 진영 (초나라가 먼저 둡니다)', seg([{ v: 'cho', label: `초나라 · ${kn('cho')}`, cls: 'cho' }, { v: 'han', label: `한나라 · ${kn('han')}`, cls: 'han' }], S.mySide, v => { S.mySide = v; drawMu(); }));
      const ddesc = el('div', 'label persona-desc', (MJ.CONFIG.difficulties[S.diff] || {}).desc || '');
      const dseg = seg(Object.entries(MJ.CONFIG.difficulties).map(([k, d]) => ({ v: k, label: (k === 'practice' ? '🌱 ' : '') + d.name })), S.diff, v => { S.diff = v; ddesc.textContent = MJ.CONFIG.difficulties[v].desc || ''; const w = mu.querySelector('.ha-side.r .ha-name small'); if (w) w.textContent = w.textContent.replace(/AI.*/, 'AI ' + MJ.CONFIG.difficulties[v].name); });
      dseg.classList.add('wrap'); add('AI 난이도', dseg).appendChild(ddesc);
      const P = MJ.CONFIG.personas, pdesc = el('div', 'label persona-desc', (P[S.persona || 'balanced'] || P.balanced).desc);
      const pseg = seg(Object.entries(P).map(([k, d]) => ({ v: k, label: d.icon + ' ' + d.name })), S.persona || 'balanced', v => { S.persona = v; pdesc.textContent = P[v].desc; });
      pseg.classList.add('wrap'); add('AI 성격', pseg).appendChild(pdesc);
      add('내 차림', seg(forms, S.myForm, v => { S.myForm = v; }));
      add('AI 차림', seg([{ v: 'random', label: '🎲 랜덤' }].concat(forms), S.oppForm, v => { S.oppForm = v; }));
    } else {
      add(`초나라(${kn('cho')}) 차림`, seg(forms, S.myForm, v => { S.myForm = v; }));
      add(`한나라(${kn('han')}) 차림`, seg([{ v: 'random', label: '🎲 랜덤' }].concat(forms), S.oppForm, v => { S.oppForm = v; }));
    }
    add('한 수 제한시간 (넘기면 경고만 해요)', seg(MJ.CONFIG.timeLimits.map(t => ({ v: t, label: MJ.timeLabel(t) })), S.time, v => { S.time = v; }));
    // v4.50 접장기: 실력 차가 날 때 한쪽이 기물을 빼고 시작
    const hcWho = S.hcWho || 'none', who = S.mode === 'ai'
      ? [{ v: 'none', label: '없음' }, { v: 'me', label: '내가 접기' }, { v: 'opp', label: 'AI가 접기' }]
      : [{ v: 'none', label: '없음' }, { v: 'cho', label: '초나라가 접기', cls: 'cho' }, { v: 'han', label: '한나라가 접기', cls: 'han' }];
    if (!who.some(o => o.v === hcWho)) S.hcWho = 'none';
    const hcBox = el('div');
    const drawHc = () => {
      hcBox.innerHTML = '';
      if ((S.hcWho || 'none') === 'none') return;
      hcBox.appendChild(el('div', 'label', '빼고 시작할 기물'));
      const ds = seg(MJ.CONFIG.handicaps, S.hcDrop || 'C', v => { S.hcDrop = v; });
      ds.classList.add('wrap'); hcBox.appendChild(ds);
    };
    add('접장기 (실력 차 맞추기)', seg(who, S.hcWho || 'none', v => { S.hcWho = v; drawHc(); })).appendChild(hcBox); drawHc();
    const tip = el('div', 'label st full', '💡 꾸미기에서 고른 장기판·왕·기물 스킨이 그대로 적용됩니다.');
    body.appendChild(tip);
  }

  /* ================= 설정 ================= */
  function openSettings() { show('settings'); renderSettings(); }
  /* v4.59 묶음 탭 + 화면 묶음 설정(화려하게·보통·가볍게) */
  let setTab = 'screen';
  /* v4.67 그림자·빛 번짐·빛 비침·판 굴곡은 대국 그리기에서 아예 뺐음 (설정 없음). 첫 기본값은 '빠르게' (storage.js FAST 와 같게) */
  const SET_ON = { edgeFx: true, boardReact: true, touchFx: true, unitFx: true, envProps: true, pieceHD: true, particles: true, tween: true, weatherFx: true, liveBg: true, screenFx: true, scars: true, after: true, dayCycle: true, crisisFx: true, aura: true, camera: true, cam3d: true, glow: true, boardFrame: true, gfx: 'ultra' };
  const SET_PRESET = {
    fancy: { icon: '🎆', name: '화려하게', desc: '날씨·입자까지 모두 켜요', set: SET_ON },
    normal: { icon: '⚡', name: '빠르게', desc: '공격 연출은 그대로, 잔효과만 빼요', set: Object.assign({}, SET_ON, MJ.FAST) },
    light: { icon: '🍃', name: '가장 가볍게', desc: '폰이 느리거나 뜨거울 때', set: Object.assign({}, SET_ON, MJ.FAST, { edgeFx: false, boardReact: false, cam3d: false, glow: false, after: false, pieceHD: false, liveBg: false, screenFx: false, dayCycle: false, envProps: false, gfx: 'normal' }) },
  };
  const presetOf = S => Object.keys(SET_PRESET).find(k => Object.entries(SET_PRESET[k].set).every(([n, v]) => (n === 'gfx' ? (S.gfx === 'normal' ? 'normal' : 'ultra') === v : (S[n] !== false) === v)));
  function renderSettings() {
    const S = store().settings, body = $('#settingsBody'), top = body.scrollTop;
    body.innerHTML = '';
    const tabs = el('div', 'set-tabs');
    [['screen', '🖥️', '화면'], ['sound', '🔊', '소리'], ['show', '🎬', '연출'], ['play', '♟️', '대국'], ['data', '🗂️', '기록']].forEach(([k, i, t]) => {
      const b = el('button', setTab === k ? 'on' : '', `<i>${i}</i>${t}`); b.onclick = () => { setTab = k; MJ.Audio.sfx('button'); renderSettings(); body.scrollTop = 0; }; tabs.appendChild(b);
    });
    body.appendChild(tabs);
    let box = body;
    const sec = t => { body.appendChild(el('div', 'label', t)); box = el('div', 'set-box'); body.appendChild(box); };
    const row = (label, node, note) => { const r = el('div', 'row'); r.appendChild(el('label', null, label + (note ? `<small>${note}</small>` : ''))); r.appendChild(node); box.appendChild(r); return r; };
    const put = n => { box.appendChild(n); return n; };
    /* 켜고 끄기 한 줄: key 는 설정 이름, 기본값은 켜짐 */
    const sw = (label, key, note, after) => row(label, toggle(S[key] !== false, v => { S[key] = v; MJ.Store.save(); after && after(v); }), note);
    const pick = (label, opts, cur, fn, note) => { const d = el('div', 'set-pick'); d.appendChild(el('label', null, label + (note ? `<small>${note}</small>` : ''))); d.appendChild(seg(opts, cur, fn)); put(d); };
    const vol = (cur, fn) => { const s = slider(cur, fn); s.classList.add('set-vol'); put(s); };

    if (setTab === 'screen') {
      sec('한 번에 바꾸기');
      const cur = presetOf(S), pr = el('div', 'set-preset');
      Object.entries(SET_PRESET).forEach(([k, P]) => { const b = el('button', cur === k ? 'on' : '', `<i>${P.icon}</i><b>${P.name}</b><small>${P.desc}</small>`);
        b.onclick = () => { Object.assign(S, P.set); MJ.Store.save(); if (MJ.Mood && S.crisisFx === false) MJ.Mood.crisis(0); MJ.emit('resize'); MJ.Audio.sfx('select'); renderSettings(); toast(`${P.icon} ${P.name}로 바꿨어요`); }; pr.appendChild(b); });
      put(pr); if (!cur) put(el('div', 'hint-line', '지금은 직접 고른 설정이에요'));
      sec('판과 장기알');
      pick('💎 장기알 재질', [{ v: 'gem', label: '옥' }, { v: 'metal', label: '금속' }, { v: 'wood', label: '옻칠' }, { v: 'off', label: '예전' }], S.tokenMat || 'gem', v => { S.tokenMat = v; MJ.Store.save(); });
      pick('🧹 화려한 판 차분하게', [{ v: 'off', label: '끄기' }, { v: 'auto', label: '자동' }, { v: 'strong', label: '강하게' }], S.boardCalm || 'auto', v => { S.boardCalm = v; MJ.Store.save(); MJ.emit('resize'); }, '장기알이 잘 보이게');
      row('🎯 장기알 뒤 어두운 받침', toggle(!!S.pieceBack, v => { S.pieceBack = v; MJ.Store.save(); }));
      sw('🖼️ 판 금테두리·조명', 'boardFrame', '', () => MJ.emit('resize'));
      sw('🔴🟢 진영 오라', 'aura', '한·초를 구분하는 빛');
      sec('그래픽');
      pick('🌌 그래픽 효과', [{ v: 'ultra', label: '최고' }, { v: 'normal', label: '가볍게' }], S.gfx === 'normal' ? 'normal' : 'ultra', v => { S.gfx = v; MJ.Store.save(); }, '빛·그림자·별·불꽃놀이·잔상');
      pick(`🖼️ 기물 그림 품질`, [{ v: 'high', label: '고화질' }, { v: 'light', label: '가볍게' }], S.sheetQuality === 'light' ? 'light' : 'high', v => { S.sheetQuality = v; MJ.Store.save(); toast('다음에 게임을 켤 때 적용돼요', 2600); }, '가볍게 = 메모리 1/4 · 다음에 켤 때 적용');
      sw('🔍 기물 고화질', 'pieceHD', 'PC·큰 화면에서 캐릭터를 더 또렷하게');
      sw('🎞️ 동작 중간 그림', 'tween', '움직임이 2배 부드러워요');
      sw('✨ 눈·꽃잎 같은 입자', 'particles');
      sw('⚙️ 느려지면 입자 자동으로 줄이기', 'autoQ');
      sec('화면 크기');
      row('📱 전체화면으로 실행', toggle(S.fullscreen, v => { S.fullscreen = v; MJ.Store.save(); MJ.fullscreen(!!v); }));
      pick('📏 화면 아래 여백', [{ v: 'auto', label: '자동' }, { v: 0, label: '0' }, { v: 24, label: '24' }, { v: 48, label: '48' }, { v: 72, label: '72' }, { v: 96, label: '96' }], S.bottomInset === undefined ? 'auto' : S.bottomInset, v => { S.bottomInset = v; MJ.Store.save(); MJ.fitHeight && MJ.fitHeight(); }, '아래가 잘릴 때 늘리세요');
    }
    if (setTab === 'sound') {
      sec('배경음');
      row('🎵 배경음', toggle(S.bgmOn, v => { S.bgmOn = v; MJ.Store.save(); v ? (MJ.Audio.unlock(), MJ.Audio.playBgm()) : MJ.Audio.stopBgm(); }), '여러 곡을 섞어서');
      vol(S.bgmVol, v => MJ.Audio.setVolume('bgmVol', v));
      sw('🏮 첫 화면·메뉴 전용 음악', 'menuMusic', '', () => { MJ.Audio.stopBgm(); if (S.bgmOn) MJ.Audio.playBgm(); });
      sw('🥁 국악 전투 음악', 'moodMusic', '장군·외통 직전 북 장단, 승리 가락', v => { if (!v && MJ.Mood) MJ.Mood.music('normal'); });
      const n = MJ.Audio.tracks().length, cur = MJ.Audio.current();
      put(el('div', 'hint-line', `배경음 ${n}곡을 섞어서 틀어요` + (cur ? `<br>지금 재생: ${cur.name}` : '')));
      if (n) { const nx = el('button', 'btn small', '⏭ 다음 곡'); nx.onclick = () => { MJ.Audio.unlock(); MJ.Audio.next(); setTimeout(renderSettings, 300); }; put(nx); }
      sec('효과음');
      row('🔊 효과음', toggle(S.sfxOn, v => { S.sfxOn = v; MJ.Store.save(); }));
      vol(S.sfxVol, v => MJ.Audio.setVolume('sfxVol', v));
      sw('👣 발소리·착지음', 'stepSound', '판 재질마다 달라요');
      sw('🎧 공간 울림', 'spaceSound');
      sec('환경 소리');
      sw('🍃 장기판 환경 소리', 'envSound', '물가·바람·풀벌레·비·천둥', () => MJ.Env.sync());
      vol(S.envVol == null ? 0.5 : S.envVol, v => { S.envVol = v; MJ.Store.save(); MJ.Env.level(); });
    }
    if (setTab === 'show') {
      sec('대국 시작과 끝');
      sw('⚔️ 대국 시작 VS 연출', 'vsIntro');
      sw('🎬 장기판 등장 연출', 'boardIntro');
      sw('🎬 마지막 한 수', 'finalBlow', '외통 순간 슬로모션 필살기');
      sec('대국 중');
      sw('⚡ 장군·외통 컷인', 'cutin');
      sw('🎥 잡을 때 카메라 연출', 'camera');
      sw('🎬 입체 시점 · 멈춘 시간 · 만화 칸', 'cam3d');
      sw('💡 진짜 빛 · 공격 무대', 'glow', '빛이 판에 번지고, 판 바깥에 스킨 풍경이 보여요');
      sw('💓 위기 연출', 'crisisFx', '화면 가장자리 심장 박동', v => { if (!v && MJ.Mood) MJ.Mood.crisis(0); });
      sw('🗺️ 장기판 반응', 'boardReact', '놓거나 잡을 때 물결·꽃잎·불똥처럼 판마다 다르게');
      sw('💧 공격한 자리에 여운 남기기', 'after', '물웅덩이·불길·전류처럼 기물 컨셉이 잠시 남아요');
      sw('🐴 기물별 고유 이펙트', 'unitFx');
      sw('🔥 장기판 테두리 효과', 'edgeFx', '연속 잡기 불길 · 격파 도장 · 차례 빛 · 형세 기운', () => { if (MJ.EdgeFX) MJ.EdgeFX.reset(); });
      sw('👆 손끝 효과', 'touchFx', '누른 자리에 내 스킨 조각');
      sw('🍵 장기판 둘레 소품', 'envProps');
      sw('🌇 시간대 변화', 'dayCycle', '낮 → 노을 → 밤');
      sw('🌧️ 날씨 변화', 'weatherFx', '비 파문·눈 쌓임·안개');
      row('💬 왕 대사 말풍선', toggle(S.quotes, v => { S.quotes = v; MJ.Store.save(); }));
      pick('📈 넓은 화면 오른쪽 칸', [{ v: 'info', label: '그래프·수순' }, { v: 'stage', label: '움직이는 무대' }], S.sidePanel === 'stage' ? 'stage' : 'info', v => { S.sidePanel = v; MJ.Store.save(); }, '그래프·수순이 더 가벼워요 · 폴드·PC에서만 보여요');
      sec('메뉴');
      sw('🎬 게임 켤 때 오프닝', 'opening');
      sw('🌫️ 메뉴 배경 움직임', 'liveBg', '깃발·안개·달빛·시간대 색');
      sw('🖌️ 화면 전환 효과', 'screenFx');
    }
    if (setTab === 'play') {
      sec('두기');
      row('🟢 이동 가능 칸 표시', toggle(S.hints, v => { S.hints = v; MJ.Store.save(); }));
      sw('↶ 무르기 전에 한 번 더 묻기', 'undoConfirm');
      pick('🏃 기물 이동 속도', [{ v: 0.8, label: '느리게' }, { v: 1.2, label: '보통' }, { v: 2, label: '빠르게' }], S.animSpeed, v => { S.animSpeed = v; MJ.Store.save(); });
      sw('♟️ 시작 전 기물 스킨 고르기', 'skinPickStart');
      sec('휴대폰');
      row('📳 진동', toggle(S.vibrate, v => { S.vibrate = v; MJ.Store.save(); if (v && navigator.vibrate) navigator.vibrate(30); }));
      row('🔆 대국 중 화면 꺼짐 방지', toggle(S.wakeLock, v => { S.wakeLock = v; MJ.Store.save(); }));
    }
    if (setTab === 'data') {
      const P0 = MJ.Preload.info();
      if (P0.on) {   // v4.65 그림 저장
        sec('그림 저장');
        const v = el('b', 'set-val'), go = el('button', 'btn'), rm = el('button', 'btn', '🧹 저장한 그림 지우기'); go.style.width = rm.style.width = '100%';
        row('📥 받아 둔 그림', v);
        const draw = s => { v.textContent = `${MJ.Preload.mb(s.bytes)} / ${MJ.Preload.mb(s.total)}`; go.textContent = s.done ? '✅ 모두 받았어요' : s.running ? `받는 중 ${Math.floor(s.p * 100)}% · 누르면 멈춤` : '📥 한 번에 받기'; go.disabled = s.done; };
        go.onclick = () => { if (MJ.Preload.info().running) MJ.Preload.stopAll(); else MJ.Preload.startAll(); };
        rm.onclick = () => confirm('저장한 그림 지우기', '폰에 저장한 그림을 지울까요? 꾸미기와 전적은 그대로예요.', () => { MJ.Preload.clear().then(() => toast('지웠어요')); });
        put(go); put(rm); draw(P0); dlDraw = draw;
      }
      sec('전적');
      const st = store().stats, ms = store().multiStats, cs = store().coopStats || { played: 0, win: 0, lose: 0 }, tw = Object.values((store().tower || {}).cleared || {}).filter(Boolean).length;
      const line = (t, v) => row(t, el('b', 'set-val', v));
      line('🤖 AI 대전', `${st.played}판 ${st.win}승 ${st.lose}패`); line('⚔️ 멀티 대전', `${ms.played}판 ${ms.win}승 ${ms.lose}패`); line('🤝 친구와 한 팀', `${cs.played}판 ${cs.win}승 ${cs.lose}패`); line('🗼 AI 도전 탑', `${tw} / ${MJ.Tower ? MJ.Tower.FLOORS.length : 0}층`);
      const rs = el('button', 'btn danger', '🗑 모든 꾸미기·전적 초기화'); rs.style.width = '100%';
      rs.onclick = () => confirm('초기화', '꾸미기와 전적을 모두 처음 상태로 되돌릴까요?', () => { MJ.Store.reset(); MJ.emit('loadout'); renderSettings(); toast('초기화했어요'); });
      put(rs);
      sec('관리자'); MJ.Admin.panel(box, renderSettings);
    }
    body.appendChild(el('div', 'label set-ver', `${MJ.CONFIG.title} v${MJ.CONFIG.version}`));
    body.scrollTop = top;
  }

  let dlDraw = null;
  function init() {
    MJ.Preload.onChange(s => { if (dlDraw && current() === 'settings') dlDraw(s); });
    initTitle(); initMenu(); initCustom(); slots();
    MJ.on('loadout', () => { refreshMenu(); prevRd.state.loadout = L(); });
    MJ.on('screen', n => { if (n === 'menu') refreshMenu(); if (n === 'custom') prevRd.resize(); });
    MJ.on('resize', () => { menuRd.resize(true); prevRd.resize(true); titleRd.resize(true); });
    MJ.on('screen', n => { if (n === 'title') titleRd.resize(); });
    MJ.Assets.onLoad(() => { if (current() === 'custom') renderCustom(); });
  }

  return { renderCustom, init, show, back, current, toast, banner, modal, closeModal, closeIf, confirm, presetPicker, randomCustom, openDex, renderDex, thumbPiece, thumbBoard, openCustom, openSetup, openSettings, seg, help, editNick,
           refreshMenu, portraitInto, resetCustom: () => {
             const d = MJ.Store.defaults().loadout; Object.assign(L(), d); saveLoadout();
             prevRd.setBoardDef(MJ.Registry.get('board', L().board)); renderCustom(); toast('기본 꾸미기로 되돌렸어요');
           } };
})();
