# 대전무쌍

대전 영웅전(games/RPG)의 장수들로 싸우는 3D 무쌍 액션. 혼자, 협동(최대 4명), 대전(청군 대 홍군)을 지원한다.

## 실행
- 사이트에 올리면 `games/무쌍/index.html` 주소로 바로 열린다.
- PC 폴더에서는 `실행.bat` 을 두 번 누른다. (3D 파일은 브라우저가 `file://` 로 못 읽어서, 내 컴퓨터 안에서만 도는 작은 서버를 켠다)

## 폴더
| 폴더 | 내용 |
|---|---|
| `js/data` | **숫자와 글은 대부분 여기**. `heroes.js` 장수·적장·정예 능력치, `moves.js` 공격과 기술, `stages.js` 전장과 사건, `looks.js` 생김새와 병사 색, `icons.js` 단추 그림 |
| `js/game` | 규칙. `battle.js` 판정·피해, `fighter.js` 장수 조작과 상태, `army.js` 병사, `ai.js` 적장·컴퓨터 장수, `director.js` 거점·사기·승패 |
| `js/gfx` | 그림. `looks.js` 머리·투구·무기 조립, `actor.js` 장수 움직임, `crowd.js` 대군단, `fx.js`·`elements.js` 이펙트, `world.js`·`buildings.js` 전장, `renderer.js` 화질·카메라 |
| `js/net` | 멀티. `room.js` 방·공개 대기방·재접속, `invite.js` 카톡·QR 초대, `sync.js` 전투 맞춤 |
| `js/ui` | 화면. `hud.js` 전투 표시, `menu.js` 메뉴·대기방·결과 |
| `js/core` | 불러오기, 소리, 조작, 저장 |
| `css` | `base.css` 바탕, `hud.css` 전투 화면과 단추, `menu.css` 메뉴 |
| `assets` | `models` 3D, `textures` 땅·이펙트, `portraits` 초상, `audio/bgm`·`audio/sfx` 소리 |
| `lib` | 외부 라이브러리 / `tools` 이펙트 그림을 합치는 도구 |

## 자주 고칠 곳
- 장수 능력치: `js/data/heroes.js` 의 `HEROES` (hp, atk, def, spd, unlock)
- 장수 추가: `heroes.js` 와 `looks.js` 에 한 줄씩, `moves.js` 의 `ART` 에 전법 셋과 무쌍, `icons.js` 에 `a_이름0~2`, `assets/portraits/이름.webp`
- 전장 추가: `js/data/stages.js` 의 `STAGES` 에 한 덩어리 (사건에서 쓰는 기능은 `js/game/director.js` 맨 위)
- 거점: `stages.js` 의 `b(이름, x, z, 반지름, 갈래)`. 갈래는 `camp` 병영(아군이 계속 나옴), `supply` 보급소(체력 회복), `arms` 무기고(공격력). 병사 수는 `crowdK`, 지키는 정예는 `elite`
- 정예: 능력치 `heroes.js` 의 `e_`로 시작하는 줄, 기술 `moves.js` 의 `BOSS`(정예의 기술), 생김새 `looks.js` 의 `eliteLook`
- 병사의 적극성: `js/game/army.js` 의 `SIGHT`(알아채는 거리)·`AK`(공격 갈래)·`think`, 한꺼번에 덤비는 수는 `battle.js` 의 `DIFF` 에서 `tok`
- 역습 부대의 잦기: `js/game/director.js` 의 `war`
- 난이도: `js/game/battle.js` 의 `DIFF` / 적장 체력 배율: `js/game/fighter.js` 의 `o.boss ?`
- 단추 자리와 크기: `js/core/input.js` 의 `PAD`
- 화질: `js/gfx/renderer.js` 의 `QUALITY`
- 멀티 인원·판 번호: `js/net/room.js` 의 `NET`. 주고받는 내용을 바꾸면 `ver` 와 `prefix` 의 숫자를 올린다(옛 화면과 섞이지 않게)

## 멀티의 구조
- 서버 없이 기기끼리 직접 잇는다(PeerJS). 연결을 맺을 때만 PeerJS 의 공개 중개 서버를 쓴다.
- 방장 기기가 병사·적장·승패를 셈한다. 맞았는지는 맞는 사람의 기기가 정해서 회피와 받아치기에 지연이 없다.
- 손님이 끊기면 컴퓨터가 잠시 맡고, 다시 이어지면 돌려받는다. 방장이 나가면 방이 닫힌다.

## 출처
- 캐릭터·움직임·소품: KayKit Adventurers, Skeletons, Medieval Hexagon (Kay Lousberg, CC0)
- 땅 무늬: ambientCG (CC0)
- 음악: jrpg-epic-rock-battle-theme-1, epic-combat, the-final-battle, final-stand, determined-pursuit (OpenGameArt, CC0), 대전 영웅전의 CC0 음악
- 효과음: OpenGameArt CC0 (rubberduck 80 RPG SFX·breaking/falling/hit, StarNinjas sword, swishes 외), 대전 영웅전의 효과음
- 이펙트 조각: 대전 영웅전 assets (OpenGameArt·Kenney CC0)
- 초상: 대전 영웅전의 그림 코드로 만든 그림
- 아이콘: game-icons.net (CC BY 3.0) Lorc, Delapouite 외
- 라이브러리: three.js, PeerJS, qrcode-generator (MIT)
- 글꼴: Black Han Sans, Noto Sans KR (SIL OFL, Google Fonts)
