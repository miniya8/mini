/* smooth.js — 그래픽 품질. 자동이면 화면이 느려질 때 효과의 양 → 해상도 순으로 낮추고, 여유가 돌아오면 다시 올린다
   Perf.lv 3 높음 · 2 보통 · 1 가벼움 · 0 아주 가벼움. 직접 고르면(G.opt.gfx) 그대로 둔다. 고른 값은 기기마다 다르므로 기기에만 기억한다 */
'use strict';
{
  const KEY = 'semini_hero_gfx', LV = [{ q: .5, fx: .3 }, { q: .67, fx: .5 }, { q: .84, fx: .75 }, { q: 1, fx: 1 }], NM = ['아주 가볍게', '가볍게', '보통', '높음']; let pick_ = 'a', good = 0, drop = 0; try { pick_ = localStorage.getItem(KEY) || 'a'; } catch (e) { }
  Perf.lv = 3; Perf.fx = 1; const set = n => { n = clamp(n, 0, 3); if (n === Perf.lv) return; const q0 = Perf.q; Perf.lv = n; Perf.q = LV[n].q; Perf.fx = LV[n].fx; if (q0 !== Perf.q) resize(); };
  Perf.mode = () => pick_; Perf.pick = v => { pick_ = v; try { localStorage.setItem(KEY, v); } catch (e) { } good = drop = 0; Perf.a.length = 0; set(v === 'a' ? 3 : +v); };
  /* 60장마다 가운뎃값을 본다. 34ms(30장/초)를 두 번 넘기면 한 단계 내리고, 19ms 아래가 열두 번 이어지면 한 단계 올린다. 한 번 내려간 단계로 되돌아가 또 느려지면 다시 올리지 않는다 */
  let cap = 3; Perf.tick = ms => { if (pick_ !== 'a' || ms > 250 || ms <= 0) return; const A_ = Perf.a; A_.push(ms); if (A_.length < 60) return; const s = [...A_].sort((x, y) => x - y), m = s[30]; A_.length = 0; if (m > 34) { good = 0; if (++drop >= (m > 60 ? 1 : 2)) { drop = 0; cap = Math.max(0, Perf.lv - 1); set(Perf.lv - 1); } } else { drop = 0; if (m < 19) { if (++good >= 12 && Perf.lv < cap) { good = 0; set(Perf.lv + 1); } } else good = 0; } };
  /* 효과의 양: 불똥, 파편, 불티, 먹, 바람을 품질에 맞춰 솎는다. 궤적과 충격은 그대로라 타격감은 남는다 */
  const P = Vfx.prototype, thin = n => Math.max(1, Math.round(n * Perf.fx)); for (const k of ['burst', 'shard', 'ember', 'metal', 'ink', 'gust']) { const f = P[k]; P[k] = function (x, y, n, ...o) { return Perf.fx < 1 ? f.call(this, x, y, thin(n), ...o) : f.call(this, x, y, n, ...o); }; }
  /* 한꺼번에 쌓이는 효과의 한도 */ const st = P.step; P.step = function (dt) { st.call(this, dt); const mx = 520 * Perf.fx; if (this.L.length > mx) this.L.splice(0, this.L.length - mx); if (this.M && this.M.length > mx) this.M.splice(0, this.M.length - mx); };
  if (pick_ !== 'a') set(+pick_);
  const m0 = UI.modal; UI.modal = h => { const i = h.indexOf('data-o="bgm"'); if (i > 0 && G && h.includes('설정과 기록')) { const j = h.lastIndexOf('<div class="opt">', i); h = h.slice(0, j) + `<div class="opt"><span>그래픽 품질${pick_ === 'a' && Perf.lv < 3 ? ` <small>지금 ${NM[Perf.lv]}</small>` : ''}</span><button class="btn b2 sm" data-a="gfx">${pick_ === 'a' ? '자동' : NM[+pick_]}</button></div>` + h.slice(j); } m0(h); };
  ACT.gfx = () => { const O = ['a', '3', '2', '1', '0']; Perf.pick(O[(O.indexOf(pick_) + 1) % O.length]); UI.sys(); };
}
