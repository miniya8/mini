/* classes.js — 장수 병과(전직) 데이터
   [id, 이름, 계열, 단계, 앞선 병과, 이동, 사거리, 성장(체력 공격 방어 지력 민첩), 배우는 스킬, 숙련 패시브, 설명, 주인공전용, 어려운길]
   새 병과는 줄 하나를 더하면 전직 화면·AI·능력치에 자동으로 반영된다. */
'use strict';
const CL = {};
[['returnee', '이세계의 귀환자', 'foot', 1, '', 5, [1, 1], [12, 11, 11, 11, 12], 'smash', 'crit', '이세계에서 돌아온 자. 네 주인공만의 첫 직업으로, 어떤 길이든 고를 수 있다', 1],
['drift', '각성자', 'foot', 1, '', 5, [1, 1], [12, 12, 11, 11, 12], 'smash,whirl', 'crit', '균열의 빛에 눈뜬 자. 주인공만의 길이 시작된다', 1],
['musou', '무쌍검객', 'foot', 2, 'drift', 6, [1, 1], [14, 15, 12, 11, 14], 'flash,musou', 'chase', '혼자서 전선을 무너뜨리는 검객', 1],
['sagehero', '책략검사', 'mage', 2, 'drift', 5, [1, 2], [12, 13, 11, 15, 13], 'fire,thunder,lure', 'save', '검과 계략을 함께 쓰는 만능 지휘관', 1],
['overlord', '패왕', 'cav', 3, 'musou,sagehero', 7, [1, 1], [16, 17, 14, 12, 15], 'stampede,roar,duel', 'power', '천하를 짓밟는 기마의 왕', 1],
['oracle', '천기군사', 'mage', 3, 'musou,sagehero', 6, [1, 3], [13, 12, 12, 17, 13], 'fire3,thunder2,bagua,weather', 'trick', '하늘의 기운을 읽는 군사', 1],
['transcend', '초월자', 'foot', 4, 'overlord,oracle', 7, [1, 2], [16, 17, 14, 16, 15], 'heaven,rally2,meteor', 'act2', '시공을 넘어선 힘에 눈뜬 자', 1],
['chrono', '시공의 지배자', 'foot', 5, 'transcend,voidblade', 8, [1, 3], [17, 17, 15, 17, 17], 'heal3,quake,starbow', 'ruler', '시간과 공간이 그의 편에 선다', 1],

['foot', '의용병', 'foot', 1, '', 4, [1, 1], [11, 10, 10, 6, 8], 'smash', 'counter', '칼과 방패를 든 기본 보병'],
['sword', '검객', 'foot', 2, 'foot', 5, [1, 1], [11, 12, 10, 7, 11], 'whirl,drain', 'crit', '빠르고 날카로운 공격형 보병'],
['guard', '철갑병', 'foot', 2, 'foot', 4, [1, 1], [14, 10, 14, 6, 6], 'shieldbash,wall,taunt', 'tough', '전선을 지키는 방패'],
['kensei', '검호', 'foot', 3, 'sword', 5, [1, 1], [14, 17, 12, 8, 14], 'flash,armorbreak', 'first', '일격에 승부를 내는 검의 달인'],
['royal', '금위장', 'foot', 3, 'guard', 5, [1, 1], [17, 12, 17, 8, 7], 'guard,quake', 'cover', '왕을 지키는 최정예'],
['swordgod', '검성', 'foot', 4, 'kensei,royal', 6, [1, 1], [16, 18, 14, 10, 16], 'duel,musou', 'act2', '검이 곧 길이 된 자'],

['spear', '창병', 'spear', 1, '', 4, [1, 1], [11, 10, 11, 5, 8], 'pierce', 'anticav', '기병을 막는 장창병'],
['pike', '장창수', 'spear', 2, 'spear', 4, [1, 1], [12, 12, 12, 6, 9], 'armorbreak,sweep', 'counter', '긴 창으로 먼저 찌르고 버틴다'],
['halb', '극병', 'spear', 2, 'spear', 5, [1, 1], [13, 13, 11, 6, 9], 'smash,sweep', 'power', '베고 찌르는 극의 명수'],
['spgeneral', '신창', 'spear', 3, 'pike,halb', 5, [1, 1], [14, 15, 14, 8, 12], 'dragon,charge', 'chase', '용처럼 꿰뚫는 창'],
['spgod', '창신', 'spear', 4, 'spgeneral', 6, [1, 2], [18, 20, 18, 10, 16], 'flash,roar', 'iron', '천 명을 홀로 막아서는 창의 신'],

['cav', '경기병', 'cav', 1, '', 6, [1, 1], [11, 11, 9, 5, 7], 'charge', 'swift', '빠른 기동의 기병'],
['lancer', '돌격기병', 'cav', 2, 'cav', 6, [1, 1], [13, 13, 11, 5, 8], 'stampede,smash', 'power', '정면을 부수는 중기병'],
['horsebow', '궁기병', 'cav', 2, 'cav', 6, [1, 2], [11, 12, 9, 7, 11], 'rapid,snipe', 'evade', '달리며 쏘는 기마 궁수'],
['ironcav', '철기대장', 'cav', 3, 'lancer,horsebow', 7, [1, 1], [17, 17, 14, 7, 10], 'roar,sweep', 'tough', '중원을 가르는 철기의 우두머리'],
['flygen', '비장군', 'cav', 3, 'lancer,horsebow', 7, [1, 2], [13, 16, 11, 8, 14], 'starbow,flash', 'act2', '하늘을 나는 듯한 기동의 장수'],
['cavgod', '전장의 패자', 'cav', 4, 'ironcav,flygen', 8, [1, 1], [18, 19, 15, 9, 12], 'dragon,duel', 'leader', '말발굽 아래 천하가 있다'],

['bow', '궁병', 'bow', 1, '', 4, [2, 2], [9, 10, 8, 7, 10], 'rapid', 'reach', '멀리서 견제하는 사수'],
['archer', '명궁', 'bow', 2, 'bow', 5, [2, 3], [10, 13, 9, 8, 12], 'snipe,volley', 'crit', '백발백중의 활잡이'],
['xbow', '노병', 'bow', 2, 'bow', 4, [1, 2], [12, 12, 12, 7, 8], 'armorbreak,volley', 'counter', '근접 사격도 가능한 쇠뇌 부대'],
['sagitta', '신궁', 'bow', 3, 'archer,xbow', 5, [1, 3], [12, 16, 11, 10, 14], 'starbow,backstab', 'chase', '별도 맞히는 활'],
['bowgod', '천궁', 'bow', 4, 'sagitta', 6, [1, 4], [14, 19, 13, 12, 17], 'dragon,assassin', 'act2', '하늘이 내린 사수'],

['strat', '책사', 'mage', 1, '', 4, [1, 1], [8, 5, 8, 12, 8], 'fire,bait', 'mpr', '불과 거짓 정보를 다룬다'],
['advisor', '군사', 'mage', 2, 'strat', 4, [1, 2], [9, 6, 10, 14, 9], 'fire2,water,confuse,rock', 'save', '지형을 무기로 쓰는 전술가'],
['sorcerer', '술사', 'mage', 2, 'strat', 4, [1, 2], [9, 6, 9, 15, 10], 'thunder,wind,ice', 'trick', '바람과 벼락을 부르는 자'],
['grand', '대군사', 'mage', 3, 'advisor', 5, [1, 2], [11, 8, 12, 17, 11], 'fire3,water2,bagua,seal', 'leader', '천 리 밖의 승부를 정한다'],
['stormer', '뇌법사', 'mage', 3, 'sorcerer', 5, [1, 2], [11, 8, 10, 19, 12], 'thunder2,weather,poison', 'mpr', '하늘을 다스리는 도술사'],
['wolong', '와룡', 'mage', 4, 'grand,stormer', 6, [1, 3], [13, 10, 14, 22, 14], 'meteor,rally2,trap', 'iron', '잠에서 깬 용'],

['doctor', '의원', 'mage', 1, '', 4, [1, 1], [9, 5, 8, 11, 8], 'heal', 'healer', '전장의 치료사'],
['healer', '선의', 'mage', 2, 'doctor', 5, [1, 1], [10, 6, 10, 13, 9], 'heal2,cleanse', 'hpr', '병도 마음도 낫게 한다'],
['taoist', '도인', 'mage', 2, 'doctor', 5, [1, 2], [10, 8, 9, 14, 10], 'regen,wind,heal2', 'trick', '치유와 공격을 겸한다'],
['saint', '천사', 'mage', 3, 'healer,taoist', 5, [1, 2], [13, 8, 12, 17, 12], 'heal3,guard', 'leader', '기적을 부르는 손'],
['divine', '생명의 성인', 'mage', 4, 'saint', 6, [1, 3], [16, 10, 15, 20, 14], 'rally2,thunder2', 'iron', '죽음조차 물러선다'],

['thief', '도적', 'thief', 1, '', 6, [1, 1], [10, 10, 8, 7, 13], 'backstab,trap', 'rich', '발 빠른 약탈자'],
['ninja', '자객', 'thief', 2, 'thief', 6, [1, 1], [11, 13, 9, 7, 15], 'assassin,ambush', 'crit', '그림자에서 찌르는 칼'],
['ranger', '유격병', 'thief', 2, 'thief', 6, [1, 2], [12, 12, 11, 9, 13], 'poison,snipe,lure', 'terrain', '숲과 산을 집처럼 누빈다'],
['shadow', '흑영', 'thief', 3, 'ninja,ranger', 7, [1, 1], [13, 16, 11, 9, 18], 'flash,confuse', 'evade', '아무도 본 적 없는 자'],
['shadowking', '그림자왕', 'thief', 4, 'shadow', 8, [1, 2], [15, 18, 13, 11, 21], 'musou,seal', 'act2', '밤 그 자체'],

['dancer', '무희', 'dance', 1, '', 5, [1, 1], [9, 7, 7, 10, 11], 'encore,rally', 'assist', '아군에게 한 번 더 기회를 준다'],
['singer', '가희', 'dance', 2, 'dancer', 5, [1, 2], [10, 7, 9, 13, 12], 'haste,charm,heal', 'mpr', '노래로 전장을 물들인다'],
['bladedance', '검무희', 'dance', 2, 'dancer', 6, [1, 1], [11, 13, 9, 9, 14], 'whirl,ambush', 'evade', '춤추듯 베어 넘긴다'],
['diva', '천무희', 'dance', 3, 'singer,bladedance', 6, [1, 2], [12, 12, 11, 15, 15], 'rally2,heal2,sweep', 'leader', '모든 시선이 그녀를 향한다'],
['goddess', '월광의 여신', 'dance', 4, 'diva', 7, [1, 2], [15, 15, 13, 18, 18], 'heal3,musou,ice', 'act2', '달빛 아래 전설이 된 무대'],

['engineer', '공병', 'siege', 1, '', 4, [1, 1], [13, 11, 11, 5, 6], 'trap,smash', 'power', '망치를 든 힘꾼'],
['bomber', '벽력병', 'siege', 2, 'engineer', 4, [2, 3], [12, 13, 11, 7, 6], 'boulder', 'reach', '돌과 화약을 날린다'],
['strong', '역사', 'siege', 2, 'engineer', 4, [1, 1], [15, 13, 12, 5, 6], 'quake,shieldbash', 'tough', '성문도 맨손으로 연다'],
['thunderer', '벽력거장', 'siege', 3, 'bomber,strong', 5, [1, 4], [15, 17, 13, 8, 8], 'fire2,volley', 'power', '전장을 뒤흔드는 포격'],
['mountain', '산을 뽑는 자', 'siege', 4, 'thunderer', 5, [1, 4], [20, 18, 16, 8, 9], 'meteor,sweep', 'iron', '걸어 다니는 요새'],
/* ── 갈림길 병과: 마지막 값 h 는 '어려운 길'. 조건이 까다로운 만큼 강하다 ── */
['trickster', '시간도둑', 'thief', 3, 'musou,sagehero', 7, [1, 2], [13, 15, 11, 12, 17], 'assassin,haste,encore', 'evade', '찰나를 훔쳐 두 번 움직이는 자', 1],
['sovereign', '천하의 군주', 'cav', 4, 'overlord', 7, [1, 2], [19, 19, 18, 15, 16], 'rally2,stampede,dragon', 'leader', '모든 깃발이 그의 뒤를 따른다', 1],
['archsage', '성운의 현자', 'mage', 4, 'oracle', 6, [1, 4], [16, 14, 15, 23, 17], 'meteor,bagua,icegrave', 'trick', '별의 움직임으로 전장을 쓴다', 1, 'h'],
['voidblade', '공허의 검', 'foot', 4, 'trickster,overlord', 7, [1, 2], [16, 21, 14, 16, 20], 'moonslash,assassin,execute', 'chase', '베인 줄도 모르게 사라진다', 1, 'h'],
['emperor', '한밭황제', 'cav', 5, 'sovereign,transcend', 8, [1, 2], [21, 21, 19, 16, 17], 'tempest,rally2,heaven', 'ruler', '큰 밭 한가운데서 천하를 품다', 1, 'h'],
['starlord', '별을 읽는 자', 'mage', 5, 'archsage,transcend', 7, [1, 5], [19, 17, 18, 27, 20], 'meteor,resurrect,thunder2', 'mpr', '은하수가 그의 지도다', 1, 'h'],

['berserk', '광전사', 'foot', 3, 'sword', 6, [1, 1], [15, 17, 8, 5, 14], 'drain,tempest', 'life', '다칠수록 웃는 자', 0, 'h'],
['crusader', '성벽의 기사', 'foot', 3, 'guard', 5, [1, 1], [16, 13, 16, 11, 7], 'heal,guard,taunt', 'hpr', '방패로 막고 손으로 고친다'],
['ironwall', '불멸장군', 'foot', 4, 'royal,crusader', 5, [1, 1], [21, 15, 20, 11, 9], 'quake,wall,reinforce', 'cover', '그가 선 자리가 곧 성벽이다'],
['bladedemon', '수라', 'foot', 4, 'berserk,kensei', 6, [1, 1], [17, 21, 11, 7, 18], 'execute,tempest,musou', 'life', '전장에서 태어나 전장에서 웃는다', 0, 'h'],
['swordsaint', '검의 화신', 'foot', 5, 'swordgod,bladedemon', 7, [1, 2], [19, 22, 16, 13, 20], 'moonslash,flash,heaven', 'act2', '검을 들지 않아도 벤다', 0, 'h'],
['aegis', '천하의 방패', 'foot', 5, 'ironwall', 6, [1, 1], [27, 18, 25, 13, 11], 'guard,reinforce,roar', 'cover', '천만 군사도 넘지 못한 사나이'],

['lanceguard', '철창위', 'spear', 3, 'pike', 4, [1, 1], [16, 13, 17, 7, 9], 'wall,sweep,taunt', 'anticav', '창으로 짠 담장'],
['spdragon', '용기창', 'spear', 4, 'spgeneral', 7, [1, 2], [15, 20, 14, 10, 18], 'dragon,charge,tempest', 'act2', '용의 등에 탄 듯 달리는 창', 0, 'h'],
['spwall', '만인창장', 'spear', 4, 'lanceguard,spgeneral', 5, [1, 1], [21, 18, 22, 9, 11], 'guard,pierce,quake', 'tough', '만 명이 덤벼도 물러서지 않는다'],
['spearlord', '창천의 용', 'spear', 5, 'spdragon,spgod', 7, [1, 3], [24, 26, 22, 13, 21], 'dragon,moonslash,flash', 'chase', '하늘을 꿰어 비를 내린다', 0, 'h'],
['phalanx', '대군벽', 'spear', 5, 'spwall,spgod', 6, [1, 2], [28, 24, 28, 11, 14], 'guard,sweep,reinforce', 'anticav', '한 사람이 곧 진이다'],

['raider', '질풍기', 'cav', 3, 'lancer', 8, [1, 1], [14, 16, 11, 7, 17], 'charge,backstab,smash', 'swift', '바람보다 먼저 도착한다'],
['tigercav', '호표기장', 'cav', 4, 'ironcav,raider', 7, [1, 1], [20, 20, 18, 9, 14], 'stampede,roar,execute', 'power', '범과 표범의 이름을 받은 기병', 0, 'h'],
['skyrider', '천마장군', 'cav', 4, 'flygen,raider', 8, [1, 2], [15, 19, 13, 10, 20], 'starbow,assassin,haste', 'evade', '하늘을 나는 말의 주인'],
['wargod', '전신', 'cav', 5, 'cavgod,tigercav', 8, [1, 1], [26, 27, 22, 11, 18], 'stampede,tempest,duel', 'power', '전쟁이 사람의 모습을 했다', 0, 'h'],
['sunrider', '태양의 기수', 'cav', 5, 'skyrider,cavgod', 9, [1, 3], [19, 22, 16, 13, 23], 'starbow,barrage,rally2', 'act2', '해가 뜨는 쪽에서 나타난다'],

['trapper', '추적자', 'bow', 3, 'archer', 5, [1, 3], [12, 14, 11, 11, 15], 'trap,poison,snipe', 'terrain', '숲에서 만나면 이미 늦었다'],
['repeater', '연노장', 'bow', 3, 'xbow', 5, [1, 3], [15, 14, 15, 9, 10], 'rapid,volley,armorbreak', 'counter', '쉬지 않는 쇠뇌'],
['hawkeye', '비응', 'bow', 4, 'sagitta,trapper', 6, [2, 5], [13, 20, 12, 12, 19], 'snipe,barrage,execute', 'crit', '보이는 것은 모두 과녁이다', 0, 'h'],
['bolter', '만노장군', 'bow', 4, 'repeater', 5, [1, 4], [19, 17, 18, 10, 11], 'barrage,volley,guard', 'tough', '하늘을 화살로 덮는 장수'],
['stararcher', '유성의 사수', 'bow', 5, 'bowgod,hawkeye', 7, [1, 6], [17, 24, 15, 14, 22], 'starbow,barrage,moonslash', 'act2', '별 하나를 골라 떨어뜨린다', 0, 'h'],
['arrowstorm', '만전의 주인', 'bow', 5, 'bolter,bowgod', 6, [1, 5], [22, 21, 21, 13, 14], 'barrage,rapid,volley', 'reach', '그의 비는 쇠로 되어 있다'],

['plotter', '모략가', 'mage', 3, 'advisor', 5, [1, 3], [11, 8, 11, 16, 13], 'confuse,poison,seal,lure', 'evade', '싸우기 전에 이긴다'],
['frostmage', '빙결사', 'mage', 3, 'sorcerer', 5, [1, 3], [11, 8, 11, 17, 11], 'ice,icegrave,cleanse', 'save', '전장을 얼려 멈춘다'],
['mastermind', '흑막', 'mage', 4, 'plotter,grand', 6, [1, 4], [13, 10, 13, 22, 17], 'bagua,confuse,execute', 'trick', '모두가 그의 각본대로 움직인다', 0, 'h'],
['elementalist', '천재지변', 'mage', 4, 'stormer,frostmage', 5, [1, 3], [13, 9, 13, 24, 13], 'thunder2,icegrave,fire3', 'save', '불과 얼음과 벼락이 한 몸에'],
['skydragon', '승천한 용', 'mage', 5, 'wolong,mastermind', 7, [1, 4], [17, 14, 18, 24, 18], 'meteor,bagua,rally2', 'leader', '깨어난 용이 하늘로 오르다', 0, 'h'],
['primal', '태초의 술법사', 'mage', 5, 'elementalist,wolong', 6, [1, 4], [16, 11, 16, 26, 15], 'meteor,fire3,water2', 'trick', '세상이 처음 만들어질 때의 힘'],

['warpriest', '전투의원', 'mage', 3, 'healer,taoist', 5, [1, 1], [15, 13, 13, 14, 11], 'heal2,reinforce,smash', 'hpr', '고치고, 때리고, 다시 고친다'],
['bishop', '성녀·성자', 'mage', 4, 'saint', 5, [1, 3], [15, 9, 15, 21, 14], 'resurrect,heal3,blessing', 'healer', '쓰러진 자를 다시 일으키는 기적', 0, 'h'],
['battlesage', '활인검', 'foot', 4, 'warpriest', 6, [1, 1], [19, 17, 16, 16, 14], 'reinforce,moonslash,heal2', 'hpr', '살리기 위해 드는 검'],
['lifegod', '생명의 여명', 'mage', 5, 'bishop,divine', 7, [1, 4], [20, 12, 19, 25, 18], 'resurrect,heal3,blessing', 'leader', '그 곁에서는 아무도 죽지 않는다', 0, 'h'],
['avatar', '구원의 화신', 'foot', 5, 'battlesage,divine', 7, [1, 2], [24, 21, 20, 20, 17], 'heal3,heaven,guard', 'iron', '한 손에 검, 한 손에 등불'],

['bandit', '의적', 'thief', 3, 'ranger', 7, [1, 1], [15, 15, 12, 10, 16], 'backstab,trap,haste', 'rich', '훔친 것은 모두 백성에게'],
['nightblade', '밤의 칼날', 'thief', 4, 'shadow', 8, [1, 1], [13, 20, 10, 10, 23], 'assassin,execute,ambush', 'crit', '달이 구름에 가린 그 순간', 0, 'h'],
['robinhood', '녹림대왕', 'thief', 4, 'bandit,shadow', 7, [1, 3], [17, 17, 14, 12, 18], 'barrage,lure,rally2', 'rich', '숲의 모든 사람이 그의 군대다'],
['phantom', '환영왕', 'thief', 5, 'nightblade,shadowking', 9, [1, 2], [17, 24, 13, 13, 27], 'moonslash,assassin,flash', 'act2', '그림자에게도 그림자가 있다면', 0, 'h'],
['freelord', '바람의 왕', 'thief', 5, 'robinhood,shadowking', 8, [1, 3], [21, 23, 17, 15, 22], 'haste,musou,barrage', 'swift', '아무것도 갖지 않아 모두를 가진 자'],

['idol', '만인의 연인', 'dance', 3, 'singer', 6, [1, 2], [12, 9, 12, 17, 14], 'charm,encore,blessing', 'assist', '적도 응원하게 만드는 노래'],
['swordidol', '검의 무녀', 'dance', 3, 'bladedance', 6, [1, 1], [14, 16, 11, 12, 17], 'moonslash,whirl,cleanse', 'crit', '춤으로 신을 부르는 검'],
['songstress', '전장의 노래', 'dance', 4, 'idol,diva', 6, [1, 3], [15, 10, 15, 21, 16], 'charm,rally2,resurrect', 'mpr', '노래가 멎지 않는 한 지지 않는다', 0, 'h'],
['stormdance', '폭풍의 춤', 'dance', 4, 'swordidol,diva', 7, [1, 2], [17, 21, 14, 14, 20], 'tempest,moonslash,encore', 'evade', '꽃잎과 칼날이 함께 흩날린다'],
['muse', '영원의 뮤즈', 'dance', 5, 'songstress,goddess', 7, [1, 4], [19, 13, 19, 25, 20], 'resurrect,charm,encore,blessing', 'leader', '천 년 뒤에도 불릴 노래', 0, 'h'],
['bloomdancer', '만개', 'dance', 5, 'stormdance,goddess', 8, [1, 2], [21, 25, 17, 17, 24], 'tempest,barrage,musou', 'act2', '전장에 봄이 온다'],

['wrecker', '파성퇴장', 'siege', 3, 'strong', 5, [1, 1], [18, 17, 15, 6, 7], 'quake,armorbreak,taunt', 'tough', '성문 앞에 서면 성문이 떤다'],
['colossus', '금강역사', 'siege', 4, 'wrecker', 5, [1, 1], [23, 19, 18, 7, 8], 'quake,tempest,wall', 'hpr', '산이 걸어온다', 0, 'h'],
['cannoneer', '화포대장', 'siege', 4, 'thunderer', 5, [2, 5], [18, 21, 15, 12, 9], 'boulder,fire3,barrage', 'reach', '아직 태어나지 않은 병기를 쏘는 자'],
['titan', '거신', 'siege', 5, 'colossus,mountain', 6, [1, 2], [28, 25, 23, 9, 10], 'quake,tempest,meteor', 'iron', '신화에서 걸어 나온 거인', 0, 'h'],
['starcannon', '별을 쏘는 자', 'siege', 5, 'cannoneer,mountain', 6, [1, 6], [22, 25, 19, 15, 11], 'meteor,barrage,boulder', 'power', '포성이 울리면 밤하늘이 비워진다'],
/* ── 히든 전직: 네 주인공만, 최종 병과를 숙련한 뒤에 열린다 ── */
['h_foot', '무명검신', 'foot', 6, 'swordsaint,aegis', 8, [1, 3], [27, 26, 23, 17, 23], 'heaven,moonslash,musou,guard', 'act2', '이름을 버리고 검이 된 자', 1, 'h'],
['h_spear', '용왕의 창', 'spear', 6, 'spearlord,phalanx', 8, [1, 4], [30, 32, 28, 16, 24], 'dragon,tempest,flash,guard', 'chase', '창을 휘두르면 용이 함께 난다', 1, 'h'],
['h_cav', '종말의 기수', 'cav', 6, 'wargod,sunrider', 10, [1, 2], [30, 31, 26, 15, 25], 'stampede,starbow,tempest,duel', 'power', '그가 달리면 시대가 끝난다', 1, 'h'],
['h_bow', '은하의 사수', 'bow', 6, 'stararcher,arrowstorm', 8, [1, 6], [22, 22, 19, 16, 21], 'barrage,starbow,moonslash,snipe', 'crit', '별자리 하나를 화살로 쓴다', 1, 'h'],
['h_strat', '창세의 군사', 'mage', 6, 'skydragon,primal', 8, [1, 5], [22, 18, 20, 28, 20], 'meteor,bagua,thunder2,rally2', 'ruler', '세상의 첫 줄을 다시 쓴다', 1, 'h'],
['h_doctor', '생사의 주인', 'mage', 6, 'lifegod,avatar', 8, [1, 4], [28, 20, 25, 31, 21], 'resurrect,heal3,heaven,blessing', 'leader', '삶과 죽음이 그의 허락을 구한다', 1, 'h'],
['h_thief', '무영', 'thief', 6, 'phantom,freelord', 10, [1, 3], [22, 29, 18, 17, 31], 'assassin,flash,moonslash,encore', 'act2', '존재한 적조차 없는 자', 1, 'h'],
['h_dancer', '천상의 지휘자', 'dance', 6, 'muse,bloomdancer', 9, [1, 4], [29, 29, 26, 31, 28], 'encore,resurrect,tempest,blessing', 'leader', '온 전장이 그의 악보다', 1, 'h'],
['h_engineer', '파괴와 창조의 신', 'siege', 6, 'titan,starcannon', 7, [1, 6], [29, 25, 23, 15, 12], 'meteor,quake,barrage,boulder', 'iron', '부수고, 다시 짓는다', 1, 'h'],
['h_drift', '차원의 왕', 'foot', 6, 'chrono,emperor,starlord', 8, [1, 4], [22, 21, 19, 20, 20], 'heaven,meteor,resurrect,tempest', 'ruler', '두 세계가 그의 이름을 안다', 1, 'h']
].forEach(([id, n, k, t, pr, mov, rng, g, sk, ps, d, hero, hard]) => CL[id] = { id, n, k, t, pr: pr ? pr.split(',') : [], mov, rng, g, sk: sk.split(','), ps, d, hero, hard: hard ? 1 : 0, diff: t + (hard ? 1 : 0) });
/* 단계별 필요 레벨 / 금 */
const TLV = [0, 5, 12, 20, 27, 32, 36], TCOST = [0, 0, 500, 1500, 4000, 9000, 15000];
/* 단계가 높을수록 능력치 증가폭이 커진다: +5, +7, +9, +11, +14%… */
const TIERUP = [1, 1, 1.05, 1.12, 1.21, 1.32, 1.46, 1.62], diffMul = d => TIERUP[Math.min(7, d)];
/* 기술 위력: 전직 단계가 오를수록 모든 스킬이 세진다 (6단계 +30%) */
const TPOW = [1, 1, 1.04, 1.09, 1.15, 1.22, 1.3], tierPow = u => TPOW[(CL[u.cl] || { t: 1 }).t];
/* 지원 계열: 회복·보조로도 넉넉한 경험치를 얻는다 */
const SUPPORT = new Set(['doctor', 'healer', 'taoist', 'saint', 'divine', 'warpriest', 'bishop', 'battlesage', 'lifegod', 'avatar', 'dancer', 'singer', 'idol', 'songstress', 'diva', 'goddess', 'muse', 'crusader']);
/* 넓어진 전장에서 느린 병과가 싸움에 끼지 못하던 것을 고친다: 보병·창병은 적어도 5(4단계부터 6), 붙어 싸우는 공병도 5 */
for (const k in CL) { const K = CL[k]; if (['foot', 'spear'].includes(K.k)) K.mov = Math.max(K.mov, K.t >= 4 ? 6 : 5); else if (K.k === 'siege' && K.t > 1 && K.rng[1] === 1) K.mov = Math.max(K.mov, 5); }
