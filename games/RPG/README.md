# 대전 영웅전 v24

## 음식값, 고친 오류, 난이도 (v38)
- 음식값: `js/ui/camp.js` 의 FOODUP(meal 주막 한 끼, feast 한 상과 열차표, bite 전투에서 먹는 음식). 전투 횟수마다 조금씩 오르고 상한이 있다
- 지난 전투를 다시 하면 싸우며 번 금 50%, 마을 세금 30%
- 이야기 레벨 chapLv: `js/story/00-base.js`. 자유 공략 전장은 lv 가 없으니 반드시 stLv 로 셈할 것
- 전장별 난이도: `js/story/32-tune.js` 맨 아래, 막바지는 `js/game/units.js` 의 BAL.story

## 일기토, 소문, 자라는 친구들 (v37)
- `js/scene/ilgi.js` 일기토: 무력·민첩·지력으로 합마다 승패를 가른다(K_ 숫자, MV 싸움법, edge·prob 셈, MOVE 연출)
- `js/ui/rumor.js` 소문: L 이야기 36편, Q 보답의 크기와 확률, give 보답의 갈래
- `js/ui/grade.js` 주인공의 강함(표시), 친구들의 자라는 등급(steps, palMul) / `js/data/leads.js` 의 LEADP(주인공의 힘), LEADGR(잰 승률)
- `js/game/units.js` 의 BAL.story 본편 전장의 적에게만 더하는 힘
- `js/story/37-errands.js` 의 CHRK, CHUP, chPrize 이어지는 의뢰의 등급과 보수
- `js/game/ai.js` 의 Encore 앙코르를 누구에게 걸지, aiRun 받은 부대가 바로 이어서 움직이기
- `js/data/gear.js` 의 ODDS, gradeCap 장비 등급의 확률과 상한 / `js/ui/town2.js` 의 SEED 텃밭, sendGold 귀빈 보내기

## 범위 기술의 균형과 계산 바로잡기 (v36)
- `js/game/rules.js` 의 WIDE(닿은 수에 따른 몫, 가장자리, 같은 차례에 또 맞을 때), wideMul, ranOf(이번 차례에 옮긴 거리)
- `js/data/balance.js` 의 SKCAP 에 sweep(제 둘레를 휩쓰는 기술의 한 방 상한)
- `js/ui/foresee.js` 예상 창은 실제 전투와 같은 차례로 병사 수를 줄여 가며 셈한다
- `js/game/ai.js` 의 spread(상대가 범위 기술을 쓸 수 있으면 적이 덜 뭉친다)

## 무한전장, 의뢰 보수, 새 인물 (v35)
- `js/game/endless.js` 무한전장: 패배할 때까지 이어지는 층(REST 쉬는 턴, AWAY 적이 나타나는 거리, OLD 이미 넘은 층의 보상), 쌓은 보상의 정산
- `js/story/37-bounty.js` 의뢰 보수: 갈래(WAY), 물건(POOL), 등급별 장비(GQ, SURE)
- `js/ui/town2.js` 의 gearPlan 최적 장비 나누기. 「모두」 단추 셋이 gearAll 하나를 쓴다
- `js/data/people5.js` 새 인물 마흔 사람, `js/story/41-newfaces.js` 이야기 네 편, `js/ui/guests5.js` 귀빈의 물음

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

## 전투와 표현 (v11)
- `js/data/ownskills.js` 네 주인공 전용 무공(동네 이름의 초식·비기·오의), `js/scene/own-fx.js` 그 연출, 소리는 `assets/sfx/own_*.mp3`
- `js/ui/bakery.js` 특별 상인 빵수레. 가게 이름은 맨 위 `BAKERY.n` 한 곳에서 바꿉니다
- `js/game/command.js` 위임과 자동 진행(Relay), `js/game/ai.js` 물러나 치료하기(Heal)
- `js/game/autosave.js` 최근 플레이 자동 저장과 전투 중 저장
- `js/engine/blocks.js` 여러 칸짜리 건물, `js/engine/regalia.js` 전직 단계별 차림새
- `js/scene/duel-styles2.js`, `js/scene/field-skill2.js` 스킬 전용 연출과 계열별 마무리
- `js/story/26-starfall.js` 추가 이야기와 이어짐 손질

## 합체기와 시험 (v12)
- `js/data/unison.js` 합체기 짝(`PAIRS`에 한 줄 추가)과 규칙, `js/scene/unison-fx.js` 컷인과 연출
- `js/game/trial.js` 전직 시험 셋(벽·바람·거울)과 변신 장면
- `js/game/stance.js` 병사 진형 다섯(기본·쐐기·방패벽·학익·산개)과 상성
- `js/data/ownskills.js`의 `BRANCH` 전용 무공 갈래(위력형·보조형)
- `js/ui/vendors.js` 대전 명물 상인 넷, 음식 12가지, 미식 도장

## 파견, 막사 대화, 소리 (v17)
- `js/ui/dispatch.js` 점령지 파견(동네 성격 DKD, 벌이 gain, 습격 stage)
- `js/ui/campfire.js` 본진의 밤 그림과 말 걸기 / `js/story/35-campfire.js` 대사(CF_SOLO 혼자, CF_PAIR 짝, CF_ASK 물음, CF_BUB 말풍선, CF_BAT 전투 이야기)
- `js/engine/audio.js` 곡별 크기 맞춤(TRIM), 끊김 없는 되풀이, 효과음 앞부분 자르기(trimIn), 큰 소리 때 음악 낮추기(duck), 크기 조절(G.opt.bv, sv)
- `assets/amb/bonfire.mp3` 직접 만든 모닥불 소리

## 경험치, 금의 흐름, 편의 (v16)
- 경험치: `js/game/battle.js` 의 dmgExp(입힌 피해), hitExp, killExp
- 금: `js/ui/camp.js` 의 goldMul(버는 금), usePrice(소모품 값), `js/data/gear.js` 의 sellP(되파는 값)
- `js/ui/helper.js` 전직 표시와 안내, 본진의 지금 할 일, 군자금(Supply), 추천 편성
- `css/ui8.css` 위 화면들의 모양과 글자 밝기

## 두 번째 걸음과 녹스의 만화 (v15)
- `js/ui/legacy.js` 회차 특전: 물려받는 장비 하나와 기억(PERKS), 끝에서 고르는 두 갈래
- `js/story/34-second.js` 결말을 본 사람에게만 열리는 대사, 녹스와의 문답(zq), 이름 짓기(zx), 숨은 결말(e_name)
- `js/scene/scenes8.js` 막간 만화 「이름 없는 목소리」와 숨은 결말의 삽화

## 적장 등장과 결말 뒤 이야기 (v14)
- `js/scene/bossin.js` 적장 등장 장면과 전용 곡 (BOSSIN 표에 한 줄)
- `js/story/28-epilogue.js` 결말 뒤 동료들의 뒷이야기와 「함께 걸어온 길」
- `js/story/29-battles.js` 말로만 지나가던 순간을 싸우는 전장 넷 (x2b, x5, dk0, zb)
- `js/scene/impact.js` 무기와 갑옷에 따라 달라지는 타격 파편, 소리, 흉터
- 위임 부대의 음식 사용은 `js/game/ai.js` 의 Eat, 비급 효과 감소는 `js/ui/unit.js` 의 scrollExp

## 이음새와 풍경 (v13)
- `js/story/27-seams.js` 고른 길에 따라 어긋나던 대사를 맞추고 사이 장면을 잇는 곳
- `js/scene/vista.js` 부대 전투의 하늘·능선·도시·상징물과 바닥
- `js/scene/polish.js` 필드 바닥의 테마별 결
- `js/story/32-tune.js` 전장별 난이도 보정(다시 측정)

## 출처
배경·이펙트·음악·효과음은 OpenGameArt CC0, 아이콘은 game-icons.net(CC BY 3.0), 지도는 통계청 SGIS(공공누리 1유형)와 vuski/admdongkor(CC BY 4.0)입니다.

## 하늘, 동료의 이야기, 전투 속 대사 (v18)
- `js/game/sky.js` 흐르는 시간(여섯 턴마다)과 날씨 예보, 물가가 넓어지는 규칙, 출진할 때 고르기. 명중은 Sky.hit, 피해는 Sky.mul
- `js/story/36-companions.js` 동료 스무 명의 개인 이야기와 전용 장비(`comp` 한 덩어리가 한 편) / 여는 곳은 `js/ui/companion.js`
- `js/scene/banter.js` 전투 속 대사(RIV 원수·인연의 만남, AST 협공, BTR 그 밖)

## 전투와 성장 손질, 의뢰, 명마, 사계절 (v19)
- `js/game/tempo.js` 적이 나눠 오는 물결(Wave), 행동 되돌리기(Undo, 횟수 UNDON)
- `js/game/rules.js` 장수가 병사 사이를 지날 때(SWEEP, CHIP), 바로 앞에서 쏘는 불리함(pointBlank) / 장면은 `js/scene/duel.js`의 troops, mob, wade, shot
- `js/data/skfix.js` 공격 스킬의 최저 위력 / `js/game/growth.js` 필요 경험치 xpNeed, 배율 xpGap
- `js/story/37-errands.js` 의뢰 30종과 게시판, 난이도와 보수 / `js/ui/innhouse.js` 주막 고용 값과 훈련장 / `js/ui/playyard.js` 놀이마당
- `js/ui/stable.js` 명마(HORSE)와 마구간 / `js/engine/season.js` 사계절(SEASON)

## 장수의 무기와 무예, 새 전투 연출 (v20)
- `js/data/arms.js` 장수마다 애병, 무기 특성(WPK), 고유 직함, 고유기 / `js/engine/weapons2.js` 애병 그림 / `js/ui/armory.js` 화면
- `js/data/skills3.js` 계열 무예 80종(LINESK, 배우는 레벨과 전직 단계), 고유기 만들기(SGC, SIGLV) / `js/game/learn.js` 습득과 무기 특성 계산
- `js/data/joseon.js` 조선 인물 22명, `js/story/38-joseon.js` 조선 전장 넷, `js/ui/guests2.js` 주막 손님 대사
- `js/scene/blade-fx.js` 검광, 불꽃, 먹, 짐승 효과 / `js/scene/duel-styles3.js` 고유기와 무예의 전용 장면

## 보완 (v21)
- `js/game/skillpick.js` 어울리는 스킬 여덟 개 고르기. 직접 고른 장수(c.sm)는 건드리지 않음
- `js/game/ai.js` 지켜야 할 사람(ward), 호위 대상(wary), 목적지로 가는 걸음(prog), 끝을 보는 판단(bold)
- `js/story/32-tune.js` 전 전장 재측정 보정값(F)

## 두 번째 모습과 성장 (v22)
- `js/game/phase.js` 두 단계로 싸우는 적장(XFORM 표) / `js/story/39-joscomp.js` 조선 동료 이야기 여섯
- `js/game/learn.js` 애병의 성장(Arm.NEED, MULT), 장수별 손질(ADJ) / `js/ui/armory.js` 애병·고유기 갈래 화면
- `js/scene/peek.js` 기술 미리보기 / `js/game/smooth.js` 그래픽 품질 자동 조절
- `js/game/units.js` 적의 힘(BAL.hard), `js/game/rules.js` 직접 지휘 효과(inCmd)

## 균형과 사거리 (v24)
- `js/data/balance.js` 스킬 책략 소모·위력·한 방 상한을 한곳에서 조정(COST, POW, SKCAP, HITCAP)
- `js/game/rules.js`의 TRNG 병사 병과별 사거리. 장수와 병사 가운데 닿는 쪽만 싸운다(whoHits)
- `js/game/core.js`의 HPX 전체 HP 배율, `js/game/battle.js`의 AGAIN 주인공 재행동 간격
- `js/game/ai.js`의 Vary 자동·위임 부대가 상황에 맞는 기술을 번갈아 쓰게 하는 규칙
- `js/story/30-scale.js` 전장 크기, `js/story/32-tune.js` 전장별 난이도 보정
- `js/story/40-talks.js` 동료와의 문답(대답에 따라 유대가 오르내림), `js/ui/town2.js`의 SEED 씨앗과 수확

## v25에서 더한 파일
- `js/game/squads.js` 적의 자리: 두세 부대씩 무리 짓기, 출발지에서 목표까지 길을 따라 벌여 세우기, 지킬 인물의 자리
- `js/story/30-town.js` 넓어진 전장을 지역에 맞는 건물·공원·주차장·숲·논밭으로 채우기 (소품 그림은 `js/engine/props.js`)
- `js/ui/scout.js` 정찰 보고, `js/ui/place.js` 부대 직접 배치, `js/ui/minimap.js` 미니맵, `js/ui/effects.js` 싸울 때 받고 있는 효과
- `js/ui/simple.js` 심플 모드(전투 장면 안 보기)
- `css/ui11.css` 위 화면들의 모양

## 계략·병사 균형과 전장 정리 (v32)
- `js/data/balance.js` REACH(기술별 최대 사거리), MAGC(계략 책략 소모), MPB(책략 그릇), SKCAP의 wide·spell(계략 한 방 상한)
- `js/game/rules.js` MAGP(지력 공격 배율), MPR·mpTurn(턴마다 책략 회복 상한) / `js/game/core.js` MDK·mdfOf(마법 방어), TRUP(병사 활약)
- `js/game/siting.js` 특수 건물이 막히거나 가려지면 트인 칸으로 옮기기 / `js/game/gimmick.js`의 Gim.spots(보물·사건 자리), GOB(황금 도깨비)
- `js/data/gear.js`의 SHOPX 상점 등급별 값 배율(되파는 값과 무관) / `js/ui/stable.js`의 feedall 모두에게 당근
- 최근 쓴 기술 순서: `js/game/input.js`의 noteSk(c.rs), `js/ui/battle-hud.js`의 recentOf
- `js/ui/town2.js`의 gearOrder 최적 장비를 고르는 차례(주인공, 등급, 맨몸 전투력, 최근 출전, 레벨)
- `js/ui/dispatch.js` 파견: 대전의 동네(dj)와 오산 길목(north). 대전에 닿으면 길목은 교역로(FAR)가 된다
- `js/ui/place.js` 배치 목록 넘기기(휠, 끌기, 화살표)

## 위임 목표·대기 부대·범위 표시·귀빈 (v33)
- `js/game/ai.js`의 Loot·Goal(위임 「목표」: 보물과 승리 조건만), Split(「목표」 부대끼리 길 나누기), Rouse(기다리는 적이 나서는 턴)
- `js/ui/battle-hud.js`의 areaT·areaG·areaL 스킬의 사거리와 범위 표시(모든 화면이 함께 쓴다). 모양은 `css/ui13.css`
- `js/ui/town2.js`의 FAVN(등급별 필요한 호감과 예물 배율), TALKF(이야기 호감), GIFTQ(선물 호감), joinGold(예물)

## 후반 전장 확대와 배치 점검 (v34)
- `js/story/30-scale.js`의 LATEN(장마다 적 부대·땅·출전 한도), LATESZ(작은 싸움 0, 보통 1, 큰 싸움 2), LateF.waves(증원) / 난이도는 `js/story/32-tune.js` 맨 아래의 F34
- `js/game/siting.js`의 Site.stand(부대가 서도 되는 칸), Site.settle(모든 부대의 자리 고치기) / `js/game/battle.js`의 freeNear
- `js/story/37-errands.js`의 PER·QPAY·QXP 의뢰 횟수와 보수, 경험치 / RKN·RKTOWN·RKCAP 의뢰 등급 일곱과 마을 단계별 확률
- `js/ui/camp.js`의 Muster 출진할 장수의 차례와 처음 고르는 사람
