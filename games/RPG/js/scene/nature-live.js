/* nature-live.js — 자연 연출을 필드 화면에 끼워 넣는다 (engine/nature.js) */
'use strict';
{ const u0 = Gim.under; Gim.under = (c, t) => { Nature.under(c, t); u0(c, t); };
  const f0 = Atmos.field; Atmos.field = (c, t) => { Nature.over(c, t); f0(c, t); };
  const s0 = Atmos.screen; Atmos.screen = (c, th, wx, t, W, H, duel) => { s0(c, th, wx === 'fog' ? 'cloud' : wx, t, W, H, duel); if (B && !duel) Nature.sky(c, t, W, H); else if (wx === 'fog' || B && duel && B.wx === 'fog') { c.fillStyle = 'rgba(214,224,236,.18)'; c.fillRect(0, 0, W, H); } }; }
