const publicWardrobe = window.OtgalpiWardrobe;
const formatWon = value => '₩' + new Intl.NumberFormat('ko-KR').format(value);
let wardrobeMode = 'owned';
let wardrobeSlot = '';

function escapeMarkup(value) {
  return String(value).replace(/[&<>"']/g, character => (
    {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]
  ));
}

function wardrobeGarmentIcon(slot) {
  const outlines = {
    top: '<path d="m8 4-5 3-2 5 5 2 2-3v10h8V11l2 3 5-2-2-5-5-3a4 4 0 0 1-8 0Z"/>',
    bottom: '<path d="M6 3h12l2 18h-6l-2-12-2 12H4L6 3Zm0 4h12"/>',
    shoes: '<path d="M2 17c1-1 4-1 6-4l4-6 4 3-1 4 5 2c2 1 2 2 2 4H2v-3Z"/><path d="m10 10 3 2m-5 1 3 2M2 17h19"/>',
    bag: '<path d="M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4"/>'
  };
  return outlines[slot] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${outlines[slot]}</svg>` : '';
}

function wardrobePhoto(item, slotLabel, showOutline = false) {
  return item?.photo
    ? `<img src="${image(item.photo)}" alt="">`
    : `<span class="wardrobe-placeholder">${showOutline ? wardrobeGarmentIcon(item?.slot) : ''}${escapeMarkup(item?.kind || slotLabel)}${item?.color ? `<small>${escapeMarkup(item.color)}</small>` : ''}</span>`;
}

function publicLookCards(personId) {
  const outfits = publicWardrobe.outfits(personId);
  return `<section class="public-looks" aria-labelledby="public-looks-title">
    <div class="section-title"><h3 id="public-looks-title">공개 LOOK</h3><span>${outfits.length}개</span></div>
    <div class="public-look-album">
      ${outfits.map((outfit, index) => `<article class="public-look">
        <div class="public-look-preview">${publicWardrobe.slots.map(slot => {
          const item = publicWardrobe.item(outfit.slots[slot.id]);
          return `<span data-piece="${slot.id}" role="img" aria-label="${escapeMarkup(item?.name || slot.label)}">${wardrobePhoto(item, slot.label, true)}</span>`;
        }).join('')}</div>
        <div class="public-look-summary"><h4>${escapeMarkup(outfit.name)}</h4>
          <span>원본 ${formatWon(publicWardrobe.totals(outfit.slots, outfit.slots).original)}</span></div>
        <button class="cta" onclick="enterStudio('${personId}', ${index})">이 조합 CLONE <span aria-hidden="true">↗</span></button>
      </article>`).join('')}
    </div>
  </section>`;
}

function lookTools() {
  const savedLooks = publicWardrobe.savedOutfits();
  return `<div class="look-tools">
    <button class="look-tool mix-entry" onclick="enterStudio()"><strong>MIX 돌리기</strong><small>담은 옷과 내 옷으로 새 조합</small><span aria-hidden="true">↗</span></button>
    <button class="look-tool" onclick="go({view:'advisor'})"><strong>코디 에이전트</strong><small>예산과 취향으로 추천받기</small><span aria-hidden="true">↗</span></button>
    <button class="look-tool" onclick="go({view:'wardrobe'})"><strong>내 옷장</strong><small>내가 가진 옷 등록하기</small><span aria-hidden="true">↗</span></button>
    <button class="look-tool" onclick="go({view:'profile'})"><strong>내 취향 프로필</strong><small>퍼스널 컬러 · 체형 · 스타일</small><span aria-hidden="true">↗</span></button>
  </div>
  ${savedLooks.length ? `<section class="saved-outfits"><div class="section-title"><h3>저장한 조합</h3><span>${savedLooks.length}개</span></div>
    ${savedLooks.map((outfit, index) => `<button class="wardrobe-list-button" onclick="reopenOutfit(${index})">${escapeMarkup(outfit.name)} <span>열기 ↗</span></button>`).join('')}
  </section>` : ''}`;
}

function reopenOutfit(index) {
  const outfit = publicWardrobe.savedOutfits()[index];
  if (outfit) enterSavedStudio(outfit);
}

function wardrobeView() {
  const owned = publicWardrobe.owned();
  const slots = publicWardrobe.slots;
  const items = (wardrobeMode === 'owned' ? owned.map(id => publicWardrobe.item(id)) : publicWardrobe.catalog)
    .filter(item => item && (!wardrobeSlot || item.slot === wardrobeSlot));
  return `${viewHeader('내 옷장')}
    <div class="view-content wardrobe-content">
      <header class="heading"><h2>MIX에 쓸 옷</h2><p>보유한 옷을 등록하거나 관심 있는 상품을 담아 조합 후보를 늘려요.</p></header>
      <div class="seg" role="group" aria-label="옷장 보기">
        <button class="${wardrobeMode === 'owned' ? 'selected' : ''}" aria-pressed="${wardrobeMode === 'owned'}" onclick="setWardrobeMode('owned')">내가 가진 옷 ${owned.length}</button>
        <button class="${wardrobeMode === 'catalog' ? 'selected' : ''}" aria-pressed="${wardrobeMode === 'catalog'}" onclick="setWardrobeMode('catalog')">옷 더 담기</button>
      </div>
      ${wardrobeMode === 'owned' ? `<details class="wardrobe-register"><summary>+ 내 옷 등록</summary>
        <form onsubmit="registerWardrobeItem(event)">
          <label>옷 이름<input name="name" required maxlength="48" placeholder="예: 크림 라운드 니트"></label>
          <label>종류<select name="slot" required>${slots.map(slot => `<option value="${slot.id}">${slot.label}</option>`).join('')}</select></label>
          <label>색상<input name="color" maxlength="24" placeholder="예: 크림"></label>
          <label>스타일<input name="style" maxlength="24" placeholder="예: 미니멀"></label>
          <button class="cta" type="submit">내 옷 등록하기</button>
        </form>
      </details>` : '<p class="wardrobe-meta">시연용 상품이에요. 담은 옷은 MIX 후보가 됩니다.</p>'}
      <div class="folder-row" role="group" aria-label="옷 종류">${[{id: '', label: '전체'}, ...slots].map(slot => (
        `<button class="folderchip ${wardrobeSlot === slot.id ? 'sel' : ''}" aria-pressed="${wardrobeSlot === slot.id}" onclick="filterWardrobe('${slot.id}')">${slot.label}</button>`
      )).join('')}</div>
      ${items.length ? `<div class="wardrobe-grid">${items.map(item => wardrobeItemCard(item, owned)).join('')}</div>`
        : '<div class="empty"><p>이 종류에 등록한 옷이 없어요.</p></div>'}
    </div>`;
}

function wardrobeItemCard(item, owned) {
  const slot = publicWardrobe.slots.find(entry => entry.id === item.slot);
  const isOwned = owned.includes(item.id);
  const isSaved = state.look.some(entry => entry.id === item.id);
  return `<article class="wardrobe-item">
    <div class="wardrobe-item-photo">${wardrobePhoto(item, slot.label)}</div>
    <h3>${escapeMarkup(item.name)}</h3>
    <p>${[item.color, item.style, wardrobeMode === 'catalog' ? formatWon(item.price) : item.sample ? '예시 보유품' : '보유'].filter(Boolean).map(escapeMarkup).join(' · ')}</p>
    ${wardrobeMode === 'catalog' ? `<div class="wardrobe-item-actions">
      <button class="secondary" onclick="toggleWardrobeSave('${item.id}')" aria-pressed="${isSaved}">${isSaved ? '담김 ✓' : '담기'}</button>
      <button class="secondary" onclick="changeOwned('${item.id}')" aria-pressed="${isOwned}">${isOwned ? '보유 ✓' : '내가 가진 옷'}</button>
    </div>` : `<button class="secondary" onclick="changeOwned('${item.id}')">옷장에서 빼기</button>`}
  </article>`;
}

function setWardrobeMode(mode) {
  wardrobeMode = mode;
  wardrobeSlot = '';
  render();
  view.querySelector('.seg .selected')?.focus({preventScroll: true});
}

function filterWardrobe(slot) {
  wardrobeSlot = slot;
  render();
  view.querySelector('.folderchip.sel')?.focus({preventScroll: true});
}

function registerWardrobeItem(event) {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.target));
  const newItem = publicWardrobe.addOwned(values);
  if (!newItem) {
    toast('옷 이름과 종류를 확인해 주세요.');
    return;
  }
  wardrobeSlot = '';
  render();
  view.querySelector('.wardrobe-register summary')?.focus({preventScroll: true});
  toast('내 옷장에 등록했어요.');
}

function changeOwned(id) {
  const isOwned = publicWardrobe.toggleOwned(id);
  render();
  toast(isOwned ? '내 옷장에 추가했어요.' : '내 옷장에서 뺐어요.');
}

function toggleWardrobeSave(id) {
  const saved = state.look.some(entry => entry.id === id);
  if (saved) state.look = state.look.filter(entry => entry.id !== id);
  else state.look.push({id, folder: null});
  writeLook();
  render();
  toast(saved ? '담아둔 옷에서 뺐어요.' : 'MIX 후보로 담았어요.');
}
