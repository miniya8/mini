/* 37-errands2.js — 마을 게시판의 새 부탁 70종, 뜻밖의 사정(TWIST), 이어지는 의뢰(CHAIN). 37-errands.js 의 ERR 뒤에 붙는다
   ERR 한 줄의 칸은 37-errands.js 맨 위와 같다. 더해진 칸: l 이 레벨부터 붙는다, wx 날씨, bl 우두머리 후보(인물 번호들), bn 우두머리 이름, m 은 EMAP 번호
   새 부탁을 늘리려면 ERR.push 안에 한 덩어리를 더하면 된다. 순서를 바꾸면 하던 의뢰가 다른 의뢰로 바뀌니 맨 끝에 더할 것 */
'use strict';
const ERR_OLD = ERR.length; /* v29 까지의 30종. 그때 시작한 의뢰(번호가 네 토막)는 이 안에서만 고른다 */
/* 의뢰 지도: 0~5 는 토벌과 함께 쓰는 HMAP, 그 뒤는 의뢰 전용 */
const EMAP = [...HMAP,
  /* 6 */['grass', 'lake', '대청호 둘레길', '대청댐', '19x15 D0,0,5,5 D14,0,5,5 F5,3,3,3 F11,3,3,3 rh8 rv9 P3,10,4,3 F13,10,4,3 V16,13 H2,8'],
  /* 7 */['city', 'hill', '중앙시장 골목', '은행동', '19x15 rh4 rh9 rv6 rv12 S1,1,4,2 S8,1,3,2 S14,1,4,2 S1,6,4,2 S8,6,3,2 S14,6,4,2 C5,11 J13,11,4,2 V2,12'],
  /* 8 */['night', 'hill', '대전역 광장', '대전역', '20x15 rh5 rh6 rv10 A1,1,4,3 A15,1,4,3 S6,1,3,2 S12,1,3,2 J2,8,5,3 P13,8,5,3 E10,11 H18,13'],
  /* 9 */['grass', 'hill', '엑스포 다리 앞', '한빛탑', '19x15 wh6 wh7 rv5 rv13 P1,1,3,3 P8,1,3,3 P15,1,3,3 rh9 P8,10,3,2 V2,12 H16,12'],
  /* 10 */['dry', 'desert', '침산동 폐채석장', '침산동', '18x15 M0,0,4,5 M14,0,4,5 Z5,2,8,4 X6,7,2,1 X10,7,2,1 rh9 rv8 M0,11,3,3 H15,12'],
  /* 11 */['grass', 'cliff', '장태산 메타세쿼이아 길', '장태산', '18x16 F1,1,6,5 F11,1,6,5 F1,8,5,4 F12,8,5,4 rv8 rv9 rh7 V15,13 H2,13'],
  /* 12 */['city', 'hill', '궁동 하숙촌', '충남대', '18x15 rh6 rv4 rv13 A1,1,2,4 A6,1,3,3 A10,1,2,3 A15,1,2,4 S6,8,3,1 S10,8,2,1 P1,8,2,3 C14,8 E3,12'],
  /* 13 */['night', 'lake', '유성 온천 거리', '유성온천', '18x15 rh5 rh10 rv9 S1,2,4,2 S12,2,4,2 S1,7,4,2 S12,7,4,2 P6,7,2,2 P6,2,2,2 V15,12 H3,12'],
  /* 14 */['snow', 'snow', '눈 덮인 세천동', '식장산', '18x15 M0,0,5,4 M13,0,5,4 F3,6,4,3 F11,6,4,3 rv8 rh10 X7,4,1,2 X10,4,1,2 H15,12 V2,12'],
  /* 15 */['sand', 'desert', '갑천 모래톱', '갑천변', '19x15 wv3 wv15 rh7 P6,2,3,2 F10,3,3,2 Z5,9,4,2 X9,5,2,1 rv9 V12,12 H6,12'],
  /* 16 */['void', 'swamp', '지하상가 미로', '지하상가', '18x15 X3,3,3,1 X12,3,3,1 X7,3,1,3 X10,3,1,3 X3,7,2,2 X13,7,2,2 X7,8,4,1 T9,1 H2,12 C15,12'],
  /* 17 */['grass', 'cliff', '계룡산 자락', '계룡산', '19x16 M0,0,6,5 M13,0,6,5 F6,2,2,3 F11,2,2,3 rv9 rh9 F2,11,4,3 F13,11,4,3 T9,1 V16,14 H3,9']];
ERR.push(
  /* ── 찾기 ── */
  { k: 'kimchi', t: ['사라진 김장독', '땅속의 김치'], from: ['banchan', 'v_muk'], g: 'collect', it: '김장독', ico: 'round-potion', d: '묻어 둔 김장독을 모두 찾는다', foe: ['boar', 'wolf'], m: [0, 11, 14], ask: ['작년에 묻은 김장독 자리를 까먹었어요. 멧돼지가 먼저 찾으면 끝장이에요!'], post: ['banchan:smile|삼 년 묵은 것도 나왔어요! 이건 이제 약이에요, 약.'] },
  { k: 'score', t: ['바람에 날린 악보', '마지막 악장'], from: ['seodanbi', 'baekseolhwa'], g: 'collect', it: '악보', ico: 'musical-notes', d: '흩어진 악보를 모두 줍는다', foe: 'TBF', wx: 'wind', m: [9, 12, 7], ask: ['공연이 오늘인데 악보가 다 날아갔어요. 마지막 장만이라도요!'], post: ['seodanbi:smile|한 장은 끝내 못 찾아서, 그 부분은 관객이 불러 줬어요. 그게 제일 좋았어요.'] },
  { k: 'album', t: ['잃어버린 사진첩', '빛바랜 흑백 사진'], from: ['halmae', 'v_yeok'], g: 'collect', it: '사진', ico: 'white-book', d: '흩어진 사진을 모두 찾는다', foe: 'FTP', m: [8, 7, 3], ask: ['대전역에서 찍은 사진이여. 영감 얼굴이 그것뿐이라…'], post: ['halmae:smile|봐, 이 사람이여. 웃는 게 바보 같지? …고마워.'] },
  { k: 'mush', t: ['비 온 뒤 버섯', '송이가 숨은 곳'], from: ['v_dur', 'monk'], g: 'collect', it: '송이버섯', ico: 'spears', d: '버섯을 모두 딴다', foe: ['treant', 'spider', 'boar'], l: 6, wx: 'rain', m: [0, 11, 17], ask: ['오늘 저녁 두루치기에 송이를 넣을 거야. 근데 숲이 좀… 움직여.'], post: ['v_dur|하나는 독버섯이더라. 냄새 맡고 버렸어. 믿어, 삼십 년 했어.'] },
  { k: 'robot', t: ['고장 난 배달 로봇', '삐뽀 부품 찾기'], from: ['prof', 'yunchorong'], g: 'collect', it: '부품', ico: 'gears', d: '흩어진 부품을 모두 찾는다', foe: 'TEF', m: [12, 10, 3], ask: ['배달 로봇이 도적한테 털렸어요. 바퀴랑 눈이랑… 이름표도요.'], post: ['yunchorong:smile|다시 움직여요! 근데 자꾸 저를 따라와요. 귀여우니까 그냥 둘래요.'] },
  { k: 'coin', t: ['옛 엽전 꾸러미', '강바닥의 반짝임'], from: ['sailor', 'baekgu'], g: 'collect', it: '엽전 꾸러미', ico: 'two-coins', d: '엽전 꾸러미를 모두 건진다', foe: 'TFC', m: [15, 2, 6], ask: ['물이 빠지니께 모래톱에 엽전이 보여. 소문이 벌써 퍼졌구먼.'], post: ['sailor|반은 박물관에, 반은 자네들 국밥값이여.'] },
  { k: 'star', t: ['떨어진 별 조각', '유성우가 지난 자리'], from: ['prof', 'jwaja'], g: 'collect', it: '별 조각', ico: 'falling-star', d: '별 조각을 모두 모은다', foe: ['wisp', 'icewisp', 'golem'], l: 9, tod: 'night', m: [17, 10, 1], ask: ['별똥별이 떨어진 곳마다 돌이 일어나 걸어 다녀요!'], post: ['prof:smile|이 조각, 아직 따뜻해요. 우주에서 온 손난로예요.'] },
  { k: 'lunch', t: ['뒤바뀐 도시락', '점심시간 전까지'], from: ['banchan', 'baker'], g: 'collect', it: '도시락', ico: 'rice-cooker', d: '도시락을 모두 되찾는다', foe: 'TFB', m: [7, 12, 8], ask: ['단체 도시락 배달이 엉뚱한 데로 갔어요! 도적들이 벌써 뚜껑을 열고 있대요!'], post: ['banchan|하나는 이미 먹었더라고요. 맛있었대요. …그건 용서할게요.'] },
  { k: 'seedp', t: ['봉황 꽃씨', '마지막 꽃밭'], from: ['ranger1', 'gangnoeul'], g: 'collect', it: '꽃씨', ico: 'flower-emblem', d: '꽃씨를 모두 거둔다', foe: ['bat', 'slime', 'treant'], l: 4, m: [9, 11, 6], ask: ['멸종된 줄 알았던 꽃이 피었어요. 짓밟히기 전에 씨를 받아야 해요.'], post: ['ranger1:smile|내년 봄에는 대전 어디서든 볼 수 있을 거예요.'] },
  { k: 'mask', t: ['도깨비 탈 소동', '웃는 탈, 우는 탈'], from: ['jwaja', 'elder'], g: 'collect', it: '탈', ico: 'double-face-mask', d: '굴러다니는 탈을 모두 거둔다', foe: ['imp', 'wisp', 'bat'], l: 10, tod: 'night', m: [4, 16, 17], ask: ['축제 탈에 장난기가 들었네. 사람 얼굴에 붙기 전에 거두게.'], post: ['jwaja|허허, 하나는 자네 얼굴에 잘 어울리더군. 농담일세.'] },
  /* ── 차지하기 ── */
  { k: 'bell', t: ['산문의 종을 울려라', '새벽 종소리'], from: ['monk', 'stmaster'], g: 'seize', d: '종을 모두 울린다', foe: 'FPM', m: [17, 11, 1], ask: ['산문의 종이 사흘째 울리지 않소. 누군가 줄을 끊은 게요.'], post: ['|종소리가 골짜기를 돌아 마을까지 내려왔다. 다들 잠깐 하던 일을 멈췄다.'] },
  { k: 'signal', t: ['멈춘 신호등', '사거리 되찾기'], from: ['driver', 'kid'], g: 'seize', d: '사거리의 신호를 모두 켠다', foe: 'CFT', m: [3, 7, 8], ask: ['폭주족이 사거리를 다 막았어. 버스가 못 다닌다고!'], post: ['driver:smile|초록불이다! 이렇게 반가운 초록불은 처음이여.'] },
  { k: 'gym', t: ['깃발 꽂기 시합', '땅따먹기 대회'], from: ['hyeonjo', 'sangba'], g: 'seize', d: '깃발을 모두 꽂는다', foe: 'FPBC', fac: ['shu', 'wei', 'wu'], m: [12, 9], ask: ['동네 체육대회인데 상대가 진짜 군인들이야. 이거 맞아?'], post: ['hyeonjo:smile|우승 상품은 휴지 서른 개! 반씩 나누자!'] },
  { k: 'well4', t: ['온천 밸브 잠그기', '끓는 거리'], from: ['v_kal', 'prof'], g: 'seize', d: '밸브를 모두 잠근다', foe: ['slime', 'imp', 'wisp'], l: 5, m: [13], gim: () => [G_strike('온천 증기', 3, 2, { rand: 3, dmg: .12, fx: 'steam' })], ask: ['온천수가 거꾸로 솟아요! 칼국수 삶기엔 좋은데 사람이 못 걸어 다녀!'], post: ['v_kal|이제 딱 좋은 온도네. 다들 발 담그고 가요.'] },
  { k: 'tomb', t: ['식어 버린 제단', '잠들지 못한 왕'], from: ['monk', 'jwaja'], g: 'seize', d: '제단에 모두 향을 피운다', foe: ['skel', 'wisp', 'golem'], l: 8, tod: 'night', m: [17, 4], ask: ['백제 왕의 무덤이 열렸소. 향을 올려 다시 재워 드려야 하오.'], post: ['|향이 다 탔을 때, 땅속에서 긴 숨소리가 한 번 들렸다. 그리고 조용해졌다.'] },
  { k: 'grain', t: ['빼앗긴 방앗간', '떡 하는 날'], from: ['v_muk', 'elder'], g: 'seize', d: '방앗간을 모두 되찾는다', foe: 'FTE', m: [6, 15, 0], ask: ['명절이 코앞인데 방앗간마다 도적이 들어앉았어!'], post: ['v_muk:smile|자, 갓 뽑은 가래떡. 뜨거우니까 후후 불어.'] },
  { k: 'radio', t: ['끊어진 방송탑', '들리나요, 대전'], from: ['seodanbi', 'stmaster'], g: 'seize', d: '중계탑을 모두 켠다', foe: 'BTM', l: 7, m: [1, 10, 14], ask: ['재난 방송이 끊겼어요. 중계탑을 다시 켜면 목소리가 닿을 거예요.'], post: ['seodanbi|“들리나요? 여기는 대전입니다. 우리는 괜찮아요.” …라고 말했어요.'] },
  { k: 'ice4', t: ['얼음 축제 준비', '얼음 등불'], from: ['kid', 'ranger1'], g: 'seize', d: '얼음 등불을 모두 켠다', foe: ['icewisp', 'wolf'], l: 5, m: [5, 14], ask: ['얼음 등불을 켜면 정령들이 자꾸 꺼요! 심술쟁이들!'], post: ['kid:smile|정령 하나가 등불 옆에 앉아 있어요. 따뜻한가 봐요.'] },
  /* ── 데려가기 ── */
  { k: 'bride', t: ['결혼식에 늦은 신랑', '두 시 예식'], from: ['baker', 'hyeonjo'], g: 'escort', vip: 'driver', d: '신랑을 식장까지 데려간다', foe: 'FTC', m: [7, 8, 9], ask: ['오늘 기사님 결혼식이에요! 근데 식장 앞을 도적이 막았어요!'], post: ['driver:smile|늦었는데 신부가 웃어 줬어. 케이크 먹고 가!', '|신부는 부케를 도적 두목에게 던져 버렸다고 한다.'] },
  { k: 'chef', t: ['요리사 모셔 오기', '육수를 지켜라'], from: ['v_dur', 'baekgu'], g: 'escort', vip: 'v_kal', d: '칼국숫집 이모를 모신다', foe: 'TFB', m: [13, 7], ask: ['이모가 삼십 년 된 육수를 들고 오신대. 한 방울도 흘리면 안 돼!'], post: ['v_kal:smile|하나도 안 흘렸지? 자, 한 그릇씩 말아 줄게.'] },
  { k: 'witness', t: ['증인을 지켜라', '법원 가는 길'], from: ['prof', 'baekseolhwa'], g: 'escort', vip: 'banchan', d: '증인을 출구까지 데려간다', foe: 'TTB', l: 5, m: [12, 3, 8], ask: ['사장님이 도적 두목 얼굴을 봤어요. 오늘 증언하시기로 했는데, 저쪽도 알아요.'], post: ['banchan|또박또박 다 말했어요. 손은 좀 떨렸지만.'] },
  { k: 'monkw', t: ['스님의 하산', '백 년 만의 외출'], from: ['jwaja', 'monk'], g: 'escort', vip: 'monk', d: '스님을 산 아래까지 모신다', foe: ['wolf', 'tigerb', 'boar'], l: 8, m: [17, 11, 1], ask: ['그 스님이 산을 내려온다네. 짐승들이 배웅치고는 좀 거칠어.'], post: ['monk:smile|시내에 붕어빵이라는 게 있다 들었소.'] },
  { k: 'fisher', t: ['뱃사공의 마지막 노', '강 건너 불빛'], from: ['sailor', 'ryugaram'], g: 'escort', vip: 'sailor', d: '김씨를 나루까지 데려간다', foe: 'BFP', m: [2, 6, 15], ask: ['노를 두고 왔어. 사십 년 쓴 거여. 가지러 가게 좀 도와줘.'], post: ['sailor:smile|이거 봐, 손때가 반질반질하지. 이제 배 띄울 수 있겠어.'] },
  { k: 'noodle', t: ['가락국수 원정대', '첫차 손님의 아침'], from: ['stmaster', 'v_yeok'], g: 'escort', vip: 'v_yeok', d: '국수 수레를 승강장까지 끌고 간다', foe: 'TFC', m: [8], ask: ['첫차 손님들이 국수를 기다립니다. 수레를 승강장까지 부탁드립니다.'], post: ['v_yeok|기차 떠나기 삼 분 전! 국수는 삼 분이면 충분하지!'] },
  { k: 'refugee', t: ['터널 속의 사람들', '손을 잡고'], from: ['stmaster', 'ryugaram'], g: 'escort', vip: 'stmaster', d: '역장을 따라 터널을 빠져나간다', foe: ['skel', 'bat', 'spider'], l: 7, m: [4, 16], gim: () => [{ k: 'dark', r: 4 }], ask: ['역장님이 손전등을 들고 앞장서신대요. 뒤에 사람이 스무 명이에요.'], post: ['stmaster|스물하나였습니다. 터널 안에서 고양이 한 마리가 따라왔거든요.'] },
  /* ── 자리 지키기 ── */
  { k: 'bakery', t: ['빵 굽는 새벽', '오븐을 지켜라'], from: ['baker'], g: 'base', d: '빵집을 지킨다', foe: 'TFF', tod: 'dawn', m: [7, 3, 12], ask: ['새벽 네 시 반죽은 기다려 주지 않아요! 다 구워질 때까지만 막아 주세요!'], post: ['baker:smile|첫 판은 여러분 거예요. 겉은 바삭, 속은 촉촉!'] },
  { k: 'dam', t: ['둑을 지켜라', '물이 차오른다'], from: ['sailor', 'ranger1'], g: 'base', d: '둑을 지킨다', foe: 'EFP', l: 6, wx: 'rain', m: [6, 2], gim: () => [{ k: 'flood', every: 4, max: 2 }], ask: ['저놈들이 둑을 허물려고 해! 터지면 아랫마을이 다 잠겨!'], post: ['sailor|비가 그쳤네. 둑도, 우리도 버텼어.'] },
  { k: 'server', t: ['연구소 전원', '마지막 백업'], from: ['prof', 'yunchorong'], g: 'base', d: '발전기를 지킨다', foe: ['imp', 'golem', 'wisp'], l: 11, m: [12, 10], ask: ['균열 자료를 옮기는 데 시간이 걸려요. 발전기가 꺼지면 다 날아가요!'], post: ['prof:smile|99퍼센트에서 심장이 멎는 줄 알았어요. 백 퍼센트예요!'] },
  { k: 'nursery', t: ['낮잠 시간', '쉿, 아이들이 잔다'], from: ['banchan', 'gangnoeul'], g: 'base', d: '유치원을 지킨다', foe: ['boar', 'warhound', 'wolf'], m: [9, 12], ask: ['아이들이 겨우 잠들었어요. 제발… 조용히 싸워 주세요.'], post: ['kid|다들 하나도 안 깼대요! 저만 깼어요. 다 봤어요. 진짜 멋있었어요.'] },
  { k: 'oldtree', t: ['오백 살 느티나무', '금줄을 두른 나무'], from: ['elder', 'v_muk'], g: 'base', d: '당산나무를 지킨다', foe: 'EFT', m: [0, 6, 11], ask: ['저 나무를 베어 배를 만들겠다는 놈들이 온다네. 오백 년을 산 나무여.'], post: ['|바람이 없는데 가지가 흔들렸다. 잎 하나가 어깨 위에 내려앉았다.'] },
  { k: 'stage', t: ['거리 공연 사수', '마지막 곡까지'], from: ['seodanbi', 'sangba'], g: 'base', d: '무대를 지킨다', foe: 'FTB', tod: 'dusk', m: [8, 13, 7], gim: () => [{ k: 'spot', buff: 'atkUp', n: 2, label: '환호!' }], ask: ['마지막 곡이 남았어요. 관객도 아무도 안 갔고요. 저도 안 갈 거예요.'], post: ['seodanbi:smile|앙코르는 여러분 이름을 넣어서 불렀어요. 들었죠?'] },
  { k: 'hospital', t: ['수술이 끝날 때까지', '불이 켜진 병원'], from: ['ryugaram', 'hwata'], g: 'base', d: '병원을 지킨다', foe: 'FPMC', l: 9, m: [12, 8, 3], ask: ['수술 중이에요. 불이 나가면 안 돼요. 한 번도요.'], post: ['ryugaram:smile|살았어요. 엄지손가락을 들던데요.'] },
  /* ── 버티기 ── */
  { k: 'lastbus', t: ['막차를 기다리며', '열한 시 사십 분'], from: ['driver', 'kid'], g: 'survive', d: '막차가 올 때까지 버틴다', foe: 'TFT', tod: 'night', m: [8, 13, 7], ask: ['막차가 늦어진대요. 정류장에 사람이 이렇게 많은데…'], post: ['driver|자, 다들 타! 오늘은 요금 안 받아!'] },
  { k: 'siege', t: ['고립된 산장', '장작이 다 떨어지기 전'], from: ['ranger1', 'gangnoeul'], g: 'survive', d: '구조대가 올 때까지 버틴다', foe: ['wolf', 'icewisp', 'bat'], m: [14, 5], ask: ['눈 때문에 길이 끊겼어요. 늑대가 창문까지 왔고요.'], post: ['|헬기 소리가 들리자 늑대들이 고개를 들었다가, 천천히 숲으로 돌아갔다.'] },
  { k: 'decoy', t: ['일부러 시끄럽게', '미끼 작전'], from: ['munsaebyeok', 'gwanpyeong'], g: 'survive', d: '적의 눈을 끌며 버틴다', foe: 'FPCB', l: 6, m: [1, 10, 15], ask: ['…우리가 시끄러우면 저쪽 마을이 조용해져. 북 가져왔어.'], post: ['munsaebyeok|다들 빠져나갔대. …북, 재밌더라.'] },
  { k: 'eclipse', t: ['해가 가려진 날', '어둠이 걷힐 때까지'], from: ['jwaja', 'prof'], g: 'survive', d: '어둠이 걷힐 때까지 버틴다', foe: ['wisp', 'imp', 'skel'], l: 12, m: [16, 17, 4], gim: () => [{ k: 'dark', r: 4 }], ask: ['해가 잠시 눈을 감는다네. 그동안 밤의 것들이 낮을 걸어 다니지.'], post: ['|해의 가장자리가 반지처럼 빛났다. 누군가 박수를 쳤고, 곧 모두가 쳤다.'] },
  { k: 'harvest', t: ['가을걷이의 하루', '비 오기 전에'], from: ['elder', 'gangnoeul'], g: 'survive', d: '추수가 끝날 때까지 버틴다', foe: 'FTC', m: [0, 6, 15], ask: ['오늘 안에 다 베어야 혀. 내일은 비여. 저놈들은 자네들이 좀 맡아 주게.'], post: ['elder:smile|마지막 볏단이여! 새참 먹고 가. 막걸리도 있네.'] },
  /* ── 닫기 ── */
  { k: 'riftm', t: ['시장통의 균열', '삼겹살이 빨려 든다'], from: ['v_dur', 'prof'], g: 'gates', d: '균열을 모두 닫는다', foe: ['slime', 'imp', 'spider'], l: 5, m: [7, 13], ask: ['불판 위에 구멍이 열려서 고기를 다 먹어! 구멍 주제에!'], post: ['v_dur|마지막에 트림하더라. 분하지만 맛은 아는 놈이여.'] },
  { k: 'riftl', t: ['책장 사이의 문', '반납되지 않은 세계'], from: ['baekseolhwa', 'jwaja'], g: 'gates', d: '열린 문을 모두 닫는다', foe: ['wisp', 'skel', 'bat'], l: 8, m: [12, 16], ask: ['책장 사이에 문이 생겼어요. 저쪽에도 도서관이 있던데… 닫아야겠죠.'], post: ['baekseolhwa|닫기 전에 저쪽 사서와 눈이 마주쳤어요. 고개를 숙이길래 저도 숙였어요.'] },
  { k: 'riftf', t: ['얼음 호수의 구멍', '물밑의 별자리'], from: ['sailor', 'ranger1'], g: 'gates', d: '균열을 모두 닫는다', foe: ['icewisp', 'serpent', 'golem'], l: 17, m: [5, 6, 14], ask: ['호수에 구멍이 났는디, 들여다보면 하늘이여. 별이 있어.'], post: ['|마지막 구멍이 닫히기 전, 물고기 한 마리가 별 사이를 헤엄쳐 갔다.'] },
  { k: 'riftg', t: ['운동장의 소용돌이', '체육 시간은 쉽니다'], from: ['kid', 'prof'], g: 'gates', d: '균열을 모두 닫는다', foe: ['imp', 'warhound', 'griffin'], l: 15, m: [9, 12], ask: ['운동장에 구멍이 세 개나 생겼어요! 축구공이 두 개나 들어갔어요!'], post: ['kid:smile|축구공이 돌아왔어요! 근데 누가 바람을 넣어 줬나 봐요. 빵빵해요!'] },
  /* ── 닿기 ── */
  { k: 'exam', t: ['시험장까지 뛰어라', '여덟 시 십 분'], from: ['kid', 'prof'], g: 'reach', d: '주인공이 시험장 문 앞에 닿는다', foe: 'TFB', tod: 'dawn', m: [12, 7], ask: ['수험표를 두고 간 형이 있어요! 이거 갖다줘야 해요, 지금요!'], post: ['|닫히던 교문이 멈췄다. 수험생은 인사도 못 하고 뛰어 들어갔다. 그걸로 충분했다.'] },
  { k: 'torch', t: ['성화 봉송', '꺼지지 않는 불'], from: ['stmaster', 'monk'], g: 'reach', d: '주인공이 성화대에 닿는다', foe: 'CFP', m: [9, 1], ask: ['불씨를 봉송대까지 옮겨 주십시오. 꺼지면 처음부터입니다.'], post: ['|불이 붙자 온 동네가 환해졌다. 손이 조금 데었지만 아무도 말하지 않았다.'] },
  { k: 'antidote', t: ['해독제 한 병', '숨이 남은 동안'], from: ['hwata', 'ryugaram'], g: 'reach', d: '주인공이 오두막에 닿는다', foe: ['spider', 'treant', 'bat'], l: 7, m: [11, 0, 17], ask: ['거미에 물린 나무꾼이 있네. 해가 지면 늦으이.'], post: ['hwata|맥이 돌아왔구먼. 자네 다리가 한 사람을 살렸네.'] },
  { k: 'confess', t: ['고백 대작전', '첫눈 오는 다리'], from: ['sangba', 'yunchorong'], g: 'reach', d: '주인공이 다리 끝에 닿는다', foe: 'FTC', tod: 'dusk', m: [9, 2], ask: ['꽃다발을 다리 끝 그 사람한테 전해 줘. 내가 가면… 넘어질 것 같아.'], post: ['sangba:smile|웃었어? 진짜 웃었어?! …나 지금 뛰어간다!'] },
  { k: 'bomb', t: ['불붙은 도화선', '화약고를 향해'], from: ['yunchorong', 'driver'], g: 'reach', d: '주인공이 도화선에 닿는다', foe: 'EFT', l: 6, m: [10, 3], gim: () => [G_strike('튀는 불똥', 2, 2, { rand: 3, dmg: .12, fx: 'meteor' })], ask: ['도화선에 불이 붙었어요! 길이로 보면… 아, 계산할 시간이 없어요!'], post: ['yunchorong|두 뼘 남았어요. 다음부턴 계산 먼저 할게요.'] },
  { k: 'summit', t: ['해돋이 원정', '정상에서 첫 해를'], from: ['hanyeoul', 'elder'], g: 'reach', d: '주인공이 정상에 닿는다', foe: ['wolf', 'griffin', 'tigerb'], l: 10, tod: 'dawn', m: [17, 1], ask: ['해 뜨기 전에 정상에 가고 싶어. 소원은 거기서 빌어야 하거든.'], post: ['hanyeoul:smile|소원? 안 알려 줘. …너희가 다 들어 있긴 했어.'] },
  /* ── 물리치기 ── */
  { k: 'scalper', t: ['암표상 퇴치', '정가에 팝시다'], from: ['seodanbi', 'stmaster'], g: 'kills', d: '암표상을 쫓아낸다', foe: 'TTF', m: [8, 7], ask: ['표 한 장에 열 배를 받아요. 사는 사람들은 울고 있고요.'], post: ['stmaster:smile|남은 표는 줄 선 순서대로 정가에 드렸습니다.'] },
  { k: 'locust', t: ['박쥐 떼 소동', '배 밭의 하늘'], from: ['gangnoeul', 'ranger1'], g: 'kills', d: '박쥐 떼를 쫓는다', foe: ['bat', 'griffin'], tod: 'dusk', m: [0, 6, 11], ask: ['배가 딱 익었는데 하늘이 까매! 저거 다 박쥐야!'], post: ['gangnoeul:smile|배 하나씩! 껍질째 먹는 게 최고야!'] },
  { k: 'tax', t: ['가짜 세금 징수원', '도장이 틀렸소'], from: ['elder', 'banchan'], g: 'kills', d: '가짜 징수원을 몰아낸다', foe: 'FPC', fac: ['wei', 'dong'], m: [6, 13, 3], ask: ['세금 걷는다고 왔는데 도장 글자가 틀렸어. 「대전」을 「대정」이라고 새겼더라고.'], post: ['elder|걷어 간 걸 다 되찾았네. 진짜 세금은… 뭐, 그건 내야지.'] },
  { k: 'arena', t: ['투기장 예선', '이긴 자가 남는다'], from: ['munsaebyeok', 'ijeon'], g: 'kills', d: '정해진 수를 먼저 쓰러뜨린다', foe: 'FPBCTM', fac: ['qun', 'dong'], l: 5, m: [10, 15], ask: ['…예선이래. 많이 이기는 쪽이 올라가. 단순해서 좋아.'], post: ['munsaebyeok:smile|1등. …상품이 세탁기야. 필요한 사람?'] },
  { k: 'pirates', t: ['갑천 해적단', '바다 없는 해적'], from: ['sailor', 'sangba'], g: 'kills', d: '해적을 물리친다', foe: 'BTF', fac: ['wu'], m: [2, 15, 9], ask: ['대전에 해적이 나타났어. 바다도 없는디. 본인들도 좀 당황한 것 같어.'], post: ['sailor|길을 잃었대. 금강 따라 군산으로 가라고 약도 그려 줬네.'] },
  { k: 'skelm', t: ['뼈들의 행군', '되돌아온 군대'], from: ['monk', 'baekseolhwa'], g: 'kills', d: '행군을 멈춰 세운다', foe: ['skel', 'wisp', 'warhound'], l: 8, tod: 'night', m: [1, 4, 17], ask: ['천 년 전에 진 싸움을 아직 하고 있소. 끝났다고 알려 주시오.'], post: ['|마지막 해골이 창을 땅에 꽂았다. 이듬해 그 자리에서 들꽃이 피었다.'] },
  /* ── 우두머리 ── */
  { k: 'master', t: ['명장의 도전장', '한 수 배우겠소'], from: ['gwanpyeong', 'munsaebyeok'], g: 'boss', d: '도전해 온 장수를 꺾는다', foe: 'FPCB', fac: ['qun'], l: 8, bl: ['jangnyo', 'taesaja', 'seohwang', 'hwangchung', 'gamnyeong', 'wiyeon', 'bangdeok', 'ondal', 'cheokjungyeong', 'janghap'], ask: ['이름난 장수가 비무를 청해 왔습니다. 물러서면 소문이 나겠지요.'], post: ['|상대는 웃으며 무기를 거두었다. “이 도시, 재미있는 곳이군.”'] },
  { k: 'tigerk', t: ['산군의 밤길', '이마에 상처 있는 범'], from: ['elder', 'ranger1'], g: 'boss', d: '산군을 물리친다', foe: ['tigerb', 'wolf', 'boar'], l: 8, bl: ['tigerb'], bn: '애꾸눈 산군', tod: 'night', m: [0, 17, 11], ask: ['애꾸눈 범이여. 삼십 년 전에도 왔었지. 그때 내 나이 쉰이었네.'], post: ['elder|저 놈도 늙었더구먼. 우리 둘 다 이제 산에서 쉬어야지.'] },
  { k: 'golemk', t: ['걸어 다니는 석상', '공원의 주인'], from: ['prof', 'kid'], g: 'boss', d: '거대한 석상을 멈춘다', foe: ['golem', 'icewisp', 'slime'], l: 13, bl: ['golem'], bn: '공원의 석상', m: [9, 10], ask: ['공원 석상이 받침대에서 내려왔어요! 비둘기도 그대로 앉아 있어요!'], post: ['kid|제자리로 돌아갔어요. 근데 자세가 바뀌었어요. 브이 하고 있어요.'] },
  { k: 'serpk', t: ['못 속의 그림자', '낚싯대를 문 것'], from: ['sailor', 'daejini'], g: 'boss', d: '못의 주인을 물리친다', foe: ['serpent', 'slime', 'icewisp'], l: 19, bl: ['serpent'], bn: '못의 주인', wx: 'rain', m: [6, 2], ask: ['월척인 줄 알았는데… 저쪽이 날 낚으려던 거였어!'], post: ['daejini:smile|낚싯대는 돌려받았어. 이빨 자국은 훈장이지!'] },
  { k: 'ogrek', t: ['거인의 점심', '다리 밑의 손님'], from: ['v_dur', 'driver'], g: 'boss', d: '거인을 물리친다', foe: ['ogre', 'boar', 'imp'], l: 13, bl: ['ogre'], bn: '배고픈 거인', m: [7, 2, 10], ask: ['솥째 들고 가서 먹었어! 솥은 돌려줘야 할 거 아냐!'], post: ['v_dur|솥을 닦아서 돌려주더라. …미운 놈은 아니었나 봐.'] },
  { k: 'forger', t: ['가짜 명화 사건', '두 개의 그림'], from: ['baekseolhwa', 'baekgu'], g: 'boss', d: '위조범을 잡는다', foe: 'TMB', l: 4, bn: '위조범', bl: ['iyu', 'gongyung', 'jangeok', 'jeonpung'], m: [12, 8, 13], ask: ['미술관 그림이 두 점이 됐어요. 하나는 물감이 덜 말랐고요.'], post: ['baekseolhwa|가짜도 꽤 잘 그렸더라고요. 자기 그림을 그렸으면 좋았을 텐데.'] },
  { k: 'rival', t: ['골목대장 결정전', '이 구역의 주인'], from: ['hyeonjo', 'sangba'], g: 'boss', d: '옆 동네 대장을 꺾는다', foe: 'FFT', bn: '옆 동네 대장', bl: ['hansu', 'gwaksa', 'eoman', 'handang'], m: [3, 7, 12], ask: ['옆 동네 대장이 우리 평상을 가져갔어! 평상은 선 넘었지!'], post: ['hyeonjo:smile|평상 되찾았다! 수박 썰어, 수박!'] },
  /* ── 여러 우두머리 ── */
  { k: 'three', t: ['세 형제 도적단', '셋이면 하나'], from: ['stmaster', 'driver'], g: 'trio', d: '도적 형제를 모두 잡는다', foe: 'FTB', l: 5, ask: ['셋이 늘 붙어 다닙니다. 하나를 치면 둘이 달려옵니다.'], post: ['|셋은 잡혀 가면서도 서로 네 탓이라고 싸웠다. 우애가 깊었다.'] },
  { k: 'envoy', t: ['세 나라 사신단', '술자리의 내기'], from: ['jwaja', 'elder'], g: 'trio', d: '세 나라 장수를 모두 꺾는다', foe: 'FPCB', fac: ['qun'], l: 9, m: [13, 9, 17], ask: ['세 나라 장수가 술을 마시다 누가 제일 센지로 다투고 있네. 자네가 답을 주게.'], post: ['jwaja:smile|다들 이등이라더군. 일등은 비워 두기로 했다네. 자네 자리로.'] },
  { k: 'judges', t: ['무림 비무 대회', '결승은 셋이 함께'], from: ['munsaebyeok', 'monk'], g: 'trio', d: '결승 상대를 모두 꺾는다', foe: 'FPM', fac: ['qun'], l: 12, m: [10, 17, 1], ask: ['…결승이야. 저쪽이 셋. 관객은 이천 명. 떨리진 않아. 조금.'], post: ['munsaebyeok|트로피가 무거워. 네가 들어. …사진 찍자.'] },
  /* ── 모두 물리치기 ── */
  { k: 'rats', t: ['지하상가의 점액', '미끄러운 월요일'], from: ['baekgu', 'v_yeok'], g: 'all', d: '점액을 모두 치운다', foe: ['slime', 'spider', 'bat'], m: [16, 4], ask: ['가게 앞이 온통 끈적끈적해! 손님이 신발만 두고 갔어!'], post: ['baekgu:smile|바닥이 새것처럼 반짝여. 이거… 세제로 팔면 안 되나?'] },
  { k: 'snowman', t: ['움직이는 눈사람', '눈싸움 한판'], from: ['kid', 'yunchorong'], g: 'all', d: '심술 난 눈의 정령을 녹인다', foe: ['icewisp', 'golem'], l: 9, m: [5, 14], ask: ['눈사람이 먼저 던졌어요! 진짜예요! 돌도 들어 있었어요!'], post: ['kid:smile|화해했어요! 제 목도리를 줬더니 웃었어요. 당근 코로요.'] },
  { k: 'pack', t: ['들개 떼의 겨울', '배고픈 눈빛'], from: ['ryugaram', 'ranger1'], g: 'all', d: '들개 떼를 가라앉힌다', foe: ['warhound', 'wolf'], m: [3, 10, 14], ask: ['버려진 아이들이에요. 다치게는 하지 말아 주세요. 겁만 주면 돼요.'], post: ['ryugaram:smile|세 마리는 새집을 찾았어요. 한 마리는… 제 방에 있어요.'] },
  { k: 'mercs', t: ['품삯 떼인 용병들', '받을 돈이 있다'], from: ['banchan', 'jeongbo'], g: 'all', d: '성난 용병들을 진정시킨다', foe: 'FPCB', fac: ['qun', 'dong'], few: 1, l: 4, ask: ['품삯을 못 받았다고 온 동네를 뒤집고 있어요. 사정은 딱한데 우리도 딱해요!'], post: ['banchan|국밥 한 그릇씩 먹이니까 순해지더라고요. 배가 고팠던 거예요.'] },
  { k: 'ambushq', t: ['고갯길 매복조', '짐꾼들의 하소연'], from: ['driver', 'madae'], g: 'all', d: '매복한 도적을 모두 찾아낸다', foe: 'TBF', l: 3, m: [1, 11, 17], ask: ['고개만 넘으면 짐이 반이 돼. 올라갈 땐 백 개, 내려오면 쉰 개여.'], post: ['driver:smile|백 개 싣고 갔더니 백세 개가 됐어. 도적 짐까지 딸려 왔네.'] },
  /* ── 곁을 지키기 ── */
  { k: 'painter', t: ['그림이 마를 때까지', '노을 화가'], from: ['baekseolhwa', 'sangba'], g: 'protect', vip: 'v_muk', d: '그림 그리는 할머니를 지킨다', foe: 'TFB', tod: 'dusk', m: [6, 9, 2], ask: ['할머니가 일흔에 그림을 시작하셨어요. 오늘 노을이 꼭 필요하시대요.'], post: ['v_muk:smile|다 됐어. 여기 조그맣게 싸우고 있는 게 자네들이야.'] },
  { k: 'telescope', t: ['별 보는 밤', '혜성은 한 번뿐'], from: ['prof', 'kid'], g: 'protect', vip: 'prof', d: '관측하는 한 박사를 지킨다', foe: ['bat', 'wisp', 'imp'], l: 6, tod: 'night', m: [1, 17, 10], ask: ['칠십육 년에 한 번 오는 혜성이에요. 눈을 못 떼겠어요. 뒤를 부탁해요!'], post: ['prof:smile|봤어요! 다음엔 칠십육 년 뒤네요. 그때도 부탁해요.'] },
  { k: 'tasting', t: ['두루치기 경연 대회', '심사위원을 지켜라'], from: ['hyeonjo', 'v_kal'], g: 'protect', vip: 'v_dur', d: '요리하는 사장님을 지킨다', foe: 'FTP', m: [7, 13], ask: ['불 앞을 떠날 수 없대! 근데 경쟁 가게에서 주먹을 보냈어!'], post: ['v_dur|일등이여! 상금은 고기로 받았어. 다 구워!'] },
  { k: 'vet', t: ['다친 그리폰', '날개에 부목을'], from: ['gangnoeul', 'ranger1'], g: 'protect', vip: 'ranger1', d: '치료하는 관리인을 지킨다', foe: 'BTC', l: 10, m: [11, 1], ask: ['밀렵꾼이 그리폰 날개를 쐈어! 치료하는 동안만 막아 줘!'], post: ['ranger1:smile|날았어요! 깃털 하나를 두고 갔네요. 진료비인가 봐요.'] },
  { k: 'wish', t: ['소원을 비는 아이', '탑돌이 백 바퀴'], from: ['monk', 'halmae'], g: 'protect', vip: 'kid', d: '탑을 도는 준호를 지킨다', foe: ['wisp', 'bat', 'skel'], l: 4, tod: 'night', m: [17, 0], ask: ['아이가 백 바퀴를 돌겠다 하오. 아흔 바퀴째인데 헛것들이 몰려왔소.'], post: ['kid|다 돌았어요. 소원이요? 다들 안 다치게 해 달라고 했는데… 벌써 이뤄졌어요.'] }
);

/* ───── 뜻밖의 사정: 의뢰 셋 중 하나쯤에 붙는다. 나쁜 사정일수록 보수가 는다 ─────
   n 이름, ico, d 설명, b 보수에 더하는 몫, good 도움이 되는 사정, ok(E, M) 붙을 수 있나, f(S, R, 적 수) 전장에 하는 일(크기를 늘리기 전의 좌표) */
const TWIST = [
  { n: '짙은 안개', ico: 'poison-gas', d: '네 칸 밖은 보이지 않는다', b: .25, ok: E => !E.gim, f: S => { S.gim.push({ k: 'dark', r: 4 }); } },
  { n: '천둥번개', ico: 'lightning-storm', d: '세 턴마다 벼락이 떨어진다', b: .25, ok: (E, M) => !E.gim && !['void', 'snow'].includes(M[0]), f: S => { S.wx = 'rain'; S.gim.push(G_strike('소나기 벼락', 3, 2, { rand: 3, dmg: .13, fx: 'bolt' })); } },
  { n: '모진 바람', ico: 'windy-stripes', d: '세 턴마다 모두 한 칸씩 밀린다', b: .15, ok: (E, M) => !['void', 'dark'].includes(M[0]), f: (S, R) => { S.wx = 'wind'; S.gim.push({ k: 'gust', every: 3, n: '돌풍', d: R() < .5 ? [0, 1] : [1, 0] }); } },
  { n: '구원병', ico: 'trumpet-flag', d: '넷째 턴에 적이 더 온다', b: .35, ok: E => !['survive', 'reach'].includes(E.g), f: (S, R) => { const w = S.er2; S.rein = [{ turn: 4, en: [[w[0], 0, 2, 2, 'a'], [w[w.length - 1], 0, 15, 2, 'a']], say: ['|북쪽에서 뿔피리 소리가 났다. 적이 더 온다!'] }]; } },
  { n: '서두르는 부탁', ico: 'stopwatch', d: '제한 턴이 있다', b: .3, ok: E => ['collect', 'seize', 'boss', 'all', 'kills', 'gates'].includes(E.g), f: S => { S.limit = 11; } },
  { n: '소수 정예', ico: 'three-friends', d: '한 부대를 덜 데려간다. 적도 적다', b: .3, ok: E => !E.few && E.g !== 'trio', f: S => { S.max -= 1; S.en = S.en.slice(0, Math.max(3, Math.round(S.en.length * .75))); } },
  { n: '소매치기', ico: 'robber-mask', d: '경보가 턴마다 금을 훔친다. 이기면 되찾는다', b: .2, ok: E => !Array.isArray(E.foe), f: S => { S.gim.push({ k: 'steal', g: 10 + S.lv * 4 }); S.en.push(['T', 0, 5, 4, 'h'], ['T', 0, 13, 4, 'h']); } },
  { n: '번지는 불', ico: 'flame', d: '숲에 불이 붙는다', b: .2, ok: (E, M) => ['grass', 'dry'].includes(M[0]) && E.wx !== 'rain', f: S => { if (S.wx === 'rain') S.wx = 'sun'; S.gim.push({ k: 'burn', every: 2, n: 1 }); } },
  { n: '의용병 동행', ico: 'shaking-hands', d: '동네 사람 둘이 함께 싸운다', b: -.1, good: 1, ok: () => 1, f: S => { S.army = [['F', 0, 7, 11, 'a', 0, 'ally'], ['B', 0, 11, 11, 'a', 0, 'ally']]; } },
  { n: '버려진 포대', ico: 'cannon', d: '포대에 올라 행동을 마치면 쏠 수 있다', b: 0, good: 1, ok: E => !E.gim, f: S => { S.gim.push({ k: 'cannon', n: '버려진 포대', pts: [[5, 9], [13, 9]] }); } },
  { n: '옹달샘', ico: 'well', d: '샘에 서면 턴마다 낫는다', b: 0, good: 1, ok: E => !E.gim, f: S => { S.gim.push({ k: 'spring', pts: [[9, 7]] }); } },
  { n: '두둑한 사례', ico: 'coins', d: '의뢰인이 큰돈을 걸었다', b: .7, good: 1, ok: () => 1, f: () => { } }];

/* ───── 이어지는 의뢰: 세 번에 걸쳐 풀리는 이야기. 게시판 맨 위에 붙고, 이겨야 다음이 나온다. 걸음마다 어려워지고 보수가 커진다(37-errands.js 의 CHRK, CHUP) ─────
   w 본편을 이만큼 이긴 뒤부터, s 세 걸음(ERR 한 줄과 같은 칸 + pre 시작 대사) */
const CHAIN = [
  { id: 'cat', n: '고양이 왕국의 비밀', w: 1, s: [
    { t: '방울 달린 고양이', from: 'kid', g: 'collect', it: '방울 발자국', ico: 'paw-print', d: '방울 소리를 따라간다', foe: ['wolf', 'bat'], m: [3], ask: '금방울을 단 고양이가 자꾸 저를 쳐다봐요. 따라오라는 것 같아요!', post: ['|발자국 끝에는 작은 나무 문이 있었다. 고양이만 드나들 크기의.'] },
    { t: '나무 문 너머', from: 'kid', g: 'escort', vip: 'kid', d: '준호를 문까지 데려간다', foe: ['warhound', 'wolf'], m: [7], ask: '문 안에서 저를 불러요. 혼자는 무서워요. 같이 가 줄래요?', post: ['kid:shock|봤어요?! 고양이가 두 발로 서서 절했어요!'] },
    { t: '고양이 왕의 부탁', from: 'kid', g: 'boss', bl: ['tigerb'], bn: '왕을 참칭한 범', d: '가짜 왕을 몰아낸다', foe: ['tigerb', 'warhound', 'wolf'], m: [0], ask: '범이 고양이 왕의 자리를 빼앗았대요. 우리가 도와주면… 은혜를 갚는대요!', post: ['|금방울이 세 번 울렸다. 온 골목의 고양이가 한 번에 “야옹” 하고 답했다.', 'kid:smile|저, 명예 고양이가 됐어요!'] }] },
  { id: 'train', n: '사라진 0시 50분 열차', w: 3, s: [
    { t: '시간표에 없는 열차', from: 'stmaster', g: 'survive', d: '새벽까지 승강장을 지킨다', foe: ['skel', 'wisp'], tod: 'night', m: [8], ask: '밤 0시 50분마다 기적이 들립니다. 그 시각 열차는 반세기 전에 없어졌는데요.', post: ['stmaster:shock|보셨습니까? 창문마다 사람이 서 있었습니다.'] },
    { t: '차장의 수첩', from: 'stmaster', g: 'collect', it: '승차권', ico: 'ticket', d: '흩어진 승차권을 모두 찾는다', foe: ['wisp', 'skel', 'bat'], m: [4], ask: '열차가 지나간 자리에 승차권이 떨어져 있습니다. 날짜가 모두 같은 날이에요.', post: ['v_yeok|…그날 막차였어. 비가 많이 왔지. 국수를 말아 놓고 기다렸는데.'] },
    { t: '종착역까지', from: 'v_yeok', g: 'seize', d: '선로의 등불을 모두 켠다', foe: ['skel', 'wisp', 'spider'], tod: 'night', m: [8], ask: '등불을 켜 주면 찾아올 수 있을 거야. 국수는 내가 말아 놓을게.', post: ['|0시 50분. 열차가 천천히 들어와 문을 열었다. 국수 그릇이 하나씩 비워졌다.', 'v_yeok|잘들 갔어. 이제 진짜로.'] }] },
  { id: 'sword', n: '부러진 검의 주인', w: 5, s: [
    { t: '강에서 건진 칼자루', from: 'sailor', g: 'collect', it: '검 조각', ico: 'shard-sword', d: '검 조각을 모두 건진다', foe: 'TFB', m: [15], ask: '그물에 칼자루가 걸렸어. 손에 쥐니께 누가 자꾸 말을 거는 것 같어.', post: ['|조각을 맞추자 글자가 드러났다. 「지키지 못한 이에게」.'] },
    { t: '대장간의 사흘 밤', from: 'yunchorong', g: 'base', d: '화로를 지킨다', foe: 'FPT', m: [10], ask: '이 검, 다시 붙일 수 있어요. 대신 화로가 식으면 안 돼요. 노리는 사람도 있고요!', post: ['yunchorong:smile|붙었어요! 금 간 자리가 더 단단해졌어요.'] },
    { t: '검이 기다린 사람', from: 'yunchorong', g: 'trio', d: '검을 노리는 자들을 꺾는다', foe: 'FPCB', fac: 'qun', m: [17], ask: '검을 달라는 사람이 셋이나 왔어요. 근데 검이… 싫대요. 울어요.', post: ['|검은 울음을 그쳤다. 빈 칼집에 들어가며, 처음으로 맑은 소리를 냈다.'] }] },
  { id: 'garden', n: '겨울에 피는 꽃', w: 7, s: [
    { t: '언 땅의 새싹', from: 'ranger1', g: 'protect', vip: 'ranger1', d: '새싹을 돌보는 관리인을 지킨다', foe: ['icewisp', 'wolf'], m: [14], ask: '눈 속에서 싹이 났어요. 이 계절엔 있을 수 없는 일이에요.', post: ['ranger1|잎맥이 빛나요. 이 세상 꽃이 아니네요.'] },
    { t: '빛을 먹는 것들', from: 'ranger1', g: 'gates', d: '빛이 새는 틈을 모두 닫는다', foe: ['wisp', 'icewisp', 'imp'], m: [5], ask: '꽃이 빛나는 만큼 틈이 벌어져요. 꽃은 살리고 틈만 닫아야 해요.', post: ['ranger1:smile|살았어요! 봉오리가 맺혔어요!'] },
    { t: '단 하루의 봄', from: 'ranger1', g: 'reach', d: '주인공이 꽃 앞에 닿는다', foe: ['golem', 'icewisp', 'griffin'], m: [14], ask: '오늘 밤 핀대요. 손으로 감싸 줄 사람이 필요해요. 어서요!', post: ['|꽃이 피자 눈밭이 한 시간 동안 봄이 되었다. 사람들은 외투를 벗고 말없이 서 있었다.', 'ranger1:smile|씨앗이 남았어요. 하나 드릴게요.'] }] },
  { id: 'ghostg', n: '장군의 마지막 바둑', w: 9, s: [
    { t: '바둑판이 놓인 무덤', from: 'monk', g: 'kills', d: '무덤가의 병사들을 물리친다', foe: ['skel', 'warhound', 'wisp'], tod: 'night', m: [17], ask: '무덤 앞에 바둑판이 놓였소. 아침마다 흰 돌이 하나씩 늘어나오.', post: ['monk|두던 판이 끝나지 않은 게로군. 상대를 기다리는 게요.'] },
    { t: '흑돌을 찾아서', from: 'elder', g: 'collect', it: '검은 돌', ico: 'plain-circle', d: '검은 바둑돌을 모두 찾는다', foe: 'TFM', m: [6], ask: '우리 집안에 내려오는 말이 있네. 「적장에게 갚을 한 수가 있다」고. 그 돌이 어디 있을 텐데.', post: ['elder|이거였구먼. 할아버지의 할아버지가 못 놓은 돌이.'] },
    { t: '마지막 한 수', from: 'elder', g: 'boss', bl: ['skel'], bn: '바둑 두는 장군', d: '장군과 마주 선다', foe: ['skel', 'wisp', 'golem'], tod: 'night', m: [17], ask: '칼로 묻고 돌로 답하는 양반이라네. 먼저 한 판 붙어 주게. 바둑은 내가 두지.', post: ['|딱. 검은 돌이 놓였다. 장군은 한참 들여다보더니, 투구를 벗고 웃었다.', 'elder:smile|비겼네. 천사백 년 만에.'] }] },
  { id: 'dragon', n: '알에서 나온 것', w: 12, s: [
    { t: '따뜻한 바위', from: 'gangnoeul', g: 'base', d: '알을 지킨다', foe: 'BTC', m: [1], ask: '바위인 줄 알고 앉았는데 따뜻해! 그리고 움직였어! 밀렵꾼이 벌써 냄새를 맡았어!', post: ['gangnoeul:shock|금 갔어! 나온다, 나온다!'] },
    { t: '배고픈 아기', from: 'gangnoeul', g: 'collect', it: '물고기', ico: 'fish-corpse', d: '먹이를 모두 구한다', foe: ['griffin', 'serpent', 'slime'], m: [6], ask: '날개 달린 도마뱀이야. 하루에 물고기 백 마리를 먹어! 나 파산해!', post: ['gangnoeul:smile|먹고 자고 또 먹어. 근데 내 손가락을 잡고 자. 어떡해.'] },
    { t: '하늘로 돌아가는 날', from: 'gangnoeul', g: 'survive', d: '어미가 올 때까지 버틴다', foe: ['griffin', 'imp', 'warhound'], m: [17], ask: '어미가 부르는 소리가 들려. 마중 올 때까지만… 내가 데리고 있을게.', post: ['|커다란 그림자가 달을 가렸다. 작은 그림자가 한 번 돌아보고, 따라 올라갔다.', 'gangnoeul:sad|…잘 가. 편식하지 말고.'] }] }];
