// 고를 수 있는 장수. hp 체력, atk 공격, def 방어, spd 빠르기, style 무기 갈래, el 속성, unlock 풀리는 조건(끝낸 전장 수)
export const HEROES = {
  semini: { n: '세미니', t: '용문동의 의리', wp: '용문검', style: 'sword', el: 'water', hp: 620, atk: 100, def: 1, spd: 7.4, d: '친구 일이라면 가장 먼저 달려가는 검객. 물의 용을 부르며 두루 고르게 싸운다.', cry: ['오늘은 내가 쏜다!', '의리 빼면 시체지!'], win: '밥은… 네가 사는 거지?' },
  honggu: { n: '홍구', t: '정림동의 바람', wp: '낙엽 쌍비수', style: 'dual', el: 'leaf', hp: 520, atk: 92, def: .9, spd: 8.5, d: '소식통 쌍검사. 가장 빠르고, 낙엽 칼바람으로 적진을 헤집는다.', cry: ['정보대로야.', '돈 되는 싸움만 할게.'], win: '계산 끝. 우리가 이겼네.' },
  hadori: { n: '하도리', t: '중리동의 명궁', wp: '중리 각궁', style: 'bow', el: 'earth', hp: 640, atk: 98, def: 1.05, spd: 7.1, d: '시장 골목을 지키는 장사 궁수. 멀리서 여럿을 꿰뚫고, 산만 한 화살을 떨어뜨린다.', cry: ['힘으로 당기면 되지!', '우리 시장 건들지 마!'], win: '비켜, 다친다니까.' },
  changgwoni: { n: '창궈니', t: '오산의 순례자', wp: '금오 깃부채', style: 'fan', el: 'crow', hp: 500, atk: 104, def: .85, spd: 7.2, d: '삼국지 수집가 책사. 까마귀 떼와 삼족오를 부려 넓게 휩쓴다.', cry: ['책에 다 나와 있어.', '한정판의 품격이지!'], win: '이 장면, 소장 가치 있어.' },
  gwanu: { n: '관우', t: '미염공', wp: '청룡언월도', style: 'glaive', el: 'dragon', hp: 760, atk: 112, def: 1.15, spd: 6.7, unlock: 1, d: '느리지만 한 번 휘두르면 수십 명이 쓰러진다.', cry: ['관 아무개가 여기 있다!', '술이 식기 전에 끝내지.'], win: '의(義)를 따랐을 뿐.' },
  jaun: { n: '조운', t: '상산의 용', wp: '용담창', style: 'spear', el: 'ice', hp: 600, atk: 96, def: 1, spd: 7.9, unlock: 2, d: '번개 같은 창술로 한 줄을 꿰뚫고 돌격한다.', cry: ['상산 조자룡이다!', '길을 열겠습니다.'], win: '모두 무사해서 다행입니다.' },
  choseon: { n: '초선', t: '경국지색', wp: '화접 쌍선', style: 'wfan', el: 'petal', hp: 510, atk: 94, def: .9, spd: 7.9, unlock: 3, d: '꽃부채로 끌어모으고 홀려 묶는다. 협동에서 빛난다.', cry: ['춤이 끝나면 천하가 바뀔 거예요.', '저를 보세요.'], win: '박수는 언제든 환영이에요.' },
  yeopo: { n: '여포', t: '비장', wp: '방천화극', style: 'halberd', el: 'flame', hp: 780, atk: 122, def: 1.1, spd: 7.3, unlock: 5, d: '사람 중의 여포. 모든 것이 크고 세다.', cry: ['나를 막을 자 누구냐!', '시시하군.'], win: '더 센 놈은 없나.' },
};
export const HERO_IDS = Object.keys(HEROES);
// 적장: k 특수 기술 목록(js/data/moves.js 의 BOSS), g 외공(무너뜨려야 할 기)
export const OFFICERS = {
  janggak: { n: '장각', t: '대현량사', style: 'fan', el: 'gold', hp: 5200, atk: 30, g: 34, k: ['storm', 'volley'], cry: '창천이 죽고 황천이 서리라!', die: '황천이… 저물다니…' },
  hwaung: { n: '화웅', t: '관서의 맹장', style: 'axe', el: 'flame', hp: 5600, atk: 34, g: 36, k: ['slam', 'spinner'], cry: '내 도끼 앞에 줄을 서라!', die: '술이… 식기도 전에…' },
  jangnyo: { n: '장료', t: '합비의 귀신', style: 'glaive', el: 'ice', hp: 6400, atk: 36, g: 40, k: ['spinner', 'slam'], cry: '장료가 왔다! 울던 아이도 그칠 것이다!', die: '훌륭한 무예다.' },
  hahudon: { n: '하후돈', t: '외눈의 맹장', style: 'sword', el: 'dark', hp: 6000, atk: 35, g: 38, k: ['slam', 'quake'], cry: '한 눈이면 충분하다!', die: '맹덕… 미안하네.' },
  jeonwi: { n: '전위', t: '악래', style: 'axe', el: 'earth', hp: 6600, atk: 37, g: 42, k: ['quake', 'spinner'], cry: '주공께는 한 발도 못 간다!', die: '주공… 피하십시오…' },
  jojo: { n: '조조', t: '난세의 간웅', style: 'sword', el: 'dark', hp: 7600, atk: 38, g: 46, k: ['dragons', 'storm', 'slam'], cry: '내가 천하를 버릴지언정!', die: '재미있군. 오늘은 물러나지.' },
  jangbi: { n: '장비', t: '만인지적', style: 'spear', el: 'crow', hp: 6200, atk: 36, g: 40, k: ['quake', 'spinner'], cry: '연인 장익덕이다! 덤벼라!', die: '크하하! 한잔하러 가자!' },
  dongtak: { n: '동탁', t: '폭군', style: 'axe', el: 'flame', hp: 8200, atk: 38, g: 50, k: ['quake', 'slam', 'volley'], cry: '이 도시의 빵은 다 내 것이다!', die: '빵을… 두고 갈 순…' },
  yeopo: { n: '여포', t: '비장', style: 'halberd', el: 'flame', hp: 9800, atk: 44, g: 56, k: ['quake', 'spinner', 'dragons'], cry: '나를 막을 자 누구냐!', die: '이 여포가… 물러서다니!' },
  sonchaek: { n: '손책', t: '강동의 소패왕', style: 'dual', el: 'flame', hp: 5800, atk: 34, g: 38, k: ['spinner', 'slam'], cry: '강동의 호랑이가 왔다!', die: '하하, 졌다 졌어!' },
  mawang: { n: '마왕', t: '균열의 주인', style: 'halberd', el: 'dark', hp: 15000, atk: 46, g: 66, k: ['dragons', 'storm', 'quake', 'spinner', 'volley'], cry: '대전의 하늘은 이미 갈라졌다.', die: '빛이… 이 작은 도시에…' },
  munchu: { n: '문추', t: '하북의 창', style: 'spear', el: 'gold', hp: 6000, atk: 35, g: 38, k: ['charge', 'spinner'], cry: '하북의 창맛을 보여 주마!', die: '안량… 나도 간다…' },
  heojeo: { n: '허저', t: '호치', style: 'axe', el: 'earth', hp: 7200, atk: 38, g: 46, k: ['quake', 'slam', 'whirl'], cry: '배고파서 화가 난다! 다 비켜!', die: '배가… 고프다…' },
  juyu: { n: '주유', t: '강동의 대도독', style: 'sword', el: 'flame', hp: 7400, atk: 37, g: 44, k: ['dragons', 'volley', 'blades'], cry: '이 호수를 불바다로 만들어 주마.', die: '하늘은 어찌 나를 내고 또…' },
  samaui: { n: '사마의', t: '때를 기다린 늑대', style: 'fan', el: 'dark', hp: 7600, atk: 38, g: 44, k: ['storm', 'dragons', 'orbs'], cry: '여기까지 오는 것도 내 계산이었다.', die: '아직… 때가 아니었나.' },
  jwaja: { n: '좌자', t: '환술의 신선', style: 'fan', el: 'crow', hp: 7000, atk: 38, g: 40, k: ['storm', 'volley', 'bolts'], cry: '허허, 어느 쪽이 진짜 나일까?', die: '재미있는 꿈이었네.' },
  mawang2: { n: '각성 마왕', t: '균열의 심장', style: 'halberd', el: 'flame', hp: 17000, atk: 48, g: 74, k: ['dragons', 'storm', 'quake', 'spinner', 'slam', 'volley'], cry: '이번에는 이 도시를 통째로 삼키겠다!', die: '이 도시는… 왜 꺼지지 않는가…' },
  // 정예: 거점을 지키고 역습 부대를 이끈다. 적장보다 약하지만 기술을 두 가지씩 쓴다 (생김새는 js/data/looks.js 의 eliteLook)
  e_lance: { elite: 1, n: '창기대장', t: '정예', style: 'spear', el: 'ice', hp: 3600, atk: 21, g: 15, spd: 6.4, k: ['charge', 'sweep'] },
  e_axe: { elite: 1, n: '철퇴거한', t: '정예', style: 'axe', el: 'earth', hp: 4700, atk: 25, g: 20, spd: 5, k: ['crush', 'whirl'] },
  e_dual: { elite: 1, n: '쌍검객', t: '정예', style: 'dual', el: 'leaf', hp: 3000, atk: 19, g: 13, spd: 7.2, k: ['leap', 'blades'] },
  e_bow: { elite: 1, n: '신궁대장', t: '정예', style: 'bow', el: 'gold', hp: 2700, atk: 20, g: 12, spd: 6, k: ['fan3', 'rain'] },
  e_guard: { elite: 1, n: '호위대장', t: '정예', style: 'sword', el: 'water', hp: 4300, atk: 21, g: 22, spd: 5.6, k: ['bash', 'crush'] },
  e_mage: { elite: 1, n: '주술사', t: '정예', style: 'fan', el: 'dark', hp: 2700, atk: 20, g: 12, spd: 5.4, k: ['orbs', 'bolts', 'heal'] },
};
