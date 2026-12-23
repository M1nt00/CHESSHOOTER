# 코드 지도

`index.html`을 처음부터 다 읽지 않고도 고칠 곳을 찾기 위한 문서다. 줄 번호는 고칠 때마다 밀리므로 **함수 이름과 상수 이름으로 찾는다**(`grep -n "function foeUpdate" index.html`). 구조를 바꾸면 이 문서도 같이 고친다.

## 파일

| 경로 | 내용 |
|---|---|
| `index.html` | 게임 전체. `<script>` 하나에 약 3,180줄. 빌드 과정 없음 |
| `assets/*.png` | 게임이 읽는 그림. 아래 "그림" 참고 |
| `assets/make-*.js` | 그림을 만드는 스크립트. `node assets/make-xxx.js`로 미리보기, 일부는 `export`를 붙여 게임용 그림을 낸다 |
| `assets/*_preview.png/.gif` | 미리보기. 게임은 쓰지 않는다 |
| `assets/Galmuri9.woff2` | 강화 카드의 한글 글꼴 (SIL OFL) |
| `docs/DESIGN.md` | 기획서 (규칙과 수치) |
| `sfx-pick/` | 소리 고르던 페이지. git에 올리지 않는다 |
| `.claude/launch.json` | 미리보기 서버 "chesshooter" (python http.server, 8123번) |

## index.html의 순서

위에서 아래로 이렇게 놓여 있다. 괄호 안은 찾을 때 쓸 이름이다.

1. **상수** (`const T = 16` 부터): 이동, 적 여섯 종의 수치(`ENEMY_MS`, `ROOK_*`, `KNIGHT_*`, `BISHOP_*`, `KING_*`, `QUEEN_*`), 예고(`TELE_*`), 하트 도트(`HEART`), 탄창·장전
2. **강화 카드** (`const UPS`): 카드 목록, `rollCrit`(치명타 굴림, 결정타는 `sure`, 쏜 수는 `beat`), 번개 빌드의 값(`chain`, `chainN`, `volt`, `sky`, `skyT`, `overload`, `storm`, `wrath`, `arcs`)과 급소(`weak`), `resetUps`, `choose`
3. **방과 화면 상수** (`PAD`, `VIEW`, `SIZE`, `FOE_AREA`, `WAVE_AREA`, `OBST` …)
4. **그림 읽기** (`const img`, `pawn`, `foeRook` …, `pic(f)`: 적 종류 → 그림) 이미 있던 그림 파일을 고치면 `ART`를 1 올린다. 안 그러면 브라우저가 예전 그림을 계속 보여 준다.
5. **기본 도우미와 상태 변수** (`unit`, `at`, `foeAt`, `let p, foes`, `depth`, `waves`, `spawns`, `obstacles`, `grid`, `shot`, `tracers`, `beams`, `bolts` …)
6. **회복 방** (`HEAL_EVERY`, `grail`, `GRAIL`)
7. **보스 상수** (`BOSS_*`, `handImg`, `SFX`/`sfx`, `DEEP_*`, `TENT_*`, `EYE_*`, `tentImg`, `eyeImg`, `newDeep`, 시계: `CLOCK_*` `GEAR*` `CUT_*` `SLOW_*` `RAGE_*`(2단계 전환 연출) `handAt`(두 손을 마지막으로 그린 자리) `newClock` `gearOn` `clockSlow`(지금의 감속 비율), `lastBoss`, `DIE_MS`, `let boss`, `bossAt`)
8. **플레이어 상태** (`tremor`, `shake`, `dead`, `promo`, `ammo`, `reload` …), `doorX`, `blocked`, `freeCell`, `breakCrate`
9. **특수 능력** (`whiteOf`, `useSkill`, `promoBurst` 등장 충격파, 그림은 `drawBurst`. 처치 연장은 `hurtFoe` 안에 있다). **전용 강화**는 강화 카드 옆의 `MASTERY[말]`(조건), `tally`(기록, localStorage `chesshooter.pawn`), `record`(기록과 해금 알림), `mastered`. `resetUps`가 폰의 `crowned`/`under`/`rage`, 나이트의 `fork`/`smother`/`tour`, 룩의 `backrank`/`skewer`/`battery`, 킹의 `tempo`/`stalemate`/`gambit`을 켠다. 킹의 **오포지션**은 `guardUp`(켜기) → `hitPlayer` 안의 `parry`(막기, 상대마다 한 번) → `stepRipostes`(받아치기. 적의 차례가 다 돈 뒤에 때린다), `stepGuard`(끝나면 대기시간), 그림은 `drawGuard`. **스테일메이트의 장면**은 `drawStalemate`가 화면의 다른 것을 모두 그린 뒤에 흑백으로 덮고 킹만 다시 그린다. 시각은 `drawnT()`, 단계는 `DRAWN_*`이고 `freeze`로 게임을 멈춰 둔다. 쓴 뒤의 킹은 `mendedKing`(금빛 금). `record`는 고른 말의 조건만 기록하고, 룩과 킹의 해금(`ROOK_GOAL`, `KING_GOAL`)만 어느 말로든 기록한다. 말의 이름과 해금 조건은 `HERO_NAME`/`HERO_GOAL`, 열렸는지는 `openHero`. 아이콘 `MASTER_ICONS[말]`는 `MASTERY`와 같은 순서. **나이트**: 고른 말은 `hero`, 말마다 다른 수치는 `resetUps`. `knightly()`가 참인 곳만 폰과 다르게 돈다. `aim`(겨눈 칸), `shells`(나는 유탄), `leapStart`/`leapLand`/`leapTo`, `combo`(다시 뛸 수 있는 시간), `stepKnight`(매 프레임 진행), 그림은 `me`, `drawLauncher`, `drawShell`. **룩**: `rooky()`, `balls`(나는 포탄), `stepBalls`, `halts(x, y)`(탄이 멈추는 칸. 프로모션도 쓴다), `drawBall`, `drawBoom`(포구의 불꽃과 연기, 시각은 `boomT`). 대포도 `drawLauncher`가 그린다. 말마다의 기본 수치는 `STATS`, 도달한 방의 기록 이름은 `ROOM_KEY`. **킹**: `kingly()`, 검은 `saber`(각도와 벤 시각), `stepSaber`가 움직이고 `drawSword`(적 킹과 같이 쓴다)와 `drawSwing`(칼자국)이 그린다. 맞는 처리는 `cutCells`(멈칫, 움찔, 벤 자국 `cuts`), 벤 자국 그림은 `drawCut`. 탄창이 0이라 `ammo`를 보는 곳은 `kingly()`를 함께 본다. 총 전용 카드는 `need: armed` **캐슬링**: `slide`(돌진 중인 상태), `slideStart`가 자리를 미리 옮기고 `slideDraw`가 그림 자리만(`fx`/`fy`, `t: 0`) 달리게 하며, `stepSlide`가 상자와 톱니를 치고 `slideEnd`가 피해·기절·장전을 한다. 끌려가는 적은 `held`라 `foeUpdate`가 건너뛴다. `leap`을 막는 자리(이동, 사격, 피격, 새 방)는 `slide`도 똑같이 막아야 한다. 스큐어는 `piercing`, 배터리는 `ghostT`와 `wait`/`echo`가 붙은 포탄. 퀸은 `queenly` 아래에 모여 있다: `XRAY_MS`/`xray`(엑스레이), `line8`(겨눈 여덟 방향), `spraying`(쏘는 중이라 느린가), `MINI`(방향마다 그림과 드는 자리), `muzzle`, `drawMinigun`. 발사는 `update` 안에 있고, 탄은 `tracers`에 `thin`(가는 탄)과 `ray`(엑스레이의 푸른 탄)로 넣는다. 전용 강화는 `kiss`/`london`/`discover`이고, 피해 배수는 `queenHit`(`shot.cells.cover`: 엑스레이 탄이 처음 꿰뚫은 칸의 차례), 감속은 `sprayLag`다.
10. **보스 로직** (`hurtBoss`, 심연: `deepAt` `cutImg` `tentBreak` `hurtDeep` `deepUpdate` `inPool` `drawPool` `inkDrop` `inkFly` `eyeAt` `beamWarn`(경고 띠) `fanEnd` `beamEnd` `beamBody`(끝이 둥근 레이저) `drawDeepFloor` `ring` `drawRipple` `drawDeepTop`, 손: `bossAttack`, 시계: `clockUpdate`(진행) `rollGears` `clockAct`(다음 공격) `gearStep` `hurtGear`(튕기기) `clockHit`(튕긴 톱니가 박힘) `hurtClock`(시계의 피해와 2단계 전환. 시계는 `hurtBoss`를 바로 부르지 않는다) `drawClockFloor` `drawGear` `drawClockTop` `drawGlove`, `drawFlare`(쓰러지는 손과 시계의 섬광), 공통: `bossUpdate`)
11. **피격과 카메라** (`hitPlayer(n, by)`: `by`는 때린 적이나 보스. 킹이 막았으면 `true`를 돌려준다, `dmg`(정예면 2), `camAxis`, `camGoal`, `fit`)
12. **방 만들기** (`spawnWave`, `spawnFoes`, `placeObstacles`, `newRoom`)
13. **화면 전환** (`ONLY`, `BOSS_PICK`, `mode`, `setMode`, `advance`, `stepTrans`, `START`, `reset`) → 여기서 `reset()`이 한 번 실행된다
14. **움직임과 적 AI** (`shatter`, `blink`, `tryMove`, `embers`(불티), `diags`, `pathDist`, `foeAct`, `rookAct`/`charge`/`ram`, `puff`, `jump`, `knightAct`/`pounce`, `bishopAct`/`shootBolt`/`stepBolts`, `kingAct`/`slash`/`kingCall`/`killCalled`, `lineCells`, `queenAct`/`queenVolley`, `KIND`, `stun`, `lunge`, `foeUpdate`)
15. **입력** (`onkeydown`, `onmousemove`, `onmousedown` …)
16. **그리기 도우미** (`FONT`, `drawText`, `critFx`/`blade`(치명타), `drawWave`(파급의 바닥 파동)/`drawWaveHits`(파급에 맞은 칸의 섬광, 칸은 `spread`가 `crits`의 `wave`에 적는다), `drawArc`/`drawStorm`(벼락, 바닥 층)/`wire`(번개), `drawMark`, `titleBg`, `drawBolt`, `plate`, 조작 방법 창(`drawHelp`, 칸별 시범은 `HELP`, 연 시각은 `helpAt`. `drawGuns`를 쓰려고 `gunAng`·`shot`·`reload`·`promo`·`promoAge`를 잠깐 바꿨다 되돌린다), 결과 화면(`drawResult`, 시간표와 창 크기 `resultPlan`, 이번 판 기록 `slain`/`runFrom`, 건너뛰기 `resultSkip`), 말 고르는 창(`drawSelect`, 가운데 말의 움직임 `drawPick`, 상태 `swap`/`stuck`/`perch`, `slotBox`, `overSlot`, `drawStart`), 일시정지 버튼, `cardBox`, `koText`, `UP_ICONS`, `drawCards`(정예 카드는 `elite`, `prismCard`, `prismBurst` 등 `prism…`), `label`, `drawHearts`, `overhead`, `drawPiece`, `drawUnit`, `drawGuns`, `swordTurn`/`drawSword`, `turnGuns`, 메인화면 `title*`)
17. **`update(dt)`**: 한 프레임의 게임 진행
18. **`frame(now)`**: 한 프레임 그리기. 마지막 줄 `requestAnimationFrame(frame)`

## update(dt)의 흐름

조각·탄·먼지 같은 연출 시간 진행 → 메인화면이면 `titleUpdate` → 일시정지·멈춤(`freeze`)·카드 고르는 중이면 여기서 끝 → 말들의 이동 진행 → 플레이어 입력(이동, 조준, 장전, 프로모션) → **사격**(`shot.cells`에 맞은 칸을 담고 적·보스·상자에 피해) → `foeUpdate` → `bossUpdate` → 등장 예고가 끝난 적 내려놓기 → 웨이브가 비었으면 다음 웨이브 / 카드 / 문 → 성배 → 문으로 나가면 다음 방 → 카메라

## frame(now)의 그리는 순서

바닥(판과 판 밖 무늬) → 문 → 탄 궤적·레이저·비숍 탄 → 등장 예고와 적의 공격 예고 → 보스의 바닥 것(`drawDeepFloor`, `drawClockFloor`: 시계 본체와 쉬는 손도 여기, 손의 그림자와 예고) → 장애물 → 말들과 시계의 톱니(위쪽부터, `drawP`/`drawF`/`drawGear`) → 보스의 위 것(`drawDeepTop`, `drawClockTop`, 손) → 성배 방울·먼지·조각 → 보호막·치명타 → 적 머리 위 하트 → (화면 좌표로) 웨이브 알림, 보스 배너, 체력 막대, 아래쪽 HUD, 카드, 일시정지, GAME OVER, 메인화면 → 주사선과 비네트

## 좌표

- 칸 `(x, y)`의 가운데 도트: `x*T + T/2, y*T + T/2 - LIFT` (`T` 16, `LIFT` 2).
- 판 왼쪽 위가 원점. 판 밖은 음수나 `room.cols` 이상의 칸. 문은 `(gates의 x, -1)`, 가운데 문이 `doorX()`.
- 화면 도트 → 판 도트: `cam.x`, `cam.y`를 더하고 위 여백 `PAD`를 뺀다.

## 자료 모양

- **말** `unit(x, y, extra)`: `{ x, y, fx, fy, dx, dy, t(이동 0~1), hurt }` + 적은 `{ kind, hp, max, wait, tele, strike, ram, stun, rest, drop, slash, call, by, volley … }`
- **적 종류표** `KIND[kind] = { ms, hp, act }`: 행동 간격, 체력, 한 수를 두는 함수
- **등장 예고** `spawns`: `{ x, y, t(0~1), kind, by? }`
- **장애물** `obstacles`: `{ x, y, w, h, hp?(상자만), hurt }`, `grid[y][x]`가 그 칸을 막는 장애물
- **발사** `shot`: `{ t, cells: [[x, y], …] }` 이번에 맞은 칸들
- **보스** `boss`: 공통 `{ kind: "hand" | "deep" | "clock", name, intro, hp, max, lag, hurt, state, t, cx, cy }`
  - 손: `state` hover → warn → down → rise, `act` slam | flick | place
  - 심연: `state` tent → eye(체력 절반부터 끝까지), `tents: [{ side, y, a(장면 시각), hurt, wait(내려칠 차례를 기다림), hold(누워 머묾), rip(물결 시각) }]`, `inks: [{ side, y, a, hurt, rip, cell(뿌릴 2×2의 왼쪽 위 칸), first }]`(먹물 뿌리는 촉수), `pools: [{ x, y, t, seed }]`(웅덩이), `slams`(눈 단계의 묶음 수), `rips`(촉수가 사라진 자리에 남은 물결), `up`(눈이 떠오른 정도), `lid`(눈꺼풀 0 뜸 ~ 1 감음), `look`(눈동자 −1~1), `beam: { t, ang(라디안), sweep(0 겨누기 / ±1 쓸기 방향), warn, fire }`, `shots`(쏜 횟수, 세 번째마다 쓸기)
  - 시계: `state` clock, `act` null | cut | slow | rage(2단계 전환), `step`(순서), `wait`(다음 공격까지), `age`(째깍거림과 흔들림의 시각), `gears: [{ gear: true, x, y(소수), dir, wait, hp, hurt, again, fly, n }]`, `cut: { t, rows }`, `grab: { t, x, y }`(둔화를 거는 손), `rage: { t, from }`(전환 연출의 시각, 두 손이 출발한 자리), `slowT`(느려진 남은 시간), `jolt`(맞아서 튀는 시간)
  - 공통 끝: `dying` → `gone` → `boss = null`
- **방** `room`: `{ cols, rows, deep(심연의 방인가), clock(시계의 방인가. 카메라와 도트 크기가 다르다) }`

## 자주 하는 일

**수치 바꾸기**: 맨 위 상수만 고친다. `docs/DESIGN.md`의 같은 수치도 고친다.

**강화 카드 추가**
1. `UPS`에 `{ name, desc, max, lv: 0, apply(), tip() }` 한 줄. 조건이 있는 카드는 `need()`를 더하면 참일 때만 뽑힌다 (치명타 빌드는 `canCrit`). 총알이 칸에 닿으면 `hitCells(칸들, 확정 치명타, 피해 비율)`가 치명타·연쇄·파급까지 처리한다(폰, 프로모션, 유탄 공통). 피해는 `hurtFoe`를 거친다 (처치, 흡혈 포함). 총이 아닌 피해는 `targetsNear`(보스까지 가까운 순)로 고르고 `zap`으로 준다(`chainFrom`, `skyStrike`, `smite`, `promoBurst`가 이렇게 한다. 세 번째 값이 참이면 과부하 없이도 기절시킨다). 치명타를 굴릴 때는 `rollCrit`에 맞는 상대를 넘기고, 2 이상이면 `smite`(천벌)를 부른다. 처치 뒤 효과는 `spread`처럼 그 결과를 보고 붙인다. **서리**: `chill(상대)`이 하나 묻히고 다 쌓이면 얼리거나(`dazeFoe`) 보스를 때린다(`hurtBody`). 시간은 `stepCold`, 깨기는 `hitCells` 안의 `thaw` → `iceBurst`, 냉기는 `auraPulse`. 적의 `cold`/`coldT`(쌓인 수, 남은 시간), `ice`(언 시간), `iceRest`(다시 얼지 않는 시간). 그림은 `look`(물든 적), `drawIce`, `drawRime`(`rimes`). 이름은 카드 폭(68도트) 안에 들어가야 한다
2. **`UP_ICONS`의 같은 순서 자리에 아이콘 함수** (빠뜨리면 뒤 카드의 아이콘이 밀린다. 수가 다르면 콘솔에 경고가 뜬다)
3. 값을 담는 변수는 `reset()`보다 위에 선언하고, `resetUps()`에서 초기화
4. `docs/DESIGN.md` 7절의 표

**적 추가**
1. 상수(`XXX_MS`, `XXX_HP`, `XXX_FROM`, `XXX_SHARE`)와 그림(`img(...)`, `pic`의 표). 정예는 따로 만들 것이 없다: `spawns`에 `elite: true`를 넣으면 `FURY` 배수와 `furyOf` 그림이 붙는다. 플레이어를 때릴 때는 `hitPlayer(dmg(f), f)`로 부른다. `f`를 빼먹으면 킹이 막아도 받아치지 못한다. 탄이나 광선은 쏜 적을 `by`로 들고 다닌다
2. `xxxAct(f)` 함수와 `KIND`에 한 줄 (`from`은 처음 나오는 방. 체력은 `foeHp(kind)`가 보스 수만큼 올려 준다)
3. 등장 규칙: `spawnFoes`(한 마리당 확률) 또는 `spawnWave`(웨이브당 한 마리)
4. 특별한 갱신이 있으면 `foeUpdate`, 특별한 그리기가 있으면 `frame`의 `drawF`
5. `newRoom`의 `only` 목록에 이름 추가 (`?only=`로 시험하려면)
6. `docs/DESIGN.md` 5절의 표

**보스 추가**
1. 상수와 `newXxx()`(보스 객체: `kind`, `name` 필수), `newRoom`의 보스 고르는 줄
2. `bossUpdate`에서 등장 배너 처리 뒤에 `kind`별 갱신 함수로 넘긴다
3. 맞는 판정: 손은 `bossAt`, 심연의 촉수와 시계의 톱니처럼 부위를 때리는 것은 `deepAt`이 그 부위를 돌려준다. `update`의 사격 부분에서 호출
4. 그리기: `frame`에서 말들 앞(바닥)과 뒤(위)에 하나씩
5. 등장 배너의 그림(`pim`), 처치 때의 조각(`bossUpdate`의 dying). 이름에 쓰는 글자가 `FONT`에 있는지 본다. 없으면 `frame`이 멈춘다

## 그림

| 그림 | 크기 | 만드는 스크립트 |
|---|---|---|
| `white_*.png`, `black_*.png` (말 여섯 종) | 16×16 | `make-pieces.js` |
| `pistol.png` 7×8, `muzzle_flash.png` 5×5 | | `make-weapons.js` |
| `launcher_up/right/down.png`, `shell.png` | 나이트의 유탄 발사기와 유탄. 왼쪽은 오른쪽을 뒤집는다 | `make-launcher.js export` |
| `cannon_up/right/down.png` | 룩의 대포. 왼쪽은 오른쪽을 뒤집는다. 불꽃과 연기는 코드가 그린다(`drawBoom`) | `make-cannon.js export` |
| `minigun_up/upright/right/downright/down.png` | 퀸의 미니건. 총열이 도는 그림 두 장이 옆으로 붙어 있다. 왼쪽은 오른쪽을 뒤집는다 | `make-minigun.js export` |
| `sword.png` | 15×15 | `make-sword.js` |
| `white_sword.png` | 15×15. 플레이어 킹의 검. `sword.png`와 방향, 크기가 같다 | `make-white-sword.js` |
| `crate.png`, `stone*.png` | 한 칸 16 기준 | `make-obstacles.js` |
| `door_closed.png`, `door_open.png` | 보통 문. 정예 문은 이 그림을 코드가 물들인다 | `make-door.js` |
| `door_heal_*.png`, `door_boss_*.png` | 성배 문(16×16), 보스 문(24×22) | `make-door.js` |
| `logo.png` | | `make-logo.js` |
| `hand_palm/flick/flicked/pinch.png` | 48×48, 손가락이 아래 | `make-hand-ref.js` (참고 사진 `hand_ref_*.png`에서) |
| `deep_tentacle.png` | 144×96 장면 74개, 13열. 밑동이 (107, 88). 오른쪽 변용이고 왼쪽은 뒤집어 그린다 | `make-deep.js slam export` |
| `deep_ink.png` | 144×96 장면 49개, 13열. 밑동 (107, 88), 먹물이 떠나는 자리 (90, 22). 장면 시각은 `inkFrames`의 `T`와 `index.html`의 `INK_AT`이 같아야 한다 | `make-deep.js ink export` |
| `deep_eye.png` | 68×31, 가로 눈동자 9단계 × 세로 눈꺼풀 4단계 | `make-deep.js eye export` |
| `clock_head.png` | 54×57, 12열. 0~3줄은 분침 12자리 × 째깍하는 네 장면, 4줄은 분침이 뽑힌 모습, 5줄 첫 칸은 깨진 금 | `make-clock.js export` (참고 그림 `clock_ref_*.png`에서) |
| `clock_gloves.png` | 62×62 셋: 편 손, 가리키는 손, 주먹. 손목이 (25, 25). 왼손이고 오른손은 뒤집는다 | 위와 같다 |
| `clock_gear.png` | 12×16. 구르는 네 장면, 달아오른 네 장면 | 위와 같다 |
| `clock_blade.png` | 108×108, 17열. 손이 기운 각도 -97.5~22.5도를 7.5도씩. 0줄은 분침을 쥔 오른손, 1줄은 잔상에 쓰는 분침만. 쥔 곳이 가운데 | 위와 같다 |

- 그림 도구: `C:/Users/reojh/.claude/skills/codixel/core/pixel.js` (codixel 스킬). 스크립트들이 `require`한다.
- 촉수 장면의 시각(솟기 0, 대기 320, 젖히기 600, 내려치기 1100, 눕기 1210, 끌려 들어가기 1910, 선 채 가라앉기 2630, 끝 2930ms)은 `make-deep.js`의 `T`와 `index.html`의 `TENT_AT`이 **같아야 한다.** 끌려 들어간 길이도 `pulled`와 `tentShift`가 같은 식이다. 2630 뒤의 장면(선 채 가라앉기)은 이제 쓰지 않는다. 물결 가운데 높이는 `WATER`(18)이고, 장면의 밑동 y 88은 칸 위쪽에서 21이다. 물결 앞쪽이 밑동을 살짝 덮어야 떠 보이지 않는다. 물결은 그림 파일이 아니라 `ring`/`drawRipple`이 점으로 찍는다.
- 그림 파일을 같은 이름으로 다시 구우면 브라우저가 옛 그림을 계속 쓸 수 있다. `img("...png?v=2")`처럼 버전 숫자를 올린다.
- 성배, 하트, 총알, 카드 아이콘, 글꼴은 그림 파일이 아니라 코드 안의 도트 배열이다(`GRAIL`, `HEART`, `BULLET`, `UP_ICONS`, `FONT`).

## 시험용 주소와 키

| 방법 | 효과 |
|---|---|
| `?room=N` | N번 방에서 시작. 메인화면을 건너뛴다 |
| `?only=pawn\|rook\|knight\|bishop\|king\|queen` | 장애물 없는 10×10 방에 그 적 한 마리 |
| `?only=pawn&elite` | 그 적이 정예로 나온다 |
| `?room=4&elite` | 첫 방이 정예 방. 정예 문도 나올 수 있는 방마다 나온다 |
| `?room=10&boss=deep` (또는 `hand`, `clock`) | 그 보스가 나온다 |
| `?hero=knight` (또는 `rook`, `king`, `queen`) | 해금하지 않아도 그 말로 시작한다. `?room=12&hero=knight` |
| `?master` | 전용 강화가 모두 해금된 것으로 친다. `?room=12&master`처럼 함께 쓴다 |
| `crit-test.html` (나이트는 `crit-test.html?hero=knight`) | 치명타 시험장. 쏘면 늘 치명타이고 적이 계속 채워진다. `index.html`을 불러와 쓰므로 따로 고칠 필요가 없다 |
| Shift+N | 다음 방으로 건너뛴다. 그 판은 도달한 방을 기록하지 않는다 |

`room`, `only`, `boss`, `master`, `hero`가 붙은 주소로 연 판은 해금 기록이 쌓이지 않는다(`TRIAL`).

## 함정

- **`mode`는 네 가지다**: `title`, `select`(말 고르는 창), `play`, `over`. 흐르는 체스판 배경은 `menu()`일 때(앞의 둘) 나온다.
- **선언 순서**: 페이지를 읽을 때 `reset()`이 바로 실행되어 `newRoom()`까지 돈다. `newRoom`이 건드리는 `let`/`const`는 `reset()` 호출 줄보다 **위에** 선언되어 있어야 한다. `KIND`는 그보다 아래라서 `newRoom` 안에서 쓰면 "Cannot access before initialization"으로 게임이 통째로 멈춘다.
- **문이 여럿일 수 있다**: 문을 다룰 때는 `doorX()` 말고 `gates`(`[{ x, kind }]`)를 쓴다. 방을 만들 때 `setGates`가 정하고, 보이는 것은 방을 비운 뒤다. 그림과 빛깔은 `GATES[kind]`. 지금 방이 정예면 `eliteRoom`. 문은 `doorIn`(내려옴 0~1) → `open`(열기 시작) → `openT`(다 열려야 통과) 순서로 진행한다.
- **이름 가리기**: 전역에 `at(u, x, y)`, `open`(문이 열렸는가), `pick`, `face`, `shot`이 있다. 함수 안에서 같은 이름의 지역 변수를 만들면 조용히 망가진다.
- **카드와 아이콘의 순서**: 위 "강화 카드 추가" 2번.
- **소리**: `sfx("이름")`은 `SFX`에 이름이 없으면 아무 일도 하지 않는다. 지워도 되고 남겨도 된다.
- **브라우저 캐시**: 그림을 바꾼 뒤에는 Ctrl+F5.
- **줄바꿈**: `index.html`은 LF.

## 브라우저에서 확인하는 법 (Claude용)

1. 미리보기 서버 "chesshooter"(8123번)를 켠다. 멈춰 있으면 다시 켠다.
2. 시험용 주소로 연다.
3. 화면 갱신을 멈추고 직접 돌린다: `window.requestAnimationFrame = () => 0` → 0.6초 기다림 → `window.U = update` → `for (…) U(10)`으로 시간을 보낸다.
4. 화면을 찍을 때: `window.update = () => {}; frame(performance.now())` 를 실행하고 **`update`를 되돌리지 않은 채** 찍는다(되돌리면 남은 프레임이 시간을 더 보낸다).
5. `p.hurt = 1e9`면 플레이어가 무적. 플레이어를 옮길 때는 `p.x = p.fx = …; p.y = p.fy = …`로 같이 바꾸고, `blocked(x, y)`로 빈칸인지 먼저 본다.
6. 실제 사격은 `mouse = [x, y]`로 조준한 뒤 `onmousedown({ button: 0 })`.
7. 끝나면 콘솔 오류를 확인하고 `http://localhost:8123/`로 돌려놓는다.

편집 뒤 문법 검사: `<script>` 안쪽만 파일로 뽑아 `node --check`.
