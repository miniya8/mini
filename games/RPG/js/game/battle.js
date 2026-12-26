/* battle.js — 전투 진행: 시작, 공격 해결, 필드 스킬, 턴 */
'use strict';
/* 적의 레벨을 부대의 성장에 맞춘다: 부대가 앞서 있으면 그 절반만큼 따라오고(최대 +4), 많이 뒤처졌으면 조금 봐준다(최대 -2).
   권장 레벨 근처(±1)에서는 그대로. 무한전장과 토벌은 정해진 레벨을 지킨다 */
const foeAdj = (S, picks) => { if (S.tower || S.hunt || S.noadj || !picks.length) return 0; const L = picks.map(i => G.chars[i] ? G.chars[i].lv : 1).sort((a, b) => b - a).slice(0, 6), avg = L.reduce((a, b) => a + b, 0) / L.length - (S.lv + (G.round - 1) * 30); return avg > 1.5 ? Math.min(4, Math.round((avg - 1) * .5)) : avg < -2.5 ? Math.max(-2, Math.round((avg + 2) * .5)) : 0; };
/* ---------- 시작 ---------- */
function startBattle(S, picks, resume, plan) {
  for (const k in LK) delete LK[k]; Art.clear(); FX.length = FT.length = 0; FV.clear();
  if (resume) { B = { ...resume, S }; }
  else {
    B = { S, sid: S.id, tower: S.tower || 0, map: [...S.map], units: [], uid: 1, turn: 1, side: 0, wx: S.wx, wind: pick([[1, 0], [-1, 0], [0, -1], [0, 1]]), fires: {}, traps: [], t0: Date.now(), visited: {}, loot: { gold: 0 }, killed: [], lv0: {}, reinDone: [] };
    B.adj = foeAdj(S, picks); picks.forEach((id, i) => { const a = S.al[i]; if (a) { B.units.push(heroUnit(id, a[0], a[1])); B.lv0[id] = G.chars[id].lv; } });
    for (const g of S.guest || []) { if (picks.includes(g[0])) continue; const p = freeNear(g[2], g[3], g[0]); if (p) B.units.push(npcUnit([g[0], g[1], ...p, 'a', g[5], g[6]], 0, S)); }
    /* 동맹군: 스스로 판단해 싸우는 우군 */ for (const g of S.army || []) { if (!LETTER[g[0]] && (picks.includes(g[0]) || S.en.some(e => e[0] === g[0]))) continue; const p = freeNear(g[2], g[3], g[0]); if (p) B.units.push(npcUnit([g[0], g[1], ...p, 'a', g[5], g[6], 1], 0, S)); }
    for (const e of S.en) { const p = freeNear(e[2], e[3], e[0]); if (p) B.units.push(npcUnit([e[0], e[1], ...p, e[4], e[5], e[6]], 1, S)); }
    /* 요충지 근처의 창병·궁병·골렘은 자리를 지킨다 */ if (['boss', 'bosses', 'seize', 'collect', 'gates', 'reach', 'all'].includes(S.win.t)) { const K_ = [...B.units.filter(u => u.side && u.boss), ...(S.win.pts || []).map(([x, y]) => ({ x, y })), ...(S.win.x !== undefined ? [S.win] : [])]; for (const u of B.units) if (u.side && !u.boss && u.ai !== 'a' && u.ai !== 'f' && (u.ai === 'd' || u.role === 'guard' || u.role === 'snipe') && K_.some(k => dist(k, u) <= 4)) { u.ai = 'g'; u.post = [u.x, u.y]; } }
    /* 갇힌 사람은 몇 턴 동안 몸을 숨기고 있다. hide: [id, 턴] */ if (S.hide) { const u = B.units.find(q => q.id === S.hide[0]); if (u) u.buffs.stealth = S.hide[1]; }
    if (plan && plan.go) plan.go(B);
    if (G.form === 'arrow') B.units.filter(u => !u.side).forEach(u => u.buffs.spd = 2);
  }
  if (!resume) Gim.start();
  B.canvas = paintMap(B.map, S.th, S.n * 7 + S.id.length + S.id.charCodeAt(S.id.length - 1), S.lm, regOf(S)); B.mode = 'busy'; B.W = B.map[0].length; B.H = B.map.length; B.over = 0; fitCam(1); const h = B.units.find(u => u.id === (S.lead || G.me)); if (h) focus(h, 1); document.body.className = 'battle'; UI.hud();
}
/* 지형이 바뀌면 지도를 다시 그린다 */
function repaint() { B.canvas = paintMap(B.map, B.S.th, B.S.n * 7 + B.S.id.length + B.S.id.charCodeAt(B.S.id.length - 1), B.S.lm, regOf(B.S)); }
/* 아군의 출발지에서 걸어서 닿는 칸을 먼저 고른다. 성벽이나 건물에 갇힌 칸은 마지막 수단 */
/* 그다음으로, 서 있어도 자연스러운 칸(siting.js 의 Site.stand)을 고른다: 산·강·상가 위나 높은 건물 뒤가 아니고 그 병종이 드나들 수 있는 곳 */
let openKey = '', openSet = null, openGood = null; const openTiles = () => { const k = B.sid + B.map.join(''); if (k !== openKey) { openKey = k; openSet = reachSet({ ...B.S, map: B.map }); openGood = {}; } return openSet; };
function freeNear(x, y, who) { const O = B.S.al && B.S.al[0] ? openTiles() : null, m = who && Site.kind(who) === 1 ? 1 : 0; if (O) { const G_ = openGood[m] || (openGood[m] = Site.stand({ ...B.S, map: B.map }, m)), p = freeNear_(x, y, G_, 14); if (p) return p; } return freeNear_(x, y, O) || freeNear_(x, y); }
function freeNear_(x, y, O, far = 6) { for (let r = 0; r < far; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) === r) { const t = ter(x + dx, y + dy); if (t && t.mv[0] < 99 && !unitAt(x + dx, y + dy) && (!O || O.has((x + dx) + ',' + (y + dy)))) return [x + dx, y + dy]; } return null; }
async function walk(u, path) {
  const s0 = [u.x, u.y]; u.act = 'run'; if (path.length && u.k === 'cav') Snd.sfx('trot', .35);
  for (const [x, y] of path) { if (x !== u.x) u.flip = x < u.x; const x0 = u.px, y0 = u.py, d = (B.auto || u.side ? 85 : 100) / G.opt.spd; const t0 = performance.now(); await new Promise(r => { const f = t => { const k = clamp((t - t0) / d, 0, 1); u.px = lerp(x0, x, k); u.py = lerp(y0, y, k); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); const X0 = u.x, Y0 = u.y; u.x = x; u.y = y; u.px = x; u.py = y; const ti = B.traps.findIndex(t => t.x === x && t.y === y && t.side !== u.side); if (ti >= 0) { B.traps.splice(ti, 1); fieldFx.boom(x, y); Snd.sfx('rock'); hurtHp(u, u.mhp * .14); u.n = Math.max(0, u.n - 2); u.buffs.root = 2; u.trapped = 1; break; } if (await Path.step(u, X0, Y0)) break; }
  u.act = 'idle'; return Math.abs(s0[0] - u.x) + Math.abs(s0[1] - u.y);
}
/* ---------- 이펙트 ---------- */
function fx(n, x, y, s = 1, d = 0) { FX.push({ n, x, y, s, t: -d, dur: .6 }); }
function text(u, s, col, big) { FT.push({ x: u.px ?? u.x, y: u.py ?? u.y, s, col, t: 0, big }); }
/* 회복 스킬의 세기 */ const HEALK = 1.02;
/* 피해 적용: 병사 k명이 쓰러지고 장수는 g 만큼 다친다 */
function hurt(u, v, crit) { B.actT = B.turn; const d = split(u, v, 1); let g = Math.min(u.hp, d.g); if (u.buffs.undying && g >= u.hp) { g = u.hp - 1; delete u.buffs.undying; text(u, '불굴!', '#fff0b0', 1); } u.hp -= g; u.n -= d.k; text(u, String(g), crit ? '#ffd23a' : '#fff', crit); if (d.k) text(u, `병사 -${d.k}`, '#ffb0a0'); u.shake = 1; u.flash = 1; if (u.hp <= 0) u.dying = performance.now(); return { g, k: d.k }; }
function hurtHp(u, n) { n = Math.min(u.hp, Math.max(0, Math.round(n))); u.hp -= n; text(u, String(n), '#d8a0ff'); u.shake = .6; if (u.hp <= 0) u.dying = performance.now(); }
function healU(u, n, tf = 0) { const h = Math.min(u.mhp - u.hp, Math.round(n)); u.hp += h; const k = Math.min(u.nm - u.n, Math.max(tf ? 1 : 0, Math.round(n * .3 / u.th + u.nm * tf))); u.n += k; if (h) text(u, '+' + h, '#7dff9a'); if (k) text(u, `병사 +${k}`, '#b8ffb0'); return h / u.mhp + k / u.nm * .6; }
function addSt(u, k, t) { if (BAD.includes(k)) { if (u.id === 'changgwoni' && !u.side && G.me === 'changgwoni' && ['conf', 'taunt'].includes(k)) { text(u, '고집!', '#ffe9a0'); return 0; } if (has(u, 'iron')) { text(u, '면역', '#cfe'); return 0; } if (u.boss && ['conf', 'stun', 'root'].includes(k) && chance(55)) { text(u, '저항', '#cfe'); return 0; } } u.buffs[k] = Math.max(u.buffs[k] || 0, t); text(u, ST[k][0], ST[k][1]); return 1; }

/* ---------- 전투 해결 ---------- */
/* 한 번의 타격을 계산해 바로 적용하고, 연출용 기록을 남긴다. k = 쓰러진 병사, g = 장수 피해 */
function strike(a, d, sk, o = {}) { const who = sk.tp ? 'b' : whoHits(a, dist(a, d), Math.max(a.n, o.n0 || 0)); const hit = chance(hitP(a, d, sk)), crit = hit && chance(critP(a, d, sk)); let k = 0, g = 0, dr = 0, th = 0; const say = []; /* say: 장면이 끝난 뒤 필드에 띄울 글. 계산하는 동안 바로 띄우면 결과가 먼저 보인다 */ if (hit) { const q = split(d, dmg(a, d, sk, o) * rnd(.93, 1.07) * (crit ? 1.6 : 1), 1, arcOf(a, d, sk, who)); k = q.k; g = Math.min(d.hp, q.g); if (d.buffs.undying && g >= d.hp) { g = d.hp - 1; delete d.buffs.undying; say.push([d, '불굴!', '#fff0b0', 1]); } d.n -= k; d.hp -= g; d.hitT = B.actT = B.turn; if (d.buffs.thorn && a.hp > 1) { th = Math.min(a.hp - 1, Math.round((g + k * d.th) * .25)); a.hp -= th; say.push([a, `가시 ${th}`, '#a8d84a']); } } let sw = 0, ch = 0; if (o.march && d.hp > 0 && who !== 't') { if (hit && d.n > 0) { sw = sweepOf(a, d); sw = Math.min(d.n, Math.floor(sw) + (Math.random() < sw % 1 ? 1 : 0)); d.n -= sw; } ch = Math.min(a.hp - 1, Math.round(chipOf(a, d, d.n + sw) * rnd(.8, 1.2))); if (ch > 0) a.hp -= ch; else ch = 0; } const n = Math.round(g + (k + sw) * d.th); if (n && (sk.drain || has(a, 'life'))) { dr = Math.min(a.mhp - a.hp, Math.round(n * ((sk.drain || 0) + (has(a, 'life') ? .15 : 0)))); a.hp += dr; } return { by: a, to: d, n, k, g, sw, ch, hit, crit, dr, th, say, kill: d.hp <= 0, ...o, sk, who }; }
/* 싸움의 결과는 한꺼번에 계산하지만, 화면에는 u.show(싸우기 전의 값)를 보이다가 장면이 끝날 때 내려놓는다. 필드의 이름표·병사·모습은 모두 u.show 를 먼저 본다 */
const holdU = u => { u.show = u.show || { hp: u.hp, n: u.n, sh: u.sh || 0 }; };
const addBond = (id, n) => G.bond[id] = (G.bond[id] || 0) + n * (G.me === 'semini' ? 1.6 : 1);
function chooseAssist(a, d) { const c = mates(a).filter(m => m !== a && !m.buffs.stun && !m.buffs.conf && inRng(m, dist(m, d))).map(m => ({ m, p: Math.min(80, (a.side ? 8 : 16) + (a.side ? 0 : Math.min(10, G.bond[m.id] || 0) * 4 + (G.form === 'star' ? 20 : 0)) + (has(m, 'assist') || has(a, 'assist') ? 25 : 0)) })).filter(q => chance(q.p)); return c.length ? c[0].m : null; }
/* 추격: 민첩이 상대의 chR 배를 넘으면 한 번 더 친다. 두 번째 공격은 힘이 덜 실리고(chS), 몸이 가벼운 경보는 더 쉽게 더 세게 잇는다 */
const chR = u => (has(u, 'chase') ? 1.2 : 1.5) - (u.k === 'thief' ? .15 : 0), chS = u => ({ thief: .75, bow: .5 }[u.k] || .65);
async function doAttack(a, d, sid, o = {}) {
  foeSnap();
  const sk = sid ? SK[sid] : {}; if (sid) { a.mp -= mpOf(a, sk); } for (const u of [a, d]) { u.show = null; holdU(u); } const inn = new Set([a, d]), snap = new Map([a, d].map(u => [u, { hp: u.hp, n: u.n }])); if (d.x !== a.x) a.flip = d.x < a.x; if (a.x !== d.x) d.flip = a.x < d.x; const S = [], alive = () => a.hp > 0 && d.hp > 0;
  const cc = canCounter(a, d, sk); if (cc && has(d, 'first') && chance(35)) S.push(strike(d, a, {}, { counter: 1, first: 1 }));
  if (alive()) for (let i = 0; i < (sk.hits || 1) && alive(); i++) S.push(strike(a, d, sk, { ran: o.ran || 0, march: i ? 0 : 1 })); if (alive()) { const m = chooseAssist(a, d); if (m) { holdU(m); inn.add(m); S.push(strike(m, d, {}, { assist: 1 })); m.assists++; if (!a.side && G) { addBond(m.id, .34); addBond(a.id, .2); } } }
  /* 병사끼리는 한꺼번에 맞붙으므로 되받아칠 때의 병사 수는 싸움이 시작될 때를 따른다 */ if (alive() && cc) S.push(strike(d, a, {}, { counter: 1, march: 1, n0: snap.get(d).n })); const ratio = chR(a); const mineG = whoHits(a, dist(a, d)) !== 't'; /* 추격은 장수가 닿을 때만 */ if (alive() && mineG && a.st.agi >= d.st.agi * ratio) S.push(strike(a, d, {}, { chase: 1, soft: sid ? Math.min(.6, chS(a)) : chS(a) })); else if (alive() && cc && whoHits(d, dist(a, d)) !== 't' && d.st.agi >= a.st.agi * chR(d)) S.push(strike(d, a, {}, { counter: 1, chase: 1, soft: chS(d) })); /* 멀리 달려와 친 기병은 다음 차례까지 대열이 흐트러진다 */ if (a.k === 'cav' && (o.ran || 0) >= 3) a.loose = B.turn; /* 도운 사람이 준 피해는 도운 사람의 경험치다 */ for (const s of S) if (s.assist && s.n) { const q = foeAt.get(d); if (q) { q.hp -= s.g; q.n -= s.k; } if (s.by.hero && s.by.hp > 0 && G.chars[s.by.id]) s.by.aid = (s.by.aid || 0) + dmgExp(s.by, d, s.g / d.mhp * .7 + s.k / d.nm * .3); }
  a.buffs.stealth && delete a.buffs.stealth;
  let duel = 0; /* 장면 전환은 내 부대가 싸울 때만. 동맹군과 적의 싸움은 필드에서 빠르게 */ if (G.opt.duel && !B.fast && !a.ally && !d.ally && !(G.opt.mine && a.side)) { duel = 1; await Duel.play(a, d, S, sk, snap); } else { for (const s of S) { if (s.to.show) { s.to.show.hp = Math.max(0, s.to.show.hp - s.g); s.to.show.n = Math.max(0, s.to.show.n - s.k - s.sw); } if (s.by.show) s.by.show.hp = Math.min(s.by.mhp, Math.max(1, s.by.show.hp - s.ch - s.th + s.dr)); fx(s.sk.fx || 'light4', s.to.x, s.to.y, .9); Snd.sfx(s.crit ? 'slash1' : 'clash' + (1 + Math.random() * 4 | 0), .5); text(s.to, s.hit ? `${s.g}${s.k ? ' · 병사 -' + s.k : ''}` : '빗나감', s.crit ? '#ffd23a' : '#fff', s.crit); for (const q of s.say) text(...q); s.to.shake = 1; await sleep(260 / G.opt.spd); } }
  /* 장면이 끝났다. 이제 필드에서 체력이 줄고, 쓰러진 부대가 사라진다 */
  for (const u of inn) { const o = u.show; u.show = null; if (duel && o && !B.fast) { const g = Math.round(o.hp - u.hp), k = o.n - u.n; if (g > 0) { text(u, `-${g}`, '#fff', u.hp <= 0); u.shake = 1; } if (k > 0) text(u, `병사 -${k}`, '#ffb0a0'); } if (u.hp <= 0) u.dying = performance.now(); }
  if (duel) for (const s of S) for (const q of s.say) text(...q); if (!B.fast) await sleep(300 / G.opt.spd);
  for (const s of S) { s.by.dmg += s.n; if (s.by.hero && s.k + s.sw) G.chars[s.by.id].tr.kills += s.k + s.sw; }
  const main = S.filter(s => s.by === a && !s.counter), landed = main.some(s => s.hit && s.n); for (const q of [sk.st, sk.st2]) if (q && landed && d.hp > 0 && chance(q[2] * 100)) addSt(d, q[0], q[1]); if (landed && d.hp > 0) { if (has(a, 'venom') && chance(30)) addSt(d, 'poison', 2); if (has(a, 'fear') && chance(30)) addSt(d, 'atkDn', 2); } if (landed && has(a, 'burner') && B.wx !== 'rain' && chance(35) && ter(d.x, d.y).mv[0] < 99 && !'rcghFA'.includes(tch(d.x, d.y))) B.fires[d.x + ',' + d.y] = 3; if (sk.gold && landed && !a.side) { const g = 30 + a.lv * 12; B.loot.gold += g; text(a, '금 +' + g, '#ffd84a'); }
  if (sk.line && landed && CL[a.cl].t >= (sk.deep || 0)) { const dx = Math.sign(d.x - a.x), dy = dx ? 0 : Math.sign(d.y - a.y), v = unitAt(d.x + dx, d.y + dy); if (v && v.side !== a.side) { fx('light1', v.x, v.y); hurt(v, dmg(a, v, sk, { ran: o.ran || 0 }) * .8); await afterKill(a, v); } }
  if (sk.push && landed && d.hp > 0) await push(a, d, sk.push);
  await Path.after(a, d, landed, o.ran || 0, main.reduce((n, s) => n + s.n, 0));
  for (const s of S) if (s.crit && s.by === a && has(a, 'act2')) again(a);
  await reward(a, d, landed); for (const s of S) if (s.by.aid) { addExp(s.by, s.by.aid); s.by.aid = 0; } await afterKill(a, d); /* 되받아친 쪽의 경험치. 반격으로 쓰러뜨렸을 때도 받는다 */ await reward(d, a, S.some(s => s.by === d && s.n), 1); if (a.hp <= 0) await afterKill(d, a);
}
async function push(a, d, n) { const dx = Math.sign(d.x - a.x), dy = dx && Math.abs(d.x - a.x) >= Math.abs(d.y - a.y) ? 0 : Math.sign(d.y - a.y), ux = dy ? 0 : dx; const P = []; let x = d.x, y = d.y; for (let i = 0; i < n; i++) { const t = ter(x + ux, y + dy), o = unitAt(x + ux, y + dy); if (!t || t.mv[0] >= 99 || o) { if (i === 0) { hurtHp(d, d.mhp * .06); text(d, '충돌!', '#ffb45a'); if (d.hp <= 0) d.hp = 1; } break; } x += ux; y += dy; P.push([x, y]); } if (P.length) { const f = d.flip; d.shove = 1; await walk(d, P); d.shove = 0; d.flip = f; } }
async function pull(a, d, n) { for (let i = 0; i < n && dist(a, d) > 1; i++) { const o = D4.map(([p, q]) => [d.x + p, d.y + q]).filter(([x, y]) => ter(x, y) && ter(x, y).mv[0] < 99 && !unitAt(x, y)).sort((p, q) => dist(a, { x: p[0], y: p[1] }) - dist(a, { x: q[0], y: q[1] }))[0]; if (!o || dist(a, { x: o[0], y: o[1] }) >= dist(a, d)) break; d.shove = 1; await walk(d, [o]); d.shove = 0; if (d.hp <= 0) break; } }
/* 경험치. 회복·보조 스킬은 supportExp 로 따로 넉넉히 준다 */
/* 타격 경험치는 준 피해만큼: 적 부대 전체(체력 7할 + 병사 3할)에서 깎은 몫 × HITXP. 스치면 조금, 크게 베면 많이 받는다. 적장은 덩치가 커서 BOSSXP 배
   쓰러뜨린 사람은 처치 경험치(killExp)를 따로 받는다 */
const HITXP = 44, BOSSXP = 2.5;
/* 레벨 차이: 나보다 높은 적은 한 레벨에 +18%(많아야 2.5배), 낮은 적은 -3%씩만 줄고 적어도 70%는 받는다. 타격과 처치에 함께 걸린다. 병사 경험치는 병사 레벨끼리 견준다 */
const lvX = (me, foe) => clamp(1 + (foe - me) * (foe > me ? .18 : .03), .7, 2.5), lvXT = (u, t) => { const m = lvX(u.lv, t.lv); return m > 1.005 ? ` <small class="up">레벨 차이 +${Math.round((m - 1) * 100)}%</small>` : m < .995 ? ` <small class="dn">레벨 차이 -${Math.round((1 - m) * 100)}%</small>` : ''; };
const lossOf = (t, o) => Math.max(0, (o.hp - Math.max(0, t.hp)) / t.mhp * .7) + Math.max(0, (o.n - t.n) / t.nm * .3), dmgExp = (u, t, fr, tr) => Math.max(0, fr) * (t.boss ? BOSSXP : 1) * HITXP * (tr ? lvX(u.tlv, t.tlv || t.lv) : lvX(u.lv, t.lv));
let foeAt = new Map(); const foeSnap = () => { foeAt = new Map(B.units.map(v => [v, { hp: v.hp, n: v.n }])); }, dealtExp = (u, tr) => { let e = 0; for (const [t, o] of foeAt) if (t.side !== u.side) e += dmgExp(u, t, lossOf(t, o), tr); return Math.min(90, e); };
const hitExp = (u, t, did, fr = 0) => did ? dmgExp(u, t, fr) : 0, killExp = (u, t, tr) => (22 + (t.boss ? 40 : 0)) * (tr ? lvX(u.tlv, t.tlv || t.lv) : lvX(u.lv, t.lv));
/* 화면에 보이는 실제 경험치: 전장 레벨보다 뒤처지면 더 많이, 앞서면 적게 */
const expAdj = (u, lv = u.lv) => { const c = G.chars[u.id]; return xpGap(c ? c.lv : lv) * (c ? xpMe(c) : 1) * (SUPPORT.has(u.cl) ? 1.25 : 1); };
async function reward(u, t, did, half) { if (!u.hero || u.hp <= 0 || !G.chars[u.id]) return; let e = did ? Math.max(1, dealtExp(u)) : 0, e2 = did ? Math.max(1, dealtExp(u, 1)) : 0; if (half) { e *= .6; e2 *= .6; } if (t.hp <= 0 && t.side !== u.side) { e += killExp(u, t); e2 += killExp(u, t, 1); G.chars[u.id].kills = (G.chars[u.id].kills || 0) + 1; } /* 한 번에 여럿을 쓰러뜨렸으면(범위 기술, 관통, 휩쓸기) 나머지도 격파로 치고 경험치는 7할 */ if (!half) for (const [v, o] of foeAt) if (v !== t && v.side !== u.side && o.hp > 0 && v.hp <= 0) { e += killExp(u, v) * .7; e2 += killExp(u, v, 1) * .7; G.chars[u.id].kills++; } if (SUPPORT.has(u.cl)) { e *= 1.25; e2 *= 1.25; } addExp(u, e, e2, t.side !== u.side ? lvX(u.lv, t.lv) : 1); if (!half) addMast(u); }
function supportExp(u, sk, L, amount) { if (!u.hero || u.hp <= 0 || sk.nox || sk.tp === 'heal' && !(amount > .02)) return; const c = G.chars[u.id]; let e = sk.tp === 'heal' ? 5 + amount * 42 + (L - 1) * 3 : 15 + (L - 1) * 5; e = Math.min(e, 52) * (sk.xr || 1) * (SUPPORT.has(u.cl) ? 1.35 : 1); c.heals = (c.heals || 0) + 1; addExp(u, e); addMast(u); }
function addExp(u, e, e2 = e, lx = 1) {
  const c = G.chars[u.id], show = Math.max(e > 0 ? 1 : 0, Math.round(e * xpGap(c.lv) * xpMe(c))), tshow = Math.round(e2 * 1.1 * xpGap(c.tr.lv)); if (!show) return; const up = gainExp(c, show), tu = gainTroopExp(c, tshow); text(u, `EXP +${show}${lx >= 1.12 ? ' ▲' : lx <= .94 ? ' ▼' : ''}`, lx >= 1.12 ? '#a8f0b0' : lx <= .94 ? '#c8c0b0' : '#ffe9a0');
  if (up || tu) { const s = calc(c), /* 이 전투에서만 늘어난 체력·책략(국밥, 파전, 개인 이야기의 주인)은 레벨이 올라도 그대로 이어진다 */ mh = Math.round(s.hp * Math.max(1, u.mhp / (u.st.hp || u.mhp))), mm = Math.round(s.mp * Math.max(1, u.mmp / (u.st.mp || u.mmp || 1))), dh = mh - u.mhp, dn = s.nm - u.nm; u.lv = c.lv; u.tlv = c.tr.lv; u.st = s; if (B.S.comp && B.S.comp === u.id) s.def = Math.round(s.def * 1.2); u.mhp = mh; u.th = s.th; u.ta = s.ta; if (u.hp > 0) u.hp = Math.min(u.mhp, u.hp + Math.max(0, dh) + (up ? Math.round(s.hp * .1) : 0)); u.mmp = mm; u.mp = Math.min(mm, u.mp + (up ? 6 : 0)); text(u, up ? 'LEVEL UP!' : `병사 Lv.${c.tr.lv}`, '#ffe15a', up); if (up) { { const g = Grade.up(u.id, c.reb ? 40 : c.lv - up, c.reb ? 40 : c.lv); if (g) { setTimeout(() => { if (B) UI.toast(`${u.name}의 소질이 깨어났다! ${g} 등급`); }, 500); text(u, `${g} 등급!`, Grade.of(u.id)[1], 1); } } fieldFx.levelup(u.x, u.y); Snd.sfx('gem'); const nw = freshSk(u.id, c.lv - up, c.lv, c.fresh || []); if (nw.length) { u.sk = kitOf(u.id, c); fieldFx.learn(u, SK[nw[0]]); const wait = nw.filter(k => SK[k].fam && !c.sk.includes(k)); UI.toast(`${u.name} — ${nw.map(k => `「${SK[k].sn0 || SK[k].n}」`).join(' ')} 습득!${wait.length ? ' 스킬 칸이 가득 차 장수 화면에서 끼울 수 있다' : ''}`); } } }
}
function addMast(u) {
  const c = G.chars[u.id], k = c.cl, t = c.tr; if ((t.mast[t.id] || 0) < trNeed(t.id)) { t.mast[t.id] = (t.mast[t.id] || 0) + 1; if (t.mast[t.id] >= trNeed(t.id)) UI.toast(`${u.name}의 병사 — ${TR[t.id].n} 숙련 완료!`); }
  if (mastered(c, k)) return; c.mast[k] = (c.mast[k] || 0) + 1; if (mastered(c, k)) { const p = CL[k].ps; if (c.ps.length < 3 && !c.ps.includes(p) && CH[c.id].ps !== p) { c.ps.push(p); u.ps.push(p); } UI.toast(`${u.name} — ${CL[k].n} 숙련 완료! 패시브 「${PS[p][0]}」 획득`); }
}
/* 재행동: 한 번 쓰면 5턴 동안 다시 쓸 수 없다 */
const AGAIN = 5, againCd = u => Math.max(0, (u.agT || -9) + AGAIN - B.turn), again = a => { if (a.hp <= 0 || a.extra || a.again || againCd(a)) return; a.again = 1; a.agT = B.turn; };
async function afterKill(a, d) {
  if (d.hp > 0 || d.gone) return; if (Path.revive(d)) return; d.gone = 1; d.dying = d.dying || performance.now(); Snd.sfx('hurt', .5); a.kills++; if (d.side === 1 && !d.goneBy) B.kc = (B.kc || 0) + 1; if (d.id === 'goblin' && a.side === 0) { const g = 600 + B.S.lv * 160; B.loot.gold += g; UI.toast(`황금 도깨비를 잡았다! 금 ${g.toLocaleString()}`); Snd.sfx('coin'); } if (a.side === 0) { G.stat.kill++; B.loot.gold += Math.round((22 + d.lv * 4) / Math.max(1, B.S.cw || 1) * (d.boss ? 3.5 : 1) * (has(a, 'rich') ? 1.5 : 1) * ({ honggu: 1.2, changgwoni: 1.2 }[G.me] || 1)); } await sleep(320 / G.opt.spd);
  if (d.side === 1) { B.killed.push(d.id || d.cl); if (!a.side) dropGear(d); } if (has(a, 'drifter')) again(a); if (d.boss && d.side) UI.toast(`적장 ${d.name}, 물리쳤다!`); else if (!d.side) UI.toast(`${d.name} 퇴각…`);
}
/* 되살릴 수 있는 퇴각한 아군 */
const fallen = side => B.units.filter(u => u.side === side && u.hp <= 0 && u.hero && u.gone);
/* 전리품: 장수와 마물은 더 좋은 물건을 떨어뜨린다. 한 전투에 다섯 개까지 */
function dropGear(d) { const L = B.drops = B.drops || []; if (L.length >= 5) return; const lv = B.S.lv, first = isFirst(B.S) ? 1 : .4, p = (d.boss ? 62 : d.mon ? 9 : 6) * first * (d.call ? 0 : 1) * DIFF[G.diff].loot; if (chance(p)) { const g = rollGear(lv, d.boss ? (B.S.hunt ? 'hunt' : 'boss') : 'drop'); L.push(g); text(d, `◆ ${GRADE[g.q][0]} 장비`, GRADE[g.q][1], g.q >= 2); Snd.sfx('gem', .5); } }
async function doSkill(a, sid, x, y) { // 필드 스킬
  foeSnap();
  const sk = SK[sid], sp = G.opt.spd; a.mp -= mpOf(a, sk); a.act = 'cast'; a.actT = performance.now(); if (x !== a.x) a.flip = x < a.x; const big = mp0(sk) >= 20 && !B.fast && G.opt.duel; if (big) await Cut.play(a, sk.n); else UI.cut(a, sk.n); fieldFx.cast(a, sk); Snd.sfx(friendly(sk) ? 'heal' : 'magic'); await sleep((big ? 250 : 520) / sp);
  if (sk.self) { const h = Math.min(a.hp - 1, Math.round(a.mhp * sk.self)); a.hp -= h; text(a, `-${h}`, '#ff8a8a'); }
  if (sk.act) { // 새 특수 행동
    if (sk.act === 'summon') { const u = npcUnit([CL[a.cl].k === 'mage' ? 'F' : 'P', -3, x, y, 'a', '허수 병사', a.side ? undefined : 'ally', a.side ? 0 : 1], a.side, B.S); u.st = { ...u.st, mov: 4 }; u.lv = Math.max(1, a.lv - 3); u.hp = u.mhp = Math.round(u.mhp * .6); u.acted = a.side ? 1 : 0; u.decoy = 1; u.boss = 0; B.units.push(u); fieldFx.revive(x, y); }
    else if (sk.act === 'blink') { fieldFx.buff(a.x, a.y, '#a88aff'); a.x = a.px = x; a.y = a.py = y; fieldFx.revive(x, y); }
    else if (sk.act === 'swap') { const t = unitAt(x, y); if (t) { const p = [a.x, a.y]; t.x = t.px = p[0]; t.y = t.py = p[1]; a.x = a.px = x; a.y = a.py = y; for (const u of [a, t]) { addSt(u, 'ward', 2); fieldFx.buff(u.x, u.y, '#8af0ff'); } } }
    else if (sk.act === 'camp') { B.map[y] = B.map[y].slice(0, x) + 'h' + B.map[y].slice(x + 1); repaint(); fieldFx.boom(x, y); }
    supportExp(a, sk, 1, .2); a.act = 'idle'; await sleep(350 / sp); return;
  }
  if (sk.tp === 'act') {
    if (sid === 'trap') { B.traps.push({ x, y, side: a.side }); fx('smoke', x, y); } else if (sid === 'ambush') { a.buffs.stealth = 3; fx('smoke', a.x, a.y, 1.3); text(a, '매복', '#9fe0a0'); } else if (sid === 'meditate') a.mp = Math.min(a.mmp, a.mp + Math.round(a.mmp * .12)); else if (sid === 'weather') { const o = ['sun', 'rain', 'wind']; B.wx = o[(o.indexOf(B.wx) + 1) % 3]; UI.toast('날씨가 ' + WEATHER[B.wx].n + '(으)로 바뀌었다'); } else if (sid === 'encore') { const t = unitAt(x, y); if (t) { t.acted = 0; t.moved = 0; t.enc = 1; t.ran = 0; t.still = 0; t.lootW = 0; t.q0 = [t.x, t.y]; fieldFx.buff(x, y, '#ff8ac8'); text(t, '다시 행동!', '#ffa0d8', 1); } } else if (sid === 'resurrect') { const t = fallen(a.side).pop(); if (t) { t.hp = Math.round(t.mhp * .5); t.n = Math.round(t.nm * .5); t.gone = 0; t.dying = 0; t.x = t.px = x; t.y = t.py = y; t.buffs = {}; t.acted = 1; fieldFx.revive(x, y); text(t, '부활!', '#ffe9a0', 1); Snd.sfx('gem'); await sleep(500 / sp); } }
    supportExp(a, sk, 1, sid === 'resurrect' ? 1 : 0); a.act = 'idle'; await sleep(250); return;
  }
  const L = targetsIn(a, sk, x, y), A_ = areaOf(a, sk, x, y); await fieldFx.skill(a, sk, sid, x, y, A_);
  let did = 0, amount = 0; const L0 = L.length, wh = []; for (const d of L) {
    if (sk.tp === 'heal') { const hv = (a.st.int * .85 + 22) * sk.mul * HEALK * tierPow(a); Path.shield(a, d, hv); amount += healU(d, (a.st.int * .85 + 22) * sk.mul * HEALK * tierPow(a) * (has(a, 'healer') ? 1.3 : 1) * Arm.heal(a), sk.troop || .1); if (sk.up) addSt(d, sk.up[0], sk.up[1]); if (sk.clean) for (const b of BAD) delete d.buffs[b]; did++; continue; }
    if (sk.tp === 'buff') { for (const q of [sk.st, sk.st2]) if (q && chance(q[2] * 100)) { addSt(d, q[0], q[1]); if (q[0] === 'taunt') d.tauntBy = a.uid; } if (sk.mpg) { d.mp = Math.min(d.mmp, d.mp + sk.mpg); text(d, '책략 +' + sk.mpg, '#8ac8ff'); amount += .3; } did++; continue; }
    if (!needOk(sk, d.x, d.y)) { text(d, '효과 없음', '#aab'); continue; } if (!chance(sk.tp === 'mag' ? 97 : hitP(a, d, sk))) { text(d, '빗나감', '#cde'); continue; } did++;
    if (Path.is(a, 'elem') && Path.react(d, sk)) text(d, '원소 반응!', '#ffb0ff', 1);
    if (sk.mul) { const cr = chance(critP(a, d, sk) * .6), q = hurt(d, dmg(a, d, sk) * wideMul(d, sk, x, y, L0) * rnd(.94, 1.06) * (cr ? 1.5 : 1), cr); if (isWide(sk)) wh.push(d); a.dmg += Math.round(q.g + q.k * d.th); if (a.hero) G.chars[a.id].tr.kills += q.k; fieldFx.hit(d.x, d.y, cr); } if (sk.dispel) { for (const b in d.buffs) if (!BAD.includes(b)) delete d.buffs[b]; text(d, '강화 해제', '#c8b0ff'); } if (sk.mpd) { const m = Math.min(d.mp, sk.mpd); d.mp -= m; a.mp = Math.min(a.mmp, a.mp + m); text(a, '책략 +' + m, '#8ac8ff'); } if (d.hp > 0) for (const q of [sk.st, sk.st2]) if (q && chance(q[2] * 100)) addSt(d, q[0], q[1]); if (d.hp > 0 && sk.push) await push(d.x === x && d.y === y ? a : { x, y }, d, sk.push); if (d.hp > 0 && sk.pull) await pull(a, d, sk.pull);
  }
  if (a.buffs.stealth) delete a.buffs.stealth; if (sk.burn && B.wx !== 'rain') for (const [p, q] of A_) if (['.', 'f', 'k', 's'].includes(tch(p, q)) && (TER[tch(p, q)].flam || Math.random() < .35)) B.fires[p + ',' + q] = 3;
  /* 연쇄: 가까운 적에게 튄다 */ if (sk.chain && L[0]) { const hitS = new Set(L); let f = L[0]; for (let i = 0; i < sk.chain; i++) { const n = foes(a).filter(v => !hitS.has(v) && dist(v, f) <= 3).sort((p, q) => dist(p, f) - dist(q, f))[0]; if (!n) break; hitS.add(n); L.push(n); await sleep(140 / sp); FV.bolt((f.x + .5) * T, (f.y + .3) * T, (n.x + .5) * T, (n.y + .3) * T, '#b8a0ff', { w: 1.6 }); Snd.sfx('thunder', .4); const q = hurt(n, dmg(a, n, sk) * .6 * wideMul(n, sk, n.x, n.y, 1) * rnd(.94, 1.06)); wh.push(n); if (a.hero) G.chars[a.id].tr.kills += q.k; a.dmg += Math.round(q.g + q.k * n.th); fieldFx.hit(n.x, n.y); f = n; } }
  for (const d of wh) scatter(d); Path.skill(a, sk, L); const dead = L.filter(d => d.hp <= 0); if (sk.tp === 'heal' || sk.tp === 'buff') supportExp(a, sk, did, amount); else await reward(a, dead.find(d => d.boss) || dead[0] || L[0] || a, did); /* 함께 쓰러뜨린 나머지는 reward 가 센다 */ for (const d of dead) await afterKill(a, d); a.act = 'idle'; await sleep(300 / sp);
}
/* ---------- 턴 ---------- */
async function endAct(u) {
  await Gim.land(u); u.acted = 1; u.moved = 1; u.act = 'idle'; if (u.again && u.hp > 0) { u.again = 0; u.extra = 1; u.acted = 0; u.moved = 0; u.q0 = [u.x, u.y]; text(u, '재행동!', '#7fe8ff', 1); fieldFx.buff(u.x, u.y, '#7fe8ff'); Snd.sfx('gem'); }
  if (u.side === 0 && u.hp > 0 && ter(u.x, u.y).visit && !B.visited[u.x + ',' + u.y]) { B.visited[u.x + ',' + u.y] = 1; fieldFx.buff(u.x, u.y, '#ffe08a'); const g = 100 + B.S.lv * 40, it = pick(['bun', 'wine', 'herb']); B.loot.gold += g; G.use[it] = (G.use[it] || 0) + 1; UI.toast(`${ter(u.x, u.y).n} 방문 — 금 ${g}, ${USE[it].n} 획득`); Snd.sfx('coin'); }
  if (u.hp > 0 && ter(u.x, u.y).arm && !B.visited[u.x + ',' + u.y]) { B.visited[u.x + ',' + u.y] = 1; addSt(u, 'atkUp', 3); addSt(u, 'focus', 3); fieldFx.buff(u.x, u.y, '#ffb45a'); if (!u.side) UI.toast(`${u.name} — 무기고 확보! 공격과 필살이 오른다`); Snd.sfx('metal'); }
  if (!u.side) Pat.check(); return checkEnd();
}
function checkEnd() {
  if (B.over) return 1; const S = B.S, h = B.units.find(u => u.id === (S.lead || G.me) && u.side === 0), w = S.win; const J = Gim.judge(); if (!h || h.hp <= 0 || J < 0) { B.over = 1; UI.defeat(Gim.why()); return 1; } if (J > 0) { B.over = 1; UI.victory(); return 1; }
  const en = B.units.filter(u => u.side && u.hp > 0); let win = w.t === 'all' ? !en.length : w.t === 'boss' ? !en.some(u => u.id === w.id) : w.t === 'reach' ? (h.x === w.x && h.y === w.y) || !en.length : w.t === 'survive' ? B.turn > w.n || (!en.length && !(S.trial && B.turn < 5)) : w.t === 'bosses' ? !en.some(u => w.ids.includes(u.id)) : 0; if (win && w.t === 'all' && (S.rein || []).some((r, i) => !B.reinDone.includes(i))) { win = 0; } if (win) { B.over = 1; UI.victory(); return 1; } return 0;
}
async function phaseStart(side) {
  B.side = side; for (const u of B.units) if (u.side === side && u.hp > 0) { u.q0 = [u.x, u.y]; u.acted = u.moved = u.extra = 0; u.again = 0; u.enc = 0; }
  Tac.phase(side); Path.phase(side);
  for (const u of [...B.units]) { if (u.side !== side || u.hp <= 0) continue; const t = ter(u.x, u.y); let h = 0, bonus = 0; if (t.heal) h += u.mhp * t.heal; if (has(u, 'medic') && u.n < u.nm) { u.n++; text(u, '병사 +1', '#b8ffb0'); } if (has(u, 'hpr')) h += u.mhp * .08; if (u.buffs.regen) h += u.mhp * .12; { const gr = mates(u).filter(m => has(m, 'grace') && dist(m, u) <= 2).length; if (gr) { h += u.mhp * .05; bonus += 2; } } if (u.buffs.flow) bonus += 3; if (h && (u.hp < u.mhp || (t.heal && u.n < u.nm))) healU(u, h, t.heal ? t.heal * .8 : 0); u.mp = Math.min(u.mmp, u.mp + mpTurn(u, bonus)); if (u.buffs.poison) { const n = Math.min(u.hp - 1, Math.round(u.mhp * .08)); if (n > 0) hurtHp(u, n); } if (B.fires[u.x + ',' + u.y]) { fx('fire', u.x, u.y, 1.1); const n = Math.min(u.hp - 1, Math.round(u.mhp * .1)); if (n > 0) hurtHp(u, n); if (u.n > 0) u.n--; } }
}
/* 아군 차례의 회복과 정리가 끝난 뒤 적장의 다음 기술을 알린다 */
{ const ps = phaseStart; phaseStart = async side => { await ps(side); if (!side) Pat.ready(); }; }
function decay(side) { for (const u of B.units) if (u.side === side) for (const k in u.buffs) if (--u.buffs[k] <= 0) delete u.buffs[k]; }
async function playerPhase(first) { UI.banner(`${B.turn}턴`, '아군의 차례', '#3a66b8'); Snd.bgm(BossIn.tune() || (B.units.some(u => u.side && u.hp > 0 && u.boss && (CH[u.id] || {}).boss) && B.turn > 2 ? (B.S.n >= 10 ? 'boss2' : 'boss') : tuneOf(B.S))); Snd.ambient(ambOf(B.S, B.wx)); if (!first) await phaseStart(0); else for (const u of B.units) u.q0 = [u.x, u.y]; snapshot(); await sleep(700); if (!B || B.over) return; Gim.omen(); B.mode = 'idle'; Keep.put(); UI.hud(); const h = B.units.find(u => u.id === (B.S.lead || G.me)); if (!first && h && !B.auto) focus(h); if (B.auto) autoTurn(); else Relay.check(1500); }
function snapshot() { if (!B || B.over) return; const { canvas, S, ...o } = B; G.susp = { ...o, ver: 3, mode: 'idle', towerF: S.tower || 0 }; save(); }
async function endTurn() {
  if (B.mode === 'busy' || B.over) return; Keep.put({ k: 'end' }); B.mode = 'busy'; sel = null; UI.hud(); if (!B.auto && await runCmd()) return; B.mode = 'busy'; decay(0); for (const u of B.units) if (!u.side && u.hp > 0 && u.id !== G.me && u.hero && B.units.some(v => v.id === G.me && dist(u, v) === 1)) addBond(u.id, .12);
  for (const u of B.units) if (!u.side && !u.ally) u.acted = 1; if (B.units.some(u => u.ally && u.hp > 0)) { for (const u of B.units) if (u.ally) u.acted = u.moved = 0; UI.banner('동맹군의 차례', '우군이 함께 싸운다', '#2f8a4a'); await sleep(650); await aiPhase(0, 1); if (B.over) return; }
  if (B.tower && B.nextT) UI.banner('숨 고르기', '다음 층의 적이 다가온다', '#2f7a6a'); else UI.banner('적군의 차례', facName(B.S.fac) + ' 움직인다', '#a8322f');  await sleep(750); await phaseStart(1); await Pat.fire(); if (checkEnd()) return; await aiPhase(1); if (B.over) return; decay(1); await Gim.tick(); if (checkEnd()) return; await worldTick(); if (B.over) return; B.turn++; if (checkEnd()) return; await playerPhase();
}
async function worldTick() {
  const f = {}; for (const k in B.fires) { const [x, y] = k.split(',').map(Number); if (B.fires[k] > 1 && B.wx !== 'rain') f[k] = B.fires[k] - 1; if (B.wx !== 'rain') { const a = x + B.wind[0], b = y + B.wind[1], t = ter(a, b); if (t && t.flam && !B.fires[a + ',' + b] && chance(B.wx === 'wind' ? 75 : 35)) f[a + ',' + b] = 3; } } B.fires = f;
  Sky.tick();
  const R = B.S.rein || []; for (let i = 0; i < R.length; i++) if (!B.reinDone.includes(i) && B.turn + 1 >= R[i].turn) { B.reinDone.push(i); for (const e of R[i].en) { const p = freeNear(e[2], e[3], e[0]); if (p) { const u = npcUnit([e[0], e[1], p[0], p[1], e[4]], 1, B.S); B.units.push(u); fx('smoke', p[0], p[1], 1.5); FV.ring((p[0] + .5) * T, (p[1] + .7) * T, 120, '#ff7a5a'); focus(u); } } Snd.sfx('roar'); await sleep(500); await UI.talk(R[i].say); }
}
