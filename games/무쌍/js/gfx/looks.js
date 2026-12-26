// 장수의 겉모습을 조립하는 곳: 외부 몸체 모델 + 직접 만든 머리·머리카락·투구·무기
// 새 장수는 js/data/looks.js 에 한 줄만 더하면 된다
import * as T from 'three';
import { A } from '../core/assets.js';
import { TAU, seeded } from '../core/util.js';
export const BONES = ['root', 'hips', 'spine', 'chest', 'head', 'upperarml', 'lowerarml', 'wristl', 'handl', 'handslotl', 'upperarmr', 'lowerarmr', 'wristr', 'handr', 'handslotr', 'upperlegl', 'lowerlegl', 'footl', 'toesl', 'upperlegr', 'lowerlegr', 'footr', 'toesr'];
// 섞여 저장된(interleaved) 정점도 풀어서 꺼낸다
const flatA = (a, F = Float32Array) => { const k = a.itemSize, o = new F(a.count * k); for (let i = 0; i < a.count; i++) for (let j = 0; j < k; j++) o[i * k + j] = a.getComponent(i, j); return o; };
const col = c => new T.Color(c), M = () => new T.Matrix4();
export const mat = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => M().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
let bind = null, HC = null;
function prepare() {
  const sk = A.bodies.scene.getObjectByProperty('isSkinnedMesh', true).skeleton; bind = {};
  sk.bones.forEach((b, i) => bind[b.name] = sk.boneInverses[i].clone().invert());
  const h = A.bodies.scene.getObjectByName('ma_Head'); const b = new T.Box3(); eachGeo(h, g => { g.computeBoundingBox(); b.union(g.boundingBox); });
  HC = new T.Vector3(0, bind.head.elements[13] + .5, .02); HC.box = b;
}
function eachGeo(o, f) { if (o.isMesh) f(o.geometry, o); else o.children.forEach(c => c.isMesh && f(c.geometry, c)); }
// ── 조각 하나를 뼈에 붙인 형태로 정리
export function piece(g, color, bone, m, o = {}) {
  g = g.clone(); if (m) g.applyMatrix4(m); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
  const n = g.attributes.position.count, P = g.attributes.position, N = g.attributes.normal;
  const c = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), cp = new Float32Array(n);
  const c1 = col(color), c2 = o.c2 ? col(o.c2) : null; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y || 1; const t = new T.Color();
  for (let i = 0; i < n; i++) {
    t.copy(c1); const k = (P.getY(i) - y0) / (y1 - y0 || 1); if (c2) t.lerp(c2, 1 - k); const sh = o.flat ? 1 : .84 + .16 * k + N.getY(i) * .06; c[i * 3] = t.r * sh; c[i * 3 + 1] = t.g * sh; c[i * 3 + 2] = t.b * sh;
    si[i * 4] = BONES.indexOf(bone); sw[i * 4] = 1; if (o.cape) cp[i] = 1 - k;
  }
  if (o.glow) for (let i = 0; i < n * 3; i++) c[i] *= o.glow;
  const r = new T.BufferGeometry(); r.setIndex(g.index); r.setAttribute('position', new T.Float32BufferAttribute(P.array.slice(), 3)); r.setAttribute('normal', new T.Float32BufferAttribute(N.array.slice(), 3));
  r.setAttribute('color', new T.BufferAttribute(c, 3)); r.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); r.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); r.setAttribute('aCape', new T.BufferAttribute(cp, 1)); return r;
}
const sph = (r = 1, w = 14, h = 10, ...a) => new T.SphereGeometry(r, w, h, ...a), cone = (r, h, s = 6) => new T.ConeGeometry(r, h, s), cyl = (a, b, h, s = 8) => new T.CylinderGeometry(a, b, h, s), box = (x, y, z) => new T.BoxGeometry(x, y, z), tor = (r, t, a = 6, b = 20, arc = TAU) => new T.TorusGeometry(r, t, a, b, arc);
function tube(pts, r, s = 10, k = 5, taper = 0) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))); const g = new T.TubeGeometry(c, s, r, k); if (taper) { const P = g.attributes.position, fr = []; for (let i = 0; i <= s; i++) fr.push(c.getPointAt(i / s)); for (let i = 0; i < P.count; i++) { const j = Math.floor(i / (k + 1)), q = fr[j], u = j / s, f = taper > 0 ? 1 - u * taper : Math.sin(u * Math.PI) ** .5; P.setXYZ(i, q.x + (P.getX(i) - q.x) * f, q.y + (P.getY(i) - q.y) * f, q.z + (P.getZ(i) - q.z) * f); } } return g; }
function blade(pts, d = .05, bev = .03) { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .8, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -d / 2); return g; }
// ── 외부 몸체의 색을 장수의 색으로 바꾼다
const hsl = {};
function recolor(g, t, skin) {
  const C = g.attributes.color, n = C.count, out = new Float32Array(n * 3), k = new Uint8Array(n), L = [0, 0, 0, 0], N = [0, 0, 0, 0], c = new T.Color();
  for (let i = 0; i < n; i++) { c.setRGB(C.getX(i), C.getY(i), C.getZ(i)); c.getHSL(hsl, T.SRGBColorSpace); const h = hsl.h * 360, s = hsl.s, l = hsl.l; k[i] = s < .2 ? 0 : h > 12 && h < 32 && l > .62 ? 3 : h > 5 && h < 48 ? 1 : 2; L[k[i]] += l; N[k[i]]++; }
  const mean = L.map((v, i) => v / (N[i] || 1)), T4 = [t.m, t.l, t.c, skin].map(q => q ? col(q) : null);
  for (let i = 0; i < n; i++) { c.setRGB(C.getX(i), C.getY(i), C.getZ(i)); const q = T4[k[i]]; if (q) { c.getHSL(hsl, T.SRGBColorSpace); const f = Math.pow(Math.max(.25, hsl.l / mean[k[i]]), 1.35); c.copy(q).multiplyScalar(Math.min(1.7, f)); } out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b; }
  return new T.BufferAttribute(out, 3);
}
function bodyPieces(look, low) {
  const src = low ? A.low.scene : A.bodies.scene, R = [];
  const take = (name, tint) => {
    const o = src.getObjectByName(name); if (!o) { console.warn('없는 모델', name); return; }
    eachGeo(o, (g, me) => {
      const n = g.attributes.position.count, r = new T.BufferGeometry(); r.setIndex(g.index); const P = flatA(g.attributes.position), q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(flatA(g.attributes.normal), 3));
      if (!me.isSkinnedMesh) { let host = o; while (host && !BONES.includes(host.name)) host = host.parent; const lm = M(); me.updateMatrix(); lm.copy(me.matrix); if (me !== o) { o.updateMatrix(); lm.premultiply(o.matrix); } q.applyMatrix4(lm.premultiply(bind[host.name])); const b = BONES.indexOf(host.name); const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = b; sw[i * 4] = 1; } r.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); r.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
      else { r.setAttribute('skinIndex', new T.BufferAttribute(flatA(g.attributes.skinIndex, Uint16Array), 4)); r.setAttribute('skinWeight', new T.BufferAttribute(flatA(g.attributes.skinWeight), 4)); }
      r.setAttribute('position', q.attributes.position); r.setAttribute('normal', q.attributes.normal); r.setAttribute('color', recolor(g, tint, look.skin || '#ffd2ae')); r.setAttribute('aCape', new T.BufferAttribute(new Float32Array(n), 1)); R.push(r);
    });
  };
  const b = look.body || 'ro', t = look.tint || {}, up = look.arms || b, lg = look.legs || b;
  take(b + '_Body', t); for (const s of ['Left', 'Right']) { take(up + '_Arm' + s, t); take(lg + '_Leg' + s, look.tintL || t); }
  for (const x of look.extra || []) take(x, t);
  if (look.fat) for (const r of R) { const P = r.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i); if (y > .35 && y < 1.25 && Math.abs(x) < .55) { const k = 1 + look.fat * Math.sin((y - .35) / .9 * Math.PI); P.setX(i, x * k); P.setZ(i, P.getZ(i) * k); } } }
  return R;
}
// ── 머리
const HR = .56;
function headPieces(L, low) {
  const R = [], cx = 0, cy = HC.y, cz = HC.z, H = (g, c, m, o) => R.push(piece(g, c, 'head', M().makeTranslation(cx, cy, cz).multiply(m || M()), o)), seg = low ? [10, 8] : [20, 14];
  H(sph(HR, ...seg), L.skin || '#ffd2ae', mat(0, 0, 0, 0, 0, 0, 1.04, .98, 1), { flat: 1 });
  if (!low) for (const s of [-1, 1]) H(sph(.1, 8, 6), L.skin || '#ffd2ae', mat(s * .58, -.06, -.02, 0, 0, 0, .6, 1, .8));
  const h = L.hair, hc = h && h.c, hd = h && (h.c2 || new T.Color(h.c).multiplyScalar(.62).getStyle());
  if (h) {
    const helmet = /helm|turban|hood|scholar|satgat/.test(L.hat?.s || '');
    H(sph(HR * 1.075, low ? 10 : 18, low ? 6 : 10, 0, TAU, 0, 1.72), hc, mat(0, .015, -.045, -.42), { c2: hd });
    H(sph(.5, low ? 8 : 12, 8), hc, mat(0, -.1, -.2, 0, 0, 0, 1.1, 1.05, .78), { c2: hd });
    if (!low) {
      const rr = seeded((L.seed || 1) * 997 | 0);
      if (!helmet && h.s === 'spiky') { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + rr() * .4, e = .35 + rr() * .75; const d = new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e) - .15).normalize(); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().add(new T.Vector3(0, .25, -.45)).normalize()); H(cone(.17, .5, 5), h.streak && i % 7 === 0 ? h.streak : hc, new T.Matrix4().compose(d.multiplyScalar(.52), q, new T.Vector3(1, .8 + rr() * .5, 1)), { c2: hd }); } }
      // 앞머리
      const bangs = h.s === 'part' ? [[-.36, .3, -.55], [-.2, .4, -.4], [.24, .4, .5], [.4, .28, .55]] : h.s === 'slick' ? [] : h.s === 'side' ? [[-.42, .26, -.2], [-.24, .32, -.3], [-.04, .36, -.42], [.18, .38, -.5], [.4, .3, .2]] : [[-.4, .28, -.15], [-.22, .32, -.05], [0, .33, .05], [.2, .32, .1], [.4, .27, .18]];
      for (const [x, y, r] of bangs) H(cone(.125, .36, 5), h.streak && x === 0 ? h.streak : hc, mat(x, y - .06, Math.sqrt(Math.max(0, .33 - x * x)) - .015, Math.PI - .12, 0, r, 1, 1, .55));
      for (const s of [-1, 1]) H(cone(.1, .5, 5), hc, mat(s * .55, -.12, .12, Math.PI, 0, s * .08, .7, 1, 1), { c2: hd });
      if (h.len === 'long') { H(sph(.42, 12, 10), hc, mat(0, -.55, -.36, .12, 0, 0, 1.05, 1.5, .55), { c2: hd }); for (const x of [-.26, 0, .26]) H(cone(.17, .5, 5), hd, mat(x, -1.12, -.42, Math.PI + .1, 0, 0, 1, 1, .7)); }
      if (h.tail) { H(sph(.13, 8, 6), h.tie || '#e0b040', mat(0, .42, -.5)); H(tube([[0, .42, -.52], [0, .5, -.85], [0, .1, -1.05], [0, -.55, -.95]], .15, 12, 6, -1), hc, 0, { c2: hd }); }
      if (h.bun) { H(sph(.2, 10, 8), hc, mat(0, .68, -.08), { c2: hd }); H(tor(.15, .035, 5, 14), h.tie || '#ffd24a', mat(0, .53, -.08, Math.PI / 2)); }
      if (h.pin) for (const [x, y] of [[-.42, .4], [-.52, .24]]) for (let i = 0; i < 5; i++) H(sph(.07, 6, 5), h.pin, mat(x + Math.cos(i * 1.257) * .075, y + Math.sin(i * 1.257) * .075, .3, 0, 0, 0, 1, 1, .5));
    } else if (h.s === 'spiky') for (let i = 0; i < 5; i++) H(cone(.2, .4, 4), hc, mat(Math.sin(i * 1.26) * .3, .45, Math.cos(i * 1.26) * .3 - .1, Math.cos(i * 1.26) * .5 - .3, 0, -Math.sin(i * 1.26) * .5));
  }
  const b = L.beard, bc = L.beardC || hc || '#221c22';
  if (b === 'long') { H(sph(.3, 10, 8), bc, mat(0, -.5, .3, -.15, 0, 0, .95, .7, .5)); H(cone(.26, 1.05, 8), bc, mat(0, -.95, .4, Math.PI - .12, 0, 0, 1, 1, .42), { c2: hd }); for (const s of [-1, 1]) H(cone(.1, .8, 5), bc, mat(s * .3, -.72, .36, Math.PI - .1, 0, s * -.05, 1, 1, .5)); }
  if (b === 'bushy') { for (let i = -3; i <= 3; i++) H(cone(.16, .5, 5), bc, mat(i * .15, -.4 + Math.abs(i) * .075, .47 - Math.abs(i) * .055, Math.PI - .3, 0, i * -.2, 1.25, 1, 1.1), { c2: hd }); }
  if (b === 'goat') H(cone(.11, .42, 6), bc, mat(0, -.6, .46, Math.PI - .25, 0, 0, 1, 1, .6));
  if (L.glass && !low) { for (const s of [-1, 1]) H(tor(.155, .02, 5, 18), L.glass, mat(s * .2, -.06, .56, 0, s * .28)); H(cyl(.018, .018, .12, 5), L.glass, mat(0, -.05, .59, 0, 0, Math.PI / 2)); }
  // 머리에 쓰는 것
  const t = L.hat || {}, c = t.c || '#c8a040', c2 = t.c2 || '#e8c050';
  if (t.s === 'band') { H(cyl(HR * 1.1, HR * 1.12, .13, low ? 10 : 20), c, mat(0, .2, -.03, -.1)); if (!low) for (const s of [-1, 1]) H(box(.09, .55, .02), c, mat(s * .1, -.05, -.68, -.25, 0, s * .2), { cape: 1 }); }
  if (t.s === 'turban') { H(sph(HR * 1.13, low ? 10 : 16, 8, 0, TAU, 0, 1.45), c, mat(0, .06, -.05, -.2)); for (let i = 0; i < (low ? 1 : 3); i++) H(tor(HR * 1.02, .1, 5, low ? 10 : 20), i % 2 ? c2 : c, mat(0, .16 + i * .13, -.05, Math.PI / 2 - .2, i * .12, 0, 1 - i * .12)); if (!low) { H(sph(.14, 8, 6), c2, mat(0, .3, .56)); H(box(.16, .7, .03), c, mat(.1, -.2, -.72, -.2, 0, .1), { cape: 1 }); } }
  if (t.s === 'crown') { H(cyl(.36, .33, .16, 14), c, mat(0, .54, -.05)); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; H(cone(.085, .3, 4), c2, mat(Math.sin(a) * .33, .74, Math.cos(a) * .33 - .05)); } H(sph(.07, 8, 6), t.gem || '#e02a3a', mat(0, .56, .32)); }
  if (t.s === 'phoenix') { H(cyl(.4, .36, .2, 14), c, mat(0, .5, -.02)); for (let i = -2; i <= 2; i++) H(blade([[-.07, 0], [.07, 0], [0, .42 - Math.abs(i) * .07]], .03, .015), c2, mat(Math.sin(i * .5) * .36, .55, Math.cos(i * .5) * .36, -.15, i * .5)); H(sph(.08, 8, 6), '#e02a3a', mat(0, .56, .4)); if (!low) for (const s of [-1, 1]) H(tube([[s * .15, .55, -.1], [s * .3, 1.35, -.2], [s * .55, 1.75, -.9], [s * .7, 1.2, -1.7], [s * .72, .5, -1.95]], .055, 16, 5, .7), '#d8452a', 0, { c2: '#ffce54' }); }
  if (t.s === 'helm') { H(sph(HR * 1.17, low ? 10 : 18, 9, 0, TAU, 0, 1.5), c, mat(0, .07, -.03, -.12)); H(tor(HR * 1.13, .055, 5, low ? 10 : 22), c2, mat(0, .13, -.03, Math.PI / 2 - .12)); H(cone(.09, .26, 6), c2, mat(0, .8, -.08)); H(blade([[-.13, 0], [.13, 0], [.17, .25], [0, .42], [-.17, .25]], .04, .02), c2, mat(0, .22, .58, -.1)); for (const s of [-1, 1]) H(box(.07, .5, .34), c, mat(s * .6, -.16, -.08, 0, 0, s * .1)); H(sph(.55, 8, 6, 0, TAU, 1.3, .8), c, mat(0, .02, -.16, .1, 0, 0, 1.12, 1.1, 1)); if (t.plume) H(tube([[0, .82, -.08], [0, 1.15, -.3], [0, .95, -.8], [0, .35, -1.05]], low ? .1 : .14, low ? 5 : 12, low ? 4 : 6, .75), t.plume, 0); if (t.horn) for (const s of [-1, 1]) H(tube([[s * .5, .3, 0], [s * .85, .5, .05], [s * .95, .95, .1]], .1, 7, 6, .95), t.horn, 0); }
  if (t.s === 'scholar') { H(cyl(.46, .5, .22, 14), c2, mat(0, .42, -.04, -.08)); H(cyl(.52, .42, .85, 14), c, mat(0, .9, -.1, -.08)); for (const x of [-.24, 0, .24]) H(box(.03, .82, .03), c2, mat(x, .9, Math.sqrt(.22 - x * x) - .06, -.08)); }
  if (t.s === 'satgat') { H(cone(1, .5, low ? 10 : 18), c, mat(0, .5, 0), { c2: t.c2 || c }); H(sph(.08, 6, 5), c, mat(0, .76, 0)); }
  if (t.s === 'phones') { H(tor(HR * 1.15, .055, 6, 20, Math.PI), c, mat(0, 0, -.02)); for (const s of [-1, 1]) { H(cyl(.2, .2, .13, 14), c, mat(s * .64, -.04, -.02, 0, 0, Math.PI / 2)); H(cyl(.14, .14, .16, 12), c2, mat(s * .67, -.04, -.02, 0, 0, Math.PI / 2)); } }
  if (t.s === 'demon') { for (const s of [-1, 1]) H(tube([[s * .4, .4, 0], [s * .85, .75, -.05], [s * .85, 1.3, .05], [s * .5, 1.65, .15]], .15, 12, 7, .92), '#1c1018', 0, { c2: '#7a1a2a' }); H(cyl(.4, .36, .15, 14), c, mat(0, .5, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; H(cone(.09, .36, 4), c, mat(Math.sin(a) * .36, .74, Math.cos(a) * .36)); } H(sph(.1, 8, 6), '#ff2a5a', mat(0, .54, .38), { glow: 2.5 }); }
  if (low) { for (const s of [-1, 1]) H(sph(.075, 6, 5), L.eyeC || '#1a1218', mat(s * .2, -.07, .52, 0, 0, 0, .75, 1.35, .5), { flat: 1, glow: L.eyeC ? 3 : 1 }); }
  return R;
}
// ── 무기 (손에 쥔 자리에서 위쪽(+Y)이 날)
const LBF = -1; // 활 앞쪽(+X)
export const WEAPON = {
  sword: (w) => [[cyl(.05, .05, .4, 8), w.grip || '#3a2a2a', mat(0, 0, 0)], [sph(.085, 8, 6), w.c2, mat(0, -.24, 0)], [box(.5, .1, .15), w.c2, mat(0, .24, 0)], [blade([[-.15, 0], [.15, 0], [.19, 1.3], [0, 1.75], [-.19, 1.3]], .05, .035), w.c1, mat(0, .29, 0)], [blade([[-.05, .05], [.05, .05], [.05, 1.3], [0, 1.5], [-.05, 1.3]], .12, .005), w.glow || w.c2, mat(0, .29, 0), { glow: w.glow ? 1.8 : 1 }]],
  gem: (w) => [[cyl(.04, .04, .34, 7), '#3a2a2a', mat()], [box(.36, .08, .12), w.c2, mat(0, .2, 0)], [blade([[-.09, 0], [.09, 0], [.1, 1.1], [0, 1.42], [-.1, 1.1]], .04, .025), w.c1, mat(0, .24, 0)]],
  dagger: (w) => [[cyl(.045, .045, .3, 7), '#2a2226', mat()], [box(.3, .07, .12), w.c2, mat(0, .17, 0)], [blade([[-.06, 0], [.1, 0], [.17, .45], [.02, .98], [-.05, .5]], .04, .02), w.c1, mat(0, .2, 0)]],
  hammer: (w) => [[cyl(.06, .06, 2, 8), w.grip || '#5a3a26', mat(0, .3, 0)], [cyl(.34, .34, .9, 8), w.c1, mat(0, 1.35, 0, Math.PI / 2, 0, 0)], [cyl(.4, .4, .16, 8), w.c2, mat(0, 1.35, .42, Math.PI / 2)], [cyl(.4, .4, .16, 8), w.c2, mat(0, 1.35, -.42, Math.PI / 2)], [cone(.14, .4, 6), w.c2, mat(0, 1.83, 0)], ...[0, 1, 2, 3].map(i => [cone(.08, .2, 5), w.c2, mat(Math.sin(i * 1.57) * .4, 1.35 + Math.cos(i * 1.57) * .4, 0, 0, 0, -i * 1.57)])],
  glaive: (w) => [[cyl(.05, .05, 2.6, 8), w.grip || '#2f5a3a', mat(0, .3, 0)], [cyl(.09, .07, .2, 8), w.c2, mat(0, 1.62, 0)], [sph(.09, 8, 6), w.c2, mat(0, -1.02, 0)], [blade([[-.08, 0], [.1, 0], [.34, .35], [.42, .85], [.22, 1.35], [.1, 1.42], [.08, 1.05], [-.12, .8], [-.02, .62], [-.16, .4]], .05, .03), w.c1, mat(0, 1.7, 0)], [cone(.13, .4, 7), w.tas || '#c8302a', mat(.0, 1.45, 0, Math.PI)]],
  halberd: (w) => [[cyl(.05, .05, 2.6, 8), w.grip || '#4a1c24', mat(0, .3, 0)], [cone(.12, .75, 4), w.c1, mat(0, 2.05, 0, 0, 0, 0, 1, 1, .5)], ...[-1, 1].map(s => [blade([[.1, -.12], [.2, .12], [.42, .3], [.46, .62], [.62, .18], [.5, -.28], [.3, -.3]], .05, .025), w.c1, mat(0, 1.65, 0, 0, s < 0 ? Math.PI : 0)]), [cyl(.09, .09, .2, 8), w.c2, mat(0, 1.55, 0)], [cone(.13, .4, 7), w.tas || '#e02a2a', mat(0, 1.36, 0, Math.PI)]],
  spear: (w) => [[cyl(.045, .045, 2.7, 8), w.grip || '#e8eef8', mat(0, .3, 0)], [cone(.14, .32, 8), w.tas || '#c8302a', mat(0, 1.55, 0, Math.PI)], [blade([[-.05, 0], [.05, 0], [.14, .28], [0, .85], [-.14, .28]], .04, .025), w.c1, mat(0, 1.65, 0)], [sph(.07, 8, 6), w.c2, mat(0, -1.05, 0)]],
  fan: (w) => [[cyl(.04, .04, .5, 7), w.grip || '#2f6a6a', mat(0, .05, 0)], ...[-3, -2, -1, 0, 1, 2, 3].map(i => [blade([[-.03, 0], [.03, 0], [.13, .55], [0, .95], [-.13, .55]], .012, .01), i % 2 ? w.c2 : w.c1, mat(0, .28, i * .012, 0, 0, i * .27)]), [sph(.08, 8, 6), w.gem || '#7fe0c0', mat(0, .3, .06)]],
  wfan: (w) => [[cyl(.035, .035, .25, 7), w.grip || '#8a3a5a', mat(0, .02, 0)], ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => [blade([[-.02, 0], [.02, 0], [.11, .72], [-.11, .72]], .012, .008), i % 2 ? w.c2 : w.c1, mat(0, .1, i * .006, 0, 0, i * .24)])],
  axe: (w) => [[cyl(.055, .055, 2.1, 8), w.grip || '#4a3226', mat(0, .3, 0)], ...[-1, 1].map(s => [blade([[.05, -.18], [.35, -.42], [.62, -.2], [.68, .1], [.6, .38], [.35, .5], [.05, .2]], .06, .03), w.c1, mat(0, 1.15, 0, 0, s < 0 ? Math.PI : 0)]), [cone(.09, .35, 6), w.c2, mat(0, 1.55, 0)]],
  shortsword: (w) => [[cyl(.04, .04, .28, 6), '#3a2a2a', mat()], [box(.3, .07, .1), w.c2, mat(0, .17, 0)], [box(.13, .95, .045), w.c1, mat(0, .68, 0)], [cone(.066, .2, 4), w.c1, mat(0, 1.25, 0, 0, Math.PI / 4, 0, 1, 1, .5)]],
  pike: (w) => [[cyl(.04, .04, 2.6, 6), w.grip || '#6a4a30', mat(0, .3, 0)], [cone(.09, .42, 4), w.c1, mat(0, 1.8, 0)], [cone(.1, .22, 6), w.tas || '#b02a2a', mat(0, 1.5, 0, Math.PI)]],
  // 각궁: 활대는 Y 축으로 벌어지고 +X 쪽이 화살이 나가는 앞
  longbow: (w) => { const q = LBF; return [[tube([[0, -1.25, .3], [0, -1.08, -.02], [0, -.6, -.2], [0, -.16, -.12], [0, 0, -.1], [0, .16, -.12], [0, .6, -.2], [0, 1.08, -.02], [0, 1.25, .3]].map(p => [q ? p[2] * q : 0, p[1], q ? 0 : p[2]]), .062, 26, 6), w.c1, 0], [cyl(.085, .085, .42, 8), w.c2, mat(q ? -.1 * q : 0, 0, q ? 0 : -.1)], ...[-1, 1].map(s => [sph(.1, 8, 6), w.c2, mat(q ? .24 * q : 0, s * 1.22, q ? 0 : .24)]), [cyl(.012, .012, 2.4, 4), '#fff6d8', mat(q ? .28 * q : 0, 0, q ? 0 : .28)]]; },
  bow: (w) => [[tube([[0, -.85, .22], [0, -.45, -.02], [0, 0, -.08], [0, .45, -.02], [0, .85, .22]], .045, 10, 5), w.grip || '#6a4426', 0], [cyl(.01, .01, 1.7, 4), '#f0f0e0', mat(0, 0, .22)]],
};
export const REACH = { sword: 1.9, gem: 1.5, dagger: 1.1, hammer: 1.8, glaive: 2.9, halberd: 2.6, spear: 2.4, fan: 1.1, wfan: .8, axe: 1.5, longbow: 1 };
function weaponPieces(L) {
  const R = [], add = (w, slot) => { if (!w) return; for (const [g, c, m, o] of WEAPON[w.t](w)) R.push(piece(g, c, slot, bind[slot].clone().multiply(m || M()), { flat: 0, ...o })); };
  add(L.wp, 'handslotr'); add(L.off, 'handslotl'); return R;
}
function gearPieces(L, low) {
  const R = [], ch = bind.chest.elements[13], add = (g, c, b, m, o) => R.push(piece(g, c, b, m, o));
  if (L.pads) for (const s of [-1, 1]) { const u = bind[s > 0 ? 'upperarml' : 'upperarmr'].elements, x = Math.abs(u[12]) * s, y = u[13]; add(sph(.27, low ? 7 : 12, 6, 0, TAU, 0, 1.7), L.pads, s > 0 ? 'upperarml' : 'upperarmr', mat(x + s * .06, y + .02, u[14], 0, 0, -s * .55, 1.1, .9, 1.1)); if (!low) { add(tor(.27, .035, 5, 16), L.pads2 || '#f0c654', s > 0 ? 'upperarml' : 'upperarmr', mat(x + s * .055, y + .01, u[14], Math.PI / 2, -s * .55, 0, 1.1)); add(cone(.07, .22, 5), L.pads2 || '#f0c654', s > 0 ? 'upperarml' : 'upperarmr', mat(x + s * .17, y + .28, u[14], 0, 0, -s * .5)); } }
  if (L.quiver) { add(cyl(.17, .14, .8, 9), L.quiver, 'chest', mat(.12, ch + .02, -.52, .1, 0, -.45)); for (let i = 0; i < 5; i++) { const x = .3 + (i % 3) * .07 - .07, y = ch + .5 + (i % 2) * .06; add(cyl(.018, .018, .35, 4), '#c8a070', 'chest', mat(x, y - .02, -.55 + (i % 2) * .08, .1, 0, -.45)); add(box(.02, .2, .1), i % 2 ? '#ffffff' : '#ff9a3a', 'chest', mat(x + .06, y + .12, -.55 + (i % 2) * .08, .1, 0, -.45)); } }
  if (L.scarf) { add(tor(.34, .12, 6, low ? 10 : 18), L.scarf, 'chest', mat(0, ch + .3, 0, Math.PI / 2, 0, 0, 1, 1, 1)); if (!low) for (const s of [-1, 1]) { const g = new T.PlaneGeometry(.2, 1.05, 1, 6); add(g, L.scarf, 'chest', mat(s * .16, ch - .2, -.44, .1, Math.PI, s * .12), { cape: 1 }); add(g, L.scarf, 'chest', mat(s * .16, ch - .2, -.43, .1, 0, -s * .12), { cape: 1 }); } }
  if (L.cape && !low) { for (const f of [0, 1]) { const g = new T.PlaneGeometry(1.05, 1.35, 6, 8); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = .5 - P.getY(i) / 1.35; P.setX(i, P.getX(i) * (.62 + k * .5)); P.setZ(i, (f ? -1 : 1) * -(P.getX(i) ** 2) * .55 * (f ? -1 : 1)); } g.computeVertexNormals(); if (f) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } const N = g.attributes.normal; for (let i = 0; i < N.array.length; i++) N.array[i] *= -1; } add(g, f ? L.cape : (L.cape2 || L.cape), 'chest', mat(0, ch - .38, -.44, .06, 0, 0), { cape: 1 }); } }
  if (L.skirt) for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, hy = bind.hips.elements[13]; add(box(.26, .4, .06), i % 2 ? L.skirt : (L.skirt2 || L.skirt), 'hips', mat(Math.sin(a) * .47, hy - .04, Math.cos(a) * .42, -.28 * Math.cos(a), 0, 0).multiply(M()).multiply(mat(0, 0, 0, 0, a, 0))); }
  if (L.belt) add(tor(.44, .07, 5, low ? 10 : 20), L.belt, 'spine', mat(0, bind.hips.elements[13] + .16, 0, Math.PI / 2, 0, 0, 1.03, 1, 1));
  return R;
}
export function buildGeometry(L, low = false) {
  if (!bind) prepare();
  const parts = [...bodyPieces(L, low), ...(L.skull ? [] : headPieces(L, low)), ...gearPieces(L, low), ...weaponPieces(L)];
  const g = T.mergeGeometries(parts); g.computeBoundingSphere(); return g;
}
export const bindOf = n => bind[n];
// ── 얼굴 그림(표정 네 가지: 보통, 눈감음, 기합, 아픔)
export function faceTexture(L) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); const e = L.eye || '#3a2a20', ink = '#20141c', br = L.browC || L.hair?.c || '#2a1c18';
  for (let f = 0; f < 4; f++) {
    x.save(); x.translate(f * 256, 0); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); x.lineCap = 'round'; x.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const X = 128 + s * 50, Y = 128; x.save(); x.translate(X, Y); x.scale(s, 1);
      if (f === 1) { x.strokeStyle = ink; x.lineWidth = 8; x.beginPath(); x.arc(0, -4, 24, .25, Math.PI - .25); x.stroke(); }
      else if (f === 3) { x.strokeStyle = ink; x.lineWidth = 9; x.beginPath(); x.moveTo(22, -20); x.lineTo(-18, 2); x.lineTo(22, 22); x.stroke(); }
      else {
        const h = L.small ? 27 : 36, w = L.small ? 22 : 25; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 0, w, h, 0, 0, TAU); x.fill(); x.save(); x.clip();
        const g = x.createLinearGradient(0, -h, 0, h); g.addColorStop(0, ink); g.addColorStop(.42, e); g.addColorStop(1, new T.Color(e).lerp(new T.Color('#fff'), .45).getStyle()); x.fillStyle = g; x.beginPath(); x.ellipse(-3, 2, w * .78, h * .86, 0, 0, TAU); x.fill();
        x.fillStyle = ink; x.beginPath(); x.ellipse(-3, 0, w * .34, h * .42, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-11 * s, -14, 8, 10, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(6 * s, 15, 4.5, 0, TAU); x.fill(); x.restore();
        x.strokeStyle = ink; x.lineWidth = L.f ? 9 : 8; x.beginPath(); x.moveTo(-w - 1, -h * .3); x.quadraticCurveTo(-4, -h - (L.fierce ? 1 : 7), w + 3, -h * .42); x.stroke(); if (L.f) { x.lineWidth = 5; x.beginPath(); x.moveTo(w, -h * .4); x.lineTo(w + 11, -h * .75); x.stroke(); }
      }
      x.strokeStyle = br; x.lineWidth = L.brw ? 13 : L.f ? 6 : 10; const an = L.fierce || f === 2 ? 10 : -2; x.beginPath(); x.moveTo(-24, -52 + an); x.quadraticCurveTo(2, -62, 27, -54 - an * .5); x.stroke();
      if (L.blush !== 0 && !L.fierce) { x.fillStyle = 'rgba(255,110,100,.34)'; x.beginPath(); x.ellipse(16, 46, 20, 11, 0, 0, TAU); x.fill(); } x.restore();
    }
    x.strokeStyle = L.lip || ink; x.lineWidth = 6; x.beginPath();
    if (f === 2) { x.fillStyle = '#7a2030'; x.moveTo(104, 190); x.quadraticCurveTo(128, 182, 152, 190); x.quadraticCurveTo(148, 226, 128, 226); x.quadraticCurveTo(108, 226, 104, 190); x.fill(); x.stroke(); }
    else if (f === 3) { x.moveTo(106, 204); x.lineTo(118, 196); x.lineTo(130, 206); x.lineTo(142, 196); x.lineTo(152, 204); x.stroke(); }
    else { x.moveTo(112, 194); x.quadraticCurveTo(128, L.fierce ? 190 : 206, 144, 194); x.stroke(); }
    if (L.beard === 'goat' || L.beard === 'long' || L.stache) { x.strokeStyle = L.beardC || br; x.lineWidth = 11; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(128 + s * 5, 176); x.quadraticCurveTo(128 + s * 30, 172, 128 + s * 46, 196); x.stroke(); } }
    if (L.scar) { x.strokeStyle = '#b04a3a'; x.lineWidth = 6; x.beginPath(); x.moveTo(60, 70); x.lineTo(92, 180); x.stroke(); }
    if (L.patch) { x.fillStyle = '#181418'; x.beginPath(); x.ellipse(78, 128, 34, 38, 0, 0, TAU); x.fill(); x.strokeStyle = '#181418'; x.lineWidth = 8; x.beginPath(); x.moveTo(20, 60); x.lineTo(240, 100); x.stroke(); }
    x.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.repeat.set(.25, 1); t.anisotropy = 4; return t;
}
let FG = null;
export function faceMesh(L) {
  if (!FG) { FG = new T.SphereGeometry(HR * 1.018, 16, 12, Math.PI / 2 - .85, 1.7, Math.PI / 2 - .78, 1.62); FG.scale(1.04, .98, 1); const inv = bind.head.clone().invert(); FG.translate(0, HC.y, HC.z); FG.applyMatrix4(inv); }
  const m = new T.Mesh(FG, new T.MeshBasicMaterial({ map: faceTexture(L), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.renderOrder = 1; return m;
}
export const headPos = () => HC;
