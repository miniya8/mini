/* 07-rivals.js — 다른 세 주인공과의 만남. 성격에 맞게 다가가면 친구, 어긋나면 적
   g.flags.r_이름 = join(동료) / neutral(각자의 길) / enemy(원수) */
'use strict';
const setR = (g, id, v) => { g.flags['r_' + id] = v; }, rOrder = (g, id) => rivals(g).indexOf(id);
const rival = (id, o) => {
  stage({ id: 'r_' + id, n: 6, show: g => g.me !== id, after: g => [2, 4, 6][rOrder(g, id)], gate: 'rc_' + id, rival: id, fac: 'qun', max: 8, win: { t: 'boss', id }, gold: 3000, items: { scroll: 2, seal: 1 }, ...o.st, post: o.lose, next: 'rf_' + id });
  choice('rc_' + id, { bg: o.st.bg, who: id, head: '또 한 명의 귀환자', q: o.q, opts: [
    { t: o.win.t, d: o.win.d, tag: '의', need: o.win.need, why: o.win.why, set: g => { eu(g); if (o.win.set) o.win.set(g); setR(g, id, 'join'); g.flags['done_r_' + id] = 1; }, say: o.win.say, join: [id], next: 'act2' },
    { t: '한판 겨뤄 보자고 한다', d: '싸워 이기면 다시 이야기할 수 있다', say: o.duel, next: 'r_' + id },
    { t: o.bad.t, d: o.bad.d, tag: '패', set: g => { pae(g, 2); g.gold += 3000; setR(g, id, 'enemy'); g.flags['done_r_' + id] = 1; }, say: o.bad.say, next: 'act2' }] });
  choice('rf_' + id, { bg: o.st.bg, who: id, q: o.after, opts: [
    { t: o.hand, d: `${CH[id].n} 합류`, tag: '의', need: g => F(g, 'eu') >= F(g, 'pae'), why: '의가 패보다 높거나 같을 때', set: g => { eu(g); setR(g, id, 'join'); }, join: [id], next: 'act2' },
    { t: '각자의 길을 가자고 한다', d: '언젠가 도움을 줄 수도 있다', set: g => setR(g, id, 'neutral'), next: 'act2' },
    { t: '힘의 차이를 새겨 준다', d: '금 3,000. 돌이킬 수 없을지도 모른다', tag: '패', set: g => { pae(g, 2); g.gold += 3000; setR(g, id, 'enemy'); }, next: 'act2' }] });
};
rival('semini', {
  q: '용문네거리 포장마차에 통통한 사내가 앉아 있다. 이세계의 검을 옆에 세워 두고, 빈 지갑을 뒤집어 보는 중이다. “아, 이모! 오늘도 외상! …어? 너도 저쪽 세계 갔다 왔지?”',
  win: { t: '밥값을 대신 내고 마주 앉는다', d: '금 1,500을 쓴다', need: g => g.gold >= 1500, why: '금 1,500', set: g => g.gold -= 1500, say: ['semini:shock|이걸… 네가 내 준다고? 열네 명분인데?', 'semini:smile|야, 너 내 친구 해라. 아니, 오늘부터 친구다! 의리 하면 세미니야!'] },
  duel: ['semini:smile|좋아! 진 사람이 떡볶이 사기! 나 돈 없으니까 꼭 이겨야 돼!'], bad: { t: '빚을 갚으라며 검을 담보로 잡는다', d: '금 3,000. 원한이 남는다', say: ['semini:sad|…돈 때문에 사람한테 이러는 거 아니야.', 'semini:angry|이 빚, 다른 걸로 갚아 줄게.'] },
  lose: ['semini:sad|하아… 떡볶이는 외상으로 살게.'], after: '바닥에 드러누운 세미니가 웃는다. “너 진짜 세다. 근데 왜 마지막에 칼등으로 쳤어?”', hand: '손을 잡아 일으키고 떡볶이를 시킨다',
  st: { t: '용문네거리의 의리', place: '용문네거리', pt: ['dj', '용문동'], th: 'city', wx: 'sun', bg: 'hill', sp: [7, 13], map: '16x14 rv7 rh6 rh10 A1,1,3,2 A11,1,4,2 S2,4,3,1 S10,4,3,1 S2,8,3,1 S10,8,3,1 E5,9 C10,9 P1,11,4,2 J11,11,3,2', en: ['F6,6 F9,6 F5,6a P10,6a B6,3 B9,3 C2,6a C13,6a H7,3 D8,3', ['semini', 1, 7, 5, 'h']], pre: ['semini:smile|동네 사람들! 비켜 주세요! 친구랑 좀 놀게요!'] } });
rival('honggu', {
  q: '정림동 둑길, 한 사내가 이어폰을 낀 채 수첩에 무언가를 적고 있다. “네 병력, 네 금고, 어제 저녁 메뉴까지 알아. 김치찌개. …나랑 손잡으면 뭐가 남는데?”',
  win: { t: '살림 장부를 펼쳐 보여 준다', d: '금 4,000 이상을 모아 두었을 때 (쓰지 않는다)', need: g => g.gold >= 4000, why: '금 4,000 이상 보유', say: ['honggu:shock|…빚이 없네. 영수증도 날짜순이고.', 'honggu:smile|이런 사람한테는 투자해도 되겠다. 이어폰 한쪽 들을래? 이 곡 좋아.'] },
  duel: ['honggu|싸우는 건 비효율인데. …정 그러면 한 곡 끝날 때까지만이야.'], bad: { t: '정보 수첩을 빼앗는다', d: '금 3,000어치 정보. 원한이 남는다', say: ['honggu:angry|내 십 년이 그 수첩에 있어.', 'honggu|…기억해 둘게. 난 잊어버리는 법이 없거든.'] },
  lose: ['honggu|3분 42초. 딱 한 곡이네.'], after: '홍구가 떨어진 화살을 하나하나 줍는다. “한 발에 팔백 원이야. …그래서, 이제 어쩔 건데?”', hand: '화살을 같이 주워 준다',
  st: { t: '정림동의 관찰자', place: '정림동 갑천 둑길', pt: ['dj', '정림동'], th: 'night', wx: 'cloud', bg: 'lake', sp: [2, 13], map: '17x14 wv8-10 dv9 rh4 rh10 rv3 P6,0,2,14 P11,0,2,14 A13,1,3,2 A0,1,2,2 A5,6,2,2 F12,6,3,3 S13,12,3,1 C2,8 E14,11', en: ['B12,3 B12,5 B12,9 B12,11 T7,4a T7,10a P11,4 P11,10 M14,5 D14,8 T4,2a', ['honggu', 1, 14, 7, 'd']], pre: ['honggu|다리는 두 개, 사거리는 여섯 칸. 네가 여기까지 올 확률은 사십일 퍼센트야.'] } });
rival('hadori', {
  q: '중리시장 앞, 산 같은 사내가 배추 상자를 옮기고 있다. 뒤에서 상인들이 부른다. “하도리야, 밥 먹고 해!” 사내가 이쪽을 노려본다. “…너, 우리 시장 건드리러 왔냐?”',
  win: { t: '말없이 배추 상자를 같이 나른다', d: '의 5 이상. 진심은 몸으로 전한다', need: g => F(g, 'eu') >= 5, why: '의 5 이상', say: ['|해가 질 때까지 두 사람은 상자 삼백 개를 날랐다. 아무 말도 하지 않았다.', 'hadori:smile|…너 좋은 놈이네. 들어와. 시장에서 밥 차렸어.'] },
  duel: ['hadori:smile|좋아. 말보다 그게 편해.'], bad: { t: '시장 자릿세를 요구한다', d: '금 3,000. 절대 용서받지 못한다', say: ['hadori:angry|…우리 시장 사람들 앞에서 그 말, 다시 해 봐.', '|상인들이 말려서 싸움은 나지 않았다. 하지만 하도리는 두 번 다시 이쪽을 보지 않았다.'] },
  lose: ['hadori:smile|와. 나 힘으로 처음 져 봤다.'], after: '하도리가 코피를 쓱 닦는다. “너, 마음에 들거나 아예 싫거나 둘 중 하나야. 어느 쪽인지 네가 정해.”', hand: '“마음에 드는 쪽”이라고 답한다',
  st: { t: '중리시장의 산', place: '중리전통시장', pt: ['dj', '중리동'], th: 'city', wx: 'sun', bg: 'hill', sp: [7, 13], map: '15x14 rv7 rh8 rh3 S4,6,2,1 S9,6,3,1 S4,10,2,1 S9,10,2,1 A1,0,3,2 A11,0,3,2 A1,5,2,2 P11,11,3,2 F12,5,2,2 Lmart,3,12 C9,9 E6,7', en: ['P6,7a P8,7a F5,8a F10,8a P6,4 P8,4 E5,3 E10,3 C2,8a H7,2 F4,3', ['hadori', 1, 7, 5, 'a']], pre: ['hadori:angry|시장 물건은 부수지 말고 싸우자. 부수면 물어내.'] } });
rival('changgwoni', {
  q: '한빛탑 아래, 키 큰 사내가 대전 지도를 펴 놓고 감격에 젖어 있다. “여기가… 진짜 대전. 아, 거기 비켜 줄래? 네가 서 있는 곳이 내 답사 계획서 삼 쪽이야.”',
  win: { t: '대전 토박이 안내를 해 준다', d: '구역 다섯 곳 이상에서 이겼을 때', need: g => hubDone(HUB.act2) >= 5 || g.me === 'changgwoni', why: '구역 5곳 이상 승리', say: ['|유성에서 족욕을 하고, 중앙시장에서 호떡을 먹고, 식장산에서 야경을 보았다.', 'changgwoni:sad|…이십 년 동안 상상한 것보다 좋아. 너, 내 대전 친구 1호 해라. 이건 양보 못 해.'] },
  duel: ['changgwoni:smug|좋지. 내 진열장의 전략을 전부 보여 주마.'], bad: { t: '대전에 살 자격이 없다고 말한다', d: '금 3,000어치 수집품. 원한이 남는다', say: ['changgwoni:shock|…뭐?', 'changgwoni:angry|내가 이 도시를 얼마나… 두고 봐. 이 도시는 반드시 내 것이 된다.'] },
  lose: ['changgwoni|…내 계획서에 없는 일이야.'], after: '창궈니가 구겨진 답사 계획서를 편다. “열다섯 번째 판을 써야겠네. 거기 네 이름을 어디에 적으면 될까?”', hand: '“안내자” 칸에 적어 달라고 한다',
  st: { t: '계획서 삼 쪽', place: '엑스포다리', pt: ['dj', '한빛탑'], th: 'city', wx: 'cloud', bg: 'lake', sp: [8, 14], map: '17x15 wh6-8 dh7 rv8 rv3 Lhanbit,8,2 P5,3,3,2 P9,3,3,2 rh5 rh10 P0,9,17,1 J1,1,3,2 J13,1,3,2 F12,11,4,2 A1,12,3,2 C5,11 E11,11', en: ['M7,4 M9,4 M6,5 B4,5 B12,5 P8,6 P3,6 F8,9a F3,9a C14,10a H8,3', ['changgwoni', 1, 8, 3, 'd']], pre: ['changgwoni|팔진도, 연환계, 공성계. 전부 정품으로 준비했어.'] } });
