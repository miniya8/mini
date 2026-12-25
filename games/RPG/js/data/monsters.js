/* monsters.js — 마물. 사람이 아닌 적: 병과(CL), 인물(CH), 외형(LOOK.beast → engine/beasts.js)
   [번호, 이름, 병종, 이동, 사거리, 성장(체력 공격 방어 지력 민첩), 소질(체력 공격 방어 지력 민첩 운), 스킬, 특기, 전투 연출, 외형, 무리 크기, 설명] */
'use strict';
const MONS = {};
[['wolf', '굶주린 늑대', 'cav', 7, [1, 1], [10, 12, 8, 4, 15], [96, 30, 22, 8, 40, 20], '', 'chase', 'bite', { beast: 'wolf', c1: '#8a8f9e', c2: '#d8dce6' }, 1, '빠르게 뒤로 돌아 약한 부대를 문다'],
['warhound', '군견', 'cav', 7, [1, 1], [10, 12, 9, 4, 14], [94, 30, 24, 8, 38, 20], '', 'chase', 'bite', { beast: 'wolf', c1: '#5a4434', c2: '#c89a6a', col: '#c83a3a' }, 1, '군대가 풀어놓은 사나운 개'],
['boar', '성난 멧돼지', 'cav', 6, [1, 1], [14, 13, 12, 3, 8], [128, 32, 30, 6, 20, 10], '', 'charger', 'ram', { beast: 'boar', c1: '#6a4a38', c2: '#a87a58' }, .8, '멀리서 달려올수록 세게 받는다'],
['tigerb', '산군 호랑이', 'cav', 7, [1, 1], [14, 15, 11, 5, 14], [132, 36, 28, 10, 38, 26], 'roar', 'crit', 'bite', { beast: 'tiger', c1: '#e89a3a', c2: '#fff0d8' }, .6, '급소를 노리는 산의 임금'],
['bat', '동굴 박쥐', 'thief', 8, [1, 1], [8, 11, 7, 8, 17], [78, 28, 18, 16, 46, 24], '', 'life', 'bite', { beast: 'bat', c1: '#5a4a7a', c2: '#8a6ab0' }, 1.1, '지형을 무시하고 날아와 피를 빤다'],
['spider', '독거미', 'bow', 5, [1, 2], [11, 12, 10, 8, 10], [98, 30, 26, 14, 28, 16], 'lure', 'venom', 'web', { beast: 'spider', c1: '#3a3450', c2: '#c83a5a' }, .8, '거미줄과 독으로 발을 묶는다'],
['slime', '물렁 점액', 'foot', 4, [1, 1], [17, 9, 8, 8, 5], [160, 24, 20, 14, 10, 10], '', 'hpr', 'ram', { beast: 'slime', c1: '#5ac8a0', c2: '#c8fff0' }, 1, '베어도 다시 붙는다'],
['skel', '해골 병사', 'spear', 4, [1, 1], [10, 12, 11, 4, 8], [92, 31, 28, 6, 22, 8], '', 'fear', 'thrust', { skin: '#ece6d4', bald: 1, eye: '#ff5a3a', fierce: 1, blush: 0, hair: null, hat: { s: 'horn', c: '#7a7468', c2: '#4a463e' }, arm: { s: 'lam', c: '#4a4650', c2: '#8a846e' }, wp: 'spear' }, 1.2, '무덤에서 일어난 옛 병사'],
['wisp', '도깨비불', 'mage', 5, [1, 3], [8, 6, 8, 15, 13], [74, 14, 18, 34, 34, 20], 'fire', 'burner', 'breath', { beast: 'wisp', c1: '#ff7a2a', c2: '#ffe08a' }, 1, '숲에 불을 옮긴다'],
['icewisp', '얼음 정령', 'mage', 5, [1, 3], [9, 6, 10, 15, 11], [80, 14, 24, 34, 30, 20], 'ice', 'mpr', 'frost', { beast: 'wisp', c1: '#5ab8ff', c2: '#e8faff' }, 1, '닿는 것마다 얼린다'],
['imp', '꼬마 악마', 'thief', 6, [1, 2], [9, 12, 8, 12, 14], [82, 29, 20, 28, 38, 30], 't_sand', 'evade', 'shadow', { skin: '#d84a4a', eye: '#ffe05a', fierce: 1, blush: 0, sc: .8, hair: null, bald: 1, hat: { s: 'demon', c: '#3a1020', c2: '#ff9a4a' }, wing: '#7a1a3a', arm: { s: 'lam', c: '#3a1428', c2: '#ff9a4a' }, wp: 'dagger' }, 1, '뒤쪽의 궁수와 의원을 먼저 노린다'],
['ogre', '오우거', 'siege', 4, [1, 1], [18, 16, 12, 3, 4], [180, 40, 30, 6, 12, 10], 'quake', 'power', 'smash', { skin: '#7a9a5a', eye: '#ffcf3a', fierce: 1, blush: 0, fat: 1, sc: 1.28, hair: null, bald: 1, hat: { s: 'demon', c: '#e8dcc0', c2: '#6a5a3a' }, arm: { s: 'lam', c: '#5a3a28', c2: '#a88a5a' }, wp: 'hammer' }, .5, '느리지만 한 방이 무겁다'],
['golem', '바위 골렘', 'siege', 3, [1, 2], [18, 13, 19, 3, 2], [170, 34, 48, 6, 6, 6], 'boulder', 'tough', 'ram', { beast: 'golem', c1: '#8a8678', c2: '#c8c2ac', a: '#ffb04a' }, .5, '칼이 잘 들지 않는다. 책략과 둔기가 답'],
['treant', '고목 귀신', 'foot', 3, [1, 2], [18, 13, 14, 10, 3], [170, 33, 36, 24, 8, 10], 'lure', 'hpr', 'web', { beast: 'treant', c1: '#6a4a34', c2: '#5a8a3a' }, .6, '뿌리로 붙잡는다. 불에 약하다'],
['griffin', '그리폰', 'cav', 8, [1, 1], [14, 15, 11, 8, 15], [130, 37, 28, 18, 40, 22], 'whirl', 'terrain', 'swoop', { beast: 'griffin', c1: '#b8803a', c2: '#fff4dc' }, .6, '산과 강을 날아서 넘는다'],
['serpent', '이무기', 'mage', 5, [1, 2], [17, 14, 13, 14, 9], [168, 34, 32, 34, 26, 20], 'ice,thunder', 'iron', 'breath', { beast: 'serpent', c1: '#2f7a6a', c2: '#c8f0a8', a: '#8affea' }, .5, '용이 되지 못한 뱀'],
['drake', '흑룡', 'mage', 6, [1, 3], [20, 18, 16, 18, 10], [200, 42, 38, 42, 30, 30], 'fire3,roar,thunder2', 'ruler', 'breath', { beast: 'dragon', c1: '#3a2a4a', c2: '#ff5a3a', a: '#ff5a3a' }, .4, '하늘이 갈라질 때 함께 온 용']
].forEach(([id, n, k, mov, rng, g, s, sk, ps, st, L, pack, d]) => {
  if (s[0] > 100) s[0] = Math.round(100 + (s[0] - 100) * .45); MONS[id] = 1; CL['m_' + id] = { id: 'm_' + id, n: '마물', k, t: 2, pr: [], mov, rng, g, sk: sk ? sk.split(',') : [], ps, d, hero: 1, hard: 0, diff: 2 };
  CH[id] = { n, cl: 'm_' + id, s, gr: 1, ps, role: '마물', mon: 1, st, pack, d, cry: ['……!'] }; LOOK[id] = L;
});
/* 어느 군대에 어떤 마물이 섞이나 [마물, 나타나는 레벨] */
const MONPOOL = { bandit: [['wolf', 1], ['boar', 3], ['bat', 4], ['tigerb', 9]], yellow: [['wolf', 1], ['skel', 3], ['treant', 7]], dong: [['warhound', 1], ['ogre', 8], ['boar', 3]], qun: [['boar', 1], ['bat', 3], ['serpent', 12], ['tigerb', 7]], magic: [['wisp', 1], ['slime', 1], ['skel', 4], ['icewisp', 7], ['golem', 9]], demon: [['imp', 1], ['spider', 1], ['golem', 10], ['ogre', 10], ['griffin', 16], ['wisp', 1], ['skel', 1]], wei: [['warhound', 3], ['griffin', 18]], shu: [['warhound', 4]], wu: [['bat', 5], ['serpent', 16]], yuan: [['warhound', 2], ['ogre', 12]] };
/* 병사 표시 */
const trName = u => u.mon ? CH[u.id].n + ' 무리' : TR[u.tr].n;
const menLook = u => u.mon ? LOOK[u.id] : menArch(u) ? bowMen(troopLook(u.tr, menFac(u))) : troopLook(u.tr, menFac(u)), menFac = u => u.side ? u.fac || 'dong' : u.guest ? u.fac || 'shu' : 'ally', menKey = u => u.mon ? 'B' + u.id : 'T' + u.tr + menFac(u) + (menArch(u) ? 'bow' : '');
