# Repository Guidelines

## 작업 시작

**먼저 읽을 것(우선순위): [현재 버전 명세](docs/product/current-spec.md) → [기획 의도](docs/product/intent.md) → [결정·규칙](docs/product/decisions.md) → [작업 히스토리](docs/history/README.md).** 아래 옛 설명(UI 기준, 앱 구조)은 v20 이전이라 위 문서가 우선합니다. 앱은 탭 2개(탐색·옷장)이고 행성은 `?skin=planet`으로 보존돼 있습니다.

[제품 인수인계](docs/product/README.md), [사용자 흐름](docs/user-flow.md), [UX 설계와 검토 기준](docs/product/ux-review.md)을 먼저 읽으세요. 옷갈피의 중심 과업은 공개 코디 한 벌을 가져와 보유 의류로 바꿔 보고, 내 옷과 찜을 섞어 새 조합을 만드는 것입니다. 투자리허설 폴더는 문서 구조와 작업 흐름의 참고 사례로만 사용합니다.

## 앱 구조

앱은 390px 모바일 화면을 기준으로 `prototype/app/`에 있습니다. [index.html](prototype/app/index.html)이 껍데기이고, [app.js](prototype/app/app.js)가 온보딩·탐색(궤도→코어→옷장 문 열기)·룩 보기(분해·캐치)·MY 피드·내 조합(MIX/CLONE)·내 옷장·지난 기록(달력)과 바텀시트를 모두 그립니다. [app.css](prototype/app/app.css)가 디자인 토큰과 화면 스타일을 갖습니다. [옷장 엔진](prototype/app/wardrobe-engine.js)은 카탈로그, 보유품, 공개 코디, 슬롯 조합과 비용 계산, 저장한 코디를 관리합니다. 상품·인물 사진은 `prototype/app/assets/`에 있습니다. `prototype/legacy/`는 이전 데스크톱형 UI 보관본이며 새 작업에서 참고하지 않습니다.

**⚠ UI 기준은 [디자인 시스템 v12 Calm Glass](docs/product/design-system.md)가 우선이며 사용자 승인 없이 바꾸지 않습니다.** 신문지(굵은 검정 테두리·세리프)·AI 슬롭(알록달록 파스텔)·누리끼리(베이지·갈색)·흑백 이미지·어두운 화면으로 되돌리지 마세요. 아래 v2 설명 중 라임·핑크·라벤더·multiply 색입히기·베이지 관련 내용은 이 기준에 의해 폐기됐습니다. CSS는 `app.css` 맨 아래 v12 LOCKED 블록이 최종입니다.

**(구) UI 기준 (2026-11-25 v2, 폐기됨).** [Feels Like UI 스타일 가이드](prototype/feels-like-ui-style-guide%281%29.md)와 [Pinterest ‘옷갈피’ 보드](https://pin.it/3Vp3pgPFP)를 따라 Gen-Z·글래스모피즘으로 만듭니다. 흰/쿨그레이 바탕 위에 라임·스카이·라벤더·핑크 오로라 블러, 반투명 유리 카드(`.glass`), 라임 CTA, 스티커 태그를 씁니다. 무채색 원본 사진은 파스텔 위에 multiply/luminosity로 컬러를 입혀 보여줍니다. 베이지·세피아 톤은 쓰지 않습니다. 데스크톱 브라우저에서는 앱 폭(430px)만 가운데에 표시합니다.

**AI는 채팅이 아닙니다.** 코디 에이전트 대화 화면은 없습니다. 프로필(체형·퍼스널 컬러·스타일)을 이용한 제안은 피드의 이유 칩, 룩 조각의 whisper 문구, 내 조합 슬롯의 ‘더 잘 맞는 옷’ 바꾸기, 품절 대안으로만 나타납니다.

**이미지.** `prototype/app/assets/gen/`에 [프롬프트 팩](prototype/app/assets/gen/PROMPTS.md)의 파일명으로 생성 이미지를 넣으면 서버가 폴더를 스캔해 자동 적용합니다. 없으면 기존 무채색 사진에 컬러를 입혀 대신 씁니다.

**v3 흐름 (2026-11-25).** 하단 탭은 탐색 · 갈피 · 기억입니다. 갈피는 가져온 LOOK이 폴더처럼 펼쳐지고 옷 4칸에 ‘내 옷장에 비슷한 옷 있음’이 자동으로 표시되며, 칸을 누르면 내 옷장에서 바꿀 옷을 고릅니다(Mix). 하단 ‘살지 정하기’ 시트는 살 옷만 보여 주고 살게요/나중에만 묻습니다(이유는 묻지 않음, 나중에는 옷갈피가 지켜봄). 기억은 가져온 LOOK·정한 결과·찜을 시간순으로 보여 주며 폴더와 태그는 없습니다. 가져오기만으로는 찜에 담기지 않고, 이미 가진 옷은 찜 대상이 아닙니다. 찜은 꾹 눌러 저장 이유를 남길 때만 생깁니다.

**디자인 결정·실패 기록: [docs/product/decisions.md](docs/product/decisions.md).** 새 작업 전에 맨 아래 "지켜야 할 규칙"을 먼저 읽고, 수정할 때마다 같은 형식으로 위에 한 항목을 추가합니다. 파일을 고치면 `index.html`의 `?v=`(JS·CSS)를 올립니다.

## 실행 및 검증

Windows에서 프로젝트 루트를 열고 `npm.cmd start`를 실행합니다. [로컬 앱](http://127.0.0.1:4173/)에서 검증합니다. 찜, 보유품, 프로필, 온보딩 여부와 저장된 코디는 브라우저 저장소를 사용합니다. 기존 사용자 상태를 보존하려면 같은 주소를 사용하고, 첫 방문 검증에는 새 브라우저 프로필 또는 시크릿 창을 사용합니다.

모듈 구문은 예를 들어 `node --check prototype/app/app.js`로 확인할 수 있습니다. UI 변경 후 [시연 검증 시나리오](docs/product/test-scenarios.md)에서 영향받는 과업을 실제 클릭으로 재실행합니다. 동작과 검증 결과가 바뀌면 사용자 흐름과 시연 문서도 함께 갱신합니다.
