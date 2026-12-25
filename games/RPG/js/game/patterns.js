/* patterns.js — 적장의 큰 기술. 아군 차례가 시작될 때 미리 보여 주고, 적의 차례가 시작될 때 터진다
   막는 법 셋: 모양을 보고 피한다 · 준비하는 적장을 세게 때리거나 기절·혼란·봉책으로 끊는다(파훼) · 방어를 올려 버틴다
   난이도(PLV)마다 주기, 위력, 겹치는 수, 파훼에 필요한 피해가 다르다. 적장 체력이 줄면 새 기술이 섞인다
   새 기술: PT 에 모양을, KIT 에 누가 쓰는지를 더하면 된다 */
'use strict';
const PLV = [
  { ev: 4, from: 3, p: .7, n: 2, br: .06, ph: 2, d: '적장은 네 턴에 한 번, 알아보기 쉬운 큰 기술 하나를 쓴다' },
  { ev: 3, from: 2, p: 1, n: 3, br: .08, ph: 3, d: '적장은 세 턴에 한 번 큰 기술을 쓰고, 체력이 절반이 되면 새 기술이 더해진다' },
  { ev: 3, from: 2, p: 1.15, n: 4, br: .1, ph: 3, fast: 1, focus: 3, d: '체력이 절반이 된 적장은 두 턴마다 큰 기술을 쓴다. 적군은 세 턴마다 한 부대를 집중해서 노린다' },
  { ev: 2, from: 2, p: 1.3, n: 5, br: .12, ph: 3, fast: 1, focus: 2, twin: 1, d: '두 턴마다 큰 기술. 체력이 절반이 되면 두 기술을 겹쳐 쓴다. 집중 공격도 더 잦다' }
];
/* 모양: tiles 붉은 칸 · marks 표적 부대 · 그 밖은 서 있는 모습으로 판정. tip 은 화면 위에 뜨는 대처법, dm 은 최대 체력 대비 피해 */
const PT = {
  line: { n: '직선 돌파', dm: .26, tip: '붉은 줄에서 비켜서세요' }, cross: { n: '십자 가르기', dm: .24, tip: '적장과 같은 줄, 같은 칸을 피하세요' },
  burst: { n: '대지 울림', dm: .26, st: ['slow', 1], tip: '적장에게서 세 칸 넘게 떨어지세요' }, ring: { n: '휘몰아치기', dm: .25, tip: '적장 바로 옆이 안전합니다' },
  blobs: { n: '낙하 폭격', dm: .24, tip: '붉은 칸에서 벗어나세요' }, marks: { n: '집중 저격', dm: .34, tip: '표적이 된 부대는 아군과 떨어지고, 방어를 올리세요' },
  spread: { n: '연쇄 벼락', dm: .22, tip: '아군끼리 옆에 붙지 마세요' }, stack: { n: '얼어붙는 숨결', dm: .22, tip: '아군 옆에 붙어 서로를 지키세요' },
  safe: { n: '균열 심판', dm: .3, tip: '빛나는 칸으로 들어가세요' }, call: { n: '부름', dm: 0, tip: '소환 자리에 서서 막으세요' }
};
/* 병종마다 처음부터 쓰는 둘 + 체력 절반부터 섞이는 하나 */
const KIT = { foot: ['line', 'burst', 'ring'], spear: ['cross', 'line', 'ring'], cav: ['line', 'marks', 'cross'], bow: ['marks', 'blobs', 'spread'], mage: ['blobs', 'spread', 'stack'], thief: ['marks', 'blobs', 'call'], dance: ['ring', 'stack', 'blobs'], siege: ['burst', 'blobs', 'cross'] };
/* 이름난 적장의 고유 기술 [모양, 이름, 색, 효과] */
const OWNKIT = {
  igna: [['blobs', '유성 화염', '#ff7a2a', 'fire'], ['cross', '십자 염주', '#ff7a2a', 'fire'], ['ring', '불의 투기장', '#ff5a2a']], selia: [['stack', '절대 영도', '#9ae0ff', 'root'], ['blobs', '고드름 비', '#9ae0ff', 'slow'], ['ring', '눈보라의 눈', '#cfeaff', 'slow']], toruk: [['spread', '연쇄 천둥', '#ffe04a'], ['cross', '벼락 기둥', '#ffe04a'], ['burst', '뇌신의 발걸음', '#ffe04a', 'stun']], nox: [['marks', '등 뒤의 목소리', '#b06aff', 'conf'], ['call', '그림자 분신', '#b06aff'], ['stack', '외로움의 속삭임', '#b06aff', 'atkDn']],
  mawang: [['safe', '균열 심판', '#c86aff'], ['cross', '왕의 단죄', '#ff4a6a'], ['call', '삼킨 별의 병사들', '#c86aff'], ['spread', '무너지는 하늘', '#ff4a6a']], mawang2: [['safe', '하늘의 끝', '#ff5aa0'], ['blobs', '별의 파편', '#ff5aa0'], ['stack', '가장 깊은 외로움', '#c86aff', 'defDn'], ['cross', '균열 그 자체', '#ff5aa0']],
  ragnas: [['burst', '분노 폭발', '#ff5a3a'], ['line', '광기의 돌진', '#ff5a3a'], ['ring', '피의 원무', '#ff5a3a']], grido: [['blobs', '금화 폭격', '#ffcf4a'], ['marks', '차압 딱지', '#ffcf4a', 'defDn'], ['cross', '전 재산 포격', '#ffcf4a']], velga: [['spread', '시기의 실타래', '#6ae07a', 'slow'], ['marks', '독니 표식', '#6ae07a', 'poison'], ['blobs', '거미 덫', '#6ae07a', 'root']], gurak: [['burst', '한입에 꿀꺽', '#c87ab0'], ['line', '굶주린 돌진', '#c87ab0'], ['ring', '폭식의 소용돌이', '#c87ab0']],
  dorma: [['stack', '깊은 졸음', '#a8b8e0', 'stun'], ['ring', '포근한 눈안개', '#a8b8e0', 'slow'], ['blobs', '꿈의 조각', '#a8b8e0']], lilien: [['ring', '세이렌의 후렴', '#ff8ac0', 'conf'], ['marks', '유혹의 시선', '#ff8ac0', 'atkDn'], ['spread', '불협화음', '#ff8ac0']], lucian: [['cross', '내려다보는 검', '#ffe9a0'], ['safe', '오만의 심판', '#ffe9a0'], ['line', '빛의 일섬', '#ffe9a0']],
  yubi: [['stack', '도원의 맹세', '#5ae08a', 'atkDn'], ['cross', '쌍고검 가르기', '#5ae08a'], ['call', '백성의 부름', '#5ae08a']], sonchaek: [['line', '소패왕 돌격', '#ff6a4a'], ['ring', '강동의 회오리', '#ff6a4a'], ['burst', '호랑이 울음', '#ff6a4a']], wonso: [['call', '사세삼공의 호령', '#ffcf5a'], ['blobs', '만 대의 쇠뇌', '#ffcf5a'], ['cross', '기주 대군', '#ffcf5a']],
  yeopo: [['line', '적토 질주', '#ff5a4a'], ['ring', '방천화극 난무', '#ff5a4a'], ['burst', '비장의 포효', '#ff5a4a', 'atkDn']], janggak: [['blobs', '누런 하늘의 벼락', '#ffd84a'], ['call', '황건역사 소환', '#ffd84a'], ['spread', '태평요술', '#ffd84a']], dongtak: [['burst', '폭군의 발구르기', '#c86a4a'], ['blobs', '불타는 술독', '#ff8a3a', 'fire'], ['call', '서량 철기 호출', '#c86a4a']],
  gwanu: [['line', '청룡 언월참', '#5ae08a'], ['cross', '온주참화웅', '#5ae08a'], ['ring', '춘추의 일격', '#5ae08a']], jangbi: [['burst', '장판교의 고함', '#8a8aff', 'atkDn'], ['line', '사모 돌진', '#8a8aff'], ['ring', '취권 난무', '#8a8aff']], jojo: [['marks', '의심의 칼끝', '#8a7aff', 'defDn'], ['blobs', '허도의 화살비', '#8a7aff'], ['cross', '패도', '#8a7aff']], gongmyeong: [['safe', '팔진도', '#8affd0', 'conf'], ['blobs', '동남풍 화공', '#ff8a4a', 'fire'], ['stack', '칠성단의 바람', '#8affd0']], samaui: [['spread', '이간계', '#a88ad0', 'conf'], ['marks', '고평릉의 밤', '#a88ad0'], ['safe', '때를 기다린 자', '#a88ad0']], juyu: [['blobs', '적벽의 불길', '#ff7a4a', 'fire'], ['spread', '연환 화계', '#ff7a4a'], ['ring', '거문고 소리', '#ffb07a']]
};
const Pat = (() => {
  const P = {}, at = v => PLV[G.diff] || PLV[1], own = () => B.units.filter(u => !u.side && u.hp > 0), life = u => u.hp + u.n * u.th * .5, solid = (x, y) => walkable(x, y);
  const nameOf = (u, i) => { const O = OWNKIT[u.form2 || u.id]; if (O) { const [k, n, col, st] = O[i % O.length]; return { k, n, col, st }; } const k = KIT[u.k][i % 3]; return { k, n: PT[k].n, col: { mage: '#b08aff', bow: '#ffb45a', dance: '#ff8ac0', thief: '#9a8ad0' }[u.k] || '#ff6a4a' }; };
  /* 큰 기술을 쓰는 적장: 이름난 적장 가운데 깨어 있고 아군이 가까운 하나 */
  const leader = () => B.units.filter(u => u.side && u.hp > 0 && u.boss && !u.mon && !u.buffs.stun && !u.buffs.conf && !u.buffs.seal && (CH[u.id] || 0).n && (u.ai !== 'h' || u.hp < u.mhp) && own().some(m => dist(m, u) <= 7)).sort((a, b) => ((CH[b.id].boss || 0) - (CH[a.id].boss || 0)) || (b.id === B.S.win.id) - (a.id === B.S.win.id) || b.lv - a.lv)[0];
  const disc = (x, y, r) => { const o = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r && solid(x + i, y + j)) o.push([x + i, y + j]); return o; };
  function shape(u, q, L) {
    const M = own().sort((a, b) => dist(a, u) - dist(b, u)), near = M.filter(m => dist(m, u) <= 8), T_ = []; q.t = []; if (!near.length) return 0;
    if (q.k === 'line') { let best = null, bn = -1; for (const [a, b] of D4) { const R = []; for (let i = 1; i <= 7; i++) for (let w = -1; w <= 1; w++) { const x = u.x + a * i + (a ? 0 : w), y = u.y + b * i + (b ? 0 : w); if (solid(x, y)) R.push([x, y]); } const n = near.filter(m => R.some(([x, y]) => x === m.x && y === m.y)).length + near.filter(m => (m.x - u.x) * a + (m.y - u.y) * b > 0).length * .1; if (n > bn) { bn = n; best = R; } } T_.push(...best); }
    if (q.k === 'cross') { for (const [a, b] of D4) for (let i = 1; i <= 6; i++) if (solid(u.x + a * i, u.y + b * i)) T_.push([u.x + a * i, u.y + b * i]); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (solid(u.x + a, u.y + b)) T_.push([u.x + a, u.y + b]); }
    if (q.k === 'burst') T_.push(...disc(u.x, u.y, 3)); if (q.k === 'ring') T_.push(...disc(u.x, u.y, 4).filter(([x, y]) => dist({ x, y }, u) >= 2));
    if (q.k === 'blobs') { for (const m of [...near].sort(() => Math.random() - .5).slice(0, L.n)) T_.push(...disc(m.x, m.y, 1)); }
    if (q.k === 'marks') q.m = near.sort((a, b) => a.hp / a.mhp - b.hp / b.mhp).slice(0, Math.max(1, L.n - 2)).map(m => m.uid);
    if (q.k === 'safe') { const c = near[near.length >> 1], C = disc(c.x, c.y, 4).filter(([x, y]) => disc(x, y, 1).length >= 4).sort(() => Math.random() - .5), S = []; for (const p of C) { if (S.every(s => Math.abs(s[0] - p[0]) + Math.abs(s[1] - p[1]) > 3)) S.push(p); if (S.length >= (G.diff > 1 ? 2 : 3)) break; } if (!S.length) return 0; q.s = S.flatMap(p => disc(p[0], p[1], 1)); T_.push(...disc(u.x, u.y, 9).filter(([x, y]) => !q.s.some(s => s[0] === x && s[1] === y))); }
    if (q.k === 'call') { const c = near[0], C = disc(u.x, u.y, 5).filter(([x, y]) => !unitAt(x, y) && dist({ x, y }, c) <= 6 && dist({ x, y }, c) > 1).sort(() => Math.random() - .5).slice(0, Math.min(3, L.n - 1)); if (!C.length || B.units.filter(v => v.side && v.hp > 0).length > 26) return 0; q.c = C; }
    if ((q.k === 'spread' || q.k === 'stack') && near.length < 3) return 0; q.t = [...new Map(T_.map(t => [t + '', t])).values()]; if (['line', 'cross', 'ring'].includes(q.k) && !near.some(m => q.t.some(([x, y]) => Math.abs(x - m.x) + Math.abs(y - m.y) <= 1))) return 0; return 1;
  }
  /* 아군 차례의 시작: 다음 기술을 준비한다 */
  P.ready = () => {
    B.pat = null; const L = at(), S = B.S; if (S.lv < 2 || S.noPat) return; focusFire(L);
    const u = leader(); if (!u) return; const low = u.hp < u.mhp * .5, ev = u.form2 ? Math.max(2, L.ev - 1) : low && L.fast ? 2 : L.ev; u.pc = u.pc === undefined ? Math.max(0, L.from - 2) : u.pc - 1; if (u.pc > 0) return;
    const kit = OWNKIT[u.form2 || u.id], pool = u.form2 ? kit.length : low ? (kit ? kit.length : 3) : 2; let made = []; for (let i = 0; i < 4 && made.length < (low && L.twin ? 2 : 1); i++) { u.pi = (u.pi || 0) + 1; const q = nameOf(u, (u.pi - 1) % (G.diff ? pool : 2)); if (made.some(m => m.k === q.k || m.k === 'safe' || q.k === 'safe' || ['spread', 'stack'].includes(m.k) && ['spread', 'stack'].includes(q.k))) continue; if (shape(u, q, L)) made.push(q); }
    if (!made.length) return; u.pc = ev; B.pat = { u: u.uid, q: made, h0: life(u), need: Math.round(u.mhp * L.br) }; text(u, made.map(q => q.n).join(' + '), made[0].col, 1); fieldFx.cast(u, { el: '' }); Snd.sfx('roar', .45);
  };
  /* 집중 공격: 어려움부터 적군이 한 부대를 함께 노린다 */
  function focusFire(L) { B.aim = 0; if (!L.focus || B.turn < 3 || B.turn % L.focus || B.units.filter(u => u.side && u.hp > 0).length < 4) return; const E = B.units.filter(u => u.side && u.hp > 0), t = own().filter(m => m.id !== G.me && E.filter(e => dist(e, m) <= mvOf(e) + e.st.rng[1]).length >= 2).sort((a, b) => a.hp / a.mhp + (SOFT[a.k] ? -.3 : 0) - b.hp / b.mhp - (SOFT[b.k] ? -.3 : 0))[0]; if (t) { B.aim = t.uid; text(t, '적의 표적', '#ff8a7a', 1); UI.toast(`적군이 ${josa(t.name, '을', '를')} 함께 노린다. 뒤로 물리거나 방어를 올리세요`); } }
  P.caster = () => B.pat && B.units.find(u => u.uid === B.pat.u); P.prog = () => { const u = P.caster(); return u ? clamp((B.pat.h0 - life(u)) / B.pat.need, 0, 1) : 0; };
  /* 끊겼나 */
  P.check = () => { const u = P.caster(); if (!u) return; const cut = u.hp <= 0 || u.buffs.stun || u.buffs.conf || u.buffs.seal; if (!cut && P.prog() < 1) return; const n = B.pat.q.map(q => q.n).join(' · '); B.pat = null; if (u.hp > 0) { u.buffs.defDn = Math.max(u.buffs.defDn || 0, 2); text(u, '파훼!', '#8af0ff', 1); fieldFx.buff(u.x, u.y, '#8af0ff'); Snd.sfx('break1', .8); UI.toast(`「${n}」 파훼! ${u.name}의 방어가 무너졌다`); B.broke = (B.broke || 0) + 1; B.loot.gold += Math.round((40 + B.S.lv * 12) * (1 + G.diff * .25)); } };
  const far = (u, m) => dist(u, m) > 8; // 붙기·떨어지기 판정은 적장의 여덟 칸 안에서만
  const inT = (q, n) => q.t.some(([x, y]) => x === n.x && y === n.y), side = (u, n = u) => own().filter(m => m !== u && Math.abs(m.x - n.x) + Math.abs(m.y - n.y) === 1);
  /* 이 자리에 서 있으면 맞는가: 0 안전 ~ 1 */
  P.risk = (u, n) => { if (!B.pat || u.side) return 0; let r = 0; const C = P.caster(), away = !C || far(C, n); for (const q of B.pat.q) { if (q.t.length && inT(q, n)) r++; if (q.k === 'marks') { if (q.m.includes(u.uid)) r += side(u, n).length * .5; else if (side(u, n).some(m => q.m.includes(m.uid))) r += .6; } if (q.k === 'spread' && !away) r += Math.min(1.2, side(u, n).length * .6); if (q.k === 'stack' && !away && !side(u, n).length) r += .8; if (q.k === 'call' && q.c.some(([x, y]) => x === n.x && y === n.y)) r -= .5; } return r; };
  /* 적의 차례가 시작될 때 터진다 */
  P.fire = async () => {
    P.check(); if (!B.pat) return; const u = P.caster(), L = at(), sp = G.opt.spd, Q = B.pat.q; B.pat = null; focus(u); UI.cut(u, Q.map(q => q.n).join(' · ')); u.act = 'cast'; u.actT = performance.now(); Snd.sfx('magic'); await sleep(620 / sp);
    for (const q of Q) {
      const H = []; if (q.k === 'call') { for (const [x, y] of q.c) { if (unitAt(x, y)) { text(unitAt(x, y), '막아 냈다!', '#8af0ff', 1); continue; } const m = npcUnit([pick(['F', 'P', 'T', 'M']), -2, x, y, 'a'], 1, B.S); m.hp = m.mhp = Math.round(m.mhp * .55); m.call = 1; B.units.push(m); fx('smoke', x, y, 1.4); fieldFx.revive(x, y); } Snd.sfx('roar', .6); await sleep(420 / sp); continue; }
      for (const m of own()) { if (q.t.length && inT(q, m)) H.push([m, 1]); if (q.k === 'marks') { if (q.m.includes(m.uid)) H.push([m, 1]); else if (side(m).some(v => q.m.includes(v.uid))) H.push([m, .6]); } if (q.k === 'spread' && !far(u, m) && side(m).length) H.push([m, Math.min(1.5, .8 + side(m).length * .25)]); if (q.k === 'stack' && !far(u, m) && !side(m).length) H.push([m, 1.2]); }
      if (q.t.length) { let i = 0; for (const [x, y] of q.t) { if (q.k === 'safe' && (x + y) % 2) continue; if (i++ > 34) break; FV.spr('light_03', (x + .5) * T, (y + .5) * T, { s: 40, s1: 130, col: q.col, d: .5, delay: dist({ x, y }, u) * .045 }).ring((x + .5) * T, (y + .6) * T, 60, q.col, { delay: dist({ x, y }, u) * .045 }); } }
      for (const [m] of H) if (q.k === 'spread' || q.k === 'marks') FV.bolt((u.x + .5) * T, (u.y) * T, (m.x + .5) * T, (m.y + .5) * T, q.col, { w: 1.6 }); B.quake = 1.1; B.flash = .25; Snd.sfx(q.st === 'fire' ? 'fire' : q.k === 'spread' ? 'thunder' : 'boom', .8); await sleep(420 / sp);
      for (const [m, w] of H) { const v = PT[q.k].dm * w * L.p * (Q.length > 1 ? .75 : 1) * (m.buffs.defUp ? .6 : 1) * (m.buffs.ward ? .7 : 1) * (Path.is(m, 'wall') && Path.still(m) ? .7 : 1), k = Math.min(m.n, Math.round(m.nm * v * .8)); m.n -= k; if (k) text(m, `병사 -${k}`, '#ffb0a0'); fieldFx.hit(m.x, m.y, 1); let d = Path.absorb(m, m.mhp * v); hurtHp(m, m.id === G.me || m.guest && !m.ally ? Math.min(d, m.hp - 1) : d); const st = q.st && q.st !== 'fire' ? [q.st, 1] : PT[q.k].st; if (st && m.hp > 0 && chance(st[0] === 'stun' || st[0] === 'conf' ? 35 + G.diff * 10 : 70)) addSt(m, st[0], st[1] + 1); if (m.hp <= 0) await afterKill(u, m); }
      if (q.st === 'fire' && B.wx !== 'rain') for (const [x, y] of q.t) if (Math.random() < .35 && !'rcghFA'.includes(tch(x, y))) B.fires[x + ',' + y] = 2; if (!H.length) { UI.toast(`「${q.n}」을(를) 모두 피했다!`); if (!B.dodge) B.dodge = 0; B.dodge++; } await sleep(300 / sp);
    } u.act = 'idle';
  };
  /* ---------- 화면 ---------- */
  P.draw = (c, t) => {
    if (B.aim) { const m = B.units.find(v => v.uid === B.aim && v.hp > 0); if (m) reticle(c, m, '#ff8a7a', t); } if (!B.pat) return; const u = P.caster(); if (!u) return; const p = .5 + Math.sin(t * 5) * .5;
    for (const q of B.pat.q) { c.save(); for (const [x, y] of q.t) { c.globalAlpha = .3 + p * .2; c.fillStyle = q.col; c.fillRect(x * T + 1, y * T + 1, T - 2, T - 2); } c.globalAlpha = .55 + p * .4; c.strokeStyle = q.col; c.lineWidth = 3; c.beginPath(); const S = new Set(q.t.map(String)); for (const [x, y] of q.t) { if (!S.has(x + ',' + (y - 1))) { c.moveTo(x * T, y * T); c.lineTo(x * T + T, y * T); } if (!S.has(x + ',' + (y + 1))) { c.moveTo(x * T, y * T + T); c.lineTo(x * T + T, y * T + T); } if (!S.has(x - 1 + ',' + y)) { c.moveTo(x * T, y * T); c.lineTo(x * T, y * T + T); } if (!S.has(x + 1 + ',' + y)) { c.moveTo(x * T + T, y * T); c.lineTo(x * T + T, y * T + T); } } c.stroke();
      for (const [x, y] of q.s || []) { c.globalAlpha = .4 + p * .3; c.fillStyle = '#8affc8'; c.fillRect(x * T + 2, y * T + 2, T - 4, T - 4); } for (const [x, y] of q.c || []) { c.globalAlpha = .8; c.strokeStyle = q.col; c.lineWidth = 3; for (const r of [26, 17]) { c.beginPath(); c.ellipse((x + .5) * T, (y + .6) * T, r + p * 3, (r + p * 3) * .55, 0, 0, TAU); c.stroke(); } } c.restore();
      if (q.m) for (const id of q.m) { const m = B.units.find(v => v.uid === id && v.hp > 0); if (m) reticle(c, m, q.col, t); }
      if (q.k === 'spread' || q.k === 'stack') for (const m of own()) { if (far(u, m)) continue; const bad = q.k === 'spread' ? side(m).length : !side(m).length, X = (m.px + .5) * T, Y = (m.py + .72) * T; c.save(); c.globalAlpha = .9; c.strokeStyle = bad ? q.col : '#8affa8'; c.lineWidth = bad ? 3.4 : 2; c.setLineDash(bad ? [] : [6, 5]); c.beginPath(); c.ellipse(X, Y, 37 + (bad ? p * 5 : 0), 18 + (bad ? p * 3 : 0), 0, 0, TAU); c.stroke(); c.restore(); } }
    { const X = (u.px + .5) * T, Y = (u.py + .7) * T; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = B.pat.q[0].col; c.globalAlpha = .5 + p * .4; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(X, Y, 38 + i * 8, 18 + i * 4, 0, t * (2 + i) + i, t * (2 + i) + i + 4); c.stroke(); } c.restore(); }
  };
  const reticle = (c, m, col, t) => { const X = (m.px + .5) * T, Y = (m.py + .3) * T, r = 30 + Math.sin(t * 6) * 3; c.save(); c.translate(X, Y); c.rotate(t * .8); for (const [w, k] of [[6, '#1a0f1e'], [3, col]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; c.moveTo(Math.cos(a + .3) * r, Math.sin(a + .3) * r); c.arc(0, 0, r, a + .3, a + 1.27); c.moveTo(Math.cos(a) * (r - 7), Math.sin(a) * (r - 7)); c.lineTo(Math.cos(a) * (r + 7), Math.sin(a) * (r + 7)); } c.stroke(); } c.restore(); };
  /* 위쪽 띠: 기술 이름, 대처법, 파훼까지 남은 피해 */
  P.bar = () => { const u = P.caster(); if (!u) return ''; const k = P.prog(); return `<button class="patb" data-h="pat" style="--k:${B.pat.q[0].col}"><b>${u.name} 「${B.pat.q.map(q => q.n).join(' · ')}」</b><small>${B.pat.q.map(q => PT[q.k].tip).join(' / ')}</small><i><u style="width:${k * 100}%"></u></i><em>파훼 ${Math.round(k * 100)}%</em></button>`; };
  return P;
})();
