/* grade.js — 장수의 소질 등급 표시: SS S A B C D, 네 주인공은 ★ 뒤에 강함의 등급(LEADGR)
   기준은 주막 고용(js/ui/innhouse.js 의 Hire.score)과 같다. 고용 무장은 주막에 적힌 등급 그대로, 나머지는 같은 점수 자로 매긴다. 레벨과 장비는 넣지 않는다
   Grade.of(id) → [글자, 색] 또는 null(병사, 마물, 동네 사람) / Grade.tag(id) → 화면에 붙이는 조각 / 필드 이름표는 맨 아래 */
'use strict';
const Grade = (() => {
  const Z = {}, SS = ['SS', '#ff7ad8'], ME = ['★', '#ffe27a'], TOP = 345, memo = {}; let CUT = null;
  /* 고용 무장의 등급 경계 점수 */ const cut = () => CUT || (CUT = (L => [.07, .24, .52, .8].map(f => L[Math.min(L.length - 1, Math.ceil(f * L.length) - 1)]))(COMMON0.map(Hire.score).sort((a, b) => b - a)));
  Z.base = id => { if (!id || memo[id] !== undefined) return memo[id] || null; const C = CH[id]; let r = null; if (C && START[id]) r = ME; else if (C && C.s && !C.mon && !C.civ && id !== 'goblin') { const p = Hire.score(id), i = COMMON.includes(id) ? Hire.gr(id) : cut().findIndex(q => p >= q); r = p >= TOP ? SS : HGR[i < 0 ? 4 : i]; } return memo[id] = r; };
  /* ───── 친구들의 성장(v37) ─────
     동네 친구와 소꿉친구(PALS)는 레벨이 오를 때마다 소질이 깨어나 Lv.7부터 한 등급씩, Lv.28에 SS 가 된다. 처음 등급이 높을수록 오르는 횟수가 적어 사이가 넓다
     능력에 곱하는 값(core.js 의 gradeMul)은 등급이 오르는 레벨 사이를 매끄럽게 잇는다. 환생하면 SS 를 지킨다 */
  const LAD = ['D', 'C', 'B', 'A', 'S', 'SS'], COL = { SS, S: HGR[0], A: HGR[1], B: HGR[2], C: HGR[3], D: HGR[4] }, FROM = 7, TILL = 28, steps = {}; Z.pal = id => PALS.includes(id);
  Z.steps = id => steps[id] || (steps[id] = (g0 => { const i = LAD.indexOf(g0), n = 5 - i; return [[g0, 1], ...Array.from({ length: n }, (_, k) => [LAD[i + 1 + k], n > 1 ? Math.round(FROM + (TILL - FROM) * k / (n - 1)) : TILL])]; })(Z.base(id)[0]));
  Z.growLv = id => { const c = typeof G !== 'undefined' && G && G.chars && G.chars[id]; return c ? c.reb ? 40 : c.lv : 1; };
  Z.of = (id, lv) => { if (!id || !Z.pal(id)) return Z.base(id); const l = Math.max(lv || 0, Z.growLv(id)); let g = ''; for (const [k, a] of Z.steps(id)) if (l >= a) g = k; return COL[g]; };
  /* 소질 점수가 그 등급의 보통 사람만큼 되게 하는 배율 */ const MID = { D: 238, C: 262, B: 270, A: 280, S: 296, SS: 322 };
  Z.palMul = (id, lv) => { const L = Z.steps(id), sc = Hire.score(id), at = (g, l) => (g === L[0][0] ? 1 : MID[g] / sc) * (1 + (GRADE_PW[g] - 1) * (GRADE_AT + (1 - GRADE_AT) * clamp((l - 1) / (GRADE_LV - 1), 0, 1))); let i = 0; while (i < L.length - 1 && lv >= L[i + 1][1]) i++; const a = at(L[i][0], lv); if (i === L.length - 1) return a; const b = at(L[i + 1][0], lv), k = (lv - L[i][1]) / (L[i + 1][1] - L[i][1]); return lerp(a, b, k * .7); };
  Z.palPanel = id => { if (!Z.pal(id) || !G.chars[id]) return ''; const L = Z.steps(id), l = Z.growLv(id), now = Z.of(id)[0], nx = L.find(q => q[1] > l); return `<div class="sub">자라나는 등급</div><div class="pgl">${L.map(([g, a]) => `<span class="${l >= a ? 'on' : ''} ${g === now ? 'now' : ''}" style="--g:${COL[g][1]}"><b>${g}</b><small>Lv.${a}</small></span>`).join('<i>›</i>')}</div><p class="note">${nx ? `함께 싸우며 소질이 깨어납니다. Lv.${nx[1]}에 ${nx[0]} 등급으로 오르고, 그 사이에도 능력은 조금씩 자랍니다.` : '타고난 소질이 모두 깨어났습니다. 이름난 영웅들과 어깨를 나란히 합니다.'}</p>`; };
  /* 등급이 오르면 알린다 */ Z.up = (id, a, b) => { if (!Z.pal(id)) return ''; const f = l => { let g = ''; for (const [k, q] of Z.steps(id)) if (l >= q) g = k; return g; }, g = f(b); return f(a) !== g ? g : ''; };
  /* 주인공의 강함: 같은 레벨의 이름난 장수와 장비 없이 1대1로 겨룬 승률(LEADGR.w)이 절반 안팎이 되는 등급 */ Z.lead = id => LEADGR[id] && LEADGR[id].g; const GC = { SS: SS[1], S: HGR[0][1], A: HGR[1][1], B: HGR[2][1], C: HGR[3][1], D: HGR[4][1] }; Z.col = g => GC[g];
  Z.tag = (id, lv) => { const g = Z.of(id, lv), k = g && Z.lead(id); return g ? `<i class="gd1" style="--g:${g[1]}" title="${g[0] === '★' ? `주인공, 강함 ${k} 등급` : `소질 등급 ${g[0]}`}">${g[0]}${k || ''}</i>` : ''; };
  /* 능력마다의 등급: 같은 레벨 이름난 장수들의 맨몸 능력에 견준 자리. 등급마다의 사람 수 비율(위에서 8, 36, 56, 69, 86%)을 그대로 쓴다 */ const pool = {}, SUB = [['hp', '체력'], ['atk', '무력'], ['def', '방어'], ['int', '지력'], ['agi', '민첩']], CUTP = [[.08, 'SS'], [.36, 'S'], [.56, 'A'], [.69, 'B'], [.86, 'C'], [2, 'D']];
  const poolAt = lv => pool[lv] || (pool[lv] = Object.keys(CH).filter(i => { const g = Z.base(i); return g && g[0] !== '★' && !Z.pal(i) && !CH[i].boss; }).map(i => { const c = newChar(i, lv); autoAlloc(c); c.eq = {}; return calc(c); }));
  Z.sub = c => { const P = poolAt(c.lv), s = calc(c, { eq: { w: 0, h: 0, a: 0, r: 0, r2: 0 } }); return SUB.map(([k, n]) => { const q = P.filter(p => p[k] > s[k]).length / P.length; return [n, s[k], CUTP.find(e => q <= e[0])[1]]; }); };
  Z.panel = id => { const L = LEADGR[id], c = G.chars[id]; if (!L || !c) return ''; return `<div class="sub">주인공의 강함</div><div class="ldg"><b class="big" style="--g:${GC[L.g]}">${L.g}</b><div><p>같은 레벨의 이름난 장수들 사이에서 <b style="color:${GC[L.g]}">${L.g} 등급</b>에 해당합니다. ${L.t}</p><p class="wn">${L.w.map(([g, w]) => `<span style="--g:${GC[g]}"><i>${g}</i><u><s style="width:${w}%"></s></u>${w}%</span>`).join('')}</p><small>장비 없이 1대1로 겨룬 승률(상대 등급별)</small></div></div><div class="ldk">${Z.sub(c).map(([n, v, g]) => `<span style="--g:${GC[g]}"><small>${n}</small><b>${g}</b><em>${v}</em></span>`).join('')}</div><p class="note">능력 등급은 지금 레벨에서 장비를 벗은 능력을 다른 장수들과 견준 것입니다. 레벨, 전직, 장비로 앞서면 등급보다 강하게 싸울 수 있습니다.</p>`; };
  Z.rank = id => { const g = Z.of(id); return g ? ['★', 'SS', 'S', 'A', 'B', 'C', 'D'].indexOf(g[0]) : 9; };
  /* 필드 이름표의 왼쪽 위. 다시 쓰는 그림(polish.js)에도 함께 담기도록 field.js 의 drawPlate 가 부른다 */
  Z.draw = (c, u, X, Y) => { const g = u.mon ? null : Z.of(u.id, u.lv); if (!g) return; const t = g[0] + (Z.lead(u.id) || ''), w = t.length > 1 ? 20 : 15, off = u.acted && !u.side && !u.ally && B.side === 0; c.fillStyle = off ? '#9a9aa6' : g[1]; c.strokeStyle = '#140e1e'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(X - 38, Y - 11, w, 14, 4); c.fill(); c.stroke(); c.font = '12px "Black Han Sans",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#1a1020'; c.fillText(t, X - 38 + w / 2, Y + .4); };
  return Z;
})();
