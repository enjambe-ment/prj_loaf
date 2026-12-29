# 반죽이 산책 · 골목 빵집

동네 가게에 들를 때마다 재료를 모으고, 오래 꾸준히 다닌 가게의 단골이 되는 산책 게임이에요.
빌드 과정 없이 HTML·CSS·자바스크립트 파일만으로 돌아가요.

## 주소

| 주소 | 화면 |
|---|---|
| `/` | 들어오는 곳: 폰은 `/m/`, PC·태블릿은 `/pc/`로 보내요 |
| `/m/` | 모바일 화면 (세로·가로 모두) |
| `/pc/` | PC 화면 (넓은 부엌과 지도, 키보드 조작) |
| `/?v=pc`, `/?v=m` | 화면을 직접 골라요. 이 브라우저가 선택을 기억해요 |
| `/?v=auto` | 기억한 선택을 지우고 다시 자동으로 골라요 |
| `?dev=1` | 개발용 도구(하루 지나기, 3시간 지나기, 사장님 화면)를 켜요. `?dev=0`으로 끄기. localhost에서는 늘 켜져 있어요 |

두 화면은 주소(origin)가 같아서 모은 재료와 기록(localStorage `banjuk-walk-v3`)을 같이 써요.
예전 기록(`banjuk-walk-v2`)도 그대로 읽어서 v3로 옮겨요. v2 칸은 지우지 않고 남겨 둬요.

새 기획(반죽이 산책 로그라이크)으로 옮기는 중이에요. 순서와 결정 사항은 `REFACTOR_PLAN.md`에 있어요.

## 파일

```
index.html          들어오는 곳 (기기별로 이동)
m/index.html        모바일 화면 뼈대
pc/index.html       PC 화면 뼈대
css/base.css        두 화면이 같이 쓰는 모양
css/mobile.css      모바일 배치
css/pc.css          PC 배치
css/redirect.css    들어오는 곳 모양
serve.py            내 컴퓨터에서 열 때 쓰는 작은 서버 (예전 파일을 기억하지 않게 해요)
art/                그림 프롬프트(PROMPTS.md)와 원본 그림
img/                화면에 쓰는 오린 그림
js/config.js        카카오 JavaScript 키
js/data/shops.js    가게·재료·레시피·등급·업종 색과 도형 (화면과 상관없는 값)
js/data/map.js      데모 지도 모양, 우리 집 위치
js/data/weather-rules.js  날씨 → 오늘의 반죽 규칙표, 쉬는 날 기준
js/data/run-rules.js 한 판 규칙표 (집 반경, 데모 시간, 먹이)
js/data/flavors.js  향, 숨은 점수, 맛 노트 조각
js/data/jars.js     발효종 종류와 맛
js/data/island.js   섬의 식물과 빵조각 이름, 처음 온 날의 추억, 유리병 편지(지어낸 예시)
js/data/orders.js   주문 한 장(엄마빵)과 사장님 이야기 글
js/core/            순수 함수만 (DOM·저장 없음, Node에서 시험)
  clock.js          게임 속 시각, 개발용 시간 당기기
  migrate.js        기록 모양(v3)과 예전 기록 옮기기
  dangol.js         단골 지수 계산
  weather.js        날씨 → 오늘의 반죽, 위치 뭉개기(약 2km)
  run.js            한 판: 부풂, 향 묻히기, 걸은 길
  bake.js           굽기: 숨은 점수, 단계, 맛 노트
  jar.js            발효종 맛 섞임과 상태
  island.js         섬: 잃어버린 것이 식물이 되고 추억 빵조각이 열리는 규칙
  memory.js         추억 빵조각에 담기는 글 (실제 기록만 이어 붙여요)
  order.js          주문 판정: 못 맞춤 · 성공 · 숨은 빵 · 너무 부풂
js/order.js         주문 진행: 받기, 빵 드리기, 이야기 열기 (S.owners)
js/ui/order-card.js 오늘의 주문 카드
js/weather-api.js   Open-Meteo에서 오늘 날씨 받기 (날짜·칸마다 한 번, 실패하면 기본 반죽)
js/walk.js          한 판 진행: 시작·끝, 상태 알림, 굽기, 발효종에 붙기
js/ui/bread.js      굽기 결과 → 사장님 반응 → 이야기 화면
js/ui/crumb.js      빵 단면 그림
js/ui/card.js       화면 위에 펼쳐지는 카드 한 장 (가방·도감·설정·오븐)
js/ui/jars.js       선반 위 발효종 항아리
js/ui/dough-pic.js  부푼 만큼 커지는 반죽이
js/ui/sound.js      빵이 노래하는 소리 (Web Audio)
js/flags.js         옛 기능 스위치 (레시피, 사장님 번호)
js/package.json     js/를 Node 시험에서 ES 모듈로 읽게 해요 (브라우저와 상관없음)
js/store.js         저장된 기록, 지금 시각, 가게 찾기, 화면 갱신 알림(on/emit/commit)
js/game.js          게임 규칙: 들르기, 굽기, 사장님 쪽지, 단골 지수, 찜·문 닫음
js/toast.js         위에 잠깐 뜨는 알림
js/demo-map.js      데모 지도: 그리기, 걷기, 반죽이 따라오기
js/real-map.js      실제 지도: 카카오맵 + 브라우저 위치
js/scene.js         장면 넘기기: 부엌 → 골목 → 가게 안 → 오븐 앞, 그리고 섬
js/kitchen.js       부엌 장면: 창문(날씨), 벽 쪽지(주문), 선반(발효종), 가방·도감·설정
js/street.js        골목 장면에서 지도 위에 뜨는 것: 반죽이 상태, 부엌으로, 앞에 있는 가게
js/shop-scene.js    가게 안 장면: 받은 것, 재료·만들기·사장님 탭
js/jar.js           발효종 고르기와 받기 (빵집에서만)
js/ui/things.js     부엌 물건 그림 (임시 그림)
js/ui/plants.js     섬의 식물, 추억 빵조각, 종이배 그림 (임시 그림)
js/ui/banjuk.js     반죽이 그림 한 장을 색만 바꿔 쓰기 (원본 art/원본/, 오린 그림 img/)
js/ui/book.js       도감
css/scenes.css      장면들의 모양 (폰·PC 공통)
js/pages.js         큰 탭 바꾸기 + 내 단골 · 발견
js/island.js        섬 장면(잃어버린 것들이 모이는 섬): 추억 빵조각, 문 닫은 가게, 유리병 편지. 개천에 띄워 보내기도 여기예요
js/keyboard.js      키보드 조작
js/app.js           시작
js/redirect.js      들어오는 곳: 기기 보고 /m/ 또는 /pc/로 보내기
tests/unit/         순수 함수 시험 (node --test)
```

규칙: HTML에는 뼈대만 둬요. 모양은 css/, 동작은 js/에 넣고 인라인 <script>·<style>·style=""은 쓰지 않아요. 가게 색처럼 데이터로 정해지는 값만 JS에서 style로 넣어요.

규칙: 기록을 바꾸는 곳은 `commit()`을 부르고, 화면은 `on('change', …)`로 듣고 다시 그려요.
새 업종은 `js/data/shops.js`의 `SHOPS`에 한 줄 더하면 지도·가방·레시피·도감·사장님 탭이 모두 생겨요.

## 내 컴퓨터에서 열기

자바스크립트 모듈을 써서 파일을 더블클릭(`file://`)하면 안 열려요. 작은 서버로 열어 주세요.

```bash
py serve.py
# http://localhost:8765/  (localhost라서 개발용 도구가 켜져 있어요)
```

창을 닫으면 서버도 꺼져요. `py -m http.server`는 쓰지 마세요. 파일을 고친 뒤에도 브라우저가 예전 파일을 꺼내 써서 화면이 비거나 옛날 모습으로 나와요.

## 테스트

순수 함수 시험은 설치 없이 돼요 (Node 20 이상).

```bash
node --test tests/unit/
```

브라우저 흐름 시험(`tests/flow.test.js`)과 가짜 카카오맵(`tests/kakao-stub.js`)은 지금 이 폴더에 없어요. 예전 화면 기준이라, 다시 넣을 때는 부엌 → 골목 → 가게 안 → 오븐 앞 순서로 고쳐야 해요.

## 배포 (Vercel)

빌드 명령 없이 저장소 폴더 그대로 올리면 돼요. 지금 이 폴더에는 `.vercelignore`가 없으니, 올리기 전에 만들어서 `art/`, `tests/`, `serve.py`, PDF를 빼 주세요.

카카오 개발자 사이트 › 앱 › 플랫폼 키 › JavaScript 키 › JavaScript SDK 도메인에
`https://banjuk-walk.vercel.app`과 `http://localhost:8765`가 모두 등록돼 있어야 실제 지도가 떠요.
JavaScript 키는 원래 페이지에 보이는 키예요. 대신 등록한 도메인에서만 쓸 수 있게 막혀 있는지 꼭 확인해 주세요.

## 알아둘 점

- 사장님 번호는 가게 비밀값 + 날짜로 만들어요. 서버가 없어서 비밀값이 소스에 들어 있으니, 마음먹으면 누구나 번호를 계산할 수 있어요. 진짜 서비스에서는 서버가 번호를 만들어야 해요.
- 데모 지도에서는 길을 따라 걷지 않고 곧장 걸어가요(건물·개천을 지나가요).
