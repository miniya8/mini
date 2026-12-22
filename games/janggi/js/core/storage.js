/* =========================================================
 * 저장소 — 꾸미기 설정, 환경설정, 전적을 브라우저에 저장
 * 저장 구조가 바뀌면 version 을 올리고 migrate 에 처리 추가
 * ========================================================= */
/* v4.67 기본으로 꺼 두는 잔효과: 입자(눈·꽃잎) · 동작 중간 그림 만들기 · 날씨 · 타격 자국 */
MJ.FAST = { particles: false, tween: false, weatherFx: false, scars: false };
MJ.Store = (function () {
  const KEY = 'miniCustomJanggi.save';
  const VERSION = 1;
  const PRESETS = 5; // 꾸미기 프리셋 저장 칸 수

  function defaults() {
    const skins = {};
    ['cho', 'han'].forEach(s => {
      skins[s] = {};
      MJ.CONFIG.skinnableTypes.forEach(t => { skins[s][t] = 'warlord'; });
    });
    return {
      version: VERSION,
      loadout: { board: 'wood', kings: { cho: 'warlord-king', han: 'warlord-king' }, skins, skills: MJ.CONFIG.skills.playerDefault.slice(),
                 weather: 'auto', trail: 'stars', victory: 'fireworks', select: 'gold', capture: 'basic', land: 'dust', mark: 'orb', intro: 'thunder', ceremony: 'stage', mascot: 'king', token: { shape: 'skin', rim: 'team', glyph: 'skin' } },
      settings: { bgmVol: 0.45, sfxVol: 0.8, bgmOn: true, sfxOn: true,
                  particles: true, hints: true, quotes: true, animSpeed: 1.2,
                  aura: true, vibrate: true, fullscreen: true, wakeLock: true, teamColors: {} },
      customQuotes: {},   // 왕 대사 직접 쓰기 { 왕id: { select:[..], check:[..], ... } }
      dex: { skin: {}, king: {}, board: {} },   // 스킨 도감 기록 { id: { p: 판수, w: 승 } }
      resume: null,
      presets: [null, null, null, null, null],
      lastSetup: { mode: 'ai', mySide: 'cho', diff: 'normal', persona: 'balanced', myForm: '마상마상', oppForm: 'random', time: 0, hcWho: 'none', hcDrop: 'C' },
      stats: { played: 0, win: 0, lose: 0, draw: 0 },
      puzzles: { solved: {}, hinted: {} },   // v4.30 묘수풀이 기록
      multiStats: { played: 0, win: 0, lose: 0, vs: {} },
      profile: { nick: '' },
      room: { side: 'random', form: '마상마상', time: 60, hcWho: 'none', hcDrop: 'C' },
      tower: { cleared: {}, tries: {} },   // v4.50 AI 도전 탑 기록
    };
  }

  function deepMerge(base, over) {
    if (!over || typeof over !== 'object') return base;
    Object.keys(over).forEach(k => {
      if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) base[k] = deepMerge(base[k], over[k]);
      else base[k] = over[k];
    });
    return base;
  }

  /* 삭제된 콘텐츠 id 가 저장돼 있으면 기본값으로 되돌림 */
  function fixLoadout(L) {
    const R0 = MJ.Registry, D = defaults().loadout;
    // 관리자 모드로 지운(숨긴) 항목은 내 꾸미기에서 쓰지 않음
    const Rg = { get: (k, id) => { const x = R0.get(k, id); return x && !x.hidden ? x : null; }, first: k => R0.first(k) };
    L.kings = L.kings || {}; L.skins = L.skins || { cho: {}, han: {} };
    if (!Rg.get('board', L.board)) L.board = Rg.get('board', D.board) ? D.board : (Rg.first('board') || {}).id;
    ['cho', 'han'].forEach(s => {
      if (!Rg.get('king', L.kings[s])) L.kings[s] = Rg.get('king', D.kings[s]) ? D.kings[s] : Rg.first('king').id;
      L.skins[s] = L.skins[s] || {};
      MJ.CONFIG.skinnableTypes.forEach(t => {
        const sk = Rg.get('skin', L.skins[s][t]);
        if (!sk || (sk.types && !sk.types.includes(t))) L.skins[s][t] = Rg.get('skin', D.skins[s][t]) ? D.skins[s][t] : 'classic';
      });
    });
    L.weather = L.weather || 'auto'; L.trail = L.trail || 'stars'; L.victory = L.victory || 'fireworks';
    if (!L.vs472) { L.vs472 = 1; L.intro = 'auto'; } L.intro = L.intro || 'auto'; L.ceremony = L.ceremony || 'stage'; L.mascot = L.mascot || 'king';
    L.token = Object.assign({ shape: 'skin', rim: 'team', glyph: 'skin' }, L.token || {});
    if (!Array.isArray(L.skills)) L.skills = MJ.CONFIG.skills.playerDefault.slice();
    L.skills = L.skills.filter(id => Rg.get('skill', id)).slice(0, MJ.CONFIG.skills.slots);
    return L;
  }
  function validate(d) {
    if (MJ.Admin) MJ.Admin.applyHidden((d.settings || {}).hidden);
    fixLoadout(d.loadout);
    if (!Array.isArray(d.presets)) d.presets = [];
    while (d.presets.length < PRESETS) d.presets.push(null);
    d.presets.length = PRESETS;
    if (!d.profile.nick) d.profile.nick = '장기왕' + Math.floor(1000 + Math.random() * 9000);
    return d;
  }

  let data = null;
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* 무시 */ }
    data = validate(deepMerge(defaults(), saved));
    if (!data.settings.fast467) { Object.assign(data.settings, MJ.FAST); data.settings.fast467 = 1; save(); }   // v4.67 한 번만: 예전 설정이 저장된 기기도 '빠르게'로 (그 뒤에 직접 켠 것은 그대로)
    return data;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 저장 불가 환경 */ } }
  function get() { return data || load(); }
  function reset() {   // 관리자 PIN과 지운 항목 목록은 남김
    const keep = data && data.settings ? { adminPin: data.settings.adminPin, hidden: data.settings.hidden } : {};
    const d = defaults(); Object.assign(d.settings, keep);
    data = validate(d); save(); return data;
  }

  /* ---------- 꾸미기 프리셋 (최대 5개) ---------- */
  const clone = o => JSON.parse(JSON.stringify(o));
  function savePreset(k, name) {
    const d = get();
    d.presets[k] = { name: name || (d.presets[k] && d.presets[k].name) || `프리셋 ${k + 1}`, loadout: clone(d.loadout), at: Date.now() };
    save();
  }
  function loadPreset(k) {
    const d = get(), P = d.presets[k];
    if (!P) return false;
    const L = fixLoadout(clone(P.loadout));
    Object.keys(L).forEach(key => { d.loadout[key] = L[key]; });
    save();
    return true;
  }
  function deletePreset(k) { get().presets[k] = null; save(); }
  function renamePreset(k, name) { const P = get().presets[k]; if (P && name) { P.name = name; save(); } }

  return { load, save, get, reset, defaults, fixLoadout, savePreset, loadPreset, deletePreset, renamePreset, PRESETS };
})();
