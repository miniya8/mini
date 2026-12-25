/* simple.js — 심플 모드: 부대끼리 맞붙는 장면, 기술 컷, 적장 등장 장면을 모두 건너뛰고 전장 위에서 바로 결과를 보여 준다
   켜고 끄는 곳: 전투 화면 위 띠의 「심플」, 전투 메뉴와 출진 화면의 스위치, 장면이 나오는 동안 오른쪽 아래의 「장면 끄기」, 단축키 V
   상태는 G.opt.duel(0 이면 심플). 끌 때 되돌릴 적장 등장 설정은 G.opt.sb 에 둔다 */
'use strict';
const Simple = (() => {
  const Z = {}; Z.on = () => !G.opt.duel;
  Z.set = v => { const o = G.opt; if (!!v === Z.on()) return; if (v) { o.sb = o.bossin === 0 ? 0 : 1; o.duel = 0; o.bossin = 0; } else { o.duel = 1; o.bossin = o.sb === 0 ? 0 : 1; } save(); UI.toast(v ? '심플 모드: 전투 장면 없이 빠르게 진행합니다' : '전투 장면을 다시 보여 줍니다'); };
  Z.flip = () => { Z.set(!Z.on()); if (B && !Duel.on) UI.hud(); };
  Z.row = () => `<div class="opt smp"><span>심플 모드<small>전투 장면을 보지 않고 바로 결과로</small></span><button class="btn b2 sm" data-a="simple">${Z.on() ? '켜짐' : '꺼짐'}</button></div>`;
  ACT.simple = () => { Z.flip(); document.querySelectorAll('[data-a="simple"]').forEach(b => b.textContent = Z.on() ? '켜짐' : '꺼짐'); };
  /* 장면이 나오는 동안의 단추 */ const b = document.createElement('button'); b.id = 'dsk'; b.type = 'button'; b.textContent = '장면 끄기'; b.title = '심플 모드로 바꾸고 이 장면을 넘깁니다 (V)'; b.hidden = true; document.body.append(b); b.addEventListener('click', e => { e.stopPropagation(); Z.skip(); }); b.addEventListener('pointerdown', e => e.stopPropagation());
  Z.skip = () => { if (!B || B.peek) return; Z.set(1); if (Duel.on) Duel.leave(); b.hidden = true; };
  /* 넘기는 동안 소리가 한꺼번에 쏟아지지 않게 */ { const s0 = Snd.sfx; Snd.sfx = (...a) => Duel.on && Duel.quit ? 0 : s0(...a); }
  setInterval(() => { const v = !(typeof B !== 'undefined' && B && !B.peek && Duel.on && !Z.on()); if (b.hidden !== v) b.hidden = v; }, 120);
  addEventListener('keydown', e => { if (e.code !== 'KeyV' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !B || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) return; if (Duel.on) return Z.skip(); if (modalEl.hidden && dlg.hidden) Z.flip(); });
  return Z;
})();
