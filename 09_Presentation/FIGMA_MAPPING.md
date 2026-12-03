# Figma 장표와 문서 매핑

기준: 2026-12-03, 현재 Figma 파일의 표시 이름과 노드 ID. 장표 순서와 푸터 번호가 일부 다르므로 제목과 노드 ID로 연결한다. 읽기 과정에서 숨김 장표는 현재 발표와 구분했다.

| 현재 슬라이드 이름 | 내용 | 연결 문서 | 코드·검증 |
| --- | --- | --- | --- |
| [3 · Where style begins](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=3-39) | 타인의 착장, 내 옷 활용, 구매 경험과 성별 비교 | 설문 수치 대조·집계 CSV | 조사 자료 |
| [4 · What matters before buying](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=3-70) | 내 옷과의 조합·실측·가격 | 설문 수치 대조 | 조사 자료 |
| [5 · 1:1 인터뷰](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=3-100) | 보유 의류의 실측을 비교 기준으로 사용 | 인터뷰 요약 | 개인화 상세 |
| [6 · Behavioural personas](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=3-294) | Styling First·Compare First | 문제 정의·행동 페르소나 | 과업 모델 |
| [7~9 · Scenarios·Insight](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=197-39) | 코디 참고와 구매 비교 | 사용자 여정·리서치 종합 | FR-03~06 |
| [10 · Business perspective](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=141-2) | 저장 재방문과 핏 정보의 사업 가설 | 선행 연구·제품 전략 | 목표 지표 |
| [12~13 · Reframing·Hypothesis](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=176-3) | 나의 기준·발견→코디→기록 | 제품 전략·PRD | FR-02~09 |
| [18 · 시작하기](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=155-2) | 프로필·쇼핑 선호·코디 등록 | PRD·시연 가이드 | viewOnboarding·mountBook |
| [19 · 탐색](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=155-4) | Globe·맵·검색·팔로우 | IA·사용자 여정 | viewExplore |
| [20 · 찜과 비교](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=186-2) | 저장 목적과 보유 옷 비교 | PRD FR-03·04 | 상품 상세·이모지 저장 |
| [21 · 내 옷장](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=155-10) | 폴더·내 옷 코디·구매 후보 총액 | PRD FR-05·06 | 코디 시트·wardrobe-engine |
| [22 · 착용 기록](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=155-14) | 실제 코디·날짜별 조언 | PRD FR-08·09 | ootdComplete·viewArchive |
| [24~25 · 테스트 반영·먼털이](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=3-526) | 초기 3명 테스트 기술·정리·실상품 PoC | 검증 계획·현재 구현 상태 | tidyPlan·tidyAuto |
| [26 · AI와 작업한 방식](https://www.figma.com/slides/sQtI3R00zLFxevtabwMGqo?node-id=281-4) | 프로젝트 기준과 반복 검증 | 개발 안내·검증 결과·목차 | npm run check·verify:app |

## 수치 연결

설문 관련 인원과 분모는 [SURVEY_RESULTS.md](../02_Research/SURVEY_RESULTS.md)에 모았다. 해당 문서는 현재 장표에 표시된 수치의 원래 맥락을 함께 기록한다. 목표인 확신도·재방문·구매 전환을 달성 결과로 합치지 않으며, 초기 3명 테스트와 10명 기준 시나리오 수치를 하나의 연구 표본으로 합산하지 않는다.

## 현재 발표와 숨김 자료

현재 발표의 핵심은 보유 옷 기준의 비교, 내 옷 코디와 날짜별 기록이다. 숨김 상태인 별도 주간 스타일 분석 장표는 현재 시연 기능을 설명하는 근거로 사용하지 않는다. 폴더 구조를 보여주는 장표는 과거 문서 배치를 포함하므로 현재 제출 자료는 루트 목차를 기준으로 읽는다.
