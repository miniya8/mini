# 변경 기록

## v1.8 추가
- **판타지 기사단 스킨** (`js/data/skins_pack4.js`, 시트 `assets/images/pieces/fantasy/`) — 포·상·마는 원거리 마법/화살/번개.
- **영웅 왕 7종** (오공·루피·류·세이버·나루토·마리오·세피로스) — 왕 꾸미기에서 선택, 시트 `assets/images/pieces/kingpack/<이름>.webp`.
  새 왕 시트 추가: `tools/sheet_extract/kings_seg.py` 의 행 위치·이름을 고치고 `build_kings.py` 실행 → 나온 manifest 를 `skins_pack4.js` 의 `HERO()` 에 넣기.
- **초대 코드는 숫자 4자리** (`MJ.NET_CONFIG.codeChars / codeLen`).
- **저장된 꾸미기 빠른 선택**: 대국 준비 화면 맨 위, 대국 종료 창에 프리셋 버튼 (`MJ.UI.presetPicker`).
- 가로형 배경 그림은 세로 화면에서 잘리지 않도록 흐린 배경 + 전체 그림으로 자동 표시.

## v1.9 추가
- **큰 연출** `js/ui/spectacle.js` (`MJ.Spectacle.check / end`)
  - 장군: 공격 기물 → 왕 번개, 3중 충격파, 마법진, 파편, 화면 가장자리 집중선·붉은 빛, 진동, 전용 효과음
  - 외통/승리: 대폭발 + 섬광 → 금빛 외통승리 글자 → 빛줄기 · 폭죽(효과음 포함) · 금화 비 · 팡파르
  - 패배: 화면 금 감 + 판 흑백 + 재·불씨 + 패배 음악
  - 판 위 효과는 기물·선 아래 층에 그려서 대국 중 판을 가리지 않음
- **효과음** `assets/audio/sfx/*.mp3` (tools/make_sfx.py 로 합성, 같은 이름 파일로 교체 가능)
- **진영 구분**: `MJ.CONFIG.team` — 장기알 진영색(초=청록, 한=진홍), 변신 캐릭터 진영색 외곽선 + 머리 위 초/한 표식
- **궁성 선**: 불꽃 용궁·바다 궁전·요정의 숲 판 그림의 아래 궁성 X 를 올바른 위치로 다시 그림 (tools/fix_palace.py, 원본은 tools/board_originals/)

## v2.0 추가
- **스킨 2종**: 중세 기사단(`medieval`) · 주식 트레이더(`stock`) + 왕 2종(중세 군주 · CEO 펀드매니저) — `js/data/skins_pack5.js`
  - 어두운 배경 시트 가공: `tools/sheet_extract/darkbg.py`, `dark_seg.py` → `build_dark.py`
  - 원거리 시트에 발사체 그림이 없으면 진영색 빛 구슬이 날아감
- **대국 화면**: 닉네임 카드 → 얇은 줄(진영 표식 · 잡은 기물 진열대 · 스킬 · 점수 · 시간), 판은 화면 폭 가득, 메뉴는 판 아래
- **✨ 효과 탭** (`js/ui/style.js` 의 목록에 추가하면 자동 표시)
  - 판 분위기 `WEATHER` · 이동 궤적 `TRAILS` · 승리 연출 `VICTORY` · 장기알 디자인 `SHAPES/RIMS/GLYPHS` · 진영 색 `SWATCH`
- **🎭 쇼케이스 극장** `js/ui/theater.js` — `MJ.Theater.open({ side, type, skin, king })`
- **✍️ 왕 대사 직접 쓰기** — 저장 위치 `save.customQuotes[왕id]`, 읽기 `MJ.quotesOf(king, key)`
- **🎲 랜덤 뽑기** `MJ.Style.randomLoadout()` · **📖 도감** (기록: `save.dex`)

## v2.1 추가
- **치비 왕 5종** `js/data/skins_pack6.js` (이름은 `name` 만 바꾸면 됨) — 시트 `assets/images/pieces/chibi/chibiN_{cho,han}.webp`
  - 한나라 시트는 `tools/sheet_extract/build_chibi.py` 가 초록→빨강 색 변환 + 장기알 글자 漢 로 자동 생성
- **그래픽**: 장기알 두께·광택·바닥 그림자, 선택 고리·이동 칸 빛 구슬·조준선, 잡을 때 카메라(확대+슬로모션), 판 금테두리·조명
  - 설정에서 끄기: VS 연출 `vsIntro` · 판 금테두리 `boardFrame` · 카메라 `camera`
- **아이콘** `js/ui/icons.js` — `<i class="ic" data-ic="crown"></i>`
- **화면 전환 애니메이션**, **대국 시작 VS 연출**, **꾸미기 화면 정리**(개발용 경로 안내는 body.dev 일 때만)

## v2.2 움직임 다듬기 (js/ui/renderer.js animateMove)
- 행마대로 이동: 마·상은 꺾이는 길을 따라 껑충(`movePath` + `tweenPath`), 포는 사이 기물을 높게 뛰어넘음
- 타격 정지(`hitstop`) + 맞은 기물 밀려남·하얗게 번쩍(`knock`)
- 출발 웅크림·착지 눌림(`squash`) + 착지 먼지(`fx dust`), 높이 뛰면 판 살짝 흔들림
- 그래픽: 뛸 때 작아지는 바닥 그림자, 멀리 달리면 잔상, 고품질 이미지 보간

## v2.3 — 케이팝 아이돌 · 격투가 스킨 + 대기 댄스
- `js/data/skins_pack7.js`: 스킨 `idol`(케이팝 아이돌), `kof`(격투가) / 왕 `idol-king`(아이돌 리더), `kof-king`(권법 대사부).
- 시트 가공: `tools/sheet_extract/idol_seg.py`(행 구분선 자동 찾기 + 잔여 격자·칸 번호·바닥 띠 제거) → `build_idol.py`.
  왕 시트는 `hanlib.to_han`으로 한나라용(빨강 + 漢) 시트를 따로 만듦.
- 시트에 `dance` 줄이 있으면 **대기 댄스**: 쉬는 기물이 5~10초마다 변신 → 댄스 2번 → 장기알 복귀.
  동시에 최대 4개, 수 연출 중·선택한 기물·대국 종료 후에는 쉼. `settings.idleDance === false`면 끔.
  새 스킨도 매니페스트에 `"dance":{"row":..,"n":..}`만 있으면 자동 적용. 쇼케이스에도 '대기 댄스' 단계가 나옴.

## v2.4 — 스킨 이름 정리 + 모든 시트 다듬기
- 이름: 기공 전사단→드래곤볼, 격투가 군단→스트리트파이터, 격투가→KOF, 밀짚 해적단→원피스 (왕도 같은 이름 + 왕).
- 게임 시트 칸 크기 200×150 → **240×200** (발 위치는 칸 가운데에서 51px 아래로 그대로라 화면 크기는 같음).
  변신·사망 프레임이 칸을 넘으면 그 프레임만 줄여 맞추고, 칸 가장자리 12px은 부드럽게 사라지게 해서 잘린 곳이 곧은 줄로 안 보임.
- `darkbg.py`: `clean`(반투명 회색 잔여물) · `kill_thin`(양옆이 빈 가는 회색 줄) · `clean_band`(칸 번호·바닥 띠·떨어진 조각) 공통화.
- `build.py`의 `tidy`: 프레임마다 세로 잔선·작은 점 제거, `dewhite=True`면 흰 테두리를 바깥부터 벗김(원피스·세피로스).
- 다시 만들기: `*_seg.py` 전부 → `build_all / build_fantasy / build_kings / build_dark / build_chibi / build_idol`.

## v2.5 — 잡은 기물 날아가기 · AI 성격 · 움직이는 미리보기 · 스킨별 효과음
- 잡은 기물: 쓰러진 뒤 진열대(`.strip .tray`)까지 빙글 날아가 쌓임 (`game.js flyCapture`, 렌더러 `cb.vanish`).
- AI 난이도 5단계(입문·초보·중수·고수·달인) + 성격(`CONFIG.personas`: 균형형·공격형·수비형). `MJ.AI.think(board, side, diff, persona)`.
- 꾸미기 화면 카드: 화면에 보이는 카드만 (댄스) → 이동 → 공격 → 원거리 순으로 움직임 (`screens.js liveCard`, `settings.livePreview === false`면 끔).
- 스킨별 효과음: `tools/make_skin_sfx.py` (Mixkit 무료 효과음) → `assets/audio/sfx/{transform|move|capture|dance}_{스킨}[_{기물}].mp3`.
  `buf:true`는 미리 디코딩, 대국 시작 때 `MJ.Audio.warm(스킨들)`로 불러옴. 대기 댄스 소리는 6초에 한 번까지.
- 기본 왕 '미니'(토끼) 삭제 — 저장된 꾸미기에 남아 있으면 자동으로 기본 왕으로 바뀜.

## v2.6 — 멀티 대전 선공 정하기 미니게임
- `js/net/firstmove.js` (`MJ.FirstMove`): 매 판(재대결 포함) 시작 전 자동으로 장기알 던지기 · 타이밍 멈추기 · 가위바위보 중 하나가 랜덤으로 나옴.
- 방장이 결과를 정해서 보냄(`t:'fs'` 메시지) → 양쪽 화면이 똑같음. 이긴 사람이 초(선공)/한 중 진영을 고름, 10초 안에 안 고르면 초.
- 비기면 같은 게임 한 판 더. 누구든 '건너뛰기'를 누르면 진영 랜덤.
- 방의 '내 진영' 선택은 없어지고 안내 문구로 바뀜. 새 미니게임은 `GAMES`에 추가하고 `{이름}UI` 함수를 만들면 됨.

## v2.7 — 장군 컷인 · 입장 연출 · 승리 세리머니 · 응원 마스코트 · 이모트
- `js/ui/show.js` (`MJ.Show`): 스타일 4종 thunder(번개·불꽃) · sakura(벚꽃) · stage(무대 조명) · ink(수묵화).
  - `cutin`: 장군·외통 때 화면을 가르는 띠 + 공격하는 쪽 왕(공격 자세). 설정 '장군·외통 컷인'으로 끔.
  - `decorateIntro`: VS 화면에 스타일 입히기 (`loadout.intro`, 기본 'thunder', 'classic' = 예전 그대로).
  - `ceremony`: 이기면 내 왕이 크게 나와 변신 → 댄스(없으면 공격·이동) (`loadout.ceremony`, 'none'이면 끔). 결과 창은 세리머니 뒤에 나옴.
- `js/ui/mascot.js` (`MJ.Mascot`): 꼬마 왕(내 왕 시트) · 토끼 · 고양이 · 판다 · 장기알 요정. 아래쪽 줄 왼쪽에 앉아 잡기/잡힘/장군/승패에 반응 (`loadout.mascot`).
- 이모트(멀티 대전): 아래 버튼 줄 '이모트' → 8가지 → 보낸 사람 왕 머리 위에 떠오름 (`t:'emote'`, 1.5초 간격).
- 꾸미기 '효과' 탭에 입장 연출 · 승리 세리머니 · 장군 컷인 미리보기 · 마스코트(눌러서 반응 보기) 추가.

## v2.8 — 현대군인 · 조선병사 스킨
- `js/data/skins_pack8.js`: 스킨 `modern`(현대군인), `joseon`(조선병사) / 왕 `modern-king`(현대군 사령관), `joseon-king`(조선 대장군). 한나라 왕은 빨강 + 漢 시트.
- 가공: `tools/sheet_extract/army_seg.py` → `build_army.py`.
  - 칸 사이 세로선으로 칸을 자르고(선이 없는 시트는 `cellw` 같은 폭), 칸마다 '가장자리와 이어진 배경만' 지움 → 군복이 배경색과 비슷해도 몸이 비지 않음.
  - 줄 사이 어두운 틈은 `inner_box`로 잘라내고, 칸 가장자리 구분선·칸 번호 조각 제거.
  - 시트에서 더 크게 그려진 변신 프레임은 `norm_tr`로 평소 키에 맞춤. 발사체만 있는 칸은 `PROJ_AT`로 지정.
- 효과음: 현대(총·폭발·사륜차 엔진), 조선(전쟁 뿔나팔·행군·칼·화포·화살·말발굽) — `tools/make_skin_sfx.py`.

## v2.9 — 대기 댄스 진정 · 스킨 빈 곳 채우기
- 대기 댄스: 기물마다 20~40초 간격, 동시에 최대 3개, 춤 시작끼리 3.5초 이상 띄움 (`renderer.js danceTick`).
- 발사체 칸이 없는 원거리 공격은 코드로 그린 발사체: 스킨에 `projStyle: { H: 'arrow' }` 처럼 지정
  (arrow 화살 · bullet 총알 · heart 하트 · coin 동전 · rocket 로켓). 지정 안 하면 예전 빛 구슬.
  - 중세 마=화살, 주식 포=로켓·상·마=동전, 아이돌 마=하트, 현대 마=총알.
- 한나라 왕 13장 새로 만듦 (빨강 + 漢 장기알): 스트리트파이터·원피스·드래곤볼·판타지·중세·주식 왕, 영웅 왕 7명.
  `js/data/han_kings.js`가 연결 (스킨 폴더 han_K.webp, kingpack {이름}_han.webp).
  `hanlib.to_han(…, extra=[(행, 칸)], core=[…], hue=, shift=, glyph=, gcol=)` — 장기알이 보이는 프레임만 직접 지정.
- 스트리트파이터 사(士): 시트가 없어서 차(춘리) 시트를 보라색 + 士 장기알로 바꿔 `fighters/cho_A.webp` 생성.
- 삼국 무장·메카닉 변신 소리 추가.

## v3.0 — 축구대표 스킨
- `js/data/skins_pack9.js`: 스킨 `soccer`(축구대표), 왕 `soccer-king`(축구 감독, 한나라는 빨강 + 漢).
- 가공: `tools/sheet_extract/soccer_seg.py` → `build_soccer.py` (army_seg 방식 그대로). IDLE 줄은 `dance`(대기 동작).
- 차(스트라이커): 근접 줄 6·7번째 칸(공만 있는 칸)을 떼어 원거리 '슛' + 발사체로 사용. 포·상·마는 원거리 줄 6번째 칸이 발사체.
- `hanlib.to_han(…, skip=[(행, 칸)])`: 글자 없는 빈 장기알 프레임은 건너뜀.
- 효과음: 호루라기(변신) · 드리블(이동) · 공 차는 소리(명중) · 공 튀기기(대기 동작).

## v3.1 — 테두리 장기판 7종 · 관리자 모드
- 새 장기판: `js/data/boards_pack3.js` (도깨비 야시장, 궁궐 마당, 선계 구름판, 용궁 산호판, 수묵 산수판, 용암 대장간, 설원 빙판)
  - 원본 그림은 `tools/board_src/`, 판 줄은 `tools/make_frame_boards.py`가 그려서 `assets/images/boards/*.webp`로 저장
  - 새 테두리 그림을 넣을 땐 스크립트 표에 (이름, 원본, 안쪽 빈칸 좌표, 줄 색, 그림자 색, 빛) 한 줄 추가 후 실행
- 관리자 모드: `js/ui/admin.js` (`MJ.Admin`)
  - 설정 > 관리자 > PIN 만들고 열기 → 꾸미기 카드에 🗑 버튼
  - 지운 항목은 `settings.hidden`에 저장되고 목록에서만 빠짐(파일은 그대로) → 설정의 휴지통에서 되돌리기
  - 기본 장기알(classic)과 종류별 마지막 하나는 지울 수 없음. 전체 초기화해도 PIN·휴지통은 유지

## v3.2 — 스페셜 왕 (미니 · 홍구) · 랙 다듬기
- 스페셜 왕: `js/ui/special.js` (`MJ.Special`). 왕 데이터에 `special: { theme: 'hero' | 'jade' }`를 넣으면 스페셜이 됨
  - 전용 필살 컷인(등장·장군·외통·꾸미기에서 고를 때), 승리 세리머니 빛줄기, 판 위 금빛 왕관 고리, 카드 금테
  - 새 테마는 special.js의 THEMES에 색과 입자(star/flame)를 추가
- 랙 개선: `js/ui/pieceart.js`의 bakedFrame — 스프라이트 프레임에 외곽선·빛을 미리 구워 재사용 (이전엔 매 프레임 그림자 그리기 5번)
  - `js/core/assets.js`: 큰 시트를 미리 디코딩해서 첫 변신·댄스 때 멈칫하지 않음

## v3.3 — 왕마다 개성 컷인 · 미니/홍구 추가 동작
- `js/ui/special.js`의 KING_THEME: 왕 id별 색·배경(rays/speed/grid/spot/ink)·입자·한 줄 소개·장군/외통 외침
  - 새 왕을 추가할 때 여기에 한 줄 넣으면 전용 컷인이 생김 (없으면 진영색 기본 컷인)
- 스페셜 왕 제자리 동작 ROUTINES: 황금 검무, 망토 회전, 승리 포즈, 기합 모으기, 두리번두리번, 공중제비, 총총 산책
  - 시트 프레임은 그대로 쓰고 뛰기·회전·흔들기 몸짓(renderer.js의 motion)만 더함
- 스페셜 왕 이동: 망토 점프 / 질풍 대시 / 총총 걸음 중 무작위, 도착·잡은 뒤 왕관 포즈

## v3.4 — 마법사 스킨 · 판/스킨 정리
- 새 기물 스킨 '마법사'(+ 왕 '대마법사'): `js/data/skins_pack10.js`, 그림 `assets/images/pieces/wizard/`
  - 가공: `tools/sheet_extract/wizard_seg.py` → `build_wizard.py` (깨진 칸·빈 장기알 칸은 SEL 표에서 빼고 씀)
  - 궁 시트(漢)는 초나라용 楚, 졸 시트(卒)는 한나라용 兵으로 글자를 바꿔 따로 저장
  - 효과음: make_skin_sfx.py 의 *_wizard
- 삭제: 장기판 흑성 요새·화산 분화구·푸른 초원·설원 요새·황금 사막·고성 석판·수묵 산수화, 기물 스킨 메카닉(사막 원본색)
- 클래식 원목: 목록에서 뺌(hidden). 다른 스킨이 그림을 못 불러올 때 쓰는 바탕이라 데이터는 남김
- 예전 저장에 지운 판·스킨이 있으면 자동으로 석성 연병장 / 삼국 무장으로 바뀜

## v3.5 — 장기판 등장 연출 · 성능 다듬기
- 대국 시작 장기판 등장: renderer.js 의 INTRO (crane 크레인 다운 · orbit 회전 오빗 · whip 휙 팬 · dolly 돌리 줌 · drop 낙하 쾅 · tilt 틸트 스윙)
  - 카메라는 캔버스 CSS 3D 변환(가벼움), 장기알은 order(r,c) 순서대로 떨어짐. 누르면 건너뜀. 설정 '🎬 장기판 등장 연출'로 끄기
  - 새 기법 추가: INTRO 에 { name, dur, ease, kf(키프레임), order } 한 줄
- 성능
  - 판 크기 재기를 변환 전 크기(clientWidth)로 — 연출 중 크기를 재면 판이 찌그러지던 문제 방지
  - 반딧불·불씨·반짝이 입자와 명중 불꽃: 매 프레임 그림자 흐림 → 미리 그린 빛 그림(MJ.glowSprite) 찍기
  - 스페셜 왕 고리: 그림자 흐림 제거, 쉬는 장기알 빠른 길(drawIdle)에서도 그려짐
  - 컷인: 배경 캔버스 해상도 낮춤, 캐릭터는 그림이 바뀔 때만 다시 그림, 칼빛 흐림 제거
  - 마스코트 30fps 제한, MJ.Special.of 결과 기억

## v3.6 — 효과 꾸미기 대량 추가 · 메인 배경 · 꾸미기 랙
- `js/ui/fxpack.js` (MJ.FxPack): 선택 효과 12 · 이동 칸 표시 10 · 잡기 효과 14 · 착지 효과 11 · 판 분위기 +8 · 이동 궤적 +8
  - 스프라이트(색·모양별 32px 그림)를 한 번만 그려 찍는 방식, 그림자 흐림 없음, 입자 수 상한
  - 새 효과: 목록에 { id, name, icon } + switch 에 그리기 한 줄. 저장 키: loadout.select / mark / capture / land
- 꾸미기 화면: 움직이는 미리보기는 고른 카드 하나만 (c._on). 스페셜 카드는 금테 대신 보라·무지개 리본
- 메인·첫 화면 배경: main_bg.webp 를 끊김 없는 5.4초 반복으로 다시 만듦(원본: tools/main_bg_original.webp)
  + 천천히 다가가는 카메라(CSS) + 반딧불·벚꽃잎·별똥별 입자(js/ui/ambient.js, 30fps)

## v3.7 — 화면 맞춤 · 시간 초과 · 차례 표시 · 재대결 상태
- 화면 높이: main.js 가 실제 보이는 높이(innerHeight)를 --app-h 로 넣음 → 카카오톡 등 앱 안 브라우저에서 아래 잘림 방지
  - game.js fitGame(): 그래도 넘치면 fit1→fit2→fit3 순서로 전황 게이지·스킬 글자·스킬 줄을 줄임
- 시간 초과: 차례를 넘기지 않음. 붉은 화면 가장자리 + '⏰ 시간 초과! 어서 수를 두세요' + 3초마다 경보음·진동, 시간은 +N초로 셈
  - 상대 화면에는 '상대 시간 초과 — 기다리는 중' (멀티에서도 상대 시간이 보임)
- 차례 표시: 차례인 줄은 빛나고 '내 차례/상대 차례' 표시 + 남은 시간 막대, 아닌 줄은 흐리게, 차례가 오면 '▶ 내 차례!' 알림
- 멀티 결과 창: 상대 상태(고민 중 / 재대결 원함 / 나감 / 연결 끊김) 실시간 표시, 재대결 버튼이 상태에 맞게 바뀜
  - lobby.js 의 rematchState() + 'rematch-state' 이벤트. MJ.on 은 이제 구독 해제 함수를 돌려줌

## v3.8 — 건담 스킨 · 멀티 스킬 없음 · 카카오톡 → 기본 브라우저 · 랜덤 꾸미기 · 채팅 표시
- 새 기물 스킨 '건담'(+ 왕 '황제 건담'): `js/data/skins_pack11.js`, `assets/images/pieces/gundam/`
  - 가공: tools/sheet_extract/gundam_seg.py → build_gundam.py (깨진 칸은 SEL 표에서 뺌, 궁 楚·졸 兵 글자 바꿈)
- 멀티 대전: 스킬 없음 (skillSet 이 빈 목록, 스킬 줄 숨김, 상대 스킬 메시지 무시)
- 카카오톡 안 브라우저로 열리면 kakaotalk://web/openExternal 로 기본 브라우저에서 다시 열고, 안내 화면을 띄움
  - 카카오톡 안에서는 방에 자동 참가하지 않음(중복 접속 방지). '그냥 여기서 하기'를 누르면 참가
  - manifest.webmanifest + 아이콘: 홈 화면에 추가하면 앱처럼 전체 화면으로 실행
- 결과 창 '🎲 다음 판 모두 랜덤 꾸미기' (멀티면 상대에게도 바로 전달)
- 상대 채팅: 내 진영 쪽(판 아래쪽 가운데)에 크게 4초 표시, 누르면 사라짐
- 화면 맞춤: 글꼴을 다 불러온 뒤·화면 전환 뒤에도 다시 맞춤

## v3.9 — 장군 띠 배너 · 왕마다 다른 컷인 · 미니(히어로)/홍구(무협)
- 장군: 화면 전체 대신 위쪽 띠 배너(상대 정보 줄 자리, 1.5초) — MJ.Special.banner. 외통(승리)·등장만 화면 전체 컷인
- 왕마다 다른 컷인: special.js KING_THEME 각 줄의 enter(등장) · font(글자) · sfx(소리) · motion(캐릭터 동작)
  - enter: drop holo vs wave power zoom pop spin brush spot portal hero wuxia
  - font: metal led fight wanted serif cute comic brush
- 미니 = 만화 히어로: 만화책 배경(폭발 광선·망점), 만화 효과음 글자 '슈웅! 번쩍! 쾅!', 말풍선
- 홍구 = 무협 장수: 한지 위 먼 산·붉은 해·먹물 붓질, 붓글씨(나눔 붓글씨), 비취 잎, 붉은 낙관 도장 '쿵'
- 효과 탭 컷인 미리보기: 장군 배너 → 외통 컷인 순서로 보여 줌

## v3.9.1 — 홍구 그림 교체 (열대 휴가 왕)
- 홍구 그림만 새 시트로: assets/images/pieces/chibi/hongu_cho.webp(楚) · hongu_han.webp(漢), skins_pack6.js 의 king-chibi1 sprite
  - 가공: tools/sheet_extract/hongu_seg.py → build_hongu.py
  - 칸 번호 조각 지우기(clean), 넓은 풍경은 캐릭터 기준으로 자르기(narrow)
  - 시트의 공격 줄은 캐릭터가 작아 크기가 튀어서, 같은 크기의 지팡이 휘두르기·빛 모으기 동작으로 공격을 구성
  - 바위 문·갈라진 장기알·파도만 있는 칸, 궁극기 줄은 쓰지 않음

## v3.10 — 케이팝 스타즈 · 무협 전설 스킨
- `js/data/skins_pack12.js`: 스킨 idolstar(케이팝 스타즈)·wuxia(무협 전설) + 왕 센터 퀸·무림맹주
  - 그림: assets/images/pieces/idolstar/, wuxia/ — 가공 tools/sheet_extract/idolwx_seg.py → build_idolwx.py
  - 스포트라이트 상자가 낀 시작 장기알은 되돌아가기 줄의 깨끗한 장기알로 대신(REV), 깨진 칸·빈 장기알·구석 표식은 SEL 표에서 뺌
  - 센터 퀸의 이동 줄은 무대 길이 함께 그려져 크기가 튀어서 대기 동작으로 대신
  - army_seg.HOLE_MAXD: 검은 머리처럼 배경과 다른 어두운 색을 구멍으로 지우지 않게
- 효과음: make_skin_sfx.py 의 *_idolstar, *_wuxia / 컷인: special.js KING_THEME 의 idolstar-king(무대 조명), wuxia-king(먹물·붓글씨)

## v3.11 — 블리치 · 한국 요괴 스킨 · 카카오톡 화면 수정
- js/data/skins_pack13.js: 기물 스킨 `bleach`(블리치), `yokai`(한국 요괴) + 궁 `bleach-king`(총대장 사신), `yokai-king`(동해 용왕)
- 가공: tools/sheet_extract/bleachyokai_seg.py → build_bleachyokai.py (army_seg.NO_BOX: 칸에 꽉 찬 그림은 안쪽 자르기 끔)
- 피격 줄이 없는 요괴 기물은 쓰러짐 첫 두 장면을 피격으로 씀
- 카카오톡: 기본 브라우저로 넘기기 없앰(게임 주소가 안 열림). 카카오톡 안에서 바로 방 참가, 아래 도구 막대만큼 자동으로 화면을 올림
- 설정 → 📏 화면 아래 여백(자동/0/24/48/72/96) — settings.bottomInset

## v3.12 — 기 워리어즈 Z 스킨
- js/data/skins_pack14.js: 기물 스킨 `kiwarriors` + 궁 `kiwarriors-king`(우주 무신)
- 가공: tools/sheet_extract/dbz_seg.py → build_kiwarriors.py (빛이 큰 차·포·마·상·사 시트는 NO_BOX, 사 시트는 9칸)
- 쓰러짐 마지막 칸(시트 워터마크)은 뺌

## v3.13 — 스킨 정리 · 왕 세트 이름
- 삭제: 기물 스킨 원피스(pirates)·케이팝 아이돌(idol)과 그 세트 왕, 왕 기물 루피·류·세이버·나루토·마리오·세피로스
- 꾸미기 → 왕 카드: '공용' 대신 세트 기물 스킨 이름 표시 (같은 그림 폴더, `<스킨id>-king`, 또는 king.set 으로 연결)
- v3.13.1: 케이팝 스타즈(idolstar)와 센터 퀸 다시 살림

## v3.14 — 기물 다듬기 · 화려한 판 보완 · 편의 기능
- tools/trim_frames.py: 깨진/조각 프레임 빼기 (kof 사·상, 중세 포, 주식 상, 조선 포, 축구 상)
- renderer.js veil(): 그림 판의 칸 영역을 그림 복잡도에 따라 자동으로 색 빼기·어둡게 (설정 boardCalm: off/auto/strong)
- 화려한 판에서는 장기알 뒤에 어두운 받침 (설정 pieceBack 으로 항상 켜기)
- 메뉴 → 📜 수순 기록, 무르기 확인(설정 undoConfirm)
- 꾸미기: 장기판·왕·기물 탭에 묶음 칩·이름 검색·⭐ 즐겨찾기(settings.favs)
- v3.14.1: 가로 화면(폰 눕힘·폴드 펼친 화면 가로)은 html.wide 로 판 왼쪽·메뉴 오른쪽, 높이 낮으면 html.short 로 촘촘하게. 회전 직후 높이를 여러 번 다시 잼(고정 막대로 실제 높이 측정). 카카오톡 가로 아래 여백 자동 40

## v3.15 — 선공 미니게임 6종
- js/net/firstmove.js v2: 룰렛으로 게임 뽑기 → 🪙 장기알 던지기 · 🎯 타이밍 멈추기 · ✊ 가위바위보 · 🎴 기물 카드 뽑기 · 🎲 주사위 대결 · ⚡ 반응 속도
- 방장이 결과를 정해 보냄(카드 패·주사위 눈·반응 신호 시간). 새 메시지: cpick/card, roll/dice, rt/react
- FX: 파티클 캔버스(폭발·고리·꽃가루), 판정 도장 글자, 진동

## v3.16 — 넓은 화면 옆 칸 (폴드 펼침·가로)
- js/ui/sidepanel.js: 👑 양쪽 왕 초상(애니 왕은 대기 동작)+대사 말풍선 · 🎬 방금 움직인 기물 클로즈업 · ⚔️ 잡은 기물 진열대(점수 합계)
- 가로(html.wide)는 오른쪽 칸 가운데, 세로인데 폭이 남으면(#scr-game.roomy) 판 오른쪽에 칸 추가. 높이가 모자라면 h2/h1 로 왕 카드·클로즈업부터 숨김
- #scr-game .gbg: 고른 장기판 그림을 흐리게 번진 배경. 그림 판의 판 바깥 여백도 같은 그림을 흐리게 채움(renderer)

## v3.17 — 휴대폰 성능
- assets.js: 기물 애니 시트 메모리 한도(휴대폰 260MB, 그 밖 700MB). 지금 꾸미기 시트는 고정, 나머지는 오래 안 쓴 것부터 놓음(3초마다 정리). MJ.Assets.debugInfo()
- screens.js thumbPiece: 카드 썸네일 보관(시트를 놓아도 다시 안 불러옴)
- renderer.js: 직전 수 경로의 매 프레임 shadowBlur 제거, 기물 캐시는 이 판에 쓰는 그림이 로드될 때만 비움, 크기 바뀌면 캐시 비움
- game.js hudTimer: 0.25초마다 바뀐 글자·막대만 고침
- sidepanel.js: 같은 장면이면 다시 안 그림 · CSS: 터치 기기에서 backdrop-filter 끔, 안 보이는 화면 content-visibility
- pieceart.js: 굽힌 프레임 캐시 260 → 180

## v3.18 — 휴대폰 가벼운 그림 · AI 성격 · 멀티 재접속
- tools/make_small_sheets.py: 모든 기물 시트의 절반 크기본 X_s.webp (메모리 1/4). 새 시트를 넣으면 이 스크립트를 한 번 돌리세요
- config.js MJ.smallSheets(): 휴대폰(터치 + 화면 1100px 미만) 또는 메모리 4GB 이하면 작은 시트. 설정 '기물 그림 품질'(자동/고화질/가볍게) · 시트 원본 칸 크기 sp.fw/sp.fh
- AI: 난이도 '연습'(일부러 많이 봐줌) · 성격 장군광/사냥꾼/기교형/졸 돌격 추가
- 멀티 재접속 이어하기: 둔 수마다 localStorage 'mj-online-session' 저장(30분). 다시 켜면 이어서 두기 → 방장은 같은 방 코드를 다시 열고, 참가자는 그 방에 다시 들어감 → 방장이 판을 맞춰 보냄

## v4.0 — 정리 · 확장 구조
- 안 쓰는 파일 정리: 지운 스킨(원피스·케이팝 아이돌·메카닉 사막)·지운 왕 6명·옛 홍구 시트·흑성요새 판 그림·쓰지 않는 효과음, 개발용 임시 파일(*.pkl, 확인용 jpg, __pycache__)
- 효과음 묶기: 스킨마다 낱개 5~8개 → pack_{스킨}.mp3 한 개 (tools/pack_sfx.py, audio.js 항목은 sprite/start/dur). 올릴 파일 수 507 → 약 440
- 새 스킨 팩 자동 만들기: tools/packs/<팩>.json + tools/sheet_extract/pack_build.py → js/data/packs/<팩>.js 와 index.html PACKS 자리에 자동 등록
- king.theme: 왕 컷인 색·연출을 팩 파일 안에 바로 적을 수 있음 (special.js KING_THEME 를 안 고쳐도 됨)
- tools/check_project.py: 빠진 파일·안 쓰는 파일·올릴 파일 수 점검
- 시트 불러오기: 파일 경로 또는 tools/sheets/ 안 파일 이름으로도 (업로드 폴더가 없어도 됨)
