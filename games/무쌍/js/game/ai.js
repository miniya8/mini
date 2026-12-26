// 적장과 컴퓨터 장수의 판단
import { rnd, pick, clamp, wrap, dist } from '../core/util.js';
export class Brain {
  constructor(B, f) { this.B = B; this.f = f; this.t = rnd(.3); this.cd = rnd(.6, 1.4); this.sk = rnd(4, 7); this.side = pick([-1, 1]); this.sideT = 0; this.chain = 0; this.hero = f.kind === 'hero'; }
  target() { const f = this.f, B = this.B; let b = null, bd = 1e9; for (const t of B.fighters) { if (t.team === f.team || t.dead) continue; const d = dist(f, t) * (this.b === t ? .75 : 1) + (t.st === 'down' ? 4 : 0); if (d < bd) { bd = d; b = t; } } this.b = b; return bd < (f.boss || f.to || this.hero ? 60 : 30) ? b : null; }
  update(dt) {
    const f = this.f, B = this.B, c = f.cmd; if (f.dead || f.st === 'enter') { c.m = 0; return; } this.t -= dt; this.cd -= dt; this.sk -= dt; this.sideT -= dt; f.guardUp = Math.max(0, (f.guardUp || 0) - dt); if (f.st !== 'guard' || f.guardUp <= 0) f.gHold = false; if (this.hero && f.st === 'down' || f.st === 'air') f.press('dodge', 1);
    const hard = B.diff.calm < 1 ? 1.35 : B.diff.calm > 1 ? .7 : 1, T = this.t <= 0 ? (this.t = rnd(.12, .25), this.tg = this.target()) : this.tg;
    if (f.ctr) { f.ctr = 0; this.cd = 0; f.st = 'free'; f.actor.glow('#ff8a2a', .3); if (this.sk < 3) this.sk = 0; }
    if (f.st === 'mv') { c.m = 0; if (T && !T.dead) { c.x = (T.x - f.x); c.z = (T.z - f.z); const l = Math.hypot(c.x, c.z) || 1; c.x /= l; c.z /= l; if (f.mv?.steer) c.m = 1; } if (this.chain > 0 && f.key[0] === 'N' && f.mt >= f.mv.c && T && dist(f, T) < 6) { this.chain--; if (this.chain === 0 && Math.random() < .7) f.start('C' + Math.min(f.cn, 4), { slow: this.hero ? 1 : .6 }); else { const n = f.cn % f.kit.N.length; f.start('N' + n, { slow: this.hero ? 1 : .8 }); f.cn = n + 1; } if (!this.hero) f.poise = Math.max(f.poise, 0); } return; }
    if (!T || T.dead) { // 상대가 없으면 갈 곳으로
      let P = this.hero ? this.goHero() : f.to === 'keep' ? B.point('keep') : f.to === 'hero' ? B.nearHero(f.x, f.z) : null; if (P && dist(f, P) > 5) this.go(P, .9); else { c.m = 0; if (this.hero) this.mob(); } return; }
    const d = dist(f, T), a = Math.atan2(T.x - f.x, T.z - f.z); c.face = a; const near = f.style === 'bow' || f.style === 'fan' ? 9 : 2.9 + f.sc * .4;
    if (this.hero && d > 16) { const P = this.goHero(); if (P && Math.random() < .98) { if (dist(f, P) > 5) this.go(P, 1); else this.mob(); return; } }
    if (this.hero) { if (f.mus >= 100 && d < 8 && Math.random() < dt * 1.5) { f.press('musou', 1); return; } if (f.rage >= 100 && d < 12) f.press('rage', 1); if (T.st === 'mv' && T.mt < T.mv.w && d < 5 && Math.random() < dt * 3 * hard) { f.press('dodge', 1); return; } if (B.execTarget(f)) { f.press('heavy', 1); return; } }
    else if (T.st === 'mv' && T.mt < T.mv.w && d < 4.5 && f.guardUp <= 0 && f.st === 'free' && Math.random() < dt * 1.6 * hard) { f.guardUp = rnd(.5, 1.1); f.gHold = true; c.m = 0; return; }
    if (f.st === 'guard') { c.m = 0; return; }
    const busy = B.brains.filter(b => b !== this && !b.hero && b.f.st === 'mv' && b.tg === T).length;
    if (this.sk <= 0 && f.st === 'free' && busy < 1) { if (this.hero) { const i = [2, 1, 0].find(i => f.br >= f.arts[i].cost); if (i !== undefined && d < (f.style === 'bow' || f.style === 'fan' ? 14 : 6.5)) { this.sk = rnd(3, 6) / hard; f.yaw = a; f.press('a' + i, 1); return; } } else if (f.spec.length) { const L = f.spec.filter(([k]) => k === 'volley' || k === 'storm' || k === 'dragons' ? d < 17 && d > 2 : d < 9); if (L.length) { const [k] = pick(L); this.sk = rnd(6, 10) / hard * (f.boss ? .72 : 1) * (f.hp < f.mhp * .4 ? .75 : 1); f.yaw = a; f.start('S' + f.spec.findIndex(q => q[0] === k)); this.cd = rnd(1, 2); return; } } }
    if (this.cd <= 0 && d < near + 1.2 && f.st === 'free' && busy < 2) { f.yaw = a; this.chain = this.hero ? Math.floor(rnd(2, 6)) : Math.floor(rnd(1, f.boss ? 4.4 : 3)); f.cn = 1; f.start('N0', { slow: this.hero ? 1 : .42 }); if (!this.hero) { B.fx.p('pa', 'star_08', { x: f.x, y: f.y + 2.5 * f.sc, z: f.z, s0: 1, s1: 2.6, life: .3, c: '#ffd23a', k: 3 }); } this.cd = rnd(1.4, 3) / hard * (this.hero ? .45 : 1); return; }
    if (this.sideT <= 0) { this.sideT = rnd(.8, 2); this.side = pick([-1, 1, 0]); }
    if (d > near) { const P = B.route(f, T); if (P !== T) this.go(P, 1); else this.move(a + this.side * .25, d > near + 5 ? 1 : .8); } else if (d < near * .55) this.move(a + Math.PI, .5); else if (this.side) this.move(a + this.side * 1.5, .42); else c.m = 0;
  }
  move(a, m) { const c = this.f.cmd; c.x = Math.sin(a); c.z = Math.cos(a); c.m = m; }
  go(P, m) { const f = this.f, w = this.B.route(f, P); f.cmd.face = undefined; this.move(Math.atan2(w.x - f.x, w.z - f.z), m); }
  goHero() { const f = this.f, B = this.B; if (!B.S.versus) { return B.me && !B.me.dead ? B.me : B.heroes(0).find(h => h !== f && !h.dead) || null; } let b = null, bd = 1e9; for (const q of B.bases) { if (q.team === f.team) continue; const d = dist(f, q) + (q.name === '청' || q.name === '홍' ? 60 : 0); if (d < bd) { bd = d; b = q; } } return b; }
  mob() { const f = this.f, B = this.B; if (this.cd > 0) return; const t = B.pickTarget(f, f.yaw, f.style === 'bow' ? 14 : 6, 4); if (!t) { const q = B.pickTarget(f, f.yaw, 14, 4); if (q) this.move(Math.atan2(q.x - f.x, q.z - f.z), 1); return; } f.yaw = Math.atan2(t.x - f.x, t.z - f.z); this.chain = 4; f.cn = 1; if (f.st === 'free') f.start('N0'); this.cd = .5; }
}
