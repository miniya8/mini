# 세미니 영웅전 v10

## 실행
- 압축을 푼 뒤 `index.html`을 크롬 같은 브라우저로 엽니다. 설치할 것은 없습니다.
- 글꼴은 인터넷에서 받아 옵니다. 연결이 없으면 기기의 기본 글꼴로 나옵니다.

## 기록
- 이 파일로 열면 기록은 그 브라우저에만 저장됩니다. 클라우드 보관은 Claude에서 열 때만 됩니다.
- 하던 기록을 옮기려면 원래 게임의 설정에서 기록 코드를 복사하고, 여기 타이틀의 「기록 코드」에 붙여 넣습니다.

## 폴더
- `js/story` 이야기와 전장, `js/data` 인물·병과·장비, `js/game` 규칙, `js/scene` 전투 장면과 배경, `js/ui` 화면, `js/engine` 그림과 소리
- `assets` 그림과 음악, `css` 화면 모양
- 스크립트는 `index.html`에 적힌 순서대로 읽어야 합니다.

## 마을과 성장 (v10)
- `js/data/warriors3.js` 고려·조선·삼국의 새 장수와 장식 단계, `js/data/gear3.js` 새 장비·한 벌·도구·재료
- `js/game/awaken.js` 장수 각성, `js/game/after.js` 전리품 상자와 식사 효과, `js/ui/town2.js` 마을·시장·공방·주막·텃밭·회관
- `js/engine/nature.js` 나무·들꽃·날씨·시간대, `js/story/33-nature.js` 옹달샘·꽃밭·서낭당 배치

## 출처
배경·이펙트·음악·효과음은 OpenGameArt CC0, 아이콘은 game-icons.net(CC BY 3.0), 지도는 통계청 SGIS(공공누리 1유형)와 vuski/admdongkor(CC BY 4.0)입니다.
