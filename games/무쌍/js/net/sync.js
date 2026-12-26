// 전투를 여러 기기에서 똑같이 보이게 맞추는 곳
// 방장: 병사·적장·사건을 셈하고 0.08초마다 모두의 상태를 보낸다 / 손님: 내 장수의 상태와 맞힌 결과를 보낸다
// 맞았는지는 언제나 '맞는 사람'의 기기가 정하므로 회피와 받아치기가 지연 없이 먹힌다
import { clamp } from '../core/util.js';
import { ST } from '../game/army.js';
const FS = ['free', 'mv', 'hit', 'air', 'down', 'up', 'dodge', 'guard', 'stun', 'dead', 'enter'], NAN = 1e9;
export class Sync {
  constructor(room) { this.r = room; this.t = 0; this.hs = []; this.hf = []; this.ht = 0; this.B = null; }
  bind(B) { this.B = B; this.host = B.host; }
  f(pid) { return this.B.fighters.find(f => f.pid === pid); }
  hitS(id, d, kx, kz, u, st) { this.hs.push([id, Math.round(d), +kx.toFixed(1), +kz.toFixed(1), +u.toFixed(1), st]); }
  hitF(id, o) { this.hf.push([id, { dmg: Math.round(o.dmg || 0), k: o.k, u: o.u, b: o.b, dx: +(o.dx || 0).toFixed(2), dz: +(o.dz || 0).toFixed(2), red: o.red, stun: o.stun, exec: o.exec, parry: o.parry }]); }
  move(f, key) { this.r.send({ t: 'm', id: f.id, k: key, x: +f.x.toFixed(2), z: +f.z.toFixed(2), y: +f.yaw.toFixed(3) }); }
  event(ev, d) { if (ev === 'bgm') this.bgm = d.n; if (this.host) this.r.send({ t: 'e', ev, d }); } fell(src) { this.r.send({ t: 'fell', src }); } pick(id) { this.r.send({ t: 'pick', id }); }
  // 뒤늦게 들어온 사람에게 지금까지의 상황을 한꺼번에 알려 준다
  full(u) { const B = this.B, e = (ev, d) => this.r.to(u, { t: 'e', ev, d: { ...d, q: 1 } }); e('bgm', { n: this.bgm || B.S.bgm }); for (const b of B.bases) { e('base', { i: b.i, team: b.team }); if (b.lock) e('lock', { n: b.name, v: b.locked }); } for (const f of B.fighters) if (f.kind === 'officer' && !f.dead) e('officer', { h: f.hid, id: f.id, x: f.x, z: f.z, boss: f.boss, team: f.team, to: null, home: f.home }); for (const i of B.items) if (!i.got && !i.dead) e('item', { id: i.id, k: i.k, x: i.x, z: i.z }); if (B.goal) e('goal', { x: B.goal.x, at: B.goal.at }); if (B.S.endless) e('wave', { w: B.dir.wave }); }
  update(dt) {
    this.ht += dt; this.t += dt; if (!this.host) { if (this.ht > .05 && (this.hs.length || this.hf.length)) { this.ht = 0; this.r.send({ t: 'h', s: this.hs, f: this.hf }); this.hs = []; this.hf = []; } if (this.t > .066) { this.t = 0; const m = this.B.me; this.r.fast({ t: 's', x: +m.x.toFixed(2), z: +m.z.toFixed(2), y: +m.yaw.toFixed(2), s: FS.indexOf(m.st), h: Math.round(m.hp), r: m.rageT > 0 ? 1 : 0, u: Math.round(m.mus) }); } return; } if (this.t > .08) { this.t = 0; this.r.fast(this.snap()); }
  }
  snap() {
    const B = this.B, L = B.army.L.filter(s => s.on), F = B.fighters, b = new ArrayBuffer(24 + B.bases.length + F.length * 24 + L.length * 9), v = new DataView(b); let o = 0; const u8 = n => { v.setUint8(o, clamp(Math.round(n), 0, 255)); o++; }, i16 = n => { v.setInt16(o, clamp(Math.round(n), -32768, 32767)); o += 2; }, u16 = n => { v.setUint16(o, clamp(Math.round(n), 0, 65535)); o += 2; };
    u8(1); u16(B.ko); u8(B.morale[0]); u16(B.score[0]); u16(B.score[1]); u16(B.dir.t); u8(B.bases.length); u8(F.length); u16(L.length); for (const q of B.bases) u8(clamp(q.hp, 0, 100) + (q.team ? 128 : 0)); for (const f of F) { u16(f.id); i16(f.x * 100); i16(f.z * 100); i16(f.yaw % (Math.PI * 2) * 1000); u16(f.hp / 1.0); u16(f.mhp); u8(f.gd / f.gmx * 100); u8(FS.indexOf(f.st)); u8(f.mus); u16(f.ko); u8(f.off); u8(f.rageT > 0 ? 1 : 0); }
    for (const s of L) { u16(s.id | s.cap << 10 | s.team << 11 | s.k << 12); i16(s.x * 100); i16(s.z * 100); u8(((s.yaw / (Math.PI * 2)) % 1 + 1) % 1 * 255); u8(s.st | (s.die ? 32 : 0) | s.ak << 6); u8(Math.max(0, s.hp / s.mhp) * 200); } return b.slice(0, o);
  }
  recv(pid, m) {
    const B = this.B; if (!B) return; if (m instanceof ArrayBuffer || ArrayBuffer.isView(m)) { this.at = performance.now(); this.apply(m instanceof ArrayBuffer ? new DataView(m) : new DataView(m.buffer, m.byteOffset, m.byteLength)); return; }
    switch (m.t) {
      case 'e': B.dir.handle(m.ev, m.d); break;
      case 'm': { const f = this.host ? this.f(pid) : B.byId(m.id); if (!f || f.own === 'me' || (this.host && f.id !== m.id)) break; if (this.host) this.r.send(m, pid); if (f.dead) break; f.nx = m.x; f.nz = m.z; if (Math.hypot(f.x - m.x, f.z - m.z) > 4) { f.x = m.x; f.z = m.z; } if (m.k === 'dodge') { f.yaw = m.y; f.st = 'dodge'; f.t = 0; f.mv = null; f.actor.spin = 0; f.actor.play('Dodge_Forward', { loop: false, dur: .36, fade: .04 }); } else if (m.k === 'rage') { f.rageT = 14; B.rageOn(f); } else f.start(m.k, { remote: 1, yaw: m.y }); break; }
      case 's': { const f = this.f(pid); if (!f) break; f.nx = m.x; f.nz = m.z; f.nyaw = m.y; f.hp = m.h; f.mus = m.u; if (!m.r) f.rageT = Math.min(f.rageT, 0); this.state(f, FS[m.s]); break; }
      case 'h': { const f = this.f(pid); if (!f) break; for (const [id, d, kx, kz, u, st] of m.s) { const q = B.army.L[id]; if (!q?.on || q.st === ST.DEAD || (q.st === ST.AIR && q.die) || q.team === f.team) continue; if (B.army.react(q, Math.min(d, 9999), kx, kz, u, st, f)) { f.rage = Math.min(100, f.rage + .38); B.addKO(f, q); } } for (const [id, o] of m.f) { const t = B.byId(id); if (!t || t.pid || t.dead) continue; if (o.parry) { B.parry(f, t); continue; } B.hurtF(t, { ...o, src: f }, f); } break; }
      case 'fell': { const f = this.f(pid); if (f && !f.dead) f.die({ src: B.byId(m.src) }); break; } case 'pick': B.emit('itemx', { id: m.id }); break;
    }
  }
  state(f, s) { f.rst = s; if (f.st === s || f.own !== 'net') return; if (s === 'dead') { if (!f.dead && f.inv <= 0 && f.pid && !this.host) { f.hp = 0; f.die(); } return; } if (f.dead) return; if (s === 'stun') f.break1(); else if (f.st === 'stun') { f.st = 'free'; f.gd = f.gmx; } else if (s === 'air' && f.st !== 'down' && f.st !== 'up') { f.st = 'air'; f.t = 0; f.mv = null; f.vy = 8; f.y += .1; f.actor.spin = 0; f.actor.play('Jump_Idle', { fade: .08 }); } else if (s === 'guard' && (f.st === 'free')) { f.st = 'guard'; f.t = 0; } else if (f.st === 'guard') f.st = 'free'; else if (s === 'hit' && f.st !== 'air' && f.st !== 'down') { f.st = 'hit'; f.t = 0; f.hT = .3; f.mv = null; f.actor.spin = 0; f.actor.play('Hit_A', { loop: false, dur: .4, fade: .04 }); } else if (s === 'free' && f.st === 'mv' && f.mv && f.mt > f.mv.c) { f.st = 'free'; f.mv = null; f.actor.spin = 0; } }
  apply(v) {
    const B = this.B, A = B.army; let o = 1; const u8 = () => v.getUint8(o++), i16 = () => { const n = v.getInt16(o); o += 2; return n; }, u16 = () => { const n = v.getUint16(o); o += 2; return n; }; B.ko = u16(); const mo = u8(); B.morale[0] = mo; B.morale[1] = 100 - mo; B.score[0] = u16(); B.score[1] = u16(); B.dir.t = u16(); const nb = u8(), nf = u8(), ns = u16(); for (let i = 0; i < nb; i++) { const q = u8(); B.bases[i].hp = q & 127; }
    for (let i = 0; i < nf; i++) { const id = u16(), x = i16() / 100, z = i16() / 100, y = i16() / 1000, hp = u16(), mhp = u16(), gd = u8(), st = FS[u8()], mus = u8(), ko = u16(), off = u8(), rg = u8(); const f = B.byId(id); if (!f) continue; f.ko = ko; f.off = off; if (f.own === 'me') { f.rage = Math.min(100, Math.max(f.rage, (ko * .38) - (f.rgUse || 0))); continue; } f.nx = x; f.nz = z; f.nyaw = y; f.hp = hp; f.mhp = mhp; f.gd = gd / 100 * f.gmx; f.mus = mus; if (f.dead && st !== 'dead' && hp > 0 && f.t > 2.5) f.revive(x, z); if (!rg) f.rageT = Math.min(0, f.rageT); this.state(f, st); }
    for (const s of A.L) s.seen = 0; for (let i = 0; i < ns; i++) { const h = u16(), x = i16() / 100, z = i16() / 100, yaw = u8() / 255 * Math.PI * 2, st = u8(), hp = u8() / 200, id = h & 1023; let s = A.L[id]; if (!s) continue; const cap = h >> 10 & 1, team = h >> 11 & 1, k = h >> 12 & 3, s0 = st & 31, die = st & 32, ak = st >> 6; if (!s.on || s.team !== team || s.k !== k || s.cap !== cap) { if (s0 === ST.DEAD) continue; s = A.spawn(team, k, x, z, { slot: id, cap, yaw }); s.sp = 0; } s.seen = 1; s.nx = x; s.nz = z; s.nyaw = yaw; s.hp = hp * s.mhp; if (s.st === ST.DEAD || (s.st === ST.AIR && s.pred > 0)) continue; if (die || s0 === ST.DEAD) { if (!(s.st === ST.AIR && s.die)) { if (s.st === ST.AIR) s.die = 1; else { s.hp = 1; A.react(s, 99, (x - s.x) * 3, (z - s.z) * 3, 6, 0); } } continue; } if (s.pred > 0) continue;
      if (s.st !== s0) { if (s0 === ST.AIR) { if (s.st !== ST.DOWN) A.react(s, 0, (x - s.x) * 3, (z - s.z) * 3, 6, 0); } else if (s.st !== ST.AIR || s0 !== ST.DOWN) { s.st = s0; s.t = 0; s.did = 0; s.wn = 0; s.ak = ak; if (s0 === ST.ATK) s.yaw = yaw; s.pitch = 0; s.stT = 9; } } }
    for (const s of A.L) if (s.on && !s.seen && s.st !== ST.DEAD) { if (s.st === ST.AIR && s.die) continue; if (s.pred > 0) continue; s.on = false; }
  }
}
