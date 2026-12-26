/* 00-base.js — 이야기의 뼈대: 스테이지, 갈림길(choice), 자유 공략(hub), 결말(ending)
   대사  '인물:표정|내용' · 해설 '|내용' · 주인공은 me, 글 속 이름은 {me}
         '인물?|내용' 은 그 인물이 동료일 때만, { semini:'...', honggu:'...' } 는 고른 주인공에 따라 다른 대사
   새 전장: stage({...next:'다음'}) 을 더하고 앞 단계의 next 나 hub 의 list 에 id 를 넣는다 */
'use strict';
const ST_ = [], STG = {}, CHO = {}, ENDS = {}, HUB = {};
const stage = o => { if (typeof o.map === 'string') Object.assign(o, buildMap(o)); o.pre = o.pre || []; o.post = o.post || []; o.items = o.items || {}; ST_.push(o); STG[o.id] = o; }, choice = (id, o) => CHO[id] = { id, ...o }, ending = (id, o) => ENDS[id] = { id, ...o }, hub = (id, o) => HUB[id] = { id, ...o };
/* 성향 eu 의 / pae 패, 균열석 shard, 표시 flag */
const eu = (g, n = 1) => g.flags.eu = (g.flags.eu || 0) + n, pae = (g, n = 1) => g.flags.pae = (g.flags.pae || 0) + n, F = (g, k) => g.flags[k] || 0;
const PLAN = {
  sleep: n => B => B.units.filter(u => u.side && !u.boss).slice(0, n).forEach(u => u.buffs.stun = 1), weaken: k => B => B.units.forEach(u => { if (u.side) u.n = Math.max(1, u.n - k); }), buff: b => B => B.units.forEach(u => { if (!u.side) u.buffs[b] = 3; }), wx: w => B => B.wx = w,
  tax: n => () => G.gold = Math.max(0, G.gold - n), rage: () => B => B.units.forEach(u => { if (u.side) u.ai = 'a'; }), both: (...f) => B => f.forEach(x => x(B))
};
/* 자유 공략에서 지금까지 이긴 수 → 전장 레벨이 함께 오른다 */
const hubDone = h => h.list().filter(id => G.cleared.includes(id) || G.flags['done_' + id]).length;
const hubOf = id => Object.values(HUB).find(h => h.list().includes(id));
/* 지금 이야기의 전장 레벨. 의뢰와 훈련, 고용이 이 값을 따라간다 */
const chapLv = () => { const h = HUB[G.node], S = STG[G.node]; return S && !S.quest ? stLv(S) : h ? Math.round(h.lv + Math.min(hubDone(h), h.cap || 99) * h.step) : /* 자유 공략 전장은 레벨이 따로 적혀 있지 않아 stLv 로 셈한다. 그대로 읽으면 결말 뒤와 갈림길에서 값과 경험치가 모두 NaN 이 된다 */ Math.max(1, ...G.cleared.map(i => STG[i] && !STG[i].quest ? stLv(STG[i]) || 1 : 1)); };
const stLv = S => { if (S.quest) return Math.max(S.lv, chapLv()); const h = !S.tower && hubOf(S.id); return Math.round(h ? h.lv + Math.min(hubDone(h), h.cap || 99) * h.step + (S.dl || 0) : S.lvf && typeof G !== 'undefined' && G ? S.lvf(G) : S.lv); };
/* 실제로 싸울 때의 스테이지: 레벨, 상황에 따라 늘어나는 적(mod)을 반영한다 */
function stageOf(id) { if (typeof id === 'string' && /^(hunt|raid)_/.test(id)) return huntStage(id); const S = typeof id === 'string' ? STG[id] : id; if (!S || S.tower || S.rep) return S; const lv = stLv(S), o = { ...S, lv }; const m = S.mod ? S.mod(G) : null; if (m) { o.en = [...S.en, ...(m.en || [])]; o.guest = [...(S.guest || []), ...(m.guest || [])]; o.pre = [...(m.pre || []), ...S.pre]; if (m.win) o.win = m.win; } if (typeof S.army === 'function') o.army = S.army(G); if (o.army) o.army = o.army.filter(a => LETTER[a[0]] || !G.chars[a[0]] && !o.en.some(e => e[0] === a[0]) && !(o.guest || []).some(e => e[0] === a[0])); return o; }
const curStage = () => STG[G.node] ? stageOf(G.node) : null;
const nextOf = S => { const n = STG[S.id].next; return typeof n === 'function' ? n(G) : n; };
const snapFlow = () => JSON.parse(JSON.stringify({ flags: G.flags, shard: G.shard, route: G.route, cleared: G.cleared, visited: G.visited }));
/* 아직 합류하지 않은 동네 친구를 차례로 부른다 */
const PALS = ['baekgu', 'hyeonjo', 'ryugaram', 'hanyeoul', 'yunchorong', 'sangba', 'munsaebyeok', 'seodanbi', 'daejini', 'gangnoeul', 'baekseolhwa'];
const PAL_LINE = { baekgu: '도망치다 보니 여기네. 멍. 이거 주웠는데 가질래?', hyeonjo: '밥은 먹고 싸우는 거지? 프라이팬 가져왔어.', ryugaram: '다친 사람이 많다고 들었어요. 제가 도울게요.', hanyeoul: '양궁장이 부서졌어. 과녁 하나 새로 찾아야겠네.', yunchorong: '짜잔! 공대 창고 통째로 들고 왔지!', sangba: '충성! 특수부대… 아니, 취사병 상바! 합류한다!', munsaebyeok: '…혼자 다니려 했는데, 심심해서.', seodanbi: '공연이 취소돼서요. 여기를 무대로 해도 되죠?', daejini: '무, 무서운데… 혼자가 더 무서워…', gangnoeul: '말 타고 유성까지 한 바퀴 돌고 왔어! 나도 끼워 줘!', baekseolhwa: '도서관이 닫혔어요. 책 읽을 조용한 곳을 찾아요.' };
async function palJoin(lv) { const id = PALS.find(p => !G.chars[p]); if (!id) return; await UI.talk([`${id}:smile|${PAL_LINE[id]}`], 'hill'); await UI.joinCard(id, lv); }
/* 서막의 매 장과 2막의 두 번째 승리마다 친구가 찾아온다 */
async function palTurn(S) { const h = hubOf(S.id), have = PALS.filter(p => G.chars[p]).length, base = START[G.me].with.length, want = base + (h ? 3 + (h.id === 'act2' ? 1 + hubDone(h) / 2 | 0 : 9) : S.n >= 7 ? 9 : clamp(S.n, 0, 4)); if (have < want) await palJoin(Math.max(1, G.chars[G.me].lv - 2)); }
/* 다음 전장이나 자유 공략 지도가 나올 때까지 이야기를 진행한다 */
async function advance(node) {
  while (node) {
    if (STG[node]) { G.node = node; save(); return 'stage'; }
    if (HUB[node]) { G.node = node; const h = HUB[node]; if (!G.seen['hub_' + node + G.round]) { G.seen['hub_' + node + G.round] = 1; save(); if (h.intro) await UI.talk(h.intro, h.bg); } save(); return 'hub'; }
    if (CHO[node]) { const C = CHO[node]; G.node = node; let W = G.flow && G.flow.n === node ? G.flow : null, o; if (!W) { G.flow = null; save(); if (C.comic && COMIC[C.comic] && !G.seen['cm_' + C.comic + G.round]) { await UI.comic(C.comic); G.seen['cm_' + C.comic + G.round] = 1; } if (C.pre) await UI.talk(typeof C.pre === 'function' ? C.pre(G) : C.pre, C.bg); const opts = C.opts.filter(o => !o.show || o.show(G)); o = opts[await UI.choice(C, opts)]; if (!C.minor) { G.path = G.path.filter(p => p.n !== node); G.path.push({ n: node, t: o.t, snap: snapFlow() }); } if (o.set) o.set(G); /* 고른 순간 바로 적는다. 뒤의 대화나 합류 도중에 꺼져도 여기서 이어진다 */ W = G.flow = { n: node, i: C.opts.indexOf(o), j: (typeof o.join === 'function' ? o.join(G) : o.join) || [] }; save(); } else o = C.opts[W.i]; if (o.say) await UI.talk(o.say, C.bg || 'hill'); for (const id of W.j) if (!G.chars[id]) await UI.joinCard(id, Math.max(C.lv || 1, G.chars[G.me].lv - 3)); node = typeof o.next === 'function' ? o.next(G) : o.next; G.flow = null; G.node = node; save(); continue; }
    if (ENDS[node]) { G.node = node; save(); await UI.ending(ENDS[node]); G.node = 'END'; save(); return 'end'; } throw Error('이야기 연결 오류: ' + node);
  }
}
async function rewind(n) { const i = G.path.findIndex(p => p.n === n); if (i < 0) return; Object.assign(G, JSON.parse(JSON.stringify(G.path[i].snap))); G.path = G.path.slice(0, i); G.susp = G.after = G.flow = null; syncRivals(); return advance(n); }
