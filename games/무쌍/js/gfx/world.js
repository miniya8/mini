// 전장: 땅, 풀, 강, 하늘, 산, 건물. 전장마다의 모양은 js/data/stages.js 에서 정한다
import * as T from 'three';
import { A } from '../core/assets.js';
import { clamp, seeded, smooth, TAU, dist } from '../core/util.js';
import { kit, propGeo } from './buildings.js';
import { shared } from './toon.js';
const V3 = T.Vector3;
// 카메라 코앞을 가리는 건물은 점점이 비워서 장수가 보이게 한다
const nearFade = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n float nd=smoothstep(8.6,5.2,length(vViewPosition)); if(nd>0.){ float dn=fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9898,78.233)))*43758.5453); if(dn<nd*.93) discard; }'); }; return m; };
export class World {
  constructor(scene, S, q) {
    this.scene = scene; this.S = S; this.q = q; this.g = new T.Group(); scene.add(this.g); this.rnd = seeded(S.seed || 7); this.hx = S.size[0]; this.hz = S.size[1]; this.circles = []; this.boxes = []; this.banners = []; this.fires = []; this.dyn = [];
    this.river = S.river; this.flats = [...(S.bases || []).map(b => [b.x, b.z, b.r + 4]), ...(S.flats || [])];
    this.sky(); this.lights(); this.splat(); this.terrain(); this.water(); this.build(); this.grass(); this.air();
  }
  riverD(x, z) { if (!this.river) return 99; const r = this.river, c = r.at + Math.sin((r.axis === 'x' ? x : z) * .045 + 1) * r.amp; return Math.abs((r.axis === 'x' ? z : x) - c) - r.w; }
  h(x, z) {
    let y = .42 * Math.sin(x * .07 + 1.3) * Math.cos(z * .06) + .22 * Math.sin(x * .17 + z * .13); for (const f of this.flats) { const d = Math.hypot(x - f[0], z - f[1]); if (d < f[2] + 8) y *= smooth((d - f[2]) / 8); }
    const d = Math.hypot(Math.max(0, Math.abs(x) - this.hx), Math.max(0, Math.abs(z) - this.hz)); if (d > 0) y += smooth(d / 26) * 10 + Math.sin(x * .2) * Math.cos(z * .23) * smooth(d / 20) * 1.6;
    if (this.river) { const r = this.riverD(x, z); if (r < 4) y = y * smooth(r / 4) - 1.05 * (1 - smooth((r + 1.5) / 5.5)); } return y;
  }
  inWater(x, z) { return this.river && this.riverD(x, z) < 1 && !this.onBridge(x, z); }
  onBridge(x, z) { return (this.S.bridges || []).some(b => Math.abs(x - b.x) < (b.alongX ? b.l : b.w) / 2 && Math.abs(z - b.z) < (b.alongX ? b.w : b.l) / 2); }
  // 다리 위에서는 다리 높이
  ground(x, z) { for (const b of this.S.bridges || []) { const u = b.alongX ? x - b.x : z - b.z, v = b.alongX ? z - b.z : x - b.x; if (Math.abs(u) < b.l / 2 && Math.abs(v) < b.w / 2) return Math.max(this.h(x, z), .25 + Math.cos(u / b.l * Math.PI) * (b.h ?? .9)); } return this.h(x, z); }
  bound(p, r = .5) { const hx = this.hx - r, hz = this.hz - r; p.x = clamp(p.x, -hx, hx); p.z = clamp(p.z, -hz, hz); }
  collide(p, r) {
    for (const c of this.circles) { const dx = p.x - c.x, dz = p.z - c.z, R = c.r + r, d = dx * dx + dz * dz; if (d < R * R) { const q = Math.sqrt(d) || .01; p.x = c.x + dx / q * R; p.z = c.z + dz / q * R; } }
    for (const b of this.boxes) { if (b.off) continue; const dx = p.x - b.x, dz = p.z - b.z, X = b.hx + r, Z = b.hz + r; if (Math.abs(dx) < X && Math.abs(dz) < Z) { const px = X - Math.abs(dx), pz = Z - Math.abs(dz); if (px < pz) p.x += Math.sign(dx || 1) * px; else p.z += Math.sign(dz || 1) * pz; } }
    this.bound(p, r);
  }
  sky() {
    const s = this.S.sky, m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(s.top) }, b: { value: new T.Color(s.low) }, c: { value: new T.Color(s.sun) }, d: { value: new V3(...s.dir).normalize() }, uTime: shared.uTime, ck: { value: s.cloud ?? .5 } }, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position.z=gl_Position.w*.9999; }',
      fragmentShader: `varying vec3 p; uniform vec3 a,b,c,d; uniform float uTime,ck; float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 q){return n(q)*.5+n(q*2.1)*.27+n(q*4.3)*.15+n(q*8.7)*.08;}
      void main(){ vec3 q=normalize(p); float y=max(q.y,0.); vec3 k=mix(b,a,pow(y,.55)); float s=max(dot(q,d),0.); k+=c*(pow(s,420.)*5.+pow(s,18.)*.35+pow(s,4.)*.14); if(q.y>.02){ vec2 u=q.xz/(q.y+.12)*1.5+uTime*.008; float f=smoothstep(.45,.85,fb(u))*smoothstep(.02,.22,q.y)*ck; k=mix(k,mix(b,vec3(1.),.55)+c*pow(s,6.)*.5,f*.85); } gl_FragColor=vec4(k,1.); }` });
    const d = new T.Mesh(new T.SphereGeometry(300, 24, 16), m); d.frustumCulled = false; d.renderOrder = -10; this.g.add(d); this.scene.fog = new T.Fog(new T.Color(s.fog || s.low), s.near || 42, s.far || 175); this.scene.background = null;
  }
  lights() {
    const s = this.S.sky; const h = new T.HemisphereLight(s.amb || '#dcE8ff', s.gnd || '#8a7458', s.ak || 1.35); this.g.add(h); const d = this.sun = new T.DirectionalLight(s.sun, s.sk || 2.7); this.sd = new V3(...s.dir).normalize(); if (this.q.shadow) { d.castShadow = true; d.shadow.mapSize.set(this.q.shadow, this.q.shadow); const c = d.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 5; c.far = 110; d.shadow.bias = -.0007; d.shadow.normalBias = .05; } this.g.add(d, d.target); shared.uRim.value.set(s.rim || '#cfe0ff');
  }
  splat() { // 길과 광장: R 흙, G 돌바닥, B 그을림
    const N = 512, c = this.sc = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); this.W = Math.max(this.hx, this.hz) + 48; const K = N / (this.W * 2), P = v => (v + this.W) * K; x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round';
    for (const r of this.S.roads || []) for (const [w, a] of [[1.5, .35], [1, .65]]) { x.strokeStyle = r.stone ? `rgba(0,255,0,${a})` : `rgba(255,0,0,${a})`; x.lineWidth = r.w * K * w; x.beginPath(); r.p.forEach(([a, b], i) => i ? x.lineTo(P(a), P(b)) : x.moveTo(P(a), P(b))); x.stroke(); }
    for (const b of this.S.bases || []) { const g = x.createRadialGradient(P(b.x), P(b.z), 0, P(b.x), P(b.z), (b.r + 3) * K); g.addColorStop(0, b.stone ? '#0f0' : '#f00'); g.addColorStop(.75, b.stone ? '#0e0' : '#d00'); g.addColorStop(1, '#000'); x.fillStyle = g; x.beginPath(); x.arc(P(b.x), P(b.z), (b.r + 3) * K, 0, TAU); x.fill(); }
    for (let i = 0; i < 120; i++) { const a = P((this.rnd() * 2 - 1) * this.hx), b = P((this.rnd() * 2 - 1) * this.hz), r = (1 + this.rnd() * 4) * K, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(200,0,0,.55)'); g.addColorStop(1, 'rgba(200,0,0,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
    this.sd2 = x.getImageData(0, 0, N, N).data; this.N = N; this.K = K; const t = this.st = new T.CanvasTexture(c); t.flipY = false;
    const H = 256, d = new Uint16Array(H * H * 4); for (let j = 0; j < H; j++) for (let i = 0; i < H; i++) d[(j * H + i) * 4] = T.DataUtils.toHalfFloat(this.h((i + .5) / H * 2 * this.W - this.W, (j + .5) / H * 2 * this.W - this.W)); const ht = this.ht = new T.DataTexture(d, H, H, T.RGBAFormat, T.HalfFloatType); ht.minFilter = ht.magFilter = T.LinearFilter; ht.needsUpdate = true;
  }
  road(x, z) { const i = Math.floor((x + this.W) * this.K), j = Math.floor((z + this.W) * this.K); if (i < 0 || j < 0 || i >= this.N || j >= this.N) return 0; const o = (j * this.N + i) * 4; return Math.max(this.sd2[o], this.sd2[o + 1]) / 255; }
  terrain() {
    const n = 150, g = new T.PlaneGeometry(this.W * 2, this.W * 2, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, this.h(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const G = this.S.ground, m = new T.MeshLambertMaterial(); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tS: { value: this.st }, tA: { value: A.tex[G.a] }, tB: { value: A.tex[G.b] }, tC: { value: A.tex[G.c] }, cA: { value: new T.Color(G.ca || '#fff') }, cB: { value: new T.Color(G.cb || '#fff') }, cC: { value: new T.Color(G.cc || '#fff') }, uW: { value: this.W } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform sampler2D tS,tA,tB,tC; uniform vec3 cA,cB,cC; uniform float uW;').replace('#include <color_fragment>', `
       vec2 w=vWp.xz; vec4 sp=texture2D(tS,(w+uW)/(2.*uW)); vec3 a=texture2D(tA,w*.13).rgb*.6+texture2D(tA,w.yx*.031).rgb*.5; vec3 b=texture2D(tB,w*.15).rgb; vec3 c=texture2D(tC,w*.16).rgb;
       float lb=dot(b,vec3(.33)); float kr=smoothstep(.28,.62,sp.r+(lb-.4)*.45); float kg=smoothstep(.3,.6,sp.g+(dot(c,vec3(.33))-.3)*.4); vec3 q=mix(a*cA,b*cB,kr); q=mix(q,c*cC,kg);
       float mo=sin(w.x*.05+sin(w.y*.07)*2.)*.5+.5; q*=.88+.2*mo; float stp=smoothstep(3.,8.,vWp.y); q=mix(q,a*cA*.8,stp); diffuseColor.rgb*=q*1.12;`);
    }; const me = new T.Mesh(g, m); me.receiveShadow = true; this.g.add(me);
  }
  water() {
    if (!this.river) return; const g = new T.PlaneGeometry(this.W * 2, this.W * 2, 1, 1); g.rotateX(-Math.PI / 2); const s = this.S.sky, m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uTime: shared.uTime, a: { value: new T.Color(this.river.c || '#2f7fa8') }, b: { value: new T.Color(s.low) }, tH: { value: this.ht }, uW: { value: this.W }, fc: { value: new T.Color(s.fog || s.low) }, sd: { value: this.sd } }, vertexShader: 'varying vec3 p; void main(){ p=position; p.y=-.42; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec3 p; uniform float uTime,uW; uniform vec3 a,b,fc,sd; uniform sampler2D tH; float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float y=texture2D(tH,(p.xz+uW)/(2.*uW)).r; float d=-.42-y; if(d<-.05||y>3.) discard; vec2 u=p.xz*.55; float w=n(u+uTime*vec2(.5,.35))+n(u*2.3-uTime*vec2(.4,.7))*.5; vec3 V=normalize(cameraPosition-p); vec3 N=normalize(vec3((w-.75)*.5,1.,(n(u.yx*1.7+uTime*.4)-.5)*.5)); float f=pow(1.-max(dot(N,V),0.),3.); vec3 c=mix(a*.8,b,f*.8+.12); float sp=pow(max(dot(reflect(-sd,N),V),0.),90.); c+=sp*2.; float e=smoothstep(.2,.0,d+sin(uTime*1.6+w*6.)*.06); c=mix(c,vec3(1.),e*.75*step(.45,w)); c+=smoothstep(1.08,1.2,w)*.22; float fo=smoothstep(50.,175.,length(cameraPosition-p)); c=mix(c,fc,fo); gl_FragColor=vec4(c,clamp(.62+d*.5,0.,.93)); }` }); const w = new T.Mesh(g, m); w.frustumCulled = false; w.renderOrder = 1; this.g.add(w);
  }
  add(geos, o = {}) { if (!geos.length) return; const g = T.mergeGeometries(geos.map(x => x.index ? x.toNonIndexed() : x)); g.computeBoundingSphere(); const me = new T.Mesh(g, this.lam ||= nearFade(new T.MeshLambertMaterial({ vertexColors: true }))); me.castShadow = o.shadow !== false; me.receiveShadow = true; this.g.add(me); return me; }
  put(L, g, x, z, ry = 0, s = 1, dy = 0) { L.push(g.clone().applyMatrix4(new T.Matrix4().compose(new V3(x, this.h(x, z) + dy, z), new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry), typeof s === 'number' ? new V3(s, s, s) : new V3(...s)))); }
  build() {
    const S = this.S, R = this.rnd, L = [], far = [];
    // 거점: 사방의 문과 담, 깃발, 화톳불
    for (const b of S.bases || []) { const col = b.team ? S.enemyC || '#c83a3a' : '#3a72c8'; this.base(b, L, col); }
    for (const b of S.bridges || []) this.put(L, kit.bridge(b.l, b.w, b.h ?? .9, b.style), b.x, b.z, b.alongX ? Math.PI / 2 : 0, 1, -this.h(b.x, b.z));
    for (const o of S.objects || []) { const g = kit[o.k] ? kit[o.k](...(o.a || [])) : propGeo(o.k); this.put(L, g, o.x, o.z, o.r || 0, o.s || 1, o.y || 0); if (o.c) this.circles.push({ x: o.x, z: o.z, r: o.c }); if (o.b) this.boxes.push({ x: o.x, z: o.z, hx: o.b[0], hz: o.b[1] }); if (o.banner) this.banners.push([o.x, o.z, o.banner]); }
    // 나무와 바위: 길과 거점을 피해 뿌린다
    const free = (x, z, m) => this.road(x, z) < .12 && this.riverD(x, z) > 3 && !(S.bases || []).some(b => Math.hypot(b.x - x, b.z - z) < b.r + m) && !(S.objects || []).some(o => Math.hypot(o.x - x, o.z - z) < (o.c || 3) + 3) && Math.hypot(x - S.start[0], z - S.start[1]) > 9;
    const tree = S.trees || ['tree_single_A', 'tree_single_B'], tint = S.leaf && new T.Color(S.leaf);
    const leaf = n => { const g = propGeo(n).clone(); if (tint) { const c = g.attributes.color.clone(), k = new T.Color(), h = {}; for (let i = 0; i < c.count; i++) { k.setRGB(c.getX(i), c.getY(i), c.getZ(i)); k.getHSL(h); if (h.h > .16 && h.h < .55) { const l = h.l; k.copy(tint).multiplyScalar(.55 + l * 1.5); c.setXYZ(i, k.r, k.g, k.b); } } g.setAttribute('color', c); } return g; }; const TG = Object.fromEntries([...new Set([...tree, 'tree_single_A', 'tree_single_B'])].map(n => [n, leaf(n)]));
    let n = 0; for (let i = 0; i < 700 && n < (S.nTree ?? 46); i++) { const x = (R() * 2 - 1) * this.hx, z = (R() * 2 - 1) * this.hz; if (!free(x, z, 5)) continue; const s = 3.6 + R() * 2.6; this.put(L, TG[tree[Math.floor(R() * tree.length)]], x, z, R() * TAU, [s, s * (1 + R() * .3), s]); this.circles.push({ x, z, r: .5 }); n++; }
    n = 0; for (let i = 0; i < 300 && n < 26; i++) { const x = (R() * 2 - 1) * this.hx, z = (R() * 2 - 1) * this.hz; if (!free(x, z, 4)) continue; const s = 5 + R() * 8; this.put(L, propGeo('rock_single_' + 'ABCDE'[Math.floor(R() * 5)]), x, z, R() * TAU, s, -.1); if (s > 8) this.circles.push({ x, z, r: s * .13 }); n++; }
    // 바깥 언덕의 숲과 먼 산
    for (let i = 0; i < 230; i++) { const a = R() * TAU, k = 1.06 + R() * .42, x = Math.cos(a) * this.hx * k * 1.25, z = Math.sin(a) * this.hz * k * 1.25; if (Math.abs(x) < this.hx + 2 && Math.abs(z) < this.hz + 2) continue; if (Math.abs(x) > this.W - 4 || Math.abs(z) > this.W - 4 || this.riverD(x, z) < 3) continue; const s = 5 + R() * 5; this.put(far, TG[tree[i % tree.length]], x, z, R() * TAU, s); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + R() * .15, r = Math.max(this.hx, this.hz) + 62 + R() * 45, s = 30 + R() * 34; const g = leaf(['mountain_A', 'mountain_B', 'mountain_C', 'mountain_A_grass_trees'][i % 4]); far.push(g.applyMatrix4(new T.Matrix4().compose(new V3(Math.cos(a) * r, -3, Math.sin(a) * r), new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), R() * TAU), new V3(s, s * (.5 + R() * .5), s)))); }
    if (S.city) for (let i = 0; i < 34; i++) { const a = S.city + (i / 34 - .5) * 1.9, r = Math.max(this.hx, this.hz) + 40 + (i % 3) * 13; far.push(kit.apart(5 + R() * 5, 16 + R() * 26, i).applyMatrix4(new T.Matrix4().compose(new V3(Math.sin(a) * r, 6, Math.cos(a) * r), new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), a + R() * .4), new V3(1, 1, 1)))); }
    // 화면 밖을 그리지 않도록 구역별로 나눠 합친다
    const cell = {}; for (const g of L) { g.computeBoundingSphere(); const c = g.boundingSphere.center, k = Math.floor(c.x / 34) + ',' + Math.floor(c.z / 34); (cell[k] ||= []).push(g); } for (const k in cell) this.add(cell[k]); const fc = {}; for (const g of far) { g.computeBoundingSphere(); const c = g.boundingSphere.center, k = Math.floor((Math.atan2(c.x, c.z) + Math.PI) / TAU * 8); (fc[k] ||= []).push(g); } for (const k in fc) this.add(fc[k], { shadow: false });
    this.makeBanners();
  }
  base(b, L, col) {
    const r = b.r, st = b.style || 'wood', W = st === 'stone'; b.gates = [];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, gx = b.x + Math.sin(a) * r, gz = b.z + Math.cos(a) * r, open = !b.gate || b.gate.includes(k), gw = 7, seg = (r * 2 - gw) / 2;
      if (st === 'open') { for (const s of [-1, 1]) { const px = gx + Math.cos(a) * s * r * .8, pz = gz - Math.sin(a) * s * r * .8; this.put(L, propGeo('fence_wood_straight'), px, pz, a + Math.PI / 2, 4); } continue; }
      if (open) { this.put(L, W ? kit.gate(gw, col) : kit.woodgate(gw), gx, gz, a); const cx = Math.cos(a), cz = -Math.sin(a); for (const s of [-1, 1]) this.circles.push({ x: gx + cx * s * (gw / 2 + .2), z: gz + cz * s * (gw / 2 + .2), r: .8 }); for (const s of [-1, 1]) { const m = s * (gw / 2 + seg / 2); const px = gx + cx * m, pz = gz + cz * m; this.put(L, W ? kit.wall(seg) : kit.palisade(seg), px, pz, a); this.boxes.push(k % 2 ? { x: px, z: pz, hx: .6, hz: seg / 2 } : { x: px, z: pz, hx: seg / 2, hz: .6 }); } }
      else { this.put(L, W ? kit.wall(r * 2) : kit.palisade(r * 2), gx, gz, a); this.boxes.push(k % 2 ? { x: gx, z: gz, hx: .6, hz: r } : { x: gx, z: gz, hx: r, hz: .6 }); }
    }
    if (st !== 'open') for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.put(L, W ? kit.tower(col) : kit.watch(), b.x + i * r, b.z + j * r, 0); this.circles.push({ x: b.x + i * r, z: b.z + j * r, r: 1.7 }); }
    for (const [i, j] of [[-.6, -.6], [.6, -.6], [.6, .6], [-.6, .6]]) { const x = b.x + i * r, z = b.z + j * r; this.put(L, kit.brazier(), x, z); this.fires.push([x, this.h(x, z) + 1.35, z]); this.circles.push({ x, z, r: .45 }); }
    const px = b.x, pz = b.z; this.put(L, kit.drum(), px + 2.4, pz - 2.2, -.6); this.circles.push({ x: px + 2.4, z: pz - 2.2, r: .9 }); this.put(L, kit.pole(6.4), px, pz); this.circles.push({ x: px, z: pz, r: .35 }); b.flag = this.banners.push([px, pz, col, 1.6, b.name?.[0] || '本']) - 1;
    if (st !== 'open') { this.put(L, propGeo('tent'), b.x - r * .55, b.z, .4, 6); this.circles.push({ x: b.x - r * .55, z: b.z, r: 1.5 }); this.put(L, propGeo('crate_A_big'), b.x + r * .62, b.z + 1, .3, 5.5); this.put(L, propGeo('barrel'), b.x + r * .62, b.z - .6, 0, 5.5); this.put(L, propGeo('weaponrack'), b.x + r * .3, b.z + r * .68, 1.6, 7); this.circles.push({ x: b.x + r * .62, z: b.z, r: 1.1 }); }
  }
  // 성문 잠그기: 쇠창살이 내려와 길을 막는다
  lockGate(b, on) {
    if (b.style === 'open') return; this.doors ||= {}; let D = this.doors[b.name]; if (!D) { D = this.doors[b.name] = { box: [], m: [] }; for (const k of b.gate || [0, 1, 2, 3]) { const a = k * Math.PI / 2, x = b.x + Math.sin(a) * b.r, z = b.z + Math.cos(a) * b.r; const B = { x, z, hx: k % 2 ? .7 : 4, hz: k % 2 ? 4 : .7 }; this.boxes.push(B); D.box.push(B); const m = new T.Mesh(kit.portcullis(), this.lam); m.position.set(x, this.h(x, z), z); m.rotation.y = a; m.castShadow = true; this.g.add(m); D.m.push(m); } } D.box.forEach(q => q.off = !on); D.on = on; let t = 0; if (!on) this.dyn.push(dt => { t += dt; D.m.forEach(m => m.position.y = this.h(m.position.x, m.position.z) + Math.min(3.9, t * 3.2)); }); else D.m.forEach(m => m.position.y = this.h(m.position.x, m.position.z));
  }
  makeBanners() {
    this.flags = this.banners.map(([x, z, col, s = 1.2, ch = '軍']) => { const g = new T.PlaneGeometry(1.5 * s, 2.3 * s, 10, 8); g.translate(.75 * s, 0, 0); const t = this.flagTex(col, ch), m = new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }); m.onBeforeCompile = q => { q.uniforms.uTime = shared.uTime; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat k=position.x/${(1.5 * s).toFixed(2)}; transformed.z+=sin(uTime*4.+k*5.+position.y*.6)*.28*k; transformed.y+=sin(uTime*3.+k*4.)*.07*k;`); }; const f = new T.Mesh(g, m); f.castShadow = true; f.position.set(x + .08, this.h(x, z) + 6.4 - 1.35 * s, z); f.rotation.y = .5; this.g.add(f); return f; });
  }
  flagTex(col, ch) { const c = document.createElement('canvas'); c.width = 128; c.height = 192; const x = c.getContext('2d'); const k = new T.Color(col); x.fillStyle = col; x.fillRect(0, 0, 128, 192); x.fillStyle = k.clone().multiplyScalar(.6).getStyle(); x.fillRect(0, 0, 128, 14); x.fillRect(0, 178, 128, 14); x.strokeStyle = '#ffe08a'; x.lineWidth = 5; x.strokeRect(9, 20, 110, 152); x.fillStyle = '#fff4d0'; x.beginPath(); x.arc(64, 96, 42, 0, TAU); x.fill(); x.fillStyle = k.clone().multiplyScalar(.45).getStyle(); x.font = '900 58px "Black Han Sans","Noto Sans KR",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 99); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  setFlag(b, col) { const f = this.flags?.[b.flag]; if (f) { f.material.map.dispose(); f.material.map = this.flagTex(col, b.name?.[0] || '本'); } }
  grass() {
    const n = Math.floor(9500 * (this.S.grassK ?? 1) * this.q.grass); if (n < 50) return; const g = new T.InstancedBufferGeometry(), P = [], I = []; for (let b = 0; b < 3; b++) { const a = b / 3 * Math.PI, c = Math.cos(a), s = Math.sin(a), o = P.length / 3; for (const [u, v] of [[-.5, 0], [.5, 0], [-.3, .55], [.3, .55], [0, 1]]) P.push(u * .16 * c + (b - 1) * .13, v, u * .16 * s + (b % 2) * .11); I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const O = new Float32Array(n * 4); for (let i = 0; i < n; i++) { O[i * 4] = Math.random(); O[i * 4 + 1] = Math.random(); O[i * 4 + 2] = Math.random(); O[i * 4 + 3] = Math.random(); } g.setAttribute('o', new T.InstancedBufferAttribute(O, 4)); g.instanceCount = n;
    const G = this.S.grass || ['#4a7a2a', '#a8cc5a']; const m = this.gm = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uTime: shared.uTime, tH: { value: this.ht }, tS: { value: this.st }, uW: { value: this.W }, uP: { value: new V3() }, uC: { value: new T.Vector2() }, a: { value: new T.Color(G[0]) }, b: { value: new T.Color(G[1]) }, sun: { value: new T.Color(this.S.sky.sun) }, fc: { value: this.scene.fog.color }, fn: { value: new T.Vector2(this.scene.fog.near, this.scene.fog.far) }, uH: { value: new T.Vector2(this.hx, this.hz) } },
      vertexShader: `attribute vec4 o; uniform float uTime,uW; uniform vec3 uP; uniform vec2 uC,uH; uniform sampler2D tH,tS; varying float vK,vR,vD; void main(){ float S=54.; vec2 b=o.xy*S; vec2 w=mod(b-uC,S)-S*.5+uC; vec2 uv=(w+uW)/(2.*uW); float y=texture2D(tH,uv).r; vec4 s=texture2D(tS,uv); float d=length(w-uC); float k=smoothstep(.35,.12,max(s.r,s.g))*smoothstep(S*.5,S*.36,d)*step(-.35,y)*(.55+o.z*.75); float a=o.w*6.28; vec3 p=position; p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz; p.xz*=1.4; p*=k; p.y*=.62; float wd=sin(uTime*2.2+w.x*.35+w.y*.22)*.5+sin(uTime*5.+w.x*1.7)*.16; float t=position.y*position.y*k; p.x+=wd*t*.32; p.z+=wd*t*.16; vec2 q=w-uP.xz; float pd=length(q); float pu=smoothstep(1.7,.2,pd); p.xz+=normalize(q+.001)*pu*t*.75; p.y*=1.-pu*.55; vK=position.y; vR=o.z; vec4 mv=viewMatrix*vec4(p.x+w.x,p.y+y,p.z+w.y,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: 'uniform vec3 a,b,sun,fc; uniform vec2 fn; varying float vK,vR,vD; void main(){ vec3 c=mix(a*.7,mix(a,b,.55+vR*.45),vK)*(.72+sun*.42); c=mix(c,fc,smoothstep(fn.x,fn.y,vD)); gl_FragColor=vec4(c,1.); }' });
    const me = new T.Mesh(g, m); me.frustumCulled = false; this.g.add(me);
  }
  air() { // 흩날리는 꽃잎·불티·눈
    const a = this.S.air; if (!a) return; const n = a.n || 260, p = new Float32Array(n * 3), r = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 40; p[i * 3 + 1] = Math.random() * 14; p[i * 3 + 2] = Math.random() * 40; r[i] = Math.random(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('r', new T.BufferAttribute(r, 1));
    const m = this.am = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: a.glow ? T.AdditiveBlending : T.NormalBlending, uniforms: { uTime: shared.uTime, uC: { value: new V3() }, c: { value: new T.Color(a.c) }, v: { value: new V3(...(a.v || [.8, -.7, .3])) }, z: { value: a.s || 16 }, gk: { value: a.glow || 1 } }, vertexShader: 'attribute float r; uniform float uTime,z; uniform vec3 uC,v; varying float vR; varying float vF; void main(){ vec3 S=vec3(40.,14.,40.); vec3 q=position+v*uTime*(.6+r*.8); q.x+=sin(uTime*1.3+r*20.)*.8; q=mod(q-uC,S)-S*.5+uC; vR=r*6.28+uTime*(1.+r*3.); vec4 m=viewMatrix*vec4(q,1.); vF=smoothstep(.5,3.,-m.z); gl_PointSize=z*(.5+r)*12./max(1.,-m.z); gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform vec3 c; uniform float gk; varying float vR,vF; void main(){ vec2 p=gl_PointCoord-.5; p=mat2(cos(vR),sin(vR),-sin(vR),cos(vR))*p; p.y*=1.+.9*abs(sin(vR)); float d=length(p); if(d>.45) discard; gl_FragColor=vec4(c*gk,smoothstep(.45,.25,d)*.85*vF); }' }); const me = new T.Points(g, m); me.frustumCulled = false; me.renderOrder = 5; this.g.add(me);
  }
  update(dt, cam, p) {
    shared.uTime.value += dt; const f = new V3(); cam.getWorldDirection(f); const cx = p.x + f.x * 13, cz = p.z + f.z * 13; this.sun.target.position.set(p.x + f.x * 6, 0, p.z + f.z * 6); this.sun.position.copy(this.sun.target.position).addScaledVector(this.sd, 55); this.sun.target.updateMatrixWorld();
    if (this.gm) { this.gm.uniforms.uC.value.set(cx, cz); this.gm.uniforms.uP.value.set(p.x, 0, p.z); } if (this.am) this.am.uniforms.uC.value.copy(cam.position).addScaledVector(f, 14); for (const d of this.dyn) d(dt);
  }
  dispose() { this.g.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== this.lam) o.material.dispose?.(); }); this.g.removeFromParent(); this.st.dispose(); this.ht.dispose(); }
}
