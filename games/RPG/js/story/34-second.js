/* 34-second.js — 두 번째 걸음: 한 번 결말을 본 사람에게만 열리는 대사, 선택지, 숨은 결말
   G.past = { end 지난 결말, me 그때의 주인공, n 몇 번째 되풀이 }.  고르고 물려받는 화면은 ui/legacy.js */
'use strict';
const NAMES = { semini: '덤', honggu: '쉼표', hadori: '저녁', changgwoni: '초판' };
const PASTW = { e_true: '네 사람이 하늘을 닫던 아침', e_fifth: '다섯 개의 의자가 놓인 저녁', e_home: '아무 일도 없던 것 같은 월요일', e_dark: '도시의 불빛이 하나씩 꺼지던 밤', e_last: '아무도 남지 않은 옥좌', e_king: '텅 빈 시청 광장의 옥좌', e_alone: '새벽 첫차의 빈 좌석', e_free: '골목마다 널린 이불', e_shu: '온천 앞 돗자리 가게', e_wei: '백일 만에 다시 선 도시', e_wu: '바다로 나가는 뱃머리', e_name: '이름을 받고 웃던 얼굴' };
{ const past = f => g => g.past ? f(g, g.past) : [], same = p => p.me === G.me, dream = p => PASTW[p.end] || '누군가와 나란히 걷던 저녁길';
  /* 첫 싸움이 끝난 뒤 */
  for (const me of HEROES) STG[START[me].node].post.push(past((g, p) => g.me !== me ? [] : [`|싸움이 끝난 자리에서 {me}는 잠깐 눈을 감았다. 본 적 없는 광경이 스쳤다. ${dream(p)}.`, same(p) ? 'me|……꿈인가. 근데 왜 이렇게 자세하지.' : `me|……꿈인가. 꿈속에서 나는, ${CH[p.me].n}라는 사람이었던 것 같은데.`]));
  { const o = CHO.fs1, p0 = o.pre; o.pre = g => [...(typeof p0 === 'function' ? p0(g) : p0 || []), past((g, p) => ['|별은 처음부터 따뜻했다. 마치 돌아오기를 기다린 것처럼.', same(p) ? 'me|나, 이거 어디서 나는 열인지 알아. …왜 알지?' : `me|이 별의 주인은 넷. 이름도 알 것 같아. 하나는 ${CH[p.me].n}.`])]; }
  /* 지난번에 자신이었던 사람을 만난다 */
  const WAS = { semini: ['semini|어? 너… 우리 어디서 봤나? 나 외상 준 사람 얼굴은 절대 안 잊는데.', 'me|……아마, 꿈에서요. 제가 그 외상 장부 주인이었거든요.', 'semini:shock|뭐? 그럼 네가 갚아!'], honggu: ['honggu|…이상하네. 네 발걸음 박자, 내 거랑 똑같아. 오차가 없어.', 'me|한동안 그 박자로 걸었거든. 새벽 네 시에.', 'honggu:shock|…….', 'honggu|그 이야기, 다음에 들려줘. 이어폰 한쪽 빌려줄게.'], hadori: ['hadori|너, 배추 들어 봤지.', 'me|……어떻게 알았어요?', 'hadori|어깨 쓰는 게 그래. 여든 포기쯤 메 본 사람이야.', 'me:smile|아마, 어느 새벽에요.'], changgwoni: ['changgwoni:shock|잠깐, 움직이지 마! 그 표정, 우리 집 거울에서 본 표정인데?', 'me|이주 계획서 열네 번째 판, 삼 쪽에 커피 자국 있죠.', 'changgwoni:shock|그걸… 네가 어떻게 알아?!'] };
  for (const id of HEROES) { const C = CHO['rc_' + id], p0 = C.pre; C.pre = g => [...(typeof p0 === 'function' ? p0(g) : p0 || []), past((g, p) => p.me === id && g.me !== id ? WAS[id] : [])]; }
  STG.a_hanbit.post.push(past((g, p) => ['jwaja:smug|허허. 그대는 두 번째 걸음이로군.', 'me:shock|……보여요?', `jwaja|신발 밑창이 닳았으니까. 처음 걷는 사람은 그렇게 걷지 않는다네. ${p.n > 1 ? '아니지, 두 번째도 아니구먼.' : '같은 길이라고 같은 곳에 닿지는 않으니, 이번에는 못 본 척 지나친 문을 두드려 보게.'}`]));
  STG.x4.pre.push(past((g, p) => p.end === 'e_home' ? ['me|이 하늘, 한 번 닫았던 것 같은데. …배웅했던 얼굴들이 전부 여기 있네.'] : ['me|이 밤은 안다. 여덟 턴 뒤에 해가 뜬다. 누가 넘어질 뻔하는지도.', '|{me}는 이유를 모른 채, 한 발 먼저 움직였다.']));
  STG.k4.pre.push(past((g, p) => ['nox|……이상하네요. 당신, 제가 무슨 말을 할지 알고 있다는 얼굴이에요.', 'me|등 뒤를 조심하라고 하겠지. 언제나, 라면서.', 'nox:shock|아무도 기억한 적이 없는데.']));
  { const o = CHO.k5.opts; o.splice(1, 0, { t: '그 손이 얼마나 차가운지 안다', p: 'me', d: '기억 속의 손을 떠올리며 거절한다. 의 +3', tag: '의', show: g => g.past && ['e_dark', 'e_last', 'e_king'].includes(g.past.end), set: g => eu(g, 3), say: ['me|그 손, 잡아 본 것 같아요. 차가웠어요. 그리고 당신은 그날 밤에도 고기를 태웠고.', 'mawang:shock|……무엇이라 했느냐.', 'me|이번에는 싫어요. 대신, 다음에 석쇠 들고 갈게요.'], next: o[0].next }); }
  STG.z3.pre.splice(1, 0, past((g, p) => ['mawang|……그대. 전에도 여기 선 적이 있느냐.', p.end === 'e_fifth' ? 'me|네. 그때는 의자가 하나 모자랐어요. 이번에는 처음부터 다섯 개 가져왔어요.' : p.end === 'e_dark' ? 'me|옆자리에 앉아 봤어요. 경치가 별로던데요.' : 'me|아마도요. 그때 못 한 말이 있어서 다시 왔어요.']));
  MILE.act3.splice(2, 0, [6, 'cliff', [past((g, p) => ['|잠들기 전, {me}는 수첩에 적어 두었던 꿈을 다시 읽었다. 이미 지나온 일과 아직 오지 않은 일이 섞여 있었다.', 'me|끝까지 가면 목소리 하나가 남아. 다 끝났다고 돌아서는데, 그게… 울고 있었던 것 같아.', '|그 장 맨 아래에는 자기 글씨로 이렇게 적혀 있었다. 「이름을 물어볼 것.」'])]]); }

/* ── 녹스와의 싸움 앞: 만화와 마지막 문답 ── */
choice('zq', { bg: 'swamp', who: 'nox', comic: 'nox', big: 1, head: '거울 없는 얼굴', q: '균열 속에서 목소리가 천천히 얼굴을 갖춘다. “수많은 별을 지나왔지만, 제 쪽을 똑바로 본 사람은 당신이 처음이에요. …무섭지 않아요?”', opts: [
  { t: '“너도 혼자였구나.”', p: 'me', d: '의 +2, 모든 동료의 인연 +1', tag: '의', set: g => { eu(g, 2); for (const i in g.chars) if (i !== g.me) g.bond[i] = (g.bond[i] || 0) + 1; }, say: ['nox:shock|……', 'nox:smug|동정인가요? 그런 건 배가 부른 사람이 하는 말이에요.', '|웃는 입과 달리, 균열이 아주 잠깐 흔들렸다.'], next: 'zb' },
  { t: '“그래도 용서는 안 해.”', p: 'me', d: '{me}의 능력 포인트 +6', set: g => { g.chars[g.me].pt += 6; }, say: ['me:angry|네가 외로웠던 건 알겠어. 그렇다고 남의 별을 꺼도 되는 건 아니야.', 'nox|……맞는 말이네요. 맞는 말은, 늘 방문 밖에서 들려요.'], next: 'zb' },
  { t: '“우리, 전에도 만났지.”', p: 'me', d: '두 번째 걸음에서만 할 수 있는 말. 승급패 2개', show: g => !!g.past, set: g => { g.use.seal = (g.use.seal || 0) + 2; g.flags.recall = 1; }, say: ['nox:shock|……기억, 하세요?', 'me|다는 아니고. 네가 마지막에 울었던 것만.', 'nox:angry|거짓말. 아무도 기억 못 해요. 끝나면 다들 잊어요. 그래서 제가, 몇 번이고 다시….', '|목소리는 말을 잇지 못했다.'], next: 'zb' }] });
for (const i of [0, 1]) CHO.zn.opts[i].next = 'zq';

/* ── 싸움 뒤: 두 번째 걸음에서만 열리는 갈림길 ── */
{ const n0 = STG.zb.next; STG.zb.next = g => g.past ? 'zx' : n0(g);
  choice('zx', { bg: 'swamp', who: 'nox', big: 1, art: 'whisper', head: '흩어지는 목소리', q: '목소리가 가루가 되어 흩어진다. 이번에는 돌아서지 않았다. {me}는 수첩에 적힌 한 줄을 떠올린다. 「이름을 물어볼 것.」', opts: [
    { t: '이름을 지어 준다', p: 'nox', d: '숨은 결말로 가는 길이 열린다', tag: '의', need: g => F(g, 'eu') >= 8, why: '의 8 이상', set: g => { eu(g, 2); g.flags.named = 1; }, say: ['me|너 이름 없다며. 그럼 내가 하나 줄게.', { semini: 'me:smile|「덤」 어때? 시장에서 하나 더 얹어 주는 거. 계산에 없던 건데, 받으면 제일 기분 좋은 거.', honggu: 'me|「쉼표」. 끝나는 표시가 아니야. 다음 마디로 넘어가기 전에 숨 쉬는 자리.', hadori: 'me|「저녁」. 다들 집에 오는 시간이야. 나는 그때가 제일 좋아.', changgwoni: 'me:smile|「초판」. 세상에 처음 나온 거라는 뜻이야. 절대 안 바꿔 줘, 내 거라서.' }, 'nox:shock|……', 'nox:sad|저한테, 물어본 사람이, 없었어요. 한 번도.', '|흩어지던 가루 하나가 손바닥에 내려앉았다. 따뜻했다.'], next: g => n0(g) },
    { t: '말없이 보내 준다', p: 'me', d: '이대로 마지막 선택으로 간다', say: ['me|……잘 가.', '|대답은 없었다. 하지만 균열을 스치는 바람이, 처음으로 차갑지 않았다.'], next: g => n0(g) }] }); }
CHO.zf.opts.unshift({ t: '빈 그릇을 하나 더 놓는다', p: 'nox', d: '이름을 얻은 목소리와 함께', show: g => F(g, 'named'), next: 'e_name' });
ending('e_name', { n: '이름이 놓인 자리', rank: '숨은 엔딩', bg: 'fall', bgm: 'calm', who: 'nox', hint: '두 번째 걸음에서, 끝에 남은 목소리에게 이름을 지어 준다', lines: ['@sixth', '|균열은 닫히지 않았다. 문고리만 한 크기로 줄어, 골목 식당 벽에 조용히 남았다.', { semini: '|용문동 포장마차. 떡볶이 접시마다 튀김이 하나씩 더 올라갔다. 장부에는 「덤」이라고 적혔다.', honggu: '|새벽 네 시의 갑천. 홍구는 이어폰 한쪽을 옆으로 내밀었다. 아무도 없는 자리에서, 누군가 박자를 맞췄다.', hadori: '|중리시장 반찬가게. 하도리는 밥그릇을 하나 더 꺼냈다. 김이 오르는 동안, 맞은편 의자가 조금 당겨졌다.', changgwoni: '|창궈니의 진열장 맨 가운데 칸은 비어 있었다. 이름표만 붙어 있었다. 「초판. 만지지 말 것. 말은 걸어도 됨.」' }, g => [`nox:shock|저… 「${NAMES[g.me]}」? 지금 저를 부른 거예요?`], 'me:smile|응. 앉아. 식겠다.', 'nox:sad|……하나만 남기지 않아도, 봐 주는 거였네요.', '|그 뒤로 대전에는 이상한 소문이 돌았다. 혼자 밥을 먹는 사람 옆자리에, 가끔 누가 앉아 있다는 이야기였다.', '|무섭다고 말하는 사람은, 아무도 없었다.'] });
{ const l0 = Epilogue.list; Epilogue.list = E => { const L = l0(E); if (E.id === 'e_name') L.splice(1, 0, { id: 'nox', t: `이제는 「${NAMES[G.me]}」(이)라고 부르면 대답한다. 혼자 먹는 밥상을 찾아가, 끝까지 앉아 있다가 간다.` }); return L; }; }
