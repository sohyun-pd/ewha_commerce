# 데이터 모델과 저장 계약

현재 모델은 브라우저 localStorage와 정적 카탈로그로 구성한다. 서버 데이터베이스가 존재한다는 전제를 두지 않는다. 금액은 KRW 정수, 시간은 epoch milliseconds, 날짜 구성의 m은 1~12다.

## 엔터티 관계

상품 ID는 찜·보유 여부·코디 슬롯·착용 기록의 item 연결에서 재사용한다. 공개 OOTD와 저장한 코디는 구분한다. 착용 사진은 실제 기록에 연결하고, 공개 사진·시연 사진을 사용자 업로드의 출처로 바꾸지 않는다.

### Profile

| 필드 | 타입 | 규칙 |
| --- | --- | --- |
| gender | f / m / x / 빈 문자열 | 알려진 선택값만 허용 |
| age | 선택된 연령대 / 빈 문자열 | UI 선택 목록과 일치 |
| bodyShape | 선택값 / 빈 문자열 | 모르는 상태 허용 |
| personalColor | 선택값 / 빈 문자열 | 미선택을 부적합으로 해석하지 않음 |
| height | number / 빈 문자열 | 50~280cm |
| weight | number / 빈 문자열 | 15~500kg |
| styles | string[] | 지원 스타일만 포함하고 중복 제거 |

범위를 벗어난 수치는 임의 보정하지 않고 정규화 시 빈 값으로 처리한다. 입력 검증 개선 시 필드 옆 설명과 원래 입력 유지 정책을 함께 적용한다.

### Garment

| 필드 | 타입 | 의미 |
| --- | --- | --- |
| id | string | 카탈로그·사용자 의류의 고유 키 |
| name | string | 표시 상품명 |
| slot | top / bottom / shoes / bag | 코디 슬롯 |
| kind | string | 니트·재킷 등 종류 |
| color, style | string | 비교·조합에 쓰는 속성 |
| price | number | 원 단위 금액 |
| shop, brand | string | 판매처·브랜드; 데이터에 따라 선택 |
| photo | string | 로컬 사진 매핑 |
| sold | boolean | 판매 중단·품절 |
| real | object / 선택 | 실제 상품의 상세 정보가 있는 경우 |
| lengthCm | number / 선택 | 비교에 사용할 수 있는 실측 값 |

보유 여부는 상품 필드가 아니라 engine의 owned ID 집합에서 관리한다. `owned()`는 의류 객체가 아닌 ID 목록을 반환하므로 사용 시 `item(id)`로 조회한다.

### WishlistEntry

```json
{
  "id": "catalog-item-id",
  "folder": null,
  "reason": "코디 참고용이에요",
  "note": "",
  "savedAt": 0,
  "seenAt": 0,
  "reviewedAt": 0
}
```

위 구조는 형식 설명용이며 사용자 응답이나 실상품 레코드가 아니다. note는 최대 40자, 존재하지 않는 상품과 중복 ID는 읽을 때 제거한다. reason은 현재 4개 목적 또는 지원하는 기존 목적값만 허용한다.

### Outfit

슬롯은 항상 top/bottom/shoes/bag 네 키를 갖고 값은 해당 슬롯의 상품 ID 또는 null이다. 다른 슬롯의 ID가 들어오면 null로 정규화한다. 저장 모델은 id, name(최대 64자), slots, original, personId, heldIds다. original은 처음 본 조합을 보존하고 heldIds는 현재 선택에 실제 포함된 ID만 유지한다. 빈 네 슬롯은 저장하지 않는다.

### OutfitRecord

필드는 id, img, items(string[]), core, y, m, d, ts다. 일반 등록 ID는 `oo-` 접두부를 사용하고, 현재 등록 시점의 로컬 날짜를 기록한다. 현재 앱은 최신 30건을 보관한다. 온보딩 다중 사진은 첫 사진을 오늘, 다음 사진을 전날 순으로 배치하는 시연 규칙이다. 실제 촬영일 추출이나 EXIF 분석으로 소개하지 않는다.

## 저장 키

| 키 | 타입 | 담당 |
| --- | --- | --- |
| otgalpi.v2.profile | Profile | app.js |
| otgalpi.v2.onboarded | done 문자열 | app.js |
| otgalpi.v2.look | WishlistEntry[] | app.js |
| otgalpi.v3.looks | 작업 세션 기록 배열, 최대 30 | app.js |
| otgalpi.v2.bench | 코디 세션 | app.js |
| otgalpi.v3.budget | amount / payday / only | app.js |
| otgalpi.v3.follow | core ID 배열 | app.js |
| otgalpi.v3.ootds | OutfitRecord[], 최대 30 | app.js |
| otgalpi.v3.folderNames | 목적 이모지 → 표시 이름 | app.js |
| otgalpi.v3.mineFolders | 보유 의류 ID → 목적 문구 | app.js |
| otgalpi.v3.swept | 자동 정리된 찜 배열 | app.js |
| otgalpi.v3.recent | 최근 검색어, 최대 6 | app.js |
| otgalpi.wardrobe.v1 | custom / owned / outfits | wardrobe-engine.js |

## 복원·변경 규칙

JSON 파싱 실패는 앱 전체 실패로 전파하지 않는다. 알려진 스키마 필드만 읽고 ID·길이·숫자 범위를 정규화한다. 폴더 표시 이름과 데이터 분류 키는 분리한다. 앞으로 키를 변경할 때는 기존 데이터를 읽고 새 스키마로 저장하는 migration을 만들며, 정상 변환을 확인하기 전 이전 키를 지우지 않는다.

사진의 data URL은 localStorage 용량을 빠르게 소모할 수 있다. 실제 사용자 사진을 지원하는 확장에서는 IndexedDB 또는 파일 저장소를 사용하고 현재 저장 모델과 변환 경로를 정의한다. 저장 실패의 성공 표시 방지는 [예외 명세](EDGE_CASES.md)를 따른다.
