/* =========================================================
 * 멀티 대전 실시간 채팅
 * - 오른쪽 메뉴 패널의 💬 버튼 → 채팅 창 (빠른 문구 + 직접 입력)
 * - 상대 메시지는 상대 카드 안 말풍선으로 잠깐 표시 (장기판은 가리지 않음)
 * 빠른 문구는 아래 QUICK 배열만 고치면 됩니다.
 * ========================================================= */
MJ.Chat = (function () {
  /* v4.26 빠른 문구: 묶음 탭 + 한 번 누르면 바로 보냄 */
  const QUICK_TABS = [
    { name: '👋 인사', list: ['안녕하세요! 👋', '잘 부탁해요 🙏', '반가워요 😊', '오늘 한 판 재밌게 해요!', '살살 해 주세요 ㅎㅎ', '봐주기 없기! 🔥'] },
    { name: '👍 칭찬', list: ['좋은 수네요 👍', '와 대박 👏', '그건 생각도 못 했어요!', '고수시네요 🙇', '멋진 공격! ⚔️', '수비 잘하시네요 🛡️'] },
    { name: '😱 반응', list: ['아이고! 😱', 'ㅋㅋㅋ', '헉…', '앗 실수 😅', '어떡하지…', '노렸구나!', '아깝다!', '흐음… 🤔'] },
    { name: '⏳ 진행', list: ['잠시만요…', '생각 중이에요 🤔', '빨리 둘게요!', '천천히 두셔도 돼요', '전화 왔어요 📞', '다시 왔어요!'] },
    { name: '🙇 마무리', list: ['한 판 더? 🔄', '수고하셨습니다 🙇', '졌습니다 ㅠㅠ', '좋은 대국이었어요!', '다음엔 꼭 이긴다! 💪', '재밌었어요 😄'] },
  ];
  const QUICK = QUICK_TABS.reduce((a, t) => a.concat(t.list), []);
  let qTab = 0;
  const MAX = 80;
  const $ = s => document.querySelector(s);
  let log = [], unread = 0, isOpen = false, lastSend = 0;

  function nickMe() { return MJ.Store.get().profile.nick; }
  function nickOpp() { const st = MJ.Game.state(); if (st && st.coop) return st.coop.friend || '친구'; if (!st || st.mode !== 'online') return MJ.Lobby.peerInfo().opp.nick; return st.nicks ? st.nicks[MJ.other(st.mySide)] : '상대'; }

  function send(text) {
    text = String(text || '').trim().slice(0, MAX);
    if (!text) return;
    if (Date.now() - lastSend < 700) { MJ.UI.toast('조금만 천천히 보내 주세요'); return; }
    if (!MJ.Net.send({ t: 'chat', text })) { MJ.UI.toast('연결이 끊겨 보낼 수 없어요'); return; }
    lastSend = Date.now();
    push({ me: true, nick: nickMe(), text });
  }
  function receive(msg) {
    const text = String(msg.text || '').slice(0, MAX);
    if (!text) return;
    push({ me: false, nick: nickOpp(), text });
    if (!isOpen) { unread++; badge(); }
    MJ.Audio.sfx('chat');
    MJ.Game.showChat && MJ.Game.showChat(text);
  }
  function push(m) { log.push(m); if (log.length > 100) log.shift(); render(); }

  function badge() {
    document.querySelectorAll('.chat-badge').forEach(b => { b.textContent = unread > 9 ? '9+' : unread; b.style.display = unread ? '' : 'none'; });
  }
  function render() {
    const list = $('#chatList');
    if (!list) return;
    list.innerHTML = '';
    log.forEach(m => {
      const row = document.createElement('div');
      row.className = 'cmsg' + (m.me ? ' me' : '');
      const n = document.createElement('small'); n.textContent = m.nick;
      const t = document.createElement('span'); t.textContent = m.text;
      row.appendChild(n); row.appendChild(t); list.appendChild(row);
    });
    list.scrollTop = list.scrollHeight;
  }
  function open() {
    isOpen = true; unread = 0; badge();
    const sh = $('#chatSheet'); sh.classList.add('show');
    drawQuick();
    render();
  }
  function drawQuick() {
    const q = $('#chatQuick'); if (!q) return;
    q.innerHTML = '';
    const tabs = document.createElement('div'); tabs.className = 'cq-tabs';
    QUICK_TABS.forEach((t, i) => { const b = document.createElement('button'); b.className = 'cq-tab' + (i === qTab ? ' on' : ''); b.textContent = t.name; b.onclick = () => { qTab = i; drawQuick(); }; tabs.appendChild(b); });
    const row = document.createElement('div'); row.className = 'cq-row';
    QUICK_TABS[qTab].list.forEach(t => { const b = document.createElement('button'); b.className = 'cq-chip'; b.textContent = t; b.onclick = () => { send(t); b.classList.add('sent'); setTimeout(() => b.classList.remove('sent'), 400); }; row.appendChild(b); });
    q.appendChild(tabs); q.appendChild(row);
  }
  function close() { isOpen = false; $('#chatSheet').classList.remove('show'); const i = $('#chatInput'); i && i.blur(); }
  function toggle() { isOpen ? close() : open(); }
  function reset() { log = []; unread = 0; badge(); render(); close(); }

  function init() {
    const f = $('#chatForm');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); const i = $('#chatInput'); send(i.value); i.value = ''; });
    const c = $('#chatClose'); if (c) c.onclick = close;
    badge();
  }
  return { init, send, receive, open, close, toggle, reset, QUICK };
})();
