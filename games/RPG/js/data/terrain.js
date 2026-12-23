/* terrain.js — 지형, 날씨, 병종 계열과 상성 */
'use strict';
/* mv: 이동비 [보병, 기병, 경보] / d: 방어% / av: 회피% */
const TER = {
  '.': { n: '평지', mv: [1, 1, 1], d: 0, av: 0 }, '-': { n: '길', mv: [1, 1, 1], d: 0, av: 0 }, 'f': { n: '숲', mv: [2, 3, 1], d: 15, av: 15, flam: 1 },
  'm': { n: '산', mv: [3, 9, 2], d: 25, av: 15 }, 'r': { n: '얕은 강', mv: [3, 4, 2], d: -15, av: -10, wet: 1 }, '~': { n: '깊은 물', mv: [99, 99, 99], d: 0, av: 0, wet: 1 },
  '=': { n: '다리', mv: [1, 1, 1], d: 0, av: 0, wet: 1 }, 'w': { n: '성벽', mv: [99, 99, 99], d: 0, av: 0 }, 'g': { n: '성문', mv: [1, 1, 1], d: 30, av: 0, fort: 1 }, 'c': { n: '성내', mv: [1, 1, 1], d: 8, av: 0 },
  'v': { n: '마을', mv: [1, 1, 1], d: 10, av: 5, heal: .15, visit: 1 }, 'h': { n: '병영', mv: [1, 1, 1], d: 22, av: 5, heal: .16 }, 's': { n: '황무지', mv: [1, 2, 1], d: 0, av: 0 }, 'x': { n: '목책', mv: [99, 99, 99], d: 0, av: 0 },
  'k': { n: '갑판', mv: [1, 2, 1], d: 0, av: 0, flam: 1, wet: 1 }, 'a': { n: '제단', mv: [1, 1, 1], d: 30, av: 10, heal: .1 },
  /* 도시 */
  '+': { n: '차도', mv: [1, 1, 1], d: 0, av: 0 }, 'p': { n: '공원', mv: [1, 2, 1], d: 10, av: 8, flam: 1 }, 'B': { n: '아파트', mv: [99, 99, 99], d: 0, av: 0 }, 'S': { n: '상가', mv: [2, 4, 1], d: 25, av: 10 }, 'L': { n: '명소', mv: [99, 99, 99], d: 0, av: 0 },
  'C': { n: '편의점', mv: [1, 1, 1], d: 10, av: 5, heal: .15, visit: 1 }, 'E': { n: '지하철역', mv: [1, 1, 1], d: 25, av: 5, heal: .1 }, 'j': { n: '주차장', mv: [1, 1, 1], d: 5, av: 0 },
  /* 방어 시설. fort: 포위 효과를 막는 요새 · high: 높은 곳(원거리 피해 증가) · cover: 원거리에만 더해지는 방어 · 배치는 js/story/31-forts.js */
  'F': { n: '보루', mv: [1, 2, 1], d: 40, av: 0, heal: .06, fort: 1, tip: '포위당하지 않고 매턴 조금 회복. 보병·창병은 방어가 더 오른다' },
  'W': { n: '망루', mv: [2, 9, 2], d: 25, av: 10, high: .2, tip: '원거리 공격과 계략 피해 +20%' },
  'K': { n: '바리케이드', mv: [2, 4, 2], d: 20, av: 0, cover: 15, tip: '활과 포격에는 방어 +15% 추가. 기병 돌격을 막는다' },
  'R': { n: '고지', mv: [2, 2, 1], d: 12, av: 5, high: .12, tip: '원거리 공격과 계략 피해 +12%' },
  'G': { n: '참호', mv: [2, 4, 1], d: 28, av: 5, cover: 7, tip: '숨어서 버티는 자리. 기병에게는 불리하다' },
  'A': { n: '무기고', mv: [1, 1, 1], d: 15, av: 0, arm: 1, tip: '처음 차지한 부대는 3턴 동안 공격과 필살이 오른다' },
  /* 자연 지형. 배치는 js/story/33-nature.js */
  'O': { n: '옹달샘', mv: [1, 2, 1], d: 5, av: 0, heal: .12, wet: 1, tip: '맑은 샘. 매턴 체력과 병사를 회복한다' },
  'Y': { n: '꽃밭', mv: [1, 1, 1], d: 0, av: 14, flam: 1, tip: '흩날리는 꽃잎이 눈을 가린다. 회피 +14%, 불에 약하다' },
  'Q': { n: '서낭당', mv: [1, 1, 1], d: 20, av: 5, heal: .05, tip: '오색 천을 두른 신목. 방어가 오르고 조금 회복한다' }
};
const WEATHER = { sun: { n: '맑음', ico: 'sun' }, cloud: { n: '흐림', ico: 'sun-cloud' }, rain: { n: '비', ico: 'raining' }, wind: { n: '강풍', ico: 'windy-stripes' }, snow: { n: '눈', ico: 'snowflake-1' }, fog: { n: '안개', ico: 'poison-gas' } };

/* 병종 계열과 상성. beats = 이기는 두 병종. 장수끼리 15% + 병사끼리 15%, 합쳐서 30%를 넘지 않는다 */
const KIND = { foot: { n: '보병', mt: 0, beats: ['spear', 'thief'], ico: 'crossed-swords' }, spear: { n: '창병', mt: 0, beats: ['cav', 'siege'], ico: 'spears' }, cav: { n: '기병', mt: 1, beats: ['foot', 'bow'], ico: 'horse-head' }, bow: { n: '궁병', mt: 0, beats: ['mage', 'dance'], ico: 'pocket-bow' }, mage: { n: '책사', mt: 0, beats: ['siege', 'foot'], ico: 'feather' }, thief: { n: '경보', mt: 2, beats: ['bow', 'mage'], ico: 'hood' }, dance: { n: '무희', mt: 2, beats: ['thief', 'spear'], ico: 'lotus' }, siege: { n: '공병', mt: 0, beats: ['cav', 'dance'], ico: 'catapult' } };

