/* =========================================================
 * v4.78 미리 준비 (MJ.Warm)
 *  첫 공격 장면에서 색 입힌 이펙트 그림을 수십 장 한꺼번에 만드느라 덜컥거리던 것을 없앰
 *   - 이펙트 파일이 새 그림을 만들 때 note() 로 '어느 스킨이 무엇을 썼는지' 적어 둠 (폰에 저장)
 *   - 대국이 시작되면(시작 컷인 동안) 두 진영 스킨이 쓸 그림을 조금씩(한 번에 4ms까지) 미리 만듦
 *   - 처음 쓰는 폰을 위해 js/data/warm_seed.js 에 스킨별 목록을 넣어 둠. 새 스킨은 한 판 두면 저절로 적힘
 *  reg(종류, 만드는 함수): 함수는 다 만들었으면 true, 더 남았으면 'more', 원본 그림을 아직 못 받았으면 null
 * ========================================================= */
MJ.Warm = (function () {
  const KEY = 'mj_warm', MK = {}, MAX = 90; let D = {}, who = '', on = false, tm = 0, Q = [], run = 0, tries = 0;
  try { D = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const reg = (k, f) => { MK[k] = f; };
  function save() { tm = 0; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function note(...a) {
    if (on || !who) return; const s = a.join('|'), L = D[who] || (D[who] = []); if (L.includes(s) || [who, '*'].some(k => ((MJ.WARM_SEED || {})[k] || '').split(' ').includes(s))) return;
    L.push(s); if (L.length > MAX) L.shift(); if (!tm) tm = setTimeout(save, 4000);
  }
  /* 대국마다 새로 시작. ok() 가 참일 때만(큰 연출이 없거나 시작 컷인에 가려져 있을 때) 일함 */
  function begin(L, ok) {
    const ids = new Set(), seen = new Set(), me = ++run; Q = []; tries = 0; ['cho', 'han'].forEach(s => Object.values(((L || {}).skins || {})[s] || {}).forEach(i => ids.add(i)));
    ids.add('*'); ids.forEach(id => ((MJ.WARM_SEED || {})[id] || '').split(' ').concat(D[id] || []).forEach(k => { if (k && !seen.has(k)) { seen.add(k); const [t, ...a] = k.split('|'); if (MK[t]) Q.push(() => MK[t](...a)); } }));
    const tick = () => {
      if (me !== run) return; if (!Q.length) return; if (document.hidden || !ok()) { setTimeout(tick, 120); return; }
      const t0 = performance.now(); let wait = 26; on = true;
      try { while (Q.length && performance.now() - t0 < 4) { let r = true; try { r = Q[0](); } catch (e) {} if (r === null) { if (tries++ > 80) Q.length = 0; wait = 250; break; } if (r !== 'more') Q.shift(); } } finally { on = false; }
      setTimeout(tick, wait);
    }; setTimeout(tick, 500);
  }
  const push = f => Q.push(f);
  return { reg, note, begin, push, by: id => { who = id || ''; }, _info: () => ({ left: Q.length, D }) };
})();
