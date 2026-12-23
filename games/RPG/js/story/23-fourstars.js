/* 23-fourstars.js — 이야기의 큰 줄기: 네 귀환자와 마왕 바르카드
   마왕도 한때 네 명 가운데 하나였다. 네 표식 중 하나만 남으면 균열이 완전히 열리고, 넷이 모이면 닫힌다
   흐름: fs1 네 개의 표식(서막 끝) → rc_ 첫 만남(2막) → fs2 녹스의 속삭임(2막 끝, 누구를 구하나) → fs3 갈라선 네 사람(3막 시작) → rv_ 다시 만난 세 사람(3막) → fs4 마왕의 기억 → 옥좌 → 결말
   마음 h_인물: 선택마다 오르내린다. 상태 r_인물: join 동료 · neutral 각자의 길 · enemy 마왕 편 · fallen 쓰러짐 */
'use strict';
const heart = (g, id) => (g.flags['h_' + id] || 0) + ({ join: 2, enemy: -2 }[g.flags['r_' + id]] || 0) - (F(g, 'pae') > F(g, 'eu') ? 1 : 0);
const addH = (g, id, n) => g.flags['h_' + id] = (g.flags['h_' + id] || 0) + n, rSt = (g, id) => g.chars[id] ? 'join' : g.flags['r_' + id] || 'none';
/* 떠나보내기: 장비는 두고 간다. 돌아오면 그대로 다시 합류한다 */
function depart(id) { const c = G.chars[id]; if (!c || id === G.me) return; for (const q in c.eq) c.eq[q] = 0; G.away = G.away || {}; G.away[id] = c; delete G.chars[id]; G.order = G.order.filter(i => i !== id); G.last = (G.last || []).filter(i => i !== id); }
const syncRivals = () => { for (const h of rivals(G)) { const r = G.flags['r_' + h]; if (r === 'join' && !G.chars[h]) recruit(h, Math.max(1, G.chars[G.me].lv - 2)); else if (r !== 'join' && G.chars[h]) depart(h); } };
const nmJ = L => L.map(h => CH[h].n).join(', ');

/* ── 1. 네 개의 표식 ── */
for (const id in STG) if (STG[id].next === 'route') STG[id].next = 'fs1';
choice('fs1', { bg: 'cliff', big: 1, who: 'me', lv: 9, art: 'fourlights', head: '네 개의 표식', q: '손등의 표식이 식지 않는다. 얼굴도 모르는 세 사람이, 같은 하늘 아래 어딘가에서 같은 목소리를 들었다. {me}는 무엇을 하겠는가?',
  pre: ['@fourlights', '|그날 밤, {me}의 손등에 별 모양 표식이 떠올랐다. 눈을 감자 세 사람이 보였다.', '|외상 장부를 든 사내. 이어폰을 낀 사내. 배추 상자를 멘 사내. 대전 지도를 편 사내. 넷 모두 이세계에서 돌아온 자들이었다.', 'mawang|들리느냐, 돌아온 자들아. 짐은 바르카드. 너희에게 힘을 준 균열의 주인이다.', 'mawang|네 표식 가운데 하나만 남으면 문이 열린다. 마지막에 남는 자에게 이 별을 주마. 그러니, 서로를 쓰러뜨려라.', { semini: 'me:angry|뭐래. 처음 보는 사람을 왜 쓰러뜨려? 밥부터 먹여야지.', honggu: 'me|…공짜로 별을 준다고? 그런 계약서는 뒷장을 봐야 해.', hadori: 'me|시끄러워. 자는데.', changgwoni: 'me|흥. 악역 대사치고는 고전적이군. 하지만 내 도시를 건 건 실수야.' }], opts: [
    { t: '세 사람에게 먼저 말을 건다', d: '“싸우지 말자.” 표식에 대고 외친다. 세 사람의 마음이 열린다', tag: '의', set: g => { eu(g); rivals(g).forEach(h => addH(g, h, 1)); }, say: ['me|들려? 나는 {me}야. 저 목소리 말 듣지 마. 나중에 만나면, 밥이나 먹자.', '|세 개의 빛이 한 번씩 깜빡였다. 대답인 것 같았다.'], next: 'route' },
    { t: '내 동네는 내가 지킨다', d: '남의 일에 신경 쓸 틈이 없다', set: g => { g.flags.fs1 = 2; }, say: ['me|셋이 뭘 하든 상관없어. 여기만 안 건드리면.', '|빛이 하나씩 멀어졌다.'], next: 'route' },
    { t: '목소리에게 조건을 묻는다', d: '금 1,500과 승급패. 세 사람도 그 대답을 들었다', tag: '패', set: g => { pae(g); g.gold += 1500; g.use.seal = (g.use.seal || 0) + 1; g.flags.whisper = 1; rivals(g).forEach(h => addH(g, h, -1)); }, say: ['me|마지막에 남으면, 정확히 뭘 주는데?', 'mawang:smile|하하하! 좋은 눈이다. 우선 이것은 계약금이니라.', '|세 개의 빛이 차갑게 식었다. 세 사람이 전부 듣고 있었다.'], next: 'route' }] });
CHO.route.art = 'flags4';

/* ── 2. 첫 만남에 삽화와 표식을 잇는다 ── */
const MARK = {
  semini: ['@meet_semini', '|손등의 표식이 뜨거워졌다. 용문네거리 쪽이었다.', 'semini:shock|어? 너도 손등에 별 있네! 그 재수 없는 목소리 들었지? 마지막 하나가 어쩌고!'],
  honggu: ['@meet_honggu', '|갑천 둑길에서 표식이 반응했다. 저쪽은 벌써 이쪽을 보고 있었다.', 'honggu|표식 넷 중 두 번째로 가까운 게 너였어. 그 목소리, 세 번 들었는데 세 번 다 말이 달라졌어. 거짓말하는 사람 특징이야.'],
  hadori: ['@meet_hadori', '|중리시장에 들어서자 표식이 북처럼 울렸다.', 'hadori:angry|손등. 너도 그거냐. 그놈이 우리 시장을 걸고 싸우라더라.'],
  changgwoni: ['@meet_changgwoni', '|한빛탑 아래에서 네 번째 표식이 빛났다.', 'changgwoni:smug|너로군. 마왕이라는 자가 “대전을 줄 테니 셋을 쓰러뜨려라” 하더군. 솔직히… 흔들렸어.']
};
for (const h of HEROES) { CHO['rc_' + h].art = 'meet_' + h; CHO['rc_' + h].pre = g => [...MARK[h], ...(F(g, 'whisper') ? [`${h}|…그때 조건을 물어본 게 너지? 다 들었어.`] : (g.flags['h_' + h] || 0) > 0 ? [`${h}:smile|그날 밤 말 걸어 준 거, 너지? 고마웠어.`] : [])]; }

/* ── 3. 녹스의 속삭임: 셋이 동시에 흔들린다. 갈 수 있는 곳은 하나 ── */
HUB.act2.next = 'fs2';
const CRISIS = {
  semini: { t: '빚쟁이들의 밤', line: '빚 문서를 든 마물들이 용문동 사람들을 끌고 간다', whisper: '다들 네 돈만 좋아했지. 갚아 줄 힘을 주마.' },
  honggu: { t: '찢긴 수첩', line: '십 년치 수첩이 찢겨 강바람에 날린다. 그 안에 도시 사람들의 비밀이 다 있다', whisper: '아무도 믿지 않는 네가 옳다. 전부 기억하는 왕이 되어라.' },
  hadori: { t: '불 꺼진 반찬가게', line: '그가 지키던 시장을 마군이 에워쌌다', whisper: '지키고 싶으면 더 강해져라. 셋을 쓰러뜨리면 된다.' },
  changgwoni: { t: '한빛탑의 균열', line: '한빛탑에 균열문이 열리고, 그가 그 앞에 홀로 서 있다', whisper: '이 도시는 너를 받아 준 적이 없다. 빼앗아라.' }
};
choice('fs2', { bg: 'swamp', big: 1, who: 'nox', art: 'whisper', head: '등 뒤의 목소리', q: '세 표식이 동시에 비명을 질렀다. 암마왕 녹스가 세 사람의 가장 아픈 곳을 건드리고 있다. 지금 달려갈 수 있는 곳은 하나뿐이다. 누구에게 가겠는가?',
  pre: g => ['@whisper', 'nox:smug|마왕님은 넷이 싸우길 바라시지요. 하지만 싸움보다 쉬운 길이 있습니다. 혼자라고 믿게 하는 것.', ...rivals(g).map(h => `nox|${CH[h].n}. ${CRISIS[h].whisper}`), ...rivals(g).map(h => `|${CRISIS[h].line}.`)],
  opts: [...HEROES.map(h => ({ t: `${CH[h].n}에게 달려간다`, p: h, get d() { return `${CRISIS[h].line}. ${G && rSt(G, h) === 'enemy' ? '등을 돌린 사이지만, 아직 늦지 않았을지도 모른다' : '구해 내면 마음이 크게 열린다'}`; }, show: g => g.me !== h, set: g => { g.flags.saved = h; }, next: 'cr_' + h })),
    { t: '세력 전체에 전령을 보낸다', d: '금 8,000. 셋 모두를 조금씩 돕는다. 의 8 이상', tag: '의', need: g => g.gold >= 8000 && F(g, 'eu') >= 8, why: '금 8,000과 의 8 이상', set: g => { g.gold -= 8000; g.flags.saved = 'all'; }, say: ['|촉의 말과 위의 병사와 오의 배, 골목의 자전거까지 밤새 달렸다.'], next: 'fs2b' },
    { t: '아무에게도 가지 않는다', d: '대전역 공격이 먼저다. 금 5,000', tag: '패', set: g => { pae(g, 2); g.gold += 5000; g.flags.saved = 'none'; }, say: ['me|…각자 버텨야지. 우린 갈 길이 있어.', '|세 개의 빛 가운데 어느 것도 대답하지 않았다.'], next: 'fs2b' }] });
/* 구하러 가는 전장 넷 */
const crisis = (id, o) => { const S = Object.assign({ id: 'cr_' + id, n: 7, t: CRISIS[id].t, lv: 18, fac: 'demon', max: 9, gold: 5000, items: { scroll: 2, feast: 1 }, lose: id, next: 'fs2b' }, o); stage(S); const Z = STG[S.id]; if (Z.win.pts) Z.win.pts = snapPts(Z, Z.win.pts); if (Z.win.at) Z.win.at = snapPts(Z, [Z.win.at])[0]; };
crisis('semini', { place: '용문동 골목', pt: ['dj', '용문동'], th: 'night', wx: 'cloud', bg: 'swamp', sp: [8, 13], map: '18x14 rv8 rv9 rh6 A1,1,3,3 A14,1,3,3 S4,4,3,1 S11,4,3,1 S4,8,3,1 S11,8,3,1 A1,9,3,3 A14,9,3,3 C7,10 E10,5 P5,1,2,2 P11,1,2,2', en: ['T8,4a T9,4a F4,6a F13,6a T6,2 T11,2 M8,2 E5,5 E12,5 B3,7 B14,7'], rein: [{ turn: 3, en: ['T0,6a T17,6a F8,0a'], say: ['grido?|이자가 붙었다! 원금의 백 배다!', '|빚 문서를 든 마물들이 골목마다 쏟아졌다.'] }], win: { t: 'survive', n: 8 }, guest: [['semini', 4, 8, 9]], con: '외상값 방어전', tip: '여덟 턴 동안 세미니를 지킨다. 골목 입구의 바리케이드에 창병을 세우자',
  pre: ['semini:sad|다들 내가 밥 사 줄 때만 왔던 걸까. 저 목소리가 자꾸 그렇게 말해.', 'me|그럼 나는? 밥 안 사 줘도 왔잖아.', 'semini:shock|…너, 진짜 왔네.'], post: ['semini:smile|야! 오늘은 진짜 내가 쏜다! …외상으로!', '|골목 사람들이 하나둘 냄비를 들고 나왔다. 외상 장부 위에 숟가락이 놓였다.'] });
crisis('honggu', { place: '정림동 갑천', pt: ['dj', '정림동'], th: 'night', wx: 'wind', bg: 'lake', sp: [2, 12], map: '19x14 wv8-10 dv9 rh4 rh10 P5,0,3,14 P11,0,3,14 A14,1,4,2 A0,1,3,2 A15,6,3,2 F12,6,2,3 C3,7 E15,11 H4,12', en: ['T7,4a T7,10a B12,3 B12,9 M13,6 M14,4 T11,2a T11,12a F10,4a F10,10a D15,8'], win: { t: 'collect', pts: [[6, 2], [12, 4], [13, 11], [5, 7]], d: '흩어진 수첩 네 조각을 모은다', it: '수첩 조각', ico: 'scroll-unfurled' }, limit: 12, guest: [['honggu', 4, 3, 11]], con: '바람 속의 수첩', tip: '열두 턴 안에 네 조각. 발 빠른 부대를 둘로 나눈다',
  pre: ['honggu:shock|저 수첩엔 약점이 다 있어. 도시 사람들 것도, 내 것도. 마물 손에 들어가면 끝이야.', 'me|몇 쪽이나 날아갔는데?', 'honggu|네 덩어리. …너, 안 물어보네. 거기 네 약점도 적혀 있다는 거.', 'me:smile|나중에 보여 줘.'], post: ['honggu|…네 쪽. 다시 써야겠다.', '|{me}의 약점 칸에 줄이 그어지고, 새 글씨가 적혔다. 「돈 안 받고 도와줌. 이해 불가. 믿어도 됨.」'] });
crisis('hadori', { place: '중리시장 반찬가게', pt: ['dj', '중리동'], th: 'night', wx: 'rain', bg: 'hill', sp: [8, 9], map: '17x15 rv8 rh7 rh12 S3,5,3,1 S11,5,3,1 S3,9,3,1 S11,9,3,1 A0,1,3,3 A14,1,3,3 A0,13,3,2 A14,13,3,2 P5,1,2,3 P10,1,2,3 C6,10 V10,10 H8,11', en: ['F8,1a P7,1a P9,1a F0,7a F16,7a E4,2 E12,2 C0,12a C16,12a M8,0 B6,2 B10,2'], rein: [{ turn: 4, en: ['C1,7a C15,7a E8,0a'], say: ['nox|무너지는 얼굴이 보고 싶군요.', 'hadori:angry|가게에 손대면, 나 진짜 안 참아.'] }], win: { t: 'base', at: [8, 9], n: 8, hp: 9, d: '반찬가게를 8턴 지킨다', ico: 'castle' }, guest: [['hadori', 3, 8, 8], ['banchan', 3, 8, 10]], con: '반찬가게 방어', tip: '적이 가게 옆에 서면 내구가 줄어든다. 네 방향 길목을 나눠 막자',
  pre: ['hadori:angry|목소리가 그러더라. 셋만 쓰러뜨리면 시장 사람들을 지켜 준다고.', 'me|그래서, 나부터?', 'hadori|…아니. 네가 창을 이쪽이 아니라 저쪽으로 들고 있잖아.', 'banchan|둘 다 밥은 먹고 싸우는 거니?'], post: ['banchan:smile|아이고, 고생했네. 김치 새로 담갔다.', 'hadori:smile|야. 두 그릇 먹고 가. 안 먹으면 못 나가.'] });
crisis('changgwoni', { place: '한빛탑 광장', pt: ['dj', '한빛탑'], th: 'night', wx: 'cloud', bg: 'cliff', sp: [9, 14], map: '19x15 Lhanbit,9,3 rv9:5-14 rh7 rh11 P3,4,4,2 P12,4,4,2 J1,8,4,2 J14,8,4,2 A0,0,3,3 A16,0,3,3 F4,12,3,2 F12,12,3,2 wh1 C6,10 E12,10', en: ['F8,6 F10,6 M6,3 M12,3 P7,8 P11,8 T3,7a T15,7a D9,5 B5,5 B13,5 F9,9a'], win: { t: 'gates', pts: [[4, 6], [14, 6], [9, 5]], d: '한빛탑의 균열문 셋을 닫는다' }, guest: [['changgwoni', 4, 9, 13]], gim: [{ k: 'spawn', at: 'gates', who: 'FTM', every: 3, cap: 15 }], con: '한빛탑의 균열문', tip: '문을 닫지 않으면 세 턴마다 적이 나온다. 가까운 문부터 차례로',
  pre: ['changgwoni:sad|이 도시는 나를 부른 적이 없대. 나 혼자 좋아한 거래.', 'me|맞아. 도시는 원래 아무도 안 불러. 그냥 온 사람들이 사는 거지.', 'changgwoni:shock|……', 'changgwoni|그 문장, 계획서 첫 쪽에 적어도 되나?'], post: ['|균열문이 닫히자 한빛탑에 불이 들어왔다. 광장 사람들이 창궈니에게 다가왔다.', '|“학생, 대전 사람이지? 고마워.”', 'changgwoni:sad|…네. 대전 사람입니다.'] });
/* 그 밤의 결과: 구한 사람은 다가오고, 외면한 사람은 멀어진다 */
function nightAfter(g) {
  if (g.flags.fs2r) return; const s = F(g, 'saved'), out = [], lost = []; for (const h of rivals(g)) addH(g, h, s === h ? 3 : s === 'all' ? 1 : -1);
  for (const h of rivals(g)) { const r = rSt(g, h); if (h === s) { if (r !== 'join') setR(g, h, 'neutral'); continue; } if (r === 'join' && heart(g, h) <= 0) { setR(g, h, 'enemy'); depart(h); lost.push(h); } else if (r !== 'join' && r !== 'enemy') { if (heart(g, h) <= -2) { setR(g, h, 'enemy'); out.push(h); } else setR(g, h, 'neutral'); } } g.flags.fs2r = { lost, out };
}
choice('fs2b', { bg: 'cliff', who: 'me', art: 'sides', head: '새벽이 왔다', q: '긴 밤이 지났다. 누군가는 곁에 남았고, 누군가의 빛은 붉게 변했다. 이제 대전역이다.',
  pre: g => { nightAfter(g); const { lost, out } = g.flags.fs2r, s = g.flags.saved; return ['@sides', ...lost.map(h => `${h}:angry|기다렸어. 밤새. …너는 안 왔고.`), ...(lost.length ? [`|${nmJ(lost)}의 표식이 붉게 물들었다. 두고 간 장비만이 막사에 남아 있었다.`] : []), ...out.map(h => `${h}|목소리가 맞았네. 결국 다 혼자인 거야.`), ...(STG['cr_' + s] ? [`${s}|네가 온 밤, 안 잊는다.`] : s === 'all' ? ['|“전령이 왔어. 혼자가 아니라고.” 세 곳에서 같은 답이 왔다.'] : [])]; },
  opts: [
    { t: '구해 낸 이에게 함께 가자고 한다', d: '그 밤에 구한 귀환자가 동료로 합류한다', tag: '의', show: g => STG['cr_' + g.flags.saved] && !g.chars[g.flags.saved], need: g => heart(g, g.flags.saved) >= 1 || F(g, 'eu') >= F(g, 'pae'), why: '마음이 열려 있거나, 의가 패보다 높을 때', set: g => { eu(g); setR(g, g.flags.saved, 'join'); g.flags['done_r_' + g.flags.saved] = 1; }, join: g => [g.flags.saved], next: 'x0' },
    { t: '곁을 지켜 준 동료의 손을 잡는다', d: '구한 동료와의 인연 +4, 승급패 1개', show: g => STG['cr_' + g.flags.saved] && g.chars[g.flags.saved], set: g => { g.bond[g.flags.saved] = (g.bond[g.flags.saved] || 0) + 4; g.use.seal = (g.use.seal || 0) + 1; }, next: 'x0' },
    { t: '말없이 대전역으로 향한다', d: '각자의 자리에서 다시 만날 것이다', next: 'x0' }] });

/* ── 4. 갈라선 네 사람: 3막의 문 ── */
CHO.xj.opts.forEach(o => { o.next = 'fs3'; });
choice('fs3', { bg: 'desert', big: 1, who: 'me', art: 'sides', head: '갈라선 네 사람', q: '마왕의 곁에 선 이도, 어둠 속을 홀로 걷는 이도 있다. 넷이 다시 모이면 균열은 닫힌다. 하나만 남으면, 완전히 열린다. {me}의 다짐은?',
  pre: g => { const R = rivals(g), foe = R.filter(h => rSt(g, h) === 'enemy'), pal = R.filter(h => g.chars[h]), mid = R.filter(h => !foe.includes(h) && !pal.includes(h)); return ['@sides', 'jwaja|표식 넷은 본디 하나의 별이니라. 천칠백 년 전, 마왕은 자기 별의 넷 가운데 셋을 제 손으로 꺼뜨리고 문을 열었지.', ...(foe.length ? [`|검은 기둥 위에 ${nmJ(foe)}의 그림자가 보였다. 마왕의 갑옷을 입고 있었다.`, `${foe[0]}:angry|이제 셋 남았다. 마지막에 서 있는 건 나야.`] : ['|검은 기둥 위에, 낯익은 그림자는 없었다. 마왕은 한 사람도 데려가지 못했다.']), ...(pal.length ? [`${pal[0]}|나는 여기 있어. 끝까지.`] : []), ...(mid.length ? [`|${nmJ(mid)}에게서는 짧은 소식만 왔다. “우리 동네는 우리가 지킨다. 필요하면 불러.”`] : [])]; },
  opts: [
    { t: '한 사람도 버리지 않겠다', d: '등 돌린 이와 떠도는 이의 마음이 조금 열린다', tag: '의', set: g => { eu(g); g.flags.vow = 1; rivals(g).forEach(h => addH(g, h, 1)); }, say: ['me|넷이 모여야 끝난다며. 그럼 데려와야지. 한 명도 안 빼고.'], next: 'act3' },
    { t: '앞을 막으면 누구든 벤다', d: '금 5,000과 승급패 1개', tag: '패', set: g => { pae(g); g.gold += 5000; g.use.seal = (g.use.seal || 0) + 1; rivals(g).forEach(h => g.chars[h] || addH(g, h, -1)); }, say: ['me|망설이다 도시를 잃을 순 없어. 그쪽이 고른 길이야.'], next: 'act3' }] });

/* ── 5. 다시 만난 세 사람 (3막 자유 공략). 적이면 결전, 각자의 길이면 함께 싸운다 ── */
const REUNION = {
  semini: { t: '붉은 외상 장부', place: '도마시장', pt: ['dj', '도마시장'], foe: ['semini:angry|네가 나한테 가르쳐 줬잖아. 정은 돈이 안 된다고!', 'me|그 말, 틀렸어. 그거 말하러 왔어.'], pal: ['semini:smile|왔냐! 시장 이모들 대피시키느라 손이 모자라! 좀 도와줘, 밥은 내가… 어떻게든 할게!'], sorry: ['me:sad|미안하다. 그때 안 간 거.', 'semini:sad|…떡볶이 식었잖아, 바보야.', 'semini:smile|다시 시키면 되지 뭐. 이번엔 네가 사.'], map: '18x15 rh7 rv4 rv13 S6,5,2,1 S10,5,2,1 S6,9,2,1 S10,9,2,1 A1,1,2,3 A15,1,2,3 J6,11,5,2 Lmart,9,2 C5,8 H8,12 T3,3 T14,3', en: ['F8,7 F9,7 T5,5a T12,5a E7,3 E11,3 B6,6 B11,6 M9,4 C2,7a C15,7a F9,9a'], at: [9, 5] },
  honggu: { t: '마지막 재생 목록', place: '정림동 언덕', pt: ['dj', '정림동'], foe: ['honggu|네 병력, 네 습관, 네가 망설이는 시간까지 다 적어 뒀어. 1.2초야.', 'me|그럼 이것도 적어. 나는 너랑 싸우기 싫어.'], pal: ['honggu|마군 이동 경로 다 뽑아 놨어. 근데 혼자 쏘긴 화살이 모자라. …반반 하자.'], sorry: ['me:sad|미안해. 네가 다 기억하고 있어서, 더 미안해.', 'honggu|…그 말 하는 데 이백열두 일 걸렸네.', '|홍구가 이어폰 한쪽을 뽑아 내밀었다. 처음 만난 날의 그 곡이었다.'], map: '18x15 wv8-9 rh5 rh11 M0,0,4,3 M14,0,4,3 F2,6,4,3 F12,6,4,3 P5,1,3,3 P10,1,3,3 C3,12 H14,12 T6,7 T11,7', en: ['B12,4 B13,6 B12,9 T10,5a T10,11a M14,5 M14,8 F11,5a F11,11a D13,10 T6,3a B15,7'], at: [14, 7] },
  hadori: { t: '무너지지 않는 산', place: '계족산 기슭', pt: ['dj', '중리동'], foe: ['hadori:angry|말 필요 없어. 와.', 'me|…그래. 맞아 줄게. 대신 끝나면 들어.'], pal: ['hadori|이 길 뒤가 우리 시장이야. 나 혼자 사흘 막았어. …졸리다. 좀만 같이 있어 줘.'], sorry: ['me:sad|미안하다. 시장 사람들 앞에서 그런 말 한 거.', '|하도리는 한참을 서 있었다. 그리고 창을 땅에 꽂았다.', 'hadori:sad|사과하러 온 사람은 밥부터 먹이는 거래. 우리 시장에선.'], map: '17x15 rv8 rh8 M0,0,6,4 M11,0,6,4 F1,5,5,2 F11,5,5,2 F2,10,4,3 F11,10,4,3 Z6,4,5,3 H8,12 V3,8 T8,2', en: ['P7,6 P9,6 F6,5 F10,5 E7,3 E9,3 C3,8a C13,8a M8,1 B6,2 B10,2 P8,8a'], at: [8, 4] },
  changgwoni: { t: '대전의 주인', place: '엑스포 과학공원', pt: ['dj', '한빛탑'], foe: ['changgwoni:smug|여긴 이제 내 도시야. 진열장처럼 완벽하게 정리해 주지.', 'me|사람 없는 도시는 그냥 모형이야.', 'changgwoni:angry|…모형을 무시하지 마!'], pal: ['changgwoni|답사 계획서 마지막 쪽이야. 「친구와 함께 도시를 지킨다」. 협조해 줄래?'], sorry: ['me:sad|미안하다. 넌 처음부터 대전 사람이었어.', 'changgwoni:shock|……', 'changgwoni:sad|그 말, 녹음했으면 좋았을걸. …한 번만 더 해 줘.'], map: '19x15 rv9 rh6 rh11 c5,2,9,3 X4,2,1,3 X14,2,1,3 P1,7,4,3 P14,7,4,3 J6,8,2,2 J11,8,2,2 T7,3 T11,3 E8,12 C10,12 H3,12', en: ['M7,4 M11,4 M8,2 M10,2 P8,5 P10,5 F6,6a F12,6a B5,5 B13,5 C2,11a C16,11a'], at: [9, 3] }
};
for (const h of HEROES) { const o = REUNION[h], id = 'rv_' + h;
  stage({ id, n: 9, pn: `${CH[h].n}`, t: o.t, place: o.place, pt: o.pt, after: 2, show: g => g.me !== h && !g.cleared.includes(id) && ['enemy', 'neutral'].includes(rSt(g, h)), th: 'demon', wx: 'cloud', bg: 'desert', fac: 'demon', max: 10, sp: [8, 14], map: o.map, en: o.en, win: { t: 'all' }, gold: 7000, items: { feast: 2, seal: 1 }, con: '네 표식', tip: '이 싸움의 끝에서 어떤 말을 하느냐가 그의 길을 정한다',
    mod: g => rSt(g, h) === 'enemy' ? { en: [[h, 2, ...o.at, 'h', undefined, 'demon']], win: { t: 'boss', id: h }, pre: o.foe } : { guest: [[h, 2, 8, 12]], pre: o.pal }, post: [], next: 'rvf_' + h });
  ACT3.push(id);
  choice('rvf_' + h, { bg: 'desert', who: h, head: '네 표식', q: `${CH[h].n}${h === 'semini' || h === 'honggu' || h === 'hadori' || h === 'changgwoni' ? '가' : '이'} 숨을 고르며 이쪽을 본다. 손등의 표식이 희미하게 깜빡인다. 지금 하는 말이 마지막일 수도 있다.`, opts: [
    { t: '먼저 사과한다', d: `${CH[h].n}의 표식이 돌아온다. 동료로 합류`, tag: '의', show: g => rSt(g, h) === 'enemy', need: g => heart(g, h) >= -2 || F(g, 'eu') >= 8, why: '마음이 남아 있거나 의 8 이상', set: g => { eu(g, 2); setR(g, h, 'join'); }, say: ['@reach_' + h, ...o.sorry], join: [h], next: 'act3' },
    { t: '이제 같이 가자고 한다', d: '동료로 합류', tag: '의', show: g => rSt(g, h) !== 'enemy', need: g => heart(g, h) >= -1, why: '마음이 너무 멀어지지 않았을 때', set: g => { eu(g); setR(g, h, 'join'); }, say: ['@reach_' + h, 'me|넷이 모여야 끝난대. 이제 같이 가자.', `${h}:smile|그 말, 언제 하나 했다.`], join: [h], next: 'act3' },
    { t: '마왕성에서 보자고 한다', d: '각자의 길로. 마지막 싸움에 우군으로 나타난다', show: g => rSt(g, h) !== 'enemy', set: g => { addH(g, h, 1); setR(g, h, 'neutral'); }, next: 'act3' },
    { t: '말없이 보내 준다', d: '마왕의 손에서는 벗어났다. 마지막 싸움에 우군으로 나타날지도 모른다', show: g => rSt(g, h) === 'enemy', set: g => { addH(g, h, 2); setR(g, h, 'neutral'); }, next: 'act3' },
    { t: '여기서 끝낸다', d: '표식 하나가 영원히 꺼진다. 금 8,000과 승급패 2개', tag: '패', show: g => rSt(g, h) === 'enemy', set: g => { pae(g, 3); g.gold += 8000; g.use.seal = (g.use.seal || 0) + 2; setR(g, h, 'fallen'); }, say: ['|표식 하나가 꺼졌다. 하늘의 금이 한 뼘 더 벌어졌다.', 'mawang:smile|잘했다. 짐도 그렇게 시작했느니라.'], next: 'act3' }] });
}
/* 거울 앞의 화해는 등을 돌린 이만 돌아온다 */
{ const o = CHO.kr.opts[0]; o.join = g => rivals(g).filter(h => F(g, 'r_' + h) === 'join'); o.say = ['me:sad|미안하다. 이 말이 이렇게 오래 걸릴 줄 몰랐어.', '|한참 뒤, 상대가 손을 내밀었다.']; CHO.kr.pre = g => { const h = rivals(g).find(q => F(g, 'r_' + q) === 'enemy' && !g.chars[q]); return h ? ['@reach_' + h, `${h}:sad|…내가, 무슨 짓을 한 거지.`] : []; }; }

/* ── 6. 바르카드의 기억 ── */
choice('fs4', { bg: 'swamp', big: 1, who: 'mawang', art: 'memory', head: '바르카드의 기억', q: '부서진 천왕들의 조각에서 오래된 기억이 흘러나왔다. 작은 별, 네 명의 귀환자, 그리고 혼자 남은 한 사람. {me}는 하늘을 향해 묻는다.',
  pre: ['@memory', '|아주 먼 옛날, 아주 작은 별. 그곳에도 네 명의 귀환자가 있었다.', '|셋은 웃음이 많았고, 하나는 늘 앞장섰다. 별을 노리는 균열이 열리자 목소리가 말했다. “하나만 남으면 끝내 주마.”', 'mawang|짐은 셋을 살리려고 셋을 쓰러뜨렸다. 문이 열렸고, 짐의 별이 가장 먼저 사라졌다.', { semini: 'me:sad|…밥 먹을 사람이 없어졌네.', honggu: 'me|계약서 뒷장을 안 읽었구나, 너도.', hadori: 'me|그럼 넌, 사과할 사람도 없겠네.', changgwoni: 'me|텅 빈 진열장을 천칠백 년이나 들고 다닌 거군.' }], opts: [
    { t: '“친구들 이름, 아직 기억해?”', d: '마왕의 마음에 금이 간다. 균열석 하나', tag: '의', need: g => rivals(g).some(h => g.chars[h]), why: '다른 귀환자가 한 명이라도 곁에 있을 때', set: g => { eu(g); g.flags.know = 1; if (g.shard < 3) g.shard++; }, say: ['mawang|……', 'mawang|…오래전에 잊었다.', '|거짓말이었다. 하늘에서 빛나는 조각 하나가 떨어졌다.'], next: 'k5' },
    { t: '“나는 너처럼 되지 않아”', d: '이 싸움을 끝낼 뿐이다', set: g => { g.flags.know = 1; }, say: ['mawang:smile|모두가 그렇게 말한다. 마지막 하나가 남을 때까지는.'], next: 'k5' }] });

/* ── 7. 어둠의 길: 곁의 친구들이 막아선다 ── */
{ const o = CHO.k5.opts.find(q => q.next === 'dk'), s0 = o.set; o.set = g => { s0(g); const L = rivals(g).filter(h => g.chars[h]); g.flags.darkleft = L; L.forEach(h => { setR(g, h, 'enemy'); depart(h); }); };
  STG.dk.mod = g => { const L = g.flags.darkleft || []; return L.length ? { en: L.map((h, i) => [h, 1, 7 + i * 2, 10, 'a']), pre: ['@sides', `${L[0]}:sad|농담이지? …그 갑옷, 벗어.`, ...(L[1] ? [`${L[1]}:angry|때려서라도 데려간다.`] : [])] } : null; };
  const p = CHO.dk2.opts[1], s1 = p.set; p.set = g => { s1(g); (g.flags.darkleft || []).forEach(h => setR(g, h, 'join')); }; p.join = g => g.flags.darkleft || []; }

/* ── 8. 하늘이 열린 밤, 옥좌, 네 사람 ── */
STG.x4.pre.unshift('@skyopen'); STG.z3.pre.unshift('@throne');
STG.z3.mod = g => { const R = rivals(g), foe = R.filter(h => rSt(g, h) === 'enemy'), ally = R.filter(h => rSt(g, h) === 'neutral' && heart(g, h) >= 0); return foe.length || ally.length ? { en: foe.map((h, i) => [h, 1, 6 + i * 3, 5, 'h', undefined, 'demon']), guest: ally.map((h, i) => [h, 1, 6 + i * 3, 13]), pre: [...ally.slice(0, 1).map(h => `${h}:smile|늦었지? 오는 길에 좀 막혔어. 마왕군한테.`), ...foe.slice(0, 1).map(h => `${h}|마지막 하나. 그게 너일지 나일지, 여기서 정하자.`)] } : null; };
{ const P = STG.z4.pre; P.splice(P.length - 1, 0, '@fourstars'); }
ENDS.e_true.lines.unshift('@fourstars');
ending('e_three', { n: '빈 의자가 있는 식탁', rank: '별자리 엔딩', bg: 'swamp', who: 'me', hint: '다른 귀환자 한둘과만 끝까지 함께한다', lines: ['@table', '|마왕이 사라진 저녁, {me}는 식탁에 의자 네 개를 놓았다.', '|돌아온 사람만큼 접시가 비었고, 돌아오지 않은 사람만큼 국이 식었다.', 'me|버리지 마. 데우면 돼. 언제 올지 모르니까.', '|하늘의 금은 대부분 붙었다. 다만 별 하나쯤 되는 틈이 남아, 매일 밤 그 식탁을 비추었다.', '|이듬해 봄, 누군가 조심스레 문을 두드렸다.', 'me:smile|늦었네. 앉아. 네 자리야.'] });
ending('e_last', { n: '마지막 귀환자', rank: '되풀이 엔딩', bg: 'desert', bgm: 'sad', who: 'me', solo: 1, hint: '세 표식이 모두 꺼진 채로 마왕을 이긴다', lines: ['@lonely', '|마왕은 쓰러졌다. 그리고 표식은 하나만 남았다.', '|약속대로 문이 완전히 열렸다. 균열은 텅 빈 옥좌를 {me}의 앞에 내려놓았다.', 'me:sad|…그래서 네가, 아무도 없냐고 물었던 거구나.', '|{me}는 옥좌에 앉았다. 앉을 곳이 거기뿐이었다.', '|천칠백 년이 흐른 어느 겨울, 작은 별에 네 개의 빛이 돌아왔다. 옥좌의 왕은 오래 망설이다 입을 열었다.', 'me|들리느냐, 돌아온 자들아. …부디, 서로를 버리지 마라.'] });
CHO.zf.opts.splice(1, 0, { t: '의자 넷을 놓고 식탁을 차린다', p: 'me', d: '돌아온 사람과, 아직 오지 않은 사람을 위해', show: g => { const n = rivals(g).filter(h => g.chars[h]).length; return n > 0 && n < 3; }, next: 'e_three' }, { t: '하나 남은 표식을 내려다본다', p: 'mawang', d: '세 개의 빛은 꺼졌다. 약속대로 문이 열린다', tag: '패', show: g => rivals(g).every(h => ['fallen', 'enemy'].includes(rSt(g, h))), next: 'e_last' });
