/* 26-starfall.js — 이야기를 하나로 꿰는 장
   1) 상황에 따라 달라지는 대사 when()          2) 막간: 꺼진 별의 꿈(dr1), 무너진 도시의 하룻밤(wn1)
   3) 새 전장 넷: 기록을 먹는 사관 → 네 사람의 주파수 (2막), 꺼진 별의 식탁 → 문을 붙든 사람 (3막)
   4) 자유 공략 도중의 이야기(MILE): 몇 곳 이겼을 때마다 이야기가 한 걸음 나아간다
   5) 앞뒤가 맞지 않던 대사 바로잡기            6) 새 실마리가 뒤에서 돌아오는 장면
   새 줄기: 귀환자들이 다녀온 「저쪽 세계」는 마왕이 잃어버린 별의 기억이고, 네 사람의 무기는 그 별의 네 친구가 쓰던 것이다.
   스무 해 전에도 넷이 있었다. 그때의 한 사람(시장 지게꾼)은 “싫다”고 말하고, 지금도 틈의 문을 안에서 붙들고 있다 */
'use strict';
/* 대사 배열 안의 when(조건, [맞을 때], [아닐 때]) */
const when = (f, a, b = []) => g => f(g || G) ? a : b;
const isMe = h => g => g.me === h, near_ = (g, h) => g.me === h || !!g.chars[h], alive_ = (g, h) => g.me === h || !['enemy', 'fallen'].includes(rSt(g, h));
const fixL = (L, from, to) => { const i = L.findIndex(q => typeof q === 'string' && q.includes(from)); if (i < 0) throw Error('바로잡을 대사 없음: ' + from); if (typeof to === 'string') L[i] = L[i].replace(from, to); else L.splice(i, 1, to); };

/* ═════ 2. 막간 ═════ */
const HAND = { semini: ['검', '붉은 끈이 감긴 낡은 검'], honggu: ['활', '얼음처럼 맑은 활'], hadori: ['창', '문짝만 한 창'], changgwoni: ['부채', '끝이 그을린 부채'] };
CHO.fs1.opts.forEach(o => { o.next = 'dr1'; });
choice('dr1', { bg: 'snow', big: 1, who: 'me', art: 'table', head: '꺼진 별의 꿈', q: '작은 식탁에 의자가 넷. 셋은 비어 있고, 누군가 방금까지 앉아 있던 것처럼 따뜻하다. {me}는 꿈속에서 무엇을 하겠는가?',
  pre: ['|그날 밤, {me}는 꿈을 꾸었다. 이세계에 떨어졌던 그 짧은 시간의 꿈이었다.', '|아주 작은 별이었다. 언덕 하나, 집 네 채, 우물 하나. 하늘 한가운데가 유리처럼 깨져 있었다.', g => [`|{me}는 그 언덕에서 ${josa(HAND[g.me][1], '을', '를')} 주웠다. 주인을 기다리듯 땅에 꽂혀 있던 것이었다.`], 'me|…그래. 여기였어. 내가 다녀온 데가.', '|누가 부른 것도 아닌데, 고기 타는 냄새가 났다.'], opts: [
    { t: '타는 고기를 뒤집는다', d: '모든 동료의 인연 +1', tag: '의', set: g => { for (const i in g.chars) if (i !== g.me) g.bond[i] = (g.bond[i] || 0) + 1; g.flags.dream = 1; }, say: ['|고기를 뒤집자 어딘가에서 웃음소리가 셋 들렸다. 얼굴은 보이지 않았다.', '|“또 태웠어? 이번엔 진짜 네가 구워.”', 'me|…누구한테 하는 말이지?'], next: 'route' },
    { t: '무기에 새겨진 글씨를 읽는다', d: '{me}의 능력 포인트 +4', set: g => { g.chars[g.me].pt += 4; g.flags.dream = 2; }, say: ['|손잡이 안쪽에 아주 작은 글씨가 있었다. 「넷 중 하나의 것. 돌려받으러 갈게.」', 'me|주인이 있는 물건이었네. …그런데 왜 나한테 왔을까.'], next: 'route' },
    { t: '깨진 하늘 너머를 노려본다', d: '승급패 1개', set: g => { g.use.seal = (g.use.seal || 0) + 1; g.flags.dream = 3; }, say: ['|틈 너머에서 무언가가 이쪽을 보고 있었다. 마왕의 눈이 아니었다. 눈이 아예 없었다.', '|“넷이나 되네요. 하나면 충분한데.”', '|잠에서 깼을 때 창밖은 아직 새벽이었다.'], next: 'route' }] });

CHO.xj.opts.forEach(o => { o.next = 'wn1'; });
choice('wn1', { bg: 'swamp', big: 1, who: 'me', head: '무너진 도시의 하룻밤', q: '내일이면 검은 기둥으로 떠난다. 오늘 밤, {me}는 어디에 있을까?',
  pre: ['|회의가 끝난 시청 지하. 전기는 들어왔다 나갔다 했다. 사람들은 어둠 속에서도 서로의 자리를 만들어 주었다.', 'kid|형, 하늘에 금 간 거 아파? 하늘이.', 'me|…아프겠지. 그러니까 붙여 줘야지.', when(g => g.flags.cit, ['stmaster|마지막 열차에 탔던 사람들이 담요를 보내왔습니다. 이천 장입니다.'])], opts: [
    { t: '부상자 천막에서 물을 나른다', d: '의 +2, 응급 약품', tag: '의', set: g => { eu(g, 2); g.use.herb = (g.use.herb || 0) + 4; }, say: ['|천막에는 두 나라의 병사가 한 침상을 나눠 쓰고 있었다. 누가 어느 편인지는 물통을 받을 때만 잠깐 보였다.', when(g => g.chars.hwata, ['hwata|손이 빠르구려. 의원 해 볼 생각은 없소?', 'me|피를 보면 어지러워서요.', 'hwata:smile|그런 사람이 물통을 삼백 번 날랐단 말이오.'], ['|새벽녘, 어린 병사 하나가 잠결에 소매를 붙잡았다. {me}는 날이 샐 때까지 그 자리에 앉아 있었다.'])], next: 'fs3' },
    { t: '옥상에 올라 금 간 하늘을 본다', d: '모든 동료의 인연 +1', set: g => { for (const i in g.chars) if (i !== g.me) g.bond[i] = (g.bond[i] || 0) + 1; }, say: g => { const p = rivals(g).filter(h => g.chars[h]), c = START[g.me].with[0]; return p.length ? [`|옥상에는 먼저 온 사람이 있었다.`, { semini: 'semini|여기서 보니까 우리 동네 엄청 작다. 한 명씩 다 밥 사 줄 수 있을 것 같아.', honggu: 'honggu|무너진 데서 나는 소리가 있어. 근데 고치는 망치 소리가 더 커. 방금 역전했어.', hadori: 'hadori|시장에 전화했어. “밥은 먹고 싸우냐”고. 먹었다고 했어. 너도 먹었다고 했어.', changgwoni: 'changgwoni|계획서를 다시 쓰고 있어. 「무너진 곳부터 답사할 것」. 열여섯 번째 판이야.' }[p[0]], '|두 사람은 해가 뜰 때까지 별 대신 도시의 불빛을 세었다.'] : [`${c}|혼자 올라올 줄 알았어요. 그래서 먼저 와 있었죠.`, 'me|…하늘이 저렇게 됐는데도, 별은 떠 있네.', `${c}:smile|금 사이로 보이니까 더 또렷한데요, 뭘.`]; }, next: 'fs3' },
    { t: '무기를 갈며 밤을 새운다', d: '{me}의 능력 포인트 +5', set: g => { g.chars[g.me].pt += 5; }, say: [g => [`|{me}는 ${HAND[g.me][1]}의 날과 결을 천천히 닦았다. 꿈속의 언덕이 떠올랐다.`], 'me|주인을 찾으면 돌려줄게. 그때까지만, 좀 빌리자.', '|불빛이 한 번 깜빡였다. 그러라는 것 같았다.'], next: 'fs3' }] });

/* ═════ 3. 새 전장 ═════ */
/* 스무 해 전의 귀환자. 중리시장에서 지게를 지던 사내 */
CH.gatekeeper = { ...CH.hadori, s: [330, 46, 70, 26, 26, 20], n: '문을 붙든 사내', cl: 'spear', hero: 0, role: '스무 해 전의 귀환자', gr: 1.34, ps: 'tough', d: '말이 없고, 문 앞에 서 있기만 하던 사람. 셋을 쓰러뜨리라는 목소리에 “싫다”고 답했다.', cry: ['…….', '못 지나간다.'], eq: { a: 'a1' } };
LOOK.gatekeeper = { ...LOOK.hadori, sc: 1.14, hair: { ...LOOK.hadori.hair, c: '#8a8688' }, beard: 'bushy', beardC: '#8a8688', arm: { s: 'lam', c: '#4a4a58', c2: '#c8b48a' }, hat: { s: 'band', c: '#c8bfae' }, small: 1, cape: '#5a4a3a' };

const star = o => stage({ xp: 1, ...o });
star({ id: 'nw_library', n: 6, pn: '한밭도서관', t: '기록을 먹는 사관', place: '문화동 한밭도서관', pt: ['dj', '서대전'], after: 2, th: 'night', wx: 'cloud', bg: 'swamp', fac: 'magic', max: 8, sp: [10, 14],
  map: '21x16 rh13 rv10 S2,2,6,1 S13,2,6,1 S2,5,6,1 S13,5,6,1 S2,8,6,1 S13,8,6,1 P0,10,4,2 P17,10,4,2 A0,0,2,2 A19,0,2,2 C7,12 E14,12 H10,11 V3,14', con: '사라지는 서가', tip: '서가 사이에 흩어진 책장을 모은다. 서가는 몸을 숨기기 좋은 자리다',
  en: ['F8,7a F12,7a P10,4 M4,4 M16,4 B5,7 B15,7 T2,10a T18,10a M10,2 H9,2 P11,9', ['skel', 0, 6, 10, 'a'], ['skel', 0, 14, 10, 'a']], win: { t: 'collect', pts: [[4, 3], [16, 3], [4, 9], [16, 6]], d: '찢겨 나간 책장 네 장을 되찾는다', it: '찢긴 책장', ico: 'scroll-unfurled' }, limit: 13, gold: 3000, items: { scroll: 3 },
  rein: [{ turn: 4, en: ['M9,1 M11,1 F1,13a F19,13a'], say: ['jangsusa|한 줄만 지우면 됩니다. 그러면 아무도 슬퍼하지 않아요. 애초에 없던 사람이니까.'] }],
  pre: ['|도서관의 책들이 백지가 되고 있었다. 검은 옷의 사관이 붓으로 한 줄씩 거두어 먹는 중이었다.', 'jangsusa:smug|사람들은 역사를 돌에 새긴다고 믿지요. 실은 물에 쓰는 겁니다. 저는 천칠백 년째 그 물을 갈아 주고 있고요.', 'me|누군데 남의 동네 책을 먹어?', 'jangsusa|이름은 지웠습니다. 사관에게 이름은 짐이라서요. 오늘은 「넷」이 나오는 책만 있으면 됩니다.',
    { semini: 'me:angry|거기 내 대출 기록도 있는데! 연체 중이란 말이야!', honggu: 'me|지운 자리에 자국이 남아. 종이는 네 생각보다 기억을 잘해.', hadori: 'me|책은 잘 안 읽는데, 애들이 읽는 거잖아. 내려놔.', changgwoni: 'me:angry|향토 자료실은 관외 대출 금지야! 규정을 지켜!' }],
  post: ['|되찾은 책장 네 장을 맞추자 한 장의 그림이 되었다. 손등에 별이 있는 네 사람. 옷차림을 보면 천칠백 년 전이었다.', 'me|우리 말고도 있었어. …넷이.', '|또 다른 장에는 스무 해 전 신문 조각이 끼워져 있었다. 「하늘에 금이 갔다가 하루 만에 사라졌다. 계족산에서 한 남자가 실종.」', 'jangsusa|아, 그 장은 돌려주셨으면 했는데. …괜찮습니다. 마지막 장은 어차피 제가 쓸 테니까요.', '|사관은 먹물처럼 번져 사라졌다. 그가 서 있던 자리에 옛 허창의 흙이 묻어 있었다.'], gain: g => { g.flags.page = 1; g.flags.clue = (g.flags.clue || 0) + 1; }, next: 'act2' });
star({ id: 'nw_radio', n: 6, pn: '옛 송신소', t: '네 사람의 주파수', place: '석교동 언덕 옛 라디오 송신소', pt: ['dj', '석교동'], after: 6, th: 'night', wx: 'wind', bg: 'cliff', fac: 'demon', max: 9, sp: [10, 8],
  map: '21x17 Q7,5,7,6,b rv10 rh13 rh3 M0,0,4,5 M17,0,4,5 M0,12,3,5 M18,12,3,5 F4,7,3,4 F14,7,3,4 F5,14,4,2 F12,14,4,2 H9,7 H12,7 V3,10 T17,9', con: '송신탑 사수', tip: '문이 남북으로 두 개다. 부대를 둘로 나누고, 산 위의 궁병부터 정리한다',
  en: ['F9,2a F11,2a P10,1a C3,3a C17,3a F9,15a F11,15a P10,16a B5,3 B15,3 M5,13 M15,13', ['imp', 0, 2, 9, 'a'], ['imp', 0, 18, 9, 'a'], ['bat', 0, 6, 1, 'a']], win: { t: 'base', at: [10, 8], n: 8, hp: 8, d: '송신기를 8턴 지킨다', ico: 'castle' }, gold: 3400, items: { feast: 1, seal: 1 },
  rein: [{ turn: 3, en: ['T8,1a T12,1a F10,16a'], say: ['nox|잡음을 조금 섞어 볼까요. 목소리란, 아주 작은 잡음만으로도 미움이 되거든요.'] }, { turn: 5, en: ['C4,13a C16,13a P10,0a'], say: ['yunchorong?:angry|안테나 건드리지 마! 방금 납땜했단 말이야!', '|잡음 너머에서 누군가 웃었다. 익숙한 웃음이었다.'] }],
  pre: ['|표식 넷이 밤마다 같은 박자로 뛰었다. 그 박자를 전파로 바꾸면, 멀리 있어도 서로의 목소리가 들릴지 모른다.', 'prof|옛 송신소에 진공관이 남아 있어요. 여덟 턴… 아니, 팔 분이면 예열이 끝나요.', { semini: 'me:smile|셋한테 할 말? 많지! 일단 다들 저녁 뭐 먹었는지부터!', honggu: 'me|내 목소리를 도시 전체에 내보내라고? …앞에 나서는 건 싫은데. 딱 셋한테만 들리면 돼.', hadori: 'me|나 말 잘 못하는데. …그냥 켜 놓으면 안 돼?', changgwoni: 'me|대본은 준비했어. 서른두 쪽. …너무 길어?' }],
  post: ['|바늘이 떨리다가 멈췄다. 치직거리는 소리 사이로, 숨소리가 셋 들렸다.', g => rivals(g).map(h => rSt(g, h) === 'enemy' ? '|한 채널에서는 아무 말도 없었다. 하지만 끊지도 않았다.' : { semini: 'semini|어? 들려? 야! 나 오늘 떡볶이 먹었다! 넌?', honggu: 'honggu|잡음 32퍼센트. 근데 알아들을 수 있어. …목소리, 생각보다 괜찮네.', hadori: 'hadori|…여보세요. 이거 누르고 말하는 거 맞냐. 밥은 먹었고?', changgwoni: 'changgwoni|여기는 창궈니. 감도 양호. 주파수는… 그래, 우리 넷만의 번호로 등록해 두지.' }[h]), 'me:smile|다들 살아 있네. 됐어. 그거면 됐어.', 'nox|……. 끊으세요.', '|끊지 않았다. 새벽까지 켜져 있던 그 채널에서는, 말보다 침묵이 더 길었다. 아무도 외롭지 않은 침묵이었다.'], gain: g => { g.flags.radio = 1; rivals(g).forEach(h => addH(g, h, 1)); }, next: 'act2' });
star({ id: 'nw_table', n: 9, pn: '꺼진 별', t: '꺼진 별의 식탁', place: '한밭수목원 균열 속', pt: ['dj', '한밭수목원'], after: 3, th: 'void', wx: 'cloud', bg: 'snow', fac: 'demon', max: 10, sp: [10, 15],
  map: '21x17 P8,6,5,4 F2,2,4,3 F15,2,4,3 F2,11,4,3 F15,11,4,3 D0,7,3,3 D18,7,3,3 D9,0,3,2 X6,4,2,1 X13,4,2,1 X6,12,2,1 X13,12,2,1 H10,8 T4,8 T16,8 V10,3', con: '네 채의 집', tip: '집 네 채에 남은 물건을 찾는다. 그림자들은 집을 떠나지 않으니 하나씩 상대한다',
  en: ['F4,4 F16,4 P5,3 P15,3 F4,12 F16,12 M3,5 M17,5 B6,8 B14,8 T8,3a T12,3a H10,2 C10,4a', ['skel', 1, 9, 5, 'a'], ['skel', 1, 11, 5, 'a']], win: { t: 'collect', pts: [[4, 5], [16, 5], [4, 14], [16, 14]], d: '집 네 채에 남은 물건을 찾는다', it: '남겨진 물건', ico: 'gem-pendant' }, limit: 14, gold: 7000, items: { feast: 2, seal: 1 },
  pre: [g => [`|수목원 한가운데 열린 틈으로 들어서자, 본 적 있는 언덕이 나왔다. 집 네 채, 우물 하나. ${g.flags.dream ? '꿈에서 본 그 별이었다.' : '이세계에 떨어졌던 그날의 별이었다.'}`], 'me:shock|여기… 내가 다녀온 이세계잖아.', 'jwaja|저쪽 세계라는 것은 없었느니라. 너희가 다녀온 곳은, 이미 꺼진 별이 꾸는 꿈이었다.', 'me|꺼진 별? 누구의?', 'jwaja|그것은 저 집들에게 물어보거라.',
    { semini: 'me|…밥그릇이 네 개야. 다 설거지도 안 하고 갔네.', honggu: 'me|조용한데, 음악이 멈춘 지 얼마 안 된 방 같아.', hadori: 'me|문이 다 열려 있어. 누가 돌아올 줄 알았나 봐.', changgwoni: 'me|보존 상태가 완벽해. 아니, 완벽하게… 아무도 안 건드린 거야.' }],
  post: ['|새까맣게 탄 석쇠. 금 간 유리잔. 「듬직한 토르크」라고 새긴 문패. 그리고 네 번째 집에는, 아무것도 없었다. 바닥에 무릎 자국만 남아 있었다.', 'me|네 번째 집 사람은… 여기서 오래 있었구나. 혼자서.', '|벽에는 무기 넷을 거는 못이 있었다. 검, 활, 창, 부채.', g => [`me:shock|${josa(HAND[g.me][0], '이', '가')}… 여기 걸려 있던 거였어. 우리가 받은 힘은 마왕이 준 게 아니야.`], 'jwaja|셋은 쓰러지면서도 무기를 틈 밖으로 던졌느니라. 언젠가 다른 별의 넷에게 닿으라고. “이번에는 넷이 다 남아 달라”고.', '|돌아서는데, 바람도 없는 별에서 문 하나가 삐걱 닫혔다.'], gain: g => { g.flags.table = 1; g.flags.clue = (g.flags.clue || 0) + 1; for (const i in g.chars) g.chars[i].pt += 2; }, next: 'act3' });
star({ id: 'nw_gate', n: 9, pn: '봉수대', t: '문을 붙든 사람', place: '장동 계족산 봉수대', pt: ['dj', '계족산성'], after: 5, show: g => alive_(g, 'hadori'), th: 'demon', wx: 'snow', bg: 'cliff', fac: 'demon', max: 10, sp: [10, 11],
  map: '21x18 M0,0,7,6 M14,0,7,6 rv10 rh9 rh14 F1,10,4,3 F16,10,4,3 F3,15,4,2 F14,15,4,2 X6,7,3,1 X12,7,3,1 T10,6 H8,11 H12,11 V10,16 C2,9', con: '문 앞의 산', tip: '여덟 턴 동안 사내를 지킨다. 북쪽 틈과 세 갈래 산길에서 번갈아 온다',
  en: ['F8,2a F12,2a P10,1 C2,14a C18,14a T1,9a T19,9a M8,3 M12,3 B7,4 B13,4 F10,17a P9,17', ['ogre', 0, 10, 3, 'h'], ['warhound', 0, 5, 9, 'a'], ['warhound', 0, 15, 9, 'a']], win: { t: 'survive', n: 8 }, lose: 'gatekeeper', gold: 7600, items: { feast: 2, seal: 1 }, guest: [['gatekeeper', 4, 10, 9]],
  mod: g => g.me !== 'hadori' && !g.chars.hadori ? { guest: [['hadori', 1, 9, 10]] } : null,
  rein: [{ turn: 3, en: ['F8,2a F12,2a C0,9a C20,9a'], say: ['nox:angry|스무 해예요. 스무 해 동안 “싫다” 한마디로 문을 막다니. 저런 사람이 제일 싫어요.'] }, { turn: 6, en: ['P9,2a P11,2a M10,1 F10,17a'], say: ['gatekeeper|……이 문은, 안에서 잠그는 문이다.'] }],
  pre: ['|봉수대 위에 낡은 문짝 하나가 허공에 서 있었다. 틈이 벌어질 때마다, 안쪽에서 커다란 손이 문을 도로 당겨 닫았다.', when(g => g.flags.page, ['me|그 신문… 스무 해 전에 계족산에서 사라졌다던 남자.']), 'jwaja|스무 해 전에도 넷이 있었느니라. 셋은 겁을 먹고 표식을 버렸고, 하나는 목소리에게 “싫다”고 했다. 그러고는 문 안으로 들어가 버렸지. 밖에서는 잠글 수 없는 문이었거든.',
    'gatekeeper|……누구냐. 이 문은 위험하다. 내려가라.', 'me|혼자서 스무 해를 막고 계셨어요?', 'gatekeeper|……세어 보진 않았다.',
    when(isMe('hadori'), ['hadori|아저씨, 중리시장에서 지게 지던 분이죠. 시장에 창 두고 가셨어요.', 'gatekeeper:shock|……그 창이, 아직 있나.', 'hadori|네. 제가 닦아 뒀어요. …오늘은 제가 문 앞에 설게요. 잠깐 쉬세요.'], ['hadori|시장 어른들이 말하던 그 지게꾼이다. 말없이 문 앞에 서 있었다던.', 'gatekeeper|……시장은, 아직 있나.', 'hadori:smile|있어요. 반찬도 그대로예요.', 'me|앞은 우리가 막을게요. 잠깐이라도 쉬세요.'])],
  post: ['|마지막 마군이 물러가자 문이 조용해졌다. 틈 사이로 겨우 얼굴 하나가 보였다. 서리가 내린 눈썹 아래로, 눈빛만은 젊은 사람 같았다.', 'gatekeeper|틈이 전부 닫히기 전에는, 못 나간다.', 'me|그럼 우리가 전부 닫을게요. 하늘에 있는 거까지 다.', 'gatekeeper:smile|……반찬가게, 아직 하나. 밥 한 그릇만 맡아 두라고 해라.', when(g => g.flags.radio, ['|{me}는 송신소에서 쓰던 무전기를 문틈에 밀어 넣었다. 잠시 뒤, 넷만 쓰던 채널에 숨소리가 하나 늘었다.'], ['|하도리는 품에서 김치 한 통을 꺼내 문틈에 밀어 넣었다. 커다란 손이 그것을 받아 안았다.']), 'me|“싫다”고 말한 사람이 있었어. 하나만 남으라는 소리에, 이긴 사람이 이미 있었던 거야.'], gain: g => { g.flags.gate = 1; g.flags.clue = (g.flags.clue || 0) + 1; if (g.me !== 'hadori' && !g.chars.hadori) addH(g, 'hadori', 3); }, next: 'act3' });
ACT2.push('nw_library', 'nw_radio'); ACT3.push('nw_table', 'nw_gate');
{ const P2 = (id, q, a, b) => STG[id].plan = { q, o: [a, b] };
  P2('nw_library', '불 꺼진 열람실. 책장 넘기는 소리만 들린다', { t: '사서의 비밀 통로로 들어간다', d: '적 넷이 첫 턴에 멈춘다', go: PLAN.sleep(4) }, { t: '비상등을 한꺼번에 켠다', d: '아군 이동력 +2 (3턴)', go: PLAN.buff('spd') });
  P2('nw_radio', '진공관이 붉게 달아오른다. 예열이 끝날 때까지 버텨야 한다', { t: '성문에 책상을 쌓는다', d: '아군 방어 상승 3턴', go: PLAN.buff('defUp') }, { t: '가장 시끄러운 노래를 튼다', d: '모든 적의 병사 2명이 흩어진다', go: PLAN.weaken(2) });
  P2('nw_table', '꺼진 별에는 바람도 없다', { t: '각자 문을 두드리고 들어간다', d: '적 다섯이 첫 턴에 멈춘다', go: PLAN.sleep(5) }, { t: '식탁에 잠깐 앉아 숨을 고른다', d: '아군 방어 상승 3턴', go: PLAN.buff('defUp') });
  P2('nw_gate', '봉수대 위의 낡은 문. 산 아래에서 북소리가 올라온다', { t: '봉수에 불을 붙인다', d: '아군 공격 상승 3턴', go: PLAN.buff('atkUp') }, { t: '문 앞에 어깨를 맞대고 선다', d: '아군 방어 상승 3턴', go: PLAN.buff('defUp') }); }

/* ═════ 4. 자유 공략 도중의 이야기 ═════ */
const MILE = {
  act2: [
    [3, 'hill', ['|구역 세 곳에 불이 다시 들어왔다. 버스 노선도 한 줄씩 이어졌다.', 'driver:smile|어제는 손님이 셋이었는데 오늘은 열둘입니다. 다들 물어요. 이 버스, 대전역까지 가느냐고.', 'me|아직은요. 역은 동탁이 막고 있잖아요.', 'driver|그럼 노선표에 적어 두지요. “곧 개통”이라고.'], g => 1],
    [6, 'cliff', ['|비슷한 소문이 여러 동네에서 들려왔다. 밤마다 귓가에서 누군가 속삭인다는 것이다. “옆 사람을 믿지 마.”', { semini: 'me|나한테는 “네 돈 떼먹은 놈 명단”을 불러 주더라. 다 아는 이름이라 반가웠어.', honggu: 'me|같은 목소리인데 사람마다 말을 바꿔. 대본이 없는 거지. 듣는 사람 마음을 읽고 있어.', hadori: 'me|귀에 대고 말하지 마. 간지러워.', changgwoni: 'me|나한테는 “너는 손님일 뿐”이라더군. …좀 아팠어. 솔직히.' }, '|장각은 하늘 너머 왕의 목소리라고 했다. 그런데 왕의 목소리는, 이렇게 다정하지 않았다.', 'me|…둘이야. 목소리가 둘이었어.']],
    [10, 'swamp', ['|대전역 쪽 하늘이 밤새 붉었다. 동탁이 선로를 뜯어 성벽을 쌓는 소리가 도시 끝까지 울렸다.', 'yeopo|지루하군. 벽 뒤에 숨는 싸움이라니.', 'dongtak:smug|조급해 마라, 봉선아. 하늘의 폐하께서 약속하셨다. 넷이 서로 물어뜯기를 기다리기만 하면, 이 별은 우리 것이니라.', 'yeopo|……그 폐하라는 자, 얼굴은 보았나?', 'dongtak|…….', '|여포는 코웃음을 치고 방천화극을 어깨에 멨다.', 'me|역 안에 이천 명이 갇혀 있대. 슬슬 갈 때가 됐어.']]],
  act3: [
    [2, 'desert', ['|기둥이 하나 부서질 때마다 하늘의 금이 아주 조금 옅어졌다.', 'jangsusa|폐하, 군단장들이 하나둘 쓰러지고 있습니다. 놀라운 것은, 졌는데도 후련한 얼굴이라는 점이지요.', 'mawang|……그런가.', 'jangsusa|표정이 어두우십니다. 기록해 둘까요?', 'mawang|적지 마라.', '|옥좌 아래에는 의자가 하나도 없었다. 왕은 가끔, 빈자리 셋을 바라보았다.']],
    [5, 'swamp', ['samaui|여쭤보겠습니다. 폐하께서 별을 삼키실 때마다, 정작 웃는 것은 누구입니까?', 'nox:smile|어머. 사마의 님은 이기는 쪽에 서신다면서요. 왜 그런 걸 궁금해하실까.', 'samaui|이기는 쪽이 누구인지, 아직 모르겠어서 말이지요.', 'nox:smug|저예요. 언제나.', '|사마의는 부채로 얼굴을 가렸다. 처음으로, 잘못 골랐을지도 모른다는 생각이 들었다.']],
    [8, 'cliff', ['|기둥 숲이 무너진 자리에 문의 윤곽이 드러났다. 불, 얼음, 벼락, 어둠. 네 가지 빛이 번갈아 새어 나왔다.', 'jwaja|저 안의 셋은 본디 왕의 벗이었느니라. 하나는… 글쎄다. 처음부터 거기 있었지.', when(g => g.flags.table, ['me|석쇠, 유리잔, 문패. …그 집 사람들이 저 안에 있는 거지?', 'jwaja|직접 물어보거라. 그들도 오래 궁금했을 게다. 자기들이 누구였는지.'], ['me|벗인데 왜 문지기를 시켜요?', 'jwaja|곁에 두는 법을, 그것밖에 몰랐던 게지.'])]]]
};
{ const a0 = advance; advance = async node => {
  const r = await a0(node); if (r !== 'hub' || !HUB[G.node]) return r; const h = HUB[G.node], n = hubDone(h), L = MILE[h.id] || [];
  for (const [k, bg, say] of L) { const key = `ml_${h.id}${k}_${G.round}`; if (n < k || G.seen[key]) continue; const late = L.some(([q]) => q > k && n >= q); G.seen[key] = 1; save(); if (late) continue; /* 이미 지나온 이야기는 건너뛴다 */ await UI.talk(say, bg); break; }
  return r; }; }

/* ═════ 5. 앞뒤가 맞지 않던 곳 바로잡기 ═════ */
/* 계절: 이른 봄에 시작해 눈 내리는 겨울에 끝난다 */
fixL(STG.m1.pre, '2026년 겨울, 대전 용문동.', '2026년 이른 봄, 대전 용문동.');
fixL(STG.ds1.pre, '겨울 반찬인데', '묵은지인데');
STG.hs3.pre.unshift('|아직 봄인데 노루벌에는 벌써 반딧불이가 나왔다. 하늘이 갈라진 뒤로 계절도 조금씩 어긋나고 있었다.');
/* 이미 만난 사이인데 처음 보는 것처럼 말하던 곳 */
fixL(STG.al1.pre, 'yubi|그대가 도마시장을 지킨 이라 들었소. 우리는 짚신 장수 하나, 콩 장수 하나, 고기 장수 하나요.', 'yubi|또 만났구려, 형제여. 보문산으로 가는 길이라면 우리도 같소. 짚신 장수 하나, 콩 장수 하나, 고기 장수 하나뿐이지만.');
STG.d4.post = STG.d4.post.map(q => q === 'jojo:smile|훌륭하군. 정부청사를 지키는 조조라 하네. 허저가 자네 이야기만 하더군.' ? 'jojo:smile|산성에서 본 그 사내가 맞군. 장조림 맛은 아직 기억하네. 허저도 자네 이야기만 하더군.' : q);
STG.a_yus.pre.unshift(when(isMe('semini'), ['yubi:sad|용문에서 한 상에 앉았던 그대와, 이렇게 마주 서게 될 줄은 몰랐소.', 'semini|저도요. …끝나면 또 한 상에 앉아요. 약속.']));
STG.a_dam.pre.unshift(when(isMe('honggu'), ['sonchaek:smile|오, 그 박자 좋은 친구! 합주는 배에서 하자고 했는데, 싸움이 먼저 와 버렸군!']));
STG.a_gov.pre.unshift(when(isMe('hadori'), ['jojo|장조림을 나눠 먹은 사이라고 봐주지는 않겠네. 자네도 그럴 테고.']));
/* 공명은 독산성에서 만났을 때만 */
STG.c5.post = STG.c5.post.flatMap(q => typeof q === 'string' && q.startsWith('gongmyeong|') ? [when(g => g.chars.gongmyeong || g.cleared.includes('c2a'), [q], [q.replace('gongmyeong|', 'baekseolhwa|').replace('축하드립니다. 그런데 창궈니, 이 도시가 지금 넷으로 갈라져 있군요.', '축하해요. 그런데 이 도시, 지금 넷으로 갈라져 있대요.').replace('당신의 대전은, 어떤 모습입니까?', '당신의 대전은, 어떤 모습이에요?')])] : [q]);
/* 창궈니는 오산 사람이다 */
fixL(STG.r_changgwoni.post, '서울에서 온 사람이', '오산에서 온 사람이');
/* 화웅이 말에서 떨어진 것은 하도리의 터미널에서다 */
fixL(STG.x1b.pre, 'hwaung:angry|이번엔 말에서 안 떨어진다!', when(isMe('hadori'), ['hwaung:angry|이번엔 말에서 안 떨어진다!'], [when(g => g.cleared.includes('a_pan'), ['hwaung:angry|판암동에서는 노랫소리에 방심했다! 이번에는 다르다!'], ['hwaung:angry|나 화웅이 지키는 문이다! 살아서 지나간 놈은 없다!'])]));
/* 월급날에 시작한 것은 세미니다 */
fixL(STG.z1.post, 'me|여기까지 왔네. 월급날에 시작해서.', { semini: 'me|여기까지 왔네. 통장에 3,200원 남은 날에 시작해서.', honggu: 'me|여기까지 왔네. 버스비 아끼려고 걷던 새벽에 시작해서.', hadori: 'me|여기까지 왔네. 김치 항아리 하나에서 시작해서.', changgwoni: 'me|여기까지 왔네. 계획서 열네 번째 판에서 시작해서.' });
/* 필요한 승리 수를 실제 값으로 */
HUB.act2.intro = HUB.act2.intro.map(q => typeof q === 'string' ? q.replace(/구역 \S+ 곳에서 이기면/, `전장 ${HUB.act2.need}곳에서 이기면`) : q);
HUB.act3.intro = HUB.act3.intro.map(q => typeof q === 'string' ? q.replace('여섯을 부수면 사대천왕이 있는 문이 드러날 것이다.', `기둥을 부수고 도시를 되찾아 여덟 번을 이기면, 사대천왕이 있는 문이 드러날 것이다.`) : q);
/* 등을 돌린 까닭에 맞는 사과. hurt 모욕을 준 경우, 없으면 그 밤에 가지 않은 경우 */
for (const h of HEROES) { for (const id of ['rc_' + h, 'rf_' + h]) { const o = CHO[id].opts[CHO[id].opts.length - 1], s0 = o.set; o.set = g => { s0 && s0(g); g.flags['why_' + h] = 'hurt'; }; } }
const HURT = { semini: ['me:sad|미안하다. 돈으로 사람을 눌렀던 거.', 'semini:sad|…빚은 갚으면 되는데, 그 말은 갚을 데가 없더라.', 'semini:smile|됐어. 떡볶이 사. 그걸로 퉁치자.'], honggu: ['me:sad|네 십 년을 함부로 빼앗았어. 미안해.', 'honggu|…기억해 둘게. 이건 다른 칸에. 「사과함. 진심으로 보임.」', '|홍구가 이어폰 한쪽을 뽑아 내밀었다. 처음 만난 날의 그 곡이었다.'], hadori: ['me:sad|미안하다. 너랑 시장 사람들한테, 그런 식으로 굴어서.', '|하도리는 한참을 서 있었다. 그리고 창을 땅에 꽂았다.', 'hadori:sad|사과하러 온 사람은 밥부터 먹이는 거래. 우리 시장에선.'], changgwoni: ['me:sad|네가 좋아하는 걸 비웃었어. 미안하다. 넌 처음부터 대전 사람이었어.', 'changgwoni:shock|……', 'changgwoni:sad|그 말, 녹음했으면 좋았을걸. …한 번만 더 해 줘.'] };
const LATE = { semini: ['me:sad|미안하다. 그 밤에 안 간 거.', 'semini:sad|…떡볶이 식었잖아, 바보야.', 'semini:smile|다시 시키면 되지 뭐. 이번엔 네가 사.'], honggu: ['me:sad|그 밤에 안 간 거, 미안해. 네가 다 기억하고 있어서 더 미안해.', 'honggu|…그 말 하는 데 백 일 하고 이틀 걸렸네. 세고 있었어.', '|홍구가 이어폰 한쪽을 뽑아 내밀었다. 처음 만난 날의 그 곡이었다.'], hadori: ['me:sad|미안하다. 가게가 불타던 밤에, 못 갔어.', '|하도리는 한참을 서 있었다. 그리고 창을 땅에 꽂았다.', 'hadori:sad|사장님이 그러더라. 올 사람은 늦게라도 온다고. 오면 밥은 주라고.'], changgwoni: ['me:sad|혼자 두고 미안하다. 넌 처음부터 대전 사람이었어.', 'changgwoni:shock|……', 'changgwoni:sad|그 말, 녹음했으면 좋았을걸. …한 번만 더 해 줘.'] };
for (const h of HEROES) CHO['rvf_' + h].opts[0].say = ['@reach_' + h, when(g => F(g, 'why_' + h) === 'hurt', HURT[h], LATE[h])];

/* ═════ 6. 실마리가 돌아오는 자리 ═════ */
{ const P = STG.z2.pre; P.splice(1, 0, when(g => g.flags.page, ['me|도서관에서 당신이 지우려던 그 장, 아직 갖고 있어. 네 사람 그림.', 'jangsusa:shock|……. 그 붓질만은, 끝내 지워지지 않더군요.'])); }
STG.z2.post.unshift('jangsusa:sad|마지막 장이… 백지로군요. 제가 쓰지 않은 글이… 저절로 적히고 있어…', when(g => g.flags.page, ['|빈 종이에 글씨가 떠올랐다. 「그날, 넷은 서로를 버리지 않았다.」']));
STG.k1.post = STG.k1.post.map(q => q === 'me|넷?' ? when(g => g.flags.table, ['me|…석쇠가 새까맣게 타 있었어. 언덕 위, 우물 옆 첫 번째 집.', 'igna:shock|네가 그걸 어떻게….'], ['me|넷?']) : q);
STG.k2.post.splice(1, 0, when(g => g.flags.table, ['me|금 간 유리잔, 당신 거였죠? 식탁에 그대로 있었어요.', 'selia:shock|…아직, 거기에 있었군요. 제 자리가.']));
STG.k3.post = STG.k3.post.map(q => q === 'me:shock|…친구였다고?' ? when(g => g.flags.table, ['me|문패를 봤어. “듬직한 토르크.” 삐뚤빼뚤한 글씨였지.', 'toruk:smile|……그 녀석, 글씨는 끝까지 못 썼지.'], ['me:shock|…친구였다고?']) : q);
{ const p0 = CHO.fs4.pre; CHO.fs4.pre = g => p0(g).map(q => q === 'me:shock|천왕들이… 네 친구였어?' && g.flags.table ? 'me:sad|역시, 그 네 채의 집이구나. 네 번째 집에 무릎 자국을 남긴 건… 너였고.' : q);
  const z0 = CHO.zn.opts[0]; z0.say.splice(1, 0, when(g => g.flags.table, ['|{me}는 품에서 새까맣게 탄 석쇠를 꺼내 옥좌 앞에 내려놓았다.'])); }
/* 스무 해 전의 “싫다”가 녹스를 막는다 */
STG.k4.pre.push(when(g => g.flags.gate, ['me|“싫다”는 말, 들어 본 적 있지? 스무 해 전에, 계족산에서.', 'nox:angry|……그 사람 이야기는 하지 마세요.']));
STG.z4.pre.splice(STG.z4.pre.length - 1, 0, when(g => g.flags.gate, ['|넷만 쓰던 채널에서 낮은 목소리가 들렸다. “문은 내가 잡고 있다. 마음껏 싸워라.”', 'hadori?:smile|응. 금방 끝낼게요, 아저씨.']), when(g => g.flags.radio && !g.flags.gate, ['|손등의 표식 넷이, 송신소의 그 밤처럼 같은 박자로 뛰었다.']));
/* 결말에 남는 한 줄 */
const tail = (id, at, ...L) => { const A = ENDS[id].lines; A.splice(at < 0 ? A.length + at : at, 0, ...L); };
const HOME = when(g => g.flags.gate && alive_(g, 'hadori'), ['|그날 저녁, 중리시장 반찬가게 문이 열렸다. 손에 빈 김치통을 든 덩치 큰 사내가 서 있었다.', 'banchan:sad|……스무 해 만에 오셨네. 밥값은 달아 뒀어요.', 'gatekeeper:smile|……장부가, 두껍겠군.']);
tail('e_true', -1, HOME, when(g => g.flags.table, ['|한밭수목원의 문 옆에는 무기 네 자루가 나란히 걸렸다. 검, 활, 창, 부채. 이제는 아무도 쓸 일이 없었다.'])); tail('e_fifth', -2, HOME); tail('e_home', 3, HOME); tail('e_three', -2, when(g => g.flags.radio, ['|라디오는 늘 켜져 있었다. 주파수는 네 사람만 알았다.'])); tail('e_free', -1, HOME);
