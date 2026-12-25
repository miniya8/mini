/* grade.js — 장수의 소질 등급 표시: SS S A B C D, 네 주인공은 ★
   기준은 주막 고용(js/ui/innhouse.js 의 Hire.score)과 같다. 고용 무장은 주막에 적힌 등급 그대로, 나머지는 같은 점수 자로 매긴다. 레벨과 장비는 넣지 않는다
   Grade.of(id) → [글자, 색] 또는 null(병사, 마물, 동네 사람) / Grade.tag(id) → 화면에 붙이는 조각 / 필드 이름표는 맨 아래 */
'use strict';
const Grade = (() => {
  const Z = {}, SS = ['SS', '#ff7ad8'], ME = ['★', '#ffe27a'], TOP = 345, memo = {}; let CUT = null;
  /* 고용 무장의 등급 경계 점수 */ const cut = () => CUT || (CUT = (L => [.07, .24, .52, .8].map(f => L[Math.min(L.length - 1, Math.ceil(f * L.length) - 1)]))(COMMON0.map(Hire.score).sort((a, b) => b - a)));
  Z.of = id => { if (!id || memo[id] !== undefined) return memo[id] || null; const C = CH[id]; let r = null; if (C && START[id]) r = ME; else if (C && C.s && !C.mon && !C.civ && id !== 'goblin') { const p = Hire.score(id), i = COMMON.includes(id) ? Hire.gr(id) : cut().findIndex(q => p >= q); r = p >= TOP ? SS : HGR[i < 0 ? 4 : i]; } return memo[id] = r; };
  Z.tag = id => { const g = Z.of(id); return g ? `<i class="gd1" style="--g:${g[1]}" title="${g[0] === '★' ? '주인공' : `소질 등급 ${g[0]}`}">${g[0]}</i>` : ''; };
  Z.rank = id => { const g = Z.of(id); return g ? ['★', 'SS', 'S', 'A', 'B', 'C', 'D'].indexOf(g[0]) : 9; };
  /* 필드 이름표의 왼쪽 위. 다시 쓰는 그림(polish.js)에도 함께 담기도록 field.js 의 drawPlate 가 부른다 */
  Z.draw = (c, u, X, Y) => { const g = u.mon ? null : Z.of(u.id); if (!g) return; const w = g[0].length > 1 ? 20 : 15, off = u.acted && !u.side && !u.ally && B.side === 0; c.fillStyle = off ? '#9a9aa6' : g[1]; c.strokeStyle = '#140e1e'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(X - 38, Y - 11, w, 14, 4); c.fill(); c.stroke(); c.font = '12px "Black Han Sans",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#1a1020'; c.fillText(g[0], X - 38 + w / 2, Y + .4); };
  return Z;
})();
