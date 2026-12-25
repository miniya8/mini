/* =========================================================
 * 세미니의 페스티벌 : 축제 열차, 드론 쇼
 * 메인 화면(index.html)에서만 씀. 화면 밖이거나 쓰지 않을 때는 그리지 않음
 * 아이콘(fe 폴더) : Microsoft Fluent Emoji (MIT)
 * ========================================================= */
(function () {
  'use strict';
  const { $, HUB, SND, FX, FRIENDS: F, SHEET, rand, pick, reduceMotion } = window.HUBKIT;
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; if (t === 'button') n.type = 'button'; return n; };
  const img = (p, c, alt = '') => { const i = new Image(); i.src = HUB + p + '.webp'; i.alt = alt; i.draggable = false; if (c) i.className = c; return i; };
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
  (function drones() {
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
    const auto = () => { if (seen && !document.hidden && !reduceMotion && BOOT.time !== 'day' && !SHEET.shown && !document.body.classList.contains('at-gate') && !document.body.classList.contains('lite') && $('#ny').hidden) play({ xmas: ['tree', '메리 크리스마스', 'heart'], snow: ['rabbit', '새해 복', 'star'], none: ['heart', '세미니', 'crown'] }[BOOT.season]); setTimeout(auto, 55000); };
    setTimeout(auto, 7000);
  })();
})();
