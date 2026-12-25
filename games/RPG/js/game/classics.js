/* classics.js — 옛 전략 RPG(랑그릿사, 영걸전, 공명전, 조조전)의 아쉬운 점을 고친 규칙들
   되감기: 저장하고 다시 불러오던 반복 대신, 정해진 횟수만큼 지난 턴으로 돌아간다
   전공 나눔: 마지막 일격만 크던 경험치를, 함께 때린 부대가 나눠 받는다
   지휘 붕괴: 적장을 꺾으면 둘레의 적이 흔들린다. 적을 모두 잡지 않아도 이길 길을 만든다
   전공 평가: 턴 수만이 아니라 '모두의 활약'까지 셋을 본다. 센 장수 하나로 밀어붙이는 싸움보다 고루 쓰는 싸움이 이롭다
   배치와 정찰: 싸우기 전에 지도를 보고 자리를 바꾼다 */
'use strict';
const REWN = [5, 3, 2, 0], Rew = (() => {
  const R = {}, H = []; let key = '';
  const pack = () => { const { canvas, S, ...o } = B; return { turn: B.turn, b: JSON.stringify({ ...o, ver: 3, mode: 'idle', towerF: S.tower || 0 }), g: JSON.stringify({ chars: G.chars, use: G.use, gold: G.gold, inv: G.inv, bond: G.bond, uid: G.uid, kill: G.stat.kill, flags: G.flags }) }; };
  R.left = () => B ? Math.max(0, REWN[G.diff] - (B.rew || 0)) : 0;
  R.push = () => { if (B.fast || !B.turn) return; if (key !== B.sid + B.t0) { H.length = 0; key = B.sid + B.t0; } while (H.length && H[H.length - 1].turn >= B.turn) H.pop(); H.push(pack()); if (H.length > 6) H.shift(); };
  R.list = () => H.slice().reverse(); R.ok = () => R.left() > 0 && H.length > 0 && key === B.sid + B.t0;
  R.pack = pack; R.load = (q, set) => { const S = B.S, b = JSON.parse(q.b), g = JSON.parse(q.g); set(b); b.over = 0; b.auto = 0; G.chars = g.chars; G.use = g.use; G.gold = g.gold; G.inv = g.inv; G.bond = g.bond; G.uid = g.uid; G.flags = g.flags; G.stat.kill = g.kill; sel = null; UI.close(); const c = { x: cam.tx, y: cam.ty, z: cam.z }; startBattle(S, [], b); B.auto = 0; B.mode = 'idle'; cam.z = c.z; cam.tx = cam.x = c.x; cam.ty = cam.y = c.y; clampCam(); };
  R.go = turn => { const q = H.find(h => h.turn === turn); if (!q || !R.left()) return 0; const n = (B.rew || 0) + 1, un = B.und || 0; R.load(q, b => { b.rew = n; b.und = un; }); B.flash = .8; snapshot(); UI.hud(); Snd.bgm(tuneOf(B.S)); Snd.sfx('magic'); UI.banner(`${turn}턴으로`, '시간을 되감았다', '#5a4ab8'); return 1; };
  R.ask = async lost => { if (!R.ok()) return 0; const L = R.list().filter(h => lost || h.turn <= B.turn), r = await UI.ask(`<h2>되감기</h2><p class="note">지난 아군 차례의 처음으로 돌아갑니다. 이번 전투에서 <b>${R.left()}번</b> 더 쓸 수 있습니다. 그 뒤에 얻은 경험치와 물건도 함께 돌아갑니다.</p>${L.map(h => `<button class="li" data-r="${h.turn}">${ic('hourglass')}<div><b>${h.turn}턴의 처음</b><small>${h.turn === B.turn ? '이번 턴을 다시' : `${B.turn - h.turn}턴 전`}</small></div></button>`).join('')}`, [['x', '그만두기', 'b2']]); return r === 'x' ? 0 : R.go(+r); };
  /* 되감을 지점도 함께 보관해, 껐다 켜도 쓸 수 있다 */ R.freeze = () => { try { localStorage.setItem(Store.REW, JSON.stringify({ key, H: H.slice(-3) })); } catch (e) { try { localStorage.removeItem(Store.REW); } catch (e2) { } } }; R.thaw = () => { try { const q = JSON.parse(localStorage.getItem(Store.REW)); if (q && q.key === B.sid + B.t0) { key = q.key; H.length = 0; H.push(...q.H.filter(h => h.turn <= B.turn)); } } catch (e) { } };
  return R;
})();

/* ---------- 불운 막이: 빗나가면 다음 공격의 명중이 오른다. 예상 화면의 숫자에도 그대로 나온다 ---------- */
{ const h0 = hitP; hitP = (a, d, sk) => { const v = h0(a, d, sk); return v >= 97 ? v : Math.min(100, v + (a.miss || 0) * 15); }; const s0 = strike; strike = (a, d, sk, o) => { const s = s0(a, d, sk, o); a.miss = s.hit ? 0 : Math.min(3, (a.miss || 0) + 1); if (s.n && !a.side && a.hero) (d.by = d.by || {})[a.uid] = (d.by[a.uid] || 0) + s.n; if (!a.side && s.n) a.act1 = 1; return s; }; }
const Cls = {
  /* 전공 나눔: 쓰러뜨린 적에게 피해를 준 다른 부대도 격파 경험치의 절반을 받는다 */
  share(a, d) { if (!d.by || !d.side) return; for (const id in d.by) { const u = B.units.find(v => v.uid === +id); if (!u || u === a || u.hp <= 0 || !u.hero || !G.chars[u.id]) continue; addExp(u, killExp(u, d) * clamp(d.by[id] / (d.mhp * .5), .25, .5)); } },
  /* 지휘 붕괴 */
  rout(d) { if (!d.boss || d.mon || !d.side) return; const L = B.units.filter(u => u.side && u.hp > 0 && u !== d && dist(u, d) <= 4 && !(CH[u.id] || {}).boss); if (!L.length) return; for (const u of L) { const k = Math.round(u.n * .2); u.n -= k; addSt(u, 'atkDn', 2); if (k) text(u, `탈영 -${k}`, '#ffd0a0'); u.rout = 1; } UI.toast(`${d.name} 격파! 둘레의 적 ${L.length}부대가 흔들린다`); Snd.sfx('shout', .5); },
  /* 전공 평가 */
  par: S => { const n = S.en.length, size = S.map.length + S.map[0].length; return S.win.t === 'survive' || S.win.t === 'protect' || S.win.t === 'base' ? S.win.n + 1 : S.limit ? Math.max(4, Math.round(S.limit * .85)) : clamp(Math.round(size / 5 + n * .28), 7, S.n >= 9 ? 24 : 18); },
  goals(S) { return [{ k: 'turn', t: ['survive', 'protect', 'base'].includes(S.win.t) ? '끝까지 버텨 내기' : `${Cls.par(S)}턴 안에 이기기` }, { k: 'safe', t: '아군 퇴각 없이 이기기' }, { k: 'all', t: '출전한 모두가 활약하기' }]; },
  judge() { const M = B.units.filter(u => u.hero), out = M.filter(u => u.hp <= 0).length; return { turn: B.turn <= Cls.par(B.S), safe: !out, all: M.every(u => u.act1 || u.dmg > 0) }; },
  prize(j) { const n = Object.values(j).filter(Boolean).length, lv = B.S.lv, bit = v => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1), old = (G.stars = G.stars || {})[B.S.id] || 0, now = old | (j.turn ? 1 : 0) | (j.safe ? 2 : 0) | (j.all ? 4 : 0), neu = bit(now) - bit(old); if (B.S.tower) return { n, neu: 0, t: [] }; G.stars[B.S.id] = now; const t = []; if (neu) { const g = Math.round((80 + lv * 55) * neu / 10) * 10; G.gold += g; t.push(`금 ${g.toLocaleString()}`); if (now === 7) { for (const u of B.units) if (u.hero && G.chars[u.id]) G.chars[u.id].pt += 1; t.push('출전한 모두 수련치 1'); G.use.scroll = (G.use.scroll || 0) + 1; t.push('비급 1'); } } return { n, neu, t }; }
};
{ const a0 = afterKill; afterKill = async (a, d) => { const g0 = d.gone; await a0(a, d); if (!g0 && d.gone && d.hp <= 0) { Cls.share(a, d); Cls.rout(d); } }; const k0 = doSkill; doSkill = async (a, sid, x, y) => { a.act1 = 1; const L = B.units.filter(u => u.side !== a.side && u.hp > 0).map(u => [u, u.hp + u.n * u.th]); const m0 = a.hero ? afterKill : 0; await k0(a, sid, x, y); if (m0) for (const [u, h] of L) { const v = h - Math.max(0, u.hp) - u.n * u.th; if (v > 0) (u.by = u.by || {})[a.uid] = (u.by[a.uid] || 0) + v; } }; }

/* ---------- 멀리 있는 적의 이동은 순식간에: 적이 많은 전장에서도 차례가 빨리 돌아온다 ---------- */
const farFoe = u => u.side && !B.auto && !B.units.some(m => !m.side && m.hp > 0 && dist(m, u) <= mvOf(u) + 5);
{ const w0 = walk; walk = async (u, path) => { if (!path.length || !farFoe(u) || u.shove) return w0(u, path); const s = G.opt.spd; G.opt.spd = 14; try { return await w0(u, path); } finally { G.opt.spd = s; } }; const f0 = focus; focus = (u, now) => { if (B && B.side && !now && u.uid && farFoe(u)) return; f0(u, now); }; }

/* ---------- 배치: 첫 턴이 시작되기 전에 자리를 바꾼다 ---------- */
const Place = { on: 0, sel: null, tiles: null,
  can: () => B && B.turn === 1 && !B.side && !B.over && B.mode === 'idle' && !B.auto && !Place.on && !B.S.trial && B.units.every(u => u.side || u.ally || !u.acted && !u.moved) && !(sel && sel.ran),
  run: S => new Promise(res => { const L = S.al.filter(([x, y]) => walkable(x, y)).slice(0, S.max + 6); Place.tiles = L; Place.on = 1; Place.fit = 0; Place.fold = 0; Place.sel = null; Place.res = () => { Place.on = 0; for (const u of B.units) u.home = 0; /* 지키는 자리는 배치가 끝난 곳부터 */ UI.pad = 0; Place.sel = null; UI.hud(); res(); }; UI.hud(); }),
  /* 전장에 나온 우리 장수들, 아직 나오지 않은 장수들 */
  out: () => B.units.filter(u => u.hero && !u.side), bench: () => { const S = B.S; return S.trial || S.raidx ? [] : G.order.filter(id => G.chars[id] && !B.units.some(u => u.id === id) && !Dispatch.away(id) && !S.en.some(e => e[0] === id)); },
  /* 꼭 나가야 하는 사람 */ must: id => id === G.me || id === B.S.lead || id === B.S.comp || id === B.S.win.id || [].concat(B.S.lose || []).includes(id),
  /* 얼굴을 누르면 나온 장수는 빼고, 쉬는 장수는 빈 푸른 칸에 세운다. 식사와 군자금처럼 모두가 받은 힘은 새로 나온 장수도 받는다 */
  swap(id) {
    const L = Place.out(), u = L.find(v => v.id === id), nm = CH[id].n; Place.sel = null;
    if (u) { if (Place.must(id)) return UI.toast(`${nm}, 이번 전투에 꼭 나가야 합니다`); if (B.S.trial || B.S.raidx) return UI.toast('이번 전투는 정해진 부대로 싸웁니다'); B.units = B.units.filter(v => v !== u); delete B.lv0[id]; UI.toast(`${nm} 제외`); }
    else { if (L.length >= B.S.max) return UI.toast(`최대 ${B.S.max}부대입니다. 먼저 한 명을 빼 주세요`); const t = Place.tiles.find(([x, y]) => walkable(x, y) && !unitAt(x, y)); if (!t) return UI.toast('세울 자리가 없습니다'); const ref = L[0], both = ref ? Object.keys(ref.buffs).filter(k => !BAD.includes(k) && L.every(v => v.buffs[k])) : [], n = heroUnit(id, t[0], t[1]); for (const k of both) n.buffs[k] = Math.min(...L.map(v => v.buffs[k])); if (B.meal && MEAL[B.meal]) MEAL[B.meal].f(n); n.p0 = [n.x, n.y]; B.units.push(n); B.lv0[id] = G.chars[id].lv; Place.sel = n; UI.toast(`${nm} 출전. 자리를 바꾸려면 푸른 칸을 누르세요`); }
    G.last = Place.out().map(v => v.id); Keep.put({ k: 'place' }); Snd.sfx('tap', .5); UI.hud();
  },
  /* 푸른 칸과 부대가 위 띠와 아래 창 사이에 모두 들어오게 화면을 맞춘다 */
  view() { const P = [...Place.tiles, ...B.units.filter(u => !u.side && u.hero).map(u => [u.x, u.y])], X = P.map(p => p[0]), Y = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X) + 1, y0 = Math.min(...Y) - .6, y1 = Math.max(...Y) + 1.3, top = 66, bot = VH - (UI.pad || 0), z = Math.min((VW - 24) / ((x1 - x0) * T), (bot - top) / ((y1 - y0) * T)); if (z < cam.z) cam.z = Math.max(z, .42); cam.tx = VW / 2 - (x0 + x1) / 2 * T * cam.z; cam.ty = (top + bot) / 2 - (y0 + y1) / 2 * T * cam.z; clampCam(); },
  tap(x, y) { const u = unitAt(x, y), mine = u && !u.side && u.hero; if (u && u.side) { sel = { u, R: reach(u), mode: 'info' }; return UI.hud(); } if (sel) sel = null; if (!Place.sel) { if (mine) { Place.sel = u; Snd.pluck(u.uid % 6, .25); } else UI.toast('옮길 부대를 먼저 누르세요'); return UI.hud(); } const p = Place.sel; if (mine && u !== p) { [u.x, p.x] = [p.x, u.x]; [u.y, p.y] = [p.y, u.y]; } else if (!u && Place.tiles.some(t => t[0] === x && t[1] === y)) { p.x = x; p.y = y; } else if (u !== p) return UI.toast('푸른 칸에만 세울 수 있습니다'); for (const q of [p, u]) if (q) { q.px = q.x; q.py = q.y; q.p0 = [q.x, q.y]; } Place.sel = null; Keep.put({ k: 'place' }); Snd.sfx('tap', .5); UI.hud(); },
  draw(c, t) { if (!Place.on) return; const p = .5 + Math.sin(t * 4) * .5; for (const [x, y] of Place.tiles) hl(c, x, y, 'rgba(80,170,255,.3)', 'rgba(190,225,255,.85)'); if (Place.sel) { const { x, y } = Place.sel; hl(c, x, y, `rgba(255,225,90,${.35 + p * .3})`, '#fff3b0'); } },
  bar: () => `<div class="plc ${Place.fold ? 'fold' : ''}"><b>배치${Place.sel ? ` · ${Place.sel.name}` : ''}<button class="ib" data-h="plcfold" aria-label="${Place.fold ? '설명 펴기' : '설명 접기'}">${Place.fold ? '▴' : '▾'}</button></b><small>${Place.sel ? `${Place.sel.name}의 자리를 고르세요. 다른 부대를 누르면 서로 바꿉니다` : '부대를 누르고 푸른 칸을 누르면 자리가 바뀝니다. 아래 얼굴을 누르면 출전하거나 빠집니다'}</small>${(L => { const n = L.length, bn = Place.bench(); return `<div class="plr"><em>${n}/${B.S.max}</em>${L.map(u => `<button class="in ${Place.sel === u ? 'pk' : ''} ${Place.must(u.id) ? 'mu' : ''}" data-h="plcx:${u.id}" title="${u.name} ${Place.must(u.id) ? '필수' : '제외'}">${pic(u.id)}<b>${u.name}</b><i>${Place.must(u.id) ? '필수' : '빼기'}</i></button>`).join('')}${bn.length ? '<s></s>' : ''}${bn.map(id => `<button class="${n >= B.S.max ? 'full' : ''}" data-h="plcx:${id}" title="${CH[id].n} 출전">${pic(id)}<b>${CH[id].n}</b><i>Lv.${G.chars[id].lv}</i></button>`).join('')}</div>`; })(Place.out())}<button class="btn b2" data-h="stn">${ic('striking-arrows')}병사 진형</button><button class="btn b3" data-h="plcgo">${ic('crossed-swords')}전투 시작</button></div>` };

/* ---------- 정찰도: 출전 화면에서 전장을 미리 본다 ---------- */
function scoutMap(cv, S) {
  const W = S.map[0].length, H = S.map.length, d = Math.min(2, devicePixelRatio || 1), w = cv.width = cv.clientWidth * d, s = w / W; cv.height = s * H; const c = cv.getContext('2d'), COL = { '.': { snow: '#dfe7f2', demon: '#5a2230', void: '#3a2a66', night: '#3a4068', city: '#b9b4a8', dry: '#a8923e', sand: '#c8a868', dark: '#3e344e' }[S.th] || '#5f9a34', '-': '#c89a5a', f: '#2f6a38', m: '#7a7470', r: '#5ab8e0', '~': '#2a70b8', '=': '#a87440', w: '#8a8478', g: '#c04a3a', c: '#a8a294', v: '#d8a060', h: '#e8c070', s: '#d8bc80', x: '#7a5230', k: '#a87440', a: '#b080ff', '+': '#5a5c66', p: '#6aa444', B: '#8a93a8', S: '#d88a5a', L: '#ffe08a', C: '#5ae0a8', E: '#4aa0d8', j: '#70727c', F: '#ffd84a', W: '#ffb04a', K: '#c8884a', R: '#8ab850', G: '#8a6a46', A: '#ff7a5a' };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { c.fillStyle = COL[S.map[y][x]] || '#888'; c.fillRect(x * s, y * s, s + .6, s + .6); if ((x + y) % 2) { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(x * s, y * s, s + .6, s + .6); } }
  const dot = (x, y, col, ico, r = .62, ring) => { const X = (x + .5) * s, Y = (y + .5) * s; c.fillStyle = col; c.strokeStyle = ring || '#160b20'; c.lineWidth = ring ? 2.4 * d : 1.2 * d; c.beginPath(); c.arc(X, Y, r * s, 0, TAU); c.fill(); c.stroke(); if (ico) Gim.icon(c, ico, X, Y, r * s * 1.35, '#fff'); };
  for (const [x, y] of S.al.slice(0, S.max)) dot(x, y, '#3f8aff', '', .4); for (const g of [...(S.guest || []), ...(S.army || [])]) dot(g[2], g[3], '#4ac878', '', .5); for (const e of S.en) { const C = CH[e[0]], k = C && C.mon ? 'fangs' : KIND[CL[C ? C.cl : LETTER[e[0]] || e[0]].k].ico, big = C && !C.mon; dot(e[2], e[3], big ? '#a81a2a' : '#d8483a', k, big ? .95 : .66, big ? '#ffd84a' : ''); }
  for (const p of S.win.pts || (S.win.x !== undefined ? [[S.win.x, S.win.y]] : S.win.at ? [S.win.at] : [])) { c.strokeStyle = '#ffe08a'; c.lineWidth = 2.6 * d; c.strokeRect((p[0] - .1) * s, (p[1] - .1) * s, s * 1.2, s * 1.2); }
}

/* ---------- 기기에 맞춘 화질: 느리면 해상도를 낮추고, 여유가 있으면 되돌린다 ---------- */
const Perf = { q: 1, a: [], tick(ms) { if (ms > 200) return; const A = Perf.a; A.push(ms); if (A.length < 90) return; A.sort((x, y) => x - y); const m = A[45]; A.length = 0; if (m > 27 && Perf.q > .5) { Perf.q -= .17; resize(); } else if (m < 17.5 && Perf.q < 1 && !Perf.up) { Perf.up = 1; } } };
{ const r0 = resize; resize = () => { r0(); if (Perf.q < 1) { DPR = Math.max(1, Math.min(devicePixelRatio || 1, 2.5) * Perf.q); cv.width = VW * DPR; cv.height = VH * DPR; if (B) fitCam(); } }; }
