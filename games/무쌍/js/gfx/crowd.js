// 병사 수백 명을 한 번에 그리는 곳. 뼈의 움직임을 그림(텍스처)으로 구워 두고 GPU 에서 읽는다
import * as T from 'three';
import { makeSkeleton, clipOf } from './actor.js';
import { BONES, buildGeometry } from './looks.js';
import { toonMat } from './toon.js';
import { ARMY } from '../data/looks.js';
const FPS = 24;
// 병사가 쓰는 동작: [외부 동작 이름, 되풀이 여부]
export const CLIPS = { idle: ['2H_Melee_Idle', 1], walk: ['Walking_A', 1], run: ['Running_A', 1], slash: ['1H_Melee_Attack_Slice_Diagonal', 0], stab: ['2H_Melee_Attack_Stab', 0], shoot: ['1H_Ranged_Shoot', 0], hit: ['Hit_A', 0], hit2: ['Hit_B', 0], air: ['Jump_Idle', 1], fall: ['Death_A', 0], down: ['Lie_Idle', 1], up: ['Lie_StandUp', 0], cheer: ['Cheer', 1], block: ['Blocking', 1] };
let boneTex = null; export const ANIM = {};
function bake() {
  const s = makeSkeleton(), g = new T.Group(); g.add(s.root); const mx = new T.AnimationMixer(g), W = BONES.length * 3; let H = 0;
  for (const k in CLIPS) { const c = clipOf(CLIPS[k][0]); ANIM[k] = { start: H, n: Math.max(2, Math.round(c.duration * FPS)), loop: CLIPS[k][1], dur: c.duration }; H += ANIM[k].n; }
  const d = new Float32Array(W * H * 4), m = new T.Matrix4();
  for (const k in CLIPS) { mx.stopAllAction(); const a = mx.clipAction(clipOf(CLIPS[k][0])); a.reset().play(); const A = ANIM[k]; for (let f = 0; f < A.n; f++) { mx.setTime(Math.min(A.dur - .001, A.dur * f / (A.loop ? A.n : A.n - 1))); g.updateMatrixWorld(true); BONES.forEach((b, i) => { m.multiplyMatrices(s.bones[b].matrixWorld, s.skeleton.boneInverses[i]); const e = m.elements, o = ((A.start + f) * W + i * 3) * 4; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) d[o + r * 4 + q] = e[q * 4 + r]; }); } }
  boneTex = new T.DataTexture(d, W, H, T.RGBAFormat, T.FloatType); boneTex.needsUpdate = true;
}
const HEAD = `
uniform sampler2D uBones; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec2 aJ; attribute vec2 aW;
#ifndef CROWD_DEPTH
varying vec2 vCF;
#endif
vec4 cR0,cR1,cR2; mat3 cRot;
vec4 bt(float b,int r,int f){ return texelFetch(uBones,ivec2(int(b+.5)*3+r,f),0); }
vec4 bl(int r){ int a=int(iB.x+.5),b=int(iB.y+.5); vec4 p=mix(bt(aJ.x,r,a),bt(aJ.x,r,b),iB.z)*aW.x; if(aW.y>.02) p+=mix(bt(aJ.y,r,a),bt(aJ.y,r,b),iB.z)*aW.y; return p; }
void crowdPrep(){ cR0=bl(0);cR1=bl(1);cR2=bl(2); float cy=cos(iA.w),sy=sin(iA.w),cp=cos(iC.x),sp=sin(iC.x),cr=cos(iC.y),sr=sin(iC.y);
 cRot=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cp,sp,0.,-sp,cp)*mat3(cr,sr,0.,-sr,cr,0.,0.,0.,1.); }
vec3 crowdN(vec3 n){ return cRot*vec3(dot(cR0.xyz,n),dot(cR1.xyz,n),dot(cR2.xyz,n)); }
vec3 crowdP(vec3 p){ vec4 q=vec4(p,1.); vec3 v=vec3(dot(cR0,q),dot(cR1,q),dot(cR2,q)); v=cRot*(v-vec3(0.,1.,0.))+vec3(0.,1.,0.); return v*iB.w+iA.xyz; }
`;
function patch(s) {
  s.uniforms.uBones = { value: boneTex };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + HEAD).replace('#include <beginnormal_vertex>', 'crowdPrep();\nvec3 objectNormal=crowdN(normal);').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=crowdP(position); vCF=iC.zw;');
}
patch.key = 'crowd';
let MAT = null, DEP = null;
function mats() {
  if (MAT) return; MAT = toonMat({ defines: { CROWD: '' } }, patch);
  DEP = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); DEP.onBeforeCompile = s => { s.uniforms.uBones = { value: boneTex }; s.vertexShader = '#define CROWD_DEPTH\n' + s.vertexShader.replace('#include <common>', '#include <common>' + HEAD).replace('#include <begin_vertex>', 'crowdPrep(); vec3 transformed=crowdP(position);'); }; DEP.customProgramCacheKey = () => 'crowdD';
}
const geoCache = {};
function crowdGeo(f, k) {
  const id = f + k; if (geoCache[id]) return geoCache[id];
  const g = buildGeometry(ARMY[f][k], true), n = g.attributes.position.count, J = g.attributes.skinIndex, W = g.attributes.skinWeight, aj = new Float32Array(n * 2), aw = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const L = [0, 1, 2, 3].map(q => [J.getComponent(i, q), W.getComponent(i, q)]).sort((a, b) => b[1] - a[1]); const t = L[0][1] + L[1][1] || 1; aj[i * 2] = L[0][0]; aj[i * 2 + 1] = L[1][0]; aw[i * 2] = L[0][1] / t; aw[i * 2 + 1] = L[1][1] / t; }
  g.setAttribute('aJ', new T.BufferAttribute(aj, 2)); g.setAttribute('aW', new T.BufferAttribute(aw, 2)); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); return geoCache[id] = g;
}
export class Crowd {
  constructor(scene, max = 340) { if (!boneTex) bake(); mats(); this.scene = scene; this.max = max; this.kinds = {}; }
  kind(f, k) {
    const id = f + ':' + k; if (this.kinds[id]) return this.kinds[id];
    const src = crowdGeo(f, k), g = new T.InstancedBufferGeometry(); g.index = src.index; for (const a in src.attributes) g.setAttribute(a, src.attributes[a]);
    const K = { n: 0, A: new Float32Array(this.max * 4), B: new Float32Array(this.max * 4), C: new Float32Array(this.max * 4) };
    for (const q of ['A', 'B', 'C']) { const at = new T.InstancedBufferAttribute(K[q], 4); at.setUsage(T.DynamicDrawUsage); g.setAttribute('i' + q, at); K['a' + q] = at; }
    g.instanceCount = 0; K.mesh = new T.Mesh(g, MAT); K.mesh.customDepthMaterial = DEP; K.mesh.frustumCulled = false; K.mesh.castShadow = K.mesh.receiveShadow = true; this.scene.add(K.mesh); return this.kinds[id] = K;
  }
  begin() { for (const k in this.kinds) this.kinds[k].n = 0; }
  // f 세력, k 병과, clip 동작 이름, t 동작의 시각(초)
  add(K, x, y, z, yaw, scale, clip, t, pitch, roll, flash, fade) {
    const i = K.n; if (i >= this.max) return; K.n++; const A = ANIM[clip], u = t / A.dur * (A.loop ? A.n : A.n - 1); let f0, f1, m;
    if (A.loop) { const v = ((u % A.n) + A.n) % A.n; f0 = Math.floor(v); m = v - f0; f1 = (f0 + 1) % A.n; } else { const v = Math.max(0, Math.min(A.n - 1, u)); f0 = Math.floor(v); f1 = Math.min(A.n - 1, f0 + 1); m = v - f0; }
    const o = i * 4; K.A[o] = x; K.A[o + 1] = y; K.A[o + 2] = z; K.A[o + 3] = yaw; K.B[o] = A.start + f0; K.B[o + 1] = A.start + f1; K.B[o + 2] = m; K.B[o + 3] = scale; K.C[o] = pitch; K.C[o + 1] = roll; K.C[o + 2] = flash; K.C[o + 3] = fade;
  }
  end() { for (const id in this.kinds) { const K = this.kinds[id]; K.mesh.geometry.instanceCount = K.n; K.mesh.visible = K.n > 0; if (K.n) for (const q of ['aA', 'aB', 'aC']) { K[q].clearUpdateRanges(); K[q].addUpdateRange(0, K.n * 4); K[q].needsUpdate = true; } } }
  dispose() { for (const id in this.kinds) { this.kinds[id].mesh.removeFromParent(); } this.kinds = {}; }
}
