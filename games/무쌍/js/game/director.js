// 전장의 흐름: 사건, 거점, 사기, 승패. 방장(또는 혼자 할 때)의 기기에서만 판단하고 결과를 emit 으로 알린다
// 전장 사건(js/data/stages.js 의 script)에서 쓰는 기능
//  D.goal(글, 자리|적장이름)  D.say(장수, 글)  D.officer(이름,{x,z,boss,to})  D.squad({x,z,n,form,to,name})  D.allies({x,z,n,to})
//  D.taken(거점)  D.dead(적장)  D.near(x,z,거리)  D.lock(거점,1|0)  D.morale(수)  D.bgm(곡)  D.win()  D.lose()  D.ko  D.t
//  D.count 빼앗은 거점 수  D.need(수, 글) 거점을 몇 곳 빼앗으라는 목표  D.elite(이름|null,{x,z,to}) 정예  D.ambush(글,{x,z,n}) 매복
import { Fighter } from './fighter.js';
import { Brain } from './ai.js';
import { ST } from './army.js';
import { E } from '../gfx/elements.js';
import { OFFICERS, HEROES } from '../data/heroes.js';
import { Au } from '../core/audio.js';
import { rnd, pick, clamp, dist, ja, TAU } from '../core/util.js';
const S0 = D => D.S.versus;
const GAIN = { camp: '병영 · 아군이 계속 나온다', supply: '보급소 · 체력이 조금씩 찬다', arms: '무기고 · 공격력이 오른다' };
export class Director {
  constructor(B) { this.B = B; this.S = B.S; this.done = new Set(); this.fell = new Set(); this.t = 0; this.tick = 0; this.iid = 1; this.wave = 0; this.waveT = 3; this.limit = 360; this.goalV = 1500; }
  get ko() { return this.B.ko; }
  start() {
    const B = this.B, S = this.S; this.B.emit('bgm', { n: S.bgm }); for (const b of B.bases) { if (b.lock && !S.versus) this.lock(b.name, 1); b.on = 0; b.ed = 0; if (S.versus) this.fill(b, 12); } this.have0 = B.bases.filter(b => b.team === 0).length; this.raidT = 34; this.campT = 20; if (!S.versus && !S.endless && !S.hold) B.army.squad({ x: S.start[0], z: S.start[1] - 8, n: 16, team: 0, to: 'enemy' });
    (S.intro || []).forEach(([w, x], i) => B.fx.after(1.2 + i * 3.4, () => B.emit('say', { w, x }))); this.run();
  }
  fill(b, n) { this.B.army.squad({ x: b.x, z: b.z, n, team: b.team, r: b.r * .72, home: b.i, cap: 0 }); }
  // ── 사건에서 부르는 것들
  get count() { return this.B.bases.filter(b => b.team === 0).length - this.have0; }
  need(n, x) { this.nd = { n, x }; this.goal(`${x} (${Math.max(0, this.count)}/${n})`, () => this.enemyBase()); }
  elite(h, o = {}) { if (this.B.fighters.filter(f => f.elite && !f.dead).length > 7) return; const L = this.S.elite || ['e_lance', 'e_axe', 'e_dual', 'e_bow', 'e_guard', 'e_mage']; return this.officer(h || pick(L), o); }
  ambush(x, o) { this.B.emit('big', { x: '매복이다!', s: x }); const n = Math.ceil(o.n / 4); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6; this.squad({ x: o.x + Math.sin(a) * 15, z: o.z + Math.cos(a) * 15, n, to: 'hero', cap: 0 }); } this.elite(o.h, { x: o.x, z: o.z - 14, to: 'hero' }); }
  goal(x, at) { if (!x.includes('(')) this.nd = null; this.gAt = at; this.B.emit('goal', { x, at: typeof at === 'function' ? null : at }); this.gFn = typeof at === 'function' ? at : null; }
  say(w, x) { this.B.emit('say', { w, x }); }
  officer(h, o = {}) { const B = this.B; if (B.nid >= 200 && B.nid < 1000) B.nid = 1000; const id = B.nid++; this.B.emit('officer', { h, id, x: o.x || 0, z: o.z || 0, boss: o.boss || 0, to: o.to || null, team: o.team ?? 1, home: o.home ?? -1 }); return id; }
  squad(o) { const B = this.B, free = B.army.L.filter(s => !s.on).length; const n = Math.min(Math.round(o.n * (B.q.crowd > .9 ? 1 : .8)), free - 6); if (n < 4) return; const g = B.army.squad({ ...o, n }); if (o.form && o.name) B.emit('large', { g: g.id, n: o.name, m: g.n0, x: o.x, z: o.z, l: g.leader }); return g; }
  allies(o) { this.B.army.squad({ ...o, team: 0 }); this.B.emit('toast', { x: '아군 원군이 도착했다!' }); }
  taken(n) { return this.B.bases.find(b => b.name === n)?.team === 0; }
  dead(h) { return this.fell.has(h); }
  near(x, z, r) { return this.B.heroes(0).some(f => !f.dead && Math.hypot(f.x - x, f.z - z) < r); }
  enemyBase() { const B = this.B, m = B.me; let b = null, d = 1e9; for (const q of B.bases) if (q.team !== (m?.team || 0) && !q.locked) { const e = m ? dist(m, q) : 0; if (e < d) { d = e; b = q; } } return b; }
  lock(n, v) { this.B.emit('lock', { n, v }); }
  morale(v) { const m = this.B.morale; m[0] = clamp(m[0] + v, 5, 100); m[1] = clamp(m[1] - v, 5, 100); }
  bgm(n) { this.B.emit('bgm', { n }); }
  win() { if (!this.B.over) this.B.emit('end', { win: 0 }); } lose() { if (!this.B.over) this.B.emit('end', { win: 1 }); }
  run() { this.S.script.forEach((s, i) => { if (!this.done.has(i) && (!s.when || s.when(this))) { this.done.add(i); s.do(this); } }); }
  // ── 쓰러뜨렸을 때
  onKill(q, f) {
    const B = this.B; if (q.home >= 0 || true) for (const b of B.bases) if (b.team === q.team && !b.locked && Math.hypot(b.x - q.x, b.z - q.z) < b.r * 1.45) { b.hp -= 100 / (this.S.versus ? 34 : 88) * (q.cap ? 4 : 1); if (b.hp < 50 && !b.capd && !this.S.versus && b.style !== 'open') { b.capd = 1; const m = B.army.spawn(b.team, 2, b.x, b.z, { cap: 1, home: b.i }); if (m) B.emit('toast', { x: '거점 대장 등장! 쓰러뜨리면 거점이 크게 흔들린다' }); } if (b.hp <= 0) this.capture(b, f.team, f); }
    if (q.cap) { if (q.g >= 0) { const g = B.army.groups[q.g]; if (g.form && !g.rout) { g.rout = 1; B.army.rout(g); this.morale(q.team ? 8 : -8); B.emit('rout', { g: g.id, n: g.name }); } } this.drop(pick(['meat', 'wine', 'medal']), q.x, q.z); } else if (Math.random() < .012) this.drop(pick(['meat', 'meat', 'wine']), q.x, q.z);
    this.morale((q.team ? 1 : -1) * .04); if (f.team === 0 && B.ko % 100 === 0) B.emit('koN', { n: B.ko });
  }
  drop(k, x, z) { this.B.emit('item', { id: this.iid++, k, x, z }); }
  capture(b, team, f) { b.team = team; b.hp = 100; b.capd = 0; b.sp = 9; b.ed = 0; b.on = 1; for (const q of this.B.fighters) if (q.elite && q.home === b.i) { q.home = -1; q.to = 'hero'; } this.B.emit('base', { i: b.i, team, by: f?.pname || f?.n || '' }); this.morale(team === 0 ? 12 : -12); if (this.S.versus) { this.B.score[team] += 40; } if (b.style !== 'open') this.drop('all', b.x, b.z + 3); this.fill(b, 10); if (this.nd) { if (this.count >= this.nd.n) this.nd = null; else this.need(this.nd.n, this.nd.x); } if (!this.S.versus && team === 0) { this.raidT = Math.min(this.raidT, 14); if (b.kind === 'camp') this.allies({ x: b.x, z: b.z, n: 14, to: 'enemy' }); } }
  onFall(f, src) {
    const B = this.B, by = src?.id !== undefined && src?.kind ? src : null; if (f.elite) { this.morale(f.team ? 5 : -5); B.emit('fall', { id: f.id, h: f.hid, e: 1, by: by ? (by.pname || by.n) : '아군', me: by?.id ?? -1 }); this.drop(pick(['meat', 'wine', 'medal']), f.x, f.z); const b = B.bases[f.home]; if (b && b.team === f.team && !b.locked && !S0(this)) { b.ed = 1; b.hp -= 26; if (b.hp <= 0) this.capture(b, 1 - b.team, by); } return; } if (f.kind === 'officer') { this.fell.add(f.hid); if (by?.kind === 'hero') by.off++; this.morale(f.team ? 18 : -18); B.emit('fall', { id: f.id, h: f.hid, by: by ? (by.pname || by.n) : '아군', me: by?.id ?? -1 }); this.drop(f.boss ? 'all' : pick(['meat', 'wine']), f.x + 1, f.z); this.drop('medal', f.x - 1, f.z); if (this.S.endless) this.fell.delete(f.hid); return; }
    if (this.S.versus) { B.score[1 - f.team] += 60; f.respawn = 5; B.emit('ko', { a: by ? (by.pname || by.n) : '병사', b: f.pname || f.n, t: 1 - f.team }); return; }
    this.morale(-15); f.respawn = 7; B.emit('ko', { a: by ? by.n : '적병', b: f.pname || f.n, t: 1 }); if (B.solo && f.own === 'me') { B.lives--; if (B.lives <= 0) { B.fx.after(1.6, () => this.lose()); f.respawn = 0; } else f.respawn = 3; } else if (!B.solo && B.heroes(0).every(h => h.dead)) { B.fx.after(1.5, () => { if (B.heroes(0).every(h => h.dead)) this.lose(); }); }
  }
  // ── 매 순간
  update(dt) {
    const B = this.B; if (this.S.versus && !B.over) { (this.vg = (this.vg || 0) - dt) <= 0 && (this.vg = .5, B.goal = { x: '거점을 빼앗고 상대 장수를 쓰러뜨려라', at: this.enemyBase() }, B.ui?.goalSet?.(B.goal.x)); } if (this.gFn) { const p = this.gFn(); B.goal = B.goal || {}; B.goal.at = p ? { x: p.x, z: p.z } : null; } if (!this.S.versus && B.me && !B.me.dead) { const n = B.own('supply', 0); if (n) B.me.hp = Math.min(B.me.mhp, B.me.hp + B.me.mhp * .0035 * n * dt); } if (!B.host || B.over) return; this.t += dt; for (const f of B.fighters) if (f.kind === 'hero' && f.dead && f.respawn > 0 && (f.respawn -= dt) <= 0) { const s = f.team === 1 && this.S.start2 ? this.S.start2 : this.S.start; const at = this.S.versus ? { x: s[0], z: s[1] } : B.solo ? { x: f.x, z: f.z } : (B.heroes(0).find(h => !h.dead) || { x: s[0], z: s[1] }); B.emit('revive', { id: f.id, x: at.x + rnd(-1.5, 1.5), z: at.z + rnd(-1.5, 1.5) }); }
    if ((this.tick -= dt) > 0) return; this.tick = .5; this.run(); const A = B.army, S = this.S; for (const g of A.groups) if (g.state === 'wait' && (g.t += .5) > (g.to ? 5 : 8) && (g.to || (B.nearHero(g.x, g.z) && dist(B.nearHero(g.x, g.z), g) < 58))) { B.emit('charge', { g: g.id }); A.wake(g); }
    if (S.endless) { this.endless(); } else for (const b of B.bases) { if (!S.versus && !this.awake(b)) continue; // 거점에서 병사가 다시 나온다
      const foe = b.team === 1 || S.versus; let own = 0, opp = 0; A.near(b.x, b.z, b.r + 4, s => { if (s.st === ST.DEAD) return; s.team === b.team ? own++ : opp++; }); const hero = B.fighters.some(f => f.kind === 'hero' && f.team !== b.team && !f.dead && dist(f, b) < 48);
      if ((b.sp -= .5) <= 0) { b.sp = foe ? 2.5 : 8; const want = S.versus ? 14 : foe ? this.want(b) : 10; if (own < want && (hero || !foe || S.versus) && A.n[b.team] < A.max * (S.versus ? .42 : foe ? .74 : .22)) { const out = b.team ? -1 : 1; A.squad({ x: b.x + rnd(-2, 2), z: b.z + out * b.r * .4, n: Math.min(foe ? 11 : 6, want - own), team: b.team, home: b.i, r: 3, cap: 0 }); } if (S.versus && A.n[b.team] < A.max * .4 && Math.random() < .5) A.squad({ x: b.x, z: b.z, n: 5, team: b.team, to: 'enemy', r: 3, cap: 0 }); }
      const off = B.fighters.filter(f => f.team !== b.team && !f.dead && dist(f, b) < b.r + 1).length; if (!b.locked) { if (opp + off * 3 > own * 1.6 + 1 && own < 4) { b.hp -= (S.versus ? 2.6 : b.keep ? 1.1 : foe ? .9 : .5) * .5 * (1 + off); if (b.hp <= 0) { if (b.keep && b.team === 0) { this.say('dongtak' in OFFICERS && S.id === 's2' ? 'hadori' : 'semini', '안 돼… 본진이 무너졌어!'); this.lose(); } else this.capture(b, 1 - b.team); } } else if (own > 3 && !opp && !off) b.hp = Math.min(100, b.hp + 1.2); }
    }
    if (S.versus) { if (this.t > this.limit || Math.max(...B.score) >= this.goalV) B.emit('end', { win: B.score[0] === B.score[1] ? -1 : B.score[0] > B.score[1] ? 0 : 1 }); return; }
    if (!S.endless) this.war();
    // 둘러싸는 추가 병력: 싸움이 식지 않도록
    if (!S.endless && (this.reinf = (this.reinf || 12) - .5) <= 0) { this.reinf = rnd(6, 10) * Math.max(.7, B.diff.calm); const h = pick(B.heroes(0).filter(q => !q.dead)); const eb = B.bases.filter(b => b.team === 1); if (h && (eb.length || B.fighters.some(f => f.team === 1))) { let loc = 0; A.near(h.x, h.z, 18, s => { if (s.team === 1) loc++; }); if (loc < 26 && A.n[1] < A.max * .72) { const a = rnd(TAU), x = clamp(h.x + Math.sin(a) * 26, -S.size[0] + 4, S.size[0] - 4), z = clamp(h.z + Math.cos(a) * 26, -S.size[1] + 4, S.size[1] - 4); if (!B.bases.some(b => b.style !== 'open' && B.inBase(b, x, z, 2))) A.squad({ x, z, n: 20, to: 'hero', cap: Math.random() < .3 ? 1 : 0 }); } } }
  }
  want(b) { return b.n ?? clamp(Math.round(b.r * 2.6 * (this.S.crowdK || 1)), 20, 46); }
  // 넓은 전장이라 장수가 가까이 온 거점만 깨운다. 멀어지면 다시 비운다
  awake(b) {
    const B = this.B, h = B.nearHero(b.x, b.z), d = h ? dist(h, b) : 999, foe = b.team === 1; if (!b.on && d < b.r + 50) { b.on = 1; b.sp = 2; if (foe) { this.fill(b, this.want(b)); if (!b.ed) { const L = this.S.elite || [], E = b.elite || (L.length ? (b.r > 15 ? [L[b.i % L.length], L[(b.i + 2) % L.length]] : [L[b.i % L.length]]) : []); E.forEach((k, i) => this.officer(k, { x: b.x + (i ? -4 : 3.5), z: b.z + 3, home: b.i })); } } else this.fill(b, 10); }
    else if (b.on && d > b.r + 78) { b.on = 0; for (const s of B.army.L) if (s.on && s.home === b.i && s.team === b.team && !(B.nearHero(s.x, s.z) && dist(B.nearHero(s.x, s.z), s) < 66)) s.on = false; for (const f of B.fighters) if (f.elite && f.home === b.i && !f.dead) B.emit('gone', { id: f.id }); }
    if (b.team === 0 && !b.on) { let n = 0; B.army.near(b.x, b.z, b.r + 4, s => { if (s.team === 1 && s.st !== ST.DEAD) n++; }); if (n > 3) { if (!b.wn) { b.wn = 1; B.emit('raid', { x: `${ja(b.name, '이', '가')} 공격받고 있다!` }); } return true; } b.wn = 0; }
    return b.on || b.keep || B.fighters.some(f => f.kind === 'officer' && !f.dead && f.team !== b.team && dist(f, b) < b.r + 1);
  }
  // 살아 있는 전장: 적은 거점에서 역습 부대를 보내고, 빼앗은 병영에서는 아군이 진격한다
  war() {
    const B = this.B, A = B.army, S = this.S, hs = B.heroes(0).filter(h => !h.dead); if (!hs.length) return;
    if ((this.raidT -= .5) <= 0) { this.raidT = rnd(22, 34) * Math.max(.7, B.diff.calm); const h = pick(hs), L = B.bases.filter(b => b.team === 1 && !b.locked && dist(b, h) > 34 && dist(b, h) < 120).sort((a, b) => dist(a, h) - dist(b, h)), b = L[Math.floor(Math.random() * Math.min(3, L.length))]; if (b && A.n[1] < A.max * .6) { const mine = B.bases.filter(q => q.team === 0 && (this.count > 0 || q.keep)).sort((p, q) => dist(p, b) - dist(q, b))[0], to = mine && Math.random() < .45 ? mine.name : 'hero', k = Math.atan2(h.x - b.x, h.z - b.z), x = b.x + Math.sin(k) * (b.r + 5), z = b.z + Math.cos(k) * (b.r + 5); if (this.squad({ x, z, n: 20, to, cap: 1, r: 4 })) { this.elite(null, { x, z, to }); B.emit('raid', { x: to === 'hero' ? `${b.name}에서 역습 부대가 나왔다!` : `적이 ${ja(to, '을', '를')} 되찾으러 간다!` }); } } }
    if ((this.campT -= .5) <= 0) { this.campT = 24; for (const b of B.bases) if (b.kind === 'camp' && b.team === 0 && A.n[0] < A.max * .2) A.squad({ x: b.x, z: b.z, n: 10, team: 0, to: 'enemy', r: 4, cap: 0 }); }
    if ((this.swT = (this.swT || 0) - .5) <= 0) { this.swT = 3; for (const s of A.L) if (s.on && !s.wait && s.home < 0 && s.st < 2) { const h = B.nearHero(s.x, s.z); if (h && dist(h, s) > (s.team ? 125 : 95)) s.on = false; } }
  }
  endless() { const B = this.B, A = B.army; if (A.n[1] < 8 && !B.fighters.some(f => f.team === 1)) { if ((this.waveT -= .5) > 0) return; this.waveT = 3; const w = ++this.wave; B.foeHp = (1 + .06 * 4 + w * .09) * B.diff.hp; B.foeAtk = (1 + .2 + w * .07) * B.diff.atk; B.emit('wave', { w }); this.goal(`물결 ${w} · 모두 물리쳐라`, { x: 0, z: 0 }); const D = [[0, -44], [44, 0], [0, 44], [-44, 0]], k = Math.min(4, 1 + Math.ceil(w / 2)); for (let i = 0; i < k; i++) { const [x, z] = D[(i + w) % 4]; this.squad({ x, z, n: Math.min(60, 26 + w * 4), form: i === 0 && w % 2 === 0 ? 1 : 0, to: 'hero', name: `물결 ${w} 대군단` }); } for (let i = 0; i < Math.min(4, Math.ceil(w / 2)); i++) { const [x, z] = D[(i + w) % 4]; this.elite(null, { x: x * .85, z: z * .85, to: 'hero' }); } const P = ['hwaung', 'munchu', 'sonchaek', 'jangbi', 'hahudon', 'jeonwi', 'jangnyo', 'janggak', 'heojeo', 'dongtak', 'juyu', 'samaui', 'jojo', 'yeopo', 'mawang'], m = w % 5 === 0 ? 2 : w > 1 ? 1 : 0; for (let i = 0; i < m; i++) this.officer(P[Math.min(P.length - 1, Math.floor(w / 2) + i + Math.floor(rnd(0, 2)))], { x: rnd(-6, 6), z: -32, boss: i === 0 && w % 5 === 0 ? 1 : 0, to: 'hero' }); if (w > 1) { this.drop('meat', rnd(-5, 5), rnd(-5, 5)); this.drop('wine', rnd(-5, 5), rnd(-5, 5)); } } }
  // ── 모든 기기에서 실행: 화면과 소리
  handle(ev, d) {
    const B = this.B, U = B.ui; switch (ev) {
      case 'say': U?.say(d.w, d.x); break; case 'big': U?.big(d.x, '#ff8a4a', d.s || ''); Au.sfx('crowd'); break; case 'raid': U?.toast(d.x); Au.sfx('march', { v: .6 }); break; case 'toast': U?.toast(d.x); break; case 'bgm': Au.play(d.n); break;
      case 'goal': B.goal = { x: d.x, at: d.at }; U?.goal(d.x); break;
      case 'officer': { if (B.byId(d.id)) break; const D = OFFICERS[d.h], f = new Fighter(B, { id: d.id, hid: d.h, team: d.team, kind: 'officer', own: B.host ? 'ai' : 'net', x: d.x, z: d.z, boss: d.boss, to: d.to, home: d.home, yaw: Math.atan2((B.me?.x || 0) - d.x, (B.me?.z || 0) - d.z) }); B.fighters.push(f); if (B.host) B.brains.push(new Brain(B, f)); if (d.q) { f.st = 'free'; break; } if (f.elite) { B.fx.ring(d.x, f.y, d.z, 4, '#ffb060', { life: .5 }); break; } E.burst(B, d.x, d.z, 5, f.el, { big: d.boss, crack: 0, pillar: 8 }); U?.officer(d.h, d.boss); Au.sfx(d.boss ? 'boss_in' : 'gong'); if (d.boss && B.me && dist(B.me, f) < 45) { B.cam.cine = { x: d.x, y: f.y, z: d.z, t: 0, d: 2.4, yaw: f.yaw, a0: -.5, a1: .4, d0: 5.5, d1: 7.5, h0: .8, h1: 2, fov: 42, ly: 1.7 * f.sc }; if (B.me) B.me.inv = Math.max(B.me.inv, 2.6); } break; }
      case 'fall': { const f = B.byId(d.id); if (f && !f.dead) { f.hp = 0; f.die(); } if (d.e) { U?.toast(`${d.by}, <b>${OFFICERS[d.h].n}</b> 격파!`); Au.sfx('crowd', { v: .4 }); break; } U?.fall(d.h, d.by); Au.sfx('gong'); Au.sfx('crowd', { v: .7 }); if (B.me && d.me === B.me.id && !B.host) B.me.off++; B.army.L.forEach(s => { if (s.on && s.team === 0 && s.st < 2 && B.host) { s.st = ST.CHEER; s.t = 0; setTimeout(() => { if (s.st === ST.CHEER) s.st = ST.IDLE; }, 1800); } }); break; }
      case 'base': { const b = B.bases[d.i]; b.team = d.team; b.hp = 100; const mine = d.team === B.allyTeam; B.world.setFlag(b, d.team === 0 ? '#3a72c8' : B.S.enemyC); if (d.q) break; E.burst(B, b.x, b.z, 7, mine ? 'water' : 'flame', { crack: 0, pillar: 14 }); U?.big(`${b.name} ${mine ? '점령' : '빼앗김'}`, mine ? '#8ad0ff' : '#ff7a6a', mine && GAIN[b.kind] || d.by); Au.sfx(mine ? 'own_learn' : 'gong'); Au.sfx('crowd', { v: .6 }); if (B.me && mine) B.me.hp = Math.min(B.me.mhp, B.me.hp + B.me.mhp * .12); break; }
      case 'lock': { const b = B.bases.find(q => q.name === d.n); if (b) { b.locked = d.v; B.world.lockGate(b, d.v); if (!d.v && !d.q) { U?.big('성문이 열렸다!', '#ffe08a'); Au.sfx('rock3'); Au.sfx('bigboom'); } } break; }
      case 'large': B.large = { ...d }; U?.big(`${d.n} 출현`, '#ff9a6a', '대장을 쓰러뜨리면 무너진다'); Au.sfx('march'); Au.sfx('gong', { v: .6 }); break;
      case 'charge': if (B.large?.g === d.g && !B.large.go) { B.large.go = 1; U?.big('돌격!', '#ff6a4a'); Au.sfx('crowd'); Au.sfx('shout'); B.cam.shake(.4); } break;
      case 'rout': if (B.large?.g === d.g) B.large = null; U?.big(`${d.n || '대군단'} 붕괴!`, '#ffe08a'); Au.sfx('crowd'); break;
      case 'koN': U?.koBanner(d.n); Au.sfx('uni_hit'); break; case 'item': B.addItem(d); break; case 'itemx': { const i = B.items.find(q => q.id === d.id); if (i) i.dead = 1; break; }
      case 'ko': U?.feed(d); break; case 'revive': { const f = B.byId(d.id); if (f) { f.revive(d.x, d.z); E.burst(B, d.x, d.z, 5, f.el, { crack: 0, pillar: 9 }); if (B.solo) { B.hit(f, { s: 'ring', r: 8, p: 1, k: 15, u: 7, b: 4 }); U?.big('다시 일어섰다!', '#8affb0', '마지막 기회'); } Au.sfx('cure'); } break; }
      case 'take': { const f = B.byId(d.id); if (f) { f.puid = f.pid || f.puid; f.pid = d.pid; if (f.own !== 'me') f.own = d.pid ? 'net' : B.host ? 'ai' : 'net'; f.gHold = false; f.nx = f.x; f.nz = f.z; if (f.st === 'guard') f.st = 'free'; } break; }
      case 'hero': { if (B.byId(d.id)) break; const f = new Fighter(B, { id: d.id, hid: d.hid, team: d.team, kind: 'hero', own: 'net', pid: d.pid, pname: d.name, lv: d.lv, up: d.up || {}, x: d.x, z: d.z }); B.fighters.push(f); E.burst(B, d.x, d.z, 5, f.el, { crack: 0, pillar: 9 }); U?.big(`${d.name} 참전!`, '#8ad8ff', f.n); U?.matesOf(B); Au.sfx('gong'); break; }
      case 'gone': { const f = B.byId(d.id); if (f) { f.gone = 1; if (f.kind === 'hero') U?.toast(`${f.pname || f.n} 님이 떠났어요`); } break; }
      case 'wave': this.wave = d.w; U?.big(`물결 ${d.w}`, '#ffd23a'); Au.sfx('gong'); break;
      case 'end': if (B.over) break; B.over = { win: d.win }; { const w = d.win === -1 ? null : d.win === B.allyTeam; Au.play(w === false ? 'defeat' : 'victory', .4); U?.end(w); if (B.me && !B.me.dead && w !== false) { B.me.inv = 99; } } break;
    }
  }
}
