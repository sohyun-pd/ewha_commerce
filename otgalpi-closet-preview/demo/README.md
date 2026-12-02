# 옷갈피 제품 쇼케이스

다른 컴퓨터에서는 이 폴더에서 `npm install`, `npx playwright install chromium`을 실행합니다. 앱은 `OTGALPI_PORT=4174`로 설정하고 `npm start`로 실행합니다. PowerShell에서는 `$env:OTGALPI_PORT='4174'; npm start`입니다. 기존 작업 환경에서는 인접한 `otgalpi/node_modules`도 대체 경로로 사용합니다.

클린걸 상세부터 OOTD 스와이프와 상품 상세까지는 `npm run demo:mood`로 녹화합니다. 조선굴림은 앱에 포함된 로컬 TTF를 사용합니다. 첫 진입, 스와이프, 맞춤 정보, 가격의 출력 프레임을 확인하세요.

첫 시나리오는 온보딩입니다. 프로젝트가 `http://127.0.0.1:4174/`에서 실행 중일 때 `node demo/recorder/onboarding.cjs`로 다시 녹화합니다. Playwright와 ffmpeg-static은 인접한 `otgalpi/node_modules`를 사용합니다.

홈 탐색은 `node demo/recorder/home.cjs`로 녹화합니다. 고정 프로필과 클린걸 팔로우 상태를 별도 브라우저 컨텍스트에 넣고, 글로브·대지·무드 목록·상세 진입·검색 결과를 순서대로 확인합니다. 앱의 CSS나 좌표 계산은 확대·수정하지 않고 430 × 794 모바일 화면에서 캡처 영역만 2배로 샘플링합니다. 캡처 시각을 보존한 가변 프레임 영상으로 출력하므로 실제 프레임 수는 실행 환경의 처리 속도에 따라 달라집니다.

움직임 우선 비교본은 `node demo/recorder/home.cjs --smooth`로 만듭니다. 430 × 794에서 Playwright 영상으로 직접 녹화한 뒤 출력만 2배 확대합니다. 이 환경의 실제 캡처는 25fps이며 60fps로 보간하지 않습니다.

동작별 대기 시간은 `timelines/onboarding.json`, 고정 화면 크기와 시나리오는 `scenarios/onboarding.json`에 있습니다. 깨끗한 브라우저 컨텍스트에서 시작하며 필수 요소가 없거나 브라우저 오류가 나면 실패 처리합니다. 430 × 794 모바일 레이아웃을 2배 크기로 렌더링하여 860 × 1588로 직접 캡처합니다. Playwright의 실제 프레임 속도를 보존하며 60fps로 보간하지 않습니다. 결과 MP4, 시간표 및 주요 프레임은 `exports/`에 생성됩니다.
