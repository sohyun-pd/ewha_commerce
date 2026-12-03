# 상태 전이와 불변 조건

## 앱과 탐색

`route.view`는 onboarding/explore/look/my/bench/wardrobe/archive/fitmap 중 현재 구현의 화면을 가리킨다. 기본 탭은 explore와 my이며, 보조 화면이 새 탭을 의미하지 않는다. 뒤로 가기는 실제 방문 이력 또는 호출한 부모로 복귀한다.

불변 조건: 삭제되거나 없는 상품 ID는 렌더링 전에 거른다. 화면 변경만으로 저장된 데이터가 초기화되지 않는다. 테스트용 URL은 일반 방문 데이터를 덮어쓰는 공개 기능과 구분한다.

## 온보딩

| 현재 상태 | 이벤트 | 다음 상태 | 데이터 |
| --- | --- | --- | --- |
| not-started | 첫 방문 | editing(step=0) | 기존 프로필 또는 기본값의 draft |
| editing | 선택 | editing | draft 필드 갱신 |
| editing | 다음·이전 | transitioning → editing | 단계만 변경 |
| editing | 건너뛰기 | completed | 정규화된 선택 항목 반영 |
| photos | 앨범 열기 | gallery-open | draft 유지 |
| gallery-open | 사진 선택 | gallery-open | 선택 인덱스 토글 |
| gallery-open | 불러오기 | committing | 선택이 1개 이상인 경우만 진행 |
| committing | 저장 완료 | completed + completion-dialog | 프로필·OOTD·온보딩 완료 상태 |
| profile-editing | 닫기 | original-screen | 저장 전 기존 프로필 유지 |

전환 중 중복 다음을 막는다. draft는 저장 전 편집 상태이며 영속 프로필과 구분한다. 사진 저장 실패 시 완료 상태로 표시하지 않는 것이 저장 품질 요건이다. 현재 `store.set`은 저장 오류를 세션 상태로만 흡수하므로 복구 처리는 별도 개발 항목이다.

## 프리뷰 스와이프

| 상태 | 이벤트 | 처리 |
| --- | --- | --- |
| idle | pointerdown | 현재 보이는 위치, 시작 인덱스, 카드 너비 기록 |
| possible-drag | 가로 이동 8px 이상 | dragging, 포인터 캡처 |
| possible-drag | 세로 이동 12px 초과 | 가로 동작 취소, 원래 인덱스로 정착 |
| dragging | pointermove | 사진 위치 즉시 반영, 보조 카드 짧은 시차 |
| dragging | pointerup | 이동·속도로 인접 인덱스를 고르고 settling |
| dragging | pointercancel 또는 실제 캡처 상실 | 시작 인덱스로 settling |
| settling | 새 드래그 | 현재 시각 위치에서 중단 후 이어서 조작 |
| settling | 종료 | 모든 카드가 같은 목표 룩, idle |

불변 조건: 인덱스는 0~n−1 범위다. 한 번의 드래그로 시작 인덱스에서 최대 한 룩 이동한다. 캡처가 자식에서 그리드로 옮겨가며 발생한 자식 lostpointercapture는 전체 제스처 취소로 처리하지 않는다.

## 저장·목적 폴더

not-saved → saved(reason) → saved(new-reason) → removed. 동일 상품은 찜 목록에 한 번만 존재한다. 표시 이름 변경은 reason을 바꾸지 않는다. 보유품의 분류를 바꿔도 찜 목록에 자동 추가하지 않는다.

## 코디 세션

empty → selecting → composing → ready → saved. composing 중 다시 조합은 고정 슬롯을 보존한다. ready에서 조건을 바꾸면 saved 표시를 해제하고 새 변경 상태로 둔다. saved는 실제 저장 데이터가 생성된 상태이며 토스트만 표시한 상태가 아니다.

## 먼털이와 정리

hidden(no-candidate) → available → dialog-open → applying → updated. 사용자가 캐릭터를 닫으면 hidden-for-visit이며 데이터 삭제는 없다. applying 중 버튼 연타는 한 번의 정리만 실행한다. 도중 모션이 중단되어도 데이터 처리는 결정된 항목에 대해 한 번만 수행한다.

## 등록

empty-draft → photo-selected → ready → saving → saved-dialog → diary. 뒤로 가기는 영구 데이터가 아닌 draft만 폐기한다. 새로고침 후에는 saved 기록만 복원한다. 완료 모달은 새 저장을 발생시키지 않으므로 다시 열어도 기록이 늘어나지 않는다.

## 모달 스택

`state.sheets`는 현재 과업의 스택이다. open은 origin 포커스를 기록하고 push, close는 한 단계 pop, dismiss는 전체를 닫는다. 목록 새로 그리기와 시트 내부 갱신을 구분하며 스크롤·선택·세그먼트 표시를 보존한다. 모달의 click과 배경의 닫기 click이 동시에 처리되지 않아야 한다.
