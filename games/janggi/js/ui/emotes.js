/* =========================================================
 * 이모트 (v4.62: 더 크게 · 빛 입자 · 새 연출 14종 · 한 판 안 겹침 · 매운맛 대사) — 종류 대폭 확장 · 크기 3~4배 · 조롱/농락 이펙트
 *  - 탭: 조롱 · 던지기 · 도발 · 반응 · 문구
 *  - 던지기: 내 궁 → 상대 궁으로 날아가 '철퍼덕' (토마토·계란·똥·슬리퍼…)
 *  - 모든 이펙트는 잠깐(약 2.5초) 보였다 사라지고, 화면 터치를 막지 않음
 *  - 멀티: { t:'emote', e:id } 로 보냄 (예전 8종 이모지는 id 그대로 → 옛 버전과도 호환)
 * ========================================================= */
MJ.Emotes = (function () {
  /* fx: 이펙트 종류 · s: 효과음 · say: 큰 글씨 한마디(선택) */
  const CATS = [
    { id: 'mock', name: '😜 조롱', list: [
      { id: '🤣', fx: 'laugh', say: 'ㅋㅋㅋㅋㅋ' }, { id: '😂', fx: 'laugh' }, { id: '🤡', fx: 'circus', say: '광대 등장~' },
      { id: '😜', fx: 'wiggle', say: '메롱~' }, { id: '🤪', fx: 'spin', say: '약오르지?' }, { id: '🫵', fx: 'point', say: '너 말이야 너!' },
      { id: '🥱', fx: 'zzz', say: '하아암~' }, { id: '😴', fx: 'zzz', say: '자는 중…' }, { id: '🐌', fx: 'slow', say: '느림보~' },
      { id: '🐢', fx: 'slow', say: '거북이 수' }, { id: '🐔', fx: 'feather', say: '겁쟁이 꼬꼬' }, { id: '🍼', fx: 'rain', say: '응애~ 아기냐' },
      { id: '👶', fx: 'wiggle', say: '응애응애' }, { id: '🗑️', fx: 'drop', say: '쓰레기 수' }, { id: '🙈', fx: 'wiggle', say: '못 보겠다' },
      { id: '🦆', fx: 'rain', say: '꽥꽥!' }, { id: '🐒', fx: 'spin', say: '원숭이도 그건 안 둠' }, { id: '🫠', fx: 'melt', say: '녹는 중~' },
      { id: '🧂', fx: 'rain', say: '짜다 짜' }, { id: '🤏', fx: 'shrink', say: '실력 요만큼' }, { id: '🪦', fx: 'skull', say: 'R.I.P.' },
      { id: '💀', fx: 'skull', say: '사망각' }, { id: '🎪', fx: 'circus', say: '서커스 개장!' }, { id: '🐷', fx: 'rain', say: '꿀꿀 실수 맛집' },
    ] },
    { id: 'throw', name: '🎯 던지기', list: [
      { id: '🍅', fx: 'throw', splat: '#e8321f', say: '토마토 받아라!' }, { id: '🥚', fx: 'throw', splat: '#ffd34d', say: '계란 투척!' },
      { id: '💩', fx: 'throw', splat: '#7a4a1c', say: '똥이나 먹어라~' }, { id: '🩴', fx: 'throw', splat: '#3aa0ff', say: '슬리퍼 싸대기!' },
      { id: '🔨', fx: 'throw', splat: '#ffcf33', say: '뿅망치 뿅!', bonk: true }, { id: '🧦', fx: 'throw', splat: '#9b9b9b', say: '냄새 양말 발사' },
      { id: '🍌', fx: 'throw', splat: '#ffe14a', say: '바나나 밟아라' }, { id: '💣', fx: 'throw', splat: '#ff7a1f', say: '펑!', boom: true },
      { id: '🥧', fx: 'throw', splat: '#fff3d6', say: '파이 얼굴 박치기' }, { id: '🐟', fx: 'throw', splat: '#7fd6ff', say: '생선 따귀!' },
      { id: '🧨', fx: 'throw', splat: '#ff3b3b', say: '폭죽 선물~', boom: true }, { id: '💋', fx: 'throw', splat: '#ff4d9a', say: '쪽~ 위로해 줄게' },
      { id: '❄️', fx: 'throw', splat: '#bfefff', say: '얼어붙어라!' }, { id: '⚡', fx: 'throw', splat: '#fff36b', say: '찌릿찌릿', boom: true },
      { id: '🪨', fx: 'throw', splat: '#8a8a8a', say: '돌 맞아라' }, { id: '🧻', fx: 'throw', splat: '#ffffff', say: '휴지 줄까? 울겠네' },
    ] },
    { id: 'taunt', name: '😎 도발', list: [
      { id: '😎', fx: 'shine', say: '이게 실력이지' }, { id: '😏', fx: 'shine', say: '훗…' }, { id: '💪', fx: 'pump', say: '힘의 차이!' },
      { id: '🔥', fx: 'fire', say: '불타오른다!' }, { id: '👑', fx: 'crown', say: '왕은 나야' }, { id: '🏆', fx: 'crown', say: '우승 예약' },
      { id: '🦁', fx: 'roar', say: '어흥!!' }, { id: '🐉', fx: 'roar', say: '용의 분노!' }, { id: '🗡️', fx: 'slash', say: '베어 주마' },
      { id: '🎯', fx: 'point', say: '다음 목표는 너' }, { id: '🤫', fx: 'shine', say: '쉿, 이미 끝났어' }, { id: '👋', fx: 'bye', say: '바이바이~' },
      { id: '✌️', fx: 'pump', say: '이지~' }, { id: '🕺', fx: 'dance', say: '승리의 춤' }, { id: '💃', fx: 'dance', say: '룰루랄라~' },
      { id: '🚀', fx: 'rocket', say: '레벨 차이 발사' }, { id: '🧠', fx: 'shine', say: '두뇌 풀가동' }, { id: '⏰', fx: 'shake', say: '시간 끌지 마~' },
    ] },
    { id: 'react', name: '😱 반응', list: [
      { id: '😱', fx: 'shake' }, { id: '😭', fx: 'tears' }, { id: '😡', fx: 'fire' }, { id: '🤯', fx: 'boom' },
      { id: '😳', fx: 'pop' }, { id: '🥶', fx: 'freeze' }, { id: '🥵', fx: 'fire' }, { id: '🙏', fx: 'shine' },
      { id: '👍', fx: 'pop' }, { id: '👏', fx: 'confetti' }, { id: '🤔', fx: 'pop' }, { id: '😤', fx: 'shake' },
      { id: '🫡', fx: 'pop' }, { id: '❤️', fx: 'hearts' }, { id: '💔', fx: 'tears' }, { id: '🎉', fx: 'confetti' },
    ] },
    { id: 'manner', name: '🤝 매너', list: [   // v4.26 이모트 추가
      { id: '🥳', fx: 'confetti', say: '축하해요!' }, { id: '🤩', fx: 'shine', say: '멋져요!' }, { id: '🙌', fx: 'pump', say: '좋았어!' },
      { id: '🤝', fx: 'pop', say: '좋은 승부!' }, { id: '🍀', fx: 'rain', say: '행운을 빌어요' }, { id: '☕', fx: 'zzz', say: '차 한잔 하며 천천히' },
      { id: '😬', fx: 'shake', say: '아슬아슬…' }, { id: '🫢', fx: 'pop', say: '어머나!' }, { id: '👀', fx: 'wiggle', say: '지켜보고 있다' },
      { id: '🙇', fx: 'pop', say: '한 수 배웁니다' }, { id: '💯', fx: 'shine', say: '완벽한 수!' }, { id: '🌟', fx: 'confetti', say: '오늘의 명수!' },
      { id: '🫶', fx: 'hearts', say: '즐거운 대국 감사해요' }, { id: '🤗', fx: 'hearts', say: '괜찮아요~' }, { id: '😇', fx: 'shine', say: '착하게 둘게요' }, { id: '🎵', fx: 'dance', say: '룰루~' },
    ] },
    { id: 'text', name: '💬 문구', list: [
      'ㅋㅋㅋㅋㅋㅋㅋ', '그걸 왜 둬?', '실화냐?', '졸 하나에 울겠네~', '장군 받아라~', '이 판 내가 가져감', '벌써 끝?', 'GG 칠래?',
      '생각은 하고 둔 거지?', '응 아니야~', '어? 그거 내 거', '지금 떨고 있니?', '한 수만 물러 줄까?', 'AI가 대신 둬 줄까?', '멍~ 때리는 중?',
      '느려서 잠들 뻔', '이게 바로 실력 차이', '울면 지는 거야', '궁 도망가는 중~', '포 맛 좀 봐라', '궁 털릴 준비 됐지?', '장기 처음 해 봐?',
      '훈수 좀 둘까?', '눈 감고 둬도 이김', '오늘 운세: 패배', '잘 뒀다 인정', '살려 주세요 ㅠㅠ', '한 판 더!',
    ].map((t, i) => ({ id: 'tx' + i, text: t, fx: i >= 25 ? 'pop' : (i % 3 === 0 ? 'laugh' : i % 3 === 1 ? 'shake' : 'wiggle') })) },
  ];
  /* v4.28 대량 추가: 더 얄밉고 열받게 하는 이모트 (새 이펙트: stampede 떼 지어 달리기 · stamp 도장 쾅 · crack 화면 깨짐
   *  · flood 눈물 홍수 · photo 박제 사진 · meter 측정기 · gas 방귀 구름 · spotlight 조명 저격 · clap 느린 박수) */
  const T = (t, i) => ({ id: 'tz' + i, text: t, fx: i % 4 === 0 ? 'laugh' : i % 4 === 1 ? 'shake' : i % 4 === 2 ? 'wiggle' : 'stamp' });
  CATS.push(
    { id: 'taunt2', name: '😈 도발+', hidden: true, list: [
      { id: '🥇', fx: 'crown', say: '금메달은 내 거' }, { id: '🦾', fx: 'pump', say: '팔 근육 보여?' }, { id: '😈', fx: 'fire', say: '악마 모드 ON' },
      { id: '🦅', fx: 'roar', say: '독수리처럼 내리꽂는다' }, { id: '🎮', fx: 'shine', say: '이거 튜토리얼이지?' }, { id: '🥷', fx: 'slash', say: '닌자처럼 썰어 줌' },
      { id: '🕶️', fx: 'shine', say: '선글라스 끼고 둬도 이김' }, { id: '🐐', fx: 'crown', say: '최강은 나야' }, { id: '🧊', fx: 'freeze', say: '차갑게 끝내 주지' },
      { id: '🎤', fx: 'stamp', stamp: '퇴장!', say: '마이크 내려놓는다' }, { id: '🏹', fx: 'slash', say: '조준 완료' }, { id: '💸', fx: 'rain', say: '돈 주고 배워 와' },
      { id: '🪄', fx: 'shine', say: '마법처럼 끝내 줌' }, { id: '🏎️', fx: 'stampede', say: '실력 차이 질주~' }, { id: '🛸', fx: 'spotlight', say: '외계인급 수 들어간다' },
    ] },
    { id: 'mock2', name: '🤡 조롱+', hidden: true, list: [
      { id: '🤭', fx: 'laugh', say: '풉ㅋㅋ' }, { id: '😹', fx: 'laugh', say: '고양이도 웃겠다' }, { id: '🙃', fx: 'spin', say: '거꾸로 둬도 이김' },
      { id: '🐣', fx: 'rain', say: '삐약삐약 초보' }, { id: '🍭', fx: 'wiggle', say: '사탕 줄게 울지 마' }, { id: '🧸', fx: 'pop', say: '곰인형이랑 둬~' },
      { id: '📉', fx: 'drop', say: '실력 하락 중' }, { id: '🐓', fx: 'stampede', say: '닭들도 비웃는다' }, { id: '🐧', fx: 'stampede', say: '펭귄 행진~ 느림보 따라와' },
      { id: '🐑', fx: 'stampede', say: '양떼가 더 잘 둠' }, { id: '🦗', fx: 'stampede', say: '귀뚜라미 소리만 찌르르…' }, { id: '📸', fx: 'photo', say: '박제 완료 📸' },
      { id: '👏', fx: 'clap', say: '짝… 짝… 대단하네~' }, { id: '💨', fx: 'gas', say: '방귀보다 약한 수' }, { id: '🫥', fx: 'shrink', say: '존재감 0' },
      { id: '🥴', fx: 'spin', say: '어질어질~ 수 꼬였지?' }, { id: '🎭', fx: 'wiggle', say: '연기 그만해 ㅋ' }, { id: '🦥', fx: 'slow', say: '나무늘보도 너보다 빠름' },
    ] },
    { id: 'snipe', name: '🎯 저격', hidden: true, list: [
      { id: '🪧', fx: 'stamp', stamp: '하수 인증', say: '인증 완료~' }, { id: '🏷️', fx: 'stamp', stamp: '반값 세일', say: '실력 반값 할인 중' },
      { id: '📛', fx: 'stamp', stamp: '초보', say: '이름표 달아 줄게' }, { id: '🗳️', fx: 'stamp', stamp: '만장일치 패배', say: '투표 결과 나왔다' },
      { id: '🧾', fx: 'stamp', stamp: '계산 끝', say: '영수증 받아 가' }, { id: '📢', fx: 'spotlight', say: '다들 이 수 좀 봐!' }, { id: '🔦', fx: 'spotlight', say: '여기 하수 있어요~' },
      { id: '🧠', fx: 'meter', meter: '두뇌 회전 측정 중…', res: '결과: 꺼져 있음', say: '뇌 켜고 둬' }, { id: '🧮', fx: 'meter', meter: '승률 계산 중…', res: '0.01%', say: '계산 끝 ㅋ' },
      { id: '📏', fx: 'meter', meter: '실력 측정 중…', res: '측정 불가 (너무 작음)', say: '자가 모자라네' }, { id: '🔍', fx: 'meter', meter: '좋은 수 찾는 중…', res: '0개 발견', say: '돋보기로도 안 보임' },
      { id: '🌡️', fx: 'meter', meter: '멘탈 온도 측정…', res: '끓는 중', say: '열받지? ㅋ' }, { id: '🎯', fx: 'point', say: '다음 목표는 너' }, { id: '📷', fx: 'photo', say: '이 장면 평생 소장' },
    ] },
    { id: 'cry', name: '😭 울음', hidden: true, list: [
      { id: '🥺', fx: 'tears', say: '한 번만 봐줘…' }, { id: '😿', fx: 'tears', say: '냥… 슬프다' }, { id: '😢', fx: 'tears', say: '흑흑' },
      { id: '💧', fx: 'flood', say: '눈물바다' }, { id: '🌊', fx: 'flood', say: '울음 홍수 경보!' }, { id: '😩', fx: 'tears', say: '왜 나만…' },
      { id: '🫗', fx: 'flood', say: '멘탈 쏟아짐' }, { id: '🥲', fx: 'tears', say: '웃는 게 웃는 게 아냐' }, { id: '🍜', fx: 'rain', say: '라면 먹고 울래' },
      { id: '🧯', fx: 'shake', say: '멘탈 소화기 어디?' }, { id: '🏳️', fx: 'drop', say: '항복할까…' }, { id: '☔', fx: 'flood', say: '마음에 비가 내려' },
    ] },
    { id: 'rage', name: '😡 분노', hidden: true, list: [
      { id: '🤬', fx: 'fire', say: '삐— 검열됨' }, { id: '💢', fx: 'shake', say: '열받네?' }, { id: '🌋', fx: 'boom', say: '폭발 직전!' },
      { id: '👊', fx: 'crack', say: '화면 깨부순다!' }, { id: '🪓', fx: 'crack', say: '도끼로 쾅!' }, { id: '🥊', fx: 'crack', say: '한 방 먹어라' },
      { id: '🦖', fx: 'roar', say: '크아앙!!' }, { id: '🐂', fx: 'stampede', say: '황소 돌진!' }, { id: '🚨', fx: 'spotlight', say: '하수 경보 발령' },
      { id: '⛈️', fx: 'boom', say: '천둥 벼락!' }, { id: '🪤', fx: 'stamp', stamp: '함정 걸림', say: '걸렸지?' }, { id: '🔨', fx: 'crack', say: '뿅망치 연타!' },
    ] },
    { id: 'text2', name: '💬 문구+', hidden: true, list: [
      '진짜 그게 최선?', '손이 떨리나 봐', '물 좀 마시고 와', '차라리 동전 던져', '오늘 컨디션 안 좋지?', '이건 녹화해야 돼', '친구한테 자랑해야지',
      '눈 뜨고 둔 거 맞지?', '아 귀엽다 ㅋㅋ', '장기 학원 다녀와', '그 수 저작권 등록해', '도망가도 소용없어', '내 기물이 하품한다', '다음 판은 봐줄게~',
    ].map(T) },
  );
  /* v4.62 매운맛: 더 세게 긁는 도발·조롱·분노·저격 (id 는 n번호, 그림은 ic)
   *  새 연출: meteor 운석 · slap 싸대기 · rush 주먹 러시 · laser 눈빛 광선 · ko 링 카운트 · news 뉴스 속보 · wanted 현상수배 · toilet 물 내리기
   *          shout 글자 쾅쾅 · stomp 거대한 발 · ufo 납치 · phone 전화 · fworks 불꽃놀이 · report 성적표 */
  let nn = 0; const N = (ic, fx, say, o) => Object.assign({ id: 'n' + nn++, ic, fx, say }, o || {});
  CATS.push(
    { id: 'taunt3', name: '😈 도발 매운맛', hidden: true, list: [
      N('😈', 'meteor', '젠장, 이 판은 내가 다 부순다!'), N('🦶', 'stomp', '밟히기 전에 꺼져라'), N('👁️', 'laser', '눈 깔아, 이 자식아'), N('🥊', 'rush', '덤벼 봐 인마, 쫄았냐?'),
      N('🎆', 'fworks', '벌써 승리 자축 중이다 ㅋ'), N('📺', 'news', '속보: 상대방, 처참하게 쳐발리는 중'), N('🤠', 'wanted', '도망가 봐야 소용없다', { stamp: '호구 1마리' }), N('🥋', 'ko', '일어나 봐, 못 일어나지?'),
      N('🗯️', 'shout', '쫄리면 뒤로 빠지시든가!'), N('🗯️', 'shout', '야! 이게 네 최선이냐?'), N('🛸', 'ufo', '네 궁은 내가 압수한다'), N('📞', 'phone', '여보세요? 여기 호구 한 분이요', { stamp: '호구 신고 센터' }),
      N('🦍', 'rush', '갈비뼈 순서대로 맞춰 줄까?'), N('☄️', 'meteor', '재앙이 뭔지 보여 주지'), N('🐲', 'laser', '싹 다 태워 버린다'), N('👢', 'stomp', '내 발밑이 네 자리다'),
      N('🗯️', 'shout', '형이라고 불러! 봐줄 수도 있다!'), N('🎬', 'news', '긴급: 실력 차이 너무 커서 경기 중단 검토'), N('👑', 'fworks', '무릎 꿇고 박수나 쳐라'), N('🐯', 'roar', '물어뜯기기 싫으면 기권해!'),
      N('⚔️', 'slash', '한 놈씩 다 썰어 주마'), N('🚜', 'stampede', '싹 다 밀어 버린다!'), N('🧨', 'boom', '3초 준다, 도망쳐라'), N('🫵', 'point', '너 오늘 제대로 걸렸다'),
      N('🥇', 'ko', '열 셀 동안 누워 있어라'), N('🗯️', 'shout', '염병, 이걸 또 이기네!'),
    ] },
    { id: 'mock3', name: '🤡 조롱 매운맛', hidden: true, list: [
      N('🚽', 'toilet', '그 수는 변기에나 버려'), N('📝', 'report', '발로 풀어도 이것보단 낫겠다', { stamp: 'F' }), N('📺', 'news', '속보: 이 수 보고 졸도 도망쳐'), N('🗯️', 'shout', '개허접이네 진짜 ㅋㅋㅋㅋ'),
      N('🤣', 'laugh', '푸하하 미치겠네, 그걸 뒀어?'), N('🤡', 'circus', '오늘의 광대님 입장하십니다~'), N('🖐️', 'slap', '정신 차려! 찰싹!'), N('🐵', 'spin', '원숭이가 발로 둬도 이기겠다'),
      N('🛸', 'ufo', '네 실력은 외계인이 가져갔냐?'), N('📞', 'phone', '장기 기초반 상담 원하신다고요?', { stamp: '왕초보 학원' }), N('🗯️', 'shout', '지랄도 풍년이다 아주!'), N('🐸', 'wiggle', '메롱~ 약올라 뒤집어지지?'),
      N('🧻', 'rain', '울 거면 닦고 울어라 ㅋ'), N('🍼', 'rain', '우쭈쭈 우리 아가 우쪄쪄'), N('📝', 'report', '선생님도 포기하셨다', { stamp: '낙제' }), N('🥔', 'drop', '감자가 둬도 비기겠다'),
      N('🪳', 'stampede', '바퀴벌레도 이 수는 피해 감'), N('🚽', 'toilet', '냄새나는 수 싹 내려 버려~'), N('🫧', 'pop', '실력에 거품이 잔뜩 꼈네'), N('🪫', 'shrink', '머리 배터리 1% 남았냐?'),
      N('🐟', 'slap', '생선으로 맞아야 정신 차리지'), N('💩', 'rain', '와 진짜 똥 같은 수네'), N('🗯️', 'shout', '아이고 배야 ㅋㅋ 사람 살려 ㅋㅋ'), N('🧟', 'slow', '생각이란 걸 하긴 하냐…?'),
      N('🎻', 'dance', '너를 위한 슬픈 연주… 는 개뿔'), N('🧹', 'bye', '빗자루질 당하기 싫으면 가라~'), N('📉', 'news', '속보: 상대 승률 상장 폐지'), N('🐷', 'photo', '꿀꿀 실수 기념사진 찰칵'),
    ] },
    { id: 'rage2', name: '🤬 분노 매운맛', hidden: true, list: [
      N('🤬', 'shout', '아 열받아! 다 엎어 버려!'), N('👊', 'rush', '으아아! 이 빌어먹을 놈!'), N('🌋', 'meteor', '젠장!! 다 터져 버려!!'), N('😡', 'laser', '가만 안 둬, 이 자식!'), N('🖐️', 'slap', '이 뺀질이 같은 놈!'),
      N('👹', 'roar', '크아악! 뚜껑 열린다!!'), N('🗯️', 'shout', '염병할! 이게 말이 되냐!'), N('🦶', 'stomp', '밟아! 밟아! 콱 밟아!'), N('🥵', 'fire', '속에서 천불이 난다, 천불이!'), N('🐗', 'stampede', '비켜! 다 들이받는다!'),
      N('⛈️', 'boom', '벼락이나 맞아라 이놈아!'), N('🗯️', 'shout', '제기랄! 누가 이렇게 두래!'), N('🔨', 'crack', '장기판 부숴 버린다 진짜!'), N('😤', 'pump', '하… 참자, 참아… 못 참아!!'), N('🧨', 'boom', '내 인내심 폭발 3초 전!'),
      N('🗯️', 'shout', '미치고 팔짝 뛰겠네 아주!'), N('🥊', 'ko', '이리 와! 한 대만 맞자!'), N('🐲', 'laser', '다 태워 먹을 줄 알아!'), N('🪓', 'slash', '젠장, 도끼 어디 갔어!'), N('🤯', 'meteor', '뇌가 폭발할 것 같다!'),
      N('📞', 'phone', '거기 119죠? 제 속이 불타요!', { stamp: '분노 상담소' }), N('🗯️', 'shout', '두고 보자! 콱 그냥!'), N('🦂', 'shake', '부들부들… 빌어먹을…'), N('📺', 'news', '속보: 분노 지수 측정기 폭발'),
    ] },
    { id: 'snipe2', name: '🎯 저격 매운맛', hidden: true, list: [
      N('🤠', 'wanted', '죄목: 장기판 위의 민폐', { stamp: '상금 3원' }), N('🤠', 'wanted', '죄목: 어이없는 수 연속 투척', { stamp: '상금 껌 1개' }), N('📝', 'report', '실력 0점 · 허세 100점', { stamp: 'F-' }), N('📝', 'report', '재능: 없음 / 노력: 안 보임', { stamp: '재수강' }),
      N('📺', 'news', '단독: 상대방 두뇌, 여전히 외출 중'), N('📺', 'news', '속보: 궁, 주인 잘못 만나 눈물'), N('🛸', 'ufo', '하수 표본 채집 완료'), N('🔬', 'meter', '아 이건 좀 심한데…', { meter: '뇌세포 세는 중…', res: '2개 (싸우는 중)' }),
      N('🧪', 'meter', '성분이 전부 허세네', { meter: '실력 성분 분석…', res: '허세 99% · 운 1%' }), N('💓', 'meter', '쫄았네 쫄았어 ㅋ', { meter: '심장 박동 재는 중…', res: '분당 240 · 개쫄음' }), N('🪧', 'stamp', '반박 안 받는다', { stamp: '개허접' }), N('🔖', 'stamp', '이마에 붙이고 다녀', { stamp: '호구 1호' }),
      N('📮', 'stamp', '패배 통지서 왔다', { stamp: '패배 확정' }), N('🗑️', 'stamp', '분리수거 해 드림', { stamp: '폐기 대상' }), N('🔦', 'spotlight', '여기 좀 보세요, 이 수를!'), N('📷', 'photo', '흑역사 평생 보관각'),
      N('📞', 'phone', '환불은 안 됩니다, 고객님 실력이라서', { stamp: '실력 환불 센터' }), N('🥊', 'ko', '판정: 상대가 안 됨'), N('🎯', 'point', '저기요, 구멍은 당신이에요'), N('🚽', 'toilet', '네 작전 배수구로 직행'),
    ] },
    { id: 'throw2', name: '🎯 던지기+', hidden: true, list: [
      N('🍉', 'throw', '수박으로 맞아 봤냐?', { splat: '#ff4d5e' }), N('🍝', 'throw', '스파게티 싸대기!', { splat: '#ff9a3a' }), N('🧱', 'throw', '벽돌이다 이 자식아!', { splat: '#c0563a', boom: true }), N('🪑', 'throw', '의자 날아간다!!', { splat: '#a8703a', boom: true }),
      N('🎂', 'throw', '패배 축하 케이크다!', { splat: '#ffd6ea' }), N('🦀', 'throw', '집게 맛 좀 봐라!', { splat: '#ff5a3a' }), N('🐙', 'throw', '얼굴에 문어나 붙여라', { splat: '#c86aff' }), N('🥶', 'throw', '얼음물 샤워나 해!', { splat: '#9fe6ff' }),
      N('🍳', 'throw', '프라이팬으로 깡!!', { splat: '#ffe14a', bonk: true }), N('🧽', 'throw', '그 수 박박 지워 줄게', { splat: '#ffe36b' }), N('🌵', 'throw', '선인장 포옹 선물~', { splat: '#4ac86a' }), N('🥾', 'throw', '냄새나는 장화 받아라!', { splat: '#8a6a3a' }),
      N('🍜', 'throw', '라면 국물 폭격!', { splat: '#ff7a3a' }), N('🪣', 'throw', '똥물 한 바가지!', { splat: '#7a5a1c' }), N('🎹', 'throw', '피아노 통째로 간다!!', { splat: '#ffffff', boom: true }), N('🐔', 'throw', '닭이나 먹고 정신 차려', { splat: '#fff0c0' }),
    ] },
    { id: 'cry2', name: '😭 울음+', hidden: true, list: [
      N('😭', 'shout', '으아앙!! 인생 왜 이래!!'), N('🏳️', 'news', '속보: 우리 궁, 이미 짐 싸는 중'), N('😵', 'ko', '저 좀 눕겠습니다…'), N('🛸', 'ufo', '차라리 날 데려가…'), N('🚽', 'toilet', '내 작전 다 떠내려간다…'),
      N('📞', 'phone', '엄마… 나 또 지고 있어…', { stamp: '엄마' }), N('📝', 'report', '저도 제 점수가 놀랍습니다', { stamp: '빵점' }), N('🌧️', 'flood', '젠장… 눈물이 앞을 가린다'), N('🥀', 'drop', '시들었다… 내 의욕'), N('🧎', 'shake', '제발 한 번만… 싹싹 빈다…'),
    ] },
    { id: 'text3', name: '💬 문구 매운맛', hidden: true, list: [
      '눈은 장식이냐?', '손가락이 뇌보다 빠르네', '젠장, 너무 쉽잖아', '쫄았냐? 쫄았네 ㅋㅋ', '개허접 인정?', '호구 왔는가~', '지랄 말고 둬라', '이 판 던지고 잠이나 자', '염병, 하품 나와', '그것도 수라고 뒀냐?',
      '탈탈 털어 주마', '울어도 안 봐준다', '입만 살았네 아주', '깝치다 골로 간다', '네 졸이 너보다 똑똑해', '돌 던질 준비 됐냐?', '꼴좋다 ㅋㅋㅋㅋ', '빌어먹을 정도로 못 두네', '이길 생각은 버려라', '어디서 배워 먹은 수냐',
      '정신 안 차리지?', '까불지 마라 진짜', '너 오늘 제삿날… 아니 패배날', '한숨이 다 나온다', '머리에 뭐 들었냐, 솜?', '깨갱 해 봐, 깨갱', '콧방귀도 아깝다', '쳐발리는 기분이 어때?', '그냥 기권 눌러 인마', '실력이 없으면 눈치라도',
      '이 정도면 봉사 활동이다', '네 궁이 불쌍하다', '제발 생각 좀 하고 둬!', '운도 실력도 없네 ㅋ', '뻔하다 뻔해~', '겁먹은 거 다 보인다', '아이고~ 똥줄 타시나 봐', '집에 가서 연습하고 와', '열받으면 이겨 보든가', '이걸 지면 내가 성을 간다',
      '넌 이미 졌다', '덤빈 게 실수다', '미련하다 미련해', '어휴, 답답이', '비켜라 허접', '오늘 밥값은 네가 내라',
    ].map((t, i) => ({ id: 'ty' + i, text: t, fx: ['shout', 'laugh', 'shake', 'shout', 'stamp', 'wiggle'][i % 6] })) },
  );
  /* 예전 대사도 더 세게 */
  const HOT = { '😎': '이게 실력이다, 허접아', '😏': '훗… 상대도 안 되네', '💪': '힘의 차이다, 꿇어!', '👑': '왕은 나다, 고개 숙여라', '🏆': '우승은 내 거, 넌 들러리', '🦁': '어흥!! 잡아먹는다!', '🗡️': '베어 버린다, 각오해!', '🤫': '쉿, 넌 이미 끝났어', '✌️': '개꿀~ 너무 쉽네',
    '⏰': '빨리 좀 둬라, 늙어 죽겠다', '🧠': '넌 머리 빌려 와야겠다', '🥱': '하아암~ 노잼이네', '🐌': '굼벵이냐? 답답해 미치겠네', '🐔': '겁쟁이 꼬꼬댁~ 쫄보!', '🗑️': '쓰레기 같은 수네 진짜', '🙈': '못 봐주겠다, 눈 썩는다', '🐒': '원숭이도 비웃겠다', '🤏': '실력이 요만해서 안 보여',
    '💀': '넌 사망각이다 ㅋ', '🐷': '꿀꿀 실수 맛집이네', '🤭': '풉ㅋㅋ 그걸 진짜 뒀어?', '📉': '실력이 바닥을 뚫었네', '🤬': '야 이 삐—삐—삐—!!', '💢': '아오 열받아! 콱!', '🌋': '젠장, 폭발한다!!', '👊': '화면 깨부순다 이 자식!', '🥊': '이 악물어라, 간다!', '🚨': '개허접 경보 발령!', '😈': '악마 모드다, 울 준비해' };
  CATS.forEach(c => { if (['mock', 'taunt', 'taunt2', 'mock2', 'rage'].includes(c.id)) c.list.forEach(e => { if (HOT[e.id]) e.say = HOT[e.id]; }); });
  const BY = new Map(); CATS.forEach(c => c.list.forEach(e => { if (!BY.has(e.id)) { e.cat = c.id; BY.set(e.id, e); } }));
  /* v4.28 묶음: 하나 고르면 그 안에서 랜덤 실행 (같은 것 연속 금지) */
  const ids = (...cs) => [...new Set(cs.flatMap(c => (CATS.find(x => x.id === c) || { list: [] }).list.map(e => e.id)))].filter(id => BY.has(id));
  const GROUPS = [
    { id: 'g-taunt', name: '도발', ic: '😎', pool: ids('taunt', 'taunt2', 'taunt3') },
    { id: 'g-mock', name: '조롱', ic: '🤣', pool: ids('mock', 'mock2', 'mock3') },
    { id: 'g-snipe', name: '저격', ic: '🎯', pool: ids('snipe', 'snipe2') },
    { id: 'g-throw', name: '던지기', ic: '🍅', pool: ids('throw', 'throw2') },
    { id: 'g-rage', name: '분노', ic: '😡', pool: ids('rage', 'rage2').concat(['😡', '😤', '🥵', '🤯']).filter(id => BY.has(id)) },
    { id: 'g-cry', name: '울음', ic: '😭', pool: ids('cry', 'cry2').concat(['😭', '💔', '🥶']).filter(id => BY.has(id)) },
    { id: 'g-react', name: '반응', ic: '😱', pool: ids('react') },
    { id: 'g-text', name: '말로 긁기', ic: '💬', pool: ids('text', 'text2', 'text3') },
    { id: 'g-manner', name: '매너', ic: '🤝', pool: ids('manner') },
  ];
  GROUPS.push({ id: 'g-any', name: '아무거나', ic: '🎲', pool: GROUPS.filter(g => g.id !== 'g-manner').flatMap(g => g.pool) });
  GROUPS.forEach(g => { g.pool = [...new Set(g.pool)]; });
  /* v4.62 한 판에 한 번 나온 이모트는 다시 안 나옴 (상대가 쓴 것도 포함, 그 묶음을 다 쓰면 처음부터) */
  const USED = new WeakMap(), usedOf = () => { const st = MJ.Game.state(); if (!st) return new Set(); if (!USED.has(st)) USED.set(st, new Set()); return USED.get(st); };
  function pickFrom(g) {
    if (!g.pool.length) return null; const U = usedOf(); let P = g.pool.filter(id => !U.has(id));
    if (!P.length) { g.pool.forEach(id => U.delete(id)); P = g.pool; }
    const id = P[Math.floor(Math.random() * P.length)]; U.add(id); return id;
  }
  const SFX = { laugh: 'dance', circus: 'dance', throw: 'move', boom: 'slam', fire: 'skill', crown: 'win', skull: 'lose', tears: 'pass', roar: 'slam',
    slash: 'capture', shake: 'check', freeze: 'skill', confetti: 'firework', rocket: 'skill', dance: 'dance', hearts: 'select',
    stampede: 'move', stamp: 'slam', crack: 'slam', flood: 'pass', photo: 'select', meter: 'skill', gas: 'pass', spotlight: 'check', clap: 'button',
    meteor: 'skill', slap: 'move', rush: 'skill', laser: 'skill', ko: 'check', news: 'check', wanted: 'select', toilet: 'pass', shout: 'slam', stomp: 'move', ufo: 'skill', phone: 'check', fworks: 'firework', report: 'select' };

  /* v4.71 이모트는 10초에 한 번 · 남은 시간을 단추와 창에 보여 줌 */
  const COOL = 10000; let coolT = 0;
  function coolStart() { cool = performance.now() + COOL; clearInterval(coolT); coolT = setInterval(coolShow, 250); coolShow(); }
  function coolShow() {
    const n = Math.max(0, Math.ceil((cool - performance.now()) / 1000)), b = document.querySelector('#scr-game [data-act="emote"]'), p = document.querySelector('#scr-game .emote-panel');
    if (b) { const t = b.querySelector('small'), w = n ? n + '초' : '이모트'; if (t && t.textContent !== w) t.textContent = w; b.classList.toggle('cooling', n > 0); }
    if (p) { p.classList.toggle('cooling', n > 0); let c = p.querySelector('.emo-cool'); if (n && !c) { c = document.createElement('div'); c.className = 'emo-cool'; p.appendChild(c); } if (c) { if (n) c.textContent = `⏳ ${n}초 뒤에 다시 보낼 수 있어요`; else c.remove(); } }
    if (!n) { clearInterval(coolT); coolT = 0; }
  }
  let layer = null, cool = 0, tab = 'mock';
  const rnd = (a, b) => a + Math.random() * (b - a);
  function L() {
    if (layer && layer.isConnected) return layer;
    layer = document.createElement('div'); layer.className = 'emo-layer'; document.body.appendChild(layer); return layer;
  }
  function span(cls, txt, x, y, extra) {
    const d = document.createElement('span'); d.className = cls; if (txt != null) d.textContent = txt;
    d.style.left = x + 'px'; d.style.top = y + 'px'; if (extra) d.setAttribute('style', d.getAttribute('style') + ';' + extra);
    L().appendChild(d); return d;
  }
  const kill = (d, ms) => setTimeout(() => d.remove(), ms);
  const anim = (d, kf, o) => d.animate ? d.animate(kf, o) : null;

  /* 궁 위치(화면 좌표) */
  function kingXY(side) {
    const st = MJ.Game.state(), rd = MJ.Game.rd(), cv = document.querySelector('#gameCanvas');
    if (!st || !rd || !cv) return null;
    const k = MJ.Rules.findKing(st.board, side); if (k < 0) return null;
    const r = cv.getBoundingClientRect(), [x, y] = rd.toXY(k);
    return { x: r.left + x, y: r.top + y, cell: rd.cell() };
  }
  function clampXY(x, y, m) {
    const W = innerWidth, H = innerHeight;
    return [Math.max(m, Math.min(W - m, x)), Math.max(m, Math.min(H - m, y))];
  }

  /* ---------- 패널 ---------- */
  /* v4.28 묶음 패널: 도발·조롱·저격… 하나 누르면 그 묶음에서 랜덤 */
  function panel() {
    const scr = document.querySelector('#scr-game'); if (!scr) return;
    let p = scr.querySelector('.emote-panel');
    if (p) { p.remove(); return; }
    p = document.createElement('div'); p.className = 'emote-panel v3';
    const head = document.createElement('div'); head.className = 'emo-h'; head.innerHTML = '<b>이모트</b><small>묶음을 누르면 그 안에서 랜덤으로 날아가요</small>';
    const grid = document.createElement('div'); grid.className = 'emo-groups';
    GROUPS.forEach(G => {
      const b = document.createElement('button'); b.className = 'emo-gb ' + G.id; b.innerHTML = `<i>${G.ic}</i><b>${G.name}</b><small>${G.pool.length}종</small>`;
      b.onclick = () => {
        const now = performance.now(); if (now < cool) { b.classList.add('wait'); setTimeout(() => b.classList.remove('wait'), 300); return; }
        const id = pickFrom(G); if (!id) return; coolStart();
        b.classList.add('fire'); setTimeout(() => b.classList.remove('fire'), 350);
        send(id); setTimeout(() => p.remove(), 200);
      };
      grid.appendChild(b);
    });
    const more = document.createElement('button'); more.className = 'emo-more'; more.textContent = '📋 목록에서 직접 고르기';
    more.onclick = () => { p.remove(); listPanel(); };
    p.appendChild(head); p.appendChild(grid); p.appendChild(more);
    scr.appendChild(p); coolShow();
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  function listPanel() {
    const scr = document.querySelector('#scr-game'); if (!scr) return;
    let p = scr.querySelector('.emote-panel');
    if (p) { p.remove(); return; }
    p = document.createElement('div'); p.className = 'emote-panel v2';
    const tabs = document.createElement('div'); tabs.className = 'emo-tabs';
    const grid = document.createElement('div'); grid.className = 'emo-grid';
    const fill = () => {
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.id === tab));
      grid.innerHTML = ''; const C = CATS.find(c => c.id === tab) || CATS[0];
      grid.classList.toggle('text', /^text/.test(C.id));
      C.list.forEach(e => {
        const b = document.createElement('button'); b.className = 'emo-b';
        b.textContent = e.text || e.ic || e.id; if (e.say) b.title = e.say;
        b.onclick = () => {
          const now = performance.now(); if (now < cool) { b.classList.add('wait'); setTimeout(() => b.classList.remove('wait'), 300); return; }
          coolStart();
          send(e.id); p.remove();
        };
        grid.appendChild(b);
      });
    };
    CATS.forEach(c => { const b = document.createElement('button'); b.dataset.id = c.id; b.textContent = c.name; b.onclick = () => { tab = c.id; MJ.Audio.sfx('button'); fill(); }; tabs.appendChild(b); });
    p.appendChild(tabs); p.appendChild(grid); fill();
    scr.appendChild(p); coolShow();
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  function send(id) {
    const st = MJ.Game.state(); if (!st) return;
    const me = st.mode === 'local' ? st.turn : (st.mySide || 'cho');
    if (st.mode === 'online') MJ.Net.send({ t: 'emote', e: id });
    show(me, id);
    // AI 대전: AI도 가끔 받아침
    if (st.mode === 'ai' && Math.random() < 0.55) {
      const G = GROUPS[Math.floor(Math.random() * 4)];
      setTimeout(() => { const s2 = MJ.Game.state(); if (s2 && !s2.over) show(MJ.other(me), pickFrom(G)); }, rnd(1400, 2300));
    }
  }

  /* ---------- 보여 주기 ---------- */
  function show(side, id) {
    const raw = BY.get(id); if (!raw) return false;
    const e = raw.ic ? Object.assign({}, raw, { id: raw.ic }) : raw; usedOf().add(id);
    const me = kingXY(side), opp = kingXY(MJ.other(side));
    if (!me) return false;
    const rd = MJ.Game.rd(), mine = side === rd.state.view;
    const big = Math.max(150, Math.min(320, innerWidth * 0.52, innerHeight * 0.3));   // v4.62 화면 폭의 절반까지 크게
    // 내 궁 쪽 → 판 가운데 쪽으로 조금 끌어올려 크게
    let [x, y] = clampXY(me.x, me.y + (mine ? -me.cell * 1.6 : me.cell * 1.6), big * 0.6);
    try { MJ.Audio.sfx(SFX[e.fx] || 'chat'); } catch (er) {}
    entrance(e, x, y, big, mine);
    if (e.text && e.fx === 'shout') ACTS.shout(e, x, y, big, mine, opp || me, me);
    else if (e.text && e.fx === 'stamp' && opp) { stampAt(opp, e.text, big); }
    else if (e.text) textAct(e, x, y, big, mine);   // v4.37 말풍선·네온·현수막·타자기 중 랜덤
    else if (e.fx === 'throw' && opp) {   // v4.31 한 발로 끝내지 않고 3연타 (마지막은 크게)
      throwIt(e, me, opp, big, 0.8, true);
      setTimeout(() => throwIt(e, me, opp, big, 0.9, true), 330);
      setTimeout(() => throwIt(Object.assign({}, e, { boom: e.boom || true }), me, opp, big, 1.35, false), 760);
    }
    else if (ACTS[e.fx]) ACTS[e.fx](e, x, y, big, mine, opp || me, me);   // v4.37 fx 마다 다른 무대
    else if (NEW[e.fx]) { main(e, x, y, big, mine, null); NEW[e.fx](e, x, y, big, mine, opp || me); }
    else main(e, x, y, big, mine, opp);
    if (e.say && !OWN_SAY.has(e.fx)) setTimeout(() => sayLine(x, y + big * 0.62, e.say, mine), 120);
    try { encore(e, x, y, big, mine, opp); } catch (er) {}   // v4.31 2단·3단 연출
    if (mine && MJ.Mascot) try { MJ.Mascot.react('emote', e.text ? '😂' : e.id); } catch (er) {}
    return true;
  }

  /* 큰 이모지 본체 + 이펙트 */
  function main(e, x, y, big, mine, opp) {
    const d = span('emo-big', e.id, x, y, `font-size:${big}px`);
    d.classList.add('fx-' + e.fx);
    kill(d, 4400);
    const ring = span('emo-ring', null, x, y, `width:${big * 1.5}px;height:${big * 1.5}px`); kill(ring, 900);
    const n = { laugh: 14, rain: 16, confetti: 26, hearts: 12, tears: 14, fire: 14, feather: 12, zzz: 6, circus: 20, crown: 16, shine: 12, skull: 8, freeze: 14, boom: 22, roar: 10, dance: 10 }[e.fx] || 8;
    const G = {
      laugh: () => ['ㅋ', 'ㅋ', 'ㅋ', '😂', '🤣'][Math.floor(Math.random() * 5)],
      rain: () => e.id, confetti: () => ['🎉', '✨', '🎊', '⭐'][Math.floor(Math.random() * 4)], hearts: () => '❤️', tears: () => '💧',
      fire: () => '🔥', feather: () => '🪶', zzz: () => 'Z', circus: () => ['🎈', '🎪', '🤹', '🎉', '🤡'][Math.floor(Math.random() * 5)],
      crown: () => ['✨', '⭐', '💰'][Math.floor(Math.random() * 3)], shine: () => '✨', skull: () => ['💀', '👻'][Math.floor(Math.random() * 2)],
      freeze: () => '❄️', boom: () => ['💥', '🔥', '✨'][Math.floor(Math.random() * 3)], roar: () => '💢', dance: () => ['🎵', '🎶'][Math.floor(Math.random() * 2)],
    }[e.fx] || (() => '✨');
    const n2 = MJ.LITE ? n : Math.round(n * 1.6);   // v4.31 더 많이
    for (let i = 0; i < n2; i++) setTimeout(() => particle(e.fx, G(), x, y, big), i * (e.fx === 'zzz' ? 160 : 35) + (i >= n ? 900 : 0));
    if (['shake', 'boom', 'roar', 'skull', 'fire', 'crack'].includes(e.fx)) shakeScreen(e.fx === 'boom' || e.fx === 'roar' ? 18 : 11);
    if (['boom', 'crown', 'shine', 'freeze', 'skull'].includes(e.fx)) flash(e.fx === 'skull' ? 'rgba(0,0,0,.45)' : e.fx === 'freeze' ? 'rgba(160,230,255,.35)' : e.fx === 'crown' ? 'rgba(255,215,80,.35)' : 'rgba(255,255,255,.45)');
    if (['point', 'slash', 'rocket', 'roar'].includes(e.fx) && opp) aimAt(e, x, y, opp, big);
  }
  function particle(fx, ch, x, y, big) {
    const sz = fx === 'laugh' ? rnd(28, 54) : fx === 'zzz' ? rnd(30, 50) : rnd(22, 44);
    const p = span('emo-pt' + (fx === 'laugh' ? ' ko' : ''), ch, x, y, `font-size:${sz}px`);
    let kf;
    if (fx === 'rain' || fx === 'tears' || fx === 'feather') {
      const sx = rnd(-innerWidth * 0.45, innerWidth * 0.45), sy = -y - 60;
      kf = [{ transform: `translate(${sx}px,${sy}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${sx + rnd(-40, 40)}px,${innerHeight - y + 40}px) rotate(${rnd(-200, 200)}deg)`, opacity: 0.9 }];
      anim(p, kf, { duration: rnd(1300, 2100), easing: 'cubic-bezier(.4,0,.8,1)' }); kill(p, 2200); return;
    }
    if (fx === 'fire') { kf = [{ transform: `translate(${rnd(-big * 0.6, big * 0.6)}px,${big * 0.3}px) scale(.6)`, opacity: 1 }, { transform: `translate(${rnd(-big * 0.7, big * 0.7)}px,${-big * rnd(0.8, 1.6)}px) scale(1.3)`, opacity: 0 }]; anim(p, kf, { duration: 1100, easing: 'ease-out' }); kill(p, 1150); return; }
    if (fx === 'zzz') { kf = [{ transform: `translate(${big * 0.3}px,${-big * 0.3}px) scale(.5)`, opacity: 0 }, { transform: `translate(${big * 0.8}px,${-big * 1.2}px) scale(1.4) rotate(-20deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${big * 1.1}px,${-big * 1.6}px) scale(1.6)`, opacity: 0 }]; anim(p, kf, { duration: 1500 }); kill(p, 1550); return; }
    const a = rnd(0, Math.PI * 2), dist = big * rnd(0.8, 1.9);
    kf = [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(1.2) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(${Math.cos(a) * dist * 1.15}px,${Math.sin(a) * dist * 1.15 + 40}px) scale(1)`, opacity: 0 }];
    anim(p, kf, { duration: rnd(900, 1500), easing: 'cubic-bezier(.2,.8,.3,1)' }); kill(p, 1550);
  }
  /* 상대 궁을 가리키거나(🫵) 날아가 때림(🗡️🚀🦁) */
  function aimAt(e, x, y, opp, big) {
    const dx = opp.x - x, dy = opp.y - y, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const ch = e.fx === 'point' ? '👉' : e.fx === 'slash' ? '⚔️' : e.fx === 'rocket' ? '🚀' : '💢';
    const p = span('emo-pt', ch, x, y, `font-size:${big * 0.55}px`);
    const rot = e.fx === 'rocket' ? ang + 45 : e.fx === 'point' ? ang : 0;
    anim(p, [{ transform: `translate(0,0) rotate(${rot}deg) scale(.6)`, opacity: 0 }, { transform: `translate(${dx * 0.85}px,${dy * 0.85}px) rotate(${rot}deg) scale(1.1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 0.8}px,${dy * 0.8}px) rotate(${rot}deg) scale(1.25)`, opacity: 1, offset: 0.75 }, { transform: `translate(${dx * 0.85}px,${dy * 0.85}px) rotate(${rot}deg) scale(1.1)`, opacity: 0 }],
    { duration: 1500, easing: 'ease-out' });
    kill(p, 1550);
    setTimeout(() => { burstAt(opp.x, opp.y, e.fx === 'point' ? '😵' : '💥', big * 0.7); if (e.fx !== 'point') shakeScreen(10); }, 800);
  }
  /* 던지기: 포물선으로 날아가 상대 궁에 철퍼덕 */
  function throwIt(e, me, opp, big, k, quiet) {
    k = k || 1;
    const [sx, sy] = clampXY(me.x, me.y, 40);
    const dx = opp.x - sx, dy = opp.y - sy, lift = -Math.max(140, Math.abs(dy) * 0.45);
    const p = span('emo-pt throw', e.id, sx, sy, `font-size:${big * 0.62 * k}px`);
    const T = 820;
    anim(p, [
      { transform: 'translate(0,0) rotate(0deg) scale(.7)' },
      { transform: `translate(${dx * 0.5}px,${dy * 0.5 + lift}px) rotate(540deg) scale(1.35)`, offset: 0.5 },
      { transform: `translate(${dx}px,${dy}px) rotate(1080deg) scale(1)` },
    ], { duration: T, easing: 'cubic-bezier(.35,0,.65,1)' });
    setTimeout(() => {
      p.remove();
      try { MJ.Audio.sfx(e.boom ? 'slam' : 'capture'); } catch (er) {}
      splat(opp.x + (quiet ? rnd(-20, 20) : 0), opp.y + (quiet ? rnd(-16, 16) : 0), e.splat || '#fff', big * k, e.id);
      if (e.boom) { burstAt(opp.x, opp.y, '💥', big * 1.1); flash('rgba(255,200,120,.5)'); }
      if (e.bonk) burstAt(opp.x, opp.y - big * 0.4, '💫', big * 0.6);
      shakeScreen(e.boom ? 16 : 9);
      const [tx, ty] = clampXY(opp.x, opp.y + (opp.y < innerHeight / 2 ? big * 0.75 : -big * 0.75), 90);
      if (e.say && !quiet) sayLine(tx, ty, e.say, false, true);
      if (!quiet) { dizzy(opp, big); comic(opp.x, opp.y - big * 0.55, pick(['철퍼덕!!', '명중!!', '정통으로!', '퍽퍽퍽!']), big, '#ff3b3b'); }
    }, T);
  }
  function splat(x, y, col, big, ch) {
    const s = span('emo-splat', null, x, y, `--c:${col};width:${big * 1.35}px;height:${big * 1.35}px`); kill(s, 4000);
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, Math.PI * 2), r = big * rnd(0.5, 1.1);
      const dpl = span('emo-drop', null, x, y, `--c:${col};width:${rnd(10, 22)}px;height:${rnd(10, 22)}px`);
      anim(dpl, [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 60}px) scale(.8)`, opacity: 0 }], { duration: 1800, easing: 'ease-out' });
      kill(dpl, 1850);
    }
    const stuck = span('emo-pt', ch, x, y, `font-size:${big * 0.55}px`);
    anim(stuck, [{ transform: 'scale(1.6,0.5)', opacity: 1 }, { transform: 'scale(1.1,0.9) translateY(10px)', opacity: 1, offset: 0.5 }, { transform: 'scale(1,1) translateY(40px)', opacity: 0 }], { duration: 1900, easing: 'ease-in' });
    kill(stuck, 1950);
  }
  function burstAt(x, y, ch, sz) {
    if (ch === '💥') { GLOW.spark(x, y, { n: 46, sp: sz * 5, cols: HOTC, size: 13 }); GLOW.shock(x, y, '#ffb347', sz * 1.5); }
    const b = span('emo-pt', ch, x, y, `font-size:${sz}px`);
    anim(b, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 1, offset: 0.4 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 700, easing: 'ease-out' });
    kill(b, 750);
  }
  function textSticker(x, y, text, mine, fx) {
    const d = span('emo-txt' + (mine ? ' me' : ' opp'), text, x, y);
    d.classList.add('fx-' + fx);
    kill(d, 4400);
    if (fx === 'laugh') for (let i = 0; i < 12; i++) setTimeout(() => particle('laugh', 'ㅋ', x, y, 120), i * 40);
    if (fx === 'shake') shakeScreen(7);
  }
  function sayLine(x, y, text, mine, hit) {
    const fs = Math.max(20, Math.min(40, innerWidth * 0.84 / Math.max(6, [...text].length))), w = Math.min(innerWidth * 0.94, [...text].length * fs + 40);   // v4.62 글자 수에 맞춰 최대한 크게
    const [cx, cy] = [Math.max(w / 2 + 4, Math.min(innerWidth - w / 2 - 4, x)), clampXY(x, y, 60)[1]];
    const d = span('emo-say' + (hit ? ' hit' : '') + (mine ? ' me' : ''), text, cx, cy, `font-size:${fs}px`); kill(d, 3700);
  }
  function flash(col) { const f = span('emo-flash', null, 0, 0, `background:${col}`); kill(f, 500); }
  function shakeScreen(px) {
    const el = document.querySelector('#scr-game .board-wrap'); if (!el || !el.animate) return;
    if (px >= 14) try { if (MJ.Store.get().settings.vibrate && navigator.vibrate) navigator.vibrate(Math.min(70, px * 3)); } catch (e) {}
    const k = []; for (let i = 0; i < 8; i++) k.push({ transform: `translate(${rnd(-px, px)}px,${rnd(-px, px)}px)` }); k.push({ transform: 'translate(0,0)' });
    el.animate(k, { duration: 420, easing: 'linear' });
  }


  /* ---------- v4.31 더 길고 강렬하게: 만화 효과음 글자 · 집중선 · 상대 궁 직격 · 어질어질 별 ---------- */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const WORDS = {
    laugh: ['ㅋㅋㅋ폭발!', '빵 터짐!', '배꼽 실종!'], circus: ['짜잔~!', '서커스 개장!'], wiggle: ['메~롱!', '약오르지~'], spin: ['빙글빙글~', '어지럽지?'],
    point: ['너!!', '딱 걸렸어!'], zzz: ['쿨쿨…', '드르렁~'], slow: ['느릿느릿…'], feather: ['꼬꼬댁!'], rain: ['쏴아아~', '우수수!'], drop: ['툭!', '쿵…'],
    melt: ['스르륵…'], shrink: ['쪼그라듦!'], skull: ['꽥!', '사망!'], shine: ['반짝!', '번쩍!'], pump: ['우쭐!', '근육 쾅!'], fire: ['활활!!', '불타올라!'],
    crown: ['왕 등극!', '무릎 꿇어라!'], roar: ['크아앙!!', '어흥!!'], slash: ['서걱!!', '베었다!'], bye: ['안녕~ 잘 가~'], dance: ['룰루~♪', '신난다!'],
    rocket: ['슈우웅!!', '발사!!'], shake: ['덜덜덜!', '부들부들!'], tears: ['흑흑…', '엉엉!'], boom: ['콰쾅!!', '대폭발!!'], pop: ['뿅!', '앗!'],
    freeze: ['꽁꽁!', '얼음!'], confetti: ['축하축하!', '빵빠레!'], hearts: ['두근!', '사랑해~'], stampede: ['두두두두!!', '우르르!'], stamp: ['쾅!!', '찍혔다!'],
    crack: ['와장창!!', '빠직!!'], flood: ['풍덩!!', '첨벙!'], photo: ['찰칵!', '박제!'], meter: ['삐빅!', '측정 완료!'], gas: ['뿌웅~', '부왁!'],
    spotlight: ['주목!!', '여기 봐!'], clap: ['짝… 짝…', '대~단해~'],
  };
  const BONK = new Set(['mock', 'mock2', 'mock3', 'taunt', 'taunt2', 'taunt3', 'snipe', 'snipe2', 'rage', 'rage2', 'text', 'text2', 'text3']);
  const OWN_SAY = new Set(['throw', 'shout', 'news', 'wanted', 'phone', 'report']);
  function comic(x, y, text, big, col) {   // 만화 효과음 글자 (기울어져 튀어나왔다 사라짐)
    const n = [...text].length, fs = Math.max(30, Math.min(big * 0.4, innerWidth * 0.86 / n)), [cx, cy] = clampXY(x, y, Math.min(innerWidth / 2, n * fs * 0.5 + 8));
    const d = span('emo-comic', text, cx, clampXY(x, y, 70)[1], `font-size:${fs}px;--cc:${col || '#ffe14a'};rotate:${rnd(-14, 14)}deg`);
    kill(d, 1500);
  }
  function burstLines(x, y, big, col) {   // 이모지 뒤 만화 집중선 (짧게, 반투명)
    if (MJ.LITE) return;
    const d = span('emo-burst', null, x, y, `width:${big * 2.6}px;height:${big * 2.6}px;--bc:${col || 'rgba(255,255,255,.55)'}`); kill(d, 900);
  }
  function dizzy(opp, big) {   // 상대 궁 위에 빙글빙글 도는 별 (궁 위쪽에 띄워 기물을 가리지 않음)
    if (!opp) return;
    const cy = opp.y - (opp.cell || 40) * 0.95;
    ['💫', '⭐', '✨', '💫'].forEach((ch, i) => {
      const d = span('emo-pt emo-orbit', ch, opp.x, cy, `font-size:${Math.max(18, big * 0.17)}px;--r:${(opp.cell || 40) * 0.55}px;animation-delay:${-i * 0.22}s`);
      kill(d, 2600);
    });
  }
  function bonk(e, x, y, opp, big, mine) {   // 이모지 분신이 상대 궁으로 날아가 '퍽!'
    const ch = e.text ? '💢' : e.id;
    const dx = opp.x - x, dy = opp.y - y;
    const p = span('emo-pt', ch, x, y, `font-size:${big * 0.6}px`);
    anim(p, [{ transform: 'translate(0,0) scale(.8) rotate(0deg)', opacity: 0 }, { transform: 'translate(0,-20px) scale(1.25) rotate(-15deg)', opacity: 1, offset: 0.25 },
      { transform: `translate(${dx}px,${dy}px) scale(1.05) rotate(20deg)`, opacity: 1, offset: 0.62 },
      { transform: `translate(${dx * 0.92}px,${dy * 0.92 - 50}px) scale(.9) rotate(-200deg)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.5,0,.6,1)' });
    kill(p, 1150);
    setTimeout(() => {
      try { MJ.Audio.sfx('slam'); } catch (er) {}
      burstAt(opp.x, opp.y, '💥', big * 0.8); shakeScreen(14); flash('rgba(255,255,255,.28)');
      comic(opp.x, opp.y - big * 0.6, pick(['퍽!!', '빡!!', '뿅!!', '딱!!', '쾅!!']), big, '#ff5a5a');
      dizzy(opp, big);
      const [tx, ty] = clampXY(opp.x, opp.y + (opp.y < innerHeight / 2 ? big * 0.8 : -big * 0.8), 80);
      setTimeout(() => sayLine(tx, ty, pick(['아야!', '으악!', '억!', '눈앞이 핑글~', '반칙이야!']), !mine, true), 250);
    }, 680);
  }
  function encore(e, x, y, big, mine, opp) {
    const fx = e.fx;
    // 1단: 시작과 함께 집중선 + 효과음 글자
    if (!ACTS[fx]) burstLines(x, y, big, mine ? 'rgba(255,220,120,.5)' : 'rgba(150,200,255,.5)');
    if (fx !== 'throw' && !ACTS[fx] && !e.text) setTimeout(() => comic(x + rnd(-big * 0.5, big * 0.5), y - big * 0.75, pick(WORDS[fx] || ['뿅!', '두둥!']), big), 180);
    if (fx === 'throw') return;   // 던지기는 3연타로 따로 처리
    // 2단 (v4.37): 조롱·도발 계열은 마무리 공격 4종 중 랜덤 · 스스로 궁을 노리는 연출이면 생략
    const selfHit = ACT_HITS.has(fx) || ['stamp', 'crack', 'photo', 'meter', 'gas', 'spotlight', 'stampede'].includes(fx);
    if (opp && BONK.has(e.cat) && !selfHit) { const f = pick(Object.keys(FINISH)); setTimeout(() => FINISH[f](e, x, y, opp, big, mine), e.text ? 1700 : 2100); }
  }

  /* ---------- v4.28 새 이펙트 ---------- */
  function stampAt(opp, text, big) {
    const d = span('emo-stamp', text, opp.x, opp.y, `font-size:${Math.max(26, big * 0.26)}px`);
    anim(d, [{ transform: 'scale(3.2) rotate(-28deg)', opacity: 0 }, { transform: 'scale(.92) rotate(-12deg)', opacity: 1, offset: 0.22 }, { transform: 'scale(1) rotate(-12deg)', opacity: 1, offset: 0.85 }, { transform: 'scale(1.05) rotate(-12deg)', opacity: 0 }], { duration: 2400, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
    kill(d, 2450);
    setTimeout(() => { shakeScreen(10); try { MJ.Audio.sfx('slam'); } catch (er) {} for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28), r = big * rnd(0.3, 0.7); const dp = span('emo-drop', null, opp.x, opp.y, `--c:#e0142a;width:${rnd(6, 14)}px;height:${rnd(6, 14)}px`);
      anim(dp, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`, opacity: 0 }], { duration: 700, easing: 'ease-out' }); kill(dp, 720); } }, 500);
  }
  const NEW = {
    stampede(e, x, y, big) {   // 화면을 가로질러 떼 지어 달림
      const dir = Math.random() < 0.5 ? 1 : -1, n = MJ.LITE ? 6 : 10, W = innerWidth;
      for (let i = 0; i < n; i++) setTimeout(() => {
        const yy = innerHeight * rnd(0.2, 0.8), sz = rnd(big * 0.28, big * 0.45), d = span('emo-pt', e.id, dir > 0 ? -60 : W + 60, yy, `font-size:${sz}px`);
        if (dir < 0) d.style.scale = '-1 1';
        anim(d, [{ transform: 'translate(0,0)' }, { transform: `translate(${dir * (W + 120) * 0.5}px,-${sz * 0.4}px)`, offset: 0.5 }, { transform: `translate(${dir * (W + 120)}px,0)` }], { duration: rnd(1300, 1900), easing: 'linear' });
        anim(d, [{ translate: '-50% -50%' }, { translate: '-50% -80%' }], { duration: 180, iterations: 10, direction: 'alternate' });
        kill(d, 2000);
      }, i * 110);
    },
    stamp(e, x, y, big, mine, opp) { stampAt(opp, e.stamp || e.say || '쾅', big); },
    crack(e, x, y, big, mine, opp) {   // 화면 유리 깨짐 (잠깐)
      setTimeout(() => {
        const s = 220, d = span('emo-crack', null, opp.x, opp.y, `width:${s * 2}px;height:${s * 2}px`);
        let path = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd(-0.2, 0.2); let px = s, py = s; path += `M${s} ${s}`; for (let j = 1; j <= 4; j++) { px = s + Math.cos(a + rnd(-0.25, 0.25)) * s * j / 4; py = s + Math.sin(a + rnd(-0.25, 0.25)) * s * j / 4; path += ` L${px.toFixed(0)} ${py.toFixed(0)}`; } }
        for (let r = 1; r <= 2; r++) { path += ` M${s + s * 0.3 * r} ${s}`; for (let i = 1; i <= 9; i++) { const a = i / 9 * 6.28; path += ` L${(s + Math.cos(a) * s * 0.3 * r).toFixed(0)} ${(s + Math.sin(a) * s * 0.3 * r).toFixed(0)}`; } }
        d.innerHTML = `<svg viewBox="0 0 ${s * 2} ${s * 2}"><path d="${path}" /></svg>`;
        anim(d, [{ opacity: 1, transform: 'scale(.85)' }, { opacity: 1, transform: 'scale(1)', offset: 0.1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
        kill(d, 1750); flash('rgba(255,255,255,.55)'); shakeScreen(18); burstAt(opp.x, opp.y, '💥', big * 0.8);
        try { MJ.Audio.sfx('slam'); } catch (er) {}
      }, 450);
    },
    flood(e) {   // 아래에서 눈물 물이 차오름
      const d = span('emo-flood', null, 0, 0); kill(d, 2600);
      for (let i = 0; i < (MJ.LITE ? 8 : 14); i++) setTimeout(() => particle('tears', '💧', innerWidth * rnd(0.1, 0.9), innerHeight * 0.3, 120), i * 80);
    },
    photo(e, x, y, big, mine, opp) {   // 찰칵! 상대 궁을 사진 틀에 박제
      setTimeout(() => {
        flash('rgba(255,255,255,.85)'); try { MJ.Audio.sfx('select'); } catch (er) {}
        const w = Math.max(120, big * 0.95), d = span('emo-photo', null, opp.x, opp.y, `width:${w}px;height:${w * 1.15}px`);
        d.innerHTML = '<i></i><b>박제 완료</b>';
        anim(d, [{ transform: 'scale(1.6) rotate(0deg)', opacity: 0 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1, offset: 0.18 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1, offset: 0.85 }, { transform: 'scale(.9) rotate(-10deg) translateY(30px)', opacity: 0 }], { duration: 2600, easing: 'ease-out', fill: 'forwards' });
        kill(d, 2650);
      }, 350);
    },
    meter(e, x, y, big, mine, opp) {   // 측정기: 막대가 차오르다 결과 발표
      const [cx, cy] = clampXY(opp.x, opp.y + (opp.y < innerHeight / 2 ? big * 0.7 : -big * 0.7), 120);
      const d = span('emo-meter', null, cx, cy); d.innerHTML = `<small>${e.meter || '측정 중…'}</small><span><i></i></span><b></b>`;
      const bar = d.querySelector('i'), res = d.querySelector('b');
      anim(bar, [{ width: '0%' }, { width: '92%', offset: 0.6 }, { width: '3%' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(() => { res.textContent = e.res || '결과: 0'; d.classList.add('done'); shakeScreen(6); try { MJ.Audio.sfx('lose'); } catch (er) {} }, 1500);
      anim(d, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 3300, fill: 'forwards' });
      kill(d, 3350);
    },
    gas(e, x, y, big, mine, opp) {   // 방귀 구름이 상대 궁을 덮침
      for (let i = 0; i < (MJ.LITE ? 6 : 10); i++) setTimeout(() => {
        const c = span('emo-gas', null, opp.x + rnd(-big * 0.5, big * 0.5), opp.y + rnd(-big * 0.3, big * 0.3), `width:${rnd(big * 0.5, big * 0.9)}px;height:${rnd(big * 0.4, big * 0.7)}px`);
        anim(c, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.85, offset: 0.3 }, { transform: 'scale(1.4) translateY(-30px)', opacity: 0 }], { duration: 1800, easing: 'ease-out' }); kill(c, 1850);
      }, i * 90);
      setTimeout(() => burstAt(opp.x, opp.y - big * 0.4, '🤢', big * 0.6), 500);
    },
    spotlight(e, x, y, big, mine, opp) {   // 화면을 어둡게 하고 상대 궁만 조명
      const d = span('emo-spot', null, 0, 0, `--x:${opp.x}px;--y:${opp.y}px;--r:${Math.max(70, big * 0.6)}px`);
      anim(d, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1900, fill: 'forwards' }); kill(d, 1950);
      setTimeout(() => burstAt(opp.x, opp.y - big * 0.55, '👇', big * 0.55), 250);
    },
    clap(e, x, y, big) {   // 느린 박수
      for (let i = 0; i < 5; i++) setTimeout(() => { burstAt(x + rnd(-big * 0.6, big * 0.6), y + rnd(-big * 0.5, big * 0.2), '👏', big * 0.45); try { MJ.Audio.sfx('button'); } catch (er) {} }, 300 + i * 380);
    },
  };


  /* =========================================================
   * v4.37 이모트 무대 개편 — fx 마다 완전히 다른 연출(입장·움직임·배경·마무리)
   *  예전: 모두 '가운데 큰 이모지 + 사방 파티클 + 궁 퍽' 으로 비슷했음
   * ========================================================= */
  const W0 = () => innerWidth, H0 = () => innerHeight;
  const em = (ch, x, y, sz, cls, extra) => span('emo-pt' + (cls ? ' ' + cls : ''), ch, x, y, `font-size:${sz}px;${extra || ''}`);
  const ov = (cls, extra, ms) => { const d = span('emo-ov ' + cls, null, 0, 0, extra || ''); kill(d, ms || 4000); return d; };
  const COLS = ['#ff4d9a', '#ffb43a', '#ffe14a', '#5ce0a0', '#4dc3ff', '#a77bff', '#ff6b6b'];
  function hopTo(d, pts, dur, ease) { return anim(d, pts.map((p, i) => Object.assign({ transform: p }, { offset: i / (pts.length - 1) })), { duration: dur, easing: ease || 'ease-in-out', fill: 'forwards' }); }
  function gravity(ch, x, y, vx, vy, sz, dur, cls, col) {   // 위로 튀었다가 떨어짐
    const d = em(ch, x, y, sz, cls, col ? `color:${col}` : '');
    const k = []; for (let i = 0; i <= 10; i++) { const t = i / 10; k.push({ transform: `translate(${vx * t}px,${vy * t + 900 * t * t}px) rotate(${vx * t * 0.8}deg)`, opacity: t > 0.85 ? (1 - t) / 0.15 : 1 }); }
    anim(d, k, { duration: dur, easing: 'linear', fill: 'forwards' }); kill(d, dur + 40); return d;
  }
  function popIn(d, dur, hold) {
    return anim(d, [{ transform: 'scale(0) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.25) rotate(8deg)', opacity: 1, offset: 0.08 }, { transform: 'scale(1) rotate(0)', opacity: 1, offset: 0.14 },
      { transform: 'scale(1)', opacity: 1, offset: hold || 0.85 }, { transform: 'scale(.4) rotate(20deg)', opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' });
  }
  function confettiAt(x, y, n, spread, up) {
    for (let i = 0; i < n; i++) {
      const c = span('emo-cf', null, x, y, `background:${pick(COLS)};width:${rnd(6, 12)}px;height:${rnd(10, 18)}px`);
      const vx = rnd(-spread, spread), vy = -rnd(up * 0.6, up), dur = rnd(1400, 2200);
      const k = []; for (let j = 0; j <= 10; j++) { const t = j / 10; k.push({ transform: `translate(${vx * t}px,${vy * t + 700 * t * t}px) rotate(${720 * t * (vx > 0 ? 1 : -1)}deg) rotateX(${900 * t}deg)`, opacity: t > 0.8 ? (1 - t) / 0.2 : 1 }); }
      anim(c, k, { duration: dur, easing: 'linear', fill: 'forwards' }); kill(c, dur + 40);
    }
  }
  function rings(x, y, n, col, size) {
    for (let i = 0; i < n; i++) setTimeout(() => { const r = span('emo-ring', null, x, y, `width:${size}px;height:${size}px;border-color:${col};box-shadow:0 0 24px ${col}`); kill(r, 900); }, i * 160);
  }
  const ACTS = {
    laugh(e, x, y, big) {   // 바닥 데굴데굴 + 팝콘처럼 튀는 ㅋ + 화면 가로 ㅋ 파도
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 3600);
      const k = []; for (let i = 0; i <= 12; i++) k.push({ transform: `translate(${Math.sin(i * 1.3) * big * 0.35}px,${-Math.abs(Math.sin(i * 1.6)) * big * 0.35}px) rotate(${(i % 2 ? 1 : -1) * 28}deg)`, offset: i / 12 });
      k[0].opacity = 0; k[1].opacity = 1; k[12].opacity = 0; anim(d, k, { duration: 3500, easing: 'ease-in-out', fill: 'forwards' });
      for (let i = 0; i < (MJ.LITE ? 10 : 18); i++) setTimeout(() => gravity(pick(['ㅋ', 'ㅋ', 'ㅎ', '😂']), x + rnd(-30, 30), y, rnd(-260, 260), -rnd(500, 820), rnd(28, 52), rnd(1500, 2000), 'ko', pick(COLS)), 200 + i * 90);
      const W = W0(), n = 7; for (let i = 0; i < n; i++) { const c = em('ㅋ', W * (i + 0.5) / n, H0() * 0.2, Math.min(70, W / 8), 'ko', `color:${COLS[i % COLS.length]}`);
        anim(c, [{ transform: 'translateY(40px) scale(0)', opacity: 0 }, { transform: 'translateY(-30px) scale(1.2)', opacity: 1, offset: 0.25 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: 0.5 }, { transform: 'translateY(-20px) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translateY(0) scale(.6)', opacity: 0 }], { duration: 1900, delay: 600 + i * 90, easing: 'ease-in-out', fill: 'both' }); kill(c, 2700 + i * 90); }
    },
    circus(e, x, y, big) {   // 빨간 줄무늬 막이 열리고 저글링 + 풍선
      const L1 = ov('emo-curtain l', '', 3200), R1 = ov('emo-curtain r', '', 3200);
      anim(L1, [{ transform: 'translateX(0)' }, { transform: 'translateX(0)', offset: 0.15 }, { transform: 'translateX(-100%)', offset: 0.4 }, { transform: 'translateX(-100%)' }], { duration: 3200, easing: 'ease-in-out', fill: 'forwards' });
      anim(R1, [{ transform: 'translateX(0)' }, { transform: 'translateX(0)', offset: 0.15 }, { transform: 'translateX(100%)', offset: 0.4 }, { transform: 'translateX(100%)' }], { duration: 3200, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(() => {
        const d = em(e.id, x, y, big * 0.9, 'emo-shadow'); popIn(d, 2600); kill(d, 2650);
        ['🔴', '🟡', '🔵'].forEach((b, i) => { const o = em(b, x, y - big * 0.55, big * 0.22, 'emo-juggle', `--jr:${big * 0.45}px;animation-delay:${-i * 0.33}s`); kill(o, 2400); });
        for (let i = 0; i < 9; i++) { const bx = rnd(0.05, 0.95) * W0(), b = em(pick(['🎈', '🎈', '🎉', '⭐']), bx, H0() + 40, rnd(34, 56));
          anim(b, [{ transform: 'translate(0,0)' }, { transform: `translate(${rnd(-40, 40)}px,${-H0() * 0.55}px) rotate(${rnd(-15, 15)}deg)`, offset: 0.5 }, { transform: `translate(${rnd(-40, 40)}px,${-H0() - 80}px)` }], { duration: rnd(2400, 3200), delay: i * 120, easing: 'ease-in', fill: 'both' }); kill(b, 3600); }
      }, 500);
    },
    wiggle(e, x, y, big) {   // 젤리처럼 출렁 → 화면 가장자리에서 빼꼼빼꼼
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 1700);
      anim(d, [{ transform: 'scale(0)' }, { transform: 'scale(1.3,.7)', offset: 0.15 }, { transform: 'scale(.8,1.25)', offset: 0.3 }, { transform: 'scale(1.15,.9)', offset: 0.45 }, { transform: 'scale(.95,1.08)', offset: 0.6 }, { transform: 'scale(1)', offset: 0.8 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: 1650, fill: 'forwards' });
      const W = W0(), H = H0(), sz = big * 0.75;
      [[-sz * 0.15, H * 0.35, 90, 'translateX(-100%)', 'translateX(0)'], [W + sz * 0.15, H * 0.55, -90, 'translateX(100%)', 'translateX(0)'], [W * 0.5, H + sz * 0.15, 0, 'translateY(100%)', 'translateY(0)']].forEach(([px, py, rot, a, b], i) => setTimeout(() => {
        const p = em(e.id, px, py, sz, '', `rotate:${rot}deg`);
        anim(p, [{ transform: a }, { transform: b, offset: 0.25 }, { transform: b + ' rotate(-12deg)', offset: 0.45 }, { transform: b + ' rotate(12deg)', offset: 0.65 }, { transform: a }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }); kill(p, 1150);
        const [tx, ty] = clampXY(px, py, 90); const t = span('emo-say', pick(['메롱~', '약오르지?', '빼꼼!', '여기야~']), tx + (i === 0 ? 60 : i === 1 ? -60 : 0), ty - (i === 2 ? 90 : 50)); kill(t, 1000);
      }, 1500 + i * 700));
    },
    spin(e, x, y, big, mine, opp) {   // 회오리가 되어 상대 궁 둘레를 소용돌이치며 감쌈
      const d = em(e.id, x, y, big * 0.7, 'emo-shadow'); kill(d, 3000);
      const k = [], N = 24; for (let i = 0; i <= N; i++) { const t = i / N, a = t * Math.PI * 5, r = (1 - t) * big * 1.1 + big * 0.25 * t, tx = (opp.x - x) * Math.min(1, t * 1.6), ty = (opp.y - y) * Math.min(1, t * 1.6);
        k.push({ transform: `translate(${tx + Math.cos(a) * r * Math.min(1, t * 3)}px,${ty + Math.sin(a) * r * 0.6 * Math.min(1, t * 3)}px) rotate(${t * 1800}deg) scale(${1 - t * 0.5})`, opacity: t > 0.92 ? 0 : 1 }); }
      anim(d, k, { duration: 2900, easing: 'ease-in-out', fill: 'forwards' });
      for (let i = 0; i < 6; i++) setTimeout(() => { const s = em('🌀', opp.x + rnd(-30, 30), opp.y + rnd(-20, 20), rnd(40, 80)); anim(s, [{ transform: 'scale(.2) rotate(0)', opacity: 0.9 }, { transform: 'scale(1.6) rotate(-540deg)', opacity: 0 }], { duration: 900, fill: 'forwards' }); kill(s, 950); }, 1300 + i * 180);
      setTimeout(() => dizzy(opp, big), 2600);
    },
    point(e, x, y, big, mine, opp) {   // 화면 밖에서 거대 손가락 + 조준경이 궁에 '삐빅' 고정
      const fromL = opp.x > W0() / 2, sx = fromL ? -big : W0() + big, ang = fromL ? 0 : 180;
      const f = em('👉', sx, opp.y, big * 1.2, 'emo-shadow', `rotate:${ang}deg`); kill(f, 3300);
      anim(f, [{ transform: 'translateX(0)' }, { transform: `translateX(${(opp.x - sx) * 0.72}px)`, offset: 0.3 }, { transform: `translateX(${(opp.x - sx) * 0.68}px)`, offset: 0.4 }, { transform: `translateX(${(opp.x - sx) * 0.72}px)`, offset: 0.5 }, { transform: `translateX(${(opp.x - sx) * 0.72}px)`, offset: 0.85 }, { transform: 'translateX(0)' }], { duration: 3200, easing: 'ease-in-out', fill: 'forwards' });
      const a = span('emo-aim', null, opp.x, opp.y, `width:${big * 2.4}px;height:${big * 2.4}px`); kill(a, 2600);
      anim(a, [{ transform: 'scale(1.6) rotate(0)', opacity: 0 }, { transform: 'scale(.45) rotate(180deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(.5) rotate(180deg)', opacity: 1, offset: 0.48 }, { transform: 'scale(.45) rotate(180deg)', opacity: 1, offset: 0.56 }, { transform: 'scale(.45) rotate(180deg)', opacity: 1, offset: 0.9 }, { transform: 'scale(.3)', opacity: 0 }], { duration: 2600, easing: 'ease-out', fill: 'forwards' });
      setTimeout(() => { comic(opp.x, opp.y - big * 0.7, '딱 걸렸어!', big, '#ff4d4d'); try { MJ.Audio.sfx('check'); } catch (er) {} }, 1100);
    },
    zzz(e, x, y, big) {   // 밤이 되고 콧방울이 부풀다 '펑'
      const n = ov('emo-night', '', 3800); anim(n, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3800, fill: 'forwards' });
      const m = em('🌙', W0() * 0.8, H0() * 0.14, 64); anim(m, [{ transform: 'translateY(-40px) rotate(-20deg)', opacity: 0 }, { transform: 'translateY(0) rotate(0)', opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3700, fill: 'forwards' }); kill(m, 3750);
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 3700);
      anim(d, [{ transform: 'scale(0)' }, { transform: 'scale(1) rotate(-8deg)', offset: 0.1 }, { transform: 'scale(1) rotate(8deg)', offset: 0.35 }, { transform: 'scale(1) rotate(-8deg)', offset: 0.6 }, { transform: 'scale(1) rotate(8deg)', offset: 0.85 }, { transform: 'scale(0)', opacity: 0 }], { duration: 3600, easing: 'ease-in-out', fill: 'forwards' });
      for (let i = 0; i < 3; i++) setTimeout(() => { const b = span('emo-bub', null, x + big * 0.35, y + big * 0.05, `width:${big * 0.5}px;height:${big * 0.5}px`);
        anim(b, [{ transform: 'scale(.1)' }, { transform: `scale(${0.8 + i * 0.35})`, offset: 0.85 }, { transform: `scale(${1 + i * 0.4})`, opacity: 0 }], { duration: 900, easing: 'ease-in', fill: 'forwards' }); kill(b, 920);
        setTimeout(() => comic(x + big * 0.45, y - big * 0.1, i === 2 ? '펑!' : '뽀옹~', big * 0.7, '#bfe6ff'), 880); }, 400 + i * 1000);
      for (let i = 0; i < 6; i++) setTimeout(() => particle('zzz', 'Z', x, y, big), 300 + i * 450);
    },
    slow(e, x, y, big) {   // 바닥을 아주 느리게 기어가며 끈적한 자국
      const W = W0(), yy = H0() * 0.72, d = em(e.id, -big * 0.3, yy, big * 0.6, 'emo-shadow', 'scale:-1 1'); kill(d, 3900);
      d.style.left = '-80px'; anim(d, [{ left: '-80px' }, { left: W * 0.55 + 'px' }], { duration: 3800, easing: 'linear', fill: 'forwards' });
      for (let i = 0; i < 14; i++) setTimeout(() => { const s = span('emo-drop', null, -80 + (W * 0.55 + 80) * i / 14, yy + big * 0.22, `--c:rgba(180,255,160,.7);width:${rnd(10, 18)}px;height:6px`); anim(s, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 2000, fill: 'forwards' }); kill(s, 2050); }, i * 270);
      const t = em('⏳', W * 0.5, H0() * 0.3, 70); anim(t, [{ transform: 'rotate(0)', opacity: 0 }, { transform: 'rotate(180deg)', opacity: 1, offset: 0.3 }, { transform: 'rotate(180deg)', offset: 0.55 }, { transform: 'rotate(360deg)', opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3600, fill: 'forwards' }); kill(t, 3650);
      setTimeout(() => comic(W * 0.5, H0() * 0.42, '느 릿 느 릿 …', big, '#b8ff9a'), 900);
    },
    feather(e, x, y, big) {   // 파닥파닥 뛰며 깃털이 지그재그로 + 알이 톡 → 병아리
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 2600);
      const k = []; for (let i = 0; i <= 8; i++) k.push({ transform: `translateY(${i % 2 ? -big * 0.35 : 0}px) scale(${i % 2 ? '1.05,.95' : '.95,1.05'})`, offset: i / 8 }); k[8].opacity = 0; anim(d, k, { duration: 2500, fill: 'forwards' });
      for (let i = 0; i < 12; i++) setTimeout(() => { const f = em('🪶', x + rnd(-big, big), y - big * 0.4, rnd(26, 40));
        const kk = []; for (let j = 0; j <= 8; j++) kk.push({ transform: `translate(${Math.sin(j * 1.2) * 40}px,${j * 40}px) rotate(${Math.sin(j * 1.2) * 50}deg)`, opacity: j === 8 ? 0 : 1 }); anim(f, kk, { duration: 2200, easing: 'linear', fill: 'forwards' }); kill(f, 2250); }, i * 110);
      setTimeout(() => { const g = em('🥚', x, y - big, big * 0.45); anim(g, [{ transform: 'translateY(-200px)' }, { transform: `translateY(${big * 0.9}px)`, offset: 0.5 }, { transform: `translateY(${big * 0.7}px)`, offset: 0.65 }, { transform: `translateY(${big * 0.9}px)` }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
        setTimeout(() => { g.textContent = '🐣'; comic(x, y, '삐약!', big * 0.8, '#ffe14a'); }, 900); kill(g, 2200); }, 1800);
    },
    rain(e, x, y, big, mine, opp) {   // 상대 궁 머리 위에만 먹구름 → 그 자리에만 쏟아짐
      const c = em('☁️', opp.x, opp.y - big * 0.9, big * 0.9, 'emo-shadow'); kill(c, 3500);
      anim(c, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.12 }, { transform: 'scale(1) translateX(-6px)', offset: 0.4 }, { transform: 'scale(1) translateX(6px)', offset: 0.7 }, { transform: 'scale(1.2)', opacity: 0 }], { duration: 3400, fill: 'forwards' });
      for (let i = 0; i < (MJ.LITE ? 10 : 18); i++) setTimeout(() => { const r = em(e.id, opp.x + rnd(-big * 0.4, big * 0.4), opp.y - big * 0.7, rnd(22, 36));
        anim(r, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${big * 0.75}px) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: 0.85 }, { transform: `translateY(${big * 0.8}px) scale(1.4,.4)`, opacity: 0 }], { duration: 700, easing: 'ease-in', fill: 'forwards' }); kill(r, 720); }, 400 + i * 120);
      setTimeout(() => { const z = em('⚡', opp.x + 10, opp.y - big * 0.4, big * 0.5); anim(z, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }); kill(z, 520); flash('rgba(200,220,255,.4)'); }, 1700);
      setTimeout(() => { const p = span('emo-puddle', null, opp.x, opp.y + (opp.cell || 40) * 0.6, `width:${big}px;height:${big * 0.25}px`); kill(p, 1800); }, 800);
    },
    drop(e, x, y, big) {   // 하늘에서 휘파람 소리와 함께 '쿵' + 통통 3번
      const d = em(e.id, x, -big, big * 0.85, 'emo-shadow'); kill(d, 3000);
      const dy = y + big; anim(d, [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${dy}px) rotate(360deg) scale(1.3,.7)`, offset: 0.3 }, { transform: `translateY(${dy - 120}px) scale(.9,1.1)`, offset: 0.42 }, { transform: `translateY(${dy}px) scale(1.2,.8)`, offset: 0.54 },
        { transform: `translateY(${dy - 50}px)`, offset: 0.63 }, { transform: `translateY(${dy}px) scale(1.1,.9)`, offset: 0.72 }, { transform: `translateY(${dy}px)`, offset: 0.9 }, { transform: `translateY(${dy + 40}px)`, opacity: 0 }], { duration: 2900, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => { shakeScreen(14); comic(x, y + big * 0.6, '쿵!!', big, '#ffd27a'); for (let i = 0; i < 6; i++) { const p = em('💨', x + (i < 3 ? -1 : 1) * rnd(20, 60), y + big * 0.3, rnd(28, 44)); anim(p, [{ transform: 'translateX(0) scale(.4)', opacity: 1 }, { transform: `translateX(${(i < 3 ? -1 : 1) * 90}px) scale(1.2)`, opacity: 0 }], { duration: 800, fill: 'forwards' }); kill(p, 820); } }, 870);
    },
    melt(e, x, y, big) {   // 주르륵 녹아내리고 웅덩이 + 김
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 3600);
      anim(d, [{ transform: 'scale(0)' }, { transform: 'scale(1)', offset: 0.1 }, { transform: 'scale(1)', offset: 0.3, filter: 'none' }, { transform: `translateY(${big * 0.35}px) scale(1.5,.35)`, offset: 0.85 }, { transform: `translateY(${big * 0.42}px) scale(1.8,.1)`, opacity: 0 }], { duration: 3500, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => { const p = span('emo-puddle', null, x, y + big * 0.45, `width:${big * 1.5}px;height:${big * 0.3}px;--pc:rgba(255,210,90,.75)`); kill(p, 2400); }, 1600);
      for (let i = 0; i < 8; i++) setTimeout(() => { const s = span('emo-drop', null, x + rnd(-big * 0.4, big * 0.4), y + big * 0.2, `--c:#ffd34d;width:10px;height:16px`); anim(s, [{ transform: 'translateY(0)' }, { transform: `translateY(${big * 0.6}px)`, opacity: 0 }], { duration: 700, easing: 'ease-in', fill: 'forwards' }); kill(s, 720); }, 1000 + i * 180);
      for (let i = 0; i < 5; i++) setTimeout(() => { const s = em('♨️', x + rnd(-big * 0.5, big * 0.5), y + big * 0.3, 30); anim(s, [{ transform: 'translateY(0)', opacity: 0.8 }, { transform: 'translateY(-90px)', opacity: 0 }], { duration: 1200, fill: 'forwards' }); kill(s, 1220); }, 1800 + i * 250);
    },
    shrink(e, x, y, big) {   // 쪼그라들고 돋보기로 확대해 봐도 요만큼
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 3600);
      anim(d, [{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: 0.1 }, { transform: 'scale(1)', offset: 0.2 }, { transform: 'scale(.12)', offset: 0.45 }, { transform: 'scale(.12)', offset: 0.9 }, { transform: 'scale(0)', opacity: 0 }], { duration: 3500, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(() => { const m = em('🔍', x + big, y + big * 0.4, big * 0.8, 'emo-shadow'); anim(m, [{ transform: 'translate(0,0)', opacity: 0 }, { transform: `translate(${-big * 0.85}px,${-big * 0.35}px)`, opacity: 1, offset: 0.4 }, { transform: `translate(${-big * 0.95}px,${-big * 0.3}px)`, offset: 0.6 }, { transform: `translate(${-big * 0.85}px,${-big * 0.35}px)`, opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2000, fill: 'forwards' }); kill(m, 2050);
        comic(x, y - big * 0.5, '요만큼…?', big * 0.8, '#9fe0ff'); }, 1500);
    },
    skull(e, x, y, big, mine, opp) {   // 보랏빛 어둠 + 유령 셋이 상대 궁 둘레를 맴돌고 비석 솟음
      const n = ov('emo-night purple', '', 3600); anim(n, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 3600, fill: 'forwards' });
      const d = em(e.id, x, y, big * 0.9, 'emo-glow-p'); popIn(d, 1500); kill(d, 1550);
      for (let i = 0; i < 3; i++) { const g = em('👻', opp.x, opp.y, big * 0.42); const k = []; for (let j = 0; j <= 16; j++) { const a = j / 16 * Math.PI * 2 * 1.5 + i * 2.1, r = big * 0.75; k.push({ transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r * 0.55 - Math.abs(Math.sin(j)) * 12}px) scale(${Math.cos(a) > 0 ? 1.05 : 0.85}) rotate(${Math.sin(j) * 12}deg)`, opacity: j === 0 || j === 16 ? 0 : 0.85 }); }
        anim(g, k, { duration: 3000, delay: 400 + i * 150, easing: 'linear', fill: 'both' }); kill(g, 3600 + i * 150); }
      setTimeout(() => { const t = em('🪦', opp.x, opp.y + (opp.cell || 40) * 0.2, big * 0.55, 'emo-shadow'); anim(t, [{ transform: 'translateY(40px) scaleY(0)', opacity: 0 }, { transform: 'translateY(0) scaleY(1.15)', opacity: 1, offset: 0.2 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2000, fill: 'forwards' }); kill(t, 2050);
        comic(opp.x, opp.y - big * 0.8, 'R.I.P…', big * 0.8, '#c9a2ff'); }, 1500);
    },
    shine(e, x, y, big) {   // 화면을 가로지르는 빛줄기 + 네 귀퉁이 반짝
      const s = ov('emo-sweep', '', 1400); anim(s, [{ transform: 'translateX(-120%) skewX(-20deg)' }, { transform: 'translateX(120%) skewX(-20deg)' }], { duration: 1100, delay: 300, easing: 'ease-in-out', fill: 'both' });
      const d = em(e.id, x, y, big, 'emo-glow-y'); popIn(d, 3200); kill(d, 3250);
      [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1.3]].forEach(([a, b], i) => setTimeout(() => { const t = span('emo-twinkle', null, x + a * big * 0.6, y + b * big * 0.55, `width:${big * 0.5}px;height:${big * 0.5}px`); kill(t, 800); }, 500 + i * 260));
      setTimeout(() => rings(x, y, 2, 'rgba(255,230,120,.9)', big * 1.6), 900);
    },
    pump(e, x, y, big) {   // 심장처럼 쿵쾅 커지고 기합 고리 + 아령
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 3500);
      anim(d, [{ transform: 'scale(0)' }, { transform: 'scale(1)', offset: 0.08 }, { transform: 'scale(1.35)', offset: 0.18 }, { transform: 'scale(1)', offset: 0.28 }, { transform: 'scale(1.5)', offset: 0.4 }, { transform: 'scale(1)', offset: 0.5 }, { transform: 'scale(1.75)', offset: 0.62 }, { transform: 'scale(1.1)', offset: 0.75 }, { transform: 'scale(1.1)', offset: 0.9 }, { transform: 'scale(0)', opacity: 0 }], { duration: 3400, fill: 'forwards' });
      [600, 1000, 1450].forEach((t, i) => setTimeout(() => { rings(x, y, 1, ['#ffb43a', '#ff6b6b', '#ff4d9a'][i], big * (1.3 + i * 0.4)); shakeScreen(4 + i * 4); }, t));
      setTimeout(() => { ['🏋️', '💪', '🏋️'].forEach((c, i) => { const p = em(c, x + (i - 1) * big * 0.9, y + big * 0.6, big * 0.4); anim(p, [{ transform: 'translateY(30px) scale(0)' }, { transform: 'translateY(-20px) scale(1.2)', offset: 0.3 }, { transform: 'translateY(0) scale(1)', offset: 0.6 }, { transform: 'translateY(-10px)', opacity: 0 }], { duration: 1300, delay: i * 120, fill: 'both' }); kill(p, 1500); }); }, 1500);
    },
    fire(e, x, y, big) {   // 화면 아래 전체에서 불길이 솟고 열기
      const h = ov('emo-heat', '', 3200); anim(h, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 3200, fill: 'forwards' });
      const W = W0(), n = Math.round(W / 45); for (let i = 0; i < n; i++) { const f = em('🔥', W * (i + 0.5) / n, H0() + 20, rnd(50, 90));
        anim(f, [{ transform: 'translateY(0) scale(.5)' }, { transform: `translateY(${-rnd(60, 160)}px) scale(1.2)`, offset: 0.3 }, { transform: `translateY(${-rnd(40, 120)}px) scale(1)`, offset: 0.6 }, { transform: `translateY(${-rnd(80, 180)}px) scale(1.1)`, offset: 0.8 }, { transform: 'translateY(40px) scale(.6)' }], { duration: 2800, delay: i * 30, easing: 'ease-in-out', fill: 'both' }); kill(f, 2900 + i * 30); }
      const d = em(e.id, x, y, big, 'emo-glow-r'); popIn(d, 3000); kill(d, 3050);
      for (let i = 0; i < 12; i++) setTimeout(() => particle('fire', '🔥', x, y, big), 300 + i * 120);
    },
    crown(e, x, y, big, mine, opp, me) {   // 왕관이 내 궁 머리 위로 내려와 착! + 빛살 회전 + 금화 비
      const tg = me || { x, y, cell: 40 };
      const r = span('emo-rays', null, tg.x, tg.y, `width:${big * 3}px;height:${big * 3}px`); kill(r, 3200);
      const c = em(e.id, tg.x, -big, big * 0.8, 'emo-glow-y'); kill(c, 3200);
      const ty = tg.y - (tg.cell || 40) * 0.9 + big;
      anim(c, [{ transform: 'translateY(0) rotate(-20deg)' }, { transform: `translateY(${ty}px) rotate(10deg)`, offset: 0.3 }, { transform: `translateY(${ty - 30}px) rotate(-5deg)`, offset: 0.38 }, { transform: `translateY(${ty}px) rotate(0)`, offset: 0.45 }, { transform: `translateY(${ty}px)`, offset: 0.9 }, { transform: `translateY(${ty - 60}px)`, opacity: 0 }], { duration: 3100, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => { comic(tg.x, tg.y - big * 0.9, '등극!!', big, '#ffd34d'); flash('rgba(255,215,80,.35)'); }, 950);
      for (let i = 0; i < 16; i++) setTimeout(() => gravity(pick(['🪙', '💰', '✨']), W0() * rnd(0.1, 0.9), -30, rnd(-40, 40), rnd(0, 60), rnd(26, 40), 1700), 900 + i * 90);
    },
    roar(e, x, y, big, mine, opp) {   // 화면 밖으로 튀어나올 듯 거대해지며 충격파
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 2200);
      anim(d, [{ transform: 'scale(.3)' }, { transform: 'scale(.9)', offset: 0.2 }, { transform: 'scale(.8)', offset: 0.35 }, { transform: 'scale(3.6)', opacity: 0.9, offset: 0.7 }, { transform: 'scale(5)', opacity: 0 }], { duration: 2100, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' });
      setTimeout(() => { rings(x, y, 4, 'rgba(255,90,60,.9)', big * 1.4); shakeScreen(22); flash('rgba(255,80,40,.3)'); comic(W0() / 2, H0() * 0.3, pick(WORDS.roar), big * 1.3, '#ff6b3b'); }, 800);
      if (opp) setTimeout(() => { for (let i = 0; i < 5; i++) { const p = em('💢', opp.x + rnd(-60, 60), opp.y + rnd(-50, 30), rnd(30, 50)); popIn(p, 900); kill(p, 950); } }, 1200);
    },
    slash(e, x, y, big, mine, opp) {   // 순식간에 가로질러 달리고 상대 궁에 X자 베기 3번
      const d = em(e.id, -big, y, big * 0.7, 'emo-shadow'); kill(d, 900);
      anim(d, [{ transform: 'translateX(0)' }, { transform: `translateX(${W0() + big * 2}px)` }], { duration: 600, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
      [[-35, 0], [35, 300], [0, 600]].forEach(([a, t], i) => setTimeout(() => { const s = span('emo-slash', null, opp.x, opp.y, `width:${big * 2.2}px;rotate:${a + 90 * (i === 2)}deg`);
        anim(s, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.3 }, { transform: 'scaleX(1) scaleY(.2)', opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }); kill(s, 540);
        shakeScreen(9); try { MJ.Audio.sfx('capture'); } catch (er) {} }, 500 + t));
      setTimeout(() => { flash('rgba(255,255,255,.5)'); comic(opp.x, opp.y - big * 0.7, '서걱!!', big, '#e8f4ff'); }, 1200);
    },
    bye(e, x, y, big) {   // 손 흔들다 풍선 다발 잡고 둥실둥실 날아감
      const d = em(e.id, x, y, big * 0.8, 'emo-shadow'); kill(d, 3800);
      const b = em('🎈', x, y - big * 0.75, big * 0.55); kill(b, 3800);
      const k = (dy0) => [{ transform: `translate(0,${dy0}px) rotate(0)` }, { transform: `translate(0,${dy0}px) rotate(-14deg)`, offset: 0.12 }, { transform: `translate(0,${dy0}px) rotate(14deg)`, offset: 0.22 }, { transform: `translate(0,${dy0}px) rotate(-14deg)`, offset: 0.32 },
        { transform: `translate(30px,${dy0 - 120}px) rotate(8deg)`, offset: 0.55 }, { transform: `translate(-30px,${dy0 - 320}px) rotate(-8deg)`, offset: 0.78 }, { transform: `translate(20px,${dy0 - H0()}px)`, opacity: 0 }];
      anim(d, k(0), { duration: 3700, easing: 'ease-in-out', fill: 'forwards' }); anim(b, [{ transform: 'scale(0)', opacity: 0 }].concat(k(0).slice(3)), { duration: 3700, easing: 'ease-in-out', fill: 'forwards' });
      for (let i = 0; i < 5; i++) setTimeout(() => { const h = em('👋', x + rnd(-big * 1.2, big * 1.2), y + rnd(-big * 0.3, big * 0.8), rnd(36, 56)); popIn(h, 1200); kill(h, 1250); }, 200 + i * 200);
      setTimeout(() => comic(x, y - big * 0.3, '안녕~~', big * 0.9, '#9fe0ff'), 1500);
    },
    dance(e, x, y, big) {   // 미러볼이 내려오고 색 조명이 휙휙 + 춤
      const disco = ov('emo-disco', '', 3800); anim(disco, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3800, fill: 'forwards' });
      const ball = em('🪩', W0() / 2, -60, 70, 'emo-shadow'); anim(ball, [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${H0() * 0.12 + 60}px) rotate(90deg)`, offset: 0.2 }, { transform: `translateY(${H0() * 0.12 + 60}px) rotate(720deg)`, offset: 0.85 }, { transform: 'translateY(0)' }], { duration: 3800, fill: 'forwards' }); kill(ball, 3850);
      const d = em(e.id, x, y, big, 'emo-shadow'); kill(d, 3600);
      const k = []; for (let i = 0; i <= 14; i++) k.push({ transform: `translate(${[0, -30, 0, 30][i % 4]}px,${i % 2 ? -big * 0.2 : 0}px) rotate(${[0, -15, 0, 15][i % 4]}deg)`, offset: i / 14 }); k[0].opacity = 0; k[1].opacity = 1; k[14].opacity = 0; anim(d, k, { duration: 3500, fill: 'forwards' });
      for (let i = 0; i < 14; i++) setTimeout(() => particle('dance', pick(['🎵', '🎶', '✨']), x, y, big), 300 + i * 200);
    },
    rocket(e, x, y, big, mine, opp) {   // 연기 꼬리를 남기며 휘어서 상대 궁에 꽝 → 불꽃놀이
      const sx = x, sy = H0() + 40, dx = opp.x - sx, dy = opp.y - sy, cx = dx * 0.2 + (opp.x > W0() / 2 ? -1 : 1) * W0() * 0.35;
      const d = em(e.id, sx, sy, big * 0.6, 'emo-shadow'); kill(d, 1300);
      const k = [], N = 12, ang0 = []; for (let i = 0; i <= N; i++) { const t = i / N, bx = 2 * (1 - t) * t * cx + t * t * dx, by = t * t * dy + 2 * (1 - t) * t * (dy * 0.2), tx = 2 * (1 - t) * cx + 2 * t * (dx - cx), tyy = 2 * t * dy + 2 * (1 - 2 * t) * (dy * 0.2); const ang = Math.atan2(tyy, tx) * 180 / Math.PI + 45; ang0.push([bx, by]); k.push({ transform: `translate(${bx}px,${by}px) rotate(${ang}deg)` }); }
      anim(d, k, { duration: 1200, easing: 'ease-in', fill: 'forwards' });
      ang0.forEach(([bx, by], i) => setTimeout(() => { const p = em('💨', sx + bx, sy + by, rnd(26, 40)); anim(p, [{ transform: 'scale(.5)', opacity: 0.9 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 900, fill: 'forwards' }); kill(p, 920); }, i * 100));
      setTimeout(() => { shakeScreen(16); flash('rgba(255,220,150,.5)'); burstAt(opp.x, opp.y, '💥', big * 0.9); confettiAt(opp.x, opp.y, MJ.LITE ? 14 : 30, 320, 520); comic(opp.x, opp.y - big * 0.7, '명중!!', big, '#ffb43a'); }, 1220);
    },
    shake(e, x, y, big) {   // 잔상 두 개와 함께 덜덜덜 + 식은땀
      ['emo-ghost', 'emo-ghost2', ''].forEach((c, i) => { const d = em(e.id, x + (i - 1) * 8, y, big, c + ' emo-shk'); kill(d, 3000); anim(d, [{ opacity: 0 }, { opacity: i === 2 ? 1 : 0.35, offset: 0.08 }, { opacity: i === 2 ? 1 : 0.35, offset: 0.9 }, { opacity: 0 }], { duration: 3000, fill: 'forwards' }); });
      for (let i = 0; i < 10; i++) setTimeout(() => gravity('💦', x + rnd(-big * 0.4, big * 0.4), y - big * 0.3, rnd(-200, 200), -rnd(200, 400), rnd(22, 34), 1200), 200 + i * 200);
      for (let i = 0; i < 4; i++) setTimeout(() => shakeScreen(6), 300 + i * 600);
    },
    tears(e, x, y, big) {   // 양쪽으로 분수처럼 눈물 + 웅덩이가 점점 커짐
      const d = em(e.id, x, y, big, 'emo-shadow'); popIn(d, 3500); kill(d, 3550);
      for (let i = 0; i < (MJ.LITE ? 16 : 30); i++) setTimeout(() => gravity('💧', x + (i % 2 ? 1 : -1) * big * 0.22, y - big * 0.05, (i % 2 ? 1 : -1) * rnd(120, 260), -rnd(300, 480), rnd(20, 32), 1300), 300 + i * 80);
      setTimeout(() => { const p = span('emo-puddle', null, x, y + big * 0.75, `width:${big * 2}px;height:${big * 0.35}px;--pc:rgba(110,190,255,.7)`); anim(p, [{ transform: 'scale(.2)' }, { transform: 'scale(1)', offset: 0.7 }, { transform: 'scale(1.1)', opacity: 0 }], { duration: 2800, fill: 'forwards' }); kill(p, 2850); }, 600);
      setTimeout(() => comic(x, y - big * 0.7, pick(['엉엉엉!', '흐어엉~']), big, '#7fc8ff'), 700);
    },
    boom(e, x, y, big, mine, opp) {   // 3·2·1 초읽기 → 대폭발 + 버섯구름
      const tg = opp || { x, y };
      ['3', '2', '1'].forEach((n, i) => setTimeout(() => { const c = span('emo-count', n, tg.x, tg.y - big * 0.2); anim(c, [{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.3 }, { transform: 'scale(.8)', opacity: 0 }], { duration: 480, fill: 'forwards' }); kill(c, 500); try { MJ.Audio.sfx('button'); } catch (er) {} }, i * 450));
      setTimeout(() => { flash('rgba(255,240,200,.75)'); shakeScreen(24); const b = em('💥', tg.x, tg.y, big * 1.4); anim(b, [{ transform: 'scale(.2)' }, { transform: 'scale(1.6)', offset: 0.3 }, { transform: 'scale(2.2)', opacity: 0 }], { duration: 900, fill: 'forwards' }); kill(b, 920);
        const m = em('☁️', tg.x, tg.y, big * 0.9); anim(m, [{ transform: 'translateY(0) scale(.3)', opacity: 0.9 }, { transform: `translateY(${-big * 1.2}px) scale(1.8)`, opacity: 0.8, offset: 0.6 }, { transform: `translateY(${-big * 1.6}px) scale(2.2)`, opacity: 0 }], { duration: 1800, fill: 'forwards' }); kill(m, 1850);
        for (let i = 0; i < 14; i++) gravity(pick(['🪨', '✨', '🔥']), tg.x, tg.y, rnd(-300, 300), -rnd(300, 600), rnd(20, 34), 1400);
        comic(tg.x, tg.y - big * 0.9, '콰과광!!', big * 1.2, '#ff7a1f'); }, 1350);
    },
    pop(e, x, y, big) {   // 뽁뽁이 방울이 차례로 '뽁'
      const d = em(e.id, x, y, big, 'emo-shadow'); popIn(d, 3200); kill(d, 3250);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = big * 0.85, bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r * 0.8;
        const b = span('emo-bub', null, bx, by, `width:${big * 0.32}px;height:${big * 0.32}px`); anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1)', offset: 0.2 }, { transform: 'scale(1)', offset: 0.8 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 1200 + i * 180, fill: 'forwards' }); kill(b, 1250 + i * 180);
        setTimeout(() => { const t = span('emo-pop', pick(['뽁!', '뿅!', '톡!']), bx, by); kill(t, 600); }, 1000 + i * 180); }
    },
    freeze(e, x, y, big) {   // 가장자리부터 성에 + 얼음 상자에 갇혔다가 쩍!
      const f = ov('emo-frost', '', 3600); anim(f, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 3600, fill: 'forwards' });
      const d = em(e.id, x, y, big * 0.85); kill(d, 3300); popIn(d, 3300, 0.9);
      const c = span('emo-ice', null, x, y, `width:${big * 1.15}px;height:${big * 1.15}px`); kill(c, 3300);
      anim(c, [{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.2 }, { transform: 'scale(1)', opacity: 1, offset: 0.78 }, { transform: 'scale(1.3) rotate(8deg)', opacity: 0 }], { duration: 3300, fill: 'forwards' });
      for (let i = 0; i < 16; i++) setTimeout(() => { const s = em('❄️', rnd(0, W0()), -30, rnd(20, 36)); anim(s, [{ transform: 'translateY(0) rotate(0)' }, { transform: `translate(${rnd(-60, 60)}px,${H0() * 0.7}px) rotate(360deg)`, opacity: 0 }], { duration: 2400, fill: 'forwards' }); kill(s, 2450); }, i * 120);
      setTimeout(() => { comic(x, y - big * 0.7, '쩍!!', big, '#bfefff'); shakeScreen(8); for (let i = 0; i < 8; i++) gravity('🧊', x, y, rnd(-220, 220), -rnd(200, 420), rnd(18, 28), 1100); }, 2550);
    },
    confetti(e, x, y, big) {   // 양쪽 아래 모서리에서 폭죽 펑펑
      const d = em(e.id, x, y, big, 'emo-shadow'); popIn(d, 3200); kill(d, 3250);
      [[0.04, 1], [0.96, -1]].forEach(([fx, s], k) => [0, 700, 1400].forEach(t => setTimeout(() => {
        const px = W0() * fx, py = H0() - 30, pp = em('🎉', px, py, 54, '', `scale:${s} 1`); anim(pp, [{ transform: 'scale(.6)' }, { transform: 'scale(1.3)', offset: 0.2 }, { transform: 'scale(1)' }], { duration: 400, fill: 'forwards' }); kill(pp, 500);
        for (let i = 0; i < (MJ.LITE ? 12 : 24); i++) { const c = span('emo-cf', null, px, py, `background:${pick(COLS)};width:${rnd(6, 12)}px;height:${rnd(10, 18)}px`); const vx = s * rnd(80, 360), vy = -rnd(500, 900), dur = rnd(1500, 2200);
          const kk = []; for (let j = 0; j <= 10; j++) { const u = j / 10; kk.push({ transform: `translate(${vx * u}px,${vy * u + 900 * u * u}px) rotate(${720 * u}deg) rotateX(${900 * u}deg)`, opacity: u > 0.85 ? 0 : 1 }); } anim(c, kk, { duration: dur, easing: 'linear', fill: 'forwards' }); kill(c, dur + 40); }
        try { MJ.Audio.sfx('firework'); } catch (er) {}
      }, t + k * 200)));
    },
    hearts(e, x, y, big, mine, opp, me) {   // 큰 하트가 콩닥콩닥 → 작은 하트들이 궁 둘레를 빙글
      const d = em(e.id, x, y, big, 'emo-glow-pk'); kill(d, 2000);
      anim(d, [{ transform: 'scale(0)' }, { transform: 'scale(1)', offset: 0.1 }, { transform: 'scale(1.3)', offset: 0.2 }, { transform: 'scale(1)', offset: 0.3 }, { transform: 'scale(1.3)', offset: 0.4 }, { transform: 'scale(1)', offset: 0.5 }, { transform: 'scale(1.6)', offset: 0.75 }, { transform: 'scale(2)', opacity: 0 }], { duration: 1950, fill: 'forwards' });
      const tg = me || { x, y, cell: 40 };
      setTimeout(() => { for (let i = 0; i < 8; i++) { const h = em(pick(['💗', '💖', '💕', '💞']), tg.x, tg.y, rnd(26, 38)); const k = []; for (let j = 0; j <= 16; j++) { const a = j / 16 * Math.PI * 2 + i / 8 * Math.PI * 2, r = (tg.cell || 40) * (0.9 + 0.2 * Math.sin(j)); k.push({ transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r * 0.6 - j * 3}px) scale(${1 + 0.2 * Math.sin(j * 2)})`, opacity: j > 13 ? 0 : 1 }); } anim(h, k, { duration: 2200, easing: 'linear', fill: 'forwards' }); kill(h, 2250); } }, 1500);
      for (let i = 0; i < 10; i++) setTimeout(() => { const b = em(pick(['💗', '💖', '🎈']), rnd(0.1, 0.9) * W0(), H0() + 30, rnd(30, 48)); anim(b, [{ transform: 'translate(0,0)' }, { transform: `translate(${rnd(-50, 50)}px,${-H0() * 0.5}px) rotate(${rnd(-20, 20)}deg)`, offset: 0.5 }, { transform: `translate(${rnd(-50, 50)}px,${-H0() - 60}px)` }], { duration: 3000, easing: 'ease-in', fill: 'forwards' }); kill(b, 3050); }, i * 150);
    },
  };
  ACTS.circus2 = ACTS.circus;
  const ACT_HITS = new Set(['spin', 'point', 'rain', 'skull', 'roar', 'slash', 'rocket', 'boom', 'crown', 'hearts', 'meteor', 'slap', 'rush', 'laser', 'ko', 'wanted', 'toilet', 'stomp', 'ufo', 'report', 'news', 'phone', 'fworks']);   // 스스로 궁을 노리는 연출 → 마무리 공격 생략

  /* 문구 이모트: 4가지 모양 중 랜덤 (말풍선 · 네온 간판 · 비행기 현수막 · 타자기) */
  function textAct(e, x, y, big, mine) {
    const kind = pick(['bubble', 'neon', 'banner', 'type']);
    if (kind === 'banner') {
      const W = W0(), yy = H0() * rnd(0.18, 0.32), dir = mine ? 1 : -1;
      const d = span('emo-banner' + (mine ? ' me' : ''), null, dir > 0 ? -40 : W + 40, yy); d.innerHTML = `<b>${dir > 0 ? '' : '✈️'}</b><span>${e.text}</span><b>${dir > 0 ? '✈️' : ''}</b>`;
      if (dir < 0) d.querySelectorAll('b')[0].style.transform = 'scaleX(-1)';
      anim(d, [{ transform: `translateX(${dir > 0 ? '-100%' : '0'})` }, { transform: `translateX(${dir > 0 ? W * 0.5 : -W * 0.5}px)`, offset: 0.4 }, { transform: `translateX(${dir > 0 ? W * 0.55 : -W * 0.55}px)`, offset: 0.6 }, { transform: `translateX(${dir > 0 ? W + 400 : -W - 400}px)` }], { duration: 4200, easing: 'ease-in-out', fill: 'forwards' });
      kill(d, 4250); return;
    }
    if (kind === 'type') {
      const d = span('emo-type' + (mine ? ' me' : ''), '', x, y); kill(d, 4300); const t = [...e.text];
      t.forEach((c, i) => setTimeout(() => { d.textContent = t.slice(0, i + 1).join('') + (i < t.length - 1 ? '▌' : ''); try { if (i % 2 === 0) MJ.Audio.sfx('button'); } catch (er) {} }, 150 + i * 75));
      anim(d, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)', offset: 0.05 }, { opacity: 1, offset: 0.9 }, { opacity: 0, transform: 'scale(1.1)' }], { duration: 4200, fill: 'forwards' });
      return;
    }
    if (kind === 'neon') {
      const d = span('emo-neon' + (mine ? ' me' : ''), e.text, x, y); kill(d, 4300);
      anim(d, [{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 0.2, offset: 0.07 }, { opacity: 1, offset: 0.1 }, { opacity: 0.3, offset: 0.12 }, { opacity: 1, offset: 0.16 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 4200, fill: 'forwards' });
      return;
    }
    const d = span('emo-bubtxt' + (mine ? ' me' : ''), e.text, x, y); kill(d, 4300);   // 만화 말풍선이 통통 튀며 등장
    anim(d, [{ transform: 'scale(0) rotate(-10deg)' }, { transform: 'scale(1.2) rotate(4deg)', offset: 0.06 }, { transform: 'scale(.95) rotate(-2deg)', offset: 0.1 }, { transform: 'scale(1) rotate(0)', offset: 0.14 }, { transform: 'scale(1)', offset: 0.9 }, { transform: 'scale(0) rotate(10deg)', opacity: 0 }], { duration: 4200, fill: 'forwards' });
    if (e.fx === 'laugh') for (let i = 0; i < 12; i++) setTimeout(() => gravity('ㅋ', x + rnd(-80, 80), y, rnd(-220, 220), -rnd(400, 650), rnd(26, 44), 1600, 'ko', pick(COLS)), 300 + i * 80);
    if (e.fx === 'shake') shakeScreen(7);
  }

  /* ---------- v4.62 빛 입자 층: 이모트 뒤에서 반짝이는 불꽃·충격파 (캔버스 한 장, 쓸 때만 돎) ---------- */
  const HOTC = ['#fff3b0', '#ffb347', '#ff6b3b', '#ff3b5e'], FXC = { fire: HOTC, boom: HOTC, meteor: HOTC, rage: HOTC, laser: ['#fff', '#ff5a7a', '#ff2a4a'], freeze: ['#fff', '#bfefff', '#6ad0ff'], tears: ['#fff', '#8fd3ff', '#4d9bff'], flood: ['#fff', '#8fd3ff', '#4d9bff'], toilet: ['#fff', '#8fd3ff', '#4d9bff'], crown: ['#fff', '#ffe36b', '#ffb43a'], skull: ['#e0c8ff', '#a77bff', '#6a3aff'], hearts: ['#fff', '#ff9ad5', '#ff4d9a'], ufo: ['#d8ffe0', '#6dffb0', '#3affd0'], gas: ['#e8ffb0', '#a8d84a'] };
  const GLOW = (function () {
    let cv = null, g = null, P = [], S2 = [], id = 0, last = 0, k = 1; const spr = {};
    const dot = c => { if (spr[c]) return spr[c]; const d = document.createElement('canvas'); d.width = d.height = 48; const q = d.getContext('2d'), l = q.createRadialGradient(24, 24, 0, 24, 24, 24); l.addColorStop(0, '#fff'); l.addColorStop(0.22, c); l.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = l; q.fillRect(0, 0, 48, 48); return (spr[c] = d); };
    function on() { if (!cv || !cv.isConnected) { cv = document.createElement('canvas'); cv.className = 'emo-glow'; L().prepend(cv); g = cv.getContext('2d'); } k = MJ.LITE ? 0.6 : 1; const w = Math.round(innerWidth * k), h = Math.round(innerHeight * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } if (!id) { last = performance.now(); id = requestAnimationFrame(step); } }
    function step(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; id = 0; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.globalCompositeOperation = 'lighter';
      S2 = S2.filter(s => (s.t += dt * 1.7) < 1); S2.forEach(s => { if (s.t < 0) return; const e = 1 - Math.pow(1 - s.t, 3); g.globalAlpha = (1 - s.t) * 0.9; g.strokeStyle = s.c; g.lineWidth = 22 * (1 - s.t) + 1; g.beginPath(); g.arc(s.x, s.y, s.r * e, 0, 7); g.stroke(); });
      P = P.filter(p => (p.l -= dt) > 0); P.forEach(p => { const f = Math.pow(p.d, dt * 60); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.min(1, p.l / p.m * 1.6), r = p.s * (0.5 + a * 0.5); g.globalAlpha = a; const sp = Math.hypot(p.vx, p.vy); if (sp > 160) { const n = Math.min(3, sp / 200); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(p.i, -r * n, -r * 0.6, r * 2 * n, r * 1.2); g.restore(); } else g.drawImage(p.i, p.x - r, p.y - r, r * 2, r * 2); });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (P.length || S2.length) id = requestAnimationFrame(step); else g.clearRect(0, 0, innerWidth, innerHeight);
    }
    return {
      spark(x, y, o) { on(); const n = Math.round((o.n || 30) * (MJ.LITE ? 0.5 : 1)), C = o.cols || HOTC; for (let i = 0; i < n && P.length < 420; i++) { const a = o.a != null ? o.a + rnd(-(o.w || 0.4), o.w || 0.4) : rnd(0, 6.283), v = (o.sp || 500) * rnd(0.15, 1), l = rnd(0.5, 1.2) * (o.life || 1); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g != null ? o.g : 420, d: 0.95, s: rnd(0.4, 1) * (o.size || 11), l, m: l, i: dot(C[i % C.length]) }); } },
      shock(x, y, c, r, delay) { on(); S2.push({ x, y, c, r, t: -(delay || 0) }); },
    };
  })();
  function entrance(e, x, y, big, mine) {   // 나타날 때마다 빛 폭발 + 충격파 두 겹
    if (e.fx === 'throw') return; const C = FXC[e.fx] || (e.cat && /^rage/.test(e.cat) ? HOTC : mine ? ['#fff', '#ffe36b', '#ff9ad5', '#7fd6ff'] : ['#fff', '#7fd6ff', '#a77bff', '#6dffcf']);
    GLOW.spark(x, y, { n: 60, sp: big * 4.6, cols: C, size: 13 }); GLOW.shock(x, y, C[1], big * 1.15); GLOW.shock(x, y, C[2] || C[1], big * 1.6, 0.18);
  }
  const boomHit = (o, big, word, col, px) => { try { MJ.Audio.sfx('slam'); } catch (er) {} burstAt(o.x, o.y, '💥', big * 0.8); shakeScreen(px || 18); if (word) comic(o.x, o.y - big * 0.55, word, big, col || '#ff5a3b'); };
  const board = (cls, html, ms, kf) => { const d = span('emo-card ' + cls, null, W0() / 2, H0() * 0.42); d.innerHTML = html; anim(d, kf || [{ transform: 'scale(.2) rotate(-14deg)', opacity: 0 }, { transform: 'scale(1.08) rotate(3deg)', opacity: 1, offset: 0.09 }, { transform: 'scale(1) rotate(-2deg)', offset: 0.14 }, { transform: 'scale(1) rotate(-2deg)', opacity: 1, offset: 0.9 }, { transform: 'scale(.8) translateY(60px)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }); kill(d, ms + 40); return d; };
  Object.assign(ACTS, {
    meteor(e, x, y, big, mine, opp) {   // 하늘이 붉어지고 불타는 운석이 상대 궁에 꽂힘
      const h = ov('emo-heat', '', 3000); anim(h, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 3000, fill: 'forwards' });
      const d = em(e.id, x, y, big, 'emo-glow-r'); popIn(d, 1500, 0.8); kill(d, 1550);
      const sx = opp.x > W0() / 2 ? -big : W0() + big, sy = -big;
      [0, 1, 2].forEach(i => { const m = em('☄️', sx, sy, big * (i ? 0.45 : 1), 'emo-glow-r'), tx = opp.x - sx + (i ? rnd(-90, 90) : 0), ty = opp.y - sy + (i ? rnd(-60, 60) : 0), t0 = 500 + (i ? i * 170 : 420); m.style.opacity = 0;
        const fl = sx > 0 ? '1 1' : '-1 1'; m.style.scale = fl; anim(m, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${tx}px,${ty}px) scale(1.25)`, opacity: 1 }], { duration: 620, delay: t0, easing: 'cubic-bezier(.6,0,1,.7)' }); kill(m, t0 + 630);
        for (let j = 0; j < 9; j++) setTimeout(() => GLOW.spark(sx + tx * j / 9, sy + ty * j / 9, { n: 9, sp: 120, cols: HOTC, size: 20, g: -60 }), t0 + j * 66);
        setTimeout(() => { if (i) { burstAt(sx + tx, sy + ty, '💥', big * 0.5); shakeScreen(10); } else { flash('rgba(255,240,200,.9)'); boomHit(opp, big * 1.4, pick(['콰아앙!!', '초토화!!']), '#ff7a1f', 28); GLOW.spark(opp.x, opp.y, { n: 110, sp: big * 7, cols: HOTC, size: 18 }); for (let q = 0; q < 10; q++) gravity(pick(['🪨', '🔥']), opp.x, opp.y, rnd(-320, 320), -rnd(350, 700), rnd(24, 44), 1500); dizzy(opp, big); } }, t0 + 620); });
    },
    slap(e, x, y, big, mine, opp) {   // 거대한 손이 좌우로 짝! 짝! 짝!
      const L2 = [-1, 1, -1, 1]; L2.forEach((s, i) => setTimeout(() => {
        const h = em(e.id === '🐟' ? '🐟' : '🖐️', opp.x + s * big * 1.5, opp.y - big * 0.2, big * (0.9 + i * 0.12), 'emo-shadow'); kill(h, 520);
        anim(h, [{ transform: `rotate(${s * 50}deg)`, opacity: 0.2 }, { transform: `translateX(${-s * big * 1.4}px) rotate(${-s * 14}deg)`, opacity: 1, offset: 0.4 }, { transform: `translateX(${-s * big * 2.6}px) rotate(${-s * 60}deg)`, opacity: 0 }], { duration: 500, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' });
        setTimeout(() => { try { MJ.Audio.sfx('capture'); } catch (er) {} shakeScreen(12 + i * 4); GLOW.spark(opp.x, opp.y, { n: 26, sp: 620, a: s < 0 ? 0 : Math.PI, w: 0.7, cols: ['#fff', '#ffd0d0', '#ff6b6b'] }); comic(opp.x + rnd(-40, 40), opp.y - big * (0.35 + i * 0.12), ['짝!', '짝!!', '찰싹!!', '쫘아악!!!'][i], big * (0.7 + i * 0.15), '#ff6b8a'); if (i === 3) { flash('rgba(255,120,120,.5)'); dizzy(opp, big); } }, 200);
      }, 350 + i * 430));
    },
    rush(e, x, y, big, mine, opp) {   // 만화처럼 주먹이 우다다다 쏟아지고 마지막 한 방
      const d = em(e.id, x, y, big * 0.9, 'emo-shadow emo-shk'); kill(d, 2300); popIn(d, 2300);
      const n = MJ.LITE ? 12 : 20; for (let i = 0; i < n; i++) setTimeout(() => { const f = em(pick(['👊', '🤛', '🤜']), x + rnd(-big * 0.5, big * 0.5), y + rnd(-big * 0.4, big * 0.4), rnd(big * 0.3, big * 0.5)), tx = opp.x + rnd(-46, 46) - x, ty = opp.y + rnd(-40, 40) - y; anim(f, [{ transform: 'scale(.4)', opacity: 0.6 }, { transform: `translate(${tx}px,${ty}px) scale(1.2)`, opacity: 1 }], { duration: 190, easing: 'ease-in' });
        setTimeout(() => { f.remove(); GLOW.spark(x + tx, y + ty, { n: 8, sp: 380, cols: ['#fff', '#ffe36b'] }); if (i % 3 === 0) { shakeScreen(8); try { MJ.Audio.sfx('capture'); } catch (er) {} } if (i % 4 === 0) comic(opp.x + rnd(-80, 80), opp.y + rnd(-90, 40), pick(['다다다!', '퍽!', '우다다!', '빡!']), big * 0.6, pick(COLS)); }, 185); }, 450 + i * 75);
      setTimeout(() => { const f = em('👊', x, y, big * 1.3, 'emo-glow-r'); anim(f, [{ transform: 'scale(.5)' }, { transform: 'scale(1.3)', offset: 0.5 }, { transform: `translate(${opp.x - x}px,${opp.y - y}px) scale(1)` }], { duration: 420, easing: 'ease-in' }); setTimeout(() => { f.remove(); flash('rgba(255,255,255,.7)'); boomHit(opp, big * 1.3, '피니시!!', '#ffe14a', 24); dizzy(opp, big); }, 415); }, 550 + n * 75);
    },
    laser(e, x, y, big, mine, opp) {   // 노려보다 눈에서 광선이 나와 상대 궁을 지짐
      const n = ov('emo-night', '', 3000); anim(n, [{ opacity: 0 }, { opacity: 0.9, offset: 0.15 }, { opacity: 0.9, offset: 0.85 }, { opacity: 0 }], { duration: 3000, fill: 'forwards' });
      const d = em(e.id, x, y, big, 'emo-glow-r'); popIn(d, 2900); kill(d, 2950);
      const dx = opp.x - x, dy = opp.y - y, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 180 / Math.PI;
      [-1, 1].forEach(s => { const b = span('emo-laser', null, x + s * big * 0.17, y - big * 0.06, `width:${len}px;rotate:${a}deg`); anim(b, [{ transform: 'scale(0,.2)', opacity: 0 }, { transform: 'scale(1,.3)', opacity: 1, offset: 0.08 }, { transform: 'scale(1,1.5)', offset: 0.2 }, { transform: 'scale(1,1)', offset: 0.4 }, { transform: 'scale(1,1.7)', offset: 0.6 }, { transform: 'scale(1,1.1)', opacity: 1, offset: 0.9 }, { transform: 'scale(1,0)', opacity: 0 }], { duration: 1500, delay: 750, fill: 'both' }); kill(b, 2300); });
      for (let i = 0; i < 12; i++) setTimeout(() => { GLOW.spark(opp.x, opp.y, { n: 14, sp: 520, cols: ['#fff', '#ff5a7a', '#ffb347'] }); if (i % 3 === 0) shakeScreen(9); }, 850 + i * 110);
      setTimeout(() => comic(opp.x, opp.y - big * 0.6, '지지지직!!', big, '#ff4d6a'), 900); setTimeout(() => { flash('rgba(255,120,120,.6)'); boomHit(opp, big, '홀라당!', '#ffb43a', 20); for (let i = 0; i < 5; i++) setTimeout(() => { const p = em('💨', opp.x + rnd(-24, 24), opp.y, rnd(36, 60)); anim(p, [{ transform: 'scale(.4)', opacity: 0.9 }, { transform: 'translateY(-110px) scale(1.4)', opacity: 0 }], { duration: 1100, fill: 'forwards' }); kill(p, 1120); }, i * 120); }, 2250);
    },
    ko(e, x, y, big, mine, opp) {   // 링 종이 울리고 카운트 → K.O.
      const d = em(e.id, x, y, big * 0.8, 'emo-shadow'); popIn(d, 1300); kill(d, 1350); setTimeout(() => boomHit(opp, big, '뻐억!!', '#ffe14a', 20), 450); dizzy(opp, big);
      ['1', '2', '3', '…9', '10!'].forEach((n, i) => setTimeout(() => { const c = span('emo-count', n, W0() / 2, H0() * 0.4, `font-size:${Math.min(180, big * 0.8)}px`); anim(c, [{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.3 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 330, fill: 'forwards' }); kill(c, 340); shakeScreen(5); try { MJ.Audio.sfx('check'); } catch (er) {} }, 850 + i * 330));
      setTimeout(() => { const k = span('emo-ko', 'K.O.', W0() / 2, H0() * 0.4, `font-size:${Math.min(W0() * 0.42, 230)}px`); anim(k, [{ transform: 'scale(5) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.9) rotate(-8deg)', opacity: 1, offset: 0.16 }, { transform: 'scale(1) rotate(-8deg)', offset: 0.24 }, { transform: 'scale(1.05) rotate(-8deg)', opacity: 1, offset: 0.85 }, { transform: 'scale(1.6) rotate(-8deg)', opacity: 0 }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }); kill(k, 1520); flash('rgba(255,60,60,.5)'); shakeScreen(24); try { MJ.Audio.sfx('slam'); } catch (er) {} GLOW.spark(W0() / 2, H0() * 0.4, { n: 120, sp: 1000, cols: HOTC, size: 16 }); }, 2520);
    },
    news(e, x, y, big, mine, opp) {   // 뉴스 속보 화면 + 흐르는 자막
      const tx = String(e.say).replace(/^(속보|긴급|단독): /, ''), hd = (/^(속보|긴급|단독)/.exec(e.say) || ['속보'])[0];
      const d = board('news', `<header><b>${hd}</b><span>장기 뉴스 24</span><i>LIVE</i></header><div class="nb"><em>${e.id}</em><p>${tx}</p></div><footer><span>${('　★ ' + tx + ' ★ 전문가 "이런 수는 처음 본다" ★ 시민들 충격').repeat(2)}</span></footer>`, 3900);
      const f = d.querySelector('footer span'); anim(f, [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 6000 }); flash('rgba(255,60,60,.35)');
      for (let i = 0; i < 6; i++) setTimeout(() => { flash('rgba(255,255,255,.22)'); GLOW.spark(rnd(0.1, 0.9) * W0(), rnd(0.15, 0.7) * H0(), { n: 16, sp: 260, cols: ['#fff', '#dff1ff'], g: 0 }); }, 700 + i * 420);
    },
    wanted(e, x, y, big, mine, opp) {   // 현상수배 전단 + 총알 자국
      const d = board('wanted', `<h4>현상수배</h4><em>${pick(['🤡', '🐷', '🐔', '🐢'])}</em><p>${e.say}</p><b>${e.stamp || '상금 3원'}</b>`, 3800); try { MJ.Audio.sfx('select'); } catch (er) {}
      [[0.3, 0.2], [0.72, 0.38], [0.45, 0.62]].forEach(([a, b], i) => setTimeout(() => { const h = document.createElement('u'); h.style.left = a * 100 + '%'; h.style.top = b * 100 + '%'; d.appendChild(h); const r = d.getBoundingClientRect(); GLOW.spark(r.left + r.width * a, r.top + r.height * b, { n: 22, sp: 420, cols: ['#fff', '#ffe36b', '#ff9a4d'] }); shakeScreen(11); try { MJ.Audio.sfx('capture'); } catch (er) {} comic(r.left + r.width * a, r.top + r.height * b - 30, '탕!', big * 0.6, '#fff3b0'); }, 1100 + i * 330)); setTimeout(() => dizzy(opp, big), 1900);
    },
    toilet(e, x, y, big, mine, opp) {   // 변기가 솟고 상대 수가 소용돌이로 빨려 들어감
      const tx = W0() / 2, ty = H0() * 0.6, t = em('🚽', tx, ty, big * 1.15, 'emo-shadow'); kill(t, 3700); anim(t, [{ transform: 'translateY(300px) scale(.6)', opacity: 0 }, { transform: 'translateY(-20px) scale(1.08)', opacity: 1, offset: 0.12 }, { transform: 'none', offset: 0.18 }, { transform: 'rotate(-3deg)', offset: 0.4 }, { transform: 'rotate(3deg)', offset: 0.55 }, { transform: 'rotate(-3deg)', offset: 0.7 }, { transform: 'none', opacity: 1, offset: 0.9 }, { transform: 'translateY(200px)', opacity: 0 }], { duration: 3650, fill: 'forwards' });
      const G2 = ['🤡', '💩', '🧻', '🧠', '♟️', '💩']; for (let i = 0; i < 12; i++) { const p = em(G2[i % 6], opp.x, opp.y, rnd(34, 58)), k = []; for (let j = 0; j <= 20; j++) { const q = j / 20, a = q * 12 + i, r = (1 - q) * big * 1.1; k.push({ transform: `translate(${(tx - opp.x) * q + Math.cos(a) * r * Math.min(1, q * 4)}px,${(ty - big * 0.12 - opp.y) * q + Math.sin(a) * r * 0.5 * Math.min(1, q * 4)}px) rotate(${q * 1400}deg) scale(${1.1 - q * 0.9})`, opacity: j === 0 || j === 20 ? 0 : 1 }); } anim(p, k, { duration: 1700, delay: 450 + i * 90, easing: 'ease-in', fill: 'both' }); kill(p, 2300 + i * 90); }
      setTimeout(() => comic(tx, ty - big * 0.8, '쏴아아아—', big, '#8fd3ff'), 900); for (let i = 0; i < 14; i++) setTimeout(() => GLOW.spark(tx, ty - big * 0.15, { n: 12, sp: 430, a: -Math.PI / 2, w: 0.9, cols: FXC.toilet, g: 900 }), 900 + i * 130); setTimeout(() => { comic(tx, ty - big * 0.8, '꾸르르륵… 뽕!', big * 0.8, '#b8ff9a'); shakeScreen(12); }, 2650);
    },
    shout(e, x, y, big, mine, opp) {   // 글자가 화면 가득 하나씩 쾅쾅 박힘
      const t = e.text || e.say, W = t.split(' '), C = []; W.forEach(w => { const l = C[C.length - 1]; if (l && (l + w).length <= 5) C[C.length - 1] = l + ' ' + w; else C.push(w); });
      const v = ov('emo-shoutbg', '', 700 + C.length * 330 + 1900); anim(v, [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 650 + C.length * 330 + 1900, fill: 'forwards' });
      const lh = Math.min(H0() * 0.5 / C.length, W0() * 0.27), y0 = H0() * 0.42 - lh * (C.length - 1) / 2, end = C.length * 330 + 1750;
      C.forEach((w, i) => setTimeout(() => { const fs = Math.min(lh * 1.02, W0() * 0.9 / Math.max(2, [...w].length)), d = span('emo-shout' + (mine ? ' me' : ''), w, W0() / 2 + rnd(-8, 8), y0 + i * lh, `font-size:${fs}px;rotate:${rnd(-6, 6)}deg`), T = end - i * 330; anim(d, [{ transform: 'scale(4.5)', opacity: 0 }, { transform: 'scale(.88)', opacity: 1, offset: 150 / T }, { transform: 'scale(1.06)', offset: 220 / T }, { transform: 'scale(1)', offset: 290 / T }, { transform: 'scale(1.03)', opacity: 1, offset: 0.88 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: T, easing: 'ease-out', fill: 'forwards' }); kill(d, T + 30);
        setTimeout(() => { shakeScreen(13 + i * 3); try { MJ.Audio.sfx('slam'); } catch (er) {} GLOW.spark(W0() / 2, y0 + i * lh, { n: 46, sp: 900, cols: HOTC, size: 14 }); GLOW.shock(W0() / 2, y0 + i * lh, '#ff5a3b', W0() * 0.6); }, 130); }, 150 + i * 330));
      setTimeout(() => flash('rgba(255,60,40,.35)'), 150 + C.length * 330);
    },
    stomp(e, x, y, big, mine, opp) {   // 하늘에서 거대한 발이 쿵 쿵 쿵
      const f = em(e.id === '👢' ? '👢' : '🦶', opp.x, -big * 1.5, big * 1.6, 'emo-shadow'), dy = opp.y + big * 1.5 - big * 0.45; kill(f, 3000);
      anim(f, [{ transform: 'translateY(0)' }, { transform: `translateY(${dy * 0.4}px)`, offset: 0.12 }, { transform: `translateY(${dy}px) scale(1.12,.86)`, offset: 0.2 }, { transform: `translateY(${dy - big * 0.8}px)`, offset: 0.34 }, { transform: `translateY(${dy}px) scale(1.15,.84)`, offset: 0.42 }, { transform: `translateY(${dy - big}px)`, offset: 0.56 }, { transform: `translateY(${dy}px) scale(1.2,.8)`, offset: 0.64 }, { transform: `translateY(${dy}px) rotate(12deg)`, offset: 0.72 }, { transform: `translateY(${dy}px) rotate(-12deg)`, offset: 0.8 }, { transform: 'translateY(0)' }], { duration: 2900, easing: 'ease-in', fill: 'forwards' });
      [580, 1220, 1860].forEach((t, i) => setTimeout(() => { shakeScreen(16 + i * 6); try { MJ.Audio.sfx('slam'); } catch (er) {} comic(opp.x + (i - 1) * 60, opp.y - big * 0.7, ['쿵!', '쿵!!', '콰직!!!'][i], big * (0.8 + i * 0.2), '#ffd27a'); GLOW.shock(opp.x, opp.y, '#ffe0a0', big * (1 + i * 0.4)); GLOW.spark(opp.x, opp.y + 10, { n: 40, sp: 700, a: -Math.PI / 2, w: 1.4, cols: ['#fff', '#ffd9a0', '#c98a4a'] }); if (i === 2) dizzy(opp, big); }, t));
    },
    ufo(e, x, y, big, mine, opp) {   // 비행접시가 와서 빛줄기로 들었다 놨다
      const n = ov('emo-night', '', 3700); anim(n, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: 3700, fill: 'forwards' });
      const uy = Math.max(big * 0.5, opp.y - big * 1.35), h = opp.y - uy, u = em('🛸', opp.x, uy, big * 0.95, 'emo-shadow'); kill(u, 3700); anim(u, [{ transform: `translate(${W0()}px,-200px) rotate(-30deg)` }, { transform: 'translate(0,0) rotate(0)', offset: 0.18 }, { transform: 'translate(-8px,6px) rotate(-4deg)', offset: 0.35 }, { transform: 'translate(8px,-4px) rotate(4deg)', offset: 0.55 }, { transform: 'translate(0,0)', offset: 0.78 }, { transform: `translate(${-W0()}px,-300px) rotate(30deg)` }], { duration: 3650, easing: 'ease-in-out', fill: 'forwards' });
      const b = span('emo-beam', null, opp.x, uy + h * 0.56, `width:${big * 0.95}px;height:${Math.max(60, h)}px`); anim(b, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 0.85, offset: 0.12 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0.85, offset: 0.85 }, { opacity: 0 }], { duration: 2000, delay: 700, fill: 'both' }); kill(b, 2750);
      const p = em(e.id === '🛸' ? pick(['🤡', '🐮', '🐷']) : e.id, opp.x, opp.y, big * 0.42, 'emo-glow-y'); anim(p, [{ transform: 'translateY(0) rotate(0)', opacity: 0 }, { transform: 'translateY(0) rotate(20deg)', opacity: 1, offset: 0.12 }, { transform: `translateY(${-h * 0.55}px) rotate(200deg)`, offset: 0.55 }, { transform: `translateY(${-h}px) rotate(420deg) scale(.2)`, opacity: 1, offset: 0.95 }, { transform: `translateY(${-h}px) scale(0)`, opacity: 0 }], { duration: 1900, delay: 800, fill: 'both' }); kill(p, 2750);
      for (let i = 0; i < 12; i++) setTimeout(() => GLOW.spark(opp.x + rnd(-40, 40), opp.y, { n: 8, sp: 260, a: -Math.PI / 2, w: 0.3, cols: FXC.ufo, g: -200 }), 800 + i * 150); setTimeout(() => comic(opp.x, opp.y + big * 0.4, '삐유우웅~', big, '#9dffb8'), 1000);
    },
    phone(e, x, y, big, mine, opp) {   // 화면 가득 전화가 울리고 말이 들림
      const d = board('phone', `<small>전화 오는 중…</small><b>${e.stamp || '모르는 번호'}</b><em>${e.id}</em><p>${e.say}</p><div><i class="n">✕</i><i class="y">📞</i></div>`, 3900); d.classList.add('ring');
      [100, 600, 1100].forEach(t => setTimeout(() => { shakeScreen(6); try { MJ.Audio.sfx('check'); } catch (er) {} rings(W0() / 2, H0() * 0.42, 2, 'rgba(110,255,180,.8)', big * 1.6); comic(W0() * rnd(0.25, 0.75), H0() * 0.16, '따르릉!!', big * 0.8, '#9dffb8'); }, t)); setTimeout(() => { d.classList.remove('ring'); d.classList.add('talk'); GLOW.spark(W0() / 2, H0() * 0.42, { n: 50, sp: 700, cols: FXC.ufo }); }, 1500);
    },
    fworks(e, x, y, big) {   // 밤하늘에 불꽃놀이 연발
      const n = ov('emo-night', '', 3900); anim(n, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: 3900, fill: 'forwards' });
      const d = em(e.id, x, y, big, 'emo-glow-y'); popIn(d, 3600); kill(d, 3650); const PAL = [['#fff', '#ff6b9a', '#ff2a6a'], ['#fff', '#7fd6ff', '#2a8bff'], ['#fff', '#ffe36b', '#ff9a1f'], ['#fff', '#8affb0', '#1fd07a'], ['#fff', '#d0a0ff', '#8a4aff']];
      for (let i = 0; i < 10; i++) setTimeout(() => { const fx = W0() * rnd(0.12, 0.88), fy = H0() * rnd(0.12, 0.5), C = PAL[i % 5]; for (let j = 0; j < 6; j++) setTimeout(() => GLOW.spark(fx, H0() - (H0() - fy) * j / 6, { n: 3, sp: 60, cols: ['#ffe9a0'], size: 12, life: 0.5 }), j * 55); setTimeout(() => { GLOW.spark(fx, fy, { n: 80, sp: 760, cols: C, size: 14, g: 200, life: 1.3 }); GLOW.shock(fx, fy, C[1], 130); try { if (i % 2 === 0) MJ.Audio.sfx('firework'); } catch (er) {} if (i % 4 === 3) flash('rgba(255,255,255,.18)'); }, 340); }, 200 + i * 270);
    },
    report(e, x, y, big, mine, opp) {   // 성적표가 펼쳐지고 빨간 점수가 쾅
      const R3 = [['수 읽기', '0'], ['눈치', '3'], ['포진', '낙서'], ['허세', '100']], d = board('report', `<h4>장기 성적표</h4><ul>${R3.map(q => `<li><span>${q[0]}</span><b>${q[1]}</b></li>`).join('')}</ul><p>${e.say}</p>`, 3900);
      d.querySelectorAll('li').forEach((l, i) => { anim(l, [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: 400 + i * 220, fill: 'both' }); setTimeout(() => { try { MJ.Audio.sfx('button'); } catch (er) {} }, 400 + i * 220); });
      setTimeout(() => { const s2 = document.createElement('strong'); s2.textContent = e.stamp || 'F'; if ((e.stamp || 'F').length > 2) s2.className = 's'; d.appendChild(s2); anim(s2, [{ transform: 'scale(4) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1) rotate(-14deg)', opacity: 1 }], { duration: 200, easing: 'ease-in', fill: 'both' }); setTimeout(() => { shakeScreen(20); flash('rgba(255,60,60,.35)'); try { MJ.Audio.sfx('slam'); } catch (er) {} GLOW.spark(W0() * 0.68, H0() * 0.42, { n: 60, sp: 800, cols: ['#fff', '#ff5a6a', '#ff1f3a'] }); dizzy(opp, big); }, 190); }, 1450);
    },
  });

  /* 마무리 공격 4종 (조롱·도발 계열) — 매번 같은 '퍽' 대신 랜덤 */
  const FINISH = {
    bonk: (e, x, y, opp, big, mine) => bonk(e, x, y, opp, big, mine),
    hammer(e, x, y, opp, big) {   // 하늘에서 뿅망치가 내려와 쾅쾅
      const h = em('🔨', opp.x + big * 0.4, opp.y - big * 1.4, big * 0.8, 'emo-shadow'); kill(h, 1800);
      anim(h, [{ transform: 'rotate(-60deg)', opacity: 0 }, { transform: 'rotate(-60deg)', opacity: 1, offset: 0.15 }, { transform: 'rotate(30deg)', offset: 0.3 }, { transform: 'rotate(-40deg)', offset: 0.5 }, { transform: 'rotate(30deg)', offset: 0.65 }, { transform: 'rotate(-20deg)', offset: 0.85 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
      [500, 1100].forEach(t => setTimeout(() => { comic(opp.x, opp.y - big * 0.5, pick(['뿅!!', '쾅!!', '뿅망치!']), big * 0.8, '#ffcf33'); shakeScreen(10); try { MJ.Audio.sfx('slam'); } catch (er) {} }, t));
      setTimeout(() => dizzy(opp, big), 1200);
    },
    sticker(e, x, y, opp, big) {   // 얼굴 스티커가 궁에 '착' 붙었다가 떨어짐
      const ch = e.text ? '😝' : e.id;
      const s = span('emo-sticker', ch, opp.x, opp.y, `font-size:${big * 0.5}px`); kill(s, 2300);
      anim(s, [{ transform: 'scale(3) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.9) rotate(-8deg)', opacity: 1, offset: 0.18 }, { transform: 'scale(1) rotate(-8deg)', offset: 0.7 }, { transform: 'translateY(60px) rotate(40deg)', opacity: 0 }], { duration: 2200, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => { comic(opp.x, opp.y - big * 0.55, '착!', big * 0.8, '#ff9ad5'); try { MJ.Audio.sfx('select'); } catch (er) {} }, 380);
    },
    party(e, x, y, opp, big) {   // 놀리는 얼굴들이 궁 둘레를 둘러싸고 빙글빙글
      const n = 6; for (let i = 0; i < n; i++) { const f = em(pick(['🤣', '😜', '🤪', '😝', '🙃']), opp.x, opp.y, rnd(30, 42)); const k = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI * 2 + i / n * Math.PI * 2, r = big * 0.65; k.push({ transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r * 0.6}px) rotate(${j * 30}deg)`, opacity: j === 0 || j === 12 ? 0 : 1 }); } anim(f, k, { duration: 2000, easing: 'linear', fill: 'forwards' }); kill(f, 2050); }
      setTimeout(() => comic(opp.x, opp.y - big * 0.6, pick(['에~에~', '놀려 주자~']), big * 0.8, '#ffe14a'), 400);
    },
  };

  return { panel, listPanel, show, send, has: id => BY.has(id), pick: id => pickFrom(GROUPS.find(g => g.id === id) || GROUPS[0]), list: () => CATS, groups: () => GROUPS };
})();
