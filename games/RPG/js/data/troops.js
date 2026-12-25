/* troops.js — 병사 병과(전직) 데이터. 장수의 병과와 따로 고르고 따로 자란다.
   [id, 이름, 계열, 단계, 앞선 병과, 공격, 맷집, 특성, 설명, 어려운길]
   공격·맷집은 단계 기본값에 곱하는 배율. 특성은 skills.js 의 PS 에서 고른다. */
'use strict';
const TR = {};
const TR_N = [0, 10, 12, 14, 16, 20];          // 단계별 병사 수
const TR_A = [0, 1, 1.13, 1.3, 1.52, 1.8];   // 단계별 공격 배율
const TR_T = [0, 1, 1.13, 1.32, 1.56, 1.88];    // 단계별 맷집 배율
/* 계열별 조정 [공격, 맷집]. 멀리서 싸우는 병사는 붙었을 때 약한 대신 쏘는 힘을 온전히 갖게 한다 */
const TR_K = { foot: [1.08, 1.03], spear: [1.08, 1.04], cav: [1.1, 1.1], bow: [1.06, 1.04], mage: [1.14, 1.12], siege: [1.14, 1.02], thief: [1.05, 1.03], dance: [1.16, 1.08] };
const TRLV = [0, 1, 8, 16, 24, 31], TRCOST = [0, 100, 300, 900, 2500, 6000];
[['militia', '민병', 'foot', 1, '', 1, 1, 'drillmaster', '괭이 대신 칼을 든 백성'],
['swordman', '도부수', 'foot', 2, 'militia', 1.08, .98, 'crit', '큰 칼을 휘두르는 공격 보병'],
['heavyfoot', '중장보병', 'foot', 2, 'militia', .92, 1.22, 'shieldwall', '두꺼운 갑옷과 큰 방패'],
['axeman', '참수부대', 'foot', 3, 'swordman', 1.16, .98, 'pierce', '도끼로 갑옷째 쪼갠다'],
['whitefeather', '백이병', 'foot', 3, 'heavyfoot', 1, 1.25, 'cover', '흰 깃을 꽂은 친위대'],
['trapcamp', '함진영', 'foot', 3, 'swordman,heavyfoot', 1.14, 1.16, 'tough', '무너뜨리지 못한 진이 없는 칠백 정예', 'h'],
['bloodguard', '혈위대', 'foot', 4, 'axeman', 1.22, 1, 'life', '적의 피로 갑옷을 물들인다'],
['royalguard', '호위친군', 'foot', 4, 'whitefeather,trapcamp', 1.02, 1.32, 'cover', '군주의 마지막 방패'],
['immortal', '불사대', 'foot', 5, 'royalguard', 1.1, 1.42, 'medic', '쓰러져도 다시 일어나 자리를 채운다', 'h'],
['ravager', '수라군', 'foot', 5, 'bloodguard', 1.34, 1.02, 'crit', '지나간 자리에 풀도 나지 않는다'],

['pikeman', '죽창병', 'spear', 1, '', .98, 1.04, 'drillmaster', '대나무를 깎아 만든 창'],
['longspear', '장창병', 'spear', 2, 'pikeman', 1.04, 1.04, 'anticav', '말의 가슴을 겨누는 긴 창'],
['guandao', '극병대', 'spear', 2, 'pikeman', 1.1, .98, 'power', '베고 찌르는 긴 날'],
['greenscale', '청건창병', 'spear', 3, 'longspear', 1.04, 1.16, 'anticav', '기병을 막으려고 태어난 부대'],
['serpent', '사모대', 'spear', 3, 'guandao', 1.18, .98, 'pierce', '뱀처럼 굽은 창날'],
['tortoise', '귀갑진', 'spear', 4, 'greenscale', .98, 1.36, 'shieldwall', '방패와 창으로 짠 거북'],
['dragonspear', '용아창대', 'spear', 4, 'serpent,greenscale', 1.26, 1.04, 'charger', '용의 이빨이라 불린 돌격 창병', 'h'],
['heavenspear', '천룡창', 'spear', 5, 'dragonspear', 1.36, 1.1, 'pierce', '창끝이 구름을 가른다', 'h'],
['wallspear', '만리장성', 'spear', 5, 'tortoise', 1.04, 1.5, 'tough', '사람으로 쌓은 성벽'],

['rider', '기마병', 'cav', 1, '', 1.02, .98, 'charger', '말을 다룰 줄 아는 병사들'],
['lightcav', '경기대', 'cav', 2, 'rider', 1.04, .96, 'swift', '빠르게 치고 빠진다'],
['heavycav', '철갑기병', 'cav', 2, 'rider', 1.08, 1.12, 'tough', '말까지 갑옷을 입혔다'],
['xiliang', '서량철기', 'cav', 3, 'heavycav', 1.18, 1.08, 'charger', '변방의 거친 돌격대'],
['whitehorse', '백마의종', 'cav', 3, 'lightcav', 1.12, 1, 'evade', '흰 말만 타는 신출귀몰한 기병'],
['tigerleopard', '호표기', 'cav', 4, 'xiliang', 1.24, 1.18, 'power', '백에 하나를 뽑는 최정예', 'h'],
['bingzhou', '병주낭기', 'cav', 4, 'whitehorse,xiliang', 1.26, 1, 'chase', '이리 떼처럼 물고 늘어진다'],
['redhare', '적토기병단', 'cav', 5, 'tigerleopard,bingzhou', 1.4, 1.14, 'charger', '붉은 먼지가 일면 이미 끝난 싸움', 'h'],
['cataphract', '천마중기', 'cav', 5, 'bingzhou,tigerleopard', 1.24, 1.32, 'tough', '하늘에서 내려온 쇠 말'],

['hunter', '사냥꾼', 'bow', 1, '', 1, .94, 'drillmaster', '산짐승을 쏘던 활'],
['archers', '궁수대', 'bow', 2, 'hunter', 1.08, .94, 'crit', '줄 맞춰 쏘는 활부대'],
['crossbow', '노병대', 'bow', 2, 'hunter', 1.06, 1.06, 'pierce', '갑옷을 뚫는 쇠뇌'],
['fireshot', '화전대', 'bow', 3, 'archers', 1.14, .96, 'burner', '불붙은 화살을 쏜다'],
['repeatbow', '연노대', 'bow', 3, 'crossbow', 1.14, 1.06, 'chase', '제갈량이 고친 연발 쇠뇌'],
['longbow', '맥궁대', 'bow', 4, 'fireshot', 1.26, .98, 'crit', '누구보다 멀리, 누구보다 깊이'],
['firstclimb', '선등사사', 'bow', 4, 'repeatbow', 1.2, 1.2, 'anticav', '기병을 쇠뇌로 무너뜨린 결사대', 'h'],
['sunbow', '사일궁단', 'bow', 5, 'longbow', 1.42, 1, 'burner', '해를 쏘아 떨어뜨린 활의 후예', 'h'],
['ironrain', '철우군', 'bow', 5, 'firstclimb,longbow', 1.28, 1.2, 'pierce', '그들이 쏘면 비가 내린다고 했다'],

['acolyte', '도동', 'mage', 1, '', .98, .92, 'mpr', '심부름하던 도사의 제자들'],
['firemage', '화염술대', 'mage', 2, 'acolyte', 1.1, .92, 'burner', '불씨를 다루는 술사들'],
['medics', '의무대', 'mage', 2, 'acolyte', .9, 1.06, 'medic', '다친 전우를 업고 뛴다'],
['thundermage', '오뢰대', 'mage', 3, 'firemage', 1.2, .94, 'fear', '다섯 벼락을 부른다'],
['fieldhosp', '구호부대', 'mage', 3, 'medics', .94, 1.18, 'medic', '전장 한가운데 세운 병원'],
['talisman', '부적술사단', 'mage', 3, 'firemage,medics', 1.08, 1.06, 'shieldwall', '부적으로 몸을 지킨다'],
['yellowsky', '태평도인', 'mage', 4, 'thundermage,talisman', 1.3, 1, 'mpr', '하늘을 부르던 옛 도술의 후계자', 'h'],
['angels', '백의천사단', 'mage', 4, 'fieldhosp', 1, 1.28, 'healer', '흰 옷자락이 보이면 살았다고 했다'],
['immortals', '신선부대', 'mage', 5, 'yellowsky', 1.44, 1.06, 'trick', '구름을 타고 내려온 자들', 'h'],
['lifetree', '세계수의 가호', 'mage', 5, 'angels,yellowsky', 1.08, 1.42, 'medic', '그 그늘에서는 상처가 아문다'],

['thug', '건달패', 'thief', 1, '', 1, .94, 'rich', '손버릇 나쁜 동네 청년들'],
['scouts', '척후대', 'thief', 2, 'thug', 1, 1, 'terrain', '길을 먼저 아는 자'],
['assassins', '자객단', 'thief', 2, 'thug', 1.12, .9, 'venom', '독 바른 단검'],
['ratun', '등갑병', 'thief', 3, 'scouts', 1.06, 1.22, 'shieldwall', '기름 먹인 덩굴 갑옷'],
['nightcrow', '야행대', 'thief', 3, 'assassins', 1.2, .92, 'evade', '밤에만 움직이는 까마귀'],
['mountainfolk', '산월의용군', 'thief', 4, 'ratun', 1.14, 1.2, 'terrain', '산이 키운 전사들'],
['blackninja', '흑영대', 'thief', 4, 'nightcrow', 1.32, .92, 'crit', '이름도 얼굴도 없는 부대', 'h'],
['shadowlegion', '그림자군단', 'thief', 5, 'blackninja', 1.46, .98, 'venom', '세어 보면 언제나 한 명이 더 많다', 'h'],
['greenforest', '녹림대군', 'thief', 5, 'mountainfolk,blackninja', 1.24, 1.28, 'evade', '숲 전체가 움직인다'],

['porters', '짐꾼부대', 'siege', 1, '', .96, 1.12, 'drillmaster', '무거운 것이라면 자신 있다'],
['sappers', '충차대', 'siege', 2, 'porters', 1.04, 1.16, 'pierce', '성문을 부수는 전문가'],
['throwers', '투석대', 'siege', 2, 'porters', 1.12, 1, 'power', '바위를 던진다'],
['ironmen', '철퇴역사대', 'siege', 3, 'sappers', 1.12, 1.24, 'fear', '쇠몽둥이를 든 거한들'],
['thundercar', '벽력거대', 'siege', 3, 'throwers', 1.24, 1, 'burner', '관도의 하늘을 가른 수레'],
['elephants', '남만상병', 'siege', 4, 'ironmen', 1.2, 1.4, 'fear', '코끼리 가죽을 두른 남쪽 용사들', 'h'],
['gunners', '화포대', 'siege', 4, 'thundercar', 1.36, 1.02, 'burner', '세미니가 설계한 미래의 병기'],
['giants', '거신병단', 'siege', 5, 'elephants', 1.26, 1.56, 'tough', '땅이 먼저 도망친다', 'h'],
['skycannon', '천뢰포병', 'siege', 5, 'gunners,elephants', 1.5, 1.08, 'pierce', '벼락을 대포에 넣었다'],

['fans', '응원단', 'dance', 1, '', .94, .98, 'mpr', '노래에 반해 따라온 사람들'],
['drummers', '북소리꾼', 'dance', 2, 'fans', 1.02, 1.04, 'leader', '북이 울리면 발이 먼저 나간다'],
['ribbons', '비단무용단', 'dance', 2, 'fans', 1.08, .94, 'evade', '비단 끝에 칼날을 숨겼다'],
['warband', '군악대', 'dance', 3, 'drummers', 1.08, 1.14, 'leader', '승리의 노래만 연주한다'],
['flowerguard', '화랑낭자군', 'dance', 3, 'ribbons', 1.18, 1.04, 'crit', '꽃을 꽂은 여걸들'],
['choir', '천상합창단', 'dance', 4, 'warband', 1.1, 1.24, 'medic', '노래로 상처를 꿰맨다'],
['petals', '낙화검무단', 'dance', 4, 'flowerguard', 1.32, 1, 'chase', '꽃잎이 지면 적도 진다', 'h'],
['celestial', '천녀군', 'dance', 5, 'petals,choir', 1.4, 1.1, 'evade', '달에서 내려온 무용수들', 'h'],
['orchestra', '구천의 악단', 'dance', 5, 'choir', 1.16, 1.36, 'leader', '하늘 아홉 층에 울리는 합주']
].forEach(([id, n, k, t, pr, a, h, ps, d, hard]) => TR[id] = { id, n, k, t, pr: pr ? pr.split(',') : [], a: TR_A[t] * a * TR_K[k][0], h: TR_T[t] * h * TR_K[k][1], nm: TR_N[t], ps, d, hard: hard ? 1 : 0, diff: t + (hard ? 1 : 0) });
/* 4단계부터는 앞선 병과의 특성도 함께 지닌다 */
const trPs = id => { const t = TR[id]; return t.t >= 4 && TR[t.pr[0]].ps !== t.ps ? [t.ps, TR[t.pr[0]].ps] : [t.ps]; };
const TR_BASE = { foot: 'militia', spear: 'pikeman', cav: 'rider', bow: 'hunter', mage: 'acolyte', thief: 'thug', siege: 'porters', dance: 'fans' };
