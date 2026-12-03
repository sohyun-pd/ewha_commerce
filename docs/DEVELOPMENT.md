# 개발 안내

## 개발 기준

`main` 브랜치의 `prototype/app/`가 앱 소스입니다. 저장소 루트에서 `npm start`로 실행합니다. 앱 코드를 다른 폴더에 복사해 별도로 수정하면 버전이 갈릴 수 있으므로, 각 컴퓨터에서는 이 저장소를 clone한 한 폴더에서 작업합니다.

```sh
git switch main
git pull --ff-only origin main
npm start
```

파일을 저장한 뒤 브라우저를 새로고침합니다. CSS나 JavaScript를 수정하면 `prototype/app/index.html`의 해당 파일 `?v=` 값도 갱신합니다. 개발 서버는 응답을 캐시하지 않습니다.

## 수정 후 반영

```sh
git status
npm run check
git add <수정한 파일>
git commit -m "변경 내용 설명"
git push origin main
```

여러 컴퓨터에서 작업할 때는 작업 시작 전 pull하고, 마칠 때 commit과 push합니다. 미커밋 변경이 있으면 먼저 커밋하거나 stash한 뒤 pull합니다. 충돌이 생기면 변경 내용을 비교해 해결하며, 최신 화면을 맞추기 위해 강제 push나 전체 파일 덮어쓰기를 사용하지 않습니다.

큰 기능은 `git switch -c feature/기능이름`으로 브랜치를 만들어 작업한 뒤 `main`에 병합할 수 있습니다. 앱은 어떤 브랜치에서도 같은 루트 명령으로 실행됩니다.

## 주요 파일

| 파일 | 수정 대상 |
| --- | --- |
| `prototype/app/app.js` | 라우팅, 화면, 저장 상태와 상호작용 |
| `prototype/app/app.css` | 디자인 토큰, 레이아웃과 모션 |
| `prototype/app/wardrobe-engine.js` | 상품, 보유품과 코디 데이터 |
| `prototype/app/onboarding-looks.js` | 온보딩 룩 위젯의 문구와 이미지 |
| `prototype/serve.cjs` | 로컬 서버와 포트 |

기본 주소는 `http://127.0.0.1:4174`입니다. 다른 포트가 필요하면 `somewear_PORT`를 설정합니다. 이 주소를 바꾸면 브라우저 저장소도 달라지므로, 기존 사용자 상태를 이어 볼 때는 주소를 유지합니다.

## 개발용 패키지와 확인

앱 실행은 Node.js만 사용합니다. 브라우저 검증과 녹화 도구를 사용할 때 패키지를 설치합니다.

```sh
npm ci
npx playwright install chromium
npm run check
npm run verify:onboarding
```

`verify:onboarding`은 별도 서버가 실행 중이어야 합니다. 새 브라우저 컨텍스트를 사용하므로 사용 중인 브라우저의 프로필과 기록을 변경하지 않습니다. 자세한 검증 범위는 [녹화 안내](../demo/README.md)를 참고합니다.

## Git에 포함하는 파일

앱 코드와 필요한 이미지·글꼴, 패키지 설정, 공용 문서와 재현 가능한 검증 도구를 관리합니다. `demo/exports/`, 개인 작업 메모, 에디터 설정, 구버전 사본과 녹화 중간 결과는 `.gitignore`로 제외합니다. 로컬에서 생성한 결과물은 그대로 보관할 수 있습니다.

기존 커밋 이력은 유지되므로 이전 구현은 Git 기록에서 확인할 수 있습니다. 과거 브랜치의 파일을 통째로 현재 앱에 덮어쓰기보다 필요한 변경만 비교해 반영합니다.
