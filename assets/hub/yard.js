/* =========================================================
 * 세미니의 페스티벌 : 축제 열차, 놀이마당(미니게임 3종), 드론 쇼, 간식 쏘기, 숨은 별
 * 메인 화면(index.html)에서만 씀. 화면 밖이거나 쓰지 않을 때는 그리지 않음
 * 아이콘(fe 폴더) : Microsoft Fluent Emoji (MIT)
 * ========================================================= */
(function () {
  'use strict';
  const { $, $$, HUB, SND, FX, FRIENDS: F, SHEET, store, rand, pick, showToast, whenFree, reduceMotion, heroVideo } = window.HUBKIT;
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (t === 'button') n.type = 'button'; return n; };
  const img = (p, c, alt = '') => { const i = new Image(); i.src = HUB + p + '.webp'; i.alt = alt; i.draggable = false; if (c) i.className = c; return i; };
  const bold = s => { const b = el('b', '', s); return b.outerHTML; };
  const today = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const load = (k, base) => { try { const o = JSON.parse(store.get(k)); if (o && o.day === today()) return o; } catch (e) {} return { day: today(), ...base }; };
  const save = (k, o) => store.set(k, JSON.stringify(o));
  const CH = ['rabbit', 'bear', 'cat', 'dog', 'penguin', 'fox', 'panda', 'tiger', 'dragon', 'pig'];
  const doll = o => F ? F.figure(o) : img('ch/n_' + o.c, 'fig0');
  const me = () => F ? F.me : { n: '나', c: 'rabbit', d: '' };
  const pals = () => F ? F.list().slice(0, 8) : [];

  /* ============ 1. 축제 열차 ============ */
  (function train() {
    const box = $('#train'), t = el('button', 'train-run'); t.setAttribute('aria-label', '축제 열차, 누르면 기적 소리'); box.append(el('i', 'rail'), t); let sig = '';
    const wag = (c, ...inside) => { const w = el('span', 'wag'); w.append(...inside, img('yd/wag' + c, 'w')); return w; };
    function build() {
      const on = pals().filter(f => f.on), rest = pals().filter(f => !f.on), L = [me(), ...on, ...rest].slice(0, 4), s = JSON.stringify(L.map(f => [f.n, f.c, f.d])); if (s === sig) return; sig = s;
      const lo = el('span', 'loco'); lo.append(el('i', 'puff'), el('i', 'puff p2'), el('i', 'puff p3'), img('yd/loco', 'w'));
      const cars = L.map((f, i) => { const w = wag('rbgp'[i % 4], doll(f)); w.append(el('b', '', f.n)); return w; });
      cars.push(wag('rbgp'[L.length % 4], img('fe/gift', 'cargo c1'), img('fe/teddy', 'cargo c2'), img('fe/lolli', 'cargo c3')));
      t.replaceChildren(lo, ...cars); t.style.setProperty('--n', cars.length); t.style.animationDuration = 15 + cars.length * 2 + 's';
    }
    t.onclick = e => { SND.whistle(); if (e.clientX) FX.confetti(40); };
    build(); if (F) F.on(build);
  })();

  /* ============ 2. 드론 쇼 ============ 작은 불빛이 모여 그림과 글자를 만듦. 끝나면 완전히 사라짐 */
  const DRONE = (function () {
    const box = $('#drone'), cv = $('canvas', box), cap = $('span', box), g = cv.getContext('2d'), hero = $('.hero'); let busy = false, seen = true, W = 0, H = 0; const dots = {};
    if (window.IntersectionObserver) new IntersectionObserver(e => { seen = e[0].isIntersecting; }, { threshold: .35 }).observe(hero);
    const dot = c => dots[c] || (dots[c] = (() => { const d = document.createElement('canvas'); d.width = d.height = 20; const x = d.getContext('2d'), r = x.createRadialGradient(10, 10, 0, 10, 10, 10); r.addColorStop(0, '#fff'); r.addColorStop(.28, c); r.addColorStop(.5, c + '55'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 20, 20); return d; })());
    const PATH = { // 100 x 100 안에 그리는 그림
      heart: x => { x.moveTo(50, 92); x.bezierCurveTo(-18, 46, 14, -6, 50, 24); x.bezierCurveTo(86, -6, 118, 46, 50, 92); },
      star: x => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 21 : 50, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(50 + r * Math.cos(a), 52 + r * Math.sin(a)); } x.closePath(); },
      tree: x => { [[50, 0], [72, 30], [61, 30], [84, 58], [68, 58], [94, 86], [57, 86], [57, 100], [43, 100], [43, 86], [6, 86], [32, 58], [16, 58], [39, 30], [28, 30]].forEach(p => x.lineTo(...p)); x.closePath(); },
      rabbit: x => { x.ellipse(50, 66, 34, 31, 0, 0, 7); x.moveTo(44, 22); x.ellipse(34, 22, 10, 24, -.15, 0, 7); x.moveTo(76, 22); x.ellipse(66, 22, 10, 24, .15, 0, 7); },
      crown: x => { [[8, 84], [2, 26], [28, 52], [50, 10], [72, 52], [98, 26], [92, 84]].forEach(p => x.lineTo(...p)); x.closePath(); }
    };
    function points(w) { // 그림이나 글자를 점으로 바꿈
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; const P = PATH[w];
      if (P) { const k = H * .9 / 100; x.translate(W / 2 - 50 * k, H * .05); x.scale(k, k); x.beginPath(); P(x); x.fill(); }
      else { const L = w.length > 6 ? [w.slice(0, Math.ceil(w.length / 2)), w.slice(Math.ceil(w.length / 2))] : [w]; if (w.includes(' ') && w.length > 4) { const m = w.split(' '); L.splice(0, 9, m[0], m.slice(1).join(' ')); } let f = H * (L.length > 1 ? .5 : .74); x.font = `${f}px Jua, sans-serif`; f *= Math.min(1, W * .95 / Math.max(...L.map(l => x.measureText(l).width))); x.font = `${f}px Jua, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * f * 1.04)); }
      const d = x.getImageData(0, 0, W, H).data, get = s => { const o = []; for (let j = 0, r = 0; j < H; j += s * .87, r++) for (let i = (r % 2) * s / 2; i < W; i += s) if (d[((j | 0) * W + (i | 0)) * 4 + 3] > 120) o.push([i, j]); return o; };
      let s = P ? 8.5 : 4.4, o = get(s); while (o.length > 430) { s *= 1.08; o = get(s); } return o;
    }
    const COL = { heart: ['#ff4f86', '#ff8fb4'], star: ['#ffd43b', '#ffb01f'], tree: ['#3fe08a', '#3fe08a', '#ffd43b', '#ff5f74'], rabbit: ['#ffffff', '#ffc4e0'], crown: ['#ffd43b', '#ff9a2e'] }, TXT = [['#5fe0ff', '#9ff0ff'], ['#ffd43b', '#fff0a0'], ['#ff8fd0', '#ffc0e8'], ['#8dff9a', '#d8ffc0']];
    function play(list, who) {
      if (busy) return false; busy = true; W = Math.min(520, hero.clientWidth - 16); H = innerWidth < 700 ? 150 : 210; const R = Math.min(2, devicePixelRatio || 1); cv.width = W * R; cv.height = H * R; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      cap.textContent = who || ''; box.hidden = false; const N = [], IN = 1500, HOLD = who ? 4200 : 2600; let k = 0, t0 = 0, last = 0;
      function form(w) {
        const P = points(w), C = COL[w] || pick(TXT); P.sort(() => Math.random() - .5);
        while (N.length < P.length) N.push({ x: rand(0, W), y: H + rand(10, 60), a: 0, c: C[0] });
        N.forEach((d, i) => { d.sx = d.x; d.sy = d.y; d.sa = d.a; const q = P[i]; d.tx = q ? q[0] : rand(0, W); d.ty = q ? q[1] : -20; d.ta = q ? 1 : 0; d.w = rand(0, 380); d.c = C[i % C.length]; d.p = rand(0, 6.28); d.b = rand(-26, 26); });
      }
      const start = document.fonts ? document.fonts.load('40px Jua', '축제') : Promise.resolve();
      start.catch(() => {}).then(() => { form(list[0]); SND.swoosh(); requestAnimationFrame(go); });
      function go(ms) {
        if (!t0) t0 = ms; if (ms - last < 24) { requestAnimationFrame(go); return; } last = ms; // 1초에 약 30번만 그림
        const t = ms - t0, out = k >= list.length; g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H); if (!seen || document.hidden) { finish(); return; }
        for (const d of N) {
          const u = Math.max(0, Math.min(1, (t - d.w) / (IN - 380))), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; d.x = d.sx + (d.tx - d.sx) * e + Math.sin(e * 3.14) * d.b; d.y = d.sy + (d.ty - d.sy) * e; d.a = d.sa + (d.ta - d.sa) * e; if (d.a < .03) continue;
          const z = 7.5 + Math.sin(ms / 260 + d.p) * 1.4; g.globalAlpha = d.a; g.drawImage(dot(d.c), d.x - z / 2, d.y - z / 2, z, z);
        }
        if (!out && t > IN + HOLD) { k++; t0 = ms; if (k < list.length) { form(list[k]); SND.swoosh(); } else N.forEach(d => { d.sx = d.x; d.sy = d.y; d.sa = d.a; d.tx = d.x + rand(-60, 60); d.ty = -20; d.ta = 0; d.w = rand(0, 380); }); } else if (out && t > IN) { finish(); return; }
        requestAnimationFrame(go);
      }
      function finish() { box.hidden = true; busy = false; cv.width = cv.height = 1; }
      return true;
    }
    const auto = () => { if (seen && !document.hidden && !reduceMotion && BOOT.time !== 'day' && $('#play').hidden && !SHEET.shown && !document.body.classList.contains('at-gate') && !document.body.classList.contains('lite') && $('#ny').hidden) play({ xmas: ['tree', '메리 크리스마스', 'heart'], snow: ['rabbit', '새해 복', 'star'], none: ['heart', '세미니', 'crown'] }[BOOT.season]); setTimeout(auto, 55000); };
    setTimeout(auto, 7000);
    return { play, get busy() { return busy; } };
  })();
  let lastSky = 0;
  function skyWrite() {
    const inp = el('input'), go = el('button', 'hello-go', '하늘에 띄우기'), g = el('div', 'sky-pick'); inp.maxLength = 10; inp.placeholder = '10글자까지 (예: 홍구 바보)'; inp.setAttribute('aria-label', '하늘에 쓸 글자');
    const fire = w => { w = w.replace(/\s+/g, ' ').trim(); if (!w) { inp.focus(); return; } if (Date.now() - lastSky < 8000 || DRONE.busy) { showToast('드론이 돌아오는 중이에요. 조금 뒤에 다시 해주세요'); return; } lastSky = Date.now(); SHEET.close(); if (F) F.sky(w); setTimeout(() => { scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); setTimeout(() => DRONE.play([w], me().n + '님의 드론 쇼'), 900); }, 250); };
    ['사랑해', '한판 하자!', '생일 축하해', '내가 최고', '보고 싶다'].forEach(w => { const b = el('button', '', w); b.onclick = () => { inp.value = w; }; g.append(b); }); go.onclick = () => fire(inp.value);
    SHEET.open('드론으로 하늘에 글자 쓰기', [el('p', '', '지금 접속한 친구들 하늘에도 똑같이 나타나요'), inp, g, go]);
  }
  if (F) F.onsky = (n, w) => whenFree(() => { if (scrollY < innerHeight * .4) DRONE.play([w], n + '님의 드론 쇼'); else { const b = el('b', '', w); SND.bell(); showToast(`${bold(n)}님이 하늘에 썼어요: ${b.outerHTML}`); } });

  /* ============ 3. 간식 쏘기 ============ */
  const FOOD = [['hotdog', '핫도그'], ['oden', '어묵 꼬치'], ['potato', '군고구마'], ['cocoa', '따끈한 차'], ['softice', '아이스크림'], ['shaved', '빙수'], ['dango', '경단'], ['fries', '감자튀김'], ['donut', '도넛'], ['boba', '버블티'], ['dumpling', '만두'], ['lolli', '막대사탕']];
  let lastFood = 0;
  function rain(k) { // 간식 열네 개가 떨어졌다가 저절로 사라짐
    if (reduceMotion) return; const old = $('.rain'); if (old) old.remove(); const r = el('div', 'rain'); r.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 14; i++) { const x = img('fe/' + FOOD[k][0]); x.style.cssText = `left:${(i * 37) % 92}%;width:${rand(38, 66) | 0}px;--r:${rand(-200, 200) | 0}deg;animation-duration:${rand(1.7, 2.7).toFixed(2)}s;animation-delay:${(i * .09).toFixed(2)}s`; r.append(x); }
    document.body.append(r); setTimeout(() => r.remove(), 4200);
  }
  function snack(k) { if (Date.now() - lastFood < 4000) { showToast('아직 굽는 중이에요. 조금만 기다려주세요'); return; } lastFood = Date.now(); rain(k); SND.coin(); if (F) F.snack(k); const n = pals().filter(f => f.on).length; showToast(n ? `친구 ${n}명에게 <b>${FOOD[k][1]}</b> 쐈어요!` : `<b>${FOOD[k][1]}</b> 냠냠! 친구가 있을 때 쏘면 같이 먹어요`); }
  if (F) F.onsnack = (n, k) => { if (!FOOD[k] || document.hidden || !$('#play').hidden || document.body.classList.contains('at-gate')) return; rain(k); SND.coin(); showToast(`${bold(n)}님이 <b>${FOOD[k][1]}</b> 쐈어요!`); };

  /* ============ 4. 미니게임 화면 ============ */
  const PLAY = (function () {
    const box = $('#play'); let stop = null;
    function hide() { if (box.hidden) return; box.hidden = true; if (stop) stop(); stop = null; box.textContent = ''; document.body.classList.remove('playing'); heroVideo.play(); render(); }
    function close() { if (box.hidden) return; const back = history.state && history.state.play; hide(); if (back) history.back(); }
    function open(cls, title, tip) {
      const again = !box.hidden; if (stop) { stop(); stop = null; } box.textContent = ''; box.className = cls; const top = el('div', 'pl-top'), x = el('button', 'pl-x', '그만하기'), sc = el('b', 'pl-score', '0'), tm = el('div', 'pl-time'), bar = el('i'), st = el('div', 'pl-stage'), h = el('div', 'pl-tip', tip);
      x.onclick = close; tm.append(bar); top.append(x, el('span', 'pl-name', title), sc); box.append(top, tm, h, st); box.hidden = false; document.body.classList.add('playing'); const v = $('#hero-video'); if (v) v.pause(); if (!again) try { history.pushState({ play: 1 }, ''); } catch (e) {}
      return { box, st, sc, bar, tm, tip: h, onstop(f) { stop = f; } };
    }
    window.addEventListener('popstate', () => { if (!(history.state && history.state.play)) hide(); }); window.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    return { open, close };
  })();
  // 3, 2, 1 을 센 다음 정해진 시간 동안 진행하는 틀
  function timed(ui, secs, step, over) {
    let left = secs * 1000, prev = 0, id = 0, dead = false; const T = [], n = el('div', 'pl-count'); ui.st.append(n);
    [3, 2, 1].forEach((c, i) => T.push(setTimeout(() => { n.replaceChildren(el('b', '', c)); SND.drum(1); }, i * 600))); T.push(setTimeout(() => { n.replaceChildren(el('b', '', '시작!')); SND.coin(); id = requestAnimationFrame(loop); T.push(setTimeout(() => n.remove(), 550)); }, 1800));
    function loop(ms) { if (dead) return; const d = prev ? Math.min(100, ms - prev) : 16; prev = ms; left -= d; ui.bar.style.transform = `scaleX(${Math.max(0, left / secs / 1000)})`; if (left <= 0) { dead = true; over(); return; } step(d, 1 - left / secs / 1000); id = requestAnimationFrame(loop); }
    ui.onstop(() => { dead = true; cancelAnimationFrame(id); T.forEach(clearTimeout); });
    return { add(s) { left = Math.min(secs * 1000, left + s * 1000); } };
  }
  const float = (st, x, y, s, c) => { const f = el('i', 'pl-pt ' + (c || ''), s); f.style.left = x + 'px'; f.style.top = y + 'px'; st.append(f); setTimeout(() => f.remove(), 700); };
  function result(ui, i, v, again) {
    const best = F ? F.setScore(i, v) : false, R = F ? F.scores(i) : [], c = el('div', 'pl-end'), b = el('div', 'pl-card'); b.append(doll(me()), el('small', '', best ? '오늘의 내 최고 기록!' : '이번 점수'), el('b', '', v + '점'));
    if (R.length) { const ol = el('ol'); R.slice(0, 5).forEach((r, k) => { const li = el('li', r.mine ? 'mine' : ''); li.append(k ? el('i', '', k + 1) : img('fe/medal'), el('span', '', r.n), el('em', '', r.v + '점')); ol.append(li); }); b.append(el('p', '', '오늘의 순위'), ol); }
    const row = el('div', 'pl-row'), a = el('button', 'hello-go', '한 번 더!'), z = el('button', '', '나가기'); a.onclick = again; z.onclick = PLAY.close; row.append(z, a); b.append(row); c.append(b); ui.st.append(c); if (best || v > 0) { SND.win(); FX.confetti(best ? 150 : 70); } else SND.bad();
  }

  /* ---- 친구 두더지 : 친구 얼굴이 튀어나오면 뿅망치로 톡! ---- */
  function mole() {
    const ui = PLAY.open('mole', '친구 두더지', '친구는 +1, 황금 동물은 +3, 내 얼굴은 -2'), grid = el('div', 'ml-grid'), C = [], mine = me(), P = pals().map(f => ({ c: f.c, d: f.d, n: f.n })); let pts = 0, next = 0; while (P.length < 5) P.push({ c: pick(CH), d: '', n: '' });
    const ham = img('yd/hammer', 'ham'); for (let i = 0; i < 9; i++) { const c = el('button', 'ml'), up = el('span', 'up'), nm = el('b'); c.setAttribute('aria-label', '구멍 ' + (i + 1)); c.append(up, img('yd/pot', 'pot'), nm); const o = { c, up, nm, on: false, t: 0 }; c.onpointerdown = e => { e.preventDefault(); hit(o); }; C.push(o); grid.append(c); }
    ui.st.append(grid, ham);
    function rise(o, k) { const r = Math.random(); o.k = r < .13 ? 'gold' : r < .27 ? 'me' : 'pal'; const f = o.k === 'me' ? mine : pick(P); o.up.replaceChildren(o.k === 'gold' ? img('st/' + pick(['g_rabbit', 'g_tiger', 'g_dragon']), 'gold') : doll(f)); o.nm.textContent = o.k === 'gold' ? '' : o.k === 'me' ? '나!' : f.n; o.c.className = 'ml on k-' + o.k; o.on = true; o.t = 1250 - k * 560; }
    function sink(o) { o.on = false; o.t = 260; o.c.classList.remove('on'); }
    function hit(o) {
      const a = o.c.getBoundingClientRect(), b = ui.st.getBoundingClientRect(), x = a.left - b.left + a.width / 2, y = a.top - b.top; ham.style.left = x + 'px'; ham.style.top = y + 'px'; ham.classList.remove('go'); void ham.offsetWidth; ham.classList.add('go'); if (!o.on || ui.box.querySelector('.pl-end')) return;
      const v = o.k === 'gold' ? 3 : o.k === 'me' ? -2 : 1; pts = Math.max(0, pts + v); ui.sc.textContent = pts; o.on = false; o.t = 380; o.c.classList.add('hit'); setTimeout(() => o.c.classList.remove('on', 'hit'), 240); float(ui.st, x, y, v > 0 ? '+' + v : v, v < 0 ? 'bad' : v > 1 ? 'gold' : ''); if (v < 0) SND.bad(); else if (v > 1) SND.coin(); else SND.drum(0); try { navigator.vibrate && navigator.vibrate(v < 0 ? 90 : 18); } catch (e) {}
    }
    timed(ui, 30, (d, k) => { C.forEach(o => { o.t -= d; if (o.on && o.t <= 0) sink(o); }); next -= d; if (next <= 0) { const E = C.filter(o => !o.on && o.t <= 0); if (E.length > 3) rise(pick(E), k); next = 640 - k * 360; } }, () => { C.forEach(o => { o.on = false; o.c.classList.remove('on'); }); result(ui, 0, pts, mole); });
  }

  /* ---- 풍선 팡팡 : 올라오는 풍선 터뜨리기 ---- */
  function balloon() {
    const ui = PLAY.open('bal', '풍선 팡팡', '별 +5, 선물은 시간 +2초, 폭탄은 -3'), L = new Set(); let pts = 0, next = 0, H = ui.st.clientHeight, W = ui.st.clientWidth, combo = 0, lastHit = 0;
    const T = timed(ui, 25, (d, k) => { next -= d; if (next <= 0) { spawn(k); next = 330 - k * 170; } L.forEach(o => { o.y -= o.v * d; o.e.style.transform = `translate(${o.x + Math.sin(o.y / 46 + o.p) * 10}px, ${o.y}px)`; if (o.y < -110) { L.delete(o); o.e.remove(); } }); }, () => { L.forEach(o => o.e.remove()); result(ui, 1, pts, balloon); });
    function spawn(k) {
      const r = Math.random(), t = r < .09 ? 'star' : r < .15 ? 'gift' : r < .28 ? 'bomb' : 'ball', w = t === 'ball' ? rand(62, 88) : 70, e = el('span', 'bl ' + t), o = { e, t, x: rand(4, W - w - 12), y: H + 10, v: rand(.17, .25) + k * .17, p: rand(0, 6) }; e.style.width = w + 'px';
      e.append(t === 'ball' ? img('base/ball') : img('fe/' + t)); if (t === 'ball') e.firstChild.style.filter = `hue-rotate(${pick([0, 38, 130, 205, 275, 320])}deg)`; e.style.transform = `translate(${o.x}px, ${o.y}px)`;
      e.onpointerdown = ev => { ev.preventDefault(); if (!L.has(o)) return; L.delete(o); const now = performance.now(); combo = now - lastHit < 700 && t !== 'bomb' ? combo + 1 : 0; lastHit = now; const v = t === 'star' ? 5 : t === 'gift' ? 1 : t === 'bomb' ? -3 : 1; if (t === 'gift') T.add(2); pts = Math.max(0, pts + v); ui.sc.textContent = pts; float(ui.st, o.x + w / 2, o.y, t === 'gift' ? '+2초' : combo > 3 && t === 'ball' ? combo + '연속!' : v > 0 ? '+' + v : v, t === 'bomb' ? 'bad' : t === 'ball' ? '' : 'gold'); e.classList.add('pop'); setTimeout(() => e.remove(), 190); if (t === 'bomb') SND.bad(); else if (t === 'ball') SND.pop(); else SND.coin(); };
      L.add(o); ui.st.append(e);
    }
  }

  /* ---- 인형뽑기 : 하루 세 번, 뽑은 인형은 스티커 모음으로 ---- */
  const tries = () => load('semini_hub_claw', { left: 3 });
  function claw() {
    const s = tries(); if (s.left <= 0) { showToast('오늘은 세 번 다 했어요. 내일 또 와요!'); return; }
    const ui = PLAY.open('clw', '인형뽑기', '집게가 인형 바로 위에 왔을 때 눌러주세요'), cab = el('div', 'cab'), rope = el('div', 'rope'), a = img('yd/claw0', 'cl'), b = img('yd/claw1', 'cl shut'), hold = el('span', 'hold'), btn = el('button', 'hello-go drop', '내리기!'); ui.tm.style.visibility = 'hidden'; ui.sc.textContent = `${s.left}번`;
    rope.append(el('i'), hold, a, b); const K = CH.slice().sort(() => Math.random() - .5).slice(0, 8), rare = Math.random() < .5 ? pick(['g_rabbit', 'g_tiger', 'g_dragon']) : ''; if (rare) K[pick([5, 6, 7])] = rare; // 뒷줄에 황금 인형이 숨어 있을 때가 있음
    ui.st.append(cab, btn); cab.append(el('div', 'glass'), rope); const W = cab.clientWidth, D = K.map((k, i) => { const back = i > 4, e = img('st/' + k, 'dl' + (back ? ' back' : '')), x = back ? W * (.36 + (i - 5) * .22) : W * (.27 + i * .152); e.style.left = x + 'px'; e.style.setProperty('--r', rand(-14, 14) + 'deg'); cab.append(e); return { k, e, x, back }; }); cab.append(el('div', 'chute', '나오는 곳'));
    let t = rand(0, 6), prev = 0, id = 0, mode = 'move', x = W / 2, y = 0; const T = [], wait = (f, ms) => T.push(setTimeout(f, ms)), at = () => { rope.style.transform = `translate(${x}px, ${y}px)`; };
    const loop = ms => { const d = prev ? Math.min(60, ms - prev) : 16; prev = ms; if (mode !== 'move') return; t += d / 900; x = W * (.58 + .34 * Math.sin(t)); at(); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop);
    ui.onstop(() => { cancelAnimationFrame(id); T.forEach(clearTimeout); });
    btn.onclick = () => {
      if (mode !== 'move') return; mode = 'down'; btn.disabled = true; const n = tries(); n.left--; save('semini_hub_claw', n); ui.sc.textContent = n.left + '번'; SND.swoosh();
      const N = D.filter(o => o.e.isConnected).map(o => ({ o, d: Math.abs(o.x - x) + (o.back ? 5 : 0) })).sort((p, q) => p.d - q.d)[0], lim = N && N.o.k[1] === '_' ? 13 : 21, win = N && N.d < lim && (N.d < lim * .6 || Math.random() < .55), H = cab.clientHeight, deep = H * (N && N.o.back ? .37 : .5);
      const go = (nx, ny, ms, ease = 'ease-in-out') => { x = nx; y = ny; rope.style.transition = `transform ${ms}ms ${ease}`; at(); };
      go(x, deep, 950, 'cubic-bezier(.5, 0, .7, 1)');
      wait(() => { rope.classList.add('closed'); SND.tick(); if (win) { N.o.e.remove(); hold.replaceChildren(img('st/' + N.o.k)); } else if (N && N.d < 34) N.o.e.classList.add('wig'); }, 1000);
      wait(() => go(x, 0, 1050), 1300); wait(() => go(W * .12, 0, 900), 2400);
      wait(() => { rope.classList.remove('closed'); if (win) { hold.classList.add('fall'); SND.coin(); } else { SND.bad(); ui.tip.textContent = N && N.d < 34 ? '아깝다! 살짝 빗나갔어요' : '헛손질! 다시 해봐요'; } }, 3350);
      wait(() => { if (win) { const k = N.o.k; if (tries().left <= 0) showToast('오늘 뽑기는 여기까지! 내일 또 와요'); PLAY.close(); setTimeout(() => window.hubPrize(k, '인형을 뽑았어요!'), 350); return; } hold.replaceChildren(); hold.classList.remove('fall'); rope.style.transition = ''; if (tries().left > 0) { btn.disabled = false; mode = 'move'; prev = 0; t = -Math.PI / 2; x = W * .24; id = requestAnimationFrame(loop); } else { btn.textContent = '내일 또 만나요'; } }, 4250);
    };
  }

  /* ============ 5. 숨은 별 세 개 찾기 ============ 날마다 자리가 바뀜 */
  const STARS = (function () {
    const spots = ['.pass', '#gift', '#plaza', '#yard', '.board', '.game-item:nth-child(2)', '.game-item:nth-child(5)', '.game-item:nth-child(7)', '#guest', 'footer'].filter(k => $(k) && (F || k !== '#plaza')); let r = today() % 99991, s = load('semini_hub_stars', { got: [] }); const rnd = () => (r = (r * 1103 + 12345) % 99991) / 99991, L = [];
    while (L.length < 3 && spots.length) L.push(spots.splice(Math.floor(rnd() * spots.length), 1)[0]);
    L.forEach((k, i) => { const left = rnd() < .5; if (s.got.includes(i)) return; const h = $(k), b = el('button', 'hid ' + (left ? 'l' : 'r')); b.setAttribute('aria-label', '숨은 별'); b.append(img('fe/star')); if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; h.append(b);
      b.onclick = e => { e.stopPropagation(); s = load('semini_hub_stars', { got: [] }); if (s.got.includes(i)) return; s.got.push(i); save('semini_hub_stars', s); b.classList.add('got'); setTimeout(() => b.remove(), 700); SND.coin(); render(); if (s.got.length >= 3) setTimeout(() => window.hubPrize('', '숨은 별을 다 찾았어요!'), 800); else showToast(`숨은 별 발견! <b>${s.got.length}/3</b>`); }; });
    return { get n() { return load('semini_hub_stars', { got: [] }).got.length; } };
  })();

  /* ============ 6. 놀이마당 ============ */
  let R = {};
  function render() {
    if (!R.cards) return; [0, 1].forEach(i => { const L = F ? F.scores(i) : [], a = L[0]; R.cards[i].textContent = a ? `1등 ${a.n} ${a.v}점` : '첫 기록에 도전'; }); const n = tries().left; R.cards[2].textContent = n ? `오늘 ${n}번 남음` : '내일 또 와요';
    $$('i', R.stars).forEach((x, i) => x.classList.toggle('on', i < STARS.n)); R.stars.lastChild.textContent = STARS.n >= 3 ? '오늘의 숨은 별을 다 찾았어요!' : '축제장 어딘가에 숨은 별 3개를 찾으면 스티커를 드려요';
  }
  (function yard() {
    const y = $('#yard'), h = el('div', 'yd-head'), g = el('div', 'yd-games'); h.append(el('h2', '', '놀이마당'), el('span', '', '친구들과 오늘의 1등 대결')); R.cards = [];
    [['mole', '친구 두더지', mole, () => [img('st/' + pick(CH), 'a'), img('yd/hammer', 'b')]], ['bal', '풍선 팡팡', balloon, () => [img('base/ball', 'a'), img('base/ball', 'b'), img('fe/boom', 'c')]], ['clw', '인형뽑기', claw, () => [img('yd/claw1', 'a'), img('st/bear', 'b')]]].forEach(([c, n, f, pics]) => { const b = el('button', 'yd-card ' + c), p = el('span', 'pic'), s = el('small'); p.append(...pics()); b.append(p, el('b', '', n), s); b.onclick = () => { SND.tick(); f(); }; R.cards.push(s); g.append(b); });
    const sky = el('button', 'yd-sky'), dots = el('span', 'dots'); for (let i = 0; i < 9; i++) dots.append(el('i')); const st = el('span'); st.append(el('b', '', '드론으로 하늘에 글자 쓰기'), el('small', '', '친구들 하늘에도 똑같이 나타나요')); sky.append(dots, st); sky.onclick = skyWrite;
    const food = el('div', 'yd-food'); FOOD.forEach(([k, n], i) => { const b = el('button'); b.append(img('fe/' + k), document.createTextNode(n)); b.onclick = () => snack(i); food.append(b); });
    R.stars = el('div', 'yd-stars'); R.stars.append(el('i'), el('i'), el('i'), el('span'));
    y.prepend(h, g, sky, el('div', 'yd-t', '친구들에게 간식 쏘기'), food, R.stars); render(); if (F) F.on(render); document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  })();
})();
