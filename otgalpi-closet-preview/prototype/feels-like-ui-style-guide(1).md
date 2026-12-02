# feels like. — UI Style Guide

> White-first, photo-led, playful utility. 10~20대가 매일 쓰고 싶은 감각적인 모바일 서비스 디자인.

이 가이드는 feels like.의 최종 UI 콘셉트를 다른 앱에도 재사용하기 위한 디자인 명세다. 날씨 앱에 한정하지 않는다. 아래 수치와 토큰은 이미지에서 추출한 정확한 원본 디자인 시스템이 아니라, 레퍼런스의 인상을 재현하기 위한 권장 구현값이다.

**바이브코딩으로 바로 적용하기** — [스타일 선택](#11-pinterest-스타일을-앱에-적용하기) → [복붙 프롬프트](#바이브코딩용-복붙-프롬프트).

## 1. Art direction

- **Core:** Gen Z lifestyle utility, social discovery, editorial minimalism, tactile interaction.
- CORNER 스타일의 로컬 소셜 탐색, 실제 스마트폰 스냅사진, iOS의 간결한 조작 감각을 참고한다. 특정 앱 화면을 그대로 복제하지 않는다.
- 순백색과 쿨그레이를 바탕으로 블랙 타이포그래피, 라임 포인트, 자연스러운 블루 사진을 사용한다.
- 정보는 명확하게, 핵심 인터랙션은 과감하게. 화면마다 하나의 시각적 주인공을 둔다.
- 장난스러움은 형태, 크롭, 짧은 카피에서 만든다. 캐릭터나 장식으로 채우지 않는다.
- 실제 출시 가능한 제품 화면을 목표로 한다. 미래형 콘셉트 아트나 광고 포스터처럼 만들지 않는다.

## 2. Design tokens

### Color

| Token | HEX | Usage |
|---|---|---|
| canvas | #FFFFFF | 기본 배경 |
| canvas-cool | #F5F6F8 | 대체 배경, 그룹 영역 |
| surface | #EFF0F2 | 비활성 칩, 보조 컨트롤 |
| ink | #101112 | 제목, 본문, 주요 버튼 |
| secondary | #686D75 | 보조 정보 |
| muted | #858A93 | 메타데이터 |
| line | #E4E6EA | 구분선, 경계 |
| lime | #D8F65B | 핵심 CTA, 선택, 강조 |
| sky | #A9C9F4 | 감각적 그래픽, 보조 상태 |
| lavender | #DCD8FA | 보조 카테고리 |
| pink | #F5D8E3 | 제한적 보조 카테고리 |

색상 규칙: 흰색/회색 70~80%, 콘텐츠 사진과 검정 15~25%, 강조색 5~10% 정도를 출발점으로 삼는다. 라임 위에는 검정 텍스트를 사용한다. 작은 글자는 접근성 대비를 검증한다. 전체 배경을 노란색이나 베이지로 물들이지 않는다.

### Typography

- Korean: Pretendard 또는 시스템 한글 산세리프.
- English: SF Pro (iOS 시스템), Inter 또는 유사한 중립적 산세리프.
- 로고/브랜드: 38–48px, 750–850 weight, 자간 -0.045em 전후. 소문자 워드마크를 활용하되 모든 제목에 기울임을 적용하지 않는다.
- Hero: 30–40px / line-height 1.05–1.15 / 700–800.
- Page heading: 24–28px / 700.
- Section heading: 18–20px / 650–700.
- Body: 14–16px / line-height 1.45–1.6 / 400–500.
- Caption: 12–13px / 400–500.
- Chip: 12–14px / 500–600.
- 숫자나 시간은 tabular numerals를 적용할 수 있다. 영문 카피는 짧고 자연스럽게, 한글은 일상적인 표현으로 작성한다.

### Spacing & shape

- Base spacing: 4px. 주요 간격: 8, 12, 16, 20, 24, 32, 40px.
- Mobile reference viewport: 390 × 844 logical px. 실제 기기 safe area에 맞춰 조정.
- Horizontal margin: 20px (밀도 높은 화면 16px).
- Section gap: 24–32px. 카드 간격: 8–12px.
- Card radius: 16–22px. Hero card: 24–32px.
- Pills: 999px. 작은 사진 스티커: 10–14px 또는 원형.
- Touch target: 최소 44 × 44pt 권장. 작은 아이콘에도 충분한 터치 영역을 확보.
- Shadow: 기본 없음. 떠 있는 컨트롤에는 필요할 때만 `0 3px 12px rgba(16,17,18,0.08)`.

## 3. Layout system

### Default mobile screen

1. Native status bar / safe area.
2. Compact brand header: 작은 워드마크 + 위치/필터/프로필 중 필요한 요소만.
3. Hero: 현재 화면의 핵심 가치가 드러나는 사진, 짧은 문장, 다이얼 또는 인터랙티브 오브제.
4. Context chips: 3–5개의 짧은 선택지. 필요 시 가로 스크롤.
5. Content: 사진 중심 카드, 지도 또는 행동 데이터. 다음 항목이 살짝 보이게 하여 스크롤을 유도할 수 있다.
6. Primary action: 한 화면에서 가장 중요한 행동 하나를 명확하게.
7. Bottom navigation: 3–5개 목적지, 아이콘과 짧은 라벨. safe area 확보.

모든 화면을 이 구조에 강제로 맞추지 않는다. 탐색 화면은 지도나 사진을 화면 전체에 배치해도 좋고, 플레이어는 핵심 컨트롤에 집중한다.

## 4. Components

| Component | Spec |
|---|---|
| Primary CTA | 라임 또는 검정, 높이 48–56px, pill, 동사 중심 카피 |
| Secondary CTA | 흰색 또는 쿨그레이, 검정 글자, 얇은 경계선 선택적 |
| Filter chips | 선택: 검정 배경/흰색 글자. 비선택: 쿨그레이/검정 글자 |
| Photo card | 실제 스냅사진, 16–20px radius, 제목 한두 줄, 최소한의 메타정보 |
| Avatar stack | 24–32px 원형, 2px 흰 테두리, 3–4명 이후 +N |
| Mini player | 썸네일 + 제목 + 재생 버튼, 필요 시 짧은 파형 |
| Bottom sheet | 흰색, 상단 radius 24–28px, drag handle, 주요 액션 하나 |
| Map marker | 작은 실제 사진 썸네일 또는 플랫 아이콘, 흰색 테두리, 짧은 라벨 |
| Status | 색상뿐 아니라 텍스트/아이콘으로 상태 전달 |

아이콘은 일관된 선 굵기의 간결한 시스템 아이콘 계열을 사용한다. 장식적인 이모지를 모든 요소에 붙이지 않는다.

## 5. Photography & graphic language

- 친구가 스마트폰으로 찍은 듯한 자연광, 일상적 구도, 실제 도시와 사람의 생활을 담은 사진.
- 패션 화보처럼 지나치게 연출하거나 인공적인 HDR, 과도한 보정, 강한 필름 그레인을 적용하지 않는다.
- 사진의 모서리는 둥글게 하되, 모든 이미지를 같은 둥근 카드에 가두지 않아도 된다.
- 큰 그래픽 오브제는 한 화면에 하나만. 원형, 비정형 실루엣, 사진 마스킹, 평면 파형 등을 사용한다.
- 제한적으로 작은 손그림 선을 쓸 수 있으나 무의미한 낙서나 반짝임을 반복하지 않는다.
- 그라데이션은 이미지 내부의 실제 하늘이나 필요한 상태 표현에만 절제해 사용한다. 기본 UI는 flat 2D.

## 6. Interaction principles

- **One gesture, one meaning:** 탭=선택/재생, 스와이프=다음 콘텐츠, 다이얼=시간/범위 탐색. 제스처의 결과를 예측할 수 있게 한다.
- 기존 목록 UI를 대체하려면 새로운 인터랙션이 실제 과업을 더 쉽거나 재미있게 만들어야 한다.
- 사운드: 사용자 요청으로 재생, 즉시 정지 및 음량 조절 가능. 필수 정보를 소리에만 의존하지 않는다.
- 햅틱: 선택 확정, 시간 구간 이동, 연결 성공 등 의미 있는 상태 변화에만 사용. 끌 수 있게 한다.
- Motion: 일반 상태 변화 150–250ms, 화면 전환 250–350ms 권장. Reduce Motion 지원.
- Social: 게시물 업로드를 강제하지 않는다. 저장, 선택, 방문 확인, 함께 듣기 등 핵심 행동에서 동의 기반 소셜 신호가 쌓이게 한다. 위치 공유는 기본적으로 최소화한다.
- Loading / Empty / Error / Permission denied 상태도 설계한다. 실제 데이터와 예시 데이터를 구분한다.

## 7. Avoid — AI-looking UI

- 누리끼리한 베이지/크림 전체 배경, 세피아 필터.
- 검정 배경 + 네온 + SF 대시보드 조합.
- 과도한 글로우, 유광 플라스틱, 크롬, 3D 유리, 홀로그램.
- 종이 질감, 가짜 필름 노이즈, 무의미한 손그림 장식.
- 캐릭터, 게임 아이템, 과도하게 귀여운 날씨 아이콘.
- 지나치게 큰 로고, 의미 없는 영문 카피, 깨진 글자, 반복되는 카드.
- 실제 지도 축척과 맞지 않는 핀, 가짜 실시간 정보, 구현 불가능한 조작 요소.
- 기울어진 휴대폰 여러 대, 손가락 렌더링, 광고 포스터 구성 (별도로 요청한 경우 제외).

## 8. Reusable AI design prompt

다른 앱의 기획 내용을 아래 변수에 넣고 전체 가이드를 함께 첨부한다. 이미지 생성뿐 아니라 Figma 디자인, 바이브코딩, UI 리뷰의 기준으로도 사용할 수 있다.

```text
Design a production-ready mobile app UI using the attached feels like. UI Style Guide.

App name: [APP_NAME]
Target users: [TARGET_USERS]
Core problem: [PROBLEM]
Primary user action: [PRIMARY_ACTION]
Screen to design: [SCREEN]
Key interaction: [INTERACTION]
Required content: [CONTENT]

Create a contemporary Gen Z lifestyle utility app, with a clean cool-white and
light cool-gray canvas, confident black sans-serif typography, compact pill
controls, natural candid smartphone photography, restrained acid-lime accents,
and clear functional hierarchy. Use a flat 2D design language, a single strong
hero element, consistent spacing, believable iOS safe areas, and realistic
content density. Take inspiration from modern social discovery apps without
copying any existing interface.

Make the primary interaction immediately understandable. Prioritize utility
over decoration. Use accurate short UI labels and believable data. Social
signals should support the task rather than become a generic Instagram feed.

Avoid warm beige, sepia, paper grain, neon glow, sci-fi styling, glossy 3D
objects, cute mascots, excessive gradients, arbitrary doodles, large marketing
headlines, illegible text, and fabricated maps.

Output one straight-on portrait app screen, without a phone frame or marketing
poster unless requested. For multiple screens, keep the design tokens consistent
and output each screen as a separate asset. Do not reuse the weather concept
unless the new app actually requires it.
```

### 예시: 새 앱에 적용

```text
APP_NAME: after class.
TARGET_USERS: 20대 대학생
PROBLEM: 공강 시간에 갈 곳을 빠르게 찾기 어렵다.
PRIMARY_ACTION: 남은 시간에 맞는 주변 장소 선택
SCREEN: Home / Explore
INTERACTION: 30·60·90분 칩 선택 시 장소와 이동 가능 범위 갱신
CONTENT: 현재 위치, 남은 시간, 친구가 저장한 장소, 이동 시간, 저장 버튼
```

## 9. Implementation starter (CSS)

```css
:root {
  --canvas: #fff;
  --canvas-cool: #f5f6f8;
  --surface: #eff0f2;
  --ink: #101112;
  --secondary: #686d75;
  --line: #e4e6ea;
  --accent: #d8f65b;
  --sky: #a9c9f4;
  --radius-card: 20px;
  --radius-hero: 28px;
  --radius-pill: 999px;
  --space-page: 20px;
  --space-section: 28px;
  --font: Pretendard, Inter, -apple-system, BlinkMacSystemFont, sans-serif;
}
body { margin: 0; background: var(--canvas); color: var(--ink); font-family: var(--font); }
.hero-title { font-size: 36px; line-height: 1.1; font-weight: 800; letter-spacing: -.045em; }
.card { border-radius: var(--radius-card); overflow: hidden; }
.chip { border: 0; border-radius: var(--radius-pill); background: var(--surface); color: var(--ink); min-height: 44px; padding: 0 16px; }
.chip[aria-pressed="true"] { background: var(--ink); color: white; }
.primary { min-height: 52px; border: 0; border-radius: var(--radius-pill); background: var(--accent); color: var(--ink); font-weight: 700; padding: 0 24px; }
:focus-visible { outline: 2px solid #3155ff; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
```

## 10. Final design checklist

- [ ] 흰색과 쿨그레이가 기본이며 노란색 색조가 화면 전체를 지배하지 않는가?
- [ ] 한눈에 이해되는 핵심 기능이 있는가?
- [ ] 사진이 실제 사용자 일상처럼 자연스러운가?
- [ ] 과도한 AI풍 효과 없이 실제 구현 가능한 UI인가?
- [ ] 버튼, 글자 크기, 대비, safe area가 적절한가?
- [ ] 소셜 기능이 서비스의 과업에 기여하는가?
- [ ] 새 앱의 목적에 맞게 화면 구조를 바꾸었는가?
- [ ] 예시 데이터 및 지도 표현이 실제 데이터로 오인되지 않는가?

## 11. Pinterest 스타일을 앱에 적용하기

레퍼런스는 [Pinterest ‘옷갈피’ 보드](https://pin.it/BXlzvhR4L)에서 공개로 보이는 핀을 바탕으로 정리했다. 사진이 겹쳐 보이는 컬렉션, 조각을 배치한 기록 화면, 검정 사진 달력, 앨범처럼 탐색하는 화면의 구성을 참고했다. 아래 색상과 크기는 직접 구현하기 위한 권장값이다. 보드 이미지 속 휴대폰 프레임, 광고 문구, 배경판은 앱 화면의 요소에 포함하지 않는다.

### 어떤 화면에 어떤 스타일을 쓸까

| 스타일 | 선택 기준 | 화면 첫인상 | 기본 배경 |
|---|---|---|---|
| **기본형** `utility` | 정보 확인, 검색, 설정, 비교 | 큰 글자와 자연광 사진 하나, 컴팩트한 선택 칩 | 쿨화이트 |
| **사진 더미** `stack` | 저장한 항목이나 폴더를 다시 찾기 | 겹쳐진 실물 사진처럼 보이는 대표 이미지와 작은 컬렉션 | 쿨화이트 |
| **사진 조각** `collage` | 하루의 분위기, 사용자 기록, 여러 장면을 한눈에 보기 | 크기가 다른 사진 조각과 짧은 메모 | 화이트 또는 옅은 파스텔 |
| **검정 사진 달력** `calendar` | 날짜별로 기록을 찾거나 회고하기 | 검정 여백 위로 이어지는 사진과 날짜 그리드 | 차콜 |
| **앨범 탐색** `album` | 콘텐츠를 좌우로 넘기며 듣거나 고르기 | 앨범 커버 하나와 그 뒤에 보이는 다음 커버 | 쿨화이트 또는 옅은 라벤더 |

앱의 대표 화면에 핵심 기능과 가까운 스타일 한 가지를 선택한다. 검색·설정·권한·일반 상세 화면에는 기본형을 우선 적용한다. 앱 전체에서 헤더, 글꼴, 아이콘, 버튼과 탐색 구조를 공유한다. 화면별 스타일은 사진 영역의 구성과 배경에 적용한다. 아래 스타일의 예외는 선택한 화면 안에서만 기존 1~10절의 흰색 및 강조색 규칙보다 우선한다.

### 사진 더미 `stack`

- **390px 기준 배치** — 좌우 여백 20px. 짧은 헤더와 화면 제목 아래, 너비 208–248px의 사진 더미를 가운데 둔다. 사진의 실제 콘텐츠가 보이는 오브제 높이는 180–220px 정도로 잡는다.
- 대표 사진은 앞에 1장, 뒤에는 2–3장. 뒤 사진만 가로로 12–28px, 세로로 6–18px 이동하고 좌우로 4–9° 회전한다. 앞 사진은 수평으로 두거나 3° 이내로 기울인다. 탭 가능한 사진 더미에는 움직여도 그대로인 고정 클릭 영역을 둔다.
- 사진 모서리는 12–16px, 제목과 개수는 사진 아래에서 수평으로 읽히게 한다. 배경이 겹치는 경계에만 옅은 그림자를 쓴다. 컬렉션이 여러 개라면 대표 더미 아래에 작은 더미를 2열로 둔다. 작은 더미는 사진 2장과 한 줄 제목으로 충분하다.
- 더미를 누르면 컬렉션 상세가 열린다. 상세에서는 사진과 항목명을 읽기 쉬운 목록이나 그리드로 펼친다. 사진이 1장이면 1장만 보여주고, 비어 있으면 저장 또는 추가 버튼을 노출한다.
- **적용 예시** — 옷갈피의 ‘저장한 옷’에서 대표 폴더를 사진 더미로 표시하고 아래에 ‘출근룩’, ‘비 오는 날’ 폴더를 나란히 둔다.

### 사진 조각 `collage`

- **390px 기준 배치** — 좌우 여백 20px, 높이 약 260–320px의 캔버스 하나. 주인공 사진 1장은 가로 52–62%, 보조 사진 2장은 각각 28–38% 너비를 기준으로 잡는다. 보조 사진은 주인공의 옆이나 모서리에 배치하며, 핵심 피사체와 읽을 글자는 가리지 않는다.
- 사진은 4:5, 1:1, 3:2 중에서 고른다. 최대 두 장만 ±4° 이내로 기울인다. 화면 전체에 반복하는 대신 캔버스 한 곳에 모은다. 짧은 메모가 필요하면 주인공 사진 아래 또는 빈 모서리에 한 줄을 배치한다.
- 배경은 흰색이나 `#F1EFFA`, `#EAF3FC`처럼 옅은 단색. 선명한 색을 쓰더라도 사진 조각 한 곳에만 적용한다. 스티커나 메모는 실제 데이터나 사용자 기록을 보여줄 때 사용한다.
- 시각적 겹침은 캔버스 내부에 한정한다. 제목·설명·주요 동작은 일반 문서 흐름에 배치한다. 사진을 누르면 개별 상세로 이동하거나 같은 화면에서 사진과 설명을 확대한다.
- **적용 예시** — 날씨 앱 홈에서 15시 하늘을 가장 크게 두고, 오전 거리 사진과 저녁 하늘 사진을 가장자리에 배치한다. 온도, 강수 정보, 예보 시간은 캔버스 위아래에 읽기 쉽게 둔다.

### 검정 사진 달력 `calendar`

- **390px 기준 배치** — 좌우 여백 20px. 짧은 월 이동 헤더 아래에 높이 150–200px의 대표 사진 영역, 그 아래에 요일과 7열 달력, 선택 날짜의 기록 목록을 둔다. 대표 사진 영역의 작은 이미지 3–5장은 한 방향으로 이어지게 배치한다.
- 배경 `#151515`, 표면 `#232323`, 주 텍스트 `#FAFAF7`, 보조 텍스트 `#B7B7B2`, 구분선 `#3A3A37`. 사진의 색이 살아나도록 큰 면은 무채색으로 두고, 현재 선택에는 가는 라임 테두리나 라임 점 하나만 사용한다.
- 날짜 칸은 7열 균등, 칸 간격 4px, 높이 최소 44px. 기록이 있는 셀에만 작은 사진을 표시한다. 날짜 숫자는 사진 밖 또는 불투명 배경 위에 유지한다. 오늘과 선택 상태는 각각 테두리와 점 또는 레이블로 알아볼 수 있게 한다.
- 날짜를 누르면 대표 사진과 아래 기록이 함께 갱신된다. 월 이동은 화살표로 항상 제공한다. 빈 날짜에서도 날짜와 ‘기록 없음’ 상태가 보이도록 한다.
- **적용 예시** — 날씨 사진 일기에서 날짜를 고르면 해당 날의 사진, 기온, 짧은 기록이 바뀐다.

### 앨범 탐색 `album`

- **390px 기준 배치** — 위치나 카테고리를 헤더에 두고, 너비 224–260px의 정사각형 커버를 중심에 배치한다. 양옆 또는 뒤에 다음 커버를 24–40px만 보여 방향을 알려준다. 커버는 사각 사진이나 원형 앨범 아트 중 하나를 주인공으로 삼는다.
- 배경 `#F3F2FA` 또는 흰색. 제목과 재생 컨트롤은 커버 아래에 수평으로 둔다. 흰 배경에서 검정 컨트롤을 기본으로 쓰고, 컬러는 사진이나 현재 선택 상태에 집중한다. 공간이 필요하면 원형으로 둘러싼 썸네일은 4–6개 이내로 배치한다.
- 커버를 스와이프하거나 이전·다음 버튼을 누르면 선택 콘텐츠를 바꾼다. 선택과 재생은 별도 동작이다. 재생한 경우에만 일시정지 상태를 표시하고, 커버 변경은 약 220ms로 전환한다. 모션 감소 환경에서는 즉시 바꾼다.
- **적용 예시** — 날씨 사운드 앱에서 장소·시간대별 사진을 앨범 커버로 보여주고, 현재 선택한 장소의 사운드는 재생 버튼을 눌렀을 때만 시작한다.

## 12. 바이브코딩 구현 규칙

1. **첫 화면의 위계를 먼저 잡는다.** 390px 화면에서 헤더, 핵심 오브제, 주요 행동을 먼저 그린다. 첫 화면에는 주인공 한 개와 주 행동 한 개를 둔다. 섹션을 추가할 때 이미지·행동·정보 중 어떤 역할인지 확인한다.
2. **사진을 콘텐츠로 다룬다.** 사용자가 제공한 파일이나 사용 가능한 실제 사진을 앱 에셋으로 배치한다. 사진별 초점 위치를 지정할 수 있게 하고, 고정 비율 컨테이너와 `object-fit: cover`를 적용한다. 이미지 실패 시 같은 크기의 중립 표면과 제목을 유지한다. 본문 정보를 이미지 픽셀에 합성하지 않는다.
3. **공통 토큰과 스타일별 토큰을 분리한다.** 기존 CSS 변수는 공통으로 쓰고, `data-style`은 화면 루트에서만 적용한다. 화면별 토큰을 배경, 텍스트, 테두리에 연결한다. 새 컴포넌트 폴더나 라이브러리는 프로젝트에 맞을 때만 만든다.
4. **제스처에는 보이는 조작 방법도 둔다.** 스와이프는 이전·다음 버튼, 달력 날짜 선택은 키보드 포커스와 선택 상태, 컬렉션 열기는 링크나 버튼으로 연결한다. 스크린리더에는 사진 제목과 날짜, 재생 유무처럼 실제 과업에 필요한 정보를 전달한다.
5. **320·390·430px에서 화면을 점검한다.** 320px에서 사진 더미와 조각의 겹침을 줄이고 긴 한글 제목은 자연스럽게 줄바꿈한다. 430px에서는 대표 오브제의 최대 너비를 유지한다. 가로 스크롤은 의도한 앨범과 칩 영역 안으로 제한한다. 하단 고정 탐색이 있다면 콘텐츠 끝에 탐색바 높이와 safe area만큼 여유를 준다.
6. **시각과 동작을 함께 검수한다.** 실제 화면을 렌더링하여 390px에서 사진 크롭, 첫 화면의 주요 행동, 텍스트 대비를 확인한다. 주요 버튼의 클릭 결과와 뒤로 가기, 빈 상태나 이미지 실패를 테스트한다. 실제 데이터 연동 전에는 예시 데이터라고 표시한다.

### 화면별 CSS 시작점

9절 기본 CSS에 이어 붙인다. 다음 값은 해당 스타일을 사용하는 화면에서만 적용한다.

```css
.app-screen {
  --screen-canvas: var(--canvas);
  --screen-surface: var(--surface);
  --screen-ink: var(--ink);
  --screen-secondary: var(--secondary);
  --screen-line: var(--line);
  min-block-size: 100dvh;
  background: var(--screen-canvas);
  color: var(--screen-ink);
}

.app-screen[data-style="calendar"] {
  --screen-canvas: #151515;
  --screen-surface: #232323;
  --screen-ink: #fafaf7;
  --screen-secondary: #b7b7b2;
  --screen-line: #3a3a37;
}

.app-screen[data-style="album"] { --screen-canvas: #f3f2fa; }
.app-screen[data-style="collage"] { --collage-canvas: #f1effa; }

.photo-stack {
  position: relative;
  isolation: isolate;
  inline-size: min(72%, 240px);
  aspect-ratio: 6 / 5;
  margin-inline: auto;
}

.photo-stack > img {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  object-position: var(--photo-focus, center);
  border-radius: 14px;
  transform: translate(var(--photo-x, 0), var(--photo-y, 0))
             rotate(var(--photo-rotation, 0deg));
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}

.calendar-grid > button { min-block-size: 44px; }
```

더미의 뒤 사진부터 DOM에 넣고 개별 사진에 `--photo-x`, `--photo-y`, `--photo-rotation`을 지정한다. 제목과 개수는 사진 더미 다음에 배치한다. 달력의 날짜 텍스트와 선택 테두리는 사진과 별개로 렌더링한다.

### 바이브코딩용 복붙 프롬프트

```text
첨부한 feels-like UI Style Guide의 11~12절을 적용해 [앱 이름]의 [화면]을 구현해.
사용자는 [타깃]이고, 이 화면에서 가장 중요한 행동은 [행동]이야.
화면에 꼭 있어야 할 정보는 [정보], 연결할 기능은 [동작]이야.
스타일은 [utility / stack / collage / calendar / album / 자동 선택]을 사용해.

자동 선택이라면 핵심 행동에 가장 잘 맞는 스타일 하나를 골라 곧바로 구현해.
선택한 스타일의 배경, 대표 오브제, 배치 비율, 사진 크롭, 조작 방법을 적용해.
공통 글꼴·여백·아이콘·버튼은 2~4절을 따르고, 보조 화면은 utility를 기본으로 써.
390px에서 제목과 대표 오브제, 주요 행동이 한 흐름으로 읽히게 하고
320px와 430px에서도 겹침이나 잘림이 없는지 확인해.
실제 사진 에셋을 우선 쓰고, 예시 데이터라면 화면에서 알 수 있게 표시해.
기존 프로젝트 구조에 맞춰 실제 클릭과 상태 전환까지 구현하고
가능하면 실행 화면을 렌더링해 스타일과 동작을 점검해.
```

**Design motto:** Make utility feel like culture.
