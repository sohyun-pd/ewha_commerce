# 컴포넌트·레이아웃 계약

## 화면 골격

앱 셸은 top / view / bar / tabs / sheets / toast / fx로 나뉜다. 본문과 하단 행동의 높이를 분리하고, 시트가 열린 상태에서 배경의 선택·스크롤이 의도 없이 바뀌지 않게 한다. 모바일 기준은 430×794이며 작은 높이에서도 주 행동이 가려지지 않아야 한다.

| 컴포넌트 | 입력 | 상태 | 책임 |
| --- | --- | --- | --- |
| Button | label·action·payload | default·pressed·disabled·busy | 실제 한 행동, 읽을 수 있는 이름 |
| GarmentCard | item ID·photo·saved | available·sold·owned·selected | 사진과 상품 ID의 정합 |
| PurposeMenu | item ID·reason | closed·open·selected | 한 목적 선택·click 중복 방지 |
| LookWidget | 룩 배열·current index | idle·dragging·settling | 전체 카드의 같은 목표 인덱스 |
| BottomSheet | type·content·origin | opening·open·updating·closing | 포커스·스크롤·닫기 |
| OutfitSlots | 4개 slot·locks | empty·selected·locked | 고정 아이템 보존 |
| DusterSuggestion | candidates·reasons | absent·available·hidden·applying | 제안과 삭제의 분리 |
| CompletionDialog | saved record ID | open·closed | 저장된 사진·날짜·다이어리 연결 |

## 시각 토큰

기본 토큰은 app.css의 canvas/ink/secondary/muted/line, page 간격, card·hero 반경, spring·ease와 font다. 화면별 최종 스타일이 일부 재정의되므로 소스 앞부분의 옛 버전 주석만 기준으로 전체 테마를 바꾸지 않는다. 새 컴포넌트는 기존 버튼·목록·시트의 최종 스타일을 먼저 확인한다.

사진은 원래 비율과 크롭 기준을 보존한다. 누끼 이미지는 구매 후보와 보유품의 식별에 사용하고, 사진 속 옷과 다른 상품을 실제 대응처럼 연결하지 않는다. 로고·본문 글꼴·주요 상품 제목 글꼴은 포함된 로컬 자산을 우선 사용한다.

## 상태와 접근성

선택을 색만으로 알리지 않고 pressed/current/checked 같은 상태를 일치시킨다. 아이콘 버튼에도 행동 이름을 제공한다. 모달 진입 시 적절한 요소로 포커스를 이동하고 닫을 때 origin으로 복귀한다. 긴 목록과 큰 글자에서도 CTA가 가려지지 않도록 실제 렌더링으로 검사한다.

## 변경의 영향

전역 input·button·img 규칙은 다른 화면을 함께 바꿀 수 있다. 체크박스·가격·하단 바를 수정하면 같은 유형의 온보딩·상품·코디 시트를 같이 확인한다. 상태 저장과 컴포넌트 교체를 한 번에 바꿀 때는 스크롤·선택·포커스의 회귀 검사를 포함한다.
