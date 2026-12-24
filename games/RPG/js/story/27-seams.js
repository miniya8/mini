/* 27-seams.js — 이야기의 이음새: 고른 길에 따라 앞뒤가 어긋나던 곳을 맞추고, 비어 있던 사이를 잇는다
   dyn(갈림길, q => 글) 은 물음의 글을 그때그때 바꾼다. 나머지 도구(when, fixL, isMe)는 26-starfall.js 에 있다 */
'use strict';
const dyn = (id, f) => { const q0 = CHO[id].q; Object.defineProperty(CHO[id], 'q', { enumerable: true, get: () => typeof G !== 'undefined' && G && f(G, q0) || q0 }); };

/* 눈을 감으면 보이는 것은 '나머지' 세 사람이다 */
const SEEN = { semini: '외상 장부를 든 사내', honggu: '이어폰을 낀 사내', hadori: '배추 상자를 멘 사내', changgwoni: '대전 지도를 편 사내' };
fixL(CHO.fs1.pre, '외상 장부를 든 사내. 이어폰을 낀 사내.', g => [`|${rivals(g).map(h => SEEN[h]).join('. ')}. 모두 같은 별을 손등에 달고 있었다. 이세계에서 돌아온 자는 하나가 아니었다.`]);

/* 이미 곁에 있는 귀환자도 그 밤에는 목소리에 끌려 떠난다 */
{ const p0 = CHO.fs2.pre; CHO.fs2.pre = g => { const L = p0(g), W = rivals(g).filter(h => g.chars[h]); return W.length ? [L[0], `|깊은 밤, ${W.map(h => CH[h].n).join('와 ')}의 자리가 비어 있었다. 목소리에 이끌려 말도 없이 막사를 나선 것이다.`, ...L.slice(1)] : L; }; }
const ALONE = { semini: '단톡방에 “누구 있어?” 하고 썼는데… 1이 끝까지 안 없어지더라.', honggu: '세 시간 사십 분 기다렸어. 기록은 해 뒀어. 「아무도 안 옴」.', hadori: '…됐어. 무거운 건 원래 혼자 들었어.', changgwoni: '계획서에 「친구」 칸이 있었거든. 방금 지웠어.' };
{ const p0 = CHO.fs2b.pre; CHO.fs2b.pre = g => { let n = 0; const L = p0(g).map(q => { const h = typeof q === 'string' && q.endsWith('|목소리가 맞았네. 결국 다 혼자인 거야.') && q.split('|')[0]; if (h) n++; return h ? `${h}:sad|${ALONE[h]}` : q; }); if (n) L.push(`|${n > 1 ? '빛들이' : '빛 하나가'} 붉게 가라앉았다. 녹스가 바라던 대로였다.`); return L; }; }
dyn('fs2b', g => { const r = g.flags.fs2r; if (!r) return; const bad = rivals(g).filter(h => ['enemy', 'fallen'].includes(rSt(g, h))).length; return bad >= 3 ? '긴 밤이 지났다. 세 개의 빛이 모두 붉다. 대답 없는 손등을 내려다보다가, {me}는 다시 걸었다. 이제 대전역이다.' : bad ? '' : '긴 밤이 지났다. 세 개의 빛은 아직 제 색으로 깜빡이고 있다. 녹스의 계산이 처음으로 어긋난 밤이었다. 이제 대전역이다.'; });

/* 세미니가 할 말은 아니었다 */
{ const i = STG.x1a.post.findIndex(q => typeof q === 'string' && q.includes('저 뚱보')); if (i >= 0) STG.x1a.post[i] = STG.x1a.post[i].replace('저 뚱보', '저 욕심쟁이'); }

/* 도안습지: 감녕이 곁에 없으면 방울 소리의 정체는 따로 있다 */
STG.b_doan.pre.splice(1, 0, when(g => !g.chars.gamnyeong && g.route !== 'wu', ['|따르릉. 갈대밭 옆 자전거길로 자전거 한 대가 지나갔다.', 'me|…저 소리 아니에요?', 'neungtong:angry|비슷한 소리만 나도 속이 뒤집힌단 말이다! 그놈도 이 습지 어딘가에 있을 터!']));

/* 여령기가 아버지를 만난다 */
STG.x3.pre.unshift(when(g => g.chars.yeoryeonggi && g.chars.yeopo, ['yeoryeonggi:sad|아빠.', 'yeopo:shock|……네가 왜 여기 있느냐.', 'yeoryeonggi|데리러 왔어. 이번엔 내가 먼저.', '|여령기가 손을 내밀었다. 여포는 방천화극을 왼손으로 바꿔 쥐고, 오른손으로 그 손을 잡았다. 아주 서투르게.'], []));
STG.x3.post.push(when(g => g.chars.yeoryeonggi && !g.chars.yeopo && !g.cleared.includes('x2b'), ['|여포는 싸움이 끝나자 말없이 역을 떠났다. 여령기가 뒤를 쫓아 승강장 끝까지 달렸다.', 'yeoryeonggi:sad|아빠! 밥은 먹고 다녀!', '|적토마가 한 번 멈췄다. 돌아보지는 않았다. 하지만 창끝이 조금, 내려갔다.']));

/* 여포가 이미 동료일 때의 육교 */
{ const L = STG.l_yeopo.pre; STG.l_yeopo.pre = [when(g => g.chars.yeopo, ['yeopo|저 뿔 달린 것들이 고순과 진궁을 가두었다. 풀어 줄 테니 돌아오라더군. 나더러 “쓸 만한 개”라면서.', 'me|같이 가요. 우리 편이잖아요.', 'yeopo|……우리 편. 이상한 말이군.', 'jingung|주공! 오실 줄 알았습니다. …안 오실 줄도 알았습니다만.', 'yeopo:smile|누가 시켜서 온 것이 아니다. 내가 고른 거다. 처음으로.'], L)]; }

/* 화타가 처음부터 함께였다면 */
dyn('f_plague', g => g.chars.hwata && '화타가 침통을 정리한다. “깃발 없는 그대들을 따라나선 것이, 이 늙은이가 평생 가장 잘 내린 처방이었소. 자, 다음 환자에게 갑시다.”');

/* 어느 문을 먼저 열든 뒤에 여는 문이 더 어렵다 */
for (const k of ['k1', 'k2']) { const v = STG[k].lv; STG[k].lvf = g => g.flags.k_k3 && !g.flags.k_k1 ? Math.max(v, STG.k4.lv) : v; } for (const k of ['k3', 'k4']) { const v = STG[k].lv; STG[k].lvf = g => g.flags.k_k1 ? v : v - 1; }

/* 벽에 걸려 있던 네 번째 무기 */
{ const L = STG.nw_table.post, i = L.findIndex(q => typeof q === 'string' && q.includes('셋은 쓰러지면서도 무기를')); L.splice(i + 1, 0, 'me|그럼 네 번째는? 못은 네 개인데.', 'jwaja|왕관을 쓰던 날, 마지막 하나도 제 무기를 던져 버렸느니라. 버린 것인지 맡긴 것인지는… 본인도 모를 게다.'); }

/* 봄에 시작했는데 산에는 눈이 온다 */
STG.z0.pre.unshift('|바람은 아직 봄인데 계룡산에만 눈이 내렸다. 마왕성이 내쉬는 숨이었다. 산 아래 벚꽃 잎이 눈발에 섞여 올라왔다.');

/* 자유 공략 도중의 이야기 둘을 더한다 */
MILE.act2.splice(2, 0, [8, 'hill', [g => ({
  shu: ['yubi|오늘은 짚신을 서른 켤레 삼았소. 대피소 아이들 발에 맞춰서.', 'me|유비 님은 장수잖아요. 그런 건 다른 사람이…', 'yubi:smile|장수이기 전에 짚신 장수였소. 그대도 귀환자이기 전에 누군가의 이웃이었을 테고.'],
  wei: ['jojo|둔산의 신호등이 어제부터 모두 켜졌네. 자네가 되찾은 구역의 전기 덕이지.', 'me|칭찬하시는 거예요?', 'jojo:smug|보고일세. …칭찬도 조금 섞었네.', 'sunuk|주공께서 칭찬을 섞으신 것은 올해 처음입니다.'],
  wu: ['sonchaek:smile|들었나? 호숫가 마을에서 우리 노래를 따라 부르더군!', 'juyu|두 음이 틀렸지만, 그대로 두기로 했네. 그쪽이 더 즐겁게 들려서.', 'me|그 틀린 노래가 진짜가 되겠네요.'],
  free: ['|골목마다 이불이 하나씩 더 걸렸다. 처음에는 셋이던 깃발이 이제 셀 수 없었다.', 'kid|저건 우리 집 거! 공룡 있는 거!', 'me:smile|제일 센 깃발이네.']
}[g.route] || []), '|되찾은 동네의 불빛이 늘어날수록, 다른 세 깃발 아래에서도 이쪽을 바라보는 눈이 늘었다. 아직은 적도 벗도 아닌 눈이었다.']]);
MILE.act3.splice(1, 0, [4, 'cliff', [g => { const p = rivals(g).filter(h => g.chars[h]); return p.length ? [`|모닥불 앞에서 손등의 별 ${['', '두', '세', '네'][p.length]} 개가 같은 박자로 깜빡였다.`, { semini: 'semini|있잖아. 이거 네 개가 다 모이면 고깃집 단체석 돼?', honggu: 'honggu|표식끼리 가까우면 박자가 맞아. 오차 0.02초. …나쁘지 않은 합주야.', hadori: 'hadori|손 시리면 붙어 앉아. 별이 있으면 좀 따뜻하더라.', changgwoni: 'changgwoni|기록해 두자. 「표식은 옆 사람이 있을 때 더 밝다」. 논문감이야.' }[p[0]], p.length === 3 ? 'me:smile|다 모였네. …저 위의 왕은, 이걸 잃어버린 거구나.' : 'me|아직 빈자리가 있네. 식기 전에 채우자.'] : ['|모닥불 앞에서 {me}는 손등을 들여다보았다. 별 하나가 혼자 깜빡였다.', 'me|…옥좌에 앉은 그 사람도, 매일 이런 걸 봤을까.', `${START[g.me].with[0]}|옆에 앉아도 돼요?`, 'me|응. 앉아. 거기 비어 있었어.']; }]]);
