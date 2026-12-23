/* ownskills.js — 네 주인공의 전용 무공. 시작한 동네의 이름을 딴 초식 셋, 비기 하나, 오의 하나를 레벨에 따라 저절로 깨닫는다
   스킬 여덟 칸과 따로 쓴다. own:1 은 공격력과 지력 가운데 높은 쪽으로 위력이 정해진다는 뜻 (어떤 직업을 골라도 쓸모가 있게)
   한 줄 = [이름, 아이콘, 스킬 값, 짧은 설명, 유래] */
'use strict';
const OWNLV = [2, 7, 13, 20, 28], OWNRK = ['일초', '이초', '삼초', '비기', '오의'];
const DOJO = {
  semini: { town: '용문동', school: '용문', col: '#5ac8ff', L: [
    ['등용문', 'fish-scales', { tp: 'atk', mp: 8, mul: 1.35, push: 1 }, '물살을 거슬러 뛰어오르며 벤다. 135%, 한 칸 밀친다', '잉어가 용문을 넘으면 용이 된다. 용문동 아이들이 제일 먼저 배우는 옛말'],
    ['의리단심', 'shaking-hands', { tp: 'buff', mp: 15, rng: [0, 0], ar: 2, st: ['atkUp', 2, 1], st2: ['ward', 2, 1] }, '반경 2칸 아군의 공격이 오르고 보호막이 생긴다. 2턴', '밥은 못 사도 등은 맡긴다. 세미니가 곁에 있으면 다들 어깨가 펴진다'],
    ['잠룡출수', 'sea-dragon', { tp: 'aoe', mp: 18, mul: 1.45, rng: [1, 3], line: 3, st: ['slow', 2, 1], fx: 'water2' }, '물속의 용이 직선 3칸을 훑는다. 145%, 느려짐', '유등천 깊은 곳에 잠들어 있던 용이 고개를 든다'],
    ['쌍룡희주', 'linked-rings', { tp: 'atk', mp: 24, mul: .95, hits: 2, noc: 1, crit: 15 }, '두 마리 용이 여의주를 다툰다. 95%로 두 번, 필살 +15%, 반격 불가', '왼손과 오른손이 서로 다른 용이 된다'],
    ['구룡승천', 'dragon-spiral', { tp: 'aoe', mp: 42, mul: 2, rng: [1, 4], ar: 2, st: ['stun', 1, .35], fx: 'water3' }, '아홉 용이 하늘로 오른다. 사거리 4, 반경 2칸 200%, 35% 기절', '용문을 넘은 자만이 부를 수 있는 이름']] },
  honggu: { town: '정림동', school: '정림', col: '#7fe07a', L: [
    ['낙엽비수', 'feather', { tp: 'atk', mp: 7, mul: 1.2, rng: [1, 3], st: ['mark', 2, 1] }, '잎사귀에 숨긴 칼. 사거리 3, 120%, 표적(받는 피해 +20%)', '정림동 숲길에 잎이 지면, 그중 하나는 칼이다'],
    ['바람 소문', 'conversation', { tp: 'buff', foe: 1, mp: 13, rng: [1, 5], ar: 1, st: ['atkDn', 2, .9], st2: ['defDn', 2, .8] }, '십자 범위 적의 귀에 헛소문을 흘린다. 공격과 방어가 떨어진다', '홍구가 한쪽 이어폰을 빼면 누군가의 비밀이 샌다'],
    ['만엽난비', 'laurel-crown', { tp: 'aoe', mp: 17, mul: 1.2, rng: [2, 5], ar: 1, st: ['slow', 2, 1], fx: 'light3' }, '만 장의 잎이 칼바람이 된다. 십자 120%, 느려짐', '가을 정림동을 통째로 불러온다'],
    ['잠든 숲', 'lotus-flower', { tp: 'aoe', mp: 25, mul: 1.05, rng: [1, 5], ar: 2, st: ['root', 1, .7], st2: ['dull', 2, 1], fx: 'nature' }, '땅에서 뿌리가 솟아 묶는다. 반경 2칸 105%, 70% 이동 봉쇄', '숲이 조용할 때가 제일 무서운 법'],
    ['천년림', 'sword-spade', { tp: 'aoe', mp: 42, mul: 1.95, rng: [1, 6], ar: 2, st: ['mark', 2, 1], fx: 'nature' }, '천 년 묵은 나무가 솟는다. 사거리 6, 반경 2칸 195%, 표적', '정림(正林). 바른 숲은 때가 되면 스스로 일어선다']] },
  hadori: { town: '중리동', school: '중리', col: '#ffb05a', L: [
    ['황소 밀치기', 'boar-tusks', { tp: 'atk', mp: 7, mul: 1.3, push: 2 }, '황소처럼 들이받는다. 130%, 두 칸 밀친다', '중리시장 짐수레 백 대를 밀다 보니 생긴 기술'],
    ['골목막이', 'mailed-fist', { tp: 'buff', mp: 11, rng: [0, 0], ar: 1, st: ['defUp', 3, 1], st2: ['thorn', 3, 1] }, '인접한 아군까지 방어가 오르고 받은 피해 25%를 돌려준다. 3턴', '이 골목은 내가 막는다'],
    ['장터 회오리', 'spinning-sword', { tp: 'aoe', mp: 16, mul: 1.4, rng: [0, 0], ar: 1, st: ['atkDn', 2, 1], fx: 'light1' }, '인접한 적을 한꺼번에 휘두른다. 140%, 공격 감소', '장날에 소란을 피우면 이렇게 된다'],
    ['태산압정', 'stone-block', { tp: 'atk', mp: 22, mul: 1.95, noc: 1, st: ['stun', 1, .5] }, '산이 내려앉는 무게. 195%, 50% 기절, 반격 불가', '하도리가 뛰어오르면 일단 도망쳐라'],
    ['중리붕산', 'earth-crack', { tp: 'aoe', mp: 36, mul: 2.05, rng: [0, 0], ar: 2, st: ['stun', 1, .35], st2: ['defDn', 2, 1], fx: 'boom' }, '반경 2칸의 땅을 무너뜨린다. 205%, 35% 기절, 방어 파괴', '시장 골목의 산이 진짜 산을 부른다']] },
  changgwoni: { town: '오산', school: '오산', col: '#ffcf4a', L: [
    ['비조참', 'two-feathers', { tp: 'atk', mp: 7, mul: 1.25, rng: [1, 2], crit: 20 }, '까마귀처럼 날아 벤다. 사거리 2, 125%, 필살 +20%', '오산(烏山)은 까마귀 산이라는 뜻. 창궈니가 제일 좋아하는 이야기'],
    ['세마의 계', 'horse-head', { tp: 'buff', mp: 15, rng: [0, 0], ar: 2, st: ['ward', 2, 1], st2: ['flow', 3, 1] }, '반경 2칸 아군에게 보호막 2턴, 매턴 책략 +8', '독산성에서 쌀로 말을 씻겨 적을 속인 권율 장군의 꾀. 오산 사람은 다 안다'],
    ['흑익질주', 'wing-cloak', { tp: 'aoe', mp: 18, mul: 1.4, rng: [1, 4], line: 4, st: ['atkDn', 2, .8], fx: 'light4' }, '까마귀 떼가 직선 4칸을 덮친다. 140%, 공격 감소', '검은 날개가 지나간 자리엔 깃털만 남는다'],
    ['금오참', 'sun', { tp: 'atk', mp: 24, mul: 1.95, noc: 1, drain: .3 }, '해 속에 사는 금빛 까마귀의 일격. 195%, 피해의 30% 회복, 반격 불가', '해 안에 까마귀가 산다. 고구려 벽화에도 있다'],
    ['삼족오 강림', 'sun-spear', { tp: 'aoe', mp: 42, mul: 1.95, rng: [1, 5], ar: 2, el: 'fire', burn: 1, st: ['defDn', 2, 1], fx: 'boom' }, '세 발 까마귀가 내려앉는다. 사거리 5, 반경 2칸 195%, 불, 방어 파괴', '평생 모은 수집품 가운데 단 하나, 돈으로 살 수 없던 것']] }
};
for (const h in DOJO) DOJO[h].L.forEach(([n, ico, o, d, lore], i) => SK[`own_${h}${i}`] = { n: `${DOJO[h].school} ${OWNRK[i]} · ${n}`, sn: n, ico: ICONS[ico] ? ico : 'scroll-unfurled', ...o, own: i + 1, hero: h, lore, d: `【${DOJO[h].town}】 ${d}` });
/* 이 레벨에 쓸 수 있는 전용 무공 */
const ownSk = (id, lv) => DOJO[id] ? OWNLV.map((l, i) => lv >= l || typeof G !== 'undefined' && G && G.chars[id] && G.chars[id].reb ? `own_${id}${i}` : 0).filter(Boolean) : [];
/* 레벨이 오르며 새로 깨달은 것 */
const ownNew = (id, a, b) => ownSk(id, b).filter(k => !ownSk(id, a).includes(k));
