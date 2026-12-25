/* skills3.js — ① 레벨이 오르며 익히는 계열 무예 80가지 ② 장수마다 다른 고유기
   계열 무예(LINESK): 한 줄 = [배우는 레벨, 필요한 전직 단계, id, 이름, 아이콘, 효과, 설명, 장면]
   같은 계열로 전직해 단계와 레벨이 함께 차면 저절로 익힌다. 여덟 칸이 비어 있으면 바로 끼우고, 차 있으면 장수 화면에서 고른다
   장면: 부대 전투는 js/scene/duel-styles3.js, 필드는 js/scene/field-skill2.js 의 이름 */
'use strict';
const LINESK = {
  foot: [
    [3, 1, 'f_moon', '반월베기', 'sword-slice', { tp: 'atk', mp: 8, mul: 1.4 }, '반달을 그리며 벤다. 140%', 'cross'],
    [7, 2, 'f_draw', '발도술', 'quick-slash', { tp: 'atk', mp: 10, mul: 1.42, crit: 20 }, '칼집에서 바로 벤다. 142%, 필살 +20%', 'inkslash'],
    [10, 2, 'f_wind', '칼바람', 'spinning-sword', { tp: 'aoe', mp: 14, mul: 1.28, rng: [0, 0], ar: 1, st: ['atkDn', 2, .6], fx: 'light1' }, '인접한 적 128%, 60% 공격 감소', 'musou'],
    [14, 3, 'f_will', '결사의 각오', 'swords-emblem', { tp: 'buff', mp: 12, rng: [0, 0], ar: 0, st: ['atkUp', 3, 1], st2: ['thorn', 3, 1], fx: 'firesign' }, '내 공격이 오르고 받은 피해 25%를 돌려준다. 3턴', 'drums'],
    [18, 3, 'f_soul', '추혼삼검', 'sword-array', { tp: 'atk', mp: 17, mul: .6, hits: 3, crit: 10 }, '60%로 세 번, 필살 +10%', 'spearflower'],
    [23, 4, 'f_earth', '대지 가르기', 'earth-crack', { tp: 'aoe', mp: 20, mul: 1.5, rng: [1, 3], line: 3, st: ['defDn', 2, .7], fx: 'light1' }, '직선 3칸 150%, 70% 방어 감소', 'ray'],
    [28, 5, 'f_veil', '검막', 'shield-echoes', { tp: 'buff', mp: 21, rng: [0, 0], ar: 1, st: ['ward', 2, 1], st2: ['focus', 2, 1], fx: 'light2' }, '인접 아군까지 보호막과 필살 +25%. 2턴', 'grace'],
    [34, 5, 'f_thunder', '천뢰검', 'lightning-storm', { tp: 'atk', mp: 28, mul: 2.15, noc: 1, st: ['stun', 1, .35] }, '벼락을 두른 칼. 215%, 반격 불가, 35% 기절', 'thunderblade']],
  spear: [
    [3, 1, 'p_double', '이단 찌르기', 'spears', { tp: 'atk', mp: 9, mul: .72, hits: 2 }, '72%로 두 번', 'spearflower'],
    [7, 2, 'p_hook', '걸어 당기기', 'thrown-spear', { tp: 'atk', mp: 10, mul: 1.3, rng: [1, 2], st: ['slow', 2, 1] }, '사거리 2, 130%, 느려짐', 'leapslash'],
    [10, 2, 'p_circle', '창막 두르기', 'spinning-sword', { tp: 'aoe', mp: 14, mul: 1.25, rng: [0, 0], ar: 1, push: 1, fx: 'light4' }, '인접한 적 125%, 한 칸 밀친다', 'musou'],
    [14, 3, 'p_phalanx', '밀집 창진', 'shield-opposition', { tp: 'buff', mp: 15, rng: [0, 0], ar: 1, st: ['defUp', 3, 1], st2: ['thorn', 2, 1], fx: 'light2' }, '인접 아군까지 방어가 오르고 가시를 두른다', 'drums'],
    [18, 3, 'p_heart', '심장 꿰기', 'spear-feather', { tp: 'atk', mp: 17, mul: 1.6, crit: 15, st: ['defDn', 2, .8] }, '160%, 필살 +15%, 80% 방어 감소', 'spearflower'],
    [23, 4, 'p_river', '장강 가르기', 'sea-dragon', { tp: 'aoe', mp: 21, mul: 1.5, rng: [1, 4], line: 4, st: ['slow', 2, 1], fx: 'water2' }, '직선 4칸 150%, 느려짐', 'ray'],
    [28, 5, 'p_rain', '창우', 'spears', { tp: 'aoe', mp: 25, mul: 1.45, rng: [1, 4], ar: 1, st: ['root', 1, .5], fx: 'arrow' }, '창의 비. 십자 145%, 50% 봉쇄', 'volley'],
    [34, 5, 'p_dragon', '맹룡과강', 'spiked-dragon-head', { tp: 'atk', mp: 28, mul: 2.2, noc: 1, push: 1 }, '용이 강을 건넌다. 220%, 반격 불가, 밀침', 'dragonstrike']],
  cav: [
    [3, 1, 'c_pass', '스쳐 베기', 'horse-head', { tp: 'atk', mp: 8, mul: 1.25, run: .05 }, '125% + 달린 칸마다 5%', 'horsecharge'],
    [7, 2, 'c_dust', '흙먼지', 'dust-cloud', { tp: 'buff', foe: 1, mp: 10, rng: [0, 0], ar: 1, st: ['atkDn', 2, 1], st2: ['slow', 1, 1], fx: 'smoke' }, '인접한 적의 공격과 발을 묶는다', 'storm'],
    [10, 2, 'c_wedge', '쐐기 돌파', 'cavalry', { tp: 'atk', mp: 13, mul: 1.35, run: .06, st: ['defDn', 2, .7] }, '135% + 달린 칸마다 6%, 70% 방어 감소', 'horsecharge'],
    [14, 3, 'c_banner', '기수의 깃발', 'flying-flag', { tp: 'buff', mp: 14, rng: [0, 0], ar: 2, st: ['spd', 2, 1], st2: ['focus', 2, 1], fx: 'firesign' }, '반경 2칸 아군의 이동 +2, 필살 +25%', 'drums'],
    [18, 3, 'c_twin', '되돌아 치기', 'cycle', { tp: 'atk', mp: 17, mul: .9, hits: 2 }, '지나갔다 돌아오며 90%로 두 번', 'horsecharge'],
    [23, 4, 'c_line', '철마종횡', 'chariot', { tp: 'aoe', mp: 21, mul: 1.5, rng: [1, 4], line: 4, push: 1, fx: 'light1' }, '직선 4칸 150%, 밀친다', 'stampede'],
    [28, 5, 'c_moon', '달 아래 삼천 리', 'moon', { tp: 'atk', mp: 24, mul: 1.75, run: .08, st: ['atkDn', 2, 1] }, '175% + 달린 칸마다 8%, 공격 감소', 'horsecharge'],
    [34, 5, 'c_sky', '천하질주', 'wing-cloak', { tp: 'aoe', mp: 30, mul: 1.75, rng: [0, 0], ar: 2, st: ['slow', 2, 1], fx: 'light5' }, '반경 2칸 175%, 느려짐', 'pegasus']],
  bow: [
    [3, 1, 'b_leg', '다리 겨누기', 'striking-arrows', { tp: 'atk', mp: 8, mul: 1.3, st: ['slow', 2, 1] }, '130%, 느려짐', 'sunarrow'],
    [7, 2, 'b_whistle', '우는살', 'winged-arrow', { tp: 'atk', mp: 9, mul: 1.25, st: ['mark', 2, 1] }, '소리 내며 나는 화살. 125%, 표적', 'sunarrow'],
    [10, 2, 'b_poison', '독화살', 'poison-gas', { tp: 'atk', mp: 12, mul: 1.35, st: ['poison', 3, .8] }, '135%, 80% 중독', 'sunarrow'],
    [14, 3, 'b_focus', '숨 고르기', 'archery-target', { tp: 'buff', mp: 10, rng: [0, 0], ar: 0, st: ['focus', 3, 1], st2: ['stealth', 1, 1], fx: 'light3' }, '필살 +25%, 한 턴 숨는다', 'grace'],
    [18, 3, 'b_cross', '십자 사격', 'arrow-cluster', { tp: 'aoe', mp: 17, mul: 1.32, rng: [2, 5], ar: 1, st: ['atkDn', 2, .6], fx: 'arrow' }, '십자 132%, 60% 공격 감소', 'volley'],
    [23, 4, 'b_wing', '날개 꿰기', 'feathered-wing', { tp: 'atk', mp: 19, mul: 1.6, crit: 20, rng: [2, 6], noc: 1 }, '사거리 6, 160%, 필살 +20%', 'sunarrow'],
    [28, 5, 'b_storm', '화살 폭풍', 'arrows-shield', { tp: 'aoe', mp: 27, mul: 1.42, rng: [2, 6], ar: 2, fx: 'arrow' }, '사거리 6, 반경 2칸 142%', 'volley'],
    [34, 5, 'b_star', '북두를 쏘다', 'falling-star', { tp: 'atk', mp: 28, mul: 2.15, rng: [2, 7], noc: 1, st: ['mark', 2, 1] }, '사거리 7, 215%, 표적', 'sunarrow']],
  strat: [
    [3, 1, 'm_spark', '도깨비불', 'fire', { tp: 'mag', mp: 7, mul: 1.32, rng: [1, 4], ar: 0, st: ['atkDn', 1, .6], fx: 'arcane3' }, '132%, 60% 공격 감소. 비가 와도 쓴다', 'firerain'],
    [7, 2, 'm_quick', '흐르는 모래', 'quicksand', { tp: 'mag', mp: 12, mul: 1.22, rng: [1, 4], ar: 1, el: 'earth', st: ['slow', 2, 1], fx: 'smoke' }, '십자 122%, 느려짐', 'earth'],
    [10, 2, 'm_gale', '회오리 부적', 'whirlwind', { tp: 'mag', mp: 13, mul: 1.25, rng: [1, 4], ar: 1, el: 'wind', st: ['defDn', 2, .6], fx: 'light3' }, '십자 125%, 60% 방어 감소', 'storm'],
    [14, 3, 'm_read', '적진 간파', 'eye-target', { tp: 'buff', mp: 14, rng: [0, 0], ar: 2, st: ['focus', 2, 1], st2: ['flow', 2, 1], fx: 'light2' }, '반경 2칸 아군의 필살 +25%, 매턴 책략 +8', 'grace'],
    [18, 3, 'm_mirror', '얼음 거울', 'ice-spear', { tp: 'mag', mp: 17, mul: 1.32, rng: [1, 5], ar: 1, el: 'water', st: ['root', 1, .5], fx: 'water4' }, '십자 132%, 50% 봉쇄', 'glacier'],
    [23, 4, 'm_rain', '검은 비', 'heavy-lightning', { tp: 'mag', mp: 23, mul: 1.36, rng: [1, 5], ar: 2, el: 'thunder', st: ['dull', 2, .7], fx: 'blue' }, '반경 2칸 136%, 70% 지력 저하', 'thundergod'],
    [28, 5, 'm_phoenix', '주작의 날개', 'fire-silhouette', { tp: 'mag', mp: 29, mul: 1.52, rng: [1, 6], ar: 2, el: 'fire', burn: 1, fx: 'boom' }, '사거리 6, 반경 2칸 152%, 불', 'phoenix'],
    [34, 5, 'm_four', '사신강림', 'yin-yang', { tp: 'mag', mp: 38, mul: 1.8, rng: [1, 6], ar: 2, st: ['defDn', 2, 1], st2: ['atkDn', 2, 1], fx: 'arcane6' }, '반경 2칸 180%, 공격과 방어 감소', 'genesis']],
  doctor: [
    [3, 1, 'h_tea', '약차 한 모금', 'herbs-bundle', { tp: 'heal', mp: 7, mul: .7, rng: [0, 2], ar: 0, up: ['regen', 2], fx: 'nature' }, '조금 회복하고 2턴 동안 재생', 'grace'],
    [7, 2, 'h_needle', '침술', 'syringe', { tp: 'heal', mp: 9, mul: .6, rng: [0, 3], ar: 0, clean: 1, up: ['focus', 2], fx: 'nature' }, '상태이상을 풀고 필살 +25%', 'grace'],
    [10, 2, 'h_light', '정화의 빛', 'holy-water', { tp: 'mag', mp: 12, mul: 1.3, rng: [1, 4], ar: 0, st: ['atkDn', 2, .8], fx: 'light2' }, '적에게 130%, 80% 공격 감소', 'judge'],
    [14, 3, 'h_circle', '약초밭', 'lotus-flower', { tp: 'heal', mp: 16, mul: .7, troop: .2, rng: [0, 3], ar: 1, up: ['regen', 2], fx: 'nature' }, '십자 회복, 병사 20%, 재생', 'petals'],
    [18, 3, 'h_shell', '거북 등껍질', 'shield-echoes', { tp: 'buff', mp: 15, rng: [0, 3], ar: 1, st: ['ward', 2, 1], st2: ['regen', 2, 1], fx: 'light2' }, '십자 범위 보호막과 재생. 2턴', 'grace'],
    [23, 4, 'h_judge', '천벌', 'angel-outfit', { tp: 'mag', mp: 21, mul: 1.55, rng: [1, 5], ar: 1, st: ['seal', 1, .6], fx: 'light2' }, '십자 155%, 60% 봉책', 'judge'],
    [28, 5, 'h_spring', '봄의 숨결', 'health-increase', { tp: 'heal', mp: 26, mul: .95, troop: .3, rng: [0, 4], ar: 2, clean: 1, fx: 'heart' }, '반경 2칸 회복, 병사 30%, 상태이상 해제', 'petals'],
    [34, 5, 'h_bell', '생명의 종', 'heart-wings', { tp: 'heal', mp: 36, mul: 1.3, troop: .4, rng: [0, 0], ar: 3, up: ['ward', 2], fx: 'light2' }, '반경 3칸 큰 회복, 병사 40%, 보호막', 'grace']],
  thief: [
    [3, 1, 't_sand', '모래 뿌리기', 'dust-cloud', { tp: 'atk', mp: 7, mul: 1.25, st: ['atkDn', 2, .8] }, '125%, 80% 공격 감소', 'shadowx'],
    [7, 2, 't_star', '표창 던지기', 'thrown-daggers', { tp: 'atk', mp: 9, mul: 1.28, rng: [1, 3], crit: 15 }, '사거리 3, 128%, 필살 +15%', 'sunarrow'],
    [10, 2, 't_venom', '독니', 'daggers', { tp: 'atk', mp: 12, mul: 1.35, st: ['poison', 3, .85] }, '135%, 85% 중독', 'shadowx'],
    [14, 3, 't_smoke', '연막', 'hidden', { tp: 'buff', mp: 12, rng: [0, 0], ar: 0, st: ['stealth', 2, 1], st2: ['spd', 2, 1], fx: 'smoke' }, '두 턴 숨고 이동 +2', 'storm'],
    [18, 3, 't_wire', '거미줄 그물', 'spider-web', { tp: 'aoe', mp: 16, mul: 1.25, rng: [1, 3], ar: 1, st: ['root', 1, .6], fx: 'light4' }, '십자 125%, 60% 봉쇄', 'moondance'],
    [23, 4, 't_nine', '구영연참', 'ninja-mask', { tp: 'atk', mp: 20, mul: .58, hits: 3, crit: 20, noc: 1 }, '58%로 세 번, 필살 +20%, 반격 불가', 'shadowx'],
    [28, 5, 't_moon', '그믐달', 'moon-claws', { tp: 'aoe', mp: 24, mul: 1.5, rng: [0, 0], ar: 2, st: ['defDn', 2, .8], fx: 'light4' }, '반경 2칸 150%, 80% 방어 감소', 'moondance'],
    [34, 5, 't_end', '한 줄 그림자', 'bleeding-eye', { tp: 'atk', mp: 28, mul: 1.65, exec: 1, noc: 1, crit: 20 }, '약해진 적에게 최대 330%, 필살 +20%', 'inkslash']],
  dancer: [
    [3, 1, 'd_step', '나비 걸음', 'boots', { tp: 'buff', mp: 7, rng: [0, 2], ar: 0, st: ['spd', 2, 1], st2: ['focus', 1, 1], fx: 'light3' }, '아군 하나 이동 +2, 필살 +25%', 'petals'],
    [7, 2, 'd_petal', '꽃잎 칼날', 'lotus', { tp: 'mag', mp: 10, mul: 1.35, rng: [1, 3], ar: 0, st: ['defDn', 2, .7], fx: 'heart' }, '135%, 70% 방어 감소', 'petals'],
    [10, 2, 'd_lull', '달래는 가락', 'lyre', { tp: 'heal', mp: 11, mul: .6, rng: [0, 3], ar: 1, fx: 'heart' }, '십자 범위를 조금씩 회복', 'petals'],
    [14, 3, 'd_drum', '북장단', 'drum', { tp: 'buff', mp: 14, rng: [0, 0], ar: 2, st: ['atkUp', 2, 1], st2: ['regen', 2, 1], fx: 'firesign' }, '반경 2칸 공격 상승과 재생. 2턴', 'drums'],
    [18, 3, 'd_mirage', '아지랑이', 'charm', { tp: 'buff', foe: 1, mp: 16, rng: [1, 4], ar: 1, st: ['dull', 2, 1], st2: ['conf', 1, .4], fx: 'heart' }, '십자 범위 지력 저하, 40% 혼란', 'petals'],
    [23, 4, 'd_wave', '비단 물결', 'at-sea', { tp: 'mag', mp: 21, mul: 1.45, rng: [1, 4], ar: 1, st: ['slow', 2, 1], fx: 'water5' }, '십자 145%, 느려짐', 'moondance'],
    [28, 5, 'd_finale', '마지막 막', 'musical-notes', { tp: 'buff', mp: 27, rng: [0, 0], ar: 3, st: ['atkUp', 3, 1], st2: ['flow', 3, 1], fx: 'firesign' }, '반경 3칸 공격 상승, 매턴 책략 +8. 3턴', 'drums'],
    [34, 5, 'd_moon', '월궁의 꿈', 'moon', { tp: 'mag', mp: 32, mul: 1.65, rng: [1, 5], ar: 2, st: ['conf', 1, .35], fx: 'heart' }, '반경 2칸 165%, 35% 혼란', 'moondance']],
  engineer: [
    [3, 1, 'e_nail', '못질', 'flat-hammer', { tp: 'atk', mp: 8, mul: 1.32, st: ['root', 1, .5] }, '132%, 50% 봉쇄', 'quakefist'],
    [7, 2, 'e_barrel', '통 굴리기', 'barrel', { tp: 'aoe', mp: 13, mul: 1.25, rng: [1, 3], line: 3, push: 1, fx: 'boom' }, '직선 3칸 125%, 밀친다', 'ray'],
    [10, 2, 'e_fix', '방패 덧대기', 'armor-upgrade', { tp: 'buff', mp: 11, rng: [0, 2], ar: 1, st: ['defUp', 3, 1], fx: 'light2' }, '십자 범위 방어 상승. 3턴', 'drums'],
    [14, 3, 'e_shock', '땅울림', 'earth-crack', { tp: 'aoe', mp: 16, mul: 1.32, rng: [0, 0], ar: 1, st: ['stun', 1, .3], fx: 'boom' }, '인접한 적 132%, 30% 기절', 'earth'],
    [18, 3, 'e_ram', '성문 부수기', 'battering-ram', { tp: 'atk', mp: 17, mul: 1.65, st: ['defDn', 3, 1], push: 1 }, '165%, 방어 감소 3턴, 밀친다', 'axequake'],
    [23, 4, 'e_mortar', '진천뢰', 'dynamite', { tp: 'aoe', mp: 22, mul: 1.45, rng: [2, 6], ar: 1, el: 'fire', burn: 1, st: ['stun', 1, .25], fx: 'boom' }, '사거리 6, 십자 145%, 불, 25% 기절', 'comet'],
    [28, 5, 'e_fort', '하룻밤의 성', 'castle', { tp: 'buff', mp: 26, rng: [0, 0], ar: 2, st: ['ward', 3, 1], st2: ['defUp', 3, 1], fx: 'light2' }, '반경 2칸 보호막과 방어 상승. 3턴', 'grace'],
    [34, 5, 'e_dragon', '화룡출수', 'spiked-dragon-head', { tp: 'aoe', mp: 32, mul: 1.65, rng: [2, 7], ar: 2, el: 'fire', burn: 1, fx: 'boom' }, '사거리 7, 반경 2칸 165%, 불', 'phoenix']],
  drift: [
    [3, 1, 'x_echo', '기억의 검', 'winged-sword', { tp: 'atk', mp: 8, mul: 1.38 }, '저쪽 세계에서 배운 칼. 138%', 'cross'],
    [7, 2, 'x_step', '틈새 걸음', 'portal', { tp: 'atk', mp: 10, mul: 1.35, rng: [1, 3], crit: 10 }, '사거리 3, 135%, 필살 +10%', 'shadowx'],
    [10, 2, 'x_burst', '균열 폭발', 'star-swirl', { tp: 'aoe', mp: 14, mul: 1.28, rng: [1, 3], ar: 1, fx: 'arcane6' }, '십자 128%', 'gate'],
    [14, 3, 'x_vow', '네 사람의 약속', 'linked-rings', { tp: 'buff', mp: 15, rng: [0, 0], ar: 2, st: ['atkUp', 2, 1], st2: ['ward', 2, 1], fx: 'light2' }, '반경 2칸 공격 상승과 보호막. 2턴', 'grace'],
    [18, 3, 'x_wheel', '시간의 톱니', 'cycle', { tp: 'atk', mp: 17, mul: .88, hits: 2, st: ['slow', 2, 1] }, '88%로 두 번, 느려짐', 'cross'],
    [23, 4, 'x_star', '유성검', 'falling-star', { tp: 'aoe', mp: 22, mul: 1.48, rng: [1, 5], ar: 1, fx: 'zapball' }, '사거리 5, 십자 148%', 'starfall'],
    [28, 5, 'x_dome', '되감긴 하루', 'sundial', { tp: 'heal', mp: 27, mul: .8, troop: .25, rng: [0, 0], ar: 2, clean: 1, up: ['focus', 2], fx: 'light2' }, '반경 2칸 회복, 병사 25%, 필살 +25%', 'grace'],
    [34, 5, 'x_end', '세계의 끝', 'portal', { tp: 'atk', mp: 29, mul: 2.2, rng: [1, 3], noc: 1, st: ['seal', 1, .6] }, '사거리 3, 220%, 반격 불가, 60% 봉책', 'inkslash']]
};
const SCENE = {}; /* 스킬 id → 장면 */
for (const l in LINESK) for (const [lv, t, id, n, ico, o, d, sc] of LINESK[l]) { SK[id] = { n, ico: ICONS[ico] ? ico : { atk: 'sword-clash', aoe: 'spinning-sword', mag: 'fire-wave', buff: 'swords-emblem', heal: 'healing' }[o.tp], ...o, fam: l, llv: lv, sc, d }; SCENE[id] = sc; }
/* 이 계열에서 지금 단계와 레벨로 익힐 수 있는 것 */
const lineSk = (cl, lv) => { let l = cl; while (CL[l].pr.length) l = CL[l].pr[0]; if (l === 'returnee') l = 'drift'; const t = CL[cl].t; return (LINESK[l] || []).filter(q => lv >= q[0] && t >= q[1]).map(q => q[2]); };
const lineNext = cl => { let l = cl; while (CL[l].pr.length) l = CL[l].pr[0]; return LINESK[l === 'returnee' ? 'drift' : l] || []; };

/* ───── 고유기 ───── */
const SIGLV = [6, 22], SGC = {
  a: ['atk', [1.48, 11], [1.88, 17], {}, '일격'], s: ['atk', [1.55, 15], [1.98, 21], { noc: 1 }, '반격 불가의 일격'], d: ['atk', [.8, 13], [1, 19], { hits: 2 }, '두 번 연속'], t: ['atk', [.55, 14], [.68, 20], { hits: 3 }, '세 번 연속'],
  r: ['atk', [1.4, 13], [1.75, 19], { rng: [1, 3], far: 1 }, '멀리서 치는 일격'], r2: ['atk', [1.48, 15], [1.85, 21], { rng: [1, 4], noc: 1, far: 1 }, '멀리서 치는 반격 불가의 일격'], t2: ['atk', [.75, 14], [.94, 20], { rng: [1, 3], hits: 2, far: 1 }, '멀리서 두 번 연속'],
  o: ['aoe', [1.28, 14], [1.55, 20], { rng: [0, 0], ar: 1, fx: 'light1' }, '인접한 적 모두'], c: ['aoe', [1.25, 16], [1.5, 22], { rng: [1, 4], ar: 1, fx: 'boom' }, '십자 범위'], l: ['aoe', [1.35, 15], [1.62, 21], { rng: [1, 3], line: 3, fx: 'light1' }, '직선 3칸'],
  m: ['mag', [1.28, 16], [1.55, 22], { rng: [1, 4], ar: 1, fx: 'arcane6' }, '십자 범위 계략'], b: ['buff', [0, 14], [0, 18], { rng: [0, 0], ar: 1, fx: 'firesign' }, '인접한 아군까지'], f: ['buff', [0, 14], [0, 18], { foe: 1, rng: [0, 0], ar: 2, fx: 'cross' }, '반경 2칸의 적'], e: ['heal', [.8, 14], [1.1, 20], { rng: [0, 3], ar: 1, troop: .15, fx: 'nature' }, '십자 범위 회복']
};
const SGST = { atkUp: '공격 상승', atkDn: '공격 감소', defUp: '방어 상승', defDn: '방어 감소', ward: '보호막', regen: '재생', focus: '필살 +25%', flow: '매턴 책략 +8', spd: '이동 +2', slow: '느려짐', root: '봉쇄', stun: '기절', conf: '혼란', seal: '봉책', dull: '지력 저하', mark: '표적', poison: '중독', thorn: '가시' };
const SGICO = { a: 'sword-clash', s: 'sword-slice', d: 'crossed-swords', t: 'sword-array', r: 'winged-arrow', r2: 'archery-target', t2: 'arrow-cluster', o: 'spinning-sword', c: 'dynamite', l: 'thrown-spear', b: 'trumpet-flag', f: 'shouting', e: 'healing', fire: 'fire-wave', water: 'big-wave', ice: 'ice-spear', wind: 'whirlwind', thunder: 'lightning-storm', earth: 'falling-rocks', dark: 'psychic-waves', holy: 'falling-star' };
/* 고유 직함: 이름난 장수는 병과와 따로 자기만의 자리를 갖는다 */
const ARM_ = {};
/* 그림마다 어울리는 자세: [그대로 두어도 되는 무기 부류, 그림들]. 다르면 앞의 부류로 바꿔 쥔다 */
const WGRP = { spear: ['spear halberd', 'longdan jinma sanjian dangpa'], snake: ['snake', 'zhangba'], halberd: ['halberd glaive', 'fangtian'], glaive: ['glaive halberd', 'qinglong yuedao woldo'], axe: ['axe hammer', 'gaishan langya manbang dat'], hammer: ['hammer axe', 'liuxing pyeongon mokuryuma singijeon chongtong tiebian'], staff: ['staff', 'jiujie seokjang but honcheon'], fan: ['fan', 'luojia heiyu fengyan kkot'], bow: ['bow', 'wanshi baodiao hongyan gakgung maekgung noegong'], book: ['book', 'chimtong'], drum: ['drum', 'gayageum pipa'], sword: ['sword dual hwando hero dagger', 'shuanggu yitian guding shuangji lingdao baihong qixing maljojang wuji feidao hwandu chiljido byeokcho hwarang ssangryong sain'] };
function mkSig(id) {
  const q = ARMS[id]; if (!q || !CH[id]) return; const [wa0, wn, pk, job, code, n, fx, sc, lore] = q.split('|'), [wa, wc] = wa0.split('+'), [k, el] = code.split(':'), [tp, A1, A2, base, word] = SGC[k], [j1, j2] = job.split('>'); if (!WPK[pk]) throw Error('무기 결 ' + id);
  ARM_[id] = { wa, wn, pk, j1, j2: j2 || j1, n, lore, k };
  [A1, A2].forEach(([mul, mp], r) => {
    const o = { ...base, tp, mp, sig: r + 1, who: id }, txt = []; if (mul) { o.mul = mul; txt.push(`${word} ${Math.round(mul * 100)}%`); } else txt.push(word); if (r && k === 'l') { o.line = 4; o.rng = [1, 4]; txt[0] = txt[0].replace('3칸', '4칸'); } if (r && k === 'b') { o.ar = 2; txt[0] = '반경 2칸의 아군'; } if (o.rng && o.rng[1] > 1 && !o.line) txt.push(`사거리 ${o.rng[1]}`); if (o.rng && o.rng[1] > 1 && ['r', 'r2', 't2'].includes(k)) o.far = 1; if (el && !['dark', 'holy', 'ice'].includes(el)) o.el = el; if (el === 'ice') o.el = 'water';
    /* 비가 오면 못 쓰는 불도, 물가가 필요한 물도 고유기만은 언제나 쓴다 */ if (el === 'fire') { o.burn = 1; o.allwx = 1; }
    let i = 0; for (const s of (fx || '').split(',').filter(Boolean)) { const [st, t, p] = s.split(':'), tn = +t || 0, pr = p === undefined ? 1 : +p; if (tp === 'heal') { if (st === 'clean') { o.clean = 1; txt.push('상태이상 해제'); } else if (st === 'troop') { o.troop = r ? .5 : .35; txt.push(`병사 ${o.troop * 100}%`); } else { o.up = [st, tn + r]; txt.push(`${SGST[st]} ${tn + r}턴`); } continue; }
      if (['laststand', 'atkUp'].includes(st) && !tn) { o.desp = 1; txt.push('내 체력이 낮을수록 강하다'); continue; } if (['drain', 'regen'].includes(st) && !tn) { o.drain = r ? .35 : .25; txt.push(`피해의 ${o.drain * 100}% 회복`); continue; } if (st === 'burn') { o.burn = 1; o.el = 'fire'; o.allwx = 1; txt.push('불을 낸다'); continue; } if (st === 'charm') { o.st = ['conf', 1, r ? .45 : .3]; txt.push(`${r ? 45 : 30}% 혼란`); continue; }
      const pp = tn ? Math.min(1, pr + (r ? .15 : 0)) : 1, v = [st, tn || 2, tn ? pp : .8]; o[i++ ? 'st2' : 'st'] = v; txt.push(`${v[2] < 1 ? Math.round(v[2] * 100) + '% ' : ''}${SGST[st]}${v[1] > 1 ? ' ' + v[1] + '턴' : ''}`); }
    const key = `sg_${id}${r ? 'x' : ''}`; SK[key] = { n: r ? `진 · ${n}` : n, ico: ICONS[SGICO[el || k]] ? SGICO[el || k] : 'scroll-unfurled', ...o, d: `【${CH[id].n} 고유기】 ${txt.join(', ')}`, lore }; SCENE[key] = sc || { a: 'leapslash', s: 'cross', d: 'petalblade', t: 'spearflower', r: 'sunarrow', r2: 'sunarrow', t2: 'sunarrow', o: 'musou', c: 'earth', l: 'ray', m: 'taiji', b: 'drums', f: 'drums', e: 'grace' }[k];
    SK[key].sc = SCENE[key];
    /* 진 고유기의 두 갈래: 위력형(p)은 더 세고 비싸다. 보조형(s)은 조금 약한 대신 둘레의 아군을 돕는다 */
    if (r) for (const b of ['p', 's']) { const z = { ...SK[key], sbr: b }, L = []; if (b === 'p') { if (z.mul) { z.mul = +(z.mul * 1.14).toFixed(2); L.push(`위력 ${Math.round(z.mul * 100)}%`); } else { z.st = z.st && [z.st[0], z.st[1] + 1, z.st[2]]; if (z.st2) z.st2 = [z.st2[0], z.st2[1] + 1, z.st2[2]]; L.push('효과 1턴 더'); } if (z.hits === undefined && z.mul && tp !== 'heal') { z.crit = (z.crit || 0) + 10; L.push('필살 +10%'); } z.mp += 4; } else { if (z.mul) { z.mul = +(z.mul * .88).toFixed(2); L.push(`위력 ${Math.round(z.mul * 100)}%`); } z.mp = Math.max(8, z.mp - 3); z.aid = tp === 'heal' || tp === 'buff' ? { r: 2, hp: .1 } : ['guard', 'mercy', 'lead'].includes(pk) ? { r: 2, st: ['ward', 1], hp: .06 } : { r: 2, st: ['atkUp', 2] }; L.push(z.aid.st ? `두 칸 안의 아군에게 ${SGST[z.aid.st[0]]} ${z.aid.st[1]}턴${z.aid.hp ? ', 체력 6%' : ''}` : '두 칸 안의 아군 체력 10% 회복'); } z.d = `${SK[key].d.replace(/\d+% 위력|(일격|연속|모두|범위|계략|회복|\d칸) \d+%/, m => m.replace(/\d+%/, `${Math.round(z.mul * 100)}%`))}${L.length ? ` / ${L.filter(q => !/^위력/.test(q)).join(', ')}` : ''}`; SK[key + b] = z; SCENE[key + b] = SCENE[key]; }
  });
  /* 애병의 그림은 타고난 무기 부류를 그대로 들고 있을 때만 */ const L = LOOK[id]; if (L && !L.beast && Art.W[wa] && L.wp && L.wp !== 'none') { L.wa = wa; if (wc) L.wc = wc; const g = Object.keys(WGRP).find(k => WGRP[k][1].split(' ').includes(wa)); if (g && !WGRP[g][0].split(' ').includes(L.wp)) L.wp = g; }
}
const sigBr = id => { const c = typeof G !== 'undefined' && G && G.chars[id]; return c && c.sb || ''; }, sigSk = (id, lv, foe) => !ARM_[id] || lv < SIGLV[0] ? [] : [`sg_${id}${lv >= SIGLV[1] ? 'x' + (foe ? '' : sigBr(id)) : ''}`];
const jobOf = (id, lv) => ARM_[id] ? lv >= SIGLV[1] ? ARM_[id].j2 : ARM_[id].j1 : '';
const armPk = u => u && u.id && !u.mon && ARM_[u.id] ? ARM_[u.id].pk : '';
