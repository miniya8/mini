// 전장. size 반폭[가로,세로], start 시작 자리, bases 거점, script 사건
// 사건 한 줄 = { when: D => 조건, do: D => 할 일 }. D 의 기능은 js/game/director.js 위쪽 설명 참고
const day = { top: '#2f7fd0', low: '#cfe6f2', sun: '#fff0d0', dir: [.5, .75, .35], cloud: .85, near: 48, far: 180 };
const dusk = { top: '#3a3f86', low: '#f0a878', sun: '#ffc890', dir: [-.7, .36, -.35], cloud: .9, amb: '#d8c8e8', gnd: '#8a5a48', rim: '#ffd0a0', near: 42, far: 165, sk: 2.9 };
const dawn = { top: '#5a86c8', low: '#f4d8c8', sun: '#ffe4c0', dir: [.75, .42, -.2], cloud: .7, rim: '#fff0e0', near: 40, far: 165 };
const snow = { top: '#6f94c0', low: '#dfe8f2', sun: '#fff4e4', dir: [.4, .6, .5], cloud: 1, amb: '#e8f0ff', gnd: '#a8b4c8', near: 34, far: 140, ak: 1.6 };
const hell = { top: '#1a0f34', low: '#a83a5a', sun: '#ff9a90', dir: [.35, .5, -.7], cloud: 1, amb: '#b8a0e0', gnd: '#5a2a40', rim: '#ff80a0', near: 36, far: 150, sk: 2.4, ak: 1.5 };
const G = { green: { a: 'grass', b: 'dirt', c: 'cobble', ca: '#d8e8b0' }, autumn: { a: 'moss', b: 'dirt', c: 'cobble', ca: '#e8c890', cb: '#e8c8a0' }, snow: { a: 'snow', b: 'dirt', c: 'cobble', cb: '#a89888', cc: '#c8d0e0' }, dark: { a: 'rock', b: 'bark', c: 'cobble', ca: '#c8a0c0', cb: '#a87888', cc: '#a898c0' } };
export const STAGES = [
  {
    id: 's1', n: '유등천 도강전', sub: '용문동 · 황건의 난', lv: 1, seed: 11, size: [58, 80], start: [0, 68], army: 'yellow', enemyC: '#e0a820', sky: day, ground: G.green, grass: ['#4c8a2c', '#b4d860'], bgm: 'battle_rock', boss: 'boss_final', air: { c: '#ffd0e0', s: 13, n: 160 }, city: Math.PI,
    d: '황건적이 유등천을 건너 용문동으로 몰려온다. 강을 건너 거점을 빼앗고 장각을 물리쳐라.', foes: ['hwaung', 'janggak'], mob: 26, river: { axis: 'x', at: 32, w: 6, amp: 3, c: '#3a90b8' }, bridges: [{ x: 0, z: 34, l: 24, w: 7, h: 1 }],
    roads: [{ w: 6, p: [[0, 78], [0, 20], [-28, 6], [-26, -18], [0, -40], [0, -60]] }, { w: 5, p: [[0, 20], [28, 4], [26, -20], [0, -40]] }],
    bases: [{ name: '본진', x: 0, z: 62, r: 11, team: 0, style: 'wood' }, { name: '서', x: -29, z: 2, r: 10, team: 1, style: 'wood', gate: [0, 2, 1] }, { name: '동', x: 29, z: -4, r: 10, team: 1, style: 'wood', gate: [0, 2, 3] }, { name: '황', x: 0, z: -58, r: 14, team: 1, style: 'stone', gate: [0], stone: 1 }],
    objects: [{ k: 'hall', x: 0, z: -69, c: 6 }, { k: 'stall', x: 9, z: 24, a: ['#e0503a', 1], r: .4, c: 1.6 }, { k: 'stall', x: -9, z: 23, a: ['#3a7ae0', 2], r: -.4, c: 1.6 }, { k: 'spikes', x: -6, z: -36, c: 1 }, { k: 'spikes', x: 6, z: -36, c: 1 }, { k: 'lantern', x: 4.6, z: 46 }, { k: 'lantern', x: -4.6, z: 46, r: Math.PI }],
    intro: [['semini', '유등천이 온통 노란 두건이네. 다리부터 건너자!'], ['honggu', '동서 거점을 먼저 뺏으면 사기가 확 꺾일 거야.']],
    script: [
      { do: D => { D.goal('다리를 건너 동·서 거점을 점령하라', () => D.enemyBase()); D.squad({ x: 0, z: 14, n: 34, form: 1, name: '황건 대군단' }); D.squad({ x: 0, z: 30, n: 14 }); } },
      { when: D => D.taken('서') || D.taken('동'), do: D => { D.say('hwaung', '감히 거점을! 이 화웅이 상대해 주마!'); D.officer('hwaung', { x: 0, z: -22 }); D.squad({ x: 0, z: -26, n: 24, to: 'hero' }); } },
      { when: D => D.taken('서') && D.taken('동'), do: D => { D.morale(20); D.say('honggu', '좋아, 길이 열렸어. 북쪽 본거지로 가자!'); D.goal('황건 본거지로 진격하라', { x: 0, z: -46 }); D.squad({ x: 0, z: -34, n: 46, form: 1, name: '황건 본대' }); } },
      { when: D => D.near(0, -52, 17), do: D => { D.bgm('boss_final'); D.officer('janggak', { x: 0, z: -62, boss: 1 }); D.squad({ x: 0, z: -56, n: 26, to: 'hero' }); D.goal('장각을 쓰러뜨려라', 'janggak'); } },
      { when: D => D.dead('janggak'), do: D => D.win() },
    ],
  },
  {
    id: 's2', n: '중리시장 방어전', sub: '중리동 · 폭군의 습격', lv: 4, seed: 22, size: [66, 62], start: [0, 6], army: 'dong', enemyC: '#8a2a5a', sky: dawn, ground: G.green, grass: ['#5a8a34', '#c0d870'], bgm: 'battle_epic', boss: 'boss_demon', city: 0, hold: '장',
    d: '동탁군이 중리시장의 빵을 노리고 세 갈래로 쳐들어온다. 시장을 지켜라.', foes: ['hahudon', 'hwaung', 'dongtak'], mob: 22,
    roads: [{ w: 7, stone: 1, p: [[0, 60], [0, -60]] }, { w: 7, stone: 1, p: [[-64, 0], [64, 0]] }],
    bases: [{ name: '장', x: 0, z: 0, r: 16, team: 0, style: 'open', stone: 1, keep: 1 }, { name: '북', x: 0, z: -48, r: 9, team: 1, style: 'wood', gate: [0] }, { name: '서', x: -50, z: 0, r: 9, team: 1, style: 'wood', gate: [1] }, { name: '동', x: 50, z: 0, r: 9, team: 1, style: 'wood', gate: [3] }],
    objects: [...[[-10, -9], [-6, -11], [7, -10], [11, -7], [-11, 8], [-7, 11], [8, 10], [11, 6]].map(([x, z], i) => ({ k: 'stall', x, z, a: [['#e0503a', '#3a7ae0', '#e8a020', '#3aa85a'][i % 4], i], r: Math.atan2(-x, -z), c: 1.7 })), { k: 'hall', x: 22, z: 24, r: Math.PI, c: 6 }, { k: 'hall', x: -24, z: -24, c: 6 }, { k: 'pagoda', x: -26, z: 26, a: [4], c: 4 }, ...[[-4.5, 20], [4.5, 20], [-4.5, -20], [4.5, -20], [20, 4.5], [20, -4.5], [-20, 4.5], [-20, -4.5]].map(([x, z]) => ({ k: 'lantern', x, z }))],
    intro: [['hadori', '우리 시장이야. 한 발짝도 못 들어온다!'], ['changgwoni', '세 갈래로 오겠군. 책에 나온 대로라면 북쪽이 먼저야.']],
    script: [
      { do: D => { D.goal('중리시장을 지켜라', { x: 0, z: 0 }); for (const [x, z] of [[0, -34], [-34, 0], [34, 0]]) D.squad({ x, z, n: 18, to: 'keep' }); } },
      { when: D => D.t > 22 || D.ko > 70, do: D => { D.say('hahudon', '북문으로 밀어붙여라!'); D.officer('hahudon', { x: 0, z: -40, to: 'keep' }); D.squad({ x: 0, z: -38, n: 36, form: 1, to: 'keep', name: '북쪽 대군단' }); D.goal('하후돈을 막아라', 'hahudon'); } },
      { when: D => D.dead('hahudon') || D.t > 110, do: D => { D.say('hwaung', '이번엔 동서에서 간다!'); D.officer('hwaung', { x: -42, z: 0, to: 'keep' }); D.squad({ x: 42, z: 0, n: 32, form: 1, to: 'keep', name: '동쪽 대군단' }); D.squad({ x: -40, z: 0, n: 20, to: 'keep' }); D.goal('동서의 적을 막아라', 'hwaung'); } },
      { when: D => D.dead('hahudon') && D.dead('hwaung'), do: D => { D.bgm('boss_demon'); D.say('dongtak', '쓸모없는 놈들! 이 동탁이 직접 빵을 가지러 가마!'); D.officer('dongtak', { x: 0, z: -46, boss: 1 }); D.squad({ x: 0, z: -42, n: 40, form: 1, to: 'keep', name: '동탁 친위대' }); D.goal('동탁을 쓰러뜨려라', 'dongtak'); } },
      { when: D => D.dead('dongtak'), do: D => D.win() },
    ],
  },
  {
    id: 's3', n: '계족산성 공성전', sub: '계족산 · 눈 덮인 성벽', lv: 7, seed: 33, size: [60, 84], start: [0, 72], army: 'wei', enemyC: '#4a48b0', sky: snow, ground: G.snow, grass: ['#8fa0a8', '#e8f0f4'], grassK: .35, leaf: '#dfe8ee', nTree: 60, bgm: 'battle_pursuit', boss: 'boss_final', air: { c: '#ffffff', s: 11, n: 420, v: [1.2, -1.6, .5] },
    d: '장료가 지키는 계족산성을 공략한다. 성 밖 두 거점을 빼앗아 성문을 열어라.', foes: ['jeonwi', 'jangnyo'], mob: 28,
    roads: [{ w: 7, p: [[0, 82], [0, -30]] }, { w: 5, p: [[0, 30], [-32, 22]] }, { w: 5, p: [[0, 30], [32, 18]] }, { w: 8, stone: 1, p: [[0, -24], [0, -66]] }],
    bases: [{ name: '본진', x: 0, z: 70, r: 10, team: 0, style: 'wood' }, { name: '서', x: -34, z: 22, r: 10, team: 1, style: 'wood', gate: [1] }, { name: '동', x: 34, z: 16, r: 10, team: 1, style: 'wood', gate: [3] }, { name: '성', x: 0, z: -48, r: 24, team: 1, style: 'stone', gate: [0], stone: 1, lock: 1 }],
    objects: [{ k: 'hall', x: 0, z: -64, a: [13, 8], c: 7 }, { k: 'pagoda', x: 15, z: -60, a: [5], c: 4 }, { k: 'hall', x: -15, z: -52, r: Math.PI / 2, a: [8, 6], c: 5 }, { k: 'spikes', x: -7, z: -14, c: 1 }, { k: 'spikes', x: 7, z: -14, c: 1 }, { k: 'spikes', x: -12, z: -12, c: 1 }, { k: 'spikes', x: 12, z: -12, c: 1 }],
    intro: [['jaun', '성문은 안쪽 도르래로 잠겨 있습니다. 바깥 거점을 끊어야 열립니다.'], ['semini', '좋아, 양쪽부터 치자!']],
    script: [
      { do: D => { D.lock('성', 1); D.goal('동·서 거점을 점령해 성문을 열어라', () => D.enemyBase()); D.squad({ x: 0, z: 40, n: 40, form: 1, name: '선봉 대군단' }); D.squad({ x: -20, z: 26, n: 14 }); D.squad({ x: 20, z: 24, n: 14 }); } },
      { when: D => D.taken('서') || D.taken('동'), do: D => { D.say('jeonwi', '더는 못 간다. 이 전위를 넘어 봐라!'); D.officer('jeonwi', { x: 0, z: 2 }); D.squad({ x: 0, z: 0, n: 24, to: 'hero' }); } },
      { when: D => D.taken('서') && D.taken('동'), do: D => { D.lock('성', 0); D.morale(25); D.say('jaun', '성문이 열렸습니다! 돌격하십시오!'); D.goal('성 안으로 진격하라', { x: 0, z: -30 }); D.squad({ x: 0, z: -34, n: 50, form: 1, name: '산성 수비대' }); D.allies({ x: 0, z: 30, n: 26, to: '성' }); } },
      { when: D => D.near(0, -44, 17), do: D => { D.bgm('boss_final'); D.officer('jangnyo', { x: 0, z: -56, boss: 1 }); D.squad({ x: 0, z: -52, n: 24, to: 'hero' }); D.goal('장료를 쓰러뜨려라', 'jangnyo'); } },
      { when: D => D.dead('jangnyo'), do: D => D.win() },
    ],
  },
  {
    id: 's4', n: '엑스포 다리 사수', sub: '갑천 · 대전의 장판교', lv: 10, seed: 44, size: [56, 86], start: [0, 34], army: 'wei', enemyC: '#4a48b0', sky: day, ground: G.green, grass: ['#4c8a3c', '#a8d068'], bgm: 'battle_stand', boss: 'boss_demon', air: { c: '#ffffff', s: 9, n: 100 }, city: Math.PI, hold: '남',
    d: '조조의 대군이 엑스포 다리를 건너려 한다. 다리에서 막아 내고, 건너가 조조를 쳐라.', foes: ['hahudon', 'jangnyo', 'jojo'], mob: 26, river: { axis: 'x', at: 0, w: 13, amp: 2, c: '#2f7fb0' }, bridges: [{ x: 0, z: 0, l: 40, w: 12, h: 2, style: 'expo' }],
    roads: [{ w: 9, stone: 1, p: [[0, 84], [0, -84]] }, { w: 5, p: [[0, -40], [-30, -44]] }, { w: 5, p: [[0, -40], [30, -46]] }],
    bases: [{ name: '남', x: 0, z: 44, r: 13, team: 0, style: 'stone', gate: [2, 0], stone: 1, keep: 1 }, { name: '서', x: -34, z: -46, r: 9, team: 1, style: 'wood', gate: [1] }, { name: '동', x: 34, z: -48, r: 9, team: 1, style: 'wood', gate: [3] }, { name: '조', x: 0, z: -68, r: 13, team: 1, style: 'stone', gate: [0], stone: 1 }],
    objects: [{ k: 'hanbit', x: 34, z: 62, s: .8, c: 9 }, { k: 'hall', x: -30, z: 64, r: 2.4, c: 6 }, { k: 'lantern', x: 7.5, z: 26 }, { k: 'lantern', x: -7.5, z: 26, r: Math.PI }],
    intro: [['changgwoni', '여긴 장판교 그 자체잖아! 감격이야!'], ['hadori', '구경은 나중에. 다리로 다 몰려온다!']],
    script: [
      { do: D => { D.goal('다리를 건너오는 적을 막아라 (120명)', { x: 0, z: 0 }); D.squad({ x: 0, z: -16, n: 44, form: 1, to: 'keep', name: '도하 대군단' }); } },
      { when: D => D.ko > 50, do: D => { D.say('hahudon', '밀어라! 다리만 건너면 이긴다!'); D.officer('hahudon', { x: 0, z: -24, to: 'keep' }); D.squad({ x: 0, z: -26, n: 34, to: 'keep' }); } },
      { when: D => D.ko > 120, do: D => { D.morale(20); D.say('semini', '적이 주춤한다. 이제 우리가 건너자!'); D.goal('강 건너 거점을 점령하라', () => D.enemyBase()); D.squad({ x: 0, z: -34, n: 36, form: 1, name: '강북 대군단' }); D.allies({ x: 0, z: 26, n: 26, to: 'enemy' }); } },
      { when: D => D.taken('서') || D.taken('동'), do: D => { D.say('jangnyo', '합비에서 못다 한 싸움, 여기서 하자.'); D.officer('jangnyo', { x: 0, z: -48 }); D.squad({ x: 0, z: -50, n: 22, to: 'hero' }); } },
      { when: D => D.dead('hahudon') && D.dead('jangnyo'), do: D => { D.bgm('boss_demon'); D.officer('jojo', { x: 0, z: -72, boss: 1 }); D.squad({ x: 0, z: -58, n: 46, form: 1, name: '호표기' }); D.goal('조조를 쓰러뜨려라', 'jojo'); } },
      { when: D => D.dead('jojo'), do: D => D.win() },
    ],
  },
  {
    id: 's5', n: '보문산 호로관', sub: '보문산 · 비장 여포', lv: 13, seed: 55, size: [60, 80], start: [0, 68], army: 'dong', enemyC: '#8a2a5a', sky: dusk, ground: G.autumn, grass: ['#9a7a30', '#e8c060'], leaf: '#e8842a', nTree: 64, bgm: 'battle_rock', boss: 'boss_final', air: { c: '#ff9a3a', s: 14, n: 260 },
    d: '노을 진 보문산에 여포가 나타났다. 하늘과 땅에 그를 당할 자가 있을까.', foes: ['sonchaek', 'jangbi', 'yeopo'], mob: 30,
    roads: [{ w: 7, p: [[0, 78], [-10, 40], [10, 10], [0, -30], [0, -60]] }, { w: 5, p: [[10, 10], [34, -6]] }, { w: 5, p: [[-6, 34], [-34, 20]] }],
    bases: [{ name: '본진', x: 0, z: 66, r: 10, team: 0, style: 'wood' }, { name: '서', x: -36, z: 20, r: 10, team: 1, style: 'wood', gate: [1] }, { name: '동', x: 36, z: -8, r: 10, team: 1, style: 'wood', gate: [3] }, { name: '관', x: 0, z: -56, r: 17, team: 1, style: 'stone', gate: [0], stone: 1 }],
    objects: [{ k: 'hall', x: 0, z: -70, a: [12, 7], c: 6 }, { k: 'pagoda', x: -24, z: -30, a: [5], c: 4 }, { k: 'spikes', x: -6, z: -32, c: 1 }, { k: 'spikes', x: 6, z: -32, c: 1 }],
    intro: [['gwanu', '저 깃발… 여포로군. 방심하지 마시오.'], ['honggu', '정보로는, 셋이 붙어도 못 이겼다던데.']],
    script: [
      { do: D => { D.goal('관문으로 진격하라', () => D.enemyBase()); D.squad({ x: 0, z: 34, n: 40, form: 1, name: '관문 선봉대' }); D.officer('sonchaek', { x: 8, z: 12 }); D.squad({ x: 8, z: 10, n: 18 }); } },
      { when: D => D.dead('sonchaek'), do: D => { D.say('jangbi', '술맛 떨어지게! 내가 상대해 주마!'); D.officer('jangbi', { x: 0, z: -20 }); D.squad({ x: 0, z: -22, n: 34, form: 1, name: '취호대' }); } },
      { when: D => D.t > 75, do: D => { D.bgm('boss_final'); D.say('yeopo', '재미있는 놈들이 있군. 놀아 주지.'); D.officer('yeopo', { x: 0, z: -34, boss: 1, to: 'hero' }); D.goal('여포가 나타났다! 힘을 모아 쓰러뜨려라', 'yeopo'); D.squad({ x: 0, z: -36, n: 40, to: 'hero' }); } },
      { when: D => D.dead('yeopo'), do: D => D.win() },
    ],
  },
  {
    id: 's6', n: '한빛탑 결전', sub: '엑스포 광장 · 갈라진 하늘', lv: 16, seed: 66, size: [64, 74], start: [0, 62], army: 'demon', enemyC: '#a01a4a', sky: hell, ground: G.dark, grass: ['#4a2a4a', '#a0507a'], grassK: .6, leaf: '#8a3a6a', nTree: 34, bgm: 'battle_epic', boss: 'boss_demon', air: { c: '#ff5a6a', s: 12, n: 320, glow: 2.4, v: [.6, 1.1, .4] }, city: 0,
    d: '하늘의 균열 아래, 마왕이 한빛탑을 차지했다. 대전의 마지막 싸움이 시작된다.', foes: ['jojo', 'yeopo', 'mawang'], mob: 30,
    roads: [{ w: 12, stone: 1, p: [[0, 72], [0, -50]] }, { w: 6, stone: 1, p: [[-40, 6], [40, 6]] }],
    bases: [{ name: '본진', x: 0, z: 60, r: 10, team: 0, style: 'wood' }, { name: '서', x: -40, z: 6, r: 11, team: 1, style: 'stone', gate: [1] }, { name: '동', x: 40, z: 6, r: 11, team: 1, style: 'stone', gate: [3] }, { name: '탑', x: 0, z: -34, r: 19, team: 1, style: 'open', stone: 1, lock: 1 }],
    objects: [{ k: 'hanbit', x: 0, z: -62, c: 11 }, ...[[-14, -14], [14, -14], [-16, 26], [16, 26]].map(([x, z]) => ({ k: 'spikes', x, z, c: 1.2 }))],
    intro: [['semini', '한빛탑이 저 꼴이라니… 오늘 다 돌려놓자.'], ['changgwoni', '마지막 장이야. 같이 넘기자.']],
    script: [
      { do: D => { D.goal('동·서 제단을 점령해 결계를 깨라', () => D.enemyBase()); D.squad({ x: 0, z: 34, n: 44, form: 1, name: '망자의 군단' }); D.squad({ x: 0, z: 10, n: 26 }); } },
      { when: D => D.taken('서') || D.taken('동'), do: D => { D.say('jojo', '마왕의 힘, 나쁘지 않더군.'); D.officer('jojo', { x: 0, z: 0 }); D.squad({ x: 0, z: -4, n: 28, to: 'hero' }); } },
      { when: D => D.taken('서') && D.taken('동'), do: D => { D.say('yeopo', '이번엔 봐주지 않는다!'); D.officer('yeopo', { x: 0, z: -14 }); D.squad({ x: 0, z: -16, n: 44, form: 1, name: '흑기병단' }); D.goal('여포를 물리쳐라', 'yeopo'); } },
      { when: D => D.dead('jojo') && D.dead('yeopo'), do: D => { D.bgm('boss_demon'); D.officer('mawang', { x: 0, z: -38, boss: 1 }); D.goal('마왕을 쓰러뜨려라', 'mawang'); D.squad({ x: 0, z: -30, n: 40, to: 'hero' }); } },
      { when: D => D.dead('mawang'), do: D => D.win() },
    ],
  },
];
export const ENDLESS = { id: 'endless', n: '무한 난전', sub: '갑천 둔치 · 끝없는 물결', lv: 5, seed: 77, size: [46, 46], start: [0, 8], army: 'red', enemyC: '#c8382e', sky: dusk, ground: G.autumn, grass: ['#8a8a34', '#e0c860'], leaf: '#d8a030', nTree: 30, bgm: 'battle_rock', boss: 'boss_final', air: { c: '#ffb060', s: 12, n: 180 }, endless: 1, d: '쓰러질 때까지 밀려오는 적을 막는다. 물결마다 적장이 강해진다.', foes: [], mob: 0, roads: [{ w: 16, p: [[0, -44], [0, 44]] }, { w: 16, p: [[-44, 0], [44, 0]] }], bases: [{ name: '중', x: 0, z: 0, r: 12, team: 0, style: 'open', stone: 1 }], objects: [], intro: [['honggu', '끝이 없대. 버틴 만큼 보수가 오른다던데?']], script: [] };
export const VERSUS = { id: 'vs', n: '엑스포 쟁탈전', sub: '엑스포 광장 · 청군 대 홍군', lv: 1, seed: 88, size: [54, 66], start: [0, 56], start2: [0, -56], army: 'red', enemyC: '#c8382e', sky: day, ground: G.green, grass: ['#4c8a2c', '#b4d860'], nTree: 34, bgm: 'battle_pursuit', boss: 'boss_final', air: { c: '#ffd0e0', s: 12, n: 120 }, city: Math.PI / 2, versus: 1, d: '거점을 빼앗고 상대 장수를 쓰러뜨려 먼저 점수를 채운다.', foes: [], mob: 16, river: { axis: 'x', at: 0, w: 5, amp: 1, c: '#3a90b8' }, bridges: [{ x: 0, z: 0, l: 20, w: 10, h: 1.1, style: 'expo' }], roads: [{ w: 7, stone: 1, p: [[0, 64], [0, -64]] }, { w: 5, p: [[-34, 24], [34, 24]] }, { w: 5, p: [[-34, -24], [34, -24]] }], bases: [{ name: '청', x: 0, z: 54, r: 10, team: 0, style: 'wood' }, { name: '홍', x: 0, z: -54, r: 10, team: 1, style: 'wood' }, { name: '남', x: -34, z: 24, r: 9, team: 0, style: 'open' }, { name: '북', x: 34, z: -24, r: 9, team: 1, style: 'open' }, { name: '동', x: 34, z: 24, r: 9, team: 0, style: 'open' }, { name: '서', x: -34, z: -24, r: 9, team: 1, style: 'open' }], objects: [{ k: 'hanbit', x: 46, z: 0, s: .6, c: 7 }], intro: [], script: [] };
export const stageOf = id => id === 'endless' ? ENDLESS : id === 'vs' ? VERSUS : STAGES.find(s => s.id === id);
