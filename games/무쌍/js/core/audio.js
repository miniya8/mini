// 음악과 효과음. 효과음은 겹쳐 울리는 저음(타격)과 잔향을 더해 두툼하게 만든다
import { url } from './assets.js';
import { rnd, pick, clamp, store } from './util.js';
const SFX = 'whoosh1 whoosh2 whoosh3 whoosh4 whoosh5 clash1 clash2 clash3 clash4 sword2 blade1 body1 body4 body7 body10 rock1 rock2 rock3 woodbreak1 woodbreak2 woodbreak3 firecast1 firecast2 crowd hit1 hit2 hit3 heavy0 heavy1 heavy2 heavy3 im_blade im_blunt im_plate cut1 cut2 thunder boom bigboom roar shout gong march arrow splash magic own_s1 own_s2 own_s3 own_h1 own_h2 own_h3 own_d1 own_d2 own_d3 own_c1 own_c2 own_c3 tf_burst tf_rise uni_hit boss_in heal cure gem tap ok page fire own_learn hurt metalfall'.split(' ');
const GROUP = { whoosh: ['whoosh1', 'whoosh2', 'whoosh3', 'whoosh4', 'whoosh5'], clash: ['clash1', 'clash2', 'clash3', 'clash4'], flesh: ['im_blade', 'cut1', 'cut2', 'sword2', 'blade1'], body: ['body1', 'body4', 'body7', 'body10'], heavy: ['heavy0', 'heavy1', 'heavy2', 'heavy3'], blunt: ['im_blunt', 'hit1', 'hit2', 'hit3'], wood: ['woodbreak1', 'woodbreak2', 'woodbreak3'], cure2: ['cure'] };
export const Au = {
  ctx: null, buf: {}, vol: store.get('vol', { b: .55, s: .8 }), last: {}, music: null, name: null,
  init() {
    if (this.ctx) { this.ctx.resume(); return; } const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); this.out = c.createDynamicsCompressor(); this.out.threshold.value = -14; this.out.ratio.value = 5; this.out.attack.value = .002; this.out.release.value = .16; this.out.connect(c.destination); this.sg = c.createGain(); this.sg.connect(this.out); this.bg = c.createGain(); this.bg.connect(this.out); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.connect(this.bg);
    const n = c.sampleRate * 1.1 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } const cv = c.createConvolver(); cv.buffer = ir; this.rv = c.createGain(); this.rv.gain.value = .22; this.rv.connect(cv); cv.connect(this.sg); this.setVol();
    this.ready = Promise.all(SFX.map(async s => { try { this.buf[s] = await c.decodeAudioData(await (await fetch(url(`audio/sfx/${s}.mp3`))).arrayBuffer()); } catch (e) { console.warn('소리', s, e.message); } })); if (this.want) this.play(this.want);
  },
  setVol(b, s) { if (b !== undefined) this.vol.b = b; if (s !== undefined) this.vol.s = s; store.set('vol', this.vol); if (this.ctx) { this.bg.gain.value = this.vol.b * .5; this.sg.gain.value = this.vol.s; } },
  sfx(n, { v = 1, r = 0, gap = .035, wet = .25 } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return; const k = GROUP[n] ? pick(GROUP[n]) : n, b = this.buf[k], t = this.ctx.currentTime; if (!b || t - (this.last[n] || 0) < gap) return; this.last[n] = t; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = r || rnd(.92, 1.1); g.gain.value = v * .62; s.connect(g); g.connect(this.sg); if (wet) { const w = this.ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rv); } s.start();
  },
  // 타격음에 겹치는 묵직한 저음
  thump(p = 1) { if (!this.ctx || this.ctx.state !== 'running') return; const c = this.ctx, t = c.currentTime; if (t - (this.last._t || 0) < .05) return; this.last._t = t; const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150 * (.8 + p * .3), t); o.frequency.exponentialRampToValueAtTime(42, t + .13); g.gain.setValueAtTime(.5 * clamp(p, .3, 1.5), t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g); g.connect(this.sg); o.start(); o.stop(t + .22); },
  hit(big, metal) { this.sfx(metal ? 'clash' : 'flesh', { v: big ? 1 : .75 }); this.sfx(big ? 'heavy' : 'body', { v: big ? .95 : .6, gap: .06 }); this.thump(big ? 1.3 : .7); },
  play(n, fade = .8) {
    this.want = n; if (!this.ctx || this.name === n) return; this.name = n; const c = this.ctx, old = this.music; if (old) { old.g.gain.linearRampToValueAtTime(0, c.currentTime + fade); setTimeout(() => { old.a.pause(); old.a.src = ''; }, fade * 1000 + 100); this.music = null; } if (!n) return;
    const a = new Audio(url(`audio/bgm/${n}.mp3`)); a.crossOrigin = 'anonymous'; a.loop = !/victory|defeat/.test(n); const s = c.createMediaElementSource(a), g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + fade); s.connect(g); g.connect(this.lp); a.play().catch(() => { }); this.music = { a, g };
  },
  muffle(on) { if (this.lp) this.lp.frequency.setTargetAtTime(on ? 500 : 20000, this.ctx.currentTime, .06); },
  hide(h) { if (!this.ctx) return; h ? this.ctx.suspend() : this.ctx.resume(); if (this.music) h ? this.music.a.pause() : this.music.a.play().catch(() => { }); },
};
