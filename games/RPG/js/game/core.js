/* core.js — 게임 상태(G), 능력치 계산, 저장/불러오기 */
'use strict';
const $ = s => document.querySelector(s), nowB = () => { try { return B; } catch (e) { return null; } }, /* 후퇴하거나 다른 전투를 시작하면, 앞 전투의 남은 차례는 여기서 조용히 멈춘다 */ sleep = ms => new Promise(r => { const b = nowB(); setTimeout(() => { if (!b || nowB() === b) r(); }, ms); }), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], chance = p => Math.random() * 100 < p;
const SAVE = 'semini_hero_v3'; let G = null;
/* 전장의 몸집: 장수 체력과 병사 한 명의 맷집에 함께 곱한다. 아군과 적이 같다. 장비와 수련치의 체력도 이 배율을 따른다 */ const HPX = 1.5;
const isMage = k => k === 'mage' || k === 'dance';
/* 장수 생성: 시작 병과까지의 앞선 병과를 모두 거친 것으로 친다 */
function newChar(id, lv) {
  const C = CH[id], c = { id, lv, exp: 0, cl: C.cl, hist: [], mast: {}, known: [], sk: [], ps: [], alloc: {}, pt: (lv - 1) * 3, eq: { w: 0, a: 0, r: 0 }, reb: 0, kills: 0, heals: 0 }; const q = [HEROES.includes(id) ? 'returnee' : npcClass(id, C.cl, lv)]; while (CL[q[0]].pr.length) q.unshift(CL[q[0]].pr[0]); for (const k of q) enterClass(c, k); if (HEROES.includes(id) && lv > 6) c.tick = 1 + (lv >= 7) + (lv >= 14) + (lv >= 22); newTroop(c, lv); c.wx = Math.round(Math.max(0, lv - 4) * 1.4); learnLine(c); return c;
}
function newTroop(c, lv) { const T_ = C_TROOP[c.id] || TR_BASE[CL[c.cl].k] || 'militia', q = [T_]; while (TR[q[0]].pr.length) q.unshift(TR[q[0]].pr[0]); c.tr = { id: T_, lv, exp: 0, hist: q, mast: {}, kills: 0 }; }
/* 합류할 때 이끌고 오는 병사 */
const C_TROOP = { semini: 'militia', gwanu: 'heavycav', jangbi: 'guandao', jaun: 'whitehorse', yubi: 'archers', gongmyeong: 'repeatbow', jojo: 'xiliang', hahudon: 'heavycav', jangnyo: 'xiliang', sonchaek: 'swordman', juyu: 'firemage', sonsanghyang: 'archers', yeopo: 'bingzhou', hwangchung: 'longbow', macho: 'xiliang', wiyeon: 'guandao', bangtong: 'acolyte', gangyu: 'longspear', samaui: 'thundermage', heojeo: 'heavyfoot', jeonwi: 'axeman', join: 'heavyfoot', seohwang: 'axeman', janghap: 'guandao', gwakga: 'firemage', hahuyeon: 'lightcav', sonyeon: 'heavycav', songwon: 'heavyfoot', taesaja: 'archers', gamnyeong: 'assassins', hwanggae: 'sappers', yeomong: 'scouts', yukson: 'firemage', choseon: 'ribbons', gongson: 'whitehorse', maenghoek: 'ironmen', chukyung: 'hunter', jingung: 'acolyte', gosun: 'trapcamp', hwata: 'medics' };
function enterClass(c, k) { c.cl = k; if (!c.hist.includes(k)) c.hist.push(k); for (const s of CL[k].sk) if (!c.known.includes(s)) { c.known.push(s); if (c.sk.length < 8) c.sk.push(s); else { c.sk.shift(); c.sk.push(s); } } learnLine(c); }
const HEROES = ['semini', 'honggu', 'hadori', 'changgwoni'];
const grOf = id => id === G.me ? Math.max(1.25, CH[id].gr) : CH[id].gr;
/* 다른 주인공 셋 */
const rivals = g => HEROES.filter(h => h !== (g || G).me);
function newGame(diff, me = 'semini') {
  G = { v: 3, me, diff, chars: {}, inv: [], use: { bun: 3, wine: 1 }, gold: START[me].gold, node: START[me].node, route: '', flags: {}, shard: 0, path: [], visited: [], cleared: [], endings: G && G.endings || [], bond: {}, seen: {}, form: 'fish', gv: 10, tower: 0, uid: 1, round: 1, order: [], opt: G && G.opt || { duel: 1, spd: 1, bgm: 1, sfx: 1 }, stat: { kill: 0, battle: 0 } };
  recruit(me, 1);
  for (const k of START[me].with) recruit(k, 1);
}
function addItem(id, lv = 0) { const u = G.uid++; G.inv.push({ u, id, lv }); return u; }
const inv = u => u && G.inv.find(i => i.u === u);
function recruit(id, lv) { if (G.chars[id]) return; if (G.away && G.away[id]) { const c = G.chars[id] = G.away[id]; delete G.away[id]; if (lv > c.lv && !c.reb) { c.pt += (lv - c.lv) * 3; c.lv = lv; c.tr.lv = Math.max(c.tr.lv, lv); } G.order.push(id); autoAlloc(c); return; } const c = G.chars[id] = newChar(id, Math.max(1, lv)); const e = CH[id].eq || {}; for (const s in e) c.eq[s] = addItem(e[s]); fixGear(c); G.order.push(id); autoAlloc(c); }
/* ───── 수련치 ─────
   레벨마다 3, 이야기와 가게의 보상으로도 오른다. 손으로 찍지 않는다: 병과마다 정해 둔 차례(TRAIN)대로 저절로 능력이 되고, 전직하면 새 병과에 맞게 다시 나뉜다
   c.alloc 이 나뉜 수련치, c.gift 는 소문 같은 곳에서 능력을 콕 집어 받은 몫(다시 나누지 않는다). 체력은 1에 6×HPX */
const TRAIN = { foot: ['atk', 'def', 'atk', 'hp', 'atk', 'def'], spear: ['atk', 'def', 'atk', 'hp', 'atk', 'def'], cav: ['atk', 'atk', 'def', 'atk', 'atk', 'agi'], bow: ['atk', 'atk', 'agi', 'atk', 'atk', 'def'], thief: ['atk', 'agi', 'atk', 'atk', 'agi', 'def'], siege: ['atk', 'atk', 'hp', 'atk', 'atk', 'def'], mage: ['int', 'int', 'def', 'int', 'int', 'hp'], dance: ['int', 'int', 'agi', 'int', 'def', 'hp'], heal: ['int', 'def', 'int', 'hp', 'int', 'def'] };
const trainOf = c => TRAIN[SUPPORT.has(c.cl) && isMage(CL[c.cl].k) && CL[c.cl].k !== 'dance' ? 'heal' : CL[c.cl].k] || TRAIN.foot;
function autoAlloc(c) { const P = trainOf(c), k = P.join(); if (!(c.pt > 0) && c.ak === k) return; let n = Math.max(0, c.pt || 0); for (const q in c.alloc) n += c.alloc[q]; c.alloc = {}; P.forEach((q, i) => { const v = Math.floor(n / P.length) + (i < n % P.length ? 1 : 0); if (v) c.alloc[q] = (c.alloc[q] || 0) + v; }); c.pt = 0; c.ak = k; }
/* 기록할 때마다: 이야기에서 받은 수련치(레벨로 오른 것은 그때그때 나눈다)를 두 배로 쳐서 능력으로 바꾸고, 무엇이 올랐는지 알린다 */
const trainT = (a, b = {}) => ['atk', 'int', 'def', 'agi', 'hp', 'luk'].map(q => [q, ((a[q] || 0) - (b[q] || 0)) * (q === 'hp' ? 6 * HPX : 1)]).filter(q => q[1] > 0).map(([q, v]) => `${BN[q]} +${v}`).join(', ');
function settle() { const L = []; for (const id in G.chars) { const c = G.chars[id]; if (c.pt > 0) { const a = { ...c.alloc }; c.pt *= 2; autoAlloc(c); L.push([id, trainT(c.alloc, a)]); } else autoAlloc(c); } if (L.length && !nowB()) setTimeout(() => UI.toast(L.length > 1 ? `수련의 성과: ${L.length}명의 능력이 올랐다 (${CH[L[0][0]].n} ${L[0][1]})` : `수련의 성과: ${CH[L[0][0]].n} ${L[0][1]}`), 1600); }
/* 장비 능력 = 원형 × 등급 × 강화 + 붙은 능력 */
/* 강화 효과: +5까지 7%, +10까지 4%, +15까지 2.5%, 그 뒤 1%씩 */
const upMul = n => .07 * Math.min(5, n) + .04 * clamp(n - 5, 0, 5) + .025 * clamp(n - 10, 0, 5) + .01 * Math.max(0, n - 15);
const itemStat = i => { const o = {}, I = IT[i.id], b = I.b, g = i.q === undefined ? 1 : GRADE[i.q][2]; for (const k in b) o[k] = k === 'mov' ? b[k] : b[k] * g; for (const a of i.af || []) for (const k in AFX[a][1]) o[k] = (o[k] || 0) + AFX[a][1][k] * (1.5 + I.lv * .17) * g; for (const k in o) if (k !== 'mov') o[k] = Math.round(o[k] * (k === 'hp' ? HPX : 1) * (1 + upMul(i.lv)) * legMul(i)); return o; };
/* 기본 능력 = 인물 소질 × 병과 성장 × 난이도 보정 */
function baseStats(s, gr, cl, lv) {
  const K = CL[cl], g = K.g, dm = diffMul(K.diff), m = (b, i, r) => Math.round((b * (.62 + g[i] * .038) + (lv - 1) * r * gr * g[i] / 10) * dm);
  return { hp: Math.round(m(s[0], 0, 9.5) * .68 * HPX), atk: m(s[1], 1, 2.05), def: m(s[2], 2, 1.75), int: m(s[3], 3, 2.05), agi: m(s[4], 4, 1.25), luk: Math.round(s[5] + lv * .35) };
}
/* ───── 소질 등급의 힘 ─────
   등급(js/ui/grade.js)마다 기본 능력(체력·공격·방어·지력·민첩)에 곱한다. 레벨 1에서는 GRADE_AT 만큼만 드러나고, 레벨 GRADE_LV 에서 다 드러난다. 장비와 수련치에는 곱하지 않는다. 적의 이름난 장수도 같다 */
const GRADE_PW = { SS: 1.34, S: 1.2, A: 1.1, B: 1, C: .94, D: .88, '★': 1 }, GRADE_AT = .5, GRADE_LV = 20;
const gradeMul = (id, lv) => { if (Grade.pal(id)) return Grade.palMul(id, lv); const g = Grade.of(id); return g ? 1 + (GRADE_PW[g[0]] - 1) * (GRADE_AT + (1 - GRADE_AT) * clamp((lv - 1) / (GRADE_LV - 1), 0, 1)) : 1; };
/* 화면에 보이는 한 줄: 소질 S 등급 · 기본 능력 +15% (Lv.20에 +20%) */ const gradeT = (id, lv) => { const g = Grade.of(id, lv); if (!g) return ''; if (Grade.pal(id)) return `소질 <b style="color:${g[1]}">${g[0]} 등급</b>: 함께 자라 Lv.28에 SS가 된다`; const f = k => (k >= 1 ? '+' : '') + Math.round((k - 1) * 100) + '%', a = f(gradeMul(id, lv)), z = f(GRADE_PW[g[0]]); if (Grade.lead(id)) return `주인공: 강함 <b style="color:${Grade.col(Grade.lead(id))}">${Grade.lead(id)} 등급</b>`; return `${g[0] === '★' ? '주인공' : `소질 ${g[0]} 등급`}: 타고난 능력 <b class="${GRADE_PW[g[0]] > 1 ? 'up' : GRADE_PW[g[0]] < 1 ? 'dn' : ''}">${a}</b>${a !== z ? ` (Lv.${GRADE_LV}에 ${z})` : ''}`; };
const graded = (s, id, lv, k = gradeMul(id, lv)) => { for (const i of ['hp', 'atk', 'def', 'int', 'agi']) s[i] = Math.round(s[i] * k); return s; };
/* 병사의 활약(아군과 적이 같다): th 맷집, both 장수와 함께 칠 때 병사가 보태는 몫, solo 병사만 닿을 때, sweep 장수에게 휩쓸리는 몫 */
const TRUP = { th: 1.15, both: .64, solo: .72, sweep: .82 };
/* 병사 능력: 1명 = 병력 1. nm 최대 인원, th 한 명의 맷집, ta 공격 배율 */
const troopStats = (id, lv) => { const t = TR[id]; return { nm: t.nm, th: (6.2 + lv * .72) * t.h * HPX * TRUP.th, ta: t.a }; };
/* ───── 장수가 병사를 이끄는 힘 ─────
   같은 병사라도 누가 이끄느냐에 따라 다르다. 장수의 공격(술법 병과는 지력)은 병사의 공격 배율에, 방어는 병사 한 명의 맷집에 실린다
   같은 병과·레벨의 보통 장수를 1로 보고, 앞서는 만큼 더하고 모자란 만큼 뺀다. 폭은 LEAD: [차이의 몇 할을 받나, 최소, 최대]
   그 위에 장수의 레벨마다 LEAD.lv 만큼(1.4%) 더 세진다. 이름 없는 적 부대는 그 절반(LEAD.mob)만 */
const LEAD = { ta: [.7, .8, 1.6], th: [.8, .78, 1.6], lv: .014, mob: .006 }, leadLv = (lv, r = LEAD.lv) => 1 + (lv - 1) * r;
const leadOf = (own, s, cl, lv) => { const mg = isMage(CL[cl].k), r = baseStats(mg ? [128, 24, 34, 56, 30, 8] : [172, 54, 46, 34, 36, 8], 1, cl, lv), f = ([k, a, b], q) => clamp(1 + (q - 1) * k, a, b); const z = leadLv(lv); return [z * f(LEAD.ta, mg ? Math.max(s.int / r.int, s.atk / r.int * .9) : s.atk / r.atk), z * f(LEAD.th, s.def / r.def)]; };
const leadOn = (s, [a, h]) => { s.ta *= a; s.th *= h; s.la = a; s.lh = h; return s; };
/* ───── 마법 방어(마방) ─────
   지력으로 때리는 공격과 계략을 막는 힘. 지력과 방어의 절반씩에서 나오고, 병종마다 배율이 다르다(MDK). 도포와 '항마의' 장비가 더 올려 준다
   책사와 무희는 계략에 강하고, 기병과 공병은 약하다 */
const MDK = { mage: 1.45, dance: 1.3, thief: 1.05, bow: 1, foot: 1, spear: .95, siege: .9, cav: .85 }, mdfOf = (int, def, k) => Math.round((int * .5 + def * .5) * (MDK[k] || 1)), mdfV = u => u.st.mdf ?? mdfOf(u.st.int, u.st.def, u.k);
/* 화면에 보이는 한 줄: 공격 +12% · 맷집 -4% */
const leadT = s => s.la ? [['공격', s.la], ['맷집', s.lh]].map(([n, v]) => { const p = Math.round((v - 1) * 100); return `${n} <b class="${p > 0 ? 'up' : p < 0 ? 'dn' : ''}">${p > 0 ? '+' : ''}${p}%</b>`; }).join(' · ') : '';
function calc(c, over = {}) { // 아군 장수의 최종 능력치
  const C = CH[c.id], id = over.cl || c.cl, cl = CL[id], s = baseStats(C.boss ? [C.s[0] * .5, ...C.s.slice(1)] : C.s, grOf(c.id), id, c.lv), k = (1 + .15 * c.reb) * (1 + .03 * (c.aw || 0)); for (const i in s) s[i] = Math.round(s[i] * k); graded(s, c.id, c.reb && Grade.pal(c.id) ? 40 : c.lv);
  for (const L of [c.alloc, c.gift || {}]) for (const a in L) s[a] += L[a] * (a === 'hp' ? 6 * HPX : 1); const lead = leadOf(C.s, s, id, c.lv); s.mov = cl.mov; s.rng = cl.rng; s.mp = 0;
  for (const [q] of SLOTS) { const i = inv(over.eq && over.eq[q] !== undefined ? over.eq[q] : c.eq[q]); if (i && canWear(c, i, id)) { const b = itemStat(i); for (const n in b) s[n] = (s[n] || 0) + b[n]; } }
  for (const S of gearSet(c, id, over.eq)) for (const n in S.b) s[n] = Math.round((s[n] || 0) * (1 + S.b[n]));
  /* 장비로 늘어나는 이동력은 둘까지 */ s.mov = Math.min(s.mov, cl.mov + 2); s.mp = mpCap(s.mp + 20 + s.int * .45 + c.lv * .8); const ps = passives(c); if (ps.includes('swift')) s.mov++; if (ps.includes('reach') && ['bow', 'siege'].includes(cl.k)) s.rng = [s.rng[0], s.rng[1] + 1]; s.mdf = mdfOf(s.int, s.def, cl.k) + (s.mdf || 0); const t = troopStats(over.tr || c.tr.id, c.tr.lv); return leadOn({ ...s, ...t, th: t.th * k }, lead);
}
const passives = c => { const a = [...c.ps]; if (CH[c.id].ps) a.push(CH[c.id].ps); if (G && c.id === G.me) a.push('drifter'); if (CL[c.cl].t >= 3) a.push(CL[c.cl].ps); /* 3단계부터 병과 특성이 바로 발휘된다 */ if (typeof Mount === 'object' && G && G.chars[c.id] === c) { const p = Mount.ps(c); if (p) a.push(p); } if (c.tr) a.push(...trPs(c.tr.id)); if (c.aw >= 3) a.push(AWPS[CL[c.cl].k]); for (const [q] of SLOTS) { const i = c.eq[q] && inv(c.eq[q]); if (i && canWear(c, i)) a.push(...iPs(i)); } return [...new Set(a)]; };
const power = c => { const s = calc(c); return Math.round(s.hp * .4 / HPX + s.atk * 2 + s.def * 1.6 + s.int * 1.6 + s.mdf * .5 + s.agi + c.sk.length * 8 + s.nm * s.th * .4 / HPX * s.ta); };

/* ---------- 저장 ---------- */
function save() { if (!G) return; settle(); try { localStorage.setItem(SAVE, JSON.stringify(G)); return 1; } catch (e) { return 0; } }
function load() { try { const s = localStorage.getItem(SAVE); return s ? migrate(JSON.parse(s)) : null; } catch (e) { return null; } }
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))), decode = s => migrate(JSON.parse(decodeURIComponent(escape(atob(s.trim())))));
/* 기록 형식이 바뀌면 여기서 옮긴다 (v3: 대한민국 이야기) */
function migrate(g) { if (!g || g.v !== 3) throw Error('다른 판의 기록'); if (!g.gv) { g.gv = 1; const G0 = G; G = g; for (const id in g.chars) fixGear(g.chars[id]); G = G0; if (g.susp) g.susp = null; } if (g.gv < 2) { g.gv = 2; /* 새로 생긴 스킬을 거쳐 온 병과에 맞춰 익힌다 */ for (const id in g.chars) { const c = g.chars[id]; for (const k of c.hist) if (CL[k]) for (const s of CL[k].sk) if (!c.known.includes(s)) { c.known.push(s); if (c.sk.length < 8) c.sk.push(s); } } g.susp = null; }
  /* gv3: 비기·오의 추가, 전장에 방어 시설이 생겨 하던 전투는 처음부터 */ if (g.gv < 3) { g.gv = 3; for (const id in g.chars) { const c = g.chars[id]; for (const k of c.hist) if (CL[k]) for (const s of CL[k].sk) if (!c.known.includes(s)) { c.known.push(s); if (c.sk.length < 8) c.sk.push(s); else if (SK[s].ult && k === c.cl) c.sk[0] = s; } } g.susp = null; }
  /* gv4: 계열 무예. 지금 레벨까지의 것을 한꺼번에 익힌다 */ if (g.gv < 4) { g.gv = 4; for (const id in g.chars) learnLine(g.chars[id]); for (const id in g.away || {}) learnLine(g.away[id]); }
  /* gv5: 스킬 자동 장착. 하던 이야기의 구성은 직접 고른 것으로 보고 건드리지 않는다 */ if (g.gv < 5) { g.gv = 5; for (const L of [g.chars, g.away || {}]) for (const id in L) L[id].sm = 1; }
  /* gv6: 애병의 성장. 지금까지 함께한 만큼 어느 정도 길들어 있다 */ if (g.gv < 6) { g.gv = 6; for (const L of [g.chars, g.away || {}]) for (const id in L) if (L[id].wx === undefined) L[id].wx = Math.round(Math.max(0, L[id].lv - 4) * 1.8); }
  /* gv7: 전장이 크게 넓어지고 체력 단위가 바뀌어, 하던 전투는 처음부터 다시 한다 */ if (g.gv < 7) { g.gv = 7; g.susp = null; }
  /* gv8: 병과와 맞지 않는 무기(창을 든 궁기병)를 맞는 무기로 바꿔 든다 */ if (g.gv < 8) { g.gv = 8; g.susp = null; /* 전장 크기가 바뀌어 하던 전투는 처음부터 */ const G0 = G; G = g; for (const id in g.chars) refit(g.chars[id]); G = G0; }
  /* gv9: 능력 포인트를 손으로 찍지 않는다. 콕 집어 받은 몫(체력·민첩·운)은 따로 두고, 나머지는 병과에 맞게 다시 나눈다 */ if (g.gv < 9) { g.gv = 9; for (const L of [g.chars, g.away || {}]) for (const id in L) { const c = L[id]; c.alloc = c.alloc || {}; c.gift = c.gift || {}; for (const q of ['hp', 'agi', 'luk']) if (c.alloc[q]) { c.gift[q] = (c.gift[q] || 0) + c.alloc[q]; delete c.alloc[q]; } c.ak = ''; autoAlloc(c); } }
  /* gv10: 6장부터 전장이 커졌다. 그 뒤의 전장에서 하던 전투는 처음부터 다시 한다 */ if (g.gv < 10) { g.gv = 10; const S = g.susp && STG[g.susp.sid]; if (S && S.cw) g.susp = null; }
  /* v37까지 결말 뒤와 갈림길에서 깨진 숫자가 적힌 기록을 바로잡는다. 사라진 금은 얼마였는지 알 수 없어 넉넉히 채운다 */
  { const ok = v => typeof v === 'number' && isFinite(v), fix = (o, k, d = 0) => { if (o && k in o && !ok(o[k])) o[k] = d; }; if (!ok(g.gold)) g.gold = 30000; for (const L of [g.mat, g.use, g.bond, g.fav]) for (const k in L || {}) fix(L, k); for (const L of [g.chars, g.away || {}]) for (const id in L) { const c = L[id]; fix(c, 'exp'); fix(c, 'pt'); fix(c, 'lv', 30); fix(c.tr, 'exp'); fix(c.tr, 'lv', c.lv); for (const q of [c.alloc, c.gift]) for (const k in q || {}) fix(q, k); } }
  return g; }
