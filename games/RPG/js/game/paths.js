/* paths.js — 직업의 길(20갈래)과 편제. 2단계 전직부터 저마다 다른 고유 능력이 붙고, 단계가 오를수록 강해진다
   장수 병과 → PATH_OF → PATH. 새 병과를 더하면 PATH_OF 에 한 줄만 넣으면 된다 */
'use strict';
const PATH = {
  blade: { n: '기세', ico: 'sword-slice', d: p => `공격할 때마다 기세가 쌓인다(최대 5). 하나마다 피해 +${p(5)}%. 한 차례 쉬면 둘씩 줄어든다` },
  rage: { n: '광기', ico: 'bloody-sword', d: p => `체력이 줄어든 만큼 피해가 최대 +${p(45)}%. 적을 쓰러뜨리면 체력 ${p(12)}% 회복` },
  wall: { n: '철벽 태세', ico: 'shield-echoes', d: p => `움직이지 않은 차례에는 받는 피해 -${p(20)}%, 반격 피해 +${p(20)}%` },
  halt: { n: '요격', ico: 'spears', d: p => `간격 안으로 들어오는 적을 먼저 찌른다(위력 ${p(42)}%). 기병은 그 자리에 멈춰 세운다` },
  sweep: { n: '휩쓸기', ico: 'sharp-halberd', d: p => `공격이 맞으면 대상 옆의 적 둘까지 ${p(34)}% 피해` },
  drive: { n: '돌파', ico: 'chariot', d: p => `두 칸 넘게 달려가 치면 대상 뒤의 적까지 ${p(45)}% 피해, 대상은 방어 감소` },
  slip: { n: '치고 빠지기', ico: 'wingfoot', d: (p, t) => `공격한 뒤 ${slipN(t)}칸까지 다시 움직인다` },
  aim: { n: '조준', ico: 'archery-target', d: p => `움직이지 않고 쏘면 피해 +${p(20)}%, 명중 +10%` },
  bolt: { n: '관통 화살', ico: 'arrows-shield', d: p => `상대 방어의 ${p(16)}%와 지형 방어의 ${p(35)}%를 뚫는다` },
  plot: { n: '연계', ico: 'conversation', d: p => `상태이상에 걸린 적에게 피해 +${p(10)}%씩 (셋까지)` },
  elem: { n: '원소 반응', ico: 'fire-wave', d: p => `두 턴 안에 다른 속성의 계략을 맞은 적에게 피해 +${p(26)}%` },
  grace: { n: '보호막', ico: 'holy-water', d: p => `치유할 때 회복량의 ${p(35)}%만큼 피해를 막는 보호막을 씌운다` },
  share: { n: '나눔', ico: 'healing', d: p => `공격이 맞으면 피해의 ${p(22)}%만큼 자신과 옆의 아군을 치료한다` },
  exec: { n: '숨통 끊기', ico: 'daggers', d: p => `체력 40% 아래의 적에게 피해 +${p(28)}%. 쓰러뜨리면 그림자에 숨는다` },
  wild: { n: '사냥터', ico: 'wolf-trap', d: p => `숲·산·시설에서 공격하면 피해 +${p(16)}%, ${p(35)}% 확률로 독` },
  song: { n: '여운', ico: 'musical-notes', d: p => `강화와 치유 스킬이 한 턴 더 이어지고, 들은 아군의 책략 +${p(2)}` },
  afterimg: { n: '잔상무', ico: 'sword-spin', d: p => `공격할 때마다 회피 +${p(8)}% (셋까지). 한 대 맞으면 사라진다` },
  shell: { n: '파편', ico: 'catapult', d: p => `공격이 맞으면 대상 옆의 적 셋까지 ${p(28)}% 피해` },
  break: { n: '분쇄', ico: 'earth-crack', d: p => `방어 시설 위의 적을 치면 시설이 무너진다. 공격마다 ${p(16)}% 확률로 기절` },
  time: { n: '되감기', ico: 'psychic-waves', d: p => `한 전투에 한 번, 쓰러지는 순간 체력 ${p(30)}%로 되돌아온다` }
};
const PATH_OF = {}; Object.entries({
  blade: 'drift musou voidblade sword kensei swordgod swordsaint h_foot', rage: 'berserk bladedemon', wall: 'guard royal crusader ironwall aegis', halt: 'pike lanceguard spwall phalanx', sweep: 'halb spgeneral spgod spdragon spearlord h_spear',
  drive: 'lancer ironcav tigercav cavgod wargod overlord sovereign emperor h_cav', slip: 'horsebow flygen raider skyrider sunrider', aim: 'archer sagitta trapper hawkeye bowgod stararcher h_bow', bolt: 'xbow repeater bolter arrowstorm',
  plot: 'sagehero oracle advisor plotter grand mastermind wolong skydragon', elem: 'sorcerer stormer frostmage elementalist primal archsage starlord h_strat', grace: 'healer saint bishop divine lifegod h_doctor', share: 'taoist warpriest battlesage avatar',
  exec: 'ninja shadow nightblade shadowking phantom trickster h_thief', wild: 'ranger bandit robinhood freelord', song: 'singer idol diva songstress goddess muse h_dancer', afterimg: 'bladedance swordidol stormdance bloomdancer',
  shell: 'bomber thunderer cannoneer starcannon h_engineer', break: 'strong wrecker colossus mountain titan', time: 'transcend chrono h_drift' }).forEach(([k, v]) => v.split(' ').forEach(c => PATH_OF[c] = k));
const slipN = t => t >= 6 ? 4 : t >= 4 ? 3 : 2, pathPw = t => 1 + .16 * Math.max(0, t - 2); // 2단계 1.0 → 6단계 1.64
const pathTxt = cl => { const k = PATH_OF[cl]; if (!k) return null; const t = CL[cl].t, P = PATH[k]; return { k, n: P.n, ico: P.ico, d: P.d(v => Math.round(v * pathPw(t)), t) }; };

/* ---------- 편제: 장수 병종 + 병사 병종 ----------
   atk 물리 피해% · mag 계략% · def 받는 피해% · rdef 원거리·계략에 받는 피해% · mdef 근접에 받는 피해% · run 3칸 이상 달려가 칠 때% · fort 시설 안의 적에게% · hit · eva · crit · cnt 반격% · mp 매턴 책략 */
const SQ_ = { foot: { foot: ['정예 보병대', { def: 8, atk: 6 }], spear: ['철벽 창진', { def: 7, cnt: 14 }], bow: ['방패와 활', { rdef: 15, atk: 4 }], siege: ['공성 선봉', { fort: 16, def: 3 }], cav: ['기동 보병대', { run: 12, atk: 3 }], thief: ['유격 보병대', { crit: 8, eva: 4 }], mage: ['주술 검사대', { atk: 5, rdef: 7 }], dance: ['고취 보병대', { mp: 2, def: 5 }] },
  spear: { spear: ['정예 창병대', { cnt: 18, def: 6 }], foot: ['방패창진', { def: 10 }], bow: ['창과 쇠뇌', { rdef: 12, atk: 5 }], cav: ['창기대', { run: 13 }], siege: ['거마창진', { mdef: 13 }], thief: ['복병 창대', { crit: 9 }], mage: ['주술 창진', { rdef: 13 }], dance: ['의장 창대', { mp: 2, def: 6 }] },
  cav: { cav: ['정예 기병대', { run: 13, atk: 3 }], spear: ['창기병', { atk: 9 }], foot: ['중장 기병대', { def: 9 }], bow: ['기사대', { hit: 8, atk: 6 }], thief: ['마적단', { run: 8, crit: 6 }], siege: ['충차대', { fort: 20 }], mage: ['주술 기병대', { rdef: 13 }], dance: ['군기대', { mp: 2, atk: 5 }] },
  bow: { bow: ['정예 궁병대', { atk: 10, hit: 4 }], foot: ['방패 사수대', { mdef: 14, def: 4 }], spear: ['거창 사수대', { mdef: 18 }], siege: ['연노차', { atk: 6, fort: 14 }], thief: ['매복 사수대', { crit: 9, eva: 4 }], cav: ['기동 사수대', { eva: 8, atk: 3 }], mage: ['불화살대', { atk: 9 }], dance: ['명적대', { mp: 2, hit: 8 }] },
  mage: { mage: ['정예 술사대', { mag: 10 }], foot: ['친위대', { def: 12 }], spear: ['호위 창진', { mdef: 18 }], bow: ['화공대', { mag: 7, rdef: 5 }], cav: ['전령대', { mp: 2, eva: 4 }], thief: ['환술단', { eva: 11 }], siege: ['공성 술진', { mag: 5, fort: 14 }], dance: ['제례단', { mp: 3, mag: 3 }] },
  thief: { thief: ['정예 유격대', { crit: 8, eva: 8 }], foot: ['의용 별동대', { def: 11 }], spear: ['창 매복대', { atk: 8 }], bow: ['암살 사수대', { crit: 10, atk: 3 }], cav: ['마적 선봉', { run: 13 }], mage: ['연막단', { eva: 12 }], siege: ['폭파단', { fort: 22 }], dance: ['변장단', { eva: 7, mp: 2 }] },
  dance: { dance: ['정예 가무단', { mp: 3, eva: 6 }], foot: ['호위진', { def: 14 }], spear: ['의장대', { mdef: 18 }], mage: ['군악대', { mp: 3, mag: 5 }], bow: ['꽃과 화살', { atk: 14 }], cav: ['유랑단', { eva: 9, mp: 2 }], thief: ['탈춤패', { eva: 13 }], siege: ['불꽃놀이단', { mag: 10, atk: 10 }] },
  siege: { siege: ['정예 공병대', { atk: 7, fort: 10 }], foot: ['방패차', { def: 10 }], spear: ['거마차진', { mdef: 15 }], bow: ['포격대', { atk: 7, hit: 5 }], cav: ['기동 포대', { eva: 5, atk: 5 }], thief: ['야습 공병대', { crit: 9 }], mage: ['화약 연구대', { atk: 8 }], dance: ['북소리 공병대', { mp: 2, def: 6 }] } };
const SQ_T = { atk: v => `공격 +${v}%`, mag: v => `계략 +${v}%`, def: v => `받는 피해 -${v}%`, rdef: v => `원거리·계략에 받는 피해 -${v}%`, mdef: v => `근접에 받는 피해 -${v}%`, run: v => `3칸 이상 달려가 치면 +${v}%`, fort: v => `시설 안의 적에게 +${v}%`, hit: v => `명중 +${v}%`, eva: v => `회피 +${v}%`, crit: v => `필살 +${v}%`, cnt: v => `반격 +${v}%`, mp: v => `매턴 책략 +${v}` };
const squad = (g, t) => { const q = SQ_[g][t]; return { n: q[0], e: q[1], d: Object.entries(q[1]).map(([k, v]) => SQ_T[k](v)).join(' · ') }; }, NOSQ = {}, sqE = u => u.n > 0 && !u.mon ? SQ_[u.k][TR[u.tr].k][1] : NOSQ;

const Path = {
  k: u => PATH_OF[u.cl], pw: u => pathPw(CL[u.cl].t), is: (u, k) => PATH_OF[u.cl] === k,
  still: u => !u.p0 || u.p0[0] === u.x && u.p0[1] === u.y,
  /* 상대 방어를 뚫는 몫 */ pen: (a, d) => PATH_OF[a.cl] === 'bolt' ? d.st.def * .16 * Path.pw(a) : 0, tpen: a => PATH_OF[a.cl] === 'bolt' ? 1 - Math.min(.7, .35 * Path.pw(a)) : 1,
  eva: d => (PATH_OF[d.cl] === 'afterimg' ? (d.img || 0) * 8 * Path.pw(d) : 0) + (sqE(d).eva || 0), hit: (a, o) => (sqE(a).hit || 0), crit: a => sqE(a).crit || 0,
  mul(a, d, sk, o, mag) {
    let m = 1; const w = Path.pw, far = dist(a, d) > 1, ran = o.ran || 0;
    switch (PATH_OF[a.cl]) {
      case 'blade': m *= 1 + .05 * w(a) * (a.mo || 0); break; case 'rage': m *= 1 + .45 * w(a) * (1 - a.hp / a.mhp); break; case 'wall': if (o.counter && Path.still(a)) m *= 1 + .2 * w(a); break;
      case 'aim': if (!ran && !o.counter && !o.assist) m *= 1 + .2 * w(a); break; case 'plot': m *= 1 + .1 * w(a) * Math.min(3, BAD.reduce((n, b) => n + (d.buffs[b] ? 1 : 0), 0)); break;
      case 'elem': if (Path.react(d, sk)) m *= 1 + .26 * w(a); break; case 'exec': if (d.hp < d.mhp * .4) m *= 1 + .28 * w(a); break; case 'wild': if (ter(a.x, a.y).d >= 10) m *= 1 + .16 * w(a);
    }
    if (PATH_OF[d.cl] === 'wall' && Path.still(d)) m *= 1 - Math.min(.34, .2 * w(d));
    const A = sqE(a), D = sqE(d); m *= 1 + ((mag ? A.mag || 0 : A.atk || 0) + (ran >= 3 && !mag ? A.run || 0 : 0) + (ter(d.x, d.y).d >= 15 ? A.fort || 0 : 0) + (o.counter ? A.cnt || 0 : 0)) / 100; m *= 1 - ((D.def || 0) + (mag || far ? D.rdef || 0 : D.mdef || 0)) / 100; return m;
  },
  react: (d, sk) => sk.el && d.el && d.el !== sk.el && B.turn - d.elT <= 1,
  /* 옆으로 번지는 피해를 입을 적 */
  spill(a, d, ran) { const k = PATH_OF[a.cl], near = v => dist(v, d) === 1; if (k === 'sweep') return foes(a).filter(v => v !== d && near(v)).slice(0, 2); if (k === 'shell') return foes(a).filter(v => v !== d && near(v)).slice(0, 3); if (k === 'drive' && ran >= 2) { const X = d.x - a.x, Y = d.y - a.y, h = Math.abs(X) >= Math.abs(Y), v = unitAt(d.x + (h ? Math.sign(X) : 0), d.y + (h ? 0 : Math.sign(Y))); return v && v.side !== a.side && v !== d ? [v] : []; } return []; },
  SP: { sweep: .34, shell: .28, drive: .45 },
  /* 공격이 끝난 뒤 */
  async after(a, d, landed, ran, dealt) {
    const k = PATH_OF[a.cl], p = Path.pw(a); a.did = 1; if (landed && d.img) d.img = 0; if (a.hp <= 0 || !k) return;
    if (k === 'blade') { a.mo = Math.min(5, (a.mo || 0) + 1); text(a, `기세 ${a.mo}`, '#ffd06a'); } if (k === 'afterimg') { a.img = Math.min(3, (a.img || 0) + 1); text(a, `잔상 ${a.img}`, '#ffa8dc'); } if (!landed) return;
    const L = Path.spill(a, d, ran); if (L.length) { text(a, PATH[k].n + '!', '#ffb45a', 1); Snd.sfx(k === 'shell' ? 'rock' : 'cut1', .5); for (const v of L) { fx(k === 'shell' ? 'boom' : 'light1', v.x, v.y, .8); fieldFx.hit(v.x, v.y); const q = hurt(v, dmg(a, v, {}, { ran }) * Path.SP[k] * p); a.dmg += Math.round(q.g + q.k * v.th); await afterKill(a, v); } }
    if (k === 'drive' && ran >= 2 && d.hp > 0) addSt(d, 'defDn', 2);
    if (k === 'rage' && d.hp <= 0) healU(a, a.mhp * .12 * p); if (k === 'exec' && d.hp <= 0) { a.buffs.stealth = 2; text(a, '은신', '#9fe0a0'); } if (k === 'wild' && d.hp > 0 && chance(35 * p)) addSt(d, 'poison', 2);
    if (k === 'share') for (const m of mates(a)) if (m === a || dist(m, a) === 1) healU(m, dealt * .22 * p * (m === a ? .6 : 1));
    if (k === 'break') { if (d.hp > 0 && chance(16 * p)) addSt(d, 'stun', 1); const t = tch(d.x, d.y); if ('FWKG'.includes(t)) Path.ruin(d.x, d.y); }
  },
  /* 시설이 무너져 돌무더기가 된다 */
  ruin(x, y) { let c = '.'; for (const [a, b] of D4) { const t = tch(x + a, y + b); if (t && '.-pcs'.includes(t)) { c = t === '-' ? '.' : t; break; } } B.map[y] = B.map[y].slice(0, x) + c + B.map[y].slice(x + 1); repaint(); fieldFx.boom(x, y); Snd.sfx('rock', .7); UI.toast('방어 시설이 무너졌다!'); },
  /* 계략·지원 스킬이 끝난 뒤 */
  skill(a, sk, L) { const k = PATH_OF[a.cl], p = Path.pw(a); a.did = 1; if (sk.el) for (const d of L) { if (d.hp > 0 && d.side !== a.side) { d.el = sk.el; d.elT = B.turn; } } if (k === 'song' && friendly(sk)) for (const m of L) { for (const q of [sk.st, sk.st2, sk.up]) if (q && m.buffs[q[0]]) m.buffs[q[0]]++; if (m !== a) { m.mp = Math.min(m.mmp, m.mp + Math.round(2 * p)); text(m, '여운', '#ffb0e0'); } } if (k === 'blade' && !friendly(sk)) a.mo = Math.min(5, (a.mo || 0) + 1); if (k === 'afterimg' && !friendly(sk)) a.img = Math.min(3, (a.img || 0) + 1); },
  shield(a, d, heal) { if (PATH_OF[a.cl] !== 'grace') return; const v = Math.round(heal * .35 * Path.pw(a)), m = Math.round(d.mhp * .3); d.sh = Math.min(m, (d.sh || 0) + v); if (v) text(d, `보호막 ${d.sh}`, '#a8e8ff'); },
  absorb(u, v) { if (!(u.sh > 0)) return v; const s = Math.min(u.sh, v * .9); u.sh = Math.round(u.sh - s); return v - s; },
  /* 한 칸 움직일 때마다: 장창의 간격. 1 멈춤, 2 쓰러짐 */
  async step(u, x0, y0) {
    if (u.shove || u.buffs.stealth || u.hp <= 0) return 0; for (const d of foes(u)) { if (PATH_OF[d.cl] !== 'halt' || d.buffs.stun || d.buffs.conf || d.buffs.stealth || (d.ic || 0) >= (CL[d.cl].t >= 4 ? 2 : 1)) continue; const r = Math.min(2, d.st.rng[1]); if (dist(d, u) > r || Math.abs(d.x - x0) + Math.abs(d.y - y0) <= r) continue;
      d.ic = (d.ic || 0) + 1; d.flip = u.x < d.x; text(d, '요격!', '#ffe08a', 1); fx('light1', u.x, u.y, .9); fieldFx.hit(u.x, u.y); Snd.sfx('cut2', .6); const o0 = { hp: u.hp, n: u.n }, q = hurt(u, dmg(d, u) * .42 * Path.pw(d)); d.dmg += Math.round(q.g + q.k * u.th); u.moved = 1; await sleep(220 / G.opt.spd); /* 요격의 경험치: 반격처럼 입힌 피해의 6할, 쓰러뜨렸으면 격파 경험치를 더한다 */ if (d.hero && G.chars[d.id]) { const l = lossOf(u, o0), k = u.hp <= 0; addExp(d, dmgExp(d, u, l) * .6 + (k ? killExp(d, u) : 0), dmgExp(d, u, l, 1) * .6 + (k ? killExp(d, u, 1) : 0)); if (k) G.chars[d.id].kills = (G.chars[d.id].kills || 0) + 1; } if (u.hp <= 0) { await afterKill(d, u); if (u.hp <= 0) { u.trapped = 1; return 2; } } if (u.k === 'cav') { text(u, '멈춤', '#ffb0a0'); u.halted = 1; return 1; } }
    return 0;
  },
  phase(side) { for (const u of B.units) { if (u.side !== side) continue; const s = Path.still(u); u.p0 = [u.x, u.y]; u.ic = 0; if (!u.did && u.mo) u.mo = Math.max(0, u.mo - 2); u.did = 0; if (u.sh) u.sh = Math.round(u.sh * .6); if (u.hp > 0 && sqE(u).mp) u.mp = Math.min(u.mmp, u.mp + sqE(u).mp); } },
  revive(d) { /* 구사일생: 주인공은 한 전투에 한 번, 치명상을 견디고 일어선다 (지옥 제외) */ if (d.id === G.me && !d.side && !d.last1 && G.diff < 3) { d.last1 = 1; d.hp = Math.round(d.mhp * .3); d.dying = 0; for (const b of BAD) delete d.buffs[b]; d.buffs.defUp = Math.max(d.buffs.defUp || 0, 2); text(d, '구사일생!', '#ffe08a', 1); fieldFx.revive(d.x, d.y); Snd.sfx('gem'); UI.toast(`${d.name} — 구사일생! 한 번은 버텼다. 다음은 없다`); return 1; } if (PATH_OF[d.cl] !== 'time' || d.rew) return 0; d.rew = 1; d.hp = Math.round(d.mhp * .3 * Path.pw(d) * (d.boss ? .7 : 1)); d.dying = 0; d.buffs = {}; text(d, '되감기!', '#b8a0ff', 1); fieldFx.revive(d.x, d.y); Snd.sfx('gem'); UI.toast(`${d.name} — 시간을 되감아 다시 일어섰다`); return 1; },
  canSlip: u => PATH_OF[u.cl] === 'slip' && u.hp > 0 && !u.buffs.root && !u.buffs.stun, slipR: u => reach(u, slipN(CL[u.cl].t)),
  /* 인공지능: 번지는 피해와 자리의 값어치 */
  worth(u, e, n, IQ) { const k = PATH_OF[u.cl]; if (!k) return 0; const mv = n.x !== u.x || n.y !== u.y; if (k === 'aim') return mv ? -9 : 0; if (k === 'sweep' || k === 'shell') { let c = 0; for (const v of B.units) if (v !== e && v.hp > 0 && v.side !== u.side && dist(v, e) === 1) c++; return Math.min(k === 'shell' ? 3 : 2, c) * 8 * Math.min(1.4, IQ); } if (k === 'break') return 'FWKG'.includes(tch(e.x, e.y)) ? 9 : 0; if (k === 'wall') return mv ? 0 : 5; if (k === 'wild') return ter(n.x, n.y).d >= 10 ? 7 : 0; if (k === 'share') return mates(u).filter(m => m !== u && m.hp < m.mhp * .7 && dist(m, n) === 1).length * 6; return 0; },
  async slipAI(u, pos) { if (!Path.canSlip(u) || B.over) return; const R = Path.slipR(u), L = Object.values(R).filter(n => !n.block || n.c === 0).sort((a, b) => pos(b) - pos(a)), n = L[0]; if (n && (n.x !== u.x || n.y !== u.y) && pos(n) > pos(u) + 2) { text(u, '빠지기', '#9ae8ff'); await walk(u, pathTo(R, n.x, n.y)); u.trapped = u.halted = 0; } }
};
