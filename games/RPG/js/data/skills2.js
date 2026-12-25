/* skills2.js — 스킬 대량 추가. 지략·치유·보조 계열 중심. 병과에는 맨 아래 GIVE 표로 나눠 준다
   새 효과: mpg 책략 나눔 · mpd 책략 빼앗기 · dispel 강화 해제 · self 자기 체력 소모(비율) · chain 튀는 번개 수 · up 아군에게 함께 거는 강화
   act 종류: summon 허수 병사 · blink 축지 · camp 진지 구축 · swap 자리 바꾸기 */
'use strict';
Object.assign(ST, { ward: ['보호막', '#8af0ff'], mark: ['표적', '#ff4a7a'], focus: ['집중', '#ffd24a'], thorn: ['가시', '#a8d84a'], undying: ['불굴', '#fff0b0'], flow: ['기운', '#7a9aff'], dull: ['둔감', '#9a7ab0'] });
BAD.push('mark', 'dull');
Object.assign(SK, {
  /* ── 지략 ── */
  estrange: { n: '이간계', ico: 'conversation', tp: 'mag', mp: 11, mul: .3, rng: [1, 5], ar: 0, st: ['conf', 2, .7], st2: ['atkDn', 2, 1], fx: 'arcane3', d: '적 하나를 70% 혼란시키고 공격을 낮춘다' },
  emptyfort: { n: '공성계', ico: 'castle', tp: 'buff', foe: 1, mp: 16, rng: [0, 0], ar: 3, st: ['root', 1, .8], st2: ['atkDn', 2, .8], fx: 'smoke', d: '성문을 열어 두고 거문고를 탄다. 반경 3칸 적이 멈춰 선다' },
  chainplot: { n: '연환계', ico: 'linked-rings', tp: 'mag', mp: 16, mul: .7, rng: [1, 5], ar: 1, st: ['root', 2, .75], st2: ['mark', 2, 1], fx: 'arcane1', d: '십자 범위 적을 함께 묶고 표적으로 만든다' },
  selfharm: { n: '고육계', ico: 'drop', tp: 'buff', mp: 6, self: .15, rng: [0, 0], ar: 2, st: ['atkUp', 3, 1], st2: ['focus', 3, 1], fx: 'firesign', d: '내 체력 15%를 버려 반경 2칸 아군의 공격과 필살을 올린다' },
  spyglass: { n: '천리안', ico: 'eye-target', tp: 'mag', mp: 9, mul: 0, rng: [1, 8], ar: 2, st: ['mark', 3, 1], fx: 'spark', d: '먼 곳 반경 2칸의 적을 표적으로 만든다. 받는 피해 +20%' },
  dispel: { n: '파진법', ico: 'cracked-shield', tp: 'mag', mp: 10, mul: .6, rng: [1, 5], ar: 1, dispel: 1, st: ['defDn', 2, .8], fx: 'arcane1', d: '십자 범위 적의 강화를 모두 지우고 방어를 낮춘다' },
  absorb: { n: '흡성대법', ico: 'vortex', tp: 'mag', mp: 8, mul: .7, rng: [1, 3], ar: 0, mpd: 9, fx: 'arcane6', d: '적의 책략을 빼앗아 내 것으로 만든다' },
  miasma: { n: '독무', ico: 'poison-gas', tp: 'mag', mp: 18, mul: .5, rng: [1, 5], ar: 2, st: ['poison', 3, .9], st2: ['dull', 2, .7], fx: 'smoke', d: '반경 2칸 독안개. 지력도 흐려진다' },
  darkveil: { n: '암흑진', ico: 'moon', tp: 'mag', mp: 17, mul: .8, rng: [1, 5], ar: 2, st: ['slow', 2, 1], st2: ['atkDn', 2, .8], fx: 'arcane6', d: '반경 2칸을 어둠으로 덮어 느리고 약하게' },
  chainbolt: { n: '연쇄 번개', ico: 'lightning-storm', tp: 'mag', mp: 18, mul: 1.05, rng: [1, 5], ar: 0, el: 'thunder', chain: 3, fx: 'blue', d: '벼락이 가까운 적 셋에게 더 튄다' },
  firestorm: { n: '화우', ico: 'fire-wave', tp: 'mag', mp: 24, mul: 1.15, rng: [2, 6], ar: 2, el: 'fire', burn: 1, fx: 'fire', d: '먼 곳 반경 2칸에 불비를 내린다' },
  frostnova: { n: '설화난무', ico: 'snowflake-1', tp: 'mag', mp: 20, mul: 1.1, rng: [0, 0], ar: 2, el: 'water', st: ['root', 1, .7], fx: 'water4', d: '내 주위 2칸을 얼린다. 다가온 적을 떼어 낼 때' },
  stardoom: { n: '별의 심판', ico: 'falling-star', tp: 'mag', mp: 24, mul: 2.3, rng: [1, 6], ar: 0, fx: 'zapball', d: '적 하나에게 별을 떨군다. 230%' },
  phantom_army: { n: '초목개병', ico: 'backup', tp: 'act', act: 'summon', mp: 16, rng: [1, 2], d: '풀과 나무를 병사로 보이게 한다. 허수 부대 하나가 스스로 싸운다' },
  blink: { n: '축지법', ico: 'portal', tp: 'act', act: 'blink', mp: 8, rng: [1, 6], d: '여섯 칸 안의 빈 곳으로 순식간에 옮겨 간다' },
  swapfate: { n: '금선탈각', ico: 'cycle', tp: 'act', act: 'swap', mp: 10, rng: [1, 5], d: '아군과 자리를 바꾸고 둘 다 보호막을 얻는다' },
  mastermindplan: { n: '필승의 계', ico: 'scroll-unfurled', tp: 'buff', mp: 26, rng: [0, 0], ar: 3, st: ['focus', 3, 1], st2: ['flow', 3, 1], fx: 'light2', d: '반경 3칸 아군의 필살 +25%, 매턴 책략 +3' },
  /* ── 치유 ── */
  firstaid: { n: '응급 처치', ico: 'first-aid-kit', tp: 'heal', mp: 11, mul: .55, troop: .1, rng: [0, 1], ar: 0, xr: .7, fx: 'nature', d: '옆 칸까지, 체력을 조금 회복한다. 회복한 만큼 경험치를 얻는다' },
  herbs: { n: '탕약', ico: 'herbs-bundle', tp: 'heal', mp: 10, mul: .55, rng: [0, 3], ar: 0, clean: 1, up: ['regen', 3], fx: 'nature', d: '상태이상을 풀고 3턴 동안 계속 회복' },
  lifelink: { n: '생명 나눔', ico: 'hearts', tp: 'heal', mp: 6, self: .18, mul: 2, rng: [1, 4], ar: 0, fx: 'heart', d: '내 체력 18%를 덜어 아군을 크게 살린다' },
  sanctuary: { n: '성역', ico: 'temple-gate', tp: 'heal', mp: 24, mul: .7, rng: [0, 3], ar: 2, up: ['ward', 2], fx: 'light2', d: '반경 2칸 회복, 2턴 동안 보호막' },
  miracle: { n: '기적의 손', ico: 'prayer', tp: 'heal', mp: 30, mul: 3.2, troop: .8, clean: 1, rng: [0, 3], ar: 0, fx: 'heart', d: '아군 하나를 거의 완전히 되살린다' },
  fieldward: { n: '야전 병동', ico: 'healing', tp: 'heal', mp: 20, mul: .55, troop: .35, rng: [0, 0], ar: 3, fx: 'nature', d: '반경 3칸의 모든 아군을 돌본다' },
  recruitcall: { n: '의병 소집', ico: 'rally-the-troops', tp: 'heal', mp: 18, mul: .2, troop: .4, rng: [0, 0], ar: 2, fx: 'firesign', d: '반경 2칸 아군의 병사를 40% 채운다' },
  barrier: { n: '보호의 부적', ico: 'charm', tp: 'buff', mp: 8, rng: [0, 4], ar: 0, st: ['ward', 3, 1], fx: 'light2', d: '아군 하나가 받는 피해 -30%, 3턴' },
  barrier2: { n: '수호의 빛', ico: 'shield-echoes', tp: 'buff', mp: 20, rng: [0, 3], ar: 2, st: ['ward', 3, 1], fx: 'light2', d: '반경 2칸 아군이 받는 피해 -30%' },
  oath: { n: '불사의 맹세', ico: 'heart-wings', tp: 'buff', mp: 16, rng: [0, 3], ar: 0, st: ['undying', 2, 1], fx: 'light2', d: '아군 하나가 쓰러질 공격을 한 번 견딘다' },
  /* ── 보조 ── */
  chant: { n: '집중의 노래', ico: 'lyre', tp: 'buff', mp: 10, rng: [0, 3], ar: 1, st: ['focus', 3, 1], fx: 'light3', d: '십자 범위 아군의 필살 +25%' },
  tempo: { n: '전장의 박자', ico: 'drum', tp: 'buff', mp: 14, rng: [0, 0], ar: 2, st: ['flow', 3, 1], st2: ['spd', 1, 1], fx: 'firesign', d: '반경 2칸 아군이 매턴 책략 +3, 이번 턴 이동 +2' },
  givemp: { n: '기운 나눔', ico: 'concentration-orb', tp: 'buff', mp: 16, mpg: 14, rng: [1, 3], ar: 0, st: ['flow', 1, 1], fx: 'spark', d: '아군 하나의 책략을 14 채워 준다' },
  lullaby: { n: '자장가', ico: 'musical-notes', tp: 'buff', foe: 1, mp: 16, rng: [1, 4], ar: 1, st: ['stun', 1, .5], st2: ['dull', 2, .8], fx: 'heart', d: '십자 범위 적을 50% 재우고 지력을 낮춘다' },
  jeer: { n: '야유', ico: 'shouting', tp: 'buff', foe: 1, mp: 8, rng: [1, 4], ar: 0, st: ['atkDn', 3, 1], st2: ['mark', 2, 1], fx: 'cross', d: '적 하나의 기를 꺾고 표적으로 만든다' },
  chorus: { n: '불굴의 합창', ico: 'trumpet-flag', tp: 'buff', mp: 34, rng: [0, 0], ar: 2, st: ['undying', 1, 1], st2: ['defUp', 2, 1], fx: 'light2', d: '반경 2칸 아군이 한 턴 동안 쓰러지지 않는다' },
  thorns: { n: '가시 갑옷', ico: 'spiked-armor', tp: 'buff', mp: 9, rng: [0, 2], ar: 0, st: ['thorn', 3, 1], st2: ['defUp', 3, 1], fx: 'nature', d: '받은 피해의 25%를 되돌려 준다' },
  shroud: { n: '그림자 장막', ico: 'cloak', tp: 'buff', mp: 18, rng: [0, 0], ar: 1, st: ['stealth', 2, 1], fx: 'smoke', d: '인접한 아군까지 함께 숨는다' },
  build: { n: '진지 구축', ico: 'campfire', tp: 'act', act: 'camp', mp: 12, rng: [1, 1], d: '옆 칸에 병영을 세운다. 방어 +25%, 매턴 회복' },
  /* ── 무예 ── */
  triple: { n: '삼연격', ico: 'sword-clash', tp: 'atk', mp: 13, mul: .58, hits: 3, d: '58% 위력으로 세 번 벤다' },
  lionheart: { n: '배수진', ico: 'swords-emblem', tp: 'buff', mp: 12, rng: [0, 0], ar: 1, st: ['atkUp', 2, 1], st2: ['undying', 1, 1], fx: 'firesign', d: '인접 아군까지 공격이 오르고 한 턴 버틴다' },
  lancedance: { n: '창의 춤', ico: 'spinning-sword', tp: 'aoe', mp: 14, mul: 1, rng: [0, 0], ar: 1, push: 1, fx: 'light4', d: '인접한 적 모두를 100%로 치고 밀어낸다' },
  hamstring: { n: '발목 베기', ico: 'boots', tp: 'atk', mp: 7, mul: 1, st: ['slow', 2, 1], d: '위력 100%, 2턴 둔화' },
  hoofbeat: { n: '말발굽 소리', ico: 'horse-head', tp: 'buff', foe: 1, mp: 12, rng: [0, 0], ar: 2, st: ['slow', 2, 1], st2: ['defDn', 2, .7], fx: 'cross', d: '반경 2칸 적의 발과 방어를 흔든다' },
  firearrow: { n: '화전', ico: 'flaming-arrow', tp: 'aoe', mp: 12, mul: .9, rng: [2, 5], ar: 1, el: 'fire', burn: 1, fx: 'arrow', d: '불화살. 십자 90%, 숲과 갑판을 태운다' },
  pin: { n: '그림자 꿰기', ico: 'arrow-cluster', tp: 'atk', mp: 10, mul: 1.05, st: ['root', 1, .75], d: '위력 105%, 75%로 발을 묶는다' },
  thrupin: { n: '관통시', ico: 'winged-arrow', tp: 'aoe', mp: 17, mul: 1.25, rng: [1, 5], line: 5, fx: 'light1', d: '직선 다섯 칸을 꿰뚫는 화살. 125%' },
  powder: { n: '화약통', ico: 'dynamite', tp: 'aoe', mp: 16, mul: 1.1, rng: [1, 3], ar: 1, el: 'fire', burn: 1, push: 1, fx: 'boom', d: '십자 110%, 불을 내고 밀쳐낸다' },
  thunderdrum: { n: '자명고', ico: 'drum', tp: 'buff', foe: 1, mp: 14, rng: [0, 0], ar: 4, st: ['mark', 2, 1], st2: ['atkDn', 1, .8], fx: 'cross', d: '스스로 우는 북. 반경 4칸 적이 드러난다' }
});
/* 인물 고유 특기 */
Object.assign(PS, {
  drifter: ['각성의 인', '경험치 1.6배. 적을 쓰러뜨리면 한 번 더 행동한다. 그 행동의 피해는 25% 줄고, 다시 쓰려면 3턴이 지나야 한다'], conquer: ['정복자', '적을 쓰러뜨릴 때마다 공격 +6% (최대 +30%)'], laststand: ['결사', '체력이 낮을수록 강해진다. 최대 +35%'], fortress: ['난공불락', '방어 지형 위에서 받는 피해 -20%'], salsu: ['살수의 지혜', '물가의 적에게 피해 +25%'],
  hwarang: ['화랑의 기상', '나보다 강한 적에게 피해 +18%'], unite: ['삼한일통', '2칸 안의 아군 하나마다 피해 +4%'], grace: ['자비의 덕', '2칸 안의 아군이 매턴 책략 +2, 체력 5% 회복'], devotion: ['일편단심', '주인공 2칸 안에서 받는 피해 -18%'], tide: ['바다의 왕', '물가에 있을 때 공격 +15%, 방어 +10%']
});
/* 병과별로 더 배우는 스킬 */
const GIVE = {
  sagehero: 'dispel', oracle: 'stardoom', archsage: 'stardoom,firestorm', starlord: 'mastermindplan', transcend: 'chainbolt', chrono: 'swapfate', trickster: 'blink', emperor: 'lionheart', returnee: 'firstaid',
  sword: 'triple', kensei: 'lionheart', guard: 'thorns', crusader: 'barrier', royal: 'lionheart', ironwall: 'thorns', spear: 'hamstring', pike: 'lancedance', lanceguard: 'thorns', cav: 'hamstring', ironcav: 'hoofbeat', tigercav: 'hoofbeat', cavgod: 'lionheart',
  bow: 'pin', archer: 'firearrow', xbow: 'thrupin', sagitta: 'thrupin', trapper: 'pin', bolter: 'firearrow', hawkeye: 'spyglass',
  strat: 'spyglass', advisor: 'estrange,dispel', sorcerer: 'chainbolt,absorb', grand: 'emptyfort,chainplot', stormer: 'chainbolt,darkveil', plotter: 'estrange,miasma,selfharm', frostmage: 'frostnova', wolong: 'phantom_army,mastermindplan,emptyfort', mastermind: 'chainplot,absorb,phantom_army', elementalist: 'firestorm,frostnova,chainbolt', skydragon: 'stardoom,mastermindplan,swapfate', primal: 'firestorm,stardoom,blink',
  doctor: 'firstaid,barrier', healer: 'herbs,fieldward', taoist: 'blink,barrier,miasma', saint: 'sanctuary,barrier2,oath', warpriest: 'recruitcall,lifelink', bishop: 'miracle,sanctuary,chorus', divine: 'miracle,barrier2', battlesage: 'sanctuary,oath', lifegod: 'miracle,chorus,sanctuary', avatar: 'miracle,barrier2',
  thief: 'hamstring', ninja: 'blink', ranger: 'pin', shadow: 'shroud,blink', bandit: 'absorb', nightblade: 'shroud', robinhood: 'shroud', phantom: 'swapfate',
  dancer: 'chant,jeer', singer: 'tempo,lullaby,givemp', bladedance: 'triple', diva: 'chant,barrier2', idol: 'tempo,lullaby,givemp', swordidol: 'oath,chant', goddess: 'chorus,sanctuary', songstress: 'chorus,tempo,lullaby', stormdance: 'chant', muse: 'chorus,miracle,mastermindplan', bloomdancer: 'chorus',
  engineer: 'build,powder', bomber: 'powder,firearrow', strong: 'thorns', thunderer: 'powder', wrecker: 'lionheart', colossus: 'thorns', cannoneer: 'firestorm'
};
for (const k in GIVE) if (CL[k]) for (const s of GIVE[k].split(',')) { if (!SK[s]) throw Error('스킬 ' + s); if (!CL[k].sk.includes(s)) CL[k].sk.push(s); }
