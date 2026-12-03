# somewear.

취향에 맞는 코디를 발견하고, 찜한 옷과 보유한 옷을 함께 활용하는 모바일 패션 서비스 프로토타입입니다. 온보딩, 추구미 탐색, 상품 비교, 옷장 정리와 착용 기록을 하나의 흐름으로 경험할 수 있습니다.

서비스 이름은 **somewear.**입니다. 이전 개발명은 옷갈피·OTGALPI입니다. [프로젝트 전체 목차](PROJECT-INDEX.md)에서 리서치부터 PRD·구현·검증까지 순서대로 볼 수 있습니다. [Figma 발표](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo)와 문서의 연결은 [장표 매핑](09_Presentation/FIGMA_MAPPING.md)에 정리했습니다.

## 실행

Node.js 20 이상이 필요합니다. 앱 실행에는 별도 패키지 설치나 API 키가 필요하지 않습니다.

```sh
git clone https://github.com/sohyun-pd/ewha_commerce.git
cd ewha_commerce
npm start
```

[http://127.0.0.1:4174](http://127.0.0.1:4174)에서 엽니다. Windows PowerShell에서 `npm` 실행이 제한되면 `npm.cmd start`를 사용합니다. 모바일 기준 화면 크기는 430 × 794이며, 데스크톱에서도 모바일 화면을 확인할 수 있습니다.

## 주요 기능

- **온보딩**: 프로필과 취향 선택, 룩 프리뷰 스와이프, 코디 사진 등록
- **탐색**: 추구미와 공개 코디 탐색, 상품 상세 및 가격 비교, 이유와 함께 찜하기
- **옷장과 코디**: 보유 의류와 찜 관리, 폴더 분류, 아이템을 섞어 코디 만들기
- **먼털이**: 정리할 찜 제안, 캐릭터와 말풍선 모션, 정리 동작
- **착용 기록**: 등록 완료 모달, 날짜별 코디와 코디 조언 확인

## 구성

| 경로 | 역할 |
| --- | --- |
| `prototype/app/` | 화면, 스타일, 상태 및 상호작용 |
| `prototype/app/assets/` | 앱에서 사용하는 이미지와 글꼴 |
| `prototype/serve.cjs` | 로컬 개발 서버 |
| `demo/` | 시연용 데이터, 녹화 및 검증 도구 |
| `docs/` | 기능 범위와 개발 안내 |
| `01_Project_Context/` ~ `10_Workflow_Validation/` | 조사·문제 정의·전략·여정·PRD·디자인·시연·발표·검증 |

[기능 및 데이터 범위](docs/PRODUCT.md) · [개발과 Git 사용](docs/DEVELOPMENT.md) · [이미지와 글꼴](docs/ASSETS.md) · [녹화와 검증](demo/README.md)

## 조사와 설계 문서

구글폼 30명과 1:1 인터뷰를 중심으로 [조사 개요](02_Research/RESEARCH_PLAN.md), [설문 문항](02_Research/SURVEY_QUESTIONS.md), [인터뷰 요약](02_Research/INTERVIEW_SUMMARY.md), [추가 질문지](02_Research/FOLLOW_UP_QUESTIONS.md)를 정리했습니다. 현재 장표의 응답 수·분모·목표 지표는 [수치 대조표](02_Research/SURVEY_RESULTS.md)에서 추적합니다.

[문제 정의](03_Problem_Definition/README.md)와 [사용자 여정](05_User_Journey/README.md)은 [PRD](06_IA_PRD/PRD.md)의 기능·수용 기준으로 연결되며, [검증 결과](10_Workflow_Validation/VALIDATION_RESULTS.md)에는 실제 수행한 개발 검사를 기록했습니다.

개발 상세는 [IA·PRD 목차](06_IA_PRD/README.md)에서 화면·상태 전이·데이터 모델·비즈니스 규칙·예외·인수 테스트·개발 순서까지 볼 수 있습니다. [심리학 근거](02_Research/PSYCHOLOGY_FRAMEWORK.md), [디자인 철학과 카피](07_Design_System/DESIGN_PHILOSOPHY.md), [PPT·영상 및 프로젝트 스킬](skills/README.md), [v1·v2와 실패 기록](history/README.md)도 함께 보관합니다.

## 시연 데이터

프로필·찜·코디 기록은 브라우저의 `localStorage`에 저장됩니다. 카메라와 앨범은 포함된 사진을 사용하는 시연용 화면입니다. 추천, 조언, 판매처 및 가격 비교에는 예시 데이터가 포함되며 실시간 AI 분석이나 결제·쇼핑몰 계정 연동은 제공하지 않습니다.

이 저장소의 `main`이 현재 개발 기준입니다. 프로젝트 루트에서 `npm start`를 실행하면 현재 앱을 엽니다.
