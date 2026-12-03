/* 옷갈피 모바일 앱 — 화면·상호작용. 옷장 데이터와 MIX 규칙은 wardrobe-engine.js를 그대로 사용한다. */
(() => {
  'use strict';
  const W = window.OtgalpiWardrobe;
  const $ = id => document.getElementById(id);
  const appEl = $('app'), topEl = $('top'), viewEl = $('view'), barEl = $('bar'), tabsEl = $('tabs'), sheetsEl = $('sheets'), toastEl = $('toast');

  /* ── 시연 데이터 ─────────────────────────── */
  const people = {
    muse: {id: 'muse', label: '@muse', description: 'AI MUSE · 청순힙코어', image: 'girl', focus: '50% 40%', badge: 'AI 큐레이션 · 예시 계정'},
    senior: {id: 'senior', label: '옷 잘 입는 선배', description: '공개한 찜을 구경할 수 있어요', image: 'senior', focus: '50% 30%', badge: '공개 찜 · 예시 계정'},
    work: {id: 'work', label: '센스 일잘러', description: '출근룩인데 좀 다른 취향', image: 'work', focus: '50% 40%', badge: '공개 찜 · 예시 계정'}
  };
  const cores = [
    {id: 'clean', name: '청순힙코어', desc: '단정한데 어딘가 삐딱한', count: '8.1k', members: ['muse', 'senior'], photos: ['hood', 'senior', 'denim']},
    {id: 'office', name: '센스 일잘러', desc: '일은 잘하고, 옷도 잘 입는', count: '3.6k', members: ['work', 'muse'], photos: ['work', 'blazer', 'bag']},
    {id: 'senior', name: '옷 잘 입는 선배', desc: '유행보다 자기 취향이 확실한', count: '4.4k', members: ['senior', 'work'], photos: ['scene_denim', 'denim', 'shoes']}
  ];
  const describe = {
    knit: '가벼운 니트 한 벌. @muse가 데님과 함께 저장해 둔 옷.',
    denim: '캐주얼하게 입기 좋은 차콜 데님.',
    bag: '룩을 가볍게 바꿔주는 가방.',
    shoes: '겨울 LOOK에 신기 좋은 부츠.',
    blazer: '센스 일잘러가 오래 보고 있는 재킷.'
  };
  const closetItems = {muse: ['knit', 'denim', 'shoes', 'bag'], senior: ['denim', 'bag', 'blazer', 'knit'], work: ['blazer', 'denim', 'bag', 'shoes']};
  const folders = ['월급 받으면 살', '코디 참고', '청순힙코어', '장바구니 후보'];
  const archives = [
    {date: '2026-11-18', title: '지금의 취향', photo: 'girl', source: '옷갈피에 저장', items: ['knit', 'denim']},
    {date: '2024-05-09', title: '센스 일잘러', photo: 'work', source: '29CM 구매 기록', items: ['blazer', 'bag']},
    {date: '2022-09-17', title: '청순했던 때', photo: 'senior', source: '무신사 장바구니 기록', items: ['shoes', 'knit']}
  ];
  const personalColors = ['봄 웜', '여름 쿨', '가을 웜', '겨울 쿨', '뉴트럴'];
  const bodyShapes = ['직선형', '곡선형', '균형형', '상체 중심', '하체 중심'];
  const styleNames = ['청순힙', '미니멀', '캐주얼', '오피스', '빈티지', '스트리트', '페미닌'];
  const focusById = {girl: '50% 60%', work: '50% 60%', hood: '50% 22%', senior: '50% 30%', scene_denim: '50% 35%'};
  const garmentColors = {
    아이보리: ['#ece6d6', '#101112'], 화이트: ['#f3f3f1', '#101112'], 블랙: ['#2a2b2d', '#fff'], 차콜: ['#4b4e53', '#fff'],
    블루: ['#a9c3e6', '#101112'], 네이비: ['#33405e', '#fff'], 브라운: ['#7b5c49', '#fff']
  };

  /* ── 저장소 ─────────────────────────────── */
  const KEYS = {look: 'otgalpi.demo.look.v1', profile: 'otgalpi.wardrobe.profile.v1', onboarding: 'otgalpi.wardrobe.onboarding.v1'};
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    raw(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)); } catch { /* 세션 상태로만 유지 */ } }
  };
  const productOf = id => {
    const item = W.item(id);
    return item ? {...item, description: describe[id] || [item.color, item.style].filter(Boolean).join(' · ')} : undefined;
  };
  function readLook() {
    const saved = store.get(KEYS.look);
    if (!Array.isArray(saved)) return [{id: 'knit', folder: '청순힙코어'}];
    const seen = new Set();
    return saved.flatMap(entry => {
      if (!entry || !W.item(entry.id) || seen.has(entry.id)) return [];
      seen.add(entry.id);
      return [{id: entry.id, folder: folders.includes(entry.folder) ? entry.folder : null}];
    });
  }
  function normalizeProfile(p = {}) {
    const num = (v, lo, hi) => { const n = Number(v); return v !== '' && n >= lo && n <= hi ? n : ''; };
    return {
      personalColor: personalColors.includes(p.personalColor) ? p.personalColor : '',
      bodyShape: bodyShapes.includes(p.bodyShape) ? p.bodyShape : '',
      height: num(p.height, 50, 280), weight: num(p.weight, 15, 500),
      styles: styleNames.filter(s => Array.isArray(p.styles) && p.styles.includes(s))
    };
  }
  let profile = normalizeProfile(store.get(KEYS.profile) || {});
  const onboarded = Boolean(store.raw(KEYS.profile)) || store.raw(KEYS.onboarding) === 'done';

  const state = {
    route: {view: onboarded ? 'home' : 'onboarding'}, history: [],
    look: readLook(), core: 'clean', albumIndex: 0, closetTab: 'looks', filter: '',
    wardrobeMode: 'owned', wardrobeSlot: '', sheets: [], draft: null, advisor: [],
    cal: {y: 2026, m: 10, sel: '2026-11-18'}
  };
  let session = null;
  let toastTimer = 0;

  /* ── 공통 헬퍼 ───────────────────────────── */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const won = n => new Intl.NumberFormat('ko-KR').format(n) + '원';
  const asset = id => `assets/${id}.webp`;
  const slotLabel = id => W.slots.find(s => s.id === id)?.label || '';
  const icons = {
    home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
    core: '<ellipse cx="12" cy="12" rx="10" ry="4.6" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2"/>',
    look: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 4v16M4 12h16"/>',
    archive: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    back: '<path d="m14.5 5-7 7 7 7"/>', chevR: '<path d="m9.5 5 7 7-7 7"/>', close: '<path d="m6 6 12 12M6 18 18 6"/>',
    user: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.5 20c.8-4 3.6-6 7.5-6s6.7 2 7.5 6"/>',
    shuffle: '<path d="M3 6h3c4 0 7 12 11 12h4m-4-4 4 4-4 4M3 18h3c1.5 0 2.7-1.4 4-4m4-4c1-2.4 2-4 4-4h3m-4-4 4 4-4 4"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 7.2-2.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    closet: '<path d="M3 8h18v12H3zM3 8l2-4h14l2 4M12 8v12"/>',
    top: '<path d="M8 3 3 6l-2 5 4 2 2-4v12h10V9l2 4 4-2-2-5-5-3a4 4 0 0 1-8 0Z"/>',
    bottom: '<path d="M6 3h12l2 18h-6l-2-12-2 12H4L6 3Zm0 4h12"/>',
    shoes: '<path d="M2 17c1-1 4-1 6-4l4-6 4 3-1 4 5 2c2 1 2 2 2 4H2v-3Z"/><path d="m10 10 3 2m-5 1 3 2"/>',
    bag: '<path d="M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4"/>'
  };
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
  const iconBtn = (name, label, act, extra = '') => `<button type="button" class="icon-btn" aria-label="${label}" data-act="${act}" ${extra}>${svg(name)}</button>`;

  function visual(item, label = '') {
    if (!item) return `<span class="garment" style="--g-bg:#eff0f2"><small>비어 있음</small></span>`;
    if (item.photo) return `<img alt="" src="${asset(item.photo)}" loading="lazy">`;
    const [bg, fg] = garmentColors[item.color] || ['#e9ebef', '#101112'];
    return `<span class="garment" style="--g-bg:${bg};--g-fg:${fg}">${svg(item.slot)}<b>${esc(item.kind || label || slotLabel(item.slot))}</b>${item.color ? `<small>${esc(item.color)}</small>` : ''}</span>`;
  }
  const zoomed = {girl: 1.17, work: 1.17};
  const imgOf = (id, face = false) => face ? `<img alt="" src="${asset(id)}" style="object-position:50% 22%">` : `<img alt="" src="${asset(id)}" style="object-position:${focusById[id] || 'center'}${zoomed[id] ? `;transform:scale(${zoomed[id]});transform-origin:50% 100%` : ''}">`;
  const photoTag = (id, cls = '') => `<span class="photo ${cls}">${imgOf(id)}</span>`;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }
  const isSaved = id => state.look.some(e => e.id === id);
  const savedIds = () => state.look.map(e => e.id);
  const saveLook = () => store.set(KEYS.look, state.look);

  /* ── 사진 더미 · 콜라주 ───────────────────── */
  const backPoses = [{x: -16, y: 8, r: -6}, {x: 14, y: 5, r: 5}];
  /* visuals[0]이 맨 앞 사진, 나머지는 뒤에 겹친다. 각 항목은 <img> 또는 .garment 마크업. */
  function stack(visuals, mini = false) {
    const list = (visuals.length ? visuals : ['<span class="garment" style="--g-bg:#eff0f2"><small>비어 있음</small></span>']).slice(0, 3);
    const k = mini ? .6 : 1;
    const backs = list.slice(1).map((v, i) => ({v, pose: backPoses[i]})).reverse();
    return `<span class="photo-stack ${mini ? 'mini' : ''}">${backs.map(({v, pose}) =>
      `<span class="photo" style="--x:${pose.x * k}px;--y:${pose.y * k}px;--r:${pose.r}deg">${v}</span>`).join('')}<span class="photo">${list[0]}</span></span>`;
  }
  function collage(slots, {tags = false} = {}) {
    return `<div class="collage" role="img" aria-label="코디 구성: ${W.slots.map(s => W.item(slots[s.id])?.name).filter(Boolean).map(esc).join(', ')}">${W.slots.map(s => {
      const item = W.item(slots[s.id]);
      return item ? `<span class="piece" data-slot="${s.id}">${visual(item)}${tags ? `<span class="tag">${s.label}</span>` : ''}</span>` : '';
    }).join('')}</div>`;
  }

  /* ── 헤더 · 탭 ─────────────────────────── */
  const titles = {core: '취향 궤도', closet: '저장한 취향', studio: 'MIX', wardrobe: '내 옷장', profile: '스타일 프로필', advisor: '오늘 뭐 입지?', archive: '취향 아카이브'};
  function header() {
    const v = state.route.view;
    if (v === 'onboarding') return `<span class="brand">옷갈피</span><button type="button" class="btn soft small" data-act="skipOnboarding">건너뛰기</button>`;
    if (v === 'home' || v === 'look') return `<span class="brand">옷갈피</span><span class="top-actions">${iconBtn('user', '스타일 프로필', 'go', 'data-view="profile"')}</span>`;
    const title = v === 'studio' && session ? (session.mode === 'clone' ? 'CLONE' : 'MIX') : titles[v];
    const root = v === 'core' || v === 'archive';
    return `${root ? '<span></span>' : iconBtn('back', '뒤로가기', 'back')}<strong class="top-title">${title}</strong><span></span>`;
  }
  function tabs() {
    const v = state.route.view;
    const current = v === 'closet' ? 'core' : ['studio', 'wardrobe', 'profile', 'advisor'].includes(v) ? 'look' : v;
    const names = {home: '홈', core: '궤도', look: '내 LOOK', archive: '아카이브'};
    return Object.entries(names).map(([id, label]) => `<button type="button" class="tab" data-act="tab" data-view="${id}" ${current === id ? 'aria-current="page"' : ''}>${svg(id)}<span>${label}</span></button>`).join('');
  }

  /* ── 화면 ───────────────────────────────── */
  function viewHome() {
    const [main, ...rest] = cores;
    return `<div class="page">
      <header class="head"><h1 class="hero-title">어떤 취향에<br>끌려요?</h1><p class="lead">끌리는 분위기를 고르면 그 취향의 사람과 공개 코디를 볼 수 있어요.</p></header>
      <button type="button" class="stack-btn" data-act="openCore" data-core="${main.id}" aria-label="${main.name} 취향 보기">
        ${stack(main.photos.map(imgOf))}
        <span class="stack-title">${main.name}</span><span class="stack-sub">${main.desc} · ${main.count}명</span>
      </button>
      <div class="stack-grid">${rest.map(c => `<button type="button" class="stack-btn stack-card" data-act="openCore" data-core="${c.id}" aria-label="${c.name} 취향 보기">
        ${stack(c.photos.map(imgOf), true)}<span class="stack-title">${c.name}</span><span class="stack-sub">${c.count}명</span></button>`).join('')}</div>
      <button type="button" class="btn primary block" style="margin-top:24px" data-act="go" data-view="advisor">${svg('sparkle')}오늘 뭐 입지?</button>
    </div>`;
  }

  function viewCore() {
    const core = cores.find(c => c.id === state.core);
    const idx = Math.min(state.albumIndex, core.members.length - 1);
    const person = people[core.members[idx]];
    return `<div class="page">
      <div class="chips scroll" role="group" aria-label="취향 선택">${cores.map(c => `<button type="button" class="chip" aria-pressed="${c.id === core.id}" data-act="pickCore" data-core="${c.id}">${c.name}</button>`).join('')}</div>
      <div class="album" role="group" aria-label="${core.name}에 모인 사람">${core.members.map((id, i) => {
        const pos = i - idx;
        const p = people[id];
        return `<button type="button" class="album-cover" data-pos="${Math.abs(pos) > 1 ? 'hidden' : pos}" data-act="${pos === 0 ? 'openPerson' : 'album'}" data-person="${id}" data-i="${i}" aria-label="${pos === 0 ? esc(p.label) + ' 찜 서랍 열기' : esc(p.label) + ' 보기'}" ${Math.abs(pos) > 1 ? 'tabindex="-1" aria-hidden="true"' : ''}><span class="photo" style="--focus:${p.focus};width:100%;height:100%">${imgOf(p.image)}</span></button>`;
      }).join('')}</div>
      <div class="album-nav">${iconBtn('back', '이전 사람', 'album', `data-i="${idx - 1}" ${idx === 0 ? 'disabled' : ''}`)}${iconBtn('chevR', '다음 사람', 'album', `data-i="${idx + 1}" ${idx >= core.members.length - 1 ? 'disabled' : ''}`)}</div>
      <div class="album-info" aria-live="polite"><h2>${esc(person.label)}</h2><p>${esc(person.description)}</p></div>
      <div class="dots" aria-hidden="true">${core.members.map((_, i) => `<i ${i === idx ? 'aria-current="true"' : ''}></i>`).join('')}</div>
      <button type="button" class="btn primary block" style="margin-top:22px" data-act="openPerson" data-person="${person.id}">찜 서랍 열기</button>
    </div>`;
  }

  function lookCard(personId, outfit, index) {
    const totals = W.totals(outfit.slots, outfit.slots);
    return `<article class="look-card">${collage(outfit.slots, {tags: true})}
      <div class="meta"><h4>${esc(outfit.name)}</h4><span class="num">원본 ${won(totals.original)}</span></div>
      <button type="button" class="btn primary block" data-act="clone" data-person="${personId}" data-i="${index}">이 조합 CLONE</button></article>`;
  }
  function itemCard(id, caption) {
    const item = productOf(id);
    return `<button type="button" class="item" data-act="product" data-id="${id}">
      <span class="photo">${visual(item)}</span>
      ${item.sold ? '<span class="flag badge sold">품절</span>' : ''}${isSaved(id) ? '<span class="mark badge dark">담김</span>' : ''}
      <strong>${esc(item.name)}</strong><small>${esc(caption ?? item.shop)}</small></button>`;
  }
  function viewCloset() {
    const person = people[state.route.person];
    const tabsMap = {looks: '공개 LOOK', items: '저장한 옷', about: '취향 기록'};
    let body;
    if (state.closetTab === 'looks') body = W.outfits(person.id).map((o, i) => lookCard(person.id, o, i)).join('');
    else if (state.closetTab === 'items') body = `<div class="section" style="margin-top:6px"><h3>저장한 옷</h3><span>${closetItems[person.id].length}개</span></div><div class="grid2">${closetItems[person.id].map(id => itemCard(id)).join('')}</div>`;
    else body = `<div class="note"><p><strong>${esc(person.label)}</strong><br>${esc(person.description)}</p><p style="margin-top:8px">${person.id === 'muse' ? 'AI 큐레이션 계정의 예시 찜이에요.' : '공개 찜을 보여주는 예시 계정이에요.'}</p></div>`;
    return `<div class="page">
      <div class="person"><span class="avatar photo" style="--focus:${person.focus}">${imgOf(person.image, true)}</span><div><h2>${esc(person.label)}</h2><p>${person.badge}</p></div></div>
      <div class="seg" role="group" aria-label="찜 서랍 보기">${Object.entries(tabsMap).map(([id, label]) => `<button type="button" aria-pressed="${state.closetTab === id}" data-act="closetTab" data-tab="${id}">${label}</button>`).join('')}</div>
      <div style="margin-top:18px">${body}</div></div>`;
  }

  function viewLook() {
    const outfits = W.savedOutfits();
    const visible = state.filter ? state.look.filter(e => e.folder === state.filter) : state.look;
    const sold = visible.find(e => productOf(e.id).sold);
    const thumbs = ids => ids.map(id => visual(W.item(id)));
    const folderStack = name => {
      const entries = name ? state.look.filter(e => e.folder === name) : state.look;
      return thumbs(entries.map(e => e.id)).slice(0, 3);
    };
    const mixPhotos = W.owned().map(id => W.item(id)).filter(i => i.photo).slice(0, 3);
    return `<div class="page">
      <header class="head"><h1 class="page-title">내 LOOK</h1><p class="lead">가져온 조합을 바꿔 보고, 내 옷으로 새로 섞어요.</p></header>
      <button type="button" class="mix-hero" data-act="mix"><span><strong>MIX 돌리기</strong><small>담은 옷과 내 옷으로<br>새 조합 만들기</small></span>
        <span class="pieces" aria-hidden="true">${[...new Set([...state.look.map(e => e.id), ...W.owned()])].map(id => W.item(id)).filter(Boolean).slice(0, 3).map(item => `<span class="photo">${visual(item)}</span>`).join('')}</span></button>
      <div class="tool-grid">
        <button type="button" class="tool" data-act="go" data-view="advisor">${svg('sparkle')}<span><strong>코디 에이전트</strong><small>예산·취향으로 추천</small></span></button>
        <button type="button" class="tool" data-act="go" data-view="wardrobe">${svg('closet')}<span><strong>내 옷장</strong><small>가진 옷 ${W.owned().length}벌</small></span></button>
      </div>
      ${outfits.length ? `<div class="section"><h3>저장한 조합</h3><span>${outfits.length}개</span></div><div class="outfit-rail">${outfits.map((o, i) => `<button type="button" class="outfit-mini" data-act="reopen" data-i="${i}">${collage(o.slots)}<strong>${esc(o.name)}</strong><small>다시 열기</small></button>`).join('')}</div>` : ''}
      <div class="section"><h3>담아둔 옷</h3><span>${state.look.length}개</span></div>
      <button type="button" class="stack-btn stack-card" style="width:100%" aria-pressed="${state.filter === ''}" data-act="filter" data-name="">${stack(folderStack(''))}<span class="stack-title">전체</span><span class="stack-sub">${state.look.length}개</span></button>
      <div class="stack-grid">${folders.map(name => `<button type="button" class="stack-btn stack-card" aria-pressed="${state.filter === name}" data-act="filter" data-name="${esc(name)}">${stack(folderStack(name), true)}<span class="stack-title">${esc(name)}</span><span class="stack-sub">${state.look.filter(e => e.folder === name).length}개</span></button>`).join('')}</div>
      <div style="margin-top:20px">${visible.length ? `<div class="grid2">${visible.map(e => itemCard(e.id, e.folder || '미분류')).join('')}</div>`
        : state.filter ? `<div class="empty"><p>이 폴더에 담긴 옷이 없어요.</p><button type="button" class="btn secondary small" data-act="filter" data-name="">전체 옷 보기</button></div>`
          : `<div class="empty"><p>아직 담은 옷이 없어요.</p><button type="button" class="btn secondary small" data-act="tab" data-view="core">취향 궤도 둘러보기</button></div>`}</div>
      ${sold ? `<div class="note" style="margin-top:14px"><p><strong>품절된 옷도 보관돼요.</strong></p><button type="button" class="btn secondary small" data-act="sheet" data-type="alternatives" data-id="${sold.id}">비슷한 옷 보기</button></div>` : ''}
      ${state.look.length ? `<button type="button" class="btn secondary block" style="margin-top:16px" data-act="sheet" data-type="checkout">담아둔 옷의 판매처 확인</button>` : ''}
    </div>`;
  }

  function viewWardrobe() {
    const owned = W.owned();
    const items = (state.wardrobeMode === 'owned' ? owned.map(id => W.item(id)) : W.catalog).filter(i => i && (!state.wardrobeSlot || i.slot === state.wardrobeSlot));
    const card = item => {
      const isOwned = owned.includes(item.id);
      const catalog = state.wardrobeMode === 'catalog';
      return `<article class="item"><span class="photo">${visual(item)}</span>
        <strong>${esc(item.name)}</strong><small>${[item.color, item.style, catalog ? won(item.price) : item.sample ? '예시 보유품' : '보유'].filter(Boolean).map(esc).join(' · ')}</small>
        <div class="mini-actions">${catalog ? `<button type="button" class="btn secondary" aria-pressed="${isSaved(item.id)}" data-act="toggleSave" data-id="${item.id}">${isSaved(item.id) ? '담김 ✓' : '담기'}</button>
          <button type="button" class="btn secondary" aria-pressed="${isOwned}" data-act="toggleOwned" data-id="${item.id}">${isOwned ? '보유 ✓' : '가진 옷'}</button>`
          : `<button type="button" class="btn secondary" data-act="toggleOwned" data-id="${item.id}">옷장에서 빼기</button>`}</div></article>`;
    };
    return `<div class="page">
      <header class="head"><h1 class="page-title">MIX에 쓸 옷</h1><p class="lead">가진 옷을 등록하거나 관심 상품을 담아 조합 후보를 늘려요.</p></header>
      <div class="seg" role="group" aria-label="옷장 보기"><button type="button" aria-pressed="${state.wardrobeMode === 'owned'}" data-act="wMode" data-mode="owned">가진 옷 ${owned.length}</button><button type="button" aria-pressed="${state.wardrobeMode === 'catalog'}" data-act="wMode" data-mode="catalog">옷 더 담기</button></div>
      ${state.wardrobeMode === 'catalog' ? '<p class="caption" style="margin-top:12px">시연용 상품이에요. 담은 옷은 MIX 후보가 돼요.</p>' : ''}
      <div class="chips scroll" style="margin-top:14px" role="group" aria-label="옷 종류">${[{id: '', label: '전체'}, ...W.slots].map(s => `<button type="button" class="chip" aria-pressed="${state.wardrobeSlot === s.id}" data-act="wSlot" data-slot="${s.id}">${s.label}</button>`).join('')}</div>
      <div style="margin-top:16px">${items.length ? `<div class="grid2">${items.map(card).join('')}</div>` : '<div class="empty"><p>이 종류에 등록한 옷이 없어요.</p></div>'}</div>
      ${state.wardrobeMode === 'owned' ? `<button type="button" class="btn primary fab" data-act="sheet" data-type="register">${svg('plus')}내 옷 등록</button>` : ''}
    </div>`;
  }

  function chipGroup(label, name, options, value, multi, optional) {
    return `<div class="group"><span class="label" id="lb-${name}">${label}${optional ? '<small>선택</small>' : ''}</span>
      <div class="chips" role="group" aria-labelledby="lb-${name}">${options.map(o => {
        const on = multi ? value.includes(o) : value === o;
        return `<button type="button" class="chip" aria-pressed="${on}" data-act="pick" data-name="${name}" data-v="${esc(o)}" data-multi="${multi ? 1 : 0}">${o}</button>`;
      }).join('')}</div></div>`;
  }
  function viewProfile() {
    const d = state.draft;
    const onb = state.route.view === 'onboarding';
    const hasBody = d.bodyShape || d.height || d.weight;
    return `<div class="page">
      ${onb ? `<div class="onb-photos" aria-hidden="true">${photoTag('senior')}${photoTag('hood')}${photoTag('work')}</div>` : ''}
      <header class="head" style="padding-top:${onb ? 0 : 12}px"><h1 class="page-title">${onb ? '어떤 옷을<br>즐겨 입어요?' : '내 스타일'}</h1>
        <p class="lead">${onb ? '컬러와 스타일을 고르면 첫 코디를 추천해요. 아는 것만 골라도 돼요.' : '좋아하는 스타일과 컬러를 코디 추천에 반영해요.'}</p></header>
      <form id="profile-form" data-submit="saveProfile">
        ${chipGroup('즐겨 입는 스타일', 'styles', styleNames, d.styles, true, false)}
        ${chipGroup('퍼스널 컬러', 'personalColor', personalColors, d.personalColor, false, true)}
        <details class="more" ${hasBody ? 'open' : ''}><summary>체형 기록 <span class="caption">선택</span></summary>
          ${chipGroup('체형', 'bodyShape', bodyShapes, d.bodyShape, false, false)}
          <div class="two"><label class="field"><span>키 (cm)</span><input class="input" type="number" name="height" min="50" max="280" step="0.1" inputmode="decimal" placeholder="입력 안 함" value="${d.height}" data-input="height"></label>
          <label class="field"><span>몸무게 (kg)</span><input class="input" type="number" name="weight" min="15" max="500" step="0.1" inputmode="decimal" placeholder="입력 안 함" value="${d.weight}" data-input="weight"></label></div>
          <p class="caption">체형과 수치는 내 기록으로만 보관돼요.</p></details>
      </form>
    </div>`;
  }

  function viewArchive() {
    const {y, m, sel} = state.cal;
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    const pad = n => String(n).padStart(2, '0');
    const key = d => `${y}-${pad(m + 1)}-${pad(d)}`;
    const rec = date => archives.find(a => a.date === date);
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const selected = rec(sel);
    const heroPhotos = selected ? [selected.photo, ...selected.items.map(id => W.item(id)?.photo).filter(Boolean)].slice(0, 3) : [];
    const cells = [...Array(first).fill('<span class="cal-cell blank" aria-hidden="true"></span>'), ...Array.from({length: days}, (_, i) => {
      const d = i + 1, k = key(d), r = rec(k);
      return `<button type="button" class="cal-cell ${k === todayKey ? 'today' : ''}" aria-pressed="${k === sel}" aria-label="${m + 1}월 ${d}일${r ? ' · ' + esc(r.title) : ' · 기록 없음'}" data-act="calDay" data-date="${k}">${r ? photoTag(r.photo) : ''}<span class="d">${d}</span></button>`;
    })];
    const selDate = sel ? new Date(sel + 'T00:00:00') : null;
    return `<div class="page">
      <div class="cal-head">${iconBtn('back', '이전 달', 'calMonth', 'data-d="-1"')}<h2 aria-live="polite">${y}년 ${m + 1}월</h2>${iconBtn('chevR', '다음 달', 'calMonth', 'data-d="1"')}</div>
      <div class="cal-hero">${heroPhotos.length ? heroPhotos.map(id => photoTag(id)).join('') : '<div class="none">이 날은 기록이 없어요</div>'}</div>
      <div class="cal-week" aria-hidden="true">${['일', '월', '화', '수', '목', '금', '토'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="cal-grid" role="group" aria-label="${y}년 ${m + 1}월">${cells.join('')}</div>
      <section class="cal-log" aria-live="polite">${selected
        ? `<h3>${esc(selected.title)}</h3><p class="meta">${esc(selected.source)} <span class="badge" style="background:#3a3a37;color:#fafaf7">예시</span></p>
          <div class="cal-items">${selected.items.map(id => `<span class="photo" title="${esc(W.item(id).name)}">${visual(W.item(id))}</span>`).join('')}</div>
          <button type="button" class="btn secondary block" data-act="sheet" data-type="archive" data-id="${selected.date}">이 기록에서 옷 가져오기</button>`
        : `<h3>${selDate ? `${selDate.getMonth() + 1}월 ${selDate.getDate()}일` : '날짜를 골라 보세요'}</h3><p class="meta">기록 없음</p>`}</section>
      <div class="years" role="group" aria-label="연도로 이동">${archives.map(a => `<button type="button" class="chip" aria-pressed="${a.date === sel}" data-act="calJump" data-date="${a.date}">${a.date.slice(0, 4)}</button>`).join('')}</div>
      <button type="button" class="btn secondary block" style="margin-top:18px" data-act="sheet" data-type="connect">쇼핑 기록 연결 방식 보기</button>
      <p class="caption" style="margin-top:12px">기록은 시연용 예시예요. 실제 연동에는 쇼핑몰 제휴와 사용자 동의가 필요해요.</p>
    </div>`;
  }

  /* ── MIX · CLONE ─────────────────────────── */
  function startStudio({slots, original = slots, personId = null, name = '', mode = 'mix', heldIds = [], saved = false}) {
    session = {slots: {...slots}, original: {...original}, personId, name, mode, locks: new Set(), held: new Set(heldIds), rolling: false, saved, round: 0, version: 0};
    go({view: 'studio'});
  }
  function ensureSession() {
    if (!session) {
      const slots = W.mix({savedIds: savedIds()});
      session = {slots, original: {...slots}, personId: null, name: '', mode: 'mix', locks: new Set(), held: new Set(), rolling: false, saved: false, round: 0, version: 0};
    }
  }
  function sourceOf(item, slotId, owned) {
    if (owned.has(item.id)) return {type: 'owned', name: session.original[slotId] === item.id ? '내 옷장' : '내 옷으로 대체'};
    if (item.sold) return {type: 'sold', name: session.personId ? '가져온 LOOK · 품절' : '품절'};
    if (session.personId && session.original[slotId] === item.id) return {type: '', name: '가져온 LOOK'};
    return {type: '', name: '내가 찜한 옷'};
  }
  function slotRow(slot) {
    const {id, label} = slot;
    const item = W.item(session.slots[id]);
    const owned = new Set(W.owned());
    const locked = session.locks.has(id);
    const src = item ? sourceOf(item, id, owned) : null;
    const canReplace = item && !owned.has(item.id) && W.similar(item.id).length;
    const canRestore = session.original[id] && session.original[id] !== session.slots[id];
    const canChange = W.pool(id, savedIds()).some(p => p !== session.slots[id]);
    const off = locked || session.rolling ? 'disabled' : '';
    return `<article class="slot" data-slot="${id}" data-locked="${locked}">
      <div class="photo">${visual(item, label)}</div>
      <div class="slot-body">
        <div class="slot-head"><span>${label}</span><button type="button" class="lock" data-focus="lock-${id}" aria-pressed="${locked}" aria-label="${label} ${locked ? '고정 해제' : '고정'}" data-act="lock" data-slot="${id}" ${item && !session.rolling ? '' : 'disabled'}>${svg(locked ? 'lock' : 'unlock')}${locked ? '고정됨' : '고정'}</button></div>
        ${item ? `<span class="src ${src.type}">${src.name}</span><strong>${esc(item.name)}</strong><span class="price num">${owned.has(item.id) ? '추가 비용 0원' : won(item.price)}</span>
          ${!owned.has(item.id) && !item.sold ? `<label class="buy"><input type="checkbox" data-focus="buy-${item.id}" data-change="buy" data-id="${item.id}" aria-label="${esc(item.name)} 구매할 옷에 포함" ${session.held.has(item.id) ? '' : 'checked'} ${session.rolling ? 'disabled' : ''}>구매할 옷</label>` : ''}`
          : '<strong>비어 있음</strong>'}
      </div>
      <div class="slot-actions">
        ${canChange ? `<button type="button" class="btn secondary" data-focus="cycle-${id}" aria-label="${label} 바꾸기" data-act="cycle" data-slot="${id}" ${off}>바꾸기</button>` : ''}
        ${canReplace ? `<button type="button" class="btn soft" data-focus="replace-${id}" aria-label="${label}을 내 옷으로 대체" data-act="replace" data-slot="${id}" ${off}>내 옷으로</button>` : ''}
        ${canRestore && session.mode === 'clone' ? `<button type="button" class="btn secondary" data-focus="restore-${id}" aria-label="${label} 원래 옷으로" data-act="restore" data-slot="${id}" ${off}>원본</button>` : ''}
      </div></article>`;
  }
  function studioSummary() {
    const owned = new Set(W.owned());
    const totals = W.totals(session.slots, session.original);
    const selected = Object.values(session.slots).filter(id => id && !owned.has(id)).map(id => W.item(id)).filter(i => !i.sold && !session.held.has(i.id));
    const purchase = selected.reduce((t, i) => t + i.price, 0);
    const delta = totals.original - purchase;
    return {owned, totals, selected, purchase, delta};
  }
  function viewStudio() {
    ensureSession();
    const origin = session.personId && people[session.personId];
    const {totals, selected, purchase, delta} = studioSummary();
    const intro = session.mode === 'clone' ? '한 벌씩 바꿔도 가져온 LOOK의 원본을 볼 수 있어요.' : '찜한 옷과 내 옷을 섞고, 마음에 드는 슬롯은 고정해요.';
    return `<div class="page has-bar">
      <header class="head" style="padding-bottom:12px"><h1 class="page-title">${esc(session.name || '내 옷으로 조합하기')}</h1><p class="lead">${intro}</p>
        ${origin ? `<span class="origin"><span class="avatar photo" style="--focus:${origin.focus}">${imgOf(origin.image, true)}</span><span><strong>${esc(origin.label)}</strong>의 공개 LOOK</span></span>` : ''}</header>
      <dl class="totals" aria-live="polite">
        <div><dt>${session.mode === 'clone' ? '원본 금액' : '옷 가격 합계'}</dt><dd>${won(totals.original)}</dd></div>
        <div class="cur"><dt>구매 예정 ${selected.length}개</dt><dd>${won(purchase)}</dd></div>
        <div><dt>${delta < 0 ? '원본보다 더' : '원본보다 적게'}</dt><dd>${won(Math.abs(delta))}</dd></div>
      </dl>
      ${totals.sold ? '<p class="caption" style="margin-bottom:12px">품절 상품은 구매 예정 금액에서 제외돼요.</p>' : ''}
      ${collage(session.slots).replace('class="collage"', 'class="collage compact"')}
      <section class="slot-list" aria-label="LOOK 슬롯" aria-busy="${session.rolling}">${W.slots.map(slotRow).join('')}</section>
      <p class="sr" aria-live="polite">${session.rolling ? '슬롯을 섞고 있어요.' : session.round ? '새로운 조합이 나왔어요.' : ''}</p>
    </div>`;
  }
  function studioBar() {
    const owned = new Set(W.owned());
    const replaceCount = W.slots.filter(({id}) => { const it = session.slots[id]; return it && !owned.has(it) && !session.locks.has(id) && W.similar(it).length; }).length;
    const canRoll = W.slots.some(({id}) => !session.locks.has(id) && W.pool(id, savedIds()).some(p => p !== session.slots[id]));
    const hasClothes = Object.values(session.slots).some(Boolean);
    const mix = `<button type="button" class="btn ${session.mode === 'mix' ? 'primary' : 'secondary'} block" data-focus="mix" data-act="roll" ${canRoll && !session.rolling ? '' : 'disabled'}>${svg('shuffle')}${session.rolling ? '섞는 중…' : 'MIX 돌리기'}</button>`;
    const repl = `<button type="button" class="btn ${session.mode === 'clone' ? 'primary' : 'secondary'} block" data-focus="replace-all" data-act="replaceAll" ${replaceCount && !session.rolling ? '' : 'disabled'}>비슷한 내 옷으로 모두 바꾸기</button>`;
    const save = `<button type="button" class="btn secondary block" data-focus="save" data-act="save" ${hasClothes && !session.rolling && !session.saved ? '' : 'disabled'}>${session.saved ? 'LOOK 저장됨 ✓' : '이 조합 저장하기'}</button>`;
    const secondary = session.mode === 'clone' ? mix : (replaceCount ? repl : '');
    const primary = session.mode === 'clone' ? repl : mix;
    const small = h => h.replace('btn secondary block', 'btn secondary small').replace('btn primary block', 'btn primary small');
    return primary + `<div class="row2">${secondary ? small(secondary) : ''}${small(save)}</div>`
      + (!canRoll && !session.rolling ? '<p class="caption" style="text-align:center">고정을 풀거나 같은 종류의 옷을 더 담으면 다시 섞을 수 있어요.</p>' : '');
  }

  function repaint(focusKey) {
    if (state.route.view !== 'studio') return;
    render({keepScroll: true});
    if (focusKey) {
      const el = document.querySelector(`[data-focus="${focusKey}"]`);
      if (el && !el.disabled) el.focus({preventScroll: true});
      else document.querySelector(`[data-slot="${focusKey.split('-').at(-1)}"] .lock`)?.focus({preventScroll: true});
    }
  }
  function settle(next, original, focusKey) {
    session.slots = next; session.original = original; session.saved = false;
    repaint(focusKey);
  }
  function roll() {
    if (session.rolling) return;
    const cur = session, saved = savedIds();
    const next = W.mix({current: cur.slots, locks: [...cur.locks], savedIds: saved});
    const moving = W.slots.filter(({id}) => !cur.locks.has(id) && next[id] && next[id] !== cur.slots[id]);
    if (!moving.length) return;
    const original = {...cur.original};
    if (cur.mode === 'mix') for (const {id} of moving) original[id] = next[id];
    cur.round += 1;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { settle(next, original, 'mix'); return; }
    cur.rolling = true;
    const version = ++cur.version;
    repaint();
    moving.forEach(({id}, index) => {
      const card = document.querySelector(`.slot[data-slot="${id}"]`);
      const reel = card.querySelector('.photo');
      const pool = W.pool(id, saved).map(p => W.item(p));
      let frame = 0;
      const show = () => { if (pool.length && card.isConnected) reel.innerHTML = visual(pool[frame++ % pool.length]); };
      show(); card.dataset.rolling = 'true';
      const timer = setInterval(show, 90 + index * 18);
      setTimeout(() => {
        clearInterval(timer);
        if (session !== cur || cur.version !== version) return;
        cur.slots[id] = next[id];
        if (index === moving.length - 1) {
          cur.rolling = false;
          settle(next, original, 'mix');
          moving.forEach(m => { const c = document.querySelector(`.slot[data-slot="${m.id}"]`); if (c) c.dataset.settled = 'true'; });
        }
      }, 360 + index * 210);
    });
  }

  /* ── 에이전트(규칙 기반 추천) ───────────────── */
  const styleAlias = {청순힙: /청순|로맨틱|soft|romantic/i, 미니멀: /미니멀|심플|단정|깔끔|minimal|clean/i, 캐주얼: /캐주얼|데일리|편한|casual|daily/i, 오피스: /오피스|출근|회사|일잘러|클래식|office|work|classic/i, 빈티지: /빈티지|레트로|vintage|retro/i, 스트리트: /스트리트|힙한|street/i, 페미닌: /페미닌|데이트|feminine/i};
  const toneAlias = {'봄 웜': /봄 웜|아이보리|크림|베이지|피치|코랄/i, '여름 쿨': /여름 쿨|라벤더|회색|하늘|그레이|차콜|연보라|블루/i, '가을 웜': /가을 웜|갈색|카키|브라운|올리브|베이지/i, '겨울 쿨': /겨울 쿨|검정|블랙|백색|화이트|네이비/i, 뉴트럴: /뉴트럴|흰색|회색|검정|화이트|블랙|그레이/i};
  function parseRequest(question) {
    const text = question.replace(/,/g, '');
    const m = text.match(/(\d+(?:\.\d+)?)\s*(만\s*원?|천\s*원?|원|k\b)/i) ?? text.match(/(?:예산|budget|under)\s*(?:은|을)?\s*(\d+(?:\.\d+)?)/i) ?? text.match(/(\d+(?:\.\d+)?)\s*(?:이내|이하|미만)/i);
    const unit = m?.[2]?.replace(/\s+/g, '');
    const mult = unit?.startsWith('만') ? 10000 : /^(천|k)/i.test(unit ?? '') ? 1000 : 1;
    const parsed = m ? Math.round(Number(m[1]) * mult) : null;
    const budget = parsed !== null && Number.isFinite(parsed) ? Math.max(0, parsed - (/미만/.test(text) ? 1 : 0)) : null;
    const requested = styleNames.filter(s => styleAlias[s].test(question));
    const ownedOnly = /내 옷만|내 옷으로만|보유.*만|있는 옷만|새로.*없이|사지 않|구매 없이|무지출|0원/i.test(question);
    const lowCost = ownedOnly || /제일 저렴|최저|절약|가성비|저렴하게|돈 적|싸게/i.test(question);
    return {budget, ownedOnly, lowCost, requested: requested.length ? requested : profile.styles, personalColor: profile.personalColor};
  }
  function recommend(question) {
    const req = parseRequest(question);
    const owned = new Set(W.owned());
    const ids = [...new Set([...owned, ...savedIds()])];
    const styleHit = i => req.requested.some(s => styleAlias[s].test(String(i.style ?? '')));
    const toneHit = i => Boolean(toneAlias[req.personalColor]?.test(String(i.color ?? '')));
    const perSlot = W.slots.map(slot => {
      const avail = ids.map(id => W.item(id)).filter(i => i?.slot === slot.id && (owned.has(i.id) || (!req.ownedOnly && !i.sold)));
      const opts = avail.map(i => ({id: i.id, spend: owned.has(i.id) ? 0 : i.price, score: (owned.has(i.id) ? 2 : 0) + (styleHit(i) ? 6 : 0) + (toneHit(i) ? 3 : 0)}));
      const byScore = [...opts].sort((a, b) => b.score - a.score || a.spend - b.spend);
      const byCost = [...opts].sort((a, b) => a.spend - b.spend || b.score - a.score);
      return {slot, options: [...new Set([...byScore.slice(0, 6), ...byCost.slice(0, 3)])]};
    });
    let best;
    const better = (c, p) => !p || (c.count !== p.count ? c.count > p.count : req.lowCost && c.spend !== p.spend ? c.spend < p.spend : c.score > p.score || (c.score === p.score && c.spend < p.spend));
    (function visit(i, slots, spend, score, count) {
      if (i === perSlot.length) { const c = {slots: {...slots}, spend, score, count}; if (better(c, best)) best = c; return; }
      const {slot, options} = perSlot[i];
      for (const o of options) {
        if (req.budget !== null && spend + o.spend > req.budget) continue;
        slots[slot.id] = o.id; visit(i + 1, slots, spend + o.spend, score + o.score, count + 1); delete slots[slot.id];
      }
      if (!options.length || (req.budget !== null && !['top', 'bottom'].includes(slot.id))) visit(i + 1, slots, spend, score, count);
    })(0, {}, 0, 0, 0);
    const chosen = best?.slots ?? {};
    const items = Object.values(chosen).map(id => W.item(id));
    const reuse = items.filter(i => owned.has(i.id)).length, ms = items.filter(styleHit).length, mt = items.filter(toneHit).length;
    const complete = Boolean(chosen.top && chosen.bottom);
    const criteria = [req.ownedOnly ? '내 옷만' : req.budget !== null ? `예산 ${won(req.budget)}` : req.lowCost ? '추가 지출 최소' : '', ...req.requested, req.personalColor].filter(Boolean);
    const why = [];
    if (reuse) why.push(`이미 있는 옷 ${reuse}개는 추가 비용에서 뺐어요.`);
    if (ms) why.push(`${req.requested.join(' · ')} 무드와 맞는 옷 ${ms}개를 골랐어요.`);
    if (mt) why.push(`${req.personalColor} 컬러에 어울리는 후보 ${mt}개를 반영했어요.`);
    if (!complete) why.unshift(req.budget !== null ? '이 예산에서 상의와 하의를 함께 맞출 수 없어요. 예산을 조정하거나 내 옷을 더 등록해 보세요.' : '지금 목록에 조합할 수 있는 상의나 하의가 부족해요. 다른 옷을 찜하거나 내 옷을 더 등록해 보세요.');
    else if (!why.length) why.push('찜한 옷에서 품절을 제외하고 함께 입을 수 있는 옷을 골랐어요.');
    return {question, slots: chosen, spend: best?.spend ?? 0, criteria, why, complete};
  }
  function answerHtml(r, i) {
    return `<section class="answer"><p class="bubble">${esc(r.question)}</p>
      <div class="reply"><div class="card"><h3>${r.complete ? '추천 코디' : '조합을 더 채워봐요'}</h3>
        ${r.complete ? `<p class="spend">추가 지출 <strong class="num">${won(r.spend)}</strong></p>` : ''}
        ${r.criteria.length ? `<p class="caption" style="margin-top:6px">${r.criteria.map(esc).join(' · ')}</p>` : ''}
        <p class="why">${r.why.map(esc).join(' ')}</p>
        ${Object.keys(r.slots).length ? collage(r.slots) : ''}
        <div style="margin-top:14px">${r.complete ? `<button type="button" class="btn primary block" data-act="openSuggestion" data-i="${i}">MIX에서 이 조합 보기</button>` : `<button type="button" class="btn secondary block" data-act="go" data-view="wardrobe">내 옷 등록하기</button>`}</div></div></div></section>`;
  }
  function viewAdvisor() {
    const styled = profile.personalColor || profile.styles.length;
    return `<div class="page">
      <header class="head"><h1 class="page-title">오늘 뭐 입지?</h1><p class="lead">찜한 옷과 가진 옷에서 예산과 취향에 맞는 조합을 찾아요.</p></header>
      <div class="ctx"><div><strong>찜 ${state.look.length}개 · 내 옷 ${W.owned().length}개</strong><small>${styled ? '저장한 취향 반영' : '옷 분류와 가격 기준으로 추천'}</small></div>
        <button type="button" class="btn secondary small" data-act="go" data-view="profile">취향 설정</button></div>
      <div class="chips scroll presets" role="group" aria-label="빠른 요청"><button type="button" class="chip" data-act="ask" data-q="내 옷만으로 코디해줘">내 옷만</button><button type="button" class="chip" data-act="ask" data-q="5만원 이내로 코디해줘">5만원 이내</button><button type="button" class="chip" data-act="ask" data-q="내 프로필에 맞춰 코디해줘">내 취향에 맞춰</button></div>
      <div id="answers" aria-live="polite">${[...state.advisor].map((r, i) => answerHtml(r, i)).reverse().join('')}</div>
    </div>`;
  }
  function advisorBar() {
    return `<form class="composer" data-submit="ask"><label class="sr" for="prompt">어떤 코디를 찾고 있어요?</label>
      <input class="input" id="prompt" name="prompt" type="text" autocomplete="off" maxlength="160" placeholder="예: 7만원 이내로 출근룩" required><button class="btn primary" type="submit">추천</button></form>`;
  }
  function ask(question) {
    state.advisor.push(recommend(question));
    if (state.advisor.length > 4) state.advisor.shift();
    $('answers').innerHTML = state.advisor.map((r, i) => answerHtml(r, i)).reverse().join('');
    viewEl.scrollTo({top: 0, behavior: 'smooth'});
  }

  /* ── 바텀시트 ────────────────────────────── */
  function sheetContent({type, id}) {
    const item = id && W.item(id) ? productOf(id) : null;
    if (type === 'product') {
      const entry = state.look.find(e => e.id === id);
      return [item.name, `<p class="sub">${esc(item.shop || '보유')} · ${item.price ? won(item.price) : '추가 비용 0원'} · ${item.sold ? '품절' : '판매 상태 예시'}</p>
        <div class="photo hero-photo">${visual(item)}</div><p class="sub">${esc(item.description)}</p>
        ${item.sold ? `<div class="note" style="margin-bottom:14px"><p>품절된 옷도 LOOK에 담을 수 있어요.</p><button type="button" class="btn secondary small" data-act="sheet" data-type="alternatives" data-id="${id}">비슷한 옷 보기</button></div>` : ''}
        ${entry ? `<div class="note" style="margin-bottom:14px"><p>내 LOOK에 담김 · <strong>${esc(entry.folder || '미분류')}</strong></p></div>
          <button type="button" class="btn secondary block" data-act="sheet" data-type="folders" data-id="${id}">폴더 변경</button><button type="button" class="btn soft block" data-act="removeLook" data-id="${id}">내 LOOK에서 빼기</button>`
          : `<button type="button" class="btn primary block" data-act="addLook" data-id="${id}">내 LOOK에 담기</button>`}`];
    }
    if (type === 'folders') {
      const entry = state.look.find(e => e.id === id);
      return ['어느 폴더에 담을까요?', `<p class="sub">${esc(item.name)}</p><div class="opt-list">${[null, ...folders].map(n => `<button type="button" class="opt" aria-pressed="${entry.folder === n}" data-act="chooseFolder" data-id="${id}" data-name="${n === null ? '' : esc(n)}"><span>${n ? esc(n) : '미분류'}</span><small>${entry.folder === n ? '선택됨' : ''}</small></button>`).join('')}</div>
        <button type="button" class="btn primary block" data-act="doneFolder">저장하고 LOOK 보기</button>`];
    }
    if (type === 'alternatives') return ['비슷한 옷', `<p class="sub">${esc(item.name)}와 함께 살펴볼 수 있는 예시 상품이에요.</p><div class="grid2">${['blazer', 'denim'].map(a => itemCard(a)).join('')}</div>`];
    if (type === 'checkout') return ['담아둔 옷의 판매처', `<p class="sub">가격과 판매 상태는 시연용이에요.</p><div class="opt-list">${state.look.map(e => { const p = productOf(e.id); return `<button type="button" class="opt" data-act="sheet" data-type="seller" data-id="${p.id}"><span>${esc(p.name)}</span><small>${esc(p.shop)} · ${p.sold ? '품절' : won(p.price)}</small></button>`; }).join('')}</div>`];
    if (type === 'seller') return [item.name, `<p class="sub">${esc(item.shop)} · ${won(item.price)}</p><div class="note"><p>${item.sold ? '이 예시 상품은 품절 상태예요.' : '판매처와 가격을 확인하는 시연 화면이에요.'} 실제 판매처 이동과 결제는 연결되지 않았어요.</p></div>`];
    if (type === 'archive') {
      const rec = archives.find(a => a.date === id);
      return [`${rec.date.slice(0, 4)}년의 취향`, `<p class="sub">가져올 옷을 고르면 내 LOOK의 미분류에 담겨요.</p><div class="opt-list">${rec.items.map(pid => `<label class="opt"><span>${esc(W.item(pid).name)}${isSaved(pid) ? ' · 이미 담김' : ''}</span><input type="checkbox" value="${pid}" data-change="importCount" ${isSaved(pid) ? 'disabled' : ''}></label>`).join('')}</div>
        <button type="button" class="btn primary block" id="import-btn" data-act="importArchive" disabled>선택한 옷을 내 LOOK에 담기</button>`];
    }
    if (type === 'connect') return ['쇼핑 기록 연결', '<p class="sub">쇼핑 기록을 연결하려면 쇼핑몰 제휴와 사용자 동의가 필요해요. 이 시연에서는 날짜별 예시 기록을 볼 수 있어요.</p>'];
    if (type === 'register') return ['내 옷 등록', `<form data-submit="register">
      <label class="field"><span>옷 이름</span><input class="input" name="name" required maxlength="48" placeholder="예: 크림 라운드 니트"></label>
      <label class="field"><span>종류</span><select class="input" name="slot" required>${W.slots.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}</select></label>
      <div class="two"><label class="field"><span>색상</span><input class="input" name="color" maxlength="24" placeholder="예: 크림"></label><label class="field"><span>스타일</span><input class="input" name="style" maxlength="24" placeholder="예: 미니멀"></label></div>
      <button type="submit" class="btn primary block">내 옷 등록하기</button></form>`];
    return ['', ''];
  }
  function renderSheets(restoreScroll) {
    const cur = state.sheets.at(-1);
    if (!cur) { sheetsEl.hidden = true; sheetsEl.innerHTML = ''; return; }
    const [title, body] = sheetContent(cur);
    const prev = sheetsEl.querySelector('.sheet')?.scrollTop || 0;
    sheetsEl.hidden = false;
    sheetsEl.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="handle" aria-hidden="true"></div>
      <header class="sheet-head"><h3 id="sheet-title">${esc(title)}</h3>${iconBtn('close', '닫기', 'closeSheet')}</header>${body}</section>`;
    if (restoreScroll) sheetsEl.querySelector('.sheet').scrollTop = prev;
    sheetsEl.querySelector('.icon-btn').focus({preventScroll: true});
  }
  function openSheet(type, id = null) {
    state.sheets.push({type, id, origin: document.activeElement});
    renderSheets();
  }
  function closeSheet() {
    const closed = state.sheets.pop();
    if (state.sheets.length) { renderSheets(); return; }
    renderSheets();
    if (closed?.origin?.isConnected) closed.origin.focus({preventScroll: true});
  }
  function dismissSheets() { state.sheets.length = 0; renderSheets(); }

  /* ── 라우팅 · 렌더 ───────────────────────── */
  const views = {home: viewHome, core: viewCore, closet: viewCloset, look: viewLook, wardrobe: viewWardrobe, profile: viewProfile, onboarding: viewProfile, archive: viewArchive, studio: viewStudio, advisor: viewAdvisor};
  function render({keepScroll = false, focus = false} = {}) {
    const v = state.route.view;
    const scroll = keepScroll ? viewEl.scrollTop : 0;
    if ((v === 'profile' || v === 'onboarding') && !state.draft) state.draft = {...profile, styles: [...profile.styles]};
    appEl.dataset.style = v === 'archive' ? 'calendar' : v === 'core' ? 'album' : 'utility';
    topEl.className = 'top' + (v === 'home' || v === 'look' || v === 'onboarding' ? ' home' : '');
    topEl.innerHTML = header();
    viewEl.innerHTML = views[v]();
    tabsEl.hidden = v === 'onboarding';
    tabsEl.innerHTML = tabsEl.hidden ? '' : tabs();
    let bar = '';
    if (v === 'studio') bar = studioBar();
    else if (v === 'advisor') bar = advisorBar();
    else if (v === 'profile' || v === 'onboarding') bar = `<button type="submit" form="profile-form" class="btn primary block">${v === 'onboarding' ? '저장하고 첫 코디 받기' : '프로필 저장'}</button>`;
    barEl.hidden = !bar; barEl.innerHTML = bar;
    viewEl.scrollTop = scroll;
    if (focus) { const h = viewEl.querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); } }
  }
  function go(route) {
    dismissSheets();
    const cur = state.route;
    if (cur.view !== route.view || cur.person !== route.person) state.history.push({...cur, scroll: viewEl.scrollTop, tab: state.closetTab});
    state.route = route;
    if (route.view === 'closet') state.closetTab = 'looks';
    if (route.view === 'look') state.filter = '';
    if (route.view === 'profile') state.draft = null;
    render({focus: true});
  }
  function back() {
    if (state.sheets.length) { closeSheet(); return; }
    const prev = state.history.pop() || {view: 'home'};
    if (state.route.view === 'profile') state.draft = null;
    state.route = prev; state.closetTab = prev.tab || state.closetTab;
    render({focus: true});
    viewEl.scrollTop = prev.scroll || 0;
  }
  function tab(name) {
    if (state.route.view === name) return;
    state.history.length = 0;
    go({view: name});
  }

  /* ── 동작 ───────────────────────────────── */
  const ACT = {
    go: d => go({view: d.view}),
    tab: d => tab(d.view),
    back,
    skipOnboarding: () => finishOnboarding(false),
    openCore: d => { state.core = d.core; state.albumIndex = 0; go({view: 'core'}); },
    pickCore: d => { state.core = d.core; state.albumIndex = 0; render(); },
    album: d => { const i = Number(d.i); const core = cores.find(c => c.id === state.core); if (i >= 0 && i < core.members.length) { state.albumIndex = i; render({keepScroll: true}); viewEl.querySelector('.album-cover[data-pos="0"]')?.focus({preventScroll: true}); } },
    openPerson: d => go({view: 'closet', person: d.person}),
    closetTab: d => { state.closetTab = d.tab; render({keepScroll: true}); viewEl.querySelector('.seg [aria-pressed="true"]')?.focus({preventScroll: true}); },
    clone: d => { const o = W.outfits(d.person)[Number(d.i)]; if (o) startStudio({slots: o.slots, personId: d.person, name: o.name, mode: 'clone'}); },
    mix: () => startStudio({slots: W.mix({savedIds: savedIds()})}),
    reopen: d => { const o = W.savedOutfits()[Number(d.i)]; if (o) startStudio({...o, mode: o.personId ? 'clone' : 'mix', saved: true}); },
    filter: d => { state.filter = d.name; render({keepScroll: true}); },
    product: d => openSheet('product', d.id),
    sheet: d => openSheet(d.type, d.id || null),
    closeSheet,
    addLook: d => { if (!isSaved(d.id)) { state.look.push({id: d.id, folder: null}); saveLook(); } render({keepScroll: true}); state.sheets.pop(); openSheet('folders', d.id); },
    removeLook: d => { state.look = state.look.filter(e => e.id !== d.id); saveLook(); dismissSheets(); render({keepScroll: true}); toast('내 LOOK에서 뺐어요.'); },
    chooseFolder: d => { const e = state.look.find(x => x.id === d.id); e.folder = d.name || null; saveLook(); render({keepScroll: true}); renderSheets(true); },
    doneFolder: () => { dismissSheets(); if (state.route.view !== 'look') tab('look'); else render({keepScroll: true}); },
    importArchive: () => {
      const ids = [...sheetsEl.querySelectorAll('input:checked')].map(i => i.value);
      if (!ids.length) return;
      ids.forEach(id => { if (!isSaved(id)) state.look.push({id, folder: null}); });
      saveLook(); dismissSheets(); toast(`내 LOOK에 옷 ${ids.length}개를 담았어요.`);
    },
    wMode: d => { state.wardrobeMode = d.mode; state.wardrobeSlot = ''; render({keepScroll: true}); },
    wSlot: d => { state.wardrobeSlot = d.slot; render({keepScroll: true}); },
    toggleOwned: d => { const on = W.toggleOwned(d.id); render({keepScroll: true}); toast(on ? '내 옷장에 추가했어요.' : '내 옷장에서 뺐어요.'); },
    toggleSave: d => { const was = isSaved(d.id); state.look = was ? state.look.filter(e => e.id !== d.id) : [...state.look, {id: d.id, folder: null}]; saveLook(); render({keepScroll: true}); toast(was ? '담아둔 옷에서 뺐어요.' : 'MIX 후보로 담았어요.'); },
    pick: d => {
      const multi = d.multi === '1';
      if (multi) { const s = state.draft.styles; state.draft.styles = s.includes(d.v) ? s.filter(x => x !== d.v) : [...s, d.v]; }
      else state.draft[d.name] = state.draft[d.name] === d.v ? '' : d.v;
      const group = document.querySelector(`[data-act="pick"][data-name="${d.name}"]`)?.parentElement;
      group?.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(multi ? state.draft.styles.includes(c.dataset.v) : state.draft[d.name] === c.dataset.v)));
    },
    lock: d => { if (session.rolling || !session.slots[d.slot]) return; session.locks.has(d.slot) ? session.locks.delete(d.slot) : session.locks.add(d.slot); repaint('lock-' + d.slot); },
    cycle: d => {
      if (session.rolling || session.locks.has(d.slot)) return;
      const pool = W.pool(d.slot, savedIds()), at = pool.indexOf(session.slots[d.slot]), next = pool[(at + 1) % pool.length];
      if (!next || next === session.slots[d.slot]) return;
      const original = {...session.original}; if (session.mode === 'mix') original[d.slot] = next;
      settle({...session.slots, [d.slot]: next}, original, 'cycle-' + d.slot);
    },
    replace: d => { if (session.rolling || session.locks.has(d.slot)) return; const r = W.similar(session.slots[d.slot])[0]; if (r) settle({...session.slots, [d.slot]: r}, session.original, 'replace-' + d.slot); },
    replaceAll: () => {
      if (session.rolling) return;
      const owned = new Set(W.owned()), next = {...session.slots};
      for (const {id} of W.slots) if (!session.locks.has(id) && next[id] && !owned.has(next[id])) next[id] = W.similar(next[id])[0] || next[id];
      settle(next, session.original, 'replace-all');
    },
    restore: d => { if (session.rolling || session.locks.has(d.slot) || !session.original[d.slot]) return; settle({...session.slots, [d.slot]: session.original[d.slot]}, session.original, 'restore-' + d.slot); },
    roll,
    save: () => {
      if (session.saved || session.rolling || !Object.values(session.slots).some(Boolean)) return;
      const saved = W.saveOutfit({name: session.name || '내 MIX ' + (W.savedOutfits().length + 1), slots: session.slots, personId: session.personId, original: session.original, heldIds: [...session.held]});
      if (!saved) { toast('조합을 저장하지 못했어요.'); return; }
      session.saved = true; repaint('save'); toast('내 LOOK에 조합을 저장했어요.');
    },
    ask: d => ask(d.q),
    openSuggestion: d => { const r = state.advisor[Number(d.i)]; if (r?.complete) startStudio({slots: r.slots, name: '에이전트 추천 코디'}); },
    calMonth: d => { let {y, m} = state.cal; m += Number(d.d); if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } state.cal = {y, m, sel: ''}; render({keepScroll: true}); viewEl.querySelector(`[data-act="calMonth"][data-d="${d.d}"]`)?.focus({preventScroll: true}); },
    calDay: d => { state.cal.sel = d.date; render({keepScroll: true}); viewEl.querySelector(`[data-date="${d.date}"]`)?.focus({preventScroll: true}); },
    calJump: d => { const [y, m] = d.date.split('-').map(Number); state.cal = {y, m: m - 1, sel: d.date}; render({keepScroll: true}); }
  };
  const CHANGE = {
    buy: el => { if (session.rolling) return; el.checked ? session.held.delete(el.dataset.id) : session.held.add(el.dataset.id); session.saved = false; repaint('buy-' + el.dataset.id); },
    importCount: () => { const n = sheetsEl.querySelectorAll('input:checked').length; const b = $('import-btn'); b.disabled = !n; b.textContent = n ? `선택한 옷 ${n}개를 내 LOOK에 담기` : '선택한 옷을 내 LOOK에 담기'; }
  };
  const SUBMIT = {
    saveProfile: form => {
      const fd = new FormData(form);
      state.draft.height = fd.get('height') ?? ''; state.draft.weight = fd.get('weight') ?? '';
      profile = normalizeProfile(state.draft);
      store.set(KEYS.profile, profile);
      const onb = state.route.view === 'onboarding';
      state.draft = null;
      if (onb) finishOnboarding(true); else toast('프로필을 저장했어요.');
    },
    ask: form => { const input = form.elements.prompt, q = input.value.trim(); if (!q) { input.focus(); return; } input.value = ''; ask(q); },
    register: form => {
      const created = W.addOwned(Object.fromEntries(new FormData(form)));
      if (!created) { toast('옷 이름과 종류를 확인해 주세요.'); return; }
      dismissSheets(); state.wardrobeSlot = ''; render({keepScroll: true}); toast('내 옷장에 등록했어요.');
    }
  };
  function finishOnboarding(withFirst) {
    store.set(KEYS.onboarding, 'done');
    state.history.length = 0; state.draft = null;
    state.route = {view: 'home'};
    if (withFirst) { state.route = {view: 'advisor'}; state.history.push({view: 'home'}); render({focus: true}); ask('내 취향에 맞춰 첫 코디를 추천해줘'); }
    else render({focus: true});
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = ACT[el.dataset.act];
    if (act) act(el.dataset, el);
  });
  document.addEventListener('change', e => { const fn = CHANGE[e.target.dataset?.change]; if (fn) fn(e.target); });
  document.addEventListener('input', e => { const k = e.target.dataset?.input; if (k && state.draft) state.draft[k] = e.target.value; });
  document.addEventListener('submit', e => { const fn = SUBMIT[e.target.dataset?.submit]; if (fn) { e.preventDefault(); fn(e.target); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.sheets.length) { e.preventDefault(); closeSheet(); } });
  sheetsEl.addEventListener('click', e => { if (e.target === sheetsEl) closeSheet(); });

  render();
})();
