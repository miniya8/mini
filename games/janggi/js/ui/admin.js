/* =========================================================
 * 관리자 모드 — 스킨·왕·장기판 삭제(숨김)와 되돌리기
 *  - 설정 > 관리자 모드: 처음엔 PIN(숫자 4~6자리)을 만들고, 그다음부터 PIN으로 열기
 *  - 열려 있는 동안 꾸미기 화면 카드마다 🗑 버튼 → 누르면 목록에서 사라짐
 *  - 지운 항목은 관리자 휴지통에서 되돌릴 수 있음 (파일은 그대로, 이 기기 목록에서만 빠짐)
 *  - 멀티 대전에서 상대가 고른 스킨은 내가 지웠어도 정상으로 보임
 *  저장: settings.hidden = { skin:[id], king:[id], board:[id] }, settings.adminPin = 해시
 * ========================================================= */
MJ.Admin = (function () {
  const KINDS = { skin: '기물 스킨', king: '왕', board: '장기판' };
  const PROTECT = { skin: ['classic'] };          // 기본 장기알은 지울 수 없음
  let unlocked = false;
  const S = () => MJ.Store.get().settings;
  const hash = pin => { let h = 2166136261; for (const ch of 'mini-janggi:' + pin) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
  const hiddenOf = st => { st.hidden = st.hidden || {}; Object.keys(KINDS).forEach(k => { if (!Array.isArray(st.hidden[k])) st.hidden[k] = []; }); return st.hidden; };

  /* 시작할 때(저장 불러오기 전에) 숨김 표시 적용 */
  const marked = new Set();   // 숨김 표시를 붙였던 항목들
  function applyHidden(hid) {
    marked.forEach(it => { it.hidden = false; }); marked.clear();
    Object.keys(KINDS).forEach(k => ((hid && hid[k]) || []).forEach(id => {
      const it = MJ.Registry.get(k, id); if (it) { it.hidden = true; marked.add(it); }
    }));
  }

  /* ---------- PIN ---------- */
  function pinForm(title, hint, onOk) {
    const box = document.createElement('div'); box.className = 'adm-pin';
    const inp = document.createElement('input');
    inp.type = 'password'; inp.inputMode = 'numeric'; inp.maxLength = 6; inp.placeholder = '숫자 4~6자리'; inp.autocomplete = 'off';
    const msg = document.createElement('div'); msg.className = 'hint-line'; msg.textContent = hint || '';
    box.appendChild(inp); box.appendChild(msg);
    MJ.UI.modal({ title, node: box, buttons: [
      { label: '확인', cls: 'primary', keep: true, fn: () => {
        const v = inp.value.trim();
        if (!/^\d{4,6}$/.test(v)) { msg.textContent = '숫자 4~6자리로 입력해 주세요'; inp.focus(); return; }
        const r = onOk(v, msg);
        if (r !== false) MJ.UI.closeModal();
      } },
      { label: '취소' },
    ] });
    setTimeout(() => inp.focus(), 50);
  }
  function open(after) {
    const st = S();
    if (!st.adminPin) {
      pinForm('🔐 관리자 PIN 만들기', '처음 한 번만 만들어요. 잊지 않게 기억해 두세요.', (v1) => {
        setTimeout(() => pinForm('🔐 PIN 한 번 더', '확인을 위해 같은 PIN을 다시 입력해요', (v2, msg) => {
          if (v2 !== v1) { msg.textContent = 'PIN이 서로 달라요. 다시 입력해 주세요'; return false; }
          st.adminPin = hash(v1); MJ.Store.save(); unlocked = true;
          MJ.UI.toast('🔓 관리자 모드가 열렸어요'); after && after();
        }), 80);
      });
      return;
    }
    pinForm('🔐 관리자 모드', 'PIN을 입력하면 스킨을 지우거나 되돌릴 수 있어요', (v, msg) => {
      if (hash(v) !== st.adminPin) { msg.textContent = 'PIN이 맞지 않아요'; MJ.Audio.sfx('button'); return false; }
      unlocked = true; MJ.UI.toast('🔓 관리자 모드가 열렸어요'); after && after();
    });
  }
  function lock() { unlocked = false; MJ.UI.toast('🔒 관리자 모드를 잠갔어요'); }

  /* ---------- 지우기 · 되돌리기 ---------- */
  function remove(kind, id, done) {
    const it = MJ.Registry.get(kind, id);
    if (!it) return;
    if ((PROTECT[kind] || []).includes(id)) { MJ.UI.toast('기본 장기알은 지울 수 없어요'); return; }
    if (MJ.Registry.list(kind).length <= 1) { MJ.UI.toast(`${KINDS[kind]}는 하나 이상 남겨야 해요`); return; }
    MJ.UI.modal({
      title: `🗑 ${KINDS[kind]} 삭제`,
      text: `'${it.name}'${MJ.josa(it.name, '을', '를').slice(it.name.length)} 목록에서 지울까요? 관리자 휴지통에서 언제든 되돌릴 수 있어요.`,
      buttons: [{ label: '삭제', cls: 'danger', fn: () => {
        const H = hiddenOf(S()); if (!H[kind].includes(id)) H[kind].push(id);
        it.hidden = true; marked.add(it);
        MJ.Store.fixLoadout && MJ.Store.fixLoadout(MJ.Store.get().loadout);
        (MJ.Store.get().presets || []).forEach(P => P && P.loadout && MJ.Store.fixLoadout && MJ.Store.fixLoadout(P.loadout));
        MJ.Store.save(); MJ.UI.toast(`'${it.name}' 삭제했어요`);
        done && done();
      } }, { label: '취소' }],
    });
  }
  function restore(kind, id) {
    const H = hiddenOf(S()); H[kind] = H[kind].filter(x => x !== id);
    const it = MJ.Registry.get(kind, id); if (it) it.hidden = false;
    MJ.Store.save();
  }

  /* 꾸미기 카드에 🗑 버튼 달기 */
  function mark(cardEl, kind, id) {
    if (!unlocked || (PROTECT[kind] || []).includes(id)) return cardEl;
    const b = document.createElement('span'); b.className = 'adm-del'; b.textContent = '🗑';
    b.onclick = e => { e.stopPropagation(); remove(kind, id, () => MJ.UI.renderCustom && MJ.UI.renderCustom()); };
    cardEl.appendChild(b); cardEl.classList.add('adm');
    return cardEl;
  }

  /* 설정 화면 안의 관리자 칸 */
  function panel(body, rerender) {
    const wrap = document.createElement('div'); wrap.className = 'adm-panel';
    const st = S(), H = hiddenOf(st);
    const head = document.createElement('div'); head.className = 'row';
    head.innerHTML = `<label>🔐 관리자 모드 <small>${unlocked ? '열림' : '잠김'}</small></label>`;
    const btn = document.createElement('button'); btn.className = 'btn small ' + (unlocked ? '' : 'primary');
    btn.textContent = unlocked ? '잠그기' : (st.adminPin ? 'PIN으로 열기' : 'PIN 만들고 열기');
    btn.onclick = () => (unlocked ? (lock(), rerender()) : open(rerender));
    head.appendChild(btn); wrap.appendChild(head);
    if (unlocked) {
      wrap.insertAdjacentHTML('beforeend', '<div class="hint-line">꾸미기 화면의 기물 스킨·왕·장기판 카드에 🗑 버튼이 생겼어요. 지운 항목은 아래에서 되돌릴 수 있어요.</div>');
      const n = Object.keys(KINDS).reduce((a, k) => a + H[k].length, 0);
      const tr = document.createElement('div'); tr.className = 'adm-trash';
      tr.insertAdjacentHTML('beforeend', `<b>🗑 휴지통 (${n})</b>`);
      if (!n) tr.insertAdjacentHTML('beforeend', '<div class="hint-line">지운 항목이 없어요</div>');
      Object.keys(KINDS).forEach(k => H[k].forEach(id => {
        const it = MJ.Registry.get(k, id); if (!it) return;
        const r = document.createElement('div'); r.className = 'adm-item';
        r.innerHTML = `<span><small>${KINDS[k]}</small> ${it.name}</span>`;
        const rb = document.createElement('button'); rb.className = 'btn small'; rb.textContent = '되돌리기';
        rb.onclick = () => { restore(k, id); MJ.UI.toast(`'${it.name}' 되돌렸어요`); rerender(); };
        r.appendChild(rb); tr.appendChild(r);
      }));
      if (n) { const all = document.createElement('button'); all.className = 'btn small'; all.textContent = '모두 되돌리기';
        all.onclick = () => { Object.keys(KINDS).forEach(k => H[k].slice().forEach(id => restore(k, id))); MJ.UI.toast('모두 되돌렸어요'); rerender(); }; tr.appendChild(all); }
      wrap.appendChild(tr);
      const cp = document.createElement('button'); cp.className = 'btn small'; cp.textContent = 'PIN 바꾸기';
      cp.onclick = () => pinForm('🔐 새 PIN', '새로 쓸 PIN을 입력해요', v => { st.adminPin = hash(v); MJ.Store.save(); MJ.UI.toast('PIN을 바꿨어요'); });
      wrap.appendChild(cp);
    }
    body.appendChild(wrap);
  }

  return { applyHidden, open, lock, remove, restore, mark, panel, isOn: () => unlocked };
})();
