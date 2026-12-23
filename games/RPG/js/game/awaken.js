/* awaken.js — 장수 각성: 영웅혼으로 모든 능력을 단계마다 3% 올리고 겉모습도 화려해진다. 3각성에 병종 특기가 열린다
   기록에는 G.chars[id].aw 하나만 더해진다 (없으면 0) */
'use strict';
const AWMAX = 5, AWSOUL = [2, 4, 7, 11, 16], AWGOLD = [800, 2500, 6000, 12000, 22000], AWLV = [6, 12, 18, 25, 32];
const AWPS = { foot: 'counter', spear: 'first', cav: 'chase', bow: 'crit', mage: 'mpr', thief: 'evade', dance: 'hpr', siege: 'power' };
const AWLOOK = ['', '어깨 장식이 겹으로 바뀐다', '금장식과 보석이 더해진다', '병종 특기를 깨우친다', '몸에서 기운이 피어오른다', '전설의 차림. 무기에서 빛이 난다'];
/* 손에 쥔 무기의 등급에 따라 무기에서 빛이 난다 (영웅 등급부터) */
const heldGlow = id => { const c = G && G.chars[id], i = c && inv(c.eq.w); if (!i || !canWear(c, i)) return (c && c.aw >= 5) ? '#ffe08a' : ''; const q = qOf(i); return q >= 3 ? GRADE[q][1] : c.aw >= 5 ? '#ffe08a' : ''; };
const gearKey = id => { const c = G && G.chars[id]; return c ? '~' + (c.aw || 0) + heldGlow(id) : ''; };
{ const a0 = adaptLook; adaptLook = u => { const L0 = a0(u); if (!L0 || L0.beast || !L0.arm) return L0; const L = { ...L0 }, t = (CL[u.cl] || { t: 1 }).t, c = u.hero && G && G.chars[u.id], aw = c ? c.aw || 0 : 0; L.orn = Math.min(3, Math.max(L.orn || 0, t >= 5 ? 3 : t >= 4 ? 2 : t >= 2 ? 1 : 0, aw ? 1 + (aw >> 1) : 0)); if (c) { const g = heldGlow(u.id); if (g) L.wg = g; } if (aw >= 4 && !L.aura) L.aura = AURA[u.id] || L.arm.c2; if (aw >= 5 && !L.cape) L.cape = dk(L.arm.c2, .35); return L; }; }
/* 새 장수의 기운 색 */
for (const id in LOOK) if (!AURA[id] && LOOK[id].aura) AURA[id] = LOOK[id].aura;
const awOpt = c => { const n = c.aw || 0; if (n >= AWMAX) return { max: 1, ok: 0 }; const gold = AWGOLD[n], R = [[`장수 Lv.${AWLV[n]}`, c.lv >= AWLV[n] || c.reb > 0], [`영웅혼 ${AWSOUL[n]}개 (${matN('soul')})`, matN('soul') >= AWSOUL[n]], [`금 ${gold.toLocaleString()}`, G.gold >= gold]]; return { n, gold, soul: AWSOUL[n], R, ok: R.every(r => r[1]) ? 1 : 0 }; };
const awStars = n => `<span class="aws">${Array.from({ length: AWMAX }, (_, i) => `<i class="${i < n ? 'on' : ''}">◆</i>`).join('')}</span>`;
const awPanel = c => { const o = awOpt(c), n = c.aw || 0, P = PS[AWPS[CL[c.cl].k]]; return `<div class="sub">각성</div><div class="awp">${awStars(n)}<p>${n ? `모든 능력 +${n * 3}%${n >= 3 ? ` · 특기 「${P[0]}」` : ''}` : '영웅혼으로 장수의 숨은 힘을 깨웁니다.'}</p>${o.max ? '<p class="up">더 오를 곳이 없는 경지에 이르렀습니다.</p>' : `<p class="note">다음 단계: 모든 능력 +3%${n === 2 ? `, 특기 「${P[0]}」 (${P[1]})` : ''}. ${AWLOOK[n + 1]}</p><ul class="req">${o.R.map(r => `<li class="${r[1] ? 'ok' : ''}">${r[0]}</li>`).join('')}</ul><button class="btn b3" style="width:100%" data-a="awaken" ${o.ok ? '' : 'disabled'}>${ic('flame')}${n + 1}각성</button>`}</div>`; };
