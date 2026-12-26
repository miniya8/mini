/* command.js — 부대별 위임. 부대마다 맡길 방식을 정해 두면 스스로 판단해 움직인다
   w: 공격 가중 · h 치유와 강화 가중 · r 위험을 꺼리는 정도 · home 돌아갈 자리 · keep 거리 유지 */
'use strict';
const CMD = {
  '': { n: '직접 지휘', ico: 'position-marker', d: '내가 하나하나 움직인다', col: '#9aa4b8' },
  free: { n: '자유', ico: 'team-idea', d: '상황을 보고 가장 좋은 행동을 고른다', col: '#8ad0ff', w: 1, h: 1, r: 18 },
  atk: { n: '공격', ico: 'crossed-swords', d: '위험을 무릅쓰고 약한 적부터 쓰러뜨린다', col: '#ff7a5a', w: 1.35, h: .5, r: 5 },
  def: { n: '방어', ico: 'shield', d: '좋은 지형에 서서 다가온 적만 받아친다', col: '#6ab8ff', w: .95, h: 1, r: 26, home: 2 },
  sup: { n: '보조', ico: 'healing', d: '치유와 강화를 먼저 쓰고 아군 곁에 머문다', col: '#7fe08f', w: .45, h: 1.9, r: 38, near: 1 },
  rng: { n: '원거리', ico: 'archer', d: '반격이 닿지 않는 거리에서만 쏜다', col: '#ffd24a', w: 1.1, h: .8, r: 36, keep: 1 },
  esc: { n: '호위', ico: 'three-friends', d: '주인공 두 칸 안에서 함께 싸운다', col: '#c8a0ff', w: 1, h: 1.2, r: 16, guard: 2 },
  goal: { n: '목표', ico: 'flying-flag', d: '보물과 승리 조건만 보고 간다. 여럿이면 길을 나눈다', col: '#ffb45a', w: .7, h: .6, r: 14, goal: 1 },
  hold: { n: '사수', ico: 'tower-flag', d: '제자리를 지키며 닿는 적만 친다', col: '#c8ccd8', w: 1, h: 1, r: 0, home: 0 }
};
const cmdOf_ = u => u.hero && G.chars[u.id] ? (G.chars[u.id].cmd || '') : u.guest && !u.ally ? (u.cmd || '') : '';
const setCmd = (u, k) => { if (u.hero && G.chars[u.id]) G.chars[u.id].cmd = k; else u.cmd = k; u.home = [u.x, u.y]; };
/* 병과에 어울리는 위임 추천 */
const bestCmd = u => u.id === G.me ? 'esc' : SUPPORT.has(u.cl) ? 'sup' : ['bow', 'mage', 'siege'].includes(u.k) ? 'rng' : u.k === 'dance' ? 'sup' : u.k === 'spear' || PS[CL[u.cl].ps] && ['tough', 'cover', 'shieldwall'].includes(CL[u.cl].ps) ? 'def' : 'atk';
/* 위임한 부대를 차례로 움직인다. 전투가 끝나면 1 */
async function runCmd() {
  const L = B.units.filter(u => !u.side && !u.ally && u.hp > 0 && !u.acted && cmdOf_(u)); if (!L.length) return 0; B.mode = 'busy'; sel = null; UI.hud();
  /* 강화 → 원거리 → 근접 → 치유 순서로 움직여야 서로 돕는다 */ const ord = { sup: 3, rng: 1, free: 2, goal: 2, atk: 2, esc: 2, def: 4, hold: 4 }; const buf = u => SUPPORT.has(u.cl) || u.k === 'dance' ? (mates(u).some(m => m.hp < m.mhp * .5) ? 0 : 1) : 2; if (L.some(u => u.hp > 0)) UI.toast(`맡긴 부대 ${L.length}곳이 움직입니다`); L.sort((a, b) => ord[cmdOf_(a)] - ord[cmdOf_(b)] || buf(a) - buf(b));
  const mine = u => !u.side && !u.ally && !!cmdOf_(u); /* 앙코르를 쓰는 이는 다른 부대가 움직인 뒤에 */ L.sort((a, b) => Encore.has(a) - Encore.has(b)); for (const u of L) { if (u.hp > 0 && !u.acted) await aiRun(u, mine); if (B.over) return 1; } B.mode = 'idle'; UI.hud(); return 0;
}

/* ───── 위임 자동 진행: 내가 직접 움직일 부대가 모두 끝나면 맡긴 부대가 저절로 움직이고 차례가 넘어간다 ─────
   차례가 시작될 때 모두 맡겨 둔 상태면 잠깐 기다렸다가 시작한다. 그사이 화면을 누르면 이번 턴은 멈춘다 */
const Relay = {
  tm: 0, mine: () => B.units.filter(v => !v.side && !v.ally && v.hp > 0 && !v.acted && !cmdOf_(v) && !v.buffs.stun), left: () => B.units.some(v => !v.side && !v.ally && v.hp > 0 && !v.acted && cmdOf_(v)),
  ok: () => B && !B.over && !B.auto && !B.fast && B.mode === 'idle' && !B.side && !sel && !Place.on && G.opt.relay !== 0,
  /* 직접 움직일 부대가 남지 않았으면 이어서 진행 */
  check(ms = 0) { clearTimeout(Relay.tm); if (!Relay.ok() || B.stopR === B.turn || Relay.mine().length || !Relay.left()) return 0; Relay.wait = 1; if (ms) UI.toast('맡긴 부대가 곧 움직입니다. 멈추려면 화면을 누르세요'); Relay.tm = setTimeout(() => { Relay.wait = 0; if (Relay.ok() && !Relay.mine().length && dlg.hidden && !document.querySelector('.modal:not([hidden]) .box, #modal:not([hidden]) .box')) endTurn(); }, ms || 60); return 1; },
  stop() { if (!Relay.wait) return 0; clearTimeout(Relay.tm); Relay.wait = 0; B.stopR = B.turn; UI.toast('이번 턴은 멈췄습니다. 위임 단추나 턴 종료를 누르면 이어집니다'); return 1; }
};
