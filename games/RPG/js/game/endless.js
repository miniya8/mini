/* endless.js — 무한전장의 진행. 한 전투가 패배할 때까지 이어진다
   한 층의 적을 모두 쓰러뜨리면 부대가 모두 회복되고, 퇴각한 장수가 돌아오고, REST 턴 뒤에 다음 층의 적이 같은 전장에 나타난다
   B.fl 지금 층, B.nextT 다음 적이 나타날 턴(0 이면 싸우는 중), B.bank 쌓아 둔 보상. 보상은 전장을 떠날 때 한꺼번에 받는다(되감아도 두 번 들어오지 않는다)
   층마다의 적과 보상은 tower.js 의 towerStage */
'use strict';
const Endless = (() => {
  const Z = {}, REST = 2, AWAY = 9, OLD = .5 /* 이미 넘은 층의 보상 */;
  const on = () => !!(B && B.tower && !B.S.trial), foes_ = () => B.units.filter(u => u.side && u.hp > 0 && u.id !== 'goblin'), lead = () => B.units.find(u => u.id === G.me && !u.side), fresh = f => f > (G.tower || 0);
  const bank = () => B.bank = B.bank || { gold: 0, items: {}, ore: 0, soul: 0, gears: [], n: 0, top: 0 };
  /* 전장의 레벨과 이름을 지금 층에 맞춘다. 지도는 처음 들어선 층의 것을 그대로 쓴다 */
  const memo = {}, floor = f => memo[f] || (memo[f] = towerStage(f)), tune = (S, f) => { const q = floor(f); Object.assign(S, { lv: q.lv, t: q.t, fac: q.fac, gold: q.gold, items: q.items }); };
  { const s0 = startBattle; startBattle = (S, p, r, q) => { if (S.tower && !S.trial && r) tune(S, r.fl || S.tower); s0(S, p, r, q); if (!on()) return; B.fl = B.fl || S.tower; B.nextT = B.nextT || 0; bank(); }; }

  /* ───── 한 층을 넘었을 때 ───── */
  const clear = () => {
    const f = B.fl, S = B.S, k = bank(), nw = fresh(f), q = nw ? 1 : OLD, gold = Math.round((B.loot.gold + S.gold * q) * DIFF[G.diff].gold * goldMul(S.lv)), ore = Math.max(1, Math.round((1 + S.lv / 9) * 1.6 * q)), soul = nw && f % 3 === 0 ? 1 : 0;
    k.gold += gold; B.loot.gold = 0; k.ore += ore; k.soul += soul; k.gears.push(...(B.drops || [])); B.drops = []; const it = nw ? { ...S.items } : { bun: 1 }; if (f % 3 === 0 && (nw || chance(50))) it.seal = 1; for (const i in it) k.items[i] = (k.items[i] || 0) + it[i]; k.n++; k.top = f;
    B.nextT = B.turn + REST; B.traps = []; B.fires = {}; B.pat = null; let back = 0;
    /* 쓰러진 장수가 출발 자리로 돌아온다 */ for (const u of B.units) if (!u.side && u.hero && u.hp <= 0) { const p0 = S.al[back % S.al.length], p = freeNear(p0[0], p0[1], u.id) || freeNear(u.x, u.y, u.id); if (!p) continue; back++; Object.assign(u, { x: p[0], y: p[1], px: p[0], py: p[1], hp: u.mhp, gone: 0, dying: 0, show: null, acted: B.side ? 0 : 1, moved: B.side ? 0 : 1 }); fieldFx.revive(p[0], p[1]); text(u, '복귀!', '#ffe9a0', 1); }
    for (const u of B.units) if (!u.side && u.hp > 0) { u.hp = u.mhp; u.n = u.nm; u.mp = u.mmp; for (const b of BAD) delete u.buffs[b]; u.loose = 0; fieldFx.buff(u.x, u.y, '#7dff9a'); if (u.hero) text(u, '완전 회복', '#7dff9a'); }
    Snd.sfx('gem'); Snd.sfx('cure2', .8); UI.banner(`${f}층 돌파`, nw ? '새 기록! 부대가 모두 회복되었다' : '부대가 모두 회복되었다', '#b8862a'); UI.toast(`금 ${gold.toLocaleString()}, 강화석 ${ore}${soul ? ', 영웅혼 1' : ''}${it.seal ? ', 승급패 1' : ''}을 쌓았습니다${back ? ` · 장수 ${back}명 복귀` : ''} · ${REST}턴 뒤 ${f + 1}층의 적이 나타납니다`);
  };
  { const c0 = checkEnd; checkEnd = () => { if (!on() || B.over) return c0(); const h = lead(); if (!h || h.hp <= 0 || foes_().length) return c0(); if (!B.nextT) clear(); return 0; }; }

  /* ───── 다음 층의 적이 나타난다: 아군에게서 AWAY 걸음 넘게 떨어진 곳에 세 부대씩 ───── */
  const spots = n => {
    const M = B.units.filter(u => !u.side && u.hp > 0), O = [...Site.stand({ ...B.S, map: B.map }, 1)].map(k => k.split(',').map(Number)).filter(([x, y]) => !unitAt(x, y) && x > 0 && y > 0 && x < B.W - 1 && y < B.H - 1).map(p => [p, Math.min(...M.map(m => dist(m, { x: p[0], y: p[1] })))]); let L = O.filter(q => q[1] >= AWAY); if (L.length < 12) L = O.sort((a, b) => b[1] - a[1]).slice(0, 30);
    const C = []; for (let i = 0; i < n; i++) { let b = null, bv = -1; for (const [p, d] of L) { const v = Math.min(8, ...C.map(c => Math.abs(c[0] - p[0]) + Math.abs(c[1] - p[1]))) * 1.5 - Math.abs(d - AWAY - 3) * .5 + Math.random() * 5; if (b === null || v > bv) { bv = v; b = p; } } if (b) C.push(b); } return C;
  };
  const arrive = async () => {
    const f = B.fl + 1, S = B.S; B.fl = f; B.nextT = 0; tune(S, f); B.units = B.units.filter(u => u.side ? u.hp > 0 : u.hp > 0 || u.hero); const E = floor(f).en, C = spots(Math.max(1, Math.ceil(E.length / 3))), N = []; if (!C.length) C.push([B.W >> 1, 1]);
    E.forEach((e, i) => { const c = C[i / 3 | 0] || C[0], p = freeNear(c[0], c[1], e[0]); if (!p) return; const u = npcUnit([e[0], e[1], p[0], p[1], 'a'], 1, S); u.flip = true; B.units.push(u); N.push(u); fx('smoke', p[0], p[1], 1.5); FV.ring((p[0] + .5) * T, (p[1] + .7) * T, 120, '#ff7a5a'); });
    /* 물결: 가까운 무리부터 온다 */ const W = Wave.size(S.lv, B.units.filter(u => !u.side && u.hp > 0).length), M = B.units.filter(u => !u.side && u.hp > 0); N.filter(u => !u.boss).map(u => [u, Math.min(...M.map(m => dist(m, u)))]).sort((a, b) => a[1] - b[1]).forEach(([u], i) => { const w = Math.floor(i / W); if (w) u.wake = B.turn + 1 + Math.min(4, w * 2); });
    const b = N.find(u => u.boss); if (N[0]) focus(b || N[0]); Snd.sfx('roar'); Snd.sfx('gong', .6); UI.banner(`${f}층`, `${b ? josa(b.name, '이', '가') + ' 앞을 막아선다' : `적 ${N.length}부대가 나타났다`} · Lv.${S.lv}`, '#7a3ab8'); await sleep(1200 / G.opt.spd);
  };
  { const w0 = worldTick; worldTick = async () => { await w0(); if (on() && !B.over && B.nextT && B.turn + 1 >= B.nextT) await arrive(); }; }

  /* ───── 끝: 쌓은 보상을 받고 기록을 남긴다 ───── */
  const settle_ = () => {
    const k = bank(), old = G.tower || 0, used = Object.keys(B.lv0).filter(i => G.chars[i]), out = { ...k, old, used: used.map(i => [i, B.lv0[i], G.chars[i].lv]) }, left = Math.round(B.loot.gold * .5); out.gold += left; G.gold += out.gold; for (const i in k.items) USE[i] ? G.use[i] = (G.use[i] || 0) + k.items[i] : Array.from({ length: k.items[i] }, () => addItem(i)); if (k.ore) addMat('ore', k.ore); if (k.soul) addMat('soul', k.soul); out.gears = [...k.gears, ...(B.drops || [])].map(gainGear);
    if (k.n) { G.stat.battle++; const tax = Town2.tax(); if (tax) { G.gold += tax; out.tax = tax; } for (const i of used) { const m = Mount.of(i); if (m) m.xp += Math.min(3, k.n); Arm.grow(i, Math.min(40, k.n * 5)); } } G.tower = Math.max(old, k.top); G.susp = null; Keep.free(); save(); return out;
  };
  const show_ = async (o, h) => {
    await UI.ask(`<h2>${h}</h2><p>${o.n ? `<b style="color:var(--gold2);font-size:20px">${o.top}층까지 돌파</b><br>이번에 ${o.n}개 층을 넘었습니다.${o.top > o.old ? ` 최고 기록을 새로 썼습니다(이전 ${o.old}층).` : ` 최고 기록은 ${o.old}층입니다.`}` : '이번에는 한 층도 넘지 못했습니다.'} 얻은 경험치는 그대로 남습니다.</p><div class="loot"><span>${ic('coins')}금 ${o.gold.toLocaleString()}</span>${o.ore ? `<span>${ic('stone-block')}강화석 ×${o.ore}</span>` : ''}${o.soul ? `<span>${ic('flame')}영웅혼 ×${o.soul}</span>` : ''}${Object.keys(o.items).map(k => { const I = USE[k] || IT[k]; return `<span>${ic(I.ico)}${I.n} ×${o.items[k]}</span>`; }).join('')}${o.tax ? `<span>${ic('village')}마을 세금 ${o.tax.toLocaleString()}</span>` : ''}</div>${o.gears.length ? `<div class="sub">얻은 장비 ${o.gears.length}</div>${o.gears.sort((a, b) => qOf(b) - qOf(a)).map(g => itemRow(g, 'disabled')).join('')}` : ''}<div class="res">${o.used.map(([i, a, b]) => `<div>${pic(i)}<b>${CH[i].n}</b><span class="${b > a ? 'up' : ''}">Lv.${a}${b > a ? ' → ' + b : ''}</span></div>`).join('')}</div>`, [['y', '확인']]); UI.tower();
  };
  { const d0 = UI.defeat; UI.defeat = async why => {
    if (!on()) return d0(why); Keep.put({ k: 'lose', why }); B.over = 1; B.mode = 'busy'; B.auto = 0; sel = null; Snd.bgm(''); Snd.sfx('roar'); await sleep(900); UI.banner(`${B.fl}층에서 멈추다`, why, '#3a2a44'); await sleep(1300);
    if (Rew.ok() && await UI.ask(`<h2>${why}</h2><p>시간을 되감아 지난 턴부터 다시 싸울 수 있습니다. 이번 도전에서 ${Rew.left()}번 남았습니다.</p>`, [['n', '여기서 마친다', 'b2'], ['y', '되감는다']]) === 'y' && await Rew.ask(1)) return;
    const o = settle_(); B = null; await show_(o, '무한전장의 끝'); }; }
  Z.quit = async () => { const k = bank(); if (await UI.ask(`<h2>물러날까요?</h2><p>${k.n ? `${k.top}층까지의 보상(금 ${k.gold.toLocaleString()}, 강화석 ${k.ore}${k.soul ? `, 영웅혼 ${k.soul}` : ''}${k.gears.length ? `, 장비 ${k.gears.length}` : ''})을 챙겨 돌아갑니다.` : '아직 넘은 층이 없습니다. 얻은 경험치는 남습니다.'}</p>`, [['n', '계속 싸우기', 'b2'], ['y', '물러난다']]) !== 'y' || !B || B.over) return; const wait = B.mode === 'busy'; B.over = 1; if (wait) { UI.banner('후 퇴', '부대를 거두는 중', '#3a3a5a'); await sleep(1600); if (!B) return; } sel = null; const o = settle_(); B = null; UI.close(); await show_(o, '무사히 돌아왔다'); };

  /* ───── 화면 ───── */
  Z.mini = (n, me) => { const k = bank(), l = Math.max(1, (B.nextT || 0) - B.turn); return `<span class="w"><em>${B.fl}층</em>${B.nextT ? '다음 적을 기다리는 중' : '적 전멸'}</span>${B.nextT ? `<p class="${l < 2 ? 'hot' : ''}"><small>${B.fl + 1}층의 적</small><b>${l}턴 뒤</b></p>` : `<p><small>남은 적</small><b>${n}부대</b></p>`}<p><small>쌓은 금</small><b>${k.gold.toLocaleString()}</b></p><span class="l"><em>패배</em>${me} 퇴각</span>`; };
  /* 시작할 층: 1층, 그리고 최고 기록까지 다섯 층마다 */
  Z.from = () => { const t = G.tower || 0, L = [1]; for (let f = 6; f <= t + 1; f += 5) L.push(f); return L.length > 5 ? [1, ...L.slice(-4)] : L; };
  UI.tower = () => { const L = Z.from(); show(topBar('무한전장') + `<div class="wrap"><div class="panel" style="padding:20px;text-align:center"><p class="note">최고 기록</p><h1 style="font-size:74px;color:var(--gold)">${G.tower || 0}<small style="font-size:26px">층</small></h1><p>한 번 들어서면 패배할 때까지 싸움이 이어집니다. 한 층의 적을 모두 쓰러뜨리면 부대가 완전히 회복되고, 퇴각한 장수가 돌아오고, ${REST}턴 뒤에 다음 층의 적이 나타납니다.</p><p class="note">3층마다 승급패를, 5층마다 이름난 장수에게서 귀한 장비를 얻습니다. 보상은 층을 넘을 때마다 쌓여, 패배하거나 물러날 때 모두 받습니다. 이미 넘은 층의 보상은 절반입니다.</p>${L.map((f, i) => `<button class="btn ${i === L.length - 1 ? 'b3' : 'b2'}" style="width:100%;margin-top:8px" data-a="tgo:${f}">${ic('infinity')}${f}층부터 도전 · 적 Lv.${floor(f).lv}</button>`).join('')}</div></div>`, 'tower'); };
  Z.floor = floor; return Z;
})();
