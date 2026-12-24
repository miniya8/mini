/* sky.js — 하늘: 전투 중에 흐르는 시간(새벽 → 낮 → 해질녘 → 밤)과 미리 알 수 있는 날씨
   한 때는 여섯 턴. 밤은 새벽까지 가지 않는다. 규칙은 Sky.hit(명중), Sky.mul(피해) 두 곳에만 있다
   비가 세 턴 이어지면 물가가 넓어지고, 그치면 물러난다 */
'use strict';
const TODN = { dawn: ['새벽', 'sun-cloud', '#ffd9a0'], noon: ['낮', 'sun', '#ffe98a'], dusk: ['해질녘', 'sun', '#ff9a5a'], night: ['밤', 'moon', '#a8b8ff'] };
const Sky = (() => {
  const Z = {}, ORD = ['dawn', 'noon', 'dusk', 'night'], LEN = 6, OUT = ['grass', 'city', 'dry', 'sand', 'snow'], tod0 = Nature.tod; Z.LEN = LEN;
  Z.flows = S => OUT.includes(S.th); const first = S => S.tod && ORD.includes(S.tod) ? S.tod : (h => ['noon', 'dawn', 'noon', 'dusk'][h % 4])([...S.id].reduce((h, q) => h * 31 + q.charCodeAt(0) >>> 0, 0)); Z.first = first;
  Z.at = turn => { const S = B.S; if (['night', 'dark'].includes(S.th)) return 'night'; if (!Z.flows(S)) return ''; const i = ORD.indexOf(B.tod0 || first(S)) + Math.floor((turn - 1) / (B.tl || LEN)); return ORD[Math.min(3, i)]; }; Z.now = () => B ? Z.at(B.turn) : '';
  Nature.tod = S => B && B.S === S ? (Z.flows(S) ? Z.now() || 'noon' : tod0(S)) : tod0(S);
  /* 불빛 곁이면 밤에도 잘 보인다 */
  const lit = d => 'CEvhaQ'.includes(tch(d.x, d.y)) || [[0, 0], ...D4].some(([p, q]) => B.fires[(d.x + p) + ',' + (d.y + q)]);
  /* 해를 등졌는가: 새벽엔 동쪽, 해질녘엔 서쪽이 유리하다 */
  const back = (a, d) => { if (!['sun', 'wind'].includes(B.wx) || a.x === d.x) return 0; const t = Z.now(); return t === 'dawn' ? Math.sign(a.x - d.x) : t === 'dusk' ? Math.sign(d.x - a.x) : 0; };
  const blow = (a, d) => B.wx !== 'wind' || dist(a, d) < 2 ? 0 : Math.sign((d.x - a.x) * B.wind[0] + (d.y - a.y) * B.wind[1]);
  Z.hit = (a, d) => { const t = Z.now(), far = dist(a, d) > 1; return (t === 'night' && far && !lit(d) ? -12 : 0) + (t === 'night' && d.k === 'thief' ? -7 : 0) + back(a, d) * 7 + blow(a, d) * 8; };
  Z.mul = (a, d, sk) => { const t = Z.now(); return (B.S.comp && d.id === B.S.comp && !d.side ? .62 : 1) * (a.k === 'thief' ? t === 'night' ? 1.18 : t === 'dawn' ? 1.08 : 1 : 1) * (t === 'night' && sk && sk.el === 'fire' ? 1.1 : 1); };
  /* 공격 확인 창에 보여 줄 까닭 */
  Z.why = (a, d) => { const o = [], t = Z.now(), far = dist(a, d) > 1, b = back(a, d), w = blow(a, d); if (b > 0) o.push(['해를 등졌다 +7%', 1]); if (b < 0) o.push(['햇빛에 눈이 부시다 -7%', 0]); if (w > 0) o.push(['바람을 탔다 +8%', 1]); if (w < 0) o.push(['맞바람 -8%', 0]); if (t === 'night' && far && !lit(d)) o.push(['어두워 멀리 못 본다 -12%', 0]); if (t === 'night' && a.k === 'thief') o.push(['밤의 기습 +18%', 1]); return o; };
  { const h0 = hitP; hitP = (a, d, sk) => { const v = h0(a, d, sk); return sk && sk.tp === 'mag' || v >= 100 && d.buffs.stun ? v : clamp(v + Z.hit(a, d), 35, 100); }; const d0 = dmg; dmg = (a, d, sk, o) => { const v = d0(a, d, sk, o), m = Z.mul(a, d, sk); return m === 1 ? v : typeof v === 'number' ? Math.round(v * m) : v; }; }

  /* ───── 날씨: 두세 턴 앞을 내다본다 ───── */
  const WX = { snow: ['snow', 'cloud', 'wind'], dark: ['snow', 'cloud', 'wind'], dry: ['sun', 'wind', 'cloud', 'rain'], sand: ['sun', 'wind', 'cloud'] };
  const fixed = () => (B.S.gim || []).some(g => ['wx', 'flood'].includes(g.k));
  const water = () => { let n = 0; for (const r of B.map) for (const c of r) if ('r~'.includes(c)) n++; return n; };
  Z.tick = () => {
    /* 개인 이야기는 짧게: 열 턴이 지나면 버티던 적도 나온다 */ if (B.S.comp && B.turn >= 10) for (const u of B.units) if (u.side && u.ai === 'd') u.ai = 'a';
    if ((B.S.gim || []).some(g => g.k === 'wx')) return; const L = Season.wx(WX[B.S.th] || ['sun', 'cloud', 'rain', 'wind'], B.S.th);
    if (B.nwx && B.turn + 1 >= B.nwx[0]) { B.wx = B.nwx[1]; B.wind = pick(D4); B.nwx = 0; UI.toast(`날씨 변화 — ${WEATHER[B.wx].n}`); if (B.wx === 'rain') Snd.sfx('thunder', .4); }
    else if (!B.nwx && B.turn > 1 && chance(17)) { const w = pick(L.filter(q => q !== B.wx)); B.nwx = [B.turn + 3, w]; UI.toast(`하늘을 보니 — 두 턴 뒤 ${WEATHER[w].n}`); }
    Z.rise();
  };
  /* 비가 이어지면 물가가 넓어진다 */
  Z.rise = () => {
    if (fixed()) return; if (B.wx === 'rain') { B.rainN = (B.rainN || 0) + 1; B.dryN = 0; } else { B.rainN = 0; B.dryN = (B.dryN || 0) + 1; } B.wet = B.wet || [];
    if (B.wx === 'rain' && [3, 6].includes(B.rainN) && water() >= 6) { const A = []; for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) if ('.pfsY'.includes(B.map[y][x]) && !unitAt(x, y) && D4.some(([a, b]) => 'r~='.includes(tch(x + a, y + b) || ' ')) && !(B.S.win.x === x && B.S.win.y === y) && !(B.obj || []).some(o => o.x === x && o.y === y)) A.push([x, y, B.map[y][x]]); if (!A.length) return; for (const [x, y] of A) Gim.setTile(x, y, 'r'); B.wet.push(...A); UI.toast('비가 이어져 물가가 넓어졌다'); Snd.sfx('splash', .7); if (!B.fast) repaint(); for (const [x, y] of A.slice(0, 30)) FV.ring((x + .5) * T, (y + .6) * T, 60, '#bfeaff'); }
    else if (B.wet.length && B.dryN === 3) { for (const [x, y, t] of B.wet) Gim.setTile(x, y, t); B.wet = []; UI.toast('물이 빠져 길이 다시 드러났다'); if (!B.fast) repaint(); }
  };
  /* 때가 바뀌는 순간을 알린다 */
  { const p0 = playerPhase; playerPhase = async first => { const t = Z.now(), was = first ? '' : Z.at(B.turn - 1); if (!first && t && was && t !== was) { UI.toast({ noon: '해가 높이 떴다', dusk: '해가 기운다 — 서쪽에서 치면 유리하다', night: '밤이 되었다 — 활은 어둡고, 경보는 날랜 시간' }[t] || ''); Snd.sfx('bell', .35); } return p0(first); }; const s0 = startBattle; startBattle = (S, p, r, q) => { s0(S, p, r, q); if (!r) { B.tl = Season.on(S.th) ? Season.len() : LEN; B.tod0 = S.tod && ORD.includes(S.tod) ? S.tod : first(S); /* 이야기의 주인은 쉽게 물러서지 않는다 */ const m = S.comp && B.units.find(u => u.id === S.comp && !u.side); if (m) { m.mhp = Math.round(m.mhp * 1.6); m.hp = m.mhp; m.st.def = Math.round(m.st.def * 1.2); } } }; }
  { const a0 = ambOf; ambOf = (S, wx) => { const L = a0(S, wx); return B && B.S === S && Z.flows(S) && Z.now() === 'night' ? L.filter(q => q !== 'birds').concat(wx === 'rain' ? [] : ['crickets']).slice(0, 2) : L; }; }

  /* ───── 화면 ───── */
  Z.ico = () => { const t = Z.now(); return `<span class="skb">${ic(WEATHER[B.wx].ico)}${t ? `<i style="color:${TODN[t][2]}">${ic(TODN[t][1])}</i>` : ''}${B.nwx ? '<em></em>' : ''}</span>`; };
  const dirN = ([x, y]) => x > 0 ? '동쪽으로 →' : x < 0 ? '← 서쪽으로' : y > 0 ? '남쪽으로 ↓' : '북쪽으로 ↑';
  const WD = { sun: '특별한 영향 없음', cloud: '특별한 영향 없음', rain: '벼락 +50%, 물 +20%. 불은 거의 꺼지고 궁병 명중 -12%. 세 턴 이어지면 물가가 넓어진다', wind: '불이 크게 번지고 바람 계략이 강하다. 바람을 타고 쏘면 명중 +8%, 맞바람이면 -8%', snow: '모두의 명중 -4%, 불 계략 -25%', fog: '두 칸 넘게 떨어진 공격의 명중 -10%' }, TD = { dawn: '맑으면 동쪽에서 서쪽을 칠 때 명중 +7%, 반대는 -7%. 경보 피해 +8%', noon: '특별한 영향 없음', dusk: '맑으면 서쪽에서 동쪽을 칠 때 명중 +7%, 반대는 -7%', night: '두 칸 넘게 떨어진 공격의 명중 -12%(불이나 불 켜진 곳 곁은 예외). 경보 피해 +18%, 회피 +7%. 불 계략 +10%' };
  Z.panel = () => { const t = Z.now(), fl = Z.flows(B.S), left = fl && t !== 'night' ? (B.tl || LEN) - (B.turn - 1) % (B.tl || LEN) : 0, nx = left ? ORD[ORD.indexOf(t) + 1] : ''; UI.modal(`<h2>하늘</h2><div class="li">${ic(WEATHER[B.wx].ico)}<div><b>${WEATHER[B.wx].n}${B.wx === 'wind' ? ` · ${dirN(B.wind)}` : ''}</b><small>${WD[B.wx]}</small></div></div>${t ? `<div class="li">${ic(TODN[t][1])}<div><b>${TODN[t][0]}</b><small>${TD[t]}</small></div></div>` : '<p class="note">이곳에는 해도 달도 없습니다.</p>'}${Season.on(B.S.th) ? `<div class="li">${ic(SEASON[Season.k()].ico)}<div><b>${SEASON[Season.k()].n}</b><small>${SEASON[Season.k()].fx}</small></div></div>` : ''}<div class="sub">다가오는 하늘</div><p>${B.nwx ? `<b>${Math.max(1, B.nwx[0] - B.turn)}턴 뒤</b> ${WEATHER[B.nwx[1]].n}` : '날씨는 당분간 그대로일 듯하다'}${nx ? `<br><b>${left}턴 뒤</b> ${TODN[nx][0]}` : ''}</p><div class="act"><button class="btn" data-a="close">닫기</button></div>`); };
  /* 출진할 때를 고른다: 자유 공략, 의뢰, 토벌, 파견지, 무한전장 */
  Z.can = S => Z.flows(S) && !S.tod && !S.comp && (S.quest || S.tower || hubOf(S.id)); Z.pick = '';
  Z.row = S => Z.can(S) ? `<div class="sub">출진할 때</div><div class="tabs">${[['', `그대로(${TODN[first(S)][0]})`], ['dawn', '새벽'], ['dusk', '해질녘'], ['night', '밤']].map(([k, n]) => `<button class="${Z.pick === k ? 'on' : ''}" data-a="todp:${k || 'x'}">${n}</button>`).join('')}</div><p class="note">${Z.pick ? TD[Z.pick] : '때는 여섯 턴 안팎으로 흐릅니다(여름은 길고 겨울은 짧다). 병종에 맞는 때를 골라 보세요.'}</p>` : '';
  ACT.todp = k => { Z.pick = k === 'x' ? '' : k; UI.depShow(); };
  { const f0 = UI.deploy; UI.deploy = S => { Z.pick = ''; f0(S); }; const g0 = UI.fight; UI.fight = async (...a) => { if (dep && dep.S && Z.pick && Z.can(dep.S)) dep.S = { ...dep.S, tod: Z.pick }; Z.pick = ''; return g0(...a); }; }
  return Z;
})();
