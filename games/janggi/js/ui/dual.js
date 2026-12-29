/* =========================================================
 * v4.80 한 기물에 스킨 두 벌 (MJ.Dual) — 평소 모습 ↔ 각성 모습
 *  - 진영 점수가 시작 때보다 ON 점 이상 뒤지면 그 진영의 짝 스킨 기물이 모두 각성 스킨으로 바뀜
 *    v4.86.1 한 번 각성하면 다시 유리해져도 그 판이 끝날 때까지 유지 (무르기·이어하기·재접속 포함, st.setup.woke 에 남김)
 *  - 대국의 꾸미기(st.loadout)를 통째로 바꿔 끼움 → 그림·이펙트·소리·대사·왕까지 저절로 각성 스킨 것이 나옴
 *    저장된 꾸미기(MJ.Store)는 건드리지 않음. 각성 스킨은 hidden 이라 고르는 목록에는 안 나옴
 *  - 판의 기물만 보고 정하므로 멀티에서도 두 화면이 같음. 무르기·이어하기는 연출 없이 맞춤
 *  - 새 짝 스킨: PAIR 에 [평소 id, 각성 id] 한 줄 (왕은 '<id>-king' 끼리 짝)
 * ========================================================= */
MJ.Dual = (function () {
  const PAIR = [['meteor', 'meteorw']], UP = {}, DOWN = {}, ON = 5, WORRY = 3;
  PAIR.forEach(([a, b]) => { UP[a] = b; DOWN[b] = a; UP[a + '-king'] = b + '-king'; DOWN[b + '-king'] = a + '-king'; });
  let on = { cho: false, han: false }, base = 0, game = null;
  const base1 = id => DOWN[id] || id, altOf = id => UP[id] || null;
  const uses = (L, s) => !!L && (Object.values((L.skins || {})[s] || {}).some(id => UP[id] || DOWN[id]) || !!(UP[(L.kings || {})[s]] || DOWN[(L.kings || {})[s]]));
  /* 한 진영의 짝 스킨만 바꾼 새 꾸미기 (원본은 그대로 둠) */
  function swap(L, s, up) {
    const M = up ? UP : DOWN, out = Object.assign({}, L, { skins: Object.assign({}, L.skins), kings: Object.assign({}, L.kings) }), k = {};
    Object.entries((L.skins || {})[s] || {}).forEach(([t, id]) => { k[t] = M[id] || id; }); out.skins[s] = k; out.kings[s] = M[(L.kings || {})[s]] || (L.kings || {})[s]; return out;
  }
  const full = (L, up) => ['cho', 'han'].reduce((q, s) => (uses(q, s) ? swap(q, s, up) : q), L);
  const diff = b => MJ.Rules.material(b, 'han') - MJ.Rules.material(b, 'cho');
  const behind = (st, s) => { const d = diff(st.board) - base; return s === 'cho' ? d : -d; };   // 시작 때보다 얼마나 뒤졌나 (접장기·덤은 빼고 셈)
  function begin(st) {
    game = st; base = diff(st.board); const w = (st.setup && st.setup.woke) || {}; on = { cho: !!w.cho, han: !!w.han };
    ['cho', 'han'].forEach(s => { if (on[s] && uses(st.loadout, s)) st.loadout = swap(st.loadout, s, true); });
  }
  const live = st => !!st && st === game && !st.puzzle;
  const want = (st, s) => on[s] || (uses(st.loadout, s) && behind(st, s) >= ON);
  function put(st, rd, s, v) { on[s] = v; if (st.setup) st.setup.woke = Object.assign({}, st.setup.woke, { [s]: v }); st.loadout = swap(st.loadout, s, v); if (rd) rd.state.loadout = st.loadout; }
  /* 연출 없이 맞춤: 무르기·이어하기·재접속 */
  function sync(st, rd) { if (live(st)) ['cho', 'han'].forEach(s => { const w = want(st, s); if (w !== on[s]) put(st, rd, s, w); }); }
  /* 꾸미기를 새로 불러왔을 때 지금 상태를 다시 입힘 */
  function dress(L) { ['cho', 'han'].forEach(s => { if (on[s] && uses(L, s)) L = swap(L, s, true); }); return L; }
  /* 차례가 시작될 때: 바뀔 진영이 있으면 연출을 틀고 true (끝나면 done 을 부름) */
  function turn(st, rd, done) {
    if (!live(st) || st.over) return false;
    const L = ['cho', 'han'].filter(s => want(st, s) !== on[s]); if (!L.length) return false;
    const s = L[0], up = !on[s], hit = p => { const T = st.loadout, id = p.t === 'K' ? (T.kings || {})[s] : ((T.skins || {})[s] || {})[p.t]; return p.s === s && !!(up ? UP[id] : DOWN[id]); };
    const go = () => { if (game === st) put(st, rd, s, up); };
    if (st.setup && st.setup.time) rd.state.nervous = null;
    rd.massWake(s, hit, up, go, () => { if (game === st) done(); });
    return true;
  }
  const worried = s => { const st = game; return !!st && !on[s] && !st.over && live(st) && behind(st, s) >= WORRY; };
  return { PAIR, altOf, base: base1, uses, full, begin, sync, dress, turn, worried, isOn: s => on[s], ON, _behind: s => (game ? behind(game, s) : 0) };
})();
