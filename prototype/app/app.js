/* 옷갈피 v2 — 탐색(궤도 → 코어 → 옷장 문 열기) · OOTD 분해/캐치 · MY 피드 · 내 LOOK.
   AI는 채팅이 아니라 화면 곳곳의 조용한 제안(whisper)으로만 나타난다. 옷장·MIX 규칙은 wardrobe-engine.js를 사용한다. */
(() => {
  'use strict';
  const W = window.OtgalpiWardrobe;
  const BRAND = '옷갈피'; /* 가제. 새 로고가 정해지면 여기 한 곳만 바꾼다 */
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
    {id: 'vintage', area: '왼소매 시장', ll: [37.5719, 127.0165], name: '그래놀라 코어', desc: '자연 속에서도 편안한 아웃도어 감성', count: '2.9k', members: ['senior', 'muse'], legacy: 'denim', mood: 'pink', wx: 245, wy: 175, ws: 132, tags: '그래놀라 빈티지 레트로 데님 청바지 워싱 아웃도어'}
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
  const reasons = ['곧 살 거예요', '가격 내리면 살래요', '코디 참고용이에요', '사이즈가 걱정돼요', '그냥 예뻐서요'];
  const holdReasons = ['가격 내리면', '사이즈 확인', '후기 더 볼래요', '더 찾아볼래요'];
  const DAY = 864e5;
  const archives = [
    {date: '2026-11-18', title: '지금의 취향', photo: 'girl', source: '옷갈피에 저장', items: ['knit', 'denim']},
    {date: '2024-05-09', title: '오피스 코어', photo: 'work', source: '29CM 구매 기록', items: ['blazer', 'bag']},
    {date: '2022-09-17', title: '청순했던 때', photo: 'senior', source: '무신사 장바구니 기록', items: ['shoes', 'knit']}
  ];
  const personalColors = ['봄 웜', '여름 쿨', '가을 웜', '겨울 쿨', '뉴트럴'];
  const swatchColor = {'봄 웜': '#f1d2b4', '여름 쿨': '#c3d1e6', '가을 웜': '#c9a07c', '겨울 쿨': '#6f7fa8', 뉴트럴: '#dcdcdc'};
  const bodyShapes = ['직선형', '곡선형', '균형형', '상체 중심', '하체 중심'];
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
    return saved.flatMap(e => (!e || !W.item(e.id) || seen.has(e.id)) ? [] : (seen.add(e.id), [{id: e.id, folder: folders.includes(e.folder) ? e.folder : null, reason: reasons.includes(e.reason) ? e.reason : '', note: String(e.note || '').slice(0, 40), savedAt: Number(e.savedAt) || 0, seenAt: Number(e.seenAt) || 0, reviewedAt: Number(e.reviewedAt) || 0}]));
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
  const saveLook = () => store.set(KEYS.look, state.look);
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
  function autoPlan() { /* 사용자에게 이유를 묻지 않고, 옷갈피가 먼저 정리한다: 내 옷이 더 잘 맞으면 대체, 예산이 넘치면 나중에 */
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
    if (v === 'onboarding') return `<span class="brand">${BRAND}</span>${state.step < 3 ? `<button type="button" class="btn soft small" data-act="skipOnboarding">${state.editing ? '닫기' : '건너뛰기'}</button>` : '<span></span>'}`;
    if (v === 'my' || (v === 'explore' && ex.level === 'universe')) return `<span class="brand">${BRAND}</span><span></span>`;
    let title = {bench: '옷장', wardrobe: '내 옷장', archive: '지난 기록', fitmap: '내 코디 지도'}[v] || '';
    if (v === 'explore') title = ex.level === 'core' ? cores.find(c => c.id === ex.core).name : people[ex.person]?.label;
    if (v === 'look') title = lookName();
    const back = v !== 'bench' || state.benchOpen;
    const saveBtn = '<span></span>';
    return `${back ? iconBtn('back', '뒤로가기', v === 'bench' ? 'closeBench' : 'back', '', 'g') : '<span></span>'}<strong class="top-title">${esc(title)}</strong>${v === 'bench' ? saveBtn : '<span></span>'}`;
  }
  /* 담은 옷 정리 제안: 품절 · 퍼스널 컬러 불일치 · 내 옷장에 비슷한 옷 · 같은 종류 중복 */
  function tidyPlan() {
    const ents = state.look.map(e => ({e, it: W.item(e.id)})).filter(x => x.it), cand = [];
    ents.forEach(({it}) => {
      if (it.sold) cand.push([0, it.id, '📦 품절이에요']);
      else if (!owned(it) && W.similar(it.id).length) cand.push([1, it.id, '🔁 내 옷장에 비슷한 옷이 있어요']);
      else if (!owned(it) && toneFit(it) === false) cand.push([2, it.id, '🎨 내 퍼스널 컬러와는 조금 달라요']);
    });
    const byKind = {}; ents.filter(x => !cand.some(c => c[1] === x.it.id) && !owned(x.it)).forEach(x => { (byKind[x.it.kind || x.it.slot] = byKind[x.it.kind || x.it.slot] || []).push(x); });
    Object.values(byKind).forEach(g => { if (g.length > 1) g.sort((x, y) => (y.e.savedAt || 0) - (x.e.savedAt || 0)).slice(1).forEach(x => cand.push([3, x.it.id, '🔁 같은 종류가 여러 벌이에요'])); });
    /* 정리 추천은 가장 확실한 것만, 많아도 3벌 (전부 빼라고 하지 않는다) */
    const why = new Map(cand.sort((x, y) => x[0] - y[0]).slice(0, 3).map(c => [c[1], c[2]]));
    return {ents, why};
  }
  function renderTabs() {
    const v = state.route.view;
    const cur = ['look', 'explore'].includes(v) ? 'explore' : ['my', 'wardrobe', 'archive', 'fitmap'].includes(v) ? 'my' : v;
    const names = {explore: '탐색', my: '옷장'};
    const n = benchCount();
    tabsEl.hidden = v === 'onboarding';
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
  function viewOnboarding() {
    const d = state.draft, s = state.step;
    const dots = `<div class="onb-dots" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i <= Math.min(s, 2) ? 'on' : ''}"></i>`).join('')}</div>`;
    if (s === 3) return `<div class="onb"><div class="tuning"><div><div class="orbit-demo" aria-hidden="true">${['#d3dde9', '#e6e6e4', '#c9d3cc'].map((c, i) => `<span class="tune-orb" style="--c:${c};--i:${i};--x:${[-120, 0, 120][i]}px;--y:${[-90, 110, -40][i]}px;--r:${[-30, 20, 40][i]}deg"></span>`).join('')}</div>
      <h1 class="page-title">취향 맞추는 중<br>…</h1><p class="lead">알려준 정보로 피드와 옷 제안을<br>조용히 맞춰 둘게요.</p></div></div></div>`;
    if (s === 0) return `<div class="onb">${dots}<div class="step"><header class="head"><h1 class="hero-title">끌리는<br>무드를 골라요</h1><p class="lead">여러 개 골라도 돼요. 나중에 언제든 바꿀 수 있어요.</p></header>
      <div class="mood-grid">${styleNames.map(n => { const t = moodTone[n]; return `<button type="button" class="mood" style="--a:${t[0]};--b:${t[1]};--c:${t[2]}" aria-pressed="${d.styles.includes(n)}" data-act="chip" data-name="styles" data-v="${n}" data-multi="1"><i class="orb" aria-hidden="true"></i><span class="mood-txt"><b>${n}</b><small>${t[3]}</small></span><span class="check">${svg('check')}</span></button>`; }).join('')}</div></div></div>`;
    if (s === 1) return `<div class="onb">${dots}<div class="step"><header class="head"><h1 class="hero-title">퍼스널 컬러가<br>뭐예요?</h1><p class="lead">모르면 넘어가도 돼요. 아는 만큼만 반영해요.</p></header>
      <div class="swatches" role="group" aria-label="퍼스널 컬러">${personalColors.map(c => `<button type="button" class="swatch" style="--c:${swatchColor[c]}" aria-pressed="${d.personalColor === c}" data-act="chip" data-name="personalColor" data-v="${c}"><i></i>${c}</button>`).join('')}</div></div></div>`;
    return `<div class="onb">${dots}<div class="step"><header class="head"><h1 class="hero-title">내 정보를<br>알려줘요</h1><p class="lead">핏이 더 잘 맞는 옷을 조용히 골라드려요. 이 기기에만 저장돼요.</p></header>
      <form id="profile-form" data-submit="saveProfile"><div class="group" style="margin-bottom:20px"><span class="label" id="lb-body" style="display:block;margin-bottom:10px">체형</span>
        <div class="chips" role="group" aria-labelledby="lb-body">${bodyShapes.map(b => `<button type="button" class="chip" aria-pressed="${d.bodyShape === b}" data-act="chip" data-name="bodyShape" data-v="${b}">${b}</button>`).join('')}</div></div>
        <div class="two"><label class="field"><span>키 (cm)</span><input class="input" type="number" name="height" min="50" max="280" step="0.1" inputmode="decimal" placeholder="입력 안 함" value="${d.height}" data-input="height"></label>
        <label class="field"><span>몸무게 (kg)</span><input class="input" type="number" name="weight" min="15" max="500" step="0.1" inputmode="decimal" placeholder="입력 안 함" value="${d.weight}" data-input="weight"></label></div>
        <label class="field" style="margin-top:16px"><span>이번 달 예산 (만원) · 넣으면 그 이하 옷만 보여요</span><input class="input" type="number" name="budget" min="0" max="10000" step="1" inputmode="numeric" placeholder="입력 안 함" value="${budget.amount ? budget.amount / 10000 : ''}"></label></form></div></div>`;
  }
  function onboardingBar() {
    const s = state.step;
    if (s === 3) return '';
    const last = s === 2;
    return `<div class="row2">${s > 0 ? '<button type="button" class="btn secondary" data-act="stepBack">이전</button>' : ''}<button type="button" class="btn primary" data-act="stepNext">${last ? (state.editing ? '저장하기' : '시작하기') : '다음'}</button></div>`;
  }

  /* ── 탐색: 궤도 → 코어 → 옷장 ─────────────── */
  const uniTopHtml = () => `<div class="uni-top"><label class="search">${svg('search')}<input id="q" type="search" placeholder="어떤 무드나 옷을 찾아요?" autocomplete="off" enterkeyhint="search" aria-label="무드, 사람, 옷 검색"></label>
          <div class="sugg" aria-label="추천 검색어">${(() => { const rc = recentQ().slice(0, 4), rest = ['일잘러', '청순', '데님', '빈티지', '니트', '부츠'].filter(q => !rc.includes(q)); return [...rc.map(q => `<button type="button" class="chip recent" data-act="suggest" data-q="${esc(q)}">${esc(q)}</button>`), ...rest.map(q => `<button type="button" class="chip" data-act="suggest" data-q="${q}">${q}</button>`)].join(''); })()}</div></div>
        `;
  const segHtml = () => `<div class="mode-seg glass" role="group" aria-label="보기 방식"><button type="button" aria-pressed="${state.homeMode === 'map'}" data-act="homeMode" data-v="map">지도</button><button type="button" aria-pressed="${state.homeMode !== 'map'}" data-act="homeMode" data-v="planet">행성</button></div>`;
  const uniChipsHtml = (seg = true) => `${seg ? segHtml() : ''}<div class="uni-chips"><button type="button" class="past glass" data-act="go" data-view="archive" aria-label="지난 기록 보기"><i class="moon-ico" aria-hidden="true"></i><span>지난 기록</span></button></div>`;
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
      <div class="results" id="results" aria-live="polite"></div>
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
      <div class="results" id="results" aria-live="polite"></div>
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
        <div class="field" id="field" role="group" aria-label="무드 우주 · 끌어서 둘러보고 행성을 누르면 들어가요">${cores.map((c, i) => `<button type="button" class="pl" data-i="${i}" style="--sz:${c.ws}px;--g:${['#b9c9dc', '#d1d1d6', '#c8d0d8', '#ced3dc', '#d1d1d6'][i % 5]};--d:${(-i * 1.3).toFixed(1)}s" aria-label="${esc(c.name)} 무드"><span class="in"><span class="bob"><i class="ring"></i><span class="ball">${coreImg(c)}</span><i class="moon"></i><span class="fold" aria-hidden="true"><i class="fc a">${coreImg(cores[(i + 1) % cores.length])}</i><i class="fc b">${coreImg(c)}</i><i class="fc c">${coreImg(cores[(i + 2) % cores.length])}</i><span class="ff"><small>*${esc(c.name)}</small><em>${c.count}</em><u>↗</u></span></span></span><b class="pn">${esc(c.name)}</b><span class="pf" aria-hidden="true">${faces5(c)}<em>${c.count}명</em></span></span></button>`).join('')}
        ${[['scene-muse-afternoon', 'girl', 'ootd_1126.jpg', -150, -120, 64], ['scene-senior-vintage', 'senior', 'thrift.jpg', 190, 30, 62], ['scene-work-weekday', 'work', 'weekday.jpg', -60, 190, 58]].map(([b, lg, name, x, y, w]) => `<span class="dp" data-x="${x}" data-y="${y}" style="--w:${w}px" aria-hidden="true"><span class="dpi">${pic(b, lg, '50% 25%')}</span><em>${name}</em></span>`).join('')}
          ${cores.map((c, i) => `<button type="button" class="ptr" data-i="${i}" tabindex="-1" aria-label="${esc(c.name)}(으)로 이동"><span class="ph2">${coreImg(c)}</span><i></i></button>`).join('')}</div>
        ${uniTopHtml()}
        <div class="results" id="results" aria-live="polite"></div>
        <p class="uhint" id="uhint">끌어서 둘러봐요</p>
        <div class="desk-title" id="desk-title" data-core="${deskCore().id}" aria-hidden="true"><small>Today is</small><b><span class="t">${EN_NAME[deskCore().id]}</span><i class="h h1"></i><i class="h h2"></i><i class="h h3"></i><i class="h h4"></i><svg class="cur" viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.8L9 19z"/></svg></b><span class="sub">(${deskCore().desc})</span><em>${deskDate()}</em></div>
        <div class="geo-chips">${uniChipsHtml(false)}</div>
        <button type="button" class="sheet-fab" data-act="moodList" aria-label="무드 목록 열기">무드 목록</button>
        <section class="mapsheet" aria-label="무드 목록"><button type="button" class="grip" data-act="moodList" aria-label="무드 목록 닫기"></button><header><h3>지금 뜨는 무드 <small>${cores.length}</small></h3></header><div class="gcards" id="gcards">${cores.slice().sort((x, y) => (follows.has(y.id) ? 1 : 0) - (follows.has(x.id) ? 1 : 0)).map(geoCard).join('')}</div></section></div>`;
    }
    if (ex.level === 'core') {
      const c = cores.find(x => x.id === ex.core);
      const allLooks = c.members.flatMap(pid => W.outfits(pid).map((o, i) => ({o, pid, i}))), looks = allLooks.filter(l => withinBudget(lookCost(l.o)));
      const pieces = [...new Set(looks.flatMap(l => Object.values(l.o.slots)))].slice(0, 8);
      return `<div class="page core-page">
        <header class="core-head"><span class="core-ball">${coreImg(c)}</span><div><p class="eyebrow">무드</p><h1 class="page-title">${esc(c.name)}</h1><p class="lead">${esc(c.desc)}</p><span class="ccount2">${c.count}명이 모았어요</span></div><button type="button" class="pill follow ${follows.has(c.id) ? 'on' : ''}" data-act="follow" data-id="${c.id}">${follows.has(c.id) ? '팔로잉' : '팔로우'}</button></header>
        <div class="section"><h3>OOTD</h3><span>${looks.length}개</span></div>
        <div class="look-grid">${looks.map(({o, pid, i}) => `<button type="button" class="lk" data-act="openLook" data-look="${o.id}" data-person="${pid}" data-i="${i}"><span class="photo" style="aspect-ratio:${clamp(lookMeta[o.id].aspect, .62, 1)}">${sceneImg(o.id)}</span><b>${esc(o.name)}</b><small>${esc(people[pid].label)}</small></button>`).join('')}</div>
        <div class="section"><h3>이 OOTD에 자주 나오는 옷</h3><span>눌러서 자세히</span></div>
        <div class="piece-row">${pieces.map(id => { const it = W.item(id); return `<button type="button" class="pc2" data-act="product" data-id="${id}"><span class="photo">${visual(it)}</span><b>${esc(it.name)}</b><small>${it.sold ? '품절' : won(it.price)}</small></button>`; }).join('')}</div></div>`;
    }
    const p = people[ex.person], ids = closetItems[p.id].filter(id => { const it = W.item(id); return it && !it.sold; });
    return `<div class="page ucl"><header class="uhead"><span class="av">${personImg(p, true)}</span><div><h1>${esc(p.label)}</h1><p>${esc(p.description)}</p></div></header>
      <button type="button" class="btn primary block" style="margin:4px 0 6px" data-act="mixCloset" data-person="${p.id}">${svg('shuffle')}<span>이 옷장으로 코디해 보기</span></button>
      <div class="section"><h3>옷장</h3><span>${ids.length}</span></div>
      <div class="mason">${ids.map(id => { const it = W.item(id); return `<button type="button" class="mi" data-act="product" data-id="${id}"><span class="photo">${visual(it)}</span><b>${esc(it.name)}</b><small>${owned(it) ? '내 옷' : won(it.price)}</small></button>`; }).join('')}</div>
      <div class="section"><h3>OOTD</h3><span>${W.outfits(p.id).length}</span></div>
      <div class="look-grid">${W.outfits(p.id).map((o, i) => `<button type="button" class="lk" data-act="openLook" data-look="${o.id}" data-person="${p.id}" data-i="${i}"><span class="photo" style="aspect-ratio:${clamp(lookMeta[o.id].aspect, .62, 1)}">${sceneImg(o.id)}</span><b>${esc(o.name)}</b></button>`).join('')}</div></div>`;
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
      <strong>${esc(it.name)}</strong><span class="price">${owned(it) ? '내 옷장에 있어요' : it.sold ? '품절 · 비슷한 옷을 골라 봐요' : won(it.price)}${lv.over[slot] ? ' · 바꿔 본 옷' : ''}</span>
      ${w ? `<span class="whisper">${esc(w)}</span>` : (better ? `<span class="whisper">${esc(profile.personalColor || '내 정보')}에 더 잘 받는 비슷한 옷이 있어요</span>` : '')}
      <div class="acts"><button type="button" class="btn ${got ? 'secondary' : 'primary'}" data-act="catch" data-slot="${slot}">${got ? '담았어요 ✓' : svg('plus') + '담기'}</button>
        <button type="button" class="btn secondary alt" data-act="altPiece" data-slot="${slot}" aria-label="비슷한 다른 옷 보기" ${altList.length > 1 ? '' : 'disabled'}>${svg('swap')}</button></div></article>`;
  }
  function viewLook() {
    const lv = state.lookView, o = currentLook(), p = people[lv.personId];
    const items = W.slots.map(sl => W.item(pieceId(sl.id))).filter(Boolean);
    return `<div class="page lookp">
      <div class="scene" id="scene">${sceneImg(o.id)}<span class="glare"></span></div>
      ${(() => { const prev = state.history[state.history.length - 1], fromCloset = prev && prev.explore && prev.explore.level === 'person' && prev.explore.person === p.id; return fromCloset ? `<div class="byline static"><span class="photo">${personImg(p, true)}</span><b>${esc(p.label)}</b></div>` : `<button type="button" class="byline" data-act="openCloset" data-person="${p.id}"><span class="photo">${personImg(p, true)}</span><b>${esc(p.label)}</b><i>${svg('chevR')}</i></button>`; })()}
      <h2 class="look-h">${esc(o.name)}</h2>
      <div class="tiles4" id="pieces">${items.map(it => `<button type="button" class="t4" data-act="product" data-id="${it.id}"><span class="photo">${visual(it)}</span><b>${esc(it.kind || it.name)}</b><small>${owned(it) ? '내 옷' : it.sold ? '품절' : won(it.price)}</small></button>`).join('')}</div>
      <div class="cta-fix"><button type="button" class="btn primary block" data-act="catchAll">이 OOTD 전부 담기</button></div>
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
      viewEl.querySelectorAll('.pc').forEach((card, i) => {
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
    if (state.myTab === 'stash') return `<div class="page">${myInfo()}${viewStash()}</div>`;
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
        <span class="photo" style="aspect-ratio:${clamp(lookMeta[o.id].aspect, .62, 1)}">${sceneImg(o.id)}<span class="mini-strip">${W.slots.map(s => `<span>${visual(W.item(o.slots[s.id]))}</span>`).join('')}</span></span>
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
  /* 실제 옷장처럼: 옷걸이 봉에 걸린 상의·하의, 선반 위의 신발·가방 */
  function wardrobeHtml(items) {
    const hook = '<svg viewBox="0 0 44 22" aria-hidden="true"><path d="M22 3.5a3 3 0 1 1 3 3L22 9 4 19h36L22 9"/></svg>';
    const capOn = budget.only && budget.amount > 0, wishAll = state.look.map(e => ({e, it: W.item(e.id)})).filter(x => x.it && !owned(x.it)), wish = wishAll.filter(x => !capOn || x.it.price <= budget.amount).sort((x, y) => (y.e.savedAt || 0) - (x.e.savedAt || 0));
    const all = wish.map(({e, it}) => ({it, mine: false, e}));
    const piece = (x, cls) => { const em = !x.mine && (EMOJI.find(([, lb]) => lb === x.e.reason) || [])[0], soon = !x.mine && daysLeft(x.e) <= 14; return `<button type="button" class="${cls}" data-act="product" data-id="${x.it.id}" aria-label="${esc(x.it.name)}">${cls === 'hg' ? hook : ''}<span class="photo">${visual(x.it)}${em ? `<i class="rx">${em}</i>` : ''}${soon ? `<i class="soon">D-${daysLeft(x.e)}</i>` : ''}</span></button>`; };
    const hang = all.filter(x => x.it.slot === 'top' || x.it.slot === 'bottom'), shelf = all.filter(x => x.it.slot !== 'top' && x.it.slot !== 'bottom');
    return `<section class="wardrobe" aria-label="옷장"><div class="wr-top"><h3>옷장 <small>${all.length}벌</small></h3><button type="button" class="mixbtn" data-act="mix">${svg('shuffle')}<span>코디하기</span></button></div>
      
      <p class="sec-note">담아 둔 옷이에요. 누르면 사기 전에 확인할 수 있어요.${wishAll.length ? ' <button type="button" class="link" data-act="sheet" data-type="tidy">정리하기</button>' : ''}</p>
      ${capOn ? `<p class="sec-note">예산 ${budget.amount / 10000}만원 이하만 보여요${wishAll.length > wish.length ? ` · ${wishAll.length - wish.length}벌은 가려 뒀어요` : ''}. 내 정보에서 바꿀 수 있어요.</p>` : ''}
      <div class="wr-cab"><div class="wr-rail"><i class="rod" aria-hidden="true"></i><div class="wr-hang">${hang.map(x => piece(x, 'hg')).join('')}</div></div>
      <div class="wr-shelf"><div class="wr-things">${shelf.map(x => piece(x, 'st')).join('')}</div><i class="plank" aria-hidden="true"></i></div></div>
      <button type="button" class="week-cta" data-act="sheet" data-type="week"><b>일주일 OOTD를 올려 보세요</b><small>AI가 내 추구미를 분석하고, 팔로우할 추구미를 추천해요</small><i aria-hidden="true">${svg('chevR')}</i></button></section>`;
  }
  /* 담아 둔 옷을 내 옷과 어떻게 입을지: 보완되는 칸의 내 옷 중 잘 어울리는 것 */
  const NEUTRAL = ['블랙', '화이트', '아이보리', '그레이', '차콜', '네이비', '베이지', '크림', '브라운'];
  function pairFor(it) {
    const want = {top: ['bottom', 'shoes'], bottom: ['top', 'shoes'], shoes: ['top', 'bottom'], bag: ['top', 'bottom']}[it.slot] || ['top', 'bottom'];
    const mine = W.owned().map(id => W.item(id)).filter(Boolean);
    return want.map(sl => mine.filter(m => m.slot === sl).map(m => ({m, v: (NEUTRAL.includes(m.color) ? 2 : 0) + (m.color === it.color ? 1 : 0) + (toneFit(m) === true ? 1 : 0)})).sort((x, y) => y.v - x.v)[0]?.m).filter(Boolean);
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
      const em = (EMOJI.find(([, lb]) => lb === e.reason) || [])[0];
      return {e, it, chips, em, kind, drop};
    });
  }
  /* 아무 생각 없이 도움받기: 오늘 확인할 옷 한 벌, 결론을 먼저 말하고 버튼 둘 중 하나만 누르면 끝 */
  function todayHtml() {
    const order = {sold: 0, drop: 1, dup: 2, tone: 3, pair: 4}, week = 7 * 864e5;
    const all = holdRows().filter(r => order[r.kind] !== undefined);
    const todo = all.filter(r => !r.e.reviewedAt || Date.now() - r.e.reviewedAt > week).sort((x, y) => order[x.kind] - order[y.kind]);
    if (!all.length) return '';
    if (!todo.length) return '<section class="ask done"><b>오늘 확인할 옷을 다 봤어요 ✓</b><p>새로 알려 드릴 게 생기면 여기에 보여 드려요.</p></section>';
    const r = todo[0], it = r.it, sim = W.similar(it.id)[0], simName = sim && W.item(sim) ? W.item(sim).name : '';
    const say = {
      sold: ['품절이에요', '비슷한 옷을 찾아 드릴까요?', ['similar', '비슷한 옷 보기'], ['remove', '빼기']],
      drop: ['가격이 내려갔어요', `${won(it.price)}에서 ${won(r.drop)} 내려갔어요. 지금 보러 갈까요?`, ['buy', '보러 가기'], ['later', '나중에']],
      dup: ['이미 비슷한 옷이 있어요', `${simName ? `내 옷장의 ‘${simName}’과` : '내 옷장의 옷과'} 겹쳐요. 빼도 괜찮아 보여요.`, ['remove', '빼기'], ['keep', '그래도 둘게요']],
      pair: ['내 옷과 잘 어울려요', `내 ${pairFor(it).map(m => m.name.replace(/^내 /, '')).join(', ')}와(과) 같이 입어 보세요.`, ['pair', '코디 보기'], ['later', '다음']],
      tone: ['퍼스널 컬러와 안 맞아요', `${profile.personalColor || '내 톤'}엔 ${it.color || '이 색'}${eun(it.color || '색')} 한 톤 튀어요. 빼도 괜찮아 보여요.`, ['remove', '빼기'], ['keep', '그래도 둘게요']]
    }[r.kind];
    return `<section class="ask" aria-label="오늘 확인할 옷"><header><small>오늘 확인할 옷</small><span>${todo.length}벌 남았어요</span></header>
      <div class="ask-body"><span class="photo">${visual(it)}</span><div><b>${say[0]}</b><p>${esc(it.name)}</p><small>${say[1]}</small></div></div>
      <div class="ask-acts"><button type="button" class="btn primary" data-act="holdDo" data-do="${say[2][0]}" data-id="${it.id}">${say[2][1]}</button><button type="button" class="btn soft" data-act="holdDo" data-do="${say[3][0]}" data-id="${it.id}">${say[3][1]}</button></div></section>`;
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
    const grid = saved.map(({e, it}) => { const em = (EMOJI.find(([, lb]) => lb === e.reason) || [])[0], soon = daysLeft(e) <= 14; return `<button type="button" class="mem-item" data-act="product" data-id="${it.id}"><span class="photo">${visual(it)}${em ? `<i class="rx">${em}</i>` : ''}${soon ? `<i class="soon">D-${daysLeft(e)}</i>` : ''}</span><b>${esc(it.name)}</b><small>${it.sold ? '품절' : won(it.price)}</small></button>`; });
    return `${todayHtml()}
      ${wardrobeHtml(ownedItems)}
      <button type="button" class="link center" style="margin:20px auto 8px;display:block" data-act="editProfile">내 정보 바꾸기</button>`;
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
    const th = its.map(it => `<span class="lcth ${owned(it) ? 'mine' : ''}">${visual(it)}${owned(it) ? '<em>내 옷</em>' : ''}</span>`).join('');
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
  function viewArchive() {
    const all = nbEntries(), years = [...new Set(all.map(e => e.date.getFullYear()))].sort((a, b) => b - a);
    if (!years.length) return '<div class="page"><div class="empty"><p>아직 기록이 없어요.<br>OOTD를 담으면 여기에 쌓여요.</p></div></div>';
    const y = years.includes(state.nbY) ? state.nbY : years[0], inYear = all.filter(e => e.date.getFullYear() === y);
    const months = [...new Set(inYear.map(e => e.date.getMonth() + 1))].sort((a, b) => a - b), mSel = months.includes(state.nbM) ? state.nbM : 0;
    const list = mSel ? inYear.filter(e => e.date.getMonth() + 1 === mSel) : inYear;
    const yearItems = years.map(yy => ({key: yy, label: `${yy}년`, sub: `${all.filter(e => e.date.getFullYear() === yy).length}개`}));
    const monthItems = [{key: 0, label: '전체', sub: `${inYear.length}개`}, ...months.map(m => ({key: m, label: `${m}월`, sub: `${inYear.filter(e => e.date.getMonth() + 1 === m).length}개`}))];
    const pol = e => `<button type="button" class="pol" style="--r:${(hash(e.id) % 9) - 4}deg" data-core="${e.core}" data-act="nbOpen" data-kind="${e.kind}" data-id="${e.id}"><span class="ph">${e.img()}</span><em>${e.date.getMonth() + 1}월 ${e.date.getDate()}일</em><small>${esc((cores.find(c => c.id === e.core) || {}).name || '')}</small></button>`;
    const groups = mSel ? [[`${mSel}월`, list]] : ['봄', '여름', '가을', '겨울'].map(se => [se, list.filter(e => nbSeason(e.date.getMonth() + 1) === se)]).filter(g => g[1].length);
    const mood = {}; list.forEach(e => { mood[e.core] = (mood[e.core] || 0) + 1; });
    const moodLine = Object.entries(mood).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${(cores.find(c => c.id === id) || {}).name} ${n}`).join(' · ');
    return `<div class="page nb"><div class="nb-wheels">${wheelHtml('y', yearItems, y)}${wheelHtml('m', monthItems, mSel)}</div>
      <div class="nb-book"><div class="nb-page" id="nb-page"><svg class="nb-strings" id="nb-strings" aria-hidden="true"></svg><div class="nb-label"><span>@MyOOTD</span></div>
        ${groups.map(([name, items]) => `<section class="nb-sec"><h3>${name}</h3><div class="nb-grid">${items.map(pol).join('')}</div></section>`).join('')}
        <p class="nb-mood">${moodLine ? `같은 추구미는 실로 이어져 있어요 · ${moodLine}` : ''}</p></div></div></div>`;
  }
  function mountNotebook() {
    const page = $('nb-page'), svg = $('nb-strings'); if (!page || !svg) return;
    const draw = () => {
      const pr = page.getBoundingClientRect(), g = {};
      svg.setAttribute('width', pr.width); svg.setAttribute('height', page.scrollHeight); svg.style.height = page.scrollHeight + 'px';
      page.querySelectorAll('.pol').forEach(el => { const r = el.getBoundingClientRect(); (g[el.dataset.core] = g[el.dataset.core] || []).push({x: r.left - pr.left + r.width / 2, y: r.top - pr.top + 10}); });
      let html = ''; Object.values(g).forEach(pts => { pts.sort((a, b) => a.y - b.y || a.x - b.x); for (let i = 0; i < pts.length - 1; i++) html += `<line x1="${pts[i].x}" y1="${pts[i].y}" x2="${pts[i + 1].x}" y2="${pts[i + 1].y}"/>`; pts.forEach(pt => { html += `<circle cx="${pt.x}" cy="${pt.y}" r="6"/>`; }); });
      svg.innerHTML = html;
    };
    setTimeout(draw, 80); setTimeout(draw, 500);
    document.querySelectorAll('.wheel').forEach(w => {
      let y0 = null; w.addEventListener('pointerdown', e => { y0 = e.clientY; }); w.addEventListener('pointercancel', () => { y0 = null; });
      w.addEventListener('pointerup', e => { if (y0 === null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) < 26) return; const bs = [...w.querySelectorAll('.wi')], i = bs.findIndex(b => b.getAttribute('aria-selected') === 'true'), n = bs[i + (dy < 0 ? 1 : -1)]; if (n) { n.click(); } });
      w.addEventListener('wheel', e => { e.preventDefault(); const bs = [...w.querySelectorAll('.wi')], i = bs.findIndex(b => b.getAttribute('aria-selected') === 'true'), n = bs[i + (e.deltaY > 0 ? 1 : -1)]; if (n) n.click(); }, {passive: false});
    });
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
      const entry = state.look.find(e => e.id === id), inLook = session && Object.values(session.slots).includes(id), info = infoOf(item), w = whisperOf(item), mine = !owned(item) ? W.similar(id)[0] : null;
      const sims = item.sold ? alternativesFor(item, 4) : alternativesFor(item, 3);
      return [item.name, `<p class="sub">${esc(item.shop || '보유')} · ${item.price ? won(item.price) : '추가 비용 0원'} · ${item.sold ? '품절' : '판매 중'}</p>
        <div class="photo hero-photo">${visual(item)}</div>
        ${entry && (entry.reason || entry.note) ? `<div class="recall"><b>저장한 이유 · ${ago(entry.savedAt) || '방금'}</b>${esc(entry.reason || '')}${entry.note ? ' · ' + esc(entry.note) : ''}</div>` : ''}
        ${info ? `<dl class="facts"><div><dt>소재</dt><dd>${esc(info.material)}</dd></div><div><dt>핏</dt><dd>${esc(info.fit)}</dd></div><div><dt>후기</dt><dd>${esc(info.review)}</dd></div></dl>` : ''}
        ${w ? `<span class="whisper">${esc(w)}</span>` : ''}
        ${mine ? `<div class="dupnote">내 옷장에 비슷한 ‘${esc(W.item(mine).name)}’이 있어요</div>` : ''}
        ${!owned(item) && !item.sold && pairFor(item).length ? `<div class="pairline">🧩 내 <b>${pairFor(item).map(m => esc(m.name.replace(/^내 /, ''))).join(', ')}</b>와(과) 같이 입어 보세요</div>` : ''}
        ${sims.length ? `<div class="alts"><p>${item.sold ? '품절이에요 · 비슷한 옷' : '비슷한 옷과 비교'}</p><div class="alt-rail">${sims.map(a => `<button type="button" class="alt" data-act="product" data-id="${a.id}" aria-label="${esc(a.name)} 보기"><span class="photo">${visual(a)}</span>${esc(a.name)}<small>${owned(a) ? '내 옷' : won(a.price)}</small></button>`).join('')}</div></div>` : ''}
        <button type="button" class="btn primary block" data-act="pickFromSheet" data-id="${id}">${isPicked(id) ? '담았어요 ✓' : '담기'}</button>
        ${owned(item) ? '<p class="caption" style="text-align:center">이미 내 옷장에 있는 옷이에요</p>' : ''}
        ${info ? '<p class="caption" style="margin-top:10px;text-align:center">소재·핏·후기는 시연용 예시 정보예요.</p>' : ''}`];
    }
    if (type === 'week') {
      const wk = state.week || (state.week = {files: [], phase: 'pick'});
      if (wk.phase === 'pick') return ['일주일 OOTD', `<p class="sub">일주일 동안 입은 옷 사진을 올려 주세요. 최대 20장이고, 사진은 이 기기 안에서만 봐요.</p>
        <div class="wk-pick"><label class="wk-btn"><input type="file" accept="image/*" multiple hidden data-change="weekFiles"><b>갤러리에서 고르기</b><small>최대 20장</small></label><label class="wk-btn"><input type="file" accept="image/*" capture="environment" hidden data-change="weekFiles"><b>지금 찍기</b><small>카메라로 바로</small></label></div>
        ${wk.files.length ? `<div class="wk-thumbs">${wk.files.map((f, i) => `<span class="wkt"><img src="${f.url}" alt=""><button type="button" data-act="weekDel" data-i="${i}" aria-label="사진 빼기">×</button></span>`).join('')}</div><p class="sec-note">${wk.files.length}/20장</p>` : ''}
        <button type="button" class="btn primary block" style="margin-top:14px" data-act="weekGo" ${wk.files.length ? '' : 'disabled'}>${wk.files.length ? `${wk.files.length}장 분석하기` : '사진을 먼저 올려 주세요'}</button>`];
      if (wk.phase === 'busy') return ['분석 중이에요', `<div class="wk-busy"><div class="wk-dots"><i></i><i></i><i></i></div><p>AI가 ${wk.files.length}장의 OOTD를 보고 있어요</p></div>`];
      const seedStr = wk.files.map(f => f.name + f.size).join('|');
      const sc = cores.map(c => ({c, v: 20 + hash(seedStr + c.id) % 60})), tot = sc.reduce((x, y) => x + y.v, 0);
      const rk = sc.map(x => ({c: x.c, pct: Math.round(x.v / tot * 100)})).sort((x, y) => y.pct - x.pct), top = rk[0];
      const rec = rk.slice(1).filter(r => !follows.has(r.c.id)).slice(0, 2);
      return ['이번 주 분석', `<div class="week-res"><small>이번 주에 가장 많이 입은 추구미</small><b>${esc(top.c.name)}</b><p>${esc(top.c.desc)}</p>
        <p class="wk-note">OOTD ${wk.files.length}장을 봤어요. ${rk.slice(0, 3).map(r => `${esc(r.c.name)} ${r.pct}%`).join(' · ')}</p></div>
        <h4 class="wk-h">팔로우하면 좋을 추구미</h4>
        <div class="wk-follow">${rec.map(r => `<div class="wk-fc"><span class="ph">${coreImg(r.c)}</span><div><b>${esc(r.c.name)}</b><small>${esc(r.c.desc)}</small></div><button type="button" class="pill ${follows.has(r.c.id) ? 'on' : ''}" data-act="follow" data-id="${r.c.id}">${follows.has(r.c.id) ? '팔로잉' : '팔로우'}</button></div>`).join('') || '<p class="sec-note">이미 좋은 추구미를 다 팔로우했어요.</p>'}</div>
        <p class="sec-note" style="text-align:center;margin-top:10px">시연에서는 미리 정한 방식으로 분석해요.</p>
        <button type="button" class="btn secondary block" data-act="weekReset">다시 올리기</button>`];
    }
    if (type === 'tidy') {
      const {ents, why} = tidyPlan(), sugg = ents.filter(x => why.has(x.it.id));
      const rows = ents.map(({it}) => `<div class="mixrow"><span class="photo">${visual(it)}</span><span class="tcol"><b>${esc(it.name)}</b>${why.has(it.id) ? `<small class="tw">${esc(why.get(it.id))}</small>` : ''}${(() => { const en = state.look.find(x => x.id === it.id); return en && daysLeft(en) <= 14 ? `<small class="tw">D-${daysLeft(en)} · 안 보면 사라져요</small>` : ''; })()}</span><button type="button" class="link" data-act="tidyRemove" data-id="${it.id}" aria-label="${esc(it.name)} 빼기">빼기</button></div>`).join('');
      return [`담은 옷 ${ents.length}벌`, ents.length ? `<p class="sub">담은 지 3개월 동안 열어보지 않으면 자동으로 정리돼요.</p>${sugg.length ? `<div class="tidy-ai"><b>🧺 이 ${sugg.length}벌은 정리해 볼까요?</b><small>품절이거나 비슷한 옷이 이미 있어요. 다른 옷은 그대로 둘게요.</small><button type="button" class="btn primary block" data-act="tidyAuto">추천대로 ${sugg.length}벌 정리하기</button></div>` : '<p class="sub">겹치거나 품절된 옷은 없어요.</p>'}
        <div class="mixlist">${rows}</div><button type="button" class="link center" data-act="tidyClear">전부 비우기</button>` : '<p class="sub">담은 옷이 없어요.</p>'];
    }
    if (type === 'mixed') {
      const its = lookItems().map(x => x.it), pid = session.personId, who = pid ? (people[pid] || {}).label || '' : '';
      const bySlot = {}; its.forEach(i => { bySlot[i.slot] = i; });
      const again = pid ? `data-act="mixCloset" data-person="${pid}"` : 'data-act="mix"';
      const tile = (cls, it) => it ? `<button type="button" class="ft ${cls}" data-act="product" data-id="${it.id}" aria-label="${esc(it.name)}">${visual(it)}${owned(it) ? '<i class="mine">내 옷</i>' : ''}</button>` : '';
      return [pid ? `${esc(who)} 옷으로 만든 코디` : '내 옷으로 만든 코디', `<div class="fit" aria-label="코디">${tile('top', bySlot.top)}${tile('bot', bySlot.bottom)}${tile('shoe', bySlot.shoes)}${tile('bag', bySlot.bag)}</div>
        <p class="fit-note">${its.length}벌 · 옷을 누르면 자세히 볼 수 있어요</p>
        ${pid ? '<button type="button" class="btn primary block" data-act="mixKeep">이 코디 담기</button>' : ''}
        <button type="button" class="btn ${pid ? 'secondary' : 'primary'} block" ${again}>다시 섞기</button>`];
    }
    if (type === 'saved') return ['저장했어요', `<div class="saved-prev">${collage(session.slots, {compact: true})}</div><p class="sub">‘${esc(session.name || '내 LOOK')}’을 MY의 <b>저장한 LOOK</b>에 담았어요.</p><button type="button" class="btn primary block" data-act="goSaved">MY에서 보기</button><button type="button" class="btn secondary block" data-act="closeSheet">계속 만들기</button>`];
    if (type === 'reason') {
      const d = state.reasonDraft || {reason: '', note: ''}, it = W.item(id);
      return ['한마디 남길래요?', `<p class="sub">${esc(it.name)}<br>안 남겨도 이미 담겨 있어요.</p>
        <div class="opt-list">${reasons.map(r => `<button type="button" class="opt" aria-pressed="${d.reason === r}" data-act="pickReason" data-v="${esc(r)}"><span>${esc(r)}</span><small>${d.reason === r ? '선택됨' : ''}</small></button>`).join('')}</div>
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

          ${open ? `<div class="palts" role="group" aria-label="바꿀 옷">${alts(i).map(c => `<button type="button" data-act="planPick" data-slot="${slot}" data-id="${c.id}"><span class="photo">${visual(c)}</span><small>${owned(c) ? '내 옷' : won(c.price)}</small></button>`).join('') || '<p class="watch2">바꿀 만한 옷이 아직 없어요</p>'}</div>` : ''}</div>`; }).join('')}</div>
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
    if (type === 'seller') return [item.name, `<p class="sub">${esc(item.shop)} · ${won(item.price)}</p><div class="note glass"><p>${item.sold ? '이 예시 상품은 품절 상태예요.' : '판매처와 가격을 확인하는 시연 화면이에요.'} 실제 결제는 되지 않아요.</p></div>`];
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
    const [title, body] = sheetContent(cur), prev = sheetsEl.querySelector('.sheet')?.scrollTop || 0;
    sheetsEl.hidden = false;
    sheetsEl.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="handle" aria-hidden="true"></div><header class="sheet-head"><h3 id="sheet-title">${esc(title)}</h3>${iconBtn('close', '닫기', 'closeSheet')}</header>${body}</section>`;
    if (restoreScroll) sheetsEl.querySelector('.sheet').scrollTop = prev;
    sheetsEl.querySelector('.icon-btn').focus({preventScroll: true});
  }
  const openSheet = (type, id = null) => { if (type === 'product' && id) { const en = state.look.find(x => x.id === id); if (en) { en.seenAt = Date.now(); saveLook(); } } state.sheets.push({type, id, origin: document.activeElement}); renderSheets(); };
  function closeSheet() { const closed = state.sheets.pop(); renderSheets(); if (!state.sheets.length && closed?.origin?.isConnected) closed.origin.focus({preventScroll: true}); }
  const dismissSheets = () => { state.sheets.length = 0; renderSheets(); };

  /* ── 렌더 · 라우팅 ──────────────────────── */
  const views = {fitmap: viewFitmap, onboarding: viewOnboarding, explore: viewExplore, look: viewLook, my: viewMy, bench: viewBench, wardrobe: viewWardrobe, archive: viewArchive};
  function render({keepScroll = false, noScroll = false} = {}) {
    const v = state.route.view, scroll = keepScroll ? viewEl.scrollTop : 0;
    if (v === 'onboarding' && !state.draft) state.draft = {...profile, styles: [...profile.styles]};
    appEl.dataset.style = (v === 'explore' && state.explore.level === 'universe') ? 'sky' : 'utility';
    appEl.dataset.mood = v === 'explore' ? (state.explore.level === 'universe' ? 'lime' : cores.find(c => c.id === state.explore.core)?.mood) : v === 'my' ? 'pink' : v === 'bench' ? 'sky' : v === 'look' ? 'lime' : '';
    topEl.className = 'top' + (['onboarding', 'my'].includes(v) || (v === 'explore' && state.explore.level === 'universe') ? ' home' : '') + (v === 'bench' ? ' bench-top' : '');
    topEl.innerHTML = header();
    viewEl.classList.toggle('full', v === 'explore' && state.explore.level === 'universe');
    viewEl.innerHTML = views[v]();
    renderTabs(); renderBar();
    viewEl.scrollTop = scroll;
    afterRender(v, noScroll);
  }
  function afterRender(v, entering) {
    const enter = state.enter; state.enter = null;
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
    const field = $('field'), stage = viewEl.querySelector('.stage'); if (!field) { mountMapHome(); return; }
    const els = [...field.querySelectorAll('.pl')], ptrs = [...field.querySelectorAll('.ptr')], layers = [$('s1'), $('s2'), $('s3')], neb = stage.querySelector('.sp-neb');
    const P = cores.map(c => ({c, x: c.wx, y: c.wy, s: c.ws}));
    let focus = Math.max(0, cores.findIndex(c => c.id === state.explore.core)); document.getElementById('gc-' + cores[focus].id)?.classList.add('on');
    let ox = P[focus].x, oy = P[focus].y, tx = ox, ty = oy, raf = 0, drag = null, hinted = false, wheelT = 0;
    const lo = {x: Math.min(...P.map(p => p.x)) - 60, y: Math.min(...P.map(p => p.y)) - 60}, hi = {x: Math.max(...P.map(p => p.x)) + 60, y: Math.max(...P.map(p => p.y)) + 60};
    const nearest = (x, y) => P.reduce((bi, p, i) => Math.hypot(p.x - x, p.y - y) < Math.hypot(P[bi].x - x, P[bi].y - y) ? i : bi, 0);
    const setFocus = i => {
      if (i === focus) return; focus = i; const c = cores[i]; state.explore.core = c.id; buzz(6);
      document.querySelectorAll('.gcard').forEach(e => e.classList.toggle('on', e.id === 'gc-' + c.id)); centerGcard(c.id);
    };
    const decos = [...field.querySelectorAll('.dp')];
    const paint = () => {
      const w = field.clientWidth, h = field.clientHeight, cx = w / 2, cy = SKIN === 'desk' ? 215 + Math.max(0, h - 215 - 210) / 2 : 96 + Math.max(0, h - 96 - 262) / 2, k = clamp((h - 96 - 262 - 24) / 215, .58, 1.05);
      P.forEach((p, i) => {
        const dx = p.x - ox, dy = p.y - oy, dist = Math.hypot(dx, dy), sc = (.72 + .46 * Math.exp(-(dist * dist) / (2 * 150 * 150))) * k;
        const sx = cx + dx * k, sy = cy + dy * k, el = els[i];
        el.style.transform = `translate3d(${(sx - p.s / 2).toFixed(1)}px, ${(sy - p.s / 2).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        el.style.zIndex = 10 + Math.round(sc * 10); el.classList.toggle('on', i === focus);
        const off = sx < 8 || sx > w - 8 || sy < 96 || sy > h - 150, pt = ptrs[i];
        pt.classList.toggle('show', off);
        if (off) { const px = clamp(sx, 30, w - 30), py = clamp(sy, 112, h - 170); pt.style.transform = `translate3d(${(px - 22).toFixed(1)}px, ${(py - 22).toFixed(1)}px, 0)`; pt.style.setProperty('--a', Math.atan2(sy - py, sx - px) + 'rad'); }
      });
      decos.forEach(d => { const dx = Number(d.dataset.x) - ox, dy = Number(d.dataset.y) - oy; d.style.transform = `translate3d(${(cx + dx * k - 30).toFixed(1)}px, ${(cy + dy * k - 40).toFixed(1)}px, 0)`; });
      layers.forEach((l, k) => { if (l) l.style.backgroundPosition = `${(-ox * [.08, .2, .42][k]).toFixed(1)}px ${(-oy * [.08, .2, .42][k]).toFixed(1)}px`; });
      if (neb) neb.style.transform = `translate3d(${(-ox * .05).toFixed(1)}px, ${(-oy * .05).toFixed(1)}px, 0)`;
      setFocus(nearest(ox, oy));
    };
    const loop = () => { raf = 0; if (!drag) { ox += (tx - ox) * .14; oy += (ty - oy) * .14; if (Math.hypot(tx - ox, ty - oy) < .3) { ox = tx; oy = ty; } } paint(); if (drag || ox !== tx || oy !== ty) raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const glide = i => { tx = P[i].x; ty = P[i].y; if (RM) { ox = tx; oy = ty; paint(); } else kick(); };
    const hide = () => { if (!hinted) { hinted = true; $('uhint')?.classList.add('gone'); } };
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
    const stage = viewEl.querySelector('.stage'), box = $('results'); if (!stage || !box) return;
    stage.classList.toggle('searching', Boolean(v.trim())); box.innerHTML = resultsHtml(v); box.scrollTop = 0;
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
    state.route = {view: name}; if (name === 'explore') { /* 마지막 위치 유지 */ }
    dismissSheets(); render();
  }
  function openLookView(personId, index, tap) {
    state.lookView = {personId, index, over: {}};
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
    stepNext: () => { if (state.step < 2) { state.step++; render(); } else $('profile-form') ? SUBMIT.saveProfile($('profile-form')) : null; },
    stepBack: () => { if (state.step > 0) { state.step--; render(); } },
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
    openLook: (d, el, e) => openLookView(d.person, Number(d.i), e ? {x: e.clientX, y: e.clientY} : undefined),
    catch: (d, el) => catchPiece(d.slot, el.closest('.pc')),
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
    moodList: () => { const st = viewEl.querySelector('.stage'); if (st) { st.classList.toggle('sheet-open'); buzz(6); } },
    follow: d => { const c = cores.find(x => x.id === d.id); if (!c) return; const had = follows.has(d.id); if (had) follows.delete(d.id); else follows.add(d.id); store.set('otgalpi.v3.follow', [...follows]); renderSheets(true); render({keepScroll: true}); toast(had ? `${c.name} 팔로우를 취소했어요` : `${c.name} 팔로우했어요`); buzz(8); },
    holdDo: d => {
      const e = state.look.find(x => x.id === d.id), it = W.item(d.id); if (!e || !it) return;
      if (d.do === 'remove') { state.look = state.look.filter(x => x.id !== d.id); saveLook(); toast('담은 옷에서 뺐어요'); }
      else if (d.do === 'keep' || d.do === 'later') { e.reviewedAt = Date.now(); saveLook(); toast('그대로 둘게요'); }
      else if (d.do === 'pair') { e.reviewedAt = Date.now(); saveLook(); const sl = emptySlots(); sl[it.slot] = it.id; pairFor(it).forEach(m => { sl[m.slot] = m.id; }); loadBench(sl, {name: '', personId: null}); openSheet('mixed'); }
      else { e.reviewedAt = Date.now(); saveLook(); openSheet('product', d.id); }
      renderTabs(); render({keepScroll: true}); buzz(8);
    },
    nbPick: d => { if (d.kind === 'y') { state.nbY = Number(d.key); state.nbM = 0; } else state.nbM = Number(d.key); render({keepScroll: true}); buzz(4); },
    nbOpen: d => { if (d.kind === 'archive') openSheet('archive', d.id); else ACT.openLookRec({id: d.id}); },
    tidyRemove: d => { if (!state.look.some(e => e.id === d.id)) return; state.look = state.look.filter(e => e.id !== d.id); saveLook(); renderSheets(true); renderTabs(); render({keepScroll: true}); toast(state.look.length ? `뺐어요 · ${state.look.length}벌 남았어요` : '모두 뺐어요'); buzz(6); },
    tidyAuto: () => { const {why} = tidyPlan(), ids = new Set(why.keys()), before = state.look.length; if (!ids.size) return; state.look = state.look.filter(e => !ids.has(e.id)); const n = before - state.look.length; saveLook(); renderSheets(true); renderTabs(); render({keepScroll: true}); if (n > 0) toast(`${n}벌을 뺐어요`); buzz(10); },
    tidyClear: () => { if (!window.confirm('담은 옷을 모두 뺄까요?')) return; state.look = []; saveLook(); dismissSheets(); renderTabs(); render({keepScroll: true}); toast('모두 뺐어요'); },
    mixCloset: d => {
      const pid = d.person, pool = {};
      W.outfits(pid).forEach(o => Object.entries(o.slots).forEach(([sl, id]) => { if (id && W.item(id) && !W.item(id).sold) (pool[sl] = pool[sl] || new Set()).add(id); }));
      (closetItems[pid] || []).forEach(id => { const it = W.item(id); if (it && !it.sold) (pool[it.slot] = pool[it.slot] || new Set()).add(id); });
      const prev = session && session.personId === pid ? {...session.slots} : {}, slots = emptySlots();
      Object.keys(slots).forEach(sl => { const arr = [...(pool[sl] || [])]; if (!arr.length) return; const alt = arr.filter(id => id !== prev[sl]); const from = alt.length ? alt : arr; slots[sl] = from[Math.floor(Math.random() * from.length)]; });
      loadBench(slots, {name: '', personId: pid});
      if (state.sheets.some(x => x.type === 'mixed')) renderSheets(true); else openSheet('mixed'); buzz(10);
    },
    mixKeep: () => { lookItems().forEach(({it}) => { if (!owned(it) && !isSaved(it.id)) state.look.push({id: it.id, folder: null, savedAt: Date.now()}); }); saveLook(); dismissSheets(); renderTabs(); toast('담았어요'); buzz(10); },
    mix: () => { loadBench(W.mix({savedIds: savedIds()}), {name: '', personId: null}); if (state.sheets.some(x => x.type === 'mixed')) renderSheets(true); else { tab('bench'); openSheet('mixed'); } buzz(10); },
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
    doneLook: () => { const later = lookItems().filter(x => session.held.has(x.it.id) && !owned(x.it) && !x.it.sold).length; dismissSheets(); toast(later ? '살 옷은 판매처로, 나중에 고른 옷은 옷갈피가 지켜볼게요' : '정리했어요 · 기억에 남겨 뒀어요'); state.myTab = 'stash'; setTimeout(() => tab('my'), RM ? 0 : 900); },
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
    weekFiles: el => { const wk = state.week || (state.week = {files: [], phase: 'pick'}); [...el.files].forEach(f => { if (wk.files.length < 20) wk.files.push({url: URL.createObjectURL(f), name: f.name, size: f.size}); }); el.value = ''; renderSheets(true); },
    codiName: el => { session.name = el.value.trim().slice(0, 20); state.nameEdit = false; persistSession(); renderSheets(true); },
    buy: el => { if (session.rolling) return; el.checked ? session.held.delete(el.dataset.id) : session.held.add(el.dataset.id); session.saved = false; persistSession(); repaintBench('buy-' + el.dataset.id); },
    importCount: () => { const n = sheetsEl.querySelectorAll('input:checked').length, b = $('import-btn'); b.disabled = !n; b.textContent = n ? `선택한 옷 ${n}개를 담기` : '선택한 옷을 담기'; }
  };
  const SUBMIT = {
    saveProfile: form => {
      const fd = new FormData(form); state.draft.height = fd.get('height') ?? ''; state.draft.weight = fd.get('weight') ?? ''; { const bg = Math.max(0, Math.round(Number(fd.get('budget')) || 0)); budget = {...budget, amount: bg * 10000, only: bg > 0}; store.set(KEYS.budget, budget); }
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
    store.set(KEYS.onboarded, 'done'); state.draft = null;
    if (state.editing) { state.editing = false; state.step = 0; state.route = {view: 'my'}; state.history.length = 0; state.feedShown = false; render(); toast(saved ? '내 정보를 반영했어요. 피드가 달라졌어요' : '닫았어요'); return; }
    if (saved) { state.step = 3; render(); await wait(RM ? 0 : 2200); }
    state.step = 0; state.history.length = 0; state.route = {view: 'explore'}; state.explore = {level: 'universe', core: 'clean', person: null}; state.enter = 'in'; render();
  }

  /* 썸네일 꾹 누르기 → 이모지 툴팁. 이모지 하나 누르면 찜 완료(이유 = 그 이모지) */
  let follows = new Set((() => { const r = store.get('otgalpi.v3.follow'); return Array.isArray(r) ? r : []; })());
  /* 탐색 화면 스킨: 폴더(desk)가 기본, 행성(planet)은 ?skin=planet 으로 그대로 남겨 둔다 */
  const SKIN = (() => { try { const q = new URLSearchParams(location.search).get('skin'); if (q === 'planet' || q === 'desk') localStorage.setItem('otgalpi.v3.skin', q); return localStorage.getItem('otgalpi.v3.skin') === 'planet' ? 'planet' : 'desk'; } catch { return 'desk'; } })();
  const EN_NAME = {clean: 'Clean Girl', office: 'Office Core', senior: 'Eclectic Grandpa', minimal: 'Demure', vintage: 'Granola Core'};
  const deskCore = () => { const f = [...follows].filter(id => cores.some(c => c.id === id)); return cores.find(c => c.id === f[f.length - 1]) || cores[0]; };
  const deskDate = () => { const d = new Date(), m = d.getMonth() + 1, w = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()], sea = m >= 3 && m <= 5 ? 'MILD' : m >= 6 && m <= 8 ? 'WARM' : m >= 9 && m <= 11 ? 'CHILLY' : 'COLD'; return `${String(m).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${w} · ${sea}`; };
  function setDeskTitle() { const c = deskCore(), el = document.getElementById('desk-title'); if (el) { el.querySelector('.t').textContent = EN_NAME[c.id] || c.name; el.querySelector('.sub').textContent = `(${c.desc})`; el.dataset.core = c.id; } }
  const EMOJI = [['😍', '그냥 예뻐서요'], ['🛒', '곧 살 거예요'], ['💸', '가격 내리면 살래요'], ['👗', '코디 참고용이에요'], ['😥', '사이즈가 걱정돼요']];
  function closeEmoji() { document.getElementById('emoji-tip')?.remove(); }
  function quickSave(id) {
    closeEmoji(); const it = W.item(id); if (!it) return;
    const cur = state.look.find(e => e.id === id)?.reason, tip = document.createElement('div');
    tip.id = 'emoji-tip'; tip.setAttribute('role', 'menu'); tip.setAttribute('aria-label', '담기 이모지');
    tip.innerHTML = EMOJI.map(([em, label]) => `<button type="button" role="menuitem" data-r="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${cur === label}">${em}</button>`).join('');
    document.body.appendChild(tip);
    const w = tip.offsetWidth, x = Math.min(Math.max(lastTap.x - w / 2, 8), window.innerWidth - w - 8), y = Math.max(lastTap.y - 70, 8);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation();
      const reason = b.dataset.r, e = state.look.find(x2 => x2.id === id);
      if (e && e.reason === reason) { state.look = state.look.filter(x2 => x2.id !== id); toast('담은 옷에서 뺐어요'); }
      else if (e) { e.reason = reason; toast(`${b.textContent} 담았어요`); }
      else { state.look.push({id, folder: null, savedAt: Date.now(), reason}); toast(`${b.textContent} 담았어요`); }
      saveLook(); buzz(10); closeEmoji(); if (state.route.view === 'my') render({keepScroll: true}); else renderTabs();
    });
    setTimeout(() => { const off = ev => { if (!ev.target.closest('#emoji-tip')) { closeEmoji(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 0);
  }
  let lp = null, lpFired = false;
  const LP_SEL = '.fcard[data-id], .item[data-id], .pc[data-id], .pc2[data-id], .hanger[data-id], .seed[data-id]';
  const lpClear = () => { if (lp) { clearTimeout(lp.t); lp = null; } };
  document.addEventListener('pointerdown', e => {
    lastTap = {x: e.clientX, y: e.clientY};
    const c = e.target.closest(LP_SEL); if (!c || !c.dataset.id || !W.item(c.dataset.id) || e.target.closest('.acts')) return;
    lpClear(); lp = {x: e.clientX, y: e.clientY, t: setTimeout(() => { lp = null; lpFired = true; buzz(16); c.classList.add('lp-pop'); setTimeout(() => c.classList.remove('lp-pop'), 400); quickSave(c.dataset.id); }, 520)};
  }, true);
  document.addEventListener('pointermove', e => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 10) lpClear(); }, true);
  document.addEventListener('pointerup', () => { lpClear(); if (lpFired) setTimeout(() => { lpFired = false; }, 120); }, true); document.addEventListener('pointercancel', lpClear, true);
  document.addEventListener('click', e => { if (lpFired) { lpFired = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest(LP_SEL)) e.preventDefault(); });
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = ACT[el.dataset.act]; if (act) act(el.dataset, el, e);
  });
  document.addEventListener('change', e => { const fn = CHANGE[e.target.dataset?.change]; if (fn) fn(e.target); });
  document.addEventListener('input', e => { if (e.target.id === 'q') doSearch(e.target.value); if (e.target.dataset?.note !== undefined && state.reasonDraft) state.reasonDraft.note = e.target.value; const k = e.target.dataset?.input; if (k && state.draft) state.draft[k] = e.target.value; });
  document.addEventListener('submit', e => { const fn = SUBMIT[e.target.dataset?.submit]; if (fn) { e.preventDefault(); fn(e.target); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.sheets.length) { e.preventDefault(); closeSheet(); } });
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
    seedDemo(); sweepExpired(); loadSession(); render();
  }
  boot();
})();
