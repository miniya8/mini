/* peek.js — 기술 미리보기. 장수 화면에서 기술의 장면을 바로 틀어 본다
   작은 연습장(B.peek)을 잠깐 만들어 진짜 전투와 똑같은 규칙과 연출로 한 번 써 본 뒤, 장수의 기록은 처음 그대로 돌려놓는다 */
'use strict';
const Peek = (() => {
  const Z = { on: 0 }, MAP = ['..f.......f...', '.....Y.........', '...............', 'f..............', '...............', '..............f', '......Y........', '...............', '.f........f....'].map(r => r.padEnd(15, '.'));
  Z.run = async (id, k) => {
    if (Z.on || B || !SK[k] || !G.chars[id]) return; Z.on = 1; const sk = SK[k], keep = JSON.stringify([G.chars[id], G.bond, G.gold, G.use]), opt = { ...G.opt }, y0 = (document.scrollingElement || {}).scrollTop, s0 = scr.scrollTop, h0 = UI.hud, c = G.chars[id], bgm = Snd.now;
    try {
      const S = { id: 'peek', t: '기술 미리보기', n: 1, lv: Math.max(1, c.lv), th: 'grass', wx: sk.el === 'thunder' && sk.need ? 'rain' : 'sun', bg: 'hill', fac: 'bandit', max: 1, map: [...MAP], lm: [], en: [], al: [[5, 4]], win: { t: 'all' }, items: {}, gim: [], noPat: 1, tune: 1 };
      if (sk.need) S.map[4] = sk.need === 'm' ? '.....mmmmmm....' : '.....rrrrrr....';
      B = { S, sid: 'peek', peek: 1, tower: 0, map: [...S.map], units: [], uid: 1, turn: 1, side: 0, wx: S.wx, wind: [1, 0], fires: {}, traps: [], t0: Date.now(), visited: {}, loot: { gold: 0 }, killed: [], lv0: {}, reinDone: [], obj: [], warn: [], evs: [], rise: 0, kc: 0, mode: 'busy', over: 0, W: 15, H: 9 };
      B.canvas = paintMap(B.map, S.th, 11, [], regOf(S)); const a = heroUnit(id, 5, 4), r = skRng(a, sk), d = sk.rng && sk.rng[1] === 0 ? 1 : clamp(2, Math.max(1, r[0]), Math.max(1, r[1])), one = sk.tp === 'atk'; a.mp = a.mmp = 999; a.st = { ...a.st, agi: 400 }; a.hp = Math.round(a.mhp * .6); if (one) a.n = 0; B.units.push(a);
      const foe = (l, x, y) => { const e = npcUnit([l, 0, x, y, 'g'], 1, S); e.hp = e.mhp = e.mhp * 8; e.buffs.stun = 3; if (one) e.n = 0; B.units.push(e); return e; }, pal = (l, x, y) => { const e = npcUnit([l, 0, x, y, 'a', undefined, 'ally', 1], 0, S); e.hp = Math.round(e.mhp * .4); e.n = 4; B.units.push(e); return e; };
      const e = foe('F', 5 + d, 4); if (!one) { foe('P', 5 + d + 1, 4); foe('B', 5 + d, 3); foe('F', 5 + d, 5); pal('F', 4, 4); pal('P', 5, 5); }
      G.opt = { ...G.opt, duel: 1, mine: 0, spd: 1 }; scr.style.display = 'none'; document.body.className = 'battle'; UI.hud = () => { hudEl.innerHTML = Duel.on ? '' : '<button class="btn b2 sm pkx" data-a="peekend">닫기</button>'; }; UI.hud(); fitCam(1); focus({ x: 6, y: 4 }, 1); await sleep(420);
      if (B) if (one) await doAttack(a, e, k, { ran: sk.run ? 4 : 0 }); else { const fr = friendly(sk), m = B.units.find(u => u.ally); await doSkill(a, k, ...(sk.rng && sk.rng[1] === 0 ? [a.x, a.y] : fr ? [m.x, m.y] : [e.x, e.y])); await sleep(900); }
    } catch (x) { console.warn('peek', x); }
    [G.chars[id], G.bond, G.gold, G.use] = JSON.parse(keep); G.opt = opt; B = null; sel = null; UI.hud = h0; hudEl.innerHTML = ''; scr.style.display = ''; document.body.className = 'menuing'; document.body.classList.remove('duel'); Z.on = 0; uiPage = ''; UI.unit(id, 'sk'); requestAnimationFrame(() => { scr.scrollTop = s0; if (document.scrollingElement) document.scrollingElement.scrollTop = y0; }); Snd.bgm('camp');
  };
  ACT.peek = k => Z.run(uCur, k); ACT.peekend = () => { Duel.tap && Duel.tap(); }; return Z;
})();
