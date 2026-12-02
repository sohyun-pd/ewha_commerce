# 프로토타입과 시연

앱은 `prototype/app/`, 실행 서버는 `prototype/serve.cjs`에 있다. `npm install` 후 `npm start`로 실행한다.

시연 스크립트는 `demo/recorder/`, 설정은 `demo/scenarios/`와 `demo/timelines/`, 기존 발표 영상은 `demo/exports/`에 있다. 자세한 사용법은 [녹화 안내](../demo/README.md)를 본다.

재녹화 요청 기준은 393×852 뷰포트와 3배 해상도, 실제 60fps다. 기존 영상은 그 기준으로 전부 갱신되지 않았다. Maps 제목 수정 영상도 393×852로 녹화했으나 현재 도구에서는 25fps이며 3배 크기로 확대된 버전이다.
