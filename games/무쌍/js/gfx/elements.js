// 속성별 색과 이펙트 묶음. 기술은 이 부품들을 엮어서 만든다 (B: 전투, B.fx: 이펙트 부품)
import * as T from 'three';
import { TAU, rnd, clamp } from '../core/util.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const EL = {
  water: { c1: '#e8fbff', c2: '#2f9cff', c3: '#7fd8ff', flip: 'water3', tex: 'circle_01', dust: '#9cc8e0', sfx: 'splash' },
  leaf: { c1: '#f4ffd8', c2: '#58c040', c3: '#a8e860', flip: null, tex: 'flame_05', dust: '#a8b888', sfx: 'own_h1' },
  earth: { c1: '#fff0c8', c2: '#ff9a2a', c3: '#ffc860', flip: 'boom', tex: 'dirt_01', dust: '#c0a078', sfx: 'rock1' },
  crow: { c1: '#ffe9a8', c2: '#7a4af0', c3: '#ffcf4a', flip: 'arcane1', tex: 'star_06', dust: '#8a7ab0', sfx: 'own_c1' },
  dragon: { c1: '#e8ffe8', c2: '#1fc070', c3: '#7affb0', flip: 'nova', tex: 'light_03', dust: '#a0c0a0', sfx: 'own_s1' },
  ice: { c1: '#ffffff', c2: '#5ab8ff', c3: '#d0f0ff', flip: 'zapball', tex: 'spark_07', dust: '#c8d8e8', sfx: 'thunder' },
  flame: { c1: '#fff0b0', c2: '#ff3a1a', c3: '#ff9a3a', flip: 'boom', tex: 'fire_01', dust: '#8a6a5a', sfx: 'firecast1' },
  petal: { c1: '#fff0fa', c2: '#ff4aa8', c3: '#ffb0dc', flip: 'nova', tex: 'symbol_01', dust: '#e0b8cc', sfx: 'magic' },
  dark: { c1: '#ffd0e8', c2: '#c01a5a', c3: '#ff5a9a', flip: 'arcane6', tex: 'smoke_10', dust: '#4a3048', sfx: 'own_c3' },
  gold: { c1: '#ffffe0', c2: '#e8a01a', c3: '#ffe07a', flip: 'zapball', tex: 'star_09', dust: '#c8b080', sfx: 'thunder' },
};
export const col = f => EL[f.el] || EL.gold;
export const E = {
  // 터짐: 고리·돔·빛기둥·파편이 한꺼번에
  burst(B, x, z, r, e, { big = 0, crack = 1, shake = .3, pillar = 0 } = {}) {
    const c = EL[e], fx = B.fx, y = B.world.ground(x, z); fx.ring(x, y, z, r * 1.1, c.c2, { life: .42, k: 1.5 }); fx.ring(x, y, z, r * .8, c.c1, { life: .3, tex: 'circle_03', k: .8 }); fx.dome(x, y, z, { r: r * .25, r1: r * .95, life: .32, c1: c.c1, c2: c.c2 });
    if (c.flip) fx.flip(c.flip, x, y + r * .45, z, r * 1.7, { life: .5 }); fx.spray(x, y + .5, z, { c: c.c3, n: 14 + big * 14, sp: r * 3.4, up: r * 2.4, s: .22, st: .05, g: 16, life: .6, k: 3 }); fx.dust(x, y, z, r * .55, 6 + big * 5, c.dust); if (crack) { fx.crack(x, y, z, r * 2.1, big ? 0 : 1); fx.debris(x, y, z, 5 + big * 10, .3 + big * .2, '#7a6c5c', r * 1.6); }
    if (pillar) fx.pillar(x, y, z, { r: r * .55, h: pillar, life: .6, c1: c.c1, c2: c.c2 }); fx.light(x, y + 2, z, c.c3, 22 + big * 26, .3); B.shake(x, z, shake + big * .35);
  },
  // 앞으로 뻗는 물결(검풍)
  wave(B, f, len, w, e, { sp = 26, n = 0 } = {}) {
    const c = EL[e], fx = B.fx, sx = Math.sin(f.yaw), cz = Math.cos(f.yaw), x0 = f.x, z0 = f.z, yaw = f.yaw; let last = 0; fx.over(len / sp, (u, dt) => { const d = u * len; while (last < d) { last += 1.25; const x = x0 + sx * last, z = z0 + cz * last, y = B.world.ground(x, z); fx.ring(x, y, z, w * .8, c.c2, { life: .3, k: 1.5 }); if (Math.random() < .5) fx.dust(x, y, z, w * .4, 2, c.dust); fx.spray(x, y + .3, z, { c: c.c3, n: 3, sp: w * 1.6, up: 7, s: .2, st: .05, g: 18, life: .45, k: 2.6 }); if (e === 'earth' || e === 'dark') fx.erupt(x + cz * rnd(-w / 3, w / 3), y - .2, z - sx * rnd(-w / 3, w / 3), { s: 1.1, h: rnd(1.4, 2.4), c: e === 'dark' ? '#4a2a48' : '#8a7058', c2: e === 'dark' ? '#40081c' : '#000', life: .55, tilt: .3, yaw }); if (e === 'ice') fx.bolt(x, y, z, '#cfeaff', 6, .5); } });
    const y = B.world.ground(x0, z0); for (let i = 0; i < 2; i++) { const a = fx.arc(x0 + sx, y + .5 + i * .8, z0 + cz, f.yaw, w * .95, { ang: 2.2, life: len / sp + .1, c1: c.c1, c2: c.c2, k: 1.8, tilt: i ? .5 : -.5, inner: .6 }); if (a) { const q = { x: x0, z: z0 }; a.follow = q; fx.over(len / sp, u => { q.x = x0 + sx * (1 + u * len); q.z = z0 + cz * (1 + u * len); }); } }
  },
  // 용이 앞으로 굽이쳐 나간다
  dragonLine(B, f, len, e, { r = .55, life = 1, side = 0, y = 1.6, amp = 1.1, start = 0 } = {}) {
    const c = EL[e], x0 = f.x, z0 = f.z, sx = Math.sin(f.yaw), cz = Math.cos(f.yaw), g = B.world.ground(x0, z0); B.fx.serpent({ c1: c.c3, c2: c.c2, r, life, len: .55, path: (u, o) => { const d = start + u * len, s = Math.sin(u * 9 + side) * amp * (1 - u * .3) + Math.sin(side) * 1.2; o.set(x0 + sx * d + cz * s, g + y + Math.cos(u * 9 + side) * amp * .7 + Math.sin(u * Math.PI) * .6, z0 + cz * d - sx * s); } });
  },
  // 용이 휘감으며 하늘로 오른다
  dragonRise(B, x, z, e, { r = .6, life = 1.4, rad = 3, h = 14, ph = 0, turns = 2.2, delay = 0, follow } = {}) {
    const c = EL[e], go = () => { const g = B.world.ground(x, z); B.fx.serpent({ c1: c.c3, c2: c.c2, r, life, len: .6, path: (u, o) => { const a = ph + u * turns * TAU, q = rad * (1 - u * .55); o.set(x + Math.sin(a) * q, g + .5 + u * u * h, z + Math.cos(a) * q); } }); }; delay ? B.fx.after(delay, go) : go();
  },
  leaves(B, x, z, r, { c = ['#6ac048', '#a8d850', '#e0b040', '#d86a30'], n = 30, h = 4, life = 1, tex = 'flame_05', spin = 7 } = {}) {
    const fx = B.fx, y = B.world.ground(x, z); n = Math.ceil(n * fx.k); for (let i = 0; i < n; i++) { const a = rnd(TAU), d = r * rnd(.4, 1), yy = y + rnd(.2, h); fx.p('pn', tex, { x: x + Math.cos(a) * d, y: yy, z: z + Math.sin(a) * d, vx: -Math.sin(a) * spin * rnd(.7, 1.2), vy: rnd(.3, 2.6), vz: Math.cos(a) * spin * rnd(.7, 1.2), drag: .9, life: life * rnd(.6, 1), s0: rnd(.35, .75), s1: .2, c: c[i % c.length], vr: rnd(-12, 12), k: 1.1, fp: 4 }); }
  },
  crows(B, x, z, r, { n = 16, life = 1.2, gold = 0, s = .7 } = {}) { const g = B.world.ground(x, z); B.fx.birds({ n, life, s, c: gold ? '#ffb02a' : '#17111f', c2: gold ? '#fff0a0' : '#7a5ae0', k: gold ? 2 : 1, add: gold, path: (u, i, q, o) => { const a = q[2] + u * 7 * q[3], d = r * (.35 + .65 * Math.abs(Math.sin(q[2] * 3 + u * 5))); o.set(x + Math.sin(a) * d, g + 1.2 + q[1] * .9 + Math.sin(u * 9 + q[2]) * .8 + u * u * 3, z + Math.cos(a) * d); } }); },
  arrowRain(B, x, z, r, { n = 26, life = .9, c = '#ffc860', big = 0 } = {}) { const fx = B.fx, g = B.world.ground(x, z); n = Math.ceil(n * fx.k); for (let i = 0; i < n; i++) { const a = rnd(TAU), d = r * Math.sqrt(Math.random()), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, dl = rnd(life); fx.p('pa', 'trace_06', { x: X - 3, y: g + 18, z: Z - 3, vx: 8.5, vy: -51, vz: 8.5, st: .06, life: .35, s0: .5 + big, s1: .4 + big, c, k: 3, delay: dl, fp: 9 }); fx.after(dl + .34, () => { fx.ring(X, g, Z, 1 + big, c, { life: .25 }); fx.dust(X, g, Z, .5, 1); fx.spray(X, g + .2, Z, { c, n: 3, sp: 4, up: 5, s: .12, st: .04, life: .3, g: 14, k: 3 }); }); } },
  cast(B, f, e, r = 1.8) { const c = EL[e], y = B.world.ground(f.x, f.z); B.fx.ring(f.x, y, f.z, r, c.c2, { tex: 'magic_02', life: .6, k: 2, vr: 2, r0: .6 }); B.fx.pillar(f.x, y, f.z, { r: r * .5, h: 3.2, life: .45, c1: c.c1, c2: c.c2 }); },
  slash(B, f, r, { tilt = 0, ang = 3, rev = 0, y = 1.15, o = .2, k = 1.6, life = .27, pitch = 0, yaw = 0 } = {}) { const c = col(f); return B.fx.arc(f.x + Math.sin(f.yaw) * o, f.y + y * f.sc, f.z + Math.cos(f.yaw) * o, f.yaw + yaw, r, { ang, tilt, rev, c1: c.c1, c2: c.c2, k, life, pitch }); },
};
