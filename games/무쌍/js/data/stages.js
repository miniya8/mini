// 전장. size 반폭[가로,세로], start 시작 자리, bases 거점, script 사건
// 거점 한 곳 = b(이름, x, z, 반지름, 갈래, 그 밖의 것). 갈래: camp 병영, supply 보급소, arms 무기고. elite 로 지키는 정예를 고를 수 있다
// elite 는 이 전장에 나오는 정예 목록. 정예의 능력치는 js/data/heroes.js, 기술은 js/data/moves.js 의 BOSS
// 사건 한 줄 = { when: D => 조건, do: D => 할 일 }. D 의 기능은 js/game/director.js 위쪽 설명 참고
const day = { top: '#2f7fd0', low: '#cfe6f2', sun: '#fff0d0', dir: [.5, .75, .35], cloud: .85, near: 48, far: 180 };
const dusk = { top: '#3a3f86', low: '#f0a878', sun: '#ffc890', dir: [-.7, .36, -.35], cloud: .9, amb: '#d8c8e8', gnd: '#8a5a48', rim: '#ffd0a0', near: 42, far: 165, sk: 2.9 };
const dawn = { top: '#5a86c8', low: '#f4d8c8', sun: '#ffe4c0', dir: [.75, .42, -.2], cloud: .7, rim: '#fff0e0', near: 40, far: 165 };
const snow = { top: '#6f94c0', low: '#dfe8f2', sun: '#fff4e4', dir: [.4, .6, .5], cloud: 1, amb: '#e8f0ff', gnd: '#a8b4c8', near: 34, far: 140, ak: 1.6 };
const hell = { top: '#1a0f34', low: '#a83a5a', sun: '#ff9a90', dir: [.35, .5, -.7], cloud: 1, amb: '#b8a0e0', gnd: '#5a2a40', rim: '#ff80a0', near: 36, far: 150, sk: 2.4, ak: 1.5 };
const G = { green: { a: 'grass', b: 'dirt', c: 'cobble', ca: '#d8e8b0' }, autumn: { a: 'moss', b: 'dirt', c: 'cobble', ca: '#e8c890', cb: '#e8c8a0' }, snow: { a: 'snow', b: 'dirt', c: 'cobble', cb: '#a89888', cc: '#c8d0e0' }, dark: { a: 'rock', b: 'bark', c: 'cobble', ca: '#c8a0c0', cb: '#a87888', cc: '#a898c0' } };
const night = { top: '#0c1436', low: '#3a4a86', sun: '#c8d8ff', dir: [-.4, .7, -.5], cloud: .7, amb: '#a8b8f0', gnd: '#4a4a6a', rim: '#a0c0ff', near: 38, far: 160, sk: 2.2, ak: 1.75 };
const mist = { top: '#8ab0a8', low: '#dcead8', sun: '#fff4d0', dir: [.5, .55, .5], cloud: 1, amb: '#e0f0e0', gnd: '#7a8a68', near: 20, far: 112, ak: 1.6 };
const CH = { camp: '兵', supply: '糧', arms: '武' };
const b = (name, x, z, r = 10, kind, o = {}) => ({ name, x, z, r, team: 1, style: 'wood', kind, ch: CH[kind], ...o });
const home = (x, z, r = 11, o = {}) => ({ name: '본진', x, z, r, team: 0, style: 'wood', ch: '本', ...o });
const fort = (name, x, z, r, o = {}) => ({ name, x, z, r, team: 1, style: 'stone', gate: [0], stone: 1, ch: '將', ...o });
const way = (w, ...p) => ({ w, p }), pave = (w, ...p) => ({ w, stone: 1, p });
// 강을 건너는 다리: 굽이치는 강의 한가운데에 맞춰 놓는다
const span = (r, xs, w = 8, l = r.w * 2 + 13, o = {}) => xs.map(x => ({ x, z: r.at + Math.sin(x * .045 + 1) * r.amp, l, w, h: 1.1, ...o }));
const R1 = { axis: 'x', at: 40, w: 6, amp: 3, c: '#3a90b8' }, R4 = { axis: 'x', at: 0, w: 13, amp: 2, c: '#2f7fb0' }, R8 = { axis: 'x', at: 0, w: 38, amp: 4, c: '#1f5a90' }, R12 = { axis: 'x', at: 30, w: 7, amp: 4, c: '#7a1c3a' };
const lamps = (...L) => L.map(([x, z]) => ({ k: 'lantern', x, z })), pikes = (...L) => L.map(([x, z]) => ({ k: 'spikes', x, z, c: 1 }));
export const STAGES = [
  // ───────── 1부
  {
    id: 's1', n: '유등천 도강전', sub: '용문동 · 황건의 난', lv: 1, seed: 11, size: [86, 112], start: [0, 98], army: 'yellow', enemyC: '#e0a820', sky: day, ground: G.green, grass: ['#4c8a2c', '#b4d860'], bgm: 'battle_rock', boss: 'boss_final', air: { c: '#ffd0e0', s: 13, n: 160 }, city: Math.PI, elite: ['e_axe', 'e_bow', 'e_mage'], crowdK: .9,
    d: '황건적이 유등천을 건너 용문동으로 몰려온다. 거점을 빼앗아 가며 강을 건너고, 본거지의 장각을 물리쳐라.', foes: ['hwaung', 'janggak'], river: R1, bridges: span(R1, [0, -48, 48]),
    roads: [way(7, [0, 110], [0, 20], [0, -66]), way(5, [0, 78], [-48, 66], [-48, 12], [-46, -40], [0, -66]), way(5, [0, 78], [48, 66], [50, 10], [48, -42], [0, -66]), way(4, [-48, 8], [50, 8])],
    bases: [home(0, 94), b('서쪽 나루', -48, 66, 9, 'supply'), b('동쪽 나루', 48, 66, 9, 'camp'), b('갈대밭 진지', 0, 8, 11, 'arms', { style: 'open' }), b('서쪽 보루', -52, 8, 10, 'camp'), b('동쪽 보루', 52, 6, 10, 'supply'), b('황건 곳간', -48, -46, 10, 'supply'), b('황건 병기창', 50, -48, 10, 'arms'), fort('황건 본거지', 0, -82, 16, { lock: 1 })],
    objects: [{ k: 'hall', x: 0, z: -95, c: 6 }, { k: 'stall', x: 11, z: 60, a: ['#e0503a', 1], r: .4, c: 1.6 }, { k: 'stall', x: -11, z: 59, a: ['#3a7ae0', 2], r: -.4, c: 1.6 }, ...pikes([-7, -56], [7, -56], [-20, -24], [20, -24]), ...lamps([5, 52], [-5, 52])],
    intro: [['semini', '유등천이 온통 노란 두건이네. 거점부터 하나씩 빼앗자!'], ['honggu', '거점을 지키는 정예를 잡으면 훨씬 빨리 무너질 거야.']],
    script: [
      { do: D => { D.need(4, '거점을 빼앗아 성문을 흔들어라'); D.squad({ x: 0, z: 58, n: 22 }); D.squad({ x: 0, z: 24, n: 34, form: 1, name: '황건 대군단' }); } },
      { when: D => D.count >= 1, do: D => { D.say('hwaung', '감히 거점을! 이 화웅이 상대해 주마!'); D.officer('hwaung', { x: 0, z: 14, to: 'hero' }); D.squad({ x: 0, z: 10, n: 22, to: 'hero' }); } },
      { when: D => D.count >= 4, do: D => { D.lock('황건 본거지', 0); D.morale(15); D.say('honggu', '본거지 성문이 열렸어. 북쪽으로 가자!'); D.goal('황건 본거지로 진격하라', { x: 0, z: -68 }); D.squad({ x: 0, z: -46, n: 44, form: 1, name: '황건 본대' }); } },
      { when: D => D.count >= 4 && D.near(0, -76, 19), do: D => { D.bgm('boss_final'); D.officer('janggak', { x: 0, z: -86, boss: 1 }); D.elite('e_mage', { x: -6, z: -82 }); D.squad({ x: 0, z: -80, n: 24, to: 'hero' }); D.goal('장각을 쓰러뜨려라', 'janggak'); } },
      { when: D => D.dead('janggak'), do: D => D.win() },
    ],
  },
  {
    id: 's2', n: '중리시장 방어전', sub: '중리동 · 폭군의 습격', lv: 4, seed: 22, size: [94, 90], start: [0, 6], army: 'dong', enemyC: '#8a2a5a', sky: dawn, ground: G.green, grass: ['#5a8a34', '#c0d870'], bgm: 'battle_epic', boss: 'boss_demon', city: 0, hold: '중리시장', elite: ['e_axe', 'e_dual', 'e_lance'],
    d: '동탁군이 중리시장의 빵을 노리고 사방에서 쳐들어온다. 시장을 지켜 낸 뒤 골목 거점을 되찾아라.', foes: ['hahudon', 'hwaung', 'dongtak'],
    roads: [pave(8, [0, 88], [0, -88]), pave(8, [-92, 0], [92, 0]), way(5, [-56, 52], [0, 0], [56, -50]), way(5, [56, 52], [0, 0], [-56, -50])],
    bases: [{ name: '중리시장', x: 0, z: 0, r: 16, team: 0, style: 'open', stone: 1, keep: 1, ch: '市' }, { ...b('남쪽 어귀', 0, 62, 10, 'supply'), team: 0 }, b('북쪽 큰길', 0, -68, 12, 'camp'), b('북서 골목', -56, -50, 10, 'arms'), b('북동 골목', 56, -50, 10, 'supply'), b('서쪽 차고', -72, 2, 10, 'camp'), b('동쪽 창고', 72, -2, 10, 'arms'), b('남서 골목', -56, 52, 9, 'supply'), b('남동 골목', 56, 52, 9, 'camp')],
    objects: [...[[-10, -9], [-6, -11], [7, -10], [11, -7], [-11, 8], [-7, 11], [8, 10], [11, 6]].map(([x, z], i) => ({ k: 'stall', x, z, a: [['#e0503a', '#3a7ae0', '#e8a020', '#3aa85a'][i % 4], i], r: Math.atan2(-x, -z), c: 1.7 })), { k: 'hall', x: 26, z: 28, r: Math.PI, c: 6 }, { k: 'hall', x: -28, z: -26, c: 6 }, { k: 'pagoda', x: -28, z: 26, a: [4], c: 4 }, { k: 'pagoda', x: 28, z: -26, a: [4], c: 4 }, ...lamps([-5, 22], [5, 22], [-5, -22], [5, -22], [22, 5], [22, -5], [-22, 5], [-22, -5], [-5, 42], [5, 42], [-5, -44], [5, -44])],
    intro: [['hadori', '우리 시장이야. 한 발짝도 못 들어온다!'], ['changgwoni', '사방에서 오겠군. 책에 나온 대로라면 북쪽이 먼저야.']],
    script: [
      { do: D => { D.goal('중리시장을 지켜라', { x: 0, z: 0 }); for (const [x, z] of [[0, -40], [-40, 0], [40, 0]]) D.squad({ x, z, n: 18, to: 'keep' }); D.elite('e_dual', { x: 0, z: -40, to: 'keep' }); } },
      { when: D => D.t > 24 || D.ko > 70, do: D => { D.say('hahudon', '북문으로 밀어붙여라!'); D.officer('hahudon', { x: 0, z: -46, to: 'keep' }); D.squad({ x: 0, z: -42, n: 36, form: 1, to: 'keep', name: '북쪽 대군단' }); D.goal('하후돈을 막아라', 'hahudon'); } },
      { when: D => D.dead('hahudon') || D.t > 120, do: D => { D.say('hwaung', '이번엔 동서에서 간다!'); D.officer('hwaung', { x: -48, z: 0, to: 'keep' }); D.squad({ x: 48, z: 0, n: 30, form: 1, to: 'keep', name: '동쪽 대군단' }); D.squad({ x: -44, z: 0, n: 20, to: 'keep' }); D.elite('e_axe', { x: 46, z: 4, to: 'keep' }); D.goal('동서의 적을 막아라', 'hwaung'); } },
      { when: D => D.dead('hahudon') && D.dead('hwaung'), do: D => { D.morale(20); D.say('hadori', '이제 우리 차례다. 골목을 되찾자!'); D.need(D.count + 3, '골목 거점을 되찾아라'); D.gn = D.count + 3; } },
      { when: D => D.gn && D.count >= D.gn, do: D => { D.bgm('boss_demon'); D.say('dongtak', '쓸모없는 놈들! 이 동탁이 직접 빵을 가지러 가마!'); D.officer('dongtak', { x: 0, z: -34, boss: 1, to: 'keep' }); D.squad({ x: 0, z: -30, n: 40, form: 1, to: 'keep', name: '동탁 친위대' }); D.goal('동탁을 쓰러뜨려라', 'dongtak'); } },
      { when: D => D.dead('dongtak'), do: D => D.win() },
    ],
  },
  {
    id: 's3', n: '계족산성 공성전', sub: '계족산 · 눈 덮인 성벽', lv: 7, seed: 33, size: [90, 118], start: [0, 104], army: 'wei', enemyC: '#4a48b0', sky: snow, ground: G.snow, grass: ['#8fa0a8', '#e8f0f4'], grassK: .35, leaf: '#dfe8ee', nTree: 56, bgm: 'battle_pursuit', boss: 'boss_final', air: { c: '#ffffff', s: 11, n: 420, v: [1.2, -1.6, .5] }, elite: ['e_guard', 'e_bow', 'e_lance'],
    d: '장료가 지키는 계족산성을 공략한다. 산자락의 거점 넷을 빼앗아 성문의 도르래를 끊어라.', foes: ['jeonwi', 'jangnyo'],
    roads: [way(7, [0, 116], [0, -44]), way(5, [0, 80], [-46, 68], [-60, 20], [-54, -30], [0, -40]), way(5, [0, 80], [48, 64], [60, 16], [54, -32], [0, -40]), way(5, [-60, 24], [60, 24]), pave(9, [0, -40], [0, -96])],
    bases: [home(0, 98, 10), b('서쪽 산채', -46, 70, 10, 'camp'), b('동쪽 산채', 48, 66, 10, 'supply'), b('눈밭 진지', 0, 28, 11, 'camp', { style: 'open' }), b('서쪽 망루', -62, 18, 10, 'arms'), b('동쪽 망루', 62, 14, 10, 'supply'), b('서문 앞진', -56, -34, 10, 'supply'), b('동문 앞진', 56, -36, 10, 'arms'), fort('계족산성', 0, -74, 26, { lock: 1, elite: ['e_guard', 'e_bow', 'e_lance'] })],
    objects: [{ k: 'hall', x: 0, z: -92, a: [13, 8], c: 7 }, { k: 'pagoda', x: 17, z: -88, a: [5], c: 4 }, { k: 'hall', x: -17, z: -78, r: Math.PI / 2, a: [8, 6], c: 5 }, ...pikes([-7, -36], [7, -36], [-13, -34], [13, -34], [-6, 52], [6, 52])],
    intro: [['jaun', '성문은 바깥 거점과 이어진 도르래로 잠겨 있습니다. 넷은 끊어야 열립니다.'], ['semini', '좋아, 한 바퀴 크게 돌자!']],
    script: [
      { do: D => { D.need(4, '거점을 빼앗아 성문을 열어라'); D.squad({ x: 0, z: 62, n: 38, form: 1, name: '선봉 대군단' }); D.squad({ x: -24, z: 50, n: 14 }); D.squad({ x: 24, z: 46, n: 14 }); } },
      { when: D => D.count >= 2, do: D => { D.say('jeonwi', '더는 못 간다. 이 전위를 넘어 봐라!'); D.officer('jeonwi', { x: 0, z: 6, to: 'hero' }); D.squad({ x: 0, z: 2, n: 24, to: 'hero' }); } },
      { when: D => D.count >= 4, do: D => { D.lock('계족산성', 0); D.morale(20); D.say('jaun', '성문이 열렸습니다! 돌격하십시오!'); D.goal('성 안으로 진격하라', { x: 0, z: -54 }); D.squad({ x: 0, z: -58, n: 46, form: 1, name: '산성 수비대' }); D.allies({ x: 0, z: -10, n: 26, to: '계족산성' }); } },
      { when: D => D.count >= 4 && D.near(0, -72, 20), do: D => { D.bgm('boss_final'); D.officer('jangnyo', { x: 0, z: -84, boss: 1 }); D.squad({ x: 0, z: -78, n: 24, to: 'hero' }); D.goal('장료를 쓰러뜨려라', 'jangnyo'); } },
      { when: D => D.dead('jangnyo'), do: D => D.win() },
    ],
  },
  {
    id: 's4', n: '엑스포 다리 사수', sub: '갑천 · 대전의 장판교', lv: 10, seed: 44, size: [88, 122], start: [0, 34], army: 'wei', enemyC: '#4a48b0', sky: day, ground: G.green, grass: ['#4c8a3c', '#a8d068'], bgm: 'battle_stand', boss: 'boss_demon', air: { c: '#ffffff', s: 9, n: 100 }, city: Math.PI, hold: '남쪽 다릿목', elite: ['e_lance', 'e_guard', 'e_bow'],
    d: '조조의 대군이 갑천을 건너려 한다. 다리에서 막아 내고, 강북의 거점을 빼앗아 조조를 쳐라.', foes: ['hahudon', 'jangnyo', 'jojo'], river: R4, bridges: [...span(R4, [0], 12, 40, { h: 2, style: 'expo' }), ...span(R4, [-52, 52], 7)],
    roads: [pave(9, [0, 120], [0, -120]), way(5, [0, 60], [-52, 48], [-52, -44], [0, -96]), way(5, [0, 60], [52, 48], [52, -44], [0, -96]), way(5, [-58, -84], [0, -60], [58, -86])],
    bases: [{ name: '남쪽 다릿목', x: 0, z: 54, r: 13, team: 0, style: 'stone', gate: [2, 0], stone: 1, keep: 1, ch: '守' }, { ...b('남서 초소', -54, 50, 9, 'supply'), team: 0 }, { ...b('남동 초소', 54, 50, 9, 'arms'), team: 0 }, b('북쪽 다릿목', 0, -34, 10, 'camp', { style: 'open' }), b('갑천 서안', -54, -42, 10, 'arms'), b('갑천 동안', 54, -44, 10, 'supply'), b('서쪽 군영', -60, -88, 11, 'camp'), b('동쪽 군영', 60, -90, 11, 'arms'), fort('조조 본영', 0, -94, 16)],
    objects: [{ k: 'hanbit', x: 34, z: 92, s: .8, c: 9 }, { k: 'hall', x: -30, z: 88, r: 2.4, c: 6 }, { k: 'hall', x: 0, z: -108, c: 6 }, ...lamps([8, 28], [-8, 28], [8, -20], [-8, -20])],
    intro: [['changgwoni', '여긴 장판교 그 자체잖아! 감격이야!'], ['hadori', '구경은 나중에. 다리로 다 몰려온다!']],
    script: [
      { do: D => { D.goal('다리를 건너오는 적을 막아라 (120명)', { x: 0, z: 0 }); D.squad({ x: 0, z: -14, n: 44, form: 1, to: 'keep', name: '도하 대군단' }); D.elite('e_lance', { x: 0, z: -12, to: 'keep' }); } },
      { when: D => D.ko > 50, do: D => { D.say('hahudon', '밀어라! 다리만 건너면 이긴다!'); D.officer('hahudon', { x: 0, z: -22, to: 'keep' }); D.squad({ x: 0, z: -24, n: 30, to: 'keep' }); D.squad({ x: -52, z: -20, n: 16, to: '남서 초소' }); } },
      { when: D => D.ko > 120, do: D => { D.morale(20); D.say('semini', '적이 주춤한다. 이제 우리가 건너자!'); D.need(3, '강 건너 거점을 빼앗아라'); D.squad({ x: 0, z: -44, n: 34, form: 1, name: '강북 대군단' }); D.allies({ x: 0, z: 30, n: 26, to: 'enemy' }); } },
      { when: D => D.count >= 1, do: D => { D.say('jangnyo', '합비에서 못다 한 싸움, 여기서 하자.'); D.officer('jangnyo', { x: 0, z: -62, to: 'hero' }); D.squad({ x: 0, z: -60, n: 22, to: 'hero' }); } },
      { when: D => D.count >= 3 && D.dead('hahudon') && D.dead('jangnyo'), do: D => { D.bgm('boss_demon'); D.officer('jojo', { x: 0, z: -98, boss: 1 }); D.squad({ x: 0, z: -72, n: 44, form: 1, name: '호표기' }); D.goal('조조를 쓰러뜨려라', 'jojo'); } },
      { when: D => D.count >= 3 && D.t > 60 && !(D.dead('hahudon') && D.dead('jangnyo')), do: D => D.goal('남은 적장을 쓰러뜨려라', D.dead('hahudon') ? 'jangnyo' : 'hahudon') },
      { when: D => D.dead('jojo'), do: D => D.win() },
    ],
  },
  {
    id: 's5', n: '보문산 호로관', sub: '보문산 · 비장 여포', lv: 13, seed: 55, size: [90, 116], start: [0, 102], army: 'dong', enemyC: '#8a2a5a', sky: dusk, ground: G.autumn, grass: ['#9a7a30', '#e8c060'], leaf: '#e8842a', nTree: 60, bgm: 'battle_rock', boss: 'boss_final', air: { c: '#ff9a3a', s: 14, n: 260 }, elite: ['e_dual', 'e_axe', 'e_mage', 'e_lance'],
    d: '노을 진 보문산에 여포가 나타났다. 산길의 거점을 차지해 힘을 모은 뒤 호로관으로 향하라.', foes: ['sonchaek', 'jangbi', 'yeopo'],
    roads: [way(7, [0, 114], [-8, 66], [6, 30], [0, -20], [0, -80]), way(5, [-6, 70], [-50, 70], [-60, 22], [-52, -34], [0, -50]), way(5, [-2, 60], [52, 62], [62, 10], [56, -42], [0, -50])],
    bases: [home(0, 94, 10), b('단풍 산채', -50, 72, 10, 'camp'), b('약수터', 52, 64, 10, 'supply'), b('가운데 고개', 2, 32, 11, 'arms', { style: 'open' }), b('서쪽 골짜기', -62, 20, 10, 'supply'), b('산신각', 64, 10, 10, 'camp'), b('서쪽 벼랑', -52, -36, 10, 'arms'), b('봉수대', 56, -42, 10, 'camp'), fort('호로관', 0, -78, 18)],
    objects: [{ k: 'hall', x: 0, z: -93, a: [12, 7], c: 6 }, { k: 'pagoda', x: -28, z: -8, a: [5], c: 4 }, { k: 'pagoda', x: 30, z: -16, a: [4], c: 4 }, ...pikes([-6, -52], [6, -52], [-12, -50], [12, -50])],
    intro: [['gwanu', '저 깃발… 여포로군. 방심하지 마시오.'], ['honggu', '무기고부터 차지하자. 맨손으로 붙을 상대가 아니야.']],
    script: [
      { do: D => { D.need(5, '산길의 거점을 차지하라'); D.squad({ x: -4, z: 62, n: 36, form: 1, name: '관문 선봉대' }); D.officer('sonchaek', { x: 4, z: 34 }); } },
      { when: D => D.dead('sonchaek') || D.count >= 2, do: D => { D.say('jangbi', '술맛 떨어지게! 내가 상대해 주마!'); D.officer('jangbi', { x: 0, z: -6, to: 'hero' }); D.squad({ x: 0, z: -10, n: 32, form: 1, to: 'hero', name: '취호대' }); } },
      { when: D => D.count >= 5, do: D => { D.bgm('boss_final'); D.say('yeopo', '재미있는 놈들이 있군. 놀아 주지.'); D.officer('yeopo', { x: 0, z: -40, boss: 1, to: 'hero' }); D.goal('여포가 나타났다! 힘을 모아 쓰러뜨려라', 'yeopo'); D.squad({ x: 0, z: -44, n: 40, to: 'hero' }); D.allies({ x: 0, z: 60, n: 24, to: 'enemy' }); } },
      { when: D => D.dead('yeopo'), do: D => D.win() },
    ],
  },
  {
    id: 's6', n: '한빛탑 결전', sub: '엑스포 광장 · 갈라진 하늘', lv: 16, seed: 66, size: [94, 108], start: [0, 94], army: 'demon', enemyC: '#a01a4a', sky: hell, ground: G.dark, grass: ['#4a2a4a', '#a0507a'], grassK: .6, leaf: '#8a3a6a', nTree: 32, bgm: 'battle_epic', boss: 'boss_demon', air: { c: '#ff5a6a', s: 12, n: 320, glow: 2.4, v: [.6, 1.1, .4] }, city: 0, elite: ['e_mage', 'e_axe', 'e_dual', 'e_guard'],
    d: '하늘의 균열 아래, 마왕이 한빛탑을 차지했다. 광장을 에워싼 제단과 폐허를 빼앗아 결계를 깨라.', foes: ['jojo', 'yeopo', 'mawang'],
    roads: [pave(12, [0, 106], [0, -78]), pave(6, [-54, 44], [54, 44]), way(5, [-54, 40], [-66, -4], [-54, -54], [0, -50]), way(5, [54, 40], [66, -4], [54, -54], [0, -50])],
    bases: [home(0, 88, 10), b('서쪽 제단', -54, 44, 11, 'arms', { style: 'stone', stone: 1 }), b('동쪽 제단', 54, 44, 11, 'supply', { style: 'stone', stone: 1 }), b('무너진 광장', 0, 26, 12, 'camp', { style: 'open', stone: 1 }), b('서쪽 폐허', -68, -6, 10, 'camp'), b('동쪽 폐허', 68, -6, 10, 'arms'), b('검은 우물', -54, -56, 10, 'supply'), b('뼈 무덤', 54, -56, 10, 'camp'), { name: '한빛탑', x: 0, z: -54, r: 20, team: 1, style: 'open', stone: 1, lock: 1, ch: '塔' }],
    objects: [{ k: 'hanbit', x: 0, z: -88, c: 11 }, ...[[-16, -20], [16, -20], [-18, 56], [18, 56]].map(([x, z]) => ({ k: 'spikes', x, z, c: 1.2 }))],
    intro: [['semini', '한빛탑이 저 꼴이라니… 오늘 다 돌려놓자.'], ['changgwoni', '결계는 네 군데가 받치고 있어. 하나씩 끊자.']],
    script: [
      { do: D => { D.need(4, '거점을 빼앗아 결계를 깨라'); D.squad({ x: 0, z: 62, n: 40, form: 1, name: '망자의 군단' }); D.squad({ x: 0, z: 44, n: 20 }); } },
      { when: D => D.count >= 2, do: D => { D.say('jojo', '마왕의 힘, 나쁘지 않더군.'); D.officer('jojo', { x: 0, z: 8, to: 'hero' }); D.squad({ x: 0, z: 4, n: 26, to: 'hero' }); } },
      { when: D => D.count >= 4, do: D => { D.lock('한빛탑', 0); D.say('yeopo', '이번엔 봐주지 않는다!'); D.officer('yeopo', { x: 0, z: -24 }); D.squad({ x: 0, z: -26, n: 42, form: 1, name: '흑기병단' }); D.goal('여포를 물리쳐라', 'yeopo'); } },
      { when: D => D.dead('yeopo') && !D.dead('jojo'), do: D => D.goal('조조를 물리쳐라', 'jojo') },
      { when: D => D.dead('jojo') && D.dead('yeopo'), do: D => { D.bgm('boss_demon'); D.officer('mawang', { x: 0, z: -58, boss: 1 }); D.goal('마왕을 쓰러뜨려라', 'mawang'); D.squad({ x: 0, z: -50, n: 38, to: 'hero' }); } },
      { when: D => D.dead('mawang'), do: D => D.win() },
    ],
  },
  // ───────── 2부
  {
    id: 's7', n: '한밭수목원 안개전', sub: '만년동 · 숨은 늑대', lv: 18, seed: 71, size: [96, 106], start: [0, 94], army: 'wei', enemyC: '#4a48b0', sky: mist, ground: G.green, grass: ['#3a7a3a', '#98c878'], leaf: '#5aa060', nTree: 88, bgm: 'battle_pursuit', boss: 'boss_final', air: { c: '#e8ffe0', s: 12, n: 260, v: [.4, .2, .2] }, elite: ['e_bow', 'e_dual', 'e_guard', 'e_mage'],
    d: '마왕은 쓰러졌지만 균열의 조각이 남았다. 사마의가 안개 낀 수목원에 병사를 숨겨 두었다. 매복을 뚫고 나아가라.', foes: ['munchu', 'heojeo', 'samaui'],
    roads: [way(6, [0, 104], [-20, 70], [-24, 22], [24, -6], [0, -60]), way(5, [-20, 70], [-60, 58], [-74, 14], [-52, -34], [0, -50]), way(5, [0, 84], [44, 60], [74, 18], [54, -36], [0, -50])],
    bases: [home(0, 90, 10), b('장미원', -58, 60, 10, 'supply'), b('유리 온실', 44, 60, 10, 'camp'), b('연못가', -22, 24, 10, 'arms', { style: 'open' }), b('서쪽 숲길', -76, 12, 10, 'camp'), b('동쪽 숲길', 76, 16, 10, 'arms'), b('버들 언덕', 28, 12, 10, 'supply', { style: 'open' }), b('대나무 숲', -52, -36, 11, 'supply'), b('소나무 숲', 54, -38, 11, 'camp'), fort('안개 누각', 0, -76, 17, { lock: 1 })],
    objects: [{ k: 'hall', x: 0, z: -90, a: [12, 7], c: 6 }, { k: 'pagoda', x: 4, z: 40, a: [3], c: 4 }, { k: 'pagoda', x: -26, z: -8, a: [4], c: 4 }, ...lamps([-14, 78], [-26, 48], [20, 32], [10, -28])],
    intro: [['honggu', '너무 조용해. 이런 데는 꼭 뭐가 튀어나오더라.'], ['changgwoni', '사마의야. 우리가 오길 기다리고 있어.']],
    script: [
      { do: D => { D.need(4, '안개 속 거점을 빼앗아라'); D.squad({ x: -10, z: 58, n: 22 }); } },
      { when: D => D.near(-22, 40, 18) || D.near(44, 40, 18) || D.near(-66, 36, 18) || D.t > 70, do: D => { const h = D.B.heroes(0).find(q => !q.dead) || { x: 0, z: 40 }; D.ambush('사방에서 적이 튀어나온다', { x: h.x, z: h.z, n: 36, h: 'e_dual' }); D.say('munchu', '걸려들었다! 에워싸라!'); D.officer('munchu', { x: h.x, z: h.z - 16, to: 'hero' }); } },
      { when: D => D.count >= 3, do: D => { D.say('heojeo', '길을 막는 놈은 전부 밟아 준다!'); D.officer('heojeo', { x: 0, z: -20, to: 'hero' }); D.squad({ x: 0, z: -24, n: 32, form: 1, to: 'hero', name: '호위군단' }); } },
      { when: D => D.count >= 4, do: D => { D.lock('안개 누각', 0); D.morale(15); D.goal('안개 누각으로 진격하라', { x: 0, z: -62 }); D.squad({ x: 0, z: -52, n: 36, form: 1, name: '늑대의 대군단' }); } },
      { when: D => D.count >= 4 && D.near(0, -74, 18), do: D => { D.bgm('boss_final'); D.officer('samaui', { x: 0, z: -80, boss: 1 }); D.ambush('사마의의 마지막 매복', { x: 0, z: -72, n: 28, h: 'e_mage' }); D.goal('사마의를 쓰러뜨려라', 'samaui'); } },
      { when: D => D.dead('samaui'), do: D => D.win() },
    ],
  },
  {
    id: 's8', n: '대청호 화공전', sub: '대청호 · 밤의 적벽', lv: 20, seed: 82, size: [92, 118], start: [0, 106], army: 'red', enemyC: '#c8382e', sky: night, ground: G.green, grass: ['#2a5a4a', '#6aa088'], leaf: '#3a7a6a', nTree: 44, bgm: 'battle_epic', boss: 'boss_final', air: { c: '#ffb050', s: 10, n: 220, glow: 2.2, v: [.7, .8, .3] }, elite: ['e_bow', 'e_dual', 'e_lance', 'e_mage'],
    d: '주유가 대청호의 세 섬을 다리로 이어 요새를 만들었다. 섬을 하나씩 빼앗아 호수를 건너라.', foes: ['sonchaek', 'munchu', 'juyu'], river: R8, isles: [[0, 2, 19], [-54, 6, 17], [54, -4, 17]],
    bridges: [{ x: 0, z: 34, l: 34, w: 9, h: 1.4 }, { x: 0, z: -30, l: 36, w: 9, h: 1.4 }, { x: -28, z: 4, l: 28, w: 7, h: 1.1, alongX: 1 }, { x: 28, z: 0, l: 28, w: 7, h: 1.1, alongX: 1 }, { x: -54, z: 34, l: 32, w: 7, h: 1.2 }, { x: 54, z: -32, l: 34, w: 7, h: 1.2 }],
    roads: [way(7, [0, 116], [0, 46]), way(5, [-52, 74], [0, 88], [52, 74]), way(5, [-54, 74], [-54, 46]), way(7, [0, -44], [0, -90]), way(5, [-52, -72], [0, -60], [54, -72], [54, -46])],
    bases: [home(0, 98, 10), b('서쪽 나루', -54, 72, 10, 'supply'), b('동쪽 나루', 52, 72, 10, 'camp'), b('가운데 섬', 0, 2, 11, 'camp', { style: 'open' }), b('서쪽 섬', -54, 6, 10, 'arms', { style: 'open' }), b('동쪽 섬', 54, -4, 10, 'supply', { style: 'open' }), b('북서 수채', -54, -74, 10, 'arms'), b('북동 수채', 56, -76, 10, 'camp'), fort('대도독 본영', 0, -92, 16, { lock: 1 })],
    objects: [{ k: 'hall', x: 0, z: -105, a: [12, 7], c: 6 }, ...lamps([7, 54], [-7, 54], [7, -52], [-7, -52], [-48, 54], [48, -54], [12, 12], [-12, -8])],
    intro: [['semini', '호수가 통째로 적의 요새네.'], ['changgwoni', '적벽이야! 바람만 바뀌면 우리가 이긴다고.']],
    script: [
      { do: D => { D.need(4, '섬과 나루를 빼앗아라'); D.squad({ x: 0, z: 62, n: 34, form: 1, name: '강동 선봉대' }); } },
      { when: D => D.count >= 2 || D.near(0, 4, 22), do: D => { D.say('sonchaek', '강동의 물싸움을 보여 주지!'); D.officer('sonchaek', { x: 0, z: -8, to: 'hero' }); D.squad({ x: 0, z: -4, n: 22, to: 'hero' }); } },
      { when: D => D.count >= 3, do: D => { D.say('munchu', '섬을 되찾아라!'); D.officer('munchu', { x: 0, z: -52, to: 'hero' }); D.squad({ x: 0, z: -54, n: 34, form: 1, to: 'hero', name: '수군 대군단' }); } },
      { when: D => D.count >= 4, do: D => { D.lock('대도독 본영', 0); D.morale(20); D.B.emit('big', { x: '동남풍이 분다!', s: '호수가 불길에 휩싸인다' }); D.say('changgwoni', '바람이 바뀌었어! 지금이야!'); D.goal('대도독의 본영으로 진격하라', { x: 0, z: -78 }); D.allies({ x: 0, z: -48, n: 26, to: 'enemy' }); } },
      { when: D => D.count >= 4 && D.near(0, -88, 18), do: D => { D.bgm('boss_final'); D.officer('juyu', { x: 0, z: -96, boss: 1 }); D.elite('e_bow', { x: 7, z: -92 }); D.squad({ x: 0, z: -90, n: 26, to: 'hero' }); D.goal('주유를 쓰러뜨려라', 'juyu'); } },
      { when: D => D.dead('juyu'), do: D => D.win() },
    ],
  },
  {
    id: 's9', n: '은행동 야시장 난전', sub: '은행동 · 불 켜진 거리', lv: 22, seed: 93, size: [96, 98], start: [0, 86], army: 'dong', enemyC: '#8a2a5a', sky: { ...night, low: '#6a3a78', rim: '#ffb0e0' }, ground: { ...G.dark, a: 'moss' }, grass: ['#3a4a3a', '#7a8a5a'], grassK: .3, nTree: 14, bgm: 'battle_rock', boss: 'boss_demon', air: { c: '#ffd070', s: 9, n: 200, glow: 2, v: [.3, .6, .2] }, city: Math.PI, elite: ['e_axe', 'e_dual', 'e_guard', 'e_lance'], crowdK: 1.15,
    d: '으능정이 거리에 적이 들끓는다. 골목마다 거점이 있고 병사도 가장 많다. 좁은 거리에서 마음껏 쓸어버려라.', foes: ['hwaung', 'munchu', 'jangbi'],
    roads: [pave(13, [0, 96], [0, -80]), pave(9, [-94, 6], [94, 6]), pave(8, [-50, 94], [-50, -66], [50, -66], [50, 94]), pave(8, [-50, 54], [50, 54])],
    bases: [home(0, 82, 10, { stone: 1 }), b('으능정이 거리', 0, 34, 13, 'camp', { style: 'open', stone: 1 }), b('서쪽 골목', -50, 54, 10, 'supply', { style: 'open', stone: 1 }), b('동쪽 골목', 50, 54, 10, 'arms', { style: 'open', stone: 1 }), b('빵집 앞', -76, 6, 10, 'supply', { stone: 1 }), b('중앙 시장', 76, 6, 11, 'camp', { stone: 1 }), b('목척교 앞', 0, -16, 11, 'arms', { style: 'open', stone: 1 }), b('서쪽 극장', -50, -40, 10, 'camp', { stone: 1 }), b('동쪽 상가', 50, -40, 10, 'supply', { stone: 1 }), fort('옛 도청', 0, -72, 17, { lock: 1, elite: ['e_axe', 'e_guard'] })],
    objects: [...[[-25, 30, 11, 15], [25, 30, 11, 18], [-25, 72, 10, 13], [25, 72, 10, 16], [-25, -18, 11, 17], [25, -20, 11, 14], [-26, -48, 9, 12], [27, -48, 9, 13], [-76, 34, 10, 16], [76, 36, 10, 14], [-78, -26, 10, 15], [78, -28, 10, 17]].map(([x, z, w, h], i) => ({ k: 'apart', x, z, a: [w, h, i], c: w * .62 })), ...[[-9, 22], [9, 24], [-10, 46], [10, 44], [-60, 2], [60, 10], [-36, 10], [36, 2]].map(([x, z], i) => ({ k: 'stall', x, z, a: [['#e0503a', '#3a7ae0', '#e8a020', '#a03ae0'][i % 4], i], r: x > 0 ? -1.57 : 1.57, c: 1.7 })), ...lamps([-8, 64], [8, 64], [-8, 8], [8, 8], [-8, -34], [8, -34], [-44, 30], [44, 30], [-44, -10], [44, -10]), { k: 'hall', x: 0, z: -86, a: [14, 7], c: 6 }],
    intro: [['hadori', '여기 떡볶이집만은 건드리지 마라.'], ['honggu', '골목이 많으니까 하나씩 접수하자.']],
    script: [
      { do: D => { D.need(5, '골목 거점을 접수하라'); D.squad({ x: 0, z: 62, n: 40, form: 1, name: '골목 대군단' }); D.squad({ x: -30, z: 54, n: 16 }); D.squad({ x: 30, z: 54, n: 16 }); } },
      { when: D => D.count >= 1, do: D => { D.say('hwaung', '또 너희냐! 이번엔 안 진다!'); D.officer('hwaung', { x: 0, z: 10, to: 'hero' }); D.elite('e_axe', { x: 4, z: 8, to: 'hero' }); D.squad({ x: 0, z: 6, n: 24, to: 'hero' }); } },
      { when: D => D.count >= 3, do: D => { D.say('munchu', '양쪽 골목을 막아라!'); D.officer('munchu', { x: 0, z: -36, to: 'hero' }); D.squad({ x: -30, z: 6, n: 24, form: 1, to: 'hero' }); D.squad({ x: 30, z: 6, n: 30, form: 1, to: 'hero', name: '시장통 대군단' }); } },
      { when: D => D.count >= 5, do: D => { D.lock('옛 도청', 0); D.morale(15); D.goal('옛 도청으로 진격하라', { x: 0, z: -58 }); D.squad({ x: 0, z: -48, n: 40, form: 1, name: '도청 수비대' }); } },
      { when: D => D.count >= 5 && D.near(0, -68, 18), do: D => { D.bgm('boss_demon'); D.officer('jangbi', { x: 0, z: -76, boss: 1 }); D.squad({ x: 0, z: -70, n: 28, to: 'hero' }); D.goal('취한 장비를 재워라', 'jangbi'); } },
      { when: D => D.dead('jangbi'), do: D => D.win() },
    ],
  },
  {
    id: 's10', n: '식장산 봉화 야습', sub: '식장산 · 환술의 밤', lv: 24, seed: 104, size: [90, 120], start: [0, 108], army: 'yellow', enemyC: '#e0a820', sky: { ...night, top: '#1a1038', low: '#5a4a78', sun: '#ffe0b0' }, ground: G.autumn, grass: ['#5a5a30', '#b09a50'], leaf: '#c8702a', nTree: 66, bgm: 'battle_pursuit', boss: 'boss_final', air: { c: '#c8a0ff', s: 11, n: 240, glow: 1.8, v: [.2, .7, .4] }, elite: ['e_mage', 'e_bow', 'e_axe', 'e_dual'],
    d: '좌자가 식장산 봉화대 다섯 곳에 환술을 걸었다. 봉화를 빼앗을수록 환술이 약해진다.', foes: ['janggak', 'jeonwi', 'jwaja'],
    roads: [way(6, [0, 118], [20, 76], [-16, 40], [14, 0], [0, -40], [0, -84]), way(5, [14, 78], [58, 70], [66, 22], [54, -30], [0, -56]), way(5, [0, 60], [-52, 66], [-66, 18], [-56, -34], [0, -56])],
    bases: [home(0, 100, 10), b('첫째 봉화대', 22, 70, 9, 'arms'), b('나무꾼 산채', -52, 68, 10, 'camp'), b('둘째 봉화대', 66, 44, 9, 'supply'), b('옛 절터', -14, 34, 11, 'supply', { style: 'open', stone: 1 }), b('셋째 봉화대', -68, 16, 9, 'arms'), b('바위 고개', 38, 2, 10, 'camp'), b('넷째 봉화대', -54, -36, 9, 'supply'), b('다섯째 봉화대', 58, -40, 9, 'arms'), fort('환술의 제단', 0, -84, 17, { lock: 1, elite: ['e_mage', 'e_mage'] })],
    objects: [{ k: 'altar', x: 0, z: -96, s: .55, c: 6 }, { k: 'pagoda', x: -30, z: 44, a: [5], c: 4 }, { k: 'pagoda', x: -24, z: -14, a: [3], c: 4 }, ...pikes([-7, -58], [7, -58]), ...lamps([14, 86], [6, 54], [-4, 18], [10, -20])],
    intro: [['jaun', '봉화가 다섯. 불빛을 따라가면 적이 있습니다.'], ['choseon', '환술은 눈으로 보지 말고 발밑의 그림자를 보세요.']],
    script: [
      { do: D => { D.need(5, '봉화대와 산채를 빼앗아라'); D.squad({ x: 10, z: 86, n: 20 }); D.squad({ x: 0, z: 54, n: 34, form: 1, name: '밤길 대군단' }); } },
      { when: D => D.count >= 2, do: D => { D.say('janggak', '황천은 아직 저물지 않았다!'); D.officer('janggak', { x: 0, z: 20, to: 'hero' }); D.squad({ x: 0, z: 16, n: 24, to: 'hero' }); } },
      { when: D => D.count >= 3, do: D => { const h = D.B.heroes(0).find(q => !q.dead) || { x: 0, z: 0 }; D.say('jwaja', '이쪽일세. 아니, 저쪽인가?'); D.ambush('환술이 병사가 되어 덤빈다', { x: h.x, z: h.z, n: 36, h: 'e_mage' }); } },
      { when: D => D.count >= 4, do: D => { D.say('jeonwi', '도사 양반 앞은 내가 지킨다!'); D.officer('jeonwi', { x: 0, z: -40, to: 'hero' }); D.squad({ x: 0, z: -44, n: 32, form: 1, to: 'hero', name: '제단 근위대' }); } },
      { when: D => D.count >= 5, do: D => { D.lock('환술의 제단', 0); D.morale(15); D.goal('환술의 제단으로 올라가라', { x: 0, z: -70 }); } },
      { when: D => D.count >= 5 && D.near(0, -80, 18), do: D => { D.bgm('boss_final'); D.officer('jwaja', { x: 0, z: -86, boss: 1 }); D.elite('e_mage', { x: -8, z: -84, to: 'hero' }); D.elite('e_mage', { x: 8, z: -84, to: 'hero' }); D.squad({ x: 0, z: -80, n: 26, to: 'hero' }); D.goal('좌자를 쓰러뜨려라', 'jwaja'); } },
      { when: D => D.dead('jwaja'), do: D => D.win() },
    ],
  },
  {
    id: 's11', n: '유성온천 수성전', sub: '봉명동 · 김 서린 성', lv: 26, seed: 115, size: [102, 94], start: [0, 6], army: 'wei', enemyC: '#4a48b0', sky: { ...snow, low: '#e8e0e8', far: 128 }, ground: G.snow, grass: ['#8a9a90', '#e8f0ea'], grassK: .4, leaf: '#e8e0ea', nTree: 40, bgm: 'battle_stand', boss: 'boss_demon', air: { c: '#ffffff', s: 14, n: 320, v: [.3, .7, .2] }, city: 0, hold: '온천 광장', elite: ['e_guard', 'e_lance', 'e_axe', 'e_bow'], crowdK: 1.1,
    d: '조조가 남은 장수를 모두 모아 유성온천을 에워쌌다. 세 차례 총공격을 버티고, 포위를 뚫어 반격하라.', foes: ['hahudon', 'heojeo', 'jangnyo', 'jojo'],
    roads: [pave(8, [0, 92], [0, -92]), pave(8, [-100, 0], [100, 0]), way(5, [-62, 56], [0, 0], [62, 56]), way(5, [-62, -56], [0, 0], [62, -56])],
    bases: [{ name: '온천 광장', x: 0, z: 0, r: 17, team: 0, style: 'open', stone: 1, keep: 1, ch: '泉' }, { ...b('서쪽 탕', -46, 4, 9, 'supply'), team: 0 }, { ...b('동쪽 탕', 46, -4, 9, 'arms'), team: 0 }, b('북쪽 포위진', 0, -72, 13, 'camp'), b('북서 포위진', -64, -58, 10, 'arms'), b('북동 포위진', 64, -58, 10, 'supply'), b('서쪽 군영', -86, 4, 10, 'camp'), b('동쪽 군영', 86, -4, 10, 'camp'), b('남서 포위진', -62, 58, 10, 'supply'), b('남동 포위진', 62, 58, 10, 'arms'), b('남쪽 포위진', 0, 72, 11, 'camp')],
    objects: [{ k: 'pagoda', x: 0, z: -26, a: [3], c: 4 }, { k: 'hall', x: 28, z: 28, r: Math.PI, c: 6 }, { k: 'hall', x: -28, z: 28, r: Math.PI, c: 6 }, { k: 'hall', x: -28, z: -30, c: 6 }, { k: 'hall', x: 28, z: -30, c: 6 }, ...lamps([-6, 22], [6, 22], [22, 6], [22, -6], [-22, 6], [-22, -6])],
    intro: [['hadori', '온천물 식기 전에 끝내자.'], ['gwanu', '성은 세 번 두드려야 열린다 했소. 세 번만 버팁시다.']],
    script: [
      { do: D => { D.goal('첫 번째 총공격을 막아라', { x: 0, z: 0 }); D.squad({ x: 0, z: -44, n: 34, form: 1, to: 'keep', name: '북쪽 대군단' }); D.squad({ x: 0, z: 44, n: 20, to: 'keep' }); D.officer('hahudon', { x: 0, z: -48, to: 'keep' }); D.elite('e_lance', { x: 0, z: 44, to: 'keep' }); } },
      { when: D => D.dead('hahudon') || D.t > 90, do: D => { D.say('heojeo', '온천에 고기도 있나?'); D.goal('두 번째 총공격을 막아라', 'heojeo'); D.officer('heojeo', { x: -62, z: 4, to: '서쪽 탕' }); D.squad({ x: -62, z: 2, n: 34, form: 1, to: '서쪽 탕', name: '서쪽 대군단' }); D.squad({ x: 62, z: -2, n: 22, to: '동쪽 탕' }); D.elite('e_axe', { x: 62, z: 0, to: '동쪽 탕' }); } },
      { when: D => D.dead('heojeo') || D.t > 180, do: D => { D.say('jangnyo', '합비의 팔백 기가 간다!'); D.goal('세 번째 총공격을 막아라', 'jangnyo'); D.officer('jangnyo', { x: 44, z: 46, to: 'keep' }); D.squad({ x: 40, z: 42, n: 36, form: 1, to: 'keep', name: '팔백 결사대' }); D.squad({ x: -40, z: -42, n: 22, to: 'keep' }); D.elite('e_guard', { x: -40, z: -42, to: 'keep' }); } },
      { when: D => D.dead('hahudon') && D.dead('heojeo') && D.dead('jangnyo'), do: D => { D.morale(25); D.say('gwanu', '다 막았소. 이제 우리가 문을 두드릴 차례요.'); D.gn = D.count + 4; D.need(D.gn, '포위진을 무너뜨려라'); D.allies({ x: 0, z: 10, n: 30, to: 'enemy' }); } },
      { when: D => D.gn && D.count >= D.gn, do: D => { D.bgm('boss_demon'); D.say('jojo', '훌륭하다. 그래서 더욱 가져야겠다!'); D.officer('jojo', { x: 0, z: -40, boss: 1, to: 'keep' }); D.elite('e_guard', { x: 5, z: -38, to: 'hero' }); D.squad({ x: 0, z: -44, n: 44, form: 1, to: 'keep', name: '호표기' }); D.goal('조조를 쓰러뜨려라', 'jojo'); } },
      { when: D => D.dead('jojo'), do: D => D.win() },
    ],
  },
  {
    id: 's12', n: '대전역 총력전', sub: '대전역 · 균열의 심장', lv: 28, seed: 126, size: [104, 126], start: [0, 114], army: 'demon', enemyC: '#a01a4a', sky: { ...hell, top: '#200818', low: '#c8402a', sun: '#ffb070' }, ground: G.dark, grass: ['#4a2420', '#b0603a'], grassK: .5, leaf: '#a8402a', nTree: 30, bgm: 'battle_epic', boss: 'boss_demon', air: { c: '#ff8a3a', s: 13, n: 380, glow: 2.6, v: [.5, 1.4, .3] }, city: Math.PI, elite: ['e_axe', 'e_mage', 'e_guard', 'e_dual', 'e_lance', 'e_bow'], crowdK: 1.15,
    d: '대전역 아래에서 균열의 심장이 뛰기 시작했다. 가장 넓은 전장, 가장 많은 거점. 대전의 모두가 함께 싸운다.', foes: ['yeopo', 'samaui', 'jojo', 'mawang2'], river: R12, bridges: span(R12, [0, -58, 58], 10),
    roads: [pave(13, [0, 124], [0, -100]), way(6, [0, 96], [-60, 78], [-72, 0], [-58, -54], [0, -72]), way(6, [0, 96], [60, 78], [72, 0], [58, -54], [0, -72]), pave(7, [-72, -4], [72, -4])],
    bases: [home(0, 108, 11), b('서쪽 선로', -58, 80, 10, 'camp'), b('동쪽 선로', 58, 80, 10, 'supply'), b('역 앞 광장', 0, 62, 12, 'arms', { style: 'open', stone: 1 }), b('서쪽 제단', -76, 0, 11, 'supply', { style: 'stone', stone: 1 }), b('동쪽 제단', 76, 0, 11, 'camp', { style: 'stone', stone: 1 }), b('중앙 시장터', 0, -6, 12, 'camp', { style: 'open', stone: 1 }), b('불타는 창고', -38, -36, 9, 'arms'), b('무너진 육교', 38, -36, 9, 'supply'), b('검은 탑', -62, -80, 11, 'camp', { elite: ['e_mage', 'e_guard'] }), b('뼈의 문', 62, -80, 11, 'arms', { elite: ['e_axe', 'e_dual'] }), fort('균열의 심장', 0, -94, 20, { lock: 1, elite: ['e_guard', 'e_mage', 'e_axe'] })],
    objects: [{ k: 'altar', x: 0, z: -109, s: .7, c: 7.5 }, ...[[-28, 84, 11, 16], [28, 84, 11, 14], [-30, 8, 10, 13], [30, 8, 10, 15]].map(([x, z, w, h], i) => ({ k: 'apart', x, z, a: [w, h, i], c: w * .62 })), ...pikes([-8, -66], [8, -66], [-14, -64], [14, -64], [-8, 44], [8, 44])],
    intro: [['semini', '여기가 끝이야. 이번엔 정말로.'], ['yeopo', '시시한 싸움은 아니겠군.'], ['hadori', '끝나면 성심당 앞에서 만나자.']],
    script: [
      { do: D => { D.need(6, '거점을 빼앗아 심장의 결계를 깨라'); D.squad({ x: 0, z: 82, n: 42, form: 1, name: '균열의 선봉' }); D.allies({ x: 0, z: 100, n: 20, to: 'enemy' }); } },
      { when: D => D.count >= 2, do: D => { D.say('yeopo', '강한 쪽에 붙는다. 그뿐이다!'); D.officer('yeopo', { x: 0, z: 26, to: 'hero' }); D.squad({ x: 0, z: 20, n: 28, to: 'hero' }); D.goal('여포를 물리쳐라', 'yeopo'); } },
      { when: D => D.dead('yeopo') && D.count < 6, do: D => D.need(6, '거점을 빼앗아 심장의 결계를 깨라') },
      { when: D => D.count >= 4, do: D => { const h = D.B.heroes(0).find(q => !q.dead) || { x: 0, z: 0 }; D.say('samaui', '지금이다. 에워싸라.'); D.officer('samaui', { x: h.x * .5, z: h.z - 22, to: 'hero' }); D.ambush('사마의의 군세가 에워쌌다', { x: h.x, z: h.z, n: 36, h: 'e_mage' }); } },
      { when: D => D.count >= 6, do: D => { D.lock('균열의 심장', 0); D.morale(20); D.say('jojo', '이 문을 넘으려면 나를 넘어라.'); D.officer('jojo', { x: 0, z: -58, to: 'hero' }); D.squad({ x: 0, z: -58, n: 46, form: 1, to: 'hero', name: '균열의 근위군단' }); D.allies({ x: 0, z: -14, n: 28, to: 'enemy' }); D.goal('조조를 물리쳐라', 'jojo'); } },
      { when: D => D.dead('jojo') && D.count >= 6, do: D => D.goal('균열의 심장으로 진격하라', { x: 0, z: -78 }) },
      { when: D => D.dead('jojo') && D.near(0, -88, 20), do: D => { D.bgm('boss_demon'); D.officer('mawang2', { x: 0, z: -98, boss: 1 }); D.squad({ x: 0, z: -90, n: 34, to: 'hero' }); D.goal('각성 마왕을 쓰러뜨려라', 'mawang2'); } },
      { when: D => D.dead('mawang2'), do: D => D.win() },
    ],
  },
];
export const ENDLESS = { id: 'endless', n: '무한 난전', sub: '갑천 둔치 · 끝없는 물결', lv: 5, seed: 77, size: [60, 60], start: [0, 8], army: 'red', enemyC: '#c8382e', sky: dusk, ground: G.autumn, grass: ['#8a8a34', '#e0c860'], leaf: '#d8a030', nTree: 34, bgm: 'battle_rock', boss: 'boss_final', air: { c: '#ffb060', s: 12, n: 180 }, endless: 1, d: '쓰러질 때까지 밀려오는 적을 막는다. 물결마다 정예와 적장이 강해진다.', foes: [], roads: [way(16, [0, -58], [0, 58]), way(16, [-58, 0], [58, 0])], bases: [{ name: '둔치', x: 0, z: 0, r: 12, team: 0, style: 'open', stone: 1, ch: '中' }], objects: [], intro: [['honggu', '끝이 없대. 버틴 만큼 보수가 오른다던데?']], script: [] };
const vb = (name, x, z, team, o = {}) => ({ name, x, z, r: 9, team, style: 'open', ch: name[0], ...o }), RV = { axis: 'x', at: 0, w: 6, amp: 1, c: '#3a90b8' };
export const VERSUS = { id: 'vs', n: '엑스포 쟁탈전', sub: '엑스포 광장 · 청군 대 홍군', lv: 1, seed: 88, size: [78, 88], start: [0, 78], start2: [0, -78], army: 'red', enemyC: '#c8382e', sky: day, ground: G.green, grass: ['#4c8a2c', '#b4d860'], nTree: 32, bgm: 'battle_pursuit', boss: 'boss_final', air: { c: '#ffd0e0', s: 12, n: 120 }, city: Math.PI / 2, versus: 1, d: '거점을 빼앗고 상대 장수를 쓰러뜨려 먼저 점수를 채운다.', foes: [], river: RV, isles: [[-56, 0, 14], [56, 0, 14]], bridges: [...span(RV, [0], 11, 24, { style: 'expo' }), ...span(RV, [-30, 30], 7, 22)], roads: [pave(8, [0, 86], [0, -86]), way(5, [-46, 44], [46, 44]), way(5, [-46, -44], [46, -44]), way(5, [-46, 44], [-46, -44]), way(5, [46, 44], [46, -44])], bases: [vb('청군 본진', 0, 74, 0, { r: 10, style: 'wood' }), vb('홍군 본진', 0, -74, 1, { r: 10, style: 'wood' }), vb('남서 진지', -46, 44, 0), vb('북동 진지', 46, -44, 1), vb('남동 진지', 46, 44, 0), vb('북서 진지', -46, -44, 1), vb('서쪽 섬', -56, 0, 0), vb('동쪽 섬', 56, 0, 1)], objects: [{ k: 'hanbit', x: 26, z: 26, s: .6, c: 7 }, { k: 'pagoda', x: -26, z: -26, a: [4], c: 4 }], intro: [], script: [] };
export const stageOf = id => id === 'endless' ? ENDLESS : id === 'vs' ? VERSUS : STAGES.find(s => s.id === id);
