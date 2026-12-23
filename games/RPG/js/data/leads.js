/* leads.js — 네 주인공: 시작 지역, 함께 시작하는 동료, 성격에서 나온 특기 */
'use strict';
const START = {
  semini: { town: '대전 용문동', pt: '용문동', with: ['ryugaram', 'yunchorong'], node: 'm1', gold: 120, trait: '통 큰 의리', td: '인연이 1.6배 빨리 깊어지고, 인연이 쌓인 동료 곁에서 더 강해진다. 대신 상점 값이 10% 비싸다(늘 덤으로 더 산다)', way: '정으로 사람을 얻는 길', q: '통통한 몸, 텅 빈 지갑, 꽉 찬 의리' },
  honggu: { town: '대전 정림동', pt: '정림동', with: ['seodanbi', 'hanyeoul'], node: 'h1', gold: 900, trait: '알뜰한 소식통', td: '상점 값이 20% 싸고, 전투에서 얻는 금이 20% 늘어난다. 뒤에서 싸우면(사거리 2 이상) 피해 +10%', way: '정보와 계산으로 이기는 길', q: '이어폰 한쪽엔 음악, 한쪽엔 동네 소식' },
  hadori: { town: '대전 중리동', pt: '중리동', with: ['gangnoeul', 'munsaebyeok'], node: 'd1', gold: 400, trait: '타고난 힘', td: '물리 피해 +12%, 받는 피해 -6%. 대신 스킬 책략 소모가 20% 많다(머리 쓰는 건 질색)', way: '힘으로 정면을 여는 길', q: '어머니 반찬가게를 지키는 중리동의 산' },
  changgwoni: { town: '경기도 오산', pt: '오산', with: ['baekseolhwa'], node: 'c1', gold: 4000, trait: '고집 센 큰손', td: '금 획득 +30%, 혼란과 도발에 걸리지 않는다. 대신 전직 비용이 25% 비싸다(최고급만 고집한다)', way: '대전을 향한 긴 여정', q: '삼국지 수집품으로 방 세 칸을 채운 키 큰 순례자' }
};
