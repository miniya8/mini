// 화면 출력: 그림자, 번짐(블룸), 색감, 충격 때의 방사형 흐림, 기기에 맞춘 자동 품질
import * as T from 'three';
import { clamp } from '../core/util.js';
const FSV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; const qs = new T.Scene(); qs.add(quad); const qc = new T.Camera();
const sm = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: FSV, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
export class Screen {
  constructor(canvas, opt) {
    this.opt = opt; const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = opt.shadow > 0; r.shadowMap.type = T.PCFShadowMap; r.info.autoReset = false;
    this.fx = { blur: 0, cx: .5, cy: .5, chroma: 0, dark: 0, tint: new T.Color('#ffffff'), sat: 1.12, flash: 0, flashC: new T.Color('#ffffff'), gray: 0 };
    this.scaleK = 1; this.avg = 16; this.hold = 0;
    this.mBright = sm({ t: { value: null }, th: { value: 1.1 } }, 'varying vec2 vUv; uniform sampler2D t; uniform float th; void main(){ vec3 c=min(texture2D(t,vUv).rgb,vec3(3.5)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.7,l),1.); }');
    this.mDown = sm({ t: { value: null }, px: { value: new T.Vector2() } }, 'varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 s=texture2D(t,vUv).rgb*4.; s+=texture2D(t,vUv+px*vec2(1.,1.)).rgb; s+=texture2D(t,vUv+px*vec2(-1.,1.)).rgb; s+=texture2D(t,vUv+px*vec2(1.,-1.)).rgb; s+=texture2D(t,vUv-px).rgb; gl_FragColor=vec4(s/8.,1.); }');
    this.mUp = sm({ t: { value: null }, b: { value: null }, px: { value: new T.Vector2() } }, 'varying vec2 vUv; uniform sampler2D t,b; uniform vec2 px; void main(){ vec3 s=vec3(0.); s+=texture2D(t,vUv+px*vec2(-1.,0.)).rgb*2.; s+=texture2D(t,vUv+px*vec2(1.,0.)).rgb*2.; s+=texture2D(t,vUv+px*vec2(0.,1.)).rgb*2.; s+=texture2D(t,vUv+px*vec2(0.,-1.)).rgb*2.; s+=texture2D(t,vUv+px*vec2(.7,.7)).rgb; s+=texture2D(t,vUv+px*vec2(-.7,.7)).rgb; s+=texture2D(t,vUv+px*vec2(.7,-.7)).rgb; s+=texture2D(t,vUv+px*vec2(-.7,-.7)).rgb; gl_FragColor=vec4(s/12.+texture2D(b,vUv).rgb,1.); }');
    this.mFin = sm({ t: { value: null }, b: { value: null }, bk: { value: .4 }, blur: { value: 0 }, cx: { value: new T.Vector2(.5, .5) }, ch: { value: 0 }, dark: { value: 0 }, tint: { value: new T.Color() }, sat: { value: 1.1 }, fl: { value: 0 }, fc: { value: new T.Color() }, gray: { value: 0 }, asp: { value: 1 } }, `
      varying vec2 vUv; uniform sampler2D t,b; uniform float bk,blur,ch,dark,sat,fl,gray,asp; uniform vec2 cx; uniform vec3 tint,fc;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 d=vUv-cx; vec3 c;
        if(blur>.002){ c=vec3(0.); float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*.16; for(int i=0;i<7;i++){ float k=1.-blur*(float(i)/7.+j)*smoothstep(.02,.5,length(d)); c+=texture2D(t,cx+d*k).rgb; } c/=7.; }
        else c=texture2D(t,vUv).rgb;
        if(ch>.001){ c.r=texture2D(t,cx+d*(1.+ch)).r; c.b=texture2D(t,cx+d*(1.-ch)).b; }
        c+=texture2D(b,vUv).rgb*bk; c*=1.-dark; c=aces(c*tint*.92); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat*(1.-gray)); 
        vec2 v=(vUv-.5)*vec2(1.,1.); c*=1.-dot(v,v)*.62; c=mix(c,fc,fl);
        c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }`);
    this.resize();
  }
  setQuality(o) { Object.assign(this.opt, o); this.scaleK = 1; this.r.shadowMap.enabled = this.opt.shadow > 0; this.resize(true); }
  resize(force) {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, this.opt.dpr) * this.scaleK; if (!force && this.w === w && this.h === h && this.dpr === dpr) return; this.w = w; this.h = h; this.dpr = dpr;
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); const W = Math.max(2, Math.floor(w * dpr)), H = Math.max(2, Math.floor(h * dpr)); this.rt?.dispose(); this.dn?.forEach(x => x.dispose()); this.up?.forEach(x => x.dispose());
    this.rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: this.opt.msaa, depthBuffer: true }); const mk = i => new T.WebGLRenderTarget(Math.max(1, W >> i), Math.max(1, H >> i), { type: T.HalfFloatType, depthBuffer: false }); this.dn = this.opt.bloom ? [2, 3, 4, 5].map(mk) : []; this.up = this.opt.bloom ? [2, 3, 4].map(mk) : []; if (!this.opt.bloom) { this.blk ||= new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.blk.needsUpdate = true; }
  }
  pass(m, rt) { quad.material = m; this.r.setRenderTarget(rt); this.r.render(qs, qc); }
  render(scene, cam) {
    const r = this.r; r.info.reset(); r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); this.calls = r.info.render.calls; this.tris = r.info.render.triangles; const F = this.fx, u = this.mFin.uniforms;
    if (this.opt.bloom) {
      this.mBright.uniforms.t.value = this.rt.texture; this.pass(this.mBright, this.dn[0]);
      for (let i = 1; i < 4; i++) { this.mDown.uniforms.t.value = this.dn[i - 1].texture; this.mDown.uniforms.px.value.set(1 / this.dn[i].width, 1 / this.dn[i].height); this.pass(this.mDown, this.dn[i]); }
      let last = this.dn[3]; for (let i = 2; i >= 0; i--) { this.mUp.uniforms.t.value = last.texture; this.mUp.uniforms.b.value = this.dn[i].texture; this.mUp.uniforms.px.value.set(1 / last.width, 1 / last.height); this.pass(this.mUp, this.up[i]); last = this.up[i]; } u.b.value = last.texture;
    } else u.b.value = this.blk;
    u.t.value = this.rt.texture; u.blur.value = F.blur; u.cx.value.set(F.cx, F.cy); u.ch.value = F.chroma; u.dark.value = F.dark; u.tint.value.copy(F.tint); u.sat.value = F.sat; u.fl.value = F.flash; u.fc.value.copy(F.flashC); u.gray.value = F.gray; this.pass(this.mFin, null);
  }
  // 느려지면 해상도를 낮추고 여유가 생기면 다시 올린다
  adapt(ms) {
    if (!this.opt.auto) return; this.avg += (Math.min(ms, 80) - this.avg) * .04; if ((this.hold -= ms) > 0) return;
    if (this.avg > 23 && this.scaleK > .55) { this.scaleK = Math.max(.55, this.scaleK - .1); this.hold = 2500; this.resize(); }
    else if (this.avg < 13.5 && this.scaleK < 1) { this.scaleK = Math.min(1, this.scaleK + .1); this.hold = 6000; this.resize(); }
  }
}
export const QUALITY = { high: { dpr: 1.75, msaa: 4, bloom: true, shadow: 2048, grass: 1, crowd: 1, auto: true }, mid: { dpr: 1.35, msaa: 2, bloom: true, shadow: 1024, grass: .6, crowd: .8, auto: true }, low: { dpr: 1, msaa: 0, bloom: false, shadow: 0, grass: .25, crowd: .6, auto: true } };
// 어깨 너머 카메라
export class Cam {
  constructor() { this.c = new T.PerspectiveCamera(52, 1, .3, 420); this.yaw = 0; this.pitch = .5; this.dist = 11; this.p = new T.Vector3(); this.look = new T.Vector3(); this.shakeT = 0; this.shakeA = 0; this.punch = 0; this.cine = null; this.t = 0; }
  shake(a) { this.shakeA = Math.min(1.1, Math.max(this.shakeA, a * (Cam.shakeK ?? 1))); }
  snap(f) { this.p.set(f.x, f.y, f.z); this.yaw = f.yaw; }
  update(dt, f, ground, lock) {
    this.t += dt; const c = this.c, asp = innerWidth / innerHeight; c.aspect = asp; const wide = asp > 1.5, tall = asp < .8; const D = (this.dist + (tall ? 3.5 : asp < 1.3 ? 1 : 0)) * (this.zoom || 1);
    const k = 1 - Math.exp(-10 * dt); this.p.x += (f.x - this.p.x) * k; this.p.y += (f.y * .55 - this.p.y) * k * .6; this.p.z += (f.z - this.p.z) * k;
    let ex, ey, ez, lx = this.p.x, ly = this.p.y + 1.75, lz = this.p.z, fov = wide ? 50 : tall ? 66 : 56;
    const fw = wide ? 1.4 : 1.8; lx += -Math.sin(this.yaw) * -fw; lz += -Math.cos(this.yaw) * -fw; if (lock) { lx = lx * .72 + lock.x * .28; lz = lz * .72 + lock.z * .28; }
    ex = this.p.x - Math.sin(this.yaw) * Math.cos(this.pitch) * D; ez = this.p.z - Math.cos(this.yaw) * Math.cos(this.pitch) * D; ey = this.p.y + 1.2 + Math.sin(this.pitch) * D;
    if (this.cine) { const q = this.cine; q.t += dt; const u = clamp(q.t / q.d), w = clamp(Math.min(q.t / .12, (q.d - q.t) / .3)); const a = (q.yaw ?? this.yaw) + (q.a0 + (q.a1 - q.a0) * u), d = q.d0 + (q.d1 - q.d0) * u, h = q.h0 + (q.h1 - q.h0) * u, tx = q.f ? q.f.x : q.x, ty = (q.f ? q.f.y : q.y) + (q.ly ?? 1.4), tz = q.f ? q.f.z : q.z; const X = tx + Math.sin(a) * d, Z = tz + Math.cos(a) * d, Y = ty + h; ex += (X - ex) * w; ey += (Y - ey) * w; ez += (Z - ez) * w; lx += (tx - lx) * w; ly += (ty - ly) * w; lz += (tz - lz) * w; fov += ((q.fov || 45) - fov) * w; if (q.t >= q.d) this.cine = null; }
    ey = Math.max(ey, ground(ex, ez) + .7);
    this.shakeA *= Math.exp(-7.5 * dt); const s = this.shakeA * .55, T1 = this.t * 60; ex += Math.sin(T1 * 1.1) * s; ey += Math.sin(T1 * 1.37 + 1) * s; ez += Math.sin(T1 * .93 + 2) * s;
    this.punch *= Math.exp(-9 * dt); c.fov = fov - this.punch * 9; c.position.set(ex, ey, ez); c.lookAt(lx, ly, lz); c.rotateZ(Math.sin(T1 * .8) * s * .03); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
}
