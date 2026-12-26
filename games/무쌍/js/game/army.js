// 병사들: 생각(방장 기기에서만), 움직임, 맞고 날아가는 모습
import { TAU, clamp, wrap, angTo, rnd, lerp, damp } from '../core/util.js';
import { Crowd, ANIM } from '../gfx/crowd.js';
export const ST = { IDLE: 0, MOVE: 1, ATK: 2, HIT: 3, AIR: 4, DOWN: 5, UP: 6, DEAD: 7, FLEE: 8, STUN: 9, CHEER: 10 };
export const KIND = ['sword', 'spear', 'guard', 'archer'];
const SPEC = { sword: { hp: 120, atk: 6, spd: 5.4, r: 2, clip: 'slash', w: .55, d: 1.1 }, spear: { hp: 125, atk: 7, spd: 5.1, r: 2.9, clip: 'stab', w: .6, d: 1.2 }, guard: { hp: 260, atk: 9, spd: 4.4, r: 2.8, clip: 'stab', w: .7, d: 1.35 }, archer: { hp: 90, atk: 5, spd: 4.8, r: 13, clip: 'shoot', w: .7, d: 1.3 } };
// 병사의 공격 갈래(ak): 0 제자리, 1 달려들기, 2 화살 세 발, 3 대장의 땅 찍기. [타격 순간, 전체 길이]
const AK = [null, [.62, 1.2], [.8, 1.4], [.95, 1.7]], SIGHT = 25;
const CS = 2.6, GN = 128, OFF = GN * CS / 2;
export class Army {
  constructor(B, max) { this.B = B; this.max = max; this.L = Array.from({ length: max }, (_, id) => ({ id, on: false })); this.crowd = new Crowd(B.scene, max); this.head = new Int16Array(GN * GN); this.next = new Int16Array(max).fill(-1); this.head.fill(-1); this.groups = []; this.n = [0, 0]; }
  spec(s) { return SPEC[KIND[s.k]]; }
  tm(s, sp) { return AK[s.ak] || (sp.tm ||= [sp.w, sp.d]); }
  spawn(team, k, x, z, o = {}) {
    const s = o.slot !== undefined ? this.L[o.slot] : this.L.find(q => !q.on && !q.hold); if (!s) return null; const B = this.B, sp = SPEC[KIND[k]], cap = o.cap ? 1 : 0;
    Object.assign(s, { on: true, team, k, cap, f: team === B.allyTeam && !B.S.versus ? 'ally' : team === 0 ? 'ally' : B.S.army, x, z, y: B.world.ground(x, z), vx: 0, vy: 0, vz: 0, yaw: o.yaw ?? rnd(TAU), st: ST.IDLE, t: rnd(1), ct: rnd(2), hp: sp.hp * B.foeHp * (cap ? 8 : 1) * (team === 0 && !B.S.versus ? 1.6 : 1), sc: (cap ? 1.42 : 1) * rnd(.93, 1.05), think: rnd(.3), cd: rnd(1, 3), flash: 0, pitch: 0, roll: 0, rv: 0, tgt: null, home: o.home ?? -1, hx: o.hx ?? x, hz: o.hz ?? z, to: o.to || null, g: o.g ?? -1, ring: rnd(2.3, 5.4), side: Math.random() < .5 ? 1 : -1, stop: 0, pred: 0, tx: x, tz: z, die: 0, bounce: 0, wt: 0, armor: 0, ak: 0, wn: 0, tf: -1, ts: -1, want: undefined }); s.mhp = s.hp; s.KD = null; return s;
  }
  // 무리 부르기. form 이면 줄지어 선 대군단
  squad({ x, z, n = 12, team = 1, form = 0, to = null, home = -1, name = '', yaw, cap = form, r = 5, k }) {
    const g = { id: this.groups.length, n0: 0, form, name, team, x, z, leader: -1, state: form ? 'wait' : 'go', t: 0, to }; this.groups.push(g); const B = this.B; const near = B.nearHero(x, z); const a = yaw ?? (near ? Math.atan2(near.x - x, near.z - z) : 0), s = Math.sin(a), c = Math.cos(a), W = Math.ceil(Math.sqrt(n * 2.2));
    for (let i = 0; i < n; i++) { let px, pz, kk; if (form) { const row = Math.floor(i / W), col = i % W - (W - 1) / 2; px = x + c * col * 1.45 - s * row * 1.6; pz = z - s * col * 1.45 - c * row * 1.6; kk = row === 0 ? 2 : row < 3 ? 1 : row > 4 ? 3 : 0; } else { const q = Math.sqrt((i + .5) / n) * r, b = i * 2.4; px = x + Math.sin(b) * q; pz = z + Math.cos(b) * q; kk = [0, 0, 1, 0, 1, 3, 0, 2][i % 8]; } if (k !== undefined) kk = k; const m = this.spawn(team, kk, px, pz, { yaw: a, home, to, g: g.id }); if (m) { g.n0++; if (form) { m.wait = 1; m.hx = px; m.hz = pz; } else m.wait = 0; } }
    if (cap) { const m = this.spawn(team, 2, x + s * 2.4, z + c * 2.4, { yaw: a, home, to, g: g.id, cap: 1 }); if (m) { g.leader = m.id; g.n0++; m.wait = form ? 1 : 0; } } return g;
  }
  grid() { this.head.fill(-1); this.n[0] = this.n[1] = 0; for (const s of this.L) { if (!s.on || s.st === ST.DEAD) continue; this.n[s.team]++; const c = this.cell(s.x, s.z); this.next[s.id] = this.head[c]; this.head[c] = s.id; } }
  cell(x, z) { return clamp(Math.floor((z + OFF) / CS), 0, GN - 1) * GN + clamp(Math.floor((x + OFF) / CS), 0, GN - 1); }
  near(x, z, r, f) { const x0 = clamp(Math.floor((x - r + OFF) / CS), 0, GN - 1), x1 = clamp(Math.floor((x + r + OFF) / CS), 0, GN - 1), z0 = clamp(Math.floor((z - r + OFF) / CS), 0, GN - 1), z1 = clamp(Math.floor((z + r + OFF) / CS), 0, GN - 1); for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) for (let q = this.head[j * GN + i]; q >= 0; q = this.next[q]) if (f(this.L[q]) === false) return; }
  // 맞은 병사의 반응. dmg 는 이미 셈한 값
  react(s, dmg, kx, kz, u, stun, src) {
    if (!s.on || s.st === ST.DEAD) return false; s.hp -= dmg; s.flash = 1; s.wt = 0; if (s.wait) { s.wait = 0; const g = this.groups[s.g]; if (g) g.state = 'go'; } const dead = s.hp <= 0; if (s.cap && !dead) { s.vx = kx * .25; s.vz = kz * .25; if (u > 9 && Math.random() < .35) u = 7; else u = 0; if (!u && (s.st === ST.ATK && s.t < .5 || Math.random() < .5)) { return false; } }
    const kk = Math.hypot(kx, kz); s.stop = .045; if (dead || u > 1 || kk > 8) { s.st = ST.AIR; s.t = 0; s.bounce = 0; const j = s.y > this.B.world.ground(s.x, s.z) + .5; s.vy = Math.max(u, dead ? 5.5 : 3.6) * (j ? .8 : 1) * rnd(.85, 1.15); s.vx = kx * rnd(.8, 1.15) + (dead ? kx * .3 : 0); s.vz = kz * rnd(.8, 1.15) + (dead ? kz * .3 : 0); s.rv = rnd(4, 10) * (Math.random() < .5 ? -1 : 1) * (kk > 8 || dead ? 1 : .35); if (kk > .5) s.yaw = Math.atan2(-kx, -kz); s.die = dead ? 1 : 0; }
    else if (stun) { s.st = ST.STUN; s.t = 0; s.stT = stun; } else { s.st = ST.HIT; s.t = 0; s.vx = kx; s.vz = kz; if (kk > .5) s.yaw = Math.atan2(-kx, -kz); } return dead;
  }
  rout(g) { for (const s of this.L) if (s.on && s.g === g.id && s.st !== ST.DEAD) { s.st = ST.FLEE; s.t = 0; s.fl = rnd(4, 7); s.wait = 0; s.hp *= .4; } }
  think(s, dt) {
    const B = this.B, sp = SPEC[KIND[s.k]]; if ((s.think -= dt) > 0) return; s.think = rnd(.18, .34); if (s.st > ST.MOVE) return; const g = s.g >= 0 ? this.groups[s.g] : null;
    const hot = g && g.hot > B.t ? 1.45 : 1; let best = null, bd = (s.wait ? 19 : SIGHT * hot) ** 2; for (const f of B.fighters) { if (f.team === s.team || f.st === 'dead') continue; const d = (f.x - s.x) ** 2 + (f.z - s.z) ** 2; if (d < bd) { bd = d; best = f; } }
    if (best && g) g.hot = B.t + 5; if (s.wait) { if (best) { this.B.emit('charge', { g: s.g }); this.wake(g); } else { s.st = ST.IDLE; s.tgt = null; } return; }
    let foe = null; if (!best || bd > 25) { let fd = 49; this.near(s.x, s.z, 7, q => { if (q.team !== s.team && q.st !== ST.DEAD) { const d = (q.x - s.x) ** 2 + (q.z - s.z) ** 2; if (d < fd) { fd = d; foe = q; } } }); if (foe && (!best || fd < bd * .5)) { best = null; bd = fd; } else foe = null; }
    s.tf = best ? best.id : -1; s.ts = foe ? foe.id : -1; const T = best || foe;
    if (T) { const d = Math.sqrt(bd); s.want = Math.atan2(T.x - s.x, T.z - s.z); const melee = s.k !== 3, R = sp.r * (s.cap ? 1.3 : 1); s.cd -= .26; const slam = s.cap && d < 5 && Math.random() < .4, lunge = melee && !s.cap && d > R * .8 && d < R + 3 && Math.random() < .6;
      if ((d < R || slam || lunge) && s.cd <= 0 && (best ? this.token(best, s) : true)) { s.st = ST.ATK; s.t = 0; s.yaw = s.want; s.did = 0; s.wn = 0; s.ak = slam ? 3 : lunge ? 1 : !melee && best && Math.random() < .3 ? 2 : 0; s.cd = rnd(1, 2.8) * (best && s.team === 1 ? B.calm : 1.1); return; }
      const ring = melee ? (best ? (s.cd < .5 ? R * .75 : s.ring) : R * .8) : 10; if (Math.random() < .07) { s.side = -s.side; s.ring = rnd(2.2, 4.8); } const a = s.want + s.side * (d > ring ? 1.25 : 1.75); if (d > ring + .5) { s.tx = s.x + Math.sin(s.want) * (d - ring); s.tz = s.z + Math.cos(s.want) * (d - ring); s.st = ST.MOVE; s.run = d > 5 ? 1.12 : .8; } else if (d < ring - 1.2) { s.tx = s.x - Math.sin(s.want) * 2; s.tz = s.z - Math.cos(s.want) * 2; s.st = ST.MOVE; s.run = .5; s.back = 1; } else if (Math.random() < .88) { s.tx = s.x + Math.sin(a) * 2.4; s.tz = s.z + Math.cos(a) * 2.4; s.st = ST.MOVE; s.run = .55; } else { s.st = ST.IDLE; s.yaw = s.want; } return; }
    // 싸울 상대가 없으면 갈 곳으로
    let P = null; if (s.to === 'hero') P = B.nearHero(s.x, s.z); else if (s.to) P = B.point(s.to, s.team, s); if (P) { const d = Math.hypot(P.x - s.x, P.z - s.z); if (d > 7) { const w = B.route(s, P); s.tx = w.x + rnd(-2, 2); s.tz = w.z + rnd(-2, 2); s.st = ST.MOVE; s.run = 1; return; } }
    else { const d = Math.hypot(s.hx - s.x, s.hz - s.z); if (d > 3) { s.tx = s.hx; s.tz = s.hz; s.st = ST.MOVE; s.run = .7; return; } } if (Math.random() < .09) { const c = P || { x: s.hx, z: s.hz }; s.tx = c.x + rnd(-5, 5); s.tz = c.z + rnd(-5, 5); s.want = undefined; s.st = ST.MOVE; s.run = .38; return; } if (s.st !== ST.MOVE) s.st = ST.IDLE; // 싸울 일이 없으면 둘레를 거닌다
  }
  wake(g) { if (!g || g.state === 'go') return; g.state = 'go'; g.hot = this.B.t + 8; for (const s of this.L) if (s.on && s.g === g.id) { s.wait = 0; s.to ||= 'hero'; s.think = rnd(.5); } }
  token(f, s) { const n = f.tok || 0; if (n >= this.B.maxTok) return false; f.tok = n + 1; if (n === 0) f.tokT = 1.5 / this.B.maxTok; return true; }
  update(dt, host) {
    const B = this.B, W = B.world; this.grid(); for (const f of B.fighters) if (f.tok) { f.tokT -= dt; if (f.tokT <= 0) { f.tok--; f.tokT = 1.5 / B.maxTok; } }
    for (const s of this.L) {
      if (!s.on) continue; s.flash = Math.max(0, s.flash - dt * 7); if (s.stop > 0) { s.stop -= dt; continue; } s.t += dt; s.ct += dt; if (s.pred > 0) s.pred -= dt; const sp = SPEC[KIND[s.k]], gy = W.ground(s.x, s.z);
      if (s.st === ST.AIR) {
        s.vy -= 25 * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt; W.bound(s, .4); s.pitch = clamp(s.pitch + s.rv * dt, -40, 40); if (s.y <= gy && s.vy < 0) { s.y = gy; if (s.bounce < 1 && s.vy < -7) { s.bounce++; s.vy *= -.34; s.vx *= .5; s.vz *= .5; s.rv *= .4; if (B.fx.k > .5 && Math.random() < .35) B.fx.dust(s.x, gy, s.z, .5, 1); } else { s.pitch = s.roll = 0; s.vx *= .3; s.vz *= .3; s.t = 0; if (s.die) { s.st = ST.DEAD; } else s.st = ST.DOWN; } } continue;
      }
      if (s.st === ST.DEAD) { s.x += s.vx * dt; s.z += s.vz * dt; s.vx *= .9; s.vz *= .9; if (s.t > .95) { s.on = false; } continue; }
      if (s.st === ST.DOWN) { s.x += s.vx * dt; s.z += s.vz * dt; s.vx *= .88; s.vz *= .88; s.y = gy; if (s.t > .75) { s.st = ST.UP; s.t = 0; } continue; }
      if (s.st === ST.UP) { s.y = gy; if (s.t > .75) { s.st = ST.IDLE; s.t = 0; } continue; }
      if (s.st === ST.HIT) { const q = Math.exp(-6 * dt); s.x += s.vx * dt; s.z += s.vz * dt; s.vx *= q; s.vz *= q; s.y = gy; if (s.t > .42) { s.st = ST.IDLE; s.t = 0; s.cd = Math.max(s.cd, .5); } W.collide(s, .4); continue; }
      if (s.st === ST.STUN) { s.y = gy; if (s.t > (s.stT || 2)) { s.st = ST.IDLE; } continue; }
      if (s.st === ST.ATK) { const [w, d] = this.tm(s, sp); if (s.ak === 3 && !s.wn) { s.wn = 1; B.warnAt(s.x + Math.sin(s.yaw) * 1.6, s.z + Math.cos(s.yaw) * 1.6, 4, w); } if (s.ak === 1 && s.t > .16 && s.t < w) { s.x += Math.sin(s.yaw) * 6.6 * dt; s.z += Math.cos(s.yaw) * 6.6 * dt; W.collide(s, .42); } s.y = W.ground(s.x, s.z); if (!s.did && s.t >= w) { s.did = 1; this.strike(s, sp, host); } if (s.t > d) { s.st = ST.IDLE; s.t = 0; s.ak = 0; } continue; }
      if (host) { if (s.st === ST.FLEE) { const h = B.nearHero(s.x, s.z); if (h) { const a = Math.atan2(s.x - h.x, s.z - h.z) + Math.sin(s.id) * .6; s.tx = s.x + Math.sin(a) * 4; s.tz = s.z + Math.cos(a) * 4; } s.run = 1.25; if (s.t > s.fl) { s.st = ST.IDLE; } } else this.think(s, dt); }
      else if (s.pred <= 0) { // 손님 기기: 방장이 보낸 자리로 부드럽게
        const dx = s.nx - s.x, dz = s.nz - s.z, d = Math.hypot(dx, dz); if (d > 6) { s.x = s.nx; s.z = s.nz; } else { const k = 1 - Math.exp(-9 * dt); s.x += dx * k; s.z += dz * k; } s.yaw += wrap(s.nyaw - s.yaw) * (1 - Math.exp(-10 * dt)); s.y = W.ground(s.x, s.z); s.sp = damp(s.sp || 0, d * 9, 8, dt); continue; }
      if (s.st === ST.MOVE || s.st === ST.FLEE) {
        const dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz), v = sp.spd * (s.run || 1) * (W.inWater(s.x, s.z) ? .55 : 1); if (d < .25) { if (s.st === ST.MOVE) s.st = ST.IDLE; s.vx = s.vz = 0; } else { const q = 1 - Math.exp(-8 * dt); s.vx += (dx / d * v - s.vx) * q; s.vz += (dz / d * v - s.vz) * q; const ya = s.back ? Math.atan2(-dx, -dz) : (s.run < .6 && s.want !== undefined ? s.want : Math.atan2(dx, dz)); s.yaw = angTo(s.yaw, ya, 9 * dt); } s.back = 0; s.x += s.vx * dt; s.z += s.vz * dt;
      } else { s.vx = s.vz = 0; if (s.want !== undefined && (s.tf >= 0 || s.ts >= 0)) s.yaw = angTo(s.yaw, s.want, 6 * dt); }
      if (!s.wait) { let px = 0, pz = 0, n = 0; for (let q = this.head[this.cell(s.x, s.z)]; q >= 0 && n < 9; q = this.next[q]) { if (q === s.id) continue; const o = this.L[q]; const dx = s.x - o.x, dz = s.z - o.z, d = dx * dx + dz * dz; n++; if (d < 1.1 && d > .0001) { const l = Math.sqrt(d), k = (1.05 - l) / l; if (k > 0) { px += dx * k; pz += dz * k; } } } s.x += clamp(px, -.5, .5) * dt * 7; s.z += clamp(pz, -.5, .5) * dt * 7; W.collide(s, .42); } s.y = W.ground(s.x, s.z); s.sp = Math.hypot(s.vx, s.vz);
    }
  }
  // 병사의 공격: 장수에 대한 판정은 그 장수 주인의 기기가 한다
  strike(s, sp, host) {
    const B = this.B, sx = Math.sin(s.yaw), cz = Math.cos(s.yaw), R = sp.r * (s.cap ? 1.4 : 1) + .5, atk = sp.atk * B.foeAtk * (s.cap ? 2.4 : 1); if (s.ak === 3) { this.slam(s, atk, host); return; } if (s.k === 3) { B.arrow(s, atk); if (s.ak === 2) { B.arrow(s, atk, .2); B.arrow(s, atk, -.2); } return; }
    for (const f of B.fighters) { if (f.team === s.team || f.st === 'dead' || !B.mine(f)) continue; const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz); if (d < R && (dx * sx + dz * cz) / (d || 1) > .55 && f.lift0 < 1.4) f.hurt({ dmg: atk, k: s.cap ? 7 : 1.5, u: s.cap ? 3 : 0, b: 1, dx: dx / (d || 1), dz: dz / (d || 1), src: s, mob: 1 }); }
    if (host) { let hit = 0; this.near(s.x + sx * 1.3, s.z + cz * 1.3, 1.6, q => { if (q.team !== s.team && q.st !== ST.DEAD && q.st !== ST.AIR) { this.react(q, atk * 2.1, sx * 2.5, cz * 2.5, 0, 0, null); return ++hit < 2; } }); }
  }
  // 대장의 땅 찍기: 붉은 동그라미가 뜬 자리를 내려친다
  slam(s, atk, host) {
    const B = this.B, x = s.x + Math.sin(s.yaw) * 1.6, z = s.z + Math.cos(s.yaw) * 1.6, y = B.world.ground(x, z); B.fx.ring(x, y, z, 4.4, '#ff8a4a', { life: .4, k: 1.6 }); B.fx.crack(x, y, z, 6, 1); B.fx.dust(x, y, z, 1.8, 8); B.fx.debris(x, y, z, 6, .35); B.sfx('rock1', s, { v: .8 }); B.shake(x, z, .25);
    for (const f of B.fighters) { if (f.team === s.team || f.st === 'dead' || !B.mine(f)) continue; const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz) || 1; if (d < 4.2 && f.lift0 < 1.6) f.hurt({ dmg: atk * 1.5, k: 9, u: 6, b: 4, dx: dx / d, dz: dz / d, src: s }); }
    if (host) this.near(x, z, 4, q => { if (q.team !== s.team && q.st !== ST.DEAD && q.st !== ST.AIR) { const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz) || 1; if (d < 4) this.react(q, atk * 3, dx / d * 7, dz / d * 7, 6, 0, null); } });
  }
  draw(cam, dt) {
    const C = this.crowd; C.begin(); const e = cam.matrixWorld.elements, fx = -e[8], fz = -e[10], px = e[12], py = e[13], pz = e[14], lim = Math.cos(cam.fov * Math.PI / 180 * Math.max(1, cam.aspect) * .5 + .32), fy = -e[9]; const fl = Math.hypot(fx, fz) || 1; const A = ANIM;
    for (const s of this.L) {
      if (!s.on) continue; const dx = s.x - px, dz = s.z - pz, d = Math.hypot(dx, dz); if (d > 5 && (dx * fx + dz * fz) / (d * fl) < lim) continue; if (d > 105) continue;
      let c, t = s.ct, fade = 0, pitch = s.pitch, y = s.y; const sp = SPEC[KIND[s.k]];
      switch (s.st) { case ST.MOVE: case ST.FLEE: c = s.sp > 3 ? 'run' : 'walk'; t = s.ct * clamp((s.sp || 2) / (s.sp > 3 ? 4.6 : 2), .5, 1.6); break; case ST.ATK: { c = sp.clip; const I = { slash: .43, stab: .5, shoot: .35 }[c], D = A[c].dur; const [w, d1] = this.tm(s, sp); t = s.t < w ? I * Math.pow(s.t / w, 1.7) : I + (s.t - w) / (d1 - w) * (D - I) * .8; break; } case ST.HIT: c = s.id % 2 ? 'hit' : 'hit2'; t = s.t * 1.5; break; case ST.AIR: c = 'air'; y += .1; break; case ST.DOWN: c = 'down'; break; case ST.DEAD: c = 'down'; fade = clamp((s.t - .3) / .6); break; case ST.UP: c = 'up'; t = s.t / .75 * A.up.dur; break; case ST.STUN: c = 'hit'; t = .2 + Math.sin(s.ct * 5) * .08; pitch = Math.sin(s.ct * 4) * .08; break; case ST.CHEER: c = 'cheer'; break; default: c = !this.B.host && s.sp > .8 ? (s.sp > 3 ? 'run' : 'walk') : s.k === 2 && s.wait ? 'block' : 'idle'; }
      const cz = Math.hypot(d, s.y + 1 - py); if (cz < 7.6) fade = Math.max(fade, clamp((7.6 - cz) / 2.6) * .94); const K = s.KD ||= C.kind(s.f, KIND[s.k]); C.add(K, s.x, y, s.z, s.yaw, s.sc * .92, c, t, pitch, s.roll, s.flash * .32, fade);
    } C.end();
  }
}
