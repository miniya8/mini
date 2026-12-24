/* =========================================================
 * v4.42 스킨별 스킬 연출 + 마지막 한 수
 *  1) 스킬 14종이 스킨마다 다른 이름·다른 모습으로 나옴 (건담 화공 = 위성 포격, 크리스마스 부활 = 선물 상자 …)
 *  2) 외통으로 끝나는 순간: 카메라가 당겨지고 느려지며, 이긴 기물이 스킨 필살기로 궁을 침
 *  그림은 모두 ThemeFX 의 '선·기물 아래' 층에 그려서 판과 기물을 가리지 않음
 *  새 스킨: SK 에 한 줄 추가 (없으면 기본 연출)
 * ========================================================= */
MJ.SkillFX = (function () {
  const F = () => MJ.ThemeFX._fx;
  const ORDER = ['shield', 'freeze', 'revive', 'swap', 'haste', 'teleport', 'purify', 'rally', 'barrier', 'firebomb', 'promote', 'recruit', 'gust', 'rewind'];
  /* c·c2 색 · shape 흩날리는 모양 · emo 그림 글자 · bind 빙결 모양 · fall 화공에서 떨어지는 것 · hit 명중 모양 · n 스킬 이름 10개 · fin 마지막 한 수 이름 · ult 필살기 */
  const SK = {
    warlord: { c: '#ff8a3a', c2: '#ffd36a', shape: 'spark', bind: 'swords', fall: { shape: 'spark', col: '#ff9a3a', n: 12, trail: 1 }, hit: 'explosion', fin: '천하통일의 일격',
      n: ['방패진', '매복 포위', '불사의 맹장', '성동격서', '삼군 돌격령', '축지행군', '군기 정화', '총공격 북소리', '철옹성', '적벽 화공'] },
    gundam: { c: '#4ad8ff', c2: '#ffffff', shape: 'square', bind: 'hex', fall: { beam: 1 }, hit: 'explosion', fin: '라스트 슈팅',
      n: ['빔 실드 전개', '시스템 해킹', '예비기 출격', '합체 위치 교대', '부스터 최대 출력', '워프 드라이브', '나노머신 청소', '양산기 전군 출격', '요새 배리어', '위성 포격'] },
    wuxia: { c: '#6fffd0', c2: '#ffb0c8', shape: 'petal', bind: 'rings', fall: { shape: 'flame', col: '#ff7a3a', n: 5, trail: 1 }, hit: 'inkSplash', fin: '천하제일검',
      n: ['금종조', '점혈', '환골탈태', '이형환위', '경공 연환', '축지법', '해독 운기', '문파 총진군', '팔괘진', '열화장'] },
    bleach: { c: '#7fd0ff', c2: '#ffffff', shape: 'flame', bind: 'chains', fall: { shape: 'crescent', col: '#ff8a3a', n: 3, trail: 1 }, hit: 'crescent', fin: '최후의 해방',
      n: ['영압 방벽', '영자 포박', '혼백 귀환', '순보 교대', '연속 순보', '지옥나비의 문', '혼의 정화', '호정 총출진', '대결계', '염열 참격'] },
    greek: { c: '#fff07a', c2: '#7ad0ff', shape: 'leaf', bind: 'stone', fall: { bolt: 1 }, hit: 'thunder', fin: '신들의 심판',
      n: ['아이기스의 방패', '석화의 눈', '엘리시온의 귀환', '쌍둥이 별', '헤르메스의 신발', '올림포스 계단', '넥타르의 축복', '스파르타 행진', '신전 결계', '제우스의 벼락'] },
    mukbang: { c: '#ffcf4a', c2: '#ff6a3a', shape: 'emoji', emo: ['🍗', '🍜', '🍙', '🥟'], bind: 'ice', fall: { shape: 'emoji', emo: ['🌶️', '🔥'], n: 6, trail: 1 }, hit: 'chomp', fin: '마지막 한 입',
      n: ['냄비 뚜껑 방어', '급속 냉동', '리필 하나요!', '접시 바꾸기', '2배속 먹방', '총알 배달', '소화제 한 병', '곱빼기 행렬', '뷔페 장벽', '불닭 폭탄'] },
    demon: { c: '#b08aff', c2: '#5ab8ff', shape: 'petal', bind: 'chains', fall: { shape: 'flame', col: '#ff5a1a', n: 7, trail: 1 }, hit: 'phoenix', fin: '해가 뜨는 일섬',
      n: ['물의 방패', '등나무 속박', '꺼지지 않는 숨결', '번개 교차', '전집중 호흡', '안개 걸음', '해독의 향', '대원 총집결', '등꽃 결계', '화염의 연격'] },
    jujutsu: { c: '#a35aff', c2: '#ff3a5a', shape: 'smoke', bind: 'domain', fall: { shape: 'glow', col: '#a35aff', n: 1, big: 1, trail: 1 }, hit: 'blackflash', fin: '영역 전개·종막',
      n: ['간이 영역', '주언 · 멈춰라', '반전 술식', '박수 교대', '주력 폭발', '그림자 이동', '저주 제령', '주술사 총출동', '장막', '검은 섬광탄'] },
    soccer2: { c: '#3adf6a', c2: '#ffffff', shape: 'square', bind: 'card', fall: { shape: 'ball', n: 1, big: 1, trail: 1 }, hit: 'goal', fin: '버저비터 결승골',
      n: ['수비벽', '옐로카드', '부상 복귀', '선수 교체', '추가 시간', '스루패스', '응급 스프레이', '전원 공격', '골문 봉쇄', '불꽃 슛'] },
    kof2: { c: '#ff7a2a', c2: '#6a8aff', shape: 'spark', bind: 'rings', fall: { shape: 'flame', col: '#ff6a2a', n: 8, trail: 1 }, hit: 'comboHit', fin: '초필살 · 케이오!',
      n: ['철벽 가드', '잡기 고정', '한 판 더!', '태그 교대', '연속기 캔슬', '순간 백스텝', '기력 회복', '난입 러시', '링 로프 장벽', '초필살 화염권'] },
    base2: { c: '#ffffff', c2: '#ff5a5a', shape: 'dot', bind: 'net', fall: { shape: 'baseball', n: 1, big: 1, trail: 1 }, hit: 'homerun', fin: '9회말 끝내기 홈런',
      n: ['포수 미트', '견제구', '대타 투입', '수비 교대', '도루', '홈 슬라이딩', '로진백', '만루 진루', '펜스 수비', '불꽃 강속구'] },
    hero2: { c: '#ff5ab0', c2: '#ffd86a', shape: 'star', bind: 'ice', fall: { shape: 'star', col: '#ffd86a', n: 6, trail: 1 }, hit: 'comicPow', fin: '히어로 피날레',
      n: ['포스 필드', '얼음 광선', '히어로 재기', '트윈 체인지', '초음속 질주', '텔레포트', '치유의 빛', '사이드킥 총출동', '시티 돔', '메테오 펀치'] },
    doll2: { c: '#ff8ac8', c2: '#fff0f6', shape: 'heart', bind: 'ribbon', fall: { shape: 'heart', col: '#ff5a9a', n: 7, trail: 1 }, hit: 'heartBurst', fin: '세상에서 제일 큰 포옹',
      n: ['폭신 베개 방어', '리본 묶기', '바늘과 실', '인형 바꿔치기', '태엽 감기', '장난감 상자 이동', '꼬옥 안아 주기', '인형 행진', '이불 요새', '하트 폭탄'] },
    dessert: { c: '#ffb0d0', c2: '#7adfff', shape: 'sprinkle', bind: 'ice', fall: { shape: 'emoji', emo: ['🍮', '🍩', '🔥'], n: 5, trail: 1 }, hit: 'cream', fin: '마지막 딸기 한 알',
      n: ['젤리 방어막', '아이스크림 얼리기', '갓 구운 쿠키', '토핑 바꾸기', '슈가 러시', '초콜릿 터널', '민트 향기', '컵케이크 행진', '케이크 성벽', '불타는 크렘 브륄레'] },
    origami: { c: '#ff6a6a', c2: '#6ab8ff', shape: 'paper', bind: 'cranes', fall: { shape: 'crane', col: '#ff7a3a', n: 6, trail: 1 }, hit: 'paperBurst', fin: '천 번째 종이학',
      n: ['접힌 방패', '종이 봉인', '다시 접기', '뒤집어 접기', '종이비행기', '책장 넘기기', '새하얀 종이', '종이배 함대', '병풍 결계', '불붙은 종이학'] },
    steampunk: { c: '#d0a050', c2: '#fff0c8', shape: 'gear', bind: 'gears', fall: { shape: 'dot', col: '#3a2a1a', n: 2, big: 1, trail: 1 }, hit: 'steamBlast', fin: '증기 대포 최후의 한 발',
      n: ['황동 장갑판', '톱니 잠금', '태엽 재가동', '기관 교체', '증기 과부하', '비행선 수송', '증기 세척', '자동인형 행진', '보일러 요새', '증기 대포'] },
    dragons: { c: '#ffb43a', c2: '#4ac8ff', shape: 'flame', bind: 'ice', fall: { shape: 'flame', col: '#ff5a1a', n: 9, trail: 1 }, hit: 'fireBreath', ult: 'dragonUlt', fin: '일곱 용의 최후의 숨결',
      n: ['용의 비늘', '얼음룡의 숨결', '용알 부화', '기수 교대', '번개룡의 질주', '바람룡의 비행', '수정룡의 정화', '용기사단 출격', '용의 둥지', '용암 브레스'] },
    magical: { c: '#ff8ac8', c2: '#ffd84a', shape: 'star', bind: 'hex', fall: { shape: 'star', n: 7, trail: 1 }, hit: 'prismHit', ult: 'magicalUlt', fin: '프리즘 하모니 · 매지컬 피날레',
      n: ['프리즘 배리어', '반짝 리본 봉인', '사랑의 부활', '변신 체인지', '페가수스 질주', '별빛 순간이동', '정화의 빛', '수호대 출동', '마법의 성', '하트 폭탄'] },
    joseon: { c: '#ffd84a', c2: '#3a7aff', shape: 'flame', bind: 'chains', fall: { shape: 'flame', col: '#4ac0ff', n: 7, trail: 1 }, hit: 'obangRings', ult: 'joseonUlt', fin: '오방신장 강림 · 천지개벽',
      n: ['태극 방패', '오랏줄 포박', '바리공주의 생명수', '둔갑술', '삼족오 비상', '도깨비 축지법', '무녀의 정화굿', '영웅들의 행진', '단군의 성벽', '해치 화포'] },
    hanbok: { c: '#ffb43a', c2: '#ff9ab8', shape: 'petal', bind: 'chains', fall: { shape: 'petal', col: '#ff9ab8', n: 10, trail: 1 }, hit: 'phoenixSlash', ult: 'hanbokUlt', fin: '보름달 강강술래 · 봉황의 춤',
      n: ['열두 폭 병풍', '오색 매듭 묶기', '감로수 부활', '옷고름 바꿔치기', '버선발 질주', '구름 가마', '정화수 치성', '선녀들의 행렬', '기와 궁궐', '청사초롱 불꽃'] },
    meteor: { c: '#ffd890', c2: '#9cc8f0', shape: 'paper', bind: 'chains', fall: { shape: 'flame', col: '#ffa03a', n: 7, trail: 1 }, hit: 'crateSmash', ult: 'neighborUlt', fin: '우리 동네 총출동',
      n: ['밀대 막기', '실타래 묶기', '따끈한 국수 한 그릇', '일손 바꾸기', '속달 우편', '지름길 안내', '고서의 지혜', '이웃들의 행진', '피아노 바리케이드', '왕폭죽 점화'] },
    meteorw: { c: '#ff9a2a', c2: '#5ac8ff', shape: 'star', bind: 'stars', fall: { shape: 'glow', col: '#ffb43a', n: 4, big: 1, trail: 1 }, hit: 'cometSpear', ult: 'starfallUlt', fin: '일곱 유성 · 최후의 낙하',
      n: ['유성 갑옷', '붉은 실 봉쇄', '꺼지지 않는 별', '별자리 교대', '번개 질주', '유성 도약', '별잉크 정화', '유성단 출격', '용암 성벽', '유성포 일제사격'] },
    splash: { c: '#6ad4ff', c2: '#ffe08a', shape: 'drop', bind: 'ice', fall: { shape: 'drop', col: '#4ab8ff', n: 10, trail: 1 }, hit: 'tidalCrash', ult: 'splashUlt', fin: '슈퍼 스플래시 · 무지개 대파도',
      n: ['파라솔 방패', '얼음 음료 뿌리기', '인공호흡 부활', '튜브 갈아타기', '제트스키 질주', '워터 슬라이드', '시원한 샤워', '물총 부대 행진', '모래성 쌓기', '물풍선 폭격'] },
    clockwork: { c: '#ffd86a', c2: '#ff9ab8', shape: 'gear', bind: 'rings', fall: { shape: 'gear', col: '#e0b060', n: 9, trail: 1 }, hit: 'midnightChime', ult: 'clockworkUlt', fin: '자정의 종소리 · 영원의 왈츠',
      n: ['황동 방패벽', '태엽 멈춤', '태엽 다시 감기', '인형 바꿔치기', '회전목마 질주', '오르골 순간이동', '윤활유 정화', '장난감 병정 행진', '오르골 성', '깜짝 상자 폭탄'] },
    halloween: { c: '#ff8a1a', c2: '#b46aff', shape: 'emoji', emo: ['🎃', '🦇', '👻'], bind: 'chains', fall: { shape: 'emoji', emo: ['🎃', '🦇'], n: 6, trail: 1 }, hit: 'pumpkinPop', ult: 'hallowUlt', fin: '영원한 밤 · 백귀야행',
      n: ['관 뚜껑 방패', '저주의 봉인', '되살아난 시체', '가면 바꿔치기', '빗자루 질주', '박쥐 순간이동', '성수 정화', '유령 행진', '저주받은 성', '호박 폭탄'] },
    cards: { c: '#ffd86a', c2: '#ff4a5a', shape: 'emoji', emo: ['♠️', '♥️', '♦️', '♣️'], bind: 'cards', fall: { shape: 'emoji', emo: ['🃏', '🔥', '♠️'], n: 6, trail: 1 }, hit: 'cardBurst', ult: 'cardUlt', fin: '마지막 패 · 로열 플러시',
      n: ['카드 방패', '봉인된 패', '버린 패 되살리기', '패 바꿔치기', '연속 뽑기', '소매 속 순간이동', '새 카드 뭉치', '잭의 행진', '카드로 쌓은 성', '불타는 조커'] },
    beasts: { c: '#ffd86a', c2: '#5ab8ff', shape: 'glow', bind: 'ice', fall: { shape: 'flame', col: '#ff5a1a', n: 9, trail: 1 }, hit: 'phoenix', fin: '오방신수 강림',
      n: ['현무의 등껍질', '청룡의 한기', '주작의 재생', '음양 교대', '백호의 질주', '기린의 발걸음', '해태의 심판', '신수 행차', '오방 결계', '주작의 화염'] },
    zodiac: { c: '#bfe0ff', c2: '#ffe9a0', shape: 'star', bind: 'stars', fall: { shape: 'glow', col: '#ffb060', n: 3, big: 1, trail: 1 }, hit: 'explosion', ult: 'zodiacFin', fin: '별자리의 종장',
      n: ['별의 장막', '겨울 별자리', '별의 부활', '쌍성 교차', '유성 질주', '은하수 건너기', '달빛 정화', '별무리 행진', '북두칠성진', '운석 낙하'] },
    paladin: { c: '#ffe08a', c2: '#ffffff', shape: 'feather', bind: 'chains', fall: { sword: 1 }, hit: 'phoenix', ult: 'paladinFin', fin: '최후의 심판',
      n: ['성스러운 방패', '심판의 사슬', '기적의 부활', '성도의 맹세', '천사의 날개', '빛의 문', '정화의 기도', '십자군 행진', '대성당 결계', '심판의 불꽃'] },
    xmas: { c: '#ff5a6a', c2: '#5adf8a', shape: 'emoji', emo: ['🎁', '🔔', '⭐', '🍬'], bind: 'ice', fall: { shape: 'emoji', emo: ['🪵', '🔥', '🎄'], n: 5, trail: 1 }, hit: 'explosion', ult: 'xmasFin', fin: '산타의 마지막 선물',
      n: ['스노글로브', '꽁꽁 눈사람', '선물 상자 부활', '선물 교환', '썰매 질주', '굴뚝 이동', '성탄 종소리', '꼬마 요정 행진', '눈 요새', '불타는 장작'] },
  };
  /* v4.59 새 스킬 4종의 스킨별 이름: 승급 · 원군 · 장풍 · 시간 역행 */
  const N4 = {'meteor': ['단골 임명', '옆집 사람 부르기', '빗자루 바람', '어제 자 신문'], 'meteorw': ['유성 계승', '새 별의 부름', '충격파 낙하', '별똥별 되감기'], 'hanbok': ['날개옷 하사', '선녀 강림', '부채 바람', '달을 되돌리기'], 'warlord': ['대장군 임명', '지원군 도착', '장판교 호통', '공성계'], 'gundam': ['신형기 환장', '증원 출격', '충격파 캐논', '전투 기록 되감기'], 'wuxia': ['비급 전수', '문하생 입문', '항룡장', '회귀신공'], 'bleach': ['석방 각성', '대원 증원', '영압 폭풍', '시간의 참격'], 'greek': ['영웅의 승격', '용아병 소환', '바람신의 숨결', '크로노스의 모래시계'], 'mukbang': ['특대 사이즈 업', '추가 주문', '거대한 트림', '한 입 무르기'], 'demon': ['주(柱) 승격', '신입 대원', '회오리 숨결', '꿈속으로 되돌리기'], 'jujutsu': ['특급 승격', '식신 소환', '충격 주먹', '시간 저주'], 'soccer2': ['주장 완장', '교체 투입', '파워 슛 압박', '비디오 판독'], 'kof2': ['각성 모드', '난입 파이터', '장풍!', '라운드 리셋'], 'base2': ['4번 타자 승격', '불펜 투입', '강풍 번트', '비디오 재심'], 'hero2': ['사이드킥 졸업', '지원 히어로', '슈퍼 브레스', '시간 되감기 빔'], 'doll2': ['새 옷 갈아입기', '새 인형 친구', '후— 입김', '태엽 거꾸로'], 'dessert': ['토핑 업그레이드', '갓 구운 쿠키 병사', '휘핑 폭풍', '한 입 전으로'], 'origami': ['황금 색종이', '종이 병정 접기', '부채 바람', '도로 펼치기'], 'steampunk': ['장갑 개조', '자동인형 조립', '증기 분사', '시계 역회전'], 'dragons': ['용기사 서임', '새끼용 부화', '용의 날갯짓', '시간룡의 눈'], 'magical': ['마법소녀 각성', '요정 친구 소환', '반짝 바람', '시간의 요술봉'], 'joseon': ['장원 급제', '의병 모집', '풍백의 바람', '서낭당 시간 되돌리기'], 'splash': ['황금 물총 장착', '구조대 호출', '선풍기 바람', '썰물 되돌리기'], 'clockwork': ['태엽 강화', '장난감 병정 조립', '풀무 바람', '시곗바늘 되돌리기'], 'halloween': ['괴물로 변신', '해골 병사 소환', '유령의 한숨', '묘비 되돌리기'], 'cards': ['에이스로 뒤집기', '새 카드 한 장', '카드 폭풍', '패 무르기'], 'beasts': ['영수 각성', '새끼 신수', '백호의 포효', '현무의 시간'], 'zodiac': ['별의 승격', '새 별의 탄생', '태양풍', '천구 역행'], 'paladin': ['기사 서임', '성전군 합류', '천사의 날갯짓', '기적의 되돌림'], 'xmas': ['루돌프 승진', '꼬마 요정 합류', '눈보라', '크리스마스 되감기']};
  Object.keys(N4).forEach(k => { if (SK[k]) SK[k].n = SK[k].n.concat(N4[k]); });
  const DEF = { c: '#ffd36b', c2: '#ffffff', shape: 'spark', bind: 'ice', fall: { shape: 'flame', col: '#ff6a2a', n: 6, trail: 1 }, hit: 'explosion', fin: '마지막 한 수', n: null };
  const kitOf = (L, side, t) => { const ids = [t || 'K', 'K', 'R', 'C', 'P'].map(x => F().skinOf(L, side, x)), id = ids.find(x => SK[x]) || ids[0];   // 왕이 특별 왕이면 그 진영 기물 스킨으로
     return Object.assign({ id }, DEF, SK[id] || {}); };
  /* 배너에 쓸 스킨별 스킬 이름 */
  function title(L, side, id) { const K = kitOf(L, side), i = ORDER.indexOf(id); return K.n && i >= 0 ? K.n[i] : null; }

  let gen = 0;
  const at = (ms, fn) => { const g0 = gen; setTimeout(() => { if (g0 !== gen) return; try { fn(); } catch (e) { console.warn('skillfx', e); } }, ms); };
  const one = (K, o) => { const f = F(); f.P(Object.assign({ shape: K.shape, col: f.pk([K.c, K.c2]), txt: K.emo ? f.pk(K.emo) : undefined, add: ['glow', 'spark', 'flame'].includes(K.shape), rot: f.rnd(0, 7), vr: f.rnd(-4, 4) }, o)); };
  const puff = (K, x, y, cell, n, v) => { const f = F(); for (let i = 0; i < n; i++) { const a = f.rnd(0, 7), s = f.rnd(0.3, 1) * (v || cell * 2.4); one(K, { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 2.2, size: cell * f.rnd(0.06, 0.12), life: f.rnd(0.7, 1.3) }); } };
  const rise = (K, x, y, cell, n) => { const f = F(); for (let i = 0; i < n; i++) one(K, { x: x + f.rnd(-0.45, 0.45) * cell, y: y + f.rnd(0, 0.4) * cell, vy: -f.rnd(0.8, 2.2) * cell, size: cell * f.rnd(0.05, 0.1), life: f.rnd(0.8, 1.4), fadeIn: f.rnd(0, 0.3) }); };
  const ring = (K, x, y, cell, r0, r1, dl, col) => { const f = F(); f.S({ type: 'ring', x, y, r0: cell * r0, r1: cell * r1, col: col || K.c, dur: 0.75, sq: 0.6, t0: f.now() + (dl || 0) }); };
  function guardOf(id) { const f = F(), X = MJ.ThemeFX.EXTRA[id]; return (X && f.GUARD[X.guard]) || { pat: 'hex', col: '#9ab8ff' }; }
  function dome(K, x, y, cell, R, dur) { const f = F(), G = guardOf(K.id); f.S({ type: 'dome', x, y, pat: G.pat, emb: G.emb, col: G.col || K.c, dur: dur || 1.9, add: G.add, R: R || 1 }); }

  /* 묶는 모양 (빙결) */
  const BIND = {
    ice: (K, x, y, cell) => { const f = F(); f.S({ type: 'icebox', x, y, col: '#bfefff', dur: 2 }); for (let i = 0; i < 14; i++) f.P({ x: x + f.rnd(-0.7, 0.7) * cell, y: y - cell * f.rnd(0.2, 1), vy: f.rnd(0.2, 0.7) * cell, shape: 'shard', col: f.pk(['#dff8ff', '#9be8ff']), size: cell * f.rnd(0.04, 0.09), vr: 2, life: 1.2, add: false }); },
    hex: (K, x, y, cell) => { const f = F(); f.S({ type: 'hexgrid', x, y, col: K.c, dur: 1.8 }); f.S({ type: 'reticle', x, y, col: '#ff4a6a', dur: 1.8 }); },
    swords: (K, x, y, cell) => F().S({ type: 'orbit', kind: 'sword', x, y, col: K.c2, n: 8, R: 1.5, spd: 2, conv: true, dur: 1.9 }),
    rings: (K, x, y, cell) => { for (let i = 0; i < 5; i++) ring(K, x, y, cell, 1.7, 0.45, i * 0.18, i % 2 ? K.c2 : K.c); F().S({ type: 'flash', x, y, col: K.c, dur: 0.5, r: 1.4, t0: F().now() + 0.9 }); },
    chains: (K, x, y, cell) => F().S({ type: 'chains', x, y, col: K.c, dur: 2 }),
    stone: (K, x, y, cell) => { const f = F(); f.S({ type: 'rays', x, y, col: '#b8ffb0', dur: 0.9, R: 2 }); f.S({ type: 'cracks', x, y, col: '#e0dcc8', dur: 2, seed: 23 }); f.burst(x, y, 14, { p: { shape: 'chip', col: '#b8b4a4', size: cell * 0.06, ay: 500, add: false }, v0: 60, v1: 180 }); },
    domain: (K, x, y, cell) => F().S({ type: 'domain', x, y, col: K.c, dur: 2 }),
    card: (K, x, y, cell) => { F().S({ type: 'card', x, y, col: '#ffd400', dur: 1.9 }); ring(K, x, y, cell, 0.4, 1.5, 0.4, '#ffd400'); },
    cards: (K, x, y, cell) => { MJ.SkinFX2.cage(x, y); ring(K, x, y, cell, 0.4, 1.5, 0.5, K.c); },   // v4.43 트럼프 카드 봉인
    net: (K, x, y, cell) => { const f = F(); f.S({ type: 'net', x, y, dur: 1.8 }); f.P({ x: x - cell * 3, y, vx: cell * 7, shape: 'baseball', size: cell * 0.13, life: 0.42, add: false, vr: 20 }); },
    ribbon: (K, x, y, cell) => F().S({ type: 'ribbon', x, y, dur: 2 }),
    cranes: (K, x, y, cell) => F().S({ type: 'orbit', kind: 'crane', x, y, n: 8, R: 1.5, spd: 2.4, conv: true, dur: 2 }),
    reticle: (K, x, y, cell) => { const f = F(); f.S({ type: 'reticle', x, y, col: '#ff3a3a', dur: 2 }); for (let i = 0; i < 3; i++) ring(K, x, y, cell, 0.2, 1.7, i * 0.3); },
    gears: (K, x, y, cell) => F().S({ type: 'gears', x, y, dur: 2 }),
    stars: (K, x, y, cell) => F().S({ type: 'orbit', kind: 'orb', pent: true, x, y, cols: ['#bfe0ff', '#ffffff', '#ffe9a0', '#9ab8ff', '#e0c8ff'], n: 5, R: 1.3, spd: 1.2, dur: 2 }),
  };
  /* 떨어지는 공격 (화공) → 0.45초 뒤 명중 */
  function strike(K, rd, x, y, cell, side, L, cap) {
    const f = F(), W = K.fall, T = 0.45, B = f.box(rd);
    f.S({ type: 'reticle', x, y, col: '#ff4a3a', dur: 0.9 });
    if (W.beam) f.S({ type: 'beam', x, y, col: K.c, dur: 1.1, w: 1.1, t0: f.now() + 0.3 });
    else if (W.bolt) for (let i = 0; i < 4; i++) f.S({ type: 'bolt', x: x + (i ? f.rnd(-0.6, 0.6) * cell : 0), y, col: '#ffe14a', seed: Math.floor(f.rnd(1, 999)), dur: 0.6, w: i ? 0.07 : 0.2, t0: f.now() + 0.35 + i * 0.06 });
    else if (W.sword) for (let i = 0; i < 7; i++) f.S({ type: 'sword', x: x + (i - 3) * cell * 0.22, y: y + cell * 0.2, ang: (i - 3) * 0.07, col: i % 2 ? '#ffffff' : K.c, dur: 1.4, t0: f.now() + i * 0.04 });
    else for (let i = 0; i < W.n; i++) {
      const dl = i * 0.05, ex = x + (W.n > 1 ? f.rnd(-0.4, 0.4) * cell : 0), ey = y + (W.n > 1 ? f.rnd(-0.2, 0.3) * cell : 0), sx = ex - cell * f.rnd(1.6, 2.8), sy = ey - cell * f.rnd(3, 4.4);
      at(dl * 1000, () => {
        f.P({ x: sx, y: sy, vx: (ex - sx) / T, vy: (ey - sy) / T, shape: W.shape, col: W.col || K.c, txt: W.emo ? f.pk(W.emo) : undefined, size: cell * (W.big ? 0.26 : 0.16), life: T, fadeIn: 0, rot: W.rot || 0, vr: W.rot ? 0 : 8, add: ['flame', 'glow', 'spark'].includes(W.shape) });
        if (W.trail) for (let k = 0; k < 7; k++) at(k * 60, () => f.P({ x: sx + (ex - sx) * k / 7, y: sy + (ey - sy) * k / 7, shape: 'flame', col: '#ff8a3a', size: cell * 0.09, life: 0.4 }));
      });
    }
    at(T * 1000, () => {
      (f.HIT[K.hit] || f.HIT.explosion)(x, y, K.c, cell, {});
      f.S({ type: 'flash', x, y, col: '#ff8a3a', dur: 0.5, r: 1.8 }); f.S({ type: 'cracks', x, y, dur: 1.2, seed: 31 });
      for (let i = 0; i < 10; i++) f.P({ x: x + f.rnd(-0.35, 0.35) * cell, y: y + f.rnd(0, 0.3) * cell, vy: -f.rnd(0.6, 1.8) * cell, shape: 'flame', col: '#ff6a2a', size: cell * 0.12, life: f.rnd(0.6, 1.2) });
      rd.shake(9);
      const X = cap && f.xtOf(L, cap.s, cap.t); if (X && f.DIE[X.X.die]) f.DIE[X.X.die](x, y, X.c, cell);
    });
  }

  /* entry = { skill, side, args, data } */
  function cast(rd, entry, L, st) {
    const f = F(), id = entry.skill, side = entry.side, a = entry.args || {}, d = entry.data, cell = rd.cell(), XY = i => rd.toXY(i);
    const pieceT = i => { const p = st.board[i]; return p ? p.t : 'K'; };
    const own = []; for (let i = 0; i < 90; i++) if (st.board[i] && st.board[i].s === side) own.push(i);
    const K = kitOf(L, side);
    switch (id) {
      case 'shield': { const [x, y] = XY(a.idx); dome(K, x, y, cell, 1); for (let i = 0; i < 10; i++) { const q = i / 10 * Math.PI * 2; one(K, { x: x + Math.cos(q) * cell * 1.3, y: y + Math.sin(q) * cell * 1.3, vx: -Math.cos(q) * cell * 0.9, vy: -Math.sin(q) * cell * 0.9, size: cell * 0.08, life: 0.9 }); } break; }
      case 'freeze': { const [x, y] = XY(a.idx); (BIND[K.bind] || BIND.ice)(K, x, y, cell); puff(K, x, y, cell, 8); break; }
      case 'revive': if (d && d.idx != null) { const [x, y] = XY(d.idx), X = f.xtOf(L, side, pieceT(d.idx));
        f.S({ type: 'beam', x, y, col: K.c2, dur: 1.5, w: 0.9 }); for (let i = 0; i < 3; i++) ring(K, x, y, cell, 1.7, 0.3, i * 0.15); rise(K, x, y, cell, 18);
        if (K.id === 'xmas') f.P({ x, y: y - cell * 2.4, vy: cell * 5.2, shape: 'emoji', txt: '🎁', size: cell * 0.3, life: 0.45, add: false, fadeIn: 0 });
        at(480, () => { f.S({ type: 'flash', x, y, col: '#ffffff', dur: 0.5, r: 1.6 }); f.S({ type: 'rays', x, y, col: K.c, dur: 1.2, R: 2 }); puff(K, x, y, cell, 14); const l = X && f.by(X.X.land, pieceT(d.idx)); if (l && f.LAND[l]) f.LAND[l](x, y, X.c, cell, 0); }); } break;
      case 'swap': { const [x1, y1] = XY(a.a), [x2, y2] = XY(a.b); [[x1, y1, x2, y2], [x2, y2, x1, y1]].forEach(([ax, ay, bx, by2], s) => {
        for (let i = 0; i < 14; i++) at(i * 28, () => { const u = i / 13, h = Math.sin(u * Math.PI) * cell * 0.7 * (s ? 1 : -1), len = Math.hypot(bx - ax, by2 - ay) || 1; one(K, { x: ax + (bx - ax) * u - (by2 - ay) / len * h, y: ay + (by2 - ay) * u + (bx - ax) / len * h, size: cell * 0.1, life: 0.7 }); });
        f.S({ type: 'flash', x: ax, y: ay, col: s ? K.c2 : K.c, dur: 0.5, r: 1.3 }); at(430, () => { ring(K, ax, ay, cell, 0.3, 1.4); puff(K, ax, ay, cell, 8); }); }); break; }
      case 'haste': { own.forEach((i, n) => { const [x, y] = XY(i); at(n * 22, () => { for (let k = 0; k < 3; k++) f.P({ x: x + f.rnd(-0.3, 0.3) * cell, y: y + f.rnd(-0.3, 0.3) * cell, vy: -cell * f.rnd(2, 4), shape: 'spark', col: f.pk([K.c, '#ffffff']), size: cell * 0.07, life: 0.4 }); ring(K, x, y, cell, 0.2, 0.7); }); });
        const k = MJ.Rules.findKing(st.board, side); if (k >= 0) { const [x, y] = XY(k); f.S({ type: 'rays', x, y, col: K.c, dur: 1.3, R: 2.6 }); puff(K, x, y, cell, 16); } break; }
      case 'teleport': { const [x1, y1] = XY(a.a), [x2, y2] = XY(a.b), X = f.xtOf(L, side, pieceT(a.b));
        f.S({ type: 'flash', x: x1, y: y1, col: K.c, dur: 0.5, r: 1.4 }); ring(K, x1, y1, cell, 1.2, 0.1); puff(K, x1, y1, cell, 10);
        at(260, () => { f.S({ type: 'beam', x: x2, y: y2, col: K.c, dur: 0.9, w: 0.7 }); ring(K, x2, y2, cell, 0.1, 1.5); puff(K, x2, y2, cell, 12); const l = X && f.by(X.X.land, pieceT(a.b)); if (l && f.LAND[l]) f.LAND[l](x2, y2, X.c, cell, 0); }); break; }
      case 'purify': { const B = f.box(rd), x = (B.x0 + B.x1) / 2, y = (B.y0 + B.y1) / 2; for (let i = 0; i < 3; i++) f.S({ type: 'ring', x, y, r0: cell * 0.5, r1: cell * 7, col: i % 2 ? K.c2 : K.c, dur: 1.4, t0: f.now() + i * 0.2 });
        own.forEach((i, n) => { const [px, py] = XY(i); at(200 + n * 25, () => rise(K, px, py, cell, 3)); }); break; }
      case 'rally': { ((d && d.mv) || []).forEach(([, t], n) => { const [x, y] = XY(t), X = f.xtOf(L, side, 'P'), up = y < XY(t + (side === 'cho' ? 9 : -9 + 0))[1] ? 1 : -1;
        at(n * 110, () => { for (let k = 0; k < 6; k++) one(K, { x: x + f.rnd(-0.3, 0.3) * cell, y: y + up * cell * 0.3, vx: f.rnd(-0.4, 0.4) * cell, vy: up * cell * f.rnd(0.6, 1.6), size: cell * 0.08, life: 0.8 }); ring(K, x, y, cell, 0.2, 1); const l = X && f.by(X.X.land, 'P'); if (l && f.LAND[l]) f.LAND[l](x, y, X.c, cell, 0); }); }); rd.shake(5); break; }
      case 'barrier': { const [x, y] = XY(side === 'han' ? 13 : 76); dome(K, x, y, cell, 1.75, 2.4); at(150, () => dome(K, x, y, cell, 1.45, 2)); for (let i = 0; i < 24; i++) { const q = i / 24 * Math.PI * 2; one(K, { x: x + Math.cos(q) * cell * 1.8, y: y + Math.sin(q) * cell * 1.8, vy: -cell * 0.5, size: cell * 0.09, life: 1.3, fadeIn: i / 24 * 0.4 }); } break; }
      case 'firebomb': { const i = a.idx, [x, y] = XY(i); strike(K, rd, x, y, cell, side, L, d && d.p); break; }
      /* ---- v4.59 새 스킬 4종 ---- */
      case 'promote': { const [x, y] = XY(a.idx), X = f.xtOf(L, side, 'H');   // 빛기둥 속에서 솟아오름
        f.S({ type: 'beam', x, y, col: K.c2, dur: 1.4, w: 0.8 }); rise(K, x, y, cell, 22); for (let i = 0; i < 3; i++) ring(K, x, y, cell, 1.5, 0.3, i * 0.14, i % 2 ? K.c2 : K.c);
        at(420, () => { f.S({ type: 'flash', x, y, col: '#ffffff', dur: 0.5, r: 1.5 }); f.S({ type: 'rays', x, y, col: K.c, dur: 1.3, R: 2.2 }); puff(K, x, y, cell, 16); const l = X && f.by(X.X.land, 'H'); if (l && f.LAND[l]) f.LAND[l](x, y, X.c, cell, 0); }); break; }
      case 'recruit': { const [x, y] = XY(a.idx), X = f.xtOf(L, side, 'P'), up = side === 'cho' ? XY(a.idx + 9)[1] - y : XY(a.idx - 9)[1] - y, dy = Math.sign(up) || 1;   // 자기 진영 뒤에서 달려와 도착
        for (let i = 0; i < 12; i++) at(i * 26, () => { const u = i / 11; one(K, { x: x + f.rnd(-0.12, 0.12) * cell, y: y + dy * cell * 3 * (1 - u), size: cell * 0.09, life: 0.6 }); });
        at(320, () => { ring(K, x, y, cell, 0.2, 1.5); puff(K, x, y, cell, 14); f.S({ type: 'flash', x, y, col: K.c2, dur: 0.4, r: 1.2 }); const l = X && f.by(X.X.land, 'P'); if (l && f.LAND[l]) f.LAND[l](x, y, X.c, cell, 0); rd.shake(4); }); break; }
      case 'gust': if (d) { const [x1, y1] = XY(d.a), [x2, y2] = XY(d.b), dy = Math.sign(y2 - y1) || -1;   // 바람 줄기가 밀어붙임
        for (let i = 0; i < 30; i++) f.P({ x: x1 + f.rnd(-0.7, 0.7) * cell, y: y1 - dy * cell * f.rnd(0.3, 2.4), vy: dy * cell * f.rnd(5, 9), vx: f.rnd(-0.6, 0.6) * cell, shape: i % 3 ? 'spark' : K.shape, txt: K.emo ? f.pk(K.emo) : undefined, col: f.pk(['#ffffff', '#c8f4ff', K.c]), size: cell * f.rnd(0.06, 0.12), life: f.rnd(0.35, 0.6), fadeIn: 0 });
        for (let i = 0; i < 4; i++) at(i * 90, () => ring(K, x1, y1 + dy * cell * 0.4 * i, cell, 0.3, 1.1 + i * 0.12, 0, i % 2 ? '#ffffff' : K.c));
        at(330, () => { f.S({ type: 'cracks', x: x2, y: y2, dur: 1, seed: 11 }); puff(K, x2, y2, cell, 12); rd.shake(6); }); } break;
      case 'rewind': if (d) { const [x1, y1] = XY(d.to), [x2, y2] = XY(d.from);   // 시계가 거꾸로 돌며 왔던 길로 빛이 되돌아감
        f.S({ type: 'shade', col: '#120a2a', a: 0.35, dur: 1.4 }); for (let i = 0; i < 4; i++) ring(K, x1, y1, cell, 2.2, 0.2, i * 0.12, i % 2 ? K.c2 : K.c);
        for (let i = 0; i < 18; i++) { const q = -i / 18 * Math.PI * 4; at(i * 22, () => one(K, { x: x1 + Math.cos(q) * cell * 1.2, y: y1 + Math.sin(q) * cell * 1.2, size: cell * 0.09, life: 0.7 })); }
        for (let i = 0; i < 14; i++) at(260 + i * 28, () => { const u = i / 13; one(K, { x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * u, size: cell * 0.11, life: 0.6 }); });
        at(640, () => { ring(K, x2, y2, cell, 0.2, 1.3); puff(K, x2, y2, cell, 10); if (d.cap) { rise(K, x1, y1, cell, 14); f.S({ type: 'flash', x: x1, y: y1, col: '#ffffff', dur: 0.5, r: 1.4 }); } }); } break;
    }
  }

  /* ================= 마지막 한 수 ================= */
  const FIN = {
    zodiacFin(x, y, c, cell, k) { const f = F(); f.S({ type: 'shade', col: '#02030c', a: 0.6, dur: 2 }); f.S({ type: 'orbit', kind: 'orb', pent: true, x, y, cols: ['#bfe0ff', '#ffffff', '#ffe9a0', '#9ab8ff', '#e0c8ff'], n: 5, R: 2, spd: 2, conv: true, dur: 1.9 }); for (let i = 0; i < 12; i++) f.P({ x: x + cell * f.rnd(1, 5), y: y - cell * f.rnd(2, 6), vx: -cell * 5, vy: cell * 5, shape: 'spark', col: '#e8f4ff', size: cell * 0.16, life: 0.9, fadeIn: f.rnd(0, 0.5) }); f.HIT.explosion(x, y, c, cell, k); },
    paladinFin(x, y, c, cell, k) { const f = F(); f.S({ type: 'shade', a: 0.45, dur: 1.8 }); f.S({ type: 'beam', x, y, col: '#fff2c0', dur: 1.8, w: 1.6 }); for (let i = 0; i < 9; i++) f.S({ type: 'sword', x: x + (i - 4) * cell * 0.4, y: y + cell * (0.3 + 0.2 * Math.abs(i - 4)), ang: (i - 4) * 0.06, col: i === 4 ? '#ffffff' : c, dur: 1.8, t0: f.now() + Math.abs(i - 4) * 0.07 }); f.S({ type: 'rays', x, y, col: '#ffe9a0', dur: 1.8, R: 4, a: 0.5 }); f.burst(x, y, 24, { p: { shape: 'feather', col: '#ffffff', size: cell * 0.12, ay: 40, drag: 1.2, add: false, wob: 8 }, v0: 80, v1: 260, l0: 1.4, l1: 2 }); },
    xmasFin(x, y, c, cell, k) { const f = F(), B = k.B; f.S({ type: 'rays', x, y, col: '#ffe9a0', dur: 1.8, R: 4, a: 0.5 }); for (let i = 0; i < 46; i++) f.P({ x: f.rnd(B.x0, B.x1), y: y - cell * f.rnd(2, 5), vy: f.rnd(1.5, 3.5) * cell, ay: cell * 2, shape: 'emoji', txt: f.pk(['🎁', '🔔', '⭐', '🍬', '❄️', '🎄']), size: cell * 0.16, vr: f.rnd(-4, 4), life: 1.8, add: false }); f.HIT.explosion(x, y, '#ffd86a', cell, k); },
  };
  /* 외통 순간: 이긴 기물이 궁을 치는 장면. 끝나면 done() (안전장치: 7초) */
  function finalBlow(rd, o, done) {
    let fin = false; const end = () => { if (fin) return; fin = true; clearTimeout(tm); done(); };
    const tm = setTimeout(end, 7000), L = o.L, side = o.side, p = o.board[o.from], f = F();
    try {
      if (MJ.Store.get().settings.finalBlow === false || !p || o.king < 0 || !rd.finalStrike) return end();
      const K = kitOf(L, side, p.t), TH = MJ.ThemeFX.THEMES[K.id], cell = rd.cell(), [kx, ky] = rd.toXY(o.king), [ax, ay] = rd.toXY(o.from), B = f.box(rd);
      f.S({ type: 'shade', col: '#04020a', a: 0.4, dur: 2.6 });
      const cx = Math.max(B.x0 + cell * 2, Math.min(B.x1 - cell * 2, kx)), dir = ky < (B.y0 + B.y1) / 2 ? 1 : -1;
      f.say(cx, ky + dir * cell * 1.5, '마지막 한 수!', '#ffe9a0', 0.42, 0.1);
      try { MJ.Audio.play('check', { vol: 0.5, rate: 0.7 }); } catch (e) {}
      rd.finalStrike(o.from, o.king, {
        impact: () => {
          const k = { rd, B, side, fx: ax, fy: ay }, u = FIN[K.ult] || f.ULT[(TH && TH.ult)] || f.ULT.generic;
          try { u(kx, ky, K.id === 'beasts' ? (f.BEAST_COL[p.t] || K.c) : K.c, cell, k); } catch (e) { console.warn('final', e); }
          f.S({ type: 'cracks', x: kx, y: ky, dur: 2, seed: 17 }); puff(K, kx, ky, cell, 26, cell * 4);
          f.S({ type: 'words', x: cx, y: ky + dir * cell * 1.5, text: K.fin, col: K.c, col2: K.c2, k: 0.56, dur: 2.2, t0: f.now() + 0.15, rot: -0.04 });
          try { MJ.Audio.play('slam', { vol: 1, rate: 0.6 }); MJ.Audio.sfx('capture', side, o.voice, K.id, p.t); } catch (e) {}
          try { navigator.vibrate && MJ.Store.get().settings.vibrate && navigator.vibrate([60, 40, 160]); } catch (e) {}
        },
        done: end,
      });
    } catch (e) { console.warn('final', e); end(); }
  }
  function reset() { gen++; }
  return { cast, title, finalBlow, reset, KITS: SK, ORDER };
})();

/* 새 모양 2가지: 얼음 상자 · 사슬 */
(function () {
  const SHP = MJ.ThemeFX._fx.SHP, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  SHP.icebox = function (g, s, e, cell) {
    const u = e / s.dur, k = 1 - Math.pow(1 - cl(e / 0.35, 0, 1), 3), a = u > 0.8 ? (1 - u) / 0.2 : 1, R = cell * 0.85 * k;
    g.save(); g.globalAlpha = a; g.translate(s.x, s.y);
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + 0.2, L = R * (1 + (i * 37 % 5) * 0.09), w = R * 0.3;
      g.save(); g.rotate(an); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(160,230,255,.15)'); gr.addColorStop(1, 'rgba(225,250,255,.9)');
      g.fillStyle = gr; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, cell * 0.025); g.beginPath(); g.moveTo(R * 0.35, -w / 2); g.lineTo(L * 0.85, -w * 0.4); g.lineTo(L * 1.1, 0); g.lineTo(L * 0.85, w * 0.4); g.lineTo(R * 0.35, w / 2); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.6; g.drawImage(MJ.glowSprite(s.col), -R * 1.5, -R * 1.5, R * 3, R * 3); g.restore();
  };
  SHP.chains = function (g, s, e, cell) {
    const u = e / s.dur, k = 1 - Math.pow(1 - cl(e / 0.4, 0, 1), 3), a = u > 0.8 ? (1 - u) / 0.2 : 1;
    g.save(); g.globalAlpha = a; g.translate(s.x, s.y); g.strokeStyle = s.col; g.lineWidth = Math.max(1.5, cell * 0.05); g.shadowColor = s.col; g.shadowBlur = MJ.LITE ? 0 : cell * 0.12;
    for (let c = 0; c < 6; c++) { g.save(); g.rotate(c * Math.PI / 3 + 0.3); const far = cell * 2.1, near = cell * 0.5, n = 8;
      for (let i = 0; i < n; i++) { const d = far - (far - near) * (i / (n - 1)) * 1; if (d < far - (far - near) * k) continue; g.beginPath(); g.ellipse(d + Math.sin(e * 22 + i) * cell * 0.015, 0, cell * 0.13, i % 2 ? cell * 0.07 : cell * 0.025, 0, 0, 7); g.stroke(); } g.restore(); }
    g.beginPath(); g.arc(0, 0, cell * 0.55, 0, 7); g.globalAlpha = a * k; g.stroke(); g.restore();
  };
})();
