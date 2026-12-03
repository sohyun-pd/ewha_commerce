# 주요 버전 흐름

| 커밋 | 변화 | 현재 설계에 남은 의미 |
| --- | --- | --- |
| [c58613d](https://github.com/sohyun-pd/ewha_commerce/commit/c58613d) | 폴더 탐색, 추구미 팔로우, 무드 목록 기본 닫힘 | 사진·탐색 중심의 위계 |
| [f080395](https://github.com/sohyun-pd/ewha_commerce/commit/f080395) | Finder 옷장, 코디 폴더와 선택해서 코디 | 내 옷·찜·저장 코디의 구조 |
| [a5ec97e](https://github.com/sohyun-pd/ewha_commerce/commit/a5ec97e) | 코디 시트의 주 행동·저장 분리 | CTA 의미와 실제 저장 |
| [ca07059](https://github.com/sohyun-pd/ewha_commerce/commit/ca07059) | 데스크톱형 옷장, Globe, 달력, 상품 상세와 쇼핑 기록 | 현재 탐색·옷장·기록의 골격 |
| [58a73d9](https://github.com/sohyun-pd/ewha_commerce/commit/58a73d9) | 먼털이 말풍선과 코디 모델 정리 | 제안 진입과 실제 사진의 일치 |
| [6845b1b](https://github.com/sohyun-pd/ewha_commerce/commit/6845b1b) | 온보딩·코디 기록 시연 | 등록에서 다이어리로 연결 |
| [0268705](https://github.com/sohyun-pd/ewha_commerce/commit/0268705) | 개인 코디 다이어리 흐름 | 기록 ID·날짜·조언 |
| [18a2380](https://github.com/sohyun-pd/ewha_commerce/commit/18a2380) | 현재 UI 복원과 별도 주간 프롬프트 정리 | 주간 기록과 분석 기능의 분리 |
| [4114a53](https://github.com/sohyun-pd/ewha_commerce/commit/4114a53) | 다이어리 변경과 최신 UI 통합 | 브랜치별 변경의 결합 |
| [7d5bf5b](https://github.com/sohyun-pd/ewha_commerce/commit/7d5bf5b) | 현재 앱을 루트 기준으로 통합, 리서치·검증 문서 정리 | main과 npm start의 기준 일치 |

## v1·v2 보존

원본은 [161728b의 legacy](https://github.com/sohyun-pd/ewha_commerce/tree/161728b/prototype/legacy)와 [코드 백업](https://github.com/sohyun-pd/ewha_commerce/tree/161728b/docs/history/backups)에 남아 있다. 일부 소스는 snapshots에 직접 복사했고 나머지 원본 경로는 archive-index에 기록했다. CSS만 남아 있는 버전에 새 JavaScript를 만들어 원본으로 소개하지 않는다.

## 원복처럼 보였던 구조

실행하는 로컬 폴더, 루트의 과거 앱, 최신 시연본의 하위 폴더와 기본 main·별도 브랜치가 나뉘어 있었다. 다른 폴더에서 실행하거나 예전 main을 받으면 다른 화면을 보게 되는 상태였다. 현재는 main 루트의 prototype/app과 한 실행 명령을 기준으로 정리했다. 앞으로도 변경 시작 전 branch·remote·실행 위치를 확인한다.
