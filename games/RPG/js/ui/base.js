/* base.js — 화면 공통 도구: 아이콘, 초상, 창, 알림, 대화, 선택지 */
'use strict';
const ic = n => `<svg class="ic" viewBox="0 0 512 512" aria-hidden="true">${ICONS[n] || ICONS['wax-seal']}</svg>`;
const KOF = { 촉: 'shu', 위: 'wei', 오: 'wu', 고구려: 'gog', 백제: 'baek', 신라: 'sil', 가야: 'gaya', 고려: 'gor', 조선: 'jos', 군웅: 'qun', 여포군: 'dong', 동탁군: 'dong', 원소: 'yuan', 원술: 'yuan', 황건: 'yellow', 남만: 'qun', 도사: 'qun', 의원: 'qun' };
const UI = {}, ACT = {}; // ACT: data-a="이름:값" 버튼이 부르는 동작
const scr = $('#scr'), hudEl = $('#hud'), dlg = $('#dlg'), modalEl = $('#modal'); let liveKey = null, uiPage = '';
const heroLook = (id, cl) => { const c = G && G.chars[id]; return c ? adaptLook({ id, hero: 1, cl: cl || c.cl }) : LOOK[id]; };
/* 캔버스 초상: data-p 인물, data-u 전투 유닛, data-t 병사 병과 */
function hydrate(root) {
  root.querySelectorAll('canvas[data-p],canvas[data-t]').forEach(c => {
    const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = c.width = Math.max(40, r.width) * d, h = c.height = Math.max(40, r.height) * d, x = c.getContext('2d');
    if (c.dataset.t) { const s = h / 128; x.translate(w * .5, h * .93); x.scale(s, s); Art.draw(x, troopLook(c.dataset.t, c.dataset.f || 'ally'), { act: 'idle', t: 0 }); return; }
    { /* 나라 색 배경과 빛살 */ const id = c.dataset.p, q = id && CH[id] && !B ? (FAC[CH[id].fac] || FAC[KOF[CH[id].role]] || null) : null; if (q && w > 80) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, q[1]); g.addColorStop(1, dk(q[0], .45)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * .55); x.globalAlpha = .13; x.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(-w * .1, -h); x.lineTo(w * .1, -h); x.fill(); } x.restore(); if (RARE.has(id)) { x.strokeStyle = '#ffd86a'; x.lineWidth = Math.max(2, w * .014); x.strokeRect(1, 1, w - 2, h - 2); } } }
    const L = c.dataset.u !== undefined && B ? lookOf(B.units.find(u => u.uid == c.dataset.u)) : heroLook(c.dataset.p, c.dataset.c); Art.portrait(x, L, w * .5, h * 1.03, h * .98, c.dataset.ex || '', 0);
  });
}
const pic = (id, a = '') => `<canvas data-p="${id}" ${a}></canvas>`, tpic = (t, a = '') => `<canvas data-t="${t}" ${a}></canvas>`;
function show(html, name) { Snd.ambient(name === 'town' ? ['crowd', 'birds'] : name === 'camp' ? ['bonfire', 'crickets'] : []); liveKey = null; uiPage = name; document.body.className = name === 'title' ? 'title' : 'menuing'; const nv = NAV.includes(name) && G; scr.innerHTML = html + (nv ? navBar(name) : ''); if (nv) document.body.classList.add('hasnav'); scr.scrollTop = 0; hydrate(scr); }
/* 아래 길잡이: 어느 화면에서든 한 번에 옮겨 간다 */
const NAV = ['camp', 'disp', 'roster', 'unit', 'town', 'world', 'shop', 'forge', 'form', 'bond', 'journey', 'story', 'tower'];
const navBar = n => { const up = G.order.filter(id => canUp(G.chars[id])).length, L = [['camp', 'campfire', '본진'], ['roster', 'swords-emblem', '장수', up], ['front', 'flying-flag', '출진'], ['town', 'village', '마을'], ['shop', 'shop', '상점']], cur = { unit: 'roster', world: 'front', story: 'front', forge: 'camp', form: 'camp', bond: 'camp', journey: 'camp', tower: 'camp', disp: 'camp' }[n] || n; return `<nav class="nav">${L.map(([k, i, t, e]) => `<button class="${cur === k ? 'on' : ''}" data-a="${k}">${ic(i)}${t}${e ? `<em>${e}</em>` : ''}</button>`).join('')}</nav>`; };
ACT.front = () => HUB[G.node] ? UI.world() : curStage() ? UI.story() : G.node === 'END' ? UI.camp() : ACT.resumeflow();
/* 같은 화면을 다시 그릴 때 스크롤 유지 */
const reshow = (html, name) => { const y = uiPage === name ? scr.scrollTop : 0; show(html, name); scr.scrollTop = y; };
const topBar = (t, back = 'camp') => `<div class="top"><button class="back" data-a="${back}" aria-label="뒤로">${ic('return-arrow')}</button><h2>${t}</h2><span class="gold">${ic('coins')}${G.gold.toLocaleString()}</span></div>`;
const live = (c, f) => { const me = liveKey = {}; const go = now => { if (liveKey !== me || !c.isConnected) return; const d = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect(), w = r.width | 0, h = r.height | 0; if (w && (c.width !== (w * d | 0) || c.height !== (h * d | 0))) { c.width = w * d; c.height = h * d; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); f(x, w, h, now / 1000); requestAnimationFrame(go); }; requestAnimationFrame(go); };
const cover = (x, im, w, h, oy = .5) => { if (!im || !im.width) return; const s = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) * oy, im.width * s, im.height * s); };
const drawSD = (x, L, X, Y, s, p, flip) => { x.fillStyle = 'rgba(10,6,26,.35)'; x.beginPath(); x.ellipse(X, Y, 26 * s, 7 * s, 0, 0, TAU); x.fill(); x.save(); x.translate(X, Y); x.scale(flip ? -s : s, s); Art.draw(x, L, p); x.restore(); };
/* 이야기 글에서 {me} 는 고른 주인공 이름, 인물 id me 는 주인공으로 바뀐다 */
const meT = s => (s || '').replaceAll('{me}', G ? CH[G.me].n : '');
const stars = d => '★'.repeat(d) + '<i>' + '★'.repeat(Math.max(0, 6 - d)) + '</i>';

/* ---- 창 / 알림 ---- */
UI.modal = h => { modalEl.innerHTML = `<div class="panel">${h}</div>`; modalEl.hidden = false; hydrate(modalEl); }; UI.close = () => { modalEl.hidden = true; modalEl.innerHTML = ''; modalEl.onclick = null; };
UI.ask = (h, btns) => new Promise(r => { UI.modal(h + `<div class="act">${btns.map(([v, t, c]) => `<button class="btn ${c || ''}" data-r="${v}">${t}</button>`).join('')}</div>`); modalEl.onclick = e => { const b = e.target.closest('[data-r]'); if (b) { Snd.sfx('tap', .5); UI.close(); r(b.dataset.r); } }; });
UI.toast = t => { const d = document.createElement('div'); d.textContent = t; $('#toast').append(d); while ($('#toast').children.length > 3) $('#toast').firstChild.remove(); setTimeout(() => d.remove(), 2600); };
UI.banner = (a, b, col) => { const e = $('#banner'); e.hidden = true; e.innerHTML = `<b>${a}</b><span>${b}</span>`; e.style.background = `linear-gradient(90deg,${col}00,${col}ee 25%,${col}ee 75%,${col}00)`; void e.offsetWidth; e.hidden = false; clearTimeout(UI.bt); UI.bt = setTimeout(() => e.hidden = true, 1150); };
UI.cut = (u, n) => { const d = document.createElement('div'); d.className = 'scut'; d.textContent = `${u.name} — ${n}`; hudEl.append(d); setTimeout(() => d.remove(), 1000); };

/* ---- 대화 ---- 주인공별 대사와 '인물?' 조건을 풀어낸다 */
/* 대사 배열 안의 함수(when 등)는 그때의 상황에 맞는 대사로 풀린다 */ const sayFlat = L => typeof L === 'function' ? sayFlat(L(G)) : (L || []).flatMap(q => typeof q === 'function' ? sayFlat(q(G)) : [q]);
const sayLines = L => sayFlat(L).map(q => typeof q === 'string' ? q : q[G.me]).filter(Boolean).filter(q => { const m = q.match(/^(\w+)\?/); return !m || G.chars[m[1]]; }).map(q => q.replace(/^(\w+)\?/, '$1'));
function dlgOpen(bg) { dlg.hidden = false; dlg.className = bg ? '' : 'ov'; dlg.style.backgroundImage = bg ? `url(assets/bg/${bg}.webp)` : ''; }
function dlgCanvas(cv2, state, me) { const go = now => { if (me.stop) return; if (state.art && now - (me.at || 0) < (me.gap || 38)) return requestAnimationFrame(go); me.at = now; const c0 = performance.now(); const d = Math.min(state.art ? 1.6 : 2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (cv2.width !== (w * d | 0) || cv2.height !== (h * d | 0)) { cv2.width = w * d; cv2.height = h * d; } const x = cv2.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); if (state.art && ILL[state.art]) drawIll(x, w, h, now / 1000, state.art); const port = h > w, sz = port ? Math.min(w * .62, h * .4) : h * .8, by = h - (port ? 120 : 96), pop = easeOut(clamp((now - state.born) / 220, 0, 1)); if (!state.art) for (const [id, s, a] of [[state.L, 0, state.act === 1], [state.R, 1, state.act === 2]]) { if (!id) continue; x.save(); const X = s ? w * (port ? .75 : .74) : w * (port ? .27 : .26); if (!a) x.filter = 'brightness(.5)'; Art.portrait(x, heroLook(id), X, by - (a ? Math.sin(pop * Math.PI) * 9 : 0), sz * (a ? 1.03 : .94), a ? state.ex[id] : '', now / 1000, s); x.restore(); } if (state.art) me.gap = clamp((performance.now() - c0) * 3, 38, 200); requestAnimationFrame(go); }; requestAnimationFrame(go); }
UI.talk = (lines, bg) => new Promise(res => {
  lines = sayLines(lines); if (!lines.length) return res(); let i = -1, typing = 0, tm; const st = { L: null, R: null, act: 0, ex: {}, born: 0 }, me = {}; dlgOpen(bg); dlg.innerHTML = `<canvas></canvas><button class="btn b2 sm skip">건너뛰기</button><div class="box"><span class="nm"></span><span class="tx"></span><span class="nx">▼</span></div>`; const nm = dlg.querySelector('.nm'), tx = dlg.querySelector('.tx'); let full = '';
  const end = () => { clearInterval(tm); dlg.hidden = true; dlg.onclick = null; removeEventListener('keydown', key); me.stop = 1; res(); };
  const next = () => { if (typing) { clearInterval(tm); typing = 0; tx.textContent = full; return; } if (++i >= lines.length) return end(); if (lines[i][0] === '@') { st.art = lines[i].slice(1); seeArt(st.art); if (st.art) Snd.sfx('gem', .4); return next(); } Snd.sfx('page', .25); const [h, ...b] = lines[i].split('|'), [id0, e] = h.split(':'), id = id0 === 'me' ? G.me : id0; full = meT(b.join('|')); nm.hidden = !id; nm.textContent = id ? CH[id].n : ''; st.act = 0; if (id) { if (id === G.me) { st.L = id; st.act = 1; } else { st.R = id; st.act = 2; } st.ex[id] = e || ''; } st.born = performance.now(); tx.textContent = ''; let k = 0; typing = 1; tm = setInterval(() => { tx.textContent = full.slice(0, ++k); if (k >= full.length) { clearInterval(tm); typing = 0; } }, 24); };
  const key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(); } }; addEventListener('keydown', key); dlg.onclick = e => { if (e.target.closest('.skip')) { Snd.sfx('tap', .4); return end(); } next(); }; dlgCanvas(dlg.querySelector('canvas'), st, me); next();
});
/* ---- 선택지: opts [{t 제목, d 설명, tag, p 초상, need(G), why}] → 고른 번호 ---- */
UI.choice = (C, opts) => new Promise(res => {
  const me = {}, st = { L: null, R: C.who || null, act: 2, ex: {}, born: performance.now(), art: C.art || '' }; seeArt(C.art); if (C.who === 'me') { st.L = G.me; st.R = null; st.act = 1; } dlgOpen(C.bg || (B ? '' : 'hill')); Snd.sfx('gem', .6);
  dlg.innerHTML = `<canvas></canvas><div class="chs ${C.big ? 'big' : ''}"><p class="q">${C.head ? `<b>${C.head}</b>` : `<b>${ic('crossroad')} 갈림길</b>`}${meT(C.q)}</p>${opts.map((o, i) => { const ok = !o.need || o.need(G), seen = C.id !== undefined && 0; return `<button data-i="${i}" ${ok ? '' : 'disabled'}>${o.p ? pic(o.p === 'me' ? G.me : o.p) : ''}<span><b>${meT(o.t)}${o.tag ? `<em class="${o.tag === '의' ? 'eu' : 'pa'}">${o.tag}</em>` : ''}</b><small>${ok ? meT(o.d) : (o.why ? '조건: ' + o.why : '조건이 맞지 않는다')}</small></span></button>`; }).join('')}</div>`; hydrate(dlg); dlgCanvas(dlg.querySelector('canvas'), st, me);
  dlg.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; Snd.sfx('slash1', .6); me.stop = 1; dlg.onclick = null; dlg.hidden = true; res(+b.dataset.i); };
});
document.addEventListener('click', e => { const o = e.target.closest('[data-o]'); if (o) { const k = o.dataset.o, v = ['apt', 'plc'].includes(k) ? (G.opt[k] === 0 && (k !== 'plc' || G.opt.plcv) ? 1 : 0) : G.opt[k] ? 0 : 1; if (k === 'plc') G.opt.plcv = 1; G.opt[k] = v; o.textContent = v ? '켜짐' : '꺼짐'; Snd.refresh(); save(); return; } const b = e.target.closest('[data-a]'); if (!b) return; Snd.sfx('tap', .4); const [a, ...v] = b.dataset.a.split(':'); ACT[a] && ACT[a](...v); });
addEventListener('resize', () => { if (document.body.classList.contains('battle')) UI.hud(); });
ACT.close = () => UI.close();
