/* rumor.js — 마을의 소문. 전투를 한 번 치를 때마다 무작위로 하나(가끔 둘) 돌고, 보답도 들을 때마다 다르다
   같은 소문도 다시 돌지만, 최근 들은 것(SKIP 개)은 나오지 않는다. 오늘의 소문은 G.town.rmk 에 적어 두어 껐다 켜도 그대로다
   한 줄 = [이름, 말하는 사람, 물음, [선택지...], 조건]
   선택지 = [글, 결과 한 줄, 보답의 갈래, 덧붙임] 갈래는 '이름몫' 을 띄어 쓴다: gold 금 food 음식 pill 환약 ore 강화석 soul 영웅혼 gear 장비 book 비급·승급패 feed 당근 train 수련치 bond 인연 atk·def·int·agi·hp 주인공 능력
   덧붙임: eu 의 +1, pae 패 +1, pay 금을 내고 더 나은 보답(값은 화면에 보인다), risk 좋거나 나쁘거나가 더 갈린다 */
'use strict';
const Rumor = (() => {
  const Z = {}, SKIP = 14;
  const L = [
    ['taste', 'halmae', '할머니가 떡볶이 국자를 들고 부른다. “간 좀 봐 줄려? 요새 혀가 영…”', [['솔직하게 말한다', '“조금 싱거워요.” 할머니가 무릎을 치더니 찬장을 연다', 'food5 pill2'], ['무조건 맛있다고 한다', '거짓말인 줄 다 아는 얼굴로 할머니가 웃는다', 'bond4 food2']]],
    ['ddakji', 'kid', '준호가 딱지 한 상자를 들고 있다. “형아, 이거랑 그 엽전이랑 바꿀래요?”', [['바꿔 준다', '딱지 상자 바닥에서 다른 것이 나왔다', 'gear4 ore3 feed1', 'pay'], ['딱지치기로 정한다', '온 골목이 숨을 죽였다. 마지막 한 장이 뒤집힌다', 'gold4 food2 feed2', 'risk']]],
    ['bread', 'baker', '제빵사가 새 빵 이름을 고민한다. “귀환자의 이름을 붙여도 될까요?”', [['기꺼이 허락한다', '이튿날 가게 앞에 줄이 섰다', 'gold6 food2'], ['이재민에게 나눠 달라 한다', '빵 봉지마다 작은 쪽지가 붙었다. 「힘내세요」', 'bond4 train1', 'eu']]],
    ['laststop', 'driver', '버스 기사가 귓속말을 한다. “밤마다 마지막 정류장에 손님 하나가 내리는데, 발이 없어.”', [['같이 타 본다', '환영은 길을 잃은 병사였다. 고개를 숙이고 무언가를 남겼다', 'book3 soul3 gear2', 'risk'], ['부적을 붙여 준다', '그날 밤 버스는 처음으로 빈 채 돌아왔다', 'train3 bond2']]],
    ['robot', 'prof', '한 박사가 폭주한 로봇 청소기를 쫓고 있다. “잡아 주세요! 거기 균열 센서가 들어 있어요!”', [['몸을 날려 잡는다', '청소기 먼지통이 이상하게 묵직하다', 'ore4 gear2 agi2'], ['전원을 뽑는다', '“…아.” 박사가 한참 말이 없다가 지갑을 꺼냈다', 'gold5 int2']]],
    ['helmet', 'sailor', '뱃사공이 그물에 걸린 낡은 투구를 내민다. “이거, 자네들 거 아녀?”', [['주인을 찾아 준다', '투구 안쪽에 이름이 있었다. 손녀가 버선발로 뛰어나왔다', 'bond3 food2 soul1', 'eu'], ['녹여서 쓴다', '녹슨 겉을 벗기자 속은 멀쩡했다', 'ore5 gold3', 'pae']]],
    ['tea', 'monk', '스님이 차를 따른다. “이기는 것과 지키는 것 중 무엇이 더 어렵던가?”', [['이기는 것', '스님이 찻잔을 던졌다. 받아 낸 손끝이 얼얼하다', 'atk4 train2'], ['지키는 것', '찻잔에 바람이 불어도 물결이 일지 않았다', 'def4 hp2']]],
    ['bigfield', 'elder', '촌장이 옛 지도를 펼친다. “한밭, 큰 밭이라는 이름이 왜 붙었는지 아나?”', [['끝까지 듣는다', '세 시간이 걸렸다. 마지막 십 분은 정말로 쓸모가 있었다', 'int4 book2'], ['졸면서 듣는다', '눈을 뜨니 어깨에 담요가 덮여 있었다', 'hp4 food2']]],
    ['seed', 'ranger1', '수목원 관리인이 씨앗을 준다. “전쟁이 끝난 자리에 심어 주세요.”', [['약속한다', '새끼손가락을 걸었다. 흙 묻은 손이 따뜻했다', 'bond3 train2', 'eu'], ['지금 당장 심는다', '하룻밤 사이에 무릎까지 자랐다', 'food5 feed2']]],
    ['lost', 'stmaster', '역장이 분실물 상자를 정리한다. “일 년 지난 건 가져가셔도 됩니다.”', [['우산을 고른다', '비 오는 날, 누군가에게 씌워 주었다', 'bond4 agi1'], ['묵직한 가방을 고른다', '자물쇠가 툭 하고 떨어졌다', 'gold4 gear3 book1', 'risk']]],
    ['sidedish', 'banchan', '반찬가게 사장님이 반찬통을 쌓아 놓고 있다. “젊은 사람들이 밥은 먹고 다녀야지.”', [['전부 받는다', '두 손으로도 모자라 투구에 담았다', 'food7'], ['설거지를 돕는다', '산더미 같던 그릇이 사라질 즈음 팔뚝이 단단해졌다', 'train3 def2']]],
    ['baduk', 'jwaja', '웬 노인이 배 하나를 반으로 가른다. 안에서 바둑돌이 나온다. “흑이냐 백이냐?”', [['흑', '돌을 집자 손안에서 다른 것으로 바뀌었다', 'atk2 int2 soul2 pill2', 'risk'], ['백', '노인이 껄껄 웃으며 사라졌다. 앉았던 자리에 무언가 남았다', 'def2 agi2 gear2 ore2', 'risk']]],
    ['jar', 'halmae', '할머니가 고추장 단지를 끌어안고 있다. “누가 이걸 균열석인 줄 알고 훔쳐 가려 했지 뭐냐.”', [['단지를 지켜 준다', '밤새 단지 옆에서 졸았다. 아침상이 거하게 차려졌다', 'food5 bond2'], ['도둑을 쫓는다', '도둑은 놓쳤지만 자루는 붙잡았다', 'ore4 gold2 gear2']]],
    ['ghosttag', 'kid', '준호가 자랑한다. “형아, 나 어제 귀신이랑 술래잡기했다!”', [['같이 귀신을 찾아본다', '느티나무 뒤에서 희미한 빛이 손을 흔들었다', 'soul4 ore2', 'risk'], ['집에 데려다준다', '준호 엄마가 문 앞까지 나와 손을 꼭 잡았다', 'food4 bond2']]],
    ['oven', 'baker', '제빵사가 한숨을 쉰다. “오븐에서 자꾸 빛이 나요. 빵은 잘 구워지는데….”', [['오븐을 열어 본다', '빵 사이에서 반짝이는 것이 노릇하게 구워지고 있었다', 'ore5 soul2'], ['그냥 빵을 산다', '모닥불가에 둘러앉아 나눠 먹었다', 'bond4 food2', 'pay']]],
    ['longing', 'prof', '한 박사가 안경을 고쳐 쓴다. “옛 시대의 사람들이 넘어온 까닭을 알아냈어요. 그리움이래요.”', [['누구의 그리움인지 묻는다', '박사는 대답 대신 작은 유리병을 건넸다', 'soul4 int1'], ['연구비를 보탠다', '사흘 뒤, 두꺼운 보고서가 도착했다', 'train3 book3', 'pay']]],
    ['drum', 'sailor', '뱃사공이 속삭인다. “대청호 바닥에서 북소리가 들려. 밤마다 한 번씩.”', [['물속으로 들어간다', '숨이 다할 무렵 손끝에 무언가 걸렸다', 'gear5 soul1', 'risk'], ['북소리에 맞춰 노래한다', '호수 건너편에서 누군가 화답했다', 'hp3 bond3']]],
    ['cairn', 'monk', '스님이 돌탑을 쌓고 있다. “하나 얹어 보시겠소? 무너져도 괜찮소.”', [['조심히 하나 얹는다', '손끝의 떨림이 멎었다', 'int3 agi2'], ['무너진 탑을 다시 쌓는다', '해가 질 때까지 돌을 날랐다. 돌 하나가 유난히 무거웠다', 'ore4 def2', 'eu']]],
    ['sprout', 'ranger1', '수목원 관리인이 빛나는 새싹을 보여 준다. “이런 싹은 처음 봐요.”', [['물을 준다', '다음 날 아침, 화분 옆에 답례가 놓여 있었다', 'food4 pill3'], ['텃밭에 옮겨 심는다', '달빛을 받자 잎이 낮은 소리로 울었다', 'soul3 ore2']]],
    ['ghosttrain', 'stmaster', '역장이 묻는다. “시간표에 없는 열차가 섰는데, 타실 분?”', [['탄다', '눈을 뜨니 승강장이었다. 손에 무언가를 쥐고 있었다', 'book5 gear2', 'risk'], ['손을 흔들어 보낸다', '창가의 누군가가 주머니를 던졌다', 'gold5 feed1']]],
    ['kimchi', 'banchan', '반찬가게 사장님이 말한다. “누가 김장 좀 도와줄 사람 없나?”', [['온 부대가 나선다', '배추 삼백 포기. 장수도 병사도 허리를 못 폈다', 'bond5 food3'], ['무를 나른다', '한 수레를 혼자 끌었다', 'atk3 hp2 food1']]],
    ['home', 'driver', '버스 기사가 묻는다. “마지막 정류장 이름이 바뀌었어. ‘집’이래. 가 볼 텐가?”', [['끝까지 가 본다', '불 켜진 창문이 하나 있었다. 이상하게도 눈물이 났다', 'soul5 bond1'], ['여기서 내린다', '내리는 문 앞에 누가 두고 간 꾸러미가 있었다', 'gear2 gold2 book2']]],
    /* v37 */
    ['wellcoin', 'elder', '촌장이 마른 우물을 가리킨다. “동전을 던지면 아직도 소리가 나. 물도 없는데 말이야.”', [['동전을 던진다', '한참 뒤, 우물이 동전을 도로 뱉었다. 다른 것까지 함께', 'gold5 ore2 soul1', 'pay risk'], ['두레박을 타고 내려간다', '바닥에 작은 문이 있었다. 문고리는 따뜻했다', 'gear4 ore2']]],
    ['catcourt', 'kid', '준호가 목소리를 낮춘다. “고양이들이 재판을 한대요. 생선 도둑 재판.”', [['변호를 맡는다', '무죄. 고양이 판사가 앞발로 도장을 찍었다', 'agi3 bond2 food1'], ['방청석에서 구경한다', '판결이 끝나자 방청객 모두에게 수고비가 돌아왔다', 'gold3 food3']]],
    ['oldphoto', 'prof', '한 박사가 낡은 사진을 내민다. 엑스포장에 갑옷 입은 사람이 서 있다. “1993년 사진이에요.”', [['사진 속 자리를 찾아간다', '난간 밑, 아무도 보지 않던 틈에 무언가 끼워져 있었다', 'gear3 soul2 book1'], ['사진 뒷면을 읽는다', '반듯한 글씨로 훈련법이 적혀 있었다', 'train3 int2']]],
    ['icecream', 'baker', '제빵사가 속삭인다. “한겨울에만 여는 아이스크림 가게가 있대요. 주인은 입김이 안 난대요.”', [['한 숟갈 먹는다', '머리가 띵하더니 세상이 또렷해졌다', 'int3 hp1 pill2', 'risk'], ['가게 문을 고쳐 준다', '주인이 고드름 하나를 꺾어 손에 쥐여 주었다', 'ore4 pill2']]],
    ['horse', 'driver', '버스 기사가 황당한 얼굴이다. “어젯밤 버스 전용 차로로 말 한 마리가 달려갔어. 신호까지 지키더라고.”', [['발굽 자국을 쫓는다', '말은 못 봤지만 길가에 떨어진 짐을 주웠다', 'feed4 gear2'], ['건널목에서 기다린다', '초록불이 켜지자 바람이 지나갔다. 다리가 가벼워졌다', 'agi4 feed2']]],
    ['smithdream', 'monk', '스님이 고개를 갸웃한다. “절 뒤에서 밤마다 망치 소리가 나오. 대장간은 백 년 전에 없어졌거늘.”', [['풀무질을 돕는다', '새벽닭이 울자 화로도 대장장이도 사라졌다', 'gear5 ore3'], ['불을 꺼 준다', '“이제 쉬어도 되겠소?” 오래된 목소리가 물었다', 'soul3 ore2', 'eu']]],
    ['fishking', 'sailor', '뱃사공이 팔을 한껏 벌린다. “이만한 잉어가 갑천에 산다니께. 수염이 금빛이여.”', [['낚싯대를 드리운다', '해가 두 번 졌다. 줄이 팽팽해졌다', 'food4 gold2 gear1', 'risk'], ['놓아주자고 설득한다', '금빛 비늘 하나가 물 위로 떠올랐다', 'bond2 hp2 soul1', 'eu']]],
    ['letter', 'stmaster', '역장이 봉투를 흔든다. “받는 사람 칸에 「오늘 여기 온 첫 사람」이라고 적혀 있네요.”', [['뜯어 본다', '글씨는 없고, 접힌 종이 사이에서 무언가 떨어졌다', 'gold3 book2 pill2', 'risk'], ['다음 사람에게 건넨다', '다음 사람이 웃으며 절반을 나눠 주었다', 'gold2 bond3 food1']]],
    ['noodle', 'banchan', '반찬가게 사장님이 옆집을 흘겨본다. “저 국숫집, 국물에 뭘 넣는지 아무도 몰라.”', [['주방에 숨어든다', '들켰다. 벌로 면을 뽑았는데 팔심이 붙었다', 'atk2 food3'], ['그릇을 비우고 묻는다', '“맛있게 먹었으면 됐지.” 주인이 한 그릇을 더 내왔다', 'food4 hp2', 'pay']]],
    ['shadow', 'elder', '촌장의 목소리가 떨린다. “뒷산에 그림자가 둘인 사람이 산다네. 하나는 자기 것이 아니래.”', [['찾아가 이야기를 듣는다', '남의 그림자를 돌려주러 십 년을 걸었다고 했다', 'soul3 train2'], ['그림자를 밟아 본다', '그림자가 먼저 한 걸음 물러섰다. 겨루어 볼 만했다', 'atk2 agi2 book2', 'risk']]],
    ['auction', 'kid', '준호가 전단지를 흔든다. “골목 경매래요! 상자 안에 뭐가 들었는지는 아무도 모른대요!”', [['가장 큰 상자를 산다', '상자를 여는 순간 골목이 조용해졌다', 'gear5 ore2 food1', 'pay risk'], ['가장 작은 상자를 산다', '손톱만 한 상자에서 빛이 새어 나왔다', 'soul3 book3 pill1', 'pay risk']]],
    ['choir', 'monk', '스님이 귀를 기울인다. “종을 치지 않았는데 종소리가 나는구려. 누가 부르는 모양이오.”', [['종을 마주 친다', '소리와 소리가 만나 가슴이 울렸다', 'hp3 train2'], ['소리를 따라간다', '무너진 성벽 틈에서 소리가 멎었다', 'ore3 gear2 gold2']]],
    ['herbwar', 'ranger1', '수목원 관리인이 화를 낸다. “누가 약초밭에 사탕을 심었어요. 근데… 싹이 났어요.”', [['사탕나무를 키운다', '열매는 달고, 뒷맛은 화끈했다', 'pill5 food2'], ['범인을 찾는다', '범인은 울먹이며 주머니를 뒤집어 보였다', 'gold2 food2 bond2']]],
    ['wager', 'driver', '버스 기사가 내기를 건다. “다음 신호, 빨간불이면 내가 지는 거야. 어때?”', [['내기를 받는다', '신호등이 한참 망설였다', 'gold7', 'pay risk'], ['내기 대신 밥을 산다', '기사가 기분이라며 창고 열쇠를 던져 주었다', 'gear2 feed2 bond2', 'pay']]]
  ];
  const ID = Object.fromEntries(L.map(r => [r[0], r]));
  /* 보답의 크기: 이름, 빛깔, 뽑힐 몫, 값어치 배율 / risk 는 양 끝이 더 자주 나온다 */
  const Q = [['헛걸음', '#a8aec0', 8, .2], ['소박한 보답', '#c9cbd6', 31, .6], ['알찬 보답', '#7fe08f', 34, 1], ['두둑한 보답', '#6cb8ff', 20, 1.75], ['대박!', '#ffd84a', 7, 3.4]], RISK = [20, 20, 22, 22, 16];
  const FLAT = ['소문은 절반만 맞았다. 그래도 빈손은 아니다.', '기대했던 것은 아니었지만, 걸은 만큼은 얻었다.', '알고 보니 누가 지어낸 이야기였다.'];
  const draw = A => { let q = Math.random() * A.reduce((s, e) => s + e[1], 0); for (const e of A) if ((q -= e[1]) < 0) return e[0]; return A[A.length - 1][0]; };
  const base = () => 160 + chapLv() * 40, payOf = () => Math.round(base() * .3 / 10) * 10, use = (k, n) => { G.use[k] = (G.use[k] || 0) + n; return [USE[k].ico, `${USE[k].n} ${n}`]; };
  /* 값 V 만큼을 여러 물건 가운데 하나로 */
  const goods = (V, P) => { const o = P.filter(k => USE[k].cost <= V * 1.35), k = o.length ? pick(o) : P.reduce((a, b) => USE[a].cost <= USE[b].cost ? a : b); return use(k, clamp(Math.round(V / USE[k].cost), 1, 5)); };
  const STAT = ['atk', 'def', 'int', 'agi', 'hp'], by = (q, a) => a[q];
  const give = (k, q) => {
    const lv = chapLv(), V = base() * Q[q][3] * (.85 + Math.random() * .3);
    if (k === 'gold') { const n = Math.max(10, Math.round(V * 1.15 / 10) * 10); G.gold += n; return ['coins', `금 ${n.toLocaleString()}`]; }
    if (k === 'food') return goods(V, ['bun', 'herb', 'wine', 'ginseng', 'soju', 'feast']); if (k === 'pill') return goods(V, ['power', 'iron', 'wind', 'smoke']);
    if (k === 'book') return V > 2100 ? use('seal', 1) : V > 480 ? use('scroll', clamp(Math.round(V / 700), 1, 3)) : give('train', q);
    if (k === 'soul') { const n = Math.floor(V / (520 + lv * 38) + Math.random() * .7); if (n > 0) { addMat('soul', n); return [MAT.soul.ico, `${MAT.soul.n} ${n}`]; } k = 'ore'; }
    if (k === 'ore') { const n = clamp(Math.round(V / (46 + lv * 3)), 1, 40); addMat('ore', n); return [MAT.ore.ico, `${MAT.ore.n} ${n}`]; }
    if (k === 'feed') { const n = clamp(Math.round(V / 60), 1, 15); G.carrot = (G.carrot || 0) + n; return ['horseshoe', `당근 ${n}`]; }
    if (k === 'gear') { if (!q) return give('ore', q); const g = gainGear(rollGear(lv, by(q, ['drop', 'drop', 'hunt', 'hunt', 'raid']), { q: Math.min(gradeCap(lv), by(q, [0, 0, 0, 1, 2])) })); return ['breastplate', iname(g)]; }
    if (k === 'train') { const n = by(q, [1, 1, 1, 2, 3]); ptAll(G, n); return ['sword-brandish', `모두의 수련치 +${n}`]; }
    if (k === 'bond') { const n = by(q, [.1, .2, .35, .55, .9]); bondAll(G, n); return ['hearts', `모두의 인연 +${n}`]; }
    if (STAT.includes(k)) { const n = by(q, [1, 1, 1, 2, 3]); up(G, k, n); return ['upgrade', `${CH[G.me].n} ${BN[k]} +${k === 'hp' ? n * 6 * HPX : n}`]; }
  };
  const parse = s => s.split(' ').map(t => { const m = t.match(/^([a-z]+)(\d+)$/); return [m[1], +m[2]]; });
  Z.reward = (opt) => {
    const f = (opt[3] || '').split(' '), risk = f.includes('risk'); let q = draw(Q.map((e, i) => [i, risk ? RISK[i] : e[2]])); if (f.includes('pay') && q < 4 && Math.random() < .4) q++;
    const P = parse(opt[2]), k = draw(P), out = [give(k, q)]; /* 넷에 하나는 덤이 하나 더 */ if (q && Math.random() < .25) { const r = P.filter(e => e[0] !== k); out.push(give(r.length ? draw(r) : 'gold', 1)); }
    if (f.includes('eu')) { eu(G); out.push(['hearts', '의 +1']); } if (f.includes('pae')) { pae(G); out.push(['crossed-swords', '패 +1']); } return { q, out };
  };
  /* 오늘의 소문. 전투를 치르면(G.town 이 새로 만들어지면) 다시 뽑는다 */
  Z.max = () => { const d = townDay(); if (d.rmn === undefined) d.rmn = Math.random() < .3 ? 2 : 1; return d.rmn; };
  Z.today = () => { const d = townDay(); if ((d.rumor || 0) >= Z.max()) return null; if (d.rmk && ID[d.rmk]) return ID[d.rmk]; const H = G.rmh || [], c = L.filter(r => !H.includes(r[0]) && CH[r[1]]); d.rmk = pick(c.length ? c : L)[0]; save(); return ID[d.rmk]; };
  Z.open = async () => {
    const r = Z.today(), d = townDay(); if (!r) return UI.toast('오늘 소문은 다 들었습니다. 전투를 치르면 새 소문이 돕니다'); const cost = payOf(), O = r[3].map(o => ({ o, pay: (o[3] || '').includes('pay') }));
    const n = await UI.choice({ who: r[1], q: r[2], bg: 'hill', head: '마을의 소문' }, O.map(({ o, pay }) => ({ t: o[0] + (pay ? ` (금 ${cost.toLocaleString()})` : ''), need: g => !pay || g.gold >= cost, why: '금이 모자란다', d: (o[3] || '').includes('risk') ? '무슨 일이 생길지 알 수 없다' : '…' })).concat(/* 모두 금이 드는 소문은 그냥 지나칠 수 있다 */ O.every(q => q.pay) ? [{ t: '그냥 지나친다', d: '소문은 다음 전투까지 남아 있다' }] : []));
    if (!O[n]) return UI.town(); const { o, pay } = O[n]; if (pay) G.gold -= cost;
    d.rumor = (d.rumor || 0) + 1; d.rmk = ''; G.rmh = [r[0], ...(G.rmh || [])].slice(0, SKIP); const { q, out } = Z.reward(o); save(); Snd.sfx(q > 2 ? 'gem' : q ? 'cure2' : 'page'); if (q > 3) Snd.sfx('firework', .6);
    await UI.talk([`|${o[1]}.${q ? '' : ' ' + pick(FLAT)}`], 'hill');
    await UI.ask(`<div class="rpr" style="--k:${Q[q][1]}">${ic('conversation')}<h2>${Q[q][0]}</h2><p>소문이 남긴 것</p><div class="loot">${out.map(([a, b]) => `<span>${ic(a)}${b}</span>`).join('')}</div></div>`, [['y', '챙긴다']]); UI.town();
  };
  Z.L = L; Z.Q = Q; return Z;
})();
