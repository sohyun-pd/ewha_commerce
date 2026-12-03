/* somewear v2 — 탐색(궤도 → 코어 → 옷장 문 열기) · OOTD 분해/캐치 · MY 피드 · 내 LOOK.
   AI는 채팅이 아니라 화면 곳곳의 조용한 제안(whisper)으로만 나타난다. 옷장·MIX 규칙은 wardrobe-engine.js를 사용한다. */
(() => {
  'use strict';
  const W = window.OtgalpiWardrobe;
  const BRAND = 'somewear'; /* 이전 버전(legacy/somewear_실제웹앱_취향궤도_LOOK.html)의 영문 워드마크. 새 로고가 정해지면 여기 한 곳만 바꾼다 */
  const $ = id => document.getElementById(id);
  const appEl = $('app'), topEl = $('top'), viewEl = $('view'), barEl = $('bar'), tabsEl = $('tabs'), sheetsEl = $('sheets'), toastEl = $('toast'), fxEl = $('fx');
  const auroraEl = appEl.querySelector('.aurora');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* 지원 안 함 */ } };
  const anim = (el, kf, opts) => (RM || !el || !el.animate) ? Promise.resolve() : el.animate(kf, opts).finished.catch(() => {});

  /* ── 이미지: assets/gen(생성 이미지)이 있으면 우선, 없으면 기존 무채색 사진을 컬러로 입혀서 쓴다 ── */
  let GEN = new Map();
  const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const zoomed = {girl: 1.17, work: 1.17};
  function pic(base, legacy, focus = 'center', cls = '') {
    const file = GEN.get(base);
    if (file) return `<img alt="" src="assets/gen/${file}" style="object-position:${focus}">`;
    if (!legacy) return '';
    const z = zoomed[legacy] ? `;transform:scale(${zoomed[legacy]});transform-origin:50% 100%` : '';
    return `<img class="lg ${cls} t${hash(base) % 5}" alt="" src="assets/${legacy}.webp" style="object-position:${focus}${z}">`;
  }
  const faceImg = (base, legacy) => GEN.has(base) ? pic(base, legacy, '50% 25%') : `<img class="lg lum t${hash(base) % 5}" alt="" src="assets/${legacy}.webp" style="object-position:50% 22%">`;

  /* ── 시연 데이터 ─────────────────────────── */
  const people = {
    muse: {id: 'muse', label: '@muse', description: 'AI MUSE · 클린걸', legacy: 'girl', badge: 'AI 큐레이션 · 예시 계정'},
    senior: {id: 'senior', label: '@sunbae.fit', description: '유행보다 자기 취향이 확실한', legacy: 'senior', badge: '공개 찜 · 예시 계정'},
    work: {id: 'work', label: '@nine.to.six', description: '출근룩인데 좀 다른 취향', legacy: 'work', badge: '공개 찜 · 예시 계정'}
  };
  const cores = [
    {id: 'clean', area: '가슴팍 광장', ll: [37.5622, 126.9253], name: '클린걸', desc: '군더더기 없이 맑고 단정한 무드', count: '8.1k', members: ['muse', 'senior'], legacy: 'hood', mood: 'lime', wx: 0, wy: 0, ws: 170, tags: '클린걸 청순 힙 청순힙 걸리시 핀 안경 데일리 코케트'},
    {id: 'office', area: '밑단 거리', ll: [37.4979, 127.0276], name: '오피스 코어', desc: '출근길에도 내 스타일을 놓치지 않는', count: '3.6k', members: ['work', 'muse'], legacy: 'work', mood: 'sky', wx: -235, wy: -150, ws: 128, tags: '오피스코어 일잘러 센스 출근 오피스 직장인 블레이저'},
    {id: 'senior', area: '오른소매 언덕', ll: [37.5446, 127.0557], name: '에클레틱 그랜파', desc: '빈티지를 겹쳐 입는 취향 확실한 무드', count: '4.4k', members: ['senior', 'work'], legacy: 'scene_denim', mood: 'pink', wx: 215, wy: -185, ws: 138, tags: '에클레틱 그랜파 선배 옷잘입는 취향 데님 체인 캐주얼 레이어드'},
    {id: 'minimal', area: '넥라인 마을', ll: [37.5342, 127.0017], name: '데뮤어 룩', desc: '조용하고 절제된 톤온톤 무드', count: '5.2k', members: ['senior', 'work'], legacy: 'knit', mood: 'sky', wx: -190, wy: 215, ws: 122, tags: '데뮤어 미니멀 심플 니트 데일리 깔끔 베이직 톤온톤'},
    {id: 'vintage', area: '왼소매 시장', ll: [37.5719, 127.0165], name: '그래놀라 코어', desc: '자연 속에서도 편안한 아웃도어 감성', count: '2.9k', members: ['senior', 'muse'], legacy: 'denim', mood: 'pink', wx: 245, wy: 175, ws: 132, tags: '그래놀라 빈티지 레트로 데님 청바지 워싱 아웃도어'},    {id: 'street', area: '후드 골목', ll: [37.5563, 126.9236], name: '스트릿 무드', desc: '오버핏과 스니커즈로 가볍게 걷는 거리', count: '6.3k', members: ['senior', 'work'], legacy: 'hood', mood: 'sky', wx: -420, wy: 30, ws: 124, tags: '스트릿 오버핏 후디 스니커즈 캐주얼'},
    {id: 'y2k', area: '리본 거리', ll: [37.5509, 126.9882], name: 'Y2K 걸', desc: '작고 반짝이는 것들로 포인트를 주는', count: '5.8k', members: ['muse', 'senior'], legacy: 'knit', mood: 'pink', wx: 60, wy: -430, ws: 118, tags: 'y2k 리본 레트로 미니 반짝'},
    {id: 'preppy', area: '교복 언덕', ll: [37.5834, 127.002], name: '프레피 룩', desc: '단정한 니트와 체크로 만드는 학교 앞 감성', count: '4.1k', members: ['muse', 'work'], legacy: 'work', mood: 'sky', wx: 430, wy: -20, ws: 122, tags: '프레피 체크 니트 단정 학생'},
    {id: 'gorp', area: '바람막이 능선', ll: [37.6015, 126.977], name: '고프코어', desc: '바람막이와 러닝화로 가볍게 올라가는', count: '3.3k', members: ['senior', 'work'], legacy: 'denim', mood: 'pink', wx: -70, wy: 395, ws: 126, tags: '고프코어 아웃도어 바람막이 러닝'},
    {id: 'romantic', area: '레이스 마을', ll: [37.529, 126.94], name: '로맨틱 페미닌', desc: '부드러운 소재와 선으로 만드는 분위기', count: '4.7k', members: ['muse'], legacy: 'girl', mood: 'pink', wx: -410, wy: -310, ws: 116, tags: '로맨틱 페미닌 스커트 리본 부드러운'}
  ];
  const lookMeta = {
    'muse-afternoon': {legacy: 'hood', focus: '50% 25%', aspect: .62},
    'muse-gallery': {legacy: 'girl', focus: '50% 60%', aspect: .9},
    'work-weekday': {legacy: 'work', focus: '50% 55%', aspect: .9},
    'work-friday': {legacy: 'scene_denim', focus: '50% 30%', aspect: .62},
    'senior-vintage': {legacy: 'senior', focus: '50% 30%', aspect: .62},
    'senior-books': {legacy: 'senior', focus: '50% 85%', aspect: .8}
  };
  const describe = {
    knit: '가벼운 니트 한 벌. @muse가 데님과 함께 저장해 둔 옷.', denim: '캐주얼하게 입기 좋은 차콜 데님.', bag: 'OOTD를 가볍게 바꿔주는 가방.',
    shoes: '겨울 LOOK에 신기 좋은 부츠.', blazer: '오피스 코어가 오래 보고 있는 재킷.'
  };
  const closetItems = {muse: ['knit', 'denim', 'shoes', 'bag'], senior: ['denim', 'bag', 'blazer', 'knit'], work: ['blazer', 'denim', 'bag', 'shoes']};
  const folders = ['월급 받으면 살', '코디 참고', '클린걸', '장바구니 후보'];
  const reasons = ['곧 살 거예요', '코디 참고용이에요', '지켜보는 중이에요', '그냥 예뻐서요'];
  const legacyReasons = ['가격 내리면 살래요', '사이즈가 걱정돼요']; /* 예전 이모지 → 👀 폴더로 읽는다 */
  const holdReasons = ['가격 내리면', '사이즈 확인', '후기 더 볼래요', '더 찾아볼래요'];
  const DAY = 864e5;
  const archives = [
    {date: '2026-11-18', title: '지금의 취향', photo: 'girl', source: 'somewear에 저장', items: ['knit', 'denim']},
    {date: '2024-05-09', title: '오피스 코어', photo: 'work', source: '29CM 구매 기록', items: ['blazer', 'bag']},
    {date: '2022-09-17', title: '청순했던 때', photo: 'senior', source: '무신사 장바구니 기록', items: ['shoes', 'knit']}
  ];
  const personalColors = ['봄 웜', '여름 쿨', '가을 웜', '겨울 쿨', '뉴트럴'];
  const swatchColor = {'봄 웜': '#f1d2b4', '여름 쿨': '#c3d1e6', '가을 웜': '#c9a07c', '겨울 쿨': '#6f7fa8', 뉴트럴: '#dcdcdc'};
  const bodyShapes = ['직선형', '곡선형', '균형형', '상체 중심', '하체 중심'];
  const genders = [['f', '여성'], ['m', '남성'], ['x', '상관없어요', '여성·남성 룩을 모두 볼게요']];
  const ageRanges = ['10대', '20대 초반', '20대 후반', '30대', '40대 이상'];
  const budgetOpts = [[5, '5만원'], [10, '10만원'], [20, '20만원'], [30, '30만원 이상'], [0, '정하지 않을래요']];
  const ONB = ['gender', 'age', 'body', 'color', 'budget', 'closet', 'looks', 'photos']; /* 토스처럼 한 화면에 한 질문 */
  const styleNames = ['청순힙', '미니멀', '캐주얼', '오피스', '빈티지', '스트리트', '페미닌'];
  const moodTone = {청순힙: ['#e9eef5', '#d3dde9', '#f6f8fb', '청순한데 힙하게'], 미니멀: ['#f1f1ef', '#e2e2df', '#ffffff', '덜어낸 편안함'], 캐주얼: ['#e4ecf4', '#cddae8', '#f4f8fc', '매일 손이 가는'], 오피스: ['#e8e9ee', '#d4d7e0', '#f6f6f9', '일 잘하는 단정함'], 빈티지: ['#efebe8', '#ddd5d0', '#faf7f5', '오래 입은 멋'], 스트리트: ['#e6ece8', '#d0dbd3', '#f5f9f6', '자유롭게 삐딱하게'], 페미닌: ['#f0e9ec', '#e0d4d9', '#faf6f8', '부드럽고 사랑스럽게']};
  const moodLegacy = {청순힙: 'hood', 미니멀: 'knit', 캐주얼: 'denim', 오피스: 'blazer', 빈티지: 'bag', 스트리트: 'senior', 페미닌: 'girl'};
  const garmentColors = {아이보리: ['#ece6d6', '#101112'], 화이트: ['#f3f3f1', '#101112'], 블랙: ['#2a2b2d', '#fff'], 차콜: ['#4b4e53', '#fff'], 블루: ['#a9c3e6', '#101112'], 네이비: ['#33405e', '#fff'], 브라운: ['#7b5c49', '#fff']};
  const tonePalette = {'봄 웜': ['아이보리', '브라운', '화이트'], '여름 쿨': ['블루', '차콜', '화이트', '네이비'], '가을 웜': ['브라운', '아이보리'], '겨울 쿨': ['블랙', '화이트', '네이비', '차콜', '블루'], 뉴트럴: null};
  const styleAlias = {청순힙: /청순|로맨틱|soft|romantic/i, 미니멀: /미니멀|심플|단정|깔끔|minimal|clean/i, 캐주얼: /캐주얼|데일리|편한|casual|daily/i, 오피스: /오피스|출근|회사|일잘러|클래식|office|work|classic/i, 빈티지: /빈티지|레트로|vintage|retro/i, 스트리트: /스트리트|힙한|street/i, 페미닌: /페미닌|데이트|feminine/i};

  /* ── 저장소 ─────────────────────────────── */
  const KEYS = {looks: 'otgalpi.v3.looks', look: 'otgalpi.v2.look', profile: 'otgalpi.v2.profile', onboarded: 'otgalpi.v2.onboarded', bench: 'otgalpi.v2.bench', budget: 'otgalpi.v3.budget'};
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    raw(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch { /* 세션 상태만 유지 */ } }
  };
  function normalizeProfile(p = {}) {
    const num = (v, lo, hi) => { const n = Number(v); return v !== '' && v != null && n >= lo && n <= hi ? n : ''; };
    return {
      gender: ['f', 'm', 'x'].includes(p.gender) ? p.gender : '', age: ageRanges.includes(p.age) ? p.age : '',
      personalColor: personalColors.includes(p.personalColor) ? p.personalColor : '', bodyShape: bodyShapes.includes(p.bodyShape) ? p.bodyShape : '',
      height: num(p.height, 50, 280), weight: num(p.weight, 15, 500), styles: styleNames.filter(s => Array.isArray(p.styles) && p.styles.includes(s))
    };
  }
  let profile = normalizeProfile(store.get(KEYS.profile) || {});
  const onboarded = store.raw(KEYS.onboarded) === 'done';
  function readLook() {
    const saved = store.get(KEYS.look);
    if (!Array.isArray(saved)) return []; /* 가짜 데모 찜을 심지 않는다: 남의 옷장 옷에 내 이유가 붙어 보이는 문제 */
    const seen = new Set();
    if (store.raw('otgalpi.v3.demoPurged') !== '1') { store.set('otgalpi.v3.demoPurged', '1'); const demo = e => e && ((e.id === 'denim' && e.reason === '가격 내리면 살래요') || (e.id === 'knit' && e.reason === '그냥 예뻐서요')) && !e.note; const kept = saved.filter(e => !demo(e)); if (kept.length !== saved.length) store.set(KEYS.look, kept); return readLook(); }
    return saved.flatMap(e => (!e || !W.item(e.id) || seen.has(e.id)) ? [] : (seen.add(e.id), [{id: e.id, folder: folders.includes(e.folder) ? e.folder : null, reason: [...reasons, ...legacyReasons].includes(e.reason) ? e.reason : '', note: String(e.note || '').slice(0, 40), savedAt: Number(e.savedAt) || 0, seenAt: Number(e.seenAt) || 0, reviewedAt: Number(e.reviewedAt) || 0}]));
  }
  const state = {
    route: {view: onboarded ? 'explore' : 'onboarding'}, benchMode: store.raw('otgalpi.v3.benchMode') === 'map' ? 'map' : 'cards', homeMode: store.raw('otgalpi.v3.home') === 'planet' ? 'planet' : 'map', history: [],
    explore: {level: 'universe', core: 'clean', person: null}, myTab: 'stash', seed: '', filter: '',
    look: readLook(), wardrobeMode: 'owned', wardrobeSlot: '', sheets: [], draft: null, step: 0, editing: false,
    lookView: null, sTab: 'all', cal: {y: 2026, m: 10, sel: '2026-11-18'}
  };
  let session = null, toastTimer = 0, lastTap = {x: 200, y: 400};
  let looks = Array.isArray(store.get(KEYS.looks)) ? store.get(KEYS.looks) : [];
  const ago = t => { if (!t) return ''; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? '오늘' : d < 7 ? `${d}일 전` : d < 30 ? `${Math.floor(d / 7)}주 전` : `${Math.floor(d / 30)}달 전`; };
  const rollPrev = {};

  /* ── 헬퍼 ───────────────────────────────── */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const won = n => new Intl.NumberFormat('ko-KR').format(n) + '원';
  const slotLabel = id => W.slots.find(s => s.id === id)?.label || '';
  const isSaved = id => state.look.some(e => e.id === id);
  const savedIds = () => state.look.map(e => e.id);
  /* 입력칸 값 읽기: ion-input의 내부 input까지 확인하고 숫자만 뽑는다 */
  const readNum = id => { const el = document.getElementById(id); if (!el) return 0; const inner = el.querySelector && el.querySelector('input'); const raw = (inner && inner.value !== '' ? inner.value : el.value) ?? ''; return Number(String(raw).replace(/[^\d.]/g, '')) || 0; };
  const saveLook = () => { if (new URLSearchParams(location.search).get('preview') !== 'tidy') store.set(KEYS.look, state.look); };
  /* 담은 지 3개월 동안 열어보지 않으면 자동 정리 (14일 전부터 미리 알려 준다) */
  const EXPIRE_MS = 90 * 864e5, WARN_MS = 14 * 864e5, SWEPT_KEY = 'otgalpi.v3.swept';
  const lastSeen = e => e.seenAt || e.savedAt || 0;
  const daysLeft = e => Math.max(0, Math.ceil((EXPIRE_MS - (Date.now() - lastSeen(e))) / 864e5));
  const expiringSoon = () => state.look.filter(e => Date.now() - lastSeen(e) > EXPIRE_MS - WARN_MS);
  function sweepExpired() {
    const now = Date.now(); let changed = false;
    state.look.forEach(e => { if (!e.savedAt) { e.savedAt = now; changed = true; } });
    const gone = state.look.filter(e => now - lastSeen(e) > EXPIRE_MS);
    if (gone.length) { state.look = state.look.filter(e => !gone.includes(e)); store.set(SWEPT_KEY, gone); changed = true; }
    if (changed) saveLook();
  }

  const icons = {
    explore: '<ellipse cx="12" cy="12" rx="10" ry="4.6" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2.2"/>',
    my: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.5 20c.8-4 3.6-6 7.5-6s6.7 2 7.5 6"/>',
    bench: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
    /* Lucide (ISC) */
    back: '<path d="m15 18-6-6 6-6"/>', chevR: '<path d="m9 18 6-6-6-6"/>', close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', unlock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 7.2-2.4"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', hand: '<path d="M12 21c-4 0-6-3-6-6v-4l2-1V5.5a1.5 1.5 0 0 1 3 0V10m0-5a1.5 1.5 0 0 1 3 0v5m0-3a1.5 1.5 0 0 1 3 0v6c0 3-2 6-5 6Z"/>',
    top: '<path d="M8 3 3 6l-2 5 4 2 2-4v12h10V9l2 4 4-2-2-5-5-3a4 4 0 0 1-8 0Z"/>', bottom: '<path d="M6 3h12l2 18h-6l-2-12-2 12H4L6 3Zm0 4h12"/>',
    shoes: '<path d="M2 17c1-1 4-1 6-4l4-6 4 3-1 4 5 2c2 1 2 2 2 4H2v-3Z"/><path d="m10 10 3 2m-5 1 3 2"/>', bag: '<path d="M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4"/>',
    closet: '<path d="M3 8h18v12H3zM3 8l2-4h14l2 4M12 8v12"/>', sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>'
  };
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
  const iconBtn = (name, label, act, extra = '', cls = '') => `<button type="button" class="icon-btn ${cls}" aria-label="${label}" data-act="${act}" ${extra}>${svg(name)}</button>`;

  function visual(item, label = '') {
    if (!item) return '<span class="garment" style="--g-bg:rgba(255,255,255,.4)"><small>비어 있음</small></span>';
    if (GEN.has('item-' + item.id)) return pic('item-' + item.id);
    if (item.photo) return pic('item-' + item.id, item.photo);
    const [bg, fg] = garmentColors[item.color] || ['#e9ebef', '#101112'];
    return `<span class="garment" style="--g-bg:${bg};--g-fg:${fg}">${svg(item.slot)}<b>${esc(item.kind || label || slotLabel(item.slot))}</b>${item.color ? `<small>${esc(item.color)}</small>` : ''}</span>`;
  }
  const sceneImg = id => pic('scene-' + id, lookMeta[id].legacy, lookMeta[id].focus, 'lum');
  const personImg = (p, face = false) => face ? faceImg('person-' + p.id, p.legacy) : pic('person-' + p.id, p.legacy, '50% 30%', 'lum');
  const coreImg = c => pic('core-' + c.id, c.legacy, '50% 28%', 'lum');
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  /* ── 사진 더미 · 콜라주 ───────────────────── */
  const backPoses = [{x: -16, y: 8, r: -6}, {x: 14, y: 5, r: 5}];
  function stack(visuals, mini = false) {
    const list = (visuals.length ? visuals : ['<span class="garment" style="--g-bg:rgba(255,255,255,.4)"><small>비어 있음</small></span>']).slice(0, 3);
    const k = mini ? .6 : 1;
    const backs = list.slice(1).map((v, i) => ({v, pose: backPoses[i]})).reverse();
    return `<span class="photo-stack ${mini ? 'mini' : ''}">${backs.map(({v, pose}) => `<span class="photo" style="--x:${pose.x * k}px;--y:${pose.y * k}px;--r:${pose.r}deg">${v}</span>`).join('')}<span class="photo">${list[0]}</span></span>`;
  }
  function collage(slots, {tags = false, compact = false} = {}) {
    const names = W.slots.map(s => W.item(slots[s.id])?.name).filter(Boolean).map(esc).join(', ');
    return `<div class="collage ${compact ? 'compact' : ''}" role="img" aria-label="코디 구성: ${names}">${W.slots.map(s => {
      const item = W.item(slots[s.id]);
      return item ? `<span class="piece" data-slot="${s.id}">${visual(item)}${tags ? `<span class="tag">${s.label}</span>` : ''}</span>` : '';
    }).join('')}</div>`;
  }

  /* ── 앰비언트 맞춤 제안 (채팅 없음) ────────────── */
  const hasProfile = () => Boolean(profile.personalColor || profile.bodyShape || profile.styles.length);
  function toneFit(it) {
    const pal = tonePalette[profile.personalColor];
    return (!profile.personalColor || !pal || !it.color) ? null : pal.includes(it.color);
  }
  function bodyNote(it) {
    const b = profile.bodyShape, t = `${it.name} ${it.kind || ''}`;
    if (!b) return '';
    if (b === '하체 중심') { if (it.slot === 'bottom' && /와이드|스트레이트|슬랙스/.test(t)) return '하체 라인을 곧게 잡아줘요'; if (it.slot === 'top' && ['아이보리', '화이트'].includes(it.color)) return '시선이 위로 올라와 균형이 맞아요'; }
    if (b === '상체 중심') { if (it.slot === 'bottom' && /플리츠|와이드|스커트/.test(t)) return '하체에 볼륨이 생겨 균형이 맞아요'; }
    if (b === '직선형' && /플리츠|스커트|셔링|숄더/.test(t)) return '부드러운 곡선을 더해줘요';
    if (b === '곡선형' && /슬랙스|재킷|스트레이트/.test(t)) return '라인이 깔끔하게 떨어져요';
    return '';
  }
  const fitScore = it => (toneFit(it) === true ? 3 : 0) + (profile.styles.some(s => styleAlias[s].test(it.style || '')) ? 2 : 0) + (bodyNote(it) ? 2 : 0);
  const jong = w => { const c = String(w).trim().slice(-1).charCodeAt(0); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0; };
  const ga = w => jong(w) ? '이' : '가', eun = w => jong(w) ? '은' : '는';
  function whisperOf(it) {
    if (!hasProfile() || !it) return '';
    const parts = [];
    if (toneFit(it) === true) parts.push(`${profile.personalColor}엔 ${it.color}${ga(it.color)} 잘 받아요`);
    const b = bodyNote(it); if (b) parts.push(b);
    return parts.join(' · ');
  }
  const similarity = (a, b) => (a.kind && a.kind === b.kind ? 4 : 0) + (a.color && a.color === b.color ? 2 : 0) + (a.style && a.style === b.style ? 1 : 0);
  function alternativesFor(item, n = 4) {
    const owned = new Set(W.owned());
    const pool = [...new Map([...W.catalog, ...W.owned().map(id => W.item(id))].filter(Boolean).map(i => [i.id, i])).values()];
    return pool.filter(c => c.slot === item.slot && c.id !== item.id && (!c.sold || owned.has(c.id)))
      .map(c => ({c, s: similarity(item, c) * 2 + fitScore(c) + (owned.has(c.id) ? 1 : 0)})).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.c);
  }
  const betterFor = item => hasProfile() && !item.sold ? alternativesFor(item, 8).find(c => fitScore(c) > fitScore(item)) || null : null;

  /* 피드 연관도: 내가 찜한 옷 + 가진 옷(+ 고른 씨앗 옷)과 얼마나 닮았는지 */
  const mine = () => [...new Set([...savedIds(), ...W.owned()])].map(id => W.item(id)).filter(Boolean);
  function relate(item) {
    const seed = state.seed && W.item(state.seed);
    let best = {score: 0, why: ''};
    const up = (score, why) => { if (score > best.score) best = {score, why}; };
    if (seed) {
      if (item.id === seed.id) up(9, `${seed.kind || seed.name} 그대로 들어있어요`);
      else if (item.slot === seed.slot && item.kind === seed.kind) up(6, `${seed.name}이랑 같은 ${item.kind}`);
      else if (item.color && item.color === seed.color) up(3, `${item.color} 톤이 닮았어요`);
      return best;
    }
    const owned = new Set(W.owned());
    for (const m of mine()) {
      if (m.id === item.id) up(6, owned.has(m.id) ? `내 옷장에 있는 ${item.kind || '옷'}` : `내가 찜한 ${item.kind || '옷'}`);
      else if (m.slot === item.slot && m.kind && m.kind === item.kind) up(4, `내 ${m.kind}이랑 닮았어요`);
      else if (m.color && m.color === item.color && m.slot !== item.slot) up(2, `내 ${m.color} 옷이랑 어울려요`);
    }
    if (toneFit(item) === true) up(2.5, `${profile.personalColor}에 잘 받는 ${item.color}`);
    return best;
  }
  function feedCards() {
    const cards = [];
    for (const pid of Object.keys(people)) W.outfits(pid).forEach(o => {
      let score = 0, why = '', top = -1;
      for (const s of W.slots) { const it = W.item(o.slots[s.id]); if (!it) continue; const r = relate(it); score += r.score; if (r.score > top && r.why) { top = r.score; why = r.why; } }
      cards.push({type: 'look', id: o.id, personId: pid, outfit: o, score: score + (hasProfile() ? Object.values(o.slots).reduce((a, id) => a + fitScore(W.item(id)) * .3, 0) : 0), why});
    });
    ['knit', 'denim', 'bag', 'shoes', 'blazer'].forEach(id => { const it = W.item(id); const r = relate(it); cards.push({type: 'piece', id, item: it, score: r.score * 1.1 + (hasProfile() ? fitScore(it) * .4 : 0), why: r.why}); });
    return cards.sort((a, b) => b.score - a.score);
  }

  /* ── LOOK(내 LOOK) 세션 ───────────────────── */
  const emptySlots = () => Object.fromEntries(W.slots.map(s => [s.id, null]));
  function newSession(o = {}) {
    return {slots: emptySlots(), original: emptySlots(), personId: null, name: '', mode: 'mix', locks: new Set(), held: new Set(), rolling: false, saved: false, round: 0, version: 0, holdWhy: {}, budget: 0, lookId: null, savedAt: 0, decidedAt: 0, ...o};
  }
  function loadSession() {
    const s = store.get(KEYS.bench);
    if (!s || !s.slots) return;
    const ok = o => Object.fromEntries(W.slots.map(sl => [sl.id, W.item(o?.[sl.id]) ? o[sl.id] : null]));
    session = newSession({slots: ok(s.slots), original: ok(s.original), personId: people[s.personId] ? s.personId : null, name: String(s.name || '').slice(0, 64), mode: s.mode === 'clone' ? 'clone' : 'mix', held: new Set(Array.isArray(s.held) ? s.held : []), holdWhy: s.holdWhy && typeof s.holdWhy === 'object' ? s.holdWhy : {}, budget: Number(s.budget) || 0, lookId: s.lookId || null, savedAt: Number(s.savedAt) || 0, decidedAt: Number(s.decidedAt) || 0});
  }
  function persistSession() {
    if (!session) return;
    if (benchCount() && !session.lookId) { session.lookId = 'look-' + Date.now().toString(36); session.savedAt = Date.now(); }
    const data = {slots: session.slots, original: session.original, personId: session.personId, name: session.name, mode: session.mode, held: [...session.held], holdWhy: session.holdWhy, budget: session.budget, lookId: session.lookId, savedAt: session.savedAt, decidedAt: session.decidedAt || 0};
    store.set(KEYS.bench, data);
    if (benchCount()) { // 따로 저장하지 않아도 내 LOOK에 자동으로 남는다
      const entry = {...data, id: session.lookId, updatedAt: Date.now()};
      const sig = d => `${d.mode}|${d.personId || ''}|${JSON.stringify(d.mode === 'clone' ? d.original : d.slots)}`;
      looks = [entry, ...looks.filter(l => l.id !== entry.id && !(sig(l) === sig(entry) && !l.decidedAt))].slice(0, 30); store.set(KEYS.looks, looks);
    }
  }
  let budget = {amount: 0, payday: 25, only: false, ...(store.get(KEYS.budget) || {})};
  const cycleStart = () => { const n = new Date(), d = Math.min(budget.payday, 28); return new Date(n.getFullYear(), n.getDate() >= d ? n.getMonth() : n.getMonth() - 1, d).getTime(); };
  const daysToPayday = () => { const n = new Date(), d = Math.min(budget.payday, 28); let t = new Date(n.getFullYear(), n.getMonth(), d); if (t <= new Date(n.getFullYear(), n.getMonth(), n.getDate())) t = new Date(n.getFullYear(), n.getMonth() + 1, d); return Math.round((t - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
  const spentNow = () => looks.filter(l => l.decidedAt >= cycleStart()).reduce((t, l) => t + Object.values(l.slots || {}).map(id => W.item(id)).filter(i => i && !owned(i) && !i.sold && !(l.held || []).includes(i.id)).reduce((a, i) => a + i.price, 0), 0);
  const budgetLeft = () => budget.only && budget.amount ? Math.max(0, budget.amount - spentNow()) : null;
  const capChips = () => [[0, '전체'], [100000, '10만원 이하'], [200000, '20만원 이하'], [300000, '30만원 이하'], ...(budgetLeft() !== null ? [[-1, '내 예산']] : [])];
  const lookWithinCap = c => !state.priceCap || c <= (state.priceCap === -1 ? (budgetLeft() ?? Infinity) : state.priceCap);
  const lookCost = o => Object.values(o.slots).map(id => W.item(id)).filter(i => i && !owned(i) && !i.sold).reduce((t, i) => t + i.price, 0);
  const withinBudget = cost => !budget.only || budgetLeft() === null || cost <= budgetLeft();
  function autoPlan() { /* 사용자에게 이유를 묻지 않고, somewear가 먼저 정리한다: 내 옷이 더 잘 맞으면 대체, 예산이 넘치면 나중에 */
    if (!session || session.planned) return; session.planned = true;
    let left = budgetLeft();
    lookItems().forEach(({slot, it}) => {
      if (owned(it)) return;
      if (it.sold) { const alt = alternativesFor(it, 4).find(c => !c.sold); if (alt) session.slots[slot] = alt.id; return; }
      /* 내 옷으로 자동 교체는 하지 않는다: 모든 OOTD에 같은 내 옷이 끼어 OOTD가 전부 똑같아 보인다 */
      if (left !== null) { if (it.price > left) session.held.add(it.id); else left -= it.price; }
    });
    persistSession();
  }
  const ensureSession = () => session || (session = newSession());
  const benchCount = () => session ? Object.values(session.slots).filter(Boolean).length : 0;
  function autoSave() { /* 찜은 사용자가 직접 눌렀을 때만 남긴다 */ }
  /* 담기 토글: 이미 담긴 옷을 다시 누르면 빠진다 */
  const isPicked = id => !!(session && Object.values(session.slots).includes(id)) || state.look.some(e => e.id === id);
  function unpickPiece(id) {
    const it = W.item(id); if (!it) return;
    if (session && session.slots[it.slot] === id) { session.slots[it.slot] = null; if (session.mode === 'mix') session.original[it.slot] = null; session.saved = false; persistSession(); }
    state.look = state.look.filter(e => e.id !== id); saveLook();
  }
  function catchPiece(slot, card) {
    const id = card?.dataset.id || pieceId(slot), it = W.item(id); if (!it) return;
    if (isPicked(id)) { unpickPiece(id); toast('담은 옷에서 뺐어요'); } else { if (!owned(it) && !isSaved(id)) { state.look.push({id, folder: null, savedAt: Date.now()}); saveLook(); } pickPiece(id); toast(`${it.name} 담았어요`); }
    buzz(8); render({keepScroll: true}); renderTabs();
  }
  function pickPiece(id) {
    const it = W.item(id); if (!it) return false;
    ensureSession(); session.slots[it.slot] = id;
    if (session.mode === 'mix') session.original[it.slot] = id;
    session.saved = false; autoSave(id); persistSession(); return true;
  }
  function loadBench(slots, {name = '', mode = 'mix', original = slots, personId = null} = {}) {
    state.fitSavedId = null;
    session = newSession({slots: {...emptySlots(), ...slots}, original: {...emptySlots(), ...original}, name, mode, personId});
    Object.values(session.slots).filter(Boolean).forEach(autoSave); persistSession();
  }

  /* ── FX: 날아가기 · 컨페티 · 숫자 롤 ───────────── */
  function confetti(x, y, n = 16) {
    if (RM) return;
    const cols = ['#e2e7df', '#ddd4d2', '#a8b1ac', '#68635a', '#211d20'];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'confetti'; d.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 5]}`; fxEl.appendChild(d);
      const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 80;
      d.animate([{transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1}, {transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 30}px) scale(.3) rotate(${Math.random() * 540}deg)`, opacity: 0}], {duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => d.remove();
    }
  }
  function fly(fromEl, toEl, inner) {
    if (!fromEl || !toEl) return Promise.resolve();
    const a = fromEl.getBoundingClientRect ? fromEl.getBoundingClientRect() : fromEl, b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return Promise.resolve();
    if (RM) { confetti(b.left + b.width / 2, b.top + b.height / 2, 0); return Promise.resolve(); }
    const g = document.createElement('div'); g.className = 'ghost'; g.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; g.innerHTML = inner; fxEl.appendChild(g);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = Math.max(.15, b.width / a.width);
    return g.animate([
      {transform: 'translate(0,0) scale(1) rotate(0)', offset: 0},
      {transform: `translate(${dx * .35}px,${dy * .35 - 70}px) scale(.8) rotate(-9deg)`, offset: .45},
      {transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(0)`, offset: 1}
    ], {duration: 650, easing: 'cubic-bezier(.5,0,.3,1)'}).finished.then(() => { g.remove(); confetti(b.left + b.width / 2, b.top + b.height / 2); buzz(14); }).catch(() => g.remove());
  }
  function rollNums() {
    viewEl.querySelectorAll('[data-roll]').forEach(el => {
      const key = el.dataset.k, to = Number(el.dataset.roll), from = rollPrev[key];
      rollPrev[key] = to;
      if (RM || from === undefined || from === to) { el.textContent = won(to); return; }
      const t0 = performance.now();
      const step = t => { const p = clamp((t - t0) / 600, 0, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = won(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ── 헤더 · 탭 · 하단 바 ─────────────────── */
  function lookName() { return state.lookView ? (W.outfits(state.lookView.personId)[state.lookView.index]?.name || 'OOTD') : 'OOTD'; }
  function header() {
    const v = state.route.view, ex = state.explore;
    if (v === 'onboarding') return `<span class="brand onb-brand"><img src="assets/logo.svg" alt="somewear"></span>${state.step < ONB.length ? `<button type="button" class="btn soft small" data-act="skipOnboarding">${state.editing ? '닫기' : '건너뛰기'}</button>` : '<span></span>'}`;
    if (v === 'my' || v === 'look' || (v === 'explore' && ex.level === 'universe')) return '';
    let title = {bench: '옷장', wardrobe: '내 옷장', archive: '지난 기록', fitmap: '내 코디 지도'}[v] || '';
    if (v === 'explore') title = ex.level === 'core' ? cores.find(c => c.id === ex.core).name : people[ex.person]?.label;
    if (v === 'look') title = lookName();
    const back = v !== 'bench' || state.benchOpen;
    const saveBtn = '<span></span>';
    return `${back ? iconBtn('back', '뒤로가기', v === 'bench' ? 'closeBench' : 'back', '', 'g') : '<span></span>'}${v === 'archive' ? `<button type="button" class="top-yr" data-act="yearMenu" aria-label="연도 선택" aria-expanded="${!!state.yearMenu}">${histYear()}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : `<strong class="top-title">${esc(title)}</strong>`}${v === 'bench' ? saveBtn : '<span></span>'}`;
  }
  /* 담은 옷 정리 제안: 품절 · 퍼스널 컬러 불일치 · 내 옷장에 비슷한 옷 · 같은 종류 중복 */
  function tidyPlan() {
    const ents = state.look.map(e => ({e, it: W.item(e.id)})).filter(x => x.it), cand = [];
    ents.forEach(({it}) => {
      if (it.sold) cand.push([0, it.id, '품절이에요']);
      else if (!owned(it) && W.similar(it.id).length) cand.push([1, it.id, '내 옷장에 비슷한 옷이 있어요']);
      else if (!owned(it) && toneFit(it) === false) cand.push([2, it.id, '내 퍼스널 컬러와는 조금 달라요']);
    });
    const byKind = {}; ents.filter(x => !cand.some(c => c[1] === x.it.id) && !owned(x.it)).forEach(x => { (byKind[x.it.kind || x.it.slot] = byKind[x.it.kind || x.it.slot] || []).push(x); });
    Object.values(byKind).forEach(g => { if (g.length > 1) g.sort((x, y) => (y.e.savedAt || 0) - (x.e.savedAt || 0)).slice(1).forEach(x => cand.push([3, x.it.id, '같은 종류가 여러 벌이에요'])); });
    /* 정리 추천은 가장 확실한 것만, 많아도 3벌 (전부 빼라고 하지 않는다) */
    const why = new Map(cand.sort((x, y) => x[0] - y[0]).slice(0, 3).map(c => [c[1], c[2]]));
    return {ents, why};
  }
  function renderTabs() {
    const v = state.route.view;
    const cur = ['look', 'explore'].includes(v) ? 'explore' : ['my', 'wardrobe', 'archive', 'fitmap'].includes(v) ? 'my' : v;
    const names = {explore: '탐색', my: '옷장'};
    const n = benchCount();
    tabsEl.hidden = v === 'onboarding' || v === 'look';
    tabsEl.innerHTML = Object.entries(names).map(([id, label]) => `<button type="button" class="tab" data-act="tab" data-view="${id}" ${cur === id ? 'aria-current="page"' : ''} aria-label="${label}">${svg(id === 'my' ? 'bench' : id)}<span>${label}</span>${id === 'my' && state.look.length ? `<i class="tbadge" aria-label="담은 옷 ${state.look.length}벌">${state.look.length > 99 ? '99+' : state.look.length}</i>` : ''}</button>`).join('');
  }
  function dockHtml() {
    const n = benchCount();
    return `<div class="dock glass"><div class="slots" role="img" aria-label="가져온 옷 ${n}/4">${W.slots.map(s => { const it = session && W.item(session.slots[s.id]); return `<span class="sl ${it ? 'on' : ''}" data-slot="${s.id}">${it ? visual(it) : svg(s.id)}</span>`; }).join('')}</div>
      <button type="button" class="btn primary" data-act="tab" data-view="bench">내 폴더 열기</button></div>`;
  }
  function showDock() { barEl.hidden = false; barEl.classList.remove('solid'); barEl.innerHTML = dockHtml(); }
  function renderBar() {
    const v = state.route.view;
    let html = '', solid = false;
    if (v === 'onboarding') { solid = true; html = onboardingBar(); }
    barEl.hidden = !html; barEl.innerHTML = html; barEl.classList.toggle('solid', solid);
  }

  /* ── 온보딩 ─────────────────────────────── */
  /* 온보딩: 폴더(카드) 안에서 입력 항목이 위로 사라지며 다음 항목이 올라온다 */
  const OBQ = {gender: ['성별이 어떻게 되세요?', '성별에 맞는 룩을 보여드릴게요'], age: ['나이대를 알려주세요', '편하게 골라 주세요'], body: ['체형과 키를 알려주세요', '아는 만큼만 적어도 돼요'], color: ['퍼스널 컬러가 뭐예요?', '모르면 넘어가도 돼요'], budget: ['이번 달 옷 예산은요?', '넣으면 그 이하 옷만 보여 드려요'], closet: ['결제 내역을 불러올까요?', '고른 쇼핑몰의 구매 기록만 옷장에 담아요']};
  const obTags = () => 'Just a few seconds';
  const obPills = (name, opts) => opts.map(([v, l]) => `<button type="button" class="ob-pill${opts.length > 4 ? ' sm' : ''}" aria-pressed="${String(state.draft[name]) === String(v)}" data-act="obPick" data-name="${name}" data-v="${v}">${l}</button>`).join('');
  function obInner(key) {
    const d = state.draft;
    if (key === 'gender') return (state.editing ? `<div class="ob-me">${avatarBtn(closetAvatar() ? `<img src="${closetAvatar()}" alt="">` : AV_USER)}<label class="ob-me-n"><span>옷장 이름</span><input class="input" type="text" maxlength="14" value="${esc(closetName())}" placeholder="소현의 옷장" data-change="closetNameSet" aria-label="옷장 이름"></label></div>` : '') + obPills('gender', genders.map(([v, l]) => [v, l]));
    if (key === 'age') return obPills('age', ageRanges.map(a => [a, a]));
    if (key === 'body') return obPills('bodyShape', bodyShapes.map(b => [b, b])) + `<div class="ob-two"><label class="field"><span>키 (cm)</span><input class="input" id="ob-height" type="number" min="50" max="280" step="0.1" inputmode="decimal" placeholder="입력 안 함" value="${d.height}"></label><label class="field"><span>몸무게 (kg)</span><input class="input" id="ob-weight" type="number" min="15" max="500" step="0.1" inputmode="decimal" placeholder="입력 안 함" value="${d.weight}"></label></div>`;
    if (key === 'color') return `<div class="ob-sw">${personalColors.map(c => `<button type="button" class="swatch" style="--c:${swatchColor[c]}" aria-pressed="${d.personalColor === c}" data-act="obPick" data-name="personalColor" data-v="${c}"><i></i>${c}</button>`).join('')}</div>`;
    if (key === 'closet') {
      const shops = d.shops || (d.shops = store.get('otgalpi.v3.shops') || []), imported = d.historyImported && shops.length;
      return `<p class="ob-import-help">구매 기록만 사용하고, 결제 금액은 불러오지 않아요</p>${['무신사', '29CM', '에이블리', '지그재그', 'W컨셉'].map(n => `<button type="button" class="ob-pill sm" aria-pressed="${shops.includes(n)}" data-act="obShop" data-v="${n}">${n}</button>`).join('')}${imported ? `<p class="ob-import-done" aria-live="polite">✓ 구매한 옷 ${W.owned().length}벌을 옷장에 담았어요</p>` : ''}`;
    }
    return obPills('budgetMan', budgetOpts);
  }
  let obBusy = false;
  function obGo(to) {
    const opts = $('ob-opts'), from = state.step;
    if (!opts || RM || to > 4 || to < 0 || obBusy) { state.step = to; render(); return; }
    obBusy = true; const dir = to > from ? 1 : -1, ease = 'cubic-bezier(.2,.9,.25,1.08)';
    const out = [...opts.children].map((k, i) => k.animate([{transform: 'none', opacity: 1, filter: 'blur(0)'}, {transform: `translateY(${-dir * 34}px)`, opacity: 0, filter: 'blur(5px)'}], {duration: 280, delay: i * 34, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards'}).finished);
    Promise.all(out).catch(() => {}).then(() => {
      state.step = to; const key = ONB[to];
      $('ob-tags').innerHTML = obTags(key);
      const sub = $('ob-sub'); sub.innerHTML = `<b>${OBQ[key][0]}</b><span>${OBQ[key][1]}</span>`; sub.animate([{opacity: 0, transform: `translateY(${dir * 10}px)`}, {opacity: 1, transform: 'none'}], {duration: 380, easing: ease});
      opts.innerHTML = obInner(key); renderBar();
      [...opts.children].forEach((k, i) => k.animate([{transform: `translateY(${dir * 40}px)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 520, delay: 60 + i * 46, easing: ease, fill: 'backwards'}));
      obBusy = false;
    });
  }
  function demoGallery() { const photos = ['assets/ootd-camera-demo.jpg', 'assets/daily/clean.jpg', 'assets/daily/minimal.jpg', 'assets/daily/office.jpg', 'assets/daily/vintage.jpg', 'assets/daily/f-senior.jpg'], multi = state.route.view === 'onboarding', selected = multi ? (state.draft.demoPicks || []) : []; return `<section class="demo-gallery" aria-label="사진 앨범"><header><button type="button" data-act="demoGalleryClose" aria-label="뒤로">‹</button><b>최근 항목</b><span></span></header><div>${photos.map((src, i) => `<button type="button" data-act="demoGalleryPick" data-i="${i}" aria-label="${i + 1}번째 사진 선택" aria-pressed="${selected.includes(i)}"><img src="${src}" alt="">${multi ? `<span class="demo-check">${selected.includes(i) ? '✓' : ''}</span>` : ''}</button>`).join('')}</div>${multi ? `<button type="button" class="demo-gallery-done" data-act="demoGalleryDone" ${selected.length ? '' : 'disabled'}>${selected.length ? selected.length + '장 불러오기' : '사진 선택'}</button>` : ''}</section>`; }
  function viewOnboarding() {
    const d = state.draft, s = state.step, key = ONB[s];
    if (s === ONB.length) {
      const posted = ootdList().slice(0, 3), today = new Date();
      const cards = posted.length ? posted.map(o => `<span class="onb-diary-card"><img src="${o.img}" alt=""><b>${o.m}월 ${o.d}일</b></span>`).join('') : `<span class="onb-diary-card blank"><b>${today.getMonth() + 1}월 ${today.getDate()}일</b><small>첫 코디를<br>기다리고 있어요</small></span>`;
      return `<div class="onb"><div class="onb-diary"><p class="eyebrow">MY DIARY</p><h1 class="page-title">내 다이어리를<br>준비했어요</h1><p class="lead">등록한 코디는 날짜에 맞춰 저장되고,<br>먼털이의 한 줄 조언도 함께 남겨져요.</p><div class="onb-diary-cards">${cards}</div></div></div>`;
    }
    if (key === 'photos' && !d.ootdCameraOpen) return `<div class="onb ob-camera-intro-page"><div class="ob-folder"><div class="ob-card"><p class="ob-tags">${obTags()}</p><p class="ob-sub"><b>일주일 코디를 등록하면<br>맞춤형 제안이 다이어리에 기록돼요</b><span>오늘의 코디부터 남겨볼까요?</span></p><div class="ob-camera-preview" aria-hidden="true"><span><img src="assets/daily/minimal.jpg" alt=""></span><span><img src="assets/ootd-camera-demo.jpg" alt=""></span><span><img src="assets/daily/clean.jpg" alt=""></span></div></div></div></div>`;
    if (key === 'photos') return `<div class="onb ob-camera"><div class="ootd-camera"><header class="ootd-camera-head"><button type="button" data-act="obCameraBack" aria-label="이전">‹</button><h2>오늘의 코디</h2><span></span></header><div class="ootd-camera-frame"><div class="ootd-camera-demo"><img src="assets/ootd-camera-demo.jpg" alt=""><svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><ellipse cx="352" cy="158" rx="70" ry="88"/><path d="M282 252 Q351 278 422 252 M282 252 Q232 272 207 335 L159 510 M422 252 Q473 269 500 332 L533 499 M264 287 L247 573 Q350 592 452 573 L438 287 M275 607 L249 844 L262 1095 M420 607 L458 844 L464 1095"/></svg><p class="ootd-guide-hint">가이드에 맞춰 촬영하면<br>더 정확하게 분석할 수 있어요</p></div></div><div class="ootd-camera-controls"><button type="button" class="ootd-gallery" data-act="demoGalleryOpen" aria-label="앨범에서 사진 선택"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m4 17 5-5 3 3 3-3 5 5"/></svg></button><button type="button" class="ootd-shutter" data-act="obCameraCapture" aria-label="코디 촬영하고 계속하기"><span></span></button><span></span></div>${d.demoGallery ? demoGallery() : ''}</div></div>`;
    if (key === 'looks') return `<div class="onb"><div class="step bk-step">${bookHtml()}</div></div>`;
    const importButton = key === 'closet' && d.shops?.length && !d.historyImported ? `<button type="button" class="ob-import-standalone" data-act="obImportHistory">선택한 쇼핑몰 결제 내역 불러오기</button>` : '';
    return `<div class="onb"><div class="ob-folder" id="ob-folder">
      <div class="ob-card"><p class="ob-tags" id="ob-tags">${obTags(key)}</p><p class="ob-sub" id="ob-sub"><b>${OBQ[key][0]}</b><span>${OBQ[key][1]}</span></p><div class="ob-opts" id="ob-opts">${obInner(key)}</div></div></div>${importButton}</div>`;
  }
  function onboardingBar() {
    const s = state.step;
    if (s === ONB.length) return '';
    if (ONB[s] === 'photos' && !state.draft?.ootdCameraOpen) return `<div class="row2"><button type="button" class="btn secondary" data-act="stepBack">이전</button><button type="button" class="btn primary" data-act="obCameraOpen">등록하기</button></div>`;
    const last = s === ONB.length - 1;
    return `<div class="row2">${s > 0 ? '<button type="button" class="btn secondary" data-act="stepBack">이전</button>' : ''}<button type="button" class="btn primary" data-act="stepNext">${last ? (state.editing ? '저장하기' : '시작하기') : '다음'}</button></div>`;
  }

  /* ── 탐색: 궤도 → 코어 → 옷장 ─────────────── */
  /* 검색: 홈의 동그란 글래스 아이콘을 누르면 가운데에 뽀얀 검색창이 떠오른다. 글자 검색 + 사진 검색(시연). */
  const IC_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.800" cy="10.800" r="6.400" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M15.600 15.600L20 20" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
  const IC_IMG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5" width="17" height="14" rx="3.500" fill="none" stroke="currentColor" stroke-width="1.900"/><circle cx="9" cy="10.500" r="1.600" fill="currentColor"/><path d="M4.500 17l4.600-4.400 3.400 3.200 2.600-2.400 4.400 3.600" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg>', IC_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
  const uniTopHtml = () => {
    const rc = recentQ().slice(0, 4), rest = ['일잘러', '청순', '데님', '빈티지', '니트', '부츠'].filter(q => !rc.includes(q));
    const rows = [...rc.map(q => [q, 'recent']), ...rest.map(q => [q, ''])].slice(0, 6);
    return `<div class="srch" id="srch" hidden><div class="srch-bg" data-act="searchClose"></div>
      <div class="srch-wrap"><div class="srch-bar"><span class="srch-ic">${IC_SEARCH}</span><input id="q" type="search" placeholder="무드, 사람, 옷을 검색해요" autocomplete="off" enterkeyhint="search" aria-label="검색"><button type="button" class="srch-btn srch-photo" data-act="searchPhoto" aria-label="사진으로 검색">${IC_IMG}</button><button type="button" class="srch-btn srch-x" data-act="searchX" aria-label="입력 지우기">${IC_X}</button><input id="qimg" type="file" accept="image/*" hidden data-change="searchImg"></div>
        <div class="srch-card"><div class="srch-sugg" aria-label="추천 검색어">${rows.map(([q, k], i) => `<button type="button" class="srch-row ${k}" style="--i:${i}" data-act="suggest" data-q="${esc(q)}">${IC_SEARCH}<span>${esc(q)}</span></button>`).join('')}</div><div class="srch-photo-res" id="srch-photo"></div><div class="results" id="results" aria-live="polite"></div></div></div></div>
        `;
  };
  const segHtml = () => `<div class="mode-seg glass" role="group" aria-label="보기 방식"><button type="button" aria-pressed="${state.homeMode === 'map'}" data-act="homeMode" data-v="map">지도</button><button type="button" aria-pressed="${state.homeMode !== 'map'}" data-act="homeMode" data-v="planet">행성</button></div>`;
  const searchFab = () => '<button type="button" class="srch-fab glass" data-act="searchOpen" aria-label="검색">' + IC_SEARCH + '</button>';
  const uniChipsHtml = (seg = true, withSearch = true) => `${seg ? segHtml() : ''}<div class="uni-chips">${withSearch ? searchFab() : ''}<button type="button" class="past glass" data-act="go" data-view="archive" aria-label="지난 기록 보기"><svg class="hist-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 12a8.500 8.500 0 1 0 2.600-6.100M3.500 4.500v4h4M12 7.500V12l3 2" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`;
  function mapHome() {
    const centers = [[270, 470], [740, 390], [230, 950], [690, 910], [1060, 640]], offs = [[-78, -62, 's'], [62, -34, 's'], [-102, 74, 'f'], [8, 108, 'i'], [104, 84, 'i'], [-6, -128, 'f'], [-128, -6, 'i'], [124, -90, 'i']];
    const clusters = cores.map((c, ci) => {
      const lk = c.members.flatMap(pid => W.outfits(pid).map(o => ({o, pid}))), items = [...new Set(lk.flatMap(x => Object.values(x.o.slots)))].map(id => W.item(id)).filter(it => it && !it.sold);
      const pool = {s: lk.slice(0, 2).map(x => sceneImg(x.o.id)), f: c.members.slice(0, 2).map(pid => personImg(people[pid], true)), i: items.slice(0, 4).map(it => visual(it))};
      const used = {s: 0, f: 0, i: 0}, [cx, cy] = centers[ci];
      const cards = offs.map(([dx, dy, k], j) => { const h = pool[k][used[k]++]; if (!h) return ''; const r = ((hash(c.id + j) % 17) - 8); return `<button type="button" class="mc ${k}" style="left:${cx + dx}px;top:${cy + dy}px;--r:${r}deg;--d:${-(j * 1.1).toFixed(1)}s" data-act="zoomCore" data-core="${c.id}" aria-label="${esc(c.name)} 무드"><span class="photo">${h}</span></button>`; }).join('');
      return cards + `<button type="button" class="cl-name glass" style="left:${cx}px;top:${cy + 158}px" data-act="zoomCore" data-core="${c.id}">${esc(c.name)}<small>${c.count}</small></button>`;
    }).join('');
    return `<div class="stage" data-level="universe" data-home="map">
      <div class="mapsc" id="mapsc" aria-label="취향 지도 · 끌어서 둘러보고 사진을 누르면 들어가요"><div class="mapcv">${clusters}</div></div>
      ${uniTopHtml()}
      ${uniChipsHtml()}</div>`;
  }
  const TEE = {minimal: [240, 150], clean: [240, 292], office: [240, 462], vintage: [66, 214], senior: [414, 214]};
  const TEE_D = 'M175 70Q240 112 305 70L410 110L466 240L386 276L372 236L372 560Q372 578 354 578L126 578Q108 578 108 560L108 236L94 276L14 240L70 110Z';
  function teePins() {
    const off = [[-62, -8, 46], [64, 6, 46]], out = [];
    cores.forEach(c => {
      const [x, y] = TEE[c.id] || [240, 300];
      out.push(`<button type="button" class="tp main ${state.geoSel === c.id ? 'on' : ''}" style="left:${x}px;top:${y + 170}px;--s:68px" data-act="pinSel" data-core="${c.id}" aria-label="${esc(c.name)}"><span class="ph">${coreImg(c)}</span><em>${c.count}</em></button><b class="tl" style="left:${x}px;top:${y + 178}px">${esc(c.name)}</b>`);
      const lk = [...new Map(c.members.flatMap(pid => W.outfits(pid)).map(o => [o.id, o])).values()].slice(0, 2);
      lk.forEach((o, j) => { const [dx, dy, sz] = off[j]; out.push(`<button type="button" class="tp sm" style="left:${x + dx}px;top:${y + 170 + dy - 14}px;--s:${sz}px;--r:${j ? 5 : -5}deg" data-act="pinSel" data-core="${c.id}" tabindex="-1" aria-hidden="true"><span class="ph">${sceneImg(o.id)}</span></button>`); });
      c.members.slice(0, 2).forEach((pid, j) => { const dx = j ? 58 : -58, dy = 58 + j * 8; out.push(`<i class="td" style="left:${x + dx}px;top:${y + 170 + dy}px"></i><span class="tdl" style="left:${x + dx}px;top:${y + 170 + dy + 8}px">${esc((people[pid] || {}).label || '')}</span>`); });
    });
    return out.join('');
  }
  /* 이 무드에 모인 사람들: 얼굴 5개가 겹쳐 보이고 옆에 인원수 */
  const faces5 = c => { const i = cores.indexOf(c); return [0, 1, 2].map(k => `<i class="pfa">${coreImg(cores[(i + k) % cores.length])}</i>`).join(''); };
  function geoCard(c) {
    const faces = [0, 1, 2].map(k => `<i class="gav">${coreImg(cores[(cores.indexOf(c) + k) % cores.length])}</i>`).join('');
    return `<button type="button" class="gcard ${state.geoSel === c.id ? 'on' : ''}" id="gc-${c.id}" data-act="zoomCore" data-core="${c.id}"><span class="gimg">${coreImg(c)}<em class="gtag">${esc(c.name)}</em>${follows.has(c.id) ? '<i class="gfol">팔로잉</i>' : ''}<span class="gfaces">${faces}</span></span><b>${esc(c.desc)}</b><small>${c.count}명이 모았어요</small></button>`;
  }
  function teeHome() {
    return `<div class="stage geo tee" data-level="universe" data-home="map"><div class="mapsc" id="teemap" aria-label="티셔츠 나라 지도 · 끌어서 둘러보고 사진을 누르면 들어가요"><div class="mapcv tcv"><i class="tblob b1"></i><i class="tblob b2"></i>
      <svg class="tsvg" viewBox="0 0 480 600" aria-hidden="true"><defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9e6f3"/></linearGradient><clipPath id="tc"><path d="${TEE_D}"/></clipPath></defs>
        <path d="${TEE_D}" fill="url(#tg)" stroke="#c4cdd9" stroke-width="1.4"/><g clip-path="url(#tc)" stroke="#cdd5df" stroke-width=".9" fill="none"><path d="M0 190L480 214M0 380L480 358M170 60L150 600M310 60L330 600M0 520L480 540"/></g>
        <path d="M175 70Q240 140 305 70" fill="none" stroke="#b9c6d6" stroke-width="1.4" stroke-dasharray="3 4"/></svg>
      <h4 class="tname">티셔츠 나라</h4>${teePins()}</div></div>
      ${uniTopHtml()}
      <div class="geo-chips">${uniChipsHtml(false)}</div>
      <section class="mapsheet" aria-label="무드 목록"><i class="grip" aria-hidden="true"></i><header><h3>티셔츠 나라 <small>무드 ${cores.length}</small></h3>${segHtml()}</header><div class="gcards" id="gcards">${cores.slice().sort((x, y) => (follows.has(y.id) ? 1 : 0) - (follows.has(x.id) ? 1 : 0)).map(geoCard).join('')}</div></section></div>`;
  }
  function centerGcard(id) { const el = $('gc-' + id), box = $('gcards'); if (!el || !box) return; const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollTo({left: Math.max(0, box.scrollLeft + (r.left - b.left) - (box.clientWidth - r.width) / 2), behavior: RM ? 'auto' : 'smooth'}); }
  function selectGeo(id) {
    state.geoSel = id;
    document.querySelectorAll('.tp.main').forEach(e => e.classList.toggle('on', e.dataset.core === id));
    document.querySelectorAll('.gcard').forEach(e => e.classList.toggle('on', e.id === 'gc-' + id));
    centerGcard(id);
    const sc = $('teemap'), t = TEE[id]; if (sc && t) sc.scrollTo({left: t[0] * .82 - sc.clientWidth / 2, top: (t[1] + 170) * .82 - 330, behavior: RM ? 'auto' : 'smooth'}); buzz(6);
  }
  function mountTee() {
    const sc = $('teemap'); if (!sc) return;
    const t = TEE[state.geoSel] || [240, 250];
    sc.scrollLeft = t[0] * .82 - sc.clientWidth / 2; sc.scrollTop = state.geoSel ? (t[1] + 170) * .82 - 330 : 60;
    let d = null;
    sc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') d = {x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false}; });
    sc.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.moved = true; if (d.moved) { sc.scrollLeft = d.l - dx; sc.scrollTop = d.t - dy; } });
    const end = () => { if (d && d.moved) { sc.dataset.drag = '1'; setTimeout(() => { delete sc.dataset.drag; }, 80); } d = null; };
    sc.addEventListener('pointerup', end); sc.addEventListener('pointerleave', end);
    sc.addEventListener('click', e => { if (sc.dataset.drag) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function mountMapHome() {
    if ($('teemap')) { mountTee(); return; }
    const sc = $('mapsc'); if (!sc) return;
    sc.scrollLeft = 270 - sc.clientWidth / 2; sc.scrollTop = 470 - 420;
    let d = null;
    sc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') d = {x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false}; });
    sc.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.moved = true; if (d.moved) { sc.scrollLeft = d.l - dx; sc.scrollTop = d.t - dy; } });
    const end = () => { if (d && d.moved) { sc.dataset.drag = '1'; setTimeout(() => { delete sc.dataset.drag; }, 80); } d = null; };
    sc.addEventListener('pointerup', end); sc.addEventListener('pointerleave', end);
    sc.addEventListener('click', e => { if (sc.dataset.drag) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function viewExplore() {
    const ex = state.explore;
    if (ex.level === 'universe') {
      const cur = cores.find(c => c.id === ex.core) || cores[0];
      return `<div class="stage geo" data-level="universe" data-skin="${SKIN}">
        <div class="sp sp-neb" aria-hidden="true"><i class="n1"></i><i class="n2"></i><i class="n3"></i></div>
        <div class="sp sp-s1" id="s1" aria-hidden="true"></div><div class="sp sp-s2" id="s2" aria-hidden="true"></div><div class="sp sp-s3" id="s3" aria-hidden="true"></div>
        <div class="field" id="field" role="group" aria-label="무드 우주 · 끌어서 둘러보고 행성을 누르면 들어가요"><svg class="ulines" id="ulines" aria-hidden="true"></svg>${cores.map((c, i) => `<button type="button" class="pl" data-i="${i}" style="--sz:${c.ws}px;--g:${['#b9c9dc', '#d1d1d6', '#c8d0d8', '#ced3dc', '#d1d1d6'][i % 5]};--d:${(-i * 1.3).toFixed(1)}s" aria-label="${esc(c.name)} 무드"><span class="in"><span class="bob"><i class="ring"></i><span class="ball">${coreImg(c)}</span><i class="moon"></i><span class="fold" aria-hidden="true"><i class="fc a">${coreImg(cores[(i + 1) % cores.length])}</i><i class="fc b">${coreImg(c)}</i><i class="fc c">${coreImg(cores[(i + 2) % cores.length])}</i><span class="ff"><small>*${esc(c.name)}</small><em>${c.count}</em><u>↗</u></span></span></span><b class="pn">${esc(c.name)}</b><span class="pf" aria-hidden="true">${faces5(c)}<em>${c.count}명</em></span></span></button>`).join('')}
        ${[['scene-muse-afternoon', 'girl', 'ootd_1126.jpg', -345, 135, 64], ['scene-senior-vintage', 'senior', 'thrift.jpg', 190, 30, 62], ['scene-work-weekday', 'work', 'weekday.jpg', -60, 190, 58]].map(([b, lg, name, x, y, w]) => `<span class="dp" data-x="${x}" data-y="${y}" style="--w:${w}px" aria-hidden="true"><span class="dpi">${pic(b, lg, '50% 25%')}</span><em>${name}</em></span>`).join('')}
          ${cores.map((c, i) => `<button type="button" class="ptr" data-i="${i}" tabindex="-1" aria-label="${esc(c.name)}(으)로 이동"><span class="ph2">${coreImg(c)}</span><i></i></button>`).join('')}</div>
        ${uniTopHtml()}
        <button type="button" class="globe-btn" data-act="globeOpen" aria-label="룩 지구본 열기"><canvas class="gb-c" width="150" height="150"></canvas></button>
          <p class="uhint" id="uhint">끌어서 둘러봐요</p>
        <div class="desk-title" id="desk-title" data-core="${deskCore().id}" aria-hidden="true"><small>Today is</small><b><span class="t">${EN_NAME[deskCore().id]}</span><i class="h h1"></i><i class="h h2"></i><i class="h h3"></i><i class="h h4"></i><svg class="cur" viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.8L9 19z"/></svg></b><span class="sub">(${deskCore().desc})</span><em>${deskDate()}</em><p class="wx" id="wx">${esc(WX_TEXT)}</p></div>
        <button type="button" class="home-compose" data-act="ootdOpen" aria-label="내 코디 등록">${svg('plus')}</button>
        <div class="geo-chips">${uniChipsHtml(false, false)}</div>
        <div class="home-dock"><button type="button" class="sheet-fab" data-act="moodOpen" aria-label="무드 목록 열기">무드 목록</button>${searchFab()}</div>
        <section class="mapsheet" aria-label="무드 목록"><button type="button" class="grip" data-act="moodList" aria-label="무드 목록 닫기"></button><header><h3>지금 뜨는 무드 <small>${cores.length}</small></h3></header><div class="gcards" id="gcards">${cores.slice().sort((x, y) => (follows.has(y.id) ? 1 : 0) - (follows.has(x.id) ? 1 : 0)).map(geoCard).join('')}</div></section></div>`;
    }
    if (ex.level === 'core') {
      const c = cores.find(x => x.id === ex.core);
      const allLooks = c.members.flatMap(pid => W.outfits(pid).map((o, i) => ({o, pid, i}))), looks = allLooks.filter(l => withinBudget(lookCost(l.o)));
      const pieces = [...new Set(looks.flatMap(l => Object.values(l.o.slots)))].slice(0, 8);
      return `<div class="page core-page">
        <header class="core-head"><span class="core-ball">${coreImg(c)}</span><div><p class="eyebrow">무드</p><h1 class="page-title">${esc(c.name)}</h1><p class="lead">${esc(c.desc)}</p><span class="ccount2">${c.count}명이 모았어요</span></div><button type="button" class="pill follow ${follows.has(c.id) ? 'on' : ''}" data-act="follow" data-id="${c.id}">${follows.has(c.id) ? '팔로잉' : '팔로우'}</button></header>
        <div class="section"><h3>OOTD</h3><span>${looks.length}개</span></div>
        <div class="look-grid">${looks.map(({o, pid, i}) => `<button type="button" class="lk" data-act="openLook" data-look="${o.id}" data-person="${pid}" data-i="${i}"><span class="photo" style="aspect-ratio:${clamp(lookMeta[o.id].aspect, .62, 1)}">${lookImgHtml(o, c.id)}</span><b>${esc(o.name)}</b><small>${esc(people[pid].label)}</small></button>`).join('')}</div>
        <div class="section"><h3>이 OOTD에 자주 나오는 옷</h3></div>
        <div class="pcseg" role="radiogroup" aria-label="옷 종류">${CATS.map(([v, l], k) => `<button type="button" role="radio" class="${k ? '' : 'on'}" aria-checked="${!k}" data-act="pieceCat" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="piece-row" id="piece-row">${pieces.map(id => { const it = W.item(id); return `<button type="button" class="pc2" data-cat="${catOf(it)}" data-act="product" data-id="${id}"><span class="photo">${visual(it)}</span><b>${esc(it.name)}</b><small>${it.sold ? '품절' : won(it.price)}</small></button>`; }).join('')}</div></div>`;
    }
    const p = people[ex.person], ids = closetItems[p.id].filter(id => { const it = W.item(id); return it && !it.sold; });
    return `<div class="page ucl"><header class="uhead"><span class="av">${personImg(p, true)}</span><div><h1>${esc(p.label)}</h1><p>${esc(p.description)}</p></div></header>
      ${nowPlayingHtml(songOf((cores.find(c => c.members.includes(p.id)) || cores[0]).id))}
      <button type="button" class="btn primary block" style="margin:4px 0 6px" data-act="mixCloset" data-person="${p.id}">${svg('shuffle')}<span>이 옷장으로 코디해 보기</span></button>
      <div class="section"><h3>옷장</h3><span>${ids.length}</span></div>
      <div class="mason">${ids.map(id => { const it = W.item(id); return `<button type="button" class="mi" data-act="product" data-id="${id}"><span class="photo">${visual(it)}</span><b>${esc(it.name)}</b><small>${owned(it) ? '' : won(it.price)}</small></button>`; }).join('')}</div>
      <div class="section"><h3>OOTD</h3><span>${W.outfits(p.id).length}</span></div>
      <div class="look-grid">${W.outfits(p.id).map((o, i) => `<button type="button" class="lk" data-act="openLook" data-look="${o.id}" data-person="${p.id}" data-i="${i}"><span class="photo" style="aspect-ratio:${clamp(lookMeta[o.id].aspect, .62, 1)}">${lookImgHtml(o, state.explore.core)}</span><b>${esc(o.name)}</b></button>`).join('')}</div></div>`;
  }
  const owned = it => W.owned().includes(it.id);
  const factsByKind = {
    니트: ['아크릴 60 · 울 40', '정사이즈 · 기장 짧은 편', '비슷한 체형 7명 중 5명 “정사이즈예요”'], 데님: ['면 100% · 워싱', '허리 여유 있는 와이드', '비슷한 체형 7명 중 5명 “길게 나와요”'],
    숄더백: ['합성피혁', '수납 보통 · 어깨에 편해요', '색 바램 후기가 적어요'], 부츠: ['소가죽', '발볼 좁은 편', '7명 중 4명 “반 사이즈 업”'], 재킷: ['폴리 70 · 레이온 30', '어깨 넓은 오버핏', '7명 중 6명 “여유 있어요”'],
    후디: ['면 80 · 폴리 20', '오버핏 · 기장 긴 편', '7명 중 5명 “정사이즈예요”'], 슬랙스: ['폴리 65 · 레이온 30', '허리 정사이즈 · 기장 긴 편', '7명 중 5명 “길게 나와요”'], 스커트: ['폴리 100 · 플리츠', '허리 밴딩 · 미디 기장', '7명 중 4명 “정사이즈예요”'],
    로퍼: ['천연가죽', '발볼 보통', '7명 중 4명 “정사이즈예요”'], 스니커즈: ['가죽 · 고무 밑창', '발볼 넓은 편', '7명 중 5명 “반 사이즈 업”'], 플랫: ['합성피혁', '발볼 좁은 편', '7명 중 4명 “반 사이즈 업”'], 토트백: ['천연가죽', '수납 넉넉 · A4 가능', '색 바램 후기가 적어요'], 크로스백: ['나일론', '가볍고 작은 편', '방수 후기가 좋아요']
  };
  const infoOf = it => { const f = !it || owned(it) ? null : factsByKind[it.kind]; return f ? {material: f[0], fit: f[1], review: f[2]} : null; };

  async function zoomTransition(el, mutate, dir = 'in') {
    const stage = viewEl.querySelector('.stage') || viewEl.querySelector('.closet');
    if (stage && !RM) {
      const sr = stage.getBoundingClientRect(), r = el ? el.getBoundingClientRect() : sr;
      stage.style.transformOrigin = `${r.left + r.width / 2 - sr.left}px ${r.top + r.height / 2 - sr.top}px`;
      await anim(stage, dir === 'in' ? [{transform: 'scale(1)', opacity: 1}, {transform: 'scale(4.5)', opacity: 0}] : [{transform: 'scale(1)', opacity: 1}, {transform: 'scale(.4)', opacity: 0}], {duration: 460, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards'});
    }
    mutate(); state.enter = dir; render({noScroll: true});
  }

  /* ── OOTD 보기 (분해 → 캐치) ─────────────────── */
  function currentLook() { const lv = state.lookView; return lv ? W.outfits(lv.personId)[lv.index] : null; }
  function pieceId(slot) { const lv = state.lookView, o = currentLook(); return lv?.over[slot] || o.slots[slot]; }
  function pieceCard(slot) {
    const o = currentLook(), lv = state.lookView, orig = W.item(o.slots[slot]);
    const it = W.item(pieceId(slot)), got = session && session.slots[slot] === it.id;
    const better = betterFor(it), w = whisperOf(it);
    const altList = [orig, ...alternativesFor(orig, 3)];
    return `<article class="pc ${got ? 'got' : ''} ${it.sold ? 'sold' : ''}" data-slot="${slot}" data-id="${it.id}">
      <span class="photo">${visual(it)}</span>
      <strong>${esc(it.name)}</strong><span class="price">${owned(it) ? '' : it.sold ? '품절 · 비슷한 옷을 골라 봐요' : won(it.price)}${lv.over[slot] ? ' · 바꿔 본 옷' : ''}</span>
      ${w ? `<span class="whisper">${esc(w)}</span>` : (better ? `<span class="whisper">${esc(profile.personalColor || '내 정보')}에 더 잘 받는 비슷한 옷이 있어요</span>` : '')}
      <div class="acts"><button type="button" class="btn ${got ? 'secondary' : 'primary'}" data-act="catch" data-slot="${slot}">${got ? '담았어요 ✓' : svg('plus') + '담기'}</button>
        <button type="button" class="btn secondary alt" data-act="altPiece" data-slot="${slot}" aria-label="비슷한 다른 옷 보기" ${altList.length > 1 ? '' : 'disabled'}>${svg('swap')}</button></div></article>`;
  }
  function viewLook() {
    const lv = state.lookView, o = currentLook(), p = people[lv.personId];
    const items = W.slots.map(sl => W.item(pieceId(sl.id))).filter(Boolean), all = W.outfits(lv.personId);
    const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.200l-1.300-1.200C5.600 15.400 2.500 12.600 2.500 9.100 2.500 6.300 4.700 4 7.500 4c1.600 0 3.100.7 4.500 2.200C13.400 4.700 14.900 4 16.500 4c2.800 0 5 2.300 5 5.100 0 3.500-3.100 6.300-8.200 10.900z"/></svg>';
    const share = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a1 1 0 0 0-1-1h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return `<div class="page lookp">
      <div class="lk-photo" id="lscene">${lookImgHtml(o, lv.core)}</div><i class="lk-shade" aria-hidden="true"></i>
      <button type="button" class="lk-back" data-act="back" aria-label="뒤로가기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="lk-rail"><button type="button" class="lk-r like" data-act="lkLike" data-c="like" aria-label="좋아요">${heart}</button><button type="button" class="lk-r" data-act="lkShare" aria-label="공유하기">${share}</button></div>
      <section class="lk-card lk-win" aria-label="Details"><div class="lk-bar"><span class="fx-dots" aria-hidden="true"><i></i><i></i><i></i></span><b>Details</b></div>
        <div class="lk-items">${items.map(it => `<button type="button" class="lk-it" data-act="product" data-id="${it.id}"><span class="lk-ph">${cutImg(it)}</span><span class="lk-f">${esc(fileName(it, owned(it))).replace('_', '_<wbr>')}</span></button>`).join('')}</div></section>
      <div class="lk-dots" role="group" aria-label="이 사람의 다른 룩">${all.map((x, i) => `<button type="button" class="${i === lv.index ? 'on' : ''}" data-act="openLook" data-look="${x.id}" data-person="${p.id}" data-i="${i}" aria-label="${i + 1}번째 룩"></button>`).join('')}</div>
      <div class="lk-cap"><b>${esc(p.label)}</b><span>${esc(o.name)}</span></div>
    </div>`;
  }
  function catchAll() {
    const o = currentLook(), lv = state.lookView, slots = {...o.slots, ...lv.over};
    session = newSession({slots: {...emptySlots(), ...slots}, original: {...emptySlots(), ...o.slots}, name: o.name, mode: 'clone', personId: lv.personId});
    persistSession(); buzz(10);
    const fresh = Object.values(slots).map(id => W.item(id)).filter(it => it && !owned(it) && !isSaved(it.id));
    fresh.forEach(it => state.look.push({id: it.id, folder: null, savedAt: Date.now(), reason: '', note: ''})); saveLook(); renderTabs();
    toast(fresh.length ? `${fresh.length}벌을 옷장에 담았어요` : '이미 모두 담겨 있어요');
  }
  function openPlan() { autoPlan(); tab('bench'); setTimeout(() => openSheet('check'), RM ? 0 : 320); }
  function mountLook() {
    const look = viewEl.querySelector('.lookp');
    if (look) {
      let swipe = null, moving = false, preview = null;
      const photo = look.querySelector('.lk-photo');
      const clearPreview = () => { preview?.remove(); preview = null; photo.style.transform = ''; };
      look.addEventListener('pointerdown', e => {
        if (moving || e.target.closest('button, a')) return;
        swipe = {x: e.clientX, y: e.clientY, active: false};
      });
      look.addEventListener('pointermove', e => {
        if (!swipe) return;
        const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
        if (!swipe.active && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) { swipe.active = true; look.setPointerCapture(e.pointerId); }
        if (swipe.active) {
          const next = state.lookView.index + (dx < 0 ? 1 : -1), all = W.outfits(state.lookView.personId);
          if (next < 0 || next >= all.length) { clearPreview(); photo.style.transform = `translateX(${dx * .18}px)`; return; }
          if (!preview || Number(preview.dataset.index) !== next) {
            clearPreview(); preview = document.createElement('div'); preview.className = 'lk-photo lk-photo-preview'; preview.dataset.index = next;
            preview.innerHTML = lookImgHtml(all[next], state.lookView.core); photo.after(preview);
          }
          const width = look.clientWidth, offset = Math.max(-width, Math.min(width, dx));
          photo.style.transform = `translateX(${offset}px)`;
          preview.style.transform = `translateX(${offset + (dx < 0 ? width : -width)}px)`;
        }
      });
      const end = async e => {
        if (!swipe) return;
        const dx = e.clientX - swipe.x, active = swipe.active; swipe = null;
        if (!active) return;
        const next = state.lookView.index + (dx < 0 ? 1 : -1), all = W.outfits(state.lookView.personId);
        if (Math.abs(dx) < 60 || next < 0 || next >= all.length) {
          photo.style.transition = 'transform .25s ease-out'; photo.style.transform = '';
          if (preview) { preview.style.transition = 'transform .25s ease-out'; preview.style.transform = `translateX(${dx < 0 ? 100 : -100}%)`; }
          setTimeout(() => { clearPreview(); photo.style.transition = ''; }, 260); return;
        }
        const direction = dx < 0 ? 1 : -1;
        moving = true;
        if (!RM && preview) await Promise.all([
          anim(photo, [{transform: photo.style.transform}, {transform: `translateX(${-direction * 100}%)`}], {duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards'}),
          anim(preview, [{transform: preview.style.transform}, {transform: 'translateX(0)'}], {duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards'})
        ]);
        state.lookView.index = next; state.lookView.over = {};
        const temp = document.createElement('div'); temp.innerHTML = viewLook();
        photo.innerHTML = temp.querySelector('.lk-photo').innerHTML;
        for (const selector of ['.lk-items', '.lk-dots', '.lk-cap']) look.querySelector(selector).innerHTML = temp.querySelector(selector).innerHTML;
        photo.getAnimations().forEach(animation => animation.cancel()); clearPreview(); moving = false;
      };
      look.addEventListener('pointerup', end);
      look.addEventListener('pointercancel', () => { swipe = null; clearPreview(); });
      return;
    }
    const scene = $('scene'); if (!scene) return;
    scene.addEventListener('pointermove', e => {
      if (RM) return;
      const r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      scene.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
      scene.style.setProperty('--gx', (x + .5) * 100 + '%'); scene.style.setProperty('--gy', (y + .5) * 100 + '%');
    });
    scene.addEventListener('pointerleave', () => { scene.style.transform = ''; });
    // 분해: 조각들이 사진 중심에서 튀어나온다
    if (!RM) {
      const sr = scene.getBoundingClientRect(), cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;
      viewEl.querySelectorAll('.gc').forEach((card, i) => {
        const r = card.getBoundingClientRect();
        card.animate([{transform: `translate(${cx - r.left - r.width / 2}px,${cy - r.top - r.height / 2}px) scale(.2) rotate(${(i - 1.5) * 28}deg)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 800, delay: 380 + i * 110, easing: 'cubic-bezier(.2,1.35,.4,1)', fill: 'backwards'});
      });
    }
    // 오른쪽으로 쓱 밀면 담기, 왼쪽으로 밀면 다른 옷
    const wrap = $('pieces'); let drag = null;
    wrap.addEventListener('pointerdown', e => { const c = e.target.closest('.pc'); if (!c || e.target.closest('button')) return; drag = {c, x: e.clientX, y: e.clientY, on: false}; });
    wrap.addEventListener('pointermove', e => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; drag.c.setPointerCapture?.(e.pointerId); drag.c.style.transition = 'none'; }
      if (drag.on) { drag.c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; drag.c.style.opacity = String(1 - Math.min(Math.abs(dx) / 400, .4)); }
    });
    const end = e => {
      if (!drag) return; const {c, on} = drag, dx = e.clientX - drag.x; drag = null; if (!on) return;
      c.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1), opacity .3s'; c.style.transform = ''; c.style.opacity = '';
      const slot = c.dataset.slot;
      if (dx > 80) catchPiece(slot, c); else if (dx < -80) altPiece(slot);
    };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
  }
  function altPiece(slot) {
    const lv = state.lookView, o = currentLook(), orig = W.item(o.slots[slot]);
    const list = [orig, ...alternativesFor(orig, 3)], cur = list.findIndex(i => i.id === pieceId(slot));
    const next = list[(cur + 1) % list.length];
    if (next.id === orig.id) delete lv.over[slot]; else lv.over[slot] = next.id;
    const card = viewEl.querySelector(`.pc[data-slot="${slot}"]`);
    if (card) { card.outerHTML = pieceCard(slot); const n = viewEl.querySelector(`.pc[data-slot="${slot}"]`); n.classList.add('flip'); }
    buzz(8);
  }

  /* ── MY: 피드 / 옷장·찜 ──────────────────── */
  function myInfo() {
    const chips = [profile.personalColor, profile.bodyShape, ...profile.styles.slice(0, 2), profile.height ? `${profile.height}cm` : ''].filter(Boolean);
    return `<div class="my-top"><div><h1 class="page-title">옷장</h1>${chips.length ? `<div class="me-chips">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : '<p class="lead">내 옷과 담아 둔 옷을 한곳에서 봐요.</p>'}</div></div>`;
  }
  function viewMy() {
    const seg = `<div class="seg glass" role="group" aria-label="MY 보기"><button type="button" aria-pressed="${state.myTab === 'stash'}" data-act="myTab" data-tab="stash">기억</button><button type="button" aria-pressed="${state.myTab === 'feed'}" data-act="myTab" data-tab="feed">취향 피드</button></div>`;
    if (state.myTab === 'stash') return `<div class="page">${viewStash()}</div>`;
    const seeds = mine().slice(0, 12);
    return `<div class="page">${myInfo()}${seg}
      <p class="caption" style="margin:14px 2px 0">내가 찜한 옷 · 가진 옷을 누르면 그 옷이 들어간 OOTD가 위로 올라와요. 카드를 꾹 누르면 바로 담겨요.</p>
      <div class="seeds" role="group" aria-label="피드 기준 옷"><button type="button" class="seed" aria-pressed="${state.seed === ''}" data-act="seed" data-id=""><span class="photo" style="display:grid;place-items:center;background:var(--ink);color:#fff;font-weight:800;font-size:12px">전체</span><span class="n">모두</span></button>
        ${seeds.map(it => `<button type="button" class="seed" aria-pressed="${state.seed === it.id}" data-act="seed" data-id="${it.id}" aria-label="${esc(it.name)} 기준으로 보기"><span class="photo">${visual(it)}</span><span class="n">${esc(it.kind || it.name)}</span></button>`).join('')}</div>
      ${todayCard()}<div class="feed" id="feed">${feedCards().map(cardHtml).join('')}</div></div>`;
  }
  function cardHtml(c) {
    if (c.type === 'look') {
      const o = c.outfit;
      return `<button type="button" class="fcard" data-act="openLook" data-look="${o.id}" data-person="${c.personId}" data-i="${W.outfits(c.personId).findIndex(x => x.id === o.id)}" data-key="look-${o.id}" data-h="${1 / clamp(lookMeta[o.id].aspect, .62, 1)}">
        <span class="photo" style="aspect-ratio:${clamp(lookMeta[o.id].aspect, .62, 1)}">${lookImgHtml(o, '')}<span class="mini-strip">${W.slots.map(s => `<span>${visual(W.item(o.slots[s.id]))}</span>`).join('')}</span></span>
        <span class="meta"><b>${esc(o.name)}</b><span class="why ${c.why ? '' : 'plain'}">${esc(c.why || people[c.personId].label)}</span></span></button>`;
    }
    return `<button type="button" class="fcard" data-act="product" data-id="${c.id}" data-key="piece-${c.id}" data-h="1"><span class="photo" style="aspect-ratio:1">${visual(c.item)}</span>
      <span class="meta"><b>${esc(c.item.name)}</b><span class="why ${c.why ? '' : 'plain'}">${esc(c.why || '새로 나온 옷')}</span></span></button>`;
  }
  function todayCard() {
    const r = recommend('내 취향에 맞춰 코디해줘');
    if (!r.complete) return '';
    return `<section class="today glass"><span class="sticker hot" style="--r:6deg;right:12px;top:-12px">오늘의 한 벌</span>
      <div class="t-thumbs" aria-hidden="true">${W.slots.map(s => r.slots[s.id] ? `<span class="photo">${visual(W.item(r.slots[s.id]))}</span>` : '').join('')}</div>
      <div class="t-txt"><h3>오늘은 이렇게 입어 봐요</h3><p class="s">${r.criteria.length ? esc(r.criteria.join(' · ')) + ' · ' : ''}추가 지출 ${won(r.spend)}</p></div>
      <button type="button" class="btn dark small" data-act="openToday">열기</button></section>`;
  }
  function layoutFeed(first = false) {
    const feed = $('feed'); if (!feed) return;
    const cards = [...feed.children]; const gap = 12, W0 = feed.clientWidth, cw = (W0 - gap) / 2;
    const cols = [0, 0]; const order = feedCards();
    order.forEach((c, rank) => {
      const el = feed.querySelector(`[data-key="${c.type}-${c.id}"]`); if (!el) return;
      const col = cols[0] <= cols[1] ? 0 : 1, h = cw * Number(el.dataset.h) + 62;
      const x = col * (cw + gap), y = cols[col];
      el.style.width = cw + 'px'; el.style.setProperty('--dl', (first ? 0 : rank * 28) + 'ms');
      const why = el.querySelector('.why'); if (why) { why.textContent = c.why || (c.type === 'look' ? people[c.personId].label : '새로 나온 옷'); why.classList.toggle('plain', !c.why); }
      if (first && !RM) el.animate([{transform: `translate(${x}px,${y + 60}px) scale(.9)`, opacity: 0}, {transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1}], {duration: 700, delay: rank * 70, easing: 'cubic-bezier(.34,1.4,.64,1)', fill: 'backwards'});
      el.style.transform = `translate(${x}px,${y}px)`;
      cols[col] += h + gap;
    });
    feed.style.height = Math.max(...cols) + 'px';
  }
  function estack(ids) {
    return `<span class="estack" aria-hidden="true">${ids.slice(0, 3).map((id, i) => `<span class="photo" style="left:${i * 14}px;z-index:${3 - i}">${visual(W.item(id))}</span>`).join('')}</span>`;
  }
  function lookEntry(l) {
    const ids = Object.values(l.slots || {}).filter(id => id && W.item(id)); if (!ids.length) return '';
    const its = ids.map(id => W.item(id)), held = new Set(l.held || []);
    const buy = its.filter(i => !owned(i) && !i.sold && !held.has(i.id)), later = its.filter(i => !owned(i) && !i.sold && held.has(i.id)), sold = its.filter(i => i.sold && !owned(i)), mine = its.filter(i => owned(i));
    const origin = people[l.personId];
    const text = l.decidedAt
      ? [buy.length ? `살 옷 ${buy.length}개는 판매처로 보냈어요` : '', later.length ? `나중에 · ${later.map(i => i.kind || i.name).join(', ')}` : '', mine.length ? `내 옷 ${mine.length}벌로 대신했어요` : '', sold.length ? '품절된 옷은 원래 LOOK과 기록 그대로예요' : ''].filter(Boolean).join(' · ')
      : `${origin ? origin.label + '에게서 가져왔어요' : '직접 담았어요'} · 아직 정하지 않았어요`;
    return `<button type="button" class="entry" data-act="openLookRec" data-id="${l.id}">${estack(ids)}<div><small>${fmtDate(l.decidedAt || l.savedAt)}${l.decidedAt ? ', 정함' : ', 가져옴'}</small><b>${esc(l.name || '내 갈피')}</b><span>${esc(text)}</span></div></button>`;
  }
  function saveEntry(e) {
    const it = W.item(e.id); if (!it || owned(it)) return '';
    return `<button type="button" class="entry" data-act="product" data-id="${e.id}">${estack([e.id])}<div><small>${fmtDate(e.savedAt)}, 찜</small><b>${esc(it.name)}</b><span>${esc([e.reason, e.note].filter(Boolean).join(' · ') || '찜해 뒀어요')}${it.sold ? ' · 품절이에요' : ''}</span></div></button>`;
  }
  /* 옷장: 애플 메모 같은 두 줄 카드. 필터는 오른쪽 위 동그라미 하나. */
  const BRANDS = ['어나더데이', '마르디 스튜디오', '로우클래식', '무드온', '플랫서울', '데이브레이크', '오브제라운지', '노트앤코'];
  const brandOf = it => it.brand || BRANDS[hash(it.id) % BRANDS.length]; /* 시연용 브랜드명: 상품 데이터에 brand가 생기면 그 값을 쓴다 */
  /* 칸 이름표: 색상종류_가격(만원), 예: charcoaldenim_6.7 */
  const EN_COLOR = {블랙: 'black', 화이트: 'white', 아이보리: 'ivory', 차콜: 'charcoal', 블루: 'blue', 네이비: 'navy', 브라운: 'brown', 그레이: 'gray', 베이지: 'beige', 크림: 'cream'};
  const EN_KIND = {니트: 'knit', 데님: 'denim', 슬랙스: 'slacks', 셔츠: 'shirt', 재킷: 'blazer', 후디: 'hoodie', 스커트: 'skirt', 로퍼: 'loafers', 부츠: 'boots', 스니커즈: 'sneakers', 플랫: 'flats', 숄더백: 'shoulderbag', 토트백: 'tote', 크로스백: 'crossbody'};
  const fileName = (it, mine) => `${EN_COLOR[it.color] || ''}${EN_KIND[it.kind] || it.slot}${mine ? '' : '_' + (it.sold ? 'soldout' : ((offersOf(it)[0] || it).price / 10000).toFixed(1).replace(/\.0$/, ''))}`;
  const CLOSET_KEY = 'otgalpi.v3.closetName', closetName = () => store.raw(CLOSET_KEY) || '소현의 옷장';
  const AV_USER = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800" fill="none" stroke="currentColor" stroke-width="1.900"/><path d="M4.500 20c.9-3.600 3.800-5.500 7.500-5.500s6.600 1.900 7.500 5.500" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>';
  const dotIcon = (rows, cls = '', uniform = false) => { const w = rows[0].length, h = rows.length, g = 2.4, dots = []; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== 'X' && ch !== 'o') return; const rad = uniform ? 1.02 : 1.05 - 0.55 * (x / (w - 1)); dots.push(`<circle cx="${(x * g + 1.4).toFixed(1)}" cy="${(y * g + 1.4).toFixed(1)}" r="${rad.toFixed(2)}"${ch === 'o' ? ' opacity=".38"' : ''}/>`); })); return `<svg class="dot-ic ${cls}" viewBox="0 0 ${(w * g).toFixed(1)} ${(h * g).toFixed(1)}" aria-hidden="true" fill="currentColor">${dots.join('')}</svg>`; };
  const DOT_DUSTER = [
    '.....o.........oXo',
    '...o..o..o.....XXX',
    '..o.ooooo.o...oXXX',
    'o.ooooooooo.o.oXXo',
    '.ooooooooooo....X.',
    'oooXXXXXXXooo..X..',
    '.ooXXXoXXXoo..X...',
    'ooooooooooooXX....',
    '.ooooXoXoooo......',
    'ooooooXoooooo.....',
    '.ooooooooooo......',
    '..ooooooooo.......',
    '...o..o..o........',
    '....XX.XX.........'
  ];
  const TIDY_SNOOZE_KEY = 'otgalpi.v3.tidySnooze';
  const AVATAR_KEY = 'otgalpi.v3.closetAvatar', closetAvatar = () => store.raw(AVATAR_KEY) || '';
  const avatarBtn = (inner, cls = '') => `<label class="av av-edit${cls}" aria-label="프로필 사진 바꾸기">${inner}<input type="file" accept="image/*" hidden data-change="avatarPick"></label>`;
  const OUTER_KINDS = ['재킷', '후디', '코트', '가디건', '점퍼'];
  const catOf = it => it.slot === 'top' ? (OUTER_KINDS.some(k => String(it.kind || '').includes(k)) ? 'outer' : 'top') : it.slot === 'bottom' ? 'bottom' : 'acc';
  const CATS = [['', '전체'], ['outer', '아우터'], ['top', '상의'], ['bottom', '하의'], ['acc', '잡화']];
  function wardrobeHtml(items) {
    const IC_FILTER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14M7.500 12h9M10 16h4" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>';
    const IC_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const capOn = budget.only && budget.amount > 0, wishAll = state.look.map(e => ({e, it: W.item(e.id)})).filter(x => x.it && !owned(x.it)), wish = wishAll.filter(x => !capOn || x.it.price <= budget.amount).sort((x, y) => (y.e.savedAt || 0) - (x.e.savedAt || 0));
    const fSel = state.wFolder || '', cat = '', wv = state.wView === 'fits' ? 'fits' : state.wView === 'mine' ? 'mine' : (state.wView === 'wish' || fSel) ? 'wish' : 'all', cols = state.wCols || 2, sel = state.wSelMode, picked = state.wSel || [], cnt = {}; wishAll.forEach(x => { const k = folderEm(x.e) || '—'; cnt[k] = (cnt[k] || 0) + 1; });
    const wishF = (wv === 'wish' && fSel) ? wish.filter(x => (fSel === '—' ? !folderEm(x.e) : folderEm(x.e) === fSel)) : wish;
    const mine = items.map(it => ({it, mine: true, e: null}));
    mine.forEach(x => { const k = mineEm(x.it.id) || '—'; cnt[k] = (cnt[k] || 0) + 1; });
    const mineF = fSel ? mine.filter(x => (fSel === '—' ? !mineEm(x.it.id) : mineEm(x.it.id) === fSel)) : [];
    let list = wv === 'mine' ? mine : wv === 'wish' ? [...mineF, ...wishF.map(x => ({...x, mine: false}))] : [...mine, ...wish.map(x => ({...x, mine: false}))];
    if (cat) list = list.filter(x => catOf(x.it) === cat);
    const on = (t, v, act, key) => `<button type="button" role="menuitemradio" aria-checked="${t}" data-act="${act}" data-v="${v}"><span>${key}</span>${t ? IC_CHECK : ''}</button>`;
    const menu = state.wMenu ? `<button type="button" class="wn-scrim" data-act="wMenu" aria-label="닫기"></button><div class="wn-menu" role="menu"><p>보기</p>${[['all', '전체'], ['mine', '내 옷'], ['wish', '찜']].map(([v, l]) => on(wv === v, v, 'wView', l)).join('')}<p>종류</p>${CATS.map(([v, l]) => on(cat === v, v, 'wCat', l)).join('')}<p>크기</p>${[[2, '크게'], [3, '보통'], [4, '작게']].map(([v, l]) => on(cols === v, v, 'wCols', l)).join('')}${wv === 'wish' && wishAll.length ? `<p>폴더</p>${on(!fSel, '', 'wFolder', '전체')}${EMOJI.filter(([em]) => cnt[em]).map(([em]) => on(fSel === em, em, 'wFolder', fname(em))).join('')}${cnt['—'] ? on(fSel === '—', '—', 'wFolder', '미분류') : ''}` : ''}</div>` : '';
    const filtered = wv !== 'all' || cat || (wv === 'wish' && fSel);
    const cell = (x, i) => { const it = x.it, k = picked.indexOf(it.id), fl = !x.mine && folderEm(x.e) ? fname(folderEm(x.e)) : '';
      return `<button type="button" class="gc pre${it.sold ? ' is-sold' : ''}${k >= 0 ? ' sel' : ''}" style="--i:${i % 12};--r:${[-1.6, 1.2, -0.8, 1.8, -1.2, 0.7][hash(it.id) % 6]}deg;--dy:${[0, 14, 6, 20, 2, 10][hash(it.id + 'y') % 6]}px" data-act="${sel ? 'wPick' : 'product'}" data-id="${it.id}" aria-label="${esc(it.name)}${it.sold ? ' (품절)' : ''}"><span class="gc-ph">${cutImg(it)}</span><span class="gc-n"><span class="gc-f">${esc(fileName(it, x.mine))}</span></span>${it.sold ? '<i class="gc-so">품절</i>' : ''}${sel ? `<i class="gc-ck" aria-hidden="true">${k >= 0 ? k + 1 : ''}</i>` : ''}</button>`; };
    const IC_BROOM = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="m21.640 3.640-1.280-1.280a1.210 1.210 0 0 0-1.720 0L2.360 18.640a1.210 1.210 0 0 0 0 1.720l1.280 1.280a1.200 1.200 0 0 0 1.720 0L21.640 5.360a1.200 1.200 0 0 0 0-1.720"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/></g></svg>';
    const dock = sel ? `<div class="wn-fab mid" id="wn-dock"><button type="button" class="wn-pill dark" data-act="wSelMix">${svg('shuffle')}<span>${picked.length ? `${picked.length}벌로 코디하기` : '알아서 코디하기'}</span></button></div>`
      : `<div class="wn-fab" id="wn-dock"><button type="button" class="wn-round" data-act="go" data-view="archive" aria-label="지난 기록"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 12a8.500 8.500 0 1 0 2.600-6.100M3.500 4.500v4h4M12 7.500V12l3 2" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`;
    const chips = ['살', '코디'].length && EMOJI.some(([em]) => cnt[em]) ? `<div class="fx-chips" role="group" aria-label="내 폴더">${EMOJI.filter(([em]) => cnt[em]).map(([em]) => `<button type="button" class="fx-c${fSel === em ? ' on' : ''}" data-act="wFolder" data-v="${fSel === em ? '' : em}" data-em="${em}" aria-pressed="${fSel === em}"><b>${folderGlyph(em)}</b><span class="fx-cn">${fname(em)}</span><small>${cnt[em]}</small></button>`).join('')}${cnt['—'] ? `<button type="button" class="fx-c${fSel === '—' ? ' on' : ''}" data-act="wFolder" data-v="${fSel === '—' ? '' : '—'}"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3v3.500c0 1.600 1 2.700 2.400 3.600L12 11l1.600-.9C15 9.200 16 8.100 16 6.500V3M8 21v-3.500c0-1.600 1-2.700 2.400-3.600L12 13l1.600.9C15 14.800 16 15.900 16 17.500V21" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg></b><span>미분류</span><small>${cnt['—']}</small></button>` : ''}</div>` : '';
    const fold = (v, label, n) => `<button type="button" class="fx-f${wv === v ? ' on' : ''}" data-act="wView" data-v="${v}" aria-pressed="${wv === v}"><svg viewBox="0 0 64 52" aria-hidden="true"><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc4f5"/><stop offset="1" stop-color="#6a9fe6"/></linearGradient></defs><path d="M4 9a5 5 0 0 1 5-5h14l6 6h26a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#86b2ee"/><path d="M4 18a5 5 0 0 1 5-5h46a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="url(#fg)"/></svg><span>${label}</span><small>${n}</small></button>`;
    return `<section class="wardrobe ph" aria-label="옷장">${(() => { const last = ootdList()[0], nWish = wishAll.length, nm = 128 + (hash(closetName()) % 200); return `<header class="uhead wm-head"><button type="button" class="wardrobe-compose" data-act="ootdOpen" aria-label="내 코디 등록">${svg('plus')}</button>${avatarBtn(closetAvatar() ? `<img src="${closetAvatar()}" alt="">` : last ? `<img src="${last.img}" alt="">` : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800" fill="none" stroke="currentColor" stroke-width="1.900"/><path d="M4.500 20c.9-3.600 3.800-5.500 7.500-5.500s6.600 1.900 7.500 5.500" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>')}<div><h1><button type="button" class="wm-name" data-act="nameEdit" aria-label="옷장 이름 바꾸기"><span>${esc(closetName())}</span></button></h1><p class="pf-st"><b>${nm}</b>팔로워<b>${nWish}</b>찜<b>${W.savedOutfits().length}</b>코디</p><button type="button" class="wm-edit" data-act="editProfile">내 정보 수정</button></div><button type="button" class="wm-share wm-pick${sel ? ' on' : ''}" data-act="wSelect" aria-label="${sel ? '코디하기 취소' : '코디하기'}" aria-pressed="${sel ? 'true' : 'false'}">${sel ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500a2 2 0 1 0-2-2M12 6.500v2L3.500 15a1.500 1.500 0 0 0 .9 2.700h15.200a1.500 1.500 0 0 0 .9-2.700L12 8.500" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>'}<small>${sel ? '취소' : '코디하기'}</small></button></header>`; })()}<div class="fx-win">
      <div class="fx-body"><aside class="fx-side">${fold('all', '전체', mine.length + wish.length)}${fold('mine', '내 옷', mine.length)}${fold('wish', '찜', wish.length)}${fold('fits', '코디', W.savedOutfits().length)}</aside>
      <div class="fx-main">${(() => { const n = sel || wv === 'fits' || !wishAll.length || state.tidyHidden ? 0 : tidyPlan().why.size; if (!n) return ''; const seen = state.tidyShown ? ' seen' : ''; state.tidyShown = true; return `<button type="button" class="fx-tidy${seen}" data-act="tidyOpen" aria-label="찜 정리 제안 ${n}개 보기, 먼털이 등장">${dotIcon(DOT_DUSTER, 'duster', true)}<span class="bub">먼털이 등장...!</span></button><button type="button" class="fx-tidy-x" data-act="tidyHide" aria-label="먼털이 잠깐 치우기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button>`; })()}${chips}${wv === 'fits' ? `<div class="fx-grid fo-grid" id="ph-grid" data-cols="2" style="--c:2">${(() => { const os = W.savedOutfits(); return os.length ? os.map((o, i) => { const its2 = W.slots.map(sl => W.item(o.slots[sl.id])).filter(Boolean), buy = its2.filter(x => !owned(x) && !x.sold).reduce((t, x) => t + ((offersOf(x)[0] || x).price), 0); return `<button type="button" class="fo" data-act="fitOpen" data-i="${i}" aria-label="${esc(o.name)} 열기"><span class="fo-ph">${its2.slice(0, 4).map(x => `<span>${cutImg(x)}</span>`).join('')}</span><span class="fo-n"><b>${esc(o.name)}</b><small>${buy ? won(buy) : '전부 내 옷'}</small></span></button>`; }).join('') : '<p class="wempty">저장한 코디가 없어요</p>'; })()}</div>` : `<div class="fx-grid${sel ? ' selecting' : ''}" id="ph-grid" data-cols="${cols}" style="--c:${cols}">${list.length ? list.map(cell).join('') : '<p class="wempty">보여 줄 옷이 없어요</p>'}</div>`}</div></div>
      <div class="fx-foot">${wv === 'fits' ? `${W.savedOutfits().length}개 코디` : `${list.length}개 항목${wv === 'wish' ? '' : `, 찜 ${wish.length}`}`}</div></div>${dock}</section>`;
  }
  /* 옷장 첫 화면: 위는 내가 찜한 옷 사진 캐러셀(문구 배너), 아래는 대표 폴더 3개 */
  const PLACES = ['성수동', '한남동', '연남동', '북촌', '망원동', '서촌'];
  function bannerOf(it, e) {
    const k = it.kind || '옷', verb = it.slot === 'shoes' ? '신고' : it.slot === 'bag' ? '들고' : '입고', place = PLACES[hash(it.id) % PLACES.length];
    return e ? `찜한 ${k} ${verb} ${place} 가볼까요?` : `오늘은 내 ${k} ${verb} ${place} 가볼까요?`;
  }
  /* 내가 올린 OOTD (사진은 작게 줄여 브라우저에 저장) */
  const OOTD_KEY = 'otgalpi.v3.ootds', ootdList = () => { const v = store.get(OOTD_KEY); return Array.isArray(v) ? v : []; };
  const previewOotd = () => { const now = new Date(); return {id: 'preview-ootd', img: 'assets/daily/clean.jpg', items: [], y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate()}; };
  const diaryOotd = id => ootdList().find(o => o.id === id) || (id === 'preview-ootd' ? previewOotd() : null);
  function diaryAdvice(o) {
    const items = (o.items || []).map(id => W.item(id)).filter(Boolean), names = items.map(i => i.kind || i.name);
    if (!items.length) return '사진 속 룩의 균형이 좋아요. 다음에 입을 때도 이 분위기를 참고해 봐요.';
    const top = items.find(i => i.slot === 'top'), bottom = items.find(i => i.slot === 'bottom');
    if (top?.kind === '재킷' && bottom?.kind === '데님') return '어두운 재킷에 와이드 데님을 더해 편안하게 입었어요. 가방과 신발도 톤을 맞춰 봐요.';
    if (top?.kind === '티셔츠' && bottom?.kind === '데님') return '흰 티와 데님의 담백한 조합이에요. 밝은 스니커즈로 가볍게 이어가 봐요.';
    const hasBag = items.some(i => i.slot === 'bag'), hasShoes = items.some(i => i.slot === 'shoes');
    if (!hasBag) return `${names.slice(0, 2).join('과 ')} 조합이 깔끔해요. 작은 가방 하나를 더하면 룩의 중심이 잡혀요.`;
    if (!hasShoes) return `${names.slice(0, 2).join('과 ')}의 톤이 잘 이어져요. 신발은 밝은 톤으로 가볍게 마무리해 봐요.`;
    return `${names.slice(0, 2).join('과 ')}의 결이 잘 맞아요. 포인트는 하나만 남기면 더 또렷해 보여요.`;
  }
  function diaryPicks(o) {
    const chosen = new Set(o.items || []), slots = new Set((o.items || []).map(id => W.item(id)?.slot).filter(Boolean));
    const wanted = W.slots.map(s => s.id).filter(s => !slots.has(s));
    const pool = [...W.owned().map(id => W.item(id)), ...W.catalog].filter(i => i && !chosen.has(i.id) && !i.sold);
    const top = (o.items || []).map(id => W.item(id)).find(i => i?.slot === 'top');
    const preferred = top?.kind === '재킷' ? {shoes:'loafers',bag:'crossbody-2'} : top?.kind === '티셔츠' ? {shoes:'sneakers-2',bag:'tote-3'} : {};
    return wanted.map(slot => pool.find(i => i.id === preferred[slot]) || pool.find(i => i.slot === slot)).filter(Boolean).slice(0, 2);
  }
  function diaryStickerNote(o) {
    const picks = diaryPicks(o), names = picks.map(it => it.kind || it.name);
    if (names.length > 1) return `${names[0]} + ${names[1]}\n같이 매치해 봐요`;
    if (names.length) return `${names[0]}${jong(names[0]) ? '을' : '를'} 더하면\n잘 어울려요`;
    return '';
  }
  function wardrobeHome(items) {
    const wish = state.look.map(e => ({e, it: W.item(e.id)})).filter(x => x.it && !owned(x.it)).sort((x, y) => (y.e.savedAt || 0) - (x.e.savedAt || 0)).slice(0, 8), pool = wish.length ? wish : items.slice(0, 6).map(it => ({e: null, it}));
    const nWish = state.look.filter(e => { const it = W.item(e.id); return it && !owned(it); }).length, nFits = W.savedOutfits().length, g = profile.gender === 'm' ? 'm' : 'f', last = ootdList()[0];
    const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, S = 'fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"';
    const IC = {clock: ic(`<path d="M3.500 12a8.500 8.500 0 1 0 2.600-6.100M3.500 4.500v4h4M12 7.500V12l3 2" ${S}/>`), share: ic(`<path d="M12 15V3.500M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a1 1 0 0 0-1-1h-1" ${S}/>`), user: ic(`<circle cx="12" cy="8.500" r="3.800" ${S}/><path d="M4.500 20c.9-3.600 3.800-5.500 7.500-5.500s6.600 1.900 7.500 5.500" ${S}/>`), cam: ic(`<path d="M4 8.500A2.500 2.500 0 0 1 6.500 6H8l1.200-1.800A1 1 0 0 1 10 4h4a1 1 0 0 1 .8.200L16 6h1.500A2.500 2.500 0 0 1 20 8.500v8A2.500 2.500 0 0 1 17.500 19h-11A2.500 2.500 0 0 1 4 16.500z" ${S}/><circle cx="12" cy="12.500" r="3.200" ${S}/>`), all: ic(`<rect x="4" y="4" width="7" height="7" rx="2" ${S}/><rect x="13" y="4" width="7" height="7" rx="2" ${S}/><rect x="4" y="13" width="7" height="7" rx="2" ${S}/><rect x="13" y="13" width="7" height="7" rx="2" ${S}/>`), mark: ic(`<path d="M6 3.500h12a1 1 0 0 1 1 1V20l-7-4.500L5 20V4.500a1 1 0 0 1 1-1z" ${S}/>`), hang: ic(`<path d="M12 7.500a2 2 0 1 0-2-2M12 7.500v2.200l8 5.300a1.200 1.200 0 0 1-.7 2.200H4.700A1.200 1.200 0 0 1 4 15l8-5.300" ${S}/>`)};
    const mineAll = DAILY_POOL.filter(p => (g === 'm') === p.n.startsWith('m-')), wantC = pool[0] ? ({청순힙: 'clean', 클래식: 'office', 빈티지: 'vintage', 미니멀: 'minimal', 캐주얼: 'senior'}[pool[0].it.style] || 'clean') : 'clean', ordAll = [...mineAll.filter(p => p.core === wantC), ...mineAll.filter(p => p.core !== wantC)], photoOf = (it, i) => `assets/daily/${ordAll[i % ordAll.length].n}.jpg`;
    const cards = pool.slice(0, 3).map(({e, it}, i) => ({e, it, img: photoOf(it, i)})), extra = pool[3] || pool[0], tile0 = `<button type="button" class="pf-th" data-act="product" data-id="${extra.it.id}" aria-label="${esc(extra.it.name)}"><img src="${photoOf(extra.it, 3)}" alt="" draggable="false"></button>`, tile1 = last ? `<button type="button" class="pf-th mine" data-act="go" data-view="archive" aria-label="내 OOTD"><img src="${last.img}" alt="" draggable="false"><i>내 OOTD</i></button>` : `<button type="button" class="pf-th add" data-act="ootdOpen" aria-label="내 OOTD 올리기"><img src="${photoOf(extra.it, 4)}" alt="" draggable="false"><i>${IC.cam}내 OOTD 올리기</i></button>`;
    const mine = ootdList(), nm = `${128 + (hash(closetName()) % 200)}`;
    return `<section class="wardrobe wh-me ucl" aria-label="옷장">
      <header class="uhead">${avatarBtn(closetAvatar() ? `<img src="${closetAvatar()}" alt="">` : last ? `<img src="${last.img}" alt="">` : IC.user)}<div><h1><button type="button" class="fx-title pf-name" data-act="nameEdit" aria-label="옷장 이름 바꾸기"><span>${esc(closetName())}</span></button></h1><p class="pf-st"><b>${nm}</b>팔로워<b>${nWish}</b>찜<b>${nFits}</b>코디</p></div>
        <span class="wm-ic"><button type="button" data-act="lkShare" aria-label="공유">${IC.share}</button><button type="button" data-act="editProfile" aria-label="내 정보">${IC.user}</button></span></header>
      <div class="pcseg wm-seg"><button type="button" data-act="wOpen" data-v="all">${IC.all}전체</button><button type="button" data-act="wOpen" data-v="wish">${IC.mark}찜</button><button type="button" data-act="wOpen" data-v="fits">${IC.hang}코디</button><button type="button" data-act="go" data-view="archive">${IC.clock}기록</button></div>
      <div class="section"><h3>옷장</h3><span>${items.length}</span></div>
      <div class="mason">${items.map(it => `<button type="button" class="mi" data-act="product" data-id="${it.id}"><span class="photo">${visual(it)}</span><b>${esc(it.name)}</b></button>`).join('')}</div>
      <div class="section"><h3>OOTD</h3><span>${mine.length}</span></div>
      ${mine.length ? `<div class="look-grid">${mine.map(o => `<button type="button" class="lk" data-act="go" data-view="archive" aria-label="내 OOTD"><span class="photo"><img src="${o.img}" alt="" draggable="false"></span></button>`).join('')}</div>` : `<p class="wm-empty">아직 올린 OOTD가 없어요. 오른쪽 아래 +로 올려 봐요.</p>`}
      <button type="button" class="wm-fab" data-act="ootdOpen" aria-label="OOTD 올리기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></section>`;
  }
  /* 담아 둔 옷을 내 옷과 어떻게 입을지: 보완되는 칸의 내 옷 중 잘 어울리는 것 */
  const NEUTRAL = ['블랙', '화이트', '아이보리', '그레이', '차콜', '네이비', '베이지', '크림', '브라운'];
  function pairFor(it) {
    const want = {top: ['bottom', 'shoes'], bottom: ['top', 'shoes'], shoes: ['top', 'bottom'], bag: ['top', 'bottom']}[it.slot] || ['top', 'bottom'];
    const mine = W.owned().map(id => W.item(id)).filter(Boolean);
    return want.map(sl => mine.filter(m => m.slot === sl).map(m => ({m, v: (NEUTRAL.includes(m.color) ? 2 : 0) + (m.color === it.color ? 1 : 0) + (toneFit(m) === true ? 1 : 0)})).sort((x, y) => y.v - x.v)[0]?.m).filter(Boolean);
  }
  function detailPairFor(it) {
    const preferred = it.slot === 'bottom' ? ['top', 'bag'] : null;
    if (!preferred) return pairFor(it);
    const mine = W.owned().map(id => W.item(id)).filter(Boolean);
    return preferred.map(slot => mine.filter(m => m.slot === slot).sort((a, b) =>
      Number(b.style === it.style) - Number(a.style === it.style) || Number(NEUTRAL.includes(b.color)) - Number(NEUTRAL.includes(a.color))
    )[0]).filter(Boolean);
  }
  /* 살까 말까 계산: 옷마다 결론 종류(kind)와 이유 칩 */
  function holdRows() {
    return state.look.map(e => ({e, it: W.item(e.id)})).filter(x => x.it && !owned(x.it)).map(({e, it}) => {
      const chips = []; let kind = 'fresh', drop = 0;
      if (it.sold) { chips.push(['bad', '품절이에요']); kind = 'sold'; }
      else if (hash(it.id) % 3 === 0) { drop = Math.round(it.price * .08 / 100) * 100; chips.push(['good', `${won(drop)} 내려갔어요`]); kind = 'drop'; }
      if (!it.sold && W.similar(it.id).length) { chips.push(['warn', '내 옷장에 비슷한 옷이 있어요']); if (kind === 'fresh') kind = 'dup'; }
      if (toneFit(it) === false) { chips.push(['warn', '내 퍼스널 컬러와 안 맞아요']); if (kind === 'fresh') kind = 'tone'; }
      if (kind === 'fresh' && !it.sold && pairFor(it).length) kind = 'pair';
      const em = folderEm(e);
      return {e, it, chips, em, kind, drop};
    });
  }
  /* 아무 생각 없이 도움받기: 오늘 확인할 옷 한 벌, 결론을 먼저 말하고 버튼 둘 중 하나만 누르면 끝 */
  /* 오늘 확인할 옷: 숙제 카드가 아니라, 밑에서 스윽 올라오는 알림. 밀어서 치우면 오늘은 다시 안 나온다. */
  const ASK_ORDER = {sold: 0, drop: 1, dup: 2, tone: 3, pair: 4}, ASK_SNOOZE = 'otgalpi.v3.askSnooze';
  const askToday = () => new Date().toISOString().slice(0, 10);
  const askTodo = () => holdRows().filter(r => ASK_ORDER[r.kind] !== undefined).filter(r => !r.e.reviewedAt || Date.now() - r.e.reviewedAt > 7 * 864e5).sort((x, y) => ASK_ORDER[x.kind] - ASK_ORDER[y.kind]);
  function askSay(r) {
    const it = r.it, sim = W.similar(it.id)[0], simName = sim && W.item(sim) ? W.item(sim).name : '';
    return {
      sold: ['📦', '이 옷, 품절됐어요', '비슷한 옷을 찾아드릴까요?', ['similar', '비슷한 옷 보기'], ['remove', '빼기']],
      drop: ['💸', '가격이 내려갔어요', `${won(it.price)}에서 ${won(r.drop)} 내려갔어요`, ['buy', '보러 가기'], ['later', '나중에']],
      dup: ['👯', '쌍둥이 옷이 이미 있어요', `${simName ? `‘${simName}’과` : '내 옷장의 옷과'} 겹쳐요`, ['remove', '빼기'], ['keep', '그래도 둘게요']],
      pair: ['🧩', '내 옷이랑 찰떡이에요', `내 ${pairFor(it).map(m => m.name.replace(/^내 /, '')).join(', ')}와(과) 같이 입어 보세요`, ['pair', '코디 보기'], ['later', '다음에']],
      tone: ['🎨', '한 톤 튀는 색이에요', `${profile.personalColor || '내 톤'}엔 ${it.color || '이 색'}${eun(it.color || '색')} 조금 튀어요`, ['remove', '빼기'], ['keep', '그래도 둘게요']]
    }[r.kind];
  }
  function showAsk(force) {
    $('ask-n')?.remove();
    if (state.route.view !== 'my' || state.myTab !== 'stash' || state.sheets.length) return;
    if (!force && (state.askOff || store.raw(ASK_SNOOZE) === askToday())) return;
    state.askOff = false;
    const el = document.createElement('aside'); el.id = 'ask-n'; el.className = 'ask-n'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', '일주일 OOTD');
    el.innerHTML = `<div class="an-top"><span class="an-ic">옷</span><b>somewear</b><small>지금</small><button type="button" class="an-x" data-act="askClose" aria-label="알림 치우기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg></button></div>
      <button type="button" class="an-body" data-act="weekOpen"><span class="an-tx"><b>일주일 OOTD 올리기</b><small>내 추구미를 분석해 드려요</small></span></button>
      <div class="an-acts"><button type="button" class="an-a pri" data-act="weekOpen">올리기</button><button type="button" class="an-a" data-act="askClose">나중에</button></div>`;
    appEl.appendChild(el);
    if (!RM) el.animate([{transform: 'translateY(150%) scale(.96)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 620, easing: 'cubic-bezier(.2,.9,.25,1.12)'});
    buzz(8);
    let d = null;
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; d = {x: e.clientX, y: e.clientY, dx: 0, dy: 0}; el.setPointerCapture?.(e.pointerId); });
    el.addEventListener('pointermove', e => { if (!d) return; d.dx = e.clientX - d.x; d.dy = e.clientY - d.y; el.style.transition = 'none'; el.style.transform = `translate(${d.dx}px, ${Math.max(0, d.dy)}px)`; el.style.opacity = String(Math.max(0.2, 1 - Math.max(Math.abs(d.dx) / 260, d.dy / 160))); });
    const end = () => { if (!d) return; const v = d; d = null; if (Math.abs(v.dx) > 70 || v.dy > 50) ACT.askClose(); else { el.style.transition = 'transform .35s cubic-bezier(.2,.9,.25,1.2), opacity .25s'; el.style.transform = ''; el.style.opacity = ''; } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  /* 옷장 카드: 창이 열리듯 나타나고, 꾹 누르면 떠오르며 메뉴가 뜬다 */
  let wnIO = null, wnLP = null;
  function mountWardrobeFx() {
    const car = $('wh-car'); if (car) { const mark = () => { const r = car.getBoundingClientRect(), mid = r.left + r.width / 2; let best = null, bd = 1e9; car.querySelectorAll('.wh-card').forEach(c => { const cr = c.getBoundingClientRect(), d = Math.abs(cr.left + cr.width / 2 - mid); if (d < bd) { bd = d; best = c; } }); car.querySelectorAll('.wh-card').forEach(c => c.classList.toggle('on', c === best)); const bub = $('wh-bub'); if (bub && best && best.dataset.msg && bub.textContent !== best.dataset.msg) bub.textContent = best.dataset.msg; const tg = $('wh-tag'); if (tg && best) tg.dataset.id = best.dataset.id; };
    if (car && !RM) { let hold = 0; ['pointerdown', 'touchstart', 'wheel'].forEach(t => car.addEventListener(t, () => { hold = Date.now() + 6000; }, {passive: true})); const tick = setInterval(() => { if (!car.isConnected) { clearInterval(tick); return; } if (Date.now() < hold || state.sheets.length) return; const n = car.querySelectorAll('.wh-card').length; if (n < 2) return; const cur = Math.round(car.scrollLeft / car.clientWidth); car.scrollTo({left: ((cur + 1) % n) * car.clientWidth, behavior: 'smooth'}); }, 3400); } car.addEventListener('scroll', () => requestAnimationFrame(mark), {passive: true}); mark(); }
    const cards = [...viewEl.querySelectorAll('.gc.pre')]; wnIO?.disconnect();
    if (RM || !('IntersectionObserver' in window)) { cards.forEach(c => c.classList.replace('pre', 'in')); return; }
    wnIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.replace('pre', 'in'); wnIO.unobserve(e.target); } }), {root: viewEl, threshold: 0.12});
    cards.forEach(c => wnIO.observe(c)); setTimeout(() => cards.forEach(c => c.classList.contains('pre') && c.classList.replace('pre', 'in')), 2200);
  }
  function wnPopClose() { closeEmoji(); $('wn-pop')?.remove(); $('wn-pop-s')?.remove(); viewEl.querySelectorAll('.gc.lift').forEach(c => c.classList.remove('lift')); }
  function wnPop(card) {
    wnPopClose(); const id = card.dataset.id, it = W.item(id); if (!it) return;
    card.classList.add('lift'); buzz(14);
    const ar = appEl.getBoundingClientRect(), cr = card.getBoundingClientRect(), wished = !owned(it);
    const sc = document.createElement('button'); sc.id = 'wn-pop-s'; sc.className = 'wn-scrim'; sc.dataset.act = 'popClose'; sc.setAttribute('aria-label', '닫기');
    const el = document.createElement('div'); el.id = 'wn-pop'; el.className = 'wn-pop'; el.setAttribute('role', 'menu');
    el.style.left = Math.min(Math.max(cr.left - ar.left + cr.width / 2 - 100, 12), ar.width - 212) + 'px'; el.style.top = Math.min(cr.top - ar.top + cr.height * 0.45, ar.height - 190) + 'px';
    el.innerHTML = `<button type="button" data-act="popMix" data-id="${id}">이 옷으로 코디하기</button><button type="button" data-act="popOpen" data-id="${id}">상품 보기</button>${wished ? `<button type="button" class="red" data-act="popRemove" data-id="${id}">정리에서 빼기</button>` : ''}`;
    appEl.appendChild(sc); appEl.appendChild(el);
    lastTap = {x: cr.left + cr.width / 2, y: cr.top}; quickSave(id);
  }
  viewEl.addEventListener('pointerdown', e => {
    const c = e.target.closest('.gc'); if (!c || state.wSelMode) return; clearTimeout(wnLP); const sx = e.clientX, sy = e.clientY;
    const stop = ev => { if (ev.type === 'pointermove' && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 10) return; clearTimeout(wnLP); ['pointerup', 'pointercancel', 'pointermove'].forEach(t => viewEl.removeEventListener(t, stop)); };
    ['pointerup', 'pointercancel', 'pointermove'].forEach(t => viewEl.addEventListener(t, stop));
    wnLP = setTimeout(() => { c.dataset.lp = '1'; wnPop(c); }, 480);
  });
  viewEl.addEventListener('click', e => { const c = e.target.closest('.gc'); if (c && c.dataset.lp) { delete c.dataset.lp; e.preventDefault(); e.stopPropagation(); } }, true);
  viewEl.addEventListener('contextmenu', e => { if (e.target.closest('.gc')) e.preventDefault(); });
  /* 두 손가락으로 모으고 벌려서 격자 크기 바꾸기 */
  (() => {
    let d0 = 0, did = false; const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const setCols = n => { const g = $('ph-grid'); if (!g || n === (state.wCols || 2)) return; state.wCols = n; g.dataset.cols = n; g.style.setProperty('--c', n); buzz(6); };
    viewEl.addEventListener('touchstart', e => { if (e.touches.length === 2 && $('ph-grid')) { d0 = dist(e.touches); did = false; } }, {passive: true});
    viewEl.addEventListener('touchmove', e => { if (e.touches.length !== 2 || !d0 || did) return; const r = dist(e.touches) / d0, c = state.wCols || 2; if (r > 1.28 && c > 2) { setCols(c - 1); did = true; } else if (r < 0.78 && c < 5) { setCols(c + 1); did = true; } }, {passive: true});
    viewEl.addEventListener('touchend', () => { d0 = 0; }, {passive: true});
    viewEl.addEventListener('wheel', e => { if (!e.ctrlKey || !$('ph-grid')) return; e.preventDefault(); const c = state.wCols || 2; setCols(e.deltaY < 0 ? Math.max(2, c - 1) : Math.min(5, c + 1)); }, {passive: false});
  })();
  /* 점으로 이루어진 지구본 아이콘(연한 회색, 계속 돈다) */
  const LAND = '000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000110000000000000000000000000000000000000000000|000000000000000000000001111111110000000000000000000000000000000000000000|000000000000000000000001111111110000000000000000000111111111111000000000|000111111111111111111000111111100000000111111111111111111111111111111110|000111111111111111111110011100000000011111111111111111111111111111111100|000000000111111111111111000000000001001111111111111111111111111111110000|000000000011111111111111100000000001011111111111111111111111111111100000|000000000001111111111111000000000001111111111111111111111111111110000000|000000000001111111111100000000000011000111111111111111111111111110000000|000000000000111111111000000000000010000001111111111111111111111100000000|000000000000011111110000000000000011111110111111111111111111100000000000|000000000000011110000000000000000111111111111111111111111111000000000000|000000000000001110000000000000000111111111101100001111111111000000000000|000000000000000011100000000000000111111111111100000110011100000000000000|000000000000000000000000000000000111111111111000000100011000000000000000|000000000000000000001111000000000011111111111100000000001000000000000000|000000000000000000001111100000000000001111111000000000001000000000000000|000000000000000000001111111000000000001111110000000000000000000000000000|000000000000000000001111111110000000001111110000000000000000000000000000|000000000000000000000111111110000000001111110000000000000000001110000000|000000000000000000000111111100000000001111110000000000000000111110000000|000000000000000000000011111000000000000111100000000000000001111111000000|000000000000000000000011110000000000000111100000000000000001111111100000|000000000000000000000111100000000000000111000000000000000001100111000000|000000000000000000000111000000000000000000000000000000000000000010000000|000000000000000000000110000000000000000000000000000000000000000000000000|000000000000000000000110000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000|000000000000000000000000000000000000000000000000000000000000000000000000'.split('|');
  const landAt = (latD, lonD) => { const r = Math.min(35, Math.max(0, Math.floor((90 - latD) / 5))), c = ((Math.floor((lonD + 180) / 5) % 72) + 72) % 72; return LAND[r][c] === '1'; };
  /* 픽셀 지구본: 화면을 성긴 격자로 나눠 칸마다 '땅이면 큰 점, 바다면 작은 점'. 돌 때마다 칸이 켜지고 꺼진다. */
  function spinGlobeIcon(cv) {
    if (!cv) return; const ctx = cv.getContext('2d'), S = cv.width, N = 15, cell = S / N, t0 = performance.now(), tilt = .36, ct = Math.cos(tilt), st = Math.sin(tilt);
    const draw = t => {
      ctx.clearRect(0, 0, S, S); const a = RM ? .6 : (t - t0) / 3000, ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = (i + .5) / N * 2 - 1, v = 1 - (j + .5) / N * 2, r2 = u * u + v * v; if (r2 > 1.02) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2)), y = v * ct + z * st, z1 = -v * st + z * ct, x = u * ca - z1 * sa, zz = u * sa + z1 * ca;
        const land = landAt(Math.asin(Math.max(-1, Math.min(1, y))) * 180 / Math.PI, Math.atan2(x, zz) * 180 / Math.PI);
        ctx.fillStyle = land ? 'rgba(120,127,145,1)' : 'rgba(150,157,172,.4)';
        ctx.beginPath(); ctx.arc((i + .5) * cell, (j + .5) * cell, cell * (land ? .26 + .2 * z : .08 + .06 * z), 0, 6.2832); ctx.fill();
      }
      if (!RM && cv.isConnected) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
  /* 서울 날씨(Open-Meteo, 키 없는 공개 API). 실패하면 'Seoul'만 보인다. */
  let WX_TEXT = 'Seoul';
  function loadWx() {
    try {
      fetch('https://api.open-meteo.com/v1/forecast?latitude=37.57&longitude=126.98&current=temperature_2m,weather_code').then(r => r.json()).then(j => {
        const c = j.current, k = c.weather_code, w = k === 0 ? '맑음' : k <= 3 ? '구름' : k <= 48 ? '안개' : k <= 67 ? '비' : k <= 77 ? '눈' : k <= 82 ? '소나기' : '뇌우';
        WX_TEXT = `Seoul, ${w} ${Math.round(c.temperature_2m)}°`; const el = $('wx'); if (el) el.textContent = WX_TEXT;
      }).catch(() => {});
    } catch (e) { /* 날씨는 없어도 된다 */ }
  }
  loadWx();

  /* 룩 지구본: 무드(허브)와 룩이 구 위에 놓이고, 굴리면 연결된 다른 룩으로 건너간다 */
  function globeData() {
    const g = profile.gender, otg = (window.OTG_LOOKS || []).filter(l => (g === 'f' || g === 'm') ? l.gender === g : true), nodes = [], edges = [];
    cores.forEach(c => nodes.push({k: 'core', id: 'c-' + c.id, core: c.id, label: c.name, cores: [c.id]}));
    otg.forEach(l => nodes.push({k: 'look', id: 'o-' + l.id + l.gender, core: l.id, label: l.title, sub: l.persona, src: l.photo.src, cores: [l.id]}));
    Object.keys(people).forEach(pid => W.outfits(pid).forEach((o, i) => nodes.push({k: 'fit', id: 'f-' + o.id, label: o.name, sub: people[pid].label, pid, i, o, cores: cores.filter(c => c.members.includes(pid)).map(c => c.id)})));
    const cn = nodes.filter(n => n.k === 'core'), cv = new Map(), N = cn.length, nrm = v => { const m = Math.hypot(...v) || 1; return v.map(x => x / m); };
    cn.forEach((n, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), ph = i * 2.399963; cv.set(n.core, [Math.cos(ph) * r, y, Math.sin(ph) * r]); n.v = cv.get(n.core); });
    nodes.filter(n => n.k !== 'core').forEach(n => {
      let b = [0, 0, 0]; n.cores.forEach(id => { const v = cv.get(id); if (v) b = [b[0] + v[0], b[1] + v[1], b[2] + v[2]]; }); b = nrm(b);
      const up = Math.abs(b[1]) > .9 ? [1, 0, 0] : [0, 1, 0], A = nrm([b[1] * up[2] - b[2] * up[1], b[2] * up[0] - b[0] * up[2], b[0] * up[1] - b[1] * up[0]]), B = [b[1] * A[2] - b[2] * A[1], b[2] * A[0] - b[0] * A[2], b[0] * A[1] - b[1] * A[0]];
      const a1 = (hash(n.id) % 100 / 100 - .5) * .75, a2 = (hash(n.id + 'b') % 100 / 100 - .5) * .75;
      n.v = nrm([b[0] + A[0] * a1 + B[0] * a2, b[1] + A[1] * a1 + B[1] * a2, b[2] + A[2] * a1 + B[2] * a2]);
      n.cores.forEach(id => edges.push([n.id, 'c-' + id]));
    });
    return {nodes, edges};
  }
  let globeStop = null;
  function closeGlobe() { if (globeStop) globeStop(); globeStop = null; $('globe')?.remove(); }
  function mountGlobe() {
    closeGlobe(); const {nodes, edges} = globeData(), byId = new Map(nodes.map(n => [n.id, n]));
    const el = document.createElement('div'); el.id = 'globe'; el.className = 'globe';
    el.innerHTML = `<button type="button" class="gl-x" data-act="globeClose" aria-label="지구본 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg></button><button type="button" class="gl-h" data-act="globeHist" aria-label="지난 기록"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 12a8.500 8.500 0 1 0 2.600-6.100M3.500 4.500v4h4M12 7.500V12l3 2" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg></button><p class="gl-t">Maps</p>
      <div class="gl-stage" id="gl-stage"><i class="gl-ball" id="gl-ball"></i><svg class="gl-lines" id="gl-lines">${edges.map(([a, b]) => `<line data-a="${a}" data-b="${b}"/>`).join('')}</svg>${nodes.map(n => n.k === 'core' ? `<button type="button" class="gn core" data-id="${n.id}"><span>${esc(n.label)}</span></button>` : `<button type="button" class="gn look" data-id="${n.id}" aria-label="${esc(n.label)}"><span class="gi">${n.k === 'look' ? `<img src="${n.src}" alt="" draggable="false">` : sceneImg(n.o.id)}</span></button>`).join('')}</div>
      <div class="gl-card" id="gl-card" hidden></div><p class="gl-hint" id="gl-hint">끌어서 굴리고, 눌러서 연결된 룩으로 건너가요</p>`;
    appEl.appendChild(el);
    if (!RM) el.animate([{opacity: 0, transform: 'scale(1.04)'}, {opacity: 1, transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.2,.9,.25,1)'});
    const stage = $('gl-stage'), nodeEls = new Map([...stage.querySelectorAll('.gn')].map(b => [b.dataset.id, b])), lines = [...stage.querySelectorAll('line')], ball = $('gl-ball');
    let yaw = 0.6, pitch = -0.25, vy = 0, vp = 0, drag = null, tween = null, sel = null, raf = 0, W0 = 0, H0 = 0;
    const size = () => { const r = stage.getBoundingClientRect(); W0 = r.width; H0 = r.height; }; size();
    const proj = n => { const [x, y, z] = n.v, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
    const frame = () => {
      const R = Math.min(W0, H0) * .4, cx = W0 / 2, cyy = H0 / 2, P = new Map();
      ball.style.cssText = `width:${R * 2}px;height:${R * 2}px;left:${cx - R}px;top:${cyy - R}px`;
      const nb = sel ? new Set([sel.id, ...edges.filter(([a, b]) => a === sel.id || b === sel.id).flat()]) : null;
      nodes.forEach(n => { const [x, y, z] = proj(n), t = (z + 1) / 2, e = nodeEls.get(n.id), on = !nb || nb.has(n.id); P.set(n.id, {x: cx + x * R, y: cyy + y * R, t});
        e.style.transform = `translate(${(cx + x * R).toFixed(1)}px, ${(cyy + y * R).toFixed(1)}px) translate(-50%, -50%) scale(${(.5 + .62 * t + (sel === n ? .25 : 0)).toFixed(3)})`; e.style.opacity = (on ? .3 + .7 * t : .12).toFixed(2); e.style.zIndex = Math.round(t * 100) + (sel === n ? 200 : 0); e.classList.toggle('sel', sel === n); });
      lines.forEach(l => { const a = P.get(l.dataset.a), b = P.get(l.dataset.b), hot = sel && (l.dataset.a === sel.id || l.dataset.b === sel.id); l.setAttribute('x1', a.x.toFixed(1)); l.setAttribute('y1', a.y.toFixed(1)); l.setAttribute('x2', b.x.toFixed(1)); l.setAttribute('y2', b.y.toFixed(1)); l.style.opacity = (hot ? .65 : sel ? .04 : .06 + .22 * Math.min(a.t, b.t)).toFixed(2); l.classList.toggle('hot', !!hot); });
    };
    const loop = () => {
      if (tween) { const p = Math.min(1, (performance.now() - tween.t0) / 650), e = 1 - Math.pow(1 - p, 3); yaw = tween.y0 + (tween.y1 - tween.y0) * e; pitch = tween.p0 + (tween.p1 - tween.p0) * e; if (p >= 1) tween = null; }
      else if (!drag) { yaw += vy; pitch = Math.max(-1.2, Math.min(1.2, pitch + vp)); vy *= .95; vp *= .95; if (Math.abs(vy) < 1e-4 && Math.abs(vp) < 1e-4 && !sel) vy = .0016; }
      frame(); raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); globeStop = () => cancelAnimationFrame(raf);
    const card = $('gl-card');
    const select = n => {
      sel = n; $('gl-hint').hidden = true; const [x, y, z] = n.v, ty = Math.atan2(-x, z), z1 = Math.hypot(x, z), tp = Math.atan2(y, z1); let dy = ty - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); vy = vp = 0;
      tween = {t0: performance.now(), y0: yaw, y1: yaw + dy, p0: pitch, p1: Math.max(-1.2, Math.min(1.2, tp))};
      const linked = edges.filter(([a, b]) => a === n.id || b === n.id).map(([a, b]) => byId.get(a === n.id ? b : a)), cnt = n.k === 'core' ? nodes.filter(m => m.k !== 'core' && m.cores.includes(n.core)).length : linked.length;
      card.hidden = false; card.dataset.id = n.id;
      card.innerHTML = `<div><b>${esc(n.label)}</b><small>${n.k === 'core' ? `연결된 룩 ${cnt}개` : `${esc(n.sub || '')}, 무드 ${cnt}개와 연결`}</small></div><button type="button" class="gl-go" data-act="globeGo" data-id="${n.id}">${n.k === 'fit' ? '룩 열기' : '무드 보기'}</button>`;
      buzz(8);
    };
    stage.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, id: e.target.closest('.gn')?.dataset.id}; tween = null; vy = vp = 0; stage.setPointerCapture?.(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true; yaw += dx * .008; pitch = Math.max(-1.2, Math.min(1.2, pitch - dy * .008)); vy = dx * .0016; vp = -dy * .0016; drag.lx = e.clientX; drag.ly = e.clientY; });
    const up = () => { if (!drag) return; const d = drag; drag = null; if (!d.moved && d.id) select(byId.get(d.id)); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', () => { drag = null; });
    window.__globe = {nodes, byId, select};
  }
  function globeGo(id) {
    const n = (window.__globe && window.__globe.byId.get(id)); if (!n) return; closeGlobe();
    if (n.k === 'fit') ACT.openLook({person: n.pid, i: n.i}); else { state.explore = {level: 'core', core: n.core, person: null}; render({noScroll: true}); }
  }
  function holdHtml() {
    const ago2 = t => { const d = Math.floor((Date.now() - (t || Date.now())) / 864e5); return d <= 0 ? '오늘 담았어요' : `${d}일 전에 담았어요`; };
    const rows = holdRows().map(r => ({...r, rank: r.chips.length ? 0 : 1})).sort((x, y) => x.rank - y.rank || (y.e.savedAt || 0) - (x.e.savedAt || 0)).slice(0, 4);
    if (!rows.length) return '';
    return `<div class="section"><h3>살까 말까</h3><span>${rows.filter(r => r.chips.length).length}벌 확인</span></div>
      <p class="sec-note">담아 둔 옷 중에 지금 확인해 볼 만한 옷이에요.</p>
      <ul class="hold-list">${rows.map(({e, it, chips, em}) => `<li><button type="button" class="hold" data-act="product" data-id="${it.id}"><span class="photo">${visual(it)}${em ? `<i class="rx">${em}</i>` : ''}</span><span class="ht"><b>${esc(it.name)}</b><small>${it.sold ? '품절' : won(it.price)} · ${ago2(e.savedAt)}</small>${chips.length ? `<span class="hc">${chips.map(([k, t]) => `<i class="${k}">${t}</i>`).join('')}</span>` : '<span class="hc"><i>변동 없어요</i></span>'}</span><i class="hgo" aria-hidden="true">${svg('chevR')}</i></button></li>`).join('')}</ul>`;
  }
  function viewStash() {
    const ownedItems = W.owned().map(id => W.item(id)).filter(Boolean);
    const lookList = looks.filter(l => Object.values(l.slots || {}).some(id => id && W.item(id))).sort((x, y) => (y.decidedAt || y.savedAt || 0) - (x.decidedAt || x.savedAt || 0));
    const cards = lookList.map((l, i) => {
      const o = l.personId ? W.outfits(l.personId).find(x => x.name === l.name) : null, origin = people[l.personId];
      const its = Object.values(l.slots || {}).filter(id => id && W.item(id)).map(id => W.item(id)).slice(0, 4);
      const photo = o ? sceneImg(o.id) : `<span class="mem-fallback">${its[0] ? visual(its[0]) : ''}</span>`;
      return `<button type="button" class="mem" data-act="openLookRec" data-id="${l.id}" aria-label="${esc(l.name || '내 코디')} 열기"><span class="mem-img">${photo}</span><span class="mem-count">${i + 1} / ${lookList.length}</span><span class="mem-meta"><small>${fmtDate(l.decidedAt || l.savedAt)}${l.decidedAt ? ' · 정함' : ''}</small><b>${esc(l.name || '내 코디')}</b><em>${origin ? esc(origin.label) + '의 OOTD' : '내가 만든 코디'}</em><span class="mem-th">${its.map(it => `<i>${visual(it)}</i>`).join('')}</span></span></button>`;
    });
    const saved = state.look.map(e => ({e, it: W.item(e.id)})).filter(x => x.it).sort((x, y) => (y.e.savedAt || 0) - (x.e.savedAt || 0));
    const grid = saved.map(({e, it}) => { const em = folderEm(e), soon = daysLeft(e) <= 14; return `<button type="button" class="mem-item" data-act="product" data-id="${it.id}"><span class="photo">${visual(it)}${em ? `<i class="rx">${em}</i>` : ''}${soon ? `<i class="soon">D-${daysLeft(e)}</i>` : ''}</span><b>${esc(it.name)}</b><small>${it.sold ? '품절' : won(it.price)}</small></button>`; });
    return wardrobeHtml(ownedItems);
  }
  function itemCard(id, caption) {
    const it = W.item(id);
    return `<button type="button" class="item" data-act="product" data-id="${id}"><span class="photo">${visual(it)}</span>${it.sold ? '<span class="flag badge sold">품절</span>' : ''}${isSaved(id) ? '<span class="mark badge dark">담김</span>' : ''}<strong>${esc(it.name)}</strong><small>${esc(caption ?? it.shop)}</small></button>`;
  }

  /* ── 내 LOOK (MIX · CLONE) ─────────────── */
  function sourceOf(item, slotId, ownedSet) {
    if (ownedSet.has(item.id)) return {type: 'owned', name: session.original[slotId] === item.id ? '내 옷장' : '내 옷으로 대체'};
    if (item.sold) return {type: 'sold', name: session.personId ? '가져온 LOOK · 품절' : '품절'};
    if (session.personId && session.original[slotId] === item.id) return {type: '', name: '가져온 LOOK'};
    return {type: '', name: '내가 찜한 옷'};
  }
  function tileHtml(slot) {
    const {id, label} = slot, item = W.item(session.slots[id]), ownedSet = new Set(W.owned()), locked = session.locks.has(id);
    const badge = !item ? '' : ownedSet.has(item.id) ? '<i class="tb">내 옷</i>' : item.sold ? '<i class="tb warn">품절</i>' : '';
    const sub = !item ? '눌러서 고르기' : ownedSet.has(item.id) ? '추가 비용 0원' : item.sold ? '품절 · 눌러서 바꾸기' : won(item.price);
    return `<div class="tile ${item ? '' : 'empty'}" data-slot="${id}">
      <button type="button" class="tmain" data-act="openSlot" data-slot="${id}" aria-label="${label} ${item ? esc(item.name) + ' · 눌러서 바꾸기' : '고르기'}">
        <span class="ph"><span class="photo">${visual(item, label)}</span><i class="tl">${label}</i>${badge}<i class="ts">${svg(item ? 'swap' : 'plus')}</i></span>
        <b>${item ? esc(item.name) : label + ' 비어 있어요'}</b><small class="num">${sub}</small>${item && !item.sold && whisperOf(item) ? `<em class="tw">${esc(whisperOf(item))}</em>` : ''}</button>
      ${item ? `<button type="button" class="tlock" data-focus="lock-${id}" aria-pressed="${locked}" aria-label="${label} ${locked ? '고정 해제' : '고정'}" data-act="lock" data-slot="${id}">${svg(locked ? 'lock' : 'unlock')}<span>${locked ? '고정됨' : '고정'}</span></button>` : ''}</div>`;
  }
  function studioSummary() {
    const ownedSet = new Set(W.owned()), totals = W.totals(session.slots, session.original);
    const selected = Object.values(session.slots).filter(id => id && !ownedSet.has(id)).map(id => W.item(id)).filter(i => !i.sold && !session.held.has(i.id));
    const purchase = selected.reduce((t, i) => t + i.price, 0);
    return {totals, selected, purchase, delta: totals.original - purchase};
  }
  const stateOf = it => !it ? null : owned(it) ? 'have' : it.sold ? 'sold' : session.held.has(it.id) ? 'hold' : 'buy';
  const lookItems = () => W.slots.map(sl => ({slot: sl.id, it: W.item(session.slots[sl.id])})).filter(x => x.it);
  const fmtDate = t => { const d = new Date(t || Date.now()); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  function revisitHtml() {
    const out = [];
    looks.forEach(l => (l.held || []).forEach(id => { const it = W.item(id); if (it && !owned(it) && !it.sold) out.push(it); }));
    state.look.forEach(e => { const it = W.item(e.id); if (it && !owned(it) && !it.sold && ['가격 내리면 살래요', '사이즈가 걱정돼요'].includes(e.reason)) out.push(it); });
    const it = out[0]; if (!it) return '';
    const msg = hash(it.id) % 2 ? `${won(Math.round(it.price * .9 / 100) * 100)}으로 내려갔어요` : '비슷한 체형 후기가 3개 늘었어요';
    return `<section class="revisit"><span class="photo">${visual(it)}</span><div><b>담아 둔 옷에 소식이 있어요</b><small>${esc(it.name)} · ${msg}</small></div><button type="button" class="btn dark small" data-act="product" data-id="${it.id}">확인하기</button></section>`;
  }
  function slot2({slot, it}) {
    const mine = owned(it), later = session.held.has(it.id) && !mine && !it.sold, tip = tipOf(it);
    const sub = mine ? '내 옷 · 추가 비용 0원' : it.sold ? '품절 · 눌러서 바꾸기' : later ? `${won(it.price)} · 나중에` : won(it.price);
    const swap = tip && tip.swap ? `<span class="swapdot" role="button" tabindex="0" data-act="stripPick" data-slot="${slot}" data-id="${tip.swap}" aria-label="${esc(tip.text)} · 바꾸기">${svg('swap')}</span>` : '';
    return `<div class="slot2w"><button type="button" class="slot2 ${state.benchSel === slot ? 'active' : ''}" data-act="selSlot" data-slot="${slot}" aria-pressed="${state.benchSel === slot}" aria-label="${esc(it.name)} · 눌러서 바꾸기"><span class="photo">${visual(it)}${swap}</span>
      <b>${esc(it.name)}</b><small class="num">${sub}</small>${tip ? `<span class="tip ${tip.cls}"><i></i>${esc(tip.text)}</span>` : ''}</button></div>`;
  }
  function stripHtml(slot, cur) {
    const ownedSet = new Set(W.owned()), orig = W.item(session.original[slot]), list = [], seen = new Set();
    const add = i => { if (i && i.slot === slot && !seen.has(i.id) && i.id !== cur.id && (!i.sold || ownedSet.has(i.id))) { seen.add(i.id); list.push(i); } };
    W.owned().forEach(id => add(W.item(id)));
    if (cur.sold) alternativesFor(cur, 3).forEach(add);
    add(orig);
    return `<div class="strip on"><p>${cur.sold ? '품절이에요 · 대신할 옷' : '내 옷장에서 바꿀 옷 고르기'}<button type="button" class="strip-x" data-act="stripKeep" aria-label="닫기">${svg('close')}</button></p>
      <div class="opts">${list.length ? list.map(i => `<button type="button" class="opt2" data-act="stripPick" data-slot="${slot}" data-id="${i.id}"><span class="photo">${visual(i)}</span><b>${esc(i.name)}</b><small>${ownedSet.has(i.id) ? '내 옷' : won(i.price)}${orig && orig.id === i.id ? ' · 원래 옷' : ''}</small></button>`).join('') : '<p class="strip-empty">이 종류의 내 옷이 아직 없어요</p>'}
        </div></div>`;
  }
  /* 갈피 = 가져온 LOOK이 폴더로 쌓이는 보드. 폴더를 누르면 안에서 내 옷으로 바꿔 본다 */
  function foldCard(l) {
    const its = Object.values(l.slots || {}).filter(id => id && W.item(id)).map(id => W.item(id));
    if (!its.length) return '';
    const origin = people[l.personId], mine = its.filter(owned).length;
    const cells = its.slice(0, 4).map(i => `<span class="photo">${visual(i)}</span>`).join('');
    return `<button type="button" class="fold" data-act="openLookRec" data-id="${l.id}" aria-label="${esc(l.name || '내 갈피')} 폴더 열기"><span class="fbody">${cells}</span>
      <b>${esc(l.name || '내 갈피')}</b><small>${origin ? esc(origin.label) + '의 LOOK' : '내가 만든 조합'} · 내 옷 ${mine}/${its.length}</small>${l.decidedAt ? '<i class="fstate">정했어요</i>' : ''}</button>`;
  }
  /* 사기 전 확인: 사이즈 후기와 "이미 비슷한 옷 있음"을 옷마다 한 줄로 */
  function checkLine(it) {
    if (owned(it) || it.sold) return '';
    const info = infoOf(it), dup = W.similar(it.id).length;
    if (!info && !dup) return '';
    return `<span class="chk">${info ? `<i>${esc(info.fit)}</i><i>${esc(info.review)}</i>` : ''}${dup ? '<i class="warn">내 옷장에 비슷한 옷이 있어요</i>' : ''}</span>`;
  }
  function tipOf(it) {
    if (!hasProfile() || owned(it) || it.sold) return null;
    const bt = betterFor(it);
    if (bt) return {cls: 'swap', text: `${owned(bt) && !bt.name.startsWith('내') ? '내 ' : ''}${bt.name}${ga(bt.name)} 더 잘 맞아요`, swap: bt.id};
    const w = whisperOf(it); if (w) return {cls: 'good', text: w};
    if (toneFit(it) === false) return {cls: 'warn', text: `${profile.personalColor}엔 ${it.color}${eun(it.color)} 한 톤 튀어요`};
    return null;
  }
  function adviceHtml() {
    if (!hasProfile()) return `<button type="button" class="meline" data-act="editProfile"><i></i>체형·퍼스널 컬러를 넣으면 나한테 맞춰 봐줘요<b>입력</b></button>`;
    return `<p class="meline"><i></i>${esc([profile.personalColor, profile.bodyShape].filter(Boolean).join(' · '))} 기준으로 봤어요</p>`;
  }
  function mapGraph() {
    const ownedIds = new Set(W.owned()), nodes = new Map(), edges = [];
    W.owned().forEach(id => { if (W.item(id)) nodes.set(id, {id, kind: 'item', mine: true}); });
    const hubs = looks.filter(l => Object.values(l.slots || {}).some(id => id && W.item(id))).slice(0, 6);
    hubs.forEach(l => {
      const hid = 'h:' + l.id; nodes.set(hid, {id: hid, kind: 'hub', look: l});
      Object.values(l.slots || {}).forEach(id => { const it = id && W.item(id); if (!it || (it.sold && !ownedIds.has(id))) return; if (!nodes.has(id)) nodes.set(id, {id, kind: 'item', mine: ownedIds.has(id)}); edges.push([hid, id, 'look']); });
    });
    nodes.forEach(n => { if (n.kind === 'item' && !n.mine) { const sm = W.similar(n.id)[0]; if (sm && nodes.has(sm)) edges.push([n.id, sm, 'sim']); } });
    const list = [...nodes.values()], N = list.length, CX = 195, CY = 250, idx = new Map(list.map((n, i) => [n.id, i]));
    list.forEach((n, i) => { const a = (hash(n.id) % 360) * Math.PI / 180, r = n.kind === 'hub' ? 80 : 135; n.x = CX + Math.cos(a) * r; n.y = CY + Math.sin(a) * r * 1.2; n.vx = 0; n.vy = 0; });
    for (let it = 0; it < 260; it++) {
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = list[i], b = list[j]; let dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + 40, f = 5200 / d2, d = Math.sqrt(d2); a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f; }
      edges.forEach(([x, y, t]) => { const a = list[idx.get(x)], b = list[idx.get(y)], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) + .01, rest = t === 'look' ? 84 : 70, f = (d - rest) * .04; a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f; });
      list.forEach(n => { n.vx += (CX - n.x) * .012; n.vy += (CY - n.y) * .012; n.x = clamp(n.x + n.vx * .6, 36, 354); n.y = clamp(n.y + n.vy * .6, 40, 460); n.vx *= .6; n.vy *= .6; });
    }
    return {list, edges, idx, hubs};
  }
  function lookCard(l) {
    if (!l.name && l.personId) { const src = W.outfits(l.personId).find(o => JSON.stringify(Object.values(o.slots)) === JSON.stringify(Object.values(l.original || {}).filter(Boolean))) || W.outfits(l.personId).find(o => Object.values(o.slots).some(id => Object.values(l.slots || {}).includes(id))); if (src) l = {...l, name: src.name}; }
    const its = Object.values(l.slots || {}).filter(id => id && W.item(id)).map(id => W.item(id)).slice(0, 4);
    if (!its.length) return '';
    const origin = people[l.personId], mine = its.filter(owned).length;
    const th = its.map(it => `<span class="lcth ${owned(it) ? 'mine' : ''}">${visual(it)}</span>`).join('');
    return `<button type="button" class="lcard" data-act="openLookRec" data-id="${l.id}" aria-label="${esc(l.name || '내 OOTD')} 열기"><span class="lc-t"><b>${esc(l.name || '내 OOTD')}</b><small>${origin ? esc(origin.label) + '의 OOTD' : '내가 만든 조합'}${mine ? ` · ${mine}벌은 내 옷` : ''}</small></span>
      <span class="lc-row">${th}</span></button>`;
  }
  function viewBench() {
    const hubsAll = looks.filter(l => Object.values(l.slots || {}).some(id => id && W.item(id))), mode = state.benchMode;
    const seg = `<div class="bseg" role="group" aria-label="보기 방식"><button type="button" aria-pressed="${mode === 'cards'}" data-act="benchMode" data-v="cards">카드</button><button type="button" aria-pressed="${mode === 'map'}" data-act="benchMode" data-v="map">지도</button></div>`;
    const head = `<header class="ghead"><div><h1 class="page-title">옷장</h1><p class="lead">${hubsAll.length ? 'OOTD를 누르면 내 옷으로 입어볼 수 있어요' : '탐색에서 OOTD를 가져오면 내 옷과 이어져요'}</p></div><button type="button" class="mixbtn" data-act="mix" aria-label="코디하기">${svg('shuffle')}<span>코디하기</span></button></header>${(store.get(SWEPT_KEY) || []).length ? `<div class="swept"><span>3개월 동안 안 본 옷 <b>${store.get(SWEPT_KEY).length}벌</b>을 정리했어요</span><span><button type="button" class="link" data-act="sweptUndo">되돌리기</button><button type="button" class="link" data-act="sweptOk">확인</button></span></div>` : ''}${state.look.length ? `<button type="button" class="tidy-row" data-act="sheet" data-type="tidy"><span>담은 옷 <b>${state.look.length}</b>벌</span><span class="tidy-go ${expiringSoon().length ? 'warn' : ''}">${expiringSoon().length ? expiringSoon().length + '벌 곧 사라져요' : '정리하기'} ${svg('chevR')}</span></button>` : ''}`;
    const empty = hubsAll.length ? '' : '<div class="cta-stack"><button type="button" class="btn primary block" data-act="tab" data-view="explore">탐색하러 가기</button></div>';
    if (mode === 'map') {
      const {list, edges, idx} = mapGraph(), pos = n => `left:${(n.x / 390 * 100).toFixed(2)}%;top:${(n.y / 500 * 100).toFixed(2)}%`;
      const lines = edges.map(([x, y, t]) => { const a = list[idx.get(x)], b = list[idx.get(y)]; return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="${t}"/>`; }).join('');
      const nodesHtml = list.map(n => {
        if (n.kind === 'hub') return `<button type="button" class="gh" style="${pos(n)}" data-act="openLookRec" data-id="${n.look.id}" aria-label="${esc(n.look.name || '내 OOTD')} 열기"><i></i><span>${esc((n.look.name || '내 OOTD').slice(0, 9))}</span></button>`;
        const it = W.item(n.id); return `<button type="button" class="gn ${n.mine ? 'mine' : 'ghost'}" style="${pos(n)};--r:${(hash(n.id) % 15) - 7}deg" data-act="product" data-id="${n.id}" aria-label="${esc(it.name)}${n.mine ? ' · 내 옷' : ''}"><span class="photo">${visual(it)}</span></button>`;
      }).join('');
      return `<div class="page gmap-page">${head}<div class="gmap" role="group" aria-label="내 옷과 OOTD의 관계"><svg viewBox="0 0 390 500" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodesHtml}</div>${empty}${revisitHtml()}</div>`;
    }
    const mineItems = W.owned().map(id => W.item(id)).filter(Boolean);
    return `<div class="page gmap-page">${head}<div class="lcards">${hubsAll.map(lookCard).join('')}</div>${empty}
      ${mineItems.length ? `<h2 class="sec-h">내 옷 <small>${mineItems.length}</small></h2><div class="cutgrid">${mineItems.map(it => `<button type="button" class="cut" data-act="product" data-id="${it.id}"><span class="photo">${visual(it)}</span><b>${esc(it.name)}</b></button>`).join('')}</div>` : ''}${revisitHtml()}</div>`;
  }
  const replaceCountNow = () => { const ownedSet = new Set(W.owned()); return W.slots.filter(({id}) => { const it = session.slots[id]; return it && !ownedSet.has(it) && !session.locks.has(id) && W.similar(it).length; }).length; };
  function studioBar() {
    const {selected, purchase, totals} = studioSummary(), saved = Math.max(0, (totals.original || 0) - purchase);
    const msg = !selected.length ? '새로 살 옷이 없어요' : saved > 0 ? `내 옷 덕분에 ${won(saved)} 아꼈어요` : `${selected.length}벌만 있으면 돼요`;
    return `<div class="buybar two"><div class="bb-sum"><small>너를 위한 총액 · ${msg}</small><b class="num">${won(purchase)}</b></div><button type="button" class="btn primary" data-act="sheet" data-type="check">이대로 할게요</button></div>`;
  }
  function repaintBench(focusKey) {
    if (state.route.view !== 'bench' && state.route.view !== 'my') return;
    render({keepScroll: true});
    if (focusKey) {
      const el = document.querySelector(`[data-focus="${focusKey}"]`);
      if (el && !el.disabled) el.focus({preventScroll: true}); else document.querySelector(`[data-slot="${focusKey.split('-').at(-1)}"] .lock`)?.focus({preventScroll: true});
    }
  }
  function settle(next, original, focusKey) { session.slots = next; session.original = original; session.saved = false; persistSession(); repaintBench(focusKey); }
  function roll() {
    if (session.rolling) return;
    const cur = session, saved = savedIds(), next = W.mix({current: cur.slots, locks: [...cur.locks], savedIds: saved});
    const moving = W.slots.filter(({id}) => !cur.locks.has(id) && next[id] && next[id] !== cur.slots[id]);
    if (!moving.length) return;
    const original = {...cur.original}; if (cur.mode === 'mix') for (const {id} of moving) original[id] = next[id];
    cur.round += 1;
    if (RM) { settle(next, original, 'mix'); return; }
    cur.rolling = true; const version = ++cur.version; repaintBench(); buzz(10);
    moving.forEach(({id}, index) => {
      const card = document.querySelector(`.tile[data-slot="${id}"]`), reel = card.querySelector('.photo');
      const pool = W.pool(id, saved).map(p => W.item(p)); let frame = 0;
      const show = () => { if (pool.length && card.isConnected) reel.innerHTML = visual(pool[frame++ % pool.length]); };
      show(); card.dataset.rolling = 'true';
      const timer = setInterval(show, 80 + index * 18);
      setTimeout(() => {
        clearInterval(timer); if (session !== cur || cur.version !== version) return;
        cur.slots[id] = next[id];
        if (index === moving.length - 1) {
          cur.rolling = false; settle(next, original, 'mix'); buzz(18);
          moving.forEach(m => { const c = document.querySelector(`.tile[data-slot="${m.id}"]`); if (c) c.dataset.settled = 'true'; });
        }
      }, 360 + index * 210);
    });
  }

  /* ── 오늘의 한 벌 추천 (규칙 기반, 채팅 아님) ──── */
  function parseRequest(question) {
    const text = question.replace(/,/g, '');
    const m = text.match(/(\d+(?:\.\d+)?)\s*(만\s*원?|천\s*원?|원|k\b)/i) ?? text.match(/(?:예산|budget|under)\s*(?:은|을)?\s*(\d+(?:\.\d+)?)/i);
    const unit = m?.[2]?.replace(/\s+/g, ''), mult = unit?.startsWith('만') ? 10000 : /^(천|k)/i.test(unit ?? '') ? 1000 : 1;
    const budget = m ? Math.round(Number(m[1]) * mult) : null;
    const requested = styleNames.filter(s => styleAlias[s].test(question));
    return {budget, ownedOnly: /내 옷만/.test(question), lowCost: /내 옷만|저렴|절약/.test(question), requested: requested.length ? requested : profile.styles, personalColor: profile.personalColor};
  }
  function recommend(question) {
    const req = parseRequest(question), ownedSet = new Set(W.owned()), ids = [...new Set([...ownedSet, ...savedIds()])];
    const styleHit = i => req.requested.some(s => styleAlias[s].test(String(i.style ?? ''))), toneHit = i => toneFit(i) === true;
    const per = W.slots.map(slot => {
      const opts = ids.map(id => W.item(id)).filter(i => i?.slot === slot.id && (ownedSet.has(i.id) || (!req.ownedOnly && !i.sold)))
        .map(i => ({id: i.id, spend: ownedSet.has(i.id) ? 0 : i.price, score: (ownedSet.has(i.id) ? 2 : 0) + (styleHit(i) ? 6 : 0) + (toneHit(i) ? 3 : 0) + (bodyNote(i) ? 2 : 0)}));
      const a = [...opts].sort((x, y) => y.score - x.score || x.spend - y.spend), b = [...opts].sort((x, y) => x.spend - y.spend || y.score - x.score);
      return {slot, options: [...new Set([...a.slice(0, 6), ...b.slice(0, 3)])]};
    });
    let best;
    const better = (c, p) => !p || (c.count !== p.count ? c.count > p.count : c.score > p.score || (c.score === p.score && c.spend < p.spend));
    (function visit(i, slots, spend, score, count) {
      if (i === per.length) { const c = {slots: {...slots}, spend, score, count}; if (better(c, best)) best = c; return; }
      const {slot, options} = per[i];
      for (const o of options) { if (req.budget !== null && spend + o.spend > req.budget) continue; slots[slot.id] = o.id; visit(i + 1, slots, spend + o.spend, score + o.score, count + 1); delete slots[slot.id]; }
      if (!options.length || (req.budget !== null && !['top', 'bottom'].includes(slot.id))) visit(i + 1, slots, spend, score, count);
    })(0, {}, 0, 0, 0);
    const chosen = best?.slots ?? {};
    return {slots: chosen, spend: best?.spend ?? 0, complete: Boolean(chosen.top && chosen.bottom), criteria: [...req.requested, req.personalColor].filter(Boolean)};
  }

  /* ── 내 옷장 · 아카이브 ──────────────────── */
  function viewWardrobe() {
    const ownedIds = W.owned();
    const items = (state.wardrobeMode === 'owned' ? ownedIds.map(id => W.item(id)) : W.catalog).filter(i => i && (!state.wardrobeSlot || i.slot === state.wardrobeSlot));
    const card = item => {
      const isOwned = ownedIds.includes(item.id), catalog = state.wardrobeMode === 'catalog';
      return `<article class="item"><span class="photo">${visual(item)}</span><strong>${esc(item.name)}</strong><small>${[item.color, item.style, catalog ? won(item.price) : item.sample ? '예시 보유품' : '보유'].filter(Boolean).map(esc).join(' · ')}</small>
        <div class="mini-actions">${catalog ? `<button type="button" class="btn secondary" aria-pressed="${isSaved(item.id)}" data-act="toggleSave" data-id="${item.id}">${isSaved(item.id) ? '담김 ✓' : '담기'}</button><button type="button" class="btn secondary" aria-pressed="${isOwned}" data-act="toggleOwned" data-id="${item.id}">${isOwned ? '보유 ✓' : '가진 옷'}</button>` : `<button type="button" class="btn secondary" data-act="toggleOwned" data-id="${item.id}">옷장에서 빼기</button>`}</div></article>`;
    };
    return `<div class="page"><header class="head"><h1 class="page-title">내 옷장</h1><p class="lead">가진 옷을 등록하거나 관심 상품을 담아 LOOK 후보를 늘려요.</p></header>
      <div class="seg glass" role="group" aria-label="옷장 보기"><button type="button" aria-pressed="${state.wardrobeMode === 'owned'}" data-act="wMode" data-mode="owned">가진 옷 ${ownedIds.length}</button><button type="button" aria-pressed="${state.wardrobeMode === 'catalog'}" data-act="wMode" data-mode="catalog">옷 더 담기</button></div>
      ${state.wardrobeMode === 'owned' ? `<button type="button" class="btn primary fab" data-act="sheet" data-type="register">${svg('plus')}내 옷 등록</button>` : ''}
      <div class="chips scroll" style="margin-top:14px" role="group" aria-label="옷 종류">${[{id: '', label: '전체'}, ...W.slots].map(s => `<button type="button" class="chip" aria-pressed="${state.wardrobeSlot === s.id}" data-act="wSlot" data-slot="${s.id}">${s.label}</button>`).join('')}</div>
      <div style="margin-top:16px">${items.length ? `<div class="grid2">${items.map(card).join('')}</div>` : '<div class="empty glass"><p>이 종류에 등록한 옷이 없어요.</p></div>'}</div>
</div>`;
  }
  /* 지난 기록: 연도 휠 · 월 휠, 노트 위 폴라로이드, 같은 추구미끼리 보라색 실로 연결 */
  const LOOK_CORE = {'muse-afternoon': 'clean', 'muse-gallery': 'minimal', 'work-weekday': 'office', 'work-friday': 'vintage', 'senior-vintage': 'senior', 'senior-books': 'minimal'};
  const NB_CORE = {girl: 'clean', work: 'office', senior: 'senior'};
  const nbSeason = m => m >= 3 && m <= 5 ? '봄' : m >= 6 && m <= 8 ? '여름' : m >= 9 && m <= 11 ? '가을' : '겨울';
  function nbEntries() {
    const out = [];
    archives.forEach(a => { const pid = a.photo === 'girl' ? 'muse' : a.photo; out.push({kind: 'archive', id: a.date, date: new Date(a.date + 'T00:00:00'), core: NB_CORE[a.photo] || 'clean', title: a.title, img: () => personImg(people[pid] || people.muse, true)}); });
    looks.forEach(l => { const o = l.personId ? W.outfits(l.personId).find(x => x.name === l.name) : null, t = l.decidedAt || l.savedAt; if (o && t) out.push({kind: 'look', id: l.id, date: new Date(t), core: LOOK_CORE[o.id] || 'clean', title: l.name, img: () => sceneImg(o.id)}); });
    return out.sort((x, y) => x.date - y.date);
  }
  function wheelHtml(kind, items, sel) {
    const i = Math.max(0, items.findIndex(x => x.key === sel));
    return `<div class="wheel" data-wheel="${kind}" role="listbox" aria-label="${kind === 'y' ? '연도' : '월'}">${items.map((x, k) => { const d = k - i; if (Math.abs(d) > 2) return ''; return `<button type="button" class="wi d${Math.abs(d)}" style="--d:${d}" role="option" aria-selected="${d === 0}" data-act="nbPick" data-kind="${kind}" data-key="${x.key}"><b>${x.label}</b><small>${x.sub}</small></button>`; }).join('')}</div>`;
  }
  /* 지난 기록: 월별로 내가 어떤 룩이었는지. 위아래로 돌리면 월이 바뀌고, 위의 [ ] 안 룩 이름도 따라 바뀐다. */
  const MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const HIST_SEED = [['2026-11', 'clean'], ['2026-10', 'senior'], ['2026-09', 'office'], ['2026-08', 'vintage'], ['2026-07', 'clean'], ['2026-06', 'minimal'], ['2026-05', 'office'], ['2026-04', 'minimal'], ['2026-03', 'senior'], ['2026-02', 'vintage'], ['2026-01', 'clean'], ['2025-12', 'senior'], ['2025-11', 'office'], ['2025-10', 'clean'], ['2025-09', 'minimal'], ['2025-08', 'vintage'], ['2025-07', 'senior'], ['2025-06', 'clean'], ['2025-05', 'office'], ['2025-04', 'minimal'], ['2025-03', 'vintage'], ['2025-02', 'clean'], ['2025-01', 'senior']];
  const HIST_IMG = {clean: ['clean', 'm-clean'], senior: ['f-senior', 'm-senior'], office: ['office', 'm-office'], minimal: ['minimal', 'm-minimal'], vintage: ['vintage', 'm-vintage']};
  const histYears = () => [...new Set([...HIST_SEED.map(([k]) => Number(k.slice(0, 4))), ...ootdList().map(o => o.y)])].sort((a, b) => b - a);
  const histYear = () => state.histYear || histYears()[0];
  const histYearMonths = () => histMonths().filter(m => m.y === histYear());
  function histMonths() {
    const pool = Object.values(HIST_IMG).flat();
    return HIST_SEED.map(([key, core], i) => {
      const own = HIST_IMG[core], rest = pool.filter(p => !own.includes(p)), n = 3 + (i % 3);
      const names = [...own, rest[(i * 3) % rest.length], rest[(i * 3 + 4) % rest.length], rest[(i * 3 + 7) % rest.length]].slice(0, n);
      const [y, m] = key.split('-').map(Number);
      return {key, y, m, core, photos: names.map(x => `assets/daily/${x}.jpg`), looks: names.map((x, k) => ({img: `assets/daily/${x}.jpg`, core: k < 2 ? core : Object.keys(HIST_IMG).find(c => HIST_IMG[c].includes(x)), day: 3 + k * 7 + (i % 4)}))};
    });
  }
  const histFan = m => `<i class="hc1"><img src="${m.photos[0]}" alt="" draggable="false"></i>`;
  const histTitle = m => `<small id="ht-m">${MONTH_EN[m.m - 1]} was</small><b class="hb"><span id="ht-t">${EN_NAME[m.core]}</span><i class="h h1"></i><i class="h h2"></i><i class="h h3"></i><i class="h h4"></i><svg class="cur" viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.8L9 19z"/></svg></b><span class="ht-sub" id="ht-s">${esc(cores.find(c => c.id === m.core).desc)} · 룩 ${m.looks.length}개</span>`;
  /* 지난 기록: 월간 달력(날짜 칸에 그날의 룩 사진) ↔ 주간 보기 */
  const DAILY_POOL = Object.entries(HIST_IMG).flatMap(([core, arr]) => arr.map(n => ({n, core})));
  /* OOTD 사진: 룩마다 무드에 맞는 일상 사진을 골라 서로 다르게 보이게 한다(성별 맞춤) */
  const CORE_ALIAS = {street: 'senior', y2k: 'clean', preppy: 'office', gorp: 'vintage', romantic: 'clean'};
  /* Now playing: 온보딩 룩 위젯의 노래를 그대로 쓴다 */
  function songOf(coreId) {
    const g = profile.gender === 'm' ? 'm' : 'f', cid = CORE_ALIAS[coreId] || coreId, all = window.OTG_LOOKS || [], L = all.find(l => l.id === cid && l.gender === g) || all[0];
    return L && L.song ? {title: L.song.title, artist: L.song.artist, cover: (L.fav && L.fav.src) || L.photo.src} : null;
  }
  const nowPlayingHtml = s => s ? `<div class="np"><span class="np-cv"><img src="${s.cover}" alt="" draggable="false"></span><div class="np-t"><small>Now playing</small><b>${esc(s.title)}</b><em>${esc(s.artist)}</em></div><span class="np-eq" aria-hidden="true"><i></i><i></i><i></i></span></div>` : '';
  const CORE_NEAR = {clean: ['minimal', 'office', 'vintage', 'senior'], minimal: ['clean', 'office', 'senior', 'vintage'], office: ['minimal', 'clean', 'senior', 'vintage'], senior: ['vintage', 'minimal', 'office', 'clean'], vintage: ['senior', 'minimal', 'clean', 'office']};
  function corePhotos(coreId, g) {
    const cid = CORE_ALIAS[coreId] || coreId, male = g === 'm', pick = c => (HIST_IMG[c] || HIST_IMG.clean)[male ? 1 : 0];
    return [cid, ...(CORE_NEAR[cid] || [])].map(c => `assets/daily/${pick(c)}.jpg`);
  }
  function lookPhoto(o, coreId) {
    const c = cores.find(x => x.id === coreId) || cores.find(x => Object.keys(people).some(pid => x.members.includes(pid) && W.outfits(pid).some(z => z.id === o.id))) || cores[0];
    const all = c.members.flatMap(pid => W.outfits(pid).map(z => z.id)), list = corePhotos(c.id, profile.gender === 'm' ? 'm' : 'f'), idx = Math.max(0, all.indexOf(o.id));
    return list[idx % list.length];
  }
  const lookImgHtml = (o, coreId) => `<img class="lkimg" src="${lookPhoto(o, coreId)}" alt="" draggable="false">`;
  const pad2 = n => String(n).padStart(2, '0');
  function calPhotos(y, m) {
    const map = {}, hm = histMonths().find(x => x.y === y && x.m === m), days = new Date(y, m, 0).getDate(), now = new Date();
    (hm ? hm.looks : []).forEach(l => { map[l.day] = {img: l.img, core: l.core}; });
    ootdList().forEach(o => { if (o.y === y && o.m === m) map[o.d] = {img: o.img, core: o.core || 'clean', ootd: o}; });
    if (state.previewDaily) { const o = previewOotd(); if (o.y === y && o.m === m) map[o.d] = {img: o.img, core: 'clean', ootd: o}; }
    for (let d = 1; d <= days; d++) {
      if (map[d]) continue;       const h = hash(`${y}-${m}-${d}`); if (h % 100 < 22) { const p = DAILY_POOL[h % DAILY_POOL.length]; map[d] = {img: `assets/daily/${p.n}.jpg`, core: p.core}; }
    }
    return map;
  }
  function calState() { if (!state.cal2) { const newest = ootdList()[0], [y, m] = newest ? [newest.y, newest.m] : HIST_SEED[0][0].split('-').map(Number); state.cal2 = {y, m, d: newest?.d || Number(Object.keys(calPhotos(y, m)).sort((a, b) => b - a)[0] || 1), mode: 'month'}; } return state.cal2; }
  /* 월간의 사진이 주간 기록에 이어지는 기존 전환 모션 */
  const archiveMotion = {duration: 440, easing: 'cubic-bezier(.22,.8,.22,1)'};
  function renderCalendarMode(previousMode, fromToggle) {
    const {y, m, d, mode} = calState();
    const day = `[data-y="${y}"][data-m="${m}"][data-d="${d}"]`, monthDay = `.cal2-grid ${day}`, weekDay = `.wk-strip ${day}`;
    const enteringWeek = mode === 'week', changingMode = previousMode !== mode;
    const source = viewEl.querySelector(enteringWeek ? `${monthDay} img` : '.wk-ph img');
    const start = changingMode && !RM && source?.naturalWidth ? source.getBoundingClientRect() : null;
    const oldWeekCard = !changingMode && enteringWeek && !RM ? viewEl.querySelector('.wk-ev, .wk-none') : null;
    let oldWeekGhost = null;
    if (oldWeekCard) {
      const rect = oldWeekCard.getBoundingClientRect(); oldWeekGhost = oldWeekCard.cloneNode(true);
      oldWeekGhost.classList.add('archive-week-flight'); oldWeekGhost.setAttribute('aria-hidden','true');
      Object.assign(oldWeekGhost.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`});
      document.body.appendChild(oldWeekGhost);
    }
    const calendar = enteringWeek && changingMode && !RM ? viewEl.querySelector('.cal2-paper') : null;
    const selectedCell = calendar && viewEl.querySelector(monthDay);
    if (calendar && selectedCell) {
      const bounds = calendar.getBoundingClientRect(), cell = selectedCell.getBoundingClientRect(), ghost = calendar.cloneNode(true);
      ghost.classList.add('archive-calendar-flight'); ghost.setAttribute('aria-hidden', 'true');
      Object.assign(ghost.style, {left:`${bounds.left}px`,top:`${bounds.top}px`,width:`${bounds.width}px`,height:`${bounds.height}px`,transformOrigin:`${cell.left+cell.width/2-bounds.left}px ${cell.top+cell.height/2-bounds.top}px`});
      document.body.appendChild(ghost);
      const zoom = ghost.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.12)',opacity:1,offset:.16},{transform:'scale(3.1)',opacity:0}],{duration:440,easing:'cubic-bezier(.4,0,.7,1)'});
      zoom.finished.then(()=>ghost.remove(),()=>ghost.remove());
    }
    render({keepScroll: false});
    const activeDay = viewEl.querySelector(enteringWeek ? weekDay : monthDay);
    (fromToggle ? viewEl.querySelector('.cal2-mode') : activeDay)?.focus({preventScroll: true});
    if (!changingMode || RM) {
      if (oldWeekGhost) {
        const incoming = viewEl.querySelector('.wk-ev, .wk-none');
        const leave = oldWeekGhost.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(-8px) scale(.99)'}],{duration:200,easing:'ease-in'});
        leave.finished.then(()=>oldWeekGhost.remove(),()=>oldWeekGhost.remove());
        anim(incoming,[{opacity:0,transform:'translateY(10px) scale(.99)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:300,easing:'cubic-bezier(.22,.8,.22,1)',fill:'backwards'});
      }
      return;
    }
    anim(viewEl.querySelector(enteringWeek ? '.wk-strip' : '.cal2-paper'), [{opacity:.45},{opacity:1}], archiveMotion);
    if (enteringWeek) anim(viewEl.querySelector('.wk-ev, .wk-none'), [{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}], {...archiveMotion,duration:300,delay:36,fill:'backwards'});
    const target = viewEl.querySelector(enteringWeek ? '.wk-ph' : `${monthDay} img`);
    if (!start?.width || !start.height || !target) return;
    const end = target.getBoundingClientRect(); if (!end.width || !end.height) return;
    const photo = document.createElement('img'); photo.className = 'archive-photo-motion'; photo.alt = ''; photo.setAttribute('aria-hidden','true'); photo.src = source.currentSrc || source.src;
    Object.assign(photo.style, {left:`${end.left}px`,top:`${end.top}px`,width:`${end.width}px`,height:`${end.height}px`}); document.body.append(photo);
    const radius = enteringWeek ? '23px' : '0px';
    const flight = photo.animate([{transform:`translate(${start.left-end.left}px,${start.top-end.top}px) scale(${start.width/end.width},${start.height/end.height})`,borderRadius:enteringWeek?'0px':'23px'},{transform:'none',borderRadius:radius,offset:.86},{transform:'none',borderRadius:radius,opacity:0}], archiveMotion);
    target.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}], archiveMotion); flight.finished.then(()=>photo.remove(),()=>photo.remove());
  }
  function viewArchive() {
    const c = calState(), yearMenu = state.yearMenu ? `<button type="button" class="wn-scrim" data-act="yearMenu" aria-label="닫기"></button><div class="yr-menu" role="menu">${histYears().map(y => `<button type="button" role="menuitemradio" aria-checked="${y === c.y}" data-act="yearPick" data-v="${y}"><span>${y}</span>${y === c.y ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</button>`).join('')}</div>` : '';
    const chev = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    if (c.mode === 'week') {
      const base = new Date(c.y, c.m - 1, c.d), dow = (base.getDay() + 6) % 7, start = new Date(c.y, c.m - 1, c.d - dow), days = Array.from({length: 7}, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
      const today = new Date(), isToday = x => x.toDateString() === today.toDateString(), phOf = x => calPhotos(x.getFullYear(), x.getMonth() + 1)[x.getDate()], cur = phOf(base);
      return `<div class="page cal2 wk">${yearMenu}
        <div class="wk-top"><span class="wk-month">${MONTH_EN[base.getMonth()]}</span><span class="wk-nav"><button type="button" data-act="c2Week" data-d="-1" aria-label="이전 주">${chev(-1)}</button><button type="button" data-act="c2Week" data-d="1" aria-label="다음 주">${chev(1)}</button></span></div>
        <div class="wk-strip">${days.map(x => `<button type="button" class="wk-d${x.getDate() === c.d && x.getMonth() === c.m - 1 ? ' on' : ''}${isToday(x) ? ' today' : ''}" data-act="c2Day" data-y="${x.getFullYear()}" data-m="${x.getMonth() + 1}" data-d="${x.getDate()}"><small>${'SMTWTFS'[x.getDay()]}</small><b>${x.getDate()}</b>${phOf(x) ? '<i></i>' : ''}</button>`).join('')}</div>
        <div class="wk-body">${['9 AM', '12 PM', '3 PM', '6 PM'].map((t, i) => `<div class="wk-h" style="top:${i * 150}px"><em>${t}</em></div>`).join('')}
          ${cur ? (cur.ootd ? `<article class="wk-ev wk-ev-mine" data-page-style="${base.getDate() % 5}" style="--c:${['#f3e1d6', '#e7e1f1', '#e0eaf0', '#e5eee1', '#f2e7d3'][base.getDate() % 5]}"><div class="wk-mine-copy"><h3>${esc(cur.ootd.title || '나의 코디')}</h3><p>${base.getMonth() + 1}월 ${base.getDate()}일의 OOTD</p><div class="wk-advice"><span class="wk-duster" aria-hidden="true">${dotIcon(DOT_DUSTER, 'duster', true)}</span><small>먼털이의 코디 조언</small><p>${esc(diaryAdvice(cur.ootd))}</p></div></div><span class="wk-ph"><img src="${esc(cur.img)}" alt="등록한 오늘의 코디" draggable="false"></span><div class="wk-stickers" aria-label="추천 아이템">${diaryPicks(cur.ootd).map(it => `<button type="button" data-act="product" data-id="${esc(it.id)}" aria-label="${esc(it.name)} 상세 보기"><span>${cutImg(it)}</span><em>${esc(it.kind || it.name)}</em></button>`).join('')}${diaryStickerNote(cur.ootd) ? `<div class="wk-scribble"><svg viewBox="0 0 30 22" aria-hidden="true"><path d="M27 3C21 1 18 3 16 8c-2 5-5 6-11 5m0 0 4-4m-4 4 5 3"/></svg>${esc(diaryStickerNote(cur.ootd))}</div>` : ''}</div></article>` : `<button type="button" class="wk-ev" data-act="histOpen" data-key="${base.getFullYear()}-${pad2(base.getMonth() + 1)}" style="--c:${['#e9ddf5', '#dbe9f6', '#f3e1d6', '#e0efe3', '#f2e6e6'][hash(String(cur.core)) % 5]}"><i class="bar"></i><div><h3>${esc(EN_NAME[cur.core] || cores.find(k => k.id === cur.core).name)}</h3><p>${base.getMonth() + 1}월 ${base.getDate()}일의 OOTD</p></div><span class="wk-ph"><img src="${cur.img}" alt="" draggable="false"></span><i class="wk-star">✦</i></button>`) : '<p class="wk-none">이 날은 기록이 없어요</p>'}
        </div>
        <button type="button" class="cal2-mode" data-act="c2Mode">Monthly</button></div>`;
    }
    const photos = calPhotos(c.y, c.m), first = new Date(c.y, c.m - 1, 1).getDay(), dim = new Date(c.y, c.m, 0).getDate();
    const cells = [...Array(first).fill('<span class="c2d blank" aria-hidden="true"></span>'), ...Array.from({length: dim}, (_, i) => { const d = i + 1, ph = photos[d]; return `<button type="button" class="c2d${ph ? ' has' : ''}${ph?.ootd ? ' mine' : ''}" data-act="c2Day" data-y="${c.y}" data-m="${c.m}" data-d="${d}" aria-label="${c.m}월 ${d}일${ph?.ootd ? ' · 내 코디와 먼털이 조언' : ph ? ' 룩 있음' : ''}">${ph ? `<img src="${ph.img}" alt="" draggable="false">` : ''}${ph?.ootd ? '<i class="c2-advice" aria-hidden="true">✦</i><small>조언</small>' : ''}<span>${d}</span></button>`; })];
    while (cells.length % 7) cells.push('<span class="c2d blank" aria-hidden="true"></span>');
    return `<div class="page cal2">${yearMenu}
      <div class="cal2-paper"><i class="cal2-pin" aria-hidden="true"></i>
        <div class="cal2-head"><button type="button" data-act="c2Month" data-d="-1" aria-label="이전 달">${chev(-1)}</button><h2>${MONTH_EN[c.m - 1]}</h2><button type="button" data-act="c2Month" data-d="1" aria-label="다음 달">${chev(1)}</button></div>
        <div class="cal2-dow" aria-hidden="true">${['SUN.', 'MON.', 'TUE.', 'WED.', 'THU.', 'FRI.', 'SAT.'].map(x => `<span>${x}</span>`).join('')}</div>
        <div class="cal2-grid" role="grid">${cells.join('')}</div></div>
      <button type="button" class="cal2-mode" data-act="c2Mode">Weekly</button>
      <p class="cal2-foot">YESTERDAY IS HISTORY</p></div>`;
  }
  function mountNotebook() {
    const wheel = $('hwheel'); if (!wheel) return;
    const ms = histYearMonths(), rows = [...wheel.querySelectorAll('.hrow')], n = ms.length, cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), STEP = 132;
    let pos = Math.min(state.hist?.i || 0, n - 1), tgt = pos, raf = 0, dr = null, shown = -1;
    const sync = () => {
      const i = cl(Math.round(pos), 0, n - 1); if (i === shown) return; shown = i; state.hist = {i}; const m = ms[i];
      $('ht-m').textContent = `${MONTH_EN[m.m - 1]} was`; $('ht-s').textContent = `${cores.find(c => c.id === m.core).desc} · 룩 ${m.looks.length}개`;
      const t = $('ht-t'); if (t.textContent !== EN_NAME[m.core]) { t.textContent = EN_NAME[m.core]; if (!RM) t.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 300, easing: 'cubic-bezier(.2,.9,.25,1.1)'}); }
      rows.forEach((r, k) => r.classList.toggle('on', k === i)); buzz(4);
    };
    const paint = () => {
      const H = wheel.clientHeight || 1;
      rows.forEach((r, k) => {
        const o = k - pos, a = Math.abs(o);
        r.style.transform = `translate(${(18 + 7 * o * o).toFixed(1)}px, ${(o * STEP).toFixed(1)}px) translateY(-50%) rotate(${(o * 1.6).toFixed(2)}deg) scale(${(1.14 - 0.17 * Math.min(a, 3)).toFixed(3)})`;
        r.style.opacity = Math.max(0, 1 - 0.27 * a).toFixed(2); r.style.filter = a > 1 ? `blur(${((a - 1) * 1.1).toFixed(1)}px)` : ''; r.style.zIndex = 10 - Math.round(a); r.style.pointerEvents = a < 0.6 ? 'auto' : 'none';
      });
      const ht = $('ht'); if (ht) { const f = cl(1 - pos * 1.5, 0, 1); ht.style.opacity = f.toFixed(2); ht.style.transform = `translateY(${((1 - f) * -14).toFixed(1)}px)`; ht.style.pointerEvents = f < .2 ? 'none' : ''; }
      sync();
    };
    const settle = () => { cancelAnimationFrame(raf); const st = () => { const d = tgt - pos; if (Math.abs(d) < 0.003 || RM) { pos = tgt; paint(); return; } pos += d * 0.2; paint(); raf = requestAnimationFrame(st); }; st(); };
    const to = k => { tgt = cl(Math.round(k), 0, n - 1); settle(); };
    wheel.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); dr = {y: e.clientY, pos, ly: e.clientY, lt: performance.now(), v: 0, moved: false}; });
    wheel.addEventListener('pointermove', e => { if (!dr) return; const dy = e.clientY - dr.y; if (Math.abs(dy) > 6 && !dr.moved) { dr.moved = true; wheel.setPointerCapture?.(e.pointerId); } const now = performance.now(); dr.v = (e.clientY - dr.ly) / Math.max(1, now - dr.lt); dr.ly = e.clientY; dr.lt = now; if (dr.moved) { pos = cl(dr.pos - dy / STEP, -0.3, n - 0.7); paint(); } });
    const up = e => { if (!dr) return; const d = dr; dr = null; if (!d.moved) { const row = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.hrow'); const k = row ? Number(row.dataset.k) : Math.round(pos); if (row && k === Math.round(pos)) { ACT.histOpen({key: ms[k].key}); return; } to(k); return; } to(pos - d.v * 1000 / STEP * 0.14); };
    wheel.addEventListener('pointerup', up); wheel.addEventListener('pointercancel', () => { dr = null; to(pos); });
    wheel.addEventListener('wheel', e => { e.preventDefault(); tgt = cl(Math.round(tgt + Math.sign(e.deltaY)), 0, n - 1); settle(); }, {passive: false});
    wheel.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); to(tgt + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); to(tgt - 1); } else if (e.key === 'Enter') { e.preventDefault(); ACT.histOpen({key: ms[cl(Math.round(pos), 0, n - 1)].key}); } });
    paint();
  }
  function viewArchiveCal() {
    const {y, m, sel} = state.cal, pad = n => String(n).padStart(2, '0');
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), key = d => `${y}-${pad(m + 1)}-${pad(d)}`, rec = date => archives.find(a => a.date === date);
    const now = new Date(), todayKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, selected = rec(sel);
    const heroPhotos = selected ? [{b: 'person-' + (selected.photo === 'girl' ? 'muse' : selected.photo), l: selected.photo}, ...selected.items.map(id => W.item(id)).filter(i => i?.photo).map(i => ({b: 'item-' + i.id, l: i.photo}))].slice(0, 3) : [];
    const cells = [...Array(first).fill('<span class="cal-cell blank" aria-hidden="true"></span>'), ...Array.from({length: days}, (_, i) => {
      const d = i + 1, k = key(d), r = rec(k);
      return `<button type="button" class="cal-cell ${k === todayKey ? 'today' : ''}" aria-pressed="${k === sel}" aria-label="${m + 1}월 ${d}일${r ? ' · ' + esc(r.title) : ' · 기록 없음'}" data-act="calDay" data-date="${k}">${r ? `<span class="photo">${pic('person-' + r.photo, r.photo)}</span>` : ''}<span class="d">${d}</span></button>`;
    })];
    const sd = sel ? new Date(sel + 'T00:00:00') : null;
    return `<div class="page"><div class="cal-head">${iconBtn('back', '이전 달', 'calMonth', 'data-d="-1"')}<h2 aria-live="polite">${y}년 ${m + 1}월</h2>${iconBtn('chevR', '다음 달', 'calMonth', 'data-d="1"')}</div>
      <div class="cal-hero">${heroPhotos.length ? heroPhotos.map(h => `<span class="photo">${pic(h.b, h.l)}</span>`).join('') : '<div class="none">이 날은 기록이 없어요</div>'}</div>
      <div class="cal-week" aria-hidden="true">${['일', '월', '화', '수', '목', '금', '토'].map(d => `<span>${d}</span>`).join('')}</div><div class="cal-grid" role="group" aria-label="${y}년 ${m + 1}월">${cells.join('')}</div>
      <section class="cal-log" aria-live="polite">${selected ? `<h3>${esc(selected.title)}</h3><p class="meta">${esc(selected.source)} <span class="badge" style="background:rgba(255,255,255,.14);color:#fafaf7">예시</span></p>
        <div class="cal-items">${selected.items.map(id => `<span class="photo" title="${esc(W.item(id).name)}">${visual(W.item(id))}</span>`).join('')}</div><button type="button" class="btn secondary block" data-act="sheet" data-type="archive" data-id="${selected.date}">이 기록에서 옷 가져오기</button>`
        : `<h3>${sd ? `${sd.getMonth() + 1}월 ${sd.getDate()}일` : '날짜를 골라 보세요'}</h3><p class="meta">기록 없음</p>`}</section>
      <div class="years" role="group" aria-label="연도로 이동">${archives.map(a => `<button type="button" class="chip" aria-pressed="${a.date === sel}" data-act="calJump" data-date="${a.date}">${a.date.slice(0, 4)}</button>`).join('')}</div>
      <button type="button" class="btn secondary block" style="margin-top:18px" data-act="sheet" data-type="connect">쇼핑 기록 연결 방식 보기</button><p class="caption" style="margin-top:12px">기록은 시연용 예시예요. 실제 연동에는 쇼핑몰 제휴와 사용자 동의가 필요해요.</p></div>`;
  }

  /* ── 내 코디 지도: 퍼스널 컬러 · 체형 · 스타일에 맞는 색과 옷을 한눈에 (채팅 없음) ── */
  const bodyTips = {'하체 중심': '곧게 떨어지는 와이드·스트레이트 하의와 밝은 상의가 균형을 잡아줘요', '상체 중심': '플리츠·와이드 하의로 아래에 볼륨을 더하면 균형이 맞아요', 직선형: '셔링·플리츠처럼 부드러운 디테일이 잘 어울려요', 곡선형: '슬랙스·재킷처럼 라인이 깔끔한 옷이 잘 맞아요', 균형형: '대부분의 핏이 무난해요. 취향대로 골라도 좋아요'};
  function viewFitmap() {
    if (!hasProfile()) return `<div class="page fit"><header class="head"><h1 class="page-title">내 코디 지도</h1><p class="lead">퍼스널 컬러와 체형, 좋아하는 스타일을 알려주면<br>나한테 잘 맞는 색과 옷을 지도로 보여줘요.</p></header><button type="button" class="btn primary block" data-act="editProfile">내 정보 입력하기</button></div>`;
    const ownedSet = new Set(W.owned()), pal = tonePalette[profile.personalColor];
    const pool = [...new Map([...W.catalog, ...W.owned().map(id => W.item(id))].filter(i => i && (!i.sold || ownedSet.has(i.id))).map(i => [i.id, i])).values()];
    const cols = W.slots.map(sl => ({sl, items: pool.filter(i => i.slot === sl.id).sort((x, y) => fitScore(y) - fitScore(x) || (ownedSet.has(y.id) - ownedSet.has(x.id))).slice(0, 4)}));
    const chips = [profile.personalColor, profile.bodyShape, ...profile.styles.slice(0, 3)].filter(Boolean);
    return `<div class="page fit"><header class="head" style="padding-bottom:6px"><h1 class="page-title">내 코디 지도</h1><div class="me-chips">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div></header>
      ${profile.personalColor ? `<div class="section"><h3>잘 받는 색</h3><span>${esc(profile.personalColor)}</span></div>${pal ? `<div class="swatch-row">${pal.map(n => `<span class="sw" style="--c:${garmentColors[n][0]}"><i></i>${n}</span>`).join('')}</div>` : '<p class="caption">뉴트럴은 어떤 색이든 무난해요.</p>'}` : ''}
      ${profile.bodyShape && bodyTips[profile.bodyShape] ? `<div class="section"><h3>핏 포인트</h3><span>${esc(profile.bodyShape)}</span></div><p class="tip">${esc(bodyTips[profile.bodyShape])}</p>` : ''}
      <div class="section"><h3>나한테 맞는 옷</h3><span>눌러서 LOOK에 담기</span></div>
      <div class="fmap">${cols.map(({sl, items}) => `<div class="fcol"><b>${sl.label}</b>${items.map((i, k) => `<button type="button" class="fm ${fitScore(i) > 0 ? 'good' : ''} ${session && session.slots[i.slot] === i.id ? 'got' : ''}" data-act="pickFit" data-id="${i.id}" aria-label="${esc(i.name)} LOOK에 담기"><span class="photo">${visual(i)}</span><small>${ownedSet.has(i.id) ? '내 옷' : esc(i.kind || '')}</small>${k === 0 && fitScore(i) > 0 ? '<i class="fitb">추천</i>' : ''}</button>`).join('')}</div>`).join('')}</div>
      <button type="button" class="btn primary block" style="margin-top:20px" data-act="fitMake">${svg('sparkle')}이 지도로 한 벌 만들기</button>
      <p class="caption" style="margin-top:12px;text-align:center">입력한 정보로 만든 취향 제안이에요. 몸에 대한 평가가 아니에요.</p></div>`;
  }

  /* ── 바텀시트 ────────────────────────────── */
  function sheetContent({type, id}) {
    const item = id && W.item(id) ? {...W.item(id), description: describe[id] || [W.item(id).color, W.item(id).style].filter(Boolean).join(' · ')} : null;
    if (type === 'product') {
      const mineIt = owned(item), entry = state.look.find(e => e.id === id), info = mineIt ? (factsByKind[item.kind] ? {material: factsByKind[item.kind][0], fit: factsByKind[item.kind][1], review: ''} : null) : infoOf(item);
      const sims = alternativesFor(item, 8).filter(a => !owned(a) && (a.kind === item.kind || similarity(a, item) >= 3)).slice(0, 3), ootdWith = item.sold ? [] : Object.keys(people).flatMap(pid => W.outfits(pid).map((o, i) => ({o, pid, i})).filter(x => Object.values(x.o.slots).includes(item.id))).slice(0, 6), offers = mineIt || item.sold ? [] : offersOf(item), best = offers[0], pair = mineIt ? [] : detailPairFor(item);
      const restocked = (store.get('otgalpi.v3.restock') || []).includes(id), nm = m => (m.kind || m.name.replace(/^내 /, '')), wa2 = w => jong(w) ? '과' : '와';
      const ref = W.owned().map(x => W.item(x)).filter(Boolean).filter(m => m.id !== id).sort((x, y) => (y.kind === item.kind ? 2 : 0) + (y.slot === item.slot ? 1 : 0) - (x.kind === item.kind ? 2 : 0) - (x.slot === item.slot ? 1 : 0))[0], rk = ref && nm(ref);
      const mm = info && info.review.match(/(\d+)명 중 (\d+)명 “(.+)”/), size = item.slot === 'shoes' && info && /좁은/.test(info.fit) ? `내 ${rk || '신발'} 사이즈에서 반 사이즈 업이 편해요` : rk ? `내 ${rk} 사이즈 그대로 골라도 괜찮아요` : '평소 사이즈로 골라도 괜찮아요';
      const CARE = {니트: '울 세제로 손세탁하고 눕혀서 말려요', 데님: '뒤집어서 찬물에 세탁해요', 슬랙스: '세탁망에 넣어 약하게 돌리고 스팀으로 펴요', 셔츠: '가볍게 다림질하면 깔끔해요', 후디: '뒤집어서 찬물에 세탁해요', 재킷: '드라이클리닝이 좋고 옷걸이에 걸어 둬요', 스커트: '손세탁하고 걸어서 말리면 주름이 살아 있어요', 스니커즈: '물세탁 대신 오염만 닦아 줘요', 부츠: '마른 천으로 닦고 통풍되는 곳에 둬요', 로퍼: '마른 천으로 닦고 슈트리를 넣어 둬요', 토트백: '겉면만 닦고 눌리지 않게 보관해요', 숄더백: '겉면만 닦고 모양을 잡아 보관해요'};
      const R = item.real, pc = profile.personalColor, tf = toneFit(item), sameColor = R && W.owned().map(x => W.item(x)).filter(Boolean).find(m => m.slot === item.slot && m.color === item.color);
      const est = R && profile.height && profile.weight ? R.sizes[Math.min(R.sizes.length - 1, (profile.weight < 52 ? 1 : profile.weight < 62 ? 2 : profile.weight < 72 ? 3 : profile.weight < 84 ? 4 : 5) + (profile.height >= 180 ? 1 : 0))] : '';
      const rows = R ? [
        ['컬러', tf === true ? `${pc}엔 ${item.color}${ga(item.color)} 잘 받아요` : tf === false ? `${pc}엔 ${item.color}보다 다른 색이 더 잘 받아요` : `${R.colors.join(', ')} 구성이에요`, sameColor ? `내 ${sameColor.kind}와 같은 ${item.color} 계열이에요` : `내 옷장엔 ${item.color} ${slotLabel(item.slot)}가 아직 없어요`],
        ['사이즈', est ? `키 ${profile.height}cm, ${profile.weight}kg이면 ${est}${/[ML]$/.test(est) ? '이' : '가'} 무난해요` : size, est ? `${R.sizes[0]}부터 ${R.sizes[R.sizes.length - 1]}까지 있어요` : rk ? `내 ${rk} 기준이에요` : ''],
        ['기장·핏', `${R.length}, ${R.fit} 핏이에요`, bodyNote(item)],
        ['후기', `후기 ${R.reviews.toLocaleString('ko-KR')}개, 평점 ${R.score}예요`, `${item.shop} 기준이에요`]
      ] : info ? (mineIt ? [
        ['소재', `${info.material.replace(/ · /g, ', ')}이에요`, `내가 산 ${item.kind || '옷'} 기준이에요`],
        ['핏', `${info.fit.replace(/ · /g, ', ')}`, item.slot === 'shoes' && /좁은/.test(info.fit) ? '내가 신을 땐 반 사이즈 업이 편했어요' : '내가 입는 사이즈 그대로예요']
      ] : [
        ['소재', `${info.material.replace(/ · /g, ', ')}이에요`, rk ? `내 ${rk}${wa2(rk)} 비슷하게 관리하면 돼요` : ''],
        ['핏', `${info.fit.replace(/ · /g, ', ')}`, size],
        ['후기', mm ? `나와 비슷한 체형 ${mm[1]}명 중 ${mm[2]}명이 “${mm[3]}”라고 했어요` : info.review.replace(/ · /g, ', '), '']
      ]) : [];
      /* 프로필(퍼스널컬러·체형)에서 나온 조언은 목록 맨 위에 보인다(무신사 실상품은 위 rows에 이미 들어 있다) */
      const pers = [];
      if (!mineIt && !R && hasProfile()) {
        if (tf === true) pers.push(['컬러', `${pc}엔 ${item.color}${ga(item.color)} 잘 받아요`, `내 퍼스널컬러 ${pc} 기준이에요`]);
        else if (tf === false) pers.push(['컬러', `${pc}엔 ${item.color}보다 ${tonePalette[pc].filter(c => c !== item.color).slice(0, 2).join('·')} 계열이 더 잘 받아요`, `내 퍼스널컬러 ${pc} 기준이에요`]);
        else if (pc === '뉴트럴') pers.push(['컬러', '뉴트럴은 어떤 색이든 무난하게 받아요', '내 퍼스널컬러 뉴트럴 기준이에요']);
        const bn = bodyNote(item); if (bn) pers.push(['체형', bn, `${profile.bodyShape} 기준이에요`]);
      }
      const rowsAll = [...pers, ...rows];
      const k0 = pair[0] && nm(pair[0]), head =mineIt ? (info ? `${info.fit.replace(/ · /g, ', ')}이에요` : item.name) : item.sold ? '지금은 품절이에요, 비슷한 옷을 봐요' : k0 ? `내 ${k0}${wa2(k0)} 같이 입으면 완성돼요` : `내 옷장에 없던 ${item.kind || '옷'}이에요`;
      const body = [mineIt ? '' : whisperOf(item), entry && !mineIt ? `${ago(entry.savedAt) || '방금'} 찜했어요` : ''].filter(Boolean).join('. ');
      const liked = isSaved(id), likeBtn = `<button type="button" class="pd2-like" aria-pressed="${liked}" aria-label="${liked ? '찜 빼기' : '찜하기'}" data-act="toggleLike" data-id="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.200l-1.300-1.200C5.600 15.400 2.500 12.600 2.500 9.100 2.500 6.300 4.700 4 7.500 4c1.600 0 3.100.7 4.500 2.200C13.400 4.700 14.900 4 16.500 4c2.800 0 5 2.300 5 5.100 0 3.500-3.100 6.300-8.200 10.900z" fill="${liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg></button>`;
      const chips = [item.style, item.color, item.kind].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('');
      const trio = mineIt ? [] : [pair[0], item, pair[1]].filter(Boolean);
      const photo = (m, i, n) => m.id === id ? `<div class="pd2-pt me"><span class="pd2-ph me">${cutImg(m)}</span><small>${esc(m.name)}</small><em>보는 중</em></div>` : `<button type="button" class="pd2-pt" data-act="product" data-id="${m.id}" aria-label="${esc(m.name)} 보기"><span class="pd2-ph">${cutImg(m)}</span><small>${esc(m.name)}</small><em>${owned(m) ? '' : won(m.price)}</em></button>`;
      const colorNote = !pc ? '퍼스널 컬러를 알려주면 비교해 드려요.' : tf === true ? pc + ' 팔레트에 ' + item.color + ' 계열이 포함돼요.' : tf === false ? item.color + '은 ' + pc + ' 팔레트 밖의 색이에요.' : '이 색의 톤 정보가 부족해 비교하기 어려워요.';
      const bodyTip = bodyNote(item);
      const fitDetail = R?.fit || info?.fit;
      const comparable = W.owned().map(x => W.item(x)).find(m => m && m.id !== id && m.kind === item.kind && Number.isFinite(m.lengthCm) && Number.isFinite(item.lengthCm));
      const lengthDiff = comparable && item.lengthCm - comparable.lengthCm;
      const lengthNote = comparable ? `내 ${comparable.name}(총장 ${comparable.lengthCm}cm)보다 ${Math.abs(lengthDiff)}cm ${lengthDiff < 0 ? '짧아요' : lengthDiff > 0 ? '길어요' : '차이 없어요'} (총장 ${item.lengthCm}cm).` : '';
      const shapeNote = !profile.bodyShape ? '체형 정보를 알려주면 핏 포인트를 볼 수 있어요.' : profile.bodyShape + ' 기준 · ' + (bodyTip || (fitDetail ? `${fitDetail.replace(/ · /g, ', ')}이에요.` : '핏 정보가 부족해요.'));
      const closetNote = lengthNote || (pair[0] ? '내 ' + nm(pair[0]) + wa2(nm(pair[0])) + ' 함께 입어볼 수 있어요.' : '함께 입을 옷을 옷장에 추가해 보세요.');
      return [item.name, `<div class="pd2 receipt-detail">
        <article class="receipt-paper">
          <div class="receipt-hero${item.sold ? ' soldout' : ''}">${cutImg(item)}${item.sold ? '<span class="receipt-sold">SOLD OUT</span>' : ''}</div>
          <div class="receipt-product"><span>${esc(mineIt ? '' : brandOf(item))}</span><h2>${esc(item.name)}</h2><p>${esc([item.color, item.kind, item.style].filter(Boolean).join(' / '))}</p></div>
          <section class="receipt-personal"><h3>나에게 어울릴까?</h3><div class="receipt-note"><b>퍼스널 컬러</b><p>${esc(colorNote)}</p></div><div class="receipt-note"><b>체형 · 핏</b><p>${esc(shapeNote)}</p></div><div class="receipt-note"><b>내 옷장</b><p>${esc(closetNote)}</p></div>${(!profile.personalColor || !profile.bodyShape) ? '<button type="button" class="receipt-style-link" data-act="editProfile">내 정보 채우기 ↗</button>' : ''}</section>
          ${!mineIt && !item.sold ? `<button type="button" class="receipt-mix" data-act="popMix" data-id="${esc(id)}"><span>이 옷으로 코디하기</span><i>›</i></button>` : ''}
          ${pair.length ? `<section class="receipt-pairs"><h3>내 옷과 어울려요</h3><div class="receipt-pair-list">${pair.slice(0, 2).map(m => `<button type="button" data-act="product" data-id="${esc(m.id)}" aria-label="${esc(m.name)} 보기"><span>${cutImg(m)}</span><b>${esc(nm(m))}</b></button>`).join('')}</div></section>` : ''}
          ${R ? `<section class="receipt-facts"><small>ITEM DETAILS</small>${R.fit ? `<p><span>핏</span><b>${esc(R.fit)}</b></p>` : ''}${R.length ? `<p><span>기장</span><b>${esc(R.length)}</b></p>` : ''}${R.sizes?.length ? `<p><span>사이즈</span><b>${esc(R.sizes.join(' · '))}</b></p>` : ''}</section>` : ''}
          ${!mineIt && !item.sold && best ? `<section class="receipt-price"><h3>${R ? '판매가' : '판매처별 가격'}</h3><div class="receipt-offers">${offers.slice(0, 3).map(o => `<button type="button" data-act="buyNow" data-id="${esc(id)}" data-shop="${esc(o.shop)}"><span>${esc(o.shop)}${o.lowest && offers.length > 1 ? ' <em>최저가</em>' : ''}</span><b>${won(o.price)} <i>›</i></b></button>`).join('')}</div></section>` : ''}
          ${ootdWith.length ? `<section class="receipt-pairs"><h3>이 옷으로 입은 OOTD</h3><div class="alt-rail ootd-rail">${ootdWith.map(x => `<button type="button" class="alt" data-act="sheetLook" data-person="${esc(x.pid)}" data-i="${x.i}" aria-label="${esc(x.o.name)} 보기"><span class="photo">${lookImgHtml(x.o, state.explore.core)}</span>${esc(x.o.name)}</button>`).join('')}</div></section>` : ''}
          ${sims.length ? `<section class="receipt-pairs"><h3>비슷한 상품</h3><div class="alt-rail">${sims.map(a2 => `<button type="button" class="alt" data-act="product" data-id="${esc(a2.id)}" aria-label="${esc(a2.name)} 보기"><span class="photo">${visual(a2)}</span>${esc(a2.name)}<small>${won(a2.price)}</small></button>`).join('')}</div></section>` : ''}
          ${R ? `<p class="receipt-source">상품명, 가격, 핏, 기장과 사이즈는 ${esc(item.shop)}에서 ${esc(R.asOf)}에 가져온 정보예요. 스타일 조언은 옷장과 프로필을 바탕으로 한 제안이에요. <a href="${esc(R.url)}" target="_blank" rel="noopener">현재 상품 정보 확인 ↗</a></p>` : ''}
        </article>
        ${!mineIt ? `<div class="receipt-dock">${likeBtn}${item.sold ? `<button type="button" class="receipt-action" data-act="restock" data-id="${esc(id)}">${restocked ? '재입고 알림 끄기' : '재입고 알림'}</button>` : `<button type="button" class="receipt-action" data-act="buyNow" data-id="${esc(id)}" data-shop="${esc(best.shop)}">${won(best.price)} · 구매하기</button>`}</div>` : `<div class="receipt-dock receipt-dock-mine"><button type="button" class="receipt-action" data-act="popMix" data-id="${esc(id)}">이 옷으로 코디하기</button></div>`}
      </div>`];
      /* legacy product layout */
      return [item.name, `<div class="pd2">
        <div class="pd2-hero${item.sold ? ' soldout' : ''}">${visual(item)}<span class="pd2-brand">${esc(mineIt ? '내 옷' : brandOf(item))}</span>${item.sold ? '<span class="so-tag">품절</span>' : ''}</div>
        <p class="pd2-lead">${esc(head)}</p>
        ${item.sold || item.real ? '' : `<div class="pd2-list"><button type="button" class="pd2-link" data-act="popMix" data-id="${id}"><span>이 옷으로 코디하기</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`}
        ${rowsAll.length ? `<h5 class="pd2-sec">${mineIt ? '내가 산 옷 기준' : '내 기준'}</h5><div class="pd2-list">${rowsAll.map(([t, v, sub]) => `<div class="pd2-fact"><em>${t}</em><div><b>${esc(v)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>`).join('')}</div>` : ''}
        ${trio.length > 1 ? `<h5 class="pd2-sec">함께 입으면</h5><div class="pd2-trio">${trio.map((m, i) => photo(m, i, trio.length)).join('')}</div>` : ''}
        ${mineIt ? '' : item.sold ? '' : `<h5 class="pd2-sec">가격</h5><div class="pd2-list pd2-buy"><div class="pd2-price"><b>${won(best.price)}</b>${item.real ? `<s>${won(item.real.normalPrice)}</s>` : best.price < item.price ? `<s>${won(item.price)}</s>` : ''}<small>${esc(best.shop)} ${item.real ? `${item.real.discount}% 할인 중` : '최저가'}</small></div>${offers.map(o => `<button type="button" class="pd2-offer" data-act="buyNow" data-id="${id}" data-shop="${esc(o.shop)}"><span>${esc(o.shop)}</span><b>${won(o.price)}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div>`}
        ${ootdWith.length ? `<h5 class="pd2-sec">이 옷으로 입은 OOTD</h5><div class="alt-rail ootd-rail">${ootdWith.map(x => `<button type="button" class="alt" data-act="sheetLook" data-person="${x.pid}" data-i="${x.i}" aria-label="${esc(x.o.name)} 보기"><span class="photo">${lookImgHtml(x.o, state.explore.core)}</span>${esc(x.o.name)}</button>`).join('')}</div>` : ''}${sims.length ? `<h5 class="pd2-sec">비슷한 상품</h5><div class="alt-rail">${sims.map(a2 => `<button type="button" class="alt" data-act="product" data-id="${a2.id}" aria-label="${esc(a2.name)} 보기"><span class="photo">${visual(a2)}</span>${esc(a2.name)}<small>${won(a2.price)}</small></button>`).join('')}</div>` : ''}
        ${item.real ? `<p class="pd-foot">상품명, 가격, 후기, 사이즈 구성은 <a href="${item.real.url}" target="_blank" rel="noopener">무신사</a> 상품 페이지에서 ${item.real.asOf}에 가져왔어요. 사이즈 추천은 내 프로필 기준 예상이에요.</p>` : ''}
        <div class="pd2-bar${mineIt ? ' none' : ''}">${mineIt ? ''
          : item.sold ? `<div class="pd2-bp"><b class="gray">품절</b><small>지금은 살 수 없어요</small></div><button type="button" class="pd2-go" data-act="restock" data-id="${id}">${restocked ? '알림 끄기' : '재입고 알림'}</button>`
          : `<div class="pd2-bp"><b>${won(best.price)}</b><small>${esc(best.shop)} ${item.real ? '판매가' : '최저가'}</small></div><span class="pd2-acts">${likeBtn}${item.real ? '' : `<button type="button" class="pd2-go alt2" data-act="popMix" data-id="${id}">코디하기</button>`}<button type="button" class="pd2-go" data-act="buyNow" data-id="${id}" data-shop="${esc(best.shop)}">구매하기</button></span>`}</div></div>`];
    }
    if (type === 'diary') {
      const o = diaryOotd(id); if (!o) return ['내 다이어리', '<p class="sub">기록을 찾지 못했어요.</p>'];
      const picks = diaryPicks(o), monthDay = `${o.m}월 ${o.d}일`;
      return ['내 다이어리', `<article class="diary-detail"><div class="diary-photo"><img src="${o.img}" alt="${monthDay}에 등록한 내 코디"><span>${monthDay}</span></div><div class="diary-note"><small>먼털이의 코디 조언</small><p>${esc(diaryAdvice(o))}</p></div>${picks.length ? `<section class="diary-picks"><div><b>같이 두면 좋은 아이템</b><small>스티커를 누르면 상세를 볼 수 있어요</small></div><div class="diary-stickers">${picks.map(it => `<button type="button" data-act="product" data-id="${it.id}" aria-label="${esc(it.name)} 상세 보기"><span>${visual(it)}</span><em>${esc(it.kind || it.name)}</em></button>`).join('')}</div></section>` : ''}</article>`];
    }
    if (type === 'ootd') {
      const dr = state.ootdDraft || (state.ootdDraft = {img: '', items: []}), base = [...W.owned().map(x => W.item(x)), ...state.look.map(e => W.item(e.id))], more = dr.more ? W.catalog.filter(it => !it.sold) : [], pool = [...base, ...more].filter((it, i, a) => it && a.findIndex(z => z && z.id === it.id) === i).slice(0, dr.more ? 12 : 6);
      return ['OOTD 올리기', `<label class="oo-photo${dr.img ? ' has' : ''}">${dr.img ? `<img src="${dr.img}" alt="올린 사진">` : '<span class="oo-cam"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500A2.500 2.500 0 0 1 6.500 6H8l1.200-1.800A1 1 0 0 1 10 4h4a1 1 0 0 1 .8.200L16 6h1.500A2.500 2.500 0 0 1 20 8.500v8A2.500 2.500 0 0 1 17.500 19h-11A2.500 2.500 0 0 1 4 16.500z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/><circle cx="12" cy="12.500" r="3.200" fill="none" stroke="currentColor" stroke-width="1.700"/></svg><b>사진 올리기</b><small>찍거나 앨범에서 골라요</small></span>'}<input type="file" accept="image/*" hidden data-change="ootdFile"></label>
        <div class="oo-head"><h5 class="pd2-sec">입은 옷</h5><button type="button" class="oo-load${dr.more ? ' on' : ''}" data-act="ootdMore">${dr.more ? '접기' : '쇼핑 기록 불러오기'}</button></div><div class="oo-items">${pool.map(it => `<button type="button" class="oo-it${dr.items.includes(it.id) ? ' on' : ''}" data-act="ootdItem" data-id="${it.id}" aria-pressed="${dr.items.includes(it.id)}" aria-label="${esc(it.name)}"><span>${cutImg(it)}</span><small>${esc(fileName(it, owned(it)))}</small><i aria-hidden="true"></i></button>`).join('')}</div>
        <button type="button" class="btn primary block" data-act="ootdPost"${dr.img ? '' : ' disabled'}>올리기</button>`];
    }
    if (type === 'week') {
      const wk = state.week || (state.week = {files: [], phase: 'pick'});
      const WKC = {clean: ['#dbeafe', '#3b82f6'], senior: ['#e7e4fb', '#8b7cf6'], office: ['#d8eef2', '#2aa5b8'], minimal: ['#e8eaf0', '#6b7280'], vintage: ['#dcefe6', '#34a873']};
      const range = (() => { const e = new Date(), st = new Date(e - 6 * 864e5); return `${st.getMonth() + 1}월 ${st.getDate()}일 – ${e.getMonth() + 1}월 ${e.getDate()}일`; })();
      const chips = list => `<div class="wk-chips" aria-hidden="true">${list.map(([id, label], i) => `<span class="wk-chip" style="--bg:${WKC[id][0]};--dot:${WKC[id][1]};--r:${[-6, 5, -3, 7, -5][i % 5]}deg;--i:${i}"><i></i>${esc(label)}</span>`).join('')}</div>`;
      const stats = arr => `<div class="wk-stats">${arr.map(([n, l]) => `<div><b>${n}</b><small>${l}</small></div>`).join('')}</div>`;
      const allChips = chips(cores.map(c => [c.id, EN_NAME[c.id]]));
      if (wk.phase === 'pick') return ['일주일 OOTD', `<div class="wkx">${allChips}
        <h2 class="wk-title">이번 주 룩을<br>보여 주세요</h2><p class="wk-date">${range}</p>
        ${stats([[wk.files.length, '올린 사진'], [20, '최대 장수'], [7, '분석 기간(일)']])}
        <div class="wk-pick"><label class="wkc"><input type="file" accept="image/*" multiple hidden data-change="weekFiles"><i aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.500" y="5" width="17" height="14" rx="3.500" fill="none" stroke="currentColor" stroke-width="1.900"/><circle cx="9" cy="10.500" r="1.600" fill="currentColor"/><path d="M4.500 17l4.600-4.400 3.400 3.200 2.600-2.400 4.400 3.600" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg></i><b>갤러리에서<br>고르기</b><small>최대 20장</small></label><label class="wkc"><input type="file" accept="image/*" capture="environment" hidden data-change="weekFiles"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 8.500A2.500 2.500 0 016.500 6h1.600l1.200-1.600h5.400L15.900 6h1.600A2.500 2.500 0 0120 8.500v8A2.500 2.500 0 0117.500 19h-11A2.500 2.500 0 014 16.500z" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/><circle cx="12" cy="12.500" r="3.400" fill="none" stroke="currentColor" stroke-width="1.900"/></svg></i><b>지금<br>찍기</b><small>카메라로 바로</small></label></div>
        ${wk.files.length ? `<div class="wk-thumbs">${wk.files.map((f, i) => `<span class="wkt"><img src="${f.url}" alt=""><button type="button" data-act="weekDel" data-i="${i}" aria-label="사진 빼기">×</button></span>`).join('')}</div>` : ''}
        <button type="button" class="btn primary block wk-go" data-act="weekGo" ${wk.files.length ? '' : 'disabled'}>${wk.files.length ? `${wk.files.length}장 분석하기` : '사진을 먼저 올려 주세요'}</button>
        <p class="wk-priv">사진은 이 기기 안에서만 봐요</p></div>`];
      if (wk.phase === 'busy') return ['일주일 OOTD', `<div class="wkx busy">${allChips}<h2 class="wk-title">분석 중이에요</h2><p class="wk-date">AI가 ${wk.files.length}장의 OOTD를 보고 있어요</p><div class="wk-dots"><i></i><i></i><i></i></div></div>`];
      const seedStr = wk.files.map(f => f.name + f.size).join('|');
      const sc = cores.map(c => ({c, v: 20 + hash(seedStr + c.id) % 60})), tot = sc.reduce((x, y) => x + y.v, 0);
      const rk = sc.map(x => ({c: x.c, pct: Math.round(x.v / tot * 100)})).sort((x, y) => y.pct - x.pct), top = rk[0];
      const rec = rk.slice(1).filter(r => !follows.has(r.c.id)).slice(0, 2);
      return ['일주일 OOTD', `<div class="wkx done">${chips(rk.slice(0, 5).map(r => [r.c.id, `${EN_NAME[r.c.id]} ${r.pct}%`]))}
        <h2 class="wk-title">이번 주엔<br>${esc(EN_NAME[top.c.id])} 무드</h2><p class="wk-date">${esc(top.c.desc)}</p>
        ${stats([[`${top.pct}%`, esc(top.c.name)], [wk.files.length, '본 사진'], [rk.filter(r => r.pct >= 10).length, '발견한 무드']])}
        <h4 class="wk-h">팔로우하면 좋을 추구미</h4>
        <div class="wk-follow">${rec.map(r => `<div class="wk-fc"><span class="ph">${coreImg(r.c)}</span><div><b>${esc(r.c.name)}</b><small>${esc(r.c.desc)}</small></div><button type="button" class="pill ${follows.has(r.c.id) ? 'on' : ''}" data-act="follow" data-id="${r.c.id}">${follows.has(r.c.id) ? '팔로잉' : '팔로우'}</button></div>`).join('') || '<p class="sec-note">이미 좋은 추구미를 다 팔로우했어요.</p>'}</div>
        <button type="button" class="btn primary block wk-go" data-act="closeSheet">완료</button>
        <button type="button" class="btn secondary block" data-act="weekReset">다시 올리기</button>
        <p class="wk-priv">시연에서는 미리 정한 방식으로 분석해요</p></div>`];
    }
    if (type === 'folderName') {
      const em = id, changed = Boolean(folderNames[em]);
      return ['폴더 이름 바꾸기', `<p class="sub">${esc(em)} 폴더의 이름이에요. 담아 둔 옷은 그대로예요.</p>
        <label class="field"><span>폴더 이름</span><input class="input name-input" id="fn-in" type="text" maxlength="10" value="${esc(fname(em))}" placeholder="${esc(FOLDER_NAME[em])}"></label>
        <button type="button" class="btn primary block" data-act="folderNameSave" data-em="${esc(em)}">저장하기</button>
        ${changed ? `<button type="button" class="link center" style="margin-top:12px" data-act="folderNameReset" data-em="${esc(em)}">원래 이름으로 (${esc(FOLDER_NAME[em])})</button>` : ''}`];
    }
    if (type === 'tidy') {
      const {ents, why} = tidyPlan(), sugg = ents.filter(x => why.has(x.it.id));
      const picks = ents.filter(x => !why.has(x.it.id) && !x.it.sold && !owned(x.it) && toneFit(x.it) !== false).map(x => ({...x, pair: pairFor(x.it), wh: whisperOf(x.it)})).filter(x => x.pair.length).sort((x, y) => (y.wh ? 1 : 0) + y.pair.length - (x.wh ? 1 : 0) - x.pair.length).slice(0, 3);
      const wa = w => jong(w) ? '과' : '와';
      const top = picks.map(({it, pair}) => { const name = pair[0]?.name.replace(/^내 /, ''), why1 = name ? `내 ${name}${wa(name)} ${it.slot === 'bottom' ? '차분하게 입기 좋아요' : it.slot === 'top' ? '깔끔하게 어울려요' : it.slot === 'shoes' ? '함께 신기 좋아요' : '가볍게 매치하기 좋아요'}` : ''; return `<button type="button" class="tidy-pick-card" data-act="product" data-id="${esc(it.id)}"><span class="tidy-pick-image">${cutImg(it)}</span><span class="tidy-pick-copy"><small>${esc(brandOf(it))}</small><b>${esc(it.name)}</b><em>${esc(why1)}</em></span></button>`; }).join('');
      const rows = sugg.map(({it}) => `<div class="tidy-item"><span class="tidy-image">${cutImg(it)}</span><span class="tidy-copy"><b>${esc(it.name)}</b><em>${esc(why.get(it.id))}</em></span><button type="button" class="tidy-remove" data-act="tidyRemove" data-id="${esc(it.id)}" aria-label="${esc(it.name)} 빼기">빼기</button></div>`).join('');
      const intro = `<div class="tidy-intro"><h2>먼털이의 옷장 정리</h2><p>${ents.length ? `찜 ${ents.length}벌` : '담아둔 옷 없음'}</p></div>`;
      return ['옷장 맞춤 정리', `<div class="tidy-detail"><article class="receipt-paper tidy-paper">${intro}
        ${ents.length ? `${picks.length ? `<section class="tidy-section"><div class="tidy-heading"><h3>눈여겨볼 옷</h3><span>${picks.length}벌</span></div><div class="tidy-picks">${top}</div></section>` : ''}
        ${sugg.length ? `<section class="tidy-section"><div class="tidy-heading"><h3>다시 살펴볼 옷</h3><span>${sugg.length}벌</span></div><div class="tidy-items">${rows}</div></section>` : `<p class="tidy-empty">지금은 정리할 옷이 없어요.</p>`}
        <button type="button" class="tidy-clear" data-act="tidyClear">담은 옷 전부 비우기</button>` : `<p class="tidy-empty">마음에 드는 옷을 담으면 함께 살펴볼게요.</p>`}</article>${sugg.length ? `<div class="tidy-dock"><button type="button" class="tidy-action" data-act="tidyAuto"><svg class="tidy-duster-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m14.2 8.8 5.5-5.5a1.5 1.5 0 0 1 2.1 2.1l-5.5 5.5M12 9.5l2.2-.7 2.1 2.1-.7 2.2M11.5 10.2 4 10M11.5 11.8 3.5 13M12 13.2l-7 3.4M13 14.1 7.5 19M14.5 14.5 11 21M16 14.4 15 21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>추천한 ${sugg.length}벌 정리하기</span></button></div>` : ''}</div>`];
    }
    if (type === 'mixed') {
      if (session && !state.fitCustom && !isFit(session.slots)) session.slots = snapFit(session.slots);
      const its = lookItems().map(x => x.it), pid = session.personId, who = pid ? (people[pid] || {}).label || '' : '';
      const bySlot = {}; its.forEach(i => { bySlot[i.slot] = i; });
      const again = pid ? `data-act="mixCloset" data-person="${pid}"` : 'data-act="mix"';
      let cellN = 0; const fixedIds = (state.fitCustom && state.fitFixed) || [], cell = it => it ? `<button type="button" class="imc-it${it.sold ? ' is-sold' : ''}${fixedIds.includes(it.id) ? ' fixed' : ''}" style="--d:${(++cellN) * 130 + 380}ms" data-act="product" data-id="${it.id}" aria-label="${esc(it.name)}${it.sold ? ' (품절)' : ''}"><span class="fp-ph">${cutImg(it)}</span>${fixedIds.includes(it.id) ? '<i class="imc-fx" aria-label="고른 옷"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 12.500l4.200 4.200L18.500 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''}<small class="imc-pr">${owned(it) ? '' : it.sold ? '품절' : won(it.price)}</small>${it.sold ? '<i class="soldtag">품절</i>' : ''}</button>` : '<span></span>';
      const g = fitGender(bySlot), mdl = modelFor(bySlot, g);
      return [pid ? `${esc(who)} 옷으로 만든 코디` : '맞춤형 코디 추천', `<div class="imc"><div class="imc-bar"><div class="imc-input"><span data-text="${esc(fitAdvice(bySlot))}"></span><i aria-hidden="true"></i></div><button type="button" class="imc-send${state.fitSavedId ? ' saved' : ''}" data-act="fitSave" aria-label="${state.fitSavedId ? '저장됨, 코디 폴더 보기' : '코디 저장'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500h10a1 1 0 0 1 1 1V20.500l-6-4.300-6 4.300V4.500a1 1 0 0 1 1-1z" fill="${state.fitSavedId ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg></button></div>
        <div class="imc-ctl"><div class="imc-seg" role="radiogroup" aria-label="모델 성별"><button type="button" role="radio" aria-checked="${g === 'f'}" class="${g === 'f' ? 'on' : ''}" data-act="modelGender" data-v="f">여성</button><button type="button" role="radio" aria-checked="${g === 'm'}" class="${g === 'm' ? 'on' : ''}" data-act="modelGender" data-v="m">남성</button></div></div>
        ${(state.fitFixed && state.fitFixed.length) || pid ? '' : `<div class="imc-ctl imc-mine"><div class="imc-seg" role="radiogroup" aria-label="내 옷 사용"><span class="imc-seg-indicator" aria-hidden="true"></span>${[['auto', '알아서'], ['one', '내 옷 1벌 포함'], ['two', '내 옷 2벌 포함']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${(state.fitMine || 'auto') === v}" class="${(state.fitMine || 'auto') === v ? 'on' : ''}" data-act="fitMine" data-v="${v}">${l}</button>`).join('')}</div></div>`}
        <div class="imc-panel"><i class="imc-grip" aria-hidden="true"></i><div class="imc-grid"><div class="imc-col">${cell(bySlot.top)}${cell(bySlot.bottom)}</div><div class="imc-model${mdl ? '' : ' flat'}">${mdl ? `<img src="assets/model/${g}-${mdl}.png" alt="내 체형 가상 모델이 입은 코디" draggable="false" onerror="this.style.display='none'">` : [bySlot.top, bySlot.bottom, bySlot.shoes].filter(Boolean).map(it => `<span class="imc-fl">${cutImg(it)}</span>`).join('')}</div><div class="imc-col">${cell(bySlot.bag)}${cell(bySlot.shoes)}</div></div></div>${(() => { const buy = its.filter(i => !owned(i) && !i.sold), mineN = its.filter(i => owned(i)).length, soldN = its.filter(i => !owned(i) && i.sold).length, low = buy.reduce((t, i) => t + ((offersOf(i)[0] || i).price), 0), list = buy.reduce((t, i) => t + i.price, 0); return `<div class="imc-cost" aria-label="코디 총액"><div><span>새로 살 옷 <small>(${buy.length})</small></span><b>${won(low)}</b></div><div><span>내 옷 <small>(${mineN})</small></span><b>0원</b></div>${soldN ? `<div><span>품절 <small>(${soldN})</small></span><b>제외</b></div>` : ''}<div class="ic-total"><span>총액</span><b>${won(low)}</b></div></div>`; })()}
        <p class="imc-note">${mdl ? '가상 모델이라 실제 핏과 다를 수 있어요' : '고른 옷 그대로 겹쳐 봤어요'}</p></div>
        ${(() => { const n = its.filter(i => !owned(i) && !i.sold).length, fx = state.fitFixed && state.fitFixed.length; return `${n ? '<button type="button" class="btn primary block" data-act="mixKeep">같이 코디된 상품 담기</button>' : ''}<button type="button" class="btn ${n ? 'secondary' : 'primary'} block" ${again}>${fx ? '다른 조합 보기' : '다시 섞기'}</button>${state.fitSavedId ? `<button type="button" class="link center" style="margin-top:12px" data-act="fitDelete" data-id="${state.fitSavedId}">저장한 코디 지우기</button>` : ''}`; })()}`];
    }
    if (type === 'saved') return ['저장했어요', `<div class="saved-prev">${collage(session.slots, {compact: true})}</div><p class="sub">‘${esc(session.name || '내 LOOK')}’을 MY의 <b>저장한 LOOK</b>에 담았어요.</p><button type="button" class="btn primary block" data-act="goSaved">MY에서 보기</button><button type="button" class="btn secondary block" data-act="closeSheet">계속 만들기</button>`];
    if (type === 'reason') {
      const d = state.reasonDraft || {reason: '', note: ''}, it = W.item(id);
      return ['어느 폴더에 담을까요?', `<p class="sub">${esc(it.name)}<br>이모지가 폴더예요. 옷장에서 이모지별로 모아 볼 수 있어요.</p>
        <div class="opt-list">${EMOJI.map(([em, r]) => `<button type="button" class="opt" aria-pressed="${d.reason === r}" data-act="pickReason" data-v="${esc(r)}"><span>${em} ${esc(fname(em))}</span><small>${d.reason === r ? '선택됨' : ''}</small></button>`).join('')}</div>
        <label class="field"><span>한 줄 메모 (선택)</span><input class="input" maxlength="40" data-note value="${esc(d.note)}" placeholder="예: 다음 달 월급 받으면"></label>
        <button type="button" class="btn primary block" data-act="saveReason" data-id="${id}">${isSaved(id) ? '수정하기' : '저장하기'}</button>`];
    }
    if (type === 'slot') {
      const cur = W.item(session.slots[id]), ownedSet = new Set(W.owned()), seen = new Set(), list = [];
      const add = i => { if (i && i.slot === id && !seen.has(i.id) && (!i.sold || i.id === cur?.id)) { seen.add(i.id); list.push(i); } };
      add(cur); add(W.item(session.original[id])); W.owned().forEach(p => add(W.item(p))); W.pool(id, savedIds()).forEach(p => add(W.item(p)));
      const base = cur || W.item(session.original[id]);
      if (base) alternativesFor(base, 6).forEach(add); else W.catalog.filter(c => c.slot === id).forEach(add);
      list.sort((x, y) => ownedSet.has(y.id) - ownedSet.has(x.id) || fitScore(y) - fitScore(x));
      return ['이 옷 대신 쓸 옷', `<p class="sub">내 옷을 고르면 사지 않아도 돼요.</p>
        <div class="pick-grid">${list.map(i => `<button type="button" class="pick" aria-pressed="${i.id === cur?.id}" data-act="pickSlot" data-slot="${id}" data-id="${i.id}"><span class="photo">${visual(i)}</span><b>${esc(i.name)}</b><small>${ownedSet.has(i.id) ? '내 옷 · 0원' : i.sold ? '품절' : won(i.price)}${session.original[id] === i.id ? ' · 원래 옷' : ''}</small></button>`).join('')}</div>
        <button type="button" class="btn primary block" data-act="closeSheet">완료</button>`];
    }
    if (type === 'budget') return ['예산 안에서 보기', `<p class="sub">정한 금액 안에서만 보여 드려요. 체크를 끄면 언제든 해제돼요.</p>
      ${customElements.get('ion-input') ? `<ion-input id="bg-amt" mode="ios" fill="outline" label="이번 달 예산 (만원)" label-placement="stacked" type="number" inputmode="numeric" min="1" value="${budget.amount ? budget.amount / 10000 : 20}"></ion-input>` : `<label class="field"><span>이번 달 예산 (만원)</span><input class="input" id="bg-amt" type="number" inputmode="numeric" min="1" value="${budget.amount ? budget.amount / 10000 : 20}"></label>`}
      <button type="button" class="btn primary block" style="margin-top:16px" data-act="saveBudget">적용하기</button>`];
    if (type === 'check') {
      const items = lookItems().map(x => x.it), buyable = items.filter(i => !owned(i) && !i.sold);
      if (!buyable.length) return ['새로 살 옷이 없어요', '<p class="sub">내 옷장에 있는 옷으로 모두 입을 수 있어요.</p><button type="button" class="btn primary block" data-act="closeSheet">확인</button>'];
      const {selected, purchase, totals} = studioSummary(), left = budgetLeft(), saved = Math.max(0, (totals.original || 0) - purchase);
      const budgetMsg = left === null ? '' : purchase <= left ? `이번 달 예산 안이에요` : `예산보다 ${won(purchase - left)} 넘어요`;
      const alts = it => { const seen = new Set([it.id]), out = []; [...W.owned().map(id => W.item(id)), ...alternativesFor(it, 4)].forEach(c => { if (c && c.slot === it.slot && !seen.has(c.id) && (!c.sold || owned(c))) { seen.add(c.id); out.push(c); } }); return out.slice(0, 5); };
      return ['구매할 옷 확인', `<div class="plan-total"><div class="namerow">${state.nameEdit ? `<input class="name-input" data-change="codiName" maxlength="20" value="${esc(codiName())}" aria-label="코디 이름">` : `<b>${esc(codiName())}</b><button type="button" class="pencil" data-act="editName" aria-label="이름 고치기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg></button>`}</div></div>

        <div class="checklist">${items.map(i => { const mine = owned(i), later = session.held.has(i.id), tip = tipOf(i), open = state.planOpen === i.id, slot = i.slot;
          return `<div class="crow ${open ? 'open' : ''}"><button type="button" class="crow-main" data-act="planOpen" data-id="${i.id}" aria-expanded="${open}" aria-label="${esc(i.name)} · 다른 옷 보기"><span class="photo">${visual(i)}</span><span class="ct"><b>${esc(i.name)}</b><small>${mine ? '내 옷이라 0원' : i.sold ? '품절' : won(i.price)}${tip ? ' · ' + esc(tip.text) : ''}</small>${checkLine(i)}</span></button>

          ${open ? `<div class="palts" role="group" aria-label="바꿀 옷">${alts(i).map(c => `<button type="button" data-act="planPick" data-slot="${slot}" data-id="${c.id}"><span class="photo">${visual(c)}</span><small>${owned(c) ? '' : won(c.price)}</small></button>`).join('') || '<p class="watch2">바꿀 만한 옷이 아직 없어요</p>'}</div>` : ''}</div>`; }).join('')}</div>
        <div class="sum-row"><span>합계 · 상품 ${selected.length}개</span><b>${won(purchase)}</b></div>${budgetMsg ? `<p class="sum-note">${esc(budgetMsg)}</p>` : ''}
        <button type="button" class="btn primary block" style="margin-top:14px" data-act="finishCheck">${selected.length ? '구매하러 가기' : '좋아요'}</button>`];
    }
    if (type === 'purchase') {
      const {selected, purchase} = studioSummary(), shops = [...new Set(selected.map(i => i.shop))];
      return ['판매처로 이동', `<p class="sub">살게요로 정한 옷이에요. 결제는 각 판매처에서 해요.</p>
        ${shops.map(shop => { const list = selected.filter(i => i.shop === shop); return `<section class="buy-group"><header><b>${esc(shop)}</b><span class="num">${list.length}개 · ${won(list.reduce((t, i) => t + i.price, 0))}</span></header>
          ${list.map(i => `<div class="buy-row plain"><span class="photo">${visual(i)}</span><div><strong>${esc(i.name)}</strong></div><b class="num">${won(i.price)}</b></div>`).join('')}
          <button type="button" class="btn dark block" data-act="goShop" data-shop="${esc(shop)}">${esc(shop)}에서 결제하기</button></section>`; }).join('')}
        <div class="buy-total"><span>총 금액</span><b class="num">${won(purchase)}</b></div>
        <p class="caption">시연 화면이에요. 실제 결제는 되지 않아요.</p>
        <button type="button" class="btn primary block" style="margin-top:12px" data-act="doneLook">완료</button>`];
    }
    if (type === 'folders') { const entry = state.look.find(e => e.id === id); return ['어느 폴더에 담을까요?', `<p class="sub">${esc(item.name)}</p><div class="opt-list">${[null, ...folders].map(n => `<button type="button" class="opt" aria-pressed="${entry.folder === n}" data-act="chooseFolder" data-id="${id}" data-name="${n === null ? '' : esc(n)}"><span>${n ? esc(n) : '미분류'}</span><small>${entry.folder === n ? '선택됨' : ''}</small></button>`).join('')}</div><button type="button" class="btn primary block" data-act="doneFolder">저장하고 MY 보기</button>`]; }
    if (type === 'checkout') return ['담아둔 옷의 판매처', `<p class="sub">가격과 판매 상태는 시연용이에요.</p><div class="opt-list">${state.look.map(e => { const p = W.item(e.id); return `<button type="button" class="opt" data-act="sheet" data-type="seller" data-id="${p.id}"><span>${esc(p.name)}</span><small>${esc(p.shop)} · ${p.sold ? '품절' : won(p.price)}</small></button>`; }).join('')}</div>`];
    if (type === 'seller') { const by = state.buy && state.buy.id === item.id ? state.buy : (offersOf(item)[0] || {shop: item.shop, price: item.price}); return [item.name, `<div class="photo hero-photo sm${item.sold ? ' soldout' : ''}">${visual(item)}${item.sold ? '<span class="so-tag">품절</span>' : ''}</div><p class="sub">${esc(by.shop)} · ${won(by.price)}${by.lowest ? ' · 최저가' : ''}</p>
      ${item.sold ? `<div class="note glass"><p>지금은 품절이에요. 재입고 알림을 받거나 비슷한 옷을 골라 볼 수 있어요.</p></div><button type="button" class="btn primary block" data-act="restock" data-id="${item.id}">${(store.get('otgalpi.v3.restock') || []).includes(item.id) ? '재입고 알림 받는 중' : '재입고 알림 받기'}</button>`
      : `<button type="button" class="btn primary block" data-act="buyGo" data-id="${item.id}">${esc(by.shop)}에서 ${won(by.price)}에 구매</button><p class="caption" style="margin-top:10px;text-align:center">시연 화면이에요. 실제 결제는 되지 않아요.</p>`}`]; }
    if (type === 'month') {
      const m = histMonths().find(x => x.key === id); if (!m) return ['지난 기록', ''];
      return [`${m.y}년 ${m.m}월의 룩`, `<p class="sub">이 달에는 <b>${esc(cores.find(c => c.id === m.core).name)}</b> 무드를 가장 많이 입었어요. 시연용 기록이에요.</p><div class="hm-list">${m.looks.map(l => `<div class="hm-it"><span class="hm-ph"><img src="${l.img}" alt=""></span><span class="hm-tx"><b>${esc(EN_NAME[l.core])}</b><small>${m.m}월 ${l.day}일 · ${esc(cores.find(c => c.id === l.core).name)}</small></span></div>`).join('')}</div>`];
    }
    if (type === 'archive') { const rec = archives.find(a => a.date === id); return [`${rec.date.slice(0, 4)}년의 취향`, `<p class="sub">가져올 옷을 고르면 찜에 담겨요.</p><div class="opt-list">${rec.items.map(pid => `<label class="opt"><span>${esc(W.item(pid).name)}${isSaved(pid) ? ' · 이미 담김' : ''}</span><input type="checkbox" value="${pid}" data-change="importCount" ${isSaved(pid) ? 'disabled' : ''}></label>`).join('')}</div><button type="button" class="btn primary block" id="import-btn" data-act="importArchive" disabled>선택한 옷을 담기</button>`]; }
    if (type === 'connect') return ['쇼핑 기록 연결', '<p class="sub">쇼핑 기록을 연결하려면 쇼핑몰 제휴와 사용자 동의가 필요해요. 이 시연에서는 날짜별 예시 기록을 볼 수 있어요.</p>'];
    if (type === 'register') return ['내 옷 등록', `<form data-submit="register"><label class="field"><span>옷 이름</span><input class="input" name="name" required maxlength="48" placeholder="예: 크림 라운드 니트"></label>
      <label class="field"><span>종류</span><select class="input" name="slot" required>${W.slots.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}</select></label>
      <div class="two"><label class="field"><span>색상</span><input class="input" name="color" maxlength="24" placeholder="예: 아이보리"></label><label class="field"><span>스타일</span><input class="input" name="style" maxlength="24" placeholder="예: 미니멀"></label></div><button type="submit" class="btn primary block">내 옷 등록하기</button></form>`];
    return ['', ''];
  }
  function renderSheets(restoreScroll) {
    const cur = state.sheets.at(-1);
    if (!cur) { sheetsEl.hidden = true; sheetsEl.innerHTML = ''; return; }
    if (cur.type === 'ootd') {
      const dr = state.ootdDraft || (state.ootdDraft = {img: '', items: []});
      sheetsEl.hidden = false;
      sheetsEl.innerHTML = `<section class="ootd-camera" role="dialog" aria-modal="true" aria-label="오늘의 코디 등록">
        <header class="ootd-camera-head"><button type="button" data-act="closeSheet" aria-label="닫기">×</button><h2>오늘의 코디</h2>${dr.img ? '<button type="button" class="ootd-camera-done" data-act="ootdPost">완료</button>' : '<span></span>'}</header>
        <div class="ootd-camera-frame">${dr.img ? `<img src="${dr.img}" alt="선택한 코디 사진">` : '<div class="ootd-camera-demo"><img src="assets/ootd-camera-demo.jpg" alt=""><svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><ellipse cx="352" cy="158" rx="70" ry="88"/><path d="M282 252 Q351 278 422 252 M282 252 Q232 272 207 335 L159 510 M422 252 Q473 269 500 332 L533 499 M264 287 L247 573 Q350 592 452 573 L438 287 M275 607 L249 844 L262 1095 M420 607 L458 844 L464 1095"/></svg><p class="ootd-guide-hint">가이드에 맞춰 촬영하면<br>더 정확하게 분석할 수 있어요</p></div>'}</div>
        <div class="ootd-camera-controls"><button type="button" class="ootd-gallery" data-act="demoGalleryOpen" aria-label="갤러리에서 사진 선택"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m4 17 5-5 3 3 3-3 5 5"/></svg></button>${dr.img ? '<button type="button" class="ootd-retake" data-act="ootdRetake" aria-label="다시 찍기"><span>다시 찍기</span></button>' : '<button type="button" class="ootd-shutter" data-act="demoCapture" aria-label="카메라로 촬영"><span></span></button>'}<span class="ootd-control-spacer"></span></div>
        ${dr.demoGallery ? demoGallery() : ''}
      </section>`;
      sheetsEl.querySelector('.ootd-camera-head button').focus({preventScroll: true});
      return;
    }
    if (cur.type === 'ootdComplete') {
      const entry = diaryOotd(cur.id) || previewOotd();
      const date = `${entry.y}.${String(entry.m).padStart(2, '0')}.${String(entry.d).padStart(2, '0')}`;
      sheetsEl.hidden = false;
      sheetsEl.innerHTML = `<section class="ootd-complete" role="dialog" aria-modal="true" aria-labelledby="ootd-complete-title">
        <button type="button" class="oc-close" data-act="closeSheet" aria-label="닫기">×</button>
        <div class="oc-folder"><div class="oc-tab">my diary</div><div class="oc-sheets" aria-hidden="true"></div><article class="oc-page">
          <h2 id="ootd-complete-title" class="oc-saved">OOTD Saved</h2>
          <div class="oc-composition"><figure class="oc-polaroid"><span class="oc-clip" aria-hidden="true"></span><img src="${esc(entry.img)}" alt="등록한 오늘의 코디"><figcaption>${date}</figcaption></figure>
            <button type="button" class="oc-advice" data-act="ootdViewAdvice" data-id="${esc(entry.id)}" aria-label="먼털이의 코디 조언 확인하기"><span class="oc-blur" aria-hidden="true">${esc(diaryAdvice(entry))}</span><span class="oc-question" aria-hidden="true">?</span></button>
          </div>
          <button type="button" class="oc-diary-button" data-act="ootdViewAdvice" data-id="${esc(entry.id)}">${state.onboardingComplete ? '다이어리 보기' : '맞춤형 코디 조언 보기'} <span aria-hidden="true">↗</span></button>
        </article></div>
      </section>`;
      sheetsEl.querySelector('.oc-advice').focus({preventScroll: true});
      return;
    }
    const [title, body] = sheetContent(cur), prev = sheetsEl.querySelector('.sheet')?.scrollTop || 0;
    sheetsEl.hidden = false;
    const existing = ['mixed', 'tidy'].includes(cur.type) ? sheetsEl.querySelector(`.sheet[data-sheet-type="${cur.type}"]`) : null;
    if (restoreScroll && existing) {
      const header = existing.querySelector('.sheet-head');
      const oldSeg = existing.querySelector('.imc-mine .imc-seg');
      header.querySelector('h3').textContent = title;
      while (header.nextSibling) header.nextSibling.remove();
      header.insertAdjacentHTML('afterend', body);
      const newSeg = existing.querySelector('.imc-mine .imc-seg');
      if (oldSeg && newSeg) {
        const selected = newSeg.querySelector('button.on')?.dataset.v;
        newSeg.replaceWith(oldSeg);
        oldSeg.querySelectorAll('button').forEach(b => { const on = b.dataset.v === selected; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        requestAnimationFrame(() => positionMineIndicator(oldSeg));
      }
      existing.scrollTop = prev;
      if (cur.type === 'mixed') mountFit();
      return;
    }
    sheetsEl.innerHTML = `<section class="sheet" data-sheet-type="${esc(cur.type)}" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="handle" aria-hidden="true"></div><header class="sheet-head"><h3 id="sheet-title">${esc(title)}</h3>${iconBtn('close', '닫기', 'closeSheet')}</header>${body}</section>`;
    if (restoreScroll) sheetsEl.querySelector('.sheet').scrollTop = prev;
    sheetsEl.querySelector('.icon-btn').focus({preventScroll: true});
    if (cur.type === 'mixed') mountFit();
  }
  /* ── 온보딩: 룩 위젯 (스와이프하면 칸마다 따로 바뀐다 · FULL은 휠 탐색) ──
     글자와 사진은 onboarding-looks.js 에서 바꾼다. */
  const BOOK_STYLES = {clean: ['청순힙', '미니멀'], senior: ['빈티지'], office: ['오피스'], minimal: ['미니멀'], vintage: ['캐주얼', '빈티지']};
  const lookList = () => { const g = (state.draft && state.draft.gender) || profile.gender; return (window.OTG_LOOKS || []).filter(l => cores.some(c => c.id === l.id) && (g === 'f' || g === 'm' ? l.gender === g : true)); };
  const LK = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-4.9-9.700-10.100C1.300 7.700 3.400 4.500 6.700 4.500c2 0 3.800 1.200 5.300 3 1.500-1.800 3.300-3 5.300-3 3.300 0 5.400 3.200 4.400 6.400C20 16.100 12 21 12 21z"/></svg>',
    play: '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg>',
    pause: '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 5.500h3v13h-3zM13.500 5.500h3v13h-3z"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 5.500L16 12l-6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>'
  };
  const lkImg = (src, f, ir = 1.3333) => `<img src="${esc(src)}" alt="" draggable="false" style="--cx:${f[0]};--cy:${f[1]};--z:${f[2]};--ir:${ir}">`;
  /* 박스는 고정, 안의 내용(트랙)만 룩 수만큼 이어져 있어서 좌우로 밀면 넘어간다. 박스마다 따라오는 속도가 달라 시차가 난다. */
  const lkFrames = list => {
    const n = list.length, trk = (k, inner) => `<div class="trk" data-k="${k}" style="--n:${n}">${inner}</div>`;
    return `<figure class="bx bx-photo">${trk(0, list.map(L => `<div class="sl">${lkImg(L.photo.src, L.photo.focus, L.photo.ratio)}<span class="bx-tag tr">Worn by <b>${esc(L.persona)}</b></span></div>`).join(''))}<i class="bx-shade"></i>
        <button type="button" class="bx-heart" data-act="bookToggle" aria-label="이 룩에 갈피 꽂기" aria-pressed="false">${LK.heart}</button></figure>
      <div class="bk-r">
        <div class="bx bx-note">${trk(1, list.map(L => `<div class="sl"><p><small>${esc(L.note.to)}:</small> <b>${esc(L.note.who)}</b></p><p>${esc(L.note.body)}</p></div>`).join(''))}<i class="bx-star">${LK.star}</i></div>
        <div class="bx bx-fit">${trk(2, list.map(L => `<div class="sl bx-fitsl"><span class="bx-th">${lkImg(L.fav.src, [0.5, 0.5, 1], L.fav.ratio)}</span><div class="bx-ft"><small>Now playing<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></small><b>${esc(L.song.title)}</b><small>by ${esc(L.song.artist)} (${L.song.year})</small></div></div>`).join(''))}<button type="button" class="bx-play" data-act="bookPlay" aria-label="재생" aria-pressed="false">${LK.play}${LK.pause}</button></div>
        <div class="bk-rb"><div class="bx bx-stk">${trk(3, list.map(L => `<div class="sl"><span aria-hidden="true">${L.sticker.emoji}</span><small>${esc(L.sticker.label)}<br><b>${esc(L.sticker.value)}</b></small></div>`).join(''))}</div>
          <figure class="bx bx-fav">${trk(4, list.map(L => `<div class="sl">${lkImg(L.fav.src, L.fav.focus, L.fav.ratio)}</div>`).join(''))}<i class="bx-shade"></i><span>${esc(list[0].fav.label)}</span></figure></div>
      </div>`;
  };
  function bookHtml() {
    const list = lookList(), L = list[0]; if (!L) return '';
    return `<div class="bk">
      <div class="bk-top"><span class="bk-bubble"><span id="bk-title">${esc(L.title)}</span> ✨</span></div>
      <div class="bk-grid" id="bk-grid" tabindex="0" aria-label="룩 위젯 · 좌우로 넘겨요 (방향키도 돼요)">${lkFrames(list)}</div>
      <div class="bk-nav"><button type="button" data-act="bookPrev" aria-label="이전 룩">${LK.prev}</button><span class="bk-count"><b id="bk-n">01</b> / ${String(list.length).padStart(2, '0')}</span><button type="button" data-act="bookNext" aria-label="다음 룩">${LK.next}</button></div></div>`;
  }
  function mountBook() {
    const grid = viewEl.querySelector('#bk-grid'); if (!grid) return;
    if (grid._sync) { grid._sync(); return; }
    const list = lookList(), n = list.length, clampI = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const trks = [...grid.querySelectorAll('.trk')], $q = sel => viewEl.querySelector(sel), photo = grid.querySelector('.bx-photo');
    const RATE = [44, 30, 34, 28, 32]; // 드래그 중 작은 카드의 짧은 시차만 유지한다.
    const SNAP_MS = [300, 350, 320, 370, 340];
    let idx = state.book?.i || 0, pos = idx, bp = trks.map(() => idx), raf = 0, last = 0, drag = null, shown = -1;
    let snaps = [];
    const transform = v => `translate3d(${(-v * 100 / n).toFixed(5)}%,0,0)`;
    const meta = () => {
      const i = clampI(Math.round(pos), 0, n - 1); if (i === shown) return; shown = idx = i; state.book = {i};
      const L = list[i], t = $q('#bk-title'); $q('#bk-n').textContent = String(i + 1).padStart(2, '0');
      if (t.textContent !== L.title) { t.textContent = L.title; if (!RM) t.animate([{opacity: 0, transform: 'translateY(4px)'}, {opacity: 1, transform: 'none'}], {duration: 260, easing: 'ease-out'}); }
      grid.querySelector('.bx-heart').setAttribute('aria-pressed', String(follows.has(L.id)));
      grid.querySelector('.bx-fit')?.classList.remove('playing'); grid.querySelector('.bx-play')?.setAttribute('aria-pressed', 'false');
      const [pv, nx] = viewEl.querySelectorAll('.bk-nav button'); pv.disabled = i === 0; nx.disabled = i === n - 1;
    };
    const paint = () => { trks.forEach((t, k) => { t.style.transform = transform(bp[k]); }); meta(); };
    const stop = () => {
      cancelAnimationFrame(raf); raf = 0;
      // 새 제스처가 정착 애니메이션을 끊으면 현재 보이는 위치에서 이어간다.
      if (snaps.length) {
        bp = trks.map(t => -new DOMMatrixReadOnly(getComputedStyle(t).transform).m41 / (parseFloat(getComputedStyle(t).width) / n || 1));
        snaps.forEach(a => a.cancel()); snaps = [];
        trks.forEach((t, k) => { t.style.transform = transform(bp[k]); });
      }
    };
    const settle = j => {
      stop(); pos = clampI(Math.round(j), 0, n - 1);
      // 손을 떼면 짧은 transform 애니메이션으로 완료한다. JS 보간의 긴 꼬리를 없앤다.
      trks.forEach((t, k) => {
        const from = transform(bp[k]), to = transform(pos);
        t.style.transform = to;
        if (!RM && Math.abs(bp[k] - pos) > .0001) snaps.push(t.animate([{transform: from}, {transform: to}], {duration: SNAP_MS[k], easing: 'cubic-bezier(.22,.8,.25,1)'}));
      });
      bp = bp.map(() => pos); meta();
    };
    const tick = now => {
      if (!grid.isConnected || !drag) { raf = 0; return; }
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; let moving = false;
      bp = bp.map((v, k) => { const d = pos - v; if (Math.abs(d) < 0.0006) return pos; moving = true; return v + d * (1 - Math.exp(-dt * RATE[k])); });
      bp[0] = pos;
      paint(); raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const run = () => { if (RM) { bp = bp.map(() => pos); paint(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const go = j => { settle(j); buzz(6); };
    grid.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || !e.isPrimary || e.button !== 0 || drag) return;
      stop(); pos = bp[0];
      // clientX와 같은 좌표계의 너비를 한 번만 읽는다(CSS zoom에서도 1:1).
      drag = {id: e.pointerId, x: e.clientX, y: e.clientY, pos, i: idx, unit: photo.getBoundingClientRect().width || 1, lx: e.clientX, lt: performance.now(), v: 0, on: false};
    });
    grid.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.abs(dx) < 8) { if (Math.abs(dy) > 12) { const i = drag.i; drag = null; settle(i); } return; } drag.on = true; grid.setPointerCapture(e.pointerId); }
      const now = performance.now(); drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
      pos = clampI(drag.pos - dx / drag.unit, -0.18, n - 1 + 0.18); run();
    });
    const up = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      const target = !d.on || e.type !== 'pointerup' ? d.i : clampI(Math.round(pos - d.v * 1000 / d.unit * .1), d.i - 1, d.i + 1);
      settle(target); if (pos !== d.i) buzz(6);
    };
    grid.addEventListener('pointerup', up); grid.addEventListener('pointercancel', up);
    grid.addEventListener('lostpointercapture', e => { if (e.target === grid) up(e); });
    grid.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); } });
    grid._sync = () => { shown = -1; meta(); }; grid._go = go; grid._idx = () => idx;
    paint();
  }
  const openSheet = (type, id = null) => { if (type === 'product' && id) { const en = state.look.find(x => x.id === id); if (en) { en.seenAt = Date.now(); saveLook(); } } state.sheets.push({type, id, origin: document.activeElement}); renderSheets(); };
  function closeSheet() { const closed = state.sheets.pop(); renderSheets(); if (!state.sheets.length && closed?.origin?.isConnected) closed.origin.focus({preventScroll: true}); }
  const dismissSheets = () => { state.sheets.length = 0; renderSheets(); };

  /* ── 렌더 · 라우팅 ──────────────────────── */
  const views = {fitmap: viewFitmap, onboarding: viewOnboarding, explore: viewExplore, look: viewLook, my: viewMy, bench: viewBench, wardrobe: viewWardrobe, archive: viewArchive};
  function render({keepScroll = false, noScroll = false} = {}) {
    const v = state.route.view, scroll = keepScroll ? viewEl.scrollTop : 0;
    if (v === 'onboarding' && !state.draft) state.draft = {...profile, styles: [...profile.styles], budgetMan: budget.amount ? Math.round(budget.amount / 10000) : ''};
    appEl.dataset.style = (v === 'explore' && state.explore.level === 'universe') ? 'sky' : 'utility';
    appEl.dataset.mood = v === 'explore' ? (state.explore.level === 'universe' ? 'lime' : cores.find(c => c.id === state.explore.core)?.mood) : v === 'my' ? 'pink' : v === 'bench' ? 'sky' : v === 'look' ? 'lime' : '';
    topEl.className = 'top' + (['onboarding', 'my'].includes(v) || (v === 'explore' && state.explore.level === 'universe') ? ' home' : '') + (v === 'bench' ? ' bench-top' : '') + (v === 'look' ? ' lk-hide' : '');
    if (v !== 'archive') state.yearMenu = false;
    topEl.innerHTML = header();
    viewEl.classList.toggle('full', v === 'explore' && state.explore.level === 'universe');
    viewEl.innerHTML = views[v]();
    renderTabs(); renderBar();
    viewEl.scrollTop = scroll;
    afterRender(v, noScroll);
  }
  function afterRender(v, entering) {
    if (v === 'my') { mountWardrobeFx(); } else $('ask-n')?.remove();
    const enter = state.enter; state.enter = null;
    if (v === 'onboarding' && ONB[state.step] === 'looks') { state.book = {i: 0}; mountBook(); }
    if (v === 'explore') {
      const stage = viewEl.querySelector('.stage') || viewEl.querySelector('.closet');
      if (enter === 'next' || enter === 'prev') anim(stage, [{transform: `translateX(${enter === 'next' ? 70 : -70}px)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'});
      else if (enter && stage) anim(stage, enter === 'in' ? [{transform: 'scale(.35)', opacity: 0}, {transform: 'scale(1)', opacity: 1}] : [{transform: 'scale(2.2)', opacity: 0}, {transform: 'scale(1)', opacity: 1}], {duration: 650, easing: 'cubic-bezier(.34,1.3,.64,1)', fill: 'backwards'});
      if (state.explore.level === 'universe') mountUniverse();
      if (state.explore.level === 'core') mountCore();
      if (state.explore.level === 'person') mountCloset();
    }
    if (v === 'look') {
      mountLook();
      const r = viewEl.getBoundingClientRect(); anim(viewEl, [{clipPath: `circle(0px at ${lastTap.x - r.left}px ${lastTap.y - r.top}px)`}, {clipPath: `circle(150% at ${lastTap.x - r.left}px ${lastTap.y - r.top}px)`}], {duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)'});
    }
    if (v === 'my' && state.myTab === 'feed') { const first = !state.feedShown; state.feedShown = true; layoutFeed(first && !state.reflow); state.reflow = false; }
    if (v === 'bench') rollNums();
    if (v === 'archive') mountNotebook();
  }
  function mountCloset() {
    const closet = $('closet'); if (!closet) return;
    requestAnimationFrame(() => requestAnimationFrame(() => closet.classList.add('closet-open')));
    const rail = closet.querySelector('.hangers'), hs = [...rail.children];
    if (!RM) hs.forEach((h, i) => h.animate([{transform: 'rotate(28deg) translateY(-30px)', opacity: 0}, {transform: 'rotate(-14deg)', opacity: 1, offset: .5}, {transform: 'rotate(7deg)', offset: .75}, {transform: 'rotate(0deg)'}], {duration: 1200, delay: 650 + i * 110, easing: 'ease-out', fill: 'backwards'}));
    const st = hs.map(() => ({a: 0, v: 0})); let last = rail.scrollLeft, raf = 0;
    const tick = () => {
      let moving = false;
      hs.forEach((h, i) => { const s = st[i]; s.v += -s.a * .12; s.v *= .9; s.a += s.v; if (Math.abs(s.a) > .05 || Math.abs(s.v) > .05) moving = true; h.style.setProperty('--sw', s.a.toFixed(2) + 'deg'); });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    rail.addEventListener('scroll', () => { const d = rail.scrollLeft - last; last = rail.scrollLeft; st.forEach((s, i) => { s.v = clamp(s.v - d * .3 * (1 + i * .05), -3, 3); }); if (!raf && !RM) raf = requestAnimationFrame(tick); }, {passive: true});
    // 아래로 당기면 옷이 행어에서 빠져 내 LOOK 독으로 날아간다
    let pull = null, pulled = false;
    rail.addEventListener('pointerdown', e => { const h = e.target.closest('.hanger'); if (h) pull = {h, x: e.clientX, y: e.clientY, on: false}; pulled = false; });
    rail.addEventListener('pointermove', e => {
      if (!pull) return; const dx = e.clientX - pull.x, dy = e.clientY - pull.y;
      if (!pull.on && dy > 14 && dy > Math.abs(dx)) { pull.on = true; pull.h.setPointerCapture?.(e.pointerId); }
      if (pull.on) { pull.h.style.transform = `translateY(${Math.min(dy, 140)}px) rotate(${dx / 14}deg)`; pull.h.style.setProperty('--sw', '0deg'); }
    });
    const endPull = e => {
      if (!pull) return; const {h, on} = pull, dy = e.clientY - pull.y; pull = null; if (!on) return; pulled = true;
      h.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)'; h.style.transform = '';
      setTimeout(() => { h.style.transition = ''; pulled = false; }, 520);
      if (dy > 70) catchFromCloset(h);
    };
    rail.addEventListener('pointerup', endPull); rail.addEventListener('pointercancel', endPull);
    rail.addEventListener('click', e => { if (pulled) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  /* ── 궤도 캐러셀: 밀고, 던지고, 눌러서 들어간다 ── */
  let uni = null;
  function mountUniverse() {
    spinGlobeIcon(viewEl.querySelector('.gb-c'));
    const field = $('field'), stage = viewEl.querySelector('.stage'); if (!field) { mountMapHome(); return; }
    const els = [...field.querySelectorAll('.pl')], ptrs = [...field.querySelectorAll('.ptr')], layers = [$('s1'), $('s2'), $('s3')], neb = stage.querySelector('.sp-neb');
    const P = cores.map(c => ({c, x: c.wx, y: c.wy, s: c.ws}));
    let focus = Math.max(0, cores.findIndex(c => c.id === state.explore.core)); document.getElementById('gc-' + cores[focus].id)?.classList.add('on');
    let ox = P[focus].x, oy = P[focus].y, tx = ox, ty = oy, raf = 0, drag = null, hinted = false, wheelT = 0;
    let railUserUntil = 0, railFrame = 0, railTarget = -1;
    const lo = {x: Math.min(...P.map(p => p.x)) - 60, y: Math.min(...P.map(p => p.y)) - 60}, hi = {x: Math.max(...P.map(p => p.x)) + 60, y: Math.max(...P.map(p => p.y)) + 60};
    const nearest = (x, y) => P.reduce((bi, p, i) => Math.hypot(p.x - x, p.y - y) < Math.hypot(P[bi].x - x, P[bi].y - y) ? i : bi, 0);
    const setFocus = i => {
      if (i === focus) return; focus = i; const c = cores[i]; state.explore.core = c.id; buzz(6);
      document.querySelectorAll('.gcard').forEach(e => e.classList.toggle('on', e.id === 'gc-' + c.id)); if (Date.now() > railUserUntil) centerGcard(c.id);
    };
    const decos = [...field.querySelectorAll('.dp')];
    /* 추구미끼리 이어진 선: 같은 사람이 입은 무드끼리, 가까운 둘씩 */
    const links = []; P.forEach((a, i) => { P.map((b, j) => ({j, d: Math.hypot(a.x - b.x, a.y - b.y), sh: a.c.members.filter(m => b.c.members.includes(m)).length})).filter(o => o.j !== i && o.sh).sort((u, v) => u.d - v.d).slice(0, 2).forEach(o => { if (!links.some(l => (l[0] === i && l[1] === o.j) || (l[0] === o.j && l[1] === i))) links.push([i, o.j]); }); });
    const usvg = $('ulines'); if (usvg) usvg.innerHTML = links.map(() => '<line/>').join(''); const ulines = usvg ? [...usvg.querySelectorAll('line')] : [], spos = [];
    const paint = () => {
      const w = field.clientWidth, h = field.clientHeight, cx = w / 2, cy = SKIN === 'desk' ? 215 + Math.max(0, h - 215 - 210) / 2 : 96 + Math.max(0, h - 96 - 262) / 2, k = clamp((h - 96 - 262 - 24) / 215, .58, 1.05);
      P.forEach((p, i) => {
        const dx = p.x - ox, dy = p.y - oy, dist = Math.hypot(dx, dy), sc = (.72 + .46 * Math.exp(-(dist * dist) / (2 * 150 * 150))) * k;
        const sx = cx + dx * k, sy = cy + dy * k, el = els[i];
        el.style.transform = `translate3d(${(sx - p.s / 2).toFixed(1)}px, ${(sy - p.s / 2).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        spos[i] = [sx, sy]; el.style.zIndex = 10 + Math.round(sc * 10); el.classList.toggle('on', i === focus);
        const off = sx < 8 || sx > w - 8 || sy < 96 || sy > h - 150, pt = ptrs[i];
        pt.classList.toggle('show', off);
        if (off) { const px = clamp(sx, 30, w - 30), py = clamp(sy, 112, h - 170); pt.style.transform = `translate3d(${(px - 22).toFixed(1)}px, ${(py - 22).toFixed(1)}px, 0)`; pt.style.setProperty('--a', Math.atan2(sy - py, sx - px) + 'rad'); }
      });
      links.forEach(([a, b], n) => { const l = ulines[n]; if (!l || !spos[a] || !spos[b]) return; l.setAttribute('x1', spos[a][0].toFixed(1)); l.setAttribute('y1', spos[a][1].toFixed(1)); l.setAttribute('x2', spos[b][0].toFixed(1)); l.setAttribute('y2', spos[b][1].toFixed(1)); l.classList.toggle('hot', a === focus || b === focus); });
      decos.forEach(d => { const dx = Number(d.dataset.x) - ox, dy = Number(d.dataset.y) - oy; d.style.transform = `translate3d(${(cx + dx * k - 30).toFixed(1)}px, ${(cy + dy * k - 40).toFixed(1)}px, 0)`; });
      layers.forEach((l, k) => { if (l) l.style.backgroundPosition = `${(-ox * [.08, .2, .42][k]).toFixed(1)}px ${(-oy * [.08, .2, .42][k]).toFixed(1)}px`; });
      if (neb) neb.style.transform = `translate3d(${(-ox * .05).toFixed(1)}px, ${(-oy * .05).toFixed(1)}px, 0)`;
      setFocus(nearest(ox, oy));
    };
    const loop = () => { raf = 0; if (!drag) { ox += (tx - ox) * .14; oy += (ty - oy) * .14; if (Math.hypot(tx - ox, ty - oy) < .3) { ox = tx; oy = ty; } } paint(); if (drag || ox !== tx || oy !== ty) raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const glide = i => { tx = P[i].x; ty = P[i].y; if (RM) { ox = tx; oy = ty; paint(); } else kick(); };
    const hide = () => { if (!hinted) { hinted = true; $('uhint')?.classList.add('gone'); } };
    const rail = $('gcards');
    if (rail) {
      const userRail = () => { railUserUntil = Date.now() + 1500; };
      rail.addEventListener('pointerdown', userRail, {passive: true});
      rail.addEventListener('touchstart', userRail, {passive: true});
      rail.addEventListener('wheel', userRail, {passive: true});
      rail.addEventListener('scroll', () => {
        if (Date.now() > railUserUntil || railFrame) return;
        railFrame = requestAnimationFrame(() => {
          railFrame = 0;
          const rect = rail.getBoundingClientRect(), center = rect.left + rect.width / 2;
          const card = [...rail.querySelectorAll('.gcard')].reduce((best, el) => {
            const r = el.getBoundingClientRect(), distance = Math.abs(r.left + r.width / 2 - center);
            return !best || distance < best.distance ? {el, distance} : best;
          }, null)?.el;
          const index = card ? cores.findIndex(c => c.id === card.dataset.core) : -1;
          if (index >= 0 && index !== railTarget) { railTarget = index; glide(index); hide(); }
        });
      }, {passive: true});
    }
    const enter = () => ACT.zoomCore({core: cores[focus].id}, els[focus]);
    uni = {step: () => {}};
    field.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, ox, oy, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0, moved: false}; });
    field.addEventListener('pointermove', e => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 7) { drag.moved = true; field.setPointerCapture?.(e.pointerId); field.classList.add('dragging'); hide(); }
      if (!drag.moved) return;
      const now = performance.now(), dt = Math.max(1, now - drag.lt);
      drag.vx = drag.vx * .6 + ((e.clientX - drag.lx) / dt) * .4; drag.vy = drag.vy * .6 + ((e.clientY - drag.ly) / dt) * .4; drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
      const rb = (v, l, h2) => v < l ? l + (v - l) * .35 : v > h2 ? h2 + (v - h2) * .35 : v;
      ox = rb(drag.ox - dx, lo.x, hi.x); oy = rb(drag.oy - dy, lo.y, hi.y); tx = ox; ty = oy; kick();
    });
    const end = e => {
      if (!drag) return; const d = drag; drag = null; field.classList.remove('dragging');
      if (d.moved) { glide(nearest(ox - d.vx * 150, oy - d.vy * 150)); return; }
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('.pl, .ptr');
      if (hit) { const i = Number(hit.dataset.i); if (i === focus && hit.classList.contains('pl') && Math.hypot(P[i].x - ox, P[i].y - oy) < 40) enter(); else glide(i); hide(); }
    };
    field.addEventListener('pointerup', end); field.addEventListener('pointercancel', () => { drag = null; field.classList.remove('dragging'); glide(nearest(ox, oy)); });
    field.addEventListener('wheel', e => { e.preventDefault(); hide(); ox = clamp(ox + e.deltaX, lo.x, hi.x); oy = clamp(oy + e.deltaY, lo.y, hi.y); tx = ox; ty = oy; kick(); clearTimeout(wheelT); wheelT = setTimeout(() => glide(nearest(ox, oy)), 160); }, {passive: false});
    stage.addEventListener('keydown', e => {
      const dir = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
      if (e.target.id === 'q') return;
      if (dir) { e.preventDefault(); const c = P.map((p, i) => ({i, dx: p.x - P[focus].x, dy: p.y - P[focus].y})).filter(o => o.i !== focus && o.dx * dir[0] + o.dy * dir[1] > 0).sort((u, v) => Math.hypot(u.dx, u.dy) - Math.hypot(v.dx, v.dy))[0]; if (c) glide(c.i); }
      else if (e.key === 'Enter' && document.activeElement?.classList.contains('pl')) { e.preventDefault(); glide(Number(document.activeElement.dataset.i)); }
    });
    paint();
    if (!RM) els.forEach((el, i) => el.querySelector('.in').animate([{transform: 'scale(.2)', opacity: 0}, {transform: 'scale(1)', opacity: 1}], {duration: 800, delay: 80 + i * 90, easing: 'cubic-bezier(.34,1.5,.64,1)', fill: 'backwards'}));
  }
  function mountCore() {
    const st = viewEl.querySelector('.stage'); if (!st) return; let d = null;
    st.addEventListener('pointerdown', e => { d = {x: e.clientX, y: e.clientY}; });
    st.addEventListener('pointerup', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) swipeCore(dx < 0 ? 1 : -1); });
    st.addEventListener('pointercancel', () => { d = null; });
  }
  async function swipeCore(dir) {
    const ex = state.explore, i = cores.findIndex(c => c.id === ex.core), n = i + dir;
    if (n < 0 || n >= cores.length) { buzz(6); return; }
    await anim(viewEl.querySelector('.stage'), [{transform: 'translateX(0)', opacity: 1}, {transform: `translateX(${-dir * 70}px)`, opacity: 0}], {duration: 180, easing: 'ease-in', fill: 'forwards'});
    ex.core = cores[n].id; state.enter = dir > 0 ? 'next' : 'prev'; render({noScroll: true});
  }

  /* ── 검색: 오피스 코어를 못 써도 일잘 · 출근 · ㅇㅈㄹ 로 찾아간다 ── */
  const norm = v => String(v).toLowerCase().replace(/\s+/g, '');
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const choOf = v => [...String(v).replace(/\s+/g, '')].map(ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch; }).join('');
  function searchIndex() {
    return [
      ...cores.map(c => ({kind: 'core', id: c.id, title: c.name, sub: c.desc, text: `${c.name} ${c.desc} ${c.tags}`, img: () => coreImg(c)})),
      ...Object.values(people).map(p => ({kind: 'person', id: p.id, title: p.label, sub: p.description, text: `${p.label} ${p.description}`, img: () => personImg(p, true)})),
      ...Object.keys(people).flatMap(pid => W.outfits(pid).map((o, i) => ({kind: 'look', id: o.id, person: pid, i, title: o.name, sub: people[pid].label + '의 OOTD', text: `${o.name} ${people[pid].label} OOTD 코디`, img: () => sceneImg(o.id)}))),
      ...W.catalog.map(i => ({kind: 'item', id: i.id, title: i.name, sub: `${i.shop} · ${i.sold ? '품절' : won(i.price)}`, text: `${i.name} ${i.kind || ''} ${i.color || ''} ${i.style || ''} ${i.shop} ${slotLabel(i.slot)}`, img: () => visual(i)}))
    ];
  }
  function runSearch(q) {
    const toks = q.trim().split(/\s+/).filter(Boolean); if (!toks.length) return [];
    const boost = {core: 2, person: 1.5, look: 1, item: 0};
    return searchIndex().map(e => {
      const t = norm(e.text), ti = norm(e.title), tc = choOf(e.text), tic = choOf(e.title); let sc = 0;
      for (const k of toks) {
        const nk = norm(k), isCho = /^[ㄱ-ㅎ]+$/.test(nk);
        if (isCho ? !tc.includes(nk) : !t.includes(nk)) return null;
        sc += (isCho ? tic.includes(nk) : ti.includes(nk)) ? 3 : 1; if ((isCho ? tic : ti).startsWith(nk)) sc += 2;
      }
      return {...e, sc: sc + boost[e.kind]};
    }).filter(Boolean).sort((x, y) => y.sc - x.sc).slice(0, 60);
  }
  const kindLabel = {core: '무드', person: '사람', look: 'OOTD', item: '옷'}, kindOrder = ['core', 'person', 'look', 'item'];
  const RECENT_KEY = 'otgalpi.v3.recent';
  const recentQ = () => { const r = store.get(RECENT_KEY); return Array.isArray(r) ? r.filter(x => typeof x === 'string').slice(0, 6) : []; };
  const rememberQ = q => { q = String(q || '').trim(); if (q.length < 2) return; store.set(RECENT_KEY, [q, ...recentQ().filter(x => x !== q)].slice(0, 6)); };
  const hl = (text, toks) => {
    const src = String(text), low = src.toLowerCase(), spans = [];
    toks.forEach(k => { if (!k || /^[ㄱ-ㅎ]+$/.test(k)) return; const kk = k.toLowerCase(); let at = low.indexOf(kk); while (at >= 0) { spans.push([at, at + kk.length]); at = low.indexOf(kk, at + kk.length); } });
    spans.sort((a, b) => a[0] - b[0]);
    let out = '', pos = 0;
    spans.forEach(([a, b]) => { if (a < pos) return; out += esc(src.slice(pos, a)) + '<mark>' + esc(src.slice(a, b)) + '</mark>'; pos = b; });
    return out + esc(src.slice(pos));
  };
  function resultRow(r, toks) { return `<li><button type="button" class="res" data-act="goResult" data-kind="${r.kind}" data-id="${r.id}" data-person="${r.person || ''}" data-i="${r.i ?? ''}"><span class="rimg">${r.img()}</span><span class="rt"><b>${hl(r.title, toks)}</b><small>${hl(r.sub, toks)}</small></span></button></li>`; }
  function resultsHtml(q) {
    const query = q.trim(); if (!query) return '';
    if (query.length < 2 && !/^[ㄱ-ㅎ]+$/.test(query)) return '<div class="res-empty"><p>두 글자 이상 입력해 보세요</p></div>';
    const toks = query.split(/\s+/).filter(Boolean);
    const list = runSearch(query).filter(r => r.kind !== 'item' || !budget.only || budgetLeft() === null || (W.item(r.id)?.price ?? 0) <= budgetLeft());
    if (!list.length) return `<div class="res-empty"><b>‘${esc(query)}’ 검색 결과가 없어요</b><p>이런 건 어때요?</p><div class="chips">${['일잘러', '청순', '데님', '빈티지', '니트', '부츠'].map(w => `<button type="button" class="chip" data-act="suggest" data-q="${w}">${w}</button>`).join('')}</div></div>`;
    const by = {}; kindOrder.forEach(k => { by[k] = list.filter(r => r.kind === k); });
    const kinds = kindOrder.filter(k => by[k].length), tab = by[state.sTab]?.length ? state.sTab : 'all';
    const tabs = `<div class="res-tabs" role="tablist" aria-label="검색 결과 종류">${[['all', '전체', list.length], ...kinds.map(k => [k, kindLabel[k], by[k].length])].map(([k, l, n]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-act="searchTab" data-v="${k}">${l} <i>${n}</i></button>`).join('')}</div>`;
    const body = tab === 'all'
      ? kinds.map(k => `<section class="res-sec"><header><h3>${kindLabel[k]}</h3>${by[k].length > 3 ? `<button type="button" class="more" data-act="searchTab" data-v="${k}">${by[k].length}개 모두 보기</button>` : ''}</header><ul class="res-list">${by[k].slice(0, 3).map(r => resultRow(r, toks)).join('')}</ul></section>`).join('')
      : `<ul class="res-list">${by[tab].map(r => resultRow(r, toks)).join('')}</ul>`;
    return `<p class="res-head">‘<b>${esc(query)}</b>’ 검색 결과 <b class="n">${list.length}개</b></p>${tabs}${body}`;
  }
  function doSearch(v) {
    const sr = $('srch'), box = $('results'); if (!sr || !box) return;
    sr.classList.toggle('searching', Boolean(v.trim())); box.innerHTML = resultsHtml(v); box.scrollTop = 0;
  }

  async function catchFromCloset(h) {
    const id = h.dataset.id, it = W.item(id); pickPiece(id);
    const card = h.querySelector('.hcard');
    showDock(); renderTabs();
    const target = barEl.querySelector(`.sl[data-slot="${it.slot}"]`);
    await fly(card, target, visual(it));
    target?.classList.add('bump'); toast(it.sold ? '품절이라 구매 금액에서는 빠져요' : `${it.name} 담았어요`);
  }

  function go(route, tap) {
    dismissSheets();
    if (tap) lastTap = tap;
    const cur = state.route;
    state.history.push({...cur, explore: {...state.explore}, myTab: state.myTab, lookView: state.lookView ? {...state.lookView} : null, scroll: viewEl.scrollTop});
    if (route.view !== cur.view) { state.tidyShown = false; state.tidyHidden = false; }
    state.route = route; render();
    if (route.view !== 'look') viewEl.scrollTop = 0;
  }
  function back() {
    if (state.sheets.length) { closeSheet(); return; }
    const v = state.route.view, ex = state.explore;
    if (v === 'explore' && ex.level !== 'universe') {
      const el = viewEl.querySelector('.stage, .closet');
      zoomTransition(el, () => { if (ex.level === 'person') { ex.level = 'core'; ex.person = null; } else ex.level = 'universe'; }, 'out'); return;
    }
    if (v === 'onboarding') return;
    const prev = state.history.pop() || {view: 'explore'};
    state.route = {view: prev.view, lookId: prev.lookId}; if (prev.explore) Object.assign(state.explore, prev.explore); state.myTab = prev.myTab || state.myTab; state.lookView = prev.lookView || state.lookView;
    render({noScroll: true}); viewEl.scrollTop = prev.scroll || 0;
  }
  function tab(name, keepOpen = false) {
    if (name === 'bench') { state.myTab = 'stash'; name = 'my'; keepOpen = false; }
    const wasOpen = state.benchOpen; state.benchSel = null; state.benchNote = ''; state.benchOpen = name === 'bench' && keepOpen;
    if (state.route.view === name && !(name === 'explore' && state.explore.level !== 'universe') && !(name === 'bench' && wasOpen !== state.benchOpen)) return;
    state.history.length = 0;
    if (name === 'explore' && state.route.view === 'explore') state.explore = {level: 'universe', core: state.explore.core, person: null};
    state.tidyShown = false; state.tidyHidden = false; /* 옷장에 들어올 때마다 먼털이가 다시 걸어 나온다(X로 치운 것도 다시 나온다) */
    state.route = {view: name}; if (name === 'explore') { /* 마지막 위치 유지 */ }
    dismissSheets(); render();
  }
  function openLookView(personId, index, tap) {
    state.lookView = {personId, index, over: {}, core: (state.lookView && state.lookView.personId === personId && state.lookView.core) || state.explore.core};
    go({view: 'look'}, tap);
  }

  /* ── 동작 ───────────────────────────────── */
  const ACT = {
    tab: d => tab(d.view), go: d => go({view: d.view}), back,
    skipOnboarding: () => finishOnboarding(false),
    chip: d => {
      if (d.multi === '1') { const s = state.draft.styles; state.draft.styles = s.includes(d.v) ? s.filter(x => x !== d.v) : [...s, d.v]; }
      else state.draft[d.name] = state.draft[d.name] === d.v ? '' : d.v;
      buzz(6);
      const group = document.querySelector(`[data-act="chip"][data-name="${d.name}"]`)?.parentElement;
      group?.querySelectorAll('[data-act="chip"]').forEach(c => c.setAttribute('aria-pressed', String(d.multi === '1' ? state.draft.styles.includes(c.dataset.v) : state.draft[d.name] === c.dataset.v)));
    },
    obPick: d => {
      state.draft[d.name] = d.name === 'budgetMan' ? Number(d.v) : d.v; buzz(6);
      document.querySelectorAll(`[data-act="obPick"][data-name="${d.name}"]`).forEach(c => c.setAttribute('aria-pressed', String(String(state.draft[d.name]) === c.dataset.v)));
      if (d.name === 'gender' || d.name === 'age') setTimeout(() => { if (state.route.view === 'onboarding' && ONB[state.step] === d.name) ACT.stepNext(); }, 280);
    },
    demoGalleryOpen: () => { if (state.route.view === 'onboarding') { state.draft.demoGallery = true; render(); } else { state.ootdDraft.demoGallery = true; renderSheets(); } },
    demoGalleryClose: () => { if (state.route.view === 'onboarding') { state.draft.demoGallery = false; render(); } else { state.ootdDraft.demoGallery = false; renderSheets(); } },
    demoGalleryPick: d => { const photos = ['assets/ootd-camera-demo.jpg','assets/daily/clean.jpg','assets/daily/minimal.jpg','assets/daily/office.jpg','assets/daily/vintage.jpg','assets/daily/f-senior.jpg'], i = Number(d.i); if (!photos[i]) return; if (state.route.view === 'onboarding') { const a = state.draft.demoPicks || (state.draft.demoPicks = []), k = a.indexOf(i); if (k < 0) a.push(i); else a.splice(k, 1); render(); } else { state.ootdDraft.demoGallery = false; state.ootdDraft.img = photos[i]; renderSheets(); } },
    demoGalleryDone: () => { const a = state.draft?.demoPicks || []; if (!a.length) return; state.draft.demoGallery = false; state.draft.ootdSelected = a.slice(); ACT.stepNext(); },
    demoCapture: () => { if (state.ootdDraft) { state.ootdDraft.img = 'assets/ootd-camera-demo.jpg'; renderSheets(); } },
    obCameraOpen: () => { state.draft.ootdCameraOpen = true; render(); },
    obCameraBack: () => { state.draft.ootdCameraOpen = false; render(); },
    obCameraCapture: () => { state.draft.ootdSelected = [0]; ACT.stepNext(); },
    obPhotoToggle: d => { const a = state.draft.ootdSelected || (state.draft.ootdSelected = [0, 1, 2]), i = Number(d.i), k = a.indexOf(i); if (k < 0) a.push(i); else a.splice(k, 1); render({keepScroll: true}); },
    stepNext: () => {
      if (obBusy) return;
      if (ONB[state.step] === 'body') { state.draft.height = $('ob-height')?.value ?? ''; state.draft.weight = $('ob-weight')?.value ?? ''; }
      if (ONB[state.step] === 'closet') store.set('otgalpi.v3.shops', state.draft.shops || []);
      if (state.editing && ONB[state.step] === 'looks') SUBMIT.saveProfile(); else if (state.step < ONB.length - 1) obGo(state.step + 1); else SUBMIT.saveProfile();
    },
    stepBack: () => { if (!obBusy && state.step > 0) obGo(state.step - 1); },
    editProfile: () => { state.draft = null; state.step = 0; state.editing = true; state.history.push({view: 'my', myTab: state.myTab}); state.route = {view: 'onboarding'}; render(); },
    homeMode: d => { state.homeMode = d.v; store.set('otgalpi.v3.home', d.v); render(); buzz(6); },
    pinSel: (d, el) => { if (state.geoSel === d.core) ACT.zoomCore(d, el); else selectGeo(d.core); },
    benchMode: d => { state.benchMode = d.v; store.set('otgalpi.v3.benchMode', d.v); render({keepScroll: false}); buzz(6); },
    zoomCore: (d, el) => zoomTransition(el, () => { state.explore = {level: 'core', core: d.core, person: null}; }),
    carStep: d => uni && uni.step(Number(d.d)), coreStep: d => swipeCore(Number(d.d)),
    searchTab: d => { state.sTab = d.v; const box = $('results'); if (box) { box.innerHTML = resultsHtml($('q')?.value || ''); box.scrollTop = 0; } buzz(4); },
    suggest: d => { const q = $('q'); if (q) { q.value = d.q; q.focus({preventScroll: true}); } doSearch(d.q); },
    goResult: (d, el) => {
      rememberQ($('q')?.value);
      if (d.kind === 'item') { openSheet('product', d.id); return; }
      if (d.kind === 'look') { openLookView(d.person, Number(d.i), lastTap); return; }
      zoomTransition(el, () => {
        if (d.kind === 'core') state.explore = {level: 'core', core: d.id, person: null};
        else state.explore = {level: 'person', core: (cores.find(c => c.members.includes(d.id)) || cores[0]).id, person: d.id};
      });
    },
    zoomPerson: (d, el) => zoomTransition(el, () => { state.explore.level = 'person'; state.explore.person = d.person; }),
    openCloset: d => { state.explore = {level: 'person', core: state.explore.core, person: d.person}; go({view: 'explore'}); },
    sheetLook: d => { dismissSheets(); openLookView(d.person, Number(d.i)); },
    openLook: (d, el, e) => openLookView(d.person, Number(d.i), e ? {x: e.clientX, y: e.clientY} : undefined),
    catch: (d, el) => catchPiece(d.slot, el.closest('.gc')),
    catchAll, altPiece: d => altPiece(d.slot),
    seed: d => { state.seed = d.id; viewEl.querySelectorAll('.seed').forEach(s => s.setAttribute('aria-pressed', String((s.dataset.id || '') === d.id))); state.reflow = true; layoutFeed(false); buzz(8); },
    myTab: d => { state.myTab = d.tab; state.feedShown = false; render({keepScroll: false}); },
    openToday: () => { const r = recommend('내 취향에 맞춰 코디해줘'); loadBench(r.slots, {name: '오늘의 한 벌'}); openPlan(); toast('오늘의 한 벌을 내 LOOK에 담았어요'); },
    sweptUndo: () => { const gone = store.get(SWEPT_KEY) || []; gone.forEach(e => { if (!isSaved(e.id) && W.item(e.id)) state.look.push({...e, seenAt: Date.now()}); }); store.set(SWEPT_KEY, []); saveLook(); renderTabs(); render({keepScroll: true}); toast('되돌렸어요'); },
    sweptOk: () => { store.set(SWEPT_KEY, []); render({keepScroll: true}); },
    editName: () => { state.nameEdit = true; renderSheets(true); setTimeout(() => sheetsEl.querySelector('.name-input')?.focus(), 30); },
    weekDel: d => { const wk = state.week; if (!wk) return; wk.files.splice(Number(d.i), 1); renderSheets(true); },
    weekGo: () => { const wk = state.week; if (!wk || !wk.files.length) return; wk.phase = 'busy'; renderSheets(true); setTimeout(() => { wk.phase = 'done'; renderSheets(true); buzz(10); }, 1600); },
    weekReset: () => { state.week = {files: [], phase: 'pick'}; renderSheets(true); },
    bookGo: d => { const g = viewEl.querySelector('#bk-grid'); g?._go?.(Number(d.i)); },
    bookPrev: () => { const g = viewEl.querySelector('#bk-grid'); g?._go?.(g._idx() - 1); },
    bookNext: () => { const g = viewEl.querySelector('#bk-grid'); g?._go?.(g._idx() + 1); },
    bookToggle: () => {
      const g = viewEl.querySelector('#bk-grid'); if (!g) return;
      const L = lookList()[g._idx()]; if (!L) return;
      const had = follows.has(L.id); if (had) follows.delete(L.id); else follows.add(L.id);
      store.set('otgalpi.v3.follow', [...follows]);
      const st = new Set([...follows].flatMap(id => BOOK_STYLES[id] || [])); if (st.size) state.draft.styles = styleNames.filter(x => st.has(x));
      g._sync(); toast(had ? `${L.title} 갈피를 뺐어요` : `${L.title}에 갈피를 꽂았어요`); buzz(10);
    },
    histOpen: d => openSheet('month', d.key),
    askClose: () => {
      const el = $('ask-n'); if (!el) return; store.set(ASK_SNOOZE, askToday()); state.askOff = true;
      if (RM) el.remove(); else { const cs = getComputedStyle(el); el.animate([{transform: cs.transform === 'none' ? 'none' : cs.transform, opacity: Number(cs.opacity)}, {transform: 'translateY(150%)', opacity: 0}], {duration: 340, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards'}).finished.then(() => el.remove()).catch(() => el.remove()); }
      buzz(6);
    },
    wCols: d => { state.wCols = Number(d.v); state.wMenu = false; render({keepScroll: true}); buzz(6); },
    wSelect: () => { state.wSelMode = !state.wSelMode; state.wSel = []; state.wMenu = false; render({keepScroll: true}); buzz(8); },
    wPick: d => {
      const a = state.wSel || (state.wSel = []), k = a.indexOf(d.id); if (k >= 0) a.splice(k, 1); else if (a.length < 4) a.push(d.id); else { toast('코디는 최대 4벌까지 골라요'); return; }
      viewEl.querySelectorAll('.gc').forEach(c => { const i = a.indexOf(c.dataset.id); c.classList.toggle('sel', i >= 0); const ck = c.querySelector('.gc-ck'); if (ck) ck.textContent = i >= 0 ? i + 1 : ''; });
      const dk = $('wn-dock'); if (dk) { const b = dk.querySelector('button'); b.querySelector('span').textContent = a.length ? `${a.length}벌로 코디하기` : '알아서 코디하기'; }
      buzz(8);
    },
    wSelMix: () => {
      const a = state.wSel || []; state.wSelMode = false; state.wSel = [];
      if (!a.length) { state.fitFixed = []; state.fitCustom = false; render({keepScroll: true}); ACT.mix(); return; }
      state.fitMine = 'auto'; state.fitFixed = a.slice(); state.fitCustom = true; state.fitSeen = new Set();
      loadBench(ozOutfit(a), {name: '', personId: null}); render({keepScroll: true});
      if (state.sheets.some(x => x.type === 'mixed')) renderSheets(true); else { tab('bench'); openSheet('mixed'); } buzz(12);
    },
    modelGender: d => { const cur = profile.gender === 'm' ? 'm' : 'f', g = d && d.v ? d.v : (cur === 'm' ? 'f' : 'm'); if (g === cur) return; profile = normalizeProfile({...profile, gender: g}); store.set(KEYS.profile, profile); state.fitCustom = false; state.fitFixed = []; loadBench(pickFit(), {name: '', personId: null}); renderSheets(true); buzz(8); },
    popMix: d => {
      wnPopClose(); state.fitMine = 'auto'; state.fitFixed = [d.id]; state.fitCustom = true; state.fitSeen = new Set();
      loadBench(ozOutfit([d.id]), {name: '', personId: null});
      if (state.sheets.some(x => x.type === 'mixed')) renderSheets(true); else { tab('bench'); openSheet('mixed'); } buzz(10);
    },
    fitSave: () => {
      if (state.fitSavedId) { dismissSheets(); state.wView = 'fits'; state.wFolder = ''; render({keepScroll: true}); return; }
      const o = W.saveOutfit({name: `내 코디 ${W.savedOutfits().length + 1}`, slots: session.slots, original: session.slots}); if (!o) return;
      state.fitSavedId = o.id; toast('코디 폴더에 저장했어요');
      const saveButton = sheetsEl.querySelector('[data-act="fitSave"]');
      if (saveButton) { saveButton.classList.add('saved'); saveButton.setAttribute('aria-label', '저장됨, 코디 폴더 보기'); saveButton.querySelector('path')?.setAttribute('fill', 'currentColor'); }
      const sheet = sheetsEl.querySelector('.sheet');
      if (sheet && !sheet.querySelector('[data-act="fitDelete"]')) sheet.insertAdjacentHTML('beforeend', `<button type="button" class="link center" style="margin-top:12px" data-act="fitDelete" data-id="${esc(o.id)}">저장한 코디 지우기</button>`);
      render({keepScroll: true}); buzz(12);
    },
    fitOpen: d => {
      const o = W.savedOutfits()[Number(d.i)]; if (!o) return;
      session = newSession({slots: o.slots, original: o.original, name: o.name, mode: 'mix'}); state.fitFixed = []; state.fitCustom = true; state.fitSavedId = o.id; persistSession();
      if (state.sheets.some(x => x.type === 'mixed')) renderSheets(true); else openSheet('mixed'); buzz(8);
    },
    fitDelete: d => { W.deleteOutfit(d.id); state.fitSavedId = null; dismissSheets(); render({keepScroll: true}); toast('코디를 지웠어요'); buzz(8); },
    pieceCat: (d, el) => { const row = $('piece-row'); if (!row) return; el.parentElement.querySelectorAll('button').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); row.querySelectorAll('.pc2').forEach(c => { c.hidden = !!d.v && c.dataset.cat !== d.v; }); buzz(4); },
    globeOpen: () => mountGlobe(),
    globeClose: () => closeGlobe(),
    globeGo: d => globeGo(d.id),
    lkLike: (d, el) => { const b = el.querySelector('b'), on = el.classList.toggle('on'); if (d.c === 'like' && b && /^\d+$/.test(b.textContent)) b.textContent = String(Number(b.textContent) + (on ? 1 : -1)); buzz(on ? 10 : 4); },
    yearMenu: () => { state.yearMenu = !state.yearMenu; render({keepScroll: true}); buzz(4); },
    yearPick: d => { state.histYear = Number(d.v); state.hist = {i: 0}; state.yearMenu = false; { const c = calState(); c.y = Number(d.v); c.m = c.y === 2026 ? 11 : 12; c.d = 1; c.mode = 'month'; } render({keepScroll: true}); buzz(6); },
    c2Mode: () => { const c = calState(), previousMode = c.mode; c.mode = c.mode === 'week' ? 'month' : 'week'; if (c.mode === 'week') { const ph = calPhotos(c.y, c.m); if (!ph[c.d]) c.d = Number(Object.keys(ph).sort((a, b) => b - a)[0] || c.d); } renderCalendarMode(previousMode, true); buzz(8); },
    c2Day: d => { const c = calState(), previousMode = c.mode; c.y = Number(d.y); c.m = Number(d.m); c.d = Number(d.d); c.mode = 'week'; renderCalendarMode(previousMode, false); buzz(6); },
    c2Month: d => { const c = calState(), n = new Date(c.y, c.m - 1 + Number(d.d), 1); c.y = n.getFullYear(); c.m = n.getMonth() + 1; c.d = 1; state.histYear = c.y; render({keepScroll: true}); topEl.innerHTML = header(); buzz(6); },
    c2Week: d => { const c = calState(), n = new Date(c.y, c.m - 1, c.d + 7 * Number(d.d)); c.y = n.getFullYear(); c.m = n.getMonth() + 1; c.d = n.getDate(); state.histYear = c.y; render({keepScroll: true}); buzz(6); },
    globeHist: () => { closeGlobe(); ACT.go({view: 'archive'}); },
    lkShare: () => { const data = {title: currentLook() ? currentLook().name : 'OOTD', url: location.href}; if (navigator.share) navigator.share(data).catch(() => {}); else { try { navigator.clipboard.writeText(data.url); toast('링크를 복사했어요'); } catch (e) { toast('공유는 지원되지 않아요'); } } buzz(8); },
    wOpen: d => { state.wView = d.v; state.wFolder = ''; state.wHome = false; render({keepScroll: false}); buzz(8); },
    wHome: () => { state.wHome = true; state.wSelMode = false; state.wSel = []; render({keepScroll: false}); buzz(6); },
    ootdOpen: () => { state.onboardingComplete = false; state.ootdDraft = {img: '', items: []}; openSheet('ootd'); },
    ootdRetake: () => { if (state.ootdDraft) { state.ootdDraft.img = ''; renderSheets(); } },
    ootdItem: d => { const dr = state.ootdDraft; if (!dr) return; const k = dr.items.indexOf(d.id); if (k >= 0) dr.items.splice(k, 1); else dr.items.push(d.id); renderSheets(true); buzz(6); },
    ootdPost: () => {
      const dr = state.ootdDraft; if (!dr || !dr.img) return; const now = new Date(), first = dr.items.map(id => W.item(id)).find(Boolean), core = first ? ({청순힙: 'clean', 클래식: 'office', 빈티지: 'vintage', 미니멀: 'minimal', 캐주얼: 'senior'}[first.style] || 'clean') : 'clean';
      const entry = {id: 'oo-' + Date.now().toString(36), img: dr.img, items: dr.items.slice(), core, y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate(), ts: Date.now()};
      store.set(OOTD_KEY, [entry, ...ootdList()].slice(0, 30));
      state.previewDaily = false; state.ootdDraft = null; state.cal2 = {y: entry.y, m: entry.m, d: entry.d, mode: 'month'}; dismissSheets(); openSheet('ootdComplete', entry.id); buzz(12);
    },
    ootdViewDiary: () => { dismissSheets(); state.route = {view: 'archive'}; render(); buzz(8); },
    ootdViewAdvice: d => { const entry = diaryOotd(d.id); if (!entry) return; state.previewDaily = entry.id === 'preview-ootd'; state.cal2 = {y: entry.y, m: entry.m, d: entry.d, mode: 'week'}; dismissSheets(); state.route = {view: 'archive'}; render(); buzz(8); },
    obShop: d => { const sh = state.draft.shops || (state.draft.shops = []), k = sh.indexOf(d.v); if (k >= 0) sh.splice(k, 1); else sh.push(d.v); state.draft.historyImported = false; render({keepScroll: true}); buzz(6); },
    obImportHistory: () => { const shops = state.draft.shops || []; if (!shops.length) return; state.draft.historyImported = true; render({keepScroll: true}); toast(`구매한 옷 ${W.owned().length}벌을 불러왔어요`); buzz(12); },
    ootdMore: () => { const dr = state.ootdDraft; if (!dr) return; dr.more = !dr.more; renderSheets(true); buzz(6); },
    popClose: () => wnPopClose(),
    popOpen: d => { wnPopClose(); ACT.product(d); },
    popRemove: d => { wnPopClose(); state.look = state.look.filter(x => x.id !== d.id); saveLook(); render({keepScroll: true}); toast('정리에서 뺐어요'); buzz(8); },

    weekOpen: () => { $('ask-n')?.remove(); store.set(ASK_SNOOZE, askToday()); state.askOff = true; openSheet('week'); },
    askShow: () => { store.set(ASK_SNOOZE, ''); state.askOff = false; showAsk(true); },
    fitSend: () => { if (session.personId) ACT.mixKeep(); else { toast('오늘의 코디로 저장했어요 ✓'); buzz(12); } },
    wView: d => { state.wView = d.v; state.wMenu = false; state.wFolder = ''; render({keepScroll: true}); buzz(6); },
    wLay: d => { state.wLay = d.v; render({keepScroll: true}); buzz(8); },
    wOnlyWish: () => { state.wView = state.wView === 'wish' ? 'all' : 'wish'; state.wFolder = ''; state.wCat = ''; render({keepScroll: true}); buzz(8); },
    wCat: d => { state.wCat = d.v; state.wMenu = false; render({keepScroll: true}); buzz(6); },
    wMenu: () => { state.wMenu = !state.wMenu; render({keepScroll: true}); buzz(4); },
    wShow: d => { const cur = {mine: true, wish: true, ...(state.wShow || {})}; cur[d.k] = !cur[d.k]; if (!cur.mine && !cur.wish) cur[d.k === 'mine' ? 'wish' : 'mine'] = true; state.wShow = cur; render({keepScroll: true}); buzz(6); },
    folderNameSave: d => { const v = (document.getElementById('fn-in')?.value || '').trim().slice(0, 10); if (v && v !== FOLDER_NAME[d.em]) folderNames[d.em] = v; else delete folderNames[d.em]; store.set(FOLDER_NAME_KEY, folderNames); dismissSheets(); render({keepScroll: true}); toast('폴더 이름을 바꿨어요'); buzz(8); },
    folderNameReset: d => { delete folderNames[d.em]; store.set(FOLDER_NAME_KEY, folderNames); dismissSheets(); render({keepScroll: true}); toast('원래 이름으로 돌렸어요'); buzz(6); },
    wFolder: d => { state.wFolder = d.v; state.wView = d.v ? 'wish' : 'all'; state.wMenu = false; render({keepScroll: true}); buzz(4); },
    setFolder: d => {
      const em = d.em, f = EMOJI.find(([x]) => x === em); if (!f) return; const label = f[1], e = state.look.find(x => x.id === d.id);
      if (e && e.reason === label) { e.reason = ''; toast('폴더에서 뺐어요'); }
      else if (e) { e.reason = label; toast(`${em} ${fname(em)} 폴더에 담았어요`); }
      else { state.look.push({id: d.id, folder: null, savedAt: Date.now(), reason: label}); toast(`${em} ${fname(em)} 폴더에 담았어요`); }
      saveLook(); buzz(8); renderSheets(true); renderTabs(); if (state.route.view === 'my') render({keepScroll: true});
    },
    buyNow: d => { const it = W.item(d.id), o = offersOf(it), pick = (d.shop && o.find(x => x.shop === d.shop)) || o[0] || {shop: it.shop, price: it.price}; state.buy = {id: d.id, ...pick}; openSheet('seller', d.id); },
    buyGo: d => { const it = W.item(d.id), by = state.buy && state.buy.id === d.id ? state.buy : {shop: it.shop}; dismissSheets(); toast(`${by.shop}로 이동했어요 · 시연용이라 결제는 안 돼요`); buzz(12); },
    restock: d => { const key = 'otgalpi.v3.restock', cur = store.get(key) || [], on = cur.includes(d.id); store.set(key, on ? cur.filter(x => x !== d.id) : [...cur, d.id]); toast(on ? '재입고 알림을 껐어요' : '재입고되면 알려 드릴게요'); renderSheets(true); buzz(8); },
    moodOpen: () => { const st = viewEl.querySelector('.stage'); if (st && !st.classList.contains('sheet-open')) { st.classList.add('sheet-open'); buzz(6); } },
    bookPlay: (d, el) => { const f = el.closest('.bx-fit'); if (!f) return; const on = !f.classList.contains('playing'); f.classList.toggle('playing', on); el.setAttribute('aria-pressed', String(on)); buzz(8); },
    searchOpen: () => {
      const sr = $('srch'); if (!sr || !sr.hidden) return; sr.hidden = false; void sr.offsetWidth; sr.classList.add('on'); buzz(8);
      setTimeout(() => $('q')?.focus({preventScroll: true}), RM ? 0 : 140);
    },
    searchClose: () => {
      const sr = $('srch'); if (!sr || sr.hidden) return; const q = $('q'); sr.classList.remove('on', 'has-photo', 'searching'); if (q) { q.value = ''; q.blur(); }
      doSearch(''); const ph = $('srch-photo'); if (ph) ph.innerHTML = ''; setTimeout(() => { if (!sr.classList.contains('on')) sr.hidden = true; }, RM ? 0 : 340);
    },
    searchX: () => { const q = $('q'), sr = $('srch'); if (q) q.value = ''; sr?.classList.remove('typed', 'has-photo', 'searching'); const ph = $('srch-photo'); if (ph) ph.innerHTML = ''; doSearch(''); q?.focus({preventScroll: true}); buzz(4); },
    searchPhoto: () => $('qimg')?.click(),
    searchPhotoClear: () => { const sr = $('srch'); sr?.classList.remove('has-photo'); const ph = $('srch-photo'); if (ph) ph.innerHTML = ''; $('q')?.focus({preventScroll: true}); },
    moodList: () => { const st = viewEl.querySelector('.stage'); if (st) { st.classList.toggle('sheet-open'); buzz(6); } },
    follow: d => { const c = cores.find(x => x.id === d.id); if (!c) return; const had = follows.has(d.id); if (had) follows.delete(d.id); else follows.add(d.id); store.set('otgalpi.v3.follow', [...follows]); renderSheets(true); render({keepScroll: true}); toast(had ? `${c.name} 팔로우를 취소했어요` : `${c.name} 팔로우했어요`); buzz(8); },
    holdDo: d => {
      const e = state.look.find(x => x.id === d.id), it = W.item(d.id); if (!e || !it) return;
      if (d.do === 'remove') { state.look = state.look.filter(x => x.id !== d.id); saveLook(); toast('담은 옷에서 뺐어요'); }
      else if (d.do === 'keep' || d.do === 'later') { e.reviewedAt = Date.now(); saveLook(); toast('그대로 둘게요'); }
      else if (d.do === 'pair') { e.reviewedAt = Date.now(); saveLook(); state.fitMine = 'auto'; state.fitFixed = [it.id]; state.fitCustom = true; loadBench(ozOutfit([it.id]), {name: '', personId: null}); openSheet('mixed'); }
      else { e.reviewedAt = Date.now(); saveLook(); openSheet('product', d.id); }
      renderTabs(); render({keepScroll: true}); buzz(8); if (!askTodo().length) toast('오늘 확인할 옷, 다 봤어요');
    },
    nbPick: d => { if (d.kind === 'y') { state.nbY = Number(d.key); state.nbM = 0; } else state.nbM = Number(d.key); render({keepScroll: true}); buzz(4); },
    nbOpen: d => { if (d.kind === 'archive') openSheet('archive', d.id); else ACT.openLookRec({id: d.id}); },
    tidyRemove: d => { if (!state.look.some(e => e.id === d.id)) return; state.look = state.look.filter(e => e.id !== d.id); saveLook(); renderSheets(true); renderTabs(); render({keepScroll: true}); toast(state.look.length ? `뺐어요 · ${state.look.length}벌 남았어요` : '모두 뺐어요'); buzz(6); },
    tidyAuto: async () => {
      if (state.tidyAnimating) return;
      const ids = [...tidyPlan().why.keys()]; if (!ids.length) return;
      state.tidyAnimating = true;
      dismissSheets(); state.wView = 'wish'; state.wFolder = ''; state.wSelMode = false; state.tidyHidden = true; render({keepScroll: false});
      try {
        if (!RM) {
          await new Promise(r => setTimeout(r, 90));
          const clouds = [], animations = []; let puffIndex = 0;
          try {
            for (const card of document.querySelectorAll('.fx-grid .gc[data-id]')) {
              if (!ids.includes(card.dataset.id)) continue;
              const box = card.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) continue;
              const cloud = document.createElement('div'); cloud.className = 'tidy-puff'; cloud.setAttribute('aria-hidden', 'true');
              cloud.style.left = `${box.left + box.width / 2}px`; cloud.style.top = `${box.top + box.height * .43}px`;
              cloud.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; document.body.appendChild(cloud); clouds.push(cloud);
              const delay = puffIndex++ * 35;
              animations.push(card.animate([{opacity:1,transform:'scale(1)'},{opacity:.75,transform:'scale(1.035)',offset:.22},{opacity:0,transform:'scale(.83)'}],{delay,duration:320,easing:'ease-in',fill:'forwards'}).finished);
              animations.push(cloud.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.08)',offset:.38},{opacity:.9,transform:'translate(-50%,-52%) scale(1)',offset:.58},{opacity:0,transform:'translate(-50%,-63%) scale(1.2)'}],{delay,duration:480,easing:'ease-out',fill:'both'}).finished);
              cloud.querySelectorAll('i').forEach((dot, i) => { if (i < 3) return; dot.animate([{transform:'translate(0,0) scale(.4)',opacity:0},{opacity:1,offset:.32},{transform:`translate(${i === 3 ? -12 : 12}px,-13px) scale(1)`,opacity:0}],{delay,duration:480,easing:'ease-out'}); });
            }
            await Promise.all(animations);
          } finally { clouds.forEach(cloud => cloud.remove()); }
        }
      } finally {
        const selected = new Set(ids), before = state.look.length; state.look = state.look.filter(e => !selected.has(e.id)); const n = before - state.look.length;
        saveLook(); state.tidyAnimating = false; renderTabs(); render({keepScroll: true}); if (n) toast(`${n}벌을 정리했어요`); buzz(10);
      }
    },
    tidyClear: () => { if (!window.confirm('담은 옷을 모두 뺄까요?')) return; state.look = []; saveLook(); dismissSheets(); renderTabs(); render({keepScroll: true}); toast('모두 뺐어요'); },
    mixCloset: d => {
      state.fitMine = 'auto';
      const pid = d.person, pool = {};
      W.outfits(pid).forEach(o => Object.entries(o.slots).forEach(([sl, id]) => { if (id && W.item(id) && !W.item(id).sold) (pool[sl] = pool[sl] || new Set()).add(id); }));
      (closetItems[pid] || []).forEach(id => { const it = W.item(id); if (it && !it.sold) (pool[it.slot] = pool[it.slot] || new Set()).add(id); });
      const prev = session && session.personId === pid ? {...session.slots} : {}, slots = emptySlots();
      Object.keys(slots).forEach(sl => { const arr = [...(pool[sl] || [])]; if (!arr.length) return; const alt = arr.filter(id => id !== prev[sl]); const from = alt.length ? alt : arr; slots[sl] = from[Math.floor(Math.random() * from.length)]; });
      loadBench(snapFit(slots), {name: '', personId: null});
      if (state.sheets.some(x => x.type === 'mixed')) renderSheets(true); else openSheet('mixed'); buzz(10);
    },
    tidyOpen: () => { openSheet('tidy'); },
    tidyHide: () => { state.tidyHidden = true; render({keepScroll: true}); buzz(6); },
    fitMine: d => { state.fitMine = d.v; state.fitFixed = []; state.fitSeen = new Set(); ACT.mix(); },
    mixKeep: () => { let n = 0; lookItems().forEach(({it}) => { if (!owned(it) && !it.sold && !isSaved(it.id)) { state.look.push({id: it.id, folder: null, savedAt: Date.now()}); n++; } }); saveLook(); dismissSheets(); renderTabs(); render({keepScroll: true}); toast(n ? `같이 코디된 상품 ${n}개를 담았어요` : '이미 모두 담겨 있어요'); buzz(10); },
    mix: () => {
      let sl;
      if (state.fitFixed && state.fitFixed.length) { state.fitCustom = true; state.fitSeen = state.fitSeen || new Set(); Object.values(session ? session.slots : {}).filter(Boolean).forEach(x => state.fitSeen.add(x)); sl = ozOutfit(state.fitFixed, {avoid: state.fitSeen}); }
      else if (state.fitMine === 'one' || state.fitMine === 'two') {
        state.fitCustom = true; state.fitSeen = state.fitSeen || new Set(); Object.values(session ? session.slots : {}).filter(Boolean).forEach(x => state.fitSeen.add(x)); state.fitTick = (state.fitTick || 0) + 1;
        const want = state.fitMine === 'two' ? 2 : 1, g = profile.gender === 'm' ? 'm' : 'f', nOwn = f => Object.values(f.slots).filter(id => { const it = W.item(id); return it && owned(it); }).length;
        const pool = FIT_SETS.filter(f => (g === 'f' || !f.f) && nOwn(f) >= want && Object.values(f.slots).every(id => { const it = W.item(id); return it && !it.sold; }));
        const cand = pool.filter(f => f.n !== state.fitN), f = (cand.length ? cand : pool)[state.fitTick % (cand.length || pool.length || 1)];
        if (f) { state.fitN = f.n; sl = {...f.slots}; } else sl = pickFit();
      }
      else { state.fitCustom = false; sl = pickFit(); }
      loadBench(sl, {name: '', personId: null}); if (state.sheets.some(x => x.type === 'mixed')) renderSheets(true); else { tab('bench'); openSheet('mixed'); } buzz(10); },
    reopen: d => { const o = W.savedOutfits()[Number(d.i)]; if (!o) return; session = newSession({slots: o.slots, original: o.original, name: o.name, mode: o.personId ? 'clone' : 'mix', personId: o.personId, held: new Set(o.heldIds), saved: true}); persistSession(); openPlan(); },
    filter: d => { state.filter = d.name; render({keepScroll: true}); },
    product: (d, el, e) => { if (e) lastTap = {x: e.clientX, y: e.clientY}; openSheet('product', d.id); },
    pickFromSheet: (d, el) => { const it = W.item(d.id); if (isPicked(d.id)) { unpickPiece(d.id); renderSheets(true); renderTabs(); renderBar(); toast('담은 옷에서 뺐어요'); buzz(6); return; } if (!owned(it) && !isSaved(d.id)) { state.look.push({id: d.id, folder: null, savedAt: Date.now()}); saveLook(); } pickPiece(d.id); const rect = (el.querySelector('.photo') || el).getBoundingClientRect(); dismissSheets(); renderTabs(); renderBar(); fly(rect, tabsEl.querySelector('[data-view="bench"]'), visual(it)); toast(it.sold ? '품절이라 구매 금액에서는 빠져요' : `${it.name} 가져왔어요`); },
    sheet: d => { if (d.type === 'check') autoPlan(); openSheet(d.type, d.id || null); }, closeSheet,
    priceCap: d => { state.priceCap = Number(d.v); render({keepScroll: true}); buzz(6); },
    budgetToggle: () => { if (budget.only) { budget.only = false; store.set(KEYS.budget, budget); renderSheets(true); render({keepScroll: true}); toast('예산 보기를 껐어요'); } else if (budget.amount) { budget.only = true; store.set(KEYS.budget, budget); renderSheets(true); render({keepScroll: true}); } else openSheet('budget'); },
    budgetOnly: () => { budget.only = !budget.only; store.set(KEYS.budget, budget); renderSheets(true); render({keepScroll: true}); },
    saveBudget: () => { const a = readNum('bg-amt'); if (!a) { toast('금액을 입력해 주세요'); return; } budget = {...budget, amount: a * 10000, only: true}; store.set(KEYS.budget, budget); dismissSheets(); render({keepScroll: true}); toast(`${a}만원 안에서 보여 드릴게요`); },
    addLook: d => { if (!isSaved(d.id)) { state.look.push({id: d.id, folder: null}); saveLook(); } state.sheets.pop(); openSheet('folders', d.id); },
    removeLook: d => { state.look = state.look.filter(e => e.id !== d.id); saveLook(); dismissSheets(); render({keepScroll: true}); toast('담은 옷에서 뺐어요'); },
    chooseFolder: d => { const e = state.look.find(x => x.id === d.id); e.folder = d.name || null; saveLook(); renderSheets(true); },
    doneFolder: () => { dismissSheets(); tab('my'); state.myTab = 'stash'; render(); },
    importArchive: () => { const ids = [...sheetsEl.querySelectorAll('input:checked')].map(i => i.value); if (!ids.length) return; ids.forEach(id => { if (!isSaved(id)) state.look.push({id, folder: null}); }); saveLook(); dismissSheets(); toast(`찜에 옷 ${ids.length}개를 담았어요.`); },
    wMode: d => { state.wardrobeMode = d.mode; state.wardrobeSlot = ''; render({keepScroll: true}); }, wSlot: d => { state.wardrobeSlot = d.slot; render({keepScroll: true}); },
    toggleOwned: d => { const on = W.toggleOwned(d.id); render({keepScroll: true}); toast(on ? '내 옷장에 추가했어요.' : '내 옷장에서 뺐어요.'); },
    toggleSave: d => { const was = isSaved(d.id); state.look = was ? state.look.filter(e => e.id !== d.id) : [...state.look, {id: d.id, folder: null}]; saveLook(); render({keepScroll: true}); toast(was ? '찜에서 뺐어요.' : '찜했어요. 피드에 반영돼요.'); },
    openSlot: d => { if (session && !session.rolling) openSheet('slot', d.slot); },
    pickSlot: d => { if (session.rolling) return; autoSave(d.id); settle({...session.slots, [d.slot]: d.id}, session.original); renderSheets(true); buzz(8); },
    toggleLock: d => { session.locks.has(d.slot) ? session.locks.delete(d.slot) : session.locks.add(d.slot); repaintBench(); renderSheets(true); },
    toggleBuyRow: d => { session.held.has(d.id) ? session.held.delete(d.id) : session.held.add(d.id); session.saved = false; persistSession(); repaintBench(); renderSheets(true); },
    selSlot: d => { state.benchSel = state.benchSel === d.slot ? null : d.slot; if (state.benchSel) state.benchNote = ''; repaintBench(); if (state.benchSel) setTimeout(() => viewEl.querySelector('.strip')?.scrollIntoView({block: 'nearest', behavior: RM ? 'auto' : 'smooth'}), 60); },
    closeBench: () => { state.benchOpen = false; state.benchSel = null; state.benchNote = ''; render(); },
    stripKeep: () => { state.benchSel = null; repaintBench(); },
    planOpen: d => { state.planOpen = state.planOpen === d.id ? null : d.id; renderSheets(true); },
    planPick: d => { const prev = W.item(session.slots[d.slot]); session.slots[d.slot] = d.id; session.held.delete(prev?.id); session.held.delete(d.id); state.planOpen = null; persistSession(); renderSheets(true); repaintBench(); buzz(10); },
    stripPick: d => {
      const prev = W.item(session.slots[d.slot]), it = W.item(d.id); if (!it) return;
      session.slots[d.slot] = d.id; session.held.delete(prev?.id); session.held.delete(d.id); state.benchSel = null;
      const saved = prev && !owned(prev) && owned(it) ? prev.price : 0;
      state.benchNote = owned(it) ? `<b>Styling note</b>&nbsp; ${esc(whisperOf(it) || `내 ${it.kind || '옷'}으로 바꿔서 ${saved ? won(saved) + ' 아꼈어요' : '추가 비용이 없어요'}`)}` : `<b>Mix</b>&nbsp; ${esc(it.name)}으로 바꿨어요`;
      persistSession(); repaintBench(); buzz(10);
      requestAnimationFrame(() => viewEl.querySelector(`.slot2[data-slot="${d.slot}"]`)?.classList.add('flip'));
    },
    toggleLater: d => { if (d.v === 'later') session.held.add(d.id); else session.held.delete(d.id); persistSession(); renderSheets(true); repaintBench(); buzz(6); },
    finishCheck: () => {
      const {selected} = studioSummary(); session.decidedAt = Date.now(); persistSession(); confetti(lastTap.x, lastTap.y, 22); buzz(18);
      if (selected.length) { state.sheets.pop(); openSheet('purchase'); return; }
      ACT.doneLook();
    },
    doneLook: () => { const later = lookItems().filter(x => session.held.has(x.it.id) && !owned(x.it) && !x.it.sold).length; dismissSheets(); toast(later ? '살 옷은 판매처로, 나중에 고른 옷은 somewear가 지켜볼게요' : '정리했어요 · 기억에 남겨 뒀어요'); state.myTab = 'stash'; setTimeout(() => tab('my'), RM ? 0 : 900); },
    decide: d => {
      const it = W.item(d.id), slot = d.slot; if (!it) return;
      if (d.v === 'have') {
        if (owned(it)) return;
        const sim = W.similar(it.id)[0];
        if (!sim) { openSheet('slot', slot); return; }
        session.slots[slot] = sim; toast(`내 ‘${W.item(sim).name}’으로 바꿨어요 · 추가 비용 0원`);
      } else {
        if (owned(it)) { const o = W.item(session.original[slot]); if (o && !owned(o)) session.slots[slot] = o.id; else { toast('되돌릴 원래 옷이 없어요'); return; } }
        const cur = W.item(session.slots[slot]); if (d.v === 'hold') session.held.add(cur.id); else session.held.delete(cur.id);
      }
      session.saved = false; persistSession(); repaintBench(); buzz(8);
    },
    holdWhy: d => { session.holdWhy[d.id] = session.holdWhy[d.id] === d.v ? '' : d.v; persistSession(); repaintBench(); buzz(6); },
    setBudget: d => { session.budget = Number(d.v) || 0; persistSession(); dismissSheets(); repaintBench(); },
    openLookRec: d => { const l = looks.find(x => x.id === d.id); if (!l) return; const ok = o => Object.fromEntries(W.slots.map(sl => [sl.id, W.item(o?.[sl.id]) ? o[sl.id] : null])); session = newSession({slots: ok(l.slots), original: ok(l.original), personId: people[l.personId] ? l.personId : null, name: l.name || '', mode: l.mode === 'clone' ? 'clone' : 'mix', held: new Set(l.held || []), holdWhy: l.holdWhy || {}, budget: l.budget || 0, lookId: l.id, savedAt: l.savedAt || 0, decidedAt: l.decidedAt || 0}); persistSession(); state.benchSel = null; state.benchNote = ''; openPlan(); },
    openOrigin: () => { const pid = session?.personId, idx = pid ? W.outfits(pid).findIndex(o => o.name === session.name) : -1; if (idx >= 0) openLookView(pid, idx, lastTap); else toast('원본 LOOK을 찾지 못했어요'); },
    toggleLike: d => { const had = isSaved(d.id); if (had) state.look = state.look.filter(e => e.id !== d.id); else state.look.push({id: d.id, folder: null, savedAt: Date.now()}); saveLook(); renderSheets(true); if (state.route.view === 'my') render({keepScroll: true}); else renderTabs(); toast(had ? '찜을 뺐어요' : '찜했어요'); buzz(6); },
    pickReason: d => { if (!state.reasonDraft) return; state.reasonDraft.reason = state.reasonDraft.reason === d.v ? '' : d.v; renderSheets(true); buzz(6); },
    saveReason: d => {
      const dr = state.reasonDraft || {reason: '', note: ''};
      let e = state.look.find(x => x.id === d.id); if (!e) { e = {id: d.id, folder: null, savedAt: Date.now()}; state.look.push(e); } if (!e.savedAt) e.savedAt = Date.now();
      e.reason = dr.reason; e.note = dr.note.trim().slice(0, 40); saveLook(); state.reasonDraft = null; dismissSheets();
      if (state.route.view === 'my') render({keepScroll: true}); else renderTabs();
      toast(e.reason ? `‘${e.reason}’로 저장했어요 · MY의 찜한 옷에서 볼 수 있어요` : '저장했어요 · MY의 찜한 옷에서 볼 수 있어요');
    },
    goSaved: () => { dismissSheets(); state.myTab = 'stash'; state.feedShown = false; tab('my'); setTimeout(() => $('saved-outfits')?.scrollIntoView({block: 'start', behavior: RM ? 'auto' : 'smooth'}), 60); },
    pickFit: d => { if (pickPiece(d.id)) { renderTabs(); toast(`${W.item(d.id).name}을 LOOK에 담았어요`); buzz(8); const m = viewEl.querySelector(`.fm[data-id="${d.id}"]`); m?.classList.add('got'); } },
    fitMake: () => { const r = recommend('내 취향에 맞춰 코디해줘'); if (!r.complete) { toast('맞는 옷이 부족해요 · 옷을 더 담아 보세요'); return; } loadBench(r.slots, {name: '나한테 맞춘 한 벌'}); openPlan(); toast('내 정보에 맞춰 한 벌을 만들었어요'); },
    goShop: d => { toast(`${d.shop} 결제 화면이에요 · 시연이라 실제 결제는 안 돼요`); buzz(10); },
    lock: d => { if (session.rolling || !session.slots[d.slot]) return; session.locks.has(d.slot) ? session.locks.delete(d.slot) : session.locks.add(d.slot); repaintBench('lock-' + d.slot); },
    cycle: d => {
      if (session.rolling || session.locks.has(d.slot)) return;
      const pool = W.pool(d.slot, savedIds()), at = pool.indexOf(session.slots[d.slot]), next = pool[(at + 1) % pool.length];
      if (!next || next === session.slots[d.slot]) return;
      const original = {...session.original}; if (session.mode === 'mix') original[d.slot] = next;
      settle({...session.slots, [d.slot]: next}, original, 'cycle-' + d.slot);
    },
    swapTo: d => { if (session.rolling) return; autoSave(d.id); const original = {...session.original}; if (session.mode === 'mix') original[d.slot] = d.id; settle({...session.slots, [d.slot]: d.id}, original, 'cycle-' + d.slot); const c = document.querySelector(`.tile[data-slot="${d.slot}"]`); if (c) c.dataset.settled = 'true'; buzz(10); },
    replace: d => { if (session.rolling || session.locks.has(d.slot)) return; const r = W.similar(session.slots[d.slot])[0]; if (r) settle({...session.slots, [d.slot]: r}, session.original, 'replace-' + d.slot); },
    replaceAll: () => { if (session.rolling) return; const ownedSet = new Set(W.owned()), next = {...session.slots}; for (const {id} of W.slots) if (!session.locks.has(id) && next[id] && !ownedSet.has(next[id])) next[id] = W.similar(next[id])[0] || next[id]; settle(next, session.original, 'replace-all'); },
    restore: d => { if (session.rolling || session.locks.has(d.slot) || !session.original[d.slot]) return; settle({...session.slots, [d.slot]: session.original[d.slot]}, session.original, 'restore-' + d.slot); },
    roll,
    save: () => {
      if (session.saved || session.rolling || !benchCount()) return;
      const saved = W.saveOutfit({name: session.name || '내 MIX ' + (W.savedOutfits().length + 1), slots: session.slots, personId: session.personId, original: session.original, heldIds: [...session.held]});
      if (!saved) { toast('LOOK을 저장하지 못했어요.'); return; }
      session.saved = true; persistSession(); repaintBench('save'); renderTabs(); confetti(innerWidth / 2, innerHeight - 140, 22); openSheet('saved');
    },
    calMonth: d => { let {y, m} = state.cal; m += Number(d.d); if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } state.cal = {y, m, sel: ''}; render({keepScroll: true}); viewEl.querySelector(`[data-act="calMonth"][data-d="${d.d}"]`)?.focus({preventScroll: true}); },
    calDay: d => { state.cal.sel = d.date; render({keepScroll: true}); viewEl.querySelector(`[data-date="${d.date}"]`)?.focus({preventScroll: true}); },
    calJump: d => { const [y, m] = d.date.split('-').map(Number); state.cal = {y, m: m - 1, sel: d.date}; render({keepScroll: true}); }
  };
  const CHANGE = {
    obGalleryFile: el => { const f = el.files && el.files[0]; if (!f || !state.draft) return; const url = URL.createObjectURL(f), im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); if (!state.draft || ONB[state.step] !== 'photos') return; state.draft.ootdPhoto = cv.toDataURL('image/jpeg', .82); state.draft.ootdSelected = [0]; ACT.stepNext(); }; im.onerror = () => { URL.revokeObjectURL(url); toast('사진을 불러오지 못했어요'); }; im.src = url; },
    closetNameSet: el => { const v = el.value.trim().slice(0, 14); store.set(CLOSET_KEY, v || '소현의 옷장'); el.value = closetName(); },
    avatarPick: el => {
      const f = el.files && el.files[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const c = document.createElement('canvas'), n = 240, r = Math.min(im.width, im.height), cx = c.getContext('2d'); c.width = c.height = n; cx.drawImage(im, (im.width - r) / 2, (im.height - r) / 2, r, r, 0, 0, n, n); try { store.set(AVATAR_KEY, c.toDataURL('image/jpeg', .85)); } catch { /* 저장 실패 */ } URL.revokeObjectURL(url); render({keepScroll: true}); };
      im.onerror = () => URL.revokeObjectURL(url); im.src = url; el.value = '';
    },
    ootdFile: el => {
      const f = el.files && el.files[0]; if (!f || !state.ootdDraft) return; const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); state.ootdDraft.img = cv.toDataURL('image/jpeg', .82); URL.revokeObjectURL(url); renderSheets(true); };
      im.src = url;
    },
    searchImg: el => {
      const f = el.files && el.files[0]; if (!f) return; const sr = $('srch'), ph = $('srch-photo'), box = $('results'), q = $('q'); if (!sr || !ph || !box) return;
      const url = URL.createObjectURL(f); if (q) q.value = ''; sr.classList.add('has-photo', 'searching'); sr.classList.remove('typed'); box.innerHTML = '';
      ph.innerHTML = `<div class="sp-head"><span class="sp-th"><img src="${url}" alt="고른 사진"></span><div><b>사진을 보는 중이에요</b><small>분위기와 옷의 결을 읽고 있어요</small></div><button type="button" class="sp-x" data-act="searchPhotoClear" aria-label="사진 지우기">${IC_X}</button></div><div class="sp-shimmer" aria-hidden="true"><i></i><i></i><i></i></div>`;
      let h = 0; const key = f.name + f.size; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
      setTimeout(() => {
        if (!sr.classList.contains('has-photo')) return;
        const order = cores.map((c, i) => ({c, k: (h >> i * 3) % 7 + i * 0.01})).sort((x, y) => y.k - x.k).slice(0, 3).map(x => x.c);
        const rows = [];
        order.forEach((c, n) => { const rs = runSearch(c.name); const core = rs.find(r => r.kind === 'core'); if (core) rows.push(core); if (n < 2) rs.filter(r => r.kind === 'look').slice(0, 1).forEach(r => rows.push(r)); });
        ph.querySelector('.sp-head div').innerHTML = `<b>이 사진과 비슷한 분위기</b><small>시연용이에요 · 파일 이름과 크기로 결과를 정해요</small>`; ph.querySelector('.sp-shimmer')?.remove();
        box.innerHTML = `<ul class="res-list">${rows.map(r => resultRow(r, [])).join('')}</ul>`; box.scrollTop = 0; buzz(8);
      }, RM ? 0 : 1500);
      el.value = '';
    },
    weekFiles: el => { const wk = state.week || (state.week = {files: [], phase: 'pick'}); [...el.files].forEach(f => { if (wk.files.length < 20) wk.files.push({url: URL.createObjectURL(f), name: f.name, size: f.size}); }); el.value = ''; renderSheets(true); },
    codiName: el => { session.name = el.value.trim().slice(0, 20); state.nameEdit = false; persistSession(); renderSheets(true); },
    buy: el => { if (session.rolling) return; el.checked ? session.held.delete(el.dataset.id) : session.held.add(el.dataset.id); session.saved = false; persistSession(); repaintBench('buy-' + el.dataset.id); },
    importCount: () => { const n = sheetsEl.querySelectorAll('input:checked').length, b = $('import-btn'); b.disabled = !n; b.textContent = n ? `선택한 옷 ${n}개를 담기` : '선택한 옷을 담기'; }
  };
  const SUBMIT = {
    saveProfile: () => {
      const bg = Math.max(0, Number(state.draft.budgetMan) || 0); budget = {...budget, amount: bg * 10000, only: bg > 0}; store.set(KEYS.budget, budget);
      if (!state.editing && state.draft.ootdSelected?.length) { const photos = ['assets/ootd-camera-demo.jpg', 'assets/daily/clean.jpg', 'assets/daily/minimal.jpg', 'assets/daily/office.jpg', 'assets/daily/vintage.jpg', 'assets/daily/f-senior.jpg']; const existing = ootdList(); const added = state.draft.ootdSelected.map((i, n) => { const day = new Date(); day.setDate(day.getDate() - n); return {id: state.draft.ootdPhoto && i === 0 ? 'onb-photo-' + Date.now().toString(36) : 'onb-demo-' + i, img: state.draft.ootdPhoto && i === 0 ? state.draft.ootdPhoto : photos[i], items: [], core: 'clean', y: day.getFullYear(), m: day.getMonth() + 1, d: day.getDate(), ts: day.getTime()}; }).filter(o => o.img && !existing.some(x => x.id === o.id)); store.set(OOTD_KEY, [...added, ...existing].slice(0, 30)); }
      profile = normalizeProfile(state.draft); store.set(KEYS.profile, profile);
      finishOnboarding(true);
    },
    register: form => {
      const created = W.addOwned(Object.fromEntries(new FormData(form)));
      if (!created) { toast('옷 이름과 종류를 확인해 주세요.'); return; }
      dismissSheets(); state.wardrobeSlot = ''; render({keepScroll: true}); toast('내 옷장에 등록했어요.');
    }
  };
  async function finishOnboarding(saved) {
    const showDiary = saved && !state.editing && (state.draft?.ootdSelected?.length || 0) > 0;
    store.set(KEYS.onboarded, 'done'); state.draft = null;
    if (state.editing) { state.editing = false; state.step = 0; state.route = {view: 'my'}; state.history.length = 0; state.feedShown = false; render(); toast(saved ? '내 정보를 반영했어요. 피드가 달라졌어요' : '닫았어요'); return; }
    state.step = 0; state.history.length = 0; state.route = {view: 'explore'}; state.explore = {level: 'universe', core: 'clean', person: null}; state.enter = 'in'; render();
    if (showDiary && ootdList().length) { state.onboardingComplete = true; openSheet('ootdComplete', ootdList()[0].id); }
  }

  /* 썸네일 꾹 누르기 → 이모지 툴팁. 이모지 하나 누르면 찜 완료(이유 = 그 이모지) */
  let follows = new Set((() => { const r = store.get('otgalpi.v3.follow'); return Array.isArray(r) ? r : []; })());
  /* 탐색 화면 스킨: 폴더(desk)가 기본, 행성(planet)은 ?skin=planet 으로 그대로 남겨 둔다 */
  const SKIN = (() => { try { const q = new URLSearchParams(location.search).get('skin'); if (q === 'planet' || q === 'desk') localStorage.setItem('otgalpi.v3.skin', q); return localStorage.getItem('otgalpi.v3.skin') === 'planet' ? 'planet' : 'desk'; } catch { return 'desk'; } })();
  const EN_NAME = {clean: 'Clean Girl', office: 'Office Core', senior: 'Eclectic Grandpa', minimal: 'Demure', vintage: 'Granola Core', street: 'Street Mood', y2k: 'Y2K Girl', preppy: 'Preppy', gorp: 'Gorpcore', romantic: 'Romantic'};
  const deskCore = () => { const f = [...follows].filter(id => cores.some(c => c.id === id)); return cores.find(c => c.id === f[f.length - 1]) || cores[0]; };
  const deskDate = () => { const d = new Date(), m = d.getMonth() + 1, w = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()], sea = m >= 3 && m <= 5 ? 'MILD' : m >= 6 && m <= 8 ? 'WARM' : m >= 9 && m <= 11 ? 'CHILLY' : 'COLD'; return `${String(m).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${w} · ${sea}`; };
  function setDeskTitle() { const c = deskCore(), el = document.getElementById('desk-title'); if (el) { el.querySelector('.t').textContent = EN_NAME[c.id] || c.name; el.querySelector('.sub').textContent = `(${c.desc})`; el.dataset.core = c.id; } }
  /* 코디 보드용 누끼(배경 없는 PNG). 파일은 assets/cut/<상품id>.png */
  const CUT_IDS = new Set(['knit', 'denim', 'bag', 'shoes', 'blazer', 'hood', 'slacks', 'blue-jeans', 'midi-skirt', 'loafers', 'sneakers', 'mary-janes', 'tote', 'crossbody', 'pouch', 'owned-knit', 'owned-shirt', 'owned-denim', 'owned-slacks', 'owned-boots', 'owned-sneakers', 'owned-bag', 'owned-tote', 'knit-2', 'knit-3', 'blazer-2', 'hood-2', 'tee-2', 'tee-3', 'slacks-2', 'slacks-3', 'denim-2', 'skirt-2', 'loafers-2', 'sneakers-2', 'shoes-2', 'mary-janes-2', 'bag-2', 'tote-2', 'crossbody-2', 'blazer-3', 'hood-3', 'skirt-3', 'loafers-3', 'sneakers-3', 'shoes-3', 'mary-janes-3', 'tote-3', 'crossbody-3']);
  const cutImg = it => it.id === 'owned-skirt' ? `<img src="assets/cut/skirt-2.png" alt="" draggable="false">` : CUT_IDS.has(it.id) ? `<img src="assets/cut/${it.id}.png" alt="" draggable="false">` : `<span class="fp-fallback">${visual(it)}</span>`;
  const FIT_NAMES = ['Today\'s fit', 'Main character fit', 'Weekend fit', 'Lazy day fit', 'Date night fit', 'Coffee run fit'];
  /* 메시지 입력창이 한 글자씩 타이핑되고, 그동안 모델과 상품이 차례로 나타난다 */
  /* 입력창에 타이핑되는 AI 조언: 준비된 코디마다 다른 문장 + 담아 둔 옷·내 톤에 맞춘 한 줄. */
  const FIT_ADVICE = {
    1: ['흰 셔츠와 슬랙스로 단정하게 맞췄어요.', '로퍼와 토트백으로 차분하게 마무리해요.'],
    2: ['니트에 데님, 부츠로 포근하게 맞췄어요.', '블랙 가방이 전체 톤을 잡아 줘요.'],
    3: ['재킷을 입으면 슬랙스와 로퍼가 한 벌처럼 이어져요.', '크로스백으로 단정함을 한 겹 풀어 줬어요.'],
    4: ['후디와 청바지는 실패 없는 주말 조합이에요.', '스니커즈로 가볍게 마무리했어요.'],
    5: ['아이보리 니트와 청바지로 가볍게 맞췄어요.', '밝은 토트백이 편안한 분위기를 더해요.'],
    6: ['재킷에 와이드 데님을 매치하면 단정한데 힘이 빠져 보여요.', '부츠가 아래쪽 무게를 잡아 줘요.'],
    7: ['니트에 미디 스커트, 메리제인으로 차분하고 부드러운 무드예요.', '작은 파우치가 포인트가 돼요.'],
    8: ['재킷과 플리츠 스커트는 단정한 오피스 무드예요.', '메리제인으로 딱딱함을 풀어 줬어요.']
  };
  function fitAdvice(by) {
    const f = FIT_SETS.find(x => Object.entries(x.slots).every(([sl, id]) => by[sl] && by[sl].id === id)), all = Object.values(by).filter(Boolean), ks = all.map(i => String(i.kind || '')), has = (...q) => ks.some(k => q.some(x => k.includes(x)));
    const gen = [(has('재킷', '셔츠', '로퍼') ? '단정하게 갖춰 입은 조합이에요.' : has('후디', '스니커즈') ? '편하게 입기 좋은 조합이에요.' : has('스커트', '플랫') ? '차분하고 부드러운 무드예요.' : '무난하게 어울리는 조합이에요.'), all.every(i => NEUTRAL.includes(i.color)) ? '색이 한 톤으로 모여서 깔끔해요.' : '포인트 색이 하나라 눈에 띄어요.'], list = (f && FIT_ADVICE[f.n]) || gen;
    const base = list[(hash(state.fitSeed || '') + (state.fitTick = (state.fitTick || 0) + 1)) % list.length];
    return base;
  }
  let fitTimer = 0;
  function positionMineIndicator(seg) {
    const active = seg?.querySelector('button.on'), indicator = seg?.querySelector('.imc-seg-indicator');
    if (!active || !indicator) return;
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    indicator.style.opacity = '1';
  }
  function mountFit() {
    clearTimeout(fitTimer);
    const seg = sheetsEl.querySelector('.imc-mine .imc-seg');
    if (seg && !seg.querySelector('.imc-seg-indicator')?.style.opacity) positionMineIndicator(seg);
    const sp = sheetsEl.querySelector('.imc-input span'); if (!sp) return;
    const full = sp.dataset.text || '', send = sheetsEl.querySelector('.imc-send'), bar = sheetsEl.querySelector('.imc-input');
    if (RM) { sp.textContent = full; return; }
    sp.textContent = ''; bar.classList.add('typing'); let i = 0;
    const step = () => {
      i++; sp.textContent = full.slice(0, i);
      if (i < full.length) fitTimer = setTimeout(step, 48 + Math.random() * 70);
      else { bar.classList.remove('typing'); send?.classList.add('ready'); fitTimer = setTimeout(() => send?.classList.remove('ready'), 900); }
    };
    fitTimer = setTimeout(step, 260);
  }
  /* 가상 모델 입어 보기(시연): 대표 코디 6벌을 입은 모델 컷 중 섞은 옷과 가장 비슷한 컷을 고른다. */
  /* 모델 컷이 실제로 입고 있는 옷 = 이 상품들. 섞기는 이 대표 코디에서 골라서, 모델과 옆의 상품이 항상 일치한다. */
  const FIT_SETS = [
    {n: 1, slots: {top: 'owned-shirt', bottom: 'owned-slacks', shoes: 'loafers', bag: 'tote'}},
    {n: 2, slots: {top: 'owned-knit', bottom: 'owned-denim', shoes: 'owned-boots', bag: 'owned-bag'}},
    {n: 3, slots: {top: 'blazer', bottom: 'slacks', shoes: 'loafers', bag: 'crossbody'}},
    {n: 4, slots: {top: 'hood', bottom: 'blue-jeans', shoes: 'sneakers', bag: 'crossbody'}},
    {n: 5, slots: {top: 'owned-knit', bottom: 'blue-jeans', shoes: 'owned-sneakers', bag: 'owned-tote'}},
    {n: 6, slots: {top: 'blazer', bottom: 'denim', shoes: 'shoes', bag: 'bag'}},
    {n: 7, f: 1, slots: {top: 'owned-knit', bottom: 'midi-skirt', shoes: 'mary-janes', bag: 'pouch'}},
    {n: 8, f: 1, slots: {top: 'blazer', bottom: 'midi-skirt', shoes: 'mary-janes', bag: 'bag'}}
  ];
  function pickFit() {
    const g = profile.gender === 'm' ? 'm' : 'f', wish = new Set(savedIds().filter(id => { const it = W.item(id); return it && !it.sold && !owned(it); }));
    const sc = f => Object.values(f.slots).filter(id => wish.has(id)).length;
    const pool = FIT_SETS.filter(f => (g === 'f' || !f.f) && f.n !== state.fitN && Object.values(f.slots).every(id => { const it = W.item(id); return it && !it.sold; }));
    const withWish = pool.filter(f => sc(f) > 0), cand = withWish.length ? withWish : pool;
    const f = cand[Math.floor(Math.random() * cand.length)] || FIT_SETS[0]; state.fitN = f.n; return f.slots;
  }
  /* 가상 모델은 준비된 코디(FIT_SETS)만 입을 수 있다. 임의 조합이면 가장 많이 겹치는 준비된 코디로 맞춘다. */
  function snapFit(slots) {
    const g = profile.gender === 'm' ? 'm' : 'f', have = Object.values(slots).filter(Boolean);
    const ok = FIT_SETS.filter(f => (g === 'f' || !f.f) && Object.values(f.slots).every(id => { const it = W.item(id); return it && !it.sold; }));
    const best = ok.map(f => ({f, n: Object.values(f.slots).filter(id => have.includes(id)).length})).sort((x, y) => y.n - x.n)[0];
    if (!best || !best.n) return best ? best.f.slots : slots;
    state.fitN = best.f.n; return {...best.f.slots};
  }
  /* 고른 옷에 어울리는 나머지를 채운다: 색 조화 · 같은 무드 · 종류 궁합 · 내 퍼스널 컬러 · 내 옷 우선 */
  const KIND_OK = {로퍼: ['슬랙스', '스커트', '셔츠', '재킷', '니트'], 플랫: ['스커트', '슬랙스', '니트', '셔츠'], 부츠: ['데님', '슬랙스', '스커트', '재킷', '니트'], 스니커즈: ['데님', '후디', '니트', '슬랙스', '셔츠'], 토트백: ['셔츠', '재킷', '슬랙스', '니트'], 크로스백: ['후디', '재킷', '데님', '니트'], 숄더백: ['니트', '재킷', '스커트', '데님', '후디', '셔츠']};
  const KIND_BAD = [['후디', '로퍼'], ['후디', '플랫'], ['스커트', '스니커즈'], ['스커트', '후디'], ['슬랙스', '후디'], ['스커트', '크로스백']];
  const kindFit = (a, b) => (KIND_OK[a] && KIND_OK[a].includes(b) ? 2 : 0) + (KIND_OK[b] && KIND_OK[b].includes(a) ? 2 : 0) - (KIND_BAD.some(([x, y]) => (x === a && y === b) || (x === b && y === a)) ? 4 : 0);
  /* 시연용(오즈): 가상 모델 사진은 준비된 코디(FIT_SETS)만 있다. 고른 옷을 가장 많이 포함하는 준비된 코디를 그대로 보여 준다. */
  function ozOutfit(fixedIds, {avoid} = {}) {
    const g = profile.gender === 'm' ? 'm' : 'f', has = (f, id) => Object.values(f.slots).includes(id);
    const pool = FIT_SETS.filter(f => (g === 'f' || !f.f) && Object.values(f.slots).every(id => { const it = W.item(id); return it && !it.sold; }));
    const sc = f => fixedIds.filter(id => has(f, id)).length, top = Math.max(0, ...pool.map(sc));
    if (!top || top < fixedIds.length) return buildOutfit(fixedIds, {avoid});
    let cand = pool.filter(f => sc(f) === top); const fresh = cand.filter(f => f.n !== state.fitN && !(avoid && Object.values(f.slots).every(id => avoid.has(id)))); if (fresh.length) cand = fresh;
    const f = cand[Math.floor(Math.random() * cand.length)]; state.fitN = f.n; return {...f.slots};
  }
  function buildOutfit(fixedIds, {avoid, onlyOwned} = {}) {
    const slots = emptySlots(), fixed = fixedIds.map(id => W.item(id)).filter(Boolean); fixed.forEach(it => { slots[it.slot] = it.id; });
    const pool = [...W.catalog, ...W.owned().map(id => W.item(id))].filter((it, i, a) => it && !it.sold && a.findIndex(x => x.id === it.id) === i);
    const wish = new Set(savedIds()), isF = id => FEM_IDS.has(id), keepFem = fixed.some(it => isF(it.id));
    const cnt = FIT_SETS.filter(f => profile.gender !== 'm' || !f.f).map(f => ({f, n: fixed.filter(it => Object.values(f.slots).includes(it.id)).length})), top = Math.max(0, ...cnt.map(x => x.n)), near = top ? cnt.filter(x => x.n === top).map(x => x.f) : [];
    const modelBonus = c => near.some(f => Object.values(f.slots).includes(c.id)) ? 4 : 0; /* 가상 모델이 입은 옷과 겹치게 */
    const score = c => {
      let sc = 0;
      Object.values(slots).map(id => id && W.item(id)).filter(Boolean).forEach(o => {
        const nc = NEUTRAL.includes(c.color), no = NEUTRAL.includes(o.color);
        sc += (nc || no) ? 2 : c.color === o.color ? 1 : -2; if (c.style === o.style) sc += 2; sc += kindFit(c.kind, o.kind);
      });
      const t = toneFit(c); sc += t === true ? 2 : t === false ? -3 : 0;
      sc += owned(c) ? 2 : wish.has(c.id) ? 1 : 0; sc += modelBonus(c); if (avoid && avoid.has(c.id)) sc -= 5;
      return sc + (hash(c.id + (state.fitTick || 0)) % 10) / 10;
    };
    ['bottom', 'top', 'shoes', 'bag'].filter(sl => !slots[sl]).forEach(sl => {
      const okG = c => c.slot === sl && (profile.gender !== 'm' || keepFem || !isF(c.id)); let cands = pool.filter(c => okG(c) && (!onlyOwned || owned(c))); if (!cands.length) cands = pool.filter(okG); cands.sort((x, y) => score(y) - score(x)); if (cands[0]) slots[sl] = cands[0].id;
    });
    return slots;
  }
  /* 여성 전용 코디(스커트·메리제인)면 항상 여성 모델. 공용 코디만 프로필 성별을 따른다. */
  const fitGender = by => (Object.values(by).some(i => i && FEM_IDS.has(i.id)) || FIT_SETS.some(f => f.f && Object.entries(f.slots).every(([sl, id]) => by[sl] && by[sl].id === id))) ? 'f' : (profile.gender === 'm' ? 'm' : 'f');
  const isFit = slots => FIT_SETS.some(f => Object.entries(f.slots).every(([sl, id]) => slots[sl] === id));
  const FEM_IDS = new Set(['midi-skirt', 'mary-janes', 'knit', 'pouch']);
  const MODEL_OUTFITS = [
    {n: 1, top: ['셔츠'], bottom: ['슬랙스'], bcol: ['블랙'], shoes: ['로퍼'], bag: ['토트백'], bagc: ['블랙']},
    {n: 2, top: ['니트'], bottom: ['데님'], bcol: ['차콜'], shoes: ['부츠'], bag: ['숄더백'], bagc: ['블랙']},
    {n: 3, top: ['재킷'], bottom: ['슬랙스', '스커트'], bcol: ['블랙', '차콜'], shoes: ['로퍼', '메리제인'], bag: ['크로스백'], bagc: ['네이비']},
    {n: 4, top: ['후디'], bottom: ['데님'], bcol: ['블루'], shoes: ['스니커즈'], bag: ['크로스백'], bagc: ['네이비']},
    {n: 5, top: ['니트'], bottom: ['데님'], bcol: ['블루'], shoes: ['스니커즈'], bag: ['토트백'], bagc: ['아이보리']},
    {n: 6, top: ['재킷'], bottom: ['데님'], bcol: ['차콜'], shoes: ['부츠'], bag: ['숄더백'], bagc: ['블랙']},
    {n: 7, f: 1, top: ['니트'], bottom: ['스커트'], bcol: ['차콜'], shoes: ['메리제인'], bag: ['숄더백'], bagc: ['브라운']},
    {n: 8, f: 1, top: ['재킷'], bottom: ['스커트'], bcol: ['차콜'], shoes: ['메리제인'], bag: ['숄더백'], bagc: ['블랙']}
  ];
  function modelFor(bySlot, g = 'f') {
    const exact = FIT_SETS.find(f => Object.entries(f.slots).every(([sl, id]) => bySlot[sl] && bySlot[sl].id === id) && (g === 'f' || !f.f)); if (exact) return exact.n;
    const has = (it, list, key = 'kind') => it && list.some(k => String(it[key] || '').includes(k));
    const seed = Object.values(bySlot).map(i => i && i.id).join(',');
    return MODEL_OUTFITS.filter(m => g === 'f' || !m.f).map(m => ({n: m.n, sc: (has(bySlot.top, m.top) ? 3 : 0) + (has(bySlot.bottom, m.bottom) ? 2 : 0) + (has(bySlot.bottom, m.bcol, 'color') ? 2 : 0) + (has(bySlot.shoes, m.shoes) ? 1 : 0) + (has(bySlot.bag, m.bag) ? 1 : 0) + (has(bySlot.bag, m.bagc, 'color') ? 0.5 : 0) + (hash(seed + m.n) % 100) / 1000}))
      .sort((x, y) => y.sc - x.sc).filter(x => x.sc >= 99)[0]?.n || 0; /* 준비된 코디와 정확히 같을 때만 모델 사진 */
  }
  /* 쇼핑몰별 가격 비교(시연): 상품 id로 정해지는 가격. 가장 싼 곳이 '최저가'. */
  const OFFER_SHOPS = ['무신사', '29CM', '에이블리', '지그재그', 'W컨셉'];
  function offersOf(it) {
    if (!it || !it.price) return [];
    if (it.real) return [{shop: it.shop, price: it.price, lowest: true}];
    const list = [{shop: it.shop, price: it.price}], others = OFFER_SHOPS.filter(x => x !== it.shop);
    for (let i = 0; i < 3; i++) list.push({shop: others[i], price: Math.round(it.price * (0.9 + (hash(it.id + others[i]) % 17) / 100) / 100) * 100});
    list.sort((x, y) => x.price - y.price); list.forEach((o, i) => { o.lowest = i === 0; });
    return list;
  }
  /* 꾹 눌러 다는 이모지 = 폴더. 옷장에서 이모지별로 모아 볼 수 있다. */
  const EMOJI = [['💰', '곧 살 거예요'], ['👕', '코디 참고용이에요'], ['👀', '지켜보는 중이에요'], ['🤍', '그냥 예뻐서요']];
  const FOLDER_NAME = {'💰': '살 거예요', '👕': '코디 참고', '👀': '지켜보는 중', '🤍': '그냥 좋아요'};
  /* 폴더 이름은 바꿀 수 있다. 저장하는 건 이모지별 이름뿐이고, 담긴 옷을 가르는 기준(reason 문구)은 그대로다. */
  const FOLDER_NAME_KEY = 'otgalpi.v3.folderNames';
  let folderNames = (() => { try { const v = store.get(FOLDER_NAME_KEY); return v && typeof v === 'object' ? v : {}; } catch { return {}; } })();
  const fname = em => folderNames[em] || FOLDER_NAME[em] || '';
  /* 내 옷도 꾹 눌러 폴더를 바꾼다. 내 옷은 찜 목록이 아니라서 폴더를 따로 저장한다: {옷 id: 폴더 이유 문구} */
  const MINE_FOLDER_KEY = 'otgalpi.v3.mineFolders';
  let mineFolders = (() => { try { const v = store.get(MINE_FOLDER_KEY); return v && typeof v === 'object' ? v : {}; } catch { return {}; } })();
  const mineEm = id => folderEm({reason: mineFolders[id]});
  const saveMine = () => store.set(MINE_FOLDER_KEY, mineFolders);
  const folderEm = e => { if (!e || !e.reason) return ''; const f = EMOJI.find(([, lb]) => lb === e.reason); return f ? f[0] : legacyReasons.includes(e.reason) ? '👀' : ''; };
  function closeEmoji() { document.getElementById('emoji-tip')?.remove(); }
  /* 폴더 아이콘: iMessage 탭백처럼 회색 글리프. 💰=!! · 👕=좋아요 · 👀=? · 🤍=하트 */
  const GLYPH = {
    '🤍': '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.200l-1.300-1.200C5.600 15.400 2.500 12.600 2.500 9.100 2.500 6.300 4.700 4 7.500 4c1.600 0 3.100.7 4.500 2.200C13.400 4.700 14.900 4 16.500 4c2.800 0 5 2.300 5 5.100 0 3.500-3.100 6.300-8.200 10.900z"/></svg>',
    '👕': '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 10v11H4a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 4 10zm2 0 3-7.200c1.700 0 3 1.500 2.700 3.200L14.200 10h5a2 2 0 0 1 1.900 2.500l-1.900 7.500a2 2 0 0 1-1.900 1.500H9z"/></svg>',
    '💰': '<span class="tb-t">!!</span>',
    '👀': '<span class="tb-t">?</span>'
  };
  const folderGlyph = em => GLYPH[em] || '';
  function quickSave(id) {
    closeEmoji(); const it = W.item(id); if (!it) return;
    const mineIt = owned(it), cur = mineIt ? mineFolders[id] : state.look.find(e => e.id === id)?.reason, tip = document.createElement('div');
    tip.id = 'emoji-tip'; tip.setAttribute('role', 'menu'); tip.setAttribute('aria-label', '담기 이모지');
    const curEm = folderEm({reason: cur}); tip.innerHTML = EMOJI.map(([em, label]) => `<button type="button" role="menuitem" data-r="${esc(label)}" data-em="${em}" aria-label="${esc(fname(em))} 폴더" aria-pressed="${curEm === em}"><i class="tb">${folderGlyph(em)}</i></button>`).join('');
    document.body.appendChild(tip);
    const w = tip.offsetWidth, x = Math.min(Math.max(lastTap.x - w / 2, 8), window.innerWidth - w - 8), y = Math.max(lastTap.y - 70, 8);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation();
      const reason = b.dataset.r, e = state.look.find(x2 => x2.id === id);
      if (mineIt) {
        if (mineFolders[id] === reason) { delete mineFolders[id]; toast('폴더에서 뺐어요'); } else { mineFolders[id] = reason; toast(`${fname(b.dataset.em)} 폴더에 담았어요`); }
        saveMine(); buzz(10); closeEmoji(); wnPopClose(); if (state.route.view === 'my') render({keepScroll: true}); else renderTabs(); return;
      }
      if (e && e.reason === reason) { state.look = state.look.filter(x2 => x2.id !== id); toast('폴더에서 뺐어요'); }
      else if (e) { e.reason = reason; toast(`${fname(b.dataset.em)} 폴더에 담았어요`); }
      else { state.look.push({id, folder: null, savedAt: Date.now(), reason}); toast(`${fname(b.dataset.em)} 폴더에 담았어요`); }
      saveLook(); buzz(10); closeEmoji(); wnPopClose(); if (state.route.view === 'my') render({keepScroll: true}); else renderTabs();
    });
    setTimeout(() => { const off = ev => { if (!ev.target.closest('#emoji-tip')) { closeEmoji(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 0);
  }
  let lp = null, lpFired = false;
  const LP_SEL = '.wh-card[data-id], .pf-th[data-id], .fcard[data-id], .item[data-id], .pc[data-id], .pc2[data-id], .hanger[data-id], .seed[data-id], .lk-it[data-id], .mi[data-id], .alt[data-id], .pd2-pt[data-id]';
  const lpClear = () => { if (lp) { clearTimeout(lp.t); lp = null; } };
  document.addEventListener('pointerdown', e => {
    lastTap = {x: e.clientX, y: e.clientY};
    const c = e.target.closest(LP_SEL); if (!c || !c.dataset.id || !W.item(c.dataset.id) || e.target.closest('.acts, .gc')) return;
    lpClear(); lp = {x: e.clientX, y: e.clientY, t: setTimeout(() => { lp = null; lpFired = true; buzz(16); c.classList.add('lp-pop'); setTimeout(() => c.classList.remove('lp-pop'), 400); quickSave(c.dataset.id); }, 520)};
  }, true);
  document.addEventListener('pointermove', e => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 10) lpClear(); }, true);
  document.addEventListener('pointerup', () => { lpClear(); if (lpFired) setTimeout(() => { lpFired = false; }, 120); }, true); document.addEventListener('pointercancel', lpClear, true);
  document.addEventListener('click', e => { if (lpFired) { lpFired = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest(LP_SEL)) e.preventDefault(); });
  /* 먼털이를 옆으로 밀면 이번 방문 동안 치운다(X와 같다). 밀고 뗐을 때 시트가 열리지 않게 click을 막는다. */
  let tw = null, twAt = 0;
  const twEls = t => [t.b, t.b.parentElement && t.b.parentElement.querySelector('.fx-tidy-x')].filter(Boolean);
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.fx-tidy'); if (!b || e.target.closest('.fx-tidy-x')) return; tw = {b, x: e.clientX, y: e.clientY, dx: 0, moved: false}; }, true);
  document.addEventListener('pointermove', e => {
    if (!tw) return; const dx = e.clientX - tw.x, dy = e.clientY - tw.y;
    if (!tw.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) tw.moved = true;
    if (!tw.moved) return; tw.dx = dx;
    twEls(tw).forEach(el => { el.style.transition = 'none'; el.style.transform = `translateX(${dx}px)`; el.style.opacity = String(Math.max(.25, 1 - Math.abs(dx) / 160)); });
  }, true);
  const twEnd = () => {
    if (!tw) return; const t = tw; tw = null; if (!t.moved) return; twAt = Date.now();
    if (Math.abs(t.dx) > 50) { state.tidyHidden = true; render({keepScroll: true}); buzz(8); }
    else twEls(t).forEach(el => { el.style.transition = 'transform .2s, opacity .2s'; el.style.transform = ''; el.style.opacity = ''; });
  };
  document.addEventListener('pointerup', twEnd, true); document.addEventListener('pointercancel', twEnd, true);
  /* 폴더 칩을 꾹 누르면 폴더 이름을 바꾸는 시트가 뜬다. 한 번 누르는 건 그대로 폴더 보기다. */
  let fcp = null, fcFired = false;
  const fcClear = () => { if (fcp) { clearTimeout(fcp.t); fcp = null; } };
  document.addEventListener('pointerdown', e => { const c = e.target.closest('.fx-c[data-em]'); if (!c) return; fcClear(); fcp = {x: e.clientX, y: e.clientY, t: setTimeout(() => { fcp = null; fcFired = true; buzz(14); openSheet('folderName', c.dataset.em); }, 520)}; }, true);
  document.addEventListener('pointermove', e => { if (fcp && Math.hypot(e.clientX - fcp.x, e.clientY - fcp.y) > 10) fcClear(); }, true);
  document.addEventListener('pointerup', () => { fcClear(); if (fcFired) setTimeout(() => { fcFired = false; }, 150); }, true); document.addEventListener('pointercancel', fcClear, true);
  document.addEventListener('click', e => { if (fcFired && e.target.closest('.fx-c')) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('.fx-c[data-em]')) e.preventDefault(); });
  document.addEventListener('click', e => { if (Date.now() - twAt < 400 && e.target.closest('.fx-tidy')) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = ACT[el.dataset.act]; if (act) act(el.dataset, el, e);
  });
  document.addEventListener('change', e => { const fn = CHANGE[e.target.dataset?.change]; if (fn) fn(e.target); });
  document.addEventListener('input', e => { if (e.target.id === 'q') { doSearch(e.target.value); $('srch')?.classList.toggle('typed', Boolean(e.target.value)); } if (e.target.dataset?.note !== undefined && state.reasonDraft) state.reasonDraft.note = e.target.value; const k = e.target.dataset?.input; if (k && state.draft) state.draft[k] = e.target.value; });
  document.addEventListener('submit', e => { const fn = SUBMIT[e.target.dataset?.submit]; if (fn) { e.preventDefault(); fn(e.target); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const sr = $('srch'); if (sr && !sr.hidden) { e.preventDefault(); ACT.searchClose(); return; } } if (e.key === 'Escape' && state.sheets.length) { e.preventDefault(); closeSheet(); } });
  sheetsEl.addEventListener('click', e => { if (e.target === sheetsEl) closeSheet(); });
  appEl.addEventListener('pointermove', e => {
    if (RM) return; const r = appEl.getBoundingClientRect();
    auroraEl.style.transform = `translate(${-((e.clientX - r.left) / r.width - .5) * 26}px,${-((e.clientY - r.top) / r.height - .5) * 26}px)`;
  });

  /* ── 시작 ───────────────────────────────── */
  /* 시연용 데이터: 주소 뒤에 ?demo=1 (처음 한 번) 또는 ?demo=reset (다시 채우기) */
  function seedDemo() {
    const mode = new URLSearchParams(location.search).get('demo'); if (!mode) return;
    if (mode !== 'reset' && store.raw('otgalpi.v3.demoSeeded') === '1') return;
    const now = Date.now(), day = 864e5, mine = new Set(W.owned());
    const cat = W.catalog.filter(i => !mine.has(i.id)), live = cat.filter(i => !i.sold), sold = cat.filter(i => i.sold);
    const pick = [...live.slice(0, 5), ...sold.slice(0, 1)], ages = [2, 5, 12, 34, 81, 20], why = [reasons[1], reasons[3], reasons[0], '', reasons[2], ''];
    state.look = pick.map((it, i) => ({id: it.id, folder: null, reason: why[i] || '', note: '', savedAt: now - ages[i] * day, seenAt: 0})); saveLook();
    const srcs = [['muse', 0], ['muse', 1], ['senior', 0], ['work', 0], ['senior', 1]];
    looks = srcs.map(([pid, i], n) => { const o = W.outfits(pid)[i]; if (!o) return null; const slots = {...emptySlots(), ...o.slots}, id = 'look-demo' + n; return {slots, original: {...slots}, personId: pid, name: o.name, mode: 'clone', held: [], holdWhy: {}, budget: null, lookId: id, id, savedAt: now - (n + 1) * day, updatedAt: now - (n + 1) * day, decidedAt: 0}; }).filter(Boolean);
    store.set(KEYS.looks, looks); try { localStorage.removeItem(KEYS.bench); } catch { /* 저장소 없음 */ }
    store.set(KEYS.budget, {amount: 0, payday: 25, only: false}); budget = {amount: 0, payday: 25, only: false};
    store.set('otgalpi.v3.demoSeeded', '1');
    try { history.replaceState(null, '', location.pathname); } catch { /* 주소 변경 불가 */ }
  }
  async function boot() {
    try { const r = await fetch('assets/gen/manifest.json', {cache: 'no-cache'}); if (r.ok) GEN = new Map((await r.json()).map(f => [f.replace(/\.[^.]+$/, ''), f])); } catch { /* 생성 이미지 없음 */ }
    seedDemo(); if (new URLSearchParams(location.search).get('preview') !== 'tidy') sweepExpired(); loadSession(); if (new URLSearchParams(location.search).get('preview') === 'onboarding-photos') { state.draft = {...profile, styles: [...profile.styles], budgetMan: 0}; state.editing = false; state.step = ONB.indexOf('photos'); state.route = {view: 'onboarding'}; }
    if (new URLSearchParams(location.search).get('preview') === 'tidy') { profile = normalizeProfile({...profile, personalColor: '여름 쿨', bodyShape: '균형형'}); state.route = {view: 'my'}; state.look = ['knit','denim','bag','midi-skirt','blazer','loafers','tote','sneakers','pouch','slacks','hood','tee-2','mary-janes'].map((id, i) => ({id, savedAt: Date.now() - i * 60000, reason: ''})); state.askOff = true; }
    render();
    if (new URLSearchParams(location.search).get('preview') === 'tidy') openSheet('tidy');
    if (new URLSearchParams(location.search).get('preview') === 'ootd-complete') openSheet('ootdComplete');
  }
  boot();
})();
