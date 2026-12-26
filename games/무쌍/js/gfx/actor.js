// 장수 한 명의 모습과 움직임 (뼈대 애니메이션, 외곽선, 표정, 무기 궤적)
import * as T from 'three';
import { A } from '../core/assets.js';
import { BONES, buildGeometry, faceMesh, REACH } from './looks.js';
import { toonMat, outlineMat } from './toon.js';
import { clamp, damp } from '../core/util.js';
const cache = new Map();
// 외부 동작마다 무기가 가장 빠르게 지나가는 순간(초). 타격 순간을 여기에 맞춘다
export const IMPACT = { '1H_Melee_Attack_Chop': .6, '1H_Melee_Attack_Slice_Diagonal': .43, '1H_Melee_Attack_Slice_Horizontal': .27, '1H_Melee_Attack_Stab': .38, '2H_Melee_Attack_Chop': .83, '2H_Melee_Attack_Slice': .38, '2H_Melee_Attack_Spin': .7, '2H_Melee_Attack_Spinning': .25, '2H_Melee_Attack_Stab': .5, 'Dualwield_Melee_Attack_Chop': .48, 'Dualwield_Melee_Attack_Slice': .77, 'Dualwield_Melee_Attack_Stab': .38, 'Block_Attack': .42, 'Spellcast_Raise': .6, 'Spellcast_Shoot': .3, 'Spellcast_Long': 1.2, 'Throw': .73, 'Unarmed_Melee_Attack_Kick': .33, '1H_Ranged_Shoot': .35 };
let clips = null; export const clipOf = n => { clips ||= Object.fromEntries(A.anims.animations.map(c => [c.name, c])); return clips[n]; };
export function makeSkeleton() {
  const src = A.bodies.scene.getObjectByProperty('isSkinnedMesh', true).skeleton, map = {};
  const mk = b => { const n = new T.Bone(); n.name = b.name; n.position.copy(b.position); n.quaternion.copy(b.quaternion); n.scale.copy(b.scale); map[b.name] = n; b.children.forEach(c => BONES.includes(c.name) && n.add(mk(c))); return n; };
  const root = mk(src.bones.find(b => b.name === 'root')); const inv = BONES.map(n => src.boneInverses[src.bones.findIndex(b => b.name === n)].clone());
  return { root, bones: map, skeleton: new T.Skeleton(BONES.map(n => map[n]), inv) };
}
export class Actor {
  constructor(id, look, { outline = true, shadow = true } = {}) {
    this.id = id; this.look = look; if (!cache.has(id)) cache.set(id, buildGeometry(look));
    const g = cache.get(id); this.root = new T.Group(); this.pivot = new T.Group(); this.root.add(this.pivot); this.body = new T.Group(); this.pivot.add(this.body);
    const s = makeSkeleton(); this.bones = s.bones; this.body.add(s.root); this.mat = toonMat(); this.mesh = new T.SkinnedMesh(g, this.mat); this.mesh.bind(s.skeleton, new T.Matrix4()); this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = true; this.body.add(this.mesh);
    if (outline) { this.ol = outlineMat(); const o = new T.SkinnedMesh(g, this.ol); o.bind(s.skeleton, new T.Matrix4()); o.frustumCulled = false; this.body.add(o); this.olm = o; }
    if (!look.skull) { this.face = faceMesh(look); s.bones.head.add(this.face); }
    this.scale = look.sc || 1; this.root.scale.setScalar(this.scale);
    this.mixer = new T.AnimationMixer(this.body); this.acts = {}; this.cur = null; this.reach = REACH[look.wp?.t] || 1.2; this.tip = new T.Vector3(); this.base = new T.Vector3(); this.tipL = new T.Vector3(); this.baseL = new T.Vector3();
    this.blink = 2; this.expr = 0; this.exprT = 0; this.spin = 0; this.tilt = 0; this.roll = 0; this.lift = 0; this.sway = 0; this.play('Idle', { fade: 0 });
  }
  act(n) { return this.acts[n] ||= this.mixer.clipAction(clipOf(n), this.body); }
  // impact 초에 타격 순간이 오도록 빠르기를 맞추고, 끝까지 dur 초에 마친다
  play(n, { fade = .12, loop = true, speed = 1, impact = 0, dur = 0, from = 0, restart = true, hold = false } = {}) {
    const c = clipOf(n); if (!c) { console.warn('없는 동작', n); return; }
    if (this.name === n && loop && !impact) { this.cur.timeScale = speed; return; }
    let a = this.act(n); if (this.cur === a) { const m = n + '#2'; a = this.acts[m] ||= this.mixer.clipAction(c.clone(), this.body); if (this.cur === a) a = this.acts[n]; }
    a.reset(); a.setLoop(loop ? T.LoopRepeat : T.LoopOnce, loop ? Infinity : 1); a.clampWhenFinished = true; a.enabled = true; a.setEffectiveWeight(1); a.timeScale = speed; this.warp = null; a.time = from;
    if (impact) { const I = IMPACT[n] ?? c.duration * .4, st = Math.max(from, I - Math.max(.3, impact * 2.6)); a.time = st; this.warp = { a, I, s1: (I - st) / impact, s2: Math.max(.2, (c.duration - I) / Math.max(.08, (dur || impact * 3) - impact)) }; a.timeScale = this.warp.s1; }
    else if (dur) a.timeScale = c.duration / dur;
    if (this.cur && this.cur !== a) { if (fade > 0) { this.cur.fadeOut(fade); a.fadeIn(fade); } else this.cur.stop(); } a.play(); this.cur = a; this.name = n;
  }
  face4(i, t = .4) { this.expr = i; this.exprT = t; }
  update(dt, vis = true) {
    if (this.warp && this.warp.a.time >= this.warp.I) this.warp.a.timeScale = this.warp.s2;
    this.mixer.update(dt); this.pivot.position.y = this.lift / this.scale; this.body.rotation.set(this.tilt, this.spin, this.roll, 'YXZ');
    const P = this.body.position; P.set(0, 0, 0); if (this.tilt || this.roll) { P.y = 1 - Math.cos(this.tilt) * Math.cos(this.roll); P.z = -Math.sin(this.tilt) * 1; P.x = Math.sin(this.roll) * 1; }
    this.mat.userData.u.uSway.value.set(this.sway, this.swayX || 0, 0, 0); if (this.ol) this.ol.userData.u.uSway.value.copy(this.mat.userData.u.uSway.value);
    const f = this.mat.userData.u.uFlash; f.value = Math.max(0, f.value - dt * 7);
    if (this.face) { this.blink -= dt; this.exprT -= dt; let e = this.exprT > 0 ? this.expr : this.blink < .12 ? 1 : 0; if (this.blink < 0) this.blink = 1.5 + Math.random() * 3.5; this.face.material.map.offset.x = e * .25; }
  }
  weapon() { const b = this.bones.handslotr; b.updateWorldMatrix(true, false); this.tip.set(0, this.reach, 0).applyMatrix4(b.matrixWorld); this.base.set(0, this.reach * .35, 0).applyMatrix4(b.matrixWorld); if (this.look.off) { const l = this.bones.handslotl; l.updateWorldMatrix(true, false); this.tipL.set(0, this.reach, 0).applyMatrix4(l.matrixWorld); this.baseL.set(0, this.reach * .35, 0).applyMatrix4(l.matrixWorld); } }
  flash(v = 1, c = '#ffffff') { this.mat.userData.u.uFlash.value = v; this.mat.userData.u.uFlashC.value.set(c); }
  glow(c, k = 1) { const u = this.mat.userData.u.uGlow.value; if (c) u.set(c).multiplyScalar(k); else u.setRGB(0, 0, 0); }
  fade(v) { this.mat.userData.u.uFade.value = v; if (this.ol) this.ol.userData.u.uFade.value = v; if (this.face) this.face.visible = v < .3; }
  dispose() { this.mat.dispose(); this.ol?.dispose(); if (this.face) { this.face.material.map.dispose(); this.face.material.dispose(); } this.mixer.stopAllAction(); this.root.removeFromParent(); }
}
