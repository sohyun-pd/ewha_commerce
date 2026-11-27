# 옷갈피 OTGALPI

옷갈피는 다른 사람의 공개 LOOK을 가져와 내 옷으로 바꿔 보고, 찜한 옷과 보유한 옷을 섞어 새 코디를 만드는 프로젝트입니다.

## 실행

Node.js가 설치된 환경에서 프로젝트 폴더를 열고 `npm.cmd start`를 실행한 뒤 [옷갈피 앱](http://127.0.0.1:4173/)을 엽니다. 브라우저에 등록한 프로필, 옷장, 찜과 저장한 조합은 같은 주소에서 다시 열 수 있습니다.

새 대화나 다른 계정에서 이어갈 때는 이 프로젝트 폴더를 열고 [AGENTS.md](AGENTS.md)와 [제품 인수인계](docs/product/README.md)를 읽으면 됩니다.

| 위치 | 자료 |
| --- | --- |
| [prototype/app/](prototype/app/) | 모바일 앱([index.html](prototype/app/index.html), `app.js`, `app.css`), 옷장 엔진, 사진 자산. `prototype/legacy/`는 이전 UI 보관본, [기존 프로토타입](prototype/OTGALPI%20프로토타입.html), UI 스타일 가이드 |
| [docs/product/](docs/product/README.md) | 제품 인수인계, 시연 범위, 검증 시나리오 |
| [docs/](docs/) | [유저 플로우](docs/user-flow.md), UX 설계 문서, 수업 산출물 |
| [other_proj/](other_proj/) | 다른 프로젝트의 진행 과정과 문서화 참고 사례 |
| [옷갈피 참고자료](옷갈피%20참고자료.md) | Figma 발표 덱, UI 스타일 가이드, 외부 프로젝트 링크 |
| [통합 리서치팩](옷갈피_Claude전달용_전체리서치팩%20%281%29.md) | 설문, 인터뷰, 수업 피드백, 디자인 가설과 시나리오 |

AI에 UI 작업을 맡길 때는 [제품 인수인계](docs/product/README.md#ai에-ui-작업을-맡길-때)의 순서대로 관련 플로우, 시연 범위, 스타일 가이드를 함께 전달합니다.
