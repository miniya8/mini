/* =========================================================
 * 세미니의 페스티벌 : 친구 접속 표시 + 한판 붙자 호출
 * 메인 화면과 각 게임 화면에서 함께 쓰는 파일.
 * 게임에는 </body> 앞에 아래 한 줄만 넣으면 됨 (빼면 그 게임만 표시가 안 될 뿐 게임은 그대로 작동)
 *   <script defer src="../../assets/hub/friends.js"></script>
 * ========================================================= */
(function () {
  'use strict';
  if (window.SeminiFriends || !document.currentScript) return;
  const DIR = new URL('.', document.currentScript.src).href, SITE = new URL('../../', DIR).href;
  const BROKERS = window.FESTIVAL_BROKERS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'] /* 한 곳이 막혀도 이어지도록 세 곳에 함께 연결 */;
  const T = 'semini-festival/miniya8-mini/live-v1/';
  const CHARS = ['rabbit', 'bear', 'cat', 'dog', 'penguin', 'fox', 'panda', 'tiger', 'dragon', 'pig'];
  // room : 방 번호로 바로 들어가는 주소를 만드는 법 (없으면 게임 화면으로만 이동)
  const GAMES = {
    rpg: { name: '대전 영웅전', short: '대전 영웅전', path: 'games/RPG/index.html', solo: 1 }, // solo : 혼자 하는 게임이라 한판 붙자 목록에는 안 나옴
    samguk: { name: '세미니 삼국장기', short: '삼국장기', path: 'games/삼국장기/index.html', room: c => '#' + c },
    janggi: { name: '커스텀 장기', short: '커스텀 장기', path: 'games/janggi/index.html', room: c => '?room=' + encodeURIComponent(c) },
    ddang: { name: '미니삼국 땅따먹기', short: '땅따먹기', path: 'games/미니삼국 땅따먹기/index.html' },
    score: { name: '미니 스코어보드', short: '스코어보드', path: 'games/점수/index.html', room: c => '?room=' + encodeURIComponent(c) },
    pinball: { name: '복불복 핀볼', short: '핀볼', path: 'games/pinball/index.html' },
    defense: { name: '미니멀티디펜스', short: '디펜스', path: 'games/미니디펜스/index.html' }
  };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const ss = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { v ? sessionStorage.setItem(k, JSON.stringify(v)) : sessionStorage.removeItem(k); } catch (e) {} } };
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const txt = (v, n) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
  let pid = ls.get('semini_hub_pid'); if (!/^[a-z0-9]{8,24}$/.test(pid || '')) { pid = rid(); ls.set('semini_hub_pid', pid); }
  const SID = rid();
  const here = (() => { let p = location.href.split(/[?#]/)[0]; try { p = decodeURIComponent(p); } catch (e) {} let root = SITE; try { root = decodeURIComponent(SITE); } catch (e) {} p = p.slice(root.length); return Object.keys(GAMES).find(k => p.startsWith(GAMES[k].path.replace('index.html', ''))) || 'hub'; })();
  /* 계절 : 12월 크리스마스(xmas), 1월 1일 ~ 설 연휴 겨울 축제(snow), 그 밖은 평소(none). 설 연휴 마지막 날을 해마다 적어 둠 */
  const SEOL_END = { 2027: 209, 2028: 128, 2029: 214, 2030: 205 };
  const season = d => { const m = d.getMonth() + 1, k = m * 100 + d.getDate(); return m === 12 ? 'xmas' : k <= (SEOL_END[d.getFullYear()] || 210) ? 'snow' : 'none'; };
  const SEASON = (() => { const q = /[?&]season=(xmas|snow|none)/.exec(location.search); return q ? q[1] : season(new Date()); })();
  const FIT = { xmas: 'x', snow: 'h', none: 'n' }[SEASON];
  const okChar = c => CHARS.includes(c) ? c : 'rabbit';
  const pic = (c, hat) => DIR + 'ch/' + (hat && FIT === 'x' ? 'n' : FIT) + '_' + okChar(c) + '.webp';
  /* 꾸미기 : 모자.안경.등 순서로 적은 짧은 글자로 주고받음 (예: crown.sun.cape) */
  const DECO = [['party', 'beanie', 'flower', 'wizard', 'gat', 'crown'], ['round', 'sun', 'heart'], ['cape', 'starcape', 'wings']];
  const deco = s => { const v = String(s || '').split('.'); return DECO.map((L, i) => L.includes(v[i]) ? v[i] : ''); };
  const decoStr = s => { const v = deco(s).join('.'); return v === '..' ? '' : v; };
  // 캐릭터 한 명을 그림 (망토 - 몸 - 안경 - 모자 순서로 겹침). act 가 있으면 네 동작이 든 그림을 씀
  function figure(o, act) {
    const [hat, eye, bk] = deco(o.d), box = document.createElement('span'); box.className = 'fig' + (act ? ' act' : '');
    const add = (src, c) => { const i = new Image(); i.src = src; i.alt = ''; i.draggable = false; i.className = c; i.onerror = () => i.remove(); box.append(i); };
    if (bk) add(DIR + 'ac/' + bk + '.webp', 'bk');
    if (act) { const s = document.createElement('span'), i = document.createElement('i'); s.className = 'sp'; i.style.backgroundImage = `url("${DIR}ch/s_${hat && FIT === 'x' ? 'n' : FIT}_${okChar(o.c)}.webp")`; s.append(i); box.append(s); } else add(pic(o.c, hat), 'bd');
    if (eye) add(DIR + 'ac/' + eye + '.webp', 'ey'); if (hat) add(DIR + 'ac/' + hat + '.webp', 'ht');
    return box;
  }
  const gameUrl = (g, r) => SITE + GAMES[g].path + (r && GAMES[g].room ? GAMES[g].room(r) : '');

  const me = { n: '', c: '', d: '' };
  function readMe() { me.n = txt(ls.get('jg_permanent_nickname'), 14) || '손님'; const c = ls.get('semini_hub_char') || ls.get('semini_hub_char0'); let h = 0; for (const x of pid) h = (h * 31 + x.charCodeAt(0)) >>> 0; me.c = CHARS.includes(c) ? c : CHARS[h % CHARS.length]; me.d = decoStr(ls.get('semini_hub_deco')); }
  readMe();

  /* ---------- 방 번호 알아내기 (게임이 방을 열고 기다리는 중일 때만) ---------- */
  function roomNow() {
    try {
      if (here === 'samguk') return typeof isHost !== 'undefined' && isHost && typeof code !== 'undefined' && code && peer && peer.open && !(conn && conn.open) ? String(code) : '';
      if (here === 'janggi') return window.MJ && MJ.Net && MJ.Net.role() === 'host' && !MJ.Net.connected() ? String(MJ.Net.code() || '') : '';
      if (here === 'score') return typeof activeRoomId !== 'undefined' && activeRoomId ? String(activeRoomId) : '';
    } catch (e) {}
    return '';
  }
  function openRoom() { // 수락한 친구와 할 방을 자동으로 열기
    try {
      if (here === 'samguk' && typeof mkRoom === 'function' && !(peer && peer.open)) { setMode('mp'); mkRoom(); return true; }
      if (here === 'janggi' && window.MJ && MJ.Lobby && !MJ.Net.role()) { MJ.Lobby.open(); setTimeout(() => { const b = [...document.querySelectorAll('button')].find(x => /방만 만들기/.test(x.textContent)); if (b) b.click(); }, 500); return true; }
    } catch (e) {}
    return false;
  }

  /* ---------- 접속 상태 ---------- */
  const live = new Map(), seenId = new Set(), subs = [], hooks = [], clients = [];
  let known = {}; try { known = JSON.parse(ls.get('semini_hub_friends')) || {}; } catch (e) {}
  let room = '', stay = 0, emitT = 0;
  const emit = () => { clearTimeout(emitT); emitT = setTimeout(() => subs.forEach(f => f()), 60); };
  const pub = (k, o, retain) => { const s = JSON.stringify(o); clients.forEach(c => { if (c.connected) c.publish(T + k, s, { qos: retain ? 1 : 0, retain: !!retain }); }); };
  const beat = () => pub('p/' + pid, { p: pid, s: SID, n: me.n, c: me.c, d: me.d, g: here, r: room, v: document.hidden ? 0 : 1 });
  const profile = away => { if (ls.get('semini_hub_char') || ls.get('jg_nick_is_custom') === 'true') pub('f/' + pid, { p: pid, n: me.n, c: me.c, d: me.d, t: Date.now(), ...score(), ...away }, true); };
  /* 놀이마당 오늘 기록 : [친구 두더지, 풍선 팡팡]. 내 정보에 함께 실어 보냄 */
  const day = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function score() { try { const o = JSON.parse(ls.get('semini_hub_score')); return o && o.bd === day() ? { bd: o.bd, b: o.b } : {}; } catch (e) { return {}; } }
  const okScore = b => Array.isArray(b) ? [0, 1].map(i => Math.max(0, Math.min(999, Math.floor(Number(b[i]) || 0)))) : [0, 0];
  function setScore(i, v) { const o = score().b || [0, 0], best = v > o[i]; if (best) { o[i] = v; ls.set('semini_hub_score', JSON.stringify({ bd: day(), b: o })); profile(); emit(); } return best; }
  function scores(i) { // 오늘 기록을 높은 순서로
    const m = {}, put = (n, c, d, b, mine) => { if (b[i] > 0 && (!m[n] || m[n].v < b[i])) m[n] = { n, c, d, v: b[i], mine }; };
    Object.values(known).forEach(k => { if (k.bd === day() && k.n !== me.n) put(k.n, k.c, k.d, okScore(k.b)); }); put(me.n, me.c, me.d, okScore(score().b), true);
    return Object.values(m).sort((a, b) => b.v - a.v);
  }
  const online = () => clients.some(c => c.connected);
  let bootAt = 0, failed = false;
  const state = () => online() ? 'on' : failed || (bootAt && Date.now() - bootAt > 14000) ? 'off' : 'wait';
  const retry = () => { bootAt = Date.now(); failed = false; if (clients.length) clients.forEach(c => { if (!c.connected) try { c.reconnect(); } catch (e) {} }); else boot(); emit(); setTimeout(emit, 14200); };
  function list() {
    const out = {}, now = Date.now();
    Object.values(known).forEach(k => { if (k.n !== me.n && now - k.t < 30 * 864e5 && (!out[k.n] || out[k.n].t < k.t)) out[k.n] = k.u > now ? { n: k.n, c: k.c, d: k.d || '', t: k.t, on: true, g: 'pinball', r: '', v: 1 } : { n: k.n, c: k.c, d: k.d || '', t: k.t, on: false }; });
    live.forEach(l => { if (l.n !== me.n && (!out[l.n] || !out[l.n].on || (l.v && !out[l.n].v))) out[l.n] = { n: l.n, c: l.c, d: l.d, t: now, on: true, g: l.g, r: l.r, v: l.v }; });
    return Object.values(out).sort((a, b) => (b.on - a.on) || (b.t - a.t));
  }
  function onPresence(o) {
    if (o.p === pid || !/^[a-z0-9]{8,24}$/.test(o.p)) return;
    const old = live.get(o.p);
    if (o.bye) { if (old && old.s === o.s && !old.stay) { old.at = Date.now() - 31000; } return; } // 게임으로 옮겨 가는 중일 수 있어 잠깐 기다림
    const n = txt(o.n, 14); if (!n) return;
    const g = GAMES[o.g] ? o.g : 'hub', st = Math.min(1800, Number(o.stay) || 0) * 1000;
    live.set(o.p, { s: o.s, n, c: okChar(o.c), d: decoStr(o.d), g, r: g !== 'hub' && GAMES[g].room ? txt(o.r, 40) : '', v: o.v ? 1 : 0, stay: st, at: Date.now() + (st ? st - 40000 : 0) });
    emit();
  }
  function onProfile(o) {
    const n = txt(o.n, 14); if (!n || o.p === pid || typeof o.t !== 'number' || o.t > Date.now() + 864e5) return;
    if (!known[o.p] || known[o.p].t < o.t || known[o.p].n !== n) { known[o.p] = { n, c: okChar(o.c), d: decoStr(o.d), bd: Number(o.bd) || 0, b: okScore(o.b), t: o.t, u: Math.min(Number(o.u) || 0, o.t + 12e5) }; ls.set('semini_hub_friends', JSON.stringify(Object.fromEntries(Object.entries(known).sort((a, b) => b[1].t - a[1].t).slice(0, 40)))); emit(); }
  }
  setInterval(() => {
    const now = Date.now(); let ch = false;
    live.forEach((l, k) => { if (now - l.at > 42000) { live.delete(k); ch = true; } }); if (ch) emit();
  }, 3000);
  setInterval(() => { if (!document.hidden) beat(); }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && clients.length && !online()) retry(); else beat(); }); // 폰을 켰을 때 끊겨 있으면 바로 다시 연결
  window.addEventListener('online', () => { if (bootAt && !online()) retry(); });
  window.addEventListener('pagehide', () => { if (!stay) pub('p/' + pid, { p: pid, s: SID, bye: 1 }); });
  window.addEventListener('storage', () => { const a = me.n + me.c; readMe(); if (a !== me.n + me.c) { beat(); emit(); } });
  if (here !== 'hub' && GAMES[here].room) setInterval(() => {
    const r = roomNow(), host = ss.get('semini_friend_host');
    if (r !== room) { room = r; beat(); }
    if (r && host && host.g === here && Date.now() - host.t < 9e5) { host.k = (host.k || 0) + 1; ss.set('semini_friend_host', host.k > 12 ? null : host); if (host.k % 3 === 1) pub('o', { i: host.i, p: pid, n: me.n, c: me.c, d: me.d, g: here, r }); if (host.k === 1) banner(`${host.to.join(', ')}님에게 방 번호를 보냈어요`); }
  }, 1500);

  /* ---------- 호출 주고받기 ---------- */
  let out = null; // 내가 보낸 호출
  function call(to, g, m) {
    out = { i: rid(), g, t: Date.now(), to: [] };
    pub('c', { i: out.i, p: pid, n: me.n, c: me.c, d: me.d, to: to || '', g, m: txt(m, 40) });
    return online();
  }
  function onCall(o) {
    const n = txt(o.n, 14); if (o.p === pid || n === me.n || !GAMES[o.g] || !n || (o.to && o.to !== me.n)) return;
    if (root && root.getElementById('a').firstChild) { banner(`${n}님도 ${GAMES[o.g].short} 한판을 신청했어요`); return; }
    const G = GAMES[o.g], reply = ok => pub('a', { i: o.i, p: pid, n: me.n, c: me.c, d: me.d, ok: ok ? 1 : 0 });
    horn(); try { navigator.vibrate && navigator.vibrate([120, 60, 120, 60, 260]); } catch (e) {}
    alertBox({
      c: o.c, d: o.d, title: `${n}님의 한판 신청!`, text: G.name, quote: txt(o.m, 40), secs: 40,
      note: here !== 'hub' ? '수락하면 지금 하던 게임에서 나가요' : '',
      yes: ['좋아, 붙자!', () => { reply(1); if (G.room) { ss.set('semini_friend_wait', { i: o.i, n, g: o.g, t: Date.now() }); banner(`${n}님이 방을 여는 중이에요. 열리면 바로 들어가요`, 25000); } else go(gameUrl(o.g)); }],
      no: ['다음에', () => reply(0)]
    });
  }
  function onAnswer(o) {
    if (!out || o.i !== out.i || o.p === pid) return; const n = txt(o.n, 14), G = GAMES[out.g];
    if (!o.ok) { banner(`${n}님은 다음에 하겠대요`); return; }
    out.to.push(n); const cur = out;
    const start = () => { ss.set('semini_friend_host', { i: cur.i, g: cur.g, to: cur.to, t: Date.now() }); if (here === cur.g) tryHost(); else go(gameUrl(cur.g)); };
    horn(true);
    alertBox({ c: o.c, d: o.d, title: `${n}님이 수락했어요!`, text: G.name, note: G.room ? (cur.g === 'score' ? '점수방을 열면 친구에게 바로 전해져요' : '게임에 들어가면 방이 저절로 열리고 친구가 들어와요') : '게임 화면으로 이동해요', secs: 60, yes: ['게임으로 가기', start], no: ['취소', () => {}] });
  }
  function onOpen(o) {
    const w = ss.get('semini_friend_wait'); if (!w || w.i !== o.i || Date.now() - w.t > 9e5 || !GAMES[o.g] || !GAMES[o.g].room) return;
    const r = txt(o.r, 40); if (!r) return; ss.set('semini_friend_wait', null);
    horn(true); const join = () => go(gameUrl(o.g, r));
    alertBox({ c: o.c, d: o.d, title: '방이 열렸어요!', text: `${w.n}님의 ${GAMES[o.g].name}`, secs: 5, auto: true, yes: ['바로 들어가기', join], no: ['안 갈래요', () => {}] });
  }
  function go(u) { const same = u.split('#')[0] === location.href.split('#')[0]; location.href = u; if (same) setTimeout(() => location.reload(), 50); }
  function tryHost() { const h = ss.get('semini_friend_host'); if (!h || h.g !== here || Date.now() - h.t > 6e5) return; const made = openRoom(); banner(made ? `${h.to.join(', ')}님과 할 방을 여는 중이에요` : here === 'score' ? '점수방을 열면 친구에게 바로 알려줘요' : '방을 만들면 친구에게 바로 알려줘요', 7000); }
  if (here === 'janggi') window.addEventListener('load', () => { // 커스텀 장기 닉네임이 처음 이름 그대로면 메인에서 정한 닉네임으로 맞춤
    try { const P = MJ.Store.get().profile; if (/^장기왕\d{4}$/.test(P.nick) && ls.get('jg_nick_is_custom') === 'true' && me.n !== '손님') { P.nick = me.n.slice(0, 12); MJ.Store.save(); MJ.UI.refreshMenu(); } } catch (e) {}
  });
  if (here !== 'hub') { const h = ss.get('semini_friend_host'); if (h && h.g === here) { if (GAMES[here].room) setTimeout(tryHost, here === 'janggi' ? 3500 : 2500); else ss.set('semini_friend_host', null); } }

  /* ---------- 콕 찌르기 (쉬는 친구에게 남겨 두면 다음에 들어왔을 때 보임) + 한마디 외치기 ---------- */
  const SAY = ['안녕!', '한판 할 사람?', 'ㅋㅋㅋㅋ', '축하해!', '잠깐만!', '또 봐!'], says = {};
  let pokes = [], pokeT = 0;
  function said(n, t) { says[n] = { t, at: Date.now() }; emit(); setTimeout(emit, 5100); if (API.onsay) API.onsay(n, t); }
  function say(k) { if (!SAY[k]) return; pub('e', { i: rid(), p: pid, n: me.n, k }); said(me.n, SAY[k]); return online(); }
  function poke(name) { const i = rid(); let hit = 0; Object.entries(known).forEach(([p, v]) => { if (v.n === name) { hit++; pub('k/' + p + '/' + pid, { i, n: me.n, c: me.c, d: me.d, t: Date.now() }, true); } }); return online() && hit > 0; }
  function onPoke(o, clear) {
    if (here !== 'hub') return; // 게임 중에는 그대로 두었다가 메인 화면에서 알려줌
    const n = txt(o.n, 14); clear(); if (!n || !once('k' + o.i) || typeof o.t !== 'number' || Date.now() - o.t > 14 * 864e5 || pokes.some(x => x.n === n)) return;
    pokes.push({ n, c: o.c, d: o.d, t: o.t }); clearTimeout(pokeT); pokeT = setTimeout(() => { const L = pokes; pokes = []; if (API.onpoke) API.onpoke(L); }, 1500);
  }

  /* ---------- 알림 창 (게임 화면과 섞이지 않게 따로 그림) ---------- */
  let root = null, boxTimer = 0;
  function ui() {
    if (root) return root;
    const h = document.createElement('div'); h.id = 'semini-friends'; h.style.cssText = 'position:fixed;inset:0;z-index:2147483600;pointer-events:none'; (document.body || document.documentElement).appendChild(h);
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown'].forEach(t => h.addEventListener(t, e => e.stopPropagation()));
    root = h.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      .veil{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,4,30,.66);pointer-events:auto;font-family:'Jua','Apple SD Gothic Neo','Malgun Gothic',sans-serif}
      .box{position:relative;width:min(100%,360px);margin-top:70px;padding:78px 20px 20px;border-radius:24px;border:2px solid transparent;text-align:center;color:#fff6d8;background:radial-gradient(90% 90% at 100% 0,rgba(214,24,72,.75),transparent 70%) padding-box,linear-gradient(165deg,#34195f,#150a33 72%) padding-box,linear-gradient(135deg,#fff3c4,#d9972f 22%,#7a4710 46%,#f3c765 70%,#8a5212 88%,#ffe9a8) border-box;box-shadow:0 24px 60px rgba(0,0,0,.7),0 0 70px rgba(255,170,60,.45);animation:pop .5s cubic-bezier(.3,1.6,.5,1)}
      .fig{position:absolute;left:50%;top:-92px;width:98px;height:161px;margin-left:-49px;animation:hop .7s ease-in-out infinite alternate}.fig img{position:absolute;inset:0;width:100%;height:100%}
      h3{margin:0;font-size:25px;font-weight:400;line-height:1.25;text-shadow:0 2px 4px #12052c;word-break:keep-all}
      p{margin:6px 0 0;font-size:18px;color:#ffd43b}.q{color:#fff;font-size:17px}.nt{font-size:14px;color:#ffd9c8}
      .row{display:flex;gap:9px;margin-top:18px}button{flex:1;min-height:52px;padding:10px 8px 7px;border-radius:14px;border:2px solid #fff0b8;font:inherit;font-size:18px;cursor:pointer;color:#ffe9d8;background:rgba(0,0,0,.35)}
      .y{flex:1.6;color:#5a1020;background:linear-gradient(180deg,#fff2a8,#ffd23a 45%,#f59a08 55%,#ffbf30);box-shadow:0 4px 0 #8a3c04}
      .bar{height:5px;margin-top:14px;border-radius:9px;background:rgba(0,0,0,.35);overflow:hidden}.bar i{display:block;height:100%;background:#ffd43b;animation:run linear both}
      .ban{position:absolute;left:50%;top:max(14px,env(safe-area-inset-top));max-width:92vw;padding:11px 20px 9px;border-radius:99px;text-align:center;word-break:keep-all;transform:translateX(-50%);font:400 16px 'Jua','Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#3a1230;background:linear-gradient(180deg,#fffaf0,#f8e3b4);border:2px solid #c98a1c;box-shadow:0 10px 24px rgba(0,0,0,.5);animation:pop .4s cubic-bezier(.3,1.6,.5,1)}
      @keyframes pop{from{opacity:0;scale:.6}}@keyframes hop{to{transform:translateY(-13px)}}@keyframes run{from{width:100%}to{width:0}}
    </style><div id="a"></div><div id="b"></div>`;
    return root;
  }
  function alertBox(o) {
    const a = ui().getElementById('a'); a.textContent = ''; clearTimeout(boxTimer);
    const el = (t, c, s) => { const n = document.createElement(t); if (c) n.className = c; if (s != null) n.textContent = s; return n; };
    const v = el('div', 'veil'), b = el('div', 'box'), im = figure(o); b.setAttribute('role', 'alertdialog');
    b.append(im, el('h3', '', o.title), el('p', '', o.text)); if (o.quote) b.append(el('p', 'q', '“' + o.quote + '”')); if (o.note) b.append(el('p', 'nt', o.note));
    const row = el('div', 'row'), close = f => { clearTimeout(boxTimer); a.textContent = ''; f && f(); };
    const n = el('button', '', o.no[0]), y = el('button', 'y', o.yes[0]); n.onclick = () => close(o.no[1]); y.onclick = () => close(o.yes[1]); row.append(n, y); b.append(row);
    const bar = el('div', 'bar'), i = el('i'); i.style.animationDuration = o.secs + 's'; bar.append(i); b.append(bar); v.append(b); a.append(v);
    boxTimer = setTimeout(() => close(o.auto ? o.yes[1] : null), o.secs * 1000);
  }
  let banT = 0;
  function banner(s, ms) { const b = ui().getElementById('b'); b.textContent = ''; const d = document.createElement('div'); d.className = 'ban'; d.setAttribute('role', 'status'); d.textContent = s; b.append(d); clearTimeout(banT); banT = setTimeout(() => { b.textContent = ''; }, ms || 4500); }
  let ac = null; const wake = () => { const C = window.AudioContext || window.webkitAudioContext; if (!ac && C) { try { ac = new C(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); };
  window.addEventListener('pointerup', wake, { once: true, passive: true });
  function horn(good) {
    if (!ac || ac.state !== 'running' || ls.get('semini_hub_sound') === 'off') return;
    (good ? [659, 784, 1047, 1319] : [523, 523, 523, 784, 659, 784]).forEach((f, i) => { const t = ac.currentTime + i * .13, o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = 2400; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.11, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(q); q.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .22); });
  }

  /* ---------- 새해 5분 전 : 게임 중인 친구에게도 알림 ---------- */
  if (here !== 'hub') setInterval(() => {
    const d = new Date(); if (d.getMonth() !== 11 || d.getDate() !== 31 || d.getHours() !== 23 || d.getMinutes() < 55 || ss.get('semini_ny_told')) return; ss.set('semini_ny_told', 1);
    alertBox({ c: me.c, d: me.d, title: '곧 새해 카운트다운!', text: '친구들과 함께 새해를 맞이해요', note: '메인 화면으로 이동해요', secs: 60, yes: ['메인으로 가기', () => go(SITE + 'index.html')], no: ['계속 게임하기', () => {}] });
  }, 20000);

  /* ---------- 서버 연결 ---------- */
  const once = i => { if (typeof i !== 'string' || seenId.has(i)) return false; seenId.add(i); if (seenId.size > 400) seenId.clear(); return true; };
  function connect() {
    if (clients.length) return;
    BROKERS.forEach(url => {
      let c; try { c = mqtt.connect(url, { clientId: 'semini_' + rid(), clean: true, connectTimeout: 7000, reconnectPeriod: 8000, keepalive: 25, will: { topic: T + 'p/' + pid, payload: JSON.stringify({ p: pid, s: SID, bye: 1 }), qos: 0, retain: false } }); } catch (e) { return; }
      clients.push(c);
      c.on('connect', () => { c.subscribe(T + '#', { qos: 0 }); c.publish(T + 'q', JSON.stringify({ p: pid })); beat(); profile(); emit(); });
      c.on('close', emit); c.on('error', () => {});
      c.on('message', (topic, buf) => {
        if (!topic.startsWith(T) || !buf.length || buf.length > 700) return; let o; try { o = JSON.parse(buf.toString()); } catch (e) { return; } if (!o || typeof o !== 'object') return;
        const part = topic.slice(T.length).split('/'), k = part[0];
        if (k === 'p') onPresence(o); else if (k === 'f') onProfile(o); else if (k === 'q') { if (o.p !== pid) setTimeout(beat, Math.random() * 600); }
        else if (k === 'c') { if (once('c' + o.i)) onCall(o); } else if (k === 'a') { if (once('a' + o.i + o.p)) onAnswer(o); } else if (k === 'o') onOpen(o);
        else if (k === 'k') { if (part[1] === pid) onPoke(o, () => c.publish(topic, '', { qos: 1, retain: true })); }
        else if (k === 'e') { if (o.p !== pid && once('e' + o.i) && SAY[o.k]) { const n = txt(o.n, 14); if (n) said(n, SAY[o.k]); } }
        else if (k === 'w') { if (o.p !== pid && once('w' + o.i) && API.onsky) { const n = txt(o.n, 14), w = txt(o.w, 10); if (n && w) API.onsky(n, w); } }
        else if (k === 's') { if (o.p !== pid && once('s' + o.i) && API.onsnack) { const n = txt(o.n, 14); if (n) API.onsnack(n, Math.floor(Number(o.k)) || 0); } }
        else if (k === 'x') { if (o.p !== pid && once('x' + o.i)) API.oncheer && API.oncheer(o); }
      });
      hooks.forEach(f => f(c));
    });
  }
  function boot() {
    bootAt = Date.now(); setTimeout(emit, 14200);
    if (window.mqtt && window.mqtt.connect) return connect();
    const s = document.createElement('script'); s.src = DIR + 'mqtt.min.js'; s.onload = connect; s.onerror = () => { s.remove(); failed = true; emit(); }; document.head.appendChild(s);
  }
  const API = window.SeminiFriends = {
    GAMES, CHARS, SAY, SITE, DECO, SEASON, me, pic, figure, deco, decoStr, list, call, online, state, retry, say, poke, alertBox, says, onsay: null, onpoke: null, gameUrl, go, banner,
    setScore, scores, onsky: null, onsnack: null,
    sky(w) { pub('w', { i: rid(), p: pid, n: me.n, w: txt(w, 10) }); }, snack(k) { pub('s', { i: rid(), p: pid, n: me.n, k }); },
    on(f) { subs.push(f); }, hook(f) { hooks.push(f); clients.forEach(f); },
    update() { readMe(); beat(); profile(); emit(); },
    leaveFor(g) { stay = 1; pub('p/' + pid, { p: pid, s: SID, n: me.n, c: me.c, d: me.d, g, v: 1, stay: 1200 }); profile({ u: Date.now() + 12e5 }); }, // 다른 사이트로 가는 게임(핀볼)은 20분 동안 하는 중으로 표시
    cheer(x) { pub('x', { i: rid(), p: pid, n: me.n, c: me.c, x }); }, oncheer: null
  };
  window.addEventListener('pageshow', () => { if (stay) { stay = 0; profile(); } readMe(); beat(); });
  const later = () => setTimeout(boot, here === 'hub' ? 300 : 2500);
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
