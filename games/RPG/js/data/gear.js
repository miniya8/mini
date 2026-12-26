/* gear.js — 장비 대량 추가: 부류, 등급, 붙는 능력(접두), 획득 확률, 값
   ITEM(장비 원형) × 등급 7단계 × 접두 능력. 가방 속 물건 하나: { u 번호, id 원형, lv 강화, q 등급, af [접두 번호] }
   새 장비는 아래 표에 이름 하나만 더하면 상점·드롭·착용 제한에 모두 반영된다. */
'use strict';
/* 등급: 이름, 색, 능력 배율, 값 배율 */
const GRADE = [['일반', '#c9cbd6', 1, 1], ['고급', '#7fe08f', 1.06, 1.6], ['희귀', '#6cb8ff', 1.13, 2.8], ['영웅', '#c890ff', 1.21, 5], ['유물', '#ff9d52', 1.3, 9], ['전설', '#ffd84a', 1.4, 16], ['신화', '#ff6f86', 1.52, 28]];
/* 어디서 얻느냐에 따른 등급 확률(%) — 일반 고급 희귀 영웅 유물 전설 신화 */
const ODDS = { /* v37: 영웅 이상을 전반적으로 3~5할 줄였다 */
  drop: [61, 29.5, 8.2, 1.2, .1, 0, 0], boss: [25, 41, 25.6, 7, 1.25, .15, 0], market: [55, 33, 10.6, 1.3, .1, 0, 0], secret: [0, 46, 38.5, 12.8, 2.4, .3, 0], chest: [35, 40, 20, 4.3, .65, .05, 0],
  hunt: [0, 41, 42, 13.2, 3, .7, .1], raid: [0, 0, 54, 36, 8.2, 1.6, .2]
};
/* 이야기 초반에 너무 좋은 물건이 나오지 않게 막는 등급 상한 */
const gradeCap = lv => lv < 5 ? 2 : lv < 11 ? 3 : lv < 18 ? 4 : lv < 26 ? 5 : 6;
/* 착용 제한: 무기는 병종마다 한 부류, 투구·갑옷은 세 부류. 장신구는 누구나 */
const WEAR = { ht: { n: '중갑', k: ['foot', 'spear', 'cav', 'siege'] }, lt: { n: '경갑', k: ['bow', 'thief'] }, cl: { n: '도포', k: ['mage', 'dance'] } };
const WKIND = { foot: '도검', spear: '창', cav: '마상 병기', bow: '활', mage: '부채·지팡이', thief: '비수', dance: '춤 도구', siege: '둔기·포' };
const SLOTS = [['w', '무기', 'w'], ['h', '투구', 'h'], ['a', '갑옷', 'a'], ['r', '장신구 하나', 'r'], ['r2', '장신구 둘', 'r']], SN = { w: '무기', h: '투구', a: '갑옷', r: '장신구' };
const GLV = [1, 3, 6, 9, 12, 15, 18, 22, 26, 30];
const _R = Math.round, put_ = (id, n, s, b, ico, lv, o) => { for (const k in b) if (!b[k]) delete b[k]; IT[id] = { id, n, s, b, ico, lv, cost: _R((90 + Math.pow(lv, 1.55) * 44) * (s === 'w' ? 1.25 : s === 'a' ? 1.1 : .85) / 10) * 10, g: 1, ...o }; };
/* 무기: 이름|아이콘. 병종마다 열 가지, 레벨은 GLV */
const GW = {
  foot: ['연습용 목검|wood-club', '환도|broadsword', '쌍룡도|crossed-swords', '사인검|rune-sword', '현철중검|two-handed-sword', '유성도|curvy-knife', '빙백검|shard-sword', '용천검|winged-sword', '태아검|energy-sword', '건곤일척|zeus-sword'],
  spear: ['대나무 창|stone-spear', '죽장창|spear-hook', '구겸창|harpoon-trident', '삼지창|trident', '이화창|sun-spear', '낭아창|barbed-spear', '백룡창|ice-spear', '용담창|magic-trident', '파천극|flaming-trident', '천룡파성창|spears'],
  cav: ['낡은 기병창|thrown-spear', '마상편곤|crook-flail', '언월도|glaive', '반월극|scythe', '호아도|croc-sword', '참마도|sword-spade', '쌍철극|halberd-shuriken', '용린극|sharp-halberd', '적염극|reaper-scythe', '패왕극|halberd'],
  bow: ['새총|slingshot', '단궁|pocket-bow', '각궁|bow-arrow', '흑각궁|bow-string', '연노|crossbow', '비격궁|winged-arrow', '낙일궁|flaming-arrow', '뇌전궁|lightning-bow', '신궁 예|supersonic-arrow', '은하수 활|energy-arrow'],
  mage: ['종이부채|handheld-fan', '박달나무 지팡이|wizard-staff', '먹물 두루마리|tied-scroll', '학우선|feather', '태극 지팡이|orb-wand', '천서|secret-book', '칠성등 지팡이|lunar-wand', '용머리 지팡이|crystal-wand', '하도낙서|spell-book', '천기의 두루마리|scroll-unfurled'],
  thief: ['과도|knife-thrust', '쌍비수|daggers', '표창 묶음|shuriken', '갈고리손|claws', '독아|sacrificial-dagger', '월영도|katana', '흑풍비|plain-dagger', '혈영조|flame-claws', '무음검|dripping-knife', '암야의 송곳니|curvy-knife'],
  dance: ['색동 리본|ribbon', '방울 부채|ringing-bell', '꽃 바구니|flower-emblem', '비단 채찍|whip', '은방울 봉|fairy-wand', '나비 부채|butterfly', '월하 비단|moon-claws', '무지개 띠|rainbow-star', '선녀의 날개옷|feathered-wing', '천상의 악보|musical-notes'],
  siege: ['공사장 망치|claw-hammer', '쇠망치|flat-hammer', '쇠도리깨|flail', '대부|battle-axe', '철퇴|spiked-mace', '비격진천뢰|dynamite', '벽력추|thor-hammer', '개산대부|magic-axe', '홍이포|cannon', '파천신추|gear-hammer']
};
const G2 = { foot: ['atk', 'def', 'atk', 'luk', 'hp'], spear: ['def', 'hp', 'atk', 'def', 'agi'], cav: ['agi', 'atk', 'hp', 'agi', 'def'], bow: ['agi', 'luk', 'atk', 'agi', 'luk'], mage: ['mp', 'def', 'mp', 'agi', 'luk'], thief: ['agi', 'luk', 'agi', 'atk', 'agi'], dance: ['agi', 'mp', 'luk', 'agi', 'hp'], siege: ['hp', 'atk', 'def', 'hp', 'atk'] };
for (const k in GW) GW[k].forEach((s, i) => { const [n, ico] = s.split('|'), L = GLV[i], m = k === 'mage' || k === 'dance' ? 'int' : 'atk', x = G2[k][i % 5], b = { [m]: _R(4 + L * 1.28) }; if (x === m) b[m] = _R(b[m] * 1.12); else b[x] = (b[x] || 0) + _R({ hp: 8 + L * 2.6, mp: 5 + L * .8 }[x] || 1 + L * .32); if (k === 'dance') b.atk = _R(L * .5); put_(`w_${k}${i}`, n, 'w', b, ico, L, { k }); });
/* 갑옷과 투구: 세 부류 × 열 가지 */
const GA = {
  ht: ['솜 누빈 갑옷|leather-armor', '쇠비늘 조끼|scale-mail', '사슬 갑옷|chain-mail', '찰갑|layered-armor', '경번갑|chest-armor', '흉갑|breastplate', '두정갑|spiked-armor', '어린갑|abdominal-armor', '황금쇄자갑|mail-shirt', '용린신갑|heart-armor'],
  lt: ['바람막이|shirt', '사냥꾼 조끼|leather-vest', '두꺼운 후드|hood', '가죽 경갑|fur-shirt', '밤빛 망토|cloak', '비늘 조끼|kevlar-vest', '흑표 경갑|ninja-armor', '질풍갑|cape-armor', '그림자 망토|cape', '달그림자 갑|wing-cloak'],
  cl: ['무명 도포|kimono', '선비의 창의|robe', '비단 두루마기|travel-dress', '팔괘 도포|cloak-dagger', '학 무늬 도포|ample-dress', '구름무늬 활옷|dress', '성좌의 도포|large-dress', '봉황 활옷|vampire-cape', '천문 도포|monk-face', '우화등선의 옷|feathered-wing']
};
const GH = {
  ht: ['안전모|light-helm', '가죽 투구|light-helm', '쇠투구|heavy-helm', '첨주|visored-helm', '귀면 투구|devil-mask', '사자 투구|gauls-helm', '뿔투구|horned-helm', '용두 투구|dragon-head', '패왕의 투구|overlord-helm', '천제의 투구|crenel-crown'],
  lt: ['야구모자|billed-cap', '두건|headband-knot', '삿갓|pointy-hat', '사냥꾼 모자|robin-hood-hat', '복면|robber-mask', '깃털 모자|feather', '흑건|ninja-mask', '매의 두건|bird-mask', '환영의 가면|double-face-mask', '무영의 두건|warlock-hood'],
  cl: ['털모자|winter-hat', '유건|graduate-cap', '꽃비녀|flower-hat', '윤건|skimmer-hat', '옥잠|diamond-ring', '칠보 화관|queen-crown', '팔괘관|magic-hat', '봉황관|imperial-crown', '천문관|jewel-crown', '별의 화관|laurel-crown']
};
const A2 = { ht: ['hp', 'atk', 'hp', 'def', 'hp'], lt: ['agi', 'hp', 'luk', 'agi', 'agi'], cl: ['mp', 'int', 'mp', 'int', 'hp'] };
for (const c in GA) for (const [T, s, pre] of [[GA, 'a', 'a_'], [GH, 'h', 'h_']]) T[c].forEach((q, i) => {
  const [n, ico] = q.split('|'), L = GLV[i], f = s === 'a' ? 1 : .42, x = A2[c][(i + (s === 'h' ? 2 : 0)) % 5], b = { def: _R((3 + L * ({ ht: .92, lt: .7, cl: .58 }[c])) * f + .3), hp: _R((5 + L * ({ ht: 3.1, lt: 2, cl: 1.5 }[c])) * f) }; b[x] = (b[x] || 0) + _R({ hp: 6 + L * 1.6, mp: 4 + L * .7, def: 1 + L * .2 }[x] || 1 + L * .3); if (c === 'cl') b.int = (b.int || 0) + _R((1 + L * .35) * f); /* 마방: 도포가 가장 높고 중갑이 가장 낮다 */ b.mdf = _R((2 + L * { ht: .22, lt: .45, cl: .72 }[c]) * f); put_(`${pre}${c}${i}`, n, s, b, ico, L, { ac: c });
});
/* 장신구: 이름|아이콘|레벨|능력 또는 특기 */
`구리 반지|ring|1|atk2 def1
은가락지|diamond-ring|1|int2 mp4
행운의 네잎클로버|clover|1|luk6
만 보 걷기 만보계|stopwatch|2|agi3
복주머니|swap-bag|2|luk5 hp10
호두 염주|prayer-beads|3|int3 def2
말굽 장식|horseshoe|3|agi4
강철 팔찌|bracer|4|def4
쇠고리 허리띠|belt|4|hp28
붉은 산호 귀걸이|drop-earrings|5|atk4
푸른 옥 목걸이|emerald-necklace|5|int4 mp6
고양이 방울|ringing-bell|5|agi4 luk4
권투 장갑|gauntlet|6|atk5 hp12
학자의 안경|spectacles|6|int6
등산화|walking-boot|7|agi5 hp20
불의 반지|fire-ring|8|atk6 int3
얼음의 반지|frozen-ring|8|int6 def3
별 브로치|star-medal|9|luk8 agi3
거북 등딱지|turtle-shell|9|def8
늑대 이빨|fangs|10|atk6 agi4
곰발 장갑|bear-head|10|hp60 atk3
마력의 구슬|concentration-orb|11|int7 mp12
질주의 신|tabi-boot|12|mov1 agi4
사냥꾼의 허리띠|belt-buckles|12|atk7 luk5
수호 부적|charm|13|def7 hp40
피의 반지|power-ring|14|atk6|life
명상의 염주|necklace|14|int6|mpr
회복의 풀잎 반지|linked-rings|15|hp50|hpr
번개 고리|lightning-mask|16|atk9 agi5
현무의 비늘|turtle|16|def11 hp40
주작의 깃|feathered-wing|17|int11 agi5
백호의 발톱|tiger-head|17|atk12 luk4
청룡의 여의주|dragon-orb|18|int10 mp25
암살자의 귀걸이|skull-signet|19|agi9|crit
성자의 십자 목걸이|gem-necklace|19|int9 hp40|healer
돌심장|stone-block|20|def9 hp60|tough
바람의 군화|metal-boot|21|mov1 agi9
지휘관의 인장|wax-seal|22|atk7 def7|leader
용의 눈|dragon-spiral|23|atk13 int13
불굴의 허리띠|belt-armor|24|hp120|iron
태양의 목걸이|sun|25|atk16 hp50
달의 목걸이|moon|25|int16 mp30
매의 외눈|eyeball|26|luk12 agi8|crit
황제의 옥대|crown|27|atk10 def10 int10
불사조의 심장|heart-wings|28|hp140|hpr
만년한철 팔찌|bracers|29|def18|tough
시간의 모래시계|hourglass|30|agi14|act2
별의 심장|star-swirl|32|atk15 int15 def10
차원의 고리|portal|34|atk14 int14 mov1`.split('\n').forEach((l, i) => { const [n, ico, L, st, ps] = l.split('|'), b = {}; st.split(' ').forEach(q => { const m = q.match(/([a-z]+)(\d+)/); b[m[1]] = +m[2]; }); put_('r_' + i, n, 'r', b, ico, +L, ps ? { ps } : {}); });
/* 이야기에서만 얻는 물건: 대전 곳곳의 사연이 담긴 고유 장비 [번호, 이름, 칸, 능력, 아이콘, 제한, 사연, 특기] */
[['s1', '떡볶이 할머니의 국자', 'r', { atk: 4, hp: 25, luk: 5 }, 'ladle', '', '용문네거리에서 받은 첫 보답'],
['s2', '도마시장 앞치마', 'a', { def: 9, hp: 45, agi: 3 }, 'clothes', '', '상인들이 한 땀씩 기워 준 앞치마'],
['s3', '보문산성 깃대창', 'r', { atk: 9, def: 6 }, 'flag-objective', '', '산성 꼭대기에 꽂혀 있던 깃대', 'leader'],
['s4', '뿌리공원 족보', 'r', { int: 6, def: 5, luk: 4 }, 'white-book', '', '모든 성씨의 첫 장이 적힌 책'],
['s5', '장태산 나무 피리', 'r', { int: 7, agi: 6 }, 'flute', '', '메타세쿼이아 가지로 깎은 피리'],
['s6', '계족산성 돌방패', 'r', { def: 13, hp: 30 }, 'shield', '', '천 년을 버틴 성돌 한 조각', 'shieldwall'],
['s7', '터미널 막차 승차권', 'r', { agi: 8, mov: 1 }, 'ticket', '', '어디로든 한 번은 갈 수 있다'],
['s8', '활주로 고글', 'h', { def: 5, agi: 8, luk: 6 }, 'steampunk-goggles', '', '오산 하늘을 날던 이의 고글'],
['s9', '호두나무 염주', 'r', { hp: 60, mp: 14 }, 'prayer-beads', '', '천안삼거리에서 얻은 염주', 'hpr'],
['s10', '금강철교 리벳', 'r', { def: 9, atk: 9 }, 'gears', '', '대전으로 들어선 날의 증표'],
['s11', '온천수 호리병', 'r', { hp: 90, mp: 20 }, 'round-potion', '', '유성의 뜨거운 물이 식지 않는다', 'hpr'],
['s12', '시제품 1호 장갑', 'r', { atk: 12, int: 12 }, 'mailed-fist', '', '연구소 금고에서 꺼내 준 장갑', 'trick'],
['s13', '대청호 용왕의 비늘갑', 'a', { def: 30, hp: 130, agi: 8 }, 'sea-dragon', '', '호수 바닥에서 떠오른 갑옷', 'tough'],
['s14', '한빛의 조각', 'r', { int: 15, atk: 10, mp: 25 }, 'crystal-shine', '', '탑 꼭대기에서 떨어진 빛', 'mpr'],
['s15', '식장산 호랑이 발톱', 'r', { atk: 16, agi: 7 }, 'tiger-head', '', '산신령이 두고 간 발톱', 'pierce'],
['s16', '은행동 네온 망토', 'a', { def: 24, agi: 12, luk: 12 }, 'cloak', '', '밤거리의 빛을 짜 넣은 망토', 'evade'],
['s17', '막차 기관사의 시계', 'r', { agi: 15, luk: 10 }, 'stopwatch', '', '멈춘 적 없는 회중시계', 'chase'],
['s18', '분노를 식힌 쇳물 반지', 'r', { atk: 20, hp: 80 }, 'fire-ring', '', '불의 군단장이 남긴 반지', 'power'],
['s19', '제빵왕의 조리모', 'h', { def: 16, hp: 160, luk: 14 }, 'chef-toque', '', '은행동 빵집을 지킨 상', 'medic'],
['s20', '얼지 않는 온천석', 'r', { int: 20, mp: 40 }, 'fire-gem', '', '얼음 군단장이 깨어나며 두고 간 돌', 'mpr'],
['s21', '연합의 깃발 망토', 'a', { def: 34, atk: 9, int: 9, hp: 120 }, 'cape', '', '세 나라와 시민의 이름을 수놓았다', 'leader'],
['s22', '귀환자의 나침반', 'r', { atk: 16, def: 12, int: 16, mov: 1 }, 'compass', '', '언제나 집을 가리킨다', 'crit']
].forEach(([id, n, s, b, ico, k, d, ps]) => IT[id] = { id, n, s, b, cost: 0, ico, k, u: 1, d, ps });
/* 붙는 능력: 앞에 붙는 이름, 능력(레벨에 따라 커짐), 특기는 높은 등급에만 */
const AFX = [['날카로운', { atk: 1 }], ['단단한', { def: .9 }], ['슬기로운', { int: 1 }], ['재빠른', { agi: .8 }], ['행운의', { luk: 1 }], ['튼튼한', { hp: 6 }], ['맑은', { mp: 2 }], ['맹렬한', { atk: .7, agi: .5 }], ['수호하는', { def: .5, hp: 3.5 }], ['별빛 어린', { int: .7, mp: 1.2 }], ['균형 잡힌', { atk: .4, def: .4, int: .4 }], ['용맹한', { atk: .7, hp: 3 }],
  ['필살의', { luk: .6 }, 'crit', 3], ['흡혈의', { atk: .4 }, 'life', 4], ['재생의', { hp: 3 }, 'hpr', 3], ['명상의', { mp: 1.5 }, 'mpr', 3], ['꿰뚫는', { atk: .5 }, 'pierce', 3], ['철벽의', { def: .6 }, 'tough', 4], ['잔상의', { agi: .6 }, 'evade', 4], ['질풍의', { agi: .5 }, 'swift', 5], ['연격의', { agi: .6 }, 'chase', 4], ['불굴의', { hp: 3 }, 'iron', 4], ['항마의', { mdf: 1.3 }], ['부적 두른', { mdf: .8, hp: 3 }]];
/* 예전 장비도 같은 규칙으로: 등급을 매기고, 병종 전용 +20% 는 기본 능력에 합친다 */
{ const Q = { w1: 0, a1: 0, w2: 1, w4: 1, w6: 1, w8: 1, w10: 1, w12: 1, w13: 1, w14: 1, a2: 1, r1: 1, r5: 2, r4: 2, r6: 2, a5: 2, w3: 2, w5: 2, w7: 2, w9: 2, w11: 2, w15: 2, a3: 2, r2: 3, r3: 3, a4: 3, a6: 3 }, AC = { a3: 'ht', a4: 'ht', a5: 'cl', a6: 'cl', q10: 'lt', q11: 'ht', q12: 'cl' };
  for (const id in IT) { const I = IT[id]; if (I.g || /^s\d/.test(id)) continue; I.q = I.u && !I.rare ? 5 : I.rare ? (I.rare >= 20 ? 5 : I.rare >= 12 ? 4 : 3) : Q[id] || 0; if (AC[id]) I.ac = AC[id]; if (I.k) for (const b in I.b) if (b !== 'mov') I.b[b] = Math.round(I.b[b] * 1.2); I.lv = I.rare || Math.max(1, Math.round(Math.pow((I.cost || 9000) / 60, .62))); } for (const id in IT) if (/^s\d/.test(id)) { IT[id].q = 5; IT[id].lv = 12; } }
/* ───── 물건 하나 다루기 ───── */
const qOf = i => i.q ?? IT[i.id].q ?? 0, gcol = i => IT[i.id].u && !IT[i.id].rare ? '#ffd84a' : GRADE[qOf(i)][1], gname = i => IT[i.id].u && !IT[i.id].rare ? '고유' : GRADE[qOf(i)][0];
const iname = i => (i.leg ? '손때 묻은 ' : '') + ((i.af || []).length ? AFX[i.af[0]][0] + ' ' : '') + IT[i.id].n + (i.lv ? ' +' + i.lv : '');
const iPs = i => [IT[i.id].ps, ...(i.af || []).map(a => AFX[a][2])].filter(Boolean);
const wearT = I => I.s === 'w' ? (I.k ? WKIND[I.k] + ' · ' + KIND[I.k].n : '누구나') : I.ac ? WEAR[I.ac].n + ' · ' + WEAR[I.ac].k.map(k => KIND[k].n).join(' ') : '누구나';
/* 착용할 수 있나. 처음부터 손에 익은 자기 무기는 직업이 바뀌어도 쓴다 */
/* 물려받은 장비는 주인공의 레벨을 따라 깨어난다 */ const legMul = i => i.leg && G && G.chars[G.me] ? clamp((G.chars[G.me].lv + 3) / i.leg, .1, 1) : 1;
const canWear = (c, i, cl) => { const I = IT[i.id], k = CL[cl || c.cl].k, wk = wkOf(cl || c.cl); /* 활잡이는 활만, 활이 아닌 병과는 활을 못 쥔다. 손에 익은 자기 무기도 마찬가지 */ if (I.s === 'w' && I.k && (I.k === 'bow') !== (wk === 'bow')) return false; if (I.own) return I.own === c.id; return !(I.k || I.ac) || Object.values(CH[c.id].eq || {}).includes(i.id) && I.u || (I.k ? I.s === 'r' || I.k === (I.s === 'w' ? wk : k) : WEAR[I.ac].k.includes(k)); };
const icost = i => { const I = IT[i.id]; return I.g ? _R(I.cost * GRADE[qOf(i)][3] / 10) * 10 : I.price || I.cost || 0; };
/* 가게에서 사는 값: 등급이 높을수록 가파르게 비싸진다(일반~신화). 되파는 값, 강화와 제작의 값은 본래 값(icost)을 따른다 */
const SHOPX = [1, 1.1, 1.4, 1.9, 2.6, 3.6, 5], scost = i => _R(icost(i) * SHOPX[qOf(i)] / 10) * 10;
const sellP = i => i.leg ? 0 : Math.round((icost(i) * .18 || 0) * (1 + i.lv * .15));
/* 무작위 장비: lv 이야기 레벨, src 얻는 곳. o.q 최소 등급, o.s 칸 */
function rollQ(src, lv, min = 0) { let r = Math.random() * 100, q = 0; /* 난이도가 높으면 높은 등급 쪽으로 */ if (G && !['market', 'secret'].includes(src)) r += (100 - r) * DIFF[G.diff].luck; for (const p of ODDS[src]) { if (r < p) break; r -= p; q++; } return Math.min(6, Math.max(min, Math.min(q, gradeCap(lv)))); }
function rollGear(lv, src = 'drop', o = {}) {
  const s = o.s || (r => r < .32 ? 'w' : r < .52 ? 'a' : r < .68 ? 'h' : 'r')(Math.random()), L = Object.values(IT).filter(I => I.g && I.s === s && I.lv <= lv + 1 && I.lv >= Math.min(26, lv - 7) && (!o.k || I.k === o.k)), I = L.length ? pick(L) : pick(Object.values(IT).filter(I => I.g && I.s === s && I.lv <= 3)), q = rollQ(src, lv, o.q), n = q >= 6 ? 3 : q >= 4 ? 2 : q >= 2 ? 1 : 0, af = [];
  while (af.length < n) { const a = Math.random() * AFX.length | 0; if (af.includes(a) || (AFX[a][3] || 0) > q || (af.some(b => AFX[b][2]) && AFX[a][2])) continue; af.push(a); } return { id: I.id, lv: 0, q, ...(n ? { af } : {}) };
}
const gainGear = i => { const u = G.uid++; const o = { ...i, u }; G.inv.push(o); return o; };
/* 장비 점수: 자동 장착이 쓰는 값 */
const gscore = (i, k) => { const s = itemStat(i), m = isMage(k) ? { int: 2, atk: .3 } : { atk: 2, int: .2 }; let v = 0; for (const n in s) v += s[n] * ({ ...m, def: 1.5, mdf: 1, hp: .32 / HPX, agi: .9, luk: .6, mp: isMage(k) ? .6 : .2, mov: 26 }[n] || 0); return v + iPs(i).length * 14; };
const wearing = i => G.order.some(id => Object.values(G.chars[id].eq).includes(i.u)), wearer = i => G.order.find(id => Object.values(G.chars[id].eq).includes(i.u));
/* 못 쓰게 된 장비를 벗긴다 (전직 뒤, 예전 기록을 불러올 때) */
/* 새 병과에 맞는 무기로 바꿔 든다. 남는 무기가 없으면 그 부류의 가장 기본 무기를 하나 받는다 */
function refit(c) { const w0 = G.inv.find(z => z.u === c.eq.w); fixGear(c); if (!w0 || c.eq.w) return ''; const k = CL[c.cl].k; let b = G.inv.filter(i => IT[i.id].s === 'w' && canWear(c, i) && !wearing(i)).sort((x, y) => gscore(y, k) - gscore(x, k))[0]; if (!b) { const I = Object.values(IT).filter(I => I.g && I.s === 'w' && I.k === wkOf(c.cl)).sort((x, y) => x.lv - y.lv)[0]; if (I) b = gainGear({ id: I.id, lv: 0, q: 0 }); } if (b) c.eq.w = b.u; return `${josa(IT[w0.id].n, '을', '를')} 벗고 ${b ? josa(IT[b.id].n, '을', '를') + ' 들었다' : '빈손이 되었다'}`; }
function fixGear(c) { for (const q in c.eq) { const i = c.eq[q] && G.inv.find(z => z.u === c.eq[q]); if (c.eq[q] && (!i || !canWear(c, i))) c.eq[q] = 0; } }
/* 남는 장비 가운데 가장 좋은 것으로 */
function autoGear(c) { let n = 0; for (const [q, , s] of SLOTS) { const cur = G.inv.find(i => i.u === c.eq[q]), k = CL[c.cl].k, b = G.inv.filter(i => IT[i.id].s === s && canWear(c, i) && (!wearing(i) || i.u === c.eq[q])).sort((x, y) => gscore(y, k) - gscore(x, k))[0]; if (b && (!cur || gscore(b, k) > gscore(cur, k) + .5)) { c.eq[q] = b.u; n++; } } return n; }
/* 갖춤 효과: 투구와 갑옷의 부류를 맞추면 2갖춤, 무기까지 영웅 등급 이상이면 명장의 차림 */
const SETS = { ht: ['철벽 차림', { def: .07, hp: .04 }], lt: ['질풍 차림', { agi: .08, atk: .04 }], cl: ['현자 차림', { int: .05, def: .04 }] };
function gearSet(c, cl = c.cl, eq = {}) { const g = k => { const u = eq[k] !== undefined ? eq[k] : c.eq[k], i = u && G.inv.find(z => z.u === u); return i && canWear(c, i, cl) ? i : 0; }, h = g('h'), a = g('a'), w = g('w'), o = []; const s = h && a && IT[h.id].ac && IT[h.id].ac === IT[a.id].ac && SETS[IT[h.id].ac]; if (s) o.push({ n: s[0], b: s[1] }); if (h && a && w && [h, a, w].every(i => qOf(i) >= 3)) o.push({ n: '명장의 차림', b: { atk: .05, int: .05, hp: .05 } }); return o; }
/* 강화 옮기기: 같은 칸의 다른 장비가 가진 강화를 한 단계 줄여 이어받는다. 원래 장비는 사라진다 */
const passCost = (a, b) => _R((icost(a) * .1 + b.lv * 120 + 200) / 10) * 10, passL = a => G.inv.filter(b => b !== a && !b.leg && IT[b.id].s === IT[a.id].s && b.lv - 1 > a.lv && !(IT[b.id].u && !IT[b.id].rare)).sort((x, y) => y.lv - x.lv);
