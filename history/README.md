# 버전·실패·의사결정 기록

현재 앱을 정리하면서 이전 커밋을 삭제하거나 Git 이력을 재작성하지 않았다. 현재 실행은 main의 prototype/app이며, 과거 코드는 비교·학습용으로 보존한다. 옛 파일을 현재 폴더에 통째로 덮어써 실행 기준을 바꾸지 않는다.

## 자료

- [버전 흐름](VERSION_HISTORY.md): 주요 커밋과 설계 변화.
- [실패와 수정 이유](DECISION_LOG.md): 증상·원인·선택·회귀 기준.
- `snapshots/v1/app-v1.js`, `snapshots/v1/app-v1.css`: 이전 저장소의 원본 소스 복사.
- `snapshots/v2/app-v2.css`: 별도 존재하는 v2 스타일 원본. 이 파일만으로 완전한 실행 앱이 되지는 않는다.
- `archive-index.csv`: 과거 코드 백업의 원래 경로·blob·커밋과 GitHub 링크.

v1·v2라는 파일 이름과 이후 app-vNN 번호는 코드 백업의 식별자다. 리서치 단계나 현재 제품 릴리스의 의미로 임의 재정의하지 않는다. 완전한 이전 실행 상태가 필요하면 해당 커밋을 별도 clone·worktree에서 열고 그 당시의 이미지·서버·데이터를 함께 사용한다.

## 복원 방법

GitHub의 commit 링크 또는 archive-index의 파일 링크에서 읽을 수 있다. 로컬에서는 `git show <commit>:<path>`로 내용만 비교한다. 실제 실행 비교는 별도 폴더에서 하고 일반 브라우저의 localStorage를 초기화하지 않는다. 현재 수정 중인 폴더에서 reset·파일 덮어쓰기로 과거 화면을 확인하지 않는다.

과거 문서의 기능 설명은 당시의 기록이다. 현재 구현 여부는 PRODUCT-STATUS와 PRD를 기준으로 판단한다.
