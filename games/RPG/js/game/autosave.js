/* autosave.js — 최근 플레이 자동 저장(여섯 개를 돌려 쓴다)과 전투 중 언제나 되는 저장
   남기는 때: 전투를 시작할 때, 내 차례가 돌아올 때, 전투에서 이긴 뒤, 본진에서 3분마다 */
'use strict';
{
  const N = 6, KEY = i => 'semini_hero_rec_' + i, IDX = 'semini_hero_rec_idx'; let last = 0, lastSig = '';
  const recs = () => Array.from({ length: N }, (_, i) => ({ i, g: Store.peek(KEY(i)) })).filter(r => r.g && r.g.chars && !r.g.dead).sort((a, b) => (b.g.ts || 0) - (a.g.ts || 0));
  /* 가장 최근의 온전한 자동 기록을 그대로 옮긴다. 행동 도중의 반쪽 상태는 들어가지 않는다 */
  Store.rec = (tag, gap = 0) => { if (!G || Date.now() - last < gap) return 0; const g = Store.peek(SAVE); if (!g || g.dead || g.rid !== G.rid) return 0; const sig = g.rid + tag + (g.susp ? g.susp.sid + g.susp.turn : g.node + g.stat.battle); if (sig === lastSig) return 0; lastSig = sig; last = Date.now(); const R = recs(), used = new Set(R.map(r => r.i)); let i = 0; while (used.has(i) && i < N) i++; if (i >= N) { /* 같은 전투의 기록이 넷을 넘으면 그 가운데 가장 오래된 것부터 비운다 */ const same = R.filter(r => r.g.susp && g.susp && r.g.susp.sid === g.susp.sid); i = (same.length >= 4 ? same : R).pop().i; } g.tag = tag; Store.write(KEY(i), JSON.stringify(g)); return 1; };
  Store.recs = recs; Store.recKey = KEY;
  /* 움직이는 중에는 마지막으로 온전했던 순간을 칸에 옮긴다 */
  Store.putLast = n => { const g = Store.peek(SAVE); if (!g) return 0; g.ts = Date.now(); return Store.write(Store.key(n), JSON.stringify(g)) || !Store.bad; };
  const pp = playerPhase; playerPhase = async first => { const r = pp(first); setTimeout(() => { if (B && !B.over && !B.fast) Store.rec(first ? '전투 시작' : `${B.turn}턴 시작`); }, 900 / G.opt.spd); return r; };
  const cp = UI.camp; UI.camp = (...a) => { const r = cp(...a); if (G && G.stat.battle) setTimeout(() => { if (G && !B) { save(); Store.rec('본진'); } }, 60); return r; };
  setInterval(() => { if (G && !B && !$('.ttl')) { save(); Store.rec('쉬는 중' + (Date.now() / 18e4 | 0), 17e4); } }, 3e4);
  const tagT = g => (g.tag || '').replace(/\d{5,}$/, '');
  UI.saves = () => {
    const inB = B && !B.over && !$('.ttl'), put = G && !$('.ttl') && !(B && B.over), busy = inB && !canPut(), b = Store.bak(), R = recs().map(r => ({ i: r.i, g: Store.read(KEY(r.i)) })).filter(r => r.g);
    UI.modal(`<h2>저장 · 불러오기</h2><p class="note">누를 때마다 저절로 기록되고, 아래 「최근 플레이」에도 턴마다 하나씩 쌓입니다. 다섯 칸은 원하는 순간을 따로 남기는 곳입니다.${Store.cloud === 2 ? ' 기기 안과 클라우드 두 곳에 함께 보관하고 있습니다.' : ' 지금은 이 기기에만 보관하고 있습니다.'}</p>${busy ? '<p class="note" style="color:var(--gold2)">지금은 부대가 움직이는 중이라, 저장하면 마지막 행동을 누른 순간이 남습니다.</p>' : ''}
    <div class="svs">${saveCard(Store.read(SAVE), '하던 이야기', $('.ttl') ? '<button class="btn sm" data-a="svload:0">이어하기</button>' : '')}<div class="sub">내 기록 칸</div>${Array.from({ length: Store.N }, (_, i) => i + 1).map(n => { const g = Store.slot(n); return saveCard(g, n + '번 칸', `${put ? `<button class="btn sm" data-a="svput:${n}">저장</button>` : ''}${g ? `<button class="btn b2 sm" data-a="svload:${n}">불러오기</button><button class="btn b2 sm" data-a="svdel:${n}">지우기</button>` : ''}`); }).join('')}<div class="sub">최근 플레이 <small>자동 저장 ${R.length}/${N}</small></div>${R.map(r => saveCard(r.g, tagT(r.g) || '자동 저장', `<button class="btn b2 sm" data-a="svload:r${r.i}">불러오기</button>`)).join('') || '<p class="note">아직 없습니다. 전투를 시작하면 쌓입니다.</p>'}${b ? '<div class="sub">지난 기록</div>' + saveCard(b, '바꾸기 전 이야기', '<button class="btn b2 sm" data-a="svload:b">불러오기</button>') : ''}</div><div class="act"><button class="btn" data-a="close">닫기</button></div>`);
  };
  const put0 = ACT.svput; ACT.svput = async n => { if (!(B && !canPut())) return put0(n); const g = Store.slot(n); if (g && await UI.ask(`<h2>${n}번 칸에 덮어쓸까요?</h2><p>${CH[g.me].n} · ${whereT(g)} (${whenT(g.ts)}) 기록이 바뀝니다.</p>`, [['n', '그만두기', 'b2'], ['y', '덮어쓴다']]) !== 'y') return UI.saves(); const ok = Store.putLast(n); Snd.sfx('page', .5); UI.toast(ok ? `${n}번 칸에 저장했습니다` : '저장하지 못했습니다'); UI.saves(); };
  const load0 = ACT.svload; ACT.svload = async n => { if (n[0] !== 'r') return load0(n); const g = Store.read(KEY(+n.slice(1))); if (!g) return UI.toast('읽을 수 없는 기록입니다'); if (B && (B.mode === 'busy' || Keep.on)) return UI.toast('부대가 움직이고 있습니다. 끝난 뒤에 불러오세요'); if (!$('.ttl') && await UI.ask('<h2>이때로 돌아갈까요?</h2><p>지금 하던 이야기는 「지난 기록」에 옮겨 둡니다.</p>', [['n', '그만두기', 'b2'], ['y', '돌아간다']]) !== 'y') return UI.saves(); Keep.free(); Store.guard(null); delete g.tag; scr.innerHTML = ''; G = g; Store.auto(); Snd.sfx('page', .5); await continueGame(); };
}
