/* =========================================================
 * 오디오 매니저 — BGM 재생목록 + 효과음 (파일 없으면 합성음)
 * ========================================================= */
MJ.Audio = (function () {
  let ctx = null, master = null, music = null, muf = null, unlocked = false;
  const sfxCache = new Map(); // id -> {state, el}
  let bgmEl = null, current = null, queue = [];

  const S = () => MJ.Store.get().settings;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 1; music = ctx.createGain();
      // v4.57 음질 보정: 저음 조금 + 뭉치는 중저음 줄임 + 또렷함 → 부드러운 압축 → 마지막에 넘치는 소리만 막음
      try {
        const eq = (type, f, gain, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = gain; if (q) b.Q.value = q; return b; };
        const comp = (th, kn, ra, at, re) => { const c = ctx.createDynamicsCompressor(); c.threshold.value = th; c.knee.value = kn; c.ratio.value = ra; c.attack.value = at; c.release.value = re; return c; };
        const chain = [master, eq('lowshelf', 95, 1.8), eq('peaking', 330, -2.2, 0.9), eq('highshelf', 5200, 1.8), comp(-16, 14, 3.2, 0.006, 0.18)], lim = comp(-3, 1, 20, 0.001, 0.09);
        for (let i = 1; i < chain.length; i++) chain[i - 1].connect(chain[i]); chain[chain.length - 1].connect(lim); lim.connect(ctx.destination);
        muf = ctx.createBiquadFilter(); muf.type = 'lowpass'; muf.frequency.value = 20000; muf.Q.value = 0.5; music.connect(muf); muf.connect(lim);
      } catch (e) { master.connect(ctx.destination); music.connect(ctx.destination); }
    }
    return ctx;
  }

  /* v4.53 공간감: 소리마다 좌우 위치(pan) + 판에 맞는 울림(room). spot() 을 부른 바로 그 순간의 소리들은 모두 그 자리에서 남 */
  let spotPan = 0, rev = null, room = 0.25;
  function spot(pan) { spotPan = Math.max(-0.7, Math.min(0.7, pan || 0)); Promise.resolve().then(() => { spotPan = 0; }); }
  /* v4.57 공간마다 다른 울림: [길이(초), 줄어드는 정도, 밝기, 처음 되돌아오는 시간들(ms), 되울림 크기] */
  const SPACE = { room: [0.55, 4.2, 0.5, [7, 13, 19, 27], 0.7], open: [0.9, 6.5, 0.34, [38, 71, 118], 0.32], hall: [1.9, 2.6, 0.42, [21, 34, 49, 67, 88], 0.5], cave: [2.4, 2.1, 0.2, [29, 55, 83, 131, 190], 0.65], metal: [1.0, 3.4, 0.82, [9, 15, 22, 31, 41], 0.8], deep: [1.6, 2.6, 0.08, [17, 39, 66], 0.55], void: [2.6, 1.7, 0.3, [60, 120, 180], 0.3] };
  let space = 'room'; const irs = new Map();
  function impulse(c, kind) {
    if (irs.has(kind)) return irs.get(kind);
    const S1 = SPACE[kind] || SPACE.room, sr = c.sampleRate, len = Math.floor(sr * Math.min(S1[0], MJ.LITE ? 1.3 : 2.6)), b = c.createBuffer(2, len, sr), pre = Math.floor(sr * S1[3][0] / 1000);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let y = 0;
      for (let i = pre; i < len; i++) { const u = i / len, e = Math.pow(1 - u, S1[1]); y += ((Math.random() * 2 - 1) - y) * (S1[2] * (0.35 + 0.65 * e)); d[i] = y * e; }
      S1[3].forEach((ms, k) => { const p = Math.floor(sr * ms * (1 + ch * 0.07 * (k % 2 ? 1 : -1)) / 1000), g = S1[4] * Math.pow(0.74, k); for (let i = 0; i < 40 && p + i < len; i++) d[p + i] += (k % 2 ? -g : g) * Math.pow(1 - i / 40, 2) * (S1[2] < 0.25 ? 0.5 : 1); });
    }
    irs.set(kind, b); return b;
  }
  function setRoom(k, kind) { room = k == null ? 0.25 : k; if (kind && SPACE[kind]) space = kind; if (!rev && ctx && master && S().spaceSound !== false) { try { reverb(ctx); } catch (e) {} } if (rev) { rev.wet.gain.value = room; if (rev.kind !== space) { rev.kind = space; try { rev.cv.buffer = impulse(ctx, space); } catch (e) {} } } }
  function reverb(c) {
    if (rev) return rev;
    const cv = c.createConvolver(), inp = c.createGain(), wet = c.createGain(); cv.buffer = impulse(c, space); wet.gain.value = room;
    inp.connect(cv); cv.connect(wet); wet.connect(master); rev = { inp, wet, cv, kind: space }; return rev;
  }
  function route(c, node, opts) {   // node → 좌우 위치 → 본 소리 + 울림
    const pan = opts && opts.pan != null ? opts.pan : spotPan;
    let out = node;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; node.connect(p); out = p; }
    out.connect(master);
    const w = opts && opts.wet != null ? opts.wet : pan ? 0.7 : 0;
    if (w > 0 && S().spaceSound !== false) { const s = c.createGain(); s.gain.value = w; out.connect(s); s.connect(reverb(c).inp); }
  }

  /* 첫 터치 때 오디오 잠금 해제 (모바일 자동재생 정책) */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    const c = ac(); if (c && c.state === 'suspended') c.resume();
    if (S().bgmOn) playBgm();
    MJ.Env && MJ.Env.sync();
  }

  /* ---------------- 효과음 ---------------- */
  const sprites = new Map();   // 묶음 파일 → 디코딩된 소리 (한 번만 받음)
  function spriteBuf(src) {
    if (!sprites.has(src)) sprites.set(src, fetch(src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(ab => new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no))));
    return sprites.get(src);
  }
  function probeSfx(def) {
    let e = sfxCache.get(def.id);
    if (e) return e;
    e = { state: def.src || def.sprite ? 'loading' : 'missing', el: null, buf: null };
    sfxCache.set(def.id, e);
    // 묶음 효과음(스킨마다 한 파일): 묶음을 한 번 불러와 필요한 구간만 잘라 씀 (tools/pack_sfx.py)
    if (def.sprite && location.protocol !== 'file:' && ac()) {
      e.state = 'loading';
      spriteBuf(def.sprite).then(all => {   // v4.57 구간을 따로 복사하지 않고 묶음 원본에서 그 자리만 재생 (메모리 절반)
        e.buf = all; e.off = def.start; e.dur = Math.max(0.01, Math.min(def.dur, all.duration - def.start)); e.state = 'ok';
      }).catch(() => { e.state = 'missing'; });
      return e;
    }
    // 웹 서버에서 실행 중이면 미리 디코딩(WebAudio) → 지연 없이 겹쳐 재생
    if (def.src && (def.preload || def.buf) && location.protocol !== 'file:' && ac()) {
      fetch(def.src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(ab => new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no)))
        .then(buf => { e.buf = buf; e.state = 'ok'; })
        .catch(() => { e.state = 'missing'; });
      return e;
    }
    if (def.src) {
      const el = new Audio();
      el.preload = 'auto';
      el.oncanplaythrough = () => { e.state = 'ok'; };
      el.onerror = () => { e.state = 'missing'; };
      el.src = def.src;
      e.el = el;
    }
    return e;
  }

  /* key 와 문맥(진영, 왕 voice)으로 가장 구체적인 효과음 선택 */
  /* 찾는 순서: {key}_{스킨}_{기물} → {key}_{스킨} → {key}_{왕voice} → {key}_{진영} → {key} */
  function resolve(key, side, voice, skin, type) {
    const ids = [];
    if (skin && type) ids.push(key + '_' + skin + '_' + type);
    if (skin) ids.push(key + '_' + skin);
    if (voice) ids.push(key + '_' + voice);
    if (side) ids.push(key + '_' + side);
    ids.push(key);
    for (const id of ids) {
      const d = MJ.Registry.get('sfx', id);
      if (!d) continue;
      const e = probeSfx(d);
      if (e.state === 'ok') return { file: e.el, buf: e.buf, off: e.off || 0, dur: e.dur || (e.buf ? e.buf.duration : 0), def: d };
      if (id === key || d.synth) return { def: d, synthOnly: e.state !== 'ok' };
    }
    return null;
  }

  /* 큰 효과음 미리 불러오기 (preload:true) */
  /* 큰 연출 동안 배경음 잠시 줄이기 */
  /* v4.54 배경음 크기 = 설정 × 곡별 맞춤 × 상황(장군 긴장 등) × 타격 순간 눌림 — 모두 여기 한 곳에서 부드럽게 */
  const mixer = { mood: 1, duck: 1, dip: 1, cur: 0, hold: 0, rel: 0, t: 0 };
  function trackGain() { const c = current, G = c && (MJ.BGM_GAIN || {})[c.id === 'theme' ? 'theme' : c.name]; if (!G) return 1; const d = bgmEl && bgmEl.duration; return d && isFinite(d) && Math.abs(d - G[1]) > 3 ? 1 : G[0]; }
  function applyVol(now) { if (!bgmEl || fading) return; try { bgmEl.volume = Math.max(0, Math.min(1, S().bgmVol * trackGain() * mixer.mood * mixer.duck * mixer.dip)); } catch (e) {} }
  let duckT = 0, fading = false, dipT = 0;
  function duck(sec) { mixer.duck = 0.3; applyVol(); clearTimeout(duckT); duckT = setTimeout(() => { mixer.duck = 1; applyVol(); }, (sec || 3) * 1000); }
  function moodVol(k) { mixer.mood = k; applyVol(); }
  /* 큰 타격 순간: 음악이 재빨리 눌렸다가 스르르 돌아옴 → 타격음이 또렷 (k 눌림 크기, hold·rel 초) */
  function dip(k, hold, rel) {
    const t0 = performance.now(), from = Math.min(mixer.dip, 1); clearInterval(dipT);
    dipT = setInterval(() => { const t = (performance.now() - t0) / 1000; mixer.dip = t < 0.05 ? from + (k - from) * t / 0.05 : t < 0.05 + hold ? k : Math.min(1, k + (1 - k) * (t - 0.05 - hold) / rel); applyVol(); if (t > 0.05 + hold + rel) { mixer.dip = 1; applyVol(); clearInterval(dipT); } }, 30);
  }
  /* 지금 꾸미기에 쓰는 스킨들의 효과음을 미리 불러옴 */
  function warm(ids) {
    const want = new Set(ids.filter(Boolean));
    MJ.Registry.list('sfx').forEach(d => { const m = d.id.split('_'); if (m.length > 1 && want.has(m[1])) probeSfx(d); });
    const dd = MJ.Registry.get('sfx', 'dance'); if (dd) probeSfx(dd);
  }
  function preload() { MJ.Registry.list('sfx').forEach(d => { if (d.preload) probeSfx(d); }); }
  /* 효과음 + 옵션 (vol, rate, delay) */
  function play(key, opts) { sfx(key, null, null, null, null, opts); }
  /* v4.57 같은 소리가 거의 동시에 겹치면 하나만, 한꺼번에 너무 많이 울리면 작은 소리부터 거름 (찢어짐·끊김 방지) */
  let live = 0; const lastAt = new Map(), MAXV = MJ.LITE ? 22 : 36;
  const VARY = /^(capture|hit|move|slam|clash|whoosh|swoosh|fire|frost|zap)/;   // 매번 조금씩 다르게
  function started(src) { live++; src.onended = () => { live = Math.max(0, live - 1); try { src.disconnect(); } catch (e) {} }; }
  /* 낮은 단계 재생: 정확한 시각·출력 자리를 직접 정함 (국악 장단). 소리가 없으면 null */
  function raw(id, o) {
    const d = MJ.Registry.get('sfx', id), c = ac(); if (!d || !c) return null; const e = probeSfx(d); if (e.state !== 'ok' || !e.buf) return null;
    const src = c.createBufferSource(), g = c.createGain(), t = o.when || c.currentTime, off = e.off || 0; src.buffer = e.buf; src.playbackRate.value = o.rate || 1; g.gain.value = o.vol == null ? 1 : o.vol; src.connect(g); g.connect(o.out || master);
    if (o.loop) { src.loop = true; src.loopStart = off + o.loop[0]; src.loopEnd = off + o.loop[1]; src.start(t, off + o.loop[0]); } else src.start(t, off, e.dur || e.buf.duration);
    started(src); return src;
  }
  function sfx(key, side, voice, skin, type, opts) {
    if (!S().sfxOn) return;
    const r = resolve(key, side, voice, skin, type);
    if (!r) return;
    if (r.buf) {
      const c = ac(); if (!c) return;
      if (c.state === 'suspended') c.resume();
      const vv = opts && opts.vol != null ? opts.vol : 1, at = c.currentTime + (opts && opts.delay || 0), pv = lastAt.get(r.def.id);
      if (pv != null && Math.abs(at - pv) < 0.03 || live > MAXV && vv < 0.5 || live > MAXV * 1.5) return; lastAt.set(r.def.id, at);
      const vary = VARY.test(key) ? 1 : 0;
      const src = c.createBufferSource(), gg = c.createGain();
      src.buffer = r.buf; gg.gain.value = S().sfxVol * vv * (vary ? 0.9 + Math.random() * 0.18 : 1);
      const vo = skin && r.def.sprite ? voiceOf(skin, r.def.sprite) : null;   // v4.26 같은 소리 묶음을 쓰는 스킨은 음높이·울림을 달리함
      src.playbackRate.value = (opts && opts.rate || 1) * (vo ? vo.rate : 1) * (vary ? 0.95 + Math.random() * 0.1 : 1);
      let out = src;
      if (vary) { const f = c.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 2600; f.gain.value = Math.random() * 7 - 4; out.connect(f); out = f; }   // v4.57 밝기도 조금씩
      if (vo && vo.filt) { const f = c.createBiquadFilter(); f.type = vo.filt; f.frequency.value = vo.freq; out.connect(f); out = f; }
      out.connect(gg); route(c, gg, opts);
      if (vo && vo.echo) { const d = c.createDelay(0.5), fb = c.createGain(), wet = c.createGain(); d.delayTime.value = vo.echo; fb.gain.value = 0.32; wet.gain.value = 0.35;
        out.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(gg); setTimeout(() => { try { d.disconnect(); fb.disconnect(); } catch (e) {} }, (r.dur + 2) * 1000); }
      src.start(at, r.off, r.dur); started(src);
      return;
    }
    if (r.file) {
      const n = r.file.cloneNode();
      n.volume = S().sfxVol;
      n.play().catch(() => {});
    } else if (r.def.synth) synth(r.def.synth);
  }

  /* v4.26 스킨별 소리 개성: 같은 묶음 파일을 두 번째 이후로 쓰는 스킨은 고유한 음높이·필터·메아리를 줌 */
  let owners = null; const voices = new Map();
  function voiceOf(skin, sprite) {
    if (!owners) { owners = new Map(); MJ.Registry.list('sfx').forEach(d => { if (!d.sprite) return; const k = d.id.split('_')[1]; if (!k) return; if (!owners.has(d.sprite)) owners.set(d.sprite, k); }); }
    if (owners.get(sprite) === skin) return null;
    const key = skin + '|' + sprite; if (voices.has(key)) return voices.get(key);
    let h = 7; for (const ch of skin) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rates = [0.86, 0.9, 0.93, 1.08, 1.12, 1.16];
    const v = { rate: rates[h % rates.length], filt: ['', 'lowpass', 'highpass', ''][(h >> 3) % 4], freq: (h >> 3) % 4 === 1 ? 2600 : 420, echo: (h >> 5) % 3 === 0 ? 0.11 + ((h >> 7) % 4) * 0.03 : 0 };
    voices.set(key, v); return v;
  }
  function ctxOut() { const c = ac(); return c ? { c, out: master } : null; }

  function synth(o) {
    const c = ac(); if (!c || !unlocked) return;
    const t = c.currentTime, vol = (o.vol || 0.4) * S().sfxVol;
    const g = c.createGain(); g.connect(master);
    const osc = (type, f, start, dur, v) => {
      const os = c.createOscillator(), gg = c.createGain();
      os.type = type; os.frequency.setValueAtTime(f, t + start);
      gg.gain.setValueAtTime(0.0001, t + start);
      gg.gain.exponentialRampToValueAtTime(v, t + start + 0.01);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
      os.connect(gg); gg.connect(g); os.start(t + start); os.stop(t + start + dur + 0.05);
      return os;
    };
    g.gain.value = 1;
    switch (o.wave) {
      case 'wood': { // 딱! 나무 부딪히는 소리
        const n = noise(c, 0.08); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 3;
        const gg = c.createGain(); gg.gain.setValueAtTime(vol, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        n.connect(bp); bp.connect(gg); gg.connect(g); n.start(t);
        osc('triangle', o.freq, 0, 0.1, vol * 0.6);
        break;
      }
      case 'slash': {
        const n = noise(c, o.dur); const hp = c.createBiquadFilter(); hp.type = 'highpass';
        hp.frequency.setValueAtTime(800, t); hp.frequency.exponentialRampToValueAtTime(6000, t + o.dur);
        const gg = c.createGain(); gg.gain.setValueAtTime(vol, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        n.connect(hp); hp.connect(gg); gg.connect(g); n.start(t);
        osc('sawtooth', 180, 0.02, 0.15, vol * 0.4);
        break;
      }
      case 'gong':
        osc('sine', o.freq, 0, o.dur, vol); osc('sine', o.freq * 2.01, 0, o.dur * 0.7, vol * 0.4);
        osc('triangle', o.freq * 3.2, 0, o.dur * 0.4, vol * 0.2); break;
      case 'fanfare':
        [0, 4, 7, 12].forEach((s, k) => osc('triangle', o.freq * Math.pow(2, s / 12), k * 0.13, 0.5, vol)); break;
      case 'whoosh': { // 휙 — 바람 가르는 소리
        const n = noise(c, o.dur); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(3200, t + o.dur);
        const gg = c.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(vol, t + o.dur * 0.4); gg.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        n.connect(bp); bp.connect(gg); gg.connect(g); n.start(t); break;
      }
      case 'punch': { // 퍽 — 묵직한 타격
        const os = c.createOscillator(), gg = c.createGain(); os.type = 'sine';
        os.frequency.setValueAtTime(o.freq || 160, t); os.frequency.exponentialRampToValueAtTime(45, t + 0.18);
        gg.gain.setValueAtTime(vol, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        os.connect(gg); gg.connect(g); os.start(t); os.stop(t + 0.25);
        const n = noise(c, 0.06), ng = c.createGain(); ng.gain.setValueAtTime(vol * 0.6, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        n.connect(ng); ng.connect(g); n.start(t); break;
      }
      case 'boom': { // 쾅 — 대포
        const n = noise(c, o.dur); const lp = c.createBiquadFilter(); lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(120, t + o.dur);
        const gg = c.createGain(); gg.gain.setValueAtTime(vol, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        n.connect(lp); lp.connect(gg); gg.connect(g); n.start(t);
        osc('sine', 70, 0, o.dur * 0.8, vol * 0.8); break;
      }
      case 'zap': { // 슈웅 — 기공파
        const os = c.createOscillator(), gg = c.createGain(); os.type = 'sawtooth';
        os.frequency.setValueAtTime(o.freq || 1200, t); os.frequency.exponentialRampToValueAtTime(180, t + o.dur);
        gg.gain.setValueAtTime(vol * 0.5, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
        os.connect(lp); lp.connect(gg); gg.connect(g); os.start(t); os.stop(t + o.dur + 0.05);
        osc('sine', (o.freq || 1200) * 1.5, 0, o.dur * 0.6, vol * 0.25); break;
      }
      case 'servo': { // 위잉 — 기계
        const os = c.createOscillator(), gg = c.createGain(); os.type = 'square';
        os.frequency.setValueAtTime(o.freq || 180, t); os.frequency.linearRampToValueAtTime((o.freq || 180) * 1.6, t + o.dur);
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
        gg.gain.setValueAtTime(vol * 0.35, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        os.connect(lp); lp.connect(gg); gg.connect(g); os.start(t); os.stop(t + o.dur + 0.05); break;
      }
      case 'laser': {
        const os = c.createOscillator(), gg = c.createGain(); os.type = 'square';
        os.frequency.setValueAtTime(2400, t); os.frequency.exponentialRampToValueAtTime(300, t + o.dur);
        gg.gain.setValueAtTime(vol * 0.3, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        os.connect(gg); gg.connect(g); os.start(t); os.stop(t + o.dur + 0.05); break;
      }
      case 'metal': { // 챙 — 칼 부딪힘
        [2400, 3170, 4300].forEach((f, k) => osc('triangle', f, 0, o.dur * (1 - k * 0.2), vol * (0.5 - k * 0.12)));
        const n = noise(c, 0.05), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000;
        const ng = c.createGain(); ng.gain.setValueAtTime(vol * 0.6, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        n.connect(hp); hp.connect(ng); ng.connect(g); n.start(t); break;
      }
      case 'chime': // 변신 반짝
        [0, 4, 7, 12, 16].forEach((s, k) => osc('sine', (o.freq || 880) * Math.pow(2, s / 12), k * 0.045, 0.35, vol * 0.5)); break;
      case 'creak': { // 삐걱 — 나무 배
        const os = c.createOscillator(), gg = c.createGain(); os.type = 'sawtooth';
        os.frequency.setValueAtTime(110, t); os.frequency.linearRampToValueAtTime(160, t + o.dur * 0.5); os.frequency.linearRampToValueAtTime(95, t + o.dur);
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 4;
        gg.gain.setValueAtTime(vol * 0.4, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        os.connect(bp); bp.connect(gg); gg.connect(g); os.start(t); os.stop(t + o.dur + 0.05); break;
      }
      case 'sad':
        [0, -2, -4, -7].forEach((s, k) => osc('sine', o.freq * Math.pow(2, s / 12), k * 0.25, 0.6, vol)); break;
      default:
        osc(o.wave || 'sine', o.freq || 440, 0, o.dur || 0.1, vol);
    }
  }
  function noise(c, dur) {
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = buf; return s;
  }

  /* ---------------- BGM ----------------
   * assets/audio/bgm/ 폴더의 mp3 를 자동으로 찾아 매번 랜덤 셔플 재생
   *  1) 폴더 목록을 읽을 수 있는 서버면 → 파일 이름 상관없이 전부 인식
   *  2) 아니면 bgm1.mp3, bgm2.mp3 … 번호 파일을 찾음 (중간 번호가 비어도 OK)
   * ------------------------------------ */
  let scanDone = false, lastId = null;
  const scanWaiters = [];
  function addTrack(src, name) {
    const id = 'bgm:' + src;
    if (!MJ.Registry.get('bgm', id)) MJ.register('bgm', { id, name, src, auto: true });
  }
  function probe(src) {
    return new Promise(res => {
      const el = new Audio(); let done = false;
      const fin = ok => { if (done) return; done = true; el.src = ''; res(ok); };
      el.preload = 'metadata';
      el.onloadedmetadata = () => fin(true); el.onerror = () => fin(false);
      setTimeout(() => fin(false), 4000);
      el.src = src;
    });
  }
  async function scanListing(A) {
    try {
      const r = await fetch(A.folder, { cache: 'no-store' });
      if (!r.ok) return 0;
      const html = await r.text();
      const re = /href="([^"?#]+\.(?:mp3|m4a|ogg|wav))"/gi;
      let m, n = 0;
      while ((m = re.exec(html))) {
        const file = decodeURIComponent(m[1].split('/').pop());
        addTrack(A.folder + encodeURIComponent(file), file.replace(/\.[^.]+$/, ''));
        n++;
      }
      return n;
    } catch (e) { return 0; }
  }
  async function scanNumbered(A) {
    let found = 0, start = 1;
    while (start <= A.max) {
      const nums = [];
      for (let i = start; i < start + A.batch && i <= A.max; i++) nums.push(i);
      const res = await Promise.all(nums.map(n => probe(A.folder + A.prefix + n + '.mp3').then(ok => ok && n)));
      const hits = res.filter(Boolean);
      hits.forEach(n => addTrack(A.folder + A.prefix + n + '.mp3', A.prefix + n));
      found += hits.length;
      if (!hits.length || Math.max(...hits) < start + A.batch - A.gap) break; // 뒤쪽 번호가 비면 종료
      start += A.batch;
    }
    return found;
  }
  async function autoScan(done) {
    const A = MJ.AUDIO_CONFIG.bgmAuto;
    if (A.enabled) {
      const n = await scanListing(A);
      if (!n) await scanNumbered(A);
    }
    scanDone = true;
    buildQueue();
    scanWaiters.splice(0).forEach(fn => fn());
    done && done();
    MJ.emit && MJ.emit('bgm-list', tracks());
  }

  function tracks() { return MJ.Registry.list('bgm').filter(t => t.src); }

  /* 셔플 가방: 모든 곡이 한 번씩 나온 뒤 다시 섞음, 같은 곡 연속 금지 */
  function buildQueue() {
    queue = tracks().map(t => t.id);
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
    if (queue.length > 1 && queue[0] === lastId) queue.push(queue.shift());
  }

  /* v4.57 배경음을 소리 길에 연결: 위기 때 먹먹하게. 웹 주소로 열었고 소리 장치가 켜져 있을 때만 (아니면 예전처럼 그냥 재생) */
  function hook(el) {
    if (!/^http/.test(location.protocol) || !ctx || ctx.state !== 'running' || el._n) return;
    try { el._n = ctx.createMediaElementSource(el); el._n.connect(music); } catch (e) {}
  }

  function muffle(k) { if (muf) muf.frequency.setTargetAtTime(k > 0 ? 20000 * Math.pow(0.045, k) : 20000, ctx.currentTime, 0.5); }
  function stopBgm() {
    if (bgmEl) { bgmEl.pause(); if (bgmEl._n) { try { bgmEl._n.disconnect(); } catch (e) {} } bgmEl.onended = null; bgmEl.onerror = null; bgmEl = null; }
    current = null;
  }

  /* v4.53 첫 화면·메뉴에서는 전용 음악, 대국에 들어가면 배경음 폴더의 곡으로 */
  let onGame = false, themeBad = false, fadeT = 0;
  const wantTheme = () => !onGame && !themeBad && S().menuMusic !== false;
  function playTheme() {
    if (current && current.id === 'theme' && bgmEl && !bgmEl.paused) return;
    stopBgm(); if (!S().bgmOn) return;
    const t = MJ.ENV_SOUND.theme, el = new Audio(t.src);
    current = t; bgmEl = el; el.loop = true; el.volume = 0;
    el.onerror = () => { if (bgmEl !== el) return; themeBad = true; playBgm(); };
    hook(el); el.play().catch(() => {}); fade(el, S().bgmVol * trackGain(), 1.2);
    MJ.emit && MJ.emit('bgm', t);
  }
  function fade(el, to, sec, done) {
    clearInterval(fadeT); fading = true; const from = el.volume, t0 = performance.now();
    fadeT = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / (sec * 1000)); try { el.volume = Math.max(0, Math.min(1, from + (to - from) * u)); } catch (e) {} if (u >= 1) { clearInterval(fadeT); fading = false; done ? done() : applyVol(); } }, 50);
  }
  function setPlace(game) {
    if (game === onGame) return; onGame = game;
    if (!unlocked || !S().bgmOn || S().menuMusic === false || themeBad) return;
    const isTheme = current && current.id === 'theme';
    if (game && !isTheme || !game && isTheme) return;
    if (bgmEl) { const el = bgmEl; fade(el, 0, 0.7, () => { if (bgmEl === el) playBgm(); }); } else playBgm();
  }
  function bind() { MJ.on('screen', n => { if (['game', 'title', 'menu', 'multi', 'setup', 'custom', 'dex', 'settings'].includes(n)) setPlace(n === 'game'); }); }

  function playBgm(id, any) {
    if (!unlocked) return;
    clearInterval(fadeT); fading = false;
    if (!id && !any && wantTheme()) return playTheme();
    if (!scanDone) { scanWaiters.push(() => playBgm(id, any)); return; }
    stopBgm();
    if (!S().bgmOn) return;
    if (!id) { if (!queue.length) buildQueue(); id = queue.shift(); }
    const t = MJ.Registry.get('bgm', id);
    if (!t) return;
    current = t; lastId = id;
    bgmEl = new Audio(t.src);
    applyVol(); bgmEl.onloadedmetadata = () => applyVol();
    bgmEl.onended = () => playBgm();
    bgmEl.onerror = () => { MJ.Registry.add('bgm', Object.assign({}, t, { hidden: true })); setTimeout(() => playBgm(), 50); };
    hook(bgmEl); bgmEl.play().catch(() => {});
    MJ.emit && MJ.emit('bgm', t);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running' && unlocked) ctx.resume().catch(() => {}); });   // 다른 앱에 갔다 오면 소리 길을 다시 켬
  function pauseBgm() { if (bgmEl) bgmEl.pause(); }
  function resumeBgm() { if (bgmEl && S().bgmOn) bgmEl.play().catch(() => {}); else if (S().bgmOn) playBgm(); }

  function next() { playBgm(null, true); }

  function setVolume(kind, v) {
    S()[kind] = v;
    if (kind === 'bgmVol') applyVol();
    MJ.Store.save();
  }

  return { raw, muffle, dip, moodVol, bind, ready: id => { const e = sfxCache.get(id); return !!(e && e.state === 'ok'); }, spot, setRoom, route, buffer: src => { const c = ac(); return c ? spriteBuf(src) : Promise.reject(); }, ctxOut, bgmEl: () => bgmEl, unlock, sfx, play, preload, warm, duck, playBgm, stopBgm, pauseBgm, resumeBgm, next, setVolume, autoScan, tracks,
           current: () => current, isUnlocked: () => unlocked, rebuild: buildQueue };
})();

/* =========================================================
 * v4.53 환경 소리 (MJ.Env) — 대국 화면에서만: 장기판마다 물가·바람·풀벌레·용암·파도…, 비가 오면 빗소리와 먼 천둥
 *  - 한 번에 파일 하나만 풀어 두고 이음매 없이 반복 (휴대폰 메모리·성능 부담 거의 없음)
 *  - 설정: envSound(켜기) · envVol(크기)
 * ========================================================= */
MJ.Env = (function () {
  const S = () => MJ.Store.get().settings;
  let board = null, wx = null, onGame = false, hush = false, thT = 0;
  const slot = { base: null, sky: null };   // { name, src, gain }
  const on = () => onGame && !hush && MJ.Audio.isUnlocked() && S().sfxOn && S().envSound !== false;
  /* v4.53.1 배경음악이 주인공: 전체를 낮추고, 음악이 나오는 동안에는 더 아래로 깔림. 튀는 소리(새·도시·기계)는 따로 더 낮춤 */
  const TRIM = { garden: 0.4, night: 0.6, city: 0.6, machine: 0.6, water: 0.8, sea: 0.8, lava: 0.7, fire: 0.8 };
  const music = () => { const b = MJ.Audio.bgmEl(); return !!(b && !b.paused && S().bgmOn && S().bgmVol > 0.02); };
  const vol = () => (S().envVol == null ? 0.5 : S().envVol) * (music() ? 0.42 : 0.8);
  const tr = n => TRIM[n] || 1;
  function kill(k, sec) {
    const L = slot[k]; slot[k] = null; if (!L) return; L.dead = true;
    const A = MJ.Audio.ctxOut(); if (!A || !L.src) return;
    try { L.gain.gain.setTargetAtTime(0, A.c.currentTime, (sec || 0.8) / 3); L.src.stop(A.c.currentTime + (sec || 0.8) * 1.6); } catch (e) {}
  }
  function loop(k, name, v, low) {
    if (slot[k] && slot[k].name === name) return;
    kill(k); const L = slot[k] = { name, v };
    MJ.Audio.buffer('assets/audio/sfx/env_' + name + '.mp3').then(buf => {
      const A = MJ.Audio.ctxOut(); if (L.dead || !A) return;
      const c = A.c, s = c.createBufferSource(), g = c.createGain(), n = MJ.ENV_SOUND.len[name] || 14;
      s.buffer = buf; s.loop = true; s.loopStart = 0.12; s.loopEnd = Math.min(buf.duration, 0.12 + n);
      let out = s; if (low) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low; s.connect(f); out = f; }
      g.gain.value = 0; out.connect(g); g.connect(A.out); s.start(0, 0.12 + Math.random() * (n - 1));
      g.gain.setTargetAtTime(v * vol() * tr(name), c.currentTime, 0.9); L.src = s; L.gain = g;
    }).catch(() => {});
  }
  function sync() {
    clearTimeout(thT);
    if (!on()) { kill('base'); kill('sky'); return; }
    const E = MJ.ENV_SOUND.boards[board] || ['breeze', 0.25];
    MJ.Audio.setRoom(E[1], (MJ.ENV_SOUND.space || {})[board] || 'open'); loop('base', E[0], wx === 'rain' ? 0.3 : 0.55, E[2]);
    if (wx === 'rain') { loop('sky', 'rain', 0.7); thunder(); } else if (wx === 'snow') loop('sky', 'snow', 0.4); else if (wx === 'fog') loop('sky', 'wind', 0.45); else kill('sky', 2);
  }
  function thunder() { thT = setTimeout(() => { if (on() && wx === 'rain') { MJ.Audio.play('thunder', { vol: 0.16 + Math.random() * 0.12, rate: 0.7 + Math.random() * 0.15, pan: Math.random() - 0.5, wet: 0.9 }); thunder(); } }, 5000 + Math.random() * 11000); }
  function setBoard(id) { board = id; sync(); }
  function weather(ty) { if (wx === ty) return; wx = ty; if (slot.base && slot.base.gain) { const A = MJ.Audio.ctxOut(); slot.base.gain.gain.setTargetAtTime((ty === 'rain' ? 0.3 : 0.55) * vol() * tr(slot.base.name), A.c.currentTime, 0.8); } sync(); }
  function level() { const A = MJ.Audio.ctxOut(); ['base', 'sky'].forEach(k => { const L = slot[k]; if (L && L.gain) L.gain.gain.setTargetAtTime(L.v * vol() * tr(L.name), A.c.currentTime, 0.3); }); }
  function bind() { MJ.on('bgm', () => setTimeout(level, 400)); MJ.on('screen', n => { const g = n === 'game'; if (g !== onGame) { onGame = g; if (!g) wx = null; sync(); } }); }
  document.addEventListener('visibilitychange', () => { hush = document.hidden; sync(); });
  return { bind, sync, setBoard, weather, level, _slot: slot };
})();
