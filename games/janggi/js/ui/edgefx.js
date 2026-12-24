/* =========================================================
 * v4.70 테두리 효과 (MJ.EdgeFX) — 판 그림판(캔버스)을 다시 칠하지 않는 가벼운 연출
 *  모든 움직임은 요소의 transform·opacity 만 바꿈 → 그래픽 장치가 알아서 움직이고, 게임 코드는 시작할 때 한 번만 일함
 *  .efx     판 배경 바로 위, 이펙트·판 선·기물보다 아래 (아무것도 가리지 않음)
 *  .efx-out 판 바깥으로 튀는 조각 (판에서 멀어지기만 함)
 *   1) fire   연속 잡기 불길 테두리      2) stamp  붓글씨 '격파' 도장 (차·포)
 *   3) shock  테두리 충격 물결           4) bits   스킨별 조각
 *   5) turn   차례 빛 한 바퀴            6) touch  손끝 효과
 *   7) tide   형세 기운                  8) check·relief 장군 번쩍·풀림
 *  설정: edgeFx(1~5·7·8) · touchFx(6). 새 스킨은 KIND 에 조각 모양 한 줄 (없으면 빛 조각)
 *  주의: 여기에 매 장면 도는 코드(requestAnimationFrame)를 넣지 말 것
 * ========================================================= */
MJ.EdgeFX = (function () {
  const set = () => MJ.Store.get().settings, on = () => set().edgeFx !== false && set().vfx !== false && !document.hidden;
  const KIND = { warlord: 'spark5', gundam: 'chip', wuxia: 'leaf', bleach: 'crescent', greek: 'feather', mukbang: 'sprinkle', demon: 'petal', jujutsu: 'shard', soccer2: 'ball', kof2: 'star', base2: 'baseball', hero2: 'star', doll2: 'heart', dessert: 'sprinkle',
    origami: 'crane', steampunk: 'gear', zodiac: 'star', paladin: 'feather', xmas: 'star', beasts: 'petal', dragons: 'shard', cards: 'diamond', halloween: 'crescent', magical: 'heart', joseon: 'petal', clockwork: 'gear', splash: 'drop', hanbok: 'petal', meteor: 'chip', meteorw: 'star' };
  let wrap = null, box = null, out = null, W = 0, H = 0, ox = 0, oy = 0, L = null, streak = { side: '', n: 0 }, fireT = 0, dots = [], di = 0, tideV = -1;
  const el = (cls, par) => { const e = document.createElement('div'); e.className = cls; par.appendChild(e); return e; };
  const sideCol = s => (MJ.CONFIG.sides[s] || {}).aura || '#ffd86a';
  const skinOf = (s, t) => { try { return MJ.ThemeFX.skinOf(L, s, t || 'R'); } catch (e) { return null; } };
  const colOf = (s, t) => { try { return MJ.UnitFX.colOf(L, s, t || 'R'); } catch (e) { return sideCol(s); } };

  function measure() {
    if (!wrap) return; W = wrap.clientWidth; H = wrap.clientHeight; const a = wrap.getBoundingClientRect(), b = out.parentElement.getBoundingClientRect(); ox = a.left - b.left; oy = a.top - b.top;
  }
  function mount() {   // 판 배경(ambC)이 자리 잡은 뒤 그 바로 위에 끼움
    if (box && box.isConnected) return true; const cv = document.getElementById('gameCanvas'), lay = cv && cv.parentElement.querySelector('.bd-lay'); if (!lay) return false;
    wrap = cv.parentElement; box = document.createElement('div'); box.className = 'efx'; wrap.insertBefore(box, lay.nextSibling);
    box.innerHTML = '<div class="efx-tide top"></div><div class="efx-tide bot"></div><div class="efx-edge red"></div><div class="efx-edge blue"></div>';
    out = el('efx-out', document.getElementById('scr-game')); dots = Array.from({ length: 24 }, () => el('efx-dot', box)); fires = {};
    if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(wrap); measure(); return true;
  }
  const ready = () => on() && mount() && W > 50 && document.getElementById('scr-game').classList.contains('active');

  /* ---------- 테두리 길 따라 도는 빛 ---------- */
  function at(s) { const w = W - 6, h = H - 6, P = 2 * (w + h); s = ((s % P) + P) % P; return s < w ? [3 + s, 3] : s < w + h ? [3 + w, 3 + s - w] : s < 2 * w + h ? [3 + w - (s - w - h), 3 + h] : [3, 3 + h - (s - 2 * w - h)]; }
  function nearest(x, y) { const w = W - 6, h = H - 6, d = [y, W - x, H - y, x], k = d.indexOf(Math.min(...d)); return [k === 0 ? x : k === 1 ? w + y : k === 2 ? 2 * w + h - x : 2 * (w + h) - y, k]; }
  function run(s0, dist, dur, col, size, n, a) {
    const w = W - 6, h = H - 6, P = 2 * (w + h), dir = Math.sign(dist), D = Math.abs(dist), stops = [0, D];
    for (let k = -2; k < 4; k++) [0, w, w + h, 2 * w + h].forEach(c => { const q = (c + k * P - s0) * dir; if (q > 1 && q < D - 1) stops.push(q); });   // 모서리마다 꺾임
    stops.sort((p, q) => p - q); const pos = stops.map(q => at(s0 + dir * q));
    for (let i = 0; i < n; i++) {
      const e = dots[di++ % dots.length], k = 1 - i / n * 0.75; e.style.background = `radial-gradient(circle, ${i ? col : '#fff'} 0%, ${col} 28%, transparent 70%)`; e.getAnimations().forEach(q => q.cancel());
      e.animate(stops.map((q, j) => ({ offset: q / D, transform: `translate(${pos[j][0].toFixed(1)}px,${pos[j][1].toFixed(1)}px) scale(${(size * k).toFixed(2)})`, opacity: j === stops.length - 1 ? 0 : a * k })), { duration: dur, delay: i * 20, easing: 'linear', fill: 'none' });
    }
  }
  function turn(side, view) {
    if (!ready()) return; const w = W - 6, h = H - 6, bot = side === view; run(bot ? 1.5 * w + h : 0.5 * w, 2 * (w + h), 1050, sideCol(side), 1, 9, 0.9);
  }
  function shock(x, y, col, big) { const [s] = nearest(x, y), d = (W + H) * (big ? 0.95 : 0.6); run(s, d, big ? 620 : 480, col, big ? 1.5 : 1.1, 7, 1); run(s, -d, big ? 620 : 480, col, big ? 1.5 : 1.1, 7, 1); }

  /* ---------- 조각 ---------- */
  const pics = new Map();
  function pic(kind, col) {
    const key = kind + col; let c = pics.get(key); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 44; const g = c.getContext('2d'); g.translate(22, 22);
    const fx = MJ.ThemeFX && MJ.ThemeFX._fx; if (kind === 'spark5' || !fx || !fx.drawP) { g.drawImage(MJ.glowSprite(col), -20, -20, 40, 40); }
    else fx.drawP(g, { shape: kind, col, size: 11, x: 0, y: 0, vx: 1, vy: 0, a: 1, age: 0, life: 1, grow: 0, fadeIn: 0, wob: 0, rot: 0.4, ph: 0.3, add: false });
    pics.set(key, c); if (pics.size > 40) pics.delete(pics.keys().next().value); return c;
  }
  const pool = { in: [], out: [] }; let live = 0;   // 조각은 새로 만들지 않고 돌려씀
  function fling(par, src, x, y, vx, vy, gy, dur, sc) {
    const Q = pool[par === out ? 'out' : 'in']; let c = Q.find(e => !e._on && e._src === src) || Q.find(e => !e._on);
    if (!c) { if (Q.length >= 40) return; c = document.createElement('canvas'); c.className = 'efx-bit'; c.width = c.height = 44; c._g = c.getContext('2d'); par.appendChild(c); Q.push(c); }
    if (c._src !== src) { c._src = src; c._g.clearRect(0, 0, 44, 44); c._g.drawImage(src, 0, 0); } c._on = true; live++; const r = (Math.random() - 0.5) * 900, K = [0, 0.35, 0.7, 1], end = () => { if (c._on) { c._on = false; live--; } };
    const a = c.animate(K.map(u => ({ offset: u, transform: `translate(${(x + vx * u).toFixed(1)}px,${(y + vy * u + gy * u * u).toFixed(1)}px) rotate(${(r * u).toFixed(0)}deg) scale(${(sc * (1 - u * 0.35)).toFixed(2)})`, opacity: u < 0.6 ? 1 : (1 - u) / 0.4 })), { duration: dur, easing: 'linear' }); a.onfinish = a.oncancel = end;
  }
  function bits(x, y, side, t, big) {
    let [, k] = nearest(x, y); if (live > 40) return; if ((k === 1 && innerWidth - ox - W < 40) || (k === 3 && ox < 40)) k = y < H / 2 ? 0 : 2;   // 화면 끝에 붙은 옆면이면 위·아래로
    const src = pic(KIND[skinOf(side, t)] || 'spark5', colOf(side, t)), X = k === 1 ? W : k === 3 ? 0 : x, Y = k === 0 ? 0 : k === 2 ? H : y, nx = k === 1 ? 1 : k === 3 ? -1 : 0, ny = k === 0 ? -1 : k === 2 ? 1 : 0;
    for (let i = 0, n = big ? 12 : 7; i < n; i++) { const s = (Math.random() - 0.5) * W * 0.4, v = 60 + Math.random() * (big ? 110 : 70); fling(out, src, ox + X + (ny ? s * 0.6 : 0) - 22, oy + Y + (nx ? s * 0.6 : 0) - 22, nx * v + (ny ? s * 0.5 : 0), ny * v + (nx ? s * 0.4 - 30 : 0), nx ? 70 : 0, 700 + Math.random() * 450, 0.45 + Math.random() * 0.45); }
  }

  /* ---------- 불길 테두리 ---------- */
  let fires = {};
  function strip(col, seed) {   // 불꽃을 이어 붙인 띠 한 장
    const c = document.createElement('canvas'); c.width = 512; c.height = 84; const g = c.getContext('2d'); for (let i = 0; i < 15; i++) { const s = 21 + (i * 7 + seed) % 11; MJ.GFX4.drawFlame(g, col, ((i * 0.37 + seed * 0.21) % 1), 0, i / 14 * 512, 74, s); } return c;
  }
  function fireOf(side) {
    if (fires[side]) return fires[side]; if (!(MJ.GFX4 && MJ.GFX4.ready())) return null; const col = colOf(side), f = document.createElement('div'); f.className = 'efx-fire';
    const A = strip(col, 1), B = strip(col, 6); ['b', 't', 'l', 'r'].forEach(k => { const d = el('efx-fs ' + k, f); [A, B].forEach((src, i) => { let c = src; if (k !== 'b') { c = document.createElement('canvas'); c.width = 512; c.height = 84; c.getContext('2d').drawImage(src, 0, 0); } c.className = 'v' + i; d.appendChild(c); }); });
    box.insertBefore(f, box.firstChild); return (fires[side] = f);
  }
  function layFire(f) { const h = Math.max(26, W * 0.085); f.querySelectorAll('.efx-fs').forEach(d => { const v = d.classList.contains('l') || d.classList.contains('r'), len = v ? H : W, c = d.classList; d.style.width = len + 'px'; d.style.height = h + 'px';
    d.style.transform = c.contains('b') ? `translate(0px,${H - h}px)` : c.contains('t') ? `translate(0px,${h}px) scaleY(-1)` : c.contains('l') ? `translate(${h}px,0px) rotate(90deg)` : `translate(${W - h}px,${H}px) rotate(-90deg)`; }); }
  function fire(side, n) {
    const f = fireOf(side); if (!f) return; layFire(f); f.style.setProperty('--fk', Math.min(1, 0.5 + n * 0.14).toFixed(2)); f.style.opacity = Math.min(1, 0.45 + n * 0.15); f.classList.add('on'); clearTimeout(fireT); fireT = setTimeout(calmFire, 5200 + n * 500);
  }
  function calmFire() { clearTimeout(fireT); Object.values(fires).forEach(f => { f.style.opacity = 0; setTimeout(() => { if (f.style.opacity === '0') f.classList.remove('on'); }, 900); }); }   // 다 꺼지면 움직임도 멈춤 → 쉬는 동안 부담 없음

  /* ---------- 붓글씨 도장 ---------- */
  const stamps = {};
  function stampPic(t) {
    if (stamps[t]) return stamps[t]; const c = document.createElement('canvas'); c.width = 360; c.height = 210; const g = c.getContext('2d'), ok = document.fonts && document.fonts.check('100px "Nanum Brush Script"'); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.translate(150, 104); g.rotate(-0.09); g.font = '168px "Nanum Brush Script", "Black Han Sans", sans-serif'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = 'rgba(20,8,6,.82)'; g.strokeText('격파', 0, 0); g.fillStyle = '#fff6e6'; g.fillText('격파', 0, 0); g.restore();
    g.save(); g.translate(298, 142); g.rotate(0.12); g.fillStyle = '#d2202c'; g.beginPath(); g.roundRect ? g.roundRect(-40, -40, 80, 80, 12) : g.rect(-40, -40, 80, 80); g.fill(); g.strokeStyle = '#ffe9dc'; g.lineWidth = 5; g.strokeRect(-30, -30, 60, 60); g.fillStyle = '#ffe9dc'; g.font = '900 46px "Noto Serif KR", serif'; g.fillText(MJ.pieceName('cho', t), 0, 3); g.restore();
    c.className = 'efx-stamp'; if (ok) stamps[t] = c; return c;
  }
  function stamp(t, x) {
    const c = stampPic(t), w = W * 0.3, X = x < W / 2 ? W * 0.97 - w : W * 0.03, Y = H / 2 - w * 0.29; c.style.width = w + 'px'; if (c.parentNode !== box) box.appendChild(c); c.getAnimations().forEach(a => a.cancel());
    const T = (s, r) => `translate(${X.toFixed(0)}px,${Y.toFixed(0)}px) scale(${s}) rotate(${r}deg)`;
    c.animate([{ offset: 0, transform: T(2.3, -9), opacity: 0 }, { offset: 0.1, transform: T(0.93, 0), opacity: 1 }, { offset: 0.16, transform: T(1.04, 0), opacity: 1 }, { offset: 0.2, transform: T(1, 0), opacity: 1 }, { offset: 0.8, transform: T(1, 0), opacity: 1 }, { offset: 1, transform: T(1.03, 0), opacity: 0 }], { duration: 1900, easing: 'ease-out' });
    setTimeout(() => { try { MJ.Audio.play('slam', { vol: 0.28, rate: 1.25 }); } catch (e) {} }, 170);
  }

  /* ---------- 게임에서 부르는 것 ---------- */
  function capture(rd, m, piece, side, lo, check) {
    streak = streak.side === side ? { side, n: streak.n + 1 } : { side, n: 1 }; L = lo; if (!ready()) return;
    const [x, y] = rd.toXY(m.to), big = 'RC'.includes(m.cap.t) || check; shock(x, y, colOf(side, piece.t), big); bits(x, y, side, piece.t, big);
    if ('RC'.includes(m.cap.t)) setTimeout(() => { if (ready()) stamp(m.cap.t, x); }, 380);
    if (streak.n >= 2) fire(side, streak.n);
  }
  function quiet(side) { if (streak.side === side) { streak = { side: '', n: 0 }; if (box) calmFire(); } }
  function edge(cls, frames, dur) { if (!ready()) return; const e = box.querySelector('.efx-edge.' + cls); e.getAnimations().forEach(a => a.cancel()); e.animate(frames, { duration: dur, easing: 'ease-in-out' }); }
  const check = () => edge('red', [{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 0.15, offset: 0.36 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], 1250);
  const relief = () => edge('blue', [{ opacity: 0 }, { opacity: 0.9, offset: 0.22 }, { opacity: 0 }], 950);
  function tide(v, view) {   // v: 아래쪽 진영이 이길 확률 0~1
    if (!box) return; const off = !on(); v = Math.round(v * 40) / 40; const key = off ? -2 : v + (view === 'cho' ? 0 : 10); if (key === tideV) return; tideV = key;
    [['bot', view, (v - 0.54) / 0.4], ['top', MJ.other(view), (0.46 - v) / 0.4]].forEach(([c, s, k]) => { const e = box.querySelector('.efx-tide.' + c); k = off ? 0 : Math.max(0, Math.min(1, k)); e.style.setProperty('--tc', sideCol(s)); e.style.opacity = (k ? 0.16 + k * 0.3 : 0).toFixed(2); e.style.transform = `scaleY(${(0.35 + k * 0.65).toFixed(2)})`; });
  }
  function reset(lo) { L = lo || L; streak = { side: '', n: 0 }; tideV = -1; clearTimeout(fireT); Object.values(fires).forEach(f => f.remove()); fires = {}; if (box) { box.querySelectorAll('.efx-tide').forEach(e => { e.style.opacity = 0; }); measure(); } }
  function prepare(lo) { L = lo || L; if (!ready()) return; ['cho', 'han'].forEach((s, i) => setTimeout(() => { try { fireOf(s); stampPic(i ? 'C' : 'R'); pic(KIND[skinOf(s)] || 'spark5', colOf(s)); } catch (e) {} }, 200 + i * 200)); }

  /* ---------- 손끝 ---------- */
  const taps = []; let ti = 0;
  function touch(ev) {
    if (set().touchFx === false || !ready() || live > 40) return; const st = MJ.Game.state(); if (!st) return; L = st.loadout || L; const s = st.mode === 'local' ? st.turn : st.mySide, r = out.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const inB = x > ox && x < ox + W && y > oy && y < oy + H, par = inB ? box : out, X = inB ? x - ox : x, Y = inB ? y - oy : y, col = colOf(s), src = pic(KIND[skinOf(s)] || 'spark5', col);   // 판 위에서는 기물·선 아래에
    const g = taps[ti++ % 3] || (taps[(ti - 1) % 3] = el('efx-tap', par)); if (g.parentNode !== par) par.appendChild(g); g.getAnimations().forEach(q => q.cancel()); g.style.borderColor = col; g.animate([{ transform: `translate(${X}px,${Y}px) scale(.25)`, opacity: 0.9 }, { transform: `translate(${X}px,${Y}px) scale(1)`, opacity: 0 }], { duration: 420, easing: 'ease-out' });
    for (let i = 0; i < 4; i++) { const a = Math.PI * 2 * (i / 4 + Math.random() * 0.2), v = 30 + Math.random() * 22; fling(par, src, X - 22, Y - 22, Math.cos(a) * v, Math.sin(a) * v, 14, 480, 0.42); }
  }
  document.addEventListener('pointerdown', e => { try { if (e.target.closest && e.target.closest('#scr-game')) touch(e); } catch (er) {} }, { passive: true, capture: true });
  return { capture, quiet, turn, check, relief, tide, reset, prepare, stamp: (t, x) => mount() && stamp(t, x), fire: (s, n) => mount() && fire(s, n), KIND };
})();
