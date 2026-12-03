# 프로젝트 스킬과 제작 기준

스킬은 AI에게 반복해서 적용할 판단 기준과 작업 순서를 기록한 재사용 지침이다. 실제 파일은 [`.agents/skills/`](../.agents/skills/)에 포함한다. 사용 중인 도구의 연결·계정·설치는 별도이며, 저장소를 받았다는 이유로 외부 서비스 권한이 부여되지는 않는다.

## 프로젝트 전용

| 스킬 | 역할 |
| --- | --- |
| [somewear-microcopy](../.agents/skills/somewear-microcopy/SKILL.md) | 사용자 행동과 실제 기능에 맞는 한국어 마이크로카피 |
| [somewear-ux-research](../.agents/skills/somewear-ux-research/SKILL.md) | 질문·응답·해석·표본과 설계 근거 관리 |
| [somewear-ux-psychology](../.agents/skills/somewear-ux-psychology/SKILL.md) | 심리학 근거를 과업·설계·검증으로 연결 |
| [somewear-usability-test](../.agents/skills/somewear-usability-test/SKILL.md) | 과업·성공 조건·실제 결과의 기록 |
| [somewear-app-motion](../.agents/skills/somewear-app-motion/SKILL.md) | 선택 상태와 실제 동작을 보존하는 인터랙션·영상 QA |

## PPT·Figma Slides

- [presentation-studio](../.agents/skills/presentation-studio/SKILL.md): 실제 편집 가능한 발표, 노트·모션·렌더 검증.
- [ux-presentation-design](../.agents/skills/ux-presentation-design/SKILL.md): 레퍼런스 분석, UX 스토리, 타이포·이미지·한국어 표현.

## 기존 영상·이미지 제작 스킬

기존 저장소에 있던 Higgsfield 스킬 9종을 보존했다. `higgsfield-faceless-video`, `higgsfield-video-explainer`, `higgsfield-generate`, `higgsfield-brandkit`, `higgsfield-marketplace-cards`, `higgsfield-product-photoshoot`, `higgsfield-soul-id`, `higgsfield-websites`, `higgsfield-youtube-thumbnail`이다. 해당 폴더에는 원래의 SKILL.md와 필요한 references·scripts를 함께 둔다.

기존 스킬은 제작 도구의 지침이며, 모든 도구를 이 프로젝트에서 사용했다는 연구 기록은 아니다. 앱 시연 영상은 `demo/recorder/`의 실제 런타임 녹화 도구로 재현한다. 복제된 `.claude/skills`를 중복 보관하는 대신 `.agents/skills`를 기준으로 관리한다.

## 디자인 기준과 연결

[디자인 철학](../07_Design_System/DESIGN_PHILOSOPHY.md), [마이크로카피](../07_Design_System/MICROCOPY.md), [심리학 프레임](../02_Research/PSYCHOLOGY_FRAMEWORK.md)과 [버전·실패 기록](../history/README.md)을 함께 읽는다. 스킬의 새 일반 규칙으로 제품의 선택을 임의로 바꾸지 않고 현재 PRD와 범위를 우선한다.
