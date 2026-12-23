/* gear3.js — 새 장비, 이름난 한 벌(세트), 새 도구, 재료
   put_ 한 줄이면 상점·전리품·착용 제한에 모두 반영된다. set 이 같은 물건을 둘, 셋 갖추면 효과가 붙는다 */
'use strict';
{ /* 무기: 병종마다 셋. [이름|아이콘|레벨|능력|특기] */
  const W3 = {
    foot: ['월광도|curvy-knife|10|atk18 agi6', '참룡검|shining-sword|20|atk30 hp50|power', '삼정검|winged-sword|31|atk48 def12 luk8|crit'],
    spear: ['당파창|trident|10|atk17 def6', '흑룡창|barbed-spear|20|atk30 agi8|first', '청해파도창|ice-spear|31|atk47 hp90|pierce'],
    cav: ['편곤|crook-flail|10|atk17 agi6', '백마의 창|spear-hook|20|atk30 agi10|chase', '천리마 월도|glaive|31|atk49 agi12|charger'],
    bow: ['편전|winged-arrow|10|atk17 luk6', '화차 신기전|flaming-arrow|20|atk31 int8|burner', '해오름 활|sun-spear|31|atk47 agi14|crit'],
    mage: ['거북 벼루|turtle|10|int18 def5', '측우기 지팡이|orb-wand|20|int31 mp22|save', '천상열차분야|star-swirl|31|int48 mp36|trick'],
    thief: ['엽전 표창|two-coins|10|atk16 luk9', '바람칼|katana|20|atk28 agi12|evade', '도깨비 감투칼|sacrificial-dagger|31|atk44 agi18|act2'],
    dance: ['소고|drum|10|int15 agi7', '부채춤 한 쌍|handheld-fan|20|int26 agi12|assist', '강강술래 달띠|moon|31|int41 agi18|healer'],
    siege: ['돌절구공이|spiked-mace|10|atk20 hp20', '천자총통|cannon|20|atk34 def8|pierce', '귀선포|sea-dragon|31|atk52 hp90|tough']
  }, st_ = t => { const b = {}; t.split(' ').forEach(q => { const m = q.match(/([a-z]+)(\d+)/); b[m[1]] = +m[2]; }); return b; };
  for (const k in W3) W3[k].forEach((q, i) => { const [n, ico, L, s, ps] = q.split('|'); put_(`w3_${k}${i}`, n, 'w', st_(s), ico, +L, { k, nw: 1, ...(ps ? { ps } : {}) }); });
  /* 투구와 갑옷 */
  for (const [c, s, n, ico, L, b, ps] of [
    ['ht', 'h', '첨주 상모 투구', 'visored-helm', 11, 'def7 hp18 atk4'], ['ht', 'h', '별운검 투구', 'crenel-crown', 23, 'def12 hp36 atk8', 'iron'], ['ht', 'a', '황동 두정갑', 'spiked-armor', 13, 'def17 hp48'], ['ht', 'a', '거북등 갑옷', 'turtle-shell', 25, 'def30 hp96', 'tough'],
    ['lt', 'h', '초립', 'skimmer-hat', 11, 'def5 agi6 luk4'], ['lt', 'h', '탈춤 가면', 'double-face-mask', 23, 'def9 agi12 hp24', 'evade'], ['lt', 'a', '의병의 붉은 옷', 'clothes', 13, 'def13 agi7 hp30'], ['lt', 'a', '안개 비단옷', 'cloak', 25, 'def23 agi14 hp56', 'swift'],
    ['cl', 'h', '정자관', 'magic-hat', 11, 'def4 int7 mp8'], ['cl', 'h', '익선관', 'imperial-crown', 23, 'def8 int13 mp18', 'mpr'], ['cl', 'a', '관복', 'robe', 13, 'def11 int8 mp14'], ['cl', 'a', '학의 날개옷', 'feathered-wing', 25, 'def20 int16 mp28', 'hpr']
  ]) put_(`${s}3_${c}${L}`, n, s, st_(b), ico, L, { ac: c, nw: 1, ...(ps ? { ps } : {}) });
  /* 장신구 */
  `호박 단추|gem-chain|2|luk4 mp6
노리개|gem-necklace|4|int4 luk4
버선|tabi-boot|6|agi6
호패|wax-seal|7|def5 luk5
윷가락|wood-club|9|luk9 atk3
은장도|plain-dagger|10|atk6 int5
자명고 조각|drum|13|def7 agi5|first
풍경|ringing-bell|15|int8 mp16
복조리|swap-bag|16|luk14 hp30|rich
앙부일구|sun|18|int11 agi6|save
신기전 도화선|dynamite|20|atk12 agi6|burner
금척|crystal-wand|22|int10 hp60|healer
청자 연적|jeweled-chalice|24|int14 mp34|trick
백두산 호피|tiger-head|26|atk16 hp70|fear
난중의 붓|feather|28|atk12 def12 int12|leader
한글 활자|spell-book|30|int20 luk12|mpr
측천의 별자리판|star-formation|33|atk14 int14 agi14|crit`.split('\n').forEach((l, i) => { const [n, ico, L, s, ps] = l.split('|'); put_('r3_' + i, n, 'r', st_(s), ico, +L, { nw: 1, ...(ps ? { ps } : {}) }); });
  /* 이름난 한 벌: 공방에서 만든다. [번호, 이름, 칸, 능력, 아이콘, 부류, 세트, 레벨] */
  [['n1', '제독의 투구', 'h', 'def20 hp70 atk8', 'heavy-helm', 'ht', 'adm', 16], ['n2', '제독의 철갑', 'a', 'def40 hp150', 'layered-armor', 'ht', 'adm', 16], ['n3', '제독의 지휘기', 'r', 'atk14 def10', 'flying-flag', '', 'adm', 16],
  ['n4', '홍의장군의 삿갓', 'h', 'def12 agi14 luk8', 'pointy-hat', 'lt', 'red', 16], ['n5', '홍의장군의 전포', 'a', 'def28 agi16 hp80', 'cape-armor', 'lt', 'red', 16], ['n6', '홍의장군의 북채', 'r', 'atk16 agi10', 'drum', '', 'red', 16],
  ['n7', '학사의 복두', 'h', 'def10 int16 mp20', 'graduate-cap', 'cl', 'sch', 16], ['n8', '학사의 도포', 'a', 'def26 int20 mp36', 'ample-dress', 'cl', 'sch', 16], ['n9', '학사의 벼루', 'r', 'int18 mp24', 'book-pile', '', 'sch', 16],
  ['n10', '한밭 수호 투구', 'h', 'def22 hp80 atk10 int10', 'jewel-crown', '', 'han', 26], ['n11', '한밭 수호 갑옷', 'a', 'def42 hp160 atk8 int8', 'armor-vest', '', 'han', 26], ['n12', '한밭 수호 인장', 'r', 'atk16 int16 def12', 'crown-coin', '', 'han', 26]
  ].forEach(([id, n, s, b, ico, ac, set, L]) => { IT[id] = { id, n, s, b: st_(b), cost: 0, ico, lv: L, q: 5, u: 1, rare: 90, price: L * 420, set, nw: 1, ...(ac ? { ac } : {}) }; });
  IT.n_u1 = { id: 'n_u1', n: '이순신의 쌍룡 각궁', s: 'w', b: { atk: 32, def: 8, int: 12 }, cost: 0, ico: 'lightning-bow', k: 'bow', u: 1, q: 5, lv: 14, d: '바다의 사정을 아는 활', ps: 'reach' };
}
/* 한 벌 효과 */
const SETX = { adm: { n: '불패의 제독', 2: { def: .08, hp: .06 }, 3: { atk: .1, def: .05 } }, red: { n: '붉은 옷의 유격대', 2: { agi: .12, atk: .05 }, 3: { atk: .1, agi: .08 } }, sch: { n: '집현전의 밤', 2: { int: .08, mp: .15 }, 3: { int: .1, def: .06 } }, han: { n: '한밭의 수호자', 2: { hp: .08, def: .08 }, 3: { atk: .12, int: .12, agi: .08 } } };
{ const g0 = gearSet; gearSet = (c, cl = c.cl, eq = {}) => { const o = g0(c, cl, eq), n = {}; for (const [q] of SLOTS) { const u = eq[q] !== undefined ? eq[q] : c.eq[q], i = u && G.inv.find(z => z.u === u); if (i && IT[i.id].set && canWear(c, i, cl)) (n[IT[i.id].set] = n[IT[i.id].set] || new Set()).add(i.id); } for (const k in n) for (const z of [2, 3]) if (n[k].size >= z) o.push({ n: `${SETX[k].n} ${z}`, b: SETX[k][z] }); return o; }; }

/* 새 도구: up 은 [상태, 턴] */
const usefeast = USE.feast, usescroll = USE.scroll, useseal = USE.seal; delete USE.feast; delete USE.scroll; delete USE.seal;
Object.assign(USE, {
  ginseng: { n: '산삼', d: '체력·병사 75% 회복, 상태이상 해제', cost: 260, ico: 'lotus-flower', hp: .75, clean: 1 }, soju: { n: '신선주', d: '책략 90 회복', cost: 260, ico: 'jeweled-chalice', mp: 90 },
  power: { n: '용력환', d: '3턴 동안 공격이 오른다', cost: 220, ico: 'fire-gem', up: [['atkUp', 3]] }, iron: { n: '철벽환', d: '3턴 동안 방어가 오른다', cost: 200, ico: 'shield', up: [['defUp', 3]] },
  wind: { n: '질풍환', d: '2턴 동안 이동이 빨라지고 활력이 돈다', cost: 220, ico: 'wingfoot', up: [['spd', 2], ['regen', 3]] }, smoke: { n: '연막탄', d: '1턴 동안 숨어 표적이 되지 않는다', cost: 300, ico: 'floating-ghost', up: [['stealth', 1]] },
  feast: usefeast, scroll: usescroll, seal: useseal
});
/* 재료 */
const MAT = { ore: { n: '강화석', ico: 'stone-block', d: '분해하거나 전투에서 얻는다. 강화 보조·재련·제작에 쓴다' }, soul: { n: '영웅혼', ico: 'flame', d: '첫 승리와 이름난 적에게서 얻는다. 장수 각성에 쓴다' } };
const matN = k => (G.mat || (G.mat = {}))[k] || 0, addMat = (k, n) => { G.mat = G.mat || {}; G.mat[k] = Math.max(0, (G.mat[k] || 0) + n); };
